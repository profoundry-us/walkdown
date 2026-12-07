import { createInterface } from 'node:readline/promises';
import { parseArgs } from 'node:util';
import { askHub, shownCommand, unshowableIn } from '../../lib/machine-hub.js';
import { dim } from '../../lib/report/tty.js';
import { fakeAnswer, hubMayBeAsked, hubPort, startWait } from './hub-env.js';
import {
  folderTyped,
  guarded,
  hubPageAddress,
  knownProjects,
  listOf,
  openHub,
  projectNamed,
  refuseWith,
  tilde,
  word,
  writeFor,
} from './hub-support.js';
import { dispatch } from './noun.js';

/*
 * The commands a project runs (ADR 0019 §5): `hub command` records them,
 * `hub confirm` is a person agreeing to them, and `hub start` and `hub stop`
 * run them.
 *
 * Only a person at a terminal confirms. `--as-agent` is refused outright, and
 * with no terminal to ask nothing is recorded. WALKDOWN_TEST_TTY_ANSWER stands
 * in for the terminal in scenarios and tests, and hub-env.js says why it can
 * never do that on a real machine.
 *
 * A start or stop asks the running hub first, so that the app belongs to the
 * hub and outlives an agent's shell; only where no hub answers does it run the
 * command here, with the library, and says the same things either way.
 */

/** The whole account these commands run with, as the confirm prompt says it. */
const ask = (label) => `Let walkdown run these for ${label}, with your account, when asked? [y/N] `;

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** How long, as a person reads it. */
const after = (ms) => (ms < 1000 ? 'less than a second' : `${Math.round(ms / 1000)}s`);

const findProject = (hub, label) => hub.projects().find((p) => p.name === label);

/**
 * The start, stop and folder, one to a line, each with any character that
 * cannot be shown escaped: a carriage return or an escape printed raw would
 * change what the terminal shows of the line a person reads before a yes.
 */
const commandLines = (c, indent = '  ') => [
  `${indent}${'start'.padEnd(12)}${shownCommand(c.start)}`,
  ...(c.stop ? [`${indent}${'stop'.padEnd(12)}${shownCommand(c.stop)}`] : []),
  `${indent}${'in'.padEnd(12)}${shownCommand(tilde(c.in))}`,
];

/** Where a person confirms, other than at a terminal. */
const whereToConfirm = (label) => [
  `  At a terminal:  walkdown hub confirm --project ${word(label)}`,
  `  On the hub's page:  ${hubPageAddress(hubPort())}`,
];

/**
 * A project that is not the hub's yet, or has no commands, refused for a verb
 * that needs them. Returns the project, or null once it has refused.
 */
function projectWithCommands(hub, label, doing) {
  const project = findProject(hub, label);
  if (project?.commands) return project;
  if (!project && !knownProjects(hub).includes(label)) {
    refuseWith([
      `No project is registered as ${label}.`,
      `The projects registered here are ${knownProjects(hub).join(', ')}.`,
      'Nothing was run.',
    ]);
    return null;
  }
  refuseWith([
    `${label} has no start command, so there is nothing to ${doing}.`,
    `Set one: walkdown hub command set --project ${word(label)} --start "<command>"`,
    'Nothing was run.',
  ]);
  return null;
}

/* --------------------------------------------------------------- command */

function commandList(args) {
  parseArgs({ args, options: { json: { type: 'boolean' } } });
  const hub = openHub();
  const projects = hub.projects();
  if (!projects.length) {
    console.log('walkdown hub command: no project has a command yet.');
    console.log('Set one: walkdown hub command set --project <name> --start "<command>"');
    return;
  }
  console.log(`walkdown hub command: ${plural(projects.length, 'project')}`);
  for (const p of projects) {
    console.log('');
    console.log(p.name);
    if (!p.commands) {
      console.log(
        `  none. Set one: walkdown hub command set --project ${word(p.name)} --start "<command>"`,
      );
      continue;
    }
    for (const line of commandLines(p.commands, '  ')) console.log(line);
    console.log(
      p.commands.confirmed
        ? '  A person has confirmed these.'
        : `  Waiting for a person to confirm them: walkdown hub confirm --project ${word(p.name)}`,
    );
  }
}

function commandSet(args) {
  const { values } = parseArgs({
    args,
    options: {
      project: { type: 'string' },
      start: { type: 'string' },
      stop: { type: 'string' },
      in: { type: 'string' },
      'as-agent': { type: 'boolean' },
    },
  });
  const hub = openHub();
  const label = projectNamed(values.project, { hub, said: 'command set', args });
  if (!label) return;
  const given = {};
  if (values.start !== undefined) given.start = values.start;
  if (values.stop !== undefined) given.stop = values.stop;
  if (values.in !== undefined) given.in = folderTyped(values.in);
  const earlier = findProject(hub, label)?.commands ?? null;
  const done = writeFor(hub, label, (name) => hub.setCommands(name, given));
  if (!done) return;
  if (!done.commands) {
    console.log(`Removed ${label}'s commands from this machine. Nothing was run.`);
    return;
  }
  console.log(`Recorded for ${label} on this machine. Nothing was run.`);
  for (const line of commandLines(done.commands)) console.log(line);
  if (earlier) {
    // Commands that were there before: say what went with the change, and that a person confirms again.
    if (done.stopRemoved)
      console.log(
        `The stop command ${shownCommand(done.stopRemoved)} was removed, because it went with the old start command.`,
      );
    console.log(
      `${done.commands.stop ? 'The commands wait' : 'The start command waits'} to be confirmed again: walkdown hub confirm --project ${word(label)}`,
    );
    return;
  }
  console.log('Each command runs in the folder it is given.');
  console.log(
    "walkdown will not run these until a person confirms them. They run with that person's whole account.",
  );
  console.log('Any change to a command or the folder waits to be confirmed again.');
  for (const line of whereToConfirm(label)) console.log(line);
}

/* --------------------------------------------------------------- confirm */

/** The answer at the terminal: the person's, or the test's where a test home says so. */
async function answer(label) {
  const said = fakeAnswer();
  if (said) {
    console.log(`${ask(label)}${said}`);
    return said;
  }
  if (!process.stdin.isTTY) return null;
  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await terminal.question(ask(label))).trim().toLowerCase();
  } finally {
    terminal.close();
  }
}

async function confirm(args) {
  const { values } = parseArgs({
    args,
    options: { project: { type: 'string' }, 'as-agent': { type: 'boolean' } },
  });
  const hub = openHub();
  if (values['as-agent']) {
    const label = values.project;
    return refuseWith([
      'An agent cannot confirm a command.',
      "Only a person does, because the command runs with that person's whole account.",
      'Nothing was confirmed.',
      '',
      `A person confirms ${label ? `${label}'s` : "the project's"} commands at a terminal, or on the hub's page:`,
      `  walkdown hub confirm --project ${label ? word(label) : '<name>'}`,
      `  ${hubPageAddress(hubPort())}`,
    ]);
  }
  const label = projectNamed(values.project, { hub, said: 'confirm', args });
  if (!label) return;
  const project = projectWithCommands(hub, label, 'confirm');
  if (!project) return;
  const c = project.commands;
  // Written into hub.yml by hand past the door: shown escaped, and not asked about.
  const bad = unshowableIn(c);
  if (bad) {
    return refuseWith([
      `${label}'s ${bad.what} holds a character that cannot be shown, so it cannot be confirmed:`,
      ...commandLines(c),
      `Set it again: walkdown hub command set --project ${word(label)} --start "<command>"`,
      'Nothing was recorded.',
    ]);
  }
  if (c.confirmed) {
    console.log(`${label}'s commands are already confirmed, exactly as they are. Nothing changed.`);
    return;
  }
  if (!fakeAnswer() && !process.stdin.isTTY) {
    return refuseWith([
      'Nothing was recorded, because no person was there to answer.',
      `Confirm ${label}'s commands in a person's terminal:`,
      `  walkdown hub confirm --project ${word(label)}`,
      "Or on the hub's page:",
      `  ${hubPageAddress(hubPort())}`,
    ]);
  }
  console.log(`Confirm these commands for ${label}:`);
  for (const line of commandLines(c)) console.log(line);
  const said = await answer(label);
  if (said !== 'y' && said !== 'yes') {
    return refuseWith([`Nothing was recorded. ${label}'s commands are still not confirmed.`]);
  }
  // Exactly what was shown: if it changed while the person read it, nothing is confirmed.
  hub.confirm(label, { start: c.start, stop: c.stop, in: c.in });
  console.log('Confirmed. It is recorded against exactly these commands and this folder.');
  console.log('If either command or the folder changes, walkdown asks again.');
  console.log(`Nothing was run. To start ${label}: walkdown hub start --project ${word(label)}`);
}

/* ----------------------------------------------------- start and stop */

/** A refusal as the library throws it, from what a running hub answered. */
function refusalFrom(body) {
  return Object.assign(new Error(body.error ?? 'The hub refused.'), { refused: true, ...body });
}

/**
 * Ask the running hub for a start or stop; null where none answers.
 * A hub that answers anything but success refused, and says why.
 */
async function viaHub(label, what) {
  if (!hubMayBeAsked()) return null;
  const answered = await askHub(`/hub/api/projects/${encodeURIComponent(label)}/${what}`, {
    method: 'POST',
    body: {},
    port: hubPort(),
  });
  if (!answered) return null;
  if (answered.status !== 200) throw refusalFrom(answered.body);
  return answered.body;
}

/** The end of a command's output, as a block, without walkdown's own header line. */
function outputBlock(text) {
  const lines = String(text ?? '')
    .split('\n')
    .filter((l) => l && !l.startsWith('[walkdown] '));
  return lines.map((l) => `  ${l}`);
}

/** Say that a command was not confirmed, and where a person does that. */
function unconfirmed(hub, label, doing, which) {
  const c = findProject(hub, label)?.commands;
  const lines = [
    `Nothing was ${doing}, because no person has confirmed ${label}'s ${which} command.`,
  ];
  if (c) {
    lines.push(`  ${'start'.padEnd(12)}${shownCommand(c.start)}`);
    if (which === 'stop' && c.stop) lines.push(`  ${'stop'.padEnd(12)}${shownCommand(c.stop)}`);
    lines.push(`  ${'in'.padEnd(12)}${shownCommand(tilde(c.in))}`);
  }
  lines.push(
    `A person confirms it at a terminal with \`walkdown hub confirm --project ${word(label)}\`, or on the hub's page:`,
    `  ${hubPageAddress(hubPort())}`,
    `When it is confirmed, run the ${which} again.`,
  );
  return lines;
}

async function start(args) {
  const { values } = parseArgs({
    args,
    options: { project: { type: 'string' }, 'as-agent': { type: 'boolean' } },
  });
  const hub = openHub();
  const label = projectNamed(values.project, { hub, said: 'start', args });
  if (!label) return;
  if (!projectWithCommands(hub, label, 'start')) return;

  let r;
  try {
    r = (await viaHub(label, 'start')) ?? (await hub.start(label, wait()));
  } catch (error) {
    if (error?.unconfirmed) return refuseWith(unconfirmed(hub, label, 'started', 'start'));
    throw error;
  }
  const tail = r.output ?? r.tail ?? null;
  const names = r.apps.map((a) => `${a.name} at ${a.port}`);

  if (r.already) {
    console.log(`${label} is already up: ${listOf(names)} answer. Nothing was run.`);
    return;
  }
  console.log(
    `Running \`${shownCommand(r.command)}\` in ${shownCommand(tilde(r.in))}, in your login shell and apart from this terminal.`,
  );
  // A start that has already exited keeps nothing running.
  if (!r.exited) console.log('It keeps running if this terminal closes or the hub restarts.');
  if (r.note) console.log(r.note);
  if (!r.apps.length) return;
  if (r.up) {
    console.log('Waiting for each app to answer at its port...');
    for (const a of r.apps)
      console.log(`  ${a.name.length >= 12 ? `${a.name} ` : a.name.padEnd(12)}up at ${a.port}`);
    console.log(`${label} is up after ${after(r.waitedMs)}.`);
    console.log(dim(`To stop it: walkdown hub stop --project ${word(label)}`));
    return;
  }
  const down = r.apps.filter((a) => !a.up);
  const where = listOf(down.map((a) => String(a.port)));
  const lines = [
    `${listOf(down.map((a) => a.name))} did not come up at ${where}${r.exited ? '.' : ` after waiting ${after(r.waitedMs)}.`}`,
    r.exited
      ? `The start command ${r.exited.signal ? `was ended by ${r.exited.signal}` : `exited with status ${r.exited.code}`} ${r.waitedMs < 1000 ? 'in' : 'after'} ${after(r.waitedMs)}.`
      : 'The start command is still running.',
  ];
  const block = outputBlock(tail);
  if (block.length) lines.push('The last lines it printed:', ...block);
  lines.push(
    r.exited
      ? `Fix the error above, then run \`walkdown hub start --project ${word(label)}\` again.`
      : `It may be slow, or stuck. To stop it: walkdown hub stop --project ${word(label)}`,
  );
  return refuseWith(lines, 1);
}

/** Starts wait 20s; a test home may shorten it. */
const wait = () => (startWait() ? { wait: startWait() } : undefined);

async function stop(args) {
  const { values } = parseArgs({
    args,
    options: { project: { type: 'string' }, 'as-agent': { type: 'boolean' } },
  });
  const hub = openHub();
  const label = projectNamed(values.project, { hub, said: 'stop', args });
  if (!label) return;
  if (!findProject(hub, label)) {
    return refuseWith([
      `The hub keeps no record of ${label}, so there is nothing to stop.`,
      'Nothing was stopped.',
    ]);
  }
  let r;
  try {
    r = (await viaHub(label, 'stop')) ?? (await hub.stop(label));
  } catch (error) {
    if (error?.unconfirmed) return refuseWith(unconfirmed(hub, label, 'stopped', 'stop'));
    if (error?.notStarted || error?.exited) {
      const names = error.apps ?? [];
      const own = names.length
        ? names.length === 1
          ? `${label}'s app was not started by walkdown.`
          : `${label}'s apps ${listOf(names)} were not started by walkdown.`
        : `${label} was not started by walkdown.`;
      return refuseWith([
        'Nothing was stopped.',
        error.exited
          ? 'What walkdown started has exited, and with no stop command it cannot stop what is up now.'
          : 'Without a stop command, walkdown stops only what its own start ran.',
        ...(error.exited ? [] : [own]),
        `To give ${label} a stop command, then confirm it:`,
        `  walkdown hub command set --project ${word(label)} --stop "<the command that stops ${label}>"`,
        `  ${error.offer?.confirm ?? `walkdown hub confirm --project ${word(label)}`}`,
      ]);
    }
    throw error;
  }
  if (r.note && !r.stopped) {
    console.log(r.note);
    return;
  }
  const names = r.apps.map((a) => a.name);
  if (r.stopped) {
    console.log(
      r.how === 'command'
        ? `Ran ${label}'s stop command \`${shownCommand(r.command)}\`.`
        : `Stopped what ${label}'s start ran, with everything it started.`,
    );
    console.log(
      names.length
        ? `${label}'s ${names.length === 1 ? 'app is' : 'apps are'} not answering.`
        : `${label} declares no app, so there is no port to check.`,
    );
    return;
  }
  const still = r.apps.filter((a) => a.up);
  const lines = [
    `${listOf(still.map((a) => a.name))} still answer${still.length === 1 ? 's' : ''} at ${listOf(still.map((a) => String(a.port)))}, so ${label} is not stopped.`,
  ];
  const block = outputBlock(r.output ?? r.tail);
  if (block.length) lines.push('The last lines of its output:', ...block);
  return refuseWith(lines, 1);
}

/* ------------------------------------------------------------------ verbs */

export const runVerbs = {
  command: {
    usage:
      'walkdown hub command [list] | set --project <label> [--start <cmd>] [--stop <cmd>] [--in <folder>]',
    about:
      "A project's start and stop commands, which wait for a person to confirm them before they run.",
    run: (args) => guardedNoun(args),
  },
  confirm: {
    usage: 'walkdown hub confirm --project <label>',
    about:
      "A person reads a project's commands and agrees to run them with their account. An agent cannot.",
    run: (args) => guarded(() => confirm(args)),
  },
  start: {
    usage: 'walkdown hub start --project <label>',
    about:
      "Run the project's confirmed start command apart from this terminal, and say when each app answers.",
    run: (args) => guarded(() => start(args)),
  },
  stop: {
    usage: 'walkdown hub stop --project <label>',
    about: "Run the project's stop command, or stop only what walkdown's own start ran.",
    run: (args) => guarded(() => stop(args)),
  },
};

const commandVerbs = {
  list: {
    usage: 'walkdown hub command [list]',
    about: "Each project's commands, their folder, and whether a person has confirmed them.",
    run: commandList,
  },
  set: {
    usage:
      'walkdown hub command set --project <label> [--start <cmd>] [--stop <cmd>] [--in <folder>]',
    about:
      'Record the start and stop commands. A start given alone replaces both; a stop or folder given alone changes only that.',
    run: (args) => guarded(() => commandSet(args)),
  },
};

function guardedNoun(args) {
  return dispatch('hub command', commandVerbs, args);
}
