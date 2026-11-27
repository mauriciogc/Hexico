// Caminos que unen lo que va junto: pueblos, rincones y joyas de la isla se unen con caminos de tierra que
// cruzan la pradera, el campo y el bosque (y el agua con un puentecito). Solo es dibujo: las reglas no cambian.
// computeRoads decide por dónde (world.js lo llama cuando cambia la isla) y drawRoads los pinta en cada loseta
// (models.js, antes que los árboles: lo que ocupa va en avoid).
import * as THREE from '../vendor/three.module.min.js';
import { DIRS } from './engine.js';

// cuántas losetas puede cruzar un camino entre dos lugares (más lejos, no se unen)
export const ROAD_MAX = 4;
// lo que cuesta cruzar cada terreno (el camino prefiere la pradera y el campo; el agua, solo si no hay de otra)
export const ROAD_COST = { grass: 1, field: 1, forest: 1.6, water: 2.6 };

// cells: Map clave → { q, r, settle } (lugar a unir; settle = su grupo: las celdas de una pieza grande traen el
// mismo) o { q, r, cost } (se puede cruzar). Lo que no está, no se cruza.
// Devuelve Map clave → orillas (del mundo, 0-5) por donde sale el camino en esa loseta.
export function computeRoads(cells) {
  const K = (q, r) => q + ',' + r;
  // los lugares que se tocan son uno solo (un rincón pegado al pueblo ya está unido)
  const up = new Map();
  const find = x => { while (up.get(x) !== x) { up.set(x, up.get(up.get(x))); x = up.get(x); } return x; };
  const join = (a, b) => { a = find(a); b = find(b); if (a !== b) up.set(a < b ? b : a, a < b ? a : b); };
  const keys = [...cells.keys()].sort();
  for (const k of keys) { const c = cells.get(k); if (c.settle) { up.set(k, k); } }
  for (const k of keys) { const c = cells.get(k); if (c.settle && c.settle !== k && cells.get(c.settle)?.settle) join(k, c.settle); }
  for (const k of keys) {
    const c = cells.get(k); if (!c.settle) continue;
    for (const [dq, dr] of DIRS) { const n = K(c.q + dq, c.r + dr); if (cells.get(n)?.settle) join(k, n); }
  }
  const groups = new Map();
  for (const k of keys) if (cells.get(k).settle) { const g = find(k); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(k); }
  if (groups.size < 2) return new Map();
  // de cada lugar, el camino más barato a cada otro lugar (Dijkstra por las losetas que se cruzan)
  const cand = [];
  for (const [g, list] of groups) {
    const dist = new Map(), steps = new Map(), from = new Map(), best = new Map();
    let open = [];
    for (const k of list) {
      const c = cells.get(k);
      DIRS.forEach(([dq, dr]) => {
        const n = K(c.q + dq, c.r + dr), m = cells.get(n);
        if (!m || m.settle || m.cost == null) return;
        if (!dist.has(n) || m.cost < dist.get(n)) { dist.set(n, m.cost); steps.set(n, 1); from.set(n, k); open.push(n); }
      });
    }
    const done = new Set();
    while (open.length) {
      open.sort((a, b) => dist.get(a) - dist.get(b) || (a < b ? -1 : 1));
      const cur = open.shift(); if (done.has(cur)) continue; done.add(cur);
      const c = cells.get(cur), d = dist.get(cur), st = steps.get(cur);
      DIRS.forEach(([dq, dr]) => {
        const n = K(c.q + dq, c.r + dr), m = cells.get(n); if (!m) return;
        if (m.settle) {
          const h = find(n); if (h === g) return;
          if (!best.has(h) || d < best.get(h).d) best.set(h, { d, end: cur, to: n });
          return;
        }
        if (m.cost == null || st >= ROAD_MAX) return;
        const nd = d + m.cost;
        if (!dist.has(n) || nd < dist.get(n)) { dist.set(n, nd); steps.set(n, st + 1); from.set(n, cur); open.push(n); }
      });
    }
    for (const [h, { d, end, to }] of best) {
      if (h < g) continue; // cada par una vez (el otro lado encuentra el mismo costo)
      const path = [to, end]; let x = end; while (from.has(x)) { x = from.get(x); path.push(x); }
      cand.push({ d, a: g, b: h, path: path.reverse() });
    }
  }
  // se une todo con lo más barato (árbol: sin caminos de más que den vueltas)
  cand.sort((x, y) => x.d - y.d || (x.a + x.b < y.a + y.b ? -1 : 1));
  const up2 = new Map([...groups.keys()].map(k => [k, k]));
  const f2 = x => { while (up2.get(x) !== x) x = up2.get(x); return x; };
  const out = new Map();
  const add = (k, e) => { if (!out.has(k)) out.set(k, new Set()); out.get(k).add(e); };
  for (const c of cand) {
    const a = f2(c.a), b = f2(c.b); if (a === b) continue;
    up2.set(a, b);
    for (let i = 0; i + 1 < c.path.length; i++) {
      const A = cells.get(c.path[i]), B = cells.get(c.path[i + 1]);
      const k = DIRS.findIndex(([dq, dr]) => A.q + dq === B.q && A.r + dr === B.r);
      if (k < 0) continue;
      add(c.path[i], k); add(c.path[i + 1], (k + 3) % 6);
    }
  }
  return new Map([...out].map(([k, s]) => [k, [...s].sort()]));
}

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
const DIRT = '#c39a62', EDGE = '#a9824e', PLANK = '#9a7a56';
const isW = t => t === 'water' || t === 'sea';

// Pinta los caminos de la loseta (tile.roads = orillas propias). En el pueblo es solo la entrada (de la orilla
// hacia adentro); con dos salidas, una curva; con una o más de dos, del centro a cada orilla.
export function drawRoads(b, tile, { T, s, terr, gy, avoid }) {
  const R = tile.roads; if (!R?.length) return;
  const town = tile.edges.filter(e => e === 'town').length >= 3;
  const mid = k => { const a = k * Math.PI / 3, c = (k + 1) * Math.PI / 3; return [s * (Math.cos(a) + Math.cos(c)) / 2, s * (Math.sin(a) + Math.sin(c)) / 2]; };
  const curves = [];
  if (town) R.forEach(k => { const m = mid(k); curves.push(t => [m[0] * (1 - t * .5), m[1] * (1 - t * .5)]); });
  else if (R.length === 2) {
    const a = mid(R[0]), c = mid(R[1]);
    curves.push(t => [(1 - t) ** 2 * a[0] + (t * t) * c[0], (1 - t) ** 2 * a[1] + (t * t) * c[1]]);
  } else {
    R.forEach(k => { const m = mid(k); curves.push(t => [m[0] * (1 - t), m[1] * (1 - t)]); });
    b.shape('cyl12', V(0, gy(0, 0) - .002, 0), V(.1, .008, .1), C(DIRT));
    avoid.push([0, 0, .13]);
  }
  const forest = tile.edges.includes('forest');
  for (const f of curves) {
    const n = 16;
    for (let i = 0; i < n; i++) {
      const [x0, z0] = f(i / n), [x1, z1] = f((i + 1) / n), x = (x0 + x1) / 2, z = (z0 + z1) / 2;
      const len = Math.hypot(x1 - x0, z1 - z0), rot = Math.atan2(x1 - x0, z1 - z0);
      const t = terr(x, z);
      if (isW(t)) {
        // puentecito de tablas con barandal
        b.shape('box', V(x, T + .004, z), V(.11, .012, len * 1.05), C(PLANK), { rot: E(0, rot, 0) });
        if (i % 2 === 0) for (const sd of [-1, 1]) {
          const px = x + Math.cos(rot) * .055 * sd, pz = z - Math.sin(rot) * .055 * sd;
          b.shape('box', V(px, T + .016, pz), V(.006, .03, .006), C('#7a5a3e'));
          b.shape('box', V(px, T + .042, pz), V(.004, .004, len * 2.1), C('#7a5a3e'), { rot: E(0, rot, 0) });
        }
      } else {
        const y = gy(x, z);
        // borde de tierra más oscura y el camino encima: se lee desde lejos
        b.shape('box', V(x, y - .003, z), V(.15, .006, len * 1.12), C(EDGE), { rot: E(0, rot, 0) });
        b.shape('box', V(x, y - .002, z), V(.11, .007, len * 1.12), C(DIRT), { rot: E(0, rot, 0) });
      }
      avoid.push([x, z, forest ? .12 : .095]);
    }
  }
}
