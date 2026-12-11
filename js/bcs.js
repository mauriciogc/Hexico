// Un solo archivo por estado (11 dic): aquí están todas las joyas y rincones de Baja California Sur, hechos a mano
// (joyas de 7, rincones de 3; ids de estados-piezas.js con su huella: bcs_arco7, bcs_datiles3…). La península entre
// dos mares: el Arco de Cabo San Lucas, las ballenas grises de San Ignacio, las playas turquesa de La Paz, las islas
// de roca roja, el arrecife de Cabo Pulmo; las misiones de piedra, los oasis de palmas datileras, la sierra de pinos
// y el desierto de cardones. El monumento manda, con espacio abierto y gente; la pieza va llena pero sin relleno
// diminuto y apretado (la tinta solo marca siluetas); orillas que no se notan. Herramientas comunes en mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { palm, palapa, foam, fir, nopal, barrel, saguaro, mangrove } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste (los tramos de engine.js)
const SIDE = (...t) => k => t[k];
const TP = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const DESIERTO = SIDE('desert', 'desert', 'grass', 'desert', 'desert', 'field');
const COSTA = SIDE('beach', 'beach', 'beach', 'beach', 'grass', 'beach');
const PLAYA = SIDE('beach', 'beach', 'beach', 'beach', 'beach', 'beach');
const BOSQUE = SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass');
const MONTE = SIDE('grass', 'forest', 'grass', 'forest', 'grass', 'grass');
const DATILES = SIDE('water', 'water', 'desert', 'grass', 'desert', 'town');
const SALINA = SIDE('beach', 'beach', 'desert', 'desert', 'beach', 'beach');
const GRANITO = ['#c8b8a0', '#b8a890', '#d4c4ac', '#a89880']; // la roca de granito del Cabo
const ROJA = ['#b8644a', '#c8785a', '#a85a42', '#d08a68', '#985040']; // los acantilados rojos de las islas
const ENCAL = ['#f6f2e8', '#efe8da', '#f2e6cc', '#e8dcc4'];
const TURQ = ['#8ae0d8', '#6ad0d0', '#4ab8c8', '#3aa0c0', '#2f88b0']; // de lo bajito a lo hondo
const OSCURO = '#3a2e26';
const COLOR = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#e84a8a', '#9b59b6', '#fbf6ec'];

export function bcsPiezas(K) {
  const { T, mesh, floorBlend, person, strip, parkTree } = K;
  const { inF, hits, outerOf, grove, busyLine, humo, banca, iglesia, kiosko, fuente, stall, arcos, globero, T3, inT3, out3, fill3, gente,
    cunas, conMar, puntos, puntos3, YW, YB, sombrilla, mancha, ondula, lado, lancha, garza, pelicano,
    junto, pacifico, estero, roca, pena, volando, casaTeja, tabla, nadador, paseo, organo, mezquite } = manoKit(K);

  // ---------- reusables de Baja California Sur ----------
  const ocotillo = (b, r, x, z, s = 1, y = T) => { for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28 + r(); bar(b, V(x, y, z), V(x + Math.cos(a) * .06 * s, y + (.2 + r() * .08) * s, z + Math.sin(a) * .06 * s), .004 * s, '#6a6a48'); } };
  const paloVerde = (b, r, x, z, s = 1, y = T) => { b.shape('trunk', V(x, y, z), V(.012 * s, .1 * s, .012 * s), C('#8aa858')); for (let k = 0; k < 4; k++) { const a = k * 1.6 + r(); b.shape('oct1', V(x + Math.cos(a) * .05 * s, y + (.12 + r() * .04) * s, z + Math.sin(a) * .05 * s), V(.07 * s, .035 * s, .06 * s), C(['#a8b860', '#b8c470', '#98a858'][k % 3]), { sway: .3 }); } };
  // palma datilera: tronco con escamas y su copa de hojas largas con los racimos de dátil
  const datilera = (b, r, x, z, s = 1, y = T) => { b.shape('cyl6', V(x, y, z), V(.02 * s, .42 * s, .02 * s), C('#8a6e4a')); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283 + r() * .3; b.shape('cone4', V(x, y + .42 * s, z), V(.032 * s, .17 * s, .006 * s), C(['#6a8a4a', '#7a9a52', '#5a7a40'][k % 3]), { rot: E(Math.sin(a) * 1.9, 0, -Math.cos(a) * 1.9), sway: 1.1 }); } b.shape('cone4', V(x, y + .38 * s, z + .02 * s), V(.02 * s, .05 * s, .02 * s), C('#c8843a'), { rot: E(Math.PI, 0, 0) }); };
  const planta = (b, r, busy, at, yy) => (x, z) => {
    const y = typeof yy === 'function' ? yy(x, z) : yy, t = at ? at(x, z) : 'grass';
    if (t === 'desert') { const u = r(); if (u < .25) saguaro(b, x, y, z, 1.4 + r() * .4, r); else if (u < .42) ocotillo(b, r, x, z, 1.2, y); else if (u < .58) paloVerde(b, r, x, z, 1.3, y); else if (u < .7) barrel(b, x, y, z, 1.2, r); else if (u < .8) organo(b, r, x, z, 1.0, y); else return; }
    else if (t === 'beach') { if (r() < .4) palm(b, x, YB, z, 1.2 + r() * .3, r); else return; }
    else if (t === 'forest') { if (r() < .6) fir(b, x, y, z, 1.5 + r() * .3, r); else tree(b, x, y, z, 1.9, r, '#5a7a40'); }
    else if (t === 'field') { if (r() < .4) mezquite(b, r, x, z, 1.2, y); else return; }
    else if (t === 'water' || t === 'sea') return;
    else if (t === 'town') { if (r() < .5) casona(b, r, x, z, Math.atan2(-x, -z), { y }); else palm(b, x, y, z, 1.3, r); }
    else { if (r() < .4) paloVerde(b, r, x, z, 1.3, y); else if (r() < .3) mezquite(b, r, x, z, 1.2, y); else return; }
    busy.push({ x, z, r: .11 });
  };
  const orilla = (b, r, busy, test, { at = null, keep = .6, y = T, m = .05, step = .26 } = {}) => grove(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const orilla3 = (b, r, busy, test, { at = null, keep = .6, y = T, m = .06, step = .26 } = {}) => fill3(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inT3(x, z, .35) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const sierra = (b, x, z, R, n, dh, { sq = .8, cols = null, y0 = T - .02 } = {}) => {
    const CO = cols || ['#a8987a', '#9e8e72', '#94846a', '#8a7a62', '#807058'];
    const RI = i => R * (1 - i / n * .8);
    for (let i = 0; i < n; i++) b.shape('cyl12', V(x, y0 + i * dh, z), V(RI(i), dh + .02, RI(i) * sq), C(CO[Math.min(CO.length - 1, Math.round(i / Math.max(1, n - 1) * (CO.length - 1)))]));
    return (px, pz) => { const d = Math.hypot(px - x, (pz - z) / sq); let k = 0; for (let i = 0; i < n; i++) if (RI(i) > d) k = i + 1; return k ? y0 - T + k * dh : 0; };
  };
  const duna = (b, x, z, rx, rz, h, a, col, col2) => { b.shape('ico2', V(x, T - .02, z), V(rx, h, rz), C(col), { rot: E(0, a, 0) }); b.shape('ico2', V(x + Math.cos(a) * rx * .15, T - .02 + h * .25, z - Math.sin(a) * rx * .15), V(rx * .7, h * .78, rz * .45), C(col2), { rot: E(0, a, 0) }); };
  const casona = (b, r, x, z, a, { w = .24, d = .2, h = .17, y = T, col = null } = {}) => { const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0), f = d / 2 + .003; b.shape('box', V(x, y - .02, z), V(w, h + .02, d), C(col || ENCAL[Math.floor(r() * 4)]), { rot: R }); b.shape('box', V(x, y + h, z), V(w + .012, .025, d + .012), C('#d8ccb4'), { rot: R }); b.shape('box', V(x + s * f - c * w * .22, y, z + c * f + s * w * .22), V(.05, .12, .004), C('#6a4428'), { rot: R }); b.shape('box', V(x + s * f + c * w * .2, y + .05, z + c * f - s * w * .2), V(.045, .07, .004), C('#2a2e36'), { rot: R }); };
  // mar turquesa: más claro en lo bajito junto a la arena, más hondo lejos
  const turquesa = (b, r, at, pts = puntos) => { for (const [x, z] of pts(.28, r)) { if (at(x, z) !== 'sea') continue; const k = junto(at, x, z, 'beach', .25) ? 0 : junto(at, x, z, 'beach', .5) ? 1 : junto(at, x, z, 'beach', .8) ? 2 : 3 + (r() < .4 ? 1 : 0); if (r() < .6) b.shape('cyl6', V(x, YW + .002, z), V(.2 + r() * .08, .003, .16 + r() * .06), C(TURQ[k])); } for (const [x, z] of pts(.15, r)) if (at(x, z) === 'sea' && junto(at, x, z, 'beach', .16) && r() < .5) foam(b, x, YW + .004, z, .08, r() * .5); };
  const lobo = (b, x, y, z, a) => { b.shape('oct1', V(x, y + .015, z), V(.02, .016, .045), C('#6a5a4a'), { rot: E(0, a, 0) }); b.shape('oct1', V(x + Math.sin(a) * .035, y + .035, z + Math.cos(a) * .035), V(.012, .014, .014), C('#6a5a4a')); };
  const velero = (b, x, z, a, col = '#fbfaf6') => { b.shape('box', V(x, YW + .005, z), V(.05, .025, .16), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .02, z), V(.005, .26, .005), C('#d8d8d0')); b.shape('cone4', V(x - Math.cos(a) * .045, YW + .04, z + Math.sin(a) * .045), V(.006, .24, .08), C(col), { rot: E(0, a, 0) }); };
  const yate = (b, x, z, a) => { const s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x, YW - .01, z), V(.12, .06, .36), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('cone4', V(x + s * .21, YW - .01, z + c * .21), V(.085, .1, .045), C('#fbfaf6'), { rot: E(Math.PI / 2, a, 0) }); b.shape('box', V(x + s * .03, YW + .05, z + c * .03), V(.1, .07, .14), C('#f2efe6'), { rot: E(0, a, 0) }); b.shape('box', V(x + s * .03, YW + .12, z + c * .03), V(.11, .008, .16), C('#2a4a6a'), { rot: E(0, a, 0) }); };

  // ===================== Arco de Cabo San Lucas =====================
  // El arco manda: el final de la península, la cresta de granito que entra al mar en bloques y peñas, y en su punta
  // El Arco de roca abierto sobre el agua, con el mar pasando por debajo; la Playa del Amor escondida entre las rocas;
  // los lobos marinos echados en las peñas, los pelícanos; las lanchas de fondo de cristal y los veleros alrededor.
  function arco7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14700);
    // la cresta de granito: de atrás a la izquierda hacia el frente a la derecha
    const A = -.7, ca = Math.cos(A), sa = Math.sin(A), u = (x, z) => x * ca + z * sa, v = (x, z) => -x * sa + z * ca;
    const cresta = (x, z) => { const t = u(x, z), w = .45 - Math.max(0, t) * .12; return t > -2.6 && t < .5 && Math.abs(v(x, z)) < w; };
    const W = cunas(FLOWER7, (x, z) => cresta(x, z) ? 'beach' : 'sea'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, PLAYA, W.piso), 14700, W.piso);
    const busy = [], mar = (x, z) => !cresta(x, z);
    turquesa(b, r, at);
    const P = (t, s) => [t * ca - s * sa, t * sa + s * ca];
    // los bloques de granito de la cresta, más altos en medio, con la cala de la Playa del Amor
    for (const [x, z] of puntos(.17, r)) { if (!cresta(x, z)) continue; const t = u(x, z), s = v(x, z); if (t > .55) continue; if (t > -.6 && t < -.1 && s > 0) { b.shape('cyl6', V(x, YB - .01, z), V(.1, .02, .09), C('#f0e2c0')); continue; } const h = .2 + Math.max(0, .5 - Math.abs(s)) * .6 + Math.sin(t * 2.5) * .12 + r() * .08; b.shape('ico1', V(x, YW - .03, z), V(.12, h + T - YW, .11), C(GRANITO[Math.floor(r() * 4)]), { rot: E(0, r() * 3, 0) }); }
    for (let k = 0; k < 5; k++) { const [x, z] = P(-.5 + k * .08, .2); person(b, x, z, k, YB - T); }
    // El Arco en la punta, EN EL MAR (rehecho 11 dic por nota: «falta el arco y va en el mar»): la cresta termina antes
    // y la última peña se queda sola en el agua; es alta y está abierta de lado a lado (de frente a la cámara) con el
    // mar pasando por debajo del hueco; la bóveda en curva, la cima con su copete y la espuma alrededor
    const [AX, AZ] = P(1.0, .05), AW = .34, AH = .62, PW = .17, HH = .3;
    for (const sd of [-1, 1]) { const px = AX + sd * (AW / 2 + PW / 2); b.shape('box', V(px, YW - .04, AZ), V(PW, AH + T - YW, .3), C(GRANITO[sd > 0 ? 0 : 2])); b.shape('ico1', V(px + sd * .07, YW - .04, AZ + .03), V(.1, .18, .15), C(GRANITO[3])); }
    for (let k = 0; k <= 10; k++) { const a = Math.PI * k / 10, x = AX - Math.cos(a) * AW / 2, y = YW + HH + Math.sin(a) * .1; b.shape('box', V(x, y, AZ), V(.07, .07, .3), C(GRANITO[k % 4]), { rot: E(0, 0, a - Math.PI / 2) }); }
    b.shape('box', V(AX, YW + HH + .08, AZ), V(AW + .02, T + AH - YW - HH - .08, .3), C(GRANITO[1]));
    b.shape('ico1', V(AX, T + AH, AZ), V(AW / 2 + PW + .02, .1, .17), C(GRANITO[2])); b.shape('ico1', V(AX - .08, T + AH + .08, AZ), V(.13, .09, .11), C(GRANITO[0]));
    for (let k = 0; k < 4; k++) b.shape('cyl6', V(AX - .12 + k * .08, YW + .004, AZ), V(.05, .003, .2), C(TURQ[2 + (k % 2)]));
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; foam(b, AX + Math.cos(a) * (AW / 2 + PW + .08), YW + .004, AZ + Math.sin(a) * .22, .09, a + 1.57); }
    for (const sd of [-1, 1]) roca(b, r, AX + sd * (AW / 2 + PW + .15), AZ + .12, 1.2);
    busy.push({ x: AX, z: AZ, r: .45 });
    // los lobos marinos en las peñas y los pelícanos
    for (let k = 0; k < 9; k++) { const [x, z] = P(.3 + k * .07, -.45 + (k % 2) * .05); lobo(b, x, YW + .04, z, r() * 6); }
    for (let k = 0; k < 5; k++) { const [x, z] = P(-1.4 + k * .3, .1); pelicano(b, x, T + .25, z, r() * 6); }
    for (let i = 0; i < 6; i++) volando(b, -1 + r() * 2, T + .6 + r() * .3, -1 + r() * 2, r() * 6, '#fbfaf6');
    // las lanchas de fondo de cristal y los veleros alrededor
    for (const [x, z, a, col] of [[1.2, 1.2, .5, '#fbfaf6'], [-.6, 1.5, 1.2, '#2fa3d9'], [1.8, -.3, 2.2, '#f2c230']]) if (mar(x, z) && inF(x, z, .15)) paseo(b, x, z, a, col, 3);
    for (const [x, z, a] of [[-1.5, .6, .3], [.3, 1.9, .6], [-1.8, -1.0, .2]]) if (mar(x, z) && inF(x, z, .12)) velero(b, x, z, a);
    g.add(mesh(b));
    return g;
  }

  // ===================== Laguna San Ignacio =====================
  // Las ballenas mandan: en la laguna quieta, las ballenas grises con sus lomos manchados asomando, una madre con su
  // ballenato junto a la panga, la cola en el aire de otra y los chorros de vapor; los turistas en las pangas
  // estirando la mano para tocarlas; la barra de arena con sus dunas y el manglar en la orilla; las aves.
  function sanignacio7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14710);
    const barra = (x, z) => x + z * .3 < -1.3;
    const W = cunas(FLOWER7, (x, z) => barra(x, z) ? 'beach' : 'sea'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, PLAYA, W.piso), 14710, W.piso);
    const busy = [], mar = (x, z) => !barra(x, z);
    for (const [x, z] of puntos(.3, r)) if (mar(x, z) && r() < .55) b.shape('cyl6', V(x, YW + .003, z), V(.2, .003, .15), C(['#5a9aa0', '#4a8a94', '#6aa8ac'][Math.floor(r() * 3)]));
    // la ballena gris: el lomo manchado que asoma, la cabeza, el chorro; o la cola en el aire
    const ballena = (x, z, a, s = 1, chorro = true) => { const sn = Math.sin(a), c = Math.cos(a); b.shape('oct1', V(x, YW, z), V(.1 * s, .05 * s, .3 * s), C('#6a7078'), { rot: E(0, a, 0) }); for (let k = 0; k < 5; k++) b.shape('oct1', V(x + sn * (-.1 + k * .05) * s + (r() - .5) * .04 * s, YW + .04 * s, z + c * (-.1 + k * .05) * s), V(.015 * s, .006, .015 * s), C('#c8ccd0')); b.shape('oct1', V(x + sn * .24 * s, YW - .005, z + c * .24 * s), V(.06 * s, .035 * s, .1 * s), C('#5e646c'), { rot: E(0, a, 0) }); if (chorro) for (let k = 0; k < 3; k++) b.shape('oct1', V(x + sn * .18 * s, YW + .08 + k * .05, z + c * .18 * s), V(.02 + k * .012, .025, .02 + k * .01), C('#f2f6f8')); foam(b, x, YW + .004, z, .25 * s, a + Math.PI / 2); };
    const cola = (x, z, a) => { b.shape('box', V(x, YW + .05, z), V(.04, .12, .05), C('#5e646c'), { rot: E(0, a, 0) }); for (const sd of [-1, 1]) b.shape('box', V(x + Math.cos(a) * sd * .07, YW + .14, z - Math.sin(a) * sd * .07), V(.12, .012, .06), C('#5e646c'), { rot: E(0, a, sd * .3) }); foam(b, x, YW + .004, z, .14, a); };
    // la panga con los turistas estirando la mano y la madre con su ballenato junto
    const PX = .3, PZ = .5, PA = .3;
    lancha(b, PX, YW + .012, PZ, PA, '#fbfaf6', 0); for (let k = 0; k < 5; k++) { const o = (k - 2) * .045; person(b, PX + Math.sin(PA) * o, PZ + Math.cos(PA) * o, k, YW - T + .004); b.shape('box', V(PX + Math.sin(PA) * o, YW + .04, PZ + Math.cos(PA) * o), V(.024, .02, .016), C('#f07a1a'), { rot: E(0, PA, 0) }); } bar(b, V(PX + .03, YW + .05, PZ + .02), V(PX + .1, YW + .03, PZ + .06), .004, '#c9926a');
    ballena(PX + .25, PZ + .1, PA + .2, 1.2); ballena(PX + .2, PZ + .4, PA + .1, .6, false);
    busy.push({ x: PX, z: PZ, r: .4 });
    ballena(-.4, -.6, 1.2, 1.1); cola(1.2, -.5, .6); ballena(1.3, 1.3, -.4, 1.0); ballena(-.5, 1.5, .8, .9, false);
    for (const [x, z, a] of [[-.9, .3, 1.0], [1.5, .2, 2.3]]) if (mar(x, z) && inF(x, z, .14)) { lancha(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 6)], 0); for (let k = 0; k < 4; k++) { const o = (k - 1.5) * .045; person(b, x + Math.sin(a) * o, z + Math.cos(a) * o, k, YW - T + .004); } }
    // la barra de arena con sus dunas, el manglar en la orilla y las aves
    for (const [x, z] of puntos(.22, r)) { if (!barra(x, z) || !inF(x, z, .04)) continue; if (r() < .4) b.shape('ico1', V(x, YB - .02, z), V(.15, .06, .11), C('#ecdcb0')); else if (r() < .3) mangrove(b, x, YB, z, 1.2, r); }
    for (let k = 0; k < 6; k++) { const x = -1.2 + r() * .4, z = -.4 + r() * 1.5; if (mar(x, z) && inF(x, z, .05)) garza(b, x, YW, z, r() * 6); }
    for (let i = 0; i < 9; i++) volando(b, -1.5 + r() * 3, T + .5 + r() * .3, -1.5 + r() * 3, r() * 6, i % 3 ? '#fbfaf6' : '#26262c');
    g.add(mesh(b));
    return g;
  }

  // ===================== Playa Balandra =====================
  // La playa manda: la bahía de agua bajita y transparente, turquesa clarísimo, que se puede cruzar caminando, con
  // sus barras de arena blanca; en la orilla, El Hongo, la roca roja en forma de hongo parada en su pie angosto; los
  // cerros de roca rojiza que encierran la bahía; la gente caminando con el agua a las rodillas y los kayaks.
  function balandra7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14720);
    const orZ = x => -.3 + Math.sin(x * 1.2) * .15;
    const barras = (x, z) => Math.hypot((x + .6) / .5, (z - .6) / .2) < 1 || Math.hypot((x - .8) / .45, (z - 1.1) / .18) < 1;
    const dentro = (x, z) => z > orZ(x) + .05 && !barras(x, z) ? 'sea' : z < -1.3 ? 'desert' : 'beach';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 14720, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    // el agua bajita turquesa clarísimo y las barras de arena blanca
    for (const [x, z] of puntos(.26, r)) { if (!mar(x, z)) continue; const d = z - orZ(x); if (r() < .6) b.shape('cyl6', V(x, YW + .003, z), V(.2, .003, .16), C(TURQ[Math.min(4, Math.floor(d * 1.5))])); }
    for (const [x, z] of puntos(.16, r)) if (barras(x, z) && inF(x, z, .02)) b.shape('cyl6', V(x, YW + .006, z), V(.12, .006, .1), C('#f6f0de'));
    // los cerros de roca rojiza que encierran la bahía
    const h1 = sierra(b, -1.5, -1.2, .9, 7, .12, { sq: .8, cols: ROJA }), h2 = sierra(b, 1.4, -1.0, .85, 6, .12, { sq: .8, cols: ROJA });
    const hy = (x, z) => Math.max(h1(x, z), h2(x, z));
    busy.push({ x: -1.5, z: -1.2, r: .75 }, { x: 1.4, z: -1.0, r: .7 });
    // El Hongo: la roca roja en su pie angosto
    const HX = 1.65, HZ = .1; b.shape('cyl12', V(HX, YB - .02, HZ), V(.1, .06, .1), C(ROJA[4])); b.shape('cone6', V(HX, YB + .03, HZ), V(.06, .14, .06), C(ROJA[2]), { rot: E(Math.PI, 0, 0) }); b.shape('cyl12', V(HX, YB + .03, HZ), V(.04, .13, .04), C(ROJA[2])); b.shape('ico2', V(HX, YB + .2, HZ), V(.2, .1, .17), C(ROJA[0])); b.shape('ico2', V(HX + .03, YB + .24, HZ), V(.14, .06, .12), C(ROJA[3]));
    for (let k = 0; k < 4; k++) person(b, HX - .25 + k * .06, HZ + .25, k, YB - T);
    busy.push({ x: HX, z: HZ, r: .25 });
    // la gente caminando con el agua a las rodillas, los kayaks y las sombrillas
    for (let k = 0; k < 14; k++) { const x = -1.5 + r() * 3, z = orZ(x) + .2 + r() * 1.3; if (!inF(x, z, .1) || hits(busy, x, z)) continue; if (mar(x, z)) { person(b, x, z, k, YW - T - .02); } else person(b, x, z, k, YB - T); }
    for (const [x, z, a] of [[-.2, 1.5, .4], [.1, 1.7, .3], [1.1, 1.6, -.4]]) if (mar(x, z) && inF(x, z, .1)) { b.shape('box', V(x, YW + .006, z), V(.035, .02, .17), C(COLOR[Math.floor(r() * 6)]), { rot: E(0, a, 0) }); person(b, x, z, 2, YW - T); }
    for (const [x, z] of puntos(.3, r)) { if (at(x, z) !== 'beach' || hits(busy, x, z) || barras(x, z) || r() < .7) continue; sombrilla(b, x, z, Math.floor(r() * 6)); }
    orilla(b, r, busy, (x, z) => at(x, z) === 'desert' && hy(x, z) < .05 && !hits(busy, x, z, .03), { at, keep: .5 });
    for (const [x, z] of puntos(.3, r)) { const h = hy(x, z); if (h < .1 || r() < .6) continue; saguaro(b, x, T + h - .02, z, 1.0, r); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Misión de Loreto =====================
  // La misión manda: Nuestra Señora de Loreto, la primera de las Californias, de piedra con su fachada sencilla, su
  // torre de campanario de tres cuerpos con remate, la nave larga y el museo de las misiones junto; enfrente, la
  // plaza con sus palmas y sus laureles, el kiosko y la gente; las casas encaladas del pueblo y el malecón a lo lejos.
  function loreto7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14730);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 14730, W.piso);
    const busy = [], PI = '#c8b494', PI2 = '#b09c7e', PI3 = '#d4c0a0';
    // la misión de piedra: la nave larga, la fachada sencilla, la torre de tres cuerpos
    const MX = -.15, MZ = -.95, FZ = MZ + .45;
    b.shape('box', V(MX, T, MZ), V(.4, .32, .9), C(PI)); b.gable(MX, T + .32, MZ, .42, .92, .1, C('#a89478'), 0);
    b.shape('box', V(MX, T, FZ), V(.46, .44, .07), C(PI3)); b.shape('cone4', V(MX, T + .44, FZ), V(.2, .1, .04), C(PI3), { rot: E(0, .785, 0) });
    b.shape('box', V(MX, T, FZ + .037), V(.1, .18, .004), C('#5a3a22')); b.shape('cyl12', V(MX, T + .18, FZ + .037), V(.05, .004, .05), C('#5a3a22'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(MX, T + .3, FZ + .037), V(.05, .07, .004), C('#6a5a4a'));
    { const tx = MX + .32, tz = FZ - .06; let y = T, w = .2; b.shape('box', V(tx, y, tz), V(w, .5, w), C(PI)); y += .5; for (let k = 0; k < 3; k++) { w *= .84; b.shape('box', V(tx, y, tz), V(w + .03, .02, w + .03), C(PI2)); b.shape('box', V(tx, y + .02, tz), V(w, .15, w), C(PI3)); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(tx + u * (w / 2 + .002), y + .05, tz + v * (w / 2 + .002)), V(v ? w * .44 : .004, .09, u ? w * .44 : .004), C(OSCURO)); y += .17; } b.shape('ico1', V(tx, y, tz), V(w * .5, w * .7, w * .5), C(PI2)); b.shape('box', V(tx, y + w * .65, tz), V(.006, .07, .006), C('#3a3a3a')); b.shape('box', V(tx, y + w * .65 + .045, tz), V(.035, .006, .006), C('#3a3a3a')); }
    // el museo de las misiones junto, con sus arcos
    { const x = MX - .55, z = MZ + .1; b.shape('box', V(x, T, z), V(.4, .22, .3), C('#e8dcc4')); arcos(b, x - .17, z + .155, x + .17, z + .155, 4, .14, '#f2e8d4', true); b.shape('box', V(x, T + .22, z), V(.42, .02, .32), C('#c8bca4')); busy.push({ x, z, r: .25 }); }
    busy.push({ x: MX, z: MZ, r: .55 }, { x: MX + .32, z: FZ - .06, r: .15 });
    // la plaza con sus palmas, sus laureles, el kiosko y la gente
    b.shape('box', V(0, T + .002, .5), V(1.8, .008, 1.3), C('#e8dcc4'));
    kiosko(b, .1, .55, .85, '#3a6a7a'); busy.push({ x: .1, z: .55, r: .26 });
    for (const [x, z] of [[-.6, .1], [.75, .1], [-.65, .95], [.8, .95]]) { parkTree(b, x, z, 1.05, r); busy.push({ x, z, r: .14 }); }
    for (const [x, z] of [[-.3, -.15], [.45, -.15], [-.25, 1.15], [.45, 1.15]]) { palm(b, x, T, z, 1.8, r); busy.push({ x, z, r: .07 }); }
    for (const [x, z, a] of [[-.4, .55, 1.57], [.6, .55, -1.57]]) banca(b, x, z, a);
    gente(b, r, 26, () => { const x = (r() - .5) * 1.7, z = -.2 + r() * 1.4; return hits(busy, x, z, -.02) ? null : [x, z]; });
    // las casas encaladas del pueblo
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at: () => 'town', keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Todos Santos =====================
  // El pueblo manda: las calles con las casas de colores de una planta, sus portales y sus buganvilias, las galerías
  // de arte; la misión blanca de Nuestra Señora del Pilar frente a la plaza; el viejo hotel de dos pisos con sus arcos
  // y su balcón; las palmas datileras de la huerta; la gente, los pintores con su caballete y el teatro.
  function todossantos7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14740);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 14740, W.piso);
    const busy = [], COL = ['#f2c230', '#e8846a', '#7fc4d4', '#f4b6c8', '#a6d8a0', '#c8b4e0', '#e8433a', '#2fa3d9'];
    // la misión blanca frente a la plaza
    iglesia(b, -.6, -1.0, { w: .3, l: .5, h: .26, col: '#f8f5ee', trim: '#e0d6c4', front: '#f4efe4', dome: '#e8dcc4', roof: '#d8ccb4', towers: 1, th: .6, tw: .12, r });
    busy.push({ x: -.6, z: -1.0, r: .4 });
    const PX = -.55, PZ = -.2; b.shape('box', V(PX, T + .002, PZ), V(.7, .008, .5), C('#e8dcc4')); for (const [dx, dz] of [[-.25, -.15], [.25, -.15], [-.25, .15], [.25, .15]]) parkTree(b, PX + dx, PZ + dz, .95, r); busy.push({ x: PX, z: PZ, r: .38 });
    // el viejo hotel de dos pisos con sus arcos y su balcón
    const HX = .65, HZ = -.75; b.shape('box', V(HX, T, HZ), V(.6, .36, .3), C('#f2e2c0')); b.shape('box', V(HX, T + .36, HZ), V(.62, .025, .32), C('#a8443a'));
    for (const y of [0, .18]) arcos(b, HX - .27, HZ + .155, HX + .27, HZ + .155, 5, .13, '#f6ecd6', true, T + y);
    b.shape('box', V(HX, T + .18, HZ + .2), V(.58, .012, .1), C('#8a6a48')); for (let k = 0; k < 11; k++) b.shape('box', V(HX - .27 + k * .054, T + .2, HZ + .25), V(.006, .05, .006), C('#5a3a22'));
    b.shape('box', V(HX, T + .3, HZ + .162), V(.3, .04, .004), C('#5a3a22')); for (const sd of [-1, 1]) palm(b, HX + sd * .38, T, HZ + .3, 1.6, r);
    busy.push({ x: HX, z: HZ, r: .38 }, { x: HX - .25, z: HZ, r: .2 }, { x: HX + .25, z: HZ, r: .2 });
    // las calles con las casas de colores, sus portales, buganvilias y galerías
    for (const [x0, z0, x1, z1] of [[-2.3, .35, 2.3, .3], [.05, -1.6, .1, 2.3]]) { strip(b, x0, z0, x1, z1, .22, '#d8c8a8', T + .002); busyLine(busy, x0, z0, x1, z1, .13); }
    for (let k = 0; k < 14; k++) { const along = -1.8 + (k % 7) * .6, side = k < 7 ? -1 : 1, x = along, z = .32 + side * .3; if (!inF(x, z, .15) || hits(busy, x, z, -.08)) continue; casona(b, r, x, z, side < 0 ? 0 : Math.PI, { w: .4, d: .24, h: .17, col: COL[k % 8] }); const s2 = side < 0 ? 1 : -1; b.shape('box', V(x, T + .15, z + s2 * .17), V(.38, .01, .1), C('#8a6a48')); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .17, T, z + s2 * .21), V(.012, .15, .012), C('#7a5a3a')); if (k % 3 === 0) b.shape('ico1', V(x + .12, T + .16, z + s2 * .12), V(.06, .05, .05), C('#d8408a')); busy.push({ x, z, r: .22 }); }
    // los pintores con su caballete y la gente
    for (const [x, z] of [[-1.0, .3], [1.2, .3]]) { b.shape('box', V(x, T + .06, z + .04), V(.06, .07, .006), C(COL[Math.floor(r() * 8)]), { rot: E(-.2, 0, 0) }); bar(b, V(x, T, z + .06), V(x, T + .1, z + .03), .003, '#8a6a48'); person(b, x, z - .05, 3); }
    gente(b, r, 22, () => { const u = r() < .5, t = -2 + r() * 4, x = u ? t : .07 + (r() - .5) * .2, z = u ? .32 + (r() - .5) * .2 : t * .9; return inF(x, z, .1) && !hits(busy, x, z, -.12) ? [x, z] : null; });
    // la huerta de palmas datileras en la orilla
    grove(b, r, busy, { step: .3, keep: .7, m: .08, test: (x, z) => !hits(busy, x, z, .05), plant: (x, z) => { if (r() < .6) datilera(b, r, x, z, 1.1); else casona(b, r, x, z, Math.atan2(-x, -z), { col: COL[Math.floor(r() * 8)] }); busy.push({ x, z, r: .14 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Malecón de La Paz =====================
  // El malecón manda: el paseo largo frente a la bahía con su barandal, las esculturas de bronce que lo adornan (el
  // buzo, la ballena, el hombre del mar), el kiosko del malecón y las palmas; el muelle con su arco; la bahía tranquila
  // de agua turquesa con los veleros fondeados y las pangas; la gente paseando en bici y caminando al atardecer.
  function malecon7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14750);
    const orZ = x => .35 + Math.sin(x * .7) * .12;
    const dentro = (x, z) => z > orZ(x) + .1 ? 'sea' : z > orZ(x) - .05 ? 'beach' : z < -1.5 ? 'grass' : 'town';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 14750, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    turquesa(b, r, at);
    // el malecón: el andador, el barandal y las palmas
    for (let x = -2.45; x < 2.45; x += .1) { const z = orZ(x) - .14; if (!inF(x, z, .02)) continue; b.shape('box', V(x, T - .001, z), V(.12, .012, .3), C('#e6dcc8')); b.shape('box', V(x, T, orZ(x) + .01), V(.1, .045, .012), C('#fbf8ee')); }
    for (let x = -2.1; x < 2.2; x += .42) { const z = orZ(x) - .36; if (inF(x, z, .1)) palm(b, x, T, z, 1.5, r); }
    busyLine(busy, -2.4, orZ(0) - .14, 2.4, orZ(0) - .14, .2);
    // las esculturas de bronce: el buzo, la ballena y el hombre del mar
    const BR = '#5a5040';
    { const x = -1.3, z = orZ(-1.3) - .15; b.shape('box', V(x, T, z), V(.12, .06, .12), C('#c8b89a')); b.shape('box', V(x, T + .06, z), V(.03, .05, .1), C(BR), { rot: E(-.6, 0, 0) }); b.shape('oct1', V(x, T + .13, z - .04), V(.02, .02, .02), C(BR)); b.shape('box', V(x, T + .08, z + .06), V(.05, .006, .03), C(BR)); busy.push({ x, z, r: .1 }); }
    { const x = -.2, z = orZ(-.2) - .15; b.shape('box', V(x, T, z), V(.16, .04, .12), C('#c8b89a')); b.shape('oct1', V(x, T + .1, z), V(.04, .05, .12), C(BR), { rot: E(-.8, .5, 0) }); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .04, T + .2, z - .06), V(.06, .008, .03), C(BR), { rot: E(0, .5, sd * .3) }); busy.push({ x, z, r: .12 }); }
    { const x = 1.0, z = orZ(1.0) - .15; b.shape('box', V(x, T, z), V(.12, .12, .12), C('#c8b89a')); person(b, x, z, 5, .12); b.shape('box', V(x, T + .17, z), V(.06, .03, .1), C(BR)); busy.push({ x, z, r: .1 }); }
    // el kiosko del malecón y el muelle con su arco
    { const x = .45, z = orZ(.45) - .38; kiosko(b, x, z, .75, '#3a7a8a'); busy.push({ x, z, r: .24 }); }
    { const x = 1.6, z0 = orZ(1.6); b.shape('box', V(x, T - .01, z0 + .35), V(.16, .02, .7), C('#d8d4cc')); for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) b.shape('cyl6', V(x + sd * .07, YW - .03, z0 + .1 + k * .2), V(.012, T - YW + .03, .012), C('#a8a49a')); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .08, T, z0 + .05), V(.02, .24, .02), C('#e8e4da')); b.shape('cyl12', V(x, T + .22, z0 + .05), V(.09, .012, .02), C('#e8e4da'), { rot: E(Math.PI / 2, 0, 0) }); busyLine(busy, x, z0, x, z0 + .7, .1); }
    // la bahía: los veleros fondeados y las pangas
    for (const [x, z, a] of [[-1.5, 1.3, .3], [-.6, 1.6, .5], [.5, 1.5, .2], [1.0, 2.0, .6], [-1.0, 2.0, .4]]) if (mar(x, z) && inF(x, z, .12)) velero(b, x, z, a);
    for (const [x, z, a] of [[-2.0, .9, .9], [.0, 1.05, 1.3]]) if (mar(x, z) && inF(x, z, .14)) lancha(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 6)], 1);
    for (let k = 0; k < 5; k++) pelicano(b, -2 + k * .9, T + .04, orZ(-2 + k * .9) + .01, 1.5);
    // la gente paseando en bici y caminando
    gente(b, r, 24, () => { const x = -2.2 + r() * 4.4, z = orZ(x) - .06 - r() * .2; return hits(busy, x, z, -.1) || !inF(x, z, .15) ? null : [x, z]; });
    for (let k = 0; k < 4; k++) { const x = -1.9 + k * 1.2, z = orZ(x) - .22; if (!inF(x, z, .1) || hits(busy, x, z, -.06)) continue; person(b, x, z, k + 2, .02); for (const sd of [-1, 1]) b.shape('cyl12', V(x + sd * .03, T + .015, z), V(.015, .003, .015), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); }
    // las casas y los hoteles del centro detrás
    grove(b, r, busy, { step: .3, keep: .8, m: .08, test: (x, z) => z < orZ(x) - .6 && !hits(busy, x, z, .05), plant: (x, z) => { if (r() < .7) casona(b, r, x, z, Math.atan2(-x, -z + 2), { col: ['#f6f2e8', '#f2d8b8', '#c8d8d8', '#f6dc98', '#e8c8a0'][Math.floor(r() * 5)] }); else palm(b, x, T, z, 1.3, r); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Isla Espíritu Santo =====================
  // La isla manda: los acantilados de roca roja en capas que caen al mar, con sus calas escondidas de arena blanca
  // y agua turquesa clarísima; en la punta, Los Islotes con la colonia de lobos marinos echados en las rocas; los
  // kayaks y las lanchas, el campamento de tiendas en la playita; las aves.
  function espiritu7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14760);
    const A = -.3, ca = Math.cos(A), sa = Math.sin(A), IX = -.4, IZ = -.5;
    const iso = (x, z) => { const u = (x - IX) * ca + (z - IZ) * sa, v = -(x - IX) * sa + (z - IZ) * ca; return Math.hypot(u / 1.7, v / 1.05) * (1 + .12 * Math.sin(Math.atan2(v, u) * 5)); };
    const cala = (x, z) => [[.1, .2, .35], [-1.2, .1, .3]].some(([cx, cz, cr]) => Math.hypot(x - cx, z - cz) < cr);
    const W = cunas(FLOWER7, (x, z) => iso(x, z) < 1.02 ? 'beach' : 'sea'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, PLAYA, W.piso), 14760, W.piso);
    const busy = [], mar = (x, z) => iso(x, z) > 1 && !cala(x, z);
    for (const [x, z] of puntos(.28, r)) { if (iso(x, z) < 1) continue; const k = iso(x, z) < 1.15 || cala(x, z) ? 0 : iso(x, z) < 1.4 ? 2 : 3 + (r() < .4 ? 1 : 0); if (r() < .6) b.shape('cyl6', V(x, YW + .003, z), V(.2, .003, .15), C(TURQ[k])); }
    // la isla: bloques de roca roja en capas que suben, con las calas cortadas de arena blanca
    const alto = (x, z) => { const e = iso(x, z); return .12 + .55 * Math.sqrt(Math.max(0, 1 - e * e)); };
    for (const [x, z] of puntos(.17, r)) { const e = iso(x, z); if (e > .98) continue; if (cala(x, z)) { b.shape('cyl6', V(x, YB - .01, z), V(.1, .02, .09), C('#f6f0de')); continue; } const top = T + alto(x, z), lv = Math.floor((top - T) * 9); b.shape('box', V(x, YW - .02, z), V(.18, top - YW + .02, .16), C(ROJA[lv % 5]), { rot: E(0, r() * .3, 0) }); b.shape('box', V(x, top, z), V(.17, .012, .15), C(e > .8 ? ROJA[(lv + 2) % 5] : '#9a9a6a')); if (e > .85 && r() < .4) { roca(b, r, x + (x - IX) * .1, z + (z - IZ) * .1); foam(b, x + (x - IX) * .15, YW + .004, z + (z - IZ) * .15, .09, r() * 6); } }
    // el campamento de tiendas en la playita de la cala y los kayaks
    for (const [x, z, col] of [[.0, .25, '#f07a3a'], [.18, .12, '#2fa3d9'], [-.12, .08, '#5aa860']]) { b.shape('cone4', V(x, YB, z), V(.07, .07, .06), C(col), { rot: E(0, .785, 0) }); busy.push({ x, z, r: .07 }); }
    for (let k = 0; k < 3; k++) person(b, .1 + k * .06, .32, k, YB - T);
    for (const [x, z, a] of [[.3, .7, .3], [.5, .85, .5], [-1.1, .6, 1.2], [-.9, .7, 1.0]]) if (mar(x, z) && inF(x, z, .1)) { b.shape('box', V(x, YW + .004, z), V(.035, .02, .17), C(COLOR[Math.floor(r() * 6)]), { rot: E(0, a, 0) }); person(b, x, z, 2, YW - T); }
    // Los Islotes en la punta con la colonia de lobos marinos
    for (const [x, z, s] of [[1.65, .9, 1], [1.85, .55, .7]]) { if (!inF(x, z, .05)) continue; b.shape('ico2', V(x, YW - .03, z), V(.22 * s, .2 * s, .18 * s), C(ROJA[1])); b.shape('ico1', V(x + .06, YW + .08 * s, z - .04), V(.1 * s, .12 * s, .1 * s), C('#e8e2d6')); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; lobo(b, x + Math.cos(a) * .2 * s, YW + .03, z + Math.sin(a) * .17 * s, a + 1.57); } for (let k = 0; k < 6; k++) foam(b, x + Math.cos(k) * .28 * s, YW + .004, z + Math.sin(k) * .24 * s, .08, k); }
    for (let i = 0; i < 4; i++) nadador(b, 1.5 + r() * .3, 1.2 + r() * .2);
    // las lanchas y las aves
    for (const [x, z, a] of [[1.3, 1.6, .4], [-1.6, 1.4, 1.0]]) if (mar(x, z) && inF(x, z, .14)) paseo(b, x, z, a, '#fbfaf6', 3);
    for (let i = 0; i < 10; i++) volando(b, -1.5 + r() * 3, T + .8 + r() * .3, -1.5 + r() * 2.5, r() * 6, i % 3 ? '#fbfaf6' : '#26262c');
    g.add(mesh(b));
    return g;
  }

  // ===================== Cabo Pulmo =====================
  // El arrecife manda: el agua tan clara que deja ver el fondo, con las cabezas de coral, los abanicos y las rocas,
  // y el gran cardumen de jureles que gira en remolino como un tornado de plata (se mueve); los buzos alrededor del
  // remolino, el tiburón toro, las tortugas, la mantarraya; arriba, la lancha de buceo con su bandera; la playita y
  // las palapas del pueblo en la orilla.
  function pulmo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14770);
    const playa = (x, z) => z < -1.35 + Math.sin(x * 1.1) * .15;
    const W = cunas(FLOWER7, (x, z) => playa(x, z) ? 'beach' : 'sea'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, PLAYA, W.piso), 14770, W.piso);
    const busy = [], mar = (x, z) => !playa(x, z);
    // el fondo que se ve por el agua clara: arena, rocas, cabezas de coral y abanicos
    const FY = YW - .045;
    for (const [x, z] of puntos(.22, r)) { if (!mar(x, z)) continue; b.shape('cyl6', V(x, FY - .004, z), V(.18, .004, .14), C(['#e8e0c4', '#d8d0b0', '#e0d8bc'][Math.floor(r() * 3)])); if (r() < .3) { const u = r(); if (u < .4) b.shape('ico1', V(x, FY, z), V(.06, .04, .05), C(['#c8a878', '#b89a6a'][Math.floor(r() * 2)])); else if (u < .7) b.shape('oct1', V(x, FY + .02, z), V(.04, .03, .035), C(['#e8a080', '#d8c060', '#c890b0', '#a8c890'][Math.floor(r() * 4)])); else b.shape('box', V(x, FY + .02, z), V(.004, .05, .06), C(['#c860a0', '#e8804a'][Math.floor(r() * 2)]), { rot: E(0, r() * 3, 0) }); } }
    // los buzos alrededor del remolino, el tiburón toro, las tortugas y la mantarraya
    const RX = .2, RZ = .3;
    const buzo = (x, y, z, a) => { b.shape('box', V(x, y, z), V(.014, .012, .06), C('#1f2a36'), { rot: E(0, a, 0) }); b.shape('cyl6', V(x, y + .01, z), V(.007, .03, .007), C('#f2c230'), { rot: E(Math.PI / 2, a, 0) }); b.shape('oct1', V(x + Math.sin(a) * .036, y, z + Math.cos(a) * .036), V(.01, .01, .01), C('#c9926a')); b.shape('box', V(x - Math.sin(a) * .04, y, z - Math.cos(a) * .04), V(.024, .003, .02), C('#2fa3d9'), { rot: E(0, a, 0) }); for (let k = 0; k < 3; k++) b.shape('oct1', V(x + Math.sin(a) * .03, y + .02 + k * .025, z + Math.cos(a) * .03), V(.005, .005, .005), C('#e8f6fa')); };
    for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; buzo(RX + Math.cos(a) * .6, YW - .02, RZ + Math.sin(a) * .5, a + 1.57); }
    { const x = -1.2, z = .6, a = .8; b.shape('oct1', V(x, YW - .03, z), V(.04, .03, .14), C('#7a8088'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW, z), V(.004, .05, .04), C('#7a8088'), { rot: E(0, a, 0) }); for (const sd of [-1, 1]) b.shape('box', V(x + Math.cos(a) * sd * .05, YW - .03, z - Math.sin(a) * sd * .05), V(.06, .004, .03), C('#7a8088'), { rot: E(0, a, sd * .2) }); }
    for (const [x, z, a] of [[1.3, .9, 1.2], [-.6, 1.5, -.4]]) { b.shape('oct1', V(x, YW - .03, z), V(.035, .014, .045), C('#6a7a4a'), { rot: E(0, a, 0) }); b.shape('ico0', V(x + Math.sin(a) * .045, YW - .03, z + Math.cos(a) * .045), V(.012, .01, .014), C('#8a9a6a')); }
    { const x = 1.4, z = -.4; b.shape('oct1', V(x, YW - .02, z), V(.14, .01, .08), C('#2a3038'), { rot: E(0, .4, 0) }); b.shape('box', V(x - .1, YW - .02, z - .04), V(.004, .004, .1), C('#2a3038'), { rot: E(0, .4, 0) }); }
    // arriba, la lancha de buceo con su bandera y los que hacen snorkel
    { const x = .9, z = -.7, a = .4; lancha(b, x, YW + .012, z, a, '#fbfaf6', 2); b.shape('box', V(x + .05, YW + .05, z), V(.006, .12, .006), C('#d8d8d0')); b.shape('box', V(x + .09, YW + .15, z), V(.07, .05, .004), C('#e8302a')); b.shape('box', V(x + .09, YW + .15, z + .001), V(.08, .01, .004), C('#fbfaf6'), { rot: E(0, 0, -.6) }); }
    for (let k = 0; k < 4; k++) nadador(b, -.4 + k * .14, -.7 + (k % 2) * .08);
    // la playita y las palapas del pueblo en la orilla
    for (let k = 0; k < 4; k++) { const x = -1.5 + k * .9, z = -1.7 + Math.sin(k) * .1; if (!inF(x, z, .12) || !playa(x, z)) continue; palapa(b, x, YB, z, 1.9); person(b, x + .05, z + .03, k, YB - T); busy.push({ x, z, r: .15 }); }
    for (const [x, z] of puntos(.3, r)) { if (!playa(x, z) || hits(busy, x, z) || r() < .6) continue; palm(b, x, YB, z, 1.3, r); }
    g.add(mesh(b));
    // el gran cardumen de jureles girando en remolino como un tornado de plata
    const cb = new Builder();
    for (let k = 0; k < 70; k++) { const t = k / 70, a = t * 6.283 * 4 + r() * .3, rad = .18 + Math.sin(t * Math.PI) * .22 + r() * .05, y = -.015 + t * .03; cb.shape('oct1', V(Math.cos(a) * rad, y, Math.sin(a) * rad), V(.006, .007, .018), C(['#c8d0d8', '#e0e6ea', '#a8b4c0'][k % 3]), { rot: E(0, -a, 0) }); }
    const cardumen = mesh(cb); cardumen.castShadow = false; cardumen.position.set(RX, YW - .02, RZ); g.add(cardumen);
    g.userData.update = t => { cardumen.rotation.y = -t * .5; };
    g.userData.update(0);
    return g;
  }

  // ===================== El corredor de Los Cabos =====================
  // Los hoteles mandan: los hoteles blancos escalonados colgados del acantilado de granito sobre el mar, con sus
  // terrazas, sus palapas y sus albercas infinitas que parecen caer al océano; el campo de golf verde con su bandera
  // entre los cardones; las calas de arena abajo, el oleaje del Pacífico; las ballenas a lo lejos.
  function corredor7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14780);
    const orZ = x => .5 + Math.sin(x * 1.1) * .18;
    const dentro = (x, z) => z > orZ(x) + .1 ? 'sea' : z > orZ(x) - .1 ? 'beach' : 'desert';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 14780, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    pacifico(b, r, at);
    // el acantilado de granito que sube del mar
    const CH = .35, hy = (x, z) => z < orZ(x) - .05 ? CH : 0;
    for (let x = -2.4; x < 2.4; x += .17) { const z = orZ(x) - .1; if (!inF(x, z, .02)) continue; b.shape('box', V(x, YW - .02, z), V(.18, CH + T - YW + .02, .2), C(GRANITO[Math.floor(r() * 4)]), { rot: E(0, (r() - .5) * .2, 0) }); if (r() < .4) roca(b, r, x, z + .15, 1.2); }
    for (const [x, z] of puntos(.2, r)) if (at(x, z) === 'desert' && z < orZ(x) - .15) b.shape('box', V(x, T, z), V(.21, CH, .18), C('#d8c4a0'));
    // los hoteles blancos escalonados con sus terrazas y sus albercas infinitas
    for (const [x, w] of [[-1.5, .6], [-.3, .7], [1.0, .65]]) { const z = orZ(x) - .45; for (let p = 0; p < 3; p++) { const zz = z - p * .14, y = T + CH + p * .1; b.shape('box', V(x, y, zz), V(w - p * .08, .1, .14), C(p % 2 ? '#f6f2e8' : '#efe8da')); for (let k = 0; k < Math.round(w / .1); k++) b.shape('box', V(x - w / 2 + .06 + k * .1, y + .03, zz + .071), V(.06, .05, .004), C('#8fc4d8')); }
      const pz = z + .2; b.shape('box', V(x, T + CH, pz), V(w, .03, .16), C('#e8e2d6')); b.shape('box', V(x, T + CH + .031, pz), V(w - .04, .004, .12), C('#3ac0d8')); b.shape('box', V(x, T + CH - .06, pz + .085), V(w - .02, .09, .01), C('#4ad0e0'));
      for (let k = 0; k < 3; k++) { b.shape('box', V(x - w / 3 + k * w / 3, T + CH + .03, pz - .1), V(.035, .014, .08), C('#fbfaf6')); person(b, x - w / 3 + k * w / 3 + .05, pz - .1, k, CH + .03); }
      palapa(b, x + w / 2 - .05, T + CH, pz - .08, 1.6); busy.push({ x, z: z - .1, r: w / 2 }); }
    // el campo de golf verde con su bandera entre los cardones
    { const x = .4, z = -1.4; b.shape('ico2', V(x, T + CH - .02, z), V(.7, .03, .35), C('#6ab050')); b.shape('cyl12', V(x + .2, T + CH + .01, z), V(.04, .004, .04), C('#2a2a2a')); b.shape('box', V(x + .2, T + CH, z), V(.004, .14, .004), C('#d8d8d0')); b.shape('box', V(x + .23, T + CH + .12, z), V(.05, .03, .003), C('#e8302a')); person(b, x - .2, z + .1, 3, CH + .01); b.shape('box', V(x - .15, T + CH + .01, z + .15), V(.05, .03, .08), C('#fbfaf6')); busy.push({ x, z, r: .6 }); }
    // las calas de arena abajo, el oleaje y las ballenas a lo lejos
    for (const [x, z] of puntos(.2, r)) { if (at(x, z) !== 'beach' || hits(busy, x, z) || r() < .7) continue; person(b, x, z, Math.floor(r() * 6), YB - T); }
    for (let k = 0; k < 2; k++) for (let x = -2.3; x < 2.3; x += .2) { const z = orZ(x) + .25 + k * .4; if (mar(x, z) && inF(x, z, .05)) foam(b, x, YW + .005, z, .14, Math.PI / 2); }
    { const x = -.8, z = 1.8; if (mar(x, z)) { b.shape('box', V(x, YW + .06, z), V(.004, .1, .06), C('#3a4650'), { rot: E(0, .4, 0) }); b.shape('box', V(x, YW + .12, z), V(.004, .04, .18), C('#3a4650'), { rot: E(0, .4, 0) }); foam(b, x, YW + .004, z, .12, .4); } }
    for (const [x, z] of puntos(.3, r)) { if (at(x, z) !== 'desert' || hits(busy, x, z, .03) || z > orZ(x) - .2 || r() < .5) continue; saguaro(b, x, T + CH, z, 1.2, r); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Santa Rosalía =====================
  // El pueblo minero francés manda (rehecho 11 dic): la iglesia de Santa Bárbara de placas de hierro gris, con su
  // fachada en pico, sus ventanas de colores y su torre con aguja; arriba, en la ladera, la vieja fundición de cobre
  // con su chimenea altísima de ladrillo que sube por el cerro, el horno, las naves y la banda; las calles con las
  // casas de madera de dos pisos con porches de colores; el Hotel Francés en la mesa; el muelle y la locomotora.
  function santarosalia7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14790);
    const orZ = x => 1.0 + Math.sin(x * .6) * .1;
    const dentro = (x, z) => z > orZ(x) + .05 ? 'sea' : z < -1.2 ? 'desert' : 'town';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 14790, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', HI = '#8a9098', HI2 = '#6a7078', HI3 = '#a8aeb4';
    pacifico(b, r, at);
    // los cerros pelones de atrás, con la fundición en la ladera y la chimenea altísima que sube por el cerro
    const hy = sierra(b, .7, -1.7, 1.1, 6, .12, { sq: .6, cols: ['#a88a6a', '#9a7e60', '#8e7256', '#82684e'] }); sierra(b, -1.2, -1.9, .9, 5, .12, { sq: .5, cols: ['#a88a6a', '#9a7e60', '#8e7256'] });
    const FX = .75, FZ = -1.05, fy = T + hy(FX, FZ) - .03;
    b.shape('box', V(FX, fy, FZ), V(.6, .26, .34), C('#8a5a3a')); b.gable(FX, fy + .26, FZ, .63, .37, .1, C('#6a6460'), Math.PI / 2); for (let k = 0; k < 5; k++) b.shape('box', V(FX - .24 + k * .12, fy + .1, FZ + .171), V(.06, .1, .004), C('#3a3a3a'));
    b.shape('cyl12', V(FX + .4, fy, FZ + .05), V(.12, .24, .12), C('#6a4a32')); b.shape('cone8', V(FX + .4, fy + .24, FZ + .05), V(.12, .1, .12), C('#5a3e2a'));
    for (let k = 0; k < 10; k++) { const t = k / 9, x = FX - .2 + t * .35, z = FZ - .2 - t * .55; b.shape('box', V(x, T + hy(x, z) - .02, z), V(.07, .07, .1), C('#9a5a3a'), { rot: E(0, .6, 0) }); }
    { const cx = FX + .15, cz = FZ - .78, cy = T + hy(cx, cz) - .02; b.shape('cyl12', V(cx, cy, cz), V(.06, .85, .06), C('#9a4a32')); b.shape('cyl12', V(cx, cy + .85, cz), V(.07, .03, .07), C('#7a3a28')); for (let k = 0; k < 4; k++) b.shape('oct1', V(cx + k * .05, cy + .92 + k * .07, cz - k * .02), V(.05 + k * .02, .04, .05 + k * .02), C('#d8d4ce'), { sway: .5 }); }
    bar(b, V(FX - .3, fy + .2, FZ + .1), V(FX - .7, T + .02, FZ + .6), .015, '#6a6460');
    busy.push({ x: FX, z: FZ, r: .45 }, { x: FX + .15, z: FZ - .6, r: .2 });
    // la iglesia de Santa Bárbara: placas de hierro, fachada en pico, ventanas de colores, torre con aguja
    const IX = -.55, IZ = -.3;
    b.shape('box', V(IX, T, IZ), V(.34, .3, .52), C(HI)); b.gable(IX, T + .3, IZ, .36, .54, .14, C(HI2), 0);
    for (let p = 0; p < 5; p++) for (const sd of [-1, 1]) b.shape('box', V(IX + sd * .171, T + .03 + p * .055, IZ), V(.004, .006, .5), C(HI3));
    for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) { b.shape('box', V(IX + sd * .172, T + .12, IZ - .18 + k * .12), V(.004, .1, .05), C(['#c8302a', '#2a6ab8', '#f2c230', '#3a8a5a'][k])); b.shape('cone4', V(IX + sd * .172, T + .22, IZ - .18 + k * .12), V(.025, .03, .003), C(['#c8302a', '#2a6ab8', '#f2c230', '#3a8a5a'][k]), { rot: E(0, Math.PI / 2, 0) }); }
    const FZ2 = IZ + .27; b.shape('box', V(IX, T, FZ2), V(.36, .36, .04), C(HI3)); b.shape('cone4', V(IX, T + .36, FZ2), V(.24, .16, .03), C(HI3), { rot: E(0, .785, 0) });
    b.shape('box', V(IX, T, FZ2 + .021), V(.08, .16, .004), C('#3a3030')); b.shape('cone4', V(IX, T + .16, FZ2 + .021), V(.04, .05, .003), C('#3a3030'), { rot: E(0, .785, 0) }); b.shape('cyl12', V(IX, T + .26, FZ2 + .022), V(.05, .004, .05), C('#c8302a'), { rot: E(Math.PI / 2, 0, 0) });
    { const tx = IX, tz = IZ - .2; b.shape('box', V(tx, T + .3, tz), V(.12, .26, .12), C(HI)); b.shape('box', V(tx, T + .4, tz + .061), V(.05, .08, .004), C(OSCURO)); b.shape('cone4', V(tx, T + .56, tz), V(.09, .3, .09), C(HI2), { rot: E(0, .785, 0) }); b.shape('box', V(tx, T + .86, tz), V(.006, .06, .006), C('#3a3a3a')); b.shape('box', V(tx, T + .89, tz), V(.03, .006, .006), C('#3a3a3a')); }
    busy.push({ x: IX, z: IZ, r: .36 });
    gente(b, r, 8, () => { const x = IX + (r() - .5) * .5, z = FZ2 + .1 + r() * .25; return hits(busy, x, z, -.05) ? null : [x, z]; });
    // la calle con las casas de madera de dos pisos con porches de colores
    const COL = ['#f2c230', '#7fc4d4', '#a6d8a0', '#f4b6c8', '#e8846a', '#fbfaf6'];
    strip(b, -2.3, .35, 2.3, .35, .22, '#c8b898', T + .002); busyLine(busy, -2.3, .35, 2.3, .35, .13);
    for (let k = 0; k < 8; k++) { const x = -1.9 + k * .52, z = .35 + (k % 2 ? .3 : -.32), a = k % 2 ? Math.PI : 0; if (!inF(x, z, .18) || hits(busy, x, z, -.1)) continue; const s2 = Math.sin(a), c2 = Math.cos(a), R = E(0, a, 0); b.shape('box', V(x, T, z), V(.36, .3, .22), C(COL[k % 6]), { rot: R }); b.gable(x, T + .3, z, .39, .25, .08, C('#8a3a2a'), a); for (const y of [0, .15]) { b.shape('box', V(x + s2 * .15, T + y + .005, z + c2 * .15), V(.36, .012, .08), C('#a88158'), { rot: R }); b.shape('box', V(x + s2 * .19, T + y + .05, z + c2 * .19), V(.36, .006, .004), C('#fbfaf6'), { rot: R }); for (let j = 0; j < 4; j++) b.shape('box', V(x + s2 * .19 + c2 * (-.16 + j * .107), T + y, z + c2 * .19 - s2 * (-.16 + j * .107)), V(.01, .15, .01), C('#fbfaf6')); } busy.push({ x, z, r: .24 }); }
    gente(b, r, 14, () => { const x = -2 + r() * 4, z = .35 + (r() - .5) * .18; return inF(x, z, .1) ? [x, z] : null; });
    // el Hotel Francés en la mesa
    { const x = -1.4, z = -1.25, y = T + .1; b.shape('box', V(x, T - .02, z), V(.7, .12, .45), C('#a88a6a')); b.shape('box', V(x, y, z), V(.5, .2, .28), C('#f2e6cc')); b.gable(x, y + .2, z, .53, .31, .08, C('#8a3a2a'), Math.PI / 2); b.shape('box', V(x, y + .005, z + .18), V(.5, .012, .08), C('#a88158')); for (let k = 0; k < 6; k++) b.shape('box', V(x - .22 + k * .088, y, z + .21), V(.01, .14, .01), C('#fbfaf6')); busy.push({ x, z, r: .38 }); }
    // el muelle, la locomotora y los barcos
    { const x = .3, z0 = orZ(.3); b.shape('box', V(x, T - .01, z0 + .3), V(.14, .02, .6), C('#a88158')); for (let k = 0; k < 3; k++) for (const sd of [-1, 1]) b.shape('cyl6', V(x + sd * .06, YW - .03, z0 + .1 + k * .2), V(.01, T - YW + .03, .01), C('#6e5238')); busyLine(busy, x, z0, x, z0 + .6, .1); }
    { const x = 1.4, z = .75; b.shape('box', V(x, T, z), V(.5, .02, .08), C('#8a7a66')); b.shape('cyl12', V(x + .05, T + .06, z), V(.04, .22, .04), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); b.shape('box', V(x - .12, T + .03, z), V(.1, .12, .08), C('#2a2a2a')); b.shape('cyl12', V(x + .13, T + .09, z), V(.015, .05, .015), C('#2a2a2a')); for (let k = 0; k < 3; k++) b.shape('cyl12', V(x - .1 + k * .1, T + .035, z + .045), V(.03, .008, .03), C('#c8302a'), { rot: E(Math.PI / 2, 0, 0) }); busy.push({ x, z, r: .26 }); }
    for (const [x, z, a] of [[.9, 1.5, 1.3], [-.6, 1.45, .8]]) if (mar(x, z) && inF(x, z, .14)) lancha(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 6)], 1);
    g.add(mesh(b));
    return g;
  }

  // faro viejo de piedra con su linterna
  const faroViejo = (b, x, y, z) => { b.shape('box', V(x, y, z), V(.2, .1, .16), C('#e8dcc4')); b.shape('cyl12', V(x + .04, y + .1, z), V(.04, .32, .04), C('#f2ece0')); b.shape('cyl12', V(x + .04, y + .42, z), V(.06, .012, .06), C('#3a3a3a')); const gl = b.glow; b.glow = 1; b.shape('cyl12', V(x + .04, y + .432, z), V(.032, .04, .032), C('#fff1b8')); b.glow = gl; b.shape('cone8', V(x + .04, y + .472, z), V(.04, .035, .04), C('#c8302a')); };

  // ===================== Cabo Falso =====================
  // La duna gigante manda: el médano alto de arena dorada que baja hasta el mar del Pacífico, con sus crestas y las
  // huellas de los cuatrimotos; arriba, el faro viejo de piedra abandonado y el nuevo; en la playa, las tortugas
  // saliendo del mar y el corral de nidos; el oleaje fuerte; los cardones en la orilla.
  function cabofalso7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14800);
    const orZ = x => .85 + Math.sin(x * .6) * .1;
    const dentro = (x, z) => z > orZ(x) + .05 ? 'sea' : z > orZ(x) - .4 ? 'beach' : 'desert';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 14800, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', arena = (x, z) => at(x, z) === 'beach';
    pacifico(b, r, at);
    for (let k = 0; k < 3; k++) for (let x = -2.3; x < 2.3; x += .2) { const z = orZ(x) + .15 + k * .35; if (mar(x, z) && inF(x, z, .05)) foam(b, x, YW + .005, z, .15, Math.PI / 2); }
    // la duna gigante y sus crestas
    const DUN = [[-.3, -.6, 1.5, .8, .75, .2], [1.3, -.4, .8, .5, .4, -.4], [-1.5, .2, .6, .4, .3, .3]];
    for (const [x, z, rx, rz, h, a] of DUN) { duna(b, x, z, rx, rz, h, a, '#e8c888', '#f0d498'); busy.push({ x, z, r: Math.min(rx, rz) }); }
    const hy = (x, z) => { let m = 0; for (const [dx, dz, rx, rz, h, a] of DUN) { const u = (x - dx) * Math.cos(a) - (z - dz) * Math.sin(a), v = (x - dx) * Math.sin(a) + (z - dz) * Math.cos(a), d = Math.hypot(u / rx, v / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
    for (let s = 0; s < 2; s++) for (let k = 0; k < 14; k++) { const t = k / 13, x = -1.4 + t * 2.2, z = -.2 + Math.sin(t * 4 + s) * .35 + s * .2; if (!inF(x, z, .05)) continue; b.shape('box', V(x, T + hy(x, z) - .015, z), V(.13, .006, .02), C('#c8a870')); }
    // arriba, el faro viejo de piedra y el nuevo
    { const x = -.4, z = -.8; faroViejo(b, x, T + hy(x, z) - .03, z); busy.push({ x, z, r: .15 }); }
    { const x = 1.6, z = -1.0, y = T + hy(x, z); b.shape('box', V(x, y, z), V(.04, .45, .04), C('#fbfaf6')); for (let k = 0; k < 3; k++) b.shape('box', V(x, y + .1 + k * .12, z), V(.045, .04, .045), C('#c8302a')); }
    // las tortugas saliendo del mar y el corral de nidos
    const tortuga = (x, z, a, s = 1.3) => { b.shape('oct1', V(x, YB + .01 * s, z), V(.03 * s, .014 * s, .036 * s), C('#5a6a3e'), { rot: E(0, a, 0) }); b.shape('ico0', V(x + Math.sin(a) * .035 * s, YB + .008 * s, z + Math.cos(a) * .035 * s), V(.01 * s, .009 * s, .012 * s), C('#7a8a5a')); for (let k = 1; k < 4; k++) b.shape('box', V(x - Math.sin(a) * k * .06, YB + .001, z - Math.cos(a) * k * .06), V(.04, .003, .015), C('#c8b088'), { rot: E(0, a, 0) }); };
    for (const x of [-1.2, -.6, .7, 1.4]) { const z = orZ(x) - .15; if (arena(x, z)) tortuga(x, z, Math.PI); }
    { const x = .1, z = orZ(.1) - .3; for (let k = 0; k <= 6; k++) for (const v of [-.12, .12]) b.shape('box', V(x - .3 + k * .1, YB, z + v), V(.01, .08, .01), C('#8a6a48')); for (const v of [-.12, .12]) b.shape('box', V(x, YB + .04, z + v), V(.6, .06, .004), C('#d8dce0')); for (let k = 0; k < 6; k++) b.shape('box', V(x - .25 + k * .1, YB, z), V(.008, .05, .008), C('#a88158')); person(b, x + .38, z, 4, YB - T); busy.push({ x, z, r: .32 }); }
    // los cuatrimotos y los cardones en la orilla
    for (const [x, z, a, col] of [[-.9, -.3, .4, '#e8433a'], [.5, -.2, 2.0, '#2fa3d9']]) { const y = T + hy(x, z) - .01; b.shape('box', V(x, y + .025, z), V(.05, .03, .09), C(col), { rot: E(0, a, 0) }); for (const [u, v] of [[-.03, -.035], [.03, -.035], [-.03, .035], [.03, .035]]) b.shape('cyl12', V(x + Math.cos(a) * u + Math.sin(a) * v, y + .015, z - Math.sin(a) * u + Math.cos(a) * v), V(.016, .012, .016), C('#2a2a2a'), { rot: E(0, a, Math.PI / 2) }); person(b, x, z, 4, y - T + .03); }
    orilla(b, r, busy, (x, z) => at(x, z) === 'desert' && hy(x, z) < .04 && !hits(busy, x, z, .04), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Bahía Concepción =====================
  // La bahía manda: el agua quieta y turquesa de la bahía larga, cerrada por los cerros pelones, con sus islitas de
  // roca y arena; las playas con la fila de palapas, los kayaks remando entre las islas, las casas rodantes y las
  // tiendas de campaña; los pelícanos y las fragatas; los cardones de la orilla.
  function concepcion7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14810);
    const orZ = x => -.3 + Math.sin(x * 1.0) * .2;
    const ISL = [[-.6, .9, .3], [.7, 1.3, .25], [1.4, .5, .18]];
    const isla = (x, z) => ISL.some(([ix, iz, ir]) => Math.hypot(x - ix, z - iz) < ir);
    const dentro = (x, z) => z > orZ(x) + .05 && !isla(x, z) ? 'sea' : z < -1.2 ? 'desert' : 'beach';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 14810, W.piso);
    const busy = [], mar = (x, z) => z > orZ(x) + .05 && !isla(x, z);
    turquesa(b, r, (x, z) => mar(x, z) ? 'sea' : 'beach');
    // las islitas de roca y arena
    for (const [ix, iz, ir] of ISL) { if (!inF(ix, iz, -.1)) continue; b.shape('ico2', V(ix, YW - .03, iz), V(ir, ir * .5, ir * .9), C(GRANITO[1])); b.shape('ico2', V(ix + ir * .2, YW + ir * .2, iz - ir * .1), V(ir * .55, ir * .5, ir * .5), C(GRANITO[3])); b.shape('cyl6', V(ix - ir * .3, YB - .01, iz + ir * .5), V(ir * .5, .02, ir * .3), C('#f0e2c0')); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; foam(b, ix + Math.cos(a) * ir * 1.05, YW + .004, iz + Math.sin(a) * ir, .07, a + 1.57); } pelicano(b, ix, YW + ir * .55, iz, r() * 6); busy.push({ x: ix, z: iz, r: ir + .05 }); }
    // los cerros pelones que cierran la bahía
    const hy = sierra(b, -.4, -2.1, 1.2, 6, .12, { sq: .45, cols: ['#a88a6a', '#9a7e60', '#8e7256', '#82684e'] }); sierra(b, 1.3, -1.95, .8, 5, .12, { sq: .5, cols: ['#a88a6a', '#9a7e60', '#8e7256'] });
    // la fila de palapas en la playa, las casas rodantes y las tiendas
    for (let k = 0; k < 6; k++) { const x = -2.0 + k * .7, z = orZ(x) - .2; if (!inF(x, z, .12)) continue; palapa(b, x, YB, z, 1.9); person(b, x + .05, z + .03, k, YB - T); busy.push({ x, z, r: .15 }); }
    for (const [x, col] of [[-1.6, '#fbfaf6'], [-.2, '#e8dcc0'], [1.2, '#fbfaf6']]) { const z = orZ(x) - .6; if (!inF(x, z, .15) || hits(busy, x, z)) continue; b.shape('box', V(x, YB + .02, z), V(.26, .12, .12), C(col)); b.shape('box', V(x, YB + .1, z + .061), V(.22, .03, .004), C('#4a6a8a')); for (const sd of [-1, 1]) b.shape('cyl12', V(x + sd * .08, YB + .02, z + .06), V(.025, .006, .025), C('#2a2a2a'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(x, YB + .1, z + .12), V(.2, .006, .12), C(COLOR[Math.floor(r() * 6)])); busy.push({ x, z, r: .16 }); }
    for (const [x, col] of [[-.9, '#f07a3a'], [.5, '#2fa3d9']]) { const z = orZ(x) - .45; if (!hits(busy, x, z)) b.shape('cone4', V(x, YB, z), V(.08, .07, .07), C(col), { rot: E(0, .785, 0) }); }
    // los kayaks remando entre las islas, los pelícanos y las fragatas
    for (const [x, z, a] of [[-.1, .6, .4], [.1, .8, .3], [1.0, .9, -.4], [-1.2, 1.2, .8], [.4, 1.7, .2]]) if (mar(x, z) && inF(x, z, .1)) { b.shape('box', V(x, YW + .004, z), V(.035, .02, .17), C(COLOR[Math.floor(r() * 6)]), { rot: E(0, a, 0) }); person(b, x, z, 2, YW - T); }
    for (let i = 0; i < 8; i++) volando(b, -1.5 + r() * 3, T + .5 + r() * .3, -.5 + r() * 2.2, r() * 6, i % 3 ? '#fbfaf6' : '#26262c');
    orilla(b, r, busy, (x, z) => at(x, z) === 'desert' && hy(x, z) < .05 && !hits(busy, x, z, .03), { at, keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Misión de San Javier =====================
  // La misión manda: el templo de piedra oscura de la sierra, macizo y labrado, con su portada de tres cuerpos, su
  // torre con la cúpula y sus muros gruesos; el olivo viejísimo de tronco retorcido en la huerta, el oasis con las
  // palmas datileras y el arroyo; las montañas de roca de la Sierra de la Giganta alrededor; los peregrinos.
  function sanjavier7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14820);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, (x, z) => Math.hypot(x, z - .2) < 1.3 ? 'grass' : 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 14820, W.piso);
    const busy = [], PI = ['#8a7a68', '#9a8a76', '#7a6a58', '#a89884'];
    sierra(b, -1.2, -2.0, 1.0, 8, .14, { sq: .5, cols: ['#a8846a', '#9a7a60', '#8e7058', '#826650'] }); sierra(b, .7, -2.15, 1.0, 7, .14, { sq: .45, cols: ['#a8846a', '#9a7a60', '#8e7058'] });
    busy.push({ x: -1.2, z: -2.0, r: .8 }, { x: .7, z: -2.15, r: .8 });
    // el templo de piedra oscura: la nave maciza, la portada labrada de tres cuerpos y la torre con su cúpula
    const MX = -.2, MZ = -.7, FZ = MZ + .45;
    b.shape('box', V(MX, T, MZ), V(.44, .36, .9), C(PI[0])); b.shape('box', V(MX, T + .36, MZ), V(.46, .025, .92), C(PI[2]));
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) b.shape('box', V(MX + sd * .25, T, MZ - .3 + k * .3), V(.06, .3, .07), C(PI[2]));
    b.shape('cyl12', V(MX, T + .38, MZ - .25), V(.15, .1, .15), C(PI[1])); b.shape('ico1', V(MX, T + .48, MZ - .25), V(.15, .15, .15), C(PI[3])); b.shape('cyl12', V(MX, T + .62, MZ - .25), V(.04, .05, .04), C(PI[1]));
    b.shape('box', V(MX, T, FZ), V(.5, .54, .08), C(PI[1]));
    for (let p = 0; p < 3; p++) for (const sd of [-1, 1]) { b.shape('cyl6', V(MX + sd * .12, T + .02 + p * .17, FZ + .05), V(.016, .15, .016), C(PI[3])); b.shape('box', V(MX + sd * .2, T + .06 + p * .17, FZ + .045), V(.05, .08, .004), C(PI[2])); }
    b.shape('box', V(MX, T, FZ + .042), V(.1, .17, .006), C('#4a3020')); b.shape('cyl12', V(MX, T + .17, FZ + .042), V(.05, .006, .05), C('#4a3020'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(MX, T + .3, FZ + .043), V(.05, .07, .004), C(OSCURO)); b.shape('cone4', V(MX, T + .54, FZ), V(.2, .1, .04), C(PI[1]), { rot: E(0, .785, 0) });
    { const tx = MX + .33, tz = FZ - .08; b.shape('box', V(tx, T, tz), V(.18, .52, .18), C(PI[0])); b.shape('box', V(tx, T + .52, tz), V(.15, .16, .15), C(PI[1])); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(tx + u * .076, T + .56, tz + v * .076), V(v ? .06 : .004, .09, u ? .06 : .004), C(OSCURO)); b.shape('ico1', V(tx, T + .68, tz), V(.07, .08, .07), C(PI[3])); b.shape('box', V(tx, T + .76, tz), V(.006, .06, .006), C('#3a3a3a')); }
    busy.push({ x: MX, z: MZ, r: .55 }, { x: MX + .33, z: FZ - .08, r: .14 });
    // el olivo viejísimo de tronco retorcido en la huerta
    { const x = .85, z = .1; for (let k = 0; k < 3; k++) bar(b, V(x + (k - 1) * .02, T, z), V(x + (k - 1) * .08, T + .2 + k * .03, z + (k - 1) * .04), .025 - k * .004, '#6a5a48'); for (let k = 0; k < 7; k++) b.shape('oct1', V(x + (r() - .5) * .35, T + .25 + r() * .1, z + (r() - .5) * .3), V(.1, .06, .09), C(['#8a9a6a', '#7a8a5e', '#9aa878'][k % 3]), { sway: .3 }); person(b, x + .2, z + .2, 3); busy.push({ x, z, r: .26 }); }
    // el oasis con las palmas datileras y el arroyo
    for (let x = -2.4; x < 2.4; x += .12) { const z = 1.3 + Math.sin(x * 1.2) * .2; if (inF(x, z, .02)) b.shape('box', V(x, T + .003, z), V(.13, .005, .14), C('#5aa0a0')); busy.push({ x, z, r: .08 }); }
    for (const [x, z] of puntos(.3, r)) { const zr = 1.3 + Math.sin(x * 1.2) * .2; if (Math.abs(z - zr) > .45 || Math.abs(z - zr) < .12 || hits(busy, x, z) || r() < .3) continue; datilera(b, r, x, z, 1.2); busy.push({ x, z, r: .12 }); }
    // los peregrinos
    gente(b, r, 16, () => { const x = MX + (r() - .5) * 1.2, z = FZ + .15 + r() * .6; return hits(busy, x, z, -.02) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.hypot(x, z - .2) > 1.2 && !hits(busy, x, z, .03), { at, keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Playa El Médano =====================
  // La playa manda: la arena dorada llena de sombrillas de colores, camastros, bañistas y vendedores frente a la
  // bahía de Cabo San Lucas; las motos de agua, el parachute volando jalado por la lancha, los yates y los veleros;
  // a lo lejos, la punta con El Arco; los hoteles y los restaurantes de playa detrás.
  function medano7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14830);
    const orZ = x => .1 + Math.sin(x * .6) * .1;
    const dentro = (x, z) => z > orZ(x) + .05 ? 'sea' : z < -1.2 ? 'town' : 'beach';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 14830, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', arena = (x, z) => at(x, z) === 'beach';
    turquesa(b, r, at);
    // a lo lejos, la punta de granito con El Arco
    { const x = 1.7, z = 1.4; for (let k = 0; k < 6; k++) b.shape('ico1', V(x - .2 + k * .08, YW - .03, z + k * .05), V(.12, .2 + (k % 3) * .08, .1), C(GRANITO[k % 4])); for (const sd of [-1, 1]) b.shape('box', V(x + .3 + sd * .06, YW - .03, z + .3), V(.06, .25, .08), C(GRANITO[1])); b.shape('box', V(x + .3, T + .1, z + .3), V(.2, .07, .09), C(GRANITO[2])); busy.push({ x, z, r: .4 }); }
    // la arena llena de sombrillas, camastros, bañistas y vendedores
    for (const [x, z] of puntos(.17, r)) { if (!arena(x, z) || hits(busy, x, z)) continue; if (r() < .35) { sombrilla(b, x, z, Math.floor(r() * 6)); busy.push({ x, z, r: .07 }); } else if (r() < .25) person(b, x, z, Math.floor(r() * 6), YB - T); }
    for (let k = 0; k < 3; k++) { const x = -1.5 + k * 1.2, z = orZ(x) - .3; person(b, x, z, 3, YB - T); b.shape('box', V(x + .03, YB + .07, z), V(.06, .04, .04), C(COLOR[k])); }
    // las motos de agua, el parachute jalado por la lancha, los yates y los veleros
    for (const [x, z, a] of [[-1.2, .6, 1.4], [.3, .55, -1.6]]) if (mar(x, z)) { b.shape('box', V(x, YW + .01, z), V(.04, .025, .09), C(COLOR[Math.floor(r() * 3)]), { rot: E(0, a, 0) }); person(b, x, z, 2, YW - T + .02); foam(b, x - Math.sin(a) * .1, YW + .005, z - Math.cos(a) * .1, .1, a); }
    { const x = -.4, z = 1.2, a = 1.3; lancha(b, x, YW + .012, z, a, '#e8433a', 1); bar(b, V(x - Math.sin(a) * .1, YW + .03, z - Math.cos(a) * .1), V(x - Math.sin(a) * .5, YW + .5, z - Math.cos(a) * .5), .002, '#e8e0cc'); const px = x - Math.sin(a) * .5, pz = z - Math.cos(a) * .5; b.shape('ico2', V(px, YW + .62, pz), V(.12, .05, .08), C('#f2c230')); for (let k = 0; k < 3; k++) b.shape('box', V(px - .08 + k * .08, YW + .64, pz), V(.08, .006, .08), C(['#e8433a', '#f2c230', '#2fa3d9'][k])); person(b, px, pz, 4, YW - T + .48); }
    for (const [x, z, a] of [[.9, 1.0, .3], [1.3, .55, -.3]]) if (mar(x, z) && inF(x, z, .14)) yate(b, x, z, a);
    for (const [x, z, a] of [[-1.7, 1.2, .3], [.4, 1.8, .5]]) if (mar(x, z) && inF(x, z, .12)) velero(b, x, z, a);
    for (let i = 0; i < 12; i++) { const x = -2 + r() * 3.2, z = orZ(x) + .12 + r() * .35; if (mar(x, z) && inF(x, z, .1)) nadador(b, x, z, false); }
    // los hoteles y los restaurantes de playa detrás
    for (let k = 0; k < 4; k++) { const x = -1.6 + k * 1.0, z = -1.25; if (!inF(x, z, .2)) continue; const h = .35 + (k % 2) * .25; b.shape('box', V(x, T, z), V(.44, h, .28), C(['#f6efe0', '#f2c8a0', '#c8e0e8', '#f6dc98'][k])); for (let y = .06; y < h - .02; y += .065) b.shape('box', V(x, T + y, z + .146), V(.4, .014, .014), C('#8fc4d8')); b.shape('box', V(x, T + h, z), V(.46, .015, .3), C('#c8c0b0')); busy.push({ x, z, r: .26 }); }
    for (let k = 0; k < 4; k++) { const x = -1.6 + k * .9, z = orZ(x) - .7; if (!inF(x, z, .12) || hits(busy, x, z)) continue; palapa(b, x, YB, z, 2.0); for (const sd of [-1, 1]) person(b, x + sd * .06, z + .03, Math.floor(r() * 6), YB - T); busy.push({ x, z, r: .15 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Sierra de la Laguna =====================
  // La sierra manda: la montaña que sube desde el desierto de cardones hasta el bosque de pinos y encinos de arriba,
  // y en lo alto, La Laguna, el llano redondo de pasto verde rodeado de pinos con su arroyo; las tiendas de campaña
  // de los que suben a acampar, la fogata, los caminantes con sus mochilas por la vereda; los venados.
  function sierralaguna7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14840);
    const W = cunas(FLOWER7, lado(FLOWER7, BOSQUE, () => 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => BOSQUE(k)), 14840, W.piso);
    const busy = [];
    // la montaña en capas: del desierto de abajo al bosque de arriba, con el llano de pasto en la cima
    const hy = sierra(b, -.1, -.6, 2.2, 6, .1, { sq: .75, cols: ['#b8a888', '#a8986e', '#7a8a50', '#5f8a44', '#567f3e', '#4f7a3a'] });
    const LX = -.1, LZ = -.6, LR = .55, top = T + hy(LX, LZ);
    b.shape('cyl12', V(LX, top - .005, LZ), V(LR, .012, LR * .75), C('#8ab858')); b.shape('cyl12', V(LX, top + .002, LZ), V(LR * .6, .006, LR * .45), C('#9ac868'));
    for (let k = 0; k < 10; k++) { const t = k / 9, x = LX - LR + t * LR * 2, z = LZ + Math.sin(t * 5) * .1; b.shape('box', V(x, top + .006, z), V(.12, .004, .05), C('#5aa0a0')); }
    // las tiendas de campaña, la fogata y los que acampan
    for (const [dx, dz, col] of [[-.25, .15, '#f07a3a'], [.2, .2, '#2fa3d9'], [.35, -.1, '#5aa860'], [-.35, -.2, '#f2c230']]) { b.shape('cone4', V(LX + dx, top, LZ + dz), V(.08, .07, .07), C(col), { rot: E(0, .785, 0) }); busy.push({ x: LX + dx, z: LZ + dz, r: .08 }); }
    { const x = LX, z = LZ + .05; b.shape('cyl12', V(x, top, z), V(.04, .012, .04), C('#8a8478')); const gl = b.glow; b.glow = 1; b.shape('box', V(x, top + .012, z), V(.03, .02, .025), C('#e8602a')); b.glow = gl; humo(b, r, x, top + .04, z, 2); for (let k = 0; k < 4; k++) { const a = k * 1.57 + .4; person(b, x + Math.cos(a) * .1, z + Math.sin(a) * .08, k, top - T - .015); } }
    for (const [dx, dz] of [[.3, .3], [-.4, .3]]) { const x = LX + dx, z = LZ + dz; b.shape('box', V(x, top + .06, z), V(.035, .035, .09), C('#a87a4a'), { rot: E(0, .8, 0) }); for (const [u, v] of [[-.012, -.035], [.012, -.035], [-.012, .035], [.012, .035]]) b.shape('box', V(x + u, top, z + v), V(.007, .065, .007), C('#7a5a3a')); b.shape('box', V(x + .05, top + .1, z + .03), V(.018, .04, .022), C('#a87a4a')); }
    busy.push({ x: LX, z: LZ, r: LR });
    // la vereda que sube con los caminantes y sus mochilas
    const VE = []; for (let i = 0; i <= 16; i++) { const t = i / 16; VE.push([1.6 - t * 1.4 + Math.sin(t * 8) * .25, 2.0 - t * 2.3]); }
    for (let i = 0; i < VE.length - 1; i++) { const [x0, z0] = VE[i], [x1, z1] = VE[i + 1]; if (!inF(x0, z0, .02)) continue; b.shape('box', V((x0 + x1) / 2, T + hy(x0, z0) - .005, (z0 + z1) / 2), V(.07, .01, Math.hypot(x1 - x0, z1 - z0) + .02), C('#c8b08a'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); busy.push({ x: x0, z: z0, r: .07 }); if (i % 3 === 1) { person(b, x0, z0, i, hy(x0, z0) - .01); b.shape('box', V(x0, T + hy(x0, z0) + .02, z0 - .012), V(.018, .025, .01), C(COLOR[i % 6])); } }
    // el bosque de pinos y encinos arriba, y los cardones del desierto abajo
    for (const [x, z] of puntos(.27, r)) { if (hits(busy, x, z, .03) || r() < .2) continue; const h = hy(x, z), y = T + h - .02; if (h > .25) { if (r() < .6) fir(b, x, y, z, 1.5 + r() * .3, r); else tree(b, x, y, z, 1.8, r, '#4f7a3a'); } else if (r() < .6) saguaro(b, x, y, z, 1.3, r); else paloVerde(b, r, x, z, 1.2, y); busy.push({ x, z, r: .1 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Palmar datilero (rincón de 3) =====================
  // El palmar manda (rehecho 11 dic): el río ancho y verde de Mulegé con su canoa, y en su orilla el palmar de
  // datileras altas, cargadas de racimos naranjas, con el que trepa a cortarlos; los dátiles secándose al sol sobre
  // los petates; el puesto de la orilla con los frascos y los dulces de dátil, el pan y los clientes; las casitas.
  function datiles3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14900);
    const OWN = [0, 1, 2, 3, 4, 5].map(DATILES);
    const W = cunas(T3, lado(T3, DATILES, (x, z) => z * .8 + x * .6 > 1.35 ? 'water' : x > 1.1 && z < .5 ? 'town' : 'desert')), at = W.at;
    floorBlend(g, T3, out3(nb, OWN), 14900, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    for (const [x, z] of puntos3(.24, r)) if (agua(x, z) && r() < .6) b.shape('cyl6', V(x, YW + .003, z), V(.18, .003, .14), C(['#5a9a80', '#4a8a72', '#6aa890'][Math.floor(r() * 3)]));
    // la canoa en el río y los carrizos de la orilla
    { const x = 1.2, z = 1.5; if (agua(x, z)) { b.shape('box', V(x, YW + .005, z), V(.05, .025, .22), C('#7a5a3a'), { rot: E(0, .8, 0) }); person(b, x, z, 2, YW - T); } }
    for (const [x, z] of puntos3(.22, r)) { if (agua(x, z) || !junto(at, x, z, 'water', .15) || r() < .6) continue; for (let k = 0; k < 2; k++) b.shape('cone4', V(x + (k - 1) * .015, T, z), V(.008, .12, .008), C('#8a9a50')); }
    // los dátiles secándose sobre los petates
    for (const [x, z] of [[.55, .45], [.8, .6]]) { b.shape('box', V(x, T + .002, z), V(.2, .006, .14), C('#d8c08a')); for (let k = 0; k < 7; k++) b.shape('box', V(x + (r() - .5) * .17, T + .01, z + (r() - .5) * .11), V(.02, .01, .016), C(['#a85a2a', '#c8743a', '#8a4422'][k % 3])); busy.push({ x, z, r: .12 }); }
    // el puesto con los frascos y los dulces de dátil, el pan y los clientes
    { const x = .2, z = .35; for (const [dx, dz] of [[-.12, -.08], [.12, -.08], [-.12, .08], [.12, .08]]) b.shape('box', V(x + dx, T, z + dz), V(.008, .2, .008), C('#d8d0c0')); b.shape('box', V(x, T + .2, z), V(.3, .01, .22), C('#c8843a')); b.shape('box', V(x, T, z), V(.26, .08, .12), C('#a88158'));
      for (let k = 0; k < 5; k++) { b.shape('cyl12', V(x - .1 + k * .05, T + .08, z - .02), V(.014, .03, .014), C('#c8843a')); b.shape('cyl12', V(x - .1 + k * .05, T + .11, z - .02), V(.015, .006, .015), C('#e8433a')); } for (let k = 0; k < 4; k++) b.shape('box', V(x - .08 + k * .05, T + .085, z + .03), V(.03, .012, .03), C('#8a4a22'));
      person(b, x, z - .12, 3); for (let k = 0; k < 3; k++) person(b, x - .1 + k * .1, z + .16, k + 1); busy.push({ x, z, r: .22 }); }
    // el palmar de datileras altas cargadas, con el que trepa a cortarlas
    { const x = .55, z = 1.0; datilera(b, r, x, z, 1.7); person(b, x, z + .03, 4, .5); bar(b, V(x - .02, T + .5, z + .02), V(x + .02, T + .2, z + .02), .002, '#c8b080'); b.shape('cyl12', V(x + .05, T, z + .08), V(.03, .04, .03), C('#c8a060')); busy.push({ x, z, r: .12 }); }
    fill3(b, r, busy, { step: .3, keep: .65, m: .06, test: (x, z) => !agua(x, z) && at(x, z) !== 'town' && !hits(busy, x, z, .04), plant: (x, z) => { datilera(b, r, x, z, 1.4 + r() * .4); busy.push({ x, z, r: .13 }); } });
    // las casitas del pueblo
    for (const [x, z] of puntos3(.3, r)) { if (at(x, z) !== 'town' || hits(busy, x, z, .03)) continue; casona(b, r, x, z, Math.atan2(-x, -z), { w: .18, d: .14, h: .13 }); busy.push({ x, z, r: .12 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Salina de Guerrero Negro (rincón de 3) =====================
  // La sal manda (rehecho 11 dic): la montaña grande de sal blanquísima que va formando la banda transportadora
  // larga desde arriba; los vasos de evaporación en cuadrícula, rosados, morados y blancos según lo seca que esté la
  // sal; la cosechadora amarilla cortando la costra; la fila de camiones de volteo cargados; las gaviotas y la playa.
  function salina3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14910);
    const OWN = [0, 1, 2, 3, 4, 5].map(SALINA);
    const W = cunas(T3, lado(T3, SALINA, () => 'desert')), at = W.at;
    floorBlend(g, T3, out3(nb, OWN), 14910, W.piso);
    const busy = [];
    // la montaña grande de sal y la banda larga que la va formando
    const MX = .95, MZ = .35; b.shape('cone8', V(MX, T, MZ), V(.36, .38, .3), C('#fbfbfa')); b.shape('cone8', V(MX + .2, T, MZ + .15), V(.2, .22, .18), C('#f6f6f4'));
    for (let k = 0; k < 6; k++) { const a = r() * 6.283; b.shape('box', V(MX + Math.cos(a) * .2, T + .1, MZ + Math.sin(a) * .16), V(.04, .03, .004), C('#e8e8e4'), { rot: E(.6, a, 0) }); }
    bar(b, V(.2, T + .03, 1.0), V(MX, T + .44, MZ), .014, '#6a6460'); bar(b, V(.2, T + .05, 1.0), V(MX, T + .46, MZ), .025, '#3a3a3a'); for (let k = 1; k < 5; k++) { const t = k / 5, x = .2 + (MX - .2) * t, z = 1.0 + (MZ - 1.0) * t, y = T + .03 + .41 * t; b.shape('box', V(x, T, z), V(.015, y - T, .015), C('#6a6460')); }
    b.shape('oct1', V(MX, T + .4, MZ), V(.04, .02, .04), C('#fbfbfa'));
    busy.push({ x: MX, z: MZ, r: .38 }, { x: .55, z: .7, r: .1 });
    // los vasos de evaporación de colores
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const x = -.3 + i * .3, z = .55 + j * .3; if (!inT3(x, z, .14) || hits(busy, x, z, -.05)) continue; const t = (i * 3 + j) % 5; b.shape('box', V(x, T, z), V(.28, .025, .28), C('#d8ccb0')); b.shape('box', V(x, T + .026, z), V(.25, .004, .25), C(['#e8889a', '#d878a8', '#c8a0c8', '#f6f6f2', '#f0b0b8'][t])); if (t === 3) for (let k = 0; k < 4; k++) b.shape('box', V(x + (r() - .5) * .2, T + .03, z + (r() - .5) * .2), V(.05, .006, .03), C('#ffffff')); busy.push({ x, z, r: .14 }); }
    // la cosechadora amarilla cortando la costra
    { const x = .3, z = 1.25; b.shape('box', V(x, T + .04, z), V(.18, .08, .1), C('#f2c230')); b.shape('box', V(x + .05, T + .12, z), V(.07, .06, .07), C('#c8dce4')); b.shape('box', V(x - .12, T + .02, z), V(.06, .03, .14), C('#5a5a5a')); for (const sd of [-1, 1]) b.shape('cyl12', V(x + .04, T + .03, z + sd * .055), V(.035, .012, .035), C('#2a2a2a'), { rot: E(Math.PI / 2, 0, 0) }); busy.push({ x, z, r: .14 }); }
    // la fila de camiones de volteo cargados
    for (let k = 0; k < 3; k++) { const x = 1.3 + k * .02, z = .85 + k * .28, a = -.4; b.shape('box', V(x, T + .05, z), V(.12, .08, .2), C('#e8e4da'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.sin(a) * .14, T + .05, z + Math.cos(a) * .14), V(.11, .09, .08), C('#c8302a'), { rot: E(0, a, 0) }); b.shape('ico1', V(x, T + .1, z), V(.05, .035, .08), C('#fbfbfa')); if (inT3(x, z, .05)) busy.push({ x, z, r: .14 }); }
    for (const [x, z, i] of [[.6, .95, 3], [-.1, 1.6, 4]]) { person(b, x, z, i); b.shape('cyl12', V(x, T + .062, z), V(.014, .01, .014), C('#f2c230')); }
    for (let i = 0; i < 6; i++) volando(b, -.2 + r() * 1.6, T + .5 + r() * .2, .3 + r() * 1.3, r() * 6, '#fbfaf6');
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .35 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Rancho de la sierra (rincón de 3) =====================
  // El rancho manda: la casa de piedra y adobe del rancho sudcaliforniano con su techo de palma y su enramada, el
  // corral de piedra apilada con las cabras, el vaquero con su cuera de gamuza a caballo, la noria con su pila;
  // los quesos secándose en la tabla; el desierto de la sierra con sus cardones y palos verdes.
  function rancho3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14920);
    const W = cunas(T3, lado(T3, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(DESIERTO)), 14920, W.piso);
    const busy = [], PI = ['#a89880', '#988a74', '#b4a68e'];
    // la casa de piedra y adobe con techo de palma y su enramada; los quesos en la tabla
    const CX = .25, CZ = .4; b.shape('box', V(CX, T, CZ), V(.32, .15, .22), C('#c8a880')); b.gable(CX, T + .15, CZ, .36, .26, .1, C('#b89a5a'), 0); b.shape('box', V(CX, T, CZ + .111), V(.06, .1, .004), C('#5a3a22'));
    for (const [dx, dz] of [[-.15, .2], [.15, .2]]) b.shape('cyl6', V(CX + dx, T, CZ + dz), V(.008, .13, .008), C('#7a5a3a')); b.shape('box', V(CX, T + .13, CZ + .17), V(.34, .015, .14), C('#a8946a'));
    b.shape('box', V(CX + .25, T + .07, CZ + .1), V(.12, .008, .06), C('#a88158')); for (let k = 0; k < 4; k++) b.shape('cyl12', V(CX + .2 + k * .03, T + .078, CZ + .1), V(.012, .01, .012), C('#f2ead6'));
    busy.push({ x: CX, z: CZ, r: .25 });
    // el corral de piedra apilada con las cabras
    const KX = .85, KZ = .95; for (let a = 0; a < 6.283; a += .22) b.shape('box', V(KX + Math.cos(a) * .3, T, KZ + Math.sin(a) * .25), V(.07, .07, .05), C(PI[Math.floor(r() * 3)]), { rot: E(0, -a, 0) });
    const cabra = (x, z, a) => { const col = r() < .5 ? '#f2ece0' : '#6a5040'; b.shape('box', V(x, T + .035, z), V(.022, .022, .05), C(col), { rot: E(0, a, 0) }); for (const [u, v] of [[-.007, -.018], [.007, -.018], [-.007, .018], [.007, .018]]) b.shape('box', V(x + Math.cos(a) * u + Math.sin(a) * v, T, z - Math.sin(a) * u + Math.cos(a) * v), V(.004, .03, .004), C(col)); b.shape('box', V(x + Math.sin(a) * .03, T + .05, z + Math.cos(a) * .03), V(.012, .016, .016), C(col)); };
    for (let k = 0; k < 7; k++) cabra(KX + (r() - .5) * .4, KZ + (r() - .5) * .3, r() * 6);
    busy.push({ x: KX, z: KZ, r: .33 });
    // el vaquero con su cuera de gamuza a caballo y la noria con su pila
    { const x = .2, z = 1.1, a = .6, s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x, T + .05, z), V(.035, .035, .1), C('#8a5a3a'), { rot: E(0, a, 0) }); for (const [u, v] of [[-.012, -.035], [.012, -.035], [-.012, .035], [.012, .035]]) b.shape('box', V(x + c * u + s * v, T, z - s * u + c * v), V(.008, .05, .008), C('#8a5a3a')); b.shape('box', V(x + s * .06, T + .09, z + c * .06), V(.02, .05, .025), C('#8a5a3a'), { rot: E(.5, a, 0) }); person(b, x, z, 3, .065); b.shape('box', V(x, T + .09, z), V(.032, .03, .024), C('#c8a070')); b.shape('cyl12', V(x, T + .128, z), V(.028, .005, .028), C('#e8dcb8')); busy.push({ x, z, r: .1 }); }
    { const x = 1.3, z = .4; b.shape('cyl12', V(x, T, z), V(.08, .06, .08), C(PI[0])); b.shape('cyl12', V(x, T + .002, z), V(.065, .062, .065), C('#4a7a8a')); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .07, T, z), V(.012, .16, .012), C('#7a5a3a')); b.shape('box', V(x, T + .16, z), V(.16, .012, .012), C('#7a5a3a')); b.shape('box', V(x + .15, T, z + .1), V(.2, .04, .06), C(PI[1])); busy.push({ x, z, r: .12 }); }
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Pesca de marlin (rincón de 3) =====================
  // El marlin manda: el arco del muelle con la báscula y el marlin azul colgado de la cola, enorme, con su pico y su
  // vela; los pescadores posando para la foto con su trofeo; los yates de pesca blancos con sus tangones y sus
  // sillas de pelea, amarrados en la marina; los pelícanos y el agua turquesa.
  function marlin3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14930);
    const W = cunas(T3, (x, z) => z * .8 + x * .6 > 1.25 ? 'sea' : z < .2 && x < .8 ? 'grass' : 'beach'), at = W.at;
    floorBlend(g, T3, conMar(nb, COSTA, W.piso), 14930, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    turquesa(b, r, at, puntos3);
    // el muelle con el arco y la báscula, y el marlin colgado
    const M0 = [.55, .75], M1 = [1.35, 1.85], ang = Math.atan2(M1[0] - M0[0], M1[1] - M0[1]);
    b.shape('box', V((M0[0] + M1[0]) / 2, T - .01, (M0[1] + M1[1]) / 2), V(.22, .02, Math.hypot(M1[0] - M0[0], M1[1] - M0[1])), C('#a88158'), { rot: E(0, ang, 0) });
    for (let t = 0; t <= 1.001; t += .2) for (const sd of [-1, 1]) b.shape('cyl6', V(M0[0] + (M1[0] - M0[0]) * t + Math.cos(ang) * sd * .1, YW - .03, M0[1] + (M1[1] - M0[1]) * t - Math.sin(ang) * sd * .1), V(.012, T - YW + .03, .012), C('#6e5238'));
    busyLine(busy, ...M0, ...M1, .14);
    const BX = .4, BZ = .5; for (const sd of [-1, 1]) b.shape('box', V(BX + sd * .17, T, BZ), V(.03, .46, .03), C('#e8e4da')); b.shape('box', V(BX, T + .46, BZ), V(.4, .04, .04), C('#e8e4da')); b.shape('box', V(BX, T + .48, BZ + .022), V(.3, .03, .004), C('#2a6ab8')); b.shape('box', V(BX, T + .4, BZ + .02), V(.06, .05, .03), C('#c8c8c0'));
    const AZ = '#1f4a90'; bar(b, V(BX, T + .4, BZ + .02), V(BX, T + .1, BZ + .02), .034, AZ, .022); b.shape('cone4', V(BX, T + .41, BZ + .02), V(.05, .06, .012), C(AZ), { rot: E(Math.PI, 0, 0) });
    for (let k = 0; k < 4; k++) bar(b, V(BX, T + .32 - k * .045, BZ + .02), V(BX + .11 - k * .01, T + .33 - k * .05, BZ + .02), .013, '#2a6ab8');
    bar(b, V(BX, T + .1, BZ + .02), V(BX, T - .02, BZ + .02), .005, '#1f3a60');
    for (let k = 0; k < 4; k++) { person(b, BX - .16 + k * .1, BZ + .17, k + 1); b.shape('cyl12', V(BX - .16 + k * .1, T + .062, BZ + .17), V(.022, .006, .022), C(['#fbfaf6', '#f2c230'][k % 2])); }
    busy.push({ x: BX, z: BZ, r: .22 }, { x: BX, z: BZ + .2, r: .18 });
    // los yates de pesca con tangones y sillas de pelea, y los pelícanos
    for (const [x, z] of [[1.15, 1.25], [1.6, 1.4], [.65, 1.85]]) { if (!mar(x, z) || !inT3(x, z, .1)) continue; const a = ang + Math.PI; yate(b, x, z, a); for (const sd of [-1, 1]) bar(b, V(x + Math.cos(a) * sd * .05, YW + .12, z - Math.sin(a) * sd * .05), V(x + Math.cos(a) * sd * .26 - Math.sin(a) * .1, YW + .3, z - Math.sin(a) * sd * .26 - Math.cos(a) * .1), .004, '#d8d8d0'); b.shape('cyl12', V(x - Math.sin(a) * .13, YW + .04, z - Math.cos(a) * .13), V(.02, .03, .02), C('#f2efe6')); busy.push({ x, z, r: .2 }); }
    for (let k = 0; k < 4; k++) { const t = .25 + k * .18; pelicano(b, M0[0] + (M1[0] - M0[0]) * t + .1, T + .01, M0[1] + (M1[1] - M0[1]) * t, ang + 1.57); }
    for (const [x, z] of puntos3(.24, r)) { if (at(x, z) !== 'beach' || hits(busy, x, z) || r() < .7) continue; palm(b, x, YB, z, 1.3, r); }
    orilla3(b, r, busy, (x, z) => at(x, z) === 'grass' && !hits(busy, x, z, .03), { at, keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Pinturas rupestres (rincón de 3) =====================
  // Las pinturas mandan: el abrigo rocoso grande de la sierra, la pared de roca con su techo saliente, cubierta de
  // figuras gigantes pintadas de rojo y negro (hombres con los brazos en alto, venados, borregos cimarrones,
  // ballenas), unas encima de otras; los visitantes con el guía mirando desde el andador de madera; la sierra.
  function pinturas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14940);
    const W = cunas(T3, lado(T3, MONTE, () => 'grass')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(MONTE)), 14940, W.piso);
    const busy = [];
    // el abrigo rocoso: la pared, el techo saliente y el fondo
    const WZ = .35, X0 = -.35, X1 = 1.4, WH = .5;
    for (let x = X0; x <= X1; x += .18) { b.shape('box', V(x, T - .02, WZ - .12), V(.2, WH + .12, .22), C(ROJA[Math.floor(r() * 5)])); b.shape('box', V(x, T + WH, WZ + .02), V(.2, .1, .32), C(ROJA[Math.floor(r() * 5)])); b.shape('box', V(x, T + WH + .1, WZ - .05), V(.19, .015, .3), C('#7a8a50')); }
    // las figuras gigantes rojas y negras pintadas en la pared
    const fz = WZ - .009, ROJO = '#a8302a', NEGRO = '#2a2420';
    const hombre = (x, y, col, s = 1) => { b.shape('box', V(x, y, fz), V(.03 * s, .14 * s, .003), C(col)); b.shape('oct1', V(x, y + .17 * s, fz), V(.018 * s, .022 * s, .003), C(col)); for (const sd of [-1, 1]) { b.shape('box', V(x + sd * .04 * s, y + .14 * s, fz), V(.008 * s, .08 * s, .003), C(col), { rot: E(0, 0, sd * -.3) }); b.shape('box', V(x + sd * .018 * s, y - .06 * s, fz), V(.008 * s, .08 * s, .003), C(col)); } };
    const animal = (x, y, col, s = 1) => { b.shape('box', V(x, y, fz), V(.1 * s, .035 * s, .003), C(col)); b.shape('box', V(x + .06 * s, y + .03 * s, fz), V(.025 * s, .03 * s, .003), C(col)); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .035 * s, y - .035 * s, fz), V(.008 * s, .04 * s, .003), C(col)); b.shape('box', V(x + .07 * s, y + .06 * s, fz), V(.004, .04 * s, .003), C(col), { rot: E(0, 0, .4) }); };
    for (let k = 0; k < 5; k++) { const x = X0 + .15 + k * .32, two = k % 2; hombre(x, T + .18, two ? NEGRO : ROJO, 1.2); if (k < 4) { const hx = x + .16; for (let j = 0; j < 10; j++) b.shape('box', V(hx + (j % 2 ? .006 : -.006), T + .14 + j * .02, fz - .001), V(.02, .02, .003), C(two ? ROJO : NEGRO)); } }
    animal(X0 + .45, T + .36, ROJO, 1.1); animal(X0 + 1.0, T + .38, NEGRO, 1.2); animal(X1 - .3, T + .1, ROJO, .9);
    busy.push({ x: (X0 + X1) / 2, z: WZ - .05, r: .3 });
    for (let x = X0; x <= X1; x += .25) busy.push({ x, z: WZ - .05, r: .2 });
    // el andador de madera con los visitantes y el guía
    for (let x = X0 + .05; x <= X1 - .1; x += .12) { b.shape('box', V(x, T + .02, WZ + .3), V(.13, .012, .14), C('#a88158')); if (Math.round(x / .12) % 2) b.shape('box', V(x, T + .02, WZ + .37), V(.006, .06, .006), C('#7a5a3a')); }
    b.shape('box', V((X0 + X1) / 2, T + .08, WZ + .37), V(X1 - X0 - .1, .006, .006), C('#7a5a3a'));
    for (let k = 0; k < 6; k++) person(b, X0 + .15 + k * .25, WZ + .28, k, .02);
    busyLine(busy, X0, WZ + .3, X1, WZ + .3, .1);
    // la sierra con sus cardones y matorral
    orilla3(b, r, busy, (x, z) => z > WZ + .45 && !hits(busy, x, z, .04), { at: () => 'desert', keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Almejas chocolatas (rincón de 3) =====================
  // Las almejas mandan: en la playa de Loreto, las almejas chocolatas tatemadas acomodadas en el suelo bajo su
  // fogata de ramas que arde encima; los almejeros saliendo del agua con sus costales y su visor; las cubetas
  // llenas de almejas de concha café brillante; la mesa con los limones y la salsa; la gente comiendo; el mar.
  function almejas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14950);
    const W = cunas(T3, (x, z) => z * .8 + x * .6 > 1.35 ? 'sea' : z < .2 && x < .8 ? 'grass' : 'beach'), at = W.at;
    floorBlend(g, T3, conMar(nb, COSTA, W.piso), 14950, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    turquesa(b, r, at, puntos3);
    const almeja = (x, y, z, a) => b.shape('oct1', V(x, y, z), V(.022, .01, .028), C(['#6a4a32', '#7a5a3e', '#5a3e2a'][Math.floor(r() * 3)]), { rot: E(0, a, 0) });
    // las almejas tatemadas bajo su fogata de ramas
    const FX = .4, FZ = .65;
    for (let k = 0; k < 20; k++) almeja(FX + (r() - .5) * .3, YB + .005, FZ + (r() - .5) * .22, r() * 6);
    const gl = b.glow; b.glow = 1; for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283; bar(b, V(FX + Math.cos(a) * .14, YB + .01, FZ + Math.sin(a) * .1), V(FX - Math.cos(a) * .1, YB + .04, FZ - Math.sin(a) * .08), .008, k % 2 ? '#e8602a' : '#f2902a'); } b.glow = gl;
    humo(b, r, FX, YB + .06, FZ, 4); person(b, FX + .22, FZ, 3, YB - T); busy.push({ x: FX, z: FZ, r: .22 });
    // la mesa con los limones y la salsa, y la gente comiendo
    { const x = .3, z = 1.1; b.shape('box', V(x, YB, z), V(.3, .07, .14), C('#a88158')); for (let k = 0; k < 5; k++) almeja(x - .1 + k * .05, YB + .075, z - .02, k); for (let k = 0; k < 3; k++) b.shape('ico0', V(x + .05 + k * .03, YB + .078, z + .04), V(.012, .012, .012), C('#6ac04a')); b.shape('cyl6', V(x - .12, YB + .07, z + .04), V(.01, .03, .01), C('#c8302a')); for (const [dx, dz] of [[-.12, .12], [.0, .14], [.12, .12]]) person(b, x + dx, z + dz, Math.floor(r() * 6), YB - T); busy.push({ x, z, r: .2 }); }
    // los almejeros saliendo del agua con sus costales y su visor; las cubetas llenas
    for (const [x, z, i] of [[1.1, 1.3, 2], [1.35, 1.05, 4]]) { const y = mar(x, z) ? YW - T : YB - T; person(b, x, z, i, y); b.shape('box', V(x, T + y + .05, z + .012), V(.03, .01, .012), C('#2a3a4a')); b.shape('box', V(x + .03, T + y + .01, z), V(.04, .045, .04), C('#c8b080')); busy.push({ x, z, r: .08 }); }
    for (let k = 0; k < 3; k++) { const x = .85 + k * .08, z = .75; b.shape('cyl12', V(x, YB, z), V(.03, .04, .03), C(['#2fa3d9', '#f2efe6', '#e8433a'][k])); for (let j = 0; j < 3; j++) almeja(x + (j - 1) * .012, YB + .045, z, j); }
    for (const [x, z] of [[1.6, 1.6]]) if (mar(x, z)) lancha(b, x, YW + .012, z, .8, '#2fa3d9', 1);
    for (const [x, z] of puntos3(.26, r)) { if (at(x, z) !== 'beach' || hits(busy, x, z, .03) || r() < .75) continue; palm(b, x, YB, z, 1.3, r); }
    orilla3(b, r, busy, (x, z) => at(x, z) === 'grass' && !hits(busy, x, z, .03), { at, keep: .55 });
    g.add(mesh(b));
    return g;
  }

  return {
    bcs_arco7: { name: 'Arco de Cabo San Lucas · 7', cells: FLOWER7, make: arco7 },
    bcs_sanignacio7: { name: 'Laguna San Ignacio · 7', cells: FLOWER7, make: sanignacio7 },
    bcs_balandra7: { name: 'Playa Balandra · 7', cells: FLOWER7, make: balandra7 },
    bcs_loreto7: { name: 'Misión de Loreto · 7', cells: FLOWER7, make: loreto7 },
    bcs_todossantos7: { name: 'Todos Santos · 7', cells: FLOWER7, make: todossantos7 },
    bcs_malecon7: { name: 'Malecón de La Paz · 7', cells: FLOWER7, make: malecon7 },
    bcs_espiritu7: { name: 'Isla Espíritu Santo · 7', cells: FLOWER7, make: espiritu7 },
    bcs_pulmo7: { name: 'Cabo Pulmo · 7', cells: FLOWER7, make: pulmo7 },
    bcs_corredor7: { name: 'El corredor de Los Cabos · 7', cells: FLOWER7, make: corredor7 },
    bcs_santarosalia7: { name: 'Santa Rosalía · 7', cells: FLOWER7, make: santarosalia7 },
    bcs_cabofalso7: { name: 'Cabo Falso · 7', cells: FLOWER7, make: cabofalso7 },
    bcs_concepcion7: { name: 'Bahía Concepción · 7', cells: FLOWER7, make: concepcion7 },
    bcs_sanjavier7: { name: 'Misión de San Javier · 7', cells: FLOWER7, make: sanjavier7 },
    bcs_medano7: { name: 'Playa El Médano · 7', cells: FLOWER7, make: medano7 },
    bcs_sierralaguna7: { name: 'Sierra de la Laguna · 7', cells: FLOWER7, make: sierralaguna7 },
    bcs_datiles3: { name: 'Palmar datilero · 3', cells: T3, make: datiles3 },
    bcs_salina3: { name: 'Salina de Guerrero Negro · 3', cells: T3, make: salina3 },
    bcs_rancho3: { name: 'Rancho de la sierra · 3', cells: T3, make: rancho3 },
    bcs_marlin3: { name: 'Pesca de marlin · 3', cells: T3, make: marlin3 },
    bcs_pinturas3: { name: 'Pinturas rupestres · 3', cells: T3, make: pinturas3 },
    bcs_almejas3: { name: 'Almejas chocolatas · 3', cells: T3, make: almejas3 },
  };
}
