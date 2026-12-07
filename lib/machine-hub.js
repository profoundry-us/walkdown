/*
 * The one door from walkdown to the machine hub (ADR 0019 §7).
 *
 * Everything under lib/hub/ knows nothing of blueprints, so this is where the
 * two meet: it says where the machine's home is, which checkout a project is,
 * and which pages count as pages under review. Nothing else in walkdown
 * imports lib/hub/, so lifting the hub out later means pointing this file at
 * it and nothing more.
 */

import { statSync } from 'node:fs';
import { request } from 'node:http';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listedBlueprints, loadBlueprint } from './blueprint.js';
import { HOST_SUFFIX, hostOrigin, targetAddress } from './blueprint-host.js';
import { HUB_HEADER, hubRequestHandler, TOKEN_HEADER } from './hub/http.js';
import { createHub } from './hub/index.js';
import {
  nameOf,
  readRegistry,
  registryEntry,
  registryPath,
  SPEC_FILE,
  walkdownHome,
} from './locations.js';

/** The hub for this machine: its records sit in hub.yml beside the registry. */
export const machineHub = () => createHub({ home: walkdownHome() });

/**
 * The checkout the registry gives a project of that label, or null. A project
 * is what a registry row calls `project` (ADR 0014); a scratch copy kept in no
 * repository, or a row with no checkout, is not one.
 */
export function projectFolder(name) {
  const row = readRegistry().rows.find(
    (r) => r?.registered && !r.ephemeral && r.checkout && String(r.project) === String(name),
  );
  return row ? registryEntry(row).checkout : null;
}

/**
 * What `hub.install()` needs to start THIS walkdown at login: this node, this
 * install's bin/walkdown.js, and a plain `serve`, which is the hub (§1). SHELL
 * and WALKDOWN_HOME travel with it because the system starts the hub without
 * the person's environment, and a hub reading another home would be another
 * machine's hub.
 */
export function hubLoginArgs() {
  const env = {};
  for (const key of ['SHELL', 'WALKDOWN_HOME']) if (process.env[key]) env[key] = process.env[key];
  return {
    node: process.execPath,
    script: fileURLToPath(new URL('../bin/walkdown.js', import.meta.url)),
    args: ['serve'],
    userHome: homedir(),
    env,
  };
}

/*
 * The hub's own host. The label `hub` is reserved: no blueprint is ever
 * served there, so the only page on this origin is the hub's, and its Origin
 * is what lets it confirm a command (lib/hub/http.js).
 */
export const HUB_HOST = `hub${HOST_SUFFIX}`;

const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]']);

/** A URL's host is this machine's loopback, by address or by a `.localhost` name. */
const isLoopbackName = (name) => LOOPBACK.has(name) || name.endsWith('.localhost');

/*
 * The walkdown extension's panel runs in an extension page (extension/
 * review.html), so its requests carry `chrome-extension://<id>`, and the id is
 * made up per install: the manifest pins no key. There is no telling our
 * extension from another by origin, so any extension's origin is a page
 * under review. That costs nothing a person has not already granted: an
 * extension allowed on every site can script the hub's own page directly.
 */
const EXTENSION = /^(chrome-extension:\/\/[a-p]{32}|moz-extension:\/\/[0-9a-f-]{36})$/;

/**
 * Who counts as a page under review on the server answering at a port, from
 * the registry (ADR 0019 §5): the server's own origins, each registered
 * blueprint's host, the loopback address of each blueprint's targets, and the
 * walkdown extension. Built again only when the registry or a blueprint's
 * spec changes, because a target's address needs its blueprint loaded.
 */
export function hubTrust({ cwd = process.cwd() } = {}) {
  let cache = { stamp: null, origins: new Set() };
  const mtime = (path) => statSync(path, { throwIfNoEntry: false })?.mtimeMs ?? 0;

  const reviewOrigins = (port) => {
    let listed = [];
    try {
      listed = listedBlueprints({ cwd });
    } catch {
      /* a registry that cannot be read leaves the server's own origins */
    }
    const stamp = [
      port,
      mtime(registryPath()),
      ...listed.map((p) => mtime(join(p.dir, SPEC_FILE))),
    ].join('|');
    if (stamp === cache.stamp) return cache.origins;
    const origins = new Set([...LOOPBACK].map((name) => new URL(`http://${name}:${port}`).origin));
    for (const p of listed) {
      for (const label of [p.id, nameOf(p.id)]) {
        if (String(label).toLowerCase() !== 'hub') origins.add(hostOrigin(label, port));
      }
      let targets = {};
      try {
        targets = loadBlueprint(p.dir, { cwd }).config?.runner?.targets ?? {};
      } catch {
        /* a blueprint that does not load names no app */
      }
      for (const target of Object.values(targets)) {
        try {
          const at = new URL(String(targetAddress(target, { id: p.id, port })));
          // An app on this machine only: a staging site is a page of the
          // internet, and the hub starts commands on this one.
          if (/^https?:$/.test(at.protocol) && isLoopbackName(at.hostname)) origins.add(at.origin);
        } catch {
          /* a target with no address names no page */
        }
      }
    }
    origins.delete(new URL(`http://${HUB_HOST}:${port}`).origin);
    cache = { stamp, origins };
    return origins;
  };

  return {
    hubHost: HUB_HOST,
    /** A Host header naming this server on its port: a loopback name, never a site's own. */
    isServerHost(host, port) {
      let at;
      try {
        at = new URL(`http://${host}`);
      } catch {
        return false;
      }
      if (at.username || at.password || at.pathname !== '/' || at.search || at.hash) return false;
      if ((at.port || '80') !== String(port)) return false;
      const name = at.hostname.replace(/\.$/, '');
      return LOOPBACK.has(name) || name.endsWith(HOST_SUFFIX);
    },
    isReviewOrigin(origin, port) {
      return EXTENSION.test(origin) || reviewOrigins(port).has(origin);
    },
  };
}

/** How a person confirms a project's commands at a terminal. */
const confirmCommand = (name) =>
  `walkdown hub confirm --project ${/^[\w.-]+$/.test(name) ? name : JSON.stringify(name)}`;

/** The hub's routes for `walkdown serve`: true when the request was the hub's to answer. */
export function hubRoutes({ cwd = process.cwd() } = {}) {
  return hubRequestHandler({ hub: machineHub(), trust: hubTrust({ cwd }), confirmCommand });
}

/**
 * Ask a RUNNING hub, as the command line does to start or stop a project.
 *
 * Why not run the command here: an agent's shell is often sandboxed, and a
 * process it spawns inherits the sandbox and dies with the session. The hub,
 * started by the person at login, is neither, so the command line hands it
 * the request with the token and the start outlives whoever asked (§5).
 *
 * Null means no hub answered - nothing listening, or a server on the port
 * that is not a hub (an older walkdown, someone's app) - and the caller may
 * fall back to the library. Anything that fails AFTER a hub has the request
 * throws instead: a start that timed out may still be running, and falling
 * back would start it twice.
 *
 * @param {string} path under /hub/api/, e.g. /hub/api/projects/shop/start
 * @param {{ method?: string, body?: object, port?: number, timeoutMs?: number }} [options]
 * @returns {Promise<{ status: number, body: any } | null>}
 */
export function askHub(path, { method = 'GET', body, port = 4700, timeoutMs = 60_000 } = {}) {
  const payload = body === undefined ? null : JSON.stringify(body);
  const headers = { [TOKEN_HEADER]: machineHub().token(), accept: 'application/json' };
  if (payload !== null || method !== 'GET') {
    headers['content-type'] = 'application/json';
    headers['content-length'] = String(Buffer.byteLength(payload ?? ''));
  }
  return new Promise((resolve, reject) => {
    const req = request({ host: '127.0.0.1', port, path, method, headers, agent: false }, (res) => {
      if (res.headers[HUB_HEADER] !== '1') {
        res.resume();
        return resolve(null);
      }
      let text = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => {
        text += chunk;
      });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode ?? 0, body: JSON.parse(text) });
        } catch {
          reject(
            new Error(`The hub on port ${port} answered ${path} with something that is not JSON.`),
          );
        }
      });
      res.on('error', reject);
    });
    req.setTimeout(timeoutMs, () =>
      req.destroy(
        new Error(`The hub on port ${port} did not answer ${path} within ${timeoutMs / 1000}s.`),
      ),
    );
    req.on('error', (err) => {
      const code = /** @type {any} */ (err).code;
      if (code === 'ECONNREFUSED' || code === 'EADDRNOTAVAIL' || code === 'EHOSTUNREACH')
        resolve(null);
      else reject(err);
    });
    req.end(payload ?? undefined);
  });
}
