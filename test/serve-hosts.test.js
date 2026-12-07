/*
 * A blueprint's own host name (ADR 0019 §2): `<id>.walkdown.localhost:<port>`
 * names the blueprint a request is for, the way `?bp=<id>` does, for the pages
 * a browser loads inside a frame and cannot add a query to. And a `local`
 * target `served_by: walkdown` is that host on whichever server answers.
 *
 * Not tagged with rule ids: these are the server's surface, not a rule's.
 *
 * Requests go to 127.0.0.1 with the Host header set by hand, so nothing here
 * depends on how this machine resolves `*.localhost`. The last test listens
 * the way `walkdown serve` does and asks both loopback addresses.
 */

import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import { createServer as createNetServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { loadBlueprint } from '../lib/blueprint.js';
import { hostLabel, hostOrigin, targetAddress } from '../lib/blueprint-host.js';
import { lint } from '../lib/lint.js';
import { createWalkdownServer, startServe } from '../lib/serve.js';
import { register, suiteHome } from '../tools/test-home.mjs';

const root = mkdtempSync(join(tmpdir(), 'walkdown-serve-hosts-'));
const MAIN = join(root, 'main');
const OTHER = join(root, 'other');
let mainId;
let otherId;
let server;
let port;

/* A blueprint home with one screen, whose prototype page says whose it is. */
const fixture = (dir, name, local) => {
  mkdirSync(join(dir, 'features'), { recursive: true });
  mkdirSync(join(dir, 'proto'), { recursive: true });
  writeFileSync(
    join(dir, 'spec.yml'),
    [
      `blueprint: ${name}`,
      'prototype: { root: proto/ }',
      'runner:',
      '  targets:',
      '    local:',
      ...local.map((l) => `      ${l}`),
    ].join('\n'),
  );
  writeFileSync(
    join(dir, 'storyboard.yml'),
    'screens:\n  - id: home\n    prototype: /home.html\n    app: { path: /home }\n',
  );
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
  writeFileSync(join(dir, 'proto', 'home.html'), `<h1>${name}</h1>`);
};

/* A GET to 127.0.0.1 carrying whatever Host it is given. */
const get = (path, host, { address = '127.0.0.1', at = port } = {}) =>
  new Promise((resolvePromise, reject) => {
    const req = request(
      // No pooled socket: a socket kept alive from before a close would read
      // as the server answering after it.
      { host: address, port: at, path, agent: false, headers: { host: host ?? `localhost:${at}` } },
      (res) => {
        let body = '';
        res.on('data', (c) => {
          body += c;
        });
        res.on('end', () => resolvePromise({ status: res.statusCode, body }));
      },
    );
    req.on('error', reject);
    req.end();
  });
const json = async (path, host, opts) => {
  const r = await get(path, host, opts);
  return { status: r.status, data: JSON.parse(r.body) };
};
const on = (id) => `${id}.walkdown.localhost:${port}`;
/* The same GET, saying what it accepts, as a browser's address bar does. */
const fetchAs = (path, host, accept) =>
  new Promise((resolvePromise, reject) => {
    const req = request(
      { host: '127.0.0.1', port, path, agent: false, headers: { host, accept } },
      (res) => {
        let text = '';
        res.on('data', (c) => {
          text += c;
        });
        res.on('end', () =>
          resolvePromise({
            status: res.statusCode,
            type: String(res.headers['content-type'] ?? ''),
            text,
          }),
        );
      },
    );
    req.on('error', reject);
    req.end();
  });

before(async () => {
  process.env.WALKDOWN_HOME = suiteHome('serve-hosts');
  fixture(MAIN, 'main-fixture', ['base_url: http://localhost:4799', 'served_by: walkdown']);
  fixture(OTHER, 'other-fixture', ['base_url: http://localhost:4798']);
  mainId = register({ id: 'main', project: MAIN, homeDir: MAIN });
  otherId = register({ id: 'other', project: OTHER, homeDir: OTHER });
  // The default is the OTHER one: a host name has to win over it.
  server = createWalkdownServer(OTHER, { cwd: root });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  port = server.address().port;
});
after(() => {
  server.closeAllConnections();
  server.close();
  rmSync(root, { recursive: true, force: true });
});

test('a host label is the first label before .walkdown.localhost, and nothing else is one @rule:hub.hosts.a-name-per-blueprint', () => {
  assert.equal(hostLabel('0001-fx-main.walkdown.localhost:4700'), '0001-fx-main');
  assert.equal(hostLabel('0001-FX-Main.Walkdown.Localhost.'), '0001-fx-main');
  assert.equal(hostLabel('localhost:4700'), null);
  assert.equal(hostLabel('127.0.0.1:4700'), null);
  assert.equal(hostLabel('[::1]:4700'), null);
  assert.equal(hostLabel('walkdown.localhost:4700'), null);
  assert.equal(hostLabel(undefined), null);
});

test('a server with a default still answers plain localhost from it @rule:hub.hosts.a-name-per-blueprint', async () => {
  const { status, data } = await json('/api/blueprint');
  assert.equal(status, 200);
  assert.equal(data.blueprint, 'other-fixture');
  const page = await get('/prototype/home.html', `127.0.0.1:${port}`);
  assert.equal(page.body, '<h1>other-fixture</h1>');
});

test('the host names the blueprint for an API call @rule:hub.hosts.a-name-per-blueprint', async () => {
  const { status, data } = await json('/api/blueprint', on(mainId));
  assert.equal(status, 200);
  assert.equal(data.blueprint, 'main-fixture');
  assert.equal(data.blueprints.find((b) => b.current)?.id, mainId);
});

test('the host names the blueprint for a framed surface @rule:hub.hosts.a-name-per-blueprint', async () => {
  const page = await get('/prototype/home.html', on(mainId));
  assert.equal(page.status, 200);
  assert.equal(page.body, '<h1>main-fixture</h1>');
});

test("the host names the blueprint for walkdown's own page @rule:hub.hosts.a-name-per-blueprint", async () => {
  const named = await get('/', on(mainId));
  assert.equal(named.status, 200);
  assert.match(named.body, new RegExp(`const named = "${mainId}"`));
  // Plain localhost is the page as it always was: nothing baked in.
  const plain = await get('/');
  assert.match(plain.body, /const named = '__HOST_BP__'/);
});

test('a name works where an id does, in any case @rule:hub.hosts.a-name-per-blueprint', async () => {
  const { data } = await json('/api/blueprint', `main.walkdown.localhost:${port}`);
  assert.equal(data.blueprint, 'main-fixture');
  const upper = await json('/api/blueprint', on(mainId.toUpperCase()));
  assert.equal(upper.data.blueprint, 'main-fixture');
});

test('an unknown name is a 404 that lists the registered ids @rule:hub.hosts.a-name-per-blueprint', async () => {
  for (const path of ['/api/blueprint', '/prototype/home.html', '/']) {
    const { status, data } = await json(path, `nobody.walkdown.localhost:${port}`);
    assert.equal(status, 404, path);
    assert.match(data.error, /nobody\.walkdown\.localhost/);
    assert.ok(data.error.includes(mainId) && data.error.includes(otherId), data.error);
    assert.deepEqual([...data.registered].sort(), [mainId, otherId].sort());
  }
});

test('a browser at an unknown name gets a page that says so and links to each registered blueprint @rule:hub.hosts.a-name-per-blueprint', async () => {
  const host = `nobody.walkdown.localhost:${port}`;
  for (const path of ['/', '/prototype/home.html']) {
    const res = await fetchAs(path, host, 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8');
    assert.equal(res.status, 404, path);
    assert.match(res.type, /^text\/html/);
    assert.match(
      res.text,
      /nobody\.walkdown\.localhost:\d+ names no blueprint registered on this machine\./,
    );
    for (const id of [mainId, otherId]) {
      assert.ok(
        res.text.includes(
          `<a href="http://${id.toLowerCase()}.walkdown.localhost:${port}/">${id}</a>`,
        ),
        `${path} links to ${id}`,
      );
    }
  }
  // The panel's own calls, and anything that did not ask for a page, keep the JSON.
  const api = await fetchAs('/api/blueprint', host, 'text/html');
  assert.match(api.type, /^application\/json/);
  const plain = await fetchAs('/', host, '*/*');
  assert.match(plain.type, /^application\/json/);
});

test('?bp= still works, and wins over the host @rule:hub.hosts.a-name-per-blueprint', async () => {
  const plain = await json(`/api/blueprint?bp=${mainId}`);
  assert.equal(plain.data.blueprint, 'main-fixture');
  const both = await json(`/api/blueprint?bp=${otherId}`, on(mainId));
  assert.equal(both.data.blueprint, 'other-fixture');
  const unknown = await json('/api/blueprint?bp=nobody', on(mainId));
  assert.equal(unknown.status, 404);
});

test('served_by: walkdown is this blueprint on the port that answered @rule:hub.hosts.served-by-walkdown', async () => {
  const expected = `http://${mainId}.walkdown.localhost:${port}`;
  for (const [path, host] of [
    ['/api/blueprint', on(mainId)],
    [`/api/blueprint?bp=${mainId}`, undefined],
  ]) {
    const { data } = await json(path, host);
    assert.equal(data.appBase, expected, `${path} on ${host ?? 'localhost'}`);
    assert.deepEqual(data.appTargets, [{ name: 'local', base: expected }]);
  }
  // A target that says nothing about who serves it is still its base_url.
  const other = await json('/api/blueprint');
  assert.equal(other.data.appBase, 'http://localhost:4798');
  // The recorded identity is untouched.
  assert.equal(
    loadBlueprint(MAIN, { cwd: root }).config.runner.targets.local.base_url,
    'http://localhost:4799',
  );
  // With no server in hand there is no port, and the base_url is what it meant.
  assert.equal(
    targetAddress({ base_url: 'http://localhost:4799', served_by: 'walkdown' }),
    'http://localhost:4799',
  );
  assert.equal(hostOrigin('0001-FX-Main', 4810), 'http://0001-fx-main.walkdown.localhost:4810');
});

test("an address on a blueprint's own host is that blueprint's page @rule:hub.hosts.a-name-per-blueprint", async () => {
  const asked = encodeURIComponent(`http://${mainId}.walkdown.localhost:${port}/home`);
  const { data } = await json(`/api/whose?url=${asked}`);
  assert.equal(data.matches.length, 1);
  assert.equal(data.matches[0].id, mainId);
  assert.equal(data.matches[0].screen, 'home');
});

test('lint refuses a served_by it does not know, and one off the local target @rule:hub.hosts.served-by-walkdown', () => {
  const dir = join(root, 'linted');
  fixture(dir, 'linted', ['base_url: http://localhost:4797', 'served_by: nginx']);
  register({ id: 'linted', project: dir, homeDir: dir });
  const errs = (bp) =>
    lint(bp, { checks: false })
      .findings.filter((f) => f.level === 'error' && String(f.subject).includes('served_by'))
      .map((f) => f.message);
  const bad = errs(loadBlueprint(dir, { cwd: root }));
  assert.equal(bad.length, 1);
  assert.match(bad[0], /walkdown/);
  writeFileSync(
    join(dir, 'spec.yml'),
    [
      'blueprint: linted',
      'prototype: { root: proto/ }',
      'runner:',
      '  targets:',
      '    local: { base_url: http://localhost:4797, served_by: walkdown }',
      '    staging: { base_url: https://staging.example.test, served_by: walkdown }',
    ].join('\n'),
  );
  const off = errs(loadBlueprint(dir, { cwd: root }));
  assert.equal(off.length, 1);
  assert.match(off[0], /local/);
});

/* Whether this machine has an IPv6 loopback to listen on at all. */
const hasV6 = () =>
  new Promise((r) => {
    const probe = createNetServer();
    probe.once('error', () => r(false));
    probe.listen(0, '::1', () => probe.close(() => r(true)));
  });

test('walkdown serve answers on both loopback addresses, and closing it closes both @rule:hub.hosts.a-name-per-blueprint', async (t) => {
  if (!(await hasV6())) return t.skip('no IPv6 loopback on this machine');
  const { server: served, port: at } = await startServe(OTHER, { port: 0, cwd: root });
  try {
    for (const address of ['127.0.0.1', '::1']) {
      const { status, data } = await json('/api/blueprint', `${mainId}.walkdown.localhost:${at}`, {
        address,
        at,
      });
      assert.equal(status, 200, address);
      assert.equal(data.blueprint, 'main-fixture', address);
      assert.equal(data.appBase, `http://${mainId}.walkdown.localhost:${at}`, address);
    }
  } finally {
    served.closeAllConnections();
    await new Promise((r) => served.close(r));
  }
  for (const address of ['127.0.0.1', '::1'])
    await assert.rejects(get('/api/blueprint', undefined, { address, at }), /ECONNREFUSED/);
});
