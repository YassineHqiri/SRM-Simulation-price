// Parity test: V2's original JavaScript pricing (from V2.original.html) must give the
// same amounts as the Rust/WASM engine for many random projects.
// Run from engine/:  node js-test/parity.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import init, { SrmEngine } from '../pkg/srm_engine.js';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../..');
const catalog = JSON.parse(readFileSync(join(root, 'data/sample/catalog.test.json'), 'utf8'));
await init({ module_or_path: readFileSync(join(here, '../pkg/srm_engine_bg.wasm')) });
const engine = new SrmEngine(catalog);

// --- Load V2's ORIGINAL pricing functions (from the untouched backup) ---
const v2 = readFileSync(join(root, 'V2.original.html'), 'utf8');
const script = [...v2.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)][1][1];
const start = script.indexOf('    const CATALOG = [');
const end = script.indexOf('    function goStep(n)');
if (start < 0 || end < 0) throw new Error('could not locate V2 pricing code');
const legacy = new Function(
  script.slice(start, end) + '\nreturn { computeTotals, setState: s => { state = s; } };'
)();

// --- Random project generator ---
let seed = 12345;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const ids = Object.keys(catalog.items);
const uidOf = (n) => n;

function randomCase(n) {
  const count = Math.floor(rnd() * 5); // 0..4 lines
  const items = [];
  for (let k = 0; k < count; k++) {
    const id = pick(ids);
    const d = catalog.items[id];
    items.push({
      uid: uidOf(k + 1),
      catId: id,
      qty: pick([0, 1, 2, 3, 6, 12, 24, 40, 2.5, 0.5]),
      surf: pick([0, 30, 50, 85, 100, 119, 120, 140, 320, 450, 600]),
      area: pick([0.1, 0.5, 1, 1.5, 2, 3.5, 5, 25]),
    });
  }
  const networks = { elec: rnd() > 0.2, eau: rnd() > 0.2, assain: rnd() > 0.2 };
  const exempt = rnd() < 0.25;
  const areaHa = pick([null, 0, 0.5, 1, 1.25, 3.5, 25, 99.9]);
  return { networks, exempt, areaHa, items, n };
}

let checked = 0, mismatches = 0;
const fail = (msg) => { mismatches++; if (mismatches <= 15) console.log('MISMATCH', msg); };

for (let n = 0; n < 2000; n++) {
  const c = randomCase(n);
  // Legacy JS state (same shape as V2's `state`)
  legacy.setState({
    networks: c.networks,
    stormwaterExempt: c.exempt,
    areaHa: c.areaHa,
    commune: 'Marrakech',
    items: c.items,
  });
  const js = legacy.computeTotals();

  // Engine request built the same way as the new V2 code
  const q = engine.quote({
    networks: { ...c.networks },
    stormwater_exempt: c.exempt,
    land_area_ha: c.areaHa && c.areaHa > 0 ? c.areaHa : null,
    items: c.items.map(it => ({ catalog_id: it.catId, qty: it.qty, surf_m2: it.surf, area_ha: it.area })),
  });

  const tag = `case ${n} ${JSON.stringify(c)}`;
  const pairs = [['elec', js.elec, q.elec], ['eau', js.eau, q.eau], ['assain', js.assain, q.assain],
                 ['pluvial', js.pluvial, q.pluvial], ['total', js.total, q.total]];
  for (const [k, a, b] of pairs) if (a !== b) fail(`${tag}: ${k} js=${a} rust=${b}`);
  if ((js.study === 1) !== q.pluvial_needs_study) fail(`${tag}: study js=${js.study} rust=${q.pluvial_needs_study}`);

  js.rows.forEach((r, i) => {
    const e = q.rows[i];
    const jsLine = [r.c.elec, r.c.eau, r.c.assain, r.c.kva, r.c.desc];
    const rustLine = [e.elec, e.eau, e.assain, e.kva, e.description];
    if (JSON.stringify(jsLine) !== JSON.stringify(rustLine)) fail(`${tag}: row ${i} js=${JSON.stringify(jsLine)} rust=${JSON.stringify(rustLine)}`);
  });
  checked++;
}

console.log(`${checked} random projects compared, ${mismatches} mismatch(es).`);
process.exit(mismatches === 0 ? 0 : 1);
