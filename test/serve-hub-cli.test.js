/*
 * What `walkdown serve` does and prints (ADR 0019 §1): a serve with no flags
 * is this machine's hub, a serve given --blueprint or --port is not, and a
 * serve with no flags that finds its port held starts nothing.
 *
 * Every server here is a real `walkdown serve` run on a machine of its own
 * (tools/cli-scenarios.mjs), with a hub port from 4761 to 4789 given through
 * WALKDOWN_HUB_PORT, which walkdown honours on a temporary home only, so
 * nothing here ever touches 4700. Each server is stopped by its own handle.
 *
 * The first moment of each screen is a scenario (test/cli/scenarios/serve-*.yml);
 * the others are here: a second serve beside a hub, one that finds its port
 * held by a serve that is not the hub, and one given only --port.
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { appAddress, machineHub } from '../lib/machine-hub.js';
import { closeBrowser } from '../lib/screenshots.js';
import { createWalkdownServer } from '../lib/serve.js';
import { exampleMachine } from '../tools/cli-fixtures/serve-hub.mjs';
import { machine } from '../tools/cli-scenarios.mjs';
import { register } from '../tools/test-home.mjs';

const CLI = new URL('../bin/walkdown.js', import.meta.url).pathname;
const CHECKOUT = '0001-sp-checkout';
const POSTS = '0003-bl-posts';

const running = new Set();
const machines = new Set();
after(async () => {
  for (const s of running) s.child.kill('SIGKILL');
  for (const m of machines) m.done();
  await closeBrowser();
});

/** The example machine, its hub on `port`. */
function example(port) {
  const m = machine();
  machines.add(m);
  exampleMachine(m, port);
  return m;
}

/**
 * `walkdown serve` with `args`, typed in `cwd`. `up` settles when it has said
 * it is serving or has ended; `out()` is what it printed so far; `stop()`
 * interrupts it and says how it ended.
 */
function serve(m, args, cwd = m.shop) {
  const child = spawn(process.execPath, [CLI, 'serve', ...args], { cwd, env: m.env });
  let text = '';
  let ended = null;
  const done = new Promise((resolve) =>
    child.on('close', (code, signal) => {
      ended = { code, signal };
      resolve(ended);
    }),
  );
  const up = new Promise((resolve) => {
    const take = (chunk) => {
      text += chunk;
      if (/Ctrl-C to stop/.test(text)) resolve(undefined);
    };
    child.stdout.on('data', take);
    child.stderr.on('data', take);
    done.then(resolve);
  });
  const handle = {
    child,
    up,
    done,
    out: () => text,
    ended: () => ended,
    async stop() {
      if (!ended) child.kill('SIGINT');
      await done;
      running.delete(handle);
      return ended;
    },
  };
  running.add(handle);
  return handle;
}

const json = async (url) => {
  const res = await fetch(url);
  return { status: res.status, body: await res.json() };
};

test('a serve with no flags is the hub wherever it is started: it prefers no blueprint and offers the list @rule:hub.hosts.prefers-no-blueprint @rule:locations.answer.serve-starts-anywhere', async () => {
  const port = 4784;
  const m = example(port);
  // Inside a registered project, where a serve used to make that project's blueprint its default.
  const hub = serve(m, []);
  try {
    await hub.up;
    const said = hub.out();
    assert.match(
      said,
      new RegExp(
        `^walkdown serve, answering on port ${port} for every blueprint registered on this machine \\(3\\)\\.$`,
        'm',
      ),
    );
    assert.match(said, /^It is this machine's hub, and it prefers no blueprint\.$/m);
    assert.doesNotMatch(said, /\(default\)/);
    assert.match(said, /^ {2}No blueprint is the default\./m);
    for (const id of [CHECKOUT, '0002-sp-search', POSTS])
      assert.match(
        said,
        new RegExp(`^ {2}${id} +\\w+ +http://${id}\\.walkdown\\.localhost:${port}/$`, 'm'),
      );
    assert.match(
      said,
      new RegExp(
        `^ {2}ports, apps and commands: {2}http://hub\\.walkdown\\.localhost:${port}/hub/$`,
        'm',
      ),
    );
    assert.match(said, new RegExp(`^ {2}review: {2}http://localhost:${port}/$`, 'm'));
    assert.match(said, /data-bp="<id>"/);

    // It says so of itself to anyone who asks, from any host.
    assert.deepEqual(await json(`http://localhost:${port}/hub/api/hub`), {
      status: 200,
      body: { port, prefers: null },
    });

    // A page that names no blueprint gets the list, never one of them, and no rules.
    const unnamed = await json(`http://localhost:${port}/api/blueprint`);
    assert.equal(unnamed.body.key, null);
    assert.equal(unnamed.body.rows, undefined);
    assert.equal(unnamed.body.blueprints.length, 3);
    assert.ok(unnamed.body.blueprints.every((b) => !b.current));

    // Named by its host, a blueprint is served as it would be by a server started in its own project.
    const named = await json(`http://${CHECKOUT}.walkdown.localhost:${port}/api/blueprint`);
    assert.equal(named.body.blueprint, 'checkout');
    assert.ok(Array.isArray(named.body.rows));
  } finally {
    assert.equal((await hub.stop()).signal, 'SIGINT');
  }
});

test('a serve given --blueprint is not the hub: it keeps that blueprint as the one a page naming none shows, and says so @rule:hub.hosts.prefers-no-blueprint', async () => {
  const hubPort = 4785;
  const port = 4786;
  const m = example(hubPort);
  const hub = serve(m, []);
  const app = serve(m, ['--blueprint', CHECKOUT, '--port', String(port)]);
  try {
    await hub.up;
    await app.up;
    const said = app.out();
    assert.match(
      said,
      new RegExp(`^walkdown serve on port ${port}\\. This is not the machine's hub\\.$`, 'm'),
    );
    assert.doesNotMatch(said, /It is this machine's hub/);
    assert.doesNotMatch(said, /ports, apps and commands/);
    // The list marks that one, and only that one.
    assert.match(
      said,
      new RegExp(
        `^ {2}${CHECKOUT} +shop +http://${CHECKOUT}\\.walkdown\\.localhost:${port}/ {2}\\(default\\)$`,
        'm',
      ),
    );
    assert.equal(said.match(/\(default\)/g)?.length, 1);
    assert.match(
      said,
      new RegExp(`^ {2}A page that names no blueprint opens ${CHECKOUT}\\.$`, 'm'),
    );
    assert.match(said, new RegExp(`data-bp="${CHECKOUT}"`));

    assert.deepEqual((await json(`http://localhost:${port}/hub/api/hub`)).body, {
      port,
      prefers: CHECKOUT,
    });
    const unnamed = await json(`http://localhost:${port}/api/blueprint`);
    assert.equal(unnamed.body.blueprint, 'checkout');
    assert.ok(unnamed.body.rows.length >= 0 && unnamed.body.key);
    // The hub, beside it, still prefers none and answers on its own port.
    assert.equal((await json(`http://localhost:${hubPort}/hub/api/hub`)).body.prefers, null);
    assert.equal((await json(`http://localhost:${hubPort}/api/blueprint`)).body.key, null);
  } finally {
    await app.stop();
    await hub.stop();
  }
});

test('a serve with no flags starts nothing while the hub answers, says where it is, and exits zero @rule:hub.hosts.prefers-no-blueprint', async () => {
  const port = 4787;
  const m = example(port);
  const hub = serve(m, []);
  try {
    await hub.up;
    const second = serve(m, []);
    const ended = await second.done;
    const said = second.out();
    assert.equal(ended.code, 0);
    assert.match(
      said,
      new RegExp(`^The hub already answers on port ${port}, so nothing was started\\.$`, 'm'),
    );
    assert.match(said, new RegExp(`^It is at http://localhost:${port}/$`, 'm'));
    assert.doesNotMatch(said, /Ctrl-C/);
    // The first is still the hub, and still the one answering.
    assert.equal((await json(`http://localhost:${port}/hub/api/hub`)).body.prefers, null);
    assert.equal(hub.ended(), null);
  } finally {
    await hub.stop();
  }
});

test('a serve given --blueprint and no --port takes the hub port when it is free, and a serve with no flags then starts nothing and says whose it is @rule:hub.hosts.prefers-no-blueprint @rule:locations.answer.serve-starts-anywhere', async () => {
  const port = 4788;
  const m = example(port);
  const app = serve(m, ['--blueprint', CHECKOUT]);
  try {
    await app.up;
    assert.match(
      app.out(),
      new RegExp(`^walkdown serve on port ${port}\\. This is not the machine's hub\\.$`, 'm'),
    );
    assert.match(
      app.out(),
      new RegExp(`^ {2}A page that names no blueprint opens ${CHECKOUT}\\.$`, 'm'),
    );
    assert.equal((await json(`http://localhost:${port}/hub/api/hub`)).body.prefers, CHECKOUT);

    const hub = serve(m, []);
    const ended = await hub.done;
    const said = hub.out();
    assert.equal(ended.code, 1);
    assert.match(said, /^Nothing was started\.$/m);
    assert.match(
      said,
      new RegExp(
        `^Port ${port} is held by a walkdown serve that prefers shop's blueprint, ${CHECKOUT}\\.$`,
        'm',
      ),
    );
    assert.match(said, /^That serve is not the hub\.$/m);
    assert.match(said, /^Stop it, or give it another port, for example:$/m);
    assert.match(said, /^ {2}walkdown serve --blueprint checkout --port \d+$/m);
    assert.match(said, /^Then run `walkdown serve` again to start the hub\.$/m);
    assert.doesNotMatch(said, /Ctrl-C|hub already answers/);
    // What held the port still does.
    assert.equal((await json(`http://localhost:${port}/hub/api/hub`)).body.prefers, CHECKOUT);
  } finally {
    await app.stop();
  }
});

test('a serve with no flags and a port held by something that is not a walkdown says so in a sentence, and starts nothing @rule:hub.hosts.prefers-no-blueprint', async () => {
  const port = 4780;
  const m = example(port);
  const other = createServer((_, res) => res.end('not walkdown'));
  await new Promise((resolve) => other.listen(port, '127.0.0.1', resolve));
  try {
    const hub = serve(m, []);
    const ended = await hub.done;
    assert.equal(ended.code, 1);
    assert.match(hub.out(), /^Port 4780 is in use by another program\.$/m);
    assert.match(hub.out(), /run `walkdown serve` again to start the hub/);
    assert.doesNotMatch(hub.out(), /EADDRINUSE|\bat .*\.js:\d+/);
    assert.doesNotMatch(hub.out(), /hub already answers|is held by a walkdown serve/);
  } finally {
    other.closeAllConnections();
    await new Promise((resolve) => other.close(resolve));
  }
});

test('a serve given only --port is not the hub, and keeps the blueprint of the project it is started in, if there is one @rule:hub.hosts.prefers-no-blueprint', async () => {
  const m = example(4779);
  const blog = join(m.root, 'blog');
  const inBlog = serve(m, ['--port', '4789'], blog);
  try {
    await inBlog.up;
    const said = inBlog.out();
    assert.match(said, /^walkdown serve on port 4789\. This is not the machine's hub\.$/m);
    assert.doesNotMatch(said, /It is this machine's hub/);
    // Blog has one blueprint, so it is the one a page naming none shows, as it always was.
    assert.match(
      said,
      new RegExp(
        `^ {2}${POSTS} +blog +http://${POSTS}\\.walkdown\\.localhost:4789/ {2}\\(default\\)$`,
        'm',
      ),
    );
    assert.equal((await json('http://localhost:4789/hub/api/hub')).body.prefers, POSTS);
  } finally {
    await inBlog.stop();
  }

  // Shop has two, so there is no one to prefer, and the serve says so, and is still not the hub.
  const inShop = serve(m, ['--port', '4789']);
  try {
    await inShop.up;
    const said = inShop.out();
    assert.match(said, /^walkdown serve on port 4789\. This is not the machine's hub\.$/m);
    assert.match(said, /Started in a project with several blueprints/);
    assert.doesNotMatch(said, /\(default\)/);
    assert.equal((await json('http://localhost:4789/hub/api/hub')).body.prefers, null);
  } finally {
    await inShop.stop();
  }
});

test('on a machine with no hub file, a serve with no flags offers the list to a page that names none, and writes no hub file @rule:hub.separable.review-without-the-hub', async () => {
  const port = 4778;
  const m = example(port);
  assert.equal(existsSync(join(m.home, 'hub.yml')), false);
  const hub = serve(m, []);
  try {
    await hub.up;
    const unnamed = await json(`http://localhost:${port}/api/blueprint`);
    assert.equal(unnamed.body.key, null);
    assert.equal(unnamed.body.blueprints.length, 3);
    // Opened, listed and probed by a second serve: none of it makes the file.
    await serve(m, []).done;
    assert.equal(existsSync(join(m.home, 'hub.yml')), false, 'no serve creates hub.yml');
  } finally {
    await hub.stop();
  }
});

test('the screenshot endpoint resolves a target that names an app, the way the panel does @rule:hub.apps.target-names-an-app', async () => {
  const root = mkdtempSync(join(tmpdir(), 'walkdown-serve-app-'));
  const before = process.env.WALKDOWN_HOME;
  const home = join(root, 'home');
  mkdirSync(home, { recursive: true });
  process.env.WALKDOWN_HOME = home;
  const shop = join(root, 'shop', 'bp');
  mkdirSync(join(shop, 'features'), { recursive: true });
  writeFileSync(
    join(shop, 'spec.yml'),
    'blueprint: shop-bp\nrunner:\n  targets:\n    local: { app: web }\n',
  );
  writeFileSync(join(shop, 'storyboard.yml'), 'screens:\n  - id: home\n    app: { path: /home }\n');
  writeFileSync(
    join(shop, 'features', 'demo.yml'),
    'feature: demo\nstories:\n  - id: demo.main\n    rules:\n      - id: demo.main.thing\n        statement: The visitor can do the thing.\n        verify: [human]\n        screens: [home]\n',
  );
  register({ id: 'shop-bp', project: join(root, 'shop'), homeDir: shop, label: 'shop' });
  // The app is a server of its own, where this machine's record says web is.
  const web = createServer((_, res) => {
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end('<h1>web</h1>');
  });
  // A port the hub's records allow (1024 to 49151, outside walkdown's own 4700 to 4799),
  // so not the system's own pick, which is above it.
  let webPort = 0;
  for (let tries = 0; !webPort && tries < 20; tries++) {
    const at = 20000 + Math.floor(Math.random() * 20000);
    const bound = await new Promise((resolve) => {
      web.once('error', () => resolve(false));
      web.listen(at, '127.0.0.1', () => resolve(true));
    });
    if (bound) webPort = at;
  }
  assert.ok(webPort, 'a free port to put the app on');
  machineHub().setProject('shop', { folder: join(root, 'shop') });
  machineHub().setApp('shop', 'web', { port: webPort });
  assert.equal(appAddress('shop', 'web'), `http://localhost:${webPort}`);
  const server = createWalkdownServer(shop, { cwd: root });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const at = `http://127.0.0.1:${server.address().port}`;
    const res = await fetch(`${at}/api/screenshot?screen=home`);
    assert.equal(res.status, 200, 'a picture of the app, not "has no page to draw"');
    assert.equal(res.headers.get('x-walkdown-page'), `http://localhost:${webPort}/home`);
  } finally {
    server.closeAllConnections();
    server.close();
    web.closeAllConnections();
    web.close();
    if (before === undefined) delete process.env.WALKDOWN_HOME;
    else process.env.WALKDOWN_HOME = before;
    rmSync(root, { recursive: true, force: true });
  }
});
