/*
 * lib/machine-hub.js: the one door from walkdown to the hub (ADR 0019 §7).
 * Each test names the rule it checks with an @rule: tag, where one fits.
 */
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { machineHub, projectFolder } from '../lib/machine-hub.js';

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
