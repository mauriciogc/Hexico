// Presupuesto: como las losetas normales, 3,500 triángulos POR LOSETA de la huella (joya de 7 ≤ 24,500,
// rincón de 3 ≤ 10,500). Medido: Zócalo de 7 = ~16,300.
// Piezas grandes de todos los estados (cada estado en su archivo js/<clave>.js; aquí el registro y lo común): hechas a la medida de VARIAS losetas (no una loseta agrandada).
// Cada una trae su huella (cells, en coordenadas de hexágono q, r) y make() → grupo en coordenadas del mundo con
// (0, 0) en el centro de la primera celda. El piso va loseta por loseta, así que la orilla de afuera es de
// hexágonos normales y alrededor se siguen poniendo losetas.
import * as THREE from '../vendor/three.module.min.js';
import { Builder, hexToWorld } from './models.js';
import { parkTrees } from './bld-otros.js';
import { house, WALLS, bigLeaf, saguaro, palm } from './decor-mx.js';
import { PIEZAS_ESTADOS } from './estados-piezas.js';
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
import { chihPiezas } from './chih.js';
import { sonPiezas } from './son.js';
import { bcsPiezas } from './bcs.js';
import { bcPiezas } from './bc.js';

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
// los demás estados: sus ids de estados-piezas.js, hechos a mano en js/<clave>.js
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
  // ¿(x, z) cae dentro de la huella (con un margen)? y qué tan cerca está de su orilla de afuera
  const insideFoot = (cells, x, z, m = 0) => cells.some(([q, rr]) => { const c = hexToWorld(q, rr), dx = Math.abs(x - c.x), dz = Math.abs(z - c.z), S = Math.sqrt(3) / 2 - m; return dz <= S && Math.sqrt(3) * dx + dz <= Math.sqrt(3) * (1 - m); });
  // piezas hechas a mano: un archivo por estado
  const KIT = { T, mesh, tile, floorBlend, barrio, strip, person, car, scaled, insideFoot, jacaranda, parkTree };
  const MANO = { ...cdmxPiezas(KIT), ...mexPiezas(KIT), ...morPiezas(KIT), ...puePiezas(KIT), ...tlaxPiezas(KIT), ...hgoPiezas(KIT), ...qroPiezas(KIT), ...gtoPiezas(KIT), ...michPiezas(KIT), ...groPiezas(KIT), ...oaxPiezas(KIT), ...verPiezas(KIT), ...yucPiezas(KIT), ...qrooPiezas(KIT), ...campPiezas(KIT), ...tabPiezas(KIT), ...chisPiezas(KIT), ...jalPiezas(KIT), ...agsPiezas(KIT), ...slpPiezas(KIT), ...zacPiezas(KIT), ...dgoPiezas(KIT), ...nayPiezas(KIT), ...colPiezas(KIT), ...sinPiezas(KIT), ...nlPiezas(KIT), ...tampsPiezas(KIT), ...coahPiezas(KIT), ...chihPiezas(KIT), ...sonPiezas(KIT), ...bcsPiezas(KIT), ...bcPiezas(KIT) };
  const M = MANO;
  for (const m of Object.values(M)) { const f = m.make; m.make = nb => { realNb = nb?.real || null; try { return pastoPlano(f(nb)); } finally { realNb = null; } }; }
  return M;
}
