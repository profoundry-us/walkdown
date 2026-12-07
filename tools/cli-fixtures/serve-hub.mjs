/*
 * Fixtures for the screens about what `walkdown serve` prints (ADR 0019 §1),
 * and the lint warning for an app this machine does not know (§4).
 *
 * A serve with no flags listens on 4700, which is a person's own and never a
 * scenario's, so each machine here gives its hub a port of its own through
 * WALKDOWN_HUB_PORT, which walkdown honours on a temporary home only. Every
 * port is the one this file names and no other scenario takes; the hub's own
 * output reads 4700 all the same, because `serveWatched` below says what the
 * command printed with that port put back.
 */
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { machineHub } from '../../lib/machine-hub.js';

const CLI = new URL('../../bin/walkdown.js', import.meta.url).pathname;

/*
 * `walkdown serve`, run to the line that says it is up and then stopped with
 * Ctrl-C, or to its end where it ends alone. A child does the waiting so the
 * scenario stays as synchronous as every other.
 */
const WATCH = `
const { spawn } = await import('node:child_process');
const [cli, until, ...args] = process.argv.slice(1);
const c = spawn(process.execPath, [cli, ...args], { stdio: ['ignore', 'pipe', 'pipe'] });
let out = '';
let err = '';
const timer = setTimeout(() => c.kill('SIGINT'), 15000);
c.stdout.on('data', (d) => {
  out += d;
  if (new RegExp(until, 'm').test(out)) c.kill('SIGINT');
});
c.stderr.on('data', (d) => (err += d));
c.on('close', (code, signal) => {
  clearTimeout(timer);
  process.stdout.write(out + (signal === 'SIGINT' ? '^C\\n' : ''));
  process.stderr.write(err);
  process.exit(signal === 'SIGINT' ? 130 : (code ?? 1));
});
`;

/**
 * Make every `walkdown serve` this machine's `wd` runs end by itself: stopped
 * at its last line when it keeps running, and left alone when it ends. What it
 * prints says this machine's own hub port as 4700.
 */
export function serveWatched(m, port) {
  const wd = m.wd;
  m.wd = (args, cwd, input) => {
    if (args[0] !== 'serve') return wd(args, cwd, input);
    const r = spawnSync(
      process.execPath,
      ['--input-type=module', '-e', WATCH, CLI, 'Ctrl-C to stop', ...args],
      { cwd, encoding: 'utf8', env: m.env },
    );
    const put = (text) => text.replace(new RegExp(`\\b${port}\\b`, 'g'), '4700');
    return { ...r, stdout: put(r.stdout), stderr: put(r.stderr) };
  };
}

/*
 * A hub left running for the scenario, and gone when the machine is: the
 * child watches the machine's folder and stops its serve once it is deleted,
 * and gives up after a minute whatever happens.
 */
const HOLD = `
const { spawn } = await import('node:child_process');
const { existsSync } = await import('node:fs');
const [cli, root, ...args] = process.argv.slice(1);
const c = spawn(process.execPath, [cli, ...args], { stdio: 'ignore' });
const stop = () => {
  c.kill();
  process.exit(0);
};
setInterval(() => existsSync(root) || stop(), 200);
setTimeout(stop, 60000);
c.on('exit', () => process.exit(0));
`;
const UP = `
const port = process.argv[1];
for (let i = 0; i < 100; i++) {
  try {
    const r = await fetch('http://127.0.0.1:' + port + '/hub/api/hub');
    if (r.ok) process.exit(0);
  } catch {}
  await new Promise((r) => setTimeout(r, 100));
}
process.exit(1);
`;

/** A `walkdown serve` started in the background, with `args`, and answering on `port` when this returns. */
export function holdServe(m, port, args = []) {
  const child = spawn(
    process.execPath,
    ['--input-type=module', '-e', HOLD, CLI, m.root, 'serve', ...args],
    { cwd: m.shop, env: m.env, stdio: 'ignore', detached: true },
  );
  child.unref();
  const up = spawnSync(process.execPath, ['--input-type=module', '-e', UP, String(port)], {
    timeout: 15000,
  });
  if (up.status !== 0) throw new Error(`fixture: nothing answered on port ${port} after serve`);
}

/**
 * The example machine: project shop (checkout, search) and project blog
 * (posts), a hub port of its own, and `walkdown serve` made to end by itself.
 */
export function exampleMachine(m, port) {
  m.ok(['blueprints', 'new', 'checkout']);
  m.ok(['blueprints', 'new', 'search']);
  const blog = join(m.root, 'blog');
  mkdirSync(join(blog, '.git'), { recursive: true });
  const r = m.wd(['blueprints', 'new', 'posts', '--code', 'bl'], blog);
  if (r.status !== 0)
    throw new Error(`fixture: blueprints new posts in blog exited ${r.status}\n${r.stderr}`);
  m.env.WALKDOWN_HUB_PORT = String(port);
  serveWatched(m, port);
}

export default {
  /* The example machine, for a serve with no flags typed in ~/shop. */
  'serve-example-machine'(m) {
    exampleMachine(m, 4781);
  },
  /* The example machine, for a serve with no flags typed in ~, which holds no blueprint. */
  'serve-example-machine-outside'(m) {
    exampleMachine(m, 4782);
  },
  /* The example machine with its hub already answering. */
  'serve-hub-answering'(m) {
    exampleMachine(m, 4783);
    holdServe(m, 4783);
  },
  /*
   * `shop` with `checkout`, whose local target names the app web and whose
   * review target is written out; this machine has given shop the range 6100
   * to 6199 and no app named web.
   */
  'lint-app-unknown'(m) {
    m.ok(['blueprints', 'new', 'checkout']);
    const file = join(m.specOf('checkout'), 'spec.yml');
    const spec = readFileSync(file, 'utf8');
    const targets =
      '  targets:\n    local:\n      app: web\n    review:\n      base_url: https://review.shop.example.com\n';
    writeFileSync(
      file,
      /^runner:/m.test(spec)
        ? spec.replace(/^ {2}targets:\n(?: {4}.*\n| {6}.*\n)*/m, targets)
        : `${spec.replace(/\n*$/, '\n')}runner:\n${targets}`,
    );
    m.ok(['hash', '--write', '--blueprint', 'checkout']);
    // The machine's own record of its projects, written the way the hub's
    // library does, in this machine's home and no other.
    const before = process.env.WALKDOWN_HOME;
    process.env.WALKDOWN_HOME = m.home;
    try {
      const hub = machineHub();
      hub.setProject('shop', { folder: m.shop });
      hub.setRange('shop', 6100);
    } finally {
      if (before === undefined) delete process.env.WALKDOWN_HOME;
      else process.env.WALKDOWN_HOME = before;
    }
  },
};
