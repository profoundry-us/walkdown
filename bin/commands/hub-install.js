import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { askHub, hubLoginArgs } from '../../lib/machine-hub.js';
import { end } from './context.js';
import { hubMayBeAsked, hubPort, loginItemsAllowed } from './hub-env.js';
import { guarded, openHub, refuseWith, tilde } from './hub-support.js';

/*
 * `walkdown hub install` and `walkdown hub uninstall` (ADR 0019 §6): the hub
 * as a login item, which starts the walkdown this command was run from.
 *
 * In a test home they reach no system at all: the login item goes in the
 * folder WALKDOWN_TEST_LOGIN_DIR names and a loader that only records what it
 * was asked stands in for launchctl (lib/machine-hub.js). A test home without
 * that folder is refused, because a login item that points into a temporary
 * home would be one that breaks at the next login.
 */

const systemName = (platform) => (platform === 'linux' ? 'systemd' : 'launchd');

/** Refuse where a login item would be a mistake, and say so. Returns true once it has. */
function refusedHere(doing) {
  if (loginItemsAllowed()) return false;
  refuseWith([
    `WALKDOWN_HOME is a temporary folder, so \`walkdown hub ${doing}\` would ${doing === 'install' ? 'register a login item that points into it' : 'touch the real login items'}.`,
    'Nothing was changed.',
  ]);
  return true;
}

/** The version of the walkdown a script belongs to. */
function versionOf(script) {
  try {
    return JSON.parse(readFileSync(join(dirname(dirname(script)), 'package.json'), 'utf8')).version;
  } catch {
    return null;
  }
}

/** What answers on the hub's port when a program holds it: a walkdown serve, or not. */
async function whoHolds(port) {
  if (!hubMayBeAsked()) return null;
  try {
    return await askHub('/hub/api/hub', { port, timeoutMs: 3000 });
  } catch {
    return null;
  }
}

async function install(args) {
  parseArgs({ args, options: { 'as-agent': { type: 'boolean' } } });
  if (refusedHere('install')) return;
  const hub = openHub({ forInstall: true });
  const login = hubLoginArgs();
  const done = hub.install(login);
  const port = hubPort();
  const system = systemName(login.platform ?? process.platform);

  if (done.heldBy) {
    const program = done.heldBy.program ?? 'unknown program';
    const holder = `${program}${done.heldBy.pid ? ` (pid ${done.heldBy.pid})` : ''}`;
    const hand = await whoHolds(port);
    console.error(`The hub is registered with ${system}, and nothing was started.`);
    if (hand) {
      console.error(`Port ${port} is held by a walkdown serve started by hand: ${holder}.`);
      console.error('The hub starts at your next login.');
      console.error('To start it now, stop that serve, then run `walkdown hub install` again.');
    } else {
      console.error(`A program not started by walkdown is using port ${port}: ${holder}.`);
      console.error('Stop it, then run `walkdown hub install` again.');
    }
    return end(1);
  }
  if (!done.loaded) {
    console.error(
      `The login item is written at ${tilde(done.path)}, and ${system} would not load it.`,
    );
    if (done.output) console.error(done.output);
    console.error('The hub was not started.');
    return end(1);
  }
  if (!done.wrote) {
    console.log(`The hub is already installed and running on port ${port}. Nothing changed.`);
    return;
  }
  const version = versionOf(login.script);
  console.log(`The hub is registered with ${system} and running on port ${port}.`);
  console.log('It starts again at every login.');
  console.log('It runs this walkdown:');
  console.log(`  ${tilde(login.script)}${version ? `  (version ${version})` : ''}`);
  console.log(`Its login item: ${tilde(done.path)}`);
  console.log('To stop it and take it out: walkdown hub uninstall');
}

function uninstall(args) {
  parseArgs({ args, options: { 'as-agent': { type: 'boolean' } } });
  if (refusedHere('uninstall')) return;
  const hub = openHub({ forInstall: true });
  const login = hubLoginArgs();
  const done = hub.uninstall(login);
  const system = systemName(login.platform ?? process.platform);
  if (!done.removed) {
    console.log(done.note ?? 'The hub is not installed, so nothing was taken out.');
    return;
  }
  console.log(`The hub is stopped and taken out of ${system}. It no longer starts at login.`);
  console.log(`Removed ${tilde(done.path)}.`);
  if (!done.unloaded && done.output) console.log(done.output);
  console.log('A walkdown serve started by hand is not affected.');
}

export const installVerbs = {
  install: {
    usage: 'walkdown hub install',
    about:
      'Start the hub now and at every login, running the walkdown this is run from, and say which.',
    run: (args) => guarded(() => install(args)),
  },
  uninstall: {
    usage: 'walkdown hub uninstall',
    about: 'Stop the hub and take it out of the login items.',
    run: (args) => guarded(() => uninstall(args)),
  },
};
