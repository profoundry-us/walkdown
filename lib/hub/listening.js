/*
 * What is listening on this machine now, and whether one port answers.
 *
 * The system is asked with lsof, the one tool macOS and Linux both ship that
 * names the program behind a port. Everything else (ss, netstat) answers for
 * one system only, or leaves the program out. Its answer is read in field
 * form (`-F`), one tagged line each, because the default columns put the
 * program's name first and it may hold spaces ("Google Chrome Helper"); a
 * parser of columns reads the wrong word as the pid on exactly the machines
 * that most need the answer.
 *
 * A machine that cannot say (no lsof, a failing lsof, Windows) answers an
 * empty list WITH a reason, and the caller shows the reason. An empty list
 * that looked like "nothing is listening" would let a port be handed out
 * that something is already using, which is the failure the hub exists for.
 */
import { execFileSync } from 'node:child_process';
import net from 'node:net';
import { isPort } from './ranges.js';

/** @typedef {{ port: number, program: string | null, pid: number | null, address: string }} Listener */

/**
 * Parse `lsof -F pcn` output. Defensive: a line it does not understand is
 * skipped, and a port seen on several descriptors of one process is one entry.
 * @returns {Listener[]}
 */
export function parseLsof(text) {
  const found = new Map();
  let pid = null;
  let program = null;
  for (const line of String(text).split('\n')) {
    const tag = line[0];
    const value = line.slice(1);
    if (tag === 'p') {
      pid = Number(value) || null;
      program = null;
    } else if (tag === 'c') {
      program = value || null;
    } else if (tag === 'n') {
      const m = value.match(/^(.*):(\d+)$/);
      if (!m) continue;
      const port = Number(m[2]);
      const address = m[1].replace(/^\[|\]$/g, '') || '*';
      found.set(`${port}|${pid}|${address}`, { port, program, pid, address });
    }
  }
  return [...found.values()].sort((a, b) => a.port - b.port || (a.pid ?? 0) - (b.pid ?? 0));
}

/**
 * Ask the system. Never throws: `unavailable` says why the list may be short.
 * @returns {{ list: Listener[], unavailable: string | null }}
 */
export function readListening() {
  if (process.platform !== 'darwin' && process.platform !== 'linux') {
    return {
      list: [],
      unavailable: `walkdown asks lsof which ports are in use, and lsof is not used on ${process.platform}.`,
    };
  }
  try {
    const out = execFileSync('lsof', ['-nP', '+c', '0', '-iTCP', '-sTCP:LISTEN', '-F', 'pcn'], {
      encoding: 'utf8',
      timeout: 5000,
      maxBuffer: 32 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return { list: parseLsof(out), unavailable: null };
  } catch (e) {
    // lsof exits 1 and prints nothing when it finds nothing, which is an answer.
    if (e.status === 1 && !String(e.stdout ?? '').trim()) return { list: [], unavailable: null };
    if (e.code === 'ENOENT') {
      return {
        list: [],
        unavailable: 'lsof is not installed, so walkdown cannot see which ports are in use.',
      };
    }
    const partial = parseLsof(e.stdout ?? '');
    return {
      list: partial,
      unavailable: `lsof did not finish (${String(e.message).split('\n')[0]}), so the list of ports in use may be short.`,
    };
  }
}

/**
 * Whether a TCP connection to the port succeeds on either loopback address
 * within `timeoutMs`. Both are tried because Node resolves `localhost` to ::1
 * and many servers listen on 127.0.0.1 only (ADR 0019 §2): an app that is up
 * on one of the two is up.
 * @returns {Promise<boolean>}
 */
export function isUp(port, timeoutMs = 300) {
  if (!isPort(port)) return Promise.resolve(false);
  return new Promise((resolve) => {
    const sockets = [];
    let failed = 0;
    let done = false;
    const finish = (ok) => {
      if (done) return;
      if (!ok && ++failed < 2) return;
      done = true;
      for (const s of sockets) s.destroy();
      resolve(ok);
    };
    for (const host of ['127.0.0.1', '::1']) {
      const socket = net.connect({ port, host });
      sockets.push(socket);
      let settled = false;
      const once = (ok) => {
        if (settled) return;
        settled = true;
        finish(ok);
      };
      socket.setTimeout(timeoutMs);
      socket.once('connect', () => once(true));
      socket.once('timeout', () => once(false));
      socket.once('error', () => once(false));
    }
  });
}
