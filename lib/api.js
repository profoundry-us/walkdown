/*
 * The blueprint API: what a panel or an embed can ask about ONE blueprint,
 * and the requests that mutate it. Which blueprint answers - the ?bp=
 * selection, ownership routing by page URL - is the router's business
 * (lib/serve.js); every mutation goes through lib/writes.js, which is the
 * complete list of what a browser may cause to be written.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { collectRules, prototypeDir } from './blueprint.js';
import { appOf, targetAddress } from './blueprint-host.js';
import { readBoards, readPeople } from './boards.js';
import { checkedRuleIds, scanCheckFiles } from './checks.js';
import { readDraft } from './draft.js';
import { fixturesFor } from './fixtures.js';
import { formatHash } from './hash.js';
import { defaultActor } from './identity.js';
import { blueprintNameFlag } from './locations.js';
import { answeringFor, projectOfBlueprint } from './machine-hub.js';
import { peopleOf, signedInAs, signInSteps } from './personas.js';
import { normalizeRoles, normalizeSignatures, repoWeb } from './run-record.js';
import { locationOfUrl, matchScreen } from './screen-match.js';
import { fixtureKeys, resolveSetup, setupOf, setupSignature } from './setup.js';
import { sinceSigned } from './since-signed.js';
import { sitting } from './sitting.js';
import { deriveStatus } from './status.js';
import { RESULT_STATUSES, THREAD_KINDS } from './vocab.js';
import * as writes from './writes.js';

const VIEWER_DIR = new URL('./viewer/', import.meta.url).pathname;

/*
 * When this process loaded its code, and where that code lives.
 *
 * A node server holds every module it imported at startup. The panel does not
 * have that problem - panel.js is read from disk per request - so the two
 * halves drift apart in silence, and the drift lands on whoever is walking:
 * the panel sends a field the running door has never heard of, the door drops
 * it, and the record says something nobody chose. Measured three times now,
 * twice on `roles` and once on `signatures` (n-0227).
 *
 * So the server answers the question itself, because it is the only one who
 * can: it knows when it started, and it can look at the files it would import
 * if it started again. Mtime rather than a git sha, because the case that
 * bites is an uncommitted edit two minutes old.
 */
const BOOTED_AT = Date.now();
const CODE_DIRS = [
  new URL('./', import.meta.url).pathname,
  new URL('../bin/', import.meta.url).pathname,
];

/**
 * The newest mtime under lib/ and bin/, or 0 if the tree cannot be read.
 *
 * Never throws and never blocks a payload: a server that cannot stat its own
 * source still has a blueprint to serve, and "I could not tell" has to read
 * as "not stale" rather than as an alarm nobody can act on.
 */
function newestCodeChange() {
  let newest = 0;
  for (const dir of CODE_DIRS) {
    try {
      for (const rel of readdirSync(dir, { recursive: true })) {
        const name = String(rel);
        // viewer/ is the built panel and embed, which this process reads from
        // disk on every request - rebuilding those makes it no more stale
        // than it was, and saying otherwise would cry wolf on every edit.
        if (!name.endsWith('.js') || name.startsWith('viewer/')) continue;
        try {
          newest = Math.max(newest, statSync(join(dir, name)).mtimeMs);
        } catch {
          /* a file that went away between listing and stat says nothing */
        }
      }
    } catch {
      /* an unreadable code directory is not a verdict about staleness */
    }
  }
  return newest;
}

/*
 * Where each rule's checks live in the tree right now, as ledger-shaped refs.
 *
 * The ledger's own refs are the record of what a run went through, and they
 * stay the first answer. This is the fallback for a rule whose checks exist
 * but have never been recorded - without it the panel's check-source
 * disclosure has nothing to show until the first run, which reads as a
 * disclosure that was never built (n-0084) - and the second opinion that
 * catches a recorded ref whose file has been edited out from under it.
 */
function sourceRefs(config, projectRoot) {
  const out = {};
  for (const hit of scanCheckFiles(config, projectRoot))
    (out[hit.ruleId] ??= []).push(`${relative(projectRoot, hit.file)}:${hit.line}`);
  return out;
}

/**
 * Resolve a page URL (from a standalone embed) to a storyboard screen id,
 * with the same matcher the browser side uses — a pin that the panel calls
 * one screen and the server files under another is worse than no pin.
 */
const screenForUrl = (blueprint, url) => {
  const loc = locationOfUrl(url);
  if (!loc) return null;
  return matchScreen(servedScreens(blueprint), loc)?.screen?.id ?? null;
};

/*
 * The targets the App pane can be pointed at (ADR 0017 §5): every declared
 * target with a base URL, `local` first when there is one.
 */
export function appTargets(config, answering = {}) {
  // Each by the address to LOAD: a target `served_by: walkdown` is this
  // blueprint's own host on the server answering, and one that names an app
  // is where this machine's hub puts that app (lib/blueprint-host.js).
  const declared = Object.entries(config?.runner?.targets ?? {})
    .map(([name, t]) => ({ name, base: targetAddress(t, answering) }))
    .filter((t) => t.base);
  return [
    ...declared.filter((t) => t.name === 'local'),
    ...declared.filter((t) => t.name !== 'local'),
  ];
}

/*
 * The storyboard as a browser is handed it (ADR 0017 §§1-4). A retired screen
 * leaves every surface - the picker, the matcher, the ghost - while its id
 * keeps resolving for the threads anchored to it.
 *
 * Each screen carries `runs`: per target, its steps and its path with that
 * target's fixtures filled in, the keys that had no value, and the command
 * that sets them. Its `app.path` is the local target's, filled in, so the
 * matcher - here, in the panel and in the embed - reads a real address; the
 * panel swaps in another target's when the person chooses one. `setupKey`
 * tells two states of one page apart.
 */
export function servedScreens(blueprint) {
  const config = blueprint.config ?? {};
  const storyboard = blueprint.storyboard;
  const names = Object.keys(config.runner?.targets ?? {});
  if (!names.includes('local')) names.unshift('local');
  const id = blueprint.at?.id ?? null;
  const values = new Map(names.map((t) => [t, fixturesFor(config, id, t).values]));
  const flag = blueprintNameFlag(blueprint.dir, blueprint.codeRoot ?? blueprint.projectRoot);
  const people = peopleOf(blueprint);
  return (storyboard?.screens ?? [])
    .filter((s) => !s?.retired)
    .map((s) => {
      const setup = setupOf(s, storyboard);
      /*
       * Who the screen is signed in as (ADR 0018 §3): the user's steps run
       * before the screen's own, and the rule's detail says who that is, or
       * that nobody signs in, or that the personas could not be read.
       */
      const who = signedInAs(s, people);
      const signIn = signInSteps(s, people);
      const signedIn =
        who.kind === 'user'
          ? {
              kind: 'user',
              as: who.as,
              title: who.user.title ?? who.id,
              persona: who.persona.title ?? who.persona.id,
            }
          : who.kind === 'nobody'
            ? { kind: 'nobody', as: who.as, persona: who.persona.title ?? who.persona.id }
            : who.kind === 'unread'
              ? {
                  kind: 'unread',
                  as: who.as,
                  from: people.from,
                  register: `walkdown blueprints import <home of ${people.from}>`,
                }
              : null;
      if (setup.kind !== 'steps' && !fixtureKeys(s?.app?.path).length && !signedIn) return s;
      const runs = Object.fromEntries(
        names.map((t) => [
          t,
          {
            ...resolveSetup(s, storyboard, values.get(t), signIn),
            set: `walkdown fixtures set${flag} --target ${t}`,
          },
        ]),
      );
      return {
        ...s,
        app: { ...s.app, path: runs.local.path ?? s.app?.path, written: s.app?.path ?? null },
        runs,
        ...(signedIn ? { signedIn } : {}),
        // Unread people have no steps to compare, so the name as written tells two users apart.
        setupKey: `${who.kind === 'unread' ? `as:${who.as}\n` : ''}${setupSignature(s, storyboard, signIn)}`,
      };
    });
}

const OPENER = /^\s*(test|it|describe|context|RSpec\.describe)\s*[('"]/;

/*
 * Normalize a "path:line" ref to the enclosing test opener. A run records the
 * `test(` line; the tag scan records the `@rule:` line a couple of lines
 * inside it (scanCheckFiles keeps them within a 3-line window). Snapping both
 * to the opener makes them comparable, and starts a snippet where the test
 * does instead of at its tag.
 */
const snapRef = (projectRoot, ref) => {
  const m = String(ref).match(/^(.*?):(\d+)$/);
  if (!m) return String(ref);
  const abs = resolve(projectRoot, m[1]);
  if (!abs.startsWith(projectRoot + '/') || !existsSync(abs)) return String(ref);
  const lines = readFileSync(abs, 'utf8').split('\n');
  const at = Number(m[2]) - 1;
  for (let i = at; i >= 0 && i > at - 4; i--)
    if (OPENER.test(lines[i] ?? '')) return `${m[1]}:${i + 1}`;
  return String(ref);
};

/**
 * Source snippet for a recorded check ref ("path:line" relative to the
 * project root): the check in full, from its opener to the line where its
 * brackets close - or, where a language closes with `end`, the first line
 * back at the opener's indent. A cut at 40 lines left a
 * 50-line check stopping mid-expression, and a cut at the next opener ran
 * on into that check's comment (panel.rules.evidence-visible).
 */
const MOST = 400;
export const checkSnippet = (projectRoot, ref) => {
  const m = String(ref).match(/^(.*?):(\d+)$/);
  const relPath = m ? m[1] : String(ref);
  const line = m ? Number(m[2]) : 1;
  const abs = resolve(projectRoot, relPath);
  if (!abs.startsWith(projectRoot + '/')) return null;
  if (!existsSync(abs)) return { ref, missing: true };
  const lines = readFileSync(abs, 'utf8').split('\n');
  const start = Math.max(0, line - 1);
  const last = Math.min(lines.length, start + MOST);
  let end = last;
  // Brackets first, quotes skipped: a check closes where its opener's do.
  let depth = 0;
  // An opener ending `do` or `:` is a block closed by indent, whatever brackets its body holds.
  const block = /\bdo(\s*\|[^|]*\|)?\s*$|:\s*$/.test(lines[start] ?? '');
  let opened = false;
  let quote = null;
  for (let i = start; !block && i < last && end === last; i++) {
    for (let j = 0; j < lines[i].length; j++) {
      const c = lines[i][j];
      // An escaped bracket is a regex's or a string's, never the check's.
      if (c === '\\') j++;
      else if (quote) {
        if (c === quote) quote = null;
      } else if (c === "'" || c === '"' || c === '`') quote = c;
      else if (c === '/' && lines[i][j + 1] === '/') break;
      else if (c === '/' && /(^|[(,=:[!&|?{};]|return)\s*$/.test(lines[i].slice(0, j))) {
        // A regex literal, to its closing slash: `/walkdown's/` holds no quote.
        let cls = false;
        for (j++; j < lines[i].length; j++) {
          const r = lines[i][j];
          if (r === '\\') j++;
          else if (r === '[') cls = true;
          else if (r === ']') cls = false;
          else if (r === '/' && !cls) break;
        }
      } else if ('({['.includes(c)) depth++, (opened = true);
      else if (')}]'.includes(c)) depth--;
    }
    if (quote !== '`') quote = null;
    if (opened && depth <= 0) end = i + 1;
  }
  // A language closing with `end` instead: the first line back at the opener's indent.
  if (block || !opened) {
    const indent = (l) => l.match(/^\s*/)[0].length;
    const own = indent(lines[start] ?? '');
    for (let i = start + 1; i < last; i++) {
      if (!lines[i].trim() || indent(lines[i]) > own) continue;
      end = /^\s*end\b/.test(lines[i]) ? i + 1 : i;
      break;
    }
  }
  while (end > start + 1 && !lines[end - 1].trim()) end--;
  return { ref, startLine: start + 1, source: lines.slice(start, end).join('\n') };
};

/** What this server currently ships as the panel, as the extension hashes its own copy. */
export const panelHash = () =>
  createHash('sha256')
    .update(readFileSync(join(VIEWER_DIR, 'panel.js')))
    .digest('hex')
    .slice(0, 12);

export const handlers = {
  'GET /api/blueprint': (blueprint, _req, _url) => {
    const { targets, rows, drift, attention } = deriveStatus(blueprint, {
      checkRefs: checkedRuleIds(blueprint.config, blueprint.codeRoot ?? blueprint.projectRoot),
    });
    const config = blueprint.config ?? {};
    const boards = readBoards(blueprint);
    return {
      // The BLUEPRINT's own name, from its walkdown.yml. It was called
      // `project` here while the panel had one word for two things (ADR 0001
      // §2); the spec file's own key is a separate question, parked in q-0270.
      blueprint: config.blueprint ?? 'walkdown',
      // Which of the listed blueprints this answer IS - the key a `?bp=` names
      // it by - so a page served under the server's default can still say
      // which one it was looking at when it links out (n-0297).
      key: blueprint.key ?? blueprint.dir,
      // What this server currently ships as the panel. The extension's
      // vendored copy hashes itself the same way; a mismatch means the
      // extension is running yesterday's walkdown and should say so.
      panelHash: panelHash(),
      // Every blueprint this server lists, each naming the project it is in.
      blueprints: blueprint.listed,
      root: blueprint.root,
      targets,
      rows,
      drift,
      attention,
      storyboard: servedScreens(blueprint),
      // What the Boards and Personas modes list (ADR 0018 §7).
      boards,
      people: readPeople(blueprint, { rows, attention, boards }),
      // Where the App pane can be pointed, `local` first (ADR 0017 §5).
      appTargets: appTargets(config, answeringFor(blueprint)),
      // The screen a surface falls back to when the page is not one, so the
      // fade control is never dead just because you happen to be elsewhere.
      defaultScreen: blueprint.storyboard?.default_screen ?? null,
      threads: blueprint.threads.map((t) => t.data).filter((t) => t?.id),
      // The sitting in progress, if any — so a panel that just booted can
      // pick up the session where it was left without a second request.
      draft: readDraft(blueprint.at.drafts.path),
      anchorAttr: config.embed?.anchor_attribute ?? 'data-testid',
      appBase: targetAddress(config.runner?.targets?.local, answeringFor(blueprint)),
      // Where the local target names an app (`app: web`), the project this
      // machine's hub keeps it under and the app's name, so the panel can ask
      // the hub whether it knows a start command (ADR 0019 §5). Null otherwise.
      appHub: (() => {
        const app = appOf(config.runner?.targets?.local);
        const project = projectOfBlueprint(blueprint);
        return app && project ? { project, app } : null;
      })(),
      hasPrototype: Boolean(prototypeDir(blueprint)),
      // The check source each rule carries in the tree, for the detail
      // pane's disclosure when the ledger has not recorded any yet.
      checkSource: sourceRefs(config, blueprint.codeRoot ?? blueprint.projectRoot),
      identity: defaultActor(blueprint.codeRoot ?? blueprint.projectRoot),
      // Whether the code answering this request is the code on disk. The
      // panel wears the same badge for this that it wears for a stale
      // extension copy, because it is the same failure one layer down.
      server: (() => {
        const newest = newestCodeChange();
        return {
          booted: new Date(BOOTED_AT).toISOString(),
          stale: newest > BOOTED_AT,
          changed: newest ? new Date(newest).toISOString() : null,
        };
      })(),
    };
  },

  'GET /api/checks': (blueprint, _req, url) => {
    const ruleId = url.searchParams.get('rule');
    const { targets, rows } = deriveStatus(blueprint, {
      checkRefs: checkedRuleIds(blueprint.config, blueprint.codeRoot ?? blueprint.projectRoot),
    });
    const row = rows.find((r) => r.rule === ruleId);
    if (!row) throw new Error(`unknown rule "${ruleId}"`);
    const recorded = [...new Set(targets.flatMap((t) => row.cells[t]?.checks ?? []))];
    const root = blueprint.codeRoot ?? blueprint.projectRoot;
    const scanned = [
      ...new Set((sourceRefs(blueprint.config, root)[ruleId] ?? []).map((r) => snapRef(root, r))),
    ];
    /*
     * Same order of preference as before - what a run recorded, else what the
     * tree carries - EXCEPT that a recorded ref the tree's own tag scan no
     * longer corroborates is drift: the file was edited above the test and
     * the old line points into a neighbor. Served literally, that showed the
     * evidence test's tail as this rule's source and failed the rule's own
     * check (the 2026-09-01T01-04-49Z run, refs recorded at :843/:869 against
     * a file whose tests had moved to :883/:909). The tree answers for
     * content then; the recorded ref stays visible as provenance.
     */
    const snapped = new Map(recorded.map((ref) => [ref, snapRef(root, ref)]));
    let serve;
    if (!recorded.length) serve = scanned.map((ref) => ({ ref }));
    else if (!scanned.length || recorded.every((ref) => scanned.includes(snapped.get(ref))))
      serve = recorded.map((ref) => ({ ref }));
    else {
      // Drifted recorded refs, queued per file in line order, so each current
      // test can name the stale line that used to be its address.
      const stale = new Map();
      for (const ref of recorded) {
        if (scanned.includes(snapped.get(ref))) continue;
        const file = ref.replace(/:\d+$/, '');
        if (!stale.has(file)) stale.set(file, []);
        stale.get(file).push(ref);
      }
      for (const q of stale.values())
        q.sort((a, b) => Number(a.match(/:(\d+)$/)?.[1]) - Number(b.match(/:(\d+)$/)?.[1]));
      const current = new Set(snapped.values());
      serve = scanned.map((ref) => {
        if (current.has(ref)) return { ref };
        const was = stale.get(ref.replace(/:\d+$/, ''))?.shift();
        return was ? { ref, recorded: was } : { ref };
      });
    }
    return {
      rule: ruleId,
      // Where to read the same lines on the web, when the tree is a GitHub
      // clone (n-0318). The panel builds the link; the server only knows.
      repo: repoWeb(root),
      checks: serve
        .map(({ ref, recorded: was }) => {
          const snip = checkSnippet(root, ref);
          return snip && was ? { ...snip, recorded: was } : snip;
        })
        .filter(Boolean),
    };
  },

  'POST /api/threads': (blueprint, _req, _url, body) => {
    const {
      kind = 'note',
      body: text,
      anchor = {},
      url,
      reason = null,
      options = null,
    } = body ?? {};
    const { said, added } = relayed(body);
    if (!THREAD_KINDS.includes(kind)) throw new Error(`kind must be ${THREAD_KINDS.join('|')}`);
    const via = provenance(body);
    // Why the note exists (ADR 0005 §1). The browser's doors file a person's
    // words - feedback unless the person says decision or request - and the
    // door validates the word; the default is decided where the record is
    // written, from who is acting.
    if (reason !== null && typeof reason !== 'string') throw new Error('reason must be a word');
    // A relayed note's body is what the person said.
    if (!(text || said) || typeof (text ?? said) !== 'string')
      throw new Error('body text required');
    const screen = anchor.screen ?? (url ? screenForUrl(blueprint, url) : null);
    // Fallback targeting: a pin with no anchored element under it keeps its
    // place by position, so feedback is never blocked by a missing anchor.
    // Positions are in the SURFACE's own CSS-pixel space, never the viewer's
    // screen pixels, so a pin holds its spot across zoom and pane changes.
    const point = (p) =>
      p && Number.isFinite(Number(p.x)) && Number.isFinite(Number(p.y))
        ? { x: Math.round(Number(p.x)), y: Math.round(Number(p.y)) }
        : null;
    // The spot is recorded whether or not an element was under it: it is
    // where the reviewer was pointing, and a pin drawn at the corner of its
    // element instead is a pin pointing at something else. The anchor is the
    // durable part alongside it - `offset` says where within the element the
    // spot was, so the same spot survives the element moving.
    const position = point(anchor.position);
    const offset = anchor.element ? point(anchor.offset) : null;
    // Which surface the reviewer was looking at, and at what viewport — a note
    // about a layout must never be read against the wrong width.
    const surface = ['prototype', 'app'].includes(anchor.surface) ? anchor.surface : null;
    const vp = anchor.viewport;
    const viewport =
      vp && typeof vp.name === 'string' && Number.isFinite(Number(vp.width))
        ? { name: vp.name, width: Math.round(Number(vp.width)) }
        : null;
    return writes.openThread(blueprint, {
      kind,
      body: text ?? said,
      via,
      reason,
      options,
      said,
      added,
      asIs: body.as_is === true,
      attachments: body.attachments ?? null,
      design: body.design ?? null,
      build: body.build ?? null,
      anchor: {
        ...(anchor.rule && { rule: anchor.rule }),
        ...(screen && { screen }),
        ...(anchor.element && { element: anchor.element }),
        ...(offset && { offset }),
        ...(position && { position }),
        ...(surface && { surface }),
        ...(viewport && { viewport }),
      },
    });
  },

  // What changed in a rule since a signature, and why
  // (panel.walkdown.what-changed-since-you-signed). The panel asks only for a
  // rule the reader signed on an older wording, and names the signature by
  // the hash and time its record carries.
  'GET /api/since-signed': (blueprint, _req, url) => {
    const id = url.searchParams.get('rule');
    const hit = collectRules(blueprint.features).find(({ rule }) => rule?.id === id);
    if (!hit) throw new Error(`unknown rule "${id}"`);
    return sinceSigned(hit, { hash: url.searchParams.get('hash'), at: url.searchParams.get('at') });
  },

  // The sitting in progress. A draft is not a run: it lives in drafts/, has
  // no run_id, and nothing derives verification from it — it exists so the
  // work behind an unfinished walkdown survives a reload, a second window,
  // or a closed browser, without editing history to get there.
  'GET /api/draft': (blueprint, _req, url) => ({
    draft: readDraft(blueprint.at.drafts.path, url.searchParams.get('target') ?? 'local'),
  }),

  'POST /api/draft': (blueprint, _req, _url, body) => {
    const { target = 'local', discard } = body ?? {};
    /*
     * The session's own fields come off the body through `sitting()` rather
     * than a list this handler keeps: a door that names its own subset is a
     * door that can quietly drop what the panel sent, which is exactly how a
     * sitting declared as eng and product came back from a reload as eng
     * alone (n-0230). One list, in lib/sitting.js, for every hop.
     */
    const session = sitting(body ?? {});
    // An emptied session and an explicit discard are the same thing: no
    // draft. Leaving a husk behind would haunt the next sitting.
    if (discard || !session.verdicts) {
      writes.discardDraft(blueprint, target);
      return { draft: null };
    }
    const rulesById = new Map(collectRules(blueprint.features).map(({ rule }) => [rule?.id, rule]));
    for (const [rule, status] of Object.entries(session.verdicts)) {
      if (!rulesById.has(rule)) throw new Error(`unknown rule "${rule}"`);
      if (!RESULT_STATUSES.includes(status)) throw new Error(`invalid status "${status}"`);
    }
    // Validated the same way the run door validates it, so a draft cannot
    // hold a signature the ledger would later refuse.
    if (session.signatures) session.signatures = normalizeSignatures(session.signatures);
    // The actor is stamped by writes.js, like every other name in the ledger.
    return { draft: writes.saveDraft(blueprint, { target, ...session }) };
  },

  'POST /api/walkdowns': (blueprint, _req, _url, body) => {
    const { target = 'local', results, roles, signatures } = body ?? {};
    /*
     * Validated here rather than shrugged off, because a role nobody
     * recognises is not a harmless label: acceptance is derived by matching
     * these against a rule's `signoff` list, so a typo signs nothing while
     * looking exactly like a signature. An empty list is not an error - it
     * means "none stated", which the ledger reads as engineering's.
     */
    const signedAs = normalizeRoles(roles);
    /*
     * No role, no walkdown (q-0312). An empty answer used to file a run under
     * no roles at all, which the ledger read as engineering's - the
     * historical default - so 29 rules carried an eng signature nobody gave
     * (q-0225). The panel asks who signs before a sitting starts; the door
     * asks again, because a record is forever.
     */
    if (!signedAs?.length && !(Array.isArray(signatures) && signatures.some((s) => s?.role)))
      throw new Error(
        'a walkdown signs for at least one role — say who is signing before it is recorded',
      );
    /*
     * Signatures are validated where the actor is known - finishWalkdown asks
     * the machine who is acting, and a signature with no signer named falls
     * back to that person. Sent from the panel they always name somebody, and
     * whoever that is, it is never who the RECORD is filed under: `actor`
     * stays the machine's own answer (q-0225).
     */
    if (!Array.isArray(results) || !results.length) throw new Error('results required');
    const rulesById = new Map(collectRules(blueprint.features).map(({ rule }) => [rule?.id, rule]));
    const prepared = results.map((r) => {
      if (!rulesById.has(r.rule)) throw new Error(`unknown rule "${r.rule}"`);
      if (!RESULT_STATUSES.includes(r.status)) throw new Error(`invalid status "${r.status}"`);
      const rule = rulesById.get(r.rule);
      return {
        rule: r.rule,
        status: r.status,
        ...(rule.statement &&
          ['pass', 'fail', 'approved'].includes(r.status) && {
            statement_hash: formatHash(rule),
          }),
        ...(r.threads?.length && { threads: r.threads }),
      };
    });
    const record = writes.finishWalkdown(blueprint, {
      target,
      baseUrl: blueprint.config?.runner?.targets?.[target]?.base_url ?? null,
      roles: signedAs,
      signatures,
      results: prepared,
    });
    // The roles come back so the panel can say what it actually filed
    // rather than what it hoped to - an emptied list files none.
    return {
      run_id: record.run_id,
      roles: record.roles ?? null,
      signatures: record.signatures ?? null,
      // The threads this pass closed on the person's behalf (ADR 0005), so
      // the panel can say so beside the verdict rather than leave them to be
      // found later.
      closed: record.closed ?? [],
      // The design requests the walk accepted, by approving every rule on
      // their screens (ADR 0015 §8).
      accepted: record.accepted ?? [],
    };
  },
};

/** The per-thread mutations: POST /api/threads/<id>/(replies|status|later). */
export function threadAction(blueprint, id, action, body) {
  // Later is a person reordering their own queue: no words, no status, no
  // provenance - so it neither needs nor takes the fields the others do.
  if (action === 'later') return { thread: writes.defer(blueprint, id).thread };
  /*
   * Who this is recorded under, and whether this machine may accept work at
   * all, are decided in lib/writes.js - one door for every interface. They
   * were decided here too, in the same words, until the CLI got a gate this
   * did not and a judging agent walked through the gap (n-0143).
   */
  const via = provenance(body);
  const { thread } =
    action === 'replies'
      ? writes.reply(blueprint, id, {
          body: body.body,
          via,
          asIs: body.as_is === true,
          attachments: body.attachments ?? null,
          ...relayed(body),
        })
      : writes.transition(blueprint, id, {
          status: body.status,
          reason: body.reason,
          via,
          chosen: chosenOf(body),
          attachments: body.attachments ?? null,
        });
  return { thread };
}

/** The choice an answer took, as the caller states it: a short label, or nothing. */
function chosenOf(body) {
  const c = body?.chosen;
  if (c === undefined || c === null) return null;
  if (typeof c !== 'string' || !c.trim())
    throw new Error('chosen names the option picked - a label, or leave it out');
  return c.trim();
}

/*
 * A person's words a machine is relaying, and what it added beside them.
 * Both are plain text or absent; the policy for what they mean lives in
 * lib/writes.js (whoseWords), and a door only carries them.
 */
function relayed(body) {
  const text = (v, name) => {
    if (v === undefined || v === null) return null;
    if (typeof v !== 'string') throw new Error(`${name} is text`);
    return v;
  };
  const said = text(body?.said, 'said');
  // A relay that sends `body` beside `said` means the body as its addition -
  // the one message has one set of the person's words, and the rest is the
  // machine's.
  return { said, added: text(body?.added, 'added') ?? (said ? text(body?.body, 'body') : null) };
}

/*
 * How a message arrived, as the caller states it. `via` is provenance, never
 * attribution: it rides beside the author (`via: agent`) and is the one
 * thing an interface may say about who is acting. The CLI has always
 * carried it (--as-agent); the API dropped it on the floor, so an agent
 * driving the panel or the embed filed under a person's bare name
 * (n-0152). Anything that is not a short plain string is no provenance.
 */
/*
 * The `via` a caller states, or a refusal - never a quiet nothing.
 *
 * This returned null for anything it did not like: a non-string, or a string
 * over forty characters. Null reads as "no machine was involved", which is
 * exactly the claim `via` exists to prevent anybody making falsely - so a
 * 41-character honest self-description ("an automated judging agent driven by
 * claude-opus-5...") was erased on the way in, and the acceptance gate in
 * lib/threads.js then found no provenance to refuse. The boundary was exact:
 * forty characters refused, forty-one accepted (n-0216).
 *
 * n-0212 had just closed that hole at the gate, and this re-opened it one
 * layer earlier. The rule is the same one both times: a `via` that is present
 * and unusable must never be treated as a `via` that is absent. So the cap
 * stays - it keeps a field meant for a short label short - and going over it
 * is a worded refusal rather than a silent erasure.
 */
function provenance(body) {
  const v = body?.via;
  if (v === undefined || v === null) return null;
  if (typeof v !== 'string' || !v.trim())
    throw new Error('via names what typed this — a non-empty string, or leave it out');
  if (v.trim().length > 40)
    throw new Error(`via is ${v.trim().length} characters — it is a short label, at most 40`);
  return v.trim();
}
