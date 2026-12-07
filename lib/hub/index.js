/*
 * The machine hub's library: ports, apps and the record of them (ADR 0019).
 *
 * THIS FOLDER IMPORTS NOTHING FROM THE REST OF WALKDOWN, and a test reads every
 * file in it to say so. The reason is §7: the hub was built inside walkdown so
 * it could be tried, and built to be lifted out into another program. The day
 * one file here reaches for `../locations.js`, lifting it out becomes a
 * rewrite, and nothing would have said so at the moment it happened. What it
 * may import is Node and the vendored YAML parser, which travels with it.
 *
 * `home` is the folder that holds hub.yml (in walkdown, ~/.walkdown). It is a
 * parameter, never read from the environment here, so a test points the whole
 * hub at a temporary folder and nothing can write to the person's own by
 * accident.
 *
 * `probe` is how a test replaces what looks at or changes the real machine:
 * `listening()` (what has a port open), `folderExists(path)`, `spawn` (how a
 * start or stop command is run) and `exec(argv)` (how launchctl or systemctl
 * is run when installing at login). Everything else is read from hub.yml.
 *
 * `shell` is the argv a command is handed to. The default is the person's
 * login shell, interactive, so a command runs as it would in a new terminal
 * tab, with their PATH and version managers; tests pass ['/bin/sh', '-c'].
 *
 * The hub is assembled from parts that each add methods to one object, so the
 * parts that start and stop processes can join it from files of their own.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { claimsApi } from './claims.js';
import { commandsApi } from './commands.js';
import { isUp, readListening } from './listening.js';
import { loginApi } from './login.js';
import { portsApi } from './ports.js';
import { projectsApi } from './projects.js';
import { spanOf } from './ranges.js';
import { refuse } from './refuse.js';
import { runningApi } from './running.js';
import { standardsApi } from './standards.js';
import { readHub, updateHub } from './store.js';
import { tokenApi } from './token.js';

/**
 * @param {{ home: string, hubPort?: number, shell?: string[],
 *   probe?: { listening?: () => any[], folderExists?: (path: string) => boolean,
 *     spawn?: typeof spawn, exec?: (argv: string[]) => { status: number, output: string } } }} options
 */
export function createHub({
  home,
  hubPort = 4700,
  probe = {},
  shell = [process.env.SHELL || '/bin/sh', '-l', '-i', '-c'],
}) {
  if (typeof home !== 'string' || !home)
    throw new Error('createHub needs the folder that holds hub.yml.');
  if (!Array.isArray(shell) || !shell.length || !shell.every((w) => typeof w === 'string' && w))
    throw refuse('The shell a command runs in is a list of words, its program first.');

  const ctx = {
    home,
    hubPort,
    hubSpan: spanOf(hubPort),
    shell,
    probe: { folderExists: (p) => existsSync(p), spawn, ...probe },
    read: () => readHub(home),
    update: (change) => updateHub(home, change),
    /** @type {any} */
    hub: {},
  };
  const hub = ctx.hub;

  function listening() {
    if (ctx.probe.listening) {
      listening.unavailable = null;
      return ctx.probe.listening();
    }
    const { list, unavailable } = readListening();
    listening.unavailable = unavailable;
    return list;
  }
  /** Why the last `listening()` may be short, or null. */
  listening.unavailable = /** @type {string | null} */ (null);

  Object.assign(
    hub,
    projectsApi(ctx),
    commandsApi(ctx),
    claimsApi(ctx),
    standardsApi(ctx),
    portsApi(ctx),
    runningApi(ctx),
    tokenApi(ctx),
    loginApi(ctx),
    { listening, isUp },
  );
  return hub;
}
