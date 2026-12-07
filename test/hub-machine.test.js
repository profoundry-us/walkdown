/*
 * lib/machine-hub.js: the one door from walkdown to the hub (ADR 0019 §7).
 * Each test names the rule it checks with an @rule: tag, where one fits.
 */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { inTestHome, machineHub, projectFolder } from '../lib/machine-hub.js';

const before = process.env.WALKDOWN_HOME;
const roots = [];
after(() => {
  if (before === undefined) delete process.env.WALKDOWN_HOME;
  else process.env.WALKDOWN_HOME = before;
  for (const r of roots) rmSync(r, { recursive: true, force: true });
});

function machine() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'wd-hub-machine-')));
  roots.push(root);
  const home = join(root, 'home');
  mkdirSync(home);
  process.env.WALKDOWN_HOME = home;
  return { root, home };
}

test('the machine hub keeps its records in hub.yml in the walkdown home @rule:hub.machine.kept-on-the-machine', () => {
  const { home } = machine();
  const hub = machineHub();
  assert.deepEqual(hub.projects(), []);
  hub.setProject('shop', { folder: '/work/shop' });
  assert.equal(existsSync(join(home, 'hub.yml')), true);
  assert.deepEqual(
    machineHub()
      .projects()
      .map((p) => p.name),
    ['shop'],
  );
});

test('projectFolder gives the checkout the registry holds for a project label, else null', () => {
  const { root, home } = machine();
  const checkout = join(root, 'shop-checkout');
  mkdirSync(checkout);
  writeFileSync(
    join(home, 'registry.yml'),
    [
      'next: 3',
      'blueprints:',
      '  - id: 0001-sh-shop',
      '    project: shop',
      '    code: sh',
      `    checkout: ${checkout}`,
      `    home: ${join(checkout, '.walkdown', 'blueprints', '0001-shop')}`,
      '    registered: { by: import, at: 2026-12-06T00:00:00Z }',
      '  - id: 0002-sc-scratch',
      '    project: scratch',
      '    code: sc',
      '    checkout: null',
      '    registered: { by: import, at: 2026-12-06T00:00:00Z }',
      '',
    ].join('\n'),
  );
  assert.equal(projectFolder('shop'), checkout);
  assert.equal(projectFolder('scratch'), null);
  assert.equal(projectFolder('nobody'), null);
});

test('projectFolder is null when the machine has no registry yet', () => {
  machine();
  assert.equal(projectFolder('shop'), null);
});

/*
 * The test seams (one of them answers the confirm prompt) come alive only on a
 * home under a fixed temporary root. Nothing read from the environment moves
 * those roots: TMPDIR is the person's to set, and setting it must never turn
 * their real home into a test home.
 */
test('a home is a test home only under a fixed temporary root, whatever TMPDIR says', () => {
  const { root } = machine();
  const saved = process.env.TMPDIR;
  const outside = join(homedir(), '.walkdown-inTestHome-probe-never-created');
  try {
    // TMPDIR pointed at a folder outside the temporary roots, and the home inside it.
    process.env.TMPDIR = outside;
    assert.equal(inTestHome({ WALKDOWN_HOME: join(outside, 'home') }), false);
    process.env.TMPDIR = homedir();
    assert.equal(inTestHome({ WALKDOWN_HOME: join(homedir(), '.walkdown') }), false);
    process.env.TMPDIR = '/';
    assert.equal(inTestHome({ WALKDOWN_HOME: join(homedir(), '.walkdown') }), false);
  } finally {
    if (saved === undefined) delete process.env.TMPDIR;
    else process.env.TMPDIR = saved;
  }
  assert.equal(existsSync(outside), false);

  // A link under a temporary root that leads out of it is followed, and is not a test home.
  const link = join(root, 'to-home');
  symlinkSync(homedir(), link);
  assert.equal(inTestHome({ WALKDOWN_HOME: join(link, '.walkdown') }), false);
  assert.equal(inTestHome({ WALKDOWN_HOME: link }), false);

  // The fixed roots, and this repository's tmp/.
  assert.equal(inTestHome({ WALKDOWN_HOME: join(root, 'home') }), true, root);
  for (const home of ['/tmp/wd-x/home', '/private/tmp/wd-x', '/var/folders/zz/wd/home'])
    assert.equal(inTestHome({ WALKDOWN_HOME: home }), true, home);
  const repo = dirname(dirname(fileURLToPath(import.meta.url)));
  assert.equal(inTestHome({ WALKDOWN_HOME: join(repo, 'tmp', 'a-home') }), true);
  for (const home of [homedir(), join(homedir(), '.walkdown'), '/', '/tmpx/home', repo])
    assert.equal(inTestHome({ WALKDOWN_HOME: home }), false, home);
  assert.equal(inTestHome({}), false);
});

/*
 * A test's machine sets HOME to a temporary folder of its own. The home
 * folder that is never a root is the account's, which HOME does not move: read
 * from HOME, every temporary root held it, none was left, and a test's serve
 * took 4700 (2026-12-07).
 */
test('a test home stays a test home when HOME is a temporary folder too', () => {
  const { root, home } = machine();
  const probe = [
    "import { inTestHome, testSeam } from './lib/machine-hub.js';",
    "console.log(JSON.stringify([inTestHome(), testSeam('WALKDOWN_HUB_PORT') ?? null]));",
  ].join('\n');
  const repo = dirname(dirname(fileURLToPath(import.meta.url)));
  const out = execFileSync(process.execPath, ['--input-type=module', '-e', probe], {
    cwd: repo,
    env: { ...process.env, HOME: root, WALKDOWN_HOME: home, WALKDOWN_HUB_PORT: '4781' },
    encoding: 'utf8',
  });
  assert.deepEqual(JSON.parse(out), [true, '4781']);
});

test('a seam that is set and ignored says so once, on stderr', () => {
  const probe = [
    "import { testSeam } from './lib/machine-hub.js';",
    "const a = testSeam('WALKDOWN_HUB_PORT');",
    "const b = testSeam('WALKDOWN_HUB_PORT');",
    'console.log(JSON.stringify([a ?? null, b ?? null]));',
  ].join('\n');
  const repo = dirname(dirname(fileURLToPath(import.meta.url)));
  // A home that is not temporary, and is never made: the seam only reads the environment.
  const real = join(homedir(), '.walkdown-inTestHome-probe-never-created');
  const ran = spawnSync(process.execPath, ['--input-type=module', '-e', probe], {
    cwd: repo,
    env: { ...process.env, WALKDOWN_HOME: real, WALKDOWN_HUB_PORT: '4781' },
    encoding: 'utf8',
  });
  assert.deepEqual(JSON.parse(ran.stdout), [null, null]);
  const said = ran.stderr.match(/WALKDOWN_HUB_PORT is set and was ignored/g) ?? [];
  assert.equal(said.length, 1, ran.stderr);
  assert.match(ran.stderr, /WALKDOWN_HOME is not a temporary folder/);
  assert.equal(existsSync(real), false);
});
