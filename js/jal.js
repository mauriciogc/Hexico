// Un solo archivo por estado (4 dic): aquí están todas las joyas y rincones de Jalisco, hechos a mano (joyas de 7,
// rincones de 3; ids de estados-piezas.js con su huella: jal_agavero7, jal_tequilera3…). Con la vara de los «me
// encanta» (Teatro Juárez, Garibaldi, el Ángel): el monumento manda, grande y con mucho detalle propio, y la pieza va
// llena —plazas con sus hileras de árboles, kiosko, gente en grupos, puestos, calles— sin relleno diminuto y sin
// marcar la orilla (lado(), mancha, nada de cordón de casas en el borde). Herramientas comunes en mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { palm, foam, fir, cow } from './decor-mx.js';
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
// la cantera amarilla rosada de Guadalajara
const CANT = '#e8d6b4', CANT2 = '#d8c49e', CANT3 = '#cdb892', OSCURO = '#3a2e26';
const TIERRA = ['#b8643a', '#a85a34', '#c06e44']; // la tierra roja de los Altos y de Tequila
const AZUL = ['#6a9ab0', '#5f8fa6', '#74a4b8'];
const CASAS = ['#f2efe6', '#f6dc98', '#e8945a', '#f4b6c8', '#a6d8a0', '#7fc4d4', '#f2c230'];
const COLOR = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#e84a8a', '#9b59b6'];

export function jalPiezas(K) {
  const { T, mesh, floorBlend, person, strip, parkTree, jacaranda } = K;
  const { inF, hits, outerOf, grove, busyLine, humo, seg, bed, banca, iglesia, laurel, kiosko, fuente, stall, arcos, lights,
    mariachi, mariachiGroup, globero, carA, T3, inT3, out3, fill3, gente, cunas, puntos, puntos3, YW, YB, sombrilla, conMar,
    mancha, ondula, lado, lancha, pelicano, cayuco } = manoKit(K);

  // ---------- reusables de Jalisco ----------
  // agave azul: la roseta de pencas azules
  const agave = (b, x, z, s = 1, y = T) => { for (let k = 0; k < 9; k++) { const a = k * .7 + (k > 4 ? .35 : 0), t = k > 4 ? .35 : .7; b.shape('cone4', V(x + Math.cos(a) * .012 * s, y, z + Math.sin(a) * .012 * s), V(.018 * s, (k > 4 ? .1 : .12) * s, .018 * s), C(AZUL[k % 3]), { rot: E(Math.sin(a) * t, 0, -Math.cos(a) * t) }); } };
  // casa de pueblo: muro de color con zoclo, puerta, ventana y techo de teja (a dos aguas o inclinado de la sierra)
  const casaTeja = (b, r, x, z, rot, { w = .24, h = .15, d = .2, col = null, y = T, alto = .09 } = {}) => {
    const R = E(0, rot, 0), s = Math.sin(rot), c = Math.cos(rot), cl = col || CASAS[Math.floor(r() * CASAS.length)];
    b.shape('box', V(x, y, z), V(w, h, d), C(cl), { rot: R }); b.shape('box', V(x, y, z), V(w + .004, .03, d + .004), C('#a8432e'), { rot: R });
    b.gable(x, y + h, z, w + .04, d + .05, alto, C('#b8553a'), rot);
    b.shape('box', V(x + s * (d / 2 + .002), y, z + c * (d / 2 + .002)), V(.04, .09, .004), C('#5a3a2a'), { rot: R });
    b.shape('box', V(x + s * (d / 2 + .002) + c * w * .28, y + .06, z + c * (d / 2 + .002) - s * w * .28), V(.04, .045, .004), C('#3e5a6a'), { rot: R });
  };
  // calandria: el carruaje de caballo de Guadalajara
  const calandria = (b, x, z, a) => {
    const c = Math.cos(a), s = Math.sin(a), R = E(0, a, 0);
    b.shape('box', V(x, T + .03, z), V(.06, .04, .09), C('#2a2a2a'), { rot: R }); b.shape('box', V(x - s * .015, T + .07, z - c * .015), V(.064, .006, .06), C('#2a2a2a'), { rot: R });
    for (const sd of [-1, 1]) b.shape('cyl12', V(x + c * sd * .034, T, z - s * sd * .034), V(.028, .004, .028), C('#e8c860'), { rot: E2(0, a, Math.PI / 2) });
    b.shape('box', V(x + s * .1, T, z + c * .1), V(.024, .055, .07), C('#f2efe6'), { rot: R }); b.shape('box', V(x + s * .14, T + .045, z + c * .14), V(.016, .035, .035), C('#f2efe6'), { rot: E(-.5, a, 0) });
    person(b, x, z, 0, .05);
  };
  // fuente de chorros: la pila rectangular con su agua y los chorros
  const chorros = (b, x, z, w, d, n = 5) => { b.shape('box', V(x, T, z), V(w + .06, .05, d + .06), C(CANT2)); b.shape('box', V(x, T + .002, z), V(w, .05, d), C('#7fc4d4')); for (let k = 0; k < n; k++) { const u = -w / 2 + (k + .5) * w / n; b.shape('cone4', V(x + u, T + .05, z), V(.012, .1, .012), C('#e8f6f8')); } };
  // orilla suelta: árboles en manchones, más ralos junto al contorno
  const orilla = (b, r, busy, test, plant, { keep = .5, step = .32, m = .08 } = {}) => grove(b, r, busy, { step, keep, m, test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: (x, z) => { plant(x, z); busy.push({ x, z, r: .13 }); } });

  // ===================== Paisaje agavero =====================
  // Las hileras mandan: el campo de agave azul en hileras perfectas sobre la tierra roja, en parcelas que siguen la
  // loma, con sus bordos; los jimadores con su coa, el montón de piñas jimadas y la camioneta cargándolas; al fondo
  // el volcán de Tequila, verde y oscuro; un mezquite solo en medio del campo; arriba, la vieja destilería con su
  // chacuaco humeando y sus casas.
  function agavero7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10500);
    const W = cunas(FLOWER7, lado(FLOWER7, CAMPO, (x, z) => z < -1.1 && x > -.4 ? 'town' : 'field')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => CAMPO(k)), 10500, W.piso);
    const busy = [];
    // el volcán de Tequila al fondo a la izquierda
    const LOM = [[-1.25, -1.15, .95, .7, .75, '#4f6a3e'], [-1.6, -.5, .55, .45, .3, '#5a7444'], [-.55, -1.6, .55, .4, .32, '#5a7444']];
    for (const [x, z, rx, rz, h, col] of LOM) b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C(col));
    b.shape('cone8', V(-1.25, T + .5, -1.15), V(.32, .4, .26), C('#46603a')); b.shape('cyl12', V(-1.25, T + .88, -1.15), V(.07, .02, .06), C('#3a4a30'));
    const hy = (x, z) => { let m = 0; for (const [lx, lz, rx, rz, h] of LOM) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
    busy.push({ x: -1.25, z: -1.15, r: .7 });
    // la destilería vieja arriba: casco, hornos, el chacuaco humeando y casas
    const DX = .55, DZ = -1.6;
    b.shape('box', V(DX, T, DZ), V(.6, .2, .3), C(CANT)); b.gable(DX, T + .2, DZ, .64, .34, .1, C('#a8432e'));
    for (let k = 0; k < 3; k++) b.shape('box', V(DX - .2 + k * .2, T, DZ + .152), V(.07, .12, .006), C('#5a3a2a'));
    b.shape('cyl12', V(DX + .45, T, DZ - .05), V(.06, .62, .06), C('#b8643a')); b.shape('cyl12', V(DX + .45, T + .62, DZ - .05), V(.075, .03, .075), C('#a8583a')); humo(b, r, DX + .45, T + .67, DZ - .05, 4);
    for (const [x, z, a] of [[DX - .55, DZ + .05, .2], [DX + .25, DZ + .4, -.3], [DX + .85, DZ + .35, -.5]]) if (inF(x, z, .25)) { casaTeja(b, r, x, z, a); busy.push({ x, z, r: .15 }); }
    busy.push({ x: DX, z: DZ, r: .4 }, { x: DX + .45, z: DZ - .05, r: .1 });
    // las parcelas de agave en hileras sobre tierra roja, con su bordo
    const ang = .25, ca = Math.cos(ang), sa = Math.sin(ang);
    const PARC = [[-.35, .3, 1.1, .9], [.95, .35, .9, .9], [-.2, 1.5, 1.2, .7], [1.05, 1.45, .8, .55], [-1.45, .75, .6, .85]];
    for (const [px, pz, w, d] of PARC) {
      b.shape('box', V(px, T - .006, pz), V(w + .06, .014, d + .06), C('#d2c4a0'), { rot: E(0, -ang, 0) });
      b.shape('box', V(px, T - .004, pz), V(w, .014, d), C(TIERRA[Math.floor(px * 3 + 9) % 3]), { rot: E(0, -ang, 0) });
      for (let u = -w / 2 + .1; u < w / 2 - .05; u += .2) for (let v = -d / 2 + .09; v < d / 2 - .04; v += .17) { const x = px + u * ca - v * sa, z = pz + u * sa + v * ca; if (!inF(x, z, .08) || hits(busy, x, z)) continue; agave(b, x, z, 1.25 + r() * .2); }
    }
    // un camino de tierra entre las parcelas
    strip(b, -2.0, 1.05, 2.0, 1.0, .14, '#c8a878', T + .004); strip(b, .35, -1.2, .35, 2.2, .12, '#c8a878', T + .004);
    // los jimadores con su coa, el montón de piñas y la camioneta
    const JX = .35, JZ = .95;
    for (let k = 0; k < 12; k++) b.shape('ico1', V(JX + .2 + (k % 4) * .06, T + .03 + Math.floor(k / 4) * .04, JZ - .1 + (k % 2) * .05), V(.04, .035, .04), C(k % 3 ? '#e8dcb0' : '#d8c890'));
    for (const [x, z, i] of [[JX - .3, JZ - .25, 2], [JX + .5, JZ - .4, 4], [JX - .6, JZ + .55, 0]]) { person(b, x, z, i); b.shape('cyl12', V(x, T + .062, z), V(.03, .005, .03), C('#e8d39a')); bar(b, V(x + .02, T + .05, z), V(x + .06, T - .005, z + .04), .003, '#8a8a80'); b.shape('cyl12', V(x + .065, T, z + .045), V(.018, .004, .018), C('#c8c8c0'), { rot: E(.4, 0, 0) }); }
    { const x = JX + .7, z = JZ + .05, a = Math.PI / 2; b.shape('box', V(x, T + .03, z), V(.26, .08, .13), C('#e8e4da'), { rot: E(0, a, 0) }); b.shape('box', V(x, T + .11, z + .08), V(.12, .06, .12), C('#e8e4da'), { rot: E(0, a, 0) }); for (let k = 0; k < 6; k++) b.shape('ico1', V(x - .04 + (k % 2) * .06, T + .14, z - .08 + Math.floor(k / 2) * .045), V(.035, .03, .035), C('#e8dcb0')); }
    busy.push({ x: JX + .4, z: JZ, r: .3 });
    // el mezquite solo
    { const x = 1.55, z = .9, o = b.role; b.role = 2.4; b.shape('trunk', V(x, T, z), V(.022, .2, .022), C('#6a5038'), { rot: E(.2, 0, .15) }); b.shape('oct1', V(x + .02, T + .23, z), V(.24, .07, .2), C('#7a9a4a'), { sway: .4 }); b.role = o; }
    g.add(mesh(b));
    return g;
  }

  // ===================== Catedral de Guadalajara =====================
  // Las agujas mandan: la catedral de cantera con su fachada de tres puertas y sus dos torres que rematan en agujas
  // amarillas de azulejo, la cúpula atrás; enfrente la Plaza de Armas con su kiosko de hierro, las jacarandas en
  // flor y las bancas; a un lado el Palacio de Gobierno con sus arcos, al otro la Rotonda de columnas; la calandria
  // esperando, la gente, el globero y los faroles.
  function catedral7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10510);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10510, W.piso);
    const busy = [];
    // la nave y la cúpula
    const NX = 0, NZ = -1.15;
    b.shape('box', V(NX, T, NZ), V(.8, .44, 1.0), C(CANT)); b.shape('box', V(NX, T + .44, NZ), V(.84, .03, 1.04), C(CANT2));
    for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) b.shape('box', V(NX + sd * .402, T + .2, NZ - .35 + k * .23), V(.006, .16, .06), C('#5f7385'));
    b.shape('cyl12', V(NX, T + .47, NZ - .2), V(.2, .14, .2), C(CANT)); b.shape('ico2', V(NX, T + .61, NZ - .2), V(.2, .2, .2), C('#f2c230')); b.shape('cyl12', V(NX, T + .79, NZ - .2), V(.05, .08, .05), C(CANT)); b.shape('cone8', V(NX, T + .87, NZ - .2), V(.05, .08, .05), C('#f2c230'));
    // la fachada: tres puertas, columnas, el frontón y el reloj
    const FZ = NZ + .52, FW = .82;
    b.shape('box', V(NX, T, FZ), V(FW, .58, .1), C(CANT));
    for (let k = 0; k < 3; k++) { const x = NX - .25 + k * .25, h = k === 1 ? .26 : .2; b.shape('box', V(x, T, FZ + .052), V(.1, h, .006), C('#5a3a2a')); b.shape('cyl12', V(x, T + h, FZ + .052), V(.05, .006, .05), C('#5a3a2a'), { rot: E(Math.PI / 2, 0, 0) }); }
    for (let k = 0; k < 6; k++) { const x = NX - .36 + k * .144; b.shape('cyl12', V(x, T, FZ + .065), V(.018, .5, .018), C(CANT2)); }
    b.shape('box', V(NX, T + .5, FZ + .06), V(FW + .02, .04, .03), C(CANT3));
    b.shape('cone4', V(NX, T + .58, FZ), V(.5, .2, .1), C(CANT)); b.shape('cyl12', V(NX, T + .64, FZ + .052), V(.04, .006, .04), C('#fbfaf4'), { rot: E(Math.PI / 2, 0, 0) });
    // las dos torres con sus agujas amarillas de azulejo
    for (const sd of [-1, 1]) {
      const x = NX + sd * (FW / 2 + .1), z = FZ - .04;
      b.shape('box', V(x, T, z), V(.22, .58, .22), C(CANT)); b.shape('box', V(x, T + .58, z), V(.25, .03, .25), C(CANT2));
      b.shape('box', V(x, T + .61, z), V(.18, .22, .18), C(CANT)); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(x + u * .091, T + .65, z + v * .091), V(v ? .07 : .004, .14, u ? .07 : .004), C(OSCURO));
      b.shape('box', V(x, T + .83, z), V(.2, .025, .2), C(CANT2));
      for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cone4', V(x + u * .08, T + .855, z + v * .08), V(.03, .12, .03), C('#f2c230'));
      b.shape('cone8', V(x, T + .855, z), V(.12, .7, .12), C('#f2c230'));
      for (let k = 0; k < 5; k++) { const yy = T + .9 + k * .11, rr = .105 * (1 - (k * .11 + .05) / .7); for (let m = 0; m < 6; m++) { const a = m / 6 * 6.283 + k * .5; b.shape('box', V(x + Math.cos(a) * rr, yy, z + Math.sin(a) * rr), V(.022, .03, .006), C(k % 2 ? '#2f5fa8' : '#fbfaf4'), { rot: E(0, -a + Math.PI / 2, 0) }); } }
      b.shape('box', V(x, T + 1.55, z), V(.008, .07, .008), C('#3a3a3a')); b.shape('box', V(x, T + 1.59, z), V(.035, .008, .008), C('#3a3a3a'));
    }
    busy.push({ x: NX, z: NZ, r: .75 }, { x: NX, z: FZ + .05, r: .6 });
    // el atrio con su reja
    const AZ = FZ + .25; b.shape('box', V(NX, T, AZ), V(1.4, .03, .32), C('#e2d8c4')); for (let k = 0; k < 15; k++) b.shape('box', V(NX - .7 + k * .1, T + .03, AZ + .16), V(.006, .08, .006), C('#2a2a2a')); bar(b, V(NX - .7, T + .1, AZ + .16), V(NX + .7, T + .1, AZ + .16), .004, '#2a2a2a');
    // la Plaza de Armas: el kiosko de hierro, las jacarandas, las bancas, los faroles
    const PZ = 1.05;
    b.shape('box', V(0, T - .002, PZ), V(1.9, .012, 1.3), C('#ddd3c0'));
    kiosko(b, 0, PZ, 1.3, '#3a6a5a'); busy.push({ x: 0, z: PZ, r: .4 });
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const x = -.8 + i * .4, z = PZ + s * .5; if (Math.abs(x) < .3) continue; jacaranda(b, x, z, 1.2, r); busy.push({ x, z, r: .13 }); }
    for (const [x, z] of [[-.7, PZ], [.7, PZ]]) { b.shape('box', V(x, T, z), V(.12, .16, .12), C(CANT2)); b.shape('cyl6', V(x, T + .16, z), V(.03, .14, .03), C('#4f6a5a')); b.shape('oct1', V(x, T + .32, z), V(.03, .035, .03), C('#4f6a5a')); busy.push({ x, z, r: .1 }); }
    for (const [x, z, a] of [[-.35, PZ - .3, 0], [.35, PZ - .3, 0], [-.35, PZ + .3, 0], [.35, PZ + .3, 0]]) { banca(b, x, z, a); person(b, x, z, Math.floor(r() * 6), .02); }
    for (const [x, z] of [[-.95, PZ - .6], [.95, PZ - .6], [-.95, PZ + .6], [.95, PZ + .6]]) { b.shape('cyl6', V(x, T, z), V(.007, .2, .007), C('#2a2e36')); for (const e of [-1, 1]) b.shape('oct1', V(x + e * .03, T + .2, z), V(.014, .016, .014), C('#fff1b8')); }
    globero(b, r, .55, PZ + .75); calandria(b, -1.05, .25, 0); calandria(b, -1.25, .3, .1);
    // el Palacio de Gobierno de arcos, a la derecha, y la Rotonda de columnas a la izquierda
    const GX = 1.45, GZ = .25;
    b.shape('box', V(GX + .08, T, GZ), V(.3, .42, 1.1), C(CANT)); b.shape('box', V(GX + .08, T + .42, GZ), V(.32, .04, 1.12), C(CANT2));
    arcos(b, GX - .08, GZ - .5, GX - .08, GZ + .5, 6, .2, CANT, true); for (let k = 0; k < 6; k++) b.shape('box', V(GX - .072, T + .28, GZ - .42 + k * .17), V(.006, .09, .07), C('#5f7385'));
    b.shape('box', V(GX - .06, T + .46, GZ), V(.03, .1, .25), C(CANT2)); b.shape('cyl12', V(GX - .075, T + .51, GZ), V(.04, .006, .04), C('#fbfaf4'), { rot: E(0, 0, Math.PI / 2) });
    busy.push({ x: GX, z: GZ, r: .3 }, { x: GX, z: GZ - .4, r: .2 }, { x: GX, z: GZ + .4, r: .2 });
    const RX = -1.35, RZ = -.45;
    b.shape('cyl12', V(RX, T, RZ), V(.42, .04, .42), C('#e2d8c4'));
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; b.shape('cyl12', V(RX + Math.cos(a) * .34, T + .04, RZ + Math.sin(a) * .34), V(.025, .3, .025), C(CANT2)); b.shape('box', V(RX + Math.cos(a) * .34, T + .34, RZ + Math.sin(a) * .34), V(.06, .03, .06), C(CANT3)); }
    for (let k = 0; k < 10; k++) { const a = (k + .5) / 10 * 6.283; b.shape('box', V(RX + Math.cos(a) * .34, T + .34, RZ + Math.sin(a) * .34), V(.2, .03, .04), C(CANT3), { rot: E(0, -a + Math.PI / 2, 0) }); }
    busy.push({ x: RX, z: RZ, r: .45 });
    gente(b, r, 36, () => { const x = -1.3 + r() * 2.6, z = AZ + .1 + r() * 1.8; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => z < -1.6 || Math.abs(x) > 1.8, (x, z) => jacaranda(b, x, z, 1.1, r), { keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Hospicio Cabañas =====================
  // La cúpula manda: el edificio neoclásico largo y bajo con su pórtico de columnas al frente y, al centro, la gran
  // cúpula sobre su tambor de ventanas con la linternilla; el techo con sus patios abiertos con naranjos; enfrente
  // la Plaza Tapatía con sus fuentes de chorros, las esculturas de bronce de la Inmolación de Quetzalcóatl, sus
  // jardineras, la gente y los puestos; jacarandas sueltas.
  function cabanas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10520);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10520, W.piso);
    const busy = [];
    // el edificio: cuerpo largo y bajo con sus alas y los patios abiertos
    const HX = 0, HZ = -.95, HW = 2.4, HD = 1.05, HH = .3;
    b.shape('box', V(HX, T, HZ), V(HW, HH, HD), C(CANT)); b.shape('box', V(HX, T + HH, HZ), V(HW + .03, .03, HD + .03), C(CANT2));
    for (const [u, v] of [[-.8, -.2], [-.45, .15], [.45, .15], [.8, -.2], [-.8, .25], [.8, .25], [-.45, -.28], [.45, -.28]]) { const x = HX + u, z = HZ + v; b.shape('box', V(x, T + HH + .005, z), V(.24, .03, .2), C('#c8e0a8')); b.shape('box', V(x, T + HH + .01, z), V(.2, .02, .16), C('#6a8a4a')); for (let k = 0; k < 2; k++) b.shape('oct1', V(x - .05 + k * .1, T + HH + .05, z), V(.04, .04, .04), C('#5a8a3e')); for (let k = 0; k < 2; k++) b.shape('oct1', V(x - .05 + k * .1, T + HH + .06, z + .02), V(.01, .01, .01), C('#f07a1a')); }
    for (let k = 0; k < 14; k++) { const x = HX - HW * .46 + k * HW * .92 / 13; if (Math.abs(x - HX) < .35) continue; b.shape('box', V(x, T + .1, HZ + HD / 2 + .002), V(.06, .12, .006), C('#5f7385')); }
    // el pórtico de columnas al centro y el frontón
    const PZ = HZ + HD / 2;
    b.shape('box', V(HX, T, PZ + .1), V(.66, .04, .22), C(CANT2));
    for (let k = 0; k < 6; k++) b.shape('cyl12', V(HX - .27 + k * .108, T + .04, PZ + .17), V(.022, .36, .022), C('#f2ead8'));
    b.shape('box', V(HX, T + .4, PZ + .1), V(.66, .06, .22), C(CANT2)); b.shape('cone4', V(HX, T + .46, PZ + .1), V(.46, .14, .2), C(CANT));
    b.shape('box', V(HX, T + .04, PZ + .002), V(.16, .22, .006), C('#5a3a2a'));
    // la gran cúpula sobre su tambor de ventanas
    const DZ = HZ - .05;
    b.shape('cyl12', V(HX, T + HH, DZ), V(.34, .26, .34), C(CANT));
    for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; b.shape('box', V(HX + Math.cos(a) * .342, T + HH + .08, DZ + Math.sin(a) * .342), V(.05, .12, .006), C('#5f7385'), { rot: E(0, -a + Math.PI / 2, 0) }); b.shape('box', V(HX + Math.cos(a + .26) * .345, T + HH + .03, DZ + Math.sin(a + .26) * .345), V(.03, .22, .02), C(CANT2), { rot: E(0, -a + Math.PI / 2, 0) }); }
    b.shape('cyl12', V(HX, T + HH + .26, DZ), V(.37, .03, .37), C(CANT2));
    b.shape('ico2', V(HX, T + HH + .27, DZ), V(.33, .36, .33), C('#d8d0c0'));
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; bar(b, V(HX + Math.cos(a) * .32, T + HH + .3, DZ + Math.sin(a) * .32), V(HX + Math.cos(a) * .06, T + HH + .6, DZ + Math.sin(a) * .06), .01, '#c8c0ae'); }
    b.shape('cyl12', V(HX, T + HH + .6, DZ), V(.07, .12, .07), C(CANT)); b.shape('ico1', V(HX, T + HH + .72, DZ), V(.07, .06, .07), C('#d8d0c0')); b.shape('box', V(HX, T + HH + .78, DZ), V(.008, .08, .008), C('#3a3a3a'));
    busy.push({ x: HX, z: HZ, r: .3 }); busyLine(busy, HX - HW / 2 + .2, HZ, HX + HW / 2 - .2, HZ, .55); busy.push({ x: HX, z: PZ + .15, r: .38 });
    // la Plaza Tapatía: las fuentes de chorros, las esculturas de bronce, jardineras, gente y puestos
    const QZ = .75;
    b.shape('box', V(0, T - .002, QZ), V(2.6, .012, 1.4), C('#e2d8c4'));
    chorros(b, -.75, QZ - .1, .5, .22, 6); chorros(b, .75, QZ - .1, .5, .22, 6); busy.push({ x: -.75, z: QZ - .1, r: .3 }, { x: .75, z: QZ - .1, r: .3 });
    // la Inmolación de Quetzalcóatl: las cinco piezas de bronce altas y la llama en espiral
    const QX = 0, QQ = QZ + .35;
    b.shape('cyl12', V(QX, T, QQ), V(.34, .03, .34), C(CANT2));
    for (let k = 0; k < 4; k++) { const a = k / 4 * 6.283 + .4; bar(b, V(QX + Math.cos(a) * .25, T + .03, QQ + Math.sin(a) * .25), V(QX + Math.cos(a) * .14, T + .58, QQ + Math.sin(a) * .14), .022, '#6a5a40', .012); b.shape('oct1', V(QX + Math.cos(a) * .14, T + .6, QQ + Math.sin(a) * .14), V(.03, .04, .03), C('#6a5a40')); }
    for (let k = 0; k < 8; k++) { const a = k * .8; b.shape('box', V(QX + Math.cos(a) * .05, T + .08 + k * .07, QQ + Math.sin(a) * .05), V(.06, .05, .02), C('#7a6a4a'), { rot: E(0, -a, .3) }); }
    busy.push({ x: QX, z: QQ, r: .38 });
    for (const [x, z] of [[-1.2, QZ + .4], [1.2, QZ + .4], [-1.0, QZ + .85], [1.0, QZ + .85]]) { bed(b, x, z, .34, .2); jacaranda(b, x, z, 1.1, r); busy.push({ x, z, r: .2 }); }
    for (let k = 0; k < 3; k++) { const x = -.45 + k * .45, z = QZ + .95; stall(b, x, z, 0, COLOR[k + 1]); person(b, x, z - .1, k); busy.push({ x, z, r: .12 }); }
    for (const [x, z] of [[-.4, QZ - .4], [.4, QZ - .4]]) banca(b, x, z, 0);
    gente(b, r, 32, () => { const x = -1.4 + r() * 2.8, z = PZ + .25 + r() * 1.6; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => z < -1.55 || Math.abs(x) > 1.6, (x, z) => jacaranda(b, x, z, 1.0, r), { keep: .4 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Teatro Degollado =====================
  // El pórtico manda: la fachada de cantera con sus dieciséis columnas corintias altas y el frontón con el relieve
  // de Apolo y las musas, sobre su escalinata; el cuerpo del teatro con sus ventanas y el techo; enfrente la Plaza de
  // la Liberación, larga, con su fuente de chorros, las letras de jardinera, las bancas y la gente; a los lados
  // palacios de cantera y la catedral asomando; jacarandas.
  function degollado7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10530);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10530, W.piso);
    const busy = [];
    const X = 0, Z = -1.0, WD = 1.35, D = .95, H = .5, FZ = Z + D / 2;
    // el cuerpo del teatro
    b.shape('box', V(X, T + .12, Z), V(WD, H, D), C(CANT)); b.shape('box', V(X, T + .12 + H, Z), V(WD + .03, .04, D + .03), C(CANT2));
    b.shape('box', V(X, T + .16 + H, Z - .1), V(WD * .7, .16, D * .6), C(CANT)); b.gable(X, T + .32 + H, Z - .1, WD * .72, D * .62, .12, C('#8a8a86'));
    for (let k = 0; k < 5; k++) for (const sd of [-1, 1]) b.shape('box', V(X + sd * (WD / 2 + .002), T + .3, Z - .35 + k * .17), V(.006, .14, .07), C('#5f7385'));
    // la escalinata
    for (let i = 0; i < 4; i++) b.shape('box', V(X, T, FZ + .38 - i * .07), V(WD * .95 - i * .02, .03 + i * .03, .09), C(i % 2 ? '#d8ccb4' : '#e2d6be'));
    // el pórtico: dieciséis columnas corintias, entablamento, el frontón con su relieve
    for (let k = 0; k < 16; k++) { const x = X - WD * .45 + k * WD * .9 / 15; b.shape('box', V(x, T + .12, FZ + .17), V(.06, .03, .06), C(CANT2)); b.shape('cyl12', V(x, T + .15, FZ + .17), V(.024, H - .02, .024), C('#f2e8d4')); b.shape('box', V(x, T + .11 + H, FZ + .17), V(.06, .04, .06), C(CANT3)); }
    b.shape('box', V(X, T + .15 + H, FZ + .1), V(WD, .08, .22), C(CANT2));
    for (let k = 0; k < 28; k++) b.shape('box', V(X - WD * .48 + k * WD * .96 / 27, T + .17 + H, FZ + .213), V(.016, .03, .004), C('#b8a888'));
    b.shape('cone4', V(X, T + .23 + H, FZ + .1), V(WD * .72, .26, .2), C(CANT));
    for (let k = 0; k < 9; k++) { const x = X - .36 + k * .09, h = .06 + (1 - Math.abs(k - 4) / 4) * .1; b.shape('cyl6', V(x, T + .25 + H, FZ + .175), V(.016, h, .016), C('#cbb994')); b.shape('oct1', V(x, T + .25 + H + h, FZ + .175), V(.013, .013, .013), C('#cbb994')); }
    b.shape('box', V(X, T + .48 + H, FZ + .1), V(.06, .08, .06), C(CANT2)); b.shape('cone8', V(X, T + .56 + H, FZ + .1), V(.03, .08, .03), C('#4f6a5a'));
    for (let k = 0; k < 5; k++) b.shape('box', V(X - .3 + k * .15, T + .15, FZ + .002), V(.08, .22, .006), C('#5a3a2a'));
    busy.push({ x: X, z: Z, r: .1 }); busyLine(busy, X - WD / 2, Z + .15, X + WD / 2, Z + .15, .6);
    gente(b, r, 12, () => [X + (r() - .5) * WD * .8, FZ + .25 + r() * .2, .09]);
    // la Plaza de la Liberación: la fuente de chorros larga, jardineras, bancas, faroles, gente
    const PZ = .95;
    b.shape('box', V(0, T - .002, PZ), V(2.4, .012, 1.5), C('#e2d8c4'));
    chorros(b, 0, PZ - .05, 1.1, .26, 9); busy.push({ x: 0, z: PZ - .05, r: .6 });
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const x = -1.05 + i * .7, z = PZ + s * .45; bed(b, x, z, .4, .18); for (let k = 0; k < 2; k++) b.shape('oct1', V(x - .1 + k * .2, T + .05, z), V(.07, .04, .05), C(k ? '#e84a8a' : '#f2c230')); busy.push({ x, z, r: .2 }); }
    for (let i = 0; i < 5; i++) { const x = -1.0 + i * .5; banca(b, x, PZ + .2, 0); person(b, x, PZ + .2, i, .02); }
    for (const [x, z] of [[-1.3, PZ - .3], [1.3, PZ - .3], [-1.2, PZ + .7], [1.2, PZ + .7]]) { b.shape('cyl6', V(x, T, z), V(.007, .2, .007), C('#2a2e36')); for (const e of [-1, 1]) b.shape('oct1', V(x + e * .03, T + .2, z), V(.014, .016, .014), C('#fff1b8')); }
    globero(b, r, -.6, PZ + .75); calandria(b, 1.45, PZ + .45, -.4);
    // palacios de cantera a los lados, con sus arcos
    for (const sd of [-1, 1]) { const x = sd * 1.6, z = -.45; b.shape('box', V(x, T, z), V(.32, .36, .8), C(CANT2)); b.shape('box', V(x, T + .36, z), V(.34, .03, .82), C(CANT3)); arcos(b, x - sd * .17, z - .35, x - sd * .17, z + .35, 4, .18, CANT2, true); for (let k = 0; k < 4; k++) b.shape('box', V(x - sd * .162, T + .25, z - .3 + k * .2), V(.006, .08, .07), C('#5f7385')); busy.push({ x, z, r: .3 }, { x, z: z + .3, r: .2 }, { x, z: z - .3, r: .2 }); }
    gente(b, r, 30, () => { const x = -1.3 + r() * 2.6, z = FZ + .5 + r() * 1.5; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => z < -1.6 || Math.abs(x) > 1.85 || z > 1.8, (x, z) => jacaranda(b, x, z, 1.05, r), { keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Plaza de los Mariachis =====================
  // Los mariachis mandan: la plaza angosta entre los portales, llena de mesas con mantel y la gente cenando, y
  // entre las mesas los grupos de mariachi de traje negro, blanco y vino tocando a sus clientes; al fondo cierra la
  // vista el templo de San Juan de Dios con su torre; los foquitos cruzando la plaza, los meseros, el puesto de
  // birria y el de dulces; casas sueltas atrás.
  function mariachis7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10540);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10540, W.piso);
    const busy = [], A = .15, ca = Math.cos(A), sa = Math.sin(A), P = (u, v) => [u * ca - v * sa, u * sa + v * ca];
    // la plaza larga, de sur a norte, un poco girada
    { const [x, z] = P(0, .1); b.shape('box', V(x, T - .002, z), V(1.6, .012, 3.6), C('#e2d6c0'), { rot: E(0, -A, 0) }); }
    // el templo de San Juan de Dios al fondo
    const [IX, IZ] = P(0, -1.75);
    iglesia(b, IX, IZ - .2, { rot: -A, w: .44, l: .7, h: .36, col: '#e8dcc4', trim: '#cbb994', front: '#e2d4b8', dome: '#d8c8a8', roof: '#d8ccb4', towers: 1, th: .85, tw: .16, r });
    busy.push({ x: IX, z: IZ - .2, r: .5 });
    // los portales a los dos lados, con sus arcos y balcones
    for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) {
      const v = -1.0 + k * .62, [x, z] = P(sd * .95, v), col = CASAS[(k * 2 + (sd > 0)) % CASAS.length], rot = -A + (sd > 0 ? -Math.PI / 2 : Math.PI / 2);
      if (!inF(x, z, .25)) continue;
      const fx = -sd * ca, fz = sd * sa;
      b.shape('box', V(x + sd * ca * .12, T, z - sd * sa * .12), V(.26, .34, .56), C(col), { rot: E(0, -A, 0) });
      b.shape('box', V(x + sd * ca * .12, T + .34, z - sd * sa * .12), V(.28, .02, .58), C(C(col).multiplyScalar(.85).getStyle()), { rot: E(0, -A, 0) });
      const [a0, b0] = P(sd * .95 - sd * .01, v - .25), [a1, b1] = P(sd * .95 - sd * .01, v + .25); arcos(b, a0, b0, a1, b1, 3, .17, col, true);
      for (let m = 0; m < 3; m++) { const [px, pz] = P(sd * .95 - sd * .015, v - .17 + m * .17); b.shape('box', V(px, T + .23, pz), V(.006, .07, .06), C('#5f7385'), { rot: E(0, rot, 0) }); b.shape('box', V(px + fx * .015, T + .22, pz + fz * .015), V(.01, .006, .08), C('#2a2a2a'), { rot: E(0, -A, 0) }); }
      busy.push({ x: x + sd * ca * .1, z, r: .28 });
    }
    // las mesas con mantel y la gente cenando
    const MAN = ['#c8352e', '#2f6fb5', '#f2c230', '#fbf6ec', '#3a9a5a'];
    for (let i = 0; i < 7; i++) for (const sd of [-1, 1]) {
      const v = -1.15 + i * .38, [x, z] = P(sd * .55, v); if (!inF(x, z, .2) || hits(busy, x, z, -.05)) continue;
      b.shape('box', V(x, T, z), V(.16, .05, .16), C(MAN[(i + (sd > 0)) % 5])); b.shape('box', V(x, T + .05, z), V(.17, .004, .17), C('#fbfaf6'));
      for (let k = 0; k < 2; k++) b.shape('cyl12', V(x - .03 + k * .06, T + .054, z), V(.018, .006, .018), C('#c8643a'));
      for (const [du, dv] of [[-.1, 0], [.1, 0], [0, .1]]) person(b, x + du * ca - dv * sa, z + du * sa + dv * ca, i + Math.round(du * 30), .01);
      busy.push({ x, z, r: .15 });
    }
    // los grupos de mariachi tocando entre las mesas
    [[0, -.9, 5, '#1f1f26'], [-.1, -.1, 6, '#f4f0e6'], [.1, .7, 5, '#6a1f2a'], [-.05, 1.5, 4, '#1f1f26']].forEach(([u, v, n, col]) => { const [x, z] = P(u, v); if (!inF(x, z, .15)) return; mariachiGroup(b, r, x, z, n, col); busy.push({ x, z, r: .2 }); });
    for (let k = 0; k < 4; k++) { const [x, z] = P(k % 2 ? .3 : -.3, -.6 + k * .55); person(b, x, z, 3); b.shape('box', V(x, T + .07, z + .02), V(.05, .006, .04), C('#fbfaf6')); }
    // los foquitos cruzando la plaza
    for (let k = 0; k < 6; k++) { const v = -1.3 + k * .55, [x0, z0] = P(-.8, v), [x1, z1] = P(.8, v + .2); lights(b, x0, z0, x1, z1, .34); }
    // el puesto de birria y el de dulces, a la entrada
    for (const [u, v, col] of [[-.4, 1.85, '#c8352e'], [.4, 1.85, '#f2c230']]) { const [x, z] = P(u, v); if (!inF(x, z, .15)) continue; stall(b, x, z, -A, col); humo(b, r, x, T + .08, z, 2); person(b, x, z - .1, 2); busy.push({ x, z, r: .12 }); }
    gente(b, r, 16, () => { const [x, z] = P((r() - .5) * 1.3, -1.3 + r() * 3.3); return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    // atrás de los portales: casas y árboles sueltos
    orilla(b, r, busy, (x, z) => Math.abs(x * ca + z * sa) > 1.3, (x, z) => { if (r() < .4) casaTeja(b, r, x, z, Math.atan2(-x, -z)); else jacaranda(b, x, z, 1, r); }, { keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Malecón de Chapala =====================
  // El malecón manda: la orilla del lago con su barandal, el andador de palmas y faroles y el kiosko de hierro; el
  // muelle largo que entra al agua con las lanchas de paseo de toldo de colores; los pelícanos blancos borregones
  // en bandada sobre el agua; los puestos de charales; detrás, el pueblo con la parroquia de dos torres y la vieja
  // estación del tren; la gente paseando.
  function chapala7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10550);
    const OWN = SIDE('water', 'water', 'water', 'water', 'town', 'town');
    const orZ = x => -.3 + Math.sin(x * 1.1) * .14;
    const W = cunas(FLOWER7, lado(FLOWER7, OWN, (x, z) => z > orZ(x) ? 'water' : 'town')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => OWN(k)), 10550, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    for (const [x, z] of puntos(.28, r)) if (agua(x, z) && r() < .5) b.shape('cyl6', V(x, YW + .003, z), V(.2, .003, .14), C(r() < .5 ? '#8ab0a0' : '#7aa49a'));
    // el malecón: barandal, andador, palmas y faroles
    for (let x = -2.4; x < 2.4; x += .1) { const z = orZ(x) - .1; if (!inF(x, z, .05)) continue; b.shape('box', V(x, T - .001, z), V(.12, .012, .2), C('#e6dcc8')); b.shape('box', V(x, T, orZ(x) - .005), V(.1, .045, .012), C('#fbf8ee')); }
    for (let x = -2.1; x < 2.2; x += .4) { const z = orZ(x) - .28; if (!inF(x, z, .1)) continue; palm(b, x, T, z, 1.4, r); const fx = x + .2, fz = orZ(fx) - .1; if (inF(fx, fz, .1)) { b.shape('cyl6', V(fx, T, fz), V(.006, .17, .006), C('#2a2e36')); b.shape('oct1', V(fx, T + .18, fz), V(.013, .015, .013), C('#fff1b8')); } }
    busyLine(busy, -2.4, orZ(0) - .15, 2.4, orZ(0) - .15, .22);
    // el kiosko del malecón
    const KX = -.9, KZ = orZ(-.9) - .55; kiosko(b, KX, KZ, 1.1, '#3a7a6a'); busy.push({ x: KX, z: KZ, r: .35 });
    // el muelle largo con las lanchas de toldo
    const MX = .35, M0 = orZ(.35), M1 = 1.9;
    b.shape('box', V(MX, T - .01, (M0 + M1) / 2), V(.18, .02, M1 - M0), C('#a88158')); for (const sd of [-1, 1]) b.shape('box', V(MX + sd * .085, T + .02, (M0 + M1) / 2), V(.008, .04, M1 - M0), C('#fbf8ee'));
    for (let z = M0 + .2; z < M1; z += .3) for (const sd of [-1, 1]) b.shape('cyl6', V(MX + sd * .08, YW - .03, z), V(.01, T - YW + .03, .01), C('#6e5238'));
    for (let i = 0; i < 7; i++) person(b, MX + (i % 2 ? .04 : -.04), M0 + .2 + i * .22, i, .01);
    busyLine(busy, MX, M0, MX, M1, .12);
    const paseo = (x, z, a, col) => { lancha(b, x, YW + .012, z, a, col, 0); for (const [dx, dz] of [[-.03, -.07], [.03, -.07], [-.03, .07], [.03, .07]]) b.shape('box', V(x + dx * Math.cos(a) + dz * Math.sin(a), YW + .01, z - dx * Math.sin(a) + dz * Math.cos(a)), V(.004, .07, .004), C('#d8d0c0')); b.shape('box', V(x, YW + .08, z), V(.08, .006, .2), C(col), { rot: E(0, a, 0) }); for (let k = 0; k < 3; k++) person(b, x + Math.sin(a) * (k - 1) * .05, z + Math.cos(a) * (k - 1) * .05, k, YW - T + .01); };
    for (const [x, z, a, col] of [[MX + .22, 1.2, .1, '#e8433a'], [MX - .22, 1.5, -.1, '#2fa3d9'], [MX + .2, 1.75, 0, '#f2c230'], [-1.2, .9, 1.2, '#3a9a5a'], [1.4, .7, 2.0, '#e84a8a']]) if (agua(x, z) && inF(x, z, .14)) paseo(x, z, a, col);
    // los pelícanos blancos en bandada
    for (let i = 0; i < 16; i++) { const x = .9 + r() * 1.0, z = .9 + r() * .9; if (!agua(x, z) || !inF(x, z, .08)) continue; const a = r() * 6; b.shape('oct1', V(x, YW + .02, z), V(.022, .02, .034), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('oct1', V(x + Math.sin(a) * .03, YW + .05, z + Math.cos(a) * .03), V(.01, .012, .01), C('#fbfaf6')); b.shape('box', V(x + Math.sin(a) * .048, YW + .045, z + Math.cos(a) * .048), V(.008, .01, .04), C('#f2b040'), { rot: E(0, a, 0) }); }
    for (const x of [-1.6, -.2, 1.0]) if (inF(x, orZ(x), .1)) pelicano(b, x, T + .05, orZ(x), 1.5);
    // los puestos de charales en el malecón
    for (let k = 0; k < 3; k++) { const x = -.2 + k * .35 + (k > 0 ? .3 : 0), z = orZ(x) - .5; if (hits(busy, x, z)) continue; stall(b, x, z, 0, COLOR[k]); for (let m = 0; m < 4; m++) b.shape('box', V(x - .03 + m * .02, T + .055, z + .01), V(.012, .004, .04), C('#d8c8a0')); person(b, x, z - .1, k); busy.push({ x, z, r: .12 }); }
    // el pueblo: la parroquia de dos torres, la vieja estación y casas sueltas
    iglesia(b, .55, -1.45, { w: .36, l: .6, h: .28, col: '#f2e8d4', trim: '#cbb994', front: '#ece0c8', dome: '#d8a060', roof: '#d8ccb4', towers: 2, th: .66, tw: .12, r });
    busy.push({ x: .55, z: -1.45, r: .45 });
    const EX = -1.15, EZ = -1.25; b.shape('box', V(EX, T, EZ), V(.55, .24, .24), C('#f2c8a0')); b.gable(EX, T + .24, EZ, .62, .32, .14, C('#8a5a3a')); b.shape('box', V(EX, T + .08, EZ + .121), V(.5, .1, .006), C('#5f7385')); busy.push({ x: EX, z: EZ, r: .32 });
    gente(b, r, 26, () => { const x = -2 + r() * 4, z = orZ(x) - .05 - r() * .8; return hits(busy, x, z, -.04) || !inF(x, z, .15) || agua(x, z) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => at(x, z) === 'town' && z < orZ(x) - .85, (x, z) => { if (r() < .5) casaTeja(b, r, x, z, Math.atan2(-x, -z + 1)); else jacaranda(b, x, z, 1, r); }, { keep: .6 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Malecón de Puerto Vallarta =====================
  // El malecón manda: el andador ancho junto al mar con los Arcos del foro al aire libre, y en una roca en el agua
  // la escultura del Caballito (el niño sobre el caballito de mar); la bahía con sus olas, la playa con sombrillas
  // y bañistas, los barcos; detrás el pueblo blanco de techos de teja que sube por el cerro verde, con la parroquia
  // de Guadalupe y su torre coronada; palmas, la gente paseando.
  function vallarta7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10560);
    const OWN = SIDE('beach', 'beach', 'beach', 'beach', 'grass', 'beach');
    const orZ = x => .25 + Math.sin(x * .9) * .12;
    const dentro = (x, z) => z > orZ(x) + .35 ? 'sea' : z > orZ(x) ? 'beach' : z < -1.2 ? 'grass' : 'town';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, OWN, W.piso), 10560, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    for (const [x, z] of puntos(.3, r)) if (mar(x, z) && r() < .55) b.shape('cyl6', V(x, YW + .002, z), V(.2, .003, .15), C(['#6ac0c8', '#4aa8c0', '#3a8ab0'][Math.floor(r() * 3)]));
    for (const [x, z] of puntos(.15, r)) if (mar(x, z) && at(x, z - .18) === 'beach' && r() < .6) foam(b, x, YW + .004, z, .09, r() * .4);
    // el andador del malecón con su barandal
    for (let x = -2.4; x < 2.4; x += .1) { const z = orZ(x) - .14; if (!inF(x, z, .05)) continue; b.shape('box', V(x, T - .001, z), V(.12, .012, .28), C('#e6dcc8')); b.shape('box', V(x, T, orZ(x) - .005), V(.1, .045, .012), C('#fbf8ee')); }
    busyLine(busy, -2.4, orZ(0) - .14, 2.4, orZ(0) - .14, .18);
    // los Arcos: cuatro arcos de cantera y el escenario
    const AX = -.6, AZ = orZ(-.6) - .45;
    b.shape('box', V(AX, T, AZ + .02), V(.9, .03, .3), C('#d8ccb4'));
    for (let k = 0; k < 5; k++) b.shape('box', V(AX - .4 + k * .2, T, AZ - .1), V(.06, .36, .08), C('#b89878'));
    for (let k = 0; k < 4; k++) { const x = AX - .3 + k * .2; b.shape('cyl12', V(x, T + .3, AZ - .1), V(.1, .08, .1), C('#b89878'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(x, T + .36, AZ - .1), V(.2, .06, .08), C('#b89878')); }
    for (let k = 0; k < 6; k++) person(b, AX - .3 + k * .12, AZ + .12, k);
    busy.push({ x: AX, z: AZ, r: .5 });
    // el Caballito en su roca en el agua
    const CX = .75, CZ = orZ(.75) + .62;
    b.shape('ico1', V(CX, YW - .02, CZ), V(.16, .1, .13), C('#7a7268'));
    const BR = '#5a6a5e'; b.shape('box', V(CX, YW + .06, CZ), V(.05, .12, .04), C(BR), { rot: E(0, 0, .2) }); b.shape('ico1', V(CX + .03, YW + .2, CZ), V(.045, .05, .035), C(BR)); b.shape('cone4', V(CX - .04, YW + .06, CZ), V(.03, .1, .02), C(BR), { rot: E(0, 0, 2.2) });
    person(b, CX + .02, CZ, 0, YW - T + .22); b.shape('box', V(CX + .02, YW + .27, CZ), V(.012, .012, .012), C(BR));
    busy.push({ x: CX, z: CZ, r: .2 });
    // palmas y faroles, la gente paseando, la playa con sombrillas y bañistas, los barcos
    for (let x = -2.1; x < 2.2; x += .38) { const z = orZ(x) - .35; if (!inF(x, z, .1) || hits(busy, x, z)) continue; palm(b, x, T, z, 1.45, r); }
    gente(b, r, 26, () => { const x = -2.1 + r() * 4.2, z = orZ(x) - .05 - r() * .22; return hits(busy, x, z, -.06) || !inF(x, z, .15) ? null : [x, z]; });
    for (const [x, z] of puntos(.2, r)) { if (at(x, z) !== 'beach' || hits(busy, x, z)) continue; if (r() < .22) sombrilla(b, x, z, Math.floor(r() * 6)); else if (r() < .2) person(b, x, z, Math.floor(r() * 6), YB - T); }
    for (const [x, z, a] of [[-1.3, 1.6, .5], [1.6, 1.3, -.6]]) if (mar(x, z) && inF(x, z, .2)) { b.shape('box', V(x, YW - .01, z), V(.12, .05, .36), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .04, z), V(.09, .06, .14), C('#2f6fb5'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .1, z), V(.006, .18, .006), C('#d8d8d0')); b.shape('cone4', V(x + .03, YW + .1, z), V(.06, .16, .004), C('#fbfaf6')); }
    for (const [x, z, a] of [[.1, 1.9, 1.0], [-.5, 1.1, .3]]) if (mar(x, z) && inF(x, z, .14)) lancha(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 7)], 2);
    // el pueblo blanco que sube por el cerro, con la parroquia de la torre coronada
    const LOM = [[-.3, -1.65, 1.5, .7, .5, '#5f8a44'], [1.4, -1.0, .7, .55, .3, '#6a9548']];
    for (const [x, z, rx, rz, h, col] of LOM) b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C(col));
    const hy = (x, z) => { let m = 0; for (const [lx, lz, rx, rz, h] of LOM) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
    const PX = .4, PZ = -.85;
    b.shape('box', V(PX, T, PZ), V(.3, .3, .55), C('#f2ede2')); b.gable(PX, T + .3, PZ, .32, .56, .12, C('#c0553a'));
    b.shape('box', V(PX, T, PZ + .3), V(.18, .5, .16), C('#f2ede2')); b.shape('box', V(PX, T + .5, PZ + .3), V(.14, .14, .12), C('#f2ede2')); for (const [u, v] of [[0, 1], [1, 0], [-1, 0]]) b.shape('box', V(PX + u * .071, T + .54, PZ + .3 + v * .061), V(v ? .06 : .004, .08, u ? .06 : .004), C(OSCURO));
    b.shape('cyl12', V(PX, T + .64, PZ + .3), V(.08, .04, .08), C('#f2c230')); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; bar(b, V(PX + Math.cos(a) * .075, T + .68, PZ + .3 + Math.sin(a) * .075), V(PX + Math.cos(a) * .02, T + .8, PZ + .3 + Math.sin(a) * .02), .008, '#f2c230'); }
    b.shape('ico1', V(PX, T + .8, PZ + .3), V(.03, .03, .03), C('#f2c230')); b.shape('box', V(PX, T + .84, PZ + .3), V(.006, .05, .006), C('#3a3a3a'));
    busy.push({ x: PX, z: PZ, r: .35 });
    grove(b, r, busy, { step: .26, keep: .75, m: .12, test: (x, z) => z < orZ(x) - .7 && !hits(busy, x, z, .05), plant: (x, z) => { const y = T + hy(x, z); if (r() < .65) { const a = Math.atan2(-x, -z + 1); b.shape('box', V(x, y - .02, z), V(.2, .15, .17), C('#f6f2ea'), { rot: E(0, a, 0) }); b.gable(x, y + .13, z, .23, .2, .07, C('#c0553a'), a); } else if (r() < .5) palm(b, x, y, z, 1.2, r); else tree(b, x, y, z, 1.8, r, '#5f8a44'); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Tlaquepaque =====================
  // Las sombrillas mandan: el andador peatonal con cientos de sombrillas de colores colgadas en el aire de lado a
  // lado, entre las casonas de colores con sus portones y sus galerías; las esculturas de bronce caprichosas en el
  // andador; al fondo la parroquia de San Pedro y a un lado el Parián con sus arcos y los mariachis; la gente
  // paseando, compras en la mano.
  function tlaquepaque7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10570);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10570, W.piso);
    const busy = [], A = -.3, ca = Math.cos(A), sa = Math.sin(A), P = (u, v) => [u * ca - v * sa, u * sa + v * ca], RA = -A;
    // el andador empedrado
    { const [x0, z0] = P(-2.3, 0), [x1, z1] = P(1.5, 0); strip(b, x0, z0, x1, z1, .62, '#d8cbb4', T + .002); strip(b, x0, z0, x1, z1, .5, '#c8bca6', T + .004); }
    // las casonas de los dos lados, con portones y balcones
    for (const sd of [-1, 1]) for (let u = -2.0; u < 1.2; u += .42) {
      const [x, z] = P(u, sd * .5); if (!inF(x, z, .3)) continue;
      const col = CASAS[Math.floor(r() * CASAS.length)], h = .26 + r() * .08, rot = RA + (sd > 0 ? Math.PI : 0);
      b.shape('box', V(x, T, z), V(.4, h, .3), C(col), { rot: E(0, RA, 0) }); b.shape('box', V(x, T + h, z), V(.42, .02, .32), C('#f8f3e6'), { rot: E(0, RA, 0) });
      const fx = -sd * sa * 0 + (-sd) * (-sa), fz = -sd * ca;
      const [dx, dz] = P(u, sd * .5 - sd * .152); b.shape('box', V(dx, T, dz), V(.12, .18, .006), C('#5a3a2a'), { rot: E(0, RA, 0) }); b.shape('cyl12', V(dx, T + .18, dz), V(.06, .006, .06), C('#5a3a2a'), { rot: E2(Math.PI / 2, rot, 0) });
      for (const e of [-1, 1]) { const [wx, wz] = P(u + e * .14, sd * .5 - sd * .153); b.shape('box', V(wx, T + .17, wz), V(.05, .07, .006), C('#5f7385'), { rot: E(0, RA, 0) }); const [bx2, bz] = P(u + e * .14, sd * .5 - sd * .17); b.shape('box', V(bx2, T + .16, bz), V(.07, .006, .03), C('#2a2a2a'), { rot: E(0, RA, 0) }); }
      for (let k = 0; k < 2; k++) { const [px, pz] = P(u - .08 + k * .16, sd * .5 - sd * .17); b.shape('cyl12', V(px, T, pz), V(.02, .03, .02), C('#b8643a')); b.shape('oct1', V(px, T + .045, pz), V(.025, .02, .025), C(COLOR[(k + Math.round(u * 3) + 9) % 7])); }
      busy.push({ x, z, r: .22 });
    }
    // las sombrillas de colores colgadas en el aire sobre el andador
    for (let u = -2.0; u < 1.3; u += .11) for (let v = -.22; v <= .22; v += .11) { const [x, z] = P(u + (r() - .5) * .04, v + (r() - .5) * .04); if (!inF(x, z, .08)) continue; const y = T + .38 + r() * .06; b.shape('cone8', V(x, y, z), V(.05, .03, .05), C(COLOR[Math.floor(r() * 7)]), { rot: E((r() - .5) * .4, 0, (r() - .5) * .4) }); }
    for (const v of [-.25, .25]) { const [x0, z0] = P(-2.0, v), [x1, z1] = P(1.3, v); bar(b, V(x0, T + .4, z0), V(x1, T + .4, z1), .0015, '#5a5a5a'); }
    // las esculturas de bronce caprichosas en el andador
    for (const [u, k] of [[-1.3, 0], [-.4, 1], [.6, 2]]) { const [x, z] = P(u, 0); if (!inF(x, z, .15)) continue; const BR = ['#6a5a40', '#5a6a5e', '#7a6a4a'][k]; b.shape('box', V(x, T, z), V(.1, .05, .1), C(CANT2)); b.shape('ico1', V(x, T + .12, z), V(.05, .08, .04), C(BR)); b.shape('oct1', V(x, T + .23, z), V(.04, .04, .04), C(BR)); for (const e of [-1, 1]) bar(b, V(x + e * .03, T + .16, z), V(x + e * .09, T + .26 + k * .03, z + .02), .01, BR); if (k === 1) b.shape('cone4', V(x, T + .26, z), V(.06, .08, .03), C(BR), { rot: E(0, 0, .3) }); busy.push({ x, z, r: .08 }); }
    // al fondo la parroquia de San Pedro
    const [IX, IZ] = P(-2.0, -.05);
    iglesia(b, IX + .1, IZ - .45, { rot: RA + Math.PI / 2, w: .36, l: .6, h: .28, col: '#ecdcc0', trim: '#cbb994', front: '#e8d6b4', dome: '#d8a060', roof: '#d8ccb4', towers: 1, th: .7, tw: .13, r });
    busy.push({ x: IX + .1, z: IZ - .45, r: .4 });
    // el Parián: el patio de arcos con las mesas y los mariachis
    const [QX, QZ] = P(.35, 1.25);
    b.shape('box', V(QX, T, QZ), V(.9, .02, .6), C('#e2d6c0'), { rot: E(0, RA, 0) });
    for (const [u0, v0, u1, v1] of [[-.45, -.3, .45, -.3], [-.45, .3, .45, .3], [-.45, -.3, -.45, .3], [.45, -.3, .45, .3]]) { const [a0, b0] = P(.35 + u0, 1.25 + v0), [a1, b1] = P(.35 + u1, 1.25 + v1); if (inF(a0, b0, .1) && inF(a1, b1, .1)) arcos(b, a0, b0, a1, b1, u0 === u1 ? 3 : 4, .2, '#e8d6b4', false); }
    for (let k = 0; k < 4; k++) { const [x, z] = P(.1 + (k % 2) * .5, 1.12 + Math.floor(k / 2) * .26); b.shape('box', V(x, T, z), V(.12, .05, .12), C('#fbfaf6')); for (const e of [-1, 1]) person(b, x + e * .08, z, k + e + 3, .01); }
    { const [x, z] = P(.35, 1.25); mariachiGroup(b, r, x, z, 5, '#1f1f26'); }
    busy.push({ x: QX, z: QZ, r: .55 });
    gente(b, r, 34, () => { const [x, z] = P(-2.1 + r() * 3.3, (r() - .5) * .42); return hits(busy, x, z, -.02) || !inF(x, z, .15) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.abs(-x * sa + z * ca) > .85, (x, z) => { if (r() < .45) casaTeja(b, r, x, z, Math.atan2(-x, -z)); else jacaranda(b, x, z, 1, r); }, { keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Guachimontones =====================
  // Los círculos mandan: la pirámide redonda grande de anillos escalonados, con su templito y el poste al centro
  // para los voladores, rodeada de su patio circular y su anillo de banquetas cuadradas; al lado otro círculo más
  // chico y el juego de pelota en forma de I; los visitantes; alrededor el campo de agave y la loma.
  function guachimontones7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10580);
    const W = cunas(FLOWER7, lado(FLOWER7, CAMPO, (x, z) => Math.hypot(x + .2, z + .2) < 1.55 ? 'grass' : z < -1.2 && x > 0 ? 'town' : 'field')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => CAMPO(k)), 10580, W.piso);
    const busy = [], PI = ['#c8b898', '#bcac8a', '#d2c2a2', '#b4a482'];
    // un círculo: la pirámide redonda, el patio y las banquetas alrededor
    const circulo = (X, Z, s, n) => {
      b.shape('cyl12', V(X, T - .002, Z), V(1.0 * s, .012, 1.0 * s), C('#d8ccb0'));
      for (let i = 0; i < n; i++) b.shape('cyl12', V(X, T + i * .09 * s, Z), V(.42 * s * (1 - i * .17), .09 * s + .005, .42 * s * (1 - i * .17)), C(PI[i % 4]));
      const top = T + n * .09 * s;
      for (const a of [0, 1.57, 3.14, 4.71]) { const c = Math.cos(a), sn = Math.sin(a); for (let i = 0; i < n; i++) b.shape('box', V(X + c * (.42 * s * (1 - i * .17) + .02), T + i * .09 * s, Z + sn * (.42 * s * (1 - i * .17) + .02)), V(.1 * s, .09 * s, .1 * s), C('#d8c8a8'), { rot: E(0, -a, 0) }); }
      b.shape('box', V(X, top, Z), V(.12 * s, .08 * s, .12 * s), C(PI[1])); b.shape('cone4', V(X, top + .08 * s, Z), V(.16 * s, .08 * s, .16 * s), C('#a89060'));
      b.shape('cyl6', V(X, top + .16 * s, Z), V(.012, .5 * s, .012), C('#6a4a30'));
      const m = Math.round(8 + s * 4);
      for (let k = 0; k < m; k++) { const a = k / m * 6.283, d = .8 * s; b.shape('box', V(X + Math.cos(a) * d, T, Z + Math.sin(a) * d), V(.22 * s, .08 * s, .16 * s), C(PI[k % 4]), { rot: E(0, -a + Math.PI / 2, 0) }); b.shape('box', V(X + Math.cos(a) * d, T + .08 * s, Z + Math.sin(a) * d), V(.12 * s, .05 * s, .09 * s), C(PI[(k + 2) % 4]), { rot: E(0, -a + Math.PI / 2, 0) }); }
      busy.push({ x: X, z: Z, r: .95 * s });
    };
    circulo(-.2, -.2, 1.25, 5);
    circulo(1.25, .85, .6, 4);
    // los voladores bajando del poste grande
    { const X = -.2, Z = -.2, top = T + 5 * .09 * 1.25 + .2 + .62; b.shape('cyl6', V(X, top - .02, Z), V(.05, .02, .05), C('#8a6040')); for (let k = 0; k < 4; k++) { const a = k * 1.57 + .3; bar(b, V(X, top, Z), V(X + Math.cos(a) * .22, top - .22, Z + Math.sin(a) * .22), .0015, '#d8d0c0'); person(b, X + Math.cos(a) * .22, Z + Math.sin(a) * .22, k, top - T - .3); } person(b, X, Z, 4, top - T); }
    // el juego de pelota en forma de I
    const BX = -1.2, BZ = 1.0, BA = .6, c = Math.cos(BA), s = Math.sin(BA), Pb = (u, v) => [BX + c * u + s * v, BZ - s * u + c * v];
    { const [x, z] = Pb(0, 0); b.shape('box', V(x, T - .002, z), V(.8, .008, .14), C('#cfc2a2'), { rot: E(0, BA, 0) }); }
    for (const sd of [-1, 1]) { const [x, z] = Pb(0, sd * .13); b.shape('box', V(x, T, z), V(.7, .09, .1), C(PI[1]), { rot: E(0, BA, 0) }); const [ex, ez] = Pb(sd * .45, 0); b.shape('box', V(ex, T - .002, ez), V(.16, .008, .4), C('#cfc2a2'), { rot: E(0, BA, 0) }); }
    busy.push({ x: BX, z: BZ, r: .45 });
    gente(b, r, 20, () => { const x = -1.6 + r() * 3.2, z = -1.4 + r() * 3; return hits(busy, x, z, .02) || at(x, z) !== 'grass' ? null : [x, z]; });
    // el campo de agave alrededor y la loma de atrás con casitas
    for (const [x, z] of puntos(.2, r)) { if (at(x, z) !== 'field' || hits(busy, x, z, .05)) continue; if (r() < .7) agave(b, x, z, 1.1); }
    orilla(b, r, busy, (x, z) => at(x, z) === 'town', (x, z) => { if (r() < .5) casaTeja(b, r, x, z, Math.atan2(-x, -z)); else tree(b, x, T, z, 1.9, r, '#6f9044'); }, { keep: .6 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Mazamitla =====================
  // El pueblo serrano manda: las casas blancas de adobe con techos de teja muy inclinados y balcones de madera, la
  // parroquia de San Cristóbal con sus torres de techitos en pico, la plaza con su kiosko de madera, las calles
  // empedradas que suben; el humo de las chimeneas, la neblina enredada entre los pinos, las cabañas del bosque,
  // los caballos; los pinos en manchones, sueltos en la orilla.
  function mazamitla7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10590);
    const OWN = SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass');
    const pueblo = ondula(1.45, .2, 3, 1.7), enPueblo = (x, z) => Math.hypot(x, z) < pueblo(x, z);
    const W = cunas(FLOWER7, lado(FLOWER7, OWN, (x, z) => enPueblo(x, z) ? 'town' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => OWN(k)), 10590, W.piso);
    const busy = [];
    // casa serrana: adobe blanco, zoclo rojo, techo de teja muy inclinado, balcón de madera y chimenea
    const serrana = (x, z, rot, w = .26, h = .17, y = T) => {
      const R = E(0, rot, 0), s = Math.sin(rot), c = Math.cos(rot), d = .22;
      b.shape('box', V(x, y, z), V(w, h, d), C('#f6f2e8'), { rot: R }); b.shape('box', V(x, y, z), V(w + .004, .035, d + .004), C('#a8432e'), { rot: R });
      b.gable(x, y + h, z, w + .06, d + .08, .17, C('#a8432e'), rot);
      b.shape('box', V(x + s * (d / 2 + .03), y + h * .55, z + c * (d / 2 + .03)), V(w * .8, .012, .06), C('#6a4a30'), { rot: R }); b.shape('box', V(x + s * (d / 2 + .06), y + h * .55, z + c * (d / 2 + .06)), V(w * .8, .04, .006), C('#6a4a30'), { rot: R });
      b.shape('box', V(x + s * (d / 2 + .002), y, z + c * (d / 2 + .002)), V(.045, .09, .004), C('#5a3a2a'), { rot: R });
      if (Math.abs(Math.sin(x * 13 + z * 7)) > .4) { b.shape('box', V(x - c * w * .3, y + h + .08, z + s * w * .3), V(.03, .1, .03), C('#8a8a8a')); humo(b, r, x - c * w * .3, y + h + .2, z + s * w * .3, 2); }
      busy.push({ x, z, r: w / 2 + .04 });
    };
    // la parroquia de San Cristóbal con sus torres de techitos en pico
    const IX = 0, IZ = -.85;
    b.shape('box', V(IX, T, IZ), V(.46, .32, .8), C('#f6f2e8')); b.gable(IX, T + .32, IZ, .5, .84, .18, C('#a8432e'));
    b.shape('box', V(IX, T, IZ + .41), V(.5, .42, .05), C('#f6f2e8')); b.shape('cone4', V(IX, T + .42, IZ + .41), V(.36, .14, .05), C('#f6f2e8')); b.shape('box', V(IX, T, IZ + .44), V(.12, .18, .006), C('#5a3a2a'));
    for (const sd of [-1, 1]) { const x = IX + sd * .3, z = IZ + .36; b.shape('box', V(x, T, z), V(.16, .5, .16), C('#f6f2e8')); for (let k = 0; k < 3; k++) { const y = T + .5 + k * .14, w = .2 - k * .045; b.shape('cone4', V(x, y, z), V(w, .1, w), C('#a8432e')); b.shape('box', V(x, y + .07, z), V(w * .55, .07, w * .55), C('#f6f2e8')); } b.shape('box', V(x, T + .96, z), V(.006, .06, .006), C('#3a3a3a')); }
    busy.push({ x: IX, z: IZ, r: .5 });
    // la plaza con el kiosko de madera y la gente
    const PZ = .25; b.shape('cyl12', V(IX, T - .002, PZ), V(.55, .012, .45), C('#c8bca6'));
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; b.shape('cyl6', V(IX + Math.cos(a) * .18, T, PZ + Math.sin(a) * .18), V(.012, .2, .012), C('#6a4a30')); }
    b.shape('cyl12', V(IX, T, PZ), V(.22, .05, .22), C('#8a6040')); b.shape('cone8', V(IX, T + .2, PZ), V(.28, .18, .28), C('#a8432e'));
    for (let k = 0; k < 4; k++) person(b, IX - .06 + k * .04, PZ + .02 * (k % 2), k, .05);
    busy.push({ x: IX, z: PZ, r: .38 });
    // las casas serranas por las calles empedradas que suben
    for (const [x0, z0, x1, z1] of [[-1.5, .4, 1.5, .4], [-.35, .7, -1.0, 1.6], [.45, .7, 1.0, 1.6]]) strip(b, x0, z0, x1, z1, .14, '#bcae98', T + .003);
    for (const [x, z, a] of [[-.65, -.35, 0], [.65, -.35, 0], [-1.05, .05, .3], [1.05, .05, -.3], [-.8, .85, -.6], [-.55, 1.3, -.6], [.8, .85, .6], [.55, 1.3, .6], [-1.25, -.65, .4], [1.2, -.7, -.4], [-.5, -1.35, 0], [.55, -1.4, 0]]) if (enPueblo(x, z) && inF(x, z, .3) && !hits(busy, x, z, -.03)) serrana(x, z, a + (r() - .5) * .3);
    // caballos y la gente
    for (const [x, z, a] of [[.25, .62, 1.5], [-.2, .9, 2.2]]) { cow(b, x, T, z, a, r, true); busy.push({ x, z, r: .08 }); }
    gente(b, r, 18, () => { const x = -1.3 + r() * 2.6, z = -.4 + r() * 1.8; return hits(busy, x, z, .01) || !enPueblo(x, z) ? null : [x, z]; });
    // las cabañas en el bosque, la neblina entre los pinos y los pinos en manchones
    for (const [x, z, a] of [[1.6, -.75, -.8], [-1.6, .9, .7]]) if (inF(x, z, .2)) { b.shape('box', V(x, T, z), V(.22, .13, .17), C('#8a6040'), { rot: E(0, a, 0) }); b.gable(x, T + .13, z, .26, .21, .12, C('#6a4a30'), a); humo(b, r, x, T + .25, z, 2); busy.push({ x, z, r: .16 }); }
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283, d = 1.7 + (k % 3) * .2, x = Math.cos(a) * d, z = Math.sin(a) * d * .95; if (inF(x, z, .2)) b.shape('oct1', V(x, T + .25 + (k % 2) * .08, z), V(.26, .05, .14), C('#f4f4f0'), { sway: .2 }); }
    orilla(b, r, busy, (x, z) => !enPueblo(x, z) || r() < .06, (x, z) => fir(b, x, T, z, 1.25 + r() * .4, r), { keep: .85, step: .24 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Las Piedrotas de Tapalpa =====================
  // Las piedras mandan: las rocas gigantes, redondas y grises con su liquen, echadas en el llano verde, unas
  // encimadas, otras recargadas, la mayor al centro con gente arriba que se ve chiquita; a su alrededor los
  // paseantes, una familia de día de campo, los caballos de alquiler, vacas pastando, flores del llano; el camino de
  // tierra con un coche; el bosque de pinos en manchones a los lados.
  function piedrotas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10600);
    const OWN = SIDE('grass', 'forest', 'grass', 'grass', 'forest', 'grass');
    const W = cunas(FLOWER7, lado(FLOWER7, OWN, (x, z) => Math.hypot(x * .8, z) < 1.45 ? 'grass' : (z > 1.2 || z < -1.2) ? 'forest' : 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => OWN(k)), 10600, W.piso);
    const busy = [], RO = ['#a8a49a', '#9a968c', '#b4b0a4', '#8f8b82'];
    // las piedrotas: grandes, redondas, unas encimadas y otras recargadas, con liquen
    const piedra = (x, z, rx, ry, rz, y = T, rot = 0) => { b.shape('ico2', V(x, y + ry * .85, z), V(rx, ry, rz), C(RO[Math.floor(Math.abs(x * 7 + z * 3)) % 4]), { rot: E(0, rot, 0) }); for (let k = 0; k < 3; k++) { const a = k * 2.1 + x; b.shape('oct1', V(x + Math.cos(a) * rx * .7, y + ry * (1.1 + k * .15), z + Math.sin(a) * rz * .7), V(rx * .25, .01, rz * .2), C(k % 2 ? '#c8c070' : '#a8b070')); } busy.push({ x, z, r: Math.max(rx, rz) + .05 }); return y + ry * 1.85; };
    const top = piedra(-.1, -.15, .48, .4, .42);
    piedra(.25, -.05, .3, .26, .28, T, .5); piedra(-.15, .05, .22, .18, .2, top - .12, 1.0);
    for (let k = 0; k < 4; k++) person(b, -.15 + (k % 2) * .08, .05 + Math.floor(k / 2) * .06, k, top - T + .16);
    piedra(.95, -.75, .34, .3, .3); piedra(1.2, -.55, .24, .2, .22, T, 1.2);
    piedra(-1.05, .45, .4, .32, .34); piedra(-1.0, .5, .2, .16, .18, T + .5, .4);
    piedra(.7, .85, .3, .24, .26); piedra(-.6, -1.0, .26, .22, .24); piedra(1.55, .3, .18, .16, .18); piedra(-1.6, -.25, .2, .18, .2);
    // gente subiendo y paseando, la familia de día de campo, los caballos, las vacas
    for (const [x, z, h] of [[.95, -.72, .58], [-1.05, .45, .62]]) for (let k = 0; k < 2; k++) person(b, x + k * .06, z, k + 2, h);
    { const x = .05, z = .85; b.shape('box', V(x, T, z), V(.22, .004, .16), C('#c8352e')); for (let k = 0; k < 4; k++) person(b, x + (k % 2 ? .1 : -.1), z + (k > 1 ? .07 : -.07), k, -.02); b.shape('box', V(x, T + .01, z), V(.06, .03, .04), C('#a07a4a')); busy.push({ x, z, r: .16 }); }
    for (const [x, z, a] of [[-.55, .95, .8], [-.4, 1.05, 1.0], [1.3, .9, 2.2]]) { cow(b, x, T, z, a, r, true); person(b, x, z, 1, .065); busy.push({ x, z, r: .08 }); }
    for (const [x, z, a] of [[1.4, -.15, .4], [1.55, -.05, 1.0], [-1.35, -.75, 2.0]]) if (inF(x, z, .1)) { cow(b, x, T, z, a, r); busy.push({ x, z, r: .08 }); }
    gente(b, r, 18, () => { const x = -1.5 + r() * 3, z = -1.2 + r() * 2.4; return hits(busy, x, z, .03) || at(x, z) !== 'grass' ? null : [x, z]; });
    // las flores del llano y el camino de tierra con su coche
    for (const [x, z] of puntos(.14, r)) if (at(x, z) === 'grass' && !hits(busy, x, z) && r() < .12) for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (r() - .5) * .06, T + .012, z + (r() - .5) * .06), V(.012, .01, .012), C(['#f2c230', '#e84a8a', '#fbfaf6', '#9b59b6'][k + (x > 0 ? 1 : 0)]));
    strip(b, -2.2, 1.3, -.2, 1.45, .14, '#c8b088', T + .004); strip(b, -.2, 1.45, 2.0, 1.2, .14, '#c8b088', T + .004); carA(b, .8, 1.36, .1, '#3b6e8f');
    // los pinos en manchones a los lados
    orilla(b, r, busy, (x, z) => at(x, z) === 'forest' || (!inF(x, z, .5) && r() < .3), (x, z) => fir(b, x, T, z, 1.3 + r() * .4, r), { keep: .8, step: .26 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Basílica de Zapopan =====================
  // La basílica manda: la fachada plateresca de cantera con sus columnas y relieves, las dos torres de tres cuerpos
  // y la cúpula, al fondo del atrio enorme cerrado por los portales del convento; en el atrio los peregrinos, los
  // danzantes de penacho bailando en círculo, los puestos de recuerdos y de comida; la cruz atrial; los arcos de
  // entrada del paseo, las jacarandas y los faroles.
  function zapopan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10610);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10610, W.piso);
    const busy = [];
    // la basílica: nave, cúpula, fachada plateresca y las dos torres
    const NX = 0, NZ = -1.2;
    b.shape('box', V(NX, T, NZ), V(.62, .4, .8), C(CANT)); b.gable(NX, T + .4, NZ, .66, .82, .12, C('#c8bca0'));
    b.shape('cyl12', V(NX, T + .4, NZ - .15), V(.17, .12, .17), C(CANT)); b.shape('ico2', V(NX, T + .52, NZ - .15), V(.17, .18, .17), C('#d8c8a0')); b.shape('cyl12', V(NX, T + .68, NZ - .15), V(.04, .07, .04), C(CANT));
    const FZ = NZ + .42;
    b.shape('box', V(NX, T, FZ), V(.66, .6, .08), C(CANT)); b.shape('cone4', V(NX, T + .6, FZ), V(.4, .16, .08), C(CANT));
    for (let j = 0; j < 3; j++) { const y = T + .02 + j * .19; b.shape('box', V(NX, y + .17, FZ + .042), V(.4, .02, .015), C(CANT3)); for (const e of [-1, 1]) for (const u of [.1, .17]) b.shape('cyl6', V(NX + e * u, y, FZ + .048), V(.012, .17, .012), C(CANT2)); for (let k = 0; k < 6; k++) b.shape('oct1', V(NX - .15 + k * .06, y + .12, FZ + .045), V(.014, .014, .006), C(CANT3)); }
    b.shape('box', V(NX, T, FZ + .044), V(.12, .2, .006), C('#5a3a2a')); b.shape('cyl12', V(NX, T + .2, FZ + .044), V(.06, .006, .06), C('#5a3a2a'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('oct1', V(NX, T + .4, FZ + .046), V(.04, .04, .008), C('#5f7385'));
    for (const sd of [-1, 1]) { const x = NX + sd * .42, z = FZ - .04; for (let k = 0; k < 3; k++) { const y = T + k * .3, w = .2 - k * .035; b.shape('box', V(x, y, z), V(w, k ? .26 : .3, w), C(CANT)); b.shape('box', V(x, y + (k ? .26 : .3), z), V(w + .025, .02, w + .025), C(CANT2)); if (k) for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(x + u * (w / 2 + .002), y + .06, z + v * (w / 2 + .002)), V(v ? .06 : .004, .12, u ? .06 : .004), C(OSCURO)); } b.shape('ico1', V(x, T + .84, z), V(.06, .07, .06), C('#e8b860')); b.shape('box', V(x, T + .92, z), V(.006, .06, .006), C('#3a3a3a')); }
    busy.push({ x: NX, z: NZ, r: .6 }, { x: NX, z: FZ, r: .55 });
    // los portales del convento cerrando el atrio por los lados
    for (const sd of [-1, 1]) { const x = sd * 1.25, z0 = -1.15, z1 = .35; b.shape('box', V(x + sd * .12, T, (z0 + z1) / 2), V(.26, .32, z1 - z0), C(CANT2)); b.shape('box', V(x + sd * .12, T + .32, (z0 + z1) / 2), V(.28, .03, z1 - z0 + .02), C(CANT3)); arcos(b, x - sd * .02, z0 + .05, x - sd * .02, z1 - .05, 7, .2, CANT2, true); busyLine(busy, x + sd * .05, z0, x + sd * .05, z1, .2); }
    // el atrio enorme: la cruz atrial, los peregrinos, los danzantes y los puestos
    b.shape('box', V(0, T - .002, -.3), V(2.2, .012, 1.6), C('#e6dcc8'));
    const CZ = -.35; b.shape('box', V(0, T, CZ), V(.16, .08, .16), C(CANT2)); b.shape('box', V(0, T + .08, CZ), V(.03, .28, .03), C(CANT)); b.shape('box', V(0, T + .28, CZ), V(.13, .03, .03), C(CANT)); busy.push({ x: 0, z: CZ, r: .12 });
    const DX = -.5, DZ = .1;
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283, x = DX + Math.cos(a) * .22, z = DZ + Math.sin(a) * .2; person(b, x, z, k % 2 ? 1 : 4); b.shape('cone8', V(x, T + .1, z), V(.026, .06, .01), C(['#e8433a', '#f2c230', '#3a9a5a', '#2fa3d9'][k % 4]), { rot: E(0, -a + Math.PI / 2, 0) }); for (let m = 0; m < 3; m++) b.shape('box', V(x + (m - 1) * .01, T + .13, z), V(.004, .05, .004), C(['#e8433a', '#f2c230', '#3a9a5a'][m])); }
    { person(b, DX, DZ, 0); b.shape('cyl12', V(DX + .05, T + .02, DZ), V(.025, .04, .025), C('#a0642a')); } busy.push({ x: DX, z: DZ, r: .28 });
    for (let i = 0; i < 12; i++) { const x = .25 + (i % 4) * .1, z = -.1 + Math.floor(i / 4) * .22; person(b, x, z, i); if (i % 3 === 0) b.shape('box', V(x, T + .06, z + .02), V(.004, .05, .004), C('#e8e0c8')); }
    for (let k = 0; k < 5; k++) { const x = -.9 + k * .45, z = .55; stall(b, x, z, 0, COLOR[k]); person(b, x, z - .1, k); busy.push({ x, z, r: .12 }); }
    // los arcos de la entrada del paseo, las jacarandas y los faroles
    arcos(b, -.55, 1.15, .55, 1.15, 3, .3, CANT, false);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const x = s * (.35 + i * .3), z = 1.55; if (!inF(x, z, .15)) continue; jacaranda(b, x, z, 1.1, r); busy.push({ x, z, r: .12 }); }
    for (const [x, z] of [[-.75, .85], [.75, .85], [-.95, -.6], [.95, -.6]]) { b.shape('cyl6', V(x, T, z), V(.007, .2, .007), C('#2a2e36')); b.shape('oct1', V(x, T + .21, z), V(.015, .017, .015), C('#fff1b8')); }
    busyLine(busy, -.55, 1.15, .55, 1.15, .08);
    gente(b, r, 30, () => { const x = -1.0 + r() * 2.0, z = -.7 + r() * 2.3; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.abs(x) > 1.55 || z < -1.6, (x, z) => { if (r() < .4) casaTeja(b, r, x, z, Math.atan2(-x, -z)); else jacaranda(b, x, z, 1, r); }, { keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Arcos Vallarta =====================
  // El arco manda: el arco triunfal de cantera con su claro grande al centro y los dos chicos a los lados, sus
  // columnas pareadas, la cornisa, los relieves y el mirador arriba con su balaustrada y la gente asomada; por debajo
  // pasa la avenida con su tráfico, el camellón con sus palmas y jacarandas; las glorietitas de pasto a los lados,
  // los edificios y casas sueltas, la gente en las banquetas.
  function arcos7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10620);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, (x, z) => Math.abs(z * Math.cos(.3) - x * Math.sin(.3)) > .9 && Math.hypot(x, z) < 1.4 ? 'grass' : 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10620, W.piso);
    const busy = [], A = .3, ca = Math.cos(A), sa = Math.sin(A), P = (u, v) => [u * ca - v * sa, u * sa + v * ca];
    // la avenida que cruza toda la pieza, con su camellón
    { const [x0, z0] = P(-2.6, 0), [x1, z1] = P(2.6, 0); strip(b, x0, z0, x1, z1, 1.0, '#e2dccc', T + .002); strip(b, x0, z0, x1, z1, .78, '#8f8a80', T + .004); }
    for (let u = -2.3; u < 2.4; u += .25) for (const v of [-.2, .2]) { const [x, z] = P(u, v); if (inF(x, z, .05)) b.shape('box', V(x, T + .009, z), V(.08, .002, .012), C('#f2efe6'), { rot: E(0, -A, 0) }); }
    // el arco triunfal
    const X = 0, Z = 0, H = .72, Wd = 1.15, Dd = .28, R0 = E(0, -A + Math.PI / 2, 0);
    for (const u of [-.55, -.25, .25, .55]) { const [x, z] = P(0, 0); const [px, pz] = P(0, u); b.shape('box', V(px, T, pz), V(Dd, H * .78, .14), C(CANT), { rot: E(0, -A, 0) }); for (const e of [-1, 1]) { const [cx, cz] = P(e * (Dd / 2 + .02), u); b.shape('cyl12', V(cx, T, cz), V(.022, H * .7, .022), C(CANT2)); } }
    { const [px, pz] = P(0, 0); b.shape('box', V(px, T + H * .62, pz), V(Dd, H * .16, Wd * .38), C(CANT), { rot: E(0, -A, 0) }); b.shape('cyl12', V(px, T + H * .6, pz), V(.2, Dd, .2), C(CANT), { rot: E2(Math.PI / 2, -A + Math.PI / 2, 0) }); }
    for (const e of [-1, 1]) { const [px, pz] = P(0, e * .4); b.shape('box', V(px, T + H * .46, pz), V(Dd, H * .32, .2), C(CANT), { rot: E(0, -A, 0) }); }
    { const [px, pz] = P(0, 0); b.shape('box', V(px, T + H * .78, pz), V(Dd + .04, .05, Wd + .1), C(CANT2), { rot: E(0, -A, 0) }); b.shape('box', V(px, T + H * .83, pz), V(Dd, .12, Wd), C(CANT), { rot: E(0, -A, 0) }); for (let k = 0; k < 6; k++) { const [rx, rz] = P(Dd / 2 + .003, -.45 + k * .18); b.shape('box', V(rx, T + H * .86, rz), V(.004, .06, .1), C(CANT3), { rot: E(0, -A, 0) }); const [lx, lz] = P(-Dd / 2 - .003, -.45 + k * .18); b.shape('box', V(lx, T + H * .86, lz), V(.004, .06, .1), C(CANT3), { rot: E(0, -A, 0) }); } b.shape('box', V(px, T + H * .95, pz), V(Dd + .04, .03, Wd + .1), C(CANT2), { rot: E(0, -A, 0) }); }
    for (let k = 0; k < 14; k++) for (const e of [-1, 1]) { const [px, pz] = P(e * (Dd / 2), -.55 + k * .085); b.shape('box', V(px, T + H * .98, pz), V(.015, .05, .015), C(CANT3)); }
    for (let k = 0; k < 6; k++) { const [px, pz] = P((k % 2 ? .06 : -.06), -.4 + k * .16); person(b, px, pz, k, H * .98); }
    busy.push({ x: X, z: Z, r: .25 }); { const [a0, b0] = P(0, -.6), [a1, b1] = P(0, .6); busyLine(busy, a0, b0, a1, b1, .2); }
    // el tráfico por la avenida
    for (let i = 0; i < 12; i++) { const u = -2.2 + r() * 4.4, v = (i % 4 - 1.5) * .18, [x, z] = P(u, v); if (!inF(x, z, .08) || hits(busy, x, z, -.12)) continue; carA(b, x, z, A + (v < 0 ? 0 : Math.PI), COLOR[i % 7]); }
    { const [x, z] = P(1.2, .27); b.shape('box', V(x, T + .004, z), V(.34, .1, .1), C('#2f8a4a'), { rot: E(0, -A, 0) }); b.shape('box', V(x, T + .06, z), V(.3, .03, .102), C('#cfe0ea'), { rot: E(0, -A, 0) }); }
    // las glorietitas de pasto con palmas, jacarandas y bancas
    for (const sd of [-1, 1]) for (let u = -1.6; u < 1.7; u += .4) { const [x, z] = P(u, sd * .75); if (!inF(x, z, .15) || hits(busy, x, z)) continue; if (Math.abs(u) < .5) { bed(b, x, z, .26, .16); banca(b, x, z + .02, -A); person(b, x, z, Math.floor(r() * 6), .03); } else if (r() < .5) palm(b, x, T, z, 1.4, r); else jacaranda(b, x, z, 1.1, r); busy.push({ x, z, r: .14 }); }
    gente(b, r, 24, () => { const [x, z] = P(-2 + r() * 4, (r() < .5 ? -1 : 1) * (.55 + r() * .15)); return hits(busy, x, z, -.02) || !inF(x, z, .15) ? null : [x, z]; });
    // los edificios y casas sueltos lejos de la avenida
    orilla(b, r, busy, (x, z) => Math.abs(-x * sa + z * ca) > 1.05, (x, z) => { const a = Math.atan2(-x, -z); if (r() < .3) { const h = .35 + r() * .3; b.shape('box', V(x, T, z), V(.2, h, .18), C(['#e8e4da', '#cfd8dc', '#f2ead8'][Math.floor(r() * 3)]), { rot: E(0, a, 0) }); for (let y = .06; y < h - .03; y += .06) b.shape('box', V(x + Math.sin(a) * .091, T + y, z + Math.cos(a) * .091), V(.16, .02, .004), C('#8fb3c9'), { rot: E(0, a, 0) }); } else if (r() < .6) casaTeja(b, r, x, z, a); else jacaranda(b, x, z, 1, r); }, { keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Pueblo de Tequila =====================
  // La parroquia y el tren mandan: la parroquia de Santiago de cantera con su torre al fondo de la plaza, con su
  // kiosko, sus portales y las casas de colores; a un lado la destilería vieja con su chacuaco humeando, los
  // barriles y la gente probando tequila; al frente, entre los campos de agave azul, pasa el tren de pasajeros con su
  // locomotora y sus vagones de colores.
  function tequila7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10630);
    const W = cunas(FLOWER7, lado(FLOWER7, CAMPO, (x, z) => z < .55 ? 'town' : 'field')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => CAMPO(k)), 10630, W.piso);
    const busy = [];
    // la parroquia de Santiago y la plaza con su kiosko
    const [fx, fz] = iglesia(b, -.35, -1.2, { w: .4, l: .75, h: .32, col: CANT, trim: CANT3, front: '#e2ccaa', dome: '#d8a060', roof: '#d0c0a0', towers: 1, th: .8, tw: .15, r });
    busy.push({ x: -.35, z: -1.2, r: .5 });
    const PZ = -.25; b.shape('box', V(-.35, T - .002, PZ), V(1.1, .012, .7), C('#ddd3c0'));
    kiosko(b, -.35, PZ, 1.0, '#3a6a5a'); busy.push({ x: -.35, z: PZ, r: .34 });
    for (const [x, z] of [[-.8, PZ - .22], [.1, PZ - .22], [-.8, PZ + .22], [.1, PZ + .22]]) { laurel(b, x, z, 1.0, r); busy.push({ x, z, r: .12 }); }
    for (const [x, z] of [[-.6, PZ + .3], [-.1, PZ + .3]]) banca(b, x, z, 0);
    // portales con casas de colores a los lados de la plaza
    for (const [x0, z0, x1, z1, fx2] of [[-1.25, -.85, -1.25, .15, 1], [.55, -.85, .55, .15, -1]]) { arcos(b, x0 + fx2 * .02, z0, x1 + fx2 * .02, z1, 5, .18, CASAS[(x0 > 0) + 1], true); b.shape('box', V(x0 - fx2 * .12, T, (z0 + z1) / 2), V(.24, .3, z1 - z0), C(CASAS[(x0 > 0) + 1])); b.gable(x0 - fx2 * .12, T + .3, (z0 + z1) / 2, .27, z1 - z0 + .02, .08, C('#b8553a'), Math.PI / 2); busyLine(busy, x0, z0, x1, z1, .18); }
    // la destilería vieja: casco, chacuaco, barriles y la gente probando
    const DX = 1.3, DZ = -.6;
    b.shape('box', V(DX, T, DZ), V(.5, .24, .4), C('#f2e0c0'), { rot: E(0, -.4, 0) }); b.gable(DX, T + .24, DZ, .54, .44, .12, C('#a8432e'), -.4);
    b.shape('cyl12', V(DX + .2, T, DZ - .3), V(.055, .62, .055), C('#b8643a')); b.shape('cyl12', V(DX + .2, T + .62, DZ - .3), V(.07, .03, .07), C('#a8583a')); humo(b, r, DX + .2, T + .67, DZ - .3, 4);
    for (let k = 0; k < 6; k++) b.shape('cyl12', V(DX - .35 + (k % 3) * .09, T + .04 + Math.floor(k / 3) * .07, DZ + .3), V(.04, .1, .04), C('#8a5a3a'), { rot: E(Math.PI / 2, 0, .4) });
    for (let k = 0; k < 4; k++) { person(b, DX - .05 + k * .08, DZ + .35, k); b.shape('cyl12', V(DX - .03 + k * .08, T + .06, DZ + .37), V(.006, .015, .006), C('#f2e8c0')); }
    busy.push({ x: DX, z: DZ, r: .35 }, { x: DX - .25, z: DZ + .32, r: .18 });
    // los campos de agave al frente y el tren que pasa entre ellos
    const TRZ = x => .95 + x * .12;
    for (let x = -2.4; x < 2.4; x += .08) { const z = TRZ(x); if (!inF(x, z, .05)) continue; b.shape('box', V(x, T, z), V(.03, .008, .14), C('#6e5238')); }
    for (const sd of [-1, 1]) { const x0 = -2.3, x1 = 2.3; if (true) seg(b, x0, TRZ(x0) + sd * .045, x1, TRZ(x1) + sd * .045, .01, .012, '#5a5a5a', T + .008); }
    const ang = Math.atan(.12), vag = (x, col, loco) => { const z = TRZ(x); if (!inF(x, z, .12)) return; const R = E(0, -ang, 0); if (loco) { b.shape('box', V(x, T + .02, z), V(.3, .09, .11), C('#2a2a2a'), { rot: R }); b.shape('cyl12', V(x + .06, T + .1, z), V(.05, .18, .05), C('#2a2a2a'), { rot: E2(Math.PI / 2, Math.PI / 2 - ang, 0) }); b.shape('box', V(x - .1, T + .1, z), V(.1, .1, .11), C('#c8352e'), { rot: R }); b.shape('cyl12', V(x + .1, T + .11, z), V(.02, .07, .02), C('#2a2a2a')); humo(b, r, x + .1, T + .2, z, 3); } else { b.shape('box', V(x, T + .02, z), V(.34, .14, .12), C(col), { rot: R }); b.shape('box', V(x, T + .1, z), V(.3, .035, .122), C('#cfe0ea'), { rot: R }); b.shape('box', V(x, T + .16, z), V(.36, .012, .13), C('#f2efe6'), { rot: R }); for (let k = 0; k < 3; k++) person(b, x - .1 + k * .1, z + .045, k, .06); } };
    vag(.95, '', true); vag(.55, '#c8352e'); vag(.17, '#f2c230'); vag(-.21, '#2f6fb5'); vag(-.59, '#3a9a5a');
    busyLine(busy, -2.3, TRZ(-2.3), 2.3, TRZ(2.3), .14);
    const ag = .25, cg = Math.cos(ag), sg = Math.sin(ag);
    for (let u = -2.4; u < 2.4; u += .2) for (let v = .6; v < 2.6; v += .17) { const x = u * cg - (v - 1.5) * sg * .3, z = v; if (at(x, z) !== 'field' || !inF(x, z, .08) || hits(busy, x, z)) continue; agave(b, x, z, 1.2); }
    gente(b, r, 24, () => { const x = -1.3 + r() * 2.6, z = -.85 + r() * 1.2; return hits(busy, x, z, .02) || at(x, z) !== 'town' ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => at(x, z) === 'town' && (z < -1.55 || Math.abs(x) > 1.6), (x, z) => { if (r() < .55) casaTeja(b, r, x, z, Math.atan2(-x, -z)); else tree(b, x, T, z, 1.9, r, '#6f9044'); }, { keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Glorieta de la Minerva =====================
  // La Minerva manda: la diosa de bronce alta con su casco, su lanza y su escudo, de pie sobre su pedestal alto de
  // cantera, en medio de la fuente redonda con sus chorros; la glorieta enorme con el tráfico dando vuelta y las
  // avenidas que salen; la afición celebrando con sus banderas rojiblancas alrededor de la fuente; palmas y
  // jacarandas, edificios y casas sueltos.
  function minerva7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10640);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 10640, W.piso);
    const busy = [], X = 0, Z = -.05;
    // la glorieta: el anillo de asfalto, sus avenidas y el tráfico dando vuelta
    b.shape('cyl12', V(X, T + .002, Z), V(1.35, .01, 1.35), C('#8f8a80')); b.shape('cyl12', V(X, T + .004, Z), V(.88, .012, .88), C('#e2d8c4'));
    for (const a of [.4, 2.0, 3.6, 5.0]) { const x0 = X + Math.cos(a) * 1.2, z0 = Z + Math.sin(a) * 1.2, x1 = X + Math.cos(a) * 2.6, z1 = Z + Math.sin(a) * 2.6; strip(b, x0, z0, x1, z1, .6, '#8f8a80', T + .003); strip(b, x0, z0, x1, z1, .08, '#8fbf62', T + .006); busyLine(busy, x0, z0, x1, z1, .3); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + r() * .2, d = 1.03 + (i % 2) * .16, x = X + Math.cos(a) * d, z = Z + Math.sin(a) * d; if (!inF(x, z, .08)) continue; carA(b, x, z, -a - Math.PI / 2, COLOR[i % 7]); }
    // la fuente redonda con sus chorros
    b.shape('cyl12', V(X, T, Z), V(.72, .06, .72), C(CANT2)); b.shape('cyl12', V(X, T + .004, Z), V(.66, .06, .66), C('#7fc4d4'));
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; b.shape('cone4', V(X + Math.cos(a) * .55, T + .06, Z + Math.sin(a) * .55), V(.014, .16, .014), C('#e8f6f8'), { rot: E(Math.sin(a) * -.35, 0, Math.cos(a) * .35) }); }
    // el pedestal de cantera, alto
    b.shape('box', V(X, T, Z), V(.34, .1, .34), C(CANT)); b.shape('box', V(X, T + .1, Z), V(.26, .42, .26), C(CANT)); b.shape('box', V(X, T + .52, Z), V(.3, .04, .3), C(CANT2));
    for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(X + u * .131, T + .22, Z + v * .131), V(v ? .14 : .004, .16, u ? .14 : .004), C(CANT3));
    // la Minerva: el cuerpo de bronce con su túnica, el casco con penacho, la lanza y el escudo
    const BR = '#4f6a5e', BR2 = '#5f7a6a', Y = T + .56;
    b.shape('cone8', V(X, Y, Z), V(.09, .28, .08), C(BR)); b.shape('box', V(X, Y + .26, Z), V(.11, .14, .07), C(BR2));
    b.shape('oct1', V(X, Y + .45, Z), V(.04, .045, .04), C(BR)); b.shape('ico1', V(X, Y + .48, Z - .005), V(.048, .035, .05), C(BR2)); b.shape('box', V(X, Y + .52, Z - .02), V(.012, .05, .08), C('#c8b070'));
    bar(b, V(X + .07, Y + .33, Z), V(X + .13, Y + .55, Z + .02), .018, BR); bar(b, V(X + .13, Y - .05, Z + .02), V(X + .13, Y + .82, Z + .02), .006, BR2); b.shape('cone4', V(X + .13, Y + .82, Z + .02), V(.018, .06, .018), C('#c8b070'));
    b.shape('cyl12', V(X - .1, Y + .22, Z + .04), V(.07, .014, .07), C(BR2), { rot: E2(Math.PI / 2, -.4, 0) }); b.shape('oct1', V(X - .105, Y + .22, Z + .055), V(.018, .018, .008), C('#c8b070'));
    busy.push({ x: X, z: Z, r: .75 });
    // la afición celebrando alrededor de la fuente, con sus banderas rojiblancas
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + r() * .1, d = .76 + r() * .08, x = X + Math.cos(a) * d, z = Z + Math.sin(a) * d; person(b, x, z, i % 3 ? 1 : 2); if (i % 3 === 0) { b.shape('box', V(x, T + .06, z), V(.004, .12, .004), C('#5a5a5a')); for (let k = 0; k < 3; k++) b.shape('box', V(x + .025, T + .14 - k * .018, z), V(.045, .018, .003), C(k % 2 ? '#fbfaf6' : '#c8352e'), { rot: E(0, -a, 0) }); } }
    // palmas y jacarandas en las esquinas y edificios y casas sueltos
    for (const a of [1.2, 2.8, 4.3, 5.8]) { const x = X + Math.cos(a) * 1.65, z = Z + Math.sin(a) * 1.65; if (!inF(x, z, .15)) continue; palm(b, x, T, z, 1.5, r); busy.push({ x, z, r: .12 }); }
    gente(b, r, 12, () => { const a = r() * 6.283, d = 1.42 + r() * .25, x = X + Math.cos(a) * d, z = Z + Math.sin(a) * d; return hits(busy, x, z, .02) || !inF(x, z, .15) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.hypot(x - X, z - Z) > 1.55, (x, z) => { const a = Math.atan2(-x, -z); if (r() < .3) { const h = .4 + r() * .35; b.shape('box', V(x, T, z), V(.22, h, .2), C(['#e8e4da', '#cfd8dc', '#f2ead8', '#d8c8b0'][Math.floor(r() * 4)]), { rot: E(0, a, 0) }); for (let y = .06; y < h - .03; y += .06) b.shape('box', V(x + Math.sin(a) * .101, T + y, z + Math.cos(a) * .101), V(.18, .02, .004), C('#8fb3c9'), { rot: E(0, a, 0) }); } else if (r() < .55) casaTeja(b, r, x, z, a); else jacaranda(b, x, z, 1.05, r); }, { keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Destilería de tequila (rincón de 3) =====================
  // Los hornos mandan: los dos hornos de mampostería con su puerta de arco, las piñas cocidas color miel en montón
  // y la carreta de piñas crudas; la tahona: la rueda de piedra que jala la mula dando vueltas en su pileta; las
  // tinas de fermentar, los alambiques de cobre con su cuello y su serpentín; la bodega con las barricas apiladas; el
  // chacuaco humeando, la gente trabajando; agaves en la orilla.
  function tequilera3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10700);
    const W = cunas(T3, lado(T3, CAMPO, (x, z) => Math.hypot(x - .55, z - .8) < .9 ? 'town' : 'field')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(CAMPO)), 10700, W.piso);
    const busy = [], COB = '#c8743a';
    // los hornos de mampostería con su puerta de arco
    for (const [x, z] of [[.05, .15], [.45, .02]]) { b.shape('box', V(x, T, z), V(.34, .24, .28), C('#b8a890')); b.shape('cyl12', V(x, T + .24, z), V(.15, .28, .13), C('#a89a82'), { rot: E(0, 0, Math.PI / 2) }); b.shape('box', V(x, T, z + .141), V(.12, .13, .006), C('#2a2420')); b.shape('cyl12', V(x, T + .13, z + .141), V(.06, .006, .06), C('#2a2420'), { rot: E(Math.PI / 2, 0, 0) }); busy.push({ x, z, r: .2 }); }
    for (let k = 0; k < 14; k++) b.shape('ico1', V(.15 + (k % 5) * .07, T + .03 + Math.floor(k / 5) * .045, .42 + (k % 2) * .04), V(.04, .035, .04), C(k % 3 ? '#c8864a' : '#b8743a'));
    person(b, .5, .45, 3); busy.push({ x: .3, z: .45, r: .2 });
    { const x = -.25, z = .55; b.shape('box', V(x, T + .05, z), V(.16, .06, .26), C('#8a6040')); for (const e of [-1, 1]) b.shape('cyl12', V(x + e * .09, T + .04, z), V(.04, .006, .04), C('#5a3a2a'), { rot: E(0, 0, Math.PI / 2) }); for (let k = 0; k < 6; k++) b.shape('ico1', V(x - .03 + (k % 2) * .06, T + .14, z - .08 + Math.floor(k / 2) * .07), V(.035, .03, .035), C('#e8dcb0')); busy.push({ x, z, r: .16 }); }
    // la tahona: la rueda de piedra jalada por la mula en su pileta
    const TX = .45, TZ = .9;
    b.shape('cyl12', V(TX, T, TZ), V(.3, .04, .3), C('#b8a890')); b.shape('cyl12', V(TX, T + .002, TZ), V(.25, .04, .25), C('#c8a060'));
    b.shape('cyl12', V(TX, T, TZ), V(.03, .18, .03), C('#7a5a3a')); bar(b, V(TX, T + .14, TZ), V(TX + .28, T + .1, TZ + .05), .008, '#7a5a3a');
    b.shape('cyl12', V(TX + .15, T + .04, TZ + .025), V(.1, .05, .1), C('#8a8478'), { rot: E2(0, Math.PI / 2 + .18, Math.PI / 2) });
    { const x = TX + .32, z = TZ + .06; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(x + u * .015, T, z + v * .035), V(.008, .05, .008), C('#4a3a2a')); b.shape('box', V(x, T + .05, z), V(.035, .035, .1), C('#6a5a4a')); b.shape('box', V(x, T + .08, z + .06), V(.02, .03, .04), C('#6a5a4a')); }
    busy.push({ x: TX, z: TZ, r: .38 });
    // las tinas de fermentar y los alambiques de cobre
    for (let k = 0; k < 3; k++) { const x = 1.05 + k * .17, z = .45; b.shape('cyl12', V(x, T, z), V(.07, .12, .07), C('#8a6040')); b.shape('cyl12', V(x, T + .115, z), V(.06, .006, .06), C('#e8dcb0')); }
    for (let k = 0; k < 2; k++) { const x = 1.15 + k * .25, z = .85; b.shape('cyl12', V(x, T, z), V(.07, .12, .07), C(COB)); b.shape('ico1', V(x, T + .14, z), V(.07, .06, .07), C(COB)); bar(b, V(x, T + .19, z), V(x + .12, T + .14, z + .05), .012, COB); b.shape('cyl12', V(x + .14, T, z + .06), V(.035, .1, .035), C('#9a6a3a')); }
    person(b, 1.3, .65, 1); busy.push({ x: 1.2, z: .45, r: .2 }, { x: 1.27, z: .85, r: .22 });
    // la bodega con las barricas y el chacuaco humeando
    const BX = .55, BZ = 1.5;
    b.shape('box', V(BX, T, BZ), V(.6, .22, .3), C(CANT)); b.gable(BX, T + .22, BZ, .64, .34, .1, C('#a8432e'));
    for (let k = 0; k < 8; k++) b.shape('cyl12', V(BX - .27 + (k % 4) * .09, T + .04 + Math.floor(k / 4) * .07, BZ - .2), V(.04, .1, .04), C('#8a5a3a'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('cyl12', V(BX + .4, T, BZ - .05), V(.05, .55, .05), C('#b8643a')); humo(b, r, BX + .4, T + .58, BZ - .05, 3);
    busy.push({ x: BX, z: BZ, r: .35 }, { x: BX + .4, z: BZ - .05, r: .08 });
    gente(b, r, 5, () => { const x = r() * 1.6, z = .2 + r() * 1.4; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    fill3(b, r, busy, { step: .2, keep: .8, m: .07, test: (x, z) => at(x, z) === 'field', plant: (x, z) => { agave(b, x, z, 1.1); busy.push({ x, z, r: .07 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Vidrio soplado (rincón de 3) =====================
  // El horno manda: el horno redondo de ladrillo con su boca encendida; los sopladores con sus cañas largas y la
  // bola de vidrio al rojo en la punta, uno soplando, otro dando forma en la mesa; los estantes llenos de jarras,
  // vasos y botellones azules y verdes con su burbuja; la tienda de la galería con su toldo; la gente mirando.
  function vidrio3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10710);
    const W = cunas(T3, lado(T3, TP, () => 'town'));
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 10710, W.piso);
    const busy = [], VID = ['#3a7ac8', '#2fa3b9', '#5ab06a', '#6ac0d8', '#2f5fa8'];
    // el taller: techo en postes y el horno de ladrillo encendido
    const HX = .45, HZ = .55;
    for (const [dx, dz] of [[-.4, -.3], [.4, -.3], [-.4, .3], [.4, .3]]) b.shape('cyl6', V(HX + dx, T, HZ + dz), V(.015, .32, .015), C('#6a4a30'));
    b.gable(HX, T + .32, HZ, .9, .7, .12, C('#a8432e'));
    b.shape('cyl12', V(HX - .15, T, HZ - .1), V(.2, .22, .2), C('#a8583a')); b.shape('ico1', V(HX - .15, T + .22, HZ - .1), V(.2, .14, .2), C('#a8583a'));
    b.shape('cyl12', V(HX - .15, T + .14, HZ + .095), V(.06, .006, .06), C('#f28a1a'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('cyl12', V(HX - .15, T + .14, HZ + .1), V(.035, .006, .035), C('#f6d040'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('cyl12', V(HX - .15, T + .32, HZ - .1), V(.03, .14, .03), C('#8a8a8a')); humo(b, r, HX - .15, T + .48, HZ - .1, 2);
    // los sopladores con sus cañas y la bola al rojo
    for (const [x, z, a, y] of [[HX + .05, HZ + .22, 2.6, .12], [HX + .28, HZ + .05, 1.4, .08]]) { person(b, x, z, 2); const ex = x + Math.sin(a) * .3, ez = z + Math.cos(a) * .3; bar(b, V(x, T + y, z), V(ex, T + y - .02, ez), .004, '#3a3a3a'); b.shape('oct1', V(ex, T + y - .02, ez), V(.025, .025, .025), C('#f28a1a')); }
    b.shape('box', V(HX + .2, T + .06, HZ - .15), V(.24, .012, .12), C('#5a5a5a')); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(HX + .2 + u * .1, T, HZ - .15 + v * .05), V(.01, .06, .01), C('#3a3a3a')); person(b, HX + .2, HZ - .25, 4);
    busy.push({ x: HX, z: HZ, r: .5 });
    // los estantes llenos de piezas azules y verdes
    const pieza = (x, y, z, k) => { const c = C(VID[k % 5]); if (k % 3 === 0) { b.shape('cyl12', V(x, y, z), V(.022, .06, .022), c); b.shape('cyl12', V(x, y + .06, z), V(.012, .02, .012), c); } else if (k % 3 === 1) b.shape('cyl12', V(x, y, z), V(.016, .035, .016), c); else { b.shape('ico1', V(x, y + .03, z), V(.03, .03, .03), c); b.shape('cyl12', V(x, y + .055, z), V(.01, .025, .01), c); } };
    for (const [x0, z0] of [[.0, 1.15], [.95, 1.25]]) { for (let j = 0; j < 3; j++) { b.shape('box', V(x0, T + .04 + j * .1, z0), V(.4, .012, .1), C('#8a6040')); for (let k = 0; k < 5; k++) pieza(x0 - .16 + k * .08, T + .052 + j * .1, z0, k + j * 2); } for (const e of [-1, 1]) b.shape('box', V(x0 + e * .2, T, z0), V(.012, .3, .1), C('#6a4a30')); busy.push({ x: x0, z: z0, r: .24 }); }
    // la galería con su toldo y la gente mirando
    const GX = 1.2, GZ = .3; b.shape('box', V(GX, T, GZ), V(.36, .24, .24), C('#f2c230'), { rot: E(0, -.5, 0) }); b.shape('box', V(GX - .05, T + .2, GZ + .14), V(.4, .012, .14), C('#2fa3d9'), { rot: E(-.3, -.5, 0) }); for (let k = 0; k < 3; k++) pieza(GX - .12 + k * .1, T + .06, GZ + .14 - k * .05, k); busy.push({ x: GX, z: GZ, r: .24 });
    gente(b, r, 10, () => { const x = r() * 1.6, z = .2 + r() * 1.6; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    fill3(b, r, busy, { step: .32, keep: .45, m: .08, test: (x, z) => Math.hypot(x - .5, z - .87) > .85 && r() < mancha(x, z) + .2, plant: (x, z) => { if (r() < .45) casaTeja(b, r, x, z, Math.atan2(.5 - x, .87 - z)); else jacaranda(b, x, z, .95, r); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Taller de equipales (rincón de 3) =====================
  // Los equipales mandan: frente al taller, las torres de equipales apilados, los sillones de cuero café con su
  // asiento redondo y sus varas cruzadas, las mesas redondas; los artesanos amarrando el cuero y tejiendo las varas;
  // la camioneta cargando; el taller con su corredor; árboles sueltos.
  function equipales3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10720);
    const W = cunas(T3, lado(T3, TP, () => 'town'));
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 10720, W.piso);
    const busy = [], CUERO = ['#a8683a', '#b8784a', '#8a5a32'];
    // el equipal: las varas cruzadas en X, el asiento redondo y el respaldo de cuero
    const equipal = (x, y, z, a, k = 0) => {
      for (let m = 0; m < 6; m++) { const aa = m / 6 * 6.283; bar(b, V(x + Math.cos(aa) * .045, y, z + Math.sin(aa) * .045), V(x + Math.cos(aa + 1.2) * .04, y + .06, z + Math.sin(aa + 1.2) * .04), .004, '#c8a868'); }
      b.shape('cyl12', V(x, y + .06, z), V(.05, .015, .05), C(CUERO[k % 3]));
      b.shape('cyl12', V(x - Math.sin(a) * .035, y + .075, z - Math.cos(a) * .035), V(.05, .06, .015), C(CUERO[(k + 1) % 3]), { rot: E(0, a, 0) });
    };
    // las torres de equipales apilados y los sillones al frente
    for (let t = 0; t < 4; t++) { const x = .1 + t * .2, z = .95; for (let k = 0; k < 3 + (t % 2); k++) equipal(x, T + k * .09, z, 0, t + k); busy.push({ x, z, r: .08 }); }
    for (let k = 0; k < 5; k++) { const x = .0 + k * .22, z = 1.3; equipal(x, T, z, (k - 2) * .3, k); busy.push({ x, z, r: .07 }); }
    for (const [x, z] of [[.95, .95], [1.25, 1.2]]) { for (let m = 0; m < 6; m++) { const aa = m / 6 * 6.283; bar(b, V(x + Math.cos(aa) * .06, T, z + Math.sin(aa) * .06), V(x + Math.cos(aa + 1.2) * .05, T + .09, z + Math.sin(aa + 1.2) * .05), .004, '#c8a868'); } b.shape('cyl12', V(x, T + .09, z), V(.1, .012, .1), C('#d8b880')); for (const e of [-1, 1]) equipal(x + e * .14, T, z, e * 1.57, e + 2); busy.push({ x, z, r: .2 }); }
    // los artesanos amarrando el cuero y tejiendo las varas
    for (const [x, z, k] of [[.25, .62, 1], [.6, .62, 3], [1.05, .62, 2]]) { person(b, x, z, k, -.02); equipal(x + .07, T, z + .05, 0, k); for (let m = 0; m < 4; m++) bar(b, V(x - .08, T, z + .05 + m * .02), V(x - .02, T + .05, z + .05 + m * .02), .003, '#c8a868'); busy.push({ x, z, r: .1 }); }
    // el taller con su corredor, la camioneta cargando
    const HX = .55, HZ = .2; b.shape('box', V(HX, T, HZ), V(.8, .24, .26), C('#e8dcc4')); b.gable(HX, T + .24, HZ + .06, .86, .42, .1, C('#b8553a')); for (const sd of [-1, 0, 1]) b.shape('cyl6', V(HX + sd * .38, T, HZ + .25), V(.012, .24, .012), C('#6a4a30')); b.shape('box', V(HX, T, HZ + .132), V(.14, .16, .006), C('#5a3a2a'));
    for (let k = 0; k < 6; k++) b.shape('box', V(HX - .35 + k * .14, T + .2, HZ + .2), V(.004, .06, .004), C('#c8a868'));
    busy.push({ x: HX, z: HZ + .08, r: .45 });
    { const x = 1.35, z = .5, a = -.5; b.shape('box', V(x, T + .02, z), V(.26, .07, .13), C('#e8e4da'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.cos(a) * .08, T + .09, z - Math.sin(a) * .08), V(.09, .06, .12), C('#e8e4da'), { rot: E(0, a, 0) }); for (let k = 0; k < 3; k++) equipal(x - Math.cos(a) * (.02 + k * .05), T + .09, z + Math.sin(a) * (.02 + k * .05), 0, k); busy.push({ x, z, r: .17 }); person(b, x - .1, z + .15, 0); }
    gente(b, r, 6, () => { const x = r() * 1.6, z = .6 + r() * 1.1; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    fill3(b, r, busy, { step: .32, keep: .45, m: .08, test: (x, z) => Math.hypot(x - .5, z - .87) > .85 && r() < mancha(x, z) + .2, plant: (x, z) => { if (r() < .35) casaTeja(b, r, x, z, Math.atan2(.5 - x, .87 - z)); else jacaranda(b, x, z, .95, r); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Birriería (rincón de 3) =====================
  // Las ollas mandan: bajo el toldo, las ollas de barro grandes con la birria humeando sobre el fogón, el cocinero
  // sirviendo y la que hace las tortillas en el comal; las mesas largas de mantel con la gente comiendo su plato de
  // birria con consomé rojo, las tortillas y la cebolla; el papel picado arriba; las casas de colores alrededor.
  function birria3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10730);
    const W = cunas(T3, lado(T3, TP, () => 'town'));
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 10730, W.piso);
    const busy = [];
    // el fogón con las ollas de barro humeando, bajo su toldo
    const FX = .35, FZ = .4;
    for (const [dx, dz] of [[-.35, -.2], [.35, -.2], [-.35, .2], [.35, .2]]) b.shape('cyl6', V(FX + dx, T, FZ + dz), V(.012, .3, .012), C('#8a8a8a'));
    b.shape('box', V(FX, T + .3, FZ), V(.8, .012, .5), C('#c8352e'), { rot: E(-.08, 0, 0) });
    b.shape('box', V(FX, T, FZ - .08), V(.6, .1, .2), C('#b8a890'));
    for (let k = 0; k < 3; k++) { const x = FX - .2 + k * .2, z = FZ - .08; b.shape('cyl12', V(x, T + .1, z), V(.08, .12, .08), C('#a8583a')); b.shape('cyl12', V(x, T + .215, z), V(.068, .006, .068), C('#8a2a1a')); humo(b, r, x, T + .24, z, 3); b.shape('box', V(x, T + .06, z + .1), V(.06, .04, .006), C('#f28a1a')); }
    person(b, FX + .05, FZ + .12, 3); bar(b, V(FX + .07, T + .07, FZ + .1), V(FX + .1, T + .2, FZ - .05), .004, '#8a6a48');
    { const x = FX + .45, z = FZ + .1; b.shape('cyl12', V(x, T + .07, z), V(.08, .01, .08), C('#3a3a3a')); b.shape('box', V(x, T, z), V(.12, .07, .12), C('#b8a890')); person(b, x + .1, z + .05, 2); }
    busy.push({ x: FX, z: FZ, r: .42 });
    // las mesas largas con la gente comiendo su birria
    const MAN = ['#2fa3d9', '#f2c230', '#e84a8a', '#3a9a5a'];
    for (let i = 0; i < 3; i++) { const x = .3 + i * .1, z = .95 + i * .35; b.shape('box', V(x + .2, T, z), V(.6, .05, .14), C(MAN[i])); b.shape('box', V(x + .2, T + .05, z), V(.62, .004, .15), C('#fbfaf6')); for (let k = 0; k < 4; k++) { const px = x - .02 + k * .15; b.shape('cyl12', V(px, T + .054, z), V(.025, .012, .025), C('#c84a2a')); for (const sd of [-1, 1]) person(b, px, z + sd * .11, k + i + sd, .01); } b.shape('cyl12', V(x + .2, T + .055, z), V(.03, .02, .03), C('#e8dcb0')); busy.push({ x: x + .2, z, r: .32 }); }
    // el papel picado arriba
    for (const [x0, z0, x1, z1] of [[-.1, .8, 1.3, .9], [.05, 1.2, 1.35, 1.3]]) { bar(b, V(x0, T + .32, z0), V(x1, T + .32, z1), .0015, '#5a5a5a'); for (let k = 1; k < 9; k++) { const f = k / 9; b.shape('box', V(x0 + (x1 - x0) * f, T + .29, z0 + (z1 - z0) * f), V(.045, .05, .002), C(COLOR[k % 7])); } }
    gente(b, r, 6, () => { const x = r() * 1.6, z = .3 + r() * 1.6; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    fill3(b, r, busy, { step: .3, keep: .5, m: .08, test: (x, z) => (z > 1.85 || x > 1.45 || x < -.15) && r() < mancha(x, z) + .2, plant: (x, z) => { if (r() < .5) casaTeja(b, r, x, z, Math.atan2(.5 - x, .87 - z)); else jacaranda(b, x, z, .95, r); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Charreada (rincón de 3) =====================
  // El lienzo manda: el lienzo charro en forma de cerradura, con el callejón largo y el ruedo redondo de barda
  // blanca con franja roja; adentro la escaramuza de las amazonas con sus vestidos amplios de colores, galopando en
  // formación, y el charro lazando; las gradas llenas de gente con sombrero y las banderas; los caballos ensillados
  // esperando, los árboles.
  function charreada3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10740);
    const OWN = SIDE('grass', 'grass', 'town', 'grass', 'field', 'grass');
    const W = cunas(T3, lado(T3, OWN, () => 'grass'));
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(OWN)), 10740, W.piso);
    const busy = [], RX = .6, RZ = 1.05, RR = .5;
    // el ruedo: arena, barda blanca con franja roja
    b.shape('cyl12', V(RX, T - .002, RZ), V(RR, .012, RR), C('#c8a878'));
    for (let k = 0; k < 28; k++) { const a = k / 28 * 6.283; if (Math.abs(a - 4.0) < .25) continue; const x = RX + Math.cos(a) * RR, z = RZ + Math.sin(a) * RR; b.shape('box', V(x, T, z), V(.12, .1, .03), C('#fbfaf6'), { rot: E(0, -a + Math.PI / 2, 0) }); b.shape('box', V(x, T + .07, z), V(.12, .015, .032), C('#c8352e'), { rot: E(0, -a + Math.PI / 2, 0) }); }
    // el callejón largo hacia el noroeste
    const ca = Math.cos(4.0), sa = Math.sin(4.0), C0 = [RX + ca * RR, RZ + sa * RR], C1 = [RX + ca * (RR + .9), RZ + sa * (RR + .9)];
    { const mx = (C0[0] + C1[0]) / 2, mz = (C0[1] + C1[1]) / 2; b.shape('box', V(mx, T - .002, mz), V(.9, .012, .2), C('#c8a878'), { rot: E(0, -4.0, 0) }); for (const sd of [-1, 1]) { const ox = -sa * sd * .11, oz = ca * sd * .11; seg(b, C0[0] + ox, C0[1] + oz, C1[0] + ox, C1[1] + oz, .03, .1, '#fbfaf6'); seg(b, C0[0] + ox, C0[1] + oz, C1[0] + ox, C1[1] + oz, .032, .015, '#c8352e', T + .07); } }
    busyLine(busy, ...C0, ...C1, .15); busy.push({ x: RX, z: RZ, r: RR + .05 });
    // la escaramuza: las amazonas de vestidos amplios galopando en formación
    const VES = ['#e84a8a', '#f2c230', '#2fa3d9', '#3a9a5a', '#e8433a', '#9b59b6', '#f07a3a', '#fbfaf6'];
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283, d = RR * .55, x = RX + Math.cos(a) * d, z = RZ + Math.sin(a) * d * .9, h = -a + Math.PI;
      const s = Math.sin(h), c = Math.cos(h); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(x + c * u * .014 + s * v * .03, T, z - s * u * .014 + c * v * .03), V(.007, .045, .007), C('#4a3a2a'), { rot: E(v * .3, h, 0) });
      b.shape('box', V(x, T + .045, z), V(.03, .03, .09), C(['#8a5a3a', '#2a2a2a', '#c8a070'][k % 3]), { rot: E(0, h, 0) }); bar(b, V(x + s * .04, T + .06, z + c * .04), V(x + s * .06, T + .09, z + c * .06), .01, '#8a5a3a');
      b.shape('cone8', V(x, T + .07, z), V(.04, .045, .04), C(VES[k])); person(b, x, z, 2, .085); b.shape('cyl12', V(x, T + .145, z), V(.026, .004, .026), C('#2a2a2a')); }
    { const x = RX + .05, z = RZ - .05; person(b, x, z, 0); b.shape('cyl12', V(x, T + .062, z), V(.03, .005, .03), C('#e8d39a')); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; b.shape('oct1', V(x + Math.cos(a) * .08, T + .09, z + Math.sin(a) * .08), V(.004, .004, .004), C('#c8a868')); } }
    // las gradas llenas al este, con las banderas
    for (let j = 0; j < 3; j++) { const d = RR + .1 + j * .08; for (let k = 0; k < 9; k++) { const a = -.9 + k * .22, x = RX + Math.cos(a) * d, z = RZ + Math.sin(a) * d; if (!inT3(x, z, .05)) continue; b.shape('box', V(x, T, z), V(.08, .04 + j * .05, .08), C('#d8d0c0'), { rot: E(0, -a, 0) }); person(b, x, z, k + j, .04 + j * .05); b.shape('cyl12', V(x, T + .1 + j * .05, z), V(.022, .004, .022), C(j % 2 ? '#e8d39a' : '#2a2a2a')); } }
    for (const a of [-1.0, 1.1]) { const x = RX + Math.cos(a) * (RR + .38), z = RZ + Math.sin(a) * (RR + .38); if (!inT3(x, z, .05)) continue; b.shape('box', V(x, T, z), V(.008, .4, .008), C('#5a5a5a')); for (let k = 0; k < 3; k++) b.shape('box', V(x + .05, T + .32, z - .03 + k * .03), V(.1, .06, .03), C(['#2f8a4a', '#fbfaf6', '#c8352e'][k])); }
    busy.push({ x: RX + .55, z: RZ, r: .35 });
    // los caballos ensillados esperando y los árboles
    for (const [x, z, a] of [[.0, .2, .8], [.18, .15, 1.0], [-.15, .35, .5]]) { cow(b, x, T, z, a, r, true); b.shape('box', V(x, T + .07, z), V(.04, .015, .04), C('#5a3a22')); busy.push({ x, z, r: .08 }); }
    fill3(b, r, busy, { step: .3, keep: .5, m: .08, test: (x, z) => r() < mancha(x, z) + .1, plant: (x, z) => { tree(b, x, T, z, 1.9, r, '#6f9044'); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Charales de Chapala (rincón de 3) =====================
  // Las canoas mandan: en el agua verde del lago, los pescadores en sus canoas tendiendo la red charalera entre
  // dos, y otro sacándola llena de charales plateados; el muelle de tablas con sus postes y los pelícanos blancos;
  // en la orilla del pueblo, los puestos con los charales dorados en sus bolsitas y la gente comprando.
  function charales3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(10750);
    const OWN = SIDE('water', 'water', 'water', 'water', 'town', 'town');
    const W = cunas(T3, lado(T3, OWN, (x, z) => z < .3 + x * .25 ? 'town' : 'water')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(OWN)), 10750, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    for (const [x, z] of puntos3(.24, r)) if (agua(x, z) && r() < .5) b.shape('cyl6', V(x, YW + .003, z), V(.16, .003, .12), C(r() < .5 ? '#8ab0a0' : '#7aa49a'));
    // la red charalera tendida entre dos canoas
    const N0 = [.2, 1.25], N1 = [.9, 1.55];
    cayuco(b, N0[0], YW + .01, N0[1], 1.2, 2); cayuco(b, N1[0], YW + .01, N1[1], 1.2, 2);
    for (let k = 0; k <= 8; k++) { const f = k / 8, x = N0[0] + (N1[0] - N0[0]) * f, z = N0[1] + (N1[1] - N0[1]) * f; b.shape('box', V(x, YW + .004, z), V(.08, .004, .006), C('#e8e4d8'), { rot: E(0, -Math.atan2(N1[1] - N0[1], N1[0] - N0[0]), 0) }); if (k % 2) b.shape('oct1', V(x, YW + .01, z), V(.01, .01, .01), C('#f07a1a')); }
    bar(b, V(...[N0[0], YW + .01, N0[1]]), V(N1[0], YW + .01, N1[1]), .002, '#d8d4c8');
    busy.push({ x: (N0[0] + N1[0]) / 2, z: (N0[1] + N1[1]) / 2, r: .4 });
    // el que saca la red llena de charales
    { const x = 1.3, z = 1.05; cayuco(b, x, YW + .01, z, 2.0, 1); b.shape('ico1', V(x + .08, YW + .04, z - .05), V(.05, .03, .04), C('#c8d0d8')); for (let k = 0; k < 6; k++) b.shape('box', V(x + .06 + (r() - .5) * .06, YW + .07, z - .05 + (r() - .5) * .04), V(.012, .003, .004), C('#e8ecf0')); busy.push({ x, z, r: .18 }); }
    // el muelle con sus postes y los pelícanos blancos
    const M0 = [.95, .55], M1 = [.35, 2.0];
    { const L = Math.hypot(M1[0] - M0[0], M1[1] - M0[1]), a = -Math.atan2(M1[1] - M0[1], M1[0] - M0[0]); b.shape('box', V((M0[0] + M1[0]) / 2, T - .01, (M0[1] + M1[1]) / 2), V(L, .015, .12), C('#a88158'), { rot: E(0, a, 0) }); for (let t = .1; t < 1; t += .2) { const x = M0[0] + (M1[0] - M0[0]) * t, z = M0[1] + (M1[1] - M0[1]) * t; for (const sd of [-1, 1]) b.shape('cyl6', V(x + sd * .05, YW - .03, z), V(.01, T - YW + .06, .01), C('#6e5238')); if (t > .3) { const ax = x + .07, a2 = r() * 6; b.shape('oct1', V(ax, T + .06, z), V(.022, .02, .034), C('#fbfaf6'), { rot: E(0, a2, 0) }); b.shape('oct1', V(ax + Math.sin(a2) * .03, T + .09, z + Math.cos(a2) * .03), V(.01, .012, .01), C('#fbfaf6')); b.shape('box', V(ax + Math.sin(a2) * .048, T + .085, z + Math.cos(a2) * .048), V(.008, .01, .04), C('#f2b040'), { rot: E(0, a2, 0) }); } } }
    busyLine(busy, ...M0, ...M1, .1);
    for (let i = 0; i < 6; i++) { const x = 1.3 + r() * .4, z = 1.55 + r() * .4; if (!agua(x, z) || !inT3(x, z, .08)) continue; const a = r() * 6; b.shape('oct1', V(x, YW + .02, z), V(.022, .02, .034), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('oct1', V(x + Math.sin(a) * .03, YW + .05, z + Math.cos(a) * .03), V(.01, .012, .01), C('#fbfaf6')); }
    // los puestos de charales en la orilla y la gente comprando
    for (let k = 0; k < 4; k++) { const x = -.1 + k * .32, z = .1 + k * .08 - .05; if (at(x, z) !== 'town' || !inT3(x, z, .1)) continue; stall(b, x, z, -.25, COLOR[k]); for (let m = 0; m < 4; m++) { b.shape('box', V(x - .03 + m * .02, T + .055, z + .01), V(.014, .03, .01), C('#f2e8c8')); b.shape('box', V(x - .03 + m * .02, T + .07, z + .01), V(.012, .01, .008), C('#d8a040')); } person(b, x, z - .1, k); person(b, x + .05, z + .12, k + 3); busy.push({ x, z, r: .14 }); }
    gente(b, r, 6, () => { const x = -.2 + r() * 1.6, z = -.2 + r() * .6; return hits(busy, x, z, .02) || at(x, z) !== 'town' || !inT3(x, z, .12) ? null : [x, z]; });
    fill3(b, r, busy, { step: .3, keep: .5, m: .08, test: (x, z) => at(x, z) === 'town' && z < .05 + x * .25, plant: (x, z) => { if (r() < .5) casaTeja(b, r, x, z, Math.PI * .9); else palm(b, x, T, z, 1.3, r); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }


  return {
    jal_agavero7: { name: 'Paisaje agavero · 7', cells: FLOWER7, make: agavero7 },
    jal_catedral7: { name: 'Catedral de Guadalajara · 7', cells: FLOWER7, make: catedral7 },
    jal_cabanas7: { name: 'Hospicio Cabañas · 7', cells: FLOWER7, make: cabanas7 },
    jal_degollado7: { name: 'Teatro Degollado · 7', cells: FLOWER7, make: degollado7 },
    jal_mariachis7: { name: 'Plaza de los Mariachis · 7', cells: FLOWER7, make: mariachis7 },
    jal_chapala7: { name: 'Malecón de Chapala · 7', cells: FLOWER7, make: chapala7 },
    jal_vallarta7: { name: 'Malecón de Puerto Vallarta · 7', cells: FLOWER7, make: vallarta7 },
    jal_tlaquepaque7: { name: 'Tlaquepaque · 7', cells: FLOWER7, make: tlaquepaque7 },
    jal_guachimontones7: { name: 'Guachimontones · 7', cells: FLOWER7, make: guachimontones7 },
    jal_mazamitla7: { name: 'Mazamitla · 7', cells: FLOWER7, make: mazamitla7 },
    jal_piedrotas7: { name: 'Las Piedrotas de Tapalpa · 7', cells: FLOWER7, make: piedrotas7 },
    jal_zapopan7: { name: 'Basílica de Zapopan · 7', cells: FLOWER7, make: zapopan7 },
    jal_arcos7: { name: 'Arcos Vallarta · 7', cells: FLOWER7, make: arcos7 },
    jal_tequila7: { name: 'Pueblo de Tequila · 7', cells: FLOWER7, make: tequila7 },
    jal_minerva7: { name: 'Glorieta de la Minerva · 7', cells: FLOWER7, make: minerva7 },
    jal_tequilera3: { name: 'Destilería de tequila · 3', cells: T3, make: tequilera3 },
    jal_vidrio3: { name: 'Vidrio soplado · 3', cells: T3, make: vidrio3 },
    jal_equipales3: { name: 'Taller de equipales · 3', cells: T3, make: equipales3 },
    jal_birria3: { name: 'Birriería · 3', cells: T3, make: birria3 },
    jal_charreada3: { name: 'Charreada · 3', cells: T3, make: charreada3 },
    jal_charales3: { name: 'Charales de Chapala · 3', cells: T3, make: charales3 },
  };
}
