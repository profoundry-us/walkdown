/*
 * The one door from walkdown to the machine hub (ADR 0019 §7).
 *
 * Everything under lib/hub/ knows nothing of blueprints, so this is where the
 * two meet: it says where the machine's home is, and which checkout a project
 * is. Nothing else in walkdown imports lib/hub/, so lifting the hub out later
 * means pointing this file at it and nothing more.
 */
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { createHub } from './hub/index.js';
import { readRegistry, registryEntry, walkdownHome } from './locations.js';

/** The hub for this machine: its records sit in hub.yml beside the registry. */
export const machineHub = () => createHub({ home: walkdownHome() });

/**
 * The checkout the registry gives a project of that label, or null. A project
 * is what a registry row calls `project` (ADR 0014); a scratch copy kept in no
 * repository, or a row with no checkout, is not one.
 */
export function projectFolder(name) {
  const row = readRegistry().rows.find(
    (r) => r?.registered && !r.ephemeral && r.checkout && String(r.project) === String(name),
  );
  return row ? registryEntry(row).checkout : null;
}

/**
 * What `hub.install()` needs to start THIS walkdown at login: this node, this
 * install's bin/walkdown.js, and a plain `serve`, which is the hub (§1). SHELL
 * and WALKDOWN_HOME travel with it because the system starts the hub without
 * the person's environment, and a hub reading another home would be another
 * machine's hub.
 */
export function hubLoginArgs() {
  const env = {};
  for (const key of ['SHELL', 'WALKDOWN_HOME']) if (process.env[key]) env[key] = process.env[key];
  return {
    node: process.execPath,
    script: fileURLToPath(new URL('../bin/walkdown.js', import.meta.url)),
    args: ['serve'],
    userHome: homedir(),
    env,
  };
}
