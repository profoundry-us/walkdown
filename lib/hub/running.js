/*
 * Starting and stopping a project, and whether it is up (ADR 0019 §5).
 *
 * "Up" is whether EACH of the project's apps answers at its port, whoever
 * started them. What the hub started is a separate fact, kept in
 * `<home>/hub/run/<project>.json`. A stop runs the project's confirmed stop
 * command whoever started the project, because the command is the project's
 * own and a person confirmed it. With no stop command it signals only what the
 * record names: no record, no signal. Nothing here ever restarts anything.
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
import { shellWord, shownCommand, unshowableIn, unshowableSentence } from './commands.js';
import { ensureFolder, logFile } from './files.js';
import { isUp } from './listening.js';
import { refuse } from './refuse.js';
import {
  bootTime,
  clearRun,
  groupHere,
  groupOwner,
  readRun,
  startedAt,
  TAIL_LINES,
  tailOf,
  writeRun,
} from './runs.js';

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

  /** Each app, whether it answers at its port, and that as the words a line uses. */
  const appsOf = (project) =>
    Promise.all(
      project.apps.map(async (a) => {
        const up = a.port !== null && (await isUp(a.port));
        return { name: a.name, port: a.port, up, state: up ? 'up' : 'not answering' };
      }),
    );
  const allUp = (apps) => apps.length > 0 && apps.every((a) => a.up);
  const noneUp = (apps) => apps.every((a) => !a.up);

  /** `a`, `a and b`, `a, b and c`. */
  const listOf = (words) =>
    words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;

  const describe = (c) =>
    `\`${shownCommand(c.start)}\`${c.stop ? `, stopped with \`${shownCommand(c.stop)}\`` : ''}, run in ${shownCommand(c.in)}`;

  /*
   * Refuse a command holding a character that cannot be shown, confirmed or
   * not: hub.yml can be written by hand, hash and all, and what runs must be
   * what a person could have read.
   */
  const mustBeShowable = (name, c, keys, doing) => {
    const bad = unshowableIn(Object.fromEntries(keys.map((k) => [k, c[k]])));
    if (bad) {
      throw refuse(
        `${unshowableSentence(bad, `walkdown will not ${doing} ${name} with it; nothing was run`, `${name}'s`)} Set it again with \`walkdown hub command set\`, and have a person confirm it.`,
      );
    }
  };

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
        `${name}'s commands run in ${shownCommand(c.in) ?? 'its folder'}, which does not exist on this machine. Set the project's folder, or the folder the commands run in.`,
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
      const owner = record ? groupOwner(record) : 'gone';
      const alive = owner === 'ours' || owner === 'unknown';
      const startedHere = !!record && owner !== 'other' && (alive || apps.some((a) => a.up));
      return {
        project,
        apps,
        up: allUp(apps),
        startedHere,
        since: startedHere ? (record.at ?? null) : null,
        pid: owner === 'ours' ? record.pid : null,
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
      mustBeShowable(name, c, ['start', 'in'], 'start');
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
          command: c.start,
          in: c.in,
          waitedMs: 0,
          stillRunning: false,
        };
      }
      const previous = run.read(name);
      // A group that may be the one walkdown started is never started over.
      if (previous && groupHere(previous)) {
        const error = refuse(
          `walkdown started ${name} at ${previous.at} and it is still running (process group ${previous.pid}), though not every app is up. Stop it before starting it again.`,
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
        // Read once, now: a stop signals the group only while this still matches (runs.js).
        started: startedAt(child.pid),
        command: c.start,
        stop: c.stop,
        in: c.in,
      });

      const elsewhere = before.filter((a) => a.up).map((a) => `${a.name} (${a.port})`);
      const note = elsewhere.length
        ? `${listOf(elsewhere)} ${elsewhere.length === 1 ? 'was' : 'were'} up before this start, and not started by walkdown.`
        : null;

      if (!project.apps.length) {
        return {
          started: true,
          already: false,
          up: false,
          apps: [],
          tail: null,
          exited: null,
          note: `${name} declares no app, so there is no port to watch. walkdown ran the start command and cannot say whether it came up.`,
          command: c.start,
          in: c.in,
          waitedMs: 0,
          stillRunning: true,
        };
      }

      const began = Date.now();
      // A command that has exited is over only when nothing it ran is left:
      // a start that ends in `&` exits at once and its servers open their
      // ports a moment later, in the group it led. Judged at the exit, that
      // start read as failed whenever the shell beat the server to it.
      const over = () => exited !== null && !groupHere(run.read(name));
      await until(async () => over() || allUp(await appsOf(project)), began + wait);
      const waitedMs = Date.now() - began;
      const apps = await appsOf(project);
      const up = allUp(apps);
      const record = run.read(name);
      if (!up && exited && record?.pid === child.pid && !groupHere(record) && noneUp(apps)) {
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
        command: c.start,
        in: c.in,
        waitedMs,
        stillRunning: exited === null || (!up && groupHere(record)),
      };
    },

    /**
     * Stop a project. With a stop command, a confirmed one is run, whoever
     * started the project; an unconfirmed one is not run, and the refusal says
     * `unconfirmed`. With none, only what walkdown's own start ran is
     * signalled, and a project walkdown did not start is refused: the refusal
     * says `notStarted` (or `exited`, when walkdown's start is over and what
     * answers now was left by it) and carries `offer`, the two commands that
     * give the project a stop command and confirm it.
     */
    async stop(name, { wait = 15000 } = {}) {
      const deadline = Date.now() + wait;
      const project = find(name);
      const record = run.read(name);
      const c = project.commands;
      let apps = await appsOf(project);

      /** @type {'command' | 'signal'} */
      let how;
      if (c?.stop) {
        mustBeShowable(name, c, ['stop', 'in'], 'stop');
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
      } else {
        const offer = {
          set: `walkdown hub command set --project ${shellWord(name)} --stop "…"`,
          confirm: `walkdown hub confirm --project ${shellWord(name)}`,
        };
        const refusedStop = (message, flag) => {
          const error = refuse(message);
          Object.assign(error, { [flag]: true, offer, apps: apps.map((a) => a.name) });
          return error;
        };
        const names = apps.map((a) => a.name);
        const whose = names.length
          ? `${name}'s ${names.length === 1 ? 'app' : 'apps'} ${listOf(names)} ${names.length === 1 ? 'was' : 'were'}`
          : `${name} was`;
        if (!record) {
          throw refusedStop(
            `${name} has no stop command, and without one walkdown stops only what its own start ran. ${whose} not started by walkdown. Give ${name} a stop command, and have a person confirm it.`,
            'notStarted',
          );
        }
        const owner = groupOwner(record);
        if (owner === 'unknown') {
          throw refusedStop(
            `walkdown cannot read when process ${record.pid} started, so it cannot tell that process group ${record.pid} is still the one its start ran for ${name}, and nothing was signalled. Stop it yourself, or give ${name} a stop command, and have a person confirm it.`,
            'unverified',
          );
        }
        if (owner !== 'ours') {
          // Gone, or the number is somebody else's now: the record is over either way.
          run.clear(name);
          if (noneUp(apps)) {
            return {
              stopped: false,
              how: null,
              apps,
              tail: null,
              note: `${name} was not running. What walkdown started has exited, and its apps are not answering. Its run record is cleared.`,
              command: null,
            };
          }
          throw refusedStop(
            `What walkdown started for ${name} has exited, and with no stop command it cannot stop what is up now. Give ${name} a stop command, and have a person confirm it.`,
            'exited',
          );
        }
        how = 'signal';
        process.kill(-record.pid, 'SIGTERM');
      }

      const quiet = (now) => noneUp(now) && (project.apps.length > 0 || !groupHere(record));
      await until(async () => quiet(await appsOf(project)), deadline);
      apps = await appsOf(project);
      const stopped = quiet(apps);
      if (record && (stopped || !groupHere(record))) run.clear(name);
      return {
        stopped,
        how,
        apps,
        tail: stopped ? null : api.tail(name),
        note: null,
        command: how === 'command' ? c.stop : null,
      };
    },
  };
  return api;
}
