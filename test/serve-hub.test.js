/*
 * The machine hub mounted on a real `walkdown serve` (ADR 0019 §§5, 7): the
 * routes answer before any blueprint is chosen, the hub's page lives on a host
 * no blueprint is ever served on, and the trust built from the registry tells
 * the hub's page from a page under review and from everything else.
 *
 * A temporary WALKDOWN_HOME, a port the system picks, and requests to
 * 127.0.0.1 with Host and Origin set by hand. The one real start runs a tiny
 * Node server on another system-picked port, through the person's login
 * shell as the hub does, with SHELL pinned to /bin/sh so the test does not
 * depend on whoever runs it. `after` kills anything a run record or the
 * server's pid file names, passed or not.
 *
 * hub.yml is written here by hand rather than through setApp, because a port
 * the system picks lies above 49151, where setApp rightly refuses an app.
 */
import assert from 'node:assert/strict';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createServer, request } from 'node:http';
import { createServer as createNetServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { askHub, machineHub } from '../lib/machine-hub.js';
import { startServe } from '../lib/serve.js';
import { register, suiteHome } from '../tools/test-home.mjs';
import { stringify } from '../vendor/yaml.js';

const RULE = '@rule:hub.running.only-trusted-askers';
const root = mkdtempSync(join(tmpdir(), 'walkdown-serve-hub-'));
const SHOP = join(root, 'shop');
let shopId;
let hubNamedId;
let served;
let port;
let appPort;
const others = [];

const SERVER = `
import { createServer } from 'node:http';
import { writeFileSync } from 'node:fs';
writeFileSync('server.pid', String(process.pid));
createServer((req, res) => res.end('ok')).listen(Number(process.argv[2]), '127.0.0.1');
process.on('SIGTERM', () => process.exit(0));
`;

/* A blueprint home with one screen, whose local target is an app on this machine. */
const fixture = (dir, name, baseUrl) => {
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
      `      base_url: ${baseUrl}`,
      '    staging:',
      '      base_url: https://staging.example.com',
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

/** A port the system says is free, closed again so a child can take it. */
const freePort = () =>
  new Promise((resolve, reject) => {
    const s = createNetServer();
    s.once('error', reject);
    s.listen(0, '127.0.0.1', () => {
      const { port: p } = /** @type {any} */ (s.address());
      s.close(() => resolve(p));
    });
  });

const quote = (s) => `'${s.replace(/'/g, "'\\''")}'`;

/**
 * @param {string} method @param {string} path
 * @param {{ host?: string, origin?: string, body?: any }} [o]
 */
const ask = (method, path, o = {}) =>
  new Promise((resolve, reject) => {
    const headers = { host: o.host ?? `localhost:${port}` };
    if (o.origin) headers.origin = o.origin;
    const payload = method === 'POST' ? JSON.stringify(o.body ?? {}) : null;
    if (payload !== null) headers['content-type'] = 'application/json';
    const req = request({ host: '127.0.0.1', port, path, method, headers, agent: false }, (res) => {
      let text = '';
      res.on('data', (c) => {
        text += c;
      });
      res.on('end', () => {
        let body = text;
        try {
          body = JSON.parse(text);
        } catch {}
        resolve({ status: res.statusCode, headers: res.headers, body });
      });
    });
    req.on('error', reject);
    req.end(payload ?? undefined);
  });

const hubHost = () => `hub.walkdown.localhost:${port}`;

before(async () => {
  process.env.WALKDOWN_HOME = suiteHome('serve-hub');
  // The hub runs a command through the person's login shell; pin which one.
  process.env.SHELL = '/bin/sh';
  mkdirSync(SHOP);
  writeFileSync(join(SHOP, 'server.mjs'), SERVER);
  const BP = join(root, 'bp-shop');
  const NAMED_HUB = join(root, 'bp-hub');
  fixture(BP, 'shop-fixture', 'http://localhost:6123');
  fixture(NAMED_HUB, 'hub-fixture', 'http://localhost:6124');
  shopId = register({ id: 'shop', project: BP, homeDir: BP, label: 'shop' });
  // A blueprint whose name is `hub`: it must never be reached at the hub's host.
  hubNamedId = register({ id: 'hub', project: NAMED_HUB, homeDir: NAMED_HUB });

  appPort = await freePort();
  writeFileSync(
    join(process.env.WALKDOWN_HOME, 'hub.yml'),
    stringify({
      projects: {
        shop: {
          folder: SHOP,
          apps: { web: { port: appPort } },
          commands: { start: `${quote(process.execPath)} server.mjs ${appPort}` },
        },
        blog: { folder: SHOP, commands: { start: 'exit 0' } },
      },
      standard_ports: [],
      claims: [],
    }),
  );
  machineHub().confirm('shop');

  // No default blueprint: the hub must answer without one.
  served = await startServe(null, { port: 0, cwd: root });
  port = served.port;
});

after(() => {
  served?.server.closeAllConnections();
  served?.server.close();
  for (const s of others) s.close();
  const runs = join(process.env.WALKDOWN_HOME, 'hub', 'run');
  if (existsSync(runs)) {
    for (const f of readdirSync(runs)) {
      try {
        const { pid } = JSON.parse(readFileSync(join(runs, f), 'utf8'));
        if (Number.isInteger(pid) && pid > 1) process.kill(-pid, 'SIGKILL');
      } catch {}
    }
  }
  const pidFile = join(SHOP, 'server.pid');
  if (existsSync(pidFile)) {
    try {
      process.kill(Number(readFileSync(pidFile, 'utf8')), 'SIGKILL');
    } catch {}
  }
  rmSync(root, { recursive: true, force: true });
});

test('the hub answers on a server with no default blueprint, on every loopback name', async () => {
  for (const host of [
    `localhost:${port}`,
    `127.0.0.1:${port}`,
    `${shopId}.walkdown.localhost:${port}`,
  ]) {
    const r = await ask('GET', '/hub/api/ports', { host });
    assert.equal(r.status, 200, host);
    assert.ok(Array.isArray(r.body.rows));
  }
  const projects = await ask('GET', '/hub/api/projects');
  assert.deepEqual(
    projects.body.projects.map((p) => [p.name, p.commands.confirmed]),
    [
      ['shop', true],
      ['blog', false],
    ],
  );
  // And what was there before is as it was: no blueprint named, none to default to.
  assert.equal((await ask('GET', '/api/threads')).status, 404);
});

test(`/hub/ is sent to the hub's own host, where no blueprint is ever served ${RULE}`, async () => {
  for (const host of [`localhost:${port}`, `${shopId}.walkdown.localhost:${port}`]) {
    const r = await ask('GET', '/hub/', { host });
    assert.equal(r.status, 302, host);
    assert.equal(r.headers.location, `http://${hubHost()}/hub/`);
  }
  const page = await ask('GET', '/hub/', { host: hubHost() });
  assert.equal(page.status, 200);
  assert.match(page.body, /machine hub/);
  assert.equal(page.headers['x-frame-options'], 'DENY');

  // The blueprint's own host serves its design; the hub's host serves none of it,
  // not even for the blueprint whose name is hub.
  const onItsHost = await ask('GET', '/prototype/home.html', {
    host: `${shopId}.walkdown.localhost:${port}`,
  });
  assert.equal(onItsHost.status, 200);
  for (const path of [
    '/',
    `/?bp=${shopId}`,
    '/prototype/home.html',
    `/prototype/home.html?bp=${hubNamedId}`,
    '/api/blueprint',
    '/panel.js',
  ]) {
    const r = await ask('GET', path, { host: hubHost() });
    assert.equal(r.status, 404, path);
    assert.doesNotMatch(String(r.body.error ?? r.body), /fixture/);
  }
  // In any spelling a browser or a hand could give the hub's name.
  for (const host of ['HUB.Walkdown.Localhost.', 'hub.walkdown.localhost:99999']) {
    const r = await ask('GET', '/prototype/home.html', { host });
    assert.equal(r.status, 404, host);
    assert.equal(r.headers['x-walkdown-hub'], '1', host);
  }
});

test(`the registry says who asks: the hub's page confirms, pages under review start, others are refused ${RULE}`, async () => {
  const hubPage = `http://${hubHost()}`;
  const blogShown = () => {
    const {
      start,
      stop,
      in: folder,
    } = machineHub()
      .projects()
      .find((p) => p.name === 'blog').commands;
    return { start, stop, in: folder };
  };
  // The server's own origin and an extension are pages of every project; a
  // blueprint's host and its target's address are pages of its project only.
  const everyProject = [`http://localhost:${port}`, `chrome-extension://${'a'.repeat(32)}`];
  const shopPages = [
    `http://${shopId}.walkdown.localhost:${port}`,
    `http://shop.walkdown.localhost:${port}`,
    'http://localhost:6123',
  ];
  // The blueprint named hub is the only one of its project, bp-hub, which the hub keeps nothing for.
  const otherProject = [`http://${hubNamedId}.walkdown.localhost:${port}`, 'http://localhost:6124'];
  for (const origin of [...everyProject, ...shopPages, ...otherProject]) {
    const confirm = await ask('POST', '/hub/api/projects/blog/confirm', {
      origin,
      body: { shown: blogShown() },
    });
    assert.equal(confirm.status, 403, origin);
    const start = await ask('POST', '/hub/api/projects/blog/start', { origin });
    if (everyProject.includes(origin)) {
      // Past the door: an unconfirmed command waits, rather than a refusal of who asked.
      assert.equal(start.status, 409, origin);
      assert.equal(start.body.unconfirmed, true, origin);
    } else {
      assert.equal(start.status, 403, origin);
      assert.match(start.body.error, /not of blog, so it may not start blog/, origin);
    }
    // Every one of them reads the lists.
    assert.equal((await ask('GET', '/hub/api/projects', { origin })).status, 200, origin);
  }
  for (const origin of shopPages) {
    const output = await ask('GET', '/hub/api/projects/shop/output', { origin });
    assert.equal(output.status, 200, origin);
  }
  for (const origin of otherProject) {
    const output = await ask('GET', '/hub/api/projects/shop/output', { origin });
    assert.equal(output.status, 403, origin);
    assert.match(
      output.body.error,
      /is a page of bp-hub, not of shop, so it may not read shop's output/,
      origin,
    );
  }
  for (const origin of [
    'http://evil.example',
    'https://staging.example.com',
    'http://localhost:6124.evil.example',
    `http://hub.walkdown.localhost:${port + 1}`,
    'http://localhost:6125',
  ]) {
    const start = await ask('POST', '/hub/api/projects/blog/start', { origin });
    assert.equal(start.status, 403, origin);
  }
  assert.equal(machineHub().projects()[1].commands.confirmed, false);

  const confirmed = await ask('POST', '/hub/api/projects/blog/confirm', {
    host: hubHost(),
    origin: hubPage,
    body: { shown: blogShown() },
  });
  assert.equal(confirmed.status, 200);
  assert.equal(machineHub().projects()[1].commands.confirmed, true);
});

test(`the command line starts and stops a project through a running hub, with its token ${RULE}`, async () => {
  const pidFile = join(SHOP, 'server.pid');
  const started = await askHub('/hub/api/projects/shop/start', { method: 'POST', body: {}, port });
  assert.equal(started?.status, 200, JSON.stringify(started?.body));
  assert.equal(started.body.up, true);
  assert.deepEqual(
    started.body.apps.map(({ name, port, up }) => ({ name, port, up })),
    [{ name: 'web', port: appPort, up: true }],
  );

  const status = await askHub('/hub/api/projects/shop', { port });
  assert.equal(status.body.project.status.startedHere, true);

  for (let i = 0; i < 40 && !existsSync(pidFile); i++) await sleep(25);
  const pid = Number(readFileSync(pidFile, 'utf8'));
  const stopped = await askHub('/hub/api/projects/shop/stop', { method: 'POST', body: {}, port });
  assert.equal(stopped?.status, 200, JSON.stringify(stopped?.body));
  assert.equal(stopped.body.stopped, true);
  let gone = false;
  for (let i = 0; i < 40 && !gone; i++) {
    try {
      process.kill(pid, 0);
      await sleep(50);
    } catch {
      gone = true;
    }
  }
  assert.equal(gone, true, `the app's process ${pid} is still running`);

  // Without the token, the same start is refused.
  const bare = await ask('POST', '/hub/api/projects/shop/start');
  assert.equal(bare.status, 403);
});

test('a server says which blueprint it prefers: a hub none, a serve given one its id @rule:hub.hosts.prefers-no-blueprint', async () => {
  const hub = await ask('GET', '/hub/api/hub');
  assert.equal(hub.status, 200);
  assert.deepEqual(hub.body, { port, prefers: null });

  const given = await startServe(join(root, 'bp-shop'), { port: 0, cwd: root });
  others.push(given.server);
  const viaAskHub = await askHub('/hub/api/hub', { port: given.port });
  assert.deepEqual(viaAskHub.body, { port: given.port, prefers: shopId });
});

test('a refused stop carries what it offers, and a project view says each app in words @rule:hub.running.stops-only-its-own', async () => {
  // blog has a start command, no stop command, and nothing walkdown started.
  machineHub().confirm('blog');
  const refused = await askHub('/hub/api/projects/blog/stop', { method: 'POST', body: {}, port });
  assert.equal(refused.status, 409);
  assert.equal(refused.body.notStarted, true);
  assert.match(refused.body.offer.set, /walkdown hub command set --project blog --stop/);
  assert.match(refused.body.offer.confirm, /walkdown hub confirm --project blog/);

  const shop = await askHub('/hub/api/projects/shop', { port });
  for (const app of shop.body.project.apps)
    assert.equal(app.state, app.up ? 'up' : 'not answering');
});

test('askHub answers null where no hub listens, so the command line can do the work itself', async () => {
  assert.equal(await askHub('/hub/api/ports', { port: await freePort() }), null);
  const notAHub = createServer((req, res) => {
    res.writeHead(404);
    res.end('{}');
  });
  others.push(notAHub);
  await new Promise((r) => notAHub.listen(0, '127.0.0.1', () => r(undefined)));
  const at = /** @type {any} */ (notAHub.address()).port;
  assert.equal(await askHub('/hub/api/ports', { port: at }), null);
});

/** A server on a port the system picks that writes down every request's path and headers. */
async function recorder(answer) {
  const seen = [];
  const server = createServer((req, res) => {
    seen.push({ method: req.method, path: req.url, headers: { ...req.headers } });
    answer(req, res);
  });
  others.push(server);
  await new Promise((r) => server.listen(0, '127.0.0.1', () => r(undefined)));
  return { seen, port: /** @type {any} */ (server.address()).port };
}

test(`the command line sends its token only to a server that has said it is a hub ${RULE}`, async () => {
  // Not a hub: whatever holds the port never sees the token, and askHub answers as if none were there.
  for (const answer of [
    (req, res) => {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end('{}');
    },
    (req, res) => {
      res.writeHead(404);
      res.end('no');
    },
  ]) {
    const stranger = await recorder(answer);
    assert.equal(
      await askHub('/hub/api/projects/shop/start', {
        method: 'POST',
        body: {},
        port: stranger.port,
      }),
      null,
    );
    assert.equal(await askHub('/hub/api/hub', { port: stranger.port }), null);
    assert.ok(stranger.seen.length > 0, 'it was asked');
    for (const r of stranger.seen) {
      assert.equal(r.headers['x-walkdown-hub-token'], undefined, `${r.method} ${r.path}`);
      assert.equal(r.method, 'GET', 'nothing but the plain question was sent');
      assert.equal(r.path, '/hub/api/hub');
    }
  }

  // A server that says it is a hub is asked the plain question first, with no
  // token, and only then the request that carries it.
  const hubLike = await recorder((req, res) => {
    res.writeHead(200, { 'content-type': 'application/json', 'x-walkdown-hub': '1' });
    res.end('{"ok":true}');
  });
  const answered = await askHub('/hub/api/projects/shop/start', {
    method: 'POST',
    body: {},
    port: hubLike.port,
  });
  assert.equal(answered?.status, 200);
  assert.deepEqual(
    hubLike.seen.map((r) => [r.method, r.path, r.headers['x-walkdown-hub-token'] !== undefined]),
    [
      ['GET', '/hub/api/hub', false],
      ['POST', '/hub/api/projects/shop/start', true],
    ],
  );
  hubLike.seen.length = 0;
  assert.equal((await askHub('/hub/api/hub', { port: hubLike.port }))?.status, 200);
  assert.deepEqual(
    hubLike.seen.map((r) => [r.method, r.path, r.headers['x-walkdown-hub-token'] !== undefined]),
    [['GET', '/hub/api/hub', false]],
    'the question of which server this is never carries the token',
  );
});
