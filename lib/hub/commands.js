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
            `${name}'s commands changed after they were shown, so nothing was confirmed. They are now: start \`${current.start}\`${current.stop ? `, stop \`${current.stop}\`` : ''}, in ${current.in}. Read them again and confirm those.`,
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
