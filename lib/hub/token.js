/*
 * The token that proves a request came from this machine's command line
 * (ADR 0019 §5).
 *
 * A page in a browser can send the hub any request it likes, but it cannot
 * read a file. So the command line reads `<home>/hub/token`, readable by the
 * person's account only, and sends it; the hub compares. What this does NOT
 * prove is that a person sent it: any program running as the person (an agent
 * included) can read the file too. It separates the browser from the account,
 * and nothing finer.
 *
 * A token whose file others could read, or that is not 64 hex characters, is
 * replaced rather than used: it may already have been read, and a fresh one
 * costs only the command lines that cached the old one, which none do.
 *
 * The first token is put in place with link(), which fails if the file is
 * already there, so two processes asking at once agree on one token and a
 * reader never meets a half-written file.
 */
import { randomBytes, timingSafeEqual } from 'node:crypto';
import {
  chmodSync,
  linkSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { ensureFolder, tokenFile } from './files.js';

const isToken = (s) => /^[0-9a-f]{64}$/.test(s);

function readToken(path) {
  try {
    const value = readFileSync(path, 'utf8').trim();
    const privateToUs = (statSync(path).mode & 0o077) === 0;
    return { value, usable: isToken(value) && privateToUs };
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw e;
  }
}

export function tokenApi(ctx) {
  const path = tokenFile(ctx.home);

  function token() {
    ensureFolder(ctx.home);
    const found = readToken(path);
    if (found?.usable) return found.value;

    const fresh = randomBytes(32).toString('hex');
    const temp = `${path}.${process.pid}.${Date.now()}.tmp`;
    writeFileSync(temp, fresh, { mode: 0o600, flag: 'wx' });
    chmodSync(temp, 0o600);
    try {
      if (found) {
        renameSync(temp, path);
        return fresh;
      }
      try {
        linkSync(temp, path);
        return fresh;
      } catch (e) {
        if (e.code !== 'EEXIST') throw e;
        return token();
      }
    } finally {
      rmSync(temp, { force: true });
    }
  }

  /** Whether `given` is this machine's token, compared in constant time. */
  function checkToken(given) {
    if (typeof given !== 'string' || !given) return false;
    const want = Buffer.from(token());
    const got = Buffer.from(given);
    if (got.length !== want.length) return false;
    return timingSafeEqual(got, want);
  }

  return { token, checkToken };
}
