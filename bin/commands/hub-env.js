import { inTestHome, testSeam } from '../../lib/machine-hub.js';

/*
 * THE COMMAND LINE'S OWN TEST SEAMS. The ones the hub itself reads - what is
 * listening (WALKDOWN_TEST_LISTENERS) and where the login items go
 * (WALKDOWN_TEST_LOGIN_DIR) - are in lib/machine-hub.js, so a `walkdown serve`
 * shows the same machine. These are what only a command at a terminal needs:
 *
 *   WALKDOWN_TEST_TTY_ANSWER     y or n, in place of the person's answer at a terminal
 *   WALKDOWN_HUB_PORT            the port a running hub is asked at, in place of 4700
 *   WALKDOWN_TEST_START_WAIT_MS  how long a start waits for its ports, in place of 20s
 *
 * Like the others, each is honoured ONLY WHEN WALKDOWN_HOME IS A TEMPORARY
 * FOLDER (under one of the fixed temporary roots lib/machine-hub.js names, or
 * this repository's tmp/, never a root read from TMPDIR) and is ignored on any
 * other home. WALKDOWN_TEST_TTY_ANSWER is the one to be most careful of,
 * because it stands in for a person reading a command before it runs with
 * their account: it can never confirm anything on a real machine.
 */

export { inTestHome };

/** The port the machine's hub answers on: 4700, or a test's own. */
export function hubPort() {
  const n = Number(testSeam('WALKDOWN_HUB_PORT'));
  return Number.isInteger(n) && n > 0 ? n : 4700;
}

/**
 * Whether a hub is to be asked before a start or stop. On a real machine
 * always; in a test home only when a test named the port it answers at, so
 * a test can never reach whoever really holds 4700.
 */
export const hubMayBeAsked = () => !inTestHome() || !!testSeam('WALKDOWN_HUB_PORT');

/** How long a start waits for each app to answer, when a test shortens it. */
export function startWait() {
  const n = Number(testSeam('WALKDOWN_TEST_START_WAIT_MS'));
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

/** The answer a test gives at the terminal, `y` or `n`, or undefined. */
export function fakeAnswer() {
  const a = testSeam('WALKDOWN_TEST_TTY_ANSWER');
  return a === 'y' || a === 'n' ? a : undefined;
}

/** Whether the login item may be touched: a real home, or a test's own folder for it. */
export const loginItemsAllowed = () => !inTestHome() || !!testSeam('WALKDOWN_TEST_LOGIN_DIR');
