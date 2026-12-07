/*
 * Where the hub keeps what is not a record: the token, each project's log and
 * the note of what the hub started (ADR 0019 §5). They sit under `<home>/hub/`,
 * beside hub.yml and never inside it, because they change every start and are
 * the hub's own business, not something a person sets.
 *
 * The folder is made 0700: it holds the token that proves a request came from
 * this account, and logs that may print a project's secrets.
 *
 * A project's name becomes a file name through encodeURIComponent. A project
 * may be called anything on one line, and "../shop" as a bare file name would
 * put its log beside hub.yml.
 */
import { chmodSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

export const hubFolder = (home) => join(home, 'hub');

const fileName = (name) => encodeURIComponent(String(name));

export const logFile = (home, name) => join(hubFolder(home), 'logs', `${fileName(name)}.log`);
export const runFile = (home, name) => join(hubFolder(home), 'run', `${fileName(name)}.json`);
export const tokenFile = (home) => join(hubFolder(home), 'token');

/**
 * The hub's own log, when the system starts it at login. It is not under
 * logs/ because that folder is keyed by project name, and a project called
 * "hub" would share its file.
 */
export const hubLogFile = (home) => join(hubFolder(home), 'hub.log');

/** Make a folder under the hub's, and the hub's own, readable by this account only. */
export function ensureFolder(home, path = hubFolder(home)) {
  mkdirSync(path, { recursive: true, mode: 0o700 });
  chmodSync(hubFolder(home), 0o700);
  return path;
}
