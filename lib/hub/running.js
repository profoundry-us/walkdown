/*
 * Starting and stopping a project, and whether it is up (ADR 0019 §5).
 *
 * "Up" is only whether the app's ports answer, whoever started them. What the
 * hub started is a separate fact, kept in `<home>/hub/run/<project>.json`, and
 * it is what lets walkdown refuse to stop what it did not start: no record, no
 * stop. Nothing here ever restarts anything.
 *
 * Decisions worth keeping:
 *
 *  - The command runs through the person's login shell (`ctx.shell`), the way a
 *    new terminal tab would, so their PATH and version managers apply. A plain
 *    `sh -c` from a hub started at login finds neither `node` from nvm nor
 *    `bundle` from rbenv.
 *  - It runs DETACHED, in a process group of its own, with its output in a
 *    file rather than a pipe, and unref'd: the app survives the hub (or the
 *    agent that asked) going away. The stop command runs detached too, for a
 *    different reason: an interactive shell that shares a terminal with the
 *    hub takes that terminal's foreground, and the hub is stopped by SIGTTOU.
 *  - A stop by signal goes to the whole process group, because a start
 *    command is usually a wrapper (`npm run dev`, `bin/dev`) and its children
 *    are the ones holding the ports.
 *  - Before signalling a group, the record must still be the one it names
 *    (runs.js says how that is checked).
 *  - The run record is cleared only once what it names has stopped. Clearing
 *    it while the group still runs would take away the one way walkdown can
 *    stop it.
 */
import { closeSync, existsSync, openSync, writeSync } from 'node:fs';
import { dirname } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { ensureFolder, logFile } from './files.js';
import { isUp } from './listening.js';
import { refuse } from './refuse.js';
import { bootTime, clearRun, groupAlive, readRun, TAIL_LINES, tailOf, writeRun } from './runs.js';

const STEP_MS = 100;

/** Check until it holds or the time is up. */
async function until(check, deadline) {
  for (;;) {
    if (await check()) return true;
    const left = deadline - Date.now();
    if (left <= 0) return false;
    await sleep(Math.min(STEP_MS, left));
  }
}

export function runningApi(ctx) {
  const run = {
    read: (name) => readRun(ctx.home, name),
    write: (name, record) => writeRun(ctx.home, name, record),
    clear: (name) => clearRun(ctx.home, name),
  };

  const find = (name) => {
    const project = ctx.hub.projects().find((p) => p.name === name);
    if (!project) throw refuse(`The hub knows no project called "${name}".`);
    return project;
  };

  const appsOf = (project) =>
    Promise.all(
      project.apps.map(async (a) => ({
        name: a.name,
        port: a.port,
        up: a.port !== null && (await isUp(a.port)),
      })),
    );
  const allUp = (apps) => apps.length > 0 && apps.every((a) => a.up);
  const noneUp = (apps) => apps.every((a) => !a.up);

  const describe = (c) =>
    `\`${c.start}\`${c.stop ? `, stopped with \`${c.stop}\`` : ''}, run in ${c.in}`;

  /** Refuse a command a person has not confirmed, saying exactly what waits. */
  const mustBeConfirmed = (name, c, doing) => {
    if (c.confirmed) return;
    const error = refuse(
      `${name}'s commands are ${describe(c)}. They wait for a person to confirm them on this machine before walkdown will ${doing} it; nothing was run.`,
    );
    /** @type {any} */ (error).unconfirmed = true;
    throw error;
  };

  /** Run a command the way a start runs it, its output added to the log. */
  const launch = (command, cwd, log, flag, detached) => {
    ensureFolder(ctx.home, dirname(log));
    const fd = openSync(log, flag, 0o600);
    try {
      writeSync(fd, `[walkdown] ${new Date().toISOString()} in ${cwd}: ${command}\n`);
      const [program, ...rest] = ctx.shell;
      return ctx.probe.spawn(program, [...rest, command], {
        cwd,
        detached,
        stdio: ['ignore', fd, fd],
        env: process.env,
      });
    } finally {
      closeSync(fd);
    }
  };

  /** A spawn that failed has no pid and says why in an 'error' event, later. */
  const spawnFailure = async (child) => {
    if (child.pid) return null;
    return Promise.race([
      new Promise((resolve) => child.once('error', resolve)),
      sleep(1000).then(() => new Error('no process was created')),
    ]);
  };

  const mustHaveFolder = (name, c) => {
    if (!c.in || !existsSync(c.in)) {
      throw refuse(
        `${name}'s commands run in ${c.in ?? 'its folder'}, which does not exist on this machine. Set the project's folder, or the folder the commands run in.`,
      );
    }
  };

  const api = {
    /** The end of a project's log, or null. */
    tail: (name, lines = TAIL_LINES) => tailOf(logFile(ctx.home, name), lines),

    /**
     * Whether a project is up, and whether walkdown started what is running.
     * `startedHere` holds while the group walkdown started is alive, or its
     * ports answer after it exited (a start command that hands its apps to a
     * daemon, as `docker compose up -d` does); `pid` only while it is alive.
     */
    async status(name) {
      const project = find(name);
      const apps = await appsOf(project);
      const record = run.read(name);
      const alive = !!record && groupAlive(record);
      const startedHere = !!record && (alive || apps.some((a) => a.up));
      return {
        project,
        apps,
        up: allUp(apps),
        startedHere,
        since: startedHere ? (record.at ?? null) : null,
        pid: alive ? record.pid : null,
      };
    },

    async start(name, { wait = 20000 } = {}) {
      const project = find(name);
      const c = project.commands;
      if (!c) {
        throw refuse(
          `${name} has no start command, so walkdown has nothing to run. Set one, and have a person confirm it.`,
        );
      }
      mustBeConfirmed(name, c, 'start');
      mustHaveFolder(name, c);

      const before = await appsOf(project);
      if (allUp(before)) {
        return {
          started: false,
          already: true,
          up: true,
          apps: before,
          tail: null,
          exited: null,
          note: null,
        };
      }
      const previous = run.read(name);
      if (previous && groupAlive(previous)) {
        const error = refuse(
          `walkdown started ${name} at ${previous.at} and it is still running (process group ${previous.pid}), though not every port answers. Stop it before starting it again.`,
        );
        /** @type {any} */ (error).running = true;
        throw error;
      }

      const log = logFile(ctx.home, name);
      const child = launch(c.start, c.in, log, 'w', true);
      const failure = await spawnFailure(child);
      if (failure) {
        throw refuse(
          `walkdown could not run ${ctx.shell[0]} to start ${name} (${failure.code ?? failure.message}).`,
        );
      }
      /** @type {{ code: number | null, signal: string | null } | null} */
      let exited = null;
      child.once('exit', (code, signal) => {
        exited = { code, signal };
      });
      child.once('error', () => {});
      child.unref();
      const at = new Date().toISOString();
      run.write(name, {
        pid: child.pid,
        at,
        boot: Math.round(bootTime()),
        command: c.start,
        stop: c.stop,
        in: c.in,
      });

      const elsewhere = before.filter((a) => a.up).map((a) => `${a.name} (${a.port})`);
      const note = elsewhere.length
        ? `${elsewhere.join(', ')} already answered before this start, and walkdown did not start ${elsewhere.length === 1 ? 'it' : 'them'}.`
        : null;

      if (!project.apps.length) {
        return {
          started: true,
          already: false,
          up: false,
          apps: [],
          tail: null,
          exited: null,
          note: `${name} declares no app, so there is no port to watch: walkdown ran the start command and cannot say whether it came up.`,
        };
      }

      await until(async () => exited !== null || allUp(await appsOf(project)), Date.now() + wait);
      const apps = await appsOf(project);
      const up = allUp(apps);
      const record = run.read(name);
      if (!up && exited && record?.pid === child.pid && !groupAlive(record) && noneUp(apps)) {
        run.clear(name);
      }
      return {
        started: true,
        already: false,
        up,
        apps,
        tail: up ? null : api.tail(name),
        exited,
        note,
      };
    },

    async stop(name, { wait = 15000 } = {}) {
      const deadline = Date.now() + wait;
      const project = find(name);
      const record = run.read(name);
      if (!record) {
        throw refuse(
          `walkdown did not start ${name}, so it will not stop it. Stop it the way it was started.`,
        );
      }
      const alive = groupAlive(record);
      let apps = await appsOf(project);
      if (!alive && noneUp(apps)) {
        run.clear(name);
        return {
          stopped: false,
          how: null,
          apps,
          tail: null,
          note: `${name} was not running: what walkdown started has exited and its ports are down. Its run record is cleared.`,
        };
      }

      const c = project.commands;
      /** @type {'command' | 'signal' | null} */
      let how = null;
      if (c?.stop) {
        mustBeConfirmed(name, c, 'stop');
        mustHaveFolder(name, c);
        how = 'command';
        const child = launch(c.stop, c.in, logFile(ctx.home, name), 'a', true);
        if (!(await spawnFailure(child))) {
          let done = false;
          child.once('exit', () => {
            done = true;
          });
          child.once('error', () => {});
          if (!(await until(() => done, deadline))) {
            try {
              process.kill(-child.pid, 'SIGTERM');
            } catch {}
          }
        }
      } else if (alive) {
        how = 'signal';
        process.kill(-record.pid, 'SIGTERM');
      } else {
        run.clear(name);
        return {
          stopped: false,
          how: null,
          apps,
          tail: null,
          note: `What walkdown started for ${name} has exited, and with no stop command it cannot stop what answers on its ports now. Its run record is cleared.`,
        };
      }

      const quiet = (now) => noneUp(now) && (project.apps.length > 0 || !groupAlive(record));
      await until(async () => quiet(await appsOf(project)), deadline);
      apps = await appsOf(project);
      const stopped = quiet(apps);
      if (stopped || !groupAlive(record)) run.clear(name);
      return { stopped, how, apps, tail: stopped ? null : api.tail(name), note: null };
    },
  };
  return api;
}
