import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { createServer as createNetServer } from 'node:net';
import { homedir } from 'node:os';
import { basename, dirname, extname, join, normalize, relative, resolve } from 'node:path';
import { handlers, panelHash, threadAction } from './api.js';
import { ATTACHMENT_DIR, attachmentFile } from './attachments.js';
import { listedBlueprints, loadBlueprint, proposalsDir, prototypeDir } from './blueprint.js';
import { hostLabel, hostOrigin, targetAddress } from './blueprint-host.js';
import {
  canon,
  expand,
  nameOf,
  readRegistry,
  registryPath,
  registryPick,
  resolveLocations,
  SPEC_FILE,
  tilde,
} from './locations.js';
import { answeringFor, hubRoutes } from './machine-hub.js';
import { claimantsFor, refreshIndex } from './registry.js';
import { appUrlOf, splitScreenRef } from './screen-match.js';
import { pictureOf } from './screenshots.js';

const VIEWER_DIR = new URL('./viewer/', import.meta.url).pathname;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

/*
 * A mockup dressed as the running app: a different theme (emerald — the skin
 * the example app wears, so it reads as neither walkdown's blue chrome nor a
 * wireframe), solid edges where the mockup drew dashed ones, and a corner mark
 * that never lets it pass for the real build. Nothing else is touched: the
 * anchors, the embed tag, and the markup stay exactly as designed, which is
 * what makes pins and the ghost line up between the two surfaces.
 */
const STAND_IN_HEAD = `
<style id="walkdown-stand-in-style">
  /* Built, not drawn — the mockup's dashed "designed" edges go solid. */
  .wire { border-style: solid; }
  #walkdown-stand-in, #walkdown-stand-in-ring {
    position: fixed; z-index: 2147483646; pointer-events: none;
  }
  /* A green ring around the whole surface: whatever the design happens to look
     like, the stand-in is never in doubt at a glance. It stands 4px in from
     the edge with its own corner: flush, it was a square inside the frame's
     rounded clip, cut through at every corner (Topher, 2026-09-18). */
  #walkdown-stand-in-ring { inset: 4px; border: 2px solid oklch(70% 0.16 160); border-radius: 10px; }
  #walkdown-stand-in {
    right: 0; bottom: 0;
    padding: 2px 8px; font: 600 10px/1.6 ui-sans-serif, system-ui, sans-serif;
    letter-spacing: .06em; text-transform: uppercase;
    color: #fff; background: oklch(55% 0.14 160); border-top-left-radius: 4px;
  }
</style>`;
const STAND_IN_MARK =
  '<div id="walkdown-stand-in-ring"></div>' +
  '<div id="walkdown-stand-in">stand-in app — the design, served as the app</div>';

/*
 * There is no front door here any more. A server offering every project this
 * machine has imported cannot have one, and the panel works out where a
 * blueprint opens from the storyboard it already has (ADR 0001 §3, §8).
 */

function asStandIn(html) {
  // A design may be a whole document or a fragment; either way it comes back
  // themed and marked. A stand-in that forgot to say so would be the one
  // failure mode that matters.
  if (!/<html\b/i.test(html))
    return `<!doctype html>\n<html data-theme="emerald">\n<head>\n<meta charset="utf-8">${
      STAND_IN_HEAD
    }\n</head>\n<body>\n${html}\n${STAND_IN_MARK}\n</body>\n</html>\n`;
  const themed = /<html[^>]*\sdata-theme="/i.test(html)
    ? html.replace(/(<html[^>]*\sdata-theme=")[^"]*(")/i, '$1emerald$2')
    : html.replace(/<html\b/i, '<html data-theme="emerald"');
  const headed = themed.includes('</head>')
    ? themed.replace('</head>', `${STAND_IN_HEAD}\n</head>`)
    : STAND_IN_HEAD + themed;
  return /<\/body>/i.test(headed)
    ? headed.replace(/<\/body>/i, `${STAND_IN_MARK}\n</body>`)
    : headed + STAND_IN_MARK;
}

/**
 * The walkdown local server: the review page, the panel and embed scripts, the
 * blueprint API, and the write paths for pins (threads) and human walkdown
 * sessions (run records).
 * Binds 127.0.0.1 only. Writes are restricted to threads/ and runs/.
 */
/**
 * @param {string | null} blueprintDir the blueprint a request naming none is
 *   answered from, or null: a server started outside any registered project
 *   has no default, and every request names its blueprint or is asked to
 * @param {{ cwd?: string }} [from] where the server was started
 */
/**
 * The project a blueprint lives in: what its registry row says (ADR 0003).
 * A scratch copy has none, and answers with its home's parent - the label
 * it was stamped with.
 */
function projectOf(p) {
  const root = p.project ? expand(String(p.project)) : resolve(p.dir, '..', '..');
  // Its label, which is the project's name on this machine (ADR 0014 §3).
  return { id: p.label ?? basename(root), root: tilde(root) };
}

/**
 * The listed blueprint a name means - from `?bp=`, or from a host name
 * (ADR 0019 §2) - as `{ match }`, `{ candidates }` when it means several,
 * or `{}` when it means none.
 *
 * By key first - the spec directory, unique by construction - and by id
 * only while exactly one listed blueprint carries it. Two rows sharing a
 * name (mono/app at the root, mono/app/packs/app listed personally) used to
 * resolve to whichever came first, so a pin posted from the pack's server
 * landed in the root's ledger (n-0173). An ambiguous name is refused with
 * the choices, never guessed. A host name is never a key - a key is a path -
 * and is matched without case, because a browser lower-cases a host.
 *
 * @param {{ id: string, key: string, dir: string, name?: string }[]} listed
 * @param {string} requested
 * @param {{ byKey?: boolean, cwd?: string }} [opts]
 */
function pickBlueprint(listed, requested, { byKey = true, cwd = process.cwd() } = {}) {
  const same = byKey ? (a, b) => a === b : (a, b) => String(a).toLowerCase() === b;
  const keyed = byKey ? listed.find((p) => p.key === requested) : null;
  if (keyed) return { match: keyed };
  // Its whole ID, or the name an ID ends with while only one carries it:
  // `?bp=cli` is `0002-wd-cli` on a machine with one `cli` (ADR 0014 §2).
  const exact = listed.filter((p) => same(p.id, requested));
  const named = listed.filter((p) => same(nameOf(p.id), requested));
  // Inside a project the name alone means that project's, as it does for
  // --blueprint; two projects each having a `search` is no clash there.
  const pick = registryPick(cwd, readRegistry().rows, requested).picked;
  const ours = pick?.home ? named.filter((p) => p.dir === canon(expand(String(pick.home)))) : [];
  const byId = exact.length ? exact : ours.length === 1 ? ours : named;
  if (byId.length === 1) return { match: byId[0] };
  return byId.length > 1 ? { candidates: byId } : {};
}

export function createWalkdownServer(blueprintDir, { cwd = process.cwd() } = {}) {
  /*
   * The claims index, built at startup and held (ADR 0001 §5). Routing has to
   * answer "who claims this address" across every project on this machine,
   * and loading every spec to answer it is not something a panel can wait
   * for - q-0019 said so on the day routing was designed. Not watched, either,
   * since a watcher can be wrong in its own ways: whether it is still current
   * is asked on each lookup, below, by the files it was built from.
   */
  /*
   * Rebuilt when what it was built from changes: the registry, or any
   * listed blueprint's spec.yml or storyboard.yml. A few stats per
   * lookup, no watcher and no spec read unless one moved. A blueprint
   * registered or drawn after the server started (formulated in another
   * terminal, imported, init'd) was not found from its own pages until a
   * restart, the one step nobody knew to take (GitHub issue #19).
   */
  let index;
  let indexedAt = null;
  const mtime = (path) => statSync(path, { throwIfNoEntry: false })?.mtimeMs ?? 0;
  const sourcesStamp = (listed) =>
    [
      mtime(registryPath()),
      ...listed.flatMap((p) => [
        p.key,
        mtime(join(p.dir, SPEC_FILE)),
        mtime(join(p.dir, 'storyboard.yml')),
      ]),
    ].join('|');
  const reindex = (listed) => {
    indexedAt = sourcesStamp(listed);
    try {
      index = refreshIndex({ cwd });
    } catch {
      // A registry that cannot be read leaves routing to the specs themselves;
      // the server is still worth having.
      index = { built: null, blueprints: [] };
    }
  };
  reindex(listedBlueprints({ cwd }));
  const currentIndex = (listed) => {
    if (sourcesStamp(listed) !== indexedAt) reindex(listed);
    return index;
  };
  /*
   * The default blueprint's locations, resolved once at startup for what
   * resolving does, not for the answer: each request reads its own
   * blueprint's locations (`blueprint.at`), because a server answers for
   * every registered blueprint and the default's evidence root is nobody
   * else's.
   */
  if (blueprintDir)
    try {
      /*
       * Standing up the server claims the home. The server is a write
       * surface - threads, drafts, runs - and ownership.writes says a
       * browser request may write to those three resolved directories and
       * NOWHERE else, which includes the registry's allocation index. So a
       * fresh project's tentative home is made real here, by the person
       * starting the server, and no request ever has an allocation to do.
       */
      resolveLocations({ spec: blueprintDir, cwd });
    } catch {
      // a broken personal config must not stop the server serving
    }

  const cors = (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin ?? '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'content-type');
    // Private Network Access: lets HTTPS staging pages POST to this localhost server.
    if (req.headers['access-control-request-private-network'])
      res.setHeader('Access-Control-Allow-Private-Network', 'true');
  };
  const escapeHtml = (text) =>
    String(text).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  /**
   * The page a browser gets at a host name no blueprint answers to (ADR 0019
   * §2): the sentence, and each registered blueprint as a link to its own
   * host on this port. The host is whatever the browser sent, so it is
   * escaped like any other text from outside.
   */
  const unknownHostPage = (said, ids, port) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>No blueprint by that name</title>
<style>
  body { font: 16px/1.5 system-ui, sans-serif; max-width: 40rem; margin: 4rem auto; padding: 0 1.25rem; }
  h1 { font-size: 1.25rem; }
  li { margin: 0.25rem 0; }
</style>
</head>
<body>
<h1>No blueprint by that name</h1>
<p>${escapeHtml(said)}</p>
${
  ids.length
    ? `<p>Registered here:</p>\n<ul>\n${ids
        .map((id) => {
          const at = hostOrigin(id, port);
          return `<li><a href="${escapeHtml(at)}/">${escapeHtml(id)}</a></li>`;
        })
        .join('\n')}\n</ul>`
    : '<p>No blueprint is registered on this machine yet.</p>'
}
</body>
</html>
`;
  const sendJson = (res, code, data) => {
    res.writeHead(code, { 'content-type': 'application/json' });
    res.end(JSON.stringify(data));
  };
  const readBody = (req) =>
    new Promise((resolvePromise, reject) => {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
        if (body.length > 1024 * 1024) reject(new Error('body too large'));
      });
      req.on('end', () => resolvePromise(body));
      req.on('error', reject);
    });

  const serveFile = (res, path) => {
    /*
     * A FILE, not merely something that exists. A directory passes existsSync
     * and then throws EISDIR out of readFileSync - after the 200 and the
     * content-type have already gone out, so the handler's catch calls
     * sendJson, that throws ERR_HTTP_HEADERS_SENT, and nothing catches THAT:
     * the process exits and the panel dies for everyone holding it (n-0186).
     *
     * Nor is it an exotic input. `walkdown judge` hands every judge an evidence
     * key ending in a slash, and src/panel/evidence.js renders each cited key
     * verbatim into an <img src>, so one run record citing the prefix it was
     * given takes the server down the moment somebody opens that rule.
     */
    const stat = statSync(path, { throwIfNoEntry: false });
    if (!stat?.isFile()) {
      res.writeHead(404);
      return res.end('not found');
    }
    res.writeHead(200, { 'content-type': MIME[extname(path)] ?? 'application/octet-stream' });
    res.end(readFileSync(path));
  };

  /* Every blueprint this server lists, each naming the project it is in. */
  const listing = (listed, selectedDir) =>
    listed.map((p) => ({
      id: p.id,
      /*
       * The project this blueprint belongs to - the directory a person means
       * when they say what they are working on, which is the repository above
       * the `.walkdown` that declares it (ADR 0001 §2). Sent so the panel can
       * group by it and offer a switcher; a blueprint's key already implies
       * it, but deriving a directory in the browser is not the browser's job.
       */
      project: projectOf(p),
      // The one string that tells two same-named blueprints apart; what a
      // chooser picks by and what `?bp=` accepts.
      key: p.key,
      name: p.name,
      // What this blueprint covers, so a picker can say more than a file name.
      description: p.description,
      current: p.dir === selectedDir,
    }));

  /* The listed blueprint a host name names unambiguously, or null (ADR 0019 §2). */
  const hostedBy = (host, listed) => {
    const label = hostLabel(host);
    return label ? (pickBlueprint(listed, label, { byKey: false, cwd }).match ?? null) : null;
  };

  /*
   * The routes that are the same whichever blueprint is in hand: whose page
   * an address is, walkdown's own page, and the scripts. True when one
   * answered.
   */
  const answerShared = (req, res, url, listed, blueprint = null) => {
    if (req.method === 'GET' && url.pathname === '/api/whose') {
      const asked = url.searchParams.get('url');
      if (!asked) {
        sendJson(res, 400, { error: 'url required' });
        return true;
      }
      // Matched by key, reported with both: the panel picks by key and a
      // person reads the id.
      /*
       * From the index, and only from the index. Reading it costs nothing;
       * the alternative is loading every declared blueprint on every
       * navigation, which is what this cache exists to stop.
       */
      /*
       * An address on a blueprint's own host is that blueprint's page and
       * nobody else's: its claims are read for the screen, with the host
       * standing where its `served_by` target's recorded address would.
       */
      let on = null;
      try {
        on = hostedBy(new URL(asked).host, listed);
      } catch {
        /* not an address; claimantsFor says nothing claims it */
      }
      const matches = claimantsFor(currentIndex(listed), asked, { hosted: on?.key ?? null })
        // Only what this server actually offers. The index spans the whole
        // machine and a server's list can be narrower.
        .filter((m) => listed.some((p) => p.key === m.key))
        .map((m) => ({
          ...m,
          id: listed.find((p) => p.key === m.key)?.id ?? m.id,
        }));
      sendJson(res, 200, { url: asked, matches });
      return true;
    }
    /*
     * walkdown's own page: the panel, and whatever the fragment asks to
     * frame. Served rather than vendored so the copy always matches the
     * server, and baked with nothing at all - a server offering every
     * project this machine has imported has no front door of its own, and
     * the root is the project modal's case (ADR 0001 §3, §7).
     */
    if (req.method === 'GET' && url.pathname === '/') {
      /*
       * Opened at a blueprint's own host, the page names that blueprint as
       * `?bp=` would, so it opens the board rather than asking which one -
       * the address already said (ADR 0001 §9). Its frames are then the
       * same origin as the panel, as they are on plain localhost.
       */
      const on = hostedBy(req.headers.host, listed);
      const page = readFileSync(join(VIEWER_DIR, 'review.html'), 'utf8');
      res.writeHead(200, { 'content-type': MIME['.html'] });
      res.end(on ? page.replace("'__HOST_BP__'", JSON.stringify(on.id)) : page);
      return true;
    }
    if (req.method === 'GET' && url.pathname === '/embed.js') {
      const src = readFileSync(join(VIEWER_DIR, 'embed.js'), 'utf8').replace(
        '__ANCHOR_ATTR__',
        blueprint?.config?.embed?.anchor_attribute ?? 'data-testid',
      );
      res.writeHead(200, { 'content-type': MIME['.js'] });
      res.end(src);
      return true;
    }
    // The one stylesheet: Tailwind + daisyUI, built ahead of time and shipped
    // in the package. The panel pulls it into its shadow root; prototypes and
    // example apps borrow it from here too.
    if (req.method === 'GET' && url.pathname === '/walkdown.css') {
      serveFile(res, join(VIEWER_DIR, 'walkdown.css'));
      return true;
    }
    // The docked panel — walkdown's chrome beside a real app, no framing.
    if (req.method === 'GET' && url.pathname === '/panel.js') {
      res.writeHead(200, { 'content-type': MIME['.js'] });
      res.end(readFileSync(join(VIEWER_DIR, 'panel.js'), 'utf8'));
      return true;
    }
    return false;
  };

  /*
   * A request naming no blueprint, to a server with no default. What the
   * panel asks before it knows whose page it is on - the list, the panel's
   * build - is answered with no board in it; everything else needs a
   * blueprint and says so.
   */
  const answerUnnamed = (req, res, url, listed) => {
    try {
      if (answerShared(req, res, url, listed)) return;
      if (req.method === 'GET' && url.pathname === '/api/blueprint')
        return sendJson(res, 200, {
          key: null,
          panelHash: panelHash(),
          blueprints: listing(listed, null),
          root: tilde(cwd),
        });
      /*
       * A screen's page, framed by the panel: its address names a file, and
       * if every registered blueprint here that has that file has the same
       * one - walkdown's two blueprints share one as-built/ - there is
       * nothing to choose between. Blueprints that disagree are named
       * rather than guessed between.
       */
      if (req.method === 'GET' && SURFACES.some((p) => url.pathname.startsWith(p))) {
        const found = new Map();
        for (const p of listed) {
          let file = null;
          try {
            file = surfaceFile(loadBlueprint(p.dir, { cwd }), url.pathname);
          } catch {
            /* a blueprint that does not load serves nothing */
          }
          if (file && existsSync(file) && statSync(file).isFile())
            found.set(canon(file), [...(found.get(canon(file)) ?? []), p.id]);
        }
        if (found.size === 1) return serveFile(res, [...found.keys()][0]);
        if (found.size > 1)
          return sendJson(res, 409, {
            error: `${url.pathname} is a different file in ${[...found.values()].flat().join(' and ')} - name one with ?bp=<id>`,
          });
        return sendJson(res, 404, { error: `${url.pathname} is in no blueprint registered here` });
      }
      return sendJson(res, 404, {
        error:
          // True wherever it was started: outside any project, or in one with
          // several blueprints and so no default (n-0523).
          'no blueprint named, and this server has no default one (it was not started with --blueprint or in a project with only one), so name one with ?bp=<id>',
      });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  };

  // The machine hub (ADR 0019 §§5, 7): /hub/ on every host, and everything on
  // its own host. It belongs to no blueprint, so it answers before one is chosen.
  const answerHub = hubRoutes({
    cwd,
    about: () => {
      if (!blueprintDir) return { prefers: null };
      const dir = canon(resolve(blueprintDir));
      return { prefers: listedBlueprints({ cwd }).find((p) => p.dir === dir)?.id ?? null };
    },
  });

  const server = createServer(async (req, res) => {
    cors(req, res);
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      return res.end();
    }
    const url = new URL(req.url, 'http://localhost');
    if (await answerHub(req, res, url)) return;
    // Multi-project: ?bp=<id> selects a declared blueprint. Selection is by
    // membership in the declared set — never a raw path.
    const baseRoot = blueprintDir ? dirname(resolve(blueprintDir)) : cwd;
    /*
     * The blueprints somebody wrote down, not the ones a walk of the tree
     * turned up. Ids are the config entry's, so `?bp=example` is the same
     * string on every machine (n-0133).
     *
     * Written down WHERE THE SERVER WAS STARTED. Listing from the served
     * blueprint's parent instead re-derived the answering `.walkdown` from
     * wherever that blueprint sat, so a server started at a repository's root
     * over a spec declared inside a pack offered the pack's whole list,
     * served it, wrote to it, and refused the root's own project (n-0159).
     * One `.walkdown` answers for a place, and the place is the cwd.
     */
    const listed = listedBlueprints({ cwd });
    const requested = url.searchParams.get('bp');
    /*
     * The host may name the blueprint (ADR 0019 §2): `<id>.walkdown.localhost`
     * is `?bp=<id>` for a page that cannot carry a query - a framed design, an
     * as-built page, and every script and link inside them. Resolved exactly
     * as `?bp=` is, and refused as plainly: a host naming nothing registered
     * here must never fall through to the default, because answering it from
     * another project is the very fault the host name exists to end.
     */
    const named = hostLabel(req.headers.host);
    let hosted = null;
    if (named) {
      const found = pickBlueprint(listed, named, { byKey: false, cwd });
      if (found.candidates)
        return sendJson(res, 409, {
          error: `${req.headers.host} names ${found.candidates.length} blueprints here — use the whole ID of one`,
          candidates: found.candidates.map((p) => ({ id: p.id, key: p.key, name: p.name })),
        });
      if (!found.match) {
        const registered = listed.map((p) => p.id);
        const said = `${req.headers.host} names no blueprint registered on this machine.`;
        // A person who typed the name into a browser gets a page with the
        // list to click; a script, and the panel's own calls, get the JSON.
        const page =
          req.method === 'GET' &&
          !url.pathname.startsWith('/api/') &&
          /\btext\/html\b/.test(String(req.headers.accept ?? ''));
        if (page) {
          res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
          return res.end(unknownHostPage(said, registered, req.socket.localPort));
        }
        return sendJson(res, 404, {
          error: `${said} Registered here: ${registered.join(', ') || 'none'}.`,
          registered,
        });
      }
      hosted = found.match;
    }
    // Canonical, as the registry spells every home: /var and /private/var
    // are one directory, and `current` below is an equality.
    let selectedDir = blueprintDir ? canon(resolve(blueprintDir)) : null;
    /*
     * A server started in a worktree serves the BRANCH's copy of a committed
     * home (ADR 0014 §10), under the key the registry knows it by - the
     * panel names that key on every write, and a branch path it had never
     * listed was a write answered 404.
     */
    const branchOf = (dir) => {
      const p = listed.find((x) => x.dir === dir);
      if (!p) return null;
      try {
        const at = resolveLocations({ blueprint: String(p.id), cwd });
        return at.worktree && at.spec?.path ? canon(at.spec.path) : null;
      } catch {
        return null;
      }
    };
    if (selectedDir && !listed.some((p) => p.dir === selectedDir))
      selectedDir = listed.find((p) => branchOf(p.dir) === selectedDir)?.dir ?? selectedDir;
    /*
     * A host name stands where the server's default would: it answers a
     * request that names no blueprint, and `?bp=` still overrides it. That is
     * ADR 0001 §12 holding on a blueprint's own host: the panel there may
     * switch to another blueprint, and from then on it names that one on
     * every request, so a pin files against what the reviewer has open and
     * never against the address it was typed into.
     */
    if (hosted) selectedDir = hosted.dir;
    if (requested) {
      const { match, candidates } = pickBlueprint(listed, requested, { cwd });
      if (candidates)
        return sendJson(res, 409, {
          error: `"${requested}" names ${candidates.length} blueprints here — pick one by key`,
          candidates: candidates.map((p) => ({ id: p.id, key: p.key, name: p.name })),
        });
      /*
       * The page itself is served whatever `?bp=` says. The address carries
       * the pick so a reload comes back to it, and a blueprint forgotten
       * since is then a name in the address that opens nothing - the panel
       * asks /api/blueprint, hears the 404 below, drops the name and asks
       * which project instead (n-0265). A JSON error where the page should
       * be would leave nobody to do that.
       */
      if (!match && !(req.method === 'GET' && url.pathname === '/'))
        return sendJson(res, 404, { error: `unknown project "${requested}"` });
      if (match) selectedDir = match.dir;
    }
    /*
     * Reloaded per request - files are the truth - and resolved against the
     * tree this server was started in, never the process's cwd. Every
     * blueprint walkdown answers for is declared in some `.walkdown`, and
     * which one answers is a question about WHERE, so a server started in
     * one checkout must not read the config of whatever directory the
     * process happens to sit in.
     */
    /*
     * No blueprint named and none to default to: a server started outside
     * any registered project. Only what needs no blueprint is answered -
     * the page, the scripts, whose page an address is, and the list a person
     * picks from - and the panel, which always names one once it knows, asks
     * the rest by name.
     */
    if (!selectedDir) return answerUnnamed(req, res, url, listed);
    let blueprint;
    try {
      blueprint = loadBlueprint(branchOf(selectedDir) ?? selectedDir, { cwd });
      blueprint.key = selectedDir;
    } catch (err) {
      /*
       * The one thing that cannot be recovered from per request: the spec
       * this server was pointed at is not one the answering `.walkdown`
       * declares. It used to load anyway - by path, the door that is gone -
       * and after that it threw out here, OUTSIDE the handler's try, which
       * took the whole server down and left the request hanging. A server
       * pointed at a blueprint nobody declared is a misconfiguration, and it
       * says so on every request rather than dying on the first.
       */
      return sendJson(res, 409, { error: err.message });
    }
    /*
     * The folder this server is serving. The panel asks for an address, and
     * this is how it can still answer "which folder is that?" — the question
     * a person actually has.
     *
     * The place whose `.walkdown` answered, which is the same place `blueprints`
     * above is listed from. Named from the served spec's parent instead, it
     * answered a different question: with the spec in a numbered home, the
     * line read "Serving .../blueprints/0001-walkdown — every blueprint under
     * it is listed below" over a list of six, five of which are nowhere near
     * that directory (n-0263). One `.walkdown` answers for a place; the list
     * and the sentence above it have to name the same one.
     */
    const served = listed.find((p) => p.dir === selectedDir);
    // A raw row: `checkout` is the repository, `project` its label.
    const answering = registryPick(cwd, readRegistry().rows).picked?.checkout;
    const servedFrom = answering
      ? expand(String(answering))
      : served?.project
        ? expand(String(served.project))
        : baseRoot;
    blueprint.root = servedFrom.startsWith(homedir())
      ? '~' + servedFrom.slice(homedir().length)
      : servedFrom;
    blueprint.listed = listing(listed, selectedDir);
    /*
     * Where this answer is given from: the blueprint's ID on this machine and
     * the port that answered, which is all the address of a target
     * `served_by: walkdown` is made of (lib/blueprint-host.js). The port is
     * the socket's own, so both loopback listeners and a test's port 0 give
     * the right one.
     */
    blueprint.answering = {
      id: served?.id ?? blueprint.at?.id ?? null,
      port: req.socket.localPort ?? null,
    };

    try {
      const key = `${req.method} ${url.pathname}`;
      if (handlers[key]) {
        const body = req.method === 'POST' ? JSON.parse((await readBody(req)) || '{}') : null;
        /*
         * WHAT THE CALLER SAID, AND NOTHING ELSE (ADR 0001 §12).
         *
         * This door used to re-route a pin by looking its address up in the
         * claims and overriding the blueprint the caller named. It was the
         * right answer while a page belonged to exactly one blueprint, and it
         * is the wrong one now: several may claim an address, and picking
         * between them at a door is the server deciding whose page somebody
         * is on. The panel always has an active blueprint by the time it can
         * draw anything, it tells the embed in the frame, and both name it on
         * every write - so there is nothing left here to work out.
         */
        const target = blueprint;
        return sendJson(res, 200, handlers[key](target, req, url, body));
      }
      const onThread = url.pathname.match(/^\/api\/threads\/([^/]+)\/(replies|status|later)$/);
      if (req.method === 'POST' && onThread) {
        const body = JSON.parse((await readBody(req)) || '{}');
        const [, id, action] = onThread;
        return sendJson(res, 200, threadAction(blueprint, id, action, body));
      }
      /*
       * Whose page is this? Answered with a LIST, because a page may be
       * claimed by several blueprints (ADR 0001) and choosing between them is
       * the person's. Answered from the claims index rather than by loading
       * every blueprint's rules - with dozens in a repo, routing has to be
       * cheap (q-0019).
       */
      /*
       * A picture of a screen for the storyboard (n-0095): the build where
       * the screen has an app path, the design otherwise, photographed once
       * and kept until `refresh` asks again. Not a record - see screenshots.js.
       */
      if (req.method === 'GET' && url.pathname === '/api/screenshot') {
        const id = url.searchParams.get('screen');
        const screen = (blueprint.storyboard?.screens ?? []).find((sc) => sc.id === id);
        if (!screen)
          return sendJson(res, 404, { error: `no screen "${id ?? ''}" in the storyboard` });
        const bound = server.address();
        const self = `http://${req.headers.host ?? `127.0.0.1:${typeof bound === 'object' && bound ? bound.port : 4700}`}`;
        const appBase = targetAddress(
          blueprint.config?.runner?.targets?.local,
          answeringFor(blueprint),
        );
        const target =
          screen.app?.path && appBase
            ? appUrlOf(screen.app.path, appBase)
            : screen.prototype && prototypeDir(blueprint)
              ? `${self}/prototype${screen.prototype}`
              : screen.proposed
                ? `${self}${screen.proposed.path}`
                : null;
        if (!target) return sendJson(res, 404, { error: `screen "${id}" has no page to draw` });
        try {
          const projectRoot = blueprint.codeRoot ?? blueprint.projectRoot;
          const { file, hit, landed } = await pictureOf(target, {
            refresh: url.searchParams.has('refresh'),
            projectRoot,
          });
          // `meta=1` answers what the picture is of rather than the picture,
          // for a card that has to say where a page landed: an <img> cannot
          // read a header.
          if (url.searchParams.has('meta'))
            return sendJson(res, 200, { page: target, landed, hit });
          res.setHeader('x-walkdown-cache', hit ? 'hit' : 'miss');
          res.setHeader('x-walkdown-page', target);
          if (landed) res.setHeader('x-walkdown-landed', landed);
          return serveFile(res, file);
        } catch (err) {
          return sendJson(res, /no browser/.test(err.message) ? 501 : 502, {
            error: err.message,
            page: target,
          });
        }
      }
      if (answerShared(req, res, url, listed, blueprint)) return;
      /*
       * The screenshots a run attached.
       *
       * The ledger records these as "runs/evidence/<run>/<shot>.png", and that
       * stays a LOGICAL key rather than a filesystem path: a run record says
       * which evidence it left, never which disk somebody filed it on. So the
       * key is resolved here - against this machine's evidence root first, and
       * against the blueprint folder second, which is where every record
       * written before evidence was relocatable still points.
       *
       * That is what lets 97MB of screenshots leave a repository without
       * editing a single run record, which the ledger's append-only law would
       * not have allowed anyway (docs/08-locations.md).
       *
       * Nothing outside those two roots is servable: a count of pictures is
       * not evidence until they can be looked at, and everything else on this
       * disk is nobody's business.
       */
      /*
       * A picture on a message (n-0096): a bare name under the threads
       * directory's attachments/, served as the record names it. Anything
       * else under that prefix is not a picture and is not served.
       */
      if (req.method === 'GET' && url.pathname.startsWith('/attachments/')) {
        const name = attachmentFile(decodeURIComponent(url.pathname.slice(1)));
        if (!name) {
          res.writeHead(404);
          return res.end('not found');
        }
        return serveFile(res, join(blueprint.at.threads.path, ATTACHMENT_DIR, name));
      }
      if (req.method === 'GET' && url.pathname.startsWith('/evidence/')) {
        const rel = normalize(decodeURIComponent(url.pathname.slice('/evidence/'.length))).replace(
          /^(\.\.[/\\])+/,
          '',
        );
        if (!rel.startsWith('runs/evidence/')) {
          res.writeHead(404);
          return res.end('not found');
        }
        const tail = rel.slice('runs/evidence/'.length);
        const inRepo = join(blueprint.dir, rel);
        const evidenceRoot = blueprint.at?.evidence?.path;
        const configured = evidenceRoot ? join(evidenceRoot, tail) : null;
        const found = [configured, inRepo].find((p) => p && existsSync(p));
        return serveFile(res, found ?? inRepo);
      }
      if (req.method === 'GET' && url.pathname.startsWith('/proposals/'))
        return serveFile(res, surfaceFile(blueprint, url.pathname));
      /*
       * The as-built screens (ADR 0007). A project whose build cannot be
       * framed - walkdown's own panel, a native app - may keep a drawing of
       * what it built under as-built/ and point the storyboard's app paths
       * at it. Served exactly as proposals are: a folder at the code root,
       * nothing configured, nothing rewritten. What is in it, and how it is
       * kept true, is the project's business - walkdown only serves it.
       */
      if (req.method === 'GET' && url.pathname.startsWith('/as-built/'))
        return serveFile(res, surfaceFile(blueprint, url.pathname));
      /*
       * The stand-in app.
       *
       * Some projects have no page to point the App surface at — walkdown's own
       * screens are the clearest case: the running walkdown is the panel you
       * are holding, not a URL. That left the App side empty, and with it every
       * comparison feature: no fade, no ghost, and no way to pin a note *on the
       * app*. A stand-in serves the screen's own design back as the app,
       * wearing a different theme and saying so on its face, so the machinery
       * works while nobody can mistake it for the build.
       *
       * It is emphatically not evidence: what it shows is the design, so a
       * verdict given against it is a verdict about the design.
       */
      if (req.method === 'GET' && url.pathname.startsWith('/stand-in/')) {
        const id = decodeURIComponent(url.pathname.slice('/stand-in/'.length));
        const screen = (blueprint.storyboard?.screens ?? []).find((s) => s.id === id);
        const ref = screen?.prototype ? splitScreenRef(screen.prototype) : null;
        const root = prototypeDir(blueprint);
        if (!ref || !root) {
          res.writeHead(404);
          return res.end(`no stand-in for screen "${id}" — it has no prototype`);
        }
        const rel = normalize(ref.path).replace(/^(\.\.[/\\])+/, '');
        const file = join(root, rel);
        if (!existsSync(file)) {
          res.writeHead(404);
          return res.end('not found');
        }
        res.writeHead(200, { 'content-type': MIME['.html'] });
        return res.end(asStandIn(readFileSync(file, 'utf8')));
      }
      if (req.method === 'GET' && url.pathname.startsWith('/prototype/')) {
        const file = surfaceFile(blueprint, url.pathname);
        if (!file) {
          res.writeHead(404);
          return res.end('no prototype root configured');
        }
        return serveFile(res, file);
      }
      res.writeHead(404);
      res.end('not found');
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
  });
  /*
   * Node closes an idle keep-alive socket after five seconds, and a client
   * that reuses the socket in the same instant reads ECONNRESET - a request
   * that never reached anything, reported as the server being unreachable.
   * The panel, the embed and the checks all hold sockets open across pauses
   * longer than that (n-0259: route.fetch dying twice in a day, both times
   * a plain GET the next attempt answered at once). A minute closes the
   * window without holding sockets forever.
   */
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;
  return server;
}

/*
 * The file a frame's address names on one blueprint's surfaces, or null. A
 * screen's App and Prototype sides are loaded by the browser, not by the
 * panel, so neither they nor anything they load can carry `?bp=`. The routes
 * below and the unnamed fallback read the same answer from here.
 */
const SURFACES = ['/as-built/', '/proposals/', '/prototype/'];
const below = (prefix, pathname) =>
  normalize(decodeURIComponent(pathname.slice(prefix.length))).replace(/^(\.\.[/\\])+/, '');
function surfaceFile(blueprint, pathname) {
  if (pathname.startsWith('/as-built/'))
    return join(
      blueprint.codeRoot ?? blueprint.projectRoot,
      'as-built',
      below('/as-built/', pathname),
    );
  if (pathname.startsWith('/proposals/'))
    return join(proposalsDir(blueprint), below('/proposals/', pathname));
  if (pathname.startsWith('/prototype/')) {
    const root = prototypeDir(blueprint);
    return root ? join(root, below('/prototype/', pathname)) : null;
  }
  return null;
}

/**
 * @param {string | null} blueprintDir
 * @param {{ port?: number, cwd?: string, defaultPort?: number }} [opts] `port` is
 *   where to listen; with none, the blueprint's own `embed.port`, then
 *   `defaultPort`, then 4700, where a serve has always listened
 */
export function startServe(blueprintDir, { port, cwd, defaultPort = 4700 } = {}) {
  const blueprint = blueprintDir ? loadBlueprint(blueprintDir, { cwd }) : null;
  const chosenPort = port ?? blueprint?.config?.embed?.port ?? defaultPort;
  const server = createWalkdownServer(blueprintDir, { cwd });
  return new Promise((resolvePromise, reject) => {
    // A port somebody else holds is the caller's to word, never a stack trace.
    server.once('error', reject);
    server.listen(chosenPort, '127.0.0.1', () => {
      server.off('error', reject);
      const bound = /** @type {import('node:net').AddressInfo} */ (server.address()).port;
      const done = () => resolvePromise({ server, port: bound });
      /*
       * And ::1, on the same port (ADR 0019 §2). Node resolves
       * `<id>.walkdown.localhost` to ::1 first, and curl tries it first, so a
       * server on 127.0.0.1 alone was a refused connection before a fallback
       * for one client and no answer at all for another. The second listener
       * hands each connection to the one HTTP server, so routes, keep-alive
       * and closeAllConnections are all the first one's; closing the server
       * closes both. A machine with no IPv6 loopback still gets a server.
       */
      const v6 = createNetServer((socket) => server.emit('connection', socket));
      const close = server.close.bind(server);
      server.close = (callback) => {
        v6.close(() => {});
        return close(callback);
      };
      v6.once('error', done);
      v6.listen(bound, '::1', () => {
        v6.off('error', done);
        done();
      });
    });
  });
}
