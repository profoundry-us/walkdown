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
     * Set the commands that start and stop a project. `in` is the folder they
     * run in (default: the project's). An empty start removes them.
     */
    setCommands(name, given = {}) {
      /** @type {{ start?: string, stop?: string, in?: string }} */
      const { start, stop, in: folder } = given;
      const startText = optional(start, 'start command');
      const stopText = optional(stop, 'stop command');
      const inText = optional(folder, 'folder');
      return ctx.update((data) => {
        const record = mustExist(data, name);
        if (!startText) {
          delete record.commands;
          return shapeProject(name, record);
        }
        const next = { start: startText };
        if (stopText) next.stop = stopText;
        if (inText) next.in = folderOf(inText, record.folder);
        if (record.commands?.confirmed) next.confirmed = record.commands.confirmed;
        record.commands = next;
        return shapeProject(name, record);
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
