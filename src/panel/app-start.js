/*
 * The not-answering line, where this machine's hub knows how to start the
 * app (ADR 0019 §5; panel.apps.offer-to-start, panel.apps.unconfirmed-sends-
 * to-the-hub, panel.apps.failed-start-shows-output).
 *
 * The line belongs to panel.dock.app-not-answering, and it reads exactly as
 * that rule's accepted design wherever the hub has nothing to add: the local
 * target names no app, the machine keeps no start command for its project, or
 * no hub answers on the server this panel talks to. Only then does it change.
 *
 * What this file must never do is the point of the hub's design:
 *
 *  - Confirm. A page under review is HTML an agent wrote, and the hub refuses
 *    it a confirm anyway (lib/hub/http.js); an unconfirmed command is shown
 *    with a link to the hub's own page, and no Start.
 *  - Cut a command short. The command and its folder wrap, at any width.
 *  - Draw a command raw. A carriage return, an escape or a character that
 *    turns the text after it around changes what the line shows, so each is
 *    drawn as its escape (`\r`, `\x1b`, a `\u` escape); Start still sends the
 *    recorded text, which the hub refuses to run.
 *  - Start text the person was not shown. Start sends the text on its
 *    button, and the hub refuses it (409 `changed`) if the recorded command
 *    is no longer that text; the line is then drawn again from the new one.
 */
import { html, nothing } from '../../vendor/lit.js';
import { requestRender } from './shell.js';
import { S } from './state.js';

/** What the line knows of the app's project, for the address that is down. */
const hub = {
  /** `<project>\n<app>\n<origin>`, or null when the hub has nothing to say here. */
  key: null,
  /** The hub's view of the project (`GET /hub/api/projects/<name>`), or null. */
  view: null,
  confirmAt: null,
  /** idle, starting, failed or still. */
  phase: 'idle',
  output: null,
  failure: null,
  said: null,
};

const originOf = (url) => {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
};

/** The project and app to ask about, when the address not answering is the local target's app. */
function wanted(origin) {
  const a = S.data?.appHub;
  if (!a?.project || !a?.app || !origin) return null;
  return originOf(S.data?.appBase) === origin ? a : null;
}

/** Whether a character, by its code, changes what is drawn rather than being drawn. */
const unshowable = (code) =>
  code <= 0x1f ||
  (code >= 0x7f && code <= 0x9f) ||
  code === 0x061c ||
  code === 0x200e ||
  code === 0x200f ||
  (code >= 0x202a && code <= 0x202e) ||
  (code >= 0x2066 && code <= 0x2069);
const NAMED = { 9: '\\t', 10: '\\n', 13: '\\r' };

/** A command or folder as the line draws it: each character that cannot be shown as its escape. */
function showText(text) {
  if (typeof text !== 'string') return text;
  let out = '';
  for (const ch of text) {
    const n = ch.codePointAt(0) ?? 0;
    if (!unshowable(n)) out += ch;
    else if (NAMED[n]) out += NAMED[n];
    else
      out +=
        n <= 0xff
          ? `\\x${n.toString(16).padStart(2, '0')}`
          : `\\u${n.toString(16).padStart(4, '0')}`;
  }
  return out;
}

const hubApi = (path) => `${S.SERVER}/hub/api${path}`;
const projectPath = (name) => `/projects/${encodeURIComponent(name)}`;

async function getJson(path) {
  const res = await fetch(hubApi(path), {
    cache: 'no-store',
    headers: { accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`${path} answered ${res.status}`);
  return res.json();
}

function reset(key) {
  Object.assign(hub, {
    key,
    view: null,
    confirmAt: null,
    phase: 'idle',
    output: null,
    failure: null,
    said: null,
  });
}

/** The app named, in the hub's view of its project. */
const appIn = (view, name) => view?.apps?.find((a) => a.name === name) ?? null;

/**
 * Ask the hub about the app that is not answering, and draw the line again.
 * Called when the app goes down and on each check while it stays down, so a
 * command confirmed on the hub's page offers Start here without a reload.
 */
export async function askHub(origin) {
  const a = wanted(origin);
  const key = a ? `${a.project}\n${a.app}\n${origin}` : null;
  if (key !== hub.key) reset(key);
  if (!a) return;
  let body;
  try {
    body = await getJson(projectPath(a.project));
  } catch {
    // No hub answers here, or it keeps no such project: the accepted line.
    if (hub.key === key) {
      hub.view = null;
      requestRender();
    }
    return;
  }
  if (hub.key !== key) return;
  hub.view = body.project ?? null;
  hub.confirmAt = body.confirmAt ?? null;
  const status = hub.view?.status ?? {};
  if (hub.phase === 'still' || (hub.phase === 'idle' && status.startedHere && !status.up)) {
    if (status.up || appIn(hub.view, a.app)?.up) hub.phase = 'idle';
    else if (!status.startedHere && hub.phase === 'still') {
      hub.phase = 'failed';
      hub.failure = { exited: null, waitedMs: null };
    } else hub.phase = 'still';
    if (hub.phase !== 'idle') {
      try {
        hub.output = (await getJson(`${projectPath(a.project)}/output?lines=20`)).output ?? null;
      } catch {
        /* the output is a help, never a reason to stop drawing */
      }
    }
  }
  requestRender();
}

/** The app answers again: what the line knew is over. */
export function forgetHub() {
  reset(null);
}

/** The press. `cameUp` is the shell's own check that the app answers now. */
async function start(cameUp) {
  const a = S.data?.appHub;
  const c = hub.view?.commands;
  if (!a || !c?.confirmed) return;
  const key = hub.key;
  Object.assign(hub, { phase: 'starting', output: null, failure: null, said: null });
  requestRender();
  let status = 0;
  let b = {};
  try {
    const res = await fetch(hubApi(`${projectPath(a.project)}/start`), {
      method: 'POST',
      cache: 'no-store',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      // The text on the button, so a command changed since is refused, not run.
      body: JSON.stringify({ shown: { start: c.start, in: c.in } }),
    });
    status = res.status;
    b = await res.json().catch(() => ({}));
  } catch (err) {
    b = { error: `The hub did not answer (${err.message}).` };
  }
  if (hub.key !== key) return;
  hub.phase = 'idle';
  const mine = (b.apps ?? []).find((x) => x.name === a.app);
  if (status === 200) {
    if (b.up || mine?.up) {
      requestRender();
      cameUp();
      return;
    }
    if (b.stillRunning) {
      hub.phase = 'still';
      hub.output = b.output ?? null;
    } else {
      hub.phase = 'failed';
      hub.output = b.output ?? null;
      hub.failure = { exited: b.exited ?? null, waitedMs: b.waitedMs ?? null };
    }
  } else if (status === 409 && b.running) {
    hub.phase = 'still';
  } else if (!(status === 409 && (b.changed || b.unconfirmed))) {
    hub.phase = 'failed';
    hub.failure = { error: b.error ?? `The hub answered ${status}, and nothing was started.` };
  }
  // Whatever the answer, the line is drawn again from what the hub says now:
  // a changed or unconfirmed command comes back as the text it is.
  await askHub(S.appDown);
}

/** `host:port` of an address, as the line names it. */
const hostOf = (origin) => String(origin).replace(/^https?:\/\//, '');

/** Which line to draw: the accepted one, or one of the hub's. */
function kindOf(origin) {
  const a = wanted(origin);
  const v = hub.view;
  if (!a || !v || hub.key === null || !v.commands || !appIn(v, a.app)) return 'accepted';
  if (!v.commands.confirmed) return 'unconfirmed';
  return hub.phase === 'idle' ? 'start' : hub.phase;
}

/** The fade's App button says why it is out; where Start is offered, it points at it. */
export function appDownTip(origin) {
  const kind = kindOf(origin);
  const host = hostOf(origin);
  if (kind === 'accepted') {
    return `Nothing answers at ${host}, so the design is shown. Start the app, or remove this screen's app path.`;
  }
  const app = S.data.appHub.app;
  if (kind === 'unconfirmed') {
    return `${app} is not answering at ${host}, so the design is shown. Its start command waits to be confirmed on the hub's page.`;
  }
  return `${app} is not answering at ${host}, so the design is shown. Start it from the line below, or remove this screen's app path.`;
}

const OUTPUT_STYLE =
  'margin:6px 0; padding:6px 8px; max-height:7.5rem; overflow:auto; border-radius:.3rem; font:11px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace; white-space:pre-wrap; overflow-wrap:anywhere; user-select:text; cursor:text;';
const BOX_STYLE =
  'width:min(44rem,100%); margin-top:6px; padding:8px 10px; font-size:11.5px; line-height:1.45; border:1px solid color-mix(in oklab, var(--color-warning) 60%, transparent); border-radius:.35rem;';
const WRAP = 'white-space:normal; overflow-wrap:anywhere;';
const CODE = 'font-size:11px; font-weight:600; white-space:pre-wrap; overflow-wrap:anywhere;';

/**
 * The line's content, for the strip under the bar. `cameUp` is called when a
 * start reports the app up, so the shell can bring the App side back.
 */
export function appLine(origin, cameUp) {
  const kind = kindOf(origin);
  const host = hostOf(origin);
  if (kind === 'accepted') {
    return html`<span class="badge badge-warning badge-sm gap-1.5 font-medium"
      data-testid="panel.app-down" role="status">
      Nothing answers at <code>${host}</code>. Start the app, or remove this screen's app path.</span>`;
  }
  const project = hub.view.name;
  const app = S.data.appHub.app;
  const c = hub.view.commands;
  const cmd = html`<code style=${CODE}>${showText(c.start)}</code>`;
  // The folder as a person reads it (`~/code/shop`), worked out by the hub;
  // the whole path is its title, and what Start sends is the path itself.
  const path = c.in ?? hub.view.folder ?? '';
  const shownDir = (c.in ? c.inShown : hub.view.folderShown) ?? path;
  const dir = html`<code style=${CODE} title=${shownDir === path ? nothing : showText(path)}>${showText(shownDir)}</code>`;
  const down = html`<span class="badge badge-warning badge-sm gap-1.5 font-medium"
    data-testid="panel.app-down" role="status">
    ${app} is not answering at <code>${host}</code>.</span>`;

  const said =
    kind === 'starting'
      ? html`Starting ${project}: ${cmd}, in ${dir}. The design stays shown until ${app} answers.`
      : html`${project} starts with ${cmd}, in ${dir}.${
          kind === 'unconfirmed'
            ? html` <span class="font-semibold" style="white-space:nowrap">Not confirmed yet.</span>`
            : nothing
        }`;
  const command = html`<span class="rounded-md bg-base-100 px-2 py-0.5"
    data-testid="panel.app-command" style="font-size:11.5px; line-height:1.45; text-align:left; ${WRAP}"
    >${said}</span>`;

  const startButton = (again) => html`<button type="button"
    class="btn btn-xs btn-neutral" data-testid="panel.app-start"
    style="height:auto; min-height:1.45rem; padding-block:2px; text-align:left; max-width:100%; ${WRAP}"
    title="Runs this in ${project}'s folder, in your login shell"
    @click=${() => start(cameUp)}>Start ${cmd}${again ? ' again' : ''}</button>`;

  let action = nothing;
  if (kind === 'unconfirmed') {
    const page = hub.confirmAt?.page;
    action = page
      ? html`<a class="rounded-md bg-base-100 px-2 py-0.5 font-semibold underline"
          data-testid="panel.app-confirm-on-hub" href=${`${page}#${encodeURIComponent(project)}`}
          target="_blank" rel="noopener"
          style="font-size:11.5px; text-decoration-style:dashed; text-underline-offset:2px;"
          title="Opens the hub's page at ${project}'s entry, in a new tab"
          >It must be confirmed on the hub's page first ↗</a>`
      : html`<span class="rounded-md bg-base-100 px-2 py-0.5" data-testid="panel.app-confirm-on-hub"
          style="font-size:11.5px;">It must be confirmed on the hub's page first.</span>`;
  } else if (kind === 'start') {
    action = startButton(false);
  } else if (kind === 'starting') {
    action = html`<button type="button" class="btn btn-xs btn-neutral" disabled
      style="height:auto; min-height:1.45rem;">Starting…</button>`;
  }

  let box = nothing;
  if (kind === 'failed') {
    const f = hub.failure ?? {};
    const how = f.error
      ? html` ${f.error}`
      : html` ${cmd}${
          f.exited?.signal
            ? ` was ended by ${f.exited.signal}`
            : f.exited
              ? ` exited (status ${f.exited.code})`
              : ' ended'
        }${typeof f.waitedMs === 'number' ? ` after ${Math.max(1, Math.round(f.waitedMs / 1000))}s` : ''}.${
          hub.output ? ' The last lines it printed:' : ' It printed nothing.'
        }`;
    box = html`<div class="bg-base-100" style=${BOX_STYLE}>
      <div data-testid="panel.app-start-failed" role="status" style=${WRAP}>
        ${app} did not come up at <code>${host}</code>.${how}</div>
      ${
        hub.output
          ? html`<pre class="bg-base-200" data-testid="panel.app-start-output" style=${OUTPUT_STYLE}>${hub.output}</pre>`
          : nothing
      }
      <div class="flex flex-wrap items-center gap-3" style="margin-top:4px;">
        <span class="opacity-80">Fix the error above, then start it again.</span>
        <span class="ml-auto">${startButton(true)}</span>
      </div>
    </div>`;
  } else if (kind === 'still') {
    const since = hub.view.status?.since;
    const ran = since ? Math.max(0, Math.round((Date.now() - Date.parse(since)) / 1000)) : null;
    box = html`<div class="bg-base-100" style=${BOX_STYLE}>
      <div role="status" style=${WRAP}>${app} is still starting. ${cmd} has been running${
        ran !== null ? ` for ${ran}s` : ''
      }, and nothing answers at <code>${host}</code> yet.${hub.output ? ' Its output so far:' : ''}</div>
      ${
        hub.output
          ? html`<pre class="bg-base-200" data-testid="panel.app-start-output" style=${OUTPUT_STYLE}>${hub.output}</pre>`
          : nothing
      }
      <div class="opacity-80" style="margin-top:4px;">This start is still running, so there is no second Start. The design stays shown until ${app} answers.</div>
    </div>`;
  }

  return html`<div class="flex flex-wrap items-center justify-center"
      style="gap:4px 12px; max-width:100%;">${down}${command}${action}</div>${box}`;
}
