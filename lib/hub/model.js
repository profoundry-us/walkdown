/*
 * What a record in hub.yml means, as the shapes the rest of the hub hands out.
 *
 * The file stores a range as its first port and an app as either a place in
 * the range or a port of its own, because those are the two things a person
 * decided. The port of a place app is WORKED OUT here, each time, so that
 * moving a project's range moves its apps with it and no second copy of a
 * port can go stale in the file.
 *
 * The same goes for whether a project's commands are confirmed: the file keeps
 * a hash of the start, stop and folder a person confirmed, and `confirmed` is
 * worked out by hashing the three as they are now. A command changed by any
 * door (the command line, an agent, a hand edit of hub.yml) is therefore
 * unconfirmed at once, with nothing that has to remember to clear a flag.
 */
import { createHash } from 'node:crypto';
import { RANGE_SIZE, spanOf } from './ranges.js';

/**
 * @typedef {{ name: string, port: number | null, place: number | null }} App
 * @typedef {{ first: number, size: number }} Range
 * @typedef {{ start: string, stop: string | null, in: string | null, confirmed: boolean }} Commands
 * @typedef {{ name: string, folder: string | null, range: Range | null, apps: App[], commands: Commands | null }} Project
 */

const isMap = (v) => v && typeof v === 'object' && !Array.isArray(v);
const text = (v) => (typeof v === 'string' && v.trim() ? v : null);

/** What a confirmation is recorded against: the start, the stop and the folder, together. */
export const commandsHash = ({ start, stop, in: folder }) =>
  `sha256:${createHash('sha256')
    .update(JSON.stringify([start, stop ?? null, folder ?? null]))
    .digest('hex')}`;

/**
 * A project's commands as they run: the folder defaults to the project's own,
 * and with no start command there are no commands at all.
 * @returns {Commands | null}
 */
function shapeCommands(raw, folder) {
  const c = isMap(raw) ? raw : null;
  const start = text(c?.start);
  if (!start) return null;
  const running = { start, stop: text(c.stop), in: text(c.in) ?? folder };
  return {
    ...running,
    confirmed: !!isMap(c.confirmed) && c.confirmed.hash === commandsHash(running),
  };
}

/** @returns {Project} */
export function shapeProject(name, raw) {
  const record = isMap(raw) ? raw : {};
  const first = Number.isInteger(record.range) ? record.range : null;
  const apps = Object.entries(isMap(record.apps) ? record.apps : {}).map(([app, a]) => {
    const place = Number.isInteger(a?.place) ? a.place : null;
    let port = null;
    if (place !== null && first !== null) port = first + place;
    else if (place === null && Number.isInteger(a?.port)) port = a.port;
    return { name: app, port, place };
  });
  const folder = typeof record.folder === 'string' ? record.folder : null;
  return {
    name,
    folder,
    range: first === null ? null : { first, size: RANGE_SIZE },
    apps,
    commands: shapeCommands(record.commands, folder),
  };
}

/** @returns {Project[]} */
export const shapeAll = (data) =>
  Object.entries(data.projects).map(([name, raw]) => shapeProject(name, raw));

/** The span of ports a project's range holds, or null. */
export const rangeSpan = (project) => (project.range ? spanOf(project.range.first) : null);

/** The ports a project's apps sit on, those that have one. */
export const appPorts = (project) => project.apps.map((a) => a.port).filter((p) => p !== null);

/** Anything the standard-port list or a machine addition names, as a Set of ports. */
export const standardSet = (hub) => new Set(hub.standardPorts().map((s) => s.port));
