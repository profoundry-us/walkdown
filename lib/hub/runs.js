/*
 * The note the hub keeps of what it started, one file per project under
 * `<home>/hub/run/`, and the log it reads back (ADR 0019 §5).
 *
 * A record names a process group by its leader's pid. Before that number is
 * signalled it must still be the group the record names, because a pid is
 * reused: after a reboot, or within one boot once the start command has
 * exited and left its apps running, the number may belong to somebody else's
 * process. So the record keeps two things, read once at the start: the boot
 * time it was written in, and the leader's start time as the system reports
 * it (`ps -o lstart= -p <pid>`). A record from another boot is stale, and so
 * is one whose leader now started at another time. Where the start time cannot
 * be read (the leader has exited and left its group, `ps` is not there, or the
 * record kept none), walkdown cannot tell, and signals nothing.
 *
 * A pid of 0 or 1 is never taken as a group at all: `kill(-0)` is the hub's
 * own group and `kill(-1)` is every process the account owns.
 */
import { execFileSync } from 'node:child_process';
import {
  closeSync,
  existsSync,
  fstatSync,
  openSync,
  readFileSync,
  readSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { uptime } from 'node:os';
import { dirname } from 'node:path';
import { ensureFolder, runFile } from './files.js';

export const TAIL_LINES = 20;
const TAIL_BYTES = 64 * 1024;
/** Wall-clock corrections move a worked-out boot time a little; a reboot moves it a lot. */
const BOOT_SLACK_MS = 120_000;

export const bootTime = () => Date.now() - uptime() * 1000;

/*
 * The start time is read in one locale and one zone, whoever asks: the hub
 * started at login and a command line in a terminal may have different ones,
 * and the same moment must read the same to both.
 */
const PS_ENV = { ...process.env, LC_ALL: 'C', LANG: 'C', TZ: 'UTC' };

/**
 * What the system says of a process's start: `read` with the time, `none`
 * when it says there is no such process, and `unreadable` when it could not
 * be asked (no `ps`, or it did not answer). `ps -p` exits 1 and prints
 * nothing for a pid that is not there, and that is the only answer taken to
 * mean "no such process".
 * @returns {{ state: 'read', at: string } | { state: 'none' } | { state: 'unreadable' }}
 */
function leaderStart(pid) {
  if (!Number.isInteger(pid) || pid <= 1) return { state: 'unreadable' };
  try {
    const out = execFileSync('ps', ['-o', 'lstart=', '-p', String(pid)], {
      encoding: 'utf8',
      env: PS_ENV,
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 3000,
    }).trim();
    return out ? { state: 'read', at: out } : { state: 'none' };
  } catch (error) {
    const e = /** @type {any} */ (error);
    const silent = !String(e?.stdout ?? '').trim();
    return e?.status === 1 && !e?.signal && silent ? { state: 'none' } : { state: 'unreadable' };
  }
}

/** A process's start time as the system reports it, or null where it cannot be read. */
export function startedAt(pid) {
  const leader = leaderStart(pid);
  return leader.state === 'read' ? leader.at : null;
}

/** Whether a process group of that number is there and may be signalled by this account. */
const groupExists = (pid) => {
  try {
    process.kill(-pid, 0);
    return true;
  } catch {
    // ESRCH: gone. EPERM: the number is another account's group now, so not ours.
    return false;
  }
};

/**
 * Whose the group a run record names is now:
 *
 *   gone     no such group, a record from another boot, or pid 0 or 1
 *   other    its leader started at another time than the record kept: the number is somebody else's
 *   unknown  the group is there, and its leader's start time cannot be read, or the record kept none
 *   ours     the leader's start time is the one the record kept, or the leader
 *            has exited and its group lives on
 *
 * Only `ours` is ever signalled.
 *
 * A leader that has exited: a start command that ends in `&` (or a wrapper
 * that forks and exits) leaves its servers in the group the shell led, with
 * no leader to ask. The system gives a pid to no new process while a group of
 * that number is alive, so the group is still the one the start made. What
 * this cannot see is narrower than what the check is for: the first group all
 * gone, the number given to a new group's leader, and that leader exited with
 * its children left behind, all since the record was kept.
 * @returns {'gone' | 'other' | 'unknown' | 'ours'}
 */
export function groupOwner(record) {
  if (!Number.isInteger(record?.pid) || record.pid <= 1) return 'gone';
  if (typeof record.boot === 'number' && Math.abs(bootTime() - record.boot) > BOOT_SLACK_MS)
    return 'gone';
  if (!groupExists(record.pid)) return 'gone';
  if (typeof record.started !== 'string' || !record.started) return 'unknown';
  const leader = leaderStart(record.pid);
  if (leader.state === 'none') return 'ours';
  if (leader.state === 'unreadable') return 'unknown';
  return leader.at === record.started ? 'ours' : 'other';
}

/** Whether the group a record names may still be the one walkdown started: ours, or not known not to be. */
export const groupHere = (record) => {
  const owner = groupOwner(record);
  return owner === 'ours' || owner === 'unknown';
};

/** The run record for a project, or null when there is none (or none that parses). */
export function readRun(home, name) {
  try {
    const record = JSON.parse(readFileSync(runFile(home, name), 'utf8'));
    return record && typeof record === 'object' ? record : null;
  } catch {
    return null;
  }
}

export function writeRun(home, name, record) {
  const path = runFile(home, name);
  ensureFolder(home, dirname(path));
  const temp = `${path}.${process.pid}.tmp`;
  writeFileSync(temp, `${JSON.stringify(record, null, 2)}\n`, { mode: 0o600 });
  renameSync(temp, path);
}

export const clearRun = (home, name) => rmSync(runFile(home, name), { force: true });

/** The last `lines` lines of a file, or null when there is none. */
export function tailOf(path, lines = TAIL_LINES) {
  if (!existsSync(path)) return null;
  const fd = openSync(path, 'r');
  let text;
  let cut;
  try {
    const size = fstatSync(fd).size;
    const length = Math.min(size, TAIL_BYTES);
    const buffer = Buffer.alloc(length);
    readSync(fd, buffer, 0, length, size - length);
    text = buffer.toString('utf8');
    cut = length < size;
  } finally {
    closeSync(fd);
  }
  const all = text.replace(/\n$/, '').split('\n');
  if (cut) all.shift();
  return all.slice(-lines).join('\n');
}
