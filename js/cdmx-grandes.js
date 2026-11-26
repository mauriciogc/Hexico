// Joyas grandes de la Ciudad de México: piezas hechas a la medida de VARIAS losetas (no una loseta agrandada).
// Cada una trae su huella (cells, en coordenadas de hexágono q, r) y make() → grupo en coordenadas del mundo con
// (0, 0) en el centro de la primera celda. El piso va loseta por loseta, así que la orilla de afuera es de
// hexágonos normales y alrededor se siguen poniendo losetas.
import * as THREE from '../vendor/three.module.min.js';
import { Builder, hexToWorld } from './models.js';
import { rng as rnd } from './engine.js';
import { parkTrees } from './bld-otros.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
const PAVE = { grass: { top: '#d6cdb9', side: '#bcb096' } };

export function grandesModels(ctx) {
  const { tile, mesh, T } = ctx;
  const { jacaranda } = parkTrees(T);
  // piso de plaza en cada celda de la huella
  const floor = (g, cells, seed) => cells.forEach(([q, r], i) => { const t = tile(Array(6).fill('grass'), seed + i, PAVE, { hasBuilding: true, bare: true }); const p = hexToWorld(q, r); t.position.set(p.x, 0, p.z); g.add(t); });

  // El Zócalo, armado sobre una huella: L = { cells, cx, cz (centro de la plancha), P (media plancha), k (tamaño
  // de los edificios), templo: [x, z], trees: [[x, z]…] }. Alrededor de la plancha: Catedral y Sagrario al norte
  // (−z), Palacio Nacional al oriente (+x), portales al poniente, Gobierno al sur y el Templo Mayor al noreste.
  function zocaloOn(L, seed = 860) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(86);
    floor(g, L.cells, seed);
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
    g.add(mesh(b));
    const fb = new Builder(); const W = .15 * k, Hf = .24 * k;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) fb.shape('box', V(.02 + W / 2 + i * W, -Hf / 4 - j * Hf / 2, 0), V(W + .002, Hf / 2 + .002, .006), C(['#2f8a4e', '#ffffff', '#c8303a'][i]), { sway: .6 + i * .5 });
    fb.shape('oct1', V(.02 + W * 1.5, -Hf / 2, .005), V(.026 * k, .026 * k, .005), C('#8a5a2a'));
    const flag = mesh(fb); flag.position.set(cx, T + 1.17 * k, cz); g.add(flag);
    g.userData.update = t => { flag.rotation.y = Math.sin(t * .4) * .5; };
    return g;
  }
  // las tres huellas: triángulo de 3, rombo de 4 y flor de 7
  const Z3 = { cells: [[0, 0], [1, 0], [0, 1]], cx: .5, cz: .866, P: .52, k: 1, templo: [1.55, .3], trees: [[-.55, .25], [1.95, .95], [.95, 1.75], [-.5, 1.75], [1.55, 1.45]] };
  const Z4 = { cells: [[0, 0], [1, 0], [0, 1], [1, 1]], cx: .75, cz: 1.299, P: .6, k: 1.15, templo: [1.92, .4], trees: [[-.5, -.15], [-.55, 2.0], [2.05, 2.55], [1.5, 3.05], [-.15, 2.5], [2.25, 1.25]] };
  const Z7 = { cells: [[0, 0], [1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]], cx: 0, cz: .05, P: .95, k: 1.5, templo: [1.75, -1.05], trees: [[-1.85, -.9], [-1.95, .95], [1.95, 1.05], [-.2, 2.3], [.6, 2.2], [-.55, -2.2], [1.9, .1]] };
  return {
    zocalo3: { name: 'Zócalo · triángulo de 3', cells: Z3.cells, make: () => zocaloOn(Z3) },
    zocalo4: { name: 'Zócalo · rombo de 4', cells: Z4.cells, make: () => zocaloOn(Z4) },
    zocalo7: { name: 'Zócalo · flor de 7', cells: Z7.cells, make: () => zocaloOn(Z7) },
  };
}
