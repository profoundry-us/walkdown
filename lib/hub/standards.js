/*
 * The standard ports: the ones walkdown ships, plus a machine's own additions
 * (ADR 0019 §3). The additions live in hub.yml; the shipped list is code, so a
 * newer walkdown can correct it without every machine's file going stale.
 */

import { isPort } from './ranges.js';
import { refuse } from './refuse.js';
import { STANDARD_PORTS } from './standard-ports.js';

export function standardsApi(ctx) {
  const shipped = new Map(STANDARD_PORTS.map((s) => [s.port, s]));

  return {
    /** @returns {{ port: number, use: string, from: 'walkdown' | 'machine' }[]} */
    standardPorts() {
      const machine = ctx.read().standard_ports.filter((s) => isPort(s?.port) && s.use);
      return [
        ...STANDARD_PORTS.map((s) => ({ port: s.port, use: s.use, from: 'walkdown' })),
        ...machine.map((s) => ({ port: s.port, use: String(s.use), from: 'machine' })),
      ].sort((a, b) => a.port - b.port);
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
