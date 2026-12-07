/*
 * Starting the hub at login (ADR 0019 §6): a LaunchAgent on macOS, a systemd
 * user unit on Linux.
 *
 * `loginItem` is pure: it says what file goes where and which commands load
 * and unload it, and touches nothing. `install` and `uninstall` do the two
 * things, and run the commands only through the `exec` they are handed, so a
 * test runs neither launchctl nor systemctl.
 *
 * Choices in the files, each of which would bite if changed:
 *
 *  - No KeepAlive, and Restart=no. A hub that cannot bind its port (another
 *    walkdown already on 4700) exits at once, and the system restarting it
 *    would loop forever writing the same error to the log.
 *  - The projects the hub starts must outlive it (§5). launchd kills what is
 *    left in a job's process group when the job ends, and the hub's starts are
 *    in groups of their own, but AbandonProcessGroup says so outright. systemd
 *    kills the whole cgroup on stop by default, whatever the process groups,
 *    so the unit sets KillMode=process: stopping or restarting the hub stops
 *    the hub only.
 *  - SHELL is written into the item's environment. Neither launchd nor a
 *    systemd user manager is sure to set it, and without it the hub runs
 *    commands under /bin/sh, which reads none of the person's zsh setup.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import { ensureFolder, hubLogFile } from './files.js';
import { refuse } from './refuse.js';
import { usedByText } from './standards.js';

export const LAUNCHD_LABEL = 'dev.walkdown.hub';
export const SYSTEMD_UNIT = 'walkdown-hub.service';

const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** One word of an ExecStart line: systemd expands % and $ even inside quotes. */
const unitWord = (s) => {
  const t = String(s).replace(/%/g, '%%').replace(/\$/g, '$$$$');
  return t === '' || /[\s"'\\;]/.test(t) ? `"${t.replace(/[\\"]/g, '\\$&')}"` : t;
};
const unitPath = (s) => String(s).replace(/%/g, '%%');

/**
 * Where the item goes and how it is loaded, unloaded and asked about.
 * @param {{ userHome?: string, platform?: string, uid?: number }} options
 */
function placement({ userHome, platform = process.platform, uid }) {
  if (typeof userHome !== 'string' || !isAbsolute(userHome)) {
    throw refuse(
      "Installing the hub needs the person's home folder as an absolute path, to know where the login item goes.",
    );
  }
  if (platform === 'darwin') {
    const id = uid ?? process.getuid?.();
    return {
      draw: plist,
      path: join(userHome, 'Library', 'LaunchAgents', `${LAUNCHD_LABEL}.plist`),
      load: [['launchctl', 'bootstrap', `gui/${id}`, '<path>']],
      unload: [['launchctl', 'bootout', `gui/${id}/${LAUNCHD_LABEL}`]],
      check: ['launchctl', 'print', `gui/${id}/${LAUNCHD_LABEL}`],
    };
  }
  if (platform === 'linux') {
    return {
      draw: unit,
      path: join(userHome, '.config', 'systemd', 'user', SYSTEMD_UNIT),
      load: [
        ['systemctl', '--user', 'daemon-reload'],
        ['systemctl', '--user', 'enable', '--now', SYSTEMD_UNIT],
      ],
      unload: [['systemctl', '--user', 'disable', '--now', SYSTEMD_UNIT]],
      check: ['systemctl', '--user', 'is-active', '--quiet', SYSTEMD_UNIT],
    };
  }
  throw refuse(
    `walkdown starts the hub at login on macOS (launchd) and Linux (a systemd user unit), and ${platform} is neither.`,
  );
}

function plist({ node, script, args, userHome, env, log }) {
  const strings = (list, indent) => list.map((s) => `${indent}<string>${xml(s)}</string>`);
  const envLines = Object.entries(env).flatMap(([k, v]) => [
    `\t\t<key>${xml(k)}</key>`,
    `\t\t<string>${xml(v)}</string>`,
  ]);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">',
    '<plist version="1.0">',
    '<dict>',
    '\t<key>Label</key>',
    `\t<string>${LAUNCHD_LABEL}</string>`,
    '\t<key>ProgramArguments</key>',
    '\t<array>',
    ...strings([node, script, ...args], '\t\t'),
    '\t</array>',
    '\t<key>WorkingDirectory</key>',
    `\t<string>${xml(userHome)}</string>`,
    ...(envLines.length
      ? ['\t<key>EnvironmentVariables</key>', '\t<dict>', ...envLines, '\t</dict>']
      : []),
    '\t<key>RunAtLoad</key>',
    '\t<true/>',
    '\t<key>AbandonProcessGroup</key>',
    '\t<true/>',
    '\t<key>StandardOutPath</key>',
    `\t<string>${xml(log)}</string>`,
    '\t<key>StandardErrorPath</key>',
    `\t<string>${xml(log)}</string>`,
    '</dict>',
    '</plist>',
    '',
  ].join('\n');
}

function unit({ node, script, args, userHome, env, log }) {
  return [
    '[Unit]',
    'Description=walkdown hub: one walkdown for every project on this machine',
    '',
    '[Service]',
    'Type=simple',
    `WorkingDirectory=${unitPath(userHome)}`,
    `ExecStart=${[node, script, ...args].map(unitWord).join(' ')}`,
    ...Object.entries(env).map(([k, v]) => `Environment=${unitWord(`${k}=${v}`)}`),
    `StandardOutput=append:${unitPath(log)}`,
    `StandardError=append:${unitPath(log)}`,
    'Restart=no',
    'KillMode=process',
    '',
    '[Install]',
    'WantedBy=default.target',
    '',
  ].join('\n');
}

/** Run an argv and say how it went. Only ever reached when no `exec` is handed in. */
function systemExec(argv) {
  const r = spawnSync(argv[0], argv.slice(1), { encoding: 'utf8', timeout: 30000 });
  const output = `${r.stdout ?? ''}${r.stderr ?? ''}${r.error ? r.error.message : ''}`.trim();
  return { status: r.status ?? 1, output };
}

export function loginApi(ctx) {
  /**
   * The login item for this machine, without touching anything.
   * @returns {{ path: string, log: string, contents: string, load: string[][], unload: string[][], check: string[] }}
   */
  function loginItem(options = {}) {
    /** @type {{ node?: string, script?: string, args?: string[], userHome?: string, platform?: string, uid?: number, env?: Record<string, string> }} */
    const { node, script, args = [], userHome, platform, uid, env = {} } = options;
    const place = placement({ userHome, platform, uid });
    for (const [what, value] of [
      ['node', node],
      ['script', script],
    ]) {
      if (typeof value !== 'string' || !isAbsolute(value)) {
        throw refuse(
          `Installing the hub needs the absolute path of ${what === 'node' ? 'the node program' : "walkdown's bin/walkdown.js"}.`,
        );
      }
    }
    if (!Array.isArray(args) || !args.every((a) => typeof a === 'string')) {
      throw refuse("The hub's arguments are a list of words.");
    }
    const kept = Object.fromEntries(
      Object.entries(env).filter(([, v]) => typeof v === 'string' && v),
    );
    const log = hubLogFile(ctx.home);
    const contents = place.draw({ node, script, args, userHome, env: kept, log });
    const fill = (argv) => argv.map((w) => (w === '<path>' ? place.path : w));
    return {
      path: place.path,
      log,
      contents,
      load: place.load.map(fill),
      unload: place.unload,
      check: place.check,
    };
  }

  const runner = (exec) => {
    const run = exec ?? ctx.probe.exec ?? systemExec;
    const output = [];
    const go = (argv) => {
      const r = run(argv);
      if (r?.output) output.push(String(r.output).trim());
      return r?.status === 0;
    };
    return { go, quiet: (argv) => run(argv)?.status === 0, output };
  };

  return {
    loginItem,

    /** Write the login item and load it. Installing over an identical one is not an error. */
    install(options = {}) {
      const item = loginItem(options);
      const { go, quiet, output } = runner(options.exec);
      const present = existsSync(item.path);
      const same = present && readFileSync(item.path, 'utf8') === item.contents;
      if (same && quiet(item.check)) {
        return {
          path: item.path,
          log: item.log,
          wrote: false,
          loaded: true,
          heldBy: null,
          output: '',
          note: 'The hub was already installed and loaded, exactly as it would be written now.',
        };
      }
      // A changed item is unloaded first: loading over a loaded job fails on
      // macOS, and on Linux leaves the old command running.
      if (present && !same) for (const argv of item.unload) go(argv);
      mkdirSync(dirname(item.path), { recursive: true });
      ensureFolder(ctx.home);
      if (!same) writeFileSync(item.path, item.contents);
      // Something already holds the hub's port: registering is all that is
      // done, because loading the item would start a hub that cannot bind.
      // The item starts it at the next login, and a second install starts it
      // once the port is free.
      const holder = ctx.hub.listening().find((l) => l.port === ctx.hubPort);
      if (holder) {
        const heldBy = {
          port: ctx.hubPort,
          program: holder.program ?? null,
          pid: holder.pid ?? null,
          usedBy: usedByText(holder),
        };
        return {
          path: item.path,
          log: item.log,
          wrote: !same,
          loaded: false,
          heldBy,
          output: '',
          note: `${ctx.hubPort} is in use by ${heldBy.usedBy}${heldBy.pid ? ` (pid ${heldBy.pid})` : ''}, so the hub is registered and not started. It starts at the next login. Stop that program and run walkdown hub install again to start it now.`,
        };
      }
      let loaded = true;
      for (const argv of item.load) {
        if (!go(argv)) {
          loaded = false;
          break;
        }
      }
      return {
        path: item.path,
        log: item.log,
        wrote: !same,
        loaded,
        heldBy: null,
        output: output.filter(Boolean).join('\n'),
        note: null,
      };
    },

    /** Unload the login item and remove it. Uninstalling what is not installed says so. */
    uninstall(options = {}) {
      const place = placement(options);
      if (!existsSync(place.path)) {
        return {
          path: place.path,
          removed: false,
          unloaded: false,
          output: '',
          note: `The hub is not installed to start at login: there is no ${place.path}.`,
        };
      }
      const { go, output } = runner(options.exec);
      let unloaded = true;
      for (const argv of place.unload) unloaded = go(argv) && unloaded;
      rmSync(place.path, { force: true });
      return {
        path: place.path,
        removed: true,
        unloaded,
        output: output.filter(Boolean).join('\n'),
        note: null,
      };
    },

    /** Whether the login item's file is there. */
    installed(options = {}) {
      const { path } = placement(options);
      return { path, present: existsSync(path) };
    },
  };
}
