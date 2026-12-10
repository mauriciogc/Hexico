// Un solo archivo por estado (4 dic): aquí están todas las joyas y rincones de Durango, hechos a mano (joyas de 7,
// rincones de 3; ids de estados-piezas.js con su huella: dgo_catedral7, dgo_aserradero3…). La ciudad de cantera del
// valle, el desierto del Bolsón de Mapimí con sus minas y sus pueblos fantasma, el viejo oeste de las películas y la
// Sierra Madre de pinos y barrancas. El monumento manda, con espacio abierto y gente; la pieza va llena pero sin
// relleno diminuto y apretado (la tinta solo marca siluetas); orillas que no se notan. Herramientas comunes en
// mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { nopal, fir, foam, cow, headframe } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste (los tramos de engine.js)
const SIDE = (...t) => k => t[k];
const TP = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const MONTE = SIDE('grass', 'forest', 'grass', 'forest', 'grass', 'grass');
const BOSQUE = SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass');
const DESIERTO = SIDE('desert', 'desert', 'grass', 'desert', 'desert', 'field');
const CAMPO = SIDE('field', 'field', 'grass', 'field', 'town', 'field');
const SALTO = SIDE('grass', 'water', 'grass', 'grass', 'forest', 'grass');
const PRESA = SIDE('water', 'water', 'water', 'water', 'forest', 'forest');
const MENONITA = SIDE('grass', 'field', 'grass', 'field', 'grass', 'field');
// la cantera clara de Durango
const CANT = '#e8d4b4', CANT2 = '#d6bc98', CANT3 = '#c4a680', OSCURO = '#3a2e26', BRONCE = '#5f6a5e';
const PIEDRA = ['#b8a890', '#a8987e', '#c4b49a', '#9c8c74'];
const ROCA = ['#a89a82', '#b8aa90', '#9a8c74', '#c2b49a'];
const MADERA = ['#a8805a', '#c8a070', '#9a7050', '#b88a60'];
const CASAS = ['#f2efe6', '#f6dc98', '#e8945a', '#f4b6c8', '#a6d8a0', '#7fc4d4', '#e8d4b4'];
const COLOR = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#fbf6ec', '#9b59b6'];
const TURQ = ['#4ab0b8', '#5fc0c4', '#3fa0b0'];

export function dgoPiezas(K) {
  const { T, mesh, floorBlend, person, strip, parkTree, jacaranda } = K;
  const { inF, hits, outerOf, grove, busyLine, humo, seg, bed, banca, iglesia, laurel, kiosko, stall, arcos, retablo,
    T3, inT3, out3, fill3, gente, cunas, YW, organo, mezquite, maguey, globero, mancha, lado, lancha } = manoKit(K);

  // ---------- reusables de Durango ----------
  const yuca = (b, r, x, z, s = 1, y = T) => { b.shape('cyl6', V(x, y, z), V(.014 * s, .2 * s, .014 * s), C('#8a7a5a')); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28 + r(); b.shape('cone4', V(x + Math.cos(a) * .02 * s, y + .2 * s, z + Math.sin(a) * .02 * s), V(.012 * s, .09 * s, .012 * s), C('#6f8a4a'), { rot: E(Math.sin(a) * .7, 0, -Math.cos(a) * .7) }); } };
  const gobernadora = (b, r, x, z, s = 1, y = T) => { for (let k = 0; k < 4; k++) b.shape('oct1', V(x + (r() - .5) * .06 * s, y + .03 * s + k * .012, z + (r() - .5) * .06 * s), V(.04 * s, .035 * s, .04 * s), C(['#7a8a4a', '#6a7a40', '#8a9a58'][k % 3])); };
  const pino = (b, r, x, z, s = 1, y = T) => fir(b, x, y, z, (1.4 + r() * .4) * s, r);
  // lo que crece en la orilla según el terreno
  const planta = (b, r, busy, at, yy) => (x, z) => {
    const y = typeof yy === 'function' ? yy(x, z) : yy, t = at ? at(x, z) : 'grass';
    if (t === 'desert') { const u = r(); if (u < .2) organo(b, r, x, z, 1.2, y); else if (u < .45) yuca(b, r, x, z, 1.2, y); else if (u < .6) nopal(b, x, y, z, 1.2, r); else if (u < .8) gobernadora(b, r, x, z, 1.3, y); else mezquite(b, r, x, z, 1.3, y); }
    else if (t === 'forest') { if (r() < .7) pino(b, r, x, z, 1, y); else tree(b, x, y, z, 1.9 + r() * .4, r, ['#5a7a40', '#647f44', '#4f6f3a'][Math.floor(r() * 3)]); }
    else if (t === 'field') { if (r() < .5) mezquite(b, r, x, z, 1.2, y); else return; }
    else if (t === 'water') return;
    else { if (r() < .35) tree(b, x, y, z, 1.8, r, '#6a8a48'); else if (r() < .3) pino(b, r, x, z, .9, y); else return; }
    busy.push({ x, z, r: .11 });
  };
  const orilla = (b, r, busy, test, { at = null, keep = .6, y = T, m = .05, step = .26 } = {}) => grove(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const orilla3 = (b, r, busy, test, { at = null, keep = .6, y = T, m = .06, step = .26 } = {}) => fill3(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inT3(x, z, .35) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const suelto = (b, r, busy, test, plant, { keep = .5, step = .32, m = .08 } = {}) => grove(b, r, busy, { step, keep, m, test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: (x, z) => { plant(x, z); busy.push({ x, z, r: .13 }); } });
  const loma = LOM => (x, z) => { let m = 0; for (const [lx, lz, rx, rz, h] of LOM) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
  const lomas = (b, LOM) => { for (const [x, z, rx, rz, h, col] of LOM) b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C(col)); return loma(LOM); };
  // casa de cantera o de color con su puerta, ventana con reja y cornisa
  const casa = (b, r, x, z, rot, { w = .24, h = .2, d = .2, y = T, col = null } = {}) => {
    const R = E(0, rot, 0), s = Math.sin(rot), c = Math.cos(rot), cl = col || CASAS[Math.floor(r() * CASAS.length)], f = d / 2 + .002;
    b.shape('box', V(x, y, z), V(w, h, d), C(cl), { rot: R }); b.shape('box', V(x, y, z), V(w + .004, .03, d + .004), C(CANT3), { rot: R }); b.shape('box', V(x, y + h, z), V(w + .014, .018, d + .014), C(CANT2), { rot: R });
    b.shape('box', V(x + s * f - c * w * .22, y, z + c * f + s * w * .22), V(.045, .1, .004), C('#5a3a2a'), { rot: R });
    b.shape('box', V(x + s * f + c * w * .2, y + h * .45, z + c * f - s * w * .2), V(.045, .07, .004), C('#3e4a5a'), { rot: R });
  };
  // ruina de adobe o de piedra: cuatro muros rotos
  const ruina = (b, r, x, z, rot, { w = .26, d = .22, h = .2, y = T, col = null } = {}) => { const R = E(0, rot, 0), s = Math.sin(rot), c = Math.cos(rot), cl = col || PIEDRA[Math.floor(r() * 4)]; for (const [u, v, ww, dd] of [[0, d / 2, w, .03], [0, -d / 2, w, .03], [w / 2, 0, .03, d], [-w / 2, 0, .03, d]]) b.shape('box', V(x + c * u + s * v, y, z - s * u + c * v), V(ww, h * (.45 + r() * .55), dd), C(cl), { rot: R }); };
  // torre barroca de cantera de tres cuerpos con su remate
  const torre = (b, x, z, { y = T, w = .2, h1 = .45, col = CANT, trim = CANT2, dome = null, n = 3 } = {}) => {
    b.shape('box', V(x, y, z), V(w, h1, w), C(col)); b.shape('box', V(x, y + h1, z), V(w + .03, .025, w + .03), C(trim));
    let yy = y + h1 + .025, ww = w * .85;
    for (let k = 0; k < n; k++) { b.shape('box', V(x, yy, z), V(ww, .17, ww), C(col)); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(x + u * (ww / 2 + .002), yy + .04, z + v * (ww / 2 + .002)), V(v ? ww * .4 : .004, .1, u ? ww * .4 : .004), C(OSCURO)); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(x + u * ww / 2, yy, z + v * ww / 2), V(.012, .17, .012), C(trim)); b.shape('box', V(x, yy + .17, z), V(ww + .02, .02, ww + .02), C(trim)); yy += .19; ww *= .8; }
    b.shape('ico1', V(x, yy, z), V(ww * .6, ww * .7, ww * .6), C(dome || trim)); b.shape('box', V(x, yy + ww * .7, z), V(.006, .06, .006), C('#3a3a3a')); b.shape('box', V(x, yy + ww * .7 + .04, z), V(.03, .006, .006), C('#3a3a3a'));
    return yy + ww * .7;
  };
  // caballo (con jinete si va), mira hacia a
  const caballo = (b, x, z, a, { col = '#8a5a3a', jinete = -1, y = T, s = 1, pata = '#4a3424', sombrero = false } = {}) => {
    const sn = Math.sin(a), cs = Math.cos(a);
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(x + cs * u * .014 * s + sn * v * .04 * s, y, z - sn * u * .014 * s + cs * v * .04 * s), V(.01 * s, .06 * s, .01 * s), C(pata));
    b.shape('box', V(x, y + .06 * s, z), V(.04 * s, .04 * s, .11 * s), C(col), { rot: E(0, a, 0) }); bar(b, V(x + sn * .05 * s, y + .085 * s, z + cs * .05 * s), V(x + sn * .07 * s, y + .13 * s, z + cs * .07 * s), .012 * s, col);
    b.shape('box', V(x + sn * .085 * s, y + .125 * s, z + cs * .085 * s), V(.022 * s, .024 * s, .045 * s), C(col), { rot: E(0, a, 0) }); bar(b, V(x - sn * .055 * s, y + .09 * s, z - cs * .055 * s), V(x - sn * .07 * s, y + .04 * s, z - cs * .07 * s), .006 * s, pata);
    if (jinete >= 0) { person(b, x, z, jinete, y - T + .085 * s); if (sombrero) vaquero(b, x, z, y + .085 * s); }
  };
  // el sombrero de vaquero sobre quien esté en (x, z) a la altura y
  const vaquero = (b, x, z, y = T) => { b.shape('cyl12', V(x, y + .061, z), V(.03, .005, .03), C('#a8805a')); b.shape('cyl12', V(x, y + .063, z), V(.015, .016, .015), C('#a8805a')); };
  // cortina de agua cayendo de y1 a y0, con su espuma abajo (mira hacia a)
  const cortina = (b, r, x, z, w, y0, y1, a = 0) => {
    b.shape('box', V(x, y0, z), V(w, y1 - y0, .02), C('#bfe6e4'), { rot: E(0, a, 0) });
    b.shape('box', V(x + Math.sin(a) * .012, y0 + (y1 - y0) * .1, z + Math.cos(a) * .012), V(w * .6, (y1 - y0) * .8, .006), C('#eef8f6'), { rot: E(0, a, 0) });
    for (let k = 0; k < 3; k++) foam(b, x + (r() - .5) * w, y0 + .006, z + Math.cos(a) * .06 + (r() - .5) * .05, .09, r() * 3);
  };
  const escalones = (b, x0, z0, y0, x1, z1, y1, w = .12, col = '#c8b898') => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / .06)), a = -Math.atan2(z1 - z0, x1 - x0); for (let k = 0; k <= n; k++) { const f = k / n; b.shape('box', V(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f - .01, z0 + (z1 - z0) * f), V(.065, .02, w), C(k % 2 ? col : '#bcac8c'), { rot: E(0, a, 0) }); } };
  const losas = (b, test) => { for (let x = -2.4; x < 2.5; x += .3) for (let z = -2.5; z < 2.6; z += .3) if (inF(x, z, .16) && test(x, z)) b.shape('box', V(x, T + .002, z), V(.29, .006, .29), C(((Math.round(x / .3) + Math.round(z / .3)) & 1) ? '#ece0cc' : '#e2d4bc')); };
  // camión o troca (mira hacia a), con su caja y lo que lleve
  const troca = (b, x, z, a, col, carga = null) => { const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0); b.shape('box', V(x, T + .02, z), V(.11, .05, .26), C(col), { rot: R }); b.shape('box', V(x + s * .08, T + .07, z + c * .08), V(.1, .06, .08), C(col), { rot: R }); b.shape('box', V(x + s * .081, T + .085, z + c * .081), V(.102, .03, .07), C('#cfe0ea'), { rot: R }); for (const u of [-1, 1]) for (const v of [-1, 1]) b.shape('cyl12', V(x + c * u * .055 + s * v * .08, T + .02, z - s * u * .055 + c * v * .08), V(.022, .015, .022), C('#2a2a2a'), { rot: E(0, a, Math.PI / 2) }); if (carga) carga(x - s * .05, z - c * .05); };

  // ===================== Catedral de Durango =====================
  // La catedral manda: la catedral basílica barroca de cantera con sus dos torres altas de tres cuerpos, la portada
  // labrada y la cúpula; enfrente la Plaza de Armas con su kiosko de fierro que tiene la fuente abajo, los laureles,
  // las bancas y los faroles; la calle peatonal con la gente, los vendedores de gorditas y el globero; las casonas de
  // cantera sueltas.
  function catedral7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11800);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 11800, W.piso);
    const busy = [];
    // la catedral
    const MX = 0, MZ = -1.2, MW = .74, ML = 1.05, MH = .52, FZ = MZ + ML / 2;
    b.shape('box', V(MX, T, MZ), V(MW, MH, ML), C(CANT)); b.shape('box', V(MX, T + MH, MZ), V(MW + .03, .03, ML + .03), C(CANT2));
    for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) { const z = MZ - ML / 2 + (i + .5) * ML / 4; b.shape('box', V(MX + sd * (MW / 2 + .02), T, z - ML / 8), V(.04, MH * .9, .07), C(CANT2)); }
    b.shape('box', V(MX, T, FZ), V(MW - .16, MH * 1.45, .06), C('#eedcc0')); b.shape('box', V(MX, T + MH * 1.45, FZ), V(.26, .12, .06), C('#eedcc0')); b.shape('ico1', V(MX, T + MH * 1.45 + .14, FZ), V(.04, .05, .03), C(CANT3));
    retablo(b, r, MX, MZ, { w: MW - .16, l: ML, h: MH * 1.12, relief: '#f2e0c4', leaf: '#c4a680', accent: '#f8ecd8', saint: '#f8f0e4' });
    for (const sd of [-1, 1]) torre(b, MX + sd * (MW / 2 + .03), FZ - .1, { w: .27, h1: MH + .22 });
    { const DZ = MZ - .25; b.shape('cyl12', V(MX, T + MH, DZ), V(.25, .16, .25), C(CANT)); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; b.shape('box', V(MX + Math.cos(a) * .255, T + MH + .05, DZ + Math.sin(a) * .255), V(.05, .08, .006), C('#5f7385'), { rot: E(0, -a + Math.PI / 2, 0) }); } b.shape('ico2', V(MX, T + MH + .16, DZ), V(.25, .28, .25), C('#d8c8a8')); b.shape('cyl12', V(MX, T + MH + .42, DZ), V(.05, .08, .05), C(CANT)); b.shape('ico1', V(MX, T + MH + .52, DZ), V(.05, .05, .05), C('#d8c8a8')); }
    busy.push({ x: MX, z: MZ, r: .62 }, { x: MX - .42, z: FZ, r: .2 }, { x: MX + .42, z: FZ, r: .2 });
    // el atrio y la plaza de armas
    losas(b, (x, z) => z > FZ + .02 && z < 1.6 && Math.abs(x) < 1.55);
    for (let k = 0; k < 10; k++) b.shape('cyl6', V(MX - .55 + k * .122, T, FZ + .22), V(.012, .08, .012), C(CANT2));
    // el kiosko de fierro con la fuente abajo
    const KX = .0, KZ = .55;
    b.shape('cyl12', V(KX, T, KZ), V(.42, .05, .42), C(CANT2)); b.shape('cyl12', V(KX, T + .002, KZ), V(.38, .052, .38), C('#7cc4d0'));
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; b.shape('cyl6', V(KX + Math.cos(a) * .2, T, KZ + Math.sin(a) * .2), V(.02, .16, .02), C(CANT)); b.shape('cyl6', V(KX + Math.cos(a) * .4, T + .05, KZ + Math.sin(a) * .4), V(.008, .05, .008), C('#cfeef4')); }
    kiosko(b, KX, KZ - .0, 1.2, '#4f7a6a');
    busy.push({ x: KX, z: KZ, r: .45 });
    for (const [x, z] of [[-1.05, -.05], [1.05, -.05], [-1.15, .75], [1.15, .75], [-.75, 1.4], [.75, 1.4]]) { if (!inF(x, z, .15) || hits(busy, x, z, .05)) continue; laurel(b, x, z, 1.35, r); busy.push({ x, z, r: .12 }); }
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + .4, x = KX + Math.cos(a) * .7, z = KZ + Math.sin(a) * .58; if (hits(busy, x, z, -.03)) continue; banca(b, x, z, -a + Math.PI / 2); person(b, x, z, k, .02); }
    for (const [x, z] of [[-.6, 0], [.6, 0], [-.6, 1.1], [.6, 1.1]]) { b.shape('cyl6', V(x, T, z), V(.008, .32, .008), C('#2a2a2a')); b.shape('oct1', V(x, T + .33, z), V(.024, .032, .024), C('#f6eccc')); }
    // los vendedores, el globero y la gente
    for (const [x, z, k] of [[-1.3, .35, 0], [1.3, .35, 4], [.35, 1.75, 2]]) { if (!inF(x, z, .15) || hits(busy, x, z)) continue; stall(b, x, z, 0, COLOR[k]); humo(b, r, x, T + .1, z, 2); person(b, x, z - .1, k); busy.push({ x, z, r: .13 }); }
    globero(b, r, -.35, 1.15);
    gente(b, r, 34, () => { const x = -1.5 + r() * 3, z = FZ + .1 + r() * 2; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    suelto(b, r, busy, (x, z) => (z < FZ - .1 && Math.abs(x) > .7) || Math.abs(x) > 1.6 || z > 1.7, (x, z) => { if (r() < .55) casa(b, r, x, z, Math.atan2(-x, -z), { col: r() < .5 ? CANT : null, h: .2 + r() * .06 }); else parkTree(b, x, z, 1, r); }, { keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Paseo del Viejo Oeste =====================
  // El pueblo de película manda: la calle de tierra ancha con las fachadas falsas de madera a los dos lados —la
  // cantina con sus puertas de vaivén, el banco, la oficina del sheriff, el hotel de dos pisos con su balcón, la
  // tienda—, los postes para amarrar los caballos; el duelo de los pistoleros a media calle, la diligencia con sus
  // caballos, el tanque de agua y el molino; la gente mirando desde las banquetas de tablas; los cerros secos.
  function viejooeste7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11810);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, (x, z) => Math.abs(x - .05) < .45 && z > -1.6 ? 'desert' : 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 11810, W.piso);
    const busy = [];
    const hy = lomas(b, [[.2, -2.0, 1.4, .7, .6, '#c4a47c'], [-1.6, -1.1, .7, .6, .4, '#c8ac84']]);
    // la calle de tierra
    strip(b, .05, -1.6, .05, 2.6, .8, '#d8bc90', T + .003);
    // las fachadas falsas de madera, con su banqueta de tablas y su poste de amarrar
    const LET = ['CANTINA', 'BANCO', 'SHERIFF', 'HOTEL', 'TIENDA'];
    const fachada = (x, z, sd, k, h = .36) => {
      const a = sd > 0 ? -Math.PI / 2 : Math.PI / 2, R = E(0, a, 0), fx = x - sd * .16, col = MADERA[k % 4];
      b.shape('box', V(x, T, z), V(.3, h * .7, .32), C(col), { rot: R });
      b.shape('box', V(fx, T, z), V(.36, h, .02), C(col), { rot: R }); b.shape('box', V(fx - sd * .012, T + h - .1, z), V(.26, .06, .006), C('#ece0c4'), { rot: R });
      for (let m = 0; m < LET[k % 5].length && m < 7; m++) b.shape('box', V(fx - sd * .016, T + h - .07, z - .1 + m * .033), V(.004, .025, .02), C('#3a2a1e'));
      if (k % 5 === 0) for (const e of [-1, 1]) b.shape('box', V(fx - sd * .02, T + .05, z + e * .03), V(.004, .08, .05), C('#6a4a30'));
      else b.shape('box', V(fx - sd * .012, T, z - .05), V(.006, .14, .07), C('#3a2a1e'));
      b.shape('box', V(fx - sd * .012, T + .06, z + .09), V(.006, .07, .07), C('#cfe0ea'));
      if (k % 5 === 3) { b.shape('box', V(fx - sd * .07, T + .2, z), V(.12, .012, .34), C('#8a6040')); seg(b, fx - sd * .12, z - .17, fx - sd * .12, z + .17, .01, .05, '#6a4a30', T + .212); for (const e of [-1, 1]) b.shape('cyl6', V(fx - sd * .12, T, z + e * .16), V(.01, .2, .01), C('#6a4a30')); person(b, fx - sd * .08, z, k, .212); }
      b.shape('box', V(fx - sd * .09, T, z), V(.16, .02, .38), C('#9a7050'));
      b.shape('box', V(fx - sd * .19, T + .08, z), V(.012, .012, .3), C('#6a4a30')); for (const e of [-1, 1]) b.shape('box', V(fx - sd * .19, T, z + e * .13), V(.012, .09, .012), C('#6a4a30'));
      busy.push({ x, z, r: .2 });
    };
    for (let k = 0; k < 5; k++) { fachada(-.68, -1.05 + k * .42, 1, k, .34 + (k % 2) * .08); fachada(.78, -1.0 + k * .42, -1, k + 2, .36 + (k % 3) * .05); }
    // los caballos amarrados
    for (const [x, z, a, col] of [[-.33, -.45, 0, '#8a5a3a'], [-.33, .4, Math.PI, '#5a3a2a'], [.43, -.15, 0, '#c8a070']]) { caballo(b, x, z, a, { col }); busy.push({ x, z, r: .1 }); }
    // el duelo a media calle
    for (const [z, i, a] of [[.05, 0, 1], [.95, 1, -1]]) { const x = .05; person(b, x, z, i === 0 ? 6 : 3); vaquero(b, x, z); bar(b, V(x + .02, T + .03, z), V(x + .02, T + .045, z + a * .04), .004, '#2a2a2a'); }
    busy.push({ x: .05, z: .5, r: .2 });
    // la diligencia con sus caballos
    { const x = .1, z = 1.75, a = Math.PI; b.shape('box', V(x, T + .05, z), V(.14, .14, .24), C('#7a2a1e')); b.shape('box', V(x, T + .19, z), V(.15, .02, .25), C('#3a2a1e')); b.shape('box', V(x, T + .21, z), V(.1, .03, .14), C('#c8b090')); for (const sd of [-1, 1]) { b.shape('box', V(x + sd * .072, T + .1, z), V(.004, .06, .08), C('#cfe0ea')); for (const v of [-1, 1]) b.shape('cyl12', V(x + sd * .08, T + .05, z + v * .09), V(.05, .01, .05), C('#c8a050'), { rot: E(0, 0, Math.PI / 2) }); } person(b, x, z - .1, 2, .19); for (const sd of [-1, 1]) caballo(b, x + sd * .04, z - .3, a, { col: sd > 0 ? '#5a3a2a' : '#8a5a3a' }); busy.push({ x, z: z - .1, r: .25 }); }
    // el tanque de agua y el molino
    { const x = -1.4, z = .6; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(x + u * .08, T, z + v * .08), V(.02, .32, .02), C('#6a4a30')); b.shape('cyl12', V(x, T + .32, z), V(.13, .18, .13), C('#8a6040')); b.shape('cone8', V(x, T + .5, z), V(.15, .07, .15), C('#5a4a3a')); busy.push({ x, z, r: .16 }); }
    { const x = 1.45, z = .9; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(b, V(x + u * .08, T, z + v * .08), V(x, T + .62, z), .008, '#8a8a8a'); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; b.shape('box', V(x + Math.cos(a) * .09, T + .62 + Math.sin(a) * .09, z + .03), V(.09, .02, .004), C('#c8c8c8'), { rot: E(0, 0, a) }); } b.shape('box', V(x, T + .62, z - .1), V(.01, .05, .12), C('#c8c8c8')); busy.push({ x, z, r: .14 }); }
    // la gente mirando en las banquetas y en las gradas
    for (let k = 0; k < 16; k++) { const sd = k % 2 ? 1 : -1, x = .05 + sd * (.33 + r() * .05), z = -1.0 + Math.floor(k / 2) * .27; if (!hits(busy, x, z, -.04)) { person(b, x, z, k); if (k % 3 === 0) vaquero(b, x, z); } }
    { const x = -1.1, z = 1.35; for (let i = 0; i < 3; i++) { b.shape('box', V(x, T + i * .05, z + i * .08), V(.5, .05, .08), C(MADERA[i])); for (let k = 0; k < 5; k++) person(b, x - .2 + k * .1, z + i * .08, k + i, i * .05 + .05); } busy.push({ x, z: z + .08, r: .3 }); }
    gente(b, r, 10, () => { const x = -1.6 + r() * 3.2, z = 1.0 + r() * 1.2; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.abs(x - .05) > 1.05 || z < -1.5, { at, keep: .6, y: (x, z) => T + hy(x, z) });
    g.add(mesh(b));
    return g;
  }

  // ===================== Zona del Silencio =====================
  // El meteorito manda: la piedra negra enorme, picada y con su costra, caída en su cráter redondo con el bordo de
  // tierra levantado, rodeada de su cerca y los curiosos; los mojones blancos alineados que marcan la zona; la
  // estación de la Biosfera de Mapimí con su cúpula y su antena; las tortugas del Bolsón; el pedazo del cohete que
  // cayó; la camioneta de los que vienen a buscar ovnis con su telescopio; el llano de gobernadora, yucas y dunas.
  function silencio7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11820);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 11820, W.piso);
    const busy = [], NEG = ['#2e2a28', '#3a3430', '#252220'];
    // el cráter con el bordo levantado y el meteorito
    const X = -.2, Z = -.35, R = .72;
    b.shape('cyl12', V(X, T - .01, Z), V(R + .25, .06, R + .2), C('#c8a880')); b.shape('cyl12', V(X, T + .002, Z), V(R, .06, R * .9), C('#b8946c')); b.shape('cyl12', V(X, T + .004, Z), V(R * .7, .06, R * .62), C('#a8845c'));
    for (let k = 0; k < 22; k++) { const a = k / 22 * 6.283; b.shape('ico0', V(X + Math.cos(a) * (R + .1), T + .04, Z + Math.sin(a) * (R + .08)), V(.09, .05, .07), C(ROCA[k & 3]), { rot: E(r(), r(), 0) }); }
    b.shape('ico2', V(X, T + .2, Z), V(.36, .3, .3), C(NEG[0]), { rot: E(.3, .5, .2) }); b.shape('ico1', V(X + .22, T + .14, Z + .1), V(.2, .17, .18), C(NEG[1]), { rot: E(.5, 0, .3) }); b.shape('ico1', V(X - .15, T + .32, Z - .05), V(.16, .14, .14), C(NEG[2]));
    for (let k = 0; k < 14; k++) { const a = r() * 6.28, e = r() * 1.2; b.shape('cyl12', V(X + Math.cos(a) * .3 * Math.cos(e), T + .2 + Math.sin(e) * .25, Z + Math.sin(a) * .25 * Math.cos(e)), V(.035, .02, .035), C('#4a3e36'), { rot: E(Math.PI / 2 - e, -a, 0) }); }
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; b.shape('cyl6', V(X + Math.cos(a) * (R + .35), T, Z + Math.sin(a) * (R + .3)), V(.008, .1, .008), C('#7a6a5a')); }
    for (let k = 0; k < 16; k++) { const a = (k + .5) / 16 * 6.283, a2 = (k + 1.5) / 16 * 6.283; bar(b, V(X + Math.cos(a - .2) * (R + .35), T + .08, Z + Math.sin(a - .2) * (R + .3)), V(X + Math.cos(a2 - .2) * (R + .35), T + .08, Z + Math.sin(a2 - .2) * (R + .3)), .002, '#8a8a8a'); }
    busy.push({ x: X, z: Z, r: R + .4 });
    for (let k = 0; k < 9; k++) { const a = 1.2 + k * .2, x = X + Math.cos(a) * (R + .48), z = Z + Math.sin(a) * (R + .44); person(b, x, z, k); }
    // los mojones blancos alineados
    for (let k = 0; k < 7; k++) { const x = -1.9 + k * .62, z = 1.55 - k * .2; if (!inF(x, z, .1) || hits(busy, x, z)) continue; b.shape('frustum4', V(x, T, z), V(.12, .22, .12), C('#f6f2ea')); b.shape('box', V(x, T + .22, z), V(.04, .03, .04), C('#c8352e')); busy.push({ x, z, r: .1 }); }
    // la estación de la Biosfera con su cúpula y su antena
    { const x = 1.35, z = -.7; b.shape('box', V(x, T, z), V(.5, .2, .32), C('#f2efe6')); b.shape('box', V(x, T + .2, z), V(.52, .02, .34), C('#a8a49a')); for (let k = 0; k < 3; k++) b.shape('box', V(x - .15 + k * .15, T + .08, z + .162), V(.07, .06, .004), C('#5f7385')); b.shape('ico2', V(x - .1, T + .22, z), V(.1, .1, .1), C('#e8e8e8')); bar(b, V(x + .18, T + .22, z), V(x + .18, T + .65, z), .006, '#8a8a8a'); b.shape('cone8', V(x + .18, T + .6, z), V(.06, .03, .06), C('#e8e8e8'), { rot: E(.6, 0, 0) }); for (let k = 0; k < 6; k++) { b.shape('box', V(x - .2 + k * .08, T + .21, z - .2), V(.07, .004, .05), C('#2a3a5a'), { rot: E(.3, 0, 0) }); } busy.push({ x, z, r: .35 }); }
    // las tortugas del Bolsón
    for (const [x, z, a] of [[.75, .55, .5], [.95, .75, 2.2], [-1.25, .9, 1.0]]) { b.shape('ico1', V(x, T + .02, z), V(.07, .04, .08), C('#7a6a48'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.sin(a) * .08, T + .015, z + Math.cos(a) * .08), V(.025, .02, .03), C('#8a7a5a'), { rot: E(0, a, 0) }); busy.push({ x, z, r: .1 }); }
    // el pedazo del cohete que cayó
    { const x = -1.35, z = -.75; b.shape('cyl12', V(x, T + .06, z), V(.07, .5, .07), C('#e8e8e8'), { rot: E(0, .4, Math.PI / 2 - .15) }); b.shape('cone8', V(x - .25, T + .1, z + .1), V(.07, .14, .07), C('#d8d8d8'), { rot: E(0, .4, Math.PI / 2 - .15) }); b.shape('box', V(x + .1, T + .06, z - .02), V(.12, .01, .04), C('#c8352e'), { rot: E(0, .4, 0) }); busy.push({ x, z, r: .3 }); }
    // la camioneta de los que buscan ovnis, con su telescopio
    { const x = .9, z = 1.5; troca(b, x, z, .6, '#4a5a6a'); b.shape('cyl12', V(x - .3, T + .14, z - .1), V(.025, .14, .025), C('#f2efe6'), { rot: E(.6, 0, 0) }); for (const [u, v] of [[-1, 0], [1, 0], [0, 1]]) bar(b, V(x - .3, T + .12, z - .1), V(x - .3 + u * .05, T, z - .1 + v * .05), .004, '#3a3a3a'); for (let k = 0; k < 3; k++) person(b, x - .45 + k * .08, z + .05, k + 2); busy.push({ x, z, r: .28 }); }
    // las dunas y el llano
    for (const [x, z, s] of [[-1.6, .2, .4], [1.6, .35, .35], [-.3, 2.1, .3]]) { if (!inF(x, z, .2)) continue; b.shape('ico2', V(x, T - .01, z), V(s, s * .25, s * .6), C('#e0c898')); busy.push({ x, z, r: s * .7 }); }
    orilla(b, r, busy, () => true, { at, keep: .55, step: .27 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Puente Baluarte =====================
  // El puente manda: el puente atirantado más alto, cruzando la barranca honda de un lado al otro con su tablero
  // largo, sus dos torres altísimas de concreto en forma de A y los tirantes en abanico; la carretera que llega por
  // los dos lados con los tráileres y los coches; abajo, muy abajo, el río verde en el fondo de la barranca entre las
  // paredes de roca; los pinos de la sierra en las mesetas, el mirador con la gente.
  function baluarte7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11830);
    const W = cunas(FLOWER7, lado(FLOWER7, MONTE, (x, z) => Math.abs(x - .05) < .4 ? 'grass' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => MONTE(k)), 11830, W.piso);
    const busy = [], H = .7, cx = z => .05 + Math.sin(z * 1.1) * .15;
    // las dos mesetas y la barranca: columnas de roca que bajan en escalones hacia el río
    const hy = (x, z) => { const d = Math.abs(x - cx(z)) - .18; if (d < 0) return 0; return H * Math.min(1, .25 + Math.floor(d / .2) * .25); };
    for (let x = -2.5; x < 2.55; x += .26) for (let z = -2.6; z < 2.65; z += .26) { const h = hy(x, z); if (!inF(x, z, .02) || h < .05) continue; const borde = h < H; for (let j = 0; j < (borde ? 2 : 1); j++) b.shape('box', V(x, T - .02 + j * h / 2, z), V(.27, (borde ? h / 2 : h) + .02, .27), C(ROCA[(j + Math.floor(x * 5) + Math.floor(z * 5)) & 3])); if (!borde) b.shape('box', V(x, T + h, z), V(.27, .015, .27), C('#7a9a58')); }
    // el río en el fondo
    for (let z = -2.6; z < 2.65; z += .2) { const x = cx(z); if (inF(x, z, .02)) b.shape('box', V(x, YW + .002, z), V(.32, .006, .21), C(TURQ[Math.abs(Math.round(z * 5)) % 3])); }
    // el tablero del puente, de meseta a meseta, y la carretera
    const PZ = .15, PY = T + H + .12, X0 = -2.3, X1 = 2.3;
    b.shape('box', V(0, PY, PZ), V(X1 - X0, .045, .22), C('#d8d4cc')); b.shape('box', V(0, PY + .045, PZ), V(X1 - X0, .004, .2), C('#5a5a5a'));
    for (const sd of [-1, 1]) seg(b, X0, PZ + sd * .105, X1, PZ + sd * .105, .012, .035, '#c8c4bc', PY + .045);
    for (let x = X0 + .2; x < X1; x += .2) b.shape('box', V(x, PY + .049, PZ), V(.06, .002, .01), C('#f2efe6'));
    for (const x of [-1.6, 1.6]) { b.shape('box', V(x, T + H - .02, PZ), V(.06, .16, .14), C('#c8c4bc')); }
    // las dos torres en A y los tirantes en abanico
    const TH = 1.05;
    for (const tx of [-.85, .95]) {
      for (const sd of [-1, 1]) bar(b, V(tx, T + hy(tx, PZ + sd * .2) - .02, PZ + sd * .2), V(tx, PY + TH, PZ + sd * .03), .04, '#d8d4cc');
      b.shape('box', V(tx, PY - .04, PZ), V(.08, .05, .44), C('#c8c4bc')); b.shape('box', V(tx, PY + TH - .02, PZ), V(.08, .08, .1), C('#d8d4cc'));
      for (let k = 1; k <= 8; k++) for (const dir of [-1, 1]) for (const sd of [-1, 1]) bar(b, V(tx, PY + TH - .05 - k * .045, PZ + sd * .02), V(tx + dir * k * .17, PY + .04, PZ + sd * .1), .0025, '#f2efe6');
      busy.push({ x: tx, z: PZ, r: .25 });
    }
    busyLine(busy, X0, PZ, X1, PZ, .15);
    // los tráileres y los coches
    for (const [x, d, k] of [[-1.3, 1, 0], [-.2, -1, 2], [.6, 1, 1], [1.4, -1, 4]]) { const z = PZ + d * .05; b.shape('box', V(x, PY + .05, z), V(k === 0 ? .32 : .12, k === 0 ? .08 : .04, .07), C(k === 0 ? '#f2efe6' : COLOR[k])); b.shape('box', V(x + d * (k === 0 ? .2 : .03), PY + .05, z), V(k === 0 ? .07 : .06, k === 0 ? .07 : .07, .07), C(k === 0 ? '#c8352e' : '#cfe0ea')); }
    // la carretera que sigue en las mesetas
    for (const [x0, x1] of [[-2.5, -1.6], [1.6, 2.5]]) strip(b, x0, PZ, x1, PZ, .22, '#6a6a6a', T + H + .02);
    // el mirador con la gente
    { const x = -1.45, z = .85, y = T + hy(x, z); b.shape('box', V(x, y, z), V(.34, .025, .28), C('#a88158')); seg(b, x + .17, z - .14, x + .17, z + .14, .012, .06, '#7a5a3a', y + .025); for (let k = 0; k < 4; k++) person(b, x - .06 + (k % 2) * .1, z - .1 + k * .06, k, y - T + .025); b.shape('box', V(x - .1, y, z - .4), V(.2, .1, .12), C('#3a6a8a')); busy.push({ x, z, r: .22 }, { x: x - .1, z: z - .4, r: .14 }); }
    // los pinos de la sierra en las mesetas
    orilla(b, r, busy, (x, z) => hy(x, z) >= H - .01 && Math.abs(z - PZ) > .2, { at: () => 'forest', keep: .75, step: .24, y: T + H + .015 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cerro del Mercado =====================
  // La montaña de hierro manda: el cerro rojizo con su mina a cielo abierto, cortado en bancos escalonados como una
  // escalera gigante de tonos de óxido, los caminos que suben en zigzag con los camiones gigantes de volteo, la
  // pala mecánica, la banda que baja el mineral al patio; las tolvas y los montones; abajo, la orilla de la ciudad
  // con sus casas; el monumento al minero; el matorral.
  function mercado7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11840);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, (x, z) => z > .9 ? 'grass' : 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 11840, W.piso);
    const busy = [], OX = ['#a8543a', '#b8644a', '#98482e', '#c87a58', '#8a3e28'];
    // el cerro en bancos escalonados de óxido
    const X = -.1, Z = -.75, N = 7, R0 = 1.45, DH = .14;
    for (let i = 0; i < N; i++) { const rr = R0 - i * .18; b.shape('cyl12', V(X, T - .02 + i * DH, Z), V(rr, DH + .02, rr * .72), C(OX[i % 5])); b.shape('cyl12', V(X, T + (i + 1) * DH - .004, Z), V(rr - .04, .008, (rr - .04) * .72), C(OX[(i + 2) % 5])); }
    const hy = (x, z) => { const d = Math.hypot(x - X, (z - Z) / .72); let k = 0; for (let i = 0; i < N; i++) if (R0 - i * .18 > d) k = i + 1; return k * DH; };
    // los caminos en zigzag con los camiones de volteo
    const CAM = [[.95, .1], [-.6, -.05], [-.95, -.55], [.55, -.75], [.25, -1.25]];
    for (let i = 0; i < CAM.length - 1; i++) { const [x0, z0] = CAM[i], [x1, z1] = CAM[i + 1], n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .08); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n; b.shape('box', V(x, T + hy(x, z) + .002, z), V(.1, .01, .1), C('#c8a888')); } }
    const volteo = (x, z, a) => { const y = T + hy(x, z), s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0); b.shape('box', V(x, y + .03, z), V(.12, .05, .2), C('#f2c230'), { rot: R }); b.shape('box', V(x - s * .03, y + .08, z - c * .03), V(.12, .06, .14), C('#e8a020'), { rot: R }); b.shape('ico1', V(x - s * .03, y + .14, z - c * .03), V(.05, .025, .06), C(OX[0])); b.shape('box', V(x + s * .08, y + .08, z + c * .08), V(.06, .05, .04), C('#3a3a3a'), { rot: R }); for (const u of [-1, 1]) for (const v of [-1, 1]) b.shape('cyl12', V(x + c * u * .065 + s * v * .07, y + .03, z - s * u * .065 + c * v * .07), V(.032, .02, .032), C('#2a2a2a'), { rot: E(0, a, Math.PI / 2) }); busy.push({ x, z, r: .13 }); };
    volteo(.6, .05, -1.6); volteo(-.75, -.3, 2.3); volteo(.2, -.72, 1.6);
    // la pala mecánica arriba
    { const x = -.2, z = -1.15, y = T + hy(x, z); b.shape('box', V(x, y, z), V(.18, .06, .14), C('#3a3a3a')); b.shape('box', V(x, y + .06, z), V(.16, .1, .14), C('#f2c230')); bar(b, V(x + .08, y + .12, z), V(x + .25, y + .28, z + .05), .015, '#e8a020'); bar(b, V(x + .25, y + .28, z + .05), V(x + .32, y + .1, z + .08), .012, '#e8a020'); b.shape('box', V(x + .32, y + .06, z + .08), V(.08, .06, .07), C('#5a5a5a')); }
    // la banda que baja el mineral al patio, las tolvas y los montones
    { const x0 = .55, z0 = -.85, x1 = 1.45, z1 = .5; bar(b, V(x0, T + hy(x0, z0) + .05, z0), V(x1, T + .35, z1), .03, '#5a5a5a'); for (let k = 1; k < 5; k++) { const f = k / 5; b.shape('box', V(x0 + (x1 - x0) * f, T, z0 + (z1 - z0) * f), V(.02, hy(x0 + (x1 - x0) * f, z0 + (z1 - z0) * f) + .05 + (.35 - .05) * f, .02), C('#6a6a6a')); } }
    { const x = 1.5, z = .55; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(x + u * .1, T, z + v * .1), V(.02, .26, .02), C('#5a5a5a')); b.shape('cone8', V(x, T + .2, z), V(.16, .18, .16), C('#8a8a8a'), { rot: E(Math.PI, 0, 0) }); b.shape('cyl12', V(x, T + .2, z), V(.16, .12, .16), C('#9a9a9a')); busy.push({ x, z, r: .2 }); }
    for (const [x, z, s] of [[1.15, 1.0, .25], [1.6, 1.1, .2]]) { if (!inF(x, z, .15)) continue; b.shape('cone8', V(x, T, z), V(s, s * .65, s), C(OX[2])); busy.push({ x, z, r: s }); }
    busy.push({ x: X, z: Z, r: 1.1 });
    // el monumento al minero
    { const x = -.85, z = 1.0; b.shape('box', V(x, T, z), V(.2, .22, .2), C(CANT2)); b.shape('cyl6', V(x, T + .22, z), V(.035, .18, .035), C(BRONCE)); b.shape('oct1', V(x, T + .43, z), V(.03, .032, .03), C(BRONCE)); b.shape('cyl12', V(x, T + .45, z), V(.035, .02, .035), C(BRONCE)); bar(b, V(x + .02, T + .34, z), V(x + .1, T + .44, z + .02), .012, BRONCE); busy.push({ x, z, r: .15 }); for (let k = 0; k < 3; k++) person(b, x - .1 + k * .1, z + .22, k + 1); }
    // la orilla de la ciudad con sus casas, y la gente
    suelto(b, r, busy, (x, z) => z > 1.3 || (z > .7 && Math.abs(x) > 1.3), (x, z) => { if (r() < .6) casa(b, r, x, z, Math.atan2(-x, -z), { h: .16 }); else parkTree(b, x, z, 1, r); }, { keep: .5 });
    gente(b, r, 10, () => { const x = -1.2 + r() * 2.2, z = .7 + r() * 1.2; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => at(x, z) === 'desert' && hy(x, z) < .01, { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Teleférico de Durango =====================
  // El cable manda: las dos cabinas que se cruzan colgadas sobre el centro (se mueven), del cerro de los Remedios con
  // su santuario y su estación al mirador del otro lado, con la torre de fierro alta a media vía; abajo el centro
  // plano en cuadrícula, las calles rectas con sus coches, la catedral con sus torres asomando, las azoteas, los
  // árboles y la gente.
  function teleferico7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11850);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 11850, W.piso);
    const busy = [];
    // el cerro de los Remedios al poniente, con su santuario
    const hy = lomas(b, [[-1.6, -.65, .85, .95, .7, '#c4ac88']]);
    iglesia(b, -1.75, -1.0, { y: T + hy(-1.75, -1.0) - .03, w: .26, l: .42, h: .22, col: '#f2efe6', trim: CANT2, dome: '#c8b4a0', towers: 2, th: .48, tw: .1, r });
    busy.push({ x: -1.6, z: -.65, r: .8 });
    // las estaciones y la torre de fierro de en medio
    const est = (x, z, y, a) => { b.shape('box', V(x, y, z), V(.36, .2, .3), C('#e8e4dc')); b.shape('box', V(x, y + .2, z), V(.42, .03, .36), C('#4a7a8a')); b.shape('box', V(x + Math.cos(a) * .181, y + .05, z), V(.006, .12, .22), C('#5f7385')); for (let k = 0; k < 4; k++) person(b, x - .1 + k * .07, z + .2, k, y - T); busy.push({ x, z, r: .28 }); };
    const A = [-1.45, -.55], B = [1.55, -.35], ya = T + hy(...A) - .03, yb = T + .25;
    est(A[0], A[1], ya, 0);
    { const [x, z] = B; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(x + u * .14, T, z + v * .11), V(.04, .25, .04), C('#d8d4cc')); est(x, z, yb, Math.PI); }
    const P0 = [A[0] + .2, ya + .4, A[1]], P1 = [B[0] - .2, yb + .4, B[1]], M = [.05, T + .95, (A[1] + B[1]) / 2];
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(b, V(M[0] + u * .12, T, M[2] + v * .12), V(M[0] + u * .03, M[1], M[2] + v * .05), .012, '#6a7a7a');
    for (let k = 1; k < 5; k++) { const y = T + k * .19, w = .12 - k * .018; seg(b, M[0] - w, M[2] - w, M[0] + w, M[2] + w, .006, .006, '#6a7a7a', y); seg(b, M[0] - w, M[2] + w, M[0] + w, M[2] - w, .006, .006, '#6a7a7a', y); }
    b.shape('box', V(M[0], M[1], M[2]), V(.08, .03, .3), C('#c8352e')); busy.push({ x: M[0], z: M[2], r: .18 });
    for (const sd of [-1, 1]) { bar(b, V(P0[0], P0[1], P0[2] + sd * .1), V(M[0], M[1] + .03, M[2] + sd * .1), .003, '#3a3a3a'); bar(b, V(M[0], M[1] + .03, M[2] + sd * .1), V(P1[0], P1[1], P1[2] + sd * .1), .003, '#3a3a3a'); }
    // el centro en cuadrícula: calles rectas, manzanas de casas con azotea, la catedral asomando
    const CALLE = v => Math.abs(((v + 2.4) % .62) - .05) < .07;
    for (let k = 0; k < 9; k++) { const x = -2.35 + k * .62; strip(b, x + .05, -2.6, x + .05, 2.6, .11, '#cdbfae', T + .003); const z = -2.35 + k * .62; strip(b, -2.6, z + .05, 2.6, z + .05, .11, '#cdbfae', T + .003); }
    { const x = .4, z = .8; b.shape('box', V(x, T, z), V(.32, .3, .5), C(CANT)); b.shape('box', V(x, T + .3, z), V(.34, .02, .52), C(CANT2)); for (const sd of [-1, 1]) torre(b, x + sd * .17, z + .25, { w: .13, h1: .32, n: 2 }); b.shape('cyl12', V(x, T + .3, z - .1), V(.12, .08, .12), C(CANT)); b.shape('ico2', V(x, T + .38, z - .1), V(.12, .13, .12), C('#d8c8a8')); busy.push({ x, z, r: .35 }); }
    for (let x = -2.3; x < 2.4; x += .2) for (let z = -2.4; z < 2.5; z += .2) {
      if (CALLE(x) || CALLE(z) || !inF(x, z, .12) || hits(busy, x, z, .02) || r() < .15) continue;
      const y = T + hy(x, z); if (y > T + .02) continue;
      const h = .12 + r() * .12; b.shape('box', V(x, T, z), V(.18, h, .18), C(r() < .4 ? CANT : CASAS[Math.floor(r() * 7)])); b.shape('box', V(x, T + h, z), V(.19, .012, .19), C(CANT2)); if (r() < .3) b.shape('cyl12', V(x + .04, T + h, z + .04), V(.03, .05, .03), C('#3a3a3a'));
      busy.push({ x, z, r: .09 });
    }
    for (let k = 0; k < 8; k++) { const x = -2.3 + k * .62 + .05, z = -1.5 + (k % 4) * .9; if (!inF(x, z, .1)) continue; b.shape('box', V(x, T + .006, z), V(.05, .04, .1), C(COLOR[k % 5])); }
    gente(b, r, 24, () => { const k = Math.floor(r() * 9), along = -2.2 + r() * 4.4, h = r() < .5, x = h ? along : -2.35 + k * .62 + .05, z = h ? -2.35 + k * .62 + .05 : along; return inF(x, z, .2) && !hits(busy, x, z, -.03) ? [x, z] : null; });
    g.add(mesh(b));
    // las dos cabinas que se cruzan
    const cabina = col => { const cb = new Builder(); cb.shape('box', V(0, -.02, 0), V(.006, .04, .006), C('#3a3a3a')); cb.shape('box', V(0, -.13, 0), V(.14, .1, .11), C(col)); cb.shape('box', V(0, -.1, 0), V(.145, .04, .115), C('#cfe0ea')); for (let k = 0; k < 3; k++) cb.shape('oct1', V(-.035 + k * .035, -.085, 0), V(.011, .011, .011), C('#c9926a')); return mesh(cb); };
    const c1 = cabina('#2f8a9a'), c2 = cabina('#f2c230'); g.add(c1, c2);
    const at2 = (f, sd) => { const p = f < .5 ? [P0, M, f * 2] : [M, P1, (f - .5) * 2], [a, b2, s] = p; return [a[0] + (b2[0] - a[0]) * s, a[1] + (b2[1] - a[1]) * s - Math.sin(s * Math.PI) * .05, a[2] + (b2[2] - a[2]) * s + sd * .1]; };
    g.userData.update = t => { const u = (t * .04) % 1; c1.position.set(...at2(u, 1)); c2.position.set(...at2(1 - u, -1)); };
    g.userData.update(0);
    return g;
  }

  // ===================== Mexiquillo =====================
  // Las piedras mandan: el jardín de piedras, las formaciones grandes y redondeadas de roca volcánica, unas encima de
  // otras como hongos y torres, metidas en el bosque de pinos de la sierra; el túnel del viejo ferrocarril que nunca
  // se terminó, con su boca de piedra y el puente de vigas de madera; la cascadita en su pared; las cabañas con su
  // humo, los ciclistas de montaña y los caminantes.
  function mexiquillo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11860);
    const W = cunas(FLOWER7, lado(FLOWER7, BOSQUE, (x, z) => Math.hypot(x + .1, z - .2) < .95 ? 'grass' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => BOSQUE(k)), 11860, W.piso);
    const busy = [], PR = ['#b0a48e', '#a0947e', '#bcb09a', '#968a74'];
    // las formaciones de roca: torres de piedras redondas, hongos con su sombrero
    const formacion = (x, z, n, s) => { let y = T - .02; for (let k = 0; k < n; k++) { const w = s * (1 - k * .12) * (.8 + r() * .35), h = s * (.55 + r() * .3); b.shape('ico2', V(x + (r() - .5) * .05, y + h * .5, z + (r() - .5) * .05), V(w, h * .55, w * .9), C(PR[(k + Math.floor(x * 7)) & 3]), { rot: E(0, r() * 3, (r() - .5) * .2) }); y += h * .9; } if (r() < .6) b.shape('ico2', V(x, y + s * .12, z), V(s * 1.1, s * .22, s), C(PR[2])); busy.push({ x, z, r: s + .05 }); return y; };
    for (const [x, z, n, s] of [[-.55, -.75, 4, .26], [-.1, -1.1, 3, .3], [.45, -.7, 5, .22], [.95, -1.35, 3, .28], [-1.05, -1.4, 3, .24], [1.35, -.45, 4, .2], [-1.45, -.3, 3, .22], [.15, -1.9, 3, .25]]) if (inF(x, z, s * .6)) formacion(x, z, n, s);
    // el túnel del viejo ferrocarril y el puente de vigas
    const TX = 1.4, TZ = .7;
    b.shape('ico2', V(TX + .25, T - .02, TZ - .1), V(.55, .5, .45), C(PR[1]));
    b.shape('box', V(TX - .05, T, TZ + .05), V(.3, .34, .08), C('#b8aa92'), { rot: E(0, -.9, 0) }); b.shape('box', V(TX - .08, T, TZ + .09), V(.16, .22, .02), C('#1a1612'), { rot: E(0, -.9, 0) }); b.shape('cyl12', V(TX - .08, T + .22, TZ + .09), V(.08, .02, .08), C('#1a1612'), { rot: E(Math.PI / 2, 0, .9) });
    const VIA = [[TX - .15, TZ + .15], [.6, 1.25], [-.2, 1.75], [-.8, 2.2]];
    for (let i = 0; i < VIA.length - 1; i++) { const [x0, z0] = VIA[i], [x1, z1] = VIA[i + 1], L = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0); for (let k = 0; k <= L / .08; k++) { const f = k * .08 / L, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f; if (inF(x, z, .05)) b.shape('box', V(x, T + (i === 1 ? .2 : 0), z), V(.025, .012, .14), C('#6e5238'), { rot: E(0, a, 0) }); } busyLine(busy, x0, z0, x1, z1, .12); }
    { const [x0, z0] = VIA[1], [x1, z1] = VIA[2]; for (let k = 0; k <= 5; k++) { const f = k / 5, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f; for (const sd of [-1, 1]) bar(b, V(x + sd * .05, T, z + sd * .04), V(x, T + .2, z), .01, '#8a6040'); } seg(b, x0, z0, x1, z1, .16, .03, '#8a6040', T + .19); strip(b, x0 + .1, z0 + .2, x1 + .1, z1 + .2, .14, '#6aa0b0', T + .004); }
    for (let k = 0; k < 2; k++) person(b, .5 - k * .25, 1.3 + k * .15, k + 2, .21);
    // la cascadita en su pared
    { const x = -1.25, z = .85; b.shape('box', V(x - .1, T - .02, z - .1), V(.4, .42, .18), C(PR[3])); cortina(b, r, x, z, .12, T, T + .4, 0); b.shape('cyl12', V(x, T + .002, z + .15), V(.2, .01, .14), C(TURQ[1])); busy.push({ x, z, r: .26 }); }
    // las cabañas con su humo
    for (const [x, z, a] of [[-.65, .45, .3], [.45, .25, -.2]]) { b.shape('box', V(x, T, z), V(.32, .18, .24), C('#8a6040'), { rot: E(0, a, 0) }); for (let k = 0; k < 4; k++) b.shape('box', V(x + Math.sin(a) * .122, T + .02 + k * .04, z + Math.cos(a) * .122), V(.33, .02, .008), C(k % 2 ? '#7a5434' : '#946a46'), { rot: E(0, a, 0) }); b.gable(x, T + .18, z, .38, .32, .13, C('#5a4a3a'), a); b.shape('box', V(x - .1, T + .18, z), V(.05, .16, .05), C('#8a8478')); humo(b, r, x - .1, T + .36, z, 3); busy.push({ x, z, r: .24 }); }
    // los ciclistas y los caminantes
    const bici = (x, z, a, i) => { const s = Math.sin(a), c = Math.cos(a); for (const v of [-1, 1]) b.shape('cyl12', V(x + s * v * .035, T + .025, z + c * v * .035), V(.025, .004, .025), C('#2a2a2a'), { rot: E(0, a, Math.PI / 2) }); bar(b, V(x - s * .035, T + .03, z - c * .035), V(x + s * .03, T + .05, z + c * .03), .004, COLOR[i % 7]); person(b, x, z, i, .035); b.shape('oct1', V(x, T + .1, z), V(.014, .01, .014), C(COLOR[(i + 2) % 7])); };
    bici(-.15, .55, .6, 1); bici(.05, .75, .5, 3); bici(-.4, .1, 1.2, 4);
    for (let k = 0; k < 6; k++) { const x = -.3 + k * .12, z = -.2 + (k % 2) * .1; person(b, x, z, k); b.shape('box', V(x, T + .04, z - .015), V(.025, .035, .015), C(COLOR[k])); }
    gente(b, r, 6, () => { const x = -.8 + r() * 1.4, z = -.2 + r() * .9; return hits(busy, x, z, .02) || at(x, z) !== 'grass' ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => at(x, z) === 'forest' || (r() < .15 && !hits(busy, x, z, .08)), { at, keep: .85, step: .24 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Puente de Ojuela =====================
  // El puente colgante manda: largo y angosto, de tablas, colgado de sus cables gruesos que bajan en curva de las
  // torres de fierro de cada lado, cruzando la barranca honda del desierto con la gente que pasa; del lado de la
  // mina el pueblo fantasma de Ojuela, las casas de piedra sin techo, la iglesia en ruinas, el castillete y la boca;
  // la tirolesa con alguien bajando (se mueve); del otro lado la explanada con los puestos; matorral.
  function ojuela7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11870);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 11870, W.piso);
    const busy = [], H = .62, cx = z => .0 + Math.sin(z * 1.2) * .12, RO2 = ['#b89a78', '#a88a68', '#c4a684', '#9a7c5c'];
    // las dos mesetas y la barranca honda
    const hy = (x, z) => { const d = Math.abs(x - cx(z)) - .12; if (d < 0) return 0; return H * Math.min(1, .3 + Math.floor(d / .24) * .35); };
    for (let x = -2.5; x < 2.55; x += .26) for (let z = -2.6; z < 2.65; z += .26) { const h = hy(x, z); if (!inF(x, z, .02) || h < .05) continue; const borde = h < H; for (let j = 0; j < (borde ? 2 : 1); j++) b.shape('box', V(x, T - .02 + j * h / 2, z), V(.27, (borde ? h / 2 : h) + .02, .27), C(RO2[(j + Math.floor(x * 5) + Math.floor(z * 5)) & 3])); if (!borde) b.shape('box', V(x, T + h, z), V(.27, .012, .27), C('#c8ac84')); }
    for (let z = -2.6; z < 2.65; z += .2) { const x = cx(z); if (inF(x, z, .02)) b.shape('box', V(x, T + .002, z), V(.2, .006, .21), C('#d8c4a0')); }
    // las torres de fierro y el puente colgante
    const PZ = .25, TX0 = -.95, TX1 = .95, TY = T + H, TH = .42, n = 30;
    for (const tx of [TX0, TX1]) { for (const sd of [-1, 1]) { b.shape('box', V(tx, TY, PZ + sd * .08), V(.035, TH, .035), C('#5a4a42')); for (let k = 0; k < 3; k++) bar(b, V(tx, TY + k * .13, PZ + sd * .08), V(tx, TY + (k + 1) * .13, PZ - sd * .08), .006, '#5a4a42'); } b.shape('box', V(tx, TY + TH, PZ), V(.05, .04, .2), C('#5a4a42')); busy.push({ x: tx, z: PZ, r: .18 }); }
    const dy = f => TY + .02 - Math.sin(f * Math.PI) * .05;
    for (let k = 0; k <= n; k++) { const f = k / n, x = TX0 + (TX1 - TX0) * f; b.shape('box', V(x, dy(f), PZ), V((TX1 - TX0) / n + .005, .01, .12), C(MADERA[k & 3])); }
    for (const sd of [-1, 1]) { let p = null; for (let k = 0; k <= 12; k++) { const f = k / 12, x = TX0 + (TX1 - TX0) * f, y = TY + TH - Math.sin(f * Math.PI) * (TH - .1), q = V(x, y, PZ + sd * .08); if (p) bar(b, p, q, .006, '#3a3a3a'); if (k && k < 12) bar(b, q, V(x, dy(f), PZ + sd * .06), .0015, '#3a3a3a'); p = q; } seg(b, TX0, PZ + sd * .06, TX1, PZ + sd * .06, .004, .004, '#6a4a30', TY + .09); }
    for (const [x0, x1] of [[-2.5, TX0 - .1], [TX1 + .1, 2.5]]) for (const sd of [-1, 1]) bar(b, V(x0 < 0 ? TX0 : TX1, TY + TH, PZ + sd * .08), V(x0 < 0 ? TX0 - .35 : TX1 + .35, TY, PZ + sd * .12), .005, '#3a3a3a');
    for (let k = 0; k < 6; k++) { const f = .12 + k * .15, x = TX0 + (TX1 - TX0) * f; person(b, x, PZ + (k % 2 ? .025 : -.025), k, dy(f) - T + .01); }
    busyLine(busy, -2.5, PZ, 2.5, PZ, .14);
    // del lado de la mina: el pueblo fantasma, la iglesia en ruinas, el castillete y la boca
    for (const [x, z, a] of [[1.35, -.6, .2], [1.75, -.2, -.1], [1.2, -1.15, .4], [1.75, -.95, 0], [1.55, .85, .3], [1.15, 1.3, .1]]) if (inF(x, z, .15)) { ruina(b, r, x, z, a, { y: T + H, col: RO2[Math.floor(r() * 4)] }); busy.push({ x, z, r: .18 }); }
    { const x = .95, z = -.55, y = T + H; for (const [u, v, w, d] of [[0, .2, .26, .04], [.12, 0, .04, .4], [-.12, 0, .04, .4]]) b.shape('box', V(x + u, y, z + v), V(w, .28 + Math.abs(u) * .3, d), C(PIEDRA[1])); b.shape('box', V(x, y, z + .22), V(.1, .5, .06), C(PIEDRA[2])); b.shape('box', V(x, y + .38, z + .253), V(.04, .08, .006), C(OSCURO)); busy.push({ x, z, r: .25 }); }
    { const x = 1.4, z = -1.6; headframe(b, x, T + H, z, 2.0, 0); busy.push({ x, z, r: .2 }); }
    // la tirolesa con quien baja
    const Z0 = [-1.7, T + H + .35, -1.0], Z1 = [1.6, T + H + .05, .55];
    for (const p of [Z0, Z1]) { b.shape('box', V(p[0], p[1] - .35, p[2]), V(.08, .35, .08), C('#6a4a30')); }
    bar(b, V(...Z0), V(...Z1), .0025, '#3a3a3a');
    // la explanada del otro lado con los puestos y la gente
    for (const [x, z, k] of [[-1.35, .6, 1], [-1.6, .95, 4], [-1.2, -.25, 2]]) { if (!inF(x, z, .15)) continue; stall(b, x, z, Math.PI / 2, COLOR[k]); person(b, x + .1, z, k, H); busy.push({ x, z, r: .13 }); }
    gente(b, r, 16, () => { const x = -2 + r() * 1.1, z = -1.2 + r() * 2.4; return hits(busy, x, z, .02) || !inF(x, z, .2) || hy(x, z) < H ? null : [x, z, H]; });
    orilla(b, r, busy, (x, z) => hy(x, z) >= H, { at, keep: .5, y: T + H + .01 });
    g.add(mesh(b));
    const zb = new Builder(); zb.shape('cyl6', V(0, -.06, 0), V(.012, .04, .012), C('#e8433a')); zb.shape('oct1', V(0, -.01, 0), V(.011, .011, .011), C('#c9926a')); zb.shape('box', V(0, -.02, 0), V(.003, .03, .003), C('#3a3a3a'));
    const zm = mesh(zb); g.add(zm);
    g.userData.update = t => { const f = (t * .12) % 1; zm.position.set(Z0[0] + (Z1[0] - Z0[0]) * f, Z0[1] + (Z1[1] - Z0[1]) * f, Z0[2] + (Z1[2] - Z0[2]) * f); };
    g.userData.update(0);
    return g;
  }

  // ===================== Grutas del Rosario =====================
  // La gruta manda: el cerro abierto por delante deja ver la caverna grande —la bóveda de roca, las estalactitas que
  // cuelgan, las estalagmitas que suben, las columnas donde se juntan, las cortinas de piedra—, con las luces de
  // colores que las alumbran; la vereda con su barandal por donde va la gente con el guía; afuera la entrada con su
  // escalera, la caseta y la palapa; el matorral del desierto.
  function rosario7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11880);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, (x, z) => z > .3 && Math.abs(x) < 1.0 ? 'grass' : 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 11880, W.piso);
    const busy = [], CAL = ['#d8c4a4', '#c8b494', '#e4d2b4', '#bca484'];
    // el cerro: la masa de atrás y los lados, la bóveda encima de la caverna
    const hy = lomas(b, [[0, -1.75, 1.9, .9, .95, '#b8a07e'], [-1.55, -.55, .75, .8, .75, '#bca482'], [1.55, -.55, .75, .8, .75, '#b49c7a']]);
    const CX = 0, CZ = -.55, CR = 1.0, BY = .78;
    b.shape('cyl12', V(CX, T + .001, CZ), V(CR, .01, CR * .62), C('#a8987e'));
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const x = CX - .9 + i * .225, z = CZ - .45 + j * .22, yy = T + BY - Math.pow(Math.abs(x) / .9, 2) * .2 - j * .02; b.shape('box', V(x, yy, z), V(.24, .16, .23), C(ROCA[(i + j) & 3])); }
    for (const sd of [-1, 1]) for (let j = 0; j < 3; j++) b.shape('box', V(CX + sd * 1.0, T - .02, CZ - .45 + j * .25), V(.24, BY + .1, .26), C(ROCA[j]));
    // las estalactitas, estalagmitas, columnas y cortinas de piedra
    for (let k = 0; k < 22; k++) { const x = CX - .8 + r() * 1.6, z = CZ - .45 + r() * .55, yt = T + BY - Math.pow(Math.abs(x) / .9, 2) * .2 - .02, l = .08 + r() * .2; b.shape('cone6', V(x, yt, z), V(.025 + r() * .02, l, .025), C(CAL[k & 3]), { rot: E(Math.PI, 0, 0) }); }
    for (let k = 0; k < 16; k++) { const x = CX - .8 + r() * 1.6, z = CZ - .4 + r() * .6; if (Math.abs(z - (CZ + .1)) < .08) continue; b.shape('cone6', V(x, T, z), V(.03 + r() * .03, .08 + r() * .2, .03), C(CAL[(k + 1) & 3])); }
    for (const [x, z] of [[-.55, CZ - .2], [.35, CZ - .3], [.7, CZ - .05], [-.2, CZ - .35]]) { const yt = T + BY - Math.pow(Math.abs(x) / .9, 2) * .2 - .02; b.shape('cyl12', V(x, T, z), V(.05, yt - T, .05), C(CAL[2])); b.shape('cone6', V(x, T, z), V(.09, .12, .09), C(CAL[0])); b.shape('cone6', V(x, yt, z), V(.09, .12, .09), C(CAL[1]), { rot: E(Math.PI, 0, 0) }); for (let j = 0; j < 3; j++) b.shape('cyl12', V(x, T + .15 + j * .15, z), V(.058, .03, .058), C(CAL[3])); }
    { const x = -.75, z = CZ - .42; for (let k = 0; k < 7; k++) b.shape('box', V(x + k * .04, T + BY - .25, z), V(.03, .22 + (k % 3) * .05, .015), C(CAL[k & 3]), { rot: E(0, 0, (k % 2 - .5) * .1) }); }
    // las luces de colores que alumbran
    for (const [x, z, col] of [[-.6, CZ + .1, '#f2c230'], [.15, CZ - .1, '#e8433a'], [.55, CZ + .15, '#3fa8e8'], [-.25, CZ + .2, '#5ad890']]) { b.shape('box', V(x, T, z), V(.04, .03, .03), C('#3a3a3a')); b.glow = 1; b.shape('cone8', V(x, T + .03, z - .02), V(.07, .25, .05), C(col), { rot: E(-.4, 0, 0) }); b.glow = 0; }
    // la vereda con barandal y la gente con el guía
    const VZ = CZ + .1;
    strip(b, CX - .9, VZ, CX + .9, VZ, .12, '#c8b898', T + .004);
    for (let k = 0; k <= 12; k++) { const x = CX - .85 + k * .14; b.shape('cyl6', V(x, T, VZ + .07), V(.006, .08, .006), C('#5a5a5a')); } seg(b, CX - .85, VZ + .07, CX + .85, VZ + .07, .006, .006, '#5a5a5a', T + .08);
    for (let k = 0; k < 8; k++) { const x = CX - .65 + k * .17; person(b, x, VZ, k + (k === 0 ? 0 : 1)); if (k === 0) b.shape('cyl12', V(x, T + .065, VZ), V(.03, .006, .03), C('#c8a050')); }
    busy.push({ x: CX, z: CZ, r: 1.05 });
    // afuera: la escalera, la caseta y la palapa
    escalones(b, CX + .2, 1.2, T, CX + .2, VZ + .2, T, .2, '#c8b898');
    { const x = -.7, z = .9; b.shape('box', V(x, T, z), V(.24, .18, .18), C('#f2efe6')); b.shape('box', V(x, T + .18, z), V(.28, .02, .22), C('#c8352e')); b.shape('box', V(x + .121, T + .07, z), V(.004, .06, .1), C('#5f7385')); person(b, x + .2, z, 1); busy.push({ x, z, r: .18 }); }
    { const x = .85, z = 1.0; for (const [dx, dz] of [[-.2, -.14], [.2, -.14], [-.2, .14], [.2, .14]]) b.shape('cyl6', V(x + dx, T, z + dz), V(.01, .2, .01), C('#7a5a3a')); b.shape('cone4', V(x, T + .2, z), V(.56, .14, .44), C('#c8a458')); b.shape('box', V(x, T, z), V(.14, .05, .1), C('#fbf6ec')); for (const e of [-1, 1]) person(b, x, z + e * .08, 3 + e, .01); busy.push({ x, z, r: .3 }); }
    for (let k = 0; k < 7; k++) person(b, -.15 + (k % 2) * .07, 1.35 + k * .1, k);
    gente(b, r, 8, () => { const x = -1.0 + r() * 2, z = .7 + r() * 1.3; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => at(x, z) === 'desert' && Math.hypot(x - CX, (z - CZ) / .7) > CR + .2, { at, keep: .55, y: (x, z) => T + hy(x, z) });
    g.add(mesh(b));
    return g;
  }

  // ===================== El Saltito =====================
  // La cascada manda: la pared de basalto de columnas hexagonales, de lado a lado, por la que el río se derrama ancho
  // en una cortina larga y blanca hasta la poza; arriba el río tranquilo con sus piedras que llega por el pastizal;
  // abajo la poza con la gente que se baña y el río que sigue al sur; las familias de día de campo con su mantel y
  // su asador, los niños, los encinos y pinos; el puentecito de piedra.
  function saltito7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11890);
    const caraZ = x => -.25 + Math.sin(x * 1.4) * .08, rioArriba = (x, z) => z < caraZ(x) && Math.abs(x + Math.sin(z * 1.3) * .25) < .55 - (caraZ(x) - z) * .1;
    const rioAbajo = (x, z) => z > caraZ(x) && (Math.hypot(x / 1.1, (z - .35) / .55) < 1 || (Math.abs(x - Math.sin(z) * .2) < .25 && z > .35));
    const W = cunas(FLOWER7, lado(FLOWER7, SALTO, (x, z) => rioAbajo(x, z) ? 'water' : z < -1.6 ? 'forest' : 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SALTO(k)), 11890, W.piso);
    const busy = [], H = .48, BAS = ['#5a5652', '#4a4642', '#6a6460', '#3e3a36'];
    // la meseta de arriba sobre columnas de basalto hexagonales; la cara al sur
    for (let x = -2.5; x < 2.55; x += .11) for (let z = -2.6; z < caraZ(x); z += .11) {
      const px = x + ((Math.round(z / .11) & 1) ? .055 : 0); if (!inF(px, z, .03)) continue;
      const cara = z > caraZ(px) - .2, h = H + (cara ? (r() - .5) * .06 : 0);
      if (cara) b.shape('cyl6', V(px, T - .02, z), V(.062, h, .062), C(BAS[Math.floor(r() * 4)]));
      else if ((Math.round(px / .11) + Math.round(z / .11)) % 3 === 0) b.shape('box', V(px, T - .02, z), V(.34, H, .34), C(BAS[1]));
    }
    for (let x = -2.4; x < 2.5; x += .3) for (let z = -2.5; z < caraZ(x) - .15; z += .3) if (inF(x, z, .14) && !rioArriba(x, z)) b.shape('box', V(x, T + H - .02, z), V(.31, .02, .31), C('#8aa05a'));
    // el río de arriba con sus piedras
    for (let z = caraZ(0) - .05; z > -2.6; z -= .18) { const x = -Math.sin(z * 1.3) * .25, w = .55 - (caraZ(x) - z) * .1; if (inF(x, z, .05) && w > .1) b.shape('box', V(x, T + H - .005, z), V(w * 2, .012, .19), C(TURQ[Math.abs(Math.round(z * 5)) % 3])); }
    for (let k = 0; k < 10; k++) { const z = -2.2 + r() * 1.8, x = -Math.sin(z * 1.3) * .25 + (r() - .5) * .7; b.shape('ico0', V(x, T + H + .01, z), V(.05, .03, .04), C(BAS[k & 3]), { rot: E(r(), r(), 0) }); }
    // la cortina ancha
    const FW = 1.0;
    for (let k = 0; k < 5; k++) { const x = -FW / 2 + (k + .5) * FW / 5, z = caraZ(x) + .07; cortina(b, r, x, z, FW / 5 + .02, YW, T + H, -Math.atan(Math.cos(x * 1.4) * .11)); }
    for (let k = 0; k < 10; k++) b.shape('oct1', V((r() - .5) * 1.2, YW + .05 + r() * .15, caraZ(0) + .2 + r() * .3), V(.11, .06, .09), C('#f4f8f8'), { sway: .3 });
    busy.push({ x: 0, z: .35, r: .9 });
    // la poza y la gente bañándose
    for (let k = 0; k < 8; k++) { const a = r() * 3.14, d = .3 + r() * .6, x = Math.cos(a) * d, z = .4 + Math.sin(a) * d * .45; if (at(x, z) !== 'water') continue; person(b, x, z, k, YW - T - .035); }
    // el puentecito de piedra sobre el río de abajo
    { const z = 1.45, x = Math.sin(1.45) * .2; for (let k = 0; k <= 8; k++) { const f = k / 8; b.shape('box', V(x - .35 + f * .7, T + Math.sin(f * Math.PI) * .1, z), V(.1, .04, .16), C(PIEDRA[k & 3])); } person(b, x, z, 2, .12); busyLine(busy, x - .35, z, x + .35, z, .1); }
    // las familias de día de campo con su mantel y su asador
    const campo = (x, z, k) => { b.shape('box', V(x, T + .002, z), V(.24, .004, .18), C(k % 2 ? '#c8352e' : '#2f6fb5')); for (let m = 0; m < 4; m++) b.shape('box', V(x - .09 + (m % 2) * .18, T + .004, z - .06 + Math.floor(m / 2) * .12), V(.06, .003, .06), C('#fbf6ec')); for (let m = 0; m < 4; m++) person(b, x + Math.cos(m * 1.6) * .16, z + Math.sin(m * 1.6) * .13, m + k, -.02); b.shape('box', V(x + .22, T, z - .1), V(.08, .06, .05), C('#3a3a3a')); humo(b, r, x + .22, T + .07, z - .1, 2); busy.push({ x, z, r: .24 }); };
    campo(-1.3, .55, 0); campo(1.25, .65, 1); campo(-.95, 1.35, 2); campo(1.0, 1.55, 3);
    gente(b, r, 10, () => { const x = -1.6 + r() * 3.2, z = .2 + r() * 1.9; return hits(busy, x, z, .02) || at(x, z) !== 'grass' || !inF(x, z, .2) ? null : [x, z]; });
    // encinos y pinos, arriba y abajo
    orilla(b, r, busy, (x, z) => !rioArriba(x, z) && z < caraZ(x) - .2, { at: (x, z) => z < -1.3 ? 'forest' : 'grass', keep: .6, y: T + H });
    orilla(b, r, busy, (x, z) => at(x, z) === 'grass' && z > caraZ(x) + .15, { at: () => 'forest', keep: .3 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Palacio de Zambrano =====================
  // El palacio manda: el Palacio de Gobierno de fachada neoclásica, largo, de dos pisos, con su pórtico de columnas,
  // el balcón corrido de arriba con su balaustrada, el frontón con el escudo y el reloj, las banderas; enfrente la
  // plaza IV Centenario con su fuente, las jardineras, los fresnos y las bancas; la gente, los que se toman la foto,
  // el bolero y el globero; casonas de cantera a los lados.
  function zambrano7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11900);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 11900, W.piso);
    const busy = [], PX = .0, PZ = -1.25, PW = 2.1, PD = .7, PH = .56, FZ = PZ + PD / 2;
    // el cuerpo del palacio con sus dos pisos de ventanas
    b.shape('box', V(PX, T, PZ), V(PW, PH, PD), C('#f0e2c8')); b.shape('box', V(PX, T, PZ), V(PW + .01, .05, PD + .01), C(CANT3)); b.shape('box', V(PX, T + PH * .5, PZ), V(PW + .02, .025, PD + .02), C(CANT2)); b.shape('box', V(PX, T + PH, PZ), V(PW + .04, .04, PD + .04), C(CANT2));
    for (let k = 0; k < 12; k++) { const x = PX - PW / 2 + (k + .5) * PW / 12; if (Math.abs(x) < .35) continue; for (const y of [.07, .34]) { b.shape('box', V(x, T + y, FZ + .003), V(.09, .17, .006), C(CANT2)); b.shape('box', V(x, T + y + .02, FZ + .006), V(.06, .13, .006), C('#5f7385')); } b.shape('box', V(x, T + .345, FZ + .02), V(.08, .01, .04), C('#2a2a2a')); }
    // el pórtico de columnas, el balcón corrido con su balaustrada, el frontón con el escudo y el reloj
    for (let k = 0; k < 6; k++) { const x = PX - .3 + k * .12; b.shape('cyl12', V(x, T + .02, FZ + .12), V(.03, PH * .5 - .02, .03), C('#f6ecd8')); b.shape('cyl12', V(x, T + PH * .5 + .03, FZ + .12), V(.026, PH * .5 - .05, .026), C('#f6ecd8')); }
    b.shape('box', V(PX, T + PH * .5, FZ + .07), V(.72, .03, .18), C(CANT2)); for (let k = 0; k <= 14; k++) b.shape('cyl6', V(PX - .34 + k * .0486, T + PH * .5 + .03, FZ + .155), V(.008, .05, .008), C(CANT)); seg(b, PX - .35, FZ + .155, PX + .35, FZ + .155, .014, .012, CANT2, T + PH * .5 + .08);
    b.shape('box', V(PX, T + PH, FZ + .07), V(.76, .04, .2), C(CANT2)); b.shape('box', V(PX, T + PH + .04, FZ + .07), V(.56, .08, .16), C('#f0e2c8')); b.shape('box', V(PX, T + PH + .12, FZ + .07), V(.32, .06, .16), C('#f0e2c8'));
    b.shape('cyl12', V(PX, T + PH + .1, FZ + .155), V(.05, .006, .05), C('#fbfaf4'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(PX, T + PH + .1, FZ + .159), V(.004, .04, .003), C('#2a2a2a'));
    b.shape('box', V(PX, T + .08, FZ + .123), V(.12, .03, .006), C('#c8a050'));
    for (let k = 0; k < 4; k++) person(b, PX - .2 + k * .13, FZ + .1, k + 2, PH * .5 + .03);
    for (const x of [PX - .55, PX + .55]) { b.shape('box', V(x, T + PH, FZ - .05), V(.006, .3, .006), C('#5a5a5a')); for (const [dz, col] of [[0, '#2f8a4a'], [.08, '#fbf6ec'], [.16, '#c8352e']]) b.shape('box', V(x, T + PH + .22, FZ - .02 + dz), V(.004, .1, .08), C(col), { sway: .3 }); }
    busy.push({ x: PX, z: PZ, r: .5 }); busyLine(busy, PX - PW / 2, PZ + .1, PX + PW / 2, PZ + .1, .42);
    // la plaza IV Centenario: piso, fuente, jardineras con fresnos, bancas
    losas(b, (x, z) => z > FZ + .25 && z < 1.7 && Math.abs(x) < 1.6);
    const FX = .0, FZ2 = .55; b.shape('cyl12', V(FX, T, FZ2), V(.42, .06, .42), C(CANT2)); b.shape('cyl12', V(FX, T + .002, FZ2), V(.38, .062, .38), C('#7cc4d0')); b.shape('cyl12', V(FX, T, FZ2), V(.08, .26, .08), C(CANT)); b.shape('cyl12', V(FX, T + .26, FZ2), V(.18, .025, .18), C(CANT2)); b.shape('cyl12', V(FX, T + .285, FZ2), V(.04, .1, .04), C(CANT)); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; bar(b, V(FX + Math.cos(a) * .17, T + .28, FZ2 + Math.sin(a) * .17), V(FX + Math.cos(a) * .3, T + .06, FZ2 + Math.sin(a) * .3), .006, '#cfeef4'); }
    busy.push({ x: FX, z: FZ2, r: .46 });
    for (const [x, z] of [[-1.0, .1], [1.0, .1], [-1.05, .95], [1.05, .95], [-.55, 1.45], [.55, 1.45]]) { if (!inF(x, z, .2) || hits(busy, x, z, .05)) continue; bed(b, x, z, .34, .3); laurel(b, x, z, 1.35, r); for (const sd of [-1, 1]) { banca(b, x + sd * .25, z, Math.PI / 2); if (r() < .7) person(b, x + sd * .25, z, Math.floor(r() * 6), .02); } busy.push({ x, z, r: .32 }); }
    // la gente, los que se toman la foto, el bolero y el globero
    { const x = .3, z = -.25; for (let k = 0; k < 4; k++) person(b, x + k * .07, z, k + 1); person(b, x + .14, z + .3, 0); b.shape('box', V(x + .14, T + .045, z + .28), V(.025, .02, .015), C('#2a2a2a')); }
    { const x = -.6, z = -.15; b.shape('box', V(x, T, z), V(.07, .07, .05), C('#6a4a30')); person(b, x, z + .07, 1, .02); person(b, x, z - .07, 4); busy.push({ x, z, r: .1 }); }
    globero(b, r, .45, 1.1);
    gente(b, r, 34, () => { const x = -1.6 + r() * 3.2, z = FZ + .2 + r() * 1.8; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    suelto(b, r, busy, (x, z) => z > 1.75 || Math.abs(x) > 1.7, (x, z) => { if (r() < .55) casa(b, r, x, z, Math.atan2(-x, -z), { col: r() < .5 ? CANT : null, h: .22 }); else parkTree(b, x, z, 1, r); }, { keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== La Ferrería =====================
  // La ciudad en el cerro manda: el cerrito con su cima aplanada y las terrazas de muros de piedra seca; arriba la
  // Casa de los Caciques con sus cuartos y patios de muros bajos, las plataformas y la pirámide chica con su
  // escalinata; el juego de pelota abajo, en su canal; las piedras con petroglifos; el sendero con los visitantes y el
  // guía; el río Tunal con sus sabinos; el desierto alrededor.
  function ferreria7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11910);
    const rio = (x, z) => Math.abs(z - (1.85 + Math.sin(x * 1.3) * .15)) < .13;
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, (x, z) => rio(x, z) ? 'water' : z > 1.4 ? 'grass' : 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 11910, W.piso);
    const busy = [], SECA = ['#a8987e', '#9a8a70', '#b4a48a', '#8e7e66'];
    // el cerrito con sus terrazas de piedra seca
    const X = -.15, Z = -.7, N = 4, R0 = 1.35, DH = .12;
    for (let i = 0; i < N; i++) { const rr = R0 - i * .25; b.shape('cyl12', V(X, T - .02 + i * DH, Z), V(rr, DH + .02, rr * .78), C(['#c4ae88', '#bca682', '#c8b28c', '#b8a27c'][i])); for (let k = 0; k < 18; k++) { const a = k / 18 * 6.283; b.shape('box', V(X + Math.cos(a) * rr, T - .02 + i * DH, Z + Math.sin(a) * rr * .78), V(rr * .36, DH + .03, .035), C(SECA[(i + k) & 3]), { rot: E(0, -a + Math.PI / 2, 0) }); } }
    const TOP = T + N * DH;
    // la Casa de los Caciques: cuartos y patios de muros bajos
    const CX = X - .25, CZ = Z - .1;
    for (const [x0, z0, x1, z1] of [[-.35, -.25, .35, -.25], [-.35, .25, -.05, .25], [.05, .25, .35, .25], [-.35, -.25, -.35, .25], [.35, -.25, .35, .25], [0, -.25, 0, .05], [-.35, 0, 0, 0]]) seg(b, CX + x0, CZ + z0, CX + x1, CZ + z1, .05, .1, SECA[1], TOP);
    b.shape('box', V(CX + .18, TOP + .001, CZ + .1), V(.3, .01, .28), C('#d8c8a8'));
    // la pirámide chica con su escalinata y las plataformas
    { const x = X + .4, z = Z - .25; let y = TOP, w = .38; for (let i = 0; i < 4; i++) { b.shape('frustum4', V(x, y, z), V(w, .08, w), C(SECA[i & 3])); y += .08; w *= .8; } escalones(b, x, z + .26, TOP, x, z + .08, y - .02, .09, SECA[2]); }
    for (const [x, z] of [[X + .45, Z + .3], [X - .5, Z + .35]]) b.shape('box', V(x, TOP, z), V(.22, .05, .18), C(SECA[2]));
    busy.push({ x: X, z: Z, r: R0 * .85 });
    // el juego de pelota abajo
    { const x = .95, z = .55, a = -.4; b.shape('box', V(x, T + .002, z), V(.2, .006, .75), C('#d8c8a8'), { rot: E(0, a, 0) }); for (const sd of [-1, 1]) { b.shape('box', V(x + Math.cos(a) * sd * .16, T, z - Math.sin(a) * sd * .16), V(.1, .1, .68), C(SECA[1]), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.sin(a) * sd * .42, T, z + Math.cos(a) * sd * .42), V(.46, .08, .1), C(SECA[2]), { rot: E(0, a, 0) }); } busy.push({ x, z, r: .45 }); }
    // las piedras con petroglifos
    for (const [x, z] of [[-1.25, .55], [-.95, .9], [1.55, -.35]]) { if (!inF(x, z, .15)) continue; b.shape('ico1', V(x, T + .06, z), V(.14, .1, .12), C('#6a5a4a'), { rot: E(.2, r(), 0) }); for (let k = 0; k < 3; k++) b.shape('cyl12', V(x + (k - 1) * .05, T + .13, z + .07), V(.02, .003, .02), C('#d8c8a8'), { rot: E(.8, 0, 0) }); busy.push({ x, z, r: .15 }); }
    // el sendero con los visitantes y el guía
    const S = [[-.1, 1.6], [.2, .9], [.0, .25], [X, Z + .3]];
    for (let i = 0; i < S.length - 1; i++) { const [x0, z0] = S[i], [x1, z1] = S[i + 1]; escalones(b, x0, z0, T + (i === 2 ? DH * 2 : i === 1 ? DH : 0), x1, z1, T + (i === 2 ? TOP - T : i === 1 ? DH * 2 : DH), .12, '#d0c0a0'); busyLine(busy, x0, z0, x1, z1, .1); }
    { const x = .3, z = 1.1; person(b, x, z, 0); b.shape('cyl12', V(x, T + .065, z), V(.03, .006, .03), C('#c8a050')); for (let k = 0; k < 6; k++) person(b, x - .2 + (k % 3) * .08, z + .1 + Math.floor(k / 3) * .08, k + 1); }
    for (let k = 0; k < 4; k++) person(b, CX - .1 + k * .1, CZ - .1 + (k % 2) * .2, k + 2, TOP - T);
    // el río Tunal con sus sabinos
    for (let x = -2.5; x < 2.55; x += .2) { const z = 1.85 + Math.sin(x * 1.3) * .15; if (inF(x, z, .03)) b.shape('box', V(x, YW + .002, z), V(.21, .006, .24), C(TURQ[Math.abs(Math.round(x * 5)) % 3])); }
    for (const [x, z] of [[-1.4, 1.55], [-.7, 2.15], [.6, 1.6], [1.3, 2.05]]) { if (!inF(x, z, .15)) continue; tree(b, x, T, z, 2.4, r, '#4f7a3e'); busy.push({ x, z, r: .15 }); }
    gente(b, r, 6, () => { const x = -1.2 + r() * 2.4, z = .6 + r() * .8; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => at(x, z) === 'desert' && Math.hypot(x - X, (z - Z) / .78) > R0 + .05, { at, keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Malpaís de La Breña =====================
  // Los volcanes mandan: el cono de volcán apagado, grande y rojizo, con su cráter hundido arriba y las cárcavas en
  // sus faldas; los conos chicos alrededor; el campo de lava negra y rugosa que corre entre ellos, en bloques; el
  // maar redondo con su fondo plano; el camino de terracería con la camioneta de los que estudian el volcán; algún
  // órgano y gobernadora en la lava.
  function brena7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11920);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 11920, W.piso);
    const busy = [], LAVA = ['#2e2a28', '#3a3430', '#26221f', '#423a34'], CONO = ['#8a4a34', '#9a5a40', '#7a3e2c', '#a8644a'];
    // el cono grande con su cráter y cárcavas
    const cono = (x, z, R, H, k) => { for (let i = 0; i < 4; i++) { const rr = R * (1 - i * .2), hh = H * (1 - i * .18); b.shape('cone8', V(x, T - .02, z), V(rr, hh * (1 + i * .02), rr), C(CONO[(k + i) & 3])); } b.shape('cyl12', V(x, T + H * .78, z), V(R * .3, .04, R * .3), C(CONO[k & 3])); b.shape('cyl12', V(x, T + H * .8, z), V(R * .22, .02, R * .22), C('#5a3424')); for (let j = 0; j < 8; j++) { const a = j / 8 * 6.283 + k; bar(b, V(x + Math.cos(a) * R * .25, T + H * .7, z + Math.sin(a) * R * .25), V(x + Math.cos(a) * R * .9, T + .02, z + Math.sin(a) * R * .9), .012, CONO[(k + j + 1) & 3]); } busy.push({ x, z, r: R }); };
    cono(-.35, -1.05, .95, .95, 0); cono(1.1, -1.35, .55, .5, 1); cono(1.5, .1, .45, .38, 2); cono(-1.6, .15, .42, .35, 3);
    // el maar redondo con su fondo plano
    { const x = .55, z = .8, R = .48; for (let k = 0; k < 20; k++) { const a = k / 20 * 6.283; b.shape('box', V(x + Math.cos(a) * R, T - .02, z + Math.sin(a) * R * .85), V(.17, .1, .08), C(CONO[k & 3]), { rot: E(0, -a + Math.PI / 2, -.4) }); } b.shape('cyl12', V(x, T + .002, z), V(R - .05, .006, (R - .05) * .85), C('#c8b088')); for (let k = 0; k < 4; k++) gobernadora(b, r, x + (r() - .5) * .5, z + (r() - .5) * .4, 1.2); busy.push({ x, z, r: R + .08 }); }
    // el campo de lava negra en bloques
    const lavaIn = (x, z) => Math.hypot(x + .7 - Math.sin(z * 1.5) * .3, (z - .7) * .8) < .85 || (z > -.2 && z < .4 && x > -.2 && x < .9);
    for (let x = -2.3; x < 2.3; x += .13) for (let z = -.6; z < 2.4; z += .13) { const px = x + (r() - .5) * .05, pz = z + (r() - .5) * .05; if (!lavaIn(px, pz) || !inF(px, pz, .08) || hits(busy, px, pz, -.04)) continue; b.shape('box', V(px, T - .02, pz), V(.14 + r() * .04, .06 + r() * .07, .13 + r() * .04), C(LAVA[Math.floor(r() * 4)]), { rot: E((r() - .5) * .3, r() * 3, (r() - .5) * .3) }); }
    // el camino de terracería y la camioneta de los que estudian el volcán
    strip(b, .2, 2.6, .05, -.1, .16, '#d8c098', T + .004); strip(b, .05, -.1, -.35, -.2, .14, '#d8c098', T + .004);
    { const x = .1, z = .3; troca(b, x, z, Math.PI, '#f2efe6'); for (let k = 0; k < 3; k++) person(b, x + .2 + k * .07, z + .1, k + 1); b.shape('box', V(x + .3, T, z - .1), V(.04, .25, .04), C('#c8a050')); b.shape('box', V(x + .3, T + .25, z - .1), V(.1, .06, .006), C('#e8433a')); busy.push({ x, z, r: .22 }); }
    for (let k = 0; k < 4; k++) person(b, -.35 + k * .1, -.35 - k * .1, k, .04 + k * .04);
    gente(b, r, 4, () => { const x = -.4 + r() * .8, z = 1.6 + r() * .8; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, () => true, { at, keep: .45, step: .3 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Presa Guadalupe Victoria =====================
  // El embalse manda: el agua grande y azul de la presa entre los cerros de pinos, con los veleros de colores y sus
  // velas triangulares, las lanchas y los kayaks; la cortina de concreto curva con su vertedor y la caseta; el muelle
  // del club con los veleros amarrados y la gente; la orilla del bosque con las cabañas, los días de campo, los que
  // pescan; los pinos.
  function presa7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11930);
    const orZ = x => -.75 + Math.sin(x * 1.1) * .2 + Math.max(0, x - .6) * .25;
    const agua = (x, z) => z > orZ(x);
    const W = cunas(FLOWER7, lado(FLOWER7, PRESA, (x, z) => agua(x, z) ? 'water' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => PRESA(k)), 11930, W.piso);
    const busy = [];
    // el agua en sus tonos
    for (let x = -2.4; x < 2.5; x += .3) for (let z = -1.2; z < 2.6; z += .26) { if (!agua(x, z) || !inF(x, z, .1) || r() < .5) continue; b.shape('cyl6', V(x + (r() - .5) * .1, YW + .003, z), V(.2, .003, .14), C(['#4a8ab8', '#3a7aa8', '#5a9ac8'][Math.floor(r() * 3)])); }
    // la cortina curva al sur, con su vertedor y la caseta
    const CZ = 2.15;
    for (let k = 0; k < 14; k++) { const a = Math.PI * (.3 + k * .4 / 13), x = Math.cos(a) * 1.6, z = CZ - 1.6 + Math.sin(a) * 1.6 * .38; if (!inF(x, z, .04)) continue; b.shape('box', V(x, YW - .05, z), V(.14, T - YW + .12, .14), C('#d8d4cc'), { rot: E(0, -a + Math.PI / 2, 0) }); b.shape('box', V(x, T + .07, z), V(.15, .02, .16), C('#c8c4bc'), { rot: E(0, -a + Math.PI / 2, 0) }); }
    { const x = .55, z = CZ - .05; b.shape('box', V(x, YW, z), V(.24, .08, .14), C('#c8c4bc')); for (let k = 0; k < 3; k++) b.shape('box', V(x - .08 + k * .08, YW + .02, z + .08), V(.05, .06, .02), C('#eef8f6')); foam(b, x, YW + .004, z + .15, .15, 0); }
    { const x = -.3, z = CZ - .04; b.shape('box', V(x, T + .09, z), V(.16, .12, .12), C('#f2efe6')); b.shape('box', V(x, T + .21, z), V(.18, .02, .14), C('#c8352e')); person(b, x + .15, z, 1, .09); }
    // los veleros de colores con su vela triangular, las lanchas y los kayaks
    const velero = (x, z, a, col) => { const s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x, YW - .005, z), V(.07, .03, .22), C('#fbf6ec'), { rot: E(0, a, 0) }); b.shape('cone4', V(x + s * .11, YW - .005, z + c * .11), V(.05, .06, .03), C('#fbf6ec'), { rot: E(Math.PI / 2, a, 0) }); b.shape('box', V(x, YW + .02, z), V(.006, .36, .006), C('#8a8a8a')); b.shape('cone4', V(x - s * .03, YW + .04, z - c * .03), V(.006, .32, .1), C(col), { rot: E(0, a, 0) }); person(b, x - s * .07, z - c * .07, 2, YW - T); };
    for (const [x, z, a, col] of [[-.8, .3, .6, '#e8433a'], [.3, -.1, 1.4, '#f2c230'], [1.0, .75, 2.5, '#2fa3d9'], [-.2, 1.1, .2, '#fbf6ec'], [-1.4, .95, 1.1, '#5aa860']]) if (agua(x, z) && inF(x, z, .15)) { velero(x, z, a, col); busy.push({ x, z, r: .15 }); }
    for (const [x, z, a, col] of [[.75, 1.45, 1.0, '#e8433a'], [-.9, 1.6, 2.0, '#2fa3d9']]) if (agua(x, z) && inF(x, z, .15)) lancha(b, x, YW + .012, z, a, col, 2);
    for (const [x, z, a] of [[1.5, 1.05, .5], [1.6, 1.25, .6]]) if (agua(x, z) && inF(x, z, .1)) { b.shape('box', V(x, YW, z), V(.04, .02, .16), C('#f07a1a'), { rot: E(0, a, 0) }); person(b, x, z, 1, YW - T - .02); }
    // el muelle del club con los veleros amarrados
    { const x0 = -1.2, z0 = orZ(-1.2) - .05, x1 = -1.2, z1 = z0 + .65; seg(b, x0, z0, x1, z1, .12, .02, '#a88158', T - .005); for (let k = 0; k <= 5; k++) for (const sd of [-1, 1]) b.shape('cyl6', V(x0 + sd * .05, YW - .02, z0 + k * .13), V(.01, T - YW + .02, .01), C('#6e5238')); for (let k = 0; k < 3; k++) velero(x0 + .14, z0 + .2 + k * .17, 0, ['#fbf6ec', '#c8352e', '#2f6fb5'][k]); for (let k = 0; k < 4; k++) person(b, x0 + (k % 2 ? .03 : -.03), z0 + .1 + k * .12, k, .015); busyLine(busy, x0, z0, x1, z1, .14); }
    // la orilla del bosque: las cabañas, los días de campo, los que pescan
    for (const [x, z, a] of [[.85, -1.25, -.2], [-.3, -1.6, .2]]) { if (!inF(x, z, .2)) continue; b.shape('box', V(x, T, z), V(.32, .18, .24), C('#8a6040'), { rot: E(0, a, 0) }); b.gable(x, T + .18, z, .38, .32, .13, C('#5a4a3a'), a); b.shape('box', V(x - .1, T + .18, z), V(.05, .16, .05), C('#8a8478')); humo(b, r, x - .1, T + .36, z, 3); busy.push({ x, z, r: .25 }); }
    for (const [x, k] of [[.1, 0], [1.35, 2]]) { const z = orZ(x) - .3; if (!inF(x, z, .15)) continue; b.shape('box', V(x, T + .002, z), V(.22, .004, .16), C(k ? '#c8352e' : '#2f6fb5')); for (let m = 0; m < 4; m++) person(b, x + Math.cos(m * 1.6) * .15, z + Math.sin(m * 1.6) * .12, m + k, -.02); busy.push({ x, z, r: .22 }); }
    for (const x of [-.6, .55, 1.7]) { const z = orZ(x) - .05; if (!inF(x, z, .1) || hits(busy, x, z)) continue; person(b, x, z, 3); bar(b, V(x + .02, T + .07, z), V(x + .1, T + .16, z + .2), .003, '#6a4a30'); busy.push({ x, z, r: .08 }); }
    gente(b, r, 8, () => { const x = -1.8 + r() * 3.6, z = orZ(x) - .1 - r() * .4; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => !agua(x, z) && z < orZ(x) - .15, { at: () => 'forest', keep: .85, step: .23 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cristo de las Noas =====================
  // El Cristo manda: la escultura blanca y enorme del Cristo con los brazos abiertos, en lo alto del cerro de las
  // Noas, sobre su basamento con la capilla abajo; la escalinata larga que sube en zigzag con los peregrinos y los
  // que hacen ejercicio; el mirador con su barandal y la gente; la estación del teleférico con su cabina llegando;
  // abajo la ciudad de cantera en la ladera; nopales y huizaches del cerro.
  function noas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11940);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, (x, z) => z < .4 ? 'grass' : 'town')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 11940, W.piso);
    const busy = [];
    // el cerro
    const hy = lomas(b, [[-.05, -.8, 1.6, 1.25, .78, '#c4ac88'], [1.4, -1.4, .7, .6, .45, '#bca482']]);
    const CX = -.1, CZ = -1.05, CY = T + hy(CX, CZ) - .03, BL = '#f4f0e8';
    // el basamento con la capilla abajo
    b.shape('box', V(CX, CY, CZ), V(.46, .2, .4), C(CANT)); b.shape('box', V(CX, CY + .2, CZ), V(.5, .03, .44), C(CANT2)); b.shape('box', V(CX, CY + .02, CZ + .203), V(.1, .14, .006), C('#4a3428')); b.shape('cyl12', V(CX, CY + .16, CZ + .203), V(.05, .006, .05), C('#4a3428'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(CX, CY + .23, CZ), V(.22, .14, .2), C(CANT));
    // el Cristo con los brazos abiertos
    const Y = CY + .37;
    b.shape('cyl12', V(CX, Y, CZ), V(.1, .6, .08), C(BL)); b.shape('cone8', V(CX, Y, CZ), V(.14, .36, .11), C(BL));
    b.shape('box', V(CX, Y + .56, CZ), V(.24, .1, .1), C(BL)); for (const sd of [-1, 1]) { bar(b, V(CX + sd * .1, Y + .58, CZ), V(CX + sd * .38, Y + .54, CZ + .02), .04, BL); b.shape('oct1', V(CX + sd * .4, Y + .53, CZ + .02), V(.03, .03, .03), C(BL)); }
    b.shape('cyl12', V(CX, Y + .61, CZ), V(.035, .05, .035), C(BL)); b.shape('oct1', V(CX, Y + .71, CZ), V(.06, .07, .06), C(BL));
    for (let k = 0; k < 5; k++) b.shape('box', V(CX, Y + .1 + k * .1, CZ + .085), V(.06, .006, .006), C('#e2dcd0'));
    busy.push({ x: CX, z: CZ, r: .45 });
    // el mirador con su barandal y la gente
    { const y = CY - .01; b.shape('box', V(CX, y, CZ + .45), V(.9, .02, .4), C('#e0d4c0')); for (let k = 0; k <= 12; k++) b.shape('cyl6', V(CX - .45 + k * .075, y + .02, CZ + .65), V(.006, .08, .006), C('#5a5a5a')); seg(b, CX - .45, CZ + .65, CX + .45, CZ + .65, .006, .006, '#5a5a5a', y + .1); for (let k = 0; k < 9; k++) person(b, CX - .38 + k * .095, CZ + .4 + (k % 2) * .12, k, y - T + .02); busy.push({ x: CX, z: CZ + .45, r: .45 }); }
    // la escalinata en zigzag con los peregrinos y los que hacen ejercicio
    const ESC = [[.9, 1.3], [-.45, .75], [.55, .2], [CX + .1, CZ + .68]];
    for (let i = 0; i < ESC.length - 1; i++) { const [x0, z0] = ESC[i], [x1, z1] = ESC[i + 1]; escalones(b, x0, z0, T + hy(x0, z0), x1, z1, T + hy(x1, z1), .13, '#d8ccb4'); busyLine(busy, x0, z0, x1, z1, .1); for (let k = 0; k < 3; k++) { const f = (k + .5) / 3, x = x0 + (x1 - x0) * f + .04, z = z0 + (z1 - z0) * f; person(b, x, z, i * 3 + k, hy(x, z)); } }
    // la estación del teleférico con su cabina llegando
    { const x = 1.25, z = -1.3, y = T + hy(x, z) - .03; b.shape('box', V(x, y, z), V(.34, .2, .28), C('#e8e4dc')); b.shape('box', V(x, y + .2, z), V(.4, .03, .34), C('#4a7a8a')); for (const sd of [-1, 1]) bar(b, V(x - .18, y + .4, z + sd * .08), V(x - .9, y + .25, z + .9 + sd * .08), .003, '#3a3a3a'); b.shape('box', V(x - .55, y + .2, z + .45), V(.12, .09, .1), C('#2f8a9a')); b.shape('box', V(x - .55, y + .32, z + .45), V(.006, .06, .006), C('#3a3a3a')); busy.push({ x, z, r: .26 }); }
    // abajo, la ciudad de cantera en la ladera
    suelto(b, r, busy, (x, z) => z > .5 && !hits(busy, x, z, .05), (x, z) => { const y = T + hy(x, z); if (r() < .7) casa(b, r, x, z, Math.atan2(-x, -z), { y: y - .02, col: r() < .45 ? CANT : null, h: .16 + r() * .06 }); else tree(b, x, y, z, 1.7, r, '#6a8a48'); }, { keep: .6, step: .28 });
    orilla(b, r, busy, (x, z) => z <= .5 && !hits(busy, x, z, .06), { at: () => 'desert', keep: .45, y: (x, z) => T + hy(x, z) });
    g.add(mesh(b));
    return g;
  }

  // ===================== Aserradero de la sierra (rincón de 3) =====================
  // La nave manda: el aserradero de lámina con su sierra de banda, el carro que lleva el tronco y el aserrín
  // saliendo; los troncos de pino apilados en su patio, las tablas en pilas cruzadas secándose; el camión maderero
  // cargado de troncos; los trabajadores con casco; el bosque de pinos alrededor y los tocones.
  function aserradero3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12000);
    const W = cunas(T3, lado(T3, BOSQUE, (x, z) => Math.hypot(x - .5, z - .75) < .8 ? 'grass' : 'forest')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(BOSQUE)), 12000, W.piso);
    const busy = [], TRONCO = ['#8a6040', '#7a5434', '#946a46'], TABLA = ['#e0c49a', '#d8b888', '#e8d0a8'];
    b.shape('cyl12', V(.55, T + .001, .8), V(.85, .008, .7), C('#c8a878'));
    // la nave de lámina con la sierra, el carro con su tronco y el aserrín
    const NX = .3, NZ = .3;
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1]]) b.shape('cyl6', V(NX + u * .32, T, NZ + v * .18), V(.014, .3, .014), C('#6a6a6a'));
    b.gable(NX, T + .3, NZ, .76, .46, .12, C('#9aa8b0'));
    b.shape('box', V(NX - .3, T, NZ - .1), V(.12, .22, .1), C('#5a5a5a')); b.shape('cyl12', V(NX - .3, T + .18, NZ - .1), V(.06, .015, .06), C('#8a8a8a'), { rot: E(Math.PI / 2, 0, 0) });
    seg(b, NX - .55, NZ, NX + .45, NZ, .1, .02, '#6a6a6a', T + .02); b.shape('cyl12', V(NX + .05, T + .1, NZ), V(.06, .45, .06), C(TRONCO[0]), { rot: E(0, 0, Math.PI / 2) }); b.shape('cyl12', V(NX + .28, T + .1, NZ), V(.06, .004, .06), C('#d8b888'), { rot: E(0, 0, Math.PI / 2) });
    for (let k = 0; k < 2; k++) person(b, NX - .1 + k * .25, NZ + .14, k + 1); b.shape('ico1', V(NX - .3, T, NZ + .12), V(.1, .05, .08), C('#e8d4a8'));
    busy.push({ x: NX, z: NZ, r: .42 });
    // los troncos apilados
    { const x = 1.1, z = .55; for (let i = 0; i < 3; i++) for (let k = 0; k < 5 - i; k++) { const zz = z - .2 + (k + i * .5) * .1; b.shape('cyl12', V(x, T + .045 + i * .085, zz), V(.045, .5, .045), C(TRONCO[(k + i) % 3]), { rot: E(0, 0, Math.PI / 2) }); b.shape('cyl12', V(x + .25, T + .045 + i * .085, zz), V(.045, .004, .045), C('#d8b888'), { rot: E(0, 0, Math.PI / 2) }); } busy.push({ x, z, r: .3 }); }
    // las tablas en pilas cruzadas
    for (const [x, z] of [[.0, .95], [.45, 1.2]]) { for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) { const rot = i % 2 ? Math.PI / 2 : 0, o = -.09 + k * .06; b.shape('box', V(x + (i % 2 ? o : 0), T + i * .022, z + (i % 2 ? 0 : o)), V(.24, .015, .045), C(TABLA[(i + k) % 3]), { rot: E(0, rot, 0) }); } busy.push({ x, z, r: .16 }); }
    // el camión maderero cargado
    { const x = 1.0, z = 1.2, a = -.5; troca(b, x, z, a, '#c8352e', (cx, cz) => { for (let k = 0; k < 5; k++) b.shape('cyl12', V(cx - Math.cos(a) * (-.04 + (k % 3) * .04), T + .08 + Math.floor(k / 3) * .045, cz + Math.sin(a) * (-.04 + (k % 3) * .04)), V(.022, .32, .022), C(TRONCO[k % 3]), { rot: E(Math.PI / 2, a, 0) }); }); busy.push({ x, z, r: .24 }); }
    for (const [x, z, i] of [[.75, .85, 3], [.25, .7, 4]]) { person(b, x, z, i); b.shape('cyl12', V(x, T + .065, z), V(.018, .01, .018), C('#f2c230')); }
    for (const [x, z] of [[-.4, 1.4], [.1, 1.75], [1.5, .9]]) { if (!inT3(x, z, .1) || hits(busy, x, z, .05)) continue; b.shape('cyl12', V(x, T, z), V(.04, .04, .04), C(TRONCO[1])); b.shape('cyl12', V(x, T + .04, z), V(.036, .003, .036), C('#d8b888')); busy.push({ x, z, r: .06 }); }
    orilla3(b, r, busy, (x, z) => at(x, z) === 'forest', { at, keep: .85, step: .22 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Quesería menonita (rincón de 3) =====================
  // La quesería manda: la casa blanca de la granja con su techo de dos aguas y la quesería pegada, con las ruedas de
  // queso amarillo en sus repisas a la vista; el silo de lámina alto y el granero; las vacas holandesas en su corral,
  // los botes de leche; el carruaje negro con su caballo, los menonitas de overol y sombrero, las mujeres de vestido
  // oscuro; los campos en surcos.
  function menonitas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12010);
    const W = cunas(T3, lado(T3, MENONITA, (x, z) => Math.hypot(x - .5, z - .65) < .75 ? 'grass' : 'field')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(MENONITA)), 12010, W.piso);
    const busy = [], QUESO = '#f2c850';
    // la casa blanca y la quesería con las ruedas de queso a la vista
    const HX = .2, HZ = .25; b.shape('box', V(HX, T, HZ), V(.44, .22, .3), C('#f6f4ee')); b.gable(HX, T + .22, HZ, .5, .36, .14, C('#5a5a62')); for (const xx of [-.12, .12]) b.shape('box', V(HX + xx, T + .08, HZ + .152), V(.06, .07, .004), C('#5f7385')); b.shape('box', V(HX, T, HZ + .152), V(.06, .12, .004), C('#3a3a3a'));
    { const x = HX + .4, z = HZ + .05; b.shape('box', V(x, T, z), V(.34, .2, .28), C('#eae6dc')); b.gable(x, T + .2, z, .4, .34, .1, C('#6a6a72')); b.shape('box', V(x, T + .02, z + .142), V(.26, .16, .004), C('#3a3430')); for (let i = 0; i < 3; i++) { b.shape('box', V(x, T + .03 + i * .05, z + .13), V(.24, .006, .04), C('#a88158')); for (let k = 0; k < 4; k++) b.shape('cyl12', V(x - .09 + k * .06, T + .035 + i * .05, z + .13), V(.022, .02, .022), C(QUESO)); } busy.push({ x, z, r: .22 }); }
    busy.push({ x: HX, z: HZ, r: .3 });
    // el silo alto y el granero
    { const x = 1.25, z = .3; b.shape('cyl12', V(x, T, z), V(.11, .62, .11), C('#c8ccd0')); b.shape('ico2', V(x, T + .62, z), V(.11, .08, .11), C('#a8acb0')); for (let k = 0; k < 6; k++) b.shape('cyl12', V(x, T + .08 + k * .1, z), V(.113, .006, .113), C('#9aa0a6')); busy.push({ x, z, r: .14 }); }
    { const x = 1.2, z = .8; b.shape('box', V(x, T, z), V(.3, .26, .36), C('#b8463a')); b.gable(x, T + .26, z, .34, .4, .14, C('#5a5a62')); b.shape('box', V(x - .151, T, z), V(.004, .18, .14), C('#f6f4ee')); busy.push({ x, z, r: .25 }); }
    // las vacas holandesas en su corral y los botes de leche
    { const x = .55, z = 1.05; for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; b.shape('box', V(x + Math.cos(a) * .33, T, z + Math.sin(a) * .25), V(.012, .08, .012), C('#8a6a48')); } for (let k = 0; k < 10; k++) { const a = (k + .5) / 10 * 6.283; seg(b, x + Math.cos(a - .31) * .33, z + Math.sin(a - .31) * .25, x + Math.cos(a + .31) * .33, z + Math.sin(a + .31) * .25, .006, .006, '#8a6a48', T + .06); } for (let k = 0; k < 4; k++) { const cx2 = x - .15 + (k % 2) * .25, cz = z - .08 + Math.floor(k / 2) * .16; cow(b, cx2, T, cz, k * 1.3, r); } busy.push({ x, z, r: .36 }); }
    for (let k = 0; k < 4; k++) b.shape('cyl12', V(.05 + k * .05, T, .62), V(.02, .06, .02), C('#c8ccd0'));
    // el carruaje negro con su caballo y los menonitas
    { const x = -.2, z = .85, a = .4; b.shape('box', V(x, T + .06, z), V(.13, .12, .18), C('#1f1f22'), { rot: E(0, a, 0) }); b.shape('box', V(x, T + .18, z), V(.14, .015, .19), C('#2a2a2e'), { rot: E(0, a, 0) }); for (const sd of [-1, 1]) for (const v of [-1, 1]) b.shape('cyl12', V(x + Math.cos(a) * sd * .075 + Math.sin(a) * v * .07, T + .045, z - Math.sin(a) * sd * .075 + Math.cos(a) * v * .07), V(.045, .006, .045), C('#3a3a3a'), { rot: E(0, a, Math.PI / 2) }); caballo(b, x + Math.sin(a) * .22, z + Math.cos(a) * .22, a, { col: '#3a2a1e' }); busy.push({ x, z, r: .2 }); }
    const menonita = (x, z, mujer, i) => { if (mujer) { person(b, x, z, 6); b.shape('cone6', V(x, T, z), V(.022, .05, .022), C('#2a2a3a')); b.shape('cyl12', V(x, T + .06, z), V(.02, .012, .02), C('#1f1f22')); } else { person(b, x, z, 1); b.shape('box', V(x, T + .015, z), V(.026, .03, .022), C('#3a4a7a')); b.shape('cyl12', V(x, T + .061, z), V(.028, .004, .028), C('#e8dcb8')); b.shape('cyl12', V(x, T + .062, z), V(.014, .016, .014), C('#e8dcb8')); } };
    menonita(.45, .62, false, 0); menonita(.7, .55, true, 1); menonita(-.05, .55, false, 2); menonita(.95, 1.45, true, 3); menonita(1.05, 1.5, false, 4);
    // los campos en surcos
    for (let row = 0; row < 10; row++) { const x0 = -.7 + row * .11, z0 = 1.3; strip(b, x0, z0, x0 + .5, z0 + 1.2, .05, row % 2 ? '#7aa04a' : '#b89a68', T + .006); }
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .06) && r() < .25, { at, keep: .35 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Alacranes de Durango (rincón de 3) =====================
  // El alacrán manda: la escultura gigante del alacrán de fierro con su cola alzada y su aguijón, sobre su base; los
  // puestos de recuerdos con los alacranes metidos en resina —llaveros, ceniceros, cubos de colores ámbar—, las
  // playeras colgadas; los turistas que se toman la foto con el alacrán; la calle con su banqueta; el matorral.
  function alacranes3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12020);
    const W = cunas(T3, lado(T3, DESIERTO, (x, z) => Math.hypot(x - .5, z - .85) < .8 ? 'grass' : 'desert')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(DESIERTO)), 12020, W.piso);
    const busy = [], AL = '#8a5a2a', AL2 = '#6a4018', AMBAR = ['#e8a030', '#d88a20', '#f2b848'];
    b.shape('cyl12', V(.55, T + .001, .85), V(.8, .008, .65), C('#e2d4bc'));
    // la escultura gigante del alacrán sobre su base
    const X = .5, Z = .55, S = 2.4;
    b.shape('box', V(X, T, Z), V(.7, .08, .5), C(CANT2));
    const Y = T + .08;
    b.shape('ico2', V(X, Y + .05 * S, Z), V(.07 * S, .035 * S, .1 * S), C(AL));
    for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) { const zz = Z - .05 * S + k * .03 * S; bar(b, V(X + sd * .05 * S, Y + .05 * S, zz), V(X + sd * .11 * S, Y + .07 * S, zz + .01 * S), .006 * S, AL2); bar(b, V(X + sd * .11 * S, Y + .07 * S, zz + .01 * S), V(X + sd * .14 * S, Y, zz + .02 * S), .005 * S, AL2); }
    for (const sd of [-1, 1]) { bar(b, V(X + sd * .04 * S, Y + .05 * S, Z + .09 * S), V(X + sd * .1 * S, Y + .06 * S, Z + .16 * S), .009 * S, AL); b.shape('ico1', V(X + sd * .1 * S, Y + .06 * S, Z + .19 * S), V(.03 * S, .018 * S, .04 * S), C(AL)); }
    let p = V(X, Y + .06 * S, Z - .1 * S);
    for (let k = 0; k < 6; k++) { const a = k / 5 * 2.4, q = V(X, Y + .06 * S + Math.sin(a) * .16 * S, Z - .1 * S - Math.cos(a * .7) * .04 * S - (k < 3 ? k * .02 * S : (5 - k) * .02 * S)); b.shape('ico1', q, V(.022 * S, .02 * S, .022 * S), C(k % 2 ? AL : AL2)); if (k) bar(b, p, q, .016 * S, AL); p = q; }
    b.shape('cone6', V(p.x, p.y, p.z + .02 * S), V(.012 * S, .05 * S, .012 * S), C('#3a2010'), { rot: E(1.8, 0, 0) });
    busy.push({ x: X, z: Z, r: .42 });
    // los turistas tomándose la foto
    for (let k = 0; k < 4; k++) person(b, X - .15 + k * .1, Z + .38, k + 1); person(b, X, Z + .75, 0); b.shape('box', V(X, T + .045, Z + .73), V(.025, .02, .015), C('#2a2a2a'));
    // los puestos de recuerdos con los alacranes en resina y las playeras
    const puesto = (x, z, a, k) => { stall(b, x, z, a, COLOR[k]); for (let m = 0; m < 6; m++) b.shape('box', V(x + Math.cos(a) * (m % 3 - 1) * .03, T + .055 + Math.floor(m / 3) * .02, z - Math.sin(a) * (m % 3 - 1) * .03), V(.02, .02, .02), C(AMBAR[m % 3])); for (let m = 0; m < 3; m++) b.shape('box', V(x + Math.cos(a) * (m - 1) * .04 - Math.sin(a) * .06, T + .14, z - Math.sin(a) * (m - 1) * .04 - Math.cos(a) * .06), V(.035, .04, .003), C(['#2a2a2a', '#e8433a', '#f2efe6'][m]), { rot: E(0, a, 0) }); person(b, x + Math.sin(a) * .1, z + Math.cos(a) * .1, k); busy.push({ x, z, r: .13 }); };
    puesto(-.1, .9, Math.PI / 2, 0); puesto(-.05, 1.25, Math.PI / 2, 2); puesto(1.15, .95, -Math.PI / 2, 4); puesto(1.1, 1.3, -Math.PI / 2, 1); puesto(.55, 1.55, 0, 3);
    // la calle con su banqueta y las casas
    for (const [x, z, a] of [[.0, .1, .2], [1.0, .05, -.2]]) { casa(b, r, x, z, a, { w: .34, h: .22, d: .24 }); busy.push({ x, z, r: .24 }); }
    gente(b, r, 12, () => { const x = -.1 + r() * 1.3, z = .5 + r() * 1.3; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    orilla3(b, r, busy, (x, z) => at(x, z) === 'desert', { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Rodeo (rincón de 3) =====================
  // El toro manda: el toro reparando en medio del corral con el vaquero agarrado de la pretal, el payaso de rodeo
  // con su barril, los pick-up a caballo; los cajones de salida de tablas, las gradas de madera llenas de gente con
  // sombrero; el anunciador en su caseta; las trocas estacionadas; el matorral.
  function rodeo3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12030);
    const W = cunas(T3, lado(T3, DESIERTO, (x, z) => Math.hypot(x - .5, z - .9) < .65 ? 'grass' : 'desert')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(DESIERTO)), 12030, W.piso);
    const busy = [];
    // el corral de tablas
    const X = .5, Z = .95, RX = .62, RZ = .5;
    b.shape('cyl12', V(X, T + .002, Z), V(RX, .006, RZ), C('#c8a878'));
    for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283, a2 = (k + 1) / 24 * 6.283; b.shape('box', V(X + Math.cos(a) * RX, T, Z + Math.sin(a) * RZ), V(.015, .14, .015), C('#6a4a30')); for (const y of [.05, .11]) seg(b, X + Math.cos(a) * RX, Z + Math.sin(a) * RZ, X + Math.cos(a2) * RX, Z + Math.sin(a2) * RZ, .012, .02, MADERA[k & 3], T + y); }
    busy.push({ x: X, z: Z, r: RX + .05 });
    // el toro reparando con el vaquero
    { const x = X + .05, z = Z + .05, a = .8, s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x + c * -.02 + s * -.05, T, z - s * -.02 + c * -.05), V(.016, .08, .016), C('#1a1a1a')); b.shape('box', V(x + c * .02 + s * -.05, T, z - s * .02 + c * -.05), V(.016, .08, .016), C('#1a1a1a')); b.shape('box', V(x, T + .06, z), V(.07, .07, .16), C('#2a2422'), { rot: E(-.35, a, 0) }); b.shape('box', V(x + s * .09, T + .02, z + c * .09), V(.06, .06, .06), C('#2a2422'), { rot: E(.3, a, 0) }); for (const sd of [-1, 1]) bar(b, V(x + s * .1 + c * sd * .03, T + .06, z + c * .1 - s * sd * .03), V(x + s * .12 + c * sd * .07, T + .09, z + c * .12 - s * sd * .07), .005, '#f2ead8'); bar(b, V(x - s * .08, T + .14, z - c * .08), V(x - s * .14, T + .2, z - c * .14), .006, '#2a2422'); person(b, x - s * .02, z - c * .02, 1, .12); vaquero(b, x - s * .02, z - c * .02, T + .12); bar(b, V(x - s * .02, T + .19, z - c * .02), V(x - s * .02 + c * .08, T + .26, z - c * .02 - s * .08), .005, '#c9926a'); }
    // el payaso con su barril y los pick-up a caballo
    { const x = X - .3, z = Z + .2; b.shape('cyl12', V(x, T, z), V(.04, .07, .04), C('#c8352e')); person(b, x + .08, z, 4); b.shape('box', V(x + .08, T + .015, z), V(.03, .03, .025), C('#f2c230')); }
    for (const [x, z, a, col] of [[X + .32, Z - .18, 2.2, '#8a5a3a'], [X - .25, Z - .25, .5, '#c8a070']]) { caballo(b, x, z, a, { col, jinete: 2, sombrero: true }); }
    // los cajones de salida
    for (let k = 0; k < 4; k++) { const x = X - .3 + k * .2, z = Z - RZ - .15; b.shape('box', V(x, T, z), V(.18, .16, .2), C(MADERA[k & 3])); b.shape('box', V(x, T + .03, z + .101), V(.14, .1, .006), C('#5a3a2a')); if (k === 1) person(b, x, z, 3, .16); }
    busy.push({ x: X, z: Z - RZ - .15, r: .45 });
    // las gradas de madera llenas de gente con sombrero
    { const x = X + .05, z = Z + RZ + .3; for (let i = 0; i < 3; i++) { b.shape('box', V(x, T + i * .05, z + i * .08), V(.9, .05, .08), C(MADERA[i])); for (let k = 0; k < 9; k++) { const px = x - .4 + k * .1; person(b, px, z + i * .08, k + i, i * .05 + .05); if ((k + i) % 2) vaquero(b, px, z + i * .08, T + i * .05 + .05); } } busy.push({ x, z: z + .08, r: .45 }); }
    // el anunciador en su caseta y las trocas
    { const x = X + .75, z = Z - .45; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(x + u * .06, T, z + v * .06), V(.012, .22, .012), C('#6a4a30')); b.shape('box', V(x, T + .22, z), V(.16, .12, .16), C(MADERA[1])); b.shape('box', V(x, T + .34, z), V(.2, .015, .2), C('#8a6040')); person(b, x, z, 0, .22); busy.push({ x, z, r: .12 }); }
    for (const [x, z, a, col] of [[-.4, .3, .3, '#2f6fb5'], [-.15, .1, .4, '#f2efe6'], [1.4, .55, -.6, '#c8352e']]) if (inT3(x, z, .12)) { troca(b, x, z, a, col); busy.push({ x, z, r: .17 }); }
    orilla3(b, r, busy, (x, z) => at(x, z) === 'desert' && !hits(busy, x, z, .06), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Caldillo duranguense (rincón de 3) =====================
  // Las ollas mandan: el pretil de la cocina con las ollas de barro grandes hirviendo el caldillo de carne seca y su
  // humo, las cocineras sirviendo en sus platos; la carne seca colgada en sus lazos al sol y los chiles pasados
  // colgando; el patio de la fonda con sus mesas de mantel de flores y la gente comiendo; el papel picado; el portal.
  function caldillo3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12040);
    const W = cunas(T3, lado(T3, TP, () => 'town'));
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 12040, W.piso);
    const busy = [];
    // la casa de la fonda con su portal
    const FX = .45, FZ = .05; b.shape('box', V(FX, T, FZ), V(1.0, .3, .3), C('#f6dc98')); b.shape('box', V(FX, T, FZ), V(1.01, .035, .31), C('#a8543a')); b.shape('box', V(FX, T + .3, FZ), V(1.03, .02, .33), C('#f2e8d8'));
    for (let k = 0; k < 6; k++) b.shape('cyl6', V(FX - .45 + k * .18, T, FZ + .3), V(.014, .26, .014), C('#7a5a3a')); b.shape('box', V(FX, T + .26, FZ + .22), V(1.0, .02, .2), C('#b8553a'), { rot: E(-.12, 0, 0) });
    busy.push({ x: FX, z: FZ + .1, r: .55 });
    // el pretil con las ollas de barro hirviendo
    { const x = .2, z = .6; b.shape('box', V(x, T, z), V(.5, .14, .2), C('#b8643a')); b.shape('box', V(x, T + .14, z), V(.52, .015, .22), C('#d8b088')); for (let k = 0; k < 3; k++) { const px = x - .16 + k * .16; b.shape('box', V(px, T + .002, z + .101), V(.06, .06, .006), C('#2a1e18')); b.shape('cone4', V(px, T + .002, z + .105), V(.025, .04, .015), C('#f28a1a')); b.shape('ico2', V(px, T + .2, z), V(.07, .07, .07), C('#a8643a')); b.shape('cyl12', V(px, T + .25, z), V(.05, .02, .05), C('#a8643a')); b.shape('cyl12', V(px, T + .265, z), V(.045, .004, .045), C('#a8452e')); humo(b, r, px, T + .3, z, 3); } for (const dx of [-.12, .12]) person(b, x + dx, z - .17, dx < 0 ? 4 : 1); busy.push({ x, z, r: .3 }); }
    // la carne seca y los chiles colgados al sol
    for (const [x0, z0, x1, z1] of [[-.4, 1.0, .35, 1.25], [1.0, .6, 1.6, .95]]) { if (!inT3(x0, z0, .05) || !inT3(x1, z1, .05)) continue; for (const [x, z] of [[x0, z0], [x1, z1]]) b.shape('cyl6', V(x, T, z), V(.01, .3, .01), C('#7a5a3a')); bar(b, V(x0, T + .29, z0), V(x1, T + .29, z1), .0015, '#d9c8a8'); const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / .06), a = -Math.atan2(z1 - z0, x1 - x0); for (let k = 1; k < n; k++) { const f = k / n; b.shape('box', V(x0 + (x1 - x0) * f, T + .22, z0 + (z1 - z0) * f), V(.035, .1, .004), C(k % 3 ? '#7a2e22' : '#5a1e16'), { rot: E(0, a, 0), sway: .3 }); } busyLine(busy, x0, z0, x1, z1, .08); }
    // las mesas de mantel de flores con la gente comiendo
    for (const [x, z] of [[.75, .7], [.55, 1.15], [1.0, 1.35], [.15, 1.55], [.6, 1.75]]) { if (!inT3(x, z, .15) || hits(busy, x, z, .02)) continue; b.shape('box', V(x, T + .06, z), V(.2, .012, .14), C('#f2efe6')); for (let k = 0; k < 5; k++) b.shape('oct1', V(x - .07 + k * .035, T + .067, z + (k % 2 ? .03 : -.03)), V(.012, .003, .012), C(['#e84a8a', '#f2c230', '#2fa3d9', '#e8433a', '#5aa860'][k])); for (const e of [-1, 1]) { person(b, x + e * .13, z, Math.round(x * 7 + e) & 7); b.shape('cyl12', V(x + e * .06, T + .068, z), V(.028, .012, .028), C('#a8643a')); } busy.push({ x, z, r: .18 }); }
    // el papel picado
    for (const [x0, z0, x1, z1] of [[FX - .45, FZ + .5, 1.2, 1.6], [FX + .45, FZ + .5, .0, 1.9]]) { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / .07), a = -Math.atan2(z1 - z0, x1 - x0); bar(b, V(x0, T + .38, z0), V(x1, T + .38, z1), .0015, '#d9c8a8'); for (let k = 1; k < n; k++) { const f = k / n; b.shape('box', V(x0 + (x1 - x0) * f, T + .35 - Math.sin(f * Math.PI) * .04, z0 + (z1 - z0) * f), V(.045, .05, .002), C(COLOR[k % 7]), { rot: E(0, a, 0), sway: .4 }); } }
    gente(b, r, 8, () => { const x = -.3 + r() * 1.8, z = .5 + r() * 1.5; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .06) && (z > 2.0 || x > 1.75 || x < -.6), { at: () => 'grass', keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Nogalera (rincón de 3) =====================
  // Los nogales mandan: las hileras de nogales grandes y frondosos; la sacudidora —el tractor con su brazo que abraza
  // el tronco y lo sacude— con las nueces cayendo sobre la lona tendida; quienes las juntan, los costales llenos y la
  // báscula; la troca cargando; el canal de riego; la casita del encargado.
  function nogalera3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12050);
    const W = cunas(T3, lado(T3, CAMPO, () => 'field')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(CAMPO)), 12050, W.piso);
    const busy = [], NUEZ = '#8a6040';
    // la sacudidora con su lona y las nueces cayendo
    const SX = .55, SZ = .85;
    b.shape('box', V(SX, T + .003, SZ), V(.55, .004, .45), C('#4a7ab8'));
    for (let k = 0; k < 30; k++) b.shape('oct1', V(SX + (r() - .5) * .5, T + .01 + (k < 10 ? r() * .3 : 0), SZ + (r() - .5) * .4), V(.012, .012, .012), C(NUEZ));
    { const x = SX + .38, z = SZ - .05; b.shape('box', V(x, T + .04, z), V(.16, .1, .12), C('#f2c230')); b.shape('box', V(x + .04, T + .14, z), V(.08, .08, .1), C('#cfe0ea')); for (const v of [-1, 1]) b.shape('cyl12', V(x + .05, T + .045, z + v * .07), V(.045, .02, .045), C('#2a2a2a'), { rot: E(Math.PI / 2, 0, 0) }); bar(b, V(x - .08, T + .1, z), V(SX + .05, T + .12, SZ), .015, '#e8a020'); person(b, x + .04, z, 2, .12); }
    busy.push({ x: SX, z: SZ, r: .35 }, { x: SX + .38, z: SZ, r: .12 });
    // las hileras de nogales frondosos
    const nogal = (x, z) => { const o = b.role; b.role = 2.2; b.shape('trunk', V(x, T, z), V(.03, .22, .03), C('#6a5038')); b.shape('oct1', V(x, T + .3, z), V(.2, .15, .2), C('#5a8a40'), { sway: .2 }); b.shape('oct1', V(x + .08, T + .38, z - .04), V(.12, .1, .12), C('#6a9a48'), { sway: .2 }); b.role = o; busy.push({ x, z, r: .16 }); };
    nogal(SX, SZ);
    for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) { const x = -.5 + k * .42 + (i % 2) * .21, z = .05 + i * .5; if (!inT3(x, z, .12) || hits(busy, x, z, .05)) continue; nogal(x, z); }
    // quienes juntan las nueces, los costales y la báscula
    for (const [x, z, i] of [[SX - .2, SZ + .15, 1], [SX + .1, SZ + .2, 4], [SX - .1, SZ - .18, 3]]) person(b, x, z, i, -.015);
    { const x = .15, z = 1.55; for (let k = 0; k < 6; k++) b.shape('cyl12', V(x + (k % 3) * .08, T + Math.floor(k / 3) * .06, z), V(.035, .07, .035), C('#d8c08a'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(x + .3, T, z), V(.08, .02, .08), C('#6a6a6a')); b.shape('box', V(x + .3, T + .02, z - .03), V(.01, .1, .01), C('#6a6a6a')); person(b, x + .38, z + .05, 2); busy.push({ x: x + .12, z, r: .25 }); }
    // la troca cargando, el canal y la casita del encargado
    { const x = .95, z = 1.65, a = .4; troca(b, x, z, a, '#f2efe6', (cx, cz) => { for (let k = 0; k < 4; k++) b.shape('cyl12', V(cx + (k % 2 - .5) * .05, T + .1 + Math.floor(k / 2) * .045, cz), V(.025, .06, .025), C('#d8c08a'), { rot: E(Math.PI / 2, a, 0) }); }); busy.push({ x, z, r: .22 }); }
    strip(b, -.85, .3, 1.5, -.2, .1, '#7cc8c8', T + .004);
    { const x = 1.5, z = .7; casa(b, r, x, z, -.4, { w: .3, h: .18, d: .24, col: '#f2efe6' }); busy.push({ x, z, r: .22 }); }
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .08) && r() < .2, { at, keep: .3 });
    g.add(mesh(b));
    return g;
  }

  return {
    dgo_catedral7: { name: 'Catedral de Durango · 7', cells: FLOWER7, make: catedral7 },
    dgo_viejooeste7: { name: 'Paseo del Viejo Oeste · 7', cells: FLOWER7, make: viejooeste7 },
    dgo_silencio7: { name: 'Zona del Silencio · 7', cells: FLOWER7, make: silencio7 },
    dgo_baluarte7: { name: 'Puente Baluarte · 7', cells: FLOWER7, make: baluarte7 },
    dgo_mercado7: { name: 'Cerro del Mercado · 7', cells: FLOWER7, make: mercado7 },
    dgo_teleferico7: { name: 'Teleférico de Durango · 7', cells: FLOWER7, make: teleferico7 },
    dgo_mexiquillo7: { name: 'Mexiquillo · 7', cells: FLOWER7, make: mexiquillo7 },
    dgo_ojuela7: { name: 'Puente de Ojuela · 7', cells: FLOWER7, make: ojuela7 },
    dgo_rosario7: { name: 'Grutas del Rosario · 7', cells: FLOWER7, make: rosario7 },
    dgo_saltito7: { name: 'El Saltito · 7', cells: FLOWER7, make: saltito7 },
    dgo_zambrano7: { name: 'Palacio de Zambrano · 7', cells: FLOWER7, make: zambrano7 },
    dgo_ferreria7: { name: 'La Ferrería · 7', cells: FLOWER7, make: ferreria7 },
    dgo_brena7: { name: 'Malpaís de La Breña · 7', cells: FLOWER7, make: brena7 },
    dgo_presa7: { name: 'Presa Guadalupe Victoria · 7', cells: FLOWER7, make: presa7 },
    dgo_noas7: { name: 'Cristo de las Noas · 7', cells: FLOWER7, make: noas7 },
    dgo_aserradero3: { name: 'Aserradero de la sierra · 3', cells: T3, make: aserradero3 },
    dgo_menonitas3: { name: 'Quesería menonita · 3', cells: T3, make: menonitas3 },
    dgo_alacranes3: { name: 'Alacranes de Durango · 3', cells: T3, make: alacranes3 },
    dgo_rodeo3: { name: 'Rodeo · 3', cells: T3, make: rodeo3 },
    dgo_caldillo3: { name: 'Caldillo duranguense · 3', cells: T3, make: caldillo3 },
    dgo_nogalera3: { name: 'Nogalera · 3', cells: T3, make: nogalera3 },
  };
}
