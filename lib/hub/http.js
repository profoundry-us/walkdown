/*
 * The hub over HTTP: its API under /hub/api/ and its own page under /hub/
 * (ADR 0019 §§5, 7). Plain node:http in and out, and nothing of walkdown's:
 * who counts as a page under review is handed in as `trust`, so this file
 * knows hosts and origins and never a blueprint.
 *
 * A start runs a shell command with the person's whole account, so who may ask
 * is the point of the file. Four kinds of asker, from the request alone:
 *
 *   terminal   the header x-walkdown-hub-token holds this machine's token, which
 *              only a program running as the person can read (token.js)
 *   hub-page   Origin is exactly http://<trust.hubHost>:<this port>, a host on
 *              which nothing but this file's answers is ever served
 *   review     Origin is a page under review (`trust.isReviewOrigin`)
 *   anonymous  no Origin and no token: curl, a script, a page's own same-origin
 *              GET, a typed address
 *
 * Reads are open to all four. Start and stop are for the first three, and
 * confirm for the first two only: a page under review is HTML an agent or a
 * designer wrote, and it must never be the one to say a command is safe to
 * run. Any other Origin is refused outright, reads included, because a log's
 * end may print a project's secrets and any site open in the browser can ask.
 *
 * A page under review is a page OF some projects (`trust.reviewScope`): a
 * blueprint's own host and its app's address belong to that blueprint's
 * project. Such a page reads the output of, starts and stops its own projects
 * only, so an app under review in one project can never read another's log or
 * start another's command. The server's own origins, where the panel is
 * served, and browser extensions, which deliver the panel, are pages of every
 * project. The lists (hub, ports, standard, projects) stay open to all of them.
 *
 * A browser cannot forge either signal. It sets Origin itself on every
 * cross-origin request and on every POST, and a page cannot read the token's
 * file. What stops a site that re-points its own name at 127.0.0.1 is the Host
 * check: its requests carry its own name, never one of this server's.
 *
 * Writes also need `content-type: application/json`. An HTML form cannot send
 * that, and a fetch that sets it is preflighted, so a write never arrives as a
 * "simple" request that skipped the browser's own checks.
 *
 * The hub's host serves the hub and nothing else, and its answers say they
 * must never be framed: a page under review framing the hub's page could
 * otherwise lay a button over Confirm and have the person press it.
 */
import { readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { shownCommand } from './commands.js';

const PAGE_DIR = fileURLToPath(new URL('./page/', import.meta.url));

/*
 * A folder as a person reads it: under their home folder it starts with `~`,
 * as the command line prints it, and anywhere else it is the whole path. It
 * goes beside the real path, never in its place: what a page posts back as
 * `shown` is the recorded text exactly, and a title can carry the whole path.
 */
export function shownFolder(folder) {
  if (typeof folder !== 'string' || !folder) return folder ?? null;
  const home = homedir();
  if (!home || home === sep) return folder;
  if (folder === home) return '~';
  return folder.startsWith(home + sep) ? `~${folder.slice(home.length)}` : folder;
}

/** Commands with the folder they run in as a person reads it, beside the recorded one. */
const withShown = (c) => (c ? { ...c, inShown: shownFolder(c.in) } : c);
const API = '/hub/api';
export const TOKEN_HEADER = 'x-walkdown-hub-token';
/** Every answer of this file carries it, so a caller can tell the hub from another server on the port. */
export const HUB_HEADER = 'x-walkdown-hub';
const BODY_LIMIT = 64 * 1024;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

/** Who may do what. */
const MAY = {
  read: new Set(['terminal', 'hub-page', 'review', 'anonymous']),
  run: new Set(['terminal', 'hub-page', 'review']),
  confirm: new Set(['terminal', 'hub-page']),
};

/*
 * A Host header's name: lower-cased, without its port or a trailing dot. It is
 * cut down exactly as walkdown cuts a blueprint's host name, and deliberately
 * not parsed as a URL: a Host the URL parser refuses (a port of 99999) would
 * then be nobody's here and a blueprint's there, and a blueprint must never
 * answer at the hub's name in any spelling.
 */
const hostName = (host) =>
  String(host ?? '')
    .toLowerCase()
    .replace(/:\d+$/, '')
    .replace(/\.$/, '');

/** `a`, `a and b`, `a, b and c`. */
const listOf = (words) =>
  words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;

const originOf = (name, port) => new URL(`http://${name}:${port}`).origin;

class Answer extends Error {
  /** @param {number} status @param {Record<string, any>} body */
  constructor(status, body) {
    super(body.error ?? String(status));
    this.status = status;
    this.body = body;
  }
}

/**
 * @typedef {{
 *   hubHost: string,
 *   isServerHost: (host: string, port: number) => boolean,
 *   isReviewOrigin: (origin: string, port: number) => boolean,
 *   reviewScope?: (origin: string, port: number) => { every: true } | { projects: string[] },
 * }} Trust
 *
 * `reviewScope` says which projects a page under review is a page of. A trust
 * without it makes such a page one of no project: it reads the lists, and
 * reads, starts and stops no project's own.
 *
 * @param {{ hub: any, trust: Trust, confirmCommand?: (name: string) => string,
 *   about?: () => { prefers?: string | null },
 *   onError?: (err: Error) => void }} options
 * @returns {(req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse, url: URL) => Promise<boolean>}
 */
export function hubRequestHandler({
  hub,
  trust,
  confirmCommand = null,
  about = () => ({}),
  onError = (err) => console.error('[walkdown hub]', err),
}) {
  const send = (res, status, body, headers = {}) => {
    res.writeHead(status, {
      'content-type': 'application/json',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      ...headers,
    });
    res.end(JSON.stringify(body));
  };

  const whoAsks = (req, port) => {
    const hubPage = originOf(trust.hubHost, port);
    const mayAsk = `Only this machine's command line, with its token, and the hub's own page at ${hubPage}/hub/ may confirm a command. Pages under review on this server may start and stop a confirmed one.`;
    const token = req.headers[TOKEN_HEADER];
    if (token !== undefined) {
      if (typeof token === 'string' && hub.checkToken(token)) return { who: 'terminal', mayAsk };
      throw new Answer(403, {
        error: `The token sent is not this machine's hub token, so nothing was done. ${mayAsk}`,
      });
    }
    const origin = req.headers.origin;
    if (origin === undefined) return { who: 'anonymous', mayAsk };
    if (origin === hubPage) return { who: 'hub-page', mayAsk };
    if (typeof origin === 'string' && trust.isReviewOrigin(origin, port)) {
      const scope = trust.reviewScope?.(origin, port) ?? { projects: [] };
      return { who: 'review', mayAsk, origin, scope };
    }
    throw new Answer(403, {
      error: `${origin} is not a page this hub answers, so nothing was done. ${mayAsk}`,
    });
  };

  const mustMay = (asker, what, doing) => {
    if (MAY[what].has(asker.who)) return;
    const as =
      asker.who === 'review'
        ? 'A page under review may start and stop a confirmed command, and never confirm one.'
        : 'A request with no origin and no token may read, and change nothing.';
    throw new Answer(403, { error: `Refused to ${doing}. ${as} ${asker.mayAsk}` });
  };

  /** A page under review asks about one of its own projects, or is refused. */
  const mustBeItsOwn = (asker, name, doing) => {
    if (asker.who !== 'review' || asker.scope?.every) return;
    const own = Array.isArray(asker.scope?.projects) ? asker.scope.projects : [];
    if (own.includes(name)) return;
    const whose = own.length ? `a page of ${listOf(own)}` : 'a page of no project on this machine';
    throw new Answer(403, {
      error: `${asker.origin} is ${whose}, not of ${name}, so it may not ${doing}. A page under review reads the output of, starts and stops only its own project.`,
    });
  };

  const readJson = (req) =>
    new Promise((resolve, reject) => {
      const type = String(req.headers['content-type'] ?? '')
        .split(';')[0]
        .trim()
        .toLowerCase();
      if (type !== 'application/json') {
        reject(
          new Answer(415, {
            error: 'A change is sent as JSON, with content-type application/json.',
          }),
        );
        return;
      }
      let body = '';
      req.setEncoding('utf8');
      req.on('data', (chunk) => {
        body += chunk;
        if (body.length > BODY_LIMIT) {
          reject(new Answer(413, { error: 'That body is larger than the hub reads.' }));
          req.destroy();
        }
      });
      req.on('end', () => {
        try {
          const parsed = body.trim() ? JSON.parse(body) : {};
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error();
          resolve(parsed);
        } catch {
          reject(new Answer(400, { error: 'The body is not a JSON object.' }));
        }
      });
      req.on('error', reject);
    });

  const mustKnow = (name) => {
    if (!hub.projects().some((p) => p.name === name))
      throw new Answer(404, { error: `The hub knows no project called "${name}".` });
  };

  /** A project as the page draws it: its record, each app's port and whether it answers, and what walkdown started. */
  const viewOf = async (name) => {
    const s = await hub.status(name);
    const p = s.project;
    return {
      name: p.name,
      folder: p.folder,
      folderShown: shownFolder(p.folder),
      range: p.range,
      apps: p.apps.map((a) => {
        const up = s.apps.find((b) => b.name === a.name)?.up ?? false;
        return { ...a, up, state: up ? 'up' : 'not answering' };
      }),
      commands: withShown(p.commands),
      status: { up: s.up, startedHere: s.startedHere, since: s.since },
    };
  };

  /** Whether a project is one this asker is a page of (anyone but a page under review: every one). */
  const itsOwn = (asker, name) =>
    asker.who !== 'review' ||
    Boolean(asker.scope?.every) ||
    (Array.isArray(asker.scope?.projects) && asker.scope.projects.includes(name));

  /**
   * A project as this asker may see it. A page under review sees another
   * project's ports and whether its apps answer, as `GET ports` already
   * says, and never its commands: a start command can carry a secret on its
   * own line (`API_KEY=... bin/dev`), and that page is HTML an agent wrote.
   */
  const viewFor = async (asker, name) => {
    const view = await viewOf(name);
    return itsOwn(asker, name) ? view : { ...view, commands: null, commandsWithheld: true };
  };

  const confirmAt = (name, port) => ({
    page: `${originOf(trust.hubHost, port)}/hub/`,
    command: confirmCommand ? confirmCommand(name) : null,
  });

  /*
   * A start or a stop may say which commands the person was shown: the
   * button's own text. When it does, a command changed since then is refused
   * and drawn again, rather than run. Without it, the confirmed command runs,
   * as it always has; the command line sends none.
   */
  const mustStillBe = (name, shown, keys, done) => {
    if (shown === undefined) return;
    if (
      !shown ||
      typeof shown !== 'object' ||
      keys.some((k) => shown[k] !== undefined && shown[k] !== null && typeof shown[k] !== 'string')
    ) {
      throw new Answer(400, {
        error: `Send the commands the person was shown as text: { ${keys.join(', ')} }.`,
      });
    }
    const c = hub.projects().find((p) => p.name === name)?.commands ?? null;
    if (!c) return; // the library's own refusal says there is nothing to run
    if (keys.every((k) => (shown[k] ?? null) === (c[k] ?? null))) return;
    throw new Answer(409, {
      error: `${name}'s commands changed after they were shown, so nothing was ${done}. They are now: start \`${shownCommand(c.start)}\`${c.stop ? `, stop \`${shownCommand(c.stop)}\`` : ''}, in ${shownCommand(c.in)}. Read them again.`,
      changed: true,
      project: name,
      commands: withShown(c),
    });
  };

  /** A refusal from the library, as the page and the command line need it. */
  const refusal = (err, name, port) => {
    const project = hub.projects().find((p) => p.name === name);
    const c = project?.commands ?? null;
    if (err.unconfirmed && c) {
      return new Answer(409, {
        error: err.message,
        unconfirmed: true,
        project: name,
        command: c.start,
        stop: c.stop,
        folder: c.in,
        folderShown: shownFolder(c.in),
        confirmAt: confirmAt(name, port),
      });
    }
    if (err.changed)
      return new Answer(409, {
        error: err.message,
        changed: true,
        project: name,
        commands: withShown(c),
      });
    // What tells one refusal from another, and what it offers, goes with it:
    // the command line prints the offer, and the page decides what to draw.
    const told = {};
    for (const key of [
      'notStarted',
      'exited',
      'unverified',
      'running',
      'needsRange',
      'suggested',
      'offer',
      'apps',
    ])
      if (err[key] !== undefined) told[key] = err[key];
    return new Answer(409, { error: err.message, project: name, ...told });
  };

  const routes = {
    // Which server this is: a hub prefers no blueprint, and a serve given
    // --blueprint says which it prefers. `walkdown serve` asks before it
    // decides whether a hub already answers on the port.
    'GET hub': async ({ port }) => ({ port, prefers: null, ...about() }),
    'GET ports': async () => {
      const ports = hub.ports();
      const rows = ports.rows.map((r) =>
        r.holder ? { ...r, holderShown: shownFolder(r.holder) } : r,
      );
      return { ...ports, rows, problems: hub.problems() };
    },
    'GET standard': async () => ({ standard: hub.standardPorts() }),
    'GET projects': async ({ asker }) => ({
      projects: await Promise.all(hub.projects().map((p) => viewFor(asker, p.name))),
    }),
    // `confirmAt` says where a person confirms this project's commands, so a
    // page under review can send them there without guessing the hub's host.
    'GET project': async ({ name, port, asker }) => {
      mustKnow(name);
      return { project: await viewFor(asker, name), confirmAt: confirmAt(name, port) };
    },
    'GET output': async ({ name, url, asker }) => {
      mustBeItsOwn(asker, name, `read ${name}'s output`);
      mustKnow(name);
      const asked = Number(url.searchParams.get('lines') ?? 20);
      const lines = Number.isInteger(asked) ? Math.min(Math.max(asked, 1), 500) : 20;
      return { project: name, output: hub.tail(name, lines) };
    },
    'POST confirm': async ({ name, req, asker, port }) => {
      mustMay(asker, 'confirm', `confirm ${name}'s commands`);
      const { shown } = await readJson(req);
      if (
        !shown ||
        typeof shown !== 'object' ||
        typeof shown.start !== 'string' ||
        typeof shown.in !== 'string'
      ) {
        throw new Answer(400, {
          error:
            'Send the commands the person was shown, as shown: { start, stop, in }, so exactly those are confirmed.',
        });
      }
      mustKnow(name);
      try {
        hub.confirm(name, { start: shown.start, stop: shown.stop ?? null, in: shown.in });
      } catch (err) {
        throw err.refused ? refusal(err, name, port) : err;
      }
      return { confirmed: true, project: await viewOf(name) };
    },
    'POST start': async ({ name, req, asker, port }) => {
      mustMay(asker, 'run', `start ${name}`);
      mustBeItsOwn(asker, name, `start ${name}`);
      const { shown } = await readJson(req);
      mustKnow(name);
      mustStillBe(name, shown, ['start', 'in'], 'started');
      try {
        const { tail, ...done } = await hub.start(name);
        return { project: name, ...done, output: tail };
      } catch (err) {
        throw err.refused ? refusal(err, name, port) : err;
      }
    },
    'POST stop': async ({ name, req, asker, port }) => {
      mustMay(asker, 'run', `stop ${name}`);
      mustBeItsOwn(asker, name, `stop ${name}`);
      const { shown } = await readJson(req);
      mustKnow(name);
      mustStillBe(name, shown, ['stop', 'in'], 'stopped');
      try {
        const { tail, ...done } = await hub.stop(name);
        return { project: name, ...done, output: tail };
      } catch (err) {
        throw err.refused ? refusal(err, name, port) : err;
      }
    },
  };

  /** The route a path names, or null: `ports`, `standard`, `projects`, `projects/<name>[/<action>]`. */
  const routeOf = (path) => {
    const parts = path.slice(API.length + 1).split('/');
    if (
      parts.length === 1 &&
      (parts[0] === 'hub' ||
        parts[0] === 'ports' ||
        parts[0] === 'standard' ||
        parts[0] === 'projects')
    )
      return { route: parts[0], name: null };
    if (parts[0] !== 'projects' || !parts[1] || parts.length > 3) return null;
    let name;
    try {
      name = decodeURIComponent(parts[1]);
    } catch {
      return null;
    }
    if (parts.length === 2) return { route: 'project', name };
    return ['output', 'confirm', 'start', 'stop'].includes(parts[2])
      ? { route: parts[2], name }
      : null;
  };

  const answerApi = async (req, res, url, port) => {
    if (!trust.isServerHost(String(req.headers.host ?? ''), port)) {
      throw new Answer(403, {
        error: `The hub answers only at this machine's own names on port ${port} (localhost, 127.0.0.1, [::1] or a name ending .walkdown.localhost), and ${req.headers.host ?? 'no host'} is not one.`,
      });
    }
    const asker = whoAsks(req, port);
    const found = url.pathname.startsWith(`${API}/`) ? routeOf(url.pathname) : null;
    if (!found) throw new Answer(404, { error: `${url.pathname} is not a part of the hub's API.` });
    const handler = routes[`${req.method} ${found.route}`];
    if (!handler) {
      const allowed = ['GET', 'POST'].filter((m) => routes[`${m} ${found.route}`]);
      throw new Answer(405, { error: `${url.pathname} answers ${allowed.join(' and ')} only.` });
    }
    if (req.method === 'GET') mustMay(asker, 'read', 'read the hub');
    send(res, 200, await handler({ name: found.name, url, req, asker, port }));
  };

  /** A file of the page's folder, and never one outside it. */
  const pageFile = (path) => {
    let rel;
    try {
      rel = normalize(decodeURIComponent(path.slice('/hub/'.length)) || 'index.html');
    } catch {
      return null;
    }
    const file = join(PAGE_DIR, rel);
    if (!file.startsWith(PAGE_DIR) || rel.split(sep).includes('..')) return null;
    return statSync(file, { throwIfNoEntry: false })?.isFile() ? file : null;
  };

  const servePage = (res, path) => {
    const file = pageFile(path);
    if (!file) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      return res.end('Not a page of the hub.');
    }
    res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
    res.end(readFileSync(file));
  };

  return async (req, res, url) => {
    const port = req.socket.localPort ?? 0;
    const onHubHost = hostName(req.headers.host) === trust.hubHost;
    const path = url.pathname;
    const ours = path === '/hub' || path.startsWith('/hub/');
    if (!ours && !onHubHost) return false;

    res.setHeader(HUB_HEADER, '1');
    if (onHubHost) {
      res.setHeader('x-frame-options', 'DENY');
      res.setHeader('content-security-policy', "frame-ancestors 'none'");
      res.setHeader('cache-control', 'no-store');
      res.setHeader('referrer-policy', 'no-referrer');
    }
    try {
      if (path === API || path.startsWith(`${API}/`)) {
        await answerApi(req, res, url, port);
      } else if (!ours) {
        // A blueprint is never reached at the hub's host, whatever it is called.
        send(res, 404, {
          error: `${trust.hubHost} serves the machine hub only, at /hub/. A blueprint's pages are at its own host.`,
        });
      } else if (!onHubHost || path === '/hub') {
        res.writeHead(302, { location: `${originOf(trust.hubHost, port)}/hub/${url.search}` });
        res.end();
      } else if (req.method !== 'GET') {
        send(res, 405, { error: "The hub's page is read with GET." });
      } else {
        servePage(res, path);
      }
    } catch (err) {
      if (err instanceof Answer) send(res, err.status, err.body);
      // A refusal the library wrote is a sentence for a person, never a crash.
      else if (err?.refused) send(res, 409, { error: err.message });
      else {
        onError(err);
        send(res, 500, {
          error:
            'The hub met an error it did not expect, and did not finish. Its log says what it was.',
        });
      }
    }
    return true;
  };
}
