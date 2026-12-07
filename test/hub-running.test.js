/*
 * Starting and stopping a project, and whether it is up (ADR 0019 §5).
 * Untagged for now: the rules are being written beside it.
 *
 * These start real processes: a tiny Node HTTP server on a port the system
 * picks, never one of the owner's. Every process group a test starts is
 * killed in `after`, whether or not the test passed, from the run records and
 * pid files it left. The apps' ports are written straight into hub.yml because
 * the system picks ports above 49151, which setApp rightly refuses for a
 * project's own app.
 */
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { after, test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { createHub } from '../lib/hub/index.js';
import { updateHub } from '../lib/hub/store.js';

const SHELL = ['/bin/sh', '-c'];
const roots = [];
const strangers = [];

const killGroup = (pid) => {
  if (!Number.isInteger(pid) || pid <= 1) return;
  try {
    process.kill(-pid, 'SIGKILL');
  } catch {}
};
const killPid = (pid) => {
  if (!Number.isInteger(pid) || pid <= 1) return;
  try {
    process.kill(pid, 'SIGKILL');
  } catch {}
};

after(() => {
  for (const pid of strangers) killGroup(pid);
  for (const root of roots) {
    const runs = join(root, 'home', 'hub', 'run');
    if (existsSync(runs)) {
      for (const f of readdirSync(runs)) {
        try {
          killGroup(JSON.parse(readFileSync(join(runs, f), 'utf8')).pid);
        } catch {}
      }
    }
    const pidFile = join(root, 'shop', 'server.pid');
    if (existsSync(pidFile)) killPid(Number(readFileSync(pidFile, 'utf8')));
    rmSync(root, { recursive: true, force: true });
  }
});

/** A port the system says is free, closed again so a child can take it. */
function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = /** @type {any} */ (server.address());
      server.close(() => resolve(port));
    });
  });
}

const SERVER = `
import { createServer } from 'node:http';
import { writeFileSync } from 'node:fs';
writeFileSync('server.pid', String(process.pid));
createServer((req, res) => res.end('ok')).listen(Number(process.argv[2]), '127.0.0.1');
process.on('SIGTERM', () => process.exit(0));
`;

const quote = (s) => `'${s.replace(/'/g, "'\\''")}'`;

/** A hub in a temporary home, with a project "shop" whose one app is on a free port. */
async function fresh({ apps = 1 } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'wd-hub-run-'));
  roots.push(root);
  const home = join(root, 'home');
  const folder = join(root, 'shop');
  mkdirSync(folder);
  writeFileSync(join(folder, 'server.mjs'), SERVER);
  const hub = createHub({ home, shell: SHELL, probe: { listening: () => [] } });
  hub.setProject('shop', { folder });
  const port = await freePort();
  if (apps) {
    updateHub(home, (d) => {
      d.projects.shop.apps = { web: { port } };
    });
  }
  const serve = `${quote(process.execPath)} server.mjs ${port}`;
  return { root, home, folder, hub, port, serve };
}

const runRecord = (home) => join(home, 'hub', 'run', 'shop.json');

const groupAlive = (pid) => {
  try {
    process.kill(-pid, 0);
    return true;
  } catch {
    return false;
  }
};

async function eventually(check, ms = 3000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await check()) return true;
    await sleep(50);
  }
  return false;
}

const rejectsRefused = (promise, pattern, flag) =>
  assert.rejects(promise, (e) => {
    assert.equal(e.refused, true, `expected a refusal, got: ${e.stack}`);
    assert.match(e.message, pattern);
    if (flag) assert.equal(e[flag], true, `expected ${flag}`);
    return true;
  });

test('start refuses an unknown project, no command, an unconfirmed command and a missing folder', async () => {
  const { hub, folder } = await fresh();
  await rejectsRefused(hub.start('ghost'), /no project called "ghost"/);
  await rejectsRefused(hub.start('shop'), /no start command/);

  hub.setCommands('shop', { start: 'bin/dev', stop: 'bin/down' });
  await rejectsRefused(
    hub.start('shop'),
    /`bin\/dev`, stopped with `bin\/down`, run in .*wait for a person to confirm them.*nothing was run/,
    'unconfirmed',
  );

  hub.setCommands('shop', { start: 'bin/dev', in: join(folder, 'gone') });
  hub.confirm('shop');
  await rejectsRefused(hub.start('shop'), /does not exist on this machine/);
});

test('a start brings a server up, status shows it, and a stop by signal takes it down', async () => {
  const { home, hub, port, serve } = await fresh();
  hub.setCommands('shop', { start: serve });
  hub.confirm('shop');

  const before = await hub.status('shop');
  assert.deepEqual(before.apps, [{ name: 'web', port, up: false }]);
  assert.equal(before.up, false);
  assert.equal(before.startedHere, false);

  const started = await hub.start('shop', { wait: 5000 });
  assert.equal(started.started, true);
  assert.equal(started.already, false);
  assert.equal(started.up, true, hub.tail('shop') ?? '');
  assert.deepEqual(started.apps, [{ name: 'web', port, up: true }]);
  assert.equal(started.tail, null);

  const record = JSON.parse(readFileSync(runRecord(home), 'utf8'));
  assert.equal(record.command, serve);
  const status = await hub.status('shop');
  assert.equal(status.up, true);
  assert.equal(status.startedHere, true);
  assert.equal(status.pid, record.pid);
  assert.equal(status.since, record.at);
  assert.equal(status.project.name, 'shop');

  const stopped = await hub.stop('shop', { wait: 5000 });
  assert.equal(stopped.stopped, true);
  assert.equal(stopped.how, 'signal');
  assert.deepEqual(stopped.apps, [{ name: 'web', port, up: false }]);
  assert.equal(existsSync(runRecord(home)), false);
  assert.equal(await eventually(() => !groupAlive(record.pid)), true, 'the group is gone');
  const after_ = await hub.status('shop');
  assert.equal(after_.startedHere, false);
  assert.equal(after_.pid, null);
});

test('what a start runs outlives the process that asked for it', async () => {
  const { root, home, hub, port, serve } = await fresh();
  hub.setCommands('shop', { start: serve });
  hub.confirm('shop');
  const caller = join(root, 'caller.mjs');
  writeFileSync(
    caller,
    [
      `import { createHub } from ${JSON.stringify(pathToFileURL(resolve('lib/hub/index.js')).href)};`,
      `const hub = createHub({ home: ${JSON.stringify(home)}, shell: ['/bin/sh', '-c'] });`,
      `const result = await hub.start('shop', { wait: 5000 });`,
      'process.stdout.write(JSON.stringify(result));',
    ].join('\n'),
  );
  // The caller exits on its own once start returns: the child it left is unref'd.
  const out = JSON.parse(
    execFileSync(process.execPath, [caller], { encoding: 'utf8', timeout: 10000 }),
  );
  assert.equal(out.up, true);

  const status = await hub.status('shop');
  assert.equal(status.up, true, 'still answering after the caller exited');
  assert.equal(status.startedHere, true);
  assert.deepEqual(status.apps, [{ name: 'web', port, up: true }]);

  const stopped = await hub.stop('shop', { wait: 5000 });
  assert.equal(stopped.stopped, true);
});

test('a stop uses the stop command when there is one', async () => {
  const { home, folder, hub, serve } = await fresh();
  hub.setCommands('shop', { start: serve, stop: 'kill "$(cat server.pid)"' });
  hub.confirm('shop');
  assert.equal((await hub.start('shop', { wait: 5000 })).up, true);
  const { pid } = JSON.parse(readFileSync(runRecord(home), 'utf8'));

  const stopped = await hub.stop('shop', { wait: 5000 });
  assert.equal(stopped.how, 'command');
  assert.equal(stopped.stopped, true);
  assert.equal(existsSync(runRecord(home)), false);
  assert.match(
    readFileSync(join(home, 'hub', 'logs', 'shop.log'), 'utf8'),
    /kill "\$\(cat server\.pid\)"/,
  );
  assert.equal(existsSync(join(folder, 'server.pid')), true);
  assert.equal(await eventually(() => !groupAlive(pid)), true);
});

test('walkdown refuses to stop what it did not start', async () => {
  const { hub, port } = await fresh();
  hub.setCommands('shop', { start: 'true' });
  hub.confirm('shop');
  const other = createServer().listen(port, '127.0.0.1');
  try {
    await new Promise((r) => other.once('listening', r));
    await rejectsRefused(hub.stop('shop'), /walkdown did not start shop, so it will not stop it/);
    assert.equal((await hub.status('shop')).up, true, 'what answers is left alone');
  } finally {
    other.close();
  }
});

test('a start that exits at once without opening its port returns the end of its output', async () => {
  const { home, hub } = await fresh();
  hub.setCommands('shop', { start: 'echo "first try" >&2; exit 2' });
  hub.confirm('shop');
  await hub.start('shop', { wait: 3000 });

  hub.setCommands('shop', { start: 'echo "rails: command not found" >&2; exit 127' });
  hub.confirm('shop');
  const result = await hub.start('shop', { wait: 3000 });
  assert.equal(result.started, true);
  assert.equal(result.up, false);
  assert.deepEqual(result.exited, { code: 127, signal: null });
  assert.match(result.tail, /rails: command not found/);
  assert.doesNotMatch(result.tail, /first try/, 'each start begins its log afresh');
  assert.equal(hub.tail('shop'), result.tail);
  assert.equal(hub.tail('nobody'), null);
  assert.equal(existsSync(runRecord(home)), false, 'nothing left running, so no record');
});

test('a start runs nothing when every app already answers', async () => {
  const { home, hub, port } = await fresh();
  hub.setCommands('shop', { start: 'touch ran' });
  hub.confirm('shop');
  const other = createServer().listen(port, '127.0.0.1');
  try {
    await new Promise((r) => other.once('listening', r));
    const result = await hub.start('shop');
    assert.equal(result.already, true);
    assert.equal(result.started, false);
    assert.equal(result.up, true);
    assert.equal(existsSync(runRecord(home)), false);
    assert.equal(existsSync(join(home, 'hub', 'logs', 'shop.log')), false);
    const status = await hub.status('shop');
    assert.equal(status.up, true);
    assert.equal(status.startedHere, false, 'up is up, whoever started it');
  } finally {
    other.close();
  }
});

test('a run record whose process is gone and whose ports are down is cleared without an error', async () => {
  const { home, hub } = await fresh();
  hub.setCommands('shop', { start: 'true' });
  hub.confirm('shop');
  const gone = JSON.parse(
    execFileSync(process.execPath, ['-e', 'process.stdout.write(String(process.pid))'], {
      encoding: 'utf8',
    }),
  );
  mkdirSync(join(home, 'hub', 'run'), { recursive: true });
  writeFileSync(runRecord(home), JSON.stringify({ pid: gone, at: '2026-12-06T00:00:00.000Z' }));

  assert.equal((await hub.status('shop')).startedHere, false);
  const result = await hub.stop('shop', { wait: 500 });
  assert.equal(result.stopped, false);
  assert.equal(result.how, null);
  assert.match(result.note, /was not running/);
  assert.equal(existsSync(runRecord(home)), false);
});

test('a record from before a reboot is never signalled, and pids 0 and 1 never are', async () => {
  const { home, hub } = await fresh();
  hub.setCommands('shop', { start: 'true' });
  hub.confirm('shop');
  // A live group of our own stands in for the stranger that now has the old pid.
  const stranger = spawn('sleep', ['30'], { detached: true, stdio: 'ignore' });
  strangers.push(stranger.pid);
  mkdirSync(join(home, 'hub', 'run'), { recursive: true });
  try {
    for (const record of [
      { pid: stranger.pid, at: 'x', boot: Date.now() - 365 * 24 * 3600 * 1000 },
      { pid: 1, at: 'x' },
      { pid: 0, at: 'x' },
    ]) {
      writeFileSync(runRecord(home), JSON.stringify(record));
      const result = await hub.stop('shop', { wait: 200 });
      assert.equal(result.how, null, JSON.stringify(record));
      assert.equal(existsSync(runRecord(home)), false);
    }
    assert.equal(groupAlive(stranger.pid), true, 'the stranger was left alone');
  } finally {
    killGroup(stranger.pid);
  }
});

test('a second start is refused while the first is still running without its port', async () => {
  const { home, hub } = await fresh();
  hub.setCommands('shop', { start: 'sleep 30' });
  hub.confirm('shop');
  const first = await hub.start('shop', { wait: 300 });
  assert.equal(first.up, false);
  assert.equal(first.exited, null);
  const { pid } = JSON.parse(readFileSync(runRecord(home), 'utf8'));
  await rejectsRefused(hub.start('shop'), /still running/, 'running');

  const stopped = await hub.stop('shop', { wait: 3000 });
  assert.equal(stopped.how, 'signal');
  assert.equal(await eventually(() => !groupAlive(pid)), true);
});

test('a project with no app is started without waiting, and says there is no port to watch', async () => {
  const { home, hub } = await fresh({ apps: 0 });
  hub.setCommands('shop', { start: 'sleep 30' });
  hub.confirm('shop');
  const result = await hub.start('shop', { wait: 5000 });
  assert.equal(result.started, true);
  assert.equal(result.up, false);
  assert.match(result.note, /no port to watch/);
  const { pid } = JSON.parse(readFileSync(runRecord(home), 'utf8'));
  const status = await hub.status('shop');
  assert.equal(status.up, false);
  assert.equal(status.startedHere, true);

  const stopped = await hub.stop('shop', { wait: 3000 });
  assert.equal(stopped.stopped, true, 'with no port, stopped means the group is gone');
  assert.equal(groupAlive(pid), false);
});
