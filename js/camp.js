// Un solo archivo por estado (4 dic): aquí están todas las joyas y rincones de Campeche, hechos a mano (joyas de 7,
// rincones de 3; ids de estados-piezas.js con su huella: camp_murallas7, camp_jipi3…). El monumento manda, con
// espacio abierto y gente; orillas SUELTAS de selva baja o de palmas; el Golfo, la arena, el río y la laguna por
// cuñas (cunas/conMar). Herramientas comunes en mano-kit.js (las de la península: na, selva, escalera…).
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { palm, palapa, foam, mangrove, monkey, ceiba } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
const E2 = (x, y, z) => new THREE.Euler(x, y, z, 'YXZ'); // primero se inclina y luego se gira (cañones, ruedas)
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste (los tramos de engine.js)
const SIDE = (...t) => k => t[k];
const TP = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const SELVA = SIDE('jungle', 'grass', 'jungle', 'jungle', 'grass', 'jungle');
const COAST = SIDE('beach', 'beach', 'beach', 'beach', 'grass', 'beach');
const PLAYA = SIDE('beach', 'beach', 'beach', 'beach', 'beach', 'beach');
// piedra maya: caliza clara con pátina gris
const PIEDRA = ['#d8ccb0', '#cdc0a2', '#c2b496', '#d2c6aa'];
const PATINA = '#a89e88', OSCURO = '#3a2e26';
// la piedra de las murallas y los fuertes: más dorada y gastada
const MURO = ['#d2c4a2', '#c6b794', '#dacdae'], MURO_T = '#ad9f80';
// las casas del centro de Campeche: colores pastel fuertes con cornisa blanca
const CASAS = ['#f2c230', '#f08a6a', '#7fc4d4', '#f4b6c8', '#a6d8a0', '#f6dc98', '#e8945a', '#c4b0e0', '#86cdb8'];
const GOLFO = ['#9adcc8', '#74c8c0', '#56b0b8', '#4296ac']; // de la orilla a lo hondo
const LANCHA = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#fbf6ec', '#9b59b6'];
const VERDES = ['#5f8f44', '#6a9a4a', '#567f3e', '#78a452'];

export function campPiezas(K) {
  const { T, mesh, floorBlend, person, strip, parkTree } = K;
  const { inF, hits, byMid, outerOf, grove, busyLine, humo, seg, bed, kiosko, banca, iglesia, laurel,
    T3, inT3, out3, fill3, gente, cunas, conMar, puntos, puntos3, sombrilla, YW, YB, na, mestiza, selva, escalera, cerro, mancha, ondula, lancha, pelicano } = manoKit(K);

  // ---------- reusables de Campeche ----------
  const junto = (at, x, z, t, d) => [[d, 0], [-d, 0], [0, d], [0, -d]].some(([a, c]) => at(x + a, z + c) === t);
  const tierra = (at, x, z, d) => [[d, 0], [-d, 0], [0, d], [0, -d]].some(([a, c]) => at(x + a, z + c) !== 'sea');
  // orilla suelta: selva baja (o palmas) y alguna casita maya; en la flor (orilla) o en el triángulo (orilla3)
  const planta = (b, r, busy, casas, palmas, yy) => (x, z) => {
    const y = typeof yy === 'function' ? yy(x, z) : yy;
    if (r() < casas) na(b, x, z, Math.atan2(-x, -z), 1, y); else if (r() < palmas) palm(b, x, y, z, 1.2 + r() * .3, r); else selva(b, r, x, z, y);
    busy.push({ x, z, r: .1 });
  };
  // suelto: en manchones y más ralo junto al contorno de la huella, así no se dibuja la forma de la pieza
  const orilla = (b, r, busy, test, { keep = .4, casas = .05, palmas = 0, y = T, m = .05, step = .27, suelto = false } = {}) => grove(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && (!suelto || r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5)), plant: planta(b, r, busy, casas, palmas, y) });
  const orilla3 = (b, r, busy, test, { keep = .45, casas = .05, palmas = 0, y = T, m = .06, step = .27 } = {}) => fill3(b, r, busy, { step, keep, m, test, plant: planta(b, r, busy, casas, palmas, y) });
  // el Golfo en manchones: verde agua junto a la tierra y más azul a lo hondo
  const golfo = (b, r, at, pts, n = .5, dentro = (x, z) => inF(x, z, .24)) => { for (const [x, z] of pts) { if (at(x, z) !== 'sea' || r() > n || !dentro(x, z)) continue; const k = tierra(at, x, z, .3) ? 0 : tierra(at, x, z, .65) ? 1 : 2 + (r() < .5 ? 1 : 0); b.shape('cyl6', V(x, YW + .002, z), V(.2 + r() * .08, .003, .15 + r() * .06), C(GOLFO[k])); } };
  // espuma y bañistas donde el mar toca la arena
  const rompe = (b, r, at, pts, busy = []) => { for (const [x, z] of pts) { if (at(x, z) !== 'sea' || hits(busy, x, z)) continue; if (tierra(at, x, z, .15) && r() < .55) foam(b, x, YW + .004, z, .08, r() * 6.28); } };
  // cañón de hierro en su cureña, apuntando hacia a
  const canon = (b, x, y, z, a) => {
    b.shape('box', V(x, y, z), V(.04, .025, .07), C('#6a4a30'), { rot: E(0, a, 0) });
    for (const sd of [-1, 1]) b.shape('cyl12', V(x + Math.cos(a) * sd * .024, y + .016, z - Math.sin(a) * sd * .024), V(.016, .006, .016), C('#4a3424'), { rot: E2(0, a, Math.PI / 2) });
    b.shape('cyl12', V(x - Math.sin(a) * .03, y + .032, z - Math.cos(a) * .03), V(.014, .11, .014), C('#2a2a2a'), { rot: E2(Math.PI / 2 - .1, a, 0) });
  };
  // garita: el puesto de vigía redondo con su cúpula, colgado de la esquina del baluarte
  const garita = (b, x, y, z, s = 1) => {
    b.shape('cone8', V(x, y, z), V(.036 * s, .04 * s, .036 * s), C(MURO_T), { rot: E(Math.PI, 0, 0) });
    b.shape('cyl12', V(x, y, z), V(.04 * s, .09 * s, .04 * s), C('#e2d8c0'));
    for (let k = 0; k < 4; k++) { const a = k * 1.57 + .78; b.shape('box', V(x + Math.sin(a) * .04 * s, y + .045 * s, z + Math.cos(a) * .04 * s), V(.01 * s, .03 * s, .006), C(OSCURO), { rot: E(0, a, 0) }); }
    b.shape('cyl12', V(x, y + .09 * s, z), V(.046 * s, .012 * s, .046 * s), C(MURO_T));
    b.shape('ico1', V(x, y + .1 * s, z), V(.038 * s, .042 * s, .038 * s), C('#e8dec8'));
  };
  // muralla con su cornisa y sus almenas, de (x0, z0) a (x1, z1)
  const muro = (b, x0, z0, x1, z1, h = .22, w = .12, y = T) => {
    seg(b, x0, z0, x1, z1, w, h, MURO[0], y); seg(b, x0, z0, x1, z1, w + .02, .02, MURO_T, y + h - .02);
    const L = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0), nx = -(z1 - z0) / L, nz = (x1 - x0) / L;
    for (let t = .03; t < L - .02; t += .075) for (const sd of [-1, 1]) b.shape('box', V(x0 + (x1 - x0) * t / L + nx * sd * w * .42, y + h, z0 + (z1 - z0) * t / L + nz * sd * w * .42), V(.04, .035, .022), C(MURO[2]), { rot: E(0, a, 0) });
  };
  // baluarte: el polígono de piedra con su terrado, almenas, cañones y la garita en la punta que mira a «out»
  const baluarte = (b, busy, x, z, rad, h, out, { garitas = true, canones = 2 } = {}) => {
    const R = E(0, out, 0);
    b.shape('cyl6', V(x, T, z), V(rad, h, rad), C(MURO[1]), { rot: R });
    b.shape('cyl6', V(x, T + h - .016, z), V(rad + .016, .022, rad + .016), C(MURO_T), { rot: R });
    b.shape('cyl6', V(x, T + h + .004, z), V(rad - .03, .006, rad - .03), C('#bfb08e'), { rot: R });
    for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) {
      const a0 = out + i / 6 * 6.283, a1 = a0 + 1.047, f = (k + .5) / 3, px = Math.sin(a0) * (1 - f) + Math.sin(a1) * f, pz = Math.cos(a0) * (1 - f) + Math.cos(a1) * f;
      b.shape('box', V(x + px * (rad - .01), T + h, z + pz * (rad - .01)), V(.045, .035, .025), C(MURO[2]), { rot: E(0, out + (i + .5) * 1.047, 0) });
    }
    if (garitas) garita(b, x + Math.sin(out) * (rad + .01), T + h - .05, z + Math.cos(out) * (rad + .01));
    for (let k = 0; k < canones; k++) { const a = out + (k - (canones - 1) / 2) * .9; canon(b, x + Math.sin(a) * (rad - .1), T + h + .006, z + Math.cos(a) * (rad - .1), a); }
    busy.push({ x, z, r: rad + .05 });
  };
  // fachada colonial de Campeche: muro de color con zoclo, cornisa blanca, puerta y ventanas altas de madera con
  // su reja; mira hacia rot (0 = al sur, +z)
  const fachada = (b, x, z, rot, w, h, col, d = .2, y = T) => {
    const R = E(0, rot, 0), s = Math.sin(rot), c = Math.cos(rot), P = (u, v) => [x + c * u + s * v, z - s * u + c * v];
    b.shape('box', V(x, y, z), V(w, h, d), C(col), { rot: R });
    b.shape('box', V(x, y + h, z), V(w + .014, .018, d + .014), C('#f8f3e6'), { rot: R });
    b.shape('box', V(x, y + h + .018, z), V(w * .9, .012, d * .85), C(C(col).multiplyScalar(.88).getStyle()), { rot: R });
    let [px, pz] = P(0, d / 2 + .002); b.shape('box', V(px, y, pz), V(w + .004, .022, .006), C('#ece4d2'), { rot: R });
    const n = Math.max(2, Math.round(w / .085));
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * w / n, door = i === Math.floor(n / 2);
      [px, pz] = P(u, d / 2 + .003);
      b.shape('box', V(px, y + (door ? 0 : .03), pz), V(.042, door ? h * .62 : h * .5, .005), C(door ? '#6a3e26' : '#4a5a3a'), { rot: R });
      if (!door) { [px, pz] = P(u, d / 2 + .012); b.shape('box', V(px, y + .03, pz), V(.05, .006, .014), C('#2a2a2a'), { rot: R }); }
      [px, pz] = P(u, d / 2 + .004); b.shape('box', V(px, y + h * .66, pz), V(.05, .012, .006), C('#f8f3e6'), { rot: R });
    }
  };
  // hilera de fachadas pegadas a lo largo de (x0, z0)→(x1, z1), mirando a (fx, fz); test(x, z) dice dónde sí
  const hilera = (b, r, busy, x0, z0, x1, z1, fx, fz, { h = [.17, .24], d = .2, m = .3, test = () => true } = {}) => {
    const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, rot = Math.atan2(fx, fz);
    for (let t = 0; t < L - .1;) {
      const w = .16 + r() * .1, x = x0 + ux * (t + w / 2) - fx * d / 2, z = z0 + uz * (t + w / 2) - fz * d / 2; t += w + .006;
      if (!inF(x, z, m) || !test(x, z) || hits(busy, x, z, -.03)) continue;
      fachada(b, x, z, rot, w, h[0] + r() * (h[1] - h[0]), CASAS[Math.floor(r() * CASAS.length)], d);
      busy.push({ x, z, r: w / 2 });
    }
  };
  // farol de hierro de la ciudad
  const farol = (b, x, z, y = T) => { b.shape('cyl6', V(x, y, z), V(.006, .16, .006), C('#2a2e36')); b.shape('box', V(x, y + .16, z), V(.024, .03, .024), C('#2a2e36')); b.shape('oct1', V(x, y + .18, z), V(.012, .014, .012), C('#fff1b8')); };
  // ciclista: la bici y quien pedalea, hacia a
  const ciclista = (b, x, z, a, i, y = 0) => {
    const s = Math.sin(a), c = Math.cos(a);
    for (const sd of [-1, 1]) b.shape('cyl12', V(x + s * sd * .026, T + y + .018, z + c * sd * .026), V(.017, .004, .017), C('#2a2a2a'), { rot: E2(0, a, Math.PI / 2) });
    bar(b, V(x - s * .026, T + y + .02, z - c * .026), V(x + s * .026, T + y + .03, z + c * .026), .003, LANCHA[i % 7]);
    person(b, x, z, i, y + .02);
  };
  // basamento maya de cuerpos en talud que se van cerrando; devuelve la altura de arriba y el tamaño que queda
  const cuerpos = (b, x, z, w, d, n, dh, { k = .82, rot = 0, y = T } = {}) => {
    for (let i = 0; i < n; i++) {
      b.shape('frustum4', V(x, y, z), V(w, dh, d), C(PIEDRA[i % 4]), { rot: E(0, rot, 0) });
      b.shape('box', V(x, y + dh - .014, z), V(w * .8, .016, d * .8), C(PATINA), { rot: E(0, rot, 0) });
      y += dh; w *= k; d *= k;
    }
    return { y, w: w / k * .78, d: d / k * .78 };
  };
  // templo de arriba: cuarto con su puerta oscura y la crestería calada encima; mira hacia rot
  const templo = (b, x, y, z, w, d, h, rot = 0, cresta = true) => {
    const R = E(0, rot, 0), s = Math.sin(rot), c = Math.cos(rot);
    b.shape('box', V(x, y, z), V(w, h, d), C(PIEDRA[1]), { rot: R }); b.shape('box', V(x, y + h, z), V(w + .02, .025, d + .02), C(PATINA), { rot: R });
    b.shape('box', V(x + s * (d / 2 + .002), y, z + c * (d / 2 + .002)), V(w * .22, h * .62, .006), C(OSCURO), { rot: R });
    if (cresta) { b.shape('box', V(x - s * d * .15, y + h + .025, z - c * d * .15), V(w * .7, h * .7, .03), C(PIEDRA[3]), { rot: R }); for (let k = 0; k < 3; k++) b.shape('box', V(x - s * (d * .15 - .016) + c * (k - 1) * w * .2, y + h + .06, z - c * (d * .15 - .016) - s * (k - 1) * w * .2), V(.03, .05, .004), C(OSCURO), { rot: R }); }
  };
  // torre de estilo Río Bec: cuerpo alto de esquinas redondeadas con su escalinata falsa (escalones que no se pueden
  // subir) y el templito falso arriba con su puerta; mira hacia rot
  const torreRB = (b, x, z, h, s = 1, rot = 0, y = T) => {
    const R = E(0, rot, 0), sn = Math.sin(rot), c = Math.cos(rot), w = .3 * s, P = (u, v) => [x + c * u + sn * v, z - sn * u + c * v];
    b.shape('box', V(x, y, z), V(w - .04 * s, h, w), C(PIEDRA[0]), { rot: R }); b.shape('box', V(x, y, z), V(w, h, w - .04 * s), C(PIEDRA[0]), { rot: R });
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const [px, pz] = P(u * (w / 2 - .02 * s), v * (w / 2 - .02 * s)); b.shape('cyl12', V(px, y, pz), V(.02 * s, h, .02 * s), C(PIEDRA[0])); }
    const n = Math.round(h / .035);
    for (let i = 0; i < n; i++) { const [px, pz] = P(0, w / 2 + .012 * s); b.shape('box', V(px, y + i * h / n, pz), V(w * .5, h / n * .55, .024 * s), C(i % 2 ? PIEDRA[2] : PIEDRA[3]), { rot: R }); }
    for (const sd of [-1, 1]) { const [px, pz] = P(sd * w * .3, w / 2 + .006); b.shape('box', V(px, y, pz), V(.03 * s, h, .014 * s), C(PATINA), { rot: R }); }
    const t = y + h, [tx, tz] = P(0, 0);
    b.shape('box', V(tx, t, tz), V(w * .62, .1 * s, w * .62), C(PIEDRA[1]), { rot: R }); b.shape('box', V(tx, t + .1 * s, tz), V(w * .68, .02 * s, w * .68), C(PATINA), { rot: R });
    const [dx, dz] = P(0, w * .31 + .002); b.shape('box', V(dx, t + .01, dz), V(.05 * s, .06 * s, .005), C(OSCURO), { rot: R });
    b.shape('box', V(tx, t + .12 * s, tz), V(w * .4, .07 * s, .03 * s), C(PIEDRA[3]), { rot: R });
  };
  // mascarón de monstruo de la tierra (estilo Chenes): la puerta es su boca abierta con colmillos, ojos de voluta,
  // nariz y cejas, todo en relieve sobre la fachada; centro (x, y, z) al pie de la puerta, mirando a rot
  const boca = (b, x, y, z, rot, s = 1) => {
    const R = E(0, rot, 0), sn = Math.sin(rot), c = Math.cos(rot), P = (u, v) => [x + c * u + sn * v, z - sn * u + c * v];
    const box = (u, yy, v, sx, sy, sz, col) => { const [px, pz] = P(u, v); b.shape('box', V(px, y + yy, pz), V(sx, sy, sz), C(col), { rot: R }); };
    box(0, 0, 0, .66 * s, .62 * s, .012, '#c8b896'); // el fondo del mascarón
    box(0, 0, .008, .24 * s, .2 * s, .008, OSCURO); // la boca (la puerta)
    for (let k = 0; k < 7; k++) { const u = (k - 3) * .032 * s; for (const [yy, rx] of [[.2 * s, Math.PI], [0, 0]]) { const [px, pz] = P(u, .014); b.shape('cone4', V(px, y + yy, pz), V(.012 * s, .036 * s, .008), C('#f4f0e6'), { rot: E(rx, rot, 0) }); } }
    for (const sd of [-1, 1]) { box(sd * .19 * s, 0, .01, .07 * s, .2 * s, .016, '#b8a684'); for (let k = 0; k < 3; k++) box(sd * (.24 + k * .025) * s, .04 * s + k * .05 * s, .016, .02 * s, .03 * s, .01, '#9a8a6c'); }
    box(0, .2 * s, .012, .34 * s, .04 * s, .02, '#b8a684'); // el labio de arriba
    box(0, .26 * s, .016, .07 * s, .08 * s, .024, '#c0ae8c'); // la nariz
    for (const sd of [-1, 1]) {
      const [ex, ez] = P(sd * .13 * s, .02);
      b.shape('cyl12', V(ex, y + .36 * s, ez), V(.06 * s, .016, .05 * s), C('#e6dcc4'), { rot: E2(Math.PI / 2, rot, 0) });
      const [px, pz] = P(sd * .13 * s, .036); b.shape('cyl12', V(px, y + .36 * s, pz), V(.024 * s, .01, .024 * s), C(OSCURO), { rot: E2(Math.PI / 2, rot, 0) });
      box(sd * .13 * s, .43 * s, .02, .16 * s, .03 * s, .02, '#a8987a'); // ceja
      box(sd * .26 * s, .44 * s, .018, .04 * s, .1 * s, .016, '#a8987a'); // voluta
    }
    box(0, .5 * s, .014, .5 * s, .05 * s, .02, '#a8987a');
  };

  // ===================== Murallas de Campeche =====================
  // La muralla manda: el lienzo de piedra cruza la pieza de lado a lado con sus almenas, dos baluartes de seis caras
  // con su garita colgada en la punta y sus cañones, y en medio la Puerta de Mar con su arco y su remate; arriba
  // camina la gente por el paseo de la muralla. Adentro (atrás), las casas de colores del centro histórico con su
  // plaza; afuera (adelante), el pasto donde antes llegaba el mar, con cañones viejos, palmas, el tranvía turístico y
  // los paseantes.
  function murallas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9600);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 9600, byMid((x, z) => z > .35 ? 'grass' : 'town'));
    const busy = [], WZ = .2, H = .26;
    // los lienzos de muralla entre los baluartes y la puerta
    muro(b, -1.95, WZ, -1.6, WZ, H); muro(b, -1.2, WZ, -.42, WZ, H); muro(b, .42, WZ, 1.2, WZ, H); muro(b, 1.6, WZ, 1.95, WZ, H);
    busyLine(busy, -1.95, WZ, 1.95, WZ, .12);
    baluarte(b, busy, -1.4, WZ + .05, .34, H + .04, Math.PI, { canones: 3 }); baluarte(b, busy, 1.4, WZ + .05, .34, H + .04, Math.PI, { canones: 3 });
    // la Puerta de Mar: cuerpo de piedra, el arco oscuro, pilastras, cornisa y el remate en pico con su espadaña
    const PX = 0, PH = .44;
    b.shape('box', V(PX, T, WZ), V(.84, PH, .24), C(MURO[2])); b.shape('box', V(PX, T + PH, WZ), V(.88, .03, .27), C(MURO_T));
    for (const sd of [-1, 1]) b.shape('box', V(PX, T + .27, WZ + sd * .122), V(.24, .14, .006), C(MURO[0]));
    for (const sd of [-1, 1]) { b.shape('box', V(PX, T, WZ + sd * .122), V(.2, .26, .008), C(OSCURO)); b.shape('cyl12', V(PX, T + .26, WZ + sd * .122), V(.1, .008, .1), C(OSCURO), { rot: E(Math.PI / 2, 0, 0) }); for (const u of [-.16, .16]) b.shape('box', V(PX + u, T, WZ + sd * .125), V(.05, .36, .012), C('#e0d4b8')); }
    b.shape('cone4', V(PX, T + PH + .03, WZ), V(.42, .12, .2), C(MURO[1]));
    b.shape('box', V(PX, T + PH + .1, WZ), V(.1, .16, .06), C(MURO[2])); b.shape('box', V(PX, T + PH + .14, WZ + .031), V(.04, .07, .004), C(OSCURO)); b.shape('oct1', V(PX, T + PH + .16, WZ), V(.018, .022, .018), C('#a07a3a'));
    busy.push({ x: PX, z: WZ, r: .45 });
    // el paseo de arriba: gente caminando sobre la muralla
    for (let i = 0; i < 8; i++) { const x = (i < 4 ? -1.1 : .5) + (i % 4) * .17; person(b, x, WZ + (i % 2 ? .02 : -.02), i, H); }
    // adentro: la plaza y las calles con sus casas de colores (sueltas, sin llegar a la orilla)
    const PZ = -.75;
    b.shape('box', V(0, T - .002, PZ), V(1.0, .01, .7), C('#d8cdb8'));
    for (const [x, z] of [[-.32, PZ - .18], [.32, PZ - .18], [-.32, PZ + .18], [.32, PZ + .18]]) { bed(b, x, z, .26, .16); laurel(b, x, z, .9, r); }
    busy.push({ x: 0, z: PZ, r: .55 });
    hilera(b, r, busy, -2.0, -.35, -.62, -.35, 0, 1, { m: .35 }); hilera(b, r, busy, .62, -.35, 2.0, -.35, 0, 1, { m: .35 });
    hilera(b, r, busy, -1.5, -1.35, 1.5, -1.35, 0, 1, { m: .4, test: () => r() < .7 });
    hilera(b, r, busy, -.62, -1.15, -.62, -.4, 1, 0, { m: .35 }); hilera(b, r, busy, .62, -.4, .62, -1.15, -1, 0, { m: .35 });
    for (let x = -1.8; x < 1.9; x += .5) if (inF(x, -.55, .2) && !hits(busy, x, -.55)) farol(b, x, -.55);
    gente(b, r, 14, () => { const x = -1.9 + r() * 3.8, z = -1.2 + r() * 1.3; return hits(busy, x, z, .02) || !inF(x, z, .25) ? null : [x, z]; });
    // afuera: el pasto con los cañones viejos, el camino del tranvía, palmas y los paseantes
    const AZ = 1.0;
    strip(b, -2.4, AZ, 2.4, AZ, .16, '#cfc5b2', T + .002);
    for (const [x, c] of [[-.7, '#2f7a4a'], [-.42, '#2f7a4a']]) { b.shape('box', V(x, T + .012, AZ), V(.26, .14, .13), C(c)); b.shape('box', V(x, T + .07, AZ), V(.24, .05, .135), C('#f6efe0')); b.shape('box', V(x, T + .155, AZ), V(.28, .015, .15), C('#c8432e')); for (const u of [-.08, .08]) b.shape('cyl12', V(x + u, T, AZ + .07), V(.02, .004, .02), C('#2a2a2a'), { rot: E(Math.PI / 2, 0, 0) }); }
    busy.push({ x: -.56, z: AZ, r: .3 });
    for (const x of [-1.6, -.9, .8, 1.5]) if (inF(x, .62, .15)) { canon(b, x, T + .008, .62, 0); busy.push({ x, z: .62, r: .1 }); }
    gente(b, r, 16, () => { const x = -2 + r() * 4, z = .45 + r() * 1.4; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    grove(b, r, busy, { step: .34, keep: .4, m: .08, test: (x, z) => z > .5 && Math.abs(z - AZ) > .18, plant: (x, z) => { if (r() < .6) palm(b, x, T, z, 1.3 + r() * .3, r); else parkTree(b, x, z, 1, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Calakmul =====================
  // La Estructura II manda: la pirámide enorme de nueve cuerpos con su escalinata al frente y el mascarón a media
  // altura, que asoma muy por encima del techo de la selva; a un lado la Estructura I, más angosta y empinada; la
  // selva tupida alrededor, con monos araña en las copas y tucanes; los visitantes sentados en lo alto mirando el
  // mar verde, y una plaza de pasto al pie.
  function calakmul7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9610);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 9610, byMid((x, z) => Math.hypot(x, z - .3) < 1.1 ? 'grass' : 'jungle'));
    const busy = [];
    // la Estructura II
    const AX = -.15, AZ = -.55;
    const top = cuerpos(b, AX, AZ, 1.9, 1.45, 9, .13, { k: .86 });
    templo(b, AX, top.y, AZ, .4, .26, .16);
    escalera(b, AX, AZ, 0, .34, T, top.y, 1.0, .2, 30, '#ddd2b6', PIEDRA[2]);
    // el mascarón a media altura, a los dos lados de la escalinata
    for (const sd of [-1, 1]) { const y = T + .4; b.shape('box', V(AX + sd * .4, y, AZ + .47), V(.24, .16, .02), C('#b8a684')); b.shape('box', V(AX + sd * .4, y + .05, AZ + .482), V(.08, .05, .006), C(OSCURO)); for (const e of [-1, 1]) b.shape('oct1', V(AX + sd * .4 + e * .06, y + .12, AZ + .484), V(.022, .018, .006), C('#e6dcc4')); }
    for (let i = 0; i < 5; i++) person(b, AX - .15 + i * .075, AZ + .04 * (i % 2), i, top.y - T + .16);
    for (let i = 0; i < 4; i++) person(b, AX + (i % 2 ? .08 : -.08), AZ + .85 - i * .17, i + 2, (i + 1) * (top.y - T) / 5.5);
    busy.push({ x: AX, z: AZ, r: 1.0 }, { x: AX, z: AZ + .9, r: .25 });
    // la Estructura I: más angosta y empinada, a la derecha y atrás
    const BX = 1.35, BZ = -1.0;
    const t2 = cuerpos(b, BX, BZ, .85, .75, 7, .12, { k: .84 });
    templo(b, BX, t2.y, BZ, .26, .2, .12, 0, false);
    escalera(b, BX, BZ, 0, .2, T, t2.y, .5, .12, 18, '#ddd2b6', PIEDRA[2]);
    busy.push({ x: BX, z: BZ, r: .5 });
    // estelas en la plaza
    for (const [x, z] of [[-.7, .7], [-.45, .78], [.25, .75], [.5, .68]]) { b.shape('box', V(x, T, z), V(.07, .22, .03), C(PIEDRA[2])); b.shape('box', V(x, T + .05, z + .016), V(.05, .14, .004), C('#a89878')); busy.push({ x, z, r: .07 }); }
    gente(b, r, 16, () => { const x = -1 + r() * 2, z = .5 + r() * .9; return hits(busy, x, z, .02) || Math.hypot(x, z - .3) > 1.05 ? null : [x, z]; });
    // la selva tupida: copas apretadas, ceibas, monos y tucanes
    const copas = [];
    grove(b, r, busy, { step: .22, keep: .9, m: .05, test: (x, z) => Math.hypot(x, z - .3) > 1.05, plant: (x, z) => {
      const t = r();
      if (t < .12) ceiba(b, x, T, z, 1.1, r); else if (t < .25) palm(b, x, T, z, 1.2, r, false); else tree(b, x, T, z, 2.1 + r() * .6, r, VERDES[Math.floor(r() * 4)]);
      copas.push([x, z]); busy.push({ x, z, r: .09 });
    } });
    for (let i = 0; i < 6 && copas.length; i++) { const [x, z] = copas[Math.floor(r() * copas.length)]; monkey(b, x + .03, T + .3, z, r); }
    for (let i = 0; i < 3 && copas.length; i++) { const [x, z] = copas[Math.floor(r() * copas.length)]; b.shape('oct1', V(x, T + .34, z), V(.014, .016, .02), C('#1f1f22')); b.shape('box', V(x, T + .35, z + .022), V(.012, .014, .028), C(['#f28a1a', '#f2c230', '#5ab040'][i])); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Edzná =====================
  // El Edificio de los Cinco Pisos manda: arriba de la Gran Acrópolis, cinco pisos que se van cerrando, cada uno con
  // sus cuartos y columnas, la escalinata que sube por en medio y la crestería; la acrópolis es una plataforma ancha
  // con su escalinata hacia la Gran Plaza de pasto; enfrente, el Nohochná con sus gradas largas donde se sentaba la
  // gente; el templo del sur, visitantes, iguanas; selva baja en la orilla.
  function edzna7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9620);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 9620, byMid((x, z) => Math.hypot(x, z) < 1.85 ? 'grass' : 'jungle'));
    const busy = [];
    // la Gran Acrópolis: plataforma ancha con su escalinata al frente
    const AX = 0, AZ = -.75, AW = 2.4, AD = 1.4, AH = .16, Y = T + AH;
    b.shape('box', V(AX, T, AZ), V(AW, AH, AD), C(PIEDRA[2])); b.shape('box', V(AX, Y - .01, AZ), V(AW + .02, .02, AD + .02), C(PATINA));
    escalera(b, AX, AZ, 0, 1.2, T, Y, AD / 2 + .3, AD / 2 - .02, 6, '#ddd2b6', PIEDRA[1]);
    // el Edificio de los Cinco Pisos
    const EX = 0, EZ = AZ - .2; let w = 1.25, d = .8, y = Y;
    for (let i = 0; i < 5; i++) {
      const h = .15;
      b.shape('box', V(EX, y, EZ), V(w, h, d), C(PIEDRA[i % 4])); b.shape('box', V(EX, y + h - .016, EZ), V(w + .02, .02, d + .02), C(PATINA));
      const n = Math.max(2, Math.round(w / .2));
      for (let k = 0; k < n; k++) { const u = -w / 2 + (k + .5) * w / n; if (Math.abs(u) < .14) continue; b.shape('box', V(EX + u, y + .02, EZ + d / 2 + .002), V(.07, .09, .006), C(OSCURO)); if (i === 0) for (const e of [-1, 1]) b.shape('cyl6', V(EX + u + e * .025, y + .02, EZ + d / 2 + .008), V(.009, .09, .009), C(PIEDRA[0])); }
      y += h; w *= .82; d *= .84;
    }
    templo(b, EX, y, EZ, .3, .2, .12, 0, false);
    b.shape('box', V(EX, y + .14, EZ - .05), V(.24, .2, .03), C(PIEDRA[3]));
    for (let k = 0; k < 3; k++) b.shape('box', V(EX - .07 + k * .07, y + .2, EZ - .034), V(.03, .07, .004), C(OSCURO));
    escalera(b, EX, EZ, 0, .26, Y, y, .45, .1, 22, '#ddd2b6', PIEDRA[2]);
    for (let i = 0; i < 4; i++) person(b, EX + (i % 2 ? .06 : -.06), EZ + .4 - i * .08, i, Y - T + .03 + i * (y - Y) / 4.5);
    // templos chicos en las esquinas de la acrópolis
    for (const sd of [-1, 1]) { const x = AX + sd * .92, z = AZ + .2; b.shape('box', V(x, Y, z), V(.34, .12, .3), C(PIEDRA[1])); templo(b, x, Y + .12, z, .22, .18, .1, 0, false); }
    busy.push({ x: AX, z: AZ, r: 1.0 }, { x: AX - .8, z: AZ, r: .5 }, { x: AX + .8, z: AZ, r: .5 }, { x: AX, z: AZ + .85, r: .3 });
    // el Nohochná: el edificio largo con sus gradas mirando a la plaza (al oriente)
    const NX = -1.5, NZ = .95;
    for (let k = 0; k < 4; k++) b.shape('box', V(NX - k * .06, T, NZ), V(.1 + k * .0, .04 + k * .04, 1.1), C(PIEDRA[k % 4]));
    b.shape('box', V(NX - .26, T, NZ), V(.2, .2, 1.1), C(PIEDRA[1])); b.shape('box', V(NX - .26, T + .2, NZ), V(.22, .02, 1.12), C(PATINA));
    for (let k = 0; k < 5; k++) b.shape('box', V(NX - .155, T + .04, NZ - .44 + k * .22), V(.006, .1, .08), C(OSCURO));
    for (let i = 0; i < 6; i++) person(b, NX - .05 * (i % 3), NZ - .4 + i * .16, i, .04 + (i % 3) * .04);
    busy.push({ x: NX - .15, z: NZ, r: .55 });
    // el templo del sur
    const SX = 1.2, SZ = 1.1; cuerpos(b, SX, SZ, .5, .45, 3, .08); templo(b, SX, T + .24, SZ, .2, .16, .1, Math.PI / 2 + .4, false); busy.push({ x: SX, z: SZ, r: .3 });
    // la plaza: visitantes, iguanas al sol, y la selva solo en la orilla
    gente(b, r, 20, () => { const x = -1.3 + r() * 2.6, z = .2 + r() * 1.6; return hits(busy, x, z, .02) || Math.hypot(x, z) > 1.8 ? null : [x, z]; });
    for (let i = 0; i < 5; i++) { const x = -1.2 + r() * 2.4, z = .4 + r() * 1.2; if (hits(busy, x, z, .03)) continue; b.shape('box', V(x, T, z), V(.05, .012, .014), C('#5a6a4a'), { rot: E(0, r() * 3, 0) }); }
    orilla(b, r, busy, (x, z) => Math.hypot(x, z) > 1.85, { keep: .5, casas: 0 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Catedral de Campeche =====================
  // La catedral manda: la Purísima Concepción de cantera gris dorada, ancha, con sus dos torres altas de tres cuerpos
  // y la cúpula, frente al Parque Principal; en el parque, el kiosko al centro con sus jardineras, laureles, bancas y
  // gente; a los lados, unas cuantas casas de colores con su cornisa blanca; faroles; nada de cordón en la orilla.
  function catedral7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9630);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 9630, 'town');
    const busy = [];
    // la catedral: nave ancha, dos torres, cúpula
    const [fx, fz] = iglesia(b, 0, -.95, { w: .78, l: 1.4, h: .46, col: '#e2d6bc', trim: '#cbbd9e', front: '#ddd0b2', dome: '#d8ccb0', roof: '#d0c4a8', towers: 2, th: 1.25, tw: .22, r });
    busy.push({ x: 0, z: -.95, r: .85 }, { x: 0, z: -.2, r: .35 });
    // el atrio y la plaza enfrente
    b.shape('box', V(0, T - .002, fz + .08), V(1.4, .02, .2), C('#cfc4ae'));
    const PZ = 1.05;
    b.shape('box', V(0, T - .002, PZ), V(2.0, .012, 1.35), C('#ddd3c0'));
    kiosko(b, 0, PZ, 1.25, '#3f7a6a'); busy.push({ x: 0, z: PZ, r: .38 });
    for (const [x, z] of [[-.62, PZ - .4], [.62, PZ - .4], [-.62, PZ + .4], [.62, PZ + .4]]) { bed(b, x, z, .42, .24); laurel(b, x - .08, z, 1.05, r); laurel(b, x + .1, z + .02, .9, r); busy.push({ x, z, r: .24 }); }
    for (const [x, z, a] of [[-.32, PZ - .55, 0], [.32, PZ - .55, 0], [-.32, PZ + .55, 0], [.32, PZ + .55, 0], [-.95, PZ, 1.57], [.95, PZ, 1.57]]) banca(b, x, z, a);
    for (const [x, z] of [[-1.0, PZ - .65], [1.0, PZ - .65], [-1.0, PZ + .65], [1.0, PZ + .65], [-.6, fz + .1], [.6, fz + .1]]) farol(b, x, z);
    // casas de colores a los lados de la plaza, sueltas
    hilera(b, r, busy, -1.75, .2, -1.75, 1.6, 1, 0, { m: .38, h: [.2, .28], test: () => r() < .75 }); hilera(b, r, busy, 1.75, 1.6, 1.75, .2, -1, 0, { m: .38, h: [.2, .28], test: () => r() < .75 });
    hilera(b, r, busy, -2.2, -.55, -1.0, -.55, 0, 1, { m: .4 }); hilera(b, r, busy, 1.0, -.55, 2.2, -.55, 0, 1, { m: .4 });
    gente(b, r, 30, () => { const x = -1.3 + r() * 2.6, z = -.2 + r() * 2.1; return hits(busy, x, z, .02) || !inF(x, z, .25) ? null : [x, z]; });
    grove(b, r, busy, { step: .34, keep: .3, m: .08, test: (x, z) => z < -.7 || Math.abs(x) > 1.9, plant: (x, z) => { parkTree(b, x, z, 1, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Calle 59 =====================
  // La calle manda: la calle peatonal empedrada cruza la pieza de punta a punta entre dos hileras de casas coloniales
  // de colores con sus ventanas altas de reja y cornisas blancas; mesas con sombrillas al centro, faroles, paseantes
  // y un trío de trova; al fondo la Puerta de Tierra con su arco, su muralla y la garita; atrás de las casas,
  // patios con árboles y nada más.
  function calle597(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9640);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 9640, 'town');
    const busy = [], A = .32, ca = Math.cos(A), sa = Math.sin(A);
    // la calle: un poco girada para que se vea larga
    const P = (u, v) => [u * ca - v * sa, u * sa + v * ca];
    const [x0, z0] = P(-2.6, 0), [x1, z1] = P(1.25, 0);
    strip(b, x0, z0, x1, z1, .5, '#d8cbb4', T + .002); strip(b, x0, z0, x1, z1, .34, '#b8aa94', T + .004);
    busyLine(busy, x0, z0, x1, z1, .2);
    // las dos hileras de casas
    for (const sd of [-1, 1]) {
      const [a0, b0] = P(-2.4, sd * .27), [a1, b1] = P(1.05, sd * .27), fx = sa * sd, fz = -ca * sd;
      hilera(b, r, busy, a0, b0, a1, b1, fx, fz, { m: .3, h: [.22, .32], d: .24 });
    }
    // la Puerta de Tierra al fondo: el arco, la muralla a los lados, la garita y la bandera
    const [gx, gz] = P(1.45, 0), RA = -A + Math.PI / 2;
    b.shape('box', V(gx, T, gz), V(.3, .44, .78), C(MURO[2]), { rot: E(0, -A, 0) }); b.shape('box', V(gx, T + .44, gz), V(.33, .03, .82), C(MURO_T), { rot: E(0, -A, 0) });
    for (const sd of [-1, 1]) { const px = gx - ca * sd * .151, pz = gz - sa * sd * .151; b.shape('box', V(px, T, pz), V(.008, .26, .2), C(OSCURO), { rot: E(0, -A, 0) }); b.shape('cyl12', V(px, T + .26, pz), V(.1, .008, .1), C(OSCURO), { rot: E2(Math.PI / 2, RA, 0) }); }
    b.shape('cone4', V(gx, T + .47, gz), V(.18, .14, .4), C(MURO[1]), { rot: E(0, -A, 0) });
    for (const sd of [-1, 1]) { const [mx, mz] = P(1.45, sd * .4), [ex, ez] = P(1.6, sd * 1.4); muro(b, mx, mz, ex, ez, .3, .14); busyLine(busy, mx, mz, ex, ez, .1); }
    { const [hx, hz] = P(1.6, -1.05); garita(b, hx, T + .26, hz, 1.2); }
    bar(b, V(gx, T + .5, gz), V(gx, T + .78, gz), .006, '#3a3a3a'); b.shape('box', V(gx + .06, T + .7, gz), V(.12, .07, .004), C('#2f8a4a'), { rot: E(0, -A, 0) });
    busy.push({ x: gx, z: gz, r: .45 });
    // en la calle: mesas con sombrilla, faroles, paseantes y el trío
    for (let u = -2.1; u < 1.0; u += .42) { const [mx, mz] = P(u, 0); if (!inF(mx, mz, .2)) continue; b.shape('cyl12', V(mx, T, mz), V(.045, .05, .045), C('#fbf6ec')); b.shape('box', V(mx, T + .05, mz), V(.004, .1, .004), C('#e8e0d0')); b.shape('cone8', V(mx, T + .14, mz), V(.1, .04, .1), C(LANCHA[Math.floor(r() * 5)])); for (const e of [-1, 1]) { const [px, pz] = P(u + e * .07, 0); person(b, px, pz, Math.floor(r() * 6)); } }
    for (let u = -2.2; u < 1.1; u += .36) for (const sd of [-1, 1]) { const [lx, lz] = P(u + (sd > 0 ? .18 : 0), sd * .2); if (inF(lx, lz, .2)) farol(b, lx, lz); }
    { const [tx, tz] = P(.75, .05); for (let k = 0; k < 3; k++) { const a = -A + k * .5 - .5; person(b, tx + Math.sin(a) * .08, tz + Math.cos(a) * .08, 0); b.shape('ico1', V(tx + Math.sin(a) * .1, T + .05, tz + Math.cos(a) * .1), V(.018, .022, .01), C('#a0642a'), { rot: E(0, a, .4) }); } }
    gente(b, r, 26, () => { const u = -2.3 + r() * 3.4, [x, z] = P(u, (r() - .5) * .3); return !inF(x, z, .2) ? null : [x, z]; });
    // atrás de las casas: patios con árboles, sueltos
    grove(b, r, busy, { step: .3, keep: .4, m: .08, test: (x, z) => Math.abs(-x * sa + z * ca) > .6, plant: (x, z) => { if (r() < .2) palm(b, x, T, z, 1.2, r); else parkTree(b, x, z, .95, r); busy.push({ x, z, r: .11 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Fuerte de San Miguel =====================
  // El fuerte manda: en lo alto del cerro, el fuerte cuadrado de piedra con sus baluartes en punta y garitas en las
  // esquinas, rodeado de su foso, con el puente levadizo y los cañones en la azotea apuntando al mar; el camino que
  // sube dando vuelta, la selva baja en las faldas, y abajo la playa y el Golfo con una lancha.
  function sanmiguel7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9650);
    const W = cunas(FLOWER7, (x, z) => z > 2.4 ? 'sea' : z > 1.6 && Math.abs(x) > 1.2 ? 'beach' : 'grass'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, SIDE('grass', 'beach', 'grass', 'jungle', 'grass', 'town'), W.piso), 9650, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    // el cerro y el fuerte encima
    const HX = 0, HZ = -.45, HH = .27, Y = T + HH;
    // el cerro: lomas de distinto tamaño encimadas (sin anillos) y la explanada plana donde está el fuerte
    const LOMAS = [[HX, HZ, 1.05, .92, HH, '#8faa5a'], [-.95, -.15, .75, .6, .18, '#86a252'], [.9, -.1, .7, .55, .16, '#7f9a4c'], [-.45, -1.25, .8, .6, .2, '#86a252'], [.55, -1.2, .75, .6, .19, '#8faa5a'], [.15, .45, .65, .45, .13, '#7f9a4c'], [-1.35, -.9, .5, .45, .1, '#8faa5a']];
    for (const [x, z, rx, rz, h, col] of LOMAS) b.shape('ico2', V(x, T - .01, z), V(rx, h + .01, rz), C(col));
    b.shape('cyl12', V(HX, T, HZ), V(.95, HH, .85), C('#8faa5a'));
    const hy = (x, z) => { let m = Math.hypot((x - HX) / .95, (z - HZ) / .85) < 1 ? HH : 0; for (const [lx, lz, rx, rz, h] of LOMAS) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
    // el foso: un escalón oscuro alrededor
    b.shape('box', V(HX, Y - .02, HZ), V(1.3, .025, 1.15), C('#7a6a50'), { rot: E(0, .2, 0) });
    b.shape('box', V(HX, Y - .045, HZ), V(1.36, .03, 1.2), C('#b8a888'), { rot: E(0, .2, 0) });
    // el fuerte: cuerpo cuadrado con su azotea, los baluartes en punta y sus garitas
    const FR = E(0, .2, 0), c = Math.cos(.2), s = Math.sin(.2), P = (u, v) => [HX + c * u + s * v, HZ - s * u + c * v];
    b.shape('box', V(HX, Y, HZ), V(.82, .24, .7), C(MURO[0]), { rot: FR }); b.shape('box', V(HX, Y + .22, HZ), V(.86, .025, .74), C(MURO_T), { rot: FR });
    b.shape('box', V(HX, Y + .244, HZ), V(.7, .006, .58), C('#cdbf9c'), { rot: FR });
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const [px, pz] = P(u * .41, v * .35); b.shape('box', V(px, Y, pz), V(.2, .22, .2), C(MURO[1]), { rot: E(0, .2 + Math.PI / 4, 0) }); b.shape('box', V(px, Y + .2, pz), V(.22, .025, .22), C(MURO_T), { rot: E(0, .2 + Math.PI / 4, 0) });
      const [gx, gz] = P(u * .53, v * .47); garita(b, gx, Y + .17, gz, 1.1);
    }
    // almenas del parapeto y la puerta con su puente levadizo (al frente, al sur)
    for (let k = 0; k < 10; k++) for (const v of [-1, 1]) { const [px, pz] = P(-.34 + k * .075, v * .33); b.shape('box', V(px, Y + .245, pz), V(.04, .035, .03), C(MURO[2]), { rot: FR }); }
    { const [px, pz] = P(0, .352); b.shape('box', V(px, Y, pz), V(.12, .15, .006), C(OSCURO), { rot: FR }); b.shape('cyl12', V(px, Y + .15, pz), V(.06, .006, .06), C(OSCURO), { rot: E2(Math.PI / 2, .2, 0) }); }
    { const [px, pz] = P(0, .5); b.shape('box', V(px, Y - .005, pz), V(.13, .014, .3), C('#8a6040'), { rot: FR }); for (const sd of [-1, 1]) { const [cx, cz] = P(sd * .07, .35); bar(b, V(cx, Y + .14, cz), V(cx, Y, cz + .28), .003, '#3a3a3a'); } }
    // los cañones en la azotea, apuntando al mar
    for (let k = 0; k < 4; k++) { const [px, pz] = P(-.27 + k * .18, .22); canon(b, px, Y + .25, pz, .2); }
    for (let i = 0; i < 6; i++) { const [px, pz] = P(-.25 + r() * .5, -.2 + r() * .3); person(b, px, pz, i, Y - T + .25); }
    busy.push({ x: HX, z: HZ, r: .85 });
    // el camino que sube dando vuelta desde la playa
    const RUTA = [[1.9, 1.2], [1.4, .9], [1.15, .45], [.6, .4], [.1, .2]];
    for (let i = 0; i < RUTA.length - 1; i++) { const [ax, az] = RUTA[i], [bx2, bz] = RUTA[i + 1]; strip(b, ax, az, bx2, bz, .12, '#d2c4a4', T + hy((ax + bx2) / 2, (az + bz) / 2) + .004); busyLine(busy, ax, az, bx2, bz, .1); }
    gente(b, r, 8, () => { const k = Math.floor(r() * (RUTA.length - 1)), f = r(), x = RUTA[k][0] + (RUTA[k + 1][0] - RUTA[k][0]) * f, z = RUTA[k][1] + (RUTA[k + 1][1] - RUTA[k][1]) * f; return [x, z, hy(x, z) + .004]; });
    // la playa y el mar: palmas, lancha, pelícanos y bañistas
    golfo(b, r, at, puntos(.3, r)); rompe(b, r, at, puntos(.16, r));
    for (const [x, z, a] of [[-.15, 2.35, 1.3]]) if (mar(x, z) && inF(x, z, .1)) lancha(b, x, YW + .012, z, a, LANCHA[Math.floor(r() * 6)], 1);
    for (const [x, z] of puntos(.2, r)) { if (at(x, z) !== 'beach' || hits(busy, x, z) || hy(x, z) > 0) continue; if (r() < .12) sombrilla(b, x, z, Math.floor(r() * 6)); else if (r() < .12) person(b, x, z, Math.floor(r() * 6), YB - T); }
    // las faldas: selva baja y palmas
    orilla(b, r, busy, (x, z) => at(x, z) !== 'sea' && Math.hypot((x - HX) / .95, (z - HZ) / .85) > 1.05, { keep: .55, casas: .03, palmas: .25, suelto: true, y: (x, z) => at(x, z) === 'beach' && !hy(x, z) ? YB : T + hy(x, z) });
    g.add(mesh(b));
    return g;
  }

  // ===================== Malecón de Campeche =====================
  // El paseo manda: el malecón largo a la orilla del Golfo con su barandal blanco, el andador ancho, la ciclovía
  // roja, faroles y palmas en fila, con gente corriendo, en bici y sentada mirando el mar; los pescadores con su
  // caña en el muro y los pelícanos; tierra adentro, el monumento al Resurgimiento con su antorcha en el pasto; el
  // agua verde del Golfo con una lancha.
  function malecon7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9660);
    const orZ = x => .45 + Math.sin(x * .9) * .12;
    const W = cunas(FLOWER7, (x, z) => z > orZ(x) + .05 ? 'sea' : 'grass'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COAST, W.piso), 9660, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    golfo(b, r, at, puntos(.3, r), .6);
    // el muro del malecón con su barandal, el andador, la ciclovía y el camellón de palmas
    const PTS = []; for (let x = -2.5; x <= 2.51; x += .125) PTS.push([x, orZ(x)]);
    for (let i = 0; i < PTS.length - 1; i++) {
      const [ax, az] = PTS[i], [bx2, bz] = PTS[i + 1], ok = o => inF(ax, az - o, .03) && inF(bx2, bz - o, .03);
      if (ok(-.03)) { seg(b, ax, az + .03, bx2, bz + .03, .08, T - YW + .04, '#e8e0cc', YW - .02); seg(b, ax, az, bx2, bz, .03, .05, '#fbf8ee', T + .03); }
      if (ok(.16)) strip(b, ax, az - .16, bx2, bz - .16, .3, '#e8dcc6', T + .003);
      if (ok(.38)) strip(b, ax, az - .38, bx2, bz - .38, .12, '#c8432e', T + .004);
      if (ok(.52)) strip(b, ax, az - .52, bx2, bz - .52, .14, '#8fbf62', T + .004);
    }
    for (let x = -2.3; x < 2.4; x += .2) if (inF(x, orZ(x), .05)) b.shape('box', V(x, T, orZ(x)), V(.03, .06, .04), C('#fbf8ee'));
    busyLine(busy, -2.5, orZ(0) - .25, 2.5, orZ(0) - .25, .38);
    for (let x = -2.2; x < 2.3; x += .45) { const z = orZ(x) - .52; if (!inF(x, z, .1)) continue; palm(b, x, T, z, 1.35, r); if (inF(x + .22, z, .1)) farol(b, x + .22, orZ(x + .22) - .04); }
    // la gente en el malecón: corriendo, en bici, sentada en el muro, pescando
    for (let i = 0; i < 26; i++) { const x = -2.2 + r() * 4.4, z = orZ(x) - .06 - r() * .22; if (inF(x, z, .15)) person(b, x, z, i, r() < .2 ? .02 : 0); }
    for (let i = 0; i < 6; i++) { const x = -2 + i * .75 + r() * .2, z = orZ(x) - .38; if (inF(x, z, .15)) ciclista(b, x, z, i % 2 ? 1.57 : -1.57, i); }
    for (const x of [-1.6, -.4, 1.1]) { const z = orZ(x) + .01; if (!inF(x, z, .15)) continue; person(b, x, z, 3, .04); bar(b, V(x, T + .1, z), V(x + .06, T + .2, z + .25), .002, '#3a3a3a'); bar(b, V(x + .06, T + .2, z + .25), V(x + .07, YW, z + .4), .0008, '#e8e8e8'); }
    for (const x of [-1.0, .3, .5, 1.8]) if (inF(x, orZ(x), .15)) pelicano(b, x, T + .05, orZ(x), r() * 6);
    for (const [x, z, a] of [[-.6, 1.6, 1.1], [1.1, 1.9, -.5], [-1.6, 1.3, .2]]) if (mar(x, z) && inF(x, z, .15)) lancha(b, x, YW + .012, z, a, LANCHA[Math.floor(r() * 6)], 2);
    for (let i = 0; i < 6; i++) { const x = -1.8 + r() * 3.6, z = 1 + r() * 1.4; if (mar(x, z) && inF(x, z, .1)) pelicano(b, x, YW + .005, z, r() * 6); }
    // el monumento al Resurgimiento: la figura enorme con los brazos arriba, rompiendo sus cadenas, con la antorcha
    const MX = -.35, MZ = -.95, MY = T + .16;
    b.shape('cyl12', V(MX, T, MZ), V(.5, .04, .4), C('#d8cdb8')); b.shape('box', V(MX, T + .04, MZ), V(.36, .12, .3), C('#cfc2a6'));
    const BR = '#7a6a5a';
    b.shape('box', V(MX, MY, MZ), V(.17, .3, .12), C(BR)); for (const sd of [-1, 1]) b.shape('box', V(MX + sd * .05, MY - .001, MZ), V(.06, .28, .1), C('#6e6050'));
    b.shape('box', V(MX, MY + .3, MZ), V(.24, .22, .14), C(BR)); b.shape('oct1', V(MX, MY + .6, MZ), V(.06, .07, .06), C(BR));
    bar(b, V(MX - .1, MY + .48, MZ), V(MX - .2, MY + .8, MZ + .02), .035, BR); bar(b, V(MX + .1, MY + .48, MZ), V(MX + .18, MY + .78, MZ), .035, BR);
    b.shape('cyl6', V(MX - .21, MY + .8, MZ + .02), V(.025, .08, .025), C('#5a4a3a')); b.shape('cone8', V(MX - .21, MY + .88, MZ + .02), V(.04, .1, .04), C('#f2a030'));
    bar(b, V(MX + .19, MY + .76, MZ), V(MX + .28, MY + .72, MZ + .04), .01, '#4a4a4a');
    busy.push({ x: MX, z: MZ, r: .5 });
    // tierra adentro: pasto, bancas, gente y alguna casa suelta atrás
    for (const [x, z] of [[-1.3, -.45], [.7, -.5], [-.35, -.35]]) banca(b, x, z, 0);
    gente(b, r, 16, () => { const x = -1.8 + r() * 3.6, z = -1.6 + r() * 1.2; return hits(busy, x, z, .02) || z > orZ(x) - .65 || !inF(x, z, .2) ? null : [x, z]; });
    grove(b, r, busy, { step: .34, keep: .4, m: .08, test: (x, z) => z < orZ(x) - .7, plant: (x, z) => { if (z < -1.5 && r() < .35) fachada(b, x, z, Math.atan2(-x, -z), .2, .2, CASAS[Math.floor(r() * 9)]); else if (r() < .5) palm(b, x, T, z, 1.3, r); else parkTree(b, x, z, 1, r); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Becán =====================
  // El foso manda: la ciudad maya en su isla, rodeada del foso ancho con sus calzadas de tierra para cruzar; adentro,
  // la pirámide alta de la Estructura IX, la Estructura VIII con sus dos torres de estilo Río Bec, la plaza con
  // visitantes; afuera del foso, la selva tupida.
  function becan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9670);
    const RIN = 1.45, ROUT = 1.8;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 9670, byMid((x, z) => Math.hypot(x, z) < ROUT ? 'grass' : 'jungle'));
    const busy = [];
    // el foso: anillo hundido de tierra y pasto húmedo, con la orilla de la isla un poco alta
    b.shape('cyl12', V(0, T - .02, 0), V(ROUT, .024, ROUT * .95), C('#6f7a48'));
    b.shape('cyl12', V(0, T - .02, 0), V(ROUT - .08, .028, (ROUT - .08) * .95), C('#5a6a3a'));
    b.shape('cyl12', V(0, T, 0), V(RIN, .04, RIN * .95), C('#9ab468'));
    b.shape('cyl12', V(0, T + .038, 0), V(RIN - .06, .006, (RIN - .06) * .95), C('#a8c070'));
    // las calzadas: puentes de tierra que cruzan el foso
    for (const a of [.3, 2.2, 4.1, 5.4]) { const x0 = Math.cos(a) * (RIN - .1), z0 = Math.sin(a) * (RIN - .1) * .95, x1 = Math.cos(a) * (ROUT + .1), z1 = Math.sin(a) * (ROUT + .1) * .95; strip(b, x0, z0, x1, z1, .2, '#b8a478', T + .02, .03); busyLine(busy, x0, z0, x1, z1, .12); }
    const Y = T + .04;
    // la Estructura IX: la pirámide alta
    const top = cuerpos(b, -.45, -.5, .95, .85, 7, .14, { k: .84, y: Y });
    templo(b, -.45, top.y, -.5, .26, .2, .14);
    escalera(b, -.45, -.5, 0, .22, Y, top.y, .6, .1, 22, '#ddd2b6', PIEDRA[2]);
    busy.push({ x: -.45, z: -.5, r: .6 });
    // la Estructura VIII: plataforma con cuartos y dos torres
    const SX = .65, SZ = -.3;
    b.shape('box', V(SX, Y, SZ), V(.85, .16, .5), C(PIEDRA[2])); b.shape('box', V(SX, Y + .16, SZ), V(.87, .02, .52), C(PATINA));
    for (let k = 0; k < 4; k++) b.shape('box', V(SX - .3 + k * .2, Y + .02, SZ + .252), V(.06, .1, .006), C(OSCURO));
    for (const sd of [-1, 1]) torreRB(b, SX + sd * .28, SZ - .05, .42, .8, 0, Y + .16);
    escalera(b, SX, SZ, 0, .22, Y, Y + .16, .42, .2, 5, '#ddd2b6', PIEDRA[1]);
    busy.push({ x: SX, z: SZ, r: .52 });
    // un templo chico al frente y la plaza con sus visitantes
    cuerpos(b, .35, .75, .45, .4, 3, .08, { y: Y }); templo(b, .35, Y + .24, .75, .2, .16, .1, Math.PI, false); busy.push({ x: .35, z: .75, r: .28 });
    gente(b, r, 18, () => { const x = -1.2 + r() * 2.4, z = -.2 + r() * 1.4; return hits(busy, x, z, .02) || Math.hypot(x, z / .95) > RIN - .15 ? null : [x, z, .04]; });
    for (let i = 0; i < 4; i++) { const a = r() * 6.28, d = RIN - .25; const x = Math.cos(a) * d, z = Math.sin(a) * d * .95; if (!hits(busy, x, z)) tree(b, x, Y, z, 1.6, r, VERDES[i % 4]); }
    // la selva afuera del foso
    orilla(b, r, busy, (x, z) => Math.hypot(x, z / .95) > ROUT + .05, { keep: .75, casas: 0, step: .24 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Xpujil =====================
  // Las tres torres mandan: la Estructura I sobre su plataforma, con su torre central más alta y las dos de los
  // lados, de esquinas redondas y escalinatas falsas tan empinadas que no se pueden subir, cada una con su templito
  // falso arriba; abajo, la crujía de cuartos con sus puertas; la plaza de pasto con los visitantes y un guía; otro
  // edificio chico a un lado; la selva alrededor.
  function xpujil7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9680);
    const claro = ondula(1.65, .22, 3, .7); floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 9680, byMid((x, z) => Math.hypot(x, z - .1) < claro(x, z - .1) ? 'grass' : 'jungle'));
    const busy = [];
    const PX = 0, PZ = -.45, PW = 1.9, PD = .9, PH = .14, Y = T + PH;
    b.shape('box', V(PX, T, PZ), V(PW, PH, PD), C(PIEDRA[2])); b.shape('box', V(PX, Y - .01, PZ), V(PW + .02, .02, PD + .02), C(PATINA));
    escalera(b, PX, PZ, 0, .5, T, Y, PD / 2 + .2, PD / 2 - .02, 4, '#ddd2b6', PIEDRA[1]);
    // la crujía de cuartos al frente de las torres
    b.shape('box', V(PX, Y, PZ + .2), V(1.5, .18, .28), C(PIEDRA[0])); b.shape('box', V(PX, Y + .18, PZ + .2), V(1.54, .025, .3), C(PATINA));
    for (let k = 0; k < 6; k++) { const x = PX - .62 + k * .25; b.shape('box', V(x, Y, PZ + .342), V(.07, .12, .006), C(OSCURO)); b.shape('box', V(x, Y + .14, PZ + .345), V(.12, .03, .006), C('#b8a684')); }
    // las tres torres
    torreRB(b, PX, PZ - .15, .95, 1.25, 0, Y); torreRB(b, PX - .55, PZ - .12, .78, 1.1, 0, Y); torreRB(b, PX + .55, PZ - .12, .78, 1.1, 0, Y);
    busy.push({ x: PX, z: PZ, r: 1.0 }, { x: PX - .7, z: PZ, r: .4 }, { x: PX + .7, z: PZ, r: .4 });
    // un edificio chico a la derecha, al frente
    const SX = 1.2, SZ = .85; b.shape('box', V(SX, T, SZ), V(.5, .08, .36), C(PIEDRA[2])); b.shape('box', V(SX, T + .08, SZ), V(.4, .14, .24), C(PIEDRA[1])); b.shape('box', V(SX, T + .22, SZ), V(.42, .02, .26), C(PATINA)); b.shape('box', V(SX - .1, T + .1, SZ + .122), V(.06, .09, .006), C(OSCURO)); b.shape('box', V(SX + .1, T + .1, SZ + .122), V(.06, .09, .006), C(OSCURO)); busy.push({ x: SX, z: SZ, r: .3 });
    // el guía y su grupo frente a las torres, más visitantes
    const GX = -.2, GZ = .55; person(b, GX, GZ, 4); b.shape('box', V(GX + .02, T + .07, GZ - .02), V(.004, .004, .05), C('#3a3a3a'), { rot: E(.6, 0, 0) });
    for (let k = 0; k < 7; k++) { const a = Math.PI + (k - 3) * .35; person(b, GX + Math.sin(a) * .2, GZ + .05 - Math.cos(a) * .2 + .2, k); }
    busy.push({ x: GX, z: GZ + .2, r: .25 });
    gente(b, r, 14, () => { const x = -1.4 + r() * 2.8, z = .2 + r() * 1.3; return hits(busy, x, z, .02) || Math.hypot(x, z - .1) > claro(x, z - .1) - .1 ? null : [x, z]; });
    for (const [x, z] of [[-1.25, .55], [.95, .25], [-.7, 1.3], [.45, 1.45]]) if (!hits(busy, x, z, .05)) { selva(b, r, x, z); busy.push({ x, z, r: .12 }); }
    orilla(b, r, busy, (x, z) => Math.hypot(x, z - .1) > claro(x, z - .1) - .15, { keep: .75, casas: 0, step: .24, suelto: true });
    g.add(mesh(b));
    return g;
  }

  // ===================== Palizada =====================
  // El pueblo manda: el pueblo de casas de colores con techos de teja francesa (de Marsella) a la orilla del río, la
  // parroquia amarilla con su torre al fondo de la plaza y el kiosko; el malecón del río con faroles; en el agua los
  // cayucos, las lanchas y un muelle de madera; la selva del otro lado.
  function palizada7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9690);
    const orZ = x => .5 + Math.sin(x * 1.2) * .14;
    const W = cunas(FLOWER7, (x, z) => z > orZ(x) ? 'water' : x > 1.4 && z < -.4 ? 'jungle' : 'town'), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('water', 'water', 'water', 'town', 'town', 'jungle')(k)), 9690, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    for (const [x, z] of puntos(.3, r)) if (agua(x, z) && r() < .45) b.shape('cyl6', V(x, YW + .003, z), V(.2, .003, .14), C(r() < .5 ? '#8ab89a' : '#7aa88a'));
    // la parroquia al fondo de la plaza
    const [fx, fz] = iglesia(b, -.35, -1.05, { w: .4, l: .85, h: .32, col: '#f6e2a0', front: '#f2c230', trim: '#fbf6ec', dome: '#c8553d', roof: '#e8d8b0', towers: 1, th: .8, tw: .16, r });
    busy.push({ x: -.35, z: -1.05, r: .55 });
    // la plaza con el kiosko y sus árboles
    const PZ = -.05;
    b.shape('box', V(-.35, T - .002, PZ), V(1.1, .012, .7), C('#ddd3c0'));
    kiosko(b, -.35, PZ, .8, '#c8553d'); busy.push({ x: -.35, z: PZ, r: .55 });
    for (const [x, z] of [[-.75, PZ - .22], [.05, PZ - .22], [-.75, PZ + .22], [.05, PZ + .22]]) laurel(b, x, z, .85, r);
    // las casas con teja francesa: en el malecón y por las calles, sueltas
    const casaTeja = (x, z, rot, w, col) => { fachada(b, x, z, rot, w, .16, col, .2); b.gable(x, T + .17, z, w + .03, .22, .09, C('#c8553d'), rot); busy.push({ x, z, r: w / 2 + .02 }); };
    for (let x = -2.2; x < 2.2;) { const w = .2 + r() * .08, z = orZ(x) - .42; x += w + .05; if (!inF(x, z, .3) || hits(busy, x, z, -.02) || at(x, z) !== 'town' || r() < .2) continue; casaTeja(x, z, 0, w, CASAS[Math.floor(r() * 9)]); }
    for (const [x, z, rot] of [[.75, -.45, Math.PI / 2], [.75, -.85, Math.PI / 2], [-1.3, -.55, -Math.PI / 2], [-1.3, -.15, -Math.PI / 2], [-1.25, -1.2, 0], [.55, -1.5, 0], [.9, -1.25, 0]]) if (inF(x, z, .3) && !hits(busy, x, z, -.02)) casaTeja(x, z, rot, .22, CASAS[Math.floor(r() * 9)]);
    // el malecón del río con sus faroles y la gente
    for (let x = -2.4; x < 2.4; x += .1) { const z = orZ(x) - .06; if (inF(x, z, .05)) b.shape('box', V(x, T - .001, z), V(.12, .012, .12), C('#e2d8c4')); }
    for (let x = -2.0; x < 2.1; x += .45) if (inF(x, orZ(x) - .1, .1)) farol(b, x, orZ(x) - .1);
    gente(b, r, 22, () => { const x = -2.1 + r() * 4.2, z = -1.4 + r() * (orZ(0) + 1.3); return hits(busy, x, z, .02) || at(x, z) !== 'town' || !inF(x, z, .2) ? null : [x, z]; });
    // el muelle de madera y los cayucos y lanchas en el río
    const MX = .3; b.shape('box', V(MX, T - .01, orZ(MX) + .3), V(.12, .015, .6), C('#a88158')); for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) b.shape('cyl6', V(MX + sd * .05, YW - .03, orZ(MX) + .08 + k * .15), V(.008, T - YW + .03, .008), C('#6e5238'));
    person(b, MX, orZ(MX) + .52, 3, -.01); bar(b, V(MX, T + .06, orZ(MX) + .55), V(MX + .1, T + .15, orZ(MX) + .75), .002, '#3a3a3a');
    for (const [x, z, a, n] of [[-1.1, 1.0, 1.4, 2], [-.2, 1.5, 1.7, 1], [1.0, 1.2, 1.2, 2], [1.4, .95, 1.6, 0], [-1.6, 1.4, 1.5, 1]]) if (agua(x, z) && inF(x, z, .14)) lancha(b, x, YW + .012, z, a, LANCHA[Math.floor(r() * 7)], n);
    for (const [x, z] of [[.5, 1.9], [-.8, 2.1]]) if (agua(x, z) && inF(x, z, .1)) { b.shape('box', V(x, YW, z), V(.035, .02, .18), C('#6a4a30'), { rot: E(0, 1.5, 0) }); person(b, x, z, 2, YW - T); }
    // la selva del otro lado (al noreste) y árboles sueltos
    orilla(b, r, busy, (x, z) => at(x, z) === 'jungle' || (at(x, z) === 'town' && (z < -1.55 || Math.abs(x) > 1.85)), { keep: .5, casas: .05 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Puente de Ciudad del Carmen =====================
  // El puente manda: el puente larguísimo de concreto cruza el mar de punta a punta, de una lengua de arena a la otra,
  // sobre su fila de pilas, con coches y la gente pescando desde el barandal; abajo el agua verde del Golfo con una
  // lancha que pasa entre las pilas, un barco camaronero y pelícanos en las pilas; en las dos puntas, arena y palmas.
  function puente7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9700);
    const W = cunas(FLOWER7, (x, z) => x - z * .45 < -1.55 || x - z * .45 > 1.6 ? 'beach' : 'sea'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, PLAYA, W.piso), 9700, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    golfo(b, r, at, puntos(.28, r), .6); rompe(b, r, at, puntos(.15, r));
    // el puente: de la punta de arena del oeste a la del este
    const A = [-2.3, .6], B = [2.3, -.55], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L, nx = -uz, nz = ux, rot = -Math.atan2(uz, ux);
    const DY = T + .14, dy = t => { const e = Math.min(t, L - t); return e < .5 ? YB + (DY - YB) * e / .5 : DY; };
    for (let t = 0; t < L; t += .12) { const x = A[0] + ux * (t + .06), z = A[1] + uz * (t + .06); if (!inF(x, z, .02)) continue; const y = dy(t + .06); b.shape('box', V(x, y - .03, z), V(.13, .03, .2), C('#d8d4cc'), { rot: E(0, rot, 0) }); for (const sd of [-1, 1]) b.shape('box', V(x + nx * sd * .095, y, z + nz * sd * .095), V(.13, .025, .012), C('#eeebe4'), { rot: E(0, rot, 0) }); }
    for (let t = .55; t < L - .5; t += .3) { const x = A[0] + ux * t, z = A[1] + uz * t; if (!inF(x, z, .05)) continue; b.shape('box', V(x, YW - .05, z), V(.05, DY - YW + .02, .16), C('#c8c4bc'), { rot: E(0, rot, 0) }); b.shape('box', V(x, DY - .06, z), V(.07, .03, .22), C('#bab6ae'), { rot: E(0, rot, 0) }); if (r() < .3) pelicano(b, x + nx * .1, DY - .03, z + nz * .1, r() * 6); }
    for (let t = .3; t < L; t += .7) { const x = A[0] + ux * t + nx * .1, z = A[1] + uz * t + nz * .1; if (inF(x, z, .05)) { b.shape('cyl6', V(x, dy(t), z), V(.005, .18, .005), C('#9a9a9a')); b.shape('box', V(x - nx * .03, dy(t) + .18, z - nz * .03), V(.06, .008, .015), C('#9a9a9a'), { rot: E(0, rot, 0) }); } }
    // los coches y la gente pescando
    for (let i = 0; i < 7; i++) { const t = .4 + r() * (L - .8), s = i % 2 ? 1 : -1, x = A[0] + ux * t + nx * s * .04, z = A[1] + uz * t + nz * s * .04; if (!inF(x, z, .05)) continue; const y = dy(t); b.shape('box', V(x, y, z), V(.09, .03, .045), C(['#c8432e', '#fbf6ec', '#3b6e8f', '#f2c230', '#5a5a5a'][i % 5]), { rot: E(0, rot, 0) }); b.shape('box', V(x, y + .03, z), V(.05, .02, .04), C('#cfe0ea'), { rot: E(0, rot, 0) }); }
    for (let i = 0; i < 4; i++) { const t = 1 + i * .75, x = A[0] + ux * t + nx * .085, z = A[1] + uz * t + nz * .085; if (!inF(x, z, .05)) continue; person(b, x, z, i, DY - T); bar(b, V(x, DY + .05, z), V(x + nx * .2, DY + .15, z + nz * .2), .002, '#3a3a3a'); }
    // en el agua: lancha, el camaronero con sus tangones
    for (const [x, z, a] of [[-.2, .9, 2.2], [.9, -1.0, .4], [-.9, -.9, 1.2]]) if (mar(x, z) && inF(x, z, .14)) lancha(b, x, YW + .012, z, a, LANCHA[Math.floor(r() * 7)], 2);
    { const x = .55, z = 1.25; if (mar(x, z)) { b.shape('box', V(x, YW - .01, z), V(.1, .05, .3), C('#fbfaf6'), { rot: E(0, .5, 0) }); b.shape('box', V(x + .03, YW + .04, z + .05), V(.07, .06, .09), C('#2f6fb5'), { rot: E(0, .5, 0) }); b.shape('box', V(x, YW + .04, z), V(.006, .2, .006), C('#5a5a5a')); for (const sd of [-1, 1]) bar(b, V(x, YW + .2, z), V(x + Math.cos(.5) * sd * .2, YW + .08, z - Math.sin(.5) * sd * .2), .004, '#5a5a5a'); } }
    // las puntas de arena con palmas y casitas
    for (const [x, z] of puntos(.22, r)) { if (at(x, z) !== 'beach' || hits(busy, x, z)) continue; const t = r(); if (t < .2) palm(b, x, YB, z, 1.3, r); else if (t < .25) palapa(b, x, YB, z, 2.2); else if (t < .3) person(b, x, z, Math.floor(r() * 6), YB - T); busy.push({ x, z, r: .08 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Grutas de X'tacumbilxuna'an =====================
  // La gruta manda: el cerro de piedra caliza cubierto de selva baja, y en su ladera la boca grande de la gruta, un
  // arco de roca oscuro con estalactitas colgando, la escalera que baja hacia adentro con su barandal y la luz al
  // fondo; murciélagos saliendo; al pie, la palapa de la entrada con el guía de lámpara y los visitantes en fila.
  function xtacumbil7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9710);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 9710, byMid((x, z) => z > .9 && Math.abs(x) < 1.3 ? 'grass' : 'jungle'));
    const busy = [];
    const HX = 0, HZ = -.55, hy = cerro(b, HX, HZ, 2.05, 5, .085, ['#a89a7c', '#b0a284', '#9c8e70', '#a89a7c', '#b4a688'], .78);
    // la boca de la gruta en la ladera del frente
    const BX = 0, BZ = .62, BY = T + .04;
    b.shape('ico1', V(BX, BY + .02, BZ - .1), V(.55, .38, .22), C('#9a8c6e'));
    b.shape('cyl12', V(BX, BY - .02, BZ + .13), V(.32, .02, .24), C('#1e1a16'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('cyl12', V(BX, BY - .06, BZ + .15), V(.26, .02, .16), C('#0f0d0b'), { rot: E(Math.PI / 2, 0, 0) });
    for (let i = 0; i < 12; i++) { const a = Math.PI * (i / 11), x = BX + Math.cos(a) * .36, y = BY + Math.sin(a) * .28 - .04; b.shape('ico0', V(x, y, BZ + .17), V(.07 + r() * .03, .06, .05), C(['#b4a688', '#a89a7c', '#c0b294'][i % 3]), { rot: E(r(), r(), r()) }); }
    for (let i = 0; i < 9; i++) { const x = BX - .22 + i * .055, y = BY + .2 - Math.abs(i - 4) * .02; b.shape('cone4', V(x, y, BZ + .18), V(.016, .07 + r() * .05, .016), C('#d8ccb0'), { rot: E(Math.PI, 0, 0) }); }
    for (let i = 0; i < 4; i++) b.shape('cone4', V(BX - .15 + i * .1, BY - .06, BZ + .18), V(.014, .05 + r() * .04, .014), C('#cfc2a4'));
    b.shape('oct1', V(BX + .06, BY - .02, BZ + .175), V(.03, .03, .006), C('#f6d88a'));
    // la escalera que baja hacia la boca, con su barandal
    escalera(b, BX, BZ, 0, .2, T - .02, BY, .75, .14, 8, '#cfc2a4', '#b8aa8c');
    for (const sd of [-1, 1]) bar(b, V(BX + sd * .14, T + .1, BZ + .78), V(BX + sd * .14, BY + .1, BZ + .18), .004, '#5a4a3a');
    // murciélagos saliendo
    for (let i = 0; i < 8; i++) { const x = BX + (r() - .5) * .6, y = BY + .3 + r() * .4, z = BZ + .15 + r() * .3; b.shape('box', V(x, y, z), V(.04, .004, .014), C('#2a2422'), { rot: E(0, r() * 3, (r() - .5) * .6) }); }
    busy.push({ x: BX, z: BZ + .35, r: .5 });
    // la palapa de la entrada, el guía con lámpara y los visitantes en fila
    const PX = .95, PZ = 1.45;
    for (const [dx, dz] of [[-.15, -.12], [.15, -.12], [-.15, .12], [.15, .12]]) b.shape('cyl6', V(PX + dx, T, PZ + dz), V(.01, .2, .01), C('#7a5a3a'));
    b.shape('cone6', V(PX, T + .2, PZ), V(.28, .12, .24), C('#c8a458')); person(b, PX, PZ, 2); busy.push({ x: PX, z: PZ, r: .25 });
    const GX = .15, GZ = 1.35; person(b, GX, GZ, 4); b.shape('oct1', V(GX + .02, T + .07, GZ - .02), V(.012, .012, .012), C('#fff1b8'));
    for (let k = 0; k < 8; k++) person(b, GX + .1 + (k % 2) * .05, GZ + .1 + k * .08, k);
    gente(b, r, 8, () => { const x = -1.1 + r() * 2.2, z = 1.0 + r() * .9; return hits(busy, x, z, .02) || !inF(x, z, .2) || hy(x, z) > 0 ? null : [x, z]; });
    // la selva baja cubriendo el cerro (sube con él)
    orilla(b, r, busy, (x, z) => !(z > .85 && Math.abs(x) < 1.25) && !hits(busy, x, z, .1), { keep: .7, casas: 0, step: .24, y: (x, z) => T + hy(x, z) });
    g.add(mesh(b));
    return g;
  }

  // ===================== Champotón =====================
  // El fortín manda: en la boca del río, el fuerte de San Antonio, cuadrado y bajito, con sus garitas y sus cañones
  // mirando al Golfo; el río que baja entre manglares y sale al mar; las lanchas de los pescadores varadas y en el
  // agua, el muelle, los pelícanos en los postes; la playa con palmas y la gente del malecón.
  function champoton7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9720);
    const costa = x => .55 - x * .25, rioX = z => .45 + z * .18;
    const W = cunas(FLOWER7, (x, z) => z > costa(x) + .4 ? 'sea' : Math.abs(x - rioX(z)) < .3 && z > -1.6 ? 'water' : z > costa(x) - .2 ? 'beach' : 'grass'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COAST, W.piso), 9720, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', agua = (x, z) => at(x, z) === 'water' || mar(x, z);
    golfo(b, r, at, puntos(.3, r)); rompe(b, r, at, puntos(.15, r));
    for (const [x, z] of puntos(.25, r)) if (at(x, z) === 'water' && r() < .5) b.shape('cyl6', V(x, YW + .003, z), V(.16, .003, .12), C('#7ab0a0'));
    // el fortín de San Antonio en la punta oeste de la boca
    const FX = -.55, FZ = .45, FY = YB;
    b.shape('box', V(FX, FY, FZ), V(.62, .22, .62), C(MURO[0]), { rot: E(0, .25, 0) }); b.shape('box', V(FX, FY + .2, FZ), V(.66, .025, .66), C(MURO_T), { rot: E(0, .25, 0) });
    b.shape('box', V(FX, FY + .224, FZ), V(.52, .006, .52), C('#cdbf9c'), { rot: E(0, .25, 0) });
    const c = Math.cos(.25), s = Math.sin(.25), P = (u, v) => [FX + c * u + s * v, FZ - s * u + c * v];
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const [gx, gz] = P(u * .33, v * .33); garita(b, gx, FY + .17, gz, 1.1); }
    for (let k = 0; k < 7; k++) for (const v of [-1, 1]) { const [px, pz] = P(-.24 + k * .08, v * .3); b.shape('box', V(px, FY + .225, pz), V(.04, .035, .03), C(MURO[2]), { rot: E(0, .25, 0) }); }
    for (let k = 0; k < 3; k++) { const [px, pz] = P(-.15 + k * .15, .2); canon(b, px, FY + .23, pz, .25 + .3); }
    { const [px, pz] = P(-.312, 0); b.shape('box', V(px, FY, pz), V(.006, .13, .1), C(OSCURO), { rot: E(0, .25, 0) }); }
    for (let i = 0; i < 3; i++) { const [px, pz] = P(-.15 + i * .12, -.1); person(b, px, pz, i, .23); }
    busy.push({ x: FX, z: FZ, r: .5 });
    // el muelle sobre el río con los postes y los pelícanos
    const MX0 = rioX(-.4) - .35, MZ = -.4;
    b.shape('box', V(MX0 + .25, T - .01, MZ), V(.5, .015, .12), C('#a88158'));
    for (let k = 0; k < 5; k++) { b.shape('cyl6', V(MX0 + .05 + k * .11, YW - .03, MZ + .07), V(.01, T - YW + .08, .01), C('#6e5238')); if (k % 2) pelicano(b, MX0 + .05 + k * .11, T + .05, MZ + .07, 1.5); }
    // las lanchas en el río y en el mar, y las varadas en la arena
    for (const [x, z, a, n] of [[rioX(-1.1), -1.1, 0, 1], [rioX(-.75) + .1, -.75, .2, 0], [rioX(.1) + .05, .1, -.1, 2], [.9, 1.6, .8, 2], [-.3, 1.8, 1.3, 1], [1.6, 1.0, .4, 0]]) if (agua(x, z) && inF(x, z, .14)) lancha(b, x, YW + .012, z, a, LANCHA[Math.floor(r() * 7)], n);
    for (const [x, z, a] of [[-1.3, 1.25, 1.1], [-1.05, 1.35, 1.4], [1.45, .3, 2.2]]) if (at(x, z) === 'beach' && !hits(busy, x, z)) { lancha(b, x, YB + .02, z, a, LANCHA[Math.floor(r() * 7)]); busy.push({ x, z, r: .14 }); }
    // el manglar en las orillas del río
    for (const [x, z] of puntos(.16, r)) { if (at(x, z) !== 'water' || hits(busy, x, z) || !junto(at, x, z, 'grass', .2) || r() < .4) continue; mangrove(b, x, YW, z, 1.1, r); busy.push({ x, z, r: .08 }); }
    // la playa: palmas, sombrillas, la gente; tierra adentro casitas sueltas y selva baja
    for (const [x, z] of puntos(.2, r)) { if (at(x, z) !== 'beach' || hits(busy, x, z)) continue; const t = r(); if (t < .14) palm(b, x, YB, z, 1.3, r); else if (t < .22) sombrilla(b, x, z, Math.floor(r() * 6)); else if (t < .3) person(b, x, z, Math.floor(r() * 6), YB - T); busy.push({ x, z, r: .08 }); }
    gente(b, r, 10, () => { const x = -2 + r() * 4, z = -1.5 + r() * 1.8; return hits(busy, x, z, .02) || at(x, z) !== 'grass' ? null : [x, z]; });
    grove(b, r, busy, { step: .3, keep: .45, m: .06, test: (x, z) => at(x, z) === 'grass', plant: (x, z) => { const t = r(); if (t < .25) fachada(b, x, z, Math.atan2(-x + .4, -z + 1), .2, .17, CASAS[Math.floor(r() * 9)]); else if (t < .55) palm(b, x, T, z, 1.3, r); else selva(b, r, x, z); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Hormiguero =====================
  // El mascarón manda: la Estructura II, ancha, sobre su plataforma, con su puerta central convertida en la boca
  // abierta del monstruo de la tierra (colmillos, ojos de voluta, nariz y cejas, estilo Chenes) y sus dos torres de
  // estilo Río Bec en las esquinas; la escalinata hacia la plaza; el guía señalando la boca y los visitantes; la
  // selva tupida alrededor, que casi se la come.
  function hormiguero7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9730);
    const claro = ondula(1.55, .22, 3, 2.1); floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 9730, byMid((x, z) => Math.hypot(x, z - .2) < claro(x, z - .2) ? 'grass' : 'jungle'));
    const busy = [];
    const PX = 0, PZ = -.5, PW = 2.1, PD = 1.0, PH = .16, Y = T + PH;
    b.shape('box', V(PX, T, PZ), V(PW, PH, PD), C(PIEDRA[2])); b.shape('box', V(PX, Y - .01, PZ), V(PW + .02, .02, PD + .02), C(PATINA));
    escalera(b, PX, PZ, 0, .9, T, Y, PD / 2 + .26, PD / 2 - .02, 5, '#ddd2b6', PIEDRA[1]);
    // el edificio con el mascarón al centro
    const BZ = PZ - .05, BD = .5, BH = .62;
    b.shape('box', V(PX, Y, BZ), V(1.2, BH, BD), C(PIEDRA[0])); b.shape('box', V(PX, Y + BH, BZ), V(1.24, .03, BD + .04), C(PATINA));
    b.shape('box', V(PX, Y + BH + .03, BZ - .05), V(.5, .16, .05), C(PIEDRA[3]));
    for (let k = 0; k < 5; k++) b.shape('box', V(PX - .16 + k * .08, Y + BH + .07, BZ - .022), V(.035, .07, .004), C(OSCURO));
    boca(b, PX, Y, BZ + BD / 2 + .004, 0, 1);
    for (const sd of [-1, 1]) { b.shape('box', V(PX + sd * .48, Y + .02, BZ + BD / 2 + .003), V(.08, .12, .006), C(OSCURO)); b.shape('box', V(PX + sd * .48, Y + .3, BZ + BD / 2 + .004), V(.18, .14, .008), C('#b8a684')); }
    // las dos torres en las esquinas
    for (const sd of [-1, 1]) torreRB(b, PX + sd * .82, PZ - .15, .85, 1.15, 0, Y);
    busy.push({ x: PX, z: PZ, r: 1.1 }, { x: PX - .85, z: PZ, r: .5 }, { x: PX + .85, z: PZ, r: .5 });
    // el guía señalando la boca y su grupo
    const GX = .15, GZ = .5; person(b, GX, GZ, 4); bar(b, V(GX, T + .07, GZ), V(GX - .04, T + .13, GZ - .06), .004, '#c9926a');
    for (let k = 0; k < 8; k++) { const a = (k - 3.5) * .3; person(b, GX - .05 + Math.sin(a) * .3, GZ + .28 + Math.cos(a) * .05 - Math.abs(a) * .1, k); }
    busy.push({ x: GX, z: GZ + .2, r: .35 });
    gente(b, r, 10, () => { const x = -1.3 + r() * 2.6, z = .25 + r() * 1.2; return hits(busy, x, z, .02) || Math.hypot(x, z - .2) > claro(x, z - .2) - .1 ? null : [x, z]; });
    // otra estructura chica, en ruinas, a la izquierda del frente
    for (let i = 0; i < 10; i++) b.shape('ico0', V(-1.15 + r() * .4, T + .03, .8 + r() * .35), V(.06 + r() * .04, .04 + r() * .04, .05), C(PIEDRA[i % 4]), { rot: E(r(), r() * 3, r()) });
    b.shape('box', V(-.95, T, .95), V(.3, .14, .2), C(PIEDRA[1])); busy.push({ x: -.95, z: .95, r: .3 });
    for (const [x, z] of [[1.25, .6], [-1.4, .3], [.8, 1.35]]) if (!hits(busy, x, z, .05)) { selva(b, r, x, z); busy.push({ x, z, r: .12 }); }
    orilla(b, r, busy, (x, z) => Math.hypot(x, z - .2) > claro(x, z - .2) - .15, { keep: .8, casas: 0, step: .23, suelto: true });
    g.add(mesh(b));
    return g;
  }

  // ===================== Isla de Jaina =====================
  // La isla manda: la isla-cementerio maya en medio del mar, con el gran montículo de Zacpool cubierto de matorral y
  // su templo arriba, la excavación con su cuadrícula de hilos donde salen las figurillas de barro (las de mujeres con
  // tocado, guerreros, ancianos) y los arqueólogos; el manglar en la orilla, las garzas, el muelle de tablas y la
  // lancha que llega; alrededor, el Golfo verde.
  function jaina7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9740);
    const isla = (x, z) => Math.hypot(x * .95, z + .1);
    const W = cunas(FLOWER7, (x, z) => isla(x, z) < 1.25 ? 'grass' : isla(x, z) < 1.65 ? 'beach' : 'sea'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, PLAYA, W.piso), 9740, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    golfo(b, r, at, puntos(.28, r), .6); rompe(b, r, at, puntos(.15, r));
    // el montículo de Zacpool: cuerpos de tierra y piedra con matorral, la escalinata y el templo arriba
    const ZX = -.25, ZZ = -.4;
    const top = cuerpos(b, ZX, ZZ, 1.05, .9, 4, .13, { k: .8 });
    for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = .3 + r() * .25, x = ZX + Math.cos(a) * d, z = ZZ + Math.sin(a) * d * .85; if (Math.abs(x - ZX) < .12 && z > ZZ) continue; b.shape('oct1', V(x, T + .2 + r() * .2, z), V(.05, .035, .05), C(VERDES[i % 4])); }
    templo(b, ZX, top.y, ZZ, .26, .2, .12, 0, false);
    escalera(b, ZX, ZZ, 0, .2, T, top.y, .55, .12, 14, '#d8cdb2', PIEDRA[2]);
    busy.push({ x: ZX, z: ZZ, r: .6 });
    // la excavación: el hoyo cuadrado con la cuadrícula de hilos, las figurillas y los arqueólogos
    const XX = .7, XZ = .2;
    b.shape('box', V(XX, T - .004, XZ), V(.5, .014, .4), C('#8a7050'));
    for (let k = 0; k < 6; k++) { b.shape('box', V(XX - .25 + k * .1, T + .012, XZ), V(.002, .002, .4), C('#f8f8f0')); }
    for (let k = 0; k < 5; k++) b.shape('box', V(XX, T + .012, XZ - .2 + k * .1), V(.5, .002, .002), C('#f8f8f0'));
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(XX + u * .25, T, XZ + v * .2), V(.01, .04, .01), C('#a07a4a'));
    const fig = (x, z, k) => { const col = ['#c8845a', '#b8744a', '#d0946a'][k % 3]; b.shape('cone8', V(x, T, z), V(.018, .045, .018), C(col)); b.shape('oct1', V(x, T + .055, z), V(.012, .013, .012), C(col)); if (k % 2) b.shape('box', V(x, T + .07, z), V(.04, .012, .012), C(col)); };
    for (let k = 0; k < 7; k++) fig(XX - .18 + (k % 4) * .12, XZ - .1 + Math.floor(k / 4) * .18, k);
    b.shape('box', V(XX + .4, T, XZ - .1), V(.2, .05, .12), C('#e8e0cc')); for (let k = 0; k < 4; k++) fig(XX + .33 + k * .045, XZ - .1, k + 1);
    for (const [x, z, i] of [[XX - .3, XZ + .25, 4], [XX + .1, XZ + .3, 2], [XX + .42, XZ + .05, 0]]) { person(b, x, z, i); b.shape('cyl12', V(x, T + .062, z), V(.024, .004, .024), C('#e8d39a')); }
    busy.push({ x: XX, z: XZ, r: .35 }, { x: XX + .4, z: XZ - .1, r: .14 });
    // la casita de los guardianes, el muelle y la lancha que llega
    b.shape('box', V(-.95, T, .45), V(.26, .14, .2), C('#f2efe6')); b.gable(-.95, T + .14, .45, .3, .24, .1, C('#c8a458')); busy.push({ x: -.95, z: .45, r: .2 });
    const MX = .1, MZ0 = 1.3; b.shape('box', V(MX, T - .01, MZ0 + .3), V(.12, .015, .65), C('#a88158')); for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) b.shape('cyl6', V(MX + sd * .05, YW - .03, MZ0 + .05 + k * .18), V(.008, T - YW + .03, .008), C('#6e5238'));
    busyLine(busy, MX, MZ0, MX, MZ0 + .65, .1);
    if (mar(MX + .2, MZ0 + .55)) lancha(b, MX + .2, YW + .012, MZ0 + .55, .2, '#fbf6ec', 3);
    // el manglar y las garzas en la orilla; matorral en la isla
    for (const [x, z] of puntos(.17, r)) { if (hits(busy, x, z)) continue; const t = at(x, z);
      if (t === 'beach' && r() < .3) { mangrove(b, x, YB - .02, z, 1.1, r); busy.push({ x, z, r: .08 }); }
      else if (t === 'sea' && tierra(at, x, z, .2) && r() < .08) { b.shape('box', V(x, YW, z), V(.003, .05, .003), C('#3a3a3a')); b.shape('oct1', V(x, YW + .06, z), V(.012, .014, .022), C('#fbfaf6')); b.shape('box', V(x, YW + .09, z + .01), V(.004, .03, .004), C('#fbfaf6'), { rot: E(.4, 0, 0) }); } }
    grove(b, r, busy, { step: .26, keep: .5, m: .06, test: (x, z) => at(x, z) === 'grass', plant: (x, z) => { if (r() < .25) palm(b, x, T, z, 1.2, r); else tree(b, x, T, z, 1.4 + r() * .4, r, VERDES[Math.floor(r() * 4)]); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Sombreros de jipi (rincón de 3) =====================
  // El monumento manda: en la plaza de Bécal, los tres sombreros gigantes de jipi, uno encima del otro sobre su
  // pedestal; a un lado, la cueva donde se teje (la boca en el patio con la escalerita que baja) con la tejedora en
  // la entrada; los sombreros secándose en la mesa y la palma de jipi tendida; casas sueltas y gente.
  function jipi3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9800);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9800, byMid((x, z) => Math.hypot(x - .5, z - .87) < .95 ? 'town' : 'grass'));
    const busy = [], MX = .5, MZ = .8;
    // la plaza y el monumento de los sombreros
    b.shape('cyl12', V(MX, T - .002, MZ), V(.62, .012, .62), C('#ddd3c0'));
    b.shape('box', V(MX, T, MZ), V(.36, .1, .36), C('#e8dcc4')); b.shape('box', V(MX, T + .1, MZ), V(.4, .02, .4), C('#cfc2a6'));
    const hat = (y, s, a) => { b.shape('cyl12', V(MX, y, MZ), V(.24 * s, .03 * s, .24 * s), C('#f2e8c8'), { rot: E(.1, a, 0) }); b.shape('cyl12', V(MX, y + .02 * s, MZ), V(.13 * s, .14 * s, .13 * s), C('#efe2b8')); b.shape('cyl12', V(MX, y + .035 * s, MZ), V(.134 * s, .025 * s, .134 * s), C('#2a2420')); b.shape('cyl12', V(MX, y + .155 * s, MZ), V(.11 * s, .012 * s, .11 * s), C('#e8dcb0')); };
    hat(T + .12, 1.15, 0); hat(T + .3, 1.0, .5); hat(T + .46, .85, 1);
    busy.push({ x: MX, z: MZ, r: .3 });
    for (const [x, z, a] of [[MX - .4, MZ + .3, .7], [MX + .4, MZ + .3, -.7], [MX, MZ - .42, 0]]) banca(b, x, z, a);
    // la cueva del patio: la boca en el piso con su escalerita, la tejedora y la casa
    const CX = 1.3, CZ = 1.25;
    b.shape('box', V(CX, T - .002, CZ), V(.5, .012, .42), C('#c8b898'));
    b.shape('cyl12', V(CX - .05, T, CZ + .02), V(.14, .012, .1), C('#2a2420'));
    for (let k = 0; k < 4; k++) b.shape('box', V(CX - .05, T + .004 - k * .006, CZ + .1 - k * .035), V(.08, .006, .03), C('#a89878'));
    mestiza(b, CX + .14, CZ + .05, 1); for (let k = 0; k < 3; k++) b.shape('cyl12', V(CX + .2 + k * .03, T + .002, CZ + .14), V(.03, .005, .03), C('#efe2b8'));
    fachada(b, CX + .02, CZ - .35, 0, .36, .2, '#f2efe6'); busy.push({ x: CX, z: CZ - .1, r: .35 });
    // la mesa de sombreros y la palma tendida
    const TX = -.05, TZ = 1.35;
    b.shape('box', V(TX, T + .05, TZ), V(.32, .012, .16), C('#a07a4a')); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(TX + u * .14, T, TZ + v * .06), V(.01, .05, .01), C('#6e5238'));
    for (let k = 0; k < 6; k++) { const x = TX - .11 + (k % 3) * .11, z = TZ - .035 + Math.floor(k / 3) * .07; b.shape('cyl12', V(x, T + .062, z), V(.04, .005, .04), C('#efe2b8')); b.shape('cyl12', V(x, T + .066, z), V(.022, .02, .022), C('#efe2b8')); }
    for (let k = 0; k < 3; k++) { bar(b, V(TX - .2, T + .16, TZ + .25 + k * .1), V(TX + .2, T + .16, TZ + .25 + k * .1), .003, '#6e5238'); for (let i = 0; i < 5; i++) b.shape('box', V(TX - .16 + i * .08, T + .12, TZ + .25 + k * .1), V(.012, .08, .004), C('#d8c890')); }
    busy.push({ x: TX, z: TZ + .1, r: .3 });
    person(b, TX + .2, TZ - .08, 3); person(b, TX - .22, TZ - .06, 1);
    gente(b, r, 12, () => { const x = -.2 + r() * 1.5, z = .2 + r() * 1.3; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    fill3(b, r, busy, { step: .3, keep: .35, m: .08, test: (x, z) => Math.hypot(x - .5, z - .87) > .8, plant: (x, z) => { if (r() < .25) fachada(b, x, z, Math.atan2(.5 - x, .87 - z), .2, .17, CASAS[Math.floor(r() * 9)]); else if (r() < .4) palm(b, x, T, z, 1.2, r); else parkTree(b, x, z, .9, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Barcos camaroneros (rincón de 3) =====================
  // Los camaroneros mandan: tres barcos de casco blanco con su caseta de color, el mástil y los tangones abiertos
  // como brazos con las redes colgando, amarrados al muelle de concreto; en el muelle, las cajas de hielo, los
  // pescadores descargando y los pelícanos esperando; la bodega de hielo en tierra.
  function camaroneros3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9810);
    const W = cunas(T3, (x, z) => z + x * .35 > 1.0 ? 'sea' : z + x * .35 > .6 ? 'beach' : 'grass'), at = W.at;
    floorBlend(g, T3, conMar(nb, COAST, W.piso), 9810, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    golfo(b, r, at, puntos3(.26, r), .6, (x, z) => inT3(x, z, .24));
    // el muelle de concreto que entra al mar
    const M0 = [.1, .75], M1 = [.75, 2.1], L = Math.hypot(M1[0] - M0[0], M1[1] - M0[1]), ux = (M1[0] - M0[0]) / L, uz = (M1[1] - M0[1]) / L, rot = -Math.atan2(uz, ux);
    b.shape('box', V((M0[0] + M1[0]) / 2, T - .02, (M0[1] + M1[1]) / 2), V(L, .04, .26), C('#d8d4cc'), { rot: E(0, rot, 0) });
    for (let t = .3; t < L; t += .3) for (const sd of [-1, 1]) b.shape('cyl6', V(M0[0] + ux * t - uz * sd * .11, YW - .03, M0[1] + uz * t + ux * sd * .11), V(.014, T - YW + .02, .014), C('#b8b4aa'));
    busyLine(busy, ...M0, ...M1, .16);
    // los barcos camaroneros amarrados a los dos lados
    const camaronero = (x, z, a, col) => {
      const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0);
      b.shape('box', V(x, YW - .02, z), V(.13, .07, .42), C('#fbfaf6'), { rot: R }); b.shape('box', V(x, YW - .02, z), V(.135, .02, .425), C(col), { rot: R });
      b.shape('cone4', V(x + s * .21, YW - .02, z + c * .21), V(.092, .13, .05), C('#fbfaf6'), { rot: E(Math.PI / 2, a, 0) });
      b.shape('box', V(x + s * .08, YW + .05, z + c * .08), V(.1, .08, .12), C(col), { rot: R }); b.shape('box', V(x + s * .08, YW + .13, z + c * .08), V(.11, .01, .13), C('#fbfaf6'), { rot: R });
      b.shape('box', V(x + s * .14, YW + .08, z + c * .14), V(.08, .03, .004), C('#cfe0ea'), { rot: R });
      b.shape('box', V(x - s * .03, YW + .05, z - c * .03), V(.008, .3, .008), C('#5a5a5a'));
      for (const sd of [-1, 1]) { const ex = x - s * .03 + c * sd * .26, ez = z - c * .03 - s * sd * .26; bar(b, V(x - s * .03, YW + .32, z - c * .03), V(ex, YW + .14, ez), .005, '#5a5a5a'); bar(b, V(ex, YW + .14, ez), V(ex - s * .06, YW + .02, ez - c * .06), .002, '#9a9a9a'); b.shape('box', V(ex - s * .05, YW + .04, ez - c * .05), V(.06, .07, .006), C('#3a6a7a'), { rot: R }); }
      busy.push({ x, z, r: .25 });
    };
    camaronero(M0[0] + ux * .55 + .2, M0[1] + uz * .55 - .07, Math.atan2(ux, uz), '#2f6fb5');
    camaronero(M0[0] + ux * 1.05 + .21, M0[1] + uz * 1.05 - .07, Math.atan2(ux, uz), '#c8432e');
    camaronero(M0[0] + ux * .9 - .22, M0[1] + uz * .9 + .07, Math.atan2(ux, uz) + Math.PI, '#3a9a6a');
    // en el muelle: cajas de hielo, pescadores, pelícanos
    for (let k = 0; k < 8; k++) { const t = .2 + (k % 4) * .08, x = M0[0] + ux * t + (Math.floor(k / 4) - .5) * .06, z = M0[1] + uz * t; b.shape('box', V(x, T + .002, z), V(.05, .035 + (k % 3) * .02, .045), C(k % 2 ? '#fbf6ec' : '#3b8fc8'), { rot: E(0, rot, 0) }); }
    for (let k = 0; k < 4; k++) { const t = .55 + k * .2; person(b, M0[0] + ux * t + (k % 2 ? .05 : -.05), M0[1] + uz * t, k); }
    for (let k = 0; k < 3; k++) { const t = .7 + k * .25; pelicano(b, M0[0] + ux * t - uz * .11, T + .002, M0[1] + uz * t + ux * .11, r() * 6); }
    // la bodega de hielo en tierra y la playa
    const BX = .05, BZ = .2; b.shape('box', V(BX, T, BZ), V(.5, .2, .3), C('#e8e4dc'), { rot: E(0, .4, 0) }); b.gable(BX, T + .2, BZ, .54, .34, .08, C('#8a9aa8'), .4); b.shape('box', V(BX + .06, T, BZ + .155), V(.14, .12, .006), C('#3b6e8f'), { rot: E(0, .4, 0) }); busy.push({ x: BX, z: BZ, r: .3 });
    for (const [x, z] of puntos3(.18, r)) { if (hits(busy, x, z)) continue; const t = at(x, z); if (t === 'sea') { if (tierra(at, x, z, .15) && r() < .5) foam(b, x, YW + .004, z, .07, r() * 6); continue; } if (t === 'beach' && r() < .12) lancha(b, x, YB + .02, z, r() * 3, LANCHA[Math.floor(r() * 7)]); }
    orilla3(b, r, busy, (x, z) => at(x, z) === 'grass', { keep: .45, casas: .1, palmas: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Apiario (rincón de 3) =====================
  // Las colmenas mandan: en el claro de la selva, las filas de cajas de colores sobre sus bancos, los apicultores con
  // su traje blanco y su velo, uno con el ahumador echando humo; la casita de la miel con los frascos dorados y el
  // extractor; las abejas; el tajonal en flor amarilla y la selva baja alrededor.
  function apiario3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9820);
    floorBlend(g, T3, out3(nb, ['jungle', 'grass', 'jungle', 'jungle', 'grass', 'jungle']), 9820, byMid((x, z) => Math.hypot(x - .5, z - .9) < .9 ? 'grass' : 'jungle'));
    const busy = [];
    // las colmenas en filas
    const COL = ['#fbf6ec', '#f2c230', '#7fb8e0', '#b9e0a5', '#f4b6c8', '#f08a6a'];
    for (let k = 0; k < 3; k++) {
      const z = .55 + k * .32; b.shape('box', V(.45, T, z), V(.9, .04, .1), C('#6e5640'));
      for (let i = 0; i < 6; i++) { const x = .05 + i * .16, c = COL[(i + k * 2) % 6], n = 1 + ((i + k) % 3 === 0 ? 1 : 0); for (let h = 0; h < n; h++) b.shape('box', V(x, T + .04 + h * .065, z), V(.1, .062, .085), C(h ? COL[(i + k + 3) % 6] : c)); b.shape('box', V(x, T + .04 + n * .065, z), V(.11, .012, .095), C('#a8a8a8')); b.shape('box', V(x, T + .046, z + .044), V(.04, .008, .004), C(OSCURO)); }
      busy.push({ x: .45, z, r: .2 }, { x: .05, z, r: .1 }, { x: .85, z, r: .1 });
    }
    // las abejas
    for (let i = 0; i < 40; i++) { const x = r() * 1.0, z = .45 + r() * .8, y = T + .1 + r() * .18; b.shape('box', V(x, y, z), V(.006, .006, .006), C(i % 3 ? '#e8b020' : '#2a2a2a')); }
    // los apicultores de blanco con su velo y el ahumador
    const api = (x, z, humoS) => { b.shape('cyl6', V(x, T, z), V(.015, .05, .015), C('#fbfbf8')); b.shape('box', V(x, T + .05, z), V(.035, .035, .025), C('#fbfbf8')); b.shape('cyl12', V(x, T + .085, z), V(.022, .03, .022), C('#e8e8e0')); b.shape('cyl12', V(x, T + .112, z), V(.034, .004, .034), C('#fbfbf8')); if (humoS) { b.shape('cyl12', V(x + .04, T + .05, z + .02), V(.012, .035, .012), C('#9a9a9a')); humo(b, r, x + .04, T + .09, z + .02, 3); } };
    api(.2, .73, true); api(.7, 1.05, false); api(1.05, .7, false);
    // la casita de la miel con los frascos y el extractor
    const HX = 1.35, HZ = 1.35;
    b.shape('box', V(HX, T, HZ), V(.4, .18, .3), C('#f2efe6'), { rot: E(0, -.5, 0) }); b.gable(HX, T + .18, HZ, .44, .34, .12, C('#c8a458'), -.5);
    b.shape('box', V(HX - .2, T + .06, HZ + .24), V(.24, .012, .1), C('#a07a4a'), { rot: E(0, -.5, 0) });
    for (let k = 0; k < 6; k++) b.shape('cyl12', V(HX - .3 + k * .04, T + .072, HZ + .3 - k * .02), V(.012, .035, .012), C('#e8a020'));
    b.shape('cyl12', V(HX + .05, T, HZ + .3), V(.05, .09, .05), C('#c8c8c8')); person(b, HX - .05, HZ + .4, 2);
    busy.push({ x: HX, z: HZ, r: .3 }, { x: HX - .15, z: HZ + .3, r: .2 });
    // el tajonal en flor y la selva
    for (let i = 0; i < 14; i++) { const x = -.3 + r() * 2.2, z = .1 + r() * 2; if (!inT3(x, z, .08) || hits(busy, x, z, .03) || Math.hypot(x - .5, z - .9) > 1.05) continue; b.shape('oct1', V(x, T + .03, z), V(.06, .04, .06), C('#6a9a4a')); for (let k = 0; k < 4; k++) b.shape('oct1', V(x + (r() - .5) * .08, T + .065, z + (r() - .5) * .08), V(.014, .01, .014), C('#f6d030')); busy.push({ x, z, r: .07 }); }
    orilla3(b, r, busy, (x, z) => Math.hypot(x - .5, z - .9) > .85, { keep: .6, casas: .04 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Pan de cazón (rincón de 3) =====================
  // La fonda manda: en la esquina, la cocina de la fonda con su toldo, el comal, las cazuelas y la cocinera, y la
  // mesa larga con los platos de pan de cazón (tortillas en capas con su salsa roja); mesas con mantel de plástico de
  // colores y la gente comiendo; casas de colores con su cornisa blanca alrededor, un farol y un árbol.
  function cazon3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9830);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9830, 'town');
    const busy = [];
    // las casas de la esquina (atrás), sueltas
    fachada(b, .1, .1, Math.PI / 6, .38, .26, '#f2c230'); fachada(b, .55, -.02, Math.PI / 6, .3, .24, '#7fc4d4');
    fachada(b, -.35, .75, Math.PI / 2 + .2, .34, .22, '#f4b6c8');
    busy.push({ x: .1, z: .1, r: .25 }, { x: .55, z: -.02, r: .2 }, { x: -.35, z: .75, r: .22 });
    // la cocina de la fonda con su toldo
    const KX = .3, KZ = .55, KA = Math.PI / 6;
    b.shape('box', V(KX, T, KZ), V(.5, .07, .14), C('#fbf6ec'), { rot: E(0, KA, 0) });
    for (const [u, v] of [[-.27, -.1], [.27, -.1], [-.27, .22], [.27, .22]]) { const c = Math.cos(KA), s = Math.sin(KA); b.shape('box', V(KX + c * u + s * v, T, KZ - s * u + c * v), V(.008, .26, .008), C('#d8d0c0')); }
    b.shape('box', V(KX + Math.sin(KA) * .06, T + .26, KZ + Math.cos(KA) * .06), V(.62, .012, .4), C('#e8433a'), { rot: E(-.08, KA, 0) });
    b.shape('cyl12', V(KX - .12, T + .07, KZ), V(.07, .008, .07), C('#3a3a3a')); for (let k = 0; k < 3; k++) b.shape('cyl12', V(KX + .04 + k * .07, T + .07, KZ - .02 + k * .02), V(.03, .03, .03), C('#a8583a'));
    humo(b, r, KX - .12, T + .1, KZ, 2); person(b, KX - .05, KZ - .1, 2);
    busy.push({ x: KX, z: KZ, r: .32 });
    // las mesas con el pan de cazón y la gente
    const plato = (x, z) => { b.shape('cyl12', V(x, T + .055, z), V(.024, .004, .024), C('#fbfaf6')); for (let k = 0; k < 3; k++) b.shape('cyl12', V(x, T + .059 + k * .005, z), V(.017, .004, .017), C('#e8c070')); b.shape('cyl12', V(x, T + .074, z), V(.016, .003, .016), C('#c8352e')); };
    const MT = ['#2fa3d9', '#f2c230', '#e84a8a', '#3a9a6a', '#e8433a'];
    for (const [x, z, i] of [[.75, .85, 0], [1.15, 1.0, 1], [.55, 1.25, 2], [.95, 1.45, 3], [.35, 1.65, 4]]) {
      b.shape('box', V(x, T, z), V(.2, .05, .13), C(MT[i])); plato(x - .05, z); plato(x + .05, z);
      for (const sd of [-1, 1]) { b.shape('box', V(x, T, z + sd * .11), V(.16, .03, .04), C(MT[(i + 2) % 5])); person(b, x + (r() - .5) * .08, z + sd * .11, i + sd + 3, .02); }
      busy.push({ x, z, r: .17 });
    }
    farol(b, 1.0, .5); busy.push({ x: 1.0, z: .5, r: .05 });
    gente(b, r, 6, () => { const x = r() * 1.6, z = .3 + r() * 1.6; return hits(busy, x, z, .02) || !inT3(x, z, .15) ? null : [x, z]; });
    fill3(b, r, busy, { step: .3, keep: .35, m: .08, test: (x, z) => z > 1.7 || x > 1.5 || x < -.2, plant: (x, z) => { if (r() < .25) fachada(b, x, z, Math.atan2(.5 - x, .87 - z), .2, .18, CASAS[Math.floor(r() * 9)]); else parkTree(b, x, z, .95, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Plataforma petrolera (rincón de 3) =====================
  // La plataforma manda: en medio del mar abierto de la Sonda, la plataforma de acero amarillo sobre sus cuatro patas
  // gruesas, con sus cubiertas, la torre de perforación de celosía, la grúa, el helipuerto verde con su helicóptero, y
  // el brazo del quemador con su llamarada; el barco de abastecimiento a un lado, las lanchas salvavidas naranjas y
  // la espuma en las patas.
  function plataforma3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9840);
    const W = cunas(T3, () => 'sea'), at = W.at;
    floorBlend(g, T3, conMar(nb, PLAYA, W.piso), 9840, W.piso);
    golfo(b, r, at, puntos3(.26, r), .55, (x, z) => inT3(x, z, .24));
    const PX = .45, PZ = .8, D = YW + .42, AM = '#e8a830';
    // las patas con su espuma
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = PX + u * .32, z = PZ + v * .26; b.shape('cyl12', V(x, YW - .05, z), V(.05, D - YW + .05, .05), C(AM)); for (let k = 1; k < 4; k++) b.shape('cyl12', V(x, YW + k * .1, z), V(.056, .012, .056), C('#c88820')); foam(b, x, YW + .004, z + .05, .08, r()); }
    for (const v of [-1, 1]) bar(b, V(PX - .32, YW + .05, PZ + v * .26), V(PX + .32, D - .1, PZ + v * .26), .012, AM);
    // las cubiertas y los módulos
    b.shape('box', V(PX, D, PZ), V(.86, .05, .72), C('#8a9098')); b.shape('box', V(PX, D + .05, PZ), V(.88, .008, .74), C('#a8aeb4'));
    b.shape('box', V(PX - .2, D + .05, PZ + .12), V(.36, .16, .3), C('#fbf6ec')); for (let k = 0; k < 3; k++) b.shape('box', V(PX - .2, D + .08 + k * .045, PZ + .272), V(.32, .016, .004), C('#3b6e8f'));
    b.shape('box', V(PX - .2, D + .21, PZ + .12), V(.38, .01, .32), C('#c8432e'));
    b.shape('box', V(PX + .2, D + .05, PZ + .2), V(.3, .1, .22), C('#d8dcde')); for (let k = 0; k < 3; k++) b.shape('cyl12', V(PX + .1 + k * .09, D + .15, PZ + .2), V(.03, .06, .03), C('#e8e0d0'));
    // la torre de perforación de celosía
    const TX = PX + .2, TZ = PZ - .15, TH = .7;
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(b, V(TX + u * .09, D + .05, TZ + v * .09), V(TX + u * .025, D + TH, TZ + v * .025), .008, '#c8352e');
    for (let k = 1; k < 7; k++) { const f = k / 7, w = .09 - (.065 * f), y = D + .05 + f * (TH - .05); for (const [a, c0, d0, e] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) bar(b, V(TX + a * w, y, TZ + c0 * w), V(TX + d0 * w, y, TZ + e * w), .004, k % 2 ? '#fbf6ec' : '#c8352e'); }
    b.shape('box', V(TX, D + TH, TZ), V(.07, .03, .07), C('#c8352e'));
    // el helipuerto con su helicóptero
    const HX = PX - .25, HZ = PZ - .22;
    b.shape('cyl12', V(HX, D + .1, HZ), V(.2, .02, .2), C('#3a9a6a')); b.shape('cyl12', V(HX, D + .121, HZ), V(.15, .002, .15), C('#f2efe6')); b.shape('cyl12', V(HX, D + .122, HZ), V(.13, .002, .13), C('#3a9a6a'));
    for (const sd of [-1, 1]) bar(b, V(HX, D + .05, HZ + sd * .15), V(HX, D + .1, HZ + sd * .15), .01, '#6a6a6a');
    b.shape('ico1', V(HX, D + .14, HZ), V(.05, .035, .08), C('#f2c230')); b.shape('box', V(HX, D + .15, HZ - .1), V(.012, .012, .1), C('#f2c230')); b.shape('box', V(HX, D + .18, HZ), V(.26, .003, .012), C('#3a3a3a'), { rot: E(0, .5, 0) });
    // la grúa y el quemador con su llamarada
    bar(b, V(PX + .35, D + .05, PZ + .32), V(PX + .35, D + .2, PZ + .32), .02, AM); bar(b, V(PX + .35, D + .2, PZ + .32), V(PX + .65, D + .35, PZ + .55), .01, AM);
    const QX = PX - .7, QZ = PZ + .55; bar(b, V(PX - .35, D + .05, PZ + .3), V(QX, D + .3, QZ), .012, '#9aa0a8');
    b.shape('cone8', V(QX, D + .3, QZ), V(.05, .14, .05), C('#f28a1a')); b.shape('cone8', V(QX, D + .32, QZ), V(.03, .1, .03), C('#f6d040')); humo(b, r, QX, D + .45, QZ, 3);
    // las lanchas salvavidas, la gente de casco y el barco de abastecimiento
    for (const sd of [-1, 1]) b.shape('box', V(PX + sd * .25, D - .04, PZ + .37), V(.12, .05, .05), C('#f07a1a'));
    for (let k = 0; k < 4; k++) { person(b, PX - .05 + k * .08, PZ - .05, k, D - T + .055); b.shape('cyl12', V(PX - .05 + k * .08, D + .12, PZ - .05), V(.014, .008, .014), C(k % 2 ? '#fbf6ec' : '#f2c230')); }
    const SX = 1.15, SZ = 1.35; b.shape('box', V(SX, YW - .01, SZ), V(.14, .06, .5), C('#2f6fb5'), { rot: E(0, .3, 0) }); b.shape('box', V(SX + .06, YW + .05, SZ + .16), V(.12, .12, .12), C('#fbf6ec'), { rot: E(0, .3, 0) }); b.shape('box', V(SX - .03, YW + .05, SZ - .1), V(.1, .02, .26), C('#e8a830'), { rot: E(0, .3, 0) });
    foam(b, SX - .1, YW + .004, SZ - .3, .12, .3);
    g.add(mesh(b));
    return g;
  }

  // ===================== Delfines de la laguna (rincón de 3) =====================
  // Los delfines mandan: en la Laguna de Términos, tres delfines nadan y brincan en arco alrededor de los cayucos con
  // los paseantes que los miran; el manglar en la orilla del norte con sus garzas, el embarcadero de tablas y la
  // palapita del lanchero; espuma donde salen.
  function delfines3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9850);
    const W = cunas(T3, (x, z) => z < .3 - (x - .5) * .15 ? 'jungle' : 'water'), at = W.at;
    floorBlend(g, T3, out3(nb, ['water', 'water', 'water', 'water', 'jungle', 'jungle']), 9850, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    for (const [x, z] of puntos3(.24, r)) if (agua(x, z) && r() < .5) b.shape('cyl6', V(x, YW + .003, z), V(.16, .003, .13), C(r() < .5 ? '#7cc0b4' : '#62a8a4'));
    // el embarcadero y la palapita
    b.shape('box', V(-.15, YW + .04, .45), V(.12, .015, .4), C('#a88158')); for (let k = 0; k < 3; k++) for (const sd of [-1, 1]) b.shape('cyl6', V(-.15 + sd * .05, YW - .03, .3 + k * .14), V(.008, .08, .008), C('#6e5238'));
    const PX = .1, PZ = .05; for (const [dx, dz] of [[-.1, -.08], [.1, -.08], [-.1, .08], [.1, .08]]) b.shape('cyl6', V(PX + dx, T, PZ + dz), V(.01, .18, .01), C('#7a5a3a')); b.shape('cone6', V(PX, T + .18, PZ), V(.2, .09, .17), C('#c8a458')); person(b, PX, PZ, 2);
    busy.push({ x: -.15, z: .45, r: .2 }, { x: PX, z: PZ, r: .18 });
    // los cayucos con los paseantes mirando al centro
    const DX = .75, DZ = 1.15;
    for (const [a, col] of [[.3, '#2f6fb5'], [2.4, '#e8433a'], [4.2, '#f2c230']]) { const x = DX + Math.cos(a) * .5, z = DZ + Math.sin(a) * .42; if (!agua(x, z) || !inT3(x, z, .1)) continue; lancha(b, x, YW + .012, z, a + Math.PI / 2, col, 3); }
    for (let i = 0; i < 10; i++) { const a = r() * 6.28, x = DX + Math.cos(a) * .25, z = DZ + Math.sin(a) * .2; foam(b, x, YW + .004, z, .06, a); }
    // el manglar en la orilla y las garzas
    for (const [x, z] of puntos3(.16, r)) { if (!agua(x, z) || !junto(at, x, z, 'jungle', .2) || hits(busy, x, z) || r() < .3) continue; mangrove(b, x, YW, z, 1.2, r); if (r() < .3) b.shape('oct1', V(x + .04, YW + .12, z), V(.012, .012, .02), C('#fbfaf6')); busy.push({ x, z, r: .08 }); }
    orilla3(b, r, busy, (x, z) => !agua(x, z), { keep: .55, casas: 0 });
    g.add(mesh(b));
    // los delfines: dan vueltas y brincan en arco
    const ds = [0, 1, 2].map(() => { const db = new Builder(), GR = '#7a8a98'; db.shape('ico1', V(0, 0, 0), V(.024, .022, .075), C(GR)); db.shape('ico0', V(0, -.006, 0), V(.018, .012, .06), C('#c8d0d8')); db.shape('cone4', V(0, .015, -.01), V(.008, .03, .018), C(GR)); db.shape('cone4', V(0, 0, .085), V(.01, .025, .006), C(GR), { rot: E(Math.PI / 2, 0, 0) }); db.shape('box', V(0, -.004, -.08), V(.05, .006, .016), C(GR)); const m = mesh(db); g.add(m); return m; });
    g.userData.update = t => ds.forEach((m, i) => {
      const k = (t * .12 + i / 3) % 1, a = k * 6.283, jump = Math.max(0, Math.sin(k * 6.283 * 3));
      m.position.set(DX + Math.cos(a) * .3, YW - .03 + jump * .14, DZ + Math.sin(a) * .25);
      m.rotation.set(-Math.cos(k * 6.283 * 3) * .7 * (jump > 0 ? 1 : 0), -a, 0);
    });
    return g;
  }

  return {
    camp_murallas7: { name: 'Murallas de Campeche · 7', cells: FLOWER7, make: murallas7 },
    camp_calakmul7: { name: 'Calakmul · 7', cells: FLOWER7, make: calakmul7 },
    camp_edzna7: { name: 'Edzná · 7', cells: FLOWER7, make: edzna7 },
    camp_catedral7: { name: 'Catedral de Campeche · 7', cells: FLOWER7, make: catedral7 },
    camp_calle597: { name: 'Calle 59 · 7', cells: FLOWER7, make: calle597 },
    camp_sanmiguel7: { name: 'Fuerte de San Miguel · 7', cells: FLOWER7, make: sanmiguel7 },
    camp_malecon7: { name: 'Malecón de Campeche · 7', cells: FLOWER7, make: malecon7 },
    camp_becan7: { name: 'Becán · 7', cells: FLOWER7, make: becan7 },
    camp_xpujil7: { name: 'Xpujil · 7', cells: FLOWER7, make: xpujil7 },
    camp_palizada7: { name: 'Palizada · 7', cells: FLOWER7, make: palizada7 },
    camp_puente7: { name: 'Puente de Ciudad del Carmen · 7', cells: FLOWER7, make: puente7 },
    camp_xtacumbil7: { name: "Grutas de X'tacumbilxuna'an · 7", cells: FLOWER7, make: xtacumbil7 },
    camp_champoton7: { name: 'Champotón · 7', cells: FLOWER7, make: champoton7 },
    camp_hormiguero7: { name: 'Hormiguero · 7', cells: FLOWER7, make: hormiguero7 },
    camp_jaina7: { name: 'Isla de Jaina · 7', cells: FLOWER7, make: jaina7 },
    camp_jipi3: { name: 'Sombreros de jipi · 3', cells: T3, make: jipi3 },
    camp_camaroneros3: { name: 'Barcos camaroneros · 3', cells: T3, make: camaroneros3 },
    camp_apiario3: { name: 'Apiario · 3', cells: T3, make: apiario3 },
    camp_cazon3: { name: 'Pan de cazón · 3', cells: T3, make: cazon3 },
    camp_plataforma3: { name: 'Plataforma petrolera · 3', cells: T3, make: plataforma3 },
    camp_delfines3: { name: 'Delfines de la laguna · 3', cells: T3, make: delfines3 },
  };
}
