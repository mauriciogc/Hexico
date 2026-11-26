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

  // Zócalo en triángulo de 3: (0,0) arriba a la izquierda, (1,0) a la derecha, (0,1) abajo. El centro de la
  // plancha es el vértice donde se juntan las tres (x .5, z .866).
  const ZOCALO3 = [[0, 0], [1, 0], [0, 1]];
  function zocalo3() {
    const g = new THREE.Group(), b = new Builder(), r = rnd(86);
    floor(g, ZOCALO3, 860);
    const cx = .5, cz = .866;
    const cath = '#cbbfa8', cath2 = '#b8ab92', TZ = '#a65a48', CANT = '#e8dcc4', DARK = '#3a3028';
    // la plancha: un cuadro grande de lajas con su orilla
    const P = .52;
    b.shape('box', V(cx, T - .004, cz), V(P * 2 + .06, .012, P * 2 + .06), C('#c9c0ab'));
    b.shape('box', V(cx, T, cz), V(P * 2, .01, P * 2), C('#ddd4c0'));
    for (let k = -4; k <= 4; k++) { b.shape('box', V(cx + k * P / 4.5, T + .011, cz), V(.005, .002, P * 2), C('#c4bba6')); b.shape('box', V(cx, T + .011, cz + k * P / 4.5), V(P * 2, .002, .005), C('#c4bba6')); }

    // la Catedral al norte, mirando a la plancha: nave larga, dos torres de tres cuerpos, portada y cúpula
    const kz = cz - P - .2, kx = cx - .08;
    b.shape('box', V(kx, T, kz - .06), V(.78, .3, .3), C(cath)); b.shape('box', V(kx, T + .3, kz - .06), V(.8, .02, .32), C(cath2));
    b.shape('box', V(kx, T, kz + .1), V(.24, .4, .03), C(cath2));
    b.shape('box', V(kx, T, kz + .118), V(.08, .16, .006), C('#4a3a2e'));
    for (const dx of [-.07, .07]) b.shape('box', V(kx + dx, T + .2, kz + .118), V(.03, .08, .006), C('#4a3a2e'));
    b.shape('prism3', V(kx, T + .44, kz + .1), V(.16, .05, .06), C(cath), { rot: E(-Math.PI / 2, 0, 0) });
    for (const s of [-1, 1]) {
      const x = kx + s * .3;
      b.shape('box', V(x, T, kz + .07), V(.15, .4, .15), C(cath)); b.shape('box', V(x, T + .4, kz + .07), V(.165, .018, .165), C(cath2));
      b.shape('box', V(x, T + .42, kz + .07), V(.12, .12, .12), C(cath));
      for (const f of [-1, 1]) b.shape('box', V(x + f * .03, T + .45, kz + .132), V(.018, .06, .006), C(DARK));
      b.shape('ico2', V(x, T + .54, kz + .07), V(.068, .1, .068), C('#b8a88e')); b.shape('cyl6', V(x, T + .63, kz + .07), V(.006, .06, .006), C('#5a4632'));
    }
    b.shape('cyl12', V(kx, T + .3, kz - .12), V(.09, .07, .09), C(cath)); b.shape('ico2', V(kx, T + .37, kz - .12), V(.09, .1, .09), C('#c9b892')); b.shape('cone6', V(kx, T + .46, kz - .12), V(.022, .06, .022), C(cath));
    // el Sagrario, rojizo, junto a la Catedral
    const sx = kx + .55;
    b.shape('box', V(sx, T, kz + .02), V(.26, .24, .22), C('#c8907a')); b.shape('box', V(sx, T, kz + .132), V(.14, .22, .006), C('#e8c8a8'));
    for (let k = 0; k < 5; k++) b.shape('cone4', V(sx - .1 + k * .05, T + .24, kz + .12), V(.016, .05, .016), C('#c8907a'));

    // el Palacio Nacional al oriente: largo, de tezontle, ventanas con marco de cantera y tres portadas
    const px = cx + P + .17;
    b.shape('box', V(px, T, cz), V(.22, .24, 1.1), C(TZ)); b.shape('box', V(px, T + .24, cz), V(.235, .025, 1.11), C(CANT));
    for (let i = 0; i < 12; i++) for (const y of [T + .05, T + .15]) { const z = cz - .5 + i * .091; b.shape('box', V(px - .111, y - .005, z), V(.005, .07, .046), C(CANT)); b.shape('box', V(px - .114, y, z), V(.005, .05, .03), C('#3a3a3a')); }
    for (const dz of [-.36, 0, .36]) { b.shape('box', V(px - .118, T, cz + dz), V(.012, .2, .1), C(CANT)); b.shape('box', V(px - .124, T, cz + dz), V(.005, .11, .055), C('#3a2a22')); }
    b.shape('box', V(px, T + .26, cz), V(.09, .1, .09), C(CANT)); b.shape('box', V(px - .046, T + .29, cz), V(.005, .04, .03), C('#c8a040'));

    // los portales al poniente (arquería) y el Gobierno al sur
    const wx = cx - P - .14;
    b.shape('box', V(wx, T, cz + .05), V(.18, .2, .86), C('#e0c8a8')); b.shape('box', V(wx, T + .2, cz + .05), V(.19, .02, .87), C(CANT));
    for (let i = 0; i <= 8; i++) b.shape('box', V(wx + .094, T, cz - .35 + i * .1), V(.014, .1, .02), C(CANT));
    b.shape('box', V(wx + .094, T + .1, cz + .05), V(.016, .025, .84), C(CANT));
    const gz = cz + P + .14;
    b.shape('box', V(cx - .12, T, gz), V(.74, .2, .18), C('#d8b8a0')); b.shape('box', V(cx - .12, T + .2, gz), V(.75, .02, .19), C(CANT));
    for (let i = 0; i <= 8; i++) b.shape('box', V(cx - .46 + i * .085, T, gz - .094), V(.02, .1, .014), C(CANT));
    b.shape('box', V(cx - .12, T + .1, gz - .094), V(.72, .025, .016), C(CANT));

    // el Templo Mayor en la esquina libre (noreste): basamentos escalonados, excavados, con sus dos adoratorios
    const tx = 1.55, tz = .3;
    b.shape('box', V(tx, T - .03, tz), V(.5, .035, .42), C('#a8987c'));
    for (let k = 0; k < 4; k++) b.shape('box', V(tx, T + k * .045 - .03, tz), V(.4 - k * .07, .045, .34 - k * .06), C(['#b9a688', '#c4b296', '#b3a084', '#c8b89c'][k]));
    for (const s of [-1, 1]) { b.shape('box', V(tx + s * .05, T + .15, tz - .02), V(.07, .06, .07), C(s < 0 ? '#3e6e9a' : '#b84a3a')); }
    b.shape('box', V(tx, T + .02, tz + .16), V(.06, .14, .04), C('#cbbba0'), { rot: E(-.6, 0, 0) });

    // el asta con la bandera grande y gente en la plancha
    b.shape('box', V(cx, T, cz), V(.12, .04, .12), C(CANT)); b.shape('cyl12', V(cx, T + .04, cz), V(.016, 1.15, .016), C('#e6e0d2'));
    for (let i = 0; i < 30; i++) { const x = cx - .45 + r() * .9, z = cz - .45 + r() * .9; if (Math.hypot(x - cx, z - cz) < .1) continue; b.shape('cyl6', V(x, T, z), V(.012, .04, .012), C(['#3b6e8f', '#c8352e', '#fbf6ec', '#f6d36b', '#7fb8e0', '#e98a5b'][i % 6])); b.shape('oct1', V(x, T + .05, z), V(.011, .011, .011), C('#c9926a')); }
    // jacarandas en las esquinas que quedan libres
    for (const [x, z] of [[-.55, .25], [1.95, .95], [.95, 1.75], [-.5, 1.75], [1.55, 1.45]]) jacaranda(b, x, z, 1.1, r);
    g.add(mesh(b));
    const fb = new Builder(); const W = .15, Hf = .24;
    for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) fb.shape('box', V(.02 + W / 2 + k * W, -Hf / 4 - j * Hf / 2, 0), V(W + .002, Hf / 2 + .002, .006), C(['#2f8a4e', '#ffffff', '#c8303a'][k]), { sway: .6 + k * .5 });
    fb.shape('oct1', V(.02 + W * 1.5, -Hf / 2, .005), V(.026, .026, .005), C('#8a5a2a'));
    const flag = mesh(fb); flag.position.set(cx, T + 1.17, cz); g.add(flag);
    g.userData.update = t => { flag.rotation.y = Math.sin(t * .4) * .5; };
    return g;
  }
  return { zocalo3: { name: 'Zócalo', cells: ZOCALO3, make: zocalo3 } };
}
