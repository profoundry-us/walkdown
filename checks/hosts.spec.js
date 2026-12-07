/*
 * A blueprint's own host (ADR 0019 §2), in a browser. walkdown's own
 * blueprint says its app is served by walkdown, so on ANY walkdown - even one
 * started over another project - its app side is its own pages at
 * `<id>.walkdown.localhost:<that server's port>`, never the `base_url` it
 * records verdicts against. That `base_url` is http://localhost:4700, the
 * server a person keeps up to review with: on 2026-12-05 it had been started
 * over another project, and the panel framed that project's pages as this
 * blueprint's app.
 *
 * Each check is tagged with the rule of ADR 0019 §2 it exercises: a blueprint's
 * own host name, and a `served_by: walkdown` target's address on that host.
 *
 * The suite's own server defaults to the copy of walkdown's blueprint, which
 * is the one case this must NOT depend on, so these checks start a second
 * one over the checkspace's example copy, on a port the system picks.
 */
import { existsSync, readdirSync, readFileSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { startServe } from '../lib/serve.js';
import { CHECKSPACE, HOME } from './checkspace.mjs';

const OWN = '0001-cs-blueprint';
let server;
let port;
const hostOf = (id) => `http://${id}.walkdown.localhost:${port}`;

test.beforeAll(async () => {
  ({ server, port } = await startServe(join(CHECKSPACE, 'example'), { port: 0, cwd: CHECKSPACE }));
});
test.afterAll(async () => {
  server?.closeAllConnections();
  await new Promise((r) => (server ? server.close(r) : r()));
});

/*
 * Nothing here may reach 4700: it is a person's server, not this run's, and
 * reaching it is the fault under test. Refused, and remembered so the check
 * can say it happened.
 */
async function offLimits(page) {
  const reached = [];
  await page.route(/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\]):4700\//, (route) => {
    reached.push(route.request().url());
    return route.abort();
  });
  return reached;
}

test("a served blueprint's app side is its own pages on whichever server answers", {
  tag: '@rule:hub.hosts.served-by-walkdown',
}, async ({ page }) => {
  const reached = await offLimits(page);
  // The server's own default is another blueprint entirely.
  const plain = await (await fetch(`http://127.0.0.1:${port}/api/blueprint`)).json();
  expect(plain.blueprints.find((b) => b.current)?.id).toBe('0002-cs-example');

  // Opened at the blueprint's own host, the review page opens that board.
  await page.goto(`${hostOf(OWN)}/`);
  await expect(page.getByTestId('panel.bar')).toBeVisible();
  await expect(page.getByTestId('project.modal')).toHaveCount(0);

  // A screen picked by hand: the frame goes where the server said the app is.
  await page.getByTestId('panel.screen-picker').click();
  await page.getByTestId('panel.screens-list').locator('[data-screen="rule-detail"]').click();
  await expect
    .poll(() => page.frames().map((f) => f.url()), {
      message: "the app side is this blueprint's own page, on this server",
      timeout: 10000,
    })
    .toContain(`${hostOf(OWN)}/as-built/rule-detail.html`);
  const framed = page.frames().find((f) => f.url().startsWith(`${hostOf(OWN)}/as-built/`));
  // walkdown's as-built page, not the example app the server defaults to.
  await expect(framed.locator('script[src="/embed.js"]')).toHaveCount(1);
  expect(reached, 'nothing was asked of the server on 4700').toEqual([]);
});

test('a pin placed on that page is filed in that blueprint', {
  tag: '@rule:hub.hosts.a-name-per-blueprint',
}, async ({ page }) => {
  const reached = await offLimits(page);
  const listed = (await (await fetch(`http://127.0.0.1:${port}/api/blueprint`)).json()).blueprints;
  const own = listed.find((b) => b.id === OWN);
  const example = listed.find((b) => b.id === '0002-cs-example');

  await page.goto(`${hostOf(OWN)}/#/as-built/review.html`);
  await expect(page.getByTestId('panel.bar')).toBeVisible();
  const app = page.frameLocator('iframe[title="the application under review"]');
  const target = app.locator('[data-testid]:visible').first();
  await expect(target).toBeVisible();

  await page.getByTestId('panel.pin-mode').click();
  await expect(app.locator('html')).toHaveClass(/wd-pinning/);
  const box = await target.boundingBox();
  await page.mouse.click(Math.round(box.x + 6), Math.round(box.y + 6));
  await expect(app.getByTestId('pin.form')).toBeVisible();
  const note = `Filed on ${OWN}'s own host by checks/hosts.spec.js.`;
  await app.getByTestId('pin.note').fill(note);
  const posted = page.waitForResponse(
    (r) => r.url().includes('/api/threads') && r.request().method() === 'POST',
  );
  await app.getByTestId('pin.save').click();
  const response = await posted;
  expect(response.ok(), await response.text()).toBeTruthy();
  expect(new URL(response.url()).searchParams.get('bp'), 'filed against the open blueprint').toBe(
    own.key,
  );

  // And on disk, in that blueprint's threads - not the server default's.
  const holding = (dir) =>
    existsSync(dir)
      ? readdirSync(dir)
          .filter((f) => /\.ya?ml$/.test(f))
          .map((f) => join(dir, f))
          .filter((f) => readFileSync(f, 'utf8').includes(note))
      : [];
  const mine = holding(join(CHECKSPACE, HOME, 'threads'));
  try {
    expect(mine, 'the thread is in the blueprint the host names').toHaveLength(1);
    expect(holding(join(example.key, 'threads'))).toHaveLength(0);
    expect(holding(join(CHECKSPACE, 'example', 'threads'))).toHaveLength(0);
  } finally {
    // The copy is the suite's, and later checks count its threads.
    for (const f of mine) unlinkSync(f);
  }
  expect(reached, 'nothing was asked of the server on 4700').toEqual([]);
});
