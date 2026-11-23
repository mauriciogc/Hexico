// node tools/volando.mjs [estado|pieza…] → lista figuras que quedan flotando sobre el piso real de la loseta
// (arena más baja que el pasto, agua más baja que la arena). Úsalo después de modelar.
import * as THREE from '../vendor/three.module.min.js';
import { Builder, terrainAt, setGround } from '../js/models.js';
import { STYLES } from '../js/styles.js';
import { estadosModels } from '../js/estados-todos.js';
import { mexModels } from '../js/mex.js';
import { morModels } from '../js/mor.js';
import { cdmxModels } from '../js/cdmx.js';
import { otrosModels } from '../js/bld-otros.js';
const st = STYLES.paper, T = st.slab, s = st.gap, WY = T * .35, BY = T * .62;
let cur = null;
let built = [];
const ctx = { T, mesh: b => { b.build(); built.push(...(b.rec || [])); return new THREE.Group(); }, tile: (edges, seed) => { cur = { edges, seed, id: seed }; setGround(edges, seed, T); return new THREE.Group(); } };
const all = { ...otrosModels(ctx), ...cdmxModels(ctx), ...mexModels(ctx), ...morModels(ctx), ...estadosModels(ctx) };
const want = process.argv.slice(2);
const ground = (x, z) => { if (!cur) return T; const t = terrainAt(cur, x, z, s); return t === 'water' || t === 'sea' ? WY : t === 'beach' ? BY : T; };
const round = n => n.startsWith('ico') || n.startsWith('oct');
let total = 0;
for (const [name, fn] of Object.entries(all)) {
  if (want.length && !want.some(w => name === w || name.startsWith(w + '.'))) continue;
  if (typeof fn !== 'function' || name === 'linked') continue;
  Builder.log = []; cur = null; built = []; setGround(null);
  try { fn(); } catch (e) { console.log(name, 'ERROR', e.message); continue; }
  Builder.log = null; setGround(null);
  const L = built, bad = [];
  for (const a of L) {
    const cx = (a.x0 + a.x1) / 2, cz = (a.z0 + a.z1) / 2, g = ground(cx, cz), d = a.y0 - g;
    if (d < .012 || d > .12) continue;
    const held = L.some(o => o !== a && o.x0 <= a.x1 + .01 && a.x0 <= o.x1 + .01 && o.z0 <= a.z1 + .01 && a.z0 <= o.z1 + .01 && o.y1 >= a.y0 - .015 && o.y0 < a.y0 - .003);
    const hung = L.some(o => o !== a && o.x0 <= a.x1 + .01 && a.x0 <= o.x1 + .01 && o.z0 <= a.z1 + .01 && a.z0 <= o.z1 + .01 && o.y0 <= a.y1 + .015 && o.y0 > a.y0 + .02 && o.y1 > a.y1 + .002);
    if (!held && !hung) bad.push(`(${cx.toFixed(2)},${cz.toFixed(2)}) +${d.toFixed(3)}`);
  }
  if (bad.length) { total++; console.log(name, bad.length, bad.slice(0, 4).join(' ')); }
}
console.log('piezas con cosas volando:', total);
