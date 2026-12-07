/*
 * hub.yml: what the machine hub remembers (ADR 0019 §3), read and written here
 * and nowhere else.
 *
 * The file is YAML a person can read and fix by hand, keyed by project name,
 * because the day a range is wrong the person will be looking at this file and
 * not at a database. `walkdown hub` is how it is written; nothing in it is read
 * from a repository.
 *
 * Two decisions worth keeping:
 *
 *  - A file that does not parse is REFUSED, never read as empty. Reading it as
 *    empty and then writing the first change over it would turn one stray
 *    colon into every range, app and claim on the machine gone, with nothing
 *    saying so.
 *  - Writes go to a temporary file and are renamed over hub.yml. The hub is
 *    written by agents in several worktrees at once, and a reader that meets a
 *    half-written file would meet exactly the refusal above, for no fault of
 *    the person's.
 *
 *  - Every change is made under a lock (`hub.yml.lock`, beside it). An
 *    atomic write keeps a reader from meeting half a file, and does nothing
 *    for two writers: each reads, changes its copy and writes it, and the
 *    second write puts back the record as it was before the first. Two
 *    worktrees claiming at once were given the same port that way, and one
 *    claim was lost.
 *
 * Keys this version does not know are carried through unchanged, so a newer
 * hub's records survive an older one's write.
 */
import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
  writeSync,
} from 'node:fs';
import { join } from 'node:path';
import { parse, stringify } from '../../vendor/yaml.js';
import { refuse } from './refuse.js';

export const HUB_FILE = 'hub.yml';

const HEADER = [
  "# The machine hub's record of this machine: each project's port range, its",
  '# apps, its start and stop commands, the ports handed to worktrees, and the',
  '# ports this machine treats as standard.',
  '#',
  '# `walkdown hub` writes this file. It is safe to read, and to fix by hand when a',
  '# command cannot; comments you add are not kept the next time walkdown writes it.',
  '',
].join('\n');

/**
 * What hub.yml holds. `projects` is keyed by project name; `standard_ports`
 * are the machine's own additions; `claims` are ports handed out of a pool.
 * @typedef {{ projects: Record<string, any>, standard_ports: any[], claims: any[], [key: string]: any }} HubData
 */

export const hubFile = (home) => join(home, HUB_FILE);

/** The records on this machine. A missing file is an empty hub. */
export function readHub(home) {
  const path = hubFile(home);
  if (!existsSync(path)) return { projects: {}, standard_ports: [], claims: [] };
  let parsed;
  try {
    parsed = parse(readFileSync(path, 'utf8'));
  } catch (e) {
    throw refuse(
      `${path} cannot be read as YAML (${firstLine(e.message)}). The hub leaves it as it is; fix the file, or move it away to start the machine's hub afresh.`,
    );
  }
  if (parsed == null) return { projects: {}, standard_ports: [], claims: [] };
  if (typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw refuse(
      `${path} should hold a map of "projects", "standard_ports" and "claims", and does not. The hub leaves it as it is; fix the file, or move it away to start afresh.`,
    );
  }
  return {
    ...parsed,
    projects: isMap(parsed.projects) ? parsed.projects : {},
    standard_ports: Array.isArray(parsed.standard_ports) ? parsed.standard_ports : [],
    claims: Array.isArray(parsed.claims) ? parsed.claims : [],
  };
}

/** Write the records, atomically. Empty lists are left out so a new hub reads short. */
export function writeHub(home, data) {
  const { projects, standard_ports, claims, ...rest } = data;
  const out = { projects };
  if (standard_ports?.length) out.standard_ports = standard_ports;
  if (claims?.length) out.claims = claims;
  Object.assign(out, rest);

  mkdirSync(home, { recursive: true });
  const path = hubFile(home);
  const temp = `${path}.${process.pid}.${Date.now()}.tmp`;
  try {
    writeFileSync(temp, HEADER + stringify(out));
    renameSync(temp, path);
  } catch (e) {
    rmSync(temp, { force: true });
    throw e;
  }
  return path;
}

/*
 * THE LOCK. A file beside hub.yml, made with `wx` (create, and fail if it is
 * there), holding the pid of the process that took it. Whoever makes it holds
 * the lock; whoever finds it there waits and tries again, for up to
 * LOCK_WAIT_MS, then is refused with a sentence.
 *
 * A lock is held for one read, a change in memory and one write: milliseconds.
 * Nothing slow is done under it (claims.js asks the system what is listening
 * before it takes the lock). So a lock still there after LOCK_STALE_MS was left
 * by a process that died holding it (a crash, a kill -9) and is taken over; so
 * is one whose process is gone, at once. Ten seconds is far past any honest
 * hold, and short enough that a person who meets the refusal and runs the
 * command again finds the lock taken over. The pid alone is not trusted for
 * staleness either way, because a pid is reused.
 *
 * The lock is per process and re-entrant: a change that updates again from
 * inside (none does today) waits on nobody.
 */
const LOCK_WAIT_MS = 5000;
export const LOCK_STALE_MS = 10_000;
export const lockFile = (home) => `${hubFile(home)}.lock`;

/** How many times this process holds each home's lock. */
const holding = new Map();

const pause = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

/** Whether the lock's text names a process that is gone, or the file is old. */
function staleLock(path, text) {
  const age = Date.now() - (statSync(path, { throwIfNoEntry: false })?.mtimeMs ?? Date.now());
  if (age > LOCK_STALE_MS) return true;
  const pid = Number(String(text).split(/\s/)[0]);
  if (!Number.isInteger(pid) || pid <= 0) return age > 1000; // being written, or not ours
  try {
    process.kill(pid, 0);
    return false;
  } catch (e) {
    return /** @type {any} */ (e).code === 'ESRCH';
  }
}

function takeLock(home) {
  const path = lockFile(home);
  mkdirSync(home, { recursive: true });
  const deadline = Date.now() + LOCK_WAIT_MS;
  for (;;) {
    try {
      const fd = openSync(path, 'wx', 0o600);
      try {
        writeSync(fd, `${process.pid} ${new Date().toISOString()}\n`);
      } finally {
        closeSync(fd);
      }
      return;
    } catch (e) {
      if (/** @type {any} */ (e).code !== 'EEXIST') throw e;
    }
    let text = '';
    try {
      text = readFileSync(path, 'utf8');
    } catch {
      continue; // let go between the two calls: try again at once
    }
    if (staleLock(path, text)) {
      // Taken over only if it is still the lock judged stale, so two takers
      // never both remove one another's fresh lock.
      try {
        if (readFileSync(path, 'utf8') === text) rmSync(path, { force: true });
      } catch {}
      continue;
    }
    if (Date.now() > deadline) {
      throw refuse(
        `Another walkdown is changing ${hubFile(home)} (pid ${String(text).split(/\s/)[0] || 'unknown'} holds ${path}), and it did not finish within ${LOCK_WAIT_MS / 1000}s. Nothing was changed; try again. A lock older than ${LOCK_STALE_MS / 1000}s is taken over.`,
      );
    }
    pause(10 + Math.floor(Math.random() * 20));
  }
}

/**
 * Read, let `change` alter the records, and write them back, all under the
 * lock, so no other process's change lands between the read and the write.
 * Whatever `change` returns is handed on, so a caller can say what it did. A
 * refusal thrown from inside leaves the file untouched.
 */
export function updateHub(home, change) {
  const held = holding.get(home) ?? 0;
  if (!held) takeLock(home);
  holding.set(home, held + 1);
  try {
    const data = readHub(home);
    const result = change(data);
    writeHub(home, data);
    return result;
  } finally {
    holding.set(home, held);
    if (!held) {
      holding.delete(home);
      rmSync(lockFile(home), { force: true });
    }
  }
}

const isMap = (v) => v && typeof v === 'object' && !Array.isArray(v);
const firstLine = (s) => String(s).split('\n')[0];
