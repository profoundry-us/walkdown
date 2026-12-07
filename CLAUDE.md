<!-- walkdown:begin -->
## walkdown

This repository's specs are walkdown blueprints, under `.walkdown/blueprints/`.
Before building, testing, or reviewing, read and follow the `AGENTS.md` in the
folder of the blueprint you are working on. `walkdown blueprints` lists them
with their IDs; commands that write take `--blueprint <id>`.
<!-- walkdown:end -->

## Two blueprints: `walkdown` and `cli`

ADR 0013 split this project's spec in two. `walkdown` (0001) is the panel and
the embed: the rules with screens, the storyboard, `prototype/` and
`as-built/`. `cli` (0002) is what a person meets at a terminal and what the
records guarantee: `delivery`, `locations`, `ownership`, `status`, and the
headless stories of `screens`, `threads` and `time`. Its design is drawn by a
separate agent (`design.by: agent`), never by the agent building it.

There is still one test suite. Every recorded run files each result in the
blueprint holding its rule, so `npm run test:record` and `npm run checks` are
unchanged. Reads (`status`, `lint`, `threads`, `where`) cover both, a section
each; anything that writes takes `--blueprint walkdown` or `--blueprint cli`, wherever
it is run from: no write chooses a blueprint for you.
A rule changes blueprints with `walkdown rules move <rule> --blueprint <from> --to <id>`, which
keeps its verdicts.

## The CLI's screens are scenarios

A `cli` screen is one moment at a terminal, written once as YAML in
`test/cli/scenarios/`: fixture, command, exit code, expected lines, anchors.
`test/cli.test.js` checks each against its rule; `tools/cli-captures.mjs`
runs the same ones into `as-built/cli/`, the App side of the fade. New CLI
rules are written as scenarios; an old test moves over when its rule is next
touched.

    node tools/cli-captures.mjs               # every screen, after a CLI change
    node tools/cli-captures.mjs init-another  # one

The design side is `prototype-cli/`, drawn by a separate design agent from
the requests filed on each screen (ADR 0009), before the screen is built
("Design comes first" below). Never edit it: a screen that
needs a new design gets a request (`walkdown threads new --blueprint cli
--screen <id> --reason request`), and its drafts in `prototype-cli/drafts/`
reach `prototype-cli/screens/` only when a person accepts one.

## Design comes first

Every screen starts with a design (Topher, 2026-10-09). A rule with a screen
is built only after that screen has a design Topher has accepted, in either
blueprint. A designer's design comes first. Where none is given, the
`designer` agent (`.claude/agents/designer.md`) draws a draft. The design is
never inferred from the build: building first left 105 CLI screens with no
design, and the only way out was to copy the build into `prototype-cli/screens/`
and ask him to accept it after the fact.

In this order, for any screen:

1. Work out the screen's rules and its design together. Neither has to come
   first: where the PRD or prototype leaves how it works open, the rules and the
   design go back and forth (a rules agent and the design agent, say) until
   they agree. A screen never reaches Topher without its rules, unbuilt and
   naming it (ADR 0015 §8). Put the screen in the storyboard with
   `prototype: null`, and file the request:
   `walkdown threads new --blueprint <bp> --screen <id> --reason request
   --as-agent --body "<what the screen must show>"`.
2. If Topher has given a design, use it. Otherwise dispatch the `designer`
   agent with the request ids. It draws into the blueprint's drafts folder,
   `prototype/drafts/` for `walkdown` and `prototype-cli/drafts/` for `cli`,
   and marks each request addressed. It never touches code, tests or the
   accepted `screens/`.
3. Make sure the walk shows each draft on the design side. A request whose
   `proposes:` names the draft (the designer sets it, or `walkdown threads set
   <id> --proposes /drafts/<screen>.html`) is enough: leave the draft in
   `drafts/`, where the panel loads it from. Moving it away leaves the walk a
   "not found" (serve-anywhere, 2026-10-19). Only a draft no request names
   goes to `proposals/` with the screen's `proposal:` set. Then stop and
   tell Topher. His walkdown steps through the rules with each design beside
   them. Approving every rule on a screen accepts its design; sending one back
   sends the design back. Nothing on those screens is built meanwhile.
4. Once a screen's rules are all approved, its design is accepted: put it in
   `screens/`, point the storyboard at it, and only then write the checks and
   the code.

## Naming an ADR

An ADR is named for its topic, as a short noun phrase: `blueprint_registry`,
never `how_blueprints_are_found`, and never the answer. That means five words
or fewer, with no question word or article first. `docs/adr/README.md`
("Naming an ADR") has the rule and examples, and Highball's `adr-names` check
refuses a name that breaks it. The number is the citation and never changes.

## Running walkdown's own CLI

walkdown is not a dependency of itself, so `npx walkdown` and a bare `walkdown`
reach whatever is on PATH — often a stale npx cache, which is how a server from
this morning ends up serving files this working tree has deleted. Inside this
repo, run the working tree:

    node bin/walkdown.js status
    node_modules/.bin/walkdown status   # same thing; a symlink `postinstall` keeps

The second form exists because it is what everything else here uses (highball
below), and reaching for it and getting "no such file or directory" is a paper
cut we have both hit more than once.

## The machine's hub

One walkdown per machine is its hub (ADR 0019): `node bin/walkdown.js serve`
with no flags, on 4700, serving every registered blueprint and preferring
none. Each blueprint is at `<id>.walkdown.localhost:4700`, and the hub's own
page is at `hub.walkdown.localhost:4700/hub/`. Ports 4700 to 4799 are
walkdown's own: 4700 is Topher's hub, and a server you start for a judge, a
scratch copy or a look at a draft takes another port in that range with
`--port`. Never start, stop or signal whatever is on 4700.

The hub's records are the machine's, in `~/.walkdown/hub.yml`, and are
written only by `walkdown hub ...`. In this repo an agent never runs
`walkdown hub install`, `launchctl` or `systemctl` for real, never confirms a
command, and never writes the real `hub.yml`, `~/.walkdown/hub/` or
`~/Library/LaunchAgents`. A test or a scenario gets a home of its own
(`WALKDOWN_HOME` under `/tmp`, `/var/folders` or this repo's `tmp/`), and only there are
the test seams honoured:

    WALKDOWN_HUB_PORT           the hub's port, in place of 4700
    WALKDOWN_TEST_LISTENERS     a JSON file of [{port, program, pid}], in place of asking the system
    WALKDOWN_TEST_LOGIN_DIR     where a login item is written, and nothing is loaded
    WALKDOWN_TEST_TTY_ANSWER    y or n: what the person at the terminal types
    WALKDOWN_TEST_START_WAIT_MS how long a start waits for its apps to answer

A `serve` started where the seams are ignored takes 4700 itself. On
2026-12-07 a change to what counts as a test home switched the seams off in
every scenario, and a test's serve was left listening on 4700 with nobody
allowed to stop it. After touching `inTestHome` or a fixture's environment,
run `test/hub-machine.test.js` before anything that starts a serve.

`lib/hub/` imports nothing from the rest of `lib/` but the vendored YAML
parser, so it can leave as a package of its own. Everything else reaches it
through `lib/machine-hub.js`, and `test/hub-separable.test.js` refuses any
other import, a fixture's included.

## Highball

This repo's rules are enforced locally by Highball: `.highball/checks.yml`,
fired by the Claude Code hooks in `.claude/settings.json` — fast checks after
every edit, the full set at turn end, exit 2 blocking on failure.

The hooks fire in both terminal CLI and desktop-app sessions — but only
because they call the local binary directly. Routed through `npx` they died
silently in the hook environment (observed 2026-08-24: zero journal entries,
no error surfaced), which looks identical to the desktop app not running
hooks at all. If hooks ever seem dead again, suspect the command's
resolution before suspecting the harness.

Highball and walkdown answer different questions and their records stay
separate. Highball witnesses that the agent followed this repo's rules while
building; walkdown witnesses that the built thing matches its spec. Verdicts
belong in walkdown's runs ledger, never in a Highball run.

    node_modules/.bin/highball run --fast   # what the edit hook runs
    node_modules/.bin/highball run          # what the turn-end hook runs
    node_modules/.bin/highball runs [n]     # local run history

Both hooks carry `--if-changed`: the stamp behind it is per kind of run, so
an edit gets its fast run at once and its full run at turn end, and a turn
that edited nothing pays for neither. Before 0.7.1 the stamp was shared and
the full suite ran on every turn end, ~23s of it unit tests.

The hooks call the local binary directly — npx resolves the same package
but intermittently stalls for minutes, which a per-edit hook cannot afford.

## A rule is not built until the ledger says so

Two suites verify rules here, and neither records anything unless asked:

    npm run checks          # Playwright, recorded (checks:dev records nothing)
    npm run test:record     # node --test, recorded (npm test records nothing)

A rule you built and checked still reads as UNBUILT until a recorded run
names it - and an unbuilt rule offers Topher "approve the wording" where
Pass/Fail was due, so he approves, and then has to come back (2026-09-16,
twice). Before saying a rule is built: `verify: [checks]` on the rule, one
recorded run, and `walkdown status <rule>` showing the checks cell filled.
Lint says both halves - a check on a rule that never asked for the tier is
an error, a checked rule the ledger has never seen is a warning.

## The dev loop: `npm run dev`

A `walkdown serve` holds every module it imported at startup, so an edit to
`lib/` reaches nobody until the process is restarted — and the symptom is
never "the server is old". It is the panel sending a field the running door
has never heard of, dropping it, and writing a record nobody chose. That has
cost three afternoons: `roles` on 2026-08-24, `roles` again on 2026-09-06, and
`signatures` on 2026-09-07, each found by reading JSON on disk rather than by
anything saying so.

    npm run dev -- --port 4788     # everything, watched

One command, two watchers, because there are two kinds of source here:
`src/panel` and `src/embed` are rebuilt by Rollup (the server reads the build
from disk per request, so a rebuild needs no restart), and `lib/` and `bin/`
restart the server under `node --watch`. Flags after `--` go to `serve`.
Ctrl-C stops all of it; if either half dies, the other is stopped too, because
a loop with rebuilds and no server — or a server and no rebuilds — lies.

Prefer it over a bare `walkdown serve` whenever you are changing code. A plain
serve is for looking at a tree you are not editing.

## The panel and the embed are built, not edited in place

`lib/viewer/panel.js` and `lib/viewer/embed.js` are Rollup's output. Edit
`src/panel/` and `src/embed/` — an edit to a built file survives until the
next `npm run build:js` and then vanishes, which reads exactly like the change
never worked.

    npm run build:js     # src/panel -> lib/viewer/panel.js, src/embed -> lib/viewer/embed.js
    npm run check:js     # both builds are current (Highball runs this)

The builds are committed because both deliveries read them: the classic
`<script>` `walkdown serve` hands out, and `extension/vendor/`, which
`build:ext` copies. Rollup runs with `treeshake: false` and `format: 'es'`;
the reasons are in `rollup.config.mjs` and both are load-bearing.

`tools/sync-phosphor.mjs` writes its generated icon blocks into the sources,
not the builds, for the same reason. (`tools/sync-shared.mjs`, which pasted
shared modules into the embed, retired when the embed got its bundler.)

## The agent tier before the turn ends

A rule built, split or reworded owes the agent tier, and Highball's turn-end
run refuses to end the turn while any does (`.highball/checks/agent-tier-owed`,
Topher, 2026-09-23). Judge it with `/walkdown:judge` on a scratch copy, record
the verdict, and `node tools/sitting.mjs owed` reads 0. A sweep is exempt: a
cell stale only because of one waits on the sitting, not on this turn.

A judge that settles its own finding puts its remark on the settle itself
(`walkdown threads set <id> --status settled --as-agent --reply "..."`), never
in a separate reply. A reply dated after the record reads as a newer fix, and
the pass is then listed as owed again, marked `fixed` (2026-12-07, twice in
one night, because the brief asked for a reply).

Judges weigh what they find (the `governance:` line "Weigh an edge", Topher,
2026-10-08). A step that does not hold fails the rule. An edge 80% likely or
more fails it with a finding, to be fixed. One under 10% is named in the
reasoning and never fixed. Between the two, the judge files nothing and reports
the edge to you, and you triage it: from its likelihood and what it costs,
decide whether it is worth a question to Topher, file it (`--kind question`)
only if so, and tell him in a line what you passed over. Tell a judge you
dispatch to report those edges rather than file them.

## Judging the whole board

`/walkdown:judge` is for a rule or the handful a change touched. For everything
at once — after a big refactor, or on a cadence of days — there is
`walkdown-sitting`. Both skills are prompt-driven now: `walkdown judge <rule> --blueprint <id>`
assembles each rule's prompt and the agent drives its own browser. This repo
also keeps an interim scripted harness for when a whole board must be
photographed cheaply:

    node tools/sitting.mjs owed       what the agent tier still owes
    node tools/sitting.mjs capture    drive every panel state, save both surfaces
    node tools/sitting.mjs record f   append the run (refuses thin reasoning)

The state list inside `sitting.mjs` is data — but interim data: grow it only
for an immediate sitting need (docs/11-architecture.md, "Where the agent tier
goes next").

Here the panel under review writes to the blueprint it serves, so judging
anything that files, refuses or pins needs a scratch copy first. The shipped
skills no longer say so — each blueprint's own `governance:` lines in its
`spec.yml` do, and every judge prompt carries them. A copy holds one
blueprint, the panel's unless `--blueprint cli` says otherwise:

    node tools/scratch.mjs new sitting-0830 --why "..." --port 4730   # a copy, stamped, app surface on 4730
    node tools/scratch.mjs list                           # what is lying about
    node tools/scratch.mjs clean sitting-0830             # or --stale

The stamp exists because six unstamped copies once sat in `tmp/scratch` for
weeks, and by the time anyone found them nobody could say which sitting had
made which.

A copy's `prototype/`, `as-built/`, `proposals/`, `checks/` and `test/` are symlinks to the real ones, so a
throwaway page written "into the copy" lands in the real folder (a judge did
this to `prototype/screens/` on 2026-09-13 and had to clean up). A fixture
that needs a page of its own goes in a second throwaway blueprint, never
under either.

## The as-built screens are ours to edit; the prototype is not

`prototype/screens/` is the design as drawn and stays that way.
`as-built/` is a drawing of the panel as built (ADR 0007): the
panel's own markup in the `redline` theme, with a *Redlines* note per page
saying where the build left the design. It is captured over the EXAMPLE
blueprint, so the rules in the drawing are the waitlist's and never a second
copy of the list in the real panel beside it. The storyboard's app paths
point at it, so it is what the App side of the fade shows. When a screen changes
shape, bring its as-built page along and update its redlines:

    node tools/as-built.mjs                 # every screen, against a serve it starts
    node tools/as-built.mjs rule-detail     # one screen
    node tools/as-built.mjs --port 4700     # against the serve already running

The states it drives are data at the top of the tool; the redlines are
prose in `as-built/redlines.json`, kept across recaptures. The two retired
screens are hand-written and the tool leaves them alone. Nothing enforces
any of this; a stale as-built is a drawing that has gone stale, and the
slider will show it.

To make "did we skip any?" answerable, declare a sweep first:

    node bin/walkdown.js sweep --tiers agent --why "..." --blueprint walkdown

Every verdict older than the marker then reads as stale, so an unjudged rule is
visibly unjudged. Nothing is deleted — the ledger is append-only, which is why
a sweep supersedes rather than clears. It is deliberate on purpose: nothing
else in walkdown ever writes one, and it is the human's call to ask for it.
