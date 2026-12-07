/*
 * The machine hub's projects, ranges, apps, problems and standard ports
 * (ADR 0019 §§3, 4). Untagged for now: the rules are being written beside it.
 * Every hub here lives in a folder of its own under the system's temporary one.
 */
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { createHub } from '../lib/hub/index.js';
import { STANDARD_PORTS } from '../lib/hub/standard-ports.js';
import { parse } from '../vendor/yaml.js';

const homes = [];
after(() => {
  for (const h of homes) rmSync(h, { recursive: true, force: true });
});

function fresh({ listening = [], hubPort = 4700 } = {}) {
  const home = mkdtempSync(join(tmpdir(), 'wd-hub-'));
  homes.push(home);
  const probe = { listening: () => listening, folderExists: () => true };
  return { home, hub: createHub({ home, hubPort, probe }) };
}

const refusal = (fn, pattern) =>
  assert.throws(fn, (e) => {
    assert.equal(e.refused, true, `expected a refusal, got: ${e.stack}`);
    assert.match(e.message, pattern);
    return true;
  });

test('an empty hub has no projects, claims or machine additions and writes no file', () => {
  const { home, hub } = fresh();
  assert.deepEqual(hub.projects(), []);
  assert.deepEqual(hub.claims(), []);
  assert.deepEqual(hub.problems(), []);
  assert.equal(hub.ports().rows.filter((r) => r.kind === 'range').length, 0);
  assert.equal(
    hub.standardPorts().every((s) => s.from === 'walkdown'),
    true,
  );
  assert.equal(existsSync(join(home, 'hub.yml')), false);
});

test('a project with a range and apps reads back with its ports worked out', () => {
  const { hub } = fresh();
  hub.setProject('shop', { folder: '/work/shop' });
  assert.deepEqual(hub.projects(), [
    { name: 'shop', folder: '/work/shop', range: null, apps: [], commands: null },
  ]);

  const { range, warnings } = hub.setRange('shop', 4800);
  assert.deepEqual(range, { first: 4800, size: 100 });
  assert.deepEqual(warnings, []);

  const web = hub.setApp('shop', 'web', { place: 0 });
  assert.deepEqual(web.app, { name: 'web', port: 4800, place: 0 });
  hub.setApp('shop', 'api', { place: 1 });
  hub.setApp('shop', 'docs', { port: 3000 });

  const shop = hub.projects()[0];
  assert.deepEqual(shop.range, { first: 4800, size: 100 });
  assert.deepEqual(shop.apps, [
    { name: 'web', port: 4800, place: 0 },
    { name: 'api', port: 4801, place: 1 },
    { name: 'docs', port: 3000, place: null },
  ]);
  assert.deepEqual(hub.where('shop', 'api'), { port: 4801, url: 'http://localhost:4801' });
  assert.equal(hub.where('shop', 'nothing'), null);
  assert.equal(hub.where('nobody', 'web'), null);

  // Moving the range moves the apps that were placed in it, and leaves the declared port alone.
  hub.setRange('shop', 5900);
  assert.equal(hub.where('shop', 'web').port, 5900);
  assert.equal(hub.where('shop', 'docs').port, 3000);

  assert.equal(hub.removeApp('shop', 'api'), true);
  assert.equal(hub.removeApp('shop', 'api'), false);
  assert.equal(hub.where('shop', 'api'), null);
});

test('forgetting a project removes it and the claims held in its name', () => {
  const { hub } = fresh();
  hub.setProject('shop', { folder: '/work/shop' });
  hub.setRange('shop', 4800);
  hub.claim('shop', '/work/shop-wt', ['web']);
  const was = hub.forget('shop');
  assert.equal(was.name, 'shop');
  assert.deepEqual(hub.projects(), []);
  assert.deepEqual(hub.claims(), []);
  assert.equal(hub.forget('shop'), null);
});

test('a project is stored in hub.yml keyed by its name, in plain YAML', () => {
  const { home, hub } = fresh();
  hub.setProject('shop', { folder: '/work/shop' });
  hub.setRange('shop', 4800);
  hub.setApp('shop', 'web', { place: 0 });
  const file = readFileSync(join(home, 'hub.yml'), 'utf8');
  assert.match(file, /^# /);
  assert.deepEqual(parse(file).projects.shop, {
    folder: '/work/shop',
    range: 4800,
    apps: { web: { place: 0 } },
  });
});

test('a project needs a name and a folder, and unknown projects are refused', () => {
  const { hub } = fresh();
  refusal(() => hub.setProject('', { folder: '/x' }), /needs a name/);
  refusal(() => hub.setProject('shop', {}), /needs the folder/);
  refusal(() => hub.setRange('ghost', 4800), /no project called "ghost"/);
  refusal(() => hub.setApp('ghost', 'web', { place: 0 }), /no project called "ghost"/);
});

test('a range is refused below 1024, past 49151 and over the hub, each with a sentence', () => {
  const { hub } = fresh();
  hub.setProject('shop', { folder: '/work/shop' });
  refusal(() => hub.setRange('shop', 900), /below 1024|1024/);
  refusal(() => hub.setRange('shop', 49100), /49151/);
  refusal(() => hub.setRange('shop', 4650), /hub's own ports, 4700 to 4799/);
  refusal(() => hub.setRange('shop', 4799), /hub's own/);
  refusal(() => hub.setRange('shop', 4800.5), /whole port number/);
  assert.equal(hub.projects()[0].range, null);
  // The edges that are allowed.
  hub.setRange('shop', 1024);
  hub.setRange('shop', 49052);
  hub.setRange('shop', 4800);
  hub.setRange('shop', 4600);
});

test('a range that overlaps another project, or holds a standard port, is allowed and warned about', () => {
  const { hub } = fresh();
  hub.setProject('shop', { folder: '/work/shop' });
  hub.setProject('blog', { folder: '/work/blog' });
  hub.setRange('shop', 4800);
  const overlap = hub.setRange('blog', 4850);
  assert.equal(overlap.warnings.length, 1);
  assert.equal(overlap.warnings[0].kind, 'ranges-overlap');
  assert.deepEqual(overlap.warnings[0].projects, ['shop', 'blog']);
  assert.equal(overlap.warnings[0].ports.length, 50);
  assert.match(overlap.warnings[0].message, /Move one of them/);
  assert.deepEqual(hub.projects().find((p) => p.name === 'blog').range, { first: 4850, size: 100 });

  const standard = hub.setRange('blog', 5400);
  assert.deepEqual(
    standard.warnings.map((w) => w.kind),
    ['standard-in-range'],
  );
  assert.deepEqual(standard.warnings[0].ports, [5432]);
  assert.match(standard.warnings[0].message, /PostgreSQL/);

  // A standard port the project declares itself is its own business, not a warning.
  hub.setApp('blog', 'db', { port: 5432 });
  assert.deepEqual(hub.setRange('blog', 5400).warnings, []);
});

test('an app is refused without a range, with a bad place, a taken place, a hub port or two answers', () => {
  const { hub } = fresh();
  hub.setProject('shop', { folder: '/work/shop' });
  refusal(() => hub.setApp('shop', 'web', { place: 0 }), /no port range yet/);
  hub.setRange('shop', 4800);
  hub.setApp('shop', 'web', { place: 0 });
  refusal(() => hub.setApp('shop', 'api', { place: 0 }), /already web's/);
  refusal(() => hub.setApp('shop', 'api', { place: 100 }), /from 0 to 99/);
  refusal(() => hub.setApp('shop', 'api', { place: -1 }), /from 0 to 99/);
  refusal(() => hub.setApp('shop', 'api', { port: 80 }), /outside 1024 to 49151/);
  refusal(() => hub.setApp('shop', 'api', { port: 60000 }), /outside 1024 to 49151/);
  refusal(() => hub.setApp('shop', 'api', { port: 4750 }), /hub's own/);
  refusal(() => hub.setApp('shop', 'api', {}), /one of the two/);
  refusal(() => hub.setApp('shop', 'api', { place: 1, port: 3000 }), /one of the two/);
  hub.setApp('shop', 'api', { port: 3000 });
  refusal(() => hub.setApp('shop', 'docs', { port: 3000 }), /already api's/);
  // The same app can be re-placed without refusing itself.
  hub.setApp('shop', 'web', { place: 0 });
});

test('problems() names two ranges that overlap', () => {
  const { hub } = fresh();
  for (const n of ['a', 'b']) hub.setProject(n, { folder: `/work/${n}` });
  hub.setRange('a', 4800);
  hub.setRange('b', 4899);
  const found = hub.problems();
  assert.equal(found.length, 1);
  assert.equal(found[0].kind, 'ranges-overlap');
  assert.deepEqual(found[0].ports, [4899]);
  assert.deepEqual(found[0].projects, ['a', 'b']);
});

test("problems() names a declared port that lies in another project's range", () => {
  const { hub } = fresh();
  for (const n of ['a', 'b']) hub.setProject(n, { folder: `/work/${n}` });
  hub.setRange('a', 4800);
  const { warnings } = hub.setApp('b', 'web', { port: 4850 });
  assert.deepEqual(
    warnings.map((w) => w.kind),
    ['app-in-other-range'],
  );
  const found = hub.problems();
  assert.deepEqual(
    found.map((p) => p.kind),
    ['app-in-other-range'],
  );
  assert.deepEqual(found[0].ports, [4850]);
  assert.deepEqual(found[0].projects, ['b', 'a']);
});

test('problems() names two projects declaring the same port', () => {
  const { hub } = fresh();
  for (const n of ['a', 'b']) hub.setProject(n, { folder: `/work/${n}` });
  hub.setApp('a', 'web', { port: 3000 });
  const { warnings } = hub.setApp('b', 'web', { port: 3000 });
  assert.deepEqual(
    warnings.map((w) => w.kind),
    ['same-port'],
  );
  assert.deepEqual(hub.problems()[0].projects, ['a', 'b']);
  assert.deepEqual(hub.problems()[0].ports, [3000]);
});

test('problems() notices a range over the hub when the hub has moved, and a claim left outside its range', () => {
  const { home, hub } = fresh();
  hub.setProject('shop', { folder: '/work/shop' });
  hub.setRange('shop', 4800);
  hub.claim('shop', '/work/shop-wt', ['web']);
  hub.setRange('shop', 6000);
  assert.deepEqual(
    hub.problems().map((p) => p.kind),
    ['claim-outside-range'],
  );

  const moved = createHub({
    home,
    hubPort: 6050,
    probe: { listening: () => [], folderExists: () => true },
  });
  assert.ok(moved.problems().some((p) => p.kind === 'range-in-hub'));
});

test('suggestRange gives the first free hundred, skipping standard ports, taken ranges, the hub and anything listening', () => {
  const standard = new Set(STANDARD_PORTS.map((s) => s.port));
  const free = (taken = [], busy = []) => {
    for (let first = 3000; ; first += 100) {
      const span = Array.from({ length: 100 }, (_, i) => first + i);
      if (span.some((p) => standard.has(p) || busy.includes(p))) continue;
      if (taken.some((t) => t <= first + 99 && t + 99 >= first)) continue;
      return first;
    }
  };

  const { hub } = fresh();
  const first = hub.suggestRange();
  assert.equal(first % 100, 0);
  assert.ok(first > 3000, '3000 holds 3000, which Rails and Express use');
  assert.equal(first, free());

  hub.setProject('shop', { folder: '/work/shop' });
  hub.setRange('shop', first);
  assert.equal(hub.suggestRange(), free([first]));
  assert.equal(hub.suggestRange({ except: 'shop' }), first);

  const busy = fresh({ listening: [{ port: first + 5, program: 'node', pid: 1, address: '*' }] });
  assert.equal(busy.hub.suggestRange(), free([], [first + 5]));

  // The hub's own hundred is never suggested, wherever the hub is.
  const atFirst = fresh({ hubPort: first });
  assert.equal(atFirst.hub.suggestRange(), free([first]));
});

test('standard ports: the shipped list is sound, and a machine adds and removes its own', () => {
  const ports = STANDARD_PORTS.map((s) => s.port);
  assert.equal(new Set(ports).size, ports.length, 'one entry per port');
  assert.ok(
    STANDARD_PORTS.every((s) => Number.isInteger(s.port) && s.port > 0 && s.use.length > 2),
  );
  for (const p of [5432, 3306, 6379, 27017, 3000, 5173, 8080, 11434, 1025, 8025, 7000, 5000]) {
    assert.ok(ports.includes(p), `${p} should be listed`);
  }

  const { home, hub } = fresh();
  assert.equal(hub.standardPorts().length, STANDARD_PORTS.length);
  assert.deepEqual(hub.addStandard(7777, 'the studio render farm'), {
    port: 7777,
    use: 'the studio render farm',
    from: 'machine',
  });
  assert.deepEqual(
    hub.standardPorts().find((s) => s.port === 7777),
    { port: 7777, use: 'the studio render farm', from: 'machine' },
  );
  assert.deepEqual(parse(readFileSync(join(home, 'hub.yml'), 'utf8')).standard_ports, [
    { port: 7777, use: 'the studio render farm' },
  ]);

  hub.addStandard(7777, 'reworded');
  assert.equal(hub.standardPorts().filter((s) => s.port === 7777).length, 1);
  assert.equal(hub.standardPorts().find((s) => s.port === 7777).use, 'reworded');

  refusal(() => hub.addStandard(5432, 'mine'), /already on walkdown's own list/);
  refusal(() => hub.addStandard(99999, 'x'), /whole number/);
  refusal(() => hub.addStandard(7778, '  '), /Say what/);
  refusal(() => hub.removeStandard(5432), /only a port this machine added/);
  assert.equal(hub.removeStandard(7777), true);
  assert.equal(hub.removeStandard(7777), false);
  assert.equal(hub.standardPorts().length, STANDARD_PORTS.length);
});

test('a machine addition is worked around: suggestRange skips it and a pool never hands it out', () => {
  const { hub } = fresh();
  const first = hub.suggestRange();
  hub.addStandard(first + 50, 'the studio render farm');
  assert.notEqual(hub.suggestRange(), first);

  hub.setProject('shop', { folder: '/work/shop' });
  hub.setRange('shop', first);
  const { ports } = hub.claim('shop', '/work/wt', 99);
  assert.ok(!Object.values(ports).includes(first + 50));
});
