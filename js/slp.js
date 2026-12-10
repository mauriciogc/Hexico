// Un solo archivo por estado (4 dic): aquí están todas las joyas y rincones de San Luis Potosí, hechos a mano (joyas
// de 7, rincones de 3; ids de estados-piezas.js con su huella: slp_pozas7, slp_rebozos3…). Dos mundos: la Huasteca
// (selva, ríos turquesa, cascadas y sótanos) y el altiplano (desierto, pueblos de piedra y la ciudad de cantera).
// El monumento manda, con espacio abierto y gente; la pieza va llena pero sin relleno diminuto y apretado (la tinta
// solo marca siluetas); orillas que no se notan (lado(), manchones, claros de borde ondulado). Herramientas comunes
// en mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { palm, foam, ceiba, nopal, macaw, bigLeaf } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
const E2 = (x, y, z) => new THREE.Euler(x, y, z, 'YXZ'); // primero se inclina y luego se gira
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste (los tramos de engine.js)
const SIDE = (...t) => k => t[k];
const TP = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const SELVA_N = SIDE('jungle', 'jungle', 'grass', 'jungle', 'water', 'jungle'); // selva con el agua llegando del norte
const RIO_NS = SIDE('jungle', 'water', 'grass', 'jungle', 'water', 'grass'); // el río cruza de norte a sur
const DESIERTO = SIDE('desert', 'desert', 'grass', 'desert', 'desert', 'field');
const MANANTIAL = SIDE('grass', 'field', 'grass', 'grass', 'field', 'grass');
const MONTE = SIDE('grass', 'forest', 'grass', 'forest', 'grass', 'grass');
// la cantera de San Luis (rosada y gris) y la piedra del altiplano
const CANT = '#e6c8a8', CANT2 = '#d6b494', CANT3 = '#c4a080', OSCURO = '#3a2e26';
const PIEDRA = ['#b8a890', '#a8987e', '#c4b49a', '#9c8c74'];
const ROCA = ['#a89a82', '#b8aa90', '#9a8c74', '#c2b49a'];
const TURQ = ['#3fc8c8', '#5fd6d0', '#2fb4c4'];
const CONCRETO = ['#d6d2c4', '#c8c4b4', '#beb8a6'];
const COLOR = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#fbf6ec', '#9b59b6'];
const CASAS = ['#f2efe6', '#f6dc98', '#e8945a', '#f4b6c8', '#a6d8a0', '#7fc4d4', '#e6c8a8'];

export function slpPiezas(K) {
  const { T, mesh, floorBlend, person, strip, parkTree, jacaranda } = K;
  const { inF, hits, outerOf, grove, busyLine, humo, seg, bed, banca, iglesia, laurel, kiosko, fuente, stall, arcos,
    T3, inT3, out3, fill3, gente, cunas, YW, selva, retablo, organo, mezquite, maguey, globero, mariachiGroup,
    mancha, ondula, lado, lancha } = manoKit(K);

  // ---------- reusables de San Luis Potosí ----------
  // lo que crece en la orilla según el terreno: selva, monte, matorral del desierto, algún árbol en el pasto
  const yuca = (b, r, x, z, s = 1, y = T) => { b.shape('cyl6', V(x, y, z), V(.014 * s, .2 * s, .014 * s), C('#8a7a5a')); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28 + r(); b.shape('cone4', V(x + Math.cos(a) * .02 * s, y + .2 * s, z + Math.sin(a) * .02 * s), V(.012 * s, .09 * s, .012 * s), C('#6f8a4a'), { rot: E(Math.sin(a) * .7, 0, -Math.cos(a) * .7) }); } };
  const planta = (b, r, busy, at, yy) => (x, z) => {
    const y = typeof yy === 'function' ? yy(x, z) : yy, t = at ? at(x, z) : 'jungle';
    if (t === 'desert') { const u = r(); if (u < .3) organo(b, r, x, z, 1.3, y); else if (u < .55) yuca(b, r, x, z, 1.2, y); else if (u < .75) nopal(b, x, y, z, 1.3, r); else if (u < .88) maguey(b, x, z, 1.3, y); else mezquite(b, r, x, z, 1.3, y); }
    else if (t === 'forest') tree(b, x, y, z, 1.9 + r() * .4, r, ['#4f7a3e', '#5a8444', '#476f38'][Math.floor(r() * 3)]);
    else if (t === 'grass' || t === 'field' || t === 'town') { if (r() < .4) tree(b, x, y, z, 1.8, r, '#5f9a48'); else return; }
    else selva(b, r, x, z, y);
    busy.push({ x, z, r: .11 });
  };
  const orilla = (b, r, busy, test, { at = null, keep = .6, y = T, m = .05, step = .26 } = {}) => grove(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const orilla3 = (b, r, busy, test, { at = null, keep = .6, y = T, m = .06, step = .26 } = {}) => fill3(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inT3(x, z, .35) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  // orilla de pueblo o ciudad: lo que diga plant, suelto y en manchones
  const suelto = (b, r, busy, test, plant, { keep = .5, step = .32, m = .08 } = {}) => grove(b, r, busy, { step, keep, m, test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: (x, z) => { plant(x, z); busy.push({ x, z, r: .13 }); } });
  const loma = LOM => (x, z) => { let m = 0; for (const [lx, lz, rx, rz, h] of LOM) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
  const lomas = (b, LOM) => { for (const [x, z, rx, rz, h, col] of LOM) b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C(col)); return loma(LOM); };
  // cortina de agua cayendo de y1 a y0, con su espuma abajo (mira hacia a)
  const cortina = (b, r, x, z, w, y0, y1, a = 0) => {
    b.shape('box', V(x, y0, z), V(w, y1 - y0, .02), C('#bfe6e4'), { rot: E(0, a, 0) });
    b.shape('box', V(x + Math.sin(a) * .012, y0 + (y1 - y0) * .1, z + Math.cos(a) * .012), V(w * .6, (y1 - y0) * .8, .006), C('#eef8f6'), { rot: E(0, a, 0) });
    for (let k = 0; k < 3; k++) foam(b, x + (r() - .5) * w, y0 + .006, z + Math.cos(a) * .06 + (r() - .5) * .05, .09, r() * 3);
  };
  // poza turquesa: borde de roca clara, agua en dos tonos
  const poza = (b, r, x, z, rx, rz, y = YW) => {
    b.shape('cyl12', V(x, y - .008, z), V(rx + .07, .014, rz + .06), C('#2fa8b8')); b.shape('cyl12', V(x, y, z), V(rx, .012, rz), C(TURQ[1]));
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283 + r() * .2; b.shape('ico0', V(x + Math.cos(a) * (rx + .06), y + .01, z + Math.sin(a) * (rz + .05)), V(.06, .035, .05), C(ROCA[k & 3]), { rot: E(r(), r(), 0) }); }
  };
  // quien nada con su chaleco anaranjado
  const nadador = (b, x, z, i, y = YW) => { person(b, x, z, i, y - T - .035); b.shape('box', V(x, y + .012, z), V(.03, .02, .025), C('#f07a1a')); };
  // pared de roca en columnas: a lo largo de (x0, z0)→(x1, z1), alto h (función de f) y grueso d
  const pena = (b, r, x0, z0, x1, z1, h, d = .2, y = T) => {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / .16)), a = -Math.atan2(z1 - z0, x1 - x0);
    for (let k = 0; k < n; k++) { const f = (k + .5) / n, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f, hh = typeof h === 'function' ? h(f) : h; if (hh < .03) continue; for (let j = 0; j < 2; j++) b.shape('box', V(x, y - .02 + j * hh / 2, z), V(L / n + .02, hh / 2 + .02, d), C(ROCA[(j + k + Math.floor(x * 7)) & 3]), { rot: E(0, a + (r() - .5) * .1, 0) }); }
  };
  // casa del altiplano de piedra o de cantera, con su puerta, ventana y pretil; sin techo si es ruina
  const casaPiedra = (b, r, x, z, rot, { w = .24, h = .16, d = .2, y = T, col = null, ruina = false } = {}) => {
    const R = E(0, rot, 0), s = Math.sin(rot), c = Math.cos(rot), cl = col || PIEDRA[Math.floor(r() * 4)];
    if (ruina) { for (const [u, v, ww, dd] of [[0, d / 2, w, .03], [0, -d / 2, w, .03], [w / 2, 0, .03, d], [-w / 2, 0, .03, d]]) b.shape('box', V(x + c * u + s * v, y, z - s * u + c * v), V(ww, h * (.55 + r() * .45), dd), C(cl), { rot: R }); return; }
    b.shape('box', V(x, y, z), V(w, h, d), C(cl), { rot: R }); b.shape('box', V(x, y + h, z), V(w + .01, .02, d + .01), C('#8a7c66'), { rot: R });
    b.shape('box', V(x + s * (d / 2 + .002), y, z + c * (d / 2 + .002)), V(.045, .1, .004), C('#5a3a2a'), { rot: R });
    b.shape('box', V(x + s * (d / 2 + .002) + c * w * .28, y + .06, z + c * (d / 2 + .002) - s * w * .28), V(.04, .045, .004), C('#3e4a5a'), { rot: R });
  };
  // el willys: jeep viejo de lona, con su gente atrás (mira hacia a)
  const willys = (b, x, z, a, col, n = 2, y = T) => {
    const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0);
    b.shape('box', V(x, y + .02, z), V(.08, .045, .17), C(col), { rot: R }); b.shape('box', V(x + s * .05, y + .065, z + c * .05), V(.075, .012, .05), C(col), { rot: R });
    b.shape('box', V(x - s * .03, y + .065, z - c * .03), V(.082, .055, .1), C('#d8cca8'), { rot: R }); b.shape('box', V(x + s * .02, y + .065, z + c * .02), V(.07, .035, .004), C('#cfe0ea'), { rot: E(-.3, a, 0) });
    for (const [u, v] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) b.shape('cyl12', V(x + c * u * .045 + s * v * .055, y + .022, z - s * u * .045 + c * v * .055), V(.022, .014, .022), C('#2a2a2a'), { rot: E(0, a, Math.PI / 2) });
    for (let k = 0; k < n; k++) person(b, x - s * (.02 + k * .05) + c * (k % 2 ? .02 : -.02), z - c * (.02 + k * .05) - s * (k % 2 ? .02 : -.02), k + 2, y - T + .04);
  };
  // caballo (con jinete si va), mira hacia a
  const caballo = (b, x, z, a, col = '#8a5a3a', jinete = -1, y = T) => {
    const s = Math.sin(a), c = Math.cos(a);
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(x + c * u * .014 + s * v * .04, y, z - s * u * .014 + c * v * .04), V(.01, .06, .01), C('#4a3424'));
    b.shape('box', V(x, y + .06, z), V(.04, .04, .11), C(col), { rot: E(0, a, 0) }); bar(b, V(x + s * .05, y + .085, z + c * .05), V(x + s * .07, y + .13, z + c * .07), .012, col);
    b.shape('box', V(x + s * .085, y + .125, z + c * .085), V(.022, .024, .045), C(col), { rot: E(0, a, 0) }); bar(b, V(x - s * .055, y + .09, z - c * .055), V(x - s * .07, y + .04, z - c * .07), .006, '#3a2a1e');
    if (jinete >= 0) person(b, x, z, jinete, y - T + .085);
  };
  // escalones de piedra de (x0, z0, y0) a (x1, z1, y1)
  const escalones = (b, x0, z0, y0, x1, z1, y1, w = .12, col = '#c8b898') => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / .06)), a = -Math.atan2(z1 - z0, x1 - x0); for (let k = 0; k <= n; k++) { const f = k / n; b.shape('box', V(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f - .01, z0 + (z1 - z0) * f), V(.065, .02, w), C(k % 2 ? col : '#bcac8c'), { rot: E(0, a, 0) }); } };

  // torre barroca de cantera de tres cuerpos con su remate
  const torre = (b, x, z, { y = T, w = .2, h1 = .45, col = CANT, trim = CANT2, dome = null } = {}) => {
    b.shape('box', V(x, y, z), V(w, h1, w), C(col)); b.shape('box', V(x, y + h1, z), V(w + .03, .025, w + .03), C(trim));
    let yy = y + h1 + .025, ww = w * .85;
    for (let k = 0; k < 3; k++) { b.shape('box', V(x, yy, z), V(ww, .17, ww), C(col)); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(x + u * (ww / 2 + .002), yy + .04, z + v * (ww / 2 + .002)), V(v ? ww * .4 : .004, .1, u ? ww * .4 : .004), C(OSCURO)); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(x + u * ww / 2, yy, z + v * ww / 2), V(.012, .17, .012), C(trim)); b.shape('box', V(x, yy + .17, z), V(ww + .02, .02, ww + .02), C(trim)); yy += .19; ww *= .8; }
    b.shape('ico1', V(x, yy, z), V(ww * .6, ww * .7, ww * .6), C(dome || trim)); b.shape('box', V(x, yy + ww * .7, z), V(.006, .06, .006), C('#3a3a3a')); b.shape('box', V(x, yy + ww * .7 + .04, z), V(.03, .006, .006), C('#3a3a3a'));
    return yy + ww * .7;
  };

  // ===================== Las Pozas de Xilitla =====================
  // El jardín surrealista manda: las estructuras de concreto de Edward James metidas en la selva —la escalera en
  // espiral que sube al cielo y se acaba en el aire, la «casa de tres pisos que podrían ser cinco» con sus arcos
  // góticos abiertos, las columnas altas con capiteles de flor y de hojas, el arco de entrada en punta, las
  // plataformas con barandal—; en medio el río que baja en pozas turquesa con sus caiditas, con la gente nadando y
  // mirando; la selva espesa con ceibas y guacamayas.
  function pozas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11200);
    const cx = z => Math.sin(z * 1.2) * .18, rio = (x, z) => Math.abs(x - cx(z)) < .32 + (z > -.2 ? .18 : 0) && z < .55;
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA_N, (x, z) => rio(x, z) ? 'water' : Math.hypot(x, z - 1.2) < .7 ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA_N(k)), 11200, W.piso);
    const busy = [], CO = CONCRETO, MUSGO = '#a8b090';
    // el río en pozas escalonadas con sus caiditas
    const POZ = [[-2.0, .3], [-1.35, .38], [-.7, .42], [-.05, .5]];
    for (let i = 0; i < POZ.length; i++) { const [z, w] = POZ[i], x = cx(z), y = YW + (POZ.length - 1 - i) * .06; b.shape('cyl12', V(x, YW - .01, z), V(w + .06, y - YW + .02, .32), C(CO[i % 3])); b.shape('cyl12', V(x, y + .008, z), V(w, .008, .27), C(TURQ[i % 3])); if (i) cortina(b, r, x, z - .3, w * .9, y + .01, y + .07, 0); busy.push({ x, z, r: w + .05 }); }
    for (let k = 0; k < 6; k++) { const i = 1 + Math.floor(r() * 3), [z, w] = POZ[i]; nadador(b, cx(z) + (r() - .5) * w, z + (r() - .5) * .25, k, YW + (POZ.length - 1 - i) * .06 + .01); }
    // la escalera en espiral que sube al cielo y se acaba en el aire
    const EX = -1.05, EZ = -.75, EH = 1.25;
    b.shape('cyl12', V(EX, T, EZ), V(.05, EH * .82, .05), C(CO[1]));
    for (let k = 0; k < 26; k++) { const f = k / 26, a = f * 6.283 * 1.6, x = EX + Math.cos(a) * .12, z = EZ + Math.sin(a) * .12; b.shape('box', V(x, T + f * EH, z), V(.13, .02, .06), C(CO[k % 3]), { rot: E(0, -a, 0) }); if (k % 2) b.shape('cyl6', V(EX + Math.cos(a) * .19, T + f * EH, EZ + Math.sin(a) * .19), V(.006, .07, .006), C(CO[2])); }
    b.shape('box', V(EX, T, EZ), V(.34, .04, .34), C(MUSGO)); person(b, EX + .12, EZ + .02, 4, EH * .45);
    busy.push({ x: EX, z: EZ, r: .25 });
    // la casa de tres pisos que podrían ser cinco: losas sobre columnas, arcos en punta, sin muros
    const HX = .95, HZ = -.65, HW = .62, HD = .42;
    for (let p = 0; p < 3; p++) {
      const y = T + p * .3, w = HW - p * .08, d = HD - p * .05;
      b.shape('box', V(HX, y + .28, HZ), V(w + .06, .025, d + .06), C(CO[p % 3]));
      for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1]]) { const x = HX + u * w / 2, z = HZ + v * d / 2; b.shape('cyl6', V(x, y, z), V(.022, .28, .022), C(CO[(p + 1) % 3])); }
      for (const u of [-.25, .25]) { const x = HX + u * w, z = HZ + d / 2 + .005; bar(b, V(x - w * .22, y + .16, z), V(x, y + .27, z), .012, CO[2]); bar(b, V(x + w * .22, y + .16, z), V(x, y + .27, z), .012, CO[2]); }
      if (p < 2) for (let k = 0; k < 6; k++) b.shape('cyl6', V(HX - w / 2 + k * w / 5, y + .305, HZ + d / 2 + .03), V(.006, .06, .006), C(CO[0]));
      person(b, HX - .1 + p * .1, HZ + .05, p + 1, p * .3 + .3 * (p > 0));
    }
    b.shape('cone4', V(HX, T + .93, HZ), V(.24, .16, .2), C(CO[1])); b.shape('box', V(HX, T + 1.09, HZ), V(.01, .1, .01), C(CO[2]));
    escalones(b, HX + HW / 2 + .1, HZ + .3, T, HX + HW / 2 + .1, HZ - .15, T + .3, .1, CO[1]);
    busy.push({ x: HX, z: HZ, r: .45 });
    // las columnas con capitel de flor y de hojas
    const flor = (x, z, h, k) => { b.shape('cyl12', V(x, T, z), V(.035, h, .035), C(CO[k % 3])); b.shape('cone8', V(x, T + h, z), V(.13, .1, .13), C(CO[(k + 1) % 3]), { rot: E(Math.PI, 0, 0) }); for (let j = 0; j < 6; j++) { const a = j / 6 * 6.283 + k; b.shape('box', V(x + Math.cos(a) * .1, T + h + .06, z + Math.sin(a) * .1), V(.08, .012, .04), C(k % 2 ? '#d8b8a0' : CO[0]), { rot: E(0, -a, .5) }); } busy.push({ x, z, r: .12 }); };
    for (const [x, z, h, k] of [[-.62, .25, .85, 0], [-.85, .55, .62, 1], [.68, .35, .95, 2], [.95, .7, .7, 3], [-1.55, .15, .75, 4]]) if (inF(x, z, .15)) flor(x, z, h, k);
    // las plataformas con barandal y las bancas de concreto
    for (const [x, z, w] of [[-.75, -1.5, .4], [.6, -1.7, .36]]) { if (!inF(x, z, .2)) continue; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(x + u * w * .42, T, z + v * .14), V(.02, .22, .02), C(CO[1])); b.shape('box', V(x, T + .22, z), V(w, .025, .34), C(CO[0])); for (const v of [-1, 1]) seg(b, x - w / 2, z + v * .16, x + w / 2, z + v * .16, .012, .05, CO[2], T + .245); for (let k = 0; k < 2; k++) person(b, x - .08 + k * .16, z, k + 2, .245); busy.push({ x, z, r: .26 }); }
    // el arco de entrada en punta y el sendero
    const AZ = 1.55; for (const sd of [-1, 1]) { b.shape('box', V(sd * .22, T, AZ), V(.07, .45, .09), C(CO[0])); bar(b, V(sd * .22, T + .45, AZ), V(0, T + .72, AZ), .04, CO[1]); }
    b.shape('ico1', V(0, T + .74, AZ), V(.04, .06, .04), C(CO[2])); busy.push({ x: 0, z: AZ, r: .3 });
    strip(b, 0, 2.3, 0, AZ, .2, '#c8b898', T + .003); strip(b, 0, AZ, cx(.6) + .2, .7, .18, '#c8b898', T + .003);
    gente(b, r, 16, () => { const x = -.65 + r() * 1.3, z = .65 + r() * 1.6; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    // guacamayas y la selva espesa con ceibas
    for (const [x, z, y] of [[-.62, .25, .97], [.68, .35, 1.07]]) macaw(b, x + .05, T + y, z, 1.2, r);
    for (const [x, z] of [[-1.5, -1.0], [1.6, .2], [-1.6, 1.0], [.1, -2.2]]) if (inF(x, z, .2) && !hits(busy, x, z, .05) && at(x, z) !== 'water') { ceiba(b, x, T, z, 1.1, r); busy.push({ x, z, r: .2 }); }
    orilla(b, r, busy, (x, z) => at(x, z) !== 'water' && Math.hypot(x, z - 1.2) > .65, { at, keep: .85, step: .23 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cascada de Tamul =====================
  // La caída manda (rehecha 4 dic): la meseta alta del noreste, de roca con la selva encima, por donde llega el río
  // Gallinas y se derrama de frente en una cortina blanca enorme y ancha, en tres chorros, hasta su poza turquesa
  // con la brisa; la poza se junta con el río Santa María, turquesa, que baja del norte al sur por el cañón al pie de
  // la pared del poniente; las canoas que suben remando con su guía de pie, una asomándose a la caída; el mirador de
  // madera en la orilla de enfrente, la Cueva del Agua con los que nadan; la selva arriba.
  function tamul7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11210);
    const cx = z => -.55 + Math.sin(z * .8) * .15, ancho = .36;
    const caraZ = x => -.3 + Math.sin(x * 2.2) * .07, meseta = (x, z) => x > cx(z) + ancho + .08 && z < caraZ(x);
    const PX = .8, PZ = .2, pozaIn = (x, z) => Math.hypot((x - PX) / .62, (z - PZ) / .42) < 1;
    const rio = (x, z) => Math.abs(x - cx(z)) < ancho || pozaIn(x, z) || (Math.abs(z - (PZ + .05)) < .14 && x > cx(z) && x < PX);
    const W = cunas(FLOWER7, lado(FLOWER7, RIO_NS, (x, z) => rio(x, z) ? 'water' : x > 1.0 && z > .65 ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => RIO_NS(k)), 11210, W.piso);
    const busy = [], H = .82, HO = .42;
    // el río Santa María y la poza de la caída, turquesa
    for (let z = -2.6; z < 2.65; z += .18) { const x = cx(z); if (inF(x, z, .02)) b.shape('box', V(x, YW + .002, z), V(ancho * 2 - .04, .006, .2), C(TURQ[Math.abs(Math.round(z * 5)) % 3]), { rot: E(0, Math.cos(z * .8) * .12, 0) }); }
    b.shape('cyl12', V(PX, YW - .004, PZ), V(.64, .01, .44), C('#2fa8b8')); b.shape('cyl12', V(PX, YW + .001, PZ + .04), V(.5, .01, .32), C(TURQ[1]));
    strip(b, cx(PZ + .05), PZ + .05, PX - .4, PZ + .05, .24, TURQ[0], YW + .003);
    // la meseta: columnas de roca con la selva encima, la cara hacia el sur
    for (let x = cx(-2.6) + ancho + .18; x < 2.5; x += .22) for (let z = -2.6; z < .2; z += .22) {
      if (!meseta(x, z) || !inF(x, z, .02)) continue; const borde = z > caraZ(x) - .25 || x < cx(z) + ancho + .3;
      for (let j = 0; j < 3; j++) b.shape('box', V(x, T - .02 + j * H / 3, z), V(.235, H / 3 + .02, .235), C(ROCA[(j + Math.floor(x * 5) + Math.floor(z * 5)) & 3]));
      b.shape('box', V(x, T + H, z), V(.235, .02, .235), C('#6f8a4a'));
      if (borde && r() < .45) b.shape('box', V(x + (r() - .5) * .1, T + H * (.3 + r() * .5), Math.min(z + .118, caraZ(x)) ), V(.08, .07, .02), C('#5f9a48'));
    }
    const hy = (x, z) => meseta(x, z) ? H : (x < cx(z) - ancho - .06 && x > cx(z) - ancho - .7) ? HO * Math.max(0, 1 - Math.floor((cx(z) - ancho - .06 - x) / .2) * .3) : 0;
    // la pared del poniente, más baja, en escalones que bajan hacia afuera
    for (let z = -2.6; z < 2.65; z += .2) for (let k = 0; k < 3; k++) { const x = cx(z) - ancho - .16 - k * .2, h = HO * (1 - k * .3); if (!inF(x, z, .03)) continue; for (let j = 0; j < 2; j++) b.shape('box', V(x, T - .02 + j * h / 2, z), V(.21, h / 2 + .02, .21), C(ROCA[(j + k + Math.floor(z * 5)) & 3])); }
    // el río Gallinas arriba de la meseta y la caída ancha, de frente, en tres chorros
    const F0 = .45, F1 = 1.2, FZ = caraZ((F0 + F1) / 2) + .02;
    for (let x = F0; x < 2.5; x += .2) { const w = x < F1 ? .9 : .32 - (x - F1) * .05; if (inF(x, FZ - .3, .05)) b.shape('box', V(x, T + H + .025, FZ - .2 - (x < F1 ? .25 : 0)), V(.21, .012, Math.max(.2, w)), C('#4ab0b8')); }
    for (let k = 0; k < 7; k++) foam(b, F0 + .05 + k * (F1 - F0 - .1) / 6, T + H + .035, FZ - .06, .1, 0);
    for (let k = 0; k < 3; k++) { const x = F0 + .12 + k * (F1 - F0 - .24) / 2; cortina(b, r, x, FZ + .03, .24, YW, T + H + .03, 0); }
    b.shape('box', V((F0 + F1) / 2, T + H * .3, FZ + .02), V(F1 - F0 - .05, H * .5, .012), C('#d8f0ee'));
    for (let k = 0; k < 12; k++) b.shape('oct1', V(F0 + r() * (F1 - F0), YW + .05 + r() * .22, FZ + .12 + r() * .3), V(.12, .07, .1), C('#f4f8f8'), { sway: .3 });
    busy.push({ x: PX, z: PZ, r: .66 });
    // las canoas que suben remando, con su guía de pie
    const canoa = (x, z, a, col) => { const s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x, YW - .005, z), V(.07, .03, .28), C(col), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .012, z), V(.055, .012, .25), C('#3a2a1e'), { rot: E(0, a, 0) }); for (let k = 0; k < 3; k++) { const px = x + s * (-.07 + k * .07), pz = z + c * (-.07 + k * .07); person(b, px, pz, k + 1, YW - T - .015); b.shape('box', V(px, YW + .03, pz), V(.026, .02, .022), C('#f07a1a')); bar(b, V(px + c * .03, YW + .05, pz - s * .03), V(px + c * .07, YW, pz - s * .07 - c * .03), .003, '#8a6a48'); } person(b, x - s * .12, z - c * .12, 0, YW - T); };
    for (const [z, col] of [[1.0, '#e8433a'], [1.75, '#2fa3d9'], [-1.2, '#f2c230']]) canoa(cx(z), z, Math.PI + .1, col);
    canoa(PX - .1, PZ + .2, Math.PI * .85, '#5aa860');
    // el mirador de madera en la orilla de enfrente, mirando la caída
    const MX = cx(-.1) - ancho - .3, MZ = -.1, MY = T + hy(MX, MZ);
    b.shape('box', V(MX, MY, MZ), V(.3, .025, .26), C('#a88158')); seg(b, MX + .15, MZ - .13, MX + .15, MZ + .13, .012, .06, '#7a5a3a', MY + .025);
    for (let k = 0; k < 4; k++) person(b, MX - .06 + (k % 2) * .1, MZ - .09 + k * .06, k, MY - T + .025);
    busy.push({ x: MX, z: MZ, r: .2 });
    // la Cueva del Agua: poza en la orilla del poniente, con los que nadan
    const QZ = 1.25, QX = cx(QZ) - ancho - .55; poza(b, r, QX, QZ, .22, .18, T + .01); for (let k = 0; k < 3; k++) nadador(b, QX + (k - 1) * .09, QZ + (k % 2) * .05, k + 2, T + .01);
    b.shape('box', V(QX - .1, T - .02, QZ - .24), V(.34, .34, .14), C(ROCA[2])); b.shape('box', V(QX - .1, T - .02, QZ - .165), V(.2, .22, .01), C('#2a2420'));
    busy.push({ x: QX, z: QZ, r: .32 });
    // el embarcadero del sur con su gente y las lanchas amarradas
    { const z = 2.0, x = cx(z) + ancho + .1; b.shape('box', V(x, T - .01, z), V(.32, .015, .14), C('#a88158')); for (let k = 0; k < 4; k++) nadador(b, x + .22 + (k % 2) * .06, z - .1 + k * .07, k, T); busy.push({ x, z, r: .2 }); }
    gente(b, r, 10, () => { const x = .9 + r() * 1.0, z = .7 + r() * 1.2; return hits(busy, x, z, .02) || at(x, z) !== 'grass' || !inF(x, z, .2) ? null : [x, z]; });
    // la selva arriba de la meseta, en la orilla del poniente y alrededor
    for (const [x, z] of [[1.3, -1.3], [.4, -1.9], [-1.6, .3]]) if (inF(x, z, .2) && !hits(busy, x, z, .05)) { ceiba(b, x, T + hy(x, z), z, 1.1, r); busy.push({ x, z, r: .2 }); }
    orilla(b, r, busy, (x, z) => !rio(x, z) && Math.abs(x - cx(z)) > ancho + .15 && !(x > F0 - .1 && x < F1 + .1 && z > FZ - .45 && z < FZ + .1), { at, keep: .8, y: (x, z) => T + hy(x, z) + (meseta(x, z) ? .02 : 0) });
    g.add(mesh(b));
    return g;
  }

  // ===================== Sótano de las Golondrinas =====================
  // El abismo manda: la boca enorme y redonda que se hunde a lo oscuro, con su borde de roca y la vegetación que
  // cuelga hacia adentro; la espiral de vencejos y golondrinas que sale girando (se mueve); quienes bajan colgados
  // de sus cuerdas y el malacate; el mirador de tablas del borde con la gente acostada asomándose, el guía; la
  // escalinata de piedra que llega del ejido, la palapa con su comedor; la selva alta alrededor.
  function golondrinas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11220);
    const X = .05, Z = -.35, R = .78;
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA_N, (x, z) => Math.hypot(x - X, z - Z) < R + .35 ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA_N(k)), 11220, W.piso);
    const busy = [];
    // la boca: anillos que bajan oscureciendo, la oscuridad al fondo
    const AN = ['#8a7e6a', '#6a604e', '#4a4236', '#2e2a22'];
    for (let i = 0; i < 4; i++) b.shape('cyl12', V(X, T + .004 + i * .002, Z), V(R - i * .09, .006, (R - i * .09) * .9), C(AN[i]));
    b.shape('cyl12', V(X, T + .013, Z), V(R - .36, .004, (R - .36) * .9), C('#141210'));
    // el borde de roca y lo que cuelga hacia adentro
    for (let k = 0; k < 30; k++) { const a = k / 30 * 6.283, x = X + Math.cos(a) * (R + .05), z = Z + Math.sin(a) * (R + .05) * .9; b.shape('box', V(x, T - .02, z), V(.2, .09 + (k % 3) * .03, .12), C(ROCA[k & 3]), { rot: E(0, -a + Math.PI / 2, 0) }); if (k % 3 === 0) { b.shape('box', V(X + Math.cos(a) * (R - .04), T, Z + Math.sin(a) * (R - .04) * .9), V(.06, .012, .1), C('#5f9a48'), { rot: E(0, -a, 0) }); bar(b, V(X + Math.cos(a) * (R - .02), T + .04, Z + Math.sin(a) * (R - .02) * .9), V(X + Math.cos(a) * (R - .12), T - .02, Z + Math.sin(a) * (R - .12) * .9), .004, '#4f7a3a'); } }
    busy.push({ x: X, z: Z, r: R + .12 });
    // quienes bajan colgados de sus cuerdas, el malacate
    for (const [a, d] of [[2.2, .3], [2.6, .45], [.9, .38]]) { const x0 = X + Math.cos(a) * (R + .1), z0 = Z + Math.sin(a) * (R + .1) * .9, x1 = X + Math.cos(a) * (R - .3), z1 = Z + Math.sin(a) * (R - .3) * .9; b.shape('box', V(x0, T, z0), V(.06, .1, .06), C('#7a5a3a')); bar(b, V(x0, T + .1, z0), V(x1, T + .25, z1), .003, '#f2c230'); bar(b, V(x1, T + .25, z1), V(x1, T - d, z1), .003, '#f2c230'); person(b, x1, z1, 3, .18 - d * .5); b.shape('box', V(x1, T + .2 - d * .5, z1), V(.03, .025, .025), C('#e8433a')); }
    { const a = .9, x = X + Math.cos(a) * (R + .3), z = Z + Math.sin(a) * (R + .3) * .9; b.shape('cyl12', V(x, T + .05, z), V(.05, .12, .05), C('#5a5a5a'), { rot: E(0, 0, Math.PI / 2) }); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .07, T, z), V(.015, .1, .015), C('#3a3a3a')); person(b, x, z + .1, 1); busy.push({ x, z, r: .14 }); }
    // el mirador de tablas en el borde, con la gente acostada asomándose
    const MA = -Math.PI / 2 - .3, MX = X + Math.cos(MA) * (R + .12), MZ = Z + Math.sin(MA) * (R + .12) * .9;
    b.shape('box', V(MX, T + .02, MZ), V(.5, .02, .24), C('#a88158'), { rot: E(0, -MA - Math.PI / 2, 0) }); seg(b, MX - .25, MZ - .1, MX + .25, MZ - .1, .012, .08, '#7a5a3a', T + .04);
    for (let k = 0; k < 4; k++) { const x = MX - .18 + k * .12, z = MZ + .05; b.shape('box', V(x, T + .04, z), V(.025, .02, .1), C(COLOR[k])); b.shape('oct1', V(x, T + .055, z + .06), V(.012, .012, .012), C('#c9926a')); }
    for (let k = 0; k < 3; k++) person(b, MX - .1 + k * .1, MZ - .2, k + 2);
    busy.push({ x: MX, z: MZ, r: .3 });
    // la escalinata del ejido, la palapa con su comedor y la gente que llega
    escalones(b, .55, 2.3, T, .3, .65, T, .16);
    busyLine(busy, .55, 2.3, .3, .65, .12);
    const PX = -.75, PZ = 1.2; for (const [dx, dz] of [[-.22, -.15], [.22, -.15], [-.22, .15], [.22, .15]]) b.shape('cyl6', V(PX + dx, T, PZ + dz), V(.01, .22, .01), C('#7a5a3a')); b.shape('cone4', V(PX, T + .22, PZ), V(.62, .16, .48), C('#c8a458'));
    for (let k = 0; k < 2; k++) { b.shape('box', V(PX - .1 + k * .2, T, PZ), V(.13, .05, .1), C('#fbf6ec')); for (const e of [-1, 1]) person(b, PX - .1 + k * .2, PZ + e * .08, k + e + 3, .01); }
    b.shape('box', V(PX - .45, T, PZ + .1), V(.14, .1, .1), C('#8a6a48')); b.shape('cyl12', V(PX - .45, T + .1, PZ + .1), V(.05, .01, .05), C('#3a3a3a')); humo(b, r, PX - .45, T + .14, PZ + .1, 3);
    busy.push({ x: PX, z: PZ, r: .34 }, { x: PX - .45, z: PZ + .1, r: .1 });
    for (const [x, z, k] of [[1.15, 1.0, 2], [.95, 1.45, 4]]) { if (!inF(x, z, .15)) continue; stall(b, x, z, -Math.PI / 2, COLOR[k]); person(b, x + .1, z, k); busy.push({ x, z, r: .13 }); }
    gente(b, r, 16, () => { const a = r() * 6.283, d = R + .25 + r() * .3, x = X + Math.cos(a) * d, z = Z + Math.sin(a) * d * .9; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    for (const [x, z] of [[-1.5, -.9], [1.55, -1.0], [-.4, -1.95], [1.5, .55]]) if (inF(x, z, .2) && !hits(busy, x, z, .05)) { ceiba(b, x, T, z, 1.15, r); busy.push({ x, z, r: .2 }); }
    orilla(b, r, busy, (x, z) => Math.hypot(x - X, (z - Z) / .9) > R + .5, { at, keep: .85, step: .23 });
    g.add(mesh(b));
    // la espiral de aves que sale girando
    const ab = new Builder();
    for (let k = 0; k < 70; k++) { const f = k / 70, a = f * 6.283 * 3.2, rr = .2 + f * .45, y = T + .05 + f * 1.25; const x = Math.cos(a) * rr, z = Math.sin(a) * rr * .9; ab.shape('box', V(x, y, z), V(.04, .006, .012), C(k % 3 ? '#2a2a30' : '#4a4a52'), { rot: E(0, -a, (k % 2 ? .3 : -.3)) }); }
    const aves = mesh(ab); aves.position.set(X, 0, Z); g.add(aves);
    g.userData.update = t => { aves.rotation.y = -t * .5; };
    return g;
  }

  // ===================== Real de Catorce =====================
  // El pueblo de piedra en la sierra manda: la parroquia de la Purísima Concepción de cantera con su torre y su cúpula
  // de azulejo, frente a su plaza con el kiosko; las casas de piedra en las calles empedradas que suben por la loma;
  // arriba, el pueblo fantasma: casas sin techo, la chimenea de la mina y el palenque de gallos redondo en ruinas;
  // los willys de colores en fila esperando a la gente, los caballos para subir; el desierto con órganos y yucas.
  function catorce7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11230);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, (x, z) => Math.hypot(x + .1, z - .3) < 1.25 ? 'grass' : 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 11230, W.piso);
    const busy = [];
    // la loma del norte, donde está el pueblo fantasma
    const hy = lomas(b, [[-.3, -1.7, 1.1, .8, .75, '#c8b48a'], [1.3, -1.0, .8, .65, .55, '#bca880'], [-1.6, -.8, .7, .6, .45, '#c4b088']]);
    // la parroquia con su torre y su cúpula de azulejo, y su atrio
    const PX = -.1, PZ = -.2;
    iglesia(b, PX, PZ, { w: .46, l: .78, h: .34, col: CANT, trim: CANT3, front: '#ecd2b4', dome: '#4a8ab8', roof: '#d8c4ae', towers: 1, th: .95, tw: .17, r });
    b.shape('box', V(PX, T, PZ + .55), V(.8, .025, .28), C('#d8ccb0')); busy.push({ x: PX, z: PZ - .1, r: .5 }, { x: PX, z: PZ + .5, r: .3 });
    // la plaza con el kiosko, las bancas y la gente
    const KX = PX, KZ = .95; b.shape('cyl12', V(KX, T + .002, KZ), V(.5, .01, .42), C('#d8ccb0')); kiosko(b, KX, KZ, .85, '#6a8a7a');
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + .3; banca(b, KX + Math.cos(a) * .42, KZ + Math.sin(a) * .36, -a + Math.PI / 2); person(b, KX + Math.cos(a) * .42, KZ + Math.sin(a) * .36, k, .02); }
    busy.push({ x: KX, z: KZ, r: .5 });
    // las calles empedradas que suben y las casas de piedra a los lados
    const CALLES = [[[-1.1, 1.9], [-.9, .4], [-.6, -.6], [-.5, -1.5]], [[.75, 1.8], [.65, .5], [.7, -.5], [1.0, -1.3]]];
    for (const L of CALLES) for (let i = 0; i < L.length - 1; i++) { const [x0, z0] = L[i], [x1, z1] = L[i + 1], n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .1); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n; if (inF(x, z, .05)) b.shape('box', V(x, T + hy(x, z) - .005, z), V(.16, .014, .11), C(k % 2 ? '#a89a80' : '#b4a68c')); } busyLine(busy, x0, z0, x1, z1, .1); }
    for (const L of CALLES) for (let i = 0; i < L.length - 1; i++) { const [x0, z0] = L[i], [x1, z1] = L[i + 1], a = Math.atan2(x1 - x0, z1 - z0); for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) { const f = (k + .5) / 4, x = x0 + (x1 - x0) * f + Math.cos(a) * sd * .22, z = z0 + (z1 - z0) * f - Math.sin(a) * sd * .22; if (!inF(x, z, .15) || hits(busy, x, z, -.02) || r() < .3) continue; const y = T + hy(x, z); casaPiedra(b, r, x, z, a + sd * Math.PI / 2, { y, h: .14 + r() * .06, ruina: hy(x, z) > .35 && r() < .7 }); busy.push({ x, z, r: .15 }); } }
    // el pueblo fantasma arriba: la chimenea de la mina y el palenque de gallos en ruinas
    { const x = .55, z = -1.75, y = T + hy(x, z); b.shape('cyl12', V(x, y - .02, z), V(.06, .65, .06), C('#9a6a4a')); b.shape('cyl12', V(x, y + .6, z), V(.07, .04, .07), C('#8a5a3a')); casaPiedra(b, r, x + .25, z + .1, .3, { y: y - .02, w: .3, ruina: true }); busy.push({ x, z, r: .25 }); }
    { const x = -1.0, z = -1.55, y = T + hy(x, z); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; if (k === 4 || k === 11) continue; b.shape('box', V(x + Math.cos(a) * .26, y - .02, z + Math.sin(a) * .24), V(.11, .12 + (k % 3) * .04, .04), C(PIEDRA[k & 3]), { rot: E(0, -a + Math.PI / 2, 0) }); } b.shape('cyl12', V(x, y - .02, z), V(.14, .04, .13), C('#b8a888')); person(b, x + .05, z, 3, y - T + .02); busy.push({ x, z, r: .32 }); }
    // los willys de colores esperando y los caballos para subir
    for (const [x, z, a, col] of [[1.35, .8, Math.PI, '#3a6a3a'], [1.45, 1.2, Math.PI, '#c8352e'], [1.25, 1.6, Math.PI + .2, '#2f6fb5'], [.95, 2.0, Math.PI + .3, '#f2c230']]) if (inF(x, z, .15)) { willys(b, x, z, a, col, 2); busy.push({ x, z, r: .13 }); }
    for (const [x, z, a, col, j] of [[-1.45, .55, 1.2, '#8a5a3a', 2], [-1.6, .85, 1.4, '#5a3a2a', -1], [-1.35, 1.15, 1.0, '#c8a070', 4]]) if (inF(x, z, .15)) { caballo(b, x, z, a, col, j); busy.push({ x, z, r: .12 }); }
    // los puestos de la calle: artesanías huicholas y gorditas
    for (const [x, z, k] of [[.35, 1.55, 1], [-.5, 1.65, 3]]) { if (!inF(x, z, .15) || hits(busy, x, z)) continue; stall(b, x, z, 0, COLOR[k]); person(b, x, z - .1, k); busy.push({ x, z, r: .13 }); }
    gente(b, r, 24, () => { const x = -1.3 + r() * 2.6, z = .2 + r() * 1.9; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.hypot(x + .1, z - .3) > 1.1, { at, keep: .55, y: (x, z) => T + hy(x, z) });
    g.add(mesh(b));
    return g;
  }

  // ===================== Puente de Dios =====================
  // La poza en la cueva manda: el río entra bajo una bóveda de roca que forma el puente natural, con la poza
  // turquesa honda adentro, la cascadita al fondo de la cueva y el chorro de luz que entra por el agujero del techo
  // hasta el agua; la gente nadando con chaleco y quien se avienta de la peña; la escalera larga de piedra que baja
  // entre la selva, el río que sale hacia el sur con sus rápidos y los bañistas; la selva arriba de la roca.
  function puentedios7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11240);
    const PX = 0, PZ = -.35;
    const rio = (x, z) => (Math.hypot(x - PX, (z - PZ) / .85) < .62) || (z > PZ && Math.abs(x - Math.sin(z * 1.3) * .2) < .25 && z < 2.7) || (z < PZ - .3 && Math.abs(x) < .22);
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA_N, (x, z) => rio(x, z) ? 'water' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA_N(k)), 11240, W.piso);
    const busy = [];
    // la roca: una loma ancha atrás, de donde sale la bóveda
    const hy = lomas(b, [[-1.2, -1.1, .9, .85, .7, '#9a8c74'], [1.2, -1.1, .9, .85, .7, '#a89a82'], [0, -1.9, .9, .6, .75, '#9a8c74']]);
    // la bóveda (el puente): arco de bloques sobre la mitad de atrás de la poza
    const BY = .62;
    for (let i = 0; i < 9; i++) { const x = PX - .72 + i * .18; for (let j = 0; j < 3; j++) { const z = PZ - .5 + j * .2, yy = T + BY - Math.abs(x) * .15 - j * .04; b.shape('box', V(x, yy, z), V(.2, .14 + (i % 2) * .03, .21), C(ROCA[(i + j) & 3])); if (j === 2) bar(b, V(x, yy, z + .1), V(x + (r() - .5) * .05, yy - .15 - r() * .15, z + .11), .004, '#4f7a3a'); } }
    for (const sd of [-1, 1]) for (let j = 0; j < 3; j++) b.shape('box', V(PX + sd * .78, T - .02, PZ - .5 + j * .2), V(.22, BY + .05, .22), C(ROCA[j + 1]));
    // el agujero del techo y el chorro de luz hasta el agua
    { const x = PX + .15, z = PZ - .3; b.shape('cyl12', V(x, T + BY + .1, z), V(.09, .02, .08), C('#2a2420')); for (let k = 0; k < 3; k++) b.shape('cyl12', V(x - k * .01, YW + .01, z + k * .02), V(.05 - k * .01, BY + .1 + T - YW - .01, .05 - k * .01), C(k ? '#fbf3cc' : '#f4e8b0')); b.shape('cyl12', V(x, YW + .006, z + .02), V(.13, .004, .11), C('#bff0e8')); }
    // la poza honda: turquesa oscura bajo la bóveda y clara afuera
    b.shape('cyl12', V(PX, YW - .006, PZ), V(.66, .012, .56), C('#1f8a9a')); b.shape('cyl12', V(PX, YW, PZ + .12), V(.56, .01, .4), C(TURQ[0])); b.shape('cyl12', V(PX, YW + .002, PZ - .3), V(.5, .01, .2), C('#1a6a7a'));
    // la cascadita al fondo de la cueva
    cortina(b, r, PX - .2, PZ - .55, .2, YW, T + .3, 0); b.shape('box', V(PX - .2, T + .3, PZ - .62), V(.24, .01, .14), C('#4ab0b8'));
    // la gente nadando y quien se avienta de la peña
    for (let k = 0; k < 8; k++) { const a = r() * 3.14, d = .1 + r() * .42; nadador(b, PX + Math.cos(a) * d, PZ + .05 + Math.sin(a) * d * .55, k); }
    { const x = PX + .62, z = PZ + .25; b.shape('box', V(x, T - .02, z), V(.2, .28, .18), C(ROCA[1])); person(b, x - .02, z, 2, .26); person(b, x + .03, z - .05, 4, .26); }
    busy.push({ x: PX, z: PZ, r: .8 });
    // la escalera larga de piedra que baja entre la selva, con barandal y la gente
    escalones(b, 2.0, -.6, T + hy(2.0, -.6), 1.35, .1, T, .14);
    escalones(b, 1.35, .1, T, .7, .2, T - .01, .14);
    for (let k = 0; k < 6; k++) { const f = k / 6, x = 2.0 + (1.35 - 2.0) * f, z = -.6 + .7 * f; person(b, x + .05, z, k, hy(x, z) * (1 - f) * .9); }
    busyLine(busy, 2.0, -.6, 1.35, .1, .12); busyLine(busy, 1.35, .1, .7, .2, .12);
    // el río que sale al sur con sus rápidos y los bañistas en las piedras
    for (let z = PZ + .65; z < 2.6; z += .35) { const x = Math.sin(z * 1.3) * .2; if (!inF(x, z, .1)) continue; foam(b, x, YW + .004, z, .12, Math.PI / 2); b.shape('ico0', V(x + .28, YW + .02, z + .1), V(.08, .05, .07), C(ROCA[Math.floor(z * 3) & 3]), { rot: E(r(), r(), 0) }); b.shape('ico0', V(x - .3, YW + .02, z - .05), V(.07, .05, .06), C(ROCA[(Math.floor(z * 3) + 1) & 3]), { rot: E(r(), r(), 0) }); }
    for (let k = 0; k < 6; k++) { const z = .7 + k * .3, x = Math.sin(z * 1.3) * .2 + (k % 2 ? .3 : -.32); person(b, x, z, k + 1, -.02); }
    for (let k = 0; k < 3; k++) nadador(b, Math.sin(1.4 * 1.3) * .2 + (k - 1) * .08, 1.4 + k * .2, k + 3);
    busyLine(busy, 0, .3, .2, 2.6, .32);
    // la selva arriba de la roca y alrededor
    for (const [x, z] of [[-1.1, -1.1], [1.0, -1.25], [-1.5, .9]]) if (inF(x, z, .2)) { ceiba(b, x, T + hy(x, z), z, 1.05, r); busy.push({ x, z, r: .2 }); }
    orilla(b, r, busy, (x, z) => !rio(x, z) && !(Math.abs(x - PX) < .95 && z > PZ - .75 && z < PZ + .4), { at, keep: .85, step: .23, y: (x, z) => T + hy(x, z) });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cascadas de Micos =====================
  // Los saltos mandan: el río El Salto baja de noroeste a sureste en siete escalones anchos de travertino, cada uno
  // con su cortina blanca de orilla a orilla y su poza turquesa; la gente con chaleco que brinca desde el borde (uno
  // en el aire), las balsas con sus remeros y su guía bajando; el columpio de cuerda en el árbol de la orilla; del
  // otro lado los puestos de chalecos y cascos, la palapa del restaurante y la gente llegando; selva alrededor.
  function micos7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11250);
    // el río va diagonal: coordenada u a lo largo (de arriba a abajo) y v de lado
    const A = .5, ca = Math.cos(A), sa = Math.sin(A), U = (x, z) => x * sa + z * ca, Vv = (x, z) => x * ca - z * sa, P = (u, v) => [u * sa + v * ca, u * ca - v * sa];
    const ANCHO = .55, rio = (x, z) => Math.abs(Vv(x, z) - Math.sin(U(x, z) * 1.1) * .08) < ANCHO;
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA_N, (x, z) => rio(x, z) ? 'water' : Vv(x, z) < -ANCHO - .2 && U(x, z) > -.2 ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA_N(k)), 11250, W.piso);
    const busy = [], CAL = ['#ece4cc', '#e0d6bc', '#f2ead6'], N = 6;
    // los escalones de travertino con su cortina y su poza
    for (let i = 0; i < N; i++) {
      const u = -2.1 + i * .72, h = (N - 1 - i) * .055, y = YW + h;
      for (let k = -4; k <= 4; k++) { const v = k * ANCHO / 4.2, [x, z] = P(u, v); if (!inF(x, z, .03)) continue; b.shape('box', V(x, YW - .01, z), V(.15, h + .02 + .012, .7), C(CAL[(i + k + 9) % 3]), { rot: E(0, A, 0) }); b.shape('box', V(x, y + .004, z - ca * .02), V(.14, .01, .62), C(TURQ[(i + k + 9) % 3]), { rot: E(0, A, 0) }); }
      if (i < N - 1) for (let k = -4; k <= 4; k++) { const v = k * ANCHO / 4.2, [x, z] = P(u + .36, v); if (!inF(x, z, .03)) continue; b.shape('box', V(x, YW, z), V(.15, h + .01, .02), C(k % 2 ? '#f6fbfa' : '#dff2ee'), { rot: E(0, A, 0) }); foam(b, x + sa * .06, YW + .004, z + ca * .06, .1, A); }
      busy.push({ x: P(u, 0)[0], z: P(u, 0)[1], r: .5 });
    }
    // la gente que brinca desde el borde, uno en el aire, y los que nadan
    for (const [i, v] of [[1, -.25], [2, .2], [3, -.1]]) { const u = -2.1 + i * .72 + .3, [x, z] = P(u, v), h = (N - 1 - i) * .055; person(b, x, z, i + 1, YW - T + h); b.shape('box', V(x, YW + h + .03, z), V(.03, .02, .025), C('#f07a1a')); }
    { const [x, z] = P(-2.1 + 2 * .72 + .45, .05), h = 3 * .055; person(b, x, z, 4, YW - T + h + .1); b.shape('box', V(x, YW + h + .13, z), V(.03, .02, .025), C('#f07a1a')); }
    for (let k = 0; k < 8; k++) { const i = Math.floor(r() * (N - 1)), [x, z] = P(-2.1 + i * .72 + (r() - .5) * .3, (r() - .5) * .8); if (inF(x, z, .1)) nadador(b, x, z, k, YW + (N - 1 - i) * .055 + .01); }
    // las balsas bajando con sus remeros
    const balsa = (u, v, col) => { const [x, z] = P(u, v), i = Math.min(N - 1, Math.max(0, Math.round((u + 2.1) / .72))), y = YW + (N - 1 - i) * .055 + .02; b.shape('box', V(x, y - .01, z), V(.13, .035, .3), C(col), { rot: E(0, A, 0) }); b.shape('box', V(x, y + .008, z), V(.09, .01, .25), C('#3a3a3a'), { rot: E(0, A, 0) }); for (let k = 0; k < 4; k++) { const [px, pz] = [x + sa * (-.09 + (k >> 1) * .12) + ca * ((k & 1) ? .04 : -.04), z + ca * (-.09 + (k >> 1) * .12) - sa * ((k & 1) ? .04 : -.04)]; person(b, px, pz, k, y - T); b.shape('oct1', V(px, y + .065, pz), V(.014, .01, .014), C('#f2c230')); } };
    balsa(-1.0, .15, '#e8433a'); balsa(.85, -.2, '#2fa3d9');
    // el columpio de cuerda en el árbol de la orilla
    { const [x, z] = P(-.8, ANCHO + .25); tree(b, x, T, z, 2.4, r, '#5a8a44'); const [x1, z1] = P(-.8, ANCHO - .05); bar(b, V(x, T + .4, z), V(x1, T + .1, z1), .003, '#c8b070'); person(b, x1, z1, 2, .02); busy.push({ x, z, r: .2 }); }
    // la orilla de afuera: los puestos de chalecos y cascos, la palapa y la gente
    for (let k = 0; k < 4; k++) { const [x, z] = P(-.9 + k * .45, -ANCHO - .4); if (!inF(x, z, .15)) continue; stall(b, x, z, A - Math.PI / 2, COLOR[k]); for (let m = 0; m < 3; m++) b.shape('box', V(x + (m - 1) * .03, T + .07, z), V(.025, .04, .02), C('#f07a1a')); person(b, x - ca * .1, z + sa * .1, k); busy.push({ x, z, r: .13 }); }
    { const [x, z] = P(1.2, -ANCHO - .65); if (inF(x, z, .3)) { for (const [dx, dz] of [[-.22, -.15], [.22, -.15], [-.22, .15], [.22, .15]]) b.shape('cyl6', V(x + dx, T, z + dz), V(.01, .22, .01), C('#7a5a3a')); b.shape('cone4', V(x, T + .22, z), V(.62, .14, .48), C('#c8a458')); for (let k = 0; k < 2; k++) { b.shape('box', V(x - .1 + k * .2, T, z), V(.12, .05, .1), C('#fbf6ec')); for (const e of [-1, 1]) person(b, x - .1 + k * .2, z + e * .08, k + e + 3, .01); } busy.push({ x, z, r: .32 }); } }
    gente(b, r, 16, () => { const u = -1.6 + r() * 3, v = -ANCHO - .15 - r() * .9, [x, z] = P(u, v); return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    for (const [u, v] of [[-.2, 1.4], [1.3, 1.2], [-1.6, -1.2]]) { const [x, z] = P(u, v); if (inF(x, z, .2) && !hits(busy, x, z, .05) && at(x, z) !== 'water') { ceiba(b, x, T, z, 1.05, r); busy.push({ x, z, r: .2 }); } }
    orilla(b, r, busy, (x, z) => at(x, z) !== 'water' && !(Vv(x, z) < -ANCHO - .15 && Vv(x, z) > -ANCHO - 1.2 && Math.abs(U(x, z)) < 1.8), { at, keep: .8, step: .24 });
    g.add(mesh(b));
    return g;
  }

  // ===================== La Media Luna =====================
  // El manantial manda: la laguna en forma de media luna, de agua tan clara que se ve el fondo —la arena blanca, las
  // matas de plantas verdes y los ojos de agua azul oscuro—, con los buzos con su tanque y sus burbujas, los que
  // flotan con su visor y el trampolín; los muelles de madera, las palapas con sus hamacas, las palmeras; los canales
  // que salen a regar las huertas de naranjos y los campos de Rioverde.
  function medialuna7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11260);
    const AX = -.05, AZ = -.15, AR = 1.15, BX = .45, BZ = -.5, BR = .82;
    const luna = (x, z, m = 0) => Math.hypot(x - AX, (z - AZ) / .9) < AR + m && Math.hypot(x - BX, (z - BZ) / .9) > BR - m;
    const canal = (x, z) => (Math.abs(x - .35) < .1 && z > .7) || (Math.abs(z + 1.05) < .09 && x < -1.0);
    const W = cunas(FLOWER7, lado(FLOWER7, MANANTIAL, (x, z) => luna(x, z) || canal(x, z) ? 'water' : (z > 1.25 && Math.abs(x) < 1.3) || (z < -1.7) ? 'field' : 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => MANANTIAL(k)), 11260, W.piso);
    const busy = [];
    // el fondo que se ve: arena clara, matas verdes y los ojos de agua
    for (let x = -1.4; x < 1.3; x += .14) for (let z = -1.5; z < 1.2; z += .14) { const px = x + (r() - .5) * .06, pz = z + (r() - .5) * .06; if (!luna(px, pz, -.05)) continue; const u = r(); b.shape('cyl6', V(px, YW - .004, pz), V(.09, .004, .08), C(u < .5 ? '#bfeae4' : u < .8 ? '#9fdcd4' : '#6fbf8a')); }
    for (const [x, z, s] of [[-.9, -.2, .2], [-.6, .55, .16], [.0, .85, .14], [-.7, -.85, .15]]) if (luna(x, z, -.1)) { b.shape('cyl12', V(x, YW - .002, z), V(s, .004, s * .9), C('#2f7fa8')); b.shape('cyl12', V(x, YW - .001, z), V(s * .55, .004, s * .5), C('#1a5a88')); }
    for (let k = 0; k < 14; k++) { const a = r() * 6.28, d = .3 + r() * .7, x = AX + Math.cos(a) * d, z = AZ + Math.sin(a) * d; if (luna(x, z, -.1)) { const o = b.role; b.role = 1; bar(b, V(x, YW - .01, z), V(x + (r() - .5) * .03, YW + .03, z), .008, '#4f9a5a'); b.role = o; } }
    // los buzos con su tanque y sus burbujas, los que flotan con visor
    for (const [x, z] of [[-.8, .2], [-.4, .75], [-.85, -.55], [.1, .95]]) { if (!luna(x, z, -.1)) continue; b.shape('box', V(x, YW - .02, z), V(.02, .016, .07), C('#2a2a2a')); b.shape('cyl12', V(x, YW - .005, z - .01), V(.012, .04, .012), C('#f2c230'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(x, YW - .022, z + .05), V(.04, .004, .02), C('#2a2a2a')); for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (r() - .5) * .02, YW + .01 + k * .025, z - .03), V(.008, .008, .008), C('#f4fbfa')); }
    for (let k = 0; k < 9; k++) { const a = r() * 6.28, d = .4 + r() * .6, x = AX + Math.cos(a) * d, z = AZ + Math.sin(a) * d; if (!luna(x, z, -.12)) continue; nadador(b, x, z, k); }
    // los muelles de madera, el trampolín y las escalerillas
    for (const [x0, z0, x1, z1] of [[-1.55, .25, -1.05, .2], [-.15, 1.45, -.15, .9], [.85, .9, .55, .55]]) { if (!inF(x0, z0, .1)) continue; seg(b, x0, z0, x1, z1, .12, .02, '#a88158', T - .005); const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / .15); for (let k = 0; k <= n; k++) for (const sd of [-1, 1]) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n; b.shape('cyl6', V(x + sd * .05 * (z1 - z0) / Math.hypot(x1 - x0, z1 - z0), YW - .02, z - sd * .05 * (x1 - x0) / Math.hypot(x1 - x0, z1 - z0)), V(.01, T - YW + .02, .01), C('#6e5238')); } person(b, (x0 + x1) / 2, (z0 + z1) / 2, x0 > 0 ? 2 : 4, .015); busyLine(busy, x0, z0, x1, z1, .1); }
    { const x = -1.05, z = .2; b.shape('box', V(x + .1, T + .04, z), V(.22, .012, .05), C('#2fa3d9')); b.shape('box', V(x, T, z), V(.04, .04, .05), C('#5a5a5a')); person(b, x + .18, z, 1, .052); }
    // las palapas con sus hamacas, las palmeras y la gente en la orilla
    const palapa = (x, z, s = 1) => { for (const [dx, dz] of [[-.18, -.13], [.18, -.13], [-.18, .13], [.18, .13]]) b.shape('cyl6', V(x + dx * s, T, z + dz * s), V(.01, .2, .01), C('#7a5a3a')); b.shape('cone4', V(x, T + .2, z), V(.52 * s, .14, .4 * s), C('#c8a458')); bar(b, V(x - .18 * s, T + .12, z - .13 * s), V(x + .18 * s, T + .12, z - .13 * s), .012, COLOR[Math.floor(Math.abs(x * 10)) % 5]); person(b, x, z + .05, Math.floor(Math.abs(z * 10)) % 6); busy.push({ x, z, r: .28 * s }); };
    for (const [x, z] of [[1.0, .1], [1.25, -.55], [-1.5, -.5], [-.95, 1.2]]) if (inF(x, z, .25) && !luna(x, z, .15)) palapa(x, z);
    for (const [x, z] of [[.5, -.1], [.75, -.85], [1.6, .45], [-1.7, .55], [-1.35, .95], [-.55, 1.35], [.35, -1.3]]) if (inF(x, z, .12) && !luna(x, z, .08) && !hits(busy, x, z, .02)) { palm(b, x, T, z, 1.35, r); busy.push({ x, z, r: .1 }); }
    gente(b, r, 18, () => { const x = -1.8 + r() * 3.6, z = -1.4 + r() * 2.7; return hits(busy, x, z, .02) || luna(x, z, .1) || at(x, z) !== 'grass' || !inF(x, z, .2) ? null : [x, z]; });
    // los canales que salen a regar
    strip(b, .35, .85, .35, 2.6, .18, '#7cc8c8', T + .004); strip(b, -1.05, -1.05, -2.5, -1.05, .17, '#7cc8c8', T + .004); busyLine(busy, .35, .85, .35, 2.6, .12); busyLine(busy, -1.05, -1.05, -2.5, -1.05, .12);
    // las huertas de naranjos y los surcos de los campos
    for (let x = -1.2; x < 1.3; x += .26) for (let z = 1.45; z < 2.6; z += .26) { if (!inF(x, z, .1) || hits(busy, x, z, .02)) continue; const o = b.role; b.role = 2.3; b.shape('trunk', V(x, T, z), V(.014, .06, .014), C('#6a5038')); b.shape('oct1', V(x, T + .1, z), V(.08, .07, .08), C('#4f8a3e')); for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (r() - .5) * .1, T + .09 + r() * .06, z + (r() - .5) * .1), V(.014, .014, .014), C('#f0902a')); b.role = o; }
    for (let x = -1.1; x < 1.2; x += .13) { const z0 = -2.5, z1 = -1.8; if (inF(x, -2.15, .1)) strip(b, x, z0, x, z1, .05, '#6a9a3a', T + .006); }
    orilla(b, r, busy, (x, z) => !luna(x, z, .25) && at(x, z) === 'grass' && !hits(busy, x, z, .05), { at, keep: .35 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Caja del Agua =====================
  // La fuente manda: el templete redondo neoclásico de cantera rosa sobre su basamento con escalinata, con sus
  // pilastras, la cornisa, la cúpula y su remate; los cuatro caños de bronce que echan el agua a sus pilas y quien
  // llena su cántaro; en medio de la Calzada de Guadalupe: el camellón con sus fresnos y palmas, las bancas, los
  // faroles, las fachadas de cantera de la calzada, la gente paseando, el organillero y el de los raspados.
  function caja7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11270);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 11270, W.piso);
    const busy = [], X = 0, Z = .05, RB = .42, HB = .6;
    // la calzada: el arroyo de la calle a los lados y el camellón de cantera en medio
    for (const sd of [-1, 1]) strip(b, sd * .95, -2.6, sd * .95, 2.6, .5, '#8a8a84', T + .002);
    strip(b, 0, -2.6, 0, 2.6, 1.4, '#e2d6c0', T + .004); for (const sd of [-1, 1]) strip(b, sd * .7, -2.6, sd * .7, 2.6, .04, CANT2, T + .006);
    for (let z = -2.4; z < 2.5; z += .3) for (const sd of [-1, 1]) if (inF(sd * .4, z, .05) && Math.abs(z - Z) > .8) b.shape('box', V(sd * .4, T + .005, z), V(.28, .006, .14), C('#d4c6ac'));
    // el basamento con su escalinata redonda
    for (let i = 0; i < 4; i++) b.shape('cyl12', V(X, T + i * .035, Z), V(RB + .4 - i * .08, .035, RB + .4 - i * .08), C(i % 2 ? CANT2 : CANT3));
    const Y0 = T + .14;
    // el templete: cuerpo redondo con pilastras y nichos, cornisa, ático, cúpula y remate
    b.shape('cyl12', V(X, Y0, Z), V(RB, HB, RB), C(CANT));
    for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; b.shape('box', V(X + Math.cos(a) * RB, Y0, Z + Math.sin(a) * RB), V(.045, HB, .03), C(CANT2), { rot: E(0, -a + Math.PI / 2, 0) }); if (k % 3 === 1) { const m = a + 6.283 / 24; b.shape('box', V(X + Math.cos(m) * (RB + .004), Y0 + .14, Z + Math.sin(m) * (RB + .004)), V(.07, .22, .008), C(CANT3), { rot: E(0, -m + Math.PI / 2, 0) }); b.shape('cyl12', V(X + Math.cos(m) * (RB + .004), Y0 + .36, Z + Math.sin(m) * (RB + .004)), V(.035, .008, .035), C(CANT3), { rot: E(Math.PI / 2, 0, m - Math.PI / 2) }); } }
    b.shape('cyl12', V(X, Y0 + HB, Z), V(RB + .05, .045, RB + .05), C(CANT2)); b.shape('cyl12', V(X, Y0 + HB + .045, Z), V(RB - .02, .1, RB - .02), C(CANT));
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; b.shape('cyl6', V(X + Math.cos(a) * (RB + .02), Y0 + HB + .045, Z + Math.sin(a) * (RB + .02)), V(.012, .08, .012), C(CANT3)); }
    b.shape('cyl12', V(X, Y0 + HB + .125, Z), V(RB + .03, .02, RB + .03), C(CANT2));
    b.shape('ico2', V(X, Y0 + HB + .14, Z), V(RB - .04, .3, RB - .04), C('#d8b49a'));
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; bar(b, V(X + Math.cos(a) * (RB - .04), Y0 + HB + .15, Z + Math.sin(a) * (RB - .04)), V(X + Math.cos(a) * .06, Y0 + HB + .42, Z + Math.sin(a) * .06), .01, CANT3); }
    b.shape('cyl12', V(X, Y0 + HB + .42, Z), V(.07, .1, .07), C(CANT)); b.shape('ico1', V(X, Y0 + HB + .55, Z), V(.06, .07, .06), C(CANT2)); b.shape('cone6', V(X, Y0 + HB + .61, Z), V(.025, .1, .025), C(CANT3));
    // los cuatro caños de bronce con sus pilas, y quien llena su cántaro
    for (let k = 0; k < 4; k++) { const a = k / 4 * 6.283 + Math.PI / 4, ca = Math.cos(a), sa = Math.sin(a); b.shape('box', V(X + ca * (RB + .04), Y0 + .18, Z + sa * (RB + .04)), V(.03, .03, .09), C('#7a6a3a'), { rot: E(0, -a, 0) }); bar(b, V(X + ca * (RB + .08), Y0 + .18, Z + sa * (RB + .08)), V(X + ca * (RB + .16), Y0 + .02, Z + sa * (RB + .16)), .008, '#cfeef4'); b.shape('cyl12', V(X + ca * (RB + .18), Y0 - .035, Z + sa * (RB + .18)), V(.12, .05, .1), C(CANT2)); b.shape('cyl12', V(X + ca * (RB + .18), Y0 - .033, Z + sa * (RB + .18)), V(.1, .052, .08), C('#7cc4d0')); }
    { const a = Math.PI / 4, x = X + Math.cos(a) * (RB + .34), z = Z + Math.sin(a) * (RB + .34); person(b, x, z, 4, .14); b.shape('ico1', V(x - .03, Y0 + .03, z - .03), V(.025, .03, .025), C('#b8643a')); }
    busy.push({ x: X, z: Z, r: RB + .45 });
    // los fresnos y las palmas del camellón, las bancas y los faroles
    for (let z = -2.3; z < 2.5; z += .5) for (const sd of [-1, 1]) { const x = sd * .55; if (!inF(x, z, .1) || hits(busy, x, z, .02)) continue; if (Math.round(z * 2) % 2) laurel(b, x, z, 1.35, r); else palm(b, x, T, z, 1.4, r); busy.push({ x, z, r: .1 }); }
    for (let z = -2.05; z < 2.3; z += .5) for (const sd of [-1, 1]) { const x = sd * .28; if (!inF(x, z, .1) || hits(busy, x, z, -.02)) continue; banca(b, x, z, Math.PI / 2); if (r() < .6) person(b, x, z, Math.floor(r() * 6), .02); }
    for (let z = -2.2; z < 2.4; z += .7) for (const sd of [-1, 1]) { const x = sd * .66; if (!inF(x, z, .1) || hits(busy, x, z, -.03)) continue; b.shape('cyl6', V(x, T, z), V(.008, .3, .008), C('#2a2a2a')); b.shape('oct1', V(x, T + .31, z), V(.022, .03, .022), C('#f6eccc')); }
    // los coches de la calle
    for (const [x, z, a, k] of [[-.95, -1.4, Math.PI / 2, 0], [-.95, 1.6, Math.PI / 2, 2], [.95, -.4, -Math.PI / 2, 1], [.95, 1.9, -Math.PI / 2, 4]]) if (inF(x, z, .1)) { b.shape('box', V(x, T + .006, z), V(.08, .04, .15), C(COLOR[k])); b.shape('box', V(x, T + .046, z + (a > 0 ? -.01 : .01)), V(.07, .03, .08), C('#cfe0ea')); }
    // las fachadas de cantera de la calzada, sueltas, y alguna casa
    for (let z = -2.3; z < 2.5; z += .46) for (const sd of [-1, 1]) { const x = sd * 1.55; if (!inF(x, z, .18) || r() < .25) continue; const h = .24 + r() * .14; b.shape('box', V(x, T, z), V(.36, h, .4), C(r() < .5 ? CANT : CASAS[Math.floor(r() * 7)])); b.shape('box', V(x, T + h, z), V(.38, .025, .42), C(CANT3)); for (let k = 0; k < 2; k++) { b.shape('box', V(x - sd * .182, T + .04, z - .09 + k * .18), V(.004, .12, .07), C(k ? '#5f7385' : '#5a3a2a')); b.shape('box', V(x - sd * .182, T + h - .1, z - .09 + k * .18), V(.004, .07, .06), C('#5f7385')); } busy.push({ x, z, r: .25 }); }
    // el organillero, el de los raspados, el globero y la gente
    { const x = .3, z = -.85; b.shape('box', V(x, T, z), V(.08, .09, .06), C('#8a3a2a')); person(b, x + .06, z, 0); busy.push({ x, z, r: .1 }); }
    { const x = -.3, z = 1.0; b.shape('box', V(x, T, z), V(.12, .07, .08), C('#f2efe6')); b.shape('box', V(x, T + .07, z), V(.12, .04, .08), C('#e84a8a')); for (const c of ['#e8433a', '#f2c230', '#5aa860']) b.shape('cyl6', V(x + (r() - .5) * .08, T + .11, z), V(.012, .04, .012), C(c)); person(b, x, z - .08, 2); busy.push({ x, z, r: .1 }); }
    globero(b, r, .25, 1.25);
    gente(b, r, 34, () => { const x = (r() - .5) * 1.1, z = -2.4 + r() * 4.8; return hits(busy, x, z, .02) || !inF(x, z, .15) ? null : [x, z]; });
    gente(b, r, 10, () => { const sd = r() < .5 ? -1 : 1, x = sd * (1.25 + r() * .1), z = -2.2 + r() * 4.4; return hits(busy, x, z, .02) || !inF(x, z, .15) ? null : [x, z]; });
    suelto(b, r, busy, (x, z) => Math.abs(x) > 1.85, (x, z) => { if (r() < .5) jacaranda(b, x, z, 1, r); else parkTree(b, x, z, 1, r); }, { keep: .4 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Teatro de la Paz =====================
  // El teatro manda: la fachada neoclásica de cantera con su pórtico de columnas pareadas sobre la escalinata, el
  // frontón, la balaustrada con las estatuas de bronce en lo alto y la figura de la Paz al centro, las puertas con su
  // luz y las carteleras; detrás la sala con su techo; al lado el palacio del Museo de la Máscara; enfrente la plaza
  // del Carmen con su fuente, los laureles, las bancas, la fila para entrar, los vendedores y la gente.
  function teatro7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11280);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 11280, W.piso);
    const busy = [], TX = 0, TZ = -1.25, TW = 1.25, TD = .9, TH = .62, FZ = TZ + TD / 2, BRON = '#5f6a5e';
    // el cuerpo del teatro y la sala detrás
    b.shape('box', V(TX, T, TZ), V(TW, TH, TD), C(CANT)); b.shape('box', V(TX, T + TH, TZ), V(TW + .03, .04, TD + .03), C(CANT2));
    b.shape('box', V(TX, T + TH + .04, TZ - .1), V(TW - .2, .16, TD - .4), C('#8a96a0')); b.shape('box', V(TX, T + TH + .2, TZ - .1), V(TW - .3, .02, TD - .5), C('#6a7680'));
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const z = TZ - TD / 2 + .15 + k * .3; for (const y of [.08, .36]) { b.shape('box', V(TX + sd * (TW / 2 + .003), T + y, z), V(.006, .16, .08), C(CANT3)); b.shape('box', V(TX + sd * (TW / 2 + .005), T + y + .02, z), V(.006, .11, .055), C('#5f7385')); } }
    // la escalinata y el pórtico de columnas pareadas
    for (let i = 0; i < 4; i++) b.shape('box', V(TX, T + i * .025, FZ + .32 - i * .06), V(TW * .78 - i * .02, .025, .1 + i * .06), C(i % 2 ? CANT2 : CANT3));
    const PY = T + .1, CH = .48, PZ = FZ + .14;
    b.shape('box', V(TX, PY - .02, PZ - .05), V(TW * .72, .025, .26), C(CANT2));
    for (const u of [-.4, -.33, -.13, -.06, .06, .13, .33, .4]) { b.shape('cyl12', V(TX + u * TW, PY, PZ), V(.032, CH, .032), C('#f0dcc4')); b.shape('box', V(TX + u * TW, PY + CH, PZ), V(.07, .025, .07), C(CANT2)); b.shape('box', V(TX + u * TW, PY, PZ), V(.07, .03, .07), C(CANT2)); }
    b.shape('box', V(TX, PY + CH + .025, PZ - .06), V(TW * .9, .06, .28), C(CANT)); b.shape('box', V(TX, PY + CH + .085, PZ - .06), V(TW * .92, .02, .3), C(CANT2));
    // las puertas con su luz y las carteleras
    for (const u of [-.23, 0, .23]) { b.shape('box', V(TX + u * TW, T + .1, FZ + .003), V(.11, .22, .006), C('#4a3428')); b.shape('box', V(TX + u * TW, T + .14, FZ + .006), V(.08, .14, .004), C('#f6d88a')); b.shape('cyl12', V(TX + u * TW, T + .32, FZ + .004), V(.055, .004, .055), C('#f6d88a'), { rot: E(Math.PI / 2, 0, 0) }); }
    for (const u of [-.48, .48]) { b.shape('box', V(TX + u * TW, T, FZ + .2), V(.12, .2, .03), C('#3a2a1e')); b.shape('box', V(TX + u * TW, T + .05, FZ + .217), V(.1, .13, .004), C(u < 0 ? '#c8352e' : '#2f6fb5')); }
    // el frontón, la balaustrada con las estatuas y la Paz al centro
    const AY = PY + CH + .105;
    b.shape('box', V(TX, AY, PZ - .06), V(TW * .5, .07, .26), C(CANT)); b.shape('box', V(TX, AY + .07, PZ - .06), V(TW * .32, .06, .26), C(CANT)); b.shape('box', V(TX, AY + .13, PZ - .06), V(TW * .14, .04, .26), C(CANT2));
    b.shape('cyl12', V(TX, AY + .07, PZ + .075), V(.045, .004, .045), C(CANT3), { rot: E(Math.PI / 2, 0, 0) });
    for (let k = 0; k <= 18; k++) { const x = TX - TW * .45 + k * TW * .9 / 18; if (Math.abs(x - TX) < TW * .26) continue; b.shape('cyl6', V(x, AY, PZ + .05), V(.01, .06, .01), C(CANT2)); }
    seg(b, TX - TW * .45, PZ + .05, TX - TW * .26, PZ + .05, .03, .015, CANT2, AY + .06); seg(b, TX + TW * .26, PZ + .05, TX + TW * .45, PZ + .05, .03, .015, CANT2, AY + .06);
    const estatua = (x, z, y, s = 1) => { b.shape('box', V(x, y, z), V(.06 * s, .04 * s, .06 * s), C(CANT2)); b.shape('cone6', V(x, y + .04 * s, z), V(.03 * s, .13 * s, .03 * s), C(BRON)); b.shape('oct1', V(x, y + .18 * s, z), V(.02 * s, .022 * s, .02 * s), C(BRON)); bar(b, V(x, y + .14 * s, z), V(x + .04 * s, y + .2 * s, z + .01), .006 * s, BRON); };
    for (const u of [-.4, -.3, .3, .4]) estatua(TX + u * TW, PZ + .02, AY + .02);
    estatua(TX, PZ - .06, AY + .17, 1.7); { const y = AY + .17; for (const sd of [-1, 1]) b.shape('box', V(TX + sd * .05, y + .2, PZ - .06), V(.07, .03, .006), C(BRON), { rot: E(0, 0, sd * .5) }); }
    busy.push({ x: TX, z: TZ, r: .7 }); busyLine(busy, TX - TW / 2, FZ + .1, TX + TW / 2, FZ + .1, .22);
    // al lado, el palacio del Museo de la Máscara (dos pisos, balcones)
    { const x = 1.45, z = -.55, w = .55, d = .6, h = .5; b.shape('box', V(x, T, z), V(w, h, d), C('#ecd8bc')); b.shape('box', V(x, T + h, z), V(w + .03, .03, d + .03), C(CANT2)); b.shape('box', V(x, T + h * .5, z), V(w + .01, .02, d + .01), C(CANT2)); for (let k = 0; k < 3; k++) { const zz = z - .2 + k * .2; for (const y of [.06, .3]) { b.shape('box', V(x - w / 2 - .003, T + y, zz), V(.006, .15, .07), C(CANT3)); b.shape('box', V(x - w / 2 - .005, T + y + .02, zz), V(.006, .11, .05), C(k === 1 && y < .1 ? '#4a3428' : '#5f7385')); } b.shape('box', V(x - w / 2 - .03, T + .3, zz), V(.05, .01, .09), C('#2a2a2a')); } busy.push({ x, z, r: .4 }); }
    { const x = -1.5, z = -.5; b.shape('box', V(x, T, z), V(.5, .38, .55), C('#f2dfb8')); b.shape('box', V(x, T + .38, z), V(.52, .025, .57), C(CANT2)); for (let k = 0; k < 3; k++) b.shape('box', V(x + .253, T + .08, z - .18 + k * .18), V(.006, .14, .07), C('#5f7385')); busy.push({ x, z, r: .38 }); }
    // la plaza del Carmen: piso, la fuente, los laureles, las bancas
    for (let x = -2.4; x < 2.5; x += .3) for (let z = FZ + .5; z < 2.6; z += .3) if (inF(x, z, .16)) b.shape('box', V(x, T + .002, z), V(.29, .006, .29), C(((Math.round(x / .3) + Math.round(z / .3)) & 1) ? '#e6dcc8' : '#dcd0ba'));
    const FX = .1, FZ2 = 1.05; b.shape('cyl12', V(FX, T, FZ2), V(.34, .06, .34), C(CANT2)); b.shape('cyl12', V(FX, T + .002, FZ2), V(.3, .062, .3), C('#7cc4d0')); b.shape('cyl12', V(FX, T, FZ2), V(.05, .2, .05), C(CANT)); b.shape('cyl12', V(FX, T + .2, FZ2), V(.13, .025, .13), C(CANT2)); b.shape('cyl6', V(FX, T + .225, FZ2), V(.02, .1, .02), C('#cfeef4'));
    busy.push({ x: FX, z: FZ2, r: .38 });
    for (const [x, z] of [[-1.2, .7], [-1.35, 1.35], [1.3, .75], [1.25, 1.45], [-.6, 1.9], [.75, 1.95]]) { if (!inF(x, z, .15) || hits(busy, x, z, .05)) continue; laurel(b, x, z, 1.3, r); busy.push({ x, z, r: .12 }); banca(b, x + .17, z, Math.PI / 2); person(b, x + .17, z, Math.floor(r() * 6), .02); }
    // la fila para entrar, los vendedores y la gente
    for (let k = 0; k < 9; k++) person(b, TX + .55 - k * .07, FZ + .55 + (k % 2) * .03, k);
    for (const [x, z, k] of [[-.75, .5, 2], [.85, .45, 4]]) { if (hits(busy, x, z)) continue; stall(b, x, z, 0, COLOR[k]); person(b, x, z - .1, k); busy.push({ x, z, r: .13 }); }
    globero(b, r, -.35, 1.35);
    gente(b, r, 32, () => { const x = -1.7 + r() * 3.4, z = FZ + .5 + r() * 2; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    suelto(b, r, busy, (x, z) => z < TZ - .1 && Math.abs(x) > TW / 2 + .15, (x, z) => { if (r() < .4) jacaranda(b, x, z, 1, r); else parkTree(b, x, z, 1, r); }, { keep: .4 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Templo del Carmen =====================
  // La fachada manda: el templo de cantera con su portada churrigueresca, la más labrada de la ciudad, con sus
  // estípites, santos y follaje; la torre alta de tres cuerpos y la cúpula de azulejo de colores en gajos con su
  // linternilla; al lado la portada del camarín; el atrio con su reja y sus árboles; enfrente la plaza con la gente,
  // el que vende flores para la Virgen, los boleros y los globos.
  function carmen7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11290);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 11290, W.piso);
    const busy = [], AZUL = ['#2f6fb5', '#f2c230', '#3a9a5a', '#fbf6ec'];
    // la nave, la portada churrigueresca, la torre
    const MX = .1, MZ = -1.05, MW = .62, ML = 1.25, MH = .52;
    b.shape('box', V(MX, T, MZ), V(MW, MH, ML), C(CANT)); b.shape('box', V(MX, T + MH, MZ), V(MW + .03, .03, ML + .03), C(CANT2));
    for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) { const z = MZ - ML / 2 + (i + .5) * ML / 4; b.shape('box', V(MX + sd * (MW / 2 + .02), T, z - ML / 8), V(.04, MH * .9, .07), C(CANT2)); b.shape('box', V(MX + sd * (MW / 2 + .003), T + MH * .55, z), V(.006, .12, .07), C('#5f7385')); }
    b.shape('box', V(MX, T, MZ + ML / 2), V(MW + .08, MH * 1.45, .06), C('#ecd0b2'));
    b.shape('box', V(MX, T + MH * 1.45, MZ + ML / 2), V(MW * .5, .1, .06), C('#ecd0b2')); b.shape('ico1', V(MX, T + MH * 1.45 + .12, MZ + ML / 2), V(.04, .05, .03), C(CANT3));
    retablo(b, r, MX, MZ, { w: MW, l: ML, h: MH * 1.1, relief: '#f4d4b8', leaf: '#c49478', accent: '#f8e4d0', saint: '#f8ece4' });
    // la torre de tres cuerpos
    const TX = MX + MW / 2 + .1, TZ = MZ + ML / 2 - .1, TW = .22;
    b.shape('box', V(TX, T, TZ), V(TW, .78, TW), C('#ecd0b2'));
    let y = T + .78, w = TW;
    for (let k = 0; k < 3; k++) { b.shape('box', V(TX, y, TZ), V(w + .03, .02, w + .03), C(CANT2)); b.shape('box', V(TX, y + .02, TZ), V(w * .9, .2, w * .9), C('#ecd0b2')); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(TX + u * (w * .45 + .002), y + .06, TZ + v * (w * .45 + .002)), V(v ? w * .4 : .004, .12, u ? w * .4 : .004), C(OSCURO)); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(TX + u * w * .45, y + .02, TZ + v * w * .45), V(.012, .2, .012), C(CANT2)); y += .22; w *= .8; }
    b.shape('ico1', V(TX, y, TZ), V(w * .6, w * .7, w * .6), C(AZUL[0])); b.shape('box', V(TX, y + w * .7, TZ), V(.006, .07, .006), C('#2a2a2a')); b.shape('box', V(TX, y + w * .7 + .05, TZ), V(.035, .006, .006), C('#2a2a2a'));
    // la cúpula de azulejo en gajos de colores sobre su tambor, con su linternilla
    const DZ = MZ - .2, DR = .27, DY = T + MH;
    b.shape('cyl12', V(MX, DY, DZ), V(DR + .02, .2, DR + .02), C(CANT)); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; b.shape('box', V(MX + Math.cos(a) * (DR + .022), DY + .06, DZ + Math.sin(a) * (DR + .022)), V(.05, .1, .006), C('#5f7385'), { rot: E(0, -a + Math.PI / 2, 0) }); }
    b.shape('ico2', V(MX, DY + .2, DZ), V(DR, DR * 1.1, DR), C(AZUL[1]));
    for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; for (let j = 0; j < 3; j++) { const e = .2 + j * .42; b.shape('box', V(MX + Math.cos(a) * DR * Math.cos(e) * 1.01, DY + .2 + DR * 1.1 * Math.sin(e), DZ + Math.sin(a) * DR * Math.cos(e) * 1.01), V(.05, .05, .012), C(AZUL[(k + j) % 4]), { rot: E2(-e, -a + Math.PI / 2, 0) }); } }
    b.shape('cyl12', V(MX, DY + .2 + DR * 1.05, DZ), V(.06, .1, .06), C(CANT)); b.shape('ico1', V(MX, DY + .32 + DR * 1.05, DZ), V(.06, .06, .06), C(AZUL[0])); b.shape('box', V(MX, DY + .37 + DR * 1.05, DZ), V(.006, .07, .006), C('#2a2a2a'));
    // la portada del camarín al lado poniente
    { const x = MX - MW / 2 - .002, z = MZ - .1; b.shape('box', V(x - .02, T, z), V(.04, .45, .3), C('#ecd0b2')); retablo(b, r, x - .19, z, { rot: -Math.PI / 2, w: .26, l: .3, h: .32, relief: '#f4d4b8', leaf: '#c49478', accent: '#f8e4d0' }); }
    busy.push({ x: MX, z: MZ, r: .5 }, { x: MX, z: MZ + .45, r: .4 }, { x: TX, z: TZ, r: .18 });
    // el atrio con su reja y sus árboles
    const AZ0 = MZ + ML / 2 + .05, AZ1 = AZ0 + .55;
    b.shape('box', V(MX, T, (AZ0 + AZ1) / 2), V(1.5, .02, AZ1 - AZ0), C('#e2d6c0'));
    for (const sd of [-1, 1]) { seg(b, MX + sd * .75, AZ0, MX + sd * .75, AZ1, .03, .05, CANT2); seg(b, MX + sd * .75, AZ1, MX + sd * .2, AZ1, .03, .05, CANT2); for (let k = 0; k <= 8; k++) b.shape('cyl6', V(MX + sd * (.2 + k * .069), T + .05, AZ1), V(.004, .12, .004), C('#2a2a2a')); b.shape('box', V(MX + sd * .2, T, AZ1), V(.06, .2, .06), C(CANT2)); }
    seg(b, MX - .55, AZ1, MX + .55, AZ1, .008, .006, '#2a2a2a', T + .17);
    for (const [dx, dz] of [[-.55, .25], [.55, .25]]) { laurel(b, MX + dx, AZ0 + dz, 1.3, r); }
    for (let k = 0; k < 6; k++) person(b, MX - .15 + k * .06, AZ0 + .15 + (k % 2) * .08, k);
    busyLine(busy, MX - .75, (AZ0 + AZ1) / 2, MX + .75, (AZ0 + AZ1) / 2, .3);
    // la plaza: piso, bancas, el de las flores, los boleros, globos y gente
    for (let x = -2.4; x < 2.5; x += .3) for (let z = AZ1 + .1; z < 2.6; z += .3) if (inF(x, z, .16)) b.shape('box', V(x, T + .002, z), V(.29, .006, .29), C(((Math.round(x / .3) + Math.round(z / .3)) & 1) ? '#e6dcc8' : '#dcd0ba'));
    { const x = -.75, z = AZ1 + .35; for (let k = 0; k < 6; k++) { b.shape('cyl12', V(x + (k % 3) * .07, T, z + Math.floor(k / 3) * .07), V(.03, .04, .03), C('#6a6a6a')); b.shape('oct1', V(x + (k % 3) * .07, T + .06, z + Math.floor(k / 3) * .07), V(.035, .03, .035), C(['#f2efe6', '#e84a8a', '#f2c230', '#e8433a', '#9b59b6', '#f07a3a'][k])); } person(b, x + .07, z + .17, 3); busy.push({ x: x + .07, z: z + .05, r: .16 }); }
    for (const [x, z] of [[.75, AZ1 + .3], [.95, AZ1 + .3]]) { b.shape('box', V(x, T, z), V(.07, .07, .05), C('#6a4a30')); person(b, x, z + .07, 1, .02); person(b, x, z - .07, 4); busy.push({ x, z, r: .1 }); }
    for (const [x, z] of [[-1.3, 1.1], [1.3, 1.1], [-.3, 1.9], [.6, 2.0]]) { if (!inF(x, z, .15) || hits(busy, x, z, .05)) continue; bed(b, x, z, .3, .3); laurel(b, x, z, 1.25, r); for (const sd of [-1, 1]) { banca(b, x + sd * .22, z, Math.PI / 2); person(b, x + sd * .22, z, Math.floor(r() * 6), .02); } busy.push({ x, z, r: .3 }); }
    globero(b, r, .15, 1.3);
    gente(b, r, 32, () => { const x = -1.8 + r() * 3.6, z = AZ1 + .1 + r() * 2; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    // las casas de cantera a los lados del templo, sueltas
    suelto(b, r, busy, (x, z) => z < AZ0 && Math.abs(x - MX) > .65, (x, z) => { if (r() < .4) casaPiedra(b, r, x, z, Math.atan2(-x, -z), { col: r() < .5 ? CANT : CASAS[Math.floor(r() * 7)], h: .2 }); else if (r() < .5) jacaranda(b, x, z, 1, r); else parkTree(b, x, z, 1, r); }, { keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Tamtoc =====================
  // La gran plataforma redonda manda: El Tizate, el basamento circular huasteco de cuerpos escalonados con su
  // escalinata y su templo de palma arriba; las plataformas redondas chicas alrededor de la plaza; los canales de
  // piedra que traen el agua del manantial a la poza donde yace el Monumento 32, la gran losa labrada, bajo su techo
  // de palma; la Venus de Tamtoc en su pedestal; el sendero con el guía y los visitantes; la selva con ceibas.
  function tamtoc7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11300);
    const canal = (x, z) => (Math.abs(x + .9) < .08 && z < -.5) || (Math.abs(z + .5) < .08 && x > -.98 && x < -.3);
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA_N, (x, z) => canal(x, z) ? 'water' : Math.hypot(x * .8, z - .3) < 1.35 ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA_N(k)), 11300, W.piso);
    const busy = [], HU = ['#c8b48e', '#bca882', '#d2be98', '#b49e78'];
    // la plaza de tierra apisonada
    b.shape('cyl12', V(.2, T + .001, .35), V(1.05, .006, .85), C('#d8c8a4'));
    // El Tizate: plataforma circular de cuerpos escalonados, la escalinata y el templo de palma
    const X = .45, Z = -.75, N = 5, R0 = .62, DH = .1;
    for (let i = 0; i < N; i++) b.shape('cyl12', V(X, T + i * DH, Z), V(R0 - i * .1, DH + .01, R0 - i * .1), C(HU[i % 4]));
    for (let i = 0; i < N; i++) { const rr = R0 - i * .1; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; b.shape('box', V(X + Math.cos(a) * rr, T + i * DH, Z + Math.sin(a) * rr), V(.08, DH + .01, .02), C(HU[(i + k + 1) % 4]), { rot: E(0, -a + Math.PI / 2, 0) }); } }
    for (let i = 0; i < 12; i++) { const z = Z + R0 + .05 - i * .045, y = T + Math.min(N * DH, i * .045); b.shape('box', V(X, y, z), V(.2, .03, .05), C(i % 2 ? '#e0d0aa' : '#d4c49e')); }
    for (const sd of [-1, 1]) bar(b, V(X + sd * .12, T, Z + R0 + .08), V(X + sd * .12, T + N * DH, Z + R0 - .45), .025, HU[3]);
    { const y = T + N * DH; b.shape('cyl12', V(X, y, Z), V(.16, .14, .16), C('#e8dcc0')); b.shape('box', V(X, y, Z + .16), V(.06, .1, .006), C(OSCURO)); b.shape('cone8', V(X, y + .14, Z), V(.22, .2, .22), C('#c8a458')); }
    for (let k = 0; k < 4; k++) person(b, X + (k % 2 ? .05 : -.05), Z + R0 - k * .13, k, Math.min(N * DH, k * .14));
    busy.push({ x: X, z: Z, r: R0 + .08 });
    // las plataformas redondas chicas alrededor de la plaza
    for (const [x, z, rr, n] of [[-.55, .55, .32, 3], [1.15, .35, .28, 2], [.05, 1.4, .3, 2], [-1.3, -.05, .25, 2]]) { if (!inF(x, z, rr)) continue; for (let i = 0; i < n; i++) b.shape('cyl12', V(x, T + i * .07, z), V(rr - i * .08, .08, rr - i * .08), C(HU[(i + 2) % 4])); for (let i = 0; i < 4; i++) b.shape('box', V(x, T + Math.min(n * .07, i * .035), z + rr + .02 - i * .04), V(.1, .025, .04), C('#e0d0aa')); busy.push({ x, z, r: rr + .05 }); }
    // los canales de piedra y la poza con el Monumento 32 bajo su techo de palma
    for (const [x0, z0, x1, z1] of [[-.9, -2.6, -.9, -.5], [-.98, -.5, -.3, -.5]]) { if (!inF(x0, z0, -.2) && !inF(x1, z1, 0)) continue; for (const sd of [-1, 1]) { const dx = z1 === z0 ? 0 : sd * .1, dz = z1 === z0 ? sd * .1 : 0; seg(b, x0 + dx, z0 + dz, x1 + dx, z1 + dz, .05, .04, '#b8a888'); } busyLine(busy, x0, z0, x1, z1, .12); }
    const MX = -.2, MZ = -.45; b.shape('box', V(MX, YW - .01, MZ), V(.62, T - YW + .03, .48), C('#b8a888')); b.shape('box', V(MX, T + .005, MZ), V(.52, .01, .38), C('#5fa8a4'));
    b.shape('box', V(MX, T + .012, MZ), V(.42, .025, .24), C('#a89a80'), { rot: E(0, .1, 0) });
    for (let k = 0; k < 9; k++) b.shape('box', V(MX - .16 + (k % 3) * .16, T + .04, MZ - .07 + Math.floor(k / 3) * .07), V(.06 + (k % 2) * .03, .006, .03), C('#8a7c64'), { rot: E(0, .1 + k * .4, 0) });
    for (const [dx, dz] of [[-.32, -.26], [.32, -.26], [-.32, .26], [.32, .26]]) b.shape('cyl6', V(MX + dx, T, MZ + dz), V(.012, .3, .012), C('#7a5a3a'));
    b.shape('box', V(MX, T + .3, MZ), V(.78, .03, .62), C('#c8a458')); b.shape('cone4', V(MX, T + .33, MZ), V(.5, .08, .4), C('#b89448'));
    for (let k = 0; k < 4; k++) person(b, MX - .2 + k * .13, MZ + .34, k + 1);
    busy.push({ x: MX, z: MZ, r: .42 });
    // la Venus de Tamtoc en su pedestal
    { const x = .85, z = .95; b.shape('box', V(x, T, z), V(.16, .12, .16), C('#c4b49a')); b.shape('cyl12', V(x, T + .12, z), V(.04, .18, .035), C('#b8aa8e')); b.shape('oct1', V(x, T + .33, z), V(.035, .04, .035), C('#b8aa8e')); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .035, T + .2, z), V(.02, .08, .02), C('#a89a80')); for (let k = 0; k < 3; k++) person(b, x - .2 + k * .1, z + .2, k + 2); busy.push({ x, z, r: .2 }); }
    // el sendero con el guía y los visitantes
    const S = [[-.1, 2.6], [-.15, 1.85], [.35, 1.0], [.35, .2]];
    for (let i = 0; i < S.length - 1; i++) { strip(b, ...S[i], ...S[i + 1], .16, '#c8b898', T + .004); busyLine(busy, ...S[i], ...S[i + 1], .1); }
    { const x = -.35, z = .95; person(b, x, z, 0); b.shape('box', V(x, T + .07, z), V(.04, .01, .04), C('#c8a050')); for (let k = 0; k < 6; k++) person(b, x + .1 + (k % 3) * .07, z + .05 + Math.floor(k / 3) * .08, k + 1); }
    gente(b, r, 14, () => { const x = -1 + r() * 2.2, z = -.2 + r() * 1.8; return hits(busy, x, z, .02) || !inF(x, z, .2) || at(x, z) !== 'grass' ? null : [x, z]; });
    for (const [x, z] of [[-1.55, -1.0], [1.55, -.3], [-1.5, 1.2], [1.3, 1.6]]) if (inF(x, z, .2) && !hits(busy, x, z, .05)) { ceiba(b, x, T, z, 1.15, r); busy.push({ x, z, r: .2 }); }
    orilla(b, r, busy, (x, z) => at(x, z) === 'jungle', { at, keep: .85, step: .24 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cascadas de Tamasopo =====================
  // El abanico manda (rehecho 4 dic): la peña alta de travertino en media luna, cubierta de musgo y helechos, por la
  // que el río del norte se reparte en muchos brazos arriba y baja en cortinas anchas casi juntas, como un telón de
  // agua de un lado al otro, hasta la poza grande turquesa con su brisa; la gente nadando y en las llantas, el que se
  // avienta de la peña; el puente colgante de tablas sobre el río de arriba; el balneario con su escalera, las
  // palapas y el salvavidas; el cañaveral del ingenio en la orilla y la selva.
  function tamasopo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11310);
    const X = 0, Z = -.3, R = 1.05, SQ = .75, HP = .55;
    const pozaIn = (x, z) => Math.hypot(x - X, (z - Z) / SQ) < R - .05 && z > Z - .2, arriba = (x, z) => z < Z - R * SQ - .05 && Math.abs(x) < .45 + (Z - R * SQ - z) * .15;
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA_N, (x, z) => pozaIn(x, z) || arriba(x, z) ? 'water' : z > .95 && Math.abs(x) < 1.1 ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA_N(k)), 11310, W.piso);
    const busy = [], TRAV = ['#d8ccb0', '#cbbf9f', '#e0d6bc', '#c2b496'], MUSGO = ['#6f9a48', '#5f8a40', '#7aa852'];
    // la peña en media luna: bloques grandes, con musgo arriba
    const A0 = Math.PI + .2, A1 = 2 * Math.PI - .2;
    for (let a = A0 - .3; a < A1 + .3; a += .14) for (let k = 0; k < 3; k++) { const rr = R + .1 + k * .22, x = X + Math.cos(a) * rr, z = Z + Math.sin(a) * rr * SQ, h = HP * (1 - k * .12) * (a < A0 || a > A1 ? .7 : 1); if (!inF(x, z, .03)) continue; b.shape('box', V(x, T - .02, z), V(.25, h + .02, .25), C(TRAV[(k + Math.floor(a * 7)) & 3]), { rot: E(0, -a, 0) }); b.shape('box', V(x, T + h, z), V(.25, .025, .25), C(MUSGO[(k + Math.floor(a * 7)) % 3]), { rot: E(0, -a, 0) }); }
    const hy = (x, z) => { const d = Math.hypot(x - X, (z - Z) / SQ); return z < Z && d > R && d < R + .7 ? HP : 0; };
    // el río de arriba que llega del norte y se reparte en brazos hasta la orilla de la peña
    for (let z = Z - R * SQ - .3; z > -2.6; z -= .2) { const w = .45 + (Z - R * SQ - z) * .15; if (inF(0, z, .05)) b.shape('box', V(0, T + HP + .028, z), V(w * 2, .012, .21), C('#4ab0b8')); }
    const NF = 9;
    for (let k = 0; k < NF; k++) {
      const a = A0 + (k + .5) * (A1 - A0) / NF, x = X + Math.cos(a) * (R + .02), z = Z + Math.sin(a) * (R + .02) * SQ, xe = X + Math.cos(a) * (R + .5), ze = Z + Math.sin(a) * (R + .5) * SQ;
      strip(b, 0, Z - R * SQ - .35, xe, ze, .1, '#5ab8c0', T + HP + .03); strip(b, xe, ze, x, z, .14, '#5ab8c0', T + HP + .03);
      const w = (R * (A1 - A0) / NF) * 1.05;
      cortina(b, r, x, z, w, YW, T + HP + .035, -a - Math.PI / 2);
      foam(b, x, T + HP + .04, z, .1, -a);
    }
    for (let k = 0; k < 14; k++) { const a = A0 + r() * (A1 - A0), d = R - .15 - r() * .25; b.shape('oct1', V(X + Math.cos(a) * d, YW + .05 + r() * .18, Z + Math.sin(a) * d * SQ), V(.12, .06, .1), C('#f4f8f8'), { sway: .3 }); }
    // la poza grande turquesa con sus islitas
    b.shape('cyl12', V(X, YW - .006, Z), V(R, .012, R * SQ), C('#2fa8b8')); b.shape('cyl12', V(X, YW, Z + .15), V(R * .8, .01, R * SQ * .7), C(TURQ[1]));
    for (const [x, z] of [[-.55, Z + .35], [.6, Z + .45]]) { b.shape('cyl12', V(x, YW, z), V(.12, T - YW + .02, .1), C('#a89a7c')); tree(b, x, T + .02, z, 1.6, r, '#5a8a44'); busy.push({ x, z, r: .14 }); }
    // la gente nadando y en las llantas, el que se avienta de la peña
    for (let k = 0; k < 10; k++) { const a = r() * 3.14, d = .2 + r() * .6, x = X + Math.cos(a) * d, z = Z + .1 + Math.sin(a) * d * .55; if (hits(busy, x, z, -.05)) continue; nadador(b, x, z, k); }
    for (let k = 0; k < 4; k++) { const x = -.6 + k * .38, z = Z + .62 + (k % 2) * .1; b.shape('cyl12', V(x, YW + .004, z), V(.05, .02, .05), C('#2a2a2a')); person(b, x, z, k + 2, YW - T + .005); }
    { const a = A1 - .15, x = X + Math.cos(a) * (R + .2), z = Z + Math.sin(a) * (R + .2) * SQ; person(b, x, z, 1, HP + .02); person(b, x - .1, z + .05, 3, HP + .02); }
    // el puente colgante de tablas sobre el río de arriba
    { const z = -1.75, x0 = -.95, x1 = .95, n = 14; for (let k = 0; k <= n; k++) { const f = k / n; b.shape('box', V(x0 + (x1 - x0) * f, T + HP + .14 - Math.sin(f * Math.PI) * .06, z), V(.06, .008, .1), C('#b08a5e')); } for (const sd of [-1, 1]) bar(b, V(x0, T + HP + .22, z + sd * .05), V(x1, T + HP + .22, z + sd * .05), .002, '#8a7a5a'); for (const x of [x0, x1]) for (const sd of [-1, 1]) b.shape('box', V(x, T + HP, z + sd * .05), V(.014, .24, .014), C('#6a4a30')); for (let k = 0; k < 3; k++) person(b, -.4 + k * .35, z, k + 3, HP + .09); busyLine(busy, x0, z, x1, z, .1); }
    // el balneario: la escalera, las palapas y el salvavidas
    escalones(b, -1.45, -.5, T + HP, -1.1, .35, T, .14); busyLine(busy, -1.45, -.5, -1.1, .35, .12);
    for (const [x, z] of [[-.75, 1.25], [.0, 1.5], [.85, 1.2]]) { if (!inF(x, z, .25)) continue; for (const [dx, dz] of [[-.2, -.14], [.2, -.14], [-.2, .14], [.2, .14]]) b.shape('cyl6', V(x + dx, T, z + dz), V(.01, .2, .01), C('#7a5a3a')); b.shape('cone4', V(x, T + .2, z), V(.56, .14, .44), C('#c8a458')); b.shape('box', V(x, T, z), V(.14, .05, .1), C('#fbf6ec')); for (const e of [-1, 1]) person(b, x, z + e * .08, Math.floor(r() * 6), .01); busy.push({ x, z, r: .3 }); }
    { const x = 1.0, z = .7; for (const e of [-1, 1]) b.shape('box', V(x + e * .03, T, z), V(.008, .26, .008), C('#e8e0d0')); b.shape('box', V(x, T + .26, z), V(.09, .012, .07), C('#e8433a')); person(b, x, z, 1, .26); busy.push({ x, z, r: .1 }); }
    gente(b, r, 14, () => { const x = -1.2 + r() * 2.4, z = .8 + r() * 1.3; return hits(busy, x, z, .02) || at(x, z) !== 'grass' || !inF(x, z, .2) ? null : [x, z]; });
    // el cañaveral en la orilla del sureste y la selva
    for (let k = 0; k < 40; k++) { const x = 1.25 + r() * 1.1, z = .6 + r() * 1.1; if (!inF(x, z, .1) || hits(busy, x, z, .02)) continue; const o = b.role; b.role = 1; bar(b, V(x, T, z), V(x + (r() - .5) * .04, T + .22 + r() * .06, z), .006, '#8ab84a'); b.shape('cone4', V(x, T + .2, z), V(.04, .08, .02), C('#9ac85a'), { rot: E(0, r() * 3, .4) }); b.role = o; busy.push({ x, z, r: .04 }); }
    for (const [x, z] of [[-1.7, -1.0], [1.65, -1.05], [-1.6, .75]]) if (inF(x, z, .2) && !hits(busy, x, z, .05)) { ceiba(b, x, T + hy(x, z), z, 1.1, r); busy.push({ x, z, r: .2 }); }
    orilla(b, r, busy, (x, z) => at(x, z) === 'jungle' && !arriba(x, z) && Math.hypot(x - X, (z - Z) / SQ) > R + .3, { at, keep: .8, step: .23, y: (x, z) => T + hy(x, z) + (hy(x, z) ? .025 : 0) });
    g.add(mesh(b));
    return g;
  }

  // ===================== Plaza de Armas de San Luis =====================
  // La catedral manda: la catedral barroca de cantera rosa con sus dos torres altas y la fachada en tres calles con
  // los apóstoles, mirando a la plaza; enfrente el Palacio de Gobierno neoclásico de dos pisos con su balcón y su
  // reloj; en medio el jardín con el kiosko porfiriano, los laureles de la India podados en cubo, las bancas, los
  // faroles, los boleros, el globero y la gente; los portales a un lado.
  function plaza7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11320);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 11320, W.piso);
    const busy = [], X0 = -.75, X1 = .75, Z0 = -.55, Z1 = .95, MX = (X0 + X1) / 2, MZ = (Z0 + Z1) / 2;
    // las calles alrededor de la plaza
    for (const [x0, z0, x1, z1] of [[-2.5, Z0 - .2, 2.5, Z0 - .2], [-2.5, Z1 + .2, 2.5, Z1 + .2], [X0 - .2, -2.6, X0 - .2, 2.6], [X1 + .2, -2.6, X1 + .2, 2.6]]) strip(b, x0, z0, x1, z1, .3, '#c8bca4', T + .002);
    // la catedral al norte, con sus dos torres y la fachada en tres calles
    const CZ = -1.55, CW = .78, CL = 1.0, CH = .5;
    b.shape('box', V(MX, T, CZ), V(CW, CH, CL), C(CANT)); b.shape('box', V(MX, T + CH, CZ), V(CW + .03, .03, CL + .03), C(CANT2));
    const FZ = CZ + CL / 2;
    b.shape('box', V(MX, T, FZ), V(CW - .1, CH * 1.35, .05), C('#ecd0b2'));
    for (const u of [-.2, 0, .2]) { b.shape('box', V(MX + u, T, FZ + .03), V(.15, CH * 1.3, .02), C(u ? CANT2 : '#f4d4b8')); for (const y of [.25, .45]) { b.shape('box', V(MX + u, T + y, FZ + .045), V(.07, .1, .01), C(OSCURO)); b.shape('cyl6', V(MX + u, T + y + .01, FZ + .05), V(.014, .07, .014), C('#f8ece4')); b.shape('oct1', V(MX + u, T + y + .09, FZ + .05), V(.013, .013, .013), C('#f8ece4')); } }
    b.shape('box', V(MX, T, FZ + .045), V(.1, .2, .006), C('#4a3428')); b.shape('box', V(MX, T + CH * 1.35, FZ), V(.3, .1, .05), C('#ecd0b2'));
    for (const sd of [-1, 1]) torre(b, MX + sd * (CW / 2 - .02), FZ - .1, { w: .24, h1: CH + .12 });
    b.shape('cyl12', V(MX, T + CH, CZ - .2), V(.22, .14, .22), C(CANT)); b.shape('ico2', V(MX, T + CH + .14, CZ - .2), V(.22, .24, .22), C('#e0b890')); b.shape('cyl12', V(MX, T + CH + .36, CZ - .2), V(.05, .08, .05), C(CANT)); b.shape('ico1', V(MX, T + CH + .46, CZ - .2), V(.05, .05, .05), C('#e0b890'));
    busy.push({ x: MX, z: CZ, r: .62 }, { x: MX - .4, z: FZ, r: .2 }, { x: MX + .4, z: FZ, r: .2 });
    // el Palacio de Gobierno al poniente, de dos pisos con balcón y reloj
    { const x = -1.65, z = MZ, w = .5, l = 1.5, h = .5; b.shape('box', V(x, T, z), V(w, h, l), C('#ecdcc4')); b.shape('box', V(x, T + h, z), V(w + .03, .03, l + .03), C(CANT2)); b.shape('box', V(x, T + h * .5, z), V(w + .01, .02, l + .01), C(CANT2));
      for (let k = 0; k < 7; k++) { const zz = z - l / 2 + (k + .5) * l / 7; for (const y of [.06, .3]) { b.shape('box', V(x + w / 2 + .003, T + y, zz), V(.006, .15, .08), C(CANT3)); b.shape('box', V(x + w / 2 + .005, T + y + .02, zz), V(.006, .11, .055), C(k === 3 && y < .1 ? '#4a3428' : '#5f7385')); } }
      b.shape('box', V(x + w / 2 + .04, T + .28, z), V(.08, .015, l * .8), C(CANT2)); seg(b, x + w / 2 + .08, z - l * .4, x + w / 2 + .08, z + l * .4, .008, .05, '#2a2a2a', T + .295);
      b.shape('box', V(x + .05, T + h, z), V(.3, .16, .32), C('#ecdcc4')); b.shape('cyl12', V(x + .205, T + h + .09, z), V(.06, .006, .06), C('#fbfaf4'), { rot: E(0, 0, Math.PI / 2) }); b.shape('box', V(x + .05, T + h + .16, z), V(.006, .1, .006), C('#3a3a3a')); b.shape('box', V(x + .05, T + h + .23, z + .05), V(.004, .06, .1), C('#2f8a4a'));
      person(b, x + w / 2 + .05, z, 2, .3); busy.push({ x, z: z - .4, r: .38 }, { x, z: z + .4, r: .38 }); }
    // los portales al oriente
    for (let k = 0; k < 3; k++) { const z = MZ - .55 + k * .55, x = 1.55; b.shape('box', V(x + .1, T, z), V(.3, .36, .5), C(CASAS[(k * 3) % 7])); b.shape('box', V(x + .1, T + .36, z), V(.32, .02, .52), C(CANT2)); busy.push({ x: x + .1, z, r: .3 }); }
    arcos(b, 1.4, MZ - .8, 1.4, MZ + .8, 8, .22, CANT2, true);
    for (let k = 0; k < 5; k++) { const z = MZ - .6 + k * .3; b.shape('box', V(1.3, T, z), V(.08, .05, .06), C('#fbf6ec')); person(b, 1.24, z, k, .01); }
    // el jardín: andadores en cruz, los laureles en cubo, el kiosko
    b.shape('box', V(MX, T + .002, MZ), V(X1 - X0, .008, Z1 - Z0), C('#e2d6c0'));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = MX + sx * (X1 - X0) / 4 + sx * .04, z = MZ + sz * (Z1 - Z0) / 4 + sz * .04; bed(b, x, z, (X1 - X0) / 2 - .3, (Z1 - Z0) / 2 - .3); for (const [dx, dz] of [[-.13, -.13], [.13, .13]]) { const o = b.role; b.role = 2.5; b.shape('trunk', V(x + dx, T, z + dz), V(.016, .12, .016), C('#6a5038')); b.shape('box', V(x + dx, T + .12, z + dz), V(.17, .14, .17), C('#3f7a3a'), { sway: .1 }); b.role = o; } }
    kiosko(b, MX, MZ, 1.25, '#5f8a7a'); busy.push({ x: MX, z: MZ, r: .4 });
    for (const sd of [-1, 1]) for (const k of [-1, 1]) { banca(b, MX + sd * .5, MZ + k * .08, Math.PI / 2); person(b, MX + sd * .5, MZ + k * .08, 3 + k, .02); banca(b, MX + k * .08, MZ + sd * .62, 0); person(b, MX + k * .08, MZ + sd * .62, 2 - k, .02); }
    for (const [x, z] of [[X0, Z0], [X1, Z0], [X0, Z1], [X1, Z1]]) { b.shape('cyl6', V(x, T, z), V(.008, .32, .008), C('#2a2a2a')); b.shape('oct1', V(x, T + .33, z), V(.024, .032, .024), C('#f6eccc')); }
    busyLine(busy, X0, Z0, X1, Z0, .12); busyLine(busy, X0, Z1, X1, Z1, .12); busyLine(busy, X0, Z0, X0, Z1, .12); busyLine(busy, X1, Z0, X1, Z1, .12);
    // los boleros, el globero y la gente
    for (const [x, z] of [[X0 + .15, Z1 + .05], [X0 + .35, Z1 + .05]]) { b.shape('box', V(x, T, z), V(.07, .07, .05), C('#6a4a30')); person(b, x, z + .07, 1, .02); person(b, x, z - .07, 4); }
    globero(b, r, MX + .25, Z1 - .1);
    gente(b, r, 30, () => { const x = X0 - .3 + r() * (X1 - X0 + .6), z = Z0 - .3 + r() * (Z1 - Z0 + .6); return hits(busy, x, z, .01) || !inF(x, z, .15) ? null : [x, z]; });
    gente(b, r, 12, () => { const x = -1.3 + r() * 2.6, z = Z1 + .3 + r() * 1.3; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    suelto(b, r, busy, (x, z) => z > Z1 + .4, (x, z) => { if (r() < .4) casaPiedra(b, r, x, z, Math.atan2(-x, -z), { col: r() < .5 ? CANT : CASAS[Math.floor(r() * 7)], h: .2 }); else if (r() < .5) jacaranda(b, x, z, 1, r); else parkTree(b, x, z, 1, r); }, { keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Túnel de Ogarrio =====================
  // La boca del túnel manda: la portada de piedra labrada con su arco y la oscuridad adentro, metida en la sierra
  // seca, con la capillita de la Virgen a un lado; el camino empedrado que llega, la caseta, la fila de willys de
  // colores esperando su turno y uno entrando; los caballos con sus jinetes, la recua de burros con leña; las ruinas
  // de las casas mineras y el malacate; los puestos de gorditas; órganos, yucas y nopales en las lomas.
  function ogarrio7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11330);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, (x, z) => Math.abs(x - .1) < .7 && z > -1.0 ? 'grass' : 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 11330, W.piso);
    const busy = [];
    // la sierra del norte, de donde sale la boca
    const hy = lomas(b, [[.1, -1.75, 1.5, .85, 1.0, '#c4ae84'], [-1.55, -.75, .75, .7, .55, '#bca880'], [1.6, -.8, .7, .65, .5, '#c8b48a']]);
    // la portada de piedra labrada con su arco
    const PX = .1, PZ = -1.05, PW = .72, PH = .78;
    b.shape('box', V(PX, T - .02, PZ - .06), V(PW, PH, .2), C('#b4a284'));
    for (let k = 0; k < 7; k++) for (let j = 0; j < 6; j++) if (r() < .35) b.shape('box', V(PX - PW / 2 + .05 + k * .1, T + .04 + j * .12, PZ + .045), V(.09, .1, .006), C(PIEDRA[(k + j) & 3]));
    b.shape('box', V(PX, T - .02, PZ + .046), V(.32, .4, .01), C('#141210')); b.shape('cyl12', V(PX, T + .38, PZ + .046), V(.16, .01, .16), C('#141210'), { rot: E(Math.PI / 2, 0, 0) });
    for (let k = 0; k < 9; k++) { const a = Math.PI * k / 8; b.shape('box', V(PX + Math.cos(a) * .2, T + .38 + Math.sin(a) * .2, PZ + .05), V(.07, .05, .02), C('#d0bc98'), { rot: E(0, 0, a - Math.PI / 2) }); }
    b.shape('box', V(PX, T + PH - .02, PZ - .02), V(PW + .06, .05, .26), C('#a89270')); b.shape('box', V(PX, T + .66, PZ + .052), V(.34, .06, .006), C('#e8dcc0')); for (let k = 0; k < 5; k++) b.shape('box', V(PX - .12 + k * .06, T + .67, PZ + .056), V(.03, .035, .003), C('#5a4a3a'));
    for (const sd of [-1, 1]) b.shape('box', V(PX + sd * (PW / 2 + .04), T - .02, PZ), V(.1, PH * .7, .16), C('#a89270'));
    busy.push({ x: PX, z: PZ, r: .45 });
    // la capillita de la Virgen a un lado de la boca
    { const x = PX + .62, z = PZ + .25; b.shape('box', V(x, T, z), V(.16, .2, .12), C('#f2efe6')); b.shape('cone4', V(x, T + .2, z), V(.14, .08, .1), C(CANT3)); b.shape('box', V(x, T + .05, z + .062), V(.06, .1, .004), C('#2f6fb5')); for (let k = 0; k < 5; k++) b.shape('cyl6', V(x - .06 + k * .03, T, z + .1), V(.006, .03, .006), C('#f6eccc')); person(b, x - .05, z + .16, 3); busy.push({ x, z, r: .14 }); }
    // el camino empedrado, la caseta, los willys en fila y uno entrando
    const CAM = [[.2, 2.6], [.05, 1.2], [.1, 0], [.1, PZ + .1]];
    for (let i = 0; i < CAM.length - 1; i++) { const [x0, z0] = CAM[i], [x1, z1] = CAM[i + 1], n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .1); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n; if (inF(x, z, .05)) b.shape('box', V(x, T + .004, z), V(.34, .01, .11), C(k % 2 ? '#a89a80' : '#b4a68c')); } busyLine(busy, x0, z0, x1, z1, .2); }
    willys(b, .1, PZ + .22, Math.PI, '#3a6a3a', 3);
    for (const [z, col] of [[.0, '#c8352e'], [.3, '#2f6fb5'], [.6, '#f2c230'], [.9, '#f2efe6'], [1.2, '#3a6a3a']]) willys(b, .1, z, Math.PI, col, 2);
    { const x = -.4, z = .2; b.shape('box', V(x, T, z), V(.18, .16, .14), C('#f2efe6')); b.shape('box', V(x, T + .16, z), V(.22, .02, .18), C('#c8352e')); b.shape('box', V(x + .091, T + .07, z), V(.004, .05, .08), C('#5f7385')); person(b, x + .05, z, 1); busy.push({ x, z, r: .13 }); }
    for (let k = 0; k < 7; k++) person(b, -.3 + (k % 2) * .06, .55 + k * .1, k);
    // los caballos con sus jinetes y la recua de burros con leña
    for (const [x, z, a, col, j] of [[.55, -.35, Math.PI + .2, '#8a5a3a', 2], [.75, .1, Math.PI, '#5a3a2a', 4], [.62, .55, Math.PI - .1, '#c8a070', 1]]) { caballo(b, x, z, a, col, j); busy.push({ x, z, r: .12 }); }
    for (let k = 0; k < 4; k++) { const x = -.75 - k * .15, z = -.3 + k * .2; caballo(b, x, z, Math.PI * .8, '#7a7068', -1); b.shape('box', V(x, T + .11, z), V(.09, .03, .04), C('#8a6a48'), { rot: E(0, .4, 0) }); busy.push({ x, z, r: .1 }); }
    person(b, -.55, -.45, 0);
    // las ruinas mineras y el malacate
    for (const [x, z, a] of [[-1.35, .45, .3], [-1.6, .95, .1], [1.45, .75, -.2], [1.25, 1.3, .2]]) if (inF(x, z, .15)) { casaPiedra(b, r, x, z, a, { ruina: true, w: .28, h: .2 }); busy.push({ x, z, r: .18 }); }
    { const x = -1.5, z = -.55, y = T + hy(x, z); for (const sd of [-1, 1]) bar(b, V(x + sd * .12, y - .02, z), V(x, y + .45, z), .015, '#6a4a30'); b.shape('cyl12', V(x, y + .42, z), V(.06, .01, .06), C('#3a3a3a'), { rot: E(Math.PI / 2, 0, 0) }); busy.push({ x, z, r: .18 }); }
    // los puestos de gorditas con su comal
    for (const [x, z, k] of [[-.55, 1.35, 2], [.75, 1.6, 0], [-.35, 1.9, 4]]) { if (!inF(x, z, .15) || hits(busy, x, z)) continue; stall(b, x, z, 0, COLOR[k]); humo(b, r, x, T + .1, z, 2); person(b, x, z - .1, k); busy.push({ x, z, r: .13 }); }
    gente(b, r, 16, () => { const x = -1.1 + r() * 2.3, z = -.4 + r() * 2.6; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => at(x, z) === 'desert' || Math.abs(x - .1) > 1.0, { at, keep: .6, y: (x, z) => T + hy(x, z) });
    g.add(mesh(b));
    return g;
  }

  // ===================== Santuario de Guadalupe =====================
  // El santuario manda: el templo barroco de cantera con sus dos torres altas de tres cuerpos, la portada labrada y la
  // cúpula, al final de su calzada; el atrio grande con su barda y sus rejas, los peregrinos que llegan con su
  // estandarte, los danzantes con penacho en rueda frente a la puerta; la calzada arbolada que llega del sur con sus
  // bancas y faroles; los puestos de veladoras, estampas y dulces; la gente.
  function santuario7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11340);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 11340, W.piso);
    const busy = [], SX = 0, SZ = -1.45, SW = .7, SL = .95, SH = .46;
    // el templo: nave, portada labrada, dos torres altas de tres cuerpos y la cúpula
    b.shape('box', V(SX, T, SZ), V(SW, SH, SL), C(CANT)); b.shape('box', V(SX, T + SH, SZ), V(SW + .03, .03, SL + .03), C(CANT2));
    const FZ = SZ + SL / 2;
    b.shape('box', V(SX, T, FZ), V(SW - .14, SH * 1.4, .05), C('#ecd0b2')); b.shape('box', V(SX, T + SH * 1.4, FZ), V(.24, .12, .05), C('#ecd0b2')); b.shape('ico1', V(SX, T + SH * 1.4 + .14, FZ), V(.04, .05, .03), C(CANT3));
    retablo(b, r, SX, SZ, { w: SW - .14, l: SL, h: SH * 1.05, relief: '#f4d4b8', leaf: '#c49478', accent: '#f8e4d0', saint: '#f8ece4' });
    for (const sd of [-1, 1]) torre(b, SX + sd * (SW / 2 + .02), FZ - .1, { w: .26, h1: SH + .2 });
    b.shape('cyl12', V(SX, T + SH, SZ - .2), V(.24, .15, .24), C(CANT)); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; b.shape('box', V(SX + Math.cos(a) * .245, T + SH + .04, SZ - .2 + Math.sin(a) * .245), V(.05, .08, .006), C('#5f7385'), { rot: E(0, -a + Math.PI / 2, 0) }); }
    b.shape('ico2', V(SX, T + SH + .15, SZ - .2), V(.24, .26, .24), C('#d8b49a')); b.shape('cyl12', V(SX, T + SH + .39, SZ - .2), V(.05, .08, .05), C(CANT)); b.shape('ico1', V(SX, T + SH + .49, SZ - .2), V(.05, .05, .05), C('#d8b49a'));
    busy.push({ x: SX, z: SZ, r: .6 }, { x: SX - .4, z: FZ, r: .2 }, { x: SX + .4, z: FZ, r: .2 });
    // el atrio grande con su barda, sus rejas y su arco
    const A0 = FZ + .06, A1 = A0 + .95, AW = 1.0;
    b.shape('box', V(SX, T + .001, (A0 + A1) / 2), V(AW * 2, .01, A1 - A0), C('#e6dcc8'));
    for (const sd of [-1, 1]) { seg(b, SX + sd * AW, A0, SX + sd * AW, A1, .05, .12, CANT2); seg(b, SX + sd * AW, A1, SX + sd * .22, A1, .05, .06, CANT2); for (let k = 0; k <= 8; k++) b.shape('cyl6', V(SX + sd * (.22 + k * .0975), T + .06, A1), V(.004, .1, .004), C('#2a2a2a')); for (const z of [A0 + .1, A1]) { b.shape('box', V(SX + sd * AW, T, z), V(.09, .22, .09), C(CANT2)); b.shape('ico1', V(SX + sd * AW, T + .25, z), V(.04, .05, .04), C(CANT3)); } }
    for (const sd of [-1, 1]) b.shape('box', V(SX + sd * .22, T, A1), V(.08, .34, .1), C(CANT)); bar(b, V(SX - .22, T + .34, A1), V(SX, T + .44, A1), .03, CANT); bar(b, V(SX + .22, T + .34, A1), V(SX, T + .44, A1), .03, CANT);
    busyLine(busy, SX - AW, A0, SX - AW, A1, .08); busyLine(busy, SX + AW, A0, SX + AW, A1, .08); busyLine(busy, SX - AW, A1, SX - .25, A1, .08); busyLine(busy, SX + .25, A1, SX + AW, A1, .08);
    // los danzantes con penacho en rueda frente a la puerta, y los peregrinos con su estandarte
    { const x = SX, z = A0 + .45; for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283, px = x + Math.cos(a) * .22, pz = z + Math.sin(a) * .18; person(b, px, pz, k % 2 ? 0 : 4); b.shape('cone6', V(px, T + .065, pz), V(.025, .06, .025), C(COLOR[k % 5])); for (let m = 0; m < 3; m++) b.shape('box', V(px + (m - 1) * .012, T + .1, pz), V(.004, .05, .004), C(['#e8433a', '#f2c230', '#3a9a5a'][m])); } person(b, x, z, 2); b.shape('cyl12', V(x, T, z - .05), V(.03, .05, .03), C('#a8643a')); busy.push({ x, z, r: .3 }); }
    for (let k = 0; k < 8; k++) person(b, SX - .55 + (k % 2) * .07, A0 + .25 + k * .08, k);
    { const x = SX - .5, z = A0 + .2; b.shape('box', V(x, T, z), V(.006, .3, .006), C('#5a4a3a')); b.shape('box', V(x + .045, T + .2, z), V(.09, .1, .006), C('#f2efe6')); b.shape('box', V(x + .045, T + .21, z + .004), V(.05, .07, .003), C('#2f6f5a')); }
    for (const sd of [-1, 1]) { laurel(b, SX + sd * .72, A0 + .3, 1.3, r); laurel(b, SX + sd * .72, A0 + .72, 1.2, r); }
    // la calzada arbolada que llega del sur, con bancas y faroles
    strip(b, SX, A1 + .05, SX, 2.6, .8, '#e2d6c0', T + .003);
    for (let z = A1 + .25; z < 2.6; z += .38) for (const sd of [-1, 1]) { const x = SX + sd * .5; if (!inF(x, z, .1)) continue; laurel(b, x, z, 1.35, r); busy.push({ x, z, r: .1 }); if (inF(x, z + .19, .1)) { b.shape('cyl6', V(x, T, z + .19), V(.008, .3, .008), C('#2a2a2a')); b.shape('oct1', V(x, T + .31, z + .19), V(.024, .032, .024), C('#f6eccc')); } }
    for (let z = A1 + .44; z < 2.5; z += .38) for (const sd of [-1, 1]) { const x = SX + sd * .3; if (!inF(x, z, .1)) continue; banca(b, x, z, Math.PI / 2); if (r() < .6) person(b, x, z, Math.floor(r() * 6), .02); }
    // los puestos de veladoras, estampas y dulces
    for (const [x, z, k] of [[-1.25, A1 + .15, 1], [-1.3, A1 + .55, 4], [1.25, A1 + .15, 2], [1.3, A1 + .55, 0], [-1.15, A0 + .2, 3]]) { if (!inF(x, z, .15) || hits(busy, x, z)) continue; stall(b, x, z, x < 0 ? Math.PI / 2 : -Math.PI / 2, COLOR[k]); for (let m = 0; m < 4; m++) b.shape('cyl6', V(x + (m - 1.5) * .02, T + .055, z), V(.008, .025, .008), C(['#fbf6ec', '#e8433a', '#f2c230', '#2f6fb5'][m])); person(b, x + (x < 0 ? .1 : -.1), z, k); busy.push({ x, z, r: .13 }); }
    globero(b, r, SX + .2, A1 + .35);
    gente(b, r, 26, () => { const x = SX + (r() - .5) * .6, z = A1 + .1 + r() * 1.5; return hits(busy, x, z, .01) || !inF(x, z, .2) ? null : [x, z]; });
    gente(b, r, 14, () => { const x = SX + (r() - .5) * 1.8, z = A0 + .05 + r() * .85; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    suelto(b, r, busy, (x, z) => Math.abs(x - SX) > 1.15 && (z < A0 || Math.abs(x) > 1.55), (x, z) => { if (r() < .4) casaPiedra(b, r, x, z, Math.atan2(-x, -z), { col: CASAS[Math.floor(r() * 7)], h: .18 }); else if (r() < .5) jacaranda(b, x, z, 1, r); else parkTree(b, x, z, 1, r); }, { keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Rebozos de Santa María (rincón de 3) =====================
  // El rebozo manda: el patio del taller con los rebozos de seda colgados en sus lazos, largos, de colores y con sus
  // barbas (el empuntado) cayendo; las rebozeras anudando las barbas en su mesa larga, el telar de otate con su
  // tejedora; la casa-taller de adobe con su portal; el puesto de las cajitas de madera taraceada; la jacaranda.
  function rebozos3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11400);
    const W = cunas(T3, lado(T3, TP, (x, z) => 'town'));
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 11400, W.piso);
    const busy = [], SEDA = ['#2f4ab8', '#8a2a4a', '#3a3a3a', '#3a6a5a', '#6a3a8a', '#b8432e', '#c8a050', '#2a6a8a'];
    // el patio de tierra apisonada
    b.shape('cyl12', V(.55, T + .001, .95), V(.95, .006, .8), C('#dccca8'));
    // la casa-taller de adobe con su portal
    const HX = .25, HZ = .05; b.shape('box', V(HX, T, HZ), V(.85, .3, .32), C('#e8c8a0')); b.shape('box', V(HX, T, HZ), V(.86, .035, .33), C('#b8643a')); b.shape('box', V(HX, T + .3, HZ), V(.88, .02, .35), C('#f2e8d8'));
    for (let k = 0; k < 5; k++) { const x = HX - .34 + k * .17; b.shape('cyl6', V(x, T, HZ + .26), V(.014, .26, .014), C('#7a5a3a')); if (k < 4) { b.shape('box', V(x + .085, T, HZ + .162), V(.05, .14, .006), C(k === 1 ? '#5a3a2a' : '#3e5a6a')); } }
    b.shape('box', V(HX, T + .26, HZ + .2), V(.9, .02, .16), C('#b8553a'), { rot: E(-.15, 0, 0) });
    busy.push({ x: HX, z: HZ + .08, r: .45 }); busyLine(busy, HX - .42, HZ + .1, HX + .42, HZ + .1, .22);
    // los rebozos colgados en sus lazos, con sus barbas
    for (const [x0, z0, x1, z1] of [[-.35, .75, .55, .75], [.15, 1.2, 1.15, 1.05], [-.2, 1.6, .55, 1.7]]) {
      if (!inT3(x0, z0, .08) || !inT3(x1, z1, .08)) continue;
      for (const [x, z] of [[x0, z0], [x1, z1]]) b.shape('cyl6', V(x, T, z), V(.012, .32, .012), C('#7a5a3a'));
      bar(b, V(x0, T + .31, z0), V(x1, T + .31, z1), .002, '#d9c8a8');
      const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / .13), a = -Math.atan2(z1 - z0, x1 - x0);
      for (let k = 0; k < n; k++) { const f = (k + .5) / n, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f, col = SEDA[(k + Math.round(x0 * 5)) & 7]; b.shape('box', V(x, T + .12, z), V(.1, .19, .006), C(col), { rot: E(0, a, 0), sway: .4 }); for (let m = 0; m < 4; m++) b.shape('box', V(x - .036 + m * .024, T + .06, z), V(.006, .06, .004), C(col), { rot: E(0, a, 0), sway: .5 }); for (let m = 0; m < 3; m++) b.shape('box', V(x, T + .16 + m * .04, z + .004), V(.1, .006, .002), C(SEDA[(k + m + 3) & 7]), { rot: E(0, a, 0) }); }
      busyLine(busy, x0, z0, x1, z1, .1);
    }
    // la mesa larga del empuntado con las rebozeras
    { const x = .95, z = .45; b.shape('box', V(x, T + .06, z), V(.5, .015, .14), C('#a88158')); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .22, T, z), V(.02, .06, .12), C('#7a5a3a')); for (let k = 0; k < 3; k++) { b.shape('box', V(x - .15 + k * .15, T + .075, z), V(.1, .004, .12), C(SEDA[k * 2])); for (let m = 0; m < 5; m++) b.shape('box', V(x - .19 + k * .15 + m * .02, T + .075, z + .07), V(.004, .004, .04), C(SEDA[k * 2])); person(b, x - .15 + k * .15, z + .12, k + 2); } busy.push({ x, z, r: .3 }); }
    // el telar de otate con la tejedora
    { const x = -.4, z = 1.15, a = .5; for (const sd of [-1, 1]) b.shape('cyl6', V(x + Math.cos(a) * sd * .12, T, z - Math.sin(a) * sd * .12), V(.01, .2, .01), C('#a88a5a')); bar(b, V(x - Math.cos(a) * .12, T + .2, z + Math.sin(a) * .12), V(x + Math.cos(a) * .12, T + .2, z - Math.sin(a) * .12), .008, '#a88a5a'); for (let k = 0; k < 9; k++) { const u = -.1 + k * .025; bar(b, V(x + Math.cos(a) * u, T + .2, z - Math.sin(a) * u), V(x + Math.cos(a) * u + Math.sin(a) * .3, T + .04, z - Math.sin(a) * u + Math.cos(a) * .3), .0015, SEDA[k & 7]); } person(b, x + Math.sin(a) * .34, z + Math.cos(a) * .34, 4, -.015); busy.push({ x: x + Math.sin(a) * .15, z: z + Math.cos(a) * .15, r: .22 }); }
    // el puesto de las cajitas taraceadas
    { const x = 1.35, z = 1.35; stall(b, x, z, -Math.PI / 2, COLOR[2]); for (let k = 0; k < 6; k++) b.shape('box', V(x - .02 + (k % 2) * .04, T + .055 + Math.floor(k / 2) * .022, z - .04 + (k % 3) * .03), V(.035, .02, .025), C(['#a8703a', '#c8904a', '#8a5a2a'][k % 3])); person(b, x + .1, z, 1); busy.push({ x, z, r: .14 }); }
    { const x = 1.6, z = .55; jacaranda(b, x, z, 1.1, r); busy.push({ x, z, r: .15 }); }
    gente(b, r, 8, () => { const x = -.2 + r() * 1.6, z = .5 + r() * 1.5; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05) && (z > 1.9 || x > 1.7), { at: () => 'grass', keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Queso de tuna (rincón de 3) =====================
  // Los peroles mandan: los cazos de cobre grandes sobre su fogón de piedra, con la miel de tuna hirviendo y su humo,
  // quien la menea con la pala larga; la mesa de los bloques del queso de tuna oreándose y las cajas; la nopalera
  // cargada de tunas rojas con las cosechadoras y sus canastos; la ramada de carrizo y el jacal de piedra; el burro
  // cargado; órganos y yucas del altiplano.
  function quesotuna3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11410);
    const W = cunas(T3, lado(T3, DESIERTO, (x, z) => Math.hypot(x - .45, z - .65) < .7 ? 'grass' : 'desert')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(DESIERTO)), 11410, W.piso);
    const busy = [];
    // la ramada de carrizo y el jacal de piedra
    const RX = .35, RZ = .45;
    for (const [dx, dz] of [[-.32, -.22], [.32, -.22], [-.32, .22], [.32, .22]]) b.shape('cyl6', V(RX + dx, T, RZ + dz), V(.014, .3, .014), C('#7a5a3a'));
    b.shape('box', V(RX, T + .3, RZ), V(.75, .02, .52), C('#c8b070')); for (let k = 0; k < 9; k++) b.shape('box', V(RX - .34 + k * .085, T + .315, RZ), V(.02, .01, .52), C('#b8a060'));
    casaPiedra(b, r, -.25, .0, .2, { w: .4, h: .22, d: .3 }); busy.push({ x: -.25, z: 0, r: .28 });
    // los peroles de cobre en su fogón, con la miel hirviendo
    for (const [dx, dz] of [[-.17, 0], [.17, .02]]) { const x = RX + dx, z = RZ + dz; b.shape('box', V(x, T, z), V(.22, .08, .2), C('#8a7c66')); b.shape('box', V(x, T + .002, z + .101), V(.07, .05, .006), C('#f28a1a')); b.shape('cyl12', V(x, T + .08, z), V(.1, .07, .1), C('#b8643a')); b.shape('cyl12', V(x, T + .145, z), V(.085, .008, .085), C('#8a2a3a')); humo(b, r, x, T + .2, z, 4); }
    { const x = RX + .02, z = RZ + .2; person(b, x, z, 2); bar(b, V(x, T + .08, z), V(x - .1, T + .16, z - .15), .004, '#8a6a48'); }
    busy.push({ x: RX, z: RZ, r: .42 });
    // la mesa de los bloques oreándose y las cajas
    { const x = 1.05, z = .5; b.shape('box', V(x, T + .07, z), V(.44, .015, .2), C('#a88158')); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .2, T, z), V(.02, .07, .18), C('#7a5a3a')); for (let k = 0; k < 8; k++) b.shape('box', V(x - .17 + (k % 4) * .11, T + .085, z - .05 + Math.floor(k / 4) * .1), V(.08, .035, .06), C(k % 3 ? '#6a2a2a' : '#7a3a2a')); for (let k = 0; k < 3; k++) b.shape('box', V(x + .3, T + k * .045, z - .05 + (k % 2) * .03), V(.1, .045, .08), C('#c8a070')); person(b, x, z + .15, 4); busy.push({ x, z, r: .32 }); }
    // la nopalera cargada de tunas, con las cosechadoras y sus canastos
    const tunal = (x, z) => { nopal(b, x, T, z, 2.0, r); for (let k = 0; k < 6; k++) b.shape('oct1', V(x + (r() - .5) * .14, T + .12 + r() * .14, z + (r() - .5) * .1), V(.018, .022, .018), C(k % 3 ? '#c82a4a' : '#e8a030')); busy.push({ x, z, r: .12 }); };
    for (let k = 0; k < 16; k++) { const x = -.3 + (k % 4) * .28 + (Math.floor(k / 4) % 2) * .14, z = 1.05 + Math.floor(k / 4) * .3; if (!inT3(x, z, .1) || hits(busy, x, z, .02)) continue; tunal(x, z); }
    for (const [x, z, i] of [[.25, 1.2, 1], [.55, 1.6, 3]]) if (inT3(x, z, .1)) { person(b, x, z, i); b.shape('cyl12', V(x + .05, T, z + .03), V(.035, .04, .035), C('#c8a868')); b.shape('oct1', V(x + .05, T + .04, z + .03), V(.03, .015, .03), C('#c82a4a')); }
    // el burro cargado y las plantas del altiplano
    { const x = .95, z = .95; caballo(b, x, z, -2.3, '#7a7068'); for (const sd of [-1, 1]) b.shape('cyl12', V(x + sd * .035, T + .07, z), V(.03, .04, .03), C('#c8a868')); busy.push({ x, z, r: .12 }); }
    orilla3(b, r, busy, (x, z) => at(x, z) === 'desert', { at, keep: .6 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Zacahuil (rincón de 3) =====================
  // El horno manda: el horno de tierra con su boca encendida y su humo, y el zacahuil enorme —el tamal de metro y
  // medio envuelto en hojas de plátano— que entre cuatro sacan en su tabla; la mesa con la cazuela de la masa y las
  // hojas; el comedor de palapa con la gente formada con su plato; el platanar y la selva de la Huasteca.
  function zacahuil3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11420);
    const W = cunas(T3, lado(T3, SELVA_N, (x, z) => Math.hypot(x - .5, z - .8) < .72 ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(SELVA_N)), 11420, W.piso);
    const busy = [], HOJA = '#4f8a3e';
    // el horno de tierra con su boca encendida
    const HX = .2, HZ = .35; b.shape('ico2', V(HX, T - .02, HZ), V(.3, .26, .26), C('#a8704a')); b.shape('cyl12', V(HX, T + .2, HZ), V(.06, .06, .06), C('#8a5a3a'));
    b.shape('box', V(HX, T, HZ + .24), V(.14, .1, .04), C('#2a1e18')); b.shape('cone4', V(HX, T, HZ + .25), V(.05, .06, .03), C('#f28a1a')); humo(b, r, HX, T + .28, HZ, 5);
    for (let k = 0; k < 6; k++) b.shape('cyl6', V(HX + .32 + (k % 3) * .04, T + Math.floor(k / 3) * .035, HZ + .1), V(.016, .2, .016), C('#8a6a48'), { rot: E(Math.PI / 2, 0, .2) });
    busy.push({ x: HX, z: HZ, r: .35 });
    // el zacahuil enorme en su tabla, entre cuatro
    { const x = .75, z = .8, a = .3; b.shape('box', V(x, T + .07, z), V(.6, .012, .16), C('#a88158'), { rot: E(0, a, 0) }); b.shape('cyl12', V(x, T + .13, z), V(.06, .5, .065), C(HOJA), { rot: E(0, a, Math.PI / 2) }); for (let k = 0; k < 5; k++) b.shape('cyl12', V(x + Math.cos(a) * (-.2 + k * .1), T + .13, z - Math.sin(a) * (-.2 + k * .1)), V(.068, .01, .072), C('#3f7a32'), { rot: E(0, a, Math.PI / 2) }); for (const [u, v] of [[-.25, -.12], [.25, -.12], [-.25, .12], [.25, .12]]) person(b, x + Math.cos(a) * u + Math.sin(a) * v, z - Math.sin(a) * u + Math.cos(a) * v, Math.round(u * 8 + v * 20) & 7); busy.push({ x, z, r: .36 }); }
    // la mesa con la cazuela de la masa y las hojas
    { const x = -.25, z = .95; b.shape('box', V(x, T + .07, z), V(.36, .015, .18), C('#a88158')); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .16, T, z), V(.02, .07, .16), C('#7a5a3a')); b.shape('cyl12', V(x - .06, T + .085, z), V(.07, .04, .07), C('#a8643a')); b.shape('cyl12', V(x - .06, T + .12, z), V(.06, .006, .06), C('#c8452e')); for (let k = 0; k < 3; k++) b.shape('box', V(x + .1, T + .088 + k * .006, z), V(.12, .004, .1), C(HOJA), { rot: E(0, k * .3, 0) }); person(b, x, z - .13, 3); busy.push({ x, z, r: .22 }); }
    // el comedor de palapa con la fila de gente
    { const x = .95, z = 1.55; for (const [dx, dz] of [[-.22, -.15], [.22, -.15], [-.22, .15], [.22, .15]]) b.shape('cyl6', V(x + dx, T, z + dz), V(.01, .22, .01), C('#7a5a3a')); b.shape('cone4', V(x, T + .22, z), V(.62, .14, .48), C('#c8a458')); for (let k = 0; k < 2; k++) { b.shape('box', V(x - .1 + k * .2, T, z), V(.13, .05, .1), C('#fbf6ec')); for (const e of [-1, 1]) person(b, x - .1 + k * .2, z + e * .08, k + e + 3, .01); } busy.push({ x, z, r: .34 }); }
    for (let k = 0; k < 6; k++) { const x = .45 - k * .03, z = 1.15 + k * .09; person(b, x, z, k + 1); b.shape('cyl12', V(x + .02, T + .045, z - .02), V(.02, .004, .02), C('#fbf6ec')); }
    // el platanar y la selva
    for (let k = 0; k < 10; k++) { const x = 1.5 + r() * .8, z = .5 + r() * .8; if (!inT3(x, z, .1) || hits(busy, x, z, .05)) continue; bigLeaf(b, x, T, z, 1.6, r); busy.push({ x, z, r: .12 }); }
    orilla3(b, r, busy, (x, z) => at(x, z) === 'jungle', { at, keep: .75 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Taller de cantera (rincón de 3) =====================
  // La cantera manda: el frente del banco de piedra rosa cortado en escalones, con los canteros sacando bloques y el
  // polipasto en su tripié; el patio con los bloques apilados; los canteros labrando bajo su lona con el mazo y el
  // cincel; las piezas terminadas en fila —columnas, una fuente, un ángel, un marco de ventana—; la camioneta
  // cargando; el monte con encinos alrededor.
  function cantera3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11430);
    const W = cunas(T3, lado(T3, MONTE, (x, z) => Math.hypot(x - .5, z - .9) < .75 ? 'grass' : z < .5 ? 'grass' : 'forest')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(MONTE)), 11430, W.piso);
    const busy = [], ROS = ['#e6b8a0', '#dcaa90', '#eec4ae', '#d29e86'];
    // el frente del banco cortado en escalones
    for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) { const x = -.5 + k * .24, z = -.3 + i * .14, h = .5 - i * .12; if (!inT3(x, z, .03)) continue; b.shape('box', V(x, T - .02, z), V(.25, h, .15), C(ROS[(i + k) & 3])); }
    { const x = .2, z = .1; for (const [u, v] of [[-1, 0], [1, 0], [0, -1]]) bar(b, V(x + u * .14, T, z + v * .14 + .05), V(x, T + .45, z), .01, '#6a4a30'); bar(b, V(x, T + .45, z), V(x, T + .2, z), .002, '#3a3a3a'); b.shape('box', V(x, T + .12, z), V(.12, .08, .08), C(ROS[0])); }
    for (const [x, z, y] of [[-.3, -.1, .38], [.5, .0, .26], [.05, .22, .14]]) person(b, x, z, Math.round(x * 10) & 7, y);
    busy.push({ x: .2, z: -.15, r: .75 });
    // el patio con los bloques apilados
    for (let k = 0; k < 7; k++) { const x = .9 + (k % 3) * .17, z = .45 + Math.floor(k / 3) * .14; if (!inT3(x, z, .1)) continue; b.shape('box', V(x, T, z), V(.15, .1, .12), C(ROS[k & 3])); if (k < 3) b.shape('box', V(x, T + .1, z), V(.14, .08, .11), C(ROS[(k + 2) & 3])); }
    busy.push({ x: 1.07, z: .6, r: .3 });
    // los canteros labrando bajo su lona
    { const x = .15, z = .8; for (const [dx, dz] of [[-.26, -.16], [.26, -.16], [-.26, .16], [.26, .16]]) b.shape('cyl6', V(x + dx, T, z + dz), V(.01, .26, .01), C('#7a5a3a')); b.shape('box', V(x, T + .26, z), V(.6, .012, .38), C('#c8c0a8')); for (let k = 0; k < 3; k++) { const px = x - .18 + k * .18; b.shape('box', V(px, T, z), V(.12, .08, .1), C(ROS[k])); person(b, px, z + .1, k + 1); bar(b, V(px + .02, T + .07, z + .08), V(px + .01, T + .1, z + .03), .006, '#8a8a8a'); } busy.push({ x, z, r: .36 }); }
    // las piezas terminadas en fila
    const FZ = 1.35;
    for (let k = 0; k < 2; k++) { const x = -.25 + k * .14; b.shape('box', V(x, T, FZ), V(.08, .03, .08), C(ROS[2])); b.shape('cyl12', V(x, T + .03, FZ), V(.03, .38, .03), C(ROS[0])); b.shape('box', V(x, T + .41, FZ), V(.08, .03, .08), C(ROS[2])); }
    { const x = .3, z = FZ; b.shape('cyl12', V(x, T, z), V(.14, .06, .14), C(ROS[1])); b.shape('cyl12', V(x, T + .002, z), V(.11, .062, .11), C('#d4c4b0')); b.shape('cyl12', V(x, T, z), V(.025, .16, .025), C(ROS[0])); b.shape('cyl12', V(x, T + .16, z), V(.06, .02, .06), C(ROS[3])); }
    { const x = .7, z = FZ + .05; b.shape('box', V(x, T, z), V(.1, .08, .1), C(ROS[2])); b.shape('cone6', V(x, T + .08, z), V(.04, .17, .04), C(ROS[0])); b.shape('oct1', V(x, T + .27, z), V(.025, .028, .025), C(ROS[0])); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .05, T + .2, z - .01), V(.06, .1, .006), C(ROS[3]), { rot: E(0, 0, sd * .5) }); }
    { const x = .2, z = 1.75; b.shape('box', V(x, T, z), V(.3, .04, .05), C(ROS[1])); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .13, T + .04, z), V(.04, .3, .05), C(ROS[1])); b.shape('box', V(x, T + .34, z), V(.34, .05, .06), C(ROS[3])); }
    busyLine(busy, -.3, FZ, .75, FZ, .14); busy.push({ x: .2, z: 1.75, r: .2 });
    // la camioneta cargando
    { const x = 1.25, z = 1.15; b.shape('box', V(x, T + .02, z), V(.16, .07, .3), C('#c8352e'), { rot: E(0, .5, 0) }); b.shape('box', V(x + Math.sin(.5) * .1, T + .09, z + Math.cos(.5) * .1), V(.14, .06, .09), C('#cfe0ea'), { rot: E(0, .5, 0) }); b.shape('box', V(x - Math.sin(.5) * .06, T + .09, z - Math.cos(.5) * .06), V(.12, .06, .1), C(ROS[0]), { rot: E(0, .5, 0) }); person(b, x - .15, z + .05, 3); busy.push({ x, z, r: .2 }); }
    orilla3(b, r, busy, (x, z) => at(x, z) === 'forest' || (at(x, z) === 'grass' && r() < .3), { at, keep: .65 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Enchiladas potosinas (rincón de 3) =====================
  // El comal manda: la cocina de humo con su fogón de ladrillo y el comal grande con las enchiladas rojas dobladas,
  // las cocineras echándolas; las cazuelas de la masa con chile, las ristras de chile ancho colgadas; la fonda de
  // portal con sus mesas de mantel de cuadros y el papel picado; la gente comiendo y la que llega.
  function enchiladas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11440);
    const W = cunas(T3, lado(T3, TP, (x, z) => 'town'));
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 11440, W.piso);
    const busy = [];
    // la fonda de portal
    const FX = .4, FZ = .05; b.shape('box', V(FX, T, FZ), V(1.0, .3, .3), C('#e8945a')); b.shape('box', V(FX, T, FZ), V(1.01, .035, .31), C('#8a3a2a')); b.shape('box', V(FX, T + .3, FZ), V(1.03, .02, .33), C('#f2e8d8'));
    arcos(b, FX - .48, FZ + .32, FX + .48, FZ + .32, 4, .24, '#e8945a', true);
    b.shape('box', V(FX, T + .26, FZ + .24), V(1.0, .02, .18), C('#f2e8d8'));
    b.shape('box', V(FX, T + .22, FZ + .155), V(.32, .06, .006), C('#fbf6ec')); for (let k = 0; k < 5; k++) b.shape('box', V(FX - .12 + k * .06, T + .225, FZ + .159), V(.035, .04, .003), C('#c8352e'));
    busy.push({ x: FX, z: FZ + .15, r: .55 });
    // el fogón con el comal de las enchiladas y las cocineras
    { const x = .2, z = .7; b.shape('box', V(x, T, z), V(.36, .12, .26), C('#b8643a')); b.shape('box', V(x, T + .002, z + .131), V(.1, .07, .006), C('#2a1e18')); b.shape('cone4', V(x, T, z + .135), V(.04, .05, .02), C('#f28a1a')); b.shape('cyl12', V(x, T + .12, z), V(.15, .012, .11), C('#3a3a3a')); for (let k = 0; k < 7; k++) b.shape('box', V(x - .1 + (k % 4) * .065, T + .134, z - .04 + Math.floor(k / 4) * .07), V(.05, .008, .035), C('#c8352e'), { rot: E(0, k * .5, 0) }); humo(b, r, x + .05, T + .16, z, 3); for (const [dx, i] of [[-.12, 4], [.12, 1]]) person(b, x + dx, z - .18, i); busy.push({ x, z, r: .26 }); }
    // las cazuelas y las ristras de chile ancho
    { const x = -.25, z = .65; b.shape('box', V(x, T + .07, z), V(.24, .015, .18), C('#a88158')); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .1, T, z), V(.02, .07, .16), C('#7a5a3a')); for (let k = 0; k < 3; k++) { b.shape('cyl12', V(x - .07 + k * .07, T + .085, z), V(.035, .03, .035), C('#a8643a')); b.shape('cyl12', V(x - .07 + k * .07, T + .113, z), V(.03, .004, .03), C(['#c8452e', '#e8c060', '#f2efe6'][k])); } busy.push({ x, z, r: .16 }); }
    for (const x of [-.15, .05, .95]) for (let k = 0; k < 6; k++) b.shape('cone4', V(x, T + .25 - k * .028, FZ + .33), V(.016, .03, .012), C(k % 2 ? '#7a1a1a' : '#8a2a1a'), { rot: E(Math.PI, 0, 0) });
    // las mesas de mantel de cuadros con la gente comiendo, y el papel picado
    for (const [x, z] of [[.85, .75], [1.25, .95], [.6, 1.25], [1.0, 1.45], [.25, 1.6]]) { if (!inT3(x, z, .15)) continue; b.shape('box', V(x, T + .06, z), V(.18, .012, .14), C('#fbf6ec')); for (let k = 0; k < 4; k++) b.shape('box', V(x - .06 + (k % 2) * .12, T + .067, z - .035 + Math.floor(k / 2) * .07), V(.05, .003, .03), C('#c8352e')); for (const e of [-1, 1]) { person(b, x + e * .12, z, Math.round(x * 7 + e) & 7); b.shape('cyl12', V(x + e * .05, T + .068, z), V(.025, .004, .025), C('#f2efe6')); } busy.push({ x, z, r: .17 }); }
    for (const [x0, z0, x1, z1] of [[FX - .45, FZ + .5, .85, 1.55], [FX + .45, FZ + .5, .2, 1.85]]) { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / .07), a = -Math.atan2(z1 - z0, x1 - x0); bar(b, V(x0, T + .38, z0), V(x1, T + .38, z1), .0015, '#d9c8a8'); for (let k = 1; k < n; k++) { const f = k / n; b.shape('box', V(x0 + (x1 - x0) * f, T + .35 - Math.sin(f * Math.PI) * .04, z0 + (z1 - z0) * f), V(.045, .05, .002), C(COLOR[k % 7]), { rot: E(0, a, 0), sway: .4 }); } }
    gente(b, r, 10, () => { const x = -.2 + r() * 1.8, z = .55 + r() * 1.5; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05) && (z > 2.0 || x > 1.75 || x < -.6), { at: () => 'grass', keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Piloncillo (rincón de 3) =====================
  // La hornilla manda: la hornilla larga de ladrillo con su chimenea y su humo, y la fila de pailas de cobre con el
  // jugo de caña hirviendo, quienes lo menean y lo pasan de una a otra; el trapiche que muele la caña con su mula
  // dando vueltas; las gaveras de madera con los conos de piloncillo y los conos ya envueltos en hoja, apilados; los
  // montones de caña y el bagazo, la carreta con sus bueyes; el cañaveral y la selva.
  function piloncillo3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(11450);
    const W = cunas(T3, lado(T3, SELVA_N, (x, z) => Math.hypot(x - .45, z - .75) < .75 ? 'grass' : 'jungle')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(SELVA_N)), 11450, W.piso);
    const busy = [], PIL = '#8a4a1a';
    // la hornilla larga con su chimenea y las pailas
    const HX = .35, HZ = .3, HL = .9;
    b.shape('box', V(HX, T, HZ), V(HL, .12, .24), C('#b8643a')); b.shape('box', V(HX - HL / 2 - .02, T, HZ), V(.06, .08, .1), C('#2a1e18')); b.shape('cone4', V(HX - HL / 2 - .03, T, HZ), V(.04, .05, .05), C('#f28a1a'));
    b.shape('box', V(HX + HL / 2 + .05, T, HZ), V(.12, .6, .12), C('#a8543a')); humo(b, r, HX + HL / 2 + .05, T + .64, HZ, 5);
    for (let k = 0; k < 4; k++) { const x = HX - .33 + k * .22; b.shape('cyl12', V(x, T + .12, HZ), V(.09, .05, .09), C('#b8743a')); b.shape('cyl12', V(x, T + .165, HZ), V(.078, .006, .078), C(['#c8a040', '#b88a30', '#a8702a', '#8a5020'][k])); humo(b, r, x, T + .2, HZ, 2); }
    for (const [dx, i] of [[-.2, 1], [.1, 3], [.35, 5]]) { const x = HX + dx, z = HZ + .2; person(b, x, z, i); bar(b, V(x, T + .07, z), V(x - .03, T + .2, z - .18), .004, '#8a6a48'); }
    busy.push({ x: HX, z: HZ, r: .55 });
    // el trapiche con su mula dando vueltas
    { const x = -.3, z = .9; b.shape('cyl12', V(x, T, z), V(.08, .16, .08), C('#5a5a5a')); b.shape('cyl12', V(x, T + .16, z), V(.1, .03, .1), C('#3a3a3a')); bar(b, V(x, T + .2, z), V(x + .4, T + .12, z + .1), .01, '#7a5a3a'); caballo(b, x + .42, z + .1, 1.8, '#6a5a4a'); for (let k = 0; k < 6; k++) b.shape('cyl6', V(x - .15, T + .02, z - .1 + k * .025), V(.008, .3, .008), C('#a8b850'), { rot: E(0, .3, Math.PI / 2) }); person(b, x - .1, z + .15, 2); b.shape('cyl12', V(x + .12, T, z - .08), V(.05, .05, .05), C('#a8a49a')); busy.push({ x: x + .15, z, r: .4 }); }
    // las gaveras con los conos y los conos envueltos apilados
    { const x = .95, z = .85; b.shape('box', V(x, T + .05, z), V(.4, .03, .16), C('#8a6040')); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .18, T, z), V(.02, .05, .14), C('#6a4a30')); for (let k = 0; k < 10; k++) b.shape('cone6', V(x - .16 + (k % 5) * .08, T + .08, z - .035 + Math.floor(k / 5) * .07), V(.025, .05, .025), C(PIL), { rot: E(Math.PI, 0, 0) }); person(b, x, z + .14, 4); busy.push({ x, z, r: .25 }); }
    { const x = 1.2, z = 1.3; for (let k = 0; k < 9; k++) b.shape('cyl12', V(x + (k % 3) * .07, T + Math.floor(k / 3) * .05, z), V(.032, .05, .032), C(k % 2 ? '#c8b070' : '#b8a060'), { rot: E(Math.PI / 2, 0, 0) }); busy.push({ x: x + .07, z, r: .14 }); }
    // los montones de caña y el bagazo, la carreta con sus bueyes
    { const x = .35, z = 1.3; for (let k = 0; k < 14; k++) b.shape('cyl6', V(x + (r() - .5) * .1, T + .015 + (k % 4) * .02, z + (k - 7) * .015), V(.009, .4, .009), C(k % 2 ? '#a8b850' : '#c8b850'), { rot: E(0, .2, Math.PI / 2) }); b.shape('ico1', V(x - .35, T, z + .1), V(.15, .08, .12), C('#d8c890')); busy.push({ x, z, r: .25 }, { x: x - .35, z: z + .1, r: .15 }); }
    { const x = .55, z = 1.85, a = .3; b.shape('box', V(x, T + .07, z), V(.22, .06, .14), C('#8a6040'), { rot: E(0, a, 0) }); for (const sd of [-1, 1]) b.shape('cyl12', V(x + Math.sin(a) * sd * .02, T + .06, z + sd * .08), V(.06, .012, .06), C('#6a4a30'), { rot: E(Math.PI / 2, 0, 0) }); for (let k = 0; k < 6; k++) b.shape('cyl6', V(x, T + .13 + (k % 2) * .02, z - .05 + k * .02), V(.008, .26, .008), C('#a8b850'), { rot: E(0, a, Math.PI / 2) }); for (const sd of [-1, 1]) { const bx = x + .3, bz = z + sd * .06; b.shape('box', V(bx, T + .05, bz), V(.12, .06, .045), C('#e8dcc8')); b.shape('box', V(bx + .07, T + .07, bz), V(.04, .045, .035), C('#e8dcc8')); for (const u of [-1, 1]) for (const v of [-1, 1]) b.shape('box', V(bx + u * .04, T, bz + v * .015), V(.012, .05, .012), C('#4a3a2a')); } busy.push({ x: x + .15, z, r: .28 }); }
    // el cañaveral y la selva
    for (let k = 0; k < 60; k++) { const x = -.6 + r() * 1.0, z = 1.3 + r() * 1.3; if (!inT3(x, z, .08) || hits(busy, x, z, .02) || at(x, z) !== 'jungle') continue; const o = b.role; b.role = 1; bar(b, V(x, T, z), V(x + (r() - .5) * .04, T + .24 + r() * .06, z), .006, '#8ab84a'); b.shape('cone4', V(x, T + .22, z), V(.04, .08, .02), C('#9ac85a'), { rot: E(0, r() * 3, .4) }); b.role = o; busy.push({ x, z, r: .045 }); }
    orilla3(b, r, busy, (x, z) => at(x, z) === 'jungle', { at, keep: .7 });
    g.add(mesh(b));
    return g;
  }

  return {
    slp_pozas7: { name: 'Las Pozas de Xilitla · 7', cells: FLOWER7, make: pozas7 },
    slp_tamul7: { name: 'Cascada de Tamul · 7', cells: FLOWER7, make: tamul7 },
    slp_golondrinas7: { name: 'Sótano de las Golondrinas · 7', cells: FLOWER7, make: golondrinas7 },
    slp_catorce7: { name: 'Real de Catorce · 7', cells: FLOWER7, make: catorce7 },
    slp_puentedios7: { name: 'Puente de Dios · 7', cells: FLOWER7, make: puentedios7 },
    slp_micos7: { name: 'Cascadas de Micos · 7', cells: FLOWER7, make: micos7 },
    slp_medialuna7: { name: 'La Media Luna · 7', cells: FLOWER7, make: medialuna7 },
    slp_caja7: { name: 'Caja del Agua · 7', cells: FLOWER7, make: caja7 },
    slp_teatro7: { name: 'Teatro de la Paz · 7', cells: FLOWER7, make: teatro7 },
    slp_carmen7: { name: 'Templo del Carmen · 7', cells: FLOWER7, make: carmen7 },
    slp_tamtoc7: { name: 'Tamtoc · 7', cells: FLOWER7, make: tamtoc7 },
    slp_tamasopo7: { name: 'Cascadas de Tamasopo · 7', cells: FLOWER7, make: tamasopo7 },
    slp_plaza7: { name: 'Plaza de Armas de San Luis · 7', cells: FLOWER7, make: plaza7 },
    slp_ogarrio7: { name: 'Túnel de Ogarrio · 7', cells: FLOWER7, make: ogarrio7 },
    slp_santuario7: { name: 'Santuario de Guadalupe · 7', cells: FLOWER7, make: santuario7 },
    slp_rebozos3: { name: 'Rebozos de Santa María · 3', cells: T3, make: rebozos3 },
    slp_quesotuna3: { name: 'Queso de tuna · 3', cells: T3, make: quesotuna3 },
    slp_zacahuil3: { name: 'Zacahuil · 3', cells: T3, make: zacahuil3 },
    slp_cantera3: { name: 'Taller de cantera · 3', cells: T3, make: cantera3 },
    slp_enchiladas3: { name: 'Enchiladas potosinas · 3', cells: T3, make: enchiladas3 },
    slp_piloncillo3: { name: 'Piloncillo · 3', cells: T3, make: piloncillo3 },
  };
}
