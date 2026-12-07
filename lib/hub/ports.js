/*
 * The one list of ports (ADR 0019 §3), and what is wrong with it.
 *
 * `ports()` is plain data on purpose: the command line and the hub's page both
 * draw from it, and two drawings of two lists would disagree the first time
 * one of them learned something the other did not. Every row says what it is
 * (`kind`), whose it is, what the system says is in use there, and which
 * program. Every row says `state` in words a person reads: an app is `up` or
 * `not answering`, any other port is `in use` or `free`.
 *
 * `problems()` is the same facts read for trouble. Both setRange and setApp
 * take their warnings from it (see projects.js), so a collision is described
 * once.
 */
import { appPorts, rangeSpan } from './model.js';
import { HIGHEST_PORT, LOWEST_PORT, portsIn, sharedSpan } from './ranges.js';
import { describeStandard, usedByText } from './standards.js';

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
          message: `${p.name}'s range ${spanText(rangeSpan(p))} overlaps walkdown's own range, ${spanText(ctx.hubSpan)}. Move the range.`,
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
          message: `${a.name}'s range ${spanText(rangeSpan(a))} overlaps ${b.name}'s range ${spanText(rangeSpan(b))} at ${spanText(hit)}. Moving one project's range settles it.`,
          ports: portsIn(hit),
          span: hit,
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
        message: `${owners.join(' and ')} both declare port ${port}. Only one of them can be up at a time.`,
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
        message: `${c.holder} still holds ${outside.join(', ')} from the old range of ${c.project}, which ${span ? `now runs ${spanText(span)}` : 'has no range now'}. Release ${outside.length === 1 ? 'it' : 'them'} and claim again.`,
        ports: outside,
        holder: c.holder,
        projects: [c.project],
      });
    }
    return out;
  }

  /**
   * Every row of the one list. Each row has `state` (`up` or `not answering`
   * for an app, `in use` or `free` for any other port) and `usedBy` (the
   * program, `unknown program` where the system will not name it, or null when
   * the port is free). `listening` stays as the plain boolean.
   *
   * A `standard` row also says `declaredBy` and `shown`. `shown` is whether
   * the short list carries it: in use, declared by a project, or added on this
   * machine. `standardRest` counts the standard ports that are none of those,
   * which the short list says in one line and `walkdown hub standard` lists.
   * Every standard row is still in `rows`, so a caller that wants them all has
   * them.
   *
   * @returns {{ rows: any[], unavailable: string | null, standardRest: number }}
   */
  function ports() {
    const heard = ctx.hub.listening();
    const unavailable = ctx.hub.listening.unavailable ?? null;
    const within = (a, b) => heard.filter((l) => l.port >= a && l.port <= b);

    const row = (base, first, last) => {
      const here = within(first, last);
      const top = here[0];
      const isApp = base.kind === 'app';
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
        state: isApp ? (here.length ? 'up' : 'not answering') : here.length ? 'in use' : 'free',
        usedBy: top ? usedByText(top) : null,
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
        { kind: 'hub', use: `walkdown's own ports. The hub itself is on ${ctx.hubPort}.` },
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
    let standardRest = 0;
    for (const s of ctx.hub.standardList()) {
      explained.add(s.port);
      const { declaredBy, shown } = describeStandard(s, heard, projects);
      if (!shown) standardRest += 1;
      rows.push({
        ...row({ kind: 'standard', use: s.use, from: s.from }, s.port, s.port),
        declaredBy,
        shown,
        // `kind` of a row says which sort of row it is, so what sort of tool
        // uses a standard port goes by another name.
        standardKind: s.kind ?? null,
      });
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
              ? `in use inside ${project}'s range, not started by walkdown, and not taken by any worktree`
              : 'in use, not started by walkdown, and not known to walkdown',
          },
          l.port,
          l.port,
        ),
      );
    }
    return { rows, unavailable, standardRest };
  }

  return { ports, problems };
}
