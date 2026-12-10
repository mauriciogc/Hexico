// Un solo archivo por estado (5 dic): aquí están todas las joyas y rincones de Sinaloa, hechos a mano (joyas de 7,
// rincones de 3; ids de estados-piezas.js con su huella: sin_malecon7, sin_tomate3…). Mazatlán con su malecón
// larguísimo, el faro en el Crestón, las pulmonías y el barrio viejo de colores; las islas y las playas del Mar de
// Cortés; los pueblos mineros de la sierra (Copala, Cosalá, El Rosario) y los de los valles (El Fuerte, Mocorito,
// Culiacán), con sus campos de tomate y de caña, y la banda. El monumento manda, con espacio abierto y gente; la
// pieza va llena pero sin relleno diminuto y apretado (la tinta solo marca siluetas); orillas que no se notan.
// Herramientas comunes en mano-kit.js (la costa del Pacífico viene de Nayarit).
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { palm, foam, fir, headframe, mineMouth, papelPicado } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7, VOLC } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste (los tramos de engine.js)
const SIDE = (...t) => k => t[k];
const TP = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const COSTA = SIDE('beach', 'beach', 'beach', 'beach', 'grass', 'beach');
const PLAYA = SIDE('beach', 'beach', 'beach', 'beach', 'beach', 'beach');
const BOSQUE = SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass');
const CAMPO = SIDE('field', 'field', 'grass', 'field', 'town', 'field');
const FUERTE = SIDE('grass', 'town', 'grass', 'water', 'water', 'town');
const CAMARON = SIDE('beach', 'beach', 'beach', 'grass', 'field', 'beach');
const PIEDRA = ['#b8ad98', '#a89c86', '#c4b8a2', '#9c907a'];
const ROJIZA = ['#a8644a', '#9a5a42', '#b47052', '#8e5240']; // la piedra rojiza de Mocorito
const CANT = '#e2d2b4', CANT2 = '#cdb894', AMAR = '#f2c040', AMAR2 = '#d8a428', OSCURO = '#3a2e26';
const TEJA = '#b5553a', TEJA2 = '#a4482f', BRONCE = '#6a5a3e';
const CASAS = ['#f2c230', '#e8846a', '#7fc4d4', '#f4b6c8', '#a6d8a0', '#c8b4e0', '#fbfaf6', '#e8433a', '#2fa3d9', '#f2a040'];
const COLOR = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#e84a8a', '#9b59b6', '#fbf6ec'];

export function sinPiezas(K) {
  const { T, mesh, floorBlend, person, strip, parkTree } = K;
  const { inF, hits, outerOf, grove, busyLine, humo, banca, iglesia, kiosko, fuente, stall, arcos, globero, T3, inT3, out3, fill3, gente,
    cunas, conMar, puntos, puntos3, YW, YB, sombrilla, selva, mancha, ondula, lado, lancha, garza, pelicano,
    junto, pacifico, estero, roca, pena, volando, casaTeja, tabla, nadador, paseo, canon } = manoKit(K);

  // ---------- reusables de Sinaloa ----------
  // lo que crece en la orilla según el terreno
  const planta = (b, r, busy, at, yy) => (x, z) => {
    const y = typeof yy === 'function' ? yy(x, z) : yy, t = at ? at(x, z) : 'grass';
    if (t === 'jungle') selva(b, r, x, z, y);
    else if (t === 'beach') { if (r() < .6) palm(b, x, YB, z, 1.2 + r() * .3, r); else return; }
    else if (t === 'forest') { if (r() < .55) fir(b, x, y, z, 1.4 + r() * .4, r); else tree(b, x, y, z, 1.9 + r() * .4, r, ['#5a7a40', '#647f44', '#4f6f3a'][Math.floor(r() * 3)]); }
    else if (t === 'field') { if (r() < .4) tree(b, x, y, z, 1.6, r, '#6a8a48'); else return; }
    else if (t === 'water' || t === 'sea') return;
    else if (t === 'town') { if (r() < .5) casaTeja(b, r, x, z, Math.atan2(-x, -z), { y }); else tree(b, x, y, z, 1.8, r, '#5f8a44'); }
    else { if (r() < .4) tree(b, x, y, z, 1.8, r, '#6a8a48'); else if (r() < .35) palm(b, x, y, z, 1.2, r); else return; }
    busy.push({ x, z, r: .11 });
  };
  const orilla = (b, r, busy, test, { at = null, keep = .6, y = T, m = .05, step = .26 } = {}) => grove(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const orilla3 = (b, r, busy, test, { at = null, keep = .6, y = T, m = .06, step = .26 } = {}) => fill3(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inT3(x, z, .35) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const loma = LOM => (x, z) => { let m = 0; for (const [lx, lz, rx, rz, h] of LOM) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
  const lomas = (b, LOM) => { for (const [x, z, rx, rz, h, col] of LOM) b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C(col)); return loma(LOM); };
  // la pulmonía de Mazatlán: el carrito blanco abierto con su toldo de color y el chofer (mira hacia a)
  const pulmonia = (b, x, z, a, col, n = 1, y = T) => {
    const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0);
    b.shape('box', V(x, y + .015, z), V(.075, .035, .16), C('#fbfaf6'), { rot: R }); b.shape('box', V(x + s * .06, y + .045, z + c * .06), V(.07, .03, .04), C('#fbfaf6'), { rot: R });
    for (const [u, v] of [[-.032, -.05], [.032, -.05], [-.032, .05], [.032, .05]]) { b.shape('cyl12', V(x + c * u + s * v, y + .016, z - s * u + c * v), V(.017, .01, .017), C('#2a2a2a'), { rot: E(0, a, Math.PI / 2) }); b.shape('box', V(x + c * u + s * v * .6, y + .05, z - s * u + c * v * .6), V(.004, .07, .004), C('#d8d8d0')); }
    b.shape('box', V(x, y + .12, z), V(.085, .008, .15), C(col), { rot: R });
    for (let k = 0; k < n; k++) person(b, x - s * (k * .05 - .02), z - c * (k * .05 - .02), k + 1, y - T + .02);
  };
  // casona del barrio viejo: dos pisos de color, balcones de hierro, cornisa y portón (mira hacia a)
  const casona = (b, r, x, z, a, { w = .3, d = .2, h = .3, col = null, y = T } = {}) => {
    const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0), cl = col || CASAS[Math.floor(r() * CASAS.length)], f = d / 2 + .003;
    b.shape('box', V(x, y - .02, z), V(w, h + .02, d), C(cl), { rot: R }); b.shape('box', V(x, y + h, z), V(w + .02, .022, d + .02), C(CANT), { rot: R });
    const n = Math.max(2, Math.round(w / .1));
    for (let k = 0; k < n; k++) { const u = -w / 2 + w / n * (k + .5); b.shape('box', V(x + s * f + c * u, y + .02, z + c * f - s * u), V(.04, .1, .004), C(k === 0 ? '#6a4a30' : '#4a5a6a'), { rot: R }); b.shape('box', V(x + s * f + c * u, y + h * .55, z + c * f - s * u), V(.04, .09, .004), C('#4a5a6a'), { rot: R }); b.shape('box', V(x + s * (f + .02) + c * u, y + h * .52, z + c * (f + .02) - s * u), V(.06, .03, .04), C('#2a2e36'), { rot: R }); }
  };
  // torre amarilla neogótica de la catedral de Mazatlán: cuerpos que se angostan con su aguja y sus pináculos
  const torreAmarilla = (b, x, z, { y = T, w = .2, h1 = .45 } = {}) => {
    b.shape('box', V(x, y, z), V(w, h1, w), C(AMAR)); b.shape('box', V(x, y + h1, z), V(w + .025, .02, w + .025), C(CANT));
    let yy = y + h1 + .02, ww = w * .86;
    for (let k = 0; k < 2; k++) { b.shape('box', V(x, yy, z), V(ww, .16, ww), C(AMAR)); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { b.shape('box', V(x + u * (ww / 2 + .002), yy + .03, z + v * (ww / 2 + .002)), V(v ? ww * .4 : .004, .1, u ? ww * .4 : .004), C('#4a4a50')); b.shape('cone4', V(x + u * (ww / 2 + .003), yy + .13, z + v * (ww / 2 + .003)), V(ww * .22, .05, ww * .22), C(CANT), { rot: E(0, .785, 0) }); } for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cone4', V(x + u * ww / 2, yy + .16, z + v * ww / 2), V(.022, .08, .022), C(AMAR2), { rot: E(0, .785, 0) }); b.shape('box', V(x, yy + .16, z), V(ww + .02, .018, ww + .02), C(CANT)); yy += .178; ww *= .8; }
    b.shape('cone8', V(x, yy, z), V(ww * .6, .36, ww * .6), C(AMAR2)); b.shape('box', V(x, yy + .36, z), V(.006, .06, .006), C('#3a3a3a')); b.shape('box', V(x, yy + .4, z), V(.03, .006, .006), C('#3a3a3a'));
  };
  // músico de banda sinaloense: su instrumento (tuba, tambora, clarinete, trombón) y su sombrero
  const musico = (b, x, z, i, y = 0) => {
    person(b, x, z, 7, y); b.shape('cyl12', V(x, T + y + .062, z), V(.026, .005, .026), C('#e8dcb8')); b.shape('cyl6', V(x, T + y + .064, z), V(.012, .012, .012), C('#e8dcb8'));
    const t = i % 4;
    if (t === 0) { b.shape('cyl12', V(x, T + y + .02, z + .015), V(.02, .05, .02), C('#e8c050')); b.shape('cyl12', V(x, T + y + .07, z + .02), V(.04, .01, .04), C('#f2d060'), { rot: E(-.3, 0, 0) }); }
    else if (t === 1) b.shape('cyl12', V(x, T + y + .02, z + .025), V(.03, .03, .03), C('#c8302a'), { rot: E(Math.PI / 2, 0, 0) });
    else if (t === 2) bar(b, V(x, T + y + .045, z + .01), V(x, T + y + .01, z + .04), .004, '#2a2a2a');
    else { bar(b, V(x, T + y + .045, z + .01), V(x, T + y + .045, z + .08), .004, '#e8c050'); b.shape('cone8', V(x, T + y + .045, z + .085), V(.012, .015, .012), C('#e8c050'), { rot: E(Math.PI / 2, 0, 0) }); }
  };

  // ===================== Malecón de Mazatlán =====================
  // El malecón manda: el paseo larguísimo que recorre toda la orilla frente al mar, con su barandal, las palmas, los
  // faroles y los monumentos; las pulmonías blancas pasando por la avenida; en el mar, la roca alta del Clavadista
  // con su plataforma de donde se avienta y vuelve a subir; la gente trotando, en bici y mirando las olas de Olas
  // Altas; detrás, los hoteles y las casas de colores.
  function malecon7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12700);
    const orZ = x => .35 + Math.sin(x * .7) * .18 + x * .06;
    const dentro = (x, z) => z > orZ(x) + .12 ? 'sea' : z < -1.5 ? 'grass' : 'town';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 12700, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    pacifico(b, r, at);
    for (let k = 0; k < 2; k++) for (let x = -2.3; x < 2.3; x += .18) { const z = orZ(x) + .4 + k * .45; if (mar(x, z) && inF(x, z, .05)) foam(b, x, YW + .005, z, .13, Math.PI / 2 + Math.sin(x * 3) * .2); }
    // el malecón: el muro al mar, el andador ancho, el barandal, las palmas y los faroles
    for (let x = -2.45; x < 2.45; x += .1) { const z = orZ(x); if (!inF(x, z - .1, .02)) continue; b.shape('box', V(x, YW - .02, z + .02), V(.11, T - YW + .03, .06), C('#c8c0b0')); b.shape('box', V(x, T - .001, z - .14), V(.12, .012, .3), C('#e6dcc8')); b.shape('box', V(x, T, z + .01), V(.1, .05, .012), C('#fbf8ee')); }
    for (let x = -2.2; x < 2.3; x += .42) { const z = orZ(x) - .32; if (!inF(x, z, .1)) continue; palm(b, x, T, z, 1.5, r); const fx = x + .21, fz = orZ(fx) - .05; if (inF(fx, fz, .1)) { b.shape('cyl6', V(fx, T, fz), V(.006, .18, .006), C('#2a2e36')); const gl = b.glow; b.glow = 1; b.shape('oct1', V(fx, T + .19, fz), V(.014, .016, .014), C('#fff1b8')); b.glow = gl; } }
    busyLine(busy, -2.4, orZ(-2.4) - .14, 2.4, orZ(2.4) - .14, .2);
    // la avenida con las pulmonías pasando
    for (let x = -2.4; x < 2.4; x += .12) { const z = orZ(x) - .48; if (inF(x, z, .02)) b.shape('box', V(x, T + .002, z), V(.13, .008, .2), C('#8f8a80')); }
    for (const [x, a, col] of [[-1.5, 1.57, '#2fa3d9'], [-.4, -1.57, '#e8433a'], [.6, 1.57, '#5aa860'], [1.6, -1.57, '#f2c230']]) { const z = orZ(x) - .48 + (a > 0 ? -.04 : .04); if (inF(x, z, .1)) pulmonia(b, x, z, a + Math.atan(Math.cos(x * .7) * .126 + .06), col, 2); }
    busyLine(busy, -2.4, orZ(-2.4) - .48, 2.4, orZ(2.4) - .48, .14);
    // la roca del Clavadista con su plataforma y la gente mirando
    const RX = -.55, RZ = orZ(-.55) + .42;
    b.shape('ico1', V(RX, YW - .03, RZ), V(.22, .28, .2), C(VOLC[0])); b.shape('ico1', V(RX + .08, YW - .03, RZ + .06), V(.14, .2, .13), C(VOLC[2]));
    const PY = YW + .26; b.shape('box', V(RX, PY, RZ), V(.12, .02, .1), C('#e6dcc8')); for (let k = 0; k < 4; k++) b.shape('box', V(RX - .08 - k * .05, YW + .06 + k * .05, RZ - .08 - k * .035), V(.06, .02, .05), C('#d8ccb4'));
    b.shape('box', V(RX - .03, PY, RZ - .04), V(.006, .1, .006), C('#d8d8d0')); b.shape('box', V(RX - .03, PY + .1, RZ - .04), V(.07, .04, .004), C('#2fa3d9'));
    for (let k = 0; k < 6; k++) foam(b, RX + Math.cos(k) * .24, YW + .004, RZ + Math.sin(k) * .22, .08, k + 1.57);
    busy.push({ x: RX, z: RZ, r: .26 });
    for (let k = 0; k < 9; k++) person(b, RX - .3 + k * .07, orZ(RX - .3 + k * .07) - .08, k);
    // la gente trotando, en bici y paseando
    gente(b, r, 24, () => { const x = -2.2 + r() * 4.4, z = orZ(x) - .06 - r() * .2; return hits(busy, x, z, -.2) || !inF(x, z, .12) ? null : [x, z]; });
    for (let k = 0; k < 4; k++) { const x = -2 + k * 1.15, z = orZ(x) - .2; if (!inF(x, z, .1)) continue; person(b, x, z, k + 2, .02); b.shape('cyl12', V(x - .03, T + .015, z), V(.015, .003, .015), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); b.shape('cyl12', V(x + .03, T + .015, z), V(.015, .003, .015), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); }
    // los hoteles y las casas de colores detrás, y el cerro
    for (let k = 0; k < 5; k++) { const x = -1.9 + k * .95, z = orZ(x) - .9; if (!inF(x, z, .2)) continue; const h = .3 + (k % 2) * .25; b.shape('box', V(x, T, z), V(.4, h, .26), C(['#f6efe0', '#f2c8a0', '#fbfaf6', '#c8e0e8', '#f6dc98'][k])); for (let y = .06; y < h - .02; y += .065) b.shape('box', V(x, T + y, z + .136), V(.36, .014, .014), C('#8fc4d8')); b.shape('box', V(x, T + h, z), V(.42, .015, .28), C('#c8c0b0')); busy.push({ x, z, r: .24 }, { x: x - .14, z, r: .14 }, { x: x + .14, z, r: .14 }); }
    const hy = lomas(b, [[-.6, -2.0, 1.3, .55, .36, '#5f8a44'], [1.3, -1.85, .9, .5, .3, '#6a9548']]);
    grove(b, r, busy, { step: .27, keep: .7, m: .08, test: (x, z) => z < orZ(x) - .7 && !hits(busy, x, z, .05), plant: (x, z) => { const y = T + hy(x, z); if (r() < .55) casaTeja(b, r, x, z, Math.atan2(-x, -z + 2), { y }); else if (r() < .5) palm(b, x, y, z, 1.3, r); else tree(b, x, y, z, 1.8, r, '#5f8a44'); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    // el clavadista: se avienta de la plataforma al mar y vuelve a empezar
    const cb = new Builder(); person(cb, 0, 0, 0, -T); for (const s of [-1, 1]) cb.shape('box', V(s * .02, .04, 0), V(.006, .05, .006), C('#c9926a'), { rot: E(0, 0, s * 2.6) });
    const clav = mesh(cb); g.add(clav);
    const x0 = RX + .04, y0 = PY + .02, x1 = RX + .2;
    g.userData.update = t => { const f = (t * .22) % 1, k = f < .35 ? 0 : Math.min(1, (f - .35) / .4); clav.position.set(x0 + (x1 - x0) * k, y0 + (YW - y0) * k * k + Math.sin(k * Math.PI) * .1, RZ + k * .12); clav.rotation.z = -k * Math.PI; clav.visible = f < .85; };
    g.userData.update(0);
    return g;
  }

  // ===================== El Faro de Mazatlán =====================
  // El Cerro del Crestón manda: la roca alta y empinada en la punta, al borde del mar, con el faro blanco arriba,
  // de los más altos del mundo por la altura del cerro; la escalera en zigzag que sube con la gente y el mirador;
  // el rompeolas que lo une a tierra, la entrada del puerto con el barco camaronero y el crucero, los lobos marinos
  // en las rocas y los pelícanos; detrás, el muelle de los barcos de pesca deportiva.
  function faro7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12710);
    const CX = .5, CZ = .2, CR = 1.05; // el Crestón
    const dentro = (x, z) => Math.hypot(x - CX, (z - CZ) * 1.1) < CR ? 'grass' : z < -1.2 && x < .2 ? 'town' : 'sea';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 12710, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    pacifico(b, r, at);
    // el cerro en capas de roca con su matorral, empinado al mar
    const CO = ['#8a7e6c', '#7e7262', '#6f8a4a', '#7a8a50', '#857a68', '#7a7064', '#6f8a4a', '#7a9250'];
    const N = CO.length, DH = .16, RI = i => CR * (1 - i / N * .78);
    for (let i = 0; i < N; i++) b.shape('cyl12', V(CX + i * .02, YW - .03 + i * DH, CZ), V(RI(i), DH + .03, RI(i) * .9), C(CO[i]));
    const hy = (x, z) => { const d = Math.hypot(x - CX, (z - CZ) / .9); let k = 0; for (let i = 0; i < N; i++) if (RI(i) > d) k = i + 1; return YW - .03 + k * DH; };
    const TOP = YW - .03 + N * DH;
    for (let k = 0; k < 16; k++) { const a = r() * 6.283, d = CR * (.95 + r() * .1); roca(b, r, CX + Math.cos(a) * d, CZ + Math.sin(a) * d * .9, 1.2); foam(b, CX + Math.cos(a) * (d + .1), YW + .004, CZ + Math.sin(a) * (d + .1) * .9, .1, a + 1.57); }
    for (let k = 0; k < 22; k++) { const a = r() * 6.283, d = r() * CR * .8, x = CX + Math.cos(a) * d, z = CZ + Math.sin(a) * d * .9; if (Math.hypot(x - CX, z - CZ) < .2) continue; b.shape('ico1', V(x, hy(x, z) - .01, z), V(.05, .04, .05), C(['#5f7a40', '#6a8448', '#7a8a50'][k % 3])); }
    // el faro blanco arriba y el mirador
    const FX = CX + .1, FZ = CZ - .05;
    b.shape('box', V(FX, TOP, FZ), V(.2, .1, .16), C('#fbfaf6')); b.shape('cyl12', V(FX, TOP + .1, FZ), V(.045, .14, .045), C('#fbfaf6'));
    b.shape('cyl12', V(FX, TOP + .24, FZ), V(.065, .012, .065), C('#3a3a3a')); const gl = b.glow; b.glow = 1; b.shape('cyl12', V(FX, TOP + .252, FZ), V(.04, .05, .04), C('#fff1b8')); b.glow = gl; b.shape('cone8', V(FX, TOP + .302, FZ), V(.05, .045, .05), C('#c8352e'));
    b.shape('box', V(FX - .2, TOP - .005, FZ + .1), V(.2, .015, .14), C('#c8b89a')); for (let k = 0; k < 4; k++) person(b, FX - .27 + k * .05, FZ + .12, k, TOP - T);
    busy.push({ x: CX, z: CZ, r: CR });
    // la escalera en zigzag que sube con la gente
    const ZZ = []; for (let i = 0; i <= 16; i++) { const t = i / 16, a = -2.4 + t * 2.1 + Math.sin(t * 14) * .25, d = CR * (.96 - t * .82); ZZ.push([CX + Math.cos(a) * d, CZ + Math.sin(a) * d * .9]); }
    for (let i = 0; i < ZZ.length - 1; i++) { const [x0, z0] = ZZ[i], [x1, z1] = ZZ[i + 1]; b.shape('box', V((x0 + x1) / 2, hy(x0, z0) - .005, (z0 + z1) / 2), V(.07, .014, Math.hypot(x1 - x0, z1 - z0) + .02), C('#e0d4b8'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); if (i % 3 === 1) person(b, x0, z0, i, hy(x0, z0) - T); }
    // el rompeolas que lo une a tierra
    for (let k = 0; k < 14; k++) { const x = CX - .85 - k * .08, z = CZ - .55 - k * .07; if (!inF(x, z, .05)) break; b.shape('box', V(x, YW - .02, z), V(.14, T - YW + .03, .12), C('#a8a094'), { rot: E(0, .85, 0) }); if (k % 3 === 0) roca(b, r, x + .08, z - .06, .8); }
    busyLine(busy, CX - .85, CZ - .55, CX - 1.9, CZ - 1.5, .12);
    // la entrada del puerto: el camaronero, el crucero, los lobos marinos y los pelícanos
    { const x = -1.2, z = .5, a = 1.0; if (mar(x, z)) { b.shape('box', V(x, YW - .01, z), V(.14, .07, .42), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('box', V(x - Math.sin(a) * .06, YW + .06, z - Math.cos(a) * .06), V(.1, .09, .12), C('#2f6fb5'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.sin(a) * .08, YW + .06, z + Math.cos(a) * .08), V(.008, .26, .008), C('#d8d8d0')); for (const sd of [-1, 1]) bar(b, V(x + Math.sin(a) * .08, YW + .24, z + Math.cos(a) * .08), V(x + Math.sin(a) * .08 + Math.cos(a) * sd * .28, YW + .1, z + Math.cos(a) * .08 - Math.sin(a) * sd * .28), .005, '#d8d8d0'); } }
    { const x = -1.0, z = 1.7, a = 1.45; if (mar(x, z) && inF(x, z, .2)) { b.shape('box', V(x, YW - .01, z), V(.16, .1, .7), C('#fbfaf6'), { rot: E(0, a, 0) }); for (let k = 0; k < 3; k++) b.shape('box', V(x + Math.sin(a) * (-.08 + k * .04), YW + .09 + k * .06, z + Math.cos(a) * (-.08 + k * .04)), V(.13 - k * .02, .06, .44 - k * .1), C('#f4f2ec'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .03, z), V(.161, .012, .7), C('#2f5f9a'), { rot: E(0, a, 0) }); } }
    const lobo = (x, y, z, a) => { b.shape('oct1', V(x, y + .015, z), V(.02, .016, .045), C('#6a5a4a'), { rot: E(0, a, 0) }); b.shape('oct1', V(x + Math.sin(a) * .035, y + .035, z + Math.cos(a) * .035), V(.012, .014, .014), C('#6a5a4a')); };
    for (let k = 0; k < 7; k++) { const a = 2.2 + k * .25, x = CX + Math.cos(a) * (CR + .05), z = CZ + Math.sin(a) * (CR + .05) * .9; if (inF(x, z, .05)) lobo(x, YW + .03, z, a + 1.57); }
    for (let k = 0; k < 5; k++) pelicano(b, CX - .9 - k * .16, T + .01, CZ - .62 - k * .14, .85);
    for (let i = 0; i < 6; i++) volando(b, CX + (r() - .5) * 2, TOP + .2 + r() * .3, CZ + (r() - .5) * 1.5, r() * 6, '#fbfaf6');
    // el muelle de la pesca deportiva y el pueblo de atrás
    for (let k = 0; k < 4; k++) { const x = -1.9 + k * .16, z = -.55; b.shape('box', V(x, YW + .04, z), V(.12, .015, .5), C('#a88158')); lancha(b, x + .08, YW + .012, z + .1, 0, '#fbfaf6', 1); }
    orilla(b, r, busy, (x, z) => at(x, z) === 'town' && !hits(busy, x, z, .03), { at, keep: .7 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Monumento a la Continuidad de la Vida =====================
  // El monumento manda: en la plaza del malecón, sobre la base de la fuente, la pareja de bronce desnuda (el hombre
  // y la mujer) y encima, saltando en arco, los delfines de bronce que dan la vuelta sobre ellos; los chorros de
  // agua de la fuente; la gente tomándose la foto; enfrente, la playa con sombrillas y bañistas, el mar y las
  // lanchas; detrás, los hoteles y las palmas.
  function continuidad7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12720);
    const orZ = x => .5 + Math.sin(x * .8) * .1;
    const dentro = (x, z) => z > orZ(x) + .55 ? 'sea' : z > orZ(x) ? 'beach' : z < -1.5 ? 'grass' : 'town';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 12720, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', arena = (x, z) => at(x, z) === 'beach';
    pacifico(b, r, at);
    // el andador del malecón
    for (let x = -2.4; x < 2.4; x += .1) { const z = orZ(x) - .1; if (!inF(x, z, .05)) continue; b.shape('box', V(x, T - .001, z), V(.12, .012, .22), C('#e6dcc8')); b.shape('box', V(x, T, orZ(x)), V(.1, .045, .012), C('#fbf8ee')); }
    busyLine(busy, -2.4, orZ(0) - .1, 2.4, orZ(0) - .1, .14);
    // la plaza y la fuente con la pareja de bronce y los delfines saltando en arco
    const MX = .1, MZ = -.35;
    b.shape('cyl12', V(MX, T + .002, MZ), V(.75, .008, .6), C('#e8dcc4')); b.shape('cyl12', V(MX, T, MZ), V(.42, .06, .4), C('#d8ccb4')); b.shape('cyl12', V(MX, T + .002, MZ), V(.38, .062, .36), C('#6ac0d0'));
    b.shape('ico1', V(MX, T + .04, MZ), V(.14, .1, .13), C('#8a8478'));
    const BY = T + .12;
    for (const [dx, i] of [[-.04, 0], [.04, 1]]) { const x = MX + dx; b.shape('cyl6', V(x - .012, BY, MZ), V(.011, .07, .011), C(BRONCE)); b.shape('cyl6', V(x + .012, BY, MZ), V(.011, .07, .011), C(BRONCE)); b.shape('box', V(x, BY + .07, MZ), V(.045, .08, .028), C(BRONCE)); b.shape('oct1', V(x, BY + .175, MZ), V(.02, .022, .02), C(BRONCE)); bar(b, V(x + (i ? .02 : -.02), BY + .14, MZ), V(x + (i ? .06 : -.06), BY + .22, MZ + .01), .008, BRONCE); }
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 1.6 - .3, R = .22, x = MX + Math.cos(a) * R, z = MZ + Math.sin(a) * R * .4, y = BY + .25 + Math.sin(a + .3) * .14, h = a + Math.PI / 2;
      b.shape('oct1', V(x, y, z), V(.022, .022, .07), C('#5a5040'), { rot: E(-.5 * Math.cos(a), h, 0) }); b.shape('cone4', V(x + Math.sin(h) * .065, y + .01, z + Math.cos(h) * .065), V(.012, .03, .008), C('#5a5040'), { rot: E(Math.PI / 2 - .4, h, 0) }); b.shape('box', V(x, y + .025, z), V(.004, .03, .018), C('#5a5040'), { rot: E(0, h, 0) }); }
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; bar(b, V(MX + Math.cos(a) * .34, T + .06, MZ + Math.sin(a) * .32), V(MX + Math.cos(a) * .22, T + .2, MZ + Math.sin(a) * .2), .006, '#d8f0f4'); }
    busy.push({ x: MX, z: MZ, r: .48 });
    for (let k = 0; k < 9; k++) { const a = .3 + k * .32, x = MX + Math.cos(a) * .58, z = MZ + Math.sin(a) * .48; person(b, x, z, k); }
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + .4, x = MX + Math.cos(a) * .85, z = MZ + Math.sin(a) * .68; if (!inF(x, z, .1) || hits(busy, x, z, -.25)) continue; if (k % 2) palm(b, x, T, z, 1.6, r); else banca(b, x, z, -a + 1.57); busy.push({ x, z, r: .08 }); }
    gente(b, r, 16, () => { const x = -2.1 + r() * 4.2, z = orZ(x) - .05 - r() * .16; return hits(busy, x, z, -.1) || !inF(x, z, .15) ? null : [x, z]; });
    // la playa con sombrillas y bañistas, y las lanchas
    for (const [x, z] of puntos(.2, r)) { if (!arena(x, z) || hits(busy, x, z)) continue; if (r() < .22) sombrilla(b, x, z, Math.floor(r() * 6)); else if (r() < .18) person(b, x, z, Math.floor(r() * 6), YB - T); }
    for (const [x, z, a, col] of [[-1.3, 1.65, .9, '#e8433a'], [1.2, 1.7, 1.3, '#2fa3d9']]) if (mar(x, z) && inF(x, z, .14)) lancha(b, x, YW + .012, z, a, col, 2);
    for (let i = 0; i < 8; i++) { const x = -2 + r() * 4, z = orZ(x) + .62 + r() * .4; if (mar(x, z) && inF(x, z, .1)) nadador(b, x, z, false); }
    // los hoteles y las palmas de atrás
    for (let k = 0; k < 4; k++) { const x = -1.6 + k * 1.05, z = -1.25 - (k % 2) * .2; if (!inF(x, z, .2) || hits(busy, x, z, -.1)) continue; const h = .35 + (k % 2) * .2; b.shape('box', V(x, T, z), V(.42, h, .26), C(['#f6efe0', '#f2c8a0', '#c8e0e8', '#f6dc98'][k])); for (let y = .06; y < h - .02; y += .065) b.shape('box', V(x, T + y, z + .136), V(.38, .014, .014), C('#8fc4d8')); b.shape('box', V(x, T + h, z), V(.44, .015, .28), C('#c8c0b0')); busy.push({ x, z, r: .25 }, { x: x - .15, z, r: .14 }, { x: x + .15, z, r: .14 }); }
    orilla(b, r, busy, (x, z) => (at(x, z) === 'town' || at(x, z) === 'grass') && z < orZ(x) - .3 && !hits(busy, x, z, .03), { at: () => 'grass', keep: .6 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Catedral de Mazatlán =====================
  // La basílica manda: la fachada con sus dos torres amarillas de agujas neogóticas y pináculos, el portón y el
  // rosetón, la nave con su cúpula; enfrente, la plaza de la República con su kiosko de hierro, los laureles de la
  // India, las bancas y los boleros; la gente, el carrito de raspados, las pulmonías esperando en la esquina.
  function catedral7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12730);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 12730, W.piso);
    const busy = [];
    // la plaza con su kiosko, los laureles y las bancas
    b.shape('box', V(0, T + .001, .45), V(2.0, .008, 1.4), C('#e8dcc4'));
    kiosko(b, 0, .5, 1.0, '#3a6a7a'); busy.push({ x: 0, z: .5, r: .3 });
    for (const [x, z] of [[-.7, .1], [.7, .1], [-.75, .85], [.75, .85], [-.3, 1.05], [.3, 1.05]]) { parkTree(b, x, z, 1.15, r); busy.push({ x, z, r: .14 }); }
    for (const [x, z, a] of [[-.45, .45, 1.57], [.45, .45, -1.57], [0, .05, 0], [0, .95, 3.14]]) banca(b, x, z, a);
    // la basílica: la nave, la cúpula, la fachada con portón y rosetón, y las dos torres amarillas
    const CX = 0, CZ = -1.2, FZ = CZ + .36;
    b.shape('box', V(CX, T, CZ - .12), V(.5, .34, .8), C(CANT)); b.gable(CX, T + .34, CZ - .12, .52, .8, .12, C('#c8c0b0'), 0);
    b.shape('cyl12', V(CX, T + .38, CZ - .3), V(.15, .1, .15), C(AMAR)); b.shape('ico1', V(CX, T + .48, CZ - .3), V(.15, .16, .15), C('#e8b830')); b.shape('box', V(CX, T + .62, CZ - .3), V(.006, .06, .006), C('#3a3a3a'));
    b.shape('box', V(CX, T, FZ), V(.36, .44, .07), C(CANT)); b.shape('cone4', V(CX, T + .44, FZ), V(.2, .12, .04), C(AMAR), { rot: E(0, .785, 0) });
    b.shape('box', V(CX, T, FZ + .037), V(.11, .2, .004), C('#5a3a2a')); b.shape('cone4', V(CX, T + .2, FZ + .037), V(.055, .06, .004), C('#5a3a2a'), { rot: E(0, .785, 0) });
    b.shape('cyl12', V(CX, T + .33, FZ + .038), V(.06, .004, .06), C(AMAR), { rot: E(Math.PI / 2, 0, 0) }); b.shape('cyl12', V(CX, T + .33, FZ + .04), V(.04, .004, .04), C('#4a6aa0'), { rot: E(Math.PI / 2, 0, 0) });
    for (const sd of [-1, 1]) torreAmarilla(b, CX + sd * .25, FZ - .02);
    busy.push({ x: CX, z: CZ, r: .6 });
    // la gente, los boleros, el carrito de raspados y las pulmonías esperando
    gente(b, r, 30, () => { const x = (r() - .5) * 1.9, z = -.55 + r() * 1.7; return hits(busy, x, z, -.02) ? null : [x, z]; });
    globero(b, r, .35, -.2);
    { const x = -.55, z = -.35; b.shape('box', V(x, T + .03, z), V(.1, .06, .07), C('#fbfaf6')); for (let k = 0; k < 4; k++) b.shape('cyl12', V(x - .03 + k * .02, T + .07, z), V(.008, .03, .008), C(['#e8433a', '#f2c230', '#5aa860', '#2fa3d9'][k])); person(b, x - .08, z, 3); busy.push({ x, z, r: .1 }); }
    for (const [x, z] of [[-.95, .45], [.95, .5]]) { b.shape('box', V(x, T, z), V(.06, .06, .05), C('#5a3a2a')); person(b, x, z + .05, 3); person(b, x, z - .04, 1); busy.push({ x, z, r: .08 }); }
    for (let k = 0; k < 3; k++) pulmonia(b, 1.25, 1.2 - k * .22, 0, COLOR[k], 1);
    busy.push({ x: 1.25, z: 1.0, r: .25 });
    // las casonas de colores en las orillas
    grove(b, r, busy, { step: .32, keep: .75, m: .1, test: (x, z) => !hits(busy, x, z, .05) && (Math.abs(x) > 1.05 || z > 1.3 || z < -1.5), plant: (x, z) => { if (r() < .7 && mancha(x, z) > .3) casona(b, r, x, z, Math.atan2(-x, -z + .4), { w: .26, h: .26 }); else tree(b, x, T, z, 1.9, r, '#5f8a44'); busy.push({ x, z, r: .15 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Teatro Ángela Peralta =====================
  // El teatro manda: la fachada neoclásica de tres pisos con sus columnas, los balcones de hierro corridos y el
  // frontón, en la esquina del barrio viejo; enfrente, la Plaza Machado con sus árboles, su kiosko chiquito y las
  // mesas de los cafés bajo los foquitos; alrededor, las casonas de colores de dos pisos con balcones; la gente
  // cenando, el trío tocando, la calle empedrada.
  function teatro7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12740);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 12740, W.piso);
    const busy = [];
    // la calle empedrada en ele
    strip(b, -2.3, -.55, 2.3, -.55, .28, '#b8ad98', T + .002); strip(b, .95, -.55, .95, 2.3, .26, '#b8ad98', T + .002);
    busyLine(busy, -2.3, -.55, 2.3, -.55, .14); busyLine(busy, .95, -.55, .95, 2.3, .13);
    // el teatro: tres pisos, columnas, balcones corridos y frontón
    const TX = -.35, TZ = -1.15, TW = .95, TH = .62, FZ = TZ + .22;
    b.shape('box', V(TX, T, TZ), V(TW, TH, .44), C('#f2e6cc')); b.shape('box', V(TX, T + TH, TZ), V(TW + .03, .03, .47), C(CANT));
    for (let p = 0; p < 3; p++) { const y = T + p * .2; b.shape('box', V(TX, y + .19, FZ + .005), V(TW + .01, .015, .02), C(CANT2)); for (let k = 0; k < 7; k++) { const x = TX - TW / 2 + .07 + k * (TW - .14) / 6; b.shape('cyl6', V(x, y, FZ + .02), V(.016, .19, .016), C('#fbf6ea')); if (k < 6) { const wx = x + (TW - .14) / 12; b.shape('box', V(wx, y + .04, FZ + .003), V(.06, .12, .004), C(p === 0 ? '#5a3a2a' : '#4a5a6a')); b.shape('cyl12', V(wx, y + .16, FZ + .003), V(.03, .004, .03), C(p === 0 ? '#5a3a2a' : '#4a5a6a'), { rot: E(Math.PI / 2, 0, 0) }); } } if (p > 0) { b.shape('box', V(TX, y + .005, FZ + .05), V(TW - .04, .01, .06), C(CANT2)); b.shape('box', V(TX, y + .015, FZ + .08), V(TW - .04, .045, .004), C('#2a2e36')); } }
    b.shape('cone4', V(TX, T + TH + .03, FZ - .05), V(.38, .14, .06), C('#f2e6cc'), { rot: E(0, .785, 0) }); b.shape('box', V(TX, T + TH + .06, FZ - .02), V(.32, .04, .006), C(CANT2));
    for (let k = 0; k < 5; k++) b.shape('box', V(TX - .2 + k * .1, T + TH + .035, FZ + .01), V(.04, .02, .004), C('#c8a040'));
    busy.push({ x: TX, z: TZ, r: .52 }, { x: TX - .35, z: TZ, r: .3 }, { x: TX + .35, z: TZ, r: .3 });
    // la Plaza Machado: árboles, kiosko chiquito y las mesas de los cafés bajo los foquitos
    const PX = -.35, PZ = .65;
    b.shape('box', V(PX, T + .002, PZ), V(1.6, .008, 1.1), C('#e8dcc4'));
    kiosko(b, PX, PZ, .65, '#a8443a'); busy.push({ x: PX, z: PZ, r: .2 });
    for (const [dx, dz] of [[-.6, -.35], [.55, -.35], [-.6, .38], [.55, .38], [-.2, .45], [.2, -.4]]) { parkTree(b, PX + dx, PZ + dz, 1.0, r); busy.push({ x: PX + dx, z: PZ + dz, r: .12 }); }
    for (let k = 0; k < 6; k++) { const x = PX - .6 + k * .24, z = PZ - .05 + (k % 2 ? .25 : -.22); if (hits(busy, x, z, -.03)) continue; b.shape('cyl12', V(x, T, z), V(.035, .05, .035), C('#fbfaf6')); b.shape('box', V(x, T, z), V(.008, .14, .008), C('#d8d0c0')); b.shape('cone8', V(x, T + .14, z), V(.07, .03, .07), C(COLOR[k % 6])); for (const sd of [-1, 1]) person(b, x + sd * .055, z, k + (sd > 0 ? 2 : 0)); busy.push({ x, z, r: .08 }); }
    const gl = b.glow; b.glow = 1;
    for (const [x0, z0, x1, z1] of [[PX - .75, PZ - .5, PX + .7, PZ + .5], [PX - .75, PZ + .5, PX + .7, PZ - .5]]) for (let k = 0; k <= 14; k++) { const t = k / 14; b.shape('oct1', V(x0 + (x1 - x0) * t, T + .3 - Math.sin(t * Math.PI) * .06, z0 + (z1 - z0) * t), V(.008, .008, .008), C('#fff1b8')); }
    b.glow = gl;
    // el trío tocando y la gente paseando
    for (let k = 0; k < 3; k++) { person(b, PX + .25 + k * .06, PZ + .15, k + 1); b.shape('box', V(PX + .26 + k * .06, T + .03, PZ + .17), V(.02, .03, .012), C('#a8805a')); }
    gente(b, r, 20, () => { const x = -2 + r() * 3.8, z = -.65 + r() * .2; return inF(x, z, .15) && !hits(busy, x, z, -.12) ? [x, z] : null; });
    gente(b, r, 8, () => { const x = PX + (r() - .5) * 1.4, z = PZ + (r() - .5) * .9; return hits(busy, x, z, -.02) ? null : [x, z]; });
    // las casonas de colores con balcones alrededor
    for (const [x, z, a] of [[.6, -1.15, 0], [1.25, -1.1, 0], [-1.45, -1.05, 0], [1.4, .1, -1.57], [1.4, .75, -1.57], [1.35, 1.4, -1.57], [.5, 1.5, 3.14], [-.25, 1.6, 3.14], [-1.15, 1.45, 3.14], [-1.55, .55, 1.57]]) { if (!inF(x, z, .18)) continue; casona(b, r, x, z, a, { w: .4, h: .32 }); busy.push({ x, z, r: .22 }); }
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at: () => 'town', keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== El Fuerte =====================
  // El fuerte manda: en la loma sobre el río, el fuerte de piedra con sus murallas, su torreón y los cañones mirando
  // al agua; abajo, el río Fuerte ancho con sus sabinos y los kayaks; del otro lado, el pueblo de casonas con
  // portales, la plaza con el kiosko y la parroquia; por la orilla pasa El Chepe, el tren de la sierra, con su
  // locomotora y sus vagones.
  function elfuerte7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12750);
    const rio = x => -1.2 - x * .55 + Math.sin(x * 1.6) * .12; // el río va del noroeste al norte
    const dentro = (x, z) => z < rio(x) ? 'water' : x > .2 && z < .9 ? 'town' : 'grass';
    const W = cunas(FLOWER7, lado(FLOWER7, FUERTE, dentro)), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => FUERTE(k)), 12750, W.piso);
    const busy = [], agua = (x, z) => z < rio(x) - .05;
    estero(b, r, at);
    for (let x = -2.4; x < 2.4; x += .12) { const z = rio(x); if (inF(x, z, .02)) b.shape('box', V(x, YW - .01, z + .03), V(.13, T - YW + .01, .06), C('#b8a888')); }
    // la loma con el fuerte de piedra: murallas, torreón, garitas y cañones al río
    const FX = -.9, FZ = -.05;
    const hy = lomas(b, [[FX, FZ, .85, .7, .4, '#7a9248'], [FX - .2, FZ + .5, .6, .4, .2, '#6f8a44']]);
    const fy = T + hy(FX, FZ) - .05;
    b.shape('box', V(FX, fy - .02, FZ), V(.7, .1, .55), C(PIEDRA[0]));
    for (const [u, v, w, d] of [[0, -.27, .7, .05], [0, .27, .7, .05], [-.34, 0, .05, .55], [.34, 0, .05, .55]]) b.shape('box', V(FX + u, fy + .06, FZ + v), V(w, .12, d), C(PIEDRA[1]));
    for (let k = 0; k < 12; k++) { const t = k / 11, x = FX - .33 + t * .66; for (const v of [-.27, .27]) b.shape('box', V(x, fy + .18, FZ + v), V(.03, .03, .055), C(PIEDRA[2])); }
    for (const [u, v] of [[-.34, -.27], [.34, -.27], [-.34, .27], [.34, .27]]) { b.shape('cyl12', V(FX + u, fy + .06, FZ + v), V(.06, .18, .06), C(PIEDRA[3])); b.shape('cone8', V(FX + u, fy + .24, FZ + v), V(.07, .07, .07), C(PIEDRA[1])); }
    b.shape('box', V(FX + .1, fy + .08, FZ), V(.24, .3, .2), C(PIEDRA[2])); for (let k = 0; k < 4; k++) b.shape('box', V(FX + .02 + k * .055, fy + .38, FZ), V(.03, .04, .2), C(PIEDRA[1]));
    b.shape('box', V(FX + .1, fy + .38, FZ), V(.006, .2, .006), C('#d8d8d0')); b.shape('box', V(FX + .16, fy + .53, FZ), V(.1, .06, .004), C('#2a8a4a')); b.shape('box', V(FX + .16, fy + .53, FZ + .001), V(.034, .06, .004), C('#fbfaf6'));
    for (let k = 0; k < 4; k++) canon(b, FX - .25 + k * .17, fy + .12, FZ - .32, Math.PI + .3);
    for (let k = 0; k < 5; k++) person(b, FX - .2 + k * .1, FZ + .05 + (k % 2) * .1, k, fy - T + .08);
    busy.push({ x: FX, z: FZ, r: .55 });
    // el río ancho con sus sabinos y los kayaks
    for (let x = -2.3; x < 2.3; x += .32) { const z = rio(x) + .12; if (!inF(x, z, .1) || hits(busy, x, z)) continue; tree(b, x, T, z, 2.1, r, ['#4f7a3a', '#5a8442'][Math.floor(r() * 2)]); busy.push({ x, z, r: .12 }); }
    for (const [x, a] of [[-.3, .6], [.4, .5], [1.2, .55]]) { const z = rio(x) - .4; if (agua(x, z) && inF(x, z, .1)) { b.shape('box', V(x, YW + .004, z), V(.035, .02, .17), C(COLOR[Math.floor(r() * 6)]), { rot: E(0, a + 1.57, 0) }); person(b, x, z, 2, YW - T); } }
    for (let i = 0; i < 4; i++) { const x = -1.8 + r() * 3.4, z = rio(x) - .25 - r() * .3; if (agua(x, z) && inF(x, z, .05)) garza(b, x, YW, z, r() * 6); }
    // el pueblo: la plaza con su kiosko, la parroquia y las casonas con portales
    const PX = 1.0, PZ = .1;
    b.shape('box', V(PX, T + .002, PZ), V(.8, .008, .7), C('#e8dcc4')); kiosko(b, PX, PZ, .6, '#3a6a5a'); for (const [dx, dz] of [[-.28, -.25], [.28, -.25], [-.28, .25], [.28, .25]]) parkTree(b, PX + dx, PZ + dz, .85, r);
    busy.push({ x: PX, z: PZ, r: .42 });
    iglesia(b, 1.15, -.75, { w: .26, l: .42, h: .22, col: '#f2e6cc', trim: '#d8c4a0', front: '#ece0c8', dome: '#d8a060', roof: '#d8ccb4', towers: 1, th: .52, tw: .1, r });
    busy.push({ x: 1.15, z: -.75, r: .32 });
    for (const [x, z, a] of [[1.65, .1, -1.57], [.35, .05, 1.57], [1.0, .75, 3.14]]) { if (!inF(x, z, .15)) continue; casona(b, r, x, z, a, { w: .4, h: .26, col: ['#f2e6cc', '#f6dc98', '#e8c8a8'][Math.floor(r() * 3)] }); const s = Math.sin(a), c = Math.cos(a); arcos(b, x + s * .15 - c * .18, z + c * .15 + s * .18, x + s * .15 + c * .18, z + c * .15 - s * .18, 4, .12, CANT, true); busy.push({ x, z, r: .24 }); }
    gente(b, r, 14, () => { const x = PX + (r() - .5) * .8, z = PZ + (r() - .5) * .7; return hits(busy, x, z, -.3) ? null : [x, z]; });
    // El Chepe pasando por la orilla: la locomotora y sus vagones sobre la vía
    const VZ = 1.3, A = -.25;
    for (let x = -2.3; x < 2.3; x += .1) { const z = VZ + x * Math.sin(A) * -1; if (!inF(x, z, .02)) continue; b.shape('box', V(x, T + .002, z), V(.11, .008, .1), C('#8a7a66')); for (const sd of [-1, 1]) b.shape('box', V(x, T + .008, z + sd * .025), V(.11, .006, .006), C('#5a5a5a')); }
    const vag = (x, col, loco = false) => { const z = VZ - x * Math.sin(A); b.shape('box', V(x, T + .02, z), V(.3, .1, .08), C(col), { rot: E(0, A, 0) }); b.shape('box', V(x, T + .12, z), V(.31, .012, .09), C('#5a5a5a'), { rot: E(0, A, 0) }); for (let k = 0; k < 4; k++) b.shape('box', V(x - .1 + k * .065, T + .07, z + .041), V(.04, .03, .004), C('#c8dce4'), { rot: E(0, A, 0) }); if (loco) { b.shape('box', V(x + .1, T + .12, z), V(.04, .05, .04), C('#3a3a3a')); } };
    vag(-1.0, '#c8302a', true); vag(-.66, '#e8c030'); vag(-.32, '#e8c030'); vag(.02, '#e8c030');
    busyLine(busy, -2.3, VZ, 2.3, VZ, .12);
    orilla(b, r, busy, (x, z) => !agua(x, z) && z > rio(x) + .2 && !hits(busy, x, z, .03), { at, keep: .55, y: (x, z) => T + hy(x, z) - .02 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Copala =====================
  // El pueblo minero manda: las calles empedradas que suben por la ladera de la sierra, las casas blancas de teja
  // roja con sus bugambilias, y arriba la iglesia de San José de piedra con su torre; la plazuela con su árbol, el
  // burro cargado, la boca de la vieja mina y su castillete; alrededor, el bosque de pino y encino de la sierra.
  function copala7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12760);
    const W = cunas(FLOWER7, lado(FLOWER7, BOSQUE, (x, z) => Math.hypot(x * .9, z + .1) < 1.45 ? 'town' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => BOSQUE(k)), 12760, W.piso);
    const busy = [];
    // la ladera que sube hacia atrás
    const hy = lomas(b, [[-.2, -1.2, 1.9, 1.3, .48, '#6f8a48'], [1.4, -.6, .8, .7, .25, '#6a8644']]);
    // la iglesia de San José arriba, de piedra, con su torre
    const IX = -.25, IZ = -1.05, iy = T + hy(IX, IZ) - .04;
    b.shape('box', V(IX, iy - .05, IZ + .15), V(.6, .06, .5), C(PIEDRA[1]));
    iglesia(b, IX, IZ, { y: iy, w: .28, l: .5, h: .26, col: '#c8b494', trim: '#a8987a', front: '#d0bc9c', dome: '#c8b494', roof: '#a8987a', towers: 1, th: .62, tw: .12, r });
    for (let k = 0; k < 5; k++) b.shape('box', V(IX, T + hy(IX, IZ + .4 + k * .07) - .03, IZ + .4 + k * .07), V(.3, .03, .07), C(PIEDRA[k % 4]));
    busy.push({ x: IX, z: IZ, r: .4 }, { x: IX, z: IZ + .45, r: .18 });
    // las calles empedradas que suben
    const CA = [[[-1.6, 1.3], [-.3, .5], [IX, IZ + .75]], [[1.5, 1.0], [.4, .4], [IX, IZ + .75]], [[1.7, -.6], [.6, -.65]]];
    for (const P of CA) for (let i = 0; i < P.length - 1; i++) { const [x0, z0] = P[i], [x1, z1] = P[i + 1], L = Math.hypot(x1 - x0, z1 - z0); for (let t = 0; t < L; t += .09) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; b.shape('box', V(x, T + hy(x, z) - .005, z), V(.13, .012, .1), C(PIEDRA[Math.floor(r() * 4)]), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); } busyLine(busy, x0, z0, x1, z1, .1); }
    // la plazuela con su árbol, la gente y el burro cargado
    const PX = 0, PZ = .45; b.shape('cyl12', V(PX, T + hy(PX, PZ) - .01, PZ), V(.3, .02, .26), C('#d8ccb4')); tree(b, PX, T + hy(PX, PZ), PZ, 2.3, r, '#4f7a3a'); for (const a of [0, 2.1, 4.2]) banca(b, PX + Math.cos(a) * .2, PZ + Math.sin(a) * .17, -a + 1.57);
    busy.push({ x: PX, z: PZ, r: .3 });
    { const x = .55, z = .7, y = T + hy(x, z); b.shape('box', V(x, y + .04, z), V(.03, .035, .08), C('#7a6a5a')); for (const [u, v] of [[-.012, -.03], [.012, -.03], [-.012, .03], [.012, .03]]) b.shape('box', V(x + u, y, z + v), V(.007, .04, .007), C('#5a4a3a')); b.shape('box', V(x, y + .07, z + .05), V(.016, .03, .025), C('#7a6a5a'), { rot: E(.4, 0, 0) }); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .025, y + .05, z), V(.02, .04, .05), C('#c8a070')); person(b, x, z - .1, 3, y - T); }
    gente(b, r, 12, () => { const x = -1 + r() * 2, z = -.2 + r() * 1.3; return hits(busy, x, z, -.06) ? null : [x, z, hy(x, z) - .01]; });
    // la boca de la vieja mina con su castillete
    { const x = 1.35, z = -.55, y = T + hy(x, z) - .02; mineMouth(b, x, y, z, 2.2, -.6); headframe(b, x - .25, y, z + .1, 1.8, 0); for (let k = 0; k < 3; k++) b.shape('box', V(x - .2 + k * .08, y, z + .3), V(.06, .04, .1), C('#7a6a5a')); busy.push({ x: x - .1, z, r: .3 }); }
    // las casas blancas de teja con bugambilias en la ladera
    grove(b, r, busy, { step: .27, keep: .85, m: .08, test: (x, z) => at(x, z) === 'town' && !hits(busy, x, z, .04), plant: (x, z) => { const y = T + hy(x, z); if (r() < .78) { casaTeja(b, r, x, z, Math.atan2(-x, -z) + Math.PI, { y, col: r() < .75 ? '#f8f5ee' : '#f2e2c4' }); if (r() < .45) b.shape('ico1', V(x + .09, y + .1, z + .05), V(.05, .05, .04), C(['#d8408a', '#e85a9a', '#c83a7a'][Math.floor(r() * 3)])); } else tree(b, x, y, z, 1.9, r, '#5f8a44'); busy.push({ x, z, r: .13 }); } });
    // el bosque de pino y encino de la sierra
    orilla(b, r, busy, (x, z) => at(x, z) === 'forest' && !hits(busy, x, z, .03), { at, keep: .8, step: .24, y: (x, z) => T + hy(x, z) - .02 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cosalá =====================
  // La plaza manda: el kiosko de hierro en medio del jardín con sus árboles, rodeado por las casonas encaladas de
  // portales y techos de teja; la parroquia de Santa Úrsula blanca con su torre y su reloj; el museo de minería en
  // la casona grande; la gente en las bancas, los niños, los raspados; los cerros de la sierra detrás.
  function cosala7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12770);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 12770, W.piso);
    const busy = [];
    const hy = lomas(b, [[-.8, -2.0, 1.2, .55, .42, '#6f8a48'], [1.1, -2.0, 1.0, .5, .36, '#6a8644']]);
    // la plaza: el jardín con el kiosko y los árboles
    const PX = 0, PZ = .3;
    b.shape('box', V(PX, T + .002, PZ), V(1.3, .008, 1.1), C('#e8dcc4'));
    for (const [dx, dz] of [[-.38, -.3], [.38, -.3], [-.38, .3], [.38, .3]]) { b.shape('box', V(PX + dx, T + .005, PZ + dz), V(.42, .02, .36), C('#7ea65a')); parkTree(b, PX + dx, PZ + dz, 1.05, r); busy.push({ x: PX + dx, z: PZ + dz, r: .2 }); }
    kiosko(b, PX, PZ, .85, '#5a7a8a'); busy.push({ x: PX, z: PZ, r: .26 });
    for (const [x, z, a] of [[-.62, 0, 1.57], [.62, 0, -1.57], [0, -.5, 0], [0, .52, 3.14]]) { banca(b, PX + x, PZ + z, a); person(b, PX + x, PZ + z, Math.floor(r() * 6)); }
    // la parroquia de Santa Úrsula, blanca, con su torre y reloj
    iglesia(b, -.05, -1.0, { w: .32, l: .5, h: .28, col: '#f8f5ee', trim: '#e0d4bc', front: '#f4efe4', dome: '#e8d8b0', roof: '#d8ccb4', towers: 1, th: .7, tw: .13, r });
    b.shape('cyl12', V(-.05 + .17, T + .48, -1.0 + .25 + .066), V(.03, .004, .03), C('#f6f2e6'), { rot: E(Math.PI / 2, 0, 0) });
    busy.push({ x: -.05, z: -1.0, r: .4 });
    // las casonas encaladas de portales alrededor de la plaza; la grande es el museo de minería
    for (const [x, z, a, w] of [[-1.15, .25, 1.57, .7], [1.15, .25, -1.57, .7], [0, 1.25, 3.14, .85], [-.95, -.85, .4, .45], [.95, -.85, -.4, .45]]) {
      if (!inF(x, z, .2)) continue; const s = Math.sin(a), c = Math.cos(a);
      b.shape('box', V(x - s * .05, T - .02, z - c * .05), V(w, .24, .22), C(r() < .7 ? '#f8f5ee' : '#f2e2c4'), { rot: E(0, a, 0) }); b.gable(x - s * .05, T + .22, z - c * .05, w + .04, .26, .08, C(TEJA), a);
      arcos(b, x + s * .07 - c * w * .45, z + c * .07 + s * w * .45, x + s * .07 + c * w * .45, z + c * .07 - s * w * .45, Math.round(w / .12), .15, '#ece6da', true);
      busy.push({ x, z, r: .18 }, { x: x - c * w * .3, z: z + s * w * .3, r: .18 }, { x: x + c * w * .3, z: z - s * w * .3, r: .18 });
    }
    { const x = 0, z = 1.25; b.shape('box', V(x, T + .2, z + .14), V(.3, .05, .004), C('#5a3a2a')); for (let k = 0; k < 2; k++) b.shape('box', V(x - .3 + k * .6, T, z + .16), V(.06, .04, .06), C('#5a5a5a')); }
    // los raspados y la gente
    { const x = .55, z = .85; b.shape('box', V(x, T + .03, z), V(.1, .06, .07), C('#fbfaf6')); for (let k = 0; k < 4; k++) b.shape('cyl12', V(x - .03 + k * .02, T + .07, z), V(.008, .03, .008), C(['#e8433a', '#f2c230', '#5aa860', '#2fa3d9'][k])); person(b, x - .08, z, 3); busy.push({ x, z, r: .1 }); }
    gente(b, r, 22, () => { const x = PX + (r() - .5) * 1.4, z = PZ + (r() - .5) * 1.2; return hits(busy, x, z, -.03) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at: (x, z) => z < -1.4 ? 'forest' : 'town', keep: .5, y: (x, z) => T + hy(x, z) - .02 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Mocorito =====================
  // La parroquia-fortaleza manda: el templo de la Purísima Concepción de piedra rojiza, macizo, con sus almenas
  // arriba como castillo, los contrafuertes gruesos y la torre cuadrada; enfrente, la plaza de la cuna de la banda
  // con el kiosko y la banda tocando, la gente bailando; las casonas viejas con portales y los murales.
  function mocorito7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12780);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 12780, W.piso);
    const busy = [];
    // la parroquia-fortaleza: nave maciza, contrafuertes, almenas, la torre y la portada
    const PX = -.1, PZ = -1.05, NL = .9, NW = .5, NH = .38;
    b.shape('box', V(PX, T, PZ), V(NW, NH, NL), C(ROJIZA[0]));
    for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) b.shape('box', V(PX + sd * (NW / 2 + .03), T, PZ - .35 + k * .23), V(.07, NH * .85, .08), C(ROJIZA[(k + 1) % 4]), { rot: E(0, 0, sd * -.08) });
    for (let k = 0; k < 9; k++) for (const sd of [-1, 1]) b.shape('box', V(PX + sd * (NW / 2 - .02), T + NH, PZ - NL / 2 + .05 + k * .1), V(.04, .05, .05), C(ROJIZA[2]));
    for (let k = 0; k < 5; k++) b.shape('box', V(PX - NW / 2 + .05 + k * .1, T + NH, PZ - NL / 2 + .02), V(.05, .05, .04), C(ROJIZA[2]));
    const FZ = PZ + NL / 2;
    b.shape('box', V(PX, T, FZ), V(NW + .04, NH + .08, .06), C(ROJIZA[3])); for (let k = 0; k < 5; k++) b.shape('box', V(PX - NW / 2 + .03 + k * .135, T + NH + .08, FZ), V(.06, .06, .06), C(ROJIZA[2]));
    b.shape('box', V(PX, T, FZ + .032), V(.12, .2, .004), C('#4a3020')); b.shape('cyl12', V(PX, T + .2, FZ + .032), V(.06, .004, .06), C('#4a3020'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(PX, T + .3, FZ + .032), V(.05, .06, .004), C(OSCURO));
    const TX = PX + NW / 2 + .02, TZ = FZ - .08;
    b.shape('box', V(TX, T, TZ), V(.18, .62, .18), C(ROJIZA[1])); b.shape('box', V(TX, T + .62, TZ), V(.15, .16, .15), C(ROJIZA[0])); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(TX + u * .076, T + .66, TZ + v * .076), V(v ? .06 : .004, .09, u ? .06 : .004), C(OSCURO));
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(TX + u * .065, T + .78, TZ + v * .065), V(.035, .05, .035), C(ROJIZA[2]));
    b.shape('cone4', V(TX, T + .78, TZ), V(.08, .12, .08), C(ROJIZA[3]), { rot: E(0, .785, 0) }); b.shape('box', V(TX, T + .9, TZ), V(.006, .06, .006), C('#3a3a3a')); b.shape('box', V(TX, T + .94, TZ), V(.03, .006, .006), C('#3a3a3a'));
    busy.push({ x: PX, z: PZ, r: .58 }, { x: TX, z: TZ, r: .14 });
    // la plaza con el kiosko, la banda tocando y la gente bailando
    const KX = -.05, KZ = .55;
    b.shape('box', V(KX, T + .002, KZ), V(1.6, .008, 1.1), C('#e8dcc4'));
    kiosko(b, KX, KZ, 1.0, '#c8a040');
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, x = KX + Math.cos(a) * .17, z = KZ + Math.sin(a) * .17; musico(b, x, z, i, .07); }
    busy.push({ x: KX, z: KZ, r: .34 });
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + .3, x = KX + Math.cos(a) * .5, z = KZ + Math.sin(a) * .42; person(b, x - .02, z, k * 2); person(b, x + .02, z, k * 2 + 1); }
    for (const [dx, dz] of [[-.7, -.35], [.7, -.35], [-.7, .4], [.7, .4]]) { parkTree(b, KX + dx, KZ + dz, 1.0, r); busy.push({ x: KX + dx, z: KZ + dz, r: .13 }); }
    gente(b, r, 16, () => { const x = KX + (r() - .5) * 1.5, z = KZ + (r() - .5) * 1.0; return hits(busy, x, z, -.03) ? null : [x, z]; });
    // las casonas viejas con portales y los murales
    for (const [x, z, a] of [[-1.4, .35, 1.57], [1.35, .4, -1.57], [-.1, 1.45, 3.14]]) { if (!inF(x, z, .2)) continue; const s = Math.sin(a), c = Math.cos(a), w = .7; b.shape('box', V(x - s * .05, T - .02, z - c * .05), V(w, .25, .22), C(['#f2e6cc', '#e8c8a0', '#f6dc98'][Math.floor(r() * 3)]), { rot: E(0, a, 0) }); b.gable(x - s * .05, T + .23, z - c * .05, w + .04, .26, .08, C(TEJA), a); arcos(b, x + s * .07 - c * w * .45, z + c * .07 + s * w * .45, x + s * .07 + c * w * .45, z + c * .07 - s * w * .45, 6, .15, CANT, true); busy.push({ x, z, r: .2 }, { x: x - c * .25, z: z + s * .25, r: .18 }, { x: x + c * .25, z: z - s * .25, r: .18 }); }
    { const x = 1.2, z = -.75; b.shape('box', V(x, T, z), V(.5, .24, .05), C('#f2ede2'), { rot: E(0, -.5, 0) }); for (let k = 0; k < 5; k++) b.shape('box', V(x - Math.cos(.5) * (-.18 + k * .09), T + .05 + (k % 2) * .04, z - Math.sin(.5) * (-.18 + k * .09) + .03), V(.08, .11, .004), C(COLOR[k]), { rot: E(0, -.5, 0) }); busy.push({ x, z, r: .26 }); }
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at: () => 'town', keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Isla de la Piedra =====================
  // La playa larga manda: la orilla de arena que corre de lado a lado con las palapas de los restaurantes en fila,
  // las mesas y las hamacas bajo el palmar de cocoteros; los caballos con sus jinetes trotando por la orilla del
  // agua, la banana jalada por la lancha; el embarcadero donde llegan las pangas desde Mazatlán; las olas suaves.
  function isla7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12790);
    const orZ = x => .45 + Math.sin(x * .6) * .12;
    const dentro = (x, z) => z > orZ(x) + .05 ? 'sea' : 'beach';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : dentro(x, z) === 'sea' && k !== 3 && k !== 5 ? 'sea' : 'beach', (x, z) => z < -1.3 ? 'grass' : dentro(x, z))), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 12790, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', arena = (x, z) => at(x, z) === 'beach';
    pacifico(b, r, at);
    for (let k = 0; k < 2; k++) for (let x = -2.3; x < 2.3; x += .2) { const z = orZ(x) + .12 + k * .4; if (mar(x, z) && inF(x, z, .05)) foam(b, x, YW + .005, z, .14, Math.PI / 2); }
    // la fila de palapas de los restaurantes con sus mesas y hamacas
    for (let k = 0; k < 6; k++) { const x = -2.0 + k * .8, z = orZ(x) - .55; if (!inF(x, z, .15)) continue; for (const [dx, dz] of [[-.18, -.12], [.18, -.12], [-.18, .12], [.18, .12]]) b.shape('cyl6', V(x + dx, YB, z + dz), V(.01, .17, .01), C('#7a5a3a')); b.shape('cone6', V(x, YB + .17, z), V(.34, .12, .25), C('#c8a458')); for (const dx of [-.09, .09]) { b.shape('cyl12', V(x + dx, YB, z + .02), V(.03, .05, .03), C(COLOR[(k + 3) % 7])); person(b, x + dx + .03, z + .04, k + (dx > 0 ? 1 : 0), YB - T); } busy.push({ x, z, r: .26 }); }
    for (let k = 0; k < 4; k++) { const x = -1.6 + k * 1.1, z = orZ(x) - .95; if (!inF(x, z, .1)) continue; bar(b, V(x - .1, YB + .08, z), V(x + .1, YB + .08, z), .004, '#7a5a3a'); b.shape('box', V(x, YB + .055, z), V(.16, .01, .05), C(COLOR[k]), { rot: E(.2, 0, 0) }); }
    // los caballos con sus jinetes por la orilla del agua
    const caballo = (x, z, a, col) => { const s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x, YB + .05, z), V(.035, .035, .1), C(col), { rot: E(0, a, 0) }); for (const [u, v] of [[-.012, -.035], [.012, -.035], [-.012, .035], [.012, .035]]) b.shape('box', V(x + c * u + s * v, YB, z - s * u + c * v), V(.008, .05, .008), C(col)); b.shape('box', V(x + s * .06, YB + .09, z + c * .06), V(.02, .05, .025), C(col), { rot: E(.5, a, 0) }); person(b, x, z, Math.floor(r() * 6), YB - T + .065); };
    for (const [x, a] of [[-1.3, 1.57], [-1.05, 1.57], [.4, -1.57], [1.4, 1.57]]) { const z = orZ(x) - .08; if (inF(x, z, .1)) caballo(x, z, a, ['#8a5a3a', '#5a3a2a', '#c8a070', '#3a3030'][Math.floor(r() * 4)]); }
    // el embarcadero con las pangas desde Mazatlán y la banana
    const EX = 1.75, EZ = orZ(1.75); for (let k = 0; k < 6; k++) b.shape('box', V(EX - .05, YW + .04, EZ - .05 + k * .1), V(.12, .015, .1), C('#a88158'));
    for (const [x, z, a, col] of [[EX + .2, EZ + .4, 0, '#2fa3d9'], [EX - .3, EZ + .45, .2, '#fbfaf6'], [.3, 1.6, 1.3, '#e8433a']]) if (mar(x, z) && inF(x, z, .14)) lancha(b, x, YW + .012, z, a, col, 3);
    { const x = -.6, z = 1.45, a = 1.4; if (mar(x, z)) { lancha(b, x, YW + .012, z, a, '#e8433a', 1); for (let k = 1; k <= 3; k++) { const bx = x - Math.sin(a) * (.14 + k * .08), bz = z - Math.cos(a) * (.14 + k * .08); b.shape('cyl12', V(bx, YW + .01, bz), V(.02, .07, .02), C('#f2c230'), { rot: E(Math.PI / 2, a, 0) }); person(b, bx, bz, k, YW - T + .02); } } }
    busy.push({ x: EX, z: EZ, r: .2 });
    for (const [x, z] of puntos(.2, r)) { if (!arena(x, z) || hits(busy, x, z) || z < orZ(x) - .45) continue; if (r() < .1) sombrilla(b, x, z, Math.floor(r() * 6)); else if (r() < .12) person(b, x, z, Math.floor(r() * 6), YB - T); }
    for (let i = 0; i < 8; i++) { const x = -2 + r() * 4, z = orZ(x) + .2 + r() * .4; if (mar(x, z) && inF(x, z, .1)) nadador(b, x, z, false); }
    // el palmar de cocoteros detrás
    grove(b, r, busy, { step: .25, keep: .8, m: .08, test: (x, z) => z < orZ(x) - .35 && !hits(busy, x, z, .03), plant: (x, z) => { palm(b, x, at(x, z) === 'beach' ? YB : T, z, 1.4 + r() * .4, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Las tres islas de Mazatlán =====================
  // Las islas mandan: Pájaros, Venados y Lobos, tres islas de roca con su copete verde frente a la costa; Venados
  // con su playita de arena y los kayaks llegando; Pájaros cubierta de aves (pelícanos, bobos, fragatas); Lobos con
  // los lobos marinos en sus rocas; las lanchas del paseo, los que hacen snorkel y el mar azul.
  function tresislas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12800);
    const ISL = [[-1.1, -.9, .75, .5, .45], [.7, -.1, .85, .55, .55], [-.45, 1.25, .55, .4, .35]]; // [x, z, rx, rz, alto]: Pájaros, Venados, Lobos
    const en = (x, z) => ISL.findIndex(([ix, iz, rx, rz]) => Math.hypot((x - ix) / rx, (z - iz) / rz) < 1);
    const W = cunas(FLOWER7, (x, z) => ISL.some(([ix, iz, rx, rz]) => Math.hypot((x - ix) / (rx + .25), (z - iz) / (rz + .25)) < 1) ? 'beach' : 'sea'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, PLAYA, W.piso), 12800, W.piso);
    const busy = [], mar = (x, z) => en(x, z) < 0;
    for (const [x, z] of puntos(.3, r)) { if (!mar(x, z)) continue; const d = Math.min(...ISL.map(([ix, iz, rx, rz]) => Math.hypot((x - ix) / rx, (z - iz) / rz))); if (r() < .55) b.shape('cyl6', V(x, YW + .003, z), V(.2 + r() * .08, .003, .16 + r() * .06), C(['#6ac0c8', '#4aa8c0', '#3a8ab0', '#2f78a4'][d < 1.4 ? 0 : d < 2 ? 1 : 2 + (r() < .4 ? 1 : 0)])); }
    // las tres islas: bloques de roca que suben, con su copete verde y su orilla de rocas y espuma
    const alto = (i, x, z) => { const [ix, iz, rx, rz, h] = ISL[i], e = Math.hypot((x - ix) / rx, (z - iz) / rz); return .04 + h * Math.sqrt(Math.max(0, 1 - e * e)); };
    for (const [x, z] of puntos(.16, r)) { const i = en(x, z); if (i < 0) continue; if (i === 1 && z > -.1 + .25 && x < .9) continue; const [ix, iz, rx, rz] = ISL[i], e = Math.hypot((x - ix) / rx, (z - iz) / rz), top = T + alto(i, x, z);
      b.shape('box', V(x, YW - .02, z), V(.17, top - YW + .02, .17), C(VOLC[Math.floor(r() * 4)]), { rot: E(0, r() * .3, 0) });
      b.shape('box', V(x, top, z), V(.165, .012, .165), C(e > .8 ? '#8a7e6c' : ['#6f9044', '#7a9a4a', '#86a454'][Math.floor(r() * 3)]));
      if (e > .82 && r() < .5) { roca(b, r, x + (x - ix) * .15, z + (z - iz) * .15); foam(b, x + (x - ix) * .22, YW + .004, z + (z - iz) * .22, .1, Math.atan2(x - ix, z - iz) + 1.57); } }
    // Venados: la playita de arena con los kayaks llegando y los bañistas
    for (const [x, z] of puntos(.12, r)) if (en(x, z) === 1 && z > .15 && x < .9) b.shape('cyl6', V(x, YB - .01, z), V(.1, .02, .08), C('#ecd9a8'));
    for (let k = 0; k < 5; k++) { const x = .35 + k * .1, z = .35 + (k % 2) * .04; b.shape('box', V(x, YB + .004, z), V(.035, .02, .17), C(COLOR[k % 6]), { rot: E(0, .2, 0) }); }
    for (let k = 0; k < 4; k++) person(b, .3 + k * .12, .25, k, YB - T);
    for (const [x, z, a] of [[.2, .95, .4], [.5, 1.15, .2], [1.0, 1.0, -.3]]) { b.shape('box', V(x, YW + .004, z), V(.035, .02, .17), C(COLOR[Math.floor(r() * 6)]), { rot: E(0, a, 0) }); person(b, x, z, 2, YW - T); }
    // Pájaros: cubierta de aves
    for (let k = 0; k < 24; k++) { const [ix, iz, rx, rz] = ISL[0], a = r() * 6.283, d = r() * .8, x = ix + Math.cos(a) * rx * d, z = iz + Math.sin(a) * rz * d, y = T + alto(0, x, z) + .01; if (k % 3) b.shape('oct1', V(x, y + .012, z), V(.012, .012, .018), C(k % 2 ? '#fbfaf6' : '#8a8478'), { rot: E(0, a, 0) }); else pelicano(b, x, y - .01, z, a); }
    for (let i = 0; i < 14; i++) volando(b, -1.1 + (r() - .5) * 1.6, T + .7 + r() * .4, -.9 + (r() - .5) * 1.2, r() * 6, i % 3 ? '#26262c' : '#fbfaf6');
    // Lobos: los lobos marinos en sus rocas
    const lobo = (x, y, z, a) => { b.shape('oct1', V(x, y + .015, z), V(.02, .016, .045), C('#6a5a4a'), { rot: E(0, a, 0) }); b.shape('oct1', V(x + Math.sin(a) * .035, y + .035, z + Math.cos(a) * .035), V(.012, .014, .014), C('#6a5a4a')); };
    for (let k = 0; k < 10; k++) { const [ix, iz, rx, rz] = ISL[2], a = k / 10 * 6.283, x = ix + Math.cos(a) * rx * 1.02, z = iz + Math.sin(a) * rz * 1.02; if (inF(x, z, .05)) lobo(x, YW + .03, z, a + 1.57); }
    // las lanchas del paseo y los que hacen snorkel
    for (const [x, z, a, col] of [[1.7, 1.2, .8, '#fbfaf6'], [-1.8, .5, 2.3, '#2fa3d9'], [1.6, -1.2, 2.8, '#e8433a']]) if (mar(x, z) && inF(x, z, .15)) paseo(b, x, z, a, col, 3);
    for (let i = 0; i < 6; i++) { const x = 1.4 + r() * .4, z = .4 + r() * .4; if (mar(x, z)) nadador(b, x, z); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Las Labradas =====================
  // Las piedras labradas mandan: las rocas volcánicas negras y redondas de la playa, regadas por la orilla donde
  // rompen las olas, con cientos de petroglifos (espirales, soles, figuras de gente y de animales) grabados en tono
  // claro; los visitantes con el guía recorriendo el andador de madera, el museíto de palapa; la playa y el mar.
  function labradas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12810);
    const orZ = x => .2 + Math.sin(x * .9) * .15;
    const dentro = (x, z) => z > orZ(x) + .6 ? 'sea' : z > orZ(x) - .5 ? 'beach' : z < -1.5 ? 'grass' : 'grass';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 12810, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', arena = (x, z) => at(x, z) === 'beach';
    pacifico(b, r, at);
    for (let x = -2.3; x < 2.3; x += .15) { const z = orZ(x) + .62; if (mar(x, z) && inF(x, z, .05)) foam(b, x, YW + .005, z, .1, Math.PI / 2); }
    // las rocas negras con sus petroglifos grabados en claro
    const GLIFO = '#d8ccb0';
    const glifo = (x, y, z, k) => {
      const t = k % 4;
      if (t === 0) for (let i = 0; i < 6; i++) { const a = i * 1.1, d = .008 + i * .006; b.shape('box', V(x + Math.cos(a) * d, y, z + Math.sin(a) * d), V(.014, .004, .006), C(GLIFO), { rot: E(0, -a, 0) }); }
      else if (t === 1) { b.shape('cyl12', V(x, y, z), V(.02, .004, .02), C(GLIFO)); b.shape('cyl12', V(x, y + .001, z), V(.013, .004, .013), C('#2e2a28')); for (let i = 0; i < 6; i++) { const a = i * 1.047; b.shape('box', V(x + Math.cos(a) * .032, y, z + Math.sin(a) * .032), V(.012, .004, .004), C(GLIFO), { rot: E(0, -a, 0) }); } }
      else if (t === 2) { b.shape('box', V(x, y, z), V(.006, .004, .04), C(GLIFO)); b.shape('box', V(x, y, z - .005), V(.03, .004, .006), C(GLIFO)); b.shape('cyl12', V(x, y, z - .026), V(.008, .004, .008), C(GLIFO)); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .008, y, z + .025), V(.004, .004, .016), C(GLIFO), { rot: E(0, sd * .4, 0) }); }
      else { b.shape('box', V(x, y, z), V(.04, .004, .012), C(GLIFO)); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .014, y, z + .012), V(.004, .004, .014), C(GLIFO)); b.shape('box', V(x + .024, y, z - .004), V(.012, .004, .006), C(GLIFO)); }
    };
    let n = 0;
    for (const [x, z] of puntos(.22, r)) {
      if (!inF(x, z, .1) || at(x, z) === 'grass' || z > orZ(x) + 1.0 || hits(busy, x, z) || r() < .3) continue;
      const s = .8 + r() * .8, h = .05 * s + .02, y0 = mar(x, z) ? YW - .02 : YB - .02;
      b.shape('ico1', V(x, y0, z), V(.1 * s, h + .02, .085 * s), C(['#2e2a28', '#3a3532', '#26231f'][Math.floor(r() * 3)]), { rot: E(0, r() * 3, 0) });
      if (r() < .75) glifo(x, y0 + h + .02, z, n++);
      if (mar(x, z)) foam(b, x + .08, YW + .004, z + .05, .08, r() * 6);
      busy.push({ x, z, r: .1 * s + .03 });
    }
    // el andador de madera con los visitantes y el guía
    const AN = []; for (let i = 0; i <= 18; i++) { const x = -2.2 + i * .25; AN.push([x, orZ(x) - .62 + Math.sin(i) * .05]); }
    for (let i = 0; i < AN.length - 1; i++) { const [x0, z0] = AN[i], [x1, z1] = AN[i + 1]; if (!inF(x0, z0, .05)) continue; b.shape('box', V((x0 + x1) / 2, T + .02, (z0 + z1) / 2), V(Math.hypot(x1 - x0, z1 - z0) + .01, .012, .12), C('#a88158'), { rot: E(0, -Math.atan2(z1 - z0, x1 - x0), 0) }); if (i % 2) for (const sd of [-1, 1]) b.shape('cyl6', V(x0, T - .02, z0 + sd * .05), V(.008, .05, .008), C('#7a5a3c')); }
    for (let k = 0; k < 9; k++) { const [x, z] = AN[3 + k]; if (inF(x, z, .1)) person(b, x, z, k, .03); }
    for (const [x, z] of [[-.4, .2], [.6, .35], [1.1, .1]]) if (arena(x, z)) person(b, x, z, Math.floor(r() * 6), YB - T + .02);
    // el museíto de palapa y el matorral de la orilla
    const MX = -1.3, MZ = -.95; for (const [dx, dz] of [[-.18, -.13], [.18, -.13], [-.18, .13], [.18, .13]]) b.shape('cyl6', V(MX + dx, T, MZ + dz), V(.01, .16, .01), C('#7a5a3a')); b.shape('cone6', V(MX, T + .16, MZ), V(.34, .12, .26), C('#c8a458'));
    for (let k = 0; k < 3; k++) { b.shape('box', V(MX - .1 + k * .1, T, MZ - .05), V(.06, .08, .06), C('#2e2a28')); glifo(MX - .1 + k * .1, T + .082, MZ - .05, k + 1); }
    busy.push({ x: MX, z: MZ, r: .26 });
    orilla(b, r, busy, (x, z) => at(x, z) === 'grass' && z < orZ(x) - .75 && !hits(busy, x, z, .03), { at: () => 'grass', keep: .6 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Catedral de Culiacán =====================
  // La catedral manda: la fachada de cantera clara con su portada de columnas y la torre alta al centro, de tres
  // cuerpos con su reloj y su remate, y la cúpula detrás; enfrente, la Plaza Obregón con las palmeras altas, las
  // fuentes, el kiosko y las bancas; la gente, los boleros y el carrito de elotes; los edificios del centro alrededor.
  function culiacan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12820);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 12820, W.piso);
    const busy = [];
    // la plaza con palmeras altas, fuentes, kiosko y bancas
    b.shape('box', V(0, T + .001, .45), V(2.0, .008, 1.5), C('#e8dcc4'));
    kiosko(b, 0, .65, .85, '#5a7a6a'); busy.push({ x: 0, z: .65, r: .26 });
    for (const x of [-.55, .55]) { fuente(b, x, .3, .6, '#e8dcc4', '#cdb894'); busy.push({ x, z: .3, r: .15 }); }
    for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { const x = sd * .9, z = -.2 + k * .42; palm(b, x, T, z, 2.1, r, false); busy.push({ x, z, r: .07 }); if (k % 2) banca(b, x - sd * .12, z, 1.57); }
    // la catedral: nave, cúpula, portada de columnas y la torre alta al centro
    const CX = 0, CZ = -1.25, FZ = CZ + .38;
    b.shape('box', V(CX, T, CZ - .1), V(.6, .34, .82), C(CANT)); b.shape('box', V(CX, T + .34, CZ - .1), V(.62, .02, .84), C(CANT2));
    b.shape('cyl12', V(CX, T + .36, CZ - .3), V(.16, .12, .16), C(CANT)); b.shape('ico1', V(CX, T + .48, CZ - .3), V(.16, .17, .16), C('#d8c098')); b.shape('box', V(CX, T + .64, CZ - .3), V(.006, .06, .006), C('#3a3a3a'));
    b.shape('box', V(CX, T, FZ), V(.7, .4, .07), C(CANT));
    for (const sd of [-1, 1]) for (const dx of [.1, .22]) b.shape('cyl6', V(CX + sd * dx, T, FZ + .045), V(.017, .3, .017), C(CANT2));
    b.shape('box', V(CX, T, FZ + .037), V(.1, .18, .004), C('#5a3a2a')); b.shape('cyl12', V(CX, T + .18, FZ + .037), V(.05, .004, .05), C('#5a3a2a'), { rot: E(Math.PI / 2, 0, 0) });
    let y = T + .4, w = .24; b.shape('box', V(CX, y, FZ - .05), V(w, .26, w), C(CANT));
    b.shape('cyl12', V(CX, y + .17, FZ - .05 + w / 2 + .003), V(.045, .004, .045), C('#f6f2e6'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(CX, y + .17, FZ - .05 + w / 2 + .006), V(.004, .03, .002), C('#2a2a2a'));
    y += .26;
    for (let k = 0; k < 3; k++) { w *= .82; b.shape('box', V(CX, y, FZ - .05), V(w + .03, .018, w + .03), C(CANT2)); b.shape('box', V(CX, y + .018, FZ - .05), V(w, .17, w), C(CANT)); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(CX + u * (w / 2 + .002), y + .05, FZ - .05 + v * (w / 2 + .002)), V(v ? w * .4 : .004, .1, u ? w * .4 : .004), C(OSCURO)); y += .19; }
    b.shape('ico1', V(CX, y, FZ - .05), V(w * .5, w * .6, w * .5), C('#d8c098')); b.shape('box', V(CX, y + w * .55, FZ - .05), V(.006, .07, .006), C('#3a3a3a')); b.shape('box', V(CX, y + w * .55 + .05, FZ - .05), V(.03, .006, .006), C('#3a3a3a'));
    busy.push({ x: CX, z: CZ, r: .62 });
    // la gente, los boleros y el carrito de elotes
    gente(b, r, 30, () => { const x = (r() - .5) * 1.9, z = -.6 + r() * 1.7; return hits(busy, x, z, -.02) ? null : [x, z]; });
    { const x = .4, z = -.35; b.shape('box', V(x, T + .03, z), V(.1, .06, .07), C('#f2c230')); b.shape('cyl12', V(x, T + .07, z), V(.03, .03, .03), C('#c8c8c0')); humo(b, r, x, T + .1, z, 2); person(b, x - .08, z, 3); busy.push({ x, z, r: .1 }); }
    for (const [x, z] of [[-.4, -.3], [.45, 1.15]]) { b.shape('box', V(x, T, z), V(.06, .06, .05), C('#5a3a2a')); person(b, x, z + .05, 3); person(b, x, z - .04, 1); busy.push({ x, z, r: .08 }); }
    // los edificios del centro alrededor
    for (const [x, z, a] of [[-1.25, -1.0, 0], [1.25, -1.0, 0], [-1.5, .2, 1.57], [1.5, .2, -1.57], [-1.35, 1.3, 3.14], [1.3, 1.35, 3.14], [0, 1.6, 3.14]]) { if (!inF(x, z, .2) || hits(busy, x, z, -.15)) continue; casona(b, r, x, z, a, { w: .42, h: .3, col: ['#f2e6cc', '#e8d4b4', '#f6dc98', '#c8d8c8', '#e8c8a8'][Math.floor(r() * 5)] }); busy.push({ x, z, r: .24 }); }
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at: () => 'town', keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Bahía de Topolobampo =====================
  // La bahía manda: el agua tranquila entre cerros pelones, con las rocas donde se asolean los lobos marinos y los
  // delfines saltando en arco; la lancha del paseo con su gente; el ferry grande de Baja que sale del puerto con sus
  // coches; en la orilla, el muelle, los barcos camaroneros y las casitas del puerto en la ladera; el faro.
  function topolobampo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12830);
    const orZ = x => -.55 + x * .12 + Math.sin(x * 1.3) * .12;
    const dentro = (x, z) => z > orZ(x) + .12 ? 'sea' : z > orZ(x) - .1 ? 'beach' : 'grass';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 12830, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    pacifico(b, r, at);
    // los cerros pelones de atrás con las casitas del puerto
    const hy = lomas(b, [[-1.0, -1.6, 1.2, .7, .5, '#a89868'], [.9, -1.55, 1.0, .6, .42, '#b0a070'], [2.0, -.4, .5, .6, .3, '#a89868']]);
    for (let k = 0; k < 10; k++) { const x = -1.6 + r() * 3.2, z = -1.35 + r() * .5; if (!inF(x, z, .1) || at(x, z) !== 'grass') continue; casaTeja(b, r, x, z, Math.atan2(-x, 2), { y: T + hy(x, z) - .02, w: .16, d: .13, h: .1 }); busy.push({ x, z, r: .1 }); }
    // la roca de los lobos marinos y los delfines saltando
    const LX = .2, LZ = .85;
    for (let k = 0; k < 6; k++) b.shape('ico1', V(LX + (k - 2.5) * .12, YW - .02, LZ + Math.sin(k) * .08), V(.12, .09 + (k % 2) * .04, .1), C(VOLC[k % 4]));
    const lobo = (x, y, z, a) => { b.shape('oct1', V(x, y + .015, z), V(.02, .016, .045), C('#6a5a4a'), { rot: E(0, a, 0) }); b.shape('oct1', V(x + Math.sin(a) * .035, y + .035, z + Math.cos(a) * .035), V(.012, .014, .014), C('#6a5a4a')); };
    for (let k = 0; k < 9; k++) lobo(LX - .3 + k * .075, YW + .06 + (k % 3) * .02, LZ + Math.sin(k * 1.7) * .06, r() * 6);
    for (let k = 0; k < 8; k++) foam(b, LX + Math.cos(k) * .4, YW + .004, LZ + Math.sin(k) * .18, .09, k + 1.57);
    busy.push({ x: LX, z: LZ, r: .4 });
    const delfin = (x, z, a, h) => { const s = Math.sin(a), c = Math.cos(a); for (let k = 0; k < 4; k++) { const t = k / 3, u = (t - .5) * .18, y = YW + Math.sin(t * Math.PI) * h; b.shape('oct1', V(x + s * u, y, z + c * u), V(.018, .016, .03), C('#6a7a88'), { rot: E(-(t - .5) * 2, a, 0) }); } b.shape('cone4', V(x, YW + h + .02, z), V(.012, .025, .006), C('#6a7a88'), { rot: E(0, a, 0) }); foam(b, x - s * .12, YW + .004, z - c * .12, .07, a); };
    for (const [x, z, a] of [[-.7, .7, 1.2], [-.4, .95, 1.3], [1.2, .5, -1.0], [1.4, .25, -1.1]]) if (mar(x, z) && inF(x, z, .1)) delfin(x, z, a, .12);
    // la lancha del paseo y el ferry de Baja saliendo con sus coches
    if (mar(-.2, .4)) paseo(b, -.2, .4, 1.4, '#fbfaf6', 4);
    { const x = -1.1, z = 1.65, a = 1.35; if (mar(x, z) && inF(x, z, .2)) { b.shape('box', V(x, YW - .01, z), V(.22, .14, .85), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .02, z), V(.222, .03, .85), C('#2a6ab8'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.sin(a) * .15, YW + .13, z + Math.cos(a) * .15), V(.18, .12, .3), C('#f2efe6'), { rot: E(0, a, 0) }); for (let k = 0; k < 4; k++) b.shape('box', V(x + Math.sin(a) * (.15 + (k - 1.5) * .06), YW + .18, z + Math.cos(a) * (.15 + (k - 1.5) * .06) + .091), V(.04, .03, .004), C('#3a4a5a'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.sin(a) * .25, YW + .25, z + Math.cos(a) * .25), V(.05, .1, .05), C('#c8302a')); foam(b, x - Math.sin(a) * .5, YW + .004, z - Math.cos(a) * .5, .2, a + 1.57); } }
    // el muelle con los camaroneros y el faro
    const MX = 1.2; for (let k = 0; k < 7; k++) { const z = orZ(MX) + k * .1; b.shape('box', V(MX, T - .01, z), V(.14, .02, .1), C('#a88158')); if (k % 2) b.shape('cyl6', V(MX + .06, YW - .03, z), V(.01, T - YW + .03, .01), C('#6e5238')); }
    busyLine(busy, MX, orZ(MX), MX, orZ(MX) + .7, .1);
    for (const sd of [-1, 1]) { const x = MX + sd * .22, z = orZ(MX) + .45, a = 0; if (!mar(x, z)) continue; b.shape('box', V(x, YW - .01, z), V(.13, .06, .38), C(sd > 0 ? '#fbfaf6' : '#e8f0f0'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .05, z - .08), V(.1, .08, .12), C('#2f6fb5'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .05, z + .08), V(.007, .24, .007), C('#d8d8d0')); bar(b, V(x, YW + .26, z + .08), V(x + sd * .25, YW + .1, z + .08), .004, '#d8d8d0'); }
    { const x = 1.95, z = .2; for (let k = 0; k < 4; k++) roca(b, r, x + (k - 1.5) * .08, z + .05); if (inF(x, z, .08)) { b.shape('cyl12', V(x, YW, z), V(.045, .34, .045), C('#fbfaf6')); b.shape('cyl12', V(x, YW + .2, z), V(.047, .05, .047), C('#c8302a')); b.shape('cyl12', V(x, YW + .34, z), V(.03, .04, .03), C('#f6e8a0')); } }
    for (let k = 0; k < 4; k++) pelicano(b, -1.6 + k * .2, T + .01, orZ(-1.6 + k * .2) + .02, 1.57);
    orilla(b, r, busy, (x, z) => at(x, z) === 'grass' && !hits(busy, x, z, .03), { at: (x, z) => 'grass', keep: .4, y: (x, z) => T + hy(x, z) - .02 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Templo del Rosario =====================
  // El templo manda: la iglesia barroca de Nuestra Señora del Rosario, de cantera rosada, con su portada labrada y
  // su torre; el muro de un costado abierto deja ver adentro el retablo dorado enorme que llena el fondo, con sus
  // columnas y sus santos. Enfrente, el atrio y la plaza del pueblo minero; las casas de teja, la vieja mina con su
  // castillete y la gente que viene a verlo.
  function rosario7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12840);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 12840, W.piso);
    const busy = [], ROSA = '#d8a890', ROSA2 = '#c89478', ORO = '#e8b830', ORO2 = '#c8962a';
    // el templo: muros de cantera rosada (el costado derecho abierto, sin techo encima del retablo)
    const TX = -.15, TZ = -.75, TL = 1.0, TW = .55, TH = .42;
    b.shape('box', V(TX, T, TZ), V(TW, .02, TL), C('#c8b898'));
    b.shape('box', V(TX - TW / 2, T, TZ), V(.05, TH, TL), C(ROSA));
    b.shape('box', V(TX + TW / 2, T, TZ - TL * .3), V(.05, TH, TL * .4), C(ROSA)); b.shape('box', V(TX + TW / 2, T, TZ + TL * .38), V(.05, TH * .35, TL * .24), C(ROSA2));
    b.shape('box', V(TX, T + TH, TZ - TL * .15), V(TW + .04, .03, TL * .7), C(ROSA2)); b.gable(TX, T + TH + .03, TZ - TL * .25, TW + .06, TL * .5, .12, C('#a8887a'), 0);
    // el retablo dorado que llena el fondo: calles, columnas salomónicas y santos
    const RZ = TZ - TL / 2 + .05;
    b.shape('box', V(TX, T + .02, RZ), V(TW - .06, TH - .04, .05), C(ORO2));
    for (let p = 0; p < 3; p++) for (let k = 0; k < 5; k++) { const x = TX - .2 + k * .1, y = T + .04 + p * .12; b.shape('cyl6', V(x, y, RZ + .03), V(.012, .11, .012), C(ORO)); if (k < 4) { b.shape('box', V(x + .05, y + .02, RZ + .028), V(.05, .07, .01), C('#8a4a3a')); person(b, x + .05, RZ + .04, p + k, y - T + .01); } }
    b.shape('cone4', V(TX, T + TH - .04, RZ + .01), V(.18, .08, .03), C(ORO), { rot: E(0, .785, 0) });
    const gl = b.glow; b.glow = 1; for (const sd of [-1, 1]) b.shape('oct1', V(TX + sd * .2, T + .05, RZ + .1), V(.01, .016, .01), C('#fff1b8')); b.glow = gl;
    for (let k = 0; k < 3; k++) { b.shape('box', V(TX, T + .02, TZ - .1 + k * .14), V(.3, .03, .04), C('#7a5a3a')); person(b, TX - .08 + k * .06, TZ - .1 + k * .14 + .03, k); }
    // la portada labrada y la torre
    const FZ = TZ + TL / 2;
    b.shape('box', V(TX, T, FZ), V(TW + .06, TH + .1, .07), C(ROSA));
    for (const sd of [-1, 1]) for (const yy of [0, .2]) b.shape('cyl6', V(TX + sd * .1, T + yy, FZ + .045), V(.017, .18, .017), C(ROSA2));
    b.shape('box', V(TX, T, FZ + .037), V(.1, .17, .004), C('#4a3020')); b.shape('cyl12', V(TX, T + .17, FZ + .037), V(.05, .004, .05), C('#4a3020'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(TX, T + .28, FZ + .037), V(.06, .08, .004), C('#6a5a4a')); b.shape('cone4', V(TX, T + TH + .1, FZ), V(.2, .1, .04), C(ROSA2), { rot: E(0, .785, 0) });
    const OX = TX - TW / 2 - .02, OZ = FZ - .05;
    b.shape('box', V(OX, T, OZ), V(.18, .62, .18), C(ROSA)); for (let k = 0; k < 2; k++) { const yy = T + .62 + k * .17, ww = .16 - k * .03; b.shape('box', V(OX, yy, OZ), V(ww, .15, ww), C(ROSA)); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(OX + u * (ww / 2 + .002), yy + .03, OZ + v * (ww / 2 + .002)), V(v ? ww * .4 : .004, .09, u ? ww * .4 : .004), C(OSCURO)); b.shape('box', V(OX, yy + .15, OZ), V(ww + .02, .02, ww + .02), C(ROSA2)); }
    b.shape('ico1', V(OX, T + .98, OZ), V(.06, .07, .06), C('#e8c070')); b.shape('box', V(OX, T + 1.04, OZ), V(.006, .06, .006), C('#3a3a3a'));
    busy.push({ x: TX, z: TZ, r: .62 }, { x: OX, z: OZ, r: .14 });
    // el atrio, la plaza y la gente que viene a verlo
    b.shape('box', V(TX, T + .002, FZ + .55), V(1.4, .008, .9), C('#e8dcc4'));
    for (let k = 0; k < 9; k++) b.shape('box', V(TX - .6 + k * .15, T, FZ + .14), V(.05, .06, .05), C(ROSA2));
    for (const [dx, dz] of [[-.55, .45], [.5, .45], [-.55, .85], [.5, .85]]) { parkTree(b, TX + dx, FZ + dz, .95, r); busy.push({ x: TX + dx, z: FZ + dz, r: .13 }); }
    gente(b, r, 24, () => { const x = TX + (r() - .5) * 1.3, z = FZ + .2 + r() * .85; return hits(busy, x, z, -.02) ? null : [x, z]; });
    for (let k = 0; k < 5; k++) person(b, TX + TW / 2 + .15 + (k % 2) * .06, TZ + .1 - k * .08, k);
    // la vieja mina con su castillete
    { const x = 1.35, z = -1.1; mineMouth(b, x, T, z, 2.2, -.4); headframe(b, x - .3, T, z + .1, 2.0, 0); for (let k = 0; k < 4; k++) b.shape('box', V(x - .1 + k * .07, T, z + .35), V(.05, .03 + (k % 2) * .02, .08), C('#7a6a5a')); busy.push({ x: x - .15, z, r: .32 }); }
    // las casas de teja del pueblo
    grove(b, r, busy, { step: .28, keep: .8, m: .08, test: (x, z) => !hits(busy, x, z, .05), plant: (x, z) => { if (r() < .72 && mancha(x, z) > .3) casaTeja(b, r, x, z, Math.atan2(TX - x, FZ + .5 - z), { col: r() < .6 ? '#f2e6cc' : null }); else tree(b, x, T, z, 1.9, r, '#5f8a44'); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Tomate en invernadero (rincón de 3) =====================
  // Las naves de malla mandan: los túneles de malla blanca en fila, uno abierto por el frente para ver adentro las
  // hileras de matas de tomate amarradas a sus hilos con los tomates rojos; los jornaleros cosechando con sus
  // cubetas, las cajas de tomate apiladas, el camión cargando; alrededor, el campo de Culiacán.
  function tomate3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12900);
    const W = cunas(T3, lado(T3, CAMPO, () => 'field')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(CAMPO)), 12900, W.piso);
    const busy = [];
    // las naves de malla blanca: arcos semitransparentes en fila (la del frente sin malla al frente)
    const nave = (x, z, L, abierta) => {
      for (let k = 0; k < 7; k++) { const a = k / 6 * Math.PI, u = Math.cos(a) * .17, h = Math.sin(a) * .2; b.shape('box', V(x + u, T + h, z), V(.07, .012, L), C('#f4f6f4'), { rot: E(0, 0, a - Math.PI / 2) }); }
      for (let k = 0; k < 4; k++) b.shape('cyl12', V(x, T, z - L / 2 + k * L / 3), V(.17, .004, .17), C('#c8ccc8'), { rot: E(Math.PI / 2, 0, 0) });
      if (!abierta) b.shape('box', V(x, T + .08, z + L / 2), V(.32, .16, .004), C('#eef0ee'));
      for (const u of [-.08, 0, .08]) for (let t = -L / 2 + .06; t < L / 2 - .04; t += .07) { b.shape('box', V(x + u, T, z + t), V(.004, .15, .004), C('#d8d8d0')); b.shape('ico0', V(x + u, T + .06, z + t), V(.022, .05, .022), C(['#3f7d3a', '#4a8a40'][Math.floor(r() * 2)])); if (r() < .7) b.shape('ico0', V(x + u + .015, T + .04 + r() * .05, z + t), V(.012, .012, .012), C('#d8302a')); }
    };
    for (let k = 0; k < 4; k++) { const x = -.2 + k * .38, z = .75 + k * .05; nave(x, z, .9, k === 0); busyLine(busy, x, z - .45, x, z + .45, .2); }
    // los jornaleros cosechando, las cajas y el camión cargando
    for (const [x, z, i] of [[-.2, 1.25, 1], [-.12, 1.0, 4], [.25, 1.4, 2]]) { person(b, x, z, i); b.shape('cyl12', V(x + .03, T, z + .02), V(.018, .03, .018), C('#f2c230')); }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { b.shape('box', V(.6 + i * .07, T + j * .04, 1.55), V(.06, .038, .045), C('#c8945a')); b.shape('box', V(.6 + i * .07, T + j * .04 + .039, 1.55), V(.05, .004, .035), C('#d8302a')); }
    { const x = 1.1, z = 1.65, a = -.5; b.shape('box', V(x, T + .03, z), V(.14, .1, .32), C('#e8e4da'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.sin(a) * .2, T + .03, z + Math.cos(a) * .2), V(.13, .1, .1), C('#2f6fb5'), { rot: E(0, a, 0) }); for (let k = 0; k < 4; k++) b.shape('box', V(x - Math.sin(a) * (k * .06 - .08), T + .14, z - Math.cos(a) * (k * .06 - .08)), V(.1, .04, .05), C('#c8945a'), { rot: E(0, a, 0) }); }
    busy.push({ x: .7, z: 1.55, r: .16 }, { x: 1.1, z: 1.65, r: .22 });
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Granja de camarón (rincón de 3) =====================
  // Los estanques mandan: los cuadros de agua verde separados por bordos de tierra, con los aireadores de paletas
  // girando y echando espuma; la compuerta que les da agua del estero, la bodega con su techo de lámina, el que
  // tira la atarraya para muestrear y las garzas en los bordos; la playa y el mar al fondo.
  function camaron3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12910);
    const W = cunas(T3, (x, z) => z * .8 + x * .6 > 1.7 ? 'sea' : z * .8 + x * .6 > 1.35 ? 'beach' : z < .15 ? 'grass' : 'beach'), at = W.at;
    floorBlend(g, T3, conMar(nb, CAMARON, W.piso), 12910, W.piso);
    const busy = [];
    pacifico(b, r, at, puntos3);
    // los estanques entre bordos de tierra, con los aireadores de paletas
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = -.25 + i * .42, z = .35 + j * .4; if (!inT3(x, z, .12) || at(x, z) === 'sea' || z * .8 + x * .6 > 1.35) continue;
      b.shape('box', V(x, T - .02, z), V(.42, .04, .4), C('#a89070')); b.shape('box', V(x, T + .021, z), V(.36, .004, .34), C(['#6a9a70', '#5a8a68', '#7aa478'][(i + j) % 3]));
      if ((i + j) % 2 === 0) { b.shape('box', V(x, T + .03, z), V(.2, .01, .02), C('#e8e4da')); for (const sd of [-1, 1]) { b.shape('cyl12', V(x + sd * .08, T + .03, z), V(.03, .02, .03), C('#f2c230'), { rot: E(0, 0, Math.PI / 2) }); foam(b, x + sd * .08, T + .025, z + .05, .07, 0); } }
      busy.push({ x, z, r: .2 }); }
    // la compuerta, la bodega, el de la atarraya y las garzas en los bordos
    { const x = .9, z = .15; b.shape('box', V(x, T, z), V(.28, .16, .2), C('#e8e4da')); b.gable(x, T + .16, z, .3, .22, .06, C('#a8a49a'), Math.PI / 2); b.shape('box', V(x, T, z + .101), V(.08, .1, .004), C('#5a5a5a')); for (let k = 0; k < 3; k++) b.shape('cyl12', V(x + .2, T, z - .05 + k * .05), V(.02, .05, .02), C('#2fa3d9')); busy.push({ x, z, r: .2 }); }
    { const x = .55, z = 1.25; person(b, x, z, 3); b.shape('cone8', V(x + .1, T + .02, z + .02), V(.08, .08, .08), C('#d8d4c8')); }
    for (let k = 0; k < 5; k++) garza(b, -.2 + k * .25, T, .55 + (k % 2) * .4, r() * 6);
    for (const [x, z] of puntos3(.22, r)) { if (at(x, z) !== 'beach' || hits(busy, x, z, .03) || z * .8 + x * .6 < 1.35) continue; if (r() < .15) palm(b, x, YB, z, 1.2, r); }
    orilla3(b, r, busy, (x, z) => at(x, z) === 'grass' && !hits(busy, x, z, .03), { at: () => 'grass', keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Banda sinaloense (rincón de 3) =====================
  // La banda manda: en el templete con su lona de colores, la banda completa con su tuba dorada, la tambora, los
  // clarinetes y los trombones, todos de sombrero; enfrente, las parejas bailando en la pista; las mesas con sus
  // cubetas de cerveza, la gente, el papel picado y los foquitos.
  function banda3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12920);
    const W = cunas(T3, lado(T3, TP, () => 'town')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 12920, W.piso);
    const busy = [];
    // el templete con la banda
    const SX = .5, SZ = .4;
    b.shape('box', V(SX, T, SZ), V(.75, .1, .35), C('#8a6a48')); for (const [dx, dz] of [[-.36, -.16], [.36, -.16], [-.36, .16], [.36, .16]]) b.shape('box', V(SX + dx, T, SZ + dz), V(.015, .42, .015), C('#d8d0c0'));
    b.shape('box', V(SX, T + .42, SZ), V(.8, .012, .4), C('#c8302a')); for (let k = 0; k < 4; k++) b.shape('box', V(SX - .3 + k * .2, T + .38, SZ + .2), V(.1, .05, .004), C(['#2a8a4a', '#fbfaf6', '#c8302a', '#f2c230'][k]));
    for (let k = 0; k < 10; k++) musico(b, SX - .3 + (k % 5) * .15, SZ - .08 + Math.floor(k / 5) * .14, [0, 1, 2, 2, 3, 3, 2, 1, 0, 3][k], .1);
    busy.push({ x: SX, z: SZ, r: .4 });
    // la pista con las parejas bailando
    b.shape('cyl12', V(.45, T + .002, 1.0), V(.38, .008, .3), C('#d8ccb4'));
    for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, x = .45 + Math.cos(a) * .24, z = 1.0 + Math.sin(a) * .18; person(b, x - .02, z, k * 2); person(b, x + .02, z, k * 2 + 1); }
    busy.push({ x: .45, z: 1.0, r: .38 });
    // las mesas con sus cubetas, el papel picado y los foquitos
    for (const [x, z] of [[-.05, 1.45], [.35, 1.65], [.95, 1.3], [1.2, .95], [-.1, .95]]) { if (!inT3(x, z, .1) || hits(busy, x, z, -.05)) continue; b.shape('cyl12', V(x, T, z), V(.05, .05, .05), C('#fbfaf6')); b.shape('cyl12', V(x, T + .05, z), V(.016, .02, .016), C('#c8c8c0')); for (let j = 0; j < 3; j++) { const a = j * 2.1; person(b, x + Math.cos(a) * .08, z + Math.sin(a) * .08, j + Math.floor(x * 10)); } busy.push({ x, z, r: .12 }); }
    papelPicado(b, -.1, .75, 1.1, .7, T + .32); papelPicado(b, .0, 1.25, 1.0, 1.2, T + .3);
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Carreta de mariscos (rincón de 3) =====================
  // Las carretas mandan: los carritos de mariscos con su sombrilla, las vitrinas con el camarón, los ostiones y el
  // pescado; los platos de aguachile verde, los cocteles en sus copas y las tostadas de ceviche; los clientes
  // parados comiendo alrededor, el que corta el limón, las botellas de salsa; la calle del barrio.
  function mariscos3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12930);
    const W = cunas(T3, lado(T3, TP, () => 'town')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 12930, W.piso);
    const busy = [];
    strip(b, -.4, .55, 1.9, .95, .3, '#8f8a80', T + .002);
    const carreta = (x, z, a, col) => {
      const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0);
      b.shape('box', V(x, T + .03, z), V(.28, .1, .14), C(col), { rot: R }); b.shape('box', V(x, T + .13, z), V(.3, .01, .16), C('#e8e8e4'), { rot: R });
      b.shape('box', V(x, T + .14, z - c * .02 + .0), V(.24, .05, .06), C('#cde4ec'), { rot: R });
      for (let k = 0; k < 6; k++) b.shape('oct1', V(x + c * (-.1 + k * .04), T + .15, z - s * (-.1 + k * .04)), V(.012, .008, .012), C(['#f08a6a', '#8a8478', '#f0a080'][k % 3]));
      for (let k = 0; k < 3; k++) { const u = -.08 + k * .08; b.shape('cyl12', V(x + c * u + s * .06, T + .14, z - s * u + c * .06), V(.025, .006, .025), C('#fbfaf6')); b.shape('cyl12', V(x + c * u + s * .06, T + .146, z - s * u + c * .06), V(.018, .004, .018), C(k === 1 ? '#c8302a' : '#5aa848')); }
      for (const sd of [-1, 1]) b.shape('cyl12', V(x + c * sd * .12, T + .02, z - s * sd * .12), V(.03, .008, .03), C('#3a3a3a'), { rot: E(0, a, Math.PI / 2) });
      b.shape('box', V(x, T + .13, z), V(.006, .2, .006), C('#d8d0c0')); b.shape('cone8', V(x, T + .3, z), V(.2, .05, .2), C(['#e8433a', '#2fa3d9', '#f2c230'][Math.floor(x * 3) % 3 < 0 ? 0 : Math.floor(x * 3) % 3]));
      person(b, x - s * .12, z - c * .12, 3);
      for (let k = 0; k < 4; k++) { const u = -.12 + k * .08; person(b, x + c * u + s * .17, z - s * u + c * .17, k + 1); b.shape('cyl12', V(x + c * u + s * .17, T + .045, z - s * u + c * .17 - .012), V(.008, .015, .008), C('#f2e6c0')); }
      busy.push({ x, z, r: .26 });
    };
    carreta(.15, .3, 0, '#2fa3d9'); carreta(.95, .45, -.4, '#fbfaf6'); carreta(.3, 1.35, .3, '#e8433a');
    for (let k = 0; k < 4; k++) b.shape('cyl12', V(.62 + k * .05, T, .9), V(.03, .04, .03), C(['#2a6ab8', '#c8302a', '#fbfaf6', '#5aa848'][k]));
    gente(b, r, 6, () => { const x = -.2 + r() * 1.6, z = .3 + r() * 1.4; return hits(busy, x, z, -.02) || !inT3(x, z, .15) ? null : [x, z]; });
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .06), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Parada de pulmonías (rincón de 3) =====================
  // Las pulmonías mandan: la fila de carritos blancos abiertos con sus toldos de colores esperando turistas en la
  // orilla del malecón, los choferes platicando, el letrero de la parada; los turistas subiendo; el barandal, las
  // palmas, la playa y el mar al fondo.
  function pulmonias3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12940);
    const W = cunas(T3, (x, z) => z * .8 + x * .6 > 1.45 ? 'sea' : z * .8 + x * .6 > 1.15 ? 'beach' : z < .2 && x < .8 ? 'grass' : 'town'), at = W.at;
    floorBlend(g, T3, conMar(nb, COSTA, W.piso), 12940, W.piso);
    const busy = [];
    pacifico(b, r, at, puntos3);
    // la avenida, el barandal del malecón y las palmas
    const L = t => [-.3 + t * 2.2, 1.1 - t * 1.4];
    for (let t = 0; t <= 1; t += .05) { const [x, z] = L(t); if (!inT3(x, z, .02)) continue; b.shape('box', V(x, T + .002, z), V(.14, .008, .28), C('#8f8a80'), { rot: E(0, .97, 0) }); const bx = x + .2, bz = z + .15; if (inT3(bx, bz, .02)) b.shape('box', V(bx, T, bz), V(.1, .045, .012), C('#fbf8ee'), { rot: E(0, -.57, 0) }); }
    for (let t = .1; t < 1; t += .22) { const [x, z] = L(t); const px = x + .3, pz = z + .22; if (inT3(px, pz, .08)) palm(b, px, T, pz, 1.5, r); }
    // la fila de pulmonías esperando y los turistas subiendo
    for (let k = 0; k < 5; k++) { const [x, z] = L(.15 + k * .16); if (!inT3(x, z, .1)) continue; pulmonia(b, x, z, -.64 + Math.PI, ['#2fa3d9', '#e8433a', '#5aa860', '#f2c230', '#e84a8a'][k], k % 2 ? 2 : 1); busy.push({ x, z, r: .14 }); }
    // el letrero de la parada y los choferes platicando
    { const [x, z] = L(.05); b.shape('box', V(x - .1, T, z - .15), V(.008, .22, .008), C('#d8d8d0')); b.shape('box', V(x - .1, T + .2, z - .15), V(.12, .06, .006), C('#2a6ab8')); for (let k = 0; k < 3; k++) person(b, x - .2 + k * .06, z - .25, k + 3); busy.push({ x: x - .1, z: z - .2, r: .14 }); }
    gente(b, r, 8, () => { const t = r(), [x, z] = L(t); const px = x - .2 - r() * .15, pz = z - .12; return inT3(px, pz, .1) && !hits(busy, px, pz, -.05) ? [px, pz] : null; });
    for (const [x, z] of puntos3(.2, r)) { if (at(x, z) !== 'beach' || hits(busy, x, z)) continue; if (r() < .15) sombrilla(b, x, z, Math.floor(r() * 6)); else if (r() < .12) person(b, x, z, Math.floor(r() * 6), YB - T); }
    orilla3(b, r, busy, (x, z) => (at(x, z) === 'grass' || at(x, z) === 'town') && !hits(busy, x, z, .05) && x * .6 + z * .8 < .75, { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Ingenio azucarero (rincón de 3) =====================
  // La fábrica manda: el ingenio de Los Mochis con su nave de ladrillo, sus tanques y la chimenea alta echando
  // humo; el trencito de caña con sus góndolas cargadas entrando por la vía; los cañaverales altos alrededor, los
  // cortadores con sus machetes y la pila de caña.
  function ingenio3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12950);
    const W = cunas(T3, lado(T3, CAMPO, () => 'field')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(CAMPO)), 12950, W.piso);
    const busy = [];
    // la fábrica: nave de ladrillo, tanques y la chimenea alta con su humo
    const FX = .35, FZ = .4;
    b.shape('box', V(FX, T, FZ), V(.6, .3, .36), C('#a8583e')); b.gable(FX, T + .3, FZ, .63, .39, .1, C('#8a8478'), Math.PI / 2);
    for (let k = 0; k < 5; k++) b.shape('box', V(FX - .24 + k * .12, T + .12, FZ + .181), V(.06, .12, .004), C('#3e4a5a'));
    for (const [dx, dz] of [[.42, -.1], [.42, .1]]) b.shape('cyl12', V(FX + dx, T, FZ + dz), V(.08, .26, .08), C('#c8c8c0'));
    const CX = FX - .2, CZ = FZ - .12; b.shape('cyl12', V(CX, T, CZ), V(.06, .95, .06), C('#9a4a32')); b.shape('cyl12', V(CX, T + .95, CZ), V(.07, .03, .07), C('#7a3a28')); for (let k = 0; k < 6; k++) b.shape('oct1', V(CX + k * .06, T + 1.0 + k * .08, CZ - k * .02), V(.06 + k * .025, .045 + k * .015, .055 + k * .02), C(['#d8d4ce', '#e4e0da'][k % 2]), { sway: .5 });
    busy.push({ x: FX, z: FZ, r: .4 }, { x: FX + .42, z: FZ, r: .14 });
    // la vía con el trencito de caña y sus góndolas cargadas
    const VZ = 1.05; for (let x = -.3; x < 1.9; x += .1) { const z = VZ + (x - .5) * .3; if (!inT3(x, z, .02)) continue; b.shape('box', V(x, T + .002, z), V(.11, .008, .08), C('#8a7a66'), { rot: E(0, -.29, 0) }); }
    const gond = (x, loco) => { const z = VZ + (x - .5) * .3; b.shape('box', V(x, T + .03, z), V(.18, .06, .08), C(loco ? '#2a5a3a' : '#5a5a5a'), { rot: E(0, -.29, 0) }); if (loco) { b.shape('box', V(x + .05, T + .09, z), V(.07, .06, .07), C('#2a5a3a'), { rot: E(0, -.29, 0) }); b.shape('cyl12', V(x - .05, T + .09, z), V(.015, .05, .015), C('#2a2a2a')); } else for (let k = 0; k < 6; k++) b.shape('box', V(x, T + .09 + (k % 2) * .015, z - .03 + k * .012), V(.17, .012, .012), C(['#8a7a40', '#a89a50'][k % 2]), { rot: E(0, -.29, 0) }); };
    gond(1.35, true); gond(1.13); gond(.92); gond(.71);
    busyLine(busy, .6, VZ + .03, 1.5, VZ + .3, .12);
    // los cañaverales altos, los cortadores y la pila de caña
    for (const [x, z] of puntos3(.11, r)) { if (hits(busy, x, z, .02) || !inT3(x, z, .03) || (z > VZ - .15 + (x - .5) * .3 && z < VZ + .15 + (x - .5) * .3)) continue; for (let k = 0; k < 2; k++) b.shape('cone4', V(x + (k - .5) * .03, T, z), V(.012, .22 + r() * .06, .012), C(['#7aa050', '#8ab058'][k])); }
    { const x = .0, z = 1.35; for (let k = 0; k < 6; k++) b.shape('box', V(x, T + k * .012, z), V(.2, .012, .06), C(['#8a7a40', '#a89a50'][k % 2]), { rot: E(0, k * .2, 0) }); for (const [dx, i] of [[.15, 2], [-.12, 4]]) { person(b, x + dx, z + .05, i); bar(b, V(x + dx + .02, T + .04, z + .05), V(x + dx + .05, T + .07, z + .03), .003, '#c8c8c0'); } busy.push({ x, z, r: .15 }); }
    g.add(mesh(b));
    return g;
  }

  return {
    sin_malecon7: { name: 'Malecón de Mazatlán · 7', cells: FLOWER7, make: malecon7 },
    sin_faro7: { name: 'El Faro de Mazatlán · 7', cells: FLOWER7, make: faro7 },
    sin_continuidad7: { name: 'Monumento a la Continuidad de la Vida · 7', cells: FLOWER7, make: continuidad7 },
    sin_catedral7: { name: 'Catedral de Mazatlán · 7', cells: FLOWER7, make: catedral7 },
    sin_teatro7: { name: 'Teatro Ángela Peralta · 7', cells: FLOWER7, make: teatro7 },
    sin_elfuerte7: { name: 'El Fuerte · 7', cells: FLOWER7, make: elfuerte7 },
    sin_copala7: { name: 'Copala · 7', cells: FLOWER7, make: copala7 },
    sin_cosala7: { name: 'Cosalá · 7', cells: FLOWER7, make: cosala7 },
    sin_mocorito7: { name: 'Mocorito · 7', cells: FLOWER7, make: mocorito7 },
    sin_isla7: { name: 'Isla de la Piedra · 7', cells: FLOWER7, make: isla7 },
    sin_tresislas7: { name: 'Las tres islas de Mazatlán · 7', cells: FLOWER7, make: tresislas7 },
    sin_labradas7: { name: 'Las Labradas · 7', cells: FLOWER7, make: labradas7 },
    sin_culiacan7: { name: 'Catedral de Culiacán · 7', cells: FLOWER7, make: culiacan7 },
    sin_topolobampo7: { name: 'Bahía de Topolobampo · 7', cells: FLOWER7, make: topolobampo7 },
    sin_rosario7: { name: 'Templo del Rosario · 7', cells: FLOWER7, make: rosario7 },
    sin_tomate3: { name: 'Tomate en invernadero · 3', cells: T3, make: tomate3 },
    sin_camaron3: { name: 'Granja de camarón · 3', cells: T3, make: camaron3 },
    sin_banda3: { name: 'Banda sinaloense · 3', cells: T3, make: banda3 },
    sin_mariscos3: { name: 'Carreta de mariscos · 3', cells: T3, make: mariscos3 },
    sin_pulmonias3: { name: 'Parada de pulmonías · 3', cells: T3, make: pulmonias3 },
    sin_ingenio3: { name: 'Ingenio azucarero · 3', cells: T3, make: ingenio3 },
  };
}
