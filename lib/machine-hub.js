/*
 * The one door from walkdown to the machine hub (ADR 0019 §7).
 *
 * Everything under lib/hub/ knows nothing of blueprints, so this is where the
 * two meet: it says where the machine's home is, which checkout a project is,
 * and which pages count as pages under review. Nothing else in walkdown
 * imports lib/hub/, so lifting the hub out later means pointing this file at
 * it and nothing more.
 */

import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { request } from 'node:http';
import { homedir, userInfo } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listedBlueprints, loadBlueprint } from './blueprint.js';
import { HOST_SUFFIX, hostOrigin, targetAddress } from './blueprint-host.js';
import { shellWord, shownCommand, unshowableIn } from './hub/commands.js';
import { HUB_HEADER, hubRequestHandler, TOKEN_HEADER } from './hub/http.js';
import { createHub } from './hub/index.js';
import { hubFile } from './hub/store.js';
import {
  nameOf,
  readRegistry,
  registryEntry,
  registryPath,
  SPEC_FILE,
  walkdownHome,
} from './locations.js';

/*
 * WHERE THE HUB MAY BE TESTED, AND WHERE IT NEVER MAY.
 *
 * The hub reads what is listening on the machine and registers a login item
 * with the system. A scenario or a test cannot do either for real, so each has
 * one seam, read from the environment here and nowhere else, and so shared by
 * the command line and by a `walkdown serve` started with the same environment:
 *
 *   WALKDOWN_TEST_LISTENERS  a JSON file, `[{ port, program, pid }]`, in place of what lsof says
 *   WALKDOWN_TEST_LOGIN_DIR  a folder standing in for the login items, with a loader that only
 *                            records what it was asked (launchctl bootstrap, bootout, print)
 *
 * (bin/commands/hub-env.js holds the command line's own: the answer at a
 * terminal, the hub's port, the start's wait.)
 *
 * Every one is honoured ONLY WHEN WALKDOWN_HOME IS A TEMPORARY FOLDER: under
 * one of the fixed temporary roots below, or this repository's own tmp/, with
 * links followed first. On any other home they are ignored, as if unset, so no
 * environment a real machine is started with can hide a port in use, stand in
 * for the system's login items or answer the confirm prompt. The roots are
 * fixed on purpose and never read from the environment: `os.tmpdir()` follows
 * TMPDIR, and a TMPDIR pointed at the home folder would have made the real
 * home a test home. A command run in a test home also runs under plain sh,
 * never the login shell of whoever runs the tests.
 */
const REPO = dirname(dirname(fileURLToPath(import.meta.url)));

/** Where a test home may be: the system's temporary folders, by their fixed names. */
const TEMPORARY_ROOTS = ['/tmp', '/private/tmp', '/var/folders', '/private/var/folders'];

/** A path with its links followed as far as it exists, so /var and /private/var compare alike. */
function real(path) {
  let at = resolve(path);
  const rest = [];
  while (!existsSync(at) && dirname(at) !== at) {
    rest.unshift(at.slice(dirname(at).length + 1));
    at = dirname(at);
  }
  try {
    at = realpathSync(at);
  } catch {
    /* an unreadable folder is compared as written */
  }
  return join(at, ...rest);
}

/** The account's home folder, which no environment variable moves; HOME only when it cannot be read. */
function accountHome() {
  try {
    return userInfo().homedir || homedir();
  } catch {
    return homedir();
  }
}

const within = (path, root) =>
  path === root || path.startsWith(root.endsWith(sep) ? root : root + sep);

/**
 * The roots a test home may be under, links followed. Never the home folder,
 * nor anything holding it, nor `/`: a root that held the home would make the
 * real ~/.walkdown a test home. The home folder is the account's, from the
 * system's user records, never HOME: a test sets HOME to a temporary folder,
 * and read from HOME every root held it and no test home was left.
 */
function testRoots() {
  const home = real(accountHome());
  return [...TEMPORARY_ROOTS, join(REPO, 'tmp')]
    .map(real)
    .filter((root) => root !== sep && !within(home, root));
}

/** Whether this process's WALKDOWN_HOME is a temporary folder. */
export function inTestHome(env = process.env) {
  if (!env.WALKDOWN_HOME) return false;
  const home = real(env.WALKDOWN_HOME);
  return testRoots().some((root) => home !== root && within(home, root));
}

const saidIgnored = new Set();

/**
 * A seam's value, or undefined when this is not a test home. A seam that is
 * set and ignored says so once, on stderr: a test whose home stopped counting
 * as temporary would otherwise run against the real port and the real system
 * without a word, which is how a test's serve came to hold 4700 (2026-12-07).
 */
export const testSeam = (name) => {
  if (inTestHome()) return process.env[name] || undefined;
  if (process.env[name] && !saidIgnored.has(name)) {
    saidIgnored.add(name);
    console.error(
      `walkdown: ${name} is set and was ignored, because WALKDOWN_HOME is not a temporary folder (one under /tmp, /var/folders or this clone's tmp/). The real hub port and the real system are in use.`,
    );
  }
  return undefined;
};

/** What is listening, from the file a test names, read afresh each time. */
function fakeListening(file) {
  return () => {
    if (!existsSync(file)) return [];
    return JSON.parse(readFileSync(file, 'utf8')).map((l) => ({
      port: l.port,
      program: l.program ?? null,
      pid: l.pid ?? null,
      address: l.address ?? '*',
    }));
  };
}

/**
 * A launchctl that changes nothing but a folder: `bootstrap` marks the item
 * loaded, `bootout` unmarks it, `print` says whether it is, and every call is
 * written down in exec.log for a test to read.
 */
function fakeLoader(dir) {
  return (argv) => {
    mkdirSync(dir, { recursive: true });
    appendFileSync(join(dir, 'exec.log'), `${argv.join(' ')}\n`);
    const loaded = join(dir, 'loaded');
    const verb = argv[1];
    if (verb === 'bootstrap') {
      writeFileSync(loaded, '');
      return { status: 0, output: '' };
    }
    if (verb === 'bootout') {
      rmSync(loaded, { force: true });
      return { status: 0, output: '' };
    }
    return { status: existsSync(loaded) ? 0 : 1, output: '' };
  };
}

/** The probes a test home swaps in, and the shell its commands run under. */
function testProbes() {
  const probe = {};
  const listeners = testSeam('WALKDOWN_TEST_LISTENERS');
  if (listeners) probe.listening = fakeListening(listeners);
  const login = testSeam('WALKDOWN_TEST_LOGIN_DIR');
  if (login) probe.exec = fakeLoader(login);
  return { probe, shell: inTestHome() ? ['/bin/sh', '-c'] : undefined };
}

/**
 * The hub for this machine: its records sit in hub.yml beside the registry.
 * `hubPort` and `probe` are for a caller that must say more than the
 * environment does (the command line's install asks the hub's own port).
 *
 * @param {{ hubPort?: number, probe?: Record<string, any>, shell?: string[] }} [options]
 */
export function machineHubWith({ hubPort, probe, shell } = {}) {
  const test = testProbes();
  const probes = { ...test.probe, ...probe };
  const sh = shell ?? test.shell;
  return createHub({
    home: walkdownHome(),
    ...(hubPort ? { hubPort } : {}),
    ...(Object.keys(probes).length ? { probe: probes } : {}),
    ...(sh ? { shell: sh } : {}),
  });
}

/** The hub for this machine, as every caller but the command line's install has it. */
export const machineHub = () => machineHubWith();

/**
 * Where an app is on this machine: `http://localhost:<port>` from the hub's
 * record of the project, or null where the machine does not know the project,
 * its range or that app. Never throws and never writes: a blueprint that names
 * an app is read on machines where nothing is set up (ADR 0019 §4).
 *
 * @param {string} project the registry's label for the project
 * @param {string} app
 */
export function appAddress(project, app) {
  try {
    return machineHub().where(project, app)?.url ?? null;
  } catch {
    return null;
  }
}

/**
 * The project a loaded blueprint belongs to, as the registry labels it, which
 * is the name this machine's hub keeps its record under. Null for a blueprint
 * with no label (ADR 0014).
 */
export const projectOfBlueprint = (blueprint) =>
  blueprint?.at?.blueprint?.label ?? blueprint?.at?.label ?? null;

/** A name as a shell takes it in a suggested command: bare, or in single quotes. */
const word = shellWord;

/**
 * What this machine lacks for an app a blueprint names, as a sentence that
 * says what to run, or null when it knows the app (ADR 0019 §4). With no range
 * for the project, the command that gives it one comes first, because an app
 * has no place in a range that is not there.
 *
 * @param {string | null} project the registry's label for the blueprint's project
 * @param {string} app
 */
export function missingApp(project, app) {
  if (!project) {
    return `the target names the app \`${app}\`, and this machine's registry gives the blueprint no project, so there is nowhere to look for it`;
  }
  let hub;
  let record = null;
  try {
    hub = machineHub();
    record = hub.projects().find((p) => p.name === project) ?? null;
  } catch {
    return null; // a hub file that cannot be read is its own refusal, not a finding here
  }
  if (record?.apps.some((a) => a.name === app && a.port !== null)) return null;
  const add = (place) =>
    `walkdown hub app add --project ${word(project)} --name ${word(app)} --place ${place}`;
  if (record?.range) {
    const taken = new Set(record.apps.map((a) => a.place));
    let place = 0;
    while (taken.has(place)) place += 1;
    return `the target names the app \`${app}\`, and this machine has no app named ${app} for ${project} — declare it with \`${add(place)}\``;
  }
  let first = '<port>';
  try {
    first = String(hub.suggestRange({ except: project }));
  } catch {
    /* no free range to suggest: the placeholder stays */
  }
  return `the target names the app \`${app}\`, and this machine has no app named ${app} for ${project}. ${project} has no range yet — give it one with \`walkdown hub range set --project ${word(project)} --first ${first}\`, then declare the app with \`${add(0)}\``;
}

/**
 * The project, other than the blueprint's own, whose range holds the port of
 * an address written out in full, or null. Only an address on this machine
 * has one (ADR 0019 §4).
 *
 * @param {string} address a target's `base_url`
 * @param {string | null} own the blueprint's project, whose own range is its business
 * @returns {{ port: number, project: string, first: number, last: number } | null}
 */
export function rangeHolding(address, own = null) {
  let at;
  try {
    at = new URL(String(address));
  } catch {
    return null;
  }
  if (!/^https?:$/.test(at.protocol) || !isLoopbackName(at.hostname) || !at.port) return null;
  const port = Number(at.port);
  try {
    for (const p of machineHub().projects()) {
      if (!p.range || p.name === own) continue;
      const first = p.range.first;
      const last = first + p.range.size - 1;
      if (port >= first && port <= last) return { port, project: p.name, first, last };
    }
  } catch {
    /* a hub file that cannot be read says nothing about ports */
  }
  return null;
}

/**
 * What `targetAddress` needs to resolve a target that names an app: the
 * project, and how to ask this machine's hub. Spread it beside the blueprint's
 * `answering` (`{ id, port }`), wherever a target's address is worked out.
 *
 * @param {any} blueprint a loaded blueprint
 * @param {Record<string, any>} [answering] the server's own part (`blueprint.answering`)
 */
export const answeringFor = (blueprint, answering = blueprint?.answering ?? {}) => ({
  ...answering,
  project: projectOfBlueprint(blueprint),
  appAt: appAddress,
});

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
  // In a test home the login items go into the folder a test names, and the
  // fake loader is the only thing that loads them (see testProbes).
  const login = testSeam('WALKDOWN_TEST_LOGIN_DIR');
  return {
    node: process.execPath,
    script: fileURLToPath(new URL('../bin/walkdown.js', import.meta.url)),
    args: ['serve'],
    userHome: login ?? homedir(),
    env,
    ...(login ? { platform: 'darwin', uid: 501 } : {}),
  };
}

/*
 * The hub's own host. The label `hub` is reserved: no blueprint is ever
 * served there, so the only page on this origin is the hub's, and its Origin
 * is what lets it confirm a command (lib/hub/http.js).
 */
export const HUB_HOST = `hub${HOST_SUFFIX}`;

const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]']);

/** A URL's host is this machine's loopback, by address or by a `.localhost` name. */
const isLoopbackName = (name) => LOOPBACK.has(name) || name.endsWith('.localhost');

/*
 * The walkdown extension's panel runs in an extension page (extension/
 * review.html), so its requests carry `chrome-extension://<id>`, and the id is
 * made up per install: the manifest pins no key. There is no telling our
 * extension from another by origin, so any extension's origin is a page
 * under review. That costs nothing a person has not already granted: an
 * extension allowed on every site can script the hub's own page directly.
 */
const EXTENSION = /^(chrome-extension:\/\/[a-p]{32}|moz-extension:\/\/[0-9a-f-]{36})$/;

/**
 * Who counts as a page under review on the server answering at a port, from
 * the registry (ADR 0019 §5), and which projects each is a page of: the
 * server's own origins (where the panel is served) and the walkdown extension
 * are pages of every project; each registered blueprint's host, and the
 * loopback address of each of its targets, is a page of that blueprint's
 * project as the registry labels it. A target that names an app (`app: web`)
 * counts by the address this machine gives that app. Built again only when the
 * registry, the hub's record or a blueprint's spec changes, because a target's
 * address needs its blueprint loaded.
 *
 * A page of one project never reads another's output, nor starts or stops
 * another (lib/hub/http.js): an app under review is HTML an agent wrote, and
 * the log of the project beside it may print that project's secrets.
 */
export function hubTrust({ cwd = process.cwd() } = {}) {
  /** @type {{ stamp: string | null, own: Set<string>, pages: Map<string, Set<string>> }} */
  let cache = { stamp: null, own: new Set(), pages: new Map() };
  const mtime = (path) => statSync(path, { throwIfNoEntry: false })?.mtimeMs ?? 0;

  const reviewPages = (port) => {
    let listed = [];
    try {
      listed = listedBlueprints({ cwd });
    } catch {
      /* a registry that cannot be read leaves the server's own origins */
    }
    const stamp = [
      port,
      mtime(registryPath()),
      mtime(hubFile(walkdownHome())),
      ...listed.map((p) => mtime(join(p.dir, SPEC_FILE))),
    ].join('|');
    if (stamp === cache.stamp) return cache;
    const hubOrigin = new URL(`http://${HUB_HOST}:${port}`).origin;
    const own = new Set([...LOOPBACK].map((name) => new URL(`http://${name}:${port}`).origin));
    /** @type {Map<string, Set<string>>} origin -> the projects it is a page of */
    const pages = new Map();
    const add = (origin, project) => {
      if (origin === hubOrigin || own.has(origin)) return;
      if (!pages.has(origin)) pages.set(origin, new Set());
      if (project) pages.get(origin).add(String(project));
    };
    for (const p of listed) {
      for (const label of [p.id, nameOf(p.id)]) {
        if (String(label).toLowerCase() !== 'hub') add(hostOrigin(label, port), p.label);
      }
      let targets = {};
      try {
        targets = loadBlueprint(p.dir, { cwd }).config?.runner?.targets ?? {};
      } catch {
        /* a blueprint that does not load names no app */
      }
      for (const target of Object.values(targets)) {
        try {
          const at = new URL(
            String(targetAddress(target, { id: p.id, port, project: p.label, appAt: appAddress })),
          );
          // An app on this machine only: a staging site is a page of the
          // internet, and the hub starts commands on this one.
          if (/^https?:$/.test(at.protocol) && isLoopbackName(at.hostname)) add(at.origin, p.label);
        } catch {
          /* a target with no address names no page */
        }
      }
    }
    cache = { stamp, own, pages };
    return cache;
  };

  /**
   * Which projects a page is a page of: `{ every: true }` for the server's own
   * origins and an extension, `{ projects }` for a page under review, and null
   * for an origin that is not a page under review at all.
   * @returns {{ every: true } | { projects: string[] } | null}
   */
  const reviewScope = (origin, port) => {
    if (EXTENSION.test(origin)) return { every: true };
    const { own, pages } = reviewPages(port);
    if (own.has(origin)) return { every: true };
    const projects = pages.get(origin);
    return projects ? { projects: [...projects] } : null;
  };

  return {
    hubHost: HUB_HOST,
    /** A Host header naming this server on its port: a loopback name, never a site's own. */
    isServerHost(host, port) {
      let at;
      try {
        at = new URL(`http://${host}`);
      } catch {
        return false;
      }
      if (at.username || at.password || at.pathname !== '/' || at.search || at.hash) return false;
      if ((at.port || '80') !== String(port)) return false;
      const name = at.hostname.replace(/\.$/, '');
      return LOOPBACK.has(name) || name.endsWith(HOST_SUFFIX);
    },
    isReviewOrigin: (origin, port) => reviewScope(origin, port) !== null,
    reviewScope,
  };
}

/** How a person confirms a project's commands at a terminal. */
const confirmCommand = (name) => `walkdown hub confirm --project ${shellWord(name)}`;

/**
 * The hub's routes for `walkdown serve`: true when the request was the hub's to answer.
 *
 * `about` says which server this is: a hub prefers no blueprint, and a serve
 * given --blueprint says which it prefers.
 *
 * @param {{ cwd?: string, about?: () => { prefers?: string | null } }} [options]
 */
export function hubRoutes({ cwd = process.cwd(), about } = {}) {
  return hubRequestHandler({
    hub: machineHub(),
    trust: hubTrust({ cwd }),
    confirmCommand,
    ...(about ? { about } : {}),
  });
}

/**
 * One request to whatever listens on the port: `{ status, hub, text }`, where
 * `hub` is whether the answer carried the hub's own header, or null when
 * nothing listens there.
 *
 * @param {string} path @param {{ method: string, headers: Record<string, string>, payload: string | null, port: number, timeoutMs: number }} o
 * @returns {Promise<{ status: number, hub: boolean, text: string } | null>}
 */
function plainRequest(path, { method, headers, payload, port, timeoutMs }) {
  return new Promise((resolve, reject) => {
    const req = request({ host: '127.0.0.1', port, path, method, headers, agent: false }, (res) => {
      let text = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => {
        text += chunk;
      });
      res.on('end', () =>
        resolve({ status: res.statusCode ?? 0, hub: res.headers[HUB_HEADER] === '1', text }),
      );
      res.on('error', reject);
    });
    req.setTimeout(timeoutMs, () =>
      req.destroy(
        new Error(`The hub on port ${port} did not answer ${path} within ${timeoutMs / 1000}s.`),
      ),
    );
    req.on('error', (err) => {
      const code = /** @type {any} */ (err).code;
      if (code === 'ECONNREFUSED' || code === 'EADDRNOTAVAIL' || code === 'EHOSTUNREACH')
        resolve(null);
      else reject(err);
    });
    req.end(payload ?? undefined);
  });
}

const WHICH_SERVER = '/hub/api/hub';

/**
 * Ask a RUNNING hub, as the command line does to start or stop a project.
 *
 * Why not run the command here: an agent's shell is often sandboxed, and a
 * process it spawns inherits the sandbox and dies with the session. The hub,
 * started by the person at login, is neither, so the command line hands it
 * the request with the token and the start outlives whoever asked (§5).
 *
 * The token goes only to a server that has first said it is a hub. Whatever
 * holds the port is asked `GET /hub/api/hub` with no token, and only when that
 * answer carries the hub's own header (x-walkdown-hub) is the request itself
 * sent with it. Another program on the port, an app a person started there by
 * mistake, never sees the token. That question itself never carries it.
 *
 * Null means no hub answered - nothing listening, or a server on the port
 * that did not say it is a hub (an older walkdown, someone's app) - and the
 * caller may fall back to the library. Anything that fails AFTER a hub has the
 * request throws instead: a start that timed out may still be running, and
 * falling back would start it twice. So does a server that never answers the
 * question, because it may be a hub too busy to.
 *
 * @param {string} path under /hub/api/, e.g. /hub/api/projects/shop/start
 * @param {{ method?: string, body?: object, port?: number, timeoutMs?: number }} [options]
 * @returns {Promise<{ status: number, body: any } | null>}
 */
export async function askHub(path, { method = 'GET', body, port = 4700, timeoutMs = 60_000 } = {}) {
  const parsed = (answer) => {
    try {
      return { status: answer.status, body: JSON.parse(answer.text) };
    } catch {
      throw new Error(`The hub on port ${port} answered ${path} with something that is not JSON.`);
    }
  };
  const asked = await plainRequest(WHICH_SERVER, {
    method: 'GET',
    headers: { accept: 'application/json' },
    payload: null,
    port,
    timeoutMs: Math.min(timeoutMs, 10_000),
  });
  if (!asked?.hub) return null;
  if (path === WHICH_SERVER && method === 'GET' && body === undefined) return parsed(asked);

  const payload = body === undefined ? null : JSON.stringify(body);
  const headers = { [TOKEN_HEADER]: machineHub().token(), accept: 'application/json' };
  if (payload !== null || method !== 'GET') {
    headers['content-type'] = 'application/json';
    headers['content-length'] = String(Buffer.byteLength(payload ?? ''));
  }
  const answer = await plainRequest(path, { method, headers, payload, port, timeoutMs });
  // A server that said it was a hub and now does not: nothing more is sent.
  if (!answer?.hub) return null;
  return parsed(answer);
}

/*
 * How the command line prints what the hub keeps: a command or folder with any
 * character that cannot be shown escaped, whether one holds such a character,
 * and a name quoted for a shell.
 */
export { shellWord, shownCommand, unshowableIn };

/** Where this machine's hub keeps its record, so a command that refuses can say it wrote nothing. */
export const hubRecordFile = () => hubFile(walkdownHome());

/** Every label this machine's registry gives a project that has a checkout, in the order registered. */
export function registeredProjects() {
  const seen = new Set();
  for (const r of readRegistry().rows) {
    if (r?.registered && !r.ephemeral && r.checkout && r.project) seen.add(String(r.project));
  }
  return [...seen];
}
