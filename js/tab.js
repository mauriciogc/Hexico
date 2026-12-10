// Un solo archivo por estado (4 dic): aquí están todas las joyas y rincones de Tabasco, hechos a mano (joyas de 7,
// rincones de 3; ids de estados-piezas.js con su huella: tab_laventa7, tab_cacao3…). El monumento manda, con espacio
// abierto y gente; orillas que no se notan (selva suelta en manchones, claros de borde ondulado, y las cuñas de la
// orilla siempre con el terreno de su tramo: lado()); ríos, pantanos y lagunas por cuñas. Herramientas comunes en
// mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { palm, palapa, foam, mangrove, monkey, ceiba, tule } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
const E2 = (x, y, z) => new THREE.Euler(x, y, z, 'YXZ'); // primero se inclina y luego se gira
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste (los tramos de engine.js)
const SIDE = (...t) => k => t[k];
const TP = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const SELVA = SIDE('jungle', 'grass', 'jungle', 'jungle', 'grass', 'jungle');
const PIEDRA = ['#d8ccb0', '#cdc0a2', '#c2b496', '#d2c6aa'];
const PATINA = '#a89e88', OSCURO = '#3a2e26';
const BASALTO = ['#6f6d66', '#7a776e', '#66645e', '#737068'];
const LADRILLO = ['#b86a48', '#c47a54', '#a85e40', '#be7250'], ESTUCO = '#e6dccb';
const CASAS = ['#f4efe4', '#f2c230', '#f08a6a', '#7fc4d4', '#f4b6c8', '#a6d8a0', '#f6dc98', '#e8945a'];
const RIO = ['#7fa890', '#6f9a84', '#8ab49a']; // el agua verde de los ríos de Tabasco
const COLOR = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#fbf6ec', '#9b59b6'];
const VERDES = ['#4f8a3e', '#5f9a48', '#477f3a', '#6aa452'];

export function tabPiezas(K) {
  const { T, mesh, floorBlend, person, strip, parkTree } = K;
  const { inF, hits, outerOf, grove, busyLine, humo, seg, bed, banca, iglesia, laurel, kiosko,
    T3, inT3, out3, fill3, gente, cunas, conMar, puntos, puntos3, sombrilla, YW, YB, selva, escalera,
    mancha, ondula, lado, mestiza, lancha, cayuco, garza, pelicano, cocodrilo } = manoKit(K);

  // ---------- reusables de Tabasco ----------
  const junto = (at, x, z, t, d) => [[d, 0], [-d, 0], [0, d], [0, -d]].some(([a, c]) => at(x + a, z + c) === t);
  const planta = (b, r, busy, palmas, yy) => (x, z) => {
    const y = typeof yy === 'function' ? yy(x, z) : yy;
    if (r() < palmas) palm(b, x, y, z, 1.2 + r() * .3, r, false); else selva(b, r, x, z, y);
    busy.push({ x, z, r: .1 });
  };
  // selva suelta: en manchones y más rala junto al contorno, para que no se dibuje la huella
  const orilla = (b, r, busy, test, { keep = .6, palmas = 0, y = T, m = .05, step = .25 } = {}) => grove(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: planta(b, r, busy, palmas, y) });
  const orilla3 = (b, r, busy, test, { keep = .6, palmas = 0, y = T, m = .06, step = .25 } = {}) => fill3(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inT3(x, z, .35) ? 1 : .5), plant: planta(b, r, busy, palmas, y) });
  // el agua de río en manchones
  const rio = (b, r, at, pts, t = 'water', n = .45) => { for (const [x, z] of pts) if (at(x, z) === t && r() < n) b.shape('cyl6', V(x, YW + .003, z), V(.18 + r() * .06, .003, .13), C(RIO[Math.floor(r() * 3)])); };
  // cabeza colosal olmeca de basalto: casco con su banda, ojos de párpado grueso, nariz ancha, labios gruesos y
  // orejeras; mira hacia rot
  const cabeza = (b, x, z, s, rot, y = T) => {
    const R = E(0, rot, 0), sn = Math.sin(rot), c = Math.cos(rot), P = (u, v) => [x + c * u + sn * v, z - sn * u + c * v];
    const box = (u, yy, v, sx, sy, sz, col) => { const [px, pz] = P(u, v); b.shape('box', V(px, y + yy * s, pz), V(sx * s, sy * s, sz * s), C(col), { rot: R }); };
    b.shape('box', V(x, y - .02, z), V(.5 * s, .06 * s, .46 * s), C(BASALTO[2]), { rot: R });
    b.shape('ico2', V(x, y + .2 * s, z), V(.24 * s, .23 * s, .21 * s), C(BASALTO[0]), { rot: R });
    b.shape('ico2', V(x, y + .3 * s, z - .01 * s), V(.255 * s, .15 * s, .22 * s), C(BASALTO[1]), { rot: R }); // el casco
    const [hx, hz] = P(0, 0); b.shape('cyl12', V(hx, y + .27 * s, hz), V(.245 * s, .04 * s, .212 * s), C(BASALTO[3]));
    box(0, .31, .2, .2, .03, .02, BASALTO[2]); // adorno del casco
    for (const sd of [-1, 1]) { box(sd * .08, .22, .19, .075, .022, .03, BASALTO[3]); box(sd * .08, .21, .2, .05, .01, .015, '#3e3c38'); } // párpados
    box(0, .13, .21, .12, .07, .05, BASALTO[1]); // nariz
    box(0, .065, .2, .15, .04, .04, BASALTO[3]); box(0, .085, .21, .14, .006, .02, '#3e3c38'); // labios
    for (const sd of [-1, 1]) { const [ex, ez] = P(sd * .23, .0); b.shape('cyl12', V(ex, y + .16 * s, ez), V(.04 * s, .02 * s, .06 * s), C(BASALTO[2]), { rot: E2(0, rot, Math.PI / 2) }); }
  };
  // árbol de cacao: tronco bajo con las mazorcas pegadas, amarillas, rojas y moradas, bajo la sombra
  const cacao = (b, r, x, z, s = 1) => {
    const o = b.role; b.role = 2.3;
    b.shape('trunk', V(x, T, z), V(.016 * s, .14 * s, .016 * s), C('#6a5040'));
    b.shape('oct1', V(x, T + .17 * s, z), V(.09 * s, .065 * s, .09 * s), C(VERDES[Math.floor(r() * 4)]), { sway: .4 });
    b.role = o;
    for (let k = 0; k < 4; k++) { const a = k * 1.6 + r(); b.shape('oct1', V(x + Math.cos(a) * .02 * s, T + (.04 + k * .025) * s, z + Math.sin(a) * .02 * s), V(.01 * s, .018 * s, .01 * s), C(['#e8b020', '#c8432e', '#8a3a5a', '#d88a20'][k])); }
  };
  // casa de pueblo de la sierra: muro blanco con zoclo rojo, puerta, ventana y techo de teja a dos aguas
  const casaRoja = (b, x, z, rot, w = .22, h = .14, y = T) => {
    const R = E(0, rot, 0), s = Math.sin(rot), c = Math.cos(rot), d = .18;
    b.shape('box', V(x, y, z), V(w, h, d), C('#f6f2e8'), { rot: R });
    b.shape('box', V(x, y, z), V(w + .004, .035, d + .004), C('#b8322a'), { rot: R });
    b.gable(x, y + h, z, w + .04, d + .05, .08, C('#c0553a'), rot);
    b.shape('box', V(x + s * (d / 2 + .002), y, z + c * (d / 2 + .002)), V(.04, .08, .004), C('#5a3a2a'), { rot: R });
    b.shape('box', V(x + s * (d / 2 + .002) + c * w * .28, y + .06, z + c * (d / 2 + .002) - s * w * .28), V(.035, .035, .004), C('#3e5a6a'), { rot: R });
  };

  // ===================== Parque-Museo La Venta =====================
  // La cabeza colosal manda: la cabeza olmeca grande al centro del claro, de basalto oscuro, con su casco, sus
  // párpados gruesos, la nariz ancha y los labios; dos cabezas más en sus claritos por el sendero, el Altar 4 con el
  // gobernante saliendo del nicho, y al fondo la pirámide de tierra acanalada; la selva suelta con monos araña y
  // coatíes, el sendero de piedras y los visitantes.
  function laventa7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9900);
    const claro = ondula(1.25, .25, 3, .4), dentro = (x, z) => Math.hypot(x, z - .1) < claro(x, z - .1);
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA, (x, z) => dentro(x, z) ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 9900, W.piso);
    const busy = [];
    // la cabeza grande al centro, en su plataformita de grava
    b.shape('cyl12', V(-.05, T - .002, -.1), V(.62, .012, .55), C('#cdbf9f'));
    cabeza(b, -.05, -.15, 2.3, 0); busy.push({ x: -.05, z: -.15, r: .7 });
    for (let k = 0; k < 6; k++) person(b, -.4 + k * .14, .55 + (k % 2) * .06, k);
    // las otras dos cabezas en sus claros, mirando al sendero
    cabeza(b, 1.25, .75, 1.4, -.7); busy.push({ x: 1.25, z: .75, r: .45 });
    cabeza(b, -1.35, .7, 1.3, .6); busy.push({ x: -1.35, z: .7, r: .42 });
    // el Altar 4: el bloque con su cornisa y el gobernante sentado saliendo del nicho
    const AX = 1.0, AZ = -1.05;
    b.shape('box', V(AX, T, AZ), V(.62, .3, .36), C(BASALTO[1])); b.shape('box', V(AX, T + .3, AZ), V(.72, .07, .44), C(BASALTO[0]));
    b.shape('box', V(AX, T + .02, AZ + .181), V(.22, .2, .006), C('#2e2c28'));
    b.shape('box', V(AX, T + .02, AZ + .17), V(.1, .06, .08), C(BASALTO[3])); b.shape('box', V(AX, T + .08, AZ + .17), V(.08, .08, .06), C(BASALTO[3])); b.shape('oct1', V(AX, T + .19, AZ + .18), V(.035, .04, .035), C(BASALTO[3]));
    for (const sd of [-1, 1]) b.shape('box', V(AX + sd * .2, T + .1, AZ + .182), V(.08, .12, .006), C(BASALTO[2]));
    busy.push({ x: AX, z: AZ, r: .45 });
    // la pirámide de tierra acanalada al fondo, cubierta de pasto
    const PX = -1.0, PZ = -1.35;
    b.shape('cone8', V(PX, T, PZ), V(.7, .75, .62), C('#7f9a4c'));
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + .2; b.shape('cone4', V(PX + Math.cos(a) * .42, T, PZ + Math.sin(a) * .37), V(.16, .4, .1), C('#86a252'), { rot: E(0, -a + Math.PI / 2, 0) }); }
    busy.push({ x: PX, z: PZ, r: .72 });
    // el sendero de piedras que une las cabezas
    const S = [[.2, 2.2], [.15, 1.5], [-.1, .9], [-.8, .95], [-1.3, 1.15], [.6, 1.0], [1.05, 1.15]];
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6]]) { const [ax, az] = S[i], [bx2, bz] = S[j]; strip(b, ax, az, bx2, bz, .14, '#c8b898', T + .003); busyLine(busy, ax, az, bx2, bz, .1); }
    gente(b, r, 12, () => { const [ax, az] = S[Math.floor(r() * 6)], x = ax + (r() - .5) * .3, z = az + (r() - .5) * .2; return hits(busy, x, z, .01) || !inF(x, z, .2) ? null : [x, z]; });
    // coatíes en el pasto
    for (let i = 0; i < 4; i++) { const x = -.6 + r() * 1.6, z = .2 + r() * .6; if (hits(busy, x, z, .03)) continue; b.shape('box', V(x, T, z), V(.05, .025, .02), C('#8a6a48'), { rot: E(0, r() * 3, 0) }); b.shape('cone4', V(x + .03, T + .02, z), V(.006, .04, .006), C('#6a5040'), { rot: E(0, 0, -.8) }); }
    // árboles sueltos dentro del claro y la selva alrededor con monos
    for (const [x, z] of [[.55, -.55], [-.75, -.4], [.4, .45], [-.55, .4]]) if (!hits(busy, x, z, .05)) { ceiba(b, x, T, z, .9, r); busy.push({ x, z, r: .15 }); }
    const copas = [];
    orilla(b, r, busy, (x, z) => !dentro(x, z) || r() < .08, { keep: .8 });
    grove(b, r, busy, { step: .5, keep: .5, m: .3, test: (x, z) => !dentro(x, z), plant: (x, z) => copas.push([x, z]) });
    for (const [x, z] of copas.slice(0, 5)) monkey(b, x, T + .28, z, r);
    g.add(mesh(b));
    return g;
  }

  // ===================== Pantanos de Centla =====================
  // La torre manda: la torre de observación alta de madera y acero, con sus escaleras en zigzag y el mirador con
  // techo, parada en la lengua de manglar que cruza el pantano; la pasarela de tablas entre los mangles; a los dos
  // lados los canales de agua verde con cayucos de pescadores, lirio flotando, cocodrilos asoleándose, garzas y un
  // manatí asomando.
  function centla7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9910);
    const OWN = SIDE('water', 'water', 'jungle', 'water', 'water', 'jungle');
    const tierra = (x, z) => Math.abs(.5 * x + .866 * z) < .5 + .15 * Math.sin(x * 2.2);
    const W = cunas(FLOWER7, lado(FLOWER7, OWN, (x, z) => tierra(x, z) ? 'jungle' : 'water')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => OWN(k)), 9910, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    rio(b, r, at, puntos(.28, r));
    // la torre de observación
    const TX = .1, TZ = -.1, TH = 1.25, L = .2;
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(b, V(TX + u * L, T, TZ + v * L), V(TX + u * L * .6, T + TH, TZ + v * L * .6), .016, '#7a5a3a');
    for (let k = 1; k < 6; k++) { const f = k / 6, w = L * (1 - f * .4), y = T + f * TH; for (const [a, c0, d0, e] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) bar(b, V(TX + a * w, y, TZ + c0 * w), V(TX + d0 * w, y, TZ + e * w), .007, '#6a4a30'); b.shape('box', V(TX, y - .005, TZ), V(w * 1.5, .01, w * 1.5), C('#a07a50')); }
    for (let k = 0; k < 6; k++) { const y0 = T + k * TH / 6, sd = k % 2 ? 1 : -1; bar(b, V(TX - L * .5 * sd, y0, TZ + L * .9), V(TX + L * .5 * sd, y0 + TH / 6, TZ + L * .9), .012, '#a07a50'); }
    b.shape('box', V(TX, T + TH, TZ), V(.32, .02, .32), C('#a07a50')); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(TX + u * .14, T + TH, TZ + v * .14), V(.012, .12, .012), C('#6a4a30'));
    b.shape('cone4', V(TX, T + TH + .12, TZ), V(.42, .12, .42), C('#b89858'));
    for (let k = 0; k < 4; k++) person(b, TX - .08 + (k % 2) * .16, TZ - .08 + Math.floor(k / 2) * .16, k, TH + .02);
    busy.push({ x: TX, z: TZ, r: .3 });
    // la pasarela de tablas por la lengua de tierra
    const PS = [[-1.9, 1.15], [-1.0, .62], [-.3, .2], [TX, TZ + .25], [.8, -.42], [1.7, -.95]];
    for (let i = 0; i < PS.length - 1; i++) { const [ax, az] = PS[i], [bx2, bz] = PS[i + 1]; if (!inF(ax, az, .1) || !inF(bx2, bz, .1)) continue; strip(b, ax, az, bx2, bz, .12, '#b08a5e', T + .04, .015); busyLine(busy, ax, az, bx2, bz, .1); }
    gente(b, r, 10, () => { const i = Math.floor(r() * (PS.length - 1)), f = r(), x = PS[i][0] + (PS[i + 1][0] - PS[i][0]) * f, z = PS[i][1] + (PS[i + 1][1] - PS[i][1]) * f; return inF(x, z, .15) ? [x, z, .055] : null; });
    // el agua: cayucos, lirio, cocodrilos, garzas y el manatí
    for (const [x, z, a, n] of [[1.0, 1.1, 2.4, 2], [-.9, -.9, .8, 1], [.2, 1.9, 1.6, 2], [-1.6, -.2, 2.0, 1]]) if (agua(x, z) && inF(x, z, .15)) cayuco(b, x, YW + .01, z, a, n);
    for (const [x, z] of puntos(.16, r)) { if (!agua(x, z) || hits(busy, x, z)) continue; const t = r();
      if (t < .06) for (let k = 0; k < 4; k++) b.shape('oct1', V(x + (r() - .5) * .1, YW + .006, z + (r() - .5) * .1), V(.025, .008, .025), C(k ? '#4f8a3e' : '#b48ad8'));
      else if (t < .1 && junto(at, x, z, 'jungle', .2)) garza(b, x, YW, z, r() * 6); }
    for (const [x, z, a] of [[.7, .5, 1.0], [-.6, -.15, 4.0], [1.3, -.25, .3]]) if (agua(x, z) && junto(at, x, z, 'jungle', .25)) cocodrilo(b, x, YW + .005, z, a, 1.3);
    { const x = -.5, z = 1.6; if (agua(x, z)) { b.shape('ico1', V(x, YW - .01, z), V(.07, .03, .14), C('#7a8086'), { rot: E(0, .6, 0) }); foam(b, x + .06, YW + .004, z + .1, .08, .6); } }
    // el manglar en la lengua de tierra
    for (const [x, z] of puntos(.16, r)) { if (agua(x, z) || hits(busy, x, z) || r() > mancha(x, z) * .8) continue; if (junto(at, x, z, 'water', .2)) mangrove(b, x, T - .02, z, 1.3, r); else selva(b, r, x, z); busy.push({ x, z, r: .09 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Comalcalco =====================
  // El Templo I manda: la pirámide de ladrillo cocido, roja y alta, con sus cuerpos, su escalinata y restos de
  // estuco blanco, la única ciudad maya hecha de ladrillo; atrás, la Gran Acrópolis con sus muros de ladrillo de los
  // palacios, columnas y cuartos, y el techito de palma que cuida un mascarón; la plaza de pasto con visitantes; el
  // cacao bajo la sombra y la selva sueltos en la orilla.
  function comalcalco7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9920);
    const claro = ondula(1.6, .22, 3, 1.3), dentro = (x, z) => Math.hypot(x, z) < claro(x, z);
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA, (x, z) => dentro(x, z) ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 9920, W.piso);
    const busy = [];
    // el Templo I: cuerpos de ladrillo con estuco a parches
    const PX = -.55, PZ = .1; let w = 1.05, d = .95, y = T;
    for (let i = 0; i < 6; i++) {
      b.shape('frustum4', V(PX, y, PZ), V(w, .14, d), C(LADRILLO[i % 4]));
      for (let k = 0; k < 3; k++) if (r() < .6) { const u = (r() - .5) * w * .7; b.shape('box', V(PX + u, y + .03, PZ + d * .39), V(.1 + r() * .08, .06, .01), C(ESTUCO)); }
      y += .14; w *= .8; d *= .8;
    }
    b.shape('box', V(PX, y, PZ), V(.3, .1, .22), C(LADRILLO[1])); b.shape('box', V(PX, y + .1, PZ), V(.32, .02, .24), C(LADRILLO[2]));
    b.shape('box', V(PX, y, PZ + .112), V(.07, .07, .006), C(OSCURO));
    escalera(b, PX, PZ, 0, .32, T, y, .7, .12, 24, '#c88a64', LADRILLO[2]);
    for (let i = 0; i < 3; i++) person(b, PX + (i % 2 ? .06 : -.06), PZ + .6 - i * .15, i, (i + 1) * (y - T) / 4.2);
    person(b, PX - .1, PZ, 4, y - T + .12); person(b, PX + .1, PZ - .05, 5, y - T + .12);
    busy.push({ x: PX, z: PZ, r: .7 }, { x: PX, z: PZ + .7, r: .2 });
    // la Gran Acrópolis: la plataforma alta con los muros de ladrillo de los palacios
    const AX = .85, AZ = -.75, AH = .22, Y = T + AH;
    b.shape('box', V(AX, T, AZ), V(1.3, AH, 1.0), C(LADRILLO[2])); b.shape('box', V(AX, Y - .01, AZ), V(1.32, .02, 1.02), C(LADRILLO[0]));
    escalera(b, AX - .2, AZ, 0, .4, T, Y, .75, .48, 6, '#c88a64', LADRILLO[3]);
    const muro = (x0, z0, x1, z1, h) => seg(b, x0, z0, x1, z1, .05, h, LADRILLO[Math.floor(r() * 4)], Y);
    muro(AX - .5, AZ - .35, AX + .5, AZ - .35, .18); muro(AX - .5, AZ - .05, AX + .2, AZ - .05, .14); muro(AX + .5, AZ - .35, AX + .5, AZ + .2, .16); muro(AX - .5, AZ - .35, AX - .5, AZ - .05, .12);
    for (let k = 0; k < 4; k++) b.shape('box', V(AX - .35 + k * .18, Y, AZ + .2), V(.06, .16 - (k % 2) * .05, .06), C(LADRILLO[k % 4]));
    // el techito de palma que cuida un mascarón de estuco
    const MX = AX + .3, MZ = AZ + .05;
    for (const [dx, dz] of [[-.1, -.08], [.1, -.08], [-.1, .08], [.1, .08]]) b.shape('cyl6', V(MX + dx, Y, MZ + dz), V(.008, .18, .008), C('#7a5a3a'));
    b.shape('cone4', V(MX, Y + .18, MZ), V(.3, .08, .24), C('#c8a458')); b.shape('box', V(MX, Y, MZ - .05), V(.14, .1, .04), C(ESTUCO)); b.shape('box', V(MX, Y + .04, MZ - .028), V(.04, .03, .004), C(OSCURO));
    person(b, AX - .2, AZ + .1, 2, AH); person(b, AX - .05, AZ - .2, 0, AH);
    busy.push({ x: AX, z: AZ, r: .75 }, { x: AX - .2, z: AZ + .6, r: .25 });
    // otro montículo chico al oriente y la plaza
    b.shape('frustum4', V(1.05, T, .75), V(.4, .12, .4), C(LADRILLO[0])); b.shape('frustum4', V(1.05, T + .12, .75), V(.3, .1, .3), C(LADRILLO[3])); busy.push({ x: 1.05, z: .75, r: .28 });
    gente(b, r, 16, () => { const x = -1.3 + r() * 2.6, z = .2 + r() * 1.5; return hits(busy, x, z, .02) || !dentro(x, z) ? null : [x, z]; });
    for (const [x, z] of [[.25, .65], [-1.25, -.5], [.25, -.1]]) if (!hits(busy, x, z, .05)) { ceiba(b, x, T, z, .8, r); busy.push({ x, z, r: .14 }); }
    // el cacao y la selva en la orilla
    grove(b, r, busy, { step: .22, keep: .5, m: .08, test: (x, z) => !dentro(x, z) && r() < mancha(x, z), plant: (x, z) => { cacao(b, r, x, z, 1.1); busy.push({ x, z, r: .08 }); } });
    orilla(b, r, busy, (x, z) => !dentro(x, z), { keep: .55, palmas: .1 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Catedral del Señor de Tabasco =====================
  // Las agujas mandan: las dos torres blancas altísimas y delgadas, como agujas, con su cruz en la punta, y en medio
  // la fachada moderna con su gran vitral azul en punta y la nave de techo a dos aguas detrás; enfrente el atrio
  // ancho con jardineras, palmas reales en fila, bancas y la gente; casas sueltas lejos, en la orilla.
  function catedral7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9930);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 9930, W.piso);
    const busy = [], BL = '#f6f4ee', GR = '#dedad0';
    // la nave
    const NX = 0, NZ = -1.0;
    b.shape('box', V(NX, T, NZ), V(.8, .42, 1.15), C(BL)); b.gable(NX, T + .42, NZ, .86, 1.18, .3, C(GR));
    for (let k = 0; k < 5; k++) for (const sd of [-1, 1]) b.shape('box', V(NX + sd * .402, T + .1, NZ - .45 + k * .22), V(.004, .26, .05), C('#7fa8c8'));
    // la fachada con su vitral en punta
    const FZ = NZ + .58;
    b.shape('box', V(NX, T, FZ), V(.62, .55, .06), C(BL)); b.shape('cone4', V(NX, T + .55, FZ), V(.44, .32, .045), C(BL));
    b.shape('box', V(NX, T + .16, FZ + .032), V(.16, .5, .006), C('#5f8fc0')); b.shape('cone4', V(NX, T + .66, FZ + .03), V(.12, .14, .004), C('#5f8fc0'));
    b.shape('box', V(NX, T, FZ + .034), V(.14, .14, .006), C('#5a4a3a'));
    b.shape('box', V(NX, T + .9, FZ), V(.012, .1, .012), C('#d8c890')); b.shape('box', V(NX, T + .96, FZ), V(.05, .012, .012), C('#d8c890'));
    // las dos agujas
    for (const sd of [-1, 1]) {
      const x = NX + sd * .42, z = FZ - .05;
      b.shape('box', V(x, T, z), V(.2, .5, .2), C(BL)); b.shape('box', V(x, T + .5, z), V(.22, .02, .22), C(GR));
      b.shape('frustum4', V(x, T + .52, z), V(.18, .4, .18), C(BL));
      b.shape('cone4', V(x, T + .92, z), V(.14, 1.25, .14), C(BL));
      for (let k = 0; k < 4; k++) b.shape('box', V(x, T + .62 + k * .1, z + .072), V(.03, .06, .006), C('#9ab8d0'));
      b.shape('box', V(x, T + 2.15, z), V(.01, .1, .01), C('#d8c890')); b.shape('box', V(x, T + 2.21, z), V(.045, .01, .01), C('#d8c890'));
    }
    busy.push({ x: NX, z: NZ, r: .75 }, { x: NX, z: FZ, r: .5 });
    // el atrio: escalinata, plancha, jardineras, palmas reales, bancas y gente
    escalera(b, NX, FZ, 0, .9, T - .03, T, .35, .06, 3, '#e8e4da', '#dcd8cc');
    b.shape('box', V(NX, T - .002, FZ + 1.1), V(1.9, .012, 1.4), C('#e6e0d2'));
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const x = sd * .75, z = FZ + .6 + k * .45; bed(b, x, z, .26, .2); palm(b, x, T, z, 1.6, r, false); busy.push({ x, z, r: .17 }); }
    for (const [x, z] of [[-.3, FZ + .9], [.3, FZ + .9], [-.3, FZ + 1.5], [.3, FZ + 1.5]]) banca(b, x, z, 0);
    gente(b, r, 30, () => { const x = -1.1 + r() * 2.2, z = FZ + .35 + r() * 1.6; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    // lejos: casas y árboles sueltos
    grove(b, r, busy, { step: .34, keep: .35, m: .1, test: (x, z) => (Math.abs(x) > 1.25 || z < -1.65) && r() < mancha(x, z), plant: (x, z) => {
      if (r() < .3) { const col = CASAS[Math.floor(r() * 8)], a = Math.atan2(-x, -z); b.shape('box', V(x, T, z), V(.2, .14, .18), C(col), { rot: E(0, a, 0) }); b.shape('box', V(x, T + .14, z), V(.21, .012, .19), C('#f8f3e6'), { rot: E(0, a, 0) }); }
      else if (r() < .5) palm(b, x, T, z, 1.3, r); else parkTree(b, x, z, 1, r);
      busy.push({ x, z, r: .13 });
    } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Torre del Caballero =====================
  // La torre manda: el mirador blanco y alto en la orilla del Grijalva, con su cuerpo que se adelgaza, la escalera
  // en espiral y la caseta de vidrio arriba; de ella sale el puente peatonal colgado de sus tirantes que cruza el río;
  // abajo el malecón con palmas, faroles y la gente; en el río verde las lanchas; la ciudad suelta atrás y la selva
  // al noreste.
  function torre7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9940);
    const OWN = SIDE('water', 'water', 'water', 'town', 'town', 'jungle');
    const orZ = x => .2 + Math.sin(x * 1.1) * .15;
    const W = cunas(FLOWER7, lado(FLOWER7, OWN, (x, z) => z > orZ(x) ? 'water' : x > 1.2 && z < -.5 ? 'jungle' : 'town')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => OWN(k)), 9940, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    rio(b, r, at, puntos(.28, r));
    // el malecón con barandal, palmas y faroles
    for (let x = -2.4; x < 2.4; x += .1) { const z = orZ(x) - .08; if (!inF(x, z, .05)) continue; b.shape('box', V(x, T - .001, z), V(.12, .012, .16), C('#e2d8c4')); b.shape('box', V(x, T, orZ(x) - .005), V(.1, .04, .012), C('#fbf8ee')); }
    for (let x = -2.1; x < 2.2; x += .42) { const z = orZ(x) - .25; if (!inF(x, z, .1) || at(x, z) !== 'town') continue; palm(b, x, T, z, 1.3, r, false); const fx = x + .21, fz = orZ(fx) - .12; if (inF(fx, fz, .1)) { b.shape('cyl6', V(fx, T, fz), V(.006, .16, .006), C('#2a2e36')); b.shape('oct1', V(fx, T + .17, fz), V(.012, .014, .012), C('#fff1b8')); } }
    busyLine(busy, -2.4, orZ(0) - .15, 2.4, orZ(0) - .15, .2);
    // la torre
    const TX = -.45, TZ = orZ(-.45) - .1, TH = 1.45;
    b.shape('cyl12', V(TX, T, TZ), V(.2, .06, .2), C('#e8e4da'));
    b.shape('tower8', V(TX, T + .06, TZ), V(.12, TH, .12), C('#f8f6f0'));
    for (let k = 0; k < 14; k++) { const a = k * .9, y = T + .1 + k * (TH - .2) / 14; b.shape('box', V(TX + Math.cos(a) * .12, y, TZ + Math.sin(a) * .12), V(.06, .012, .03), C('#c8c4bc'), { rot: E(0, -a, 0) }); }
    b.shape('cyl12', V(TX, T + TH, TZ), V(.18, .02, .18), C('#e8e4da')); b.shape('cyl12', V(TX, T + TH + .02, TZ), V(.15, .1, .15), C('#9ac4dc')); b.shape('cone8', V(TX, T + TH + .12, TZ), V(.19, .07, .19), C('#e8e4da'));
    b.shape('box', V(TX, T + TH + .19, TZ), V(.008, .2, .008), C('#c8c4bc'));
    for (let k = 0; k < 3; k++) person(b, TX - .06 + k * .06, TZ + .1, k, TH + .02);
    busy.push({ x: TX, z: TZ, r: .25 });
    // el puente peatonal que sale de la torre y cruza el río, colgado de sus tirantes
    const B0 = [TX + .1, TZ + .15], B1 = [.7, 2.35], L = Math.hypot(B1[0] - B0[0], B1[1] - B0[1]), ux = (B1[0] - B0[0]) / L, uz = (B1[1] - B0[1]) / L, rot = -Math.atan2(uz, ux), DY = T + .14;
    for (let t = 0; t < L; t += .1) { const x = B0[0] + ux * (t + .05), z = B0[1] + uz * (t + .05); if (!inF(x, z, .02)) continue; b.shape('box', V(x, DY - .02, z), V(.11, .02, .14), C('#e8e4da'), { rot: E(0, rot, 0) }); for (const sd of [-1, 1]) b.shape('box', V(x - uz * sd * .065, DY, z + ux * sd * .065), V(.11, .04, .008), C('#fbfaf6'), { rot: E(0, rot, 0) }); }
    for (let t = .2; t < L; t += .22) { const x = B0[0] + ux * t, z = B0[1] + uz * t; if (!inF(x, z, .05)) continue; for (const sd of [-1, 1]) bar(b, V(TX, T + TH * .8, TZ), V(x - uz * sd * .065, DY + .04, z + ux * sd * .065), .0025, '#bcb8b0'); }
    for (let t = .5; t < L; t += .6) { const x = B0[0] + ux * t, z = B0[1] + uz * t; if (inF(x, z, .05)) b.shape('cyl12', V(x, YW - .03, z), V(.03, DY - YW, .03), C('#d8d4cc')); }
    for (let i = 0; i < 6; i++) { const t = .3 + i * .3, x = B0[0] + ux * t, z = B0[1] + uz * t; if (inF(x, z, .1)) person(b, x + (i % 2 ? .03 : -.03), z, i, DY - T); }
    busyLine(busy, ...B0, ...B1, .12);
    // las lanchas en el río
    for (const [x, z, a, n] of [[-1.3, 1.1, 1.4, 2], [1.4, .9, 1.7, 1], [-.3, 1.9, 1.5, 0], [1.6, 1.6, 1.2, 2]]) if (agua(x, z) && inF(x, z, .14) && !hits(busy, x, z)) lancha(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 7)], n);
    // la gente del malecón y la ciudad suelta atrás
    gente(b, r, 24, () => { const x = -2.1 + r() * 4.2, z = orZ(x) - .05 - r() * .35; return hits(busy, x, z, -.05) || !inF(x, z, .15) || at(x, z) !== 'town' ? null : [x, z]; });
    grove(b, r, busy, { step: .32, keep: .5, m: .08, test: (x, z) => at(x, z) === 'town' && z < orZ(x) - .5 && r() < mancha(x, z) + .2, plant: (x, z) => {
      const t = r(), a = Math.atan2(-x, -z);
      if (t < .25 && z < -.9) { const h = .35 + r() * .35; b.shape('box', V(x, T, z), V(.2, h, .18), C(['#e8e4da', '#cfd8dc', '#f2ead8'][Math.floor(r() * 3)]), { rot: E(0, a, 0) }); for (let y = .06; y < h - .03; y += .06) b.shape('box', V(x + Math.sin(a) * .091, T + y, z + Math.cos(a) * .091), V(.16, .02, .004), C('#8fb3c9'), { rot: E(0, a, 0) }); }
      else if (t < .5) { b.shape('box', V(x, T, z), V(.2, .13, .17), C(CASAS[Math.floor(r() * 8)]), { rot: E(0, a, 0) }); b.shape('box', V(x, T + .13, z), V(.21, .012, .18), C('#f8f3e6'), { rot: E(0, a, 0) }); }
      else if (t < .75) palm(b, x, T, z, 1.3, r); else parkTree(b, x, z, 1, r);
      busy.push({ x, z, r: .13 });
    } });
    orilla(b, r, busy, (x, z) => at(x, z) === 'jungle', { keep: .7 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Yumká =====================
  // La sabana manda: el llano abierto con los elefantes, las jirafas comiendo de las acacias y las cebras, cruzado
  // por el camino de tierra donde va el trenecito lleno de visitantes; al norte la laguna con su islita de monos y la
  // lancha del paseo; al sur la selva con su sendero.
  function yumka7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9950);
    const OWN = SIDE('grass', 'jungle', 'grass', 'water', 'water', 'grass');
    const laguna = ondula(1.0, .15, 3, .8), enLaguna = (x, z) => Math.hypot(x + .7, z + 1.15) < laguna(x + .7, z + 1.15);
    const W = cunas(FLOWER7, lado(FLOWER7, OWN, (x, z) => enLaguna(x, z) ? 'water' : z > 1.2 + Math.sin(x * 2) * .2 ? 'jungle' : 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => OWN(k)), 9950, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    rio(b, r, at, puntos(.28, r));
    // pasto alto de sabana en matas doradas
    for (const [x, z] of puntos(.2, r)) if (at(x, z) === 'grass' && r() < .35) for (let j = 0; j < 3; j++) b.shape('cone4', V(x + (j - 1) * .015, T, z + (j % 2) * .01), V(.012, .05 + r() * .02, .012), C('#c8b460'), { rot: E((j - 1) * .4, 0, (j - 1) * .35), sway: .6 });
    // el camino de tierra con el trenecito
    const RU = [[-2.0, .35], [-1.0, .6], [0, .45], [.9, .7], [1.9, .35]];
    for (let i = 0; i < RU.length - 1; i++) { const [ax, az] = RU[i], [bx2, bz] = RU[i + 1]; if (inF(ax, az, .05) && inF(bx2, bz, .05)) strip(b, ax, az, bx2, bz, .16, '#c8a878', T + .003); busyLine(busy, ax, az, bx2, bz, .12); }
    const tren = (x, z, a) => {
      const R = E(0, a, 0), s = Math.sin(a), c = Math.cos(a);
      b.shape('box', V(x, T + .02, z), V(.08, .07, .1), C('#2f7a4a'), { rot: R }); b.shape('box', V(x, T + .09, z), V(.09, .01, .11), C('#f2c230'), { rot: R });
      for (let k = 1; k <= 3; k++) { const px = x - s * k * .15, pz = z - c * k * .15; b.shape('box', V(px, T + .02, pz), V(.09, .03, .13), C('#f2c230'), { rot: R }); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(px + c * u * .04 + s * v * .055, T + .05, pz - s * u * .04 + c * v * .055), V(.006, .07, .006), C('#5a5a5a')); b.shape('box', V(px, T + .12, pz), V(.1, .008, .14), C('#2f7a4a'), { rot: R }); for (let j = 0; j < 3; j++) person(b, px + c * (j - 1) * .025, pz - s * (j - 1) * .025, j + k, .03); }
      for (let k = 0; k < 8; k++) { const px = x - s * (k * .065 - .02), pz = z - c * (k * .065 - .02); for (const sd of [-1, 1]) b.shape('cyl12', V(px + c * sd * .05, T + .016, pz - s * sd * .05), V(.016, .004, .016), C('#2a2a2a'), { rot: E2(0, a, Math.PI / 2) }); }
    };
    tren(.35, .55, Math.atan2(.9, -.25) + .1);
    // los elefantes
    const elefante = (x, z, a, s = 1) => {
      const R = E(0, a, 0), sn = Math.sin(a), c = Math.cos(a), G = '#8a8680';
      for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(x + c * u * .04 * s + sn * v * .06 * s, T, z - sn * u * .04 * s + c * v * .06 * s), V(.022 * s, .08 * s, .022 * s), C(G));
      b.shape('ico1', V(x, T + .13 * s, z), V(.08 * s, .07 * s, .12 * s), C(G), { rot: R });
      b.shape('ico1', V(x + sn * .13 * s, T + .16 * s, z + c * .13 * s), V(.05 * s, .055 * s, .05 * s), C(G));
      for (const sd of [-1, 1]) b.shape('box', V(x + sn * .12 * s + c * sd * .05 * s, T + .15 * s, z + c * .12 * s - sn * sd * .05 * s), V(.06 * s, .07 * s, .008), C('#7a7670'), { rot: E(0, a + sd * .6, 0) });
      bar(b, V(x + sn * .17 * s, T + .14 * s, z + c * .17 * s), V(x + sn * .2 * s, T + .03 * s, z + c * .2 * s), .012 * s, G, .007 * s);
      busy.push({ x, z, r: .16 * s });
    };
    elefante(-.35, -.05, 1.2, 1.3); elefante(.05, -.2, 2.0, 1.1); elefante(-.15, .15, .8, .7);
    // las jirafas comiendo de las acacias
    const jirafa = (x, z, a) => {
      const sn = Math.sin(a), c = Math.cos(a), Y = '#e0b060';
      for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(x + c * u * .02 + sn * v * .035, T, z - sn * u * .02 + c * v * .035), V(.01, .13, .01), C(Y));
      b.shape('ico1', V(x, T + .15, z), V(.035, .03, .06), C(Y), { rot: E(0, a, 0) });
      bar(b, V(x + sn * .04, T + .16, z + c * .04), V(x + sn * .08, T + .36, z + c * .08), .012, Y, .008);
      b.shape('box', V(x + sn * .1, T + .37, z + c * .1), V(.018, .018, .05), C(Y), { rot: E(0, a, 0) });
      for (let k = 0; k < 6; k++) b.shape('box', V(x + sn * (-.02 + k * .018), T + .15 + k * .035, z + c * (-.02 + k * .018)), V(.02, .012, .012), C('#9a6a3a'), { rot: E(0, a, 0) });
      busy.push({ x, z, r: .08 });
    };
    const acacia = (x, z) => { const o = b.role; b.role = 2.4; b.shape('trunk', V(x, T, z), V(.016, .3, .016), C('#6a5038')); b.shape('cyl12', V(x, T + .3, z), V(.17, .035, .15), C('#6f9044')); b.role = o; busy.push({ x, z, r: .12 }); };
    acacia(1.05, -.3); jirafa(.92, -.2, 1.0); jirafa(1.2, -.12, -1.9); acacia(1.6, .1); jirafa(1.45, .2, .4);
    acacia(-1.6, .2);
    // las cebras
    for (const [x, z, a] of [[.55, 1.05, .4], [.7, 1.0, .1], [.62, .9, -.3]]) { if (at(x, z) !== 'grass') continue; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(x + Math.cos(a) * u * .012 + Math.sin(a) * v * .025, T, z - Math.sin(a) * u * .012 + Math.cos(a) * v * .025), V(.007, .045, .007), C('#2a2a2a')); b.shape('box', V(x, T + .045, z), V(.03, .028, .07), C('#f4f2ec'), { rot: E(0, a, 0) }); for (let k = 0; k < 4; k++) b.shape('box', V(x + Math.sin(a) * (-.025 + k * .017), T + .046, z + Math.cos(a) * (-.025 + k * .017)), V(.032, .03, .006), C('#2a2a2a'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.sin(a) * .045, T + .065, z + Math.cos(a) * .045), V(.016, .022, .03), C('#f4f2ec'), { rot: E(0, a, 0) }); busy.push({ x, z, r: .06 }); }
    // la laguna: la islita de los monos y la lancha del paseo
    const IX = -.75, IZ = -1.2;
    b.shape('cyl12', V(IX, YW, IZ), V(.28, T - YW + .01, .22), C('#8a9a5a')); for (let k = 0; k < 3; k++) { const a = k * 2.1; tree(b, IX + Math.cos(a) * .12, T, IZ + Math.sin(a) * .09, 1.8, r, VERDES[k]); monkey(b, IX + Math.cos(a) * .12 + .03, T + .25, IZ + Math.sin(a) * .09, r); }
    busy.push({ x: IX, z: IZ, r: .3 });
    for (const [x, z, a] of [[-.1, -1.4, 2.2], [-1.4, -.6, .6]]) if (agua(x, z) && inF(x, z, .12)) lancha(b, x, YW + .012, z, a, '#fbf6ec', 3);
    for (const [x, z] of puntos(.18, r)) if (agua(x, z) && junto(at, x, z, 'grass', .2) && r() < .25) garza(b, x, YW, z, r() * 6);
    // la selva del sur y unos árboles en la sabana
    for (const [x, z] of [[-1.1, -.15], [1.5, -.85], [-.95, .9]]) if (at(x, z) === 'grass' && !hits(busy, x, z, .05)) { ceiba(b, x, T, z, .8, r); busy.push({ x, z, r: .14 }); }
    gente(b, r, 6, () => { const x = -.4 + r() * 1.2, z = 1.3 + r() * .5; return hits(busy, x, z) || at(x, z) !== 'jungle' ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => at(x, z) === 'jungle', { keep: .75 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Grutas de Coconá =====================
  // La boca iluminada manda: el cerro de caliza con la selva encima, abierto al frente en un arco enorme por donde se
  // ve adentro la galería con el lago azul y las estalactitas y estalagmitas encendidas de colores (morado, verde,
  // ámbar); la pasarela de tablas con su barandal que entra; los visitantes con su guía y los murciélagos.
  function cocona7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9960);
    const claro = ondula(1.0, .2, 3, 2.0), plaza = (x, z) => z > .6 && Math.hypot(x, (z - 1.3) * 1.4) < claro(x, z - 1.3);
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA, (x, z) => plaza(x, z) ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 9960, W.piso);
    const busy = [];
    // el cerro: un domo de roca y lomas a los lados, con su altura para sembrar la selva encima
    const LOM = [[0, -.55, 1.45, 1.05, .62, '#a89c80'], [-1.2, -.2, .7, .6, .3, '#9e927a'], [1.2, -.3, .75, .62, .34, '#a89c80'], [-.4, -1.5, .8, .55, .3, '#9a8e74'], [.7, -1.45, .7, .55, .28, '#a29678']];
    for (const [x, z, rx, rz, h, col] of LOM) b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C(col));
    const hy = (x, z) => { let m = 0; for (const [lx, lz, rx, rz, h] of LOM) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
    // la boca: el arco oscuro, la galería, el lago azul y las luces de colores
    const BZ = .38, BY = T;
    b.shape('cyl12', V(0, BY, BZ), V(.5, .02, .4), C('#14110f'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('cyl12', V(0, BY, BZ + .02), V(.4, .02, .3), C('#1f1a17'), { rot: E(Math.PI / 2, 0, 0) });
    for (let i = 0; i < 15; i++) { const a = Math.PI * i / 14, x = Math.cos(a) * .53, y = BY + Math.sin(a) * .42; b.shape('ico0', V(x, y, BZ + .05), V(.08 + r() * .04, .07, .06), C(['#b4a688', '#a89a7c', '#c0b294'][i % 3]), { rot: E(r(), r(), r()) }); }
    b.shape('cyl12', V(0, BY - .005, BZ + .12), V(.42, .02, .28), C('#2f8fb8')); b.shape('cyl12', V(0, BY, BZ + .12), V(.3, .02, .18), C('#4fb6d8'));
    const LUZ = ['#b06ad8', '#5ad08a', '#f2b040', '#6ab0f0'];
    for (let i = 0; i < 11; i++) { const x = -.36 + i * .072, y = BY + .38 - Math.abs(i - 5) * .025; b.shape('cone4', V(x, y, BZ + .08), V(.02, .09 + r() * .07, .02), C(LUZ[i % 4]), { rot: E(Math.PI, 0, 0) }); }
    for (const [x, z, k] of [[-.38, BZ + .2, 0], [-.3, BZ + .3, 1], [.32, BZ + .25, 2], [.4, BZ + .15, 3], [.22, BZ + .34, 0]]) { b.shape('cone4', V(x, BY, z), V(.025, .1 + r() * .06, .025), C('#d8ccb0')); b.shape('oct1', V(x, BY + .01, z + .03), V(.02, .02, .02), C(LUZ[k])); }
    // la pasarela de tablas con barandal que entra a la boca
    const PZ0 = 1.55, PZ1 = BZ + .15;
    b.shape('box', V(.45, T + .03, (PZ0 + PZ1) / 2 + .1), V(.14, .015, PZ0 - PZ1 + .2), C('#b08a5e'), { rot: E(0, .25, 0) });
    for (let t = 0; t <= 1; t += .2) for (const sd of [-1, 1]) { const z = PZ1 + (PZ0 - PZ1) * t + .1, x = .45 + (z - (PZ0 + PZ1) / 2 - .1) * Math.tan(.25) + sd * .07; b.shape('box', V(x, T + .03, z), V(.006, .06, .006), C('#6e5238')); }
    for (let k = 0; k < 7; k++) { const z = PZ1 + .2 + k * .14; person(b, .45 + (z - (PZ0 + PZ1) / 2 - .1) * Math.tan(.25) + (k % 2 ? .03 : -.03), z, k, .045); }
    person(b, .3, BZ + .25, 4); b.shape('oct1', V(.32, T + .07, BZ + .24), V(.012, .012, .012), C('#fff1b8'));
    busy.push({ x: 0, z: BZ + .2, r: .55 }, { x: .5, z: 1.1, r: .25 });
    // los murciélagos que salen de la boca
    for (let i = 0; i < 9; i++) { const x = (r() - .5) * .8, y = BY + .5 + r() * .5, z = BZ + .2 + r() * .4; b.shape('box', V(x, y, z), V(.045, .004, .015), C('#2a2422'), { rot: E(0, r() * 3, (r() - .5) * .6) }); }
    // la explanada de la entrada: la taquilla, gente y la selva sobre el cerro y alrededor
    b.shape('box', V(-.7, T, 1.35), V(.3, .16, .22), C('#f2efe6')); b.gable(-.7, T + .16, 1.35, .34, .26, .1, C('#c0553a')); busy.push({ x: -.7, z: 1.35, r: .22 });
    gente(b, r, 10, () => { const x = -1 + r() * 2, z = .9 + r() * .9; return hits(busy, x, z, .02) || !plaza(x, z) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => !plaza(x, z) && !hits(busy, x, z, .12), { keep: .75, y: (x, z) => T + hy(x, z) * .96 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cascadas de Agua Blanca =====================
  // Los escalones de agua mandan: la cascada que baja en terrazas de piedra blanca, cada una con su borde por donde
  // se derrama el agua en cortinas, de arriba de la selva hasta las pozas de abajo, color turquesa lechoso; la gente
  // nadando en las pozas, la escalera de madera que sube a un lado, la palapa; la selva alrededor, suelta.
  function aguablanca7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9970);
    const claro = ondula(1.05, .2, 3, .5), poza = (x, z) => Math.hypot(x - .05, (z - 1.0) * 1.3) < claro(x - .05, z - 1.0) - .25;
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA, (x, z) => z > .3 && Math.hypot(x, z - 1) < 1.1 ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 9970, W.piso);
    const busy = [], TR = ['#e8e2d0', '#ddd6c2', '#e2dcc8'], AG = '#bfe8e0', AG2 = '#d6f2ec';
    // las terrazas: de arriba (atrás) hacia abajo (adelante), cada una con su agua y su cortina en el borde
    const N = 5, TER = [];
    for (let i = 0; i < N; i++) {
      const z = -1.35 + i * .38, x = Math.sin(i * 1.3) * .12, h = (N - i) * .1 + .02, w = .75 - i * .03 + (i % 2) * .08, d = .3;
      b.shape('cyl12', V(x, T - .01, z), V(w, h + .01, d), C(TR[i % 3])); b.shape('cyl12', V(x, T + h - .005, z - .02), V(w - .05, .012, d - .06), C(i % 2 ? AG : AG2));
      for (let k = 0; k < 11; k++) { const a = Math.PI * (.12 + .76 * k / 10), px = x + Math.cos(a) * (w - .02), pz = z + Math.sin(a) * (d - .02); b.shape('box', V(px, T + h - .12, pz + .01), V(.05, .12, .012), C(k % 2 ? '#f6fbfa' : '#e2f4f0'), { rot: E(0, -a + Math.PI / 2, 0) }); }
      TER.push([x, z, h]); busy.push({ x, z, r: w * .8 });
    }
    // el agua que llega de arriba
    for (let k = 0; k < 4; k++) foam(b, (r() - .5) * .4, T + (N + .2) * .1, -1.6, .1, r());
    // las pozas de abajo
    b.shape('cyl12', V(.05, T - .008, 1.0), V(.95, .02, .62), C('#d6ccb2')); b.shape('cyl12', V(.05, T - .004, 1.0), V(.85, .02, .54), C('#9ad8d0')); b.shape('cyl12', V(.1, T, .95), V(.5, .02, .32), C(AG));
    for (let i = 0; i < 10; i++) { const x = -.6 + r() * 1.3, z = .7 + r() * .6; if (Math.hypot(x - .05, (z - 1) * 1.6) > .8) continue; person(b, x, z, i, -.035); }
    busy.push({ x: .05, z: 1.0, r: .9 });
    // gente sentada en las terrazas
    for (let i = 0; i < 6; i++) { const [x, z, h] = TER[1 + i % 4]; person(b, x + (i % 2 ? .4 : -.45), z - .05, i, h); }
    // la escalera de madera que sube a la derecha, la palapa
    for (let i = 0; i < 10; i++) { const z = .55 - i * .2, y = Math.min(.5, i * .055); b.shape('box', V(1.0 + Math.sin(i * .5) * .05, T + y, z), V(.16, .02, .12), C('#a88158')); }
    for (let k = 0; k < 4; k++) person(b, 1.0, .4 - k * .35, k, Math.min(.5, (k * .35 + .15) / .2 * .055) + .02);
    busy.push({ x: 1.0, z: -.4, r: .15 }, { x: 1.0, z: .3, r: .15 });
    const PX = -1.15, PZ = 1.0; for (const [dx, dz] of [[-.15, -.12], [.15, -.12], [-.15, .12], [.15, .12]]) b.shape('cyl6', V(PX + dx, T, PZ + dz), V(.01, .2, .01), C('#7a5a3a')); b.shape('cone6', V(PX, T + .2, PZ), V(.3, .12, .25), C('#c8a458')); person(b, PX, PZ, 2); busy.push({ x: PX, z: PZ, r: .25 });
    // la selva: más alta junto a la cascada (sube con las terrazas), suelta en la orilla
    const hy = (x, z) => { let m = 0; for (const [tx, tz, h] of TER) if (Math.abs(z - tz) < .25 && Math.abs(x - tx) < 1.4) m = Math.max(m, h * .7); return m; };
    orilla(b, r, busy, (x, z) => at(x, z) === 'jungle' || !inF(x, z, .7), { keep: .75, y: (x, z) => T + hy(x, z) });
    g.add(mesh(b));
    return g;
  }

  // ===================== Boca del Cerro =====================
  // El cañón manda: el Usumacinta baja de norte a sur entre dos paredes altas de roca cubiertas de selva y, en la
  // boca, se abre al llano; arriba, el puente que cruza de pared a pared; en el agua verde las lanchas que suben, los
  // rápidos con espuma y un pescador en su cayuco; en la playita de arena de la boca, unas palmas.
  function usumacinta7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9980);
    const OWN = SIDE('jungle', 'water', 'jungle', 'jungle', 'water', 'jungle');
    const cx = z => Math.sin(z * 1.2) * .15, ancho = z => .42 + Math.max(0, z - .5) * .45;
    const W = cunas(FLOWER7, lado(FLOWER7, OWN, (x, z) => Math.abs(x - cx(z)) < ancho(z) ? 'water' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => OWN(k)), 9980, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    rio(b, r, at, puntos(.26, r), 'water', .55);
    // las paredes del cañón: peñas apiladas a los dos lados, altas al norte y bajando hacia la boca
    const RO = ['#b8ae98', '#a89e88', '#c4baa2', '#9c9280'], alto = z => z < .4 ? .62 : Math.max(0, .62 - (z - .4) * .7);
    const hy = (x, z) => { const d = Math.abs(x - cx(z)) - ancho(z); return d < 0 ? 0 : d < .55 ? alto(z) * Math.min(1, d / .3) : alto(z) * Math.max(0, 1 - (d - .55) / .6); };
    for (const sd of [-1, 1]) for (let z = -2.4; z < 1.3; z += .14) {
      const x0 = cx(z) + sd * (ancho(z) + .02), h = alto(z); if (h < .05) continue;
      for (let k = 0; k < 3; k++) { const x = x0 + sd * (.08 + k * .17), hh = h * (1 - k * .12); if (!inF(x, z, .02)) continue; b.shape('box', V(x, T - .02, z), V(.2 + r() * .06, hh + .02, .17), C(RO[(k + Math.floor(z * 7)) & 3]), { rot: E(0, (r() - .5) * .4, 0) }); }
      if (r() < .5) { const x = x0 + sd * .03; if (inF(x, z, .02)) b.shape('ico0', V(x, T + h * (.3 + r() * .5), z), V(.05, .05, .07), C(RO[1])); }
    }
    for (let z = -2.4; z < .9; z += .1) for (const sd of [-1, 1]) if (r() < .5) { const x = cx(z) + sd * (ancho(z) + .02), y = T + alto(z) * r() * .8; if (inF(x, z, .05)) b.shape('box', V(x, y, z), V(.012, .08, .03), C('#5f8a44')); }
    // el puente de pared a pared
    const PZ = -.55, PY = T + .68;
    b.shape('box', V(cx(PZ), PY, PZ), V(1.6, .04, .14), C('#d8d4cc')); for (const sd of [-1, 1]) b.shape('box', V(cx(PZ), PY + .04, PZ + sd * .065), V(1.6, .035, .01), C('#eeebe4'));
    for (let k = 0; k <= 8; k++) { const x = cx(PZ) - .5 + k * .125, y = PY - Math.sin(k / 8 * Math.PI) * .25 - .05; b.shape('box', V(x, y, PZ), V(.03, PY - y, .1), C('#c8c4bc')); }
    for (let i = 0; i < 4; i++) { const x = cx(PZ) - .6 + i * .4; b.shape('box', V(x, PY + .04, PZ + (i % 2 ? .03 : -.03)), V(.09, .03, .045), C(['#c8432e', '#fbf6ec', '#3b6e8f', '#f2c230'][i])); }
    // el agua: rápidos con espuma, lanchas que suben y el pescador
    for (const [x, z] of puntos(.17, r)) if (agua(x, z) && (Math.abs(x - cx(z)) > ancho(z) - .12 || (z > -.3 && z < .1)) && r() < .5) foam(b, x, YW + .004, z, .07, r() * 6);
    for (const [z, a, n] of [[-1.7, Math.PI + .1, 3], [.3, Math.PI - .1, 2]]) { const x = cx(z); if (inF(x, z, .14)) lancha(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 7)], n); }
    cayuco(b, cx(1.4) + .4, YW + .01, 1.4, .8, 1);
    // la playita de la boca con palmas y la selva encima de las paredes y en el llano
    for (const sd of [-1, 1]) { const z = 1.5, x = cx(z) + sd * (ancho(z) - .08); if (inF(x, z, .1)) { b.shape('cyl12', V(x, YW, z), V(.22, T - YW - .01, .15), C('#e2d4b0')); palm(b, x + sd * .05, T - .01, z, 1.2, r); } }
    orilla(b, r, busy, (x, z) => !agua(x, z) && Math.abs(x - cx(z)) > ancho(z) + .05, { keep: .8, step: .23, y: (x, z) => T + hy(x, z) });
    for (let i = 0; i < 4; i++) { const z = -1.5 + i * .5, x = cx(z) + (i % 2 ? 1 : -1) * (ancho(z) + .3); if (inF(x, z, .1)) monkey(b, x, T + alto(z) + .25, z, r); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Pomoná =====================
  // El Templo I manda: en la falda de la sierra, la pirámide escalonada sobre su terraza alta de pasto, con su
  // escalinata ancha y el templo arriba; la plaza larga con los otros templos chicos, las estelas y los visitantes;
  // detrás los cerros de la sierra con selva y un poco de neblina; la casita del museo; selva suelta en la orilla.
  function pomona7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9990);
    const claro = ondula(1.5, .22, 3, 2.6), dentro = (x, z) => Math.hypot(x, z - .3) < claro(x, z - .3);
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA, (x, z) => dentro(x, z) ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 9990, W.piso);
    const busy = [];
    // los cerros de la sierra atrás
    const LOM = [[-.9, -1.55, .9, .6, .55, '#6f9a4c'], [.6, -1.6, 1.0, .62, .7, '#5f8a44'], [1.6, -.7, .55, .5, .35, '#6a9548'], [-1.75, -.5, .5, .45, .3, '#6f9a4c']];
    for (const [x, z, rx, rz, h, col] of LOM) b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C(col));
    const hy = (x, z) => { let m = 0; for (const [lx, lz, rx, rz, h] of LOM) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
    for (let i = 0; i < 5; i++) { const x = -1.4 + i * .65, z = -1.3 - (i % 2) * .2; b.shape('oct1', V(x, T + .55 + (i % 2) * .1, z), V(.35, .05, .15), C('#f4f2ee'), { sway: .2 }); }
    // la terraza alta y el Templo I encima
    const TX = -.1, TZ = -.45, TH = .2, Y = T + TH;
    b.shape('box', V(TX, T, TZ), V(1.5, TH, .95), C('#8fae5a')); b.shape('box', V(TX, T, TZ + .476), V(1.5, TH, .012), C(PIEDRA[2]));
    escalera(b, TX, TZ, 0, .8, T, Y, .75, .46, 5, PIEDRA[0], PIEDRA[2]);
    const top = (() => { let w = .8, d = .6, y = Y; for (let i = 0; i < 5; i++) { b.shape('frustum4', V(TX, y, TZ - .1), V(w, .12, d), C(PIEDRA[i % 4])); y += .12; w *= .8; d *= .8; } return y; })();
    b.shape('box', V(TX, top, TZ - .1), V(.28, .14, .2), C(PIEDRA[1])); b.shape('box', V(TX, top + .14, TZ - .1), V(.3, .02, .22), C(PATINA)); b.shape('box', V(TX, top, TZ + .002), V(.07, .09, .006), C(OSCURO));
    b.shape('box', V(TX, top + .16, TZ - .15), V(.2, .1, .02), C(PIEDRA[3]));
    escalera(b, TX, TZ - .1, 0, .22, Y, top, .4, .1, 16, '#ddd2b6', PIEDRA[2]);
    for (let i = 0; i < 3; i++) person(b, TX + (i % 2 ? .05 : -.05), TZ + .2 - i * .08, i, TH + (i + 1) * (top - Y) / 4);
    busy.push({ x: TX, z: TZ, r: .8 }, { x: TX, z: TZ + .6, r: .3 });
    // la plaza con los templos chicos y las estelas
    for (const [x, z, a] of [[-1.15, .55, .6], [1.05, .45, -.6]]) { b.shape('frustum4', V(x, T, z), V(.42, .12, .38), C(PIEDRA[2]), { rot: E(0, a, 0) }); b.shape('frustum4', V(x, T + .12, z), V(.3, .1, .28), C(PIEDRA[0]), { rot: E(0, a, 0) }); b.shape('box', V(x, T + .22, z), V(.14, .08, .12), C(PIEDRA[1]), { rot: E(0, a, 0) }); busy.push({ x, z, r: .3 }); }
    for (const [x, z] of [[-.5, .5], [-.3, .6], [.3, .6], [.5, .5]]) { b.shape('box', V(x, T, z), V(.07, .2, .03), C(PIEDRA[2])); b.shape('box', V(x, T + .04, z + .016), V(.05, .13, .004), C('#a89878')); busy.push({ x, z, r: .06 }); }
    // la casita del museo y la gente
    b.shape('box', V(.95, T, 1.3), V(.4, .15, .26), C('#f2efe6')); b.gable(.95, T + .15, 1.3, .44, .3, .1, C('#c0553a')); busy.push({ x: .95, z: 1.3, r: .28 });
    gente(b, r, 16, () => { const x = -1.2 + r() * 2.4, z = .2 + r() * 1.4; return hits(busy, x, z, .02) || !dentro(x, z) ? null : [x, z]; });
    for (const [x, z] of [[-.75, 1.2], [.15, 1.45]]) if (!hits(busy, x, z, .05)) { ceiba(b, x, T, z, .8, r); busy.push({ x, z, r: .14 }); }
    orilla(b, r, busy, (x, z) => !dentro(x, z) || hy(x, z) > .05, { keep: .75, y: (x, z) => T + hy(x, z) * .95 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Kolem Jaa =====================
  // La tirolesa manda: los cables largos que cruzan la cañada de una loma a otra, con alguien bajando colgado (se
  // mueve), las torres de madera arriba de las lomas, los puentes colgantes de tablas entre las plataformas de los
  // árboles gigantes; abajo el arroyo con sus pozas y piedras; la selva espesa en las lomas, suelta en la orilla.
  function kolem7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10000);
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA, (x, z) => Math.abs(z - x * .2 - .15) < .45 ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 10000, W.piso);
    const busy = [];
    // las dos lomas a los lados de la cañada
    const LOM = [[-.6, -1.05, 1.3, .75, .5, '#5f8a44'], [.9, -.85, .9, .6, .4, '#5a8540'], [-.4, 1.4, 1.1, .65, .42, '#5f8a44'], [1.2, 1.15, .8, .6, .34, '#638e46']];
    for (const [x, z, rx, rz, h, col] of LOM) b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C(col));
    const hy = (x, z) => { let m = 0; for (const [lx, lz, rx, rz, h] of LOM) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
    // el arroyo con sus pozas y piedras, por el fondo de la cañada
    const ARR = [[-2.0, -.2], [-1.2, -.05], [-.4, .05], [.4, .3], [1.2, .4], [2.0, .6]];
    for (let i = 0; i < ARR.length - 1; i++) { const [ax, az] = ARR[i], [bx2, bz] = ARR[i + 1]; if (inF(ax, az, .15) && inF(bx2, bz, .15)) strip(b, ax, az, bx2, bz, .16, RIO[i % 3], T + .004); }
    for (const [x, z, s] of [[-.8, 0, .2], [.0, .18, .26], [.85, .36, .18]]) b.shape('cyl12', V(x, T + .002, z), V(s, .01, s * .7), C('#6fb0a0'));
    for (let i = 0; i < 16; i++) { const k = Math.floor(r() * 5), f = r(), x = ARR[k][0] + (ARR[k + 1][0] - ARR[k][0]) * f + (r() - .5) * .3, z = ARR[k][1] + (ARR[k + 1][1] - ARR[k][1]) * f + (r() - .5) * .2; if (inF(x, z, .1)) b.shape('ico0', V(x, T + .01, z), V(.04 + r() * .03, .03, .035), C(['#a89e88', '#9a907a', '#b4aa94'][i % 3]), { rot: E(r(), r() * 3, 0) }); }
    for (let i = 0; i < 3; i++) person(b, -.2 + i * .1, .12 + i * .04, i, -.02);
    // las torres de la tirolesa en las lomas y los cables que cruzan
    const torre = (x, z) => { const y = T + hy(x, z); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(x + u * .07, y, z + v * .07), V(.012, .3, .012), C('#7a5a3a')); b.shape('box', V(x, y + .3, z), V(.2, .02, .2), C('#a07a50')); b.shape('cone4', V(x, y + .42, z), V(.26, .1, .26), C('#c8a458')); for (const u of [-1, 1]) b.shape('box', V(x + u * .09, y + .32, z), V(.008, .05, .18), C('#6a4a30')); busy.push({ x, z, r: .15 }); return [x, y + .38, z]; };
    const A1 = torre(-.75, -1.0), A2 = torre(.9, -.8), B1 = torre(-.35, 1.3), B2 = torre(1.15, 1.05);
    const cables = [[A1, B2], [A2, B1]];
    for (const [p, q] of cables) { const mid = [(p[0] + q[0]) / 2, Math.min(p[1], q[1]) - .1, (p[2] + q[2]) / 2]; bar(b, V(...p), V(...mid), .0025, '#3a3a3a'); bar(b, V(...mid), V(...q), .0025, '#3a3a3a'); }
    for (const [x, y, z] of [A1, A2, B1, B2]) for (let k = 0; k < 2; k++) person(b, x + (k ? .05 : -.05), z, k + 3, y - T - .06);
    // los puentes colgantes de tablas entre los árboles gigantes de la loma de atrás
    const plat = (x, z) => { const y = T + hy(x, z); b.shape('trunk', V(x, y, z), V(.04, .6, .04), C('#8a7a62')); b.shape('cyl12', V(x, y + .38, z), V(.11, .015, .11), C('#a07a50')); const o = b.role; b.role = 2.2; b.shape('oct1', V(x, y + .66, z), V(.22, .14, .2), C('#3f7a3e'), { sway: .25 }); b.role = o; busy.push({ x, z, r: .2 }); return [x, y + .39, z]; };
    const P = [plat(-1.6, -.75), plat(-1.0, -1.55), plat(-.05, -1.45), plat(.55, -1.65)];
    for (let i = 0; i < P.length - 1; i++) { const [ax, ay, az] = P[i], [bx2, by, bz] = P[i + 1], n = 8; for (let k = 1; k < n; k++) { const f = k / n, y = ay + (by - ay) * f - Math.sin(f * Math.PI) * .07; b.shape('box', V(ax + (bx2 - ax) * f, y, az + (bz - az) * f), V(.05, .006, .05), C('#b08a5e'), { rot: E(0, -Math.atan2(bz - az, bx2 - ax), 0) }); } bar(b, V(ax, ay + .08, az), V(bx2, by + .08, bz), .0018, '#8a7a5a'); if (i % 2) person(b, (ax + bx2) / 2, (az + bz) / 2, i, Math.min(ay, by) - T - .07); }
    // la selva en las lomas y suelta en la orilla
    orilla(b, r, busy, (x, z) => Math.abs(z - x * .2 - .15) > .35, { keep: .8, step: .23, y: (x, z) => T + hy(x, z) * .95 });
    g.add(mesh(b));
    // quien baja por la tirolesa
    const zb = new Builder(); zb.shape('cyl6', V(0, -.06, 0), V(.012, .04, .012), C('#e8433a')); zb.shape('oct1', V(0, -.01, 0), V(.011, .011, .011), C('#c9926a')); zb.shape('box', V(0, -.02, 0), V(.003, .03, .003), C('#3a3a3a'));
    const zm = mesh(zb); g.add(zm);
    const [p, q] = cables[0], mid = [(p[0] + q[0]) / 2, Math.min(p[1], q[1]) - .1, (p[2] + q[2]) / 2];
    g.userData.update = t => { const f = (t * .12) % 1, h = f < .5 ? [p, mid, f * 2] : [mid, q, f * 2 - 1], [a, c, u] = h; zm.position.set(a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u, a[2] + (c[2] - a[2]) * u); };
    return g;
  }

  // ===================== Tapijulapa =====================
  // La iglesia en lo alto manda: el pueblo mágico sube por el cerro con sus casas blancas de zoclo rojo y teja, y
  // arriba la iglesia de Santiago Apóstol, blanca con su torre, a la que se llega por una escalinata larga desde la
  // plaza; calles empedradas, bugambilias, gente; la selva de la sierra alrededor, suelta.
  function tapijulapa7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10010);
    const pueblo = ondula(1.55, .22, 3, .9), enPueblo = (x, z) => Math.hypot(x, z + .1) < pueblo(x, z + .1);
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA, (x, z) => enPueblo(x, z) ? 'town' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 10010, W.piso);
    const busy = [];
    // el cerro del pueblo, en dos escalones de lomas
    const LOM = [[-.1, -.75, 1.25, .95, .45, '#9ab46a'], [-.15, -.8, .62, .5, .62, '#a4bc72']];
    for (const [x, z, rx, rz, h, col] of LOM) b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C(col));
    const hy = (x, z) => { let m = 0; for (const [lx, lz, rx, rz, h] of LOM) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
    // la iglesia arriba
    const IX = -.15, IZ = -.85, IY = T + .6;
    b.shape('cyl12', V(IX, IY - .1, IZ), V(.42, .12, .36), C('#a4bc72'));
    iglesia(b, IX, IZ, { y: IY, w: .26, l: .55, h: .22, col: '#f8f4ea', trim: '#b8322a', front: '#f8f4ea', dome: false, roof: '#c0553a', towers: 1, th: .5, tw: .11, r });
    busy.push({ x: IX, z: IZ, r: .45 });
    // la escalinata larga que baja a la plaza
    const S0 = [IX, IZ + .45], S1 = [IX + .05, .55];
    for (let i = 0; i < 16; i++) { const f = i / 15, x = S0[0] + (S1[0] - S0[0]) * f, z = S0[1] + (S1[1] - S0[1]) * f, y = T + hy(x, z); b.shape('box', V(x, y - .01, z), V(.2, .025, .08), C('#d8cdb8')); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .11, y - .01, z), V(.02, .05, .08), C('#b8322a')); }
    for (let i = 0; i < 5; i++) { const f = .1 + i * .18, x = S0[0] + (S1[0] - S0[0]) * f, z = S0[1] + (S1[1] - S0[1]) * f; person(b, x + (i % 2 ? .04 : -.04), z, i, hy(x, z) + .01); }
    busyLine(busy, ...S0, ...S1, .14);
    // la plaza abajo con su kiosko y las calles empedradas
    b.shape('cyl12', V(.05, T - .002, .9), V(.55, .012, .38), C('#d8cdb8')); kiosko(b, .05, .95, .7, '#b8322a'); busy.push({ x: .05, z: .95, r: .4 });
    for (const [ax, az, bx2, bz] of [[-1.6, .9, 1.6, .9], [.9, .5, 1.6, -.6], [-.85, .6, -1.55, -.4]]) { const n = 10; for (let k = 0; k < n; k++) { const f = (k + .5) / n, x = ax + (bx2 - ax) * f, z = az + (bz - az) * f; if (!inF(x, z, .2) || hits(busy, x, z, -.2)) continue; b.shape('box', V(x, T + hy(x, z) - .003, z), V(Math.hypot(bx2 - ax, bz - az) / n + .02, .012, .14), C('#c8bca6'), { rot: E(0, -Math.atan2(bz - az, bx2 - ax), 0) }); } busyLine(busy, ax, az, bx2, bz, .09); }
    // las casas blancas de zoclo rojo en las faldas y por las calles, sueltas
    grove(b, r, busy, { step: .3, keep: .75, m: .3, test: (x, z) => enPueblo(x, z) && Math.hypot(x - IX, z - IZ) > .55, plant: (x, z) => {
      const y = T + hy(x, z), t = r();
      if (t < .7) casaRoja(b, x, z, Math.atan2(-x + .05, -z + .9) + (r() - .5) * .4, .2 + r() * .06, .13, y - .01);
      else if (t < .85) { const o = b.role; b.role = 2.3; b.shape('trunk', V(x, y, z), V(.014, .08, .014), C('#6a5040')); b.shape('oct1', V(x, y + .12, z), V(.08, .06, .08), C(r() < .5 ? '#d84a9a' : '#e86ab0'), { sway: .4 }); b.role = o; }
      else palm(b, x, y, z, 1.2, r, false);
      busy.push({ x, z, r: .13 });
    } });
    gente(b, r, 14, () => { const x = -1.4 + r() * 2.8, z = .4 + r() * .9; return hits(busy, x, z, -.03) || !enPueblo(x, z) ? null : [x, z, hy(x, z)]; });
    orilla(b, r, busy, (x, z) => !enPueblo(x, z), { keep: .75 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Villa Luz =====================
  // Las cascadas turquesa mandan: el agua azul turquesa brota entre las rocas oscuras del escalón de la sierra y
  // cae en muchas caídas chicas hasta el arroyo turquesa de abajo, con sus pozas; la pasarela de madera que cruza; a
  // un lado, la Casa Museo de dos pisos con su corredor; la selva espesa encima de las rocas, suelta en la orilla.
  function villaluz7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10020);
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA, (x, z) => z > -.2 && z < 1.3 && Math.abs(x) < 1.5 ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 10020, W.piso);
    const busy = [], TQ = ['#3fc8c8', '#5ad6d0', '#2fb4c0'], RO = ['#6a6458', '#5a5448', '#7a7262'];
    // el escalón de roca de lado a lado, con la selva encima
    const borde = x => -.3 + Math.sin(x * 2.1) * .12, H = .42;
    for (let x = -1.8; x < 1.8; x += .12) { const z = borde(x); if (!inF(x, z, .1)) continue; b.shape('box', V(x, T - .01, z - .25), V(.16, H + .01, .5), C(RO[Math.floor(Math.abs(x * 7)) % 3])); if (r() < .7) b.shape('ico0', V(x, T + H * (.2 + r() * .6), z + .02), V(.07, .06, .05), C(RO[Math.floor(r() * 3)]), { rot: E(r(), r(), r()) }); }
    const hy = (x, z) => z < borde(x) - .02 && z > borde(x) - .55 && Math.abs(x) < 1.75 ? H : 0;
    // las caídas turquesa: cortinas desde arriba del escalón hasta el arroyo
    for (const x of [-1.25, -.85, -.5, -.1, .3, .65, 1.05, 1.35]) { const z = borde(x); if (!inF(x, z, .15)) continue; const w = .08 + r() * .08; b.shape('box', V(x, T + H - .005, z - .12), V(w, .012, .24), C(TQ[0])); b.shape('box', V(x, T, z + .012), V(w, H, .012), C(TQ[Math.floor(r() * 3)])); b.shape('box', V(x, T + H * .3, z + .022), V(w * .6, H * .5, .006), C('#e8fbfa')); foam(b, x, T + .006, z + .07, .08, r()); }
    // el arroyo turquesa con sus pozas
    for (let x = -1.7; x < 1.7; x += .14) { const z = borde(x) + .28 + Math.sin(x * 3) * .06; if (inF(x, z, .15)) b.shape('cyl12', V(x, T + .002, z), V(.13, .008, .13), C(TQ[Math.floor(Math.abs(x * 5)) % 3])); }
    for (const [x, z, s] of [[-.7, .3, .32], [.45, .35, .28]]) { b.shape('cyl12', V(x, T + .003, z), V(s, .01, s * .7), C('#36bcc4')); for (let k = 0; k < 4; k++) person(b, x + (r() - .5) * s, z + (r() - .5) * s * .5, k, -.035); }
    busy.push({ x: 0, z: .2, r: .5 });
    // la pasarela de madera que cruza el arroyo
    const PX = .1; for (let k = 0; k < 6; k++) b.shape('box', V(PX + k * .02, T + .04, -.02 + k * .1), V(.14, .012, .09), C('#a88158'));
    for (let k = 0; k < 3; k++) person(b, PX + k * .04, .05 + k * .16, k + 2, .05);
    // la Casa Museo: dos pisos con su corredor de arcos y techo de teja
    const CX = -.95, CZ = .95, CR = .25;
    b.shape('box', V(CX, T, CZ), V(.55, .32, .35), C('#f2e6c8'), { rot: E(0, CR, 0) }); b.gable(CX, T + .32, CZ, .6, .4, .12, C('#c0553a'), CR);
    for (let k = 0; k < 4; k++) { const u = -.2 + k * .133; for (const y of [.02, .17]) b.shape('box', V(CX + Math.cos(CR) * u + Math.sin(CR) * .178, T + y, CZ - Math.sin(CR) * u + Math.cos(CR) * .178), V(.07, .11, .006), C('#6a4a30'), { rot: E(0, CR, 0) }); }
    b.shape('box', V(CX + Math.sin(CR) * .2, T + .16, CZ + Math.cos(CR) * .2), V(.56, .012, .06), C('#e8dcc0'), { rot: E(0, CR, 0) });
    busy.push({ x: CX, z: CZ, r: .38 });
    gente(b, r, 12, () => { const x = -1.3 + r() * 2.6, z = .6 + r() * .7; return hits(busy, x, z, .02) || at(x, z) !== 'grass' ? null : [x, z]; });
    // la selva espesa arriba de las rocas y suelta en la orilla
    orilla(b, r, busy, (x, z) => z < borde(x) - .05 || at(x, z) === 'jungle', { keep: .8, step: .23, y: (x, z) => T + hy(x, z) });
    g.add(mesh(b));
    return g;
  }

  // ===================== Laguna de las Ilusiones =====================
  // El mirador manda: la torre del mirador en la orilla de la laguna, alta, con su mirador de dos niveles; la laguna
  // ancha en medio de la ciudad con islitas de árboles, el manatí asomando, cocodrilos y garzas; el malecón con su
  // barandal, faroles y paseantes; los edificios de la ciudad atrás, sueltos.
  function ilusiones7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10030);
    const OWN = SIDE('water', 'water', 'water', 'water', 'town', 'town');
    const orZ = x => -.95 + Math.sin(x * 1.3) * .15 + Math.max(0, x - .6) * .35;
    const W = cunas(FLOWER7, lado(FLOWER7, OWN, (x, z) => z > orZ(x) ? 'water' : 'town')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => OWN(k)), 10030, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    rio(b, r, at, puntos(.28, r), 'water', .5);
    // el malecón con su barandal, faroles y la gente
    for (let x = -2.4; x < 2.4; x += .1) { const z = orZ(x) - .06; if (!inF(x, z, .05)) continue; b.shape('box', V(x, T - .001, z), V(.12, .012, .14), C('#e2d8c4')); b.shape('box', V(x, T, orZ(x) - .004), V(.1, .04, .012), C('#fbf8ee')); }
    for (let x = -2.0; x < 2.1; x += .45) { const z = orZ(x) - .12; if (!inF(x, z, .1)) continue; b.shape('cyl6', V(x, T, z), V(.006, .16, .006), C('#2a2e36')); b.shape('oct1', V(x, T + .17, z), V(.012, .014, .012), C('#fff1b8')); }
    busyLine(busy, -2.4, orZ(-1) - .1, 2.4, orZ(1) - .1, .15);
    // el mirador: la torre alta con sus dos miradores
    const MX = -.55, MZ = orZ(-.55) - .35, MH = 1.3;
    b.shape('box', V(MX, T, MZ), V(.3, .06, .3), C('#e8e4da'));
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(MX + u * .08, T, MZ + v * .08), V(.04, MH, .04), C('#f6f4ee'));
    for (let k = 1; k < 6; k++) b.shape('box', V(MX, T + k * MH / 6, MZ), V(.2, .015, .2), C('#d8d4cc'));
    for (const y of [MH * .55, MH]) { b.shape('cyl12', V(MX, T + y, MZ), V(.22, .03, .22), C('#e8e4da')); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; b.shape('box', V(MX + Math.cos(a) * .21, T + y + .03, MZ + Math.sin(a) * .21), V(.006, .05, .006), C('#9a9a9a')); } }
    b.shape('cone8', V(MX, T + MH + .08, MZ), V(.24, .14, .24), C('#5a8aa8')); b.shape('cyl6', V(MX, T + MH + .03, MZ), V(.008, .05, .008), C('#9a9a9a'));
    b.shape('box', V(MX, T + MH + .22, MZ), V(.12, .02, .04), C('#3a3a3a')); b.shape('box', V(MX, T + MH + .2, MZ), V(.03, .05, .03), C('#3a3a3a'));
    for (let k = 0; k < 4; k++) person(b, MX + Math.cos(k * 1.6) * .15, MZ + Math.sin(k * 1.6) * .15, k, MH + .03);
    busy.push({ x: MX, z: MZ, r: .25 });
    // las islitas de árboles, el manatí, los cocodrilos, las garzas y las lanchitas
    for (const [x, z, s] of [[.4, .4, .32], [-1.2, .85, .26], [1.1, 1.35, .22]]) { if (!agua(x, z)) continue; b.shape('cyl12', V(x, YW, z), V(s, T - YW + .005, s * .8), C('#7f9a52')); for (let k = 0; k < 3; k++) { const a = k * 2.1 + x; tree(b, x + Math.cos(a) * s * .45, T, z + Math.sin(a) * s * .35, 1.6, r, VERDES[k]); } busy.push({ x, z, r: s + .05 }); }
    { const x = -.3, z = 1.3; b.shape('ico1', V(x, YW - .01, z), V(.07, .03, .14), C('#7a8086'), { rot: E(0, .4, 0) }); b.shape('box', V(x + .05, YW, z + .12), V(.06, .006, .03), C('#7a8086'), { rot: E(0, .4, 0) }); foam(b, x, YW + .004, z - .1, .08, .4); }
    for (const [x, z, a] of [[.75, .6, 2.4], [-1.0, 1.05, .5]]) if (agua(x, z)) cocodrilo(b, x, YW + .005, z, a, 1.2);
    for (const [x, z] of puntos(.18, r)) if (agua(x, z) && !hits(busy, x, z) && (junto(at, x, z, 'town', .2) || r() < .04) && r() < .2) garza(b, x, YW, z, r() * 6);
    for (const [x, z, a] of [[1.4, .4, 1.2], [-.1, 2.0, .3]]) if (agua(x, z) && inF(x, z, .14)) cayuco(b, x, YW + .01, z, a, 2, '#2f6fb5');
    // la ciudad atrás: edificios y casas sueltas
    gente(b, r, 18, () => { const x = -2 + r() * 4, z = orZ(x) - .05 - r() * .3; return hits(busy, x, z, -.06) || !inF(x, z, .15) || agua(x, z) ? null : [x, z]; });
    grove(b, r, busy, { step: .3, keep: .55, m: .1, test: (x, z) => at(x, z) === 'town' && z < orZ(x) - .35 && r() < mancha(x, z) + .25, plant: (x, z) => {
      const t = r(), a = Math.atan2(-x, -z + 1);
      if (t < .3) { const h = .4 + r() * .45; b.shape('box', V(x, T, z), V(.2, h, .18), C(['#e8e4da', '#cfd8dc', '#f2ead8', '#d8e0d0'][Math.floor(r() * 4)]), { rot: E(0, a, 0) }); for (let y = .06; y < h - .03; y += .06) b.shape('box', V(x + Math.sin(a) * .091, T + y, z + Math.cos(a) * .091), V(.16, .02, .004), C('#8fb3c9'), { rot: E(0, a, 0) }); }
      else if (t < .55) { b.shape('box', V(x, T, z), V(.2, .13, .17), C(CASAS[Math.floor(r() * 8)]), { rot: E(0, a, 0) }); b.shape('box', V(x, T + .13, z), V(.21, .012, .18), C('#f8f3e6'), { rot: E(0, a, 0) }); }
      else if (t < .8) palm(b, x, T, z, 1.3, r, false); else parkTree(b, x, z, 1, r);
      busy.push({ x, z, r: .13 });
    } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Playa de Chiltepec =====================
  // La barra manda: el río que baja del norte y sale al Golfo por la barra de arena, con su faro en la punta; los
  // cocales en fila sobre la arena, las palapas de los restaurantes de mariscos, el muelle de tablas en el río con
  // las lanchas de los pescadores, pelícanos en los postes; las olas y la gente en la playa.
  function chiltepec7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10040);
    const OWN = SIDE('beach', 'beach', 'beach', 'water', 'water', 'beach'), OWN2 = k => k === 1 ? 'sea' : OWN(k);
    const rioX = z => -.35 + z * .15;
    const W = cunas(FLOWER7, lado(FLOWER7, OWN2, (x, z) => z > 1.05 + Math.sin(x * 1.5) * .12 ? 'sea' : z < -1.1 + Math.sin(x) * .15 || Math.abs(x - rioX(z)) < .3 ? 'water' : 'beach')), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, OWN, W.piso), 10040, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', rioA = (x, z) => at(x, z) === 'water';
    rio(b, r, at, puntos(.26, r)); for (const [x, z] of puntos(.3, r)) if (mar(x, z) && r() < .5) b.shape('cyl6', V(x, YW + .002, z), V(.2, .003, .15), C(r() < .5 ? '#7fc8c0' : '#5ab0b8'));
    for (const [x, z] of puntos(.15, r)) if (mar(x, z) && junto(at, x, z, 'beach', .16) && r() < .55) foam(b, x, YW + .004, z, .08, r() * 6);
    // el faro en la punta de la barra
    const FX = rioX(.9) + .55, FZ = .85;
    b.shape('cyl12', V(FX, YB, FZ), V(.09, .8, .09), C('#fbfaf6')); for (let k = 0; k < 3; k++) b.shape('cyl12', V(FX, YB + .15 + k * .22, FZ), V(.093, .05, .093), C('#c8352e'));
    b.shape('cyl12', V(FX, YB + .8, FZ), V(.13, .02, .13), C('#3a3a3a')); b.shape('cyl12', V(FX, YB + .82, FZ), V(.065, .08, .065), C('#f6e8a0')); b.shape('cone8', V(FX, YB + .9, FZ), V(.08, .07, .08), C('#c8352e'));
    busy.push({ x: FX, z: FZ, r: .15 });
    // el muelle en el río, las lanchas y los pelícanos
    const MZ = -.3, MX0 = rioX(MZ) + .3;
    b.shape('box', V(MX0 - .2, T - .01, MZ), V(.42, .015, .12), C('#a88158'));
    for (let k = 0; k < 4; k++) { const x = MX0 - .05 - k * .11; b.shape('cyl6', V(x, YW - .03, MZ + .07), V(.01, T - YW + .08, .01), C('#6e5238')); if (k % 2) pelicano(b, x, T + .05, MZ + .07); }
    busyLine(busy, MX0, MZ, MX0 - .42, MZ, .1);
    for (const [z, a, n] of [[-.75, .1, 1], [.15, -.1, 2], [.55, .2, 0]]) { const x = rioX(z) + .05; if (rioA(x, z) && inF(x, z, .14)) lancha(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 7)], n); }
    for (const [x, z, a] of [[1.0, 1.75, 1.2], [-1.1, 1.55, .8]]) if (mar(x, z) && inF(x, z, .14)) lancha(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 7)], 2);
    // las palapas de mariscos en fila junto al río
    for (let k = 0; k < 4; k++) { const x = rioX(-.6 + k * .4) + .65 + (k % 2) * .15, z = -.6 + k * .38; if (at(x, z) !== 'beach' || hits(busy, x, z)) continue; palapa(b, x, YB, z, 3.0); for (const sd of [-1, 1]) person(b, x + sd * .08, z + .03, k + sd + 2, YB - T); busy.push({ x, z, r: .18 }); }
    // los cocales en fila, la gente en la arena y las sombrillas
    for (const [x, z] of puntos(.22, r)) { if (at(x, z) !== 'beach' || hits(busy, x, z)) continue; const t = r();
      if (t < .3 * mancha(x, z) + .08) palm(b, x, YB, z, 1.3 + r() * .3, r); else if (z > .5 && t < .5) sombrilla(b, x, z, Math.floor(r() * 6)); else if (t < .58) person(b, x, z, Math.floor(r() * 6), YB - T);
      busy.push({ x, z, r: .08 }); }
    for (const [x, z] of puntos(.2, r)) if (rioA(x, z) && junto(at, x, z, 'beach', .2) && !hits(busy, x, z) && r() < .15) mangrove(b, x, YW, z, 1.1, r);
    g.add(mesh(b));
    return g;
  }

  // ===================== Hacienda cacaotera (rincón de 3) =====================
  // El asoleadero manda (rehecho 4 dic, «muy condensado»: menos cosas, más grandes y con aire): en el claro, el
  // asoleadero grande con el grano café tendido en surcos y quien lo rastrilla; junto, los tres cajones de fermentado
  // tapados con hojas de plátano; la casa de la hacienda con su corredor; a un lado el cacaotal, pocos árboles de
  // cacao grandes con sus mazorcas de colores pegadas al tronco, bajo dos árboles altos de sombra, y el que corta.
  function cacao3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10100);
    const OWN = SIDE('jungle', 'grass', 'jungle', 'jungle', 'grass', 'jungle');
    const claro = (x, z) => Math.hypot(x - .65, z - 1.05) < .78;
    const W = cunas(T3, lado(T3, OWN, (x, z) => claro(x, z) ? 'grass' : 'jungle'));
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(OWN)), 10100, W.piso);
    const busy = [];
    // el asoleadero grande con el grano en surcos y quien rastrilla
    const AX = .7, AZ = 1.05, AR = -.35;
    b.shape('box', V(AX, T, AZ), V(.78, .04, .5), C('#ddd2bc'), { rot: E(0, AR, 0) }); b.shape('box', V(AX, T + .04, AZ), V(.7, .008, .42), C('#7a4a2e'), { rot: E(0, AR, 0) });
    for (let k = 0; k < 5; k++) { const u = -.28 + k * .14; b.shape('box', V(AX + Math.cos(AR) * u, T + .046, AZ - Math.sin(AR) * u), V(.03, .01, .4), C('#5e3820'), { rot: E(0, AR, 0) }); }
    person(b, AX + .25, AZ + .12, 3, .04); bar(b, V(AX + .25, T + .14, AZ + .12), V(AX + .12, T + .05, AZ + .2), .004, '#8a6a48');
    busy.push({ x: AX, z: AZ, r: .45 });
    // los tres cajones de fermentado
    for (let k = 0; k < 3; k++) { const x = AX - .45 + k * .26, z = AZ - .5 + k * .1; b.shape('box', V(x, T, z), V(.22, .13, .18), C('#8a6040'), { rot: E(0, AR, 0) }); b.shape('box', V(x, T + .13, z), V(.24, .015, .2), C('#5f9a48'), { rot: E(0, AR + .1, 0) }); busy.push({ x, z, r: .14 }); }
    // la casa de la hacienda con su corredor
    const HX = 1.45, HZ = 1.2;
    b.shape('box', V(HX, T, HZ), V(.48, .2, .3), C('#f2e6c8'), { rot: E(0, -.5, 0) }); b.gable(HX, T + .2, HZ, .54, .44, .12, C('#c0553a'), -.5);
    for (const sd of [-1, 0, 1]) b.shape('cyl6', V(HX - Math.sin(.5) * .2 + Math.cos(.5) * sd * .2, T, HZ + Math.cos(.5) * .2 + Math.sin(.5) * sd * .2), V(.012, .2, .012), C('#7a5a3a'));
    busy.push({ x: HX, z: HZ, r: .32 });
    // dos árboles altos de sombra y el cacaotal: pocos árboles grandes, con aire entre ellos
    const sombra = (x, z) => { const o = b.role; b.role = 2.2; b.shape('trunk', V(x, T, z), V(.035, .62, .035), C('#7a6a52')); b.shape('oct1', V(x, T + .68, z), V(.3, .11, .28), C('#4f8a3e'), { sway: .25 }); b.role = o; busy.push({ x, z, r: .1 }); };
    sombra(-.15, .35); sombra(.15, 1.75);
    for (const [x, z] of [[.2, .05], [.55, .3], [-.35, .75], [.05, .7], [-.05, 1.2], [-.4, 1.45], [.35, 2.05], [.85, .35]]) if (inT3(x, z, .1) && !hits(busy, x, z, .05)) { cacao(b, r, x, z, 2.0); busy.push({ x, z, r: .16 }); }
    // el que corta mazorcas y su montón
    const MX = .3, MZ = .45; person(b, MX, MZ, 2); bar(b, V(MX + .02, T + .06, MZ), V(MX + .08, T + .11, MZ - .03), .004, '#c8c8c0');
    for (let k = 0; k < 6; k++) b.shape('oct1', V(MX + .1 + (k % 3) * .04, T + .02 + (k > 2 ? .03 : 0), MZ + .1 + (k % 2) * .03), V(.022, .036, .022), C(['#e8b020', '#c8432e', '#d88a20'][k % 3]), { rot: E(0, 0, 1.4) });
    g.add(mesh(b));
    return g;
  }

  // ===================== Platanar (rincón de 3) =====================
  // Las matas mandan (rehecho 4 dic: menos matas, más grandes y en hileras con su calle): el platanar en hileras
  // claras con sus hojas largas y los racimos en bolsa azul; por la calle del medio, el cable en alto sobre sus postes
  // con los racimos colgados y quien los jala hacia la empacadora de techo de lámina con sus pilas de agua y cajas.
  function platanar3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10110);
    const OWN = SIDE('jungle', 'grass', 'jungle', 'jungle', 'grass', 'jungle');
    const W = cunas(T3, lado(T3, OWN, (x, z) => x > .9 && z > .9 ? 'grass' : 'jungle'));
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(OWN)), 10110, W.piso);
    const busy = [];
    // la empacadora: techo de lámina en postes, pilas de agua y cajas
    const EX = 1.4, EZ = 1.2, ER = -.45;
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = EX + Math.cos(ER) * u * .27 + Math.sin(ER) * v * .19, z = EZ - Math.sin(ER) * u * .27 + Math.cos(ER) * v * .19; b.shape('cyl6', V(x, T, z), V(.012, .24, .012), C('#8a8a8a')); }
    b.gable(EX, T + .24, EZ, .64, .48, .08, C('#9aa8b0'), ER);
    for (const sd of [-1, 1]) { b.shape('box', V(EX + Math.cos(ER) * sd * .13, T, EZ - Math.sin(ER) * sd * .13), V(.2, .08, .14), C('#d8d4cc'), { rot: E(0, ER, 0) }); b.shape('box', V(EX + Math.cos(ER) * sd * .13, T + .078, EZ - Math.sin(ER) * sd * .13), V(.18, .004, .12), C('#7fc0c8'), { rot: E(0, ER, 0) }); }
    for (let k = 0; k < 4; k++) b.shape('box', V(EX + .34 + (k % 2) * .09, T + Math.floor(k / 2) * .05, EZ + .22), V(.08, .05, .06), C('#c8a878'));
    person(b, EX - .05, EZ + .06, 1); person(b, EX + .12, EZ - .08, 3);
    busy.push({ x: EX, z: EZ, r: .38 }, { x: EX + .38, z: EZ + .22, r: .12 });
    // la calle del medio con el cable en alto, los racimos colgados y quien los jala
    const C0 = [-.25, .05], C1 = [EX - .2, EZ - .05], CH = .36, L = Math.hypot(C1[0] - C0[0], C1[1] - C0[1]), ux = (C1[0] - C0[0]) / L, uz = (C1[1] - C0[1]) / L;
    strip(b, ...C0, ...C1, .22, '#a8906a', T + .003);
    for (let k = 0; k <= 3; k++) { const f = k / 3, x = C0[0] + ux * L * f, z = C0[1] + uz * L * f; b.shape('cyl6', V(x, T, z), V(.01, CH + .02, .01), C('#8a8a8a')); }
    bar(b, V(C0[0], T + CH, C0[1]), V(C1[0], T + CH, C1[1]), .004, '#5a5a5a');
    for (let k = 0; k < 4; k++) { const f = .5 + k * .1, x = C0[0] + ux * L * f, z = C0[1] + uz * L * f; bar(b, V(x, T + CH, z), V(x, T + .24, z), .003, '#5a5a5a'); b.shape('cyl6', V(x, T + .1, z), V(.04, .14, .04), C('#3a7ac8')); }
    { const f = .44; person(b, C0[0] + ux * L * f, C0[1] + uz * L * f, 4); }
    busyLine(busy, ...C0, ...C1, .2);
    // las matas en hileras a los dos lados de la calle, grandes y con aire
    const mata = (x, z) => {
      b.shape('cyl6', V(x, T, z), V(.028, .3, .028), C('#7a8a4a'));
      for (let k = 0; k < 5; k++) { const a = k * 1.25 + x * 3; b.shape('box', V(x + Math.cos(a) * .11, T + .3, z + Math.sin(a) * .11), V(.26, .008, .075), C(k % 2 ? '#5f9a48' : '#6aa852'), { rot: E(0, -a, -.35), sway: .5 }); }
      if (r() < .6) b.shape('cyl6', V(x + .04, T + .1, z), V(.036, .12, .036), C('#3a7ac8'));
      busy.push({ x, z, r: .15 });
    };
    for (const sd of [-1, 1]) for (let row = 1; row <= 3; row++) for (let t = .15; t < 2.4; t += .36) {
      const x = C0[0] + ux * t - uz * sd * row * .34, z = C0[1] + uz * t + ux * sd * row * .34;
      if (!inT3(x, z, .1) || hits(busy, x, z, .02)) continue; mata(x, z);
    }
    g.add(mesh(b));
    return g;
  }

  // ===================== Pejelagarto asado (rincón de 3) =====================
  // Las brasas mandan: a la orilla del río, la fonda de palapa con los pejelagartos ensartados en sus varas,
  // parados en rueda alrededor de las brasas humeando; la cocinera volteándolos, las mesas con la gente comiendo; en
  // el río el cayuco del pescador que trae más; la selva atrás.
  function peje3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10120);
    const OWN = SIDE('water', 'water', 'town', 'jungle', 'grass', 'town');
    const W = cunas(T3, lado(T3, OWN, (x, z) => z + x * .35 > 1.3 ? 'water' : x < .1 && z < .5 ? 'jungle' : 'town')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(OWN)), 10120, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    rio(b, r, at, puntos3(.24, r));
    // las brasas con los pejelagartos parados alrededor
    const BX = .45, BZ = .8;
    b.shape('cyl12', V(BX, T, BZ), V(.12, .02, .12), C('#4a3a30')); for (let k = 0; k < 10; k++) b.shape('ico0', V(BX + (r() - .5) * .16, T + .02, BZ + (r() - .5) * .16), V(.02, .015, .02), C(k % 3 ? '#e8702a' : '#3a2a22'));
    humo(b, r, BX, T + .05, BZ, 4);
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283, x = BX + Math.cos(a) * .17, z = BZ + Math.sin(a) * .17; b.shape('box', V(x, T, z), V(.006, .2, .006), C('#a07a4a'), { rot: E(Math.sin(a) * .15, 0, -Math.cos(a) * .15) }); b.shape('box', V(x - Math.cos(a) * .015, T + .06, z - Math.sin(a) * .015), V(.022, .12, .016), C('#4a5038'), { rot: E(Math.sin(a) * .15, -a, -Math.cos(a) * .15) }); b.shape('cone4', V(x - Math.cos(a) * .02, T + .18, z - Math.sin(a) * .02), V(.01, .06, .01), C('#3e4430')); }
    person(b, BX - .25, BZ - .05, 2); bar(b, V(BX - .23, T + .07, BZ - .05), V(BX - .16, T + .1, BZ - .02), .003, '#8a6a48');
    busy.push({ x: BX, z: BZ, r: .3 });
    // la palapa de la fonda con las mesas
    const PX = .95, PZ = .45;
    for (const [dx, dz] of [[-.25, -.18], [.25, -.18], [-.25, .18], [.25, .18]]) b.shape('cyl6', V(PX + dx, T, PZ + dz), V(.012, .24, .012), C('#7a5a3a'));
    b.shape('cone4', V(PX, T + .24, PZ), V(.82, .16, .6), C('#c8a458'));
    for (const [x, z, i] of [[PX - .12, PZ, 0], [PX + .14, PZ + .05, 2]]) { b.shape('box', V(x, T, z), V(.16, .05, .1), C(['#e8433a', '#2fa3d9', '#f2c230'][i])); for (const sd of [-1, 1]) person(b, x, z + sd * .09, i + sd + 3, .01); for (let k = 0; k < 2; k++) b.shape('box', V(x - .03 + k * .06, T + .052, z), V(.05, .006, .014), C('#4a5038')); }
    busy.push({ x: PX, z: PZ, r: .35 });
    // el río: el cayuco con su pescador y unas garzas en la orilla
    for (const [x, z, a] of [[1.4, 1.4, 1.0], [.3, 1.9, .4]]) if (agua(x, z) && inT3(x, z, .12)) cayuco(b, x, YW + .01, z, a, 1);
    for (const [x, z] of puntos3(.18, r)) if (agua(x, z) && junto(at, x, z, 'town', .15) && r() < .2) garza(b, x, YW, z, r() * 6);
    gente(b, r, 6, () => { const x = r() * 1.6, z = .2 + r() * 1.2; return hits(busy, x, z, .02) || at(x, z) !== 'town' ? null : [x, z]; });
    orilla3(b, r, busy, (x, z) => at(x, z) === 'jungle' || (at(x, z) === 'town' && x < -.05), { keep: .7, palmas: .2 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Jícaras talladas (rincón de 3) =====================
  // El taller manda: el corredor de la casa del artesano con su mesa, él tallando una jícara, y las jícaras labradas
  // y pintadas de rojo y negro en los estantes y secándose al sol en el petate; al lado el árbol de jícaro con sus
  // frutos redondos y verdes pegados a las ramas; casas y árboles sueltos alrededor.
  function jicaras3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10130);
    const W = cunas(T3, lado(T3, TP, (x, z) => Math.hypot(x - .5, z - .87) < .75 ? 'town' : 'grass'));
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 10130, W.piso);
    const busy = [], JIC = ['#b8322a', '#2a2420', '#e8b020', '#5a8a3e'];
    // la casa con su corredor
    const HX = .5, HZ = .35;
    b.shape('box', V(HX, T, HZ), V(.6, .2, .3), C('#f6f2e8')); b.shape('box', V(HX, T, HZ), V(.604, .04, .304), C('#b8322a'));
    b.gable(HX, T + .2, HZ + .06, .66, .48, .12, C('#c0553a'));
    for (const sd of [-1, 0, 1]) b.shape('cyl6', V(HX + sd * .27, T, HZ + .27), V(.012, .2, .012), C('#7a5a3a'));
    busy.push({ x: HX, z: HZ + .1, r: .4 });
    // la mesa del artesano y él tallando
    const MX = HX - .1, MZ = HZ + .38;
    b.shape('box', V(MX, T + .05, MZ), V(.24, .012, .12), C('#a07a4a')); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(MX + u * .1, T, MZ + v * .04), V(.01, .05, .01), C('#6e5238'));
    person(b, MX, MZ - .1, 3); for (let k = 0; k < 3; k++) b.shape('ico1', V(MX - .06 + k * .06, T + .072, MZ + .02), V(.025, .016, .025), C(JIC[k]));
    // los estantes con jícaras
    for (const sd of [-1, 1]) { const x = HX + sd * .2, z = HZ + .17; for (let y = 0; y < 3; y++) { b.shape('box', V(x, T + .03 + y * .05, z), V(.16, .006, .05), C('#8a6040')); for (let k = 0; k < 3; k++) b.shape('ico1', V(x - .05 + k * .05, T + .05 + y * .05, z), V(.018, .014, .018), C(JIC[(k + y + (sd > 0)) % 4])); } }
    // el petate con jícaras secándose al sol
    const SX = .9, SZ = 1.15; b.shape('box', V(SX, T, SZ), V(.42, .006, .3), C('#d8c08a'), { rot: E(0, .3, 0) });
    for (let k = 0; k < 12; k++) b.shape('ico1', V(SX - .15 + (k % 4) * .1, T + .012, SZ - .09 + Math.floor(k / 4) * .09), V(.03, .018, .03), C(k % 3 ? JIC[k % 4] : '#c8a868'));
    person(b, SX + .25, SZ - .1, 2); busy.push({ x: SX, z: SZ, r: .28 });
    // el árbol de jícaro con sus frutos
    const JX = .05, JZ = 1.2;
    { const o = b.role; b.role = 2.3; b.shape('trunk', V(JX, T, JZ), V(.03, .22, .03), C('#6a5040')); for (let k = 0; k < 4; k++) { const a = k * 1.6; bar(b, V(JX, T + .18, JZ), V(JX + Math.cos(a) * .2, T + .3, JZ + Math.sin(a) * .2), .012, '#6a5040'); b.shape('oct1', V(JX + Math.cos(a) * .2, T + .32, JZ + Math.sin(a) * .2), V(.1, .05, .1), C('#5f8a44'), { sway: .3 }); } b.role = o; }
    for (let k = 0; k < 9; k++) { const a = r() * 6.283, d = .05 + r() * .15; b.shape('oct1', V(JX + Math.cos(a) * d, T + .14 + r() * .12, JZ + Math.sin(a) * d), V(.032, .032, .032), C('#7fa04a')); }
    busy.push({ x: JX, z: JZ, r: .25 });
    gente(b, r, 6, () => { const x = r() * 1.5, z = .7 + r() * 1.0; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    fill3(b, r, busy, { step: .3, keep: .5, m: .08, test: (x, z) => Math.hypot(x - .5, z - .87) > .8 && r() < mancha(x, z) + .2, plant: (x, z) => { if (r() < .25) casaRoja(b, x, z, Math.atan2(.5 - x, .87 - z), .2, .13); else if (r() < .4) palm(b, x, T, z, 1.2, r, false); else parkTree(b, x, z, .9, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Puesto de pozol (rincón de 3) =====================
  // El puesto manda: bajo el árbol grande de sombra, la pozolera con su mesa, los cántaros de barro y la batea donde
  // deshace la bola de masa con cacao; las jícaras de pozol servidas; la gente sentada en las bancas tomando, un
  // triciclo; casas sueltas alrededor.
  function pozol3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10140);
    const W = cunas(T3, lado(T3, TP, (x, z) => Math.hypot(x - .5, z - .87) < .8 ? 'town' : 'grass'));
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 10140, W.piso);
    const busy = [];
    // el árbol grande de sombra
    const AX = .55, AZ = .75;
    laurel(b, AX, AZ, 2.6, r); busy.push({ x: AX, z: AZ, r: .1 });
    // la mesa del puesto con los cántaros, la batea y las jícaras
    const MX = .65, MZ = 1.05;
    b.shape('box', V(MX, T, MZ), V(.34, .07, .14), C('#a07a4a')); b.shape('box', V(MX, T + .07, MZ), V(.36, .006, .16), C('#f2efe6'));
    for (let k = 0; k < 3; k++) { const x = MX - .12 + k * .12; b.shape('ico1', V(x, T + .1, MZ - .02), V(.04, .045, .04), C('#b8643a')); b.shape('cyl12', V(x, T + .13, MZ - .02), V(.018, .025, .018), C('#a85a34')); }
    b.shape('cyl12', V(MX + .25, T, MZ + .02), V(.08, .05, .08), C('#c8a868')); b.shape('cyl12', V(MX + .25, T + .045, MZ + .02), V(.07, .006, .07), C('#8a5a3a'));
    mestiza(b, MX + .25, MZ - .1, 2);
    for (let k = 0; k < 5; k++) { b.shape('ico1', V(MX - .14 + k * .06, T + .085, MZ + .05), V(.022, .012, .022), C('#b8322a')); b.shape('cyl12', V(MX - .14 + k * .06, T + .09, MZ + .05), V(.017, .004, .017), C('#8a5a3a')); }
    busy.push({ x: MX + .05, z: MZ, r: .28 });
    // las bancas con la gente tomando pozol y el triciclo
    for (const [x, z, a] of [[.15, .6, .4], [.95, .5, -.5], [.25, 1.35, 1.2]]) { banca(b, x, z, a); for (const sd of [-1, 1]) person(b, x + Math.cos(a) * sd * .035, z - Math.sin(a) * sd * .035, Math.floor(r() * 6), .02); busy.push({ x, z, r: .1 }); }
    { const x = 1.3, z = 1.05, a = .6; b.shape('box', V(x, T + .02, z), V(.1, .06, .08), C('#2f7a4a'), { rot: E(0, a, 0) }); for (const [u, v] of [[0, .1], [-.04, -.03], [.04, -.03]]) b.shape('cyl12', V(x + Math.cos(a) * u + Math.sin(a) * v, T + .02, z - Math.sin(a) * u + Math.cos(a) * v), V(.02, .004, .02), C('#2a2a2a'), { rot: E2(0, a, Math.PI / 2) }); busy.push({ x, z, r: .1 }); }
    gente(b, r, 6, () => { const x = r() * 1.5, z = .3 + r() * 1.3; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    fill3(b, r, busy, { step: .3, keep: .5, m: .08, test: (x, z) => Math.hypot(x - .5, z - .87) > .75 && r() < mancha(x, z) + .2, plant: (x, z) => { if (r() < .35) casaRoja(b, x, z, Math.atan2(.5 - x, .87 - z), .2, .13); else if (r() < .4) palm(b, x, T, z, 1.2, r, false); else parkTree(b, x, z, .9, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cayucos en el pantano (rincón de 3) =====================
  // Los cayucos mandan: en el agua quieta del pantano, los pescadores en sus cayucos, uno aventando la atarraya
  // abierta en el aire; los manchones de popal y tular, el lirio con flor morada, las garzas; en la esquina del
  // noreste, la orilla con unos mangles.
  function cayucos3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10150);
    const OWN = SIDE('water', 'water', 'water', 'water', 'water', 'jungle');
    const W = cunas(T3, lado(T3, OWN, () => 'water')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(OWN)), 10150, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    rio(b, r, at, puntos3(.24, r), 'water', .55);
    // el que avienta la atarraya
    const AX = .55, AZ = .95;
    cayuco(b, AX, YW + .01, AZ, .5, 0); person(b, AX, AZ, 3, YW - T); 
    b.shape('cone8', V(AX - .12, YW + .02, AZ - .08), V(.16, .12, .16), C('#e8e4d8'), { rot: E(Math.PI, 0, 0) });
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; b.shape('oct1', V(AX - .12 + Math.cos(a) * .16, YW - .1 + .02, AZ - .08 + Math.sin(a) * .16), V(.008, .008, .008), C('#6a6a6a')); }
    bar(b, V(AX, T + YW - T + .1, AZ), V(AX - .12, YW + .14, AZ - .08), .0015, '#d8d4c8');
    busy.push({ x: AX, z: AZ, r: .25 });
    for (const [x, z, a, n] of [[1.2, .6, 2.0, 2], [.15, 1.55, 1.2, 1]]) if (inT3(x, z, .15)) { cayuco(b, x, YW + .01, z, a, n); busy.push({ x, z, r: .15 }); }
    // los manchones de popal y tular, el lirio y las garzas
    for (const [x, z] of puntos3(.15, r)) { if (!agua(x, z) || hits(busy, x, z)) continue; const m = mancha(x, z) * (inT3(x, z, .3) ? 1 : .6), t = r();
      if (t < m * .45) { tule(b, x, YW - .01, z, 1.1, r); busy.push({ x, z, r: .07 }); }
      else if (t < m * .55) for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (r() - .5) * .08, YW + .006, z + (r() - .5) * .08), V(.022, .008, .022), C(k ? '#4f8a3e' : '#b48ad8'));
      else if (t < m * .6) garza(b, x, YW, z, r() * 6); }
    // la orilla del noreste con mangles
    for (const [x, z] of puntos3(.14, r)) if (!agua(x, z) && !hits(busy, x, z) && r() < .6) { mangrove(b, x, T - .02, z, 1.2, r); busy.push({ x, z, r: .08 }); }
    g.add(mesh(b));
    return g;
  }


  return {
    tab_laventa7: { name: 'Parque-Museo La Venta · 7', cells: FLOWER7, make: laventa7 },
    tab_centla7: { name: 'Pantanos de Centla · 7', cells: FLOWER7, make: centla7 },
    tab_comalcalco7: { name: 'Comalcalco · 7', cells: FLOWER7, make: comalcalco7 },
    tab_catedral7: { name: 'Catedral del Señor de Tabasco · 7', cells: FLOWER7, make: catedral7 },
    tab_torre7: { name: 'Torre del Caballero · 7', cells: FLOWER7, make: torre7 },
    tab_yumka7: { name: 'Yumká · 7', cells: FLOWER7, make: yumka7 },
    tab_cocona7: { name: 'Grutas de Coconá · 7', cells: FLOWER7, make: cocona7 },
    tab_aguablanca7: { name: 'Cascadas de Agua Blanca · 7', cells: FLOWER7, make: aguablanca7 },
    tab_usumacinta7: { name: 'Boca del Cerro · 7', cells: FLOWER7, make: usumacinta7 },
    tab_pomona7: { name: 'Pomoná · 7', cells: FLOWER7, make: pomona7 },
    tab_kolem7: { name: 'Kolem Jaa · 7', cells: FLOWER7, make: kolem7 },
    tab_tapijulapa7: { name: 'Tapijulapa · 7', cells: FLOWER7, make: tapijulapa7 },
    tab_villaluz7: { name: 'Villa Luz · 7', cells: FLOWER7, make: villaluz7 },
    tab_ilusiones7: { name: 'Laguna de las Ilusiones · 7', cells: FLOWER7, make: ilusiones7 },
    tab_chiltepec7: { name: 'Playa de Chiltepec · 7', cells: FLOWER7, make: chiltepec7 },
    tab_cacao3: { name: 'Hacienda cacaotera · 3', cells: T3, make: cacao3 },
    tab_platanar3: { name: 'Platanar · 3', cells: T3, make: platanar3 },
    tab_peje3: { name: 'Pejelagarto asado · 3', cells: T3, make: peje3 },
    tab_jicaras3: { name: 'Jícaras talladas · 3', cells: T3, make: jicaras3 },
    tab_pozol3: { name: 'Puesto de pozol · 3', cells: T3, make: pozol3 },
    tab_cayucos3: { name: 'Cayucos en el pantano · 3', cells: T3, make: cayucos3 },
  };
}
