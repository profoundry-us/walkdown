/*
 * A blueprint's `local` target may name an app (`app: web`) in place of an
 * address, and this machine's record of the project says where the app is
 * (ADR 0019 §4). Everything here runs against a registry and a hub.yml in a
 * home of this suite's own, and writes nothing outside it.
 *
 * The machine's record is changed between tests with the same library the
 * command line will use, so a "machine B" is only a different hub.yml.
 */
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { appTargets } from '../lib/api.js';
import { loadBlueprint } from '../lib/blueprint.js';
import { appOf, targetAddress } from '../lib/blueprint-host.js';
import { lint } from '../lib/lint.js';
import {
  answeringFor,
  appAddress,
  hubTrust,
  machineHub,
  missingApp,
  projectOfBlueprint,
  rangeHolding,
} from '../lib/machine-hub.js';
import { register, suiteHome } from '../tools/test-home.mjs';

const root = mkdtempSync(join(tmpdir(), 'walkdown-hub-targets-'));
const SHOP = join(root, 'shop');
const BLOG = join(root, 'blog');
let home;
let shopId;
let blogId;

/** A blueprint home whose targets are written as given, one line each under `local:`. */
const fixture = (dir, name, targets) => {
  mkdirSync(join(dir, 'features'), { recursive: true });
  writeFileSync(
    join(dir, 'spec.yml'),
    [`blueprint: ${name}`, 'runner:', '  targets:', ...targets.map((l) => `    ${l}`)].join('\n'),
  );
  writeFileSync(join(dir, 'storyboard.yml'), 'screens:\n  - id: home\n    app: { path: /home }\n');
  writeFileSync(
    join(dir, 'features', 'demo.yml'),
    [
      'feature: demo',
      'stories:',
      '  - id: demo.main',
      '    rules:',
      '      - id: demo.main.thing',
      '        statement: The visitor can do the thing.',
      '        verify: [human]',
      '        screens: [home]',
    ].join('\n'),
  );
};

const load = (dir) => loadBlueprint(dir, { cwd: root });
const findings = (dir, level) =>
  lint(load(dir), { checks: false })
    .findings.filter(
      (f) =>
        f.level === level && /(\.(app|base_url)|runner\.targets\.\w+)$/.test(String(f.subject)),
    )
    .map((f) => f.message);

/** What this machine knows of its projects: the hub's own library, in this suite's home. */
const hubOf = () => machineHub();
const forget = () => rmSync(join(home, 'hub.yml'), { force: true });
const machine = ({ shop = null, blog = null } = {}) => {
  forget();
  const hub = hubOf();
  for (const [name, folder, range] of [
    ['shop', SHOP, shop],
    ['blog', BLOG, blog],
  ]) {
    if (!range) continue;
    hub.setProject(name, { folder });
    if (range.first) hub.setRange(name, range.first);
    for (const [app, place] of Object.entries(range.apps ?? {})) hub.setApp(name, app, { place });
  }
  return hub;
};

before(() => {
  home = suiteHome('hub-targets');
  process.env.WALKDOWN_HOME = home;
  fixture(SHOP, 'shop-bp', [
    'local: { app: web }',
    'review: { base_url: https://review.example.test }',
  ]);
  fixture(BLOG, 'blog-bp', ['local: { base_url: "http://localhost:6120" }']);
  shopId = register({ id: 'shop-bp', project: SHOP, homeDir: SHOP, label: 'shop' });
  blogId = register({ id: 'blog-bp', project: BLOG, homeDir: BLOG, label: 'blog' });
});
after(() => {
  forget();
  rmSync(root, { recursive: true, force: true });
});

test('a target that names an app is worked out by the caller, and one that does not is as it was @rule:hub.apps.target-names-an-app', () => {
  const appAt = (project, app) =>
    project === 'shop' && app === 'web' ? 'http://localhost:6100' : null;
  assert.equal(appOf({ app: ' web ' }), 'web');
  assert.equal(appOf({ base_url: 'http://localhost:1' }), null);
  assert.equal(appOf({ app: '' }), null);

  assert.equal(targetAddress({ app: 'web' }, { project: 'shop', appAt }), 'http://localhost:6100');
  assert.equal(
    targetAddress({ app: 'api' }, { project: 'shop', appAt }),
    null,
    'an app the machine does not know',
  );
  assert.equal(targetAddress({ app: 'web' }, { appAt }), null, 'no project to ask about');
  assert.equal(targetAddress({ app: 'web' }), null, 'nothing to ask');
  // Unchanged: written addresses, and the server's own pages.
  assert.equal(
    targetAddress({ base_url: 'https://review.example.test' }, { project: 'shop', appAt }),
    'https://review.example.test',
  );
  assert.equal(
    targetAddress(
      { base_url: 'http://localhost:4799', served_by: 'walkdown' },
      { id: '0001-fx-a', port: 4700 },
    ),
    'http://0001-fx-a.walkdown.localhost:4700',
  );
});

test("the address follows this machine's ports: A has web at 6100, B has it at 7200 @rule:hub.apps.target-names-an-app", () => {
  const blueprint = load(SHOP);
  assert.equal(projectOfBlueprint(blueprint), 'shop');
  const targets = () =>
    Object.fromEntries(
      appTargets(blueprint.config, answeringFor(blueprint, { id: 'x', port: 4700 })).map((t) => [
        t.name,
        t.base,
      ]),
    );

  machine({ shop: { first: 6100, apps: { web: 0 } } });
  assert.equal(appAddress('shop', 'web'), 'http://localhost:6100');
  assert.deepEqual(targets(), {
    local: 'http://localhost:6100',
    review: 'https://review.example.test',
  });

  machine({ shop: { first: 7200, apps: { web: 0 } } });
  assert.deepEqual(targets(), {
    local: 'http://localhost:7200',
    review: 'https://review.example.test',
  });

  // Machines C and D know no such app: the target has no address, and the review target is as written.
  machine({ shop: { first: 6100 } });
  assert.deepEqual(targets(), { review: 'https://review.example.test' });
  machine({});
  assert.equal(appAddress('shop', 'web'), null);
  assert.deepEqual(targets(), { review: 'https://review.example.test' });
  assert.equal(existsSync(join(home, 'hub.yml')), false, 'reading an address writes nothing');
});

test('an app address is never an error to ask for, whatever state the machine is in @rule:hub.apps.target-names-an-app @rule:hub.separable.review-without-the-hub', () => {
  forget();
  assert.equal(appAddress('nobody', 'web'), null);
  writeFileSync(join(home, 'hub.yml'), 'projects: [this is not\n');
  assert.equal(appAddress('shop', 'web'), null, 'a hub file that does not parse says nothing here');
  forget();
});

test('a page of an app named by a target is a page under review, wherever the machine put it @rule:hub.apps.target-names-an-app @rule:hub.running.only-trusted-askers', async () => {
  const trust = hubTrust({ cwd: root });
  machine({ shop: { first: 6100, apps: { web: 0 } } });
  assert.equal(trust.isReviewOrigin('http://localhost:6100', 4700), true);
  assert.equal(trust.isReviewOrigin('http://localhost:7200', 4700), false);
  assert.equal(
    trust.isReviewOrigin('https://review.example.test', 4700),
    false,
    'not a page on this machine',
  );

  await sleep(10);
  machine({ shop: { first: 7200, apps: { web: 0 } } });
  assert.equal(
    trust.isReviewOrigin('http://localhost:7200', 4700),
    true,
    'the app moved with the range',
  );
  assert.equal(trust.isReviewOrigin('http://localhost:6100', 4700), false);

  await sleep(10);
  machine({});
  assert.equal(
    trust.isReviewOrigin('http://localhost:7200', 4700),
    false,
    "an app the machine does not know is nobody's page",
  );
});

test('lint refuses an app beside a base_url or a served_by, off the local target, or that is not a word @rule:hub.apps.target-names-an-app', () => {
  const dir = join(root, 'refused');
  const errors = (targets) => {
    fixture(dir, 'refused-bp', targets);
    register({ id: 'refused-bp', project: dir, homeDir: dir, label: 'refused' });
    return findings(dir, 'error');
  };
  const both = errors(['local: { app: web, base_url: "http://localhost:6100" }']);
  assert.equal(both.length, 1);
  assert.match(both[0], /names the app `web` and also gives `base_url`/);
  const served = errors(['local: { app: web, served_by: walkdown }']);
  assert.equal(served.length, 1);
  assert.match(served[0], /`served_by`/);
  const bothKeys = errors([
    'local: { app: web, base_url: "http://localhost:6100", served_by: walkdown }',
  ]);
  assert.match(bothKeys[0], /`base_url` and `served_by`/);
  const staging = errors(['local: { app: web }', 'staging: { app: web }']);
  assert.equal(staging.length, 1);
  assert.match(staging[0], /target `staging` names an app, and only `local` can/);
  const notWord = errors(['local: { app: [web] }']);
  assert.match(notWord[0], /an app is named by a word/);
  // A target that names an app on its own is no error, wherever the machine stands.
  machine({});
  assert.deepEqual(errors(['local: { app: web }']), []);
});

test('lint warns where this machine has no such app, and says what to run: machine C has a range, machine D has none @rule:hub.apps.target-names-an-app', () => {
  // Machine C: shop has a range and no app named web.
  machine({ shop: { first: 6100, apps: { api: 0 } } });
  const c = findings(SHOP, 'warn');
  assert.equal(c.length, 1);
  assert.match(c[0], /this machine has no app named web for shop/);
  assert.match(c[0], /`walkdown hub app add --project shop --name web --place 1`/);
  assert.doesNotMatch(c[0], /range set/);
  assert.deepEqual(findings(SHOP, 'error'), [], 'a warning, so lint exits zero');

  machine({ shop: { first: 6100 } });
  assert.match(findings(SHOP, 'warn')[0], /--place 0`/, 'the first free place');

  // Machine D: shop has no range, or the machine has never heard of shop.
  for (const set of [machine({ shop: { apps: {} } }), machine({})]) {
    assert.ok(set);
    const d = findings(SHOP, 'warn');
    assert.equal(d.length, 1);
    assert.match(d[0], /no app named web for shop\. shop has no range yet/);
    const range = d[0].indexOf('walkdown hub range set --project shop --first ');
    const app = d[0].indexOf('walkdown hub app add --project shop --name web --place 0');
    assert.ok(range > 0 && app > range, 'the range command comes first, the app command after it');
    assert.match(d[0], /--first \d+`/, 'a first port that is free');
    assert.deepEqual(findings(SHOP, 'error'), []);
  }
  assert.equal(existsSync(join(home, 'hub.yml')), false, 'lint wrote nothing');

  // Machine A: the app is known, and lint says nothing about it.
  machine({ shop: { first: 6100, apps: { web: 0 } } });
  assert.deepEqual(findings(SHOP, 'warn'), []);
  assert.equal(missingApp('shop', 'web'), null);
  assert.match(missingApp(null, 'web'), /registry gives the blueprint no project/);
});

test("lint warns that a written address lies in another project's range, and not in its own @rule:hub.ports.collisions-are-warned", () => {
  machine({ shop: { first: 6100 } });
  const warned = findings(BLOG, 'warn');
  assert.equal(warned.length, 1);
  assert.match(
    warned[0],
    /target `local` is at port 6120, which lies in shop's range 6100 to 6199/,
  );
  assert.match(warned[0], /shop may hand it to a worktree/);
  assert.deepEqual(findings(BLOG, 'error'), []);

  // The blueprint's own project's range is its own business.
  machine({ shop: { first: 6100 }, blog: { first: 6100 } });
  assert.equal(findings(BLOG, 'warn').filter((m) => /lies in blog's/.test(m)).length, 0);
  // And an address outside every range, or not on this machine, says nothing.
  machine({ shop: { first: 6300 } });
  assert.deepEqual(findings(BLOG, 'warn'), []);
  assert.equal(rangeHolding('https://example.test:6120', null), null);
  assert.equal(rangeHolding('http://localhost', null), null, 'no port written');
  assert.equal(rangeHolding('not an address', null), null);
  machine({ shop: { first: 6100 } });
  assert.deepEqual(rangeHolding('http://127.0.0.1:6150', 'blog'), {
    port: 6150,
    project: 'shop',
    first: 6100,
    last: 6199,
  });
});

test("a page under review is a page of its own blueprint's project, and the server's own origins and extensions are pages of every project @rule:hub.running.only-trusted-askers", async () => {
  const trust = hubTrust({ cwd: root });
  machine({ shop: { first: 6100, apps: { web: 0 } } });
  const scope = (origin) => trust.reviewScope(origin, 4700);
  // A blueprint's own host, by its id and by its name, and the address of its app.
  assert.deepEqual(scope(`http://${shopId}.walkdown.localhost:4700`), { projects: ['shop'] });
  assert.deepEqual(scope('http://shop-bp.walkdown.localhost:4700'), { projects: ['shop'] });
  assert.deepEqual(scope('http://localhost:6100'), { projects: ['shop'] });
  // A target's written address belongs to its blueprint's project.
  assert.deepEqual(scope(`http://${blogId}.walkdown.localhost:4700`), { projects: ['blog'] });
  assert.deepEqual(scope('http://localhost:6120'), { projects: ['blog'] });
  // The server's own origins, where the panel is served, and an extension: every project.
  for (const origin of [
    'http://localhost:4700',
    'http://127.0.0.1:4700',
    'http://[::1]:4700',
    `chrome-extension://${'a'.repeat(32)}`,
  ])
    assert.deepEqual(scope(origin), { every: true }, origin);
  // Not a page under review at all.
  assert.equal(scope('http://localhost:7200'), null);
  assert.equal(scope('https://review.example.test'), null);
  assert.equal(scope('http://hub.walkdown.localhost:4700'), null);

  // Two blueprints whose targets share an address: a page of both projects.
  await sleep(10);
  machine({ shop: { first: 6100, apps: { web: 20 } } });
  assert.deepEqual(scope('http://localhost:6120').projects.sort(), ['blog', 'shop']);
});

test('a suggested command quotes a name for a shell, with single quotes, and only when it needs them @rule:hub.apps.target-names-an-app', () => {
  machine({});
  const said = missingApp("Bob's $HOME shop", 'web app');
  assert.match(said, /--project 'Bob'\\''s \$HOME shop' --first \d+/);
  assert.match(said, /--name 'web app' --place 0/);
  assert.doesNotMatch(said, /"Bob/);
  assert.match(missingApp('shop', 'web'), /--project shop --first \d+/);
});
