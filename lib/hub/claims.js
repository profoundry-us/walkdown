/*
 * Claims: ports handed out of a project's pool to the holder that asked, a
 * worktree's folder (ADR 0019 §3).
 *
 * The pool is the project's range minus every place somebody already holds,
 * and a port is handed out only if it is free in all four ways at once: not
 * standard, not listening now, not held by another claim, not declared by an
 * app of any project. Any one of them missing is a collision found later, as
 * a page showing the wrong app.
 *
 * Asking again is safe by design. A worktree's setup is run more than once (an
 * agent resumes, a person reruns it), and a second ask that handed out fresh
 * ports would move the worktree's apps out from under whatever was already
 * pointed at them. The holder is the key, so the same folder gets the same
 * ports; only keys it has not asked for before get new ones.
 */
import { resolve } from 'node:path';
import { appPorts, rangeSpan, shapeAll, shapeProject } from './model.js';
import { mustNotBeReserved } from './projects.js';
import { portsIn, RANGE_SIZE } from './ranges.js';
import { refuse } from './refuse.js';
import { usedByText } from './standards.js';

/**
 * What to call each port asked for: the app names given, or 0, 1, 2 for a
 * count. With nothing asked, one for each app the project has at a place in
 * its range, by the app's own name.
 */
function keysOf(apps, project) {
  if (apps === undefined || apps === null) {
    const placed = project.apps.filter((a) => a.place !== null).map((a) => a.name);
    if (!placed.length) {
      throw refuse(
        `${project.name} has no app at a place in its range, so there is nothing to give ports for. Name the apps, or ask for a count.`,
      );
    }
    return placed;
  }
  if (Number.isInteger(apps)) {
    if (apps < 1 || apps > RANGE_SIZE) {
      throw refuse(
        `A worktree can ask for 1 to ${RANGE_SIZE} ports at once, and ${apps} is outside that.`,
      );
    }
    return Array.from({ length: apps }, (_, i) => String(i));
  }
  if (Array.isArray(apps) && apps.length && apps.every((a) => typeof a === 'string' && a.trim())) {
    const keys = apps.map((a) => a.trim());
    for (const k of keys) mustNotBeReserved(k, 'app');
    if (new Set(keys).size !== keys.length)
      throw refuse('Each app is asked for once; a name was repeated.');
    return keys;
  }
  throw refuse('Ask for ports by listing the apps that need one, or by a count.');
}

export function claimsApi(ctx) {
  const asRecord = (c) => ({ holder: c.holder, project: c.project, ports: { ...c.ports } });
  /** A claim held by a folder that is still there. One whose folder is gone is given back. */
  const held = (c) => c?.holder && ctx.probe.folderExists(c.holder);

  return {
    /** The ports held now. A claim whose worktree is gone is not held, and is not listed. */
    claims: () => ctx.read().claims.filter(held).map(asRecord),

    /**
     * Give a worktree a port for each of `apps`: a list of names, a count, or
     * nothing for one per app at a place in the project's range.
     *
     * Returns `{ ports, passedOver }`. `passedOver` lists the ports in the
     * pool that were skipped because a program is using them, each
     * `{ port, program, pid, usedBy, standard }`, `usedBy` being the program
     * or `unknown program`. Only ports below the last one given are listed.
     * @returns {{ ports: Record<string, number>, passedOver: any[] }}
     */
    claim(name, holder, apps) {
      if (typeof holder !== 'string' || !holder.trim()) {
        throw refuse('A claim needs the folder of the worktree that holds it.');
      }
      const where = resolve(holder);
      const before = ctx.hub.projects().find((p) => p.name === name);
      if (!before) throw refuse(`The hub knows no project called "${name}".`);
      keysOf(apps, before);

      // Asking again for what is held already is answered from the record, writing nothing.
      const asked = ctx.read().claims.find((c) => c?.holder === where);
      if (asked?.project === name) {
        const keys = keysOf(apps, before);
        if (keys.every((k) => Object.hasOwn(asked.ports ?? {}, k)))
          return {
            ports: Object.fromEntries(keys.map((k) => [k, asked.ports[k]])),
            passedOver: [],
          };
      }

      /*
       * What is listening takes the system a while to say (lsof, up to its own
       * timeout), so it is asked BEFORE the lock. Everything else that decides
       * a port - the range, the apps, the standard ports, and above all the
       * other claims - is read again INSIDE it, from the record as it is then,
       * and the free ports are chosen there. A claim written by another
       * process while this one was asking the system is therefore seen, and
       * its ports are never given twice.
       */
      const heard = ctx.hub.listening();
      let passedOverFrom = null;
      const ports = ctx.update((d) => {
        if (!Object.hasOwn(d.projects, name))
          throw refuse(`The hub knows no project called "${name}".`);
        const project = shapeProject(name, d.projects[name]);
        const keys = keysOf(apps, project);
        if (!project.range) {
          throw refuse(
            `${name} has no port range yet, so there is no pool to take ports from. Set a range first (suggestRange offers a free one).`,
          );
        }
        const claimed = d.claims.filter(held);
        // The asker is held whether or not its folder is there yet: asking again gives the same ports.
        const existing = d.claims.find((c) => c?.holder === where);
        if (existing && existing.project !== name) {
          throw refuse(
            `${where} already holds ports from ${existing.project}, so it cannot also take ${name}'s. Release them first.`,
          );
        }
        const have = existing?.ports ?? {};
        const missing = keys.filter((k) => !Object.hasOwn(have, k));
        if (!missing.length) return Object.fromEntries(keys.map((k) => [k, have[k]]));

        const span = rangeSpan(project);
        const standard = new Set(ctx.hub.standardList().map((s) => s.port));
        const taken = new Set(standard);
        for (const l of heard) taken.add(l.port);
        /** Ports somebody holds already, which are not "passed over": they are not free to pass. */
        const spoken = new Set();
        for (const p of shapeAll(d)) for (const port of appPorts(p)) spoken.add(port);
        for (const c of claimed) {
          if (c.holder === where) continue;
          for (const port of Object.values(c?.ports ?? {})) spoken.add(port);
        }
        for (const port of Object.values(have)) spoken.add(port);
        for (const port of spoken) taken.add(port);

        const free = portsIn(span).filter((p) => !taken.has(p));
        if (free.length < missing.length) {
          throw refuse(
            `${name}'s range ${span.first} to ${span.last} has ${free.length} free ${free.length === 1 ? 'port' : 'ports'} and ${where} asked for ${missing.length} more. The rest are its apps, ports held by other worktrees, standard ports or ports in use now. Give back a worktree's ports with \`walkdown hub release --for <folder>\`, or give ${name} another range.`,
          );
        }
        const given = { ...have };
        missing.forEach((k, i) => {
          given[k] = free[i];
        });
        d.claims = [
          ...d.claims.filter((c) => held(c) && c.holder !== where),
          { holder: where, project: name, ports: given },
        ];
        passedOverFrom = {
          span,
          standard,
          spoken,
          last: Math.max(...missing.map((k) => given[k])),
        };
        return Object.fromEntries(keys.map((k) => [k, given[k]]));
      });

      if (!passedOverFrom) return { ports, passedOver: [] };
      const { span, standard, spoken, last } = passedOverFrom;
      const passedOver = portsIn(span)
        .filter((port) => port < last && !spoken.has(port))
        .flatMap((port) => {
          const l = heard.find((x) => x.port === port);
          return l
            ? [
                {
                  port,
                  program: l.program,
                  pid: l.pid,
                  usedBy: usedByText(l),
                  standard: standard.has(port),
                },
              ]
            : [];
        });
      return { ports, passedOver };
    },

    /** Give a holder's ports back. Returns what it held, or null if it held none. */
    release(holder) {
      const where = resolve(String(holder));
      return ctx.update((d) => {
        const had = d.claims.find((c) => c?.holder === where);
        if (!had) return null;
        d.claims = d.claims.filter((c) => c !== had);
        return asRecord(had);
      });
    },

    /** Give back every claim whose folder is gone. Returns the claims released. */
    prune() {
      return ctx.update((d) => {
        const gone = d.claims.filter((c) => c?.holder && !ctx.probe.folderExists(c.holder));
        d.claims = d.claims.filter((c) => !gone.includes(c));
        return gone.map(asRecord);
      });
    },
  };
}
