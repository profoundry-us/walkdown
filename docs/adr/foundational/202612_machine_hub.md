# ADR 0019 — Machine hub

- **Status:** proposed 2026-12-06, and built the same night at Topher's word, ahead
    of his walk: "go ahead and build the full working implementation tonight". The
    rules and designs still wait for him. A separate agent checked the designs in
    his place, and its findings are on the design requests.
- **Date:** 2026-12-06
- **Deciders:** Topher (product, eng)
- **Builds on:** ADR 0001 (page to blueprint routing), ADR 0003 (blueprint registry),
    ADR 0011 (multiple blueprints per project), ADR 0014 (file layout and locations)

## Context

One `walkdown serve` already answers for every blueprint the machine has registered
(ADR 0003). It still behaves as if it belonged to one of them. It has a default
blueprint, and it serves that blueprint's designs and as-built pages from its own
root. Three things have gone wrong because of it.

**The server's port is also somebody's app.** This repository's `local` target is
`http://localhost:4700`, because the app under review is walkdown's own pages. When
the server on 4700 was started for another project, the panel loaded this blueprint
and then asked 4700 for its app, and got the other project's answer (2026-12-05).

**Nothing says which ports are whose.** Each project picks its own, agents pick more
for worktrees and prototypes, and two projects on one machine can want the same one.
A collision is found when a page shows the wrong app.

**Servers started by an agent die with the agent.** A session owns the processes it
starts. Restarting the agent stops the app, and the panel then shows "not answering"
for an app nobody chose to stop.

Topher's direction (2026-12-06): one walkdown runs per machine and is the hub for the
projects worked on there. Every app, design and prototype under review has its own
address and never shares the hub's. A separate "agent hub" product was considered and
set aside for now: walkdown is used by a few people and is already where their
projects, features, personas and designs meet. The hub is built so that it can be
lifted out later.

Existing tools were looked at on 2026-12-06. `portless` (Vercel Labs) gives each dev
server a `name.localhost` address behind a proxy; `portree` gives per-service port
ranges per repository. Neither keeps a record across every project on a machine, and
both start an app inside the session that asked. This ADR borrows the `.localhost`
names and builds the rest.

## Decision

### 1. One hub per machine, with no default blueprint

The hub is the one long-lived `walkdown serve` on a machine. It answers for every
registered blueprint and prefers none. A request that names no blueprint gets the
list of blueprints, never one of them.

The hub listens on **4700**, where `walkdown serve` has always listened (Topher,
2026-12-06), so the embed, the panel and the extension keep the address they have.
The hundred ports from 4700 are walkdown's own: the hub's, and those of the servers
walkdown starts for its own checks and scratch copies. No project's range may hold
them (§3).

A `walkdown serve` with no flags is the hub, wherever it is started. Started while a
hub already answers on 4700, it starts nothing and says where the hub is.

A `walkdown serve` started with `--blueprint` or `--port` is an app like any other.
It keeps the blueprint it was given as the one a request naming none is answered
from. The server restarted on every edit while walkdown itself is being changed, the
servers the browser checks start, and a scratch copy's server are all of this kind.
They are never the hub.

A serve given `--blueprint` and no `--port` still takes 4700, as it always has, and is
still not the hub. A `walkdown serve` with no flags that finds one there starts
nothing, says which blueprint that server was started for, and ends with an error,
because the hub the person asked for is not running. Every server says which of the
two it is at `GET /hub/api/hub`: its port, and the blueprint it prefers or none.

### 2. Each blueprint has its own host name

A blueprint's designs, drafts, proposals and as-built pages are served at
`<blueprint id>.walkdown.localhost:4700`, from the root of that host:

    http://0001-wd-walkdown.walkdown.localhost:4700/prototype/drafts/pin-unanchored.html

The host name says which blueprint a request is for, so `?bp=` is no longer needed on
a page address, and a design's links that start at `/` keep working. Static pages
need no port of their own. The review page for a blueprint opens at the same host, so
the panel and the pages it frames share one origin as they do today.

A blueprint whose app is its own pages (this one) says so with `served_by: walkdown`
on its `local` target, in place of a `base_url`. The address is worked out when it
is needed, from the blueprint's ID on this machine and the port of the server
answering, because a blueprint's ID is written in no repository. On a scratch copy's
server it is therefore that server's own pages, with nothing to retarget.

A blueprint's name may stand for its ID in a host name wherever it may in `?bp=`.
Every server answers to these host names, the hub or not, and `?bp=` keeps working.

The hub's own page (§3) has a host of its own, `hub.walkdown.localhost:4700`, where
no blueprint's pages are served. `/hub/` on any other host goes there. A page of an
app under review therefore never shares an origin with the page that confirms a
command (§5).

Browsers and Node resolve `*.localhost` to the loopback address without any setup.
Node resolves it to `::1`, so the hub listens on both loopback addresses.

### 3. A project has a port range

A project's range, its apps and its commands (§§4, 5) are recorded on the machine,
in `hub.yml` beside the registry (ADR 0003), under the project's name there. It is a
file of its own so that §7 holds. They are set through `walkdown hub …`, usually by
the agent that sets the project up, and nothing about them is read from the
repository. The commands follow ADR 0012, a noun and then a verb, and the noun alone
lists: `hub range set`, `hub app add`, `hub app remove`, `hub command set`,
`hub standard add`. A repository may say what it would
like in its own instructions for agents. Two machines may give one project different
ranges.

A range is 100 ports, named by its first (Topher, 2026-12-06: no project needs
more, because worktrees take ports and give them back). A range may sit anywhere from
1024 to 49151: above that, the system hands ports out at random to outgoing
connections. No range may overlap walkdown's own (4700 to 4799). Moving a range
while a worktree holds one of its ports warns and names the worktree. Within a range:

| Ports | Used by |
|---|---|
| the first few | the project's own apps, each at the place the project declares |
| the rest | a pool for worktrees, servers an agent starts, and prototypes that need a server. A port is taken when asked for and given back when its worktree or server is gone. |

**Standard ports are worked around.** walkdown carries a list of the ports that
common tools use by default: databases and caches (Postgres 5432, MySQL 3306, Redis
6379 and the like), the usual defaults of web frameworks and dev servers (3000, 5173,
8000, 8080 and the like), and ports the operating system takes (5000 and 7000 on
macOS). A machine may add to the list. walkdown never hands a listed port out of a
pool, and never suggests a range that holds one. A project may still declare a
listed port as its own app or service (a Rails app on 3000, a database on 5432); that
is shown, and two projects declaring the same one are warned about.

**The hub lists what it knows about ports.** One list, on a page of the hub and from
the command line (`walkdown hub ports`), shows every range and whose it is, every
port taken from a pool and by which worktree, and each standard port that is in use,
declared by a project or added on this machine. The free rest are counted in one
line, and `walkdown hub standard` lists them all. An app reads up or not answering.
Any other port reads in use or free and, where the system will tell, names the
program; where it will not, the line reads `unknown program`.

An app that cannot be told its port declares the one it uses, and that port is
checked like any other.

walkdown warns when two ranges on a machine overlap, when a declared port lies in
another project's range, and when two projects declare the same port. Declaring an
app at a port already in use says which program holds it, and that is not a
warning: the app may simply be running. A person settles a collision by moving one
project's range on that machine.

An agent asks walkdown for the ports its worktree needs, one per app, and is given
ports from the pool that nobody else holds.

### 4. A blueprint names its app; the machine says where it is

A project's entry in `hub.yml` lists its apps by name, each with its place in the
range or a port of its own. A blueprint's `local` target names an app (`app: web`)
instead of giving an address, and walkdown works the address out from the machine's
record. A `base_url` written out in full still works
and is checked against the ranges. Targets that are not on this machine are
untouched.

### 5. walkdown starts and stops a project, and only reports whether it is up

A project's entry may hold one command that starts it and, optionally, one that
stops it.
The start command brings up everything the project needs (its apps, and any database
or other service, through Docker, a Procfile or whatever the project uses). Each
project manages its own logs, restarts and dependencies. walkdown does not.

- **Up** means each of the project's apps answers at its port. It reads the same
  whoever started it.
- **Start** runs the command through the person's login shell, in the project's
  folder, detached from the hub, so the app survives the hub restarting.
- **Stop** runs the stop command if there is one, whoever started the project: the
  command is the project's own, and a person confirmed it. With no stop command it
  signals what walkdown's own start ran, and it never signals a program walkdown did
  not start.
- Setting `--stop` alone keeps the start command and is refused where there is none.
  Setting `--start` without `--stop` removes an earlier stop command, because a stop
  written for another start is not to be trusted.
- A start that does not bring the port up shows the end of the command's output.

**A command runs only after a person has confirmed it on this machine.** The button
shows the command it will run. The confirmation is recorded against the command's
text and folder, and a changed command asks again. An agent may ask for a start; an
unconfirmed command is refused, and the refusal says where a person confirms it.
Nothing waits to run. A request to start or stop carries
something a page in a browser cannot forge: the command line sends a token read from
a file only the person's account can read, and the hub's own pages are known by
their origin. A page of an app under review may ask for a start or a stop of a
confirmed command. Only the hub's own page, or a person at a terminal, confirms one.

At a terminal, `walkdown hub confirm` shows the commands and the folder and asks for
a yes. Where there is no terminal to ask, which is how an agent runs it, it records
nothing and says where a person can confirm. The hub's page confirms exactly the
text it showed: a command changed since the page was drawn is shown again instead.
Confirming runs nothing.

The hub answers only a request whose `Host` is a loopback name, so a name pointed at
this machine from outside reaches nothing. A page from an origin the hub does not
serve is refused, reads included. A page under review belongs to one project: a
blueprint's own host, and the loopback address of each of its targets, is a page of
the project the registry puts that blueprint in. Such a page reads the end of its own
project's output and starts or stops its own project, and is refused any other. It
still reads the list of projects and their ports, and another project's commands
are left out of what it is given. An app under review is HTML an agent wrote, and
the log of the project beside it, or its start command, may hold that project's
secrets. Two things are let in on purpose and are weaker than
the rest. Any browser extension's page may ask for a start or a stop of any confirmed
command, because the panel is delivered as one. And the server's own address, which
is where the panel is served, reaches every project. Confirming again after a command
is changed and then put back exactly as it was is not asked for, because the record
is of the text.

The text a person confirms is the text that runs. A command or a folder holding a
character that cannot be shown, a control character or one that reorders the line,
is refused when it is set, confirmed, started or stopped, and is drawn with the
character escaped wherever it is shown.

Three smaller things came out of the same review (2026-12-07). The command line
sends its token only after the server on the hub's port has said it is a hub, so a
program that took the port is not handed it. Every write to `hub.yml` takes a lock
beside it, and a claim picks its ports inside that lock, so two worktrees that ask
at the same moment get different ports. And a stop signals a process group only
when its leader started at the time the hub recorded, so a process id the system
has since given to something else is never signalled. A start command that ends in
`&` leaves its servers running in a group whose leader has exited. That group is
still the one the start made, because the system gives its number to no new process
while it lives, so it is stopped, and a start is not judged until what it ran has
come up or is all gone.

This keeps a web page out, and a cloned repository. It does not keep out a program
running as the person, which can read the token and write `hub.yml` itself. An
agent is such a program. That agents go through `walkdown hub` and never write those
files is a rule for agents, in each blueprint's instructions, and nothing here
enforces it.

The check for a terminal, and the refusal of `--as-agent`, are of the same kind. A
program running as the person can give `walkdown hub confirm` a terminal of its own
making and answer it, and an agent that drives a browser can press Confirm on the
hub's page. Both were tried and both work (review, 2026-12-07). They stop an agent
that confirms by habit or by mistake. They do not stop one that sets out to.

Nothing is restarted automatically, at login or after a crash.

### 6. The hub starts at login

`walkdown hub install` registers the hub with the system (launchd on macOS, a user
unit on Linux), and `walkdown hub uninstall` takes it out. Installing starts the hub
at once as well, unless something is already listening on 4700: then it is
registered, nothing is started, and the command says which program holds the port. A
hub that cannot take its port stops and is not started again until the next login.
The hub it registers is the walkdown the command was run from, and it says which.
walkdown is installed from a clone (GUIDE.md), so on most machines there is one.

One walkdown therefore reads every project's blueprint. It should refuse a blueprint
written by a newer walkdown and say the hub needs updating. That is a rule
(`hub.login.newer-blueprint-refused`) and is **not built**: a blueprint carries no
stamp of the walkdown that wrote it, and nobody has decided one (open question 2). An
older layout gets the "upgrade is due" message it gets today.

### 7. Built so it can be lifted out

Ports, apps and start/stop know nothing about blueprints, rules or verdicts.

- **Code.** They live in one folder, `lib/hub/`, which imports nothing from the rest
  of `lib/`. The rest of walkdown reaches it through one module with a handful of
  calls: where is this app, is it up, start, stop, give me ports.
- **Records.** Their records are keyed by project, never by blueprint, and sit in
  their own files beside the registry and beside the project's blueprints.
- **Commands and addresses.** They have one command group (`walkdown hub …`) and one
  path on the server (`/hub/…`).
- **Without it.** walkdown's review features work when none of this is set up: a
  blueprint with a written `base_url` and a project with no range behaves as today.

Lifting the hub out later means moving that folder, its files and that command group
to another program, and pointing the one module at it.

## Not now

- **Plugins.** A way for the hub to learn about other kinds of thing on a machine.
- **Cleanup.** Knowing about worktrees and databases well enough to say which look
  abandoned. This is wanted, and it is the first use for plugins.
- **HTTPS**, and names for apps (`web.myproject.localhost`). Apps keep their ports.
- **Windows.**
- **A separate agent hub.** §7 keeps the door open.

## Open questions

1. Does anything that reads a blueprint's pages fail to resolve `*.localhost`? `curl`
   on macOS does resolve it (checked 2026-12-06).
2. What stamp says which walkdown wrote a blueprint, and does a hub refuse a newer
   one at once, or only when it meets something it cannot read?
3. An agent's shell can be sandboxed, so the command line asks the running hub to
   start a project instead of starting it itself. With no hub running, it starts the
   project from where it is. Should it refuse instead?

## Consequences

Built in three parts, each useful without the next.

1. **Hub and host names (§§1, 2).** No default blueprint, a host name per blueprint,
   and both loopback addresses. This repository's `local` target becomes
   `served_by: walkdown`. Fixes the wrong-app loading of 2026-12-05.
2. **Ranges and apps (§§3, 4).** Declared, recorded, warned about, and handed to
   agents, with the list of ports and what is listening on them.
3. **Start and stop (§§5, 6).** The hub at login, confirmed commands, and a Start
   button where the panel says an app is not answering.

Each part's rules are written first, and any screen it adds or changes is designed
and accepted before it is built.

**One exception, by Topher's word (2026-12-06).** All three parts were built in one
night, before he had walked their designs: the drafts were drawn by the designer
agent and reviewed twice by a separate agent in his place. The designs still wait for
his walk, and a screen he sends back is redrawn and rebuilt.

**Tests.** A test never touches the real hub. With `WALKDOWN_HOME` in a temporary
folder, and only then, `WALKDOWN_HUB_PORT` moves the hub's port, and
`WALKDOWN_TEST_LISTENERS`, `WALKDOWN_TEST_LOGIN_DIR`, `WALKDOWN_TEST_TTY_ANSWER` and
`WALKDOWN_TEST_START_WAIT_MS` stand in for the system's list of ports, the login
folder, the person at the terminal and the wait for a start. On any other home they
are ignored, so none of them can confirm a command on a real machine. A temporary
folder is one under `/tmp`, `/var/folders` or this repository's `tmp/`, by those
fixed names with links followed, and never one that holds the account's home. The
list is not read from `TMPDIR` or `HOME`, because either could be set to make a real
home pass for a test's.

