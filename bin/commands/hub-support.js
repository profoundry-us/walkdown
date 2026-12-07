import { existsSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { isAbsolute, resolve } from 'node:path';
import {
  hubRecordFile,
  machineHubWith,
  projectFolder,
  registeredProjects,
} from '../../lib/machine-hub.js';
import { end } from './context.js';
import { hubPort } from './hub-env.js';

/*
 * What every `walkdown hub` verb shares: the hub built for the command line,
 * the refusals, and the one rule that a write names its project.
 *
 * A refusal is a sentence for a person on standard error, with the exit code 2
 * and a line that says what was left undone. The library marks its own with
 * `refused` (lib/hub/refuse.js); anything else is a bug and is thrown on.
 */

/**
 * The machine's hub, as the command line uses it. What is listening and where
 * the login items go come from the hub itself (lib/machine-hub.js).
 *
 * @param {{ forInstall?: boolean }} [options] an install asks the hub's own port, which a test may name
 */
export const openHub = ({ forInstall = false } = {}) =>
  machineHubWith(forInstall ? { hubPort: hubPort() } : {});

/** A path as a person reads it: their own home shortened to `~`. */
export const tilde = (p) =>
  typeof p === 'string' && (p === homedir() || p.startsWith(`${homedir()}/`))
    ? `~${p.slice(homedir().length)}`
    : p;

/** A folder a person typed: `~` and relative paths worked out from where they typed it. */
export function folderTyped(text) {
  if (text === '~') return homedir();
  if (text.startsWith('~/')) return resolve(homedir(), text.slice(2));
  return isAbsolute(text) ? text : resolve(process.cwd(), text);
}

/** A name as it is typed in a command: bare when it is a plain word. */
export const word = (name) => (/^[\w.-]+$/.test(name) ? name : JSON.stringify(name));

/** `a`, `a and b`, `a, b and c`. */
export const listOf = (words) =>
  words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;

/** Say lines on standard error, and finish with the exit code that means "refused, nothing run". */
export function refuseWith(lines, code = 2) {
  for (const l of [lines].flat()) console.error(l);
  end(code);
}

/** Run a verb, and turn a refusal of the library's into its sentence and exit 2. */
/** @param {() => any} run @param {string | string[]} [after] */
export async function guarded(run, after = []) {
  try {
    return await run();
  } catch (error) {
    if (!error?.refused) throw error;
    return refuseWith([error.message, ...[after].flat()]);
  }
}

/** The labels of every project this machine knows: the registry's, then any only the hub has. */
export function knownProjects(hub) {
  const labels = registeredProjects();
  for (const p of hub.projects()) if (!labels.includes(p.name)) labels.push(p.name);
  return labels;
}

const shell = (w) => (/^[\w./:@=+~-]+$/.test(w) ? w : JSON.stringify(w));

/**
 * A write names its project (hub.machine.kept-on-the-machine). Without
 * `--project` it is refused, with the labels there are and the command ready
 * to run once one is chosen. Returns the label, or null once it has refused.
 *
 * @param {string | undefined} value what --project said
 * @param {{ hub: any, said: string, args: string[] }} about `said` is what follows `walkdown hub`, and `args` what the person typed after it
 */
export function projectNamed(value, { hub, said, args }) {
  if (value) return value;
  const labels = knownProjects(hub);
  const example = `walkdown hub ${said} --project <name>${args.length ? ` ${args.map(shell).join(' ')}` : ''}`;
  refuseWith([
    `\`walkdown hub ${said}\` changes one project's record on this machine.`,
    "It does not choose the project for you, even from inside that project's folder.",
    labels.length
      ? `The projects registered here are ${labels.join(', ')}.`
      : 'No project is registered on this machine yet.',
    'Name one with `--project <name>`, for example:',
    `  ${example}`,
    'Nothing was written.',
  ]);
  return null;
}

/**
 * The project a write is for, added to the hub with the registry's folder on
 * its first write. A label neither the hub nor the registry knows is refused,
 * with the labels they do know.
 *
 * @returns {{ name: string, added: boolean } | null} null once it has refused
 */
export function projectToWrite(hub, label) {
  if (hub.projects().some((p) => p.name === label)) return { name: label, added: false };
  const folder = projectFolder(label);
  if (!folder) {
    const labels = knownProjects(hub);
    refuseWith([
      `No project is registered as ${label}.`,
      labels.length
        ? `The projects registered here are ${labels.join(', ')}.`
        : 'No project is registered on this machine yet.',
      'Name one with `--project <name>`.',
      'Nothing was written.',
    ]);
    return null;
  }
  hub.setProject(label, { folder });
  return { name: label, added: true };
}

/**
 * Undo the adding of a project whose first write was refused, so that a
 * refusal records nothing. The hub's file goes too when the project was the
 * first thing ever recorded.
 */
export function undoAdd(hub, project, fileExisted) {
  if (!project?.added) return;
  hub.forget(project.name);
  if (!fileExisted) rmSync(hubRecordFile(), { force: true });
}

/** Whether the hub's file is there now, to be asked before a write that may be refused. */
export const hubFileThere = () => existsSync(hubRecordFile());

/**
 * Run a write for a project, rolling back the project's own adding if the
 * write is refused, and saying the refusal's sentence with `after` below it.
 *
 * @param {any} hub
 * @param {string} label
 * @param {(project: string) => any} write
 * @param {(error: any) => string[]} [after] lines under the refusal
 * @param {(error: any) => string[]} [say] the lines that say what was refused, where the library's sentence is not the one drawn
 */
export function writeFor(
  hub,
  label,
  write,
  after = () => ['Nothing was recorded.'],
  say = (error) => [error.message],
) {
  const existed = hubFileThere();
  const project = projectToWrite(hub, label);
  if (!project) return undefined;
  try {
    return write(project.name);
  } catch (error) {
    if (!error?.refused) throw error;
    undoAdd(hub, project, existed);
    refuseWith([...say(error), ...after(error)]);
    return undefined;
  }
}

/** A whole port number as typed, or the text itself so the library can say what is wrong with it. */
export const numberTyped = (text) => {
  const n = Number(text);
  return text !== undefined && text !== '' && Number.isFinite(n) ? n : text;
};

/** Where a person confirms a project's commands, other than at a terminal. */
export const hubPageAddress = (port) => `http://hub.walkdown.localhost:${port}/hub/`;
