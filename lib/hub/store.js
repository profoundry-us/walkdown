/*
 * hub.yml: what the machine hub remembers (ADR 0019 §3), read and written here
 * and nowhere else.
 *
 * The file is YAML a person can read and fix by hand, keyed by project name,
 * because the day a range is wrong the person will be looking at this file and
 * not at a database. `walkdown hub` is how it is written; nothing in it is read
 * from a repository.
 *
 * Two decisions worth keeping:
 *
 *  - A file that does not parse is REFUSED, never read as empty. Reading it as
 *    empty and then writing the first change over it would turn one stray
 *    colon into every range, app and claim on the machine gone, with nothing
 *    saying so.
 *  - Writes go to a temporary file and are renamed over hub.yml. The hub is
 *    written by agents in several worktrees at once, and a reader that meets a
 *    half-written file would meet exactly the refusal above, for no fault of
 *    the person's.
 *
 * Keys this version does not know are carried through unchanged, so a newer
 * hub's records survive an older one's write.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse, stringify } from '../../vendor/yaml.js';
import { refuse } from './refuse.js';

export const HUB_FILE = 'hub.yml';

const HEADER = [
  "# The machine hub's record of this machine: each project's port range, its",
  '# apps, its start and stop commands, the ports handed to worktrees, and the',
  '# ports this machine treats as standard.',
  '#',
  '# `walkdown hub` writes this file. It is safe to read, and to fix by hand when a',
  '# command cannot; comments you add are not kept the next time walkdown writes it.',
  '',
].join('\n');

/**
 * What hub.yml holds. `projects` is keyed by project name; `standard_ports`
 * are the machine's own additions; `claims` are ports handed out of a pool.
 * @typedef {{ projects: Record<string, any>, standard_ports: any[], claims: any[], [key: string]: any }} HubData
 */

export const hubFile = (home) => join(home, HUB_FILE);

/** The records on this machine. A missing file is an empty hub. */
export function readHub(home) {
  const path = hubFile(home);
  if (!existsSync(path)) return { projects: {}, standard_ports: [], claims: [] };
  let parsed;
  try {
    parsed = parse(readFileSync(path, 'utf8'));
  } catch (e) {
    throw refuse(
      `${path} cannot be read as YAML (${firstLine(e.message)}). The hub leaves it as it is; fix the file, or move it away to start the machine's hub afresh.`,
    );
  }
  if (parsed == null) return { projects: {}, standard_ports: [], claims: [] };
  if (typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw refuse(
      `${path} should hold a map of "projects", "standard_ports" and "claims", and does not. The hub leaves it as it is; fix the file, or move it away to start afresh.`,
    );
  }
  return {
    ...parsed,
    projects: isMap(parsed.projects) ? parsed.projects : {},
    standard_ports: Array.isArray(parsed.standard_ports) ? parsed.standard_ports : [],
    claims: Array.isArray(parsed.claims) ? parsed.claims : [],
  };
}

/** Write the records, atomically. Empty lists are left out so a new hub reads short. */
export function writeHub(home, data) {
  const { projects, standard_ports, claims, ...rest } = data;
  const out = { projects };
  if (standard_ports?.length) out.standard_ports = standard_ports;
  if (claims?.length) out.claims = claims;
  Object.assign(out, rest);

  mkdirSync(home, { recursive: true });
  const path = hubFile(home);
  const temp = `${path}.${process.pid}.${Date.now()}.tmp`;
  try {
    writeFileSync(temp, HEADER + stringify(out));
    renameSync(temp, path);
  } catch (e) {
    rmSync(temp, { force: true });
    throw e;
  }
  return path;
}

/**
 * Read, let `change` alter the records, and write them back. Whatever `change`
 * returns is handed on, so a caller can say what it did. A refusal thrown from
 * inside leaves the file untouched.
 */
export function updateHub(home, change) {
  const data = readHub(home);
  const result = change(data);
  writeHub(home, data);
  return result;
}

const isMap = (v) => v && typeof v === 'object' && !Array.isArray(v);
const firstLine = (s) => String(s).split('\n')[0];
