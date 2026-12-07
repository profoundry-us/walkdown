/*
 * Claims: ports handed out of a project's pool to a worktree (ADR 0019 §3).
 * Each test names the rule it checks with an @rule: tag, where one fits.
 */
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { createHub } from '../lib/hub/index.js';
import { STANDARD_PORTS } from '../lib/hub/standard-ports.js';

const homes = [];
after(() => {
  for (const h of homes) rmSync(h, { recursive: true, force: true });
});

function fresh({ listening = [], gone = [] } = {}) {
  const home = mkdtempSync(join(tmpdir(), 'wd-hub-'));
  homes.push(home);
  const state = { listening, gone };
  const hub = createHub({
    home,
    probe: {
      listening: () => state.listening,
      folderExists: (p) => !state.gone.includes(p),
    },
  });
  return { home, hub, state };
}

const refusal = (fn, pattern) =>
  assert.throws(fn, (e) => {
    assert.equal(e.refused, true, `expected a refusal, got: ${e.stack}`);
    assert.match(e.message, pattern);
    return true;
  });

const listener = (port) => ({ port, program: 'node', pid: 100 + port, address: '*' });
const shop = (hub, first = 10000) => {
  hub.setProject('shop', { folder: '/work/shop' });
  hub.setRange('shop', first);
};

test('a claim needs a project with a range, and says what to do @rule:hub.ports.claimed-for-a-worktree', () => {
  const { hub } = fresh();
  refusal(() => hub.claim('shop', '/work/wt', ['web']), /no project called "shop"/);
  hub.setProject('shop', { folder: '/work/shop' });
  refusal(() => hub.claim('shop', '/work/wt', ['web']), /no port range yet/);
  hub.setRange('shop', 10000);
  refusal(() => hub.claim('shop', '', ['web']), /folder of the worktree/);
  refusal(() => hub.claim('shop', '/work/wt', []), /listing the apps/);
  refusal(() => hub.claim('shop', '/work/wt', 0), /1 to 100/);
  refusal(() => hub.claim('shop', '/work/wt', ['web', 'web']), /once/);
});

test('ports are named by app, or by position when a count is asked for @rule:hub.ports.claimed-for-a-worktree', () => {
  const { hub } = fresh();
  shop(hub);
  const named = hub.claim('shop', '/work/a', ['web', 'api']);
  assert.deepEqual(Object.keys(named.ports), ['web', 'api']);
  const counted = hub.claim('shop', '/work/b', 2);
  assert.deepEqual(Object.keys(counted.ports), ['0', '1']);
  const all = [...Object.values(named.ports), ...Object.values(counted.ports)];
  assert.equal(new Set(all).size, 4, 'no two holders share a port');
  assert.ok(all.every((p) => p >= 10000 && p <= 10099));
});

test('the same holder asking again gets the same ports, and only new names get new ones @rule:hub.ports.claimed-for-a-worktree', () => {
  const { hub, home } = fresh();
  shop(hub);
  const first = hub.claim('shop', '/work/wt', ['web', 'api']);
  const again = hub.claim('shop', '/work/wt', ['web', 'api']);
  assert.deepEqual(again, first);
  assert.deepEqual(hub.claim('shop', '/work/wt', ['api']).ports, { api: first.ports.api });

  const more = hub.claim('shop', '/work/wt', ['web', 'api', 'docs']);
  assert.equal(more.ports.web, first.ports.web);
  assert.equal(more.ports.api, first.ports.api);
  assert.ok(![first.ports.web, first.ports.api].includes(more.ports.docs));
  assert.equal(hub.claims().length, 1);

  // Stable across a new hub reading the same file: the record, not memory, remembers.
  const reopened = createHub({ home, probe: { listening: () => [], folderExists: () => true } });
  assert.deepEqual(reopened.claim('shop', '/work/wt', ['web', 'api', 'docs']), more);
});

test('a holder cannot take ports from two projects at once @rule:hub.ports.claimed-for-a-worktree', () => {
  const { hub } = fresh();
  shop(hub);
  hub.setProject('blog', { folder: '/work/blog' });
  hub.setRange('blog', 10200);
  hub.claim('shop', '/work/wt', 1);
  refusal(() => hub.claim('blog', '/work/wt', 1), /already holds ports from shop/);
});

test('a pool never gives out a standard port @rule:hub.ports.claimed-for-a-worktree @rule:hub.ports.standard-ports-left-alone', () => {
  const { hub } = fresh();
  shop(hub, 5400);
  const { ports } = hub.claim('shop', '/work/wt', 99);
  const standard = new Set(STANDARD_PORTS.map((s) => s.port));
  assert.ok(standard.has(5432));
  assert.ok(Object.values(ports).every((p) => !standard.has(p)));
  assert.equal(new Set(Object.values(ports)).size, 99 - 0);
});

test('a pool never gives out a port something is listening on now, or an app port @rule:hub.ports.claimed-for-a-worktree', () => {
  const { hub, state } = fresh();
  shop(hub);
  hub.setApp('shop', 'web', { place: 0 });
  hub.setApp('shop', 'api', { place: 1 });
  state.listening = [listener(10002), listener(10003)];
  const { ports } = hub.claim('shop', '/work/wt', 3);
  assert.deepEqual(Object.values(ports), [10004, 10005, 10006]);
});

test("a pool never gives out a port another project's app declares @rule:hub.ports.claimed-for-a-worktree", () => {
  const { hub } = fresh();
  shop(hub);
  hub.setProject('blog', { folder: '/work/blog' });
  hub.setApp('blog', 'admin', { port: 10000 });
  assert.equal(hub.claim('shop', '/work/wt', 1).ports['0'], 10001);
});

test('a pool that is used up refuses with a sentence saying why and what to do @rule:hub.ports.claimed-for-a-worktree', () => {
  const { hub } = fresh();
  shop(hub);
  for (const n of ['web', 'api', 'docs'])
    hub.setApp('shop', n, { place: ['web', 'api', 'docs'].indexOf(n) });
  hub.claim('shop', '/work/a', 97);
  refusal(() => hub.claim('shop', '/work/b', 1), /0 free ports and \/work\/b asked for 1 more/);
  // The failed ask took nothing, so a later release makes room.
  assert.equal(hub.claims().length, 1);
  hub.release('/work/a');
  assert.equal(Object.keys(hub.claim('shop', '/work/b', 1).ports).length, 1);

  // A partial request is all or nothing.
  const { hub: small } = fresh({
    listening: Array.from({ length: 98 }, (_, i) => listener(10000 + i)),
  });
  shop(small);
  refusal(() => small.claim('shop', '/work/c', 3), /2 free ports and \/work\/c asked for 3/);
  assert.deepEqual(small.claims(), []);
});

test('release gives a holder back its ports, and the ports can be taken again @rule:hub.ports.claimed-for-a-worktree', () => {
  const { hub } = fresh();
  shop(hub);
  const a = hub.claim('shop', '/work/a', 2);
  const released = hub.release('/work/a');
  assert.deepEqual(released, { holder: '/work/a', project: 'shop', ports: a.ports });
  assert.equal(hub.release('/work/a'), null);
  assert.deepEqual(hub.claims(), []);
  assert.deepEqual(hub.claim('shop', '/work/b', 2).ports, a.ports);
});

test('prune gives back only the claims whose folder is gone @rule:hub.ports.claimed-for-a-worktree', () => {
  const { hub, state } = fresh();
  shop(hub);
  hub.claim('shop', '/work/alive', 1);
  const dead = hub.claim('shop', '/work/dead', 2);
  state.gone = ['/work/dead'];
  const pruned = hub.prune();
  assert.deepEqual(pruned, [{ holder: '/work/dead', project: 'shop', ports: dead.ports }]);
  assert.deepEqual(
    hub.claims().map((c) => c.holder),
    ['/work/alive'],
  );
  assert.deepEqual(hub.prune(), []);
});

test('a claim lists the ports it passed over because a program is using them @rule:hub.ports.claimed-for-a-worktree', () => {
  const { hub, state } = fresh();
  shop(hub, 6100);
  hub.setApp('shop', 'web', { place: 0 });
  hub.setApp('shop', 'api', { place: 1 });
  hub.claim('shop', '/work/shop-search', 1);
  state.listening = [listener(6103), { port: 6107, program: null, pid: null, address: '*' }];

  const result = hub.claim('shop', '/work/shop-login', ['web', 'api']);
  assert.deepEqual(result.ports, { web: 6104, api: 6105 });
  assert.deepEqual(
    result.passedOver.map((p) => [p.port, p.usedBy]),
    [[6103, 'node']],
    'only ports below the last one given, and none held by an app or a worktree',
  );

  // Asking again gives the same two ports and passes over nothing.
  const again = hub.claim('shop', '/work/shop-login', ['web', 'api']);
  assert.deepEqual(again, { ports: { web: 6104, api: 6105 }, passedOver: [] });

  // A port the system will not name reads as an unknown program.
  const more = hub.claim('shop', '/work/shop-docs', 3);
  assert.deepEqual(
    more.passedOver.map((p) => [p.port, p.usedBy]),
    [
      [6103, 'node'],
      [6107, 'unknown program'],
    ],
  );
});

test('a claim with no app named gives one port for each app at a place in the range @rule:hub.ports.claimed-for-a-worktree', () => {
  const { hub } = fresh();
  shop(hub, 6100);
  hub.setApp('shop', 'web', { place: 0 });
  hub.setApp('shop', 'api', { place: 1 });
  hub.setApp('shop', 'db', { port: 5432 });
  const result = hub.claim('shop', '/work/shop-login');
  assert.deepEqual(Object.keys(result.ports), ['web', 'api'], 'db has a port of its own');
  assert.deepEqual(result.ports, { web: 6102, api: 6103 });

  const { hub: bare } = fresh();
  shop(bare);
  refusal(() => bare.claim('shop', '/work/wt'), /no app at a place in its range/);
});

test("a claim of a folder that is not there yet is still its asker's, and a gone one is dropped by the next write @rule:hub.ports.claimed-for-a-worktree", () => {
  const { hub, state } = fresh({ gone: ['/work/new'] });
  shop(hub, 6100);
  const first = hub.claim('shop', '/work/new', ['web']);
  assert.deepEqual(
    hub.claim('shop', '/work/new', ['web']).ports,
    first.ports,
    'the same ports again',
  );
  hub.claim('shop', '/work/old', ['web']);
  state.gone = ['/work/old', '/work/new'];
  assert.deepEqual(hub.claims(), []);
  hub.claim('shop', '/work/other', ['web']);
  assert.deepEqual(
    hub.claims().map((c) => c.holder),
    ['/work/other'],
  );
});
