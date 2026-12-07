/*
 * Projects, ranges and apps: what a person (usually an agent setting a project
 * up) tells the hub (ADR 0019 §§3, 4).
 *
 * Refuse or warn is decided by who could have known better. A range that
 * leaves the allowed ports, or runs into the hub's own, is refused: nothing
 * the person knows makes it work. A range that overlaps another project's, or
 * holds a standard port, is ALLOWED and warned about: the person may own both
 * projects and have moved one already, or run neither Postgres nor Redis, and
 * §3 says a collision is settled by a person moving a range, not by walkdown
 * overruling the one they set.
 *
 * The warnings are the hub's `problems()` that this change made new, so there
 * is one definition of "overlaps" in the code and the command that sets a
 * range and the page that lists the problems cannot disagree.
 */
import { homedir } from 'node:os';
import { resolve } from 'node:path';
import { rangeSpan, shapeAll, shapeProject } from './model.js';
import { checkAppPort, checkFirst, portsIn, RANGE_SIZE, sharedSpan, spanOf } from './ranges.js';
import { refuse } from './refuse.js';
import { usedByText } from './standards.js';

/*
 * Names that are keys of every JavaScript object. A project or app called
 * `__proto__` is a key hub.yml's records are kept under, and setting it sets
 * the record's prototype instead: nothing is recorded, and nothing says so.
 */
const RESERVED = new Set(['__proto__', 'constructor', 'prototype']);

const cleanName = (name, what) => {
  const s = typeof name === 'string' ? name.trim() : '';
  if (!s || /[\n\r]/.test(s))
    throw refuse(`A ${what} needs a name of at least one character, on one line.`);
  mustNotBeReserved(s, what);
  return s;
};

/** Refuse a name every JavaScript object already has a meaning for. */
export function mustNotBeReserved(name, what) {
  if (RESERVED.has(name))
    throw refuse(
      `A ${what} cannot be called "${name}", which every record of the hub already has a meaning for. Give it another name.`,
    );
}

export const expandHome = (folder) =>
  folder === '~' || folder.startsWith('~/') ? resolve(homedir(), folder.slice(2)) : resolve(folder);

export const mustExist = (data, name) => {
  if (!Object.hasOwn(data.projects, name)) {
    throw refuse(`The hub knows no project called "${name}". Add it first with its folder.`);
  }
  return data.projects[name];
};

export function projectsApi(ctx) {
  /** Problems this change raised that were not there before it. */
  const raisedBy = (before) => {
    const seen = new Set(before.map((p) => p.message));
    return ctx.hub.problems().filter((p) => !seen.has(p.message));
  };

  /** A free first port for a range, or null when none is left. */
  const suggest = (except = null) => {
    try {
      return api.suggestRange({ except });
    } catch {
      return null;
    }
  };

  /** Run `write`, and give a refusal that needs a range a free one to offer. */
  const withSuggestion = (write) => {
    try {
      return write();
    } catch (error) {
      if (/** @type {any} */ (error).needsRange) /** @type {any} */ (error).suggested = suggest();
      throw error;
    }
  };

  const api = {
    projects: () => shapeAll(ctx.read()),

    /** Add a project or change its folder. */
    setProject(name, details = {}) {
      /** @type {{ folder?: string }} */
      const { folder } = details;
      const key = cleanName(name, 'project');
      return ctx.update((data) => {
        const existing = Object.hasOwn(data.projects, key) ? data.projects[key] : null;
        if (typeof folder !== 'string' || !folder.trim()) {
          if (existing?.folder) return shapeProject(key, existing);
          throw refuse(`Project "${key}" needs the folder its checkout is in.`);
        }
        data.projects[key] = { ...existing, folder: expandHome(folder.trim()) };
        return shapeProject(key, data.projects[key]);
      });
    },

    /**
     * Drop a project and the claims held in its name. The ports go back to
     * being free; the folders and their worktrees are never touched.
     * Returns the project as it was, or null if there was none.
     */
    forget(name) {
      return ctx.update((data) => {
        if (!Object.hasOwn(data.projects, name)) return null;
        const was = shapeProject(name, data.projects[name]);
        delete data.projects[name];
        data.claims = data.claims.filter((c) => c?.project !== name);
        return was;
      });
    },

    /**
     * Give a project its range of 100 ports, starting at `first`.
     *
     * A refusal carries `suggested`, a free first port (see suggestRange), so
     * the caller can offer a command that is ready to run. The result carries
     * `previous` (the range it replaces, or null) and `moved`, the apps declared
     * by place, which follow the range: `{ app, place, from, to }` each.
     */
    setRange(name, first) {
      try {
        checkFirst(first, ctx.hubSpan);
      } catch (error) {
        if (/** @type {any} */ (error).refused) {
          const known = Object.hasOwn(ctx.read().projects, name);
          /** @type {any} */ (error).suggested = suggest(known ? name : null);
        }
        throw error;
      }
      const before = ctx.hub.problems();
      const previous = api.projects().find((p) => p.name === name)?.range ?? null;
      ctx.update((data) => {
        mustExist(data, name);
        data.projects[name] = { ...data.projects[name], range: first };
      });
      const warnings = raisedBy(before);

      const apps = api.projects().find((p) => p.name === name).apps;
      const own = new Set(apps.map((a) => a.port));
      const moved =
        previous && previous.first !== first
          ? apps
              .filter((a) => a.place !== null)
              .map((a) => ({
                app: a.name,
                place: a.place,
                from: previous.first + a.place,
                to: first + a.place,
              }))
          : [];
      const standard = ctx.hub
        .standardList()
        .filter((s) => s.port >= first && s.port < first + RANGE_SIZE && !own.has(s.port));
      if (standard.length) {
        warnings.push({
          kind: 'standard-in-range',
          message: `${name}'s range ${first} to ${first + RANGE_SIZE - 1} holds ${standard.length === 1 ? 'a standard port' : 'standard ports'}: ${standard
            .map((s) => `${s.port} (${s.use})`)
            .join(
              ', ',
            )}. They are never handed to a worktree, so the pool is that much smaller. Pick another range if you would rather not.`,
          ports: standard.map((s) => s.port),
          projects: [name],
        });
      }
      return { range: { first, size: RANGE_SIZE }, previous, moved, warnings };
    },

    /**
     * The first free hundred, aligned to a multiple of 100 from 3000 up: no
     * project's range, not the hub's, no standard port, nothing in use.
     * `except` names a project whose own range does not count, for moving it.
     */
    suggestRange({ except = null } = {}) {
      const taken = [ctx.hubSpan];
      for (const p of api.projects()) if (p.name !== except && p.range) taken.push(rangeSpan(p));
      const standard = new Set(ctx.hub.standardList().map((s) => s.port));
      const busy = new Set(ctx.hub.listening().map((l) => l.port));
      for (let first = 3000; first + RANGE_SIZE - 1 <= 49151; first += RANGE_SIZE) {
        const span = spanOf(first);
        if (taken.some((t) => sharedSpan(t, span))) continue;
        if (portsIn(span).some((p) => standard.has(p) || busy.has(p))) continue;
        return first;
      }
      throw refuse(
        'No free range is left between 3000 and 49151: every hundred holds a project, a standard port or a port in use. Free some of them or forget a project.',
      );
    },

    /**
     * Declare an app. `{ place }` is a position inside the project's range
     * (port = first + place); `{ port }` is a port the app cannot be told to
     * change, anywhere, and is checked like any other.
     *
     * Returns `{ app, warnings, inUse, standard, unavailable }`. `inUse` says
     * which program holds the app's port now, `{ program, pid, usedBy }` with
     * `usedBy` the program's name or `unknown program`, or null when the port
     * is free. It is not a warning: the app may simply be running. `standard`
     * is the standard port the app sits on, if it does, which is shown and
     * not refused. `unavailable` says why the system could not be asked.
     * A refusal for a project with no range carries `needsRange` and
     * `suggested`, a free first port.
     */
    setApp(name, app, where = {}) {
      /** @type {{ place?: number, port?: number }} */
      const { place, port } = where;
      const appName = cleanName(app, 'app');
      if ((place === undefined) === (port === undefined)) {
        throw refuse(
          `Say where "${appName}" is with a place in the range or a port of its own, one of the two.`,
        );
      }
      if (port !== undefined) checkAppPort(port, ctx.hubSpan);
      const before = ctx.hub.problems();
      // A free range is suggested after the lock is let go: suggesting one
      // asks the system what is listening, which is slow (store.js).
      const shaped = withSuggestion(() =>
        ctx.update((data) => {
          const record = mustExist(data, name);
          const first = Number.isInteger(record.range) ? record.range : null;
          const others = Object.entries(record.apps ?? {}).filter(([n]) => n !== appName);
          if (place !== undefined) {
            if (first === null) {
              const error = refuse(
                `${name} has no port range yet, so "${appName}" has no place in one. Set a range first.`,
              );
              /** @type {any} */ (error).needsRange = true;
              throw error;
            }
            if (!Number.isInteger(place) || place < 0 || place >= RANGE_SIZE) {
              throw refuse(
                `A place is a number from 0 to ${RANGE_SIZE - 1} inside the range, and ${JSON.stringify(place)} is not one.`,
              );
            }
            const holder = others.find(([, a]) => a?.place === place);
            if (holder)
              throw refuse(`Place ${place} in ${name}'s range is already ${holder[0]}'s.`);
          } else {
            const holder = others.find(([, a]) => a?.port === port);
            if (holder) throw refuse(`Port ${port} is already ${holder[0]}'s in ${name}.`);
          }
          record.apps = { ...record.apps, [appName]: place !== undefined ? { place } : { port } };
          return shapeProject(name, record).apps.find((a) => a.name === appName);
        }),
      );
      const warnings = raisedBy(before);
      const holder =
        shaped.port === null ? null : ctx.hub.listening().find((l) => l.port === shaped.port);
      const standard = ctx.hub.standardList().find((x) => x.port === shaped.port) ?? null;
      return {
        app: shaped,
        warnings,
        inUse: holder
          ? { program: holder.program, pid: holder.pid, usedBy: usedByText(holder) }
          : null,
        standard,
        unavailable: ctx.hub.listening.unavailable ?? null,
      };
    },

    /** Returns whether the app was there. */
    removeApp(name, app) {
      return ctx.update((data) => {
        const record = mustExist(data, name);
        if (!record.apps || !Object.hasOwn(record.apps, app)) return false;
        const { [app]: _gone, ...kept } = record.apps;
        record.apps = kept;
        return true;
      });
    },

    /** Where an app is on this machine, or null when the hub cannot say. */
    where(name, app) {
      const found = api
        .projects()
        .find((p) => p.name === name)
        ?.apps.find((a) => a.name === app);
      if (!found || found.port === null) return null;
      return { port: found.port, url: `http://localhost:${found.port}` };
    },
  };
  return api;
}
