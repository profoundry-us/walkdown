/*
 * The one list of ports (ADR 0019 §3), and what is wrong with it.
 *
 * `ports()` is plain data on purpose: the command line and the hub's page both
 * draw from it, and two drawings of two lists would disagree the first time
 * one of them learned something the other did not. Every row says what it is
 * (`kind`), whose it is, what the system says is listening there, and which
 * program.
 *
 * `problems()` is the same facts read for trouble. Both setRange and setApp
 * take their warnings from it (see projects.js), so a collision is described
 * once.
 */
import { appPorts, rangeSpan } from './model.js';
import { HIGHEST_PORT, LOWEST_PORT, portsIn, sharedSpan } from './ranges.js';

const spanText = (s) => `${s.first} to ${s.last}`;

export function portsApi(ctx) {
  /** @returns {{ kind: string, message: string, ports: number[], projects: string[] }[]} */
  function problems() {
    const out = [];
    const projects = ctx.hub.projects();
    const ranged = projects.filter((p) => p.range);

    for (const p of ranged) {
      const hit = sharedSpan(rangeSpan(p), ctx.hubSpan);
      if (hit) {
        out.push({
          kind: 'range-in-hub',
          message: `${p.name}'s range ${spanText(rangeSpan(p))} runs into the hub's own ports, ${spanText(ctx.hubSpan)}. Move the range.`,
          ports: portsIn(hit),
          projects: [p.name],
        });
      }
    }

    for (let i = 0; i < ranged.length; i++) {
      for (let j = i + 1; j < ranged.length; j++) {
        const a = ranged[i];
        const b = ranged[j];
        const hit = sharedSpan(rangeSpan(a), rangeSpan(b));
        if (!hit) continue;
        out.push({
          kind: 'ranges-overlap',
          message: `${a.name}'s range ${spanText(rangeSpan(a))} and ${b.name}'s range ${spanText(rangeSpan(b))} overlap on ${spanText(hit)}. Move one of them.`,
          ports: portsIn(hit),
          projects: [a.name, b.name],
        });
      }
    }

    for (const p of projects) {
      for (const app of p.apps) {
        if (app.port === null) continue;
        for (const q of ranged) {
          if (q.name === p.name) continue;
          const span = rangeSpan(q);
          if (app.port < span.first || app.port > span.last) continue;
          out.push({
            kind: 'app-in-other-range',
            message: `${p.name}'s app ${app.name} is on port ${app.port}, which lies in ${q.name}'s range ${spanText(span)}. ${q.name} may hand it to a worktree.`,
            ports: [app.port],
            projects: [p.name, q.name],
          });
        }
      }
    }

    const declared = new Map();
    for (const p of projects) {
      for (const port of appPorts(p)) {
        const owners = declared.get(port) ?? [];
        if (!owners.includes(p.name)) owners.push(p.name);
        declared.set(port, owners);
      }
    }
    for (const [port, owners] of [...declared].sort((x, y) => x[0] - y[0])) {
      if (owners.length < 2) continue;
      out.push({
        kind: 'same-port',
        message: `${owners.join(' and ')} both declare port ${port}. Only one of them can be running at a time.`,
        ports: [port],
        projects: owners,
      });
    }

    // A range moved under worktrees that were given ports from the old one.
    for (const c of ctx.hub.claims()) {
      const p = projects.find((x) => x.name === c.project);
      const span = p ? rangeSpan(p) : null;
      const outside = Object.values(c.ports).filter(
        (n) => !span || n < span.first || n > span.last,
      );
      if (!outside.length) continue;
      out.push({
        kind: 'claim-outside-range',
        message: `${c.holder} holds ${outside.join(', ')} for ${c.project}, which ${span ? `lie outside its range ${spanText(span)}` : 'no longer has a range'}. Release them and claim again.`,
        ports: outside,
        projects: [c.project],
      });
    }
    return out;
  }

  /** @returns {{ rows: any[], unavailable: string | null }} */
  function ports() {
    const heard = ctx.hub.listening();
    const unavailable = ctx.hub.listening.unavailable ?? null;
    const within = (a, b) => heard.filter((l) => l.port >= a && l.port <= b);

    const row = (base, first, last) => {
      const here = within(first, last);
      const top = here[0];
      return {
        kind: base.kind,
        first,
        last,
        port: first === last ? first : null,
        project: base.project ?? null,
        app: base.app ?? null,
        place: base.place ?? null,
        holder: base.holder ?? null,
        use: base.use,
        from: base.from ?? null,
        listening: here.length > 0,
        program: top?.program ?? null,
        pid: top?.pid ?? null,
        address: top?.address ?? null,
        listeners: here,
      };
    };

    const rows = [];
    const explained = new Set();
    const projects = ctx.hub.projects();

    rows.push(
      row(
        { kind: 'hub', use: `the hub's own ports; the hub itself listens on ${ctx.hubPort}` },
        ctx.hubSpan.first,
        ctx.hubSpan.last,
      ),
    );
    for (const p of projects.filter((x) => x.range)) {
      const span = rangeSpan(p);
      rows.push(
        row(
          {
            kind: 'range',
            project: p.name,
            use: `${p.name}'s 100 ports: its apps first, then a pool for worktrees and servers an agent starts`,
          },
          span.first,
          span.last,
        ),
      );
    }
    for (const p of projects) {
      for (const a of p.apps) {
        if (a.port === null) continue;
        explained.add(a.port);
        rows.push(
          row(
            {
              kind: 'app',
              project: p.name,
              app: a.name,
              place: a.place,
              use: `${p.name}'s ${a.name}`,
            },
            a.port,
            a.port,
          ),
        );
      }
    }
    for (const c of ctx.hub.claims()) {
      for (const [key, port] of Object.entries(c.ports)) {
        explained.add(port);
        rows.push(
          row(
            {
              kind: 'claim',
              project: c.project,
              app: key,
              holder: c.holder,
              use: `taken from ${c.project}'s pool by ${c.holder}`,
            },
            port,
            port,
          ),
        );
      }
    }
    for (const s of ctx.hub.standardPorts()) {
      explained.add(s.port);
      rows.push(row({ kind: 'standard', use: s.use, from: s.from }, s.port, s.port));
    }

    // Whatever is listening that nothing above accounts for. The hub's own
    // ports are walkdown's, so they are accounted for; a pool port that is
    // busy and not claimed is exactly "something it did not start" (§3).
    const owned = (port) => {
      const p = projects.find(
        (x) => x.range && port >= rangeSpan(x).first && port <= rangeSpan(x).last,
      );
      return p ? p.name : null;
    };
    const seen = new Set();
    for (const l of heard) {
      if (l.port < LOWEST_PORT || l.port > HIGHEST_PORT) continue;
      if (explained.has(l.port) || seen.has(l.port)) continue;
      if (l.port >= ctx.hubSpan.first && l.port <= ctx.hubSpan.last) continue;
      seen.add(l.port);
      const project = owned(l.port);
      rows.push(
        row(
          {
            kind: 'other',
            project,
            use: project
              ? `something else, inside ${project}'s range and not taken by any worktree`
              : 'something else, which walkdown does not know about',
          },
          l.port,
          l.port,
        ),
      );
    }
    return { rows, unavailable };
  }

  return { ports, problems };
}
