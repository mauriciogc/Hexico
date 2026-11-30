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
import { house, WALLS, papelPicado, bigLeaf, saguaro } from './decor-mx.js';
import { PIEZAS_ESTADOS } from './estados-piezas.js';
import { bar } from './bld-kit.js';
import { cdmxModels } from './cdmx.js';
import { estadosModels } from './piezas-estados.js';
import { palm } from './decor-mx.js';

const DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
const FLOWER7 = [[0, 0], [1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]]; // la orilla i de una loseta mira a DIRS[i]

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
const PAVE = { grass: { top: '#d6cdb9', side: '#bcb096' } };

// pieza del juego → su modelo a la medida (lo usan la isla, la Colección y el catálogo de dev)
export const GRANDE_OF = {
  zocalo: 'zocalo7', angel: 'angel7', bellas: 'bellas7', templo: 'templo7', torre: 'torre7', castillo: 'castillo7', antropologia: 'antropologia7',
  basilica: 'basilica7', xochimilco: 'xochimilco7', hemiciclo: 'hemiciclo7', revolucion: 'revolucion7', lagoChapultepec: 'lago7', casaazul: 'casaazul7',
  coyotes: 'coyotes7', garibaldi: 'garibaldi7', cu: 'cu7', estadio: 'estadio7', cuicuilco: 'cuicuilco7', insurgentes: 'insurgentes7', arenaMexico: 'arena7',
  morisco: 'morisco7', munecas: 'munecas7',
  tianguis: 'tianguis3', calle: 'calle3', vecindad: 'vecindad3', avenida: 'avenida3', glorieta: 'glorieta3', pulqueria: 'pulqueria3', jardin: 'jardin3',
  metro: 'metro3', mercadoFlores: 'flores3', trajinera: 'trajinera3', kiosko: 'kiosko3',
  // Veracruz (29 nov): por receta (fromSingle), con su monumento de una loseta de js/ver.js
  tajin: 'tajin7', voladores: 'voladores7', orizaba: 'orizaba7', ulua: 'ulua7', malecon: 'malecon7', xalapa: 'xalapa7', cempoala: 'cempoala7',
  texolo: 'texolo7', tlacotalpan: 'tlacotalpan7', eyipantla: 'eyipantla7', catemaco: 'catemaco7', coatepec: 'coatepec7', cofre: 'cofre7',
  teleferico: 'teleferico7', danzon: 'danzon7',
  vainilla: 'vainilla3', beneficio: 'beneficio3', fandango: 'fandango3', pesca: 'pesca3', cebu: 'cebu3', naranjal: 'naranjal3',
  // Yucatán (29 nov): por receta, con su monumento de una loseta de js/yuc.js
  chichen: 'chichen7', ikkil: 'ikkil7', uxmal: 'uxmal7', izamal: 'izamal7', montejo: 'montejo7', merida: 'merida7', celestun: 'celestun7',
  coloradas: 'coloradas7', muelleProgreso: 'progreso7', valladolid: 'valladolid7', ekbalam: 'ekbalam7', caracol: 'caracol7',
  dzibilchaltun: 'dzibilchaltun7', loltun: 'loltun7', cuzama: 'cuzama7',
  henequen: 'henequen3', meliponas: 'meliponas3', hamacas: 'hamacas3', solar: 'solar3', cochinita: 'cochinita3', habanero: 'habanero3',
};
// los demás estados (29 nov): por receta automática (AUTO, abajo), con el monumento de una loseta de su archivo
for (const P of Object.values(PIEZAS_ESTADOS)) for (const [id] of [...P.rincones, ...P.joyas]) GRANDE_OF[id] = id + (P.joyas.some(j => j[0] === id) ? '7' : '3');

export function grandesModels(ctx) {
  const { tile, mesh, T } = ctx;
  const { jacaranda, parkTree } = parkTrees(T);
  // piso de plaza en cada celda de la huella
  const floor = (g, cells, seed) => cells.forEach(([q, r], i) => { const t = tile(Array(6).fill('grass'), seed + i, PAVE, { hasBuilding: true, bare: true }); const p = hexToWorld(q, r); t.position.set(p.x, 0, p.z); g.add(t); });
  // Piso que se funde con la isla: TODO es tierra de pueblo (la plancha y los edificios van encima), y cada
  // orilla que da afuera trae el terreno que diga outer(q, r, i): pueblo casi siempre y algunos jardines de
  // pradera, para que la silueta de la huella no se lea como una estrella y se una con las vecinas.
  const inFoot = cells => { const s = new Set(cells.map(c => c.join(','))); return (q, r) => s.has(q + ',' + r); };
  // realNb (lo pone make: nb.real) = el terreno de verdad de cada vecina: si no coincide con el tramo, se mezclan
  // con la franja ondulada de siempre (terrainAt), igual que dos losetas normales
  let realNb = null;
  function floorBlend(g, cells, outer, seed, inner = 'town') {
    const has = inFoot(cells);
    cells.forEach(([q, r], i) => {
      const edges = DIRS.map(([dq, dr], k) => has(q + dq, r + dr) ? (typeof inner === 'function' ? inner(q, r, k) : inner) : outer(q, r, k));
      const nb = realNb ? DIRS.map(([dq, dr], k) => has(q + dq, r + dr) ? null : realNb(q + dq, r + dr, (k + 3) % 6)) : null;
      const t = tile(edges, seed + i, {}, { hasBuilding: true, bare: true, nb }); const p = hexToWorld(q, r); t.position.set(p.x, 0, p.z); g.add(t);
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
        if (terr === 'desert') { if (r() < .6) saguaro(b, x, T, z, .8 + r() * .3, r); busy.push({ x, z, r: .1 }); continue; }
        if (terr === 'jungle') { if (r() < .5) palm(b, x, T, z, .85 + r() * .3, r); else bigLeaf(b, x, T, z, 1 + r() * .3, r); busy.push({ x, z, r: .12 }); continue; }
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
    const own = () => 'town', outer = (q, rr, k) => { const v = nb?.(q + DIRS[k][0], rr + DIRS[k][1], (k + 3) % 6); return v === 'street' ? 'town' : v || own(); };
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
    // calles hacia los rincones de calle vecinos: del centro de su loseta a la mitad de esa orilla
    for (const [q, rr] of T3) for (const [k, [dq, dr]] of DIRS.entries()) {
      if (T3.some(([a, c]) => a === q + dq && c === rr + dr) || nb?.(q + dq, rr + dr, (k + 3) % 6) !== 'street') continue;
      const c = hexToWorld(q, rr), o = hexToWorld(dq, dr), ex = c.x + o.x / 2, ez = c.z + o.z / 2;
      strip(b, c.x, c.z, ex, ez, .2, '#cfc6b2'); busy.push({ x: (c.x + ex) / 2, z: (c.z + ez) / 2, r: .14 });
    }
    // lo que queda: casitas o lo que traiga cada orilla
    barrio(b, T3, busy, r, outer, { n: 2, inset: .6 });
    g.add(mesh(b));
    return g;
  }

  // Kiosko de 3 (28 nov, hecho a mano para su espacio): plaza de cantera en medio del triángulo con el kiosko grande
  // (escalinata, columnas de hierro, techo verde y linternilla), tres andadores hacia cada loseta con papel picado en
  // la entrada, jardineras con jacarandas entre ellos, bancas y faroles alrededor, elotero, globero y paseantes;
  // en las orillas de afuera, casitas (o lo que traiga la vecina).
  function kiosko3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(313);
    const outer = (q, rr, k) => { const v = nb?.(q + DIRS[k][0], rr + DIRS[k][1], (k + 3) % 6); return v === 'street' ? 'town' : v || 'town'; };
    floorBlend(g, T3, outer, 3130, 'grass');
    const cx = .5, cz = .866, P = .6, K = 1.55, CANT = '#e6dcc6', EDGE = '#cfc4ae', GREEN = '#3a8f6a';
    const busy = [{ x: cx, z: cz, r: P + .06 }];
    // la plaza con su guarnición
    b.shape('cyl12', V(cx, T - .004, cz), V(P + .035, .014, P + .035), C(EDGE));
    b.shape('cyl12', V(cx, T - .002, cz), V(P, .016, P), C(CANT));
    // andadores: de la plaza al centro de cada loseta y hasta cerca de su orilla de afuera
    const dirs = T3.map(([q, rr]) => { const c = hexToWorld(q, rr), dx = c.x - cx, dz = c.z - cz, L = Math.hypot(dx, dz); return { a: Math.atan2(dz, dx), ux: dx / L, uz: dz / L, L }; });
    for (const d of dirs) {
      const x0 = cx + d.ux * P * .9, z0 = cz + d.uz * P * .9, x1 = cx + d.ux * (d.L + .55), z1 = cz + d.uz * (d.L + .55);
      strip(b, x0, z0, x1, z1, .2, EDGE, T - .003); strip(b, x0, z0, x1, z1, .16, CANT, T - .001);
      for (let t = 0; t <= 1; t += .25) busy.push({ x: x0 + (x1 - x0) * t, z: z0 + (z1 - z0) * t, r: .14 });
      // la entrada: dos postes con papel picado sobre el andador
      const ex = cx + d.ux * (P + .12), ez = cz + d.uz * (P + .12), px = -d.uz * .13, pz = d.ux * .13;
      papelPicado(b, ex + px, ez + pz, ex - px, ez - pz, T + .15);
    }
    // jardineras entre los andadores (hacia donde se juntan dos losetas), con jacaranda, árbol y flores
    for (let i = 0; i < 3; i++) {
      const A = dirs[i], B = dirs[(i + 1) % 3];
      let mx = A.ux + B.ux, mz = A.uz + B.uz; const ml = Math.hypot(mx, mz); mx /= ml; mz /= ml;
      const x = cx + mx * .92, z = cz + mz * .92, rot = E(0, -Math.atan2(mz, mx), 0);
      b.shape('box', V(x, T - .004, z), V(.42, .03, .5), C(EDGE), { rot });
      b.shape('box', V(x, T - .002, z), V(.38, .034, .46), C('#7fae5a'), { rot });
      for (let k = 0; k < 7; k++) b.shape('box', V(x + (r() - .5) * .3, T + .032, z + (r() - .5) * .34), V(.022, .014, .022), C(['#e84a8a', '#f2c230', '#fbf6ec', '#f08a1c'][k % 4]));
      jacaranda(b, x + mx * .06 - mz * .1, z + mz * .06 + mx * .1, 1.35, r);
      parkTree(b, x - mx * .04 + mz * .12, z - mz * .04 - mx * .12, 1.25, r);
      b.shape('oct1', V(x - mx * .12, T + .045, z - mz * .12), V(.06, .045, .06), C('#5f9e6a'), { sway: .3 });
      busy.push({ x, z, r: .32 });
    }
    // bancas y faroles alrededor de la plaza (entre los andadores)
    for (let i = 0; i < 9; i++) {
      const a = dirs[Math.floor(i / 3)].a + (i % 3 - 1) * .55 + 1.05, bx = cx + Math.cos(a) * (P - .07), bz = cz + Math.sin(a) * (P - .07), rot = E(0, -a, 0);
      if (i % 3 !== 1) {
        b.shape('box', V(bx, T + .02, bz), V(.024, .012, .13), C(GREEN), { rot });
        b.shape('box', V(bx + Math.cos(a) * .014, T + .032, bz + Math.sin(a) * .014), V(.006, .034, .13), C(GREEN), { rot });
      } else {
        b.shape('cyl6', V(bx, T, bz), V(.007, .2, .007), C('#3a3a46'));
        b.shape('oct1', V(bx, T + .205, bz), V(.02, .02, .02), C('#fff1b8'));
      }
    }
    // el kiosko
    b.shape('cyl12', V(cx, T - .004, cz), V(.27 * K, .03, .27 * K), C(EDGE));
    b.shape('cyl12', V(cx, T, cz), V(.24 * K, .06 * K, .24 * K), C('#fbf4e6'));
    for (const d of dirs) b.shape('box', V(cx + d.ux * .27 * K, T, cz + d.uz * .27 * K), V(.07 * K, .035 * K, .1 * K), C('#ece2cc'), { rot: E(0, -d.a, 0) });
    const top = T + .06 * K;
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2, x = cx + Math.cos(a) * .2 * K, z = cz + Math.sin(a) * .2 * K;
      b.shape('cyl6', V(x, top, z), V(.011, .2 * K, .011), C('#ffffff'));
      b.shape('box', V(cx + Math.cos(a + .39) * .2 * K, top + .02 * K, cz + Math.sin(a + .39) * .2 * K), V(.15 * K, .025 * K, .006), C(GREEN), { rot: E(0, -a - .39 + Math.PI / 2, 0) });
    }
    const roof = top + .2 * K;
    b.shape('cyl12', V(cx, roof, cz), V(.24 * K, .02 * K, .24 * K), C('#ffffff'));
    b.shape('cone8', V(cx, roof + .02 * K, cz), V(.27 * K, .13 * K, .27 * K), C(GREEN));
    b.shape('cyl12', V(cx, roof + .13 * K, cz), V(.04 * K, .05 * K, .04 * K), C('#ffffff'));
    b.shape('cone8', V(cx, roof + .18 * K, cz), V(.05 * K, .05 * K, .05 * K), C(GREEN));
    // la banda en el kiosko
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28 + .4; person(b, cx + Math.cos(a) * .1 * K, cz + Math.sin(a) * .1 * K, i + 2, .06 * K); }
    // elotero con su carrito y globero con sus globos
    const e = dirs[0], ex = cx + Math.cos(e.a + .8) * (P - .2), ez = cz + Math.sin(e.a + .8) * (P - .2);
    b.shape('box', V(ex, T + .03, ez), V(.07, .04, .05), C('#f2c230'));
    for (const s of [-1, 1]) b.shape('cyl6', V(ex + s * .03, T + .012, ez), V(.012, .006, .012), C('#3a3a46'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('cone8', V(ex, T + .12, ez), V(.06, .03, .06), C('#e84a8a'));
    bar(b, V(ex, T + .07, ez), V(ex, T + .12, ez), .003, '#8a8f94');
    person(b, ex + .05, ez + .03, 1);
    const gb = dirs[1], gx = cx + Math.cos(gb.a + .8) * (P - .2), gz = cz + Math.sin(gb.a + .8) * (P - .2);
    person(b, gx, gz, 4);
    for (let i = 0; i < 6; i++) { const bx = gx + (r() - .5) * .07, bz = gz + (r() - .5) * .07, by = T + .13 + r() * .05; bar(b, V(gx, T + .05, gz), V(bx, by, bz), .0015, '#fbf6ec'); b.shape('oct1', V(bx, by + .014, bz), V(.016, .02, .016), C(['#e84a8a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#8e5bb5'][i])); }
    // paseantes en la plaza y los andadores
    for (let i = 0; i < 12; i++) {
      const d = dirs[i % 3], on = i < 6, t = on ? .3 + r() * .5 : P * (.55 + r() * .3);
      const a = on ? d.a : r() * 6.28, x = cx + Math.cos(a) * (on ? P + t : t) + (on ? -d.uz * (r() - .5) * .1 : 0), z = cz + Math.sin(a) * (on ? P + t : t) + (on ? d.ux * (r() - .5) * .1 : 0);
      if (!on && Math.hypot(x - cx, z - cz) < .3 * K + .03) continue;
      person(b, x, z, i);
    }
    // lo que queda en las orillas de afuera: casitas o lo que traiga la vecina
    barrio(b, T3, busy, r, outer, { n: 2, inset: .6 });
    g.add(mesh(b));
    return g;
  }

  // ---------- piezas de apoyo para las joyas de 7 ----------
  const STONE = '#e6e0d2', GOLD = '#e2ae3a';
  const PEOPLE = ['#3b6e8f', '#c8352e', '#fbf6ec', '#f6d36b', '#7fb8e0', '#e98a5b'];
  const person = (b, x, z, i, y = 0) => { b.shape('cyl6', V(x, T + y, z), V(.012, .04, .012), C(PEOPLE[i % 6])); b.shape('oct1', V(x, T + y + .05, z), V(.011, .011, .011), C('#c9926a')); };
  // un monumento hecho en su tamaño de una loseta (coordenadas originales, con T), agrandado k veces y puesto en (x, z)
  function scaled(draw, k, x, z, rotY = 0) {
    const b = new Builder(); draw(b);
    const gg = new THREE.Group(); gg.add(mesh(b)); gg.scale.setScalar(k); gg.position.set(x, T - T * k, z); gg.rotation.y = rotY;
    return gg;
  }
  // franja plana de (x0, z0) a (x1, z1)
  const strip = (b, x0, z0, x1, z1, w, col, y = T - .002, h = .012) => { const L = Math.hypot(x1 - x0, z1 - z0); b.shape('box', V((x0 + x1) / 2, y, (z0 + z1) / 2), V(L, h, w), C(col), { rot: E(0, -Math.atan2(z1 - z0, x1 - x0), 0) }); };
  const car = (b, x, z, along, i) => { const col = ['#e9e3d6', '#c8352e', '#f2c230', '#3b6e8f', '#5a5a5a', '#f07a3a'][i % 6]; b.shape('box', V(x, T + .004, z), V(along ? .09 : .045, .03, along ? .045 : .09), C(col)); b.shape('box', V(x, T + .034, z), V(along ? .05 : .04, .02, along ? .04 : .05), C('#cfe0ea')); };
  // torre de Reforma (cuatro clases: de cristal curva, de concreto con ranura, de cristal con diagonales, delgada)
  function tower(b, x, z, kind, f, sc = 1) {
    if (kind === 0) { const h = .78 * sc, w = .15 * sc; b.shape('box', V(x, T, z), V(w, h, w * .8), C('#6f9fc8')); b.shape('cyl12', V(x, T, z + f * w * .4), V(w * .5, h * .97, w * .22), C('#7fb0d6')); for (let y = .05; y < h; y += .06) b.shape('box', V(x, T + y, z), V(w * 1.01, .006, w * .81), C('#a9cce6')); }
    else if (kind === 1) { const h = .86 * sc, w = .14 * sc; b.shape('box', V(x, T, z), V(w, h, w), C('#cfc8bc')); b.shape('box', V(x, T + .04, z), V(w * .28, h - .06, w + .006), C('#56636f')); b.shape('box', V(x, T + .04, z), V(w + .006, h - .06, w * .28), C('#56636f')); for (let y = .12; y < h; y += .16) b.shape('box', V(x, T + y, z), V(w + .008, .02, w + .008), C('#6a7680')); }
    else if (kind === 2) { const h = .62 * sc, w = .17 * sc, zf = z + f * (w / 2 + .004); b.shape('box', V(x, T, z), V(w, h, w), C('#8fb3c9')); for (let k = 0; k < 3; k++) { const y0 = T + k * h / 3, y1 = y0 + h / 3; bar(b, V(x - w / 2, y0, zf), V(x + w / 2, y1, zf), .012, '#f3f0ea'); bar(b, V(x + w / 2, y0, zf), V(x - w / 2, y1, zf), .012, '#f3f0ea'); } b.shape('box', V(x, T + h, z), V(w * 1.02, .02, w * 1.02), C('#f3f0ea')); }
    else { const h = .55 * sc, w = .1 * sc; b.shape('box', V(x, T, z), V(w, h, w * 1.4), C('#e8e2d6')); for (let y = .05; y < h; y += .05) b.shape('box', V(x, T + y, z), V(w * .7, .016, w * 1.4 + .006), C('#7f9fb5')); b.shape('cone4', V(x, T + h, z), V(w * .7, .08, w), C('#c9c2b4')); }
  }
  const townOuter = (q, r, k) => 'town';

  // ===== Ángel de la Independencia (7): la glorieta con la columna al centro y Reforma que cruza la joya =====
  function angelColumn(b) {
    b.shape('cyl12', V(0, T, 0), V(.36, .012, .36), C('#cfc6b4'));
    b.shape('cyl12', V(0, T, 0), V(.27, .02, .27), C('#8fbf6a'));
    b.shape('box', V(0, T + .02, 0), V(.22, .07, .22), C(STONE));
    for (const [x, z] of [[.11, .11], [-.11, .11], [.11, -.11], [-.11, -.11]]) b.shape('ico1', V(x, T + .11, z), V(.025, .04, .025), C('#7a6a4a'));
    b.shape('cyl12', V(0, T + .09, 0), V(.08, .05, .08), C(STONE));
    b.shape('cyl12', V(0, T + .14, 0), V(.032, .78, .032), C('#efe9dc'));
    for (const y of [.3, .55, .8]) b.shape('cyl12', V(0, T + y, 0), V(.042, .015, .042), C(GOLD));
    b.shape('cyl12', V(0, T + .92, 0), V(.05, .025, .05), C(GOLD));
    const ay = T + .945;
    b.shape('cone8', V(0, ay, 0), V(.022, .08, .022), C(GOLD));
    b.shape('ico1', V(0, ay + .09, 0), V(.012, .012, .012), C(GOLD));
    for (const s of [-1, 1]) b.shape('box', V(-.012, ay + .07, s * .03), V(.008, .07, .045), C(GOLD), { rot: E(s * .5, 0, -.3) });
    b.shape('cyl6', V(.012, ay + .07, 0), V(.005, .06, .005), C(GOLD), { rot: E(0, 0, -.3) });
    b.shape('cyl12', V(.03, ay + .13, 0), V(.014, .004, .014), C(GOLD), { rot: E(Math.PI / 2, 0, 0) });
  }
  function angel7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(701);
    const outer = (q, rr, k) => nb?.(q + DIRS[k][0], rr + DIRS[k][1], (k + 3) % 6) || 'town';
    floorBlend(g, FLOWER7, outer, 7010);
    const busy = [];
    // Reforma: dos sentidos con camellón, cruzando la joya; la glorieta alrededor de la columna
    const X = 1.98;
    for (const s of [-1, 1]) { strip(b, -X, s * .15, X, s * .15, .2, '#8f8a80'); for (let x = -X + .1; x < X; x += .16) if (Math.abs(x) > .78) b.shape('box', V(x, T + .008, s * .15), V(.06, .003, .01), C('#f2efe6')); }
    strip(b, -X, 0, X, 0, .1, '#8fbf6a', T + .004);
    b.shape('cyl12', V(0, T - .001, 0), V(.78, .012, .78), C('#8f8a80'));
    for (let x = -X + .2; x < X - .1; x += .34) if (Math.abs(x) > .8) jacaranda(b, x, 0, 1.15, r);
    // banquetas con jacarandas
    for (const s of [-1, 1]) { strip(b, -X, s * .31, X, s * .31, .1, '#ddd4c2', T + .001); for (let x = -X + .15; x < X; x += .3) if (Math.abs(x) > .9) jacaranda(b, x, s * .31, .9 + r() * .2, r); }
    // coches en Reforma y dando la vuelta
    for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, x = -X + .15 + r() * (2 * X - .3); if (Math.abs(x) < .85) continue; car(b, x, s * (.1 + (i % 3 ? .1 : 0)), true, i); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + .4; car(b, Math.cos(a) * .66, Math.sin(a) * .66, Math.abs(Math.sin(a)) > .7, i + 2); }
    busy.push({ x: 0, z: 0, r: .85 });
    for (let x = -X; x <= X; x += .25) busy.push({ x, z: 0, r: .36 });
    // torres a los dos lados de Reforma
    let ti = 0;
    for (const s of [-1, 1]) for (const x of [-1.62, -1.12, .55, 1.08, 1.6, -.55]) {
      const z = s * (.6 + (ti % 2) * .12), kind = [0, 1, 2, 3, 1, 0, 2, 3, 0, 1, 3, 2][ti++];
      tower(b, x + (s > 0 ? .08 : 0), z, kind, -s, 1.25 + r() * .35);
      busy.push({ x, z, r: .2 });
    }
    // gente en la glorieta (el Ángel siempre tiene visitas)
    for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = .4 + r() * .1; person(b, Math.cos(a) * d, Math.sin(a) * d, i); }
    barrio(b, FLOWER7, busy, r, outer, { n: 3, inset: .62 });
    g.add(mesh(b));
    g.add(scaled(angelColumn, 1.75, 0, 0));
    return g;
  }

  // ===== Palacio de Bellas Artes (7): el palacio grande con su explanada y la Alameda al poniente =====
  function bellasPalace(b) {
    const M = '#f1ece0', M2 = '#e2dac8', z0 = -.16, zf = z0 + .17;
    b.shape('box', V(0, T, z0), V(.36, .24, .34), C(M));
    b.shape('box', V(0, T + .24, z0), V(.38, .02, .36), C(M2));
    for (const s of [-1, 1]) { b.shape('box', V(s * .26, T, z0 + .02), V(.18, .18, .3), C(M)); b.shape('box', V(s * .26, T + .18, z0 + .02), V(.2, .02, .32), C(M2)); }
    for (const i of [-1, 0, 1]) { b.shape('box', V(i * .1, T + .02, zf + .002), V(.064, .1, .004), C('#6a5a48')); b.shape('cyl12', V(i * .1, T + .12, zf - .001), V(.032, .006, .032), C('#6a5a48'), { rot: E(Math.PI / 2, 0, 0) }); }
    for (const x of [-.15, -.135, -.05, .05, .135, .15]) b.shape('cyl12', V(x, T + .02, zf + .012), V(.009, .19, .009), C('#ffffff'));
    b.shape('box', V(0, T, zf + .03), V(.4, .02, .06), C(M2));
    for (const x of [-.15, 0, .15]) b.shape('ico0', V(x, T + .27, zf - .01), V(.022, .03, .018), C('#ffffff'));
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.shape('box', V(s * .26 + (i - 1) * .055, T + .07, z0 + .172), V(.03, .06, .004), C('#6a5a48'));
    b.shape('cyl12', V(0, T + .26, z0), V(.12, .06, .12), C(M));
    b.shape('ico2', V(0, T + .32, z0), V(.125, .15, .125), C('#e8902e'));
    b.shape('cyl12', V(0, T + .355, z0), V(.118, .014, .118), C('#f2c94c'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; bar(b, V(Math.cos(a) * .124, T + .32, z0 + Math.sin(a) * .124), V(Math.cos(a) * .03, T + .462, z0 + Math.sin(a) * .03), .008, '#f6e3a0'); }
    b.shape('cyl12', V(0, T + .45, z0), V(.032, .05, .032), C(M));
    b.shape('cone8', V(0, T + .5, z0), V(.036, .03, .036), C(GOLD));
    b.shape('oct1', V(0, T + .545, z0), V(.012, .014, .012), C(GOLD));
    for (const s of [-1, 1]) b.shape('box', V(s * .02, T + .55, z0), V(.03, .006, .012), C(GOLD), { rot: E(0, 0, s * .4) });
    for (const s of [-1, 1]) { b.shape('cyl12', V(s * .15, T + .24, zf - .03), V(.036, .03, .036), C(M)); b.shape('ico1', V(s * .15, T + .27, zf - .03), V(.038, .045, .038), C('#e8b040')); }
    b.shape('box', V(0, T, z0 - .23), V(.3, .34, .12), C(M2));
    b.shape('cone4', V(0, T + .34, z0 - .23), V(.2, .07, .09), C('#9fc0cf'));
    // la explanada con los pegasos
    b.shape('box', V(0, T - .003, .24), V(.9, .012, .34), C('#ece6d8'));
    for (const [x, z] of [[-.3, .12], [.3, .12], [-.3, .34], [.3, .34]]) {
      b.shape('box', V(x, T, z), V(.05, .08, .05), C(M2));
      b.shape('box', V(x, T + .1, z), V(.05, .024, .02), C('#f8f6f0'), { rot: E(0, 0, .3) });
      b.shape('box', V(x + .024, T + .115, z), V(.014, .04, .014), C('#f8f6f0'), { rot: E(0, 0, -.4) });
      for (const s of [-1, 1]) b.shape('box', V(x - .005, T + .115, z + s * .02), V(.04, .004, .03), C('#f8f6f0'), { rot: E(s * .7, 0, .2) });
    }
  }
  function bellas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(702);
    // la Alameda (poniente) es pradera; lo demás, ciudad
    const own = (q, rr) => q < 0 ? 'grass' : 'town';
    const outer = (q, rr, k) => nb?.(q + DIRS[k][0], rr + DIRS[k][1], (k + 3) % 6) || own(q, rr, k);
    floorBlend(g, FLOWER7, outer, 7020);
    const K = 2.05, px = .25, pz = -.35, busy = [{ x: px, z: pz - .2, r: .95 }, { x: px, z: pz + .55, r: .7 }];
    // la Alameda: pasto, caminos en diagonal, fuentes y muchos árboles
    b.shape('box', V(-1.45, T - .001, .1), V(1.1, .01, 1.9), C('#9fc47a'), { rot: E(0, .52, 0) });
    strip(b, -1.95, -.7, -.85, .95, .07, '#e6dcc6', T + .006); strip(b, -1.9, .9, -.9, -.6, .07, '#e6dcc6', T + .006);
    for (const [x, z] of [[-1.4, .12], [-1.55, -.75], [-1.25, 1.05]]) { b.shape('cyl12', V(x, T, z), V(.13, .03, .13), C('#d8d0c0')); b.shape('cyl12', V(x, T + .01, z), V(.1, .025, .1), C('#8fc8e0')); b.shape('cyl6', V(x, T + .03, z), V(.015, .07, .015), C('#d8d0c0')); busy.push({ x, z, r: .16 }); }
    for (let i = 0; i < 26; i++) { const x = -2.1 + r() * 1.35, z = -1.4 + r() * 2.8; if (busy.some(B => Math.hypot(x - B.x, z - B.z) < B.r)) continue; if (Math.abs(z) > 1.6 - Math.abs(x + 1.4) * .3) continue; (i % 3 ? jacaranda : parkTree)(b, x, z, 1.05 + r() * .3, r); busy.push({ x, z, r: .1 }); }
    // Avenida Juárez al sur, con edificios y coches
    strip(b, -1, 1.12, 2, 1.12, .2, '#8f8a80');
    for (let i = 0; i < 6; i++) car(b, -.8 + i * .45 + r() * .1, 1.07 + (i % 2) * .1, true, i);
    for (const [x, h, col] of [[.05, .42, '#d8cfc0'], [.5, .55, '#c9b9a0'], [.95, .38, '#e2d6c2'], [1.4, .5, '#bfb2a0']]) { b.shape('box', V(x, T, 1.45), V(.32, h, .26), C(col)); for (let y = .06; y < h - .02; y += .07) b.shape('box', V(x, T + y, 1.319), V(.27, .03, .004), C('#6f8596')); busy.push({ x, z: 1.45, r: .22 }); }
    // gente en la explanada
    for (let i = 0; i < 18; i++) person(b, px - .7 + r() * 1.4, pz + .5 + r() * .45, i);
    barrio(b, FLOWER7, busy, r, outer, { n: 3, inset: .62 });
    g.add(mesh(b));
    g.add(scaled(bellasPalace, K, px, pz));
    return g;
  }

  // ===== Templo Mayor (7): la excavación grande con el templo doble, pasarelas, el museo y una iglesia =====
  function temploCore(b) {
    const P1 = '#b8a68a', P2 = '#a99779';
    b.shape('box', V(-.05, T - .002, -.02), V(.92, .012, .82), C('#bfae8c'));
    for (const [x, z, w, d] of [[-.05, -.43, .94, .03], [-.05, .39, .94, .03], [-.51, -.02, .03, .84], [.41, -.02, .03, .84]]) b.shape('box', V(x, T, z), V(w, .05, d), C('#9a8a70'));
    for (let i = 0; i < 5; i++) { const w = .74 - i * .12, d = .6 - i * .09, y = T + i * .05; b.shape('frustum4', V(-.05, y, -.1 - i * .015), V(w, .05, d), C(i % 2 ? P2 : P1)); }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 10; i++) { const h = (i + 1) * .025, z = .19 - i * .025; b.shape('box', V(-.05 + s * .065, T, z), V(.09, h, .026), C(i % 2 ? '#c8b89a' : '#d4c4a4')); b.shape('box', V(-.05 + s * .122, T, z), V(.022, h + .01, .026), C('#9a8a6e')); }
      b.shape('ico1', V(-.05 + s * .125, T + .02, .22), V(.025, .022, .03), C('#a89a80'));
    }
    const yt = T + .25;
    for (const s of [-1, 1]) {
      const x = -.05 + s * .08; b.shape('box', V(x, yt, -.16), V(.12, .08, .1), C(s < 0 ? '#f2ece0' : '#c8553d'));
      if (s < 0) for (let k = 0; k < 3; k++) b.shape('box', V(x, yt + .015 + k * .025, -.109), V(.12, .01, .004), C('#4f7fae'));
      else for (let k = 0; k < 4; k++) b.shape('box', V(x - .045 + k * .03, yt + .06, -.109), V(.012, .012, .004), C('#f2ece0'));
      b.shape('box', V(x, yt, -.109), V(.035, .05, .004), C('#3a3028'));
    }
    b.shape('cyl12', V(-.05, T + .004, .3), V(.07, .012, .07), C('#d8c8a8')); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28; b.shape('box', V(-.05 + Math.cos(a) * .035, T + .017, .3 + Math.sin(a) * .035), V(.025, .003, .006), C('#8a7a5e'), { rot: E(0, -a, 0) }); }
  }
  function templo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(703);
    const outer = (q, rr, k) => nb?.(q + DIRS[k][0], rr + DIRS[k][1], (k + 3) % 6) || 'town';
    floorBlend(g, FLOWER7, outer, 7030);
    const K = 2.25, busy = [{ x: -.1, z: -.05, r: 1.15 }];
    // pasarela de madera al oriente y al sur, con barandal y gente asomada
    const W = '#a0703f';
    strip(b, 1.05, -1.2, 1.05, 1.05, .1, W, T + .07, .014); strip(b, -1.25, 1.05, 1.05, 1.05, .1, W, T + .07, .014);
    for (let z = -1.15; z <= 1.0; z += .13) b.shape('box', V(1.05, T, z), V(.012, .08, .012), C('#7a5a3a'));
    for (let x = -1.2; x <= 1.0; x += .13) b.shape('box', V(x, T, 1.05), V(.012, .08, .012), C('#7a5a3a'));
    for (let i = 0; i < 16; i++) { const along = i % 2, t = -1.1 + r() * 2.1; person(b, along ? 1.05 : t, along ? t : 1.05, i, .084); }
    busy.push({ x: 1.05, z: 0, r: .14 }, { x: 0, z: 1.05, r: .14 });
    // el museo: caja de concreto al sureste con ventanales y una plaza al frente
    b.shape('box', V(1.55, T, .9), V(.55, .3, .45), C('#d8d0c4')); b.shape('box', V(1.55, T + .3, .9), V(.57, .02, .47), C('#bdb5a8'));
    for (let k = 0; k < 5; k++) b.shape('box', V(1.33 + k * .11, T + .08, .673), V(.07, .14, .004), C('#5a6a7a'));
    busy.push({ x: 1.55, z: .9, r: .4 });
    // la iglesia colonial al suroeste (la Catedral queda a un lado del Templo)
    b.shape('box', V(-1.35, T, 1.15), V(.5, .3, .3), C('#cbbfa8')); b.shape('box', V(-1.35, T + .3, 1.15), V(.52, .02, .32), C('#b8ab92'));
    for (const s of [-1, 1]) { b.shape('box', V(-1.35 + s * .2, T, .99), V(.12, .44, .12), C('#cbbfa8')); b.shape('ico2', V(-1.35 + s * .2, T + .5, .99), V(.06, .09, .06), C('#b8a88e')); }
    b.shape('cyl12', V(-1.35, T + .3, 1.2), V(.08, .06, .08), C('#cbbfa8')); b.shape('ico2', V(-1.35, T + .36, 1.2), V(.08, .1, .08), C('#c9b892'));
    busy.push({ x: -1.35, z: 1.1, r: .38 });
    // árboles y gente en la plaza de enfrente
    for (const [x, z] of [[-1.5, -.9], [-1.8, .2], [1.75, -.6], [.2, -1.85], [-.5, -1.8], [1.9, .1]]) { jacaranda(b, x, z, 1.1, r); busy.push({ x, z, r: .12 }); }
    for (let i = 0; i < 12; i++) person(b, -1.8 + r() * .5, -.5 + r() * 1.2, i + 3);
    barrio(b, FLOWER7, busy, r, outer, { n: 3, inset: .62 });
    g.add(mesh(b));
    g.add(scaled(temploCore, K, .02, -.05));
    return g;
  }


  // ---------- joyas de 7 y rincones de 3 a partir de su monumento de una loseta ----------
  // El monumento conserva todo su detalle: se hace con su modelo de siempre (sin su loseta) y se agranda k veces
  // en medio de la huella; el piso es del terreno de adentro (inner), las orillas de afuera traen el suyo (own) y
  // se toman el de la vecina; lo que queda se llena con lo de cada terreno (casitas, árboles, surcos).
  let single = null;
  const singles = () => single ||= (c => ({ ...cdmxModels(c), ...estadosModels(c) }))({ ...ctx, tile: () => new THREE.Group() });
  // ¿(x, z) cae dentro de la huella (con un margen)? y qué tan cerca está de su orilla de afuera
  const insideFoot = (cells, x, z, m = 0) => cells.some(([q, rr]) => { const c = hexToWorld(q, rr), dx = Math.abs(x - c.x), dz = Math.abs(z - c.z), S = Math.sqrt(3) / 2 - m; return dz <= S && Math.sqrt(3) * dx + dz <= Math.sqrt(3) * (1 - m); });
  const COLONIAL = ['#e8c9a0', '#d98f6f', '#f2dfb8', '#c9a7e0', '#a6c9d8', '#e8a0a0', '#f4e3c4', '#b9d4a6'];
  // Relleno del espacio que deja el monumento, según el tema de la joya: ciudad (cuadras bajitas de colores con
  // ventanas y azotea), parque (árboles y bancas), bosque (árboles juntos) o agua (trajineras e islotes de
  // chinampa con su árbol). Lo cercano a la orilla de afuera lo viste barrio() con el terreno de la vecina.
  function fillTheme(b, cells, busy, r, theme, keepOut) {
    const pts = [];
    for (const [q, rr] of cells) { const c = hexToWorld(q, rr); for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) pts.push([c.x + i * .27 + (j % 2) * .135, c.z + j * .235]); }
    const seen = new Set();
    for (const [x0, z0] of pts) {
      const kk = Math.round(x0 * 20) + ',' + Math.round(z0 * 20); if (seen.has(kk)) continue; seen.add(kk);
      const x = x0 + (r() - .5) * .06, z = z0 + (r() - .5) * .06;
      if (!insideFoot(cells, x, z, .32) || keepOut(x, z)) continue;
      if (busy.some(B => Math.hypot(x - B.x, z - B.z) < B.r + .1)) continue;
      if (theme === 'city') {
        if (r() < .12) continue;
        const w = .13 + r() * .07, d = .13 + r() * .07, h = .12 + r() * .22, col = COLONIAL[Math.floor(r() * COLONIAL.length)], a = r() < .5 ? 0 : Math.PI / 2;
        b.shape('box', V(x, T, z), V(w, h, d), C(col), { rot: E(0, a, 0) });
        b.shape('box', V(x, T + h, z), V(w + .01, .012, d + .01), C(col).multiplyScalar(.85), { rot: E(0, a, 0) });
        for (let y = .05; y < h - .03; y += .07) b.shape('box', V(x, T + y, z), V(w + .004, .022, d * .7), C('#5f7385'), { rot: E(0, a, 0) });
        if (r() < .3) b.shape('box', V(x + w * .2, T + h, z), V(.03, .04, .03), C('#e8e2d6')); // tinaco
        busy.push({ x, z, r: .11 });
      } else if (theme === 'park') {
        if (r() < .25) continue;
        (r() < .5 ? jacaranda : parkTree)(b, x, z, .9 + r() * .4, r);
        if (r() < .2) b.shape('box', V(x + .07, T, z), V(.07, .02, .02), C('#7a5a3a'));
        busy.push({ x, z, r: .1 });
      } else if (theme === 'beach') {
        if (r() < .3) continue;
        if (r() < .55) palm(b, x, T * .62, z, .9 + r() * .3, r);
        else { const col = ['#e8433a', '#f2c230', '#2f8fb5', '#e84a8a'][Math.floor(r() * 4)]; b.shape('cyl6', V(x, T * .62, z), V(.004, .09, .004), C('#efe6d6')); b.shape('cone8', V(x, T * .62 + .075, z), V(.06, .03, .06), C(col)); }
        busy.push({ x, z, r: .1 });
      } else if (theme === 'desert') { // desierto: sahuaros y matas secas
        if (r() < .35) continue;
        if (r() < .55) saguaro(b, x, T, z, .8 + r() * .35, r);
        else b.shape('oct1', V(x, T + .02, z), V(.05, .035, .05), C(r() < .5 ? '#9a9a5a' : '#b5a56a'), { sway: .3 });
        busy.push({ x, z, r: .1 });
      } else if (theme === 'jungle') { // selva: palmas, hojas grandes y copas redondas apretadas
        const t = r();
        if (t < .3) palm(b, x, T, z, .85 + r() * .3, r);
        else if (t < .6) bigLeaf(b, x, T, z, .9 + r() * .4, r);
        else for (let k = 0; k < 2; k++) b.shape('oct1', V(x + (r() - .5) * .12, T + .1 + r() * .05, z + (r() - .5) * .12), V(.09, .07, .09), C(['#3f8a3e', '#5a9a48', '#4a7f3a'][Math.floor(r() * 3)]), { sway: .3 });
        busy.push({ x, z, r: .1 });
      } else if (theme === 'forest') {
        for (let k = 0; k < 2; k++) parkTree(b, x + (r() - .5) * .12, z + (r() - .5) * .12, 1 + r() * .5, r);
        busy.push({ x, z, r: .1 });
      } else if (theme === 'water' || theme === 'lake') {
        const t = r(), cols = ['#e84a8a', '#2fa3d9', '#f2c230', '#4caf50', '#f07a3a'];
        if (theme === 'lake' && t < .3) { // lancha de remos con alguien remando
          const a = r() * 6.28, col = cols[Math.floor(r() * 5)];
          b.shape('box', V(x, T - .045, z), V(.06, .03, .14), C(col), { rot: E(0, a, 0) });
          b.shape('box', V(x, T - .02, z), V(.045, .01, .1), C('#f4efe2'), { rot: E(0, a, 0) });
          person(b, x, z, Math.floor(r() * 6), -.04);
          busy.push({ x, z, r: .11 });
        } else if (theme === 'lake' && t < .42) { // patos
          for (let k = 0; k < 3; k++) { const px = x + (r() - .5) * .14, pz = z + (r() - .5) * .14; b.shape('oct1', V(px, T - .03, pz), V(.02, .015, .026), C('#f4f0e6')); b.shape('oct1', V(px, T - .01, pz + .02), V(.01, .01, .01), C('#4f8a5a')); }
          busy.push({ x, z, r: .1 });
        } else if (theme === 'water' && t < .26) { // trajinera con su arco de colores
          const a = r() * 6.28, col = cols[Math.floor(r() * 5)], ca = Math.cos(a), sa = Math.sin(a);
          b.shape('box', V(x, T - .05, z), V(.08, .028, .22), C('#3a7d5a'), { rot: E(0, a, 0) });
          b.shape('box', V(x, T + .035, z), V(.09, .006, .18), C(col), { rot: E(0, a, 0) });
          for (const e of [-1, 1]) for (const f of [-1, 1]) b.shape('box', V(x + ca * e * .035 + sa * f * .07, T - .03, z - sa * e * .035 + ca * f * .07), V(.006, .065, .006), C('#ffffff'));
          b.shape('box', V(x + sa * .1, T + .01, z + ca * .1), V(.09, .035, .006), C('#f2c230'), { rot: E(0, a, 0) });
          busy.push({ x, z, r: .13 });
        } else if (t < .5) { // islote de chinampa: tierra, surcos y su ahuejote
          const a = r() * 3;
          b.shape('box', V(x, T - .06, z), V(.22, .06, .14), C('#7fa85a'), { rot: E(0, a, 0) });
          for (let k = -1; k <= 1; k++) b.shape('box', V(x + Math.cos(a) * k * .05, T, z - Math.sin(a) * k * .05), V(.018, .012, .12), C(['#5f9a4a', '#c9a24a', '#e84a6a'][(k + 1) % 3]), { rot: E(0, a, 0) });
          b.shape('cyl6', V(x + Math.sin(a) * .09, T - .01, z + Math.cos(a) * .09), V(.008, .14, .008), C('#6e5640'));
          b.shape('oct1', V(x + Math.sin(a) * .09, T + .16, z + Math.cos(a) * .09), V(.03, .08, .03), C('#4f8f62'));
          busy.push({ x, z, r: .15 });
        } else if (t < .68) { // lirios
          for (let k = 0; k < 4; k++) b.shape('cyl6', V(x + (r() - .5) * .16, T - .035, z + (r() - .5) * .16), V(.02, .004, .02), C(k % 3 ? '#5f9a4a' : '#e8a0c8'));
        }
      }
    }
  }
  function fromSingle(C0, cells, cx, cz, nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(C0.seed);
    const own = typeof C0.own === 'function' ? C0.own : () => C0.own || 'town';
    // 'street' = al lado hay otro rincón de calle: esa orilla es pueblo y la calle sigue hasta ella
    const raw = (q, rr, k) => nb?.(q + DIRS[k][0], rr + DIRS[k][1], (k + 3) % 6);
    const outer = (q, rr, k) => { const v = raw(q, rr, k); return v === 'street' ? 'town' : v || own(q, rr, k); };
    const inner = C0.inner || 'town';
    floorBlend(g, cells, outer, C0.seed * 10, inner);
    const k = C0.k, theme = C0.fill || { town: 'city', grass: 'park', forest: 'forest', water: 'water', beach: 'beach', jungle: 'jungle', desert: 'desert' }[typeof inner === 'string' ? inner : 'town'];
    const R0 = (C0.core ?? .78) * k; // lo que ocupa el monumento
    // la plaza del monumento y, en ciudad, la calle que le da la vuelta (con coches)
    if (C0.plaza !== false) { if (C0.square) b.shape('box', V(cx, T - .002, cz), V(R0 * 1.7, .012, R0 * 1.7), C(C0.plaza || '#d6cdb9')); else b.shape('cyl12', V(cx, T - .002, cz), V(R0, .012, R0), C(C0.plaza || '#d6cdb9')); }
    if (theme === 'city' && C0.ringRoad) {
      b.shape('cyl12', V(cx, T - .003, cz), V(R0 + .16, .01, R0 + .16), C('#8f8a80'));
      for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + r(); car(b, cx + Math.cos(a) * (R0 + .08), cz + Math.sin(a) * (R0 + .08), Math.abs(Math.sin(a)) > .7, i); }
    }
    const core = singles()[C0.model](7);
    core.scale.setScalar(k); core.position.set(cx, T - T * k, cz); if (C0.rot) core.rotation.y = C0.rot;
    const busy = [{ x: cx, z: cz, r: R0 + (C0.ringRoad ? .17 : 0) }];
    // calles hacia los rincones de calle vecinos: del monumento a la mitad de esa orilla, con su raya
    for (const [q, rr] of cells) for (const [kk, [dq, dr]] of DIRS.entries()) {
      if (cells.some(([a, c]) => a === q + dq && c === rr + dr) || raw(q, rr, kk) !== 'street') continue;
      const c = hexToWorld(q, rr), o = hexToWorld(dq, dr), ex = c.x + o.x / 2, ez = c.z + o.z / 2;
      strip(b, cx, cz, ex, ez, .22, '#8f8a80', T + .001); strip(b, cx, cz, ex, ez, .012, '#f2efe6', T + .009, .003);
      for (let t = .15; t <= 1; t += .15) busy.push({ x: cx + (ex - cx) * t, z: cz + (ez - cz) * t, r: .16 });
    }
    C0.extra?.(b, r, busy, { cx, cz, k, R0 });
    fillTheme(b, cells, busy, r, theme, (x, z) => Math.hypot(x - cx, z - cz) < R0 + .12);
    barrio(b, cells, busy, r, outer, { n: 3, inset: .64 });
    g.add(mesh(b)); g.add(core);
    if (core.userData.update) g.userData.update = t => core.userData.update(t);
    return g;
  }
  // gente regada en un círculo (plazas, atrios)
  const crowd = (b, r, x, z, rad, n, busy) => { for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * rad, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (busy.some(B => B.solid && Math.hypot(px - B.x, pz - B.z) < B.r)) continue; person(b, px, pz, i); } };
  const ring7 = (q, rr) => (q === 0 && rr === 0) ? 'c' : 'o';
  // cómo es cada joya de 7 (k = cuánto crece su monumento; own = terreno de sus orillas; inner = su piso)
  const J7 = {
    torre7: { model: 'torreLatino', seed: 87, k: 1.75, square: true, core: .62, extra: (b, r, busy, o) => { for (let i = 0; i < 8; i++) car(b, -1.9 + i * .5, 1.55, true, i); } },
    castillo7: { model: 'castillo', seed: 83, k: 2.0, inner: 'forest', own: 'forest', plaza: false },
    antropologia7: { model: 'antropologia', seed: 84, k: 1.85, fill: 'forest', own: (q, rr) => rr < 1 ? 'forest' : 'town' },
    basilica7: { model: 'basilica', seed: 91, k: 1.8, square: true, core: .7, extra: (b, r, busy, o) => crowd(b, r, o.cx, o.cz + 1.25, .45, 30, busy) },
    xochimilco7: { model: 'embarcadero', seed: 96, k: 1.5, inner: 'water', plaza: false, own: (q, rr) => (q + rr) % 2 ? 'field' : 'water' },
    hemiciclo7: { model: 'hemiciclo', seed: 93, k: 1.7, inner: 'grass', own: 'grass', plaza: '#e6dcc6' },
    revolucion7: { model: 'revolucion', seed: 85, k: 1.8, ringRoad: true, extra: (b, r, busy, o) => crowd(b, r, o.cx, o.cz, 1.6, 26, busy) },
    lago7: { model: 'lagoChapultepec', seed: 101, k: 1.9, inner: 'water', plaza: false, own: 'forest', fill: 'lake' },
    casaazul7: { model: 'casaAzul', seed: 99, k: 1.75, square: true, core: .62, own: (q, rr) => q > 0 ? 'grass' : 'town' },
    coyotes7: { model: 'fuenteCoyotes', seed: 98, k: 1.7, inner: 'grass', core: .6, own: (q, rr) => rr > 0 ? 'grass' : 'town', extra: (b, r, busy, o) => crowd(b, r, o.cx, o.cz, 1.5, 22, busy) },
    garibaldi7: { model: 'garibaldi', seed: 100, k: 1.75, square: true, core: .68, extra: (b, r, busy, o) => crowd(b, r, o.cx, o.cz, 1.5, 30, busy) },
    cu7: { model: 'bibliotecaCU', seed: 94, k: 1.75, inner: 'grass', own: 'grass', plaza: '#e6dcc6' },
    estadio7: { model: 'estadio', seed: 95, k: 2.0, core: .86, ringRoad: true, extra: (b, r, busy, o) => { for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28, d = 2.05 * .95; const x = o.cx + Math.cos(a) * d * 1.02, z = o.cz + Math.sin(a) * d * .9; if (busy.some(B => Math.hypot(x - B.x, z - B.z) < B.r)) continue; car(b, x, z, i % 2 === 0, i); } } },
    cuicuilco7: { model: 'cuicuilco', seed: 102, k: 1.8, inner: 'grass', fill: 'park', own: (q, rr) => (q + 2 * rr) % 3 ? 'grass' : 'forest', plaza: false },
    insurgentes7: { model: 'metroInsurgentes', seed: 92, k: 1.75, core: .9, ringRoad: false, extra: (b, r, busy, o) => crowd(b, r, o.cx, o.cz, 1.7, 26, busy) },
    arena7: { model: 'arenaMexico', seed: 93, k: 1.75, square: true, core: .72, extra: (b, r, busy, o) => crowd(b, r, o.cx, o.cz + 1.2, .5, 24, busy) },
    morisco7: { model: 'kioskoMorisco', seed: 103, k: 1.75, inner: 'grass', own: (q, rr) => rr < 0 ? 'town' : 'grass', plaza: '#e6dcc6' },
    munecas7: { model: 'islaMunecas', seed: 97, k: 1.95, inner: 'water', plaza: false, own: (q, rr) => q < 0 ? 'forest' : 'water' },
    // Veracruz (29 nov): sus orillas las pone el motor (SIDES); own es solo para cuando no hay tramo
    tajin7: { model: 'ver.tajin', seed: 1211, k: 1.9, inner: 'forest', fill: 'forest', plaza: '#d8cba8' },
    voladores7: { model: 'ver.voladores', seed: 1212, k: 1.8, core: .7, extra: (b, r, busy, o) => crowd(b, r, o.cx, o.cz, 1.4, 22, busy) },
    orizaba7: { model: 'ver.picoOrizaba', seed: 1213, k: 2.1, inner: 'forest', plaza: false, core: .85 },
    ulua7: { model: 'ver.ulua', seed: 1214, k: 1.9, inner: 'water', fill: 'lake', plaza: false },
    malecon7: { model: 'ver.malecon', seed: 1215, k: 1.8, inner: (q, rr) => rr > 0 ? 'beach' : 'town', square: true, core: .7 },
    xalapa7: { model: 'ver.museoXalapa', seed: 1216, k: 1.8, inner: 'grass', fill: 'park', plaza: '#e6dcc6' },
    cempoala7: { model: 'ver.cempoala', seed: 1217, k: 1.85, inner: 'grass', fill: 'park', plaza: '#e6dcc6' },
    texolo7: { model: 'ver.texolo', seed: 1218, k: 1.9, inner: 'forest', plaza: false },
    tlacotalpan7: { model: 'ver.tlacotalpan', seed: 1219, k: 1.8, square: true, core: .7 },
    eyipantla7: { model: 'ver.eyipantla', seed: 1220, k: 1.9, inner: 'forest', plaza: false },
    catemaco7: { model: 'ver.catemaco', seed: 1221, k: 1.9, inner: 'water', fill: 'lake', plaza: false },
    coatepec7: { model: 'ver.coatepec', seed: 1222, k: 1.8, square: true, core: .7 },
    cofre7: { model: 'ver.cofrePerote', seed: 1223, k: 2.0, inner: 'forest', plaza: false, core: .85 },
    teleferico7: { model: 'ver.telefericoOrizaba', seed: 1224, k: 1.75, core: .8 },
    danzon7: { model: 'ver.danzon', seed: 1225, k: 1.8, square: true, core: .7, extra: (b, r, busy, o) => crowd(b, r, o.cx, o.cz, 1.4, 20, busy) },
    // Yucatán (29 nov)
    chichen7: { model: 'yuc.chichen', seed: 1311, k: 1.9, inner: 'jungle', fill: 'jungle', plaza: '#e6dcc6', core: .8, extra: (b, r, busy, o) => crowd(b, r, o.cx, o.cz, 1.5, 18, busy) },
    ikkil7: { model: 'yuc.ikKil', seed: 1312, k: 1.9, inner: 'jungle', fill: 'jungle', plaza: false },
    uxmal7: { model: 'yuc.uxmal', seed: 1313, k: 1.9, inner: 'jungle', fill: 'jungle', plaza: '#e6dcc6' },
    izamal7: { model: 'yuc.izamal', seed: 1314, k: 1.8, square: true, core: .72 },
    montejo7: { model: 'yuc.montejo', seed: 1315, k: 1.8, square: true, core: .72 },
    merida7: { model: 'yuc.catedralMerida', seed: 1316, k: 1.8, square: true, core: .7, extra: (b, r, busy, o) => crowd(b, r, o.cx, o.cz + 1.2, .5, 22, busy) },
    celestun7: { model: 'yuc.celestun', seed: 1317, k: 1.9, inner: 'water', fill: 'lake', plaza: false },
    coloradas7: { model: 'yuc.coloradas', seed: 1318, k: 1.9, inner: 'beach', fill: 'beach', plaza: false },
    progreso7: { model: 'yuc.progreso', seed: 1319, k: 1.8, inner: (q, rr) => rr > 0 ? 'beach' : 'town', square: true, core: .7 },
    valladolid7: { model: 'yuc.valladolid', seed: 1320, k: 1.8, square: true, core: .7 },
    ekbalam7: { model: 'yuc.ekBalam', seed: 1321, k: 1.9, inner: 'jungle', fill: 'jungle', plaza: '#e6dcc6' },
    caracol7: { model: 'yuc.caracol', seed: 1322, k: 1.85, inner: 'grass', fill: 'jungle', plaza: '#e6dcc6' },
    dzibilchaltun7: { model: 'yuc.dzibilchaltun', seed: 1323, k: 1.85, inner: 'jungle', fill: 'jungle', plaza: '#e6dcc6' },
    loltun7: { model: 'yuc.loltun', seed: 1324, k: 1.9, inner: 'jungle', fill: 'jungle', plaza: false },
    cuzama7: { model: 'yuc.cuzama', seed: 1325, k: 1.85, inner: 'field', fill: 'park', plaza: false },
  };
  // rincones de 3: el monumento en medio del triángulo (donde se juntan las tres)
  const R3 = {
    calle3: { model: 'calleTile', seed: 301, k: 1.35, core: .62, square: true },
    vecindad3: { model: 'vecindadTile', seed: 302, k: 1.3, core: .6, square: true },
    avenida3: { model: 'avenidaTile', seed: 303, k: 1.35, core: .62, square: true },
    glorieta3: { model: 'glorietaTile', seed: 304, k: 1.4, core: .66 },
    pulqueria3: { model: 'pulqueriaTile', seed: 305, k: 1.3, core: .6, square: true },
    jardin3: { model: 'jardinTile', seed: 306, k: 1.4, inner: 'grass', own: 'grass', plaza: '#e6dcc6', core: .66 },
    metro3: { model: 'metroTile', seed: 307, k: 1.35, core: .62, square: true },
    flores3: { model: 'mercadoFloresTile', seed: 308, k: 1.4, inner: (q, rr, k) => k < 3 ? 'water' : 'town', own: (q, rr, k) => k >= 2 && k <= 4 ? 'water' : 'grass', plaza: false },
    trajinera3: { model: 'trajineraTile', seed: 309, k: 1.1, inner: 'water', own: 'water', plaza: false },
    // Veracruz
    vainilla3: { model: 'ver.vainilla', seed: 311, k: 1.35, inner: 'forest', plaza: false, core: .66 },
    beneficio3: { model: 'ver.beneficio', seed: 312, k: 1.35, inner: 'grass', fill: 'forest', plaza: false, core: .66 },
    fandango3: { model: 'ver.fandango', seed: 313, k: 1.35, core: .62, square: true },
    pesca3: { model: 'ver.pescaAlvarado', seed: 314, k: 1.3, inner: (q, rr, k) => k < 3 ? 'water' : 'beach', plaza: false, core: .62 },
    cebu3: { model: 'ver.cebu', seed: 315, k: 1.4, inner: 'grass', fill: 'park', plaza: false, core: .66 },
    naranjal3: { model: 'ver.naranjal', seed: 316, k: 1.35, inner: 'field', fill: 'park', plaza: false, core: .66 },
    // Yucatán
    henequen3: { model: 'yuc.henequen', seed: 321, k: 1.35, inner: 'field', fill: 'park', plaza: false, core: .66 },
    meliponas3: { model: 'yuc.meliponas', seed: 322, k: 1.35, inner: 'jungle', fill: 'jungle', plaza: false, core: .66 },
    hamacas3: { model: 'yuc.hamacas', seed: 323, k: 1.35, core: .62, square: true },
    solar3: { model: 'yuc.solarMaya', seed: 324, k: 1.35, inner: 'jungle', fill: 'jungle', plaza: false, core: .66 },
    cochinita3: { model: 'yuc.cochinita', seed: 325, k: 1.35, core: .62, square: true },
    habanero3: { model: 'yuc.habanero', seed: 326, k: 1.35, inner: 'field', fill: 'park', plaza: false, core: .66 },
  };

  // recetas automáticas de los demás estados: piso del terreno que más tiene la pieza y relleno según ese terreno
  {
    const THEME = { town: 'city', grass: 'park', forest: 'forest', water: 'lake', beach: 'beach', jungle: 'jungle', field: 'park', desert: 'desert' };
    let n = 0;
    for (const P of Object.values(PIEZAS_ESTADOS)) for (const [id, , model, , sides] of [...P.rincones, ...P.joyas]) {
      const joya = P.joyas.some(j => j[0] === id), cnt = {};
      sides.forEach(t => cnt[t] = (cnt[t] || 0) + 1);
      const d = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0], city = d === 'town', seed = 2000 + n++;
      (joya ? J7 : R3)[id + (joya ? '7' : '3')] = city
        ? { model, seed, k: joya ? 1.8 : 1.3, square: true, core: joya ? .7 : .62 }
        : { model, seed, k: joya ? 1.85 : 1.35, inner: d === 'desert' ? 'desert' : d, fill: THEME[d], plaza: false, core: joya ? .78 : .66 };
    }
  }
  // las tres huellas: triángulo de 3, rombo de 4 y flor de 7
  const Z3 = { cells: [[0, 0], [1, 0], [0, 1]], cx: .5, cz: .866, P: .52, k: 1, templo: [1.55, .3], trees: [[-.55, .25], [1.95, .95], [.95, 1.75], [-.5, 1.75], [1.55, 1.45]] };
  const Z4 = { cells: [[0, 0], [1, 0], [0, 1], [1, 1]], cx: .75, cz: 1.299, P: .6, k: 1.15, templo: [1.92, .4], trees: [[-.5, -.15], [-.55, 2.0], [2.05, 2.55], [1.5, 3.05], [-.15, 2.5], [2.25, 1.25]] };
  const Z7 = { outer: (q, r, k) => (q === -1 && r === 0) || (q === 1 && r === 0 && k === 1) || (q === 0 && r === 1 && k === 2) ? 'grass' : 'town', barrio: { n: 3, inset: .6 }, cells: [[0, 0], [1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]], cx: 0, cz: .05, P: .95, k: 1.5, templo: [1.75, -1.05], trees: [[-1.85, -.9], [-1.95, .95], [1.95, 1.05], [-.2, 2.3], [.6, 2.2], [-.55, -2.2], [1.9, .1]] };
  const M = {
    zocalo3: { name: 'Zócalo · triángulo de 3', cells: Z3.cells, make: () => zocaloOn(Z3) },
    zocalo4: { name: 'Zócalo · rombo de 4', cells: Z4.cells, make: () => zocaloOn(Z4) },
    zocalo7: { name: 'Zócalo · flor de 7', cells: Z7.cells, make: nb => zocaloOn(Z7, 860, nb) },
    tianguis3: { name: 'Tianguis · rincón de 3', cells: T3, make: nb => tianguis3(nb) },
    kiosko3: { name: 'Kiosko · rincón de 3', cells: T3, make: nb => kiosko3(nb) },
    angel7: { name: 'Ángel · 7', cells: FLOWER7, make: nb => angel7(nb) },
    bellas7: { name: 'Bellas Artes · 7', cells: FLOWER7, make: nb => bellas7(nb) },
    templo7: { name: 'Templo Mayor · 7', cells: FLOWER7, make: nb => templo7(nb) },
    ...Object.fromEntries(Object.entries(J7).map(([id, C0]) => [id, { name: C0.model + ' · 7', cells: FLOWER7, make: nb => fromSingle(C0, FLOWER7, 0, 0, nb) }])),
    ...Object.fromEntries(Object.entries(R3).map(([id, C0]) => [id, { name: C0.model + ' · 3', cells: T3, make: nb => fromSingle(C0, T3, .5, .866, nb) }])),
  };
  for (const m of Object.values(M)) { const f = m.make; m.make = nb => { realNb = nb?.real || null; try { return f(nb); } finally { realNb = null; } }; }
  return M;
}
