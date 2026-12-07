/*
 * Each blueprint's own host name, and where a blueprint served by walkdown
 * lives (ADR 0019 §2).
 *
 * One `walkdown serve` answers for every registered blueprint. A request names
 * its blueprint with `?bp=`, and a page a browser loads inside a frame cannot
 * carry that: its own links and scripts start at `/`. So the host names it
 * instead - `<id>.walkdown.localhost:<port>` - which every browser, Node and
 * curl already resolve to the loopback address with no setup.
 *
 * This repository's app IS its own as-built pages, and its `local` target
 * named `http://localhost:4700` for them. When the server on 4700 had been
 * started over another project, the panel loaded this blueprint and then
 * asked 4700 for its app and got the other project's (2026-12-05).
 * `served_by: walkdown` says the app is this blueprint's own pages on
 * whichever walkdown answers, and the address is worked out from the
 * blueprint's ID on this machine and the port that answered - an ID is
 * written in no repository, and a scratch copy's server is then its own
 * pages with nothing to retarget.
 *
 * `base_url` stays beside it, untouched. It is the name a run records and
 * status matches a verdict by (lib/status.js), so it is identity and never
 * an address to load: every reader that LOADS a target goes through
 * `targetAddress` below, and every reader that RECORDS or MATCHES one reads
 * `base_url` as it always has.
 */

/** What a blueprint's host name ends with. */
export const HOST_SUFFIX = '.walkdown.localhost';

/** The values `served_by` may hold. One, for now: the app is walkdown's own pages. */
export const SERVED_BY = ['walkdown'];

/**
 * The blueprint a Host header names - its first label, lower-cased as a
 * browser sends it - or null for any host that is not a blueprint's
 * (`localhost`, `127.0.0.1`, `[::1]`, an app's own name).
 *
 * @param {string | null | undefined} host
 */
export function hostLabel(host) {
  if (!host) return null;
  const name = String(host).toLowerCase().replace(/:\d+$/, '').replace(/\.$/, '');
  if (!name.endsWith(HOST_SUFFIX)) return null;
  const label = name.slice(0, -HOST_SUFFIX.length);
  return label || null;
}

/** A blueprint's own origin on the server answering at `port`. */
export const hostOrigin = (id, port) => `http://${String(id).toLowerCase()}${HOST_SUFFIX}:${port}`;

/** The app a target names, `app: web`, or null. */
export const appOf = (target) =>
  typeof target?.app === 'string' && target.app.trim() ? target.app.trim() : null;

/**
 * The address to LOAD for a target: its `base_url`, for a target
 * `served_by: walkdown` this blueprint's own host on the server answering, and
 * for a target that names an app (`app: web`) the address this machine's hub
 * gives that app for the blueprint's project (ADR 0019 §4). Null where there
 * is nothing to load. Never what a record carries - that is `base_url`,
 * always.
 *
 * Without an ID or a port to work from (a command with no server in hand),
 * a served target falls back to its `base_url`, which is what it meant
 * before it said who serves it.
 *
 * This file knows nothing of the hub. A target that names an app is answered
 * by `appAt(project, app)`, which the caller hands in (lib/machine-hub.js
 * builds it), and is null with none. A machine that does not know the app
 * has no address for it, and the target loads nothing.
 *
 * @param {Record<string, any> | null | undefined} target
 * @param {{
 *   id?: string | null,
 *   port?: number | string | null,
 *   project?: string | null,
 *   appAt?: ((project: string, app: string) => string | null) | null,
 * }} [at]
 */
export function targetAddress(
  target,
  { id = null, port = null, project = null, appAt = null } = {},
) {
  if (!target) return null;
  const app = appOf(target);
  if (app) return project && appAt ? appAt(project, app) : null;
  if (target.served_by === 'walkdown' && id && port) return hostOrigin(id, port);
  return target.base_url ? String(target.base_url) : null;
}
