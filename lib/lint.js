import { existsSync, readFileSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { parse } from '../vendor/yaml.js';
import { anchorId } from './anchor-id.js';
import {
  collectRules,
  formerIds,
  loadBlueprint,
  proposalsDir,
  prototypeDir,
  verifyList,
} from './blueprint.js';
import { SERVED_BY } from './blueprint-host.js';
import { extractRuleRefs, runListCommand, scanCheckFiles } from './checks.js';
import { fixturesFor } from './fixtures.js';
import { hashMatches } from './hash.js';
import {
  blueprintFlag,
  blueprintNameFlag,
  canon,
  escapingLinks,
  expand,
  KINDS,
  SPEC_FILE,
  within,
} from './locations.js';
import { missingApp, projectOfBlueprint, rangeHolding } from './machine-hub.js';
import { peopleOf, signedInAs, signInSteps, userSetup, usersOf } from './personas.js';
import { siblingsOf, threadIdsIn } from './project.js';
import { applyShape, RULE_SHAPE, RUN_SHAPE, THREAD_SHAPE } from './schema.js';
import { screenKey } from './screen-match.js';
import {
  describeSetup,
  fill,
  STEP_KINDS,
  setupOf,
  setupSignature,
  stepFixtures,
  stepKind,
  usedFixtures,
} from './setup.js';
import { tracking } from './standard.js';
import { labelClashes } from './threads.js';
import { DESIGNERS, isLiveRequest } from './vocab.js';
import { voiceFindings } from './voice.js';

const BACKTICK_TOKEN = /`([A-Za-z0-9][A-Za-z0-9._-]*)`/g;

/*
 * Lint is a reader now. What a blueprint may SAY - the fields, their
 * vocabularies, and the exact wording of every complaint - is declared in
 * lib/schema.js, and this file applies those shapes and keeps only what a
 * shape cannot know: the checks that need the whole blueprint in hand.
 * Duplicate ids, statement-hash currency, checks coverage, storyboard claims
 * and drift are relations between documents, not properties of one.
 */

/**
 * Lint a loaded blueprint. Returns findings: { level: 'error'|'warn', category,
 * file, subject, message }. Pass { checks: false } to skip running runner.list.
 */
export function lint(blueprint, { checks = true } = {}) {
  // Every command a finding names writes into this blueprint, so it names it.
  const bp = blueprintFlag(blueprint.dir);
  /*
   * The other blueprints in this one's project, read once and only when a
   * check needs them: their rule ids and their thread ids.
   */
  let sibling = null;
  const project = () => {
    if (sibling) return sibling;
    sibling = { rules: new Set(), threads: new Set(), screens: new Set() };
    for (const s of siblingsOf(blueprint.dir)) {
      try {
        const b = loadBlueprint(s.dir);
        for (const { rule } of collectRules(b.features)) if (rule?.id) sibling.rules.add(rule.id);
        // And the ids its rules used to have, which the shared ledger still names.
        for (const old of formerIds(b.features).keys()) sibling.rules.add(old);
        for (const sc of b.storyboard?.screens ?? [])
          if (sc?.id) sibling.screens.add(String(sc.id));
      } catch {
        // A sibling that will not load is its own lint's to report.
      }
      for (const id of threadIdsIn(s.threads)) sibling.threads.add(id);
    }
    return sibling;
  };
  const { dir, projectRoot, config, storyboard, features, threads, runs, problems } = blueprint;
  // Display ids stay spec-relative; anything reaching for CODE - the list
  // command, the check scan - hangs off the code root instead (issue #7).
  const codeRoot = blueprint.codeRoot ?? projectRoot;
  const findings = [];
  /*
   * Shown relative to whichever root actually holds the file. Blueprint files
   * read against the spec, check files against the code, and with the spec
   * out of the repository those are different directories - relativising
   * everything against one of them printed the other as a ladder of `../`
   * that named a real file and helped nobody.
   */
  const display = (file) => {
    if (!file) return null;
    for (const root of [projectRoot, codeRoot])
      if (file === root || file.startsWith(root + '/')) return relative(root, file);
    return file;
  };
  const add = (level, category, file, subject, message) =>
    findings.push({ level, category, file: display(file), subject, message });

  for (const p of problems) add('error', 'schema', p.file, null, p.message);

  /*
   * What git sees, set against what the tree promises. A rule hiding the
   * spec, a root `.gitignore` swallowing `.walkdown/`, an ignore file that
   * keeps nothing out, a promise the rule does not keep for a home standing
   * elsewhere - each is a project that is not set up the way it says, and
   * lint is where that has to be loud (n-0179, n-0180, n-0181). Asked only
   * of a declared project inside a git repository; anything else has no
   * promise to break.
   */
  /*
   * And the layout itself. Every blueprint walkdown answers for lives in a
   * home - one folder, spec.yml in it, with threads, runs, evidence and
   * drafts beside (ADR 0014 §5) - and its row names that home. A row that
   * does not is one walkdown did not write, and this is the flag a person
   * needs before their agent goes looking for records no path leads to.
   */
  if (blueprint.at?.blueprint) {
    const at = blueprint.at;
    const cfg = at.config.registry?.path ?? at.config.path;
    if (at.spec.path && !existsSync(join(at.spec.path, SPEC_FILE)))
      add(
        'error',
        'locations',
        cfg,
        at.id,
        `\`${at.id}\`'s home ${at.spec.path} holds no ${SPEC_FILE} — every blueprint lives in one folder with its spec.yml in it: \`walkdown blueprints new\` lays one out, \`walkdown upgrade\` flattens an old one.`,
      );
    /*
     * A home kept on this machine whose folder name a teammate has since
     * committed: `blueprints commit` would refuse it, and the moment to hear
     * that is before anybody tries (ADR 0014 §7).
     */
    const checkout = at.blueprint?.checkout ? canon(expand(String(at.blueprint.checkout))) : null;
    if (checkout && at.homeDir && !within(canon(at.homeDir), checkout)) {
      const there = join(checkout, '.walkdown', 'blueprints', basename(at.homeDir));
      if (existsSync(there))
        add(
          'warn',
          'locations',
          cfg,
          at.id,
          `\`${at.id}\` is kept in ${at.homeDir}, and ${there} is already committed under the same folder name — \`blueprints commit\` would refuse it. \`walkdown blueprints rename ${at.id} <name> --folder <folder>\` gives it another.`,
        );
    }
    for (const kind of KINDS)
      if (!at[kind]?.path)
        add(
          'error',
          'locations',
          cfg,
          at.id,
          `\`${at.id}\` has nowhere to keep ${kind} — ${at[kind]?.why ?? 'the entry names no path and no home'}.`,
        );
    /*
     * A line in the personal config that the resolver set aside because of
     * THIS blueprint - a default that would have filed its records beside
     * its home (#18). Said here as well as in `where`, because lint is what
     * an agent runs, and "0 threads" over nine it had just written is the
     * failure that went unnoticed.
     */
    for (const ig of at.config.ignored ?? [])
      if (String(ig.key).startsWith('defaults.') && ig.id === at.blueprint?.id)
        add(
          'warn',
          'locations',
          at.config.path,
          at.id,
          `profile.yml's \`${ig.key}: ${ig.value}\` is not used — it ${ig.why}.`,
        );
  }
  /*
   * And the doors out of it. A symlink under the home whose target sits
   * outside is a path walkdown's writers will write through, so scaffolding
   * this blueprint edits a file nobody named - which is how `init --force`
   * once truncated lib/templates/AGENTS.md through the link that was
   * blueprint/AGENTS.md, with every other check still green. A warning, not
   * an error: linking outward can be deliberate, and the reader is the one
   * who knows.
   */
  const wd = blueprint.at?.homeDir ?? null;
  if (wd)
    for (const link of escapingLinks(wd))
      add(
        'warn',
        'locations',
        link.path,
        null,
        `symlink to \`${link.target}\`, which resolves outside the home (${link.resolved}) — walkdown writes through it, so scaffolding this blueprint edits that file instead. Replace it with a copy, or point it inside the home.`,
      );

  if (blueprint.at?.blueprint)
    for (const f of tracking(blueprint.at).findings)
      add(
        f.level,
        'tracking',
        blueprint.at.walkdown?.path ? join(blueprint.at.walkdown.path, '.gitignore') : null,
        null,
        f.message,
      );

  const screens = new Map((storyboard?.screens ?? []).map((s) => [s?.id, s]));
  const declaredAnchors = new Set((storyboard?.screens ?? []).flatMap((s) => s?.anchors ?? []));
  const rules = collectRules(features);
  const ruleIds = new Map();
  const registries = { screens, anchors: declaredAnchors, rules: ruleIds };
  let both = null;
  const projectRegistries = () => {
    if (both) return both;
    const sib = project();
    if (!sib.rules.size && !sib.screens.size) return (both = registries);
    // Each registry keeps its own shape - a Map stays a Map - with the
    // siblings' ids added; the shape checks only ever ask `.has`.
    const plus = (reg, ids) => {
      const out = reg instanceof Map ? new Map(reg) : new Set(reg);
      for (const id of ids)
        if (!out.has(id))
          out instanceof Map ? out.set(id, /** @type {any} */ ({ id })) : out.add(id);
      return out;
    };
    return (both = {
      ...registries,
      screens: plus(screens, sib.screens),
      rules: plus(ruleIds, sib.rules),
    });
  };
  const retiredIds = new Set(rules.filter((r) => r.rule?.retired).map((r) => r.rule.id));
  // Ids a rule used to have (`walkdown rules rename`), old -> new.
  const was = formerIds(features);
  const now = (id) => was.get(String(id)) ?? id;
  // Open and answered wait on an agent. An addressed thread waits on the
  // person, and the panel's Threads view already lists those it cannot walk to.
  const OPEN_ON = new Set(['open', 'answered']);

  /*
   * A former id resolves to its rule, so a record or a thread that still
   * names it is not a reference to nothing. One that is also a live id, or
   * a former id of two rules, would mean two things at once.
   */
  const formerSeen = new Map();
  for (const { file, rule } of rules)
    for (const old_ of [rule?.formerly ?? []].flat().map(String)) {
      if (rules.some((r) => String(r.rule?.id) === old_))
        add(
          'error',
          'ids',
          file,
          rule.id,
          `former id \`${old_}\` is also the id of a rule - an old id names one rule or none`,
        );
      else if (formerSeen.has(old_))
        add(
          'error',
          'ids',
          file,
          rule.id,
          `former id \`${old_}\` is also a former id of ${formerSeen.get(old_)}`,
        );
      formerSeen.set(old_, rule.id);
    }

  // --- features: shape, then currency and step references --------------------
  for (const { file, story, rule } of rules) {
    const id = rule?.id;
    if (!id) {
      add('error', 'schema', file, story?.id, 'rule is missing an id');
      continue;
    }
    if (ruleIds.has(id))
      add('error', 'ids', file, id, `duplicate rule id (also in ${ruleIds.get(id)})`);
    ruleIds.set(id, relative(projectRoot, file));

    const { halted } = applyShape(rule, RULE_SHAPE, { story: story?.id, registries }, (l, c, m) =>
      add(l, c, file, id, m),
    );
    if (halted) continue; // retired: registered, then left alone

    /*
     * Currency, not shape: whether the steps still describe THIS statement is
     * a relation between two fields and the hash that pinned them together.
     */
    /*
     * The statement is the claim; the reason lives in `because` and what
     * happened in `history`, neither of which is hashed. A "because" inside
     * the statement is rationale that will stale every verdict the next time
     * somebody improves its English (2026-09-13).
     */
    if (rule.statement && /\b(because|so that)\b/i.test(String(rule.statement)))
      add(
        'warn',
        'statement-carries-why',
        file,
        id,
        'the statement argues for itself — move the reason to `because:` (and what happened to `history:`); the statement is the claim alone',
      );
    /*
     * The statement is the goal in a breath, read by product and design as
     * much as by whoever builds it. Past forty-five words or three sentences
     * it has started restating its own steps, or arguing, or narrating -
     * the shape every voice problem arrives in (ADR 0004). The median here is
     * thirty-one. And a `because` past thirty-five words is usually carrying
     * what happened - a date, a count, a past tense - which is `history`.
     */
    const words = (s) =>
      String(s ?? '')
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;
    const sentences = (s) => (String(s ?? '').match(/[.!?](\s|$)/g) ?? []).length;
    if (rule.statement && (words(rule.statement) > 45 || sentences(rule.statement) >= 3))
      add(
        'warn',
        'statement-reads-as-a-paragraph',
        file,
        id,
        `the statement is ${words(rule.statement)} words in ${sentences(rule.statement) || 1} sentence(s) — say the goal in one breath and let the steps carry the rest`,
      );
    if (rule.because && words(rule.because) > 35)
      add(
        'warn',
        'because-carries-history',
        file,
        id,
        `the because is ${words(rule.because)} words — a reason is timeless; what happened, with its date or count, belongs in \`history:\``,
      );
    /*
     * The voice, field by field (docs/13-voice.md, n-0323): the faults that
     * keep a sentence from reading to a stranger, each named with what to
     * do instead. Warnings, like the two above - a person decides.
     */
    const thenSteps = Array.isArray(rule.steps?.then) ? rule.steps.then.map(String) : [];
    const voiced = [
      ['statement', rule.statement, { field: 'statement', steps: thenSteps }],
      ['because', rule.because, { field: 'because' }],
      ['history', rule.history, { field: 'history' }],
      ...['given', 'when', 'then'].flatMap((phase) =>
        (Array.isArray(rule.steps?.[phase]) ? rule.steps[phase] : [])
          .filter((st) => typeof st === 'string')
          .map((st) => [`${phase} step`, st, { field: 'step' }]),
      ),
    ];
    for (const [what, text, opts] of voiced)
      for (const f of voiceFindings(text, opts))
        add('warn', 'voice', file, id, `${what}: ${f.message}`);
    /*
     * Where opening the rule takes the panel (ADR 0016). It has to be an
     * anchor one of the rule's screens declares: a focus nothing carries
     * would open the rule at the top while claiming to open at an element.
     */
    if (rule.focus != null) {
      const own = (Array.isArray(rule.screens) ? rule.screens : [])
        .map((sid) => screens.get(sid))
        .filter(Boolean);
      const anchors = [...new Set(own.flatMap((s) => s?.anchors ?? []))];
      // A screen id nobody declared is already its own error, which says
      // what to fix; saying the rule names no screen as well would mislead.
      const typo = !own.length && Array.isArray(rule.screens) && rule.screens.length;
      if (!typo && !anchors.includes(rule.focus)) {
        const either = (xs) =>
          xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} or ${xs.at(-1)}`;
        const names = own.map((s) => s.id);
        const shown = anchors.slice(0, 5).join(', ');
        const more = anchors.length > 5 ? ` and ${anchors.length - 5} more` : '';
        add(
          'error',
          'storyboard',
          file,
          id,
          !names.length
            ? `focus \`${rule.focus}\` is set, but the rule names no screen — add the screen it is on to \`screens\``
            : `focus \`${rule.focus}\` is not an anchor on its ${names.length === 1 ? 'screen' : 'screens'}, ${either(names)} — declare it on ${names.length === 1 ? names[0] : 'one of them'} in the storyboard${anchors.length ? `, or point focus at an anchor ${names.length === 1 ? 'it declares' : 'they declare'}: ${shown}${more}` : ''}`,
        );
      }
    }
    if (rule.statement && rule.steps) {
      const stored = rule.steps.statement_hash;
      if (!stored)
        add(
          'warn',
          'stale-steps',
          file,
          id,
          `steps have no statement_hash (run \`walkdown hash --write${bp}\`)`,
        );
      else if (!hashMatches(stored, rule))
        add(
          'error',
          'stale-steps',
          file,
          id,
          `statement_hash does not match the statement and steps — the wording moved; \`walkdown hash --write${bp}\` re-stamps it (add \`--reword "<why>"\` if the meaning did not change, and verdicts stay current)`,
        );

      for (const phase of ['given', 'when', 'then']) {
        for (const step of rule.steps[phase] ?? []) {
          // An unquoted ": " turns a YAML scalar into a map, and the panel
          // renders that as [object Object] — always an authoring mistake.
          if (typeof step !== 'string') {
            add(
              'error',
              'steps',
              file,
              id,
              `a ${phase} step is not a string — an unquoted ": " in YAML parses as a map`,
            );
            continue;
          }
          for (const m of String(step).matchAll(BACKTICK_TOKEN)) {
            const token = m[1];
            /*
             * Declared is declared, dot or no dot: an anchor named
             * `level-icon-organization` is as much an anchor as `home.cta`,
             * and the panel already highlights it as one (#6). The dot only
             * guesses which of the two a token NOBODY declared meant to be.
             */
            if (declaredAnchors.has(token) || screens.has(token)) continue;
            if (token.includes('.')) {
              if (declaredAnchors.size)
                add('warn', 'storyboard', file, id, `step mentions undeclared anchor \`${token}\``);
            } else {
              add('warn', 'storyboard', file, id, `step mentions unknown screen \`${token}\``);
            }
          }
        }
      }
    }
  }

  // --- checks: coverage and reverse linkage ---------------------------------
  /*
   * What the suite claims: the framework's own list when the blueprint names
   * one, and otherwise the rule tags written in the files under
   * authoring.location - the scan this lint makes below anyway. The scaffold
   * used to name Playwright's lister, which costs over a second a lint in a
   * project with no Playwright, so a cheap read is the default and a
   * framework's lister is for tags the files cannot show.
   */
  for (const [old_, id] of was) if (!ruleIds.has(old_)) ruleIds.set(old_, `formerly, now ${id}`);
  const listed = !checks
    ? null
    : config?.runner?.list
      ? runListCommand(config, codeRoot)
      : config?.authoring?.location
        ? {
            error: null,
            raw: scanCheckFiles(config, codeRoot)
              .map((h) => `@rule:${h.ruleId}`)
              .join('\n'),
          }
        : null;
  if (listed) {
    if (listed.error) {
      add('warn', 'coverage', null, 'runner.list', `list command failed: ${listed.error}`);
    } else {
      const refs = extractRuleRefs(listed.raw);
      for (const { file, rule } of rules) {
        if (!rule?.id || !rule.statement || rule.retired) continue;
        // A warning, not an error: a blueprint may legitimately run ahead of
        // the build, and status already reports the unrun tier as `never`.
        if (
          verifyList(rule).includes('checks') &&
          !refs.has(rule.id) &&
          ![rule.formerly ?? []].flat().some((o) => refs.has(String(o)))
        )
          add(
            'warn',
            'coverage',
            file,
            rule.id,
            'verify includes checks but no check references this rule yet',
          );
      }
      /*
       * A project's blueprints share its test suite (ADR 0013 §2): a check
       * tagged with a sibling's rule is the sibling's, not a missing rule.
       */
      const siblingRules = project().rules;
      for (const ref of refs)
        if (was.has(ref))
          add(
            'warn',
            'renamed',
            null,
            ref,
            `a check is tagged with \`${ref}\`, which was renamed - tag it \`${was.get(ref)}\``,
          );
        else if (!ruleIds.has(ref) && !siblingRules.has(ref))
          add(
            'error',
            'coverage',
            null,
            ref,
            'a check references this rule id, but no such rule exists',
          );
    }
  }

  /*
   * A check that counts for nothing, two ways (2026-09-16: two rules were
   * built and checked and still read as unbuilt, so the panel offered
   * "approve the wording" where Pass/Fail was due, and the person approved
   * and then had to come back).
   *
   * One: a check is tagged with a rule that never asked for the checks tier.
   * The tier is opt-in per rule, so the check runs, passes, and fills no
   * cell. An error - nobody writes a check for a rule and means it to be
   * ignored. Two: the tier is asked for and the check exists, and the
   * ledger holds no checks run for the rule at all - the suite was only
   * ever run unrecorded. A warning - the build is there, the record is not.
   */
  const written = scanCheckFiles(config, codeRoot);
  const checkedIds = new Set(written.map((h) => now(h.ruleId)));
  const recorded = new Set(
    (blueprint.runs ?? [])
      .map((r) => r.data)
      .filter((r) => r?.kind === 'checks')
      .flatMap((r) => (r.results ?? []).map((x) => x?.rule))
      .filter(Boolean)
      .map(now),
  );
  for (const { file, rule } of rules) {
    if (!rule?.id || rule.retired || !checkedIds.has(rule.id)) continue;
    const where = written.find((h) => now(h.ruleId) === rule.id);
    if (!verifyList(rule).includes('checks'))
      add(
        'error',
        'coverage',
        file,
        rule.id,
        `a check references this rule (${display(where.file)}:${where.line}) but the rule does not ask for the checks tier - the check fills no cell until \`verify: [checks]\` is on it`,
      );
    else if (!recorded.has(rule.id))
      add(
        'warn',
        'coverage',
        file,
        rule.id,
        'checked but never recorded - the ledger holds no checks run for this rule, so it reads as unbuilt and asks for an approval where a pass is due; a recorded run of the suite fills the cell',
      );
  }

  // stale check comments: a sha256 near a rule ref that no longer matches
  for (const hit of written) {
    if (!hit.hash || !ruleIds.has(hit.ruleId)) continue;
    const rule = rules.find((r) => r.rule?.id === hit.ruleId)?.rule;
    if (rule?.statement && !hashMatches(hit.hash, rule))
      add(
        'warn',
        'stale-check',
        hit.file,
        hit.ruleId,
        `check (line ${hit.line}) was written against an older statement (hash mismatch)`,
      );
  }

  /*
   * A setup the panel cannot run (ADR 0017 §1). A step of a kind it does not
   * know and a recipe nobody declared are refused: the panel would stop on
   * them in front of a reviewer. An anchor the screen does not declare is
   * only warned about, because the page may well carry it.
   */
  const storyboardFile = join(dir, 'storyboard.yml');
  const liveScreens = (storyboard?.screens ?? []).filter((s2) => s2?.id && !s2.retired);
  const recipeNames = Object.keys(storyboard?.recipes ?? {});
  /*
   * Who the blueprint's people are (ADR 0018 §2), read before anything that
   * names one. Where they could not be read, nothing that depends on them is
   * checked: the fault, if there is one, is said once and at its source.
   */
  const people = peopleOf(blueprint);
  const signIn = (s2) => signInSteps(s2, people);
  /*
   * A screen's identity, with who it is signed in as. Where the people could
   * not be read there are no steps to compare, so the name as written stands
   * in: two screens `as:` different users are still not called a tie.
   */
  const identity = (s2) => {
    const who = signedInAs(s2, people);
    return `${who.kind === 'unread' ? `as:${who.as}\n` : ''}${setupSignature(s2, storyboard, signIn(s2))}`;
  };
  const names = (ids) => ids.map(String).join(', ');
  // Where a missing name would be declared: here, or in the blueprint this one takes its people from.
  const under = (key) =>
    people.state === 'from'
      ? `\`${key}:\` in blueprint \`${people.from}\``
      : `the storyboard's \`${key}:\``;
  {
    const P = (level, subject, message) => add(level, 'personas', storyboardFile, subject, message);
    const declarer = (d) => (d?.length ? `: ${names(d)}` : '');
    if (people.state === 'foreign')
      P(
        'error',
        'personas_from',
        `names \`${people.from}\`, which is not a blueprint in this project. Name the blueprint of this project that declares them${declarer(people.declarers)}`,
      );
    if (people.state === 'chained')
      P(
        'error',
        'personas_from',
        `names \`${people.from}\`, which takes its own personas from another blueprint — name the blueprint that declares them${declarer(people.declarers)}`,
      );
    if (people.state === 'both')
      P(
        'error',
        'personas_from',
        `this storyboard takes its personas from \`${people.from}\` and declares \`${people.own[0]}:\` of its own — two copies drift. Remove \`${people.own[0]}:\` here, or remove \`personas_from:\` and declare them all here`,
      );
    if (people.state === 'unread')
      P(
        'warn',
        'personas_from',
        `blueprint \`${people.from}\` is not registered on this machine, so its personas could not be read. Nothing that names a persona, user, system or group was checked — \`walkdown blueprints import <its folder>\` registers it`,
      );
  }
  const personaIds = people.personas.map((p2) => String(p2.id));
  const systemIds = people.systems.map((s2) => String(s2.id));
  // Declared here: what the storyboard itself says about its people.
  if (people.state === 'own') {
    const P = (subject, message) => add('error', 'personas', storyboardFile, subject, message);
    for (const p2 of people.personas) {
      if (!p2.title)
        P(
          p2.id,
          'persona has no `title:` — a lane, the Personas list and a story each show it by its title. Give it one',
        );
      for (const u of p2.users ?? [])
        if (u && !u.title)
          P(
            `${p2.id}.${u.id}`,
            "user has no `title:` — a rule's detail says who is signed in by it. Give it one",
          );
    }
    for (const s2 of people.systems)
      if (!s2.title) P(s2.id, 'system has no `title:` — a lane shows it by its title. Give it one');
    for (const id of [...new Set(personaIds)]) {
      if (personaIds.filter((x) => x === id).length > 1)
        P(
          id,
          'two personas have this id — a lane, an `as:` and a sign-in each name one by its id. Rename one of them',
        );
      if (systemIds.includes(id))
        P(
          id,
          'this id is both a persona and a system — a lane, an `as:` and a `by:` each name one by its id, so an id that is both means two things. Rename one of them',
        );
    }
    const groupIds = people.groups.map((g) => String(g.id));
    if (groupIds.length)
      for (const [kind, all] of [
        ['persona', people.personas],
        ['system', people.systems],
      ])
        for (const one of all)
          if (one.group !== undefined && !groupIds.includes(String(one.group)))
            P(
              one.id,
              `${kind} names group \`${one.group}\`, which is not under the storyboard's \`groups:\` — declare it there, or name one that is: ${names(groupIds)}`,
            );
    for (const s2 of people.systems)
      if (s2.users !== undefined)
        P(
          s2.id,
          'system has `users:`, and nobody signs in as a system — move them to the persona who signs in, or declare this as a persona',
        );
  }
  /*
   * Who acts in a story, and who a screen is signed in as (ADR 0018 §3).
   * Nothing is read from a story's "As a" sentence: that names who it is
   * for, and `as:` names who does it.
   */
  const asList = (story) =>
    story?.as === undefined || story.as === null ? [] : [story.as].flat().map(String);
  const usedPersonas = new Set();
  if (people.known) {
    const own = systemIds.filter(
      (id) => !people.systems.find((s2) => String(s2.id) === id)?.outside,
    );
    for (const { file, data } of features)
      for (const story of data?.stories ?? []) {
        if (!story?.id) continue;
        const S = (message) => add('error', 'personas', file, story.id, message);
        const as = asList(story);
        const by = story.by === undefined || story.by === null ? null : String(story.by);
        for (const id of as) usedPersonas.add(id);
        if (as.length && by) {
          S(
            `story has both \`as: ${names(as)}\` and \`by: ${by}\` — a persona acts in a story or a system does, never both. Keep the one that does what the story describes`,
          );
          continue;
        }
        for (const id of as)
          if (!personaIds.includes(id))
            S(
              systemIds.includes(id)
                ? `\`as:\` names \`${id}\`, which is a system — a story a system acts in says \`by: ${id}\``
                : `\`as:\` names \`${id}\`, which is not a persona — declare it under ${under('personas')}${personaIds.length ? `, or name one that is: ${names(personaIds)}` : ''}`,
            );
        if (by && !systemIds.includes(by))
          S(
            `\`by:\` names \`${by}\`, which is not a system — declare it under ${under('systems')}${own.length ? `, or name one that is: ${names(own)}` : ''}`,
          );
        else if (by && !own.includes(by))
          S(
            `\`by:\` names \`${by}\`, which is marked \`outside: true\` — what another company's system does is nobody's here to verify. Name a system of your own, or leave \`by:\` out`,
          );
      }
    for (const s2 of liveScreens) {
      const who = signedInAs(s2, people);
      if (who.kind === 'no-persona')
        add(
          'error',
          'personas',
          storyboardFile,
          s2.id,
          `\`as:\` names \`${who.as}\`, which is not a persona — declare it under ${under('personas')}${personaIds.length ? `, or name one that is: ${names(personaIds)}` : ''}`,
        );
      if (who.kind === 'no-user') {
        const has = (who.persona.users ?? []).map((u) => `${who.persona.id}.${u.id}`);
        add(
          'error',
          'personas',
          storyboardFile,
          s2.id,
          `\`as:\` names \`${who.as}\`, and persona ${who.persona.id} has no user \`${who.user}\` — add it under ${who.persona.id}'s \`users:\`${has.length ? `, or name one it has: ${names(has)}` : ''}`,
        );
      }
      if (who.persona?.id) usedPersonas.add(String(who.persona.id));
    }
    /*
     * A rule on a screen signed in as a persona its story does not name. It
     * is often right, so it is a warning, once a rule, and never given for a
     * story `by:` a system: nobody signs in as one.
     */
    const a = (word) => `${/^[aeiou]/i.test(word) ? 'an' : 'a'} ${word}`;
    for (const { file, story, rule } of collectRules(features)) {
      const as = asList(story);
      // A story naming nobody declared has its own error, and no lane to be on the wrong side of.
      if (!rule?.id || !as.length || story.by || !as.every((id) => personaIds.includes(id)))
        continue;
      for (const sid of [rule.screens ?? []].flat()) {
        const s2 = liveScreens.find((x) => x.id === sid);
        const who = s2 ? signedInAs(s2, people) : null;
        const on = who?.persona?.id ? String(who.persona.id) : null;
        if (!on || as.includes(on)) continue;
        add(
          'warn',
          'personas',
          file,
          rule.id,
          `this rule is on screen \`${sid}\`, which is signed in as ${on}, and its story ${story.id} is \`as: ${names(as)}\`. Nothing is refused. If the rule is about what ${a(on)} does, move it to a story that is \`as: ${on}\`. If it is about what the ${as[0]}'s request leads to, leave it here.`,
        );
        break;
      }
    }
  }
  // A persona nothing names, here or in a sibling that takes its personas from here.
  if (people.state === 'own' && people.personas.length) {
    const idle = [...new Set(personaIds)].filter(
      (id) => !usedPersonas.has(id) && !systemIds.includes(id),
    );
    if (idle.length)
      for (const sib of siblingsOf(blueprint.dir)) {
        try {
          const b = loadBlueprint(sib.dir);
          if (!b.storyboard?.personas_from) continue;
          for (const { data } of b.features)
            for (const story of data?.stories ?? [])
              for (const id of asList(story)) usedPersonas.add(id);
          for (const s2 of b.storyboard?.screens ?? [])
            if (s2?.app?.as) usedPersonas.add(String(s2.app.as).split('.')[0]);
        } catch {
          // A sibling that will not load is its own lint's to report.
        }
      }
    for (const id of idle)
      if (!usedPersonas.has(id))
        add(
          'warn',
          'personas',
          storyboardFile,
          id,
          'no story and no screen names this persona in its `as:`, so its lane has nothing in it — name it on a story it acts in, or remove it',
        );
  }

  /*
   * A screen nobody signs in as, in a storyboard where some screen signs in
   * as a user (q-0654): the app still holds that session when this screen
   * opens, so it wants a step of its own that signs out. A setup of any kind,
   * steps, a recipe or prose, is the author having said what happens first.
   */
  if (people.known) {
    const who = liveScreens.map((s2) => ({ s2, who: signedInAs(s2, people) }));
    const first = who.find((w) => w.who.kind === 'user');
    if (first)
      for (const { s2, who: nobody } of who) {
        if (nobody.kind !== 'nobody') continue;
        const own = s2.app?.setup;
        if (Array.isArray(own) ? own.length : own) continue;
        add(
          'warn',
          'personas',
          storyboardFile,
          s2.id,
          `nobody signs in for this screen, because persona ${nobody.persona.id} has no users. Screen ${first.s2.id} signs in as ${first.who.id}, so that session may still be there when this screen opens — give this screen a setup step that signs out`,
        );
      }
  }

  /*
   * One setup's steps, a screen's or a user's (ADR 0018 §8: a user's setup is
   * linted as a screen's is, with each finding naming the user).
   */
  const lintSetup = (setup, subject, whose, recipes, waits) => {
    if (setup.kind !== 'steps') return;
    if (setup.missingRecipe) {
      add(
        'error',
        'storyboard',
        storyboardFile,
        subject,
        `${whose}setup names recipe \`${setup.recipe}\`, which is not under the storyboard's \`recipes:\` — declare it there${recipes.length ? `, or name one that is: ${recipes.join(', ')}` : ''}`,
      );
      return;
    }
    setup.steps.forEach((step, i) => {
      const kind = stepKind(step);
      const n = i + 1;
      if (!STEP_KINDS.includes(kind)) {
        add(
          'error',
          'storyboard',
          storyboardFile,
          subject,
          `${whose}setup step ${n} is ${kind ? `\`${kind}\`` : 'not a step'}, which the panel cannot run — a step is \`visit\`, \`post\` or \`wait_for\`. To reach a state ${kind ? `a ${kind}` : 'it'} reaches, give it a dev route and \`visit\` it, or have the seed make it`,
        );
        return;
      }
      if (typeof step[kind] !== 'string' || !step[kind]) {
        add(
          'error',
          'storyboard',
          storyboardFile,
          subject,
          `${whose}setup step ${n} is \`${kind}\` with nothing to ${kind === 'wait_for' ? 'wait for — name an anchor' : `${kind} — give it a path`}`,
        );
        return;
      }
      // A step goes to the app under review, at the target's base URL
      // (ADR 0017 §1); a whole address would take the frame somewhere else.
      if (kind !== 'wait_for' && /^([a-z][a-z0-9+.-]*:)?\/\//i.test(step[kind])) {
        add(
          'error',
          'storyboard',
          storyboardFile,
          subject,
          `${whose}setup step ${n} ${kind}s \`${step[kind]}\`, a whole address — a step's path is relative to the target's base URL, so write the path alone`,
        );
        return;
      }
      if (kind === 'post') {
        const fields = step.fields;
        const flat =
          fields === undefined ||
          (fields &&
            typeof fields === 'object' &&
            !Array.isArray(fields) &&
            Object.values(fields).every((v) => ['string', 'number', 'boolean'].includes(typeof v)));
        if (!flat)
          add(
            'error',
            'storyboard',
            storyboardFile,
            subject,
            `${whose}setup step ${n} posts \`fields\` that are not a flat list of names and values — a post submits a form, so each field is a string, a number or a boolean`,
          );
      }
      if (kind === 'wait_for') {
        const said = waits(step.wait_for, n);
        if (said) add('warn', 'storyboard', storyboardFile, subject, said);
      }
    });
  };
  for (const s2 of liveScreens)
    lintSetup(setupOf(s2, storyboard), s2.id, '', recipeNames, (anchor, n) => {
      const own = s2.anchors ?? [];
      return own.includes(anchor)
        ? null
        : `setup step ${n} waits for \`${anchor}\`, which is not an anchor on this screen — declare it on ${s2.id}${own.length ? `, or wait for one it declares: ${own.join(', ')}` : ''}`;
    });
  /*
   * A user's wait_for has no screen of its own, so it is checked against the
   * screens that sign in as that user, and passes when any of them declares
   * the anchor. A user no screen signs in as has nothing to be checked against.
   */
  const users = people.known ? usersOf(people) : [];
  for (const { user, id } of people.state === 'own' ? users : []) {
    const theirs = liveScreens.filter((s2) => {
      const who = signedInAs(s2, people);
      return who.kind === 'user' && who.id === id;
    });
    lintSetup(
      userSetup(user, people),
      id,
      "this user's ",
      Object.keys(people.recipes),
      (anchor, n) => {
        const declared = [...new Set(theirs.flatMap((s2) => s2.anchors ?? []))];
        return !theirs.length || declared.includes(anchor)
          ? null
          : `this user's setup step ${n} waits for \`${anchor}\`, which is not an anchor on any screen signed in as it (${names(theirs.map((s2) => s2.id))}) — declare it on one of them${declared.length ? `, or wait for one they declare: ${names(declared)}` : ''}`;
      },
    );
  }

  /*
   * A fixture a target lacks (ADR 0017 §3). The panel refuses to run a setup
   * with a missing value, so lint says which target lacks which key before a
   * reviewer finds out. A target with no values at all gets one warning that
   * says to set them, not one per key.
   */
  /*
   * Who serves a target (ADR 0019 §2). One answer exists, `walkdown`: the app
   * is this blueprint's own pages on the walkdown answering. Anything else is
   * a word nothing reads, and a target that silently kept framing its
   * `base_url` after saying otherwise is the wrong-app fault this key ends.
   */
  for (const [t, cfg] of Object.entries(config?.runner?.targets ?? {})) {
    if (cfg?.served_by === undefined) continue;
    if (!SERVED_BY.includes(cfg.served_by))
      add(
        'error',
        'schema',
        join(dir, SPEC_FILE),
        `runner.targets.${t}.served_by`,
        `target \`${t}\` says it is served by ${JSON.stringify(cfg.served_by)}, and the only server walkdown knows is \`walkdown\` (its own pages on the walkdown answering) — write \`served_by: walkdown\` or take the key out`,
      );
    else if (t !== 'local')
      add(
        'error',
        'schema',
        join(dir, SPEC_FILE),
        `runner.targets.${t}.served_by`,
        `target \`${t}\` says walkdown serves it, and only \`local\` can be: its address is this machine's walkdown — move \`served_by: walkdown\` to the \`local\` target`,
      );
  }
  /*
   * A target that names an app (ADR 0019 §4). `app: web` stands where an
   * address would, so it is refused beside one: a `base_url` or `served_by`
   * next to it would be a second answer to where the app is. What this machine
   * knows of the app is a warning, never an error, because the blueprint is
   * right and the machine is not set up yet; the message says what to run.
   */
  for (const [t, cfg] of Object.entries(config?.runner?.targets ?? {})) {
    if (cfg?.app === undefined) continue;
    const at = `runner.targets.${t}.app`;
    const spec = join(dir, SPEC_FILE);
    if (typeof cfg.app !== 'string' || !cfg.app.trim()) {
      add(
        'error',
        'schema',
        spec,
        at,
        `target \`${t}\` names an app with ${JSON.stringify(cfg.app)}, and an app is named by a word, like \`app: web\``,
      );
      continue;
    }
    if (t !== 'local') {
      add(
        'error',
        'schema',
        spec,
        at,
        `target \`${t}\` names an app, and only \`local\` can: an app is a program on this machine — move \`app: ${cfg.app}\` to the \`local\` target, or give \`${t}\` a \`base_url\``,
      );
      continue;
    }
    const clashes = ['base_url', 'served_by'].filter((key) => cfg[key] !== undefined);
    if (clashes.length) {
      add(
        'error',
        'schema',
        spec,
        at,
        `target \`${t}\` names the app \`${cfg.app}\` and also gives ${clashes.map((k) => `\`${k}\``).join(' and ')} — each says where the app is, so keep one: \`app\` follows this machine's ports, \`base_url\` is written out`,
      );
      continue;
    }
    const gap = missingApp(projectOfBlueprint(blueprint), cfg.app);
    if (gap) add('warn', 'schema', spec, at, `target \`${t}\`: ${gap}`);
  }

  /*
   * A `base_url` written out in full still works, and is checked against the
   * ranges this machine keeps (ADR 0019 §4): its port in another project's
   * range is a port that project may hand to a worktree.
   */
  for (const [t, cfg] of Object.entries(config?.runner?.targets ?? {})) {
    if (!cfg?.base_url || cfg.served_by !== undefined || cfg.app !== undefined) continue;
    const found = rangeHolding(cfg.base_url, projectOfBlueprint(blueprint));
    if (found)
      add(
        'warn',
        'schema',
        join(dir, SPEC_FILE),
        `runner.targets.${t}.base_url`,
        `target \`${t}\` is at port ${found.port}, which lies in ${found.project}'s range ${found.first} to ${found.last} on this machine — ${found.project} may hand it to a worktree. Name the app with \`app:\` and give it a place in its own project's range, or move one of the two ranges with \`walkdown hub range set\``,
      );
  }

  const targetNames = Object.keys(config?.runner?.targets ?? {});
  if (!targetNames.length) targetNames.push('local');
  const fixtures = new Map(
    targetNames.map((t) => [t, fixturesFor(config, blueprint.at?.id ?? null, t)]),
  );
  const needed = new Map();
  for (const s2 of liveScreens)
    for (const { key, where } of usedFixtures(s2, storyboard))
      if (!needed.has(key)) needed.set(key, { screen: s2.id, where });
  /*
   * And the keys a user's sign-in names (ADR 0018 §8). Where the people are
   * declared here, every user is asked about; a blueprint that takes them
   * from a sibling answers only for the users its own screens sign in as,
   * because a user is filled from the fixtures of the blueprint whose screen
   * signs in as it (§2).
   */
  const signedIn = new Set(liveScreens.map((s2) => signedInAs(s2, people).id).filter(Boolean));
  for (const { user, id } of users) {
    if (people.state !== 'own' && !signedIn.has(id)) continue;
    const setup = userSetup(user, people);
    if (setup.kind !== 'steps' || setup.missingRecipe) continue;
    for (const key of stepFixtures(setup.steps))
      if (!needed.has(key)) needed.set(key, { user: id });
  }
  const list = (words) =>
    words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}` : words[0];
  // A key a target lacks first, then the targets with nothing set at all.
  const unset = [];
  if (needed.size)
    for (const t of targetNames) {
      const { values, kept } = fixtures.get(t);
      const lacking = [...needed.keys()].filter((k) => !(k in values)).sort();
      if (!lacking.length) continue;
      const set = `\`walkdown fixtures set${blueprintNameFlag(blueprint.dir)} --target ${t}\``;
      if (!Object.keys(values).length) {
        unset.push({ t, lacking, set });
        continue;
      }
      for (const key of lacking) {
        const use = needed.get(key);
        add(
          'warn',
          'fixtures',
          join(dir, SPEC_FILE),
          `runner.targets.${t}`,
          `target \`${t}\` has no \`${key}\`, which ${use.user ? `user ${use.user} uses in its setup, so no screen can be signed in as it there` : `screen ${use.screen} uses in its ${use.where}`} — ${kept ? `set it with ${set}` : `add it under runner.targets.${t}.fixtures`}`,
        );
      }
    }
  for (const { t, lacking, set } of unset)
    add(
      'warn',
      'fixtures',
      join(dir, SPEC_FILE),
      `runner.targets.${t}`,
      `target \`${t}\` has no fixtures set on this machine, so ${list(lacking)} ${lacking.length === 1 ? 'has' : 'have'} no value there — set them with ${set}`,
    );

  /*
   * Two screens claiming the same address on one surface. Matching is a
   * contest and a tie is skipped (screen-match.js), so the second screen's ref
   * can never win - it is a dead ref that navigates fine and identifies
   * nothing, which is worse than no ref because nothing says so.
   *
   * A design has no setup, so two screens sharing a design ref tie. An app
   * side is its path and its setup together (ADR 0017 §4): two states of one
   * page are two screens, and only a pair sharing both is warned about. Each
   * path is compared as its target fills it in, so a pair may tie on one
   * target and not on another, and the warning then names the target.
   */
  {
    const claimed = new Map();
    for (const s2 of storyboard?.screens ?? []) {
      const key = screenKey(s2?.prototype);
      if (!s2?.id || !key) continue;
      const first = claimed.get(key);
      if (first === undefined) {
        claimed.set(key, s2.id);
        continue;
      }
      add(
        'warn',
        'storyboard',
        storyboardFile,
        s2.id,
        `design ref "${key}" is already claimed by screen \`${first}\` — a tie is never matched, ` +
          `so this screen can only be reached by picking it by hand`,
      );
    }
  }
  {
    const TIE =
      'a tie is never matched, so this screen can only be reached by picking it by hand. Give one of them its own setup or its own path';
    // A retired screen is handed to no matcher, so it ties with nothing.
    const apps = liveScreens.filter((s2) => s2?.app?.path);
    const filled = (s2, t) => screenKey(fill(s2.app.path, fixtures.get(t).values).text);
    const warned = new Set();
    apps.forEach((s2, i) => {
      const sig = identity(s2);
      const mine = signedInAs(s2, people);
      // A screen signed in as a user is told apart by that, whatever its own setup is.
      const how = mine.kind === 'user' ? `\`as: ${mine.as}\`` : describeSetup(s2, storyboard);
      for (const first of apps.slice(0, i)) {
        if (warned.has(s2.id)) break;
        if (identity(first) !== sig) continue;
        const theirs = signedInAs(first, people);
        const signed =
          theirs.kind === 'user' && mine.kind !== 'user'
            ? `, which is signed in as ${theirs.id}`
            : '';
        const raw = String(s2.app.path);
        if (screenKey(raw) === screenKey(first.app.path)) {
          const shown = targetNames
            .map((t) => ({ t, r: fill(raw, fixtures.get(t).values) }))
            .find(({ r }) => !r.missing.length && r.text !== raw);
          const as = shown ? ` (${shown.r.text} on ${shown.t})` : '';
          warned.add(s2.id);
          add(
            'warn',
            'storyboard',
            storyboardFile,
            s2.id,
            how === 'no setup'
              ? `app path ${raw}${as} is already screen \`${first.id}\`'s, and neither has a setup to tell them apart — ${TIE}`
              : `app path ${raw}${as} and ${how} are both screen \`${first.id}\`'s${signed} — ${TIE}`,
          );
          continue;
        }
        const on = targetNames.filter((t) => filled(s2, t) === filled(first, t));
        if (!on.length) continue;
        warned.add(s2.id);
        add(
          'warn',
          'storyboard',
          storyboardFile,
          s2.id,
          `on ${list(on.map((t) => `\`${t}\``))}, app path ${raw} fills in to ${fill(raw, fixtures.get(on[0]).values).text}, and so does screen \`${first.id}\`'s, with ${how === 'no setup' ? 'no setup to tell them apart' : `the same ${how}`} — ${TIE}`,
        );
      }
    });
  }

  // --- drift: spec ahead of its sources must be routed, never silent ----------
  // A design request, and only one: any other note on the screen is queued
  // for the agent, where design never sees it (ADR 0009 §3).
  const activeThreadScreens = new Set(
    threads
      .filter((t) => isLiveRequest(t.data))
      .map((t) => t.data?.anchor?.screen)
      .filter(Boolean),
  );
  const by = config?.design?.by;
  if (by !== undefined && !DESIGNERS.includes(by))
    add(
      'error',
      'config',
      join(dir, SPEC_FILE),
      'design.by',
      `design.by is "${by}" — it is \`person\` or \`agent\`, and a person draws when it says nothing`,
    );
  /*
   * A person accepted a later version than the storyboard names (ADR 0015
   * §8). The record already reads it as accepted; the pointer should say so
   * too, because the storyboard is what a person reads.
   */
  for (const s of storyboard?.screens ?? [])
    if (s?.id && s.behind !== undefined)
      add(
        'warn',
        'storyboard',
        join(dir, 'storyboard.yml'),
        s.id,
        `a design request accepted ${s.prototype}, and the storyboard still names ${s.behind ?? 'no design'} — point \`design:\` at ${s.prototype}`,
      );
  for (const s of storyboard?.screens ?? []) {
    if (!s?.id || s.prototype || s.retired) continue;
    if (!activeThreadScreens.has(s.id))
      add(
        'warn',
        'drift',
        join(dir, 'storyboard.yml'),
        s.id,
        `screen has no design and no open design request — file one with \`walkdown threads new --screen ${s.id} --reason request --body "<what the screen must show>"${bp}\` (a proposed version counts only once a request's \`proposes:\` names it)`,
      );
    if (s.proposal && !existsSync(join(proposalsDir(blueprint), s.proposal.replace(/^\//, ''))))
      add(
        'error',
        'drift',
        join(dir, 'storyboard.yml'),
        s.id,
        `the retired \`proposal:\` names ${join(proposalsDir(blueprint), s.proposal.replace(/^\//, ''))}, and nothing is there — drop the key, and name a proposed version with a design request's \`proposes:\``,
      );
  }
  /*
   * A live request's version is a file the panel opens from the design root
   * (`/prototype<proposes>`, as readDesigns names it). Moved away, the walk
   * shows "not found" beside the rules and lint said nothing (n-0592,
   * 2026-10-19). Resolved here exactly as the server resolves it, so the two
   * cannot disagree about where it is.
   */
  const designAt = prototypeDir(blueprint);
  // By the name the fix is run with, in the project lint is read in.
  const byName = blueprintNameFlag(blueprint.dir);
  const byId = (a, b) =>
    String(a.data?.id).localeCompare(String(b.data?.id), 'en', { numeric: true });
  for (const { file, data: t } of [...threads].sort(byId)) {
    if (!isLiveRequest(t) || typeof t.proposes !== 'string' || !t.proposes.trim()) continue;
    const ref = t.proposes.startsWith('/') ? t.proposes : `/${t.proposes}`;
    const at = designAt && join(designAt, `.${ref}`);
    if (at && existsSync(at)) continue;
    add(
      'error',
      'threads',
      file,
      t.id,
      at
        ? `proposes ${ref}, and nothing is at ${at}, so the walk would show "not found" there — put the version back, or name where it is now with \`walkdown threads set ${t.id} --proposes <path>${byName}\``
        : `proposes ${ref}, and this blueprint declares no design root to find it under — declare \`design.root\` in spec.yml, or name a version with \`walkdown threads set ${t.id} --proposes <path>${byName}\``,
    );
  }
  /*
   * A blueprint still on the design layout from before 0.5.0 (ADR 0015).
   * Every old key still loads, so nothing else says so, and the person finds
   * out only when a new design lands in a folder per screen beside the old
   * ones. Once per blueprint, naming each old thing, because the one fix is
   * one command for all of them.
   */
  const old = oldDesignLayout(blueprint);
  if (old.length)
    add(
      'warn',
      'upgrade',
      join(dir, SPEC_FILE),
      'design',
      `this blueprint keeps its designs as before 0.5.0 (${old.join('; ')}) — \`walkdown upgrade --dry-run\` shows what would move, then \`walkdown upgrade\` moves it`,
    );
  /*
   * Every screen is named by a rule, because a screen reaches a person only
   * with the rules it must show (ADR 0015 §8): those rules are the design's
   * review. A retired rule names nothing any more, so a screen only it
   * names has no rule.
   */
  const named = new Set(
    rules
      .filter(({ rule }) => rule && !rule.retired)
      .flatMap(({ rule }) => (Array.isArray(rule.screens) ? rule.screens : [])),
  );
  for (const s of storyboard?.screens ?? [])
    if (s?.id && !s.retired && !named.has(s.id))
      add(
        'error',
        'storyboard',
        join(dir, 'storyboard.yml'),
        s.id,
        `no rule names this screen — write the rules it must show, with \`screens: [${s.id}]\`, before it reaches anyone`,
      );
  /*
   * A rule names a screen, or says why there is nothing to look at (q-0593's
   * neighbour, 2026-10-12). Only an excuse for the agent tier says that: the
   * agent is what looks, so excusing checks alone leaves a rule nobody sees.
   */
  const tierWords = (ts) =>
    ts.length === 1 ? `the ${ts[0]} tier` : `the ${ts.join(' and ')} tiers`;
  for (const { file, rule } of rules) {
    if (!rule?.id || rule.retired) continue;
    if (Array.isArray(rule.screens) && rule.screens.length) continue;
    const excused = Object.keys(
      rule.unverifiable && typeof rule.unverifiable === 'object' ? rule.unverifiable : {},
    );
    if (excused.includes('agent')) continue;
    const fix =
      'name the screen it is on, with `screens: [<id>]`, or excuse the agent tier and say why there is nothing to look at';
    add(
      'error',
      'evidence',
      file,
      rule.id,
      excused.length
        ? `names no screen, and excuses only ${tierWords(excused)}, which says nothing about a screen — ${fix}`
        : `names no screen and excuses no tier, so nobody ever looks at it — ${fix}`,
    );
  }
  /*
   * A live rule on a retired screen is one no walk reaches, and retired
   * screens are not linted, so the finding is on the rule (q-0598). A screen
   * retired with `replaced_by:` says where the rule belongs now.
   */
  for (const { file, rule } of rules) {
    if (!rule?.id || rule.retired || !Array.isArray(rule.screens)) continue;
    for (const sid of rule.screens) {
      const s = screens.get(sid);
      if (!s?.retired) continue;
      const next = typeof s.replaced_by === 'string' && s.replaced_by.trim();
      add(
        'error',
        'storyboard',
        file,
        rule.id,
        next
          ? `names the retired screen ${sid}, which ${next} replaced — point it at ${next}, or retire the rule too`
          : `names the retired screen ${sid} — point it at a live screen, or retire the rule too`,
      );
    }
  }
  for (const { file, rule } of rules) {
    if (rule?.retired) continue;
    const m = typeof rule?.origin === 'string' && rule.origin.match(/^thread:(.+)$/);
    if (m && !threads.some((t) => t.data?.id === m[1]) && !project().threads.has(m[1]))
      add('warn', 'drift', file, rule.id, `origin references unknown thread "${m[1]}"`);
  }

  // --- threads ---------------------------------------------------------------
  /*
   * Anchors move; records do not (q-0252). A screen's `renames` says where an
   * anchor went, and a thread filed under the old name is read through it -
   * the thread keeps the name it was filed under, and lint stops warning
   * about a rename forever. A rename that ends nowhere declared is the thing
   * worth a warning instead.
   */
  const renamesOf = new Map((storyboard?.screens ?? []).map((sc) => [sc?.id, sc?.renames ?? {}]));
  const throughRenames = (screen, element) => {
    let cur = element;
    const seen = new Set();
    while (renamesOf.get(screen)?.[cur] && !seen.has(cur)) {
      seen.add(cur);
      cur = String(renamesOf.get(screen)[cur]);
    }
    return cur;
  };
  for (const sc of storyboard?.screens ?? [])
    for (const [from, to] of Object.entries(sc?.renames ?? {})) {
      const end = throughRenames(sc.id, from);
      if (declaredAnchors.size && !declaredAnchors.has(end))
        add(
          'warn',
          'storyboard',
          'storyboard.yml',
          sc.id,
          `\`${from}\` is renamed to \`${to}\`, which is not a declared anchor`,
        );
    }
  /*
   * A label two threads share (ADR 0014 §9): a merge of two branches that
   * each filed one. Both conversations are kept; which one a label in a
   * commit message means is the question, and a person settles it.
   */
  for (const { label, threads: ts } of labelClashes(threads))
    add(
      'warn',
      'label-clash',
      threads.find((t) => t.data?.uuid === ts.at(-1).uuid)?.file,
      label,
      `${label} labels ${ts.length} threads (${ts.map((t) => t.uuid).join(', ')}) — \`walkdown threads relabel ${label}${bp}\` gives the newer one a label of its own`,
    );
  for (const { file, data: t } of threads) {
    // A picture a message names is there (n-0096): the record is the only
    // thing that says the file exists, and a thumbnail that will not load
    // says nothing about which.
    for (const m of [t, ...(t?.replies ?? [])])
      for (const a of m?.attachments ?? [])
        if (!existsSync(join(blueprint.at.threads.path, String(a?.file ?? ''))))
          add(
            'warn',
            'attachment-missing',
            file,
            t.id,
            `names a picture that is not there: ${a?.file}`,
          );
    const id = t?.id ?? relative(projectRoot, file);
    /*
     * An open question offers its ways out as choices, or a person meets it
     * in a walkdown with nothing to press (Topher, 2026-09-22: q-0335 was
     * filed as prose and sat unanswerable). Only an open one is warned about:
     * the questions asked before choices existed are answered or waived, and
     * nothing is owed on them.
     */
    /*
     * An open thread on a retired rule is a conversation nobody's walk will
     * reach, about a thing we stopped meaning (q-0317, q-0335). Closed ones
     * are history and stay where they were filed.
     */
    if (t?.anchor?.rule && OPEN_ON.has(t?.status) && retiredIds.has(t.anchor.rule))
      add(
        'warn',
        'thread-on-retired-rule',
        file,
        id,
        `open on \`${t.anchor.rule}\`, which is retired - move it to the rule or screen that carries the concern now, or close it`,
      );
    /*
     * A question on one rule while another was written from its answer
     * (threads.lifecycle.no-question-asked-twice): the walk would ask the
     * question and the rule as two stops, and they can be answered two ways.
     */
    // One answer may be written as two rules: on either, it is asked once.
    const writtenFrom =
      t?.kind === 'question' && t?.status === 'open'
        ? rules
            .map(({ rule }) => rule)
            .filter((r) => r?.id && !r.retired && r.origin === `thread:${t.id}`)
        : [];
    if (!writtenFrom.some((r) => r.id === t.anchor?.rule))
      for (const rule of writtenFrom)
        add(
          'error',
          'threads',
          file,
          id,
          `open on ${t.anchor?.rule ?? `screen ${t.anchor?.screen}`}, but ${rule.id} was written from its answer, so the walk would ask it twice — move it onto that rule with \`walkdown threads set ${t.id} --written-as ${rule.id}${bp}\``,
        );
    if (t?.kind === 'question' && t?.status === 'open' && !t.options?.length)
      add(
        'warn',
        'question-without-choices',
        file,
        id,
        `an open question with no choices - offer two to six with \`walkdown threads set <id> --option "<label> :: <why>"${bp}\`, so it is answered by picking`,
      );
    // Read the way the door now writes: a selector-shaped anchor names the
    // element inside it, and three threads filed before the door unwrapped
    // them are not undeclared for that.
    const read = t?.anchor?.element
      ? {
          ...t,
          anchor: {
            ...t.anchor,
            element: throughRenames(
              t.anchor.screen,
              anchorId(t.anchor.element, config?.embed?.anchor_attribute ?? 'data-testid'),
            ),
          },
        }
      : t;
    /*
     * A thread whose rule moved here keeps the screen it was filed on, and
     * that screen may be a sibling's (ADR 0013 §5) - known to the project,
     * so not unknown.
     */
    applyShape(read ?? {}, THREAD_SHAPE, { registries: projectRegistries() }, (l, c, m) =>
      add(l, c, file, id, m),
    );
  }

  // --- runs ------------------------------------------------------------------
  for (const { file, data: run } of runs) {
    const id = run?.run_id ?? relative(projectRoot, file);
    /*
     * A result for a rule a sibling holds now is a verdict that moved with
     * its rule (ADR 0013 §5): the record stays, append-only, and the result
     * is read by nothing here - as with a retired rule.
     */
    applyShape(run ?? {}, RUN_SHAPE, { registries: projectRegistries() }, (l, c, m) =>
      add(l, c, file, id, m),
    );
    /*
     * A run recorded against an address its target no longer points at is
     * evidence about a different system (status.derived.verdict-belongs-to-
     * a-place), so the board drops it - and did so in silence: it lints, it
     * validates, and it fills no cell (n-0264). Said here, once, with the
     * address the target does point at, since re-recording is the only way
     * a verdict gets back on the board.
     */
    const want = config?.runner?.targets?.[run?.target]?.base_url ?? null;
    if (want && run?.base_url && run.base_url !== want && (run.results ?? []).length)
      add(
        'warn',
        'runs',
        file,
        id,
        `recorded against ${run.base_url}, and target \`${run.target}\` points at ${want} - a verdict belongs to a place, so this record fills no cell`,
      );
  }

  const errors = findings.filter((f) => f.level === 'error').length;
  const warnings = findings.length - errors;
  return {
    findings,
    summary: {
      errors,
      warnings,
      // Live ones only; the retired are counted apart (ownership.design.retired-counted-apart).
      rules: rules.filter(({ rule }) => rule?.id && !rule.retired).length,
      screens: [...screens.values()].filter((sc) => sc?.id && !sc.retired).length,
      retiredRules: retiredIds.size,
      retiredScreens: [...screens.values()].filter((sc) => sc?.id && sc.retired).length,
      anchors: declaredAnchors.size,
      threads: threads.length,
      runs: runs.length,
    },
    exitCode: errors > 0 ? 1 : 0,
  };
}

/**
 * What of a blueprint's design layout is from before 0.5.0: the storyboard as
 * written (loadBlueprint has already read `design:` into `prototype:`), the
 * spec's key, and the sorting folders under the design root.
 *
 * @param {{ dir: string, config?: any, codeRoot?: string, projectRoot?: string }} blueprint
 * @returns {string[]}
 */
export function oldDesignLayout(blueprint) {
  const found = [];
  let screens = [];
  try {
    const file = join(blueprint.dir, 'storyboard.yml');
    if (existsSync(file)) screens = parse(readFileSync(file, 'utf8'))?.screens ?? [];
  } catch {
    // An unreadable storyboard is reported by the schema; it holds no keys here.
  }
  const has = (key) => Array.isArray(screens) && screens.some((sc) => sc && key in sc);
  if (has('prototype')) found.push('storyboard `prototype:` keys');
  if (has('proposal')) found.push('storyboard `proposal:` keys');
  if (blueprint.config?.prototype?.root != null) found.push('`prototype.root` in spec.yml');
  const root = prototypeDir(blueprint);
  if (root) {
    // A screen named `drafts` keeps its versions in designs/drafts/, which is not the old folder.
    const ids = new Set(Array.isArray(screens) ? screens.map((sc) => sc?.id) : []);
    const folders = ['screens', 'drafts', 'proposals'].filter(
      (f) => !ids.has(f) && existsSync(join(root, f)),
    );
    if (folders.length)
      found.push(`${folders.map((f) => `\`${f}/\``).join(' and ')} under ${basename(root)}/`);
  }
  return found;
}
