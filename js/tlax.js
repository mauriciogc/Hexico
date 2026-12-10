// Un solo archivo por estado (30 nov): aquí están todas las joyas y rincones de este estado, hechos a mano.
// Joyas y rincones de Tlaxcala hechos a mano para su huella (30 nov; joyas de 7, rincones de 3). Como los
// «me encanta» de CDMX: el monumento manda, mucho espacio abierto con gente y poco relleno, solo en las orillas.
// Herramientas comunes en mano-kit.js; lo de grandesModels llega en K.
import * as THREE from '../vendor/three.module.min.js';
import { Builder, sheep } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, cow, papelPicado, fence, pumpkin } from './decor-mx.js';
import { bar } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste
const SIDE = (...t) => k => t[k];
const LADRILLO = ['#b8643a', '#a85a34', '#c27048'];
const LONAS = ['#e84a8a', '#2fa3d9', '#f2c230', '#4caf50', '#f07a3a', '#9b59b6'];

export function tlaxPiezas(K) {
  const { T, mesh, floorBlend, person, jacaranda, parkTree, strip } = K;
  const { inF, hits, byMid, outerOf, grove, rowHouses, busyLine, carA, laurel, globero, humo, seg, stall,
    iglesia, portales, bed, dSeg, calle, parcelas, arcos, T3, CX3, CZ3, inT3, out3, fill3, rows3 } = manoKit(K);
  const gente = (b, r, n, zone) => { for (let i = 0; i < n; i++) { const p = zone(); if (p) person(b, p[0], p[1], i); } };
  const maguey = (b, x, z, sc = 1) => { for (let k = 0; k < 6; k++) { const a = k * 1.047 + .3; b.shape('cone4', V(x + Math.cos(a) * .015 * sc, T, z + Math.sin(a) * .015 * sc), V(.02 * sc, .11 * sc, .02 * sc), C(k % 2 ? '#6a9a8a' : '#5a8a7a'), { rot: E(Math.sin(a) * .6, 0, -Math.cos(a) * .6) }); } };

  // ===================== Cacaxtla =====================
  // El Gran Basamento manda: la plataforma de tierra con muros de piedra en terrazas, y encima el enorme techo
  // de lámina blanca en bóveda sobre columnas de acero, alto y abierto por los lados; debajo se ven los patios,
  // las escalinatas y los murales de colores (el hombre-pájaro rojo y azul, el hombre-jaguar) con visitantes en
  // las pasarelas. Alrededor milpas y magueyes en parcelas, el museo y el pueblito al norte.
  function cacaxtla7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9510);
    const outer = outerOf(nb, (q, rr, k) => SIDE('field', 'field', 'grass', 'field', 'town', 'field')(k));
    floorBlend(g, FLOWER7, outer, 9510, byMid((x, z) => Math.hypot(x, z * 1.1) < 1.6 ? 'grass' : z < -1.3 ? 'town' : 'field'));
    const busy = [];
    const TIERRA = ['#b89a72', '#a88a62', '#c4a67e'];
    // el basamento en tres terrazas
    const Y = [T + .12, T + .22, T + .3];
    [[2.0, 1.5], [1.6, 1.15], [1.2, .85]].forEach(([w, d], k) => { b.shape('box', V(0, T - .02, -.15), V(w, Y[k] - T + .02, d), C(TIERRA[k])); b.shape('box', V(0, Y[k] - .005, -.15), V(w - .03, .012, d - .03), C('#d8c8a6')); });
    for (let k = 0; k < 10; k++) b.shape('box', V(0, T - .02 + k * .03, -.15 + .75 + .12 - k * .04), V(.3, .03, .05), C('#cdbb98'));
    // patios hundidos y cuartos en lo alto
    for (const [x, z, w, d] of [[-.3, -.25, .35, .3], [.3, -.25, .35, .3], [0, -.42, .5, .18]]) { b.shape('box', V(x, Y[2] - .02, z), V(w, .03, d), C('#c8b490')); for (const s of [-1, 1]) { b.shape('box', V(x + s * w / 2, Y[2], z), V(.03, .08, d), C(TIERRA[0])); b.shape('box', V(x, Y[2], z + s * d / 2), V(w, .08, .03), C(TIERRA[0])); } }
    // los murales: tableros de colores en los muros de la terraza alta, de frente
    const MURAL = [['#c8202a', '#2f6fb0', '#3a8f6a', '#f2c230'], ['#2f6fb0', '#c8202a', '#f2c230', '#1a1a2a'], ['#3a8f6a', '#e8743a', '#2f6fb0', '#c8202a']];
    for (let m = 0; m < 3; m++) { const x0 = -.45 + m * .45; b.shape('box', V(x0, Y[1] + .005, -.15 + .43), V(.36, .075, .006), C('#e8d8b8')); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) b.shape('box', V(x0 - .14 + i * .056, Y[1] + .015 + j * .03, -.15 + .435), V(.044, .024, .004), C(MURAL[m][(i + j * 2) % 4])); }
    // pasarelas con visitantes
    seg(b, -.7, .2, .7, .2, .07, .012, '#9a8a6a', Y[1]); seg(b, -.7, -.62, .7, -.62, .07, .012, '#9a8a6a', Y[2]);
    for (let i = 0; i < 12; i++) person(b, -.6 + i * .11, .2 + (i % 2) * .02, i, Y[1] - T + .01);
    for (let i = 0; i < 6; i++) person(b, -.5 + i * .2, -.62, i + 2, Y[2] - T + .01);
    // el techo: bóveda de lámina blanca sobre columnas de acero, alta y abierta
    const RH = T + .95, RW = 2.1, RD = 1.6;
    for (const sx of [-1, -.33, .33, 1]) for (const sz of [-1, 1]) b.shape('box', V(sx * RW * .46, T, -.15 + sz * RD * .46), V(.035, RH - T - .02, .035), C('#8a9098'));
    for (let i = 0; i < 6; i++) { const a0 = -.55 + i * .22, a1 = a0 + .22, x0 = Math.sin(a0) * RW * .56, x1 = Math.sin(a1) * RW * .56, y0 = RH + Math.cos(a0) * .2 - .17, y1 = RH + Math.cos(a1) * .2 - .17; b.shape('box', V((x0 + x1) / 2, (y0 + y1) / 2, -.15), V(Math.hypot(x1 - x0, y1 - y0) + .01, .025, RD), C(i % 2 ? '#eef0f2' : '#e2e6ea'), { rot: E(0, 0, Math.atan2(y1 - y0, x1 - x0)) }); }
    for (const sz of [-1, 0, 1]) bar(b, V(-RW * .5, RH - .05, -.15 + sz * RD * .46), V(RW * .5, RH - .05, -.15 + sz * RD * .46), .012, '#9aa0a8');
    busy.push({ x: 0, z: -.15, r: 1.15 }, { x: -.8, z: -.15, r: .5 }, { x: .8, z: -.15, r: .5 }, { x: 0, z: .65, r: .3 });
    // el museo y el camino de acceso
    b.shape('box', V(1.55, T, 1.05), V(.6, .16, .3), C('#d8ccb8')); b.shape('box', V(1.55, T + .16, 1.05), V(.64, .02, .34), C('#a89a86'));
    calle(b, busy, 1.3, 1.25, .1, .95, .1);
    gente(b, r, 6, () => [1.0 + r() * .5, 1.25 + r() * .15]);
    busy.push({ x: 1.55, z: 1.05, r: .35 });
    rowHouses(b, r, busy, -.6, -2.4, .7, -2.4, 0, 1, { gable: .5, h: [.12, .17] });
    parcelas(b, r, busy, (x, z) => Math.hypot(x, z * 1.1) > 1.55 && z > -1.9, { kinds: ['milpa', 'maguey', 'milpa', 'tierra'] });
    grove(b, r, busy, { step: .36, keep: .35, plant: (x, z) => { if (r() < .5) laurel(b, x, z, 1.3, r); else maguey(b, x, z, 1.4); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Xochitécatl =====================
  // En lo alto del cerro, la explanada de pasto con sus pirámides: la de las Flores (grande, escalonada, con la
  // escalinata al frente), el basamento redondo de la Espiral, el de los Volcanes y el edificio de la Serpiente;
  // tinas de piedra, visitantes en las veredas; magueyes y milpas en las laderas, el pueblito al norte.
  function xochitecatl7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9520);
    const outer = outerOf(nb, (q, rr, k) => SIDE('field', 'field', 'grass', 'field', 'town', 'field')(k));
    floorBlend(g, FLOWER7, outer, 9520, byMid((x, z) => Math.hypot(x, z) < 1.5 ? 'grass' : z < -1.4 ? 'town' : 'field'));
    const busy = [];
    const PIE = ['#b8a88c', '#a8987c', '#c8b89c'];
    // el cerro y la explanada
    b.shape('ico2', V(0, T - .14, 0), V(1.7, .32, 1.6), C('#86b45e'));
    const Y = T + .17;
    b.shape('cyl12', V(0, Y - .04, 0), V(1.2, .05, 1.15), C('#9ac46a'));
    // la Pirámide de las Flores
    const px = -.05, pz = -.4, NT = 6, TH = .13;
    for (let k = 0; k < NT; k++) { b.shape('box', V(px, Y + k * TH, pz), V(1.5 - k * .2, TH, 1.15 - k * .15), C(PIE[k % 3])); b.shape('box', V(px, Y + k * TH + TH * .45, pz + (1.15 - k * .15) / 2 + .002), V(1.5 - k * .2 - .04, .015, .004), C('#8a7a60')); }
    b.shape('box', V(px, Y + NT * TH, pz), V(.35, .1, .3), C(PIE[1]));
    for (let k = 0; k < NT; k++) b.shape('box', V(px, Y + k * TH, pz + .575 - k * .075 + .04), V(.28, TH, .09), C('#d0c0a4'));
    for (let i = 0; i < 6; i++) person(b, px - .06 + (i % 2) * .12, pz + .6 - i * .075, i, Y - T + .13 + i * TH);
    busy.push({ x: px, z: pz, r: .85 });
    // la Espiral: basamento redondo en anillos
    const ex = .95, ez = .55;
    for (let k = 0; k < 5; k++) b.shape('cyl12', V(ex, Y + k * .065, ez), V(.42 - k * .07, .065, .42 - k * .07), C(PIE[(k + 1) % 3]));
    busy.push({ x: ex, z: ez, r: .45 });
    // el de los Volcanes y el de la Serpiente
    b.shape('box', V(-.9, Y, .45), V(.5, .12, .4), C(PIE[1])); b.shape('box', V(-.9, Y + .12, .45), V(.34, .08, .26), C(PIE[2]));
    b.shape('box', V(-.05, Y, .75), V(.6, .07, .16), C(PIE[0])); for (let k = 0; k < 4; k++) b.shape('box', V(-.27 + k * .15, Y + .07, .75), V(.08, .03, .1), C(PIE[2]));
    for (const [x, z] of [[.3, .05], [-.4, -.05]]) { b.shape('cyl12', V(x, Y, z), V(.07, .05, .07), C('#9a8a70')); b.shape('cyl12', V(x, Y + .01, z), V(.05, .045, .05), C('#5fa8b8')); }
    busy.push({ x: -.9, z: .45, r: .32 }, { x: -.1, z: .55, r: .3 });
    gente(b, r, 12, () => { const x = (r() - .5) * 1.8, z = (r() - .5) * 1.6; return Math.hypot(x, z) < 1.05 && !hits(busy, x, z) ? [x, z] : null; });
    // veredas que suben, magueyes y milpas en las laderas, el pueblito al norte
    for (const [x0, z0, x1, z1] of [[.4, 2.2, .3, 1.1], [-2.0, .6, -1.1, .4]]) { strip(b, x0, z0, x1, z1, .1, '#d8c8a0', T + .004); busyLine(busy, x0, z0, x1, z1, .09); }
    rowHouses(b, r, busy, -.7, -2.4, .7, -2.4, 0, 1, { gable: .5, h: [.12, .17] });
    busy.push({ x: 0, z: 0, r: 1.25 });
    parcelas(b, r, busy, (x, z) => z > -1.9 || Math.abs(x) > 1, { ang: .6, kinds: ['maguey', 'maguey', 'milpa', 'trigo'] });
    grove(b, r, busy, { step: .32, keep: .4, plant: (x, z) => { maguey(b, x, z, 1.4); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Basílica de Ocotlán =====================
  // La basílica manda: la fachada blanca labrada como encaje (relieves, nichos y la venera), entre dos torres
  // gruesas con la base de ladrillo rojo en escamas y los cuerpos blancos de campanas; la cúpula de azulejo; el
  // atrio ancho en alto con su barda y escalinata, lleno de peregrinos; jacarandas y unas casas en las orillas.
  function ocotlan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9530);
    const outer = outerOf(nb, (q, rr, k) => SIDE('town', 'town', 'grass', 'town', 'town', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9530, byMid((x, z) => Math.hypot(x, z) < 1.4 ? 'town' : 'grass'));
    const busy = [];
    const BL = '#fbf8f2', W = .6, L = 1.15, cz = -.55, TW = .24, TH = 1.25;
    // el atrio en alto
    b.shape('box', V(0, T - .02, -.15), V(1.9, .1, 2.0), C('#d8d0c0'));
    for (const [x0, z0, x1, z1] of [[-.95, .85, -.15, .85], [.15, .85, .95, .85], [-.95, .85, -.95, -1.15], [.95, .85, .95, -1.15]]) { seg(b, x0, z0, x1, z1, .04, .1, '#efe8dc', T + .08); const L2 = Math.hypot(x1 - x0, z1 - z0); for (let t = 0; t <= L2; t += .2) b.shape('box', V(x0 + (x1 - x0) * t / L2, T + .17, z0 + (z1 - z0) * t / L2), V(.05, .05, .05), C('#efe8dc')); }
    for (let k = 0; k < 5; k++) b.shape('box', V(0, T - .02 + k * .02, .85 + .2 - k * .04), V(.3, .03, .05), C('#cfc6b4'));
    const Y = T + .08;
    iglesia(b, 0, cz, { y: Y, w: W, l: L, h: .4, th: TH, col: '#efe8dc', trim: BL, front: BL, towers: 2, tw: TW, dome: '#2f6fb0', tiles: ['#2f6fb0', '#f2c230', BL], roof: '#e2dace' });
    // las bases de las torres de ladrillo rojo en escamas
    for (const sd of [-1, 1]) {
      const tx = sd * (W / 2 + .03 * TW / .13), tz = cz + L / 2 - .07 * TW / .13;
      b.shape('box', V(tx, Y, tz), V(TW + .008, TH * .58, TW + .008), C(LADRILLO[0]));
      for (const [ox, oz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) { const o = (i - 1.5) * TW / 4 + (j % 2) * TW / 8; if (Math.abs(o) > TW / 2 - .01) continue; b.shape('ico0', V(tx + ox * (TW / 2 + .005) + (oz ? o : 0), Y + .04 + j * TH * .058, tz + oz * (TW / 2 + .005) + (ox ? o : 0)), V(oz ? .022 : .006, .016, ox ? .022 : .006), C(LADRILLO[(i + j) % 3 === 0 ? 2 : 1])); }
    }
    // el encaje blanco de la fachada: relieves, nichos y la venera
    const fz = cz + L / 2 + .03;
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const x = -W / 2 + .05 + i * (W - .1) / 6; if (Math.abs(x) < .08 && j < 3) continue; b.shape(j % 2 ? 'oct1' : 'box', V(x, Y + .06 + j * .075, fz + .01), V(.03, .028, .012), C(j % 3 ? '#ffffff' : '#ece4d4')); }
    for (const s of [-1, 1]) for (let j = 0; j < 2; j++) b.shape('box', V(s * .17, Y + .15 + j * .2, fz + .012), V(.05, .09, .01), C('#d8ccb8'));
    b.shape('ico1', V(0, Y + .48, fz + .01), V(.09, .07, .02), C('#ffffff'));
    busy.push({ x: 0, z: cz, r: .75 }, { x: 0, z: cz - .5, r: .4 });
    // peregrinos en el atrio, jacarandas a los lados
    gente(b, r, 28, () => { const x = (r() - .5) * 1.6, z = .1 + r() * .7; return [x, z]; });
    for (const [x, z] of [[-.75, .55], [.75, .55], [-.75, -.2], [.75, -.2]]) jacaranda(b, x, z, 1.35, r);
    busy.push({ x: 0, z: -.15, r: 1.0 }, { x: -.6, z: -.15, r: .5 }, { x: .6, z: -.15, r: .5 }, { x: 0, z: .6, r: .5 });
    // casas solo en las orillas y árboles
    rowHouses(b, r, busy, -2.4, 1.2, -1.2, 1.9, .5, -.86, { gable: .6, h: [.12, .18] });
    rowHouses(b, r, busy, 1.2, 1.9, 2.4, 1.2, -.5, -.86, { gable: .6, h: [.12, .18] });
    rowHouses(b, r, busy, -.6, -2.45, .6, -2.45, 0, 1, { gable: .6, h: [.12, .18] });
    grove(b, r, busy, { step: .4, keep: .22, plant: (x, z) => { if (r() < .5) jacaranda(b, x, z, 1.3, r); else laurel(b, x, z, 1.3, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Ex convento de San Francisco =====================
  // El conjunto en alto: el templo de muros lisos con su claustro, la torre separada que se alza sola en la
  // esquina del atrio, las capillas posas, y la gran calzada en rampa que sube desde el sur entre dos filas de
  // árboles; abajo, la capilla abierta con sus arcos. Gente subiendo; casas solo en las orillas.
  function sanfrancisco7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9540);
    const outer = outerOf(nb, (q, rr, k) => SIDE('town', 'town', 'grass', 'town', 'town', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9540, byMid((x, z) => Math.abs(x) < .5 && z > -.3 ? 'town' : 'grass'));
    const busy = [];
    const MURO = '#e8dcc4', Y = T + .22;
    // la plataforma del atrio en alto, con su barda
    b.shape('box', V(0, T - .02, -1.0), V(1.9, Y - T + .02, 1.3), C('#b8a888'));
    b.shape('box', V(0, Y - .004, -1.0), V(1.86, .012, 1.26), C('#d8ccb2'));
    for (const [x0, z0, x1, z1] of [[-.95, -.35, -.2, -.35], [.2, -.35, .95, -.35], [-.95, -.35, -.95, -1.65], [.95, -.35, .95, -1.65]]) seg(b, x0, z0, x1, z1, .035, .07, MURO, Y);
    // el templo y el claustro
    iglesia(b, -.15, -1.15, { y: Y, w: .36, l: .85, h: .3, th: 0, towers: 0, dome: false, col: MURO, trim: '#d8c8a8', roof: '#c8553d' });
    b.shape('box', V(.45, Y, -1.25), V(.55, .2, .55), C(MURO)); b.shape('box', V(.45, Y + .2, -1.25), V(.58, .015, .58), C('#c8553d')); b.shape('box', V(.45, Y + .203, -1.25), V(.3, .012, .3), C('#8fbf62'));
    // la torre separada, sola en la esquina del atrio
    const tx = .7, tz = -.6;
    b.shape('box', V(tx, Y, tz), V(.16, .5, .16), C(MURO)); b.shape('box', V(tx, Y + .5, tz), V(.13, .14, .13), C('#d8c8a8'));
    for (const [ox, oz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(tx + ox * .066, Y + .52, tz + oz * .066), V(oz ? .06 : .004, .09, ox ? .06 : .004), C('#3a2a1e'));
    b.shape('cone4', V(tx, Y + .64, tz), V(.1, .1, .1), C('#c8553d'), { rot: E(0, .785, 0) });
    // capillas posas en las esquinas
    for (const [x, z] of [[-.82, -.5], [-.82, -1.5]]) { b.shape('box', V(x, Y, z), V(.14, .14, .14), C(MURO)); b.shape('cone4', V(x, Y + .14, z), V(.11, .08, .11), C('#c8553d'), { rot: E(0, .785, 0) }); }
    for (let i = 0; i < 6; i++) person(b, -.4 + i * .15, -.55, i, Y - T);
    busy.push({ x: 0, z: -1.0, r: .95 }, { x: -.6, z: -1.0, r: .5 }, { x: .6, z: -1.0, r: .5 });
    // la calzada en rampa entre dos filas de árboles
    const n = 12;
    for (let k = 0; k < n; k++) { const z = -.35 + (k + .5) * 1.75 / n, h = (Y - T) * (1 - (k + .5) / n); b.shape('box', V(0, T - .02, z), V(.36, h + .02, 1.75 / n + .005), C(k % 2 ? '#cfc4ae' : '#c8bca6')); }
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const z = -.05 + k * .34; laurel(b, s * .34, z, 1.15, r); }
    for (let i = 0; i < 10; i++) person(b, (r() - .5) * .2, -.2 + r() * 1.5, i, (Y - T) * Math.max(0, 1 - (r() * .9)) * 0);
    busy.push({ x: 0, z: .5, r: .45 }, { x: 0, z: 1.1, r: .4 });
    // la capilla abierta con sus arcos, abajo al suroeste
    const ax = -1.35, az = .75;
    b.shape('box', V(ax, T, az - .12), V(.62, .26, .14), C(MURO));
    arcos(b, ax - .3, az + .02, ax + .3, az + .02, 3, .22, MURO);
    b.shape('box', V(ax, T + .26, az - .05), V(.66, .02, .3), C('#c8553d'));
    b.shape('box', V(ax, T, az + .35), V(.7, .012, .45), C('#d8ccb2'));
    gente(b, r, 8, () => [ax - .25 + r() * .5, az + .2 + r() * .3]);
    busy.push({ x: ax, z: az, r: .45 }, { x: ax, z: az + .4, r: .35 });
    // casas solo en las orillas de pueblo y unos árboles
    rowHouses(b, r, busy, 1.0, 2.0, 2.3, 1.1, -.57, -.82, { gable: .6, h: [.12, .18] });
    rowHouses(b, r, busy, -.6, 2.45, .6, 2.45, 0, -1, { gable: .6, h: [.12, .18] });
    rowHouses(b, r, busy, -2.4, -.6, -1.3, -1.7, .7, .7, { gable: .6, h: [.12, .18] });
    grove(b, r, busy, { step: .4, keep: .22, plant: (x, z) => { if (r() < .5) jacaranda(b, x, z, 1.3, r); else laurel(b, x, z, 1.3, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Plaza de la Constitución =====================
  // La plaza manda: grande y abierta, con la fuente de Santa Cruz al centro (octagonal, de cantera, con su
  // columna), fresnos en las cuatro esquinas, bancas, globeros y mucha gente; el Palacio de Gobierno de ladrillo
  // rojo con sus ventanas de arcos blancos al norte; portales a los lados; casas solo en las orillas.
  function plaza7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9550);
    const outer = outerOf(nb, (q, rr, k) => SIDE('town', 'town', 'grass', 'town', 'town', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9550, 'town');
    const busy = [];
    // la plancha de la plaza
    b.shape('box', V(0, T, .15), V(2.2, .012, 1.7), C('#d8cfbf'));
    for (const [x0, z0, x1, z1] of [[-1.1, .15, 1.1, .15], [0, -.7, 0, 1.0]]) strip(b, x0, z0, x1, z1, .14, '#c8bca6', T + .014);
    // la fuente de Santa Cruz
    b.shape('cyl12', V(0, T, .15), V(.32, .08, .32), C('#c8b89a')); b.shape('cyl12', V(0, T + .01, .15), V(.28, .08, .28), C('#5fb8c8'));
    b.shape('cyl12', V(0, T, .15), V(.1, .14, .1), C('#c8b89a')); b.shape('cyl12', V(0, T + .14, .15), V(.16, .025, .16), C('#c8b89a'));
    b.shape('cyl12', V(0, T + .16, .15), V(.035, .2, .035), C('#c8b89a')); b.shape('ico1', V(0, T + .38, .15), V(.04, .05, .04), C('#b8a88a'));
    for (let k = 0; k < 6; k++) { const a = k * 1.047; b.shape('oct1', V(Math.cos(a) * .14, T + .12, .15 + Math.sin(a) * .14), V(.015, .02, .015), C('#e8f6f8')); }
    busy.push({ x: 0, z: .15, r: .4 });
    // fresnos en las cuatro esquinas y bancas
    for (const [x, z] of [[-.7, -.4], [.7, -.4], [-.7, .7], [.7, .7]]) { bed(b, x, z, .4, .35); parkTree(b, x - .08, z, 1.6, r); parkTree(b, x + .1, z + .06, 1.4, r); for (const s of [-1, 1]) b.shape('box', V(x + s * .26, T, z), V(.025, .03, .12), C('#7a5a3a')); busy.push({ x, z, r: .3 }); }
    gente(b, r, 40, () => { const x = (r() - .5) * 2, z = -.6 + r() * 1.5; return hits(busy, x, z) ? null : [x, z]; });
    globero(b, r, .45, .45); globero(b, r, -.4, -.1);
    busy.push({ x: 0, z: .15, r: 1.05 }, { x: -.7, z: .15, r: .6 }, { x: .7, z: .15, r: .6 });
    // el Palacio de Gobierno: ladrillo rojo con ventanas de arcos blancos y su portal
    const pz = -1.25;
    b.shape('box', V(0, T, pz), V(1.9, .34, .32), C(LADRILLO[0]));
    b.shape('box', V(0, T + .34, pz), V(1.94, .025, .36), C('#f4efe2'));
    arcos(b, -.9, pz + .17, .9, pz + .17, 9, .15, '#f4efe2');
    for (let i = 0; i < 9; i++) { const x = -.8 + i * .2; b.shape('box', V(x, T + .2, pz + .161), V(.08, .1, .004), C('#f4efe2')); b.shape('cyl12', V(x, T + .25, pz + .161), V(.04, .004, .04), C('#f4efe2'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(x, T + .2, pz + .164), V(.055, .085, .004), C('#3a4a5a')); }
    b.shape('box', V(0, T + .34, pz), V(.3, .1, .2), C(LADRILLO[0])); b.shape('box', V(0, T + .4, pz + .101), V(.07, .07, .004), C('#fbf6ec'));
    b.shape('cyl6', V(0, T + .44, pz), V(.005, .22, .005), C('#d0d0d0')); for (const [k, col] of [[0, '#2a8a4a'], [1, '#fbf6ec'], [2, '#c8352e']]) b.shape('box', V(.025 + k * .05, T + .6, pz), V(.05, .06, .004), C(col), { sway: .4 });
    busy.push({ x: 0, z: pz, r: .4 }, { x: -.7, z: pz, r: .4 }, { x: .7, z: pz, r: .4 });
    // portales a los lados
    portales(b, r, busy, -1.25, -.6, -1.25, 1.0, 1, 0, ['#f2dcb0', '#e8b4a0', '#fbf6ec', LADRILLO[2]]);
    portales(b, r, busy, 1.25, 1.0, 1.25, -.6, -1, 0, ['#f6d36b', '#fbf6ec', '#e8c9a0', LADRILLO[1]]);
    // casas solo en las orillas de pueblo
    rowHouses(b, r, busy, -.6, 2.4, .6, 2.4, 0, -1, { gable: .4, h: [.12, .18] });
    rowHouses(b, r, busy, -2.4, -.5, -1.6, -1.5, .78, .62, { gable: .4, h: [.12, .18] });
    rowHouses(b, r, busy, 1.6, -1.5, 2.4, -.5, -.78, .62, { gable: .4, h: [.12, .18] });
    grove(b, r, busy, { step: .36, keep: .35, plant: (x, z) => { if (r() < .5) jacaranda(b, x, z, 1.3, r); else parkTree(b, x, z, 1.3, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Parroquia de San José =====================
  // La parroquia manda: fachada amarilla con tableros de ladrillo rojo, dos torres de campanario, cúpula; enfrente
  // la plaza con jacarandas en jardineras, la fuente, bancas, globeros y mucha gente; casas solo en las orillas.
  function sanjose7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9560);
    const outer = outerOf(nb, (q, rr, k) => SIDE('town', 'town', 'grass', 'town', 'town', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9560, 'town');
    const busy = [];
    const AM = '#f2c84a', W = .58, L = 1.1, cz = -.75;
    iglesia(b, 0, cz, { w: W, l: L, h: .42, th: 1.2, tw: .21, col: '#f6dc8a', trim: '#fbf6ec', front: AM, towers: 2, dome: '#f2c84a', tiles: ['#c8432e', '#f2c84a', '#fbf6ec'], roof: '#e8d8a8' });
    const fz = cz + L / 2 + .026;
    for (const s of [-1, 1]) for (let j = 0; j < 3; j++) b.shape('box', V(s * W * .33, T + .06 + j * .16, fz), V(W * .16, .12, .006), C(LADRILLO[j % 3]));
    for (const s of [-1, 1]) { const tx = s * (W / 2 + .03 * .21 / .13), tz = cz + L / 2 - .07 * .21 / .13; for (let j = 0; j < 5; j++) b.shape('box', V(tx, T + .05 + j * .14, tz + .21 / 2 + .003), V(.15, .08, .004), C(LADRILLO[(j + 1) % 3])); }
    busy.push({ x: 0, z: cz, r: .75 }, { x: 0, z: cz - .5, r: .4 });
    // la plaza enfrente
    b.shape('box', V(0, T, .6), V(2.1, .012, 1.3), C('#d8cfbf'));
    for (const [x, z] of [[-.7, .25], [.7, .25], [-.7, 1.0], [.7, 1.0]]) { bed(b, x, z, .42, .32); jacaranda(b, x - .08, z, 1.6, r); jacaranda(b, x + .1, z + .05, 1.4, r); for (const s2 of [-1, 1]) b.shape('box', V(x + s2 * .27, T, z), V(.025, .03, .12), C('#7a5a3a')); busy.push({ x, z, r: .3 }); }
    b.shape('cyl12', V(0, T, .62), V(.18, .05, .18), C('#cfc6b4')); b.shape('cyl12', V(0, T + .005, .62), V(.15, .05, .15), C('#5fb8c8')); b.shape('cyl12', V(0, T, .62), V(.03, .16, .03), C('#cfc6b4')); b.shape('cyl12', V(0, T + .16, .62), V(.07, .02, .07), C('#cfc6b4'));
    busy.push({ x: 0, z: .62, r: .22 });
    gente(b, r, 36, () => { const x = (r() - .5) * 1.9, z = .0 + r() * 1.25; return hits(busy, x, z) ? null : [x, z]; });
    globero(b, r, .35, .35); globero(b, r, -.3, 1.0);
    busy.push({ x: 0, z: .6, r: 1.05 }, { x: -.7, z: .6, r: .55 }, { x: .7, z: .6, r: .55 });
    rowHouses(b, r, busy, -2.4, -.55, -1.5, -1.6, .76, .65, { gable: .4, h: [.12, .18] });
    rowHouses(b, r, busy, 1.5, -1.6, 2.4, -.55, -.76, .65, { gable: .4, h: [.12, .18] });
    rowHouses(b, r, busy, -.6, 2.4, .6, 2.4, 0, -1, { gable: .4, h: [.12, .18] });
    grove(b, r, busy, { step: .4, keep: .22, plant: (x, z) => { jacaranda(b, x, z, 1.3, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Plaza de Toros de Tlaxcala =====================
  // El ruedo manda: la arena de tierra clara, la barrera roja, los tendidos en gradas llenos de gente de colores,
  // el muro de afuera con sus arcos, la puerta grande con su remate; en el ruedo el torero con su capote y el toro.
  // Afuera poco: la explanada, unos puestos y casas en las orillas.
  function toros7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9570);
    const outer = outerOf(nb, (q, rr, k) => SIDE('town', 'town', 'grass', 'town', 'town', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9570, 'town');
    const busy = [];
    const cx = 0, cz = -.1, R0 = .8, N = 32;
    b.shape('ico2', V(cx, T - .02, cz), V(R0, .035, R0), C('#e0c890'));
    const ring = (rad, w, h, col, y = T) => { for (let i = 0; i < N; i++) { const a = (i + .5) / N * 6.283; b.shape('box', V(cx + Math.cos(a) * rad, y, cz + Math.sin(a) * rad), V(w, h, 2 * rad * Math.sin(Math.PI / N) + .006), C(typeof col === 'function' ? col(i) : col), { rot: E(0, -a, 0) }); } };
    ring(R0, .03, .08, i => i % 8 === 0 ? '#e8e0d0' : '#b8282a');
    const TIERS = 5;
    for (let k = 0; k < TIERS; k++) {
      const rad = R0 + .09 + k * .1, y = T + .04 + k * .07;
      ring(rad, .11, y - T + .02, '#d8ccb4', T);
      for (let i = 0; i < N; i++) { const a = (i + .5) / N * 6.283; if (i % 16 === 3 && k < 3) continue; for (let m = 0; m < 2; m++) { const aa = a + (m - .5) * .08; b.shape('box', V(cx + Math.cos(aa) * rad, y + .02, cz + Math.sin(aa) * rad), V(.03, .04, .04), C(LONAS[(i * 3 + k + m) % 6]), { rot: E(0, -aa, 0) }); } }
    }
    const RO = R0 + .09 + TIERS * .1;
    ring(RO, .06, .48, '#e8dcc0');
    for (let i = 0; i < N; i++) { const a = (i + .5) / N * 6.283; b.shape('box', V(cx + Math.cos(a) * (RO + .031), T, cz + Math.sin(a) * (RO + .031)), V(.004, .16, .06), C('#5a3a28'), { rot: E(0, -a, 0) }); b.shape('box', V(cx + Math.cos(a) * (RO + .031), T + .26, cz + Math.sin(a) * (RO + .031)), V(.004, .1, .05), C('#3a4a5a'), { rot: E(0, -a, 0) }); }
    ring(RO, .08, .03, '#c8553d', T + .48);
    // la puerta grande con su remate, al sur
    const gz = cz + RO + .04;
    b.shape('box', V(cx, T, gz), V(.4, .62, .08), C('#e8dcc0')); b.shape('box', V(cx, T, gz + .042), V(.16, .26, .004), C('#5a3a28')); b.shape('cone4', V(cx, T + .62, gz), V(.2, .14, .05), C('#e8dcc0'));
    for (const s of [-1, 1]) b.shape('box', V(cx + s * .16, T + .62, gz), V(.04, .12, .04), C('#e8dcc0'));
    // el torero y el toro en el ruedo
    person(b, cx + .15, cz + .1, 3); b.shape('box', V(cx + .1, T + .05, cz + .1), V(.1, .07, .004), C('#d8205a'), { rot: E(0, .4, 0) });
    const tb = cx - .15, tzz = cz - .05; b.shape('box', V(tb, T + .035, tzz), V(.1, .05, .05), C('#1a1a1a'), { rot: E(0, .5, 0) }); for (const [dx, dz] of [[-.03, -.015], [-.03, .015], [.03, -.015], [.03, .015]]) b.shape('box', V(tb + dx, T, tzz + dz), V(.01, .035, .01), C('#1a1a1a')); b.shape('box', V(tb + .06, T + .05, tzz + .03), V(.035, .035, .03), C('#1a1a1a')); for (const s of [-1, 1]) b.shape('cone4', V(tb + .07 + s * .02, T + .07, tzz + .04), V(.006, .03, .006), C('#f4efe2'), { rot: E(0, 0, s * .8) });
    busy.push({ x: cx, z: cz, r: RO + .1 });
    // afuera: la explanada con puestos y gente, casas en las orillas
    b.shape('box', V(cx, T, gz + .4), V(1.4, .012, .5), C('#d8cfbf'));
    for (let i = 0; i < 4; i++) { const x = -.6 + i * .4; stall(b, x, gz + .5, 0, LONAS[i]); }
    gente(b, r, 14, () => [(r() - .5) * 1.3, gz + .2 + r() * .45]);
    busy.push({ x: cx, z: gz + .4, r: .7 });
    rowHouses(b, r, busy, -2.4, .6, -1.6, 1.6, .78, -.62, { gable: .4, h: [.12, .18] });
    rowHouses(b, r, busy, 1.6, 1.6, 2.4, .6, -.78, -.62, { gable: .4, h: [.12, .18] });
    rowHouses(b, r, busy, -.6, -2.45, .6, -2.45, 0, 1, { gable: .4, h: [.12, .18] });
    grove(b, r, busy, { step: .4, keep: .25, plant: (x, z) => { if (r() < .5) jacaranda(b, x, z, 1.3, r); else laurel(b, x, z, 1.3, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== La Malinche =====================
  // La montaña manda: el volcán alto cubierto de bosque de pinos y oyameles hasta donde se acaban los árboles,
  // pastizal arriba y la cumbre de roca con manchas de nieve; la vereda en zigzag con excursionistas; al pie, en el
  // pasto, el albergue con sus cabañas de techo rojo, la fogata y los campistas.
  function malinche7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9580);
    const outer = outerOf(nb, (q, rr, k) => SIDE('grass', 'forest', 'grass', 'forest', 'grass', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9580, 'grass');
    const busy = [];
    const mx = .1, mz = -.45, MR = 1.85, MH = 1.75;
    const DH = MH * .5, hy = (x, z) => { const d = Math.hypot(x - mx, (z - mz) * 1.1) / MR; return d >= 1 ? T : T - .04 + DH * Math.sqrt(1 - d * d); };
    // la falda: domo de bosque; encima el cono de la cumbre en franjas (pastizal, roca y nieve)
    b.shape('ico2', V(mx, T - .04, mz), V(MR, DH, MR / 1.1), C('#4f7a3a'));
    const CR = MR * .5, CY = T - .04 + DH * Math.sqrt(1 - .25) - .05, CH = MH - (CY - T);
    b.shape('cone8', V(mx, CY, mz), V(CR, CH, CR / 1.1), C('#a8a070'), { rot: E(0, .2, 0) });
    [[.6, '#6e6258'], [.28, '#f6f4ee']].forEach(([f, col]) => b.shape('cone8', V(mx, CY + CH * (1 - f) - .012, mz), V(CR * f * 1.12 + .02, CH * f + .03, (CR * f * 1.12 + .02) / 1.1), C(col), { rot: E(0, .2, 0) }));
    b.shape('ico1', V(mx, CY + CH - .1, mz), V(.15, .13, .14), C('#fbfaf6'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, d = CR * (.75 + r() * .2), x = mx + Math.cos(a) * d, z = mz + Math.sin(a) * d / 1.1; b.shape('ico1', V(x, CY + CH * (1 - d / CR) - .02, z), V(.07, .05, .06), C(['#8a7a6a', '#9a8a78'][i % 2]), { rot: E(0, r() * 3, 0) }); }
    busy.push({ x: mx, z: mz, r: MR * .82 });
    // el bosque en las faldas, siguiendo la altura
    for (let i = 0; i < 150; i++) {
      const a = r() * 6.283, d = (.45 + r() * .52) * MR, x = mx + Math.cos(a) * d, z = mz + Math.sin(a) * d / 1.1;
      if (!inF(x, z, .08)) continue;
      const y = hy(x, z) - .03; if (Math.hypot(x - mx, (z - mz) * 1.1) < MR * .52) continue;
      if (z > .5 && x < -.3) continue;
      fir(b, x, y, z, .85 + r() * .3, r);
    }
    // la vereda en zigzag con excursionistas
    const zig = [[-.55, .75], [.15, .45], [-.15, .1], [.35, -.1], [.15, -.3]];
    for (let i = 0; i < zig.length - 1; i++) { const [x0, z0] = zig[i], [x1, z1] = zig[i + 1], L2 = Math.hypot(x1 - x0, z1 - z0); for (let t = 0; t < L2; t += .06) { const x = x0 + (x1 - x0) * t / L2, z = z0 + (z1 - z0) * t / L2; b.shape('box', V(x, hy(x, z) - .005, z), V(.06, .02, .06), C('#d8c8a0'), { rot: E(0, -Math.atan2(z1 - z0, x1 - x0), 0) }); } person(b, x0, z0, i, hy(x0, z0) - T); }
    // el albergue al pie: cabañas de techo rojo, fogata y campistas
    for (const [x, z, a] of [[-1.5, .9, .3], [-1.15, 1.25, .1], [-1.75, 1.35, -.2], [-.75, 1.5, .4]]) { b.shape('box', V(x, T, z), V(.22, .13, .16), C('#9a6a40'), { rot: E(0, a, 0) }); b.gable(x, T + .13, z, .26, .2, .08, C('#c8553d'), a); busy.push({ x, z, r: .16 }); }
    b.shape('cyl12', V(-1.25, T, .85), V(.05, .02, .05), C('#5a4a3a')); humo(b, r, -1.25, T + .03, .85, 3);
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; person(b, -1.25 + Math.cos(a) * .12, .85 + Math.sin(a) * .1, i); }
    for (const [x, z, c] of [[-.4, 1.9, '#f07a3a'], [-.2, 2.1, '#2fa3d9']]) b.shape('prism3', V(x, T, z), V(.08, .1, .1), C(c), { rot: E(0, .4, Math.PI / 2) });
    carA(b, -1.9, .55, .5, '#3a6ea5');
    grove(b, r, busy, { step: .34, keep: .35, plant: (x, z) => { if (hy(x, z) > T + .01) return; fir(b, x, T, z, 1.0, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Santuario de luciérnagas =====================
  // El bosque de oyamel manda: árboles altos y oscuros muy juntos, con cientos de lucecitas verdes y amarillas
  // que se prenden y se apagan entre los troncos; el claro con la vereda de tablas, el grupo de visitantes con su
  // guía y las cabañas con su farol.
  function luciernagas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9590);
    const outer = outerOf(nb, (q, rr, k) => SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9590, 'forest');
    const busy = [];
    // el claro con su vereda de tablas, visitantes y guía
    const PATH = [[-1.9, 1.2], [-.8, .6], [0, .35], [.8, .55], [1.9, .1]];
    for (let i = 0; i < PATH.length - 1; i++) { const [x0, z0] = PATH[i], [x1, z1] = PATH[i + 1], L2 = Math.hypot(x1 - x0, z1 - z0); for (let t = 0; t < L2; t += .07) b.shape('box', V(x0 + (x1 - x0) * t / L2, T + .01, z0 + (z1 - z0) * t / L2), V(.05, .015, .16), C('#9a6a40'), { rot: E(0, -Math.atan2(z1 - z0, x1 - x0), 0) }); busyLine(busy, x0, z0, x1, z1, .15); }
    b.shape('cyl12', V(0, T, .1), V(.45, .012, .35), C('#7a9a4a')); busy.push({ x: 0, z: .1, r: .45 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; person(b, Math.cos(a) * .25, .1 + Math.sin(a) * .18, i); }
    person(b, 0, .1, 5); b.shape('oct1', V(.03, T + .08, .1), V(.012, .012, .012), C('#e84a3a'));
    // las cabañas con su farol
    for (const [x, z, a] of [[1.5, 1.1, -.3], [1.05, 1.45, .2]]) { b.shape('box', V(x, T, z), V(.24, .14, .18), C('#7a5030'), { rot: E(0, a, 0) }); b.gable(x, T + .14, z, .28, .22, .1, C('#5a3a28'), a); const o = b.glow; b.glow = 1; b.shape('box', V(x, T + .06, z + .095), V(.05, .04, .004), C('#f2d870'), { rot: E(0, a, 0) }); b.glow = o; busy.push({ x, z, r: .18 }); }
    // el bosque de oyamel, alto y apretado
    grove(b, r, busy, { step: .21, keep: .82, plant: (x, z) => { fir(b, x, T, z, 1.3 + r() * .45, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    // las luciérnagas: tres enjambres que se prenden por turnos
    const sw = [];
    for (let k = 0; k < 3; k++) {
      const lb = new Builder(); lb.glow = 1;
      for (let i = 0; i < 70; i++) { const x = (r() - .5) * 4.6, z = (r() - .5) * 4.8; if (!inF(x, z, .05)) continue; lb.shape('oct1', V(x, T + .06 + r() * .3, z), V(.02, .02, .02), C(['#f0ff50', '#d8ff30', '#fff060'][i % 3])); }
      const m = mesh(lb); g.add(m); sw.push(m);
    }
    g.userData.update = t => sw.forEach((m, k) => { m.visible = Math.sin(t * 2.2 + k * 2.1) > -.3; });
    return g;
  }

  // ===================== Hacienda Soltepec =====================
  // El casco manda: el gran cuadro amurallado con garitones en las esquinas y el portón, adentro la casa grande
  // de portales, la capilla con su espadaña y el patio con su fuente; afuera la troje larga con contrafuertes, la
  // era, los caballos y los campos de trigo y maguey en parcelas; unas casas en la orilla del norte.
  function soltepec7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9600);
    const outer = outerOf(nb, (q, rr, k) => SIDE('field', 'field', 'grass', 'field', 'town', 'field')(k));
    floorBlend(g, FLOWER7, outer, 9600, byMid((x, z) => Math.abs(x) < 1.1 && Math.abs(z + .1) < 1.0 ? 'grass' : z < -1.4 ? 'town' : 'field'));
    const busy = [];
    const MU = '#e8d8bc', MU2 = '#d8c8a8', S = .95, cz = -.1;
    // la muralla con almenas, garitones en las esquinas y el portón al sur
    for (const [x0, z0, x1, z1] of [[-S, cz - S * .85, S, cz - S * .85], [-S, cz + S * .85, -.15, cz + S * .85], [.15, cz + S * .85, S, cz + S * .85], [-S, cz - S * .85, -S, cz + S * .85], [S, cz - S * .85, S, cz + S * .85]]) { seg(b, x0, z0, x1, z1, .06, .2, MU); const L2 = Math.hypot(x1 - x0, z1 - z0); for (let t = 0; t <= L2; t += .09) b.shape('box', V(x0 + (x1 - x0) * t / L2, T + .2, z0 + (z1 - z0) * t / L2), V(.045, .04, .045), C(MU2)); }
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = sx * S, z = cz + sz * S * .85; b.shape('cyl12', V(x, T, z), V(.09, .3, .09), C(MU2)); b.shape('cone8', V(x, T + .3, z), V(.11, .1, .11), C('#c8553d')); }
    b.shape('box', V(0, T, cz + S * .85), V(.32, .3, .08), C(MU2)); b.shape('box', V(0, T, cz + S * .85 + .042), V(.16, .2, .004), C('#5a3a28')); b.shape('cone4', V(0, T + .3, cz + S * .85), V(.14, .1, .05), C(MU2));
    // la casa grande con portales, la capilla y el patio
    b.shape('box', V(.1, T, cz - .5), V(1.3, .3, .3), C(MU)); b.shape('box', V(.1, T + .3, cz - .5), V(1.34, .02, .34), C('#c8553d'));
    arcos(b, -.5, cz - .33, .7, cz - .33, 7, .2, MU);
    iglesia(b, -.65, cz + .2, { w: .24, l: .5, h: .22, th: .5, towers: 1, col: '#f2e6cc', trim: '#d8c8a8', dome: '#c8553d', roof: '#c8553d' });
    b.shape('cyl12', V(.25, T, cz + .15), V(.12, .05, .12), C('#cfc6b4')); b.shape('cyl12', V(.25, T + .005, cz + .15), V(.1, .05, .1), C('#5fb8c8')); b.shape('cyl12', V(.25, T, cz + .15), V(.02, .12, .02), C('#cfc6b4'));
    for (const [x, z] of [[.6, cz + .05], [.6, cz + .45], [-.1, cz + .5]]) laurel(b, x, z, 1.2, r);
    gente(b, r, 8, () => [(r() - .5) * 1.2, cz + r() * .5]);
    busy.push({ x: 0, z: cz, r: 1.1 }, { x: -.6, z: cz, r: .6 }, { x: .6, z: cz, r: .6 });
    // la troje larga con contrafuertes, la era y los caballos
    const tx = 1.6, tz = .1;
    b.shape('box', V(tx, T, tz), V(.3, .3, 1.2), C(MU)); b.gable(tx, T + .3, tz, .34, 1.24, .1, C('#c8553d'), 0);
    for (let k = 0; k < 5; k++) for (const s of [-1, 1]) b.shape('box', V(tx + s * .17, T, tz - .5 + k * .25), V(.05, .22, .06), C(MU2));
    busy.push({ x: tx, z: tz, r: .4 }, { x: tx, z: tz - .45, r: .3 }, { x: tx, z: tz + .45, r: .3 });
    b.shape('cyl12', V(-1.6, T, .9), V(.3, .012, .3), C('#e0c070')); for (let i = 0; i < 3; i++) cow(b, -1.6 + Math.cos(i * 2.1) * .2, T, .9 + Math.sin(i * 2.1) * .2, i * 2.1 + 1.6, r, true);
    busy.push({ x: -1.6, z: .9, r: .35 });
    rowHouses(b, r, busy, -.7, -2.4, .7, -2.4, 0, 1, { gable: .5, h: [.12, .17] });
    parcelas(b, r, busy, () => true, { ang: .3, kinds: ['trigo', 'trigo', 'maguey', 'tierra', 'alfalfa'] });
    grove(b, r, busy, { step: .4, keep: .25, plant: (x, z) => { parkTree(b, x, z, 1.3, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cascada de Atlihuetzía =====================
  // La barranca manda: dos lomas con paredes de roca a los lados del río; al fondo la cascada cae desde lo alto
  // de la peña a su poza con espuma; en la loma de enfrente, las ruinas del templo franciscano sin techo (muros,
  // la fachada con su arco y el campanario trunco) con pasto adentro y visitantes; el pueblito al norte.
  function atlihuetzia7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9610);
    const outer = outerOf(nb, (q, rr, k) => SIDE('grass', 'forest', 'grass', 'water', 'town', 'grass')(k));
    const RIO = [[-2.2, -1.25], [-1.3, -.7], [-.4, -.35], [.3, .25], [.6, 1.0], [.4, 2.3]];
    floorBlend(g, FLOWER7, outer, 9610, byMid((x, z) => z < -1.3 && x > -1 ? 'town' : 'grass'));
    const busy = [];
    const ROC = ['#9a8a78', '#8a7a68', '#a89a86', '#7a6a5a'];
    // el río por el fondo de la barranca
    for (let i = 0; i < RIO.length - 1; i++) { const [x0, z0] = RIO[i], [x1, z1] = RIO[i + 1], L = Math.hypot(x1 - x0, z1 - z0), ex = (x1 - x0) / L * .06, ez = (z1 - z0) / L * .06; strip(b, x0 - ex, z0 - ez, x1 + ex, z1 + ez, .3, '#a89878', T - .02, .045); strip(b, x0 - ex, z0 - ez, x1 + ex, z1 + ez, .2, '#5fb3c8', T - .02, .055); busyLine(busy, x0, z0, x1, z1, .2); }
    for (let i = 0; i < 8; i++) { const k = i % (RIO.length - 1), f = r(), [x0, z0] = RIO[k], [x1, z1] = RIO[k + 1]; b.shape('ico0', V(x0 + (x1 - x0) * f + (r() - .5) * .1, T + .03, z0 + (z1 - z0) * f), V(.05, .03, .04), C(ROC[i % 4])); }
    // las dos lomas con su pared de roca hacia el río
    const lomas = [];
    for (let i = 0; i < RIO.length - 1; i++) {
      const [x0, z0] = RIO[i], [x1, z1] = RIO[i + 1], L = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / L, nz = (x1 - x0) / L;
      for (let t = .1; t < L; t += .22) for (const s of [-1, 1]) {
        const x = x0 + (x1 - x0) * t / L + nx * s * .4, z = z0 + (z1 - z0) * t / L + nz * s * .4;
        if (!inF(x, z, .2)) continue;
        const h = .28 + r() * .12;
        b.shape('box', V(x, T - .02, z), V(.28, h, .24), C(ROC[Math.floor(r() * 4)]), { rot: E(0, -Math.atan2(z1 - z0, x1 - x0) + (r() - .5) * .2, 0) });
        b.shape('ico1', V(x + nx * s * .2, T - .03, z + nz * s * .2), V(.34, h + .02, .28), C(['#7fae5a', '#86b45e'][i % 2]), { rot: E(0, r() * 3, 0) });
        b.shape('oct1', V(x, T + h - .01, z), V(.16, .04, .14), C('#6a9a44'));
        lomas.push([x, z]); busy.push({ x, z, r: .2 }, { x: x + nx * s * .2, z: z + nz * s * .2, r: .25 });
      }
    }
    // la peña de la cascada al fondo y el chorro a la poza
    const cx = -.25, cz = -.85;
    for (let k = 0; k < 4; k++) b.shape('box', V(cx + (k - 1.5) * .2, T - .02, cz - .2 - (k % 2) * .05), V(.24, .72 - Math.abs(k - 1.5) * .12, .3), C(ROC[k % 4]));
    b.shape('oct1', V(cx, T + .72, cz - .22), V(.4, .06, .2), C('#5f9a44'));
    b.shape('box', V(cx, T + .05, cz - .03), V(.14, .66, .04), C('#d8eef4')); b.shape('box', V(cx + .02, T + .3, cz - .01), V(.06, .3, .04), C('#ffffff'));
    b.shape('cyl12', V(cx, T + .015, cz + .15), V(.25, .03, .18), C('#5fb3c8'));
    for (let i = 0; i < 5; i++) b.shape('oct1', V(cx + (r() - .5) * .25, T + .06 + r() * .06, cz + .1 + r() * .12), V(.07, .04, .06), C('#f4f8fa'), { sway: .8 });
    busy.push({ x: cx, z: cz, r: .45 });
    // las ruinas del templo sin techo, en la loma de enfrente
    const tx = 1.3, tz = -.25, ty = T;
    b.shape('box', V(tx, ty, tz), V(.42, .012, .9), C('#9ac46a'));
    for (const s of [-1, 1]) { b.shape('box', V(tx + s * .21, ty, tz), V(.05, .3, .9), C('#c8b89a')); for (let k = 0; k < 3; k++) b.shape('box', V(tx + s * .212, ty + .16, tz - .3 + k * .3), V(.004, .1, .06), C('#5a4a3a')); }
    b.shape('box', V(tx, ty, tz - .45), V(.42, .26, .05), C('#b8a88a'));
    b.shape('box', V(tx, ty, tz + .45), V(.5, .4, .06), C('#d0c0a2')); b.shape('box', V(tx, ty, tz + .482), V(.14, .22, .004), C('#3a3a3a')); b.shape('cyl12', V(tx, ty + .22, tz + .482), V(.07, .004, .07), C('#3a3a3a'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(tx + .32, ty, tz + .38), V(.16, .34, .16), C('#c8b89a')); b.shape('box', V(tx + .32, ty + .34, tz + .38), V(.12, .05, .12), C('#b8a88a'));
    for (let k = 0; k < 5; k++) b.shape('oct1', V(tx + (r() - .5) * .35, ty + .29, tz + (r() - .5) * .8), V(.04, .025, .04), C('#5f8a3e'));
    gente(b, r, 7, () => [tx + (r() - .5) * .3, tz + .55 + r() * .35]);
    busy.push({ x: tx, z: tz, r: .55 }, { x: tx, z: tz + .6, r: .35 });
    // veredas, visitantes y el pueblito al norte
    for (let i = 0; i < 6; i++) person(b, -.9 + i * .1, -.4 + i * .02, i);
    rowHouses(b, r, busy, .2, -2.45, 1.2, -2.0, -.42, .9, { gable: .6, h: [.12, .17] });
    grove(b, r, busy, { step: .32, keep: .45, plant: (x, z) => { if (z > .9 && x < .1) fir(b, x, T, z, 1.1, r); else if (r() < .5) parkTree(b, x, z, 1.25, r); else return; busy.push({ x, z, r: .11 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Huamantla: tapetes de aserrín =====================
  // La calle manda: de punta a punta, cubierta de tapetes de aserrín de colores (flores, estrellas, figuras),
  // la gente a los lados mirando, papel picado arriba; al final la basílica de la Caridad, amarilla, con sus dos
  // torres; casas de colores solo a lo largo de la calle.
  function huamantla7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9620);
    const outer = outerOf(nb, (q, rr, k) => SIDE('town', 'town', 'grass', 'town', 'town', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9620, byMid((x, z) => Math.abs(x) < .8 ? 'town' : 'grass'));
    const busy = [];
    iglesia(b, 0, -1.55, { w: .5, l: .85, h: .36, th: 1.0, tw: .18, col: '#f6dc8a', trim: '#fbf6ec', front: '#f2c84a', towers: 2, dome: '#c8553d', tiles: ['#c8553d', '#fbf6ec', '#f2c84a'] });
    busy.push({ x: 0, z: -1.55, r: .6 });
    // la calle y los tapetes
    b.shape('box', V(0, T, .5), V(.62, .012, 3.9), C('#a89a86'));
    const TAP = ['#c8202a', '#f2c230', '#2f6fb0', '#3a8f6a', '#e84a8a', '#8a4ab8', '#f07a1a', '#fbf6ec'];
    for (let k = 0; k < 9; k++) {
      const z = -.9 + k * .4, base = TAP[k % 8], c1 = TAP[(k + 3) % 8], c2 = TAP[(k + 5) % 8];
      b.shape('box', V(0, T + .006, z), V(.52, .014, .36), C(base));
      b.shape('box', V(0, T + .008, z), V(.46, .014, .3), C(TAP[(k + 1) % 8]));
      if (k % 3 === 0) { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; b.shape('box', V(Math.cos(a) * .08, T + .01, z + Math.sin(a) * .08), V(.06, .014, .03), C(c1), { rot: E(0, -a, 0) }); } b.shape('cyl12', V(0, T + .011, z), V(.04, .014, .04), C(c2)); }
      else if (k % 3 === 1) { for (const [dx, dz] of [[-.13, -.08], [.13, -.08], [-.13, .08], [.13, .08], [0, 0]]) b.shape('cyl12', V(dx, T + .01, z + dz), V(.045, .014, .045), C(c1)); for (const [dx, dz] of [[-.13, -.08], [.13, -.08], [-.13, .08], [.13, .08], [0, 0]]) b.shape('cyl12', V(dx, T + .012, z + dz), V(.02, .014, .02), C(c2)); }
      else { b.shape('box', V(0, T + .01, z), V(.3, .014, .05), C(c1)); b.shape('box', V(0, T + .01, z), V(.05, .014, .22), C(c1)); for (const s of [-1, 1]) b.shape('box', V(s * .17, T + .011, z), V(.06, .014, .06), C(c2), { rot: E(0, .785, 0) }); }
    }
    busyLine(busy, 0, -.9, 0, 2.4, .32);
    // la gente a los lados y papel picado
    for (const s of [-1, 1]) for (let i = 0; i < 18; i++) person(b, s * (.36 + r() * .06), -.9 + i * .19 + r() * .05, i + (s > 0) * 7);
    for (let k = 0; k < 4; k++) { const z = -.6 + k * .85; papelPicado(b, -.55, z, .55, z, T + .38); for (const s of [-1, 1]) b.shape('box', V(s * .55, T, z), V(.015, .4, .015), C('#8a6a4a')); }
    // casas de colores a lo largo de la calle
    const COL = ['#f2c84a', '#e8b4a0', '#a6c9d8', '#f4c6c6', '#d8e4c8', '#fbf6ec', '#e8743a'];
    for (const s of [-1, 1]) rowHouses(b, r, busy, s * .58, s > 0 ? 2.4 : -1.0, s * .58, s > 0 ? -1.0 : 2.4, s, 0, { cols: COL, two: true, d: .22, h: [.2, .28] });
    grove(b, r, busy, { step: .4, keep: .3, plant: (x, z) => { if (Math.abs(x) < 1.0) return; if (r() < .5) jacaranda(b, x, z, 1.3, r); else parkTree(b, x, z, 1.3, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Tizatlán =====================
  // Lo de en medio manda: los altares pintados de colores (con sus figuras como de códice) bajo su techo de
  // protección, sobre el basamento del palacio de Xicohténcatl; a un lado la capilla abierta con sus arcos, la más
  // antigua; atrás el templo de San Esteban; visitantes, magueyes y milpas en parcelas.
  function tizatlan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9630);
    const outer = outerOf(nb, (q, rr, k) => SIDE('field', 'field', 'grass', 'field', 'town', 'field')(k));
    floorBlend(g, FLOWER7, outer, 9630, byMid((x, z) => Math.hypot(x, z) < 1.4 ? 'grass' : z < -1.3 ? 'town' : 'field'));
    const busy = [];
    // el basamento con sus escalones
    b.shape('box', V(0, T - .02, .1), V(1.5, .14, 1.0), C('#b8a080')); b.shape('box', V(0, T + .12, .1), V(1.46, .012, .96), C('#d0bc98'));
    for (let k = 0; k < 4; k++) b.shape('box', V(0, T - .02 + k * .035, .6 + .12 - k * .03), V(.4, .04, .04), C('#c8b490'));
    const Y = T + .12;
    // los altares pintados
    const PINT = ['#c8202a', '#1a1a2a', '#2f6fb0', '#f2c230', '#fbf6ec', '#3a8f6a'];
    for (const [x, z] of [[-.25, .15], [.25, .15]]) {
      b.shape('box', V(x, Y, z), V(.36, .16, .24), C('#d8c8a8'));
      for (const [ox, oz, w, d] of [[0, .121, .34, .004], [0, -.121, .34, .004], [.181, 0, .004, .22], [-.181, 0, .004, .22]]) for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const f = (i + .5) / 6 - .5; b.shape('box', V(x + ox + (w > .01 ? f * w : 0), Y + .03 + j * .06, z + oz + (d > .01 ? f * d : 0)), V(w > .01 ? w / 6 * .8 : .004, .045, d > .01 ? d / 6 * .8 : .004), C(PINT[(i * 2 + j * 3 + (x > 0)) % 6])); }
    }
    // el techo de protección a dos aguas sobre postes, abierto
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.shape('box', V(sx * .55, Y, .15 + sz * .32), V(.03, .46, .03), C('#7a7a80'));
    b.gable(0, Y + .46, .15, 1.25, .8, .14, C('#b8bcc2'));
    // visitantes
    gente(b, r, 10, () => [(r() - .5) * 1.2, .45 + r() * .1]);
    busy.push({ x: 0, z: .1, r: .85 }, { x: -.55, z: .1, r: .45 }, { x: .55, z: .1, r: .45 });
    // la capilla abierta con sus arcos, al poniente
    const ax = -1.4, az = -.35;
    b.shape('box', V(ax, T, az - .14), V(.6, .3, .1), C('#e8dcc4'));
    arcos(b, ax - .3, az + .04, ax + .3, az + .04, 3, .24, '#e8dcc4');
    for (const s of [-1, 1]) b.shape('box', V(ax + s * .3, T, az - .05), V(.06, .3, .2), C('#e8dcc4'));
    b.shape('box', V(ax, T + .3, az - .05), V(.66, .025, .26), C('#d8c8a8'));
    for (let i = 0; i < 3; i++) b.shape('box', V(ax - .2 + i * .2, T + .1, az - .088), V(.12, .14, .004), C(['#c8202a', '#2f6fb0', '#3a8f6a'][i]));
    busy.push({ x: ax, z: az, r: .38 });
    // San Esteban atrás, al norte
    iglesia(b, .4, -1.35, { w: .3, l: .6, h: .25, th: .6, towers: 1, col: '#efe4cc', dome: '#e8b860', rot: .1 });
    busy.push({ x: .4, z: -1.35, r: .45 });
    rowHouses(b, r, busy, -.9, -2.4, -.1, -2.4, 0, 1, { gable: .5, h: [.12, .17] });
    busy.push({ x: 0, z: 0, r: 1.25 });
    parcelas(b, r, busy, () => true, { ang: .45, kinds: ['maguey', 'milpa', 'milpa', 'tierra', 'trigo'] });
    grove(b, r, busy, { step: .38, keep: .3, plant: (x, z) => { maguey(b, x, z, 1.4); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Tlaxco =====================
  // La parroquia manda: fachada rosa con sus molduras blancas, la torre, la cúpula y el atrio; enfrente la plaza
  // con su kiosco y jardineras, la gente; los portales a un lado; calles de colores solo en las orillas.
  function tlaxco7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9640);
    const outer = outerOf(nb, (q, rr, k) => SIDE('town', 'town', 'grass', 'town', 'town', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9640, 'town');
    const busy = [];
    iglesia(b, -.15, -.95, { w: .55, l: 1.05, h: .42, th: 1.15, tw: .2, col: '#f4d4d4', trim: '#fbf8f2', front: '#e8a0a8', towers: 1, dome: '#e8a0a8', tiles: ['#e8a0a8', '#fbf8f2', '#c8553d'] });
    b.shape('box', V(-.15, T, -.2), V(1.0, .012, .5), C('#d8ccb8'));
    busy.push({ x: -.15, z: -.95, r: .72 }, { x: -.15, z: -.2, r: .45 });
    // la plaza con su kiosco
    b.shape('box', V(0, T, .75), V(2.0, .012, 1.2), C('#d8cfbf'));
    const kx = 0, kz = .75;
    b.shape('cyl12', V(kx, T, kz), V(.32, .06, .32), C('#e8e0d0'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; b.shape('box', V(kx + Math.cos(a) * .27, T + .06, kz + Math.sin(a) * .27), V(.02, .22, .02), C('#3a8f6a')); }
    b.shape('cone8', V(kx, T + .28, kz), V(.34, .14, .34), C('#3a8f6a')); b.shape('ico1', V(kx, T + .43, kz), V(.04, .05, .04), C('#c9a227'));
    for (const [x, z] of [[-.7, .35], [.7, .35], [-.7, 1.15], [.7, 1.15]]) { bed(b, x, z, .38, .3); jacaranda(b, x, z, 1.45, r); busy.push({ x, z, r: .26 }); }
    busy.push({ x: kx, z: kz, r: .38 });
    gente(b, r, 30, () => { const x = (r() - .5) * 1.9, z = .2 + r() * 1.1; return hits(busy, x, z) ? null : [x, z]; });
    globero(b, r, .45, .8);
    busy.push({ x: 0, z: .75, r: 1.05 }, { x: -.7, z: .75, r: .55 }, { x: .7, z: .75, r: .55 });
    // los portales a un lado
    portales(b, r, busy, 1.25, 1.4, 1.25, -.4, -1, 0, ['#f2dcb0', '#fbf6ec', '#e8c9a0', '#f4c6c6']);
    // calles de colores en las orillas
    const COL = ['#e8a0a8', '#f2c84a', '#a6c9d8', '#d8e4c8', '#fbf6ec', '#e8743a', '#8ac0a0'];
    rowHouses(b, r, busy, -2.4, .5, -1.25, 1.75, .74, -.68, { cols: COL, gable: .3, h: [.13, .2] });
    rowHouses(b, r, busy, -.6, 2.42, .6, 2.42, 0, -1, { cols: COL, gable: .3, h: [.13, .2] });
    rowHouses(b, r, busy, 1.4, -1.65, 2.4, -.55, -.74, .68, { cols: COL, gable: .3, h: [.13, .2] });
    grove(b, r, busy, { step: .4, keep: .25, plant: (x, z) => { jacaranda(b, x, z, 1.3, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== San Miguel del Milagro =====================
  // El cerro manda con el santuario en lo alto: la iglesia blanca de dos torres, su atrio con barda, la capilla
  // del pocito (el pozo milagroso) con su cupulita; la escalinata recta que sube con peregrinos; al pie los puestos
  // de agua bendita y recuerdos; bosque al suroeste, campo al noreste y casas en las orillas de pueblo.
  function sanmiguel7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9650);
    const outer = outerOf(nb, (q, rr, k) => SIDE('grass', 'town', 'forest', 'grass', 'town', 'field')(k));
    floorBlend(g, FLOWER7, outer, 9650, byMid((x, z) => x < -.9 && z > .3 ? 'forest' : x > .9 && z < -.3 ? 'field' : 'grass'));
    const busy = [];
    const hx = 0, hz = -.4, HR = 1.3, HH = .55;
    b.shape('ico2', V(hx, T - .05, hz), V(HR, HH, HR * .95), C('#86b45e'));
    const Y = T - .05 + HH;
    b.shape('cyl12', V(hx, Y - .05, hz), V(.62, .06, .55), C('#d8ccb2'));
    for (let i = 0; i < 16; i++) { const a0 = i / 16 * 6.283, a1 = (i + 1) / 16 * 6.283; if (i === 4) continue; seg(b, hx + Math.cos(a0) * .6, hz + Math.sin(a0) * .53, hx + Math.cos(a1) * .6, hz + Math.sin(a1) * .53, .03, .07, '#efe8dc', Y); }
    iglesia(b, hx - .1, hz - .12, { y: Y, w: .42, l: .74, h: .32, th: .9, tw: .18, col: '#fbf8f2', trim: '#e8dcc4', towers: 2, dome: '#2f6fb0', tiles: ['#2f6fb0', '#fbf8f2', '#f2c230'] });
    const px = hx + .38, pz = hz + .1;
    b.shape('cyl12', V(px, Y, pz), V(.1, .14, .1), C('#efe4cc')); b.shape('ico2', V(px, Y + .14, pz), V(.1, .08, .1), C('#f2c230')); b.shape('ico1', V(px, Y + .23, pz), V(.02, .03, .02), C('#c9a227'));
    gente(b, r, 8, () => [hx + (r() - .5) * .7, hz + .3 + r() * .15]);
    // la escalinata recta con peregrinos
    const sz0 = hz + .55, sz1 = hz + HR * .95 + .05, n = 14;
    for (let k = 0; k < n; k++) { const z = sz0 + (k + .5) * (sz1 - sz0) / n, d = Math.min(1, Math.abs(z - hz) / (HR * .95)), y = T - .05 + HH * Math.sqrt(Math.max(0, 1 - d * d)); b.shape('box', V(hx, T - .02, z), V(.22, y - T + .03, (sz1 - sz0) / n + .004), C(k % 2 ? '#d8ccb2' : '#cfc2a6')); }
    for (let i = 0; i < 7; i++) { const z = sz0 + .08 + i * .12, d = Math.abs(z - hz) / (HR * .95), y = T - .05 + HH * Math.sqrt(Math.max(0, 1 - d * d)); person(b, hx + (i % 2 ? .05 : -.05), z, i, y - T + .01); }
    busy.push({ x: hx, z: hz, r: HR * .9 });
    // los puestos al pie de la escalinata
    for (let i = 0; i < 5; i++) { const x = -.6 + i * .3, z = 1.25; stall(b, x, z, 0, LONAS[i]); for (let k = 0; k < 3; k++) b.shape('cyl6', V(x - .03 + k * .03, T + .055, z), V(.01, .025, .01), C(['#cfe6ee', '#fbf6ec', '#c9a227'][k])); busy.push({ x, z, r: .12 }); }
    gente(b, r, 10, () => [(r() - .5) * 1.4, 1.45 + r() * .2]);
    rowHouses(b, r, busy, -.7, 2.42, .7, 2.42, 0, -1, { gable: .6, h: [.12, .17] });
    rowHouses(b, r, busy, -.6, -2.42, .6, -2.42, 0, 1, { gable: .6, h: [.12, .17] });
    parcelas(b, r, busy, (x, z) => x > .9 && z < -.3, { ang: .4, kinds: ['milpa', 'trigo', 'tierra'] });
    grove(b, r, busy, { step: .3, keep: .55, plant: (x, z) => { if (x < -.9 && z > .3) fir(b, x, T, z, 1.15, r); else if (r() < .4) parkTree(b, x, z, 1.25, r); else return; busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ---------- herramientas de los rincones ----------
  const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z); // giro para que (x, z) mire hacia (tx, tz)
  const fw = (rot, d) => [Math.sin(rot) * d, Math.cos(rot) * d]; // hacia el frente
  const sd = (rot, d) => [Math.cos(rot) * d, -Math.sin(rot) * d]; // hacia un lado
  // toro de lidia negro con cuernos claros
  function bull(b, x, z, rot, s = 1) {
    const [fx, fz] = fw(rot, 1), [lx, lz] = sd(rot, 1);
    for (const [f, l] of [[-.03, -.013], [-.03, .013], [.03, -.013], [.03, .013]]) b.shape('box', V(x + fx * f * s + lx * l * s, T, z + fz * f * s + lz * l * s), V(.009 * s, .03 * s, .009 * s), C('#1a1a1a'));
    b.shape('box', V(x, T + .028 * s, z), V(.04 * s, .036 * s, .085 * s), C('#1f1c1a'), { rot: E(0, rot, 0) });
    b.shape('box', V(x + fx * .05 * s, T + .04 * s, z + fz * .05 * s), V(.026 * s, .026 * s, .03 * s), C('#1f1c1a'), { rot: E(0, rot, 0) });
    for (const q of [-1, 1]) b.shape('cone4', V(x + fx * .055 * s + lx * q * .016 * s, T + .055 * s, z + fz * .055 * s + lz * q * .016 * s), V(.005 * s, .025 * s, .005 * s), C('#efe4cc'), { rot: E(0, rot, q * .8) });
  }
  // jinete: caballo con su gente encima
  const jinete = (b, r, x, z, rot, i = 0) => { cow(b, x, T, z, rot, r, true); person(b, x, z, i, .045); b.shape('cyl12', V(x, T + .108, z), V(.026, .004, .026), C('#d8c090')); };
  // ventana de vidrio (se prende de noche)
  const win = (b, x, y, z, rot, w = .04, h = .035) => b.shape('box', V(x, y, z), V(w, h, .006), C('#cfe6ee'), { rot: E(0, rot, 0) });
  // tronco acostado
  const log = (b, x, z, rot, L = .14, rad = .016, y = T + .016) => b.shape('cyl6', V(x + Math.cos(rot) * L / 2, y, z - Math.sin(rot) * L / 2), V(rad, L, rad), C('#7a5a3a'), { rot: E(0, rot, Math.PI / 2) });

  // ===================== Bosque con cabañas (rincón de 3) =====================
  // El claro manda: la fogata grande con su ruedo de piedra y troncos para sentarse, la gente alrededor; cuatro
  // cabañas de madera de techo en A que miran al claro, con su chimenea humeando, su porche y su leñera; el
  // sendero con caballos hacia la orilla de pradera; y alrededor el bosque cerrado de oyameles.
  function cabanas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9520);
    const outer = out3(nb, ['forest', 'forest', 'grass', 'forest', 'forest', 'grass']);
    const cx = CX3, cz = CZ3 + .05;
    floorBlend(g, T3, outer, 9520, byMid((x, z) => Math.hypot(x - cx, z - cz) < .85 ? 'grass' : 'forest'));
    const busy = [];
    // la fogata con su ruedo de piedra, la lumbre y los troncos para sentarse
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; b.shape('ico0', V(cx + Math.cos(a) * .09, T + .01, cz + Math.sin(a) * .09), V(.025, .02, .022), C(i % 2 ? '#8a8478' : '#9a9488')); }
    for (let i = 0; i < 4; i++) log(b, cx, cz, i * .8, .12, .012, T + .02 + i * .006);
    b.shape('cone6', V(cx, T + .02, cz), V(.045, .1, .045), C('#f07a1a')); b.shape('cone6', V(cx, T + .03, cz), V(.025, .07, .025), C('#f6c23a'));
    humo(b, r, cx, T + .14, cz, 4);
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + .4, x = cx + Math.cos(a) * .27, z = cz + Math.sin(a) * .27; log(b, x, z, Math.PI / 2 - a, .16, .02, T + .02); for (const s of [-1, 1]) { const px = x - Math.sin(a) * s * .045, pz = z + Math.cos(a) * s * .045; if (r() < .8) person(b, px, pz, i * 2 + (s > 0), .01); } }
    busy.push({ x: cx, z: cz, r: .42 });
    // las cabañas en A, cada una mirando al claro
    const CAB = [['#9a6e4a', '#4a3428'], ['#8a5e3e', '#5a3a2a'], ['#a87a52', '#3e4a3a'], ['#946848', '#5a2e26']];
    [[-.2, .05], [1.25, .2], [.95, 1.55], [-.25, 1.75]].forEach(([x, z], k) => {
      const rot = face(x, z, cx, cz), [fx, fz] = fw(rot, 1), [lx, lz] = sd(rot, 1);
      b.shape('box', V(x, T, z), V(.24, .05, .26), C('#7a6a5a'), { rot: E(0, rot, 0) });
      b.shape('box', V(x, T + .05, z), V(.2, .05, .22), C(CAB[k][0]), { rot: E(0, rot, 0) });
      b.gable0(x, T + .1, z, .26, .28, .26, C(CAB[k][1]), rot + Math.PI / 2);
      // la pared del frente (triángulo de tablas), puerta y ventana
      b.shape('box', V(x + fx * .112, T + .05, z + fz * .112), V(.05, .1, .006), C('#3a2a1e'), { rot: E(0, rot, 0) });
      win(b, x + fx * .133, T + .17, z + fz * .133, rot, .035, .035);
      // el porche con barandal y dos sillas
      b.shape('box', V(x + fx * .17, T, z + fz * .17), V(.22, .03, .1), C('#a88a62'), { rot: E(0, rot, 0) });
      for (const s of [-1, 1]) b.shape('box', V(x + fx * .17 + lx * s * .1, T + .03, z + fz * .17 + lz * s * .1), V(.008, .05, .1), C('#7a5a3a'), { rot: E(0, rot, 0) });
      // la chimenea humeando
      const chx = x - fx * .06 - lx * .08, chz = z - fz * .06 - lz * .08;
      b.shape('box', V(chx, T + .1, chz), V(.035, .24, .035), C('#8a8478')); humo(b, r, chx, T + .38, chz, 2);
      // la leñera a un lado
      for (let i = 0; i < 6; i++) log(b, x - lx * .17 + fx * (.02 - Math.floor(i / 3) * .01), z - lz * .17 + fz * (.02 - Math.floor(i / 3) * .01), rot + Math.PI / 2, .1, .012, T + .012 + (i % 3) * .022 + Math.floor(i / 3) * .01);
      busy.push({ x, z, r: .22 }, { x: x + fx * .17, z: z + fz * .17, r: .12 });
    });
    // el hacha en su tocón y el tendedero
    b.shape('cyl6', V(.05, T, .55), V(.03, .04, .03), C('#9a7a56')); b.shape('box', V(.05, T + .06, .55), V(.004, .05, .004), C('#6a4a2e'), { rot: E(0, 0, .4) }); b.shape('box', V(.04, T + .085, .55), V(.02, .012, .004), C('#9aa0a8'));
    // el sendero hacia la orilla de pradera (noreste) con los caballos
    const sp = [[cx + .3, cz - .15], [1.3, .45], [2.15, .45]];
    for (let i = 0; i < sp.length - 1; i++) { strip(b, sp[i][0], sp[i][1], sp[i + 1][0], sp[i + 1][1], .12, '#b8a07a', T + .002); busyLine(busy, sp[i][0], sp[i][1], sp[i + 1][0], sp[i + 1][1], .1); }
    jinete(b, r, 1.6, .38, -1.4, 2); jinete(b, r, 1.85, .52, -1.6, 4); person(b, 1.45, .5, 5);
    // el bosque cerrado de oyameles
    fill3(b, r, busy, { step: .19, keep: .9, test: (x, z) => Math.hypot(x - cx, z - cz) > .95, plant: (x, z) => { if (r() < .85) fir(b, x, T, z, 1.0 + r() * .4, r); else b.shape('ico0', V(x, T, z), V(.04, .03, .035), C('#8a8478')); busy.push({ x, z, r: .07 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Telar de sarapes (rincón de 3) =====================
  // Los telares mandan: en el patio cuatro telares de pedal grandes con la urdimbre de colores y la tela a
  // medias, cada uno con su tejedor; los sarapes colgados en mecates de lado a lado, las madejas recién teñidas
  // secándose y las tinas de tinte sobre la lumbre; atrás el taller de ladrillo con su portal y la tienda.
  function telar3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9530);
    const outer = out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']);
    floorBlend(g, T3, outer, 9530, 'town');
    const busy = [];
    const S = ['#c8352e', '#2f6fb5', '#f2c230', '#3a8f6a', '#e84a8a', '#f07a1a', '#6a2a5a', '#fbf6ec'];
    b.shape('box', V(CX3, T, CZ3), V(1.45, .012, 1.15), C('#d4c0a4'), { rot: E(0, .52, 0) });
    // el taller de ladrillo con su portal, al norte
    const hx = .25, hz = -.22;
    b.shape('box', V(hx, T, hz), V(.95, .3, .28), C(LADRILLO[0])); b.shape('box', V(hx, T + .3, hz), V(.99, .02, .32), C('#e8dcc4'));
    arcos(b, hx - .45, hz + .18, hx + .45, hz + .18, 5, .22, '#f2dcb0');
    // el letrero y sarapes en la fachada
    b.shape('box', V(hx, T + .25, hz + .2), V(.42, .06, .02), C('#fbf6ec')); for (let i = 0; i < 5; i++) b.shape('box', V(hx - .16 + i * .08, T + .25, hz + .211), V(.06, .022, .004), C(S[i]));
    for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) b.shape('box', V(hx - .36 + i * .24, T + .05 + k * .035, hz + .142), V(.14, .035, .004), C(S[(i * 2 + k) % 7]));
    busy.push({ x: hx, z: hz, r: .5 }, { x: hx + .4, z: hz, r: .25 }, { x: hx - .4, z: hz, r: .25 });
    // los telares de pedal
    function telarPedal(x, z, rot, k) {
      const [fx, fz] = fw(rot, 1), [lx, lz] = sd(rot, 1), P = (f, l, y) => V(x + fx * f + lx * l, y, z + fz * f + lz * l);
      for (const f of [-.1, .1]) for (const l of [-.1, .1]) b.shape('box', P(f, l, T), V(.014, .2, .014), C('#8a6a4a'));
      for (const f of [-.1, .1]) b.shape('box', P(f, 0, T + .19), V(.22, .014, .014), C('#7a5a3a'), { rot: E(0, rot, 0) });
      for (const l of [-.1, .1]) b.shape('box', P(0, l, T + .19), V(.014, .014, .22), C('#7a5a3a'), { rot: E(0, rot, 0) });
      // la urdimbre (hilos) y la tela tejida a franjas
      for (let i = 0; i < 9; i++) b.shape('box', P(-.04, -.08 + i * .02, T + .1), V(.003, .003, .12), C(S[(k + i) % 7]), { rot: E(0, rot, 0) });
      for (let j = 0; j < 4; j++) b.shape('box', P(.035 + j * .018, 0, T + .1), V(.17, .004, .018), C(S[(k + j * 3) % 7]), { rot: E(0, rot, 0) });
      b.shape('box', P(.0, 0, T + .14), V(.18, .02, .012), C('#9a7a56'), { rot: E(0, rot, 0) }); // el peine
      b.shape('box', P(-.15, 0, T), V(.08, .05, .05), C('#8a6a4a'), { rot: E(0, rot, 0) }); // la banca
      person(b, x - fx * .15, z - fz * .15, k + 1, .02);
      busy.push({ x, z, r: .2 });
    }
    [[-.05, .55, .9], [.5, .75, .9], [1.05, .7, .7], [.1, 1.2, 1.4]].forEach(([x, z, rot], k) => telarPedal(x, z, rot, k));
    // los sarapes colgados en mecates
    for (const [x0, z0, x1, z1] of [[-.55, 1.6, .85, 1.45], [.75, 1.15, 1.85, .45]]) {
      for (const [x, z] of [[x0, z0], [x1, z1]]) b.shape('box', V(x, T, z), V(.016, .3, .016), C('#8a6a4a'));
      bar(b, V(x0, T + .29, z0), V(x1, T + .29, z1), .003, '#d9c8a8');
      const L = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(L / .13), a = Math.atan2(z1 - z0, x1 - x0);
      for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, c0 = Math.floor(r() * 7); for (let j = 0; j < 5; j++) b.shape('box', V(x, T + .25 - j * .032, z), V(.11, .032, .006), C(S[(c0 + j * (j % 2 ? 3 : 1)) % 7]), { rot: E(0, -a, 0), sway: .5 }); b.shape('box', V(x, T + .08, z), V(.1, .016, .004), C('#efe4cc'), { rot: E(0, -a, 0), sway: .6 }); }
      busyLine(busy, x0, z0, x1, z1, .07);
    }
    // las madejas recién teñidas secándose en su vara
    const mx = 1.45, mz = 1.25;
    for (const s of [-1, 1]) b.shape('box', V(mx + s * .2, T, mz + s * .12), V(.014, .24, .014), C('#8a6a4a'));
    bar(b, V(mx - .2, T + .23, mz - .12), V(mx + .2, T + .23, mz + .12), .006, '#7a5a3a');
    for (let i = 0; i < 8; i++) { const t = (i + .5) / 8; b.shape('cyl6', V(mx - .2 + .4 * t, T + .14, mz - .12 + .24 * t), V(.014, .09, .014), C(S[i % 7]), { sway: .4 }); }
    busy.push({ x: mx, z: mz, r: .25 });
    // las tinas de tinte sobre la lumbre
    [['#b8203a', -.45, 1.0], ['#1f4e9a', -.4, 1.3], ['#e8b020', -.15, 1.65]].forEach(([col, x, z], k) => {
      if (!inT3(x, z, .1)) return;
      b.shape('cyl12', V(x, T, z), V(.07, .05, .07), C('#5a5048')); b.shape('cyl12', V(x, T + .05, z), V(.065, .06, .065), C('#3a3a3a')); b.shape('cyl12', V(x, T + .108, z), V(.055, .004, .055), C(col));
      humo(b, r, x, T + .14, z, 2); if (k === 1) { person(b, x + .1, z, 6); b.shape('box', V(x + .05, T + .12, z), V(.08, .004, .004), C('#8a6a4a'), { rot: E(0, 0, -.6) }); }
      busy.push({ x, z, r: .1 });
    });
    // gente comprando y las casas de las orillas de pueblo
    gente(b, r, 7, () => { const x = -.2 + r() * 1.4, z = .35 + r() * .2; return hits(busy, x, z) ? null : [x, z]; });
    rowHouses(b, r, busy, -.55, 2.3, .35, 2.5, .27, -.96, { gable: .5, h: [.14, .2] });
    rowHouses(b, r, busy, 1.65, .05, 2.25, .55, -.64, .77, { gable: .5, h: [.14, .2] });
    fill3(b, r, busy, { step: .34, keep: .3, plant: (x, z) => { jacaranda(b, x, z, 1.1, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Troje y milpa (rincón de 3) =====================
  // La troje manda: el granero grande de tablas sobre su base de piedra, con techo de tejamanil muy inclinado y
  // su escalera; la era de tierra con petates de mazorcas de colores al sol, la gente desgranando y la carreta
  // cargada; y la milpa alta de orilla a orilla con calabazas y la yunta arando. La casa en la orilla de pueblo.
  function troje3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9540);
    const outer = out3(nb, ['field', 'field', 'grass', 'field', 'town', 'field']);
    floorBlend(g, T3, outer, 9540, 'field');
    const busy = [];
    const MZ = ['#f2c230', '#e8a030', '#9a3a5a', '#2a2a4a', '#f4e8c8', '#c8402a'];
    // la era de tierra apisonada
    const ex = .45, ez = .15;
    b.shape('cyl12', V(ex, T, ez), V(.78, .01, .55), C('#c8b088'));
    // la troje grande
    const tx = .05, tz = -.25, tr = .25;
    b.shape('box', V(tx, T, tz), V(.5, .08, .42), C('#8a8478'), { rot: E(0, tr, 0) });
    b.shape('box', V(tx, T + .08, tz), V(.46, .26, .38), C('#9a6e4a'), { rot: E(0, tr, 0) });
    const [fx, fz] = fw(tr, 1), [lx, lz] = sd(tr, 1);
    for (let k = 0; k < 9; k++) b.shape('box', V(tx + fx * .191, T + .09 + k * .028, tz + fz * .191), V(.46, .006, .004), C('#7a5a3a'), { rot: E(0, tr, 0) });
    b.gable(tx, T + .34, tz, .6, .54, .3, C('#7a6a5a'), tr);
    b.shape('box', V(tx + fx * .195, T + .14, tz + fz * .195), V(.1, .14, .006), C('#4a3428'), { rot: E(0, tr, 0) });
    // la escalera recargada
    for (const s of [-1, 1]) b.shape('box', V(tx + fx * .26 + lx * s * .04, T + .1, tz + fz * .26 + lz * s * .04), V(.008, .22, .008), C('#8a6a4a'), { rot: E(-.35, tr, 0) });
    for (let k = 0; k < 4; k++) b.shape('box', V(tx + fx * (.29 - k * .022), T + .04 + k * .05, tz + fz * (.29 - k * .022)), V(.08, .006, .006), C('#8a6a4a'), { rot: E(0, tr, 0) });
    busy.push({ x: tx, z: tz, r: .38 });
    // petates con mazorcas de colores al sol y la gente desgranando
    [[.55, -.05], [.75, .3], [.3, .4]].forEach(([x, z], k) => {
      b.shape('box', V(x, T + .002, z), V(.32, .006, .22), C('#d8c090'), { rot: E(0, .3 * k, 0) });
      for (let i = 0; i < 24; i++) b.shape('box', V(x - .12 + (i % 6) * .048, T + .014, z - .075 + Math.floor(i / 6) * .05), V(.016, .016, .042), C(MZ[(k * 2 + Math.floor(r() * 4)) % 6]), { rot: E(0, r() * .5 + .3 * k, 0) });
      person(b, x - .05, z + .15, k + 2, -.02); person(b, x + .1, z + .15, k + 4, -.02);
      busy.push({ x, z, r: .22 });
    });
    // costales y la carreta cargada de mazorcas
    for (let k = 0; k < 5; k++) b.shape('oct1', V(1.0 + (k % 3) * .06, T + .03 + Math.floor(k / 3) * .045, -.05), V(.03, .035, .028), C('#e8dcc0'));
    const cxr = 1.1, czr = .45;
    b.shape('box', V(cxr, T + .05, czr), V(.22, .06, .13), C('#9a7a56'), { rot: E(0, .6, 0) });
    for (const s of [-1, 1]) b.shape('cyl12', V(cxr + Math.sin(.6) * s * .075, T + .045, czr + Math.cos(.6) * s * .075), V(.045, .012, .045), C('#6a4a2e'), { rot: E(0, Math.PI / 2 + .6, Math.PI / 2) });
    for (let i = 0; i < 10; i++) b.shape('box', V(cxr + (r() - .5) * .14, T + .12, czr + (r() - .5) * .08), V(.016, .016, .04), C(MZ[Math.floor(r() * 4)]), { rot: E(0, r() * 3, 0) });
    busy.push({ x: cxr, z: czr, r: .16 }, { x: 1.05, z: -.05, r: .1 });
    busy.push({ x: ex, z: ez, r: .55 }, { x: ex + .35, z: ez, r: .4 }, { x: ex - .35, z: ez, r: .4 });
    // la casa en la orilla de pueblo (norte)
    rowHouses(b, r, busy, .5, -.62, 1.2, -.32, .4, .92, { gable: .8, h: [.14, .18] });
    // la yunta arando en la milpa
    const yx = .35, yz = 1.75;
    for (const s of [-1, 1]) cow(b, yx + s * .04, T, yz, -.4, r);
    b.shape('box', V(yx, T + .06, yz - .01), V(.12, .01, .01), C('#7a5a3a'), { rot: E(0, -.4, 0) });
    bar(b, V(yx - .03, T + .06, yz - .06), V(yx - .1, T + .02, yz - .22), .005, '#7a5a3a'); person(b, yx - .1, yz - .26, 1);
    busy.push({ x: yx, z: yz - .1, r: .2 });
    // la milpa de orilla a orilla con calabazas entre los surcos
    rows3(.52, .2, .08, (x0, z0, x1, z1) => {
      const L = Math.hypot(x1 - x0, z1 - z0);
      for (let t = .05; t < L; t += .145) {
        const x = x0 + (x1 - x0) * t / L + (r() - .5) * .02, z = z0 + (z1 - z0) * t / L; if (hits(busy, x, z, .03)) continue;
        if (r() < .08) { pumpkin(b, x, T, z, 1.1); continue; }
        const h = .17 + r() * .07;
        b.shape('box', V(x, T, z), V(.012, h, .012), C('#7f9a3e'), { sway: .5 });
        b.shape('cone4', V(x + .01, T + h * .6, z), V(.045, .006, .012), C('#8faa4a'), { rot: E(0, r() * 3, 1.2), sway: .7 });
        b.shape('cone4', V(x, T + h + .02, z), V(.012, .04, .012), C('#d8c070'), { sway: .6 });
      }
    });
    g.add(mesh(b));
    return g;
  }

  // ===================== Ganadería de toros (rincón de 3) =====================
  // La placita de tientas manda: el ruedo redondo de arena con su barrera roja y blanca, el tendidito, el
  // novillero con su capote frente a la becerra y el picador a caballo; el casco blanco con portal y espadaña
  // junto al bosque; el potrero con cerca y los toros negros pastando, el jagüey y los vaqueros.
  function ganaderia3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9550);
    const outer = out3(nb, ['grass', 'grass', 'field', 'grass', 'forest', 'grass']);
    floorBlend(g, T3, outer, 9550, byMid((x, z) => x < .5 && z > 1.5 ? 'field' : 'grass'));
    const busy = [];
    const ROJO = '#b8202a';
    // la placita de tientas
    const px = .35, pz = .85, PR = .42;
    b.shape('cyl12', V(px, T - .002, pz), V(PR + .06, .014, PR + .06), C('#d8b878'));
    for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283; if (i === 7) continue; b.shape('box', V(px + Math.cos(a) * PR, T, pz + Math.sin(a) * PR), V(.016, .07, .09), C(i % 2 ? ROJO : '#fbf6ec'), { rot: E(0, -a, 0) }); }
    // burladeros
    for (const a of [.6, 2.6, 4.6]) b.shape('box', V(px + Math.cos(a) * (PR - .05), T, pz + Math.sin(a) * (PR - .05)), V(.012, .07, .07), C(ROJO), { rot: E(0, -a, 0) });
    // el tendidito: gradas al poniente con gente
    for (let k = 0; k < 3; k++) for (let i = 0; i < 7; i++) { const a = 2.35 + i * .2, d = PR + .06 + k * .06, x = px + Math.cos(a) * d, z = pz + Math.sin(a) * d; b.shape('box', V(x, T, z), V(.07, .07 + k * .04, .06), C(k % 2 ? '#e8dcc4' : '#d8ccb2'), { rot: E(0, -a, 0) }); if (r() < .8) person(b, x, z, i + k, .07 + k * .04); }
    // la becerra, el novillero y el picador
    bull(b, px + .08, pz - .05, -1.9, 1.2);
    person(b, px - .1, pz - .02, 3); b.shape('box', V(px - .06, T + .05, pz - .02), V(.004, .07, .1), C('#d8205a'), { rot: E(0, .3, 0), sway: .5 });
    jinete(b, r, px + .15, pz + .25, 2.6, 5);
    busy.push({ x: px, z: pz, r: PR + .25 });
    // el casco blanco con portal y espadaña, junto al bosque (norte)
    const hx = .15, hz = -.3;
    b.shape('box', V(hx, T, hz), V(.75, .22, .26), C('#f2e8d6')); b.shape('box', V(hx, T + .22, hz), V(.79, .025, .3), C(ROJO));
    arcos(b, hx - .35, hz + .16, hx + .35, hz + .16, 5, .17, '#f2e8d6');
    for (let i = 0; i < 5; i++) win(b, hx - .3 + i * .15, T + .15, hz - .131, 0);
    b.shape('box', V(hx + .48, T, hz - .05), V(.14, .3, .14), C('#f2e8d6')); b.shape('box', V(hx + .48, T + .3, hz - .05), V(.14, .08, .03), C('#f2e8d6')); b.shape('box', V(hx + .48, T + .32, hz - .03), V(.04, .04, .006), C('#3a2a1e')); b.shape('ico1', V(hx + .48, T + .33, hz - .05), V(.012, .012, .012), C('#c9a227'));
    // el fierro de la ganadería en la pared
    b.shape('box', V(hx - .2, T + .3, hz + .152), V(.08, .05, .004), C(ROJO));
    busy.push({ x: hx, z: hz, r: .45 }, { x: hx + .48, z: hz, r: .12 });
    // el potrero con cerca, los toros pastando y el jagüey
    const poly = [[1.0, .1], [2.0, .5], [1.85, 1.2], [1.0, 1.35]];
    for (let i = 0; i < 4; i++) { const [x0, z0] = poly[i], [x1, z1] = poly[(i + 1) % 4], n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .14); for (let k = 0; k < n; k++) fence(b, x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n, x0 + (x1 - x0) * (k + 1) / n, z0 + (z1 - z0) * (k + 1) / n, T); }
    b.shape('cyl12', V(1.6, T - .004, .95), V(.18, .01, .12), C('#6a9ab8')); b.shape('cyl12', V(1.6, T - .006, .95), V(.21, .009, .15), C('#8a7a5a'));
    for (let i = 0; i < 8; i++) { const x = 1.15 + r() * .7, z = .3 + r() * .85; if (Math.hypot(x - 1.6, (z - .95) * 1.4) < .26 || !inT3(x, z, .12)) continue; bull(b, x, z, r() * 6, 1.15); }
    busyLine(busy, 1.0, .1, 2.0, .5, .12); busy.push({ x: 1.45, z: .75, r: .45 });
    // vaqueros, la parcela de alfalfa (suroeste) y los árboles
    jinete(b, r, .95, 1.55, .3, 2); jinete(b, r, 1.2, 1.5, .1, 0);
    rows3(.2, .12, .1, (x0, z0, x1, z1) => { if (!(x0 < .45 && z0 > 1.5) && !(x1 < .45 && z1 > 1.5)) return; const xa = Math.max(x0, -1), xb = Math.min(x1, .4); if (xb - xa < .05) return; const za = z0 + (z1 - z0) * (xa - x0) / (x1 - x0 || 1), zb = z0 + (z1 - z0) * (xb - x0) / (x1 - x0 || 1); if (za < 1.5 || zb < 1.5) return; seg(b, xa, za, xb, zb, .06, .03, '#7aa84a'); });
    busy.push({ x: -.1, z: 1.9, r: .45 });
    fill3(b, r, busy, { step: .3, keep: .45, plant: (x, z) => { if (z < .1) fir(b, x, T, z, 1.15, r); else parkTree(b, x, z, 1.2, r); busy.push({ x, z, r: .11 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Rebaño y trasquila (rincón de 3) =====================
  // El rebaño manda: el corral grande de piedra lleno de borregos, la galera abierta donde los trasquiladores
  // cortan la lana sobre la tarima, montones de vellón y los costales llenos; afuera el pastor con su perro y
  // más borregos pastando entre magueyes, el abrevadero, y la casa del pastor junto a la orilla de campo.
  function trasquila3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9560);
    const outer = out3(nb, ['grass', 'grass', 'grass', 'grass', 'field', 'grass']);
    floorBlend(g, T3, outer, 9560, 'grass');
    const busy = [];
    // el corral de piedra
    const cc = [[-.35, .5], [.75, .35], [.95, 1.15], [-.2, 1.45]];
    for (let i = 0; i < 4; i++) { const [x0, z0] = cc[i], [x1, z1] = cc[(i + 1) % 4]; if (i === 1) { seg(b, x0, z0, x0 + (x1 - x0) * .4, z0 + (z1 - z0) * .4, .05, .07, '#9a9488'); seg(b, x0 + (x1 - x0) * .62, z0 + (z1 - z0) * .62, x1, z1, .05, .07, '#9a9488'); } else seg(b, x0, z0, x1, z1, .05, .07, '#9a9488'); }
    b.shape('box', V(.8, T, .73), V(.012, .08, .14), C('#8a6a4a'), { rot: E(0, -.3, 0) }); // la puerta abierta
    b.shape('box', V(.3, T + .001, .95), V(1.05, .008, .8), C('#b8a87a'), { rot: E(0, .1, 0) });
    for (let i = 0; i < 16; i++) { const x = -.2 + r() * 1.05, z = .6 + r() * .75; if (!inT3(x, z, .1) || x + z * .1 > 1.0 + z * .25) continue; sheep(b, x, T, z, r() * 6.28); }
    busy.push({ x: .3, z: .95, r: .7 });
    // la galera de la trasquila (techo sobre postes) con la tarima
    const gx = .25, gz = -.15;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.shape('box', V(gx + sx * .3, T, gz + sz * .17), V(.02, .24, .02), C('#7a5a3a'));
    b.gable(gx, T + .24, gz, .7, .42, .1, C('#a8443a'), 0);
    b.shape('box', V(gx, T, gz), V(.5, .04, .24), C('#a88a62'));
    for (let k = 0; k < 3; k++) { const x = gx - .16 + k * .16; sheep(b, x, T + .04, gz, Math.PI / 2 + k); person(b, x + .04, gz + .07, k + 1, .02); b.shape('ico1', V(x - .05, T + .055, gz - .07), V(.04, .02, .03), C('#f4efe4')); }
    // los costales llenos y el vellón
    for (let k = 0; k < 7; k++) b.shape('cyl6', V(gx + .42 + (k % 4) * .06, T + Math.floor(k / 4) * .09, gz - .1 + (k % 2) * .05), V(.03, .09, .03), C('#e8dcc0'));
    for (let k = 0; k < 3; k++) b.shape('ico1', V(gx - .45 + k * .06, T + .02, gz + .05), V(.05, .035, .045), C('#f6f2e8'));
    busy.push({ x: gx, z: gz, r: .4 }, { x: gx + .5, z: gz, r: .15 });
    // la casa del pastor junto a la orilla de campo (norte) y la parcela de avena
    rowHouses(b, r, busy, .75, -.45, 1.25, -.25, .37, .93, { gable: .8, h: [.13, .16] });
    rows3(.4, .1, .12, (x0, z0, x1, z1) => { if (z0 > -.25 && z1 > -.25) return; const t0 = z0 < -.25 ? 0 : (-.25 - z0) / (z1 - z0), t1 = z1 < -.25 ? 1 : (-.25 - z0) / (z1 - z0); if (t1 - t0 < .1) return; const xa = x0 + (x1 - x0) * t0, za = z0 + (z1 - z0) * t0, xb = x0 + (x1 - x0) * t1, zb = z0 + (z1 - z0) * t1; if (hits(busy, (xa + xb) / 2, (za + zb) / 2)) return; seg(b, xa, za, xb, zb, .05, .03, '#c8b86a'); });
    // el abrevadero, el pastor con el perro y el rebaño afuera
    b.shape('box', V(1.35, T, .7), V(.3, .05, .07), C('#9a9488'), { rot: E(0, .5, 0) }); b.shape('box', V(1.35, T + .045, .7), V(.27, .006, .05), C('#6a9ab8'), { rot: E(0, .5, 0) });
    busy.push({ x: 1.35, z: .7, r: .18 });
    person(b, 1.55, 1.15, 0); b.shape('box', V(1.57, T + .03, 1.15), V(.004, .1, .004), C('#7a5a3a'));
    b.shape('box', V(1.48, T + .012, 1.22), V(.018, .018, .04), C('#3a3a3a'), { rot: E(0, .8, 0) }); b.shape('box', V(1.49, T + .03, 1.245), V(.014, .014, .016), C('#3a3a3a'));
    for (let i = 0; i < 7; i++) { const x = 1.2 + r() * .8, z = .9 + r() * .6; if (!inT3(x, z, .1) || hits(busy, x, z)) continue; sheep(b, x, T, z, r() * 6.28); }
    busy.push({ x: 1.55, z: 1.15, r: .35 });
    gente(b, r, 3, () => [gx + (r() - .5) * .5, gz + .25 + r() * .1]);
    fill3(b, r, busy, { step: .28, keep: .42, plant: (x, z) => { if (r() < .55) maguey(b, x, z, 1.2); else if (r() < .5) parkTree(b, x, z, 1.15, r); else b.shape('ico0', V(x, T, z), V(.04, .03, .035), C('#9a9488')); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Panadería de pan de fiesta (rincón de 3) =====================
  // El pan manda: el horno grande de leña en el patio, humeando, con el panadero metiendo la pala; las mesas
  // largas con charolas de pan de fiesta, conchas y roscas; los repartidores en bicicleta con el canasto en la
  // cabeza; la panadería amarilla con su portal y su vitrina; papel picado y la gente comprando.
  function pan3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9570);
    const outer = out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']);
    floorBlend(g, T3, outer, 9570, 'town');
    const busy = [];
    const PAN = ['#e8b86a', '#d89a4a', '#f2d8a0', '#c8843a'];
    b.shape('box', V(CX3, T, CZ3), V(1.4, .012, 1.15), C('#d8c4a4'), { rot: E(0, .52, 0) });
    // la panadería amarilla con portal, letrero y vitrina, al norte
    const hx = .2, hz = -.2;
    b.shape('box', V(hx, T, hz), V(.85, .3, .26), C('#f6d36b')); b.shape('box', V(hx, T + .3, hz), V(.89, .02, .3), C('#c8553d'));
    arcos(b, hx - .4, hz + .17, hx + .4, hz + .17, 4, .2, '#f6e2a0');
    b.shape('box', V(hx, T + .23, hz + .19), V(.48, .065, .02), C('#fbf6ec')); for (let i = 0; i < 3; i++) b.shape('cyl12', V(hx - .12 + i * .12, T + .23, hz + .202), V(.022, .004, .022), C(PAN[i]), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(hx + .15, T + .04, hz + .14), V(.26, .1, .05), C('#cfe6ee')); for (let k = 0; k < 6; k++) b.shape('oct1', V(hx + .05 + k * .04, T + .1, hz + .14), V(.016, .01, .016), C(PAN[k % 4]));
    busy.push({ x: hx, z: hz, r: .48 });
    // el horno grande de leña humeando, con el panadero y su pala
    const ox = 1.35, oz = .5;
    b.shape('cyl12', V(ox, T, oz), V(.24, .12, .24), C('#a89a86'));
    b.shape('ico2', V(ox, T + .12, oz), V(.22, .17, .22), C(LADRILLO[0]));
    b.shape('box', V(ox - .18, T + .12, oz + .1), V(.08, .07, .02), C('#2a1a12'), { rot: E(0, -1.0, 0) }); b.shape('oct1', V(ox - .2, T + .14, oz + .12), V(.03, .02, .01), C('#f07a1a'));
    b.shape('cyl6', V(ox + .08, T + .25, oz - .08), V(.025, .1, .025), C(LADRILLO[1])); humo(b, r, ox + .08, T + .38, oz - .08, 4);
    person(b, ox - .36, oz + .22, 2); bar(b, V(ox - .33, T + .06, oz + .2), V(ox - .2, T + .13, oz + .12), .005, '#8a6a4a');
    for (let k = 0; k < 9; k++) log(b, ox + .1 + (k % 3) * .035, oz + .32, .5, .12, .014, T + .014 + Math.floor(k / 3) * .026);
    busy.push({ x: ox, z: oz, r: .35 }, { x: ox + .15, z: oz + .3, r: .1 });
    // las mesas largas con pan de fiesta, conchas y roscas
    [[-.2, .45, 0], [.5, .5, 0], [-.05, 1.0, .5], [.6, 1.1, .5], [.15, 1.6, .5]].forEach(([x, z, a], k) => {
      if (!inT3(x, z, .15)) return;
      b.shape('box', V(x, T, z), V(.42, .07, .15), C('#a0703f'), { rot: E(0, -a, 0) });
      const ux = Math.cos(a), uz = Math.sin(a);
      for (let i = 0; i < 5; i++) {
        const t = -.16 + i * .08, px = x + ux * t, pz = z + uz * t, kind = (i + k) % 3;
        if (kind === 0) { b.shape('cyl12', V(px, T + .075, pz), V(.035, .02, .035), C('#c8843a')); for (let j = 0; j < 5; j++) b.shape('ico0', V(px + Math.cos(j * 1.26) * .02, T + .095, pz + Math.sin(j * 1.26) * .02), V(.006, .004, .006), C(['#e84a8a', '#f2c230', '#fbf6ec'][j % 3])); }
        else if (kind === 1) for (let j = 0; j < 2; j++) b.shape('oct1', V(px, T + .085, pz + (j - .5) * .04), V(.018, .012, .018), C(PAN[j + 1]));
        else b.shape('cyl12', V(px, T + .072, pz), V(.03, .01, .03), C('#d89a4a'));
      }
      person(b, x - uz * .13, z + ux * .13, k + 3);
      busy.push({ x, z, r: .25 });
    });
    // los repartidores en bicicleta con el canasto en la cabeza
    for (const [x, z, a] of [[1.65, 1.05, -.6], [-.4, 1.95, .3]]) {
      if (!inT3(x, z, .1)) continue;
      const ux = Math.cos(a), uz = Math.sin(a);
      for (const s of [-1, 1]) b.shape('cyl12', V(x + ux * s * .045, T + .03, z + uz * s * .045), V(.03, .004, .03), C('#2a2a2a'), { rot: E(0, Math.PI / 2 - a, Math.PI / 2) });
      bar(b, V(x - ux * .045, T + .03, z - uz * .045), V(x + ux * .04, T + .06, z + uz * .04), .004, '#c8202a');
      person(b, x, z, 1, .04);
      b.shape('cyl12', V(x, T + .135, z), V(.07, .03, .07), C('#c8a060')); for (let k = 0; k < 5; k++) b.shape('oct1', V(x + Math.cos(k * 1.26) * .035, T + .17, z + Math.sin(k * 1.26) * .035), V(.022, .015, .022), C(PAN[k % 4]));
      busy.push({ x, z, r: .1 });
    }
    // papel picado de lado a lado y la gente comprando
    for (const [x0, z0, x1, z1] of [[-.55, .2, 1.0, .1], [-.45, .78, 1.25, .85], [-.4, 1.35, .95, 1.35]]) { papelPicado(b, x0, z0, x1, z1, T + .33); for (const [x, z] of [[x0, z0], [x1, z1]]) b.shape('box', V(x, T, z), V(.016, .35, .016), C('#8a6a4a')); }
    gente(b, r, 9, () => { const x = -.4 + r() * 1.6, z = .2 + r() * 1.5; return !inT3(x, z, .1) || hits(busy, x, z) ? null : [x, z]; });
    rowHouses(b, r, busy, -.55, 2.3, .35, 2.5, .27, -.96, { gable: .5, h: [.14, .2] });
    rowHouses(b, r, busy, 1.7, .1, 2.25, .55, -.64, .77, { gable: .5, h: [.14, .2] });
    fill3(b, r, busy, { step: .34, keep: .3, plant: (x, z) => { jacaranda(b, x, z, 1.1, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  return {
    tlax_cacaxtla7: { name: 'Cacaxtla · 7', cells: FLOWER7, make: cacaxtla7 },
    tlax_xochitecatl7: { name: 'Xochitécatl · 7', cells: FLOWER7, make: xochitecatl7 },
    tlax_ocotlan7: { name: 'Basílica de Ocotlán · 7', cells: FLOWER7, make: ocotlan7 },
    tlax_sanfrancisco7: { name: 'Ex convento de San Francisco · 7', cells: FLOWER7, make: sanfrancisco7 },
    tlax_plaza7: { name: 'Plaza de la Constitución · 7', cells: FLOWER7, make: plaza7 },
    tlax_sanjose7: { name: 'Parroquia de San José · 7', cells: FLOWER7, make: sanjose7 },
    tlax_toros7: { name: 'Plaza de Toros de Tlaxcala · 7', cells: FLOWER7, make: toros7 },
    tlax_malinche7: { name: 'La Malinche · 7', cells: FLOWER7, make: malinche7 },
    tlax_luciernagas7: { name: 'Santuario de luciérnagas · 7', cells: FLOWER7, make: luciernagas7 },
    tlax_soltepec7: { name: 'Hacienda Soltepec · 7', cells: FLOWER7, make: soltepec7 },
    tlax_atlihuetzia7: { name: 'Cascada de Atlihuetzía · 7', cells: FLOWER7, make: atlihuetzia7 },
    tlax_huamantla7: { name: 'Huamantla: tapetes de aserrín · 7', cells: FLOWER7, make: huamantla7 },
    tlax_tizatlan7: { name: 'Tizatlán · 7', cells: FLOWER7, make: tizatlan7 },
    tlax_tlaxco7: { name: 'Tlaxco · 7', cells: FLOWER7, make: tlaxco7 },
    tlax_sanmiguel7: { name: 'San Miguel del Milagro · 7', cells: FLOWER7, make: sanmiguel7 },
    tlax_cabanas3: { name: 'Bosque con cabañas · 3', cells: T3, make: cabanas3 },
    tlax_telar3: { name: 'Telar de sarapes · 3', cells: T3, make: telar3 },
    tlax_troje3: { name: 'Troje y milpa · 3', cells: T3, make: troje3 },
    tlax_ganaderia3: { name: 'Ganadería de toros · 3', cells: T3, make: ganaderia3 },
    tlax_trasquila3: { name: 'Rebaño y trasquila · 3', cells: T3, make: trasquila3 },
    tlax_pan3: { name: 'Panadería de pan de fiesta · 3', cells: T3, make: pan3 },
  };
}
