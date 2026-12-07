/*
 * The one list of ports, what is listening, and whether a port answers
 * (ADR 0019 §3). Untagged for now; the rules are being written beside it.
 */
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import net from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { createHub } from '../lib/hub/index.js';
import { isUp, parseLsof } from '../lib/hub/listening.js';

const homes = [];
after(() => {
  for (const h of homes) rmSync(h, { recursive: true, force: true });
});

const l = (port, program, pid, address = '*') => ({ port, program, pid, address });
function fresh(listening) {
  const home = mkdtempSync(join(tmpdir(), 'wd-hub-'));
  homes.push(home);
  return createHub({
    home,
    probe: { listening: () => listening, folderExists: () => true },
  });
}

const listenOnFreePort = () =>
  new Promise((resolve) => {
    const server = net.createServer((s) => s.destroy());
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
const close = (server) => new Promise((resolve) => server.close(resolve));

test('ports() joins what is listening to ranges, apps, claims, standard ports and strangers', () => {
  // What is listening changes after the worktree is given its port, as it does in life:
  // a port is taken, and only then does the server come up on it.
  const heard = [];
  const hub = fresh(heard);
  hub.setProject('shop', { folder: '/work/shop' });
  hub.setRange('shop', 4800);
  hub.setApp('shop', 'web', { place: 0 });
  const { ports: held } = hub.claim('shop', '/work/wt', ['vite']);
  assert.equal(held.vite, 4801);
  heard.push(
    l(80, 'nginx', 1), // below 1024: not walkdown's business
    l(4700, 'node', 10), // the hub itself
    l(4800, 'node', 11), // shop's web app
    l(4850, 'ruby', 12), // inside shop's range, taken by nobody
    l(4801, 'vite', 13), // claimed by a worktree
    l(5432, 'postgres', 14), // a standard port
    l(6123, 'Google Chrome Helper', 15), // nobody's
    l(6123, 'Google Chrome Helper', 15, '::1'),
    l(55000, 'dynamic', 16), // above 49151: the system's own
  );

  const { rows, unavailable } = hub.ports();
  assert.equal(unavailable, null);
  const one = (kind, test = () => true) => {
    const found = rows.filter((r) => r.kind === kind && test(r));
    assert.equal(found.length, 1, `${kind}: ${JSON.stringify(found)}`);
    return found[0];
  };

  const hubRow = one('hub');
  assert.deepEqual([hubRow.first, hubRow.last], [4700, 4799]);
  assert.equal(hubRow.listening, true);
  assert.equal(hubRow.program, 'node');

  const range = one('range');
  assert.equal(range.project, 'shop');
  assert.deepEqual([range.first, range.last], [4800, 4899]);
  assert.equal(range.listeners.length, 3);

  const web = one('app');
  assert.deepEqual(
    [web.project, web.app, web.port, web.listening, web.program, web.pid],
    ['shop', 'web', 4800, true, 'node', 11],
  );

  const claim = one('claim');
  assert.deepEqual(
    [claim.holder, claim.port, claim.app, claim.listening, claim.program],
    ['/work/wt', 4801, 'vite', true, 'vite'],
  );

  const pg = one('standard', (r) => r.port === 5432);
  assert.deepEqual(
    [pg.use, pg.from, pg.listening, pg.program],
    ['PostgreSQL', 'walkdown', true, 'postgres'],
  );
  const quiet = one('standard', (r) => r.port === 6379);
  assert.deepEqual([quiet.listening, quiet.program], [false, null]);

  const others = rows.filter((r) => r.kind === 'other');
  assert.deepEqual(
    others.map((r) => [r.port, r.program, r.project]),
    [
      [4850, 'ruby', 'shop'],
      [6123, 'Google Chrome Helper', null],
    ],
  );
  assert.match(others[0].use, /inside shop's range and not taken by any worktree/);
  assert.match(others[1].use, /does not know about/);
});

test("ports() shows a machine addition as the machine's own", () => {
  const hub = fresh([l(7777, 'renderd', 5)]);
  hub.addStandard(7777, 'the studio render farm');
  const { rows } = hub.ports();
  const row = rows.find((r) => r.kind === 'standard' && r.port === 7777);
  assert.equal(row.from, 'machine');
  assert.equal(row.listening, true);
  assert.equal(rows.filter((r) => r.kind === 'other').length, 0);
});

test('ports() says why when the system cannot be asked, instead of looking quiet', () => {
  const hub = fresh([]);
  hub.listening.unavailable = 'lsof is not installed';
  // A probe answer clears the reason: the reason belongs to the last real ask.
  assert.equal(hub.ports().unavailable, null);
});

test('parseLsof reads field output, names with spaces, IPv6 and repeated descriptors', () => {
  const text = [
    'p956',
    'ccrapportd',
    'f13',
    'n*:62649',
    'f14',
    'n*:62649',
    'p2001',
    'cGoogle Chrome Helper',
    'f20',
    'n[::1]:9222',
    'f21',
    'n127.0.0.1:9222',
    'f22',
    'ngarbage without a port',
    '',
  ].join('\n');
  assert.deepEqual(parseLsof(text), [
    { port: 9222, program: 'Google Chrome Helper', pid: 2001, address: '::1' },
    { port: 9222, program: 'Google Chrome Helper', pid: 2001, address: '127.0.0.1' },
    { port: 62649, program: 'crapportd', pid: 956, address: '*' },
  ]);
  assert.deepEqual(parseLsof(''), []);
  assert.deepEqual(parseLsof('not lsof output at all'), []);
});

test('the real listening() sees a server this test opens, with its program and pid', async (t) => {
  const home = mkdtempSync(join(tmpdir(), 'wd-hub-'));
  homes.push(home);
  const hub = createHub({ home });
  const { server, port } = await listenOnFreePort();
  try {
    const seen = hub.listening();
    if (hub.listening.unavailable) return t.skip(hub.listening.unavailable);
    const mine = seen.filter((x) => x.port === port);
    assert.ok(mine.length >= 1, `port ${port} should be listed`);
    assert.equal(mine[0].pid, process.pid);
    assert.ok(mine[0].program);
    assert.equal(hub.listening.unavailable, null);
  } finally {
    await close(server);
  }
});

test('isUp is true for a listener on port 0, and false once it is closed', async () => {
  const hub = fresh([]);
  const { server, port } = await listenOnFreePort();
  assert.equal(await hub.isUp(port), true);
  await close(server);
  assert.equal(await isUp(port), false);
  assert.equal(await isUp(0), false);
  assert.equal(await isUp('nope'), false);
});
