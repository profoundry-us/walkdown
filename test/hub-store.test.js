/*
 * hub.yml: read, written atomically, and never overwritten when it is broken
 * (ADR 0019 §3). Each test names the rule it checks with an @rule: tag, where one fits.
 */
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { createHub } from '../lib/hub/index.js';
import { LOCK_STALE_MS, lockFile, readHub, writeHub } from '../lib/hub/store.js';

const homes = [];
after(() => {
  for (const h of homes) rmSync(h, { recursive: true, force: true });
});
const home = () => {
  const h = mkdtempSync(join(tmpdir(), 'wd-hub-'));
  homes.push(h);
  return h;
};
const hubAt = (h) =>
  createHub({ home: h, probe: { listening: () => [], folderExists: () => true } });

test('a missing hub.yml is an empty hub @rule:hub.separable.review-without-the-hub', () => {
  assert.deepEqual(readHub(home()), { projects: {}, standard_ports: [], claims: [] });
});

test('hub.yml begins with a comment saying what it is and who writes it', () => {
  const h = home();
  hubAt(h).setProject('shop', { folder: '/work/shop' });
  const text = readFileSync(join(h, 'hub.yml'), 'utf8');
  assert.match(text.split('\n')[0], /^# /);
  assert.match(text, /`walkdown hub` writes this file/);
});

test('a file that does not parse is refused by name and left exactly as it was', () => {
  const h = home();
  const path = join(h, 'hub.yml');
  const broken = 'projects:\n  shop: {folder: [unclosed\n';
  writeFileSync(path, broken);
  const hub = hubAt(h);
  for (const attempt of [
    () => hub.projects(),
    () => hub.setProject('shop', { folder: '/work/shop' }),
    () => hub.addStandard(7777, 'x'),
  ]) {
    assert.throws(attempt, (e) => {
      assert.equal(e.refused, true);
      assert.ok(e.message.includes(path), `names the file: ${e.message}`);
      return true;
    });
  }
  assert.equal(readFileSync(path, 'utf8'), broken);
});

test('a file that is not a map is refused too', () => {
  const h = home();
  writeFileSync(join(h, 'hub.yml'), '- just\n- a list\n');
  assert.throws(
    () => readHub(h),
    (e) => e.refused === true && e.message.includes('hub.yml'),
  );
});

test('a write leaves no temporary file behind and keeps keys it does not know', () => {
  const h = home();
  writeFileSync(
    join(h, 'hub.yml'),
    'projects:\n  shop:\n    folder: /work/shop\n    confirmed: [abc]\nfuture: {kept: true}\n',
  );
  const hub = hubAt(h);
  hub.setRange('shop', 4800);
  assert.deepEqual(readdirSync(h), ['hub.yml']);
  const after = readHub(h);
  assert.deepEqual(after.future, { kept: true });
  assert.deepEqual(after.projects.shop.confirmed, ['abc']);
  assert.equal(after.projects.shop.range, 4800);
});

test('writeHub creates the home folder when it is not there yet', () => {
  const h = join(home(), 'not', 'yet');
  writeHub(h, { projects: {}, standard_ports: [], claims: [] });
  assert.deepEqual(readdirSync(h), ['hub.yml']);
});

test('a hub writes only inside the home it was given @rule:hub.machine.kept-on-the-machine', () => {
  const a = home();
  const b = home();
  hubAt(a).setProject('shop', { folder: '/work/shop' });
  assert.deepEqual(readdirSync(b), []);
  assert.deepEqual(hubAt(b).projects(), []);
});

test('a lock left by a process that is gone, or one far older than any change takes, is taken over; a live one is waited on and then refused', () => {
  const h = home();
  const hub = hubAt(h);
  hub.setProject('shop', { folder: '/work/shop' });
  const lock = lockFile(h);
  const gone = Number(
    execFileSync(process.execPath, ['-e', 'process.stdout.write(String(process.pid))'], {
      encoding: 'utf8',
    }),
  );
  writeFileSync(lock, `${gone} 2026-12-07T00:00:00.000Z\n`);
  hub.setProject('blog', { folder: '/work/blog' });
  assert.equal(existsSync(lock), false, 'taken over, and let go after');

  // A live process that holds the lock is waited on.
  const holder = spawn('sleep', ['30'], { stdio: 'ignore' });
  try {
    writeFileSync(lock, `${holder.pid} now\n`);
    const old = (Date.now() - LOCK_STALE_MS - 5000) / 1000;
    utimesSync(lock, old, old);
    hub.setProject('old', { folder: '/work/old' });
    assert.equal(existsSync(lock), false, 'older than any change takes: taken over');

    writeFileSync(lock, `${holder.pid} now\n`);
    const before = readFileSync(join(h, 'hub.yml'), 'utf8');
    const began = Date.now();
    assert.throws(
      () => hub.setProject('late', { folder: '/work/late' }),
      (e) => e.refused && /Another walkdown is changing .*hub\.yml/.test(e.message),
    );
    assert.ok(Date.now() - began >= 4000, 'it waited first');
    assert.equal(readFileSync(join(h, 'hub.yml'), 'utf8'), before, 'nothing was changed');
    assert.equal(existsSync(lock), true, "another's lock is left as it is");
  } finally {
    holder.kill('SIGKILL');
  }
});
