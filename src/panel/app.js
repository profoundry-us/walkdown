/* walkdown panel — the reviewer's chrome around the app under review.
 *
 * Loaded into walkdown's own page: the browser extension's, or the one
 * `walkdown serve` puts at /. The application lives in a frame inside it,
 * because a frame is a viewport of its own — the app's modals lay out against
 * the sheet rather than over the tool, and the `inert` a native <dialog>
 * imposes stops at the frame's edge. The prototype has no permanent seat; it
 * ghosts over the frame on demand.
 *
 * Until 2026-08-26 there was a second layout, docked into the application's own
 * document by a script tag. It is gone, and so is everything it needed to
 * survive in a page it did not own: the climb into the browser's top layer, the
 * reset for inherited host CSS, the inset-and-restore of somebody else's body.
 *
 * Everything the panel draws still lives in a SHADOW ROOT, because the panel is
 * not the only thing in this document — Tailwind's preflight would restyle the
 * host page's own markup, and the extension's page is not always bare. The few
 * elements that must sit outside it — the shell, the reopen tab, the ghost
 * stage — carry inline styles.
 */

import { MSG } from '../../lib/message-stream.js';
/*
 * The two blocks that used to sit in the middle of this file as generated
 * copies — the shared screen matcher and the conversation model — are
 * imports now. They were copies because a self-contained script cannot
 * import anything and three hand-written near-matches of "which screen is
 * this?" is exactly the drift walkdown exists to catch. Rollup makes the
 * copy unnecessary without making the delivery any less self-contained: it
 * inlines both modules into the one file that ships.
 *
 * embed.js still carries the generated copies. It has no bundler yet, and
 * tools/sync-shared.mjs still keeps it honest.
 */
import { locationOfUrl, matchScreen } from '../../lib/screen-match.js';
import { sitting } from '../../lib/sitting.js';
import { saysSomething } from '../../lib/vocab.js';
import { html, live, nothing, render as put } from '../../vendor/lit.js';
import { appDownTip, appLine, askHub, forgetHub } from './app-start.js';
import { blueprintsPane, serverRow } from './blueprints.js';
import {
  loadSeen,
  markSeen,
  names,
  openThreadView,
  sayOnRule,
  sayVerdict,
} from './conversation.js';
import { DESK_DEFAULTS, DESK_KEY, drawDesk } from './desk.js';
import { closeEvidence, evidenceOpen, openEvidence } from './evidence.js';
import { icon } from './icons.js';
import {
  boardPicker,
  buildModePage,
  closeModeMenus,
  forgetBoard,
  modeFromHistory,
  modeGear,
  modeMenu,
  modeParams,
  modeSwitcher,
  paintModePage,
  readModeAddress,
  wholeWindow,
} from './modes.js';
import { blueprintsOf, projectIdOf, projectModal } from './projects.js';
import {
  checkRefs,
  detailPane,
  evidenceRows,
  historyPane,
  loadCheckSource,
} from './rule-detail.js';
import { legendControl, listPane, searchBox, tierMarks } from './rules-list.js';
import { loadScreensView, SCREENS_VIEW_KEY, screensPane } from './screens.js';
import { provideShell, requestRender } from './shell.js';
import {
  ACTOR_KEY,
  CHOICE,
  cfg,
  D,
  DOWN_H,
  GAP,
  HEAD,
  IDENTITY_KEY,
  identityOverride,
  REINJECTS,
  S,
  STYLESHEET,
  saveIdentity,
  script,
  store,
  TOP,
  W,
} from './state.js';
import { backFromThread, dragFiles, threadCard, threadPane } from './thread-pane.js';

/** Set once the shell is up: the frame's word that a file is in the air over the application (n-0333). */
let fileDragFromFrame = null;

import {
  APP_FRAME_NAME,
  applyTarget,
  appTargets,
  chooseTarget,
  coverIsUp,
  leaveSetup,
  needsSetup,
  placeCover,
  restoreTarget,
  runOf,
  runSetup,
  setupAnswered,
  setupHeard,
  targetNow,
} from './setup.js';
import { threadFilterBar, threadsMatching, threadsPane } from './threads-list.js';
import { toast } from './toast.js';
import { api, esc } from './util.js';
import { frameLoading, hideVeil, placeVeil, screenLabel, veilIsUp } from './veil.js';
import {
  appDownFor,
  CHIP,
  currentScreen,
  declaredAnchors,
  defaultScreen,
  duringSession,
  ghostSource,
  hereLocation,
  isHeadless,
  needsYou,
  offersVersions,
  orderedRows,
  owedRows,
  pageSurface,
  proposedShown,
  ruleScreen,
  screenById,
  screenInHand,
  screenUrl,
  surfaceSides,
  TERMINAL,
  tiedScreens,
  whereIdentityLives,
  whoAmI,
} from './vocab.js';

/*
 * Two layouts, one panel.
 *
 * DOCKED: injected into the application's own document, which is inset by a
 * margin to leave room for the chrome. Cheap, works from a script tag — and
 * bounded by the fact that the application owns the viewport. Anything it
 * positions against that viewport ignores the margin, and a native
 * <dialog showModal()> makes everything outside it inert.
 *
 * walkdown owns the document and the application is a frame inside
 * it. A frame is a viewport of its own, so the app's modals are laid out
 * against the sheet, nothing it draws can paint over the tool, and inert
 * stops at the frame boundary. The extension delivers this one, because
 * putting a page in a frame it refuses is something only an extension can do.
 */
/*
 * The blueprint rides along as a query parameter — and it has to go BEFORE
 * any fragment, or the fragment swallows it: "#invite-batch?bp=..." is one
 * fragment named that, not a query, so the server never sees the blueprint
 * and the screen never sees its own fragment.
 */

// ---- chrome ---------------------------------------------------------------
function buildChrome() {
  D.shell = document.createElement('div');
  // The embed reads this to know the panel is walkdown's own chrome and not a
  // place to drop a pin. A click inside the shadow root retargets to this host
  // element, so marking the shell covers everything the panel draws.
  D.shell.dataset.walkdownChrome = '';
  // One shadow root over the whole viewport now that chrome runs along the top
  // as well as down the side. It is transparent and click-through; only the bar
  // and the panel take pointer events, so the page under it stays live.
  /*
   * A z-index is enough now. The application is framed, so its own
   * <dialog showModal()> and popovers are promoted to the FRAME's top layer
   * and cannot paint over this document. It was not enough while walkdown
   * docked into the application's own page: the shell had to be a manual
   * popover to sit in that page's top layer above the app's modals, and
   * that went with the docked layout (32fadf3, 2026-08-26). The sizes,
   * margins and background are still stated outright below - the
   * transparent full-viewport sheet this has always been.
   */
  D.shell.style.cssText = `position:fixed; inset:0; z-index:2147483000; pointer-events:none;
    width:100%; height:100%; max-width:none; max-height:none; margin:0; border:0; padding:0;
    background:transparent; overflow:visible;`;
  D.sr = D.shell.attachShadow({ mode: 'open' });
  document.body.appendChild(D.shell);

  // A transparent frame over the viewport. It must NOT carry data-theme:
  // daisyUI paints background-color on every [data-theme] element, so a
  // full-viewport carrier would cover the page it is supposed to be framing.
  // The theme goes on the two opaque surfaces instead, which is where the
  // background belongs anyway.
  D.host = document.createElement('div');
  D.host.className = 'h-full w-full text-sm';
  /*
   * The one thing a shadow root does NOT keep out: inheritance. A host page
   * with `* { letter-spacing: 3px }` - or a text-transform, or a word-spacing -
   * sets it on our shell element like any other, and it flows down into every
   * word walkdown draws. Styling `:host` cannot fix it either: for the host
   * element, the document's own rules win. So the reset lives here, on our
   * first element INSIDE the boundary, where the host page has no reach.
   */
  D.host.style.cssText =
    'letter-spacing:normal; word-spacing:normal; text-transform:none; font-variant:normal; font-style:normal; text-indent:0; text-shadow:none; white-space:normal; word-break:normal; text-align:left; direction:ltr; text-decoration:none;';
  D.sr.appendChild(D.host);

  // The two pieces of chrome are built once and filled by render(): the docking
  // transforms live on them, and a rebuild must never throw the panel back on
  // screen after you have put it away.
  // The bar carries no surface of its own — background:transparent overrides
  // the one daisyUI paints on every [data-theme] element — so the drafting
  // grid runs unbroken behind the controls and under the panel beside them.
  D.bar = document.createElement('header');
  D.bar.dataset.testid = 'panel.bar';
  D.bar.dataset.theme = 'blueprint'; // walkdown's own skin — see styles/walkdown.css
  D.bar.style.cssText = `position:absolute; top:0; left:0; right:0; height:${TOP}px;
    pointer-events:auto; transition:transform .2s ease; background:transparent;`;
  D.bar.className = 'flex items-center gap-2 px-3 text-base-content';
  // Above the page Boards and Personas fill, so a list opened from the bar
  // hangs over that page and not under it.
  D.bar.style.zIndex = '4';

  // The panel is a card lying on the same desk as the page, inset by the same
  // margin — two sheets side by side rather than a sheet and a wall.
  D.side = document.createElement('aside');
  D.side.dataset.theme = 'blueprint';
  D.side.style.cssText = `position:absolute; top:${HEAD}px; right:${GAP}px; bottom:${GAP}px;
    width:${W}px; pointer-events:auto; transition:transform .22s ease; border-radius:10px;
    box-shadow:0 1px 2px rgba(0,0,0,.28), 0 12px 32px rgba(0,0,0,.34);`;
  D.side.className =
    'flex flex-col overflow-hidden border border-primary/45 bg-base-100 text-base-content';
  D.host.append(D.bar, D.side);
  buildModePage(TOP);

  /*
   * The desk tuner. A separate element rather than part of the bar's innerHTML
   * for the same reason the fade slider needed `dragging`: the bar is rebuilt
   * wholesale, and rebuilding an input mid-drag kills the drag. This panel is
   * built once and only shown or hidden, so its sliders survive anything.
   */
  D.deskPanel = document.createElement('div');
  D.deskPanel.dataset.testid = 'settings.panel';
  D.deskPanel.dataset.theme = 'blueprint';
  D.deskPanel.className =
    'w-64 rounded-box border border-primary/45 bg-base-100 p-3 text-base-content shadow-xl';
  // Offset past the app's own top-left corner on purpose — flush against it
  // read as though the tuner belonged to the app's layout rather than to the
  // desk it sits on. One GAP beyond the corner on each axis, so it stands off
  // evenly rather than drifting further from one side than the other.
  D.deskPanel.style.cssText = `position:absolute; top:${TOP + GAP}px; left:${GAP * 2}px; display:none; pointer-events:auto;`;
  D.host.appendChild(D.deskPanel);

  /*
   * Who is signing this sitting. Built once and shown, like the tuner, and
   * for the same reason: it holds inputs somebody is typing into.
   *
   * It is asked at the START of a sitting rather than kept in Settings,
   * because it is a claim about this walk rather than a fact about the
   * person - Topher signs eng for himself and product for Sam on one call,
   * and next week signs only his own (panel.walkdown.who-signs-is-declared).
   * Settings kept a copy of this once; nothing ever sent it, so the ticks
   * said product while the ledger said engineering (q-0225).
   */
  D.signPanel = document.createElement('div');
  D.signPanel.dataset.testid = 'walkdown.signing';
  D.signPanel.dataset.theme = 'blueprint';
  // A stated width, because without one the dialog grows to whatever its
  // longest sentence is — which is how it came out nearly as wide as the
  // panel itself. Two columns of content (a role and who signs it) want
  // about this much and no more.
  D.signPanel.className =
    'w-96 rounded-box border border-primary/45 bg-base-100 p-3 text-base-content shadow-xl';
  D.signPanel.style.cssText = `position:absolute; top:${TOP + GAP}px; left:50%; transform:translateX(-50%); display:none; pointer-events:auto; z-index:3;`;
  D.host.appendChild(D.signPanel);

  /*
   * Which screen this page is. It used to be a third tab in the sidebar and it
   * was never at home there: Blueprints and Rules answer "what did we agree to
   * build", and this answers "where am I standing", which is a session control
   * with a current value - the same kind of thing as the surface dial and the
   * viewport, which live in the bar. Moved there it also stops hiding its own
   * answer: the control is labelled with the screen you are on, so reading it
   * no longer costs a tab switch and a trip back.
   *
   * Built once and shown or hidden, like the tuner beside it, and positioned
   * under its own button at open time rather than at a guessed offset - the
   * bar's left side changes width with the project's name.
   */
  D.screenPanel = document.createElement('div');
  D.screenPanel.dataset.testid = 'panel.screens-list';
  D.screenPanel.dataset.theme = 'blueprint';
  D.screenPanel.className =
    'w-72 overflow-hidden rounded-box border border-primary/45 bg-base-100 py-1 text-base-content shadow-xl';
  D.screenPanel.style.cssText = `position:absolute; top:${TOP + GAP}px; left:${GAP * 2}px; display:none; pointer-events:auto; max-height:60vh; overflow-y:auto;`;
  D.host.appendChild(D.screenPanel);

  /*
   * Which project. Over the whole of walkdown's own chrome - the bar and the
   * side panel included - because until it is answered there is nothing
   * behind it worth reading, and because crossing projects from inside one
   * project's board would read as something that board was doing.
   *
   * Above the sign panel's z-index, and it takes pointer events for the whole
   * viewport: the backdrop behind the card is what makes it modal - it
   * swallows the clicks, and blurs what it covers so that is visible.
   */
  D.projectModal = document.createElement('div');
  D.projectModal.style.cssText =
    'position:absolute; inset:0; display:none; pointer-events:auto; z-index:5;';
  D.host.appendChild(D.projectModal);
}

const DESK_DIALS = [
  { k: 'tilt', label: 'Tilt', min: 0, max: 45, unit: '°' },
  { k: 'tip', label: 'Tip', min: 0, max: 60, unit: '°' },
  { k: 'depth', label: 'Depth', min: 400, max: 3000, unit: 'px' },
  { k: 'gap', label: 'Spacing', min: 16, max: 64, unit: 'px' },
  { k: 'ink', label: 'Ink', min: 2, max: 24, unit: '%' },
];

/*
 * "See the full effect" means seeing the app out of the way without it
 * being gone — 10%, not 0, so the ruling is judged against the thing it
 * actually sits behind rather than against nothing. Deliberately not saved:
 * the checkbox is a way of looking, not a preference, and it always starts
 * unchecked because leaving it on would mean a reviewer opening the tuner
 * to a half-invisible application without having asked for that.
 */
function hideApp(on) {
  S.hideAppOn = on;
  const app = D.appFrame;
  // The aside goes with the app rather than staying — it sits on the desk
  // over the page, so leaving it at full strength would still hide most of
  // the ruling behind it. So does the headless cover, which is opaque by
  // design. The bar stays: its buttons have to keep working while you're
  // peeking, and it draws no surface of its own to cover the desk with.
  for (const el of [app, D.side, S.headlessCover]) if (el) el.style.opacity = on ? '0.1' : '';
}

/** A dial's number, click-to-edit: text until clicked, then a real input. */
function editDialValue(dial) {
  const cell = D.deskPanel.querySelector(`#wdp-desk-${dial.k}`);
  if (!cell || cell.querySelector('input')) return;
  const range = D.deskPanel.querySelector(`input[type=range][data-k="${dial.k}"]`);
  cell.innerHTML = `<input type="number" class="input input-xs w-12 px-1 text-right font-mono text-[10.5px]"
    min="${dial.min}" max="${dial.max}" value="${S.desk[dial.k]}">`;
  const inp = cell.querySelector('input');
  inp.focus();
  inp.select();
  const commit = () => {
    const v = Math.min(dial.max, Math.max(dial.min, Number(inp.value) || 0));
    S.desk[dial.k] = v;
    range.value = v;
    store.set(DESK_KEY, { ...S.desk });
    if (S.docked) paintDesk(true);
    cell.textContent = `${v}${dial.unit}`;
  };
  inp.onblur = commit;
  inp.onkeydown = (e) => {
    if (e.key === 'Enter') inp.blur();
    if (e.key === 'Escape') {
      // Cancel the edit rather than the tuner — the outer Escape handler
      // would otherwise close the whole panel from under an open edit.
      e.stopPropagation();
      cell.textContent = `${S.desk[dial.k]}${dial.unit}`;
    }
  };
}

/*
 * The roles somebody could sign in. eng and product are always offered - they
 * are the two the ledger itself knows about - and anything else this
 * blueprint's rules ask for joins them, so a team that names a third role
 * sees it here rather than in a patch to this file.
 */
const knownRoles = () => [
  ...new Set([
    'eng',
    'product',
    ...(S.data?.rows ?? []).flatMap((r) => (r.acceptance ?? []).map((a) => a.role)),
  ]),
];

/** The gear panel is Settings: who you record as, then the desk ruling. */
function openActorSettings() {
  S.deskOpen = true;
  syncDeskPanel();
  D.deskPanel.querySelector('#wdp-set-actor')?.focus();
}

function buildDeskPanel() {
  D.deskPanel.innerHTML = `
    <!-- The username, shown and not editable. It used to be a text box whose
         value rode up on every write, and the server wrote records under
         whatever arrived: a POST recorded a verify under a name it invented,
         and the panel itself offered the same click under a login name nobody
         had typed (n-0142, n-0143). This server has no authentication and
         never will, so a name in a request is asserted and never proved -
         records are written under the machine's own configured identity, and
         this says which one that is and where to change it. -->
    <div class="mb-2 flex items-center gap-2">
      <span class="text-[12px] font-semibold">Record as</span>
      <span data-testid="settings.actor" class="ml-auto w-36 truncate text-right text-[12px] ${
        S.data?.identity?.declared ? 'font-mono' : 'font-mono italic opacity-60'
      }" title="${
        S.data?.identity?.declared
          ? `Records are written under this username, from identity: in ${whereIdentityLives()}`
          : 'This machine has not been told who you are — it is guessing from ' +
            esc(S.data?.identity?.source ?? 'this machine') +
            `. Add identity: to ${whereIdentityLives()} to accept work.`
      }">${esc(S.data?.identity?.username ?? '')}</span>
    </div>
    <div class="mb-2 text-[11px] leading-snug opacity-60" data-testid="settings.actor-source">
      ${
        S.data?.identity?.declared
          ? `Set in <code>${esc(whereIdentityLives())}</code>, where <code>walkdown init</code> wrote it.`
          : `Not written down — this is a guess, and accepting work is refused until <code>identity:</code> names you in <code>${esc(whereIdentityLives())}</code>.`
      }
    </div>
    <!-- The display name. Shown everywhere in the UI, recorded nowhere - so
         someone whose git has no full name loses nothing but the nicety, and
         someone who has one is not silently filed under it. This one stays
         editable from empty precisely BECAUSE it is recorded nowhere: it is
         how you are shown, and the username above is what you are (n-0104,
         status.attribution.username-is-the-record). -->
    <div class="mb-2 flex items-center gap-2">
      <span class="text-[12px] font-semibold">Full name</span>
      <input id="wdp-set-name" data-testid="settings.display-name" class="input input-xs ml-auto w-36" placeholder="optional"
        value="${esc(identityOverride.name ?? S.data?.identity?.name ?? '')}"
        title="How you are shown in the panel. Records still carry the username.">
    </div>
    <!-- The zone times are read in. Records carry UTC; this is the reader's
         clock, said once in the personal config beside the name, and the
         machine's own until it is said (n-0290). Shown, not edited, for the
         same reason the username is: one answer, written where it lives. -->
    <div class="mb-2 flex items-center gap-2">
      <span class="text-[12px] font-semibold">Times in</span>
      <span data-testid="settings.timezone" class="ml-auto w-36 truncate text-right font-mono text-[12px] ${
        S.data?.identity?.timezone_source === 'config' ? '' : 'italic opacity-60'
      }" title="${
        S.data?.identity?.timezone_problem
          ? esc(S.data.identity.timezone_problem)
          : S.data?.identity?.timezone_source === 'config'
            ? `Set as identity.timezone in ${esc(whereIdentityLives())}`
            : `The server's own zone. Set identity.timezone in ${esc(whereIdentityLives())} to read times in yours.`
      }">${esc(S.data?.identity?.timezone ?? '')}</span>
    </div>
    <!-- Which hats you sign in is NOT a setting: it is answered when a
         sitting begins, where it can also be handed to somebody else for one
         walk (panel.walkdown.who-signs-is-declared). This is the same shape
         as the username above it - what your config says, and where to change
         it - because a second editable copy of one answer is how the browser
         came to hold a signing value nothing ever recorded (q-0225). -->
    <div class="mb-2 flex items-center gap-2">
      <span class="text-[12px] font-semibold">Signs as</span>
      <span data-testid="settings.roles" class="ml-auto w-36 truncate text-right font-mono text-[12px]"
        title="Offered when a sitting begins, and changeable there. Set in ${esc(whereIdentityLives())}."
        >${esc((S.data?.identity?.roles ?? []).join(', ') || 'nothing said')}</span>
    </div>
    <p class="mb-1 text-[10.5px] leading-relaxed opacity-40">Records carry the
      username; the full name is only how you are shown. Clear either to go
      back to what git says. A sign-off recorded without a role is read as
      eng.</p>
    <div class="mb-2 mt-3 flex items-center gap-2 border-t border-base-300 pt-2">
      <span class="text-[12px] font-semibold">Desk ruling</span>
      <button class="btn btn-xs btn-ghost ml-auto" id="wdp-desk-reset">Reset</button>
    </div>
    ${DESK_DIALS.map(
      (d) => `
      <label class="mb-1.5 flex items-center gap-2 text-[11.5px]">
        <span class="w-14 shrink-0 opacity-60">${d.label}</span>
        <input type="range" class="range range-xs range-primary" data-testid="settings.dials" data-k="${d.k}"
          min="${d.min}" max="${d.max}" value="${S.desk[d.k]}" aria-label="${d.label}">
        <span class="w-12 shrink-0 cursor-text text-right font-mono text-[10.5px] opacity-60 hover:opacity-100"
          id="wdp-desk-${d.k}" title="Click to type a value">${S.desk[d.k]}${d.unit}</span>
      </label>`,
    ).join('')}
    <label class="mt-1 flex items-center gap-2 text-[11.5px]">
      <input type="checkbox" class="checkbox checkbox-xs" data-testid="settings.hide" id="wdp-desk-hide" ${S.hideAppOn ? 'checked' : ''}>
      <span>Hide app temporarily</span>
    </label>
    <p class="mt-2 text-[10.5px] leading-relaxed opacity-40">Yours alone — how the paper
      lies changes nothing about what gets verified.</p>`;
  D.deskPanel.querySelectorAll('input[type=range]').forEach((inp) => {
    const dial = DESK_DIALS.find((d) => d.k === inp.dataset.k);
    // input repaints live under the drag; change is when the value is kept.
    inp.oninput = () => {
      S.desk[dial.k] = Number(inp.value);
      D.deskPanel.querySelector(`#wdp-desk-${dial.k}`).textContent =
        `${S.desk[dial.k]}${dial.unit}`;
      if (S.docked) paintDesk(true);
    };
    inp.onchange = () => store.set(DESK_KEY, { ...S.desk });
  });
  DESK_DIALS.forEach((d) => {
    D.deskPanel.querySelector(`#wdp-desk-${d.k}`).onclick = () => editDialValue(d);
  });
  D.deskPanel.querySelector('#wdp-desk-reset').onclick = () => {
    S.desk = { ...DESK_DEFAULTS };
    store.set(DESK_KEY, { ...S.desk });
    buildDeskPanel();
    if (S.docked) paintDesk(true);
  };
  D.deskPanel.querySelector('#wdp-desk-hide').onchange = (e) => hideApp(e.target.checked);
  /*
   * No handler for the username: it is not a field any more. It was one, and
   * an emptied box was an answer meaning "nobody" - which was a real piece of
   * design for a value the browser owned. The browser does not own it. The
   * server writes every record under its own configured identity and ignores
   * what a request says, so a box here could only ever have lied about what
   * would be recorded (n-0142, n-0143).
   */
  const nam = D.deskPanel.querySelector('#wdp-set-name');
  nam.onchange = () => {
    // Emptied here means "show me by my username" - the honest answer for
    // someone who does not want a full name on screen.
    identityOverride.name = nam.value.trim();
    saveIdentity();
    render(); // nothing recorded moves: this name is only ever shown
  };
}

function syncDeskPanel() {
  if (S.deskOpen) buildDeskPanel();
  else hideApp(false); // closing the tuner ends the peek, not just hides the checkbox
  D.deskPanel.style.display = S.deskOpen ? '' : 'none';
}

const closeDeskPanel = () => {
  S.deskOpen = false;
  syncDeskPanel();
};

/*
 * The screen picker's contents are the list the Screens tab used to draw,
 * unchanged - the same radio rows, the same "Detect from the page" reset at
 * the top. It is placed under its own button because the bar's left side is
 * as wide as the project's name, and clamped to the stage so a long
 * storyboard cannot run the list off the right edge.
 *
 * Called on every repaint of the bar as well as on opening, because the list
 * is an answer and not a snapshot: in Detect mode both the button's label and
 * the row the list marks are reporting which screen the page IS, and a page
 * that moves under an open list has to move the list with it (n-0107).
 */
function syncScreenPanel() {
  if (S.screensOpen) {
    // Rebuilt in place, so a long storyboard keeps its scroll: this now runs
    // on every repaint, and a list that jumped back to the top whenever the
    // panel drew would be worse than one that lagged.
    const wasAt = D.screenPanel.scrollTop;
    // The board is three cards wide (280px each, plus their frames and the
    // gutters); the list is a column. Sized before it is placed, so the
    // clamp below measures the shape it will have.
    D.screenPanel.classList.toggle('w-72', S.screensView !== 'board');
    D.screenPanel.classList.toggle('w-[930px]', S.screensView === 'board');
    put(screensPane(), D.screenPanel);
    D.screenPanel.scrollTop = wasAt;
    const btn = D.bar.querySelector('#wdp-screen-btn');
    if (btn) {
      const at = btn.getBoundingClientRect();
      const wide = D.screenPanel.offsetWidth || 288;
      D.screenPanel.style.left = `${Math.max(GAP * 2, Math.min(at.left, innerWidth - wide - GAP * 2))}px`;
    }
  }
  D.screenPanel.style.display = S.screensOpen ? '' : 'none';
}

export const closeScreenPanel = () => {
  S.screensOpen = false;
  syncScreenPanel();
};

/*
 * The two popovers the bar opens — the screen picker and the desk tuner —
 * dismiss on the same gesture, so they dismiss through the same function.
 * `path` is the event's composedPath rather than e.target, because e.target
 * of an event crossing into a shadow root is retargeted to the shadow's host
 * and would see every click in the panel as "the panel", popover included.
 * Each popover's own button is excluded on purpose: its onclick already
 * toggles the flag, and closing here first would just have that reopen it a
 * moment later.
 *
 * A click on the page under review arrives with no path at all — a
 * pointerdown inside the frame never reaches this document, so the embed
 * posts `walkdown:page-click` instead (see the message handler). Nothing in
 * this document is on that path, which is exactly right: a click in the
 * application is outside both popovers.
 */
function dismissPopovers(path = []) {
  if (S.screensOpen) {
    const btn = D.bar.querySelector('#wdp-screen-btn');
    const mine = path.includes(D.screenPanel) || (btn && path.includes(btn));
    if (!mine) closeScreenPanel();
  }
  if (S.deskOpen) {
    const gear = D.bar.querySelector('#wdp-desk-btn');
    const mine = path.includes(D.deskPanel) || (gear && path.includes(gear));
    if (!mine) closeDeskPanel();
  }
}

/*
 * The stylesheet, split in two on purpose:
 *
 *   – the whole thing goes into the shadow root, where it styles us alone;
 *   – its @property rules are ALSO copied into the host document, because
 *     the CSS Properties API only registers @property at document level.
 *     Unregistered, Tailwind's --tw-border-style and friends have no initial
 *     value and borders, transforms and rings silently stop working. The
 *     copy declares custom-property types and paints nothing, so it is the
 *     one thing we add to the host page.
 */
function loadStylesheet() {
  fetch(STYLESHEET)
    .then((r) => r.text())
    .then((css) => {
      const sheet = document.createElement('style');
      // The conversation's own rules ride with the stylesheet: one shared
      // block, so a thread looks the same in the panel and in the embed.
      sheet.textContent = css + MSG.css;
      D.sr.insertBefore(sheet, D.host);
      // The desk was painted from fallbacks before the theme existed; now that
      // the tokens resolve, paint it in walkdown's actual colours.
      if (S.docked) paintDesk(true);
      const props = css.match(/@property\s+--[\w-]+\s*\{[^}]*\}/g);
      if (props) {
        const doc = document.createElement('style');
        doc.setAttribute('data-walkdown-property-registrations', '');
        doc.textContent = props.join('');
        document.head.appendChild(doc);
      }
    })
    .catch(() => {
      /* unstyled beats absent; the panel still works */
    });
}

/*
 * The two controls that survive the chrome being put away: the pull tab
 * that brings it back, and the prototype/app cross beside it.
 */
function buildPutAwayControls() {
  D.tab = document.createElement('button');
  D.tab.dataset.walkdownChrome = '';
  D.tab.textContent = 'WALKDOWN';
  D.tab.style.cssText = `position:fixed; right:0; top:50%; z-index:2147483000; transform:translateY(-50%);
    background:#16181d; color:#fff; border:0; border-radius:8px 0 0 8px; padding:11px 7px; cursor:pointer;
    font:600 11px/1 -apple-system, sans-serif; writing-mode:vertical-rl; letter-spacing:.08em; display:none;`;
  D.tab.onclick = () => setDocked(true);
  document.body.appendChild(D.tab);

  /*
   * Beside the tab, a way to cross between the design and what shipped without
   * opening anything (n-0072). Comparing the two is the most frequent gesture
   * there is, and with the panel put away it otherwise costs re-opening the
   * whole thing to reach the fade control - the cheapest comparison behind the
   * most expensive move. It says the surface it will take you TO, because a
   * control that names where you already are gives you nothing to act on.
   */
  D.swap = document.createElement('button');
  D.swap.dataset.walkdownChrome = '';
  D.swap.dataset.testid = 'panel.tab-swap';
  D.swap.style.cssText = `position:fixed; right:0; top:50%; z-index:2147483000;
    background:#2b303a; color:#fff; border:0; border-radius:8px 0 0 8px; padding:9px 7px; cursor:pointer;
    font:600 10px/1 -apple-system, sans-serif; writing-mode:vertical-rl; letter-spacing:.08em; display:none;`;
  D.swap.onclick = () => {
    const share = S.protoShare ?? (pageSurface() === 'prototype' ? 1 : 0);
    setFade(share === 1 ? 0 : 1);
    paintTabs();
  };
  document.body.appendChild(D.swap);
}

/*
 * The put-away controls, kept in step: the swap only appears when there is a
 * design on file to cross to, and it is stacked clear of the tab rather than
 * centred on top of it.
 */
function paintTabs() {
  // Called from setDocked, which runs at boot before any blueprint is in
  // hand. Nothing here is worth an exception on the way up.
  if (!S.data) {
    D.swap.style.display = 'none';
    return;
  }
  if (!S.docked) {
    const tabH = D.tab.getBoundingClientRect().height || 96;
    D.tab.style.transform = `translateY(calc(-50% - ${Math.round(tabH / 2) + 4}px))`;
    const sides = surfaceSides(screenInHand());
    const canGhost = Boolean(ghostSource(screenInHand())) && Boolean(sides.design && sides.build);
    D.swap.style.display = canGhost ? 'block' : 'none';
    const share = S.protoShare ?? (pageSurface() === 'prototype' ? 1 : 0);
    // Named for the side it takes you to, as the bar's buttons are.
    const goingTo = (share === 1 ? sides.build?.label : sides.design?.label) ?? '';
    D.swap.textContent = goingTo.toUpperCase();
    D.swap.title = `Show the ${goingTo.toLowerCase()} instead`;
    const swapH = D.swap.getBoundingClientRect().height || 80;
    D.swap.style.transform = `translateY(calc(-50% + ${Math.round(swapH / 2) + 4}px))`;
  } else {
    D.tab.style.transform = 'translateY(-50%)';
    D.swap.style.display = 'none';
  }
}

/*
 * Framed: the application is a frame of ours, laid on the desk exactly where
 * the docked layout lays the host page. Everything downstream — the ghost's
 * geometry, the fade, the pin plumbing — measures the same rectangle either
 * way, so only this differs.
 */
function buildAppFrame() {
  D.appFrame = document.createElement('iframe');
  D.appFrame.dataset.testid = 'panel.app-frame';
  D.appFrame.setAttribute('title', 'the application under review');
  // Named from the start, so a setup step's form can be posted into it
  // (ADR 0017 §1): a name given after the frame has loaded is not found, and
  // the form opens a tab of its own.
  D.appFrame.name = APP_FRAME_NAME;
  // Whatever the frame lands on - our navigation or the app's own - the wait
  // is over. Errors never fire load, and a frame that never arrives is still
  // loading, which is what the veil should keep saying.
  D.appFrame.addEventListener('load', hideVeil);
  document.body.appendChild(D.appFrame);
  // At the server root there is nothing to frame yet; a null src would be
  // asked for as the address "null", which the server would 404.
  if (S.frameUrl) loadFrame(S.frameUrl);
}

/*
 * The desk starts under the bar, and under the strip that says the app is
 * not answering while it is not: the strip pushes the page down rather than
 * lying over its top, the lesson of the proposal banner (2026-10-10).
 */
const stageTop = () => HEAD + (stripShown() ? stripHeight() : 0);

/*
 * The line is one row, or more where the hub offers to start the app: the
 * command wraps rather than being cut short, and a failed start shows its
 * output under it (ADR 0019 §5). The page goes down by whatever it takes.
 */
const stripHeight = () =>
  Math.max(DOWN_H, Math.ceil(D.appDownStrip?.getBoundingClientRect().height ?? 0) + 6);

/*
 * The strip is about the screen in hand: a screen whose app answers says
 * nothing about another origin that does not, and put away there is no bar
 * for it to hang off (edges the judge found, 2026-10-10).
 */
const stripShown = () => Boolean(S.docked && S.data && appDownFor(screenInHand()));

/*
 * Whether anything answers at an address. An opaque answer is an answer: a
 * cross-origin page cannot be read, only reached. A slow one counts as
 * answering, because slow is the app's business and the veil says so; only
 * a refusal is "not answering".
 */
async function answers(url) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 2500);
  try {
    await fetch(url, { mode: 'no-cors', cache: 'no-store', signal: ctl.signal });
    return true;
  } catch (e) {
    return e?.name === 'AbortError';
  } finally {
    clearTimeout(timer);
  }
}

/** An address walkdown does not serve itself: the application's. */
const isAppAddress = (url) => {
  const o = originOf(url);
  return Boolean(o) && o !== originOf(S.SERVER) && o !== location.origin;
};

/*
 * Every trip the frame takes goes through here. An application address is
 * asked first, so a stopped dev server never puts the browser's "refused to
 * connect" page in the frame where the design should be
 * (panel.dock.app-not-answering, issue #22).
 */
async function loadFrame(url) {
  if (!D.appFrame) return;
  if (isAppAddress(url) && !(await answers(url))) {
    if (S.frameUrl !== url) return; // moved on while asking
    D.appFrame.src = 'about:blank';
    return appWentDown(originOf(url));
  }
  if (S.frameUrl !== url) return;
  if (S.appDown && originOf(url) === S.appDown) appCameBack({ reload: false });
  D.appFrame.src = url;
}

let downPoll = null;
function appWentDown(origin) {
  const was = S.appDown;
  S.appDown = origin;
  hideVeil();
  placeAppFrame(S.docked);
  placeGhost(S.docked);
  render();
  if (was === origin && downPoll) return;
  clearInterval(downPoll);
  downPoll = setInterval(async () => {
    if (S.appDown && (await answers(`${S.appDown}/`))) appCameBack({ reload: true });
    // Still down: ask the hub again, so a command confirmed on its page offers
    // Start here without a reload (panel.apps.unconfirmed-sends-to-the-hub).
    else if (S.appDown) askHub(S.appDown);
  }, 3000);
  askHub(origin);
}

/** A start reported the app up: look now, rather than at the next check. */
async function startedUp() {
  const origin = S.appDown;
  if (origin && (await answers(`${origin}/`)) && S.appDown === origin)
    appCameBack({ reload: true });
}

/*
 * The app answering again brings the App side back without a reload of
 * walkdown: the frame loads the page it was meant to hold, and the design
 * stays in front until the person chooses the App side.
 */
function appCameBack({ reload }) {
  clearInterval(downPoll);
  downPoll = null;
  const origin = S.appDown;
  S.appDown = null;
  forgetHub();
  placeAppFrame(S.docked);
  placeGhost(S.docked);
  if (reload && S.frameUrl && originOf(S.frameUrl) === origin) D.appFrame.src = S.frameUrl;
  render();
}

/** Watches the line's height while it is up. */
let stripWatch = null;

/** The line under the bar, there exactly while the app does not answer. */
function syncAppDownStrip() {
  const show = stripShown();
  const was = Boolean(D.appDownStrip);
  if (!show) {
    stripWatch?.disconnect();
    stripWatch = null;
    D.appDownStrip?.remove();
    D.appDownStrip = null;
    if (was) {
      placeAppFrame(S.docked);
      placeGhost(S.docked);
    }
    return;
  }
  if (!was) {
    queueMicrotask(() => {
      placeAppFrame(S.docked);
      placeGhost(S.docked);
    });
  }
  if (!D.appDownStrip) {
    D.appDownStrip = document.createElement('div');
    D.appDownStrip.dataset.theme = 'blueprint';
    D.appDownStrip.className =
      'flex flex-col items-center justify-center bg-transparent pointer-events-auto';
    D.host.appendChild(D.appDownStrip);
    // A line that grows or shrinks (a command wrapping, a start's output)
    // moves the page under it, never over it.
    stripWatch = new ResizeObserver(() => {
      if (!D.appDownStrip) return;
      placeAppFrame(S.docked);
      placeGhost(S.docked);
    });
    stripWatch.observe(D.appDownStrip);
  }
  D.appDownStrip.style.cssText = `position:absolute; top:${HEAD}px; left:${GAP}px;
    right:${W + GAP * 2}px; min-height:${DOWN_H - 6}px; padding-bottom:2px;`;
  // The accepted line, word for word, unless this machine's hub knows how to
  // start the app (src/panel/app-start.js).
  put(appLine(S.appDown, startedUp), D.appDownStrip);
}

/** The desk space the frame may occupy, and the scale a preset needs. */
function frameSpace() {
  /*
   * Put away, the panel occupies nothing and the stage is the whole window.
   * Measuring as though it were still there left the design floating in a
   * box the size of the old stage, with the app showing along the edges it
   * no longer covered - which is the thing the swap beside the tab exists to
   * make easy (n-0072).
   */
  const availW = S.docked ? innerWidth - (W + GAP * 3) : innerWidth;
  const availH = S.docked ? innerHeight - (stageTop() + GAP) : innerHeight;
  const scale = S.viewportW ? Math.min(1, availW / S.viewportW) : 1;
  return { availW, availH, scale };
}

/*
 * The ghost lies exactly where the app frame lies - it is the same sheet,
 * showing the other surface - so it is placed by the same rules and at the
 * same moments. Only the frame used to be, which is how the design ended up
 * inset over a full-bleed app.
 */
function placeGhost(on) {
  if (!S.ghost) return;
  Object.assign(
    S.ghost.style,
    on
      ? {
          top: `${stageTop()}px`,
          left: `${GAP}px`,
          right: `${W + GAP * 2}px`,
          bottom: `${GAP}px`,
          borderRadius: '10px',
        }
      : { top: '0px', left: '0px', right: '0px', bottom: '0px', borderRadius: '0px' },
  );
  sizeGhost();
}

function placeAppFrame(on) {
  if (!D.appFrame) return;
  /*
   * Bare at the root: nothing framed and nothing picked, so there is no sheet
   * to draw - the desk ruling alone under the modal. Once a project is picked
   * the sheet appears, empty, because choosing between that project's
   * blueprints happens on the panel beside a frame with nothing in it yet.
   */
  if (bareRoot()) {
    D.appFrame.style.cssText = 'display:none';
    return;
  }
  // The veil is pinned to the frame's box, so it follows every move of it.
  if (veilIsUp()) requestAnimationFrame(placeVeil);
  if (coverIsUp()) requestAnimationFrame(placeCover);
  const { availW, availH, scale } = frameSpace();
  // An iframe is a replaced element: four insets alone leave it at its
  // intrinsic 300x150, so the size has to be said outright. A viewport
  // preset sizes the frame like a real device: the app lays out at that
  // width, and a viewport wider than the space scales down WHOLE - a
  // desktop layout seen as a desktop layout, never reflowed to a column.
  D.appFrame.style.cssText = on
    ? S.viewportW
      ? `position:fixed; top:${stageTop()}px;
         left:${GAP + Math.max(0, (availW - S.viewportW * scale) / 2)}px;
         width:${S.viewportW}px; height:${availH / scale}px;
         transform:scale(${scale}); transform-origin:top left;
         border:0; border-radius:${10 / scale}px; background:#fff;
         box-shadow:0 1px 2px rgba(0,0,0,.28), 0 12px 32px rgba(0,0,0,.34);
         transition:width .22s ease, height .22s ease, top .22s ease, left .22s ease;`
      : `position:fixed; top:${stageTop()}px; left:${GAP}px;
         width:calc(100vw - ${W + GAP * 3}px); height:calc(100vh - ${stageTop() + GAP}px);
         border:0; border-radius:10px; background:#fff; transform:none;
         box-shadow:0 1px 2px rgba(0,0,0,.28), 0 12px 32px rgba(0,0,0,.34);
         transition:width .22s ease, height .22s ease, top .22s ease, left .22s ease;`
    : `position:fixed; top:0; left:0; width:100vw; height:100vh;
       border:0; border-radius:0; background:#fff;
       transition:width .22s ease, height .22s ease, top .22s ease, left .22s ease;`;
}

/** The little pill naming the preset and, when the frame is scaled, by how much. */
let zoomBadge = null;
function syncZoomBadge() {
  const show = S.docked && S.viewportW;
  if (!show) {
    zoomBadge?.remove();
    zoomBadge = null;
    return;
  }
  if (!zoomBadge) {
    zoomBadge = document.createElement('div');
    zoomBadge.dataset.testid = 'panel.zoom';
    document.body.appendChild(zoomBadge);
  }
  const { scale } = frameSpace();
  zoomBadge.textContent =
    scale < 1 ? `${S.viewportW}px · fit ${Math.round(scale * 100)}%` : `${S.viewportW}px`;
  zoomBadge.style.cssText = `position:fixed; right:${W + GAP * 2 + 10}px; bottom:${GAP + 10}px;
    z-index:2147482001; padding:4px 9px; border-radius:99px;
    font:600 10.5px/1 -apple-system, system-ui, sans-serif;
    background:rgba(20,25,40,.75); color:#fff; pointer-events:none;`;
}

/** Size the frame like a real device; the ghost always follows. */
function setViewport(w) {
  S.viewportW = w;
  S.ghostWidth = w;
  if (S.docked) paintDesk(true);
  syncZoomBadge();
  /*
   * The ghost renders at the same viewport or the comparison lies. A preset
   * changes how the page lays out, not just how big its box is, so this is
   * one of the few things that genuinely reloads it - and the dial has to be
   * put back where it was, by its own value. Restoring from the ghost's
   * opacity instead reads the wrong number: on a page standing on the
   * prototype, full opacity means the dial is at the APP end, so handing
   * that back as the share tore the rebuilt ghost straight down again.
   */
  if (S.ghost) {
    const share = S.protoShare ?? (pageSurface() === 'prototype' ? 0 : 1);
    setGhost(false);
    setFade(share);
  }
  /*
   * Say the peek again, because this function just wiped it.
   *
   * Placement writes style.cssText wholesale - it has to, for the transition -
   * and that drops the inline opacity the peek set. paintDesk already knew
   * this and re-asserted afterwards, so dragging a dial kept the peek; every
   * OTHER route through here did not, so using any control in the bar put the
   * app back to full strength while the checkbox stayed ticked. The control
   * that means "a way of looking" was left lying about what you were looking
   * at (found by an agent walkdown, 2026-08-28).
   *
   * Re-asserting here rather than at each caller because the wipe happens
   * here: a new caller should not have to know it owes the peek a repair.
   */
  if (S.hideAppOn) hideApp(true);
  renderBar();
}

/*
 * Our own document: there is no host page to inset or to put back, only a
 * desk to paint and a frame to place on it. Until 2026-08-26 this function
 * had a second half that inset the host page and restored it on the way
 * out; the docked-into-the-application layout it served is gone, and with
 * it the only caller that could ever reach that code.
 */
function paintDesk(on) {
  const root = document.documentElement,
    page = document.body;
  const cs = getComputedStyle(D.side);
  const token = (n, fallback) => cs.getPropertyValue(n).trim() || fallback;
  const ink = token('--color-base-content', '#dbe7f3');
  root.style.background = token('--color-base-200', '#12283f');
  drawDesk(on, ink);
  // Whatever the page painted on <body> to avoid a white flash would sit
  // on top of the desk, so it stands down now that the desk is real.
  page.style.background = 'transparent';
  placeAppFrame(on);
  placeGhost(on);
  // placeAppFrame replaces the frame's whole style attribute wholesale (it
  // needs to, for the transition), which silently drops any opacity the
  // peek checkbox had set — and every dial edit repaints the desk, so a
  // peek that survived one repaint would be undone by the very next drag.
  // Re-asserting is cheap and idempotent, unlike trying to make the two
  // writers share one attribute.
  if (S.hideAppOn) hideApp(true);
  syncHeadlessCover();
}

/** Server address and blueprint choice, wired the same wherever they appear. */
/*
 * Offered rather than decided: a sitting is somebody's work in progress, and
 * a picker that silently discarded it - or silently carried it - would be
 * making that call for them.
 */
function askAboutSitting(nextBp) {
  const name = S.blueprints.find((p) => p.key === nextBp)?.name ?? nextBp;
  toast(
    `A walkdown is running on <b>${esc(S.data.blueprint)}</b>, with <b>${
      Object.keys(S.session.verdicts).length
    } judged</b>. It cannot come with you to ${esc(name)}.` +
      ` <button class="link" data-sitting="keep">Keep it as a draft</button>` +
      ` · <button class="link" data-sitting="discard">Discard it</button>`,
    {
      sticky: true,
      tone: 'warning',
      on: {
        keep: () => crossTo(nextBp), // the draft is already on disk
        discard: async () => {
          await discardSitting();
          crossTo(nextBp);
        },
      },
    },
  );
}

/** End the sitting and take nothing with it. */
async function discardSitting() {
  S.session = null;
  dropLoadsInFlight();
  saveSession();
  await fetch(api('/api/draft'), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ discard: true }),
  }).catch(() => {});
}

/*
 * The address says what you are looking at: `?bp=` the blueprint, `?rule=`
 * or `?thread=` the thing open on it, `#` the page in the frame. Written
 * whenever any of them settles, so a reload of this tab comes back to the
 * same board, the same view and the same page instead of the chooser and the
 * page you started on - and nothing else is written anywhere. ADR 0001 §9
 * still holds: the browser stores no choice. A fresh open (the extension's
 * button, walkdown's bare root) carries no `?bp=` and asks.
 *
 * The view is written on every render, not only when it is opened: a
 * `?rule=` that arrived by link stayed in the address after "All rules",
 * so a reload went back to the rule you had just left (Topher, 2026-09-18).
 * Back to the list clears it; a thread names the thread, not the rule it
 * sits on, because the thread is what you are reading.
 *
 * Only on walkdown's OWN page - framed, or at the server's root. Docked
 * inside somebody's application the address is theirs, and the tab already
 * stands where the application put it.
 */
function sayAddress() {
  /*
   * Walkdown's own page is a fact about the delivery, not about whether a
   * page is framed yet: judged by atServerRoot(), which is "no frame AND at
   * the root", the very first trip from the root set the frame and every
   * write after it returned here - so the address a reload came back to
   * never carried the page (Topher, 2026-09-18).
   */
  if (!cfg.frame?.url && originOf(S.SERVER) !== location.origin) return;
  try {
    const url = new URL(location.href);
    if (S.BP) url.searchParams.set('bp', S.BP);
    else url.searchParams.delete('bp');
    const rule = S.view === 'detail' && S.selected?.rule;
    const thread = S.view === 'thread' && S.openThread;
    if (rule) url.searchParams.set('rule', rule);
    else url.searchParams.delete('rule');
    if (thread) url.searchParams.set('thread', thread);
    else url.searchParams.delete('thread');
    if (S.designVersion === 'accepted') url.searchParams.set('design', 'accepted');
    else url.searchParams.delete('design');
    // Which mode, and on Boards which board (panel.modes.address-names-the-mode).
    if (S.phase === 'ready') modeParams(url);
    if (S.frameUrl) url.hash = encodeURIComponent(S.frameUrl);
    if (url.href !== location.href) history.replaceState(history.state, '', url.href);
  } catch {
    /* an address that cannot be written is left as it was */
  }
}

function crossTo(nextBp) {
  S.session = null; // left behind, on disk, waiting to be resumed
  S.BP = nextBp;
  /*
   * A blueprint picked here is the one this panel now records against. Kept
   * at the old one, the next reload read the pick as the server swapping
   * blueprints underneath it, dropped the sitting just begun and said so in
   * an error (Topher, 2026-10-10, filing a refinement after crossing to cli).
   */
  S.openedBlueprint = null;
  forgetBoard();
  sayAddress();
  // The blueprint carries its project with it: picking one from another
  // project's list is how you cross, and the bar must say where you landed.
  S.project = projectIdOf(S.blueprints.find((pr) => pr.key === nextBp)) ?? S.project;
  // Nothing is written down. A pick was remembered per site once, which is
  // the second kind of memory ADR 0001 §9 deleted rather than migrated.
  S.listTab = 'rules';
  S.view = 'list';
  selectRow(null);
  S.phase = 'loading';
  S.jumpOnLoad = true;
  start();
}

/*
 * Pin mode has one owner. Docked, that is the embed sharing this document.
 * Framed, there is no embed here — it is inside the frames — so the panel
 * owns the flag and tells them, which is the arrangement the viewer had.
 */
let framedPinMode = false;
/*
 * Pin mode has one owner and it is this panel: the embed lives in the framed
 * document and is told, never asked. (Docked, the embed shared our document
 * and owned it instead - that is gone with the layout.)
 */
const PIN = {
  isOn: () => framedPinMode,
  set(on) {
    framedPinMode = on;
    pushContexts();
    paintGhostReach();
    renderBar();
  },
  watch() {
    /* the panel is the owner; there is nobody to hear from */
  },
};

function setDocked(on) {
  S.docked = on;
  D.bar.style.transform = on ? 'none' : `translateY(-${TOP}px)`;
  D.side.style.transform = on ? 'none' : `translateX(calc(100% + ${GAP}px))`;
  D.tab.style.display = on ? 'none' : 'block';
  // Nothing the bar opens outlives the bar: put away, neither the tuner nor
  // the screen picker has anything left to hang off.
  if (!on) {
    S.deskOpen = false;
    syncDeskPanel();
    closeScreenPanel();
  }
  paintDesk(on);
  // The not-answering strip hangs off the bar, so it goes where the bar goes.
  syncAppDownStrip();
  // How much of the right edge the panel is occupying. The embed's badge
  // reads this so it comes to rest beside the panel instead of under it.
  // Docked, the embed's badge reads this so it comes to rest beside the panel
  // rather than under it. Framed, the embed is in another document and the
  // panel is not over it at all.
  /*
   * The surface you were looking at survives being put away, because the
   * swap beside the tab is there to change it. Tearing the ghost down here
   * used to mean the panel decided for you the moment you got it out of the
   * way, and put a page load between you and getting back.
   */
  paintTabs();
}

/*
 * Screen identity, shared verbatim with the embed and the server so a pin
 * cannot land on one screen here and a different one there.
 */
/**
 * Which of the two surfaces this page already is. Without it the control is
 * asymmetric: on a prototype page, "show me the prototype" would ghost the
 * prototype over itself and do nothing visible.
 */
/*
 * Where the surface under review is. Docked that is this document's own URL;
 * framed it is the frame's, which we cannot read across origins — the copy
 * of walkdown inside it says so instead, as it loads and whenever it moves.
 */
/*
 * The URL can change without the page reloading, and a modal or a drawer or
 * an SPA route is its own screen (docs/06 §2) — so the panel has to notice.
 *
 * Two of the three ways it changes announce themselves: hashchange and
 * popstate. history.pushState announces nothing, and the extension runs in an
 * isolated world where patching the page's own History object is not
 * possible — its History is not ours. So the events keep the ordinary cases
 * instant, and a slow poll catches the rest rather than pretending pushState
 * is covered.
 */
/*
 * Both overrides answered a question about the page you were on — "this page
 * is that screen", "show me that screen's art". Carrying them across a
 * navigation would have the panel describing somewhere you have left.
 */
/*
 * Which target the App pane shows (ADR 0017 §5), set against the App button
 * it qualifies. Only where the blueprint declares more than one target with
 * a base URL: with one there is nothing to choose, and every other
 * blueprint's bar is as it was.
 */
function targetPicker() {
  const targets = appTargets();
  if (targets.length < 2) return nothing;
  const now = targetNow();
  return html`<span class="relative" data-testid="panel.target">
    <button class="btn btn-xs btn-ghost gap-1 font-normal ${S.targetsOpen ? 'btn-active' : ''}"
      aria-expanded=${String(Boolean(S.targetsOpen))} title="Which target the App pane shows"
      @click=${() => {
        S.targetsOpen = !S.targetsOpen;
        renderBar();
      }}>${now}${icon('caret-down', 'size-3')}</button>
    ${
      S.targetsOpen
        ? html`<div class="target-pop" role="listbox" aria-label="Which target the App pane shows">
            ${targets.map(
              (t) => html`<button class="row" role="option" data-target="${t.name}"
                aria-selected=${String(t.name === now)} @click=${() => pickTarget(t.name)}>
                <span class="tick">${t.name === now ? '✓' : ''}</span>
                <span><div class="name">${t.name}</div><div class="url">${t.base}</div></span></button>`,
            )}
            <div class="foot">Choosing a target runs this screen's setup there, then opens it. The choice is yours alone and stays after a reload.</div>
          </div>`
        : nothing
    }
  </span>`;
}

/* Point the App pane at a target: the screen in hand is set up there, then opened. */
function pickTarget(name) {
  S.targetsOpen = false;
  const screen = screenInHand();
  if (name !== targetNow()) {
    chooseTarget(name);
    // Wherever the frame was, it was the other target's.
    if (screen && goTo(screenById(screen.id), 'app', S.pickedScreen)) return;
  }
  render();
}

/**
 * Run a screen's setup again from its first step, as the rule's own control
 * asks (screens.setup.runs-before-the-screen).
 */
export function setUpAgain(screenId) {
  const screen = screenById(screenId);
  if (screen) goTo(screen, 'app', S.pickedScreen, { again: true });
}

/*
 * Two states of one page, and nothing to say which this is: the picker opens
 * by itself, once per address, and nothing is filed under either until one is
 * picked (ADR 0017 §4, screens.identity.setup-tells-states-apart).
 */
function askWhichScreen() {
  if (!D.screenPanel) return;
  if (!tiedScreens().length) {
    // Answered, by a pick or by a setup: a picker this opened is closed
    // again, or it sat over the App pane with nothing left to ask (n-0633).
    if (S.askedOpen) {
      S.askedOpen = false;
      S.screensOpen = false;
      syncScreenPanel();
    }
    return;
  }
  if (S.askedAt === S.frameUrl) return;
  S.askedAt = S.frameUrl;
  S.askedOpen = true;
  S.screensOpen = true;
  syncScreenPanel();
}

function hereChanged() {
  /*
   * Arriving at the screen someone picked is not leaving it. The frame
   * announces every landing, including the one the picker asked for, so a
   * blanket reset here threw the choice away between the click and the load
   * and the radio list snapped back to Detect (n-0098). A pick survives
   * exactly as long as the page still IS that screen.
   */
  const arrived =
    S.pickedScreen &&
    matchScreen(
      (S.data?.storyboard ?? []).filter((s) => s.id === S.pickedScreen),
      hereLocation(),
    )?.screen;
  S.pickedScreen = arrived ? S.pickedScreen : null;
  S.ghostOverride = null;
  if (S.phase !== 'ready') return;
  if (S.protoShare === null) setGhost(false);
  else setFade(S.protoShare);
  render();
}

/*
 * This document never moves - the frame does, and the copy of walkdown inside
 * it says so, which is what the `walkdown:ready` handler acts on. The docked
 * layout had to watch its own location three ways because it lived in the
 * page it was reviewing; nothing here does.
 */

/*
 * The last load wins. A skip reloads the board without waiting for the
 * answer, and one that landed after Finish had cleared the draft carried
 * the draft it had just cleared - so the sitting just recorded stood again
 * (n-0331). A load that a later one has overtaken drops its answer.
 */
let loadGen = 0;
/*
 * Ending a sitting is later than any load already on its way, too. Finish
 * clears the session, then waits for the discard to land before loading
 * again - and a skip's load arriving in that wait was not yet overtaken by
 * anything, so it restored the sitting from the draft it had fetched before
 * Finish. The next CI-slow machine lost that every so often; counting the
 * end as a load makes every answer fetched before it drop (2026-09-29).
 */
const dropLoadsInFlight = () => {
  loadGen++;
};

async function load() {
  const gen = ++loadGen;
  const res = await fetch(api('/api/blueprint'));
  const data = await res.json();
  if (gen !== loadGen) return;
  S.data = data;
  // The App pane's target is the viewer's own choice (ADR 0017 §5): read
  // once, then every answer is pointed at it before anything reads a screen.
  if (S.target === undefined) await restoreTarget();
  applyTarget();
  /*
   * The blueprint this panel opened is the only one it records against (q-0301).
   * The key is the blueprint's home on disk, so a server restarted on the
   * same port serving another copy answers with a different one - and a
   * shared browser can hand a judge exactly that (n-0202). The sitting is
   * dropped here, before anything else reads it, and the panel says so
   * rather than carrying a draft across to a blueprint nobody chose.
   */
  if (S.openedBlueprint && S.data?.key && S.data.key !== S.openedBlueprint) {
    /*
     * This browser's copy of the sitting goes too, and only that copy -
     * the draft on the server is some other blueprint's business now. Left
     * standing, restoreSession could find it under the same key once
     * start() re-read the blueprint from the address, and carry the
     * sitting across after all (2026-09-28).
     */
    store.set(SESSION_KEY(), null);
    S.session = null;
    S.openedBlueprint = null;
    S.BP = null;
    sayAddress();
    // Start over on whatever is there now - and say so AFTER, because
    // starting over rebuilds the shell the toast would have hung off.
    await start();
    toast(
      'This server is no longer answering for the blueprint this panel opened — the sitting was dropped, and nothing is recorded here until you pick a blueprint on it.',
      { tone: 'error', sticky: true },
    );
    return;
  }
  S.openedBlueprint ??= S.data?.key ?? null;
  MSG.zone = S.data?.identity?.timezone ?? null;
  // Re-resolve against the reloaded data: the old object is a stale copy, so
  // holding it would show yesterday's verdict and threads.
  if (S.selected) selectRow(S.data.rows.find((r) => r.rule === S.selected.rule) ?? null);
  await loadSeen();
  await restoreSession();
  render();
  // The surfaces carry the pins, so they have to hear about a thread that
  // has just ended - a verified note leaves the page it was pinned to,
  // rather than sitting there until something else happens to refresh it.
  if (S.phase === 'ready') pushContexts();
}

/**
 * Bring back an unfinished session the last page or extension unload ate.
 * The project's draft wins over the browser's copy: it is the one another
 * window, another browser, or `walkdown status` can also see, so trusting it
 * is what makes "the sitting is on disk" true rather than nearly true.
 */
async function restoreSession() {
  if (S.session) return;
  const local = await store.get(SESSION_KEY()).catch(() => null);
  const saved = (S.data?.draft?.verdicts && S.data.draft) || local;
  const carried = sitting(saved ?? {});
  if (carried.verdicts)
    S.session = {
      // Defaults first, what was saved over the top of them — so a field the
      // draft carries always wins, and one it does not have falls back here.
      // Who it is being signed by was answered when the sitting began; a
      // reload must not quietly turn a walk signed for two people into one
      // signed for whoever is at the keyboard now.
      threads: {},
      signatures: [{ role: 'eng', signer: saved.actor ?? whoAmI() }],
      started: new Date().toISOString(),
      ...carried,
      actor: saved.actor ?? whoAmI(),
    };
}

// ---- render ---------------------------------------------------------------
export function render() {
  if (!S.data) return;
  syncProjectModal();
  syncBareRoot();
  syncAppDownStrip();
  // The storyboard may arrive after the page has said where it is, so the
  // question of which state this is gets asked here as well.
  askWhichScreen();
  // While the app is out, the design takes the frame's place at full
  // strength. Asked on every render, because the frame can be found out
  // before the storyboard has said which screen this is.
  if (appDownFor(screenInHand()) && !S.ghost && ghostSource(screenInHand())) return setFade(1);
  // A screen with nothing on the other side has nothing to put there. The
  // design of the screen before it, left up, would be judged as this
  // screen's (n-0686), whether or not its app answers. Asked only once the
  // screen is known: between pages there is none, and the copy is kept.
  if (S.ghost && screenInHand() && !ghostSource(screenInHand())) return setGhost(false);
  // A rule just opened on a screen with a proposed version: up it comes.
  if (S.raiseProposed && S.raiseProposed === screenInHand()?.id) {
    S.raiseProposed = null;
    if (ghostSource(screenInHand())?.proposed && S.ghostOpacity !== 1) return setFade(1);
  }
  // The thread screen without a thread is not a screen.
  if (S.view === 'thread' && !S.openThread) S.view = S.selected ? 'detail' : 'list';
  // The address follows the view, so a reload lands where you are.
  if (S.phase === 'ready') sayAddress();
  /*
   * Boards and Personas take the whole window. What Walkdown had open over
   * the app (the screen picker, Settings) is put away with it, and the side
   * panel and the frame are hidden, never closed (panel.modes.whole-window).
   */
  if (wholeWindow()) {
    if (S.screensOpen) closeScreenPanel();
    if (S.deskOpen) closeDeskPanel();
  }
  paintModePage();
  /*
   * Two ceremonies used to open this function: noting every pane's scrollTop
   * to put back after the repaint, and saving the focused composer's caret to
   * restore it. Both existed because innerHTML replaced every element; lit
   * updates them in place, so the scroll positions and the caret were never
   * lost to begin with. Removed on measurement, not faith - the browser suite
   * covers the composer surviving a repaint and the panes holding position.
   */
  const total = S.data.rows.length;
  const verified = S.data.rows.filter((r) => r.verdict === 'pass').length;
  /*
   * A sitting's verdicts are not in the ledger until Finish, so the footer
   * used to sit frozen through the very work it is meant to be counting -
   * "23 of 83 verified" three inches under "34 judged", which reads as a
   * broken number rather than as two different facts. The work in hand is
   * now counted separately and marked as not yet recorded, and a rule judged
   * this sitting stops being listed as owed, because it is not.
   */
  const judged = new Set(Object.keys(S.session?.verdicts ?? {}));
  const owed = owedRows();
  const toSign = owed.filter((r) => !r.built).length;
  const toWalk = owed.filter((r) => r.built).length;
  /*
   * Threads waiting on a person - counted the way the server counts them, so
   * the badge and `walkdown status` can never disagree. It rides on the tab
   * rather than in the rules footer: it is a count of conversations, and the
   * footer beneath the rule list counts rules.
   */
  const toVerify = threadsMatching('you').length;
  renderBar();
  const onThreads = S.listTab === 'threads';
  const TAB_ICON = { blueprints: 'bounding-box', rules: 'checks', threads: 'chats-circle' };
  /*
   * A tab's badge is what that tab is holding for you, and the colour ranks
   * it. Warning yellow is this panel's "waiting on you" - the rule glyphs,
   * their badges and the footer all say it in that colour
   * (panel.rules.lifecycle-legible) - and it belongs to the rules a walkdown
   * would take you through, which is the work the whole tool exists to get
   * done. Threads are blue: real work, answered when you get to it, and a
   * second yellow beside the first would flatten the two into one call on
   * the eye. Nothing is drawn at zero - a badge saying none is a claim on
   * the eye that turns out to be about nothing.
   */
  const tab = (id, label, badge = 0, why = '', tone = 'badge-warning') =>
    // px-3 sits mid-list on purpose. Tailwind scans this file as text, and a
    // utility written flush against a \${…} is not a candidate it can see -
    // a px-4 sat here for months and never reached the built sheet at all,
    // so the tabs ran on daisyUI's own padding and read as squished
    // (n-0102). Once the class was real, px-4 turned out to be too much:
    // three tabs, two of them carrying a count badge, wrap at 384px.
    html`<button role="tab" class="tab px-3 gap-1${S.listTab === id ? ' tab-active' : ''}" data-tab="${id}"
      @click=${() => {
        // Back to the list as well as to the tab: the detail pane is a rule's,
        // and a rule is a thing on the Rules tab. Leaving the track slid over
        // showed the open rule sitting on top of whichever tab you picked.
        S.listTab = id;
        S.view = 'list';
        render();
      }}>
      ${icon(TAB_ICON[id], 'size-4')}${label}${
        badge ? html`<span class="badge badge-xs ${tone}" title="${why}">${badge}</span>` : nothing
      }</button>`;
  const side = html`
    <div role="tablist" class="tabs tabs-box tabs-sm m-2 shrink-0 self-center" data-testid="panel.tabs">
      ${tab('blueprints', 'Blueprints')}${
        /*
         * What a walkdown would take you through, counted the same way
         * Continue walkdown picks the next one - rules owing you a verdict,
         * less the ones you have already judged this sitting. So the badge
         * empties as you walk, and reaching zero and the button saying there
         * is nothing left are the same fact rather than two.
         */
        tab(
          'rules',
          'Rules',
          toSign + toWalk,
          `${toSign + toWalk} rule${toSign + toWalk === 1 ? '' : 's'} a walkdown would take you through` +
            `${toSign ? ` — ${toSign} to sign` : ''}${toWalk ? ` — ${toWalk} to walk` : ''}`,
        )
      }${tab(
        'threads',
        'Threads',
        toVerify,
        `${toVerify} thread${toVerify === 1 ? '' : 's'} awaiting your judgment`,
        'badge-info',
      )}
    </div>
    <!-- The name stays on screen while a session runs (nobody is attributed
         silently) but editing it lives in Settings - the strip only shows it.

         Only over the Rules tab, because everything in the strip is about
         the rules: whose name the verdicts go under, how many of them are
         judged, and which rule is next. Over the thread list or the
         blueprint picker it was a header describing a list you were not
         looking at, and Continue would have walked you off the tab you had
         just opened (n-0101). -->
    ${
      S.session && S.listTab === 'rules'
        ? html`<div class="flex items-center gap-2 border-b border-base-300 bg-warning/10 px-3.5 py-2 text-xs" data-testid="panel.actor">
      <!-- Two facts, because they are two fields now (n-0104): the name you
           go by, and the username the ledger will actually carry. The handle
           stays on screen rather than only in Settings, because a defaulted
           identity has to be visible BEFORE it is used - that is
           panel.identity.attribution-visible, and showing only a full name
           while recording a handle would quietly break it. With no full name
           anywhere the two are the same string and only one is drawn. -->
      <!-- The name you go by, alone (n-0309): the username the ledger
           carries is a hover away and read in Settings, where it was shown
           before the sitting began. With no full name the two are one
           string and the username is what is drawn. -->
      <span class="flex flex-col"><span>Recording as
        <button id="wdp-actor" data-testid="panel.actor-name" class="link font-semibold"
          title="${
            recordingHandle() && recordingHandle() !== recordingDisplay()
              ? `Recorded under the username ${recordingHandle()} — change the name in Settings (the gear)`
              : 'Change the name in Settings (the gear)'
          }"
          @click=${openActorSettings}>${recordingDisplay() || 'set your name…'}</button></span>
      ${signingNote()}</span>
      <!-- Both halves of the same fact: how many you have judged, and how
           many the sitting has in it. The denominator is what you have done
           plus what is still owed, so it holds steady as you walk and reads
           7/7 when there is nothing left. Judging a rule that was not owed -
           one opened off the list that already passed - moves both numbers,
           which is honest: it was work the sitting did not set out to do. -->
      <!-- And who it is being signed by, when that is not simply you. A
           sitting where you are accepting on somebody else's behalf must say
           so for its whole length: forgetting half way through is how a
           signature ends up under the wrong name (panel.walkdown.who-signs-is-declared). -->
      <!-- The tally moved to the footer beside the verified count (n-0309):
           one place says how far the sitting has got, and it is the place
           that already counts rules. What stays here is the way onward.

           Two ways onward. Continue opens the next rule still owing a
           verdict - a pass already advances on its own; a fail parks you on
           the rule so you can pin it, and this is the way out of that. Skip
           sets the OPEN rule aside for this sitting: it leaves the count,
           the run records it as skipped, and it comes round next sitting.
           Quieter than Continue on purpose - the plain outline Reply wears -
           because stepping past is the exception, not the act.

           Continue is warning yellow, outlined: the same family as the walk
           counts and the control that ends the sitting - the colour this
           panel already uses for the work you owe. Outlined rather than
           filled because Finish walkdown is the solid one, and two solid
           yellows in view would argue about which is the act. -->
      <!-- With nothing left owing a verdict, both controls are disabled and
           one bubble over the pair says what is left to do: Finish. A
           disabled button takes no hover, so the bubble is on the span
           around them. -->
      <span class="ml-auto flex items-center gap-1 ${
        owedRows().length ? '' : 'tooltip tooltip-top tooltip-end [--tt-trans:0]'
      }" data-testid="panel.onward" ?data-done=${!owedRows().length}
        data-tip="Nothing left owing a verdict — finish the walkdown to record it">
        <button class="btn btn-xs btn-outline border-base-300 text-base-content/70" data-testid="panel.skip" id="wdp-skip"
          ?disabled=${!(S.view === 'detail' && S.selected) || !owedRows().length}
          title="${
            S.view === 'detail' && S.selected
              ? 'Set this rule aside for this sitting — recorded as skipped, still owed, back next time'
              : 'Open a rule to skip it'
          }" @click=${() => giveVerdict('skipped')}>Skip</button>
        <button class="btn btn-xs btn-outline btn-warning" data-testid="panel.continue" id="wdp-continue"
          ?disabled=${Boolean(unjudgedHere()) || !owedRows().length}
          title="${
            !owedRows().length
              ? ''
              : unjudgedHere()
                ? 'This rule owes you a verdict — pass, fail or skip it to carry on'
                : 'Open the next rule still owing you a verdict'
          }" @click=${continueWalkdown}>Continue</button>
      </span>
    </div>`
        : nothing
    }
    <!-- Three screens on one track — the list, the rule, and the thread, each
         one slide to the right of the last. The slot clips it, or an
         offscreen pane paints over the app instead of sliding within the
         panel. flex-[0_0_300%], not flex-1: inside a row flex slot, flex-1
         means basis 0 and collapses every pane. The thread pane manages its
         own scrolling, so its composer can stay pinned to the foot.
         min-w-0 on the track as well: a flex item's floor is its content,
         and one unwrappable line anywhere in a pane - a note's first line
         cut short with nowrap - otherwise sets the track's width, every
         pane grows to match, and the whole screen runs off the right edge
         (seen 2026-09-16 on a rule whose answered note was long). -->
    <div class="flex min-h-0 flex-1 overflow-hidden">
      <div class="wdp-track flex min-h-0 min-w-0 flex-[0_0_300%] transition-transform duration-300 ease-out">
        <!-- The first seat is a column, not a scroller: the search box sits
             ABOVE the scrolling part rather than inside it. Sticky was tried
             and is the wrong tool here - the pane itself is what scrolls, so
             a sticky child sticks to a viewport that is already moving with
             it. Taking the box out of the scrolling wrapper is the whole
             trick, and it costs nothing. One .wdp-pane in this seat either
             way, so scroll restoration still lines up by index. -->
        <div class="flex min-h-0 w-1/3 flex-[0_0_33.3333%] flex-col overflow-hidden"
             data-testid="${onThreads ? 'panel.threads-list' : S.listTab === 'rules' ? 'panel.rules-list' : 'panel.blueprints-list'}">
          ${onThreads ? threadFilterBar() : S.listTab === 'rules' ? searchBox() : nothing}
          <!-- The scroller, named: the pane above it is a column with a fixed
               head, so THIS is the element that scrolls and the one a sticky
               heading sticks to. It carries an anchor because checks select by
               anchor, never by class. -->
          <div class="wdp-pane wdp-list flex min-h-0 flex-1 flex-col overflow-y-auto"
               data-testid="panel.list-scroll">${
                 onThreads
                   ? threadsPane()
                   : S.listTab === 'blueprints'
                     ? blueprintsPane()
                     : listPane()
}</div>
        </div>
        <!-- The second pane is whatever THIS tab opens: a rule from the rule
             list, a conversation from the thread list. A tab's detail belongs
             to that tab (panel.rules.one-pane-per-tab), so the thread list
             opens into the seat beside it rather than sliding two panes over
             and flying past a rule detail nobody asked for. -->
        <div class="wdp-pane wdp-detail flex min-h-0 w-1/3 flex-[0_0_33.3333%] flex-col ${
          onThreads ? 'overflow-hidden' : 'overflow-y-auto'
        }" data-testid="${onThreads ? 'thread.panel' : nothing}">${
          onThreads ? threadPane() : detailPane()
        }</div>
        <!-- Third seat: the thread reached FROM a rule, which is a different
             trip - it keeps the rule behind it to come back to. -->
        <div class="flex min-h-0 w-1/3 flex-[0_0_33.3333%] flex-col overflow-hidden"
          data-testid="${onThreads ? nothing : S.view === 'history' ? 'history.panel' : 'thread.panel'}">${
            onThreads ? nothing : S.view === 'history' ? historyPane() : threadPane()
          }</div>
      </div>
    </div>
    <!-- Every number here is derived from something, and a bare number told a
         newcomer nothing about how it got there or what is left (n-0091). So
         each one carries a tooltip saying what it counts, in the same words
         the rule detail uses. daisyUI tooltips rather than a title attribute:
         the footer is the last row in the panel and a native tooltip opens
         below the window edge, where nobody can read it.

         Upwards, and aligned to its label rather than centred on it: this is
         the last row in the panel, so a bubble opening downwards or sideways
         is cut off by the bottom of the window, and a bubble centred on a
         short label at either end of a 384px panel hangs off the side.
         daisyUI's own tooltip-start / tooltip-end do the aligning; the
         --tt-trans they leave at -50% has to be zeroed with them, or the
         bubble is pinned to the edge and then dragged half its width back
         over it.

         The row no longer dims as a whole - opacity on the container dimmed
         the tooltips it opens with it, and opacity cannot be undone by a
         child. The label carries its own. -->
    ${
      S.listTab === 'rules'
        ? html`<div class="flex shrink-0 items-center justify-between gap-2 border-t border-base-300 px-3.5 py-2 text-xs" data-testid="panel.counts">
      <span class="flex items-center gap-2">
      <span class="tooltip tooltip-top tooltip-start [--tt-trans:0] shrink-0 whitespace-nowrap">
        <span class="tooltip-content w-52 whitespace-normal text-left text-[11.5px] leading-snug"
          >Rules holding a current pass on every tier they ask for. The rest are what a walkdown is for.</span>
        <span class="opacity-70"><b>${verified}/${total}</b> verified</span></span>${
          /*
           * The sitting's tally, as a fraction: judged this sitting over
           * judged plus still owed, so the denominator holds steady as you
           * walk and reads n/n when nothing is left. Drawn for the whole
           * sitting, from +0, because the denominator is news before the
           * first verdict. It used to sit in the strip as "8/45 judged" with
           * a lone "+8" here; one number, one place (n-0309).
           */
          S.session
            ? html`<span class="tooltip tooltip-top tooltip-start [--tt-trans:0] shrink-0 text-primary">
        <span class="tooltip-content w-52 whitespace-normal text-left text-[11.5px] leading-snug"
          >Judged by you in this sitting, of the rules owing you a verdict. Nothing reaches the ledger until you press Finish walkdown.</span>
        <b data-testid="panel.judged">+${judged.size}/${judged.size + toSign + toWalk}</b></span>`
            : nothing
        }</span>
      <!-- The right edge holds the Legend, and the sign count when there is
           one. The walk count went (n-0309): the rows say it themselves now,
           each with its ask. Every mark the rail uses is explained in the
           Legend rather than in six tooltips nobody assembles into a picture. -->
      <span class="flex shrink-0 items-center gap-2">
        ${
          toSign
            ? html`<span class="tooltip tooltip-top tooltip-end [--tt-trans:0]">
          <span class="tooltip-content w-52 whitespace-normal text-left text-[11.5px] leading-snug"
            >${toSign} rule${toSign === 1 ? '' : 's'} designed but not built. Your sign-off on the spec is what they wait for.</span>
          <span class="badge badge-xs badge-warning badge-outline">${toSign} sign</span></span>`
            : nothing
        }
        ${legendControl()}
      </span>
    </div>`
        : nothing
    }`;
  put(side, D.side);

  const track = D.host.querySelector('.wdp-track');
  if (track) {
    /*
     * Just set the destination. This used to be a five-step dance - kill the
     * transition, paint the OLD position, flush, restore, then move - because
     * a rebuilt element had no state to transition from. lit keeps the track,
     * so the old transform is still on it and the browser animates from where
     * it actually is.
     */
    const AT = {
      list: '0%',
      detail: '-33.3333%',
      thread: onThreads ? '-33.3333%' : '-66.6667%',
      history: '-66.6667%',
    };
    track.style.transform = `translateX(${AT[S.view] ?? '0%'})`;
  }
  /*
   * The panes carry their own handlers now (lit template bindings and
   * wd-* events) - the per-render querySelector wiring this block held is
   * gone with them. Two effects remain the shell's to make after a paint:
   * an anchor highlight cleared, because a pane rebuilt while the pointer
   * was over a token never gets the mouseleave that would have put the
   * surface back; and the headless cover, which reads the selected rule.
   */
  // Only a ring a hover drew: the one opening a rule draws (ADR 0016) stays
  // until a hover takes its place - or until no rule is open, when it is
  // about nothing on the screen any more (n-0584).
  const focusGone = S.focusTarget && S.view !== 'detail';
  if (focusGone) S.focusTarget = null;
  if (hoverLit || focusGone) {
    hoverLit = false;
    highlightAnchor(null);
  }
  syncHeadlessCover();
}

/*
 * The bar across the top: which project, which surface you are looking at,
 * and pin mode. These are the controls that are about the whole session
 * rather than about the rule in front of you, which is why they sit apart
 * from the panel.
 *
 * Prototype/App is the ghost at full strength — one idea, not two. There is
 * no Split here on purpose: the app is the actual page at its actual size,
 * and half of it would be a worse view of it than ghosting.
 */
/*
 * The bar across the top: the surface you are looking at, and the two actions
 * that are about the whole session. Prototype and App are the ends of one
 * slider rather than two separate ideas — the slider IS the ghost, so
 * "compare them" and "show me the design" are one control, not three.
 */
/*
 * A drag holds the slider element itself. Rebuilding the bar mid-drag
 * replaces the very input the pointer is on, and the drag dies on its first
 * move — which is the whole of the "the slider will not drag" bug. So while
 * a drag is live the bar is painted in place instead of rebuilt, and rebuilt
 * once when the drag ends.
 */

const PIN_MID =
  'Slide fully to the prototype or the app first — half-faded, a pin has no surface to belong to';
const PIN_UNREACHABLE =
  'walkdown is not running inside this surface, so a pin here would land on the page underneath it';
const PIN_TIED = 'Pick a screen first, so the pin is filed under the right one';
const pinHint = () => {
  const where = pinSurface();
  if (!where) return midFade() ? PIN_MID : tiedScreens().length ? PIN_TIED : PIN_UNREACHABLE;
  return `Click anything to attach a note — it lands on the ${where}`;
};

/**
 * Half-way through the fade you are looking at both surfaces at once, so a
 * pin cannot answer which one it is about. Rather than record a guess, the
 * control closes until you commit to an end.
 */
const midFade = () => S.protoShare !== null && S.ghostOpacity > 0 && S.ghostOpacity < 1;

/** Where the ghost's surface lives right now, as a URL — or null if nowhere. */
function ghostUrlNow() {
  const src = ghostSource(screenInHand());
  return src ? (src.url ?? api(src.path)) : null;
}

/** The surface the ghost carries: always the one the page itself is not. */
const ghostSurface = () => (pageSurface() === 'prototype' ? 'app' : 'prototype');

/**
 * Which surface a pin would land on right now, or null if it has no honest
 * answer. Fully ghosted, you are looking at the OTHER surface, so that is
 * where a pin belongs — which means the ghost has to stop being scenery and
 * take the click. It can only do that if walkdown is running inside it,
 * which is what `ghostReady` records.
 */
function pinSurface() {
  if (midFade()) return null;
  // Two states of one page and neither picked: a pin would be filed under no
  // screen at all (screens.identity.setup-tells-states-apart).
  if (tiedScreens().length) return null;
  if (S.ghost && S.ghostOpacity === 1) return S.ghostReady ? ghostSurface() : null;
  return pageSurface();
}

/** Repaint the bar's state without rebuilding it — see `dragging`. */
function paintBar() {
  const share = S.protoShare ?? (pageSurface() === 'prototype' ? 1 : 0);
  D.bar.querySelectorAll('[data-surface]').forEach((b) => {
    const on = b.dataset.surface === 'prototype' ? share === 1 : share === 0;
    b.classList.toggle('btn-outline', !on);
  });
  const pin = D.bar.querySelector('#wdp-pin');
  if (!pin) return;
  const pinning = PIN.isOn();
  pin.disabled = !pinSurface();
  const why = pinHint();
  pin.title = why;
  // The wrapper carries the same sentence (see the tooltip in the bar), and a
  // paint that skipped it would leave the reason describing the fade the
  // slider was at before this drag. Safe to write because the render binds
  // that same property rather than a child node - see the tooltip's own note.
  const tip = pin.closest('[data-testid="panel.pin-why"]')?.querySelector('.tooltip-content');
  if (tip) tip.textContent = why;
  pin.classList.toggle('btn-warning', pinning);
  pin.classList.toggle('btn-outline', !pinning);
  pin.classList.toggle('btn-primary', !pinning);
}

const GEAR = () =>
  html`<button class="btn btn-xs btn-ghost" id="wdp-desk-btn" data-testid="panel.desk-tuner" title="Settings"
    @click=${() => {
      S.deskOpen = !S.deskOpen;
      syncDeskPanel();
    }}>${icon('gear', 'size-3.5')}</button>`;

/* The two stale warnings, for the bar Boards and Personas share. They never give way. */
const staleBadges = () =>
  html`${
    STALE_COPY()
      ? html`<span class="badge badge-sm badge-error badge-dash shrink-0 gap-1 whitespace-nowrap font-semibold"
        data-testid="panel.stale"
        title="walkdown was updated — reload the extension at chrome://extensions, then reload this page, to run the current build.">
        ${icon('warning-fill', 'size-3.5')}Stale — reload the extension</span>`
      : nothing
  }${
    STALE_SERVER()
      ? html`<span class="badge badge-sm badge-error badge-dash shrink-0 gap-1 whitespace-nowrap font-semibold"
        data-testid="panel.stale-server"
        title="The server is running code older than this tree — restart it (npm run dev, or stop and re-run walkdown serve). Until then a verdict may be recorded against yesterday's rules.">
        ${icon('warning-fill', 'size-3.5')}Stale server — restart it</span>`
      : nothing
  }`;

/*
 * The project, as a control rather than a label (ADR 0001 §11). It opens the
 * modal, which is the only way to reach another project without changing the
 * address or going back to the server's root - so the bar reads project /
 * blueprint / screen, three answers narrowing from left to right.
 *
 * Drawn before there is a board as well as after: choosing a project is
 * exactly what a person standing at a gate is trying to do.
 */
function projectButton() {
  return html`<button class="btn btn-xs min-w-0 gap-1 px-1.5 font-normal ${
    S.project ? 'btn-ghost' : 'btn-outline btn-primary'
  }" data-testid="panel.project" id="wdp-project-btn"
    title="Which project you are working in — open to switch"
    @click=${async () => {
      // The switcher names the page and says who claims it, so it asks about
      // the page as it is now - the frame may have moved since boot (n-0282).
      if (!atServerRoot()) await askWhose(S.frameUrl ?? location.href);
      S.picking = true;
      S.phase === 'ready' ? render() : renderGate();
    }}>
    ${icon('bounding-box', 'size-3.5')}<span class="max-w-24 truncate">${
      S.project ?? 'Pick a project'
    }</span>${icon('caret-down', 'size-3')}</button>`;
}

function renderBar() {
  if (S.dragging) return paintBar();
  if (S.phase !== 'ready') {
    put(
      html`${GEAR()}<span class="font-bold tracking-tight">walk<span class="text-primary">down</span></span>
      ${S.phase === 'connect' ? nothing : projectButton()}`,
      D.bar,
    );
    return;
  }
  /*
   * Each button is named for what its side shows on this screen, and a side
   * with nothing to show is disabled and says what is missing
   * (panel.dock.surfaces-say-what-they-show). On a page that is no screen
   * there is nothing to compare, so all three are, and none of them opens
   * another page.
   */
  /*
   * On Boards and Personas the bar holds what is true of every mode and no
   * more: the settings, the switcher, where you are working, and on Boards
   * which board. What acts on the app, and what ends the sitting, stay with
   * Walkdown (panel.modes.finish-only-on-walkdown).
   */
  if (wholeWindow()) {
    put(
      html`<span class="flex min-w-0 items-center gap-2">
        ${modeGear()}${modeSwitcher()}${staleBadges()}${projectButton()}
        <span class="min-w-0 truncate text-[11.5px] opacity-50" data-testid="panel.blueprint">${S.data.blueprint}</span>
        ${boardPicker()}
      </span>${modeMenu()}`,
      D.bar,
    );
    return;
  }
  const inHand = screenInHand();
  const sides = surfaceSides(inHand);
  const canGhost = Boolean(ghostSource(inHand)) && Boolean(sides.design && sides.build);
  const designLabel = sides.design?.label ?? 'Design';
  const buildLabel = sides.build?.label ?? 'App';
  const noScreen =
    'This page is no screen in the storyboard — pick one in the screen picker to compare';
  const designTip = !inHand
    ? noScreen
    : !sides.design
      ? 'No design or proposal on file for this screen — a design request is how one gets drawn'
      : sides.design.proposed
        ? 'Show the proposed design, waiting on your acceptance'
        : 'Show the design';
  const down = appDownFor(inHand);
  const buildTip = !inHand
    ? noScreen
    : down
      ? appDownTip(down)
      : !sides.build
        ? inHand.app?.path
          ? 'The storyboard names no app for this screen'
          : 'Nothing is built for this screen yet'
        : `Show the ${buildLabel.toLowerCase()}`;
  const fadeTip = !inHand
    ? noScreen
    : canGhost
      ? `Fade between the ${designLabel.toLowerCase()} and the ${buildLabel.toLowerCase()}`
      : !sides.design
        ? designTip
        : buildTip;
  // Left is the design side and right the build side, matching the buttons on either side —
  // so the slider reads 100 at the App end and the value is inverted here.
  const share = S.protoShare ?? (pageSurface() === 'prototype' ? 1 : 0);
  const value = Math.round((1 - share) * 100);
  const pinning = PIN.isOn();
  const atScreen = (S.pickedScreen && screenById(S.pickedScreen)) || currentScreen();
  /*
   * Starting wears the same warning colour as finishing when there is
   * something to walk - the blueprint asking before you have asked it. With
   * nothing owed it drops back to primary: an invitation, not a summons,
   * because a control that is always loud says nothing.
   */
  const owedNow = owedRows().length;
  const bar = html`
    <!-- The left cluster: who you are working on, narrowing left to right -
         project, blueprint, screen. It is CAPPED, and that is load-bearing:
         the surface control below is centred absolutely, so a left side free
         to grow runs under it and swallows the clicks meant for the screen
         picker. Everything in here that can be shortened truncates; the gear,
         the wordmark and the screen picker keep their size, and the cap
         leaves the centre a clear 8.5rem on this side. -->
    <!-- Stops short of the centre group, which is wider by the Accepted /
         Proposed switch on a screen that offers one: the picker ran under
         it (judges, 2026-10-19). -->
    <span class="flex min-w-0 ${
      offersVersions(inHand) ? 'max-w-[calc(50%-13.5rem)]' : 'max-w-[calc(50%-8.5rem)]'
    } items-center gap-2 overflow-hidden">
    ${GEAR()}
    ${modeSwitcher()}
    <!-- A stale copy sits BESIDE the project name, never instead of it.
         It belongs beside the logo because it is about walkdown itself, not
         about the project - and the sidebar could be put away, while a stale
         panel is stale whether you are looking at it or not. Loud on purpose:
         everything it draws underneath is being judged against code that is
         not what shipped.

         It used to take the name's place, so the bar stopped naming the
         project this session is against at exactly the moment a reviewer most
         needed to know which board they were reading. Topher's decision on
         n-0117: a stale panel gives up neither slot, and the rule stands as
         written.

         And it never gives way: shrink-0, because the one thing in this
         cluster that must be read whole is the warning. With the project
         button in the group, a truncating badge was the element that lost
         width, and at 1440 it read "tale — reload the extensi" (n-0292). The
         project name and the blueprint give way instead - they are named
         again in the sidebar - and the cluster clips (overflow-hidden) so a
         badge that will not shrink can never push the group under the
         centred surface control, which is what the cap is for. -->
    ${
      STALE_COPY()
        ? html`<span class="badge badge-sm badge-error badge-dash shrink-0 gap-1 whitespace-nowrap font-semibold"
           data-testid="panel.stale"
           title="walkdown was updated — reload the extension at chrome://extensions, then reload this page, to run the current build.">
           ${icon('warning-fill', 'size-3.5')}Stale — reload the extension</span>`
        : null
    }
    ${
      STALE_SERVER()
        ? html`<span class="badge badge-sm badge-error badge-dash shrink-0 gap-1 whitespace-nowrap font-semibold"
           data-testid="panel.stale-server"
           title="The server is running code older than this tree — restart it (npm run dev, or stop and re-run walkdown serve). Until then a verdict may be recorded against yesterday's rules.">
           ${icon('warning-fill', 'size-3.5')}Stale server — restart it</span>`
        : null
    }
    ${projectButton()}
    <span class="min-w-0 truncate text-[11.5px] opacity-50" data-testid="panel.blueprint">${S.data.blueprint}</span>
    <!-- Which screen this page is. It reads as the answer, not as a way to
         ask the question: the button is labelled with the screen you are on,
         so the common case costs no click at all. Outlined once a screen has
         been picked by hand, because a hand-picked screen outranks detection
         and the difference has to be visible from the bar. -->
    <button class="btn btn-xs min-w-0 gap-1 px-1.5 font-normal ${
      S.pickedScreen ? 'btn-outline btn-primary' : 'btn-ghost'
    }"
      id="wdp-screen-btn" data-testid="panel.screen-picker"
      @click=${() => {
        S.screensOpen = !S.screensOpen;
        syncScreenPanel();
      }}
      title="${
        S.pickedScreen
          ? 'Screen picked by hand — open to change it, or go back to detecting from the page'
          : 'Which screen this page is, detected from its address — open to pick one by hand'
      }">
      ${icon('frame-corners', 'size-3.5')}<span class="${
        // The switcher is wider than the name it replaced, and on a screen
        // with two design versions the title gives that width back.
        offersVersions(inHand) ? 'max-w-24' : 'max-w-32'
      } truncate">${
        atScreen
          ? (atScreen.title ?? atScreen.id)
          : tiedScreens().length
            ? 'Which screen?'
            : 'No screen'
      }</span>${icon('caret-down', 'size-3')}</button>
    </span>

    <span class="absolute left-1/2 flex -translate-x-1/2 items-center gap-2"
      title="${fadeTip}">
      ${
        /*
         * Which design the Design side shows, set against the label it
         * qualifies (ADR 0015 §6). Only on a screen with a proposed version
         * beside an accepted one, so every other screen's bar is as it was.
         * Proposed carries the warning dot while it waits on a person.
         */
        offersVersions(inHand)
          ? html`<span class="inline-flex gap-px rounded-md border-[1.5px] border-dashed border-base-content/25 p-px"
              data-testid="panel.design-version" role="group" aria-label="Which design to show">
              <button type="button" data-version="accepted"
                class="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] leading-none ${S.designVersion === 'accepted' ? 'bg-base-content text-base-100' : 'hover:bg-base-200'}"
                aria-pressed=${String(S.designVersion === 'accepted')}
                title="The design this proposal would replace"
                @click=${() => setDesignVersion('accepted')}>Accepted</button>
              <button type="button" data-version="proposed"
                class="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] leading-none ${S.designVersion !== 'accepted' ? 'bg-base-content text-base-100' : 'hover:bg-base-200'}"
                aria-pressed=${String(S.designVersion !== 'accepted')}
                title="The version up for judgment, waiting on your acceptance${inHand.proposed?.request ? ` (design request ${inHand.proposed.request})` : ''}"
                @click=${() => setDesignVersion('proposed')}><span class="size-1.5 rounded-full bg-warning"></span>Proposed</button>
            </span>`
          : nothing
      }
      <button class="btn btn-xs ${sides.design?.proposed ? 'btn-warning' : 'btn-primary'}${share === 1 ? '' : ' btn-outline'}"
        data-surface="prototype" data-testid="panel.surface-design" title="${designTip}"
        ?disabled=${!sides.design}
        @click=${() => pickSurface('prototype')}>${designLabel}</button>
      <!-- The value goes through the live directive as a PROPERTY, not as a
           value= attribute: once a person has dragged a range input the
           element is dirty, and re-rendering the attribute leaves the thumb
           exactly where they left it. So pressing App or Prototype moved the
           surface and not the slider, which then disagreed with what was on
           screen (n-0222). -->
      <input type="range" min="0" max="100" .value=${live(String(value))} id="wdp-fade" data-testid="panel.fade"
        class="range range-xs range-primary w-28" ?disabled=${!canGhost}
        aria-label="${fadeTip}"
        @input=${(e) => {
          // input fires all through the drag and must not disturb the element;
          // change is when the pointer lets go, and that is where the bar is
          // rebuilt and a ghost at zero is finally torn down.
          S.dragging = true;
          setFade(1 - e.currentTarget.value / 100);
        }}
        @change=${(e) => {
          S.dragging = false;
          setFade(1 - e.currentTarget.value / 100);
        }}>
      <button class="btn btn-xs btn-primary${share === 0 ? '' : ' btn-outline'}" data-surface="app"
        data-testid="panel.surface-build" title="${buildTip}"
        ?disabled=${!sides.build}
        @click=${() => pickSurface('app')}>${buildLabel}</button>
      ${targetPicker()}
    </span>

    <span class="ml-auto flex items-center gap-2">
      <!-- Icons, not numbers: a width in the button reads as a promise about
           the pixels on screen, and the frame is usually scaled to fit. The
           tooltip names the layout width, and the zoom pill says what the
           scale actually is while a preset is on. -->
      <span class="join" data-testid="panel.viewport-toggle">
        <button class="btn btn-xs join-item ${S.viewportW === 0 ? 'btn-primary' : 'btn-outline btn-primary'}"
          data-vp="0" @click=${() => setViewport(0)} title="Fit the frame to the space">Fit</button>
        <button class="btn btn-xs join-item ${S.viewportW === 1440 ? 'btn-primary' : 'btn-outline btn-primary'}"
          data-vp="1440" @click=${() => setViewport(1440)} title="Desktop — lay the page out at 1440px">${icon('desktop', 'size-3.5')}</button>
        <button class="btn btn-xs join-item ${S.viewportW === 390 ? 'btn-primary' : 'btn-outline btn-primary'}"
          data-vp="390" @click=${() => setViewport(390)} title="Mobile — lay the page out at 390px">${icon('device-mobile', 'size-3.5')}</button>
      </span>
      <!-- The reason rides on a WRAPPER, not on the button. A disabled button
           computes pointer-events: none, so a title on it is unreachable by
           the only means anybody would try - the pointer - and the reviewer
           gets a greyed control and no sentence (n-0247). The wrapper still
           takes the pointer, so the tooltip opens whether or not the control
           beneath it can be pressed. -->
      <span class="tooltip tooltip-bottom tooltip-end [--tt-trans:0] shrink-0"
        data-testid="panel.pin-why">
        <!-- The sentence is set as a PROPERTY, not written as a child. A
             child is a text node lit owns, and paintBar rewrites this text
             during a drag - so the next full render committed into a node
             that no longer existed and threw, mid-drag, leaving pin mode
             armed while the button still read as off (n-0249). Bound this
             way, paintBar and lit are doing the same thing to the same
             property and neither can surprise the other. -->
        <span class="tooltip-content w-52 whitespace-normal text-left text-[11.5px] leading-snug"
          .textContent=${pinHint()}></span>
        <button class="btn btn-xs gap-1 ${pinning ? 'btn-warning' : 'btn-outline btn-primary'}" id="wdp-pin" data-testid="panel.pin-mode"
          ?disabled=${!pinSurface()} @click=${() => PIN.set(!PIN.isOn())}
          title="${pinHint()}">${icon('map-pin', 'size-3.5')}Pin mode</button>
      </span>
      <!-- One control owns the sitting from end to end: it starts one, and
           while one runs it is how you end it. Starting in the bar and
           finishing somewhere else made the two halves of one act look like
           two unrelated buttons - and left the bar holding "Continue", which
           is not about the sitting as a whole but about the next rule in it,
           and belongs beside the count of the ones already judged. -->
      <!-- Start it, or end it: the same button, because it is the same sitting. -->
      <button class="btn btn-xs ${S.session || owedNow ? 'btn-warning' : 'btn-primary'}" id="wdp-walk" data-testid="panel.walk"
        @click=${() => (S.session ? finishWalkdown() : openSigning())}
        title="${
          S.session
            ? 'Record this sitting to the runs ledger under your name'
            : owedNow
              ? `Begin a sitting — ${owedNow} rule${owedNow === 1 ? '' : 's'} owe you a verdict`
              : 'Begin a sitting on this blueprint'
        }">${S.session ? 'Finish walkdown' : 'Start walkdown'}</button>
      <button class="btn btn-xs btn-ghost" id="wdp-undock" title="Put walkdown away" @click=${() => setDocked(false)}>\u00d7</button>
    </span>${modeMenu()}`;
  put(bar, D.bar);

  /*
   * The button and the list are one control saying one thing, so they are
   * repainted together. The label above was rebuilt from the page just now;
   * an open list drawn before the page moved would still be marking the
   * screen we left, and in Detect mode still naming it beside "Detect from
   * the page" - the control reporting one answer in the bar and a staler one
   * an inch below it (n-0107). Cheap when it is shut: syncScreenPanel builds
   * nothing unless the list is open.
   */
  syncScreenPanel();
}

/*
 * A screen picked from the bar's list. Picking one closes the chooser - a
 * chooser that stayed open over the screen it just took you to would be
 * covering its own result.
 */
function pickScreen(id) {
  S.ghostOverride = null;
  closeScreenPanel();
  const reghost = () => {
    if (S.ghost) {
      setGhost(false);
      setFade(S.ghostOpacity || 1);
    } else render();
  };
  // "Detect from the page" is a reset, not a destination.
  if (!id) {
    S.pickedScreen = null;
    return reghost();
  }
  // Picked by hand, so the pick rides along and survives the arrival.
  if (goTo(screenById(id), pageSurface(), id)) return;
  // Nowhere to go: a screen with no URL on either surface. Then the picker
  // records that this page is that screen, and shows its proposal if it has
  // one.
  S.pickedScreen = id;
  if (showProposal(screenById(id))) return;
  reghost();
}

/*
 * A screen with only a proposal has no page to go to, but it does have
 * something to look at. Left where it was, the frame kept showing the last
 * screen and the bar compared that one, so the proposal under judgment was
 * nowhere (Topher, 2026-10-09, judging embed.pin.asks-its-kind). It comes up
 * on the design side at full strength, which is what lets it take the
 * pointer and the pins; the sketch banner says what it is.
 *
 * Whatever the frame holds, a design page included: a proposal is what is
 * up for judgment, so it comes first (Topher, 2026-10-10). Naming the screen
 * before anything else is what lets it - the page then reads as the build
 * side of that screen, and the ghost carries the design side.
 */
function showProposal(screen) {
  if (!proposedShown(screen)) return false;
  if (screenUrl(screen, 'prototype') || screenUrl(screen, 'app')) return false;
  if (S.ghostOverride !== screen.id) {
    if (S.ghost) setGhost(false);
    S.ghostOverride = screen.id;
  }
  // The page is now that screen, however we got here: opening a rule left
  // the picker naming the last one while the proposal showed (n-0577).
  S.pickedScreen = screen.id;
  setFade(1);
  // Built fresh, the ghost repaints only the bar; the rule says where you are.
  render();
  return true;
}

/*
 * Choosing which version the design side shows (ADR 0015 §6). The ghost is
 * rebuilt on the other version where one is up, at the strength it was; the
 * address says the choice, so a reload or a link opens on it.
 */
function setDesignVersion(v) {
  if (S.designVersion === v) return;
  S.designVersion = v;
  if (S.ghost) setGhost(true);
  sayAddress();
  render();
}

/*
 * Off a screen entirely, fading is meaningless - there is no design of THIS
 * page to fade to. So the control takes you to the blueprint's front door on
 * the surface you asked for, which is what someone pressing Prototype from
 * nowhere in particular actually wants.
 */
function pickSurface(want) {
  // A page that is no screen has nothing to compare, and the buttons are
  // disabled there; nothing here takes the reviewer to another page.
  if (!screenInHand()) return;
  setFade(want === 'prototype' ? 1 : 0);
}

/**
 * One dial, expressed as how much PROTOTYPE is on screen. The ghost carries
 * whichever surface the page is not, so the same 1 means "ghost fully on"
 * standing on the app and "ghost fully off" standing on the prototype.
 */
export function setFade(share) {
  S.protoShare = Math.max(0, Math.min(1, share));
  // The put-away swap names the surface it will take you to, so it follows
  // every crossing however it was made.
  if (!S.docked) queueMicrotask(paintTabs);
  const wanted = pageSurface() === 'prototype' ? 1 - S.protoShare : S.protoShare;
  S.ghostOpacity = wanted;
  // Mid-fade, both surfaces are on screen at once and a pin cannot say which
  // it belongs to. Closing pin mode is the honest move; leaving it open and
  // recording a guess is not.
  if (wanted > 0 && wanted < 1 && PIN.isOn()) PIN.set(false);
  if (wanted === 0) {
    // Mid-drag the ghost stays, emptied: tearing it down calls render(), and
    // sliding back off the end would then have nothing to fade up.
    if (S.dragging && S.ghost) {
      S.ghost.style.opacity = 0;
      paintGhostReach();
      return paintBar();
    }
    /*
     * Landing on the page's own surface hides the copy rather than throwing
     * it away, so coming back is instant. The one thing that must still end
     * here is a detour to a proposal sketch: looking at a sketch is
     * temporary by rule, and a kept one would quietly return.
     */
    if (!S.ghost || S.ghostOverride) return setGhost(false);
    S.ghost.style.opacity = 0;
    paintGhostReach();
    pushContexts();
    return render();
  }
  // The kept copy is only reusable while it is showing what the ghost should
  // be showing. When the screen moved under it, this falls through to a
  // rebuild rather than fading up yesterday's page.
  if (S.ghost && S.ghostSrc === ghostUrlNow()) {
    S.ghost.style.opacity = wanted;
    paintGhostReach();
    pushContexts();
    renderBar();
  } else setGhost(true);
}

// An unfinished session is real judging work, so it is written down from the
// first verdict: to the project as a draft on disk - where `walkdown status`
// can see it and another window can pick it up - and to browser storage as
// the copy that still works when the server is not there. Neither is the
// ledger: a run is appended once, at Finish, and never edited.
const SESSION_KEY = () => `walkdown:session:${S.BP}`;
/*
 * What travels: the session's own fields, taken from the one list in
 * lib/sitting.js rather than spelled out here. Spelled out here, this object
 * was the first of four places a new field had to be added by hand, and the
 * three sittings that recorded something nobody chose all began with one of
 * the four not being told (n-0226, n-0230).
 *
 * `actor` rides along for the browser's own copy only. The server never reads
 * it — writes.js stamps who is acting from the machine — so it is not part of
 * the shape, and sending it changes nothing about what is filed.
 */
const sessionDraft = () => S.session && { actor: S.session.actor, ...sitting(S.session) };
/*
 * The last refusal said out loud, so a sitting that the server will never
 * keep says so once rather than on every verdict.
 */
let draftRefused = null;

/*
 * The draft writes, in the order they were asked for. A browser opens
 * several sockets and a later POST can land first - so a verdict's draft
 * could arrive after the Finish that cleared it, and the reload after Finish
 * found a sitting on disk and brought it straight back. One chain keeps the
 * order, and Finish waits on it before it reads the ledger again.
 */
let draftWrites = Promise.resolve();

export function saveSession() {
  const draft = sessionDraft();
  store.set(SESSION_KEY(), draft);
  /*
   * Fire and forget where the NETWORK is concerned: a verdict must never wait
   * on it, and the local copy already holds it if this write does not land.
   *
   * A refusal is not a hiccup, though, and swallowing it was a lie the strip
   * told - under an identity the ledger will not sign for, every verdict was
   * counted on screen while drafts/ stayed empty and POST /api/draft answered
   * 400 to each one (n-0248). The server has read the write and declined it;
   * no retry changes that, so the only honest thing left is to say so.
   */
  draftWrites = draftWrites.then(() =>
    fetch(api('/api/draft'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ target: 'local', ...(draft ?? { discard: true }) }),
    })
      .then(async (res) => {
        if (res.ok) {
          draftRefused = null;
          return;
        }
        const said = await res
          .json()
          .then((o) => o?.error)
          .catch(() => null);
        const why = said ?? `the server answered ${res.status}`;
        if (why === draftRefused) return; // said once, not once per rule
        draftRefused = why;
        toast(`Nothing is being kept on disk - ${esc(why)}`, { tone: 'error', sticky: true });
      })
      .catch(() => {}),
  );
  return draftWrites;
}

/*
 * The signing question, and the answer while it is being given.
 *
 * `signing` is the draft answer: one row per role this blueprint knows, each
 * either signed or not, and by whom. It starts from the config - which is
 * what makes agreeing the one-click case - and every proxy is forgotten when
 * the sitting ends, because a remembered "also signing for Sam" is how an
 * absent person gets signed for next month.
 */
/** Where the last sitting's proxies are kept, per blueprint - offered, never assumed (q-0314). */
const PROXY_KEY = () => `walkdown:proxies:${S.BP}`;

async function openSigning() {
  const mine = whoAmI();
  const configured = S.data?.identity?.roles ?? [];
  /*
   * The last proxy is OFFERED, not assumed (q-0314): the name is filled in
   * and the box is left unticked, so signing for Sam again is one tick and
   * signing for Sam by accident is impossible. Your own roles still pre-tick
   * from config; a role you last signed for somebody else does not, even if
   * config grants it to you, because last time's answer was theirs.
   */
  const offered = (await store.get(PROXY_KEY()).catch(() => null)) ?? [];
  const lastFor = (role) =>
    offered.find((o) => o?.role === role && o.signer && o.signer !== mine)?.signer ?? null;
  S.signing = knownRoles().map((role) => {
    const proxy = lastFor(role);
    return proxy
      ? { role, on: false, signer: proxy, offered: true }
      : { role, on: configured.includes(role), signer: mine };
  });
  buildSignPanel();
  D.signPanel.style.display = '';
  D.signPanel.querySelector('#wdp-sign-go')?.focus();
}

const closeSigning = () => {
  S.signing = null;
  D.signPanel.style.display = 'none';
};

/** The rows that would be written, or an empty list while nothing is ticked. */
const signingAnswer = () =>
  (S.signing ?? [])
    .filter((r) => r.on && r.signer.trim())
    .map((r) => ({ role: r.role, signer: r.signer.trim() }));

function buildSignPanel() {
  const mine = whoAmI();
  const rows = (S.signing ?? [])
    .map(
      (r, i) => `
      <label class="flex items-center gap-2 py-1 text-[12px]">
        <input type="checkbox" class="checkbox checkbox-xs" data-testid="walkdown.signing.role"
          data-i="${i}" data-role="${esc(r.role)}" ${r.on ? 'checked' : ''}>
        <span class="w-16 font-semibold">${esc(r.role)}</span>
        ${
          r.offered && !r.on
            ? `<span class="text-[10px] opacity-50" data-testid="walkdown.signing.offered" title="Who signed this role last time - tick it to sign for them again">last time</span>`
            : ''
        }
        <input class="input input-xs ml-auto w-40 ${r.on && r.signer.trim() && r.signer.trim() !== mine ? 'input-warning' : ''}"
          data-testid="walkdown.signing.signer" data-i="${i}" ${r.on ? '' : 'disabled'}
          value="${esc(r.signer)}" placeholder="who signs ${esc(r.role)}"
          title="Who accepts in this role. Somebody else's name records their acceptance, with you as who typed it.">
      </label>`,
    )
    .join('');
  const answer = signingAnswer();
  const proxies = answer.filter((a) => a.signer !== mine);
  D.signPanel.innerHTML = `
    <div class="mb-1 text-[12px] font-semibold">Who is signing this walkdown?</div>
    <p class="mb-2 text-[10.5px] leading-relaxed opacity-60">
      Filled in from <code>${esc(whereIdentityLives())}</code>. Change a name to
      record somebody else's acceptance — the run still says you typed it.</p>
    ${rows}
    <p class="mt-1 min-h-[14px] text-[10.5px] leading-relaxed ${proxies.length ? 'text-warning' : 'opacity-50'}"
      data-testid="walkdown.signing.summary">${
        answer.length
          ? proxies.length
            ? `Signing for ${proxies.map((pr) => `${esc(pr.signer)} (${esc(pr.role)})`).join(', ')}, recorded by you.`
            : 'Signing for yourself.'
          : 'Pick at least one role — a walkdown is somebody accepting something.'
      }</p>
    <div class="mt-2 flex justify-end gap-2">
      <button class="btn btn-xs btn-ghost w-28" id="wdp-sign-cancel" data-testid="walkdown.signing.cancel">Cancel</button>
      <button class="btn btn-xs btn-primary w-28" id="wdp-sign-go" data-testid="walkdown.signing.start"
        ${answer.length ? '' : 'disabled'}>Start walkdown</button>
    </div>`;
  D.signPanel.querySelectorAll('input[data-testid="walkdown.signing.role"]').forEach((box) => {
    box.onchange = () => {
      S.signing[Number(box.dataset.i)].on = box.checked;
      buildSignPanel();
    };
  });
  D.signPanel.querySelectorAll('input[data-testid="walkdown.signing.signer"]').forEach((inp) => {
    inp.oninput = () => {
      S.signing[Number(inp.dataset.i)].signer = inp.value;
    };
    // Repainted on blur rather than per keystroke: the summary and the tint
    // would otherwise rebuild the field somebody is still typing into.
    inp.onblur = () => buildSignPanel();
  });
  D.signPanel.querySelector('#wdp-sign-cancel').onclick = closeSigning;
  D.signPanel.querySelector('#wdp-sign-go').onclick = () => {
    const signatures = signingAnswer();
    if (!signatures.length) return;
    closeSigning();
    startWalkdown(signatures);
  };
}

function startWalkdown(signatures) {
  // No role, no sitting (q-0312): the question was asked, and an empty
  // answer is no answer - never engineering's by default.
  if (!signatures?.length) return openSigning();
  // Remembered only to OFFER next time (q-0314); the sitting itself carries
  // the answer that was given.
  store.set(
    PROXY_KEY(),
    signatures.filter((sig) => sig.signer !== whoAmI()),
  );
  // `started` marks the session so pins dropped during it can count as a
  // fail's why and ride into the run record; `threads` collects the notes
  // the feedback box files, per rule. `signatures` is who the sitting is
  // being signed by, answered before it began and carried to the record.
  S.session = {
    verdicts: {},
    threads: {},
    actor: whoAmI(),
    signatures,
    started: new Date().toISOString(),
  };
  saveSession();
  render();
}

/*
 * What this sitting is signing, in a phrase. Silent when it is the ordinary
 * case - your own roles, your own name - because a strip that always says
 * something says nothing; loud when a role is being signed for somebody else,
 * which is the case worth interrupting for.
 */
function signingNote() {
  const sigs = S.session?.signatures ?? [];
  if (!sigs.length) return nothing;
  const mine = recordingHandle();
  const proxied = sigs.some((sig) => sig.signer !== mine);
  // One line under the name, the roles separated by commas (n-0327): a
  // column of roles took more of the strip than the sitting did. A role
  // signed for somebody else says so in its own words.
  return html`<span data-testid="panel.actor-signing" class="block text-[11px] leading-tight ${
    proxied ? 'rounded bg-warning/30 px-1.5 py-0.5 font-semibold' : 'opacity-60'
  }" title="${proxied ? 'Recorded under their name, with yours as who typed it' : 'The roles this sitting signs for'}">${sigs
    .map((sig) => `${sig.role}${sig.signer !== mine ? ` for ${sig.signer}` : ''}`)
    .join(', ')}</span>`;
}

/** The username a sitting's records will carry: the one it was started under. */
const recordingHandle = () => (S.session?.actor ?? '').trim() || whoAmI();
/** And how to read that handle - the same fallback, one place. */
const recordingDisplay = () => {
  const full = (identityOverride.name ?? S.data?.identity?.name ?? '').trim();
  return full || recordingHandle();
};
/*
 * Point at an element on the surface under review, by the anchor that names
 * it. Both surfaces are told and each answers for itself: the design is what
 * you are usually reading a step against, but the same step is about the
 * built page too, and the frame that has no such element simply draws
 * nothing. `null` puts the surfaces back.
 */
/*
 * Where opening a rule takes you on its screen (ADR 0016): its focus, else
 * the first anchor its steps name, else nowhere - the top, as before.
 */
function focusOf(row) {
  if (!row) return null;
  if (row.focus) return row.focus;
  // The rule's own screens first: an anchor of another screen is not on the
  // page opening the rule goes to, so it would ring nothing.
  const own = new Set(row.screens ?? []);
  const mine = (S.data?.storyboard ?? [])
    .filter((s) => own.has(s.id))
    .flatMap((s) => s.anchors ?? []);
  const declared = mine.length ? new Set(mine) : declaredAnchors();
  for (const phase of ['given', 'when', 'then'])
    for (const step of row.steps?.[phase] ?? [])
      for (const m of String(step).matchAll(/`([^`]+)`/g)) if (declared.has(m[1])) return m[1];
  return null;
}

/** Centre the rule's element on both surfaces and ring it, as pin mode does. */
function focusAnchor(element) {
  S.focusTarget = element ?? null;
  // No element still says so: the last rule's ring and scroll are not this one's.
  const msg = { type: 'walkdown:focus', element: element ?? null };
  ghostFrame()?.contentWindow?.postMessage(msg, '*');
  D.appFrame?.contentWindow?.postMessage(msg, '*');
}

let hoverLit = false;
function highlightAnchor(element, scroll = false) {
  const msg = { type: 'walkdown:highlight', element: element ?? null, scroll };
  ghostFrame()?.contentWindow?.postMessage(msg, '*');
  D.appFrame?.contentWindow?.postMessage(msg, '*');
}

/**
 * Take the surface under review to a screen.
 *
 * Framed, walkdown owns the frame and simply navigates it. Docked, the page
 * belongs to the browser and this is a real navigation, which is why the
 * docked layout used to only ever offer the trip rather than make it.
 *
 * Staying on the surface you are on matters: asking for a screen while
 * looking at the design should show you the design of it. Only when that
 * surface has no URL for the screen does it cross over.
 */
/*
 * Whether two addresses are the same page. `bp` is walkdown's own, added on
 * the way out so a prototype page can tell which blueprint it belongs to; it
 * never distinguishes one page from another.
 */
function sameAddress(a, b) {
  if (!a || !b) return false;
  const strip = (u) => {
    try {
      const parsed = new URL(u, location.href);
      parsed.searchParams.delete('bp');
      return parsed.href;
    } catch {
      return String(u);
    }
  };
  return strip(a) === strip(b);
}

/*
 * Whether going from one address to the other only moves within the page.
 * A browser handed the same document with a fragment on it scrolls instead
 * of loading, and fires no load event - so a veil promised for that trip was
 * never taken down, and a hash screen picked from beside its page sat behind
 * "Loading…" for good. Compared raw, `bp` and all, because that is how the
 * browser decides: a different `bp` is a different document and does load.
 */
function withinPage(from, to) {
  if (!from || !to || !String(to).includes('#')) return false;
  try {
    const a = new URL(from, location.href);
    const b = new URL(to, location.href);
    a.hash = '';
    b.hash = '';
    return a.href === b.href;
  } catch {
    return false;
  }
}

/*
 * Is the copy we are running the one the server ships? Only the extension
 * can be stale — a script tag fetches the panel afresh every load — so a
 * delivery that publishes no build hash never claims to be current or not.
 */
const STALE_COPY = () =>
  Boolean(cfg.buildHash && S.data?.panelHash && cfg.buildHash !== S.data.panelHash);

/*
 * And the same question about the other half. The server holds the modules it
 * imported when it started, so an edit to lib/ reaches nobody until it is
 * restarted - and the symptom is never "the server is old", it is a field the
 * running door has never heard of being dropped on the floor and a record
 * saying something nobody chose (n-0227). The server answers it, because it
 * is the only one who can see both its own start and the tree.
 */
const STALE_SERVER = () => Boolean(S.data?.server?.stale);

/*
 * Go to a screen. `pick` is what the screen override should say once we are
 * there: null for every trip walkdown makes on its own (a rule's screen, the
 * blueprint's front door), and the screen's own id when a person chose it in
 * the picker - that choice outranks detection and has to survive arriving,
 * or the radio list snaps back to "Detect from the page" the moment the
 * frame lands (n-0098).
 */
export function goTo(screen, surface = pageSurface(), pick = null, { again = false } = {}) {
  const url =
    screenUrl(screen, surface) ?? screenUrl(screen, surface === 'app' ? 'prototype' : 'app');
  if (!url) return false;
  /*
   * A screen with setup steps is set up before it is loaded (ADR 0017 §2):
   * when the frame is going to its app side and the panel has not already
   * set it up on this target, or when the person asks for it again. A trip
   * anywhere else leaves whatever setup was running, and forgets the last
   * one, because setup runs again whenever the screen being shown changes.
   */
  const toApp = url === screenUrl(screen, 'app');
  const run = toApp ? runOf(screen) : null;
  const setUpFirst =
    Boolean(run) && (again ? run.steps.length + run.missing.length > 0 : needsSetup(screen));
  // A setup that stopped part-way left the frame on a step, not on a screen.
  const astray = Boolean(S.setup && S.setup.state !== 'done');
  /*
   * A screen with nothing to run was never set up, so it keeps nothing: a
   * screen signed in as nobody has a run and no steps (ADR 0018 §3), and
   * arriving on one left the last screen's progress or failure standing
   * over its page.
   */
  const nothingToRun = Boolean(run) && !run.steps.length && !run.missing.length;
  if (setUpFirst || !toApp || !run || nothingToRun) {
    leaveSetup();
    if (!setUpFirst) S.setupFor = null;
  }
  if (setUpFirst) {
    S.frameUrl = url;
    sayAddress();
    hideVeil();
    runSetup(screen, { answers, paint: render }).then((how) => {
      // Stopped, or the person moved on: the cover says why, or nothing is owed.
      if (how === 'failed' || how === 'left' || S.frameUrl !== url) return;
      frameLoading(url, `Loading ${screenLabel(screen)}…`);
      loadFrame(url);
    });
    S.pickedScreen = pick;
    S.ghostOverride = null;
    if (S.protoShare === null) setGhost(false);
    else setFade(S.protoShare);
    render();
    return true;
  }
  /*
   * Already there. Assigning the same address is still a navigation - the
   * page reloads, scroll position and form state go, and on a slow app you
   * watch it rebuild for nothing.
   *
   * Compared without walkdown's own `bp` parameter, which we append so a
   * prototype page knows which blueprint it belongs to. It is bookkeeping,
   * not part of the page's identity, and comparing raw strings made the same
   * page look like a different one the first time we asked for it - so the
   * frame reloaded for a screen it was already showing.
   */
  if (astray || !sameAddress(S.frameUrl, url)) {
    const first = !S.frameUrl;
    const scrollOnly = !astray && withinPage(S.frameUrl, url);
    S.frameUrl = url;
    sayAddress();
    if (!scrollOnly) frameLoading(url, `Loading ${screenLabel(screen)}…`);
    loadFrame(url);
    // The root's first page: the sheet was not drawn until now.
    if (first) syncBareRoot();
  }
  /*
   * The screen override describes where we are going, not where we have
   * been: null for a trip walkdown decided on, and the picked id when a
   * person named the screen. The sketch override always describes the page
   * being left, so it goes either way.
   */
  S.pickedScreen = pick;
  S.ghostOverride = null;
  if (S.protoShare === null) setGhost(false);
  else setFade(S.protoShare);
  render();
  return true;
}

/*
 * Opening a headless rule clears the desk: an opaque cover in walkdown's
 * own colors takes the sheet's place, so the previous screen cannot keep
 * masquerading as the rule's. Covering rather than navigating keeps the
 * application's state intact underneath.
 */
function syncHeadlessCover() {
  const show = S.docked && S.view !== 'list' && isHeadless(S.selected);
  if (!show) {
    S.headlessCover?.remove();
    S.headlessCover = null;
    return;
  }
  if (!S.headlessCover) {
    S.headlessCover = document.createElement('div');
    document.body.appendChild(S.headlessCover);
  }
  const cs = getComputedStyle(D.side);
  S.headlessCover.style.cssText = `position:fixed; top:${stageTop()}px; left:${GAP}px;
    width:calc(100vw - ${W + GAP * 3}px); height:calc(100vh - ${stageTop() + GAP}px);
    z-index:2147482000; border-radius:10px; overflow:hidden;
    background:${cs.backgroundColor}; color:${cs.color};
    box-shadow:0 1px 2px rgba(0,0,0,.28), 0 12px 32px rgba(0,0,0,.34);
    display:flex; align-items:center; justify-content:center; text-align:center;
    font:13px/1.6 system-ui, sans-serif;`;
  // cssText above is wholesale, so the peek's dimming must be re-said here
  // or a repaint mid-peek snaps the cover back to full strength.
  S.headlessCover.style.opacity = S.hideAppOn ? '0.1' : '';
  S.headlessCover.innerHTML = `<div style="max-width:26rem; padding:2rem; opacity:.9">
    <div style="font-size:15px; font-weight:700; margin-bottom:.5rem">No screen belongs to this rule</div>
    It is judged by its checks and recorded behavior, not by looking.<br>
    The page you were reviewing is untouched underneath.</div>`;
}

export function elsewhere(r) {
  const here = currentScreen();
  const want = ruleScreen(r);
  // A headless rule must say so - otherwise whatever is on the desk reads
  // as the rule's screen, and it is not.
  if (!want && isHeadless(r))
    return html`<div class="mt-1.5 text-[11.5px] opacity-60">Headless — no screen belongs to
      this rule, so what is on the desk is beside the point. It is judged by its
      checks and recorded behavior, not by looking.</div>`;
  if (!want || !here || want.id === here.id) return nothing;
  const can = Boolean(
    screenUrl(want, pageSurface()) ?? screenUrl(want, 'app') ?? screenUrl(want, 'prototype'),
  );
  return html`<div class="mt-1.5 text-[11.5px] opacity-60">This rule is on
    <b>${want.id}</b>; you are on <b>${here.id}</b>.
    ${can ? html`<button class="link link-primary" data-goscreen="${want.id}">Go there</button>` : nothing}</div>`;
}

/*
 * A refusal, put where the person who triggered it is looking. Two composers
 * can file a note now, each with its own line to say why one was refused, and
 * a message printed into the box you are not looking at is a message nobody
 * reads. Falls through to a toast when neither box is on screen.
 */
/** A pin dropped on this rule since the session began — the other way to say why. */
const pinnedThisSession = (rule) =>
  (S.data?.threads ?? []).some(
    (t) =>
      t.anchor?.rule === rule && S.session?.started && duringSession(t.created, S.session.started),
  );

/*
 * One verdict, from either pair of buttons. Lives in the shell rather than
 * the pane because a verdict moves the session and can move the surface -
 * pass advances to the next rule owed, which is a trip.
 */
async function giveVerdict(status) {
  {
    {
      const rule = S.selected?.rule;
      if (!rule) return; // Skip is only offered on an open rule
      /*
       * Not `trim()`: it leaves the format characters, and a single U+200B
       * looked exactly like an empty box while opening the gate (n-0203).
       * `saysSomething` asks whether a reader could see anything; the text
       * that gets filed is still every character the person typed.
       */
      const text = saysSomething(S.verdictNote) ? String(S.verdictNote).trim() : '';
      // A refusal is work nobody can act on until it says why. Refine's why
      // is the text itself; a fail's may also be a pin on the page.
      if (status === 'refining' && !text)
        return sayVerdict('Refine is the feedback — write what should change first.');
      if (status === 'fail' && !text) {
        await load(); // a pin may have landed since the last paint
        if (!pinnedThisSession(rule)) {
          /*
           * The refusal names both ways to give a why and switches neither
           * on. Arming pin mode here made the panel decide how you were
           * going to answer - and for a reviewer who writes rather than
           * pins, every fail left a mode behind to notice and turn off,
           * which is a tax on the commonest verdict in a hard sitting.
           */
          sayVerdict(
            'A fail needs a why — write it in the box, or turn on Pin mode and drop it on the page.',
          );
          return;
        }
      }
      if (text) {
        /*
         * The why goes into the rule's conversation (ADR 0006 §2): a reply
         * on the live note if there is one - reopened, since a fail or a
         * send-back means the agent is owed it again - and a fresh note
         * only when nothing is live. A pass with words is a reply too.
         */
        const tid = await sayOnRule(rule, text, {
          reopen: status === 'fail' || status === 'refining',
        });
        if (!tid) return; // the refusal is on screen; verdict stays unrecorded
        if (!(S.session.threads[rule] ??= []).includes(tid)) S.session.threads[rule].push(tid);
        saveSession();
      }
      S.session.verdicts[rule] = status;
      saveSession();
      S.verdictNote = '';
      S.verdictSay = '';
      // A pass or approval moves you on; fail and refine keep you here, so
      // the reason can be written or pinned where the rule is. Staying put
      // is the whole of it - pin mode is a tool you reach for, not a mode a
      // verdict puts you in.
      // A skip moves you on too: it is stepping past, said out loud.
      if (status === 'pass' || status === 'approved' || status === 'skipped') {
        const next = nextOwed();
        if (next) {
          open(next.rule);
          load();
          return;
        }
        S.view = 'list';
      }
      await load(); // pull the new thread into the lists and repaint
    }
  }
}

/*
 * `sticky` for a toast that asks something: a question that disappears after
 * four seconds is worse than no question. `on` wires its buttons by their
 * data-sitting name, so the caller says what each choice does rather than
 * reaching back into the DOM for it.
 */
/*
 * Carry on where the sitting left off: the next rule still owing a verdict.
 * A sitting resumed from disk lands here too - the draft survives crossing to
 * another blueprint and back, so "continue" is a real offer rather than a
 * word for "start over".
 */
/*
 * The next rule still owing a verdict AFTER the one you are on, wrapping to
 * the top - never simply the first. The first was a trap: step past a rule
 * you cannot judge yet, judge the one after it, and the pass carried you
 * straight back to the one you stepped over, every time (q-0237, Topher,
 * 2026-09-07). Nothing is skipped by this - an owed rule stays owed and
 * comes round again - it just comes round after the others.
 */
function nextOwed() {
  const owed = owedRows();
  if (!owed.length) return null;
  const here = S.view === 'detail' ? (S.selected?.rule ?? null) : null;
  const order = orderedRows().map((r) => r.rule);
  const at = here ? order.indexOf(here) : -1;
  const after = owed.find((r) => order.indexOf(r.rule) > at);
  return after ?? owed[0];
}

/*
 * The open rule still owing a verdict, with none given this sitting - the
 * one Continue must not walk past. A fresh sitting opened on the first owed
 * rule, and Continue pressed a few times walked the whole board with
 * nothing recorded, which read as skipping without Skip (n-0327). Now the
 * only ways past such a rule are a verdict and Skip.
 */
const unjudgedHere = () =>
  S.view === 'detail' &&
  S.selected &&
  needsYou(S.selected.rule) &&
  !S.session?.verdicts?.[S.selected.rule]
    ? S.selected.rule
    : null;

function continueWalkdown() {
  if (unjudgedHere()) return; // the control is disabled; a stray call stays put too
  const next = nextOwed();
  if (!next) {
    S.view = 'list';
    render();
    // Nothing owed is the good end of a walk, not an error.
    return toast(
      'Nothing left owing a verdict in this blueprint — <b>Finish walkdown</b> records the sitting.',
      { tone: 'success' },
    );
  }
  open(next.rule);
}

/** Append the session to the runs ledger — the same write the viewer makes. */
async function finishWalkdown() {
  // A double-click on Finish must not append the same record twice - but a
  // refused or failed attempt must hand the button back, or one hiccup
  // silently bricks Finish for the rest of the session.
  if (S.session.posting) return;
  S.session.posting = true;
  // Each verdict carries its why: the notes the feedback box filed, plus
  // any pins dropped on the rule during this session.
  const results = Object.entries(S.session.verdicts).map(([rule, status]) => {
    const pins = (S.data?.threads ?? [])
      .filter((t) => t.anchor?.rule === rule && duringSession(t.created, S.session.started))
      .map((t) => t.id);
    const threads = [...new Set([...(S.session.threads?.[rule] ?? []), ...pins])];
    return { rule, status, ...(threads.length && { threads }) };
  });
  if (!results.length) {
    S.session = null;
    dropLoadsInFlight();
    saveSession();
    render();
    return;
  }
  const actor = (S.session.actor ?? '').trim();
  if (!actor || actor === 'agent') {
    S.session.posting = false;
    toast('A walkdown is recorded under a person’s name — set it in Settings (the gear).', {
      tone: 'error',
    });
    openActorSettings();
    return;
  }
  try {
    const res = await fetch(api('/api/walkdowns'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        actor,
        target: 'local',
        results,
        signatures: S.session.signatures ?? null,
      }),
    });
    const out = await res.json();
    if (!res.ok) {
      S.session.posting = false;
      return toast(`Not recorded: ${esc(out.error ?? 'request failed')}`, { tone: 'error' });
    }
    S.session = null;
    dropLoadsInFlight();
    // The discard has landed before the ledger is read again: otherwise the
    // reload can find the draft this Finish just cleared, written late by
    // the verdict before it, and restore the sitting that just ended.
    await saveSession();
    S.view = 'list';
    selectRow(null);
    await load();
    /*
     * What LANDED, not what was sent. The door answers with the signatures it
     * actually filed for exactly this reason, and the panel used to throw
     * that away and report a count - so three sittings recorded something
     * nobody chose and each was found later by reading JSON on disk
     * (n-0226). A signature missing from this sentence is a signature
     * missing from the ledger, in the second it happens.
     */
    const filed = out.signatures?.length
      ? out.signatures.map((sig) => `${esc(sig.role)} (${esc(sig.signer)})`).join(', ')
      : out.roles?.length
        ? out.roles.map((r) => esc(r)).join(', ')
        : 'no role stated — the ledger reads it as engineering';
    // And the threads those passes closed on your behalf (ADR 0005): said
    // here, in the same breath as the verdicts, so nothing was accepted
    // that you did not hear about.
    const closed =
      Array.isArray(out.closed) && out.closed.length
        ? ` — verified ${out.closed.length} thread${out.closed.length === 1 ? '' : 's'} (${out.closed.map((id) => esc(id)).join(', ')})`
        : '';
    const accepted =
      Array.isArray(out.accepted) && out.accepted.length
        ? ` — accepted the design on ${out.accepted.map((id) => esc(id)).join(', ')}, since every rule on its screen is approved`
        : '';
    toast(
      `Recorded ${results.length} verdict${results.length === 1 ? '' : 's'} as <b>${esc(out.run_id)}</b> — ${filed}${closed}${accepted}`,
      { tone: 'success' },
    );
  } catch {
    S.session.posting = false;
    toast('walkdown server unreachable — nothing recorded.', { tone: 'error' });
  }
}

function selectRow(row) {
  if ((row?.rule ?? null) !== (S.selected?.rule ?? null)) {
    S.verdictNote = '';
    S.verdictSay = '';
    S.composerSay = '';
    S.ruleShots = [];
  }
  S.selected = row ?? null;
}

export function open(ruleId) {
  selectRow(S.data.rows.find((r) => r.rule === ruleId) ?? S.selected);
  S.view = 'detail';
  /*
   * A walkdown is a sequence of deep links, so opening a rule goes to the
   * screen it is about — but only framed, where walkdown owns the surface
   * and moving it costs nothing. Docked, every move is a real page load that
   * takes the panel down with it, so browsing the rule list would mean
   * reloading the application on every click; there the trip stays something
   * you ask for, on the rule itself.
   *
   * Either way, never when the rule is about the screen you are already on:
   * re-navigating throws away the page's state for nothing.
   */
  /*
   * A new rule starts at its top. lit updates the pane in place, which is what
   * keeps a repaint from throwing away where you were reading - and is exactly
   * why a DIFFERENT rule arrived scrolled to the last one's position, so
   * pressing Pass after reading the steps left you looking at the middle of a
   * rule you had not read (n-0233).
   */
  const toTop = () => {
    const pane = D.host?.querySelector('.wdp-detail');
    if (pane) pane.scrollTop = 0;
  };
  const want = ruleScreen(S.selected);
  // Told now for a screen already in the frame; a page still on its way is
  // told when it says it is ready.
  focusAnchor(focusOf(S.selected));
  // A proposed version is what the rule is judged against (ADR 0015 §6), so
  // it comes up once the screen is in hand.
  S.raiseProposed = want && proposedShown(want) ? want.id : null;
  if (want && want.id !== currentScreen()?.id && (goTo(want) || showProposal(want))) return toTop();
  render();
  toTop();
}

/** The prototype for this screen, laid over the running app. */
/**
 * The ghost's geometry, said outright in pixels — the stage and the framed
 * copy inside it. Kept apart from building the ghost so a window resize
 * re-measures rather than reloading the page in there.
 */
function sizeGhost() {
  const frame = ghostFrame();
  if (!S.ghost || !frame) return;
  const { availW, availH } = frameSpace();
  // At a preset the ghost lays out at that width too, scaling down whole
  // when the stage is narrower - the same rule the app frame follows.
  const gs = S.ghostWidth ? Math.min(1, availW / S.ghostWidth) : 1;
  const pageH = availH;
  S.ghost.style.width = `${availW}px`;
  S.ghost.style.height = `${availH}px`;
  S.ghost.style.alignItems = S.ghostWidth ? 'flex-start' : 'center';
  frame.style.width = `${S.ghostWidth || availW}px`;
  frame.style.height = `${gs < 1 ? pageH / gs : pageH}px`;
  frame.style.transform = gs < 1 ? `scale(${gs})` : '';
  frame.style.transformOrigin = 'top center';
  /*
   * The same corner as the app frame, at the same size on screen: the app
   * frame says 10px in its own scaled pixels (10 / scale) and this sheet
   * lies exactly over it, so a square-cornered ghost mid-fade showed a
   * notch of the other sheet at every corner (Topher, 2026-09-18).
   */
  frame.style.borderRadius = `${10 / gs}px`;
  frame.style.maxWidth = 'none';
  frame.style.maxHeight = 'none';
  frame.style.flex = 'none';
}

export function setGhost(on) {
  if (!on) {
    S.ghost?.remove();
    S.ghost = null;
    S.ghostSrc = null;
    S.ghostReady = false; // whatever was in there is gone with it
    S.ghostOverride = null; // the detour ends with the overlay
    S.protoShare = null; // and the dial goes back to following the page
    paintGhostReach(); // the page takes the pointer back
    render();
    return;
  }
  const screen = screenById(S.ghostOverride) ?? currentScreen();
  const src = ghostSource(screen);
  if (!src) return;
  const url = src.url ?? api(src.path);
  /*
   * The copy is kept between looks. Swapping surfaces used to tear the ghost
   * down and load it again on the way back, which is a fresh page load - and
   * a visible flash - every time you compare. What actually invalidates it is
   * the source changing: another screen, another surface, a viewport preset
   * that lays the page out differently. Those all arrive here as a different
   * url or through a deliberate teardown; a plain toggle does not, so a
   * plain toggle is now instant. The page in there is as old as the last
   * load, which is the trade: a reload of walkdown refreshes it.
   */
  if (S.ghost && S.ghostSrc === url) {
    sizeGhost();
    S.ghost.style.opacity = S.ghostOpacity;
    paintGhostReach();
    render();
    return;
  }
  S.ghost?.remove();
  S.ghostReady = false;
  S.ghostSrc = url;
  // The stage owns the opacity so the backdrop fades with the prototype: at
  // full strength the app is properly covered, not blended into. The
  // checkerboard says "nothing is here" where the prototype does not reach,
  // so an uncovered strip never reads as design. Inline styles: this element
  // is in the host document, where our stylesheet has no reach.
  S.ghost = document.createElement('div');
  // Named so a probe can measure the element the fade is actually set on -
  // opacity is not inherited, and the iframe inside reads 1 forever.
  S.ghost.dataset.walkdownGhost = '';
  if (src.proposed) S.ghost.dataset.walkdownProposed = '';
  /*
   * The box is stated in pixels, not left to the four insets to work out.
   * An inset-sized box has collapsed before - back when this rode in the
   * browser's top layer, whose popover rules size to fit-content - and a
   * collapsed ghost shows a corner of the design over a full-size app,
   * which reads as the design being cut off. The app frame has always said
   * its size outright; so does this.
   */
  const box = frameSpace();
  /*
   * No z-index of its own, on purpose. It used to carry one from when it was
   * an overlay in the host document, and inside the shadow root that number
   * stopped meaning "above the app" - the app frame is in the page, and the
   * shell that holds this is above all of it - and started
   * meaning "above walkdown's own chrome". The bar's popovers (the screen
   * picker, the desk tuner) hang off an unpositioned wrapper and paint at
   * z-index auto and a ghost at 2147482000 buried them: the picker opened
   * under the design and reads as a button that does nothing (n-0107).
   * Left to auto, painting follows DOM order inside the root - ghost first,
   * chrome after - which is the ordering the insert below is written for.
   */
  S.ghost.style.cssText = `position:fixed; top:${stageTop()}px; left:${GAP}px; bottom:${GAP}px;
    right:${W + GAP * 2}px; border-radius:10px; overflow:hidden;
    width:${box.availW}px; height:${box.availH}px; max-width:none; max-height:none;
    min-width:0; min-height:0; margin:0; border:0; padding:0;
    pointer-events:none; display:flex; align-items:center; justify-content:center;
    background-color:#e9ecf0;
    background-image:
      linear-gradient(45deg, #d5dae1 25%, transparent 25%),
      linear-gradient(-45deg, #d5dae1 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, #d5dae1 75%),
      linear-gradient(-45deg, transparent 75%, #d5dae1 75%);
    background-size:22px 22px; background-position:0 0, 0 11px, 11px -11px, -11px 0;
    opacity:${S.ghostOpacity};`;
  // An iframe is a replaced element: insets alone leave it at its intrinsic
  // 300x150, so the size is explicit.
  const frame = document.createElement('iframe');
  frame.style.cssText = `border:0; background:#fff;
    box-shadow:0 0 0 1px rgba(20,25,40,.14), 0 10px 40px rgba(20,25,40,.18);`;
  frame.src = url;
  /*
   * A surface carrying walkdown announces itself while it parses, so by the
   * time the frame has loaded the answer is in. Nobody there means the ghost
   * cannot be pinned, and pin mode must not stay armed over it — a pin would
   * land on the page hidden underneath the one being looked at.
   */
  frame.addEventListener('load', () => {
    if (S.ghostReady) return;
    if (S.ghostOpacity === 1) PIN.set(false);
    renderBar();
  });
  S.ghost.appendChild(frame);
  // Built while the panel is put away, it must be built full-bleed: the box
  // stated at creation is the docked one.
  placeGhost(S.docked);
  /*
   * A proposed version is a person's to accept, so it wears the colour of a
   * person's turn (ADR 0015 §6): a dashed ring of the warning yellow round
   * the page - dashed, so it is never read as the solid ring that means
   * "this is the build" - and a corner label that opens the screen's design
   * request, the one place it is accepted or sent back.
   */
  if (src.proposed) {
    // Read off the bar: the ghost sits outside the element the theme is set
    // on, so a var() here would find nothing and fall back.
    const themed = getComputedStyle(D.bar);
    const warn = themed.getPropertyValue('--color-warning').trim() || '#d97706';
    const onWarn = themed.getPropertyValue('--color-warning-content').trim() || '#fff';
    const ring = document.createElement('div');
    ring.dataset.testid = 'panel.proposed-frame';
    ring.setAttribute('aria-hidden', 'true');
    ring.style.cssText = `position:absolute; inset:4px; z-index:1; pointer-events:none;
      border:2px dashed ${warn}; border-radius:10px;`;
    const label = document.createElement('a');
    label.dataset.testid = 'panel.proposed-label';
    label.textContent = 'Proposed \u2014 yours to accept';
    label.title = src.request
      ? `Open design request ${src.request} to accept it or send it back`
      : 'No design request names this version yet';
    label.href = '#';
    label.style.cssText = `position:absolute; left:0; bottom:0; z-index:2; pointer-events:auto;
      padding:3px 10px; font:700 10.5px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace;
      letter-spacing:.08em; text-transform:uppercase; color:${onWarn}; background:${warn};
      border-top-right-radius:6px; text-decoration:none; cursor:pointer;`;
    label.addEventListener('click', (e) => {
      e.preventDefault();
      if (src.request) openThreadView(src.request);
    });
    S.ghost.append(ring, label);
  }
  /*
   * Into the panel's own shadow root, ahead of the chrome, rather than into
   * the page beside it. The shell already sits above the framed app, so
   * riding inside it puts the design over the app for free, and plain DOM
   * order inside one shadow root keeps the chrome above the design it is
   * ghosting. It used to be an ordering in the browser's top layer instead,
   * and promoting two elements there in sequence left the panel's rule list
   * unable to receive a wheel event at all until a reload (n-0086); a fade
   * slider dying mid-drag was the same failure (n-0068).
   */
  D.sr.insertBefore(S.ghost, D.host);
  paintGhostReach();
  render();
}

/*
 * ---- the ghosted surface, when it is the one you are looking at ---------
 *
 * A ghost at full strength is not an overlay any more, it is the view. So
 * when pin mode is on and the fade has landed there, the ghost stops being
 * click-through and the copy of walkdown inside it does the pinning — the
 * same framed conversation the old viewer had with its two panes, which is
 * why the embed already speaks it and nothing in there needed changing.
 */
const ghostFrame = () => S.ghost?.querySelector('iframe') ?? null;

function pinsForScreen(id) {
  if (!id) return [];
  return (
    (S.data?.threads ?? [])
      // A redline is filed closed and is drawn all the same: it says why the
      // build leaves the design at this element (ADR 0015 §4).
      .filter(
        (t) => t.anchor?.screen === id && (!TERMINAL.includes(t.status) || t.reason === 'redline'),
      )
      .map((t) => ({
        id: t.id,
        kind: t.kind,
        reason: t.reason ?? null,
        author: t.author ?? null,
        created: t.created ?? null,
        design: t.design ?? null,
        build: t.build ?? null,
        status: t.status,
        element: t.anchor?.element,
        offset: t.anchor?.offset,
        position: t.anchor?.position,
        surface: t.anchor?.surface,
        viewport: t.anchor?.viewport,
        // What it is about, for the tooltip: a pin should say where it belongs
        // before you spend a click finding out.
        rule: t.anchor?.rule ?? null,
        screen: t.anchor?.screen ?? null,
        body: t.body,
        replies: t.replies ?? [],
      }))
  );
}

/*
 * Whether the ghost currently takes the pointer instead of passing it through.
 *
 * Fully faded to the ghost, it does - whether or not pin mode is on. The
 * surface in front is the one you are looking at, and looking at a surface
 * includes resting on its pins and clicking one open; pin mode only decides
 * whether a click PLACES a pin. It used to take the pointer only while pin
 * mode was armed, so at full fade the prototype's pins were scenery and the
 * pointer fell through to an app you could not see (q-0285, n-0306).
 */
const ghostHasReach = () => Boolean(S.ghost) && S.ghostOpacity === 1;

/*
 * Who takes the pointer, both sheets at once. Part-way between, neither
 * does: the two surfaces are on screen together and a hover or a click
 * cannot say which one it meant (n-0306). The app frame is in the host
 * document, so this is an inline style the way the ghost's is.
 */
function paintGhostReach() {
  if (S.ghost) S.ghost.style.pointerEvents = ghostHasReach() ? 'auto' : 'none';
  if (D.appFrame) D.appFrame.style.pointerEvents = midFade() ? 'none' : '';
}

/*
 * What the copy inside the ghost needs in order to behave: which screen it
 * is showing, which surface it counts as, whether pinning is live, and the
 * pins already on that screen. Same message the viewer sent its panes.
 */
function pushContext(frame, surface, pinMode) {
  const sc = screenById(S.ghostOverride) ?? currentScreen();
  frame?.contentWindow?.postMessage(
    {
      type: 'walkdown:context',
      screen: sc?.id ?? null,
      surface,
      pinMode,
      pins: pinsForScreen(sc?.id),
      // Who is recording, so the pin form knows whether a redline is theirs to file.
      identity: S.data?.identity ?? null,
      /*
       * Which blueprint a pin from this surface files against. The embed in a
       * frame is on somebody else's page - there is no script tag there to
       * carry a blueprint - so the panel tells it, and the server no longer
       * has to work it out from the address (ADR 0001 §12). It always has an
       * answer by the time it draws anything.
       */
      bp: S.BP || null,
    },
    '*',
  );
}

/*
 * Both surfaces are told, and only one of them is armed: whichever is in
 * front. Two live pin modes would mean a click landing twice, or landing on
 * the one you are not looking at.
 */
function pushContexts() {
  // Placing needs walkdown running inside the copy; reaching its pins does not.
  pushContext(ghostFrame(), ghostSurface(), PIN.isOn() && ghostHasReach() && S.ghostReady);
  if (D.appFrame) pushContext(D.appFrame, pageSurface(), PIN.isOn() && !ghostHasReach());
}

/** Which surface a message came from, or null if it is not one of ours. */
function surfaceOfSource(src) {
  if (!src) return null;
  if (src === ghostFrame()?.contentWindow) return ghostSurface();
  if (D.appFrame && src === D.appFrame.contentWindow) return pageSurface();
  return null;
}

/*
 * Is the keystroke going somewhere that wants letters? e.target is retargeted
 * to the shadow host for anything typed inside the panel, so a tagName test
 * on it sees a DIV and every "g" in a reply body used to flash the ghost.
 * composedPath()[0] is the element actually being typed into, on either side
 * of the boundary.
 */
const typing = (e) => {
  const el = e.composedPath?.()[0] ?? e.target;
  return /^(INPUT|TEXTAREA|SELECT)$/.test(el?.tagName ?? '') || el?.isContentEditable === true;
};

/*
 * Whose page is this? By key, never by id: two listed blueprints may share a
 * name, and the one this page belongs to is one directory, not one name
 * (n-0173). False when the server could not say.
 */
async function askWhose(here) {
  let whose;
  try {
    whose = await (await fetch(api(`/api/whose?url=${encodeURIComponent(here)}`))).json();
  } catch {
    return false;
  }
  S.claimants = (whose?.matches ?? []).filter((m) => S.blueprints.some((pr) => pr.key === m.key));
  return true;
}

/*
 * Three questions, asked once each and then not again: is there a server,
 * whose page this is, and then the actual work. A script tag has already
 * answered the second, so it goes straight past both gates.
 */
export async function start() {
  let payload;
  try {
    let res = await fetch(api('/api/blueprint'));
    /*
     * A blueprint key belongs to the server that answered with it. walkdown's
     * own served review page bakes in the key of the server that served it,
     * so typing a second server's address carried the first one's key across:
     * that server answered 404, and the panel fell back to the screen for
     * having no server at all while a live one held two blueprints (n-0265).
     * A key this server does not have is not a reason to say there is no
     * server - it is a reason to ask this one without it.
     */
    if (!res.ok && S.BP) {
      S.BP = null;
      sayAddress();
      res = await fetch(api('/api/blueprint'));
    }
    payload = await res.json();
  } catch {
    S.phase = 'connect';
    return renderGate();
  }
  S.blueprints = payload.blueprints ?? [];
  S.servedRoot = payload.root ?? null;
  // The blueprint this panel opened, remembered from the first answer (q-0301);
  // load() compares every later answer against it.
  S.openedBlueprint ??= payload.key ?? null;
  /*
   * Named by key from here on. A short id in the address answers the same
   * as its key while it is unambiguous, but everything below - the marks on
   * the Blueprints tab, the project it belongs to, the address itself -
   * compares by key, and the key is the one spelling that never becomes
   * ambiguous when a second project brings the same id.
   */
  if (S.BP && payload.key && S.BP !== payload.key) {
    S.BP = payload.key;
    sayAddress();
  }
  /*
   * Framed, the page under review is the one in the frame, not walkdown's own
   * address - asking about ourselves would answer about nothing.
   */
  const here = S.frameUrl ?? location.href;
  /*
   * Standing at the walkdown server's own root, with nothing framed, there is
   * no page to route from: what is on screen is walkdown, not an application.
   * That is the modal's sixth case, and it is the same modal (ADR 0001 §7).
   */
  const atRoot = atServerRoot();
  /*
   * Ask the page. A blueprint that claims this address is a fact about where
   * you are, and it is the ONLY thing that decides on its own - the count of
   * what a folder holds never was evidence (n-0256, n-0258, n-0260, n-0261),
   * and a remembered pick is a fact about what you chose somewhere else.
   *
   * The answer is a LIST. Several blueprints may claim one page since ADR
   * 0001, and the panel never narrows a list to one by ranking: that is
   * walkdown deciding whose page you are on, which is the fault four judgings
   * removed this week.
   */
  /*
   * Asked whenever there is a page, not only when nothing is open yet. The
   * list is a fact about the address; what changes once a blueprint is set is
   * only that nothing below ROUTES on it. Asked only at boot, a cross dropped
   * it and the switcher then named the page it had just been asked about and
   * said nothing claimed it (n-0282), and the Blueprints tab lost its marks
   * after a pick (n-0281).
   */
  S.claimants = [];
  if (!atRoot && !(await askWhose(here))) {
    /*
     * It answered /api/blueprint a moment ago and cannot answer this, so it
     * is not a server the panel can work through. There is no second way to
     * find out whose page this is, and no honest screen to draw without an
     * answer - every one of them would be asserting the thing that could
     * not be found out. So this is the server's problem, and it says so.
     */
    S.phase = 'connect';
    return renderGate();
  }
  /*
   * The routing table, in the order ADR 0001 §7 sets it out. Each row here is
   * one line of that table, and there is no row where the panel picks between
   * two projects' claims for you.
   */
  if (!S.BP) {
    const projectsClaiming = [
      ...new Set(S.claimants.map((m) => projectIdOf(S.blueprints.find((pr) => pr.key === m.key)))),
    ];
    if (S.claimants.length === 1) {
      // One claimant: open it, activate its project, say nothing.
      S.BP = S.claimants[0].key;
      S.project = projectsClaiming[0] ?? null;
      sayAddress();
    } else if (S.claimants.length > 1 && projectsClaiming.length === 1) {
      /*
       * Several, all in one project. The project is not in doubt, so the panel
       * loads it and shows its blueprints with a notice saying how many claim
       * this page - a question worth asking, and asked where the answer is.
       */
      S.project = projectsClaiming[0];
      S.phase = 'choose';
      return renderGate();
    } else {
      /*
       * Nothing claims it, or several projects do, or there is no page to
       * route from. One modal for all three: they are one question - which
       * project am I working in - and three screens asking it were three
       * places for the answer to differ.
       */
      S.project = null;
      S.picking = true;
      S.phase = 'choose';
      return renderGate();
    }
  } else {
    S.project = projectIdOf(S.blueprints.find((pr) => pr.key === S.BP)) ?? S.project;
  }
  S.phase = 'ready';
  S.data = S.BP ? await (await fetch(api('/api/blueprint'))).json() : payload;
  if (S.target === undefined) await restoreTarget();
  applyTarget();
  // Every clock in the panel reads in the zone the person declared (n-0290).
  MSG.zone = S.data?.identity?.timezone ?? null;
  await loadSeen();
  await loadScreensView();
  await restoreSession();
  /*
   * The address named a rule or a thread (`?rule=`, `?thread=` on
   * walkdown's own page): open it, once. A link from outside the panel - an
   * id beside a pin, a run record pasted somewhere - has nowhere else to
   * arrive. A thread opens on its rule's detail so Back lands somewhere
   * sensible; an id the board does not know says so rather than opening
   * nothing.
   */
  const asked = cfg.open;
  if (asked && !S.openedFromAddress) {
    S.openedFromAddress = true;
    if (asked.thread) {
      const th = (S.data?.threads ?? []).find((x) => x.id === asked.thread);
      if (th?.anchor?.rule) open(th.anchor.rule);
      openThreadView(asked.thread);
    } else if (asked.rule) {
      if (S.data?.rows?.some((r) => r.rule === asked.rule)) open(asked.rule);
      else toast(`No rule ${esc(asked.rule)} here.`, { tone: 'error' });
    }
  }
  /*
   * At walkdown's own root with a blueprint named and no page framed, the
   * board is up and the sheet is empty. A pick from the modal lands on the
   * front door; an address that already names the blueprint - a reload of
   * that same tab - came back to the empty sheet instead, because only the
   * pick asked for the trip (Topher, 2026-09-18). Both name a blueprint and
   * no page, so both go.
   */
  if (atServerRoot() && !S.frameUrl && S.BP) S.jumpOnLoad = true;
  if (S.jumpOnLoad) {
    S.jumpOnLoad = false;
    /*
     * Only when the blueprint you have just chosen says nothing about the
     * page you are on. If it does cover this page, you are already where the
     * choice meant to put you, and moving would be the panel overruling you.
     * The front door is the storyboard's `default_screen`, or failing that
     * the first screen with a page.
     */
    const first = defaultScreen();
    if (first && !currentScreen()) {
      /*
       * Three deliveries, two answers. Framed, walkdown owns the frame and
       * can simply take you there. Docked BY THE EXTENSION it can go too:
       * the content script matches every URL, so walkdown is waiting on the
       * other side. Docked by a script tag it cannot - navigating unloads
       * the very script drawing this panel, and you would arrive at the
       * other site with no walkdown at all, which is what used to happen.
       * Only that last case offers the trip instead of taking it.
       */
      if (goTo(first)) return;
    }
  }
  render();
  /*
   * And tell the surfaces, exactly as a reload does. The frame announces
   * itself the moment it lands, which is well before this first fetch comes
   * back - so every context pushed from that announcement carried no
   * storyboard, no screen, and therefore no pins, and nothing pushed one
   * again. The page under review sat there with its pins invisible until
   * something unrelated happened to repaint them.
   */
  pushContexts();
}

/*
 * What the panel draws before there is a blueprint: no server, or a project whose
 * blueprints you have not picked between yet. The third screen - the project
 * modal - is drawn over the top of whatever this leaves behind, so it is not
 * a phase and does not belong here.
 */
function renderGate() {
  renderBar();
  syncProjectModal();
  syncBareRoot();
  if (S.phase === 'connect') {
    put(
      html`
      <div class="flex flex-1 flex-col justify-center gap-3 p-5">
        <div class="flex flex-col gap-3" data-testid="start.message">
          <div class="text-[15px] font-semibold">No blueprints open</div>
          <p class="text-[12.5px] leading-relaxed opacity-60">A browser tab cannot read your
            filesystem, and walkdown both reads blueprints and writes threads and run records back
            to them. So it works through a small local server, which answers for every blueprint
            registered on this machine.</p>
          <!-- The build's words won over the drawing's (q-0266), brought up
               to date with ADR 0003: nothing is served from a directory any
               more. Register once, from the project; serve from anywhere. -->
          <p class="text-[12.5px] leading-relaxed opacity-60">Register a blueprint once, from its
            project — <code>walkdown blueprints new</code> for a new one, <code>walkdown blueprints import &lt;path&gt;</code>
            for one that exists — and then, from anywhere:</p>
        </div>
        <code class="rounded-box bg-base-200 px-3 py-2 text-[12px]">walkdown serve</code>
        <!-- The Blueprints tab's row, drawn here too. It used to be a second
             copy of the markup with the same ids and no handler, so the
             button on the one screen whose job is reaching a server did
             nothing at all (n-0236). -->
        ${serverRow('sm', { caption: true })}
        <p class="text-[11.5px] opacity-40">Every blueprint registered on this machine is listed here.</p>
      </div>`,
      D.side,
    );
    return;
  }
  /*
   * The modal is up and nothing is chosen yet. The panel has nothing true to
   * say until it is, and a panel reciting a state it is not in - "not
   * connected" while connected, "which blueprint?" while the modal asks which
   * project - is worse than an empty one (n-0276). So one line, no tabs. It
   * is a fallback rather than the design: what a reviewer reads if the blur
   * over it does not paint.
   */
  if (S.picking && !S.project) {
    put(
      html`<div class="flex flex-1 items-center justify-center p-6 text-center text-[12.5px] opacity-50"
        data-testid="start.pick-a-project">Please select a project…</div>`,
      D.side,
    );
    return;
  }
  /*
   * Several blueprints in one project claim this page, or you crossed to a
   * project holding more than one. Either way the question is which of THIS
   * project's blueprints, and the Blueprints tab is where that is answered -
   * so this is that pane, with the reason it is being shown said out loud.
   *
   * Counted within THIS project, not across the page. Crossing to another
   * project once kept the old count and the pane said "2 blueprints in this
   * project claim this page" over a list where none did (n-0273). The count
   * is only a reason when it is about the blueprints being listed.
   */
  const claimed = S.claimants.filter(
    (m) => projectIdOf(S.blueprints.find((pr) => pr.key === m.key)) === S.project,
  ).length;
  put(
    html`
    <div class="p-4 pb-1">
      <div class="text-[15px] font-semibold">Which blueprint?</div>
    </div>
    <div class="flex-1 overflow-y-auto">${blueprintsPane({
      server: false,
      // One claimant is never the reason: the panel opens that one unasked
      // (n-0293), so the question here is which of the project's several -
      // the same sentence as none claiming (n-0273).
      notice:
        claimed > 1
          ? `${claimed} blueprints in this project claim this page. Nothing is remembered — walkdown asks each time rather than choosing for you.`
          : 'This project holds more than one blueprint. Pick the one you are reviewing against.',
    })}</div>`,
    D.side,
  );
}

/*
 * The project modal, drawn over everything the panel has. It is an element of
 * its own rather than a pane inside the sidebar because it must cover the
 * chrome as well as the page (Topher, 2026-09-09): crossing projects is not a
 * thing that happens in a corner of a board belonging to the project you are
 * leaving.
 */
function syncProjectModal() {
  if (!D.projectModal) return;
  D.projectModal.style.display = S.picking ? 'block' : 'none';
  if (!S.picking) return put(nothing, D.projectModal);
  const framed = S.frameUrl ?? null;
  const here = !framed && originOf(S.SERVER) === location.origin ? null : (framed ?? location.href);
  put(projectModal({ here, closable: projectModalClosable() }), D.projectModal);
}

/*
 * The modal can be put away only when there is a board to give back: opened
 * as the switcher from the bar, or over a project already chosen. At the
 * root, or on a page nothing claims, it is the whole screen and stays.
 */
function projectModalClosable() {
  return S.phase === 'ready' || Boolean(S.project);
}

function closeProjects() {
  S.picking = false;
  if (S.phase === 'ready') return render();
  renderGate();
}

/*
 * Standing at the walkdown server's own root, with nothing framed: what is on
 * screen is walkdown, not an application, so there is no page to route from.
 * Every delivery that frames a page says so before boot; only walkdown's own
 * review page, opened with no fragment, arrives here.
 */
function atServerRoot() {
  return !S.frameUrl && originOf(S.SERVER) === location.origin;
}

/*
 * The root before anything is picked. The rule draws nothing here but the
 * desk ruling and the modal - no bar, no panel, no sheet - and the moment a
 * project is chosen the chrome comes back so the choice can continue on it.
 */
function bareRoot() {
  return atServerRoot() && !S.project;
}

/** Hide the chrome at the bare root, and show it again the moment it is owed. */
function syncBareRoot() {
  const bare = bareRoot();
  for (const el of [D.bar, D.side, D.tab]) if (el) el.style.visibility = bare ? 'hidden' : '';
  placeAppFrame(S.docked);
}

/** Its origin, or nothing at all where the address is not one. */
function originOf(url) {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

/*
 * Every listener the panel hangs on the document or the window.
 *
 * They used to sit where each one was relevant, at the top level of the
 * IIFE, which was safe because the once-per-page guard returned before them.
 * With the wrapper gone the guard cannot reach them, and a second injection
 * would have registered every one of these twice — so they are gathered here
 * and boot() calls this once, after the guard has had its say.
 */
function wireGlobals() {
  /*
   * The panes' requests, caught once at the panel root. A pane offers "open
   * this rule" as a bubbling wd-* event (util.js `fire`) instead of importing
   * the module that owns navigation - which is what finally let the panes
   * stop importing app.js back, and the rollup cycle whitelist go.
   */
  const on = (verb, handle) => D.host.addEventListener(`wd-${verb}`, (e) => handle(e.detail));
  // A press anywhere but on the switcher, the board picker or their lists
  // closes them.
  D.host.addEventListener('pointerdown', (e) => {
    if (!e.composedPath().some((n) => n instanceof Element && n.hasAttribute('data-mode-menu')))
      closeModeMenus();
  });
  // Back and Forward move between the modes chosen.
  addEventListener('popstate', () => {
    const q = new URLSearchParams(location.search);
    const mode = q.get('mode') ?? 'walkdown';
    if (mode !== S.mode || (q.get('board') ?? null) !== (S.board ?? null)) modeFromHistory();
  });
  on('open-rule', ({ rule }) => open(rule));
  on('run-setup', ({ screen }) => setUpAgain(screen));
  on('go-screen', ({ screen }) => goTo(screenById(screen)));
  // A step's anchor under the pointer: brought into view, then ringed.
  on('highlight', ({ anchor }) => {
    hoverLit = Boolean(anchor);
    highlightAnchor(anchor, true);
  });
  on('verdict', ({ status }) => giveVerdict(status));
  on('pick-screen', ({ id }) => pickScreen(id));
  // List or storyboard: a way of looking, kept for this viewer (n-0095).
  on('screens-view', ({ view }) => {
    S.screensView = view === 'board' ? 'board' : 'list';
    store.set(SCREENS_VIEW_KEY, S.screensView);
    syncScreenPanel();
  });
  on('pick-blueprint', ({ id }) => {
    /*
     * A walkdown belongs to the blueprint it was started in - its verdicts
     * name that blueprint's rules and nothing else. Carrying a sitting
     * across would either write those verdicts into a project they do not
     * describe or drop them on the floor, so the crossing has to be settled
     * first. The draft is already on disk, which is what makes "keep it and
     * come back" a real offer rather than a promise.
     */
    if (S.session && id !== S.BP) return askAboutSitting(id);
    crossTo(id);
  });
  /*
   * A project chosen from the modal. One blueprint in it is not a question,
   * so it opens; several is the Blueprints tab, which is where that question
   * belongs (ADR 0001 §7).
   */
  on('pick-project', ({ id }) => {
    S.picking = false;
    S.project = id;
    const held = blueprintsOf(id);
    if (held.length === 1) {
      const only = held[0].key ?? held[0].id;
      if (S.session && only !== S.BP) return askAboutSitting(only);
      return crossTo(only);
    }
    S.BP = null;
    sayAddress();
    S.listTab = 'blueprints';
    S.phase = 'choose';
    renderGate();
  });
  on('close-projects', closeProjects);
  on('connect', ({ server }) => {
    if (server) {
      const next = server.replace(/\/+$/, '');
      // Crossing to another server leaves its blueprint behind with it: a key
      // is one server's directory, and carrying it over is how a live server
      // came to look like no server at all (n-0265).
      if (next !== S.SERVER) {
        S.BP = null;
        S.project = null;
      }
      S.SERVER = next;
      store.set(CHOICE + ':server', S.SERVER);
    }
    S.phase = 'loading';
    start();
  });
  // The thread's screen, with Proposed chosen, reached as the picker reaches
  // a screen (panel.threads.show-the-sketch, q-0589).
  /*
   * Open shows the proposal, whichever side you were on. It used to keep
   * the side, so from As-built the frame went on showing the build and the
   * proposal was a second click away (Topher, 2026-10-19).
   */
  /*
   * "Leave a note on" a redline: pin mode on, then the note form on the
   * redline's element, on whichever surface took the pin mode. Disagreeing
   * with a redline is a new note, which waits on someone as any note does.
   */
  on('leave-note', ({ element }) => {
    if (!pinSurface()) return;
    PIN.set(true);
    for (const f of [ghostFrame(), D.appFrame])
      f?.contentWindow?.postMessage({ type: 'walkdown:pin-at', element }, '*');
  });
  on('open-proposed', ({ screen }) => {
    setDesignVersion('proposed');
    pickScreen(screen);
    pickSurface('prototype');
  });
  /*
   * Ids written into MESSAGE BODIES are links - thread ids open that thread,
   * rule ids open that rule. The bodies are rendered by MSG, which is shared
   * with the string-rendered embed, so its markup cannot carry lit handlers;
   * one delegated listener at the root answers for whatever it prints.
   */
  D.host.addEventListener('click', (e) => {
    const ref = e.target.closest?.(
      '[data-thread-ref], [data-rule-ref], [data-open-thread], [data-evidence-ref], [data-attachment]',
    );
    if (!ref) return;
    e.stopPropagation();
    e.preventDefault();
    if (ref.dataset.ruleRef) return open(ref.dataset.ruleRef);
    // An evidence key in a body opens the file, the way the detail's own
    // evidence rows do - the server resolves the key for this machine.
    if (ref.dataset.evidenceRef) return openEvidence([ref.dataset.evidenceRef]);
    // A picture on a message opens the same way (n-0096).
    if (ref.dataset.attachment) return openEvidence([ref.dataset.attachment]);
    // The replies line a card draws is MSG markup too, and it is the door
    // into a thread listed under a rule.
    if (ref.dataset.openThread) return openThreadView(ref.dataset.openThread);
    const id = ref.dataset.threadRef;
    const th = (S.data?.threads ?? []).find((x) => x.id === id);
    // Follow it to its own rule, so going back from the thread lands
    // somewhere that makes sense rather than on the rule you came from.
    if (th?.anchor?.rule)
      selectRow(S.data.rows.find((r) => r.rule === th.anchor.rule) ?? S.selected);
    openThreadView(id);
  });
  // And under the cursor, before the click: what the id names (n-0298).
  // Read from state at show time, so a card never describes a stale row.
  MSG.hoverCards(D.host, {
    rows: () => S.data?.rows ?? [],
    threads: () => S.data?.threads ?? [],
    names,
  });

  document.addEventListener(
    'pointerdown',
    (e) => {
      if (S.screensOpen || S.deskOpen) dismissPopovers(e.composedPath());
    },
    true,
  );
  /*
   * One Escape handler, doing the most local thing first: the screen picker,
   * then the desk tuner, then pin mode. Three of them side by side would each
   * fire on the same keystroke and close everything at once - and pin mode had
   * no handler here at all, which is why Escape stopped leaving it (n-0077).
   * Docked, the embed shared this document and owned that key; framed, the
   * embed is inside the frame and only hears Escape when the frame has focus,
   * so the panel has to answer for the keystrokes typed at its own chrome.
   * (A dial being edited cancels itself first - it stops the event, see above.)
   */
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (closeModeMenus()) return;
    // The switcher covers everything else, so it answers first - and only
    // when it is a switcher; at the root or on an unclaimed page it is the
    // whole screen and Escape leaves it standing (n-0279).
    if (S.picking) return projectModalClosable() ? closeProjects() : undefined;
    if (evidenceOpen()) return closeEvidence();
    if (S.screensOpen) return closeScreenPanel();
    if (S.deskOpen) return closeDeskPanel();
    if (PIN.isOn()) PIN.set(false);
  });
  /*
   * A file in the air anywhere over the window: every drop zone shows it
   * will take it (Topher, 2026-09-21). dragleave with no relatedTarget is
   * the pointer leaving the window; drop and dragend end it either way.
   */
  // Two witnesses: this window, and the application's frame, which says so
  // by message because a file over the frame is over its document and not
  // this one (n-0333). Either lights the zones; both quiet clears them.
  const air = { window: false, frame: false };
  const airborne = (who, yes) => {
    air[who] = yes;
    const now = air.window || air.frame;
    if (S.dragFiles === now) return;
    S.dragFiles = now;
    if (!now) S.dragOver = null;
    requestRender();
  };
  fileDragFromFrame = (yes) => airborne('frame', yes);
  // Counted, not read off relatedTarget: enter and leave fire for every
  // element the pointer crosses, and Chrome leaves relatedTarget null on a
  // dragleave inside the window too, so "the pointer left the window" is
  // when the leaves have caught up with the enters.
  let inAir = 0;
  addEventListener('dragenter', (e) => {
    if (!dragFiles(e)) return;
    inAir++;
    airborne('window', true);
  });
  addEventListener('dragleave', (e) => {
    if (!dragFiles(e)) return;
    if (--inAir <= 0) {
      inAir = 0;
      airborne('window', false);
    }
  });
  const landed = () => {
    inAir = 0;
    airborne('window', false);
    airborne('frame', false);
  };
  addEventListener('drop', landed);
  addEventListener('dragend', landed);
  addEventListener('resize', () => {
    placeAppFrame(S.docked);
    placeGhost(S.docked);
    if (!S.docked) return;
    // The ghost states its size in pixels, so it has to be told about a resize
    // rather than being carried along by percentages - re-measured, not
    // rebuilt, or every drag of the window edge reloads the page inside it.
    sizeGhost();
    if (S.hideAppOn) hideApp(true);
    syncHeadlessCover();
    syncZoomBadge();
  });
  /*
   * Only the ghost gets to speak. This script runs inside somebody else's
   * application, which may have iframes of its own, and a message is not
   * evidence of who sent it — so anything that is not one of our own frames is
   * not walkdown talking.
   */
  addEventListener('message', async (e) => {
    const msg = e.data;
    if (!msg || typeof msg !== 'object') return;
    const surface = surfaceOfSource(e.source);
    if (!surface) return;
    const fromGhost = e.source === ghostFrame()?.contentWindow;

    if (msg.type === 'walkdown:ready') {
      // A page that arrived after its rule was opened still goes to the
      // rule's element.
      if (S.focusTarget && S.view === 'detail')
        e.source?.postMessage({ type: 'walkdown:focus', element: S.focusTarget }, '*');
      if (fromGhost) {
        S.ghostReady = true;
        paintGhostReach();
        pushContexts();
        return renderBar();
      }
      /*
       * The application saying where it is. Framed we cannot read that across
       * origins, and this is also how an SPA reports moving — so a hash route
       * or a pushState inside the frame re-answers which screen this is.
       */
      /*
       * Arriving where we asked is the end of the wait, whether or not a load
       * event says so - the page reporting its address is the surer word.
       */
      // A setup is running, or stopped part-way: the frame is on a step,
      // not on a screen, and where it is is the setup's to read.
      if (setupHeard(msg)) return;
      if (msg.href && sameAddress(msg.href, S.frameUrl)) hideVeil();
      const moved = msg.href && msg.href !== S.frameUrl;
      S.frameUrl = msg.href ?? S.frameUrl;
      if (moved) sayAddress();
      pushContexts();
      askWhichScreen();
      return moved ? hereChanged() : render();
    }
    if (msg.type === 'walkdown:waited' || msg.type === 'walkdown:loaded') return setupAnswered(msg);
    // The ghosted surface can leave pin mode too (Escape). Pin mode has one
    // owner, so it is told rather than each side keeping its own answer.
    if (msg.type === 'walkdown:pin-mode' && msg.on === false) return PIN.set(false);

    /*
     * A pointer went down on the page under review. That event is the frame's
     * and never reaches this document, so the embed relays it; from here it is
     * an outside click like any other, and goes through the same dismissal.
     * Pin mode is deliberately untouched: it is a mode you work in, and every
     * click while pinning happens on the page.
     */
    if (msg.type === 'walkdown:page-click') return dismissPopovers();
    // A file in the air over the application: the frame's word for it (n-0333).
    if (msg.type === 'walkdown:file-drag') return fileDragFromFrame?.(msg.files === true);

    if (msg.type === 'walkdown:open-thread') {
      S.openThread = msg.id;
      S.threadSay = '';
      markSeen(msg.id);
      S.view = 'thread';
      const t = (S.data?.threads ?? []).find((x) => x.id === msg.id);
      const row = t?.anchor?.rule ? S.data.rows.find((r) => r.rule === t.anchor.rule) : null;
      // The rule behind it, when it has one, so going back from the thread
      // lands on it. A pin with no rule still opens - the thread screen is
      // about the thread, not about what it happens to be attached to.
      selectRow(row ?? null);
      return render();
    }

    if (msg.type === 'walkdown:new-pin') {
      const sc = screenById(S.ghostOverride) ?? currentScreen();
      /*
       * A pin is a thread, so it is attributed work, so it needs a name that
       * has been on screen. The embed sends none - it has no identity of its
       * own - and this spread let the key fall out of the JSON, after which
       * lib/serve.js filled it from the machine's username. Third path
       * tonight with the same shape after postRuleNote and postReply, and the
       * one that mattered most: the panel drew the resulting thread under a
       * name an inch above its own composer offering "set your name...".
       *
       * That reading of the message is gone: since n-0139/n-0142 no name
       * arrives from outside at all - the door takes no author, and the
       * server records under its own resolved identity - so a fallback to
       * whoAmI() was standing in for a field nobody sends and nothing reads.
       * What is left is the GATE, which still earns its place: a pin is
       * attributed work, and the panel is the thing that can tell you your
       * machine has no name on it before you write one (n-0121).
       */
      const pinAuthor = whoAmI();
      if (!pinAuthor || pinAuthor === 'agent') {
        toast(
          'A pin is recorded under a person\u2019s name \u2014 set it in Settings (the gear).',
          { tone: 'error' },
        );
        openActorSettings();
        return;
      }
      await fetch(api('/api/threads'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          kind: msg.kind,
          // A redline says so in its reason (ADR 0015 §4).
          ...(msg.reason && { reason: msg.reason }),
          // and what the design and the build show, where the person said.
          ...(msg.design && { design: msg.design }),
          ...(msg.build && { build: msg.build }),
          body: msg.body,
          // The pictures pasted into the pin form ride along (n-0096).
          ...(msg.attachments?.length && { attachments: msg.attachments }),
          anchor: {
            ...(msg.element && { element: msg.element }),
            // The spot within the element, and the spot on the surface: both
            // travel, so an anchored pin still draws where it was put.
            ...(msg.offset && { offset: msg.offset }),
            ...(msg.position && { position: msg.position }),
            ...(msg.viewport && { viewport: msg.viewport }),
            surface,
            ...(sc && { screen: sc.id }),
            // A pin dropped while a rule is open is feedback on that rule -
            // the linkage the fail gate and the rule's thread list live on.
            ...(S.view !== 'list' && S.selected && { rule: S.selected.rule }),
          },
        }),
      }).catch(() => {});
      await load();
      pushContexts();
    }
  });
  // Hold G to peek at the prototype at full strength.
  addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'g' && S.ghost && !e.metaKey && !e.ctrlKey && !typing(e))
      S.ghost.style.opacity = 1;
  });
  addEventListener('keyup', (e) => {
    if (e.key.toLowerCase() === 'g' && S.ghost) S.ghost.style.opacity = S.ghostOpacity;
  });
}

function boot() {
  // Pictures on messages are fetched from the server this panel talks to.
  MSG.href = (file) => api(`/${file}`);
  /*
   * Once per page, across BOTH JavaScript worlds. A page can carry walkdown by
   * script tag while the extension injects it too, and those run in separate
   * globals — so a window flag cannot see the other copy and you get two of
   * everything. The DOM is the one thing the two worlds share. The script tag
   * wins when both are present: it runs at parse time, and an app that
   * declares its own blueprint should keep it.
   */
  if (document.documentElement.dataset.walkdownPanel) return;
  document.documentElement.dataset.walkdownPanel = '1';
  window.__walkdownPanel = true;

  /*
   * The panel reviews a page by framing it, and a page cannot frame itself - so
   * whoever started us normally said which. The one place there is honestly
   * nothing to frame is walkdown's own server root, where the page on screen
   * IS walkdown: that is the modal's own case (ADR 0001 §7), and refusing it
   * here left the case unreachable from every door (n-0272). The extension
   * always names a frame, and its origin is never the server's, so a missing
   * frame anywhere else is still a bootstrap that forgot.
   */
  if (!cfg.frame?.url && !atServerRoot()) {
    console.warn('[walkdown] no page to review — the panel needs a frame url');
    return;
  }

  /*
   * The shell interface, provided before anything below could ask: repaint,
   * refetch, Settings. This is the registration half of shell.js - the one
   * inversion that let the panes and conversation.js stop importing this
   * module back.
   */
  provideShell({ render, reload: load, settings: openActorSettings });
  readModeAddress();
  /*
   * Boot, in the one order that works: the chrome exists, then the stylesheet
   * is asked for (it lands in the shadow root whenever it arrives), then the
   * frame, then the panel is put out.
   *
   * This sequence is the reason nothing above it may READ D at module level.
   * Writing D from a builder is fine and is the point of the holder; reading
   * it while the file is still evaluating is not, because after the split an
   * import graph decides who evaluates first and no shard should have to know
   * the answer. (One statement did read it — the frame's load listener, which
   * asked `if (D.appFrame)` at module level and would have quietly registered
   * nothing once the frame stopped existing that early. It moved into
   * buildAppFrame, which is where it belongs.)
   */
  buildChrome();
  // After the chrome: wireGlobals hangs the wd-* listeners off D.host, which
  // buildChrome has only just created.
  wireGlobals();
  loadStylesheet();
  buildPutAwayControls();
  buildAppFrame();
  setDocked(true);
  // Pin mode has one owner — the embed. The bar mirrors it rather than keeping
  // a second copy that Escape would have to remember to update.
  PIN.watch(() => {
    paintGhostReach();
    pushContexts();
    if (S.phase === 'ready') renderBar();
  });

  store.get(IDENTITY_KEY).then(async (v) => {
    const saved =
      typeof v === 'string'
        ? (() => {
            try {
              return JSON.parse(v);
            } catch {
              return null;
            }
          })()
        : v;
    if (saved && typeof saved === 'object') {
      /*
       * An emptied field is an answer, and it has to survive the reload.
       *
       * These two lines used to require a NON-EMPTY string, so the empty pair
       * the panel had just written was read back and thrown away: whoAmI fell
       * through to git, and somebody who had deliberately removed their name
       * got it silently reinstated by the next refresh - along with the
       * ability to attribute work under it, which the emptied state exists to
       * refuse. The comment on this feature already said "clearing a box is
       * how you undo"; the code only honoured that until the tab closed.
       *
       * The distinction the null-coalescing in whoAmI relies on is between
       * ABSENT (no override, fall through to what the server derived) and
       * EMPTY (an override that says nobody), so an empty string has to be
       * restored as an empty string rather than skipped.
       */
      // The username is deliberately NOT restored: a browser cannot decide who
      // a record is written under any more, and a leftover override from
      // before that changed would show a name the server would not use.
      if (typeof saved.name === 'string') identityOverride.name = saved.name.trim();
      // A `roles` key here is from before signing moved onto the sitting. It
      // is left where it lies and never read: what a record says is answered
      // when the walk begins, not by what this browser remembers (q-0225).
      return;
    }
    /*
     * The single field this replaced becomes the FULL NAME, not the username.
     * It was seeded from `git config user.name` and in practice held a
     * person's name, so that is the box it belongs in; the username goes back
     * to being derived. Whatever was already recorded under the old value
     * stays recorded under it - the ledger is history, and history does not
     * get edited to match a later opinion about field names.
     */
    const legacy = await store.get(ACTOR_KEY).catch(() => null);
    if (typeof legacy === 'string' && legacy.trim()) {
      identityOverride.name = legacy.trim();
      saveIdentity();
    }
  });
  store.get(DESK_KEY).then((v) => {
    try {
      const saved = typeof v === 'string' ? JSON.parse(v) : v;
      if (!saved || typeof saved !== 'object') return;
      S.desk = { ...DESK_DEFAULTS, ...saved };
      if (S.docked) paintDesk(true);
    } catch {
      /* a malformed save loses to the defaults */
    }
  });
  store
    .get(CHOICE + ':server')
    .then((at) => {
      if (at) S.SERVER = at;
    })
    .finally(start);
}

boot();
