import { createHash } from 'node:crypto';
import { parseArgs } from 'node:util';
import { collectRules, excuseFor, signoffList, verifyList } from '../../lib/blueprint.js';
import { targetAddress } from '../../lib/blueprint-host.js';
import { formatHash, specHash } from '../../lib/hash.js';
import { answeringFor } from '../../lib/machine-hub.js';
import { gitSha, treeHash } from '../../lib/run-record.js';
import { screenFlow } from '../../lib/status.js';
import { end, loadOrExit, namedOrExit } from './context.js';

/*
 * The first step toward prompt-driven judging (docs/11-architecture.md,
 * "Where the agent tier goes next"; thread n-0128): assemble the prompt.
 *
 * A sitting hands the judging agent one rule at a time and lets it decide how
 * to earn the verdict, driving its own browser. Everything the agent needs to
 * start is already in the blueprint - the statement, the steps, the setup, the
 * screens with real addresses, where evidence goes and how a verdict is
 * recorded - and assembling that by hand is the mechanical half of judging.
 * This prints it, ready to paste into any agent with a browser. It judges
 * nothing itself: the prompt ends where the reader begins.
 *
 * Plain text on purpose - no colour, no decoration - so
 * `walkdown judge <rule> | pbcopy` is the whole workflow.
 */
export function run(args) {
  const { values, positionals } = parseArgs({
    args,
    options: {
      blueprint: { type: 'string' },
      target: { type: 'string', default: 'local' },
      serve: { type: 'string' },
      port: { type: 'string' },
      json: { type: 'boolean', default: false },
    },
    allowPositionals: true,
  });
  const id = positionals[0];
  if (!id || positionals.length > 1) {
    console.error(
      'Usage: walkdown judge <rule-id> --blueprint <id> [--target <name>] [--serve <origin>] [--port <n>] [--json]',
    );
    process.exit(2);
  }
  const blueprint = loadOrExit(namedOrExit(values.blueprint, 'judge'));
  const { config, storyboard } = blueprint;
  // The evidence path below is written to BY HAND from this printout, so a
  // fresh project's tentative home is made real before it is promised.

  const found = collectRules(blueprint.features).find(({ rule }) => rule?.id === id);
  if (!found) {
    console.error(`No rule "${id}". \`walkdown status\` lists every rule.`);
    process.exit(2);
  }
  const { rule, story } = found;

  if (rule.retired) {
    console.log(`${id} is retired — ${rule.retired}\nNothing to judge.`);
    return end(0);
  }
  const excuse = excuseFor(rule, 'agent');
  if (excuse) {
    console.log(`The agent tier is excused for ${id}:\n  ${excuse}\nNothing to judge by agent.`);
    return end(0);
  }

  const screens = storyboard?.screens ?? [];
  const byId = new Map(screens.map((s) => [s?.id, s]));
  const flow = screenFlow(rule, new Set(byId.keys()));
  const wanted = [...new Set([...flow, ...(rule.screens ?? [])])]
    .map((sid) => byId.get(sid))
    .filter(Boolean);

  const baseUrl = config?.runner?.targets?.[values.target]?.base_url ?? null;
  /*
   * The project's own governance (spec.yml `governance:`), carried into
   * every prompt verbatim. The built-in lines below cover what is true of any
   * blueprint; these cover what only the project knows - walkdown's own
   * blueprint, for instance, is written to by the very panel under review.
   */
  const governance = (Array.isArray(config?.governance) ? config.governance : [])
    .map((g) => String(g).trim())
    .filter(Boolean);
  const serve = (values.serve ?? `http://localhost:${config?.embed?.port ?? 4700}`).replace(
    /\/+$/,
    '',
  );
  /*
   * The port this judge drives its scratch copy on, handed out here so two
   * judges driven at once never pick the same one (n-0202, q-0300). Given
   * with --port, or derived from the rule id - the same rule always lands
   * on the same port, and different rules land apart - in the 4730s, the
   * range this repository keeps for scratch copies.
   */
  const port =
    values.port ??
    String(
      4730 + (Number.parseInt(createHash('sha1').update(id).digest('hex').slice(0, 8), 16) % 60),
    );
  /*
   * Where a screen's app is LOADED, which is not always the `base_url` above:
   * a target `served_by: walkdown` is this blueprint's own host on the server
   * named by `serve` (ADR 0019 §2), and a target that names an app is where
   * this machine's hub puts it (§4). `base_url` stays what the record carries.
   */
  const appBase = targetAddress(
    config?.runner?.targets?.[values.target],
    answeringFor(blueprint, {
      id: blueprint.at?.id ?? null,
      port: new URL(serve).port || null,
    }),
  );
  const appUrl = (s) => (s.app?.path && appBase ? appBase + s.app.path : null);
  /*
   * A screen has up to two designs (ADR 0015 §2): the accepted one, and the
   * version a live design request proposes, which `readDesigns` derives. The
   * judge gets both addresses. Reading only the storyboard's `proposal:` left
   * a screen whose one design was a request's proposed version with no design
   * address at all once `walkdown upgrade` had dropped that field.
   */
  const protoUrl = (s) => (s.prototype ? serve + '/prototype' + s.prototype : null);
  const proposedUrl = (s) =>
    s.proposed?.path
      ? serve + s.proposed.path
      : s.proposal
        ? serve + '/proposals' + s.proposal
        : null;

  // The anchors the steps actually name: a dotted backtick token is an anchor
  // by the same convention lint resolves them under (lib/lint.js).
  const anchors = new Set();
  for (const phase of ['given', 'when', 'then'])
    for (const step of rule.steps?.[phase] ?? [])
      for (const m of String(step).matchAll(/`([A-Za-z0-9][A-Za-z0-9._-]*)`/g))
        if (m[1].includes('.')) anchors.add(m[1]);

  /*
   * The redlines on the rule's screens: a person said the build leaves the
   * design there on purpose, so a judge reads each as an intended gap and
   * never as a fail (ADR 0015 §4).
   */
  const onScreens = new Set(wanted.map((s) => s.id));
  const redlines = (blueprint.threads ?? [])
    .map((t) => t.data)
    .filter((t) => t?.reason === 'redline' && onScreens.has(t.anchor?.screen))
    .map((t) => ({
      id: t.id,
      screen: t.anchor.screen,
      element: t.anchor.element ?? null,
      by: t.author ?? null,
      body: String(t.body ?? '').trim(),
    }));

  // A governance line arrives as one string; fold it to the block's width.
  const bullet = (text) => {
    const out = [];
    let line = '  -';
    for (const word of text.split(/\s+/)) {
      if (line.length + 1 + word.length > 96 && line.trim()) {
        out.push(line);
        line = '   ';
      }
      line += ` ${word}`;
    }
    out.push(line);
    return out;
  };

  const created = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const stamp = created.replaceAll(':', '-');
  const evidenceKey = `runs/evidence/${stamp}/`;
  const hash = rule.statement ? formatHash(rule) : null;

  /*
   * The record, with everything a hand-written one used to lose already in it.
   *
   * A prompt-driven judge writes its verdict by hand, so it never passes
   * through writeRunRecord and never gets the fields that writer stamps. The
   * skeleton printed here used to show only kind/actor/target/base_url, and a
   * record copied faithfully from it came out inert: `created` is what orders
   * verdicts and ages them against a sweep, so a record without one fills no
   * cell at all - while RUN_SHAPE never asks for it, so lint calls the ledger
   * clean and a recorded FAIL reads as a pass on the board (n-0191, n-0189).
   *
   * So they are derived here, where a command can compute them, rather than
   * asked of an agent that has no way to. git_sha and tree_hash come from the
   * CODE root, which is the tree a verdict is actually about; the blueprint's
   * own directory is in ~/.walkdown on the default layout and is no repository
   * at all (n-0190).
   */
  const runId = `${stamp}-${values.target}-01`;
  const sha = gitSha(blueprint.codeRoot);
  const tree = treeHash(blueprint.codeRoot);
  const spec = specHash(blueprint.dir);
  const record = {
    run_id: runId,
    created,
    actor: 'agent',
    kind: 'walkdown',
    target: values.target,
    ...(baseUrl && { base_url: baseUrl }),
    ...(sha && { git_sha: sha }),
    ...(tree && { tree_hash: tree }),
    ...(spec && { spec_hash: spec }),
    results: [
      {
        rule: id,
        status: 'pass|fail',
        ...(hash && { statement_hash: hash }),
        evidence: [`${evidenceKey}<file>`],
        reasoning: '<one honest paragraph>',
        threads: [],
      },
    ],
  };

  if (values.json) {
    console.log(
      JSON.stringify(
        {
          rule: id,
          story: story?.id ?? null,
          statement: rule.statement ?? null,
          statement_hash: hash,
          verify: verifyList(rule),
          signoff: signoffList(rule),
          steps: rule.steps ?? null,
          screens: wanted.map((s) => ({
            id: s.id,
            title: s.title ?? null,
            prototype: protoUrl(s),
            proposed: proposedUrl(s),
            proposed_request: s.proposed?.request ?? null,
            app: appUrl(s),
            setup: s.app?.setup ?? null,
          })),
          anchors: [...anchors],
          redlines,
          target: values.target,
          base_url: baseUrl,
          serve,
          governance,
          evidence: { key_prefix: evidenceKey, resolved_root: blueprint.at.evidence.path },
          runs_dir: blueprint.at.runs.path,
          record,
        },
        null,
        2,
      ),
    );
    return end(0);
  }

  const lines = [];
  const say = (...l) => lines.push(...l);

  say(
    `You are judging one rule of the "${config?.blueprint ?? 'walkdown'}" blueprint against the running system. Decide for yourself how to earn the verdict — navigate, look, and try to break it. You are producing evidence a person can trust, never their acceptance.`,
    '',
    `RULE ${id}`,
    rule.statement ??
      '(no statement — the blueprint fails lint; judge nothing until it says what it means)',
  );

  for (const s of wanted)
    if (s.app?.setup)
      say('', `SETUP — ${s.id} is a state, not an address. On arrival:`, `  ${s.app.setup}`);

  if (rule.steps) {
    say('', 'STEPS');
    for (const phase of ['given', 'when', 'then'])
      for (const [i, step] of (rule.steps[phase] ?? []).entries())
        say(`  ${i === 0 ? phase.toUpperCase().padEnd(5) : '     '} ${step}`);
  }

  if (wanted.length) {
    say('', 'SCREENS (in step order; the last is where the outcome is observable)');
    for (const s of wanted) {
      say(`  ${s.id} — ${s.title ?? ''}`.trimEnd());
      const p = protoUrl(s);
      if (p) say(`    accepted   ${p}`);
      const q = proposedUrl(s);
      if (q)
        say(
          `    proposed   ${q}`,
          `               (the proposed version${s.proposed?.request ? ` on ${s.proposed.request}` : ''}, awaiting a person's acceptance and not yet accepted. Judge against it, and say so when you do${p ? '; the accepted version above is what it would replace' : ''})`,
        );
      const a = appUrl(s);
      if (a) say(`    app        ${a}`);
      if (!p && !q && !a) say('    (no address on either surface — reach it by hand and say how)');
    }
  } else {
    say(
      '',
      'SCREENS',
      '  No screen belongs to this rule — judge it by its checks and recorded behavior, not by looking.',
    );
  }

  if (anchors.size)
    say(
      '',
      `ANCHORS the steps name: ${[...anchors].join(', ')}`,
      '  (declared per screen in the storyboard; in pin mode, hovering highlights them)',
    );

  if (redlines.length) {
    say(
      '',
      'REDLINES (where a person said the build leaves the design on purpose)',
      ...redlines.flatMap((r) => [
        `  ${r.id} on ${r.screen}${r.element ? `, element ${r.element}` : ''}, by ${r.by}:`,
        ...bullet(r.body).map((l) => `  ${l.replace(/^ {2}-/, '   ')}`),
      ]),
      '  A gap a redline names is intended, not a fail. Name each one you meet in your reasoning.',
    );
  }

  say(
    '',
    'EVIDENCE',
    `  Save screenshots and probe output under the logical key ${evidenceKey}`,
    `  which this machine resolves to ${blueprint.at.evidence.path}/${stamp}/`,
    '  Cite evidence by the logical key, never a filesystem path.',
    '',
    'VERDICT',
    `  Append one run record to ${blueprint.at.runs.path}/${runId}.json.`,
    '  Everything but `results` is filled in below, derived when this prompt was assembled.',
    '  Take it as it stands and write your results into it: a record with no `created` fills',
    '  no cell and lint does not object, so a verdict written without one is silently lost.',
    '',
    ...JSON.stringify(record, null, 2)
      .split('\n')
      .map((l) => `  ${l}`),
    ...(hash
      ? [
          '',
          `  The statement_hash above holds only while the statement and steps read exactly as printed.`,
        ]
      : []),
    '',
    'GOVERNANCE',
    '  - You claim work; a person accepts it. Never write "verified" or "waived" anywhere.',
    '  - A fail needs a note thread anchored to this rule citing the evidence, filed with',
    '    `--reason finding` (authored agent, and yours to settle once a later pass judges the fix); put its',
    '    UUID in the result (`threads new --json` prints it), never its label, which two branches can share.',
    '  - Then `walkdown status`: a note you wrote on this rule that your pass has now judged is',
    '    listed for you to settle (`walkdown threads set <id> --status settled --as-agent --blueprint <id>`).',
    `  - The ledger is append-only: one new record, at the end, and no record ever edited.`,
    // n-0200: the record above names the TARGET's address while the copy
    // is served elsewhere, and a verdict recorded at the copy's port fills
    // no cell (status.derived.verdict-belongs-to-a-place). Said here, in
    // the prompt that lays the trap.
    '  - Keep `base_url` exactly as printed above: it is where the target points, and a verdict',
    '    belongs to that place. A scratch copy served on another port is still a judgment of this',
    '    target - say the port you drove in your reasoning, never in `base_url`, or the record',
    '    lints clean and fills no cell.',
    `  - Your port is ${port}. Make the scratch copy with --port ${port} and serve it there. Ports are`,
    '    handed out, one per judge, so never pick your own (n-0202).',
    // n-0202: two judges on separate ports still read each other's boards
    // through a shared browser. The board names itself; read it first.
    '  - Before trusting any page you open, confirm it is yours: GET /api/blueprint on the origin',
    '    you are driving and check the project it names is your copy. A shared browser can put',
    "    another judge's server in your tab; a verdict earned against the wrong copy is",
    '    indistinguishable in the record from one earned against the right one.',
    ...governance.flatMap(bullet),
  );

  console.log(lines.join('\n'));
  return end(0);
}
