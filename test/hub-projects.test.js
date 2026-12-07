/*
 * The machine hub's projects, ranges, apps, problems and standard ports
 * (ADR 0019 §§3, 4). Each test names the rule it checks with an @rule: tag.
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

test('an empty hub has no projects, claims or machine additions and writes no file @rule:hub.separable.review-without-the-hub', () => {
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

test('a project with a range and apps reads back with its ports worked out @rule:hub.apps.declared-by-name @rule:hub.ports.a-range-per-project', () => {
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

test('a project is stored in hub.yml keyed by its name, in plain YAML @rule:hub.machine.kept-on-the-machine', () => {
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

test('a range is refused below 1024, past 49151 and over the hub, each with a sentence @rule:hub.ports.a-range-per-project', () => {
  const { hub } = fresh();
  hub.setProject('shop', { folder: '/work/shop' });
  refusal(() => hub.setRange('shop', 900), /below 1024|1024/);
  refusal(() => hub.setRange('shop', 49100), /49151/);
  refusal(() => hub.setRange('shop', 4650), /walkdown's own range, 4700 to 4799/);
  refusal(() => hub.setRange('shop', 4799), /walkdown's own/);
  refusal(() => hub.setRange('shop', 4800.5), /whole port number/);
  assert.equal(hub.projects()[0].range, null);
  // The edges that are allowed.
  hub.setRange('shop', 1024);
  hub.setRange('shop', 49052);
  hub.setRange('shop', 4800);
  hub.setRange('shop', 4600);
});

test('a range that overlaps another project, or holds a standard port, is allowed and warned about @rule:hub.ports.collisions-are-warned', () => {
  const { hub } = fresh();
  hub.setProject('shop', { folder: '/work/shop' });
  hub.setProject('blog', { folder: '/work/blog' });
  hub.setRange('shop', 4800);
  const overlap = hub.setRange('blog', 4850);
  assert.equal(overlap.warnings.length, 1);
  assert.equal(overlap.warnings[0].kind, 'ranges-overlap');
  assert.deepEqual(overlap.warnings[0].projects, ['shop', 'blog']);
  assert.equal(overlap.warnings[0].ports.length, 50);
  assert.match(overlap.warnings[0].message, /Moving one project's range settles it/);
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

test('an app is refused without a range, with a bad place, a taken place, a hub port or two answers @rule:hub.apps.declared-by-name', () => {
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
  refusal(() => hub.setApp('shop', 'api', { port: 4750 }), /walkdown's own/);
  refusal(() => hub.setApp('shop', 'api', {}), /one of the two/);
  refusal(() => hub.setApp('shop', 'api', { place: 1, port: 3000 }), /one of the two/);
  hub.setApp('shop', 'api', { port: 3000 });
  refusal(() => hub.setApp('shop', 'docs', { port: 3000 }), /already api's/);
  // The same app can be re-placed without refusing itself.
  hub.setApp('shop', 'web', { place: 0 });
});

test('problems() names two ranges that overlap @rule:hub.ports.collisions-are-warned', () => {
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

test("problems() names a declared port that lies in another project's range @rule:hub.ports.collisions-are-warned", () => {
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

test('problems() names two projects declaring the same port @rule:hub.ports.collisions-are-warned', () => {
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

test('problems() notices a range over the hub when the hub has moved, and a claim left outside its range @rule:hub.ports.a-range-per-project', () => {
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

test('suggestRange gives the first free hundred, skipping standard ports, taken ranges, the hub and anything listening @rule:hub.ports.a-range-per-project @rule:hub.ports.standard-ports-left-alone', () => {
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

test('standard ports: the shipped list is sound, and a machine adds and removes its own @rule:hub.ports.standard-ports-left-alone', () => {
  const ports = STANDARD_PORTS.map((s) => s.port);
  assert.equal(new Set(ports).size, ports.length, 'one entry per port');
  assert.ok(
    STANDARD_PORTS.every((s) => Number.isInteger(s.port) && s.port > 0 && s.use.length > 2),
  );
  // Each names its kind in a word or two that fit a column twelve wide, for the lists that name a port by it.
  assert.ok(STANDARD_PORTS.every((s) => /^\S+( \S+)?$/.test(s.kind) && s.kind.length < 12));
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
  const added = hub.standardPorts().find((s) => s.port === 7777);
  assert.equal(added.kind, null, 'a port added here has no kind');
  assert.equal(hub.standardPorts().find((s) => s.port === 5432).kind, 'database');
  assert.equal(
    hub.ports().rows.find((r) => r.kind === 'standard' && r.port === 6379).standardKind,
    'cache',
  );
  assert.deepEqual(
    { port: added.port, use: added.use, from: added.from },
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

test('a machine addition is worked around: suggestRange skips it and a pool never hands it out @rule:hub.ports.standard-ports-left-alone', () => {
  const { hub } = fresh();
  const first = hub.suggestRange();
  hub.addStandard(first + 50, 'the studio render farm');
  assert.notEqual(hub.suggestRange(), first);

  hub.setProject('shop', { folder: '/work/shop' });
  hub.setRange('shop', first);
  const { ports } = hub.claim('shop', '/work/wt', 99);
  assert.ok(!Object.values(ports).includes(first + 50));
});

const listener = (port, program = 'node', pid = 1) => ({ port, program, pid, address: '*' });

test("a range may start from 1024 to 49052, and 4700 to 4799 are walkdown's own @rule:hub.ports.a-range-per-project", () => {
  const { hub } = fresh();
  hub.setProject('shop', { folder: '/work/shop' });
  const lastFirst = /a range lies within 1024 to 49151, so its first port is from 1024 to 49052/i;
  for (const first of [1023, 49053, 49100, 0, -5]) {
    refusal(() => hub.setRange('shop', first), lastFirst);
  }
  // Every start that would hold any of 4700 to 4799 is refused, and the two just outside are not.
  for (const first of [4601, 4650, 4700, 4750, 4799]) {
    refusal(() => hub.setRange('shop', first), /would overlap walkdown's own range, 4700 to 4799/);
  }
  assert.equal(hub.projects()[0].range, null, 'each refusal records nothing');
  hub.setRange('shop', 4600);
  hub.setRange('shop', 4800);
  hub.setRange('shop', 1024);
  hub.setRange('shop', 49052);
});

test('a refused range carries a free first port to offer, and it holds no standard port @rule:hub.ports.a-range-per-project @rule:hub.ports.standard-ports-left-alone', () => {
  const { hub } = fresh();
  hub.setProject('shop', { folder: '/work/shop' });
  hub.setProject('blog', { folder: '/work/blog' });
  hub.setRange('blog', 6200);
  const error = (() => {
    try {
      hub.setRange('shop', 4750);
    } catch (e) {
      return e;
    }
    return assert.fail('expected a refusal');
  })();
  assert.equal(error.refused, true);
  assert.ok(Number.isInteger(error.suggested), 'a first port to offer');
  const standard = new Set(STANDARD_PORTS.map((s) => s.port));
  for (let p = error.suggested; p < error.suggested + 100; p += 1) assert.ok(!standard.has(p));
  assert.ok(error.suggested < 6200 || error.suggested >= 6300, "not on blog's range");
  // The offer is one the hub accepts, without a warning.
  assert.deepEqual(hub.setRange('shop', error.suggested).warnings, []);

  // An app that wants a place in a project with no range gets the same offer.
  hub.setProject('docs', { folder: '/work/docs' });
  const noRange = (() => {
    try {
      hub.setApp('docs', 'web', { place: 0 });
    } catch (e) {
      return e;
    }
    return assert.fail('expected a refusal');
  })();
  assert.equal(noRange.needsRange, true);
  assert.ok(Number.isInteger(noRange.suggested));
});

test('moving a range moves the apps placed in it, and warns of a worktree still holding an old port @rule:hub.ports.a-range-per-project', () => {
  const { hub } = fresh();
  hub.setProject('shop', { folder: '/work/shop' });
  const first = hub.setRange('shop', 6100);
  assert.equal(first.previous, null);
  assert.deepEqual(first.moved, []);
  hub.setApp('shop', 'web', { place: 0 });
  hub.setApp('shop', 'api', { place: 1 });
  hub.setApp('shop', 'db', { port: 5432 });
  hub.claim('shop', '/work/shop-search', 3);
  assert.deepEqual(hub.claims()[0].ports, { 0: 6102, 1: 6103, 2: 6104 });

  const moved = hub.setRange('shop', 6300);
  assert.deepEqual(moved.range, { first: 6300, size: 100 });
  assert.deepEqual(moved.previous, { first: 6100, size: 100 });
  assert.deepEqual(moved.moved, [
    { app: 'web', place: 0, from: 6100, to: 6300 },
    { app: 'api', place: 1, from: 6101, to: 6301 },
  ]);
  const held = moved.warnings.filter((w) => w.kind === 'claim-outside-range');
  assert.equal(held.length, 1);
  assert.equal(held[0].holder, '/work/shop-search');
  assert.deepEqual(held[0].ports, [6102, 6103, 6104]);
  assert.match(
    held[0].message,
    /^\/work\/shop-search still holds 6102, 6103, 6104 from the old range of shop/,
  );

  // The same range again moves nothing and warns of nothing new.
  const same = hub.setRange('shop', 6300);
  assert.deepEqual(same.moved, []);
  assert.deepEqual(
    same.warnings.filter((w) => w.kind !== 'standard-in-range'),
    [],
  );
});

test('two ranges, an app in another range and a port two projects declare are each warned about, and recorded @rule:hub.ports.collisions-are-warned', () => {
  const { hub } = fresh();
  hub.setProject('shop', { folder: '/work/shop' });
  hub.setProject('blog', { folder: '/work/blog' });
  hub.setRange('shop', 6100);
  hub.setApp('shop', 'web', { place: 0 });
  hub.setApp('shop', 'api', { place: 1 });
  hub.setApp('shop', 'db', { port: 5432 });

  const range = hub.setRange('blog', 6150);
  assert.deepEqual(range.range, { first: 6150, size: 100 });
  const overlap = range.warnings.find((w) => w.kind === 'ranges-overlap');
  assert.deepEqual(overlap.span, { first: 6150, last: 6199 });
  assert.match(
    overlap.message,
    /shop's range 6100 to 6199 overlaps blog's range 6150 to 6249 at 6150 to 6199\. Moving one project's range settles it\./,
  );

  const db = hub.setApp('blog', 'db', { port: 5432 });
  assert.equal(db.app.port, 5432, 'recorded');
  const same = db.warnings.find((w) => w.kind === 'same-port');
  assert.match(same.message, /^shop and blog both declare port 5432/);

  const cache = hub.setApp('blog', 'cache', { port: 6110 });
  assert.equal(cache.app.port, 6110, 'recorded');
  const inRange = cache.warnings.find((w) => w.kind === 'app-in-other-range');
  assert.match(
    inRange.message,
    /blog's app cache is on port 6110, which lies in shop's range 6100 to 6199/,
  );
  assert.deepEqual(inRange.projects, ['blog', 'shop']);
});

test('an app declared at a port in use says which program holds it, and that is not a warning @rule:hub.ports.collisions-are-warned @rule:hub.apps.declared-by-name', () => {
  const heard = [listener(5432, 'postgres', 77), listener(6107, null, 78)];
  const { hub } = fresh({ listening: heard });
  hub.setProject('shop', { folder: '/work/shop' });
  hub.setRange('shop', 6100);

  const db = hub.setApp('shop', 'db', { port: 5432 });
  assert.deepEqual(db.inUse, { program: 'postgres', pid: 77, usedBy: 'postgres' });
  assert.deepEqual(db.warnings, [], 'the app may simply be running');
  assert.deepEqual(
    [db.standard.port, db.standard.use],
    [5432, 'PostgreSQL'],
    'a standard port is shown, not refused',
  );

  const anon = hub.setApp('shop', 'worker', { place: 8 });
  assert.equal(anon.inUse, null, 'a free port says nothing');
  const unnamed = hub.setApp('shop', 'jobs', { port: 6107 });
  assert.deepEqual(unnamed.inUse, { program: null, pid: 78, usedBy: 'unknown program' });
  assert.deepEqual(unnamed.warnings, []);
  assert.equal(unnamed.standard, null);
});

test('every standard port says its use, where it came from, and whether it is in use and by what @rule:hub.ports.standard-ports-left-alone', () => {
  const { hub } = fresh({
    listening: [listener(5432, 'postgres', 77), listener(6379, 'redis-server', 78)],
  });
  hub.setProject('shop', { folder: '/work/shop' });
  hub.setApp('shop', 'db', { port: 5432 });
  hub.addStandard(5450, "the team's mail catcher");

  const list = hub.standardPorts();
  assert.equal(list.length, STANDARD_PORTS.length + 1);
  const at = (port) => list.find((s) => s.port === port);
  assert.deepEqual(
    [at(5432).use, at(5432).from, at(5432).state, at(5432).usedBy, at(5432).declaredBy],
    ['PostgreSQL', 'walkdown', 'in use', 'postgres', [{ project: 'shop', app: 'db' }]],
  );
  assert.deepEqual(
    [at(6379).state, at(6379).usedBy, at(6379).declaredBy],
    ['in use', 'redis-server', []],
  );
  assert.deepEqual([at(3000).state, at(3000).usedBy, at(3000).inUse], ['free', null, false]);
  assert.deepEqual([at(5450).from, at(5450).state], ['machine', 'free']);

  // `standardList()` is the same list with no questions asked of the system.
  assert.deepEqual(
    hub.standardList().map((s) => s.port),
    list.map((s) => s.port),
  );
  assert.equal(Object.hasOwn(hub.standardList()[0], 'state'), false);

  refusal(() => hub.removeStandard(5432), /only a port this machine added can be removed/);
  assert.equal(hub.removeStandard(5450), true);
});

test('what the hub says of an app is up or not answering, and of any other port in use or free @rule:hub.ports.one-list', () => {
  const { hub } = fresh({ listening: [listener(5432, 'postgres', 77)] });
  hub.setProject('shop', { folder: '/work/shop' });
  hub.setRange('shop', 6100);
  hub.setApp('shop', 'db', { port: 5432 });
  hub.setApp('shop', 'web', { place: 0 });
  const spoken = [];
  const say = (fn) => {
    try {
      const result = fn();
      for (const w of result.warnings ?? []) spoken.push(w.message);
    } catch (e) {
      spoken.push(e.message);
    }
  };
  say(() => hub.setRange('shop', 4750));
  say(() => hub.setRange('shop', 49100));
  say(() => hub.setApp('shop', 'web', { place: 100 }));
  say(() => hub.setApp('shop', 'api', { port: 4750 }));
  say(() => hub.setRange('shop', 6200));
  say(() => hub.claim('shop', '/work/wt', 99));
  say(() => hub.claim('shop', '/work/wt2', 99));
  hub.setProject('blog', { folder: '/work/blog' });
  say(() => hub.setRange('blog', 6250));
  say(() => hub.setApp('blog', 'db', { port: 5432 }));
  hub.problems().forEach((p) => spoken.push(p.message));
  hub.ports().rows.forEach((r) => spoken.push(r.use));
  const said = spoken.join('\n');
  assert.ok(said.length > 300);
  assert.doesNotMatch(said, /\bdown\b|listening|listens/i);
});

test('a project or an app named __proto__, constructor or prototype is refused by name, and records nothing', () => {
  for (const name of ['__proto__', 'constructor', 'prototype']) {
    const { hub, home } = fresh();
    assert.throws(
      () => hub.setProject(name, { folder: '/work/x' }),
      (e) => e.refused && e.message.includes(`"${name}"`) && /cannot be called/.test(e.message),
      name,
    );
    assert.deepEqual(hub.projects(), [], name);
    hub.setProject('shop', { folder: '/work/shop' });
    hub.setRange('shop', 10000);
    assert.throws(
      () => hub.setApp('shop', name, { place: 0 }),
      (e) => e.refused && e.message.includes(`"${name}"`) && /cannot be called/.test(e.message),
      name,
    );
    assert.deepEqual(hub.projects()[0].apps, [], name);
    assert.throws(
      () => hub.claim('shop', '/work/wt', [name]),
      (e) => e.refused && e.message.includes(`"${name}"`),
      name,
    );
    assert.deepEqual(hub.claims(), [], name);
    assert.doesNotMatch(readFileSync(join(home, 'hub.yml'), 'utf8'), new RegExp(name));
  }
});
