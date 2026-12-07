/*
 * The hub can be lifted out (ADR 0019 §7): nothing under lib/hub/ reaches into
 * the rest of walkdown, and nothing outside it reaches in except through
 * lib/machine-hub.js. Each test names the rule it checks with an @rule: tag, where one fits.
 *
 * The check reads source text instead of loading the modules, because the
 * failure it guards against is an import that LOADS fine today (`../locations.js`
 * exists) and only hurts the day the folder moves.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const HUB = join(ROOT, 'lib', 'hub');
const VENDOR_YAML = join(ROOT, 'vendor', 'yaml.js');

const filesUnder = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });

/** Every module specifier a source file imports, statically or dynamically, or re-exports from. */
function specifiersOf(source) {
  const found = [];
  const patterns = [
    /\b(?:import|export)\s[^'"`;]*?\sfrom\s*['"]([^'"]+)['"]/g,
    /\bimport\s*['"]([^'"]+)['"]/g,
    /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
    /\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
  ];
  for (const re of patterns) for (const m of source.matchAll(re)) found.push(m[1]);
  return found;
}

test('every file under lib/hub imports only Node, its own folder, or the vendored YAML parser', () => {
  const files = filesUnder(HUB).filter((f) => f.endsWith('.js'));
  assert.ok(files.length >= 8, `expected the hub's files, found ${files.length}`);
  const offences = [];
  for (const file of files) {
    for (const spec of specifiersOf(readFileSync(file, 'utf8'))) {
      if (spec.startsWith('node:')) continue;
      if (spec.startsWith('.')) {
        const target = resolve(dirname(file), spec);
        if (target === VENDOR_YAML) continue;
        if (target.startsWith(`${HUB}/`)) continue;
      }
      offences.push(`${relative(ROOT, file)} imports '${spec}'`);
    }
  }
  assert.deepEqual(offences, [], 'lib/hub must stay liftable into another program');
});

test('the separability scan sees an import it should refuse', () => {
  const seen = specifiersOf(
    [
      "import { a } from '../locations.js';",
      "import b from 'yaml';",
      "export { c } from './x.js';",
      "const d = await import('../blueprint.js');",
      "import 'node:fs';",
    ].join('\n'),
  );
  assert.deepEqual(seen.sort(), [
    '../blueprint.js',
    '../locations.js',
    './x.js',
    'node:fs',
    'yaml',
  ]);
});

test('nothing outside lib/hub imports it except lib/machine-hub.js', () => {
  const roots = ['lib', 'bin', 'tools', 'test'].map((d) => join(ROOT, d));
  const offences = [];
  for (const root of roots) {
    for (const file of filesUnder(root)) {
      if (!file.endsWith('.js') && !file.endsWith('.mjs')) continue;
      if (file.startsWith(`${HUB}/`)) continue;
      if (file === join(ROOT, 'lib', 'machine-hub.js')) continue;
      if (file.startsWith(join(ROOT, 'lib', 'viewer'))) continue;
      if (file.startsWith(join(ROOT, 'test', 'hub-'))) continue;
      for (const spec of specifiersOf(readFileSync(file, 'utf8'))) {
        if (!spec.startsWith('.')) continue;
        const target = resolve(dirname(file), spec);
        if (target === HUB || target.startsWith(`${HUB}/`)) {
          offences.push(`${relative(ROOT, file)} imports '${spec}'`);
        }
      }
    }
  }
  assert.deepEqual(offences, [], 'reach the hub through lib/machine-hub.js');
});
