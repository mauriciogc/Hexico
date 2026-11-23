// Medianos de la Ciudad de México: lugares típicos de la ciudad que no son un edificio famoso en particular.
// Ocupan la loseta entera y se CONECTAN: «conn» son las orillas (0-5) que tocan a otro mediano;
// por ahí siguen la calle, el tianguis o la avenida, y los edificios voltean su entrada hacia la calle.
// linked(nombre) arma una islita con varias piezas conectadas (para ver cómo embonan).
import * as THREE from '../vendor/three.module.min.js';
import { Builder, hexToWorld } from './models.js';
import { house2, WALLS, CITY } from './decor-mx.js';
import { rng as rnd, DIRS } from './engine.js';
import { bar } from './bld-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
const inHex = (x, z, m = .82) => Math.max(Math.abs(x * .866 + z * .5), Math.abs(z), Math.abs(-x * .866 + z * .5)) < m * .866;
const ang = k => (30 + 60 * k) * Math.PI / 180;
const MID = .866; // del centro a la mitad de una orilla
const dir = k => [Math.cos(ang(k)), Math.sin(ang(k))];
// punto a distancia d por el rumbo k, corrido «side» hacia un lado
const along = (k, d, side = 0) => { const [c, s] = dir(k); return [c * d - s * side, s * d + c * side]; };
// giro para que el frente (+z) de una pieza mire hacia (fx, fz)
const face = (fx, fz) => Math.atan2(fx, fz);
const ASPH = '#8f8a80', WALK = '#e6e0d2', LINE = '#f2efe6', PLAZA = '#d6cdb9';
const LONA = ['#e84a8a', '#2fa3d9'];
export const METRO = '#f07a1a';
// letrero del metro: poste y cuadro naranja con una «M» blanca, mirando hacia rot
export function metroSign(b, x, y, z, rot = 0, h = .26) {
  const c = Math.cos(rot), s = Math.sin(rot), at = (u, v) => [x + u * c + v * s, z - u * s + v * c];
  b.shape('box', V(x, y, z), V(.014, h, .014), C('#4a4a52'), { rot: E(0, rot, 0) });
  b.shape('box', V(x, y + h, z), V(.1, .1, .02), C(METRO), { rot: E(0, rot, 0) });
  // la «M»: dos patas y la V del centro, en blanco sobre el cuadro
  const P = (u, yy) => { const [px, pz] = at(u, .012); return V(px, y + h + yy, pz); };
  for (const u of [-.032, .032]) bar(b, P(u, .02), P(u, .08), .014, '#ffffff');
  bar(b, P(-.032, .08), P(0, .04), .012, '#ffffff');
  bar(b, P(.032, .08), P(0, .04), .012, '#ffffff');
}

export function cdmxMedianos(ctx) {
  const { tile, mesh, T } = ctx;
  const ground = (seed, edges = Array(6).fill('grass')) => tile(edges, seed, { grass: { top: PLAZA, side: '#bcb096' } }, { hasBuilding: true, bare: true });

  // tramo recto por el rumbo k, de d0 a d1 desde el centro
  function seg(b, k, d0, d1, y, w, h, col) {
    const a = ang(k), m = (d0 + d1) / 2;
    b.shape('box', V(Math.cos(a) * m, y, Math.sin(a) * m), V(d1 - d0, h, w), C(col), { rot: E(0, -a, 0) });
  }
  // calle: banqueta, asfalto y rayas por cada orilla conectada
  function road(b, conn, w = .2, { walk = .07, dash = true, col = ASPH } = {}) {
    for (const k of conn) { seg(b, k, 0, MID, T - .006, w + walk * 2, .02, WALK); seg(b, k, 0, MID, T - .004, w, .022, col); }
    b.shape('cyl12', V(0, T - .006, 0), V(w / 2 + walk, .02, w / 2 + walk), C(WALK));
    b.shape('cyl12', V(0, T - .004, 0), V(w / 2, .022, w / 2), C(col));
    if (dash) for (const k of conn) for (let d = w / 2 + .06; d < MID - .04; d += .13) seg(b, k, d, d + .06, T + .018, .012, .002, LINE);
  }
  // pedazo de banqueta desde la entrada de un edificio hasta la orilla k (donde está la calle vecina)
  const stub = (b, k, d0, w = .14) => seg(b, k, d0, MID, T - .006, w, .02, WALK);
  function person(b, x, z, col, y = T) {
    b.shape('cyl6', V(x, y, z), V(.014, .045, .014), C(col));
    b.shape('oct1', V(x, y + .057, z), V(.012, .012, .012), C('#c68a5a'));
  }
  function lamp(b, x, z) { b.shape('cyl6', V(x, T, z), V(.006, .16, .006), C('#3a3a46')); b.shape('oct1', V(x, T + .165, z), V(.016, .016, .016), C('#fff1b8')); }
  function jacaranda(b, x, z, sc, r) {
    b.shape('trunk', V(x, T, z), V(.014 * sc, .09 * sc, .014 * sc), C('#6e5640'));
    for (let i = 0; i < 2; i++) b.shape('oct1', V(x + (r() - .5) * .05 * sc, T + (.13 + r() * .04) * sc, z + (r() - .5) * .05 * sc), V(.065 * sc, .05 * sc, .065 * sc), C(['#9b7fd4', '#b39ae0', '#8a6cc8'][i + Math.floor(r() * 2)]), { sway: .7 });
  }
  function car(b, x, z, rot, col) {
    b.shape('box', V(x, T + .018, z), V(.06, .03, .11), C(col), { rot: E(0, rot, 0) });
    b.shape('box', V(x, T + .048, z), V(.052, .024, .06), C('#cfe6ee'), { rot: E(0, rot, 0) });
    b.shape('box', V(x, T + .072, z), V(.054, .004, .062), C(col), { rot: E(0, rot, 0) });
  }
  // casa de ciudad de dos pisos con azotea, balcón y a veces tinaco, mirando hacia (fx, fz)
  function cityHouse(b, x, z, fx, fz, r, h = .16 + r() * .1) {
    const w = .13 + r() * .04, rot = face(fx, fz);
    house2(b, x, T, z, w, .12, h, CITY[Math.floor(r() * CITY.length)], rot, () => .9);
    if (r() < .5) b.shape('cyl12', V(x - fx * .02, T + h + .014, z - fz * .02), V(.02, .035, .02), C('#2e2e2e'));
  }
  // casas a los dos lados de cada calle, más las que caben entre calles
  function rowHouses(b, conn, off, r, { skip = () => false, h } = {}) {
    for (const k of conn) for (const side of [-1, 1]) for (let d = .2; d < MID - .1; d += .19) {
      const [x, z] = along(k, d, side * off); if (!inHex(x, z, .86) || skip(x, z)) continue;
      if (conn.some(j => j !== k && Math.abs(((ang(j) - Math.atan2(z, x)) + 9.42) % 6.283 - 3.14) < .5)) continue;
      const [c, s] = dir(k); cityHouse(b, x, z, s * side, -c * side, r, h);
    }
  }
  const fill = (b, conn, r, rad = .55) => {
    for (let i = 0; i < 6; i++) {
      const a = ang(i);
      if (conn.some(j => Math.abs(((ang(j) - a) + 9.42) % 6.283 - 3.14) < .7)) continue;
      const x = Math.cos(a) * rad, z = Math.sin(a) * rad; cityHouse(b, x, z, -Math.cos(a), -Math.sin(a), r);
    }
  };

  // ---------- calles ----------
  function calleTile(seed = 51, conn = [0, 3]) {
    const g = ground(seed), b = new Builder(), r = rnd(seed);
    road(b, conn, .18);
    rowHouses(b, conn, .23, r);
    fill(b, conn, r);
    for (const k of conn) { const [x, z] = along(k, .45, .14); lamp(b, x, z); }
    const k0 = conn[0], [cx, cz] = along(k0, .35, -.045); car(b, cx, cz, -ang(k0) + Math.PI / 2, ['#f4a6c0', '#f6efe0'][seed % 2]);
    { const [px, pz] = along(conn[conn.length - 1], .3, .13); person(b, px, pz, '#3b6e8f'); }
    g.add(mesh(b)); return g;
  }
  function tianguisTile(seed = 52, conn = [0, 3]) {
    const g = ground(seed), b = new Builder(), r = rnd(seed);
    road(b, conn, .26, { dash: false, col: '#a49e92' });
    for (const k of conn) for (const side of [-1, 1]) for (let d = .08; d < MID - .06; d += .16) {
      const [x, z] = along(k, d, side * .1), rot = -ang(k);
      b.shape('box', V(x, T, z), V(.11, .045, .06), C('#a0703f'), { rot: E(0, rot, 0) });
      b.shape('box', V(x, T + .045, z), V(.09, .02, .045), C(['#e74c3c', '#f39c12', '#2ecc71', '#f1c40f', '#ecf0f1'][Math.floor(r() * 5)]), { rot: E(0, rot, 0) });
      const [lx, lz] = along(k, d, side * .07);
      b.shape('box', V(lx, T + .14, lz), V(.13, .006, .14), C(LONA[(Math.round(d / .16) + (side > 0 ? 1 : 0)) % 2]), { rot: E(side * .18, rot, 0) });
      const [px, pz] = along(k, d, side * .155); b.shape('box', V(px, T, pz), V(.006, .15, .006), C('#d0d4d8'));
    }
    for (let i = 0; i < 5; i++) { const k = conn[i % conn.length], [x, z] = along(k, .1 + r() * .65, (r() - .5) * .06); person(b, x, z, ['#e98a5b', '#7fb8e0', '#c9a7e0', '#f6d36b', '#fbf6ec'][i]); }
    rowHouses(b, conn, .3, r, { h: .13 });
    g.add(mesh(b)); return g;
  }
  function avenidaTile(seed = 53, conn = [0, 3]) {
    if (conn.length >= 3) return glorietaTile(seed, conn);
    const g = ground(seed), b = new Builder(), r = rnd(seed);
    road(b, conn, .38, { dash: false });
    for (const k of conn) {
      seg(b, k, 0, MID, T - .002, .08, .03, '#8fbf6a');
      for (let d = .12; d < MID; d += .2) { const [x, z] = along(k, d); jacaranda(b, x, z, .75, r); }
      const [cx, cz] = along(k, .55, .1); car(b, cx, cz, -ang(k) + Math.PI / 2, ['#e8b4a0', '#f6efe0', '#3b6e8f'][Math.floor(r() * 3)]);
    }
    // edificios altos a los lados
    for (const k of conn) for (const side of [-1, 1]) for (let d = .25; d < MID - .1; d += .26) {
      const [x, z] = along(k, d, side * .36); if (!inHex(x, z, .9)) continue;
      const h = .3 + r() * .35, w = .15, col = ['#8fb3c9', '#a9c3d3', '#e8b4a0', '#f2dba0', '#c9b6e4'][Math.floor(r() * 5)];
      b.shape('box', V(x, T, z), V(w, h, w), C(col), { rot: E(0, -ang(k), 0) });
      for (let y = .05; y < h - .02; y += .045) b.shape('box', V(x, T + y, z), V(w * 1.01, .01, w * 1.01), C(col).multiplyScalar(.85), { rot: E(0, -ang(k), 0) });
    }
    g.add(mesh(b)); return g;
  }
  function glorietaTile(seed = 54, conn = [0, 2, 4]) {
    const g = ground(seed), b = new Builder(), r = rnd(seed);
    road(b, conn, .32, { dash: false });
    b.shape('cyl12', V(0, T - .004, 0), V(.34, .023, .34), C(ASPH));
    b.shape('cyl12', V(0, T, 0), V(.22, .03, .22), C('#8fbf6a'));
    b.shape('cyl12', V(0, T + .03, 0), V(.12, .03, .12), C(WALK));
    b.shape('cyl12', V(0, T + .055, 0), V(.1, .008, .1), C('#6fc3e0'));
    b.shape('cyl12', V(0, T + .03, 0), V(.025, .1, .025), C(WALK));
    b.shape('cone8', V(0, T + .13, 0), V(.03, .07, .03), C('#bfe6f2'));
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .5; jacaranda(b, Math.cos(a) * .18, Math.sin(a) * .18, .7, r); }
    for (let i = 0; i < 6; i++) {
      if (conn.includes(i)) continue;
      const a = ang(i), x = Math.cos(a) * .58, z = Math.sin(a) * .58, h = .35 + r() * .3, col = ['#8fb3c9', '#e8b4a0', '#f2dba0', '#c9b6e4'][i % 4];
      b.shape('box', V(x, T, z), V(.17, h, .17), C(col), { rot: E(0, -a, 0) });
      for (let y = .05; y < h - .02; y += .045) b.shape('box', V(x, T + y, z), V(.172, .01, .172), C(col).multiplyScalar(.85), { rot: E(0, -a, 0) });
    }
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + .3; car(b, Math.cos(a) * .28, Math.sin(a) * .28, -a, ['#f4a6c0', '#f6efe0', '#3b6e8f'][i]); }
    g.add(mesh(b)); return g;
  }
  // ---------- edificios que dan a la calle ----------
  function vecindadTile(seed = 55, conn = [0]) {
    const g = ground(seed), b = new Builder(), r = rnd(seed), k = conn[0] ?? 0, a = ang(k), rot = face(Math.cos(a), Math.sin(a));
    for (const j of conn.length ? conn : [k]) stub(b, j, .3, .2);
    const P = (lx, lz) => { const c = Math.cos(rot), s = Math.sin(rot); return [lx * c + lz * s, -lx * s + lz * c]; };
    const wall = WALLS[seed % WALLS.length];
    // U de dos pisos alrededor del patio, con pasillo arriba
    for (const [lx, lz, w, d] of [[0, -.24, .5, .12], [-.22, .02, .12, .4], [.22, .02, .12, .4]]) {
      const [x, z] = P(lx, lz); b.shape('box', V(x, T, z), V(w, .22, d), C(wall), { rot: E(0, rot, 0) });
      b.shape('box', V(x, T + .22, z), V(w * 1.03, .014, d * 1.03), C(wall).multiplyScalar(.85), { rot: E(0, rot, 0) });
    }
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const [x, z] = P(sx * .155, -.12 + i * .12); b.shape('box', V(x, T, z), V(.006, .06, .03), C('#6b4226'), { rot: E(0, rot, 0) }); b.shape('box', V(x, T + .13, z), V(.006, .05, .03), C('#3b6e8f'), { rot: E(0, rot, 0) }); }
    for (const sx of [-1, 1]) { const [x, z] = P(sx * .14, .02); b.shape('box', V(x, T + .11, z), V(.04, .008, .42), C('#5a4632'), { rot: E(0, rot, 0) }); }
    { const [x, z] = P(0, .27); b.shape('box', V(x, T, z), V(.32, .16, .05), C(wall), { rot: E(0, rot, 0) }); const [dx, dz] = P(0, .3); b.shape('box', V(dx, T, dz), V(.07, .11, .006), C('#6b4226'), { rot: E(0, rot, 0) }); }
    for (let i = 0; i < 3; i++) { const [x, z] = P(-.08 + i * .08, -.13); b.shape('box', V(x, T, z), V(.06, .05, .05), C('#c9c0b0'), { rot: E(0, rot, 0) }); }
    for (const lz of [-.02, .08]) { const [x0, z0] = P(-.15, lz), [x1, z1] = P(.15, lz); b.shape('box', V((x0 + x1) / 2, T + .17, (z0 + z1) / 2), V(.3, .002, .002), C('#5a5a5a'), { rot: E(0, rot, 0) }); for (let i = 0; i < 5; i++) { const [x, z] = P(-.12 + i * .06, lz); b.shape('box', V(x, T + .135, z), V(.035, .035, .004), C(['#c8352e', '#f6d36b', '#7fb8e0', '#fbf6ec', '#c9a7e0'][i]), { rot: E(0, rot, 0) }); } }
    for (let i = 0; i < 4; i++) { const [x, z] = P(-.1 + i * .065, .17); b.shape('cyl6', V(x, T, z), V(.018, .03, .018), C('#c27a45')); b.shape('oct1', V(x, T + .04, z), V(.02, .018, .02), C(['#e84a8a', '#5f9e6a', '#f2c230', '#5f9e6a'][i])); }
    { const [x, z] = P(.05, .05); person(b, x, z, '#f4a6b8'); const [x2, z2] = P(-.05, .0); person(b, x2, z2, '#7fb8e0'); }
    fill(b, [k, (k + 1) % 6, (k + 5) % 6, (k + 2) % 6, (k + 4) % 6], r);
    g.add(mesh(b)); return g;
  }
  function pulqueriaTile(seed = 56, conn = [0]) {
    const g = ground(seed), b = new Builder(), r = rnd(seed), k = conn[0] ?? 0, a = ang(k), rot = face(Math.cos(a), Math.sin(a));
    for (const j of conn.length ? conn : [k]) stub(b, j, .2, .24);
    const P = (lx, lz) => { const c = Math.cos(rot), s = Math.sin(rot); return [lx * c + lz * s, -lx * s + lz * c]; };
    const [x, z] = P(0, -.02);
    b.shape('box', V(x, T, z), V(.42, .2, .26), C('#f2dba0'), { rot: E(0, rot, 0) });
    b.shape('box', V(x, T + .2, z), V(.44, .016, .28), C('#e2b860'), { rot: E(0, rot, 0) });
    // mural de colores al frente: franjas y figuras
    const cols = ['#3a8f6a', '#e84a8a', '#2fa3d9', '#f07a3a', '#9b59b6'];
    for (let i = 0; i < 5; i++) { const [fx, fz] = P(-.17 + i * .085, .112); b.shape('box', V(fx, T + .1, fz), V(.07, .07, .004), C(cols[i]), { rot: E(0, rot, 0) }); b.shape('oct1', V(fx, T + .135, fz + 0), V(.018, .018, .006), C('#fbf6ec'), { rot: E(0, rot, 0) }); }
    { const [fx, fz] = P(0, .113); b.shape('box', V(fx, T + .165, fz), V(.3, .03, .004), C('#c8352e'), { rot: E(0, rot, 0) }); }
    for (const sx of [-1, 1]) { const [fx, fz] = P(sx * .02, .114); b.shape('box', V(fx, T + .01, fz), V(.035, .05, .004), C('#8a5a3a'), { rot: E(0, rot + sx * .4, 0) }); }
    for (let i = 0; i < 3; i++) { const [bx, bz] = P(.15 + (i % 2) * .05, .17 + Math.floor(i / 2) * .05); b.shape('cyl12', V(bx, T, bz), V(.024, .05, .024), C('#8a5a3a')); }
    { const [px, pz] = P(-.12, .2); person(b, px, pz, '#fbf6ec'); const [p2x, p2z] = P(-.07, .22); person(b, p2x, p2z, '#3b6e8f'); }
    for (const [lx, lz] of [[-.32, -.25], [.32, -.25]]) { const [hx, hz] = P(lx, lz); if (inHex(hx, hz, .9)) cityHouse(b, hx, hz, Math.cos(a), Math.sin(a), r); }
    fill(b, [k, (k + 1) % 6, (k + 5) % 6], r, .6);
    g.add(mesh(b)); return g;
  }
  function jardinTile(seed = 58, conn = [0, 2, 4]) {
    const g = ground(seed), b = new Builder(), r = rnd(seed);
    b.shape('cyl12', V(0, T - .008, 0), V(.62, .02, .62), C('#8fbf6a'));
    for (let k = 0; k < 6; k++) seg(b, k, 0, conn.includes(k) ? MID : .6, T - .004, .11, .02, WALK);
    b.shape('cyl12', V(0, T - .004, 0), V(.16, .022, .16), C(WALK));
    b.shape('cyl12', V(0, T, 0), V(.1, .04, .1), C('#c9c0b0'));
    b.shape('cyl12', V(0, T + .036, 0), V(.085, .006, .085), C('#6fc3e0'));
    b.shape('cyl6', V(0, T + .04, 0), V(.014, .06, .014), C('#c9c0b0'));
    for (let k = 0; k < 6; k++) {
      const a = ang(k) + Math.PI / 6, x = Math.cos(a) * .4, z = Math.sin(a) * .4;
      (k % 2 ? jacaranda : (bb, xx, zz, sc, rr) => { bb.shape('trunk', V(xx, T, zz), V(.016, .09, .016), C('#6e5640')); bb.shape('oct1', V(xx, T + .15, zz), V(.08, .07, .08), C('#5f9e6a').multiplyScalar(.9 + rr() * .2), { sway: .6 }); })(b, x, z, 1, r);
      const [bx, bz] = along(k, .28, .085); b.shape('box', V(bx, T, bz), V(.08, .02, .025), C('#3a8f6a'), { rot: E(0, -ang(k), 0) });
    }
    // organillero con su cilindro, y globero con globos de colores
    { const [x, z] = along(1, .22, -.09); b.shape('box', V(x, T, z), V(.05, .08, .04), C('#7a4a2a')); b.shape('box', V(x, T + .08, z), V(.055, .012, .045), C('#c8352e')); person(b, x + .04, z, '#8a7a4a'); b.shape('cyl6', V(x + .04, T + .065, z), V(.02, .01, .02), C('#8a7a4a')); }
    { const [x, z] = along(4, .24, .09); person(b, x, z, '#fbf6ec'); b.shape('cyl6', V(x + .01, T + .04, z), V(.002, .12, .002), C('#5a5a5a')); for (let i = 0; i < 6; i++) b.shape('oct1', V(x + .01 + Math.cos(i) * .025, T + .17 + (i % 3) * .015, z + Math.sin(i) * .025), V(.017, .02, .017), C(['#e84a8a', '#f2c230', '#2fa3d9', '#4caf50', '#f07a3a', '#9b59b6'][i])); }
    for (let i = 0; i < 3; i++) { const [x, z] = along(2 + i, .16 + r() * .1, .05); person(b, x, z, ['#f6d36b', '#7fb8e0', '#e98a5b'][i]); }
    g.add(mesh(b)); return g;
  }
  function mercadoFloresTile(seed = 59, conn = [3, 4]) {
    const edges = [0, 1, 2, 3, 4, 5].map(k => conn.includes(k) ? 'water' : 'grass');
    const g = ground(seed, edges), b = new Builder(), r = rnd(seed);
    const away = [0, 1, 2, 3, 4, 5].filter(k => !conn.includes(k));
    const fl = ['#e84a8a', '#f2c230', '#f07a3a', '#fbf6ec', '#c8352e', '#9b59b6', '#f4a6c0'];
    // puestos en dos hileras, del lado de tierra, con cubetas de flores
    const mid = away.length ? away.reduce((s, k) => [s[0] + dir(k)[0], s[1] + dir(k)[1]], [0, 0]) : [1, 0];
    const ma = Math.atan2(mid[1], mid[0]), mc = Math.cos(ma), ms = Math.sin(ma);
    for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) {
      const u = .12 + row * .2, v = -.27 + i * .18, x = mc * u - ms * v, z = ms * u + mc * v; if (!inHex(x, z, .85)) continue;
      b.shape('box', V(x, T, z), V(.13, .04, .1), C('#8a6a4a'), { rot: E(0, -ma, 0) });
      for (let k = 0; k < 2; k++) { const ox = (k - .5) * .06, px = x - ms * ox, pz = z + mc * ox; b.shape('box', V(px, T + .04, pz), V(.04, .02, .06), C('#c9c0b0'), { rot: E(0, -ma, 0) }); b.shape('oct1', V(px, T + .07, pz), V(.03, .022, .04), C(fl[Math.floor(r() * fl.length)]), { rot: E(0, -ma, 0) }); }
      b.shape('box', V(x, T + .15, z), V(.15, .006, .14), C(LONA[(row + i) % 2]), { rot: E(0, -ma, .1) });
      for (const [dx, dz] of [[-.06, -.05], [.06, -.05], [-.06, .05], [.06, .05]]) b.shape('box', V(x + mc * dz - ms * dx, T, z + ms * dz + mc * dx), V(.006, .15, .006), C('#d0d4d8'));
    }
    // muelle hacia cada orilla de agua, con chalupa de flores
    for (const k of conn) {
      seg(b, k, .3, .72, T * .35 + .03, .08, .014, '#b08a5e');
      const [x, z] = along(k, .62, .1);
      b.shape('box', V(x, T * .35 + .005, z), V(.07, .025, .16), C('#3a7d5a'), { rot: E(0, -ang(k) + Math.PI / 2, 0) });
      for (let i = 0; i < 4; i++) b.shape('oct1', V(x + (r() - .5) * .04, T * .35 + .04, z + (r() - .5) * .08), V(.02, .016, .02), C(fl[i]));
    }
    for (let i = 0; i < 4; i++) { const u = .02 + r() * .25, v = (r() - .5) * .4; person(b, mc * u - ms * v, ms * u + mc * v, ['#fbf6ec', '#7fb8e0', '#f4a6b8', '#f6d36b'][i]); }
    g.add(mesh(b)); return g;
  }
  function metroTile(seed = 60, conn = [0, 3]) {
    const g = ground(seed), b = new Builder(), r = rnd(seed);
    road(b, conn, .2);
    const k = conn[0] ?? 0, a = ang(k) + Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
    // boca: escaleras que bajan bajo un techo naranja, con barandal naranja y piso de loseta naranja alrededor
    const ex = ca * .3, ez = sa * .3, rot = -a;
    b.shape('box', V(ex, T - .005, ez), V(.34, .02, .26), C('#e9a46a'), { rot: E(0, rot, 0) });
    b.shape('box', V(ex, T - .003, ez), V(.2, .02, .14), C('#2a2622'), { rot: E(0, rot, 0) });
    for (let i = 0; i < 5; i++) b.shape('box', V(ex + ca * (i * .022 - .04), T - .001, ez + sa * (i * .022 - .04)), V(.022, .02, .12), C('#9a948a'), { rot: E(0, rot, 0) });
    for (const sx of [-1, 1]) b.shape('box', V(ex - sa * sx * .075, T, ez + ca * sx * .075), V(.22, .05, .012), C(METRO), { rot: E(0, rot, 0) });
    b.shape('box', V(ex - ca * .11, T, ez - sa * .11), V(.012, .05, .16), C(METRO), { rot: E(0, rot, 0) });
    b.shape('box', V(ex, T + .14, ez), V(.28, .014, .2), C(METRO), { rot: E(0, rot, .1) });
    b.shape('box', V(ex, T + .155, ez), V(.24, .006, .16), C('#f6b36a'), { rot: E(0, rot, .1) });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.shape('cyl6', V(ex + ca * sx * .11 - sa * sz * .09, T, ez + sa * sx * .11 + ca * sz * .09), V(.006, .14, .006), C('#5a5a5a'));
    // letreros del metro: uno alto junto a la boca y otro en la esquina, mirando a la calle
    metroSign(b, ex - sa * .16 + ca * .1, T, ez + ca * .16 + sa * .1, face(-ca, -sa), .34);
    metroSign(b, ex + sa * .22 - ca * .15, T, ez - ca * .22 - sa * .15, face(-ca, -sa), .24);
    // paradero: micros verdes del otro lado de la calle
    for (let i = 0; i < 2; i++) { const [x, z] = along(k, .3 + i * .25, -.13); const rr = -ang(k) + Math.PI / 2; b.shape('box', V(x, T + .02, z), V(.08, .07, .19), C('#4caf6a'), { rot: E(0, rr, 0) }); b.shape('box', V(x, T + .06, z), V(.082, .02, .18), C('#cfe6ee'), { rot: E(0, rr, 0) }); b.shape('box', V(x, T + .02, z), V(.082, .015, .192), C('#fbf6ec'), { rot: E(0, rr, 0) }); }
    // puestos y gente
    for (let i = 0; i < 3; i++) { const x = ca * .5 + Math.cos(i * 1.3 - 1) * .12, z = sa * .5 + Math.sin(i * 1.3 - 1) * .12; if (!inHex(x, z, .85)) continue; b.shape('box', V(x, T, z), V(.07, .045, .05), C('#fbf6ec')); b.shape('box', V(x, T + .1, z), V(.09, .006, .07), C(LONA[i % 2])); }
    for (let i = 0; i < 6; i++) { const x = ca * (.18 + r() * .2) + (r() - .5) * .2, z = sa * (.18 + r() * .2) + (r() - .5) * .2; person(b, x, z, ['#3b6e8f', '#c8352e', '#fbf6ec', '#f6d36b', '#7fb8e0', '#e98a5b'][i]); }
    // del otro lado: las vías a cielo abierto, entre bardas, con el tren naranja
    const rr = -ang(k), L = .62, side = -.4, at2 = (d, sd) => along(k, d, sd);
    { const [x, z] = at2(0, side); b.shape('box', V(x, T - .004, z), V(L * 2, .014, .2), C('#9a9284'), { rot: E(0, rr, 0) }); }
    for (const sd of [-.04, .04]) { const [x, z] = at2(0, side + sd); b.shape('box', V(x, T + .01, z), V(L * 2, .008, .008), C('#5a5650'), { rot: E(0, rr, 0) }); }
    for (const sd of [-.105, .105]) { const [x, z] = at2(0, side + sd); b.shape('box', V(x, T, z), V(L * 2, .04, .008), C('#d9d2c4'), { rot: E(0, rr, 0) }); }
    for (const d of [-.2, .06]) {
      const [x, z] = at2(d + .07, side);
      b.shape('box', V(x, T + .016, z), V(.24, .075, .08), C(METRO), { rot: E(0, rr, 0) });
      b.shape('box', V(x, T + .05, z), V(.23, .028, .082), C('#3a4650'), { rot: E(0, rr, 0) });
      b.shape('box', V(x, T + .091, z), V(.22, .01, .07), C('#f3eee2'), { rot: E(0, rr, 0) });
    }
    g.add(mesh(b)); return g;
  }

  const M = { calleTile, tianguisTile, avenidaTile, glorietaTile, vecindadTile, pulqueriaTile, jardinTile, mercadoFloresTile, metroTile };
  // islitas para ver las conexiones: [q, r, pieza o terreno]
  const LINKS = {
    calleTile: [[-1, 0, 'calleTile'], [0, 0, 'calleTile'], [1, 0, 'calleTile'], [0, 1, 'vecindadTile']],
    tianguisTile: [[-1, 0, 'tianguisTile'], [0, 0, 'tianguisTile'], [1, 0, 'tianguisTile'], [1, -1, 'calleTile']],
    avenidaTile: [[-1, 0, 'avenidaTile'], [0, 0, 'avenidaTile'], [1, 0, 'avenidaTile']],
    glorietaTile: [[0, 0, 'glorietaTile'], [1, 0, 'avenidaTile'], [-1, 1, 'avenidaTile'], [0, -1, 'avenidaTile']],
    vecindadTile: [[0, 0, 'vecindadTile'], [1, 0, 'calleTile'], [0, 1, 'calleTile'], [-1, 1, 'calleTile']],
    pulqueriaTile: [[0, 0, 'pulqueriaTile'], [1, 0, 'calleTile'], [1, -1, 'calleTile'], [0, 1, 'calleTile']],
    jardinTile: [[0, 0, 'jardinTile'], [1, 0, 'calleTile'], [-1, 1, 'calleTile'], [0, -1, 'calleTile']],
    mercadoFloresTile: [[0, 0, 'mercadoFloresTile'], [-1, 0, 'water'], [0, -1, 'water'], [1, -1, 'water'], [1, 0, 'calleTile']],
    metroTile: [[-1, 0, 'calleTile'], [0, 0, 'metroTile'], [1, 0, 'avenidaTile'], [0, 1, 'tianguisTile']],
  };
  // los edificios solo se conectan a calles; las calles entre sí y con todo
  const STREET = new Set(['calleTile', 'tianguisTile', 'avenidaTile', 'glorietaTile', 'jardinTile', 'metroTile']);
  function linked(name) {
    const lay = LINKS[name], g = new THREE.Group();
    const at = (q, rr) => lay.find(t => t[0] === q && t[1] === rr);
    let cx = 0, cz = 0; for (const [q, rr] of lay) { const p = hexToWorld(q, rr); cx += p.x / lay.length; cz += p.z / lay.length; }
    lay.forEach(([q, rr, what], i) => {
      let t;
      if (M[what]) {
        const conn = DIRS.map(([dq, dr], k) => { const n = at(q + dq, rr + dr); if (!n) return -1; const o = n[2]; if (what === 'mercadoFloresTile') return o === 'water' ? k : -1; if (o === 'water') return -1; return STREET.has(what) || STREET.has(o) ? k : -1; }).filter(k => k >= 0);
        t = M[what](70 + i * 13, conn);
      } else t = tile(Array(6).fill(what), 90 + i);
      const p = hexToWorld(q, rr); t.position.set(p.x - cx, 0, p.z - cz); g.add(t);
    });
    return g;
  }
  return { ...M, linked, LINKS };
}
