// Un solo archivo por estado (1 dic): aquí están todas las joyas y rincones de Querétaro, hechos a mano (joyas
// de 7, rincones de 3). Como los «me encanta» de CDMX: el monumento manda, mucho espacio abierto con gente y poco
// relleno, solo en las orillas. Herramientas comunes en mano-kit.js; lo de grandesModels llega en K.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, barrel, nopal, house, cow, macaw, papelPicado, streetLamp, palm } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste
const SIDE = (...t) => k => t[k];
const TOWN = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const FOREST = SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass');
// cantera rosa de Querétaro (clara, media, oscura)
const CANT = '#e2b496', CANT2 = '#d29e80', CANT3 = '#bf8a6c';
const ROCA = ['#a8987e', '#9a8a72', '#b4a488', '#8c7e68'];
const QRO_CASAS = ['#e8c9a0', '#f2dfb8', '#e2b496', '#f4ead8', '#e8a888', '#f6e0a8', '#d9b48a', '#fbf6ec'];

export function qroPiezas(K) {
  const { T, mesh, floorBlend, person, jacaranda, parkTree, strip } = K;
  const { inF, hits, byMid, outerOf, grove, busyLine, carA, laurel, globero, humo, seg, stall, iglesia, portales, bed,
    calle, parcelas, arcos, T3, inT3, out3, fill3, rows3, cuadra, ahuehuete, gente, organo, mezquite, maguey,
    retablo, atrio, cerro, kiosko, fuente, banca } = manoKit(K);

  // ===================== Acueducto de Querétaro =====================
  // Los arcos mandan: la fila larga de arcos altos y delgados de cantera rosa cruza toda la pieza por el camellón de
  // la calzada, con los coches pasando a los dos lados y por debajo en la calle que lo atraviesa; jacarandas en las
  // banquetas; adelante, el mirador con su barandal y la gente asomada; casas bajitas solo en las orillas.
  function acueducto7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9600);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9600, 'town');
    const busy = [];
    // eje de la calzada (recortado a la huella)
    const A = [-2.7, .25], B = [2.7, -.55], ux = (B[0] - A[0]) / Math.hypot(B[0] - A[0], B[1] - A[1]), uz = (B[1] - A[1]) / Math.hypot(B[0] - A[0], B[1] - A[1]), nx = -uz, nz = ux, ang = Math.atan2(uz, ux);
    let t0 = null, t1 = null; for (let t = 0; t <= 5.6; t += .02) if (inF(A[0] + ux * t, A[1] + uz * t, .12)) { if (t0 === null) t0 = t; t1 = t; }
    const P = (t, o = 0) => [A[0] + ux * t + nx * o, A[1] + uz * t + nz * o];
    // la calzada: banquetas, dos sentidos y el camellón de pasto donde se paran los arcos
    strip(b, ...P(t0), ...P(t1), 1.0, '#e6dccb', T + .001); strip(b, ...P(t0), ...P(t1), .78, '#8f8a80', T + .003); strip(b, ...P(t0), ...P(t1), .16, '#8fbf6a', T + .006);
    for (let t = t0 + .1; t < t1; t += .22) for (const s of [-1, 1]) { const [x, z] = P(t, s * .2); b.shape('box', V(x, T + .009, z), V(.06, .002, .008), C('#f2efe6'), { rot: E(0, -ang, 0) }); }
    busyLine(busy, ...P(t0), ...P(t1), .55);
    // los arcos: pilares con su basa, arco de medio punto y el canal arriba
    const n = 15, ARC = .78;
    arcos(b, ...P(t0 + .05), ...P(t1 - .05), n, ARC, CANT, false, T + .006);
    const sp = (t1 - t0 - .1) / n;
    for (let i = 0; i <= n; i++) { const [x, z] = P(t0 + .05 + sp * i); b.shape('box', V(x, T + .006, z), V(.15, .07, .11), C(CANT3), { rot: E(0, -ang, 0) }); b.shape('box', V(x, T + ARC * .62, z), V(sp * .36, .025, .085), C(CANT2), { rot: E(0, -ang, 0) }); }
    seg(b, ...P(t0 + .05), ...P(t1 - .05), .1, .05, CANT2, T + .006 + ARC);
    seg(b, ...P(t0 + .05), ...P(t1 - .05), .04, .012, '#7fb8c8', T + .006 + ARC + .05);
    // la calle que cruza por debajo de un arco
    const [cx0, cz0] = P(t0 + (t1 - t0) * .62);
    calle(b, busy, cx0 - nx * 2.6, cz0 - nz * 2.6, cx0 + nx * 2.6, cz0 + nz * 2.6, .26);
    for (let i = 0; i < 4; i++) { const o = -1.6 + i * .95; carA(b, cx0 + nx * o + ux * (i % 2 ? .06 : -.06), cz0 + nz * o + uz * (i % 2 ? .06 : -.06), Math.atan2(nz, nx), ['#c8352e', '#fbf6ec', '#3b6e8f', '#f2c230'][i]); }
    // coches en los dos sentidos
    for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, t = t0 + .3 + (i / 12) * (t1 - t0 - .6) + r() * .1, [x, z] = P(t, s * (.2 + (i % 4 > 1 ? .12 : 0))); carA(b, x, z, ang, ['#e9e3d6', '#c8352e', '#3b6e8f', '#5a5a5a', '#f07a3a', '#fbf6ec'][i % 6]); }
    // jacarandas en las banquetas
    for (let t = t0 + .25; t < t1 - .1; t += .42) for (const s of [-1, 1]) { const [x, z] = P(t + (s > 0 ? .2 : 0), s * .56); if (!inF(x, z, .1) || hits(busy, x, z, -.35)) continue; jacaranda(b, x, z, 1.15, r); busy.push({ x, z, r: .12 }); }
    // el mirador adelante: explanada con barandal y la gente viendo los arcos
    const mx = -.55, mz = 1.15;
    b.shape('cyl12', V(mx, T, mz), V(.62, .03, .42), C('#e8dcc4')); b.shape('cyl12', V(mx, T + .002, mz), V(.56, .032, .36), C('#efe6d4'));
    for (let i = 0; i < 13; i++) { const a = -2.8 + i * .2, x = mx + Math.cos(a) * .58, z = mz + Math.sin(a) * .39; b.shape('box', V(x, T + .03, z), V(.012, .07, .012), C(CANT2)); }
    bar(b, V(mx - .55, T + .1, mz - .12), V(mx + .55, T + .1, mz - .12), .008, CANT2);
    for (let i = 0; i < 10; i++) person(b, mx - .45 + i * .1, mz - .05 + (i % 3) * .07, i, .03);
    globero(b, r, mx + .4, mz + .2); streetLamp(b, mx - .5, T, mz + .25); streetLamp(b, mx + .5, T, mz + .25);
    busy.push({ x: mx, z: mz, r: .62 });
    // jardín de atrás con bancas y paseantes
    const jx = .7, jz = -1.4;
    bed(b, jx, jz, .7, .32, .1); for (const [dx, dz] of [[-.25, 0], [.25, .03]]) laurel(b, jx + dx, jz + dz, 1.2, r); for (let i = 0; i < 3; i++) banca(b, jx - .3 + i * .3, jz + .26, .1);
    busy.push({ x: jx, z: jz, r: .45 });
    gente(b, r, 14, () => { const s = r() < .5 ? -1 : 1, [x, z] = P(t0 + .3 + r() * (t1 - t0 - .6), s * .44); return inF(x, z, .05) ? [x, z] : null; });
    // casas bajitas solo en las orillas
    grove(b, r, busy, { step: .27, keep: .75, m: .08, test: (x, z) => Math.hypot(x, z) > 1.75, plant: (x, z) => { cuadra(b, r, x, z, Math.atan2(-x, -z), QRO_CASAS); busy.push({ x, z, r: .13 }); } });
    grove(b, r, busy, { step: .3, keep: .5, plant: (x, z) => { if (r() < .5) jacaranda(b, x, z, 1, r); else laurel(b, x, z, 1, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Peña de Bernal =====================
  // La peña manda: el monolito gigante atrás, de roca gris dorada con matorral en las faldas y gente subiendo por
  // la vereda; enfrente, el pueblo mágico: el templo de San Sebastián, El Castillo con su reloj, las calles con
  // casas de colores, los puestos de gorditas y artesanías; órganos, mezquites y magueyes al pie de la peña.
  function bernal7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9610);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('grass', 'town', 'desert', 'grass', 'town', 'grass')(k)), 9610, byMid((x, z) => z < -.5 ? 'desert' : 'town'));
    const busy = [];
    // la peña: bloques redondeados apilados que se adelgazan, un poco cargada al oriente
    const px = .15, pz = -1.2, PR = ['#a49a8a', '#b4a894', '#958b7c', '#c0b49c', '#8a8274'];
    // las faldas: lomas de roca y matorral
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, d = .75 + r() * .3, x = px + Math.cos(a) * d, z = pz + Math.sin(a) * d * .8; if (!inF(x, z, .05)) continue; b.shape('ico1', V(x, T + .02, z), V(.32 + r() * .12, .14 + r() * .08, .26), C(PR[i % 5]), { rot: E(0, r() * 3, 0) }); }
    let y = T - .02, w = 1.0;
    const capas = [];
    for (let k = 0; k < 13; k++) { const hh = .19 + r() * .03, lx = px + Math.sin(k * .7) * .05 + k * .012, lz = pz + Math.cos(k * .9) * .03; b.shape('ico1', V(lx, y + hh * .5, lz), V(w * (.96 + r() * .08), hh * .8, w * .78), C(PR[k % 5]), { rot: E(0, r() * 3, 0) }); capas.push([lx, y, lz, w]); y += hh * .9; w *= k < 6 ? .93 : .84; }
    b.shape('ico1', V(px + .2, y + .04, pz), V(w * .9, .12, w * .7), C(PR[1]));
    // matorral pegado a las faldas
    for (let i = 0; i < 30; i++) { const c = capas[Math.floor(r() * 5)], a = r() * 6.283; b.shape('oct1', V(c[0] + Math.cos(a) * c[3] * .9, c[1] + .1, c[2] + Math.sin(a) * c[3] * .7), V(.05, .03, .05), C(['#7a9a4a', '#8aa252', '#6f8a44'][i % 3])); }
    // los que suben por la vereda (de frente)
    for (let k = 0; k < 6; k++) { const c = capas[k], s = k % 2 ? 1 : -1; person(b, c[0] + s * c[3] * .22, c[2] + c[3] * .36, k, c[1] - T + .1); }
    busy.push({ x: px, z: pz, r: 1.05 });
    // la calle principal de frente y la que sube a la peña
    calle(b, busy, -2.5, .75, 2.5, .55, .2);
    calle(b, busy, .05, 2.4, .1, -.1, .16);
    // el templo de San Sebastián
    const door = iglesia(b, -.85, .05, { w: .3, l: .62, h: .3, th: .66, towers: 1, col: '#ece0c8', front: '#e8c89c', trim: '#d0a878', dome: '#d8b070', r });
    busy.push({ x: -.85, z: .05, r: .42 });
    gente(b, r, 6, () => [door[0] + (r() - .5) * .3, door[1] + r() * .15]);
    // El Castillo: la torre del reloj con almenas
    const kx = .9, kz = .05;
    b.shape('box', V(kx, T, kz), V(.42, .22, .32), C('#ecd6b4')); for (let i = 0; i < 5; i++) b.shape('box', V(kx - .17 + i * .085, T + .22, kz + .15), V(.04, .04, .02), C('#ecd6b4'));
    b.shape('box', V(kx + .08, T, kz - .02), V(.18, .62, .18), C('#e6ccaa'));
    b.shape('cyl12', V(kx + .08, T + .5, kz + .072), V(.055, .008, .055), C('#fbfaf4'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(kx + .08, T + .5, kz + .08), V(.004, .04, .004), C('#1a1a1a'));
    for (let i = 0; i < 4; i++) for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) b.shape('box', V(kx + .08 + ox * .075 + oz * (i - 1.5) * .045, T + .62, kz - .02 + oz * .075 + ox * (i - 1.5) * .045), V(.03, .04, .03), C('#e6ccaa'));
    b.shape('box', V(kx + .08, T, kz + .092), V(.06, .1, .004), C('#5a3a2a'));
    busy.push({ x: kx, z: kz, r: .3 });
    // casas de colores alineadas a la calle
    const COL = ['#e8a86a', '#f2d68a', '#e88a7a', '#a6c9d8', '#f4ead8', '#c8d89a'];
    for (const s of [-1, 1]) for (let x = -2.2; x < 2.3; x += .26) { const z = .65 - x * .04 + s * .27; if (Math.abs(x - .07) < .2 || !inF(x, z, .08) || hits(busy, x, z, -.03)) continue; house(b, x, T, z, .22, .16, .13 + r() * .06, COL[Math.floor(r() * 6)], s < 0 ? Math.PI : 0, r, r() < .5 ? 'gable' : false); busy.push({ x, z, r: .1 }); }
    // puestos de gorditas y artesanías en la calle que sube
    for (let i = 0; i < 5; i++) { const z = 1.05 + i * .26, s = i % 2 ? 1 : -1; stall(b, .07 + s * .2, z, Math.PI / 2, ['#e84a8a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a'][i]); person(b, .07 + s * .1, z + .05, i); }
    gente(b, r, 12, () => { const x = -2 + r() * 4, z = .62 - x * .04 + (r() - .5) * .12; return inF(x, z, .05) ? [x, z] : null; });
    // al pie de la peña: semidesierto
    grove(b, r, busy, { step: .2, keep: .55, test: (x, z) => z < .2, plant: (x, z) => { const t = r(); if (t < .35) organo(b, r, x, z, 1.5); else if (t < .6) mezquite(b, r, x, z, 1.3); else if (t < .85) agave(b, x, T, z, 1.6, r); else barrel(b, x, T, z, 1.2, r); busy.push({ x, z, r: .07 }); } });
    grove(b, r, busy, { step: .3, keep: .45, test: (x, z) => z > 1.3, plant: (x, z) => { if (r() < .6) house(b, x, T, z, .2, .15, .12, COL[Math.floor(r() * 6)], Math.atan2(-x, .6 - z), r, 'gable'); else parkTree(b, x, z, 1, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Misión de Jalpan =====================
  // La misión manda: la fachada barroca ocre y naranja llena de follaje, estípites y santos, con su torre de dos
  // cuerpos; el atrio con la barda almenada, las capillas posas y la cruz; la gente de la fiesta en el atrio; la
  // sierra boscosa alrededor, con pinos y encinos, y unas casitas en la orilla del pueblo.
  function jalpan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9620);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => FOREST(k)), 9620, byMid((x, z) => Math.abs(x) < 1.3 && z > -1.7 ? 'grass' : 'forest'));
    const busy = [];
    const MX = 0, MZ = -.75, W = .62, L = 1.15, H = .5;
    iglesia(b, MX, MZ, { w: W, l: L, h: H, th: 1.02, tw: .2, towers: 1, col: '#ecc88e', front: '#e8a058', trim: '#f2d8a8', dome: '#ecc88e', roof: '#e0c8a0', r });
    retablo(b, r, MX, MZ, { w: W, l: L, h: H, relief: '#f4dcae', leaf: '#86a04a', accent: '#c8432e' });
    busy.push({ x: MX, z: MZ, r: .75 });
    // el atrio con su barda, posas y cruz
    atrio(b, busy, -1.05, -.05, 1.05, 1.55, '#ecd8b4');
    b.shape('box', V(0, T - .004, .75), V(2.05, .012, 1.55), C('#e2d2b0'));
    // la fiesta: danzantes en círculo, la banda y la gente
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; person(b, -.45 + Math.cos(a) * .22, .7 + Math.sin(a) * .16, i); }
    for (let i = 0; i < 5; i++) person(b, .45 + i * .07, .45 + (i % 2) * .06, i + 2);
    papelPicado(b, -1, .05, 1, .05, T + .32); papelPicado(b, -1, .05, -.2, -.15, T + .36); papelPicado(b, 1, .05, .2, -.15, T + .36);
    gente(b, r, 12, () => { const x = -.9 + r() * 1.8, z = .15 + r() * 1.3; return hits(busy, x, z) ? null : [x, z]; });
    // la sierra: pinos y encinos por todas partes fuera del atrio, unas casitas de teja en la orilla
    grove(b, r, busy, { step: .21, keep: .78, test: (x, z) => !(Math.abs(x) < 1.15 && z > -.15 && z < 1.7), plant: (x, z) => { const t = r(); if (t < .55) fir(b, x, T, z, 1.0 + r() * .35, r); else if (t < .9) parkTree(b, x, z, 1.05 + r() * .25, r); else house(b, x, T, z, .2, .15, .12, '#f4ead8', Math.atan2(-x, -z), r, 'gable'); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Templo de Santa Rosa de Viterbo =====================
  // El templo manda, de costado como se ve desde la calle: la nave larga de cantera con los contrafuertes de
  // volutas gigantes (los roleos), las dos portadas gemelas, la torre con el reloj y la cúpula de azulejo; enfrente
  // el jardín con fuente, bancas y gente; casas bajas en las orillas.
  function santarosa7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9630);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9630, 'town');
    const busy = [];
    const MX = -.05, MZ = -.65, W = .5, L = 1.7, H = .55, COL = '#e4b484', COL2 = '#cf9a6a';
    // la plancha empedrada de la calle y el atrio
    b.shape('box', V(0, T - .004, -.05), V(3.6, .012, .7), C('#ddd2bf'));
    // la nave de costado (fachada principal al oriente)
    iglesia(b, MX, MZ, { rot: Math.PI / 2, w: W, l: L, h: H, th: 1.1, tw: .2, towers: 1, col: COL, front: COL2, trim: '#f2d8b0', dome: '#e8b860', tiles: ['#2f8f6a', '#f2c230', '#1f5f9a', '#fbf6ec'], roof: '#e0c8a8', r });
    const zf = MZ + W / 2; // el muro que mira a la calle
    // los contrafuertes con roleos: pilar, voluta grande abajo y chica arriba, y el talud entre las dos
    for (const x of [MX - .72, MX - .36, MX + .36, MX + .72]) {
      b.shape('box', V(x, T, zf + .05), V(.09, H * 1.05, .1), C(COL2));
      b.shape('cyl12', V(x - .045, T + .16, zf + .2), V(.12, .09, .12), C(COL), { rot: E(0, 0, Math.PI / 2) });
      b.shape('cyl12', V(x - .046, T + .16, zf + .2), V(.06, .092, .06), C(COL2), { rot: E(0, 0, Math.PI / 2) });
      b.shape('box', V(x, T + .2, zf + .12), V(.08, .42, .09), C(COL), { rot: E(-.5, 0, 0) });
      b.shape('cyl12', V(x - .04, T + H * .92, zf + .09), V(.07, .08, .07), C(COL), { rot: E(0, 0, Math.PI / 2) });
      b.shape('cyl12', V(x - .041, T + H * .92, zf + .09), V(.035, .082, .035), C(COL2), { rot: E(0, 0, Math.PI / 2) });
      b.shape('cone4', V(x, T + H * 1.05, zf + .05), V(.05, .12, .05), C(COL2));
      busy.push({ x, z: zf + .2, r: .14 });
    }
    // las dos portadas gemelas con su puerta y nicho
    for (const x of [MX - .54, MX + .54]) {
      b.shape('box', V(x, T, zf + .02), V(.26, H * .92, .04), C('#f0d4a8'));
      b.shape('box', V(x, T, zf + .045), V(.1, .2, .006), C('#4a3428')); b.shape('cyl12', V(x, T + .2, zf + .045), V(.05, .006, .05), C('#4a3428'), { rot: E(Math.PI / 2, 0, 0) });
      b.shape('box', V(x, T + .32, zf + .045), V(.06, .09, .006), C('#5a3a2a')); b.shape('cyl6', V(x, T + .33, zf + .05), V(.012, .06, .012), C('#f6efe0'));
      for (const s of [-1, 1]) b.shape('box', V(x + s * .1, T, zf + .05), V(.025, H * .85, .02), C(COL2));
    }
    // el reloj en la torre (lado de la calle)
    const tx = MX + L / 2 - .14, tz = MZ - W / 2 - .03;
    b.shape('cyl12', V(tx, T + 1.1 * .7, tz + .105), V(.06, .008, .06), C('#fbfaf4'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(tx, T + 1.1 * .7 - .005, tz + .11), V(.004, .04, .004), C('#1a1a1a'));
    busy.push({ x: MX, z: MZ, r: 1.0 }, { x: MX + .7, z: MZ, r: .4 }, { x: MX - .7, z: MZ, r: .4 });
    // el jardín de enfrente
    const jz = 1.1;
    b.shape('box', V(0, T - .002, jz), V(2.6, .016, 1.0), C('#e8dfcc'));
    for (const [x, z] of [[-.85, jz - .1], [.85, jz - .1], [-.4, jz + .3], [.4, jz + .3]]) { bed(b, x, z, .38, .26); laurel(b, x, z, 1.15, r); busy.push({ x, z, r: .22 }); }
    fuente(b, 0, jz - .05, 1.1); busy.push({ x: 0, z: jz - .05, r: .28 });
    for (let i = 0; i < 6; i++) banca(b, -1.1 + i * .44, jz + .48, 0);
    gente(b, r, 16, () => { const x = -1.5 + r() * 3, z = -.25 + r() * 1.7; return hits(busy, x, z) ? null : [x, z]; });
    globero(b, r, .55, .3);
    // casas bajas en las orillas y árboles
    grove(b, r, busy, { step: .27, keep: .75, m: .08, test: (x, z) => z > 1.75 || z < -1.55 || Math.abs(x) > 1.75, plant: (x, z) => { cuadra(b, r, x, z, Math.atan2(-x, -z), QRO_CASAS); busy.push({ x, z, r: .13 }); } });
    grove(b, r, busy, { step: .32, keep: .4, plant: (x, z) => { jacaranda(b, x, z, 1, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cerro de las Campanas =====================
  // La estatua manda: la figura gigante de Juárez, de piedra, arriba del cerro sobre su basamento escalonado; la
  // escalinata sube de frente; en la ladera, la capilla de los Mexicanos; el parque con veredas, árboles y gente
  // paseando; la ciudad bajita solo en las orillas.
  function campanas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9640);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9640, byMid((x, z) => Math.hypot(x, z + .3) < 1.9 ? 'grass' : 'town'));
    const busy = [];
    const HX = 0, HZ = -.35;
    const hy = cerro(b, HX, HZ, 1.75, 6, .085, ['#86ac5a', '#7ea454', '#8ab35e', '#7a9e50', '#84a858', '#8fb862'], .92);
    // la escalinata de frente, de la calle a la cima
    for (let i = 0; i < 7; i++) { const z = HZ + 1.62 - i * .19; b.shape('box', V(HX, T - .01, z), V(.26, hy(HX, z) + .03, .2), C(i % 2 ? '#e2d6be' : '#d8ccb2')); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = HZ + 1.55 - i * .19; streetLamp(b, HX + s * .17, T + hy(HX + s * .17, z), z); i++; }
    // la cima: explanada, basamento escalonado y la estatua
    const Y = T + hy(HX, HZ);
    b.shape('cyl12', V(HX, Y - .01, HZ), V(.5, .02, .46), C('#e6dcc8'));
    b.shape('box', V(HX, Y, HZ - .1), V(.52, .08, .42), C('#bdb5a8')); b.shape('box', V(HX, Y + .08, HZ - .1), V(.4, .08, .32), C('#b2aa9c')); b.shape('box', V(HX, Y + .16, HZ - .1), V(.28, .14, .22), C('#a8a092'));
    const SY = Y + .3, ST = '#9a9388', ST2 = '#8a8378';
    b.shape('box', V(HX - .045, SY, HZ - .1), V(.07, .22, .09), C(ST2)); b.shape('box', V(HX + .045, SY, HZ - .1), V(.07, .22, .09), C(ST2)); // piernas
    b.shape('frustum4', V(HX, SY + .14, HZ - .1), V(.24, .3, .16), C(ST)); // levita
    b.shape('box', V(HX, SY + .44, HZ - .1), V(.2, .1, .13), C(ST)); // hombros
    b.shape('box', V(HX - .12, SY + .22, HZ - .07), V(.06, .25, .07), C(ST2), { rot: E(0, 0, .12) }); b.shape('box', V(HX + .12, SY + .22, HZ - .07), V(.06, .25, .07), C(ST2), { rot: E(-.2, 0, -.12) });
    b.shape('box', V(HX, SY + .54, HZ - .1), V(.11, .14, .11), C(ST)); b.shape('box', V(HX, SY + .66, HZ - .1), V(.115, .04, .115), C(ST2)); // cabeza y pelo
    b.shape('box', V(HX, SY + .2, HZ - .015), V(.03, .22, .006), C(ST2)); // botonadura
    busy.push({ x: HX, z: HZ, r: .5 });
    for (let i = 0; i < 9; i++) { const a = .3 + i / 9 * 2.6; person(b, HX + Math.cos(a) * .4, HZ + Math.sin(a) * .36, i, Y - T); }
    // la capilla neogótica en la ladera
    const kx = -1.05, kz = -.95, ky = T + hy(kx, kz);
    b.shape('box', V(kx, ky - .04, kz), V(.24, .2, .38), C('#ece4d4'), { rot: E(0, .3, 0) }); b.gable(kx, ky + .16, kz, .26, .4, .13, C('#8a8a8e'), .3);
    b.shape('box', V(kx + .06, ky - .04, kz + .17), V(.08, .34, .08), C('#ece4d4'), { rot: E(0, .3, 0) }); b.shape('cone4', V(kx + .06, ky + .3, kz + .17), V(.07, .16, .07), C('#8a8a8e'), { rot: E(0, .3 + .785, 0) });
    b.shape('box', V(kx + .085, ky - .04, kz + .2), V(.04, .1, .004), C('#5a3a2a'), { rot: E(0, .3, 0) });
    busy.push({ x: kx, z: kz, r: .3 });
    // veredas, árboles y gente en el cerro
    grove(b, r, busy, { step: .24, keep: .55, test: (x, z) => Math.hypot(x - HX, (z - HZ) / .92) < 1.6 && Math.hypot(x - HX, z - HZ) > .55 && Math.abs(x - HX) > .2, plant: (x, z) => { tree(b, x, T + hy(x, z), z, 1.6 + r() * .35, r, r() < .45 ? '#9a7fc8' : undefined); busy.push({ x, z, r: .08 }); } });
    gente(b, r, 12, () => { const a = r() * 6.283, d = .7 + r() * .8, x = HX + Math.cos(a) * d, z = HZ + Math.sin(a) * d * .92; return hits(busy, x, z) ? null : [x, z, hy(x, z)]; });
    // la ciudad bajita en las orillas
    grove(b, r, busy, { step: .27, keep: .7, m: .08, test: (x, z) => Math.hypot(x - HX, (z - HZ) / .92) > 1.85, plant: (x, z) => { cuadra(b, r, x, z, Math.atan2(HX - x, HZ - z), QRO_CASAS); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Teatro de la República =====================
  // El teatro manda: la fachada neoclásica de dos pisos, crema con cantera, las puertas en arco abajo, el balcón
  // corrido con su barandal de hierro, las pilastras, la cornisa y la bandera arriba (aquí se firmó la Constitución
  // de 1917); enfrente la calle empedrada con faroles, la calandria y la gente; el jardín de laureles al frente.
  function teatro7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9650);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9650, 'town');
    const busy = [];
    const X = 0, Z = -.75, W = 2.0, D = .9, H1 = .34, H2 = .32, CR = '#f2e4c2', CA = '#d8b48a', FZ = Z + D / 2;
    // el edificio
    b.shape('box', V(X, T, Z), V(W, H1 + H2, D), C(CR));
    b.shape('box', V(X, T, FZ + .005), V(W + .02, .05, .03), C(CA)); // zócalo de cantera
    b.shape('box', V(X, T + H1, FZ + .01), V(W + .02, .03, .04), C(CA)); // entrepiso
    b.shape('box', V(X, T + H1 + H2, Z), V(W + .06, .04, D + .06), C(CA)); // cornisa
    b.shape('box', V(X, T + H1 + H2 + .04, Z + .1), V(W * .9, .08, D * .7), C('#e6d6b6')); // pretil
    b.shape('box', V(X, T + H1 + H2 + .04, FZ + .005), V(W * .55, .13, .03), C(CR)); // ático
    b.shape('box', V(X, T + H1 + H2 + .08, FZ + .022), V(W * .45, .04, .006), C('#e8d8b0'));
    for (let i = 0; i < 18; i++) b.shape('box', V(X - W * .2 + i * W * .4 / 17, T + H1 + H2 + .095, FZ + .026), V(.022, .012, .003), C('#5a4a3a'));
    // pilastras de los dos pisos
    const N = 7;
    for (let i = 0; i <= N; i++) { const x = X - W / 2 + .06 + i * (W - .12) / N; b.shape('box', V(x, T, FZ + .012), V(.06, H1 + H2, .03), C(CA)); b.shape('box', V(x, T + H1 + H2 - .04, FZ + .02), V(.08, .04, .035), C(CA)); }
    // abajo: puertas en arco; arriba: ventanales con balcón
    for (let i = 0; i < N; i++) {
      const x = X - W / 2 + .06 + (i + .5) * (W - .12) / N;
      b.shape('box', V(x, T + .04, FZ + .003), V(.11, .2, .006), C('#4a3428')); b.shape('cyl12', V(x, T + .24, FZ + .003), V(.055, .006, .055), C('#4a3428'), { rot: E(Math.PI / 2, 0, 0) });
      b.shape('box', V(x, T + H1 + .06, FZ + .003), V(.1, .19, .006), C('#5f7385')); b.shape('box', V(x, T + H1 + .26, FZ + .01), V(.13, .025, .02), C(CA));
    }
    b.shape('box', V(X, T + H1 + .02, FZ + .06), V(W - .1, .015, .1), C(CA)); // el balcón corrido
    bar(b, V(X - W / 2 + .05, T + H1 + .08, FZ + .11), V(X + W / 2 - .05, T + H1 + .08, FZ + .11), .006, '#2a2a2a');
    for (let i = 0; i < 40; i++) b.shape('box', V(X - W / 2 + .06 + i * (W - .12) / 39, T + H1 + .03, FZ + .11), V(.004, .05, .004), C('#2a2a2a'));
    // la bandera
    b.shape('box', V(X, T + H1 + H2 + .17, FZ - .02), V(.012, .5, .012), C('#d8d8d8'));
    for (let i = 0; i < 3; i++) b.shape('box', V(X + .08 + i * .08, T + H1 + H2 + .5, FZ - .02), V(.08, .14, .006), C(['#1f7a46', '#fbfaf4', '#c8352e'][i]), { sway: .3 });
    b.shape('oct1', V(X + .16, T + H1 + H2 + .57, FZ - .015), V(.012, .012, .004), C('#8a6a3a'));
    busy.push({ x: X, z: Z, r: .05 }); busyLine(busy, X - W / 2, Z, X + W / 2, Z, .5);
    // la calle empedrada con faroles y la calandria
    const SZ = FZ + .32;
    strip(b, -2.6, SZ, 2.6, SZ, .5, '#cfc4b0', T + .001); strip(b, -2.6, SZ, 2.6, SZ, .3, '#9a8f80', T + .003);
    for (let x = -.9; x <= .95; x += .45) streetLamp(b, x, T, FZ + .1);
    const kx = .55;
    cow(b, kx + .14, T, SZ, Math.PI / 2, r, true); b.shape('box', V(kx, T + .03, SZ), V(.13, .07, .07), C('#2a2a2a')); b.shape('box', V(kx - .02, T + .1, SZ), V(.09, .01, .08), C('#3a3a3a'));
    for (const s of [-1, 1]) b.shape('cyl12', V(kx - .03, T + .03, SZ + s * .04), V(.03, .006, .03), C('#c8352e'), { rot: E(Math.PI / 2, 0, 0) });
    carA(b, -1.2, SZ + .05, 0, '#fbf6ec');
    busyLine(busy, -2.6, SZ, 2.6, SZ, .2);
    gente(b, r, 14, () => { const x = -1.2 + r() * 2.4, z = FZ + .05 + r() * .12; return [x, z]; });
    // el jardín de enfrente: laureles, bancas, boleros y paseantes
    const JZ = 1.25;
    b.shape('box', V(0, T - .002, JZ), V(2.8, .016, 1.1), C('#e8dfcc'));
    for (const [x, z] of [[-1.1, JZ - .15], [-.4, JZ + .2], [.4, JZ - .15], [1.1, JZ + .2]]) { bed(b, x, z, .4, .28); laurel(b, x, z, 1.25, r); busy.push({ x, z, r: .24 }); }
    for (let i = 0; i < 5; i++) banca(b, -1 + i * .5, JZ + .55, 0);
    gente(b, r, 14, () => { const x = -1.4 + r() * 2.8, z = JZ - .45 + r() * 1; return hits(busy, x, z) ? null : [x, z]; });
    globero(b, r, -.75, JZ + .1);
    // casas de cantera a los lados y atrás
    grove(b, r, busy, { step: .27, keep: .75, m: .08, test: (x, z) => Math.abs(x) > 1.15 || z < -1.35 || z > 1.9, plant: (x, z) => { cuadra(b, r, x, z, Math.atan2(-x, -z), QRO_CASAS); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Jardín Zenea y San Francisco =====================
  // El jardín manda, con el templo detrás: el cuadro de laureles enormes con sus andadores, la fuente de Hebe al
  // centro y el kiosko de hierro; bancas, boleros, globeros y mucha gente; atrás, el templo de San Francisco de
  // cantera rosa con su torre y la cúpula de azulejo verde y amarillo; portales en las orillas.
  function zenea7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9660);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9660, 'town');
    const busy = [];
    // el templo atrás
    const door = iglesia(b, -.2, -1.45, { w: .5, l: .95, h: .45, th: .98, tw: .18, towers: 1, col: CANT, front: CANT2, trim: '#f0d0b4', dome: '#e8c060', tiles: ['#2f8f6a', '#f2c230', '#2f8f6a', '#fbf6ec'], roof: '#e8d0b8', r });
    busy.push({ x: -.2, z: -1.45, r: .6 });
    b.shape('box', V(-.2, T - .002, door[1] + .15), V(.9, .016, .4), C('#e2d6c2'));
    // el jardín: cuadro con andadores en cruz y en diagonal
    const JX = .1, JZ = .55, S = 1.5;
    b.shape('box', V(JX, T - .004, JZ), V(S * 2 + .1, .014, S * 1.7 + .1), C('#e8dfcc'));
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = JX + sx * S * .5, z = JZ + sz * S * .43;
      bed(b, x, z, S * .78, S * .62);
      for (const [dx, dz] of [[-.22, -.15], [.22, .15], [.2, -.17], [-.2, .17]]) if (r() < .85) laurel(b, x + dx, z + dz, 1.45, r);
      busy.push({ x, z, r: .55 });
    }
    // la fuente de Hebe al centro
    fuente(b, JX, JZ, 1.25);
    b.shape('cyl6', V(JX, T + .2, JZ), V(.022, .1, .022), C('#f2efe8')); b.shape('oct1', V(JX, T + .32, JZ), V(.02, .02, .02), C('#f2efe8')); b.shape('box', V(JX + .02, T + .3, JZ), V(.012, .05, .012), C('#f2efe8'), { rot: E(0, 0, -.6) });
    busy.push({ x: JX, z: JZ, r: .3 });
    // el kiosko en la orilla del jardín
    kiosko(b, JX + 1.25, JZ - .9, 1.05); busy.push({ x: JX + 1.25, z: JZ - .9, r: .32 });
    for (let i = 0; i < 4; i++) person(b, JX + 1.25 + Math.cos(i * 1.6) * .1, JZ - .9 + Math.sin(i * 1.6) * .1, i, .08);
    // bancas, boleros y gente por los andadores
    for (let i = 0; i < 4; i++) { banca(b, JX - .35 + i * .23, JZ + .28, 0); banca(b, JX - .35 + i * .23, JZ - .28, 0); }
    for (let i = 0; i < 3; i++) { b.shape('box', V(JX - .8 + i * .12, T, JZ - .02), V(.05, .05, .04), C('#6a4030')); person(b, JX - .8 + i * .12, JZ + .04, i); }
    globero(b, r, JX + .45, JZ + .05); globero(b, r, JX - .5, JZ + .75);
    gente(b, r, 26, () => { const x = JX - 1.4 + r() * 2.8, z = JZ - 1.15 + r() * 2.3; return hits(busy, x, z) ? null : [x, z]; });
    // portales en las orillas y casas
    portales(b, r, busy, -2.4, 1.85, -.6, 2.3, .25, -1, QRO_CASAS);
    grove(b, r, busy, { step: .27, keep: .75, m: .08, test: (x, z) => Math.hypot(x - JX, (z - JZ) * 1.15) > 1.75, plant: (x, z) => { cuadra(b, r, x, z, Math.atan2(JX - x, JZ - z), QRO_CASAS); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Sótano del Barro =====================
  // El sótano manda: el hoyo gigante y negro en lo alto de la sierra, con las paredes de roca que caen derechas y el
  // bosquecito del fondo; las guacamayas verdes salen volando en círculos (se mueven); en la orilla, el mirador de
  // madera con los visitantes; la sierra cubierta de pinos y encinos alrededor.
  function sotano7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9670);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => FOREST(k)), 9670, 'forest');
    const busy = [];
    const HX = 0, HZ = -.25, RIN = .85, TOP = .62;
    const alto = (x, z) => { const d = Math.hypot(x - HX, z - HZ); return d < RIN ? 0 : Math.max(0, TOP - Math.max(0, d - RIN - .25) * .42); };
    // el cerro: columnas de tierra y roca con el pasto arriba
    for (let x = -2.5; x < 2.6; x += .24) for (let z = -2.6; z < 2.6; z += .24) {
      const px = x + (r() - .5) * .04, pz = z + (r() - .5) * .04, d = Math.hypot(px - HX, pz - HZ), h = alto(px, pz);
      if (!inF(px, pz, .06) || d < RIN + .08 || h < .05) continue;
      b.shape('box', V(px, T - .02, pz), V(.26, h, .26), C(ROCA[Math.floor(r() * 4)]));
      b.shape('box', V(px, T - .02 + h, pz), V(.25, .018, .25), C(['#6f9a48', '#77a04c', '#68924a'][Math.floor(r() * 3)]));
    }
    // la pared del hoyo: anillo de roca que cae derecho, más oscura abajo
    for (let i = 0; i < 30; i++) {
      const a = i / 30 * 6.283, x = HX + Math.cos(a) * (RIN + .03), z = HZ + Math.sin(a) * (RIN + .03);
      b.shape('box', V(x, T - .02, z), V(.2, TOP * .55, .1), C('#4a3e34'), { rot: E(0, -a + Math.PI / 2, 0) });
      b.shape('box', V(x, T - .02 + TOP * .55, z), V(.2, TOP * .45 + .02, .1), C(['#7a6a58', '#6a5c4c', '#857462'][i % 3]), { rot: E(0, -a + Math.PI / 2, 0) });
      if (i % 3 === 0) b.shape('oct1', V(x, T + TOP * (.3 + r() * .5), z), V(.05, .04, .03), C('#5f8a44'), { rot: E(0, -a, 0) });
    }
    // el fondo: negro con el bosquecito chiquito allá abajo
    b.shape('cyl12', V(HX, T - .01, HZ), V(RIN + .02, .02, RIN + .02), C('#1c1814'));
    { const o = b.role; b.role = 3; for (let i = 0; i < 18; i++) { const a = r() * 6.283, d = r() * RIN * .7; b.shape('oct1', V(HX + Math.cos(a) * d, T + .02, HZ + Math.sin(a) * d), V(.05, .03, .05), C(['#2a3a26', '#30422c', '#26341f'][i % 3])); } b.role = o; }
    // el mirador de madera en la orilla de enfrente
    const ma = 1.25, mx = HX + Math.cos(ma) * (RIN + .2), mz = HZ + Math.sin(ma) * (RIN + .2), my = T - .02 + alto(mx, mz + .3);
    b.shape('box', V(mx, my, mz), V(.5, .03, .32), C('#9a6a40'), { rot: E(0, -.25, 0) });
    bar(b, V(mx - .24, my + .1, mz - .14), V(mx + .2, my + .1, mz - .2), .006, '#5a4430');
    for (let i = 0; i < 7; i++) person(b, mx - .2 + i * .065, mz - .06 + (i % 2) * .08, i, my - T + .03);
    busy.push({ x: mx, z: mz, r: .32 });
    // la sierra: pinos y encinos encima del cerro
    grove(b, r, busy, { step: .2, keep: .64, test: (x, z) => Math.hypot(x - HX, z - HZ) > RIN + .2, plant: (x, z) => { const y = T - .02 + alto(x, z) + .015; if (r() < .6) fir(b, x, y, z, 1.0 + r() * .35, r); else tree(b, x, y, z, 1.7 + r() * .4, r, '#5f8a48'); busy.push({ x, z, r: .07 }); } });
    g.add(mesh(b));
    // las guacamayas verdes dando vueltas dentro del hoyo
    const mb = new Builder(), mr = rnd(9671);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, d = .25 + (i % 3) * .2, y = .15 + (i % 4) * .2; mb.shape('cone4', V(Math.cos(a) * d, y, Math.sin(a) * d), V(.014, .05, .014), C(i % 2 ? '#3fa04a' : '#4cb050'), { rot: E(Math.PI / 2, -a, 0) }); mb.shape('box', V(Math.cos(a) * d, y + .01, Math.sin(a) * d), V(.09, .004, .025), C('#2f8a3a'), { rot: E(0, -a, 0) }); mb.shape('cone4', V(Math.cos(a) * d - Math.sin(a) * .03, y, Math.sin(a) * d + Math.cos(a) * .03), V(.008, .03, .008), C('#e0352e'), { rot: E(Math.PI / 2, -a + Math.PI, 0) }); }
    const aves = mesh(mb); aves.position.set(HX, T, HZ); g.add(aves); mr();
    g.userData.update = t => { aves.rotation.y = -t * .35; aves.position.y = T + Math.sin(t * .5) * .08; };
    g.userData.update(0);
    return g;
  }

  // ===================== Cascada El Chuveje =====================
  // La cascada manda: la pared de roca alta y curva al fondo, con musgo y helechos, y la caída larga y delgada de
  // agua blanca que baja hasta la poza turquesa entre piedras, con su brisa; el arroyo sale hacia el frente, con el
  // puentecito de madera y los visitantes; el bosque de la Sierra Gorda en las orillas.
  function chuveje7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9680);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => FOREST(k)), 9680, byMid((x, z) => z > .9 && Math.abs(x) < 1.4 ? 'grass' : 'forest'));
    const busy = [];
    const PZ = -.45, HMAX = 1.45;
    // la pared: semicírculo de bloques que sube al centro, con su musgo
    const pared = (x, z) => { const d = Math.hypot(x, (z - PZ) * 1.1); return d > .62 && z < PZ + .55 ? Math.max(0, HMAX - Math.abs(x) * .5 - Math.max(0, z - PZ + .2) * .6) : 0; };
    for (let x = -2.5; x < 2.6; x += .24) for (let z = -2.6; z < .3; z += .24) {
      const px = x + (r() - .5) * .05, pz = z + (r() - .5) * .05, h = pared(px, pz) - (pz < -1.5 ? (-1.5 - pz) * .3 : 0);
      if (!inF(px, pz, .05) || h < .1) continue;
      b.shape('box', V(px, T - .02, pz), V(.27, h, .27), C(ROCA[Math.floor(r() * 4)]), { rot: E(0, (r() - .5) * .2, 0) });
      b.shape('box', V(px, T - .02 + h, pz), V(.26, .02, .26), C('#6f9a48'));
      if (r() < .5) b.shape('oct1', V(px, T + h * (.3 + r() * .5), pz + .13), V(.06, .05, .02), C(['#5f8a44', '#6a9a4a', '#4f7a3a'][Math.floor(r() * 3)]));
      busy.push({ x: px, z: pz, r: .14 });
    }
    // la caída de agua, larga y delgada, del borde de arriba a la poza
    const fx = .02, fz = PZ - .5, fh = pared(fx, fz - .1) || HMAX;
    for (let i = 0; i < 9; i++) { const y = T + i * fh / 9; b.shape('box', V(fx + Math.sin(i * 1.7) * .012, y, fz + .02 + i * .004), V(.07 + (i % 2) * .02, fh / 9 + .01, .02), C(i % 2 ? '#eef8fa' : '#dcf0f4')); }
    b.shape('box', V(fx + .05, T + fh * .3, fz + .03), V(.02, fh * .5, .012), C('#e8f6f8'));
    for (let i = 0; i < 6; i++) b.shape('oct1', V(fx + (r() - .5) * .2, T + .03 + i * .03, fz + .12 + r() * .1), V(.08 + r() * .04, .04, .07), C('#f4fafb'), { sway: .8 });
    // la poza turquesa y sus piedras
    const QX = 0, QZ = PZ + .05;
    b.shape('cyl12', V(QX, T - .004, QZ), V(.6, .02, .45), C('#cfc0a0')); b.shape('cyl12', V(QX, T, QZ), V(.52, .02, .38), C('#5ab8c0'));
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; b.shape('ico0', V(QX + Math.cos(a) * .57, T + .01, QZ + Math.sin(a) * .43), V(.06, .04, .05), C(ROCA[i % 4])); }
    for (let i = 0; i < 4; i++) person(b, QX - .25 + i * .15, QZ + .15 + (i % 2) * .1, i, -.03);
    busy.push({ x: QX, z: QZ, r: .6 });
    // el arroyo hacia el frente, con el puentecito y piedras
    const ar = z => Math.sin(z * 1.8) * .2;
    for (let z = QZ + .35; z < 2.6; z += .2) strip(b, ar(z), z, ar(z + .2), z + .22, .2, '#5ab8c0', T - .002, .02);
    for (let i = 0; i < 10; i++) { const z = QZ + .5 + r() * 2; b.shape('ico0', V(ar(z) + (r() - .5) * .3, T + .01, z), V(.035, .02, .03), C(ROCA[i % 4])); }
    busyLine(busy, ar(QZ + .4), QZ + .4, ar(2.5), 2.5, .2);
    const bz = 1.45; b.shape('box', V(ar(bz), T + .05, bz), V(.42, .02, .12), C('#9a6a40')); for (const s of [-1, 1]) { bar(b, V(ar(bz) - .21, T + .11, bz + s * .06), V(ar(bz) + .21, T + .11, bz + s * .06), .005, '#6a4a30'); b.shape('box', V(ar(bz) - .2, T, bz + s * .06), V(.015, .1, .015), C('#6a4a30')); b.shape('box', V(ar(bz) + .2, T, bz + s * .06), V(.015, .1, .015), C('#6a4a30')); }
    for (let i = 0; i < 3; i++) person(b, ar(bz) - .1 + i * .1, bz, i + 3, .07);
    // la vereda con los visitantes
    gente(b, r, 10, () => { const z = .4 + r() * 2, x = ar(z) + (r() < .5 ? -1 : 1) * (.25 + r() * .2); return inF(x, z, .05) && !hits(busy, x, z, -.05) ? [x, z] : null; });
    // el bosque en las orillas
    grove(b, r, busy, { step: .21, keep: .72, test: (x, z) => Math.abs(x - ar(z)) > .4 && pared(x, z) < .1, plant: (x, z) => { if (r() < .55) fir(b, x, T, z, 1.05 + r() * .35, r); else parkTree(b, x, z, 1.1 + r() * .3, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== El Cerrito =====================
  // La pirámide manda: el gran basamento escalonado cubierto de pasto, con la escalinata de piedra excavada de
  // frente y en la cima la capilla de la hacienda; alrededor, los muros bajos de las plataformas descubiertas, las
  // veredas con visitantes y el letrero; los campos de cultivo solo en las orillas.
  function cerrito7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9690);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('field', 'field', 'grass', 'field', 'town', 'field')(k)), 9690, byMid((x, z) => Math.hypot(x, z) < 1.6 ? 'grass' : 'field'));
    const busy = [];
    const PX = 0, PZ = -.3, N = 5, DH = .15, sOf = i => 2.0 * Math.pow(.72, i);
    // la explanada de tierra
    b.shape('cyl12', V(PX, T - .006, PZ + .2), V(1.55, .02, 1.4), C('#d8c8a4'));
    // el basamento: cuerpos de pasto con taludes de piedra a la vista
    for (let i = 0; i < N; i++) {
      const s = sOf(i);
      b.shape('frustum4', V(PX, T + i * DH, PZ), V(s, DH, s * .92), C(i % 2 ? '#8aa860' : '#82a05a'));
      for (let k = 0; k < 6; k++) { const sx = (r() - .5) * s * .8; b.shape('box', V(PX + sx, T + i * DH + .01, PZ + s * .46 * .92 - .03), V(.14 + r() * .1, DH * .7, .02), C(ROCA[k % 4]), { rot: E(-.35, 0, 0) }); }
    }
    const TOPY = T + N * DH;
    // la escalinata excavada de frente
    for (let i = 0; i < N; i++) { const s = sOf(i); b.shape('box', V(PX, T + i * DH - .01, PZ + s * .46 * .92 - .1), V(.36, DH + .012, .24), C(i % 2 ? '#d8c8a8' : '#cdbb98')); for (const sd of [-1, 1]) b.shape('box', V(PX + sd * .2, T + i * DH, PZ + s * .46 * .92 - .1), V(.05, DH + .03, .24), C('#a89878')); }
    // la capilla de la cima
    const cy = TOPY;
    b.shape('box', V(PX, cy, PZ - .05), V(.3, .2, .38), C('#e8dcc4')); b.gable(PX, cy + .2, PZ - .05, .34, .42, .12, C('#a8432e'), 0);
    b.shape('box', V(PX, cy, PZ + .14), V(.32, .27, .03), C('#ecdcc0')); b.shape('box', V(PX, cy + .27, PZ + .14), V(.012, .09, .012), C('#5a3a2a')); b.shape('box', V(PX, cy + .32, PZ + .14), V(.05, .012, .012), C('#5a3a2a'));
    b.shape('box', V(PX, cy, PZ + .157), V(.07, .13, .004), C('#5a3a2a')); b.shape('cyl12', V(PX, cy + .13, PZ + .157), V(.035, .004, .035), C('#5a3a2a'), { rot: E(Math.PI / 2, 0, 0) });
    for (let i = 0; i < 5; i++) person(b, PX - .25 + i * .12, PZ + .3, i, cy - T);
    busy.push({ x: PX, z: PZ, r: 1.0 });
    for (let k = 0; k < N - 1; k++) { const s = sOf(k); person(b, PX + (k % 2 ? .07 : -.07), PZ + s * .46 * .92 - .1, k + 2, (k + 1) * DH); }
    // plataformas descubiertas: muros bajos de piedra a los lados
    for (const [x, z, w, d, a] of [[-1.25, .55, .55, .4, .2], [1.2, .6, .5, .45, -.25], [-1.1, -1.25, .5, .35, -.3]]) {
      for (const [ax, az, bx, bz] of [[-w / 2, -d / 2, w / 2, -d / 2], [w / 2, -d / 2, w / 2, d / 2], [w / 2, d / 2, -w / 2, d / 2], [-w / 2, d / 2, -w / 2, -d / 2]]) { const c = Math.cos(a), s = Math.sin(a); seg(b, x + ax * c + az * s, z - ax * s + az * c, x + bx * c + bz * s, z - bx * s + bz * c, .05, .07, ROCA[Math.floor(r() * 4)]); }
      b.shape('box', V(x, T - .002, z), V(w - .04, .015, d - .04), C('#cdb894'), { rot: E(0, a, 0) });
      busy.push({ x, z, r: .32 });
    }
    // el letrero y los visitantes
    b.shape('box', V(.75, T, 1.3), V(.02, .12, .02), C('#6a4a30')); b.shape('box', V(.75, T + .1, 1.3), V(.22, .1, .015), C('#8a5a3a'));
    gente(b, r, 14, () => { const a = r() * 6.283, d = 1.05 + r() * .5, x = PX + Math.cos(a) * d, z = PZ + .2 + Math.sin(a) * d; return hits(busy, x, z) ? null : [x, z]; });
    // los campos en las orillas
    parcelas(b, r, busy, (x, z) => Math.hypot(x, z - .1) > 1.75, { kinds: ['milpa', 'alfalfa', 'trigo', 'tierra'], ang: .25 });
    grove(b, r, busy, { step: .32, keep: .5, test: (x, z) => Math.hypot(x, z - .1) > 1.45, plant: (x, z) => { mezquite(b, r, x, z, 1.4); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Quinta Schmoll =====================
  // Las cactáceas mandan: el jardín de Cadereyta con la biznaga gigante al centro en su arriate de piedra y,
  // alrededor, arriates llenos de órganos, biznagas floreadas, magueyes, nopales y viejitos; andadores de grava
  // con los visitantes y el guía; atrás, el invernadero de vidrio y la casona con macetas.
  function schmoll7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9700);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('desert', 'desert', 'grass', 'desert', 'desert', 'field')(k)), 9700, 'desert');
    const busy = [];
    // andadores de grava: el anillo y los radios
    for (let i = 0; i < 24; i++) { const a0 = i / 24 * 6.283, a1 = (i + 1) / 24 * 6.283; strip(b, Math.cos(a0) * .78, .1 + Math.sin(a0) * .7, Math.cos(a1) * .78, .1 + Math.sin(a1) * .7, .2, '#e8dcc0', T + .001); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .52; strip(b, Math.cos(a) * .5, .1 + Math.sin(a) * .45, Math.cos(a) * 2.4, .1 + Math.sin(a) * 2.3, .18, '#e8dcc0', T + .001); busyLine(busy, Math.cos(a) * .5, .1 + Math.sin(a) * .45, Math.cos(a) * 2.4, .1 + Math.sin(a) * 2.3, .1); }
    busyLine(busy, -.8, .1, .8, .1, .05);
    // la biznaga gigante en su arriate
    b.shape('cyl12', V(0, T, .1), V(.5, .07, .46), C('#b8a088')); b.shape('cyl12', V(0, T + .002, .1), V(.45, .075, .41), C('#c8a878'));
    b.shape('oct1', V(0, T + .26, .1), V(.27, .22, .27), C('#5f9a5a'));
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; b.shape('box', V(Math.cos(a) * .25, T + .1, .1 + Math.sin(a) * .25), V(.012, .3, .02), C('#4f8a4a'), { rot: E(0, -a, 0) }); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; b.shape('oct1', V(Math.cos(a) * .07, T + .47, .1 + Math.sin(a) * .07), V(.04, .025, .04), C(i % 2 ? '#e8417a' : '#f2c230')); }
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; barrel(b, Math.cos(a) * .38, T + .07, .1 + Math.sin(a) * .35, 1.2, r); }
    busy.push({ x: 0, z: .1, r: .9 });
    // el invernadero de vidrio y la casona
    const ix = 1.1, iz = -1.25;
    b.shape('box', V(ix, T, iz), V(.8, .24, .46), C('#cfe6e8'), { rot: E(0, -.3, 0) }); b.gable(ix, T + .24, iz, .82, .48, .2, C('#dff0f2'), -.3);
    for (let i = 0; i < 6; i++) { const o = -.36 + i * .144; b.shape('box', V(ix + Math.cos(.3) * o, T, iz + Math.sin(.3) * o), V(.012, .26, .48), C('#5a6a6a'), { rot: E(0, -.3, 0) }); }
    for (let i = 0; i < 6; i++) barrel(b, ix - .25 + i * .1, T + .02, iz + .27 + i * .03, 1, r);
    busy.push({ x: ix, z: iz, r: .48 });
    const cx = -1.15, cz = -1.2;
    b.shape('box', V(cx, T, cz), V(.62, .26, .4), C('#efe0c4'), { rot: E(0, .3, 0) }); b.gable(cx, T + .26, cz, .66, .44, .13, C('#a8432e'), .3);
    for (let i = 0; i < 4; i++) b.shape('box', V(cx - .22 + i * .15, T, cz + .27 + i * .04), V(.02, .2, .02), C('#7a5a3a'));
    b.shape('box', V(cx + .02, T + .2, cz + .25), V(.7, .015, .14), C('#9a6a40'), { rot: E(0, .3, 0) });
    for (let i = 0; i < 5; i++) { b.shape('cyl12', V(cx - .3 + i * .14, T, cz + .4 + i * .045), V(.035, .05, .035), C('#b8643a')); barrel(b, cx - .3 + i * .14, T + .05, cz + .4 + i * .045, .9, r); }
    busy.push({ x: cx, z: cz, r: .5 });
    // los arriates: cactus de todas formas, con piedras
    grove(b, r, busy, { step: .18, keep: .74, plant: (x, z) => {
      const t = r();
      if (t < .25) organo(b, r, x, z, 1.7 + r() * .6);
      else if (t < .45) barrel(b, x, T, z, 1.4 + r() * .8, r);
      else if (t < .6) agave(b, x, T, z, 1.4 + r() * .4, r);
      else if (t < .72) nopal(b, x, T, z, 1.4, r);
      else if (t < .82) { b.shape('cyl6', V(x, T, z), V(.03, .14 + r() * .1, .03), C('#e8e6dc')); } // viejito
      else if (t < .9) saguaroQ(b, r, x, z);
      else b.shape('ico0', V(x, T + .01, z), V(.045, .03, .04), C(ROCA[Math.floor(r() * 4)]));
      busy.push({ x, z, r: .05 });
    } });
    // el guía con su grupo y los visitantes
    for (let i = 0; i < 7; i++) person(b, .95 + (i % 3) * .07, .55 + Math.floor(i / 3) * .08, i);
    gente(b, r, 12, () => { const a = r() * 6.283, x = Math.cos(a) * .78, z = .1 + Math.sin(a) * .7; return [x, z]; });
    g.add(mesh(b));
    return g;
  }
  // garambullo: cactus de brazos cortitos (como saguaro chico)
  const saguaroQ = (b, r, x, z) => { b.shape('cyl6', V(x, T, z), V(.018, .2, .018), C('#5f8f6a')); for (const s of [-1, 1]) { b.shape('cyl6', V(x + s * .03, T + .08, z), V(.012, .08, .012), C('#5f8f6a')); b.shape('box', V(x + s * .015, T + .08, z), V(.03, .015, .015), C('#5f8f6a')); } };

  // ===================== Zona arqueológica de Ranas =====================
  // Las terrazas mandan: la ladera del cerro boscoso convertida en plataformas de piedra que suben hacia atrás;
  // en la de abajo el juego de pelota grande con sus taludes, en la de en medio otro chico, y arriba el basamento
  // con escalinata; los muros de contención de piedra, la vereda con los visitantes y el encinar alrededor.
  function ranas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9710);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => FOREST(k)), 9710, byMid((x, z) => Math.abs(x) < 1.5 ? 'grass' : 'forest'));
    const busy = [];
    const LV = [[1.1, 0], [.3, .15], [-.5, .3], [-1.25, .45]]; // [borde (z), alto] de cada terraza
    const yAt = z => { let y = 0; for (const [zz, h] of LV) if (z < zz) y = h; return y; };
    // las terrazas: plancha de pasto con su muro de piedra al frente (curvo)
    for (let i = 1; i < LV.length; i++) {
      const [zz, h] = LV[i];
      for (let x = -1.55; x < 1.6; x += .16) { const z = zz + Math.cos(x * .8) * .1 - .1; if (!inF(x, z, .08)) continue; b.shape('box', V(x, T - .02, z - .4), V(.17, h + .02, .8), C(['#8aa860', '#82a05a'][i % 2])); b.shape('box', V(x, T - .02, z + .005), V(.17, h + .03, .025), C(ROCA[Math.floor(r() * 4)])); }
    }
    for (let x = -1.5; x < 1.55; x += .16) for (let z = -2.6; z < -1.6; z += .3) { if (!inF(x, z, .08)) continue; b.shape('box', V(x, T - .02, z), V(.17, .47, .32), C(['#8aa860', '#7e9c58'][Math.round(z * 3) & 1])); }
    // juego de pelota grande en la terraza de abajo
    const jx = -.1, jz = .7;
    b.shape('box', V(jx, T - .002, jz), V(1.1, .015, .22), C('#d8c8a4'));
    for (const s of [-1, 1]) { b.shape('box', V(jx, T, jz + s * .2), V(1.0, .12, .14), C('#b8a88a')); b.shape('box', V(jx, T + .12, jz + s * .23), V(.96, .02, .1), C('#c8b898')); b.shape('box', V(jx, T, jz + s * .13), V(1.0, .08, .02), C('#a89878'), { rot: E(s * .5, 0, 0) }); }
    for (const s of [-1, 1]) b.shape('box', V(jx + s * .62, T, jz), V(.14, .06, .62), C('#b8a88a'));
    busy.push({ x: jx, z: jz, r: .65 });
    // juego de pelota chico en la segunda
    const y2 = yAt(0), kx = .55, kz = -.1;
    for (const s of [-1, 1]) b.shape('box', V(kx + s * .14, T + y2, kz), V(.1, .09, .55), C('#b8a88a'));
    b.shape('box', V(kx, T + y2, kz), V(.18, .006, .55), C('#d8c8a4'));
    busy.push({ x: kx, z: kz, r: .35 });
    // cuartos y plataformas bajas
    for (const [x, z] of [[-.75, -.05], [-.95, -.75], [.95, -.85]]) { const y = yAt(z); for (const [a, c, d, e] of [[-.13, -.1, .13, -.1], [.13, -.1, .13, .1], [-.13, .1, -.13, -.1]]) seg(b, x + a, z + c, x + d, z + e, .04, .07, ROCA[Math.floor(r() * 4)], T + y); busy.push({ x, z, r: .2 }); }
    // el basamento de arriba con escalinata
    const by = yAt(-1.5), bx = .1, bz = -1.6;
    for (let i = 0; i < 3; i++) b.shape('frustum4', V(bx, T + by + i * .1, bz), V(.75 - i * .2, .1, .6 - i * .16), C(['#b8a88a', '#c4b494', '#b0a084'][i]));
    b.shape('box', V(bx, T + by, bz + .2), V(.16, .3, .22), C('#d0c0a0'), { rot: E(-.6, 0, 0) });
    busy.push({ x: bx, z: bz, r: .45 });
    // la vereda y los visitantes
    gente(b, r, 16, () => { const x = -1.3 + r() * 2.6, z = -1.4 + r() * 2.8; return hits(busy, x, z) || !inF(x, z, .1) ? null : [x, z, yAt(z)]; });
    // el encinar en las orillas y algunos encinos en las terrazas
    grove(b, r, busy, { step: .21, keep: .78, test: (x, z) => Math.abs(x) > 1.5 || z > 1.25 || z < -2.0, plant: (x, z) => { const y = Math.abs(x) > 1.5 ? 0 : yAt(z); if (r() < .4) fir(b, x, T + y, z, 1.0 + r() * .3, r); else tree(b, x, T + y, z, 1.7 + r() * .5, r, '#5f8a48'); busy.push({ x, z, r: .08 }); } });
    for (let i = 0; i < 6; i++) { const x = -1.2 + r() * 2.4, z = -1.2 + r() * 2.2; if (hits(busy, x, z, .05)) continue; tree(b, x, T + yAt(z), z, 1.8, r, '#5f8a48'); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Tequisquiapan =====================
  // La plaza manda: la parroquia de Santa María de la Asunción, rosa con molduras blancas y su torre, al fondo;
  // la plaza con el kiosko al centro, las jardineras con laureles, el papel picado y los puestos de mimbre y
  // artesanías; los portales de colores a los dos lados y mucha gente paseando.
  function tequis7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9720);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9720, 'town');
    const busy = [];
    const door = iglesia(b, 0, -1.4, { w: .52, l: 1.0, h: .44, th: 1.02, tw: .19, towers: 1, col: '#eea8a8', front: '#e8959e', trim: '#fbf2ea', dome: '#eea8a8', roof: '#f2d8d0', r });
    busy.push({ x: 0, z: -1.4, r: .6 });
    // la plaza
    b.shape('box', V(0, T - .004, .4), V(2.5, .014, 2.1), C('#e8dccb'));
    for (let i = -2; i <= 2; i++) { strip(b, i * .5, -.6, i * .5, 1.45, .012, '#d8c8b0', T + .009, .003); }
    kiosko(b, 0, .4, 1.15); busy.push({ x: 0, z: .4, r: .36 });
    for (let i = 0; i < 5; i++) person(b, Math.cos(i * 1.3) * .14, .4 + Math.sin(i * 1.3) * .14, i, .08);
    for (const [x, z] of [[-.85, -.2], [.85, -.2], [-.85, 1.0], [.85, 1.0]]) { bed(b, x, z, .42, .3); laurel(b, x, z, 1.3, r); busy.push({ x, z, r: .25 }); for (const s of [-1, 1]) banca(b, x + s * .3, z, Math.PI / 2); }
    // papel picado de la parroquia al kiosko y de lado a lado
    papelPicado(b, -1.1, -.45, 1.1, -.45, T + .4); papelPicado(b, -1.1, .4, -.2, .4, T + .38); papelPicado(b, .2, .4, 1.1, .4, T + .38); papelPicado(b, -1.1, 1.3, 1.1, 1.3, T + .36);
    // puestos de mimbre y artesanías
    const MIMBRE = ['#c8a060', '#b88a4a', '#d8b070'];
    for (let i = 0; i < 5; i++) { const x = -1 + i * .5, z = 1.55; stall(b, x, z, 0, ['#e84a8a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a'][i]); for (let k = 0; k < 3; k++) b.shape('cyl12', V(x - .05 + k * .05, T + .05, z), V(.022, .03, .022), C(MIMBRE[k])); person(b, x, z - .12, i); busy.push({ x, z, r: .12 }); }
    globero(b, r, .45, .95);
    gente(b, r, 24, () => { const x = -1.15 + r() * 2.3, z = -.6 + r() * 2.05; return hits(busy, x, z) ? null : [x, z]; });
    // los portales a los dos lados, viendo a la plaza
    portales(b, r, busy, -1.35, -.75, -1.35, 1.6, 1, 0, QRO_CASAS);
    portales(b, r, busy, 1.35, 1.6, 1.35, -.75, -1, 0, QRO_CASAS);
    grove(b, r, busy, { step: .27, keep: .7, m: .08, test: (x, z) => Math.abs(x) > 1.6 || z > 1.85, plant: (x, z) => { if (r() < .75) cuadra(b, r, x, z, Math.atan2(-x, .3 - z), QRO_CASAS); else jacaranda(b, x, z, 1, r); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Misión de Concá =====================
  // La misión manda: la fachada rojiza con relieves de follaje y santos, su torre de un lado y el atrio con barda
  // almenada y la cruz; a un lado baja el río con los sabinos enormes de la orilla, platanares y unas palmas
  // (la Sierra Gorda caliente); el pueblito de teja en la orilla y la sierra boscosa detrás.
  function conca7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9730);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => FOREST(k)), 9730, byMid((x, z) => x < .9 && z > -1.8 ? 'grass' : 'forest'));
    const busy = [];
    const MX = -.3, MZ = -.85, W = .56, L = 1.05, H = .46;
    iglesia(b, MX, MZ, { w: W, l: L, h: H, th: .95, tw: .19, towers: 1, col: '#e0a882', front: '#c8604a', trim: '#e89a7a', dome: '#e0a882', roof: '#e8c8b0', r });
    retablo(b, r, MX, MZ, { w: W, l: L, h: H, relief: '#eea888', leaf: '#8aa04a', accent: '#f2d8a8', saint: '#f4e6d0' });
    busy.push({ x: MX, z: MZ, r: .7 });
    atrio(b, busy, MX - .95, -.25, MX + .95, 1.25, '#e8cdb0');
    b.shape('box', V(MX, T - .004, .5), V(1.85, .012, 1.45), C('#e2d0b0'));
    gente(b, r, 14, () => { const x = MX - .8 + r() * 1.6, z = -.1 + r() * 1.25; return hits(busy, x, z) ? null : [x, z]; });
    // el río al oriente con sabinos, platanares y palmas
    const rio = z => 1.55 + Math.sin(z * 1.4) * .2;
    for (let z = -2.6; z < 2.6; z += .2) strip(b, rio(z), z, rio(z + .2), z + .22, .34, '#5aa8b0', T - .002, .02);
    busyLine(busy, rio(-2.5), -2.5, rio(2.5), 2.5, .25);
    for (let z = -2.2; z < 2.3; z += .55) { const s = r() < .5 ? -1 : 1, x = rio(z) + s * .32; if (!inF(x, z, .1) || hits(busy, x, z)) continue; ahuehuete(b, x, z, 1.6, r); busy.push({ x, z, r: .18 }); }
    for (let i = 0; i < 5; i++) { const z = -1.8 + i * .9, x = rio(z) - .55; if (inF(x, z, .1) && !hits(busy, x, z)) { palm(b, x, T, z, 1.2, r); busy.push({ x, z, r: .1 }); } }
    // el pueblito de teja en la orilla de enfrente y la sierra detrás
    grove(b, r, busy, { step: .27, keep: .6, test: (x, z) => z > 1.35 && x < 1.0, plant: (x, z) => { house(b, x, T, z, .2, .15, .12, ['#f4ead8', '#e8c9a0', '#e8a888'][Math.floor(r() * 3)], Math.atan2(-x, -z), r, 'gable'); busy.push({ x, z, r: .11 }); } });
    grove(b, r, busy, { step: .21, keep: .8, test: (x, z) => !(x > MX - 1.05 && x < MX + 1.05 && z > -.3 && z < 1.35), plant: (x, z) => { const t = r(); if (t < .45) fir(b, x, T, z, 1.0 + r() * .3, r); else if (t < .85) parkTree(b, x, z, 1.1 + r() * .3, r); else { for (let k = 0; k < 4; k++) b.shape('cone4', V(x, T + .03, z), V(.04, .14, .015), C('#6aa050'), { rot: E(.6, k * 1.57, 0) }); } busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Monumento a la Corregidora =====================
  // La columna manda: altísima, de cantera, sobre su basamento escalonado con las águilas de bronce en las
  // esquinas, y arriba doña Josefa Ortiz de bronce; alrededor, el jardín de dibujos con flores, fuentecitas,
  // jacarandas floreadas, bancas, palomas y mucha gente; casonas de cantera con portales en las orillas.
  function corregidora7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9740);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9740, 'town');
    const busy = [];
    const X = 0, Z = -.1, BR = '#5f7a66', BR2 = '#4f6a58';
    // la plaza y el jardín de dibujos
    b.shape('cyl12', V(X, T - .004, Z), V(1.75, .016, 1.6), C('#e8dfcc'));
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * 6.283 + .39, x = X + Math.cos(a) * 1.05, z = Z + Math.sin(a) * .95;
      bed(b, x, z, .5, .3, -a);
      for (let k = 0; k < 7; k++) b.shape('oct1', V(x + Math.cos(a + 1.57) * (k - 3) * .06, T + .035, z + Math.sin(a + 1.57) * (k - 3) * .06), V(.025, .015, .025), C(['#e84a8a', '#f2c230', '#fbf6ec', '#e8433a'][k % 4]));
      if (i % 2) { jacaranda(b, X + Math.cos(a) * 1.45, Z + Math.sin(a) * 1.32, 1.3, r); busy.push({ x: X + Math.cos(a) * 1.45, z: Z + Math.sin(a) * 1.32, r: .2 }); }
      banca(b, X + Math.cos(a + .39) * .72, Z + Math.sin(a + .39) * .66, -a - .39 + Math.PI / 2);
      busy.push({ x, z, r: .28 });
    }
    // el basamento escalonado con las águilas
    b.shape('box', V(X, T, Z), V(.75, .06, .75), C(CANT3)); b.shape('box', V(X, T + .06, Z), V(.6, .06, .6), C(CANT2)); b.shape('box', V(X, T + .12, Z), V(.42, .32, .42), C(CANT));
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = X + sx * .25, z = Z + sz * .25; b.shape('box', V(x, T + .12, z), V(.08, .08, .08), C(CANT2)); b.shape('oct1', V(x, T + .24, z), V(.04, .045, .035), C(BR)); b.shape('box', V(x, T + .25, z), V(.14, .02, .03), C(BR2), { rot: E(0, Math.atan2(sz, sx) + Math.PI / 2, .3) }); }
    for (const [ox, oz] of [[0, 1], [1, 0], [-1, 0]]) b.shape('box', V(X + ox * .212, T + .2, Z + oz * .212), V(oz ? .2 : .006, .14, ox ? .2 : .006), C('#4f6a58'));
    b.shape('box', V(X, T + .44, Z), V(.46, .04, .46), C(CANT2));
    // la columna y su capitel
    b.shape('cyl12', V(X, T + .48, Z), V(.12, .08, .12), C(CANT2));
    b.shape('cyl12', V(X, T + .56, Z), V(.085, 1.15, .085), C(CANT));
    for (let i = 0; i < 4; i++) b.shape('cyl12', V(X, T + .75 + i * .25, Z), V(.092, .02, .092), C(CANT2));
    b.shape('box', V(X, T + 1.71, Z), V(.24, .05, .24), C(CANT2)); b.shape('box', V(X, T + 1.76, Z), V(.16, .06, .16), C(CANT3));
    // doña Josefa de bronce
    const SY = T + 1.82;
    b.shape('cone8', V(X, SY, Z), V(.09, .2, .09), C(BR)); b.shape('box', V(X, SY + .18, Z), V(.08, .08, .05), C(BR));
    b.shape('oct1', V(X, SY + .29, Z), V(.032, .036, .032), C(BR)); b.shape('oct1', V(X, SY + .3, Z - .02), V(.034, .03, .03), C(BR2));
    b.shape('box', V(X + .06, SY + .22, Z), V(.025, .14, .025), C(BR), { rot: E(0, 0, -.6) }); b.shape('box', V(X - .05, SY + .14, Z + .02), V(.025, .11, .025), C(BR), { rot: E(.3, 0, .2) });
    busy.push({ x: X, z: Z, r: .45 });
    // gente, palomas y globos
    for (let i = 0; i < 20; i++) { const a = r() * 6.283, d = .45 + r() * .2; b.shape('oct1', V(X + Math.cos(a) * d, T + .012, Z + Math.sin(a) * d), V(.01, .008, .014), C('#9a9aa2')); }
    globero(b, r, X + .55, Z + .55); globero(b, r, X - .7, Z - .45);
    gente(b, r, 26, () => { const a = r() * 6.283, d = .45 + r() * 1.25, x = X + Math.cos(a) * d, z = Z + Math.sin(a) * d * .9; return hits(busy, x, z) ? null : [x, z]; });
    // casonas con portales en las orillas
    portales(b, r, busy, -1.6, -1.75, 1.6, -1.75, 0, 1, QRO_CASAS);
    grove(b, r, busy, { step: .27, keep: .75, m: .08, test: (x, z) => Math.hypot(x - X, (z - Z) / .9) > 1.75, plant: (x, z) => { cuadra(b, r, x, z, Math.atan2(X - x, Z - z), QRO_CASAS); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Viñedo (rincón de 3) =====================
  // Las vides mandan: hileras largas de vid en espaldera con sus racimos morados, los vendimiadores con canastas;
  // en medio, la cava de piedra con su puerta en arco, las barricas apiladas y la terraza de la cata con
  // sombrillas y gente brindando.
  function vinedo3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9800);
    floorBlend(g, T3, out3(nb, ['field', 'field', 'grass', 'field', 'town', 'field']), 9800, 'grass');
    const busy = [];
    // la cava de piedra
    const cx = .35, cz = .55;
    b.shape('box', V(cx, T, cz), V(.62, .26, .36), C('#c8b898'), { rot: E(0, .2, 0) }); b.gable(cx, T + .26, cz, .68, .42, .14, C('#a8432e'), .2);
    b.shape('box', V(cx + .035, T, cz + .185), V(.13, .16, .006), C('#4a3428'), { rot: E(0, .2, 0) }); b.shape('cyl12', V(cx + .035, T + .16, cz + .185), V(.065, .006, .065), C('#4a3428'), { rot: E(Math.PI / 2, .2, 0) });
    for (let i = 0; i < 6; i++) b.shape('cyl12', V(cx - .25 + (i % 3) * .08, T + .03 + Math.floor(i / 3) * .065, cz + .26), V(.032, .08, .032), C('#8a5a3a'), { rot: E(0, 0, Math.PI / 2) });
    busy.push({ x: cx, z: cz, r: .42 });
    // la terraza de la cata
    const tx = .75, tz = 1.05;
    b.shape('box', V(tx, T, tz), V(.6, .02, .4), C('#c8a878'));
    for (const [x, z, c] of [[tx - .15, tz - .05, '#fbf6ec'], [tx + .15, tz + .07, '#c8352e']]) { b.shape('cyl12', V(x, T + .02, z), V(.05, .05, .05), C('#6a4a30')); b.shape('box', V(x, T + .02, z), V(.008, .2, .008), C('#5a4a3a')); b.shape('cone8', V(x, T + .18, z), V(.14, .05, .14), C(c)); for (let k = 0; k < 3; k++) { const a = k * 2.1; person(b, x + Math.cos(a) * .09, z + Math.sin(a) * .09, k + 1, .02); } }
    busy.push({ x: tx, z: tz, r: .34 });
    // las hileras de vid
    rows3(.45, .19, .08, (x0, z0, x1, z1, i) => {
      const L = Math.hypot(x1 - x0, z1 - z0); if (L < .15) return;
      const at = t => [x0 + (x1 - x0) * t / L, z0 + (z1 - z0) * t / L];
      for (let t = 0; t < L - .02; t += .17) { const e = Math.min(L, t + .17), [ax, az] = at(t), [ex, ez] = at(e); if (hits(busy, ax, az, .02) || hits(busy, ex, ez, .02)) continue; seg(b, ax, az, ex, ez, .06, .065, ['#5f8f3a', '#6f9f44', '#678a3c'][Math.floor(r() * 3)], T + .04); }
      for (let t = .04; t < L; t += .09) { const [x, z] = at(t); if (r() < .35 && !hits(busy, x, z, .02)) b.shape('ico0', V(x + .01, T + .035, z + .03), V(.012, .018, .012), C('#5a2a5a')); }
      for (let t = 0; t <= L; t += .35) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; if (!hits(busy, x, z)) b.shape('box', V(x, T, z), V(.012, .12, .012), C('#8a6a4a')); }
      if (i % 3 === 1 && L > .5) { const t = .3 + r() * (L - .4), x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; if (!hits(busy, x, z, .05)) { person(b, x + .06, z - .06, i); b.shape('cyl12', V(x + .1, T, z - .05), V(.03, .04, .03), C('#c8a060')); } }
    });
    g.add(mesh(b));
    return g;
  }

  // ===================== Quesería (rincón de 3) =====================
  // La quesería manda: la casa de adobe con el portal abierto y las repisas llenas de quesos madurando (ruedas
  // amarillas y doradas), los botes de leche en fila y el quesero con su mandil; en el potrero cercado, las vacas
  // pastando, el becerro y las pacas de heno.
  function queseria3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9810);
    floorBlend(g, T3, out3(nb, ['grass', 'grass', 'field', 'grass', 'town', 'grass']), 9810, 'grass');
    const busy = [];
    const hx = .45, hz = .4;
    b.shape('cyl12', V(hx, T - .004, hz + .35), V(.6, .015, .3), C('#d8c4a0'));
    b.shape('box', V(hx, T, hz - .06), V(.85, .3, .3), C('#ecdcc0')); b.gable(hx, T + .3, hz, .92, .48, .14, C('#b8543a'), 0);
    for (let i = 0; i < 5; i++) b.shape('box', V(hx - .4 + i * .2, T, hz + .2), V(.025, .3, .025), C('#7a5a3a'));
    // las repisas con los quesos
    for (let k = 0; k < 3; k++) { b.shape('box', V(hx, T + .04 + k * .08, hz + .1), V(.76, .01, .07), C('#8a6a48')); for (let i = 0; i < 11; i++) b.shape('cyl12', V(hx - .34 + i * .068, T + .05 + k * .08, hz + .1), V(.028, .028, .028), C(['#f2d27a', '#e8b850', '#f6e2a0'][(i + k) % 3])); }
    // los botes de leche, la mesa y el quesero
    for (let i = 0; i < 6; i++) { b.shape('cyl12', V(hx - .35 + i * .07, T, hz + .4), V(.025, .07, .025), C('#c8ccd0')); b.shape('cyl12', V(hx - .35 + i * .07, T + .07, hz + .4), V(.015, .012, .015), C('#a8acb0')); }
    b.shape('box', V(hx + .25, T, hz + .42), V(.22, .07, .12), C('#a0703f')); for (let i = 0; i < 4; i++) b.shape('cyl12', V(hx + .17 + i * .05, T + .07, hz + .42), V(.022, .025, .022), C('#f6eccc'));
    person(b, hx + .25, hz + .55, 2); b.shape('box', V(hx + .25, T + .01, hz + .562), V(.024, .03, .004), C('#fbf6ec'));
    gente(b, r, 3, () => [hx - .1 + r() * .3, hz + .6 + r() * .1]);
    busy.push({ x: hx, z: hz, r: .55 }, { x: hx, z: hz + .45, r: .3 });
    // el potrero cercado con las vacas
    const P = [[-.55, 1.0], [1.2, 1.05], [.95, 2.3], [-.4, 2.1]];
    for (let i = 0; i < 4; i++) { const [ax, az] = P[i], [bx, bz] = P[(i + 1) % 4]; const L = Math.hypot(bx - ax, bz - az); for (let t = 0; t <= L; t += .15) { const x = ax + (bx - ax) * t / L, z = az + (bz - az) * t / L; if (inT3(x, z, .03)) b.shape('box', V(x, T, z), V(.014, .08, .014), C('#7a5a3a')); } bar(b, V(ax, T + .06, az), V(bx, T + .06, bz), .004, '#8a6a4a'); }
    for (let i = 0; i < 7; i++) { const x = -.3 + r() * 1.2, z = 1.2 + r() * .9; if (!inT3(x, z, .08)) continue; cow(b, x, T, z, r() * 6.28, r); busy.push({ x, z, r: .08 }); }
    for (const [x, z] of [[1.3, .55], [1.45, .7], [1.62, .6]]) b.shape('box', V(x, T, z), V(.1, .06, .07), C('#e0c070'), { rot: E(0, .4, 0) });
    busy.push({ x: .4, z: 1.6, r: .7 }, { x: 1.45, z: .62, r: .2 });
    fill3(b, r, busy, { step: .24, keep: .5, m: .06, plant: (x, z) => { if (r() < .5) parkTree(b, x, z, 1.1, r); else mezquite(b, r, x, z, 1.3); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Mina de ópalos (rincón de 3) =====================
  // El tajo manda: el hoyo abierto en la roca clara con las vetas de ópalo de fuego (naranjas, rojas, verdes y
  // azules) brillando en las paredes, los mineros con pico y la carretilla adentro; a un lado, el tejabán donde
  // pulen los ópalos en la mesa y los venden; montones de piedra y el encinar en las orillas.
  function opalos3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9820);
    floorBlend(g, T3, out3(nb, ['grass', 'forest', 'grass', 'forest', 'grass', 'grass']), 9820, 'grass');
    const busy = [];
    const OP = ['#f07a3a', '#e8433a', '#3ac8b0', '#4a8ae8', '#f2c230', '#fbf6ec'];
    const px = .4, pz = .95, R0 = .48;
    // las paredes del tajo: bloques de roca clara en anillo, con las vetas de ópalo
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * 6.283, x = px + Math.cos(a) * (R0 + .1), z = pz + Math.sin(a) * (R0 + .06) * .85, h = .2 + (Math.sin(a) < 0 ? .12 : 0) + r() * .05;
      b.shape('box', V(x, T - .02, z), V(.2, h, .16), C(['#d8cbb4', '#cdbfa6', '#e2d6c0'][i % 3]), { rot: E(0, -a, 0) });
      for (let k = 0; k < 3; k++) b.shape('box', V(x - Math.cos(a) * .08, T + .02 + r() * (h - .06), z - Math.sin(a) * .07), V(.03, .012, .012), C(OP[Math.floor(r() * OP.length)]), { rot: E(0, -a + Math.PI / 2, 0) });
    }
    b.shape('cyl12', V(px, T - .01, pz), V(R0, .015, R0 * .85), C('#b8a68a'));
    for (let i = 0; i < 3; i++) { const a = i * 2.1; person(b, px + Math.cos(a) * .22, pz + Math.sin(a) * .16, i, -.01); bar(b, V(px + Math.cos(a) * .22, T + .06, pz + Math.sin(a) * .16), V(px + Math.cos(a) * .27, T + .1, pz + Math.sin(a) * .16), .005, '#6a4a30'); }
    b.shape('box', V(px + .1, T, pz - .1), V(.1, .04, .06), C('#5a6a6a')); for (let i = 0; i < 4; i++) b.shape('ico0', V(px + .07 + i * .02, T + .045, pz - .1), V(.02, .015, .02), C(ROCA[i]));
    busy.push({ x: px, z: pz, r: R0 + .2 });
    // el tejabán de pulido y venta
    const tx = 1.35, tz = .45;
    for (const [dx, dz] of [[-.2, -.13], [.2, -.13], [-.2, .13], [.2, .13]]) b.shape('box', V(tx + dx, T, tz + dz), V(.02, .22, .02), C('#7a5a3a'));
    b.shape('box', V(tx, T + .22, tz), V(.5, .015, .34), C('#a8a8a0'), { rot: E(.1, 0, 0) });
    b.shape('box', V(tx, T, tz), V(.36, .08, .16), C('#9a6a40'));
    for (let i = 0; i < 14; i++) b.shape('oct1', V(tx - .14 + (i % 7) * .045, T + .085, tz - .04 + Math.floor(i / 7) * .07), V(.012, .008, .01), C(OP[i % OP.length]));
    person(b, tx, tz - .14, 3); person(b, tx - .1, tz + .2, 4); person(b, tx + .1, tz + .22, 1);
    busy.push({ x: tx, z: tz, r: .32 });
    // montones de piedra y el encinar
    for (const [x, z] of [[-.2, .35], [1.05, 1.35]]) { for (let k = 0; k < 7; k++) b.shape('ico0', V(x + (r() - .5) * .16, T + .02 + (k > 3 ? .03 : 0), z + (r() - .5) * .14), V(.04, .03, .035), C(['#d8cbb4', '#c0b098'][k % 2])); busy.push({ x, z, r: .14 }); }
    fill3(b, r, busy, { step: .2, keep: .72, m: .05, plant: (x, z) => { if (r() < .5) fir(b, x, T, z, 1 + r() * .3, r); else tree(b, x, T, z, 1.7 + r() * .4, r, '#5f8a48'); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Campo de lavanda (rincón de 3) =====================
  // La lavanda manda: las hileras moradas onduladas que llenan el campo, con los visitantes de sombrero tomando
  // fotos entre ellas; la casona blanca de teja con su pérgola, las cajas de madera con los ramos cortados y las
  // colmenas blancas en la orilla.
  function lavanda3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9830);
    floorBlend(g, T3, out3(nb, ['field', 'field', 'grass', 'field', 'town', 'field']), 9830, 'grass');
    const busy = [];
    // la casona y su pérgola
    const cx = .1, cz = .25;
    b.shape('box', V(cx, T, cz), V(.5, .24, .32), C('#fbf6ec'), { rot: E(0, -.3, 0) }); b.gable(cx, T + .24, cz, .56, .38, .13, C('#b8543a'), -.3);
    for (let i = 0; i < 3; i++) b.shape('box', V(cx - .12 + i * .12, T + .1, cz + .17 - i * .035), V(.05, .07, .004), C('#5f7385'), { rot: E(0, -.3, 0) });
    const gx = cx + .5, gz = cz + .1;
    for (const [dx, dz] of [[-.15, -.1], [.15, -.1], [-.15, .1], [.15, .1]]) b.shape('box', V(gx + dx, T, gz + dz), V(.018, .18, .018), C('#9a7a56'));
    for (let i = 0; i < 5; i++) b.shape('box', V(gx - .14 + i * .07, T + .18, gz), V(.015, .015, .26), C('#9a7a56'));
    b.shape('box', V(gx, T, gz), V(.18, .06, .1), C('#8a6a48')); person(b, gx - .1, gz + .02, 2); person(b, gx + .1, gz, 5);
    busy.push({ x: cx, z: cz, r: .34 }, { x: gx, z: gz, r: .22 });
    // las cajas de ramos y las colmenas
    for (let i = 0; i < 4; i++) { const x = .55 + i * .12, z = .62; b.shape('box', V(x, T, z), V(.1, .05, .07), C('#a0703f')); for (let k = 0; k < 4; k++) b.shape('box', V(x - .03 + k * .02, T + .05, z), V(.012, .04, .05), C('#8a5ab8')); }
    busy.push({ x: .73, z: .62, r: .26 });
    for (let i = 0; i < 4; i++) { const x = 1.45 + (i % 2) * .14, z = .4 + Math.floor(i / 2) * .16; b.shape('box', V(x, T, z), V(.08, .1, .08), C('#f4f0e6')); b.shape('box', V(x, T + .1, z), V(.1, .015, .1), C('#d8d0c0')); }
    busy.push({ x: 1.52, z: .48, r: .2 });
    // las hileras de lavanda
    rows3(-.25, .18, .07, (x0, z0, x1, z1) => {
      const L = Math.hypot(x1 - x0, z1 - z0);
      for (let t = .03; t < L; t += .1) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L + Math.sin(x * 3) * .02; if (hits(busy, x, z, .02)) continue; b.shape('ico0', V(x, T + .03, z), V(.05, .042, .05), C(['#8a6ab8', '#9a78c4', '#7f5fae'][Math.floor(r() * 3)]), { sway: .3 }); }
    });
    gente(b, r, 7, () => { const x = -.2 + r() * 1.6, z = .9 + r() * 1.2; return inT3(x, z, .1) ? [x, z] : null; });
    for (let i = 0; i < 3; i++) { const x = .2 + i * .35, z = 1.3 + (i % 2) * .3; if (inT3(x, z, .1)) person(b, x, z, i + 2); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Cestería de mimbre (rincón de 3) =====================
  // El mimbre manda: el taller de Tequisquiapan con su portal de arcos y, frente a él, la mercancía apilada:
  // torres de canastas, sillas, baúles y lámparas tejidas colgando; los artesanos tejiendo en el petate junto a
  // los manojos de vara; la calle con los compradores y un par de pirules dando sombra.
  function cesteria3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9840);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9840, 'town');
    const busy = [];
    const MIM = ['#d8b070', '#c8a060', '#b88a4a', '#e2c088'];
    const canasta = (x, y, z, s = 1) => { b.shape('cyl12', V(x, y, z), V(.04 * s, .05 * s, .04 * s), C(MIM[Math.floor(r() * 4)])); b.shape('cyl12', V(x, y + .05 * s, z), V(.043 * s, .008, .043 * s), C('#a07838')); };
    // el taller con su portal
    const hx = .5, hz = .25;
    b.shape('box', V(hx, T, hz - .05), V(1.0, .3, .3), C('#f2dfb8'));
    b.shape('box', V(hx, T + .3, hz), V(1.04, .02, .42), C('#b8543a'));
    arcos(b, hx - .48, hz + .18, hx + .48, hz + .18, 4, .28, '#f2dfb8', true);
    for (let i = 0; i < 4; i++) { const x = hx - .36 + i * .24; bar(b, V(x, T + .27, hz + .1), V(x, T + .2, hz + .1), .002, '#5a4430'); b.shape('oct1', V(x, T + .18, hz + .1), V(.035, .03, .035), C(MIM[i % 4])); }
    busy.push({ x: hx, z: hz, r: .55 });
    // la mercancía: torres de canastas, sillas y baúles
    for (let k = 0; k < 5; k++) { const x = -.05 + k * .26, z = .72 + (k % 2) * .06; for (let j = 0; j < 3 + (k % 2); j++) canasta(x, T + j * .055, z, 1.1 - j * .15); busy.push({ x, z, r: .07 }); }
    for (let i = 0; i < 4; i++) { const x = .1 + i * .2, z = 1.0; b.shape('box', V(x, T, z), V(.08, .05, .07), C(MIM[i])); b.shape('box', V(x, T + .05, z - .03), V(.08, .08, .012), C(MIM[(i + 1) % 4])); busy.push({ x, z, r: .07 }); }
    for (let i = 0; i < 3; i++) { const x = 1.05 + i * .18, z = .85; b.shape('box', V(x, T, z), V(.13, .08, .09), C(MIM[i])); b.shape('box', V(x, T + .08, z), V(.135, .02, .095), C('#a07838')); busy.push({ x, z, r: .08 }); }
    // los artesanos tejiendo y los manojos de vara
    for (let i = 0; i < 3; i++) { const x = .15 + i * .3, z = 1.3; b.shape('box', V(x, T, z), V(.2, .006, .14), C('#d8c08a')); person(b, x, z - .03, i, -.015); canasta(x + .06, T, z + .04, .8); busy.push({ x, z, r: .13 }); }
    for (let k = 0; k < 3; k++) { const x = 1.15 + k * .12, z = 1.2; for (let j = 0; j < 7; j++) b.shape('cyl6', V(x + (j % 3 - 1) * .008, T, z + (Math.floor(j / 3) - 1) * .008), V(.004, .34, .004), C('#b89a6a'), { rot: E(.08, 0, (j - 3) * .03) }); busy.push({ x, z, r: .06 }); }
    gente(b, r, 10, () => { const x = -.3 + r() * 1.9, z = .55 + r() * 1.5; return inT3(x, z, .08) && !hits(busy, x, z) ? [x, z] : null; });
    fill3(b, r, busy, { step: .3, keep: .45, m: .08, test: (x, z) => z > 1.5 || x > 1.6, plant: (x, z) => { if (r() < .5) tree(b, x, T, z, 1.8, r, '#7a9a4a'); else house(b, x, T, z, .2, .15, .14, QRO_CASAS[Math.floor(r() * 8)], Math.atan2(.5 - x, .9 - z), r, 'gable'); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Muñecas de Amealco (rincón de 3) =====================
  // La muñeca gigante manda: la Lele monumental en medio de la plazuela, con su vestido rosa de holanes, el
  // quechquémitl, las trenzas negras con listones de colores y el moño; alrededor, los puestos llenos de muñecas
  // de trapo, el tendedero de muñecas, las artesanas cosiendo y la gente tomándose la foto.
  function munecas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9850);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9850, 'town');
    const busy = [];
    const VEST = ['#e84a8a', '#f2c230', '#2fa3d9', '#5aa860', '#f07a3a', '#9b59b6', '#e8433a'];
    // muñequita: vestido, quechquémitl, cabeza, trenzas y listón (s = tamaño)
    const muneca = (x, y, z, s, i, rot = 0) => {
      const c = VEST[i % VEST.length];
      b.shape('cone8', V(x, y, z), V(.045 * s, .1 * s, .045 * s), C(c));
      if (s > 1) for (let k = 0; k < 2; k++) b.shape('cyl12', V(x, y + (.015 + k * .03) * s, z), V((.042 - k * .01) * s, .008 * s, (.042 - k * .01) * s), C(VEST[(i + 2 + k) % VEST.length]));
      if (s > 1) b.shape('cone4', V(x, y + .07 * s, z), V(.035 * s, .03 * s, .035 * s), C('#fbf6ec'), { rot: E(0, rot + .785, 0) });
      b.shape('oct1', V(x, y + .115 * s, z), V(.022 * s, .024 * s, .02 * s), C('#8a5a3a'));
      b.shape('oct1', V(x, y + .125 * s, z - .004 * s), V(.024 * s, .02 * s, .02 * s), C('#1a1a1a'));
      for (const sd of [-1, 1]) { b.shape('box', V(x + Math.cos(rot) * sd * .018 * s, y + .06 * s, z - Math.sin(rot) * sd * .018 * s), V(.008 * s, .06 * s, .008 * s), C('#1a1a1a')); if (s > 1) b.shape('box', V(x + Math.cos(rot) * sd * .018 * s, y + .055 * s, z - Math.sin(rot) * sd * .018 * s), V(.012 * s, .01 * s, .012 * s), C(VEST[(i + 3) % VEST.length])); }
      if (s > 1) b.shape('box', V(x, y + .14 * s, z), V(.03 * s, .012 * s, .012 * s), C(VEST[(i + 4) % VEST.length]), { rot: E(0, rot, 0) });
    };
    // la plazuela y la Lele gigante en su pedestal
    const mx = .5, mz = .85;
    b.shape('cyl12', V(mx, T - .004, mz), V(.8, .016, .75), C('#e8dcc4'));
    b.shape('cyl12', V(mx, T, mz), V(.2, .08, .2), C(CANT2)); b.shape('cyl12', V(mx, T + .08, mz), V(.18, .02, .18), C(CANT));
    muneca(mx, T + .1, mz, 7.5, 0);
    busy.push({ x: mx, z: mz, r: .35 });
    for (let i = 0; i < 6; i++) { const a = .6 + i * .35; person(b, mx + Math.cos(a) * .48, mz + Math.sin(a) * .44, i); }
    // los puestos con muñecas
    for (const [x, z, a] of [[-.05, .3, .5], [1.05, .3, -.5], [1.25, 1.1, -1.2]]) {
      stall(b, x, z, a, '#e84a8a');
      for (let k = 0; k < 6; k++) { const o = (k % 3 - 1) * .035, d = Math.floor(k / 3) * .03 - .015; muneca(x + Math.cos(a) * o + Math.sin(a) * d, T + .05, z - Math.sin(a) * o + Math.cos(a) * d, .45, k, a); }
      person(b, x - Math.sin(a) * .1, z - Math.cos(a) * .1, 2);
      busy.push({ x, z, r: .15 });
    }
    // el tendedero de muñecas
    const L0 = [-.25, 1.25], L1 = [.35, 1.85];
    for (const P of [L0, L1]) b.shape('box', V(P[0], T, P[1]), V(.015, .26, .015), C('#8a6a4a'));
    bar(b, V(L0[0], T + .25, L0[1]), V(L1[0], T + .25, L1[1]), .003, '#d9c8a8');
    for (let i = 0; i < 6; i++) { const f = (i + .5) / 6; muneca(L0[0] + (L1[0] - L0[0]) * f, T + .17, L0[1] + (L1[1] - L0[1]) * f, .55, i + 1, -.8); }
    busyLine(busy, ...L0, ...L1, .08);
    // las artesanas cosiendo
    for (let i = 0; i < 3; i++) { const x = .9 + i * .15, z = 1.55; b.shape('box', V(x, T, z), V(.12, .006, .1), C('#c8a860')); person(b, x, z, i + 3, -.015); muneca(x + .04, T, z + .04, .4, i); busy.push({ x, z, r: .1 }); }
    gente(b, r, 8, () => { const a = r() * 6.283, d = .4 + r() * .35, x = mx + Math.cos(a) * d, z = mz + Math.sin(a) * d; return hits(busy, x, z) ? null : [x, z]; });
    fill3(b, r, busy, { step: .26, keep: .65, m: .07, test: (x, z) => Math.hypot(x - mx, z - mz) > .85, plant: (x, z) => { if (r() < .7) house(b, x, T, z, .2, .16, .14, QRO_CASAS[Math.floor(r() * 8)], Math.atan2(mx - x, mz - z), r, r() < .6 ? 'gable' : false); else parkTree(b, x, z, 1.1, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  return {
    qro_acueducto7: { name: 'Acueducto de Querétaro · 7', cells: FLOWER7, make: acueducto7 },
    qro_bernal7: { name: 'Peña de Bernal · 7', cells: FLOWER7, make: bernal7 },
    qro_jalpan7: { name: 'Misión de Jalpan · 7', cells: FLOWER7, make: jalpan7 },
    qro_santarosa7: { name: 'Santa Rosa de Viterbo · 7', cells: FLOWER7, make: santarosa7 },
    qro_campanas7: { name: 'Cerro de las Campanas · 7', cells: FLOWER7, make: campanas7 },
    qro_teatro7: { name: 'Teatro de la República · 7', cells: FLOWER7, make: teatro7 },
    qro_zenea7: { name: 'Jardín Zenea y San Francisco · 7', cells: FLOWER7, make: zenea7 },
    qro_sotano7: { name: 'Sótano del Barro · 7', cells: FLOWER7, make: sotano7 },
    qro_chuveje7: { name: 'Cascada El Chuveje · 7', cells: FLOWER7, make: chuveje7 },
    qro_cerrito7: { name: 'El Cerrito · 7', cells: FLOWER7, make: cerrito7 },
    qro_schmoll7: { name: 'Quinta Schmoll · 7', cells: FLOWER7, make: schmoll7 },
    qro_ranas7: { name: 'Zona arqueológica de Ranas · 7', cells: FLOWER7, make: ranas7 },
    qro_tequis7: { name: 'Tequisquiapan · 7', cells: FLOWER7, make: tequis7 },
    qro_conca7: { name: 'Misión de Concá · 7', cells: FLOWER7, make: conca7 },
    qro_corregidora7: { name: 'Monumento a la Corregidora · 7', cells: FLOWER7, make: corregidora7 },
    qro_vinedo3: { name: 'Viñedo · 3', cells: T3, make: vinedo3 },
    qro_queseria3: { name: 'Quesería · 3', cells: T3, make: queseria3 },
    qro_opalos3: { name: 'Mina de ópalos · 3', cells: T3, make: opalos3 },
    qro_lavanda3: { name: 'Campo de lavanda · 3', cells: T3, make: lavanda3 },
    qro_cesteria3: { name: 'Cestería de mimbre · 3', cells: T3, make: cesteria3 },
    qro_munecas3: { name: 'Muñecas de Amealco · 3', cells: T3, make: munecas3 },
  };
}
