/*
 * The token the command line sends to prove a request came from this account
 * (ADR 0019 §5). Each test names the rule it checks with an @rule: tag, where one fits.
 */
import assert from 'node:assert/strict';
import { chmodSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { createHub } from '../lib/hub/index.js';

const homes = [];
after(() => {
  for (const h of homes) rmSync(h, { recursive: true, force: true });
});

function fresh() {
  const home = mkdtempSync(join(tmpdir(), 'wd-hub-token-'));
  homes.push(home);
  return { home, hub: createHub({ home, probe: { listening: () => [] } }) };
}

const modeOf = (path) => statSync(path).mode & 0o777;

test('the token is 32 random bytes in hex, in a file only this account can read @rule:hub.running.only-trusted-askers', () => {
  const { home, hub } = fresh();
  const token = hub.token();
  assert.match(token, /^[0-9a-f]{64}$/);
  const file = join(home, 'hub', 'token');
  assert.equal(readFileSync(file, 'utf8'), token);
  assert.equal(modeOf(file), 0o600);
  assert.equal(modeOf(join(home, 'hub')), 0o700);
});

test('the token is the same on every call and from every hub on that home @rule:hub.running.only-trusted-askers', () => {
  const { home, hub } = fresh();
  const token = hub.token();
  assert.equal(hub.token(), token);
  assert.equal(createHub({ home }).token(), token);
  assert.notEqual(fresh().hub.token(), token, 'another home has another token');
});

test('a token file others could read, or that holds no token, is replaced @rule:hub.running.only-trusted-askers', () => {
  const { home, hub } = fresh();
  const first = hub.token();
  const file = join(home, 'hub', 'token');
  chmodSync(file, 0o644);
  const second = hub.token();
  assert.notEqual(second, first);
  assert.equal(modeOf(file), 0o600);

  writeFileSync(file, 'not a token', { mode: 0o600 });
  assert.match(hub.token(), /^[0-9a-f]{64}$/);
});

test('checkToken accepts the token and nothing else @rule:hub.running.only-trusted-askers', () => {
  const { hub } = fresh();
  const token = hub.token();
  assert.equal(hub.checkToken(token), true);
  assert.equal(hub.checkToken(''), false);
  assert.equal(hub.checkToken(undefined), false);
  assert.equal(hub.checkToken(null), false);
  assert.equal(hub.checkToken(42), false);
  assert.equal(hub.checkToken(token.slice(1)), false, 'too short');
  assert.equal(hub.checkToken(`${token}0`), false, 'too long');
  const flipped = (token[0] === 'a' ? 'b' : 'a') + token.slice(1);
  assert.equal(hub.checkToken(flipped), false, 'right length, wrong value');
});
