// Presupuesto: como las losetas normales, 3,500 triángulos POR LOSETA de la huella (joya de 7 ≤ 24,500,
// rincón de 3 ≤ 10,500). Medido: Zócalo de 7 = ~16,300.
// Joyas grandes de la Ciudad de México: piezas hechas a la medida de VARIAS losetas (no una loseta agrandada).
// Cada una trae su huella (cells, en coordenadas de hexágono q, r) y make() → grupo en coordenadas del mundo con
// (0, 0) en el centro de la primera celda. El piso va loseta por loseta, así que la orilla de afuera es de
// hexágonos normales y alrededor se siguen poniendo losetas.
import * as THREE from '../vendor/three.module.min.js';
import { Builder, hexToWorld } from './models.js';
import { rng as rnd } from './engine.js';
import { parkTrees } from './bld-otros.js';
import { house, WALLS } from './decor-mx.js';

const DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]]; // la orilla i de una loseta mira a DIRS[i]

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
const PAVE = { grass: { top: '#d6cdb9', side: '#bcb096' } };

export function grandesModels(ctx) {
  const { tile, mesh, T } = ctx;
  const { jacaranda, parkTree } = parkTrees(T);
  // piso de plaza en cada celda de la huella
  const floor = (g, cells, seed) => cells.forEach(([q, r], i) => { const t = tile(Array(6).fill('grass'), seed + i, PAVE, { hasBuilding: true, bare: true }); const p = hexToWorld(q, r); t.position.set(p.x, 0, p.z); g.add(t); });
  // Piso que se funde con la isla: TODO es tierra de pueblo (la plancha y los edificios van encima), y cada
  // orilla que da afuera trae el terreno que diga outer(q, r, i): pueblo casi siempre y algunos jardines de
  // pradera, para que la silueta de la huella no se lea como una estrella y se una con las vecinas.
  const inFoot = cells => { const s = new Set(cells.map(c => c.join(','))); return (q, r) => s.has(q + ',' + r); };
  function floorBlend(g, cells, outer, seed) {
    const has = inFoot(cells);
    cells.forEach(([q, r], i) => {
      const edges = DIRS.map(([dq, dr], k) => has(q + dq, r + dr) ? 'town' : outer(q, r, k));
      const t = tile(edges, seed + i, {}, { hasBuilding: true, bare: true }); const p = hexToWorld(q, r); t.position.set(p.x, 0, p.z); g.add(t);
    });
  }
  // Barrio en la orilla: casitas a lo largo de cada orilla de afuera, con la puerta hacia adentro, salteando lo
  // que ya está ocupado (círculos {x, z, r}). Bajitas, para que el edificio principal siga mandando.
  function barrio(b, cells, busy, r, outer, { n = 3, inset = .58, h = [.12, .2] } = {}) {
    const has = inFoot(cells);
    for (const [q, rr] of cells) for (const [k, [dq, dr]] of DIRS.entries()) {
      if (has(q + dq, rr + dr)) continue;
      const terr = outer(q, rr, k);
      const c = hexToWorld(q, rr), o = hexToWorld(dq, dr), a = Math.atan2(o.z, o.x), ux = Math.cos(a), uz = Math.sin(a), tx = -uz, tz = ux;
      for (let i = 0; i < n; i++) {
        const t = (i - (n - 1) / 2) * .3 + (r() - .5) * .05, d = inset + (r() - .5) * .08;
        const x = c.x + ux * d + tx * t, z = c.z + uz * d + tz * t;
        if (busy.some(B => Math.hypot(x - B.x, z - B.z) < B.r + .11)) continue;
        // cada orilla se viste como su terreno: jardín, bosque, campo; el agua ya la pinta el piso
        if (terr === 'water') continue;
        if (terr === 'grass') { jacaranda(b, x, z, .9 + r() * .3, r); busy.push({ x, z, r: .12 }); continue; }
        if (terr === 'forest') { for (let j = 0; j < 2; j++) parkTree(b, x + (r() - .5) * .14, z + (r() - .5) * .14, 1.1 + r() * .4, r); busy.push({ x, z, r: .14 }); continue; }
        if (terr === 'field') { for (let j = -1; j <= 1; j++) b.shape('box', V(x + tx * j * .07, T, z + tz * j * .07), V(.035, .02, .2), C(['#c9a24a', '#8fb35a'][(i + j + 2) % 2]), { rot: E(0, Math.atan2(tx, tz), 0) }); busy.push({ x, z, r: .12 }); continue; }
        if (terr !== 'town') continue;
        const w = .15 + r() * .05, hh = h[0] + r() * (h[1] - h[0]);
        house(b, x, T, z, w, w * .85, hh, WALLS[Math.floor(r() * WALLS.length)], Math.atan2(-ux, -uz), r, r() < .6 ? 'gable' : false);
        busy.push({ x, z, r: .11 });
      }
    }
  }

  // El Zócalo, armado sobre una huella: L = { cells, cx, cz (centro de la plancha), P (media plancha), k (tamaño
  // de los edificios), templo: [x, z], trees: [[x, z]…] }. Alrededor de la plancha: Catedral y Sagrario al norte
  // (−z), Palacio Nacional al oriente (+x), portales al poniente, Gobierno al sur y el Templo Mayor al noreste.
  // nb(q, r) → terreno de la loseta vecina (o nada): la orilla de afuera de la joya toma el terreno de lo que tenga
  // al lado, para unirse sin línea; donde no hay vecina, el suyo (L.outer).
  function zocaloOn(L, seed = 860, nb = null) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(86);
    const own = L.outer;
    if (own) L = { ...L, outer: (q, rr, k) => nb?.(q + DIRS[k][0], rr + DIRS[k][1], (k + 3) % 6) || own(q, rr, k) };
    if (L.outer) floorBlend(g, L.cells, L.outer, seed); else floor(g, L.cells, seed);
    const { cx, cz, P, k } = L;
    const cath = '#cbbfa8', cath2 = '#b8ab92', TZ = '#a65a48', CANT = '#e8dcc4', DARK = '#3a3028';
    const box = (x, y, z, w, h, d, col, o) => b.shape('box', V(x, T + y * k, z), V(w * k, h * k, d * k), C(col), o);
    // la plancha
    b.shape('box', V(cx, T - .004, cz), V(P * 2 + .06, .012, P * 2 + .06), C('#c9c0ab'));
    b.shape('box', V(cx, T, cz), V(P * 2, .01, P * 2), C('#ddd4c0'));
    const nl = Math.round(P * 9);
    for (let i = -nl; i <= nl; i++) { b.shape('box', V(cx + i * P / nl, T + .011, cz), V(.005, .002, P * 2), C('#c4bba6')); b.shape('box', V(cx, T + .011, cz + i * P / nl), V(P * 2, .002, .005), C('#c4bba6')); }
    // Catedral
    const kz = cz - P - .2 * k, kx = cx - .08 * k;
    box(kx, 0, kz - .06 * k, .78, .3, .3, cath); box(kx, .3, kz - .06 * k, .8, .02, .32, cath2);
    box(kx, 0, kz + .1 * k, .24, .4, .03, cath2);
    box(kx, 0, kz + .118 * k, .08, .16, .006, '#4a3a2e');
    for (const dx of [-.07, .07]) box(kx + dx * k, .2, kz + .118 * k, .03, .08, .006, '#4a3a2e');
    b.shape('prism3', V(kx, T + .44 * k, kz + .1 * k), V(.16 * k, .05 * k, .06 * k), C(cath), { rot: E(-Math.PI / 2, 0, 0) });
    for (const s of [-1, 1]) {
      const x = kx + s * .3 * k, z = kz + .07 * k;
      box(x, 0, z, .15, .4, .15, cath); box(x, .4, z, .165, .018, .165, cath2); box(x, .42, z, .12, .12, .12, cath);
      for (const f of [-1, 1]) box(x + f * .03 * k, .45, z + .062 * k, .018, .06, .006, DARK);
      b.shape('ico2', V(x, T + .54 * k, z), V(.068 * k, .1 * k, .068 * k), C('#b8a88e')); b.shape('cyl6', V(x, T + .63 * k, z), V(.006 * k, .06 * k, .006 * k), C('#5a4632'));
    }
    b.shape('cyl12', V(kx, T + .3 * k, kz - .12 * k), V(.09 * k, .07 * k, .09 * k), C(cath)); b.shape('ico2', V(kx, T + .37 * k, kz - .12 * k), V(.09 * k, .1 * k, .09 * k), C('#c9b892')); b.shape('cone6', V(kx, T + .46 * k, kz - .12 * k), V(.022 * k, .06 * k, .022 * k), C(cath));
    // Sagrario
    const sx = kx + .55 * k;
    box(sx, 0, kz + .02 * k, .26, .24, .22, '#c8907a'); box(sx, 0, kz + .132 * k, .14, .22, .006, '#e8c8a8');
    for (let i = 0; i < 5; i++) b.shape('cone4', V(sx + (-.1 + i * .05) * k, T + .24 * k, kz + .12 * k), V(.016 * k, .05 * k, .016 * k), C('#c8907a'));
    // Palacio Nacional: tan largo como la plancha
    const px = cx + P + .17 * k, PL = P * 2 + .1, nW = Math.round(PL / .09);
    b.shape('box', V(px, T, cz), V(.22 * k, .24 * k, PL), C(TZ)); b.shape('box', V(px, T + .24 * k, cz), V(.235 * k, .025 * k, PL + .01), C(CANT));
    for (let i = 0; i < nW; i++) for (const y of [.05, .15]) { const z = cz - PL / 2 + (i + .5) * PL / nW; b.shape('box', V(px - .111 * k, T + y * k - .005, z), V(.005, .07 * k, .046), C(CANT)); b.shape('box', V(px - .114 * k, T + y * k, z), V(.005, .05 * k, .03), C('#3a3a3a')); }
    for (const f of [-.33, 0, .33]) { b.shape('box', V(px - .118 * k, T, cz + f * PL), V(.012, .2 * k, .1 * k), C(CANT)); b.shape('box', V(px - .124 * k, T, cz + f * PL), V(.005, .11 * k, .055 * k), C('#3a2a22')); }
    box(px, .26, cz, .09, .1, .09, CANT); b.shape('box', V(px - .046 * k, T + .29 * k, cz), V(.005, .04 * k, .03 * k), C('#c8a040'));
    // portales (poniente) y Gobierno (sur)
    const wx = cx - P - .14 * k, WL = P * 1.65, nA = Math.round(WL / .1);
    b.shape('box', V(wx, T, cz + .05), V(.18 * k, .2 * k, WL), C('#e0c8a8')); b.shape('box', V(wx, T + .2 * k, cz + .05), V(.19 * k, .02 * k, WL + .01), C(CANT));
    for (let i = 0; i <= nA; i++) b.shape('box', V(wx + .094 * k, T, cz + .05 - WL / 2 + i * WL / nA), V(.014, .1 * k, .02), C(CANT));
    b.shape('box', V(wx + .094 * k, T + .1 * k, cz + .05), V(.016, .025 * k, WL), C(CANT));
    const gz = cz + P + .14 * k, GL = P * 1.42, nG = Math.round(GL / .085);
    b.shape('box', V(cx - .12, T, gz), V(GL, .2 * k, .18 * k), C('#d8b8a0')); b.shape('box', V(cx - .12, T + .2 * k, gz), V(GL + .01, .02 * k, .19 * k), C(CANT));
    for (let i = 0; i <= nG; i++) b.shape('box', V(cx - .12 - GL / 2 + i * GL / nG, T, gz - .094 * k), V(.02, .1 * k, .014), C(CANT));
    b.shape('box', V(cx - .12, T + .1 * k, gz - .094 * k), V(GL, .025 * k, .016), C(CANT));
    // Templo Mayor
    const [tx, tz] = L.templo;
    b.shape('box', V(tx, T - .03, tz), V(.5 * k, .035, .42 * k), C('#a8987c'));
    for (let i = 0; i < 4; i++) b.shape('box', V(tx, T + i * .045 * k - .03, tz), V((.4 - i * .07) * k, .045 * k, (.34 - i * .06) * k), C(['#b9a688', '#c4b296', '#b3a084', '#c8b89c'][i]));
    for (const s of [-1, 1]) b.shape('box', V(tx + s * .05 * k, T + .15 * k, tz - .02 * k), V(.07 * k, .06 * k, .07 * k), C(s < 0 ? '#3e6e9a' : '#b84a3a'));
    b.shape('box', V(tx, T + .02, tz + .16 * k), V(.06 * k, .14 * k, .04 * k), C('#cbbba0'), { rot: E(-.6, 0, 0) });
    // asta, bandera y gente
    b.shape('box', V(cx, T, cz), V(.12 * k, .04, .12 * k), C(CANT)); b.shape('cyl12', V(cx, T + .04, cz), V(.016 * k, 1.15 * k, .016 * k), C('#e6e0d2'));
    const nP = Math.round(P * P * 110);
    for (let i = 0; i < nP; i++) { const x = cx - P * .88 + r() * P * 1.76, z = cz - P * .88 + r() * P * 1.76; if (Math.hypot(x - cx, z - cz) < .1 * k) continue; b.shape('cyl6', V(x, T, z), V(.012, .04, .012), C(['#3b6e8f', '#c8352e', '#fbf6ec', '#f6d36b', '#7fb8e0', '#e98a5b'][i % 6])); b.shape('oct1', V(x, T + .05, z), V(.011, .011, .011), C('#c9926a')); }
    for (const [x, z] of L.trees) jacaranda(b, x, z, 1.1, r);
    if (L.outer) {
      // lo que ocupa el conjunto principal (para que las casitas no se le encimen)
      const busy = [{ x: cx, z: cz, r: P * 1.42 + .25 * k }, { x: kx, z: kz - .05 * k, r: .5 * k }, { x: sx, z: kz, r: .2 * k }, { x: L.templo[0], z: L.templo[1], r: .33 * k }, ...L.trees.map(([x, z]) => ({ x, z, r: .14 }))];
      barrio(b, L.cells, busy, r, L.outer, L.barrio);
    }
    g.add(mesh(b));
    const fb = new Builder(); const W = .15 * k, Hf = .24 * k;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) fb.shape('box', V(.02 + W / 2 + i * W, -Hf / 4 - j * Hf / 2, 0), V(W + .002, Hf / 2 + .002, .006), C(['#2f8a4e', '#ffffff', '#c8303a'][i]), { sway: .6 + i * .5 });
    fb.shape('oct1', V(.02 + W * 1.5, -Hf / 2, .005), V(.026 * k, .026 * k, .005), C('#8a5a2a'));
    const flag = mesh(fb); flag.position.set(cx, T + 1.17 * k, cz); g.add(flag);
    g.userData.update = t => { flag.rotation.y = Math.sin(t * .4) * .5; };
    return g;
  }
  // Tianguis de 3 (triángulo): tres calles que salen de una placita al centro (donde se juntan las tres losetas)
  // hacia cada loseta, con puestos de lonas rosas y azules a los lados, mercancía y gente. La orilla se adapta.
  const T3 = [[0, 0], [1, 0], [0, 1]];
  function tianguis3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(312);
    const own = () => 'town', outer = (q, rr, k) => nb?.(q + DIRS[k][0], rr + DIRS[k][1], (k + 3) % 6) || own();
    floorBlend(g, T3, outer, 3120);
    const cx = .5, cz = .866, LONA = ['#e84a8a', '#2fa3d9', '#e84a8a', '#f2c230', '#2fa3d9'], GOODS = ['#e9542f', '#f2c230', '#4caf50', '#f07a3a', '#c9a27a', '#8e5bb5'];
    const busy = [{ x: cx, z: cz, r: .2 }];
    // placita al centro con una jacaranda
    b.shape('cyl12', V(cx, T - .002, cz), V(.24, .012, .24), C('#d8cdb5'));
    jacaranda(b, cx, cz, 1.25, r);
    T3.forEach(([q, rr], i) => {
      const c = hexToWorld(q, rr), dx = c.x - cx, dz = c.z - cz, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, px = -uz, pz = ux;
      const len = L + .55, ang = Math.atan2(ux, uz);
      // la calle
      b.shape('box', V(cx + ux * len / 2, T - .001, cz + uz * len / 2), V(.2, .012, len), C('#cfc6b2'), { rot: E(0, ang, 0) });
      // puestos a los dos lados, de la placita hacia afuera
      for (let d = .3; d < len - .08; d += .16) for (const sd of [-1, 1]) {
        const x = cx + ux * d + px * sd * .17, z = cz + uz * d + pz * sd * .17, lc = LONA[(i * 3 + Math.round(d * 10) + (sd > 0 ? 1 : 0)) % LONA.length];
        b.shape('box', V(x, T, z), V(.11, .045, .1), C('#b88a5a'), { rot: E(0, ang, 0) });
        for (let k = 0; k < 3; k++) b.shape('box', V(x + ux * (k - 1) * .03, T + .045, z + uz * (k - 1) * .03), V(.025, .018, .03), C(GOODS[(k + i + Math.round(d * 7)) % GOODS.length]), { rot: E(0, ang, 0) });
        // la lona, inclinada hacia la calle
        b.shape('box', V(x - px * sd * .01, T + .11, z - pz * sd * .01), V(.14, .008, .13), C(lc), { rot: E(0, ang, sd * .22) });
        for (const e of [-1, 1]) b.shape('cyl6', V(x + px * sd * .05 + ux * e * .05, T, z + pz * sd * .05 + uz * e * .05), V(.005, .11, .005), C('#8a7a6a'));
        busy.push({ x, z, r: .1 });
      }
      // gente caminando por la calle
      for (let k = 0; k < 6; k++) { const d = .25 + r() * (len - .35), o = (r() - .5) * .1, x = cx + ux * d + px * o, z = cz + uz * d + pz * o; b.shape('cyl6', V(x, T, z), V(.012, .04, .012), C(['#3b6e8f', '#c8352e', '#fbf6ec', '#f6d36b', '#7fb8e0', '#e98a5b'][(k + i) % 6])); b.shape('oct1', V(x, T + .05, z), V(.011, .011, .011), C('#c9926a')); }
      busy.push({ x: cx + ux * len * .5, z: cz + uz * len * .5, r: .12 });
    });
    // lo que queda: casitas o lo que traiga cada orilla
    barrio(b, T3, busy, r, outer, { n: 2, inset: .6 });
    g.add(mesh(b));
    return g;
  }
  // las tres huellas: triángulo de 3, rombo de 4 y flor de 7
  const Z3 = { cells: [[0, 0], [1, 0], [0, 1]], cx: .5, cz: .866, P: .52, k: 1, templo: [1.55, .3], trees: [[-.55, .25], [1.95, .95], [.95, 1.75], [-.5, 1.75], [1.55, 1.45]] };
  const Z4 = { cells: [[0, 0], [1, 0], [0, 1], [1, 1]], cx: .75, cz: 1.299, P: .6, k: 1.15, templo: [1.92, .4], trees: [[-.5, -.15], [-.55, 2.0], [2.05, 2.55], [1.5, 3.05], [-.15, 2.5], [2.25, 1.25]] };
  const Z7 = { outer: (q, r, k) => (q === -1 && r === 0) || (q === 1 && r === 0 && k === 1) || (q === 0 && r === 1 && k === 2) ? 'grass' : 'town', barrio: { n: 3, inset: .6 }, cells: [[0, 0], [1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]], cx: 0, cz: .05, P: .95, k: 1.5, templo: [1.75, -1.05], trees: [[-1.85, -.9], [-1.95, .95], [1.95, 1.05], [-.2, 2.3], [.6, 2.2], [-.55, -2.2], [1.9, .1]] };
  return {
    zocalo3: { name: 'Zócalo · triángulo de 3', cells: Z3.cells, make: () => zocaloOn(Z3) },
    zocalo4: { name: 'Zócalo · rombo de 4', cells: Z4.cells, make: () => zocaloOn(Z4) },
    zocalo7: { name: 'Zócalo · flor de 7', cells: Z7.cells, make: nb => zocaloOn(Z7, 860, nb) },
    tianguis3: { name: 'Tianguis · rincón de 3', cells: T3, make: nb => tianguis3(nb) },
  };
}
