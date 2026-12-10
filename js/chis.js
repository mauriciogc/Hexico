// Un solo archivo por estado (4 dic): aquí están todas las joyas y rincones de Chiapas, hechos a mano (joyas de 7,
// rincones de 3; ids de estados-piezas.js con su huella: chis_sumidero7, chis_finca3…). El monumento manda, con
// espacio abierto y gente; pocas cosas, grandes y con aire (la tinta solo marca siluetas: lo chico y apretado se
// vuelve mancha); orillas que no se notan (selva y bosque sueltos en manchones, claros de borde ondulado, y las
// cuñas de la orilla con el terreno de su tramo: lado()). Herramientas comunes en mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { palm, foam, monkey, ceiba, fir, coffee } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
const E2 = (x, y, z) => new THREE.Euler(x, y, z, 'YXZ'); // primero se inclina y luego se gira
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste (los tramos de engine.js)
const SIDE = (...t) => k => t[k];
const TP = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const BOSQUE = SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass');
const SELVA_N = SIDE('jungle', 'jungle', 'grass', 'jungle', 'water', 'jungle'); // selva con el agua llegando del norte
const PIEDRA = ['#d8ccb0', '#cdc0a2', '#c2b496', '#d2c6aa'];
const PATINA = '#a89e88', OSCURO = '#3a2e26';
const ROCA = ['#a89a82', '#b8aa90', '#9a8c74', '#c2b49a'];
const TURQ = ['#3fc0c8', '#5fd0d0', '#2fa8c0'];
const COLOR = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#fbf6ec', '#9b59b6'];
const VERDES = ['#4f8a3e', '#5f9a48', '#477f3a', '#6aa452'];
const ENCINO = ['#4f7a3e', '#5a8444', '#476f38'];

export function chisPiezas(K) {
  const { T, mesh, floorBlend, person, strip, parkTree } = K;
  const { inF, hits, outerOf, grove, busyLine, humo, seg, bed, banca, iglesia, laurel, kiosko, stall, arcos,
    T3, inT3, out3, fill3, gente, cunas, puntos, puntos3, YW, selva, escalera,
    mancha, ondula, lado, lancha, garza, cocodrilo, globero } = manoKit(K);

  // ---------- reusables de Chiapas ----------
  const pino = (b, r, x, z, s = 1, y = T) => fir(b, x, y, z, (1.15 + r() * .35) * s, r);
  const encino = (b, r, x, z, s = 1, y = T) => tree(b, x, y, z, (1.9 + r() * .4) * s, r, ENCINO[Math.floor(r() * 3)]);
  // lo que crece en la orilla según el terreno: pinos y encinos en el bosque, selva en la selva, algún árbol en el pasto
  const planta = (b, r, busy, at, yy) => (x, z) => {
    const y = typeof yy === 'function' ? yy(x, z) : yy, t = at ? at(x, z) : 'jungle';
    if (t === 'forest') { if (r() < .7) pino(b, r, x, z, 1, y); else encino(b, r, x, z, 1, y); }
    else if (t === 'grass' || t === 'field' || t === 'town') { if (r() < .4) encino(b, r, x, z, .9, y); else return; }
    else selva(b, r, x, z, y);
    busy.push({ x, z, r: .11 });
  };
  // suelto: en manchones y más ralo junto al contorno, para que no se dibuje la huella
  const orilla = (b, r, busy, test, { at = null, keep = .6, y = T, m = .05, step = .26 } = {}) => grove(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const orilla3 = (b, r, busy, test, { at = null, keep = .6, y = T, m = .06, step = .26 } = {}) => fill3(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inT3(x, z, .35) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const loma = LOM => { const hy = (x, z) => { let m = 0; for (const [lx, lz, rx, rz, h] of LOM) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; }; return hy; };
  const lomas = (b, LOM) => { for (const [x, z, rx, rz, h, col] of LOM) b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C(col)); return loma(LOM); };
  // agua de río en manchones
  const rio = (b, r, at, pts, n = .5, cols = ['#6fa890', '#5f9a84', '#7ab49a']) => { for (const [x, z] of pts) if (at(x, z) === 'water' && r() < n) b.shape('cyl6', V(x, YW + .003, z), V(.18 + r() * .06, .003, .13), C(cols[Math.floor(r() * 3)])); };
  // templo maya del estilo de Palenque: cuarto con pilares y puertas, el techo en talud (mansarda) y, si va, la
  // crestería calada encima; mira hacia rot
  const templo = (b, x, y, z, w, d, h, rot = 0, cresta = 0) => {
    const R = E(0, rot, 0), s = Math.sin(rot), c = Math.cos(rot);
    b.shape('box', V(x, y, z), V(w, h, d), C(PIEDRA[1]), { rot: R });
    const n = Math.max(3, Math.round(w / .1)) | 1;
    for (let k = 0; k < n; k++) if (k % 2) { const u = -w / 2 + (k + .5) * w / n; b.shape('box', V(x + c * u + s * (d / 2 + .002), y, z - s * u + c * (d / 2 + .002)), V(w / n * .9, h * .78, .006), C(OSCURO), { rot: R }); }
    b.shape('box', V(x, y + h, z), V(w + .03, .015, d + .03), C(PATINA), { rot: R });
    b.shape('frustum4', V(x, y + h + .015, z), V(w + .02, h * .55, d + .02), C(PIEDRA[3]), { rot: R });
    if (cresta) { const cy = y + h + .015 + h * .55; b.shape('box', V(x, cy, z), V(w * .55, cresta, .035), C(PIEDRA[0]), { rot: R }); for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) b.shape('box', V(x + c * (k - 1) * w * .15 + s * .019, cy + cresta * (.25 + j * .35), z - s * (k - 1) * w * .15 + c * .019), V(w * .07, cresta * .2, .004), C(OSCURO), { rot: R }); }
  };
  // basamento de cuerpos; devuelve la altura de arriba
  const cuerpos = (b, x, z, w, d, n, dh, { k = .84, rot = 0, y = T, cols = PIEDRA } = {}) => { for (let i = 0; i < n; i++) { b.shape('frustum4', V(x, y, z), V(w, dh, d), C(cols[i % cols.length]), { rot: E(0, rot, 0) }); y += dh; w *= k; d *= k; } return y; };
  // cortina de agua cayendo de y1 a y0, con su espuma abajo
  const cortina = (b, r, x, z, w, y0, y1, a = 0, col = '#e8f6f4') => {
    b.shape('box', V(x, y0, z), V(w, y1 - y0, .02), C('#bfe6e4'), { rot: E(0, a, 0) });
    b.shape('box', V(x + Math.sin(a) * .012, y0 + (y1 - y0) * .1, z + Math.cos(a) * .012), V(w * .6, (y1 - y0) * .8, .006), C(col), { rot: E(0, a, 0) });
    for (let k = 0; k < 3; k++) foam(b, x + (r() - .5) * w, y0 + .006, z + Math.cos(a) * .06 + (r() - .5) * .05, .09, r() * 3);
  };

  // ===================== Cañón del Sumidero =====================
  // Las paredes mandan: las dos paredes de roca altísimas, en franjas de piedra, que bajan casi derechas hasta el río
  // verde, con la vegetación colgada en las cornisas y la selva arriba; en la pared del oeste, el «árbol de
  // navidad»: el musgo en pisos como un pino gigante, con el agua escurriendo; en el río las lanchas llenas de gente
  // y un cocodrilo en una roca; arriba, el mirador con su barandal y los zopilotes dando vueltas.
  function sumidero7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10200);
    const OWN = SIDE('jungle', 'water', 'grass', 'jungle', 'water', 'grass');
    const cx = z => Math.sin(z * 1.1) * .18, ancho = .34;
    const W = cunas(FLOWER7, lado(FLOWER7, OWN, (x, z) => Math.abs(x - cx(z)) < ancho ? 'water' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => OWN(k)), 10200, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    rio(b, r, at, puntos(.26, r), .6);
    // las paredes: columnas de roca en franjas, altísimas junto al río y bajando hacia afuera
    const alto = z => 1.0 + Math.sin(z * 1.7) * .12;
    const hy = (x, z) => { const d = Math.abs(x - cx(z)) - ancho; if (d < 0) return 0; const k = Math.floor(d / .17); return alto(z) * Math.max(0, 1 - k * .2); };
    for (const sd of [-1, 1]) for (let z = -2.5; z < 2.55; z += .16) {
      for (let k = 0; k < 5; k++) {
        const x = cx(z) + sd * (ancho + .085 + k * .17), h = alto(z) * (1 - k * .2); if (!inF(x, z, .03) || h < .05) continue;
        const n = 3; for (let j = 0; j < n; j++) b.shape('box', V(x, T - .02 + j * h / n, z), V(.18, h / n + .02, .17), C(ROCA[(j + k + Math.floor(z * 6)) & 3]));
        if (k === 0 && r() < .45) b.shape('box', V(x - sd * .09, T + h * (.25 + r() * .6), z), V(.03, .05, .12), C(VERDES[Math.floor(r() * 4)]));
      }
    }
    // el árbol de navidad en la pared del oeste
    const AZ = -.35, AX = cx(AZ) - ancho - .02;
    for (let k = 0; k < 5; k++) { const y = T + .1 + k * .17, s = .3 - k * .05; b.shape('cone8', V(AX, y, AZ), V(s, .2, s * .7), C(k % 2 ? '#5f9a48' : '#4f8a3e')); }
    for (let k = 0; k < 4; k++) b.shape('box', V(AX + .03 + k * .01, T + .15 + k * .17, AZ + (k % 2 ? .08 : -.08)), V(.012, .16, .04), C('#e8f6f4'));
    foam(b, AX + .08, YW + .004, AZ, .12, 0);
    busy.push({ x: AX, z: AZ, r: .3 });
    // las lanchas llenas de turistas y el cocodrilo
    for (const [z, a] of [[-1.4, Math.PI], [.35, Math.PI + .2], [1.6, -.1]]) { const x = cx(z) + .05; if (inF(x, z, .15)) lancha(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 7)], 4); }
    { const z = .9, x = cx(z) + ancho - .05; b.shape('ico0', V(x, YW, z), V(.1, .04, .14), C(ROCA[2])); cocodrilo(b, x, YW + .035, z, .3, 1.2); }
    // el mirador arriba de la pared del este, con su barandal y la gente
    const MZ = -1.2, MX = cx(MZ) + ancho + .25, MY = T + hy(MX, MZ);
    b.shape('box', V(MX - .05, MY, MZ), V(.3, .02, .3), C('#d8cdb8')); for (let k = 0; k < 6; k++) b.shape('box', V(MX - .19, MY + .02, MZ - .14 + k * .056), V(.008, .05, .008), C('#5a4a3a'));
    bar(b, V(MX - .19, MY + .07, MZ - .14), V(MX - .19, MY + .07, MZ + .14), .004, '#5a4a3a');
    for (let k = 0; k < 4; k++) person(b, MX - .1 + (k % 2) * .08, MZ - .08 + Math.floor(k / 2) * .14, k, MY - T + .02);
    busy.push({ x: MX, z: MZ, r: .25 });
    // los zopilotes dando vueltas arriba del cañón
    for (let i = 0; i < 4; i++) { const a = i * 1.6, x = cx(0) + Math.cos(a) * .5, z = Math.sin(a) * .7; b.shape('box', V(x, T + 1.35 + i * .06, z), V(.08, .005, .025), C('#2a2422'), { rot: E(0, a, .15) }); }
    // la selva arriba, suelta, siguiendo la altura de las paredes
    orilla(b, r, busy, (x, z) => Math.abs(x - cx(z)) > ancho + .3, { at, keep: .65, y: (x, z) => T + hy(x, z) });
    g.add(mesh(b));
    return g;
  }

  // ===================== Palenque =====================
  // El Templo de las Inscripciones manda: la pirámide de nueve cuerpos con su escalinata ancha y el templo de cinco
  // puertas arriba, con su techo en talud; enfrente, el Palacio sobre su plataforma, con sus galerías y la torre de
  // cuatro pisos; atrás a la derecha el templo de la Cruz con su crestería alta; el arroyo Otolum que baja del norte;
  // la plaza de pasto con visitantes; la selva suelta con monos.
  function palenque7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10210);
    const claro = ondula(1.6, .22, 3, 1.1), dentro = (x, z) => Math.hypot(x, z) < claro(x, z);
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA_N, (x, z) => dentro(x, z) ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA_N(k)), 10210, W.piso);
    const busy = [];
    // el arroyo Otolum, que baja del norte hacia el Palacio
    const ARR = [[0, -2.55], [.15, -2.0], [.45, -1.5], [.55, -1.0]];
    for (let i = 0; i < ARR.length - 1; i++) { strip(b, ...ARR[i], ...ARR[i + 1], .16, '#6fa890', T + .004); busyLine(busy, ...ARR[i], ...ARR[i + 1], .12); }
    // el Templo de las Inscripciones
    const IX = -.7, IZ = -.45;
    const top = cuerpos(b, IX, IZ, 1.05, .9, 8, .1, { k: .88 });
    escalera(b, IX, IZ, 0, .3, T, top, .62, .18, 26, '#ddd2b6', PIEDRA[2]);
    templo(b, IX, top, IZ - .02, .52, .26, .14, 0);
    for (let i = 0; i < 3; i++) person(b, IX + (i % 2 ? .06 : -.06), IZ + .5 - i * .12, i, (i + 1) * (top - T) / 4.5);
    busy.push({ x: IX, z: IZ, r: .65 }, { x: IX, z: IZ + .55, r: .2 });
    // el Palacio: plataforma, galerías con techo en talud y la torre de cuatro pisos
    const PX = .65, PZ = .15, PH = .16, PY = T + PH;
    b.shape('box', V(PX, T, PZ), V(1.0, PH, .85), C(PIEDRA[2])); b.shape('box', V(PX, PY - .01, PZ), V(1.02, .02, .87), C(PATINA));
    escalera(b, PX - .15, PZ, 0, .35, T, PY, .58, .4, 5, '#ddd2b6', PIEDRA[1]);
    templo(b, PX, PY, PZ + .32, .9, .14, .12, 0); templo(b, PX, PY, PZ - .32, .9, .14, .12, Math.PI); templo(b, PX - .38, PY, PZ, .5, .14, .12, -Math.PI / 2);
    const TX = PX + .2, TZ = PZ - .02;
    for (let k = 0; k < 4; k++) { const y = PY + k * .12, w = .22 - k * .025; b.shape('box', V(TX, y, TZ), V(w, .1, w), C(PIEDRA[k % 4])); b.shape('box', V(TX, y + .1, TZ), V(w + .02, .02, w + .02), C(PATINA)); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(TX + u * (w / 2 + .002), y + .03, TZ + v * (w / 2 + .002)), V(v ? .04 : .004, .05, u ? .04 : .004), C(OSCURO)); }
    b.shape('frustum4', V(TX, PY + .48, TZ), V(.16, .06, .16), C(PIEDRA[3]));
    busy.push({ x: PX, z: PZ, r: .62 }, { x: PX - .15, z: PZ + .55, r: .2 });
    // el templo de la Cruz, atrás a la derecha, con su crestería alta
    const CX = 1.25, CZ = -1.0; const ct = cuerpos(b, CX, CZ, .55, .5, 4, .1, { k: .82 }); templo(b, CX, ct, CZ, .26, .18, .1, 0, .2); escalera(b, CX, CZ, 0, .14, T, ct, .35, .1, 10, '#ddd2b6', PIEDRA[2]); busy.push({ x: CX, z: CZ, r: .38 });
    // la plaza con los visitantes, unos árboles sueltos y la selva con monos
    gente(b, r, 18, () => { const x = -1.3 + r() * 2.6, z = .1 + r() * 1.5; return hits(busy, x, z, .02) || !dentro(x, z) ? null : [x, z]; });
    for (const [x, z] of [[-.2, 1.2], [-1.4, .65], [.35, -1.05]]) if (!hits(busy, x, z, .05)) { ceiba(b, x, T, z, .85, r); busy.push({ x, z, r: .15 }); }
    const copas = []; orilla(b, r, busy, (x, z) => !dentro(x, z), { keep: .75 });
    grove(b, r, busy, { step: .6, keep: .5, m: .3, test: (x, z) => !dentro(x, z), plant: (x, z) => copas.push([x, z]) });
    for (const [x, z] of copas.slice(0, 4)) monkey(b, x, T + .28, z, r);
    g.add(mesh(b));
    return g;
  }

  // ===================== Cascadas de Agua Azul =====================
  // Las terrazas turquesa mandan (rehecha 4 dic, «pobre»): el río llega del norte con sus rápidos y baja en muchos
  // escalones de bordos de caliza clara por donde se derrama en cortinas blancas, con islitas de selva en medio
  // del agua y piedras en los bordos, de turquesa a azul, hasta las pozas de abajo llenas de gente nadando; los
  // puentes de madera que lo cruzan; el sendero con los puestos de colores con sus tejidos colgados y la fruta, la
  // palapa del restaurante con sus mesas y el salvavidas en su silla; la selva suelta con alguna ceiba.
  function aguaazul7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10220);
    const cx = z => Math.sin(z * .9) * .25, rio = (x, z) => z < .3 + Math.sin(x * 2) * .1 && Math.abs(x - cx(z)) < .6 + Math.max(0, z + 1.5) * .12;
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA_N, (x, z) => rio(x, z) || Math.hypot(x, (z - .85) * 1.3) < .8 ? 'water' : x > .75 && z > -.3 ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA_N(k)), 10220, W.piso);
    const busy = [], CAL = ['#ece6d2', '#e2dac4', '#f2ecda'];
    // los escalones: bordos curvos de caliza, agua turquesa encima, cortinas al frente y piedras en el bordo
    const N = 7, ESC = [];
    for (let i = 0; i < N; i++) {
      const z = -2.0 + i * .38, x = cx(z), w = .66 + i * .06, h = (N - i) * .045;
      b.shape('cyl12', V(x, YW - .01, z), V(w, h + T - YW + .01, .22), C(CAL[i % 3]));
      b.shape('cyl12', V(x, T + h - .004, z - .03), V(w - .05, .012, .17), C(TURQ[i % 3]));
      for (let k = 0; k < 10; k++) { const a = Math.PI * (.12 + .76 * k / 9), px = x + Math.cos(a) * (w - .03), pz = z + Math.sin(a) * .2; if (!inF(px, pz, .05)) continue; b.shape('box', V(px, YW, pz + .01), V(.075, T + h - YW, .014), C(k % 2 ? '#f6fbfa' : '#dff2ee'), { rot: E(0, -a + Math.PI / 2, 0) }); if (k % 3 === 0) b.shape('ico0', V(px, T + h, pz - .01), V(.035, .025, .03), C(CAL[(k + i) % 3]), { rot: E(r(), r(), 0) }); }
      foam(b, x, YW + .004, z + .24, .2, 0);
      ESC.push([x, z, h, w]); busy.push({ x, z, r: w * .75 });
    }
    // rápidos de llegada, del norte
    for (let k = 0; k < 6; k++) foam(b, cx(-2.4) + (r() - .5) * .5, T + N * .045 + .01, -2.35 + r() * .2, .1, r() * 3);
    // islitas de selva en medio de los escalones
    for (const [i, dx] of [[1, .42], [3, -.5], [4, .52]]) { const [x, z, h] = ESC[i]; const px = x + dx, pz = z - .05; b.shape('cyl12', V(px, T + h - .02, pz), V(.12, .04, .1), C('#a89a7c')); tree(b, px, T + h + .02, pz, 1.5, r, VERDES[i % 4]); }
    // los dos puentes de madera
    for (const i of [2, 5]) { const [x, z, h, w] = ESC[i]; const zz = z - .12, y = T + h + .06; b.shape('box', V(x, y, zz), V(w * 2 + .1, .016, .1), C('#a88158')); for (const e of [-1, 1]) b.shape('box', V(x, y + .04, zz + e * .05), V(w * 2 + .1, .006, .006), C('#6e5238')); for (let k = 0; k < 4; k++) person(b, x - w * .7 + k * w * .45, zz, k + i, y - T + .016); }
    // las pozas de abajo, llenas de gente
    b.shape('cyl12', V(0, YW - .004, .85), V(.8, .01, .6), C('#4ab8c8')); b.shape('cyl12', V(-.05, YW, .8), V(.52, .01, .4), C('#6fd0d4'));
    for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * .55; person(b, Math.cos(a) * d, .85 + Math.sin(a) * d * .7, i, YW - T - .035); }
    for (let k = 0; k < 3; k++) b.shape('cyl12', V(-.3 + k * .3, YW + .004, .9 + (k % 2) * .15), V(.03, .01, .03), C('#f07a1a'));
    { const x = -.85, z = .65; for (const e of [-1, 1]) b.shape('box', V(x + e * .03, T, z), V(.008, .2, .008), C('#e8e0d0')); b.shape('box', V(x, T + .2, z), V(.08, .012, .06), C('#e8433a')); person(b, x, z, 1, .2); }
    busy.push({ x: 0, z: .85, r: .75 });
    // el sendero del este con los puestos de tejidos y fruta, y la palapa del restaurante
    const S = [[1.05, -1.7], [1.1, -.9], [1.0, -.1], [.95, .6]];
    for (let i = 0; i < S.length - 1; i++) { strip(b, ...S[i], ...S[i + 1], .15, '#c8b898', T + .003); busyLine(busy, ...S[i], ...S[i + 1], .1); }
    const TEJ = ['#c8352e', '#2f6fb5', '#e8b020', '#3a9a5a', '#e84a8a', '#7a3aa8'];
    for (let k = 0; k < 5; k++) { const x = 1.32, z = -1.5 + k * .38; if (!inF(x, z, .15)) continue; stall(b, x, z, -Math.PI / 2, COLOR[k]); for (let m = 0; m < 3; m++) b.shape('box', V(x + .04, T + .05, z - .05 + m * .05), V(.004, .07, .04), C(TEJ[(k + m) % 6])); if (k % 2) for (let m = 0; m < 4; m++) b.shape('oct1', V(x - .02, T + .06, z - .03 + m * .02), V(.014, .014, .014), C(['#f2c230', '#6aa852', '#e8433a'][m % 3])); person(b, x + .1, z, k); busy.push({ x, z, r: .12 }); }
    const RX = 1.35, RZ = .75; for (const [dx, dz] of [[-.2, -.15], [.2, -.15], [-.2, .15], [.2, .15]]) b.shape('cyl6', V(RX + dx, T, RZ + dz), V(.01, .22, .01), C('#7a5a3a')); b.shape('cone4', V(RX, T + .22, RZ), V(.62, .14, .48), C('#c8a458'));
    for (let k = 0; k < 2; k++) { b.shape('box', V(RX - .08 + k * .17, T, RZ), V(.12, .05, .1), C('#fbf6ec')); for (const e of [-1, 1]) person(b, RX - .08 + k * .17, RZ + e * .08, k + e + 3, .01); }
    busy.push({ x: RX, z: RZ, r: .3 });
    gente(b, r, 14, () => { const k = Math.floor(r() * 3), f = r(), x = S[k][0] + (S[k + 1][0] - S[k][0]) * f + (r() - .5) * .1, z = S[k][1] + (S[k + 1][1] - S[k][1]) * f; return inF(x, z, .15) ? [x, z] : null; });
    for (const [x, z] of [[-1.35, -.3], [-1.2, .9]]) if (at(x, z) !== 'water' && !hits(busy, x, z, .05)) { ceiba(b, x, T, z, 1.0, r); busy.push({ x, z, r: .18 }); }
    orilla(b, r, busy, (x, z) => at(x, z) !== 'water', { at, keep: .75 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Misol-Ha =====================
  // La cascada manda (rehecha 4 dic, «pobre»; el río de arriba ya corre sobre la loma y baja con ella): una sola
  // caída alta desde la orilla de la pared de roca en semicírculo, con lianas colgando, hasta su poza redonda verde
  // con piedras alrededor y gente nadando con chaleco; la brisa; detrás de la cortina la cueva y el sendero con la
  // gente; arriba el río que llega del norte en escalones por la selva; abajo la escalera de madera, el puentecito
  // sobre el arroyo que sale de la poza, las cabañas de palapa y el restaurante.
  function misolha7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10230);
    const PX = 0, PZ = -.35, PR = .55;
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA_N, (x, z) => Math.hypot(x - PX, z - PZ) < .65 ? 'water' : z > .4 && Math.abs(x) < 1.2 ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA_N(k)), 10230, W.piso);
    const busy = [];
    // la pared en semicírculo: alta en medio, bajando a los lados y hacia atrás (la loma)
    const R0 = .95, HH = .95, hw = a => HH * Math.max(0, 1 - Math.abs(a - 1.5 * Math.PI) / 2.2);
    for (let a = Math.PI + .25; a < 2 * Math.PI - .2; a += .11) for (let k = 0; k < 6; k++) {
      const rr = R0 + k * .2, x = PX + Math.cos(a) * rr, z = PZ + Math.sin(a) * rr, h = hw(a) * (1 - k * .17); if (!inF(x, z, .03) || h < .05) continue;
      for (let j = 0; j < 3; j++) b.shape('box', V(x, T - .02 + j * h / 3, z), V(.2, h / 3 + .02, .2), C(ROCA[(j + k + Math.floor(a * 9)) & 3]), { rot: E(0, -a, 0) });
      if (k === 0 && r() < .5) { b.shape('box', V(x, T + h * (.3 + r() * .5), z), V(.04, .06, .1), C(VERDES[Math.floor(r() * 4)]), { rot: E(0, -a, 0) }); bar(b, V(x - Math.cos(a) * .1, T + h, z - Math.sin(a) * .1), V(x - Math.cos(a) * .11, T + h * (.3 + r() * .4), z - Math.sin(a) * .11), .003, '#4f7a3a'); }
    }
    const hy = (x, z) => { if (z > PZ) return 0; const d = Math.hypot(x - PX, z - PZ); if (d < R0 - .1) return 0; const a = Math.atan2(z - PZ, x - PX) + 2 * Math.PI, k = Math.floor((d - R0 + .1) / .2); return Math.max(0, hw(a) * (1 - k * .17)); };
    // el río de arriba: llega del norte sobre la loma, en escalones con su espuma, hasta la orilla de la caída
    const FZ = PZ - R0 + .08;
    for (let z = FZ - .1; z > -2.6; z -= .2) { const y = T + hy(PX, z - .1); if (!inF(PX, z - .1, .02)) continue; b.shape('box', V(PX, y - .004, z - .1), V(.24, .012, .21), C('#6fa890')); if (hy(PX, z) - hy(PX, z - .2) > .05) foam(b, PX, y + .01, z - .02, .1, 0); }
    // la cascada, la cueva de atrás y la brisa
    b.shape('box', V(PX, T, FZ - .02), V(.4, .2, .01), C('#2a2420'));
    cortina(b, r, PX, FZ, .22, YW, T + HH, 0);
    for (let k = 0; k < 8; k++) b.shape('oct1', V(PX + (r() - .5) * .6, YW + .06 + r() * .14, FZ + .15 + r() * .25), V(.1, .05, .08), C('#f4f8f8'), { sway: .3 });
    // la poza con sus piedras y la gente nadando con chaleco
    b.shape('cyl12', V(PX, YW - .006, PZ), V(PR + .08, .012, PR + .06), C('#4f9a8a')); b.shape('cyl12', V(PX, YW, PZ), V(PR, .01, PR * .9), C('#6ab8a4'));
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; if (Math.sin(a) < -.6) continue; b.shape('ico0', V(PX + Math.cos(a) * (PR + .06), YW + .01, PZ + Math.sin(a) * (PR + .05) * .92), V(.06, .04, .05), C(ROCA[k & 3]), { rot: E(r(), r(), 0) }); }
    for (let k = 0; k < 6; k++) { const a = .3 + k * .45, d = .3; const x = PX + Math.cos(a) * d, z = PZ + Math.sin(a) * d * .9; person(b, x, z, k, YW - T - .035); b.shape('box', V(x, YW + .012, z), V(.03, .02, .025), C('#f07a1a')); }
    busy.push({ x: PX, z: PZ, r: PR + .12 });
    // el sendero por detrás de la cortina con la gente
    for (let a = Math.PI + .5; a < 2 * Math.PI - .5; a += .14) { const x = PX + Math.cos(a) * (R0 - .14), z = PZ + Math.sin(a) * (R0 - .14); b.shape('box', V(x, T, z), V(.12, .012, .1), C('#c8b898'), { rot: E(0, -a, 0) }); }
    for (let k = 0; k < 7; k++) { const a = Math.PI + .6 + k * .3, x = PX + Math.cos(a) * (R0 - .14), z = PZ + Math.sin(a) * (R0 - .14); person(b, x, z, k, .01); }
    // la escalera de madera que baja, el arroyo con su puentecito, las cabañas y el restaurante
    for (let k = 0; k < 6; k++) b.shape('box', V(-.75 + k * .03, T + .01, .1 + k * .1), V(.18, .015, .08), C('#a88158'));
    for (let k = 0; k < 3; k++) person(b, -.7 + k * .05, .2 + k * .15, k + 3, .02);
    const AR = [[PX + .35, PZ + .45], [.55, .55], [.6, 1.0], [.5, 1.45]];
    for (let i = 0; i < AR.length - 1; i++) strip(b, ...AR[i], ...AR[i + 1], .14, '#6ab8a4', T + .003);
    b.shape('box', V(.56, T + .03, .78), V(.3, .015, .1), C('#a88158'), { rot: E(0, .2, 0) }); for (let k = 0; k < 2; k++) person(b, .48 + k * .14, .78, k, .045);
    for (const [x, z] of [[-.95, 1.0], [-.55, 1.45], [1.15, 1.25]]) { b.shape('box', V(x, T, z), V(.24, .14, .2), C('#c8a070')); b.shape('cone4', V(x, T + .14, z), V(.36, .14, .3), C('#c8a458')); b.shape('box', V(x, T, z + .101), V(.05, .1, .006), C('#5a3a2a')); busy.push({ x, z, r: .2 }); }
    const RX = .05, RZ = 1.15; for (const [dx, dz] of [[-.22, -.15], [.22, -.15], [-.22, .15], [.22, .15]]) b.shape('cyl6', V(RX + dx, T, RZ + dz), V(.01, .22, .01), C('#7a5a3a')); b.shape('cone4', V(RX, T + .22, RZ), V(.66, .14, .5), C('#c8a458'));
    for (let k = 0; k < 2; k++) { b.shape('box', V(RX - .1 + k * .2, T, RZ), V(.12, .05, .1), C('#fbf6ec')); for (const e of [-1, 1]) person(b, RX - .1 + k * .2, RZ + e * .08, k + e + 3, .01); }
    busy.push({ x: RX, z: RZ, r: .32 });
    gente(b, r, 10, () => { const x = -1.1 + r() * 2.2, z = .45 + r() * 1.1; return hits(busy, x, z, .02) || at(x, z) !== 'grass' ? null : [x, z]; });
    // la selva arriba de la pared, con ceibas, y alrededor, suelta
    for (const [x, z] of [[-.7, -1.55], [.75, -1.6]]) if (inF(x, z, .2)) { ceiba(b, x, T + hy(x, z), z, 1.0, r); busy.push({ x, z, r: .18 }); }
    orilla(b, r, busy, (x, z) => at(x, z) !== 'water' && !(z > .35 && Math.abs(x) < 1.15) && Math.hypot(x - PX, z - PZ) > R0 - .1 && Math.abs(x - PX) > .2, { at, keep: .8, y: (x, z) => T + hy(x, z) });
    g.add(mesh(b));
    return g;
  }

  // ===================== Lagos de Montebello =====================
  // Los lagos mandan (rehecha 4 dic, «pobre»): las lagunas de azules distintos (turquesa, azul marino, verde y
  // morado), de orillas irregulares y más hondas en medio, con tule en las orillas y una islita de pinos; el
  // embarcadero con las lanchas de remos de colores y el lanchero, las balsas de troncos y los kayaks; la torre del
  // mirador de madera, las cabañas con su humo, los caballos de alquiler con sus jinetes, las familias de día de
  // campo; el bosque de pinos y encinos en manchones, con claros.
  function montebello7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10240);
    const LAGOS = [
      { col: '#3fc0c8', hondo: '#2a98b0', p: [[-.7, -.5, .6, .42], [-.25, -.75, .45, .32], [-1.05, -.15, .35, .3]] },
      { col: '#2f5fa8', hondo: '#24478a', p: [[.95, .1, .48, .4], [1.25, -.25, .3, .28]] },
      { col: '#4f9a6a', hondo: '#3a7a52', p: [[-.25, 1.2, .5, .34], [.2, 1.35, .3, .25]] },
      { col: '#5a6ab8', hondo: '#46549a', p: [[1.0, -1.35, .38, .28]] },
    ];
    const enLago = (x, z, m = 0) => LAGOS.some(L => L.p.some(([lx, lz, rx, rz]) => Math.hypot((x - lx) / (rx + m), (z - lz) / (rz + m)) < 1));
    const W = cunas(FLOWER7, lado(FLOWER7, BOSQUE, (x, z) => enLago(x, z, .25) ? 'grass' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => BOSQUE(k)), 10240, W.piso);
    const busy = [];
    // las lagunas: orilla clara, el agua de su color, lo hondo más oscuro y un brillo
    for (const L of LAGOS) {
      for (const [x, z, rx, rz] of L.p) b.shape('cyl12', V(x, T - .004, z), V(rx + .06, .012, rz + .05), C('#d8d0b0'));
      for (const [x, z, rx, rz] of L.p) b.shape('cyl12', V(x, T, z), V(rx, .012, rz), C(L.col));
      for (const [x, z, rx, rz] of L.p) b.shape('cyl12', V(x, T + .001, z), V(rx * .55, .012, rz * .5), C(L.hondo));
      const [x, z, rx, rz] = L.p[0]; b.shape('cyl12', V(x - rx * .3, T + .002, z - rz * .4), V(rx * .3, .012, rz * .15), C(C(L.col).lerp(C('#ffffff'), .3).getStyle()));
      for (const [px, pz, rx2, rz2] of L.p) busy.push({ x: px, z: pz, r: Math.max(rx2, rz2) + .04 });
    }
    // tule en las orillas
    for (let i = 0; i < 40; i++) { const L = LAGOS[i % 4], [x, z, rx, rz] = L.p[Math.floor(r() * L.p.length)], a = r() * 6.283, px = x + Math.cos(a) * (rx - .02), pz = z + Math.sin(a) * (rz - .02); if (enLago(px, pz, -.06) || r() > .6) continue; for (let k = 0; k < 3; k++) b.shape('box', V(px + (k - 1) * .012, T, pz), V(.006, .06 + k * .01, .006), C('#6a8a4a')); }
    // la islita de pinos en la laguna grande
    b.shape('cyl12', V(-.55, T, -.55), V(.14, .025, .11), C('#8a9a5a')); for (let k = 0; k < 3; k++) pino(b, r, -.58 + k * .05, -.57 + (k % 2) * .05, .9, T + .025);
    // el embarcadero con las lanchas de remos y el lanchero
    const DX = .55, DZ = .3; b.shape('box', V(DX + .05, T + .02, DZ - .05), V(.32, .015, .1), C('#a88158'), { rot: E(0, .5, 0) });
    for (let k = 0; k < 4; k++) { const x = .72 + k * .09, z = .05 - k * .06; b.shape('box', V(x, T + .006, z), V(.05, .025, .15), C(COLOR[k]), { rot: E(0, .5, 0) }); b.shape('box', V(x, T + .02, z), V(.04, .008, .12), C('#f6efe0'), { rot: E(0, .5, 0) }); }
    person(b, DX, DZ, 3, .035); for (const [x, z, a] of [[1.0, .35, 1.8], [1.15, -.05, .4]]) { b.shape('box', V(x, T + .006, z), V(.05, .025, .15), C(COLOR[4]), { rot: E(0, a, 0) }); person(b, x, z, 2, .01); bar(b, V(x - .06, T + .03, z), V(x + .06, T + .03, z), .003, '#6a4a30'); }
    busy.push({ x: DX, z: DZ, r: .15 });
    // las balsas de troncos y los kayaks
    const balsa = (x, z, a, n) => { for (let k = 0; k < 5; k++) b.shape('cyl6', V(x + Math.cos(a) * (k - 2) * .032, T + .012, z - Math.sin(a) * (k - 2) * .032), V(.015, .22, .015), C(['#8a6a48', '#7a5a3a'][k % 2]), { rot: E2(Math.PI / 2, a, 0) }); for (let k = 0; k < n; k++) person(b, x + Math.sin(a) * (.05 + k * .05), z + Math.cos(a) * (.05 + k * .05), k, .03); bar(b, V(x - Math.sin(a) * .02, T + .1, z - Math.cos(a) * .02), V(x - Math.sin(a) * .11, T - .02, z - Math.cos(a) * .11), .003, '#6a4a30'); };
    balsa(-.95, -.3, .6, 3); balsa(-.25, -.85, 2.2, 2); balsa(-.3, 1.1, .3, 2);
    for (const [x, z, a, c] of [[.25, 1.4, 1.4, '#f2c230'], [1.05, -1.4, .3, '#e8433a']]) { b.shape('box', V(x, T + .006, z), V(.035, .02, .16), C(c), { rot: E(0, a, 0) }); person(b, x, z, 4, .005); }
    // la torre del mirador de madera en la loma
    const TX = -1.35, TZ = .7, TH = .55;
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(b, V(TX + u * .1, T, TZ + v * .1), V(TX + u * .07, T + TH, TZ + v * .07), .012, '#7a5a3a');
    for (let k = 1; k < 4; k++) b.shape('box', V(TX, T + k * TH / 4, TZ), V(.18, .008, .18), C('#a07a50'));
    b.shape('box', V(TX, T + TH, TZ), V(.24, .02, .24), C('#a07a50')); b.shape('cone4', V(TX, T + TH + .12, TZ), V(.3, .1, .3), C('#8a6040'));
    for (let k = 0; k < 3; k++) person(b, TX - .06 + k * .06, TZ, k, TH + .02); busy.push({ x: TX, z: TZ, r: .18 });
    // las cabañas con su chimenea humeando
    for (const [x, z, a] of [[1.3, .85, -.6], [1.55, .45, -.9], [.6, -1.0, .3]]) { if (!inF(x, z, .2)) continue; b.shape('box', V(x, T, z), V(.22, .13, .17), C('#a8784a'), { rot: E(0, a, 0) }); b.gable(x, T + .13, z, .26, .21, .1, C('#6a4a30'), a); b.shape('box', V(x + .06, T + .15, z), V(.03, .1, .03), C('#8a8a8a')); humo(b, r, x + .06, T + .27, z, 3); busy.push({ x, z, r: .16 }); }
    // los caballos de alquiler con sus jinetes y las familias de día de campo
    const caballo = (x, z, a, jinete) => { const s = Math.sin(a), c = Math.cos(a), col = '#8a5a3a'; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(x + c * u * .015 + s * v * .035, T, z - s * u * .015 + c * v * .035), V(.008, .05, .008), C('#5a3a2a')); b.shape('box', V(x, T + .05, z), V(.035, .035, .1), C(col), { rot: E(0, a, 0) }); bar(b, V(x + s * .045, T + .07, z + c * .045), V(x + s * .07, T + .1, z + c * .07), .012, col); b.shape('box', V(x + s * .08, T + .095, z + c * .08), V(.02, .025, .04), C(col), { rot: E(0, a, 0) }); if (jinete) person(b, x, z, jinete, .065); };
    caballo(.3, .7, 1.0, 1); caballo(.45, .85, 1.2, 3); caballo(-1.1, 1.25, 2.4, 0);
    for (const [x, z] of [[-.55, .6], [1.45, -.65]]) { if (!inF(x, z, .15)) continue; b.shape('box', V(x, T, z), V(.16, .004, .12), C('#c8352e')); for (let k = 0; k < 3; k++) person(b, x + (k - 1) * .06, z + (k % 2 ? .07 : -.07), k, -.02); busy.push({ x, z, r: .12 }); }
    // el bosque en manchones: pinos y encinos, con claros junto a las lagunas
    for (const [x, z] of [[.2, .35], [-1.3, .2], [.25, -1.05]]) if (!hits(busy, x, z, .08)) { pino(b, r, x, z, 1.5); busy.push({ x, z, r: .14 }); }
    gente(b, r, 10, () => { const x = -1.5 + r() * 3, z = -1.5 + r() * 3; return hits(busy, x, z, .02) || !enLago(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => !enLago(x, z, .12), { at: () => 'forest', keep: .8, step: .25 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Catedral de San Cristóbal =====================
  // La fachada manda (rehecha 4 dic, «pobre»): la catedral amarilla, ancha y alta, con su fachada de tres cuerpos
  // de columnas blancas pareadas, nichos con sus santos, flores rojas en relieve y el remate con pináculos; la nave
  // con contrafuertes y techo de teja, el campanario aparte y, a su lado, el templo de San Nicolás, rojo; enfrente el
  // atrio con su barda y su cruz, y el Parque Central: el kiosko de dos pisos con el café abajo, jardineras con
  // laureles, bancas, faroles, el globero, el bolero y las vendedoras tsotsiles con sus tejidos; a un lado el Palacio
  // Municipal blanco de arcos y al otro los portales con mesas y sombrillas.
  function catedral7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10250);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10250, W.piso);
    const busy = [], AM = '#e8b440', AM2 = '#dca434', BL = '#f8f4ea', RJ = '#b8322a';
    // la nave con contrafuertes y techo de teja
    const NX = -.3, NZ = -1.15;
    b.shape('box', V(NX, T, NZ), V(.72, .44, 1.0), C(AM)); b.gable(NX, T + .44, NZ, .78, 1.04, .22, C('#c0553a'));
    for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) { b.shape('box', V(NX + sd * .38, T, NZ - .38 + k * .24), V(.06, .36, .07), C(AM2)); b.shape('box', V(NX + sd * .362, T + .22, NZ - .26 + k * .24), V(.006, .13, .05), C(BL)); }
    // la fachada: tres cuerpos de columnas pareadas, nichos con santos y flores rojas
    const FZ = NZ + .52, FW = 1.1, CH = [.26, .22, .2];
    b.shape('box', V(NX, T, FZ), V(FW, .7, .12), C(AM));
    let y = T;
    for (let j = 0; j < 3; j++) {
      const h = CH[j]; b.shape('box', V(NX, y + h - .02, FZ + .062), V(FW + .02, .03, .02), C(BL));
      for (let k = 0; k < 4; k++) { const x = NX - FW * .4 + k * FW * .267; for (const e of [-1, 1]) b.shape('cyl6', V(x + e * .022, y + .01, FZ + .07), V(.014, h - .04, .014), C(BL)); }
      for (let k = 0; k < 3; k++) { const x = NX - FW * .267 + k * FW * .267; if (j === 0 && k === 1) continue; b.shape('box', V(x, y + .04, FZ + .062), V(.08, h * .6, .008), C('#7a4a28')); b.shape('cyl6', V(x, y + .05, FZ + .07), V(.016, h * .38, .016), C(BL)); b.shape('oct1', V(x, y + .05 + h * .42, FZ + .07), V(.016, .016, .016), C(BL)); for (const e of [-1, 1]) for (let m = 0; m < 2; m++) b.shape('oct1', V(x + e * .085, y + .06 + m * h * .4, FZ + .07), V(.02, .02, .008), C(m ? BL : RJ)); }
      y += h;
    }
    b.shape('box', V(NX, T, FZ + .066), V(.18, .2, .008), C('#5a3a2a')); b.shape('cyl12', V(NX, T + .2, FZ + .066), V(.09, .008, .09), C('#5a3a2a'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(NX, y, FZ), V(.56, .16, .1), C(AM)); b.shape('box', V(NX, y + .16, FZ), V(.6, .025, .12), C(BL)); b.shape('box', V(NX, y + .185, FZ), V(.2, .12, .08), C(AM)); b.shape('oct1', V(NX, y + .07, FZ + .055), V(.04, .04, .01), C(BL));
    for (const e of [-1, 1]) { b.shape('cone8', V(NX + e * FW * .47, y - .02, FZ), V(.03, .14, .03), C(BL)); b.shape('cone8', V(NX + e * .28, y + .17, FZ), V(.025, .1, .025), C(BL)); }
    b.shape('box', V(NX, y + .3, FZ), V(.012, .09, .012), C('#3a3a3a')); b.shape('box', V(NX, y + .35, FZ), V(.05, .012, .012), C('#3a3a3a'));
    // el campanario aparte, a la izquierda
    const TX = NX - .75, TZ = NZ + .2;
    for (let k = 0; k < 3; k++) { const yy = T + k * .27, w = .28 - k * .04; b.shape('box', V(TX, yy, TZ), V(w, .27, w), C(k % 2 ? AM2 : AM)); b.shape('box', V(TX, yy + .27, TZ), V(w + .03, .02, w + .03), C(BL)); if (k) for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(TX + u * (w / 2 + .002), yy + .06, TZ + v * (w / 2 + .002)), V(v ? .08 : .004, .14, u ? .08 : .004), C(OSCURO)); }
    b.shape('cone4', V(TX, T + .83, TZ), V(.17, .15, .17), C('#c0553a'));
    // el templo de San Nicolás, rojo, a la derecha
    const SX = NX + .9, SZ = NZ + .05;
    b.shape('box', V(SX, T, SZ), V(.42, .3, .7), C('#b84a32')); b.gable(SX, T + .3, SZ, .46, .72, .14, C('#c0553a'));
    b.shape('box', V(SX, T, SZ + .36), V(.46, .4, .05), C('#c05a3a')); b.shape('box', V(SX, T + .4, SZ + .36), V(.18, .14, .05), C('#c05a3a')); b.shape('box', V(SX, T + .43, SZ + .388), V(.06, .07, .006), C(OSCURO));
    b.shape('box', V(SX, T, SZ + .388), V(.1, .16, .006), C('#5a3a2a')); for (const e of [-1, 1]) b.shape('box', V(SX + e * .16, T, SZ + .39), V(.03, .38, .01), C(BL));
    busy.push({ x: NX, z: NZ, r: .7 }, { x: TX, z: TZ, r: .22 }, { x: SX, z: SZ, r: .45 });
    // el atrio con su barda, la cruz y la escalinata
    const AZ = FZ + .35;
    b.shape('box', V(NX + .2, T, AZ), V(2.0, .03, .5), C('#e2d8c4'));
    for (const e of [-1, 1]) seg(b, NX + .2 + e * .55, AZ + .25, NX + .2 + e * 1.0, AZ + .25, .05, .1, BL);
    b.shape('box', V(NX, T + .03, AZ + .05), V(.1, .05, .1), C(BL)); b.shape('box', V(NX, T + .08, AZ + .05), V(.025, .22, .025), C('#3a3a3a')); b.shape('box', V(NX, T + .25, AZ + .05), V(.1, .02, .02), C('#3a3a3a'));
    busy.push({ x: NX + .2, z: AZ, r: .35 });
    // el Parque Central
    const PZ = .95;
    b.shape('box', V(0, T - .002, PZ), V(1.9, .012, 1.25), C('#ddd3c0'));
    b.shape('box', V(0, T, PZ), V(.42, .13, .42), C(AM)); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(u * .211, T, PZ + v * .211), V(v ? .14 : .004, .1, u ? .14 : .004), C(OSCURO));
    kiosko(b, 0, PZ, 1.15, '#2f6a5a'); busy.push({ x: 0, z: PZ, r: .4 });
    for (const [x, z] of [[-.62, PZ - .36], [.62, PZ - .36], [-.62, PZ + .36], [.62, PZ + .36]]) { bed(b, x, z, .34, .22); laurel(b, x, z, 1.15, r); busy.push({ x, z, r: .22 }); }
    for (const [x, z, a] of [[-.3, PZ - .52, 0], [.3, PZ - .52, 0], [-.3, PZ + .52, 0], [.3, PZ + .52, 0], [-.88, PZ, 1.57], [.88, PZ, 1.57]]) { banca(b, x, z, a); person(b, x, z, Math.floor(r() * 6), .02); }
    for (const [x, z] of [[-.95, PZ - .55], [.95, PZ - .55], [-.95, PZ + .55], [.95, PZ + .55]]) { b.shape('cyl6', V(x, T, z), V(.007, .2, .007), C('#2a2e36')); for (const e of [-1, 1]) b.shape('oct1', V(x + e * .03, T + .2, z), V(.014, .016, .014), C('#fff1b8')); }
    globero(b, r, .3, PZ + .7);
    { const x = -.35, z = PZ + .72; b.shape('box', V(x, T, z), V(.07, .1, .06), C('#8a5a3a')); person(b, x, z, 1, .06); person(b, x, z + .07, 3); }
    // las vendedoras con sus tejidos tendidos en el atrio
    const TEJ = ['#c8352e', '#2f6fb5', '#e8b020', '#3a9a5a', '#e84a8a', '#7a3aa8'];
    for (let k = 0; k < 5; k++) { const x = -.95 + k * .42, z = AZ + .42; if (hits(busy, x, z)) continue; b.shape('box', V(x, T, z), V(.24, .006, .15), C(TEJ[k])); for (let j = 0; j < 4; j++) b.shape('box', V(x - .09 + j * .06, T + .006, z), V(.04, .004, .13), C(TEJ[(k + j + 2) % 6])); person(b, x, z - .11, 2); b.shape('cone8', V(x, T, z - .11), V(.022, .03, .022), C('#1f1f22')); busy.push({ x, z, r: .13 }); }
    // el Palacio Municipal blanco de arcos, al oeste, y los portales con mesas, al este
    const MX = -1.5, MZ = .75;
    b.shape('box', V(MX - .08, T, MZ), V(.28, .42, 1.0), C(BL)); b.shape('box', V(MX - .08, T + .42, MZ), V(.3, .03, 1.02), C('#e2dccc'));
    arcos(b, MX + .07, MZ - .45, MX + .07, MZ + .45, 5, .2, BL, true); for (let k = 0; k < 5; k++) b.shape('box', V(MX + .062, T + .28, MZ - .36 + k * .18), V(.006, .08, .06), C('#5f7385'));
    b.shape('box', V(MX + .06, T + .45, MZ), V(.004, .1, .004), C('#3a3a3a')); b.shape('box', V(MX + .062, T + .5, MZ + .03), V(.004, .04, .06), C('#2f8a4a'));
    busy.push({ x: MX, z: MZ, r: .25 }, { x: MX, z: MZ + .35, r: .2 }, { x: MX, z: MZ - .35, r: .2 });
    const PX = 1.5, PZ2 = .7, CAS = ['#f2c230', '#e8846a', '#7fc4d4', '#f4b6c8', '#f2efe6'];
    for (let k = 0; k < 3; k++) { const z = PZ2 - .38 + k * .38, col = CAS[k + 1]; b.shape('box', V(PX + .1, T, z), V(.26, .3, .36), C(col)); b.gable(PX + .1, T + .3, z, .29, .38, .09, C('#c0553a'), Math.PI / 2); arcos(b, PX - .03, z - .16, PX - .03, z + .16, 3, .16, col, true); busy.push({ x: PX, z, r: .2 }); }
    for (let k = 0; k < 4; k++) { const x = PX - .3, z = PZ2 - .45 + k * .3; b.shape('cyl12', V(x, T, z), V(.05, .05, .05), C('#fbf6ec')); b.shape('box', V(x, T + .05, z), V(.004, .1, .004), C('#e8e0d0')); b.shape('cone8', V(x, T + .14, z), V(.1, .04, .1), C(TEJ[k])); for (const e of [-1, 1]) person(b, x + e * .07, z, k + e + 2); busy.push({ x, z, r: .1 }); }
    gente(b, r, 34, () => { const x = -1.25 + r() * 2.5, z = AZ + .3 + r() * 1.7; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    grove(b, r, busy, { step: .36, keep: .45, m: .12, test: (x, z) => z < -1.5 && r() < mancha(x, z) + .1, plant: (x, z) => { const a = Math.atan2(-x, -z); b.shape('box', V(x, T, z), V(.24, .16, .2), C(CAS[Math.floor(r() * 5)]), { rot: E(0, a, 0) }); b.gable(x, T + .16, z, .27, .23, .08, C('#c0553a'), a); busy.push({ x, z, r: .15 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Bonampak =====================
  // El templo de los murales manda: en la primera terraza de la acrópolis, el edificio de tres cuartos con sus
  // puertas abiertas, y por ellas se ven los murales de colores (el fondo azul con los guerreros rojos y ocres);
  // encima, la acrópolis sube en terrazas con sus templos de crestería; enfrente la Gran Plaza de pasto con la
  // estela enorme del gobernante; el río Lacanjá llega por el norte; la selva suelta alrededor.
  function bonampak7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10260);
    const claro = ondula(1.55, .22, 3, .3), dentro = (x, z) => Math.hypot(x, z - .1) < claro(x, z - .1);
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA_N, (x, z) => dentro(x, z) ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA_N(k)), 10260, W.piso);
    const busy = [];
    strip(b, 0, -2.55, .2, -2.0, .2, '#6fa890', T + .004);
    // la acrópolis: terrazas de piedra que suben al norte, con su escalinata
    const AX = 0, TER = [[-.35, 1.9, .16], [-.75, 1.5, .14], [-1.1, 1.0, .14]];
    let y = T;
    for (const [z, w, h] of TER) { b.shape('box', V(AX, y, z), V(w, h, .45), C(PIEDRA[2])); b.shape('box', V(AX, y + h - .01, z), V(w + .02, .02, .47), C(PATINA)); escalera(b, AX, z, 0, .5, y, y + h, .4, .22, 4, '#ddd2b6', PIEDRA[1]); y += h; }
    // el templo de los murales en la primera terraza: tres puertas y adentro los colores
    const MY = T + TER[0][2], MZ = TER[0][0] - .05;
    b.shape('box', V(AX, MY, MZ), V(.9, .2, .26), C(PIEDRA[0])); b.shape('box', V(AX, MY + .2, MZ), V(.94, .02, .3), C(PATINA)); b.shape('frustum4', V(AX, MY + .22, MZ), V(.92, .1, .28), C(PIEDRA[3]));
    for (let k = 0; k < 3; k++) { const x = AX - .3 + k * .3; b.shape('box', V(x, MY, MZ + .132), V(.12, .15, .006), C('#2a5a98')); b.shape('box', V(x - .03, MY + .02, MZ + .134), V(.025, .09, .004), C('#c8352e')); b.shape('box', V(x + .025, MY + .02, MZ + .134), V(.025, .08, .004), C('#d8a040')); b.shape('box', V(x, MY + .12, MZ + .134), V(.1, .015, .004), C('#e8d8b0')); }
    for (let k = 0; k < 5; k++) person(b, AX - .35 + k * .17, MZ + .25, k, TER[0][2]);
    // templos de crestería en las terrazas de arriba
    for (const [x, ti] of [[-.35, 1], [.35, 1], [0, 2]]) { const yy = T + TER.slice(0, ti + 1).reduce((s, t) => s + t[2], 0), z = TER[ti][0] - .05; b.shape('box', V(x, yy, z), V(.3, .14, .2), C(PIEDRA[1])); b.shape('box', V(x, yy, z + .102), V(.06, .09, .006), C(OSCURO)); b.shape('frustum4', V(x, yy + .14, z), V(.32, .06, .22), C(PIEDRA[3])); b.shape('box', V(x, yy + .2, z - .03), V(.18, .14, .03), C(PIEDRA[0])); for (let k = 0; k < 2; k++) b.shape('box', V(x - .04 + k * .08, yy + .24, z - .013), V(.03, .06, .004), C(OSCURO)); }
    busy.push({ x: AX, z: -.75, r: 1.0 });
    // la Gran Plaza con la estela enorme del gobernante
    const SX = .1, SZ = .7;
    b.shape('box', V(SX, T, SZ), V(.3, .04, .14), C(PIEDRA[2])); b.shape('box', V(SX, T + .04, SZ), V(.2, .6, .07), C(PIEDRA[1]));
    b.shape('box', V(SX, T + .12, SZ + .036), V(.12, .4, .006), C('#a89878')); b.shape('oct1', V(SX, T + .5, SZ + .04), V(.035, .04, .006), C('#a89878')); b.shape('cone4', V(SX, T + .55, SZ + .038), V(.1, .08, .006), C('#a89878'));
    busy.push({ x: SX, z: SZ, r: .2 });
    for (const [x, z] of [[-1.0, .55], [1.0, .45]]) { b.shape('frustum4', V(x, T, z), V(.4, .12, .32), C(PIEDRA[2])); b.shape('box', V(x, T + .12, z), V(.25, .1, .18), C(PIEDRA[1])); busy.push({ x, z, r: .26 }); }
    gente(b, r, 16, () => { const x = -1.3 + r() * 2.6, z = .15 + r() * 1.5; return hits(busy, x, z, .02) || !dentro(x, z) ? null : [x, z]; });
    for (const [x, z] of [[-.6, 1.3], [.75, 1.25]]) if (!hits(busy, x, z, .05)) { ceiba(b, x, T, z, .85, r); busy.push({ x, z, r: .15 }); }
    orilla(b, r, busy, (x, z) => !dentro(x, z), { keep: .75 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Yaxchilán =====================
  // El Edificio 33 manda: arriba de la loma, el templo largo con sus tres puertas y la crestería calada enorme,
  // al que se sube por la escalinata desde la Gran Plaza; la plaza larga junto al Usumacinta con sus edificios bajos;
  // en la orilla, el embarcadero donde llegan las lanchas largas de techo; la selva alta encima, suelta.
  function yaxchilan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10270);
    const OWN = SIDE('water', 'water', 'water', 'jungle', 'jungle', 'jungle');
    const orZ = x => .55 + Math.sin(x * 1.2) * .14;
    const W = cunas(FLOWER7, lado(FLOWER7, OWN, (x, z) => z > orZ(x) ? 'water' : z > -.25 ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => OWN(k)), 10270, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    rio(b, r, at, puntos(.26, r), .55, ['#7a9a6a', '#6a8a5c', '#86a474']);
    // la loma con el Edificio 33 arriba
    const hy = lomas(b, [[-.1, -1.2, 1.25, .75, .55, '#6f9a4c'], [-1.3, -.7, .6, .5, .25, '#6a9548'], [1.2, -.9, .7, .55, .3, '#6f9a4c']]);
    const EX = -.1, EZ = -1.35, EY = T + .55;
    b.shape('box', V(EX, EY - .06, EZ), V(.85, .08, .4), C(PIEDRA[2]));
    templo(b, EX, EY, EZ, .75, .26, .16, 0, .32);
    escalera(b, EX, EZ, 0, .36, T + .02, EY, 1.15, .2, 22, '#ddd2b6', PIEDRA[2]);
    for (let i = 0; i < 4; i++) person(b, EX + (i % 2 ? .07 : -.07), EZ + 1.0 - i * .2, i, (i + 1) * .11);
    busy.push({ x: EX, z: EZ, r: .5 }, { x: EX, z: EZ + .7, r: .25 });
    // la Gran Plaza junto al río con sus edificios bajos
    for (const [x, z, w, a] of [[-1.1, .1, .55, .15], [.95, .05, .6, -.15], [.3, .35, .4, 0]]) { b.shape('box', V(x, T, z), V(w, .1, .22), C(PIEDRA[2]), { rot: E(0, a, 0) }); templo(b, x, T + .1, z, w - .1, .16, .1, a + Math.PI, 0); busy.push({ x, z, r: w / 2 }); }
    gente(b, r, 16, () => { const x = -1.6 + r() * 3.2, z = -.2 + r() * .6; return hits(busy, x, z, .02) || at(x, z) !== 'grass' ? null : [x, z]; });
    // el embarcadero y las lanchas largas de techo
    const DX = -.45, DZ = orZ(-.45) + .05;
    b.shape('box', V(DX, T - .01, DZ + .12), V(.16, .015, .3), C('#a88158')); for (let k = 0; k < 3; k++) b.shape('box', V(DX, T - .02 - k * .02, DZ - .1 + k * .06), V(.3, .02, .06), C(PIEDRA[k % 4]));
    const lanchaLarga = (x, z, a, n) => { const s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x, YW - .01, z), V(.08, .035, .4), C('#2f6fb5'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .005, z), V(.065, .02, .37), C('#f6efe0'), { rot: E(0, a, 0) }); for (const sd of [-1, 1]) for (const v of [-.12, .12]) b.shape('box', V(x + c * sd * .03 + s * v, YW + .02, z - s * sd * .03 + c * v), V(.004, .08, .004), C('#5a5a5a')); b.shape('box', V(x, YW + .1, z), V(.08, .008, .3), C('#e8433a'), { rot: E(0, a, 0) }); for (let k = 0; k < n; k++) person(b, x + s * (-.12 + k * .06), z + c * (-.12 + k * .06), k, YW - T); };
    lanchaLarga(DX - .3, DZ + .35, 1.4, 5); lanchaLarga(.6, 1.3, 1.6, 4); lanchaLarga(1.3, .95, 1.3, 2);
    busy.push({ x: DX, z: DZ, r: .2 });
    // la selva alta sobre la loma, suelta; árboles grandes en la orilla del río
    for (const [x, z] of [[1.6, .5], [-1.6, .55]]) if (at(x, z) !== 'water') { ceiba(b, x, T, z, 1.1, r); busy.push({ x, z, r: .18 }); }
    orilla(b, r, busy, (x, z) => at(x, z) === 'jungle', { keep: .75, y: (x, z) => T + hy(x, z) * .96 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Toniná =====================
  // La acrópolis manda: siete terrazas anchas de piedra que suben por el cerro una encima de otra, cada una con sus
  // escalinatas y sus cuartos, hasta los dos templos altos de la cima; abajo, la cancha del juego de pelota hundida
  // entre sus taludes; el llano de pasto con algún encino y los pinos sueltos donde empieza el bosque.
  function tonina7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10280);
    const OWN = SIDE('grass', 'forest', 'grass', 'forest', 'grass', 'grass');
    const W = cunas(FLOWER7, lado(FLOWER7, OWN, (x, z) => Math.abs(x) > 1.55 && z > -.5 ? 'forest' : 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => OWN(k)), 10280, W.piso);
    const busy = [];
    // las siete terrazas
    const AX = 0; let y = T;
    for (let i = 0; i < 7; i++) {
      const z = .35 - i * .27, w = 2.3 - i * .24, h = .1, d = 2.1 - i * .27, cz = z - d / 2;
      if (i === 0) b.shape('box', V(AX, y, cz), V(w, h, d), C(PIEDRA[i % 4])); else b.shape('box', V(AX, y, cz), V(w, h, d), C(PIEDRA[i % 4]));
      b.shape('box', V(AX, y + h - .01, cz), V(w + .02, .02, d + .02), C(PATINA));
      escalera(b, AX + (i % 2 ? .35 : -.35) * (i > 0 && i < 6 ? 1 : 0), z, 0, .3, y, y + h, .08, -.02, 3, '#ddd2b6', PIEDRA[2]);
      if (i > 0 && i < 6) for (const sd of [-1, 1]) if (r() < .7) { const x = AX + sd * (w / 2 - .25); b.shape('box', V(x, y + h, z - .14), V(.24, .09, .14), C(PIEDRA[(i + 1) % 4])); b.shape('box', V(x, y + h, z - .069), V(.05, .06, .006), C(OSCURO)); }
      if (i % 2 === 0) person(b, AX + (r() - .5) * w * .6, z - .08, i, y - T + h);
      y += h;
    }
    // los dos templos de la cima
    for (const sd of [-1, 1]) { const x = AX + sd * .28, z = .35 - 6 * .27 - .25; const ty = cuerpos(b, x, z, .38, .32, 3, .1, { y }); b.shape('box', V(x, ty, z), V(.16, .12, .12), C(PIEDRA[1])); b.shape('box', V(x, ty, z + .062), V(.05, .08, .006), C(OSCURO)); b.shape('box', V(x, ty + .12, z), V(.18, .02, .14), C(PATINA)); }
    busy.push({ x: AX, z: -.65, r: 1.25 });
    // el juego de pelota hundido, al pie
    const BX = -.1, BZ = 1.15;
    b.shape('box', V(BX, T - .002, BZ), V(.9, .006, .24), C('#cfc2a2'));
    for (const sd of [-1, 1]) { b.shape('box', V(BX, T, BZ + sd * .2), V(.9, .1, .16), C(PIEDRA[1])); b.shape('box', V(BX, T + .1, BZ + sd * .22), V(.92, .02, .14), C(PATINA)); }
    for (const sd of [-1, 1]) b.shape('box', V(BX + sd * .52, T, BZ), V(.14, .08, .55), C(PIEDRA[2]));
    busy.push({ x: BX, z: BZ, r: .55 });
    gente(b, r, 12, () => { const x = -1.6 + r() * 3.2, z = .5 + r() * 1.2; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    // encinos en el llano y pinos sueltos donde empieza el bosque
    for (const [x, z] of [[1.25, .7], [-1.3, .85], [.85, 1.65]]) if (!hits(busy, x, z, .05)) { encino(b, r, x, z, 1.1); busy.push({ x, z, r: .15 }); }
    orilla(b, r, busy, (x, z) => at(x, z) === 'forest' || (!inF(x, z, .55) && z < .4), { at: (x, z) => at(x, z) === 'grass' ? 'forest' : at(x, z), keep: .6, step: .3 });
    g.add(mesh(b));
    return g;
  }

  // ===================== El Chiflón =====================
  // El velo de novia manda (rehecha 4 dic, «pobre»; el río de arriba ya corre sobre la loma): el río llega del norte
  // por la selva en escalones y cae por la pared de roca abriéndose como un velo blanco ancho hasta la poza
  // turquesa; encima, la tirolesa que cruza frente a la cascada con alguien colgado; de la poza baja la escalera de
  // pozas turquesa con sus bordos claros y la gente nadando; el sendero con barandal que sube en zigzag por un lado
  // hasta el mirador de arriba; las palapas del restaurante abajo; la selva con sus ceibas, suelta.
  function chiflon7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10290);
    const pozas = (x, z) => z > -.8 && z < 1.05 && Math.abs(x - Math.sin(z * 1.4) * .2) < .45 - Math.max(0, z - .5) * .2;
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA_N, (x, z) => z < -1.0 ? 'jungle' : pozas(x, z) ? 'water' : x < -.7 && z > .5 ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA_N(k)), 10290, W.piso);
    const busy = [];
    // la pared de roca de lado a lado, alta en medio, bajando a los lados y hacia atrás
    const WZ = -1.05, HH = 1.05, hw = x => HH * Math.max(0, 1 - Math.abs(x) / 2.1);
    for (let x = -2.3; x < 2.35; x += .17) for (let k = 0; k < 6; k++) {
      const z = WZ - .1 - k * .2 + Math.sin(x * 2) * .05, h = hw(x) * (1 - k * .17); if (!inF(x, z, .03) || h < .05) continue;
      for (let j = 0; j < 3; j++) b.shape('box', V(x, T - .02 + j * h / 3, z), V(.18, h / 3 + .02, .21), C(ROCA[(j + k + Math.floor(x * 6)) & 3]));
      if (k === 0 && r() < .45) b.shape('box', V(x, T + h * (.2 + r() * .6), z + .1), V(.08, .05, .03), C(VERDES[Math.floor(r() * 4)]));
    }
    const hy = (x, z) => { if (z > WZ) return 0; const k = Math.floor((WZ - z) / .2); return hw(x) * Math.max(0, 1 - k * .17); };
    // el río de arriba en escalones sobre la loma, y el velo que se abre al caer
    for (let z = WZ - .1; z > -2.6; z -= .2) { const zz = z - .1, y = T + hy(0, zz); if (!inF(0, zz, .02)) continue; b.shape('box', V(0, y - .004, zz), V(.24, .012, .21), C('#6fa890')); if (hy(0, z) - hy(0, z - .2) > .05) foam(b, 0, y + .01, z - .02, .1, 0); }
    for (let k = 0; k < 8; k++) { const f = k / 7, w = .14 + f * .36, y = T + HH * (1 - f) - .04; b.shape('box', V(0, y - HH / 8, WZ + .005 + f * .02), V(w, HH / 8 + .02, .014), C(k % 2 ? '#f4fbfa' : '#dcf2ee')); }
    for (let k = 0; k < 9; k++) b.shape('oct1', V((r() - .5) * .7, YW + .06 + r() * .14, WZ + .25 + r() * .25), V(.1, .05, .08), C('#f4f8f8'), { sway: .3 });
    // la tirolesa frente a la cascada, con quien va colgado
    const Z0 = [-1.3, T + hy(-1.3, WZ - .3) + .3, WZ - .3], Z1 = [1.3, T + hy(1.3, WZ - .3) + .25, WZ - .2];
    for (const p of [Z0, Z1]) { b.shape('box', V(p[0], p[1] - .3, p[2]), V(.14, .3, .14), C('#7a5a3a')); b.shape('cone4', V(p[0], p[1], p[2]), V(.2, .08, .2), C('#c8a458')); }
    const ZM = [0, Math.min(Z0[1], Z1[1]) - .12, (Z0[2] + Z1[2]) / 2 + .15]; bar(b, V(...Z0), V(...ZM), .0025, '#3a3a3a'); bar(b, V(...ZM), V(...Z1), .0025, '#3a3a3a');
    { const f = .35, x = Z0[0] + (ZM[0] - Z0[0]) * f * 2, y = Z0[1] + (ZM[1] - Z0[1]) * f * 2, z = Z0[2] + (ZM[2] - Z0[2]) * f * 2; person(b, x, z, 0, y - T - .08); }
    // las pozas turquesa en escalones con sus bordos y la gente
    for (let i = 0; i < 5; i++) { const z = -.75 + i * .38, x = Math.sin(z * 1.4) * .2, w = .5 - i * .04; b.shape('cyl12', V(x, YW - .005, z), V(w, .012, .2), C(TURQ[i % 3])); for (let k = 0; k < 9; k++) { const a = Math.PI * (.12 + .76 * k / 8); b.shape('box', V(x + Math.cos(a) * (w - .02), YW, z + Math.sin(a) * .19), V(.07, .035, .035), C(k % 2 ? '#e8e2cc' : '#f2fbfa'), { rot: E(0, -a + Math.PI / 2, 0) }); } }
    for (let i = 0; i < 12; i++) { const z = -.6 + r() * 1.4, x = Math.sin(z * 1.4) * .2 + (r() - .5) * .5; person(b, x, z, i, YW - T - .035); }
    busy.push({ x: 0, z: 0, r: .55 });
    // el sendero con barandal que sube en zigzag por la derecha hasta el mirador de arriba
    const S = [[.85, .9], [.8, .3], [.65, -.3], [.75, -.75], [1.05, -1.0], [.9, -1.45]];
    for (let i = 0; i < S.length - 1; i++) { const [ax, az] = S[i], [bx2, bz] = S[i + 1], y = T + Math.max(hy(ax, az), hy(bx2, bz)); strip(b, ax, az, bx2, bz, .13, '#c8b898', y + .005); for (let k = 0; k <= 3; k++) { const f = k / 3; b.shape('box', V(ax + (bx2 - ax) * f + .07, y, az + (bz - az) * f), V(.008, .06, .008), C('#6e5238')); } busyLine(busy, ax, az, bx2, bz, .1); }
    { const [mx, mz] = S[S.length - 1], my = T + hy(mx, mz); b.shape('box', V(mx, my, mz), V(.26, .02, .22), C('#a88158')); for (let k = 0; k < 3; k++) person(b, mx - .07 + k * .07, mz, k, my - T + .02); }
    for (const [x, z] of [[.5, -.55], [.6, .25]]) { b.shape('box', V(x - .08, T + .03, z), V(.22, .015, .2), C('#a88158')); for (let k = 0; k < 3; k++) person(b, x - .14 + k * .06, z, k, .045); busy.push({ x: x - .08, z, r: .14 }); }
    gente(b, r, 10, () => { const k = Math.floor(r() * 2), f = r(), x = S[k][0] + (S[k + 1][0] - S[k][0]) * f, z = S[k][1] + (S[k + 1][1] - S[k][1]) * f; return [x, z]; });
    // las palapas del restaurante abajo a la izquierda
    for (const [x, z] of [[-1.05, .8], [-1.25, 1.3], [-.6, 1.4]]) { for (const [dx, dz] of [[-.15, -.12], [.15, -.12], [-.15, .12], [.15, .12]]) b.shape('cyl6', V(x + dx, T, z + dz), V(.01, .2, .01), C('#7a5a3a')); b.shape('cone6', V(x, T + .2, z), V(.3, .13, .25), C('#c8a458')); b.shape('box', V(x, T, z), V(.14, .05, .1), C('#fbf6ec')); for (const e of [-1, 1]) person(b, x, z + e * .08, Math.floor(r() * 6), .01); busy.push({ x, z, r: .24 }); }
    for (const [x, z] of [[-1.5, -.1], [1.55, .4]]) if (!hits(busy, x, z, .05)) { ceiba(b, x, T, z, 1.0, r); busy.push({ x, z, r: .18 }); }
    orilla(b, r, busy, (x, z) => at(x, z) !== 'water' && Math.abs(x) > .18, { keep: .75, y: (x, z) => T + hy(x, z) });
    g.add(mesh(b));
    return g;
  }

  // ===================== La Pila de Chiapa de Corzo =====================
  // La pila manda: la fuente mudéjar de ladrillo rojo en forma de corona, de ocho lados, con sus arcos alrededor, la
  // cúpula de gajos y la corona de almenas en punta arriba, y la fuente adentro; en la plaza, la ceiba enorme (la
  // Pochota) dando sombra, los portales de las casas a los lados, bancas y gente; nada en cordón en la orilla.
  function pila7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10300);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10300, W.piso);
    const busy = [], LD = ['#b8583a', '#c4664a', '#a84e32'], X0 = .1, Z0 = -.3, R = .5, H = .42;
    // la plataforma, los ocho pilares con sus arcos y la fuente de adentro
    b.shape('cyl12', V(X0, T, Z0), V(R + .18, .05, R + .18), C('#d8cdb8')); b.shape('cyl12', V(X0, T + .05, Z0), V(R + .08, .04, R + .08), C(LD[2]));
    b.shape('cyl12', V(X0, T + .09, Z0), V(R * .55, .05, R * .55), C(LD[1])); b.shape('cyl12', V(X0, T + .12, Z0), V(R * .48, .02, R * .48), C('#7fc4d4'));
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * 6.283, x = X0 + Math.cos(a) * R, z = Z0 + Math.sin(a) * R;
      b.shape('box', V(x, T + .09, z), V(.1, H, .12), C(LD[i % 3]), { rot: E(0, -a, 0) });
      const am = a + .3927, ax = X0 + Math.cos(am) * R * .95, az = Z0 + Math.sin(am) * R * .95;
      b.shape('box', V(ax, T + .09 + H * .72, az), V(.32, H * .28, .06), C(LD[(i + 1) % 3]), { rot: E(0, -am + Math.PI / 2, 0) });
      b.shape('cyl12', V(ax, T + .09 + H * .72, az), V(.13, .02, .13), C(LD[0]), { rot: E2(Math.PI / 2, -am + Math.PI / 2 + Math.PI / 2, 0) });
    }
    b.shape('cyl12', V(X0, T + .09 + H, Z0), V(R + .1, .05, R + .1), C(LD[0]));
    // la cúpula de gajos y la corona de almenas
    const DY = T + .14 + H;
    b.shape('ico2', V(X0, DY, Z0), V(R * .78, .3, R * .78), C(LD[1]));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; bar(b, V(X0 + Math.cos(a) * R * .76, DY + .02, Z0 + Math.sin(a) * R * .76), V(X0 + Math.cos(a) * .06, DY + .3, Z0 + Math.sin(a) * .06), .018, LD[2]); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; b.shape('cone4', V(X0 + Math.cos(a) * (R + .06), DY - .01, Z0 + Math.sin(a) * (R + .06)), V(.05, .12, .05), C(LD[i % 3])); }
    b.shape('cyl12', V(X0, DY + .28, Z0), V(.09, .14, .09), C(LD[0])); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; b.shape('cone4', V(X0 + Math.cos(a) * .08, DY + .42, Z0 + Math.sin(a) * .08), V(.03, .07, .03), C(LD[1])); }
    b.shape('cone8', V(X0, DY + .42, Z0), V(.06, .12, .06), C(LD[2]));
    for (let k = 0; k < 6; k++) { const a = k * 1.05 + .2; person(b, X0 + Math.cos(a) * (R + .3), Z0 + Math.sin(a) * (R + .3), k); }
    busy.push({ x: X0, z: Z0, r: R + .35 });
    // la Pochota: la ceiba enorme de la plaza
    { const x = -1.25, z = .75, o = b.role; b.role = 2.2; b.shape('trunk', V(x, T, z), V(.09, .5, .09), C('#9a9078')); for (let i = 0; i < 5; i++) { const a = i * 1.26 + .3; b.shape('cone4', V(x + Math.cos(a) * .07, T, z + Math.sin(a) * .07), V(.03, .16, .09), C('#9a9078'), { rot: E(0, -a, 0) }); } b.shape('oct1', V(x, T + .62, z), V(.5, .18, .45), C('#4f8a3e'), { sway: .25 }); b.shape('oct1', V(x + .2, T + .7, z - .15), V(.3, .12, .3), C('#5a9444'), { sway: .3 }); b.role = o; busy.push({ x, z, r: .28 }); for (let k = 0; k < 4; k++) banca(b, x + Math.cos(k * 1.57) * .38, z + Math.sin(k * 1.57) * .38, k * 1.57 + Math.PI / 2); }
    // los portales a los lados de la plaza, sueltos
    const CAS = ['#f2efe6', '#f6dc98', '#e8945a', '#f4b6c8', '#a6d8a0'];
    for (const [x, z, a, n] of [[1.35, .55, -Math.PI / 2, 3], [.05, 1.55, Math.PI, 3], [-1.0, -1.35, 0, 2]]) {
      const c = Math.cos(a), s = Math.sin(a);
      for (let k = 0; k < n; k++) { const u = (k - (n - 1) / 2) * .36, px = x + c * u, pz = z - s * u; if (!inF(px, pz, .3)) continue; const col = CAS[Math.floor(r() * 5)]; b.shape('box', V(px - s * .08, T, pz - c * .08), V(.34, .26, .2), C(col), { rot: E(0, a, 0) }); b.gable(px - s * .08, T + .26, pz - c * .08, .37, .26, .08, C('#c0553a'), a); arcos(b, px + s * .03 - c * .15, pz + c * .03 + s * .15, px + s * .03 + c * .15, pz + c * .03 - s * .15, 3, .16, col, true); busy.push({ x: px, z: pz, r: .2 }); }
    }
    gente(b, r, 22, () => { const x = -1.5 + r() * 3, z = -1 + r() * 2.4; return hits(busy, x, z, .02) || !inF(x, z, .25) ? null : [x, z]; });
    grove(b, r, busy, { step: .4, keep: .3, m: .15, test: (x, z) => r() < mancha(x, z), plant: (x, z) => { if (r() < .5) palm(b, x, T, z, 1.3, r); else parkTree(b, x, z, 1, r); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== San Juan Chamula =====================
  // La iglesia manda (rehecha 4 dic, «pobre»): la iglesia blanca con su portada de arco grande pintada en franjas
  // verdes, azules y amarillas con flores, la puerta con su arco verde, la espadaña y la nave de teja; delante la
  // alfombra de juncia y el humo del copal; el atrio enorme con su barda blanca de arcos y las tres cruces verdes;
  // el mercado a un lado, con sus puestos de fruta, barro y tejidos; la presidencia con sus arcos y las autoridades
  // con sombrero de listones; atrás, la iglesia vieja de San Sebastián en ruinas con su panteón de cruces de colores;
  // borregos, gente con sus chujes de lana; pinos sueltos.
  function chamula7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10310);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10310, W.piso);
    const busy = [], BL = '#f8f6ee', BANDA = ['#3a9a5a', '#2f6fb5', '#f2c230', '#3a9a5a', '#2f6fb5'];
    // la iglesia: nave, fachada con remate escalonado, la portada de colores y la espadaña
    const IX = -.1, IZ = -1.0;
    b.shape('box', V(IX, T, IZ), V(.7, .4, 1.05), C(BL)); b.gable(IX, T + .4, IZ, .74, 1.08, .17, C('#c0553a'));
    for (let k = 0; k < 3; k++) for (const sd of [-1, 1]) b.shape('box', V(IX + sd * .36, T, IZ - .3 + k * .3), V(.05, .32, .07), C('#ece8dc'));
    const FZ = IZ + .55;
    b.shape('box', V(IX, T, FZ), V(.92, .62, .1), C(BL)); b.shape('box', V(IX, T + .62, FZ), V(.62, .16, .1), C(BL)); b.shape('box', V(IX, T + .78, FZ), V(.3, .14, .1), C(BL));
    for (const sd of [-1, 1]) { b.shape('box', V(IX + sd * .16, T + .8, FZ + .052), V(.06, .08, .006), C(OSCURO)); b.shape('cone8', V(IX + sd * .44, T + .62, FZ), V(.03, .1, .03), C(BL)); }
    b.shape('box', V(IX, T + .92, FZ), V(.012, .1, .012), C('#3a3a3a')); b.shape('box', V(IX, T + .97, FZ), V(.06, .012, .012), C('#3a3a3a'));
    for (let k = 0; k < 5; k++) { const w = .6 - k * .07, h = .5 - k * .05; b.shape('box', V(IX, T, FZ + .052 + k * .002), V(w, h, .006), C(BANDA[k])); b.shape('cyl12', V(IX, T + h, FZ + .052 + k * .002), V(w / 2, .006, w / 2), C(BANDA[k]), { rot: E(Math.PI / 2, 0, 0) }); }
    b.shape('box', V(IX, T, FZ + .064), V(.16, .24, .006), C('#5a3a2a')); b.shape('cyl12', V(IX, T + .24, FZ + .064), V(.08, .006, .08), C('#2f6a3a'), { rot: E(Math.PI / 2, 0, 0) });
    for (let k = 0; k < 13; k++) { const a = Math.PI * k / 12; b.shape('oct1', V(IX + Math.cos(a) * .27, T + .46 + Math.sin(a) * .24, FZ + .066), V(.024, .024, .008), C(['#e84a8a', '#f07a3a', '#f8f6ee', '#e8433a'][k % 4])); }
    for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) b.shape('oct1', V(IX + sd * .38, T + .1 + k * .12, FZ + .056), V(.026, .026, .008), C(['#e84a8a', '#f2c230', '#3a9a5a', '#2f6fb5'][k]));
    const TX = IX + .68, TZ = IZ + .35;
    b.shape('box', V(TX, T, TZ), V(.22, .5, .2), C(BL)); b.shape('box', V(TX, T + .5, TZ), V(.18, .18, .16), C(BL)); for (const [u, v] of [[0, 1], [1, 0], [-1, 0]]) b.shape('box', V(TX + u * .091, T + .54, TZ + v * .081), V(v ? .08 : .004, .1, u ? .08 : .004), C(OSCURO)); b.shape('cone4', V(TX, T + .68, TZ), V(.14, .12, .14), C('#3a9a5a'));
    busy.push({ x: IX, z: IZ, r: .62 }, { x: TX, z: TZ, r: .16 }, { x: IX, z: FZ + .05, r: .5 });
    // la juncia y el copal en la puerta
    b.shape('box', V(IX, T + .002, FZ + .3), V(.26, .006, .4), C('#5f9a48')); humo(b, r, IX + .2, T + .03, FZ + .2, 4); humo(b, r, IX - .2, T + .03, FZ + .25, 3);
    // la barda blanca del atrio con sus arcos de entrada y las tres cruces verdes
    const A0 = FZ + .1, A1 = 1.55, AX0 = -1.15, AX1 = .95;
    for (const [x0, z0, x1, z1] of [[AX0, A0, AX0, A1 - .1], [AX0, A1, IX - .25, A1], [IX + .25, A1, AX1, A1]]) { if (!inF(x0, z0, .1) || !inF(x1, z1, .1)) continue; seg(b, x0, z0, x1, z1, .06, .12, BL); }
    arcos(b, IX - .24, A1, IX + .24, A1, 3, .26, BL, true); b.shape('box', V(IX, T + .3, A1), V(.03, .14, .03), C('#3a9a5a')); b.shape('box', V(IX, T + .38, A1), V(.1, .03, .03), C('#3a9a5a'));
    for (const [x, z] of [[-.65, FZ + .5], [.45, FZ + .5], [IX, FZ + 1.15]]) { b.shape('box', V(x, T, z), V(.2, .05, .2), C(BL)); b.shape('box', V(x, T + .05, z), V(.14, .05, .14), C(BL)); b.shape('box', V(x, T + .1, z), V(.04, .36, .04), C('#3a9a5a')); b.shape('box', V(x, T + .36, z), V(.2, .04, .04), C('#3a9a5a')); for (let k = 0; k < 4; k++) b.shape('box', V(x + (k - 1.5) * .045, T + .1, z + .08), V(.03, .03, .02), C('#4f8a3e')); busy.push({ x, z, r: .13 }); }
    // el mercado: puestos de fruta, de barro y de tejidos
    const TOL = ['#e8433a', '#2fa3d9', '#f2c230', '#3a9a5a', '#e84a8a', '#9b59b6'], FRU = ['#f07a1a', '#e8433a', '#f2c230', '#6aa852', '#9b3a5a'];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const x = 1.0 + j * .36 - i * .1, z = FZ + .45 + i * .4; if (!inF(x, z, .18) || hits(busy, x, z, -.05)) continue;
      const k = i * 3 + j; stall(b, x, z, 0, TOL[k % 6]); b.shape('box', V(x, T + .11, z), V(.3, .012, .26), C(TOL[k % 6]));
      if (k % 3 === 0) for (let m = 0; m < 6; m++) b.shape('oct1', V(x - .035 + (m % 3) * .035, T + .065, z - .01 + Math.floor(m / 3) * .025), V(.018, .016, .018), C(FRU[(m + k) % 5]));
      else if (k % 3 === 1) for (let m = 0; m < 3; m++) b.shape('ico1', V(x - .035 + m * .035, T + .07, z), V(.02, .022, .02), C('#b8643a'));
      else for (let m = 0; m < 3; m++) b.shape('box', V(x - .03 + m * .03, T + .052, z), V(.025, .006, .06), C(TOL[(m + k + 2) % 6]));
      person(b, x, z - .14, 2); b.shape('cone8', V(x, T, z - .14), V(.022, .03, .022), C('#1f1f22')); busy.push({ x, z, r: .17 });
    }
    // la presidencia con sus arcos y las autoridades con sombrero de listones
    const PX = 1.35, PZ = -.75;
    b.shape('box', V(PX, T, PZ), V(.7, .3, .26), C(BL), { rot: E(0, -.4, 0) }); b.gable(PX, T + .3, PZ, .74, .3, .09, C('#c0553a'), -.4);
    { const c = Math.cos(-.4), s = Math.sin(-.4); arcos(b, PX + s * .14 - c * .3, PZ + c * .14 + s * .3, PX + s * .14 + c * .3, PZ + c * .14 - s * .3, 4, .2, BL, true); for (let k = 0; k < 4; k++) { const u = -.24 + k * .16, x = PX + c * u + s * .3, z = PZ - s * u + c * .3; person(b, x, z, 2); b.shape('box', V(x, T + .025, z), V(.03, .035, .025), C('#f2efe6')); b.shape('cyl12', V(x, T + .062, z), V(.028, .006, .028), C('#e8d39a')); for (let m = 0; m < 3; m++) b.shape('box', V(x + (m - 1) * .012, T + .045, z - .02), V(.006, .03, .002), C(TOL[m + k])); } }
    busy.push({ x: PX, z: PZ, r: .42 });
    // la iglesia vieja en ruinas con su panteón de cruces de colores
    const RX = -1.3, RZ = -.35, PI = ['#d8ccb0', '#c8bca0', '#bfb294'];
    seg(b, RX - .2, RZ - .35, RX - .2, RZ + .3, .06, .3, PI[0]); seg(b, RX + .2, RZ - .35, RX + .2, RZ + .1, .06, .24, PI[1]); seg(b, RX - .2, RZ - .35, RX + .2, RZ - .35, .06, .26, PI[2]);
    b.shape('box', V(RX - .2, T, RZ + .35), V(.18, .5, .16), C(PI[1])); b.shape('box', V(RX - .2, T + .36, RZ + .43), V(.07, .1, .006), C(OSCURO));
    for (let k = 0; k < 10; k++) { const x = RX - .45 + (k % 5) * .2 + (r() - .5) * .05, z = RZ + .65 + Math.floor(k / 5) * .2; if (!inF(x, z, .12) || hits(busy, x, z)) continue; const col = ['#3a9a5a', '#2f6fb5', '#f8f6ee', '#e84a8a', '#1f1f22'][k % 5]; b.shape('box', V(x, T, z), V(.012, .12, .012), C(col)); b.shape('box', V(x, T + .08, z), V(.05, .012, .012), C(col)); b.shape('box', V(x, T, z), V(.08, .02, .12), C('#a8906a')); }
    busy.push({ x: RX, z: RZ, r: .35 }, { x: RX - .05, z: RZ + .75, r: .3 });
    // borregos con su pastora y la gente con sus chujes negros y blancos
    for (let k = 0; k < 4; k++) { const x = -1.55 + k * .1, z = 1.0 + (k % 2) * .08; if (!inF(x, z, .1)) continue; b.shape('ico1', V(x, T + .03, z), V(.03, .022, .042), C(k % 2 ? '#f2efe6' : '#3a3a3a')); b.shape('oct1', V(x, T + .03, z + .04), V(.012, .012, .014), C('#2a2a2a')); }
    person(b, -1.25, 1.1, 2); b.shape('cone8', V(-1.25, T, 1.1), V(.022, .03, .022), C('#1f1f22'));
    for (let i = 0; i < 34; i++) { const x = -1.1 + r() * 2.2, z = FZ + .2 + r() * 1.4; if (hits(busy, x, z, .02) || !inF(x, z, .2)) continue; person(b, x, z, i); b.shape('box', V(x, T + .025, z), V(.03, .035, .025), C(i % 3 ? '#1f1f22' : '#f2efe6')); }
    grove(b, r, busy, { step: .34, keep: .5, m: .12, test: (x, z) => (Math.abs(x) > 1.5 || z < -1.65 || z > 1.7) && r() < mancha(x, z) + .1, plant: (x, z) => { if (r() < .3) { const a = Math.atan2(-x, -z); b.shape('box', V(x, T, z), V(.2, .13, .16), C('#e8dcc4'), { rot: E(0, a, 0) }); b.gable(x, T + .13, z, .23, .19, .07, C('#c0553a'), a); } else pino(b, r, x, z, 1.2); busy.push({ x, z, r: .14 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Sima de las Cotorras =====================
  // El hoyo manda: la boca redonda enorme en la selva, con su orilla de roca alta y la pared que cae, y allá abajo
  // la selva chiquita del fondo; las cotorras verdes salen en espiral (se mueven); en la orilla los miradores con la
  // gente y alguien bajando a rapel; el arroyo que llega del norte; la selva suelta alrededor.
  function sima7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10320);
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA_N, () => 'jungle'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA_N(k)), 10320, W.piso);
    const busy = [], X0 = 0, Z0 = .05, RI = .85, RH = .42;
    // el borde alto de roca: la pared de adentro cae casi derecha; por fuera baja suave
    for (let a = 0; a < 6.283; a += .16) for (let k = 0; k < 4; k++) {
      const rr = RI + .1 + k * .18, x = X0 + Math.cos(a) * rr, z = Z0 + Math.sin(a) * rr * .92, h = RH * (1 - k * .24); if (!inF(x, z, .03)) continue;
      b.shape('box', V(x, T - .02, z), V(.2, h + .02, .2), C(ROCA[(k + Math.floor(a * 6)) & 3]), { rot: E(0, -a, 0) });
      if (k === 0 && r() < .5) b.shape('box', V(X0 + Math.cos(a) * (RI + .01), T + h * (.2 + r() * .5), Z0 + Math.sin(a) * (RI + .01) * .92), V(.03, .07, .08), C(VERDES[Math.floor(r() * 4)]), { rot: E(0, -a, 0) });
    }
    const hy = (x, z) => { const d = Math.hypot(x - X0, (z - Z0) / .92); if (d < RI) return 0; const k = Math.floor((d - RI) / .18); return Math.max(0, RH * (1 - k * .24)); };
    // el fondo: piso oscuro con la selva chiquita (se ve lejos)
    b.shape('cyl12', V(X0, T, Z0), V(RI, .01, RI * .92), C('#2f5a2e'));
    for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * (RI - .08), x = X0 + Math.cos(a) * d, z = Z0 + Math.sin(a) * d * .92; tree(b, x, T, z, .7 + r() * .3, r, ['#2f6a34', '#376f3a', '#2a5f30'][i % 3]); }
    busy.push({ x: X0, z: Z0, r: RI + .3 });
    // los miradores en la orilla y quien baja a rapel
    for (const a of [-1.2, 2.2]) { const x = X0 + Math.cos(a) * (RI + .2), z = Z0 + Math.sin(a) * (RI + .2) * .92, y = T + RH; b.shape('box', V(x, y, z), V(.26, .02, .22), C('#a88158'), { rot: E(0, -a, 0) }); for (let k = 0; k < 3; k++) person(b, x + Math.cos(a + 1.57) * (k - 1) * .07, z + Math.sin(a + 1.57) * (k - 1) * .07, k, RH + .02); }
    { const a = .5, x = X0 + Math.cos(a) * (RI + .02), z = Z0 + Math.sin(a) * (RI + .02) * .92; bar(b, V(x, T + RH, z), V(x - Math.cos(a) * .03, T + .05, z - Math.sin(a) * .03), .002, '#e8433a'); person(b, x - Math.cos(a) * .04, z - Math.sin(a) * .04, 0, RH * .45); }
    // el arroyo del norte y la selva suelta alrededor (sobre el borde)
    strip(b, 0, -2.55, .05, -1.95, .18, '#6fa890', T + .004);
    orilla(b, r, busy, (x, z) => Math.hypot(x - X0, (z - Z0) / .92) > RI + .25, { keep: .75, y: (x, z) => T + hy(x, z) });
    g.add(mesh(b));
    // las cotorras saliendo en espiral
    const cb = new Builder(); for (let i = 0; i < 26; i++) { const a = i * .9, h = i * .035, d = .25 + i * .02; cb.shape('box', V(Math.cos(a) * d, h, Math.sin(a) * d * .92), V(.035, .006, .014), C(i % 4 ? '#3fae4a' : '#e8c040'), { rot: E(0, -a, 0) }); }
    const cm = mesh(cb); cm.position.set(X0, T + .1, Z0); g.add(cm);
    g.userData.update = t => { cm.rotation.y = -t * .6; cm.position.y = T + .1 + Math.sin(t * .5) * .05; };
    return g;
  }

  // ===================== Arco del Tiempo =====================
  // El arco manda (rehecha 4 dic, «pobre»): el arco natural de roca anaranjada, enorme y grueso, que salta por
  // encima del río La Venta de una pared a la otra, con plantas y raíces colgando; las paredes altas del cañón en
  // franjas, con sus cuevas oscuras; el río verde con rápidos, balsas y kayaks; en la playa de piedras, el
  // campamento con sus tiendas, la fogata y la gente; la escalera tallada que baja por la pared con los caminantes;
  // guacamayas rojas volando; la selva arriba, suelta.
  function arco7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10330);
    const OWN = SIDE('jungle', 'water', 'jungle', 'jungle', 'water', 'jungle');
    const cx = z => Math.sin(z * 1.2) * .2, ancho = z => .36 + (z > .2 && z < .9 ? .18 : 0);
    const W = cunas(FLOWER7, lado(FLOWER7, OWN, (x, z) => Math.abs(x - cx(z)) < ancho(z) ? 'water' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => OWN(k)), 10330, W.piso);
    const busy = [], AR = ['#c89a6a', '#b88a5a', '#d4a676', '#a87a4a', '#c08e5e'];
    rio(b, r, at, puntos(.26, r), .6);
    // las paredes del cañón, altas, en franjas, con cuevas, bajando hacia afuera
    const alto = z => .72 + Math.sin(z * 1.5) * .08;
    const hy = (x, z) => { const d = Math.abs(x - cx(z)) - ancho(z); if (d < 0) return 0; const k = Math.floor(d / .18); return alto(z) * Math.max(0, 1 - k * .2); };
    for (const sd of [-1, 1]) for (let z = -2.5; z < 2.55; z += .16) for (let k = 0; k < 5; k++) {
      const x = cx(z) + sd * (ancho(z) + .09 + k * .18), h = alto(z) * (1 - k * .2); if (!inF(x, z, .03) || h < .05) continue;
      for (let j = 0; j < 3; j++) b.shape('box', V(x, T - .02 + j * h / 3, z), V(.19, h / 3 + .02, .17), C(AR[(j + k + Math.floor(z * 6)) % 5]));
      if (k === 0 && r() < .12) b.shape('box', V(x - sd * .095, T + h * (.25 + r() * .3), z), V(.006, .1, .08), C('#2a2018'));
      if (k === 0 && r() < .4) b.shape('box', V(x - sd * .09, T + h * (.3 + r() * .6), z), V(.03, .06, .1), C(VERDES[Math.floor(r() * 4)]));
    }
    // el arco: dovelas gruesas de roca en medio círculo sobre el río, con plantas y raíces colgando
    const AZ = -.15, AXc = cx(AZ), RA = .82, TH = .3;
    for (let i = 0; i <= 18; i++) { const a = Math.PI * i / 18, x = AXc + Math.cos(a) * RA, y = T + .35 + Math.sin(a) * .7; b.shape('box', V(x, y - TH / 2, AZ), V(.2, TH, .48), C(AR[i % 5]), { rot: E(0, 0, a - Math.PI / 2) }); if (i > 2 && i < 16) { b.shape('box', V(x, y - TH - .06, AZ + (r() - .5) * .3), V(.02, .12, .03), C(VERDES[Math.floor(r() * 4)])); if (r() < .5) bar(b, V(x, y - TH, AZ + .1), V(x + .01, y - TH - .2, AZ + .12), .003, '#5a4a30'); } }
    for (const sd of [-1, 1]) b.shape('box', V(AXc + sd * RA, T, AZ), V(.36, .38, .55), C(AR[2]));
    for (let k = 0; k < 5; k++) tree(b, AXc + (k - 2) * .17, T + 1.07, AZ + (k % 2 ? .08 : -.08), 1.2, r, VERDES[k % 4]);
    busy.push({ x: AXc, z: AZ, r: .3 });
    // el río: rápidos, balsas y kayaks
    for (const [x, z] of puntos(.16, r)) if (at(x, z) === 'water' && Math.abs(x - cx(z)) > ancho(z) - .1 && r() < .5) foam(b, x, YW + .004, z, .07, r() * 6);
    for (const [z, a, col] of [[-.9, Math.PI + .2, '#f2c230'], [-1.3, Math.PI - .2, '#e8433a'], [-1.8, Math.PI, '#2fa3d9'], [1.3, Math.PI + .1, '#3a9a5a']]) { const x = cx(z) + (r() - .5) * .2; if (!inF(x, z, .1)) continue; b.shape('box', V(x, YW + .002, z), V(.035, .02, .17), C(col), { rot: E(0, a, 0) }); person(b, x, z, 2, YW - T); bar(b, V(x - .06, YW + .03, z), V(x + .06, YW + .03, z), .002, '#3a3a3a'); }
    for (const z of [1.75, .05]) { const x = cx(z) - .05; if (!inF(x, z, .15)) continue; b.shape('box', V(x, YW + .005, z), V(.17, .035, .32), C('#e8433a'), { rot: E(0, .2, 0) }); for (let k = 0; k < 4; k++) person(b, x + (k % 2 ? .045 : -.045), z - .08 + Math.floor(k / 2) * .15, k, YW - T + .02); }
    // la playa de piedras con el campamento: tiendas, fogata y la gente
    const PZ = .55, PX = cx(PZ) - ancho(PZ) + .2;
    b.shape('cyl12', V(PX, YW, PZ), V(.24, T - YW, .38), C('#d8ccb0')); for (let k = 0; k < 8; k++) b.shape('ico0', V(PX + (r() - .5) * .35, T + .005, PZ + (r() - .5) * .6), V(.025, .015, .02), C('#b8ae98'));
    for (const [dz, col] of [[-.22, '#f07a1a'], [.0, '#2f6fb5'], [.22, '#3a9a5a']]) b.gable(PX - .06, T, PZ + dz, .14, .12, .09, C(col));
    b.shape('cyl12', V(PX + .1, T, PZ + .05), V(.03, .01, .03), C('#4a3a30')); b.shape('cone4', V(PX + .1, T + .01, PZ + .05), V(.02, .05, .02), C('#f28a1a')); humo(b, r, PX + .1, T + .06, PZ + .05, 3);
    for (let k = 0; k < 4; k++) { const a = k * 1.57 + .3; person(b, PX + .1 + Math.cos(a) * .08, PZ + .05 + Math.sin(a) * .08, k, -.015); }
    busy.push({ x: PX, z: PZ, r: .3 });
    // la escalera tallada que baja por la pared del este, con los caminantes
    for (let k = 0; k < 9; k++) { const z = 1.25 - k * .1, x = cx(z) + ancho(z) + .12 + k * .02, y = T + Math.min(alto(z), k * .08); b.shape('box', V(x, y - .02, z), V(.12, .03, .1), C('#d4b48a')); if (k % 2) person(b, x, z, k, y - T + .01); }
    // guacamayas rojas volando y la selva arriba, suelta
    for (let k = 0; k < 4; k++) { const a = k * 1.4, x = AXc + Math.cos(a) * .4, z = AZ + .3 + Math.sin(a) * .5; b.shape('box', V(x, T + 1.3 + k * .05, z), V(.07, .005, .02), C('#d8302a'), { rot: E(0, a, .2) }); b.shape('box', V(x, T + 1.3 + k * .05, z - .02), V(.012, .005, .05), C('#2f6fb5'), { rot: E(0, a, 0) }); }
    orilla(b, r, busy, (x, z) => Math.abs(x - cx(z)) > ancho(z) + .15, { keep: .8, y: (x, z) => T + hy(x, z) });
    g.add(mesh(b));
    return g;
  }

  // ===================== Volcán Tacaná =====================
  // El volcán manda (rehecha 4 dic, «pobre»): el volcán alto de la frontera hecho de lomas encimadas, verde abajo,
  // de pino en medio y de piedra gris arriba, con su cráter, la fumarola y la nube enredada en la cumbre; en las
  // faldas los cafetales en hileras siguiendo la loma, bajo sus árboles de sombra, con los cortadores y sus canastos;
  // al frente la finca con su casa, el patio de secado, las pilas de lavado y los costales; el camino que sube dando
  // vuelta; al pie un pueblito con su iglesia; el llano suelto en la orilla.
  function tacana7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10340);
    const OWN = SIDE('grass', 'forest', 'grass', 'forest', 'grass', 'grass');
    const VX = 0, VZ = -.6;
    const W = cunas(FLOWER7, lado(FLOWER7, OWN, (x, z) => Math.hypot(x - VX, (z - VZ) / .85) < 1.7 ? 'forest' : 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => OWN(k)), 10340, W.piso);
    const busy = [];
    // el volcán: lomas encimadas y el cono de arriba
    const LOM = [[VX, VZ, 1.65, 1.35, .45, '#6f9a4c'], [VX - .7, VZ + .2, .8, .6, .35, '#6a9548'], [VX + .75, VZ + .1, .85, .65, .38, '#6f9a4c'], [VX, VZ - .1, 1.1, .9, .8, '#5f8a44'], [VX + .1, VZ - .15, .7, .58, 1.15, '#7a806a'], [VX + .12, VZ - .18, .4, .34, 1.45, '#9a968a']];
    for (const [x, z, rx, rz, h, col] of LOM) b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C(col));
    const hy = loma(LOM), TOP = T + 1.45;
    b.shape('cyl12', V(VX + .12, TOP - .03, VZ - .18), V(.14, .02, .12), C('#5a5048')); humo(b, r, VX + .14, TOP, VZ - .2, 4);
    for (let k = 0; k < 8; k++) { const a = k * .8; b.shape('oct1', V(VX + .1 + Math.cos(a) * .45, TOP - .25 + (k % 2) * .08, VZ - .15 + Math.sin(a) * .36), V(.24, .08, .16), C('#f6f6f2'), { sway: .2 }); }
    busy.push({ x: VX, z: VZ, r: .55 });
    // los pinos en la falda media
    for (let a = 0; a < 6.283; a += .35) { const d = .78 + (a * 7 % 1) * .15, x = VX + Math.cos(a) * d, z = VZ + Math.sin(a) * d * .85; if (inF(x, z, .1) && r() < .85) pino(b, r, x, z, 1.1, T + hy(x, z) - .02); }
    // los cafetales en hileras siguiendo la loma, con sus árboles de sombra y los cortadores
    for (let ring = 0; ring < 4; ring++) {
      const d = 1.15 + ring * .16;
      for (let a = .25; a < Math.PI - .25; a += .13 / (1 + ring * .1)) { const x = VX + Math.cos(a) * d, z = VZ + Math.sin(a) * d * .85; if (!inF(x, z, .12) || hits(busy, x, z, .02)) continue; coffee(b, x, T + hy(x, z) - .01, z, 1.9, r); }
    }
    for (const a of [.4, 1.0, 1.6, 2.3, 2.8]) { const d = 1.35, x = VX + Math.cos(a) * d, z = VZ + Math.sin(a) * d * .85; if (!inF(x, z, .15)) continue; const o = b.role; b.role = 2.2; const y = T + hy(x, z); b.shape('trunk', V(x, y, z), V(.02, .3, .02), C('#7a6a52')); b.shape('cyl12', V(x, y + .3, z), V(.2, .04, .18), C('#4f8a3e')); b.role = o; }
    for (const a of [.7, 1.3, 2.0]) { const d = 1.25, x = VX + Math.cos(a) * d + .05, z = VZ + Math.sin(a) * d * .85; if (!inF(x, z, .15)) continue; person(b, x, z, Math.floor(a * 3), hy(x, z)); b.shape('cyl12', V(x + .02, T + hy(x, z) + .03, z), V(.018, .025, .018), C('#c8a868')); }
    // el camino que sube dando vuelta
    const RU = [[.7, 1.15], [1.2, .55], [.95, .0], [1.3, -.5], [1.0, -1.05]];
    for (let i = 0; i < RU.length - 1; i++) { const [ax, az] = RU[i], [bx2, bz] = RU[i + 1]; strip(b, ax, az, bx2, bz, .1, '#c8b898', T + hy((ax + bx2) / 2, (az + bz) / 2) + .006); busyLine(busy, ax, az, bx2, bz, .08); }
    // la finca: la casa, el patio de secado, las pilas y los costales
    const FX = .3, FZ = 1.35;
    b.shape('box', V(FX, T, FZ), V(.5, .22, .3), C('#c8a070'), { rot: E(0, -.2, 0) }); b.gable(FX, T + .22, FZ, .54, .36, .12, C('#b8322a'), -.2);
    for (let k = 0; k < 4; k++) b.shape('cyl6', V(FX - .2 + k * .13, T, FZ + .2), V(.01, .2, .01), C('#6a4a30'));
    b.shape('box', V(FX - .65, T, FZ - .05), V(.55, .025, .38), C('#d8cdb8')); b.shape('box', V(FX - .78, T + .025, FZ - .05), V(.24, .006, .32), C('#b8322a')); b.shape('box', V(FX - .52, T + .025, FZ - .05), V(.24, .006, .32), C('#6a4228'));
    person(b, FX - .7, FZ, 3, .025); bar(b, V(FX - .7, T + .13, FZ), V(FX - .8, T + .03, FZ + .06), .004, '#8a6a48');
    for (let k = 0; k < 2; k++) { b.shape('box', V(FX + .45 + k * .2, T, FZ - .15), V(.16, .06, .14), C('#d8d4cc')); b.shape('box', V(FX + .45 + k * .2, T + .058, FZ - .15), V(.13, .004, .11), C('#7fb8b0')); }
    for (let k = 0; k < 5; k++) b.shape('cyl12', V(FX + .5 + (k % 3) * .06, T + Math.floor(k / 3) * .05, FZ + .12), V(.03, .05, .03), C('#d8c08a'));
    busy.push({ x: FX, z: FZ, r: .32 }, { x: FX - .65, z: FZ - .05, r: .3 }, { x: FX + .55, z: FZ - .05, r: .22 });
    // el pueblito al pie con su iglesia
    iglesia(b, -1.2, .75, { rot: .5, w: .22, l: .42, h: .18, col: '#f6f2e8', trim: '#b8322a', dome: false, roof: '#c0553a', towers: 1, th: .4, tw: .09, r });
    for (const [x, z, a] of [[-1.55, 1.05, .6], [-.85, 1.15, .2], [-1.6, .3, 1.2]]) if (inF(x, z, .2)) { b.shape('box', V(x, T, z), V(.2, .12, .15), C('#f2efe6'), { rot: E(0, a, 0) }); b.gable(x, T + .12, z, .23, .18, .07, C('#c0553a'), a); busy.push({ x, z, r: .14 }); }
    busy.push({ x: -1.2, z: .75, r: .3 });
    gente(b, r, 10, () => { const x = -1.6 + r() * 3.2, z = .9 + r() * .9; return hits(busy, x, z, .02) || !inF(x, z, .2) || hy(x, z) > .02 ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => hy(x, z) < .05 && Math.hypot(x - VX, (z - VZ) / .85) > 1.6, { at, keep: .5, step: .3 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Finca cafetalera (rincón de 3) =====================
  // La casa grande manda (rehecha 4 dic, «pobre»): la casa de madera de dos pisos con su corredor de balcón, su
  // chimenea y su techo de lámina roja, con macetas; a su lado el beneficio: la despulpadora bajo su techo, las pilas
  // de lavado en escalones con su canal y el patio de secado con el café rojo y el café pergamino tendido, dos que lo
  // voltean; los costales apilados y la mula cargada; el cafetal en hileras bajo sus árboles de sombra con los
  // cortadores y sus canastos.
  function finca3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10400);
    const W = cunas(T3, lado(T3, BOSQUE, (x, z) => Math.hypot(x - .75, z - 1.0) < .75 ? 'grass' : 'forest')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(BOSQUE)), 10400, W.piso);
    const busy = [];
    // la casa grande de madera
    const HX = 1.1, HZ = .55, HR = -.4, c = Math.cos(HR), s = Math.sin(HR), P = (u, v) => [HX + c * u + s * v, HZ - s * u + c * v];
    b.shape('box', V(HX, T, HZ), V(.66, .38, .36), C('#b8885a'), { rot: E(0, HR, 0) });
    { const [x, z] = P(0, .24); b.shape('box', V(x, T + .18, z), V(.68, .015, .1), C('#8a6040'), { rot: E(0, HR, 0) }); b.shape('box', V(x, T + .25, z + c * .045), V(.66, .04, .006), C('#8a6040'), { rot: E(0, HR, 0) }); }
    for (let k = 0; k < 6; k++) { const u = -.3 + k * .12; let [x, z] = P(u, .29); b.shape('box', V(x, T, z), V(.012, .38, .012), C('#6a4a30')); [x, z] = P(u, .182); if (k < 5) { b.shape('box', V(x + c * .06, T + .04, z - s * .06), V(.06, .1, .006), C(k === 2 ? '#5a3a2a' : '#3e5a6a'), { rot: E(0, HR, 0) }); b.shape('box', V(x + c * .06, T + .23, z - s * .06), V(.05, .08, .006), C('#3e5a6a'), { rot: E(0, HR, 0) }); } }
    b.gable(...[P(0, .05)].map(([x, z]) => x), T + .38, P(0, .05)[1], .74, .54, .15, C('#b8322a'), HR);
    { const [x, z] = P(.22, -.08); b.shape('box', V(x, T + .4, z), V(.05, .18, .05), C('#a8a49a')); humo(b, r, x, T + .6, z, 3); }
    for (let k = 0; k < 4; k++) { const [x, z] = P(-.25 + k * .17, .34); b.shape('cyl12', V(x, T, z), V(.025, .035, .025), C('#b8643a')); b.shape('oct1', V(x, T + .05, z), V(.03, .025, .03), C(['#e84a8a', '#f2c230', '#e8433a', '#9b59b6'][k])); }
    { const [x, z] = P(-.15, .24); person(b, x, z, 1, .19); }
    busy.push({ x: HX, z: HZ, r: .45 });
    // el beneficio: la despulpadora, las pilas de lavado en escalones con su canal
    const DX = .25, DZ = .2;
    for (const [dx, dz] of [[-.15, -.1], [.15, -.1], [-.15, .1], [.15, .1]]) b.shape('cyl6', V(DX + dx, T, DZ + dz), V(.01, .2, .01), C('#8a8a8a'));
    b.gable(DX, T + .2, DZ, .38, .28, .06, C('#9aa8b0'));
    b.shape('box', V(DX, T, DZ), V(.12, .1, .1), C('#6a6a6a')); b.shape('cyl12', V(DX + .07, T + .05, DZ), V(.04, .01, .04), C('#3a3a3a'), { rot: E(0, 0, Math.PI / 2) }); person(b, DX - .1, DZ + .05, 2);
    for (let k = 0; k < 3; k++) { const x = DX + .1 + k * .2, z = DZ + .3 + k * .12, y = T + .08 - k * .035; b.shape('box', V(x, T, z), V(.18, y - T + .02, .14), C('#d8d4cc')); b.shape('box', V(x, y + .02, z), V(.15, .004, .11), C('#7fb8b0')); if (k < 2) strip(b, x + .09, z + .06, x + .11, z + .06 + .06, .03, '#7fb8b0', y + .02); }
    busy.push({ x: DX, z: DZ, r: .26 }, { x: DX + .3, z: DZ + .42, r: .25 });
    // el patio de secado: café rojo y pergamino, dos que lo voltean
    const PX = .75, PZ = 1.35;
    b.shape('box', V(PX, T, PZ), V(.78, .03, .5), C('#d8cdb8')); b.shape('box', V(PX - .19, T + .03, PZ), V(.36, .006, .44), C('#b8322a')); b.shape('box', V(PX + .19, T + .03, PZ), V(.36, .006, .44), C('#c8a070'));
    for (const [x, z, i] of [[PX - .15, PZ + .05, 3], [PX + .22, PZ - .1, 0]]) { person(b, x, z, i, .03); bar(b, V(x, T + .13, z), V(x - .1, T + .04, z + .08), .004, '#8a6a48'); }
    busy.push({ x: PX, z: PZ, r: .45 });
    // los costales y la mula cargada
    for (let k = 0; k < 6; k++) b.shape('cyl12', V(1.25 + (k % 3) * .07, T + Math.floor(k / 3) * .055, 1.15), V(.035, .06, .035), C('#d8c08a'), { rot: E(Math.PI / 2, 0, .3) });
    { const x = 1.35, z = .95, a = -.8, s2 = Math.sin(a), c2 = Math.cos(a); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(x + c2 * u * .015 + s2 * v * .035, T, z - s2 * u * .015 + c2 * v * .035), V(.008, .05, .008), C('#4a3a2a')); b.shape('box', V(x, T + .05, z), V(.035, .035, .1), C('#6a5a4a'), { rot: E(0, a, 0) }); bar(b, V(x + s2 * .045, T + .07, z + c2 * .045), V(x + s2 * .07, T + .1, z + c2 * .07), .012, '#6a5a4a'); for (const e of [-1, 1]) b.shape('cyl12', V(x + c2 * e * .03, T + .07, z - s2 * e * .03), V(.026, .05, .026), C('#d8c08a'), { rot: E(Math.PI / 2, a, 0) }); }
    busy.push({ x: 1.3, z: 1.05, r: .2 });
    // el cafetal en hileras bajo la sombra, con los cortadores
    for (const [x, z] of [[-.25, .55], [.1, 1.05], [-.1, 1.75], [.55, -.2]]) if (inT3(x, z, .12)) { const o = b.role; b.role = 2.2; b.shape('trunk', V(x, T, z), V(.03, .55, .03), C('#7a6a52')); b.shape('oct1', V(x, T + .6, z), V(.28, .09, .26), C('#4f8a3e'), { sway: .25 }); b.role = o; busy.push({ x, z, r: .08 }); }
    for (let row = 0; row < 8; row++) for (let t = 0; t < 2.6; t += .17) { const x = -.6 + row * .16 + t * .25, z = -.3 + t * .9 - row * .05; if (!inT3(x, z, .07) || hits(busy, x, z, .03) || Math.hypot(x - .75, z - 1.0) < .6) continue; coffee(b, x, T, z, 2.2, r); busy.push({ x, z, r: .07 }); }
    for (const [x, z] of [[-.2, 1.25], [.15, .35]]) if (inT3(x, z, .1)) { person(b, x, z, 4); b.shape('cyl12', V(x + .02, T + .03, z), V(.02, .025, .02), C('#c8a868')); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Ámbar de Simojovel (rincón de 3) =====================
  // La mina manda (rehecha 4 dic, «pobre»): en la ladera, la boca de la mina con su marco de vigas, los rieles que
  // salen con la vagoneta llena de piedra y los mineros con casco y lámpara; abajo, bajo su palapa, la mesa donde se
  // escoge y el pulidor con su rueda, las piedras de ámbar grandes color miel y la vitrina con la pieza que trae un
  // mosquito adentro; la tiendita de artesanías con su toldo, la camioneta; pinos y encinos sueltos.
  function ambar3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10410);
    const OWN = SIDE('grass', 'forest', 'grass', 'forest', 'grass', 'grass');
    const W = cunas(T3, lado(T3, OWN, (x, z) => z < .55 ? 'forest' : 'grass')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(OWN)), 10410, W.piso);
    const busy = [], AMB = ['#e8941a', '#f2b030', '#d8801a', '#f6c040'];
    // la loma con la boca de la mina, su marco de vigas, los rieles y la vagoneta
    const hy = lomas(b, [[.4, .15, 1.0, .62, .55, '#8a9a5a'], [1.35, .45, .55, .42, .28, '#86964f'], [-.3, .5, .5, .4, .25, '#8a9a5a']]);
    const MX = .4, MZ = .6;
    b.shape('box', V(MX, T, MZ), V(.4, .32, .16), C('#2a2420'));
    for (const sd of [-1, 1]) b.shape('box', V(MX + sd * .2, T, MZ + .08), V(.05, .34, .05), C('#7a5a3c')); b.shape('box', V(MX, T + .34, MZ + .08), V(.5, .05, .06), C('#7a5a3c'));
    for (const sd of [-1, 1]) seg(b, MX + sd * .05, MZ + .05, MX + .15 + sd * .05, MZ + .75, .012, .012, '#5a5a5a', T + .004);
    for (let k = 0; k < 7; k++) seg(b, MX - .07 + k * .02, MZ + .12 + k * .1, MX + .1 + k * .02, MZ + .12 + k * .1, .02, .008, '#6e5238', T);
    { const x = MX + .1, z = MZ + .45; b.shape('box', V(x, T + .03, z), V(.14, .08, .1), C('#5a6a7a')); for (let k = 0; k < 5; k++) b.shape('ico0', V(x - .04 + (k % 3) * .04, T + .12, z - .02 + (k > 2 ? .04 : 0)), V(.025, .02, .02), C(k % 2 ? '#8a7a64' : '#a89a7c')); for (const e of [-1, 1]) for (const f of [-1, 1]) b.shape('cyl12', V(x + e * .05, T + .02, z + f * .055), V(.018, .006, .018), C('#2a2a2a'), { rot: E(Math.PI / 2, 0, 0) }); }
    for (const [x, z, i] of [[MX + .25, MZ + .25, 2], [MX - .05, MZ + .6, 4]]) { person(b, x, z, i); b.shape('cyl12', V(x, T + .06, z), V(.016, .012, .016), C('#f2c230')); b.shape('oct1', V(x, T + .068, z + .014), V(.006, .006, .004), C('#fff1b8')); }
    busy.push({ x: MX, z: MZ, r: .3 }, { x: MX + .1, z: MZ + .45, r: .25 });
    // la palapa: la mesa de escoger, el pulidor con su rueda, el ámbar grande y la vitrina
    const PX = .5, PZ = 1.45;
    for (const [dx, dz] of [[-.25, -.17], [.25, -.17], [-.25, .17], [.25, .17]]) b.shape('cyl6', V(PX + dx, T, PZ + dz), V(.012, .26, .012), C('#7a5a3a'));
    b.shape('cone4', V(PX, T + .26, PZ), V(.74, .14, .54), C('#c8a458'));
    b.shape('box', V(PX - .1, T + .07, PZ), V(.3, .012, .18), C('#a07a4a')); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(PX - .1 + u * .13, T, PZ + v * .07), V(.01, .07, .01), C('#6e5238'));
    for (let k = 0; k < 5; k++) b.shape('ico1', V(PX - .2 + k * .05, T + .095, PZ - .03 + (k % 2) * .06), V(.032, .024, .028), C(AMB[k % 4]));
    person(b, PX - .1, PZ - .14, 3);
    const RX = PX + .18, RZ = PZ - .02; b.shape('box', V(RX, T, RZ), V(.08, .08, .08), C('#5a5a5a')); b.shape('cyl12', V(RX, T + .12, RZ), V(.045, .012, .045), C('#d8d4cc'), { rot: E(Math.PI / 2, 0, 0) }); person(b, RX, RZ + .1, 1);
    b.shape('box', V(PX + .25, T, PZ + .25), V(.16, .14, .1), C('#8a6040')); b.shape('box', V(PX + .25, T + .14, PZ + .25), V(.17, .08, .11), C('#cfe0ea')); b.shape('ico1', V(PX + .25, T + .18, PZ + .25), V(.04, .03, .035), C(AMB[1])); b.shape('box', V(PX + .25, T + .18, PZ + .266), V(.012, .004, .004), C('#2a2a2a'));
    busy.push({ x: PX, z: PZ, r: .4 });
    // la tiendita de artesanías con su toldo y la camioneta
    const TX = 1.3, TZ = 1.1; b.shape('box', V(TX, T, TZ), V(.3, .18, .22), C('#f2efe6'), { rot: E(0, -.5, 0) }); b.shape('box', V(TX - .07, T + .16, TZ + .14), V(.32, .01, .12), C('#e8433a'), { rot: E(-.3, -.5, 0) }); b.shape('box', V(TX - .05, T + .05, TZ + .12), V(.1, .06, .01), C('#cfe0ea'), { rot: E(0, -.5, 0) }); busy.push({ x: TX, z: TZ, r: .2 });
    { const x = 1.0, z = 1.6, a = 1.0; b.shape('box', V(x, T + .02, z), V(.22, .06, .11), C('#c8432e'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.cos(a) * .06, T + .08, z - Math.sin(a) * .06), V(.08, .05, .1), C('#c8432e'), { rot: E(0, a, 0) }); busy.push({ x, z, r: .14 }); }
    gente(b, r, 5, () => { const x = r() * 1.6, z = 1.1 + r() * .8; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .1), { at: (x, z) => at(x, z) === 'grass' ? 'grass' : 'forest', keep: .7, y: (x, z) => T + hy(x, z) * .95 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Telar de cintura (rincón de 3) =====================
  // Las tejedoras mandan: tres mujeres sentadas en el patio, cada una con su telar de cintura atado al poste, la
  // tela a medias con sus franjas de colores; el tendedero con los huipiles de Zinacantán, morados con flores
  // bordadas; la casa de adobe con su techo de teja y macetas de flores; árboles sueltos.
  function telar3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10420);
    const W = cunas(T3, lado(T3, TP, (x, z) => Math.hypot(x - .5, z - .87) < .8 ? 'town' : 'grass'));
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 10420, W.piso);
    const busy = [], MOR = ['#7a3aa8', '#8a4ab8', '#6a2a98'], FLOR = ['#e84a8a', '#f2c230', '#3a9a5a', '#2fa3d9', '#f07a3a'];
    // la casa de adobe con su corredor
    const HX = .45, HZ = .25;
    b.shape('box', V(HX, T, HZ), V(.66, .22, .3), C('#d8b890')); b.gable(HX, T + .22, HZ + .05, .72, .46, .12, C('#c0553a'));
    for (const sd of [-1, 0, 1]) b.shape('cyl6', V(HX + sd * .3, T, HZ + .26), V(.014, .22, .014), C('#6a4a30'));
    b.shape('box', V(HX, T, HZ + .152), V(.08, .14, .006), C('#5a3a2a'));
    for (let k = 0; k < 4; k++) { const x = HX - .25 + k * .17; b.shape('cyl12', V(x, T, HZ + .2), V(.03, .04, .03), C('#b8643a')); b.shape('oct1', V(x, T + .06, HZ + .2), V(.035, .03, .035), C(FLOR[k])); }
    busy.push({ x: HX, z: HZ + .08, r: .4 });
    // las tres tejedoras con su telar atado al poste
    const tejedora = (x, z, a, k) => {
      const s = Math.sin(a), c = Math.cos(a), px = x + s * .38, pz = z + c * .38;
      b.shape('cyl6', V(px, T, pz), V(.016, .2, .016), C('#7a5a3a'));
      b.shape('box', V((x + px) / 2, T + .07, (z + pz) / 2), V(.12, .006, .34), C('#f2efe6'), { rot: E(-.15, a, 0) });
      for (let j = 0; j < 5; j++) { const f = .15 + j * .15; b.shape('box', V(x + s * .38 * f, T + .074 + f * .04, z + c * .38 * f), V(.122, .006, .03), C(j % 2 ? MOR[k % 3] : FLOR[(j + k) % 5]), { rot: E(-.15, a, 0) }); }
      for (const sd of [-1, 1]) b.shape('cyl6', V(x + s * .04 + c * sd * .065, T + .07, z + c * .04 - s * sd * .065), V(.006, .006, .006), C('#6a4a30'));
      person(b, x, z, 2, -.02); b.shape('cone8', V(x, T - .02, z), V(.035, .03, .035), C('#1f2a5a'));
      busy.push({ x: (x + px) / 2, z: (z + pz) / 2, r: .22 });
    };
    tejedora(.2, .85, .9, 0); tejedora(.75, 1.0, .3, 1); tejedora(.3, 1.45, 1.3, 2);
    // el tendedero con los huipiles morados bordados
    const L0 = [.95, 1.45], L1 = [1.6, 1.0];
    for (const p of [L0, L1]) b.shape('cyl6', V(p[0], T, p[1]), V(.01, .26, .01), C('#7a5a3a'));
    bar(b, V(L0[0], T + .25, L0[1]), V(L1[0], T + .25, L1[1]), .002, '#5a5a5a');
    for (let k = 0; k < 4; k++) { const f = .15 + k * .23, x = L0[0] + (L1[0] - L0[0]) * f, z = L0[1] + (L1[1] - L0[1]) * f, a = -Math.atan2(L1[1] - L0[1], L1[0] - L0[0]); b.shape('box', V(x, T + .13, z), V(.12, .12, .006), C(MOR[k % 3]), { rot: E(0, a, 0) }); for (let j = 0; j < 3; j++) b.shape('oct1', V(x, T + .16 - j * .035, z), V(.022, .012, .01), C(FLOR[(k + j) % 5])); }
    busyLine(busy, ...L0, ...L1, .1);
    gente(b, r, 4, () => { const x = r() * 1.5, z = .7 + r() * 1.0; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    fill3(b, r, busy, { step: .32, keep: .45, m: .08, test: (x, z) => Math.hypot(x - .5, z - .87) > .8 && r() < mancha(x, z) + .2, plant: (x, z) => { if (r() < .6) pino(b, r, x, z, 1); else encino(b, r, x, z, .9); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Marimba en el parque (rincón de 3) =====================
  // La marimba manda (rehecha 4 dic, «pobre»): bajo el kiosko, la marimba larga de madera con sus teclas y sus tubos
  // resonadores, y los cuatro marimbistas en fila; alrededor bailan las parejas: ellas con el traje de chiapaneca,
  // la falda negra amplia con sus flores bordadas de colores, ellos de blanco; la fuente, los faroles con su
  // guirnalda de focos, el carrito de elotes, el globero, las bancas llenas, los laureles.
  function marimba3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10430);
    const W = cunas(T3, lado(T3, TP, (x, z) => Math.hypot(x - .5, z - .87) < .95 ? 'town' : 'grass'));
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 10430, W.piso);
    const busy = [], KX = .5, KZ = .75, FLOR = ['#e84a8a', '#f2c230', '#3a9a5a', '#2fa3d9', '#f07a3a', '#e8433a'];
    b.shape('cyl12', V(KX, T - .002, KZ + .1), V(.85, .012, .85), C('#ddd3c0'));
    kiosko(b, KX, KZ, 1.45, '#2f6a5a'); busy.push({ x: KX, z: KZ, r: .45 });
    // la marimba con sus teclas y tubos, y los marimbistas
    const MY = T + .1, MZ = KZ;
    for (const sd of [-1, 1]) for (const e of [-1, 1]) b.shape('box', V(KX + sd * .2, MY, MZ + e * .04), V(.014, .1, .014), C('#5a3a22'));
    b.shape('box', V(KX, MY + .1, MZ), V(.48, .025, .11), C('#7a4a28'));
    for (let k = 0; k < 16; k++) { const x = KX - .22 + k * .029; b.shape('box', V(x, MY + .125, MZ), V(.022, .007, .095 - k * .002), C(k % 2 ? '#3a2418' : '#a8784a')); b.shape('cyl6', V(x, MY + .1 - (.08 - k * .003), MZ + .02), V(.008, .08 - k * .003, .008), C('#5a3a22')); }
    for (let k = 0; k < 4; k++) { const x = KX - .18 + k * .12; person(b, x, MZ - .1, k, .1); bar(b, V(x, MY + .085, MZ - .09), V(x + .01, MY + .13, MZ - .03), .003, '#c9926a'); }
    // las parejas bailando: la chiapaneca con su falda bordada y él de blanco
    const pareja = (x, z, a, k) => { const s = Math.sin(a), c = Math.cos(a); b.shape('cone8', V(x, T, z), V(.045, .05, .045), C('#1f1f22')); for (let m = 0; m < 5; m++) { const aa = m * 1.26 + k; b.shape('oct1', V(x + Math.cos(aa) * .035, T + .018, z + Math.sin(aa) * .035), V(.012, .01, .008), C(FLOR[(m + k) % 6])); } b.shape('box', V(x, T + .05, z), V(.03, .03, .02), C('#fbfaf6')); b.shape('oct1', V(x, T + .09, z), V(.012, .012, .012), C('#c9926a')); const px = x + c * .07, pz = z - s * .07; b.shape('cyl6', V(px, T, pz), V(.013, .05, .013), C('#fbfaf6')); b.shape('box', V(px, T + .05, pz), V(.03, .035, .02), C('#fbfaf6')); b.shape('oct1', V(px, T + .095, pz), V(.012, .012, .012), C('#c9926a')); b.shape('cyl12', V(px, T + .103, pz), V(.025, .004, .025), C('#e8d39a')); busy.push({ x, z, r: .08 }); };
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + .2, x = KX + Math.cos(a) * .64, z = KZ + .05 + Math.sin(a) * .6; if (!inT3(x, z, .12)) continue; pareja(x, z, a, k); }
    // la fuente, los faroles con su guirnalda de focos, el carrito de elotes y el globero
    const FX = .5, FZ = 1.65; b.shape('cyl12', V(FX, T, FZ), V(.18, .05, .18), C('#cfc4ae')); b.shape('cyl12', V(FX, T + .002, FZ), V(.15, .052, .15), C('#7fc4d4')); b.shape('cyl12', V(FX, T, FZ), V(.03, .12, .03), C('#cfc4ae')); b.shape('cyl12', V(FX, T + .12, FZ), V(.07, .015, .07), C('#cfc4ae')); busy.push({ x: FX, z: FZ, r: .22 });
    const FAR = [[-.15, .45], [1.15, .45], [1.0, 1.6], [.0, 1.55]];
    for (const [x, z] of FAR) { b.shape('cyl6', V(x, T, z), V(.007, .24, .007), C('#2a2e36')); b.shape('oct1', V(x, T + .25, z), V(.016, .018, .016), C('#fff1b8')); busy.push({ x, z, r: .05 }); }
    for (let i = 0; i < FAR.length; i++) { const [ax, az] = FAR[i], [bx2, bz] = FAR[(i + 1) % FAR.length]; for (let k = 1; k < 7; k++) { const f = k / 7; b.shape('oct1', V(ax + (bx2 - ax) * f, T + .24 - Math.sin(f * Math.PI) * .05, az + (bz - az) * f), V(.009, .009, .009), C(['#fff3b0', '#ffd27a', '#ffb0b0'][k % 3])); } }
    { const x = 1.25, z = 1.0; b.shape('box', V(x, T + .02, z), V(.14, .07, .09), C('#f2efe6')); b.shape('cyl12', V(x, T + .09, z), V(.045, .03, .045), C('#c8c8c0')); humo(b, r, x, T + .13, z, 2); for (const e of [-1, 1]) b.shape('cyl12', V(x + e * .06, T + .02, z), V(.02, .004, .02), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); person(b, x + .1, z, 2); busy.push({ x, z, r: .12 }); }
    globero(b, r, -.15, 1.05);
    for (const [x, z, a] of [[.05, .05, .5], [1.0, .05, -.5]]) if (inT3(x, z, .1)) { banca(b, x, z, a); for (const sd of [-1, 0, 1]) person(b, x + Math.cos(a) * sd * .035, z - Math.sin(a) * sd * .035, Math.floor(r() * 6), .02); busy.push({ x, z, r: .1 }); }
    for (const [x, z] of [[-.3, .8], [1.3, .7], [.85, 2.0]]) if (inT3(x, z, .12)) { laurel(b, x, z, 1.4, r); busy.push({ x, z, r: .17 }); }
    gente(b, r, 10, () => { const x = r() * 1.5, z = .3 + r() * 1.6; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    fill3(b, r, busy, { step: .32, keep: .4, m: .08, test: (x, z) => Math.hypot(x - .5, z - .87) > .95 && r() < mancha(x, z) + .2, plant: (x, z) => { parkTree(b, x, z, 1, r); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Invernaderos de flores (rincón de 3) =====================
  // Los invernaderos mandan (rehecha 4 dic, «pobre»): dos invernaderos grandes de arcos con su plástico blanco
  // arriba y los lados abiertos, y adentro las camas de flores de colores en hileras; afuera los surcos de flores; el
  // empaque con las cubetas llenas de ramos y las mujeres de Zinacantán con su ropa morada bordada y su rebozo
  // amarrando los ramos; la camioneta cargada de flores, el tinaco en su torre; pinos sueltos.
  function flores3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10440);
    const OWN = SIDE('field', 'forest', 'grass', 'town', 'field', 'forest');
    const W = cunas(T3, lado(T3, OWN, () => 'field')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(OWN)), 10440, W.piso);
    const busy = [], FL = ['#e8433a', '#f4a0c0', '#f2c230', '#9b59b6', '#f8f4ea', '#f07a3a'];
    // los invernaderos: arcos de tubo, plástico arriba, camas de flores adentro
    const inver = (x0, z0, a, L, Wd) => {
      const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0);
      for (let k = 0; k <= 5; k++) { const t = -L / 2 + k * L / 5, px = x0 + s * t, pz = z0 + c * t; for (let m = 0; m <= 6; m++) { const aa = Math.PI * m / 6, aa2 = Math.PI * (m + 1) / 6; if (m < 6) bar(b, V(px + c * Math.cos(aa) * Wd / 2, T + Math.sin(aa) * .26, pz - s * Math.cos(aa) * Wd / 2), V(px + c * Math.cos(aa2) * Wd / 2, T + Math.sin(aa2) * .26, pz - s * Math.cos(aa2) * Wd / 2), .005, '#b8bcbc'); } }
      for (let m = 1; m < 5; m++) { const aa = Math.PI * (m + .5) / 6; b.shape('box', V(x0 + c * Math.cos(aa) * Wd / 2 * .95, T + Math.sin(aa) * .25, z0 - s * Math.cos(aa) * Wd / 2 * .95), V(.12, .008, L), C('#f2f6f4'), { rot: E(0, a, Math.PI / 2 - aa) }); }
      for (let m = 0; m < 4; m++) { const u = -Wd * .36 + m * Wd * .24; b.shape('box', V(x0 + c * u, T + .02, z0 - s * u), V(.07, .04, L * .9), C('#7a5a3a'), { rot: R }); for (let k = 0; k < 7; k++) { const t = -L * .4 + k * L * .8 / 6; b.shape('oct1', V(x0 + c * u + s * t, T + .07, z0 - s * u + c * t), V(.03, .025, .045), C(FL[(m + Math.floor(x0 * 3)) % 6])); } }
      person(b, x0 + c * Wd * .12, z0 - s * Wd * .12, 2); busy.push({ x: x0, z: z0, r: Math.max(L, Wd) / 2 + .02 });
    };
    inver(.2, .5, .75, .9, .5); inver(.2 + Math.cos(.75) * .6, .5 - Math.sin(.75) * .6, .75, .8, .5);
    // los surcos de flores afuera
    for (let k = 0; k < 6; k++) { const z = 1.25 + k * .14, x0 = -.1 + k * .04, x1 = .7 - k * .05; if (x1 - x0 > .2) { strip(b, x0, z, x1, z, .09, FL[k % 6], T + .012, .035); strip(b, x0, z + .07, x1, z + .07, .03, '#7a5a3a', T + .003); } }
    busy.push({ x: .3, z: 1.6, r: .45 });
    // el empaque: cubetas con ramos y las mujeres de morado amarrándolos
    const EX = .95, EZ = 1.25;
    b.shape('box', V(EX, T + .05, EZ), V(.3, .012, .14), C('#a07a4a')); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(EX + u * .13, T, EZ + v * .06), V(.01, .05, .01), C('#6e5238'));
    for (let k = 0; k < 6; k++) { const x = EX - .2 + (k % 3) * .1, z = EZ + .17 + Math.floor(k / 3) * .09; b.shape('cyl12', V(x, T, z), V(.03, .05, .03), C(['#2fa3d9', '#e8433a', '#f2c230'][k % 3])); b.shape('oct1', V(x, T + .07, z), V(.04, .035, .04), C(FL[k % 6])); }
    for (const [x, z, k] of [[EX - .08, EZ - .1, 0], [EX + .12, EZ - .1, 1], [EX + .25, EZ + .15, 2]]) { person(b, x, z, 2); b.shape('box', V(x, T + .02, z), V(.032, .04, .026), C(['#6a2a98', '#7a3aa8', '#5a2a88'][k])); b.shape('box', V(x, T + .055, z - .012), V(.034, .03, .006), C('#3a2a6a')); for (let m = 0; m < 3; m++) b.shape('oct1', V(x + (m - 1) * .01, T + .03, z + .014), V(.006, .006, .004), C(FL[m + k])); }
    busy.push({ x: EX, z: EZ, r: .28 });
    // la camioneta cargada y el tinaco en su torre
    const CX = 1.4, CZ = .85, CA = -.5; b.shape('box', V(CX, T + .02, CZ), V(.24, .06, .12), C('#3b6e8f'), { rot: E(0, CA, 0) }); b.shape('box', V(CX + Math.cos(CA) * .07, T + .08, CZ - Math.sin(CA) * .07), V(.08, .05, .11), C('#3b6e8f'), { rot: E(0, CA, 0) }); for (let k = 0; k < 6; k++) b.shape('oct1', V(CX - Math.cos(CA) * (.03 + (k % 3) * .03), T + .1, CZ + Math.sin(CA) * (.03 + (k % 3) * .03) + (k > 2 ? .03 : -.03)), V(.03, .028, .03), C(FL[k])); busy.push({ x: CX, z: CZ, r: .16 });
    { const x = .95, z = .35; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(x + u * .05, T, z + v * .05), V(.012, .3, .012), C('#7a7a7a')); b.shape('cyl12', V(x, T + .3, z), V(.07, .1, .07), C('#2a2a2a')); busy.push({ x, z, r: .1 }); }
    fill3(b, r, busy, { step: .32, keep: .55, m: .08, test: (x, z) => (x > 1.35 || z > 2.0 || z < .1) && r() < mancha(x, z) + .2, plant: (x, z) => { pino(b, r, x, z, 1.15); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Parachicos (rincón de 3) =====================
  // Los parachicos mandan: en la calle de Chiapa de Corzo, los danzantes con su máscara de madera clara, el tocado
  // enorme de ixtle rubio, el sarape de colores y su chinchín en la mano, siguiendo al patrón con su guitarra; el
  // papel picado colgado arriba de la calle, la gente mirando desde los portales.
  function parachicos3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10450);
    const W = cunas(T3, lado(T3, TP, () => 'town'));
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 10450, W.piso);
    const busy = [], SAR = ['#c8352e', '#2f6fb5', '#f2c230', '#3a9a5a', '#e84a8a', '#9b59b6'];
    // la calle y los portales de los lados
    const A0 = [-.2, .3], A1 = [1.4, 1.5];
    strip(b, ...A0, ...A1, .5, '#d8cdb8', T + .003);
    const L = Math.hypot(A1[0] - A0[0], A1[1] - A0[1]), ux = (A1[0] - A0[0]) / L, uz = (A1[1] - A0[1]) / L, nx = -uz, nz = ux, a = -Math.atan2(uz, ux);
    for (const sd of [-1, 1]) for (let t = .25; t < L - .2; t += .5) { const x = A0[0] + ux * t + nx * sd * .45, z = A0[1] + uz * t + nz * sd * .45; if (!inT3(x, z, .18)) continue; const col = ['#f2efe6', '#f6dc98', '#e8945a', '#f4b6c8'][Math.floor(r() * 4)]; b.shape('box', V(x + nx * sd * .08, T, z + nz * sd * .08), V(.42, .24, .18), C(col), { rot: E(0, a, 0) }); b.gable(x + nx * sd * .08, T + .24, z + nz * sd * .08, .45, .24, .07, C('#c0553a'), a); arcos(b, x - ux * .2 - nx * sd * .02, z - uz * .2 - nz * sd * .02, x + ux * .2 - nx * sd * .02, z + uz * .2 - nz * sd * .02, 3, .15, col, true); busy.push({ x, z, r: .22 }); for (let k = 0; k < 2; k++) person(b, x - nx * sd * .12 + ux * (k - .5) * .12, z - nz * sd * .12 + uz * (k - .5) * .12, k + 2); }
    // el papel picado de lado a lado de la calle
    for (let t = .3; t < L; t += .45) { const x0 = A0[0] + ux * t + nx * .3, z0 = A0[1] + uz * t + nz * .3, x1 = A0[0] + ux * t - nx * .3, z1 = A0[1] + uz * t - nz * .3; bar(b, V(x0, T + .3, z0), V(x1, T + .3, z1), .0015, '#5a5a5a'); for (let k = 1; k < 6; k++) { const f = k / 6; b.shape('box', V(x0 + (x1 - x0) * f, T + .27, z0 + (z1 - z0) * f), V(.04, .05, .002), C(SAR[(k + Math.round(t * 3)) % 6]), { rot: E(0, a + Math.PI / 2, 0) }); } }
    // los parachicos: máscara clara, tocado de ixtle, sarape y chinchín
    const parachico = (x, z, k) => {
      b.shape('cyl6', V(x, T, z), V(.016, .05, .016), C('#1f1f22'));
      b.shape('box', V(x, T + .045, z), V(.05, .045, .03), C(SAR[k % 6]), { rot: E(0, a, 0) }); for (let j = 0; j < 3; j++) b.shape('box', V(x, T + .05 + j * .013, z), V(.052, .005, .032), C(SAR[(k + j + 2) % 6]), { rot: E(0, a, 0) });
      b.shape('box', V(x, T + .095, z), V(.024, .028, .02), C('#f2dcc0'), { rot: E(0, a, 0) });
      b.shape('oct1', V(x, T + .135, z), V(.055, .05, .05), C('#e8c878'), { sway: .3 });
      b.shape('oct1', V(x + .03, T + .06, z), V(.012, .016, .012), C('#c8a040'));
    };
    for (let k = 0; k < 7; k++) { const t = .5 + k * .16, x = A0[0] + ux * t + nx * (k % 2 ? .1 : -.1), z = A0[1] + uz * t + nz * (k % 2 ? .1 : -.1); parachico(x, z, k); }
    { const t = 1.75, x = A0[0] + ux * t, z = A0[1] + uz * t; person(b, x, z, 0); b.shape('box', V(x, T + .095, z), V(.024, .028, .02), C('#f2dcc0')); b.shape('ico1', V(x + .03, T + .055, z), V(.022, .025, .012), C('#a0642a'), { rot: E(0, a, .4) }); }
    gente(b, r, 6, () => { const t = r() * L, s = r() < .5 ? -1 : 1, x = A0[0] + ux * t + nx * s * .22, z = A0[1] + uz * t + nz * s * .22; return inT3(x, z, .15) ? [x, z] : null; });
    fill3(b, r, busy, { step: .32, keep: .35, m: .08, test: (x, z) => Math.abs((x - A0[0]) * nx + (z - A0[1]) * nz) > .7 && r() < mancha(x, z) + .2, plant: (x, z) => { if (r() < .4) palm(b, x, T, z, 1.2, r); else parkTree(b, x, z, 1, r); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }


  return {
    chis_sumidero7: { name: 'Cañón del Sumidero · 7', cells: FLOWER7, make: sumidero7 },
    chis_palenque7: { name: 'Palenque · 7', cells: FLOWER7, make: palenque7 },
    chis_aguaazul7: { name: 'Cascadas de Agua Azul · 7', cells: FLOWER7, make: aguaazul7 },
    chis_misolha7: { name: 'Misol-Ha · 7', cells: FLOWER7, make: misolha7 },
    chis_montebello7: { name: 'Lagos de Montebello · 7', cells: FLOWER7, make: montebello7 },
    chis_catedral7: { name: 'Catedral de San Cristóbal · 7', cells: FLOWER7, make: catedral7 },
    chis_bonampak7: { name: 'Bonampak · 7', cells: FLOWER7, make: bonampak7 },
    chis_yaxchilan7: { name: 'Yaxchilán · 7', cells: FLOWER7, make: yaxchilan7 },
    chis_tonina7: { name: 'Toniná · 7', cells: FLOWER7, make: tonina7 },
    chis_chiflon7: { name: 'El Chiflón · 7', cells: FLOWER7, make: chiflon7 },
    chis_pila7: { name: 'La Pila de Chiapa de Corzo · 7', cells: FLOWER7, make: pila7 },
    chis_chamula7: { name: 'San Juan Chamula · 7', cells: FLOWER7, make: chamula7 },
    chis_sima7: { name: 'Sima de las Cotorras · 7', cells: FLOWER7, make: sima7 },
    chis_arco7: { name: 'Arco del Tiempo · 7', cells: FLOWER7, make: arco7 },
    chis_tacana7: { name: 'Volcán Tacaná · 7', cells: FLOWER7, make: tacana7 },
    chis_finca3: { name: 'Finca cafetalera · 3', cells: T3, make: finca3 },
    chis_ambar3: { name: 'Ámbar de Simojovel · 3', cells: T3, make: ambar3 },
    chis_telar3: { name: 'Telar de cintura · 3', cells: T3, make: telar3 },
    chis_marimba3: { name: 'Marimba en el parque · 3', cells: T3, make: marimba3 },
    chis_flores3: { name: 'Invernaderos de flores · 3', cells: T3, make: flores3 },
    chis_parachicos3: { name: 'Parachicos · 3', cells: T3, make: parachicos3 },
  };
}
