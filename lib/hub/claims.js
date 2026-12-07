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
import { appPorts, rangeSpan } from './model.js';
import { portsIn, RANGE_SIZE } from './ranges.js';
import { refuse } from './refuse.js';

/** What to call each port asked for: the app names given, or 0, 1, 2 for a count. */
function keysOf(apps) {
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
    if (new Set(keys).size !== keys.length)
      throw refuse('Each app is asked for once; a name was repeated.');
    return keys;
  }
  throw refuse('Ask for ports by listing the apps that need one, or by a count.');
}

export function claimsApi(ctx) {
  const asRecord = (c) => ({ holder: c.holder, project: c.project, ports: { ...c.ports } });

  return {
    claims: () =>
      ctx
        .read()
        .claims.filter((c) => c?.holder)
        .map(asRecord),

    /** @returns {{ ports: Record<string, number> }} */
    claim(name, holder, apps) {
      const keys = keysOf(apps);
      if (typeof holder !== 'string' || !holder.trim()) {
        throw refuse('A claim needs the folder of the worktree that holds it.');
      }
      const where = resolve(holder);
      const project = ctx.hub.projects().find((p) => p.name === name);
      if (!project) throw refuse(`The hub knows no project called "${name}".`);
      if (!project.range) {
        throw refuse(
          `${name} has no port range yet, so there is no pool to take ports from. Set a range first (suggestRange offers a free one).`,
        );
      }

      const data = ctx.read();
      const existing = data.claims.find((c) => c?.holder === where);
      if (existing && existing.project !== name) {
        throw refuse(
          `${where} already holds ports from ${existing.project}, so it cannot also take ${name}'s. Release them first.`,
        );
      }
      const have = existing?.ports ?? {};
      const missing = keys.filter((k) => !Object.hasOwn(have, k));
      if (!missing.length) return { ports: Object.fromEntries(keys.map((k) => [k, have[k]])) };

      const span = rangeSpan(project);
      const taken = new Set(ctx.hub.standardPorts().map((s) => s.port));
      for (const l of ctx.hub.listening()) taken.add(l.port);
      for (const p of ctx.hub.projects()) for (const port of appPorts(p)) taken.add(port);
      for (const c of data.claims)
        for (const port of Object.values(c?.ports ?? {})) taken.add(port);

      const free = portsIn(span).filter((p) => !taken.has(p));
      if (free.length < missing.length) {
        throw refuse(
          `${name}'s range ${span.first} to ${span.last} has ${free.length} free ${free.length === 1 ? 'port' : 'ports'} and ${where} asked for ${missing.length} more. The rest are its apps, ports held by other worktrees, standard ports or something listening now. Release a worktree that is gone (prune finds them), or give ${name} another range.`,
        );
      }

      const ports = { ...have };
      missing.forEach((k, i) => {
        ports[k] = free[i];
      });
      ctx.update((d) => {
        d.claims = [
          ...d.claims.filter((c) => c?.holder !== where),
          { holder: where, project: name, ports },
        ];
      });
      return { ports: Object.fromEntries(keys.map((k) => [k, ports[k]])) };
    },

    /** Give a holder's ports back. Returns what it held, or null if it held none. */
    release(holder) {
      const where = resolve(String(holder));
      return ctx.update((d) => {
        const held = d.claims.find((c) => c?.holder === where);
        if (!held) return null;
        d.claims = d.claims.filter((c) => c !== held);
        return asRecord(held);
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
