// Smoke test: load the WebAssembly module from JavaScript and check the
// results against the same numbers the Rust tests use.
// Run from engine/:  node js-test/check.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import init, { SrmEngine } from '../pkg/srm_engine.js';

const here = dirname(fileURLToPath(import.meta.url));
const catalog = JSON.parse(readFileSync(join(here, '../../data/sample/catalog.test.json'), 'utf8'));
const wasmBytes = readFileSync(join(here, '../pkg/srm_engine_bg.wasm'));

await init({ module_or_path: wasmBytes });

let failures = 0;
const check = (name, actual, expected) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `  (got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)})`}`);
};

const engine = new SrmEngine(catalog);
check('catalogue version', engine.catalogVersion, catalog.version);
check('test-data flag', engine.isTestData, true);

// V2 "Exemple rapide": expected total 664 125 DH (same as the Rust test)
const sample = {
  networks: { elec: true, eau: true, assain: true },
  stormwater_exempt: false,
  land_area_ha: 3.5,
  items: [
    { catalog_id: 'lots_habitat', qty: 24, surf_m2: 140, area_ha: 0 },
    { catalog_id: 'commerces', qty: 6, surf_m2: 85, area_ha: 0 },
  ],
};
const q = engine.quote(sample);
check('sample elec', q.elec, 226525);
check('sample eau', q.eau, 138000);
check('sample assain', q.assain, 166600);
check('sample pluvial', q.pluvial, 133000);
check('sample total', q.total, 664125);
check('sample row count', q.rows.length, 2);

// Disabling a network must zero only that network
const noWater = engine.quote({ ...sample, networks: { elec: true, eau: false, assain: true } });
check('network off -> eau 0', noWater.eau, 0);

// Invalid input must raise a readable error, not crash
const expectError = (name, fn, fragment) => {
  try {
    fn();
    check(name, 'no error', `error containing "${fragment}"`);
  } catch (e) {
    check(name, String(e.message).includes(fragment), true);
  }
};
expectError('unknown item is reported', () => engine.quote({ ...sample, items: [{ catalog_id: 'castle', qty: 1, surf_m2: 0, area_ha: 0 }] }), 'castle');
expectError('bad catalogue is reported', () => new SrmEngine({ version: 'x' }), 'catalogue invalide');
expectError('bad request is reported', () => engine.quote({ networks: 5 }), 'requête invalide');

console.log(failures === 0 ? '\nAll JavaScript checks passed.' : `\n${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
