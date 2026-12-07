/*
 * A project's start and stop commands, and a person's confirmation of them
 * (ADR 0019 §5).
 *
 * A command runs only once a person has confirmed it on this machine. WHO is a
 * person is not decided here: the library cannot tell a person from an agent,
 * and pretending to would be a guess. The caller decides, and only the hub's
 * own page or a person at a terminal may call `confirm`. An agent may set a
 * command and ask for a start; the start is refused until a person confirms.
 *
 * The confirmation is a hash of the start, the stop and the folder, so it
 * covers exactly what the person read. Setting the commands keeps the hash and
 * changes the three, so a changed command reads unconfirmed by itself (see
 * model.js), and putting back the very text that was confirmed confirms it
 * again, because that is what the person agreed to run.
 *
 * `confirm` may be handed the commands the person was shown. A page shows a
 * command, an agent changes it, the person presses Confirm: without that check
 * the person would confirm a command they never read.
 */
import { homedir } from 'node:os';
import { resolve } from 'node:path';
import { commandsHash, shapeProject } from './model.js';
import { mustExist } from './projects.js';
import { refuse } from './refuse.js';

const text = (v) => (typeof v === 'string' && v.trim() ? v : null);

/*
 * Characters that change what a terminal or a page shows instead of being
 * shown: the C0 controls (a carriage return or an escape can hide what came
 * before them on the line), delete, the C1 controls, and the bidirectional
 * embeddings, overrides and isolates (which turn the text after them around).
 * A command holding one can read as something it is not where a person reads
 * it before confirming, so none is recorded, confirmed or run.
 */
/** Whether a character, by its code, is one of those. */
const unshowableCode = (code) =>
  code <= 0x1f ||
  (code >= 0x7f && code <= 0x9f) ||
  code === 0x061c ||
  code === 0x200e ||
  code === 0x200f ||
  (code >= 0x202a && code <= 0x202e) ||
  (code >= 0x2066 && code <= 0x2069);

const NAMED = { 10: '\\n', 13: '\\r', 9: '\\t' };

/** A character's escape: `\r`, `\x1b`, or `\u` and four hex digits past 0xff. */
const escaped = (code) =>
  NAMED[code] ??
  (code <= 0xff
    ? `\\x${code.toString(16).padStart(2, '0')}`
    : `\\u${code.toString(16).padStart(4, '0')}`);

/**
 * A command or folder as it may be printed or drawn: each character that
 * cannot be shown written as its escape (`\r`, `\x1b`, and a `\u` escape
 * with four hex digits past 0xff), and the rest as it is. Anything that is
 * not text is handed back unchanged.
 */
export function shownCommand(value) {
  if (typeof value !== 'string') return value;
  let out = '';
  for (const ch of value) {
    const code = ch.codePointAt(0) ?? 0;
    out += unshowableCode(code) ? escaped(code) : ch;
  }
  return out;
}

/** Whether a text holds a character that cannot be shown. */
export const holdsUnshowable = (value) =>
  typeof value === 'string' && [...value].some((ch) => unshowableCode(ch.codePointAt(0) ?? 0));

/**
 * A word as a shell reads it in a suggested command: bare when it is a plain
 * word, otherwise in single quotes, inside which a shell expands nothing (a
 * single quote itself is closed, escaped and opened again). Never JSON's
 * double quotes, inside which a shell still expands `$`, backquotes and `\`.
 */
export const shellWord = (word) =>
  /^[\w./:@=+-]+$/.test(word) ? word : `'${String(word).replaceAll("'", `'\\''`)}'`;

const WHAT = { start: 'start command', stop: 'stop command', in: 'folder' };

/**
 * The first of a project's start, stop and folder that holds a character that
 * cannot be shown, as `{ key, what, shown }`, or null when none does.
 */
export function unshowableIn(commands) {
  for (const key of ['start', 'stop', 'in']) {
    const value = commands?.[key];
    if (holdsUnshowable(value)) return { key, what: WHAT[key], shown: shownCommand(value) };
  }
  return null;
}

/** The sentence that says a command cannot be shown, and what was not done. */
export const unshowableSentence = (bad, done, whose = 'The') =>
  `${whose} ${bad.what} holds a character that cannot be shown (it reads \`${bad.shown}\` with that character escaped), so ${done}. A command is text on one line, with no control characters and no characters that turn text around.`;

const optional = (value, what) => {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string')
    throw refuse(`A ${what} is text, and ${JSON.stringify(value)} is not.`);
  return value.trim();
};

/** A folder to run in: `~` is the person's home, and a relative one is inside the project's folder. */
const folderOf = (given, projectFolder) => {
  if (given === '~' || given.startsWith('~/')) return resolve(homedir(), given.slice(2));
  return resolve(projectFolder ?? homedir(), given);
};

export function commandsApi(ctx) {
  return {
    /**
     * Set the commands that start and stop a project (ADR 0019 §5).
     *
     *  - `start` replaces the commands: the start command, the stop command
     *    given with it (an earlier one is REMOVED when none is given, because a
     *    stop written for another start is not to be trusted) and the folder
     *    (`in`, or the project's own). An empty `start` removes them all.
     *  - `stop` alone, or `in` alone, changes only that and keeps the start
     *    command. It is refused when there is no start command to keep, and
     *    records nothing.
     *
     * Any change makes the commands unconfirmed (see model.js: the confirmation
     * is of the text). Returns the project, as shapeProject does, with `notes`,
     * sentences to say to the person, and `stopRemoved`, the stop command that
     * went when a start replaced it, or null.
     */
    setCommands(name, given = {}) {
      /** @type {{ start?: string, stop?: string, in?: string }} */
      const { start, stop, in: folder } = given;
      const startText = optional(start, 'start command');
      const stopText = optional(stop, 'stop command');
      const inText = optional(folder, 'folder');
      const bad = unshowableIn({ start: startText, stop: stopText, in: inText });
      if (bad) throw refuse(unshowableSentence(bad, 'nothing was recorded'));
      const replacing = start !== undefined && start !== null;
      if (!replacing && [stop, folder].every((v) => v === undefined || v === null)) {
        throw refuse('Give a start command, a stop command or a folder to set.');
      }
      return ctx.update((data) => {
        const record = mustExist(data, name);
        const notes = [];
        let stopRemoved = null;
        if (replacing) {
          if (!startText) {
            delete record.commands;
            return { ...shapeProject(name, record), notes, stopRemoved };
          }
          const earlier = text(record.commands?.stop);
          if (earlier && !stopText) {
            stopRemoved = earlier;
            notes.push(
              `The start command is replaced, and so is the stop command \`${earlier}\`, which was written for the old one. Set a stop command again if ${name} needs one.`,
            );
          }
          const next = { start: startText };
          if (stopText) next.stop = stopText;
          if (inText) next.in = folderOf(inText, record.folder);
          if (record.commands?.confirmed) next.confirmed = record.commands.confirmed;
          record.commands = next;
        } else {
          if (!text(record.commands?.start)) {
            throw refuse(
              `${name} has no start command, so there is nothing for a stop command to go with. Give a start command first.`,
            );
          }
          const next = { ...record.commands };
          if (stop !== undefined && stop !== null) {
            if (stopText) next.stop = stopText;
            else delete next.stop;
          }
          if (inText) next.in = folderOf(inText, record.folder);
          record.commands = next;
        }
        return { ...shapeProject(name, record), notes, stopRemoved };
      });
    },

    /**
     * Record that a person confirmed the project's commands as they are now.
     * Callers decide who is a person (see the head of this file). With `shown`,
     * the confirmation is refused unless the commands are still the ones shown.
     */
    confirm(name, shown = null) {
      return ctx.update((data) => {
        const record = mustExist(data, name);
        const current = shapeProject(name, record).commands;
        if (!current) throw refuse(`${name} has no start command to confirm. Set one first.`);
        // A command written into hub.yml by hand is read here, never only at the door.
        const bad = unshowableIn(current);
        if (bad) {
          throw refuse(
            `${unshowableSentence(bad, 'nothing was confirmed', `${name}'s`)} Set it again with \`walkdown hub command set\`.`,
          );
        }
        if (!current.in) {
          throw refuse(
            `${name} has no folder for its commands to run in. Give the project its folder first.`,
          );
        }
        const hash = commandsHash(current);
        if (
          shown &&
          commandsHash({ start: shown.start, stop: shown.stop || null, in: shown.in }) !== hash
        ) {
          const error = refuse(
            `${name}'s commands changed after they were shown, so nothing was confirmed. They are now: start \`${shownCommand(current.start)}\`${current.stop ? `, stop \`${shownCommand(current.stop)}\`` : ''}, in ${shownCommand(current.in)}. Read them again and confirm those.`,
          );
          // So a page can tell this refusal from the others and draw the commands again.
          /** @type {any} */ (error).changed = true;
          throw error;
        }
        record.commands = { ...record.commands, confirmed: { hash, at: new Date().toISOString() } };
        return shapeProject(name, record);
      });
    },
  };
}
