import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { listedBlueprints } from '../../lib/blueprint.js';
import { hostOrigin } from '../../lib/blueprint-host.js';
import { canon, nameOf, resolveLocations, SPEC_FILE, tilde } from '../../lib/locations.js';
import { testSeam } from '../../lib/machine-hub.js';
import { dim } from '../../lib/report/tty.js';
import { loadOrExit } from './context.js';
import { hubPort } from './hub-env.js';

/*
 * One server answers for every blueprint this machine has registered: each
 * request names its blueprint, and the panel finds it from the page it is
 * on, or asks. So it starts anywhere (GitHub issue #19).
 *
 * A serve with neither --blueprint nor --port is this machine's hub (ADR 0019
 * §1), wherever it is started: it listens on 4700 and prefers no blueprint,
 * so a page that names none gets the list to choose from. Given --blueprint
 * it is an app like any other and keeps that blueprint as the one a page
 * naming none shows. Given only --port it is not the hub either, and keeps
 * what a serve always did: inside a registered project, that project's
 * blueprint is the one a page naming none shows, and anywhere else there is
 * none.
 *
 * TEST SEAM: hubPort() is 4700 unless a test names another with
 * WALKDOWN_HUB_PORT, honoured only on a temporary WALKDOWN_HOME
 * (./hub-env.js, shared with the `walkdown hub` commands). It is the port the
 * hub listens on, and the port a serve given --blueprint and no --port takes,
 * so a check never has to touch 4700.
 */

/** The address a person opens, for a blueprint's id. */
const addressOf = (id, port) => `${hostOrigin(id, port)}/`;

/** What a walkdown serve on a port says of itself, or null when none answers there. */
async function askWho(port) {
  try {
    const res = await fetch(`http://127.0.0.1:${port}/hub/api/hub`, {
      signal: AbortSignal.timeout(2000),
    });
    const body = await res.json();
    if (res.ok && typeof body?.port === 'number' && 'prefers' in body)
      return { prefers: body.prefers ?? null };
  } catch {
    /* nothing listens, or what does is not a walkdown */
  }
  return null;
}

/**
 * Every blueprint by id, with its project and its address at its own host
 * name, the folder under it. `mine` marks the one a page naming none opens.
 */
function printBlueprints(listed, port, mine) {
  const idWidth = Math.max(0, ...listed.map((b) => b.id.length)) + 2;
  const projectWidth = Math.max(0, ...listed.map((b) => (b.label ?? '—').length)) + 2;
  console.log('Each blueprint, at an address of its own:');
  for (const b of listed) {
    console.log(
      `  ${b.id.padEnd(idWidth)}${(b.label ?? '—').padEnd(projectWidth)}${addressOf(b.id, port)}${
        b.key === mine ? '  (default)' : ''
      }`,
    );
    console.log(dim(`      ${tilde(b.dir)}`));
  }
}

/** Something already holds the hub's port: say what, and start nothing. */
function refuseHeld(port, held, listed) {
  if (held.prefers === null) {
    console.log(`The hub already answers on port ${port}, so nothing was started.`);
    console.log(`It is at http://localhost:${port}/`);
    if (listed[0]) {
      console.log(dim('Each blueprint has its own address on it, for example:'));
      console.log(dim(`  ${addressOf(listed[0].id, port)}`));
    }
    return;
  }
  const at = listed.find((b) => b.id === held.prefers);
  const named = listed.filter((b) => nameOf(b.id) === nameOf(held.prefers)).length === 1;
  console.log('Nothing was started.');
  console.log(
    `Port ${port} is held by a walkdown serve that prefers ${
      at?.label ? `${at.label}'s blueprint, ` : ''
    }${held.prefers}.`,
  );
  console.log('That serve is not the hub.');
  console.log('Stop it, or give it another port, for example:');
  console.log(
    `  walkdown serve --blueprint ${named ? nameOf(held.prefers) : held.prefers} --port 6190`,
  );
  console.log('Then run `walkdown serve` again to start the hub.');
  process.exitCode = 1;
}

export async function run(args) {
  const { values } = parseArgs({
    args,
    options: { blueprint: { type: 'string' }, port: { type: 'string' } },
  });
  const hub = values.blueprint === undefined && values.port === undefined;
  // Given --blueprint alone, a serve takes the blueprint's own `embed.port`, then 4700 -
  // unless a test named the hub's port, which then stands for 4700 here too.
  const wanted = hub
    ? hubPort()
    : values.port
      ? Number(values.port)
      : testSeam('WALKDOWN_HUB_PORT')
        ? hubPort()
        : undefined;

  if (hub) {
    const held = await askWho(wanted);
    if (held) return refuseHeld(wanted, held, listedBlueprints());
  }

  // Named, it must exist: a typo should say so, not serve without it. Given
  // only --port, a serve keeps the blueprint of the project it is in.
  const here = hub ? null : resolveLocations({ blueprint: values.blueprint });
  const standing = here?.spec?.path && existsSync(join(here.spec.path, SPEC_FILE));
  const blueprint = !hub && (values.blueprint || standing) ? loadOrExit(values.blueprint) : null;
  const { startServe } = await import('../../lib/serve.js');
  const started = await startServe(blueprint?.dir ?? null, {
    port: wanted,
    defaultPort: hubPort(),
  }).catch((error) => {
    if (error?.code !== 'EADDRINUSE') throw error;
    // Not a walkdown serve, or askWho would have named it above.
    console.error('Nothing was started.');
    console.error(`Port ${error.port} is in use by another program.`);
    console.error('`walkdown hub ports` names what is on each port.');
    console.error(
      hub
        ? 'Stop that program, then run `walkdown serve` again to start the hub.'
        : 'Stop that program, or give this serve another port with `--port <n>`.',
    );
    process.exitCode = 1;
    return null;
  });
  if (!started) return;
  const { port } = started;
  /*
   * Every blueprint by id, with its project and its address, not a count: the
   * id is what a page or `--blueprint` names, and a count left the person
   * to go and find them (n-0596).
   */
  const listed = listedBlueprints();
  const mine = blueprint ? canon(blueprint.dir) : null;
  if (hub) {
    console.log(
      `walkdown serve, answering on port ${port} for every blueprint registered on this machine (${listed.length}).`,
    );
    console.log("It is this machine's hub, and it prefers no blueprint.");
  } else {
    console.log(`walkdown serve on port ${port}. This is not the machine's hub.`);
  }
  printBlueprints(listed, port, mine);
  console.log(
    dim(
      blueprint
        ? `  A page that names no blueprint opens ${here.id}.`
        : hub
          ? '  No blueprint is the default. A page that names none shows this list, and you choose one.'
          : here.ambiguous
            ? // Inside a project, just not one with a single blueprint (n-0500).
              `  Started in a project with several blueprints (${here.config.registry.candidates.join(', ')}), so no blueprint is the default. A page that names none asks you to choose one.`
            : '  Started outside a registered project, so no blueprint is the default. A page that names none asks you to choose one.',
    ),
  );
  console.log(`  review:  http://localhost:${port}/`);
  if (hub) console.log(`  ports, apps and commands:  http://hub.walkdown.localhost:${port}/hub/`);
  // The embed, not the panel. The panel needs a page to frame and a page cannot
  // frame itself, so it arrives by extension or from the review page above.
  console.log(
    `  in your app:  <script src="http://localhost:${port}/embed.js" data-walkdown data-bp="${
      blueprint ? here.id : '<id>'
    }"></script>`,
  );
  console.log(dim('  Ctrl-C to stop'));
}
