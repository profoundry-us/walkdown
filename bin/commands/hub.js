import { homedir } from 'node:os';
import { parseArgs } from 'node:util';
import { projectFolder, registeredProjects, shownCommand } from '../../lib/machine-hub.js';
import { dim } from '../../lib/report/tty.js';
import { end } from './context.js';
import { hubPort } from './hub-env.js';
import { installVerbs } from './hub-install.js';
import { runVerbs } from './hub-run.js';
import {
  folderTyped,
  guarded,
  knownProjects,
  listOf,
  numberTyped,
  openHub,
  projectNamed,
  refuseWith,
  tilde,
  word,
  writeFor,
} from './hub-support.js';
import { dispatch } from './noun.js';

/*
 * `walkdown hub` (ADR 0019): what this machine knows about its projects'
 * ports, apps and commands, and the hub that starts them.
 *
 * Reads cover every project and write nothing. A write names its project with
 * `--project` and never takes it from the folder it is run in
 * (hub.machine.kept-on-the-machine). The words a line uses are fixed: an app is
 * `up` or `not answering`, any other port is `in use` or `free`, and a program
 * the system will not name is `unknown program`.
 */

const NOT_BY_US = 'not started by walkdown';

/** Text with the person's own home shortened to `~`, wherever it appears. */
const tildeText = (s) => String(s).replaceAll(`${homedir()}/`, '~/');

/*
 * The data as JSON. JSON escapes the control characters itself, and leaves the
 * characters that turn text around as they are, so those are written as their
 * \u escapes too: the same JSON to a program, and nothing a terminal turns.
 */
const json = (data) =>
  console.log(
    JSON.stringify(data, null, 2).replace(
      /[\u202a-\u202e\u2066-\u2069]/g,
      (ch) => `\\u${ch.charCodeAt(0).toString(16).padStart(4, '0')}`,
    ),
  );

/** A table row: the name, the port, whether it answers, the program and the rest. */
function row(indent, name, port, now, program, detail) {
  const line = `${' '.repeat(indent)}${padName(name, 12 - (indent - 2))}${String(port).padEnd(7)}${now.padEnd(15)}${programCell(program)}${detail ?? ''}`;
  return line.trimEnd();
}
/** A name column, never run into the port after it. */
const padName = (name, width) => (name.length >= width ? `${name} ` : name.padEnd(width));

/** The program column: sixteen wide, and never run into the column after it. */
const programCell = (program) => {
  const text = program ?? '-';
  return text.length >= 16 ? `${text} ` : text.padEnd(16);
};
const HEADER = dim('  NAME        PORT   NOW            PROGRAM         DETAIL');

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const spanText = (r) => `${r.first} to ${r.first + r.size - 1}`;

/** Projects the hub keeps, then any the registry knows that it does not, as a range lists them. */
function everyProject(hub) {
  const known = hub.projects();
  const names = new Set(known.map((p) => p.name));
  const extra = registeredProjects()
    .filter((n) => !names.has(n))
    .map((n) => ({
      name: n,
      folder: projectFolder(n),
      range: null,
      apps: [],
      commands: null,
    }));
  return [...known, ...extra];
}

/** A free first port as a command word, or null where none is left. */
function suggestion(hub, except = null) {
  try {
    return hub.suggestRange({ except });
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ list */

async function list(args) {
  const { values } = parseArgs({ args, options: { json: { type: 'boolean' } } });
  const hub = openHub();
  const projects = hub.projects();
  const { rows, unavailable } = hub.ports();
  const shown = [];
  for (const p of projects) {
    const status = p.apps.length ? await hub.status(p.name) : null;
    const apps = p.apps.map((a) => {
      const r = rows.find((x) => x.kind === 'app' && x.project === p.name && x.app === a.name);
      const up = r?.state === 'up';
      return {
        ...a,
        state: a.port === null ? 'not answering' : (r?.state ?? 'not answering'),
        program: r?.program ?? null,
        pid: r?.pid ?? null,
        usedBy: r?.usedBy ?? null,
        startedByWalkdown: up ? !!status?.startedHere : null,
      };
    });
    shown.push({ ...p, apps });
  }
  if (values.json) {
    json({ projects: shown, unavailable });
    return;
  }
  if (!shown.length) {
    const example = knownProjects(hub)[0];
    console.log('No project has a range yet.');
    console.log('Give one a range first, for example:');
    console.log(
      `  walkdown hub range set --project ${example ? word(example) : '<name>'} --first ${suggestion(hub) ?? '<port>'}`,
    );
    return;
  }
  console.log(`walkdown hub: ${plural(shown.length, 'project')} on this machine`);
  console.log(HEADER);
  for (const p of shown) {
    console.log('');
    console.log(`${padName(p.name, 14)}${tilde(p.folder ?? '')}`.trimEnd());
    console.log(`  range       ${p.range ? spanText(p.range) : 'none yet'}`);
    if (!p.apps.length) {
      console.log(
        `  apps        none yet. Add one with: walkdown hub app add --project ${word(p.name)} --name <app> --place 0`,
      );
    }
    for (const a of p.apps) {
      const outside = p.range && a.place === null && a.port !== null && !inRange(p.range, a.port);
      const detail = [
        a.place === null ? `its own port${outside || !p.range ? ', outside the range' : ''}` : '',
        a.startedByWalkdown === false ? NOT_BY_US : '',
      ]
        .filter(Boolean)
        .join('; ');
      console.log(
        row(2, a.name, a.port ?? '-', a.state, a.state === 'up' ? a.usedBy : null, detail),
      );
    }
    const c = p.commands;
    if (!c) {
      console.log(
        `  start       none. Set one with: walkdown hub command set --project ${word(p.name)} --start "<command>"`,
      );
    } else {
      console.log(
        `  start       ${shownCommand(c.start)}, in ${shownCommand(tilde(c.in))}. ${c.confirmed ? 'Confirmed.' : `Waits for a person to confirm it: walkdown hub confirm --project ${word(p.name)}`}`,
      );
    }
  }
  console.log('');
  console.log(dim('An app is up when its port answers, whoever started it.'));
  console.log(dim('Every port, and what is using it: walkdown hub ports'));
  if (unavailable) console.log(dim(unavailable));
}

const inRange = (range, port) => port >= range.first && port < range.first + range.size;

/* ----------------------------------------------------------------- ports */

async function ports(args) {
  const { values } = parseArgs({ args, options: { json: { type: 'boolean' } } });
  const hub = openHub();
  const all = hub.ports();
  if (values.json) {
    json({ ...all, problems: hub.problems() });
    return;
  }
  const { rows, unavailable, standardRest } = all;
  const projects = hub.projects();
  const hubRow = rows.find((r) => r.kind === 'hub');
  const ranges = rows.filter((r) => r.kind === 'range');
  const appsOf = (name) => rows.filter((r) => r.kind === 'app' && r.project === name);
  const pool = rows
    .filter((r) => r.kind === 'claim' || (r.kind === 'other' && r.project))
    .sort((a, b) => a.first - b.first);
  const standard = rows.filter((r) => r.kind === 'standard' && r.shown);
  const stray = rows.filter((r) => r.kind === 'other' && !r.project).length;
  const port = hubPort();
  // An app that answers and that walkdown did not start says so, as `walkdown hub` does.
  const startedHere = new Map();
  for (const p of projects.filter((x) => x.apps.length))
    startedHere.set(p.name, !!(await hub.status(p.name))?.startedHere);

  console.log('walkdown hub ports: every port walkdown knows of on this machine');
  console.log(HEADER);
  console.log('');
  console.log('RANGES  a hundred ports each, named by the first');
  console.log(
    `${'walkdown'.padEnd(14)}${`${hubRow.first} to ${hubRow.last}`.padEnd(15)}walkdown's own: the hub, and the servers walkdown starts for itself`,
  );
  const mine = hubRow.listeners.find((l) => l.port === port);
  console.log(
    row(
      2,
      'hub',
      port,
      mine ? 'in use' : 'free',
      mine ? (mine.program ?? 'unknown program') : null,
      mine ? 'this hub' : 'the hub is not running. `walkdown hub install` starts it at every login',
    ),
  );
  for (const r of ranges) {
    console.log(`${padName(r.project, 14)}${`${r.first} to ${r.last}`}`);
    const apps = appsOf(r.project);
    for (const a of apps) {
      const own = a.place === null;
      const detail = [
        own
          ? `its own port${inRange({ first: r.first, size: 100 }, a.port) ? '' : ', outside the range'}`
          : '',
        a.state === 'up' && startedHere.get(r.project) === false ? NOT_BY_US : '',
      ]
        .filter(Boolean)
        .join('; ');
      console.log(row(2, a.app, a.port, a.state, a.listening ? a.usedBy : null, detail));
    }
    const project = projects.find((p) => p.name === r.project);
    if (!project.apps.length) console.log('  no apps yet');
  }
  for (const p of projects.filter((x) => !x.range && x.apps.length)) {
    console.log(`${padName(p.name, 14)}no range yet`);
    for (const a of appsOf(p.name))
      console.log(row(2, a.app, a.port, a.state, a.listening ? a.usedBy : null, 'its own port'));
  }

  console.log('');
  console.log(
    'POOL  the rest of each range. A worktree is given one port per app, and gives it back',
  );
  if (!pool.length) console.log('  no port is taken from a pool');
  for (const r of pool) {
    const taken = r.kind === 'claim';
    console.log(
      row(
        2,
        taken ? r.app : '-',
        r.port,
        r.state,
        r.listening ? r.usedBy : null,
        taken
          ? `${r.project}, ${tilde(r.holder)}`
          : `${r.project}. ${capital(NOT_BY_US)}; passed over`,
      ),
    );
  }
  const free = ranges.map((r) => {
    const span = new Set(Array.from({ length: 100 }, (_, i) => r.first + i));
    for (const x of rows)
      if (
        (x.kind === 'app' || x.kind === 'standard') &&
        span.has(x.port) &&
        (x.kind === 'standard' || x.project === r.project)
      )
        span.delete(x.port);
    const size = span.size;
    for (const x of rows)
      if (
        (x.kind === 'claim' || x.kind === 'other') &&
        x.listeners !== undefined &&
        span.has(x.port) &&
        (x.kind === 'claim' ? x.project === r.project : true)
      )
        span.delete(x.port);
    return `${r.project} ${span.size} of ${size}`;
  });
  if (free.length) {
    console.log(`  Free to give out: ${free.join(', ')}.`);
    if (pool.some((r) => r.kind === 'other'))
      console.log(
        '  A port in use that walkdown did not start is passed over when ports are given out.',
      );
  }

  console.log('');
  console.log(
    'STANDARD  ports common tools use by default. Never given out, never inside a suggested range',
  );
  for (const r of standard) {
    const by = r.declaredBy[0];
    console.log(
      row(
        2,
        r.standardKind ?? '-',
        r.port,
        r.state,
        r.listening ? r.usedBy : null,
        `${r.use}. ${by ? `${by.project}'s ${by.app}` : r.from === 'machine' ? 'Added on this machine' : 'No project declares it'}`,
      ),
    );
  }
  console.log(
    `  ${plural(standardRest, 'other standard port')} ${standardRest === 1 ? 'is' : 'are'} free. \`walkdown hub standard\` lists them all.`,
  );
  console.log('');
  if (stray)
    console.log(
      dim(
        `${plural(stray, 'other port')} ${stray === 1 ? 'is' : 'are'} in use on this machine, outside any range.`,
      ),
    );
  console.log(
    dim(
      "up: an app's port answers. in use: a program is on the port now, named where the system says.",
    ),
  );
  console.log(
    dim(
      'free and not answering: nothing is on it. The same list as data: walkdown hub ports --json',
    ),
  );
  if (unavailable) console.log(dim(unavailable));
}

const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/* -------------------------------------------------------------- standard */

function standardList(args) {
  parseArgs({ args, options: {} });
  const hub = openHub();
  const all = hub.standardPorts();
  const added = all.filter((s) => s.from === 'machine').length;
  const inUse = all.filter((s) => s.inUse).length;
  console.log(
    `walkdown hub standard: ${plural(all.length, 'port')} that common tools use by default`,
  );
  console.log('Never given out from a pool, and never inside a suggested range.');
  console.log(
    `${all.length - added} came with walkdown. ${added} ${added === 1 ? 'was' : 'were'} added on this machine.`,
  );
  console.log(HEADER);
  for (const s of all) {
    const by = s.declaredBy[0];
    const detail = [
      s.use,
      by ? `${by.project}'s ${by.app}` : null,
      s.from === 'machine' ? 'Added on this machine' : 'Came with walkdown',
    ]
      .filter(Boolean)
      .join('. ');
    console.log(row(2, s.kind ?? '-', s.port, s.state, s.inUse ? s.usedBy : null, detail));
  }
  console.log(
    `${inUse} ${inUse === 1 ? 'is' : 'are'} in use. To add a port: walkdown hub standard add <port> --use <text>`,
  );
  console.log(
    'To remove one added here: walkdown hub standard remove <port>. Ports that came with walkdown stay.',
  );
}

const standardVerbs = {
  list: {
    usage: 'walkdown hub standard [list]',
    about: 'Every standard port, what it is for, and whether it is in use.',
    run: standardList,
  },
  add: {
    usage: 'walkdown hub standard add <port> --use <text>',
    about: 'Add a port this machine treats as standard, so it is never handed out.',
    run: (args) =>
      guarded(() => {
        const { values, positionals } = parseArgs({
          args,
          allowPositionals: true,
          options: { use: { type: 'string' }, 'as-agent': { type: 'boolean' } },
        });
        if (positionals.length !== 1) {
          return refuseWith([
            '`walkdown hub standard add` takes the port: `walkdown hub standard add <port> --use <text>`.',
            'Nothing was recorded.',
          ]);
        }
        const hub = openHub();
        const added = hub.addStandard(numberTyped(positionals[0]), values.use);
        console.log(`Added ${added.port} to this machine's standard ports: ${added.use}.`);
        console.log('walkdown will not give it out from a pool, or put it in a suggested range.');
        console.log(`To take it out: walkdown hub standard remove ${added.port}`);
      }, 'Nothing was recorded.'),
  },
  remove: {
    usage: 'walkdown hub standard remove <port>',
    about: 'Take away a port this machine added. The ports that came with walkdown stay.',
    run: (args) =>
      guarded(() => {
        const { positionals } = parseArgs({
          args,
          allowPositionals: true,
          options: { 'as-agent': { type: 'boolean' } },
        });
        if (positionals.length !== 1) {
          return refuseWith([
            '`walkdown hub standard remove` takes the port: `walkdown hub standard remove <port>`.',
            'Nothing was recorded.',
          ]);
        }
        const port = numberTyped(positionals[0]);
        const hub = openHub();
        if (hub.removeStandard(port)) {
          console.log(`Removed ${port} from this machine's standard ports.`);
          return undefined;
        }
        return refuseWith([
          `Port ${port} is not one this machine added, so there is nothing to remove.`,
          'Nothing was recorded.',
        ]);
      }, 'Nothing was recorded.'),
  },
};

/* ----------------------------------------------------------------- range */

function rangeList(args) {
  parseArgs({ args, options: { json: { type: 'boolean' } } });
  const hub = openHub();
  const all = everyProject(hub);
  if (!all.length) {
    console.log('walkdown hub range: no project is registered on this machine yet.');
    return;
  }
  const wide = Math.max(14, ...all.map((p) => p.name.length + 2));
  for (const p of all) {
    if (p.range) {
      console.log(`${p.name.padEnd(wide)}${spanText(p.range)}`);
    } else {
      console.log(
        `${p.name.padEnd(wide)}no range yet. Give it one with: walkdown hub range set --project ${word(p.name)} --first ${suggestion(hub, p.name) ?? '<port>'}`,
      );
    }
  }
}

function rangeSet(args) {
  const { values } = parseArgs({
    args,
    options: {
      project: { type: 'string' },
      first: { type: 'string' },
      'as-agent': { type: 'boolean' },
    },
  });
  const hub = openHub();
  const label = projectNamed(values.project, { hub, said: 'range set', args });
  if (!label) return;
  if (values.first === undefined) {
    return refuseWith([
      '`walkdown hub range set` needs the first port of the range: `--first <port>`.',
      'Nothing was recorded.',
    ]);
  }
  const done = writeFor(
    hub,
    label,
    (name) => hub.setRange(name, numberTyped(values.first)),
    (error) => [
      'Nothing was recorded.',
      ...(error.suggested
        ? [
            `No range holds ports ${error.suggested} to ${error.suggested + 99}, and none of them is a standard port. To use them:`,
            `  walkdown hub range set --project ${word(label)} --first ${error.suggested}`,
          ]
        : []),
    ],
    (error) => rangeRefusal(error.message),
  );
  if (!done) return;
  console.log(`${label}'s range is now ${done.range.first} to ${done.range.first + 99}.`);
  if (done.previous && done.previous.first !== done.range.first)
    console.log(`It was ${spanText(done.previous)}.`);
  if (done.moved.length) {
    console.log(
      `${listOf(done.moved.map((m) => m.app))} moved with it, to ${listOf(done.moved.map((m) => m.to))}.`,
    );
  }
  for (const w of done.warnings) {
    if (w.kind === 'ranges-overlap') {
      const other = w.projects.find((n) => n !== label);
      const theirs = hub.projects().find((p) => p.name === other)?.range;
      console.log(
        `⚠ Warning: that overlaps ${other}'s range at ${w.span.first} to ${w.span.last}${theirs ? ` (${other} holds ${spanText(theirs)})` : ''}.`,
      );
      console.log('  Two apps could be given the same port.');
      const to = suggestion(hub, label);
      console.log(
        `  Moving one project's range on this machine settles it.${to ? ' For example:' : ''}`,
      );
      if (to) console.log(`    walkdown hub range set --project ${word(label)} --first ${to}`);
      continue;
    }
    console.log('');
    console.log(`Warning: ${tildeText(w.message)}`);
  }
}

/** The ends a range may have: walkdown's rule, said where a person typed a first port outside it. */
const RANGE_FIRST = { lowest: 1024, highest: 49151, last: 49052 };

/** What a refused range says, in the sentences drawn for it (hub-range-refused). */
function rangeRefusal(message) {
  const within = `A range must lie within ${RANGE_FIRST.lowest} to ${RANGE_FIRST.highest}, so its first port is from ${RANGE_FIRST.lowest} to ${RANGE_FIRST.last}.`;
  const own = message.match(
    /^A range from (\d+) to (\d+) would overlap walkdown's own range, (\d+) to (\d+)\./,
  );
  if (own) {
    return [
      `The range ${own[1]} to ${own[2]} would overlap ${own[3]} to ${own[4]}, which are walkdown's own.`,
      'Those ports hold the hub, and the servers walkdown starts for itself.',
      within,
    ];
  }
  if (message.startsWith('A range lies within')) {
    return [
      within,
      `Below ${RANGE_FIRST.lowest} the system keeps ports for itself. Above ${RANGE_FIRST.highest} it hands them out at random to outgoing connections.`,
    ];
  }
  return [message];
}

const rangeVerbs = {
  list: {
    usage: 'walkdown hub range [list]',
    about: "Each project's range of a hundred ports, and the projects that have none.",
    run: rangeList,
  },
  set: {
    usage: 'walkdown hub range set --project <label> --first <port>',
    about:
      "Give a project the hundred ports that start at <port>. Refused inside walkdown's own 4700 to 4799, or outside 1024 to 49151.",
    run: (args) => guarded(() => rangeSet(args)),
  },
};

/* ------------------------------------------------------------------- app */

function appList(args) {
  parseArgs({ args, options: { json: { type: 'boolean' } } });
  const hub = openHub();
  const projects = hub.projects();
  const total = projects.reduce((n, p) => n + p.apps.length, 0);
  if (!projects.length) {
    console.log('walkdown hub app: no project has an app yet.');
    return;
  }
  console.log(`walkdown hub app: ${plural(total, 'app')} in ${plural(projects.length, 'project')}`);
  for (const p of projects) {
    console.log(`  ${p.name}${p.apps.length ? '' : '   none yet'}`);
    for (const a of p.apps) {
      const where =
        a.place === null
          ? 'its own port'
          : `place ${a.place}${p.range ? ` of ${spanText(p.range)}` : ''}`;
      console.log(`    ${padName(a.name, 12)}${String(a.port ?? '-').padEnd(7)}${where}`);
    }
  }
}

function appAdd(args) {
  const { values } = parseArgs({
    args,
    options: {
      project: { type: 'string' },
      name: { type: 'string' },
      place: { type: 'string' },
      port: { type: 'string' },
      'as-agent': { type: 'boolean' },
    },
  });
  const hub = openHub();
  const label = projectNamed(values.project, { hub, said: 'app add', args });
  if (!label) return;
  if (!values.name) {
    return refuseWith([
      "`walkdown hub app add` needs the app's name: `--name <app>`.",
      'Nothing was recorded.',
    ]);
  }
  const where =
    values.place !== undefined
      ? { place: numberTyped(values.place) }
      : values.port !== undefined
        ? { port: numberTyped(values.port) }
        : {};
  if (values.place !== undefined && values.port !== undefined) {
    // Both is as wrong as neither, and the library says so in its own words.
    Object.assign(where, { port: numberTyped(values.port) });
  }
  const done = writeFor(
    hub,
    label,
    (name) => hub.setApp(name, values.name, where),
    (error) => [
      'Nothing was recorded.',
      ...(error.needsRange
        ? [
            `Give ${label} a range first, then add the app again:`,
            `  walkdown hub range set --project ${word(label)} --first ${error.suggested ?? '<port>'}`,
          ]
        : []),
    ],
  );
  if (!done) return;
  const project = hub.projects().find((p) => p.name === label);
  const app = done.app;
  if (app.place !== null) {
    console.log(
      `${app.name} is at ${app.port}, place ${app.place} of ${label}'s range ${spanText(project.range)}.`,
    );
    console.log(
      `A blueprint of ${label} can now name it: \`app: ${app.name}\` in its local target.`,
    );
  } else {
    console.log(
      `${app.name} is at ${app.port}. That port is its own${project.range ? `, outside ${label}'s range ${spanText(project.range)}` : ''}.`,
    );
  }
  if (app.place === null) {
    if (done.inUse) {
      console.log(
        `${done.inUse.usedBy} is using ${app.port} now. The app may simply be running, so this is not a warning.`,
      );
    }
    console.log('`walkdown hub ports` lists it.');
    console.log('walkdown warns if another project declares the same port.');
  }
  for (const w of done.warnings) {
    console.log('');
    console.log(`Warning: ${tildeText(w.message)}`);
  }
  if (done.unavailable) console.log(dim(done.unavailable));
}

function appRemove(args) {
  const { values } = parseArgs({
    args,
    options: {
      project: { type: 'string' },
      name: { type: 'string' },
      'as-agent': { type: 'boolean' },
    },
  });
  const hub = openHub();
  const label = projectNamed(values.project, { hub, said: 'app remove', args });
  if (!label) return;
  if (!values.name) {
    return refuseWith([
      "`walkdown hub app remove` needs the app's name: `--name <app>`.",
      'Nothing was recorded.',
    ]);
  }
  if (!hub.projects().some((p) => p.name === label)) {
    return refuseWith([
      `The hub keeps no record of ${label}, so it has no app called ${values.name}.`,
      'Nothing was recorded.',
    ]);
  }
  if (hub.removeApp(label, values.name)) {
    console.log(`Removed ${values.name} from ${label}.`);
    return;
  }
  refuseWith([`${label} has no app called ${values.name}.`, 'Nothing was recorded.']);
}

const appVerbs = {
  list: {
    usage: 'walkdown hub app [list]',
    about: "Each project's apps and their ports.",
    run: appList,
  },
  add: {
    usage: 'walkdown hub app add --project <label> --name <app> --place <n>|--port <n>',
    about:
      "Record an app by name, at a place from 0 to 99 in the project's range, or at a port of its own.",
    run: (args) => guarded(() => appAdd(args)),
  },
  remove: {
    usage: 'walkdown hub app remove --project <label> --name <app>',
    about: "Take an app out of a project's record.",
    run: (args) => guarded(() => appRemove(args)),
  },
};

/* ----------------------------------------------------------------- claim */

function claim(args) {
  const { values } = parseArgs({
    args,
    options: {
      project: { type: 'string' },
      for: { type: 'string' },
      app: { type: 'string', multiple: true },
      'as-agent': { type: 'boolean' },
    },
  });
  const hub = openHub();
  const label = projectNamed(values.project, { hub, said: 'claim', args });
  if (!label) return;
  if (!values.for) {
    return refuseWith([
      "`walkdown hub claim` needs the worktree's folder: `--for <folder>`.",
      'Nothing was recorded.',
    ]);
  }
  const folder = folderTyped(values.for);
  const done = writeFor(hub, label, (name) =>
    hub.claim(name, folder, values.app?.length ? values.app : undefined),
  );
  if (!done) return;
  const entries = Object.entries(done.ports);
  console.log(`Ports for ${tilde(folder)}, from ${label}'s pool:`);
  for (const [app, port] of entries) console.log(`  ${padName(app, 12)}${port}`);
  const last = Math.max(...entries.map(([, p]) => p));
  const project = hub.projects().find((p) => p.name === label);
  for (const c of hub.claims()) {
    if (c.holder === folder) continue;
    for (const port of Object.values(c.ports)) {
      if (port < last && project.range && inRange(project.range, port))
        console.log(`Passed over: ${port}, held by ${tilde(c.holder)}.`);
    }
  }
  for (const p of done.passedOver) {
    const program = p.usedBy === 'unknown program' ? 'an unknown program' : p.usedBy;
    console.log(
      `Passed over: ${p.port}, because a program is using it: ${program}. It was ${NOT_BY_US}.`,
    );
  }
  console.log(
    `Asking again for ${tilde(folder)} gives ${entries.length === 1 ? 'this same port' : `these same ${entries.length === 2 ? 'two' : entries.length} ports`}.`,
  );
  console.log(`To give them back: walkdown hub release --for ${tilde(folder)}`);
}

function release(args) {
  const { values } = parseArgs({
    args,
    options: { for: { type: 'string' }, 'as-agent': { type: 'boolean' } },
  });
  if (!values.for) {
    return refuseWith([
      "`walkdown hub release` needs the worktree's folder: `--for <folder>`.",
      'Nothing was recorded.',
    ]);
  }
  const folder = folderTyped(values.for);
  const had = openHub().release(folder);
  if (!had) {
    console.log(`${tilde(folder)} holds no ports. Nothing changed.`);
    return;
  }
  console.log(`Gave back ${listOf(Object.values(had.ports).map(String))} from ${tilde(folder)}.`);
}

/* ------------------------------------------------------------------ verbs */

const verbs = {
  list: {
    usage: 'walkdown hub [list] [--json]',
    about:
      'Each project this machine keeps, with its range, its apps at their ports, and whether each is up or not answering.',
    run: list,
  },
  ports: {
    usage: 'walkdown hub ports [--json]',
    about:
      'Every range and whose it is, every port taken from a pool, and each standard port in use, declared or added.',
    run: ports,
  },
  standard: {
    usage: 'walkdown hub standard [list] | add <port> --use <text> | remove <port>',
    about: 'The ports common tools use by default, which walkdown never hands out.',
    run: (args) => dispatch('hub standard', standardVerbs, args),
  },
  range: {
    usage: 'walkdown hub range [list] | set --project <label> --first <port>',
    about: "A project's hundred ports, named by the first.",
    run: (args) => dispatch('hub range', rangeVerbs, args),
  },
  app: {
    usage:
      'walkdown hub app [list] | add --project <label> --name <app> --place <n>|--port <n> | remove --project <label> --name <app>',
    about: "A project's apps by name, each at a place in its range or a port of its own.",
    run: (args) => dispatch('hub app', appVerbs, args),
  },
  claim: {
    usage: 'walkdown hub claim --project <label> --for <folder> [--app <app>...]',
    about:
      "Give a worktree one port per app from its project's pool. Asking again gives the same ports.",
    run: (args) => guarded(() => claim(args)),
  },
  release: {
    usage: 'walkdown hub release --for <folder>',
    about: 'Give back the ports a worktree holds.',
    run: (args) => guarded(() => release(args)),
  },
  ...runVerbs,
  ...installVerbs,
};

export async function run(args) {
  await dispatch('hub', verbs, args);
  return end(process.exitCode ?? 0);
}
