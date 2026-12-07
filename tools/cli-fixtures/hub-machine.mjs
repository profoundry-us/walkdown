/*
 * Fixtures for the screens of `walkdown hub` (ADR 0019 §§3 to 6): the example
 * machine, with projects shop in ~/code/shop and blog in ~/code/blog.
 *
 * Nothing here looks at the real machine. What is "listening" is a JSON file
 * in the machine's home (WALKDOWN_TEST_LISTENERS), so `hub ports` prints the
 * example's programs on any laptop; the login item goes in a folder of the
 * machine's own (WALKDOWN_TEST_LOGIN_DIR); and the answer at the terminal is
 * WALKDOWN_TEST_TTY_ANSWER. All three are honoured only on a temporary home
 * (lib/machine-hub.js), which every scenario has.
 *
 * The fixtures that really start programs (hub-startable, hub-failing and
 * hub-stuck) need real ports, because a start is "up" when a port answers. They
 * take ports that are free at that moment, so no scenario depends on Postgres
 * being stopped or a dev server not holding 6100, and what the commands print
 * is steadied back to the example's numbers (6100, 6101, 5432 and 6200) before
 * a scenario's expectations or its capture see it (`steadyPorts` below). A
 * machine stops what it started when it is deleted.
 *
 * Named exports are for test/hub-cli.test.js, which builds the same machines.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** Programs listening on the example machine, one each, by what they are. */
export const PROGRAMS = {
  hub: { port: 4700, program: 'node', pid: 4001 },
  web: { port: 6100, program: 'node', pid: 4102 },
  search: { port: 6102, program: 'node', pid: 4104 },
  stray: { port: 6103, program: 'node', pid: 4821 },
  unnamed: { port: 6107, program: null, pid: 4900 },
  postgres: { port: 5432, program: 'postgres', pid: 4310 },
  redis: { port: 6379, program: 'redis', pid: 4311 },
};

/** The example machine's listeners: node on 6100, 6102, 6103, postgres, redis, an unnamed program, and the hub. */
export const EXAMPLE = Object.values(PROGRAMS);

/** Say what is listening, from now on, by writing the file the machine reads. */
export function listening(m, list) {
  mkdirSync(m.home, { recursive: true });
  const file = join(m.home, 'test-listeners.json');
  writeFileSync(file, `${JSON.stringify(list, null, 2)}\n`);
  m.env.WALKDOWN_TEST_LISTENERS = file;
}

/** A project in ~/code/<name>, registered as `name` with one blueprint. */
export function project(m, name, blueprint = `${name}-spec`) {
  const dir = join(m.root, 'code', name);
  mkdirSync(join(dir, '.git'), { recursive: true });
  const r = m.wd(['blueprints', 'new', blueprint], dir);
  if (r.status !== 0)
    throw new Error(`fixture: blueprints new ${blueprint} exited ${r.status}\n${r.stderr}`);
  return dir;
}

/** A worktree's folder, which a claim needs to be there. */
export const worktree = (m, name) => mkdirSync(join(m.root, 'code', name), { recursive: true });

/** `walkdown hub ...`, which must succeed. */
export const hub = (m, ...args) => m.ok(['hub', ...args]);

/** A person confirms a project's commands, as the test terminal answers. */
export function confirmed(m, name) {
  m.env.WALKDOWN_TEST_TTY_ANSWER = 'y';
  try {
    hub(m, 'confirm', '--project', name);
  } finally {
    delete m.env.WALKDOWN_TEST_TTY_ANSWER;
  }
}

/**
 * shop and blog registered, shop with its range, web at place 0, api at place
 * 1 and db at 5432, blog with range 6200 and no apps, ~/code/shop-search
 * holding 6102, and the example's programs listening. Nothing starts.
 */
export function example(m) {
  project(m, 'shop', 'checkout');
  project(m, 'blog', 'posts');
  worktree(m, 'shop-search');
  worktree(m, 'shop-login');
  listening(m, []);
  hub(m, 'range', 'set', '--project', 'shop', '--first', '6100');
  hub(m, 'range', 'set', '--project', 'blog', '--first', '6200');
  hub(m, 'app', 'add', '--project', 'shop', '--name', 'web', '--place', '0');
  hub(m, 'app', 'add', '--project', 'shop', '--name', 'api', '--place', '1');
  hub(m, 'app', 'add', '--project', 'shop', '--name', 'db', '--port', '5432');
  hub(
    m,
    'claim',
    '--project',
    'shop',
    '--for',
    join(m.root, 'code', 'shop-search'),
    '--app',
    'web',
  );
  listening(m, EXAMPLE);
}

/** Commands for shop, as `hub command set` leaves them: not yet confirmed. */
export const shopCommands = (m) =>
  hub(m, 'command', 'set', '--project', 'shop', '--start', 'bin/dev', '--stop', 'bin/dev stop');

/* ------------------------------------------------ programs that really run */

const pause = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

/** A child that prints the first port of `count` in a row that are free now, from 20000 up, at random. */
const FREE = `
const net = require('node:net');
const [count] = process.argv.slice(1).map(Number);
const free = (port) => new Promise((resolve) => {
  const s = net.createServer();
  s.once('error', () => resolve(false));
  s.listen(port, '127.0.0.1', () => s.close(() => resolve(true)));
});
(async () => {
  for (;;) {
    const first = 20000 + Math.floor(Math.random() * 20000);
    let ok = true;
    for (let i = 0; i < count && ok; i++) ok = await free(first + i);
    if (ok) return console.log(first);
  }
})();
`;

/** The first of `count` ports in a row that are free at this moment. */
export function freePorts(count = 1) {
  const r = spawnSync(process.execPath, ['-e', FREE, String(count)], { encoding: 'utf8' });
  const first = Number(r.stdout.trim());
  if (!Number.isInteger(first) || first < 1024)
    throw new Error(`fixture: no free port was found\n${r.stderr}`);
  return first;
}

/**
 * Say, in what this machine's commands print, the example's ports where the
 * real ones are: `steady` maps a port this machine uses to the one the
 * example names. A scenario reads 6100, 6101, 5432 and 6200 on any laptop.
 */
export function steadyPorts(m, steady) {
  const put = (text) =>
    text.replace(/\b\d{5}\b/g, (n) => (steady[n] === undefined ? n : String(steady[n])));
  const wd = m.wd;
  m.wd = (args, cwd, input) => {
    const r = wd(args, cwd, input);
    return { ...r, stdout: put(r.stdout ?? ''), stderr: put(r.stderr ?? '') };
  };
  return put;
}

/**
 * Stop what a start left running when the machine is deleted. The ports of
 * a machine are its own, so nothing else is waited for.
 */
export function takePorts(m) {
  const done = m.done;
  m.done = () => {
    stopStarted(m);
    done();
  };
}

/** Signal every process group `walkdown hub start` recorded in the machine's home, and wait for them. */
export function stopStarted(m) {
  const run = join(m.home, 'hub', 'run');
  let groups = [];
  try {
    groups = readdirSync(run)
      .map((f) => JSON.parse(readFileSync(join(run, f), 'utf8')).pid)
      .filter((pid) => Number.isInteger(pid) && pid > 1);
  } catch {
    return;
  }
  for (const pid of groups) {
    try {
      process.kill(-pid, 'SIGTERM');
    } catch {
      /* already gone */
    }
  }
  for (let i = 0; i < 20 && groups.some(alive); i++) pause(100);
  for (const pid of groups.filter(alive)) {
    try {
      process.kill(-pid, 'SIGKILL');
    } catch {
      /* gone meanwhile */
    }
  }
}

const alive = (pid) => {
  try {
    process.kill(-pid, 0);
    return true;
  } catch {
    return false;
  }
};

/** A program that opens each port after a second, ignoring one a real program already holds, and ends after 20s. */
const SERVERS = `
const net = require('node:net');
const ports = process.argv.slice(2).map(Number);
setTimeout(() => {
  for (const port of ports) {
    const server = net.createServer((c) => c.end());
    server.on('error', () => {});
    server.listen(port, '127.0.0.1');
  }
}, 1000);
setTimeout(() => process.exit(0), 20000);
`;

/** An executable file in a project's folder. */
function script(dir, name, body) {
  const file = join(dir, 'bin', name);
  mkdirSync(join(dir, 'bin'), { recursive: true });
  writeFileSync(file, `#!/bin/sh\n${body}\n`, { mode: 0o755 });
}

/** Shop with web at 6100, api at 6101 and db at 5432, and a confirmed `bin/dev`, with no stop command, that brings them up after a second. */
export function startable(m) {
  takePorts(m);
  const first = freePorts(2);
  const db = freePorts(1);
  steadyPorts(m, { [first]: 6100, [first + 1]: 6101, [db]: 5432 });
  m.ports = { web: first, api: first + 1, db };
  const shop = project(m, 'shop', 'checkout');
  rmSync(join(m.home, 'test-listeners.json'), { force: true });
  delete m.env.WALKDOWN_TEST_LISTENERS;
  hub(m, 'range', 'set', '--project', 'shop', '--first', String(first));
  hub(m, 'app', 'add', '--project', 'shop', '--name', 'web', '--place', '0');
  hub(m, 'app', 'add', '--project', 'shop', '--name', 'api', '--place', '1');
  hub(m, 'app', 'add', '--project', 'shop', '--name', 'db', '--port', String(db));
  writeFileSync(join(shop, 'bin-servers.cjs'), SERVERS);
  script(shop, 'dev', `exec "${process.execPath}" bin-servers.cjs ${first} ${first + 1} ${db}`);
  hub(m, 'command', 'set', '--project', 'shop', '--start', 'bin/dev');
  confirmed(m, 'shop');
}

/** Shop whose `bin/dev` prints an error and exits before web answers at 6100. */
export function failing(m) {
  takePorts(m);
  const first = freePorts(1);
  steadyPorts(m, { [first]: 6100 });
  const shop = project(m, 'shop', 'checkout');
  hub(m, 'range', 'set', '--project', 'shop', '--first', String(first));
  hub(m, 'app', 'add', '--project', 'shop', '--name', 'web', '--place', '0');
  script(
    shop,
    'dev',
    [
      'echo "web.1  | Error: Cannot find module \'express\'"',
      'echo "web.1  |     at Module._resolveFilename (node:internal/modules/cjs/loader:1225:15)"',
      'echo "web.1  |   code: \'MODULE_NOT_FOUND\'"',
      'echo "system | web.1 exited with code 1"',
      'sleep 1',
      'exit 1',
    ].join('\n'),
  );
  hub(m, 'command', 'set', '--project', 'shop', '--start', 'bin/dev');
  confirmed(m, 'shop');
}

/** Blog with web at 6200 and a confirmed `bin/dev` that keeps running and never opens it. */
export function stuck(m, { stop = false } = {}) {
  takePorts(m);
  const first = freePorts(1);
  steadyPorts(m, { [first]: 6200 });
  const blog = project(m, 'blog', 'posts');
  hub(m, 'range', 'set', '--project', 'blog', '--first', String(first));
  hub(m, 'app', 'add', '--project', 'blog', '--name', 'web', '--place', '0');
  script(
    blog,
    'dev',
    [
      'echo "web.1  | booting blog"',
      'echo "web.1  | waiting for the database at localhost:5433"',
      'echo "web.1  | waiting for the database at localhost:5433"',
      'sleep 30',
    ].join('\n'),
  );
  script(blog, 'stop', 'echo stopped blog');
  hub(
    m,
    'command',
    'set',
    '--project',
    'blog',
    '--start',
    'bin/dev',
    ...(stop ? ['--stop', 'bin/stop'] : []),
  );
  confirmed(m, 'blog');
}

/* Not a fixture: a helper for the fixtures that a test may call. */
export { spawnSync };

export default {
  /* Shop and blog with their ranges, apps and the worktree holding 6102; nothing starts. */
  'hub-example': example,
  /* The example, and ~/code/shop-login holding 6104 and 6105 as well. */
  'hub-example-claimed'(m) {
    example(m);
    listening(
      m,
      EXAMPLE.filter((p) => p !== PROGRAMS.unnamed),
    );
    hub(
      m,
      'claim',
      '--project',
      'shop',
      '--for',
      join(m.root, 'code', 'shop-login'),
      '--app',
      'web',
      '--app',
      'api',
    );
    listening(m, EXAMPLE);
  },
  /* The example, with shop's start command bin/dev confirmed and no command for blog. */
  'hub-shop-confirmed'(m) {
    hub(m, 'command', 'set', '--project', 'shop', '--start', 'bin/dev');
    confirmed(m, 'shop');
  },
  /* Shop with its range and apps, and blog registered but never given a range or a record. */
  'hub-blog-bare'(m) {
    project(m, 'shop', 'checkout');
    project(m, 'blog', 'posts');
    listening(m, []);
    hub(m, 'range', 'set', '--project', 'shop', '--first', '6100');
    hub(m, 'app', 'add', '--project', 'shop', '--name', 'web', '--place', '0');
    hub(m, 'app', 'add', '--project', 'shop', '--name', 'api', '--place', '1');
    hub(m, 'app', 'add', '--project', 'shop', '--name', 'db', '--port', '5432');
    listening(m, [PROGRAMS.postgres]);
  },
  /* Shop with no range and no apps yet, and blog with 6200 to 6299. */
  'hub-shop-bare'(m) {
    project(m, 'shop', 'checkout');
    project(m, 'blog', 'posts');
    listening(m, []);
    hub(m, 'range', 'set', '--project', 'blog', '--first', '6200');
  },
  /* Shop with range 6100 to 6199 and no apps, blog without a range, and Postgres on 5432. */
  'hub-shop-ranged'(m) {
    project(m, 'shop', 'checkout');
    project(m, 'blog', 'posts');
    listening(m, [PROGRAMS.postgres]);
    hub(m, 'range', 'set', '--project', 'shop', '--first', '6100');
  },
  /* Shop with commands bin/dev and bin/dev stop, not yet confirmed. */
  'hub-shop-commands'(m) {
    project(m, 'shop', 'checkout');
    listening(m, []);
    hub(m, 'range', 'set', '--project', 'shop', '--first', '6100');
    shopCommands(m);
  },
  /* A person at the terminal who answers yes. */
  'hub-answer-yes'(m) {
    m.env.WALKDOWN_TEST_TTY_ANSWER = 'y';
  },
  /* Blog with web at 6200, a confirmed start command and no stop command, its app started by hand. */
  'hub-blog-by-hand'(m) {
    const blog = project(m, 'blog', 'posts');
    listening(m, []);
    hub(m, 'range', 'set', '--project', 'blog', '--first', '6200');
    hub(m, 'app', 'add', '--project', 'blog', '--name', 'web', '--place', '0');
    script(blog, 'dev', 'sleep 1');
    hub(m, 'command', 'set', '--project', 'blog', '--start', 'bin/dev');
    confirmed(m, 'blog');
    listening(m, [{ port: 6200, program: 'node', pid: 4400 }]);
  },
  /* Shop's confirmed bin/dev brings web, api and db up after a second. Uses ports free at the time, read as the example's. */
  'hub-startable': startable,
  /* Shop's confirmed bin/dev prints an error and exits. Uses ports free at the time, read as the example's. */
  'hub-failing': failing,
  /* Blog's confirmed bin/dev never opens web. Uses ports free at the time, read as the example's. */
  'hub-stuck': stuck,
  /* A machine whose login items are in a folder of its own, and nothing is listening on 4700. */
  'hub-login'(m) {
    listening(m, []);
    m.env.WALKDOWN_TEST_LOGIN_DIR = m.root;
  },
};
