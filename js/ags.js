// Un solo archivo por estado (4 dic): aquí están todas las joyas y rincones de Aguascalientes, hechos a mano (joyas
// de 7, rincones de 3; ids de estados-piezas.js con su huella: ags_feria7, ags_guayabas3…). Con la vara de los «me
// encanta» (y de Jalisco): el monumento manda, grande y con mucho detalle propio, y la pieza va llena —plazas,
// jardines, gente en grupos, puestos, calles— sin relleno diminuto y sin marcar la orilla (lado(), mancha, nada de
// cordón de casas en el borde). La cantera rosa y el tezontle de la ciudad. Herramientas comunes en mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { palm, foam, fir, fruitTree, headframe, mineMouth } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
const E2 = (x, y, z) => new THREE.Euler(x, y, z, 'YXZ'); // primero se inclina y luego se gira
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste (los tramos de engine.js)
const SIDE = (...t) => k => t[k];
const TP = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const CAMPO = SIDE('field', 'field', 'grass', 'field', 'town', 'field');
// la cantera rosa de Aguascalientes y el tezontle rojo
const ROSA = '#e8c4b0', ROSA2 = '#dcb49e', ROSA3 = '#cfa48c', TEZ = '#a8423a', OSCURO = '#3a2e26';
const CASAS = ['#f2efe6', '#f6dc98', '#e8945a', '#f4b6c8', '#a6d8a0', '#7fc4d4', '#f2c230', '#e8c4b0'];
const COLOR = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#e84a8a', '#9b59b6'];

export function agsPiezas(K) {
  const { T, mesh, floorBlend, person, strip, parkTree, jacaranda } = K;
  const { inF, hits, outerOf, grove, busyLine, humo, seg, bed, banca, iglesia, laurel, kiosko, fuente, stall, arcos, lights,
    mariachiGroup, globero, carA, T3, inT3, out3, fill3, gente, cunas, puntos, puntos3, YW, organo, mezquite,
    mancha, ondula, lado, lancha } = manoKit(K);

  // ---------- reusables de Aguascalientes ----------
  // casa de pueblo: muro de color con zoclo, puerta, ventana con reja y cornisa (o techo de teja)
  const casa = (b, r, x, z, rot, { w = .24, h = .16, d = .2, col = null, y = T, teja = false } = {}) => {
    const R = E(0, rot, 0), s = Math.sin(rot), c = Math.cos(rot), cl = col || CASAS[Math.floor(r() * CASAS.length)];
    b.shape('box', V(x, y, z), V(w, h, d), C(cl), { rot: R }); b.shape('box', V(x, y, z), V(w + .004, .03, d + .004), C(ROSA3), { rot: R });
    if (teja) b.gable(x, y + h, z, w + .04, d + .05, .08, C('#b8553a'), rot); else b.shape('box', V(x, y + h, z), V(w + .012, .016, d + .012), C('#f6f0e2'), { rot: R });
    b.shape('box', V(x + s * (d / 2 + .002), y, z + c * (d / 2 + .002)), V(.04, .09, .004), C('#5a3a2a'), { rot: R });
    b.shape('box', V(x + s * (d / 2 + .002) + c * w * .28, y + .06, z + c * (d / 2 + .002) - s * w * .28), V(.04, .05, .004), C('#3e5a6a'), { rot: R });
  };
  // orilla suelta: lo que se siembre, en manchones, más ralo junto al contorno
  const orilla = (b, r, busy, test, plant, { keep = .5, step = .32, m = .08 } = {}) => grove(b, r, busy, { step, keep, m, test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: (x, z) => { plant(x, z); busy.push({ x, z, r: .13 }); } });
  const alrededor = (b, r) => (x, z) => { const a = Math.atan2(-x, -z); if (r() < .45) casa(b, r, x, z, a, { teja: r() < .4 }); else if (r() < .5) jacaranda(b, x, z, 1, r); else parkTree(b, x, z, 1, r); };
  // torre de iglesia de cantera de tres cuerpos con su remate
  const torre = (b, x, z, { y = T, w = .2, h1 = .45, col = ROSA, trim = ROSA2, dome = null } = {}) => {
    b.shape('box', V(x, y, z), V(w, h1, w), C(col)); b.shape('box', V(x, y + h1, z), V(w + .03, .025, w + .03), C(trim));
    let yy = y + h1 + .025, ww = w * .85;
    for (let k = 0; k < 2; k++) { b.shape('box', V(x, yy, z), V(ww, .18, ww), C(col)); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(x + u * (ww / 2 + .002), yy + .04, z + v * (ww / 2 + .002)), V(v ? ww * .4 : .004, .11, u ? ww * .4 : .004), C(OSCURO)); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(x + u * ww / 2, yy, z + v * ww / 2), V(.012, .18, .012), C(trim)); b.shape('box', V(x, yy + .18, z), V(ww + .02, .02, ww + .02), C(trim)); yy += .2; ww *= .8; }
    b.shape('ico1', V(x, yy, z), V(ww * .6, ww * .7, ww * .6), C(dome || trim)); b.shape('box', V(x, yy + ww * .7, z), V(.006, .06, .006), C('#3a3a3a')); b.shape('box', V(x, yy + ww * .7 + .04, z), V(.03, .006, .006), C('#3a3a3a'));
    return yy + ww * .7;
  };

  // ===================== Feria de San Marcos =====================
  // La rueda de la fortuna manda: la rueda grande de colores dando vueltas despacio con sus canastillas, sobre sus
  // patas en A; a su lado el carrusel de caballitos con su techo de rayas, el barco pirata columpiándose y los
  // juegos chicos; las calles de la feria con los puestos de toldo de colores, el pan, los elotes y los dulces; las
  // guirnaldas de foquitos, el globero, la multitud; árboles sueltos en la orilla.
  function feria7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10800);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10800, W.piso);
    const busy = [];
    b.shape('box', V(0, T - .002, 0), V(3.2, .012, 3.4), C('#d8cdb8'));
    // la rueda: patas en A y su eje (la rueda gira aparte)
    const RX = -.55, RZ = -.85, RH = .95, RR = .78;
    for (const sd of [-1, 1]) { bar(b, V(RX - .35, T, RZ + sd * .14), V(RX, T + RH, RZ + sd * .1), .02, '#c8c8c0'); bar(b, V(RX + .35, T, RZ + sd * .14), V(RX, T + RH, RZ + sd * .1), .02, '#c8c8c0'); }
    b.shape('cyl12', V(RX, T + RH, RZ - .12), V(.03, .24, .03), C('#8a8a8a'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(RX, T, RZ + .3), V(.3, .06, .12), C('#e8433a')); for (let k = 0; k < 6; k++) person(b, RX - .15 + k * .06, RZ + .45 + (k % 2) * .05, k);
    busy.push({ x: RX, z: RZ, r: .45 });
    // el carrusel de caballitos con su techo de rayas
    const CX = .7, CZ = -.55;
    b.shape('cyl12', V(CX, T, CZ), V(.4, .05, .4), C('#f2efe6')); b.shape('cyl12', V(CX, T, CZ), V(.07, .32, .07), C('#f2c230'));
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283, x = CX + Math.cos(a) * .3, z = CZ + Math.sin(a) * .3; b.shape('cyl6', V(x, T + .05, z), V(.006, .28, .006), C('#e8c860')); b.shape('box', V(x, T + .1 + (k % 2) * .04, z), V(.03, .04, .08), C(['#fbfaf6', '#e8433a', '#2fa3d9', '#f2c230'][k % 4]), { rot: E(0, -a, 0) }); if (k % 3 === 0) person(b, x, z, k, .12 + (k % 2) * .04); }
    for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; b.shape('cone4', V(CX + Math.cos(a) * .2, T + .33, CZ + Math.sin(a) * .2), V(.12, .14, .06), C(k % 2 ? '#e8433a' : '#fbfaf6'), { rot: E(0, -a + Math.PI / 2, -Math.PI / 2 + .3) }); }
    b.shape('cone8', V(CX, T + .33, CZ), V(.46, .2, .46), C('#e8433a')); b.shape('cyl12', V(CX, T + .31, CZ), V(.46, .03, .46), C('#f2c230')); b.shape('cone8', V(CX, T + .53, CZ), V(.05, .08, .05), C('#f2c230'));
    busy.push({ x: CX, z: CZ, r: .46 });
    // el barco pirata columpiándose y unas tazas
    const BX = 1.35, BZ = .45;
    for (const sd of [-1, 1]) { bar(b, V(BX - .25, T, BZ + sd * .1), V(BX, T + .45, BZ + sd * .08), .015, '#8a8a8a'); bar(b, V(BX + .25, T, BZ + sd * .1), V(BX, T + .45, BZ + sd * .08), .015, '#8a8a8a'); }
    b.shape('box', V(BX + .12, T + .22, BZ), V(.4, .1, .14), C('#8a5a3a'), { rot: E(0, 0, .35) }); b.shape('box', V(BX + .12, T + .29, BZ), V(.34, .02, .12), C('#c8a060'), { rot: E(0, 0, .35) }); for (let k = 0; k < 5; k++) person(b, BX - .02 + k * .07, BZ, k, .25 + k * .025);
    busy.push({ x: BX, z: BZ, r: .32 });
    for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283, x = -1.3 + Math.cos(a) * .2, z = .3 + Math.sin(a) * .2; b.shape('cyl12', V(x, T, z), V(.07, .07, .07), C(COLOR[k])); person(b, x, z, k, .03); }
    b.shape('cyl12', V(-1.3, T, .3), V(.32, .02, .32), C('#9ab8d0')); busy.push({ x: -1.3, z: .3, r: .34 });
    // las calles de la feria con sus puestos y los foquitos
    for (let k = 0; k < 7; k++) { const x = -1.2 + k * .38, z = 1.05; if (!inF(x, z, .15)) continue; stall(b, x, z, 0, COLOR[k]); for (let m = 0; m < 3; m++) b.shape('oct1', V(x - .03 + m * .03, T + .062, z + .01), V(.014, .012, .014), C(['#e8b070', '#f2c230', '#e84a8a'][m])); person(b, x, z - .1, k); busy.push({ x, z, r: .13 }); }
    for (let k = 0; k < 4; k++) { const x = .0 + k * .3 - .3, z = .1; stall(b, x, z, Math.PI, COLOR[(k + 3) % 7]); person(b, x, z + .1, k + 2); busy.push({ x, z, r: .13 }); }
    for (const [x0, z0, x1, z1] of [[-1.5, .75, 1.5, .8], [-1.4, -.2, 1.0, -.15], [-.1, -1.5, 1.4, -1.1], [-1.6, -.2, -.2, 1.6]]) lights(b, x0, z0, x1, z1, .34);
    globero(b, r, .3, .55); globero(b, r, -.8, 1.4);
    gente(b, r, 60, () => { const x = -1.6 + r() * 3.2, z = -1.4 + r() * 3.0; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, () => true, (x, z) => { if (r() < .5) jacaranda(b, x, z, 1, r); else parkTree(b, x, z, 1, r); }, { keep: .35 });
    g.add(mesh(b));
    // la rueda que gira
    const wb = new Builder(), CAN = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#e84a8a'];
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, a2 = (k + 1) / 16 * 6.283; for (const z of [-.08, .08]) bar(wb, V(Math.cos(a) * RR, Math.sin(a) * RR, z), V(Math.cos(a2) * RR, Math.sin(a2) * RR, z), .01, '#d8d8d0'); bar(wb, V(0, 0, -.08), V(Math.cos(a) * RR, Math.sin(a) * RR, -.08), .005, '#d8d8d0'); bar(wb, V(0, 0, .08), V(Math.cos(a) * RR, Math.sin(a) * RR, .08), .005, '#d8d8d0'); }
    const wm = mesh(wb); wm.position.set(RX, T + RH, RZ); g.add(wm);
    const cans = [];
    for (let k = 0; k < 8; k++) { const cb = new Builder(); cb.shape('box', V(0, -.1, 0), V(.08, .07, .1), C(CAN[k % 6])); cb.shape('box', V(0, -.03, 0), V(.09, .012, .11), C('#f2efe6')); cb.shape('box', V(0, -.03, 0), V(.004, .04, .004), C('#d8d8d0')); const cm = mesh(cb); g.add(cm); cans.push(cm); }
    g.userData.update = t => { const a0 = t * .15; wm.rotation.z = a0; cans.forEach((m, k) => { const a = a0 + k / 8 * 6.283; m.position.set(RX + Math.cos(a) * RR, T + RH + Math.sin(a) * RR, RZ); }); };
    g.userData.update(0);
    return g;
  }

  // ===================== La Catrina monumental =====================
  // La catrina manda: la calavera garbancera de Posada enorme, con su sombrero ancho de plumas y flores, su vestido
  // largo de holanes y el chal, de pie en su jardín; a su alrededor las catrinas chicas de colores, la gente
  // tomándose la foto, los puestos de pan de muerto y de calaveritas; el cempasúchil en las jardineras, el papel
  // picado cruzando arriba; árboles sueltos.
  function catrina7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10810);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, (x, z) => Math.hypot(x, z + .1) < 1.0 ? 'grass' : 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10810, W.piso);
    const busy = [], HUESO = '#f6f2e8';
    // la catrina: vestido de holanes, chal, brazos, la calavera y el sombrero de plumas y flores
    const X = 0, Z = -.35, Y = T + .08;
    b.shape('cyl12', V(X, T, Z), V(.55, .08, .55), C(ROSA2));
    for (let k = 0; k < 4; k++) b.shape('cone8', V(X, Y + k * .18, Z), V(.42 - k * .08, .26, .38 - k * .07), C(['#7a2a5a', '#9a3a7a', '#5a2a6a', '#8a2a5a'][k]));
    for (let k = 0; k < 3; k++) b.shape('cyl12', V(X, Y + .06 + k * .18, Z), V(.42 - k * .08 + .01, .025, .38 - k * .07 + .01), C('#f2c230'));
    b.shape('box', V(X, Y + .72, Z), V(.22, .2, .14), C('#5a2a6a')); b.shape('cone4', V(X, Y + .7, Z), V(.32, .12, .18), C('#e84a8a'));
    for (const sd of [-1, 1]) { bar(b, V(X + sd * .11, Y + .88, Z), V(X + sd * .22, Y + .6, Z + .08), .025, '#5a2a6a'); b.shape('oct1', V(X + sd * .22, Y + .58, Z + .08), V(.03, .03, .03), C(HUESO)); }
    b.shape('cyl6', V(X, Y + .92, Z), V(.03, .06, .03), C(HUESO));
    const HY = Y + 1.08; b.shape('ico2', V(X, HY, Z), V(.12, .13, .11), C(HUESO));
    for (const sd of [-1, 1]) b.shape('oct1', V(X + sd * .045, HY + .01, Z + .095), V(.03, .035, .01), C('#2a2420'));
    b.shape('cone4', V(X, HY - .04, Z + .105), V(.018, .02, .006), C('#2a2420'), { rot: E(Math.PI, 0, 0) }); for (let k = 0; k < 6; k++) b.shape('box', V(X - .04 + k * .016, HY - .07, Z + .1), V(.01, .02, .006), C(k % 2 ? HUESO : '#d8d0c0'));
    b.shape('cyl12', V(X, HY + .08, Z), V(.34, .02, .32), C('#2a2a2a'), { rot: E(.15, 0, 0) }); b.shape('cyl12', V(X, HY + .1, Z - .02), V(.13, .1, .12), C('#2a2a2a'));
    for (let k = 0; k < 7; k++) { const a = k / 7 * 3 + .2; b.shape('cone4', V(X + Math.cos(a) * .1, HY + .18, Z - .05 + Math.sin(a) * .02), V(.03, .25, .015), C(['#f6f2e8', '#e8d8f0', '#fbfaf6'][k % 3]), { rot: E(-.4, 0, (a - 1.7) * .4) }); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; b.shape('oct1', V(X + Math.cos(a) * .2, HY + .11, Z + Math.sin(a) * .19), V(.04, .03, .04), C(['#e8433a', '#f07a1a', '#e84a8a', '#f2c230'][k % 4])); }
    busy.push({ x: X, z: Z, r: .6 });
    // las catrinas chicas de colores alrededor, y los que se toman la foto
    const VES = ['#c8352e', '#2f6fb5', '#3a9a5a', '#f07a3a', '#e84a8a', '#f2c230'];
    for (let k = 0; k < 6; k++) { const a = Math.PI * .1 + k / 5 * Math.PI * .8, x = X + Math.cos(a) * .9, z = Z + Math.sin(a) * .8; b.shape('box', V(x, T, z), V(.12, .06, .12), C(ROSA2)); b.shape('cone8', V(x, T + .06, z), V(.06, .2, .06), C(VES[k])); b.shape('ico1', V(x, T + .3, z), V(.035, .04, .035), C(HUESO)); b.shape('cyl12', V(x, T + .33, z), V(.08, .008, .08), C('#2a2a2a')); for (let m = 0; m < 3; m++) b.shape('oct1', V(x - .03 + m * .03, T + .345, z), V(.014, .012, .014), C(VES[(k + m + 1) % 6])); busy.push({ x, z, r: .1 }); person(b, x + Math.cos(a) * .2, z + Math.sin(a) * .18, k); }
    // el cempasúchil en las jardineras y los puestos de pan de muerto
    for (const [x, z, w] of [[-.75, .55, .5], [.75, .55, .5], [-1.1, -.6, .3], [1.1, -.6, .3]]) { bed(b, x, z, w, .18); for (let k = 0; k < 6; k++) b.shape('oct1', V(x - w / 2 + .05 + k * (w - .1) / 5, T + .045, z), V(.03, .02, .03), C(k % 2 ? '#f07a1a' : '#f2b020')); busy.push({ x, z, r: w / 2 + .05 }); }
    for (let k = 0; k < 4; k++) { const x = -.6 + k * .4, z = 1.15; stall(b, x, z, 0, VES[k + 1]); for (let m = 0; m < 3; m++) b.shape('ico1', V(x - .03 + m * .03, T + .065, z + .01), V(.018, .014, .018), C(k % 2 ? '#d8a050' : '#f6f2e8')); person(b, x, z - .1, k); busy.push({ x, z, r: .13 }); }
    // el papel picado cruzando arriba
    for (const [x0, z0, x1, z1] of [[-1.5, .25, 1.5, .25], [-1.4, .85, 1.4, .9]]) { bar(b, V(x0, T + .42, z0), V(x1, T + .42, z1), .0015, '#5a5a5a'); for (let k = 1; k < 16; k++) { const f = k / 16; b.shape('box', V(x0 + (x1 - x0) * f, T + .39, z0 + (z1 - z0) * f), V(.06, .06, .002), C(COLOR[k % 7])); } }
    gente(b, r, 36, () => { const x = -1.5 + r() * 3, z = -1.2 + r() * 2.7; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.hypot(x, z) > 1.55, alrededor(b, r), { keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Templo de San Antonio =====================
  // El templo manda: la fachada de cantera rosa y amarilla con sus columnas, nichos y su arco de entrada, las dos
  // torres redondas que rematan en cupulitas de azulejo azul, y la cúpula grande dorada al centro sobre su tambor;
  // el atrio con su reja de hierro y los faroles; la calle con las casas de colores sueltas; la gente saliendo de
  // misa, los vendedores de globos y de dulces.
  function sanantonio7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10820);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10820, W.piso);
    const busy = [], AMA = '#ecc890', AZ = '#2f6fb5';
    // la nave en cruz y la cúpula dorada sobre su tambor
    const NX = 0, NZ = -1.0;
    b.shape('box', V(NX, T, NZ), V(.66, .42, 1.1), C(ROSA)); b.shape('box', V(NX, T, NZ - .1), V(1.1, .38, .34), C(ROSA));
    b.shape('box', V(NX, T + .42, NZ), V(.7, .03, 1.14), C(ROSA2)); b.shape('box', V(NX, T + .38, NZ - .1), V(1.14, .03, .38), C(ROSA2));
    for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) b.shape('box', V(NX + sd * .332, T + .2, NZ + .1 + k * .12), V(.006, .12, .05), C('#5f7385'));
    b.shape('cyl12', V(NX, T + .45, NZ - .1), V(.24, .2, .24), C(AMA));
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; b.shape('box', V(NX + Math.cos(a) * .243, T + .5, NZ - .1 + Math.sin(a) * .243), V(.05, .1, .006), C('#5f7385'), { rot: E(0, -a + Math.PI / 2, 0) }); b.shape('box', V(NX + Math.cos(a + .31) * .245, T + .45, NZ - .1 + Math.sin(a + .31) * .245), V(.025, .2, .02), C(ROSA2), { rot: E(0, -a + Math.PI / 2, 0) }); }
    b.shape('ico2', V(NX, T + .65, NZ - .1), V(.25, .26, .25), C('#e8b830')); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; bar(b, V(NX + Math.cos(a) * .24, T + .7, NZ - .1 + Math.sin(a) * .24), V(NX + Math.cos(a) * .05, T + .9, NZ - .1 + Math.sin(a) * .05), .008, '#c89820'); }
    b.shape('cyl12', V(NX, T + .9, NZ - .1), V(.06, .1, .06), C(AMA)); b.shape('ico1', V(NX, T + 1.0, NZ - .1), V(.06, .06, .06), C('#e8b830')); b.shape('box', V(NX, T + 1.06, NZ - .1), V(.006, .08, .006), C('#3a3a3a'));
    // la fachada: dos cuerpos de columnas, nichos, el arco de entrada y el remate
    const FZ = NZ + .57, FW = .7;
    b.shape('box', V(NX, T, FZ), V(FW, .62, .08), C(AMA));
    for (let j = 0; j < 2; j++) { const y = T + j * .3; b.shape('box', V(NX, y + .28, FZ + .042), V(FW + .02, .025, .02), C(ROSA2)); for (const e of [-1, 1]) for (const u of [.2, .3]) b.shape('cyl12', V(NX + e * u, y + .01, FZ + .05), V(.018, .27, .018), C(ROSA)); for (const e of [-1, 1]) { b.shape('box', V(NX + e * .25, y + .08, FZ + .044), V(.06, .14, .006), C(ROSA3)); b.shape('cyl6', V(NX + e * .25, y + .09, FZ + .05), V(.012, .08, .012), C('#f6f2e8')); } }
    b.shape('box', V(NX, T, FZ + .044), V(.18, .22, .006), C('#5a3a2a')); b.shape('cyl12', V(NX, T + .22, FZ + .044), V(.09, .006, .09), C('#5a3a2a'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('cyl12', V(NX, T + .22, FZ + .046), V(.11, .006, .11), C(ROSA2), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('oct1', V(NX, T + .42, FZ + .045), V(.05, .05, .008), C('#5f7385'));
    b.shape('box', V(NX, T + .62, FZ), V(.36, .14, .08), C(AMA)); b.shape('cone4', V(NX, T + .76, FZ), V(.3, .12, .08), C(ROSA)); b.shape('box', V(NX, T + .88, FZ), V(.006, .08, .006), C('#3a3a3a'));
    // las dos torres redondas con sus cupulitas de azulejo azul
    for (const sd of [-1, 1]) {
      const x = NX + sd * (FW / 2 + .12), z = FZ - .06;
      b.shape('box', V(x, T, z), V(.24, .5, .24), C(ROSA)); b.shape('box', V(x, T + .5, z), V(.27, .025, .27), C(ROSA2));
      b.shape('cyl12', V(x, T + .525, z), V(.1, .2, .1), C(AMA)); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; b.shape('box', V(x + Math.cos(a) * .102, T + .56, z + Math.sin(a) * .102), V(.03, .12, .006), C(OSCURO), { rot: E(0, -a + Math.PI / 2, 0) }); b.shape('cyl6', V(x + Math.cos(a + .52) * .1, T + .525, z + Math.sin(a + .52) * .1), V(.01, .2, .01), C(ROSA2)); }
      b.shape('cyl12', V(x, T + .725, z), V(.115, .02, .115), C(ROSA2)); b.shape('cyl12', V(x, T + .745, z), V(.075, .12, .075), C(AMA));
      b.shape('ico2', V(x, T + .865, z), V(.085, .1, .085), C(AZ)); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; b.shape('box', V(x + Math.cos(a) * .07, T + .9, z + Math.sin(a) * .07), V(.012, .05, .012), C('#fbfaf6'), { rot: E(0, -a, 0) }); }
      b.shape('cyl6', V(x, T + .96, z), V(.02, .04, .02), C(AMA)); b.shape('box', V(x, T + 1.0, z), V(.006, .06, .006), C('#3a3a3a'));
    }
    busy.push({ x: NX, z: NZ, r: .75 }, { x: NX, z: FZ, r: .6 });
    // el atrio con su reja y faroles
    const AZZ = FZ + .35; b.shape('box', V(NX, T, AZZ), V(1.5, .03, .5), C('#e6dcc8'));
    for (let k = 0; k < 16; k++) b.shape('box', V(NX - .75 + k * .1, T + .03, AZZ + .25), V(.006, .1, .006), C('#2a2a2a')); bar(b, V(NX - .75, T + .12, AZZ + .25), V(NX + .75, T + .12, AZZ + .25), .004, '#2a2a2a');
    for (const sd of [-1, 1]) { b.shape('box', V(NX + sd * .2, T + .03, AZZ + .25), V(.06, .16, .06), C(ROSA2)); b.shape('cyl6', V(NX + sd * .7, T + .03, AZZ - .15), V(.008, .2, .008), C('#2a2e36')); b.shape('oct1', V(NX + sd * .7, T + .24, AZZ - .15), V(.016, .018, .016), C('#fff1b8')); }
    for (let k = 0; k < 12; k++) person(b, NX - .5 + (k % 6) * .2, AZZ - .1 + Math.floor(k / 6) * .2, k, .03);
    busy.push({ x: NX, z: AZZ, r: .5 });
    // la calle con los vendedores y las casas de colores sueltas
    strip(b, -2.3, AZZ + .55, 2.3, AZZ + .55, .3, '#bcae98', T + .003);
    globero(b, r, -.45, AZZ + .55); globero(b, r, .6, AZZ + .6);
    for (let k = 0; k < 3; k++) { const x = -1.0 + k * 1.0, z = AZZ + .95; stall(b, x, z, 0, COLOR[k * 2]); person(b, x, z - .1, k); busy.push({ x, z, r: .13 }); }
    for (let i = 0; i < 6; i++) carA(b, -1.8 + i * .7, AZZ + .55 + (i % 2 ? .07 : -.07), 0, COLOR[i]);
    gente(b, r, 24, () => { const x = -1.6 + r() * 3.2, z = AZZ + .25 + r() * 1.2; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => z < -1.55 || Math.abs(x) > 1.0 && z < AZZ + .2 || z > AZZ + 1.15, alrededor(b, r), { keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Catedral de Aguascalientes =====================
  // La catedral manda: la catedral de cantera rosa con su fachada barroca de tres cuerpos, las dos torres de tres
  // cuerpos y la cúpula de azulejo; enfrente la Plaza de la Patria con la Exedra: la columna alta con su águila al
  // centro de la media rueda de columnas, y la fuente; los portales a un lado, el globero, los boleros, la gente;
  // jardineras con laureles; casas sueltas en la orilla.
  function catedral7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10830);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10830, W.piso);
    const busy = [];
    // la nave y la cúpula de azulejo
    const NX = -.1, NZ = -1.15;
    b.shape('box', V(NX, T, NZ), V(.7, .44, 1.0), C(ROSA)); b.shape('box', V(NX, T + .44, NZ), V(.74, .03, 1.04), C(ROSA2));
    for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) b.shape('box', V(NX + sd * .352, T + .22, NZ - .35 + k * .22), V(.006, .12, .05), C('#5f7385'));
    b.shape('cyl12', V(NX, T + .47, NZ - .2), V(.2, .14, .2), C(ROSA)); b.shape('ico2', V(NX, T + .61, NZ - .2), V(.2, .22, .2), C('#3a7ab8'));
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; b.shape('box', V(NX + Math.cos(a) * .17, T + .7, NZ - .2 + Math.sin(a) * .17), V(.03, .08, .02), C('#f2c230'), { rot: E(0, -a, 0) }); }
    b.shape('cyl12', V(NX, T + .82, NZ - .2), V(.05, .08, .05), C(ROSA)); b.shape('box', V(NX, T + .9, NZ - .2), V(.006, .07, .006), C('#3a3a3a'));
    // la fachada barroca de tres cuerpos
    const FZ = NZ + .52, FW = .74;
    b.shape('box', V(NX, T, FZ), V(FW, .66, .1), C(ROSA));
    for (let j = 0; j < 3; j++) { const y = T + j * .22, w = FW * (1 - j * .2); b.shape('box', V(NX, y + .2, FZ + .052), V(w, .02, .02), C(ROSA3)); for (const e of [-1, 1]) for (const u of [.32, .42]) if (u * FW < w / 1.6) b.shape('cyl12', V(NX + e * u * FW * .8, y + .01, FZ + .06), V(.017, .19, .017), C(ROSA2)); for (const e of [-1, 1]) { b.shape('box', V(NX + e * w * .27, y + .05, FZ + .053), V(.05, .12, .006), C(ROSA3)); b.shape('cyl6', V(NX + e * w * .27, y + .06, FZ + .058), V(.01, .07, .01), C('#f6f2e8')); } }
    b.shape('box', V(NX, T, FZ + .054), V(.16, .22, .006), C('#5a3a2a')); b.shape('cyl12', V(NX, T + .22, FZ + .054), V(.08, .006, .08), C('#5a3a2a'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('oct1', V(NX, T + .42, FZ + .055), V(.045, .045, .008), C('#5f7385'));
    b.shape('box', V(NX, T + .66, FZ), V(.3, .12, .08), C(ROSA)); b.shape('cone4', V(NX, T + .78, FZ), V(.24, .08, .08), C(ROSA2)); b.shape('box', V(NX, T + .86, FZ), V(.006, .07, .006), C('#3a3a3a'));
    for (const sd of [-1, 1]) torre(b, NX + sd * (FW / 2 + .11), FZ - .05, { w: .22, h1: .55 });
    busy.push({ x: NX, z: NZ, r: .75 }, { x: NX, z: FZ, r: .6 });
    // la Plaza de la Patria: la Exedra con su columna y su águila, la fuente
    const PZ = .75;
    b.shape('box', V(0, T - .002, PZ), V(2.2, .012, 1.4), C('#e2d8c4'));
    const EX = .1, EZ = PZ + .15;
    for (let k = 0; k <= 10; k++) { const a = Math.PI + k / 10 * Math.PI, x = EX + Math.cos(a) * .55, z = EZ - Math.sin(a) * .45; b.shape('cyl12', V(x, T, z), V(.025, .28, .025), C(ROSA)); b.shape('box', V(x, T + .28, z), V(.06, .03, .06), C(ROSA2)); }
    for (let k = 0; k < 10; k++) { const a = Math.PI + (k + .5) / 10 * Math.PI; b.shape('box', V(EX + Math.cos(a) * .55, T + .3, EZ - Math.sin(a) * .45), V(.18, .03, .04), C(ROSA2), { rot: E(0, a - Math.PI / 2, 0) }); }
    b.shape('box', V(EX, T, EZ), V(.18, .12, .18), C(ROSA2)); b.shape('cyl12', V(EX, T + .12, EZ), V(.04, .7, .04), C(ROSA)); b.shape('box', V(EX, T + .82, EZ), V(.1, .04, .1), C(ROSA2));
    b.shape('oct1', V(EX, T + .9, EZ), V(.05, .04, .04), C('#5a5a4a')); for (const sd of [-1, 1]) b.shape('box', V(EX + sd * .07, T + .92, EZ), V(.1, .006, .04), C('#5a5a4a'), { rot: E(0, 0, sd * .5) });
    busy.push({ x: EX, z: EZ, r: .55 });
    fuente(b, -.95, PZ - .15, 1.0, ROSA, ROSA2); busy.push({ x: -.95, z: PZ - .15, r: .25 });
    for (const [x, z] of [[-.9, PZ + .45], [1.0, PZ - .3], [1.05, PZ + .45]]) { bed(b, x, z, .3, .2); laurel(b, x, z, 1.0, r); busy.push({ x, z, r: .2 }); }
    for (const [x, z, a] of [[-.45, PZ - .4, 0], [.6, PZ - .4, 0], [-.45, PZ + .55, 0]]) { banca(b, x, z, a); person(b, x, z, Math.floor(r() * 6), .02); }
    // los portales a la derecha de la catedral
    const PX = 1.2, PZ2 = -.75; b.shape('box', V(PX + .1, T, PZ2), V(.28, .34, .8), C(TEZ)); b.shape('box', V(PX + .1, T + .34, PZ2), V(.3, .03, .82), C(ROSA2)); arcos(b, PX - .05, PZ2 - .35, PX - .05, PZ2 + .35, 4, .2, ROSA, true); busy.push({ x: PX, z: PZ2, r: .3 }, { x: PX, z: PZ2 + .3, r: .2 }, { x: PX, z: PZ2 - .3, r: .2 });
    globero(b, r, .55, PZ + .65); { const x = -1.3, z = PZ + .15; b.shape('box', V(x, T, z), V(.07, .1, .06), C('#8a5a3a')); person(b, x, z, 1, .06); person(b, x, z + .07, 3); }
    gente(b, r, 32, () => { const x = -1.4 + r() * 2.8, z = FZ + .2 + r() * 1.8; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => z < -1.6 || Math.abs(x) > 1.7, alrededor(b, r), { keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Palacio de Gobierno =====================
  // El palacio manda: el edificio grande de tezontle rojo con sus marcos de cantera rosa, sus ventanas con balcón y
  // la portada con el reloj; por dentro, el patio de dos pisos de arcos con los murales de colores en las paredes y
  // la escalera; enfrente la plaza con la gente, los faroles, los árboles en sus jardineras; la catedral asomando a
  // un lado; casas sueltas en la orilla.
  function palacio7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10840);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10840, W.piso);
    const busy = [];
    const X = 0, Z = -.75, WD = 1.9, D = 1.25, H = .46, h2 = H / 2;
    // el cuadro del palacio: cuatro crujías de tezontle alrededor del patio
    for (const [cx, cz, w, d] of [[X, Z + D / 2 - .15, WD, .3], [X, Z - D / 2 + .15, WD, .3], [X - WD / 2 + .15, Z, .3, D - .6], [X + WD / 2 - .15, Z, .3, D - .6]]) { b.shape('box', V(cx, T, cz), V(w, H, d), C(TEZ)); b.shape('box', V(cx, T + H, cz), V(w + .03, .03, d + .03), C(ROSA2)); b.shape('box', V(cx, T + h2 - .01, cz), V(w + .015, .02, d + .015), C(ROSA)); }
    // la fachada: ventanas con balcón, la portada y el reloj
    const FZ = Z + D / 2 + .002;
    for (let k = 0; k < 10; k++) { const x = X - WD * .45 + k * WD * .9 / 9; if (Math.abs(x - X) < .18) continue; for (const y of [.05, h2 + .04]) { b.shape('box', V(x, T + y, FZ), V(.07, .13, .006), C(ROSA)); b.shape('box', V(x, T + y + .02, FZ + .002), V(.045, .09, .006), C('#5f7385')); } b.shape('box', V(x, T + h2 + .03, FZ + .02), V(.09, .008, .04), C('#2a2a2a')); }
    b.shape('box', V(X, T, FZ + .02), V(.32, H + .1, .04), C(ROSA)); b.shape('box', V(X, T, FZ + .042), V(.14, .22, .006), C('#5a3a2a')); b.shape('cyl12', V(X, T + .22, FZ + .042), V(.07, .006, .07), C('#5a3a2a'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(X, T + .3, FZ + .042), V(.1, .12, .006), C('#5f7385')); b.shape('box', V(X, T + .29, FZ + .07), V(.16, .008, .06), C('#2a2a2a'));
    b.shape('box', V(X, T + H + .1, FZ + .02), V(.22, .14, .04), C(ROSA)); b.shape('cyl12', V(X, T + H + .17, FZ + .045), V(.045, .006, .045), C('#fbfaf4'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(X, T + H + .24, FZ + .02), V(.008, .1, .008), C('#3a3a3a')); b.shape('box', V(X + .04, T + H + .3, FZ + .02), V(.08, .05, .004), C('#2f8a4a'));
    // el patio: dos pisos de arcos con los murales de colores
    const PZ = Z, PW = WD - .6, PD = D - .6;
    b.shape('box', V(X, T - .002, PZ), V(PW, .012, PD), C('#d8ccb4'));
    for (const [x0, z0, x1, z1] of [[X - PW / 2, PZ - PD / 2, X + PW / 2, PZ - PD / 2], [X - PW / 2, PZ + PD / 2, X + PW / 2, PZ + PD / 2]]) { arcos(b, x0, z0, x1, z1, 6, h2, ROSA, false); arcos(b, x0, z0, x1, z1, 6, h2 * .9, ROSA, false, T + h2); }
    for (const [x0, z0, x1, z1] of [[X - PW / 2, PZ - PD / 2, X - PW / 2, PZ + PD / 2], [X + PW / 2, PZ - PD / 2, X + PW / 2, PZ + PD / 2]]) { arcos(b, x0, z0, x1, z1, 3, h2, ROSA, false); arcos(b, x0, z0, x1, z1, 3, h2 * .9, ROSA, false, T + h2); }
    const MUR = ['#c8352e', '#2f6fb5', '#f2c230', '#3a9a5a', '#e8945a', '#7a3aa8'];
    for (let k = 0; k < 6; k++) { const x = X - PW / 2 + .1 + k * (PW - .2) / 5; b.shape('box', V(x, T + h2 + .03, PZ - PD / 2 - .07), V(PW / 6.5, h2 * .7, .006), C(MUR[k])); for (let m = 0; m < 3; m++) b.shape('box', V(x - .03 + m * .03, T + h2 + .06 + (m % 2) * .04, PZ - PD / 2 - .065), V(.02, .05, .004), C(MUR[(k + m + 2) % 6])); }
    for (let k = 0; k < 5; k++) b.shape('box', V(X + PW / 2 - .1, T + k * .045, PZ + PD / 2 - .25 + k * .05), V(.16, .045, .05), C(ROSA2));
    for (let k = 0; k < 8; k++) person(b, X - PW / 2 + .15 + (k % 4) * .3, PZ - .15 + Math.floor(k / 4) * .3, k);
    busy.push({ x: X, z: Z, r: .2 }); busyLine(busy, X - WD / 2 + .1, Z, X + WD / 2 - .1, Z, .72);
    // la plaza enfrente: jardineras con árboles, faroles, bancas, gente
    const QZ = .95;
    b.shape('box', V(0, T - .002, QZ), V(2.2, .012, 1.0), C('#e2d8c4'));
    for (const [x, z] of [[-.85, QZ - .1], [-.3, QZ + .25], [.3, QZ + .25], [.85, QZ - .1]]) { bed(b, x, z, .3, .2); laurel(b, x, z, 1.05, r); busy.push({ x, z, r: .2 }); }
    for (const [x, z] of [[-1.1, QZ + .35], [1.1, QZ + .35], [-.55, QZ - .35], [.55, QZ - .35]]) { b.shape('cyl6', V(x, T, z), V(.007, .2, .007), C('#2a2e36')); b.shape('oct1', V(x, T + .21, z), V(.015, .017, .015), C('#fff1b8')); }
    for (const [x, z] of [[-.6, QZ + .05], [0, QZ - .05], [.6, QZ + .05]]) { banca(b, x, z, 0); person(b, x, z, Math.floor(r() * 6), .02); }
    // la catedral asomando a la derecha
    const KX = 1.55, KZ = -.2; b.shape('box', V(KX, T, KZ), V(.3, .4, .5), C(ROSA)); torre(b, KX - .05, KZ + .2, { w: .16, h1: .42 }); busy.push({ x: KX, z: KZ, r: .3 });
    gente(b, r, 30, () => { const x = -1.4 + r() * 2.8, z = FZ + .1 + r() * 1.3; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => z < -1.55 || Math.abs(x) > 1.75 || z > 1.5, alrededor(b, r), { keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Jardín de San Marcos =====================
  // La balaustrada manda: el jardín rectangular cercado por su balaustrada de cantera rosa con sus pilares, sus
  // jarrones y sus cuatro puertas; adentro los andadores en cruz, la fuente al centro, los árboles altos en hileras,
  // las bancas con la gente; al norte el templo de San Marcos con su torre y su atrio; alrededor la calle con los
  // puestos y la gente.
  function jardin7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10850);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, (x, z) => Math.abs(x) < 1.05 && z > -.55 && z < 1.2 ? 'grass' : 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10850, W.piso);
    const busy = [], X0 = -1.1, X1 = 1.1, Z0 = -.6, Z1 = 1.25;
    // la balaustrada con sus pilares, jarrones y las cuatro puertas
    const bal = (ax, az, bx2, bz) => { const L = Math.hypot(bx2 - ax, bz - az), n = Math.round(L / .045), a = -Math.atan2(bz - az, bx2 - ax); seg(b, ax, az, bx2, bz, .05, .03, ROSA2); seg(b, ax, az, bx2, bz, .055, .02, ROSA, T + .12); for (let k = 0; k <= n; k++) { const f = k / n; b.shape('cyl6', V(ax + (bx2 - ax) * f, T + .03, az + (bz - az) * f), V(.012, .09, .012), C(ROSA)); } for (let k = 0; k <= Math.round(L / .4); k++) { const f = k / Math.round(L / .4), x = ax + (bx2 - ax) * f, z = az + (bz - az) * f; b.shape('box', V(x, T, z), V(.07, .17, .07), C(ROSA2)); b.shape('ico1', V(x, T + .2, z), V(.035, .04, .035), C(ROSA3)); } };
    const MX = 0, MZ = (Z0 + Z1) / 2;
    bal(X0, Z0, MX - .15, Z0); bal(MX + .15, Z0, X1, Z0); bal(X0, Z1, MX - .15, Z1); bal(MX + .15, Z1, X1, Z1);
    bal(X0, Z0, X0, MZ - .15); bal(X0, MZ + .15, X0, Z1); bal(X1, Z0, X1, MZ - .15); bal(X1, MZ + .15, X1, Z1);
    for (const [x, z] of [[MX - .15, Z0], [MX + .15, Z0], [MX - .15, Z1], [MX + .15, Z1], [X0, MZ - .15], [X0, MZ + .15], [X1, MZ - .15], [X1, MZ + .15]]) { b.shape('box', V(x, T, z), V(.09, .26, .09), C(ROSA)); b.shape('ico1', V(x, T + .29, z), V(.04, .05, .04), C(ROSA3)); }
    busyLine(busy, X0, Z0, X1, Z0, .06); busyLine(busy, X0, Z1, X1, Z1, .06); busyLine(busy, X0, Z0, X0, Z1, .06); busyLine(busy, X1, Z0, X1, Z1, .06);
    // los andadores en cruz y la fuente al centro
    strip(b, X0, MZ, X1, MZ, .26, '#e2d6c0', T + .003); strip(b, MX, Z0, MX, Z1, .26, '#e2d6c0', T + .003);
    b.shape('cyl12', V(MX, T, MZ), V(.32, .02, .32), C('#e2d6c0')); fuente(b, MX, MZ, 1.1, ROSA, ROSA2); busy.push({ x: MX, z: MZ, r: .34 });
    busyLine(busy, X0, MZ, X1, MZ, .14); busyLine(busy, MX, Z0, MX, Z1, .14);
    // los árboles altos en hileras y las bancas con la gente
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const x = MX + sx * (.3 + i * .26), z = MZ + sz * (.3 + j * .3); if (hits(busy, x, z)) continue; laurel(b, x, z, 1.35, r); busy.push({ x, z, r: .1 }); }
    for (const [x, z, a] of [[-.55, MZ - .16, 0], [.55, MZ - .16, 0], [-.55, MZ + .16, 0], [.55, MZ + .16, 0], [MX - .16, Z0 + .35, Math.PI / 2], [MX + .16, Z1 - .35, Math.PI / 2]]) { banca(b, x, z, a); person(b, x, z, Math.floor(r() * 6), .02); }
    gente(b, r, 24, () => { const t = r(), x = t < .5 ? X0 + r() * (X1 - X0) : MX + (r() - .5) * .2, z = t < .5 ? MZ + (r() - .5) * .2 : Z0 + r() * (Z1 - Z0); return hits(busy, x, z, -.08) ? null : [x, z]; });
    // el templo de San Marcos al norte, con su atrio
    iglesia(b, .1, -1.55, { w: .42, l: .62, h: .3, col: ROSA, trim: ROSA3, front: '#eccab6', dome: '#d8a060', roof: '#d8c4b0', towers: 1, th: .78, tw: .15, r });
    b.shape('box', V(.1, T, -1.12), V(.8, .025, .2), C('#e6dcc8')); busy.push({ x: .1, z: -1.5, r: .45 });
    // la calle alrededor con los puestos y la gente
    for (const [x, z, a] of [[-1.45, .1, Math.PI / 2], [-1.45, .7, Math.PI / 2], [1.45, .1, -Math.PI / 2], [1.45, .7, -Math.PI / 2], [-.5, 1.55, 0], [.5, 1.55, 0]]) { if (!inF(x, z, .15)) continue; stall(b, x, z, a, COLOR[Math.floor(r() * 7)]); person(b, x + Math.sin(a) * .1, z + Math.cos(a) * .1, 2); busy.push({ x, z, r: .13 }); }
    gente(b, r, 18, () => { const x = -1.7 + r() * 3.4, z = -1.2 + r() * 3.0; return hits(busy, x, z, .02) || !inF(x, z, .2) || (Math.abs(x) < X1 + .05 && z > Z0 - .05 && z < Z1 + .05) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => (Math.abs(x) > 1.45 || z < -1.2 || z > 1.6) && !hits(busy, x, z, .1), alrededor(b, r), { keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cristo Roto =====================
  // El Cristo manda: la escultura enorme del Cristo partido que sale del agua de la presa, la cabeza con su corona,
  // el torso abierto y un brazo que se alza aparte, sobre su islote de roca; las lanchas que llevan a la gente, el
  // embarcadero con su palapa y el andador de la orilla con el viacrucis de estatuas; la presa grande y azul; los
  // cerros secos con el matorral al noreste.
  function cristoroto7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10860);
    const OWN = SIDE('water', 'water', 'water', 'water', 'grass', 'desert');
    const orZ = x => -.85 + Math.sin(x * 1.2) * .15 + Math.max(0, x - .5) * .3;
    const W = cunas(FLOWER7, lado(FLOWER7, OWN, (x, z) => z > orZ(x) ? 'water' : x > .6 ? 'desert' : 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => OWN(k)), 10860, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    for (const [x, z] of puntos(.28, r)) if (agua(x, z) && r() < .55) b.shape('cyl6', V(x, YW + .003, z), V(.2, .003, .15), C(['#5a8ab8', '#4a7aa8', '#6a9ac8'][Math.floor(r() * 3)]));
    // el islote y el Cristo partido
    const X = .1, Z = .45, PI = ['#b8b0a0', '#a8a090', '#c4bcac'];
    b.shape('ico1', V(X, YW - .05, Z), V(.55, .14, .42), C('#8a8478')); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; b.shape('ico0', V(X + Math.cos(a) * .45, YW, Z + Math.sin(a) * .34), V(.1, .06, .08), C('#7a7468'), { rot: E(r(), r(), 0) }); foam(b, X + Math.cos(a) * .55, YW + .004, Z + Math.sin(a) * .44, .1, a); }
    const Y = YW + .05;
    b.shape('box', V(X - .14, Y, Z), V(.22, .55, .2), C(PI[0]), { rot: E(0, .1, .06) }); b.shape('box', V(X + .14, Y, Z + .02), V(.2, .48, .2), C(PI[1]), { rot: E(0, .1, -.08) });
    b.shape('box', V(X - .14, Y + .55, Z), V(.2, .12, .18), C(PI[2]), { rot: E(0, .1, .06) }); b.shape('box', V(X - .02, Y + .25, Z + .02), V(.06, .3, .1), C('#3a3a38'));
    const HX = X - .12, HY = Y + .82;
    b.shape('cyl6', V(HX, Y + .66, Z), V(.05, .06, .05), C(PI[0])); b.shape('ico2', V(HX, HY, Z), V(.12, .14, .12), C(PI[2])); b.shape('box', V(HX, HY - .08, Z + .08), V(.08, .06, .05), C(PI[1]));
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; b.shape('cone4', V(HX + Math.cos(a) * .12, HY + .06, Z + Math.sin(a) * .11), V(.012, .06, .012), C('#6a6458'), { rot: E(Math.sin(a) * .5, 0, -Math.cos(a) * .5) }); }
    bar(b, V(X + .25, Y + .3, Z + .05), V(X + .55, Y + .85, Z + .05), .055, PI[1], .04); b.shape('box', V(X + .56, Y + .85, Z + .05), V(.07, .1, .04), C(PI[2]), { rot: E(0, 0, -.4) });
    busy.push({ x: X, z: Z, r: .6 });
    // las lanchas que llevan a la gente
    for (const [x, z, a, col] of [[-.7, .3, 1.3, '#e8433a'], [-1.0, 1.0, .6, '#fbf6ec'], [.9, 1.1, 2.5, '#2fa3d9'], [-.35, 1.5, 1.6, '#f2c230']]) if (agua(x, z) && inF(x, z, .15)) lancha(b, x, YW + .012, z, a, col, 3);
    // el embarcadero con su palapa y el andador con el viacrucis
    const EX = -.75, EZ = orZ(-.75);
    b.shape('box', V(EX, T - .01, EZ + .3), V(.14, .015, .6), C('#a88158')); for (let k = 0; k < 3; k++) for (const sd of [-1, 1]) b.shape('cyl6', V(EX + sd * .06, YW - .03, EZ + .15 + k * .2), V(.01, T - YW + .03, .01), C('#6e5238'));
    for (const [dx, dz] of [[-.15, -.12], [.15, -.12], [-.15, .12], [.15, .12]]) b.shape('cyl6', V(EX - .3 + dx, T, EZ - .2 + dz), V(.01, .2, .01), C('#7a5a3a')); b.shape('cone6', V(EX - .3, T + .2, EZ - .2), V(.3, .12, .25), C('#c8a458'));
    for (let k = 0; k < 5; k++) person(b, EX + (k % 2 ? .04 : -.04), EZ + .1 + k * .1, k, .005);
    busy.push({ x: EX, z: EZ, r: .2 }, { x: EX - .3, z: EZ - .2, r: .22 });
    for (let k = 0; k < 7; k++) { const x = -1.9 + k * .48, z = orZ(x) - .2; if (!inF(x, z, .15) || hits(busy, x, z)) continue; strip(b, x - .24, orZ(x - .24) - .2, x + .24, orZ(x + .24) - .2, .1, '#d8ccb0', T + .003); b.shape('box', V(x, T, z - .08), V(.08, .05, .08), C(ROSA2)); b.shape('cyl6', V(x, T + .05, z - .08), V(.02, .1, .02), C('#b8b0a0')); b.shape('oct1', V(x, T + .17, z - .08), V(.018, .02, .018), C('#b8b0a0')); }
    gente(b, r, 16, () => { const x = -2 + r() * 4, z = orZ(x) - .1 - r() * .5; return hits(busy, x, z, .02) || at(x, z) === 'water' || !inF(x, z, .15) ? null : [x, z]; });
    // los cerros secos con el matorral
    const LOM = [[1.1, -1.4, .8, .55, .4, '#b8a070'], [-.6, -1.7, .7, .45, .3, '#a8a068']];
    for (const [x, z, rx, rz, h, col] of LOM) b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C(col));
    const hy = (x, z) => { let m = 0; for (const [lx, lz, rx, rz, h] of LOM) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
    orilla(b, r, busy, (x, z) => at(x, z) !== 'water' && z < orZ(x) - .45, (x, z) => { const y = T + hy(x, z); if (at(x, z) === 'desert' || r() < .3) { if (r() < .5) organo(b, r, x, z, 1.2, y); else mezquite(b, r, x, z, 1.2, y); } else tree(b, x, y, z, 1.6, r, '#7a9a4a'); }, { keep: .6, step: .26 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Real de Asientos =====================
  // El pueblo minero manda: las casas de piedra gris y café en las callejuelas empedradas que suben, la parroquia de
  // cantera con su torre y su atrio; el castillete de madera y la boca de la mina en la ladera, con la vagoneta; el
  // tranvía turístico rojo que recorre el pueblo; el panteón con sus cruces; alrededor el semidesierto con nopales,
  // órganos y mezquites; la gente.
  function asientos7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10870);
    const OWN = SIDE('desert', 'desert', 'grass', 'desert', 'desert', 'field');
    const pueblo = ondula(1.35, .2, 3, .6), enPueblo = (x, z) => Math.hypot(x + .1, z) < pueblo(x + .1, z);
    const W = cunas(FLOWER7, lado(FLOWER7, OWN, (x, z) => enPueblo(x, z) ? 'town' : 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => OWN(k)), 10870, W.piso);
    const busy = [], PI = ['#a89a84', '#b8a890', '#9a8c76', '#c0b098'];
    // la loma de la mina al noreste
    const LOM = [[1.3, -1.0, .8, .6, .45, '#b8a078'], [-1.2, -1.2, .7, .5, .3, '#b0a078']];
    for (const [x, z, rx, rz, h, col] of LOM) b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C(col));
    const hy = (x, z) => { let m = 0; for (const [lx, lz, rx, rz, h] of LOM) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
    // la parroquia de cantera con su torre y su atrio
    iglesia(b, -.2, -.6, { w: .44, l: .72, h: .32, col: '#c8b090', trim: '#a8906a', front: '#d0b898', dome: '#c8a070', roof: '#b8a080', towers: 1, th: .8, tw: .15, r });
    b.shape('box', V(-.2, T, -.05), V(.8, .025, .3), C('#d8ccb0')); for (const sd of [-1, 1]) seg(b, -.2 + sd * .4, -.2, -.2 + sd * .4, .1, .05, .1, PI[0]);
    busy.push({ x: -.2, z: -.6, r: .5 }, { x: -.2, z: -.05, r: .3 });
    // las casas de piedra por las callejuelas
    const casaPiedra = (x, z, rot, w = .24, h = .15) => { const R = E(0, rot, 0), s = Math.sin(rot), c = Math.cos(rot), d = .2; b.shape('box', V(x, T, z), V(w, h, d), C(PI[Math.floor(Math.abs(x * 7 + z * 3)) % 4]), { rot: R }); b.shape('box', V(x, T + h, z), V(w + .01, .015, d + .01), C('#8a7c66'), { rot: R }); b.shape('box', V(x + s * (d / 2 + .002), T, z + c * (d / 2 + .002)), V(.045, .09, .004), C('#5a3a2a'), { rot: R }); b.shape('box', V(x + s * (d / 2 + .002) + c * w * .28, T + .06, z + c * (d / 2 + .002) - s * w * .28), V(.04, .045, .004), C('#3e4a5a'), { rot: R }); busy.push({ x, z, r: w / 2 + .03 }); };
    for (const [x0, z0, x1, z1] of [[-1.4, .4, 1.2, .3], [.3, -.2, .9, 1.3], [-.9, .45, -1.3, 1.3]]) strip(b, x0, z0, x1, z1, .14, '#b8ac98', T + .003);
    for (const [x, z, a] of [[-1.1, .1, 0], [-.75, .15, 0], [.25, .05, 0], [.65, .05, -.2], [-1.2, .75, 1.1], [-.7, .75, -1.6], [.55, .7, -1.3], [.95, .55, 1.4], [-.35, .75, Math.PI], [.1, .85, Math.PI], [-1.0, -.35, .4], [.55, -.6, -.3]]) if (enPueblo(x, z) && inF(x, z, .3) && !hits(busy, x, z, -.03)) casaPiedra(x, z, a + (r() - .5) * .2);
    // el castillete y la boca de la mina con su vagoneta
    const MX = 1.15, MZ = -.85, MY = T + hy(MX, MZ);
    headframe(b, MX, MY - .05, MZ, 3.2, -.6); mineMouth(b, MX - .25, T + hy(MX - .25, MZ + .3) - .02, MZ + .3, 2.5, -.4);
    { const x = MX - .4, z = MZ + .5; b.shape('box', V(x, T + .03, z), V(.12, .07, .09), C('#5a6a7a')); for (let k = 0; k < 4; k++) b.shape('ico0', V(x - .03 + (k % 2) * .06, T + .11, z - .02 + (k > 1 ? .04 : 0)), V(.025, .02, .02), C('#8a7a64')); person(b, x + .1, z, 2); }
    busy.push({ x: MX, z: MZ, r: .3 }, { x: MX - .3, z: MZ + .4, r: .2 });
    // el tranvía turístico rojo
    { const x = -.5, z = .34, a = 0; b.shape('box', V(x, T + .02, z), V(.34, .14, .12), C('#c8352e'), { rot: E(0, a, 0) }); b.shape('box', V(x, T + .1, z), V(.3, .04, .122), C('#cfe0ea'), { rot: E(0, a, 0) }); b.shape('box', V(x, T + .16, z), V(.36, .015, .13), C('#f2c230'), { rot: E(0, a, 0) }); for (let k = 0; k < 3; k++) person(b, x - .1 + k * .1, z, k, .05); for (const e of [-1, 1]) for (const f of [-1, 1]) b.shape('cyl12', V(x + e * .12, T + .02, z + f * .06), V(.022, .006, .022), C('#2a2a2a'), { rot: E(Math.PI / 2, 0, 0) }); busy.push({ x, z, r: .2 }); }
    // el panteón con sus cruces
    const QX = .95, QZ = 1.05; seg(b, QX - .3, QZ - .2, QX + .3, QZ - .2, .04, .08, PI[1]); seg(b, QX - .3, QZ + .25, QX + .3, QZ + .25, .04, .08, PI[1]);
    for (let k = 0; k < 8; k++) { const x = QX - .22 + (k % 4) * .15, z = QZ - .08 + Math.floor(k / 4) * .2; b.shape('box', V(x, T, z), V(.07, .03, .1), C(PI[k % 4])); b.shape('box', V(x, T + .03, z - .04), V(.012, .08, .012), C('#e8e0d0')); b.shape('box', V(x, T + .08, z - .04), V(.04, .012, .012), C('#e8e0d0')); }
    busy.push({ x: QX, z: QZ, r: .32 });
    gente(b, r, 20, () => { const x = -1.3 + r() * 2.6, z = -.3 + r() * 1.5; return hits(busy, x, z, .01) || !enPueblo(x, z) ? null : [x, z]; });
    // el semidesierto alrededor: nopales, órganos y mezquites
    orilla(b, r, busy, (x, z) => !enPueblo(x, z), (x, z) => { const y = T + hy(x, z), t = r(); if (t < .35) organo(b, r, x, z, 1.3, y); else if (t < .65) mezquite(b, r, x, z, 1.2, y); else { b.shape('oct1', V(x, y + .04, z), V(.03, .045, .012), C('#5f8f4a')); b.shape('oct1', V(x + .03, y + .08, z), V(.024, .036, .01), C('#6a9a50'), { rot: E(0, 0, .5) }); b.shape('oct1', V(x - .02, y + .09, z), V(.022, .032, .01), C('#5f8f4a'), { rot: E(0, 0, -.5) }); } }, { keep: .6, step: .28 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Sierra Fría =====================
  // La sierra manda: tres cumbres que llenan todo el norte, con el pinar y los encinos subiendo por las laderas, las
  // peñas de roca en lo alto, el mirador de madera en la cumbre mayor con la gente y la torre de vigilancia en la otra;
  // el sendero de piedras que sube en zigzag desde el claro; el arroyo que baja a la presa con su cortina de piedra,
  // la lancha y quien pesca; las cabañas con su humo, el campamento, los venados cola blanca en el claro.
  function sierrafria7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10880);
    const OWN = SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass');
    const claro = ondula(1.05, .2, 3, 1.3), enClaro = (x, z) => Math.hypot(x + .2, z - .7) < claro(x + .2, z - .7);
    // las tres cumbres: [x, z, radio x, radio z, alto, color]
    const LOM = [[.05, -1.55, .95, .85, 1.15, '#7d8a5c'], [-1.55, -.75, .85, .75, .8, '#86905e'], [1.55, -.7, .8, .72, .7, '#808c5a']];
    const hy = (x, z) => { let m = 0; for (const [lx, lz, rx, rz, h] of LOM) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
    const PX = 1.15, PZ = 1.05, presa = (x, z, m = 0) => Math.hypot((x - PX) / (.62 + m), (z - PZ) / (.44 + m)) < 1;
    const W = cunas(FLOWER7, lado(FLOWER7, OWN, (x, z) => enClaro(x, z) || presa(x, z, .25) ? 'grass' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => OWN(k)), 10880, W.piso);
    const busy = [];
    // las cumbres con sus faldas y las peñas de roca arriba
    for (const [x, z, rx, rz, h, col] of LOM) { b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C(col)); b.shape('ico2', V(x, T - .01, z + rz * .15), V(rx * 1.12, h * .35, rz * 1.1), C('#8f9a62')); }
    const ROCA = ['#a8a090', '#9a9282', '#b4ac9c'];
    for (const [x, z, s] of [[.25, -1.75, .2], [-.25, -1.35, .16], [-1.7, -.85, .17], [-1.3, -.55, .12], [1.7, -.85, .15], [.45, -1.2, .12]]) { const y = T + hy(x, z); b.shape('ico1', V(x, y - s * .2, z), V(s, s * .9, s * .8), C(ROCA[Math.floor(r() * 3)]), { rot: E(r(), r(), 0) }); }
    // el mirador de madera en la cumbre mayor, con su barandal y la gente
    const MX = -.05, MZ = -1.55, MY = T + hy(MX, MZ) - .02;
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(MX + u * .13, MY - .12, MZ + v * .11), V(.012, .2, .012), C('#6a4a30'));
    b.shape('box', V(MX, MY + .08, MZ), V(.34, .025, .3), C('#a88158'));
    for (const [x0, z0, x1, z1] of [[-.17, -.15, .17, -.15], [-.17, .15, .17, .15], [-.17, -.15, -.17, .15], [.17, -.15, .17, .15]]) seg(b, MX + x0, MZ + z0, MX + x1, MZ + z1, .012, .012, '#7a5a3a', MY + .17);
    for (let k = 0; k < 4; k++) person(b, MX - .1 + k * .07, MZ + (k % 2 ? .06 : -.04), k + 1, MY - T + .105);
    b.shape('box', V(MX + .22, MY + .1, MZ - .02), V(.01, .2, .01), C('#5a4a3a')); b.shape('box', V(MX + .22, MY + .26, MZ - .02), V(.1, .012, .01), C('#5a4a3a'));
    busy.push({ x: MX, z: MZ, r: .3 });
    // la torre de vigilancia en la cumbre del oriente
    const TX = 1.6, TZ = -.75, TY = T + hy(TX, TZ) - .03, TH = .75;
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(b, V(TX + u * .11, TY, TZ + v * .11), V(TX + u * .055, TY + TH, TZ + v * .055), .012, '#7a5a3a');
    for (let k = 1; k < 4; k++) { const y = TY + k * TH / 4, w = .11 - k * .014; for (const [a, c0, d0, e] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) bar(b, V(TX + a * w, y, TZ + c0 * w), V(TX + d0 * w, y, TZ + e * w), .006, '#6a4a30'); }
    b.shape('box', V(TX, TY + TH, TZ), V(.2, .13, .2), C('#a07a50')); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(TX + u * .101, TY + TH + .05, TZ + v * .101), V(v ? .15 : .004, .055, u ? .15 : .004), C('#cfe0ea'));
    b.shape('cone4', V(TX, TY + TH + .13, TZ), V(.28, .1, .28), C('#5a4a3a')); person(b, TX, TZ, 1, TY - T + TH + .01);
    busy.push({ x: TX, z: TZ, r: .2 });
    // el sendero de piedras en zigzag del claro a la cumbre, con los excursionistas
    const SEN = [[-.35, .35], [.35, -.15], [-.3, -.55], [.3, -.95], [-.05, -1.3]];
    for (let i = 0; i < SEN.length - 1; i++) { const [x0, z0] = SEN[i], [x1, z1] = SEN[i + 1], n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .075); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n; b.shape('box', V(x, T + hy(x, z) - .006, z), V(.07, .014, .06), C(k % 2 ? '#d8ccb0' : '#cbbf9f'), { rot: E(0, r(), 0) }); } busyLine(busy, x0, z0, x1, z1, .1); }
    for (const [i, f, c] of [[0, .4, 0], [1, .3, 1], [1, .6, 2], [2, .5, 3], [3, .7, 4]]) { const [x0, z0] = SEN[i], [x1, z1] = SEN[i + 1], x = x0 + (x1 - x0) * f + .05, z = z0 + (z1 - z0) * f; person(b, x, z, c + 2, hy(x, z)); b.shape('box', V(x, T + hy(x, z) + .04, z - .015), V(.025, .035, .015), C(COLOR[c])); }
    // el arroyo que baja de la sierra a la presa
    const AR = [[.75, -1.0], [.8, -.45], [.65, .05], [.85, .5], [1.0, .75]];
    for (let i = 0; i < AR.length - 1; i++) { const [x0, z0] = AR[i], [x1, z1] = AR[i + 1]; strip(b, x0, z0, x1, z1, .11, '#7ab0c0', T + Math.max(hy(x0, z0), hy(x1, z1)) * .5 + .004); busyLine(busy, x0, z0, x1, z1, .1); }
    for (let i = 0; i < 10; i++) { const k = Math.floor(r() * 4), f = r(), x = AR[k][0] + (AR[k + 1][0] - AR[k][0]) * f + (r() - .5) * .2, z = AR[k][1] + (AR[k + 1][1] - AR[k][1]) * f; b.shape('ico0', V(x, T + hy(x, z) + .01, z), V(.04, .025, .035), C(ROCA[i % 3]), { rot: E(r(), r(), 0) }); }
    // la presa con su cortina de piedra, la lancha y quien pesca
    b.shape('cyl12', V(PX, T - .005, PZ), V(.64, .016, .46), C('#c8bc9a')); b.shape('cyl12', V(PX, T, PZ), V(.6, .018, .42), C('#6aa0b8'));
    for (let k = 0; k < 6; k++) b.shape('cyl6', V(PX + (r() - .5) * .7, T + .019, PZ + (r() - .5) * .5), V(.12, .002, .06), C('#8cc0d0'));
    { const x0 = PX - .5, x1 = PX + .4, z = PZ + .45; seg(b, x0, z, x1, z, .1, .1, '#a8a090'); seg(b, x0, z, x1, z, .11, .02, '#bab2a2', T + .1); strip(b, x0 + .3, z + .06, x0 + .5, z + .06, .06, '#d8e8ee', T + .004); person(b, PX - .1, z, 3, .12); }
    lancha(b, PX + .15, T + .02, PZ - .05, .8, '#e8433a', 2);
    { const x = PX - .55, z = PZ - .2; person(b, x, z, 4); bar(b, V(x + .02, T + .07, z), V(x + .2, T + .14, z + .05), .003, '#6a4a30'); bar(b, V(x + .2, T + .14, z + .05), V(x + .22, T + .02, z + .06), .001, '#e8e8e8'); }
    busy.push({ x: PX, z: PZ, r: .62 });
    // las cabañas de troncos con su humo y su leña
    const cabana = (x, z, a, w = .42) => {
      const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0);
      b.shape('box', V(x, T, z), V(w, .2, .3), C('#8a6040'), { rot: R });
      for (let k = 0; k < 5; k++) b.shape('box', V(x + s * .152, T + .02 + k * .038, z + c * .152), V(w + .02, .022, .012), C(k % 2 ? '#7a5434' : '#946a46'), { rot: R });
      b.gable(x, T + .2, z, w + .1, .42, .15, C('#5a4a3a'), a);
      b.shape('box', V(x + s * .157, T, z + c * .157), V(.06, .12, .006), C('#3a2a1e'), { rot: R }); b.shape('box', V(x + s * .157 + c * w * .28, T + .07, z + c * .157 - s * w * .28), V(.07, .06, .006), C('#cfe0ea'), { rot: R });
      b.shape('box', V(x - c * w * .3, T + .18, z + s * w * .3), V(.06, .2, .06), C('#8a8478')); humo(b, r, x - c * w * .3, T + .4, z + s * w * .3, 4);
      for (let k = 0; k < 6; k++) b.shape('cyl6', V(x + c * (w / 2 + .07), T + .02 + (k % 3) * .035, z - s * (w / 2 + .07) + (Math.floor(k / 3) - .5) * .04), V(.016, .12, .016), C('#946a46'), { rot: E(0, a, Math.PI / 2) });
      busy.push({ x, z, r: w / 2 + .12 });
    };
    cabana(-.95, .05, .3); cabana(-1.7, .75, .7, .36);
    person(b, -.85, .3, 3); b.shape('cyl12', V(-.85, T + .062, .3), V(.028, .006, .028), C('#6a5a3a'));
    // el campamento con sus tiendas, la fogata y la gente alrededor
    const KX = -.55, KZ = 1.5;
    for (const [dx, dz, a, col] of [[-.2, -.05, .4, '#f07a1a'], [.15, -.15, -.3, '#2f8a9a'], [-.05, .2, 1.2, '#e8c040']]) b.gable(KX + dx, T, KZ + dz, .15, .2, .12, C(col), a);
    b.shape('cyl12', V(KX + .3, T, KZ + .15), V(.035, .01, .035), C('#4a3a30')); b.shape('cone4', V(KX + .3, T + .01, KZ + .15), V(.022, .06, .022), C('#f28a1a')); humo(b, r, KX + .3, T + .07, KZ + .15, 2);
    for (let k = 0; k < 4; k++) person(b, KX + .3 + Math.cos(k * 1.6) * .09, KZ + .15 + Math.sin(k * 1.6) * .09, k, -.015);
    busy.push({ x: KX, z: KZ, r: .28 }, { x: KX + .3, z: KZ + .15, r: .13 });
    // los venados cola blanca en el claro
    const venado = (x, z, a, cuernos) => { const s = Math.sin(a), c = Math.cos(a), col = '#a8784a'; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(x + c * u * .014 + s * v * .035, T, z - s * u * .014 + c * v * .035), V(.008, .06, .008), C('#6a4a30')); b.shape('box', V(x, T + .06, z), V(.036, .036, .1), C(col), { rot: E(0, a, 0) }); bar(b, V(x + s * .042, T + .085, z + c * .042), V(x + s * .06, T + .12, z + c * .06), .009, col); b.shape('box', V(x + s * .072, T + .12, z + c * .072), V(.02, .022, .036), C(col), { rot: E(0, a, 0) }); b.shape('box', V(x - s * .05, T + .085, z - c * .05), V(.014, .024, .012), C('#fbfaf6'), { rot: E(0, a, 0) }); if (cuernos) for (const sd of [-1, 1]) bar(b, V(x + s * .07 + c * sd * .01, T + .135, z + c * .07 - s * sd * .01), V(x + s * .06 + c * sd * .036, T + .19, z + c * .06 - s * sd * .036), .004, '#c8b090'); busy.push({ x, z, r: .08 }); };
    for (const [x, z, a, k] of [[.05, .75, 1.2, 1], [.22, .9, 2.0, 0], [-.1, 1.0, .4, 0], [.3, .6, 2.8, 0]]) venado(x, z, a, k);
    // las peñas sueltas del claro
    for (const [x, z, s] of [[-1.25, 1.35, .14], [.6, 1.75, .12], [-.2, -.1, .1]]) { if (hits(busy, x, z)) continue; b.shape('ico1', V(x, T + s * .4, z), V(s, s * .75, s * .9), C(ROCA[1])); busy.push({ x, z, r: s + .03 }); }
    // el pinar y los encinos: en las laderas y alrededor del claro, en manchones
    grove(b, r, busy, { step: .2, keep: .8, m: .08, test: (x, z) => hy(x, z) > .05 && hy(x, z) < 1.0 && !hits(busy, x, z, .02), plant: (x, z) => { const y = T + hy(x, z); if (r() < .7) fir(b, x, y - .01, z, 1.6 + r() * .5, r); else tree(b, x, y, z, 2.1, r, '#5a7a40'); busy.push({ x, z, r: .1 }); } });
    orilla(b, r, busy, (x, z) => hy(x, z) <= .05 && !enClaro(x, z) && !presa(x, z, .1), (x, z) => { if (r() < .6) fir(b, x, T, z, 1.5 + r() * .5, r); else tree(b, x, T, z, 2.1 + r() * .4, r, ['#4f7a3e', '#5a8444', '#476f38'][Math.floor(r() * 3)]); }, { keep: .85, step: .24 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Boca del Túnel =====================
  // La cañada manda: las paredes de roca de la cañada con el arroyo abajo, el túnel que se abre en la roca, los
  // puentes colgantes de tablas que cruzan de una peña a otra con la gente, la tirolesa con alguien bajando (se
  // mueve); los miradores, los encinos y pinos sueltos arriba; los excursionistas en el sendero.
  function boca7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10890);
    const OWN = SIDE('grass', 'forest', 'grass', 'forest', 'grass', 'grass');
    const cx = z => Math.sin(z * 1.1) * .2, ancho = .32;
    const W = cunas(FLOWER7, lado(FLOWER7, OWN, (x, z) => Math.abs(x - cx(z)) < .9 ? 'grass' : Math.abs(x) > 1.4 ? 'forest' : 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => OWN(k)), 10890, W.piso);
    const busy = [], RO = ['#b8a088', '#a89078', '#c4ac94', '#9a8470'];
    // el arroyo abajo, por el fondo de la cañada
    for (let z = -2.4; z < 2.4; z += .2) { const x = cx(z); if (inF(x, z, .1)) b.shape('box', V(x, T + .002, z), V(.22, .01, .22), C('#7ab0b8'), { rot: E(0, Math.sin(z) * .3, 0) }); }
    // las paredes de la cañada: peñas en columnas, altas junto al arroyo y bajando hacia afuera
    const alto = z => .62 + Math.sin(z * 1.8) * .1;
    const hy = (x, z) => { const d = Math.abs(x - cx(z)) - ancho; if (d < 0) return 0; const k = Math.floor(d / .18); return alto(z) * Math.max(0, 1 - k * .22); };
    for (const sd of [-1, 1]) for (let z = -2.5; z < 2.55; z += .17) for (let k = 0; k < 5; k++) { const x = cx(z) + sd * (ancho + .09 + k * .18), h = alto(z) * (1 - k * .22); if (!inF(x, z, .03) || h < .05) continue; for (let j = 0; j < 2; j++) b.shape('box', V(x, T - .02 + j * h / 2, z), V(.19, h / 2 + .02, .18), C(RO[(j + k + Math.floor(z * 6)) & 3])); if (k === 0 && r() < .3) b.shape('box', V(x - sd * .09, T + h * (.3 + r() * .5), z), V(.03, .05, .08), C('#6f9a4c')); }
    // el túnel en la roca de la pared del oeste
    const TZ = .55, TX = cx(TZ) - ancho - .1; b.shape('box', V(TX + .1, T, TZ), V(.012, .3, .26), C('#1f1a16')); b.shape('cyl12', V(TX + .1, T + .3, TZ), V(.13, .012, .13), C('#1f1a16'), { rot: E(0, 0, Math.PI / 2) });
    for (let k = 0; k < 3; k++) person(b, TX + .18, TZ - .06 + k * .06, k, .0);
    // los puentes colgantes de tablas de peña a peña
    const puente = (z, y0) => { const x0 = cx(z) - ancho - .12, x1 = cx(z) + ancho + .12, n = 12; for (let k = 0; k <= n; k++) { const f = k / n, y = T + y0 - Math.sin(f * Math.PI) * .08; b.shape('box', V(x0 + (x1 - x0) * f, y, z), V(.05, .008, .1), C('#b08a5e')); } for (const sd of [-1, 1]) { bar(b, V(x0, T + y0 + .08, z + sd * .05), V(x1, T + y0 + .08, z + sd * .05), .002, '#8a7a5a'); } for (const x of [x0, x1]) for (const sd of [-1, 1]) b.shape('box', V(x, T + y0, z + sd * .05), V(.012, .1, .012), C('#6a4a30')); for (let k = 0; k < 3; k++) person(b, x0 + (x1 - x0) * (.3 + k * .2), z, k + 3, y0 - .06); };
    puente(-.95, alto(-.95) - .02); puente(1.25, alto(1.25) - .02);
    // la tirolesa con quien baja
    const Z0 = [cx(-1.8) + ancho + .3, T + alto(-1.8) + .25, -1.8], Z1 = [cx(.2) - ancho - .3, T + alto(.2) * .7, .2];
    for (const p of [Z0, Z1]) { b.shape('box', V(p[0], p[1] - .25, p[2]), V(.12, .25, .12), C('#7a5a3a')); b.shape('cone4', V(p[0], p[1], p[2]), V(.18, .07, .18), C('#8a6040')); }
    bar(b, V(...Z0), V(...Z1), .0025, '#3a3a3a');
    // los miradores arriba, la gente en el sendero
    for (const [z, sd] of [[-.3, 1], [1.8, -1]]) { const x = cx(z) + sd * (ancho + .3), y = T + hy(x, z); if (!inF(x, z, .15)) continue; b.shape('box', V(x, y, z), V(.24, .02, .22), C('#a88158')); for (let k = 0; k < 3; k++) person(b, x - .06 + k * .06, z, k, y - T + .02); busy.push({ x, z, r: .15 }); }
    for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) { const z = -1.6 + k * .7, x = cx(z) + sd * (ancho + .55), y = T + hy(x, z); if (inF(x, z, .15)) person(b, x, z, k + (sd > 0), y - T); }
    // encinos y pinos sueltos arriba de las peñas
    orilla(b, r, busy, (x, z) => Math.abs(x - cx(z)) > ancho + .25, (x, z) => { const y = T + hy(x, z); if (at(x, z) === 'forest' || r() < .4) fir(b, x, y, z, 1.2 + r() * .3, r); else tree(b, x, y, z, 1.9, r, '#5a8444'); }, { keep: .7, step: .27 });
    g.add(mesh(b));
    // quien baja por la tirolesa
    const zb = new Builder(); zb.shape('cyl6', V(0, -.06, 0), V(.012, .04, .012), C('#2fa3d9')); zb.shape('oct1', V(0, -.01, 0), V(.011, .011, .011), C('#c9926a')); zb.shape('box', V(0, -.02, 0), V(.003, .03, .003), C('#3a3a3a'));
    const zm = mesh(zb); g.add(zm);
    g.userData.update = t => { const f = (t * .15) % 1; zm.position.set(Z0[0] + (Z1[0] - Z0[0]) * f, Z0[1] + (Z1[1] - Z0[1]) * f, Z0[2] + (Z1[2] - Z0[2]) * f); };
    g.userData.update(0);
    return g;
  }

  // ===================== Complejo ferrocarrilero =====================
  // La estación manda: el edificio de la estación de 1911, largo y de dos pisos, de ladrillo con marcos de cantera,
  // el cuerpo de en medio más alto con su techo de pizarra y el portal de arcos abajo; los andenes con su techo de
  // lámina sobre columnas de hierro y las vías; enfrente la plaza de las Tres Centurias con el reloj monumental (la
  // torre de hierro con sus cuatro carátulas), la locomotora de vapor negra con ruedas rojas en su tramo de vía, el
  // vagón, la fuente de chorros que salen del piso; jardineras, laureles, bancas y mucha gente paseando.
  function estacion7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10900);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, (x, z) => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10900, W.piso);
    const busy = [], LAD = '#c4785a', LAD2 = '#b0684c', PIZ = '#5a6670', HIE = '#3a4a4a';
    // la estación: dos alas de dos pisos y el cuerpo de en medio, de frente a la plaza (hacia el sur)
    const EZ = -1.3, D = .42;
    const ala = (x0, x1, h) => {
      const w = x1 - x0, x = (x0 + x1) / 2, n = Math.round(w / .16);
      b.shape('box', V(x, T, EZ), V(w, h, D), C(LAD)); b.shape('box', V(x, T, EZ), V(w + .01, .04, D + .01), C(ROSA3));
      b.shape('box', V(x, T + h * .5, EZ), V(w + .01, .025, D + .01), C(ROSA2)); b.shape('box', V(x, T + h, EZ), V(w + .03, .03, D + .03), C(ROSA2));
      b.shape('box', V(x, T + h + .03, EZ), V(w - .02, .1, D - .04), C(PIZ)); b.shape('box', V(x, T + h + .13, EZ), V(w - .06, .015, D - .1), C('#4a545c'));
      for (let k = 0; k < n; k++) { const xx = x0 + (k + .5) * w / n; for (const y of [.06, h * .5 + .06]) { b.shape('box', V(xx, T + y - .015, EZ + D / 2 + .003), V(.075, .15, .006), C(ROSA)); b.shape('box', V(xx, T + y, EZ + D / 2 + .006), V(.05, .11, .006), C('#5f7385')); } }
    };
    ala(-1.15, -.3, .44); ala(.3, 1.15, .44);
    // el cuerpo de en medio, más alto, con el portal de arcos, el balcón, el frontón y el reloj
    const CW = .6, CH = .62;
    b.shape('box', V(0, T, EZ + .03), V(CW, CH, D + .06), C(ROSA)); b.shape('box', V(0, T + CH, EZ + .03), V(CW + .04, .035, D + .1), C(ROSA3));
    arcos(b, -CW / 2 + .02, EZ + D / 2 + .1, CW / 2 - .02, EZ + D / 2 + .1, 3, .26, ROSA2, true);
    b.shape('box', V(0, T + .27, EZ + D / 2 + .07), V(CW, .025, .1), C(ROSA3)); seg(b, -CW / 2 + .02, EZ + D / 2 + .115, CW / 2 - .02, EZ + D / 2 + .115, .01, .06, '#3a3a3a', T + .295);
    for (const xx of [-.18, 0, .18]) { b.shape('box', V(xx, T + .32, EZ + D / 2 + .035), V(.08, .16, .006), C(ROSA2)); b.shape('box', V(xx, T + .33, EZ + D / 2 + .038), V(.055, .13, .006), C('#5f7385')); }
    b.shape('box', V(0, T + CH + .035, EZ + D / 2 + .02), V(CW * .62, .07, .05), C(ROSA2)); b.shape('box', V(0, T + CH + .105, EZ + D / 2 + .02), V(CW * .34, .06, .05), C(ROSA2)); b.shape('ico1', V(0, T + CH + .18, EZ + D / 2 + .02), V(.035, .04, .035), C(ROSA3));
    b.shape('cyl12', V(0, T + CH - .02, EZ + D / 2 + .065), V(.075, .008, .075), C('#fbfaf4'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('cyl12', V(0, T + CH - .02, EZ + D / 2 + .06), V(.085, .006, .085), C(ROSA3), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(0, T + CH, EZ + D / 2 + .071), V(.006, .05, .003), C('#2a2a2a'));
    b.shape('box', V(0, T + CH + .035, EZ + .03), V(CW - .06, .16, D - .02), C(PIZ)); b.shape('box', V(0, T + CH + .195, EZ + .03), V(.12, .05, .12), C(PIZ)); b.shape('box', V(0, T + CH + .245, EZ + .03), V(.006, .08, .006), C('#2a2a2a'));
    b.shape('box', V(.04, T + CH + .29, EZ + .03), V(.08, .05, .004), C('#2f8a4a'));
    busy.push({ x: 0, z: EZ, r: .3 }); busyLine(busy, -1.15, EZ, 1.15, EZ, .28);
    // el andén con su techo de lámina sobre columnas de hierro
    const AZ = EZ + D / 2 + .25;
    b.shape('box', V(0, T, AZ - .02), V(2.4, .045, .26), C('#d8cdb8'));
    for (let k = 0; k < 12; k++) { const x = -1.15 + k * 2.3 / 11; if (Math.abs(x) < .32) continue; b.shape('cyl6', V(x, T + .045, AZ + .06), V(.01, .26, .01), C(HIE)); bar(b, V(x, T + .27, AZ + .06), V(x, T + .3, AZ - .06), .006, HIE); }
    for (const sd of [-1, 1]) b.shape('box', V(sd * .74, T + .305, AZ - .02), V(.86, .016, .32), C('#6a7a7a'), { rot: E(-.12, 0, 0) });
    for (let k = 0; k < 14; k++) { const x = -1.1 + k * .17; if (Math.abs(x) < .3) continue; person(b, x, AZ - .04 + (k % 3) * .04, k, .045); }
    for (const x of [-.85, .85]) { b.shape('box', V(x, T + .045, AZ - .08), V(.14, .03, .04), C('#6a5040')); b.shape('box', V(x + .1, T + .045, AZ + .02), V(.06, .1, .04), C('#2f5a3a')); }
    busyLine(busy, -1.2, AZ, 1.2, AZ, .16);
    // las vías a lo largo, frente al andén
    const VZ = [AZ + .3, AZ + .55];
    for (const vz of VZ) { for (let x = -2.5; x < 2.5; x += .07) if (inF(x, vz, .04)) b.shape('box', V(x, T, vz), V(.025, .012, .15), C('#6e5238')); let x0 = -2.5, x1 = 2.5; while (!inF(x0, vz, .03)) x0 += .02; while (!inF(x1, vz, .03)) x1 -= .02; for (const sd of [-1, 1]) seg(b, x0, vz + sd * .045, x1, vz + sd * .045, .012, .016, '#5a5a5a', T + .01); busyLine(busy, x0, vz, x1, vz, .1); }
    // un tren de pasajeros parado en la vía de atrás: dos vagones
    for (let k = 0; k < 2; k++) { const x = .45 + k * .52, z = VZ[0]; b.shape('box', V(x, T + .03, z), V(.48, .17, .14), C(['#2f5a3a', '#6a2a2a'][k])); b.shape('box', V(x, T + .11, z), V(.44, .045, .142), C('#e8dcb0')); for (let w = 0; w < 5; w++) b.shape('box', V(x - .18 + w * .09, T + .115, z + .072), V(.05, .035, .003), C('#5f7385')); b.shape('box', V(x, T + .2, z), V(.5, .025, .15), C('#3a3a3a')); for (const e of [-1, 1]) for (const f of [-1, 1]) b.shape('cyl12', V(x + e * .16, T + .025, z + f * .07), V(.028, .006, .028), C('#2a2a2a'), { rot: E(Math.PI / 2, 0, 0) }); }
    // la plaza de las Tres Centurias: piso de cantera
    const PZ0 = VZ[1] + .15;
    for (let x = -2.4; x < 2.5; x += .3) for (let z = PZ0 + .15; z < 2.6; z += .3) if (inF(x, z, .16)) b.shape('box', V(x, T + .002, z), V(.29, .006, .29), C(((Math.round(x / .3) + Math.round(z / .3)) & 1) ? '#e6dcc8' : '#dcd0ba'));
    // el reloj monumental: torre de hierro con cuatro carátulas y su remate
    const RX = .55, RZ = .75, RH = 1.05;
    b.shape('box', V(RX, T, RZ), V(.32, .06, .32), C(ROSA2)); b.shape('box', V(RX, T + .06, RZ), V(.24, .1, .24), C(ROSA));
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { b.shape('box', V(RX + u * .08, T + .16, RZ + v * .08), V(.035, RH - .2, .035), C(HIE)); }
    { const CO = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let i = 0; i < 4; i++) { const [u0, v0] = CO[i], [u1, v1] = CO[(i + 1) % 4]; for (let k = 0; k < 4; k++) { bar(b, V(RX + u0 * .08, T + .2 + k * .2, RZ + v0 * .08), V(RX + u1 * .08, T + .3 + k * .2, RZ + v1 * .08), .006, HIE); } } }
    b.shape('box', V(RX, T + RH - .04, RZ), V(.28, .26, .28), C('#4a5a5a')); b.shape('box', V(RX, T + RH + .22, RZ), V(.31, .03, .31), C('#3a4848'));
    for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const R = v ? E(Math.PI / 2, 0, 0) : E(0, 0, Math.PI / 2); b.shape('cyl12', V(RX + u * .142, T + RH + .09, RZ + v * .142), V(.1, .006, .1), C('#fbf6e6'), { rot: R }); b.shape('cyl12', V(RX + u * .141, T + RH + .09, RZ + v * .141), V(.115, .004, .115), C('#c8a050'), { rot: R }); b.shape('box', V(RX + u * .147, T + RH + .07, RZ + v * .147), V(v ? .006 : .003, .07, u ? .006 : .003), C('#2a2a2a')); b.shape('box', V(RX + u * .147 + v * .02, T + RH + .1, RZ + v * .147 - u * .02), V(v ? .05 : .003, .006, u ? .05 : .003), C('#2a2a2a')); }
    b.shape('cone4', V(RX, T + RH + .25, RZ), V(.22, .16, .22), C('#4a5a5a')); b.shape('ico1', V(RX, T + RH + .43, RZ), V(.04, .04, .04), C('#c8a050')); b.shape('box', V(RX, T + RH + .46, RZ), V(.006, .1, .006), C('#2a2a2a'));
    busy.push({ x: RX, z: RZ, r: .24 });
    // la locomotora de vapor negra en su tramo de vía, con su escalerita y su placa
    const LX = -.85, LZ = .85, LY = T + .07;
    b.shape('box', V(LX, T, LZ), V(.95, .05, .3), C(ROSA2)); for (let x = LX - .44; x < LX + .45; x += .07) b.shape('box', V(x, T + .05, LZ), V(.025, .01, .18), C('#6e5238')); for (const sd of [-1, 1]) seg(b, LX - .46, LZ + sd * .055, LX + .46, LZ + sd * .055, .012, .014, '#5a5a5a', T + .058);
    b.shape('box', V(LX, LY, LZ), V(.72, .05, .17), C('#2a2a2a'));
    b.shape('cyl12', V(LX + .08, LY + .17, LZ), V(.09, .44, .09), C('#232326'), { rot: E(0, 0, Math.PI / 2) }); b.shape('cyl12', V(LX + .3, LY + .17, LZ), V(.092, .01, .092), C('#4a4a4e'), { rot: E(0, 0, Math.PI / 2) });
    b.shape('box', V(LX - .24, LY + .05, LZ), V(.2, .24, .17), C('#232326')); b.shape('box', V(LX - .24, LY + .29, LZ), V(.24, .025, .2), C('#3a3a3a'));
    for (const sd of [-1, 1]) b.shape('box', V(LX - .24, LY + .14, LZ + sd * .086), V(.09, .07, .004), C('#cfe0ea'));
    b.shape('cyl12', V(LX + .22, LY + .26, LZ), V(.03, .1, .03), C('#232326')); b.shape('cone8', V(LX + .22, LY + .38, LZ), V(.05, .04, .05), C('#232326'), { rot: E(Math.PI, 0, 0) });
    b.shape('ico1', V(LX + .02, LY + .27, LZ), V(.04, .04, .04), C('#232326')); b.shape('ico1', V(LX - .08, LY + .27, LZ), V(.03, .035, .03), C('#c8a050'));
    b.shape('cyl12', V(LX + .33, LY + .2, LZ), V(.03, .02, .03), C('#f6e8a0'), { rot: E(0, 0, Math.PI / 2) });
    b.shape('cone4', V(LX + .38, LY, LZ), V(.07, .08, .12), C('#c8352e'), { rot: E(0, 0, -Math.PI / 2) });
    for (let k = 0; k < 3; k++) for (const sd of [-1, 1]) b.shape('cyl12', V(LX - .1 + k * .13, LY + .06, LZ + sd * .088), V(.06, .008, .06), C('#c8352e'), { rot: E(Math.PI / 2, 0, 0) });
    for (const sd of [-1, 1]) b.shape('box', V(LX + .03, LY + .06, LZ + sd * .094), V(.28, .012, .004), C('#9a9a9a'));
    b.shape('box', V(LX - .5, LY - .02, LZ), V(.22, .12, .16), C('#232326')); b.shape('box', V(LX - .5, LY + .1, LZ), V(.2, .04, .14), C('#3a2a1e'));
    b.shape('box', V(LX + .1, T, LZ + .22), V(.16, .1, .03), C(ROSA)); b.shape('box', V(LX + .1, T + .04, LZ + .236), V(.12, .04, .004), C('#c8a050'));
    for (let k = 0; k < 4; k++) person(b, LX - .3 + k * .2, LZ + .28 + (k % 2) * .05, k + 2);
    busy.push({ x: LX, z: LZ, r: .5 }, { x: LX - .4, z: LZ, r: .2 });
    // la fuente de chorros que salen del piso, con los niños
    const FX = .05, FZ = 1.6;
    b.shape('cyl12', V(FX, T + .002, FZ), V(.36, .008, .3), C('#9ab8c0'));
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283, x = FX + Math.cos(a) * .24, z = FZ + Math.sin(a) * .2; b.shape('cyl6', V(x, T, z), V(.008, .12 + (k % 3) * .04, .008), C('#d8eef4')); b.shape('oct1', V(x, T + .14 + (k % 3) * .04, z), V(.02, .015, .02), C('#e8f6fa')); }
    for (let k = 0; k < 4; k++) person(b, FX - .15 + k * .1, FZ + (k % 2 ? .08 : -.06), k + 1, -.01);
    busy.push({ x: FX, z: FZ, r: .38 });
    // jardineras con laureles y bancas
    for (const [x, z] of [[1.35, .4], [1.55, 1.15], [-1.6, 1.55], [1.05, 1.75], [-.35, .35]]) { if (!inF(x, z, .2) || hits(busy, x, z, .05)) continue; bed(b, x, z, .32, .32); laurel(b, x, z, 1.3, r); for (const sd of [-1, 1]) { banca(b, x + sd * .24, z, Math.PI / 2); person(b, x + sd * .24, z, Math.floor(r() * 6), .02); } busy.push({ x, z, r: .3 }); }
    // la gente paseando por la plaza, y los vendedores
    for (const [x, z, k] of [[1.0, 1.3, 1], [-.5, 1.9, 4]]) { if (!inF(x, z, .15) || hits(busy, x, z)) continue; stall(b, x, z, 0, COLOR[k]); person(b, x, z - .1, k); busy.push({ x, z, r: .13 }); }
    globero(b, r, -.2, 1.25);
    gente(b, r, 40, () => { const x = -2 + r() * 4, z = PZ0 + .05 + r() * 2; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    // atrás de la estación: algo de árbol suelto, sin cordón de casas
    orilla(b, r, busy, (x, z) => z < EZ - .3 || (z < AZ && Math.abs(x) > 1.3), (x, z) => { if (r() < .35) casa(b, r, x, z, Math.atan2(-x, -z), { teja: r() < .4 }); else if (r() < .5) jacaranda(b, x, z, 1, r); else parkTree(b, x, z, 1, r); }, { keep: .35 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Plaza de Toros Monumental =====================
  // La plaza manda: el coso redondo y enorme visto por dentro y por fuera. Afuera, el muro de cantera con dos pisos
  // de arcos, sus pilastras, la cornisa y los mástiles con banderas de colores; la puerta grande saliente con su
  // portada de tres arcos y el escudo. Adentro, los tendidos que suben en anillos llenos de gente en manchas de
  // color (la sombra, más clara), el palco de la autoridad con su toldo, la barrera roja con los burladeros, el
  // callejón; en la arena el torero con su capote y el toro negro, el picador a caballo y los monosabios. Afuera,
  // la explanada con la estatua del torero, las taquillas, los puestos, el mariachi y la gente que llega.
  function toros7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10910);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10910, W.piso);
    const busy = [], X = 0, Z = -.25, R0 = .58, N = 6, PASO = .12, SUBE = .065;
    const GENTE = ['#c8352e', '#2f6fb5', '#f2c230', '#fbfaf6', '#3a9a5a', '#e84a8a', '#f07a3a', '#7a4ab0'];
    const RT = R0 + .16 + N * PASO, TOP = T + .1 + N * SUBE, HM = TOP - T + .06;
    // el muro de afuera, de cantera, con dos pisos de arcos y pilastras
    b.shape('cyl12', V(X, T, Z), V(RT + .08, .04, RT + .08), C(ROSA3));
    // (el muro va en tramos: un cilindro cerrado taparía los tendidos)
    const NA = 28, RW = RT + .03, SW = 6.283 * RW / NA + .012;
    for (let k = 0; k < NA; k++) {
      const a = (k + .5) / NA * 6.283, ca = Math.cos(a), sa = Math.sin(a), R = E(0, -a + Math.PI / 2, 0), RA = E(Math.PI / 2, 0, a - Math.PI / 2);
      b.shape('box', V(X + ca * RW, T, Z + sa * RW), V(SW, HM, .06), C(ROSA), { rot: R });
      b.shape('box', V(X + ca * RW, T + HM * .5, Z + sa * RW), V(SW, .025, .08), C(ROSA2), { rot: R }); b.shape('box', V(X + ca * RW, T + HM, Z + sa * RW), V(SW, .035, .1), C(ROSA2), { rot: R });
      for (const [y0, h] of [[.05, HM * .5 - .09], [HM * .5 + .05, HM * .5 - .1]]) { const rr = RW + .031, w = .075; b.shape('box', V(X + ca * rr, T + y0, Z + sa * rr), V(w, h - w * .5, .01), C(OSCURO), { rot: R }); b.shape('cyl12', V(X + ca * rr, T + y0 + h - w * .5, Z + sa * rr), V(w * .5, .01, w * .5), C(OSCURO), { rot: RA }); }
      const p = (k + 1) / NA * 6.283; b.shape('box', V(X + Math.cos(p) * (RW + .035), T, Z + Math.sin(p) * (RW + .035)), V(.035, HM, .02), C(ROSA2), { rot: E(0, -p + Math.PI / 2, 0) });
    }
    // los mástiles con banderas en lo alto del muro
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283, x = X + Math.cos(a) * (RT + .03), z = Z + Math.sin(a) * (RT + .03); b.shape('box', V(x, T + HM + .03, z), V(.008, .26, .008), C('#5a5a5a')); b.shape('box', V(x + Math.cos(a + 1.57) * .04, T + HM + .24, z + Math.sin(a + 1.57) * .04), V(.08, .05, .004), C(GENTE[k % 8]), { rot: E(0, -a - Math.PI / 2 + Math.PI / 2, 0) }); }
    // los tendidos en anillos, con la gente en manchas de color (la sombra, del lado de atrás, más clara)
    for (let i = N - 1; i >= 0; i--) { const rr = R0 + .16 + (i + 1) * PASO; b.shape('cyl12', V(X, T, Z), V(rr, .1 + (i + 1) * SUBE, rr), C(i % 2 ? '#e2d6be' : '#d6c8ae')); }
    for (let i = 0; i < N; i++) {
      const rr = R0 + .16 + (i + .55) * PASO, n = Math.round(rr * 26), y = T + .1 + (i + 1) * SUBE;
      for (let k = 0; k < n; k++) {
        const a = (k + (i % 2) * .5) / n * 6.283, sombra = Math.sin(a) < -.2, mancha = Math.floor((a * 2.2 + i * .7)) % 4;
        if (r() < .1) continue;
        const col = sombra ? ['#fbfaf6', '#e8e0d0', '#2f6fb5', '#fbfaf6'][mancha] : GENTE[(mancha * 2 + (k % 3 === 0 ? 1 : 0)) % 8];
        b.shape('box', V(X + Math.cos(a) * rr, y, Z + Math.sin(a) * rr), V(.034, .045, .03), C(col), { rot: E(0, -a, 0) });
        if (k % 5 === 0) b.shape('oct1', V(X + Math.cos(a) * rr, y + .06, Z + Math.sin(a) * rr), V(.014, .014, .014), C('#c9926a'));
      }
    }
    // el palco de la autoridad con su toldo, en lo alto del lado de la sombra
    { const a = -Math.PI / 2, x = X + Math.cos(a) * (RT - .12), z = Z + Math.sin(a) * (RT - .12); b.shape('box', V(x, TOP - .02, z), V(.34, .14, .14), C(ROSA2)); b.shape('box', V(x, TOP + .12, z + .02), V(.38, .02, .2), C('#c8352e'), { rot: E(.15, 0, 0) }); for (let k = 0; k < 4; k++) person(b, x - .12 + k * .08, z + .02, k, TOP - T + .0); b.shape('box', V(x, TOP + .02, z + .075), V(.3, .04, .004), C('#2f8a4a')); }
    // el callejón, la barrera roja con sus burladeros y el ruedo
    b.shape('cyl12', V(X, T, Z), V(R0 + .14, .03, R0 + .14), C('#cbbf9f'));
    b.shape('cyl12', V(X, T, Z), V(R0, .025, R0), C('#d9b47a')); b.shape('cyl12', V(X, T + .002, Z), V(R0 * .32, .025, R0 * .32), C('#e4c48c'));
    for (let k = 0; k < 40; k++) { const a = k / 40 * 6.283; b.shape('box', V(X + Math.cos(a) * (R0 + .01), T, Z + Math.sin(a) * (R0 + .01)), V(.1, .075, .02), C('#a8302a'), { rot: E(0, -a + Math.PI / 2, 0) }); }
    for (let k = 0; k < 4; k++) { const a = k / 4 * 6.283 + .4; b.shape('box', V(X + Math.cos(a) * (R0 - .05), T, Z + Math.sin(a) * (R0 - .05)), V(.12, .075, .02), C('#a8302a'), { rot: E(0, -a + Math.PI / 2, 0) }); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + .2; person(b, X + Math.cos(a) * (R0 + .08), Z + Math.sin(a) * (R0 + .08), k + 2, .03); }
    // el torero con su traje de luces y su capote, el toro negro embistiendo
    const TX = X + .14, TZ = Z + .12; person(b, TX, TZ, 2); b.shape('box', V(TX, T + .025, TZ), V(.032, .045, .022), C('#e8c860')); b.shape('box', V(TX - .07, T + .02, TZ + .02), V(.14, .075, .004), C('#d62e5a'), { rot: E(0, .5, .25) }); b.shape('box', V(TX - .07, T + .02, TZ + .022), V(.13, .03, .004), C('#f2c230'), { rot: E(0, .5, .25) });
    { const x = TX - .24, z = TZ - .06, a = 1.1, s = Math.sin(a), c = Math.cos(a);
      for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(x + c * u * .025 + s * v * .055, T, z - s * u * .025 + c * v * .055), V(.016, .06, .016), C('#141416'));
      b.shape('box', V(x, T + .06, z), V(.065, .07, .15), C('#1f1f22'), { rot: E(0, a, 0) }); b.shape('box', V(x + s * .04, T + .1, z + c * .04), V(.07, .04, .06), C('#1f1f22'), { rot: E(0, a, 0) });
      b.shape('box', V(x + s * .1, T + .05, z + c * .1), V(.05, .055, .06), C('#1f1f22'), { rot: E(.3, a, 0) });
      for (const sd of [-1, 1]) bar(b, V(x + s * .11 + c * sd * .02, T + .1, z + c * .11 - s * sd * .02), V(x + s * .13 + c * sd * .06, T + .14, z + c * .13 - s * sd * .06), .005, '#f2ead8');
      bar(b, V(x - s * .075, T + .11, z - c * .075), V(x - s * .1, T + .05, z - c * .1), .004, '#1f1f22');
      for (let k = 0; k < 4; k++) b.shape('oct1', V(x - s * (.08 + k * .04), T + .01, z - c * (.08 + k * .04)), V(.02, .008, .02), C('#e8d0a0')); }
    // el picador a caballo con su peto, y los monosabios
    { const x = X - .3, z = Z + .3; b.shape('box', V(x, T, z), V(.03, .06, .1), C('#6a4a30'), { rot: E(0, .8, 0) }); b.shape('box', V(x, T + .06, z), V(.07, .07, .16), C('#e8dcc0'), { rot: E(0, .8, 0) }); b.shape('box', V(x + .06, T + .11, z + .055), V(.04, .07, .05), C('#8a6040'), { rot: E(.3, .8, 0) }); person(b, x, z, 1, .12); b.shape('cyl12', V(x, T + .175, z), V(.025, .006, .025), C('#c8a050')); bar(b, V(x + .02, T + .17, z), V(x + .2, T + .14, z - .05), .004, '#8a6a4a'); }
    for (const [x, z] of [[X + .38, Z - .25], [X - .1, Z - .38]]) { person(b, x, z, 0); b.shape('box', V(x, T + .03, z), V(.03, .04, .022), C('#c8352e')); }
    busy.push({ x: X, z: Z, r: RT + .06 });
    // la puerta grande: portada saliente de tres arcos, con el escudo y el remate
    const PZ = Z + RT + .12, PW = .66;
    b.shape('box', V(X, T, PZ - .04), V(PW, HM + .16, .16), C(ROSA)); arcos(b, X - PW / 2 + .04, PZ + .045, X + PW / 2 - .04, PZ + .045, 3, .34, ROSA2, true);
    b.shape('box', V(X, T + .38, PZ + .04), V(PW + .02, .03, .04), C(ROSA3));
    for (const sd of [-1, 1]) { b.shape('box', V(X + sd * (PW / 2 + .02), T, PZ - .02), V(.07, HM + .24, .2), C(ROSA2)); b.shape('ico1', V(X + sd * (PW / 2 + .02), T + HM + .27, PZ - .02), V(.04, .05, .04), C(ROSA3)); }
    b.shape('cyl12', V(X, T + HM - .02, PZ + .04), V(.08, .01, .08), C('#c8a050'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('cyl12', V(X, T + HM - .02, PZ + .046), V(.055, .01, .055), C('#a8302a'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(X, T + HM + .16, PZ - .04), V(.28, .1, .14), C(ROSA)); b.shape('box', V(X, T + HM + .26, PZ - .04), V(.006, .14, .006), C('#3a3a3a')); b.shape('box', V(X + .06, T + HM + .34, PZ - .04), V(.12, .07, .004), C('#2f8a4a')); b.shape('box', V(X + .02, T + HM + .34, PZ - .037), V(.04, .07, .004), C('#fbfaf6')); b.shape('box', V(X + .1, T + HM + .34, PZ - .037), V(.04, .07, .004), C('#c8352e'));
    busy.push({ x: X, z: PZ + .05, r: .4 });
    // la explanada de afuera: piso, la estatua del torero en su pedestal y la gente que llega
    for (let x = -2.4; x < 2.5; x += .3) for (let z = PZ + .15; z < 2.6; z += .3) if (inF(x, z, .16)) b.shape('box', V(x, T + .002, z), V(.29, .006, .29), C(((Math.round(x / .3) + Math.round(z / .3)) & 1) ? '#e6dcc8' : '#dcd0ba'));
    const SX = -.75, SZ = 1.5; b.shape('box', V(SX, T, SZ), V(.26, .05, .26), C(ROSA3)); b.shape('box', V(SX, T + .05, SZ), V(.18, .24, .18), C(ROSA2));
    b.shape('box', V(SX, T + .3, SZ), V(.04, .14, .03), C('#5f6a5e')); b.shape('box', V(SX, T + .44, SZ), V(.06, .12, .04), C('#5f6a5e')); b.shape('oct1', V(SX, T + .6, SZ), V(.035, .035, .035), C('#5f6a5e')); b.shape('box', V(SX, T + .63, SZ), V(.07, .02, .07), C('#4a5448'));
    b.shape('box', V(SX + .1, T + .42, SZ + .02), V(.2, .14, .006), C('#5f6a5e'), { rot: E(0, .3, .45) }); bar(b, V(SX - .03, T + .5, SZ), V(SX - .14, T + .44, SZ + .04), .012, '#5f6a5e');
    busy.push({ x: SX, z: SZ, r: .18 });
    // las taquillas, los puestos, el mariachi y el globero
    const QX = .85, QZ = 1.45; b.shape('box', V(QX, T, QZ), V(.4, .2, .16), C(ROSA)); b.shape('box', V(QX, T + .2, QZ), V(.44, .025, .2), C(ROSA2)); for (let k = 0; k < 3; k++) { b.shape('box', V(QX - .12 + k * .12, T + .08, QZ + .082), V(.06, .07, .004), C('#5f7385')); person(b, QX - .12 + k * .12, QZ + .15 + k * .03, k + 3); person(b, QX - .12 + k * .12, QZ + .24 + k * .05, k + 1); }
    busy.push({ x: QX, z: QZ, r: .26 }, { x: QX, z: QZ + .2, r: .2 });
    for (const [x, z, a, k] of [[-1.45, .95, Math.PI / 2, 0], [1.55, .7, -Math.PI / 2, 2], [-.15, 2.05, 0, 3], [.35, 2.0, 0, 5], [-1.2, 1.95, .4, 1]]) { if (!inF(x, z, .15) || hits(busy, x, z)) continue; stall(b, x, z, a, COLOR[k]); person(b, x + Math.sin(a) * .1, z + Math.cos(a) * .1, k); busy.push({ x, z, r: .14 }); }
    mariachiGroup(b, r, -.2, 1.35, 5, '#2a2a2a'); busy.push({ x: -.2, z: 1.35, r: .18 });
    globero(b, r, .3, 1.15);
    gente(b, r, 40, () => { const x = -2 + r() * 4, z = PZ - .3 + r() * 2; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    // alrededor, sueltos: árboles y alguna casa
    orilla(b, r, busy, (x, z) => Math.hypot(x - X, z - Z) > RT + .3 && z < PZ, alrededor(b, r), { keep: .35 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Calvillo =====================
  // La cúpula manda: la parroquia de San José con su cúpula enorme de gajos, más grande que la iglesia, sobre su
  // tambor de ventanas, su fachada y su torre; enfrente la plaza con su kiosko, las jardineras y la gente; los puestos
  // de ates y dulces de guayaba de colores; el pueblo de casas de colores; alrededor las huertas de guayabos con su
  // fruta amarilla.
  function calvillo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10920);
    const pueblo = ondula(1.45, .2, 3, .2), enPueblo = (x, z) => Math.hypot(x, z) < pueblo(x, z);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, (x, z) => enPueblo(x, z) ? 'town' : 'field')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10920, W.piso);
    const busy = [], AMA = '#f2dca0';
    // la parroquia: nave, la cúpula enorme de gajos y su tambor, fachada y torre
    const NX = 0, NZ = -.85;
    b.shape('box', V(NX, T, NZ), V(.6, .36, .95), C(AMA)); b.shape('box', V(NX, T + .36, NZ), V(.64, .03, .98), C('#e2c890'));
    const DZ = NZ - .05;
    b.shape('cyl12', V(NX, T + .36, DZ), V(.36, .22, .36), C(AMA));
    for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; b.shape('box', V(NX + Math.cos(a) * .362, T + .42, DZ + Math.sin(a) * .362), V(.06, .1, .006), C('#5f7385'), { rot: E(0, -a + Math.PI / 2, 0) }); b.shape('box', V(NX + Math.cos(a + .26) * .365, T + .36, DZ + Math.sin(a + .26) * .365), V(.03, .22, .02), C('#e2c890'), { rot: E(0, -a + Math.PI / 2, 0) }); }
    b.shape('cyl12', V(NX, T + .58, DZ), V(.39, .03, .39), C('#e2c890'));
    b.shape('ico2', V(NX, T + .6, DZ), V(.36, .45, .36), C('#e8d8b0'));
    for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; bar(b, V(NX + Math.cos(a) * .35, T + .63, DZ + Math.sin(a) * .35), V(NX + Math.cos(a) * .06, T + 1.03, DZ + Math.sin(a) * .06), .012, '#c8a868'); }
    b.shape('cyl12', V(NX, T + 1.02, DZ), V(.08, .12, .08), C(AMA)); b.shape('ico1', V(NX, T + 1.14, DZ), V(.08, .07, .08), C('#e8d8b0')); b.shape('box', V(NX, T + 1.2, DZ), V(.006, .1, .006), C('#3a3a3a')); b.shape('box', V(NX, T + 1.26, DZ), V(.04, .006, .006), C('#3a3a3a'));
    const FZ = NZ + .5; b.shape('box', V(NX, T, FZ), V(.6, .5, .08), C(AMA)); b.shape('cone4', V(NX, T + .5, FZ), V(.4, .16, .08), C(AMA));
    for (const e of [-1, 1]) for (const u of [.15, .22]) b.shape('cyl12', V(NX + e * u, T, FZ + .045), V(.016, .45, .016), C('#e2c890'));
    b.shape('box', V(NX, T, FZ + .042), V(.14, .2, .006), C('#5a3a2a')); b.shape('cyl12', V(NX, T + .2, FZ + .042), V(.07, .006, .07), C('#5a3a2a'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('oct1', V(NX, T + .34, FZ + .043), V(.04, .04, .008), C('#5f7385'));
    torre(b, NX + .4, FZ - .05, { w: .2, h1: .45, col: AMA, trim: '#e2c890' });
    busy.push({ x: NX, z: NZ, r: .6 }, { x: NX, z: FZ, r: .45 });
    // la plaza con su kiosko, jardineras y gente
    const PZ = .45; b.shape('box', V(0, T - .002, PZ), V(1.4, .012, .75), C('#ddd3c0'));
    kiosko(b, 0, PZ, 1.0, '#c8a040'); busy.push({ x: 0, z: PZ, r: .32 });
    for (const [x, z] of [[-.5, PZ - .2], [.5, PZ - .2], [-.5, PZ + .22], [.5, PZ + .22]]) { bed(b, x, z, .26, .18); laurel(b, x, z, 1.0, r); busy.push({ x, z, r: .18 }); }
    // los puestos de ates y dulces de guayaba
    const ATE = ['#e8b030', '#c8432e', '#f07a3a', '#e84a8a', '#7a3a2a'];
    for (let k = 0; k < 4; k++) { const x = -.6 + k * .4, z = PZ + .55; stall(b, x, z, 0, COLOR[k + 1]); for (let m = 0; m < 4; m++) b.shape('box', V(x - .035 + m * .024, T + .056, z + .01), V(.02, .015, .035), C(ATE[(m + k) % 5])); person(b, x, z - .1, k); busy.push({ x, z, r: .13 }); }
    gente(b, r, 24, () => { const x = -1.1 + r() * 2.2, z = FZ + .15 + r() * 1.2; return hits(busy, x, z, .02) || !enPueblo(x, z) ? null : [x, z]; });
    // el pueblo de casas de colores, sueltas, y las huertas de guayabos alrededor
    grove(b, r, busy, { step: .3, keep: .7, m: .2, test: (x, z) => enPueblo(x, z) && Math.hypot(x, z) > .9, plant: (x, z) => { casa(b, r, x, z, Math.atan2(-x, -z), { teja: r() < .5 }); busy.push({ x, z, r: .14 }); } });
    orilla(b, r, busy, (x, z) => !enPueblo(x, z), (x, z) => { fruitTree(b, x, T, z, 1.6, r); for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (r() - .5) * .1, T + .12 + r() * .05, z + (r() - .5) * .1), V(.016, .018, .016), C('#e8d040')); }, { keep: .8, step: .26 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Los Arquitos =====================
  // Los arcos mandan: el edificio de los baños antiguos con su larga fachada de arcos color ocre sobre el andador,
  // su remate y su patio; a su lado el arroyo con sus puentecitos de piedra y los sabinos, la plaza con la gente,
  // los músicos y los puestos; casas sueltas alrededor.
  function arquitos7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10930);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10930, W.piso);
    const busy = [], OCRE = '#e2b878', OCRE2 = '#d0a060';
    // el edificio de los baños: crujía larga con su fachada de arcos, su remate y el patio con la alberca
    const X = 0, Z = -.75, L = 2.0;
    b.shape('box', V(X, T, Z - .12), V(L, .36, .44), C(OCRE)); b.shape('box', V(X, T + .36, Z - .12), V(L + .03, .03, .47), C(OCRE2));
    arcos(b, X - L / 2 + .05, Z + .12, X + L / 2 - .05, Z + .12, 11, .26, OCRE, true);
    for (let k = 0; k < 11; k++) b.shape('box', V(X - L / 2 + .14 + k * (L - .1) / 11, T + .3, Z + .1), V(.04, .03, .006), C('#5f7385'));
    b.shape('box', V(X, T + .39, Z + .05), V(.5, .14, .08), C(OCRE)); b.shape('cone4', V(X, T + .53, Z + .05), V(.4, .12, .08), C(OCRE2)); b.shape('cyl12', V(X, T + .45, Z + .092), V(.04, .006, .04), C('#fbfaf4'), { rot: E(Math.PI / 2, 0, 0) });
    for (const sd of [-1, 1]) { b.shape('box', V(X + sd * (L / 2 + .02), T, Z - .1), V(.12, .46, .5), C(OCRE2)); b.shape('ico1', V(X + sd * (L / 2 + .02), T + .5, Z - .1), V(.05, .05, .05), C(OCRE)); }
    b.shape('box', V(X - .4, T + .37, Z - .25), V(.5, .012, .2), C('#7fc4d4'));
    for (let k = 0; k < 10; k++) person(b, X - .85 + k * .19, Z + .25 + (k % 2) * .05, k);
    busy.push({ x: X, z: Z, r: .2 }); busyLine(busy, X - L / 2, Z - .1, X + L / 2, Z - .1, .38);
    // el andador y la plaza con músicos y puestos
    strip(b, -2.3, Z + .35, 2.3, Z + .35, .26, '#e2d6c0', T + .003);
    mariachiGroup(b, r, -.5, .15, 4, '#1f1f26'); busy.push({ x: -.5, z: .15, r: .2 });
    for (let k = 0; k < 4; k++) { const x = .25 + k * .35, z = .05; stall(b, x, z, 0, COLOR[k + 2]); person(b, x, z - .1, k); busy.push({ x, z, r: .13 }); }
    // el arroyo con sus puentecitos de piedra y los sabinos
    const AR = [[-2.1, .95], [-1.2, .7], [-.4, .85], [.4, .65], [1.2, .85], [2.0, .7]];
    for (let i = 0; i < AR.length - 1; i++) { if (!inF(...AR[i], .1) || !inF(...AR[i + 1], .1)) continue; strip(b, ...AR[i], ...AR[i + 1], .2, ROSA3, T + .002); strip(b, ...AR[i], ...AR[i + 1], .14, '#7ab0b8', T + .006); busyLine(busy, ...AR[i], ...AR[i + 1], .13); }
    for (const [x, z] of [[-.8, .78], [.8, .75]]) { for (let k = 0; k < 5; k++) { const f = (k - 2) / 2; b.shape('box', V(x, T + .05 - f * f * .04, z - .16 + k * .08), V(.2, .03, .08), C(ROSA2)); } for (const sd of [-1, 1]) b.shape('box', V(x + sd * .1, T + .06, z), V(.02, .05, .34), C(ROSA3)); person(b, x, z, 2, .05); }
    for (const [x, z] of [[-1.5, .5], [-.1, 1.05], [1.55, .55], [.6, 1.1]]) if (inF(x, z, .15) && !hits(busy, x, z)) { const o = b.role; b.role = 2.3; b.shape('trunk', V(x, T, z), V(.03, .32, .03), C('#7a6a52')); b.shape('oct1', V(x, T + .36, z), V(.2, .12, .18), C('#4f7a44'), { sway: .3 }); b.shape('oct1', V(x + .05, T + .44, z), V(.12, .08, .12), C('#5a8448'), { sway: .3 }); b.role = o; busy.push({ x, z, r: .15 }); }
    gente(b, r, 26, () => { const x = -1.6 + r() * 3.2, z = Z + .3 + r() * 1.6; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => z < -1.4 || z > 1.25, alrededor(b, r), { keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Templo del Encino =====================
  // El templo manda: el templo del Señor del Encino con su fachada barroca de cantera, su torre y su cúpula; enfrente
  // el Jardín del Encino con su fuente, sus árboles grandes y sus bancas; a un lado el Museo de Posada con su
  // portada y las catrinas en la puerta; el barrio de casas de colores y el papel picado cruzando la calle; la gente.
  function encino7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10940);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, (x, z) => Math.hypot(x + .1, z - .55) < .75 ? 'grass' : 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10940, W.piso);
    const busy = [];
    // el templo: nave, cúpula, la fachada barroca y la torre
    const NX = -.15, NZ = -1.05;
    b.shape('box', V(NX, T, NZ), V(.6, .4, .95), C(ROSA)); b.shape('box', V(NX, T + .4, NZ), V(.64, .03, .98), C(ROSA2));
    b.shape('cyl12', V(NX, T + .43, NZ - .2), V(.18, .12, .18), C(ROSA)); b.shape('ico2', V(NX, T + .55, NZ - .2), V(.18, .2, .18), C('#e8b860')); b.shape('cyl12', V(NX, T + .72, NZ - .2), V(.04, .08, .04), C(ROSA));
    const FZ = NZ + .5, FW = .62;
    b.shape('box', V(NX, T, FZ), V(FW, .6, .08), C(ROSA));
    for (let j = 0; j < 2; j++) { const y = T + j * .26; b.shape('box', V(NX, y + .24, FZ + .042), V(FW, .02, .02), C(ROSA3)); for (const e of [-1, 1]) { for (const u of [.18, .25]) b.shape('cyl6', V(NX + e * u, y + .01, FZ + .05), V(.014, .23, .014), C(ROSA2)); b.shape('box', V(NX + e * .215, y + .05, FZ + .044), V(.05, .13, .006), C(ROSA3)); b.shape('cyl6', V(NX + e * .215, y + .06, FZ + .05), V(.01, .08, .01), C('#3a3030')); } for (let k = 0; k < 5; k++) b.shape('oct1', V(NX - .1 + k * .05, y + .2, FZ + .045), V(.012, .012, .006), C(ROSA3)); }
    b.shape('box', V(NX, T, FZ + .043), V(.14, .2, .006), C('#5a3a2a')); b.shape('cyl12', V(NX, T + .2, FZ + .043), V(.07, .006, .07), C('#5a3a2a'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('oct1', V(NX, T + .4, FZ + .044), V(.04, .04, .008), C('#5f7385'));
    b.shape('box', V(NX, T + .6, FZ), V(.28, .14, .08), C(ROSA)); b.shape('cone4', V(NX, T + .74, FZ), V(.22, .1, .08), C(ROSA2)); b.shape('box', V(NX, T + .84, FZ), V(.006, .07, .006), C('#3a3a3a'));
    torre(b, NX + FW / 2 + .1, FZ - .06, { w: .2, h1: .5 });
    busy.push({ x: NX, z: NZ, r: .55 }, { x: NX, z: FZ, r: .45 });
    // el Jardín del Encino: la fuente, los árboles grandes, las bancas
    const JX = -.1, JZ = .55;
    b.shape('cyl12', V(JX, T - .002, JZ), V(.72, .012, .65), C('#d8ccb4'));
    fuente(b, JX, JZ, 1.0, ROSA, ROSA2); busy.push({ x: JX, z: JZ, r: .24 });
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + .3, x = JX + Math.cos(a) * .48, z = JZ + Math.sin(a) * .43; laurel(b, x, z, 1.35, r); busy.push({ x, z, r: .12 }); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + .8; banca(b, JX + Math.cos(a) * .3, JZ + Math.sin(a) * .27, -a + Math.PI / 2); person(b, JX + Math.cos(a) * .3, JZ + Math.sin(a) * .27, k, .02); }
    // el Museo de Posada con su portada y las catrinas en la puerta
    const MX = 1.1, MZ = -.35;
    b.shape('box', V(MX, T, MZ), V(.55, .28, .4), C('#f2e8d4'), { rot: E(0, -.4, 0) }); b.shape('box', V(MX, T + .28, MZ), V(.58, .025, .43), C(ROSA2), { rot: E(0, -.4, 0) });
    const s = Math.sin(-.4), c = Math.cos(-.4); b.shape('box', V(MX + s * .205, T, MZ + c * .205), V(.18, .24, .02), C(ROSA), { rot: E(0, -.4, 0) }); b.shape('box', V(MX + s * .217, T, MZ + c * .217), V(.09, .16, .006), C('#5a3a2a'), { rot: E(0, -.4, 0) });
    for (const sd of [-1, 1]) { const x = MX + s * .3 + c * sd * .18, z = MZ + c * .3 - s * sd * .18; b.shape('cone8', V(x, T, z), V(.04, .14, .04), C(sd > 0 ? '#7a2a5a' : '#2f5a8a')); b.shape('ico1', V(x, T + .17, z), V(.025, .03, .025), C('#f6f2e8')); b.shape('cyl12', V(x, T + .19, z), V(.06, .006, .06), C('#2a2a2a')); }
    busy.push({ x: MX, z: MZ, r: .38 });
    // el barrio y el papel picado cruzando la calle
    strip(b, -2.3, -.25, 2.3, -.15, .24, '#bcae98', T + .003);
    for (const [x0, z0, x1, z1] of [[-1.7, -.4, -1.6, .1], [-.9, -.4, -.8, .1], [.4, -.4, .5, .1]]) { bar(b, V(x0, T + .35, z0), V(x1, T + .35, z1), .0015, '#5a5a5a'); for (let k = 1; k < 6; k++) { const f = k / 6; b.shape('box', V(x0 + (x1 - x0) * f, T + .32, z0 + (z1 - z0) * f), V(.004, .05, .045), C(COLOR[k % 7])); } }
    gente(b, r, 28, () => { const x = -1.5 + r() * 3, z = -.5 + r() * 1.9; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => (z < -1.45 || Math.abs(x) > 1.25 || z > 1.25) && !hits(busy, x, z, .05), (x, z) => casa(b, r, x, z, Math.atan2(-x, -z), { teja: r() < .4 }), { keep: .6, step: .3 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Huerta de guayaba (rincón de 3) =====================
  // Los guayabos mandan: la huerta de Calvillo en hileras, los árboles cargados de guayabas amarillas, la escalera
  // recargada y los que cortan con sus cubetas; las cajas de madera llenas apiladas, la camioneta; el puesto de ates
  // y dulces de guayaba de colores con su toldo; la casita de la huerta y el cazo de cobre humeando.
  function guayabas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11000);
    const W = cunas(T3, lado(T3, CAMPO, (x, z) => z < .45 + (x - .5) * .3 ? 'town' : 'field')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(CAMPO)), 11000, W.piso);
    const busy = [], ATE = ['#e8b030', '#c8432e', '#f07a3a', '#e84a8a', '#7a3a2a'];
    // la casita de la huerta, el cazo de cobre humeando y el puesto de ates
    const HX = .35, HZ = .05; b.shape('box', V(HX, T, HZ), V(.42, .2, .26), C('#f2e8d4')); b.gable(HX, T + .2, HZ, .46, .3, .1, C('#b8553a')); b.shape('box', V(HX, T, HZ + .132), V(.07, .13, .006), C('#5a3a2a')); busy.push({ x: HX, z: HZ, r: .26 });
    { const x = HX + .4, z = HZ + .25; b.shape('box', V(x, T, z), V(.16, .06, .16), C('#8a7a6a')); b.shape('cyl12', V(x, T + .06, z), V(.09, .05, .09), C('#c8743a')); b.shape('cyl12', V(x, T + .105, z), V(.08, .006, .08), C('#c8432e')); humo(b, r, x, T + .12, z, 3); person(b, x + .12, z, 2); bar(b, V(x + .1, T + .07, z), V(x + .02, T + .14, z), .004, '#8a6a48'); busy.push({ x, z, r: .14 }); }
    { const x = -.05, z = .45; stall(b, x, z, .3, '#f2c230'); for (let m = 0; m < 6; m++) b.shape('box', V(x - .04 + (m % 3) * .035, T + .056, z - .01 + Math.floor(m / 3) * .03), V(.03, .018, .025), C(ATE[m % 5])); person(b, x - .05, z - .1, 3); person(b, x + .1, z + .12, 1); busy.push({ x, z, r: .14 }); }
    // la huerta de guayabos en hileras, cargados de fruta amarilla
    const guayabo = (x, z) => { fruitTree(b, x, T, z, 1.9, r); for (let k = 0; k < 6; k++) b.shape('oct1', V(x + (r() - .5) * .14, T + .14 + r() * .08, z + (r() - .5) * .14), V(.02, .022, .02), C(k % 3 ? '#e8d040' : '#c8d050')); busy.push({ x, z, r: .13 }); };
    for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const x = -.3 + i * .32 + (j % 2) * .16, z = .55 + j * .26; if (!inT3(x, z, .1) || at(x, z) !== 'field' || hits(busy, x, z, .02)) continue; guayabo(x, z); }
    // la escalera recargada, los que cortan y las cajas llenas
    { const x = .6, z = 1.0; bar(b, V(x - .06, T, z + .08), V(x - .02, T + .22, z), .006, '#a07a4a'); bar(b, V(x + .02, T, z + .08), V(x + .06, T + .22, z), .006, '#a07a4a'); person(b, x, z + .04, 2, .12); }
    for (const [x, z, k] of [[.25, .85, 0], [.9, 1.55, 4], [.1, 1.6, 1]]) { person(b, x, z, k); b.shape('cyl12', V(x + .04, T, z), V(.022, .035, .022), C('#e8d040')); }
    for (let k = 0; k < 9; k++) { const x = 1.2 + (k % 3) * .09, z = .8 + Math.floor(k / 3) * .02 - .02, y = T + Math.floor(k / 3) * .05; b.shape('box', V(x, y, z), V(.08, .05, .07), C('#c8a070')); b.shape('box', V(x, y + .05, z), V(.07, .008, .06), C('#e8d040')); }
    { const x = 1.35, z = 1.2, a = -.5; b.shape('box', V(x, T + .02, z), V(.24, .07, .12), C('#3b6e8f'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.cos(a) * .07, T + .09, z - Math.sin(a) * .07), V(.08, .06, .11), C('#3b6e8f'), { rot: E(0, a, 0) }); for (let k = 0; k < 4; k++) b.shape('box', V(x - Math.cos(a) * (.02 + (k % 2) * .06), T + .1 + Math.floor(k / 2) * .045, z + Math.sin(a) * (.02 + (k % 2) * .06)), V(.06, .04, .06), C('#c8a070'), { rot: E(0, a, 0) }); busy.push({ x, z, r: .16 }); }
    gente(b, r, 3, () => { const x = r() * 1.4, z = .1 + r() * .5; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    g.add(mesh(b));
    return g;
  }

  // ===================== Deshilado (rincón de 3) =====================
  // Las bordadoras mandan: en el corredor de la casa, las mujeres sentadas con sus bastidores de madera deshilando
  // y bordando; los manteles calados blancos colgados en el tendedero como una galería; la mesa con las servilletas
  // y los hilos de colores; las macetas, la casa de cantera con su portón; árboles y casas sueltos.
  function deshilado3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11010);
    const W = cunas(T3, lado(T3, TP, () => 'town'));
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 11010, W.piso);
    const busy = [], HIL = ['#e8433a', '#2fa3d9', '#f2c230', '#3a9a5a', '#e84a8a', '#9b59b6'];
    // la casa de cantera con su corredor y su portón
    const HX = .5, HZ = .15;
    b.shape('box', V(HX, T, HZ), V(.8, .26, .28), C('#f2e8d4')); b.shape('box', V(HX, T + .26, HZ), V(.83, .02, .31), C(ROSA2));
    arcos(b, HX - .38, HZ + .3, HX + .38, HZ + .3, 4, .22, ROSA, false); b.shape('box', V(HX, T + .24, HZ + .23), V(.8, .02, .16), C(ROSA2));
    b.shape('box', V(HX, T, HZ + .142), V(.12, .18, .006), C('#5a3a2a'));
    for (let k = 0; k < 5; k++) { const x = HX - .34 + k * .17; b.shape('cyl12', V(x, T, HZ + .17), V(.025, .035, .025), C('#b8643a')); b.shape('oct1', V(x, T + .05, HZ + .17), V(.03, .025, .03), C(HIL[k])); }
    busy.push({ x: HX, z: HZ + .1, r: .48 });
    // las bordadoras con sus bastidores en el corredor y en el patio
    const bastidor = (x, z, a, k) => { const s = Math.sin(a), c = Math.cos(a); person(b, x, z, 2, -.01); b.shape('box', V(x + s * .07, T + .05, z + c * .07), V(.14, .004, .1), C('#fbfaf6'), { rot: E(0, a, 0) }); for (const e of [-1, 1]) b.shape('box', V(x + s * .07 + c * e * .07, T + .052, z + c * .07 - s * e * .07), V(.008, .008, .1), C('#a07a4a'), { rot: E(0, a, 0) }); for (let m = 0; m < 3; m++) b.shape('box', V(x + s * (.05 + m * .02), T + .054, z + c * (.05 + m * .02)), V(.1, .002, .006), C(HIL[(k + m) % 6]), { rot: E(0, a, 0) }); for (const e of [-1, 1]) b.shape('box', V(x + s * .07 + c * e * .05, T, z + c * .07 - s * e * .05), V(.006, .05, .006), C('#a07a4a')); busy.push({ x: x + s * .04, z: z + c * .04, r: .1 }); };
    bastidor(.25, .65, Math.PI * .9, 0); bastidor(.6, .7, Math.PI * 1.1, 2); bastidor(.95, .55, Math.PI * 1.25, 4); bastidor(.4, 1.1, 2.6, 1);
    // el tendedero con los manteles calados como galería
    const L0 = [.75, 1.0], L1 = [1.5, 1.3];
    for (const p of [L0, L1]) b.shape('cyl6', V(p[0], T, p[1]), V(.012, .3, .012), C('#7a5a3a'));
    bar(b, V(L0[0], T + .29, L0[1]), V(L1[0], T + .29, L1[1]), .002, '#5a5a5a');
    for (let k = 0; k < 4; k++) { const f = .14 + k * .24, x = L0[0] + (L1[0] - L0[0]) * f, z = L0[1] + (L1[1] - L0[1]) * f, a = -Math.atan2(L1[1] - L0[1], L1[0] - L0[0]); b.shape('box', V(x, T + .12, z), V(.15, .17, .004), C('#fbfaf6'), { rot: E(0, a, 0) }); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) b.shape('box', V(x + Math.cos(a) * (-.045 + i * .045), T + .15 + j * .04 - .04, z - Math.sin(a) * (-.045 + i * .045)), V(.025, .02, .006), C('#e0dcd0'), { rot: E(0, a, 0) }); }
    busyLine(busy, ...L0, ...L1, .1);
    // la mesa con servilletas y los hilos de colores
    { const x = .1, z = 1.45; b.shape('box', V(x, T + .06, z), V(.3, .012, .16), C('#a07a4a')); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(x + u * .13, T, z + v * .06), V(.01, .06, .01), C('#6e5238')); for (let k = 0; k < 4; k++) b.shape('box', V(x - .1 + k * .065, T + .07, z), V(.05, .006, .05), C('#fbfaf6')); for (let k = 0; k < 5; k++) b.shape('cyl12', V(x - .1 + k * .05, T + .075, z + .06), V(.012, .02, .012), C(HIL[k]), { rot: E(0, 0, Math.PI / 2) }); person(b, x + .02, z - .12, 3); busy.push({ x, z, r: .17 }); }
    gente(b, r, 4, () => { const x = r() * 1.5, z = .6 + r() * 1.2; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    fill3(b, r, busy, { step: .32, keep: .45, m: .08, test: (x, z) => (z > 1.75 || x > 1.45 || x < -.15) && r() < mancha(x, z) + .2, plant: (x, z) => { if (r() < .4) casa(b, r, x, z, Math.atan2(.5 - x, .87 - z)); else jacaranda(b, x, z, .95, r); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Baños termales (rincón de 3) =====================
  // Las albercas mandan: las albercas de agua caliente con su vapor subiendo, los bañistas metidos en el agua, la
  // fuente de cantera de donde brota el agua; la arcada de los baños antiguos con sus vestidores; los camastros, las
  // toallas de colores, las palmas; la gente.
  function termales3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11020);
    const W = cunas(T3, lado(T3, TP, () => 'town'));
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 11020, W.piso);
    const busy = [], OCRE = '#e2b878';
    // la arcada de los baños antiguos con los vestidores
    b.shape('box', V(.5, T, .05), V(1.0, .3, .24), C(OCRE)); b.shape('box', V(.5, T + .3, .05), V(1.03, .025, .27), C('#d0a060'));
    arcos(b, .05, .2, .95, .2, 5, .22, OCRE, true);
    b.shape('box', V(.5, T + .33, .1), V(.3, .1, .06), C(OCRE)); b.shape('cone4', V(.5, T + .43, .1), V(.24, .08, .06), C('#d0a060'));
    busy.push({ x: .5, z: .1, r: .5 });
    // las albercas con vapor, los bañistas y la fuente de donde brota el agua
    const alberca = (x, z, w, d) => { b.shape('box', V(x, T, z), V(w + .08, .04, d + .08), C(ROSA2)); b.shape('box', V(x, T + .002, z), V(w, .04, d), C('#7fc8d0')); for (let k = 0; k < 5; k++) b.shape('oct1', V(x + (r() - .5) * w * .8, T + .1 + r() * .1, z + (r() - .5) * d * .8), V(.07, .04, .06), C('#f6f8f8'), { sway: .4 }); busy.push({ x, z, r: Math.max(w, d) / 2 + .05 }); };
    alberca(.35, .7, .55, .36); alberca(.65, 1.3, .45, .34); alberca(.05, 1.4, .3, .3);
    for (let k = 0; k < 9; k++) { const [x, z] = k < 5 ? [.12 + (k % 3) * .2, .62 + Math.floor(k / 3) * .14] : [.5 + ((k - 5) % 2) * .25, 1.22 + Math.floor((k - 5) / 2) * .16]; person(b, x, z, k, -.03); }
    { const x = .7, z = .72; b.shape('box', V(x, T + .04, z), V(.1, .12, .08), C(ROSA)); b.shape('cyl12', V(x, T + .16, z), V(.05, .02, .05), C(ROSA2)); b.shape('box', V(x - .04, T + .1, z), V(.03, .06, .02), C('#bfe6e4')); }
    // los camastros con toallas, las palmas y la gente
    const TOA = ['#e8433a', '#2fa3d9', '#f2c230', '#3a9a5a', '#e84a8a'];
    for (let k = 0; k < 5; k++) { const x = 1.05 + (k % 2) * .18, z = .55 + k * .17; if (!inT3(x, z, .1)) continue; b.shape('box', V(x, T + .02, z), V(.05, .015, .12), C('#fbfaf6'), { rot: E(0, .4, 0) }); b.shape('box', V(x, T + .036, z), V(.045, .004, .1), C(TOA[k]), { rot: E(0, .4, 0) }); if (k % 2) person(b, x, z, k, .02); busy.push({ x, z, r: .08 }); }
    for (const [x, z] of [[-.2, .9], [1.25, 1.6], [.35, 1.85]]) if (inT3(x, z, .12)) { palm(b, x, T, z, 1.4, r); busy.push({ x, z, r: .1 }); }
    gente(b, r, 8, () => { const x = r() * 1.5, z = .3 + r() * 1.6; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    fill3(b, r, busy, { step: .32, keep: .4, m: .08, test: (x, z) => (z > 1.8 || x > 1.45 || x < -.2) && r() < mancha(x, z) + .2, plant: (x, z) => { if (r() < .4) casa(b, r, x, z, Math.atan2(.5 - x, .87 - z)); else jacaranda(b, x, z, .95, r); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Talleres del ferrocarril (rincón de 3) =====================
  // La locomotora manda: la locomotora de vapor negra en reparación, subida en sus gatos con las ruedas rojas fuera
  // y los mecánicos de overol trabajando; la nave de ladrillo con su techo de dos aguas, sus ventanales y el reloj en
  // el frontón; las vías que entran, la grúa de pórtico, las piezas y los barriles; el silbato de vapor.
  function ferrocarril3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11030);
    const W = cunas(T3, lado(T3, TP, () => 'town'));
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 11030, W.piso);
    const busy = [], LAD = '#b8644a';
    // la nave de ladrillo con su reloj
    const NX = .5, NZ = .2;
    b.shape('box', V(NX, T, NZ), V(1.0, .36, .4), C(LAD)); b.gable(NX, T + .36, NZ, 1.04, .44, .14, C('#6a7a7a'));
    for (let k = 0; k < 5; k++) b.shape('box', V(NX - .4 + k * .2, T + .12, NZ + .202), V(.12, .16, .006), C('#5f7385'));
    b.shape('box', V(NX, T, NZ + .202), V(.22, .26, .006), C('#3a3a3a'));
    b.shape('cone4', V(NX, T + .36, NZ + .2), V(.4, .14, .02), C(LAD)); b.shape('cyl12', V(NX, T + .42, NZ + .212), V(.045, .006, .045), C('#fbfaf4'), { rot: E(Math.PI / 2, 0, 0) });
    busy.push({ x: NX, z: NZ, r: .55 });
    // las vías que entran a la nave
    for (const vx of [.4, .65]) { for (let z = NZ + .2; z < 2.2; z += .07) if (inT3(vx, z, .04)) b.shape('box', V(vx, T, z), V(.14, .01, .025), C('#6e5238')); for (const sd of [-1, 1]) seg(b, vx + sd * .045, NZ + .2, vx + sd * .045, 2.1, .012, .014, '#5a5a5a', T + .008); }
    // la locomotora en reparación, en sus gatos, con las ruedas fuera
    const LX = .4, LZ = .95, LY = T + .08;
    for (const dz of [-.18, .18]) for (const sd of [-1, 1]) b.shape('box', V(LX + sd * .06, T, LZ + dz), V(.04, .08, .04), C('#e8b020'));
    b.shape('box', V(LX, LY, LZ), V(.14, .04, .5), C('#2a2a2a'));
    b.shape('cyl12', V(LX, LY + .13, LZ + .05), V(.07, .32, .07), C('#2a2a2a'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(LX, LY + .06, LZ - .17), V(.13, .18, .14), C('#2a2a2a'));
    b.shape('cyl12', V(LX, LY + .2, LZ + .17), V(.025, .08, .025), C('#2a2a2a')); b.shape('box', V(LX, LY + .24, LZ - .17), V(.15, .02, .16), C('#3a3a3a'));
    for (let k = 0; k < 3; k++) { b.shape('cyl12', V(LX + .2, T, LZ - .1 + k * .1), V(.05, .02, .05), C('#c8352e'), { rot: E(0, 0, Math.PI / 2) }); }
    for (let k = 0; k < 3; k++) b.shape('cyl12', V(LX - .075, LY + .045, LZ - .1 + k * .1), V(.045, .006, .045), C('#c8352e'), { rot: E(0, 0, Math.PI / 2) });
    for (const [x, z, k] of [[LX + .2, LZ + .15, 2], [LX - .17, LZ + .2, 4], [LX, LZ - .35, 1]]) { person(b, x, z, k); b.shape('box', V(x, T + .025, z), V(.03, .035, .025), C('#2f4f7a')); }
    humo(b, r, LX, LY + .3, LZ + .17, 3);
    busy.push({ x: LX, z: LZ, r: .35 });
    // la grúa de pórtico, las piezas y los barriles
    for (const sd of [-1, 1]) b.shape('box', V(.95, T, 1.0 + sd * .25), V(.03, .45, .03), C('#e8b020')); b.shape('box', V(.95, T + .45, 1.0), V(.04, .04, .56), C('#e8b020')); bar(b, V(.95, T + .45, 1.05), V(.95, T + .2, 1.05), .002, '#3a3a3a'); b.shape('cyl12', V(.95, T + .14, 1.05), V(.05, .06, .05), C('#5a5a5a'));
    for (let k = 0; k < 5; k++) b.shape('cyl12', V(1.25 + (k % 3) * .07, T, .75 + Math.floor(k / 3) * .08), V(.03, .07, .03), C(['#3a5a3a', '#7a3a2a'][k % 2]));
    for (let k = 0; k < 3; k++) b.shape('cyl12', V(1.25, T + .03, 1.15 + k * .1), V(.05, .02, .05), C('#5a5a5a'), { rot: E(0, 0, Math.PI / 2) });
    busy.push({ x: .95, z: 1.0, r: .2 }, { x: 1.3, z: .85, r: .14 });
    gente(b, r, 4, () => { const x = r() * 1.5, z = .6 + r() * 1.2; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    fill3(b, r, busy, { step: .32, keep: .4, m: .08, test: (x, z) => (z > 1.65 || x > 1.45 || x < -.1) && Math.abs(x - .52) > .2 && r() < mancha(x, z) + .2, plant: (x, z) => { if (r() < .35) casa(b, r, x, z, Math.atan2(.5 - x, .87 - z)); else parkTree(b, x, z, 1, r); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Gorditas de nata (rincón de 3) =====================
  // Los puestos mandan: frente al atrio del templo, los puestos con su comal y las gorditas de nata doradas apiladas
  // en canastas con su servilleta, las señoras volteándolas, la gente comprando; el templo de cantera rosa con su
  // torre al fondo, el atrio con su barda; los globos, los faroles; árboles sueltos.
  function gorditas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11040);
    const W = cunas(T3, lado(T3, TP, () => 'town'));
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 11040, W.piso);
    const busy = [];
    // el templo al fondo con su atrio y su barda
    iglesia(b, .45, -.05, { w: .36, l: .5, h: .26, col: ROSA, trim: ROSA3, front: '#eccab6', dome: '#d8a060', roof: '#d8c4b0', towers: 1, th: .66, tw: .13, r });
    b.shape('box', V(.45, T, .45), V(.7, .02, .3), C('#e6dcc8')); for (const sd of [-1, 1]) seg(b, .45 + sd * .35, .32, .45 + sd * .35, .6, .04, .1, ROSA2); seg(b, .1, .6, .3, .6, .04, .1, ROSA2); seg(b, .6, .6, .8, .6, .04, .1, ROSA2);
    busy.push({ x: .45, z: -.05, r: .35 }, { x: .45, z: .45, r: .3 });
    // los puestos de gorditas con su comal
    const puesto = (x, z, a, k) => {
      stall(b, x, z, a, COLOR[k]);
      b.shape('cyl12', V(x - .03, T + .055, z), V(.035, .005, .035), C('#3a3a3a')); for (let m = 0; m < 3; m++) b.shape('cyl12', V(x - .03 + (m - 1) * .015, T + .06, z + (m % 2) * .01), V(.012, .004, .012), C('#e8b060'));
      b.shape('cyl12', V(x + .035, T + .055, z), V(.03, .025, .03), C('#c8a060')); b.shape('box', V(x + .035, T + .08, z), V(.05, .003, .05), C(['#e8433a', '#2fa3d9', '#f2c230'][k % 3])); for (let m = 0; m < 4; m++) b.shape('cyl12', V(x + .035, T + .058 + m * .005, z), V(.02, .004, .02), C('#e8b060'));
      humo(b, r, x - .03, T + .07, z, 2); const s = Math.sin(a), c = Math.cos(a); person(b, x - s * .1, z - c * .1, 2); b.shape('box', V(x - s * .1, T + .035, z - c * .1), V(.032, .03, .026), C('#fbfaf6'));
      for (let m = 0; m < 2; m++) person(b, x + s * .13 + c * (m - .5) * .07, z + c * .13 - s * (m - .5) * .07, m + k);
      busy.push({ x, z, r: .17 });
    };
    puesto(.05, .85, 0, 0); puesto(.45, .95, 0, 1); puesto(.85, .85, 0, 2); puesto(.2, 1.4, .2, 3); puesto(.75, 1.4, -.2, 4);
    // los globos, los faroles y la gente
    globero(b, r, 1.2, .9);
    for (const [x, z] of [[-.1, .55], [1.05, .55], [.5, 1.75]]) { if (!inT3(x, z, .1)) continue; b.shape('cyl6', V(x, T, z), V(.007, .2, .007), C('#2a2e36')); b.shape('oct1', V(x, T + .21, z), V(.015, .017, .015), C('#fff1b8')); busy.push({ x, z, r: .05 }); }
    gente(b, r, 10, () => { const x = r() * 1.5, z = .6 + r() * 1.3; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    fill3(b, r, busy, { step: .32, keep: .45, m: .08, test: (x, z) => (z > 1.75 || x > 1.4 || x < -.2) && r() < mancha(x, z) + .2, plant: (x, z) => { if (r() < .4) casa(b, r, x, z, Math.atan2(.5 - x, .87 - z)); else jacaranda(b, x, z, .95, r); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Viñedo de Aguascalientes (rincón de 3) =====================
  // Las hileras mandan: el viñedo en hileras largas sobre sus postes y alambres, con los racimos morados colgando;
  // los vendimiadores con sus cajas, las cajas llenas apiladas y el tractor con su remolque; la cava de piedra con su
  // portón de arco y los barriles; la terraza con la gente probando el vino bajo la pérgola.
  function vinedo3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11050);
    const W = cunas(T3, lado(T3, CAMPO, (x, z) => z < .4 + (x - .5) * .3 ? 'town' : 'field')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(CAMPO)), 11050, W.piso);
    const busy = [];
    // la cava de piedra con su portón de arco, los barriles y la terraza con la pérgola
    const CX = .4, CZ = .05;
    b.shape('box', V(CX, T, CZ), V(.55, .24, .3), C('#c8b090')); b.gable(CX, T + .24, CZ, .58, .34, .1, C('#a8432e'));
    b.shape('box', V(CX, T, CZ + .152), V(.14, .14, .006), C('#4a3020')); b.shape('cyl12', V(CX, T + .14, CZ + .152), V(.07, .006, .07), C('#4a3020'), { rot: E(Math.PI / 2, 0, 0) });
    for (let k = 0; k < 6; k++) b.shape('cyl12', V(CX - .3 + (k % 3) * .08, T + .04 + Math.floor(k / 3) * .07, CZ + .22), V(.04, .1, .04), C('#8a5a3a'), { rot: E(Math.PI / 2, 0, 0) });
    busy.push({ x: CX, z: CZ, r: .32 });
    const PX = .95, PZ = .35; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(PX + u * .17, T, PZ + v * .12), V(.015, .22, .015), C('#8a6040')); for (let k = 0; k < 6; k++) b.shape('box', V(PX - .17 + k * .068, T + .22, PZ), V(.012, .012, .28), C('#8a6040')); for (let k = 0; k < 8; k++) b.shape('oct1', V(PX - .15 + (k % 4) * .1, T + .24, PZ - .08 + Math.floor(k / 4) * .16), V(.05, .02, .04), C('#5f9a48'));
    for (let k = 0; k < 2; k++) { b.shape('cyl12', V(PX - .07 + k * .14, T, PZ), V(.05, .05, .05), C('#fbfaf6')); for (const e of [-1, 1]) { person(b, PX - .07 + k * .14, PZ + e * .08, k + e + 3, .01); b.shape('cyl12', V(PX - .07 + k * .14 + .02, T + .05, PZ + e * .03), V(.006, .015, .006), C('#8a1a3a')); } }
    busy.push({ x: PX, z: PZ, r: .25 });
    // el viñedo en hileras sobre postes y alambres, con sus racimos
    const ang = .2, ca = Math.cos(ang), sa = Math.sin(ang);
    for (let i = -2; i < 10; i++) { const v = .6 + i * .19, x0 = -.6, x1 = 2.0; let started = null; for (let u = x0; u <= x1; u += .13) { const x = u * ca - (v - .9) * sa, z = .9 + (v - .9) * ca + u * sa * .2; const ok = inT3(x, z, .1) && at(x, z) === 'field' && !hits(busy, x, z, .02); if (ok) { b.shape('oct1', V(x, T + .08, z), V(.065, .055, .04), C(['#5f9a48', '#6aa452', '#557f3e'][(i + Math.round(u * 10)) % 3])); if (Math.round(u * 10) % 3 === 0) b.shape('box', V(x, T, z), V(.01, .14, .01), C('#8a7a6a')); if (r() < .5) b.shape('oct1', V(x + .02, T + .045, z + .025), V(.014, .022, .014), C('#5a2a5a')); started = started || [x, z]; } } }
    // los vendimiadores, las cajas apiladas y el tractor
    for (const [x, z, k] of [[.4, .9, 0], [.85, 1.25, 4], [.2, 1.45, 1]]) { person(b, x, z, k); b.shape('box', V(x + .05, T, z), V(.05, .03, .04), C('#c8a070')); b.shape('box', V(x + .05, T + .03, z), V(.045, .01, .035), C('#5a2a5a')); }
    for (let k = 0; k < 6; k++) { const x = 1.25 + (k % 3) * .08, z = .75 + Math.floor(k / 3) * .002, y = T + Math.floor(k / 3) * .05; b.shape('box', V(x, y, z), V(.07, .05, .06), C('#c8a070')); b.shape('box', V(x, y + .05, z), V(.06, .008, .05), C('#5a2a5a')); }
    { const x = 1.1, z = 1.1, a = -.5, s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x, T + .04, z), V(.12, .07, .08), C('#c8352e'), { rot: E(0, a, 0) }); b.shape('box', V(x - c * .02, T + .11, z + s * .02), V(.06, .06, .07), C('#c8352e'), { rot: E(0, a, 0) }); for (const e of [-1, 1]) b.shape('cyl12', V(x - c * .04 + s * e * .05, T, z + s * .04 + c * e * .05), V(.045, .015, .045), C('#2a2a2a'), { rot: E2(0, a + Math.PI / 2, Math.PI / 2) }); b.shape('box', V(x + c * .18, T + .03, z - s * .18), V(.18, .05, .12), C('#8a6040'), { rot: E(0, a, 0) }); for (let k = 0; k < 3; k++) b.shape('box', V(x + c * (.13 + k * .05), T + .08, z - s * (.13 + k * .05)), V(.045, .04, .05), C('#5a2a5a'), { rot: E(0, a, 0) }); busy.push({ x: x + c * .1, z: z - s * .1, r: .2 }); }
    gente(b, r, 3, () => { const x = r() * 1.4, z = .1 + r() * .4; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    g.add(mesh(b));
    return g;
  }


  return {
    ags_feria7: { name: 'Feria de San Marcos · 7', cells: FLOWER7, make: feria7 },
    ags_catrina7: { name: 'La Catrina monumental · 7', cells: FLOWER7, make: catrina7 },
    ags_sanantonio7: { name: 'Templo de San Antonio · 7', cells: FLOWER7, make: sanantonio7 },
    ags_catedral7: { name: 'Catedral de Aguascalientes · 7', cells: FLOWER7, make: catedral7 },
    ags_palacio7: { name: 'Palacio de Gobierno · 7', cells: FLOWER7, make: palacio7 },
    ags_jardin7: { name: 'Jardín de San Marcos · 7', cells: FLOWER7, make: jardin7 },
    ags_cristoroto7: { name: 'Cristo Roto · 7', cells: FLOWER7, make: cristoroto7 },
    ags_asientos7: { name: 'Real de Asientos · 7', cells: FLOWER7, make: asientos7 },
    ags_sierrafria7: { name: 'Sierra Fría · 7', cells: FLOWER7, make: sierrafria7 },
    ags_boca7: { name: 'Boca del Túnel · 7', cells: FLOWER7, make: boca7 },
    ags_estacion7: { name: 'Complejo ferrocarrilero · 7', cells: FLOWER7, make: estacion7 },
    ags_toros7: { name: 'Plaza de Toros Monumental · 7', cells: FLOWER7, make: toros7 },
    ags_calvillo7: { name: 'Calvillo · 7', cells: FLOWER7, make: calvillo7 },
    ags_arquitos7: { name: 'Los Arquitos · 7', cells: FLOWER7, make: arquitos7 },
    ags_encino7: { name: 'Templo del Encino · 7', cells: FLOWER7, make: encino7 },
    ags_guayabas3: { name: 'Huerta de guayaba · 3', cells: T3, make: guayabas3 },
    ags_deshilado3: { name: 'Deshilado · 3', cells: T3, make: deshilado3 },
    ags_termales3: { name: 'Baños termales · 3', cells: T3, make: termales3 },
    ags_ferrocarril3: { name: 'Talleres del ferrocarril · 3', cells: T3, make: ferrocarril3 },
    ags_gorditas3: { name: 'Gorditas de nata · 3', cells: T3, make: gorditas3 },
    ags_vinedo3: { name: 'Viñedo de Aguascalientes · 3', cells: T3, make: vinedo3 },
  };
}
