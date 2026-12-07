/*
 * The checks drive a real walkdown server, and the panel WRITES — threads,
 * drafts, run records. Pointing that at the real home would mean a check run
 * appending notes and verdicts to the project's own ledger, which is exactly
 * the thing this tool exists to keep honest.
 *
 * So the suite serves a disposable copy. The home is copied into
 * tmp/checkspace/ before the run - from playwright.config.js, at import, because
 * Playwright launches the web servers from the config BEFORE globalSetup runs,
 * and a server started in a checkspace that does not exist yet fails with an
 * ENOENT on its cwd. It worked for months only because a previous run had left
 * the directory behind; a fresh clone never had one.
 *
 * Guarded by an environment variable rather than a module flag: Playwright's
 * workers re-import the config, and a worker that rebuilt the checkspace would
 * pull the directory out from under the running server. The main process
 * prepares once and the workers inherit the mark. The prototype directory is linked
 * beside it, because `prototype.root` resolves against the code root.
 * Anything the checks write lands there and is thrown away next run.
 */
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveLocations } from '../lib/locations.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const CHECKSPACE = join(root, 'tmp', 'checkspace');
/** walkdown's own home, relative to either root. */
export const HOME = join('.walkdown', 'blueprints', '0001-walkdown');
/** The example's home, relative to example/. */
export const EXAMPLE_HOME = join('.walkdown', 'blueprints', '0001-example');
/* The cli blueprint (ADR 0013), for the panel checks whose rules moved there. */
export const CLI_HOME = join('.walkdown', 'blueprints', '0002-cli');
/** Where the expenses blueprint's project is checked out (ADR 0017's checks). */
export const EXPENSES_CHECKOUT = join(CHECKSPACE, 'expenses-app');
export const TRAVEL_CHECKOUT = join(CHECKSPACE, 'travel-app');
export const PEOPLE_CHECKOUT = join(CHECKSPACE, 'people-app');

/**
 * @param {{ exampleDeclared: string, exampleOrigin: string, expenses: { local: string, review: string } }} addresses
 *   the example blueprint's declared address and the one this run serves it on
 */
export function prepare({
  exampleDeclared: EXAMPLE_DECLARED,
  exampleOrigin: EXAMPLE_ORIGIN,
  expenses: EXPENSES,
}) {
  if (process.env.WALKDOWN_CHECKSPACE === CHECKSPACE) return;
  process.env.WALKDOWN_CHECKSPACE = CHECKSPACE;

  /*
   * Pin the personal-config home at a scratch directory inside the checkspace.
   * Locations are resolved from ~/.walkdown/registry.yml, and a suite that read
   * the developer's own would pass or fail depending on whose laptop ran it -
   * the one thing a check may never depend on. Pinned rather than merely
   * unset, because unset means the real home.
   */
  /*
   * Where this machine really keeps evidence, asked BEFORE the home is pinned -
   * the pin is what makes the suite reproducible, and it would otherwise
   * answer with the empty scratch home instead of the place the screenshots
   * actually are.
   */
  const pinned = process.env.WALKDOWN_HOME;
  delete process.env.WALKDOWN_HOME;
  const realEvidence = resolveLocations({ spec: join(root, HOME) }).evidence.path;
  const realCliEvidence = resolveLocations({ spec: join(root, CLI_HOME) }).evidence.path;
  process.env.WALKDOWN_HOME = pinned ?? join(CHECKSPACE, 'home');

  rmSync(CHECKSPACE, { recursive: true, force: true });
  mkdirSync(join(CHECKSPACE, 'home'), { recursive: true });
  mkdirSync(CHECKSPACE, { recursive: true });
  /*
   * The home, as it is laid out - one folder, spec.yml with threads/ and
   * runs/ beside it (ADR 0014) - into a .walkdown of the checkspace's own, so
   * the copy has the same shape as the real thing and as any adopter's.
   * Evidence and drafts are one machine's, and stay behind.
   */
  const homeCopy = (from, to) =>
    cpSync(from, to, {
      recursive: true,
      filter: (src) => !/\/(evidence|drafts)(\/|$)/.test(src.slice(from.length)),
    });
  homeCopy(join(root, HOME), join(CHECKSPACE, HOME));
  homeCopy(join(root, CLI_HOME), join(CHECKSPACE, CLI_HOME));
  /*
   * A sibling, so the server holds more than one project. Some rules are only
   * visible with a choice to make — which blueprint a page belongs to, and what
   * the panel does when you pick one that is about somewhere else.
   */
  /*
   * Copied as a HOME - one folder, at example/ - but WITHOUT its own
   * `.walkdown`: the checkspace's one config
   * declares both projects so a single server offers both, and a pack's own
   * `.walkdown` would hide it from that server by design.
   *
   * It used to be copied flat, spec with its records inside, because the
   * resolver still answered for that shape. It does not: every blueprint
   * lives in a home, so the copy is one.
   */
  const exHome = join(root, 'example', EXAMPLE_HOME);
  homeCopy(exHome, join(CHECKSPACE, 'example'));
  /*
   * And point the copy's declared address at the port this run serves the
   * example app on. A pin filed on a page that names no project is routed to
   * one BY ITS ADDRESS, so the address the copy declares has to be the address
   * the page is really at. The real blueprint keeps saying 4310 — that is a
   * person's review server and this suite must neither adopt nor kill it. Safe
   * to rewrite here and nowhere else: the checkspace is thrown away every run,
   * and no check in it reads an example verdict, which is the thing moving a
   * target would invalidate (lib/status.js `inPlace`).
   */
  const exCfg = join(CHECKSPACE, 'example', 'spec.yml');
  writeFileSync(exCfg, readFileSync(exCfg, 'utf8').replaceAll(EXAMPLE_DECLARED, EXAMPLE_ORIGIN));
  if (!existsSync(join(CHECKSPACE, 'prototype')))
    symlinkSync(join(root, 'prototype'), join(CHECKSPACE, 'prototype'), 'dir');
  // And the as-built drawings the storyboard's app paths name (ADR 0007),
  // served from the code root the same way.
  if (!existsSync(join(CHECKSPACE, 'as-built')))
    symlinkSync(join(root, 'as-built'), join(CHECKSPACE, 'as-built'), 'dir');
  /*
   * Evidence, linked rather than copied. It no longer lives in the repository,
   * so copying the home does not bring it - and one check opens a
   * screenshot and asserts the picture actually loaded, because a count of
   * pictures nobody can see is not evidence. Linked because it is 97MB and
   * this runs before every suite.
   */
  const evLink = join(CHECKSPACE, HOME, 'evidence');
  if (realEvidence && existsSync(realEvidence) && !existsSync(evLink)) {
    mkdirSync(dirname(evLink), { recursive: true });
    symlinkSync(realEvidence, evLink, 'dir');
  } else if (!existsSync(evLink)) placeholderEvidence(evLink);
  const cliEv = join(CHECKSPACE, CLI_HOME, 'evidence');
  if (realCliEvidence && existsSync(realCliEvidence) && !existsSync(cliEv))
    symlinkSync(realCliEvidence, cliEv, 'dir');
  /*
   * And the two check suites, for the same reason: `authoring.location`
   * resolves against the code root, so without them the copy is a
   * project whose rules have no checks anywhere. That makes the panel's
   * check-source disclosure unverifiable here - it would have no source to
   * show - and it quietly disables the coverage staleness the real project
   * has. Linked, not copied: they are what the run is testing.
   */
  for (const dir of ['checks', 'test'])
    if (!existsSync(join(CHECKSPACE, dir)))
      symlinkSync(join(root, dir), join(CHECKSPACE, dir), 'dir');
  /*
   * The embed checks need what an adopter has and walkdown itself does not: an
   * application page that is a storyboard screen, carrying anchors, long enough
   * to scroll. checks/fixtures/app.html is that page, and this is what makes it
   * a screen - without which the panel has no pins to push into the frame and
   * a pin placed there would vanish the moment it was filed.
   */
  /*
   * The copy of walkdown's own is named `blueprint`, because the fixture
   * page defaults `data-bp` to `blueprint` and `?bp=` takes the name an ID
   * ends with while only one ID ends with it.
   */
  /*
   * And who is sitting at this machine. Records are written under the config's
   * identity now, and accepting work is refused outright where nobody has
   * written one down (n-0143) - so without this the suite is a machine that
   * cannot verify anything, and half the panel's checks fail on a refusal
   * that is correct.
   */
  writeFileSync(
    join(process.env.WALKDOWN_HOME, 'profile.yml'),
    // A declared zone, and not the one the suite's laptop is in, so a
    // clock read in it is provably the config's and not the browser's.
    [
      'identity:',
      '  username: checks-person',
      '  name: A Checks Person',
      '  timezone: Asia/Tokyo',
      '',
    ].join('\n'),
  );

  /*
   * Registered in the pinned home (ADR 0003): the two copies are rows in the
   * checkspace's own registry, written the way `walkdown import` would write
   * them, and nothing else on this machine is on offer. Both rows name the
   * checkspace as their project: one project holding two blueprints is the
   * shape the project modal's second question exists for, and what the
   * checks drive.
   */
  writeFileSync(
    join(process.env.WALKDOWN_HOME, 'registry.yml'),
    [
      'next: 8',
      'blueprints:',
      '  - id: 0001-cs-blueprint',
      '    project: checkspace',
      '    code: cs',
      `    checkout: ${CHECKSPACE}`,
      `    home: ${join(CHECKSPACE, HOME)}`,
      "    registered: { by: import, at: '2026-01-01T00:00:00Z' }",
      '  - id: 0002-cs-example',
      '    project: checkspace',
      '    code: cs',
      `    checkout: ${CHECKSPACE}`,
      `    home: ${join(CHECKSPACE, 'example')}`,
      "    registered: { by: import, at: '2026-01-01T00:00:00Z' }",
      '  - id: 0003-cs-cli',
      '    project: checkspace',
      '    code: cs',
      `    checkout: ${CHECKSPACE}`,
      `    home: ${join(CHECKSPACE, CLI_HOME)}`,
      "    registered: { by: import, at: '2026-01-01T00:00:00Z' }",
      // A project of its own: a fourth blueprint in the checkspace's project
      // would be one more to choose between on every page that project claims.
      '  - id: 0004-ex-expenses',
      '    project: expenses',
      '    code: ex',
      `    checkout: ${EXPENSES_CHECKOUT}`,
      `    home: ${join(EXPENSES_CHECKOUT, 'blueprint')}`,
      "    registered: { by: import, at: '2026-01-01T00:00:00Z' }",
      // Alone in its project, and its personas are in a blueprint nobody registered here.
      '  - id: 0005-tr-travel',
      '    project: travel',
      '    code: tr',
      `    checkout: ${TRAVEL_CHECKOUT}`,
      `    home: ${join(TRAVEL_CHECKOUT, 'blueprint')}`,
      "    registered: { by: import, at: '2026-01-01T00:00:00Z' }",
      // Two blueprints of one project, for the Personas page: `staff` declares the people, `payroll` takes them.
      '  - id: 0006-pe-staff',
      '    project: people',
      '    code: pe',
      `    checkout: ${PEOPLE_CHECKOUT}`,
      `    home: ${join(PEOPLE_CHECKOUT, 'staff')}`,
      "    registered: { by: import, at: '2026-01-01T00:00:00Z' }",
      '  - id: 0007-pe-payroll',
      '    project: people',
      '    code: pe',
      `    checkout: ${PEOPLE_CHECKOUT}`,
      `    home: ${join(PEOPLE_CHECKOUT, 'payroll')}`,
      "    registered: { by: import, at: '2026-01-01T00:00:00Z' }",
      '',
    ].join('\n'),
  );
  expensesBlueprint(join(EXPENSES_CHECKOUT, 'blueprint'), EXPENSES);
  travelBlueprint(join(TRAVEL_CHECKOUT, 'blueprint'), EXPENSES);
  peopleBlueprints(PEOPLE_CHECKOUT, EXPENSES);

  /*
   * A rule nothing has ever verified, so the checks that read an UNBUILT
   * rule always have one. They used to find one on the real board, and the
   * day the board's last unbuilt rule got its recorded run (2026-09-17) two
   * checks failed on a precondition the panel had nothing to do with. The
   * copy owns its own, never recorded, never signed.
   */
  writeFileSync(
    join(CHECKSPACE, HOME, 'features', 'fixture.yml'),
    [
      'feature: fixture',
      'title: Fixtures for the browser checks',
      'stories:',
      '  - id: fixture.unbuilt',
      '    title: A rule nothing has verified',
      '    statement: As the check suite, I need one rule with no build evidence to read.',
      '    rules:',
      '      - id: fixture.unbuilt.never-recorded',
      '        origin: walkdown',
      '        statement: This rule exists for the browser checks and no run has ever named it.',
      '        verify: [checks]',
      '        signoff: [eng]',
      // A second, so a walk through what is owed always has somewhere to
      // go next. With one, a skip had nowhere to move on to, and the check
      // for it passed only when an earlier check had left something owing.
      '      - id: fixture.unbuilt.also-never-recorded',
      '        origin: walkdown',
      '        statement: This rule exists so the browser checks always find two rules owing a verdict.',
      '        verify: [checks]',
      '        signoff: [eng]',
      '',
    ].join('\n'),
  );

  const sb = join(CHECKSPACE, HOME, 'storyboard.yml');
  writeFileSync(
    sb,
    readFileSync(sb, 'utf8') +
      [
        '',
        '  - id: fixture-app',
        '    title: The application under review (browser checks only)',
        '    prototype: /screens/review.html',
        '    app: { path: /app.html }',
        '    anchors:',
        '      - host.title',
        '      - host.cta',
        '      - host.card',
        '      - host.second',
        '',
        /*
         * One screen for each thing a surface button can be named
         * (panel.dock.surfaces-say-what-they-show): a sketch and no design,
         * neither a design nor a sketch, and a stand-in for the app. They
         * are picked by hand, so their app pages need not exist.
         */
        '  - id: fixture-sketch',
        '    title: Sketched, not designed (browser checks only)',
        '    proposal: /fixture-sketch.html',
        '    app: { path: /fixture-sketch-app.html }',
        '',
        '  - id: fixture-undrawn',
        '    title: Neither designed nor sketched (browser checks only)',
        '    app: { path: /fixture-undrawn-app.html }',
        '',
        '  - id: fixture-stand-in',
        '    title: A stand-in for the app (browser checks only)',
        '    prototype: /screens/review.html',
        '    app: { path: /stand-in/fixture-stand-in }',
        '',
      ].join('\n'),
  );
}

/*
 * Stand-ins for evidence this machine does not have. The real screenshots
 * are 259MB kept out of git beside the ledger, so a fresh clone - a CI runner
 * above all - has the run records naming them and none of the files. The
 * checks that open one ask whether a picture loads where a run says it left
 * one, never what it shows, so a 1x1 image at each named path answers them.
 * Written only when there is nothing real to link.
 */
const ONE_PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);
function placeholderEvidence(dir) {
  const runs = join(CHECKSPACE, HOME, 'runs');
  for (const f of readdirSync(runs).filter((n) => n.endsWith('.json'))) {
    let run;
    try {
      run = JSON.parse(readFileSync(join(runs, f), 'utf8'));
    } catch {
      continue;
    }
    for (const res of run?.results ?? [])
      for (const p of res?.evidence ?? []) {
        if (typeof p !== 'string' || !p.startsWith('runs/evidence/') || !/\.(png|jpe?g)$/i.test(p))
          continue;
        const file = join(dir, p.slice('runs/evidence/'.length));
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, ONE_PIXEL);
      }
  }
}

/*
 * Two blueprints of one project, for the Personas page (ADR 0018 §7). `staff`
 * declares three groups with personas in two of them, two systems, a manager
 * with two users (the second has no account on review), and a visitor nobody
 * signs in as and no story names. Its manager has four stories, one at each
 * of failing, not built, waiting on you and passing; its auditor has one that
 * waits on an agent. The manager is on one of its two boards. `payroll` takes
 * its people from `staff`.
 */
function peopleBlueprints(checkout, { local, review }) {
  const lines = (...l) => `${l.join('\n')}\n`;
  const home = (name) => {
    const dir = join(checkout, name);
    for (const kind of ['features', 'threads', 'runs', 'boards'])
      mkdirSync(join(dir, kind), { recursive: true });
    return dir;
  };
  const staff = home('staff');
  writeFileSync(
    join(staff, 'spec.yml'),
    lines(
      'blueprint: staff',
      'description: People in groups, with users, stories and boards, for the checks of the Personas page.',
      'authoring:',
      '  location: checks',
      'runner:',
      '  targets:',
      '    local:',
      `      base_url: ${local}`,
      '      fixtures: { team_manager: 14, org_manager: 31 }',
      '    review:',
      `      base_url: ${review}`,
      '      fixtures: { team_manager: 77 }',
    ),
  );
  writeFileSync(
    join(staff, 'storyboard.yml'),
    lines(
      'groups:',
      '  - { id: customers, title: Customers }',
      '  - { id: partners, title: Partners }',
      '  - { id: back-office, title: The back office }',
      'personas:',
      '  - id: manager',
      '    title: Team manager',
      '    of: a client company',
      '    group: customers',
      '    blurb: Runs a team and approves what it spends.',
      '    uses: The expenses app, at a desk.',
      '    users:',
      '      - id: team',
      '        title: View-only team manager',
      '        setup:',
      '          - post: /dev/session',
      '            fields: { user_id: "{fixtures.team_manager}" }',
      '      - id: org',
      '        title: View-only org manager',
      '        setup: { recipe: as_org_manager }',
      '  - id: auditor',
      '    title: Auditor',
      '    of: the finance team',
      '    group: back-office',
      '    blurb: Reads every expense once a quarter.',
      '    uses: The audit page.',
      '    users:',
      '      - id: auditor',
      '        title: Auditor',
      '        setup:',
      '          - visit: /dev/impersonate?id=14',
      '  - id: visitor',
      '    title: Visitor',
      '    of: the public site',
      '    group: customers',
      '    blurb: Anyone who reaches the sign-in page.',
      'systems:',
      '  - { id: platform, title: Platform jobs }',
      '  - { id: bank, title: Bank feed, outside: true }',
      'recipes:',
      '  as_org_manager:',
      '    - post: /dev/session',
      '      fields: { user_id: "{fixtures.org_manager}" }',
      'screens:',
      '  - id: desk',
      '    title: An expense',
      '    app: { as: manager, path: /expenses/7 }',
      '    anchors: [expense.title]',
    ),
  );
  const story = (id, title, as) => [
    `  - id: staff.${id}`,
    `    title: ${title}`,
    `    statement: As somebody, I can ${id}.`,
    `    as: ${as}`,
    '    rules:',
    `      - id: staff.${id}.holds`,
    `        statement: The expense page lets a person ${id}.`,
    '        verify: [checks, agent]',
    '        signoff: [eng]',
    '        screens: [desk]',
    '        steps:',
    '          then: [It does]',
  ];
  writeFileSync(
    join(staff, 'features', 'staff.yml'),
    lines(
      'feature: staff',
      'stories:',
      ...story('approve', 'Approving an expense', 'manager'),
      ...story('export', 'Exporting a month', 'manager'),
      ...story('review', 'Reviewing a claim', 'manager'),
      ...story('open', 'Opening an expense', 'manager'),
      ...story('audit', 'Auditing a quarter', 'auditor'),
    ),
  );
  const at = (minutesAgo) =>
    `${new Date(Date.now() - minutesAgo * 6e4).toISOString().slice(0, 19)}Z`;
  let n = 0;
  const run = (minutesAgo, head, results, target = 'local') => {
    const created = at(minutesAgo);
    const id = `${created.replace(/:/g, '-')}-${target}-0${++n}`;
    writeFileSync(
      join(staff, 'runs', `${id}.json`),
      JSON.stringify({ run_id: id, created, target, ...head, results }, null, 2),
    );
  };
  const res = (id, status) => ({ rule: `staff.${id}.holds`, status });
  // approve fails its check; export has no run at all; the other three are built.
  // On both targets: a rule is verified only where its checks pass on each.
  for (const target of ['local', 'review'])
    run(
      30,
      { actor: 'checks-person', kind: 'checks' },
      [res('approve', 'fail'), res('review', 'pass'), res('open', 'pass'), res('audit', 'pass')],
      target,
    );
  // And a check that claims each rule, as the checks of a real project would.
  mkdirSync(join(checkout, 'checks'), { recursive: true });
  writeFileSync(
    join(checkout, 'checks', 'staff.spec.js'),
    lines(
      ...['approve', 'export', 'review', 'open', 'audit'].map(
        // Joined here, so this file is not itself read as a check of a rule called `staff.`.
        (id) =>
          `test('a person can ${id}', { tag: '${['@rule', `staff.${id}.holds`].join(':')}' }, () => {});`,
      ),
    ),
  );
  // review and open are judged; audit still waits on the agent tier.
  run(20, { actor: 'agent', kind: 'walkdown' }, [
    { ...res('review', 'pass'), reasoning: 'Every step held on the expense page.' },
    { ...res('open', 'pass'), reasoning: 'Every step held on the expense page.' },
  ]);
  // open is signed; review waits on its signer.
  run(
    10,
    {
      actor: 'checks-person',
      kind: 'walkdown',
      signatures: [{ role: 'eng', signer: 'checks-person' }],
    },
    [res('open', 'pass')],
  );
  writeFileSync(
    join(staff, 'boards', 'month-end.yml'),
    lines(
      'board: month-end',
      'title: Closing the month',
      'cards:',
      '  - { story: staff.approve }',
      '  - { story: staff.export }',
    ),
  );
  writeFileSync(
    join(staff, 'boards', 'quarter-audit.yml'),
    lines(
      'board: quarter-audit',
      'title: The quarterly audit',
      'cards:',
      '  - { story: staff.audit }',
    ),
  );

  const payroll = home('payroll');
  writeFileSync(
    join(payroll, 'spec.yml'),
    lines(
      'blueprint: payroll',
      'description: A blueprint that takes its personas from staff.',
      'runner:',
      '  targets:',
      '    local:',
      `      base_url: ${local}`,
      '      fixtures: { team_manager: 14, org_manager: 31 }',
    ),
  );
  writeFileSync(
    join(payroll, 'storyboard.yml'),
    lines(
      'personas_from: staff',
      'screens:',
      '  - id: payslip',
      '    title: A payslip',
      '    app: { as: manager.team, path: /expenses/8 }',
      '    anchors: [expense.title]',
    ),
  );
  writeFileSync(
    join(payroll, 'features', 'payroll.yml'),
    lines(
      'feature: payroll',
      'stories:',
      '  - id: payroll.pay',
      '    title: Paying a team',
      '    statement: As a manager, I can see what my team is paid.',
      '    as: manager',
      '    rules:',
      '      - id: payroll.pay.shown',
      '        statement: A manager sees a payslip.',
      '        verify: [checks]',
      '        screens: [payslip]',
      '        steps:',
      '          then: [It does]',
    ),
  );
}

/*
 * A blueprint whose personas are somebody else's (ADR 0018 §2): `travel`
 * takes them from `acme-people`, which this checkspace never registers, so
 * its one screen's `as:` cannot be read. It is pointed at the expenses app.
 */
function travelBlueprint(home, { local }) {
  mkdirSync(join(home, 'features'), { recursive: true });
  for (const kind of ['threads', 'runs']) mkdirSync(join(home, kind), { recursive: true });
  writeFileSync(
    join(home, 'spec.yml'),
    [
      'blueprint: travel',
      'description: A blueprint whose personas are in one this machine has not registered.',
      'runner:',
      '  targets:',
      '    local:',
      `      base_url: ${local}`,
      '      fixtures: { expense_submitted: 412 }',
      '',
    ].join('\n'),
  );
  writeFileSync(
    join(home, 'storyboard.yml'),
    [
      'personas_from: acme-people',
      'screens:',
      '  - id: trip-team',
      '    title: Trip, view-only team manager',
      '    app:',
      '      as: manager.view-only-team',
      '      setup:',
      '        - visit: /dev/slow',
      '      path: /expenses/{fixtures.expense_submitted}',
      '    anchors: [app.sign-in]',
      '',
    ].join('\n'),
  );
  writeFileSync(
    join(home, 'features', 'travel.yml'),
    [
      'feature: travel',
      'stories:',
      '  - id: travel.view',
      '    title: Viewing a trip',
      '    statement: As a manager I open a trip.',
      '    as: manager',
      '    rules:',
      '      - id: travel.view.trip',
      '        statement: A view-only team manager sees the trip.',
      '        verify: [checks]',
      '        screens: [trip-team]',
      '        steps:',
      '          then: [It does]',
      '',
    ].join('\n'),
  );
}

/*
 * A blueprint of the checkspace's own, for ADR 0017: an app with sign-in
 * (checks/fixtures/expenses-app.mjs), whose screens are states of one page
 * reached by setup steps. A throwaway home rather than rules added to the
 * copy of walkdown's own, so nothing here is ever mistaken for a rule of the
 * panel's. `local` and `review` are the app's two ports; `staging` declares
 * no base URL, so the App pane cannot be pointed at it.
 */
function expensesBlueprint(home, { local, review }) {
  mkdirSync(join(home, 'features'), { recursive: true });
  for (const kind of ['threads', 'runs']) mkdirSync(join(home, kind), { recursive: true });
  writeFileSync(
    join(home, 'spec.yml'),
    [
      'blueprint: expenses',
      'description: An app with sign-in, for the checks of screen setup.',
      'runner:',
      '  targets:',
      '    local:',
      `      base_url: ${local}`,
      '      fixtures: { expense_submitted: 412, view_only_team_manager: 14, view_only_org_manager: 31 }',
      '    review:',
      `      base_url: ${review}`,
      '      fixtures: { expense_submitted: 9, view_only_team_manager: 77, view_only_org_manager: 31 }',
      '    staging:',
      '      fixtures: { expense_submitted: 30871 }',
      '',
    ].join('\n'),
  );
  const screen = (id, title, app, anchors) => [
    `  - id: ${id}`,
    `    title: ${title}`,
    '    app:',
    ...app.map((l) => `      ${l}`),
    `    anchors: [${anchors.join(', ')}]`,
  ];
  const PATH = 'path: /expenses/{fixtures.expense_submitted}';
  writeFileSync(
    join(home, 'storyboard.yml'),
    [
      'screens:',
      ...screen(
        'expense-team',
        'Expense, view-only team manager',
        [
          'setup:',
          '  - visit: /dev/impersonate?id=1',
          '  - post: /dev/session',
          '    fields: { user_id: "{fixtures.view_only_team_manager}" }',
          '  - wait_for: nav.signed-in',
          PATH,
        ],
        ['nav.signed-in', 'expense.title', 'expense.note'],
      ),
      ...screen(
        'expense-org',
        'Expense, view-only org manager',
        ['setup: { recipe: as_view_only_org_manager }', PATH],
        ['nav.signed-in', 'expense.title', 'expense.note'],
      ),
      ...screen(
        'expense-prose',
        'Expense, signed in by hand',
        ['setup: Sign in as any manager first.', 'path: /expenses/7'],
        ['expense.title'],
      ),
      ...screen(
        'expense-broken',
        'Expense, behind a sign-in that fails',
        [
          'setup:',
          '  - visit: /dev/impersonate?id=14',
          '  - post: /dev/broken',
          '  - wait_for: nav.signed-in',
          'path: /expenses/500',
        ],
        ['nav.signed-in', 'expense.title'],
      ),
      ...screen(
        'expense-slow',
        'Expense, behind a sign-in that never lands',
        ['setup:', '  - visit: /dev/slow', '  - wait_for: nav.signed-in', 'path: /expenses/408'],
        ['nav.signed-in', 'expense.title'],
      ),
      ...screen(
        'expense-unseeded',
        'Expense, whose record nobody made',
        ['setup:', '  - visit: /dev/impersonate?id=14', 'path: /expenses/{fixtures.expense_draft}'],
        ['expense.title'],
      ),
      /*
       * Screens signed in `as:` a user (ADR 0018 §3): the second user with
       * steps of the screen's own, the persona alone, a persona nobody signs
       * in as, a user whose sign-in fails, and a user above prose.
       */
      ...screen(
        'expense-as-org',
        'Expense, as the view-only org manager',
        [
          'as: manager.view-only-org',
          'setup:',
          '  - visit: /expenses/7',
          '  - wait_for: expense.title',
          // A path of its own: two other screens already share the submitted expense's.
          'path: /expenses/11',
        ],
        ['nav.signed-in', 'expense.title', 'expense.note'],
      ),
      ...screen(
        'expense-as-manager',
        'Expense, as a manager',
        ['as: manager', 'path: /expenses/8'],
        ['nav.signed-in', 'expense.title'],
      ),
      ...screen(
        'expense-as-visitor',
        'Expense, as a visitor',
        ['as: visitor', 'path: /expenses/9'],
        ['app.sign-in'],
      ),
      ...screen(
        'expense-as-locked-out',
        'Expense, as a manager whose sign-in fails',
        ['as: manager.locked-out', 'path: /expenses/501'],
        ['expense.title'],
      ),
      ...screen(
        'expense-as-prose',
        'Expense, as the org manager, then by hand',
        [
          'as: manager.view-only-org',
          'setup: Filter the list to submitted expenses before opening this one.',
          'path: /expenses/10',
        ],
        ['expense.title'],
      ),
      ...screen(
        'expense-as-unseeded',
        'Expense nobody made, as the org manager',
        ['as: manager.view-only-org', 'path: /expenses/{fixtures.expense_draft}'],
        ['expense.title'],
      ),
      'personas:',
      '  - id: manager',
      '    title: Manager',
      '    users:',
      '      - id: view-only-team',
      '        title: View-only team manager',
      '        setup:',
      '          - visit: /dev/impersonate?id=1',
      '          - post: /dev/session',
      '            fields: { user_id: "{fixtures.view_only_team_manager}" }',
      '          - wait_for: nav.signed-in',
      '      - id: view-only-org',
      '        title: View-only org manager',
      '        setup: { recipe: as_view_only_org_manager }',
      '      - id: locked-out',
      '        title: Locked-out manager',
      '        setup:',
      '          - visit: /dev/impersonate?id=14',
      '          - post: /dev/broken',
      '  - id: visitor',
      '    title: Visitor',
      'recipes:',
      '  as_view_only_org_manager:',
      '    - post: /dev/session',
      '      fields: { user_id: "{fixtures.view_only_org_manager}" }',
      '',
    ].join('\n'),
  );
  /*
   * Verdicts on two targets and none on the third (panel.targets.verdict-on-
   * each): the checks passed on local today and failed on review yesterday.
   */
  const run = (target, created, status, message) => {
    const id = `${created.replace(/:/g, '-')}-${target}-01`;
    writeFileSync(
      join(home, 'runs', `${id}.json`),
      JSON.stringify(
        {
          run_id: id,
          created,
          actor: 'checks-person',
          kind: 'checks',
          target,
          results: [
            {
              rule: 'expenses.view.team-no-approve',
              status,
              checks: ['spec/expenses.spec.ts:41'],
              ...(message && { message }),
            },
          ],
        },
        null,
        2,
      ),
    );
  };
  const at = (daysAgo) => `${new Date(Date.now() - daysAgo * 864e5).toISOString().slice(0, 19)}Z`;
  run('local', at(0), 'pass', 'found no Approve button and the view-only note');
  run('review', at(1), 'fail', 'expected no Approve button, and found one');

  const rule = (id, statement, screenId) => [
    `      - id: expenses.view.${id}`,
    `        statement: ${statement}`,
    '        verify: [checks]',
    `        screens: [${screenId}]`,
    '        steps:',
    '          then: [It does]',
  ];
  // The second story's rules: `expenses.signed-in.<id>`, where the helper writes `expenses.view.<id>`.
  const as = (l) => l.replace('expenses.view.', 'expenses.signed-in.');
  writeFileSync(
    join(home, 'features', 'expenses.yml'),
    [
      'feature: expenses',
      'stories:',
      '  - id: expenses.view',
      '    title: Viewing an expense',
      '    statement: As a manager I open an expense.',
      '    rules:',
      ...rule(
        'team-no-approve',
        'A view-only team manager sees no Approve button.',
        'expense-team',
      ),
      ...rule('team-note', 'A view-only team manager sees the view-only note.', 'expense-team'),
      ...rule('org-note', 'A view-only org manager sees the organisation note.', 'expense-org'),
      ...rule('by-hand', 'A manager signed in by hand sees the expense.', 'expense-prose'),
      ...rule('broken', 'An expense behind a failing sign-in is not shown.', 'expense-broken'),
      ...rule('slow', 'An expense behind a sign-in that never lands is not shown.', 'expense-slow'),
      ...rule('unseeded', 'An expense nobody made is not shown.', 'expense-unseeded'),
      '  - id: expenses.signed-in',
      '    title: Viewing an expense as somebody',
      '    statement: As a manager I open an expense without signing in by hand.',
      '    as: [manager, visitor]',
      '    rules:',
      ...rule('as-org', 'The org manager sees the organisation note.', 'expense-as-org').map(as),
      ...rule('as-manager', 'A manager sees the expense.', 'expense-as-manager').map(as),
      ...rule('as-visitor', 'A visitor is asked to sign in.', 'expense-as-visitor').map(as),
      ...rule('as-locked-out', 'A locked-out manager sees nothing.', 'expense-as-locked-out').map(
        as,
      ),
      ...rule('as-prose', 'The org manager sees a filtered expense.', 'expense-as-prose').map(as),
      ...rule(
        'as-unseeded',
        'The org manager sees no expense nobody made.',
        'expense-as-unseeded',
      ).map(as),
      '',
    ].join('\n'),
  );
}

/*
 * THE MACHINE HUB'S EXAMPLE MACHINE (ADR 0019), for checks/hub-page.spec.js
 * and checks/app-start.spec.js.
 *
 * A machine of its own, in a temporary folder under the system's temp dir,
 * and never this checkspace's home: the hub honours its test seams only in a
 * temporary home (lib/machine-hub.js), and a start runs a real command. That
 * command is `bin/dev` in a folder made here, a few lines of shell around a
 * tiny Node server that writes its pid beside itself, so a stop, or the
 * clean-up, ends exactly what it started and nothing of the person's.
 *
 * The rules' example machine is shop in ~/code/shop with range 6100, web at
 * place 0, api at 1, db on 5432; blog with range 6200; a worktree holding
 * 6102. The range is 6100 where 6100 and 6101 are free on this machine, and
 * the next candidate otherwise, so a check never runs against somebody's
 * server on the port it wants to bring up.
 *
 * What is listening comes from `WALKDOWN_TEST_LISTENERS`, a file the checks
 * rewrite; whether an app answers is a real connection, as it is for a
 * person.
 */
const REPO_ROOT = root;

/** Whether anything answers on a port of this machine. */
export async function portAnswers(port) {
  const { isUp } = await import('../lib/hub/listening.js');
  return isUp(port, 500);
}

/** A first port whose apps' places are free here: 6100 where it can be. */
export async function freeRangeFirst() {
  for (const first of [6100, 6500, 6600, 6800, 7100, 7300, 7500]) {
    const busy = await Promise.all([0, 1, 2, 3].map((i) => portAnswers(first + i)));
    if (!busy.some(Boolean)) return first;
  }
  throw new Error('No candidate range has its first ports free on this machine.');
}

/*
 * The app the start command runs: one Node process answering on every port
 * it is given, which writes its pid so `bin/dev stop` can end it. A `fail`
 * file in the folder makes bin/dev print an error and exit before anything
 * answers; a `hang` file makes it print and wait, with nothing answering.
 */
const APP_SERVER = `import { createServer } from 'node:http';
import { writeFileSync } from 'node:fs';
const ports = process.argv.slice(2).map(Number);
writeFileSync('server.pid', String(process.pid));
for (const port of ports) {
  createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end('<!doctype html><title>shop</title><h1>The app, answering</h1>');
  }).listen(port, '127.0.0.1');
}
console.log('shop is answering on ' + ports.join(' and '));
process.on('SIGTERM', () => process.exit(0));
`;

const devScript = (ports) => `#!/bin/sh
cd "$(dirname "$0")/.." || exit 1
if [ "$1" = stop ]; then
  if [ -f server.pid ]; then kill "$(cat server.pid)" 2>/dev/null; rm -f server.pid; fi
  echo "shop stopped"
  exit 0
fi
if [ -f fail ]; then
  echo "web.1  | Error: Cannot find module 'express'"
  echo "web.1  |     at Module._resolveFilename (node:internal/modules/cjs/loader:1225:15)"
  echo "web.1  |   code: 'MODULE_NOT_FOUND'"
  echo "system | web.1 exited with code 1"
  exit 1
fi
if [ -f hang ]; then
  echo "web.1  | Compiling assets"
  echo "web.1  | Waiting for the database"
  exec sleep 120
fi
exec ${JSON.stringify(process.execPath)} server.mjs ${ports.join(' ')}
`;

/**
 * Write the example machine into a new temporary folder.
 *
 * @param {{ first: number, db?: boolean, commands?: { start: string, stop?: string } | null,
 *   confirmed?: boolean, claims?: boolean }} o
 */
export async function hubMachine({
  first,
  db = true,
  commands = null,
  confirmed = false,
  claims = true,
}) {
  const { mkdtempSync, chmodSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { stringify } = await import('../vendor/yaml.js');
  const { createHub } = await import('../lib/hub/index.js');

  const dir = mkdtempSync(join(tmpdir(), 'walkdown-hub-check-'));
  const home = join(dir, 'home');
  const code = join(dir, 'code');
  const shop = join(code, 'shop');
  const blog = join(code, 'blog');
  const search = join(code, 'shop-search');
  const login = join(code, 'shop-login');
  for (const d of [home, join(shop, 'bin'), blog, search, login]) mkdirSync(d, { recursive: true });
  writeFileSync(join(shop, 'server.mjs'), APP_SERVER);
  writeFileSync(join(shop, 'bin', 'dev'), devScript([first, first + 1]));
  chmodSync(join(shop, 'bin', 'dev'), 0o755);

  // shop's one blueprint, whose local target names the app web.
  const bpId = '0001-sh-shop';
  const bp = join(shop, '.walkdown', 'blueprints', bpId);
  for (const d of ['features', 'proto', 'threads', 'runs', 'evidence', 'drafts'])
    mkdirSync(join(bp, d), { recursive: true });
  writeFileSync(
    join(bp, 'spec.yml'),
    'blueprint: shop\nprototype: { root: proto/ }\nrunner:\n  targets:\n    local:\n      app: web\n',
  );
  writeFileSync(
    join(bp, 'storyboard.yml'),
    [
      'default_screen: join',
      'screens:',
      '  - id: join',
      '    title: Join the waitlist',
      '    prototype: /join.html',
      '    app: { path: /join }',
      '',
    ].join('\n'),
  );
  writeFileSync(
    join(bp, 'features', 'waitlist.yml'),
    [
      'feature: waitlist',
      'stories:',
      '  - id: waitlist.join',
      '    title: Joining the waitlist',
      '    rules:',
      '      - id: waitlist.join.email-required',
      '        statement: The form asks for an email address.',
      '        verify: [human]',
      '        screens: [join]',
      '',
    ].join('\n'),
  );
  writeFileSync(
    join(bp, 'proto', 'join.html'),
    '<!doctype html><title>Join</title><h1>Join the waitlist</h1><p>The design.</p>',
  );
  writeFileSync(
    join(home, 'registry.yml'),
    stringify({
      next: 2,
      blueprints: [
        {
          id: bpId,
          project: 'shop',
          code: 'sh',
          checkout: shop,
          home: bp,
          registered: { by: 'import', at: '2026-12-06T00:00:00Z' },
        },
      ],
    }),
  );

  const apps = { web: { place: 0 }, api: { place: 1 } };
  if (db) apps.db = { port: 5432 };
  writeFileSync(
    join(home, 'hub.yml'),
    stringify({
      projects: {
        shop: {
          folder: shop,
          range: first,
          apps,
          ...(commands ? { commands } : {}),
        },
        blog: { folder: blog, range: first + 100 },
      },
      claims: claims
        ? [
            { holder: search, project: 'shop', ports: { web: first + 2 } },
            { holder: login, project: 'shop', ports: { web: first + 4, api: first + 5 } },
          ]
        : [],
    }),
  );
  const hub = createHub({ home, shell: ['/bin/sh', '-c'], probe: { listening: () => [] } });
  if (commands && confirmed) hub.confirm('shop');
  const listeners = join(dir, 'listeners.json');
  writeFileSync(listeners, '[]');
  return { dir, home, shop, blog, search, login, bpId, first, hub, listeners };
}

/**
 * A `walkdown serve` over that machine, in a process of its own on a port the
 * system picks, so its WALKDOWN_HOME and listeners file are the machine's and
 * never this run's. It is the server a person's browser would talk to: the
 * hub's page on its own host, the panel on the blueprint's.
 *
 * With `home`, the machine's folder is the person's home folder (HOME), so its
 * folders read as `~/code/shop`, as they do on a person's machine; without it
 * they lie outside it and read whole. `port` is the system's pick unless given;
 * `env` is added to the serve's environment.
 *
 * @param {any} m
 * @param {{ home?: boolean, port?: number, env?: Record<string, string> }} [o]
 */
export async function serveMachine(m, { home = false, port: asked = 0, env: more = {} } = {}) {
  const { spawn } = await import('node:child_process');
  const { pathToFileURL } = await import('node:url');
  const serve = pathToFileURL(join(REPO_ROOT, 'lib', 'serve.js')).href;
  const script = `import(${JSON.stringify(serve)}).then(({ startServe }) => startServe(null, { port: ${Number(asked)}, cwd: ${JSON.stringify(m.dir)} })).then(({ port }) => console.log('PORT ' + port));`;
  const env = {
    ...process.env,
    WALKDOWN_HOME: m.home,
    WALKDOWN_TEST_LISTENERS: m.listeners,
    SHELL: '/bin/sh',
    ...(home ? { HOME: m.dir } : {}),
    ...more,
  };
  delete env.WALKDOWN_RESOLVE;
  const child = spawn(process.execPath, ['-e', script], {
    env,
    cwd: m.dir,
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const port = await new Promise((resolvePort, reject) => {
    let said = '';
    child.stdout.on('data', (chunk) => {
      said += chunk;
      const found = said.match(/PORT (\d+)/);
      if (found) resolvePort(Number(found[1]));
    });
    child.once('exit', (c) =>
      reject(new Error(`the machine's serve exited (${c}) before it listened`)),
    );
  });
  return { port, child };
}

/** End what the machine started: its serve, any start a run record names, the app by its pid file. */
export function endMachine(m, served) {
  served?.child.kill();
  const runs = join(m.home, 'hub', 'run');
  if (existsSync(runs)) {
    for (const f of readdirSync(runs)) {
      try {
        const { pid } = JSON.parse(readFileSync(join(runs, f), 'utf8'));
        if (Number.isInteger(pid) && pid > 1) process.kill(-pid, 'SIGKILL');
      } catch {}
    }
  }
  const pidFile = join(m.shop, 'server.pid');
  if (existsSync(pidFile)) {
    try {
      process.kill(Number(readFileSync(pidFile, 'utf8')), 'SIGKILL');
    } catch {}
  }
  rmSync(m.dir, { recursive: true, force: true });
}
