// Un solo archivo por estado (30 nov): aquí están todas las joyas y rincones de este estado, hechos a mano.
// Joyas y rincones de Hidalgo hechos a mano para su huella (30 nov; joyas de 7, rincones de 3). Como los
// «me encanta» de CDMX y Tlaxcala: el monumento manda, mucho espacio abierto con gente y poco relleno, solo en
// las orillas. Herramientas comunes en mano-kit.js; lo de grandesModels llega en K.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, barrel, headframe, mineMouth, papelPicado, house, ceiba, bigLeaf } from './decor-mx.js';
import { bar } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste
const SIDE = (...t) => k => t[k];
const ROCA = ['#a8907a', '#9a826c', '#b89e84', '#8a7462'];
const BASALTO = ['#5e5852', '#6a625a', '#55504a', '#726a60'];
const LAMINA = ['#b8432e', '#a83a2a', '#c4503a'];
const TURQ = '#46c4c8';

export function hgoPiezas(K) {
  const { T, mesh, floorBlend, person, jacaranda, parkTree, strip } = K;
  const { inF, hits, byMid, outerOf, grove, rowHouses, busyLine, carA, laurel, globero, humo, seg, stall,
    iglesia, portales, bed, calle, parcelas, arcos, T3, inT3, out3, fill3, rows3, cuadra, mariachiGroup, gente, organo, mezquite, maguey } = manoKit(K);
  // chivo: cuerpo, cabeza y cuernitos
  const chivo = (b, x, z, a, col = '#e8e0d0', y = T) => { const c = Math.cos(a), s = Math.sin(a); b.shape('box', V(x, y + .025, z), V(.05, .03, .025), C(col), { rot: E(0, -a, 0) }); b.shape('box', V(x + c * .03, y + .045, z + s * .03), V(.02, .022, .016), C(col), { rot: E(0, -a, 0) }); for (const [dx, dz] of [[-.018, -.008], [.018, -.008], [-.018, .008], [.018, .008]]) b.shape('box', V(x + c * dx - s * dz, y, z + s * dx + c * dz), V(.006, .026, .006), C('#5a4a3a')); };
  // casa de mineros: muros de colores y techo de lámina roja a dos aguas (Real del Monte, Mineral del Chico)
  const minera = (b, r, x, z, rot, y = T, sc = 1) => { const w = (.16 + r() * .06) * sc, d = .14 * sc, h = (.1 + r() * .05) * sc; b.shape('box', V(x, y, z), V(w, h, d), C(['#f4ead8', '#f2c88a', '#e8a0a0', '#a6c9d8', '#f6e0a8', '#fbf6ec'][Math.floor(r() * 6)]), { rot: E(0, rot, 0) }); b.gable(x, y + h, z, w + .03, d + .03, .07 * sc, C(LAMINA[Math.floor(r() * 3)]), rot); b.shape('box', V(x + Math.sin(rot) * (d / 2 + .002), y + h * .45, z + Math.cos(rot) * (d / 2 + .002)), V(.03, .05, .004), C('#4a3a2e'), { rot: E(0, rot, 0) }); };
  // vapor: bolitas blancas que suben y se abren
  const vapor = (b, r, x, y, z, n = 4, s = 1) => { for (let i = 0; i < n; i++) b.shape('oct1', V(x + (r() - .5) * .06 * s, y + i * .07 * s, z + (r() - .5) * .06 * s), V((.04 + i * .018) * s, (.03 + i * .012) * s, (.04 + i * .018) * s), C(i % 2 ? '#f4f6f6' : '#eef2f2'), { sway: .8 }); };
  // peñasco: bloque de roca con su gorrito de pasto
  const pena = (b, r, x, z, w, h, d, y = T - .02, cap = '#6f9a48') => { b.shape('box', V(x, y, z), V(w, h, d), C(ROCA[Math.floor(r() * 4)]), { rot: E(0, (r() - .5) * .4, 0) }); if (cap) b.shape('oct1', V(x, y + h, z), V(w * .52, .035, d * .52), C(cap)); };

  // ===================== Grutas de Tolantongo =====================
  // La barranca manda: dos paredes de roca ocre a los lados del río turquesa que baja de la gruta (al fondo, la
  // boca negra en la peña con su cascada tibia y el vapor); en la pared de la derecha, las pozas termales
  // escalonadas como terrazas de agua azul con bañistas; el puente colgante cruza el río; en lo alto de las
  // orillas, oyameles, las cabañas del parque y el mirador.
  function tolantongo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9710);
    const outer = outerOf(nb, (q, rr, k) => SIDE('grass', 'forest', 'grass', 'forest', 'grass', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9710, byMid((x, z) => x < -.9 ? 'forest' : 'grass'));
    const busy = [];
    const rio = z => Math.sin(z * 1.3) * .18 - .1; // centro del río según z
    // el río: arena y agua turquesa, del pie de la gruta a la orilla de abajo
    for (let z = -1.45; z < 2.55; z += .25) { const x0 = rio(z), x1 = rio(z + .25); strip(b, x0, z, x1, z + .27, .46, '#d8c8a4', T - .004, .016); strip(b, x0, z, x1, z + .27, .3, TURQ, T - .002, .022); }
    for (let i = 0; i < 12; i++) { const z = -1.2 + r() * 3.6; b.shape('ico0', V(rio(z) + (r() - .5) * .34, T + .01, z), V(.04, .025, .035), C(ROCA[i % 4])); }
    for (let i = 0; i < 9; i++) { const z = -.6 + r() * 2.8; person(b, rio(z) + (r() - .5) * .2, z, i, -.025); }
    busyLine(busy, rio(-1.4), -1.4, rio(2.5), 2.5, .35);
    // la pared de la izquierda: farallón alto de roca con el bosque arriba
    const HW = .55;
    for (let z = -2.4; z < 2.6; z += .26) for (let x = -2.5; x < -.35; x += .3) {
      const px = x + (r() - .5) * .08, pz = z + (r() - .5) * .08;
      if (!inF(px, pz, .05) || px > rio(pz) - .38) continue;
      const h = HW - Math.max(0, (px - rio(pz) + .9)) * .25 + r() * .06;
      b.shape('box', V(px, T - .02, pz), V(.34, h, .3), C(ROCA[Math.floor(r() * 4)]), { rot: E(0, (r() - .5) * .3, 0) });
      b.shape('box', V(px, T - .02 + h, pz), V(.3, .02, .26), C('#7aa04e'));
      if (r() < .45 && px < rio(pz) - .7) fir(b, px, T - .02 + h, pz, .9 + r() * .3, r);
      busy.push({ x: px, z: pz, r: .18 });
    }
    // la pared de la derecha en terrazas: cada escalón es una poza termal con su borde de toba y gente adentro
    for (let z = -.9; z < 2.3; z += .34) for (let i = 0; i < 4; i++) {
      const px = rio(z) + .42 + i * .3, pz = z + (r() - .5) * .04;
      if (!inF(px, pz, .1)) continue;
      const h = .08 + i * .11;
      b.shape('box', V(px, T - .02, pz), V(.3, h, .32), C(['#e8dcc0', '#dccfae', '#efe4ca'][i % 3]));
      b.shape('box', V(px - .015, T - .02 + h - .012, pz), V(.24, .016, .26), C(['#5fd0d0', '#4cc4cc', '#6ad8d4'][(i + Math.round(z * 3)) % 3]));
      if (r() < .45) person(b, px + (r() - .5) * .1, pz + (r() - .5) * .1, i + Math.round(z * 7), h - .04);
      busy.push({ x: px, z: pz, r: .18 });
    }
    // arriba a la derecha: el borde con pasto, las cabañas y el mirador
    for (let z = -2.4; z < 2.6; z += .3) for (let x = .9; x < 2.6; x += .3) {
      const px = x + (r() - .5) * .06, pz = z;
      if (!inF(px, pz, .05) || hits(busy, px, pz, -.04)) continue;
      b.shape('box', V(px, T - .02, pz), V(.32, .5, .32), C(ROCA[Math.floor(r() * 4)])); b.shape('box', V(px, T + .48, pz), V(.32, .02, .32), C('#86b058'));
      busy.push({ x: px, z: pz, r: .17 });
    }
    const Y2 = T + .5;
    for (const [x, z, a] of [[1.85, -.9, .2], [2.05, -.35, -.1], [1.8, .25, .3]]) { if (!inF(x, z, .15)) continue; b.shape('box', V(x, Y2, z), V(.2, .12, .15), C('#b07a4a'), { rot: E(0, a, 0) }); b.gable(x, Y2 + .12, z, .24, .19, .07, C('#7a4a30'), a); }
    for (let i = 0; i < 6; i++) person(b, 1.55 + (r() - .5) * .3, -.6 + r() * 1.2, i, .5);
    // la gruta: peña grande al fondo con su boca negra, la cascada tibia que sale de ella y el vapor
    const gx = rio(-1.6), gz = -1.75;
    b.shape('ico1', V(gx, T + .1, gz - .15), V(1.0, .75, .55), C('#9a826c'));
    b.shape('ico1', V(gx - .55, T + .05, gz - .05), V(.5, .5, .45), C('#a8907a'));
    b.shape('ico1', V(gx + .55, T + .05, gz - .05), V(.5, .55, .45), C('#8a7462'));
    b.shape('oct1', V(gx, T + .82, gz - .2), V(.7, .1, .4), C('#6f9a48'));
    b.shape('ico1', V(gx, T + .14, gz + .3), V(.26, .22, .08), C('#2a2220'));
    b.shape('box', V(gx + .28, T + .05, gz + .28), V(.08, .55, .05), C('#dff2f2')); b.shape('box', V(gx + .29, T + .2, gz + .3), V(.04, .3, .03), C('#ffffff'));
    b.shape('cyl12', V(gx + .1, T, gz + .5), V(.35, .02, .22), C('#5fd0d0'));
    vapor(b, r, gx, T + .2, gz + .38, 5, 1.2); vapor(b, r, gx + .3, T + .15, gz + .45, 3);
    for (let i = 0; i < 5; i++) person(b, gx - .15 + i * .08, gz + .55 + (i % 2) * .05, i, -.01);
    busy.push({ x: gx, z: gz, r: .9 });
    // el puente colgante sobre el río
    const pz = .55, px0 = rio(pz) - .45, px1 = rio(pz) + .45;
    for (let i = 0; i <= 8; i++) { const f = i / 8, x = px0 + (px1 - px0) * f, y = T + .4 - Math.sin(f * Math.PI) * .08; b.shape('box', V(x, y, pz), V(.1, .012, .1), C('#9a6a40')); }
    for (const s of [-1, 1]) { bar(b, V(px0, T + .5, pz + s * .05), V((px0 + px1) / 2, T + .4, pz + s * .05), .004, '#5a4430'); bar(b, V((px0 + px1) / 2, T + .4, pz + s * .05), V(px1, T + .5, pz + s * .05), .004, '#5a4430'); }
    person(b, px0 + .3, pz, 2, .34); person(b, px0 + .55, pz, 5, .33);
    g.add(mesh(b));
    return g;
  }

  // ===================== Prismas Basálticos =====================
  // Los prismas mandan: un anfiteatro de columnas de basalto de seis caras, apretadas como panal, altas al fondo
  // y bajando hacia los lados; tres chorros caen entre ellas a la poza verde; el arroyo sale hacia abajo con su
  // puentecito; las pasarelas con barandal y los visitantes; la arquería de la vieja hacienda y el bosque.
  function prismas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9720);
    const outer = outerOf(nb, (q, rr, k) => SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9720, byMid((x, z) => Math.hypot(x, z + .3) < 1.6 ? 'grass' : 'forest'));
    const busy = [];
    const cx = 0, cz = -.35;
    // la poza al pie y el arroyo que baja
    b.shape('cyl12', V(cx, T - .01, cz + .15), V(.62, .02, .42), C('#c8b89a'));
    b.shape('cyl12', V(cx, T - .005, cz + .15), V(.55, .022, .36), C('#4fa89a'));
    const AR = [[cx, cz + .5], [.2, 1.0], [-.1, 1.6], [.15, 2.5]];
    for (let i = 0; i < AR.length - 1; i++) { strip(b, ...AR[i], ...AR[i + 1], .26, '#c8b89a', T - .004, .016); strip(b, ...AR[i], ...AR[i + 1], .16, '#5ab4a4', T - .002, .02); busyLine(busy, ...AR[i], ...AR[i + 1], .2); }
    // el anfiteatro de prismas: anillos de columnas hexagonales, más altas al fondo
    for (let ring = 0; ring < 5; ring++) {
      const R = .7 + ring * .17, n = Math.round(R * 22);
      for (let i = 0; i < n; i++) {
        const a = Math.PI * (.05 + .9 * i / (n - 1)) + (r() - .5) * .03; // de oriente a poniente por el norte
        const x = cx + Math.cos(a) * R * 1.15, z = cz - Math.sin(a) * R;
        if (!inF(x, z, .06)) continue;
        const back = Math.sin(a), h = (.3 + back * .5) * (1 - ring * .1) + r() * .08 + ring * .06;
        b.shape('cyl6', V(x, T - .02, z), V(.075, h, .075), C(BASALTO[Math.floor(r() * 4)]), { rot: E(0, r() * 1, 0) });
        b.shape('cyl6', V(x, T - .02 + h, z), V(.068, .012, .068), C(back > .6 && r() < .4 ? '#7a9a52' : '#8a8076'));
        busy.push({ x, z, r: .08 });
      }
    }
    // los chorros entre las columnas: caen del borde a la poza
    for (const a of [.32, .5, .68]) {
      const x = cx + Math.cos(Math.PI * a) * .7 * 1.15, z = cz - Math.sin(Math.PI * a) * .7, h = .3 + Math.sin(Math.PI * a) * .5 + .1;
      b.shape('box', V(x, T, z + .06), V(.07, h, .03), C('#e2f2f2'), { rot: E(0, -(a - .5) * 2, 0) });
      b.shape('box', V(x, T + h * .3, z + .075), V(.035, h * .5, .02), C('#ffffff'), { rot: E(0, -(a - .5) * 2, 0) });
      for (let i = 0; i < 3; i++) b.shape('oct1', V(x + (r() - .5) * .1, T + .04, z + .14 + r() * .06), V(.06, .03, .05), C('#f4f8fa'), { sway: .8 });
    }
    // las pasarelas con barandal y los visitantes
    const PAS = [[-1.45, .3], [-.75, .55], [.75, .55], [1.45, .3]];
    for (let i = 0; i < PAS.length - 1; i++) { const [x0, z0] = PAS[i], [x1, z1] = PAS[i + 1]; seg(b, x0, z0, x1, z1, .14, .03, '#a08060', T + .02); for (const s of [-1, 1]) { const L = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / L * .07 * s, nz = (x1 - x0) / L * .07 * s; bar(b, V(x0 + nx, T + .1, z0 + nz), V(x1 + nx, T + .1, z1 + nz), .005, '#6a4a30'); } busyLine(busy, x0, z0, x1, z1, .12); }
    gente(b, r, 16, () => { const i = Math.floor(r() * 3), f = r(), [x0, z0] = PAS[i], [x1, z1] = PAS[i + 1]; return [x0 + (x1 - x0) * f, z0 + (z1 - z0) * f, .05]; });
    for (let i = 0; i < 6; i++) person(b, cx - .3 + i * .12, cz + .6 + (i % 2) * .06, i + 3);
    // la arquería de la vieja hacienda (abajo a la derecha) con su jardín
    arcos(b, .7, 1.75, 1.75, 1.35, 5, .24, '#d8c8a8'); b.shape('box', V(1.25, T, 1.42), V(1.1, .3, .18), C('#c8b898'), { rot: E(0, .36, 0) }); b.shape('box', V(1.25, T + .3, 1.42), V(1.14, .02, .2), C('#a8443a'), { rot: E(0, .36, 0) });
    busy.push({ x: 1.25, z: 1.5, r: .55 });
    gente(b, r, 5, () => [.9 + r() * .7, 1.85 + r() * .2]);
    // el bosque alrededor
    grove(b, r, busy, { step: .24, keep: .72, test: (x, z) => Math.hypot(x, z - cz) > 1.25 || z > 1.2, plant: (x, z) => { if (r() < .75) fir(b, x, T, z, 1.05 + r() * .35, r); else laurel(b, x, z, 1.2, r); busy.push({ x, z, r: .09 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Reloj Monumental de Pachuca =====================
  // La torre manda: cuatro cuerpos de cantera rosada que se van adelgazando, con las cuatro carátulas blancas
  // arriba, las cuatro esculturas en las esquinas del segundo cuerpo, balcones con balaustrada y el remate con la
  // campana; abajo la Plaza de la Independencia amplia, con jardineras, bancas, boleros, globero y mucha gente;
  // portales y edificios bajos de colores solo en las orillas.
  function reloj7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9730);
    const outer = outerOf(nb, (q, rr, k) => SIDE('town', 'town', 'grass', 'town', 'town', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9730, 'town');
    const busy = [];
    const CAN = '#e2cdb0', CAN2 = '#d4bc9c', CAN3 = '#c8ae8c';
    // la plaza
    b.shape('cyl12', V(0, T - .005, .05), V(1.55, .02, 1.45), C('#e8dfcc'));
    b.shape('cyl12', V(0, T, .05), V(1.42, .018, 1.32), C('#efe8d8'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .39; strip(b, Math.cos(a) * .45, .05 + Math.sin(a) * .42, Math.cos(a) * 1.35, .05 + Math.sin(a) * 1.25, .05, '#d8ccb4', T + .016, .004); }
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + .785; const x = Math.cos(a) * .95, z = .05 + Math.sin(a) * .88; bed(b, x, z, .42, .28, -a); laurel(b, x, z, 1.25, r); for (const s of [-1, 1]) b.shape('box', V(x + Math.sin(a) * s * .26, T, z - Math.cos(a) * s * .26), V(.14, .03, .035), C('#6a5040'), { rot: E(0, -a, 0) }); }
    // la torre: zócalo con escalinata y cuatro cuerpos
    const ty = T + .015;
    b.shape('box', V(0, ty, .05), V(.62, .05, .62), C(CAN3)); b.shape('box', V(0, ty + .05, .05), V(.52, .04, .52), C(CAN2));
    const Y1 = ty + .09;
    b.shape('box', V(0, Y1, .05), V(.4, .48, .4), C(CAN));
    for (const [ox, oz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { b.shape('box', V(ox * .2, Y1, .05 + oz * .2), V(oz ? .14 : .006, .26, ox ? .14 : .006), C('#5a4030')); b.shape('cyl12', V(ox * .2, Y1 + .26, .05 + oz * .2), V(.07, .006, .07), C('#5a4030'), { rot: E(oz ? Math.PI / 2 : 0, 0, ox ? Math.PI / 2 : 0) }); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.shape('box', V(sx * .19, Y1, .05 + sz * .19), V(.05, .5, .05), C(CAN2));
    b.shape('box', V(0, Y1 + .48, .05), V(.46, .03, .46), C(CAN3));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) { const a = i * Math.PI / 2, o = -.18 + j * .072; b.shape('box', V(Math.cos(a) * .215 - Math.sin(a) * o, Y1 + .51, .05 + Math.sin(a) * .215 + Math.cos(a) * o), V(.012, .04, .012), C('#f2e8d6')); }
    // segundo cuerpo con las cuatro esculturas en las esquinas
    const Y2 = Y1 + .51;
    b.shape('box', V(0, Y2, .05), V(.3, .36, .3), C(CAN));
    for (const [ox, oz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(ox * .151, Y2 + .08, .05 + oz * .151), V(oz ? .08 : .004, .2, ox ? .08 : .004), C('#5a4030'));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * .2, z = .05 + sz * .2; b.shape('box', V(x, Y2, z), V(.07, .05, .07), C(CAN3)); b.shape('cyl6', V(x, Y2 + .05, z), V(.022, .12, .022), C('#f4f0e8')); b.shape('oct1', V(x, Y2 + .19, z), V(.018, .02, .018), C('#f4f0e8')); b.shape('box', V(x + sx * .02, Y2 + .14, z), V(.012, .06, .012), C('#f4f0e8'), { rot: E(0, 0, sx * .5) }); }
    b.shape('box', V(0, Y2 + .36, .05), V(.36, .025, .36), C(CAN3));
    // tercer cuerpo: las cuatro carátulas
    const Y3 = Y2 + .385;
    b.shape('box', V(0, Y3, .05), V(.24, .3, .24), C(CAN));
    for (const [ox, oz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const x = ox * .122, z = .05 + oz * .122, rx = oz ? Math.PI / 2 : 0, rz = ox ? Math.PI / 2 : 0;
      b.shape('cyl12', V(x - ox * .004, Y3 + .15, z - oz * .004), V(.085, .01, .085), C(CAN3), { rot: E(rx * oz, 0, -rz * ox) });
      b.shape('cyl12', V(x, Y3 + .15, z), V(.072, .008, .072), C('#fbfaf4'), { rot: E(rx * oz, 0, -rz * ox) });
      b.shape('box', V(x + ox * .005, Y3 + .15, z + oz * .005), V(oz ? .006 : .004, .055, ox ? .006 : .004), C('#1a1a1a'));
      b.shape('box', V(x + ox * .005 + oz * .018, Y3 + .15, z + oz * .005 + ox * .018), V(oz ? .04 : .004, .006, ox ? .04 : .004), C('#1a1a1a'));
    }
    b.shape('box', V(0, Y3 + .3, .05), V(.28, .02, .28), C(CAN3));
    // cuarto cuerpo: el templete de la campana y el remate
    const Y4 = Y3 + .32;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.shape('box', V(sx * .08, Y4, .05 + sz * .08), V(.035, .2, .035), C(CAN));
    b.shape('cone8', V(0, Y4 + .06, .05), V(.04, .07, .04), C('#a07838'));
    b.shape('box', V(0, Y4 + .2, .05), V(.21, .025, .21), C(CAN3));
    b.shape('cyl12', V(0, Y4 + .225, .05), V(.07, .08, .07), C(CAN2)); b.shape('ico1', V(0, Y4 + .31, .05), V(.07, .07, .07), C('#9aa8a0'));
    b.shape('box', V(0, Y4 + .37, .05), V(.006, .08, .006), C('#3a3028'));
    busy.push({ x: 0, z: .05, r: .45 });
    // la gente: boleros al pie, globero, paseantes y palomas
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28 + .3; b.shape('box', V(Math.cos(a) * .4, T + .015, .05 + Math.sin(a) * .4), V(.05, .035, .04), C('#5a3a28')); person(b, Math.cos(a) * .45, .05 + Math.sin(a) * .45, i, .015); }
    globero(b, r, .62, .7); globero(b, r, -.75, -.45);
    gente(b, r, 30, () => { const a = r() * 6.28, d = .5 + r() * .85, x = Math.cos(a) * d, z = .05 + Math.sin(a) * d * .93; return hits(busy, x, z) ? null : [x, z, .015]; });
    for (let i = 0; i < 12; i++) b.shape('ico0', V((r() - .5) * 1.2, T + .022, .6 + r() * .5), V(.008, .006, .012), C('#8a8a92'));
    busy.push({ x: 0, z: .05, r: 1.5 });
    // la calle que rodea la plaza y los coches
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .5, a2 = a + 1.047; strip(b, Math.cos(a) * 1.72, .05 + Math.sin(a) * 1.62, Math.cos(a2) * 1.72, .05 + Math.sin(a2) * 1.62, .2, '#9a8f80', T + .001); carA(b, Math.cos(a + .5) * 1.72, .05 + Math.sin(a + .5) * 1.62, -(a + .5) - Math.PI / 2, ['#e9e3d6', '#c8352e', '#f2c230', '#3b6e8f', '#5a5a5a', '#fbf6ec'][i]); }
    // portales y edificios bajos de colores en las orillas
    const PCH = ['#f2c88a', '#e8a0a0', '#a6c9d8', '#f4ead8', '#b9d4a6', '#e8c9a0', '#d98f6f'];
    portales(b, r, busy, -1.2, -2.15, 1.2, -2.15, 0, 1, PCH);
    portales(b, r, busy, -1.3, 2.25, 1.3, 2.25, 0, -1, PCH);
    for (let i = 0; i < 40; i++) { const x = (r() - .5) * 5, z = (r() - .5) * 5.2, d = Math.hypot(x, (z - .05) * 1.05); if (d < 2.0 || !inF(x, z, .1) || hits(busy, x, z, .02)) continue; cuadra(b, r, x, z, Math.atan2(-x, -z), PCH); busy.push({ x, z, r: .13 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Real del Monte =====================
  // El pueblo minero en el cerro: la parroquia de la Asunción con su torre y su jardín abajo, enfrente; las calles
  // empinadas suben entre casas de colores con techo de lámina roja a dos aguas, escalonadas en la ladera; en lo
  // alto, el castillete de la mina con su casa de máquinas y la chimenea; oyameles arriba y neblina.
  function realmonte7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9740);
    const outer = outerOf(nb, (q, rr, k) => SIDE('forest', 'town', 'grass', 'town', 'forest', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9740, byMid((x, z) => z < -1.2 ? 'forest' : 'town'));
    const busy = [];
    // el cerro: sube hacia el norte
    const hx = .1, hz = -.8, HR = 2.0, HH = .55;
    const hy = (x, z) => { const d = Math.hypot((x - hx) / 1.15, z - hz) / HR; return d >= 1 ? T : T - .03 + HH * Math.sqrt(1 - d * d); };
    b.shape('ico2', V(hx, T - .03, hz), V(HR * 1.15, HH, HR), C('#8aa05a'));
    // el jardín de abajo y la parroquia mirando al sur
    const px = -.35, pz = 1.05;
    b.shape('box', V(px + .05, T, pz + .7), V(1.2, .02, .6), C('#e6dcc6'));
    bed(b, px - .25, pz + .7, .3, .22); bed(b, px + .35, pz + .7, .3, .22);
    b.shape('cyl12', V(px + .05, T + .02, pz + .7), V(.12, .14, .12), C('#3a7a4a')); b.shape('cone8', V(px + .05, T + .16, pz + .7), V(.13, .07, .13), C('#c8432e')); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; b.shape('box', V(px + .05 + Math.cos(a) * .11, T + .02, pz + .7 + Math.sin(a) * .11), V(.012, .14, .012), C('#e8e2d6')); }
    const Yp = hy(px, pz);
    iglesia(b, px, pz, { y: Yp, w: .36, l: .72, h: .32, th: .95, towers: 1, tw: .17, col: '#f0e4cc', trim: '#c89a6a', front: '#e8d4b0', dome: '#c8432e', roof: '#c8432e' });
    gente(b, r, 16, () => [px + .05 + (r() - .5) * 1.1, pz + .55 + r() * .3, .02]);
    busy.push({ x: px, z: pz, r: .55 }, { x: px + .05, z: pz + .7, r: .6 });
    // el castillete en lo alto, la casa de máquinas con su chimenea y el terrero
    const mx = .65, mz = -1.25, My = hy(mx, mz);
    headframe(b, mx, My, mz, 4.2, .3);
    b.shape('box', V(mx + .45, My - .02, mz + .1), V(.42, .26, .28), C('#b8643a')); b.gable(mx + .45, My + .24, mz + .1, .46, .32, .12, C(LAMINA[1]), 0);
    for (let k = 0; k < 3; k++) b.shape('box', V(mx + .32 + k * .12, My + .1, mz + .245), V(.05, .07, .004), C('#3a3028'));
    b.shape('cyl12', V(mx + .75, My - .02, mz - .05), V(.06, .75, .06), C('#a85a34')); humo(b, r, mx + .75, My + .76, mz - .05, 3);
    b.shape('cone8', V(mx - .55, My - .05, mz - .2), V(.32, .2, .26), C('#9a8a78'));
    for (let i = 0; i < 3; i++) person(b, mx - .2 + i * .1, mz + .25, i + 2, My - T);
    busy.push({ x: mx, z: mz, r: .3 }, { x: mx + .45, z: mz + .1, r: .3 }, { x: mx - .55, z: mz - .2, r: .3 });
    // las calles empinadas
    for (const [x0, z0, x1, z1] of [[px + .55, pz + .3, mx + .1, mz + .45], [-1.6, .6, px - .4, pz + .2], [px + .3, pz - .2, -.9, -1.1]]) {
      const L = Math.hypot(x1 - x0, z1 - z0);
      for (let t = 0; t < L; t += .1) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; b.shape('box', V(x, hy(x, z) - .02, z), V(.13, .03, .12), C('#9a8f80'), { rot: E(0, -Math.atan2(z1 - z0, x1 - x0), 0) }); }
      busyLine(busy, x0, z0, x1, z1, .12);
      person(b, (x0 + x1) / 2, (z0 + z1) / 2, 3, hy((x0 + x1) / 2, (z0 + z1) / 2) - T);
    }
    // las casas escalonadas en la ladera, mirando cuesta abajo
    for (let ring = 0; ring < 5; ring++) {
      const R = .55 + ring * .3, n = Math.round(R * 9);
      for (let i = 0; i < n; i++) {
        const a = i / n * 6.283 + ring * .4 + (r() - .5) * .15, x = hx + Math.cos(a) * R * 1.15, z = hz + Math.sin(a) * R;
        if (!inF(x, z, .1) || hits(busy, x, z, .02) || r() < .25) continue;
        minera(b, r, x, z, Math.atan2(x - hx, z - hz), hy(x, z) - .02, 1.05);
        busy.push({ x, z, r: .12 });
      }
    }
    // los oyameles arriba y la neblina entre ellos
    grove(b, r, busy, { step: .26, keep: .7, test: (x, z) => z < -1.5 || Math.hypot(x - hx, z - hz) > 1.9, plant: (x, z) => { fir(b, x, hy(x, z) - .02, z, 1.0 + r() * .3, r); busy.push({ x, z, r: .09 }); } });
    for (let i = 0; i < 6; i++) { const x = -1.6 + r() * 3.2, z = -2.2 + r() * .6; if (inF(x, z, .2)) b.shape('oct1', V(x, hy(x, z) + .15, z), V(.25, .05, .14), C('#f6f8f8'), { sway: .5 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Panteón Inglés =====================
  // El panteón manda: en la ladera del cerro, el cuadro de barda de piedra con el portón de arco y la escalinata;
  // adentro, las filas de lápidas grises, cruces, cruces celtas y obeliscos de los mineros de Cornualles, la
  // capillita, y los oyameles altos que lo rodean; la neblina baja entre los árboles; los visitantes y el guía
  // con su linterna suben por la vereda.
  function panteon7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9750);
    const outer = outerOf(nb, (q, rr, k) => SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9750, byMid((x, z) => Math.abs(x) < 1.1 && Math.abs(z + .2) < 1.1 ? 'grass' : 'forest'));
    const busy = [];
    const hz = -.5, HH = .38;
    const hy = (x, z) => { const d = Math.hypot(x / 2.2, (z - hz) / 2.0); return d >= 1 ? T : T - .03 + HH * Math.sqrt(1 - d * d); };
    b.shape('ico2', V(0, T - .03, hz), V(2.2, HH, 2.0), C('#7a9a52'));
    // la barda con el portón y la escalinata
    const W = 1.05, D = .95, cz = -.35, PIE = '#b8b0a2', PIE2 = '#a8a092';
    const wall = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0); for (let t = 0; t < L; t += .09) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; b.shape('box', V(x, hy(x, z) - .04, z), V(x0 === x1 ? .05 : .1, .16, x0 === x1 ? .1 : .05), C(t % .18 < .09 ? PIE : PIE2)); } };
    wall(-W, cz - D, W, cz - D); wall(-W, cz - D, -W, cz + D); wall(W, cz - D, W, cz + D); wall(-W, cz + D, -.18, cz + D); wall(.18, cz + D, W, cz + D);
    const gy = hy(0, cz + D);
    for (const s of [-1, 1]) b.shape('box', V(s * .17, gy - .02, cz + D), V(.08, .34, .1), C(PIE2));
    b.shape('cyl12', V(0, gy + .3, cz + D), V(.17, .06, .17), C(PIE2), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(0, gy + .36, cz + D), V(.4, .04, .12), C(PIE));
    b.shape('box', V(0, gy + .4, cz + D), V(.012, .08, .012), C('#3a3a3a')); b.shape('box', V(0, gy + .45, cz + D), V(.05, .012, .012), C('#3a3a3a'));
    for (let k = 0; k < 8; k++) b.shape('box', V(0, T - .02 + k * .025, cz + D + .1 + .6 - k * .075), V(.34, .03, .08), C('#c8c0b2'));
    busy.push({ x: 0, z: cz, r: 1.25 }, { x: 0, z: cz + D + .4, r: .3 });
    // las tumbas: filas de lápidas, cruces, cruces celtas y obeliscos
    for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) {
      const x = -W + .14 + i * (2 * W - .28) / 8 + (r() - .5) * .03, z = cz - D + .16 + j * (2 * D - .32) / 6;
      if (Math.abs(x) < .14 && j > 3) continue; // el pasillo al portón
      if (Math.hypot(x + .55, z - (cz - .5)) < .22) continue; // la capilla
      const y = hy(x, z) - .02, t = r(), col = ['#c8c4bc', '#b8b4ac', '#d4d0c8', '#a8a49c'][Math.floor(r() * 4)];
      b.shape('box', V(x, y, z + .04), V(.08, .012, .12), C('#9aae6a'));
      if (t < .4) b.shape('box', V(x, y, z), V(.07, .1, .022), C(col));
      else if (t < .65) { b.shape('box', V(x, y, z), V(.018, .14, .018), C(col)); b.shape('box', V(x, y + .09, z), V(.07, .018, .018), C(col)); }
      else if (t < .85) { b.shape('box', V(x, y, z), V(.02, .15, .02), C(col)); b.shape('cyl12', V(x, y + .1, z), V(.032, .01, .032), C(col), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(x, y + .095, z), V(.08, .018, .018), C(col)); }
      else { b.shape('box', V(x, y, z), V(.06, .03, .06), C(col)); b.shape('cone4', V(x, y + .03, z), V(.026, .2, .026), C(col)); }
      if (r() < .15) b.shape('oct1', V(x + .03, y + .01, z + .04), V(.018, .012, .018), C(['#e84a3a', '#f2c230', '#fbf6ec'][Math.floor(r() * 3)]));
    }
    // la capillita
    const kx = -.55, kz = cz - .5, ky = hy(kx, kz) - .02;
    b.shape('box', V(kx, ky, kz), V(.2, .18, .26), C('#c8c0b2')); b.gable(kx, ky + .18, kz, .24, .3, .1, C('#6a6a72'), 0); b.shape('box', V(kx, ky, kz + .131), V(.06, .1, .004), C('#3a3028'));
    // cipreses dentro y los oyameles altos alrededor
    for (const [x, z] of [[-.85, cz + .6], [.85, cz + .6], [.85, cz - .7], [.3, cz - .7]]) { b.shape('cone8', V(x, hy(x, z) - .02, z), V(.05, .4, .05), C('#2f5a44')); }
    gente(b, r, 7, () => [(r() - .5) * .25, cz + D + .2 + r() * .6, .0]);
    person(b, 0, cz + .3, 1, hy(0, cz + .3) - T); b.shape('box', V(.02, hy(0, cz + .3) + .03, cz + .32), V(.015, .02, .015), C('#ffd870'));
    grove(b, r, busy, { step: .22, keep: .85, m: .04, plant: (x, z) => { fir(b, x, hy(x, z) - .02, z, 1.25 + r() * .45, r); busy.push({ x, z, r: .08 }); } });
    // la neblina
    for (let i = 0; i < 14; i++) { const x = (r() - .5) * 4.4, z = (r() - .5) * 4.6; if (!inF(x, z, .15) || Math.hypot(x, z - cz) < 1.0) continue; b.shape('oct1', V(x, hy(x, z) + .1 + r() * .1, z), V(.3 + r() * .15, .05, .16), C('#f4f6f6'), { sway: .5 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Atlantes de Tula =====================
  // Los atlantes mandan: la Pirámide B en cinco cuerpos con su escalinata al sur, y arriba los cuatro guerreros
  // gigantes de basalto (penacho de plumas, pectoral de mariposa, átlatl y dardos) en fila con los cuatro pilares
  // de serpiente detrás; abajo, el Gran Vestíbulo de columnas truncas y la plaza con visitantes; el muro de
  // serpientes al norte, el juego de pelota a un lado; parcelas de milpa y maguey y el pueblito al norte.
  function atlantes7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9760);
    const outer = outerOf(nb, (q, rr, k) => SIDE('field', 'field', 'grass', 'field', 'town', 'field')(k));
    floorBlend(g, FLOWER7, outer, 9760, byMid((x, z) => Math.hypot(x, z * 1.05) < 1.65 ? 'grass' : z < -1.5 ? 'town' : 'field'));
    const busy = [];
    const PIE = ['#c8b490', '#b8a480', '#d4c09c'], px = 0, pz = -.55;
    // la plaza
    b.shape('cyl12', V(0, T - .005, -.1), V(1.6, .02, 1.45), C('#e2d6b8'));
    // la pirámide en cinco cuerpos con talud y tablero
    const NT = 5, TH = .12, W0 = 1.25;
    for (let k = 0; k < NT; k++) { const w = W0 - k * .17, y = T + k * TH; b.shape('frustum4', V(px, y, pz), V(w, TH * .6, w), C(PIE[k % 3])); b.shape('box', V(px, y + TH * .6, pz), V(w * .8, TH * .4, w * .8), C(PIE[(k + 1) % 3])); for (const [ox, oz] of [[0, 1], [1, 0], [-1, 0]]) b.shape('box', V(px + ox * w * .401, y + TH * .65, pz + oz * w * .401), V(oz ? w * .7 : .004, TH * .25, ox ? w * .7 : .004), C('#a08a68')); }
    const top = T + NT * TH;
    for (let k = 0; k < NT; k++) b.shape('box', V(px, T + k * TH, pz + W0 / 2 - k * .085 + .06), V(.32, TH, .12), C('#dccaa8'));
    // arriba: los cuatro atlantes y los pilares detrás
    const atlante = (x, z) => {
      const S = '#5a5652', S2 = '#6a6660';
      b.shape('box', V(x, top, z), V(.09, .035, .08), C(S2));
      for (const s of [-1, 1]) b.shape('box', V(x + s * .022, top + .035, z), V(.035, .16, .045), C(S));
      b.shape('box', V(x, top + .14, z), V(.085, .05, .055), C(S2));
      b.shape('box', V(x, top + .19, z), V(.08, .14, .06), C(S));
      b.shape('cyl12', V(x, top + .26, z + .031), V(.028, .005, .028), C('#4a4642'), { rot: E(Math.PI / 2, 0, 0) });
      for (const s of [-1, 1]) b.shape('box', V(x + s * .052, top + .2, z), V(.022, .12, .03), C(S2));
      b.shape('box', V(x + .062, top + .16, z + .02), V(.008, .2, .008), C('#4a4642'));
      b.shape('box', V(x, top + .33, z), V(.06, .06, .055), C(S2));
      b.shape('box', V(x, top + .34, z + .029), V(.04, .012, .004), C('#3a3632'));
      b.shape('box', V(x, top + .39, z - .005), V(.085, .1, .05), C(S));
      for (let i = 0; i < 5; i++) b.shape('box', V(x - .036 + i * .018, top + .45, z - .01), V(.014, .05, .02), C(S2));
    };
    for (let i = 0; i < 4; i++) atlante(px - .3 + i * .2, pz + .12);
    for (let i = 0; i < 4; i++) { const x = px - .3 + i * .2, z = pz - .2; b.shape('box', V(x, top, z), V(.09, .48, .09), C('#6a6660')); for (let j = 0; j < 3; j++) b.shape('box', V(x, top + .08 + j * .14, z + .046), V(.07, .05, .004), C('#4e4a46')); }
    for (let i = 0; i < 4; i++) person(b, px - .35 + i * .22, pz + .3, i + 2, top - T);
    for (let i = 0; i < 5; i++) person(b, px - .08 + (i % 2) * .16, pz + .7 - i * .085, i, .03 + i * TH);
    busy.push({ x: px, z: pz, r: .8 });
    // el Gran Vestíbulo: tres filas de columnas truncas al pie
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const x = -1.05 + i * .26, z = .42 + j * .22; if (Math.abs(x) < .2) continue; b.shape('box', V(x, T, z), V(.075, .12 + (i + j) % 3 * .03, .075), C(PIE[(i + j) % 3])); }
    b.shape('box', V(0, T - .01, .66), V(2.4, .03, .7), C('#d4c4a0'));
    busy.push({ x: 0, z: .66, r: .7 }, { x: -.8, z: .66, r: .45 }, { x: .8, z: .66, r: .45 });
    // el muro de serpientes al norte y el juego de pelota al poniente
    seg(b, -1.0, -1.45, 1.0, -1.45, .06, .16, '#b8a480'); for (let i = 0; i < 12; i++) b.shape('box', V(-.92 + i * .167, T + .16, -1.45), V(.06, .05, .06), C('#a08a68'));
    const jx = -1.35, jz = -.25;
    for (const s of [-1, 1]) b.shape('frustum4', V(jx + s * .2, T, jz), V(.16, .14, .8), C(PIE[1]));
    b.shape('box', V(jx, T, jz), V(.24, .015, .8), C('#c8b890')); for (const s of [-1, 1]) b.shape('cyl12', V(jx + s * .12, T + .1, jz), V(.03, .006, .03), C('#6a6660'), { rot: E(0, 0, Math.PI / 2) });
    busy.push({ x: jx, z: jz, r: .45 }, { x: 0, z: -1.45, r: .2 }, { x: -.6, z: -1.45, r: .2 }, { x: .6, z: -1.45, r: .2 });
    gente(b, r, 18, () => { const x = (r() - .5) * 2.8, z = -.1 + (r() - .5) * 2.4; return Math.hypot(x, z * 1.05) < 1.5 && !hits(busy, x, z) ? [x, z] : null; });
    rowHouses(b, r, busy, -.7, -2.4, .7, -2.4, 0, 1, { gable: .4, h: [.12, .16] });
    busy.push({ x: 0, z: -.1, r: 1.55 });
    parcelas(b, r, busy, () => true, { ang: .4, kinds: ['milpa', 'maguey', 'milpa', 'alfalfa', 'tierra'] });
    grove(b, r, busy, { step: .38, keep: .3, plant: (x, z) => { if (r() < .5) mezquite(b, r, x, z, 1.3); else maguey(b, x, z, 1.3); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Parque Nacional El Chico =====================
  // Las peñas mandan: tres agujas gigantes de roca gris (Las Ventanas con su hueco, la Peña del Cuervo y Las
  // Monjas) saliendo del bosque de oyamel, con escaladores colgados de sus cuerdas de colores; abajo, la presa
  // chiquita con lanchas, las cabañas, el campamento con su fogata y la vereda con excursionistas.
  function elchico7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9770);
    const outer = outerOf(nb, (q, rr, k) => SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9770, byMid((x, z) => z > .6 && x > -.6 ? 'grass' : 'forest'));
    const busy = [];
    const GR = ['#9a9a94', '#8a8a86', '#a8a8a0', '#7e7e7a'];
    // una peña: columnas de bloques redondeados apilados que se adelgazan, con un hueco opcional
    const aguja = (x, z, h, w, ventana = false) => {
      let y = T - .02, ww = w;
      for (let k = 0; y < T + h; k++) { const hh = .14 + r() * .06; if (!(ventana && k === Math.floor(h / .17 * .55))) b.shape('ico1', V(x + (r() - .5) * .04, y + hh * .5, z + (r() - .5) * .04), V(ww * (.9 + r() * .2), hh * .75, ww * .85), C(GR[k % 4]), { rot: E(0, r() * 3, 0) }); else { for (const s of [-1, 1]) b.shape('ico1', V(x + s * ww * .6, y + hh * .5, z), V(ww * .35, hh * .7, ww * .7), C(GR[k % 4])); } y += hh * .95; ww *= .93; }
      b.shape('oct1', V(x, y + .01, z), V(ww * .6, .04, ww * .55), C('#5f8a48'));
      return y;
    };
    const P = [[-.5, -.6, 1.55, .3, true], [.55, -.95, 1.2, .26, false], [.1, .05, .85, .22, false], [-1.2, -1.2, .7, .2, false]];
    for (const [x, z, h, w, v] of P) {
      const top = aguja(x, z, h, w, v);
      busy.push({ x, z, r: w + .15 });
      // escaladores con su cuerda
      const n = h > 1 ? 2 : 1;
      for (let i = 0; i < n; i++) { const a = .6 + i * 1.5, cy = T + h * (.35 + i * .25), ex = x + Math.cos(a) * w * .95, ez = z + Math.sin(a) * w * .85; bar(b, V(ex, top - .02, ez), V(ex, cy, ez), .003, ['#e84a3a', '#2fa3d9', '#f2c230'][i]); person(b, ex + Math.cos(a) * .02, ez + Math.sin(a) * .02, i + 1, cy - T - .02); }
    }
    // la presa chiquita con lanchas
    const lx = .9, lz = 1.25;
    b.shape('cyl12', V(lx, T - .01, lz), V(.75, .02, .5), C('#c8b89a')); b.shape('cyl12', V(lx, T - .005, lz), V(.68, .022, .44), C('#5a9ab0'));
    for (const [x, z, a, c] of [[lx - .2, lz, .3, '#e84a3a'], [lx + .25, lz + .15, -.4, '#2fa3d9'], [lx + .1, lz - .2, 1.2, '#f2c230']]) { b.shape('box', V(x, T + .012, z), V(.13, .025, .05), C(c), { rot: E(0, a, 0) }); person(b, x, z, 2, .02); }
    seg(b, lx - .8, lz + .3, lx - .4, lz + .1, .08, .025, '#9a6a40', T + .01);
    busy.push({ x: lx, z: lz, r: .78 });
    // cabañas, campamento con fogata y casitas de campaña
    for (const [x, z, a] of [[-1.55, .85, .3], [-1.15, 1.35, .1], [-.6, 1.8, -.2]]) { b.shape('box', V(x, T, z), V(.22, .13, .17), C('#8a5a34'), { rot: E(0, a, 0) }); b.gable(x, T + .13, z, .27, .21, .1, C('#b8432e'), a); busy.push({ x, z, r: .17 }); }
    b.shape('cyl12', V(-.55, T, .95), V(.05, .02, .05), C('#5a4a3a')); humo(b, r, -.55, T + .03, .95, 3);
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; person(b, -.55 + Math.cos(a) * .13, .95 + Math.sin(a) * .11, i); }
    for (const [x, z, c] of [[-.15, 1.15, '#f07a3a'], [.1, 1.5, '#2fa3d9'], [-.3, 1.45, '#5aa860']]) b.shape('prism3', V(x, T, z), V(.08, .1, .1), C(c), { rot: E(0, .4, Math.PI / 2) });
    busy.push({ x: -.55, z: .95, r: .25 }, { x: -.1, z: 1.35, r: .3 });
    // la vereda con excursionistas
    const VE = [[-.2, 2.4], [-.1, 1.0], [-.2, .35], [-.15, -.2]];
    for (let i = 0; i < VE.length - 1; i++) { strip(b, ...VE[i], ...VE[i + 1], .09, '#d8c8a0', T + .004); busyLine(busy, ...VE[i], ...VE[i + 1], .08); person(b, VE[i][0] + .04, VE[i][1] - .2, i + 3); }
    // el bosque de oyamel, tupido
    grove(b, r, busy, { step: .22, keep: .78, m: .04, plant: (x, z) => { fir(b, x, T, z, 1.15 + r() * .45, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cristo Rey de Pachuca =====================
  // El Cristo manda: el cerro de Santa Apolonia con su cumbre y, arriba, la estatua blanca de brazos abiertos
  // sobre su pedestal alto con la explanada y el barandal; la escalinata y el camino que suben haciendo curvas
  // con peregrinos; en las faldas, las casitas de colores de la colonia, bajitas y solo en las orillas.
  function cristo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9780);
    const outer = outerOf(nb, (q, rr, k) => SIDE('town', 'town', 'grass', 'town', 'town', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9780, byMid((x, z) => Math.hypot(x, z + .2) < 1.7 ? 'grass' : 'town'));
    const busy = [];
    const hx = 0, hz = -.25, HR = 1.75, HH = .75;
    const hy = (x, z) => { const d = Math.hypot(x - hx, z - hz) / HR; return d >= 1 ? T : T - .03 + HH * Math.pow(1 - d * d, .8); };
    b.shape('cone8', V(hx, T - .03, hz), V(HR, HH + .05, HR * .95), C('#9aa86a'), { rot: E(0, .2, 0) });
    b.shape('cone8', V(hx, T - .03, hz), V(HR * .7, HH + .04, HR * .66), C('#a8b070'), { rot: E(0, .6, 0) });
    for (let i = 0; i < 12; i++) { const a = r() * 6.28, d = .4 + r() * 1.1, x = hx + Math.cos(a) * d, z = hz + Math.sin(a) * d; b.shape('ico0', V(x, hy(x, z) - .03, z), V(.06, .04, .05), C(ROCA[i % 4])); }
    // la cumbre: explanada, barandal, pedestal y la estatua
    const Y = T + HH;
    b.shape('cyl12', V(hx, Y - .06, hz), V(.4, .08, .38), C('#d8d0c0'));
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; b.shape('box', V(hx + Math.cos(a) * .38, Y + .02, hz + Math.sin(a) * .36), V(.012, .05, .012), C('#efe8dc')); }
    b.shape('box', V(hx, Y + .02, hz), V(.22, .08, .22), C('#cfc6b4')); b.shape('box', V(hx, Y + .1, hz), V(.16, .3, .16), C('#e8e2d6')); b.shape('box', V(hx, Y + .4, hz), V(.19, .03, .19), C('#d8d0c0'));
    const S = '#fbfaf4', sy = Y + .43;
    b.shape('cyl12', V(hx, sy, hz), V(.07, .32, .06), C(S)); // la túnica
    b.shape('cone8', V(hx, sy, hz), V(.1, .18, .08), C(S));
    b.shape('box', V(hx, sy + .3, hz), V(.15, .08, .06), C(S)); // el pecho
    b.shape('box', V(hx, sy + .345, hz), V(.52, .04, .045), C(S)); // los brazos abiertos
    for (const s of [-1, 1]) b.shape('oct1', V(hx + s * .27, sy + .36, hz), V(.025, .022, .02), C(S));
    b.shape('cyl6', V(hx, sy + .38, hz), V(.022, .03, .022), C(S)); b.shape('oct1', V(hx, sy + .44, hz), V(.035, .042, .035), C(S));
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; person(b, hx + Math.cos(a) * .3, hz + Math.sin(a) * .28, i, Y - T + .02); }
    busy.push({ x: hx, z: hz, r: .45 });
    // el camino en curvas y la escalinata con peregrinos
    const CAM = [[1.75, 1.6], [.9, 1.1], [1.05, .35], [.45, .1], [.3, .25]];
    for (let i = 0; i < CAM.length - 1; i++) { const [x0, z0] = CAM[i], [x1, z1] = CAM[i + 1], L = Math.hypot(x1 - x0, z1 - z0); for (let t = 0; t < L; t += .07) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; b.shape('box', V(x, hy(x, z) - .02, z), V(.08, .03, .14), C('#d8ccb4'), { rot: E(0, -Math.atan2(z1 - z0, x1 - x0), 0) }); } busyLine(busy, x0, z0, x1, z1, .1); person(b, (x0 + x1) / 2, (z0 + z1) / 2, i + 2, hy((x0 + x1) / 2, (z0 + z1) / 2) - T); }
    for (let k = 0; k < 14; k++) { const z = hz + .38 + k * .095, y = hy(hx, z) - .025; b.shape('box', V(hx, y, z), V(.22, .04, .1), C('#e2dccc')); if (k % 3 === 1) person(b, hx + (k % 2 ? .05 : -.05), z, k, y - T + .02); }
    busy.push({ x: hx, z: hz + 1.0, r: .2 }, { x: hx, z: hz + .7, r: .2 });
    // pirules y matas en las laderas
    for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = .55 + r() * 1.1, x = hx + Math.cos(a) * d, z = hz + Math.sin(a) * d; if (!inF(x, z, .1) || hits(busy, x, z, .05)) continue; if (r() < .5) parkTree(b, x, z, 1.0, r); else maguey(b, x, z, 1.1, hy(x, z) - .02); busy.push({ x, z, r: .08 }); }
    // la colonia de colores en las orillas, bajita
    const COL = ['#e84a6a', '#f2c230', '#2fa3d9', '#5aa860', '#f07a3a', '#9b59b6', '#fbf6ec', '#e8a0a0', '#a6c9d8'];
    for (let i = 0; i < 90; i++) { const x = (r() - .5) * 5, z = (r() - .5) * 5.2, d = Math.hypot(x - hx, z - hz); if (d < 1.85 || !inF(x, z, .08) || hits(busy, x, z, .01)) continue; const w = .12 + r() * .06, h = .07 + r() * .06, a = Math.atan2(x - hx, z - hz); b.shape('box', V(x, T, z), V(w, h, .12), C(COL[Math.floor(r() * COL.length)]), { rot: E(0, a, 0) }); if (r() < .4) b.shape('cyl12', V(x, T + h, z), V(.016, .025, .016), C('#2a2a2a')); busy.push({ x, z, r: .085 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Ex convento de Actopan =====================
  // El convento manda: el templo de fachada plateresca con la torre cuadrada almenada al lado (la de estilo
  // mudéjar, alta y maciza); junto, la capilla abierta con su bóveda gigante de cañón pintada por dentro con los
  // murales; el claustro de dos pisos con arcos y su patio; el atrio grande con la cruz y los peregrinos;
  // alrededor, parcelas de alfalfa y maíz del valle y el pueblo al norte.
  function actopan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9790);
    const outer = outerOf(nb, (q, rr, k) => SIDE('field', 'field', 'grass', 'field', 'town', 'field')(k));
    floorBlend(g, FLOWER7, outer, 9790, byMid((x, z) => Math.hypot(x, z) < 1.65 ? 'grass' : z < -1.5 ? 'town' : 'field'));
    const busy = [];
    const MU = '#e8dcc4', MU2 = '#d8c8a8', PIE = '#c8b494';
    // el atrio con su barda almenada y la cruz atrial
    b.shape('box', V(0, T - .01, .2), V(2.6, .025, 2.2), C('#e2d8c2'));
    for (const [x0, z0, x1, z1] of [[-1.3, 1.3, -.2, 1.3], [.2, 1.3, 1.3, 1.3], [-1.3, 1.3, -1.3, -.9], [1.3, 1.3, 1.3, -.9]]) { seg(b, x0, z0, x1, z1, .05, .12, MU2); const L = Math.hypot(x1 - x0, z1 - z0); for (let t = 0; t <= L; t += .12) b.shape('cone4', V(x0 + (x1 - x0) * t / L, T + .12, z0 + (z1 - z0) * t / L), V(.03, .06, .03), C(MU2)); }
    b.shape('box', V(-.35, T, .8), V(.12, .06, .12), C(PIE)); b.shape('box', V(-.35, T + .06, .8), V(.03, .24, .03), C(PIE)); b.shape('box', V(-.35, T + .22, .8), V(.13, .03, .03), C(PIE));
    // el templo: nave larga, fachada plateresca y la torre almenada
    const ix = -.25, iz = -.45, W = .44, L = 1.1;
    iglesia(b, ix, iz, { w: W, l: L, h: .42, towers: 0, col: MU, trim: MU2, front: '#e2d2b0', dome: false, roof: '#d8ccb4' });
    const fz = iz + L / 2 + .03;
    for (const s of [-1, 1]) for (let j = 0; j < 2; j++) { b.shape('cyl12', V(ix + s * .12, T + .02 + j * .25, fz + .01), V(.018, .2, .018), C('#d4c4a2')); b.shape('box', V(ix + s * .17, T + .09 + j * .25, fz + .012), V(.05, .1, .008), C('#c8b490')); }
    b.shape('box', V(ix, T + .3, fz + .015), V(.24, .04, .01), C('#c8b490')); b.shape('cyl12', V(ix, T + .4, fz + .012), V(.05, .006, .05), C('#8a7a60'), { rot: E(Math.PI / 2, 0, 0) });
    for (let k = 0; k < 6; k++) for (const s of [-1, 1]) b.shape('cone4', V(ix + s * (W / 2), T + .42, iz - L / 2 + .09 + k * .19), V(.03, .07, .03), C(MU2));
    const tx = ix + W / 2 + .14, tz = iz + L / 2 - .12;
    b.shape('box', V(tx, T, tz), V(.24, .95, .24), C(MU)); b.shape('box', V(tx, T + .95, tz), V(.27, .03, .27), C(MU2));
    for (const [ox, oz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { b.shape('box', V(tx + ox * .121, T + .75, tz + oz * .121), V(oz ? .07 : .004, .12, ox ? .07 : .004), C('#3a2a1e')); b.shape('box', V(tx + ox * .121, T + .45, tz + oz * .121), V(oz ? .03 : .004, .08, ox ? .03 : .004), C('#3a2a1e')); }
    for (let i = 0; i < 3; i++) for (const [ox, oz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(tx + ox * .11 + oz * (i - 1) * .09, T + .98, tz + oz * .11 + ox * (i - 1) * .09), V(.045, .07, .045), C(MU2));
    busy.push({ x: ix, z: iz, r: .65 }, { x: ix, z: iz - .45, r: .4 }, { x: tx, z: tz, r: .2 });
    // la capilla abierta: el gran arco de cañón con los murales pintados adentro
    const cx = -1.0, cz = .05;
    for (const s of [-1, 1]) b.shape('box', V(cx + s * .32, T, cz), V(.1, .5, .62), C(MU));
    for (let i = 0; i < 9; i++) { const a0 = i / 9 * Math.PI, a1 = (i + 1) / 9 * Math.PI, x0 = Math.cos(a0) * .35, x1 = Math.cos(a1) * .35, y0 = Math.sin(a0) * .28, y1 = Math.sin(a1) * .28; b.shape('box', V(cx + (x0 + x1) / 2, T + .5 + (y0 + y1) / 2 - .03, cz), V(Math.hypot(x1 - x0, y1 - y0) + .02, .06, .62), C(MU), { rot: E(0, 0, Math.atan2(y1 - y0, x1 - x0)) }); }
    b.shape('box', V(cx, T, cz - .3), V(.58, .74, .03), C('#c8a070'));
    const MUR = ['#c8432e', '#2f6fb0', '#3a3a3a', '#e8c060', '#7a9a5a'];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) b.shape('box', V(cx - .22 + i * .088, T + .08 + j * .12, cz - .28), V(.07, .09, .006), C(MUR[(i * 2 + j) % 5]));
    b.shape('box', V(cx, T, cz - .22), V(.3, .08, .1), C(MU2));
    for (let i = 0; i < 9; i++) person(b, cx + (r() - .5) * .45, cz + .05 + r() * .4, i);
    busy.push({ x: cx, z: cz, r: .45 });
    // el claustro de dos pisos con su patio, detrás a la derecha
    const kx = .7, kz = -.75, KS = .62;
    b.shape('box', V(kx, T, kz), V(KS * 2, .01, KS * 2), C('#9ac46a'));
    for (const [x0, z0, x1, z1] of [[kx - KS, kz + KS, kx + KS, kz + KS], [kx + KS, kz + KS, kx + KS, kz - KS], [kx + KS, kz - KS, kx - KS, kz - KS]]) { arcos(b, x0, z0, x1, z1, 6, .18, MU); arcos(b, x0, z0, x1, z1, 6, .14, MU2, true, T + .2); }
    b.shape('box', V(kx, T + .34, kz - KS), V(KS * 2 + .1, .03, .1), C('#d8ccb4'));
    b.shape('cyl12', V(kx, T, kz), V(.09, .05, .09), C(PIE)); b.shape('cyl12', V(kx, T + .005, kz), V(.07, .05, .07), C('#6ab8c8'));
    for (const [x, z] of [[kx - .3, kz - .3], [kx + .3, kz + .25]]) laurel(b, x, z, 1.0, r);
    busy.push({ x: kx, z: kz, r: .85 });
    gente(b, r, 22, () => { const x = (r() - .5) * 2.4, z = .25 + r() * 1.0; return hits(busy, x, z) ? null : [x, z]; });
    busy.push({ x: 0, z: .2, r: 1.45 }, { x: .4, z: -.7, r: 1.0 });
    rowHouses(b, r, busy, -.9, -2.4, .9, -2.4, 0, 1, { gable: .3, h: [.12, .16] });
    parcelas(b, r, busy, () => true, { ang: .3, kinds: ['alfalfa', 'milpa', 'alfalfa', 'maguey', 'tierra'] });
    grove(b, r, busy, { step: .4, keep: .3, plant: (x, z) => { if (r() < .6) mezquite(b, r, x, z, 1.3); else parkTree(b, x, z, 1.2, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Mina de Acosta =====================
  // La mina manda: el castillete alto de fierro sobre el tiro con su polea grande, la casa de máquinas de piedra
  // con el malacate y la chimenea de ladrillo humeando; la boca del socavón con las vías y las vagonetas llenas;
  // el terrero de jales en montón, la casa del administrador inglés de techo rojo, visitantes de casco y overol;
  // el cerro con oyameles alrededor y el pueblo de lámina roja a un lado.
  function acosta7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9800);
    const outer = outerOf(nb, (q, rr, k) => SIDE('grass', 'forest', 'grass', 'forest', 'grass', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9800, byMid((x, z) => Math.hypot(x, z) < 1.6 ? 'grass' : z > 1.4 || x < -1.2 ? 'forest' : 'grass'));
    const busy = [];
    const FE = '#5a6068', FE2 = '#6e747c';
    // el patio de la mina
    b.shape('cyl12', V(0, T - .005, 0), V(1.45, .02, 1.35), C('#c8b89a'));
    // el castillete de fierro: cuatro patas inclinadas, travesaños en cruz y la polea grande arriba
    const cx = .15, cz = -.35, H = 1.35, B0 = .3, B1 = .1;
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(b, V(cx + sx * B0, T, cz + sz * B0), V(cx + sx * B1, T + H, cz + sz * B1), .018, FE);
    for (let k = 1; k < 6; k++) { const f = k / 6, w = B0 + (B1 - B0) * f, y = T + H * f; for (const [a, c] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) bar(b, V(cx + a[0] * w, y, cz + a[1] * w), V(cx + c[0] * w, y, cz + c[1] * w), .008, FE2); if (k < 5) { const w2 = B0 + (B1 - B0) * (k + 1) / 6, y2 = T + H * (k + 1) / 6; bar(b, V(cx - w, y, cz + w), V(cx + w2, y2, cz + w2), .006, FE2); bar(b, V(cx + w, y, cz + w), V(cx - w2, y2, cz + w2), .006, FE2); } }
    bar(b, V(cx + .35, T, cz + .6), V(cx, T + H * .85, cz + .05), .016, FE); // la pata de empuje hacia el malacate
    b.shape('box', V(cx, T + H, cz), V(.26, .03, .26), C(FE));
    b.shape('cyl12', V(cx, T + H + .14, cz), V(.14, .025, .14), C('#3a3e44'), { rot: E(0, 0, Math.PI / 2) });
    b.shape('cyl12', V(cx, T + H + .14, cz), V(.02, .03, .02), C('#c8432e'), { rot: E(0, 0, Math.PI / 2) });
    bar(b, V(cx, T + H + .01, cz + .14), V(cx + .1, T + .3, cz + .95), .004, '#2a2a2a');
    b.shape('box', V(cx, T, cz), V(.2, .06, .2), C('#3a3430'));
    busy.push({ x: cx, z: cz, r: .42 });
    // la casa de máquinas de piedra con el malacate y la chimenea
    const mx = .35, mz = .75;
    b.shape('box', V(mx, T, mz), V(.6, .32, .36), C('#b8a890')); b.gable(mx, T + .32, mz, .66, .42, .14, C(LAMINA[0]), 0);
    for (let k = 0; k < 4; k++) b.shape('box', V(mx - .21 + k * .14, T + .12, mz + .182), V(.06, .12, .004), C('#3a3028'));
    b.shape('box', V(mx, T, mz + .182), V(.1, .16, .004), C('#5a3a28'));
    b.shape('cyl12', V(mx + .48, T, mz - .1), V(.07, .95, .07), C('#a85a34')); b.shape('cyl12', V(mx + .48, T + .95, mz - .1), V(.085, .04, .085), C('#8a4a2a')); humo(b, r, mx + .48, T + 1.0, mz - .1, 4);
    busy.push({ x: mx, z: mz, r: .4 }, { x: mx + .48, z: mz - .1, r: .12 });
    // la boca del socavón en el cerro, las vías y las vagonetas
    const sx = -1.15, sz = -.65;
    b.shape('ico1', V(sx - .25, T - .05, sz - .25), V(.75, .55, .55), C('#9a8a6a'));
    mineMouth(b, sx + .05, T, sz + .15, 3.4, .6);
    const VIA = [[sx + .25, sz + .35], [-.4, .1], [.6, .2], [1.35, .35]];
    for (let i = 0; i < VIA.length - 1; i++) { const [x0, z0] = VIA[i], [x1, z1] = VIA[i + 1], L = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0), nx = -(z1 - z0) / L, nz = (x1 - x0) / L; for (let t = 0; t < L; t += .06) b.shape('box', V(x0 + (x1 - x0) * t / L, T + .004, z0 + (z1 - z0) * t / L), V(.02, .008, .1), C('#6a4a30'), { rot: E(0, a, 0) }); for (const s of [-1, 1]) seg(b, x0 + nx * s * .035, z0 + nz * s * .035, x1 + nx * s * .035, z1 + nz * s * .035, .008, .014, '#4a4a50', T + .008); busyLine(busy, x0, z0, x1, z1, .09); }
    for (const [f, i] of [[.3, 0], [.65, 1], [.15, 2]]) { const [x0, z0] = VIA[i], [x1, z1] = VIA[i + 1], x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f, a = -Math.atan2(z1 - z0, x1 - x0); b.shape('frustum4', V(x, T + .02, z), V(.12, .07, .08), C('#7a5a3a'), { rot: E(Math.PI, a, 0) }); b.shape('box', V(x, T + .02, z), V(.1, .04, .06), C('#7a5a3a'), { rot: E(0, a, 0) }); b.shape('ico0', V(x, T + .09, z), V(.05, .025, .035), C('#5a5050')); }
    // el terrero de jales y la casa inglesa
    b.shape('cone8', V(1.45, T - .02, -.6), V(.45, .3, .38), C('#c8b088')); b.shape('cone8', V(1.75, T - .02, -.2), V(.3, .2, .26), C('#b8a07a'));
    busy.push({ x: 1.5, z: -.5, r: .45 });
    const ex = -.7, ez = 1.05;
    b.shape('box', V(ex, T, ez), V(.42, .22, .3), C('#f2e6d0')); b.gable(ex, T + .22, ez, .46, .34, .14, C('#c8432e'), 0); b.shape('box', V(ex - .12, T + .22, ez - .05), V(.04, .14, .04), C('#a85a34'));
    for (const s of [-1, 1]) b.shape('box', V(ex + s * .12, T + .08, ez + .152), V(.06, .08, .004), C('#3a4a5a'));
    busy.push({ x: ex, z: ez, r: .3 });
    // visitantes de casco con su guía
    for (let i = 0; i < 12; i++) { const x = -.65 + (i % 6) * .14, z = -.05 + Math.floor(i / 6) * .16; if (hits(busy, x, z, -.04)) continue; person(b, x, z, i); b.shape('oct1', V(x, T + .062, z), V(.014, .008, .014), C('#f2c230')); }
    // oyameles en el cerro y casas de lámina roja a un lado
    for (let i = 0; i < 14; i++) { const x = -2.1 + r() * 1.2, z = 1.2 + r() * 1.3; if (!inF(x, z, .1) || hits(busy, x, z, .02)) continue; minera(b, r, x, z, Math.atan2(-x, -z)); busy.push({ x, z, r: .12 }); }
    grove(b, r, busy, { step: .25, keep: .7, test: (x, z) => Math.hypot(x, z) > 1.5, plant: (x, z) => { fir(b, x, T, z, 1.05 + r() * .35, r); busy.push({ x, z, r: .09 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Barranca de Metztitlán =====================
  // La vega manda: abajo, la laguna azul con sus lanchas y garzas, y la vega verde de parcelas a su orilla; en la
  // ladera, el convento de los Santos Reyes en su terraza con el atrio, la barda de almenas y la escalinata; las
  // paredes de la barranca, de roca ocre en franjas, cierran al norte, con los cactus órgano arriba y en las
  // laderas.
  function metztitlan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9810);
    const outer = outerOf(nb, (q, rr, k) => SIDE('water', 'water', 'water', 'grass', 'desert', 'grass')(k));
    const wet = (x, z) => z > .75 - Math.sin(x * 1.3) * .2;
    floorBlend(g, FLOWER7, outer, 9810, byMid((x, z) => wet(x, z) ? 'water' : z < -1.35 ? 'desert' : 'grass'));
    const YW = T * .4, busy = [];
    // las paredes de la barranca al norte: franjas de roca en escalones
    for (let x = -2.5; x < 2.6; x += .26) for (let row = 0; row < 3; row++) {
      const z = -2.4 + row * .3 + Math.sin(x * 1.7) * .1, px = x + (r() - .5) * .06;
      if (!inF(px, z, .08)) continue;
      const h = .75 - row * .2 + r() * .06;
      b.shape('box', V(px, T - .02, z), V(.3, h, .3), C(ROCA[(row + Math.floor(r() * 2)) % 4]), { rot: E(0, (r() - .5) * .2, 0) });
      for (let k = 1; k < 3; k++) b.shape('box', V(px, T - .02 + h * k / 3, z + .152), V(.3, .012, .004), C('#c8a882'));
      b.shape('box', V(px, T - .02 + h, z), V(.28, .02, .28), C('#a8a060'));
      if (r() < .5) organo(b, r, px, z, 1.3, T - .02 + h);
      busy.push({ x: px, z, r: .17 });
    }
    // la ladera con matorral y órganos
    for (let i = 0; i < 40; i++) { const x = (r() - .5) * 4.8, z = -1.6 + r() * 1.3; if (!inF(x, z, .08) || hits(busy, x, z, .04) || Math.hypot(x + .9, z + .5) < .75) continue; const t = r(); if (t < .45) organo(b, r, x, z, 1.4); else if (t < .7) mezquite(b, r, x, z, 1.2); else barrel(b, x, T, z, 1.4, r); busy.push({ x, z, r: .08 }); }
    // el convento en su terraza: atrio con barda almenada, el templo y el claustro
    const cx = -.9, cz = -.55;
    b.shape('box', V(cx, T - .02, cz), V(1.2, .14, .95), C('#c8b490'));
    const Y = T + .12;
    for (const [x0, z0, x1, z1] of [[cx - .6, cz + .47, cx - .1, cz + .47], [cx + .1, cz + .47, cx + .6, cz + .47], [cx - .6, cz + .47, cx - .6, cz - .1], [cx + .6, cz + .47, cx + .6, cz - .1]]) { seg(b, x0, z0, x1, z1, .04, .08, '#efe4cc', Y); const L = Math.hypot(x1 - x0, z1 - z0); for (let t = 0; t <= L; t += .1) b.shape('cone4', V(x0 + (x1 - x0) * t / L, Y + .08, z0 + (z1 - z0) * t / L), V(.022, .05, .022), C('#efe4cc')); }
    for (let k = 0; k < 6; k++) b.shape('box', V(cx, T - .02 + k * .023, cz + .47 + .2 - k * .035), V(.22, .03, .05), C('#d8ccb4'));
    iglesia(b, cx - .1, cz - .15, { y: Y, w: .3, l: .62, h: .34, th: .62, towers: 1, tw: .14, col: '#f2e8d4', trim: '#d8c4a0', front: '#ece0c6', dome: false, roof: '#e2d6c0' });
    arcos(b, cx + .17, cz - .45, cx + .55, cz - .45, 3, .16, '#e8dcc4', true, Y); b.shape('box', V(cx + .36, Y, cz - .55), V(.4, .22, .16), C('#e8dcc4'));
    b.shape('box', V(cx + .3, Y, cz + .25), V(.03, .18, .03), C('#c8b490')); b.shape('box', V(cx + .3, Y + .12, cz + .25), V(.1, .025, .025), C('#c8b490'));
    gente(b, r, 10, () => [cx + (r() - .5) * .9, cz + .1 + r() * .3, Y - T]);
    busy.push({ x: cx, z: cz, r: .7 });
    // la vega: parcelas verdes entre el convento y la laguna, con el canal de riego y sabinos
    parcelas(b, r, busy, (x, z) => !wet(x, z + .25) && z > -.6, { size: .42, ang: .15, kinds: ['milpa', 'alfalfa', 'alfalfa', 'milpa', 'tierra'] });
    for (let i = 0; i < 9; i++) { const x = -2 + i * .5, z = .7 - Math.sin(x * 1.3) * .2; if (inF(x, z, .1) && !hits(busy, x, z, -.05)) { parkTree(b, x, z, 1.35, r); busy.push({ x, z, r: .1 }); } }
    // la laguna: lanchas de pescadores, garzas y el muellecito
    for (const [x, z, a, c] of [[-.6, 1.6, .3, '#2f6fb0'], [.5, 1.9, -.5, '#c8432e'], [1.3, 1.3, 1.2, '#f2c230'], [-1.4, 1.5, -.2, '#5aa860']]) { if (!inF(x, z, .1)) continue; b.shape('box', V(x, YW, z), V(.16, .03, .055), C(c), { rot: E(0, a, 0) }); person(b, x, z, 2, YW - T + .02); }
    for (let i = 0; i < 6; i++) { const x = -1.6 + r() * 3.2, z = 1.1 + r() * .6; if (!inF(x, z, .1)) continue; b.shape('cyl6', V(x, YW, z), V(.004, .05, .004), C('#3a3a3a')); b.shape('oct1', V(x, YW + .065, z), V(.016, .02, .03), C('#fbfaf4')); b.shape('box', V(x, YW + .09, z + .015), V(.006, .03, .006), C('#fbfaf4')); }
    seg(b, .2, 1.0, .45, 1.45, .1, .02, '#9a6a40', YW + .03);
    g.add(mesh(b));
    return g;
  }

  // ===================== Grutas de Xoxafi =====================
  // La gruta manda: el cerro pelón abierto por delante como un gran escenario de roca; adentro, la cámara oscura
  // con estalactitas colgando del techo y estalagmitas subiendo del piso, iluminadas con lámparas; la pasarela con
  // barandal y los visitantes de casco; arriba del cerro, el sótano donde bajan a rapel; afuera, el desierto con
  // órganos, biznagas, mezquites y la caseta de la entrada.
  function xoxafi7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9820);
    const outer = outerOf(nb, (q, rr, k) => SIDE('desert', 'desert', 'grass', 'desert', 'desert', 'field')(k));
    floorBlend(g, FLOWER7, outer, 9820, 'desert');
    const busy = [];
    const cx = 0, cz = -.55, RC = '#b8a07e', RC2 = '#a8906e', OSC = '#2e2622';
    // el cerro
    b.shape('ico2', V(cx, T - .05, cz - .35), V(1.75, 1.0, 1.25), C(RC2));
    b.shape('ico1', V(cx - 1.1, T - .05, cz + .1), V(.7, .7, .7), C(RC));
    b.shape('ico1', V(cx + 1.15, T - .05, cz + .05), V(.7, .75, .7), C('#a89070'));
    // la boca: marco de roca con el dintel y la cámara oscura detrás
    b.shape('box', V(cx, T - .01, cz + .1), V(1.5, .012, .9), C('#4a3e36'));
    b.shape('ico1', V(cx, T + .35, cz - .2), V(.85, .55, .5), C(OSC));
    for (const s of [-1, 1]) b.shape('ico1', V(cx + s * .82, T + .2, cz + .35), V(.28, .48, .3), C(RC));
    b.shape('ico1', V(cx, T + .8, cz + .35), V(1.05, .2, .32), C(RC));
    // estalactitas del dintel y del techo, estalagmitas del piso
    for (let i = 0; i < 26; i++) { const x = cx - .7 + r() * 1.4, z = cz + .05 + r() * .4, h = .1 + r() * .22; b.shape('cone6', V(x, T + .7 - (z - cz) * .2, z), V(.025 + r() * .02, h, .025 + r() * .02), C(['#d8c8a8', '#c8b898', '#e8dcc0'][i % 3]), { rot: E(Math.PI, 0, 0) }); }
    for (let i = 0; i < 20; i++) { const x = cx - .65 + r() * 1.3, z = cz - .1 + r() * .55; if (Math.abs(z - (cz + .3)) < .08) continue; b.shape('cone6', V(x, T, z), V(.03 + r() * .03, .1 + r() * .25, .03 + r() * .03), C(['#d8c8a8', '#c8b898', '#e8dcc0'][i % 3])); }
    for (const [x, z] of [[-.4, -.1], [.45, -.05], [0, .15]]) { b.shape('cone6', V(cx + x, T, cz + z), V(.06, .4, .06), C('#e2d4b4')); b.shape('cone6', V(cx + x, T + .72, cz + z), V(.05, .3, .05), C('#e2d4b4'), { rot: E(Math.PI, 0, 0) }); }
    // las lámparas y la pasarela con los visitantes de casco
    { const o = b.glow; b.glow = 1; for (const [x, z, c] of [[-.5, .15, '#f2c860'], [.1, -.05, '#7fd0f0'], [.55, .2, '#f0a050'], [-.15, .3, '#f2c860']]) b.shape('oct1', V(cx + x, T + .05, cz + z), V(.03, .025, .03), C(c)); b.glow = o; }
    const PZ = cz + .3;
    seg(b, cx - .7, PZ, cx + .7, PZ, .12, .03, '#8a6a4a', T + .02); for (const s of [-1, 1]) bar(b, V(cx - .7, T + .12, PZ + s * .06), V(cx + .7, T + .12, PZ + s * .06), .004, '#5a4430');
    for (let i = 0; i < 8; i++) { const x = cx - .6 + i * .17; person(b, x, PZ, i, .05); b.shape('oct1', V(x, T + .112, PZ), V(.014, .008, .014), C(['#f2c230', '#f07a3a', '#e8e2d6'][i % 3])); }
    busy.push({ x: cx, z: cz, r: 1.3 }, { x: cx - 1.1, z: cz + .1, r: .6 }, { x: cx + 1.15, z: cz, r: .6 });
    // arriba: el sótano con su rapel
    const sx = cx + .35, sz = cz - .75, sy = T + .82;
    b.shape('cyl12', V(sx, sy, sz), V(.16, .02, .13), C(OSC));
    for (const s of [-1, 1]) b.shape('box', V(sx + s * .18, sy, sz), V(.02, .22, .02), C('#7a5a3a')); b.shape('box', V(sx, sy + .21, sz), V(.4, .02, .02), C('#7a5a3a'));
    bar(b, V(sx, sy + .21, sz), V(sx, sy - .1, sz), .003, '#e84a3a'); person(b, sx, sz, 1, sy - T + .02); for (let i = 0; i < 3; i++) person(b, sx - .28 + i * .1, sz + .2, i + 3, sy - T - .02);
    // afuera: el camino, la caseta y el estacionamiento
    strip(b, 0, 2.5, 0, .25, .16, '#d8c8a0', T + .004); busyLine(busy, 0, 2.5, 0, .25, .14);
    b.shape('box', V(.5, T, 1.2), V(.32, .14, .22), C('#e8dcc4')); b.shape('box', V(.5, T + .14, 1.2), V(.4, .02, .3), C('#a8784a'));
    for (const s of [-1, 1]) for (const t of [-1, 1]) b.shape('box', V(.5 + s * .18, T, 1.2 + t * .14), V(.015, .14, .015), C('#7a5a3a'));
    for (let i = 0; i < 3; i++) carA(b, -.55, 1.0 + i * .2, 0, ['#e9e3d6', '#c8352e', '#3b6e8f'][i]);
    gente(b, r, 6, () => [.15 + r() * .25, .6 + r() * .9]);
    busy.push({ x: .5, z: 1.2, r: .25 }, { x: -.55, z: 1.2, r: .3 });
    // el desierto
    grove(b, r, busy, { step: .3, keep: .55, plant: (x, z) => { const t = r(); if (t < .35) organo(b, r, x, z, 1.5); else if (t < .6) mezquite(b, r, x, z, 1.3); else if (t < .8) barrel(b, x, T, z, 1.5, r); else maguey(b, x, z, 1.2); busy.push({ x, z, r: .09 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Géiser de Tecozautla =====================
  // El géiser manda: el montículo de toba en terrazas blancas y ocres, y de su boca sube el chorro de agua
  // caliente (sube y baja) con su nube de vapor; alrededor, las albercas termales azules con bañistas, el tobogán
  // de colores, palapas y camastros; el pueblito al norte y huizaches en la orilla.
  function geiser7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9830);
    const outer = outerOf(nb, (q, rr, k) => SIDE('grass', 'field', 'grass', 'grass', 'town', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9830, byMid((x, z) => z < -1.5 ? 'town' : 'grass'));
    const busy = [];
    const gx = 0, gz = -.35;
    // el montículo de toba en terrazas, con charquitos calientes
    for (let k = 0; k < 5; k++) { const R = .75 - k * .13; b.shape('cyl12', V(gx, T - .02 + k * .07, gz), V(R, .08, R * .9), C(['#e8dcc0', '#d8c098', '#efe6d0', '#c8a878', '#f2ecdc'][k])); b.shape('cyl12', V(gx, T - .015 + k * .07, gz), V(R - .03, .082, (R - .03) * .9), C(k % 2 ? '#8fd8d8' : '#e8dcc0')); }
    b.shape('cyl12', V(gx, T + .33, gz), V(.08, .03, .08), C('#5a5048'));
    vapor(b, r, gx + .3, T + .2, gz + .2, 3); vapor(b, r, gx - .35, T + .15, gz - .1, 3);
    busy.push({ x: gx, z: gz, r: .8 });
    // las albercas termales con su borde, los bañistas y camastros
    const POOLS = [[-1.25, .75, .9, .55, .2], [1.2, .8, .85, .5, -.25], [0, 1.45, 1.1, .45, 0], [1.35, -.5, .6, .45, .4]];
    for (const [x, z, w, d, a] of POOLS) {
      b.shape('box', V(x, T - .01, z), V(w + .1, .03, d + .1), C('#e8e2d6'), { rot: E(0, a, 0) });
      b.shape('box', V(x, T - .005, z), V(w, .032, d), C(TURQ), { rot: E(0, a, 0) });
      for (let i = 0; i < 6; i++) { const u = (r() - .5) * w * .8, v = (r() - .5) * d * .7; person(b, x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a), i, -.03); }
      for (let i = 0; i < 3; i++) { const u = (i - 1) * w * .3, v = d / 2 + .12, cxx = x + u * Math.cos(a) + v * Math.sin(a), czz = z - u * Math.sin(a) + v * Math.cos(a); b.shape('box', V(cxx, T, czz), V(.05, .02, .12), C(['#f07a3a', '#2fa3d9', '#f2c230'][i]), { rot: E(0, a, 0) }); }
      busy.push({ x, z, r: Math.max(w, d) / 2 + .15 });
    }
    // el tobogán de colores junto a la alberca grande
    const tx = .75, tz = 1.75;
    b.shape('box', V(tx, T, tz), V(.12, .42, .12), C('#e8e2d6')); b.shape('box', V(tx, T + .42, tz), V(.16, .02, .16), C('#2fa3d9'));
    for (let i = 0; i < 10; i++) { const a = i / 10 * 3.6, x = tx - .2 + Math.cos(a) * .18 - i * .03, z = tz - .05 + Math.sin(a) * .18, y = T + .42 - i * .04; b.shape('box', V(x, y, z), V(.08, .02, .1), C(i % 2 ? '#f2c230' : '#e84a3a'), { rot: E(0, -a, 0) }); }
    busy.push({ x: tx - .2, z: tz, r: .3 });
    // palapas
    for (const [x, z] of [[-1.85, .1], [-.7, -1.2], [1.9, .25], [-1.75, 1.45]]) { if (!inF(x, z, .15)) continue; b.shape('cyl6', V(x, T, z), V(.015, .2, .015), C('#7a5a3a')); b.shape('cone8', V(x, T + .17, z), V(.22, .1, .22), C('#c8a860')); for (let i = 0; i < 3; i++) person(b, x + Math.cos(i * 2.1) * .12, z + Math.sin(i * 2.1) * .12, i); busy.push({ x, z, r: .24 }); }
    gente(b, r, 10, () => { const x = (r() - .5) * 3.6, z = -.5 + r() * 2.5; return hits(busy, x, z) ? null : [x, z]; });
    rowHouses(b, r, busy, -.8, -2.4, .8, -2.4, 0, 1, { gable: .4, h: [.12, .16] });
    grove(b, r, busy, { step: .34, keep: .45, plant: (x, z) => { if (r() < .6) mezquite(b, r, x, z, 1.3); else parkTree(b, x, z, 1.2, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    // el chorro: columna de agua y vapor que sube y baja
    const jb = new Builder();
    for (let i = 0; i < 9; i++) jb.shape('oct1', V(gx + Math.sin(i * 1.7) * .015, .02 + i * .13, gz), V(.07 - i * .003, .09, .07 - i * .003), C(i % 2 ? '#e8f6f8' : '#c8ecf0'));
    for (let i = 0; i < 4; i++) jb.shape('oct1', V(gx + (i - 1.5) * .08, 1.12 + (i % 2) * .05, gz + (i % 2 - .5) * .06), V(.11, .07, .1), C('#f6fafa'));
    const jet = mesh(jb); jet.castShadow = false; jet.position.y = T + .3; g.add(jet);
    g.userData.update = t => { const k = Math.max(.12, Math.pow(Math.abs(Math.sin(t * .45)), 1.5)); jet.scale.set(1, k, 1); jet.position.y = T + .3; };
    return g;
  }

  // ===================== Presa Zimapán =====================
  // La cortina manda: el muro curvo de concreto, alto y delgado, cerrando el cañón entre dos paredes de roca
  // altísimas; detrás, el embalse verde que llena la parte de abajo con lanchas; adelante, el cauce angosto que
  // sigue por el fondo del cañón; el camino de servicio arriba de la cortina con su barandal y gente asomada, la
  // caseta de compuertas y los magueyes en lo alto de las paredes.
  function zimapan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9840);
    const outer = outerOf(nb, (q, rr, k) => SIDE('water', 'water', 'water', 'grass', 'grass', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9840, byMid((x, z) => z > -.2 ? 'water' : 'grass'));
    const YW = T * .4, busy = [];
    const cz = -.25, HC = 1.0, GAP = .55; // la cortina: dónde, qué tan alta, medio ancho del cañón
    // las dos paredes del cañón, altas, a lo largo de todo el norte y bajando hacia el embalse
    for (let z = -2.5; z < 2.6; z += .24) for (let x = -2.5; x < 2.6; x += .26) {
      const px = x + (r() - .5) * .05, pz = z + (r() - .5) * .05, half = GAP + Math.max(0, pz - cz) * .9;
      if (!inF(px, pz, .06) || Math.abs(px) < half) continue;
      const far = Math.abs(px) - half, h = Math.max(.12, HC + .15 - Math.max(0, pz - cz) * .55 - (far > 1 ? (far - 1) * .4 : 0)) + r() * .06;
      const y0 = pz > -.2 ? YW - .04 : T - .02;
      b.shape('box', V(px, y0, pz), V(.3, h + T - y0, .28), C(ROCA[Math.floor(r() * 4)]), { rot: E(0, (r() - .5) * .2, 0) });
      b.shape('box', V(px, T + h - .02, pz), V(.28, .02, .26), C('#8aa45a'));
      if (r() < .22) maguey(b, px, pz, 1.1, T + h);
      busy.push({ x: px, z: pz, r: .15 });
    }
    // el cauce angosto por el fondo, al norte de la cortina
    strip(b, 0, cz - .1, .05, -2.6, .3, '#c8b89a', T - .004, .016); strip(b, 0, cz - .1, .05, -2.6, .2, '#4a9a8a', T - .002, .02);
    for (let i = 0; i < 6; i++) b.shape('ico0', V((r() - .5) * .5, T + .01, -.6 - r() * 1.8), V(.05, .03, .04), C(ROCA[i % 4]));
    // la cortina: arco de concreto, convexo hacia el embalse, más grueso abajo
    const N = 14, AR = GAP + .1;
    for (let i = 0; i < N; i++) {
      const a0 = -1.1 + 2.2 * i / N, a1 = -1.1 + 2.2 * (i + 1) / N, x0 = Math.sin(a0) * AR, x1 = Math.sin(a1) * AR, z0 = cz + Math.cos(a0) * .3 - .3, z1 = cz + Math.cos(a1) * .3 - .3, ang = -Math.atan2(z1 - z0, x1 - x0);
      b.shape('box', V((x0 + x1) / 2, T - .02, (z0 + z1) / 2), V(Math.hypot(x1 - x0, z1 - z0) + .01, HC + .02, .12), C(i % 2 ? '#d8d4cc' : '#cfcac2'), { rot: E(0, ang, 0) });
      b.shape('box', V((x0 + x1) / 2, T - .02, (z0 + z1) / 2 - .06), V(Math.hypot(x1 - x0, z1 - z0) + .01, HC * .4, .1), C('#c4bfb6'), { rot: E(0, ang, 0) });
      b.shape('box', V((x0 + x1) / 2, T + HC, (z0 + z1) / 2), V(Math.hypot(x1 - x0, z1 - z0) + .01, .03, .16), C('#e2ded6'), { rot: E(0, ang, 0) });
      for (const s of [-1, 1]) b.shape('box', V((x0 + x1) / 2, T + HC + .03, (z0 + z1) / 2 + s * .075), V(Math.hypot(x1 - x0, z1 - z0), .04, .008), C('#9aa0a8'), { rot: E(0, ang, 0) });
    }
    for (let j = 0; j < 4; j++) b.shape('box', V(0, T + .1 + j * .2, cz - .07), V(.6, .006, .004), C('#b8b2a8'));
    // la caseta de compuertas, la gente asomada y el chorro de la descarga
    b.shape('box', V(-AR - .05, T + HC, cz - .05), V(.18, .14, .16), C('#e8e2d6')); b.shape('box', V(-AR - .05, T + HC + .14, cz - .05), V(.22, .02, .2), C('#5a6068'));
    for (let i = 0; i < 6; i++) person(b, -.4 + i * .16, cz - .05 + Math.cos(-1.1 + 2.2 * (i + 2) / N) * .3 - .3 + .05, i, HC + .03);
    b.shape('box', V(.15, T, cz - .3), V(.08, .3, .04), C('#e2f2f2')); for (let i = 0; i < 4; i++) b.shape('oct1', V(.15 + (r() - .5) * .1, T + .05, cz - .4 - r() * .1), V(.07, .04, .06), C('#f4f8fa'), { sway: .8 });
    busy.push({ x: 0, z: cz - .2, r: .7 });
    // el embalse: lanchas y la marina en la orilla
    for (const [x, z, a, c] of [[-.4, 1.0, .3, '#fbf6ec'], [.6, 1.6, -.6, '#2f6fb0'], [-.9, 2.0, 1.0, '#c8432e'], [.3, .5, .1, '#f2c230']]) { if (!inF(x, z, .1)) continue; b.shape('box', V(x, YW, z), V(.18, .035, .06), C(c), { rot: E(0, a, 0) }); b.shape('box', V(x - .03, YW + .035, z), V(.06, .03, .045), C('#cfe0ea'), { rot: E(0, a, 0) }); person(b, x + .04, z, 3, YW - T + .03); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Peña del Aire =====================
  // La peña manda: la aguja de roca altísima y delgada, despegada de la pared al borde de la barranca, con su
  // gorrito de árboles; la barranca honda cruza de lado a lado; el mirador de barandal enfrente lleno de gente;
  // los cables de la tirolesa cruzan junto a la peña y por uno va bajando alguien; oyameles en las dos orillas.
  function penaaire7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9850);
    const outer = outerOf(nb, (q, rr, k) => SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9850, byMid((x, z) => z > .3 && z < 1.3 ? 'grass' : 'forest'));
    const busy = [];
    const bz = x => -.35 + Math.sin(x * .9) * .25; // el eje de la barranca, de poniente a oriente
    const HB = .62, ANCHO = .42;
    // las dos orillas altas de la barranca
    for (let x = -2.5; x < 2.6; x += .25) for (let z = -2.6; z < 2.6; z += .25) {
      const px = x + (r() - .5) * .05, pz = z + (r() - .5) * .05, d = pz - bz(px);
      if (!inF(px, pz, .05) || Math.abs(d) < ANCHO) continue;
      const h = HB - Math.max(0, Math.abs(d) - 1.3) * .35 + r() * .05;
      if (h < .08) continue;
      b.shape('box', V(px, T - .02, pz), V(.28, h, .28), C(ROCA[Math.floor(r() * 4)]), { rot: E(0, (r() - .5) * .25, 0) });
      b.shape('box', V(px, T - .02 + h, pz), V(.27, .02, .27), C('#6f9a48'));
    }
    const top = (x, z) => { const d = z - bz(x); return Math.abs(d) < ANCHO ? T : T - .02 + HB - Math.max(0, Math.abs(d) - 1.3) * .35; };
    // el fondo de la barranca: arroyo y matorral
    for (let x = -2.4; x < 2.4; x += .3) strip(b, x, bz(x), x + .32, bz(x + .32), .14, '#5aa4a0', T - .002, .018);
    // la aguja: bloques apilados que se adelgazan, en medio de la barranca
    const ax = .2, az = bz(.2) - .05;
    let y = T - .02, w = .34;
    for (let k = 0; k < 11; k++) { const hh = .15 + r() * .04; b.shape('ico1', V(ax + Math.sin(k * 1.3) * .02, y + hh * .5, az + Math.cos(k * 1.1) * .02), V(w * (.95 + r() * .1), hh * .72, w * .85), C(ROCA[k % 4]), { rot: E(0, r() * 3, 0) }); y += hh * .92; w *= k < 7 ? .95 : .88; }
    b.shape('oct1', V(ax, y + .01, az), V(.12, .04, .1), C('#5f8a48'));
    for (let i = 0; i < 3; i++) fir(b, ax + (i - 1) * .06, y, az + (i % 2) * .04, .7, r);
    busy.push({ x: ax, z: az, r: .3 });
    // el mirador enfrente, sobre la orilla de abajo
    const mx = -.2, mz = bz(-.2) + ANCHO + .2, my = top(mx, mz + .1);
    b.shape('box', V(mx, my - .02, mz), V(.6, .03, .3), C('#9a6a40'));
    bar(b, V(mx - .3, my + .08, mz - .15), V(mx + .3, my + .08, mz - .15), .006, '#5a4430'); for (let i = 0; i < 7; i++) b.shape('box', V(mx - .3 + i * .1, my, mz - .15), V(.01, .09, .01), C('#5a4430'));
    for (let i = 0; i < 8; i++) person(b, mx - .25 + i * .07, mz - .05 + (i % 2) * .08, i, my - T);
    busy.push({ x: mx, z: mz, r: .35 });
    // la tirolesa: dos cables de orilla a orilla junto a la peña
    const A = [.75, bz(.75) + 1.2], B = [.6, bz(.6) - 1.25];
    const yA = top(...A) + .32, yB = top(...B) + .2;
    for (const [P, yy] of [[A, yA], [B, yB]]) { b.shape('box', V(P[0], top(...P) - .02, P[1]), V(.025, yy - top(...P) + .04, .025), C('#7a5a3a')); b.shape('box', V(P[0], top(...P) - .02, P[1]), V(.22, .03, .18), C('#9a6a40')); }
    for (const s of [-1, 1]) bar(b, V(A[0] + s * .03, yA, A[1]), V(B[0] + s * .03, yB, B[1]), .003, '#3a3a3a');
    for (let i = 0; i < 4; i++) person(b, A[0] - .06 + (i % 2) * .1, A[1] + .05 + Math.floor(i / 2) * .07, i + 1, top(...A) - T);
    // la cabaña del parque y las veredas
    const cbx = -1.4, cbz = bz(-1.4) + 1.0;
    b.shape('box', V(cbx, top(cbx, cbz) - .02, cbz), V(.3, .15, .22), C('#8a5a34')); b.gable(cbx, top(cbx, cbz) + .13, cbz, .35, .27, .12, C('#b8432e'), .2);
    busy.push({ x: cbx, z: cbz, r: .25 });
    gente(b, r, 6, () => { const x = -1 + r() * 2, z = bz(x) + ANCHO + .55 + r() * .5; return hits(busy, x, z, -.1) ? null : [x, z, top(x, z) - T]; });
    // los oyameles en las dos orillas
    grove(b, r, busy, { step: .24, keep: .62, test: (x, z) => Math.abs(z - bz(x)) > ANCHO + .1, plant: (x, z) => { fir(b, x, top(x, z) - .02, z, 1.0 + r() * .35, r); busy.push({ x, z, r: .08 }); } });
    // el que va bajando por la tirolesa
    g.add(mesh(b));
    const rb = new Builder(); person(rb, 0, 0, 2, -T); bar(rb, V(0, .045, 0), V(0, .09, 0), .003, '#3a3a3a');
    const rider = mesh(rb); g.add(rider);
    g.userData.update = t => { const f = (t * .12) % 1; rider.position.set(A[0] + (B[0] - A[0]) * f + .03, yA + (yB - yA) * f - .1 - Math.sin(f * Math.PI) * .04, A[1] + (B[1] - A[1]) * f); };
    g.userData.update(0);
    return g;
  }

  // ===================== Pastería (rincón de 3) =====================
  // La pastería manda: la casa roja de Real del Monte con su letrero grande, el mostrador abierto y las charolas
  // de pastes dorados recién salidos; al lado el horno de ladrillo humeando y el panadero con la pala; la fila de
  // clientes, las mesitas afuera; casas mineras de lámina roja solo en las orillas y el castillete a lo lejos.
  function pastes3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9900);
    const outer = out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']);
    floorBlend(g, T3, outer, 9900, 'town');
    const busy = [];
    const cx = .45, cz = .55;
    // la plazuela empedrada
    b.shape('cyl12', V(.5, T - .004, 1.0), V(.85, .02, .8), C('#d8cfbf'));
    // la casa roja con su letrero y el mostrador
    b.shape('box', V(cx, T, cz), V(.8, .34, .36), C('#c8352e'));
    b.gable(cx, T + .34, cz, .86, .42, .16, C('#6a6a72'), 0);
    b.shape('box', V(cx, T + .22, cz + .185), V(.6, .1, .012), C('#fbf6ec'));
    for (let i = 0; i < 6; i++) b.shape('box', V(cx - .22 + i * .088, T + .22, cz + .193), V(.05, .06, .004), C('#c8352e'));
    b.shape('box', V(cx, T, cz + .185), V(.5, .16, .006), C('#3a2a1e'));
    b.shape('box', V(cx, T, cz + .22), V(.56, .1, .08), C('#e8dcc4'));
    for (let i = 0; i < 5; i++) b.shape('oct1', V(cx - .2 + i * .1, T + .11, cz + .22), V(.03, .012, .02), C('#e0a858'), { rot: E(0, .3, 0) });
    for (const s of [-1, 1]) b.shape('box', V(cx + s * .32, T + .1, cz + .185), V(.06, .08, .006), C('#5f7385'));
    busy.push({ x: cx, z: cz, r: .45 });
    // el horno de ladrillo con su chimenea y el panadero con la pala
    const hx = cx + .7, hz = cz + .1;
    b.shape('box', V(hx, T, hz), V(.3, .1, .3), C('#a85a34')); b.shape('ico1', V(hx, T + .1, hz), V(.15, .14, .15), C('#b8643a'));
    b.shape('box', V(hx, T + .06, hz + .14), V(.07, .06, .02), C('#2a1a14'));
    b.shape('cyl12', V(hx + .08, T + .1, hz - .08), V(.025, .2, .025), C('#8a4a2a')); humo(b, r, hx + .08, T + .32, hz - .08, 3);
    person(b, hx + .02, hz + .25, 2); bar(b, V(hx + .02, T + .05, hz + .24), V(hx, T + .07, hz + .12), .006, '#a0703f');
    busy.push({ x: hx, z: hz, r: .22 });
    // las charolas en mesas, la fila de clientes y las mesitas
    for (const [x, z] of [[cx - .35, cz + .45], [cx + .1, cz + .5]]) { b.shape('box', V(x, T, z), V(.22, .07, .12), C('#a0703f')); for (let k = 0; k < 8; k++) b.shape('oct1', V(x - .075 + (k % 4) * .05, T + .078, z - .025 + Math.floor(k / 4) * .05), V(.024, .011, .016), C(k % 3 ? '#e0a858' : '#d89040'), { rot: E(0, .3, 0) }); busy.push({ x, z, r: .13 }); }
    for (let i = 0; i < 7; i++) person(b, cx - .1 + i * .02, cz + .7 + i * .1, i);
    for (const [x, z] of [[-.05, 1.35], [.45, 1.55], [.95, 1.3]]) { b.shape('cyl12', V(x, T, z), V(.07, .06, .07), C('#e8e2d6')); for (let k = 0; k < 3; k++) { const a = k * 2.1; person(b, x + Math.cos(a) * .1, z + Math.sin(a) * .1, k + 2); } busy.push({ x, z, r: .15 }); }
    busy.push({ x: .5, z: 1.0, r: .55 });
    // casas mineras en las orillas y el castillete a lo lejos
    fill3(b, r, busy, { step: .24, keep: .6, m: .07, test: (x, z) => Math.hypot(x - .5, z - .9) > .95, plant: (x, z) => { minera(b, r, x, z, Math.atan2(.5 - x, .9 - z)); busy.push({ x, z, r: .12 }); } });
    headframe(b, 1.85, T, .15, 2.4, .4);
    g.add(mesh(b));
    return g;
  }

  // ===================== Bordados de tenango (rincón de 3) =====================
  // Los tenangos mandan: el patio de la casa otomí con tendederos llenos de bordados blancos de animales y flores
  // de colores, y en medio el bastidor grande con un tenango a medio bordar y las bordadoras sentadas alrededor
  // en petates; la casa de adobe con su corredor, las macetas y los niños.
  function tenangos3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9910);
    const outer = out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']);
    floorBlend(g, T3, outer, 9910, byMid(() => 'grass'));
    const busy = [];
    const COLS = ['#e8433a', '#2f6fb5', '#f2c230', '#3a8f6a', '#e84a8a', '#9b59b6', '#f07a1a', '#1fa3a3'];
    const tenango = (x, y, z, w, h, a) => { b.shape('box', V(x, y, z), V(w, h, .006), C('#fbf8f0'), { rot: E(0, a, 0), sway: .25 }); for (let k = 0; k < Math.round(w * h * 260); k++) { const u = (r() - .5) * w * .85, v = .1 * h + r() * h * .8; b.shape(k % 3 ? 'box' : 'oct1', V(x + Math.cos(a) * u, y + v, z - Math.sin(a) * u), V(.018 + r() * .02, .014 + r() * .014, .004), C(COLS[Math.floor(r() * COLS.length)]), { rot: E(0, a, 0), sway: .25 }); } };
    // el patio de tierra
    b.shape('cyl12', V(.5, T - .004, .95), V(.9, .015, .85), C('#d8c4a0'));
    // la casa de adobe con corredor
    const hx = .5, hz = .05;
    b.shape('box', V(hx, T, hz), V(.9, .22, .3), C('#d8b890')); b.shape('box', V(hx, T + .22, hz + .05), V(.98, .02, .44), C('#9a6a40'));
    for (let i = 0; i < 5; i++) b.shape('box', V(hx - .4 + i * .2, T, hz + .25), V(.022, .22, .022), C('#7a5a3a'));
    for (const s of [-1, 1]) b.shape('box', V(hx + s * .2, T, hz + .152), V(.08, .14, .004), C('#5a3a28'));
    for (let i = 0; i < 6; i++) { b.shape('cyl12', V(hx - .42 + i * .17, T, hz + .32), V(.025, .04, .025), C('#b8643a')); b.shape('oct1', V(hx - .42 + i * .17, T + .06, hz + .32), V(.03, .025, .03), C(['#e84a8a', '#f2c230', '#5aa860'][i % 3])); }
    busy.push({ x: hx, z: hz, r: .5 });
    // los tendederos de tenangos
    for (const [x0, z0, x1, z1] of [[-.25, .55, .55, .5], [.55, .5, 1.3, .7], [-.2, 1.6, .5, 1.85]]) {
      for (const [x, z] of [[x0, z0], [x1, z1]]) b.shape('box', V(x, T, z), V(.018, .3, .018), C('#8a6a4a'));
      bar(b, V(x0, T + .29, z0), V(x1, T + .29, z1), .003, '#d9c8a8');
      const L = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0), n = Math.floor(L / .2);
      for (let i = 0; i < n; i++) { const f = (i + .5) / n; tenango(x0 + (x1 - x0) * f, T + .1, z0 + (z1 - z0) * f, .16, .18, a); }
      busyLine(busy, x0, z0, x1, z1, .08);
    }
    // el bastidor grande con el tenango a medio bordar y las bordadoras en petates
    const bx = .5, bz = 1.1;
    b.shape('box', V(bx, T, bz), V(.62, .012, .46), C('#c8a860'));
    for (const s of [-1, 1]) for (const t of [-1, 1]) b.shape('box', V(bx + s * .2, T, bz + t * .12), V(.015, .07, .015), C('#7a5a3a'));
    b.shape('box', V(bx, T + .07, bz), V(.44, .01, .28), C('#fbf8f0'));
    for (let k = 0; k < 40; k++) { const u = (r() - .5) * .38, v = (r() - .5) * .22; if (u > .08) continue; b.shape(k % 3 ? 'box' : 'oct1', V(bx + u, T + .08, bz + v), V(.022, .004, .016), C(COLS[k % COLS.length])); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28 + .3; person(b, bx + Math.cos(a) * .3, bz + Math.sin(a) * .2, i, -.015); }
    for (let i = 0; i < 3; i++) person(b, 1.2 + i * .1, 1.15 + (i % 2) * .08, i + 3, -.01);
    busy.push({ x: bx, z: bz, r: .4 }, { x: .5, z: .95, r: .7 });
    fill3(b, r, busy, { step: .24, keep: .55, m: .06, test: (x, z) => Math.hypot(x - .5, z - .95) > .85, plant: (x, z) => { const t = r(); if (t < .4) parkTree(b, x, z, 1.1, r); else if (t < .7) maguey(b, x, z, 1.1); else { house(b, x, T, z, .17, .14, .12, ['#d8b890', '#f2e6cc', '#e8c9a0'][Math.floor(r() * 3)], Math.atan2(.5 - x, .9 - z), r, r() < .5 ? 'gable' : false); } busy.push({ x, z, r: .11 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Tlachiquero (rincón de 3) =====================
  // El maguey manda: en medio del magueyal, el maguey grande y viejo ya capado con su cajete, y el tlachiquero
  // sorbiendo el aguamiel con el acocote; el burro con sus castañas espera; el tinacal de adobe con las tinas de
  // pulque bajo su techito; hileras de magueyes alrededor, órganos y mezquites.
  function tlachiquero3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9920);
    const outer = out3(nb, ['desert', 'desert', 'grass', 'desert', 'desert', 'field']);
    floorBlend(g, T3, outer, 9920, 'desert');
    const busy = [];
    const cx = .5, cz = .9;
    // el maguey viejo capado, gigante
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28 + (k % 2) * .2; b.shape('cone4', V(cx + Math.cos(a) * .04, T, cz + Math.sin(a) * .04), V(.07, .5 - (k % 2) * .1, .03), C(k % 2 ? '#6f9f95' : '#5f8f85'), { rot: E(Math.sin(a) * .9, -a, -Math.cos(a) * .9) }); }
    b.shape('cyl12', V(cx, T, cz), V(.09, .1, .09), C('#b8c4a0')); b.shape('cyl12', V(cx, T + .1, cz), V(.06, .006, .06), C('#e8dcb0'));
    // el tlachiquero con el acocote y su ayate
    person(b, cx + .02, cz + .18, 0); b.shape('box', V(cx + .02, T + .015, cz + .19), V(.05, .03, .02), C('#fbf6ec'));
    bar(b, V(cx + .03, T + .06, cz + .16), V(cx + .01, T + .1, cz + .05), .012, '#c8b070');
    b.shape('cyl12', V(cx - .06, T, cz + .2), V(.03, .05, .03), C('#c8c0a8'));
    // el burro con sus castañas
    const dx = cx + .4, dz = cz + .25;
    b.shape('box', V(dx, T + .05, dz), V(.12, .06, .05), C('#8a7a6a'), { rot: E(0, .4, 0) }); b.shape('box', V(dx + .07, T + .08, dz - .03), V(.05, .04, .03), C('#8a7a6a'), { rot: E(0, .4, .5) });
    for (const [ox, oz] of [[-.04, -.02], [.04, -.02], [-.04, .02], [.04, .02]]) b.shape('box', V(dx + ox, T, dz + oz), V(.012, .05, .012), C('#6a5a4a'));
    for (const s of [-1, 1]) b.shape('cyl12', V(dx - .01, T + .05, dz + s * .045), V(.025, .05, .025), C('#7a5a3a'), { rot: E(Math.PI / 2, .4, 0) });
    busy.push({ x: cx, z: cz, r: .4 }, { x: dx, z: dz, r: .15 });
    // el tinacal: cuarto de adobe con techito y las tinas de cuero
    const tx = 1.35, tz = .45;
    b.shape('box', V(tx, T, tz), V(.4, .18, .3), C('#c8a880'), { rot: E(0, -.5, 0) }); b.shape('box', V(tx, T + .18, tz), V(.46, .02, .36), C('#8a6a48'), { rot: E(0, -.5, 0) });
    for (let i = 0; i < 3; i++) { const x = tx - .25 + i * .16, z = tz + .35 + (i % 2) * .05; b.shape('box', V(x, T, z), V(.12, .07, .1), C('#7a5a3a')); b.shape('box', V(x, T + .065, z), V(.1, .006, .08), C('#f2ecd8')); }
    person(b, tx - .1, tz + .5, 3);
    busy.push({ x: tx, z: tz, r: .28 }, { x: tx - .1, z: tz + .38, r: .25 });
    // las hileras de magueyes, órganos y mezquites
    rows3(.5, .25, .1, (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0); for (let t = .08; t < L; t += .25) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; if (hits(busy, x, z, .05)) continue; agave(b, x, T, z, 1.7 + r() * .4, r); } });
    fill3(b, r, busy, { step: .3, keep: .15, plant: (x, z) => { if (r() < .5) organo(b, r, x, z, 1.4); else mezquite(b, r, x, z, 1.2); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Campos de cebada (rincón de 3) =====================
  // La cebada manda: franjas onduladas de espigas doradas en varios tonos, con la cosechadora verde cortando y
  // levantando polvo; los tres silos altos de lámina y la troje de techo rojo junto al pueblo; la camioneta
  // cargada de costales y los trabajadores.
  function cebada3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9930);
    const outer = out3(nb, ['field', 'field', 'grass', 'field', 'town', 'field']);
    floorBlend(g, T3, outer, 9930, 'field');
    const busy = [];
    // los silos y la troje, al norte
    const sx = .55, sz = -.25;
    for (let i = 0; i < 3; i++) { const x = sx - .25 + i * .22; b.shape('cyl12', V(x, T, sz), V(.09, .55, .09), C(['#d8dce0', '#c8ccd2', '#e2e6ea'][i])); b.shape('cone8', V(x, T + .55, sz), V(.1, .08, .1), C('#b8bcc2')); for (let k = 1; k < 5; k++) b.shape('cyl12', V(x, T + k * .11, sz), V(.092, .006, .092), C('#a8acb2')); }
    bar(b, V(sx - .25, T + .6, sz), V(sx + .5, T + .2, sz + .2), .008, '#8a8e94');
    const tx = sx + .55, tz = sz + .25;
    b.shape('box', V(tx, T, tz), V(.36, .22, .3), C('#e8d8bc'), { rot: E(0, -.5, 0) }); b.gable(tx, T + .22, tz, .4, .34, .14, C('#b8432e'), -.5);
    b.shape('box', V(tx - .1, T, tz + .14), V(.12, .16, .004), C('#5a3a28'), { rot: E(0, -.5, 0) });
    busy.push({ x: sx, z: sz, r: .38 }, { x: tx, z: tz, r: .28 });
    // la camioneta cargada y los trabajadores
    const cx = .05, cz = .45;
    b.shape('box', V(cx, T + .02, cz), V(.11, .05, .2), C('#2f6fb0')); b.shape('box', V(cx, T + .07, cz + .06), V(.1, .04, .07), C('#cfe0ea'));
    for (let i = 0; i < 5; i++) b.shape('cyl6', V(cx - .025 + (i % 2) * .05, T + .07 + Math.floor(i / 2) * .03, cz - .06 + (i % 3) * .02), V(.022, .04, .022), C('#e8dcc0'), { rot: E(Math.PI / 2, 0, 0) });
    for (let i = 0; i < 3; i++) person(b, cx + .12 + i * .06, cz - .05 + i * .05, i + 1);
    busy.push({ x: cx, z: cz, r: .2 });
    // la cosechadora cortando, con su polvo
    const hx = .95, hz = 1.15, ha = .5;
    b.shape('box', V(hx, T + .03, hz), V(.22, .14, .14), C('#3a8f4a'), { rot: E(0, ha, 0) });
    b.shape('box', V(hx - .03, T + .17, hz), V(.09, .08, .1), C('#cfe0ea'), { rot: E(0, ha, 0) });
    b.shape('box', V(hx + Math.cos(ha) * .16, T + .02, hz - Math.sin(ha) * .16), V(.08, .04, .34), C('#e8c040'), { rot: E(0, ha, 0) });
    for (const s of [-1, 1]) b.shape('cyl12', V(hx - Math.cos(ha) * .04 + Math.sin(ha) * s * .08, T + .04, hz + Math.sin(ha) * .04 + Math.cos(ha) * s * .08), V(.04, .02, .04), C('#2a2a2a'), { rot: E(Math.PI / 2, ha, 0) });
    for (let i = 0; i < 4; i++) b.shape('oct1', V(hx - .15 - i * .06, T + .1 + i * .04, hz + .05 + i * .03), V(.05 + i * .02, .03 + i * .01, .05 + i * .02), C('#e8dcb8'), { sway: .8 });
    busy.push({ x: hx, z: hz, r: .25 });
    // las franjas de cebada, onduladas, en varios tonos de dorado; lo cortado queda pálido
    const ORO = ['#e0c060', '#d8b450', '#e8cc70', '#d0a848', '#c8b058'];
    rows3(.35, .085, .06, (x0, z0, x1, z1, i) => {
      const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / .25));
      for (let k = 0; k < n; k++) { const xa = x0 + (x1 - x0) * k / n, za = z0 + (z1 - z0) * k / n, xb = x0 + (x1 - x0) * (k + 1) / n, zb = z0 + (z1 - z0) * (k + 1) / n, mx = (xa + xb) / 2, mz = (za + zb) / 2; if (hits(busy, mx, mz, .02)) continue; const cut = mx + mz * .5 > hx + hz * .5 + .1; seg(b, xa, za, xb, zb, .06, cut ? .012 : .05 + Math.sin(mx * 3 + i) * .01, cut ? '#e8d8a8' : ORO[(i + Math.floor(mx * 2)) % 5], T + .004); }
    });
    for (let i = 0; i < 5; i++) { const x = 1.35 + r() * .5, z = 1.3 + r() * .4; if (inT3(x, z, .1)) b.shape('cyl12', V(x, T, z), V(.04, .05, .04), C('#e8d8a0'), { rot: E(Math.PI / 2, r() * 3, 0) }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Valle del Mezquital (rincón de 3) =====================
  // La casa ñähñu manda: la casita de adobe y techo plano con su corredor, el patio cercado por una hilera de
  // órganos, la señora tejiendo el ayate de ixtle en el telar de cintura junto a la puerta; los chivos con el
  // pastor, el jagüey con agua, mezquites, magueyes y una milpa chica en la orilla de campo.
  function mezquital3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9940);
    const outer = out3(nb, ['desert', 'desert', 'grass', 'desert', 'desert', 'field']);
    floorBlend(g, T3, outer, 9940, 'desert');
    const busy = [];
    const hx = .4, hz = .55;
    // la cerca de órganos que encierra el patio
    const CER = [[-.15, .15], [.95, .15], [.95, 1.25], [-.15, 1.25]];
    for (let i = 0; i < 4; i++) { const [x0, z0] = CER[i], [x1, z1] = CER[(i + 1) % 4], L = Math.hypot(x1 - x0, z1 - z0); for (let t = 0; t <= L; t += .07) { if (i === 2 && Math.abs(t - L / 2) < .12) continue; const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; b.shape('cyl6', V(x, T, z), V(.016, .2 + r() * .1, .016), C(r() < .5 ? '#5f8f5a' : '#6a9a62')); } }
    b.shape('box', V(.4, T - .004, .7), V(1.1, .015, 1.1), C('#d8c4a0'));
    // la casa de adobe con corredor y techo plano
    b.shape('box', V(hx, T, hz - .15), V(.6, .2, .3), C('#c8a880')); b.shape('box', V(hx, T + .2, hz - .1), V(.66, .025, .42), C('#a8886a'));
    for (let i = 0; i < 4; i++) b.shape('box', V(hx - .28 + i * .19, T, hz + .08), V(.02, .2, .02), C('#6a5038'));
    b.shape('box', V(hx, T, hz + .002), V(.09, .13, .004), C('#4a3a2e'));
    b.shape('cyl12', V(hx + .25, T + .225, hz - .2), V(.04, .06, .04), C('#2a2a2a'));
    // la señora tejiendo el ayate en el telar de cintura
    person(b, hx - .18, hz + .2, 2, -.015); bar(b, V(hx - .18, T + .03, hz + .19), V(hx - .18, T + .09, hz - .02), .004, '#7a5a3a'); b.shape('box', V(hx - .18, T + .05, hz + .1), V(.08, .004, .16), C('#e8dcb0'), { rot: E(.4, 0, 0) });
    for (let i = 0; i < 4; i++) b.shape('box', V(hx + .1 + i * .07, T + .2, hz + .12), V(.05, .07, .006), C(i % 2 ? '#e8dcb0' : '#d8c890'), { sway: .3 });
    bar(b, V(hx + .05, T + .27, hz + .12), V(hx + .35, T + .27, hz + .12), .003, '#9a8a70');
    for (const [x, z] of [[.75, .45], [.1, .95]]) { b.shape('cyl12', V(x, T, z), V(.035, .07, .035), C('#b8643a')); maguey(b, x, z, .6, T + .07); }
    busy.push({ x: .4, z: .7, r: .7 });
    // el jagüey y los chivos con su pastor
    const jx = 1.45, jz = 1.0;
    b.shape('cyl12', V(jx, T - .01, jz), V(.32, .02, .24), C('#a8906a')); b.shape('cyl12', V(jx, T - .005, jz), V(.26, .022, .19), C('#6a9ab0'));
    busy.push({ x: jx, z: jz, r: .33 });
    for (let i = 0; i < 11; i++) { const a = r() * 6.28, d = .38 + r() * .25, x = jx + Math.cos(a) * d, z = jz + Math.sin(a) * d * .8; if (!inT3(x, z, .08) || hits(busy, x, z)) continue; chivo(b, x, z, r() * 6.28, ['#e8e0d0', '#6a5040', '#f4efe6', '#3a3030'][i % 4]); }
    person(b, jx - .45, jz + .35, 4); b.shape('box', V(jx - .43, T, jz + .35), V(.004, .1, .004), C('#7a5a3a'));
    busy.push({ x: jx, z: jz, r: .6 });
    // la milpita en la orilla de campo y el monte
    rows3(.2, .1, .08, (x0, z0, x1, z1) => { const cut = (x, z) => x + z * .5 > 1.4 && z < .3; if (!cut(x0, z0) && !cut(x1, z1)) return; const L = Math.hypot(x1 - x0, z1 - z0); for (let t = 0; t < L; t += .12) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; if (!cut(x, z) || hits(busy, x, z)) continue; b.shape('cone4', V(x, T, z), V(.018, .11, .018), C('#6f9a3e')); } });
    fill3(b, r, busy, { step: .26, keep: .5, plant: (x, z) => { const t = r(); if (t < .4) mezquite(b, r, x, z, 1.3); else if (t < .65) maguey(b, x, z, 1.2); else if (t < .85) organo(b, r, x, z, 1.3); else barrel(b, x, T, z, 1.3, r); busy.push({ x, z, r: .09 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Tarima de huapango (rincón de 3) =====================
  // La tarima manda: el templete de tablas bajo su techo de palma, con las parejas zapateando el huapango (ellas
  // de falda bordada, ellos de blanco y sombrero); a un lado, el trío huasteco (violín, jarana y huapanguera) en
  // su banca; papel picado, el puesto de zacahuil y la gente alrededor; plátanos y árboles grandes de la
  // Huasteca en las orillas y el río al norte.
  function huapango3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9950);
    const outer = out3(nb, ['jungle', 'jungle', 'grass', 'jungle', 'water', 'jungle']);
    floorBlend(g, T3, outer, 9950, byMid(() => 'grass'));
    const busy = [];
    const cx = .5, cz = .95;
    b.shape('cyl12', V(cx, T - .004, cz), V(.8, .015, .75), C('#d8c8a4'));
    // la tarima con su techo de palma
    b.shape('box', V(cx, T, cz), V(.7, .08, .5), C('#a0703f'));
    for (let i = 0; i < 8; i++) b.shape('box', V(cx - .31 + i * .088, T + .08, cz), V(.004, .003, .5), C('#7a5030'));
    for (const s of [-1, 1]) for (const t of [-1, 1]) b.shape('box', V(cx + s * .33, T, cz + t * .23), V(.025, .42, .025), C('#6a4a30'));
    b.gable(cx, T + .42, cz, .82, .62, .16, C('#c8a860'), 0);
    // las parejas zapateando
    const FAL = ['#e84a8a', '#f2c230', '#2fa3d9', '#e8433a'];
    for (let i = 0; i < 4; i++) { const x = cx - .22 + i * .15, z = cz + (i % 2 ? .08 : -.06); person(b, x, z - .06, 1, .08); b.shape('cyl12', V(x, T + .08, z - .06), V(.03, .015, .03), C('#e8d39a')); person(b, x + .02, z + .06, 2, .08); b.shape('cone8', V(x + .02, T + .08, z + .06), V(.03, .04, .03), C(FAL[i])); }
    papelPicado(b, cx - .4, cz + .3, cx + .4, cz + .3, T + .38);
    busy.push({ x: cx, z: cz, r: .45 });
    // el trío huasteco
    const tx = cx + .55, tz = cz - .3;
    b.shape('box', V(tx, T, tz), V(.3, .04, .08), C('#7a5030'));
    mariachiGroup(b, r, tx, tz + .12, 3, '#f4f0e6');
    busy.push({ x: tx, z: tz + .05, r: .25 });
    // el puesto de zacahuil y la gente alrededor
    stall(b, cx - .6, cz - .35, .5, '#e84a3a'); b.shape('box', V(cx - .6, T + .05, cz - .35), V(.1, .025, .05), C('#5aa860'));
    busy.push({ x: cx - .6, z: cz - .35, r: .15 });
    gente(b, r, 22, () => { const a = r() * 6.28, d = .48 + r() * .3, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d * .9; return hits(busy, x, z) ? null : [x, z]; });
    busy.push({ x: cx, z: cz, r: .85 });
    // plátanos y árboles grandes en las orillas
    fill3(b, r, busy, { step: .24, keep: .55, m: .05, plant: (x, z) => { const t = r(); if (t < .45) bigLeaf(b, x, T, z, 1.3 + r() * .3, r); else if (t < .7) ceiba(b, x, T, z, .75 + r() * .2, r); else laurel(b, x, z, 1.3, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  return {
    hgo_tolantongo7: { name: 'Grutas de Tolantongo · 7', cells: FLOWER7, make: tolantongo7 },
    hgo_prismas7: { name: 'Prismas Basálticos · 7', cells: FLOWER7, make: prismas7 },
    hgo_reloj7: { name: 'Reloj Monumental de Pachuca · 7', cells: FLOWER7, make: reloj7 },
    hgo_realmonte7: { name: 'Real del Monte · 7', cells: FLOWER7, make: realmonte7 },
    hgo_panteon7: { name: 'Panteón Inglés · 7', cells: FLOWER7, make: panteon7 },
    hgo_atlantes7: { name: 'Atlantes de Tula · 7', cells: FLOWER7, make: atlantes7 },
    hgo_elchico7: { name: 'Parque Nacional El Chico · 7', cells: FLOWER7, make: elchico7 },
    hgo_cristo7: { name: 'Cristo Rey de Pachuca · 7', cells: FLOWER7, make: cristo7 },
    hgo_actopan7: { name: 'Ex convento de Actopan · 7', cells: FLOWER7, make: actopan7 },
    hgo_acosta7: { name: 'Mina de Acosta · 7', cells: FLOWER7, make: acosta7 },
    hgo_metztitlan7: { name: 'Barranca de Metztitlán · 7', cells: FLOWER7, make: metztitlan7 },
    hgo_xoxafi7: { name: 'Grutas de Xoxafi · 7', cells: FLOWER7, make: xoxafi7 },
    hgo_geiser7: { name: 'Géiser de Tecozautla · 7', cells: FLOWER7, make: geiser7 },
    hgo_zimapan7: { name: 'Presa Zimapán · 7', cells: FLOWER7, make: zimapan7 },
    hgo_penaaire7: { name: 'Peña del Aire · 7', cells: FLOWER7, make: penaaire7 },
    hgo_pastes3: { name: 'Pastería · 3', cells: T3, make: pastes3 },
    hgo_tenangos3: { name: 'Bordados de tenango · 3', cells: T3, make: tenangos3 },
    hgo_tlachiquero3: { name: 'Tlachiquero · 3', cells: T3, make: tlachiquero3 },
    hgo_cebada3: { name: 'Campos de cebada · 3', cells: T3, make: cebada3 },
    hgo_mezquital3: { name: 'Valle del Mezquital · 3', cells: T3, make: mezquital3 },
    hgo_huapango3: { name: 'Tarima de huapango · 3', cells: T3, make: huapango3 },
  };
}
