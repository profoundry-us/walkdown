/*
 * The machine hub's page (ADR 0019 §§3, 5): the list `walkdown hub ports`
 * gives, and the one place in a browser where a project's commands are
 * confirmed.
 *
 * It imports nothing, so lib/hub/ lifts out whole (§7), and it is plain
 * JavaScript with no build step.
 *
 * Three things here are the trust model, and are why the file is shaped as
 * it is:
 *
 *  - Everything from the machine is data. A command, a folder or a program's
 *    name may hold markup, so every word reaches the page through
 *    textContent (the `el` helper below) and never through innerHTML.
 *  - What Confirm sends is exactly what the page shows. Each project keeps
 *    one `shown` text; the commands are drawn from it, and Confirm, Start and
 *    Stop send it. The hub refuses a confirm, a start or a stop whose text
 *    is no longer the recorded one (409 `changed`).
 *  - The live check never changes a command quietly. When the recorded text
 *    is not the text on screen, the project says its commands changed and
 *    shows the new text beside what it was, and Confirm is held back for a
 *    moment so a press already on its way never lands on text just drawn.
 *    It is held back the same way for a moment after the page loads, regains
 *    the focus or comes back into view: a click meant for whatever was in
 *    front a moment ago must not land on Confirm.
 *  - A command is drawn with each character that cannot be shown escaped
 *    (`\r`, `\x1b`, and a `\u` escape for one that turns the text after it
 *    around), never raw. What is sent back is the recorded text exactly, and
 *    the hub refuses to confirm such a command anyway.
 */

const API = '/hub/api';
const EVERY_MS = 3000;
const HOLD_AFTER_CHANGE_MS = 1500;
const HOLD_ON_RETURN_MS = 1000;

/** Until when every Confirm is held back: a moment after the page loads, regains focus or comes into view. */
let heldUntil = Date.now() + HOLD_ON_RETURN_MS;

/* ------------------------------------------------------------ the state */

const state = {
  /** `GET /hub/api/hub`: which server this is. */
  hub: null,
  /** `GET /hub/api/ports`: rows, unavailable, standardRest, problems. */
  ports: null,
  /** `GET /hub/api/projects`: each project's view. */
  projects: [],
  checkedAt: null,
  failed: null,
  busy: false,
  scrolled: false,
};

/**
 * What this page knows of each project beyond the hub's answer: the text it
 * shows, what that text was before a change, and what the last press did.
 * @type {Map<string, any>}
 */
const per = new Map();
const of = (name) => {
  if (!per.has(name)) {
    per.set(name, {
      shown: undefined,
      was: null,
      changedAt: 0,
      phase: 'idle',
      said: null,
      output: null,
      failure: null,
      confirmedHere: false,
    });
  }
  return per.get(name);
};

/* -------------------------------------------------------------- helpers */

/**
 * An element, its attributes and its children. A string child becomes a text
 * node, so nothing passed in is ever read as markup.
 */
function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'testid') n.dataset.testid = v;
    else if (k === 'key') n.dataset.key = v;
    else if (k === 'onclick') n.addEventListener('click', v);
    else n.setAttribute(k, v === true ? '' : String(v));
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid === null || kid === undefined || kid === false) continue;
    n.append(kid instanceof Node ? kid : String(kid));
  }
  return n;
}

const code = (text, cls) => el('code', { class: cls }, text);

/*
 * Each folder the hub has named, as a person reads it: `~/code/shop` under the
 * home folder, the whole path anywhere else. The hub works the short form out
 * and sends it beside the path; the page draws it, with the whole path as its
 * title, and keeps the path itself for everything it posts back.
 */
const folderNames = new Map();
const learnFolder = (path, shown) => {
  if (typeof path === 'string' && typeof shown === 'string') folderNames.set(path, shown);
};
const learnCommands = (c) => learnFolder(c?.in, c?.inShown);
const folderOf = (path) => (path ? showText(folderNames.get(path) ?? path) : path);
const folderTitle = (path) => (path && folderOf(path) !== showText(path) ? showText(path) : null);
const folderCode = (path, cls) =>
  el('code', { class: cls, title: folderTitle(path) }, folderOf(path));
const part = (name) => /** @type {HTMLElement} */ (document.querySelector(`[data-part="${name}"]`));

/**
 * A name as a shell takes it in a suggested command: bare when it is a plain
 * word, otherwise in single quotes, inside which a shell expands nothing.
 */
const word = (name) =>
  /^[\w./:@=+-]+$/.test(name) ? name : `'${String(name).replaceAll("'", `'\\''`)}'`;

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

/** A command or folder as it is drawn: each character that cannot be shown as its escape. */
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

/** Code for a command: drawn escaped. */
const cmdCode = (text, cls) => code(showText(text), cls);

/** `a`, `a and b`, `a, b and c`. */
const listOf = (words) =>
  words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const textOf = (c) => (c ? { start: c.start, stop: c.stop ?? null, in: c.in ?? null } : null);
const sameText = (a, b) =>
  (a === null && b === null) ||
  (!!a && !!b && a.start === b.start && a.stop === b.stop && a.in === b.in);

async function getJson(path) {
  const res = await fetch(`${API}${path}`, {
    cache: 'no-store',
    headers: { accept: 'application/json' },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body?.error ?? `${path} answered ${res.status}.`);
  return body;
}

async function postJson(path, body) {
  try {
    const res = await fetch(`${API}${path}`, {
      method: 'POST',
      cache: 'no-store',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(body),
    });
    return { status: res.status, body: await res.json().catch(() => ({})) };
  } catch (err) {
    return { status: 0, body: { error: `The hub did not answer (${err.message}).` } };
  }
}

/** A "now" cell: in use by a program, or free. */
function nowCell(row) {
  const used = row.state === 'in use';
  return el(
    'td',
    { class: 'now', testid: 'hub.listening' },
    el(
      'span',
      { class: `state ${used ? 'is-used' : 'is-quiet'}` },
      el('i'),
      used
        ? row.program
          ? ['in use by ', code(row.program)]
          : `in use by ${row.usedBy ?? 'unknown program'}`
        : 'free',
    ),
  );
}

const head = (...cols) =>
  el(
    'tr',
    {},
    cols.map(([text, cls]) => el('th', { class: cls }, text)),
  );

/* -------------------------------------------------------------- reading */

async function refresh() {
  if (state.busy) return;
  state.busy = true;
  try {
    const [hub, ports, list] = await Promise.all([
      state.hub ? state.hub : getJson('/hub'),
      getJson('/ports'),
      getJson('/projects'),
    ]);
    state.hub = hub;
    state.ports = ports;
    state.projects = list.projects ?? [];
    state.failed = null;
    state.checkedAt = Date.now();
    for (const p of state.projects) {
      learnFolder(p.folder, p.folderShown);
      learnCommands(p.commands);
    }
    for (const r of ports.rows ?? []) learnFolder(r.holder, r.holderShown);
    for (const p of state.projects) noteCommands(p);
    await followStarts();
  } catch (err) {
    state.failed = err.message;
  } finally {
    state.busy = false;
  }
  draw();
}

/**
 * Compare the recorded commands with the text on screen. The first sight sets
 * it; a change after that is shown as a change, never swapped in quietly.
 */
function noteCommands(p) {
  const s = of(p.name);
  const now = textOf(p.commands);
  if (s.shown === undefined) {
    s.shown = now;
    return;
  }
  takeChange(s, p.commands);
}

/** A start still running is followed: its output so far, and how it ends. */
async function followStarts() {
  for (const p of state.projects) {
    const s = of(p.name);
    const running = s.phase === 'still' || (p.status?.startedHere && !p.status?.up);
    if (!running || s.phase === 'starting' || s.phase === 'stopping') continue;
    if (p.status?.up) {
      s.phase = 'idle';
      continue;
    }
    try {
      const { output } = await getJson(`/projects/${encodeURIComponent(p.name)}/output?lines=20`);
      s.output = output;
    } catch {
      /* the output is a help, never a reason to stop drawing */
    }
    if (s.phase === 'still' && !p.status?.startedHere) {
      // walkdown's start is over, and the project is not up: it failed.
      s.phase = 'failed';
      s.failure = { exited: null, waitedMs: null, apps: notAnswering(p) };
    }
  }
}

const notAnswering = (p) => (p.apps ?? []).filter((a) => !a.up);

/* -------------------------------------------------------------- presses */

/** Whether a project's Confirm is held back now. */
const isHeld = (s) =>
  Date.now() < heldUntil || (!!s.changedAt && Date.now() - s.changedAt < HOLD_AFTER_CHANGE_MS);

/** Hold every Confirm back for a moment, and draw it again when the moment is over. */
function holdConfirm() {
  heldUntil = Date.now() + HOLD_ON_RETURN_MS;
  if (state.ports) drawProjects();
  setTimeout(() => state.ports && drawProjects(), HOLD_ON_RETURN_MS + 50);
}

async function confirm(name) {
  const s = of(name);
  // A press in the moment Confirm is held back lands on nothing, drawn or not.
  if (!s.shown || isHeld(s)) return;
  s.phase = 'confirming';
  s.said = null;
  drawProjects();
  // Exactly the text on screen, as the hub asks: { start, stop, in }.
  const sent = { ...s.shown };
  const r = await postJson(`/projects/${encodeURIComponent(name)}/confirm`, { shown: sent });
  s.phase = 'idle';
  if (r.status === 200) {
    s.was = null;
    s.confirmedHere = true;
    replaceProject(r.body.project);
  } else if (r.status === 409 && r.body.changed) {
    takeChange(s, r.body.commands);
  } else {
    s.said = r.body.error ?? `The hub answered ${r.status}, and nothing was confirmed.`;
  }
  await refresh();
}

/**
 * The recorded text is not the text on screen: draw the new text, and beside
 * it what was on screen until now. Confirm waits a moment, so a press already
 * on its way lands on nothing rather than on text just drawn.
 */
function takeChange(s, commands) {
  learnCommands(commands);
  const now = textOf(commands);
  if (sameText(s.shown, now)) return;
  s.was = s.shown;
  s.shown = now;
  s.changedAt = Date.now();
  s.confirmedHere = false;
  if (s.phase !== 'starting' && s.phase !== 'stopping') s.phase = 'idle';
  setTimeout(draw, HOLD_AFTER_CHANGE_MS + 50);
}

function replaceProject(view) {
  if (!view) return;
  const i = state.projects.findIndex((p) => p.name === view.name);
  if (i >= 0) state.projects[i] = view;
}

async function start(name) {
  const s = of(name);
  if (!s.shown) return;
  s.phase = 'starting';
  s.said = null;
  s.output = null;
  s.failure = null;
  s.confirmedHere = false;
  s.was = null;
  drawProjects();
  const r = await postJson(`/projects/${encodeURIComponent(name)}/start`, {
    shown: { start: s.shown.start, in: s.shown.in },
  });
  s.phase = 'idle';
  const b = r.body ?? {};
  if (r.status === 200) {
    if (b.up) s.said = b.already ? `${name} was already up, so nothing was run.` : null;
    else if (b.stillRunning && (b.apps ?? []).length) {
      s.phase = 'still';
      s.output = b.output ?? null;
    } else if (b.exited) {
      s.phase = 'failed';
      s.output = b.output ?? null;
      s.failure = {
        exited: b.exited,
        waitedMs: b.waitedMs,
        apps: (b.apps ?? []).filter((a) => !a.up),
      };
    } else s.said = b.note ?? null;
  } else if (r.status === 409 && b.changed) {
    takeChange(s, b.commands);
  } else if (r.status === 409 && b.running) {
    s.phase = 'still';
    s.said = b.error;
  } else {
    s.said = b.error ?? `The hub answered ${r.status}, and nothing was started.`;
  }
  await refresh();
}

async function stop(name) {
  const s = of(name);
  if (!s.shown) return;
  s.phase = 'stopping';
  s.said = null;
  s.output = null;
  s.was = null;
  drawProjects();
  const r = await postJson(`/projects/${encodeURIComponent(name)}/stop`, {
    shown: { stop: s.shown.stop, in: s.shown.in },
  });
  s.phase = 'idle';
  const b = r.body ?? {};
  if (r.status === 200) {
    if (!b.stopped && b.note) s.said = b.note;
    else if (!b.stopped) {
      s.said = `${name} did not stop. Some of its apps still answer.`;
      s.output = b.output ?? null;
    }
  } else if (r.status === 409 && b.changed) {
    takeChange(s, b.commands);
  } else {
    s.said = b.error ?? `The hub answered ${r.status}, and nothing was stopped.`;
  }
  await refresh();
}

/* -------------------------------------------------------------- drawing */

/**
 * Replace a container's content only when what it would show changed, so the
 * live check never takes the focus or an open list away from a person. The
 * focused control, found by its key, is focused again in the new drawing.
 */
function swap(container, sig, build) {
  if (container.dataset.sig === sig) return;
  const focused = container.contains(document.activeElement)
    ? /** @type {HTMLElement} */ (document.activeElement)?.dataset?.key
    : null;
  const open = [...container.querySelectorAll('details[open]')].map((d) => d.dataset.key);
  container.replaceChildren(...[build()].flat(Infinity));
  container.dataset.sig = sig;
  for (const key of open) {
    const d = container.querySelector(`details[data-key="${CSS.escape(key ?? '')}"]`);
    if (d) d.setAttribute('open', '');
  }
  if (focused) {
    const again = /** @type {HTMLElement | null} */ (
      container.querySelector(`[data-key="${CSS.escape(focused)}"]`)
    );
    again?.focus();
  }
}

function draw() {
  drawLive();
  if (!state.ports) {
    if (state.failed) {
      swap(part('warnings'), `failed:${state.failed}`, () => [
        el('p', { class: 'kicker' }, 'The hub did not answer'),
        el('p', { class: 'calm' }, state.failed),
      ]);
    }
    return;
  }
  drawWarnings();
  drawHub();
  drawProjects();
  drawPool();
  drawNobody();
  drawStandard();
  drawStray();
  if (!state.scrolled) {
    state.scrolled = true;
    goToHash();
  }
}

function drawLive() {
  const live = part('live');
  const text = part('live-text');
  live.classList.toggle('is-stale', !!state.failed);
  live.classList.toggle('is-paused', document.hidden);
  if (state.failed && state.ports) {
    text.textContent = 'The hub did not answer the last check. Trying again.';
  } else if (!state.checkedAt) {
    text.textContent = 'Reading the machine hub…';
  } else {
    const ago = Math.max(0, Math.round((Date.now() - state.checkedAt) / 1000));
    text.textContent = `Kept current. Checked ${ago}s ago.`;
  }
  if (state.hub) {
    part('where').textContent = `hub · this machine · ${location.host}`;
  }
}

function drawWarnings() {
  const box = part('warnings');
  const problems = state.ports.problems ?? [];
  const unavailable = state.ports.unavailable;
  const all = [...problems.map((p) => p.message), ...(unavailable ? [unavailable] : [])];
  box.classList.toggle('warnings', all.length > 0);
  swap(box, JSON.stringify(all), () =>
    all.length
      ? [
          el('p', { class: 'kicker' }, plural(all.length, 'warning')),
          all.map((message) =>
            el(
              'div',
              { class: 'warning', testid: 'hub.warning', role: 'alert' },
              el('span', { class: 'mark', 'aria-hidden': 'true' }, '⚠'),
              el('div', {}, el('p', {}, message)),
            ),
          ),
        ]
      : el(
          'p',
          { class: 'calm' },
          "No warnings. No two ranges overlap, and no app's port lies in another project's range.",
        ),
  );
}

function drawHub() {
  const rows = state.ports.rows;
  const span = rows.find((r) => r.kind === 'hub');
  const port = state.hub?.port;
  const mine = span?.listeners?.find((l) => l.port === port) ?? null;
  const model = {
    first: span?.first,
    last: span?.last,
    port,
    program: mine ? (mine.program ?? null) : null,
    named: !!mine,
  };
  swap(part('hub'), JSON.stringify(model), () => [
    el(
      'div',
      { class: 'project-head' },
      el('span', { class: 'pname' }, 'hub'),
      el('span', { class: 'sub' }, "walkdown's own. No project's range may hold these ports."),
      el('span', { class: 'range mono' }, `${model.first} to ${model.last}`),
    ),
    el(
      'table',
      {},
      el(
        'tr',
        {},
        el('td', { class: 'who' }, 'this hub'),
        el('td', { class: 'port' }, String(port)),
        // The page itself was answered on this port, so it is in use whatever
        // the system names; the program is named where it says.
        el(
          'td',
          { class: 'now', testid: 'hub.listening' },
          el(
            'span',
            { class: 'state is-used' },
            el('i'),
            model.program
              ? ['in use by ', code(model.program)]
              : model.named
                ? 'in use by unknown program'
                : 'in use',
          ),
        ),
        el('td', { class: 'detail' }, 'This page'),
      ),
    ),
  ]);
}

/* ------------------------------------------------------------- projects */

/** What one project's card shows, as plain data: drawn only when it changes. */
function projectModel(p) {
  const s = of(p.name);
  const apps = p.apps ?? [];
  const range = p.range ? { first: p.range.first, last: p.range.first + p.range.size - 1 } : null;
  const down = apps.filter((a) => !a.up).map((a) => a.name);
  const startedHere = !!p.status?.startedHere;
  const held = isHeld(s);
  return {
    name: p.name,
    folder: p.folder,
    range,
    head: apps.length ? (down.length ? `${listOf(down)} not answering` : 'up') : null,
    up: !!p.status?.up,
    startedHere,
    since: p.status?.since ?? null,
    apps: apps.map((a) => ({
      name: a.name,
      port: a.port,
      up: a.up,
      own: a.place === null,
      outside:
        a.place === null &&
        range &&
        a.port !== null &&
        (a.port < range.first || a.port > range.last),
    })),
    confirmed: !!p.commands?.confirmed,
    shown: s.shown ?? null,
    was: s.was,
    held: !!held,
    phase: s.phase,
    said: s.said,
    output: s.output,
    failure: s.failure,
    confirmedHere: s.confirmedHere,
  };
}

function drawProjects() {
  const box = part('projects');
  if (!state.projects.length) {
    swap(box, 'none', () =>
      el(
        'section',
        { class: 'card' },
        el(
          'p',
          { class: 'calm' },
          'The hub keeps no project yet. Give one its folder and range with ',
          code('walkdown hub range set --project <label> --first <port>'),
        ),
      ),
    );
    return;
  }
  if (box.dataset.sig === 'none') {
    box.replaceChildren();
    delete box.dataset.sig;
  }
  const names = state.projects.map((p) => p.name);
  for (const child of [...box.children]) {
    if (!names.includes(/** @type {HTMLElement} */ (child).dataset.project ?? '')) child.remove();
  }
  let before = null;
  for (const p of state.projects) {
    let card = [...box.children].find(
      (c) => /** @type {HTMLElement} */ (c).dataset.project === p.name,
    );
    if (!card) {
      card = el('section', { class: 'card', id: p.name, 'aria-label': p.name });
      /** @type {HTMLElement} */ (card).dataset.project = p.name;
    }
    if (before ? before.nextElementSibling !== card : box.firstElementChild !== card) {
      if (before) before.after(card);
      else box.prepend(card);
    }
    before = card;
    const model = projectModel(p);
    swap(/** @type {HTMLElement} */ (card), JSON.stringify(model), () => projectCard(model));
  }
}

function projectCard(m) {
  const out = [];
  out.push(
    el(
      'div',
      { class: 'project-head', testid: 'hub.project' },
      el('span', { class: 'pname' }, m.name),
      m.folder
        ? el('span', { class: 'mono sub folder', title: folderTitle(m.folder) }, folderOf(m.folder))
        : null,
      m.head
        ? el('span', { class: `state ${m.head === 'up' ? 'is-up' : 'is-quiet'}` }, el('i'), m.head)
        : null,
      el(
        'span',
        { class: 'range mono', testid: 'hub.range' },
        m.range ? `${m.range.first} to ${m.range.last}` : 'no range yet',
      ),
    ),
  );

  if (m.apps.length) {
    out.push(
      el(
        'table',
        {},
        head(['App', 'who'], ['Port', 'port'], ['Now', 'now'], ['Detail', '']),
        m.apps.map((a) => {
          const detail = [];
          if (a.own) detail.push(a.outside ? 'Its own port, outside the range' : 'Its own port');
          if (a.up) detail.push(m.startedHere ? 'Started by walkdown' : 'Not started by walkdown');
          return el(
            'tr',
            { testid: 'hub.app' },
            el('td', { class: 'who' }, a.name),
            el('td', { class: 'port' }, a.port === null ? 'none' : String(a.port)),
            el(
              'td',
              { class: 'now' },
              el(
                'span',
                { class: `state ${a.up ? 'is-up' : 'is-quiet'}` },
                el('i'),
                a.up ? 'up' : 'not answering',
              ),
            ),
            el('td', { class: 'detail' }, detail.join('. ')),
          );
        }),
      ),
    );
  } else if (m.range) {
    out.push(
      el(
        'p',
        { class: 'calm' },
        'No apps yet. Give it one with ',
        code(`walkdown hub app add --project ${word(m.name)} --name web --place 0`),
      ),
    );
  } else {
    out.push(
      el(
        'p',
        { class: 'calm' },
        'No range yet. Give it one with ',
        code(`walkdown hub range set --project ${word(m.name)} --first <port>`),
      ),
    );
  }

  out.push(commandsPart(m));
  return out;
}

/** The commands in full, and what may be done with them. */
function commandsPart(m) {
  if (!m.shown) {
    return el(
      'div',
      { class: 'no-command' },
      'No start command on this machine, so there is nothing to confirm or start. Give it one with ',
      code(`walkdown hub command set --project ${word(m.name)} --start "<command>"`),
    );
  }
  const c = m.shown;
  const was = m.was;
  const changed = (key) => !!was && (was[key] ?? null) !== (c[key] ?? null);
  const cell = (key) =>
    el(
      'div',
      { class: 'cmd-cell' },
      c[key] === null
        ? el('span', { class: 'cmd-none' }, key === 'stop' ? 'No stop command' : 'None')
        : key === 'in'
          ? folderCode(c[key], `cmd${changed(key) ? ' is-new' : ''}`)
          : cmdCode(c[key], `cmd${changed(key) ? ' is-new' : ''}`),
      changed(key)
        ? el(
            'span',
            { class: 'was' },
            'was ',
            was[key] === null
              ? key === 'stop'
                ? 'no stop command'
                : 'nothing'
              : key === 'in'
                ? folderCode(was[key])
                : cmdCode(was[key]),
          )
        : null,
    );
  const grid = [
    el(
      'div',
      { class: 'cmd-grid', testid: 'hub.command' },
      el('span', { class: 'cmd-label' }, 'Start'),
      cell('start'),
      el('span', { class: 'cmd-label' }, 'Stop'),
      cell('stop'),
    ),
    el(
      'div',
      { class: 'cmd-grid', testid: 'hub.command-folder' },
      el('span', { class: 'cmd-label' }, 'In'),
      cell('in'),
    ),
  ];
  const key = (what) => `${m.name}:${what}`;
  const said = m.said ? el('p', { class: 'said', role: 'status' }, m.said) : null;

  // Not confirmed: the text, and Confirm for exactly that text.
  if (!m.confirmed) {
    const lead = was
      ? [
          el('b', {}, `${m.name}'s commands changed`),
          ' while this page was open, so nothing is confirmed. The new text is beside what it was. Confirm confirms only the new text.',
        ]
      : [
          el('b', {}, 'Not confirmed.'),
          ' walkdown runs these with your whole account. Read them in full before you confirm.',
        ];
    return el(
      'div',
      { class: 'commands needs-you' },
      el('p', { class: 'cmd-state' }, lead),
      grid,
      el(
        'div',
        { class: 'actions' },
        el(
          'button',
          {
            type: 'button',
            class: 'btn btn-neutral',
            testid: 'hub.confirm',
            key: key('confirm'),
            title: 'Confirms exactly the commands and folder shown above',
            disabled: m.phase === 'confirming' || m.held,
            onclick: () => confirm(m.name),
          },
          m.phase === 'confirming' ? 'Confirming…' : 'Confirm these commands',
        ),
        el(
          'span',
          { class: 'sub' },
          'Confirming starts nothing. A change to either command or the folder asks again.',
        ),
      ),
      was
        ? null
        : el(
            'p',
            { class: 'steady' },
            el(
              'span',
              { class: 'sub' },
              'The text above does not change by itself. If a command changes while this page is open, the page says so and shows the new text beside what it was.',
            ),
          ),
      said,
    );
  }

  const startButton = (again) =>
    el(
      'button',
      {
        type: 'button',
        class: 'btn btn-neutral',
        testid: 'hub.start',
        key: key('start'),
        title: `Runs ${showText(c.start)} in ${showText(c.in)}`,
        onclick: () => start(m.name),
      },
      'Start ',
      cmdCode(c.start),
      again ? ' again' : null,
    );
  const stopButton = () =>
    el(
      'button',
      {
        type: 'button',
        class: 'btn',
        testid: 'hub.stop',
        key: key('stop'),
        title: c.stop
          ? `Runs ${showText(c.stop)} in ${showText(c.in)}`
          : "Ends what walkdown's start ran",
        onclick: () => stop(m.name),
      },
      c.stop ? ['Stop ', cmdCode(c.stop)] : 'Stop',
    );
  /** Stop, where there is something walkdown may stop. */
  const stopPart = () => {
    if (c.stop) return [stopButton()];
    if (m.startedHere) {
      return [
        stopButton(),
        el(
          'span',
          { class: 'sub' },
          `${m.name} has no stop command, so Stop ends what walkdown's start ran.`,
        ),
      ];
    }
    return null;
  };
  const noStop = () =>
    el(
      'p',
      { class: 'cmd-state sub' },
      `${m.name} was not started by walkdown and has no stop command, so walkdown has nothing it may stop. To stop it from here, give it one: `,
      code(`walkdown hub command set --project ${word(m.name)} --stop "<command>"`),
    );
  const lead = was
    ? el(
        'p',
        { class: 'cmd-state' },
        el('b', {}, `${m.name}'s commands changed`),
        ' while this page was open, and the new text is confirmed. It is beside what it was.',
      )
    : m.confirmedHere
      ? el(
          'p',
          { class: 'cmd-state done' },
          el('b', {}, 'Confirmed'),
          ', against exactly these commands and this folder. Nothing was started.',
        )
      : null;

  if (m.phase === 'starting') {
    return el(
      'div',
      { class: 'commands' },
      el(
        'p',
        { class: 'cmd-state', role: 'status' },
        `Starting ${m.name}: `,
        cmdCode(c.start),
        ', in ',
        folderCode(c.in),
        '. Waiting for each app to answer.',
      ),
      grid,
      el(
        'div',
        { class: 'actions' },
        el('button', { type: 'button', class: 'btn btn-neutral', disabled: true }, 'Starting…'),
      ),
    );
  }
  if (m.phase === 'stopping') {
    return el(
      'div',
      { class: 'commands' },
      el(
        'p',
        { class: 'cmd-state', role: 'status' },
        `Stopping ${m.name}`,
        c.stop ? [': ', cmdCode(c.stop), ', in ', folderCode(c.in)] : null,
        '.',
      ),
      grid,
      el(
        'div',
        { class: 'actions' },
        el('button', { type: 'button', class: 'btn', disabled: true }, 'Stopping…'),
      ),
    );
  }
  if (m.phase === 'failed') {
    const f = m.failure ?? {};
    const apps = (f.apps ?? []).map((a) => `${a.name}`);
    const where = (f.apps ?? []).map((a) => a.port).filter((p) => p !== null);
    const first = apps.length
      ? `${listOf(apps)} did not come up${where.length ? ` at ${listOf(where.map(String))}` : ''}. `
      : `${m.name} did not come up. `;
    const how = f.exited
      ? f.exited.signal
        ? ` was ended by ${f.exited.signal}`
        : ` exited (status ${f.exited.code})`
      : ' ended';
    const after =
      typeof f.waitedMs === 'number' ? ` after ${Math.max(1, Math.round(f.waitedMs / 1000))}s` : '';
    return el(
      'div',
      { class: 'commands failed' },
      el(
        'p',
        { class: 'cmd-state', role: 'status' },
        first,
        cmdCode(c.start),
        `${how}${after}.`,
        m.output ? ' The last lines it printed:' : ' It printed nothing.',
      ),
      m.output ? el('pre', { class: 'output', testid: 'hub.start-output' }, m.output) : null,
      grid,
      el(
        'div',
        { class: 'actions' },
        startButton(true),
        el('span', { class: 'sub' }, `Fix the error above, then start ${m.name} again.`),
      ),
      said,
    );
  }
  const running = m.phase === 'still' || (m.startedHere && !m.up && m.apps.length > 0);
  if (running) {
    const down = m.apps.filter((a) => !a.up).map((a) => a.name);
    const since = m.since
      ? Math.max(0, Math.round((Date.now() - Date.parse(m.since)) / 1000))
      : null;
    return el(
      'div',
      { class: 'commands' },
      el(
        'p',
        { class: 'cmd-state', role: 'status' },
        `walkdown's start of ${m.name} is still running`,
        since !== null && since >= 1 ? ` (for ${since}s)` : '',
        down.length
          ? `, and ${listOf(down)} ${down.length === 1 ? 'is' : 'are'} not answering yet.`
          : '.',
        m.output ? ' Its output so far:' : '',
      ),
      m.output ? el('pre', { class: 'output', testid: 'hub.start-output' }, m.output) : null,
      grid,
      el('div', { class: 'actions' }, stopPart()),
      said,
    );
  }
  if (m.up) {
    const stopping = stopPart();
    return el(
      'div',
      { class: 'commands' },
      lead,
      grid,
      stopping ? el('div', { class: 'actions' }, stopping) : noStop(),
      m.output ? el('pre', { class: 'output' }, m.output) : null,
      said,
    );
  }
  return el(
    'div',
    { class: 'commands' },
    lead,
    grid,
    el('div', { class: 'actions' }, startButton(false)),
    said,
  );
}

/* ---------------------------------------------------------------- ports */

/** How many pool ports each range has left to give, as `walkdown hub ports` counts them. */
function freeLine(rows) {
  const ranges = rows.filter((r) => r.kind === 'range');
  const parts = ranges.map((r) => {
    const span = new Set();
    for (let p = r.first; p <= r.last; p++) span.add(p);
    for (const x of rows) {
      if (x.kind === 'app' && x.project === r.project) span.delete(x.port);
      if (x.kind === 'standard') span.delete(x.port);
    }
    const size = span.size;
    for (const x of rows) {
      if (x.kind === 'claim' && x.project === r.project) span.delete(x.port);
      if (x.kind === 'other') span.delete(x.port);
    }
    return `${r.project} ${span.size} of ${size}`;
  });
  return parts.length ? `Free to give out: ${listOf(parts)}.` : null;
}

function drawPool() {
  const rows = state.ports.rows;
  const claims = rows
    .filter((r) => r.kind === 'claim')
    .sort((a, b) => a.port - b.port)
    .map((r) => ({
      project: r.project,
      app: r.app,
      port: r.port,
      state: r.state,
      program: r.program,
      usedBy: r.usedBy,
      holder: r.holder,
    }));
  const free = freeLine(rows);
  swap(part('pool'), JSON.stringify({ claims, free }), () => [
    el('p', { class: 'kicker' }, 'Pool ports held by worktrees'),
    el(
      'p',
      { class: 'sub intro' },
      'The rest of each range, given to worktrees one port per app, and given back when the worktree is gone.',
    ),
    claims.length
      ? el(
          'table',
          {},
          head(['Taken for', 'who'], ['Port', 'port'], ['Now', 'now'], ['Held by', '']),
          claims.map((r) =>
            el(
              'tr',
              {},
              el('td', { class: 'who' }, `${r.project} · ${r.app}`),
              el('td', { class: 'port' }, String(r.port)),
              nowCell(r),
              el(
                'td',
                { class: 'detail' },
                el('span', { class: 'mono', title: folderTitle(r.holder) }, folderOf(r.holder)),
              ),
            ),
          ),
        )
      : el('p', { class: 'calm' }, 'No worktree holds a port from a pool.'),
    free ? el('div', { class: 'foot' }, el('p', {}, free)) : null,
  ]);
}

function drawNobody() {
  const rows = state.ports.rows
    .filter((r) => r.kind === 'other' && r.project)
    .sort((a, b) => a.port - b.port)
    .map((r) => ({
      project: r.project,
      port: r.port,
      state: r.state,
      program: r.program,
      usedBy: r.usedBy,
    }));
  swap(part('nobody'), JSON.stringify(rows), () => [
    el('p', { class: 'kicker' }, 'In use, held by nobody'),
    rows.length
      ? el(
          'table',
          {},
          head(['In the range of', 'who'], ['Port', 'port'], ['Now', 'now'], ['Detail', '']),
          rows.map((r) =>
            el(
              'tr',
              {},
              el('td', { class: 'who' }, r.project),
              el('td', { class: 'port' }, String(r.port)),
              nowCell(r),
              el(
                'td',
                { class: 'detail' },
                'A program is using it, so it is passed over when ports are given out.',
                r.program ? ' Not started by walkdown.' : '',
              ),
            ),
          ),
        )
      : el('p', { class: 'calm' }, 'No port in a range is in use without a worktree holding it.'),
  ]);
}

function drawStandard() {
  const rows = state.ports.rows.filter((r) => r.kind === 'standard');
  const pick = (r) => ({
    port: r.port,
    use: r.use,
    from: r.from,
    state: r.state,
    program: r.program,
    usedBy: r.usedBy,
    declaredBy: r.declaredBy ?? [],
  });
  const shown = rows.filter((r) => r.shown).map(pick);
  const rest = rows.filter((r) => !r.shown).map(pick);
  const count = state.ports.standardRest ?? rest.length;
  const line = (r) => {
    const detail = [];
    if (r.declaredBy.length) {
      detail.push(`Declared as ${listOf(r.declaredBy.map((d) => `${d.project}'s ${d.app}`))}`);
    }
    if (r.from === 'machine') detail.push('Added on this machine');
    return el(
      'tr',
      {},
      el('td', { class: 'who' }, r.use),
      el('td', { class: 'port' }, String(r.port)),
      nowCell(r),
      el('td', { class: 'detail' }, detail.join('. ')),
    );
  };
  swap(part('standard'), JSON.stringify({ shown, rest, count }), () => [
    el('p', { class: 'kicker' }, 'Standard ports'),
    el(
      'p',
      { class: 'sub intro' },
      'Ports common tools use by default. walkdown never gives one out of a pool, and never suggests a range that holds one.',
    ),
    shown.length
      ? el(
          'table',
          {},
          head(['Usually for', 'who'], ['Port', 'port'], ['Now', 'now'], ['Detail', '']),
          shown.map(line),
        )
      : el('p', { class: 'calm' }, 'No standard port is in use, declared or added here.'),
    rest.length
      ? el(
          'details',
          { key: 'standard-rest' },
          el(
            'summary',
            {},
            `${plural(count, 'other standard port')} ${count === 1 ? 'is' : 'are'} free.`,
            el('span', { class: 'open' }, 'Open the full list'),
          ),
          el('table', {}, rest.map(line)),
        )
      : null,
  ]);
}

function drawStray() {
  const n = state.ports.rows.filter((r) => r.kind === 'other' && !r.project).length;
  const p = part('stray');
  p.hidden = n === 0;
  p.textContent = n
    ? `${plural(n, 'other port')} ${n === 1 ? 'is' : 'are'} in use on this machine, outside any range.`
    : '';
}

/** The panel links to a project as #<name>: bring it into view once it is drawn. */
function goToHash() {
  if (!location.hash) return;
  let name;
  try {
    name = decodeURIComponent(location.hash.slice(1));
  } catch {
    return;
  }
  const card = document.getElementById(name);
  if (!card) return;
  card.classList.add('is-target');
  card.scrollIntoView({ block: 'start' });
}

/* -------------------------------------------------------------- running */

let timer = null;
function keepCurrent() {
  clearInterval(timer);
  timer = setInterval(() => {
    if (document.hidden) return drawLive();
    refresh();
  }, EVERY_MS);
}

setInterval(drawLive, 1000);
document.addEventListener('visibilitychange', () => {
  drawLive();
  if (!document.hidden) {
    holdConfirm();
    refresh();
  }
});
window.addEventListener('focus', holdConfirm);
window.addEventListener('hashchange', () => {
  for (const c of document.querySelectorAll('.is-target')) c.classList.remove('is-target');
  goToHash();
});

refresh();
keepCurrent();
// The hold that began as the page loaded ends here: draw Confirm pressable.
setTimeout(() => state.ports && drawProjects(), HOLD_ON_RETURN_MS + 50);
