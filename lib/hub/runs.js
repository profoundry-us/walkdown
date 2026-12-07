/*
 * The note the hub keeps of what it started, one file per project under
 * `<home>/hub/run/`, and the log it reads back (ADR 0019 §5).
 *
 * A record names a process group by its leader's pid. Before that number is
 * signalled it must still be the group the record names, because a pid is
 * reused: after a reboot the number belongs to somebody else's process. The
 * record keeps the boot time it was written in, and a record from another
 * boot is stale. A pid of 0 or 1 is never taken as a group at all:
 * `kill(-0)` is the hub's own group and `kill(-1)` is every process the
 * account owns. A pid reused within one boot is not caught: that needs the
 * process's start time, which only `ps` will tell, and was left for now.
 */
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

/** Whether the process group a run record names is still there, and still that one. */
export function groupAlive(record) {
  if (!Number.isInteger(record?.pid) || record.pid <= 1) return false;
  if (typeof record.boot === 'number' && Math.abs(bootTime() - record.boot) > BOOT_SLACK_MS)
    return false;
  try {
    process.kill(-record.pid, 0);
    return true;
  } catch {
    // ESRCH: gone. EPERM: the number is another account's group now, so not ours.
    return false;
  }
}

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
