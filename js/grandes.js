// Presupuesto: como las losetas normales, 3,500 triángulos POR LOSETA de la huella (joya de 7 ≤ 24,500,
// rincón de 3 ≤ 10,500). Medido: Zócalo de 7 = ~16,300.
// Piezas grandes de todos los estados (temporal: se vacía conforme cada estado se pasa a su archivo): piezas hechas a la medida de VARIAS losetas (no una loseta agrandada).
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
import { estadosModels } from './piezas-estados.js';
import { palm } from './decor-mx.js';
// estados ya hechos a mano: un archivo por estado con todas sus piezas
import { cdmxPiezas } from './cdmx.js';
import { mexPiezas } from './mex.js';
import { morPiezas } from './mor.js';
import { puePiezas } from './pue.js';
import { tlaxPiezas } from './tlax.js';
import { hgoPiezas } from './hgo.js';
import { qroPiezas } from './qro.js';
import { gtoPiezas } from './gto.js';
import { michPiezas } from './mich.js';
import { groPiezas } from './gro.js';
import { oaxPiezas } from './oax.js';
import { verPiezas } from './ver.js';
import { yucPiezas } from './yuc.js';
import { qrooPiezas } from './qroo.js';
import { campPiezas } from './camp.js';
import { tabPiezas } from './tab.js';
import { chisPiezas } from './chis.js';
import { jalPiezas } from './jal.js';
import { agsPiezas } from './ags.js';
import { slpPiezas } from './slp.js';
import { zacPiezas } from './zac.js';
import { dgoPiezas } from './dgo.js';
import { nayPiezas } from './nay.js';
import { colPiezas } from './col.js';
import { sinPiezas } from './sin.js';
import { nlPiezas } from './nl.js';
import { tampsPiezas } from './tamps.js';
import { coahPiezas } from './coah.js';

const DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
const FLOWER7 = [[0, 0], [1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]]; // la orilla i de una loseta mira a DIRS[i]

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);

// pieza del juego → su modelo a la medida (lo usan la isla, la Colección y el catálogo de dev)
export const GRANDE_OF = {
  zocalo: 'zocalo7', angel: 'angel7', bellas: 'bellas7', templo: 'templo7', torre: 'torre7', castillo: 'castillo7', antropologia: 'antropologia7',
  basilica: 'basilica7', xochimilco: 'xochimilco7', hemiciclo: 'hemiciclo7', revolucion: 'revolucion7', lagoChapultepec: 'lago7', casaazul: 'casaazul7',
  coyotes: 'coyotes7', garibaldi: 'garibaldi7', cu: 'cu7', estadio: 'estadio7', cuicuilco: 'cuicuilco7', insurgentes: 'insurgentes7', arenaMexico: 'arena7',
  morisco: 'morisco7', munecas: 'munecas7',
  tianguis: 'tianguis3', calle: 'calle3', vecindad: 'vecindad3', avenida: 'avenida3', glorieta: 'glorieta3', pulqueria: 'pulqueria3', jardin: 'jardin3',
  metro: 'metro3', mercadoFlores: 'flores3', trajinera: 'trajinera3', kiosko: 'kiosko3', mercado: 'mercado3',
  // Veracruz (1 dic): hechas a mano en js/ver.js
  tajin: 'tajin7', voladores: 'voladores7', orizaba: 'orizaba7', ulua: 'ulua7', malecon: 'malecon7', xalapa: 'xalapa7', cempoala: 'cempoala7',
  texolo: 'texolo7', tlacotalpan: 'tlacotalpan7', eyipantla: 'eyipantla7', catemaco: 'catemaco7', coatepec: 'coatepec7', cofre: 'cofre7',
  teleferico: 'teleferico7', danzon: 'danzon7',
  vainilla: 'vainilla3', beneficio: 'beneficio3', fandango: 'fandango3', pesca: 'pesca3', cebu: 'cebu3', naranjal: 'naranjal3',
  // Yucatán (1 dic): hechas a mano en js/yuc.js
  chichen: 'chichen7', ikkil: 'ikkil7', uxmal: 'uxmal7', izamal: 'izamal7', montejo: 'montejo7', merida: 'merida7', celestun: 'celestun7',
  coloradas: 'coloradas7', muelleProgreso: 'progreso7', valladolid: 'valladolid7', ekbalam: 'ekbalam7', caracol: 'caracol7',
  dzibilchaltun: 'dzibilchaltun7', loltun: 'loltun7', cuzama: 'cuzama7',
  henequen: 'henequen3', meliponas: 'meliponas3', hamacas: 'hamacas3', solar: 'solar3', cochinita: 'cochinita3', habanero: 'habanero3',
};
// los demás estados (29 nov): por receta automática (AUTO, abajo), con el monumento de una loseta de su archivo
for (const P of Object.values(PIEZAS_ESTADOS)) for (const [id] of [...P.rincones, ...P.joyas]) GRANDE_OF[id] = id + (P.joyas.some(j => j[0] === id) ? '7' : '3');

// Estaciones (1 dic): en las piezas grandes, lo verde PLANO y grande (prados, jardineras, cimas de cerro, terrazas,
// cantos de pasto) viene marcado como «siempre verde» (rol 6, la marca automática del Builder) y no se ponía pajizo
// ni nevado como el pasto de las losetas. Aquí esos triángulos (los 3 vértices de rol 6, mirando arriba y no tan
// chicos) pasan a rol 1 = pasto. Las copas (esferas) no tienen caras tan planas, así que se quedan como estaban.
function pastoPlano(g) {
  g?.traverse?.(o => {
    const ge = o.geometry, a = ge?.attributes.aSeason?.array, n = ge?.attributes.normal?.array, p = ge?.attributes.position?.array;
    if (!o.isMesh || !a || !n || ge.index) return;
    for (let t = 0; t < a.length; t += 3) {
      if (Math.floor(a[t]) !== 6 || Math.floor(a[t + 1]) !== 6 || Math.floor(a[t + 2]) !== 6) continue;
      if (n[t * 3 + 1] < .97 || n[t * 3 + 4] < .97 || n[t * 3 + 7] < .97) continue;
      const ax = p[t * 3 + 3] - p[t * 3], az = p[t * 3 + 5] - p[t * 3 + 2], bx = p[t * 3 + 6] - p[t * 3], bz = p[t * 3 + 8] - p[t * 3 + 2];
      if (Math.abs(ax * bz - az * bx) / 2 < .0012) continue;
      a[t] = a[t + 1] = a[t + 2] = 1;
    }
  });
  return g;
}

export function grandesModels(ctx) {
  const { tile, mesh, T } = ctx;
  const { jacaranda, parkTree } = parkTrees(T);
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
  // Barrio en la orilla: casitas en MANCHONES por la franja de afuera de la huella (no en fila por orilla: así
  // dibujaban la estrella de la huella). Un campo suave de ruido decide dónde hay casas juntas y dónde un claro;
  // cada casa mira más o menos a la orilla más cercana, con giro al azar. Lo que no es pueblo se viste con su
  // terreno (jardín, bosque, campo…; el agua ya la pinta el piso). Bajitas, para que el monumento siga mandando.
  // n = qué tan lleno (2 rincones, 3 joyas); inset = qué tan adentro llega la franja (0 = orilla, .87 = centro).
  function barrio(b, cells, busy, r, outer, { n = 3, inset = .58, h = [.12, .2], fade = false, gap = 0 } = {}) {
    const has = inFoot(cells), EG = [];
    for (const [q, rr] of cells) for (const [k, [dq, dr]] of DIRS.entries()) {
      if (has(q + dq, rr + dr)) continue;
      const c = hexToWorld(q, rr), o = hexToWorld(dq, dr), L = Math.hypot(o.x, o.z);
      EG.push({ mx: c.x + o.x / 2, mz: c.z + o.z / 2, ux: o.x / L, uz: o.z / L, terr: outer(q, rr, k) });
    }
    // orilla de afuera más cercana a (x, z) y a qué distancia hacia adentro
    const nearest = (x, z) => { let best = null, bd = 9; for (const e of EG) { const s = Math.abs(-(x - e.mx) * e.uz + (z - e.mz) * e.ux); if (s > .62) continue; const d = -((x - e.mx) * e.ux + (z - e.mz) * e.uz); if (d > -.02 && d < bd) { bd = d; best = e; } } return [best, bd]; };
    // ruido suave: tres ondas con fase y dirección al azar (manchones de ~1 loseta)
    const W = [0, 1, 2].map(() => { const a = r() * 6.28, f = 2.2 + r() * 1.6; return [Math.cos(a) * f, Math.sin(a) * f, r() * 6.28]; });
    const field = (x, z) => W.reduce((s, [fx, fz, p]) => s + Math.sin(x * fx + z * fz + p), 0) / 3;
    const cut = .32 - n * .14, band = .87 - inset + .16; // n 3 → -.1 (lleno), 2 → .04
    const pts = [];
    for (const [q, rr] of cells) { const c = hexToWorld(q, rr); for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) pts.push([c.x + i * .19 + (j & 1) * .095, c.z + j * .165]); }
    const seen = new Set();
    for (const [x0, z0] of pts) {
      const kk = Math.round(x0 * 40) + ',' + Math.round(z0 * 40); if (seen.has(kk)) continue; seen.add(kk);
      const x = x0 + (r() - .5) * .1, z = z0 + (r() - .5) * .1;
      const [e, d] = nearest(x, z);
      if (!e || d < .1 || d > band || !insideFoot(cells, x, z, .08)) continue;
      // más casas cerca de la orilla, menos hacia adentro; algunas sueltas fuera de los manchones
      // fade (30 nov, rincones): al revés, menos cosas pegadas a la orilla y más hacia adentro, para que no se lea el contorno
      if ((fade ? field(x, z) + (Math.min(d, .5) - .32) * 2.4 : field(x, z) - d * .5) < cut && r() > (fade ? .02 : .08)) continue;
      if (busy.some(B => Math.hypot(x - B.x, z - B.z) < B.r + .1 + gap)) continue;
      const terr = e.terr;
      if (terr === 'water') continue;
      if (terr === 'grass') { if (r() < .7) jacaranda(b, x, z, .85 + r() * .35, r); busy.push({ x, z, r: .13 }); continue; }
      if (terr === 'desert') { if (r() < .5) saguaro(b, x, T, z, .8 + r() * .3, r); busy.push({ x, z, r: .12 }); continue; }
      if (terr === 'jungle') { if (r() < .5) palm(b, x, T, z, .85 + r() * .3, r); else bigLeaf(b, x, T, z, 1 + r() * .3, r); busy.push({ x, z, r: .12 }); continue; }
      if (terr === 'forest') { for (let j = 0; j < 2; j++) parkTree(b, x + (r() - .5) * .14, z + (r() - .5) * .14, 1.05 + r() * .45, r); busy.push({ x, z, r: .14 }); continue; }
      if (terr === 'field') { const a = Math.atan2(-e.uz, e.ux) + (r() - .5) * .3; for (let j = -1; j <= 1; j++) b.shape('box', V(x + Math.sin(a) * j * .07, T, z + Math.cos(a) * j * .07), V(.2, .02, .035), C(['#c9a24a', '#8fb35a'][(j + 2) % 2]), { rot: E(0, a, 0) }); busy.push({ x, z, r: .13 }); continue; }
      if (terr !== 'town') continue;
      const w = .14 + r() * .07, hh = h[0] + r() * (h[1] - h[0]);
      const rot = Math.atan2(-e.ux, -e.uz) + (r() - .5) * .7 + (r() < .25 ? Math.PI / 2 : 0);
      house(b, x, T, z, w, w * (.7 + r() * .3), hh, WALLS[Math.floor(r() * WALLS.length)], rot, r, r() < .6 ? 'gable' : false);
      busy.push({ x, z, r: .1 + w * .1 });
    }
  }

  // ---------- piezas de apoyo ----------
  const T3 = [[0, 0], [1, 0], [0, 1]];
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
  // ---------- joyas de 7 y rincones de 3 a partir de su monumento de una loseta ----------
  // El monumento conserva todo su detalle: se hace con su modelo de siempre (sin su loseta) y se agranda k veces
  // en medio de la huella; el piso es del terreno de adentro (inner), las orillas de afuera traen el suyo (own) y
  // se toman el de la vecina; lo que queda se llena con lo de cada terreno (casitas, árboles, surcos).
  let single = null;
  const singles = () => single ||= estadosModels({ ...ctx, tile: () => new THREE.Group() }); // solo estados aún sin migrar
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
    barrio(b, cells, busy, r, outer, { n: 3, inset: .64, ...C0.barrio });
    g.add(mesh(b)); g.add(core);
    if (core.userData.update) g.userData.update = t => core.userData.update(t);
    return g;
  }
  // gente regada en un círculo (plazas, atrios)
  const crowd = (b, r, x, z, rad, n, busy) => { for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * rad, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (busy.some(B => B.solid && Math.hypot(px - B.x, pz - B.z) < B.r)) continue; person(b, px, pz, i); } };
  // cómo es cada joya de 7 (k = cuánto crece su monumento; own = terreno de sus orillas; inner = su piso)
  const J7 = {
  };
  // rincones de 3: el monumento en medio del triángulo (donde se juntan las tres)
  const R3 = {
  };

  // piezas hechas a mano (30 nov): las recetas automáticas de abajo se saltan estas
  const KIT = { T, mesh, tile, floorBlend, barrio, strip, person, car, scaled, insideFoot, jacaranda, parkTree };
  const MANO = { ...cdmxPiezas(KIT), ...mexPiezas(KIT), ...morPiezas(KIT), ...puePiezas(KIT), ...tlaxPiezas(KIT), ...hgoPiezas(KIT), ...qroPiezas(KIT), ...gtoPiezas(KIT), ...michPiezas(KIT), ...groPiezas(KIT), ...oaxPiezas(KIT), ...verPiezas(KIT), ...yucPiezas(KIT), ...qrooPiezas(KIT), ...campPiezas(KIT), ...tabPiezas(KIT), ...chisPiezas(KIT), ...jalPiezas(KIT), ...agsPiezas(KIT), ...slpPiezas(KIT), ...zacPiezas(KIT), ...dgoPiezas(KIT), ...nayPiezas(KIT), ...colPiezas(KIT), ...sinPiezas(KIT), ...nlPiezas(KIT), ...tampsPiezas(KIT), ...coahPiezas(KIT) };
  // recetas automáticas de los demás estados: piso del terreno que más tiene la pieza y relleno según ese terreno
  {
    const THEME = { town: 'city', grass: 'park', forest: 'forest', water: 'lake', beach: 'beach', jungle: 'jungle', field: 'park', desert: 'desert' };
    let n = 0;
    for (const P of Object.values(PIEZAS_ESTADOS)) for (const [id, , model, , sides] of [...P.rincones, ...P.joyas]) {
      const joya = P.joyas.some(j => j[0] === id), cnt = {};
      if (MANO[id + (joya ? '7' : '3')]) { n++; continue; } // (n++: las semillas de las demás no cambian)
      sides.forEach(t => cnt[t] = (cnt[t] || 0) + 1);
      const d = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0], city = d === 'town', seed = 2000 + n++;
      (joya ? J7 : R3)[id + (joya ? '7' : '3')] = city
        ? { model, seed, k: joya ? 1.8 : 1.3, square: true, core: joya ? .7 : .62 }
        : { model, seed, k: joya ? 1.85 : 1.35, inner: d === 'desert' ? 'desert' : d, fill: THEME[d], plaza: false, core: joya ? .78 : .66 };
    }
  }
  // el Zócalo en su huella de 7 (flor)
  const M = {
    ...Object.fromEntries(Object.entries(J7).map(([id, C0]) => [id, { name: C0.model + ' · 7', cells: FLOWER7, make: nb => fromSingle(C0, FLOWER7, 0, 0, nb) }])),
    ...Object.fromEntries(Object.entries(R3).map(([id, C0]) => [id, { name: C0.model + ' · 3', cells: T3, make: nb => fromSingle(C0, T3, .5, .866, nb) }])),

    // los estados hechos a mano (cada uno en su archivo)
    ...MANO,
  };
  for (const m of Object.values(M)) { const f = m.make; m.make = nb => { realNb = nb?.real || null; try { return pastoPlano(f(nb)); } finally { realNb = null; } }; }
  return M;
}
