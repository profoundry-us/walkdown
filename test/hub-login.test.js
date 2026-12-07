/*
 * Starting the hub at login (ADR 0019 §6), tagged with the rule each checks.
 *
 * Nothing here runs launchctl or systemctl or writes under the real home:
 * every `userHome` is a temporary folder and every `exec` is a fake that
 * writes down what it was asked to run.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { createHub } from '../lib/hub/index.js';
import { hubLoginArgs } from '../lib/machine-hub.js';

const roots = [];
after(() => {
  for (const r of roots) rmSync(r, { recursive: true, force: true });
});

function fresh() {
  const root = mkdtempSync(join(tmpdir(), 'wd-hub-login-'));
  roots.push(root);
  const home = join(root, 'walkdown-home');
  const userHome = join(root, 'person');
  const ran = [];
  const exec = (argv) => {
    ran.push(argv);
    return { status: 0, output: `ran ${argv[0]}` };
  };
  const hub = createHub({ home, probe: { listening: () => [] } });
  return { root, home, userHome, ran, exec, hub };
}

const hubArgs = (userHome, platform) => ({
  node: '/opt/node/bin/node',
  script: '/opt/walkdown/bin/walkdown.js',
  args: ['serve'],
  userHome,
  platform,
  uid: 501,
  env: { SHELL: '/bin/zsh' },
});

/**
 * Well-formed XML, checked by hand so the test runs where plutil does not:
 * every tag closes in order, and no bare & or < is left in the text.
 */
function assertWellFormed(text) {
  const body = text.replace(/^<\?xml[^>]*\?>\s*/, '').replace(/^<!DOCTYPE[^>]*>\s*/, '');
  const stack = [];
  for (const m of body.matchAll(/<(\/?)([A-Za-z]+)[^>]*?(\/?)>/g)) {
    const [, closing, name, selfClosing] = m;
    if (selfClosing) continue;
    if (closing) assert.equal(stack.pop(), name, `</${name}> closes the wrong element`);
    else stack.push(name);
  }
  assert.deepEqual(stack, [], 'every element is closed');
  const text_ = body.replace(/<[^>]*>/g, '');
  assert.doesNotMatch(text_, /&(?!amp;|lt;|gt;|quot;|apos;)/);
}

test('on macOS the login item is a LaunchAgent that runs the hub once at login @rule:hub.login.installed-at-login', () => {
  const { home, userHome, hub } = fresh();
  const item = hub.loginItem(hubArgs(userHome, 'darwin'));
  assert.equal(item.path, join(userHome, 'Library', 'LaunchAgents', 'dev.walkdown.hub.plist'));
  assert.equal(item.log, join(home, 'hub', 'hub.log'));
  assert.deepEqual(item.load, [['launchctl', 'bootstrap', 'gui/501', item.path]]);
  assert.deepEqual(item.unload, [['launchctl', 'bootout', 'gui/501/dev.walkdown.hub']]);

  const p = item.contents;
  assertWellFormed(p);
  assert.match(p, /<key>Label<\/key>\s*<string>dev\.walkdown\.hub<\/string>/);
  assert.match(
    p,
    /<key>ProgramArguments<\/key>\s*<array>\s*<string>\/opt\/node\/bin\/node<\/string>\s*<string>\/opt\/walkdown\/bin\/walkdown\.js<\/string>\s*<string>serve<\/string>\s*<\/array>/,
  );
  assert.match(p, new RegExp(`<key>WorkingDirectory</key>\\s*<string>${userHome}</string>`));
  assert.match(p, /<key>RunAtLoad<\/key>\s*<true\/>/);
  assert.match(p, /<key>AbandonProcessGroup<\/key>\s*<true\/>/);
  assert.doesNotMatch(p, /KeepAlive/, 'a hub that cannot bind must not loop');
  assert.match(p, /<key>SHELL<\/key>\s*<string>\/bin\/zsh<\/string>/);
  assert.match(p, new RegExp(`<key>StandardOutPath</key>\\s*<string>${item.log}</string>`));
  assert.match(p, new RegExp(`<key>StandardErrorPath</key>\\s*<string>${item.log}</string>`));
});

test('the plist escapes what XML would misread, and plutil accepts it where there is one', () => {
  const { root, userHome, hub } = fresh();
  const item = hub.loginItem({
    ...hubArgs(userHome, 'darwin'),
    script: '/opt/R&D <tools>/bin/walkdown.js',
  });
  assertWellFormed(item.contents);
  assert.match(item.contents, /<string>\/opt\/R&amp;D &lt;tools&gt;\/bin\/walkdown\.js<\/string>/);

  // plutil only reads the temporary file; it is absent off macOS, and then the hand check stands.
  const file = join(root, 'check.plist');
  writeFileSync(file, item.contents);
  const result = spawnSync('plutil', ['-lint', file], { encoding: 'utf8' });
  if (result.error?.code === 'ENOENT') return;
  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test('on Linux the login item is a systemd user unit that stops only the hub @rule:hub.login.installed-at-login', () => {
  const { home, userHome, hub } = fresh();
  const item = hub.loginItem({ ...hubArgs(userHome, 'linux'), args: ['serve', '50% off $HOME'] });
  assert.equal(item.path, join(userHome, '.config', 'systemd', 'user', 'walkdown-hub.service'));
  assert.deepEqual(item.load, [
    ['systemctl', '--user', 'daemon-reload'],
    ['systemctl', '--user', 'enable', '--now', 'walkdown-hub.service'],
  ]);
  assert.deepEqual(item.unload, [
    ['systemctl', '--user', 'disable', '--now', 'walkdown-hub.service'],
  ]);
  const u = item.contents;
  const log = join(home, 'hub', 'hub.log');
  assert.match(
    u,
    /^ExecStart=\/opt\/node\/bin\/node \/opt\/walkdown\/bin\/walkdown\.js serve "50%% off \$\$HOME"$/m,
  );
  assert.match(u, new RegExp(`^WorkingDirectory=${userHome}$`, 'm'));
  assert.match(u, /^Environment=SHELL=\/bin\/zsh$/m);
  assert.match(u, new RegExp(`^StandardOutput=append:${log}$`, 'm'));
  assert.match(u, new RegExp(`^StandardError=append:${log}$`, 'm'));
  assert.match(u, /^Restart=no$/m);
  assert.match(u, /^KillMode=process$/m, 'stopping the hub leaves the projects it started');
  assert.match(u, /^\[Install\]\nWantedBy=default\.target$/m);
});

test('other platforms, and missing paths, are refused with a sentence', () => {
  const { userHome, hub } = fresh();
  assert.throws(
    () => hub.loginItem(hubArgs(userHome, 'win32')),
    (e) => e.refused && /macOS \(launchd\) and Linux .* win32 is neither/.test(e.message),
  );
  assert.throws(
    () => hub.loginItem({ ...hubArgs(userHome, 'darwin'), node: 'node' }),
    (e) => e.refused && /absolute path of the node program/.test(e.message),
  );
  assert.throws(
    () => hub.loginItem({ ...hubArgs(undefined, 'darwin') }),
    (e) => e.refused && /home folder/.test(e.message),
  );
});

test('install writes the item and loads it; a second identical install changes nothing @rule:hub.login.installed-at-login', () => {
  for (const platform of ['darwin', 'linux']) {
    const { home, userHome, ran, exec, hub } = fresh();
    const args = { ...hubArgs(userHome, platform), exec };
    const item = hub.loginItem(args);
    assert.deepEqual(hub.installed({ userHome, platform }), { path: item.path, present: false });

    const first = hub.install(args);
    assert.equal(first.wrote, true);
    assert.equal(first.loaded, true);
    assert.equal(readFileSync(item.path, 'utf8'), item.contents);
    assert.equal(existsSync(join(home, 'hub')), true, 'the log folder is there for the system');
    assert.deepEqual(ran, item.load);
    assert.deepEqual(hub.installed({ userHome, platform }), { path: item.path, present: true });

    ran.length = 0;
    const second = hub.install(args);
    assert.equal(second.wrote, false);
    assert.equal(second.loaded, true);
    assert.deepEqual(ran, [item.check], 'already loaded: only asked');
  }
});

test('install over a changed item unloads the old one before loading the new @rule:hub.login.installed-at-login', () => {
  const { userHome, ran, exec, hub } = fresh();
  const args = { ...hubArgs(userHome, 'darwin'), exec };
  hub.install(args);
  ran.length = 0;
  const changed = { ...args, args: ['serve', '--quiet'] };
  const result = hub.install(changed);
  const item = hub.loginItem(changed);
  assert.equal(result.wrote, true);
  assert.deepEqual(ran, [...item.unload, ...item.load]);
  assert.equal(readFileSync(item.path, 'utf8'), item.contents);
});

test('an identical item that is not loaded is loaded again @rule:hub.login.installed-at-login', () => {
  const { userHome, ran, hub } = fresh();
  const notLoaded = (argv) => {
    ran.push(argv);
    return { status: argv[1] === 'print' ? 113 : 0, output: '' };
  };
  const args = { ...hubArgs(userHome, 'darwin'), exec: notLoaded };
  hub.install(args);
  ran.length = 0;
  const result = hub.install(args);
  const item = hub.loginItem(args);
  assert.equal(result.wrote, false);
  assert.equal(result.loaded, true);
  assert.deepEqual(ran, [item.check, ...item.load]);
});

test('a load that fails is reported, with what the system said', () => {
  const { userHome, hub } = fresh();
  const failing = () => ({ status: 5, output: 'Bootstrap failed: 5: Input/output error' });
  const result = hub.install({ ...hubArgs(userHome, 'darwin'), exec: failing });
  assert.equal(result.wrote, true);
  assert.equal(result.loaded, false);
  assert.match(result.output, /Bootstrap failed/);
});

test('uninstall unloads and removes the item, and says so when there is nothing to remove @rule:hub.login.installed-at-login', () => {
  const { userHome, ran, exec, hub } = fresh();
  const args = { ...hubArgs(userHome, 'darwin'), exec };
  const item = hub.loginItem(args);

  const absent = hub.uninstall({ userHome, platform: 'darwin', uid: 501, exec });
  assert.equal(absent.removed, false);
  assert.match(absent.note, /not installed to start at login/);
  assert.deepEqual(ran, [], 'nothing is run for an item that is not there');

  hub.install(args);
  ran.length = 0;
  const gone = hub.uninstall({ userHome, platform: 'darwin', uid: 501, exec });
  assert.equal(gone.removed, true);
  assert.equal(gone.unloaded, true);
  assert.deepEqual(ran, item.unload);
  assert.equal(existsSync(item.path), false);
  assert.equal(hub.installed({ userHome, platform: 'darwin' }).present, false);
});

test('hubLoginArgs names this node and this install of walkdown, serving @rule:hub.login.installed-at-login', () => {
  const args = hubLoginArgs();
  assert.equal(args.node, process.execPath);
  assert.match(args.script, /\/bin\/walkdown\.js$/);
  assert.equal(existsSync(args.script), true);
  assert.deepEqual(args.args, ['serve']);
  assert.equal(typeof args.userHome, 'string');
});

test('with the hub port in use, install registers the item and starts nothing, and says who holds it @rule:hub.login.installed-at-login', () => {
  const root = mkdtempSync(join(tmpdir(), 'wd-hub-login-held-'));
  roots.push(root);
  const userHome = join(root, 'person');
  const ran = [];
  const exec = (argv) => {
    ran.push(argv);
    return { status: 0, output: '' };
  };
  const hub = createHub({
    home: join(root, 'walkdown-home'),
    probe: { listening: () => [{ port: 4700, program: 'node', pid: 4242, address: '*' }] },
  });
  const args = { ...hubArgs(userHome, 'darwin'), exec };
  const result = hub.install(args);
  const item = hub.loginItem(args);
  assert.equal(result.wrote, true);
  assert.equal(result.loaded, false);
  assert.deepEqual(result.heldBy, { port: 4700, program: 'node', pid: 4242, usedBy: 'node' });
  assert.equal(existsSync(item.path), true, 'registered, so the next login starts it');
  assert.deepEqual(ran, [], 'nothing was loaded, so nothing was started');
  assert.match(result.note, /4700 is in use by node \(pid 4242\).*next login.*install again/);

  const other = join(root, 'other');
  const unnamed = createHub({
    home: join(other, 'walkdown-home'),
    probe: { listening: () => [{ port: 4700, program: null, pid: null, address: '*' }] },
  }).install({ ...hubArgs(join(other, 'person'), 'darwin'), exec });
  assert.equal(unnamed.heldBy.usedBy, 'unknown program');
  assert.equal(unnamed.heldBy.pid, null);
});
