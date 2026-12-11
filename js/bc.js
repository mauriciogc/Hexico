// Un solo archivo por estado (11 dic): aquí están todas las joyas y rincones de Baja California, hechos a mano
// (joyas de 7, rincones de 3; ids de estados-piezas.js con su huella: bc_valle7, bc_tacos3…). El norte de la
// península: el Valle de Guadalupe con sus viñedos, la costa del Pacífico con La Bufadora, Ensenada, Rosarito y la
// reja de Playas de Tijuana; Tijuana y Mexicali; el Mar de Cortés con San Felipe y Bahía de los Ángeles; la sierra
// de San Pedro Mártir y el desierto central de cirios y cardones. El monumento manda, con espacio abierto y gente;
// la pieza va llena pero sin relleno diminuto y apretado (la tinta solo marca siluetas); orillas que no se notan.
// Herramientas comunes en mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { palm, palapa, foam, fir, nopal, barrel, saguaro } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste (los tramos de engine.js)
const SIDE = (...t) => k => t[k];
const TP = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const DESIERTO = SIDE('desert', 'desert', 'grass', 'desert', 'desert', 'field');
const COSTA = SIDE('beach', 'beach', 'beach', 'beach', 'grass', 'beach');
const CAMPO = SIDE('field', 'field', 'grass', 'field', 'town', 'field');
const BOSQUE = SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass');
const OSTION = SIDE('water', 'water', 'water', 'water', 'beach', 'beach');
const GRANITO = ['#c8b8a0', '#b8a890', '#d4c4ac', '#a89880'];
const ENCAL = ['#f6f2e8', '#efe8da', '#f2e6cc', '#e8dcc4'];
const TURQ = ['#8ae0d8', '#6ad0d0', '#4ab8c8', '#3aa0c0', '#2f88b0'];
const OSCURO = '#3a2e26';
const COLOR = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#e84a8a', '#9b59b6', '#fbf6ec'];

export function bcPiezas(K) {
  const { T, mesh, floorBlend, person, strip, parkTree } = K;
  const { inF, hits, outerOf, grove, busyLine, humo, banca, iglesia, kiosko, fuente, stall, arcos, globero, T3, inT3, out3, fill3, gente,
    cunas, conMar, puntos, puntos3, YW, YB, sombrilla, mancha, ondula, lado, lancha, garza, pelicano,
    junto, pacifico, estero, roca, pena, volando, casaTeja, tabla, surfista, nadador, paseo, organo, mezquite } = manoKit(K);

  // ---------- reusables de Baja California ----------
  // el cirio: el tronco alto como zanahoria al revés, con sus ramitas finas y su penacho de flores amarillas
  const cirio = (b, r, x, z, s = 1, y = T) => { b.shape('cone6', V(x, y, z), V(.03 * s, .5 * s, .03 * s), C('#8a9a6a')); for (let k = 0; k < 8; k++) { const h = (.05 + k * .05) * s, a = r() * 6.283; b.shape('box', V(x + Math.cos(a) * .015 * s, y + h, z + Math.sin(a) * .015 * s), V(.004, .006, .03 * s), C('#6a7a4a'), { rot: E(0, a, .6) }); } b.shape('ico0', V(x, y + .5 * s, z), V(.015 * s, .02 * s, .015 * s), C('#e8c840')); };
  const ocotillo = (b, r, x, z, s = 1, y = T) => { for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28 + r(); bar(b, V(x, y, z), V(x + Math.cos(a) * .06 * s, y + (.2 + r() * .08) * s, z + Math.sin(a) * .06 * s), .004 * s, '#6a6a48'); } };
  const penon = (b, r, x, z, s = 1, y = T) => { b.shape('ico2', V(x, y - .02, z), V(.12 * s, .1 * s, .1 * s), C(GRANITO[Math.floor(r() * 4)])); if (r() < .5) b.shape('ico2', V(x + .06 * s, y + .06 * s, z), V(.07 * s, .06 * s, .06 * s), C(GRANITO[Math.floor(r() * 4)])); };
  const planta = (b, r, busy, at, yy) => (x, z) => {
    const y = typeof yy === 'function' ? yy(x, z) : yy, t = at ? at(x, z) : 'grass';
    if (t === 'desert') { const u = r(); if (u < .2) saguaro(b, x, y, z, 1.4 + r() * .4, r); else if (u < .32) cirio(b, r, x, z, 1.0, y); else if (u < .47) ocotillo(b, r, x, z, 1.2, y); else if (u < .6) penon(b, r, x, z, 1.2, y); else if (u < .72) barrel(b, x, y, z, 1.2, r); else if (u < .82) mezquite(b, r, x, z, 1.2, y); else return; }
    else if (t === 'beach') { if (r() < .35) palm(b, x, YB, z, 1.2 + r() * .3, r); else return; }
    else if (t === 'forest') { if (r() < .65) fir(b, x, y, z, 1.5 + r() * .3, r); else tree(b, x, y, z, 1.9, r, '#5a7a40'); }
    else if (t === 'field') { if (r() < .45) tree(b, x, y, z, 1.6, r, '#6a8048'); else return; }
    else if (t === 'water' || t === 'sea') return;
    else if (t === 'town') { if (r() < .5) casona(b, r, x, z, Math.atan2(-x, -z), { y }); else palm(b, x, y, z, 1.4, r); }
    else { if (r() < .4) tree(b, x, y, z, 1.7, r, '#7a8a50'); else if (r() < .3) mezquite(b, r, x, z, 1.2, y); else return; }
    busy.push({ x, z, r: .11 });
  };
  const orilla = (b, r, busy, test, { at = null, keep = .6, y = T, m = .05, step = .26 } = {}) => grove(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const orilla3 = (b, r, busy, test, { at = null, keep = .6, y = T, m = .06, step = .26 } = {}) => fill3(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inT3(x, z, .35) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const sierra = (b, x, z, R, n, dh, { sq = .8, cols = null, y0 = T - .02 } = {}) => {
    const CO = cols || ['#a8987a', '#9e8e72', '#94846a', '#8a7a62', '#807058'];
    const RI = i => R * (1 - i / n * .8);
    for (let i = 0; i < n; i++) b.shape('cyl12', V(x, y0 + i * dh, z), V(RI(i), dh + .02, RI(i) * sq), C(CO[Math.min(CO.length - 1, Math.round(i / Math.max(1, n - 1) * (CO.length - 1)))]));
    return (px, pz) => { const d = Math.hypot(px - x, (pz - z) / sq); let k = 0; for (let i = 0; i < n; i++) if (RI(i) > d) k = i + 1; return k ? y0 - T + k * dh : 0; };
  };
  const loma = LOM => (x, z) => { let m = 0; for (const [lx, lz, rx, rz, h] of LOM) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
  const lomas = (b, LOM) => { for (const [x, z, rx, rz, h, col] of LOM) b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C(col)); return loma(LOM); };
  const casona = (b, r, x, z, a, { w = .24, d = .2, h = .17, y = T, col = null } = {}) => { const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0), f = d / 2 + .003; b.shape('box', V(x, y - .02, z), V(w, h + .02, d), C(col || ENCAL[Math.floor(r() * 4)]), { rot: R }); b.shape('box', V(x, y + h, z), V(w + .012, .025, d + .012), C('#d8ccb4'), { rot: R }); b.shape('box', V(x + s * f - c * w * .22, y, z + c * f + s * w * .22), V(.05, .12, .004), C('#6a4428'), { rot: R }); b.shape('box', V(x + s * f + c * w * .2, y + .05, z + c * f - s * w * .2), V(.045, .07, .004), C('#2a2e36'), { rot: R }); };
  // edificio moderno con franjas de ventanas (mira hacia a)
  const edificio = (b, r, x, z, w, d, h, a = 0, col = null) => { const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0); b.shape('box', V(x, T, z), V(w, h, d), C(col || ['#e8e2d6', '#d8d4cc', '#c8c4bc', '#f2e6cc'][Math.floor(r() * 4)]), { rot: R }); for (let y = .06; y < h - .03; y += .07) b.shape('box', V(x + s * (d / 2 + .003), T + y, z + c * (d / 2 + .003)), V(w * .9, .03, .004), C(['#8fb4c8', '#7fa4bc', '#a0c0d0'][Math.floor(r() * 3)]), { rot: R }); b.shape('box', V(x, T + h, z), V(w + .01, .015, d + .01), C('#8a8680'), { rot: R }); };
  // la bandera monumental en su asta altísima
  const bandera = (b, x, y, z, H = 1.3, FW = .6) => { b.shape('cyl12', V(x, y - .02, z), V(.07, .05, .07), C('#c8c0b0')); b.shape('cyl12', V(x, y, z), V(.016, H, .016), C('#d8d8d4')); const FH = FW * .62; for (const [col, k] of [['#2a7a4a', 0], ['#fbfaf6', 1], ['#c8302a', 2]]) b.shape('box', V(x + .02 + FW / 6 + k * FW / 3, y + H - .04 - FH / 2, z), V(FW / 3, FH, .006), C(col)); b.shape('ico1', V(x + .02 + FW / 2, y + H - .04 - FH / 2, z + .005), V(.03, .035, .004), C('#8a6a3a')); };
  const yate = (b, x, z, a) => { const s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x, YW - .01, z), V(.12, .06, .36), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('cone4', V(x + s * .21, YW - .01, z + c * .21), V(.085, .1, .045), C('#fbfaf6'), { rot: E(Math.PI / 2, a, 0) }); b.shape('box', V(x + s * .03, YW + .05, z + c * .03), V(.1, .07, .14), C('#f2efe6'), { rot: E(0, a, 0) }); b.shape('box', V(x + s * .03, YW + .12, z + c * .03), V(.11, .008, .16), C('#2a4a6a'), { rot: E(0, a, 0) }); };
  const lobo = (b, x, y, z, a) => { b.shape('oct1', V(x, y + .015, z), V(.02, .016, .045), C('#6a5a4a'), { rot: E(0, a, 0) }); b.shape('oct1', V(x + Math.sin(a) * .035, y + .035, z + Math.cos(a) * .035), V(.012, .014, .014), C('#6a5a4a')); };
  const caballo = (b, r, x, z, a, col, y = T) => { const s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x, y + .05, z), V(.035, .035, .1), C(col), { rot: E(0, a, 0) }); for (const [u, v] of [[-.012, -.035], [.012, -.035], [-.012, .035], [.012, .035]]) b.shape('box', V(x + c * u + s * v, y, z - s * u + c * v), V(.008, .05, .008), C(col)); b.shape('box', V(x + s * .06, y + .09, z + c * .06), V(.02, .05, .025), C(col), { rot: E(.5, a, 0) }); person(b, x, z, Math.floor(r() * 6), y - T + .065); };

  // ===================== Valle de Guadalupe =====================
  // Los viñedos mandan: las hileras de vid que suben y bajan por las lomas secas del valle, verdes y con sus racimos;
  // la vinícola moderna de concreto, madera y cristal, metida en la loma, con su terraza de cata, las barricas y la
  // gente con sus copas; los encinos y las rocas redondas de granito; el camino de tierra con la troca.
  function valle7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15000);
    const W = cunas(FLOWER7, lado(FLOWER7, CAMPO, () => 'field')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => CAMPO(k)), 15000, W.piso);
    const busy = [];
    // las lomas secas del valle
    const hy = lomas(b, [[-1.2, -1.6, 1.3, .7, .4, '#b8a878'], [1.1, -1.5, 1.1, .6, .34, '#c0b080'], [.3, 1.6, .9, .45, .18, '#b8a878']]);
    // la vinícola moderna: el bloque de concreto metido en la loma, la madera, el cristal y la terraza de cata
    const VX = .2, VZ = -.85;
    b.shape('box', V(VX, T, VZ), V(.8, .22, .36), C('#b8b0a4')); b.shape('box', V(VX - .15, T + .22, VZ - .05), V(.5, .14, .26), C('#8a6a48')); b.shape('box', V(VX, T + .36, VZ - .05), V(.84, .02, .3), C('#a8a49a'));
    b.shape('box', V(VX + .1, T + .05, VZ + .181), V(.5, .14, .004), C('#8fb4c8')); b.shape('box', V(VX - .15, T + .25, VZ + .081), V(.42, .08, .004), C('#8fb4c8'));
    b.shape('box', V(VX + .1, T + .002, VZ + .35), V(.7, .012, .3), C('#a88158')); for (let k = 0; k < 9; k++) b.shape('box', V(VX - .25 + k * .09, T + .01, VZ + .5), V(.006, .06, .006), C('#5a4a3a'));
    for (let k = 0; k < 3; k++) { const x = VX - .15 + k * .2, z = VZ + .32; b.shape('cyl12', V(x, T, z), V(.04, .05, .04), C('#fbfaf6')); for (const sd of [-1, 1]) { person(b, x + sd * .06, z, k * 2 + (sd > 0 ? 1 : 0)); b.shape('cone4', V(x + sd * .06 + .012, T + .055, z + .012), V(.006, .015, .006), C('#a8203a'), { rot: E(Math.PI, 0, 0) }); } }
    for (let k = 0; k < 4; k++) b.shape('cyl12', V(VX + .45, T + .03, VZ + .1 - k * .07), V(.03, .07, .03), C('#8a5a3a'), { rot: E(0, 0, Math.PI / 2) });
    busy.push({ x: VX, z: VZ, r: .45 }, { x: VX + .1, z: VZ + .35, r: .38 }, { x: VX - .3, z: VZ, r: .28 }, { x: VX + .35, z: VZ, r: .28 });
    // las hileras de vid que suben y bajan por las lomas, con sus racimos
    for (let row = 0; row < 12; row++) { const z = -.2 + row * .19, A = .15; for (let x = -2.3; x < 2.3; x += .14) { const zz = z + x * A; if (!inF(x, zz, .04) || hits(busy, x, zz)) continue; const y = T + hy(x, zz) - .01; b.shape('box', V(x, y, zz), V(.012, .08, .012), C('#6a5040')); b.shape('ico0', V(x, y + .085, zz), V(.05, .035, .035), C(['#5a8a3a', '#6a9440', '#4f7f34'][Math.floor(r() * 3)])); if (r() < .3) b.shape('ico0', V(x + .02, y + .06, zz + .03), V(.012, .018, .012), C('#4a2a4a')); } }
    // el camino de tierra con la troca, las rocas redondas de granito y los encinos
    for (let i = 0; i < 16; i++) { const t = i / 15, x = 2.0 - t * 1.7, z = 1.8 - t * 2.2; if (!inF(x, z, .02) || hits(busy, x, z, -.1)) continue; b.shape('box', V(x, T + hy(x, z) + .002, z), V(.12, .008, .16), C('#d8c4a0'), { rot: E(0, .65, 0) }); }
    { const x = 1.3, z = .8; b.shape('box', V(x, T + .02, z), V(.07, .035, .16), C('#5a6a4a'), { rot: E(0, .65, 0) }); b.shape('box', V(x + .018, T + .055, z + .024), V(.066, .035, .06), C('#5a6a4a'), { rot: E(0, .65, 0) }); }
    for (const [x, z] of [[-1.8, .5], [1.8, -.6], [-1.2, -1.0], [1.6, 1.2]]) { if (!inF(x, z, .1)) continue; penon(b, r, x, z, 1.5, T + hy(x, z)); tree(b, x + .2, T + hy(x, z), z + .05, 2.0, r, '#5a7040'); }
    g.add(mesh(b));
    return g;
  }

  // ===================== La Bufadora =====================
  // El géiser manda: en la punta del acantilado de roca, la grieta por donde el mar entra y sale disparado hacia el
  // cielo en un chorro blanco enorme con su espuma (sube y baja); el mirador de barandal con la gente mojándose; el
  // andador que baja entre los puestos de artesanías, churros y pulpos; el mar azul rompiendo en las rocas.
  function bufadora7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15010);
    const tierra = (x, z) => z < .4 - x * .4 + Math.sin(x * 2) * .1;
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : tierra(x, z) ? 'beach' : 'sea', (x, z) => tierra(x, z) ? 'desert' : 'sea')), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 15010, W.piso);
    const busy = [], mar = (x, z) => !tierra(x, z);
    pacifico(b, r, (x, z) => mar(x, z) ? 'sea' : 'beach');
    // el acantilado de roca: bloques que suben desde el mar en la orilla de la tierra
    const CH = .35;
    for (const [x, z] of puntos(.17, r)) { if (mar(x, z)) continue; const borde = mar(x + .2, z + .2) || mar(x, z + .25); b.shape('box', V(x, YW - .02, z), V(.18, CH + T - YW + .02 - (borde ? .05 : 0), .16), C(['#7a6e62', '#8a7e70', '#6a5e54', '#9a8e7e'][Math.floor(r() * 4)]), { rot: E(0, r() * .3, 0) }); if (borde && r() < .6) { roca(b, r, x + .15, z + .15, 1.3); foam(b, x + .2, YW + .004, z + .2, .12, r() * 6); } }
    // la grieta en la punta, el mirador con barandal y la gente mojándose
    const GX = .9, GZ = .1; b.shape('box', V(GX, YW - .02, GZ), V(.08, CH + T - YW + .05, .4), C('#2a2420'), { rot: E(0, .8, 0) });
    { const x = GX - .35, z = GZ - .3, y = T + CH; b.shape('box', V(x, y - .01, z), V(.4, .03, .26), C('#c8b89a')); for (let k = 0; k < 7; k++) b.shape('box', V(x - .18 + k * .06, y, z + .14), V(.008, .07, .008), C('#5a4a3a')); b.shape('box', V(x, y + .07, z + .14), V(.38, .008, .008), C('#5a4a3a')); for (let k = 0; k < 7; k++) person(b, x - .15 + k * .05, z + .06, k, CH); }
    busy.push({ x: GX, z: GZ, r: .3 }, { x: GX - .35, z: GZ - .3, r: .25 });
    // el andador que baja entre los puestos de artesanías, churros y pulpos
    const AN = []; for (let i = 0; i <= 12; i++) { const t = i / 12; AN.push([-1.7 + t * 2.0, -1.4 + t * 1.0]); }
    for (let i = 0; i < AN.length - 1; i++) { const [x0, z0] = AN[i], [x1, z1] = AN[i + 1]; if (!inF(x0, z0, .02)) continue; b.shape('box', V((x0 + x1) / 2, T + CH + .005, (z0 + z1) / 2), V(.16, .01, Math.hypot(x1 - x0, z1 - z0) + .02), C('#d8ccb0'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); busy.push({ x: x0, z: z0, r: .1 }); }
    for (let k = 0; k < 8; k++) { const [x, z] = AN[1 + k]; for (const sd of [-1, 1]) { const px = x + sd * .17, pz = z - sd * .12; if (!inF(px, pz, .1) || mar(px, pz)) continue; for (const [dx, dz] of [[-.05, -.04], [.05, -.04], [-.05, .04], [.05, .04]]) b.shape('box', V(px + dx, T + CH, pz + dz), V(.006, .12, .006), C('#d8d0c0')); b.shape('box', V(px, T + CH + .12, pz), V(.13, .008, .1), C(COLOR[(k + (sd > 0 ? 3 : 0)) % 7])); b.shape('box', V(px, T + CH, pz), V(.1, .05, .07), C('#a88158')); busy.push({ x: px, z: pz, r: .08 }); } }
    gente(b, r, 16, () => { const t = r(), x = -1.7 + t * 2.0 + (r() - .5) * .1, z = -1.4 + t * 1.0; return inF(x, z, .1) ? [x, z, CH] : null; });
    // el desierto y los cardones en lo alto
    for (const [x, z] of puntos(.3, r)) { if (mar(x, z) || hits(busy, x, z, .03) || r() < .55) continue; if (r() < .5) saguaro(b, x, T + CH, z, 1.2, r); else ocotillo(b, r, x, z, 1.1, T + CH); busy.push({ x, z, r: .1 }); }
    g.add(mesh(b));
    // el chorro blanco que sube y baja por la grieta
    const cb = new Builder(); for (let k = 0; k < 7; k++) cb.shape('oct1', V((k % 2) * .03, k * .12, (k % 3) * .02), V(.08 + k * .025, .08, .08 + k * .02), C(k % 2 ? '#fbfdfd' : '#e8f4f6'));
    const chorro = mesh(cb); chorro.castShadow = false; chorro.position.set(GX, YW, GZ); g.add(chorro);
    g.userData.update = t => { const f = (t * .35) % 1, k = f < .35 ? Math.sin(f / .35 * Math.PI / 2) : Math.max(0, 1 - (f - .35) / .4); chorro.scale.set(.6 + k * .5, .05 + k * 1.1, .6 + k * .5); chorro.visible = k > .02; };
    g.userData.update(.2);
    return g;
  }

  // ===================== Catedral de Mexicali =====================
  // La catedral manda: la catedral de Nuestra Señora de Guadalupe, clara, con su fachada de columnas, su torre alta
  // de campanario con remate y la cúpula; el atrio y la plaza con las palmeras altísimas en fila, las bancas a la
  // sombra; al lado, la Chinesca con sus faroles rojos colgados y su arco; la gente, el calor y los vendedores.
  function mexicali7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15020);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 15020, W.piso);
    const busy = [], CL = '#f2e8d4', CL2 = '#d8c8a8';
    // la catedral: nave, cúpula, fachada de columnas y la torre alta
    const CX = -.1, CZ = -1.1, FZ = CZ + .38;
    b.shape('box', V(CX, T, CZ - .1), V(.52, .34, .8), C(CL)); b.shape('box', V(CX, T + .34, CZ - .1), V(.54, .02, .82), C(CL2));
    b.shape('cyl12', V(CX, T + .36, CZ - .3), V(.16, .1, .16), C(CL)); b.shape('ico1', V(CX, T + .46, CZ - .3), V(.16, .17, .16), C('#d8a060')); b.shape('box', V(CX, T + .62, CZ - .3), V(.006, .06, .006), C('#3a3a3a'));
    b.shape('box', V(CX, T, FZ), V(.4, .46, .07), C(CL)); for (const sd of [-1, -.35, .35, 1]) b.shape('cyl6', V(CX + sd * .14, T, FZ + .045), V(.016, .4, .016), C(CL2)); b.shape('cone4', V(CX, T + .46, FZ), V(.22, .12, .04), C(CL2), { rot: E(0, .785, 0) });
    b.shape('box', V(CX, T, FZ + .037), V(.1, .18, .004), C('#5a3a22')); b.shape('cyl12', V(CX, T + .18, FZ + .037), V(.05, .004, .05), C('#5a3a22'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(CX, T + .3, FZ + .038), V(.06, .08, .004), C('#4a6aa0'));
    { const tx = CX + .34, tz = FZ - .05; let y = T, w = .2; b.shape('box', V(tx, y, tz), V(w, .6, w), C(CL)); y += .6; for (let k = 0; k < 3; k++) { w *= .84; b.shape('box', V(tx, y, tz), V(w + .03, .02, w + .03), C(CL2)); b.shape('box', V(tx, y + .02, tz), V(w, .16, w), C(CL)); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(tx + u * (w / 2 + .002), y + .05, tz + v * (w / 2 + .002)), V(v ? w * .44 : .004, .09, u ? w * .44 : .004), C(OSCURO)); y += .18; } b.shape('ico1', V(tx, y, tz), V(w * .5, w * .7, w * .5), C('#d8a060')); b.shape('box', V(tx, y + w * .65, tz), V(.006, .07, .006), C('#3a3a3a')); b.shape('box', V(tx, y + w * .65 + .045, tz), V(.035, .006, .006), C('#3a3a3a')); }
    busy.push({ x: CX, z: CZ, r: .6 }, { x: CX + .34, z: FZ - .05, r: .15 });
    // la plaza con las palmeras altísimas en fila y las bancas a la sombra
    b.shape('box', V(-.1, T + .002, .45), V(1.6, .008, 1.4), C('#e8dcc4'));
    for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) { const x = -.1 + sd * .6, z = -.25 + k * .35; palm(b, x, T, z, 2.3, r, false); busy.push({ x, z, r: .07 }); if (k % 2) banca(b, x - sd * .12, z, 1.57); }
    fuente(b, -.1, .5, .8, CL, CL2); busy.push({ x: -.1, z: .5, r: .2 });
    gente(b, r, 26, () => { const x = -.1 + (r() - .5) * 1.4, z = -.5 + r() * 1.6; return hits(busy, x, z, -.02) ? null : [x, z]; });
    // al lado, la Chinesca: el arco rojo, los faroles colgados y los restaurantes
    { const x = 1.4, z = .3; for (const sd of [-1, 1]) b.shape('box', V(x + sd * .2, T, z), V(.05, .34, .05), C('#c8302a')); b.shape('box', V(x, T + .34, z), V(.52, .04, .08), C('#c8302a')); b.shape('cone4', V(x, T + .38, z), V(.36, .08, .1), C('#2a6a4a'), { rot: E(0, 0, 0) }); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .24, T + .38, z), V(.06, .03, .1), C('#2a6a4a'), { rot: E(0, 0, sd * -.4) }); busy.push({ x, z, r: .26 }); }
    const gl = b.glow; b.glow = 1; for (let k = 0; k < 6; k++) { const x = 1.2 + (k % 2) * .4, z = .7 + Math.floor(k / 2) * .3; b.shape('oct1', V(x, T + .3, z), V(.03, .04, .03), C('#e8302a')); b.shape('box', V(x, T + .34, z), V(.004, .04, .004), C('#3a3a3a')); } b.glow = gl;
    for (const [x, z] of [[1.6, .9], [1.5, 1.4], [1.0, 1.5]]) { if (!inF(x, z, .15)) continue; b.shape('box', V(x, T, z), V(.3, .22, .2), C(['#f2d8b8', '#e8c8a0', '#c8302a'][Math.floor(r() * 3)])); b.shape('box', V(x, T + .18, z + .101), V(.2, .04, .004), C('#f2c230')); busy.push({ x, z, r: .18 }); }
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at: () => 'town', keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Arco de Tijuana =====================
  // El arco manda: el Arco Monumental de metal que se levanta en curva sobre la Avenida Revolución, con su reloj en
  // lo alto; la avenida con los coches y los taxis, los comercios de colores con sus letreros, las farmacias y los
  // bares; las carretas de los «burros cebra» para la foto; la gente paseando; los edificios del centro.
  function arco7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15030);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 15030, W.piso);
    const busy = [];
    // la avenida Revolución de norte a sur con los coches y los taxis
    strip(b, 0, -2.6, 0, 2.6, .5, '#8f8a80', T + .002); for (const sd of [-1, 1]) strip(b, sd * .33, -2.6, sd * .33, 2.6, .14, '#e6dcc8', T + .003);
    for (let z = -2.4; z < 2.4; z += .3) b.shape('box', V(0, T + .004, z), V(.012, .003, .14), C('#f2efe6'));
    busyLine(busy, 0, -2.6, 0, 2.6, .4);
    for (const [x, z, a, col] of [[-.12, -1.2, 0, '#f2c230'], [.12, -.3, Math.PI, '#e8433a'], [-.12, .7, 0, '#fbfaf6'], [.12, 1.5, Math.PI, '#2a6ab8'], [-.12, 2.0, 0, '#f2c230']]) { if (!inF(x, z, .1)) continue; b.shape('box', V(x, T + .02, z), V(.07, .035, .14), C(col), { rot: E(0, a, 0) }); b.shape('box', V(x, T + .05, z), V(.064, .03, .07), C(col), { rot: E(0, a, 0) }); }
    // el Arco Monumental (rehecho 11 dic): dos tubos de acero plateado en curva parabólica, uno delante y otro detrás,
    // unidos por travesaños, que nacen de sus bases de concreto a los lados de la avenida y suben altísimos; en lo
    // alto, colgado entre los dos tubos, el reloj redondo
    const AZ = -.1, AR = .9, AH = 1.25, N = 20;
    const P = (k, dz) => { const t = k / N * 2 - 1; return V(t * AR, T + .06 + AH * (1 - t * t), AZ + dz); };
    for (const dz of [-.07, .07]) for (let k = 0; k < N; k++) bar(b, P(k, dz), P(k + 1, dz), .035, k % 2 ? '#c8ccd2' : '#b8bec6');
    for (let k = 1; k < N; k += 2) bar(b, P(k, -.07), P(k, .07), .015, '#a8aeb4');
    for (let k = 2; k < N - 1; k += 4) { bar(b, P(k, -.07), P(k + 2, .07), .01, '#a8aeb4'); }
    for (const sd of [-1, 1]) { b.shape('box', V(sd * AR, T, AZ), V(.2, .07, .26), C('#a8a49a')); busy.push({ x: sd * AR, z: AZ, r: .16 }); }
    { const y = T + .06 + AH - .16; bar(b, V(0, y + .14, AZ - .07), V(0, y + .06, AZ), .008, '#5a5a5a'); bar(b, V(0, y + .14, AZ + .07), V(0, y + .06, AZ), .008, '#5a5a5a'); b.shape('cyl12', V(0, y, AZ), V(.07, .03, .07), C('#2a2a2a'), { rot: E(Math.PI / 2, 0, 0) }); for (const sd of [-1, 1]) { b.shape('cyl12', V(0, y, AZ + sd * .016), V(.058, .004, .058), C('#fbf8ee'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(0, y + .015, AZ + sd * .02), V(.004, .035, .002), C('#2a2a2a')); b.shape('box', V(.012, y, AZ + sd * .02), V(.03, .004, .002), C('#2a2a2a')); } }
    // los comercios de colores con sus letreros a los dos lados de la avenida
    const COL = ['#f2c230', '#e8846a', '#7fc4d4', '#f4b6c8', '#a6d8a0', '#c8b4e0', '#e8433a', '#2fa3d9'];
    for (const sd of [-1, 1]) for (let k = 0; k < 7; k++) { const x = sd * .62, z = -1.9 + k * .6; if (!inF(x, z, .18) || hits(busy, x, z, -.1)) continue; const h = .24 + (k % 3) * .08, a = sd > 0 ? -Math.PI / 2 : Math.PI / 2; b.shape('box', V(x, T, z), V(.28, h, .5), C(COL[(k + (sd > 0 ? 3 : 0)) % 8])); b.shape('box', V(x - sd * .141, T + h - .06, z), V(.004, .05, .4), C(COL[(k + 5) % 8])); b.shape('box', V(x - sd * .141, T + .02, z), V(.004, .1, .3), C('#5a6a7a')); const gl = b.glow; b.glow = 1; b.shape('box', V(x - sd * .143, T + h - .06, z), V(.002, .03, .3), C('#fff1b8')); b.glow = gl; busy.push({ x, z, r: .26 }); }
    // las carretas de los burros cebra para la foto y la gente paseando
    for (const [x, z] of [[-.4, .9], [.4, -1.0]]) { const a = x > 0 ? Math.PI : 0; b.shape('box', V(x, T + .05, z), V(.035, .035, .1), C('#fbfaf6'), { rot: E(0, a, 0) }); for (let k = 0; k < 4; k++) b.shape('box', V(x, T + .052, z - .04 + k * .025), V(.036, .036, .008), C('#2a2a2a'), { rot: E(0, a, 0) }); for (const [u, v] of [[-.012, -.035], [.012, -.035], [-.012, .035], [.012, .035]]) b.shape('box', V(x + u, T, z + v), V(.008, .05, .008), C('#fbfaf6')); b.shape('box', V(x, T + .09, z + .06), V(.02, .05, .025), C('#fbfaf6'), { rot: E(.5, a, 0) }); b.shape('box', V(x, T + .06, z - .14), V(.08, .06, .1), C('#e8433a')); person(b, x + .06, z, 3); }
    gente(b, r, 32, () => { const sd = r() < .5 ? -1 : 1, x = sd * (.33 + (r() - .5) * .1), z = -2.2 + r() * 4.4; return inF(x, z, .1) && !hits(busy, x, z, -.2) ? [x, z] : null; });
    // los edificios del centro detrás
    for (const [x, z] of [[-1.4, -.8], [1.4, -.9], [-1.5, .6], [1.5, .5], [-1.2, 1.5], [1.3, 1.5]]) { if (!inF(x, z, .2) || hits(busy, x, z, -.05)) continue; edificio(b, r, x, z, .36, .3, .35 + r() * .5, x > 0 ? -Math.PI / 2 : Math.PI / 2); busy.push({ x, z, r: .22 }); }
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at: () => 'town', keep: .35 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Playas de Tijuana =====================
  // La reja manda: la barda de postes de acero oxidado que corre por la playa de tierra adentro y se mete al mar,
  // con sus listones y sus mensajes de colores amarrados; el faro blanco en la loma, la plaza de toros junto al mar,
  // el malecón con sus palmas, los puestos y la gente; las olas del Pacífico rompiendo en los postes.
  function playas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15040);
    const orZ = x => .35 + Math.sin(x * .7) * .08;
    const dentro = (x, z) => z > orZ(x) + .05 ? 'sea' : z > orZ(x) - .3 ? 'beach' : z < -1.5 ? 'grass' : 'town';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 15040, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    pacifico(b, r, at);
    for (let k = 0; k < 2; k++) for (let x = -2.3; x < 2.3; x += .2) { const z = orZ(x) + .15 + k * .38; if (mar(x, z) && inF(x, z, .05)) foam(b, x, YW + .005, z, .14, Math.PI / 2); }
    // la reja de postes de acero oxidado que corre de tierra adentro y se mete al mar, con sus listones
    const RX = -.55;
    for (let z = -2.5; z < 2.0; z += .06) { if (!inF(RX, z, .02)) continue; const y0 = mar(RX, z) ? YW - .03 : T - .02, h = .42 + (mar(RX, z) ? T - YW : 0); b.shape('box', V(RX, y0, z), V(.022, h, .022), C(['#7a4a32', '#8a5a3a', '#6a3e2a'][Math.floor(r() * 3)])); if (!mar(RX, z) && r() < .3) b.shape('box', V(RX + .015, T + .12 + r() * .2, z), V(.004, .05, .03), C(COLOR[Math.floor(r() * 7)])); }
    for (let z = -2.5; z < 2.0; z += .25) busy.push({ x: RX, z, r: .1 });
    for (let k = 0; k < 6; k++) foam(b, RX + (r() - .5) * .2, YW + .005, orZ(RX) + .3 + k * .25, .12, Math.PI / 2);
    // la gente del lado de acá con sus listones y el jardín de la amistad
    for (let k = 0; k < 6; k++) person(b, RX + .1, -.6 + k * .14, k);
    // el faro blanco en la loma y la plaza de toros junto al mar
    const hy = lomas(b, [[.6, -1.6, .9, .55, .32, '#a8a070']]);
    { const x = .6, z = -1.6, y = T + hy(x, z) - .02; b.shape('box', V(x, y, z), V(.12, .06, .12), C('#fbfaf6')); b.shape('cyl12', V(x, y + .06, z), V(.045, .45, .045), C('#fbfaf6')); b.shape('cyl12', V(x, y + .51, z), V(.06, .012, .06), C('#3a3a3a')); const gl = b.glow; b.glow = 1; b.shape('cyl12', V(x, y + .522, z), V(.035, .045, .035), C('#fff1b8')); b.glow = gl; b.shape('cone8', V(x, y + .567, z), V(.045, .04, .045), C('#c8302a')); busy.push({ x, z, r: .15 }); }
    { const x = 1.3, z = -.4; b.shape('cyl12', V(x, T, z), V(.42, .26, .42), C('#e8dcc0')); b.shape('cyl12', V(x, T + .002, z), V(.3, .262, .3), C('#c8a878')); for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283; b.shape('box', V(x + Math.cos(a) * .421, T + .1, z + Math.sin(a) * .421), V(.004, .08, .05), C('#8a6a48'), { rot: E(0, -a, 0) }); } b.shape('cyl12', V(x, T + .26, z), V(.44, .02, .44), C('#c8302a')); busy.push({ x, z, r: .48 }); }
    // el malecón con sus palmas, los puestos y la gente
    for (let x = RX + .15; x < 2.3; x += .1) { const z = orZ(x) - .35; if (!inF(x, z, .02)) continue; b.shape('box', V(x, T + .002, z), V(.11, .01, .2), C('#e6dcc8')); }
    for (let x = RX + .3; x < 2.2; x += .45) { const z = orZ(x) - .55; if (inF(x, z, .1) && !hits(busy, x, z)) palm(b, x, T, z, 1.5, r); }
    for (let k = 0; k < 3; k++) { const x = .2 + k * .4, z = orZ(.2 + k * .4) - .7; if (hits(busy, x, z)) continue; stall(b, x, z, 0, COLOR[k]); person(b, x, z + .1, k); busy.push({ x, z, r: .1 }); }
    gente(b, r, 18, () => { const x = RX + .2 + r() * 2.2, z = orZ(x) - .2 - r() * .3; return hits(busy, x, z, -.03) || !inF(x, z, .12) ? null : [x, z]; });
    for (const [x, z] of puntos(.22, r)) { if (at(x, z) !== 'beach' || hits(busy, x, z) || x < RX || r() < .82) continue; person(b, x, z, Math.floor(r() * 6), YB - T); }
    // del otro lado de la reja, el pastizal vacío
    orilla(b, r, busy, (x, z) => (x < RX - .2 && !mar(x, z)) || (at(x, z) === 'town' && x > RX && !hits(busy, x, z, .05)), { at: (x, z) => x < RX ? 'grass' : 'town', keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Ensenada =====================
  // El puerto manda: la bandera monumental en la plaza del malecón, altísima; el crucero blanco gigante atracado en
  // el muelle; el malecón con sus palmas y su gente, el mercado de mariscos, los barcos de pesca y las pangas; los
  // lobos marinos echados en la boya; los cerros de la bahía detrás con sus casas.
  function ensenada7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15050);
    const orZ = x => .3 + Math.sin(x * .7) * .08;
    const dentro = (x, z) => z > orZ(x) + .05 ? 'sea' : z < -1.5 ? 'grass' : 'town';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 15050, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    pacifico(b, r, at);
    // el malecón con su muro al mar, el andador y las palmas
    for (let x = -2.45; x < 2.45; x += .1) { const z = orZ(x); if (!inF(x, z - .1, .02)) continue; b.shape('box', V(x, YW - .02, z + .02), V(.11, T - YW + .03, .06), C('#c8c0b0')); b.shape('box', V(x, T - .001, z - .14), V(.12, .012, .3), C('#e6dcc8')); }
    for (let x = -2.1; x < 2.2; x += .5) { const z = orZ(x) - .36; if (inF(x, z, .1)) palm(b, x, T, z, 1.5, r); }
    busyLine(busy, -2.4, orZ(0) - .14, 2.4, orZ(0) - .14, .2);
    // la bandera monumental en su plaza
    { const x = -.8, z = orZ(-.8) - .6; b.shape('cyl12', V(x, T + .002, z), V(.3, .01, .3), C('#d8ccb4')); bandera(b, x, T, z, 1.45, .7); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; person(b, x + Math.cos(a) * .25, z + Math.sin(a) * .25, k); } busy.push({ x, z, r: .32 }); }
    // el crucero blanco gigante atracado en el muelle
    { const x = .5, z = orZ(.5) + .55, L = 2.0; b.shape('box', V(x, T - .01, z - .18), V(L, .02, .14), C('#c8c4ba')); b.shape('box', V(x, YW - .02, z), V(L, .16, .32), C('#fbfaf6')); b.shape('box', V(x, YW - .02, z), V(L + .01, .04, .33), C('#2a3a5a'));
      for (let k = 0; k < 4; k++) { b.shape('box', V(x - .1, YW + .14 + k * .07, z), V(L * (.8 - k * .12), .07, .26 - k * .03), C(k % 2 ? '#f2efe6' : '#fbfaf6')); for (let j = 0; j < 12; j++) b.shape('box', V(x - .1 - L * (.38 - k * .06) + j * L * (.8 - k * .12) / 11, YW + .17 + k * .07, z + .13 - k * .015), V(.03, .02, .004), C('#3a5a7a')); }
      b.shape('box', V(x + .3, YW + .42, z), V(.1, .12, .1), C('#c8302a')); b.shape('cone4', V(x + L / 2 + .08, YW - .02, z), V(.16, .2, .08), C('#fbfaf6'), { rot: E(0, 0, -Math.PI / 2) }); busy.push({ x, z: z - .18, r: .2 }); }
    // el mercado de mariscos, los barcos de pesca, las pangas y los lobos marinos en la boya
    { const x = 1.5, z = orZ(1.5) - .55; b.shape('box', V(x, T, z), V(.5, .2, .3), C('#e8e2d6')); b.gable(x, T + .2, z, .53, .33, .08, C('#2a6ab8'), Math.PI / 2); b.shape('box', V(x, T + .16, z + .151), V(.3, .04, .004), C('#e8433a')); for (let k = 0; k < 4; k++) person(b, x - .18 + k * .12, z + .2, k); busy.push({ x, z, r: .3 }); }
    for (const [x, z, a] of [[-1.6, 1.0, .3], [-1.0, 1.5, .5]]) if (mar(x, z) && inF(x, z, .14)) lancha(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 6)], 2);
    { const x = -1.9, z = .9; b.shape('cyl12', V(x, YW - .02, z), V(.12, .06, .12), C('#e8433a')); for (let k = 0; k < 4; k++) lobo(b, x + Math.cos(k * 1.6) * .06, YW + .04, z + Math.sin(k * 1.6) * .06, k * 1.6); }
    for (let k = 0; k < 5; k++) pelicano(b, -2 + k * .9, T + .04, orZ(-2 + k * .9) + .01, 1.5);
    gente(b, r, 22, () => { const x = -2.1 + r() * 4.2, z = orZ(x) - .06 - r() * .2; return hits(busy, x, z, -.1) || !inF(x, z, .15) ? null : [x, z]; });
    // los cerros de la bahía detrás con sus casas
    const hy = lomas(b, [[-.8, -1.9, 1.4, .6, .42, '#9a9468'], [1.3, -1.8, 1.0, .55, .34, '#a8a070']]);
    grove(b, r, busy, { step: .28, keep: .75, m: .08, test: (x, z) => z < orZ(x) - .75 && !hits(busy, x, z, .04), plant: (x, z) => { const y = T + hy(x, z); if (r() < .6) casona(b, r, x, z, Math.atan2(-x, -z + 2), { y, col: ['#f6f2e8', '#f2d8b8', '#c8d8d8', '#f6dc98', '#e8c8a0'][Math.floor(r() * 5)] }); else palm(b, x, y, z, 1.3, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Sierra de San Pedro Mártir =====================
  // La sierra manda: el Picacho del Diablo, el pico de granito más alto de la península, con sus paredes grises en
  // capas y su cumbre doble; el bosque alto de pinos y abetos en la meseta; en el filo, el observatorio astronómico
  // con sus cúpulas blancas y su telescopio grande; el cóndor de California planeando; los venados y los campistas.
  function sanpedro7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15060);
    const W = cunas(FLOWER7, lado(FLOWER7, BOSQUE, () => 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => BOSQUE(k)), 15060, W.piso);
    const busy = [];
    // el Picacho del Diablo de granito, con su cumbre doble
    const GC = ['#7a8a5a', '#8a8a78', '#9a958c', '#a8a298', '#b4aea4', '#c0bab0', '#ccc6bc'];
    const p1 = sierra(b, -.6, -1.1, 1.1, 10, .14, { sq: .75, cols: GC }), p2 = sierra(b, .15, -1.25, .8, 9, .14, { sq: .75, cols: GC }), p0 = sierra(b, -.3, -1.1, 2.0, 3, .1, { sq: .6, cols: ['#6f8a48', '#748a4c', '#7e8a58'] });
    const hy = (x, z) => Math.max(p0(x, z), p1(x, z), p2(x, z));
    for (let k = 0; k < 16; k++) { const x = -1.4 + k * .15, z = -.55 + Math.abs(Math.sin(k * 1.3)) * .12, y = T + hy(x, z); if (y < T + .3) continue; b.shape('box', V(x, y - .05, z), V(.04, .02, .18), C('#6a6560'), { rot: E(.6, (k % 2 - .5) * .3, 0) }); }
    busy.push({ x: -.3, z: -1.15, r: 1.0 });
    // en el filo, el observatorio con sus cúpulas blancas y el telescopio grande
    for (const [x, z, s] of [[1.2, -.3, 1.3], [1.55, -.05, .9], [.95, .1, .8]]) { const y = T + hy(x, z) - .02; b.shape('cyl12', V(x, y, z), V(.12 * s, .16 * s, .12 * s), C('#f6f4ee')); b.shape('ico2', V(x, y + .16 * s, z), V(.12 * s, .11 * s, .12 * s), C('#fbfaf6')); b.shape('box', V(x, y + .2 * s, z + .1 * s), V(.03 * s, .1 * s, .02), C('#3a3a3a'), { rot: E(-.4, 0, 0) }); busy.push({ x, z, r: .15 * s }); }
    { const x = 1.25, z = .45; b.shape('box', V(x, T, z), V(.3, .12, .18), C('#e8e4da')); busy.push({ x, z, r: .18 }); }
    // el cóndor de California planeando, los venados y los campistas
    for (const [x, y, z, a] of [[-.2, T + 1.7, -.2, .6], [.6, T + 1.4, .4, 2.0]]) { b.shape('oct1', V(x, y, z), V(.02, .015, .05), C('#2a2a2e'), { rot: E(0, a, 0) }); for (const sd of [-1, 1]) b.shape('box', V(x + Math.cos(a) * sd * .1, y + .01, z - Math.sin(a) * sd * .1), V(.17, .004, .05), C('#2a2a2e'), { rot: E(0, a, sd * .15) }); b.shape('oct1', V(x + Math.sin(a) * .05, y + .005, z + Math.cos(a) * .05), V(.01, .01, .012), C('#e8a088')); }
    for (const [x, z] of [[.4, 1.0], [.55, 1.1]]) { b.shape('box', V(x, T + .06, z), V(.035, .035, .09), C('#a87a4a'), { rot: E(0, .8, 0) }); for (const [u, v] of [[-.012, -.035], [.012, -.035], [-.012, .035], [.012, .035]]) b.shape('box', V(x + u, T, z + v), V(.007, .065, .007), C('#7a5a3a')); b.shape('box', V(x + .05, T + .1, z + .03), V(.018, .04, .022), C('#a87a4a')); }
    for (const [x, z, col] of [[-1.3, 1.0, '#f07a3a'], [-1.05, 1.2, '#2fa3d9']]) { b.shape('cone4', V(x, T, z), V(.08, .07, .07), C(col), { rot: E(0, .785, 0) }); busy.push({ x, z, r: .08 }); }
    { const x = -1.15, z = .8; b.shape('cyl12', V(x, T, z), V(.04, .012, .04), C('#8a8478')); const gl = b.glow; b.glow = 1; b.shape('box', V(x, T + .012, z), V(.03, .02, .025), C('#e8602a')); b.glow = gl; humo(b, r, x, T + .04, z, 2); for (let k = 0; k < 3; k++) person(b, x + Math.cos(k * 2.1) * .1, z + Math.sin(k * 2.1) * .08, k, -.015); }
    // el bosque alto de pinos y abetos
    for (const [x, z] of puntos(.27, r)) { if (hits(busy, x, z, .03) || r() < .2) continue; const h = hy(x, z); if (h > .7) continue; fir(b, x, T + h - .02, z, 1.5 + r() * .4, r); busy.push({ x, z, r: .1 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Cañón de Guadalupe =====================
  // Las pozas termales mandan: en el fondo del cañón de roca del desierto, entre las palmas de abanico altas, las
  // pozas de agua caliente echando vapor, hechas de piedra, con la gente metida; las palapas del campamento; las
  // paredes del cañón en capas de granito, el arroyo con su cascadita; los borregos cimarrones en las rocas.
  function guadalupe7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15070);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 15070, W.piso);
    const busy = [];
    // las paredes del cañón en capas de granito, con el fondo al centro
    const gx = z => Math.sin(z * .9) * .2, GW = .55;
    const hy = (x, z) => { const d = Math.abs(x - gx(z)); return d < GW ? 0 : Math.min(.9, (d - GW) * 1.3 + .2); };
    for (const [x, z] of puntos(.22, r)) { const h = hy(x, z); if (h < .05) continue; const lv = Math.floor(h * 6); b.shape('box', V(x, T - .02, z), V(.2, h + .02, .17), C(['#b8a890', '#a89880', '#c4b49c', '#988870', '#d0c0a8'][lv % 5]), { rot: E(0, (r() - .5) * .15, 0) }); b.shape('box', V(x, T + h, z), V(.19, .012, .16), C('#a89870')); }
    // el arroyo con su cascadita al fondo
    for (let z = -2.4; z < 2.4; z += .12) { const x = gx(z) + .15; if (inF(x, z, .02)) b.shape('box', V(x, T + .003, z), V(.1, .005, .13), C('#5aa0a0')); }
    { const z = -1.6, x = gx(z) + .15; for (let k = 0; k < 3; k++) b.shape('box', V(x - .03 + k * .03, T, z - .05), V(.025, .3, .02), C('#e8f4f6')); b.shape('cyl12', V(x, T + .004, z + .08), V(.12, .006, .1), C('#5ab0b0')); }
    // las pozas termales de piedra echando vapor, con la gente metida
    for (const [dz, s] of [[-.6, 1.1], [.1, 1], [.75, 1.2]]) { const z = dz, x = gx(z) - .15; b.shape('cyl12', V(x, T, z), V(.17 * s, .05, .15 * s), C('#a89880')); b.shape('cyl12', V(x, T + .002, z), V(.14 * s, .052, .12 * s), C('#6ac0c0')); for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (k - 1) * .06, T + .1 + k * .04, z), V(.05 + k * .015, .03, .04 + k * .01), C('#f2f6f8'), { sway: .3 }); for (let k = 0; k < 3; k++) { const a = k * 2.1; person(b, x + Math.cos(a) * .08 * s, z + Math.sin(a) * .07 * s, k + Math.floor(dz * 3 + 3), -.03); } busy.push({ x, z, r: .18 * s }); }
    // las palmas de abanico altas y las palapas del campamento
    const abanico = (x, z, s = 1) => { b.shape('cyl6', V(x, T, z), V(.016 * s, .5 * s, .016 * s), C('#8a7a5a')); b.shape('ico0', V(x, T + .48 * s, z), V(.03 * s, .05 * s, .03 * s), C('#a8946a')); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283; b.shape('cone4', V(x, T + .52 * s, z), V(.04 * s, .1 * s, .006), C(['#5a8a48', '#6a9a52'][k % 2]), { rot: E(Math.sin(a) * 1.6, 0, -Math.cos(a) * 1.6), sway: .8 }); } };
    for (const [x, z] of puntos(.34, r)) { if (hy(x, z) > .01 || hits(busy, x, z, .03) || r() < .35) continue; abanico(x, z, 1.1 + r() * .4); busy.push({ x, z, r: .1 }); }
    for (const dz of [-1.1, 1.3]) { const x = gx(dz) - .1, z = dz; if (!inF(x, z, .1) || hits(busy, x, z, -.05)) continue; palapa(b, x, T, z, 2.0); for (const sd of [-1, 1]) person(b, x + sd * .06, z + .03, Math.floor(r() * 6)); }
    // los borregos cimarrones en las rocas de las paredes
    for (const [x, z] of [[1.0, -.4], [1.15, -.2], [-1.1, .6]]) { const y = T + hy(x, z); b.shape('box', V(x, y + .035, z), V(.025, .025, .06), C('#a8906a')); for (const [u, v] of [[-.008, -.022], [.008, -.022], [-.008, .022], [.008, .022]]) b.shape('box', V(x + u, y, z + v), V(.005, .035, .005), C('#8a7050')); b.shape('box', V(x, y + .055, z + .035), V(.016, .02, .02), C('#a8906a')); for (const sd of [-1, 1]) b.shape('cyl12', V(x + sd * .012, y + .065, z + .03), V(.012, .006, .012), C('#c8b090'), { rot: E(0, 0, Math.PI / 2) }); }
    for (const [x, z] of puntos(.34, r)) { const h = hy(x, z); if (h < .3 || r() < .6) continue; const y = T + h; if (r() < .5) saguaro(b, x, y, z, 1.0, r); else ocotillo(b, r, x, z, 1.0, y); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Rosarito =====================
  // La playa manda: la arena ancha de Rosarito con los caballos que se rentan trotando por la orilla, las
  // cuatrimotos levantando arena, las sombrillas y los bañistas; el viejo hotel de estilo colonial con su torre y sus
  // arcos, el muelle largo de madera que entra al mar con los pescadores; las olas y los surfistas.
  function rosarito7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15080);
    const orZ = x => .45 + Math.sin(x * .6) * .08;
    const dentro = (x, z) => z > orZ(x) + .05 ? 'sea' : z < -.9 ? 'town' : 'beach';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 15080, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', arena = (x, z) => at(x, z) === 'beach';
    pacifico(b, r, at);
    for (let k = 0; k < 3; k++) for (let x = -2.3; x < 2.3; x += .2) { const z = orZ(x) + .15 + k * .35; if (mar(x, z) && inF(x, z, .05)) foam(b, x, YW + .005, z, .14, Math.PI / 2); }
    // el viejo hotel colonial con su torre y sus arcos
    const HX = -.6, HZ = -1.25; b.shape('box', V(HX, T, HZ), V(.9, .3, .3), C('#f2e6cc')); b.gable(HX, T + .3, HZ, .94, .34, .1, C('#b5553a'), Math.PI / 2); arcos(b, HX - .42, HZ + .155, HX + .42, HZ + .155, 8, .15, '#f6ecd6', true);
    b.shape('box', V(HX + .3, T, HZ - .05), V(.2, .55, .2), C('#f2e6cc')); b.shape('cone4', V(HX + .3, T + .55, HZ - .05), V(.15, .14, .15), C('#b5553a'), { rot: E(0, .785, 0) }); for (const [u, v] of [[0, 1], [1, 0], [-1, 0]]) b.shape('box', V(HX + .3 + u * .101, T + .42, HZ - .05 + v * .101), V(v ? .07 : .004, .08, u ? .07 : .004), C(OSCURO));
    busy.push({ x: HX, z: HZ, r: .48 }, { x: HX - .3, z: HZ, r: .25 });
    // el muelle largo de madera con los pescadores
    const MX = 1.1, M0 = orZ(1.1) - .15, M1 = 2.2;
    b.shape('box', V(MX, T - .01, (M0 + M1) / 2), V(.16, .02, M1 - M0), C('#a88158')); for (let z = M0 + .15; z < M1; z += .25) for (const sd of [-1, 1]) b.shape('cyl6', V(MX + sd * .07, YW - .03, z), V(.012, T - YW + .03, .012), C('#6e5238'));
    for (let k = 0; k < 4; k++) { const z = M0 + .4 + k * .35; if (!inF(MX, z, .05)) continue; person(b, MX + .06, z, k + 2); bar(b, V(MX + .07, T + .07, z), V(MX + .25, T + .12, z + .05), .002, '#3a3a3a'); }
    busyLine(busy, MX, M0, MX, M1, .12);
    // los caballos trotando por la orilla, las cuatrimotos, las sombrillas y los bañistas
    for (const [x, a] of [[-1.6, 1.57], [-1.35, 1.57], [.3, -1.57], [.55, -1.57]]) { const z = orZ(x) - .08; if (inF(x, z, .1)) caballo(b, r, x, z, a, ['#8a5a3a', '#5a3a2a', '#c8a070', '#3a3030'][Math.floor(r() * 4)], YB); }
    for (const [x, z, a, col] of [[-.4, -.2, .4, '#e8433a'], [.1, -.5, 2.0, '#2fa3d9']]) { b.shape('box', V(x, YB + .025, z), V(.05, .03, .09), C(col), { rot: E(0, a, 0) }); for (const [u, v] of [[-.03, -.035], [.03, -.035], [-.03, .035], [.03, .035]]) b.shape('cyl12', V(x + Math.cos(a) * u + Math.sin(a) * v, YB + .015, z - Math.sin(a) * u + Math.cos(a) * v), V(.016, .012, .016), C('#2a2a2a'), { rot: E(0, a, Math.PI / 2) }); person(b, x, z, 4, YB - T + .03); busy.push({ x, z, r: .08 }); }
    for (const [x, z] of puntos(.2, r)) { if (!arena(x, z) || hits(busy, x, z)) continue; if (r() < .2) sombrilla(b, x, z, Math.floor(r() * 6)); else if (r() < .15) person(b, x, z, Math.floor(r() * 6), YB - T); }
    for (const [x, z, a] of [[-1.0, 1.15, 1.3], [.0, 1.3, -1.4], [-1.8, 1.4, 1.5]]) if (mar(x, z) && inF(x, z, .12)) surfista(b, r, x, z, a, COLOR[Math.floor(r() * 7)], Math.floor(r() * 6));
    orilla(b, r, busy, (x, z) => at(x, z) === 'town' && !hits(busy, x, z, .05), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Misión de San Borja =====================
  // La misión manda: el templo de piedra labrada de San Francisco de Borja, solo en el desierto central, con su
  // portada de cantera, su torrecita, su escalera de caracol y sus muros gruesos; las ruinas de adobe de la misión
  // vieja; el oasis chiquito con sus palmas; y alrededor, los cirios altísimos y los cardones gigantes.
  function sanborja7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15090);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 15090, W.piso);
    const busy = [], PI = ['#b8a080', '#a89070', '#c4ac8c', '#98805e'];
    // el templo de piedra labrada: nave, contrafuertes, portada de cantera, torrecita y caracol
    const MX = -.15, MZ = -.6, FZ = MZ + .42;
    b.shape('box', V(MX, T, MZ), V(.42, .34, .84), C(PI[0])); b.shape('box', V(MX, T + .34, MZ), V(.44, .025, .86), C(PI[3]));
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) b.shape('box', V(MX + sd * .24, T, MZ - .3 + k * .3), V(.06, .28, .07), C(PI[1]));
    b.shape('box', V(MX, T, FZ), V(.46, .5, .07), C(PI[2])); for (let p = 0; p < 2; p++) for (const sd of [-1, 1]) b.shape('cyl6', V(MX + sd * .12, T + p * .22, FZ + .045), V(.016, .2, .016), C(PI[3]));
    b.shape('box', V(MX, T, FZ + .037), V(.1, .18, .004), C('#4a3020')); b.shape('cyl12', V(MX, T + .18, FZ + .037), V(.05, .004, .05), C('#4a3020'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(MX, T + .32, FZ + .038), V(.05, .08, .004), C(OSCURO)); b.shape('cone4', V(MX, T + .5, FZ), V(.2, .1, .04), C(PI[2]), { rot: E(0, .785, 0) });
    { const tx = MX + .3, tz = FZ - .05; b.shape('box', V(tx, T, tz), V(.14, .6, .14), C(PI[0])); b.shape('box', V(tx, T + .6, tz), V(.12, .12, .12), C(PI[2])); for (const [u, v] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) b.shape('box', V(tx + u * .061, T + .64, tz + v * .061), V(v ? .05 : .004, .07, u ? .05 : .004), C(OSCURO)); b.shape('ico1', V(tx, T + .72, tz), V(.05, .06, .05), C(PI[3])); b.shape('cyl12', V(tx + .1, T, tz + .02), V(.05, .5, .05), C(PI[1])); }
    busy.push({ x: MX, z: MZ, r: .55 }, { x: MX + .3, z: FZ - .05, r: .15 });
    // las ruinas de adobe de la misión vieja
    for (const [x0, z0, x1, z1] of [[.6, -.9, 1.2, -.9], [1.2, -.9, 1.2, -.4], [.6, -.4, .9, -.4]]) { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / .12); for (let k = 0; k <= n; k++) b.shape('box', V(x0 + (x1 - x0) * k / n, T, z0 + (z1 - z0) * k / n), V(.12, .06 + r() * .12, .07), C(['#c8a07a', '#b8906a'][k % 2])); busyLine(busy, x0, z0, x1, z1, .1); }
    // el oasis chiquito con sus palmas y los visitantes
    { const x = -1.1, z = .6; b.shape('cyl12', V(x, T + .003, z), V(.2, .006, .15), C('#5aa0a0')); for (let k = 0; k < 4; k++) { const a = k * 1.6; palm(b, x + Math.cos(a) * .25, T, z + Math.sin(a) * .2, 1.5, r); } busy.push({ x, z, r: .32 }); }
    gente(b, r, 10, () => { const x = MX + (r() - .5) * .9, z = FZ + .15 + r() * .5; return hits(busy, x, z, -.03) ? null : [x, z]; });
    { const x = .4, z = .5; b.shape('box', V(x, T + .02, z), V(.16, .035, .07), C('#c8b080')); b.shape('box', V(x + .03, T + .055, z), V(.06, .035, .066), C('#c8b080')); busy.push({ x, z, r: .1 }); }
    // los cirios altísimos y los cardones gigantes alrededor
    for (const [x, z] of puntos(.3, r)) { if (hits(busy, x, z, .05) || r() < .3) continue; const u = r(); if (u < .35) cirio(b, r, x, z, 1.3 + r() * .4); else if (u < .65) saguaro(b, x, T, z, 1.6 + r() * .5, r); else if (u < .8) ocotillo(b, r, x, z, 1.2); else penon(b, r, x, z, 1.3); busy.push({ x, z, r: .12 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Bahía de los Ángeles =====================
  // La bahía manda: el agua turquesa y quieta salpicada de islas de roca, y en ella los tiburones ballena enormes y
  // pintados de puntos blancos nadando despacio junto a la superficie, con los que hacen snorkel a su lado y las
  // pangas esperando; la playa con el campamento de palapas; los cerros pelones rojizos de la orilla.
  function angeles7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15100);
    const orZ = x => -.5 + Math.sin(x * .9) * .15;
    const ISL = [[-1.4, 1.2, .35], [1.5, 1.5, .3], [.9, .5, .18]];
    const isla = (x, z) => ISL.some(([ix, iz, ir]) => Math.hypot(x - ix, z - iz) < ir);
    const dentro = (x, z) => z > orZ(x) + .05 && !isla(x, z) ? 'sea' : z < -1.3 ? 'desert' : 'beach';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 15100, W.piso);
    const busy = [], mar = (x, z) => z > orZ(x) + .05 && !isla(x, z);
    for (const [x, z] of puntos(.28, r)) { if (!mar(x, z)) continue; const d = z - orZ(x); if (r() < .6) b.shape('cyl6', V(x, YW + .002, z), V(.2, .003, .16), C(TURQ[Math.min(4, Math.floor(d * 1.6))])); }
    // las islas de roca rojiza con su espuma
    for (const [ix, iz, ir] of ISL) { if (!inF(ix, iz, -.2)) continue; b.shape('ico2', V(ix, YW - .03, iz), V(ir, ir * .7, ir * .9), C(['#a8644a', '#b8704e', '#985a40'][Math.floor(r() * 3)])); b.shape('ico2', V(ix + ir * .2, YW + ir * .3, iz - ir * .1), V(ir * .5, ir * .45, ir * .45), C('#8a5a40')); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; foam(b, ix + Math.cos(a) * ir * 1.05, YW + .004, iz + Math.sin(a) * ir, .07, a + 1.57); } busy.push({ x: ix, z: iz, r: ir + .05 }); }
    // los tiburones ballena enormes pintados de puntos, nadando junto a la superficie
    const tiburon = (x, z, a, s = 1) => { const sn = Math.sin(a), c = Math.cos(a); b.shape('oct1', V(x, YW - .015, z), V(.08 * s, .035 * s, .32 * s), C('#3a4a5a'), { rot: E(0, a, 0) }); for (let k = 0; k < 14; k++) { const u = (r() - .5) * .1 * s, v = (r() - .5) * .45 * s; b.shape('oct1', V(x + c * u + sn * v, YW + .012, z - sn * u + c * v), V(.008, .003, .008), C('#e8eef2')); } b.shape('box', V(x - sn * .05 * s, YW + .03, z - c * .05 * s), V(.004, .06 * s, .06 * s), C('#3a4a5a'), { rot: E(0, a, 0) }); b.shape('box', V(x - sn * .32 * s, YW + .005, z - c * .32 * s), V(.004, .1 * s, .06 * s), C('#3a4a5a'), { rot: E(0, a, 0) }); b.shape('box', V(x + sn * .3 * s, YW - .005, z + c * .3 * s), V(.08 * s, .006, .02), C('#2a3440'), { rot: E(0, a, 0) }); };
    tiburon(-.2, .5, .8, 1.1); tiburon(.6, 1.2, -.5, .9); tiburon(-.9, 1.6, 1.5, .8);
    for (const [x, z] of [[-.05, .3], [.0, .7], [-.4, .65], [.75, 1.0], [.5, 1.35]]) nadador(b, x, z);
    for (const [x, z, a] of [[.4, .2, 1.2], [-1.0, .9, .4]]) if (mar(x, z) && inF(x, z, .14)) paseo(b, x, z, a, COLOR[Math.floor(r() * 6)], 3);
    // la playa con el campamento de palapas y los cerros pelones de la orilla
    for (let k = 0; k < 5; k++) { const x = -1.8 + k * .85, z = orZ(x) - .25; if (!inF(x, z, .12)) continue; palapa(b, x, YB, z, 1.9); person(b, x + .05, z + .03, k, YB - T); busy.push({ x, z, r: .15 }); }
    const hy = sierra(b, -.6, -2.05, 1.2, 6, .13, { sq: .5, cols: ['#a8644a', '#985a40', '#8a5038', '#7a4630'] }); sierra(b, 1.2, -1.95, .9, 5, .12, { sq: .5, cols: ['#a8644a', '#985a40', '#8a5038'] });
    for (let i = 0; i < 6; i++) volando(b, -1.5 + r() * 3, T + .5 + r() * .3, -.3 + r() * 1.8, r() * 6, '#fbfaf6');
    orilla(b, r, busy, (x, z) => at(x, z) === 'desert' && hy(x, z) < .05 && !hits(busy, x, z, .03), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Tecate =====================
  // La plaza manda: el parque Hidalgo con su kiosko, sus árboles y sus bancas; a un lado, la vieja cervecería de
  // ladrillo rojo con su chimenea, sus tanques y su jardín con la gente; la parroquia; las panaderías; las casas
  // del pueblo; detrás, el cerro Cuchumá, la montaña sagrada de piedra redonda.
  function tecate7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15110);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 15110, W.piso);
    const busy = [];
    // el cerro Cuchumá detrás, de piedra redonda
    sierra(b, -.3, -2.1, 1.2, 8, .14, { sq: .45, cols: ['#a89a80', '#b4a68c', '#9a8c74', '#c0b298', '#a89a80'] }); busy.push({ x: -.3, z: -2.1, r: .9 });
    for (let k = 0; k < 6; k++) penon(b, r, -1.0 + k * .3, -1.7 + Math.sin(k) * .1, 1.3);
    // el parque con su kiosko, sus árboles y sus bancas
    const PX = -.3, PZ = .25; b.shape('box', V(PX, T + .002, PZ), V(1.3, .008, 1.0), C('#e8dcc4'));
    kiosko(b, PX, PZ, .85, '#3a6a5a'); busy.push({ x: PX, z: PZ, r: .26 });
    for (const [dx, dz] of [[-.45, -.3], [.45, -.3], [-.45, .32], [.45, .32]]) { parkTree(b, PX + dx, PZ + dz, 1.1, r); busy.push({ x: PX + dx, z: PZ + dz, r: .14 }); }
    for (const [x, z, a] of [[-.62, 0, 1.57], [.62, 0, -1.57], [0, -.45, 0], [0, .47, 3.14]]) { banca(b, PX + x, PZ + z, a); person(b, PX + x, PZ + z, Math.floor(r() * 6)); }
    gente(b, r, 18, () => { const x = PX + (r() - .5) * 1.3, z = PZ + (r() - .5) * 1.0; return hits(busy, x, z, -.03) ? null : [x, z]; });
    // la vieja cervecería de ladrillo rojo con su chimenea, sus tanques y su jardín
    const CX = 1.2, CZ = -.3; b.shape('box', V(CX, T, CZ), V(.55, .34, .4), C('#a85a3e')); b.shape('box', V(CX, T + .34, CZ), V(.57, .025, .42), C('#8a4a32')); for (let k = 0; k < 4; k++) for (let p = 0; p < 2; p++) b.shape('box', V(CX - .2 + k * .13, T + .06 + p * .15, CZ + .201), V(.07, .09, .004), C('#3e4a5a'));
    b.shape('cyl12', V(CX + .3, T, CZ - .15), V(.05, .7, .05), C('#9a4a32')); b.shape('cyl12', V(CX + .3, T + .7, CZ - .15), V(.06, .03, .06), C('#7a3a28'));
    for (let k = 0; k < 3; k++) b.shape('cyl12', V(CX - .2 + k * .18, T + .36, CZ - .1), V(.06, .14, .06), C('#c8ccd0'));
    { const x = CX - .05, z = CZ + .45; b.shape('box', V(x, T + .002, z), V(.5, .008, .3), C('#7ea65a')); for (let k = 0; k < 3; k++) { b.shape('cyl12', V(x - .15 + k * .15, T, z), V(.035, .045, .035), C('#fbfaf6')); for (const sd of [-1, 1]) person(b, x - .15 + k * .15 + sd * .05, z, k * 2 + (sd > 0 ? 1 : 0)); } busy.push({ x, z, r: .25 }); }
    busy.push({ x: CX, z: CZ, r: .35 });
    // la parroquia y las casas del pueblo
    iglesia(b, -1.35, -.65, { w: .26, l: .42, h: .22, col: '#f2ece0', trim: '#d8ccb4', front: '#f6f2e8', dome: '#d8a060', roof: '#d8ccb4', towers: 1, th: .52, tw: .1, r });
    busy.push({ x: -1.35, z: -.65, r: .32 });
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at: () => 'town', keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== San Felipe =====================
  // La marea baja manda: el mar que se retira lejísimos y deja la playa mojada y brillante, ancha, con las pangas
  // varadas de lado en la arena esperando a que suba el agua y los pescadores caminando; el malecón con sus arcos y
  // sus palmas; en el cerro, el faro y el santuario de la Virgen; los camaroneros a lo lejos.
  function sanfelipe7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15120);
    const orZ = x => -.3 + Math.sin(x * .6) * .08, mojada = x => orZ(x) + 1.0;
    const dentro = (x, z) => z > mojada(x) + .05 ? 'sea' : z < -1.3 ? 'grass' : 'beach';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 15120, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    pacifico(b, r, at);
    // la playa mojada y brillante de la marea baja, con sus charcos
    for (const [x, z] of puntos(.2, r)) { if (z < orZ(x) + .15 || z > mojada(x) + .02 || !inF(x, z, .02)) continue; b.shape('cyl6', V(x, YB + .001, z), V(.16, .003, .13), C(['#b8a888', '#a89878', '#c8b898'][Math.floor(r() * 3)])); if (r() < .15) b.shape('cyl6', V(x, YB + .003, z), V(.07, .003, .05), C('#7ab0b8')); }
    // las pangas varadas de lado en la arena y los pescadores caminando
    for (const [x, z, a, col] of [[-1.3, .3, .4, '#2fa3d9'], [-.6, .55, .9, '#e8433a'], [.3, .35, .2, '#f2c230'], [1.0, .6, 1.2, '#5aa860'], [1.6, .3, .6, '#fbfaf6']]) { if (!inF(x, z, .12)) continue; b.shape('box', V(x, YB + .01, z), V(.075, .035, .22), C(col), { rot: E(0, a, .35) }); b.shape('box', V(x, YB + .02, z), V(.06, .015, .19), C('#f6efe0'), { rot: E(0, a, .35) }); busy.push({ x, z, r: .14 }); }
    for (let k = 0; k < 6; k++) { const x = -1.8 + k * .65, z = orZ(x) + .5 + (k % 2) * .2; if (!hits(busy, x, z)) person(b, x, z, k, YB - T); }
    for (const [x, z, a] of [[-.3, 1.7, .3], [1.2, 1.9, .5]]) if (mar(x, z) && inF(x, z, .15)) { b.shape('box', V(x, YW - .01, z), V(.12, .06, .36), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .06, z), V(.007, .2, .007), C('#d8d8d0')); }
    // el malecón con sus arcos y sus palmas
    for (let x = -2.3; x < 2.3; x += .1) { const z = orZ(x) - .1; if (inF(x, z, .02)) b.shape('box', V(x, T + .002, z), V(.11, .01, .2), C('#e6dcc8')); }
    arcos(b, -1.0, orZ(-1.0) - .35, .6, orZ(.6) - .35, 9, .18, '#f2e6cc', true);
    for (let x = -2.0; x < 2.2; x += .5) { const z = orZ(x) - .2; if (inF(x, z, .1)) palm(b, x, T, z, 1.4, r); }
    busyLine(busy, -2.3, orZ(0) - .2, 2.3, orZ(0) - .2, .14); busyLine(busy, -1.0, orZ(-1) - .35, .6, orZ(.6) - .35, .1);
    gente(b, r, 14, () => { const x = -2 + r() * 4, z = orZ(x) - .1 + (r() - .5) * .1; return inF(x, z, .1) && !hits(busy, x, z, -.1) ? [x, z] : null; });
    // en el cerro, el faro y el santuario de la Virgen
    const hy = sierra(b, 1.2, -1.5, .8, 6, .12, { sq: .7, cols: ['#a88a6a', '#9a7e60', '#8e7256', '#82684e'] });
    { const x = 1.2, z = -1.5, y = T + hy(x, z) - .02; b.shape('box', V(x, y, z), V(.12, .06, .12), C('#fbfaf6')); b.shape('cyl12', V(x, y + .06, z), V(.04, .38, .04), C('#fbfaf6')); b.shape('cyl12', V(x, y + .44, z), V(.055, .012, .055), C('#3a3a3a')); const gl = b.glow; b.glow = 1; b.shape('cyl12', V(x, y + .452, z), V(.03, .04, .03), C('#fff1b8')); b.glow = gl; b.shape('cone8', V(x, y + .492, z), V(.04, .035, .04), C('#c8302a')); busy.push({ x, z, r: .7 }); }
    { const x = .7, z = -1.2, y = T + hy(x, z); b.shape('box', V(x, y - .02, z), V(.14, .14, .1), C('#f2ece0')); b.shape('box', V(x, y + .02, z + .051), V(.06, .08, .004), C('#2a6ab8')); b.shape('box', V(x, y + .12, z), V(.006, .06, .006), C('#3a3a3a')); }
    orilla(b, r, busy, (x, z) => at(x, z) === 'grass' && hy(x, z) < .05 && !hits(busy, x, z, .03), { at: () => 'desert', keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Centro Cultural Tijuana =====================
  // La Bola manda: la gran esfera color arena del cine IMAX, sentada en su base, junto al edificio del museo con su
  // muro curvo y su explanada; el jardín botánico de cactáceas, las esculturas, la gente en la explanada; la avenida
  // con los coches y los edificios de la zona del río.
  function cecut7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15130);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 15130, W.piso);
    const busy = [];
    // la explanada
    b.shape('box', V(0, T + .002, -.1), V(2.0, .008, 1.6), C('#e2d8c4'));
    // La Bola: la esfera color arena del cine en su base
    const BX = -.35, BZ = -.5, BR = .55;
    b.shape('cyl12', V(BX, T, BZ), V(.36, .1, .36), C('#a8a49a')); b.shape('ico2', V(BX, T + .1 + BR * .9, BZ), V(BR, BR, BR), C('#d8c4a0'));
    for (let k = 0; k < 5; k++) b.shape('cyl12', V(BX, T + .1 + BR * (.3 + k * .3), BZ), V(BR * Math.sqrt(1 - Math.pow((k * .3 + .3 - .9) / 1, 2)) + .005, .008, BR * Math.sqrt(1 - Math.pow((k * .3 + .3 - .9) / 1, 2)) + .005), C('#c8b490'));
    busy.push({ x: BX, z: BZ, r: BR + .05 });
    // el edificio del museo con su muro curvo
    const MX = .75, MZ = -.6;
    for (let k = 0; k < 10; k++) { const a = -1.2 + k * .26, x = MX + Math.cos(a) * .5, z = MZ + Math.sin(a) * .4; b.shape('box', V(x, T, z), V(.16, .34, .12), C(['#e8e0d0', '#d8d0c0'][k % 2]), { rot: E(0, -a + 1.57, 0) }); busy.push({ x, z, r: .1 }); }
    b.shape('box', V(MX - .1, T, MZ - .1), V(.6, .26, .4), C('#e8e0d0')); b.shape('box', V(MX - .1, T + .1, MZ + .101), V(.5, .12, .004), C('#8fb4c8')); b.shape('box', V(MX - .1, T + .26, MZ - .1), V(.62, .02, .42), C('#a8a49a'));
    busy.push({ x: MX - .1, z: MZ - .1, r: .35 });
    // el jardín de cactáceas y las esculturas; la gente en la explanada
    for (const [x, z] of puntos(.2, r)) { if (Math.hypot(x - 1.0, z - .5) > .45 || hits(busy, x, z)) continue; if (r() < .5) saguaro(b, x, T, z, 1.1, r); else barrel(b, x, T, z, 1.2, r); busy.push({ x, z, r: .08 }); }
    for (const [x, z, col] of [[-.9, .3, '#c8302a'], [.1, .5, '#2a6ab8']]) { b.shape('box', V(x, T, z), V(.1, .05, .1), C('#c8c0b0')); bar(b, V(x, T + .05, z), V(x + .05, T + .25, z + .03), .02, col); b.shape('ico1', V(x + .05, T + .27, z + .03), V(.04, .04, .04), C(col)); busy.push({ x, z, r: .08 }); }
    gente(b, r, 30, () => { const x = (r() - .5) * 1.9, z = -.1 + r() * .9; return hits(busy, x, z, -.03) || !inF(x, z, .15) ? null : [x, z]; });
    // la avenida con los coches y los edificios de la zona del río
    strip(b, -2.4, 1.15, 2.4, 1.15, .3, '#8f8a80', T + .002); busyLine(busy, -2.4, 1.15, 2.4, 1.15, .18);
    for (const [x, a, col] of [[-1.5, 1.57, '#f2c230'], [-.3, -1.57, '#fbfaf6'], [.8, 1.57, '#c8302a'], [1.8, -1.57, '#2a6ab8']]) { const z = 1.15 + (a > 0 ? -.06 : .06); if (inF(x, z, .1)) { b.shape('box', V(x, T + .02, z), V(.07, .035, .14), C(col), { rot: E(0, a, 0) }); b.shape('box', V(x, T + .05, z), V(.064, .03, .07), C(col), { rot: E(0, a, 0) }); } }
    for (const [x, z] of [[-1.5, 1.7], [-.5, 1.8], [.6, 1.75], [1.5, 1.6], [-1.7, -.6], [1.7, -.2]]) { if (!inF(x, z, .2) || hits(busy, x, z, -.05)) continue; edificio(b, r, x, z, .36, .3, .35 + r() * .6, Math.atan2(-x, -z)); busy.push({ x, z, r: .24 }); }
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at: () => 'town', keep: .35 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Valle de los Gigantes =====================
  // Los cardones mandan: los cardones gigantes del desierto, los más altos del mundo, de muchos brazos, parados entre
  // las rocas redondas y lisas de granito apiladas; los visitantes chiquitos al pie de ellos con la cámara; las
  // biznagas, los ocotillos y los cirios; la troca del paseo y el camino de tierra; los cerros al fondo.
  function gigantes7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15140);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 15140, W.piso);
    const busy = [];
    sierra(b, -.8, -2.15, .9, 6, .12, { sq: .45 }); sierra(b, .9, -2.1, .8, 5, .12, { sq: .45 }); busy.push({ x: -.8, z: -2.15, r: .7 }, { x: .9, z: -2.1, r: .6 });
    // los cardones gigantes de muchos brazos
    const gigante = (x, z, h) => { const g2 = C('#5a8a4a'); b.shape('cyl12', V(x, T, z), V(.05, h, .05), g2); b.shape('ico1', V(x, T + h, z), V(.05, .035, .05), g2); for (let k = 0; k < 3 + Math.floor(r() * 3); k++) { const a = r() * 6.283, y0 = T + h * (.15 + r() * .3), ah = h * (.4 + r() * .35); b.shape('cyl12', V(x + Math.cos(a) * .06, y0, z + Math.sin(a) * .06), V(.032, .035, .032), g2, { rot: E(0, 0, Math.PI / 2) }); b.shape('cyl12', V(x + Math.cos(a) * .1, y0, z + Math.sin(a) * .1), V(.032, ah, .032), g2); b.shape('ico1', V(x + Math.cos(a) * .1, y0 + ah, z + Math.sin(a) * .1), V(.032, .025, .032), g2); } busy.push({ x, z, r: .18 }); };
    for (const [x, z, h] of [[-.6, -.6, 1.1], [.3, -.8, .95], [.9, .1, 1.2], [-1.2, .4, .9], [-.1, .45, .8], [.6, 1.1, .75], [1.5, -.6, .85], [-.7, 1.3, .7]]) { if (inF(x, z, .1)) gigante(x, z, h); }
    // las rocas redondas y lisas de granito apiladas
    for (const [x, z, s] of [[-.2, -.2, 2.0], [.5, -.3, 1.4], [-1.0, -.1, 1.6], [1.2, .6, 1.5], [.2, .9, 1.3], [-1.5, 1.0, 1.4]]) { if (!inF(x, z, .1) || hits(busy, x, z, -.05)) continue; penon(b, r, x, z, s); penon(b, r, x + .1 * s, z + .05, s * .7, T + .08 * s); busy.push({ x, z, r: .14 * s }); }
    // los visitantes chiquitos al pie con la cámara, la troca del paseo y el camino
    for (let k = 0; k < 6; k++) { const x = -.5 + k * .15, z = -.35 + (k % 2) * .1; if (!hits(busy, x, z, -.1)) { person(b, x, z, k); b.shape('box', V(x + .01, T + .05, z + .012), V(.012, .01, .008), C('#2a2a2a')); } }
    for (let i = 0; i < 14; i++) { const t = i / 13, x = 2.0 - t * 2.6, z = 1.7 - t * 1.2 + Math.sin(t * 5) * .1; if (!inF(x, z, .02) || hits(busy, x, z, -.08)) continue; b.shape('box', V(x, T + .002, z), V(.12, .008, .16), C('#d8c4a0'), { rot: E(0, .9, 0) }); }
    { const x = 1.4, z = 1.2; b.shape('box', V(x, T + .02, z), V(.16, .035, .08), C('#c8a050')); b.shape('box', V(x + .03, T + .055, z), V(.06, .035, .076), C('#c8a050')); b.shape('box', V(x - .03, T + .08, z), V(.1, .006, .09), C('#e8433a')); busy.push({ x, z, r: .12 }); }
    // las biznagas, los ocotillos y los cirios
    for (const [x, z] of puntos(.28, r)) { if (hits(busy, x, z, .03) || r() < .5) continue; const u = r(); if (u < .4) barrel(b, x, T, z, 1.3, r); else if (u < .7) ocotillo(b, r, x, z, 1.2); else cirio(b, r, x, z, 1.0); busy.push({ x, z, r: .08 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Tacos de pescado (rincón de 3) =====================
  // El puesto manda: el carrito de Ensenada con su toldo, el cazo de aceite donde se fríe el pescado capeado, las
  // tortillas, y la barra larga de las salsas y los aderezos en sus tazones de colores (col, pico de gallo, crema,
  // limones); la gente parada comiendo con el taco en la mano; la calle del puerto.
  function tacos3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15200);
    const W = cunas(T3, lado(T3, TP, () => 'town')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 15200, W.piso);
    const busy = [];
    const PX = .45, PZ = .55;
    b.shape('box', V(PX, T, PZ), V(.5, .1, .18), C('#fbfaf6')); b.shape('box', V(PX, T + .1, PZ), V(.52, .01, .2), C('#c8c8c0'));
    for (const [dx, dz] of [[-.24, -.09], [.24, -.09], [-.24, .09], [.24, .09]]) b.shape('box', V(PX + dx, T + .1, PZ + dz), V(.008, .2, .008), C('#d8d0c0')); b.shape('box', V(PX, T + .3, PZ), V(.58, .01, .26), C('#2a6ab8')); b.shape('box', V(PX, T + .28, PZ + .13), V(.5, .04, .004), C('#fbfaf6'));
    b.shape('cyl12', V(PX - .15, T + .11, PZ), V(.06, .03, .06), C('#5a5a5a')); b.shape('cyl12', V(PX - .15, T + .14, PZ), V(.05, .004, .05), C('#c8a040')); humo(b, r, PX - .15, T + .16, PZ, 2);
    for (let k = 0; k < 3; k++) b.shape('oct1', V(PX - .02 + k * .04, T + .115, PZ - .03), V(.016, .008, .03), C('#e8b860'));
    const SALSA = ['#8ab84a', '#e8433a', '#fbfaf6', '#f07a1a', '#5aa848', '#c8302a'];
    for (let k = 0; k < 6; k++) { b.shape('cyl12', V(PX + .05 + k * .03, T + .11, PZ + .05), V(.012, .012, .012), C('#e8e4da')); b.shape('cyl12', V(PX + .05 + k * .03, T + .122, PZ + .05), V(.011, .003, .011), C(SALSA[k])); }
    person(b, PX, PZ - .14, 3);
    busy.push({ x: PX, z: PZ, r: .3 });
    for (let k = 0; k < 7; k++) { const x = PX - .3 + k * .1, z = PZ + .2 + (k % 2) * .05; person(b, x, z, k + 1); b.shape('box', V(x + .015, T + .035, z + .01), V(.012, .01, .025), C('#e8c070')); }
    strip(b, -.4, 1.25, 1.9, 1.05, .3, '#8f8a80', T + .002);
    gente(b, r, 6, () => { const x = -.2 + r() * 1.6, z = .3 + r() * 1.4; return hits(busy, x, z, -.02) || !inT3(x, z, .15) ? null : [x, z]; });
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .06), { at, keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cava de vino (rincón de 3) =====================
  // La cava manda: la bodega de piedra semienterrada en la loma, con su bóveda de piedra abierta al frente para ver
  // adentro las barricas acostadas en filas, las velas y la mesa larga de cata con las copas y las botellas; afuera,
  // las hileras de vid y los que llegan a la cata.
  function cava3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15210);
    const W = cunas(T3, lado(T3, CAMPO, () => 'field')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(CAMPO)), 15210, W.piso);
    const busy = [];
    // la loma y la bodega de piedra semienterrada con su bóveda abierta al frente
    const CX = .45, CZ = .5;
    b.shape('ico2', V(CX, T - .02, CZ - .1), V(.6, .32, .4), C('#a8a070'));
    for (let k = 0; k <= 10; k++) { const a = Math.PI * k / 10; b.shape('box', V(CX - Math.cos(a) * .3, T + Math.sin(a) * .26, CZ + .2), V(.08, .07, .1), C(GRANITO[k % 4]), { rot: E(0, 0, a - Math.PI / 2) }); }
    b.shape('box', V(CX, T + .002, CZ + .05), V(.56, .008, .35), C('#8a7a66'));
    for (let p = 0; p < 2; p++) for (let k = 0; k < 5; k++) b.shape('cyl12', V(CX - .2 + k * .1, T + .045 + p * .085, CZ - .05), V(.04, .08, .04), C(['#8a5a3a', '#7a4a30'][(k + p) % 2]), { rot: E(Math.PI / 2, 0, 0) });
    const gl = b.glow; b.glow = 1; for (const sd of [-1, 1]) b.shape('box', V(CX + sd * .24, T + .2, CZ + .12), V(.012, .03, .012), C('#fff1b8')); b.glow = gl;
    // la mesa larga de cata con las copas y las botellas, y la gente
    { const x = CX, z = CZ + .38; b.shape('box', V(x, T, z), V(.5, .07, .12), C('#7a5a3a')); for (let k = 0; k < 6; k++) { b.shape('cone4', V(x - .2 + k * .08, T + .09, z), V(.008, .02, .008), C('#a8203a'), { rot: E(Math.PI, 0, 0) }); b.shape('box', V(x - .2 + k * .08, T + .07, z), V(.002, .02, .002), C('#e8e8e4')); } for (let k = 0; k < 2; k++) b.shape('cyl6', V(x - .08 + k * .16, T + .07, z - .03), V(.01, .05, .01), C('#2a3a2a')); for (let k = 0; k < 5; k++) person(b, x - .2 + k * .1, z + .11, k); person(b, x, z - .1, 3); busy.push({ x, z, r: .28 }); }
    busy.push({ x: CX, z: CZ, r: .45 });
    // afuera, las hileras de vid
    for (let row = 0; row < 6; row++) { const z = 1.05 + row * .16; for (let x = -.3; x < 1.9; x += .12) { if (!inT3(x, z, .04) || hits(busy, x, z)) continue; b.shape('box', V(x, T, z), V(.012, .08, .012), C('#6a5040')); b.shape('ico0', V(x, T + .085, z), V(.05, .035, .035), C(['#5a8a3a', '#6a9440'][Math.floor(r() * 2)])); } }
    orilla3(b, r, busy, (x, z) => z < .2 && !hits(busy, x, z, .05), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Ostiones de San Quintín (rincón de 3) =====================
  // Las líneas de cultivo mandan: en la bahía quieta, las filas largas de boyas de colores que cuelgan las canastas
  // de ostión, y las estacas; los ostioneros en su panga levantando las canastas; en la orilla, el puesto de la
  // playa con los ostiones abiertos, los limones y la salsa, y los clientes; las garzas.
  function ostiones3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15220);
    const OWN = [0, 1, 2, 3, 4, 5].map(OSTION);
    const W = cunas(T3, lado(T3, OSTION, (x, z) => z < .4 ? 'beach' : 'water')), at = W.at;
    floorBlend(g, T3, out3(nb, OWN), 15220, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    estero(b, r, at, puntos3);
    // las filas largas de boyas de colores y sus estacas
    for (let row = 0; row < 6; row++) { const z = .7 + row * .22; for (let x = -.3; x < 1.9; x += .09) { if (!agua(x, z) || !inT3(x, z, .03)) continue; b.shape('oct1', V(x, YW + .01, z), V(.018, .015, .018), C(['#f07a1a', '#fbfaf6', '#e8433a'][(row + Math.round(x * 10)) % 3])); if (Math.round(x / .09) % 5 === 0) b.shape('box', V(x, YW - .02, z + .03), V(.008, .1, .008), C('#8a6a48')); } bar(b, V(-.3, YW + .01, z), V(1.9, YW + .01, z), .002, '#3a3a3a'); }
    // los ostioneros en su panga levantando las canastas
    { const x = .7, z = 1.25, a = 1.57; lancha(b, x, YW + .012, z, a, '#2fa3d9', 2); b.shape('box', V(x + .05, YW + .06, z), V(.06, .05, .05), C('#5a6a5a')); for (let k = 0; k < 4; k++) b.shape('oct1', V(x + .05, YW + .09, z + (k - 1.5) * .012), V(.014, .006, .018), C('#8a8478')); busy.push({ x, z, r: .15 }); }
    // el puesto de la playa con los ostiones abiertos, los limones y los clientes
    { const x = .2, z = .2; stall(b, x, z, 0, '#2a6ab8'); for (let k = 0; k < 6; k++) { b.shape('oct1', V(x - .04 + (k % 3) * .04, T + .06, z - .02 + Math.floor(k / 3) * .04), V(.018, .006, .022), C('#8a8478')); b.shape('oct1', V(x - .04 + (k % 3) * .04, T + .065, z - .02 + Math.floor(k / 3) * .04), V(.012, .004, .015), C('#e8e0cc')); } person(b, x, z + .1, 3); for (let k = 0; k < 3; k++) person(b, x + .2 + k * .07, z + .05, k + 1); busy.push({ x, z, r: .14 }); }
    for (let k = 0; k < 5; k++) { const x = -.2 + r() * 1.6, z = .5 + r() * 1.4; if (agua(x, z) && inT3(x, z, .08) && !hits(busy, x, z)) garza(b, x, YW, z, r() * 6); }
    orilla3(b, r, busy, (x, z) => !agua(x, z) && !hits(busy, x, z, .05), { at, keep: .4 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Olivar (rincón de 3) =====================
  // Los olivos mandan: las hileras de olivos de hoja gris plateada y tronco retorcido, con las aceitunas; los que
  // varean las ramas y las lonas en el suelo; la almazara de piedra con su molino de piedra y las prensas, las
  // botellas de aceite verde dorado en la tiendita.
  function olivar3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15230);
    const W = cunas(T3, lado(T3, CAMPO, () => 'field')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(CAMPO)), 15230, W.piso);
    const busy = [];
    // la almazara de piedra con su molino y las prensas; la tiendita con las botellas
    const AX = .3, AZ = .35; b.shape('box', V(AX, T, AZ), V(.4, .2, .28), C(GRANITO[1])); b.gable(AX, T + .2, AZ, .43, .31, .08, C('#b5553a'), Math.PI / 2); b.shape('box', V(AX, T, AZ + .141), V(.08, .12, .004), C('#5a3a22'));
    { const x = AX + .35, z = AZ + .1; b.shape('cyl12', V(x, T, z), V(.12, .04, .12), C(GRANITO[2])); b.shape('cyl12', V(x, T + .08, z), V(.06, .04, .06), C(GRANITO[3]), { rot: E(0, 0, Math.PI / 2) }); b.shape('box', V(x, T + .08, z), V(.004, .12, .004), C('#5a4a3a')); }
    for (let k = 0; k < 6; k++) b.shape('cyl6', V(AX - .15 + k * .06, T + .03, AZ + .2), V(.012, .06, .012), C('#a8a030'));
    busy.push({ x: AX, z: AZ, r: .25 }, { x: AX + .35, z: AZ + .1, r: .14 });
    // las hileras de olivos de hoja gris plateada con su tronco retorcido
    const olivo = (x, z) => { for (let k = 0; k < 2; k++) bar(b, V(x, T, z), V(x + (k - .5) * .05, T + .1, z + (k - .5) * .03), .014, '#6a5a48'); for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (r() - .5) * .1, T + .12 + r() * .04, z + (r() - .5) * .08), V(.07, .045, .06), C(['#8a9a7a', '#9aa888', '#7a8a6a'][k]), { sway: .3 }); if (r() < .5) b.shape('ico0', V(x + .04, T + .1, z + .03), V(.01, .01, .01), C('#3a3a2a')); };
    for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { const x = -.3 + i * .25 + (j % 2) * .08, z = .75 + j * .22; if (!inT3(x, z, .1) || hits(busy, x, z, .05)) continue; olivo(x, z); busy.push({ x, z, r: .1 }); }
    // los que varean las ramas y las lonas en el suelo
    for (const [x, z, i] of [[.45, 1.0, 1], [.2, 1.45, 4]]) { b.shape('box', V(x + .06, T + .002, z), V(.2, .004, .14), C('#2a8a4a')); person(b, x, z - .1, i); bar(b, V(x, T + .05, z - .1), V(x + .08, T + .2, z - .02), .004, '#a88158'); for (let k = 0; k < 6; k++) b.shape('ico0', V(x + .02 + (r() - .5) * .14, T + .008, z + (r() - .5) * .1), V(.008, .008, .008), C('#3a3a2a')); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Mercado Negro (rincón de 3) =====================
  // El mercado manda: la nave del mercado de pescados de Ensenada junto al puerto, abierta, con los puestos llenos
  // de pescados acostados en el hielo, los camarones, los pulpos y las almejas; los pescaderos con su mandil, los
  // clientes; afuera, los pelícanos y los lobos marinos esperando su parte en el muelle.
  function mercado3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15240);
    const W = cunas(T3, (x, z) => z * .8 + x * .6 > 1.45 ? 'sea' : z < .2 && x < .8 ? 'grass' : 'town'), at = W.at;
    floorBlend(g, T3, conMar(nb, COSTA, W.piso), 15240, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    pacifico(b, r, at, puntos3);
    // la nave del mercado abierta con su techo
    const NX = .45, NZ = .65; for (const [dx, dz] of [[-.4, -.25], [0, -.25], [.4, -.25], [-.4, .25], [0, .25], [.4, .25]]) b.shape('box', V(NX + dx, T, NZ + dz), V(.025, .3, .025), C('#8a8478'));
    b.gable(NX, T + .3, NZ, .9, .58, .12, C('#4a7a8a'), Math.PI / 2); b.shape('box', V(NX, T + .28, NZ + .29), V(.6, .05, .004), C('#fbfaf6'));
    // los puestos con los pescados en el hielo, los camarones, los pulpos y las almejas
    for (let k = 0; k < 3; k++) { const x = NX - .28 + k * .28, z = NZ; b.shape('box', V(x, T, z), V(.22, .08, .3), C('#c8c8c0')); b.shape('box', V(x, T + .08, z), V(.2, .006, .28), C('#e8f6fa'));
      for (let j = 0; j < 6; j++) { const t = k % 3; if (t === 0) b.shape('oct1', V(x - .06 + (j % 2) * .12, T + .09, z - .1 + Math.floor(j / 2) * .1), V(.025, .01, .06), C(['#a8b4c0', '#c8a8a0', '#8a9aa8'][j % 3]), { rot: E(0, .3, 0) }); else if (t === 1) b.shape('oct1', V(x - .07 + (j % 3) * .07, T + .088, z - .08 + Math.floor(j / 3) * .14), V(.02, .008, .02), C('#f08a6a')); else b.shape('ico1', V(x - .06 + (j % 2) * .12, T + .095, z - .1 + Math.floor(j / 2) * .1), V(.025, .015, .025), C('#a8607a')); }
      person(b, x, z - .2, 3); b.shape('box', V(x, T + .02, z - .19), V(.03, .04, .004), C('#fbfaf6')); }
    busy.push({ x: NX, z: NZ, r: .45 });
    for (let k = 0; k < 6; k++) person(b, NX - .3 + k * .12, NZ + .38, k + 1);
    // afuera, el muelle con los pelícanos y los lobos marinos esperando
    { const x = 1.3, z = 1.0; b.shape('box', V(x, T - .01, z), V(.3, .02, .2), C('#a88158')); for (let k = 0; k < 4; k++) pelicano(b, x - .12 + k * .08, T + .01, z, 1.57); }
    for (let k = 0; k < 4; k++) { const x = 1.35 + k * .1, z = 1.3 + k * .05; if (mar(x, z)) lobo(b, x, YW + .005, z, r() * 6); }
    for (const [x, z] of [[.9, 1.8]]) if (mar(x, z)) lancha(b, x, YW + .012, z, .8, '#e8433a', 1);
    orilla3(b, r, busy, (x, z) => at(x, z) === 'grass' && !hits(busy, x, z, .05), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Langosta de Puerto Nuevo (rincón de 3) =====================
  // Las langostas mandan: la calle de los restaurantes de colores con sus letreros, y en las mesas de la terraza los
  // platos con la langosta roja partida, el arroz, los frijoles y las tortillas de harina grandes; los meseros
  // invitando, la gente comiendo; el acantilado sobre el mar al fondo.
  function langosta3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(15250);
    const W = cunas(T3, (x, z) => z * .8 + x * .6 > 1.5 ? 'sea' : z < .2 && x < .8 ? 'grass' : 'town'), at = W.at;
    floorBlend(g, T3, conMar(nb, COSTA, W.piso), 15250, W.piso);
    const busy = [], COL = ['#e8433a', '#f2c230', '#2fa3d9', '#5aa860', '#e84a8a'];
    pacifico(b, r, at, puntos3);
    // la calle de los restaurantes de colores con sus letreros
    for (let k = 0; k < 4; k++) { const x = -.1 + k * .3, z = .4 - k * .05; if (!inT3(x, z, .12)) continue; b.shape('box', V(x, T, z), V(.26, .26, .22), C(COL[k])); b.shape('box', V(x, T + .2, z + .111), V(.2, .05, .004), C('#fbfaf6')); b.shape('box', V(x, T + .21, z + .113), V(.12, .02, .002), C('#c8302a')); b.shape('box', V(x, T + .26, z), V(.28, .02, .24), C('#e8e4da')); busy.push({ x, z, r: .15 }); }
    strip(b, -.3, .65, 1.4, .5, .16, '#8f8a80', T + .002);
    // la terraza con las mesas y los platos de langosta, arroz, frijoles y tortillas
    for (const [x, z] of [[.1, 1.0], [.5, .95], [.3, 1.35], [.8, 1.25], [.05, 1.65]]) { if (!inT3(x, z, .1)) continue; b.shape('cyl12', V(x, T, z), V(.07, .06, .07), C('#fbfaf6')); for (let k = 0; k < 2; k++) { const px = x + (k - .5) * .07; b.shape('cyl12', V(px, T + .062, z), V(.028, .004, .028), C('#f2efe6')); b.shape('oct1', V(px, T + .07, z - .005), V(.014, .008, .022), C('#d8402a')); b.shape('ico0', V(px - .012, T + .068, z + .012), V(.008, .005, .008), C('#e8a050')); b.shape('ico0', V(px + .012, T + .068, z + .012), V(.008, .005, .008), C('#5a3a22')); } b.shape('cyl12', V(x, T + .066, z + .04), V(.026, .004, .026), C('#f2e6c8')); for (let j = 0; j < 3; j++) { const a = j * 2.1; person(b, x + Math.cos(a) * .1, z + Math.sin(a) * .1, j + Math.floor(x * 10)); } busy.push({ x, z, r: .14 }); }
    // los meseros invitando y el acantilado sobre el mar al fondo
    for (const [x, z] of [[.7, .7], [1.1, .55]]) { person(b, x, z, 7); b.shape('box', V(x, T + .03, z + .012), V(.026, .04, .004), C('#fbfaf6')); }
    for (const [x, z] of puntos3(.18, r)) { if (at(x, z) === 'sea' || !junto(at, x, z, 'sea', .2) || hits(busy, x, z)) continue; b.shape('box', V(x, YW - .02, z), V(.16, T - YW + .02, .14), C(['#8a7e70', '#7a6e62', '#9a8e7e'][Math.floor(r() * 3)])); }
    orilla3(b, r, busy, (x, z) => at(x, z) === 'grass' && !hits(busy, x, z, .05), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  return {
    bc_valle7: { name: 'Valle de Guadalupe · 7', cells: FLOWER7, make: valle7 },
    bc_bufadora7: { name: 'La Bufadora · 7', cells: FLOWER7, make: bufadora7 },
    bc_mexicali7: { name: 'Catedral de Mexicali · 7', cells: FLOWER7, make: mexicali7 },
    bc_arco7: { name: 'Arco de Tijuana · 7', cells: FLOWER7, make: arco7 },
    bc_playas7: { name: 'Playas de Tijuana · 7', cells: FLOWER7, make: playas7 },
    bc_ensenada7: { name: 'Ensenada · 7', cells: FLOWER7, make: ensenada7 },
    bc_sanpedro7: { name: 'Sierra de San Pedro Mártir · 7', cells: FLOWER7, make: sanpedro7 },
    bc_guadalupe7: { name: 'Cañón de Guadalupe · 7', cells: FLOWER7, make: guadalupe7 },
    bc_rosarito7: { name: 'Rosarito · 7', cells: FLOWER7, make: rosarito7 },
    bc_sanborja7: { name: 'Misión de San Borja · 7', cells: FLOWER7, make: sanborja7 },
    bc_angeles7: { name: 'Bahía de los Ángeles · 7', cells: FLOWER7, make: angeles7 },
    bc_tecate7: { name: 'Tecate · 7', cells: FLOWER7, make: tecate7 },
    bc_sanfelipe7: { name: 'San Felipe · 7', cells: FLOWER7, make: sanfelipe7 },
    bc_cecut7: { name: 'Centro Cultural Tijuana · 7', cells: FLOWER7, make: cecut7 },
    bc_gigantes7: { name: 'Valle de los Gigantes · 7', cells: FLOWER7, make: gigantes7 },
    bc_tacos3: { name: 'Tacos de pescado · 3', cells: T3, make: tacos3 },
    bc_cava3: { name: 'Cava de vino · 3', cells: T3, make: cava3 },
    bc_ostiones3: { name: 'Ostiones de San Quintín · 3', cells: T3, make: ostiones3 },
    bc_olivar3: { name: 'Olivar · 3', cells: T3, make: olivar3 },
    bc_mercado3: { name: 'Mercado Negro de pescados · 3', cells: T3, make: mercado3 },
    bc_langosta3: { name: 'Langosta de Puerto Nuevo · 3', cells: T3, make: langosta3 },
  };
}
