/*
 * The standard ports: the ones walkdown ships, plus a machine's own additions
 * (ADR 0019 §3). The additions live in hub.yml; the shipped list is code, so a
 * newer walkdown can correct it without every machine's file going stale.
 */

import { isPort } from './ranges.js';
import { refuse } from './refuse.js';
import { STANDARD_PORTS } from './standard-ports.js';

/** What the system says holds a port, in the words a line uses: the program, or `unknown program`. */
export const usedByText = (listener) => listener?.program ?? 'unknown program';

/**
 * A standard port as a line shows it: what it is for, whether it came with
 * walkdown or was added on this machine, whether it is in use now and by which
 * program, and which projects declare it. `shown` says whether the short list
 * (`walkdown hub ports`) carries it: in use, declared by a project, or added
 * here. The rest are counted, never listed, and `walkdown hub standard` lists
 * them all.
 *
 * @param {{ port: number, kind: string | null, use: string, from: 'walkdown' | 'machine' }} entry
 * @param {{ port: number, program: string | null, pid: number | null }[]} heard what is open now
 * @param {{ name: string, apps: { name: string, port: number | null }[] }[]} projects
 */
export function describeStandard(entry, heard, projects) {
  const here = heard.find((l) => l.port === entry.port) ?? null;
  const declaredBy = projects.flatMap((p) =>
    p.apps.filter((a) => a.port === entry.port).map((a) => ({ project: p.name, app: a.name })),
  );
  return {
    ...entry,
    inUse: here !== null,
    state: here ? 'in use' : 'free',
    program: here?.program ?? null,
    pid: here?.pid ?? null,
    usedBy: here ? usedByText(here) : null,
    declaredBy,
    shown: here !== null || declaredBy.length > 0 || entry.from === 'machine',
  };
}

export function standardsApi(ctx) {
  const shipped = new Map(STANDARD_PORTS.map((s) => [s.port, s]));

  return {
    /**
     * The list as plain entries, which is what the pools and the range
     * suggestions work around. It asks the system nothing.
     * @returns {{ port: number, kind: string | null, use: string, from: 'walkdown' | 'machine' }[]}
     */
    standardList() {
      const machine = ctx.read().standard_ports.filter((s) => isPort(s?.port) && s.use);
      return [
        ...STANDARD_PORTS.map((s) => ({
          port: s.port,
          kind: s.kind,
          use: s.use,
          from: 'walkdown',
        })),
        ...machine.map((s) => ({ port: s.port, kind: null, use: String(s.use), from: 'machine' })),
      ].sort((a, b) => a.port - b.port);
    },

    /**
     * Every standard port as a line shows it (see describeStandard): the
     * entries of `standardList()` with whether each is in use now.
     */
    standardPorts() {
      const heard = ctx.hub.listening();
      const projects = ctx.hub.projects();
      return ctx.hub.standardList().map((s) => describeStandard(s, heard, projects));
    },

    /** Add (or reword) a standard port for this machine. */
    addStandard(port, use) {
      if (!isPort(port))
        throw refuse(
          `A port is a whole number from 1 to 65535, and ${JSON.stringify(port)} is not one.`,
        );
      const words = String(use ?? '').trim();
      if (!words)
        throw refuse(`Say what port ${port} is for, in a few words, so the list can show it.`);
      if (shipped.has(port)) {
        throw refuse(
          `Port ${port} is already on walkdown's own list, as ${shipped.get(port).use}.`,
        );
      }
      return ctx.update((data) => {
        const others = data.standard_ports.filter((s) => s?.port !== port);
        data.standard_ports = [...others, { port, use: words }].sort((a, b) => a.port - b.port);
        return { port, use: words, from: 'machine' };
      });
    },

    /** Take away a machine's own addition. Returns whether there was one. */
    removeStandard(port) {
      if (shipped.has(port)) {
        throw refuse(
          `Port ${port} is on walkdown's own list, as ${shipped.get(port).use}, and only a port this machine added can be removed.`,
        );
      }
      return ctx.update((data) => {
        const kept = data.standard_ports.filter((s) => s?.port !== port);
        const had = kept.length !== data.standard_ports.length;
        data.standard_ports = kept;
        return had;
      });
    },
  };
}
