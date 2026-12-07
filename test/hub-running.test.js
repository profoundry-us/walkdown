/*
 * Starting and stopping a project, and whether it is up (ADR 0019 §5).
 * Each test names the rule it checks with an @rule: tag, where one fits.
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
import { tmpdir, uptime } from 'node:os';
import { join, resolve } from 'node:path';
import { after, test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { createHub } from '../lib/hub/index.js';
import { commandsHash } from '../lib/hub/model.js';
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

test('start refuses an unknown project, no command, an unconfirmed command and a missing folder @rule:hub.running.confirmed-by-a-person', async () => {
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

test('a start brings a server up, status shows it, and a stop by signal takes it down @rule:hub.running.start-outlives-the-asker @rule:hub.running.stops-only-its-own', async () => {
  const { home, hub, port, serve } = await fresh();
  hub.setCommands('shop', { start: serve });
  hub.confirm('shop');

  const before = await hub.status('shop');
  assert.deepEqual(before.apps, [{ name: 'web', port, up: false, state: 'not answering' }]);
  assert.equal(before.up, false);
  assert.equal(before.startedHere, false);

  const started = await hub.start('shop', { wait: 5000 });
  assert.equal(started.started, true);
  assert.equal(started.already, false);
  assert.equal(started.up, true, hub.tail('shop') ?? '');
  assert.deepEqual(started.apps, [{ name: 'web', port, up: true, state: 'up' }]);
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
  assert.deepEqual(stopped.apps, [{ name: 'web', port, up: false, state: 'not answering' }]);
  assert.equal(existsSync(runRecord(home)), false);
  assert.equal(await eventually(() => !groupAlive(record.pid)), true, 'the group is gone');
  const after_ = await hub.status('shop');
  assert.equal(after_.startedHere, false);
  assert.equal(after_.pid, null);
});

test('what a start runs outlives the process that asked for it @rule:hub.running.start-outlives-the-asker', async () => {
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
  assert.deepEqual(status.apps, [{ name: 'web', port, up: true, state: 'up' }]);

  const stopped = await hub.stop('shop', { wait: 5000 });
  assert.equal(stopped.stopped, true);
});

test('a stop uses the stop command when there is one @rule:hub.running.stops-only-its-own', async () => {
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

test('walkdown refuses to stop what it did not start @rule:hub.running.stops-only-its-own', async () => {
  const { hub, port } = await fresh();
  hub.setCommands('shop', { start: 'true' });
  hub.confirm('shop');
  const other = createServer().listen(port, '127.0.0.1');
  try {
    await new Promise((r) => other.once('listening', r));
    await rejectsRefused(
      hub.stop('shop'),
      /without one walkdown stops only what its own start ran.*not started by walkdown/,
      'notStarted',
    );
    assert.equal((await hub.status('shop')).up, true, 'what answers is left alone');
  } finally {
    other.close();
  }
});

test('a start that exits at once without opening its port returns the end of its output @rule:hub.running.failed-start-shows-output', async () => {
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

test('a start runs nothing when every app already answers @rule:hub.running.start-outlives-the-asker @rule:hub.machine.listed', async () => {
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

test('a run record whose process is gone and whose ports are down is cleared without an error @rule:hub.running.stops-only-its-own', async () => {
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

test('a record from before a reboot is never signalled, and pids 0 and 1 never are @rule:hub.running.stops-only-its-own', async () => {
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

test('a second start is refused while the first is still running without its port @rule:hub.running.start-outlives-the-asker', async () => {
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

test('a project with no app is started without waiting, and says there is no port to watch @rule:hub.running.start-outlives-the-asker', async () => {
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

/** A server started by hand, as a person would in a terminal: walkdown has no record of it. */
function byHand(folder, port) {
  const child = spawn(process.execPath, ['server.mjs', String(port)], {
    cwd: folder,
    detached: true,
    stdio: 'ignore',
  });
  strangers.push(child.pid);
  child.unref();
  return child;
}

test('a stop runs the confirmed stop command though the project was started by hand @rule:hub.running.stops-only-its-own', async () => {
  const { home, folder, hub, port } = await fresh();
  byHand(folder, port);
  assert.equal(await eventually(async () => (await hub.status('shop')).up), true);
  assert.equal(existsSync(runRecord(home)), false, 'walkdown started nothing');

  hub.setCommands('shop', { start: 'true', stop: 'kill "$(cat server.pid)"' });
  hub.confirm('shop');
  const stopped = await hub.stop('shop', { wait: 5000 });
  assert.equal(stopped.how, 'command');
  assert.equal(stopped.command, 'kill "$(cat server.pid)"');
  assert.equal(stopped.stopped, true);
  assert.deepEqual(
    stopped.apps.map((a) => a.state),
    ['not answering'],
  );
});

test('a stop with no stop command refuses a project walkdown did not start, and says what to run @rule:hub.running.stops-only-its-own', async () => {
  const { folder, hub, port } = await fresh();
  hub.setCommands('shop', { start: 'true' });
  hub.confirm('shop');
  byHand(folder, port);
  assert.equal(await eventually(async () => (await hub.status('shop')).up), true);

  const error = await hub.stop('shop').then(
    () => assert.fail('expected a refusal'),
    (e) => e,
  );
  assert.equal(error.refused, true);
  assert.equal(error.notStarted, true);
  assert.match(error.message, /without one walkdown stops only what its own start ran/);
  assert.match(error.message, /shop's app web was not started by walkdown/);
  assert.deepEqual(error.offer, {
    set: 'walkdown hub command set --project shop --stop "…"',
    confirm: 'walkdown hub confirm --project shop',
  });
  assert.deepEqual(error.apps, ['web']);
  assert.equal((await hub.status('shop')).up, true, 'what answers is left alone');
});

test('an unconfirmed stop command is not run, and the group walkdown started is not signalled either @rule:hub.running.stops-only-its-own @rule:hub.running.confirmed-by-a-person', async () => {
  const { home, folder, hub, serve } = await fresh();
  hub.setCommands('shop', { start: serve });
  hub.confirm('shop');
  assert.equal((await hub.start('shop', { wait: 5000 })).up, true);
  const { pid } = JSON.parse(readFileSync(runRecord(home), 'utf8'));

  // A stop command added alone leaves the start command and asks to be confirmed again.
  hub.setCommands('shop', { stop: 'touch stop-ran' });
  await rejectsRefused(
    hub.stop('shop'),
    /wait for a person to confirm them.*nothing was run/,
    'unconfirmed',
  );
  assert.equal(existsSync(join(folder, 'stop-ran')), false, 'the command did not run');
  assert.equal(groupAlive(pid), true, 'the group was not signalled');

  // Taking the stop command away makes the start command's own confirmation count again.
  hub.setCommands('shop', { stop: '' });
  assert.equal((await hub.stop('shop', { wait: 5000 })).how, 'signal');
  assert.equal(await eventually(() => !groupAlive(pid)), true);
});

test('a stop whose start has exited, with no stop command, refuses and clears the record @rule:hub.running.stops-only-its-own', async () => {
  const { home, folder, hub, port } = await fresh();
  hub.setCommands('shop', { start: 'true' });
  hub.confirm('shop');
  // What walkdown started has gone, and something else answers on the app's port.
  const gone = JSON.parse(
    execFileSync(process.execPath, ['-e', 'process.stdout.write(String(process.pid))'], {
      encoding: 'utf8',
    }),
  );
  mkdirSync(join(home, 'hub', 'run'), { recursive: true });
  writeFileSync(runRecord(home), JSON.stringify({ pid: gone, at: '2026-12-06T00:00:00.000Z' }));
  byHand(folder, port);
  assert.equal(await eventually(async () => (await hub.status('shop')).up), true);
  await rejectsRefused(hub.stop('shop'), /has exited, and with no stop command/, 'exited');
  assert.equal(existsSync(runRecord(home)), false);
  assert.equal((await hub.status('shop')).up, true, 'what answers is left alone');
});

test('a project is up once each of its apps answers, and a start reports each @rule:hub.running.start-outlives-the-asker', async () => {
  const { home, folder, hub, port, serve } = await fresh();
  const second = await freePort();
  updateHub(home, (d) => {
    d.projects.shop.apps = { web: { port }, api: { port: second } };
  });
  hub.setCommands('shop', { start: serve });
  hub.confirm('shop');

  const result = await hub.start('shop', { wait: 600 });
  assert.equal(result.started, true);
  assert.equal(result.up, false, 'one app answering is not the project up');
  assert.deepEqual(
    result.apps.map((a) => [a.name, a.port, a.state]),
    [
      ['web', port, 'up'],
      ['api', second, 'not answering'],
    ],
  );
  assert.equal(result.command, serve);
  assert.equal(result.in, folder);
  assert.equal(result.stillRunning, true);
  assert.ok(result.waitedMs >= 500, `waited ${result.waitedMs}ms`);
  assert.equal((await hub.status('shop')).up, false);

  const second_ = createServer().listen(second, '127.0.0.1');
  try {
    await new Promise((r) => second_.once('listening', r));
    assert.equal((await hub.status('shop')).up, true, 'up the moment the last app answers');
  } finally {
    second_.close();
  }
  await hub.stop('shop', { wait: 3000 });
});

test('a start that finds some apps up says which were not started by walkdown, in the words a line uses @rule:hub.running.start-outlives-the-asker', async () => {
  const { home, hub, port } = await fresh();
  const second = await freePort();
  updateHub(home, (d) => {
    d.projects.shop.apps = { web: { port }, api: { port: second } };
  });
  hub.setCommands('shop', { start: 'sleep 30' });
  hub.confirm('shop');
  const other = createServer().listen(port, '127.0.0.1');
  try {
    await new Promise((r) => other.once('listening', r));
    const result = await hub.start('shop', { wait: 300 });
    assert.match(
      result.note,
      /^web \(\d+\) was up before this start, and not started by walkdown\.$/,
    );
  } finally {
    other.close();
    await hub.stop('shop', { wait: 3000 });
  }
});

test('nothing a start or a stop says uses down or listening @rule:hub.running.stops-only-its-own', async () => {
  const { home, hub, port } = await fresh();
  const second = await freePort();
  updateHub(home, (d) => {
    d.projects.shop.apps = { web: { port }, api: { port: second } };
  });
  hub.setCommands('shop', { start: 'true' });
  hub.confirm('shop');
  const said = [];
  const note = (e) => said.push(e.message, e.note);
  await hub.stop('shop').catch(note);
  const started = await hub.start('shop', { wait: 300 });
  said.push(started.note);
  await hub.stop('shop').catch(note);
  hub.setCommands('shop', { start: 'true', stop: 'true' });
  await hub.stop('shop').catch(note);
  const spoken = said.filter(Boolean).join('\n');
  assert.ok(spoken.length > 0);
  assert.doesNotMatch(spoken, /\bdown\b|listening/i);
});

test('a command written into hub.yml by hand with a character that cannot be shown is never run, even with a hash that matches @rule:hub.running.confirmed-by-a-person', async () => {
  const { home, hub } = await fresh();
  const hidden = 'echo ran > ran.txt\r\x1b[2K';
  const commands = { start: hidden, stop: `${hidden} stop` };
  updateHub(home, (d) => {
    const folder = d.projects.shop.folder;
    d.projects.shop.commands = {
      ...commands,
      confirmed: { hash: commandsHash({ ...commands, in: folder }), at: 'by hand' },
    };
  });
  assert.equal(hub.projects()[0].commands.confirmed, true, 'the hand-made hash matches');
  await rejectsRefused(
    hub.start('shop', { wait: 300 }),
    /start command holds a character that cannot be shown.*\\r\\x1b\[2K/,
  );
  await rejectsRefused(
    hub.stop('shop', { wait: 300 }),
    /stop command holds a character that cannot be shown/,
  );
  await sleep(200);
  assert.equal(existsSync(runRecord(home)), false, 'nothing was started');
  assert.equal(existsSync(join(home, 'hub', 'logs', 'shop.log')), false, 'nothing was run');
});

/*
 * A run record outlives its process when the start command exits and leaves
 * its apps running, and the system may give the number to something else. A
 * group is signalled only while its leader's start time is the one the record
 * kept, and where that time cannot be read, nothing is signalled.
 */
test('a stop signals nothing whose start time is not the one recorded, or cannot be read @rule:hub.running.stops-only-its-own', async () => {
  const { home, hub } = await fresh({ apps: 0 });
  hub.setCommands('shop', { start: 'true' });
  hub.confirm('shop');
  const stranger = spawn('sleep', ['30'], { detached: true, stdio: 'ignore' });
  strangers.push(stranger.pid);
  mkdirSync(join(home, 'hub', 'run'), { recursive: true });
  const boot = Date.now() - uptime() * 1000;
  try {
    // The number is the stranger's now, and it started at another time than the one kept.
    writeFileSync(
      runRecord(home),
      JSON.stringify({ pid: stranger.pid, at: 'x', boot, started: 'Thu Jan  1 00:00:00 2026' }),
    );
    const reused = await hub.stop('shop', { wait: 300 });
    assert.equal(reused.how, null);
    assert.equal(existsSync(runRecord(home)), false, 'the record names another process: cleared');
    assert.equal(groupAlive(stranger.pid), true, 'the stranger was left alone');
    assert.equal((await hub.status('shop')).pid, null);

    // A record that kept no start time: walkdown cannot tell, so it signals nothing and says so.
    writeFileSync(runRecord(home), JSON.stringify({ pid: stranger.pid, at: 'x', boot }));
    await rejectsRefused(
      hub.stop('shop', { wait: 300 }),
      new RegExp(`cannot read when process ${stranger.pid} started.*nothing was signalled`, 's'),
    );
    assert.equal(groupAlive(stranger.pid), true, 'the stranger was left alone');
  } finally {
    killGroup(stranger.pid);
  }
});

test('a start keeps its leader start time as the system reports it, and a stop by signal still works @rule:hub.running.stops-only-its-own', async () => {
  const { home, hub, serve } = await fresh();
  hub.setCommands('shop', { start: serve });
  hub.confirm('shop');
  const started = await hub.start('shop', { wait: 5000 });
  assert.equal(started.up, true);
  const record = JSON.parse(readFileSync(runRecord(home), 'utf8'));
  const lstart = execFileSync('ps', ['-o', 'lstart=', '-p', String(record.pid)], {
    encoding: 'utf8',
    env: { ...process.env, LC_ALL: 'C', LANG: 'C', TZ: 'UTC' },
  }).trim();
  assert.equal(record.started, lstart);
  const stopped = await hub.stop('shop', { wait: 5000 });
  assert.equal(stopped.stopped, true);
  assert.equal(stopped.how, 'signal');
});

test('a start that puts its server in the background and exits is still stopped by signal @rule:hub.running.stops-only-its-own', async () => {
  // `bin/dev` that ends in `&`: the shell walkdown ran is gone, and its
  // server lives on in the group that shell led. The group is still ours.
  const { home, hub, serve, port } = await fresh();
  hub.setCommands('shop', { start: `${serve} &` });
  hub.confirm('shop');
  const started = await hub.start('shop', { wait: 5000 });
  assert.equal(started.up, true);
  const record = JSON.parse(readFileSync(runRecord(home), 'utf8'));
  await eventually(() => {
    try {
      process.kill(record.pid, 0);
      return false;
    } catch {
      return true;
    }
  });
  assert.equal(groupAlive(record.pid), true, 'the group outlives the shell that led it');
  const stopped = await hub.stop('shop', { wait: 5000 });
  assert.equal(stopped.stopped, true);
  assert.equal(stopped.how, 'signal');
  // The port closes a moment before the process is gone.
  assert.equal(await eventually(() => !groupAlive(record.pid)), true);
  assert.ok(port);
});

test('the commands a refused stop offers quote the name for a shell @rule:hub.running.stops-only-its-own', async () => {
  const { home, folder } = await fresh({ apps: 0 });
  const hub = createHub({ home, shell: SHELL, probe: { listening: () => [] } });
  hub.setProject('my "shop" $x', { folder });
  hub.setCommands('my "shop" $x', { start: 'true' });
  hub.confirm('my "shop" $x');
  await assert.rejects(hub.stop('my "shop" $x', { wait: 200 }), (e) => {
    assert.equal(e.notStarted, true);
    assert.equal(e.offer.confirm, `walkdown hub confirm --project 'my "shop" $x'`);
    assert.match(e.offer.set, /--project 'my "shop" \$x' --stop/);
    return true;
  });
});
