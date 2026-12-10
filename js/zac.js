// Un solo archivo por estado (4 dic): aquí están todas las joyas y rincones de Zacatecas, hechos a mano (joyas de 7,
// rincones de 3; ids de estados-piezas.js con su huella: zac_catedral7, zac_chile3…). La ciudad de cantera rosa
// metida en su cañada, a los pies de la Bufa; las minas de plata; el semidesierto y sus sierras. El monumento manda,
// con espacio abierto y gente; la pieza va llena pero sin relleno diminuto y apretado (la tinta solo marca
// siluetas); orillas que no se notan (lado(), manchones). Herramientas comunes en mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { nopal, headframe } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
const E2 = (x, y, z) => new THREE.Euler(x, y, z, 'YXZ'); // primero se inclina y luego se gira
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste (los tramos de engine.js)
const SIDE = (...t) => k => t[k];
const TP = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const MONTE = SIDE('grass', 'forest', 'grass', 'forest', 'grass', 'grass');
const DESIERTO = SIDE('desert', 'desert', 'grass', 'desert', 'desert', 'field');
const CAMPO = SIDE('field', 'field', 'grass', 'field', 'town', 'field');
const BRACHO = SIDE('grass', 'town', 'grass', 'town', 'grass', 'grass');
// la cantera rosa de Zacatecas
const ROSA = '#dc9e8c', ROSA2 = '#c8846e', ROSA3 = '#b8705c', ROSAC = '#e8b8a6', OSCURO = '#3a2e26', BRONCE = '#5f6a5e';
const PIEDRA = ['#b8a890', '#a8987e', '#c4b49a', '#9c8c74'];
const ROCA = ['#a8907a', '#9a826c', '#b49c84', '#8c7660'];
const CASAS = ['#f2efe6', '#f6dc98', '#e8945a', '#f4b6c8', '#a6d8a0', '#7fc4d4', '#e8b8a6', '#dc9e8c'];
const COLOR = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#fbf6ec', '#9b59b6'];

export function zacPiezas(K) {
  const { T, mesh, floorBlend, person, strip, parkTree, jacaranda } = K;
  const { inF, hits, outerOf, grove, busyLine, humo, seg, bed, banca, iglesia, laurel, kiosko, stall, arcos, retablo,
    T3, inT3, out3, fill3, gente, cunas, organo, mezquite, maguey, globero, mancha, lado } = manoKit(K);

  // ---------- reusables de Zacatecas ----------
  const yuca = (b, r, x, z, s = 1, y = T) => { b.shape('cyl6', V(x, y, z), V(.014 * s, .2 * s, .014 * s), C('#8a7a5a')); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28 + r(); b.shape('cone4', V(x + Math.cos(a) * .02 * s, y + .2 * s, z + Math.sin(a) * .02 * s), V(.012 * s, .09 * s, .012 * s), C('#6f8a4a'), { rot: E(Math.sin(a) * .7, 0, -Math.cos(a) * .7) }); } };
  // lo que crece en la orilla según el terreno
  const planta = (b, r, busy, at, yy) => (x, z) => {
    const y = typeof yy === 'function' ? yy(x, z) : yy, t = at ? at(x, z) : 'grass';
    if (t === 'desert') { const u = r(); if (u < .3) organo(b, r, x, z, 1.3, y); else if (u < .55) yuca(b, r, x, z, 1.2, y); else if (u < .75) nopal(b, x, y, z, 1.3, r); else if (u < .88) maguey(b, x, z, 1.3, y); else mezquite(b, r, x, z, 1.3, y); }
    else if (t === 'forest') { if (r() < .6) tree(b, x, y, z, 1.9 + r() * .4, r, ['#5a7a40', '#647f44', '#4f6f3a'][Math.floor(r() * 3)]); else mezquite(b, r, x, z, 1.4, y); }
    else if (t === 'field') { if (r() < .5) mezquite(b, r, x, z, 1.2, y); else return; }
    else { if (r() < .35) tree(b, x, y, z, 1.8, r, '#6a8a48'); else if (r() < .4) nopal(b, x, y, z, 1.2, r); else return; }
    busy.push({ x, z, r: .11 });
  };
  const orilla = (b, r, busy, test, { at = null, keep = .6, y = T, m = .05, step = .26 } = {}) => grove(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const orilla3 = (b, r, busy, test, { at = null, keep = .6, y = T, m = .06, step = .26 } = {}) => fill3(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inT3(x, z, .35) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const suelto = (b, r, busy, test, plant, { keep = .5, step = .32, m = .08 } = {}) => grove(b, r, busy, { step, keep, m, test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: (x, z) => { plant(x, z); busy.push({ x, z, r: .13 }); } });
  const loma = LOM => (x, z) => { let m = 0; for (const [lx, lz, rx, rz, h] of LOM) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
  const lomas = (b, LOM) => { for (const [x, z, rx, rz, h, col] of LOM) b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C(col)); return loma(LOM); };
  // casa zacatecana de cantera o de color: muro, zoclo, puerta, ventana con balcón de hierro y cornisa
  const casa = (b, r, x, z, rot, { w = .24, h = .2, d = .2, y = T, col = null, balcon = true } = {}) => {
    const R = E(0, rot, 0), s = Math.sin(rot), c = Math.cos(rot), cl = col || CASAS[Math.floor(r() * CASAS.length)], f = d / 2 + .002;
    b.shape('box', V(x, y, z), V(w, h, d), C(cl), { rot: R }); b.shape('box', V(x, y, z), V(w + .004, .03, d + .004), C(ROSA3), { rot: R }); b.shape('box', V(x, y + h, z), V(w + .014, .018, d + .014), C(ROSA2), { rot: R });
    b.shape('box', V(x + s * f - c * w * .22, y, z + c * f + s * w * .22), V(.045, .1, .004), C('#5a3a2a'), { rot: R });
    b.shape('box', V(x + s * f + c * w * .2, y + h * .5, z + c * f - s * w * .2), V(.045, .07, .004), C('#3e4a5a'), { rot: R });
    if (balcon && h > .17) b.shape('box', V(x + s * (f + .015) + c * w * .2, y + h * .48, z + c * (f + .015) - s * w * .2), V(.07, .03, .03), C('#2a2a2a'), { rot: R });
  };
  // torre barroca de cantera de tres cuerpos con su remate
  const torre = (b, x, z, { y = T, w = .2, h1 = .45, col = ROSA, trim = ROSA2, dome = null, n = 3 } = {}) => {
    b.shape('box', V(x, y, z), V(w, h1, w), C(col)); b.shape('box', V(x, y + h1, z), V(w + .03, .025, w + .03), C(trim));
    let yy = y + h1 + .025, ww = w * .85;
    for (let k = 0; k < n; k++) { b.shape('box', V(x, yy, z), V(ww, .17, ww), C(col)); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(x + u * (ww / 2 + .002), yy + .04, z + v * (ww / 2 + .002)), V(v ? ww * .4 : .004, .1, u ? ww * .4 : .004), C(OSCURO)); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(x + u * ww / 2, yy, z + v * ww / 2), V(.012, .17, .012), C(trim)); b.shape('box', V(x, yy + .17, z), V(ww + .02, .02, ww + .02), C(trim)); yy += .19; ww *= .8; }
    b.shape('ico1', V(x, yy, z), V(ww * .6, ww * .7, ww * .6), C(dome || trim)); b.shape('box', V(x, yy + ww * .7, z), V(.006, .06, .006), C('#3a3a3a')); b.shape('box', V(x, yy + ww * .7 + .04, z), V(.03, .006, .006), C('#3a3a3a'));
    return yy + ww * .7;
  };
  // caballo (con jinete si va), mira hacia a; s = tamaño, col del cuerpo
  const caballo = (b, x, z, a, { col = '#8a5a3a', jinete = -1, y = T, s = 1, pata = '#4a3424' } = {}) => {
    const sn = Math.sin(a), cs = Math.cos(a);
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(x + cs * u * .014 * s + sn * v * .04 * s, y, z - sn * u * .014 * s + cs * v * .04 * s), V(.01 * s, .06 * s, .01 * s), C(pata));
    b.shape('box', V(x, y + .06 * s, z), V(.04 * s, .04 * s, .11 * s), C(col), { rot: E(0, a, 0) }); bar(b, V(x + sn * .05 * s, y + .085 * s, z + cs * .05 * s), V(x + sn * .07 * s, y + .13 * s, z + cs * .07 * s), .012 * s, col);
    b.shape('box', V(x + sn * .085 * s, y + .125 * s, z + cs * .085 * s), V(.022 * s, .024 * s, .045 * s), C(col), { rot: E(0, a, 0) }); bar(b, V(x - sn * .055 * s, y + .09 * s, z - cs * .055 * s), V(x - sn * .07 * s, y + .04 * s, z - cs * .07 * s), .006 * s, pata);
    if (jinete >= 0) person(b, x, z, jinete, y - T + .085 * s);
  };
  // jinete de bronce: caballo y hombre de bronce con sombrero, grandes
  const ecuestre = (b, x, z, a, y, s = 3, alza = 0) => {
    const sn = Math.sin(a), cs = Math.cos(a);
    caballo(b, x, z, a, { col: BRONCE, y, s, pata: BRONCE });
    if (alza) b.shape('box', V(x + sn * .06 * s, y + .05 * s, z + cs * .06 * s), V(.04 * s, .02 * s, .02 * s), C(BRONCE), { rot: E(.8, a, 0) });
    b.shape('cyl6', V(x, y + .1 * s, z), V(.014 * s, .05 * s, .014 * s), C(BRONCE)); b.shape('oct1', V(x, y + .165 * s, z), V(.012 * s, .012 * s, .012 * s), C(BRONCE)); b.shape('cyl12', V(x, y + .175 * s, z), V(.024 * s, .004 * s, .024 * s), C(BRONCE));
  };
  // la callejoneada: el burro con su barril de mezcal, la estudiantina con sus capas y la gente detrás
  const callejoneada = (b, x, z, a, n = 8) => {
    const sn = Math.sin(a), cs = Math.cos(a);
    caballo(b, x, z, a, { col: '#7a7068', s: .9 }); for (const sd of [-1, 1]) b.shape('cyl12', V(x + cs * sd * .035, T + .075, z - sn * sd * .035), V(.025, .05, .025), C('#8a5a2a'), { rot: E(Math.PI / 2, a, 0) });
    for (let k = 0; k < n; k++) { const d = .12 + Math.floor(k / 2) * .08, sd = k % 2 ? 1 : -1, px = x - sn * d + cs * sd * .05, pz = z - cs * d - sn * sd * .05; person(b, px, pz, k < 4 ? 6 : k); if (k < 4) b.shape('cone6', V(px, T + .005, pz), V(.022, .05, .022), C('#1f1f22')); if (k === 1 || k === 2) b.shape('box', V(px + cs * .02, T + .05, pz - sn * .02), V(.03, .012, .05), C('#a8703a'), { rot: E(0, a, .5) }); }
  };
  // escalones de (x0, z0, y0) a (x1, z1, y1)
  const escalones = (b, x0, z0, y0, x1, z1, y1, w = .12, col = '#c8b898') => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / .06)), a = -Math.atan2(z1 - z0, x1 - x0); for (let k = 0; k <= n; k++) { const f = k / n; b.shape('box', V(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f - .01, z0 + (z1 - z0) * f), V(.065, .02, w), C(k % 2 ? col : '#bcac8c'), { rot: E(0, a, 0) }); } };
  // piso de cantera en cuadros
  const losas = (b, test) => { for (let x = -2.4; x < 2.5; x += .3) for (let z = -2.5; z < 2.6; z += .3) if (inF(x, z, .16) && test(x, z)) b.shape('box', V(x, T + .002, z), V(.29, .006, .29), C(((Math.round(x / .3) + Math.round(z / .3)) & 1) ? '#ead8cc' : '#e0ccbe')); };
  // la ciudad de cantera en la ladera: casas siguiendo la altura hy
  const ladera = (b, r, busy, test, hy, keep = .55) => suelto(b, r, busy, test, (x, z) => { const y = T + hy(x, z); if (r() < .7) casa(b, r, x, z, Math.atan2(-x, -z) + (r() - .5) * .4, { y: y - .02, col: r() < .45 ? ROSA : null, h: .16 + r() * .08 }); else tree(b, x, y, z, 1.7, r, '#6a8a48'); }, { keep, step: .28 });

  // ===================== Catedral de Zacatecas =====================
  // La catedral manda: la fachada churrigueresca de cantera rosa labrada como un retablo, con su rosetón, las dos
  // torres altas y la cúpula; enfrente la Plaza de Armas con el Palacio de Gobierno de cantera y sus balcones; la
  // callejoneada que pasa con el burro y su barril, la estudiantina y la gente; detrás la ciudad subiendo por la
  // ladera hasta la peña de la Bufa con su capilla.
  function catedral7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11500);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 11500, W.piso);
    const busy = [];
    // la ladera de atrás con la Bufa
    const hy = lomas(b, [[1.3, -1.6, 1.0, .75, .7, '#b4987c'], [-1.4, -1.4, .9, .7, .45, '#bca488']]);
    for (let k = 0; k < 7; k++) b.shape('box', V(1.0 + k * .1, T + .55 + Math.sin(k) * .05, -1.75 + (k % 2) * .04), V(.12, .28 + (k % 3) * .06, .1), C(ROCA[k & 3]));
    { const x = 1.2, z = -1.4, y = T + hy(x, z) - .02; b.shape('box', V(x, y, z), V(.14, .12, .2), C(ROSAC)); b.shape('box', V(x, y + .12, z + .08), V(.06, .1, .06), C(ROSAC)); b.shape('ico1', V(x, y + .23, z + .08), V(.03, .035, .03), C(ROSA2)); }
    // la catedral: nave, fachada-retablo con rosetón, dos torres y cúpula
    const MX = -.1, MZ = -.85, MW = .7, ML = 1.05, MH = .5, FZ = MZ + ML / 2;
    b.shape('box', V(MX, T, MZ), V(MW, MH, ML), C(ROSA)); b.shape('box', V(MX, T + MH, MZ), V(MW + .03, .03, ML + .03), C(ROSA2));
    b.shape('box', V(MX, T, FZ), V(MW - .14, MH * 1.45, .06), C(ROSAC)); b.shape('box', V(MX, T + MH * 1.45, FZ), V(.26, .12, .06), C(ROSAC)); b.shape('ico1', V(MX, T + MH * 1.45 + .14, FZ), V(.04, .05, .03), C(ROSA2));
    retablo(b, r, MX, MZ, { w: MW - .14, l: ML, h: MH * 1.12, relief: '#f0c4b2', leaf: '#c8846e', accent: '#f6dccc', saint: '#f8ece4' });
    b.shape('cyl12', V(MX, T + MH * 1.06, FZ + .04), V(.07, .01, .07), C(OSCURO), { rot: E(Math.PI / 2, 0, 0) }); b.shape('cyl12', V(MX, T + MH * 1.06, FZ + .035), V(.09, .01, .09), C(ROSA3), { rot: E(Math.PI / 2, 0, 0) });
    for (const sd of [-1, 1]) torre(b, MX + sd * (MW / 2 + .02), FZ - .1, { w: .25, h1: MH + .18 });
    { const DZ = MZ - .2; b.shape('cyl12', V(MX, T + MH, DZ), V(.24, .15, .24), C(ROSA)); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; b.shape('box', V(MX + Math.cos(a) * .245, T + MH + .04, DZ + Math.sin(a) * .245), V(.05, .08, .006), C('#5f7385'), { rot: E(0, -a + Math.PI / 2, 0) }); } b.shape('ico2', V(MX, T + MH + .15, DZ), V(.24, .26, .24), C('#c8b4a0')); b.shape('cyl12', V(MX, T + MH + .39, DZ), V(.05, .08, .05), C(ROSA)); b.shape('ico1', V(MX, T + MH + .49, DZ), V(.05, .05, .05), C('#c8b4a0')); }
    busy.push({ x: MX, z: MZ, r: .6 }, { x: MX - .4, z: FZ, r: .2 }, { x: MX + .4, z: FZ, r: .2 });
    // el atrio y la plaza de armas
    losas(b, (x, z) => z > FZ + .05 && z < 1.25 && Math.abs(x) < 1.5);
    for (let k = 0; k < 9; k++) b.shape('cyl6', V(MX - .5 + k * .125, T, FZ + .2), V(.012, .08, .012), C(ROSA2));
    // el Palacio de Gobierno de cantera al oriente, con sus balcones
    { const x = 1.5, z = .35, w = .5, l = 1.1, h = .46; b.shape('box', V(x, T, z), V(w, h, l), C(ROSA)); b.shape('box', V(x, T + h, z), V(w + .03, .03, l + .03), C(ROSA2)); b.shape('box', V(x, T + h * .5, z), V(w + .01, .02, l + .01), C(ROSA2));
      for (let k = 0; k < 5; k++) { const zz = z - l / 2 + (k + .5) * l / 5; for (const y of [.05, .28]) { b.shape('box', V(x - w / 2 - .003, T + y, zz), V(.006, .15, .08), C(ROSA3)); b.shape('box', V(x - w / 2 - .005, T + y + .02, zz), V(.006, .11, .055), C(k === 2 && y < .1 ? '#4a3428' : '#5f7385')); } b.shape('box', V(x - w / 2 - .03, T + .28, zz), V(.05, .01, .1), C('#2a2a2a')); }
      b.shape('box', V(x, T + h + .03, z), V(.006, .14, .006), C('#3a3a3a')); b.shape('box', V(x, T + h + .14, z + .05), V(.004, .06, .1), C('#2f8a4a')); busy.push({ x, z: z - .3, r: .35 }, { x, z: z + .3, r: .35 }); }
    // la callejoneada que pasa, los vendedores, las bancas y la gente
    callejoneada(b, -.75, .85, 1.0, 10); busy.push({ x: -.95, z: .75, r: .3 });
    for (const [x, z, k] of [[.6, 1.1, 1], [-1.35, .25, 4]]) { if (!inF(x, z, .15)) continue; stall(b, x, z, 0, COLOR[k]); person(b, x, z - .1, k); busy.push({ x, z, r: .13 }); }
    for (const [x, z] of [[.3, .55], [-.5, .4], [.85, .45]]) { banca(b, x, z, 0); person(b, x, z, Math.floor(r() * 6), .02); busy.push({ x, z, r: .08 }); }
    globero(b, r, .15, .9);
    gente(b, r, 30, () => { const x = -1.4 + r() * 2.5, z = FZ + .15 + r() * 1.1; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    // la ciudad: la ladera de atrás y las calles de abajo, sueltas
    ladera(b, r, busy, (x, z) => z < FZ - .1 && Math.abs(x - MX) > .55 && !hits(busy, x, z, .05), hy, .6);
    suelto(b, r, busy, (x, z) => z > 1.35, (x, z) => { if (r() < .5) casa(b, r, x, z, Math.atan2(-x, -z), { col: r() < .5 ? ROSA : null }); else parkTree(b, x, z, 1, r); }, { keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cerro de la Bufa =====================
  // La peña manda: la cresta de roca de la Bufa, larga y alta, con su cara cortada a pico hacia la ciudad, sus
  // columnas y repisas; al pie, en la meseta de la cumbre, la capilla del Patrocinio de cantera con su torre y su
  // atrio, la cruz en lo alto de la peña, el mausoleo de los hombres ilustres y el observatorio; el camino de
  // piedra que sube con la gente y los puestos de recuerdos; abajo, la ciudad de cantera rosa en la ladera.
  function bufa7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11510);
    const W = cunas(FLOWER7, lado(FLOWER7, MONTE, (x, z) => z > .9 ? 'town' : z < -.2 ? 'grass' : 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => MONTE(k)), 11510, W.piso);
    const busy = [];
    // la meseta de la cumbre: una loma ancha y baja donde se para todo
    const MES = .22, hy = lomas(b, [[0, -.5, 1.9, 1.35, MES, '#b8a07e']]);
    // la cresta de roca: columnas altas al norte, cara a pico hacia el sur, repisas y matas
    const CZ = z => -1.35 + Math.sin(z * 2) * .05, cresta = x => .95 * Math.max(0, 1 - Math.pow(Math.abs(x + .1) / 1.6, 2.2));
    for (let x = -1.7; x < 1.55; x += .13) { const h = cresta(x); if (h < .08) continue; for (let k = 0; k < 3; k++) { const z = CZ(x) - k * .16, hh = h * (1 - k * .15) + (r() - .5) * .08, y = T + hy(x, z) - .04; if (!inF(x, z, .04)) continue; for (let j = 0; j < 3; j++) b.shape('box', V(x + (r() - .5) * .02, y + j * hh / 3, z), V(.14, hh / 3 + .02, .17), C(ROCA[(j + k + Math.floor(x * 8)) & 3])); if (k === 0 && r() < .3) b.shape('box', V(x, y + hh * (.3 + r() * .4), z + .09), V(.08, .02, .04), C('#6f8a4a')); } }
    // la cruz en lo alto de la peña
    { const x = -.1, z = CZ(-.1) - .16, y = T + hy(x, z) + cresta(-.1) * .85 - .04; b.shape('box', V(x, y, z), V(.025, .28, .025), C('#3a3a3a')); b.shape('box', V(x, y + .2, z), V(.14, .025, .025), C('#3a3a3a')); }
    busyLine(busy, -1.7, -1.45, 1.55, -1.45, .32);
    // la capilla del Patrocinio con su torre y su atrio
    const PX = -.85, PZ = -.6, PY = T + MES;
    iglesia(b, PX, PZ, { y: PY - .01, w: .32, l: .6, h: .28, col: ROSAC, trim: ROSA2, front: '#f0c8b8', dome: '#d8b098', roof: '#e0c8b8', towers: 1, th: .68, tw: .13, r });
    b.shape('box', V(PX, PY - .005, PZ + .45), V(.62, .02, .3), C('#e0ccbe')); for (let k = 0; k < 7; k++) b.shape('cyl6', V(PX - .3 + k * .1, PY, PZ + .6), V(.01, .07, .01), C(ROSA2));
    busy.push({ x: PX, z: PZ, r: .42 }, { x: PX, z: PZ + .45, r: .3 });
    // el mausoleo de los hombres ilustres (rotonda) y el observatorio
    { const x = .55, z = -.7; b.shape('cyl12', V(x, PY - .01, z), V(.28, .05, .28), C(ROSA2)); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; b.shape('cyl12', V(x + Math.cos(a) * .22, PY + .04, z + Math.sin(a) * .22), V(.022, .24, .022), C(ROSAC)); } b.shape('cyl12', V(x, PY + .28, z), V(.26, .04, .26), C(ROSA2)); b.shape('box', V(x, PY + .04, z), V(.12, .08, .2), C('#9a8a7a')); busy.push({ x, z, r: .32 }); }
    { const x = 1.35, z = -.75; b.shape('box', V(x, PY - .01, z), V(.26, .22, .22), C('#f2efe6')); b.shape('ico2', V(x, PY + .21, z), V(.1, .1, .1), C('#d8d8d8')); b.shape('box', V(x + .05, PY + .3, z), V(.006, .12, .006), C('#3a3a3a')); busy.push({ x, z, r: .2 }); }
    // el camino de piedra que sube, los puestos de recuerdos y la gente
    escalones(b, .1, 2.2, T, .05, .35, PY, .2);
    busyLine(busy, .1, 2.2, .05, .35, .14);
    for (const [x, z, k] of [[-.4, .05, 1], [.45, .1, 3], [-.15, -.2, 4]]) { stall(b, x, z, 0, COLOR[k]); person(b, x, z - .1, k, MES); busy.push({ x, z, r: .13 }); }
    for (let k = 0; k < 8; k++) { const z = .5 + k * .2, x = .05 + (k % 2 ? .09 : -.09); person(b, x, z, k, hy(x, z)); }
    gente(b, r, 20, () => { const x = -1.3 + r() * 2.6, z = -1.0 + r() * 1.3; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z, hy(x, z)]; });
    // abajo, la ciudad de cantera rosa en la ladera
    ladera(b, r, busy, (x, z) => z > .55 && Math.abs(x - .05) > .25, hy, .6);
    orilla(b, r, busy, (x, z) => z < .5 && !hits(busy, x, z, .05), { at, keep: .35, y: (x, z) => T + hy(x, z) });
    g.add(mesh(b));
    return g;
  }

  // ===================== Teleférico de Zacatecas =====================
  // El cable manda: la cabina roja que cruza colgada de su cable por encima de toda la ciudad, de la estación del
  // cerro del Grillo a la estación de la Bufa (se mueve); las dos estaciones de concreto en sus cerros con sus
  // torres y la gente; abajo, en la cañada, la ciudad de cantera rosa apretada en sus callejones, con la cúpula de
  // la catedral y sus torres asomando en medio; la peña de la Bufa.
  function teleferico7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11520);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 11520, W.piso);
    const busy = [];
    // los dos cerros: el Grillo al poniente y la Bufa al oriente
    const hy = lomas(b, [[-1.55, -.55, .95, 1.0, .75, '#bca488'], [1.55, -.75, .95, 1.05, .9, '#b4987c']]);
    for (let k = 0; k < 6; k++) b.shape('box', V(1.45 + k * .09, T + .7 + Math.sin(k * 2) * .06, -1.25 + (k % 2) * .05), V(.11, .26 + (k % 3) * .05, .1), C(ROCA[k & 3]));
    // las estaciones con su torre de cable
    const est = (x, z, a) => { const y = T + hy(x, z) - .03; b.shape('box', V(x, y, z), V(.36, .22, .3), C('#e8e4dc'), { rot: E(0, a, 0) }); b.shape('box', V(x, y + .22, z), V(.42, .03, .36), C('#a8a49a'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.cos(a) * .19, y + .06, z - Math.sin(a) * .19), V(.006, .12, .22), C('#5f7385'), { rot: E(0, a, 0) }); for (const sd of [-1, 1]) b.shape('box', V(x + Math.cos(a) * .16, y + .22, z - Math.sin(a) * .16 + sd * .1), V(.03, .2, .03), C('#c8352e')); for (let k = 0; k < 4; k++) person(b, x - .1 + k * .07, z + .2, k, y - T); busy.push({ x, z, r: .3 }); return y + .42; };
    const A = [-1.55, -.55], B = [1.5, -.75], ya = est(A[0], A[1], 0), yb = est(B[0], B[1], Math.PI);
    const P0 = [A[0] + .16, ya, A[1]], P1 = [B[0] - .16, yb, B[1]];
    for (const sd of [-1, 1]) bar(b, V(P0[0], P0[1], P0[2] + sd * .1), V(P1[0], P1[1], P1[2] + sd * .1), .003, '#3a3a3a');
    // la ciudad en la cañada: casas de cantera apretadas en callejones, en la ladera
    for (const [x0, z0, x1, z1] of [[-2.0, .6, 2.0, .45], [-.3, -2.4, .1, 2.4], [-1.2, 1.5, 1.3, 1.7]]) strip(b, x0, z0, x1, z1, .1, '#cdbfae', T + .004);
    // la catedral asomando en medio
    { const x = .0, z = -.2; b.shape('box', V(x, T, z), V(.32, .3, .55), C(ROSA)); b.shape('box', V(x, T + .3, z), V(.34, .02, .57), C(ROSA2)); for (const sd of [-1, 1]) torre(b, x + sd * .17, z + .25, { w: .13, h1: .32, n: 2 }); b.shape('cyl12', V(x, T + .3, z - .1), V(.12, .08, .12), C(ROSA)); b.shape('ico2', V(x, T + .38, z - .1), V(.12, .13, .12), C('#c8b4a0')); busy.push({ x, z, r: .35 }); }
    for (let x = -2.3; x < 2.4; x += .24) for (let z = -2.4; z < 2.5; z += .24) {
      const px = x + (r() - .5) * .08, pz = z + (r() - .5) * .08; if (!inF(px, pz, .14) || hits(busy, px, pz, .02) || r() < .18) continue;
      if (Math.abs(pz - (.6 - (px + 2) * .0375)) < .1 || Math.abs(px - (-.3 + (pz + 2.4) * .083)) < .1 || Math.abs(pz - (1.5 + (px + 1.2) * .08)) < .1) continue;
      const y = T + hy(px, pz); casa(b, r, px, pz, (Math.round(px * 3) % 4) * Math.PI / 2, { y: y - .02, col: r() < .5 ? ROSA : r() < .5 ? ROSAC : null, h: .14 + r() * .1, w: .2, d: .19 });
      busy.push({ x: px, z: pz, r: .1 });
    }
    gente(b, r, 12, () => { const x = -2 + r() * 4, z = .5 + (r() - .5) * .12; return inF(x, z, .2) ? [x, z] : null; });
    g.add(mesh(b));
    // la cabina roja que cruza
    const cb = new Builder();
    cb.shape('box', V(0, -.02, 0), V(.006, .04, .006), C('#3a3a3a')); cb.shape('box', V(0, -.14, 0), V(.16, .12, .12), C('#c8352e')); cb.shape('box', V(0, -.1, 0), V(.165, .05, .125), C('#cfe0ea')); cb.shape('box', V(0, -.02, 0), V(.08, .02, .08), C('#3a3a3a'));
    for (let k = 0; k < 3; k++) cb.shape('oct1', V(-.04 + k * .04, -.09, 0), V(.012, .012, .012), C('#c9926a'));
    const cab = mesh(cb); g.add(cab);
    g.userData.update = t => { const u = (t * .06) % 2, f = u < 1 ? u : 2 - u, s = f * f * (3 - 2 * f); cab.position.set(P0[0] + (P1[0] - P0[0]) * s, P0[1] + (P1[1] - P0[1]) * s - Math.sin(s * Math.PI) * .12, P0[2] + (P1[2] - P0[2]) * s + .1); };
    g.userData.update(0);
    return g;
  }

  // ===================== Acueducto El Cubo =====================
  // Los arcos mandan: el acueducto de cantera rosa con su hilera de arcos altos de medio punto sobre pilares con
  // contrafuertes, que cruza en diagonal, con el caño arriba; la avenida a su lado con los coches; la alameda con sus
  // árboles, las bancas, los faroles y las fuentecitas; los que corren y pasean debajo de los arcos, el globero, los
  // puestos; las casonas de cantera sueltas.
  function acueducto7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11530);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 11530, W.piso);
    const busy = [], A = .35, ca = Math.cos(A), sa = Math.sin(A), P = (u, v) => [u * ca + v * sa, -u * sa + v * ca], V2 = (x, z) => x * sa + z * ca;
    // el acueducto: pilares con contrafuerte, arcos y el caño arriba
    const H = .78, SP = .34, N = 15, U0 = -N * SP / 2;
    for (let i = 0; i <= N; i++) { const [x, z] = P(U0 + i * SP, 0); if (!inF(x, z, .05)) continue; b.shape('box', V(x, T, z), V(.09, H, .13), C(ROSA), { rot: E(0, A, 0) }); b.shape('box', V(x, T, z), V(.12, .14, .17), C(ROSA2), { rot: E(0, A, 0) }); b.shape('box', V(x, T + H * .55, z), V(.11, .025, .15), C(ROSA2), { rot: E(0, A, 0) }); busy.push({ x, z, r: .1 }); }
    for (let i = 0; i < N; i++) { const [x, z] = P(U0 + (i + .5) * SP, 0), [xa, za] = P(U0 + i * SP, 0), [xb, zb] = P(U0 + (i + 1) * SP, 0); if (!inF(xa, za, .05) || !inF(xb, zb, .05)) continue; for (let k = 0; k <= 6; k++) { const a = Math.PI * k / 6, [px, pz] = P(U0 + (i + .5) * SP - Math.cos(a) * (SP / 2 - .045), 0); b.shape('box', V(px, T + H - .12 + Math.sin(a) * .11, pz), V(.05, .03, .13), C(ROSAC), { rot: E(0, A + 0, a - Math.PI / 2) }); } b.shape('box', V(x, T + H - .02, z), V(.05, .02, .13), C(ROSA), { rot: E(0, A, 0) }); seg(b, xa, za, xb, zb, .13, .1, ROSA, T + H); seg(b, xa, za, xb, zb, .15, .02, ROSA2, T + H + .1); seg(b, xa, za, xb, zb, .06, .01, '#6aa8b8', T + H + .12); }
    // la avenida con los coches, a un lado
    { const [x0, z0] = P(-3, .55), [x1, z1] = P(3, .55); strip(b, x0, z0, x1, z1, .45, '#8a8a84', T + .002); busyLine(busy, x0, z0, x1, z1, .25); for (let k = 0; k < 6; k++) { const u = -2 + k * .8, [x, z] = P(u, .48 + (k % 2) * .14); if (!inF(x, z, .1)) continue; b.shape('box', V(x, T + .006, z), V(.15, .04, .08), C(COLOR[k % 5]), { rot: E(0, A, 0) }); b.shape('box', V(x, T + .046, z), V(.08, .03, .07), C('#cfe0ea'), { rot: E(0, A, 0) }); } }
    // la alameda del otro lado: árboles, bancas, faroles, fuentecitas
    { const [x0, z0] = P(-3, -.12), [x1, z1] = P(3, -.12); strip(b, x0, z0, x1, z1, .2, '#e2d6c0', T + .003); }
    for (let i = 0; i < 10; i++) for (const v of [-.45, -.85]) { const [x, z] = P(-2.2 + i * .5 + (v < -.6 ? .25 : 0), v); if (!inF(x, z, .12) || hits(busy, x, z, .02)) continue; if (r() < .6) laurel(b, x, z, 1.35, r); else jacaranda(b, x, z, 1.1, r); busy.push({ x, z, r: .12 }); }
    for (let i = 0; i < 6; i++) { const [x, z] = P(-1.9 + i * .75, -.2); if (!inF(x, z, .1) || hits(busy, x, z, -.03)) continue; banca(b, x, z, -A); person(b, x, z, i, .02); b.shape('cyl6', V(x + .15, T, z), V(.008, .3, .008), C('#2a2a2a')); b.shape('oct1', V(x + .15, T + .31, z), V(.024, .032, .024), C('#f6eccc')); }
    for (const u of [-.9, 1.1]) { const [x, z] = P(u, -.65); if (!inF(x, z, .2)) continue; b.shape('cyl12', V(x, T, z), V(.16, .05, .16), C(ROSA2)); b.shape('cyl12', V(x, T + .002, z), V(.13, .052, .13), C('#7cc4d0')); b.shape('cyl6', V(x, T, z), V(.02, .12, .02), C(ROSA)); busy.push({ x, z, r: .18 }); }
    // la gente bajo los arcos, los que corren, el globero y los puestos
    for (let k = 0; k < 6; k++) { const [x, z] = P(-2 + k * .7, .02); person(b, x, z, k + 1); }
    for (const [u, v, k] of [[-.4, -.3, 2], [.9, -.3, 4]]) { const [x, z] = P(u, v); if (hits(busy, x, z)) continue; stall(b, x, z, -A, COLOR[k]); person(b, x, z - .1, k); busy.push({ x, z, r: .13 }); }
    { const [x, z] = P(.3, -.35); globero(b, r, x, z); }
    gente(b, r, 24, () => { const u = -2.2 + r() * 4.4, v = -1.0 + r() * 1.05, [x, z] = P(u, v); return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    // las casonas de cantera, sueltas en las orillas
    suelto(b, r, busy, (x, z) => V2(x, z) > .85 || V2(x, z) < -1.15, (x, z) => { if (r() < .55) casa(b, r, x, z, -A + (V2(x, z) > 0 ? Math.PI : 0), { col: r() < .55 ? ROSA : null, h: .2 + r() * .08, w: .3 }); else parkTree(b, x, z, 1, r); }, { keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Mina El Edén =====================
  // La boca del socavón manda: el arco de piedra labrada metido en la ladera del cerro del Grillo, con su letrero y
  // la oscuridad adentro, y el trenecito de vagones abiertos con la gente con casco que entra (se mueve); el
  // castillete de fierro con su malacate, los edificios viejos de la mina, las vagonetas con mineral y los
  // terreros; la estatua del minero; la gente formada para entrar; el cerro con su matorral.
  function eden7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11540);
    const W = cunas(FLOWER7, lado(FLOWER7, MONTE, (x, z) => z > -.4 && Math.abs(x) < 1.3 ? 'grass' : z < -.4 ? 'forest' : 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => MONTE(k)), 11540, W.piso);
    const busy = [];
    // el cerro del Grillo al norte, con la boca
    const hy = lomas(b, [[-.2, -1.75, 1.6, .95, 1.0, '#b4987c'], [1.5, -.95, .75, .7, .55, '#bca488'], [-1.6, -.85, .7, .65, .5, '#b8a080']]);
    const BX = -.25, BZ = -.95, BW = .66, BH = .62;
    b.shape('box', V(BX, T - .02, BZ - .06), V(BW, BH, .24), C('#a8907a'));
    for (let k = 0; k < 6; k++) for (let j = 0; j < 5; j++) if (r() < .4) b.shape('box', V(BX - BW / 2 + .06 + k * .11, T + .04 + j * .11, BZ + .062), V(.1, .09, .006), C(ROCA[(k + j) & 3]));
    b.shape('box', V(BX, T - .02, BZ + .066), V(.3, .34, .01), C('#141210')); b.shape('cyl12', V(BX, T + .32, BZ + .066), V(.15, .01, .15), C('#141210'), { rot: E(Math.PI / 2, 0, 0) });
    for (let k = 0; k < 9; k++) { const a = Math.PI * k / 8; b.shape('box', V(BX + Math.cos(a) * .19, T + .32 + Math.sin(a) * .19, BZ + .07), V(.07, .05, .02), C(ROSAC), { rot: E(0, 0, a - Math.PI / 2) }); }
    b.shape('box', V(BX, T + .55, BZ + .07), V(.42, .07, .01), C('#3a2a1e')); for (let k = 0; k < 7; k++) b.shape('box', V(BX - .15 + k * .05, T + .555, BZ + .076), V(.03, .04, .003), C('#f2c230'));
    busy.push({ x: BX, z: BZ, r: .4 });
    // la vía que sale de la boca y da la vuelta
    const VIA = [[BX, BZ + .1], [BX, .2], [BX + .25, .7], [BX + .9, .85], [BX + 1.4, .55]];
    for (let i = 0; i < VIA.length - 1; i++) { const [x0, z0] = VIA[i], [x1, z1] = VIA[i + 1], L = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0); for (let k = 0; k <= L / .07; k++) { const f = k * .07 / L; b.shape('box', V(x0 + (x1 - x0) * f, T, z0 + (z1 - z0) * f), V(.025, .01, .12), C('#6e5238'), { rot: E(0, a, 0) }); } for (const sd of [-1, 1]) { const nx = -(z1 - z0) / L * .035 * sd, nz = (x1 - x0) / L * .035 * sd; seg(b, x0 + nx, z0 + nz, x1 + nx, z1 + nz, .01, .014, '#5a5a5a', T + .008); } busyLine(busy, x0, z0, x1, z1, .12); }
    // el castillete de fierro con su malacate
    { const x = 1.1, z = -.25; headframe(b, x, T, z, 2.2, 0); b.shape('box', V(x + .35, T, z + .05), V(.3, .2, .24), C('#9a6a4a')); b.gable(x + .35, T + .2, z + .05, .34, .28, .1, C('#6a6a6a')); busy.push({ x, z, r: .3 }, { x: x + .35, z: z + .05, r: .2 }); }
    // los edificios viejos de la mina, las vagonetas y los terreros
    for (const [x, z, a] of [[-1.35, .25, .2], [-1.45, .75, -.1]]) { if (!inF(x, z, .2)) continue; b.shape('box', V(x, T, z), V(.4, .22, .28), C(PIEDRA[Math.floor(r() * 4)]), { rot: E(0, a, 0) }); b.gable(x, T + .22, z, .44, .32, .1, C('#7a5a4a'), a); b.shape('box', V(x + .202, T, z), V(.006, .12, .06), C('#4a3428'), { rot: E(0, a, 0) }); busy.push({ x, z, r: .26 }); }
    for (const [x, z] of [[.55, .2], [.75, .35]]) { b.shape('box', V(x, T + .02, z), V(.1, .06, .07), C('#5a5a5a')); b.shape('ico1', V(x, T + .08, z), V(.045, .025, .03), C('#7a6a5a')); busy.push({ x, z, r: .08 }); }
    for (const [x, z, s] of [[1.6, .3, .25], [1.5, .7, .18]]) { if (!inF(x, z, .15)) continue; b.shape('cone8', V(x, T, z), V(s, s * .7, s), C('#9a8a78')); busy.push({ x, z, r: s }); }
    // la estatua del minero y la gente formada con su casco
    { const x = .45, z = 1.3; b.shape('box', V(x, T, z), V(.16, .18, .16), C(ROSA2)); b.shape('cyl6', V(x, T + .18, z), V(.03, .16, .03), C(BRONCE)); b.shape('oct1', V(x, T + .37, z), V(.028, .03, .028), C(BRONCE)); bar(b, V(x + .02, T + .3, z), V(x + .08, T + .4, z + .02), .01, BRONCE); busy.push({ x, z, r: .12 }); }
    for (let k = 0; k < 10; k++) { const x = BX - .22 - (k % 2) * .06, z = -.45 + k * .1; person(b, x, z, k); b.shape('cyl12', V(x, T + .06, z), V(.016, .01, .016), C('#f2c230')); }
    gente(b, r, 14, () => { const x = -1.1 + r() * 2.2, z = .4 + r() * 1.5; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => at(x, z) === 'forest' || (z < -.3 && Math.abs(x - BX) > .45), { at, keep: .6, y: (x, z) => T + hy(x, z) });
    g.add(mesh(b));
    // el trenecito con la gente con casco: sale de la boca y vuelve a entrar
    const tb = new Builder();
    tb.shape('box', V(0, T + .01, 0), V(.09, .08, .16), C('#2f6a3a')); tb.shape('box', V(0, T + .09, -.02), V(.08, .02, .1), C('#2a2a2a'));
    for (let k = 1; k < 4; k++) { tb.shape('box', V(0, T + .01, -k * .19), V(.09, .05, .16), C('#c8352e')); for (let m = 0; m < 2; m++) { tb.shape('oct1', V(-.02 + m * .04, T + .08, -k * .19), V(.013, .013, .013), C('#c9926a')); tb.shape('cyl12', V(-.02 + m * .04, T + .09, -k * .19), V(.015, .008, .015), C('#f2c230')); } }
    const tren = mesh(tb); g.add(tren);
    g.userData.update = t => { const u = (t * .05) % 1, f = u < .5 ? u * 2 : 2 - u * 2; tren.position.set(BX, 0, BZ - .25 + f * 1.35); };
    g.userData.update(0);
    return g;
  }

  // ===================== La Quemada =====================
  // El Salón de las Columnas manda: la sala de muros gruesos de laja con sus once columnas redondas y altas de
  // piedra; a su lado la Pirámide Votiva, angosta y empinada; el juego de pelota en forma de I; las terrazas de muros
  // de piedra que suben por la ladera del cerro hasta la ciudadela, con la escalinata; los visitantes con su guía;
  // el semidesierto con órganos, nopales y yucas.
  function quemada7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11550);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, (x, z) => z > -.5 && Math.abs(x) < 1.4 ? 'grass' : 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 11550, W.piso);
    const busy = [], LAJA = ['#a89a86', '#9a8c78', '#b4a692', '#8e806c'];
    // el cerro al norte con sus terrazas de muros de laja
    const hy = lomas(b, [[.1, -1.8, 1.6, .95, .95, '#b8a688'], [-1.5, -.9, .7, .6, .45, '#bca888']]);
    for (let i = 0; i < 4; i++) { const z = -.95 - i * .26; for (let x = -1.3 + i * .15; x < 1.4 - i * .15; x += .16) { if (!inF(x, z, .05)) continue; const y = T + hy(x, z + .1); b.shape('box', V(x, y - .06, z), V(.17, .1, .05), C(LAJA[(i + Math.round(x * 6)) & 3])); } }
    // la ciudadela arriba: muro, plataforma y su escalinata
    { const x = .2, z = -2.0, y = T + hy(x, z) - .04; b.shape('box', V(x, y, z), V(.6, .12, .32), C(LAJA[2])); b.shape('box', V(x, y + .12, z), V(.36, .1, .2), C(LAJA[0])); escalones(b, .2, -.9, T + hy(.2, -.85), .2, -1.75, y + .1, .14, LAJA[2]); busy.push({ x, z, r: .35 }); busyLine(busy, .2, -.9, .2, -1.75, .1); }
    // el Salón de las Columnas: muros gruesos y once columnas altas
    const SX = -.55, SZ = .1, SW = 1.05, SD = .8;
    for (const [x0, z0, x1, z1] of [[SX - SW / 2, SZ - SD / 2, SX + SW / 2, SZ - SD / 2], [SX - SW / 2, SZ - SD / 2, SX - SW / 2, SZ + SD / 2], [SX + SW / 2, SZ - SD / 2, SX + SW / 2, SZ + SD / 2], [SX - SW / 2, SZ + SD / 2, SX - .1, SZ + SD / 2], [SX + .1, SZ + SD / 2, SX + SW / 2, SZ + SD / 2]]) { seg(b, x0, z0, x1, z1, .13, .26, LAJA[1]); seg(b, x0, z0, x1, z1, .14, .02, LAJA[3], T + .26); }
    for (let k = 0; k < 11; k++) { const x = SX - SW / 2 + .14 + (k % 4) * (SW - .28) / 3, z = SZ - SD / 2 + .16 + Math.floor(k / 4) * (SD - .32) / 2; if (k === 9) continue; b.shape('cyl12', V(x, T, z), V(.06, .62, .06), C(LAJA[k & 3])); b.shape('cyl12', V(x, T + .62, z), V(.065, .02, .065), C(LAJA[(k + 1) & 3])); for (let j = 0; j < 4; j++) b.shape('cyl12', V(x, T + .1 + j * .14, z), V(.063, .01, .063), C(LAJA[(k + j + 2) & 3])); }
    b.shape('box', V(SX, T + .001, SZ), V(SW - .1, .006, SD - .1), C('#c8b89a'));
    busy.push({ x: SX, z: SZ, r: .62 });
    // la Pirámide Votiva, angosta y empinada
    { const x = .55, z = -.3; let y = T, w = .4; for (let i = 0; i < 6; i++) { b.shape('frustum4', V(x, y, z), V(w, .14, w), C(LAJA[i & 3])); y += .14; w *= .82; } escalones(b, x, z + .3, T, x, z + .05, y - .02, .1, LAJA[2]); busy.push({ x, z, r: .32 }); }
    // el juego de pelota en forma de I
    { const x = .75, z = .75, a = .2; b.shape('box', V(x, T + .002, z), V(.22, .006, .7), C('#d8c8a8'), { rot: E(0, a, 0) }); for (const sd of [-1, 1]) { b.shape('box', V(x + Math.cos(a) * sd * .17, T, z - Math.sin(a) * sd * .17), V(.12, .12, .62), C(LAJA[1]), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.sin(a) * sd * .4, T, z + Math.cos(a) * sd * .4), V(.5, .1, .12), C(LAJA[2]), { rot: E(0, a, 0) }); } busy.push({ x, z, r: .45 }); }
    // los visitantes con su guía y el sendero
    strip(b, -.2, 2.4, -.15, SZ + SD / 2 + .05, .18, '#d8c8a4', T + .004); busyLine(busy, -.2, 2.4, -.15, SZ + SD / 2 + .05, .1);
    { const x = -.05, z = .9; person(b, x, z, 0); b.shape('cyl12', V(x, T + .065, z), V(.03, .006, .03), C('#c8a050')); for (let k = 0; k < 6; k++) person(b, x - .2 + (k % 3) * .08, z + .08 + Math.floor(k / 3) * .08, k + 1); }
    for (let k = 0; k < 4; k++) person(b, SX - .3 + k * .2, SZ + (k % 2) * .15, k + 2);
    gente(b, r, 10, () => { const x = -1.2 + r() * 2.4, z = .5 + r() * 1.6; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => at(x, z) === 'desert' || (r() < .25 && !hits(busy, x, z, .08)), { at, keep: .6, y: (x, z) => T + hy(x, z) });
    g.add(mesh(b));
    return g;
  }

  // ===================== Teatro Hinojosa (Jerez) =====================
  // El teatro y el kiosko mandan: el Teatro Hinojosa de cantera, chiquito y elegante, con su fachada de pilastras,
  // el frontón y la herrería, frente al jardín Rafael Páez con su kiosko morisco de fierro de colores con cúpula de
  // bulbo; la parroquia de la Inmaculada con su torre; los portales con la gente; los charros a caballo, el tamborazo
  // tocando en la esquina, la gente en las bancas.
  function jerez7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11560);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 11560, W.piso);
    const busy = [];
    // el teatro: cuerpo, fachada de pilastras, frontón, herrería, la sala detrás
    const TX = -.65, TZ = -1.15, TW = .75, TD = .75, TH = .52, FZ = TZ + TD / 2;
    b.shape('box', V(TX, T, TZ), V(TW, TH, TD), C(ROSAC)); b.shape('box', V(TX, T + TH, TZ), V(TW + .03, .03, TD + .03), C(ROSA2)); b.shape('box', V(TX, T + TH + .03, TZ - .12), V(TW - .15, .12, TD - .35), C('#9aa0a6'));
    for (const u of [-.42, -.14, .14, .42]) { b.shape('box', V(TX + u * TW, T, FZ + .02), V(.05, TH, .04), C(ROSA)); b.shape('box', V(TX + u * TW, T + TH - .03, FZ + .03), V(.07, .03, .05), C(ROSA2)); }
    for (const u of [-.28, 0, .28]) { b.shape('box', V(TX + u * TW, T + .02, FZ + .005), V(.1, .2, .006), C('#4a3428')); b.shape('cyl12', V(TX + u * TW, T + .22, FZ + .005), V(.05, .004, .05), C('#4a3428'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(TX + u * TW, T + .32, FZ + .005), V(.08, .12, .006), C('#5f7385')); b.shape('box', V(TX + u * TW, T + .29, FZ + .03), V(.11, .012, .05), C('#2a2a2a')); }
    b.shape('box', V(TX, T + TH + .03, FZ - .02), V(TW * .6, .08, .06), C(ROSAC)); b.shape('box', V(TX, T + TH + .11, FZ - .02), V(TW * .35, .06, .06), C(ROSAC)); b.shape('cyl12', V(TX, T + TH + .09, FZ + .015), V(.04, .004, .04), C('#fbf6ec'), { rot: E(Math.PI / 2, 0, 0) });
    for (let k = 0; k < 4; k++) b.shape('box', V(TX - .3 + k * .2, T + TH + .04, FZ + .015), V(.06, .04, .003), C('#f2c230'));
    busy.push({ x: TX, z: TZ, r: .5 }); busyLine(busy, TX - TW / 2, FZ, TX + TW / 2, FZ, .12);
    // la parroquia con su torre, al oriente
    iglesia(b, .95, -1.2, { w: .36, l: .7, h: .3, col: '#f0e0c8', trim: ROSA2, front: ROSAC, dome: '#d8b098', towers: 1, th: .85, tw: .14, r });
    busy.push({ x: .95, z: -1.25, r: .45 }, { x: .95, z: -.8, r: .22 });
    // el jardín con su kiosko morisco de colores y cúpula de bulbo
    losas(b, (x, z) => z > -.6 && z < 1.3 && Math.abs(x) < 1.35);
    const KX = .0, KZ = .35;
    b.shape('cyl12', V(KX, T, KZ), V(.36, .09, .36), C('#e8dcc4')); b.shape('cyl12', V(KX, T + .09, KZ), V(.37, .01, .37), C(ROSA2));
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283, a2 = (k + 1) / 8 * 6.283; b.shape('cyl6', V(KX + Math.cos(a) * .3, T + .09, KZ + Math.sin(a) * .3), V(.012, .3, .012), C('#2f6a6a')); for (let m = 0; m <= 6; m++) { const t = m / 6, aa = a + (a2 - a) * t; b.shape('box', V(KX + Math.cos(aa) * .3, T + .32 + Math.sin(t * Math.PI) * .06, KZ + Math.sin(aa) * .3), V(.03, .015, .015), C(k % 2 ? '#c8352e' : '#f2c230'), { rot: E(0, -aa + Math.PI / 2, 0) }); } b.shape('box', V(KX + Math.cos(a + .39) * .3, T + .1, KZ + Math.sin(a + .39) * .3), V(.2, .05, .006), C('#2f6a6a'), { rot: E(0, -a - .39 + Math.PI / 2, 0) }); }
    b.shape('cyl12', V(KX, T + .39, KZ), V(.36, .03, .36), C('#2f6a6a'));
    b.shape('ico2', V(KX, T + .42, KZ), V(.22, .26, .22), C('#3a8a7a')); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; bar(b, V(KX + Math.cos(a) * .22, T + .43, KZ + Math.sin(a) * .22), V(KX, T + .7, KZ), .008, '#f2c230'); }
    b.shape('cone6', V(KX, T + .66, KZ), V(.04, .14, .04), C('#f2c230'));
    for (let k = 0; k < 5; k++) person(b, KX - .16 + k * .08, KZ + (k % 2) * .08, k, .1);
    busy.push({ x: KX, z: KZ, r: .42 });
    for (const [x, z] of [[-.8, -.3], [.8, -.3], [-.9, .9], [.9, .9], [-.55, 1.15], [.55, 1.15]]) { if (!inF(x, z, .15) || hits(busy, x, z, .05)) continue; laurel(b, x, z, 1.25, r); busy.push({ x, z, r: .12 }); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + .5, x = KX + Math.cos(a) * .62, z = KZ + Math.sin(a) * .55; if (hits(busy, x, z, -.03)) continue; banca(b, x, z, -a + Math.PI / 2); person(b, x, z, k, .02); }
    // los portales al poniente
    for (let k = 0; k < 3; k++) { const z = -.35 + k * .45, x = -1.7; b.shape('box', V(x, T, z), V(.32, .32, .42), C(CASAS[(k * 3 + 1) % 8])); b.shape('box', V(x, T + .32, z), V(.34, .02, .44), C(ROSA2)); busy.push({ x, z, r: .26 }); }
    arcos(b, -1.5, -.6, -1.5, .7, 6, .22, ROSA, true);
    // los charros a caballo, el tamborazo y la gente
    for (const [x, z, a, col, j] of [[1.3, .1, -1.8, '#5a3a2a', 0], [1.45, .45, -1.6, '#c8a070', 4]]) { caballo(b, x, z, a, { col, jinete: j }); b.shape('cyl12', V(x, T + .165, z), V(.035, .006, .035), C('#e8d8b0')); busy.push({ x, z, r: .12 }); }
    { const x = .95, z = 1.55; for (let k = 0; k < 6; k++) { const px = x + (k % 3) * .09, pz = z + Math.floor(k / 3) * .09; person(b, px, pz, 0); b.shape(k === 0 ? 'cyl12' : 'cone4', V(px + .02, T + .05, pz + .03), V(k === 0 ? .04 : .012, k === 0 ? .05 : .04, k === 0 ? .04 : .012), C(k === 0 ? '#c8352e' : '#c8a050'), k === 0 ? {} : { rot: E(1.2, 0, 0) }); } busy.push({ x: x + .09, z: z + .05, r: .17 }); }
    gente(b, r, 24, () => { const x = -1.3 + r() * 2.6, z = -.5 + r() * 2.4; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    suelto(b, r, busy, (x, z) => z > 1.45 || (z < -.6 && Math.abs(x - .15) > .95 && x > -.1) || (x > 1.6), (x, z) => { if (r() < .5) casa(b, r, x, z, Math.atan2(-x, -z), { col: r() < .4 ? ROSAC : null }); else jacaranda(b, x, z, 1, r); }, { keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Plaza de toros bajo el acueducto (Quinta Real) =====================
  // La plaza vieja manda: el ruedo redondo de piedra de San Pedro, con sus tendidos de cantera en escalones y los
  // cuartos del hotel abiertos bajo ellos, el ruedo hecho jardín con su pasto, su fuente y las mesas del restaurante
  // con sombrillas; los arcos altos del acueducto pasando pegados a un lado; la entrada con su portón y el valet,
  // los coches, las parejas paseando; las jardineras y los árboles.
  function quintareal7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11570);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 11570, W.piso);
    const busy = [], X = -.15, Z = .05, R0 = .55, N = 5;
    // los tendidos en anillo: escalones de cantera, el muro de afuera en tramos, las ventanas de los cuartos
    const RT = R0 + .1 + N * .1, HM = .1 + N * .05;
    for (let i = N - 1; i >= 0; i--) { const rr = R0 + .1 + (i + 1) * .1; for (let k = 0; k < 28; k++) { const a = (k + .5) / 28 * 6.283; b.shape('box', V(X + Math.cos(a) * (rr - .05), T, Z + Math.sin(a) * (rr - .05)), V(6.283 * rr / 28 + .01, .1 + (i + 1) * .05, .1), C(i % 2 ? ROSAC : ROSA), { rot: E(0, -a + Math.PI / 2, 0) }); } }
    for (let k = 0; k < 28; k++) { const a = (k + .5) / 28 * 6.283, R = E(0, -a + Math.PI / 2, 0); b.shape('box', V(X + Math.cos(a) * (RT + .03), T, Z + Math.sin(a) * (RT + .03)), V(6.283 * RT / 28 + .015, HM + .04, .06), C(ROSA2), { rot: R }); if (k % 2) { b.shape('box', V(X + Math.cos(a) * (RT + .062), T + .1, Z + Math.sin(a) * (RT + .062)), V(.06, .12, .006), C('#5f7385'), { rot: R }); b.shape('cyl12', V(X + Math.cos(a) * (RT + .062), T + .22, Z + Math.sin(a) * (RT + .062)), V(.03, .006, .03), C('#5f7385'), { rot: E(Math.PI / 2, 0, a - Math.PI / 2) }); } }
    // el ruedo hecho jardín, la fuente y las mesas con sombrillas
    b.shape('cyl12', V(X, T, Z), V(R0 + .1, .02, R0 + .1), C('#d8c8a8')); b.shape('cyl12', V(X, T + .002, Z), V(R0, .022, R0), C('#7aae58'));
    b.shape('cyl12', V(X, T, Z), V(.14, .06, .14), C(ROSA2)); b.shape('cyl12', V(X, T + .002, Z), V(.11, .062, .11), C('#7cc4d0')); b.shape('cyl6', V(X, T, Z), V(.02, .13, .02), C(ROSA));
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + .3, x = X + Math.cos(a) * .36, z = Z + Math.sin(a) * .36; b.shape('cyl12', V(x, T + .055, z), V(.05, .008, .05), C('#fbf6ec')); b.shape('cyl6', V(x, T, z), V(.006, .055, .006), C('#6a6a6a')); b.shape('cyl6', V(x, T + .06, z), V(.004, .12, .004), C('#6a6a6a')); b.shape('cone8', V(x, T + .17, z), V(.1, .04, .1), C(k % 2 ? '#f2efe6' : '#c8352e')); for (const e of [-1, 1]) person(b, x + Math.cos(a + 1.6) * e * .07, z + Math.sin(a + 1.6) * e * .07, k + e + 2, .02); }
    for (let k = 0; k < 4; k++) { const a = k / 4 * 6.283 + .8; person(b, X + Math.cos(a) * (R0 + .05), Z + Math.sin(a) * (R0 + .05), 0, .02); }
    busy.push({ x: X, z: Z, r: RT + .08 });
    // el acueducto pasando pegado, con sus arcos altos
    const AZ = Z - RT - .3, AH = .8;
    for (let i = 0; i <= 13; i++) { const x = -2.5 + i * .36, z = AZ - x * .06; if (!inF(x, z, .05)) continue; b.shape('box', V(x, T, z), V(.09, AH, .13), C(ROSA)); b.shape('box', V(x, T, z), V(.12, .14, .17), C(ROSA2)); busy.push({ x, z, r: .1 }); }
    for (let i = 0; i < 13; i++) { const x0 = -2.5 + i * .36, x1 = x0 + .36, z0 = AZ - x0 * .06, z1 = AZ - x1 * .06; if (!inF(x0, z0, .05) || !inF(x1, z1, .05)) continue; for (let k = 0; k <= 6; k++) { const a = Math.PI * k / 6, x = (x0 + x1) / 2 - Math.cos(a) * .135, z = AZ - x * .06; b.shape('box', V(x, T + AH - .12 + Math.sin(a) * .11, z), V(.05, .03, .13), C(ROSAC), { rot: E(0, .06, a - Math.PI / 2) }); } seg(b, x0, z0, x1, z1, .13, .1, ROSA, T + AH); seg(b, x0, z0, x1, z1, .15, .02, ROSA2, T + AH + .1); }
    // la entrada con su portón, el valet, los coches y las parejas
    const EZ = Z + RT + .08;
    b.shape('box', V(X, T, EZ), V(.5, .42, .12), C(ROSA)); b.shape('box', V(X, T, EZ + .062), V(.18, .26, .006), C('#5a3a2a')); b.shape('cyl12', V(X, T + .26, EZ + .062), V(.09, .006, .09), C('#5a3a2a'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(X, T + .42, EZ), V(.54, .03, .14), C(ROSA2)); for (const sd of [-1, 1]) { b.shape('cyl12', V(X + sd * .3, T, EZ + .12), V(.04, .02, .04), C('#6a5040')); b.shape('oct1', V(X + sd * .3, T + .06, EZ + .12), V(.05, .05, .05), C('#4f8a3e')); }
    person(b, X + .1, EZ + .2, 0); busy.push({ x: X, z: EZ, r: .3 });
    for (const [x, z, k] of [[.55, 1.75, 0], [.85, 1.6, 5], [-.75, 1.8, 1]]) if (inF(x, z, .1)) { b.shape('box', V(x, T + .006, z), V(.15, .04, .08), C(COLOR[k])); b.shape('box', V(x, T + .046, z), V(.08, .03, .07), C('#cfe0ea')); busy.push({ x, z, r: .1 }); }
    // jardineras, árboles y la gente
    for (const [x, z] of [[1.25, -.35], [1.4, .45], [-1.55, .55], [1.2, 1.15], [-1.3, 1.3]]) { if (!inF(x, z, .2) || hits(busy, x, z, .05)) continue; bed(b, x, z, .3, .3); laurel(b, x, z, 1.3, r); busy.push({ x, z, r: .24 }); }
    gente(b, r, 18, () => { const x = -1.8 + r() * 3.6, z = -1.4 + r() * 3.6; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    suelto(b, r, busy, (x, z) => z < AZ - .2 || Math.abs(x - X) > 1.5, (x, z) => { if (r() < .45) casa(b, r, x, z, Math.atan2(-x, -z), { col: r() < .5 ? ROSA : null }); else parkTree(b, x, z, 1, r); }, { keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Santuario de Plateros =====================
  // El santuario manda: el templo de cantera con su torre alta y su cúpula, la portada con el nicho del Santo Niño
  // de Atocha; el atrio lleno de peregrinos —los que llegan de rodillas por el pasillo, la fila larga que entra, los
  // de mochila y bordón, los danzantes—; las calles de puestos con toldos de colores de milagritos, veladoras,
  // juguetes y dulces; los camiones de los peregrinos estacionados; el pueblo del semidesierto alrededor.
  function plateros7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11580);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 11580, W.piso);
    const busy = [], SX = .0, SZ = -1.25, SW = .56, SL = 1.0, SH = .42, FZ = SZ + SL / 2;
    // el templo: nave, portada con el nicho, torre alta y cúpula
    b.shape('box', V(SX, T, SZ), V(SW, SH, SL), C(ROSAC)); b.shape('box', V(SX, T + SH, SZ), V(SW + .03, .03, SL + .03), C(ROSA2));
    b.shape('box', V(SX, T, FZ), V(SW + .04, SH * 1.35, .05), C(ROSA)); b.shape('box', V(SX, T + SH * 1.35, FZ), V(.22, .1, .05), C(ROSA)); b.shape('box', V(SX, T, FZ + .027), V(.14, .22, .006), C('#4a3428')); b.shape('cyl12', V(SX, T + .22, FZ + .027), V(.07, .006, .07), C('#4a3428'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(SX, T + .36, FZ + .028), V(.09, .13, .006), C(OSCURO)); b.shape('cyl6', V(SX, T + .37, FZ + .034), V(.016, .07, .016), C('#3a5aa8')); b.shape('oct1', V(SX, T + .45, FZ + .034), V(.014, .014, .014), C('#c9926a')); b.shape('cyl12', V(SX, T + .47, FZ + .034), V(.022, .004, .022), C('#e8c860'));
    torre(b, SX + SW / 2 + .06, FZ - .1, { w: .24, h1: SH + .3 });
    { const DZ = SZ - .15; b.shape('cyl12', V(SX, T + SH, DZ), V(.2, .14, .2), C(ROSAC)); b.shape('ico2', V(SX, T + SH + .14, DZ), V(.2, .23, .2), C('#e8c070')); b.shape('cyl12', V(SX, T + SH + .35, DZ), V(.045, .07, .045), C(ROSAC)); b.shape('ico1', V(SX, T + SH + .44, DZ), V(.045, .045, .045), C('#e8c070')); }
    busy.push({ x: SX, z: SZ, r: .55 }, { x: SX + .3, z: FZ, r: .2 });
    // el atrio con los peregrinos: el pasillo de rodillas, la fila, los de bordón, los danzantes
    const A1 = FZ + 1.0; losas(b, (x, z) => z > FZ && z < A1 && Math.abs(x) < 1.0);
    for (const sd of [-1, 1]) { seg(b, sd * 1.0, FZ, sd * 1.0, A1, .05, .1, ROSA2); seg(b, sd * 1.0, A1, sd * .2, A1, .05, .1, ROSA2); }
    strip(b, SX, FZ + .05, SX, A1 + .6, .1, '#c8a878', T + .006);
    for (let k = 0; k < 6; k++) { const z = FZ + .25 + k * .18, x = SX + (k % 2 ? .03 : -.03); person(b, x, z, k, -.03); }
    for (let k = 0; k < 14; k++) { const x = SX - .25 - (k % 2) * .06, z = FZ + .12 + k * .065; person(b, x, z, k + 1); }
    for (let k = 0; k < 5; k++) { const x = .5 + (k % 3) * .1, z = FZ + .3 + Math.floor(k / 3) * .14; person(b, x, z, k + 2); b.shape('box', V(x, T + .03, z - .015), V(.025, .035, .015), C(COLOR[k])); bar(b, V(x + .02, T, z), V(x + .025, T + .12, z), .004, '#8a6a48'); }
    { const x = -.6, z = FZ + .55; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283, px = x + Math.cos(a) * .17, pz = z + Math.sin(a) * .14; person(b, px, pz, k % 2 ? 0 : 4); b.shape('cone6', V(px, T + .065, pz), V(.022, .05, .022), C(COLOR[k % 5])); } busy.push({ x, z, r: .22 }); }
    busyLine(busy, -1.0, (FZ + A1) / 2, 1.0, (FZ + A1) / 2, .35);
    // las calles de puestos con toldos de colores
    const puesto = (x, z, a, k) => { stall(b, x, z, a, COLOR[k % 7]); for (let m = 0; m < 4; m++) b.shape('box', V(x + Math.cos(a) * (m - 1.5) * .022, T + .055, z - Math.sin(a) * (m - 1.5) * .022), V(.016, .02, .016), C(['#e8c860', '#fbf6ec', '#e8433a', '#2fa3d9'][(m + k) & 3])); person(b, x + Math.sin(a) * .1, z + Math.cos(a) * .1, k); busy.push({ x, z, r: .12 }); };
    for (let k = 0; k < 7; k++) for (const sd of [-1, 1]) { const x = sd * (.28 + (k % 2) * .02), z = A1 + .25 + k * .22; if (inF(x, z, .12)) puesto(x, z, sd > 0 ? -Math.PI / 2 : Math.PI / 2, k + (sd > 0 ? 2 : 0)); }
    for (let k = 0; k < 5; k++) for (const sd of [-1, 1]) { const x = sd * (1.25 + k * .22), z = A1 + .05; if (inF(x, z, .12)) puesto(x, z, 0, k + 3); }
    gente(b, r, 24, () => { const x = (r() - .5) * .4, z = A1 + .1 + r() * 1.6; return hits(busy, x, z, .005) || !inF(x, z, .15) ? null : [x, z]; });
    // los camiones de los peregrinos
    for (const [x, z] of [[-1.55, -.15], [-1.6, .3], [1.6, -.1]]) { if (!inF(x, z, .2)) continue; b.shape('box', V(x, T + .02, z), V(.36, .14, .13), C('#f2efe6')); b.shape('box', V(x, T + .08, z), V(.37, .04, .132), C('#5f7385')); b.shape('box', V(x, T + .04, z), V(.37, .02, .133), C(COLOR[Math.floor(Math.abs(x * 3))])); busy.push({ x, z, r: .22 }); }
    gente(b, r, 16, () => { const x = -1.8 + r() * 3.6, z = -.7 + r() * 2.8; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    suelto(b, r, busy, (x, z) => z < FZ - .1 && Math.abs(x) > .55, (x, z) => { if (r() < .55) casa(b, r, x, z, Math.atan2(-x, -z), { balcon: false, h: .16 }); else mezquite(b, r, x, z, 1.3); }, { keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Sierra de Órganos =====================
  // Las peñas mandan: los macizos de roca hechos de columnas altas y apretadas como tubos de órgano, de alturas
  // distintas, con sus grietas, repisas y matas; los pasillos de arena entre ellos; las cabañas de piedra del parque
  // con su humo, el campamento, el set viejo de las películas del oeste con su fachada de madera; los que escalan,
  // los caminantes y los jinetes; el semidesierto con yucas, nopales y magueyes.
  function organos7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11590);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, (x, z) => Math.hypot(x - .3, z - .9) < .7 ? 'grass' : 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 11590, W.piso);
    const busy = [], TUBO = ['#b49a80', '#a68c72', '#c0a68c', '#9a8068', '#b8a088'];
    // los macizos de tubos de órgano
    const macizo = (cx, cz, R, H) => { for (let x = cx - R; x <= cx + R; x += .085) for (let z = cz - R; z <= cz + R; z += .085) { const d = Math.hypot(x - cx, (z - cz) * 1.1) / R; if (d > 1 || !inF(x, z, .05)) continue; const h = H * (1 - d * d * .7) * (.75 + r() * .4); b.shape('cyl6', V(x + (r() - .5) * .02, T - .02, z + (r() - .5) * .02), V(.05, h, .05), C(TUBO[Math.floor(r() * 5)])); if (r() < .3) b.shape('cone6', V(x, T - .02 + h, z), V(.05, .05, .05), C(TUBO[Math.floor(r() * 5)])); if (r() < .06) b.shape('oct1', V(x, T + h * (.3 + r() * .4), z + .05), V(.04, .03, .03), C('#6f8a4a')); } busy.push({ x: cx, z: cz, r: R + .05 }); };
    macizo(-.55, -1.2, .55, 1.05); macizo(.65, -1.35, .42, .85); macizo(1.45, -.55, .35, .7); macizo(-1.55, -.35, .38, .75); macizo(-1.25, 1.1, .3, .55); macizo(1.65, .95, .28, .5);
    // los que escalan con su cuerda
    { const x = -.55, z = -.62; bar(b, V(x, T + .85, z - .05), V(x + .02, T, z + .02), .003, '#e8433a'); person(b, x + .01, z + .03, 1, .4); person(b, x + .05, z + .1, 3); }
    // los pasillos de arena y los caminantes
    strip(b, -.1, 2.4, .1, -.5, .18, '#e0cca4', T + .004); strip(b, .1, -.5, 1.1, -.85, .14, '#e0cca4', T + .004);
    busyLine(busy, -.1, 2.4, .1, -.5, .1);
    for (let k = 0; k < 6; k++) { const z = 1.8 - k * .4, x = -.06 + z * -.06 + (k % 2 ? .07 : -.07); person(b, x, z, k + 1); b.shape('box', V(x, T + .04, z - .015), V(.025, .035, .015), C(COLOR[k])); }
    // las cabañas de piedra con su humo y el campamento
    for (const [x, z, a] of [[.85, .55, -.3], [1.2, 1.4, .2]]) { if (!inF(x, z, .2)) continue; b.shape('box', V(x, T, z), V(.34, .18, .26), C(PIEDRA[Math.floor(r() * 4)]), { rot: E(0, a, 0) }); b.gable(x, T + .18, z, .4, .32, .12, C('#7a5a3a'), a); b.shape('box', V(x + .12, T + .18, z - .06), V(.05, .14, .05), C('#8a7c66')); humo(b, r, x + .12, T + .34, z - .06, 3); busy.push({ x, z, r: .25 }); }
    { const x = .3, z = 1.0; for (const [dx, dz, a, col] of [[-.15, -.05, .4, '#f07a1a'], [.15, -.1, -.3, '#2f8a9a']]) b.gable(x + dx, T, z + dz, .15, .2, .12, C(col), a); b.shape('cyl12', V(x, T, z + .15), V(.03, .01, .03), C('#4a3a30')); b.shape('cone4', V(x, T + .01, z + .15), V(.02, .05, .02), C('#f28a1a')); for (let k = 0; k < 3; k++) person(b, x + Math.cos(k * 2.1) * .09, z + .15 + Math.sin(k * 2.1) * .09, k, -.015); busy.push({ x, z, r: .26 }); }
    // el set viejo de las películas del oeste
    { const x = -.85, z = .35; for (let k = 0; k < 3; k++) { const px = x - .3 + k * .3; b.shape('box', V(px, T, z), V(.26, .26 + (k % 2) * .08, .03), C(['#a8805a', '#c8a070', '#9a7050'][k])); b.shape('box', V(px, T + .05, z + .02), V(.06, .12, .006), C('#3a2a1e')); b.shape('box', V(px, T + .2, z + .02), V(.16, .04, .004), C('#e8dcc0')); b.shape('box', V(px, T + .15, z + .1), V(.28, .01, .16), C('#8a6a48')); for (const sd of [-1, 1]) b.shape('cyl6', V(px + sd * .12, T, z + .17), V(.008, .15, .008), C('#6a4a30')); } person(b, x, z + .3, 0); b.shape('cyl12', V(x, T + .065, z + .3), V(.03, .006, .03), C('#3a2a1e')); busy.push({ x, z: z + .08, r: .48 }); }
    // los jinetes
    for (const [x, z, a, col, j] of [[.55, 1.75, 2.8, '#8a5a3a', 2], [.75, 1.95, 2.9, '#c8a070', 4]]) if (inF(x, z, .15)) { caballo(b, x, z, a, { col, jinete: j }); busy.push({ x, z, r: .12 }); }
    gente(b, r, 8, () => { const x = -1 + r() * 2.2, z = -.3 + r() * 2; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .06), { at, keep: .65, step: .24 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Convento de Guadalupe =====================
  // El convento manda: el templo franciscano de cantera con su portada labrada, la torre y la cúpula; pegada a su
  // lado la Capilla de Nápoles con su cúpula dorada brillando; el convento con su claustro de dos pisos de arcos y el
  // jardín de naranjos en medio; enfrente el jardín Juárez con su fuente, bancas y laureles; la gente y los
  // visitantes del museo.
  function guadalupe7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11600);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 11600, W.piso);
    const busy = [], ORO = '#e8c050';
    // el templo con su portada labrada, la torre y la cúpula
    const SX = -.35, SZ = -1.1, SW = .58, SL = 1.15, SH = .46, FZ = SZ + SL / 2;
    b.shape('box', V(SX, T, SZ), V(SW, SH, SL), C(ROSAC)); b.shape('box', V(SX, T + SH, SZ), V(SW + .03, .03, SL + .03), C(ROSA2));
    b.shape('box', V(SX, T, FZ), V(SW + .02, SH * 1.35, .05), C(ROSA)); b.shape('box', V(SX, T + SH * 1.35, FZ), V(.22, .1, .05), C(ROSA));
    retablo(b, r, SX, SZ, { w: SW - .1, l: SL, h: SH * 1.08, relief: '#f0c4b2', leaf: '#c8846e', accent: '#f6dccc', saint: '#f8ece4' });
    torre(b, SX - SW / 2 - .06, FZ - .1, { w: .24, h1: SH + .22 });
    { const DZ = SZ - .2; b.shape('cyl12', V(SX, T + SH, DZ), V(.22, .14, .22), C(ROSAC)); b.shape('ico2', V(SX, T + SH + .14, DZ), V(.22, .25, .22), C('#c8b4a0')); b.shape('cyl12', V(SX, T + SH + .37, DZ), V(.05, .07, .05), C(ROSAC)); b.shape('ico1', V(SX, T + SH + .46, DZ), V(.05, .05, .05), C('#c8b4a0')); }
    // la Capilla de Nápoles con su cúpula dorada
    { const x = SX + SW / 2 + .2, z = SZ - .1; b.shape('box', V(x, T, z), V(.38, .4, .46), C(ROSAC)); b.shape('box', V(x, T + .4, z), V(.4, .03, .48), C(ROSA2)); b.shape('cyl12', V(x, T + .43, z), V(.16, .12, .16), C(ROSAC)); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; b.shape('box', V(x + Math.cos(a) * .162, T + .46, z + Math.sin(a) * .162), V(.04, .06, .006), C('#5f7385'), { rot: E(0, -a + Math.PI / 2, 0) }); } b.shape('ico2', V(x, T + .55, z), V(.16, .2, .16), C(ORO)); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; bar(b, V(x + Math.cos(a) * .16, T + .56, z + Math.sin(a) * .16), V(x, T + .76, z), .006, '#f6dc80'); } b.shape('cyl12', V(x, T + .74, z), V(.035, .06, .035), C(ORO)); b.shape('cone6', V(x, T + .8, z), V(.02, .08, .02), C(ORO)); busy.push({ x, z, r: .3 }); }
    busy.push({ x: SX, z: SZ, r: .6 }, { x: SX - .35, z: FZ, r: .2 });
    // el convento con su claustro de dos pisos y el jardín de naranjos
    const CX = 1.05, CZ = -.55, CW = .9, CD = .8;
    for (const [x0, z0, x1, z1] of [[CX - CW / 2, CZ - CD / 2, CX + CW / 2, CZ - CD / 2], [CX - CW / 2, CZ + CD / 2, CX + CW / 2, CZ + CD / 2], [CX + CW / 2, CZ - CD / 2, CX + CW / 2, CZ + CD / 2], [CX - CW / 2, CZ - CD / 2, CX - CW / 2, CZ + CD / 2]]) { seg(b, x0, z0, x1, z1, .18, .36, ROSAC); seg(b, x0, z0, x1, z1, .2, .03, ROSA2, T + .36); }
    for (const [x0, z0, x1, z1, fx, fz] of [[CX - CW / 2 + .12, CZ - CD / 2 + .12, CX + CW / 2 - .12, CZ - CD / 2 + .12], [CX - CW / 2 + .12, CZ + CD / 2 - .12, CX + CW / 2 - .12, CZ + CD / 2 - .12], [CX - CW / 2 + .12, CZ - CD / 2 + .12, CX - CW / 2 + .12, CZ + CD / 2 - .12], [CX + CW / 2 - .12, CZ - CD / 2 + .12, CX + CW / 2 - .12, CZ + CD / 2 - .12]]) { arcos(b, x0, z0, x1, z1, 4, .17, ROSA, false); arcos(b, x0, z0, x1, z1, 4, .15, ROSA, false, T + .19); }
    b.shape('box', V(CX, T + .002, CZ), V(CW - .3, .02, CD - .3), C('#7aae58')); for (const [dx, dz] of [[-.14, -.12], [.14, -.12], [-.14, .12], [.14, .12]]) { const o = b.role; b.role = 2.3; b.shape('trunk', V(CX + dx, T, CZ + dz), V(.012, .05, .012), C('#6a5038')); b.shape('oct1', V(CX + dx, T + .09, CZ + dz), V(.06, .055, .06), C('#4f8a3e')); for (let k = 0; k < 3; k++) b.shape('oct1', V(CX + dx + (r() - .5) * .08, T + .08 + r() * .04, CZ + dz + (r() - .5) * .08), V(.012, .012, .012), C('#f0902a')); b.role = o; }
    b.shape('cyl12', V(CX, T, CZ), V(.06, .05, .06), C(ROSA2));
    busy.push({ x: CX, z: CZ, r: .58 });
    // el atrio y el jardín Juárez: fuente, bancas, laureles
    losas(b, (x, z) => z > FZ + .02 && z < 1.4 && Math.abs(x) < 1.6);
    const JX = .0, JZ = .75; b.shape('cyl12', V(JX, T, JZ), V(.3, .06, .3), C(ROSA2)); b.shape('cyl12', V(JX, T + .002, JZ), V(.26, .062, .26), C('#7cc4d0')); b.shape('cyl12', V(JX, T, JZ), V(.05, .2, .05), C(ROSA)); b.shape('cyl12', V(JX, T + .2, JZ), V(.12, .025, .12), C(ROSA2)); busy.push({ x: JX, z: JZ, r: .34 });
    for (const [x, z] of [[-1.0, .4], [1.0, .45], [-.95, 1.2], [.95, 1.25], [-.45, 1.5], [.45, 1.55]]) { if (!inF(x, z, .15) || hits(busy, x, z, .05)) continue; laurel(b, x, z, 1.3, r); busy.push({ x, z, r: .12 }); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283, x = JX + Math.cos(a) * .55, z = JZ + Math.sin(a) * .45; if (hits(busy, x, z, -.03)) continue; banca(b, x, z, -a + Math.PI / 2); person(b, x, z, k, .02); }
    for (let k = 0; k < 6; k++) person(b, SX - .12 + (k % 3) * .1, FZ + .15 + Math.floor(k / 3) * .1, k);
    for (const [x, z, k] of [[-1.3, .0, 2], [1.35, .9, 4]]) { if (!inF(x, z, .15) || hits(busy, x, z)) continue; stall(b, x, z, 0, COLOR[k]); person(b, x, z - .1, k); busy.push({ x, z, r: .13 }); }
    globero(b, r, .35, .35);
    gente(b, r, 26, () => { const x = -1.5 + r() * 3, z = FZ + .1 + r() * 1.7; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    suelto(b, r, busy, (x, z) => z > 1.5 || (z < -1.0 && x > .5) || x < -1.3, (x, z) => { if (r() < .45) casa(b, r, x, z, Math.atan2(-x, -z), { col: r() < .5 ? ROSA : null }); else parkTree(b, x, z, 1, r); }, { keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Mercado González Ortega =====================
  // El mercado manda: el edificio porfiriano largo sobre la pendiente, abajo de cantera rosa con sus portales de
  // arcos y las tiendas, arriba la terraza con sus columnas de fierro, la cubierta de lámina y los barandales, con los
  // cafés y sus sombrillas; las escalinatas a los lados; enfrente la avenida empedrada con la callejoneada, los
  // puestos, la gente; al fondo las torres de la catedral.
  function mercado7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11610);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 11610, W.piso);
    const busy = [], MX = .0, MZ = -.55, ML = 2.2, MD = .6, H1 = .34, HIE = '#3a4a4a';
    // la planta baja de cantera con sus portales y tiendas
    b.shape('box', V(MX, T, MZ), V(ML, H1, MD), C(ROSA)); b.shape('box', V(MX, T + H1, MZ), V(ML + .04, .03, MD + .04), C(ROSA2));
    arcos(b, MX - ML / 2 + .04, MZ + MD / 2 + .05, MX + ML / 2 - .04, MZ + MD / 2 + .05, 12, H1 - .02, ROSAC, true);
    for (let k = 0; k < 12; k++) { const x = MX - ML / 2 + (k + .5) * ML / 12; b.shape('box', V(x, T + .04, MZ + MD / 2 + .003), V(.1, .04, .006), C(COLOR[k % 7])); }
    // la terraza de arriba: columnas de fierro, cubierta de lámina, barandal, cafés con sombrillas
    const Y2 = T + H1 + .03;
    for (let k = 0; k <= 12; k++) { const x = MX - ML / 2 + .05 + k * (ML - .1) / 12; for (const v of [-1, 1]) b.shape('cyl6', V(x, Y2, MZ + v * (MD / 2 - .05)), V(.01, .26, .01), C(HIE)); }
    b.shape('box', V(MX, Y2 + .26, MZ), V(ML + .02, .015, MD + .04), C('#7a8a8a'));
    for (const sd of [-1, 1]) b.shape('box', V(MX, Y2 + .275, MZ + sd * .15), V(ML - .1, .015, .32), C('#6a7a7a'), { rot: E(sd * .2, 0, 0) });
    seg(b, MX - ML / 2, MZ + MD / 2, MX + ML / 2, MZ + MD / 2, .012, .07, HIE, Y2);
    for (let k = 0; k < 5; k++) { const x = MX - .8 + k * .4; b.shape('cyl12', V(x, Y2 + .055, MZ + .1), V(.05, .008, .05), C('#fbf6ec')); for (const e of [-1, 1]) person(b, x + e * .07, MZ + .1, k + e + 2, Y2 - T + .01); }
    busy.push({ x: MX, z: MZ, r: .4 }); busyLine(busy, MX - ML / 2, MZ, MX + ML / 2, MZ, .4);
    // las escalinatas a los lados
    for (const sd of [-1, 1]) { escalones(b, MX + sd * (ML / 2 + .12), MZ + .45, T, MX + sd * (ML / 2 + .12), MZ - .15, Y2, .18, ROSAC); busy.push({ x: MX + sd * (ML / 2 + .12), z: MZ + .15, r: .15 }); }
    // al fondo, la catedral asomando
    { const x = .3, z = -1.7; b.shape('box', V(x, T, z), V(.5, .4, .5), C(ROSA)); for (const sd of [-1, 1]) torre(b, x + sd * .25, z + .2, { w: .16, h1: .45 }); b.shape('cyl12', V(x, T + .4, z - .05), V(.14, .1, .14), C(ROSA)); b.shape('ico2', V(x, T + .5, z - .05), V(.14, .16, .14), C('#c8b4a0')); busy.push({ x, z, r: .4 }); }
    // la avenida empedrada con la callejoneada, los puestos y la gente
    strip(b, -2.6, .35, 2.6, .35, .55, '#b8a890', T + .003);
    for (let x = -2.4; x < 2.5; x += .12) if (inF(x, .35, .05)) b.shape('box', V(x, T + .005, .35), V(.006, .006, .5), C('#a89a80'));
    callejoneada(b, -.3, .35, Math.PI / 2, 10); busy.push({ x: -.6, z: .35, r: .3 });
    for (const [x, z, k] of [[.8, .95, 0], [1.1, 1.15, 2], [-.9, 1.0, 4], [-1.3, .85, 1]]) { if (!inF(x, z, .15) || hits(busy, x, z)) continue; stall(b, x, z, 0, COLOR[k]); person(b, x, z - .1, k); busy.push({ x, z, r: .13 }); }
    globero(b, r, .35, .9);
    gente(b, r, 34, () => { const x = -1.9 + r() * 3.8, z = MZ + MD / 2 + .1 + r() * 1.6; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    suelto(b, r, busy, (x, z) => z > 1.35 || (z < -.95 && Math.abs(x - .3) > .5), (x, z) => { if (r() < .55) casa(b, r, x, z, Math.atan2(-x, -z), { col: r() < .5 ? ROSA : null, h: .2 + r() * .06 }); else parkTree(b, x, z, 1, r); }, { keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Museo de las Máscaras =====================
  // Las ruinas mandan: el ex convento de San Francisco sin techo, con los muros altos de la nave, sus arcos abiertos
  // al cielo y la torre trunca; adentro el jardín, y el muro largo cubierto de máscaras de colores —diablos, viejitos,
  // tigres—; el claustro restaurado con sus arcos; los visitantes; la plazuela con sus árboles y bancas.
  function mascaras7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11620);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 11620, W.piso);
    const busy = [], RUINA = ['#c89480', '#b8846e', '#d4a490', '#a87460'];
    // la nave sin techo: muros altos que se rompen hacia arriba, arcos al cielo, el jardín adentro
    const NX = -.45, NZ = -.65, NW = .62, NL = 1.6, NH = .62;
    b.shape('box', V(NX, T + .002, NZ), V(NW - .1, .02, NL - .1), C('#7aae58'));
    for (const sd of [-1, 1]) for (let k = 0; k < 10; k++) { const z = NZ - NL / 2 + (k + .5) * NL / 10, h = NH * (.65 + .35 * Math.abs(Math.sin(k * 1.7))); b.shape('box', V(NX + sd * NW / 2, T, z), V(.08, h, NL / 10 + .005), C(RUINA[(k + (sd > 0)) & 3])); if (k % 3 === 1) b.shape('box', V(NX + sd * (NW / 2 + .041), T + .15, z), V(.006, .2, .08), C(OSCURO)); }
    for (let k = 0; k < 3; k++) { const z = NZ - .4 + k * .4; for (let m = 0; m <= 8; m++) { const a = Math.PI * m / 8; b.shape('box', V(NX - Math.cos(a) * (NW / 2 - .02), T + NH - .05 + Math.sin(a) * .2, z), V(.05, .06, .06), C(RUINA[m & 3]), { rot: E(0, 0, a - Math.PI / 2) }); } }
    b.shape('box', V(NX, T, NZ + NL / 2), V(NW + .08, NH * 1.1, .08), C(RUINA[2])); b.shape('box', V(NX, T, NZ + NL / 2 + .042), V(.16, .26, .006), C(OSCURO)); b.shape('cyl12', V(NX, T + .26, NZ + NL / 2 + .042), V(.08, .006, .08), C(OSCURO), { rot: E(Math.PI / 2, 0, 0) });
    { const x = NX - NW / 2 - .08, z = NZ + NL / 2 - .1; b.shape('box', V(x, T, z), V(.22, .78, .22), C(RUINA[0])); b.shape('box', V(x, T + .78, z), V(.18, .16, .18), C(RUINA[1])); b.shape('box', V(x + .05, T + .94, z), V(.08, .08, .18), C(RUINA[3])); b.shape('box', V(x, T + .82, z + .092), V(.08, .1, .006), C(OSCURO)); }
    for (const [x, z] of [[NX - .1, NZ - .3], [NX + .1, NZ + .3]]) { tree(b, x, T, z, 1.9, r, '#5a8a44'); }
    busy.push({ x: NX, z: NZ - .4, r: .4 }, { x: NX, z: NZ + .4, r: .4 });
    // el muro largo de las máscaras de colores
    const MX0 = .3, MX1 = 1.6, MZ = -.95, MH = .5, MC = ['#c8352e', '#2a2a2a', '#f2c230', '#2f6fb5', '#5aa860', '#f07a3a', '#e84a8a', '#fbf6ec', '#8a5a3a'];
    seg(b, MX0, MZ, MX1, MZ, .1, MH, '#e8dcc8');
    for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) { const x = MX0 + .07 + i * (MX1 - MX0 - .14) / 11, y = T + .07 + j * .11, col = MC[(i * 3 + j * 5) % 9]; b.shape('box', V(x, y, MZ + .055), V(.07, .085, .012), C(col)); b.shape('box', V(x - .015, y + .05, MZ + .063), V(.014, .012, .004), C('#fbf6ec')); b.shape('box', V(x + .015, y + .05, MZ + .063), V(.014, .012, .004), C('#fbf6ec')); b.shape('box', V(x, y + .022, MZ + .063), V(.03, .008, .004), C(OSCURO)); if ((i + j) % 3 === 0) for (const sd of [-1, 1]) b.shape('cone4', V(x + sd * .025, y + .085, MZ + .055), V(.01, .03, .01), C('#e8dcc8')); }
    for (let k = 0; k < 6; k++) person(b, MX0 + .15 + k * .2, MZ + .3 + (k % 2) * .08, k);
    busyLine(busy, MX0, MZ, MX1, MZ, .12);
    // el claustro restaurado con sus arcos
    const CX = 1.1, CZ = .2, CW = .7;
    for (const [x0, z0, x1, z1] of [[CX - CW / 2, CZ - CW / 2, CX + CW / 2, CZ - CW / 2], [CX - CW / 2, CZ + CW / 2, CX + CW / 2, CZ + CW / 2], [CX - CW / 2, CZ - CW / 2, CX - CW / 2, CZ + CW / 2], [CX + CW / 2, CZ - CW / 2, CX + CW / 2, CZ + CW / 2]]) { arcos(b, x0, z0, x1, z1, 4, .26, ROSAC, true); seg(b, x0, z0, x1, z1, .14, .02, '#b8553a', T + .27); }
    b.shape('cyl12', V(CX, T, CZ), V(.1, .05, .1), C(ROSA2)); b.shape('cyl12', V(CX, T + .002, CZ), V(.08, .052, .08), C('#7cc4d0'));
    for (let k = 0; k < 4; k++) person(b, CX - .15 + k * .1, CZ + (k % 2 ? .12 : -.1), k + 2);
    busy.push({ x: CX, z: CZ, r: .48 });
    // la plazuela con sus árboles, bancas, gente
    losas(b, (x, z) => z > .25 && z < 1.5 && x < .55 && x > -1.4);
    for (const [x, z] of [[-1.0, .65], [-.2, .7], [-.65, 1.3], [.25, 1.3]]) { if (!inF(x, z, .15) || hits(busy, x, z, .05)) continue; laurel(b, x, z, 1.3, r); banca(b, x + .17, z, Math.PI / 2); person(b, x + .17, z, Math.floor(r() * 6), .02); busy.push({ x, z, r: .14 }); }
    gente(b, r, 22, () => { const x = -1.4 + r() * 2.8, z = .1 + r() * 1.7; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    suelto(b, r, busy, (x, z) => z > 1.55 || x < -1.2 || (z < -1.25 && x > -.05), (x, z) => { if (r() < .5) casa(b, r, x, z, Math.atan2(-x, -z), { col: r() < .5 ? ROSA : null }); else jacaranda(b, x, z, 1, r); }, { keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Templo de Santo Domingo =====================
  // La escalinata manda: el templo barroco de cantera rosa en lo alto de su escalinata ancha de muchos escalones,
  // con la gente sentada en ellos, su portada, la torre y la cúpula; a su lado el antiguo colegio, hoy museo, con
  // sus dos pisos de balcones; la plazuela de abajo con la fuente, los árboles, el globero y las callejuelas que
  // suben; la callejoneada que pasa.
  function santodomingo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11630);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 11630, W.piso);
    const busy = [], PH = .3;
    // la terraza alta donde está el templo
    const TZ0 = -2.6, TZ1 = -.45;
    for (let x = -1.6; x < 1.7; x += .2) for (let z = TZ0; z < TZ1; z += .2) if (inF(x, z, .02)) b.shape('box', V(x, T - .02, z), V(.21, PH + .02, .21), C(((Math.round(x * 5) + Math.round(z * 5)) & 1) ? ROSA2 : ROSA3));
    // la escalinata ancha con la gente sentada
    const N = 10;
    for (let i = 0; i < N; i++) { const z = TZ1 + .03 + (N - 1 - i) * .07, y = T + i * PH / N; b.shape('box', V(0, T, z), V(1.3 - i * .02, y - T + PH / N, .072), C(i % 2 ? ROSAC : ROSA)); }
    for (const sd of [-1, 1]) { b.shape('box', V(sd * .68, T, TZ1 + .35), V(.08, PH + .04, .72), C(ROSA2)); b.shape('ico1', V(sd * .68, T + PH + .08, TZ1 + .05), V(.04, .05, .04), C(ROSA3)); }
    for (let k = 0; k < 14; k++) { const i = 1 + Math.floor(r() * (N - 2)), z = TZ1 + .03 + (N - 1 - i) * .07, x = (r() - .5) * 1.1; person(b, x, z, k, i * PH / N + PH / N - .025); }
    busy.push({ x: 0, z: TZ1 + .35, r: .4 }); busyLine(busy, -.6, TZ1 + .35, .6, TZ1 + .35, .38);
    // el templo arriba, con su portada, la torre y la cúpula
    const SX = .0, SZ = -1.4, SW = .58, SL = .95, SH = .45, FZ = SZ + SL / 2, Y = T + PH;
    b.shape('box', V(SX, Y, SZ), V(SW, SH, SL), C(ROSA)); b.shape('box', V(SX, Y + SH, SZ), V(SW + .03, .03, SL + .03), C(ROSA2));
    b.shape('box', V(SX, Y, FZ), V(SW - .1, SH * 1.35, .05), C(ROSAC)); b.shape('box', V(SX, Y + SH * 1.35, FZ), V(.22, .1, .05), C(ROSAC));
    retablo(b, r, SX, SZ, { y: Y, w: SW - .1, l: SL, h: SH * 1.08, relief: '#f0c4b2', leaf: '#c8846e', accent: '#f6dccc', saint: '#f8ece4' });
    torre(b, SX + SW / 2 + .05, FZ - .1, { y: Y, w: .24, h1: SH + .18 });
    { const DZ = SZ - .2; b.shape('cyl12', V(SX, Y + SH, DZ), V(.21, .14, .21), C(ROSA)); b.shape('ico2', V(SX, Y + SH + .14, DZ), V(.21, .24, .21), C('#c8b4a0')); b.shape('cyl12', V(SX, Y + SH + .36, DZ), V(.045, .07, .045), C(ROSA)); b.shape('ico1', V(SX, Y + SH + .45, DZ), V(.045, .045, .045), C('#c8b4a0')); }
    for (let k = 0; k < 5; k++) person(b, SX - .3 + k * .15, FZ + .12, k, PH);
    busy.push({ x: SX, z: SZ, r: .55 });
    // el antiguo colegio, hoy museo, con sus balcones
    { const x = -1.1, z = -1.15, w = .7, d = .55, h = .44; b.shape('box', V(x, Y, z), V(w, h, d), C(ROSAC)); b.shape('box', V(x, Y + h, z), V(w + .03, .03, d + .03), C(ROSA2)); b.shape('box', V(x, Y + h * .5, z), V(w + .01, .02, d + .01), C(ROSA2)); for (let k = 0; k < 4; k++) { const xx = x - w / 2 + (k + .5) * w / 4; for (const yy of [.04, .26]) { b.shape('box', V(xx, Y + yy, z + d / 2 + .003), V(.08, .15, .006), C(ROSA3)); b.shape('box', V(xx, Y + yy + .02, z + d / 2 + .006), V(.055, .11, .006), C(k === 1 && yy < .1 ? '#4a3428' : '#5f7385')); } b.shape('box', V(xx, Y + .26, z + d / 2 + .03), V(.1, .01, .05), C('#2a2a2a')); } busy.push({ x, z, r: .42 }); }
    { const x = 1.15, z = -1.2; casa(b, r, x, z, 0, { y: Y, w: .5, h: .3, d: .4, col: ROSA }); busy.push({ x, z, r: .3 }); }
    // la plazuela de abajo: fuente, árboles, globero, gente
    losas(b, (x, z) => z > TZ1 + .75 && z < 1.6 && Math.abs(x) < 1.5);
    { const x = .5, z = .85; b.shape('cyl12', V(x, T, z), V(.22, .06, .22), C(ROSA2)); b.shape('cyl12', V(x, T + .002, z), V(.19, .062, .19), C('#7cc4d0')); b.shape('cyl12', V(x, T, z), V(.04, .16, .04), C(ROSA)); b.shape('cyl12', V(x, T + .16, z), V(.09, .02, .09), C(ROSA2)); busy.push({ x, z, r: .26 }); }
    for (const [x, z] of [[-.9, .55], [-1.1, 1.2], [1.15, .5], [1.2, 1.25]]) { if (!inF(x, z, .15) || hits(busy, x, z, .05)) continue; laurel(b, x, z, 1.3, r); banca(b, x + (x < 0 ? .17 : -.17), z, Math.PI / 2); person(b, x + (x < 0 ? .17 : -.17), z, Math.floor(r() * 6), .02); busy.push({ x, z, r: .14 }); }
    callejoneada(b, -.35, 1.15, 1.3, 8); busy.push({ x: -.55, z: 1.05, r: .3 });
    globero(b, r, .1, .55);
    gente(b, r, 26, () => { const x = -1.4 + r() * 2.8, z = TZ1 + .8 + r() * 1.6; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    // las callejuelas que suben, con sus casas sueltas
    suelto(b, r, busy, (x, z) => z > 1.6 || (z > TZ1 + .2 && Math.abs(x) > 1.55), (x, z) => { if (r() < .6) casa(b, r, x, z, Math.atan2(-x, -z), { col: r() < .5 ? ROSA : null }); else parkTree(b, x, z, 1, r); }, { keep: .45 });
    suelto(b, r, busy, (x, z) => z < TZ1 - .05 && !hits(busy, x, z, .05) && Math.abs(x) > .45, (x, z) => { if (r() < .5) casa(b, r, x, z, Math.atan2(-x, -z), { y: T + PH, col: r() < .5 ? ROSA : null }); else tree(b, x, T + PH, z, 1.7, r, '#6a8a48'); }, { keep: .4 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Monumento a la Toma de Zacatecas =====================
  // Los generales mandan: los tres jinetes de bronce —Villa, Natera y Ángeles— grandes, a galope en lo alto de su
  // basamento de cantera en la cumbre de la Bufa; la explanada con las astas y la bandera grande; el museo de la
  // Toma de piedra con su portal; el mirador al borde con la gente mirando la ciudad, la peña de roca detrás; los
  // puestos, el globero y los visitantes.
  function toma7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11640);
    const W = cunas(FLOWER7, lado(FLOWER7, MONTE, (x, z) => 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => MONTE(k)), 11640, W.piso);
    const busy = [];
    // la peña detrás
    for (let x = -1.6; x < 1.5; x += .13) { const h = .85 * Math.max(0, 1 - Math.pow(Math.abs(x + .05) / 1.55, 2.2)); if (h < .08) continue; for (let k = 0; k < 2; k++) { const z = -1.75 - k * .16 + Math.sin(x * 2) * .05; if (!inF(x, z, .04)) continue; const hh = h * (1 - k * .15) + (r() - .5) * .08; for (let j = 0; j < 3; j++) b.shape('box', V(x, T - .02 + j * hh / 3, z), V(.14, hh / 3 + .02, .17), C(ROCA[(j + k + Math.floor(x * 8)) & 3])); } }
    busyLine(busy, -1.6, -1.8, 1.5, -1.8, .3);
    // la explanada de cantera
    losas(b, (x, z) => z > -1.45 && z < 1.3 && Math.abs(x) < 1.5);
    // el basamento y los tres jinetes de bronce a galope
    const BX = .0, BZ = -.45;
    b.shape('box', V(BX, T, BZ), V(1.2, .1, .55), C(ROSA2)); b.shape('box', V(BX, T + .1, BZ), V(1.1, .22, .45), C(ROSA)); b.shape('box', V(BX, T + .32, BZ), V(1.14, .025, .49), C(ROSA2));
    b.shape('box', V(BX, T + .12, BZ + .227), V(.5, .1, .006), C('#5f6a5e')); for (let k = 0; k < 7; k++) b.shape('box', V(BX - .2 + k * .066, T + .16, BZ + .232), V(.04, .025, .003), C('#c8b070'));
    escalones(b, BX, BZ + .55, T, BX, BZ + .3, T + .1, .6, ROSAC);
    const Y = T + .345;
    ecuestre(b, BX - .32, BZ + .02, .25, Y, 3.2, 1); ecuestre(b, BX, BZ - .05, 0, Y, 3.5, 1); ecuestre(b, BX + .32, BZ + .02, -.25, Y, 3.2, 1);
    busy.push({ x: BX, z: BZ, r: .65 });
    // las astas con la bandera grande
    { const x = 1.1, z = -.95; b.shape('box', V(x, T, z), V(.12, .06, .12), C(ROSA2)); b.shape('cyl6', V(x, T + .06, z), V(.012, 1.1, .012), C('#9a9a9a')); for (const [dz, col] of [[0, '#2f8a4a'], [.12, '#fbf6ec'], [.24, '#c8352e']]) b.shape('box', V(x, T + 1.0, z + .08 + dz), V(.006, .2, .12), C(col), { sway: .3 }); busy.push({ x, z, r: .1 }); }
    // el museo de la Toma, de piedra, con su portal
    { const x = -1.15, z = -.85, w = .6, d = .45, h = .32; b.shape('box', V(x, T, z), V(w, h, d), C(PIEDRA[2])); b.shape('box', V(x, T + h, z), V(w + .03, .03, d + .03), C(ROSA2)); arcos(b, x - w / 2 + .03, z + d / 2 + .05, x + w / 2 - .03, z + d / 2 + .05, 3, .24, ROSA, true); b.shape('box', V(x, T + h + .03, z), V(.006, .12, .006), C('#3a3a3a')); busy.push({ x, z, r: .38 }); }
    // el mirador al borde con la gente mirando la ciudad, y la ciudad allá abajo
    for (let k = 0; k <= 14; k++) { const x = -1.2 + k * .17, z = 1.35; if (inF(x, z, .05)) b.shape('cyl6', V(x, T, z), V(.012, .1, .012), C(ROSA2)); }
    seg(b, -1.2, 1.35, 1.2, 1.35, .03, .015, ROSA2, T + .1);
    for (let k = 0; k < 10; k++) person(b, -1.0 + k * .22, 1.22 + (k % 2) * .04, k);
    busyLine(busy, -1.2, 1.35, 1.2, 1.35, .1);
    for (let k = 0; k < 18; k++) { const x = -1.3 + r() * 2.6, z = 1.6 + r() * .9; if (!inF(x, z, .14) || hits(busy, x, z, .02)) continue; casa(b, r, x, z, 0, { y: T - .06, col: r() < .6 ? ROSA : null, h: .12, w: .18, d: .16, balcon: false }); busy.push({ x, z, r: .11 }); }
    // los puestos, el globero y los visitantes
    for (const [x, z, k] of [[.9, .3, 1], [1.15, .6, 4], [-.95, .45, 2]]) { if (!inF(x, z, .15) || hits(busy, x, z)) continue; stall(b, x, z, 0, COLOR[k]); person(b, x, z - .1, k); busy.push({ x, z, r: .13 }); }
    globero(b, r, .25, .55);
    gente(b, r, 30, () => { const x = -1.4 + r() * 2.8, z = -1.2 + r() * 2.3; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => (Math.abs(x) > 1.5 || z < -1.5) && !hits(busy, x, z, .05), { at: () => 'forest', keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Chile seco (rincón de 3) =====================
  // Los tendidos mandan: las camas largas de chile guajillo rojo secándose al sol en el suelo, en franjas de rojo
  // oscuro y rojo vivo, con quienes los voltean con el rastrillo; los costales y la báscula; la casa de adobe con su
  // portal y las ristras colgadas; la troca cargando; las matas de chile en surcos con sus chiles rojos.
  function chile3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11700);
    const W = cunas(T3, lado(T3, CAMPO, (x, z) => 'field')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(CAMPO)), 11700, W.piso);
    const busy = [], ROJOS = ['#8a1a1a', '#a8221e', '#7a1616', '#b8301e'];
    // los tendidos de chile en el suelo, en franjas
    for (let i = 0; i < 6; i++) { const z = .35 + i * .2; for (let x = -.3; x < 1.6; x += .1) { if (!inT3(x, z, .08) || Math.hypot(x - 1.2, z - .2) < .45) continue; b.shape('box', V(x, T + .004, z), V(.1, .016, .14), C(ROJOS[(i + Math.round(x * 10)) & 3])); } }
    for (const [x, z, i] of [[.2, .55, 1], [.9, .95, 3], [.45, 1.35, 4]]) { if (!inT3(x, z, .1)) continue; person(b, x, z, i); bar(b, V(x + .02, T + .06, z), V(x + .12, T, z + .08), .004, '#8a6a48'); }
    busyLine(busy, -.3, .9, 1.4, .9, .55);
    // la casa de adobe con su portal y las ristras
    const HX = 1.2, HZ = .15; b.shape('box', V(HX, T, HZ), V(.5, .24, .28), C('#d8b088')); b.shape('box', V(HX, T + .24, HZ), V(.52, .02, .3), C('#c09a70'));
    for (let k = 0; k < 4; k++) b.shape('cyl6', V(HX - .22 + k * .147, T, HZ + .24), V(.012, .22, .012), C('#7a5a3a')); b.shape('box', V(HX, T + .22, HZ + .2), V(.54, .015, .14), C('#a88158'));
    b.shape('box', V(HX - .08, T, HZ + .141), V(.06, .13, .006), C('#5a3a2a'));
    for (const x of [HX - .15, HX + .02, HX + .18]) for (let k = 0; k < 6; k++) b.shape('cone4', V(x, T + .2 - k * .028, HZ + .26), V(.016, .03, .012), C(ROJOS[k & 3]), { rot: E(Math.PI, 0, 0) });
    busy.push({ x: HX, z: HZ + .05, r: .35 });
    // los costales, la báscula y la troca cargando
    for (let k = 0; k < 6; k++) b.shape('cyl12', V(.55 + (k % 3) * .08, T + Math.floor(k / 3) * .06, .1), V(.04, .07, .04), C('#d8c08a'), { rot: E(Math.PI / 2, 0, 0) });
    { const x = .4, z = .15; b.shape('box', V(x, T, z), V(.08, .02, .08), C('#6a6a6a')); b.shape('box', V(x, T + .02, z - .03), V(.01, .1, .01), C('#6a6a6a')); b.shape('cyl12', V(x, T + .12, z - .03), V(.025, .01, .025), C('#f2efe6'), { rot: E(Math.PI / 2, 0, 0) }); person(b, x + .08, z + .05, 2); }
    busy.push({ x: .55, z: .12, r: .22 });
    { const x = .15, z = 2.0, a = .5; b.shape('box', V(x, T + .02, z), V(.16, .06, .32), C('#3a6a8a'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.sin(a) * .11, T + .08, z + Math.cos(a) * .11), V(.14, .06, .1), C('#cfe0ea'), { rot: E(0, a, 0) }); for (let k = 0; k < 4; k++) b.shape('cyl12', V(x - Math.sin(a) * (.05 + (k % 2) * .06), T + .1 + Math.floor(k / 2) * .05, z - Math.cos(a) * (.05 + (k % 2) * .06)), V(.035, .07, .035), C('#d8c08a'), { rot: E(Math.PI / 2, a, 0) }); person(b, x + .15, z - .1, 4); busy.push({ x, z, r: .22 }); }
    // las matas de chile en surcos
    for (let row = 0; row < 5; row++) for (let t = 0; t < 1.6; t += .12) { const x = -.6 + row * .14 + t * .1, z = 1.55 + t * .6 - row * .05; if (!inT3(x, z, .06) || hits(busy, x, z, .02)) continue; const o = b.role; b.role = 1; b.shape('oct1', V(x, T + .04, z), V(.05, .045, .05), C('#4f8a3e')); b.role = o; for (let k = 0; k < 2; k++) b.shape('cone4', V(x + (r() - .5) * .05, T + .04, z + (r() - .5) * .05), V(.008, .03, .008), C('#c8221e'), { rot: E(Math.PI, 0, 0) }); }
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .06) && r() < .3, { at, keep: .4 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Tamborazo (rincón de 3) =====================
  // La banda manda: el tamborazo tocando en la esquina —la tambora grande con su platillo, las trompetas, los
  // saxofones, el trombón y los clarinetes—, con sus sombreros y camisas iguales; la gente bailando zapateado en
  // parejas enfrente, el papel picado cruzando la calle; las casas de colores con portal y la tiendita; el de las
  // cervezas y los niños.
  function tamborazo3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11710);
    const W = cunas(T3, lado(T3, TP, () => 'town'));
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 11710, W.piso);
    const busy = [], METAL = '#e8c060';
    // la banda en semicírculo
    const BX = .55, BZ = .55;
    for (let k = 0; k < 9; k++) { const a = Math.PI * (.15 + k * .7 / 8), x = BX + Math.cos(a) * .3, z = BZ - Math.sin(a) * .22; person(b, x, z, 0); b.shape('cyl12', V(x, T + .065, z), V(.03, .006, .03), C('#e8d8b0')); b.shape('box', V(x, T + .03, z), V(.026, .035, .022), C('#c8352e'));
      if (k === 4) { b.shape('cyl12', V(x, T + .04, z + .05), V(.06, .05, .06), C('#c8352e'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('cyl12', V(x, T + .04, z + .076), V(.055, .004, .055), C('#f2efe6'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('cyl12', V(x + .05, T + .1, z + .03), V(.03, .004, .03), C(METAL)); }
      else { const t = k % 3; bar(b, V(x, T + .05, z + .01), V(x + Math.cos(a) * -.02, T + .07, z + .06), .006, METAL); b.shape(t === 0 ? 'cone8' : 'cyl12', V(x, T + .07, z + .065), V(.016, t === 0 ? .02 : .008, .016), C(METAL), { rot: E(Math.PI / 2, 0, 0) }); } }
    busy.push({ x: BX, z: BZ - .1, r: .36 });
    // la gente bailando en parejas enfrente
    for (let k = 0; k < 6; k++) { const x = .25 + (k % 3) * .3, z = 1.05 + Math.floor(k / 3) * .3; person(b, x - .03, z, k * 2 % 6); person(b, x + .03, z + .01, (k * 2 + 3) % 6); b.shape('cone6', V(x + .03, T, z + .01), V(.03, .04, .03), C(COLOR[k])); }
    busy.push({ x: .55, z: 1.2, r: .45 });
    // el papel picado cruzando la calle
    for (const [x0, z0, x1, z1] of [[-.3, .8, 1.5, .6], [-.1, 1.4, 1.4, 1.65]]) { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / .07), a = -Math.atan2(z1 - z0, x1 - x0); for (const [x, z] of [[x0, z0], [x1, z1]]) b.shape('cyl6', V(x, T, z), V(.01, .4, .01), C('#7a5a3a')); bar(b, V(x0, T + .38, z0), V(x1, T + .38, z1), .0015, '#d9c8a8'); for (let k = 1; k < n; k++) { const f = k / n; b.shape('box', V(x0 + (x1 - x0) * f, T + .35 - Math.sin(f * Math.PI) * .04, z0 + (z1 - z0) * f), V(.045, .05, .002), C(COLOR[k % 7]), { rot: E(0, a, 0), sway: .4 }); } }
    // las casas de colores con portal, la tiendita, el de las cervezas y los niños
    for (const [x, z, a, k] of [[-.25, .15, 0, 2], [1.35, .05, -.3, 4], [-.45, 1.7, 1.2, 6]]) { if (!inT3(x, z, .12)) continue; casa(b, r, x, z, a, { w: .36, h: .22, d: .26, col: CASAS[k] }); busy.push({ x, z, r: .24 }); }
    { const x = .55, z = -.05; b.shape('box', V(x, T, z), V(.36, .22, .24), C('#f6dc98')); b.shape('box', V(x, T + .18, z + .121), V(.26, .04, .004), C('#c8352e')); b.shape('box', V(x, T + .02, z + .121), V(.12, .14, .004), C('#5a3a2a')); for (let k = 0; k < 3; k++) b.shape('box', V(x - .12 + k * .12, T, z + .15), V(.06, .05, .04), C(['#3a6a3a', '#c8352e', '#2f6fb5'][k])); busy.push({ x, z, r: .22 }); }
    { const x = 1.2, z = .85; b.shape('box', V(x, T, z), V(.1, .08, .08), C('#2f6fb5')); b.shape('box', V(x, T + .08, z), V(.1, .02, .08), C('#f2efe6')); person(b, x, z - .08, 3); busy.push({ x, z, r: .1 }); }
    for (let k = 0; k < 4; k++) person(b, -.05 + k * .08, .6 + (k % 2) * .06, k + 1, -.02);
    gente(b, r, 12, () => { const x = -.4 + r() * 2.2, z = .2 + r() * 1.8; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .06) && (z > 2.0 || x > 1.75), { at: () => 'grass', keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Frijolero (rincón de 3) =====================
  // Las trojes mandan: las trojes redondas de adobe con su techo de zacate cónico, la de madera sobre sus patas; las
  // parcelas de frijol en surcos verdes y las matas ya cortadas en montones; el tractor rojo con su remolque
  // cargado de costales, quienes trillan a varazos sobre la lona; los costales apilados; mezquites en la orilla.
  function frijol3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11720);
    const W = cunas(T3, lado(T3, CAMPO, (x, z) => 'field')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(CAMPO)), 11720, W.piso);
    const busy = [];
    // las trojes de adobe con techo de zacate y la de madera
    for (const [x, z, s] of [[.1, .1, 1], [.55, -.05, .85]]) { b.shape('cyl12', V(x, T, z), V(.16 * s, .3 * s, .16 * s), C('#d8b088')); b.shape('cyl12', V(x, T, z), V(.165 * s, .04, .165 * s), C('#a88058')); b.shape('cone8', V(x, T + .3 * s, z), V(.22 * s, .2 * s, .22 * s), C('#d8c078')); b.shape('box', V(x, T + .12 * s, z + .16 * s), V(.06, .08, .006), C('#5a3a2a')); busy.push({ x, z, r: .22 * s }); }
    { const x = 1.05, z = .1; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(x + u * .1, T, z + v * .08), V(.02, .12, .02), C('#6a4a30')); b.shape('box', V(x, T + .12, z), V(.28, .2, .22), C('#a88058')); for (let k = 0; k < 5; k++) b.shape('box', V(x, T + .14 + k * .036, z + .111), V(.28, .012, .004), C('#8a6040')); b.gable(x, T + .32, z, .34, .28, .1, C('#8a7a5a')); busy.push({ x, z, r: .22 }); }
    // la trilla a varazos sobre la lona y las matas en montones
    { const x = .35, z = .65; b.shape('box', V(x, T + .002, z), V(.5, .006, .4), C('#e8e0c8')); for (let k = 0; k < 6; k++) b.shape('ico1', V(x + (r() - .5) * .35, T + .02, z + (r() - .5) * .28), V(.06, .025, .05), C('#b8a060')); for (const [dx, i] of [[-.18, 1], [.18, 3]]) { person(b, x + dx, z + .22, i); bar(b, V(x + dx, T + .07, z + .2), V(x + dx * .4, T + .02, z + .05), .004, '#8a6a48'); } busy.push({ x, z, r: .32 }); }
    for (const [x, z] of [[-.4, .85], [-.2, 1.2], [.9, .85]]) { if (!inT3(x, z, .1)) continue; b.shape('ico1', V(x, T, z), V(.12, .09, .1), C('#b8a060')); busy.push({ x, z, r: .13 }); }
    // el tractor rojo con su remolque de costales
    { const x = 1.2, z = .75, a = -.4, s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x, T + .05, z), V(.1, .08, .18), C('#c8352e'), { rot: E(0, a, 0) }); b.shape('box', V(x - s * .04, T + .13, z - c * .04), V(.09, .08, .07), C('#c8352e'), { rot: E(0, a, 0) }); b.shape('box', V(x - s * .04, T + .21, z - c * .04), V(.11, .01, .1), C('#2a2a2a'), { rot: E(0, a, 0) }); for (const sd of [-1, 1]) { b.shape('cyl12', V(x + c * sd * .065 - s * .05, T + .06, z - s * sd * .065 - c * .05), V(.06, .03, .06), C('#2a2a2a'), { rot: E(0, a, Math.PI / 2) }); b.shape('cyl12', V(x + c * sd * .055 + s * .06, T + .035, z - s * sd * .055 + c * .06), V(.035, .025, .035), C('#2a2a2a'), { rot: E(0, a, Math.PI / 2) }); } person(b, x - s * .04, z - c * .04, 2, .1);
      const tx = x - s * .3, tz = z - c * .3; b.shape('box', V(tx, T + .04, tz), V(.2, .05, .24), C('#8a6040'), { rot: E(0, a, 0) }); for (let k = 0; k < 6; k++) b.shape('cyl12', V(tx + c * ((k % 3) - 1) * .06, T + .1 + Math.floor(k / 3) * .05, tz - s * ((k % 3) - 1) * .06), V(.03, .1, .03), C('#d8c08a'), { rot: E(Math.PI / 2, a, 0) }); busy.push({ x, z, r: .16 }, { x: tx, z: tz, r: .18 }); }
    // las parcelas de frijol en surcos
    for (let row = 0; row < 9; row++) for (let t = 0; t < 2.2; t += .09) { const x = -.75 + row * .13 + t * .12, z = 1.2 + t * .62 - row * .04; if (!inT3(x, z, .06) || hits(busy, x, z, .02)) continue; const o = b.role; b.role = 1; b.shape('oct1', V(x, T + .025, z), V(.04, .03, .04), C(row % 2 ? '#5f9a48' : '#6aa452')); b.role = o; }
    for (const [x, z] of [[.1, 1.55], [.55, 2.0]]) if (inT3(x, z, .1)) person(b, x, z, 4);
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .06) && r() < .35 && (z < .4 || x > 1.4), { at, keep: .4 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Patio de amalgamación (rincón de 3) =====================
  // El patio manda: el patio grande empedrado de la hacienda de beneficio, con las tortas redondas de lodo gris de
  // plata y las mulas que dan vueltas pisándolas con su arriero; los muros de piedra de la hacienda con sus arcos,
  // la chimenea alta de ladrillo con su humo, los montones de mineral y las carretas; los mezquites del monte.
  function amalgamacion3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11730);
    const W = cunas(T3, lado(T3, MONTE, (x, z) => Math.hypot(x - .5, z - .85) < .85 ? 'town' : 'grass')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(MONTE)), 11730, W.piso);
    const busy = [];
    // el patio empedrado
    const PX = .5, PZ = .95; b.shape('cyl12', V(PX, T + .002, PZ), V(.82, .008, .72), C('#b8a890'));
    for (let k = 0; k < 40; k++) { const a = r() * 6.28, d = Math.sqrt(r()) * .75; b.shape('box', V(PX + Math.cos(a) * d, T + .007, PZ + Math.sin(a) * d * .85), V(.06, .004, .05), C(PIEDRA[k & 3]), { rot: E(0, r() * 3, 0) }); }
    // las tortas de lodo de plata y las mulas pisándolas
    for (const [x, z, n] of [[.2, .75, 3], [.8, .85, 3], [.45, 1.35, 2]]) { b.shape('cyl12', V(x, T + .006, z), V(.2, .02, .2), C('#7a7a74')); b.shape('cyl12', V(x, T + .01, z), V(.15, .02, .15), C('#8a8a84')); for (let k = 0; k < n; k++) { const a = k / n * 6.283 + x; caballo(b, x + Math.cos(a) * .12, z + Math.sin(a) * .12, a + Math.PI / 2, { col: '#6a5a4a', y: T + .02, s: .9 }); } person(b, x + .2, z + .1, 2); bar(b, V(x + .21, T + .07, z + .1), V(x + .08, T + .05, z + .05), .003, '#8a6a48'); busy.push({ x, z, r: .24 }); }
    // los muros de la hacienda con sus arcos y la chimenea
    seg(b, -.45, .15, 1.45, .1, .14, .34, '#c8b4a0'); arcos(b, -.3, .22, 1.3, .18, 6, .26, '#d8c4b0', true); busyLine(busy, -.45, .15, 1.45, .1, .14);
    { const x = 1.35, z = .45; b.shape('cyl12', V(x, T, z), V(.09, .95, .09), C('#a8543a')); b.shape('cyl12', V(x, T + .95, z), V(.1, .04, .1), C('#8a4430')); humo(b, r, x, T + 1.0, z, 5); b.shape('box', V(x, T, z), V(.22, .14, .22), C('#b8643a')); busy.push({ x, z, r: .15 }); }
    // los montones de mineral y la carreta
    for (const [x, z, s] of [[-.35, .55, .16], [-.25, .9, .12]]) { if (!inT3(x, z, .1)) continue; b.shape('cone8', V(x, T, z), V(s, s * .7, s), C('#8a7a6a')); busy.push({ x, z, r: s }); }
    { const x = 1.2, z = 1.25; b.shape('box', V(x, T + .06, z), V(.14, .06, .22), C('#8a6040')); for (const sd of [-1, 1]) b.shape('cyl12', V(x + sd * .08, T + .06, z), V(.06, .012, .06), C('#6a4a30'), { rot: E(0, 0, Math.PI / 2) }); b.shape('ico1', V(x, T + .12, z), V(.06, .03, .09), C('#8a7a6a')); caballo(b, x, z - .22, Math.PI, { col: '#7a7068' }); busy.push({ x, z: z - .1, r: .2 }); }
    gente(b, r, 6, () => { const x = -.1 + r() * 1.3, z = .45 + r() * 1.1; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    orilla3(b, r, busy, (x, z) => at(x, z) === 'grass' && !hits(busy, x, z, .06), { at: () => 'forest', keep: .6 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Charamusqueros (rincón de 3) =====================
  // Los puestos mandan: las mesas de los charamusqueros con las charamuscas torcidas de piloncillo, largas y en
  // manojos, y las figuritas de azúcar —calaveras, animalitos, muñequitas— en sus repisas; el que tuerce la melcocha
  // colgada de su clavo; enfrente la portada del templo de cantera con su atrio; la gente comprando y los niños.
  function charamuscas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11740);
    const W = cunas(T3, lado(T3, TP, () => 'town'));
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 11740, W.piso);
    const busy = [], CAFE = ['#8a4a1a', '#a8602a', '#6a3a14'];
    // la portada del templo con su torre y su atrio
    iglesia(b, .5, -.05, { w: .4, l: .55, h: .3, col: ROSAC, trim: ROSA2, front: ROSA, dome: '#c8b4a0', towers: 1, th: .8, tw: .14, r });
    b.shape('box', V(.5, T + .001, .5), V(.8, .01, .45), C('#ead8cc')); busy.push({ x: .5, z: -.05, r: .38 }, { x: .5, z: .32, r: .2 });
    // las mesas de las charamuscas y las figuritas de azúcar
    const mesa = (x, z, a, k) => {
      const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0);
      b.shape('box', V(x, T + .07, z), V(.36, .014, .16), C('#fbf6ec'), { rot: R }); for (const sd of [-1, 1]) b.shape('box', V(x + c * sd * .16, T, z - s * sd * .16), V(.02, .07, .14), C('#7a5a3a'), { rot: R });
      for (let m = 0; m < 6; m++) { const u = -.14 + m * .056; b.shape('cyl6', V(x + c * u, T + .084, z - s * u), V(.008, .22, .008), C(CAFE[m % 3]), { rot: E(Math.PI / 2, a, .2) }); }
      for (let m = 0; m < 5; m++) { const u = -.12 + m * .06, px = x + c * u - s * .05, pz = z - s * u - c * .05; b.shape('oct1', V(px, T + .095, pz), V(.016, .02, .016), C(['#fbf6ec', '#f4b6c8', '#a6d8a0', '#f6dc98', '#7fc4d4'][(m + k) % 5])); }
      for (const sd of [-1, 1]) b.shape('cyl6', V(x + c * sd * .17, T, z - s * sd * .17 - c * .07), V(.008, .3, .008), C('#7a5a3a')); b.shape('box', V(x - c * 0, T + .3, z - c * .07), V(.42, .01, .22), C(COLOR[k % 7]), { rot: R });
      person(b, x - s * .14, z - c * .14, k); busy.push({ x, z, r: .22 });
    };
    mesa(.0, .75, 0, 0); mesa(.95, .75, 0, 2); mesa(.05, 1.35, .3, 4); mesa(.9, 1.4, -.3, 1);
    // el que tuerce la melcocha colgada de su clavo
    { const x = 1.45, z = .3; b.shape('box', V(x, T, z), V(.03, .34, .03), C('#7a5a3a')); b.shape('box', V(x, T + .28, z + .03), V(.01, .01, .05), C('#5a5a5a')); bar(b, V(x, T + .28, z + .06), V(x - .04, T + .1, z + .15), .015, '#c8904a'); bar(b, V(x, T + .28, z + .06), V(x + .04, T + .1, z + .15), .015, '#b8803a'); person(b, x, z + .2, 3); busy.push({ x, z: z + .1, r: .16 }); }
    gente(b, r, 16, () => { const x = -.3 + r() * 1.8, z = .45 + r() * 1.5; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .06) && (z > 1.85 || x > 1.75 || x < -.5), { at: () => 'grass', keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Morisma de Bracho (rincón de 3) =====================
  // La batalla manda: en las lomas de Bracho, los dos bandos frente a frente —los moros de turbante y capa roja con
  // su estandarte de media luna, los cristianos de casco y capa azul con su bandera de cruz—, las espadas en alto,
  // los capitanes a caballo; la capilla de San Juan Bautista en la loma; la gente mirando desde la orilla y los
  // puestos de comida; los mezquites.
  function morisma3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11750);
    const W = cunas(T3, lado(T3, BRACHO, (x, z) => 'grass')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(BRACHO)), 11750, W.piso);
    const busy = [];
    // la loma con la capilla de San Juan
    const hy = lomas(b, [[1.2, .1, .7, .55, .3, '#b8a888']]);
    iglesia(b, 1.2, .05, { y: T + .27, w: .26, l: .4, h: .22, col: '#f2efe6', trim: ROSA2, dome: null, towers: 1, th: .5, tw: .11, r });
    busy.push({ x: 1.2, z: .1, r: .4 });
    // los dos bandos frente a frente
    const soldado = (x, z, moro, i) => { person(b, x, z, moro ? 3 : 1); if (moro) { b.shape('oct1', V(x, T + .065, z), V(.02, .016, .02), C('#fbf6ec')); b.shape('box', V(x - .015, T + .01, z), V(.01, .045, .03), C('#c8221e')); } else { b.shape('cone6', V(x, T + .06, z), V(.017, .025, .017), C('#9aa0a6')); b.shape('box', V(x + .015, T + .01, z), V(.01, .045, .03), C('#2f4ab8')); } bar(b, V(x, T + .05, z), V(x + (moro ? .03 : -.03) * (i % 2 ? 1 : -.4), T + .12, z + .02), .004, '#d8d8d8'); };
    for (let k = 0; k < 10; k++) soldado(-.25 + (k % 2) * .08, .75 + Math.floor(k / 2) * .13, true, k);
    for (let k = 0; k < 10; k++) soldado(.3 + (k % 2) * .08, .75 + Math.floor(k / 2) * .13, false, k);
    busy.push({ x: .05, z: 1.0, r: .45 });
    // los estandartes y los capitanes a caballo
    { const x = -.4, z = .65; b.shape('box', V(x, T, z), V(.006, .38, .006), C('#5a4a3a')); b.shape('box', V(x + .06, T + .3, z), V(.12, .08, .004), C('#c8221e'), { sway: .3 }); b.shape('cyl12', V(x + .06, T + .3, z + .003), V(.025, .002, .025), C('#f2c230'), { rot: E(Math.PI / 2, 0, 0) }); }
    { const x = .55, z = .65; b.shape('box', V(x, T, z), V(.006, .38, .006), C('#5a4a3a')); b.shape('box', V(x + .06, T + .3, z), V(.12, .08, .004), C('#fbf6ec'), { sway: .3 }); b.shape('box', V(x + .06, T + .3, z + .003), V(.08, .015, .002), C('#c8221e')); b.shape('box', V(x + .06, T + .3, z + .003), V(.015, .06, .002), C('#c8221e')); }
    caballo(b, -.45, 1.1, Math.PI / 2, { col: '#fbf6ec', jinete: 3 }); b.shape('oct1', V(-.45, T + .15, 1.1), V(.022, .018, .022), C('#fbf6ec'));
    caballo(b, .6, 1.15, -Math.PI / 2, { col: '#5a3a2a', jinete: 1 }); b.shape('cone6', V(.6, T + .145, 1.15), V(.018, .03, .018), C('#9aa0a6'));
    busy.push({ x: -.45, z: 1.1, r: .12 }, { x: .6, z: 1.15, r: .12 });
    // la gente mirando y los puestos
    for (let k = 0; k < 12; k++) { const x = -.5 + k * .12, z = 1.7 + (k % 2) * .06; if (inT3(x, z, .1)) person(b, x, z, k); }
    for (const [x, z, k] of [[1.0, 1.25, 2], [-.6, .25, 4]]) { if (!inT3(x, z, .12)) continue; stall(b, x, z, 0, COLOR[k]); humo(b, r, x, T + .1, z, 2); person(b, x, z - .1, k); busy.push({ x, z, r: .13 }); }
    busyLine(busy, -.55, 1.73, 1.0, 1.73, .1);
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .06) && (z < .45 || z > 1.85 || x > 1.5), { at: () => 'field', keep: .6, y: (x, z) => T + hy(x, z) });
    g.add(mesh(b));
    return g;
  }

  return {
    zac_catedral7: { name: 'Catedral de Zacatecas · 7', cells: FLOWER7, make: catedral7 },
    zac_bufa7: { name: 'Cerro de la Bufa · 7', cells: FLOWER7, make: bufa7 },
    zac_teleferico7: { name: 'Teleférico de Zacatecas · 7', cells: FLOWER7, make: teleferico7 },
    zac_acueducto7: { name: 'Acueducto El Cubo · 7', cells: FLOWER7, make: acueducto7 },
    zac_eden7: { name: 'Mina El Edén · 7', cells: FLOWER7, make: eden7 },
    zac_quemada7: { name: 'La Quemada · 7', cells: FLOWER7, make: quemada7 },
    zac_jerez7: { name: 'Teatro Hinojosa · 7', cells: FLOWER7, make: jerez7 },
    zac_quintareal7: { name: 'Plaza de toros bajo el acueducto · 7', cells: FLOWER7, make: quintareal7 },
    zac_plateros7: { name: 'Santuario de Plateros · 7', cells: FLOWER7, make: plateros7 },
    zac_organos7: { name: 'Sierra de Órganos · 7', cells: FLOWER7, make: organos7 },
    zac_guadalupe7: { name: 'Convento de Guadalupe · 7', cells: FLOWER7, make: guadalupe7 },
    zac_mercado7: { name: 'Mercado González Ortega · 7', cells: FLOWER7, make: mercado7 },
    zac_mascaras7: { name: 'Museo de las Máscaras · 7', cells: FLOWER7, make: mascaras7 },
    zac_santodomingo7: { name: 'Templo de Santo Domingo · 7', cells: FLOWER7, make: santodomingo7 },
    zac_toma7: { name: 'Monumento a la Toma de Zacatecas · 7', cells: FLOWER7, make: toma7 },
    zac_chile3: { name: 'Chile seco · 3', cells: T3, make: chile3 },
    zac_tamborazo3: { name: 'Tamborazo · 3', cells: T3, make: tamborazo3 },
    zac_frijol3: { name: 'Frijolero · 3', cells: T3, make: frijol3 },
    zac_amalgamacion3: { name: 'Patio de amalgamación · 3', cells: T3, make: amalgamacion3 },
    zac_charamuscas3: { name: 'Charamusqueros · 3', cells: T3, make: charamuscas3 },
    zac_morisma3: { name: 'Morisma de Bracho · 3', cells: T3, make: morisma3 },
  };
}
