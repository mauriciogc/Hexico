// Un solo archivo por estado (30 nov): aquí están todas las joyas y rincones de este estado, hechos a mano.
// Joyas y rincones de Morelos hechos a mano para su huella (30 nov; joyas de 7, rincones de 3), como los del
// Estado de México: aprovechar todo el espacio y más detalle. Herramientas comunes en mano-kit.js; lo de
// grandesModels llega en K. Los monumentos salen de los modelos de una loseta de mor.js, agrandados con scaled.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { agave, fir, palm, cow, house, foam } from './decor-mx.js';
import { bar, casa } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
const BUGAMBILIA = ['#d6338a', '#e84a9a', '#c22a7a'], LONAS = ['#e84a8a', '#2fa3d9', '#f2c230', '#4caf50', '#f07a3a', '#9b59b6'];
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste
const SIDE = (...t) => k => t[k];

export function morPiezas(K) {
  const { T, mesh, floorBlend, barrio, strip, person, scaled, jacaranda, parkTree } = K;
  const { inF, hits, byMid, outerOf, grove, stall, globero, rowHouses, street, busyLine, carA, COYO, laurel, lights,
    T3, CX3, CZ3, inT3, out3, fill3, rows3, humo, seg, dSeg, arcos, portales, bed } = manoKit(K);
  const YW = T * .4;
  const bugambilia = (b, x, z, sc, r) => { for (let i = 0; i < 3; i++) b.shape('oct1', V(x + (r() - .5) * .07 * sc, T + (.03 + r() * .05) * sc, z + (r() - .5) * .07 * sc), V(.05 * sc, .04 * sc, .05 * sc), C(BUGAMBILIA[i])); };
  // árbol de tierra caliente: laurel (copa redonda), amate (copa ancha) o mango
  const calor = (b, r, x, z, sc = 1) => { const t = r(); if (t < .4) laurel(b, x, z, sc * 1.05, r); else if (t < .7) { b.shape('trunk', V(x, T, z), V(.03 * sc, .12 * sc, .03 * sc), C('#8a7a62')); b.shape('oct1', V(x, T + .18 * sc, z), V(.15 * sc, .08 * sc, .15 * sc), C('#4f8a3a'), { sway: .4 }); } else parkTree(b, x, z, sc * 1.1, r); };
  // una peña: columna de roca de 3 o 4 bloques encimados, cada uno más angosto y un poco girado, con la punta
  // redondeada y matas verdes en sus repisas (así son los cerros del Tepozteco y de Chalcatzingo)
  function pena(b, r, x, z, h, w, cols, verde = '#5f8a3e') {
    let y = T - .02, ww = w; const n = 3 + Math.floor(r() * 2);
    for (let k = 0; k < n; k++) {
      const hh = h / n * (1.1 - k * .08), a = r() * 3;
      b.shape('box', V(x + (r() - .5) * ww * .2, y, z + (r() - .5) * ww * .2), V(ww, hh, ww * (.7 + r() * .3)), C(cols[(k + Math.floor(r() * 3)) % cols.length]), { rot: E(0, a, 0) });
      if (r() < .6) b.shape('oct1', V(x + Math.cos(a) * ww * .45, y + hh, z + Math.sin(a) * ww * .45), V(ww * .3, ww * .18, ww * .3), C(verde));
      y += hh; ww *= .78;
    }
    b.shape('ico1', V(x, y, z), V(ww * .7, ww * .45, ww * .6), C(cols[1 % cols.length]), { jitter: .15, rand: r });
    return y;
  }
  // sierra de peñas: muchas columnas apretadas a lo largo de una cresta (lista de puntos [x, z, alto]), con monte
  // bajo verde entre ellas; devuelve dónde quedó cada una para no encimar cosas
  function sierra(b, r, busy, crest, cols, spread = .35) {
    for (let i = 0; i < crest.length - 1; i++) {
      const [x0, z0, h0] = crest[i], [x1, z1, h1] = crest[i + 1], L = Math.hypot(x1 - x0, z1 - z0);
      for (let t = 0; t < L; t += .12) {
        const f = t / L, h = h0 + (h1 - h0) * f;
        for (let k = 0; k < 2; k++) {
          const off = (r() - .5) * spread * 2, x = x0 + (x1 - x0) * f + off * .5, z = z0 + (z1 - z0) * f + off;
          if (!inF(x, z, .12)) continue;
          const hh = h * (1 - Math.abs(off) / spread * .55) * (.75 + r() * .4);
          pena(b, r, x, z, hh, .13 + r() * .07, cols);
          busy.push({ x, z, r: .12 });
        }
        // monte bajo al pie
        for (const s2 of [-1, 1]) { const x = x0 + (x1 - x0) * f + s2 * spread * .3, z = z0 + (z1 - z0) * f + s2 * spread * 1.2; if (inF(x, z, .1)) { b.shape('oct1', V(x, T + .05, z), V(.13, .1, .12), C(['#5f8a3e', '#6f9a4a', '#4f7a36'][Math.floor(r() * 3)]), { sway: .3 }); busy.push({ x, z, r: .1 }); } }
      }
    }
  }
  const ROCA = ['#a8785a', '#98684a', '#b8886a', '#8a5a42'], CALIZA = ['#a89880', '#988870', '#b8a890'];
  // chinelo: túnica de terciopelo, máscara clara con barba y el sombrero alto con plumas
  const chinelo = (cb, i, sc = 1) => {
    const col = ['#3a2a6a', '#1f4e9a', '#7a1f3a', '#1f5a3a', '#2a2a2a', '#6a2a6a'][i % 6];
    cb.shape('cone8', V(0, 0, 0), V(.032 * sc, .08 * sc, .032 * sc), C(col));
    cb.shape('box', V(0, .02 * sc, .02 * sc), V(.035 * sc, .04 * sc, .004), C(LONAS[i % 6]));
    cb.shape('oct1', V(0, .09 * sc, 0), V(.016 * sc, .018 * sc, .016 * sc), C('#f6efe0'));
    cb.shape('box', V(0, .078 * sc, .012 * sc), V(.016 * sc, .014 * sc, .008 * sc), C('#2a2a2a'));
    cb.shape('cone8', V(0, .1 * sc, 0), V(.035 * sc, .07 * sc, .035 * sc), C(col), { rot: E(Math.PI, 0, 0) });
    for (let k = 0; k < 3; k++) cb.shape('box', V((k - 1) * .016 * sc, .17 * sc, 0), V(.006, .06 * sc, .006), C(LONAS[(i + k) % 6]), { rot: E(0, 0, (k - 1) * .4), sway: 1.5 });
  };

  // ===================== El Tepozteco =====================
  // El cerro ocupa todo el oriente: faldas de monte verde, encima las peñas rojizas en columnas (los «órganos») y en
  // la peña más alta la pirámide con su templo y los visitantes; la vereda de piedra sube en zigzag desde el
  // pueblo con excursionistas. Tepoztlán al norte y noroeste: el ex convento con su atrio, el mercado de lonas,
  // dos calles con casas de teja y bugambilias; el bosque de laureles al suroeste y milpas al sur.
  const organo = (b, r, x, y, z, w, hh, tip) => {
    const a = r() * 3, h1 = hh * (.55 + r() * .15);
    b.shape('frustum4', V(x, y, z), V(w, h1, w * (.75 + r() * .3)), C(ROCA[Math.floor(r() * 4)]), { rot: E(0, a, 0) });
    b.shape('frustum4', V(x + (r() - .5) * w * .2, y + h1 - .005, z + (r() - .5) * w * .2), V(w * .74, hh - h1, w * .6), C(ROCA[Math.floor(r() * 4)]), { rot: E(0, a + .4, 0) });
    b.shape('ico0', V(x, y + hh - .01, z), V(w * .45, w * .35, w * .4), C(tip));
  };
  function tepozteco7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9011);
    const outer = outerOf(nb, (q, rr, k) => SIDE('grass', 'grass', 'forest', 'town', 'town', 'grass')(k));
    const RIDGE = [[.55, -2.05], [1.25, -1.65], [1.55, -.95], [1.95, -.3], [1.85, .5], [1.35, 1.25]];
    floorBlend(g, FLOWER7, outer, 9011, byMid((x, z) => dSeg(x, z, RIDGE) < .75 ? 'forest' : x < -.6 && z > .4 ? 'forest' : x < .45 && z < .2 ? 'town' : 'grass'));
    const busy = [];
    const VERDES = ['#4f7a36', '#5f8a3e', '#46703a', '#6a9446'];
    // la cima: una mole de roca con columnas pegadas y la repisa con la pirámide
    const px = 1.3, pz = -.75, H = .95;
    b.shape('frustum4', V(px, T - .02, pz), V(.78, H + .02, .7), C('#9a6a4c'), { rot: E(0, .2, 0) });
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + r() * .3, d = .36 + r() * .06, hh = H * (.5 + r() * .5), w = .12 + r() * .08; organo(b, r, px + Math.cos(a) * d, T - .02, pz + Math.sin(a) * d * .9, w, hh, i % 3 ? VERDES[i % 4] : ROCA[(i + 1) % 4]); }
    const top = T + H;
    b.shape('box', V(px, top - .01, pz), V(.5, .04, .44), C('#b8a080'));
    for (let k = 0; k < 3; k++) b.shape('box', V(px, top + .03 + k * .07, pz - .03), V(.34 - k * .08, .07, .28 - k * .06), C(['#c8b898', '#b8a888', '#d0c0a0'][k]));
    b.shape('box', V(px, top + .24, pz - .03), V(.12, .08, .1), C('#a89878')); b.shape('box', V(px, top + .32, pz - .03), V(.14, .015, .12), C('#8a7a62'));
    for (let k = 0; k < 7; k++) b.shape('box', V(px, top + .03 + k * .03, pz + .12 - k * .022), V(.07, .03, .025), C('#ddd0b0'));
    for (let i = 0; i < 5; i++) person(b, px - .2 + i * .1, pz + .17, i, H + .03);
    busy.push({ x: px, z: pz, r: .5 });
    // las faldas: lomas verdes encimadas a lo largo de la cresta (más altas cerca de la cima)
    const near = (x, z) => Math.max(0, 1 - Math.hypot(x - px, z - pz) / 1.6);
    for (let i = 0; i < RIDGE.length - 1; i++) {
      const [x0, z0] = RIDGE[i], [x1, z1] = RIDGE[i + 1], L = Math.hypot(x1 - x0, z1 - z0);
      for (let t = 0; t < L; t += .2) for (let k = 0; k < 2; k++) {
        const x = x0 + (x1 - x0) * t / L + (r() - .5) * .45, z = z0 + (z1 - z0) * t / L + (r() - .5) * .45, w = .3 + r() * .14;
        if (!inF(x, z, w * .7)) continue;
        b.shape('ico1', V(x, T - .04, z), V(w, .2 + near(x, z) * .3 + r() * .12, w * .85), C(VERDES[Math.floor(r() * 4)]), { rot: E(0, r() * 3, 0) });
        busy.push({ x, z, r: w * .8 });
      }
      // los órganos: columnas de roca en hilera sobre las lomas
      for (let t = .1; t < L; t += .17) {
        const f = t / L, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f;
        if (Math.hypot(x - px, z - pz) < .5) continue;
        for (let k = 0; k < 2; k++) {
          const cx = x + (r() - .5) * .22, cz = z + (r() - .5) * .22, w = .06 + r() * .05, base = T + .12 + near(cx, cz) * .2, hh = .22 + near(cx, cz) * .45 + r() * .2;
          if (!inF(cx, cz, .12)) continue;
          organo(b, r, cx, base, cz, w * 1.5, hh, r() < .4 ? VERDES[0] : ROCA[1]);
        }
      }
    }
    // la vereda: escalinata de piedra en zigzag desde el pueblo hasta la repisa, con excursionistas
    const path = [[-.05, .25], [.4, .05], [.2, -.25], [.65, -.35], [.5, -.62], [.95, -.72]];
    let tot = 0; const lens = path.slice(1).map((p, i) => { const l = Math.hypot(p[0] - path[i][0], p[1] - path[i][1]); tot += l; return l; });
    let acc = 0;
    for (let i = 0; i < path.length - 1; i++) {
      const [x0, z0] = path[i], [x1, z1] = path[i + 1], n = Math.ceil(lens[i] / .055), a = -Math.atan2(z1 - z0, x1 - x0);
      for (let k = 0; k < n; k++) { const t = k / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, h = (acc + lens[i] * t) / tot * H; b.shape('box', V(x, T, z), V(.06, h + .02, .08), C(k % 2 ? '#c8b898' : '#bcae8e'), { rot: E(0, a, 0) }); }
      acc += lens[i];
      if (i % 2 === 0) person(b, x0 + .03, z0 + .05, i + 2, acc / tot * H * .0 + (acc - lens[i]) / tot * H + .02);
      busyLine(busy, x0, z0, x1, z1, .1);
    }
    // Tepoztlán: el ex convento con su atrio almenado, mirando al sur
    const cx = -1.15, cz = -1.45;
    b.shape('box', V(cx, T, cz), V(.3, .32, .66), C('#e8dcc4')); b.gable(cx, T + .32, cz, .7, .34, .1, C('#c8553d'), Math.PI / 2);
    b.shape('box', V(cx, T + .12, cz + .332), V(.12, .18, .006), C('#6a4a3a')); b.shape('cyl12', V(cx, T + .3, cz + .332), V(.04, .004, .04), C('#e8e0d0'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(cx + .12, T, cz + .27), V(.13, .5, .13), C('#e8dcc4')); b.shape('box', V(cx + .12, T + .5, cz + .27), V(.1, .1, .1), C('#ddd0b6')); b.shape('cone4', V(cx + .12, T + .6, cz + .27), V(.075, .1, .075), C('#c8553d'));
    b.shape('box', V(cx - .36, T, cz - .1), V(.4, .2, .42), C('#e2d4b8')); b.shape('box', V(cx - .36, T + .2, cz - .1), V(.42, .015, .44), C('#c8553d')); b.shape('box', V(cx - .36, T + .21, cz - .1), V(.22, .012, .24), C('#8fbf62'));
    const ax = cx, az = cz + .72;
    b.shape('box', V(ax, T, az), V(.8, .012, .7), C('#d8ccb2'));
    for (const [x0, z0, x1, z1] of [[ax - .4, az - .35, ax - .4, az + .35], [ax + .4, az - .35, ax + .4, az + .35], [ax - .4, az + .35, ax - .08, az + .35], [ax + .08, az + .35, ax + .4, az + .35]]) { seg(b, x0, z0, x1, z1, .03, .07, '#e2d6bc'); const L = Math.hypot(x1 - x0, z1 - z0); for (let t = 0; t <= L; t += .08) b.shape('box', V(x0 + (x1 - x0) * t / L, T + .07, z0 + (z1 - z0) * t / L), V(.025, .03, .025), C('#e2d6bc')); }
    b.shape('box', V(ax, T, az + .1), V(.02, .14, .02), C('#d8ccb2')); b.shape('box', V(ax, T + .1, az + .1), V(.08, .02, .02), C('#d8ccb2'));
    for (const [dx, dz] of [[-.25, -.15], [.25, -.15], [-.25, .2], [.25, .2]]) laurel(b, ax + dx, az + dz, 1.05, r);
    for (let i = 0; i < 4; i++) person(b, ax - .12 + i * .08, az + .02, i + 1);
    busy.push({ x: cx, z: cz, r: .45 }, { x: cx - .36, z: cz - .1, r: .3 }, { x: ax, z: az, r: .5 }, { x: cx + .1, z: cz - .3, r: .3 });
    // el mercado de lonas, al lado del atrio
    for (let i = 0; i < 9; i++) { const x = -.42 + (i % 3) * .22, z = -1.2 + Math.floor(i / 3) * .22; b.shape('box', V(x, T, z), V(.15, .045, .1), C('#a0703f')); for (let k = 0; k < 3; k++) b.shape('oct1', V(x - .04 + k * .04, T + .055, z), V(.018, .014, .018), C(['#e85a3a', '#f2c230', '#7fbf4a', '#f07a3a'][(i + k) % 4])); b.shape('box', V(x, T + .14, z), V(.2, .008, .19), C(LONAS[i % 6]), { rot: E(.08, 0, 0) }); for (const dx of [-.09, .09]) b.shape('box', V(x + dx, T, z + .08), V(.006, .14, .006), C('#8a7a6a')); if (i % 2) person(b, x + .05, z + .11, i); }
    busy.push({ x: -.2, z: -1.0, r: .42 });
    // dos calles con casas de teja
    street(b, -2.35, -.35, .4, -.35, .15); busyLine(busy, -2.35, -.35, .4, -.35, .14);
    street(b, -.8, -.35, -.8, -2.35, .14); busyLine(busy, -.8, -.35, -.8, -2.35, .13);
    const TEJA = ['#fbf6ec', '#e8b4a0', '#f6d36b', '#fbf6ec', '#f4c6c6', '#d8e4c8'];
    rowHouses(b, r, busy, -2.4, -.5, -.95, -.5, 0, 1, { gable: .9, cols: TEJA });
    rowHouses(b, r, busy, -2.4, -.2, .35, -.2, 0, -1, { gable: .9, cols: TEJA });
    rowHouses(b, r, busy, -.66, -.5, .4, -.5, 0, 1, { gable: .9, cols: TEJA });
    rowHouses(b, r, busy, -.65, -2.4, -.65, -1.45, -1, 0, { gable: .9, cols: TEJA });
    rowHouses(b, r, busy, -.95, -2.4, -.95, -.6, 1, 0, { gable: .9, cols: TEJA });
    rowHouses(b, r, busy, -2.4, -1.0, -1.7, -1.0, 0, 1, { gable: .9, cols: TEJA });
    for (let i = 0; i < 4; i++) person(b, -1.9 + i * .55, -.33, i);
    // lo verde: bugambilias y jacarandas en el pueblo, laureles al suroeste, milpas al sur, monte en lo demás
    grove(b, r, busy, { step: .24, keep: .85, plant: (x, z) => {
      if (x < .45 && z < .2) { if (r() < .5) bugambilia(b, x, z, 1.3, r); else jacaranda(b, x, z, 1.05, r); }
      else if (x < -.6 && z > .4) calor(b, r, x, z, 1.25 + r() * .3);
      else if (z > .55 && x < 1.1) { if (r() < .85) for (let k = 0; k < 3; k++) b.shape('cone4', V(x + (k - 1) * .05, T, z + (r() - .5) * .04), V(.016, .16 + r() * .04, .016), C(['#7fa84a', '#8fb85a'][k % 2]), { sway: .3 }); }
      else b.shape('oct1', V(x, T + .05, z), V(.12, .09, .11), C(VERDES[Math.floor(r() * 4)]), { sway: .3 });
      busy.push({ x, z, r: .08 });
    } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Xochicalco =====================
  // La acrópolis en terrazas sobre el cerro: la pirámide de la Serpiente Emplumada (la de siempre, más grande) en la
  // plaza de arriba; el juego de pelota con sus anillos; la entrada al observatorio (la cueva); estelas,
  // plataformas, escalinatas entre terrazas, el museo y los visitantes; huizaches y magueyes en las laderas.
  function xochiCore(b) {
    const y0 = T;
    // la pirámide: talud con la serpiente labrada en relieve, tablero y muros del templo arriba
    const cx = -.15, cz = -.2, W = .44;
    b.shape('frustum4', V(cx, y0, cz), V(W, .09, W), C('#9a9a88'));
    for (const s of [-1, 1]) for (let k = 0; k < 7; k++) { const t = -W * .4 + k * W * .8 / 6; b.shape('box', V(cx + t, y0 + .03 + Math.sin(k * 1.3) * .015, cz + s * W * .45), V(.06, .016, .01), C('#7f8a6a'), { rot: E(0, 0, Math.cos(k * 1.3) * .5) }); }
    b.shape('box', V(cx, y0 + .09, cz), V(W * .82, .05, W * .82), C('#a8a896'));
    for (let k = 0; k < 6; k++) b.shape('box', V(cx - W * .32 + k * W * .128, y0 + .1, cz + W * .41 + .002), V(.03, .03, .004), C('#6e6e5e'));
    for (const [x, z, w, d] of [[0, -.15, .3, .02], [-.15, 0, .02, .3], [.15, 0, .02, .3]]) b.shape('box', V(cx + x, y0 + .14, cz + z), V(w, .05, d), C('#b0ae9a'));
    bar(b, V(cx, y0, cz + W / 2 + .06), V(cx, y0 + .09, cz + W * .41), .1, '#cbc4ac', .02);
  }
  function xochicalco7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9020);
    const outer = outerOf(nb, (q, rr, k) => k === 2 || k === 5 ? 'grass' : 'town');
    floorBlend(g, FLOWER7, outer, 9020, 'grass');
    const busy = [];
    // las terrazas del cerro, escalonadas hacia el norte
    const TER = [[0, -.4, 3.0, 2.4, .06], [-.1, -.6, 2.3, 1.7, .06], [-.2, -.8, 1.5, 1.0, .06]];
    let ty = T; for (const [x, z, w, d, h] of TER) { b.shape('frustum4', V(x, ty, z), V(w, h, d), C('#b8a07a')); b.shape('box', V(x, ty + h, z), V(w * .96, .006, d * .96), C('#c4ae88')); ty += h; }
    const top = ty;
    // escalinatas entre terrazas
    for (let k = 0; k < 3; k++) b.shape('box', V(.6, T + k * .06, .7 - k * .35), V(.22, .06, .12), C('#cbc4ac'));
    // el juego de pelota (en la terraza de abajo, al oriente)
    const jx = 1.35, jz = .3, jy = T + .06;
    b.shape('box', V(jx, jy, jz), V(.22, .01, .9), C('#d8c8a6'));
    for (const s of [-1, 1]) { b.shape('box', V(jx + s * .2, jy, jz), V(.16, .12, .8), C('#9a8a70')); b.shape('box', V(jx, jy, jz + s * .55), V(.6, .05, .2), C('#a8987a')); b.shape('cyl12', V(jx + s * .12, jy + .1, jz), V(.035, .012, .035), C('#d8d0bc'), { rot: E(0, 0, Math.PI / 2) }); }
    for (let i = 0; i < 6; i++) person(b, jx + (r() - .5) * .1, jz + (r() - .5) * .6, i, .07);
    busy.push({ x: jx, z: jz, r: .55 });
    // la entrada al observatorio: la cueva con su escalera, al poniente
    const ox = -1.45, oz = .1;
    b.shape('ico1', V(ox, T - .02, oz), V(.4, .2, .3), C('#9a8a70'), { jitter: .1, rand: r }); b.shape('box', V(ox + .05, T + .02, oz + .26), V(.12, .1, .03), C('#2a201a'));
    for (let i = 0; i < 4; i++) person(b, ox - .1 + i * .08, oz + .4, i);
    busy.push({ x: ox, z: oz, r: .4 });
    // estelas y plataformas en la plaza de arriba
    for (const [x, z] of [[-.75, -.9], [.55, -.95], [-.65, -.4]]) { b.shape('frustum4', V(x, top, z), V(.24, .08, .24), C('#a8987a')); b.shape('box', V(x, top + .08, z), V(.05, .18, .03), C('#b8a888')); }
    for (let i = 0; i < 14; i++) person(b, -.2 + (r() - .5) * 1.2, -.3 + (r() - .5) * .4, i, top - T);
    // el museo abajo, con su techo de concreto
    b.shape('box', V(-.6, T, 1.45), V(.8, .14, .32), C('#d8d0c4')); b.shape('box', V(-.6, T + .14, 1.45), V(.84, .02, .36), C('#a8a090'));
    for (let i = 0; i < 6; i++) b.shape('box', V(-.9 + i * .12, T + .03, 1.611), V(.06, .08, .004), C('#5f7385'));
    busy.push({ x: -.6, z: 1.45, r: .42 });
    for (const [x, z, w, d] of TER) busy.push({ x, z, r: Math.min(w, d) * .5 }, { x: x - w * .3, z, r: d * .45 }, { x: x + w * .3, z, r: d * .45 });
    grove(b, r, busy, { step: .25, keep: .65, plant: (x, z) => { const t = r(); if (t < .4) agave(b, x, T, z, 1.25, r); else { b.shape('trunk', V(x, T, z), V(.016, .08, .016), C('#5a4a36')); b.shape('oct1', V(x, T + .11, z), V(.12, .045, .12), C('#7a9a4a'), { sway: .4 }); } busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    const pyr = scaled(xochiCore, 2.3, -.2, -.4); pyr.position.y += top - T; g.add(pyr);
    return g;
  }

  // ===================== Palacio de Cortés =====================
  // Cuernavaca: el palacio-fortaleza de piedra con su galería de arcos en dos pisos y las torres, más grande, al
  // norte; enfrente la Plaza de Armas con el kiosko, laureles de la India, fuentes, bancas, globero y gente; la
  // calle con coches; casas y comercios alineados en las calles de las orillas; un jardín en la de pradera.
  function cortes7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9030);
    const outer = outerOf(nb, (q, rr, k) => k === 2 ? 'grass' : 'town');
    floorBlend(g, FLOWER7, outer, 9030, byMid((x, z) => x < -1.2 && z > .6 ? 'grass' : 'town'));
    const KP = 1.8, PZ = -1.05, busy = [{ x: 0, z: PZ - .2, r: .55 }, { x: -.6, z: PZ - .2, r: .4 }, { x: .6, z: PZ - .2, r: .4 }, { x: -.95, z: PZ - .2, r: .2 }, { x: .95, z: PZ - .2, r: .2 }];
    // el palacio, a la medida: cuerpo de piedra, galerías de arcos en dos pisos al frente y atrás (en la de arriba,
    // el mural de colores), torres almenadas en las puntas y el techo con su pretil
    const ST = '#a89a88', ST2 = '#bfb2a0', PW = 1.7, PD = .5, PH = .5, pz0 = PZ - .1;
    b.shape('box', V(0, T, pz0), V(PW, PH, PD), C(ST)); b.shape('box', V(0, T + PH, pz0), V(PW + .02, .03, PD + .02), C(ST2));
    b.shape('box', V(0, T + PH + .03, pz0), V(PW - .1, .012, PD - .1), C('#c8553d'));
    for (const fz of [1, -1]) {
      const zf = pz0 + fz * (PD / 2 + .003);
      for (const [y, h] of [[0, .2], [.24, .18]]) for (let i = 0; i < 11; i++) { const x = -.68 + i * .136; b.shape('box', V(x, T + y + .02, zf), V(.09, h * .7, .006), C('#3a3430')); b.shape('cyl12', V(x, T + y + .02 + h * .7, zf), V(.045, .006, .045), C('#3a3430'), { rot: E(Math.PI / 2, 0, 0) }); }
      b.shape('box', V(0, T + .22, zf + fz * .01), V(PW - .04, .02, .03), C(ST2));
      if (fz > 0) for (let i = 0; i < 10; i++) b.shape('box', V(-.62 + i * .136, T + .36, zf - .004), V(.07, .06, .003), C(['#c8553d', '#e2a040', '#3f6e9a', '#6b8f4a', '#8a5a3a'][i % 5]));
    }
    for (const sx of [-1, 1]) { const tx = sx * (PW / 2 + .02); b.shape('box', V(tx, T, pz0), V(.3, .62, PD + .08), C(ST2)); for (let k = 0; k < 6; k++) for (const fz of [-1, 1]) b.shape('box', V(tx - .12 + k * .05, T + .62, pz0 + fz * (PD / 2 + .02)), V(.03, .04, .03), C(ST2)); for (const fz of [-1, 1]) b.shape('box', V(tx, T + .3, pz0 + fz * (PD / 2 + .043)), V(.06, .1, .004), C('#3a3430')); }
    for (let i = 0; i < 26; i++) b.shape('box', V(-.82 + i * .066, T + PH + .03, pz0 + PD / 2), V(.025, .03, .02), C(ST2));
    // el jardín de atrás con jacarandas
    for (let i = 0; i < 6; i++) { const x = -.9 + i * .36, z = -1.85; jacaranda(b, x, z, 1.3, r); bed(b, x, z + .1, .22, .1); busy.push({ x, z, r: .15 }); }
    // la Plaza de Armas: cuatro jardineras con laureles grandes, andadores en cruz y en diagonal, el kiosko
    const QZ = .45;
    b.shape('box', V(0, T - .001, QZ), V(2.5, .012, 1.65), C('#e6e0d2'));
    for (const [x, z] of [[-.65, QZ - .42], [.65, QZ - .42], [-.65, QZ + .42], [.65, QZ + .42]]) { bed(b, x, z, .7, .5); for (const [dx, dz] of [[-.18, -.1], [.18, .1]]) { laurel(b, x + dx, z + dz, 1.75, r); } b.shape('cyl12', V(x + .2, T + .03, z - .14), V(.06, .02, .06), C('#7fc8d8')); busy.push({ x, z, r: .36 }); }
    // el kiosko de hierro en medio
    b.shape('cyl12', V(0, T, QZ), V(.22, .05, .22), C('#e8e0cc')); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; b.shape('cyl6', V(Math.cos(a) * .18, T + .05, QZ + Math.sin(a) * .18), V(.008, .2, .008), C('#2f6a4a')); b.shape('box', V(Math.cos(a + .39) * .175, T + .09, QZ + Math.sin(a + .39) * .175), V(.13, .02, .006), C('#2f6a4a'), { rot: E(0, -a - .39 + Math.PI / 2, 0) }); }
    b.shape('cyl12', V(0, T + .25, QZ), V(.23, .02, .23), C('#2f6a4a')); b.shape('ico2', V(0, T + .26, QZ), V(.22, .11, .22), C('#3a8f6a')); b.shape('cone6', V(0, T + .36, QZ), V(.03, .06, .03), C('#e2ae3a'));
    busy.push({ x: 0, z: QZ, r: .28 });
    // la estatua de Morelos frente al palacio y las bancas en los andadores
    b.shape('box', V(0, T, -.35), V(.16, .14, .16), C('#cfc0a0')); b.shape('cyl6', V(0, T + .14, -.35), V(.03, .12, .03), C('#5a4a3a')); b.shape('oct1', V(0, T + .28, -.35), V(.03, .03, .03), C('#5a4a3a'));
    busy.push({ x: 0, z: -.35, r: .12 });
    for (const [x, z, a] of [[-.25, QZ - .05, 0], [.25, QZ + .05, 0], [-.65, QZ, Math.PI / 2], [.65, QZ, Math.PI / 2], [0, QZ - .55, Math.PI / 2], [0, QZ + .55, Math.PI / 2]]) b.shape('box', V(x, T + .015, z), V(.12, .02, .035), C('#3a5a4a'), { rot: E(0, a, 0) });
    // gente, globero, elotero y boleros
    for (let i = 0; i < 26; i++) { const x = (r() - .5) * 2.3, z = QZ + (r() - .5) * 1.5; if (!hits(busy, x, z, -.03)) person(b, x, z, i); }
    globero(b, r, .35, QZ + .3); stall(b, -.3, -.15, 0, '#f2c230'); person(b, -.25, -.08, 3);
    for (let i = 0; i < 3; i++) { const x = .6 + i * .12, z = -.2; b.shape('box', V(x, T, z), V(.06, .08, .05), C('#7a4a2a')); person(b, x, z + .05, i, .05); }
    busy.push({ x: 0, z: QZ, r: .85 }, { x: -.7, z: QZ, r: .55 }, { x: .7, z: QZ, r: .55 });
    // las calles que rodean la plaza, con coches
    street(b, -2.2, -.62, 2.2, -.62, .2); busyLine(busy, -2.2, -.62, 2.2, -.62, .16);
    street(b, -1.4, 1.4, 1.4, 1.4, .2); busyLine(busy, -1.4, 1.4, 1.4, 1.4, .16);
    for (const [x, z] of [[-1.3, -.62], [.9, -.62], [-.4, 1.4], [.8, 1.4]]) carA(b, x, z, 0, ['#fbf6ec', '#3b6e8f', '#f2c230', '#c8352e'][Math.floor(r() * 4)]);
    // portales con arcos al oriente y al sur, y casas alineadas al poniente
    portales(b, r, busy, 1.45, -.45, 1.45, 1.3, -1, 0);
    portales(b, r, busy, -1.3, 1.6, 1.3, 1.6, 0, -1);
    rowHouses(b, r, busy, -1.45, -.45, -1.45, .5, 1, 0, { two: true, h: [.2, .28] });
    // el jardín de pradera al suroeste: bugambilias y jacarandas
    grove(b, r, busy, { step: .24, keep: .85, test: (x, z) => x < -1.2 && z > .6, plant: (x, z) => { (r() < .5 ? (bb, xx, zz, s2, rr) => bugambilia(bb, xx, zz, s2, rr) : jacaranda)(b, x, z, 1.2, r); busy.push({ x, z, r: .1 }); } });
    barrio(b, FLOWER7, busy, r, outer, { n: 3, inset: .64, h: [.16, .26] });
    g.add(mesh(b));
    return g;
  }

  // ===================== Catedral de Cuernavaca =====================
  // El conjunto catedralicio: la nave-fortaleza con almenas, la torre de cúpula amarilla y la capilla de la Tercera
  // Orden (la de siempre, más grande); el atrio enorme y arbolado con su barda almenada, la capilla abierta,
  // la cruz atrial y los caminitos; afuera, la calle con comercios alineados y un jardín en la orilla de pradera.
  function cateCore(b) {
    const W = '#e8dcc0', W2 = '#d8c8a6';
    // nave larga con almenas y contrafuertes
    b.shape('box', V(-.1, T, -.32), V(.6, .28, .2), C(W));
    for (let x = -.38; x < .2; x += .05) b.shape('box', V(x, T + .28, -.22), V(.022, .03, .02), C(W2));
    for (let x = -.35; x < .2; x += .14) b.shape('box', V(x, T, -.21), V(.035, .24, .03), C(W2));
    // torre con su cúpula amarilla
    const tx = .3, tz = -.3;
    b.shape('box', V(tx, T, tz), V(.12, .38, .12), C(W));
    b.shape('box', V(tx, T + .38, tz), V(.1, .08, .1), C(W2));
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) b.shape('box', V(tx + dx * .05, T + .39, tz + dz * .05), V(dz ? .04 : .005, .05, dx ? .04 : .005), C('#3a2a1e'));
    b.shape('ico2', V(tx, T + .46, tz), V(.05, .06, .05), C('#f2c230'));
    // capilla de la Tercera Orden con fachada colorida
    b.shape('box', V(-.5, T, .0), V(.16, .16, .24), C(W));
    b.shape('box', V(-.5, T, .121), V(.14, .14, .006), C('#e0b878'));
    b.shape('box', V(-.5, T, .125), V(.04, .06, .004), C('#4a3a2e'));
    b.shape('ico1', V(-.5, T + .17, -.04), V(.05, .05, .05), C('#e8b860'));
  }
  function catedral7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9040);
    const outer = outerOf(nb, (q, rr, k) => k === 2 ? 'grass' : 'town');
    floorBlend(g, FLOWER7, outer, 9040, byMid((x, z) => x < -1.2 && z > .6 ? 'grass' : 'town'));
    const KC = 2.2, CZ = -.75, busy = [{ x: .1, z: CZ - .55, r: .7 }, { x: -.85, z: CZ - .1, r: .35 }, { x: .75, z: CZ - .55, r: .3 }];
    const W = '#e8dcc0', W2 = '#d8c8a6', AW = 3.0, AD = 2.2, az = -.15;
    // el atrio: piso de laja, barda almenada con su portada, y adentro jardineras con laureles grandes
    b.shape('box', V(0, T - .002, az), V(AW, .012, AD), C('#d6cbb4'));
    for (const [x0, z0, x1, z1] of [[-AW / 2, az - AD / 2, -AW / 2, az + AD / 2], [AW / 2, az - AD / 2, AW / 2, az + AD / 2], [-AW / 2, az + AD / 2, -.22, az + AD / 2], [.22, az + AD / 2, AW / 2, az + AD / 2]]) {
      const L = Math.hypot(x1 - x0, z1 - z0); seg(b, x0, z0, x1, z1, .06, .12, W);
      for (let t = .03; t < L; t += .09) b.shape('box', V(x0 + (x1 - x0) * t / L, T + .12, z0 + (z1 - z0) * t / L), V(.04, .05, .04), C(W2));
      busyLine(busy, x0, z0, x1, z1, .09);
    }
    for (const s2 of [-1, 1]) { b.shape('box', V(s2 * .22, T, az + AD / 2), V(.12, .32, .12), C(W2)); b.shape('ico1', V(s2 * .22, T + .34, az + AD / 2), V(.05, .05, .05), C(W2)); }
    b.shape('box', V(0, T + .28, az + AD / 2), V(.56, .06, .08), C(W2));
    // jardineras en cuadrícula con laureles y jacarandas, andadores entre ellas
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
      const x = -1.05 + i * .7, z = .15 + j * .55; if (Math.abs(x) < .3 && j === 0) continue;
      bed(b, x, z, .5, .34); (i + j) % 3 ? laurel(b, x, z, 1.7, r) : jacaranda(b, x, z, 1.6, r); busy.push({ x, z, r: .3 });
    }
    for (const [x, z] of [[-1.15, -.75], [-1.2, -.25], [.45, -.3], [.75, .05], [-.45, -.3]]) { bed(b, x, z, .34, .3); (x > 0 ? jacaranda : laurel)(b, x, z, 1.5, r); busy.push({ x, z, r: .22 }); }
    // la cruz atrial y la capilla abierta (arcos con su techo)
    b.shape('box', V(0, T, .3), V(.12, .06, .12), C(W2)); b.shape('box', V(0, T + .06, .3), V(.03, .3, .03), C(W2)); b.shape('box', V(0, T + .3, .3), V(.14, .03, .03), C(W2)); busy.push({ x: 0, z: .3, r: .12 });
    const ox = 1.15, oz = -.35; b.shape('box', V(ox, T, oz - .14), V(.5, .34, .1), C(W)); for (let i = 0; i < 4; i++) b.shape('box', V(ox - .21 + i * .14, T, oz + .12), V(.04, .22, .04), C(W)); b.shape('box', V(ox, T + .22, oz), V(.54, .04, .32), C(W2)); for (let i = 0; i < 3; i++) person(b, ox - .12 + i * .12, oz + .02, i); busy.push({ x: ox, z: oz, r: .3 });
    // la gente por los andadores
    for (let i = 0; i < 22; i++) { const x = (r() - .5) * 2.7, z = az + (r() - .5) * 2.0; if (!hits(busy, x, z, -.04)) person(b, x, z, i); }
    // afuera: calles con casas alineadas y el jardín de pradera
    street(b, -1.4, 1.2, 1.4, 1.2, .2); busyLine(busy, -1.4, 1.2, 1.4, 1.2, .16);
    for (const x of [-.9, .5]) carA(b, x, 1.2, 0, ['#fbf6ec', '#c8352e'][x > 0 ? 1 : 0]);
    portales(b, r, busy, -1.2, 1.4, 1.2, 1.4, 0, -1);
    rowHouses(b, r, busy, 1.75, -1.4, 1.75, .9, -1, 0, { two: true, h: [.2, .28] });
    rowHouses(b, r, busy, -1.75, -1.3, -1.75, -.1, 1, 0, { two: true, h: [.2, .28] });
    grove(b, r, busy, { step: .24, keep: .85, test: (x, z) => x < -1.2 && z > .6, plant: (x, z) => { (r() < .5 ? (bb, xx, zz, s2, rr) => bugambilia(bb, xx, zz, s2, rr) : jacaranda)(b, x, z, 1.2, r); busy.push({ x, z, r: .1 }); } });
    barrio(b, FLOWER7, busy, r, outer, { n: 3, inset: .64, h: [.16, .26] });
    // la catedral: contrafuertes y ventanas altas en la nave, ventanas en la torre (encima del modelo agrandado)
    const nx = .1 - .1 * KC, nz = CZ - .32 * KC;
    for (let i = 0; i < 6; i++) for (const sz of [-1, 1]) { const x = nx - .6 + i * .24; b.shape('box', V(x, T, nz + sz * .24), V(.07, .5, .06), C('#d8c8a6')); b.shape('box', V(x + .12, T + .28, nz + sz * .222), V(.05, .14, .006), C('#3a2a1e')); }
    const tx = .1 + .3 * KC, tz = CZ - .3 * KC; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const y of [.35, .55]) b.shape('box', V(tx + dx * .133, T + y, tz + dz * .133), V(dz ? .05 : .004, .1, dx ? .05 : .004), C('#3a2a1e'));
    g.add(mesh(b));
    g.add(scaled(cateCore, KC, .1, CZ));
    return g;
  }

  // ===================== Jardín Borda =====================
  // El jardín en terrazas que bajan del norte al sur: la casa-museo con su portal arriba, cinco terrazas con
  // balaustradas, fuentes y escalinatas, la pérgola de arcos con bugambilias, el estanque grande con lanchitas y su
  // fuente; mangos y laureles por todos lados; la calle con casas al sur y el bosque al norte.
  function borda7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9050);
    const outer = outerOf(nb, (q, rr, k) => SIDE('town', 'town', 'grass', 'town', 'forest', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9050, byMid((x, z) => z > 1.2 ? 'town' : 'grass'));
    const busy = [], CA = '#e8dcc4', CA2 = '#d8c8a8';
    // la casa-museo arriba, con su portal de arcos
    const hz = -1.55;
    b.shape('box', V(0, T, hz), V(1.4, .26, .3), C('#f2e6cc')); b.shape('box', V(0, T + .26, hz), V(1.44, .025, .34), C('#c8553d'));
    for (let k = 0; k <= 10; k++) b.shape('box', V(-.65 + k * .13, T, hz + .17), V(.03, .16, .03), C(CA));
    busy.push({ x: -.4, z: hz, r: .35 }, { x: .4, z: hz, r: .35 });
    // cinco terrazas con balaustrada, fuente al centro y escalinatas
    for (let t = 0; t < 5; t++) {
      const z = -1.15 + t * .36, y = .1 - t * .02, w = 2.3 - Math.abs(t - 2) * .15;
      b.shape('box', V(0, T, z), V(w, y + .01, .34), C(t % 2 ? '#7fae5a' : '#8fbf62'));
      for (let k = 0; k < 26; k++) b.shape('box', V(-w / 2 + .05 + k * (w - .1) / 25, T + y, z + .16), V(.018, .045, .018), C(CA));
      b.shape('box', V(0, T + y + .045, z + .16), V(w - .05, .012, .022), C(CA));
      b.shape('cyl12', V(0, T + y, z), V(.09, .035, .09), C(CA2)); b.shape('cyl12', V(0, T + y + .006, z), V(.075, .035, .075), C('#7fc8d8')); b.shape('oct1', V(0, T + y + .07, z), V(.02, .045, .02), C('#e8f6fa'), { sway: .5 });
      for (let i = 0; i < 4; i++) b.shape('box', V(.35, T + y - i * .006, z + .1 + i * .03), V(.18, .02, .03), C(CA2));
      busy.push({ x: 0, z, r: .14 });
    }
    // la pérgola de arcos con bugambilias, al poniente
    for (let k = 0; k < 8; k++) { const z = -1.0 + k * .2; for (const s of [-1, 1]) b.shape('box', V(-1.4 + s * .08, T, z), V(.02, .2, .02), C(CA)); b.shape('box', V(-1.4, T + .2, z), V(.2, .02, .02), C(CA)); if (k % 2) bugambilia(b, -1.4, z, 1.1, r); busy.push({ x: -1.4, z, r: .12 }); }
    // el estanque grande con su fuente y lanchitas
    const ez = .95;
    b.shape('box', V(0, T - .004, ez), V(1.9, .03, .55), C(CA2)); b.shape('box', V(0, T - .002, ez), V(1.82, .03, .47), C('#5fb3c8'));
    b.shape('cyl6', V(.6, T, ez), V(.02, .14, .02), C(CA)); b.shape('oct1', V(.6, T + .15, ez), V(.04, .05, .04), C('#e8f6fa'));
    for (const [x, c] of [[-.6, '#e8433a'], [-.2, '#f2c230'], [.2, '#2f6fb5']]) { b.shape('box', V(x, T + .02, ez + (r() - .5) * .2), V(.06, .025, .12), C(c), { rot: E(0, r() * 3, 0) }); person(b, x, ez, 3, .025); }
    busy.push({ x: -.6, z: ez, r: .4 }, { x: 0, z: ez, r: .4 }, { x: .6, z: ez, r: .4 });
    for (let i = 0; i < 12; i++) person(b, (r() - .5) * 1.6, -1.1 + r() * 1.6, i, .05);
    // la calle del sur con casas
    street(b, -1.0, 1.45, 1.0, 1.45, .18); busyLine(busy, -1.0, 1.45, 1.0, 1.45, .15);
    rowHouses(b, r, busy, -.95, 1.65, .95, 1.65, 0, -1, { two: true, h: [.18, .26] });
    // mangos, laureles y el bosque del norte
    grove(b, r, busy, { step: .25, keep: .85, plant: (x, z) => { if (z < -1.7) fir(b, x, T, z, 1.2 + r() * .3, r); else calor(b, r, x, z, 1.1 + r() * .3); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Teopanzolco =====================
  // La pirámide de los templos gemelos (dos escalinatas y dos templos arriba) en su parque, más grande; delante
  // las plataformas y el templo redondo de Ehécatl; el pasto con caminitos, laureles y jacarandas, familias y
  // visitantes; alrededor, Cuernavaca: calles con casas y edificios alineados.
  function teoCore(b) {
    const W = .56, cz = -.12;
    let w = W, y = T;
    for (let i = 0; i < 4; i++) { b.shape('frustum4', V(0, y, cz), V(w, .06, w * .85), C(i % 2 ? '#a89070' : '#b49a7a')); y += .06; w *= .82; }
    // dos escalinatas y dos templos
    for (const s of [-1, 1]) {
      bar(b, V(s * .09, T, cz + W * .425 + .03), V(s * .07, y, cz + w * .4), .1, '#d8c8a6', .02);
      b.shape('box', V(s * .08, y, cz - .02), V(.12, .07, .12), C('#c4ae94'));
      b.shape('box', V(s * .08, y, cz + .04), V(.04, .05, .006), C('#3a2a1e'));
    }
  }
  function teopanzolco7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9060);
    const own = SIDE('town', 'grass', 'town', 'town', 'grass', 'town');
    const outer = outerOf(nb, (q, rr, k) => own(k));
    floorBlend(g, FLOWER7, outer, 9060, 'grass');
    const busy = [{ x: 0, z: -.5, r: .85 }, { x: -.5, z: -.45, r: .5 }, { x: .5, z: -.45, r: .5 }];
    b.shape('box', V(0, T - .001, -.2), V(2.2, .012, 2.0), C('#d8c8a6'));
    // plataformas y el templo redondo de Ehécatl
    for (const [x, z, w] of [[-.75, .55, .35], [.75, .55, .35], [-.95, -.1, .3]]) { b.shape('frustum4', V(x, T, z), V(w, .08, w), C('#a89070')); b.shape('box', V(x, T + .08, z), V(w * .8, .04, w * .8), C('#b49a7a')); busy.push({ x, z, r: w * .7 }); }
    b.shape('cyl12', V(.95, T, -.15), V(.22, .08, .22), C('#a89070')); b.shape('cyl12', V(.95, T + .08, -.15), V(.16, .06, .16), C('#b49a7a')); busy.push({ x: .95, z: -.15, r: .26 });
    for (let i = 0; i < 16; i++) { const x = (r() - .5) * 1.8, z = .2 + r() * .7; if (!hits(busy, x, z, -.05)) person(b, x, z, i); }
    // el parque: caminitos, árboles y familias
    for (const [x0, z0, x1, z1] of [[0, .3, 0, 2.2], [-1.0, .7, -2.1, 1.2], [1.0, .7, 2.1, 1.2]]) { strip(b, x0, z0, x1, z1, .1, '#e6dcc6', T + .003); busyLine(busy, x0, z0, x1, z1, .08); }
    // Cuernavaca alrededor: calles y casas alineadas en las orillas de pueblo
    street(b, -2.3, -1.4, -.95, -1.4); busyLine(busy, -2.3, -1.4, -.95, -1.4, .16);
    rowHouses(b, r, busy, -2.3, -1.57, -1.0, -1.57, 0, 1, { two: true, h: [.2, .3] });
    street(b, 1.1, -2.2, 1.1, -.95); busyLine(busy, 1.1, -2.2, 1.1, -.95, .16);
    rowHouses(b, r, busy, 1.27, -2.2, 1.27, -.9, 1, 0, { two: true, h: [.2, .3] });
    barrio(b, FLOWER7, busy, r, outer, { n: 3, inset: .7, fade: true, h: [.16, .28] });
    // los cimientos de los otros templos (muros bajos de piedra en cuadro) y la reja del sitio
    for (const [x, z, w] of [[-1.35, .45, .4], [1.35, .5, .35], [-.4, 1.05, .3], [.5, 1.1, .32], [-1.3, -.75, .3]]) { if (!inF(x, z, .2) || hits(busy, x, z)) continue; for (const [dx, dz, ww, dd] of [[0, -w / 2, w, .04], [0, w / 2, w, .04], [-w / 2, 0, .04, w], [w / 2, 0, .04, w]]) b.shape('box', V(x + dx, T, z + dz), V(ww, .06, dd), C('#a89070')); b.shape('box', V(x, T - .001, z), V(w, .012, w), C('#c8b898')); busy.push({ x, z, r: w * .7 }); }
    for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28, x = Math.cos(a) * 1.55, z = -.2 + Math.sin(a) * 1.45; if (inF(x, z, .05) && !hits(busy, x, z, -.05)) b.shape('box', V(x, T, z), V(.008, .1, .008), C('#3a3a3a')); }
    // el pasto del parque con pocos árboles grandes (para que se vea el sitio)
    grove(b, r, busy, { step: .32, keep: .45, plant: (x, z) => { (r() < .55 ? (bb, xx, zz, s2, rr) => laurel(bb, xx, zz, s2 * 1.2, rr) : jacaranda)(b, x, z, 1.25 + r() * .3, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    g.add(scaled(teoCore, 2.6, 0, -.25));
    return g;
  }

  // ===================== Las Estacas =====================
  // El río de agua cristalina cruza la joya de norte a sur (sus tramos de agua) con el fondo verde de plantas, los
  // nadadores flotando con su chaleco naranja, los muelles con escalerita, una tirolesa que cruza; en las orillas
  // las palapas con hamacas, camastros, el pasto con familias, palmas y amates gigantes (sus tramos de selva).
  function estacas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9070);
    const outer = outerOf(nb, (q, rr, k) => SIDE('jungle', 'water', 'jungle', 'grass', 'water', 'jungle')(k));
    const RIO = []; for (let k = 0; k <= 16; k++) { const z = -2.6 + k * .325; RIO.push([Math.sin(k * .5) * .35, z]); }
    const rd = (x, z) => Math.min(...RIO.map(([rx, rz]) => Math.hypot(x - rx, z - rz)));
    floorBlend(g, FLOWER7, outer, 9070, byMid((x, z) => rd(x, z) < .5 ? 'water' : 'grass'));
    const busy = [];
    for (let k = 0; k < RIO.length - 1; k++) { const [x0, z0] = RIO[k], [x1, z1] = RIO[k + 1]; strip(b, x0, z0, x1, z1, .7, '#c8bca0', T - .006, .012); strip(b, x0, z0, x1, z1, .6, '#4fc8c8', T - .002, .012); for (let j = 0; j < 4; j++) b.shape('oct1', V(x0 + (r() - .5) * .45, T + .008, z0 + (r() - .5) * .25), V(.05, .006, .025), C(['#4f9a6a', '#5faa7a'][j % 2])); busyLine(busy, x0, z0, x1, z1, .4); }
    // nadadores flotando
    for (let i = 0; i < 22; i++) { const [x, z] = RIO[1 + Math.floor(r() * 15)]; const px = x + (r() - .5) * .4, pz = z + (r() - .5) * .25; b.shape('box', V(px, T + .014, pz), V(.035, .016, .045), C('#f07a1a')); b.shape('oct1', V(px, T + .03, pz - .02), V(.012, .012, .012), C('#c68a5a')); }
    // muelles con escalerita, la tirolesa que cruza
    for (const k of [3, 7, 11, 14]) { const [x, z] = RIO[k], s = k % 2 ? 1 : -1; b.shape('box', V(x + s * .4, T + .008, z), V(.22, .016, .12), C('#a0703f')); for (let j = 0; j < 3; j++) b.shape('box', V(x + s * (.29 - j * .03), T - .01 + j * .006, z), V(.02, .008, .08), C('#c9a27a')); }
    for (const s of [-1, 1]) b.shape('box', V(s * 1.0, T, -.6), V(.04, .5, .04), C('#8a6a4a'));
    bar(b, V(-1.0, T + .5, -.6), V(1.0, T + .38, -.6), .004, '#3a3a3a'); person(b, .2, -.6, 1, .3);
    // palapas con hamacas, camastros y familias en el pasto
    for (const [x, z] of [[-1.3, -1.0], [1.3, .1], [-1.35, .8], [1.1, -1.4], [1.2, 1.2]]) { if (!inF(x, z, .2)) continue; for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(x + dx * .09, T, z + dz * .09), V(.01, .14, .01), C('#8a6c4a')); b.shape('cone8', V(x, T + .13, z), V(.22, .1, .22), C('#d8b86a')); b.shape('box', V(x, T + .07, z), V(.16, .01, .03), C(LONAS[Math.floor(r() * 6)])); person(b, x + .05, z + .05, 2); busy.push({ x, z, r: .2 }); }
    for (let i = 0; i < 18; i++) { const x = (r() - .5) * 4.2, z = (r() - .5) * 4.4; if (!inF(x, z, .15) || hits(busy, x, z)) continue; b.shape('box', V(x, T + .003, z), V(.07, .014, .14), C('#fbf6ec')); if (i % 2) person(b, x + .08, z, i); busy.push({ x, z, r: .09 }); }
    grove(b, r, busy, { step: .27, keep: .7, plant: (x, z) => { if (r() < .45) palm(b, x, T, z, 1.3 + r() * .3, r, false); else calor(b, r, x, z, 1.3 + r() * .4); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Lago de Tequesquitengo =====================
  // El lago llena la joya (sus tramos de agua) con la torre de la iglesia sumergida asomando, la lancha que jala al
  // esquiador dando vueltas con su estela, veleritos y una moto acuática; en la orilla del norte, las casas de fin
  // de semana con alberca, palmas y su muelle, y al noreste el cerro con su vegetación.
  function teques7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9080);
    const outer = outerOf(nb, (q, rr, k) => SIDE('water', 'water', 'water', 'water', 'town', 'grass')(k));
    const dry = (x, z) => z < -1.05 + Math.max(0, x) * .35;
    floorBlend(g, FLOWER7, outer, 9080, byMid((x, z) => dry(x, z) ? (x > .8 ? 'grass' : 'town') : 'water'));
    const busy = [];
    for (let x = -2.5; x <= 2.5; x += .2) for (let z = -2.6; z <= 2.6; z += .2) if (!dry(x, z - .1)) busy.push({ x, z, r: .1 });
    // la torre sumergida
    const tx = -.6, tz = .6;
    b.shape('box', V(tx, YW - .02, tz), V(.16, .26, .16), C('#d8ccb2')); b.shape('box', V(tx, YW + .22, tz), V(.17, .02, .17), C('#c8bca6'));
    for (const [dx, dz] of [[1, 0], [0, 1]]) b.shape('box', V(tx + dx * .081, YW + .1, tz + dz * .081), V(dx ? .004 : .06, .08, dz ? .004 : .06), C('#3a3028'));
    b.shape('ico1', V(tx, YW + .27, tz), V(.07, .06, .07), C('#c8bca6')); b.shape('box', V(tx, YW + .32, tz), V(.006, .08, .006), C('#5a4632')); b.shape('box', V(tx, YW + .37, tz), V(.04, .006, .006), C('#5a4632'));
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; foam(b, tx + Math.cos(a) * .12, YW + .004, tz + Math.sin(a) * .12, .05, a); }
    // las casas de la orilla con alberca, muelle y palmas
    for (let i = 0; i < 9; i++) {
      const x = -2.0 + i * .42, zs = -1.05 + Math.max(0, x) * .35, z = zs - .32; if (!inF(x, z, .1) || x > 1.0) continue;
      house(b, x, T, z, .22, .18, .14, ['#fbf6ec', '#f6d36b', '#e8b4a0', '#e8dcc4'][i % 4], 0, r, 'gable');
      b.shape('box', V(x + .05, T + .002, z + .2), V(.14, .012, .08), C('#4fc3d0'));
      seg(b, x - .06, zs - .05, x - .06, zs + .3, .05, .012, '#a0703f', T - .01);
      palm(b, x + .16, T, z + .1, 1.1, r, false);
      busy.push({ x, z, r: .2 });
    }
    // el cerro del noreste
    b.shape('ico2', V(1.7, T - .08, -1.3), V(.8, .55, .55), C('#6f9a4a'), { jitter: .08, rand: r }); busy.push({ x: 1.7, z: -1.3, r: .6 });
    grove(b, r, busy, { step: .26, keep: .75, plant: (x, z) => { calor(b, r, x, z, 1.1 + r() * .3); busy.push({ x, z, r: .08 }); } });
    // en el lago: el muelle grande con lanchas y motos acuáticas amarradas, boyas, kayaks y el restaurante flotante
    seg(b, -1.2, -1.0, -.9, -.2, .12, .02, '#a0703f', T - .005);
    for (let i = 0; i < 4; i++) { const x = -1.12 + i * .08 + (i % 2 ? .1 : -.1), z = -.85 + i * .18; b.shape('box', V(x, YW, z), V(.06, .03, .16), C(['#fbf6ec', '#e8433a', '#2f6fb5', '#f2c230'][i]), { rot: E(0, .4, 0) }); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, x = .2 + Math.cos(a) * 1.5, z = .9 + Math.sin(a) * .9; if (inF(x, z, .15) && !dry(x, z)) { b.shape('oct1', V(x, YW + .01, z), V(.018, .02, .018), C(i % 2 ? '#e8433a' : '#fbf6ec')); } }
    for (const [x, z, a, c] of [[1.3, .4, .3, '#f2c230'], [1.5, .2, .8, '#e84a8a'], [-.2, 1.9, 1.4, '#2fa3d9']]) { if (!inF(x, z, .1)) continue; b.shape('box', V(x, YW, z), V(.04, .02, .16), C(c), { rot: E(0, a, 0) }); person(b, x, z, 2, YW - T + .01); }
    { const x = .9, z = -.25; b.shape('box', V(x, YW, z), V(.5, .04, .32), C('#a0703f')); b.shape('box', V(x, YW + .04, z), V(.46, .12, .28), C('#f2e6cc')); b.shape('cone4', V(x, YW + .16, z), V(.34, .1, .24), C('#d8b86a'), { rot: E(0, Math.PI / 4, 0) }); for (let k = 0; k < 4; k++) person(b, x - .18 + k * .12, z + .17, k, YW - T + .04); }
    g.add(mesh(b));
    // la lancha con el esquiador, un velerito y la moto acuática, en movimiento
    const lb = new Builder(); lb.shape('box', V(0, 0, 0), V(.08, .04, .2), C('#fbf6ec')); lb.shape('box', V(0, .04, -.03), V(.07, .025, .06), C('#c8352e'));
    for (let k = 0; k < 5; k++) lb.shape('box', V(0, -.008, -.13 - k * .08), V(.05 + k * .03, .004, .08), C('#e8f6fa'));
    bar(lb, V(0, .03, -.1), V(0, .04, -.5), .003, '#3a3a3a'); lb.shape('cyl6', V(0, 0, -.52), V(.016, .05, .016), C('#f2c230')); lb.shape('oct1', V(0, .065, -.52), V(.014, .014, .014), C('#c68a5a')); lb.shape('box', V(0, -.006, -.52), V(.02, .006, .1), C('#e8433a'));
    const boat = mesh(lb); g.add(boat);
    const vb = new Builder(); vb.shape('box', V(0, 0, 0), V(.06, .03, .16), C('#2f6fb5')); vb.shape('box', V(0, .02, .01), V(.006, .24, .006), C('#5a4632')); vb.shape('cone4', V(0, .04, .03), V(.008, .2, .09), C('#fbf6ec'));
    const sail = mesh(vb); g.add(sail);
    g.userData.update = t => { const a = t * .2; boat.position.set(.2 + Math.cos(a) * 1.2, YW + .008, .9 + Math.sin(a) * .7); boat.rotation.y = -a; const c = t * .06; sail.position.set(-.3 + Math.cos(c) * .8, YW + .01, 1.2 + Math.sin(c) * .5); sail.rotation.y = -c; };
    return g;
  }

  // ===================== Lagunas de Zempoala =====================
  // Siete lagunas entre el bosque de oyamel (las más grandes al centro), con su orilla de pasto, la neblina baja que
  // se queda entre los árboles, caballos para pasear, excursionistas, lanchitas, los puestos de quesadillas con
  // humo junto al estacionamiento y una cabaña.
  function zempoala7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9090);
    const outer = outerOf(nb, () => 'forest');
    floorBlend(g, FLOWER7, outer, 9090, 'forest');
    const LAKES = [[-.4, .1, .75, .5], [.85, -.55, .5, .35], [.7, .75, .38, .28], [-1.4, -.85, .35, .25], [-.2, -1.5, .4, .28], [1.7, .2, .25, .2], [-1.5, .95, .3, .22]];
    const inLake = (x, z, m = 0) => LAKES.some(([lx, lz, rx, rz]) => ((x - lx) / (rx + m)) ** 2 + ((z - lz) / (rz + m)) ** 2 < 1);
    const busy = [];
    for (const [x, z, rx, rz] of LAKES) { if (!inF(x, z, .1)) continue; b.shape('cyl12', V(x, T - .004, z), V(rx + .1, .02, rz + .1), C('#a8c47a')); b.shape('cyl12', V(x, T - .002, z), V(rx, .02, rz), C('#4f8fa8')); }
    for (let x = -2.5; x <= 2.5; x += .2) for (let z = -2.6; z <= 2.6; z += .2) if (inLake(x, z, .12)) busy.push({ x, z, r: .1 });
    for (const [x, z, c] of [[-.55, .15, '#e8433a'], [-.2, 0, '#f2c230']]) { b.shape('box', V(x, T + .014, z), V(.07, .025, .14), C(c)); person(b, x, z, 2, .02); }
    // caballos, excursionistas, la cabaña y los puestos junto al estacionamiento
    for (let i = 0; i < 5; i++) { const x = .1 + i * .13, z = 1.35; cow(b, x, T, z, Math.PI / 2 + (r() - .5) * .3, r, true); busy.push({ x, z, r: .07 }); }
    person(b, -.05, 1.35, 1);
    for (let i = 0; i < 3; i++) { const x = 1.2 + i * .28, z = 1.55; stall(b, x, z, 0, LONAS[i]); humo(b, r, x, T + .15, z, 2); busy.push({ x, z, r: .13 }); }
    b.shape('box', V(1.5, T + .002, 2.0), V(.6, .012, .3), C('#a8a090')); for (let i = 0; i < 4; i++) carA(b, 1.3 + i * .14, 2.0, Math.PI / 2, ['#fbf6ec', '#c8352e', '#3b6e8f', '#5a5a5a'][i]); busy.push({ x: 1.5, z: 2.0, r: .35 });
    casa(b, -1.0, T, 1.65, .32, .22, .14, '#8a6a4a', { rot: 0, wins: 2 }); busy.push({ x: -1.0, z: 1.65, r: .22 });
    for (let i = 0; i < 12; i++) { const a = r() * 6.28, [lx, lz, rx, rz] = LAKES[i % 3]; person(b, lx + Math.cos(a) * (rx + .08), lz + Math.sin(a) * (rz + .08), i); }
    // el bosque de oyamel, y la neblina entre los árboles
    grove(b, r, busy, { step: .2, keep: .85, plant: (x, z) => { fir(b, x, T, z, 1.3 + r() * .4, r); busy.push({ x, z, r: .06 }); } });
    for (const [x, y, z] of [[-1.2, .35, -.2], [.4, .4, -1.2], [1.4, .32, .6], [-.9, .38, -1.9], [.2, .3, 1.9]]) for (let k = 0; k < 4; k++) b.shape('oct1', V(x + (k - 1.5) * .16, T + y + (k % 2) * .03, z), V(.18, .05, .1), C('#f6f8f8'), { sway: .3 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Chalcatzingo =====================
  // Los dos cerros de roca al norte (el Cerro Chalcatzingo y el Delgado); en la peña, el relieve de «El Rey» sentado
  // en la boca de la cueva; las terrazas de la zona arqueológica con estelas y la plataforma; la vereda con
  // visitantes; abajo, los campos de sorgo y milpa en surcos, huizaches y el pueblito.
  function chalca7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9100);
    const outer = outerOf(nb, (q, rr, k) => k === 2 || k === 3 ? 'field' : 'grass');
    floorBlend(g, FLOWER7, outer, 9100, byMid((x, z) => x < -.5 && z > -.5 ? 'field' : 'grass'));
    const busy = [];
    sierra(b, r, busy, [[-1.5, -1.3, .7], [-.6, -1.9, 1.35], [.1, -1.6, 1.0]], CALIZA, .5); sierra(b, r, busy, [[.8, -1.55, .7], [1.3, -1.25, 1.15], [1.9, -.7, .65]], CALIZA, .4);
    // el relieve de «El Rey» en la peña
    const rx = -.25, rz = -.85, ry = T + .2;
    b.shape('box', V(rx, ry - .05, rz), V(.36, .32, .04), C('#c8b898'), { rot: E(-.2, .2, 0) });
    b.shape('cyl12', V(rx, ry + .1, rz + .03), V(.11, .01, .09), C('#5a4a3a'), { rot: E(Math.PI / 2 - .2, 0, -.2) });
    b.shape('box', V(rx, ry + .06, rz + .035), V(.04, .09, .01), C('#8a7a5e'), { rot: E(-.2, .2, 0) });
    for (let k = 0; k < 3; k++) b.shape('oct1', V(rx - .08 + k * .08, ry + .22, rz + .02), V(.024, .04, .01), C('#8a7a5e'));
    // terrazas, estelas y la plataforma
    for (let k = 0; k < 3; k++) b.shape('box', V(.4, T, -.3 + k * .25), V(1.4 - k * .25, .05 * (3 - k), .25), C(['#c8b898', '#bca888', '#d0c0a0'][k]));
    for (const [x, z] of [[.9, -.1], [.0, .05], [.6, .25]]) { b.shape('box', V(x, T + .05, z), V(.08, .26, .05), C('#b8a888')); b.shape('box', V(x, T + .14, z + .027), V(.05, .12, .006), C('#8a7a5e')); }
    b.shape('frustum4', V(-.95, T, .05), V(.45, .14, .35), C('#bca888'));
    busy.push({ x: .4, z: -.05, r: .7 }, { x: -.95, z: .05, r: .3 });
    for (let i = 0; i < 10; i++) person(b, -.3 + r() * 1.4, -.25 + r() * .5, i, .05);
    // la vereda que sube a la peña
    for (let k = 0; k < 10; k++) { const t = k / 9, x = .1 - t * .3, z = .5 - t * 1.2; b.shape('box', V(x, T + Math.max(0, -z) * .2, z), V(.07, .02, .06), C('#d8c8a6')); }
    // el pueblito al oriente
    rowHouses(b, r, busy, 1.25, .2, 2.2, .7, -.47, .88, { gable: .9, cols: ['#fbf6ec', '#e8b4a0', '#f6d36b'] });
    // las parcelas: tierra con surcos de milpa, sorgo dorado o alfalfa, con huizaches en los linderos
    const CROP = [['#7fa84a', '#6a9a3e'], ['#c8a050', '#b8903e'], ['#8fbf5a', '#7fae4a']], pa = .3, pc = Math.cos(pa), ps = Math.sin(pa);
    for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) {
      const u = i * .56, v = j * .46, x = u * pc - v * ps, z = u * ps + v * pc;
      if (!inF(x, z, .22) || hits(busy, x, z, .12) || !(z > .45 || x < -.95)) continue;
      const crop = CROP[Math.abs(i * 3 + j * 5) % 3];
      b.shape('box', V(x, T - .001, z), V(.5, .014, .4), C('#a8865a'), { rot: E(0, -pa, 0) });
      for (let k = -3; k <= 3; k++) b.shape('box', V(x - k * .055 * ps, T + .012, z + k * .055 * pc), V(.46, .03 + (crop === CROP[1] ? .02 : 0), .03), C(crop[k & 1]), { rot: E(0, -pa, 0) });
      busy.push({ x, z, r: .26 });
    }
    grove(b, r, busy, { step: .3, keep: .55, plant: (x, z) => { b.shape('trunk', V(x, T, z), V(.016, .09, .016), C('#5a4a36')); b.shape('oct1', V(x, T + .12, z), V(.14, .05, .14), C('#7a9a4a'), { sway: .4 }); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Ex convento de Tepoztlán =====================
  // El templo y el claustro de dos pisos (el de siempre, más grande) al norte; el atrio enorme con sus cuatro
  // capillas posas, la portada con el arco, la cruz atrial y árboles; enfrente el tianguis de colores con sus
  // lonas, comida, artesanías y mucha gente; el pueblo de teja en las calles de las orillas.
  function convCore(b) {
    const W = '#e6dcc4', W2 = '#cfc0a0';
    // templo con fachada y espadaña
    b.shape('box', V(-.1, T, -.4), V(.2, .26, .4), C(W));
    b.shape('box', V(-.1, T, -.195), V(.22, .3, .02), C(W2));
    b.shape('box', V(-.1, T, -.183), V(.06, .1, .006), C('#4a3a2e'));
    b.shape('box', V(-.1, T + .3, -.195), V(.1, .06, .02), C(W2));
    b.shape('box', V(-.1, T + .31, -.182), V(.025, .03, .004), C('#3a2a1e'));
    // claustro de dos pisos al lado
    b.shape('box', V(.2, T, -.4), V(.32, .18, .3), C(W));
    for (let i = 0; i < 5; i++) for (const y of [.02, .1]) b.shape('box', V(.08 + i * .06, T + y, -.248), V(.035, .055, .004), C('#5a4a3a'));
    b.shape('box', V(.2, T + .18, -.4), V(.33, .012, .31), C('#c8553d'));
  }
  function convento7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9110);
    const own = SIDE('town', 'grass', 'town', 'town', 'grass', 'town');
    const outer = outerOf(nb, (q, rr, k) => own(k));
    floorBlend(g, FLOWER7, outer, 9110, 'town');
    const busy = [{ x: -.15, z: -1.3, r: .6 }, { x: .5, z: -1.3, r: .55 }];
    // el atrio con las capillas posas en las esquinas, cruz y árboles
    const AW = 2.5, AD = 1.5, az = -.25, W = '#e6dcc4', W2 = '#cfc0a0';
    b.shape('box', V(0, T - .002, az), V(AW, .012, AD), C('#d6cbb4'));
    for (const [x0, z0, x1, z1] of [[-AW / 2, az - AD / 2, -AW / 2, az + AD / 2], [AW / 2, az - AD / 2, AW / 2, az + AD / 2], [-AW / 2, az + AD / 2, -.22, az + AD / 2], [.22, az + AD / 2, AW / 2, az + AD / 2]]) { seg(b, x0, z0, x1, z1, .05, .1, W); busyLine(busy, x0, z0, x1, z1, .08); }
    b.shape('box', V(0, T + .2, az + AD / 2), V(.5, .06, .06), C(W2)); for (const s of [-1, 1]) b.shape('box', V(s * .22, T, az + AD / 2), V(.08, .22, .08), C(W2));
    for (const [x, z] of [[-1.05, az - .55], [1.05, az - .55], [-1.05, az + .55], [1.05, az + .55]]) { b.shape('box', V(x, T, z), V(.22, .2, .22), C(W)); b.shape('cone4', V(x, T + .2, z), V(.17, .14, .17), C(W2), { rot: E(0, Math.PI / 4, 0) }); busy.push({ x, z, r: .18 }); }
    b.shape('box', V(0, T, az + .2), V(.08, .04, .08), C(W2)); b.shape('box', V(0, T + .04, az + .2), V(.02, .2, .02), C(W2)); b.shape('box', V(0, T + .18, az + .2), V(.1, .02, .02), C(W2));
    for (const [x, z] of [[-.55, az + .1], [.55, az + .1], [-.6, az + .5], [.6, az + .5]]) { calor(b, r, x, z, 1.3); busy.push({ x, z, r: .13 }); }
    for (let i = 0; i < 10; i++) person(b, (r() - .5) * 1.8, az + (r() - .5) * 1.0, i);
    busy.push({ x: 0, z: az + .2, r: .12 });
    // el tianguis enfrente: hileras de puestos con lonas y la gente entre ellas
    const tz = 1.15;
    for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) {
      const x = -1.4 + i * .35, z = tz + row * .3 - .15; if (!inF(x, z, .12)) continue;
      b.shape('box', V(x, T, z), V(.24, .05, .14), C('#a0703f'));
      for (let k = 0; k < 3; k++) b.shape('ico0', V(x - .07 + k * .07, T + .065, z), V(.025, .02, .025), C(LONAS[(i + k + row) % 6]));
      b.shape('box', V(x, T + .15, z), V(.3, .008, .2), C(LONAS[(i + row * 2) % 6]), { rot: E(.1, 0, 0) });
      for (const dx of [-.12, .12]) b.shape('box', V(x + dx, T, z - .08), V(.008, .15, .008), C('#8a7a6a'));
      busy.push({ x, z, r: .15 });
    }
    for (let i = 0; i < 26; i++) { const x = (r() - .5) * 3.0, z = tz - .3 + r() * .9; if (inF(x, z, .1) && !hits(busy, x, z, -.07)) person(b, x, z, i); }
    // el pueblo de teja en las orillas
    barrio(b, FLOWER7, busy, r, outer, { n: 3, inset: .72, fade: true });
    grove(b, r, busy, { step: .27, keep: .7, plant: (x, z) => { calor(b, r, x, z, 1.1 + r() * .3); busy.push({ x, z, r: .09 }); } });
    g.add(mesh(b));
    g.add(scaled(convCore, 2.4, .1, -.55));
    return g;
  }

  // ===================== Hacienda de Vista Hermosa =====================
  // El casco de cantera rojiza en cuadro, con portales de arcos alrededor del patio (fuente, naranjos y
  // bugambilias) y su capilla con espadaña; las ruinas del ingenio con la chimenea alta; el acueducto de arcos que
  // baja desde los cañaverales hasta la alberca enorme, con sus arcos en ruinas de pie dentro del agua; camastros,
  // sombrillas y bañistas; cañaverales en surcos al norte, oriente y sur, selva al noroeste y el jardín al suroeste.
  const CANTERA = ['#b86a4a', '#a85a3a', '#c27a56'];
  function hacienda7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9121);
    const outer = outerOf(nb, (q, rr, k) => SIDE('field', 'field', 'grass', 'jungle', 'field', 'grass')(k));
    const inPool = (x, z) => x > -.85 && x < 1.05 && z > .3 && z < 1.1;
    floorBlend(g, FLOWER7, outer, 9121, byMid((x, z) => x < -1 && z < -.4 ? 'jungle' : Math.hypot(x + .1, z) < 1.25 || (x < -.7 && z > .2) ? 'grass' : 'field'));
    const busy = [];
    // el casco: cuadro de muros de cantera con azotea y pretil, portales hacia el patio
    const qx = -.3, qz = -.55, W = 1.3, D = 1.0, h = .24, th = .2;
    for (const [x, z, w, d] of [[qx, qz - D / 2 + th / 2, W, th], [qx, qz + D / 2 - th / 2, W, th], [qx - W / 2 + th / 2, qz, th, D - th * 2], [qx + W / 2 - th / 2, qz, th, D - th * 2]]) {
      b.shape('box', V(x, T, z), V(w, h, d), C(CANTERA[0]));
      b.shape('box', V(x, T + h, z), V(w + .02, .025, d + .02), C(CANTERA[1]));
      b.shape('box', V(x, T + h + .02, z), V(w - .04, .012, d - .04), C('#d8c8a8'));
    }
    const ix0 = qx - W / 2 + th + .05, ix1 = qx + W / 2 - th - .05, iz0 = qz - D / 2 + th + .05, iz1 = qz + D / 2 - th - .05;
    arcos(b, ix0, iz0, ix1, iz0, 5, .19, CANTERA[2]); arcos(b, ix1, iz1, ix0, iz1, 5, .19, CANTERA[2]);
    arcos(b, ix0, iz1, ix0, iz0, 2, .19, CANTERA[2]); arcos(b, ix1, iz0, ix1, iz1, 2, .19, CANTERA[2]);
    // el patio: pasto, fuente, naranjos y bugambilias
    b.shape('box', V(qx, T, qz), V(ix1 - ix0 - .08, .014, iz1 - iz0 - .08), C('#8fbf62'));
    b.shape('cyl12', V(qx, T, qz), V(.1, .04, .1), C('#d8c8a8')); b.shape('cyl12', V(qx, T + .005, qz), V(.08, .04, .08), C('#4fc3d0')); b.shape('cyl12', V(qx, T, qz), V(.015, .09, .015), C('#d8c8a8')); b.shape('cyl12', V(qx, T + .09, qz), V(.035, .012, .035), C('#d8c8a8'));
    for (const [dx, dz] of [[-.28, -.1], [.28, -.1], [-.28, .1], [.28, .1]]) { b.shape('trunk', V(qx + dx, T, qz + dz), V(.012, .05, .012), C('#6e5640')); b.shape('oct1', V(qx + dx, T + .08, qz + dz), V(.05, .045, .05), C('#3f7a3a')); for (let k = 0; k < 3; k++) b.shape('oct1', V(qx + dx + (r() - .5) * .06, T + .08 + (r() - .5) * .04, qz + dz + .04), V(.01, .01, .01), C('#f08a2a')); }
    for (const [dx, dz] of [[-.4, -.2], [.4, .2]]) bugambilia(b, qx + dx, qz + dz, 1, r);
    // portón al sur con escalinata
    b.shape('box', V(qx, T, qz + D / 2 + .005), V(.16, .18, .02), C('#5a3a28'));
    b.shape('box', V(qx, T + h + .03, qz + D / 2 - .1), V(.24, .08, .02), C(CANTERA[2]));
    busy.push({ x: qx, z: qz, r: .8 });
    // la capilla con espadaña, al poniente del casco
    const kx = qx - W / 2 - .2, kz = qz - .1;
    b.shape('box', V(kx, T, kz), V(.24, .3, .55), C('#e8dcc4')); b.gable(kx, T + .3, kz, .58, .28, .08, C('#c8553d'), Math.PI / 2);
    b.shape('box', V(kx, T, kz + .28), V(.26, .44, .03), C('#e8dcc4'));
    for (const dx of [-.06, .06]) { b.shape('box', V(dx + kx, T + .35, kz + .296), V(.04, .06, .004), C('#4a3a2e')); b.shape('cyl12', V(kx + dx, T + .37, kz + .296), V(.012, .012, .012), C('#c9a227')); }
    b.shape('box', V(kx, T + .44, kz + .28), V(.06, .07, .03), C('#e8dcc4')); b.shape('box', V(kx, T + .53, kz + .28), V(.01, .06, .01), C('#3a3a3a')); b.shape('box', V(kx, T + .55, kz + .28), V(.035, .01, .01), C('#3a3a3a'));
    b.shape('box', V(kx, T, kz + .296), V(.07, .12, .004), C('#5a3a28'));
    busy.push({ x: kx, z: kz, r: .35 });
    // las ruinas del ingenio: muros sin techo, la chimenea alta y la rueda del trapiche
    const mx = .75, mz = -1.15;
    for (const [x, z, w, d, hh] of [[mx, mz - .25, .55, .05, .2], [mx - .27, mz, .05, .5, .16], [mx + .27, mz + .05, .05, .4, .24], [mx - .1, mz + .25, .3, .05, .1]]) b.shape('box', V(x, T, z), V(w, hh, d), C(CANTERA[Math.floor(r() * 3)]));
    for (let i = 0; i < 3; i++) b.shape('box', V(mx - .15 + i * .15, T + .14, mz - .25), V(.06, .06, .052), C('#4a3428'));
    b.shape('cyl12', V(mx + .1, T, mz - .05), V(.08, .1, .08), C(CANTERA[1])); b.shape('cyl12', V(mx + .1, T, mz - .05), V(.055, .78, .055), C(CANTERA[0])); b.shape('cyl12', V(mx + .1, T + .76, mz - .05), V(.068, .04, .068), C(CANTERA[1]));
    b.shape('cyl12', V(mx - .08, T + .1, mz + .02), V(.1, .025, .1), C('#5a4632'), { rot: E(Math.PI / 2, 0, 0) });
    busy.push({ x: mx, z: mz, r: .4 });
    // el acueducto: baja de los cañaverales al rincón de la alberca
    const A0 = [2.05, -1.0], A1 = [.95, .3];
    arcos(b, A0[0], A0[1], A1[0], A1[1], 6, .36, CANTERA[0], false);
    seg(b, A0[0], A0[1], A1[0], A1[1], .04, .012, '#4fc3d0', T + .365);
    busyLine(busy, A0[0], A0[1], A1[0], A1[1], .1);
    // la alberca enorme, con los arcos en ruinas dentro del agua
    b.shape('box', V(.1, T - .002, .7), V(1.98, .03, .88), C('#e6dcc6'));
    b.shape('box', V(.1, T, .7), V(1.88, .032, .78), C('#4fc3d0'));
    arcos(b, -.55, .45, -.55, .95, 2, .26, CANTERA[1], false, T + .02);
    arcos(b, .35, .55, .75, .55, 2, .2, CANTERA[0], false, T + .02);
    for (const [x, z, hh] of [[-.2, .45, .16], [.05, .95, .1], [.95, .9, .2]]) b.shape('box', V(x, T + .02, z), V(.08, hh, .08), C(CANTERA[2]));
    for (let i = 0; i < 6; i++) { const x = -.3 + r() * 1.2, z = .55 + r() * .4; b.shape('oct1', V(x, T + .035, z), V(.016, .012, .016), C('#c68a5a')); b.shape('cyl12', V(x, T + .033, z), V(.03, .004, .03), C(['#f2c230', '#e84a8a', '#fbf6ec'][i % 3])); }
    busy.push({ x: .1, z: .7, r: .55 }, { x: -.55, z: .7, r: .35 }, { x: .75, z: .7, r: .4 });
    // camastros y sombrillas al sur, con bañistas
    for (let i = 0; i < 8; i++) { const x = -.6 + i * .2, z = 1.24; b.shape('box', V(x, T + .006, z), V(.06, .014, .13), C('#fbf6ec'), { rot: E(.12, 0, 0) }); if (i % 2 === 0) { b.shape('cyl6', V(x + .1, T, z), V(.005, .16, .005), C('#8a7a6a')); b.shape('cone8', V(x + .1, T + .15, z), V(.11, .04, .11), C(i % 4 ? '#f6efe0' : '#e85a3a')); } else person(b, x, z + .12, i); }
    busyLine(busy, -.7, 1.24, .9, 1.24, .14);
    // el jardín del suroeste: pasto con palmas, bugambilias y caballos
    for (const [x, z] of [[-1.6, .5], [-1.85, .9]]) { cow(b, x, T, z, r() * 3, r); busy.push({ x, z, r: .12 }); }
    // cañaverales en surcos (caña de dos tallos con hojas), selva al noroeste, palmas y bugambilias junto al casco
    const CANA = ['#a6cc5c', '#94bf4e', '#b4d66a'];
    for (let z = -2.6; z < 2.6; z += .17) for (let x = -2.5; x < 2.6; x += .14) {
      const px = x + (r() - .5) * .03, pz = z + (r() - .5) * .03;
      if (!inF(px, pz, .06) || hits(busy, px, pz, .03)) continue;
      const near = Math.hypot(px + .1, pz) < 1.3 || (px < -.7 && pz > .2);
      if (near || (px < -1 && pz < -.4)) continue;
      for (let k = 0; k < 3; k++) b.shape('cone4', V(px + (k - 1) * .025, T, pz + (r() - .5) * .02), V(.022, .2 + r() * .07, .018), C(CANA[Math.floor(r() * 3)]), { rot: E((r() - .5) * .3, k, (k - 1) * .3), sway: .5 });
    }
    grove(b, r, busy, { step: .2, keep: .9, plant: (x, z) => {
      if (x < -1 && z < -.4) { if (r() < .35) palm(b, x, T, z, 1.3, r, false); else calor(b, r, x, z, 1.2 + r() * .3); }
      else if (Math.hypot(x + .1, z) < 1.3 || (x < -.7 && z > .2)) { const t = r(); if (t < .35) palm(b, x, T, z, 1.25, r, false); else if (t < .65) bugambilia(b, x, z, 1.3, r); else if (t < .8) laurel(b, x, z, 1.1, r); else return; }
      else return;
      busy.push({ x, z, r: .08 });
    } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Monumento a Emiliano Zapata =====================
  // Cuautla: Zapata a caballo sobre su pedestal en medio de la plaza (más grande), laureles, bancas, papel picado,
  // globero y gente; la vieja estación del tren con la locomotora de vapor; calles con comercios alineados alrededor.
  function zapaCore(b) {
    const BR = '#5a4a3a', BR2 = '#6e5a46';
    // pedestal escalonado de cantera
    b.shape('box', V(0, T, 0), V(.42, .03, .42), C('#d8ccb2'));
    b.shape('box', V(0, T + .03, 0), V(.3, .04, .3), C('#cfc0a0'));
    b.shape('box', V(0, T + .07, 0), V(.22, .16, .12), C('#e6dcc6'));
    b.shape('box', V(0, T + .12, .062), V(.12, .04, .004), C(BR));
    // el caballo (de bronce) con la pata levantada
    const y = T + .23;
    b.shape('box', V(0, y + .07, 0), V(.07, .07, .2), C(BR));
    b.shape('box', V(0, y + .13, .1), V(.04, .08, .05), C(BR), { rot: E(-.6, 0, 0) });
    b.shape('box', V(0, y + .16, .14), V(.035, .035, .07), C(BR2), { rot: E(.3, 0, 0) });
    for (const [x, z, rx] of [[-.025, -.07, 0], [.025, -.07, 0], [-.025, .07, 0], [.025, .07, -.9]]) b.shape('box', V(x, y + (rx ? .04 : 0), z), V(.016, .075, .016), C(BR), { rot: E(rx, 0, 0) });
    b.shape('box', V(0, y + .06, -.11), V(.014, .07, .014), C(BR), { rot: E(.5, 0, 0) });
    // Zapata: cuerpo, cananas, bigote y el sombrero ancho
    b.shape('box', V(0, y + .14, -.01), V(.045, .08, .035), C(BR2));
    for (const s of [-1, 1]) bar(b, V(s * .022, y + .21, -.01), V(-s * .022, y + .15, -.01), .008, '#8a7a5a');
    b.shape('oct1', V(0, y + .24, -.01), V(.02, .022, .02), C(BR2));
    b.shape('cyl12', V(0, y + .255, -.01), V(.065, .008, .065), C(BR));
    b.shape('cone8', V(0, y + .26, -.01), V(.025, .05, .025), C(BR));
  }
  function zapata7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9130);
    const outer = outerOf(nb, (q, rr, k) => k === 2 ? 'grass' : 'town');
    floorBlend(g, FLOWER7, outer, 9130, byMid((x, z) => x < -1.2 && z > .6 ? 'grass' : 'town'));
    const busy = [{ x: 0, z: 0, r: .55 }];
    // la plaza: piso, bancas, laureles, papel picado y gente
    b.shape('box', V(0, T - .001, 0), V(2.3, .012, 2.0), C('#e6e0d2'));
    for (const [x, z] of [[-.85, -.7], [.85, -.7], [-.85, .7], [.85, .7], [0, -.9], [0, .9], [-1.0, 0], [1.0, 0]]) { laurel(b, x, z, 1.5, r); busy.push({ x, z, r: .13 }); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; b.shape('box', V(Math.cos(a) * .65, T + .015, Math.sin(a) * .6), V(.1, .015, .03), C('#3a8f6a'), { rot: E(0, -a + Math.PI / 2, 0) }); }
    for (const z of [-.45, .45]) { lights(b, -1.1, z, 1.1, z, .34); }
    for (let i = 0; i < 22; i++) { const x = (r() - .5) * 2.1, z = (r() - .5) * 1.8; if (!hits(busy, x, z, -.05)) person(b, x, z, i); }
    globero(b, r, .45, .4);
    busy.push({ x: -.6, z: 0, r: .5 }, { x: .6, z: 0, r: .5 }, { x: 0, z: -.6, r: .4 }, { x: 0, z: .6, r: .4 });
    // la estación del tren al norte, con la locomotora de vapor y su vagón
    const sz = -1.6;
    b.shape('box', V(.1, T, sz - .2), V(1.1, .2, .28), C('#e8c9a0')); b.shape('box', V(.1, T + .2, sz - .2), V(1.14, .02, .32), C('#a8432e'));
    for (let i = 0; i < 6; i++) b.shape('box', V(-.35 + i * .18, T + .04, sz - .059), V(.06, .1, .004), C('#5f7385'));
    for (const o of [-.03, .03]) strip(b, -1.0, sz + .15 + o, 1.2, sz + .15 + o, .01, '#5a5650', T + .005, .008);
    const lx = -.2, lz = sz + .15;
    b.shape('cyl12', V(lx, T + .1, lz), V(.06, .3, .06), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); b.shape('box', V(lx - .2, T + .04, lz), V(.14, .18, .12), C('#2a2a2a')); b.shape('cyl6', V(lx + .1, T + .16, lz), V(.025, .08, .025), C('#2a2a2a'));
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) b.shape('cyl12', V(lx - .15 + i * .1, T + .04, lz + s * .065), V(.04, .008, .04), C('#c8352e'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(lx + .45, T + .03, lz), V(.4, .14, .12), C('#7a4a2a')); humo(b, r, lx + .1, T + .26, lz, 3);
    busy.push({ x: .1, z: sz - .2, r: .4 }, { x: -.4, z: sz - .2, r: .3 }, { x: .6, z: sz - .2, r: .3 }, { x: 0, z: lz, r: .35 });
    // comercios alineados en las calles de las orillas
    rowHouses(b, r, busy, -.95, 1.5, .95, 1.5, 0, -1, { two: true, h: [.2, .28] });
    rowHouses(b, r, busy, 1.45, -.5, 1.45, 1.0, -1, 0, { two: true, h: [.2, .28] });
    rowHouses(b, r, busy, -1.45, -1.1, -1.45, .2, 1, 0, { two: true, h: [.2, .28] });
    grove(b, r, busy, { step: .28, keep: .8, test: (x, z) => x < -1.2 && z > .6, plant: (x, z) => { bugambilia(b, x, z, 1.3, r); busy.push({ x, z, r: .1 }); } });
    barrio(b, FLOWER7, busy, r, outer, { n: 2, inset: .7, fade: true, h: [.16, .26] });
    g.add(mesh(b));
    g.add(scaled(zapaCore, 2.6, 0, 0));
    return g;
  }

  // ===================== Carnaval de chinelos =====================
  // La plaza de Tepoztlán llena: la parroquia con su torre al fondo, la banda de viento en su tarima, veinte
  // chinelos brincando en rueda con sus túnicas de terciopelo y sombreros con plumas, la gente alrededor, papel
  // picado cruzando, puestos de comida con toldos, juegos de feria (la rueda de la fortuna) y casas de teja.
  function chinelos7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9140);
    const outer = outerOf(nb, (q, rr, k) => k === 2 ? 'grass' : 'town');
    floorBlend(g, FLOWER7, outer, 9140, byMid((x, z) => x < -1.2 && z > .6 ? 'grass' : 'town'));
    const busy = [];
    b.shape('box', V(0, T - .001, .1), V(2.6, .012, 2.1), C('#e6dcc6'));
    // la parroquia al fondo
    const px = -.2, pz = -1.45;
    b.shape('box', V(px, T, pz), V(.5, .4, .7), C('#efe4cc')); b.gable(px, T + .4, pz, .74, .54, .14, C('#c8553d'), Math.PI / 2);
    b.shape('box', V(px + .28, T, pz + .3), V(.18, .7, .18), C('#efe4cc')); b.shape('box', V(px + .28, T + .7, pz + .3), V(.14, .12, .14), C('#d8c4a0')); b.shape('ico1', V(px + .28, T + .86, pz + .3), V(.08, .1, .08), C('#e8b860'));
    b.shape('box', V(px, T, pz + .36), V(.14, .22, .01), C('#5a4632'));
    busy.push({ x: px, z: pz, r: .45 }, { x: px + .28, z: pz + .3, r: .14 });
    // la banda de viento en su tarima
    const bx = 1.05, bz = -.65;
    b.shape('box', V(bx, T, bz), V(.6, .06, .34), C('#a0703f'));
    for (let i = 0; i < 8; i++) { const x = bx - .24 + (i % 4) * .16, z = bz - .07 + Math.floor(i / 4) * .14; person(b, x, z, 2, .06); b.shape('cyl12', V(x, T + .17, z), V(.03, .005, .03), C('#e8d39a')); if (i === 0) b.shape('cone6', V(x, T + .12, z + .02), V(.03, .04, .03), C('#e2ae3a')); }
    busy.push({ x: bx, z: bz, r: .35 });
    // papel picado y foquitos cruzando la plaza
    for (const z of [-.6, .1, .8]) lights(b, -1.3, z, 1.3, z, .4);
    for (let i = 0; i < 5; i++) { const x = -1.2 + i * .6; for (let k = 0; k < 8; k++) b.shape('box', V(x + (k - 4) * .07, T + .34, .45), V(.05, .05, .003), C(LONAS[(i + k) % 6])); }
    // la gente en rueda alrededor de los chinelos
    for (let i = 0; i < 40; i++) { const a = r() * 6.28, d = .8 + r() * .25; const x = Math.cos(a) * d, z = .15 + Math.sin(a) * d * .75; if (inF(x, z, .1) && !hits(busy, x, z)) person(b, x, z, i); }
    busy.push({ x: 0, z: .15, r: 1.1 });
    // puestos de comida con toldos y la rueda de la fortuna
    for (let i = 0; i < 6; i++) { const x = -1.3 + i * .5, z = 1.45; if (!inF(x, z, .1)) continue; stall(b, x, z, 0, LONAS[i]); humo(b, r, x, T + .16, z, 2); busy.push({ x, z, r: .13 }); }
    const fx = -1.6, fz = -.4;
    for (const s of [-1, 1]) bar(b, V(fx - .15, T, fz + s * .05), V(fx, T + .5, fz + s * .05), .02, '#c8c8c8'), bar(b, V(fx + .15, T, fz + s * .05), V(fx, T + .5, fz + s * .05), .02, '#c8c8c8');
    const wheel = new Builder(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; bar(wheel, V(0, 0, 0), V(Math.cos(a) * .32, Math.sin(a) * .32, 0), .01, '#e8e2d6'); wheel.shape('box', V(Math.cos(a) * .32, Math.sin(a) * .32 - .03, 0), V(.06, .05, .06), C(LONAS[i % 6])); }
    const wm = mesh(wheel); wm.position.set(fx, T + .5, fz); g.add(wm); busy.push({ x: fx, z: fz, r: .3 });
    barrio(b, FLOWER7, busy, r, outer, { n: 3, inset: .7, fade: true });
    grove(b, r, busy, { step: .3, keep: .6, test: (x, z) => x < -1.2 && z > .6, plant: (x, z) => { calor(b, r, x, z, 1.2); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    // los chinelos brincando en rueda
    const dancers = [];
    for (let i = 0; i < 20; i++) { const cb = new Builder(); chinelo(cb, i, 1.3); const m = mesh(cb); g.add(m); dancers.push(m); }
    g.userData.update = t => {
      wm.rotation.z = t * .3;
      dancers.forEach((m, i) => { const a = i / dancers.length * 6.28 + t * .25 * (i % 2 ? 1 : -1), d = .35 + (i % 2) * .25; m.position.set(Math.cos(a) * d, T + Math.abs(Math.sin(t * 5 + i * 1.3)) * .06, .15 + Math.sin(a) * d * .75); m.rotation.y = -a + Math.sin(t * 5 + i) * .5; });
    };
    return g;
  }

  // ===================== Cañón de Lobos =====================
  // El cañón cruza la joya: dos paredes altas de roca caliza en capas, el cauce de grava con el arroyo y sus pozas,
  // escaladores colgados de sus cuerdas, excursionistas por el fondo; arriba, en los bordes, el pastizal con
  // huizaches, cazahuates y el estacionamiento.
  function lobos7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9150);
    const outer = outerOf(nb, () => 'grass');
    floorBlend(g, FLOWER7, outer, 9150, 'grass');
    const busy = [], ax = .87, az = -.5; // el cañón corre de suroeste a noreste
    const along = (u, v) => [u * ax - v * az, u * az + v * ax];
    // el cauce
    { const [x0, z0] = along(-2.6, 0), [x1, z1] = along(2.6, 0); strip(b, x0, z0, x1, z1, .75, '#c8b898', T - .003); strip(b, x0, z0, x1, z1, .12, '#7fb8c8', T); busyLine(busy, x0, z0, x1, z1, .55); }
    for (const u of [-1.2, .2, 1.4]) { const [x, z] = along(u, .05); b.shape('cyl12', V(x, T + .002, z), V(.16, .012, .1), C('#5fa8c0')); }
    for (let i = 0; i < 18; i++) { const [x, z] = along((r() - .5) * 4.6, (r() - .5) * .6); if (inF(x, z, .1)) b.shape('ico1', V(x, T, z), V(.05, .03, .04), C(['#b8a888', '#a89878'][i % 2])); }
    // las paredes en capas a los dos lados
    for (const s of [-1, 1]) for (let u = -2.6; u <= 2.6; u += .22) {
      const [x, z] = along(u, s * .55); if (!inF(x, z, -.05)) continue;
      const h = .6 + Math.sin(u * 1.7 + s) * .12 + r() * .08;
      for (let k = 0; k < 4; k++) b.shape('box', V(x + s * ax * k * .02 * 0, T + k * h / 4, z), V(.26, h / 4 + .01, .2 + k * .03), C(CALIZA[(k + Math.round(u * 5)) % 3]), { rot: E(0, -Math.atan2(az, ax), 0) });
      if (r() < .4) b.shape('oct1', V(x, T + h, z), V(.08, .04, .06), C('#7f9a4a'));
      busy.push({ x, z, r: .15 });
    }
    // escaladores con su cuerda amarilla
    for (const [u, s, y] of [[-1.0, -1, .3], [-.3, -1, .18], [.6, 1, .35], [1.3, 1, .2], [-1.6, 1, .25]]) { const [x, z] = along(u, s * .42); bar(b, V(x, T + .62, z), V(x, T, z), .004, '#f2c230'); person(b, x, z, Math.round(u * 3) + 3, y); }
    for (let i = 0; i < 8; i++) { const [x, z] = along(-2 + i * .55, (r() - .5) * .3); if (inF(x, z, .1)) person(b, x, z, i); }
    // arriba: huizaches, cazahuates y el estacionamiento
    b.shape('box', V(-1.2, T + .002, -1.6), V(.6, .012, .35), C('#a8a090')); for (let i = 0; i < 4; i++) carA(b, -1.4 + i * .14, -1.6, Math.PI / 2, ['#fbf6ec', '#c8352e', '#3b6e8f', '#5a5a5a'][i]); busy.push({ x: -1.2, z: -1.6, r: .35 });
    grove(b, r, busy, { step: .27, keep: .75, plant: (x, z) => { b.shape('trunk', V(x, T, z), V(.016, .09, .016), C('#5a4a36')); b.shape('oct1', V(x, T + .12, z), V(.13, .05, .13), C(r() < .3 ? '#e8e2d0' : '#7a9a4a'), { sway: .4 }); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== rincones (triángulo de 3) =====================
  // Vivero de nochebuenas: dos casas de sombra abiertas (postes y malla en tiras, para que se vean las mesas
  // rojas de adentro), las hileras de macetas al sol, la camioneta cargada, el puesto de venta y la casa de la
  // familia. Las nochebuenas van como franjas rojas sobre su follaje (pocas piezas: no hace falta maceta por maceta).
  const NOCHE = ['#c8202a', '#d8323a', '#b81822'];
  function franja(b, r, x0, z0, x1, z1, h = .045) {
    const L = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0), n = Math.max(1, Math.round(L / .11));
    seg(b, x0, z0, x1, z1, .085, h, '#3f6a32');
    for (let i = 0; i < n; i++) { const t = (i + .5) / n; b.shape('ico0', V(x0 + (x1 - x0) * t, T + h, z0 + (z1 - z0) * t), V(L / n * .56, .035 + r() * .015, .055), C(r() < .88 ? NOCHE[i % 3] : '#f6efe0'), { rot: E(0, a + (r() - .5) * .5, 0) }); }
  }
  function casaSombra(b, r, x, z, w, d) {
    for (let i = 0; i <= 3; i++) for (const s of [-1, 1]) b.shape('box', V(x - w / 2 + i * w / 3, T, z + s * d / 2), V(.016, .26, .016), C('#c8ccd0'));
    for (const s of [-1, 1]) seg(b, x - w / 2, z + s * d / 2, x + w / 2, z + s * d / 2, .02, .015, '#e8eaea', T + .26);
    for (let i = 0; i < 5; i++) seg(b, x - w / 2, z - d / 2 + (i + .5) * d / 5, x + w / 2, z - d / 2 + (i + .5) * d / 5, d / 10, .006, '#f4f6f6', T + .262);
    for (let j = 0; j < 3; j++) { const zz = z - d / 2 + (j + .5) * d / 3; b.shape('box', V(x, T, zz), V(w - .12, .05, .1), C('#8a7a62')); franja(b, r, x - w / 2 + .08, zz, x + w / 2 - .08, zz, .09); }
    person(b, x + w * .3, z - d / 2 + d / 3, 2); person(b, x - w * .25, z + d / 6, 5);
  }
  function nochebuena3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9211);
    const outer = out3(nb, ['field', 'town', 'grass', 'field', 'grass', 'town']);
    floorBlend(g, T3, outer, 9211, byMid((x, z) => z > 1.25 && x < .9 ? 'grass' : 'field'));
    const busy = [];
    casaSombra(b, r, -.05, .05, .95, .62); busy.push({ x: -.05, z: .05, r: .6 });
    casaSombra(b, r, 1.5, .8, .9, .6); busy.push({ x: 1.5, z: .8, r: .58 });
    // las hileras al sol, entre las dos casas y al sur
    rows3(0, .16, .14, (x0, z0, x1, z1) => { if (z0 < .5 || z0 > 2.1) return; const xa = Math.max(x0, -.75), xb = Math.min(x1, z0 < 1.2 ? .95 : z0 > 1.55 ? .45 : x1); if (xb - xa > .15) franja(b, r, xa, z0, xb, z1); });
    // la camioneta cargada, el puesto y la casa de la familia
    const tx = .85, tz = 1.75;
    b.shape('box', V(tx, T + .03, tz), V(.3, .04, .14), C('#3a6ea5')); b.shape('box', V(tx + .1, T + .07, tz), V(.1, .07, .13), C('#3a6ea5')); b.shape('box', V(tx + .13, T + .09, tz), V(.04, .04, .132), C('#cfe0ea'));
    for (let k = 0; k < 4; k++) b.shape('box', V(tx - .1 + (k % 2) * .08, T + .08, tz - .03 + Math.floor(k / 2) * .06), V(.07, .04, .05), C(NOCHE[k % 3]));
    for (const [dx, dz] of [[-.09, -.07], [.09, -.07], [-.09, .07], [.09, .07]]) b.shape('cyl12', V(tx + dx, T + .025, tz + dz), V(.025, .012, .025), C('#2a2a2a'), { rot: E(Math.PI / 2, 0, 0) });
    person(b, tx - .22, tz + .05, 1); person(b, tx - .3, tz - .05, 3);
    stall(b, .45, 2.3, 0, '#c8202a'); for (let k = 0; k < 3; k++) b.shape('box', V(.42 + k * .03, T + .06, 2.3), V(.025, .025, .025), C(NOCHE[k]));
    person(b, .45, 2.4, 4);
    house(b, -.25, T, 2.25, .3, .22, .2, '#f4d9b0', 0, r, 'gable'); house(b, 2.1, T, .3, .22, .2, .18, '#e8b4a0', Math.PI / 2, r, 'gable');
    busy.push({ x: tx, z: tz, r: .25 }, { x: .45, z: 2.3, r: .12 }, { x: -.25, z: 2.25, r: .2 }, { x: 2.1, z: .3, r: .18 });
    fill3(b, r, busy, { step: .24, keep: .5, test: (x, z) => z > 2 || x > 1.9 || x < -.6, plant: (x, z) => { if (r() < .5) jacaranda(b, x, z, .95, r); else laurel(b, x, z, 1, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }
  // Cañaveral con trapiche: en medio, el patio de tierra con el trapiche de rodillos y la yunta que da vueltas;
  // la galera de teja con el fogón largo, los cazos humeando y los conos de piloncillo secándose; la carreta
  // cargada con sus bueyes; la caña en surcos de orilla a orilla con los cortadores y sus machetes; casas al norte.
  function cana3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9221);
    const outer = out3(nb, ['field', 'field', 'grass', 'field', 'town', 'field']);
    const yx = .6, yz = .8;
    floorBlend(g, T3, outer, 9221, byMid((x, z) => Math.hypot(x - yx, z - yz) < .82 ? 'town' : 'field'));
    const busy = [{ x: yx, z: yz, r: .8 }];
    // el trapiche: tres rodillos de fierro, el mayal y la yunta (gira)
    const tx = yx + .1, tz = yz + .05;
    b.shape('cyl12', V(tx, T - .001, tz), V(.34, .008, .34), C('#b8946a'));
    b.shape('cyl12', V(tx, T, tz), V(.07, .03, .07), C('#a89a86'));
    for (let k = 0; k < 3; k++) b.shape('cyl12', V(tx - .022 + k * .022, T + .03, tz), V(.011, .055, .011), C('#4a4a4a'));
    for (const s2 of [-1, 1]) b.shape('box', V(tx + s2 * .045, T + .03, tz), V(.012, .065, .04), C('#5a4632'));
    b.shape('box', V(tx, T + .09, tz), V(.1, .012, .04), C('#5a4632'));
    b.shape('box', V(tx - .06, T + .03, tz + .03), V(.06, .02, .04), C('#9fbf5a'));
    const arm = new Builder(); arm.shape('box', V(.15, .095, 0), V(.3, .012, .012), C('#8a6a4a')); arm.shape('box', V(.29, .05, 0), V(.008, .05, .008), C('#8a6a4a')); cow(arm, .3, 0, .0, Math.PI / 2, r);
    const am = mesh(arm); am.position.set(tx, T, tz); g.add(am);
    person(b, tx - .1, tz + .08, 2);
    // la galera: techo de teja sobre postes, fogón largo con cazos de cobre y chimenea
    const gx = yx - .32, gz = yz - .32;
    for (const [dx, dz] of [[-.22, -.12], [.22, -.12], [-.22, .12], [.22, .12]]) b.shape('box', V(gx + dx, T, gz + dz), V(.02, .18, .02), C('#6e5640'));
    b.gable(gx, T + .18, gz, .52, .32, .09, C('#c8553d'));
    b.shape('box', V(gx, T, gz), V(.4, .06, .1), C('#a8583a'));
    for (let k = 0; k < 3; k++) { b.shape('cyl12', V(gx - .12 + k * .12, T + .06, gz), V(.04, .02, .04), C('#c8743a')); b.shape('cyl12', V(gx - .12 + k * .12, T + .075, gz), V(.032, .006, .032), C('#6a3a1a')); }
    b.shape('box', V(gx + .24, T, gz - .02), V(.06, .32, .06), C('#a8583a')); humo(b, r, gx + .24, T + .36, gz - .02, 4);
    person(b, gx - .1, gz + .1, 5);
    // la mesa del piloncillo
    const px = yx - .35, pz = yz + .28;
    b.shape('box', V(px, T, pz), V(.3, .06, .14), C('#8a6a4a'));
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) b.shape('cone8', V(px - .11 + i * .044, T + .085, pz - .03 + j * .06), V(.016, -.03, .016), C('#7a4a22'));
    person(b, px + .05, pz + .12, 3);
    // la carreta de redilas con su yunta, cargada de caña
    const cx = yx + .42, cz = yz - .38, ca = .5;
    const cb = new Builder();
    cb.shape('box', V(0, .06, 0), V(.32, .02, .16), C('#8a6a4a'));
    for (const s of [-1, 1]) { cb.shape('box', V(0, .08, s * .08), V(.32, .06, .008), C('#7a5a3a')); cb.shape('cyl12', V(0, .045, s * .09), V(.045, .012, .045), C('#5a4632'), { rot: E(Math.PI / 2, 0, 0) }); }
    for (let k = 0; k < 9; k++) cb.shape('box', V(0, .09 + (k % 3) * .018, -.05 + Math.floor(k / 3) * .05), V(.4, .014, .014), C(['#9fbf5a', '#b8c86a', '#8fae4a'][k % 3]));
    cb.shape('box', V(.28, .05, 0), V(.24, .012, .012), C('#6e5640'));
    cow(cb, .44, 0, -.05, 0, r); cow(cb, .44, 0, .05, 0, r);
    const cm = mesh(cb); cm.position.set(cx, T, cz); cm.rotation.y = ca; g.add(cm);
    busy.push({ x: cx + .1, z: cz - .05, r: .28 });
    // el bagazo amontonado secándose y los atados de caña recién cortada
    for (let k = 0; k < 3; k++) b.shape('ico1', V(yx + .32 + k * .1, T - .01, yz + .42 - k * .05), V(.1, .07, .08), C(['#d8c890', '#cdbb7e', '#e0d29c'][k]));
    for (let k = 0; k < 6; k++) b.shape('box', V(yx - .1 + (k % 3) * .015, T + .012 + Math.floor(k / 3) * .02, yz - .55 + (k % 3) * .03), V(.28, .018, .018), C(['#9fbf5a', '#b8c86a', '#a8b85a'][k % 3]), { rot: E(0, .3, 0) });
    // casas del pueblo al norte
    rowHouses(b, r, busy, -.75, -.7, .7, -.7, 0, 1, { gable: .9, cols: ['#fbf6ec', '#e8b4a0', '#f6d36b', '#f4c6c6'] });
    rowHouses(b, r, busy, 1.0, -.1, 1.9, -.1, 0, 1, { gable: .9, cols: ['#fbf6ec', '#e8b4a0', '#d8e4c8'] });
    // la caña en surcos: macollos de tres tallos con hojas, de orilla a orilla; los cortadores en la orilla del patio
    const CANA = ['#a6cc5c', '#94bf4e', '#b4d66a', '#c2d470'];
    rows3(.52, .15, .07, (x0, z0, x1, z1) => {
      const L = Math.hypot(x1 - x0, z1 - z0);
      for (let t = .03; t < L; t += .12) { const x = x0 + (x1 - x0) * t / L + (r() - .5) * .02, z = z0 + (z1 - z0) * t / L; if (hits(busy, x, z, .05)) continue; for (let k = 0; k < 2; k++) b.shape('cone4', V(x + (k - .5) * .03, T, z + (r() - .5) * .02), V(.026, .21 + r() * .07, .02), C(CANA[Math.floor(r() * 4)]), { rot: E((r() - .5) * .3, k, (k - .5) * .4), sway: .5 }); }
    });
    for (const [x, z] of [[yx + .65, yz + .25], [yx + .55, yz + .55], [yx - .5, yz + .6]]) { person(b, x, z, 1); b.shape('box', V(x + .03, T + .06, z), V(.004, .05, .012), C('#cfd4d8'), { rot: E(0, 0, .6) }); b.shape('cyl12', V(x, T + .108, z), V(.03, .004, .03), C('#e8d39a')); }
    g.add(mesh(b));
    g.userData.update = t => { am.rotation.y = t * .5; };
    return g;
  }
  // Arrozal de Jojutla: el canal entra por una orilla de agua y sale por la otra; a sus lados, las parcelas con
  // bordo de tierra en tres momentos (recién inundadas con almácigo, verdes y doradas listas para cosechar);
  // campesinos con sombrero sembrando en el agua, garzas, la compuerta, la bodega del molino con costales y la
  // camioneta, y árboles en la pradera.
  function arroz3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9231);
    const outer = out3(nb, ['water', 'field', 'grass', 'water', 'field', 'grass']);
    const CANAL = [[-.75, -.43], [.15, .05], [.85, .6], [1.6, .9], [2.25, 1.3]];
    const dC = (x, z) => dSeg(x, z, CANAL);
    floorBlend(g, T3, outer, 9231, 'grass');
    const busy = [];
    // el canal con sus bordos (entra y sale por las orillas de agua) y su compuerta
    for (let i = 0; i < CANAL.length - 1; i++) { const [x0, z0] = CANAL[i], [x1, z1] = CANAL[i + 1], L = Math.hypot(x1 - x0, z1 - z0), ex = (x1 - x0) / L * .05, ez = (z1 - z0) / L * .05, s0 = i ? 1 : 0, s1 = i < CANAL.length - 2 ? 1 : 0; strip(b, x0 - ex * s0, z0 - ez * s0, x1 + ex * s1, z1 + ez * s1, .3, '#9a8462', T - .02, .07); strip(b, x0 - ex * s0, z0 - ez * s0, x1 + ex * s1, z1 + ez * s1, .2, '#5fb8c8', T - .02, .08); busyLine(busy, x0, z0, x1, z1, .2); }
    b.shape('box', V(.85, T, .6), V(.05, .13, .3), C('#a8a094'), { rot: E(0, -.4, 0) }); b.shape('box', V(.85, T + .13, .6), V(.08, .02, .34), C('#6e5640'), { rot: E(0, -.4, 0) });
    // las parcelas en cuadrícula girada, a los dos lados del canal
    const ang = .52, ca = Math.cos(ang), sa = Math.sin(ang), PW = .38, PD = .31;
    const kind = [];
    let n = 0;
    for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) {
      const x = CX3 + i * PW * ca - (j + .5) * PD * sa, z = CZ3 + i * PW * sa + (j + .5) * PD * ca;
      if (!inT3(x, z, .1) || dC(x, z) < .27 || (z > 1.95 && x < .3)) continue;
      const k = r() < .42 ? 0 : r() < .6 ? 1 : 2; n++;
      b.shape('box', V(x, T - .02, z), V(PW - .01, .068, PD - .01), C('#9a8462'), { rot: E(0, -ang, 0) });
      b.shape('box', V(x, T - .02, z), V(PW - .06, .074, PD - .06), C(k === 0 ? '#8fcfd6' : '#6aa8a8'), { rot: E(0, -ang, 0) });
      const col = k === 0 ? '#9fd060' : k === 1 ? '#6fb04a' : '#e0c050', hh = k === 0 ? .025 : .06;
      for (let m = 0; m < (k === 0 ? 4 : 5); m++) { const v = (m - (k === 0 ? 1.5 : 2)) * (PD - .1) / 5, u0 = -(PW - .1) / 2, u1 = (PW - .1) / 2; const ax = x + u0 * ca - v * sa, az = z + u0 * sa + v * ca, bx = x + u1 * ca - v * sa, bz = z + u1 * sa + v * ca; if (k === 0) { for (let t = 0; t < 5; t++) { const f = (t + .5) / 5; b.shape('cone4', V(ax + (bx - ax) * f, T + .055, az + (bz - az) * f), V(.01, hh + .02, .01), C(col)); } } else seg(b, ax, az, bx, bz, .045, hh, col, T + .055); }
      if (k === 0 && r() < .45) { const px = x + (r() - .5) * .15, pz = z + (r() - .5) * .1; person(b, px, pz, n, .04); b.shape('cyl12', V(px, T + .145, pz), V(.032, .005, .032), C('#e8d39a')); b.shape('cone8', V(px, T + .15, pz), V(.014, .02, .014), C('#e8d39a')); }
      if (k !== 2 && r() < .3) { const hx = x + (r() - .5) * .2, hz = z + (r() - .5) * .14, a = r() * 6; b.shape('oct1', V(hx, T + .1, hz), V(.02, .018, .032), C('#fbf6ec'), { rot: E(0, a, 0) }); b.shape('box', V(hx + Math.sin(a) * .025, T + .12, hz + Math.cos(a) * .025), V(.006, .05, .006), C('#fbf6ec'), { rot: E(.4 * Math.cos(a), 0, -.4 * Math.sin(a)) }); b.shape('box', V(hx + Math.sin(a) * .035, T + .145, hz + Math.cos(a) * .035), V(.008, .008, .025), C('#f2c230'), { rot: E(0, a, 0) }); b.shape('box', V(hx, T + .055, hz), V(.004, .05, .004), C('#3a3a3a')); }
      busy.push({ x, z, r: .2 });
    }
    // la bodega del molino con costales y la camioneta, en la pradera del sur
    const bx = -.15, bz = 2.2;
    b.shape('box', V(bx, T, bz), V(.5, .22, .3), C('#e8dcc4')); b.gable(bx, T + .22, bz, .54, .34, .06, C('#9aa4aa'));
    b.shape('box', V(bx + .1, T, bz - .151), V(.14, .14, .004), C('#5a5a5a'));
    for (let k = 0; k < 7; k++) b.shape('oct1', V(bx - .15 + (k % 4) * .06, T + .025 + Math.floor(k / 4) * .04, bz - .22), V(.03, .025, .022), C('#f4efe2'));
    carA(b, bx + .4, bz - .2, 0, '#c8352e'); person(b, bx - .2, bz - .26, 2);
    busy.push({ x: bx, z: bz, r: .35 }, { x: bx + .4, z: bz - .2, r: .1 });
    fill3(b, r, busy, { step: .22, keep: .75, test: (x, z) => z > 1.9 || (x > 1.7 && z < .5) || dC(x, z) < .3, plant: (x, z) => { if (dC(x, z) < .3) { if (r() < .5 && dC(x, z) > .15) laurel(b, x, z, 1.1, r); else return; } else calor(b, r, x, z, 1.1 + r() * .3); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }
  // Casa de fin de semana (Cuernavaca): el terreno amurallado en medio, con la barda clara cubierta de
  // bugambilias en manchones y el portón a la calle; adentro la casa blanca de teja en escuadra con su portal de
  // arcos, el jardín con andador, la alberca con camastros, sombrillas y bañistas, la jacaranda grande, palmas y
  // la hamaca. Afuera: la calle empedrada con casas vecinas (pueblo) y árboles en el lado del bosque.
  function casa3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9241);
    const outer = out3(nb, ['town', 'grass', 'town', 'forest', 'grass', 'town']);
    const X0 = -.3, X1 = 1.3, Z0 = .27, Z1 = 1.47, inLot = (x, z) => x > X0 && x < X1 && z > Z0 && z < Z1;
    floorBlend(g, T3, outer, 9241, byMid((x, z) => inLot(x, z) ? 'grass' : x < .2 && z < .4 ? 'forest' : 'town'));
    const busy = [{ x: .5, z: .87, r: 1.0 }];
    // la barda con bugambilias en manchones y el portón al oriente
    const WALL = [[X0, Z0, X1, Z0], [X1, Z0, X1, .7], [X1, 1.0, X1, Z1], [X1, Z1, X0, Z1], [X0, Z1, X0, Z0]];
    for (const [x0, z0, x1, z1] of WALL) {
      seg(b, x0, z0, x1, z1, .04, .13, '#f2e6cc'); seg(b, x0, z0, x1, z1, .06, .015, '#c8553d', T + .13);
      const L = Math.hypot(x1 - x0, z1 - z0);
      for (let t = .08; t < L - .05; t += .11) if (Math.sin(t * 7 + x0 * 3 + z0 * 5) > -.1) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; bugambilia(b, x, z + (r() - .5) * .02, 1.1, r); b.shape('oct1', V(x, T + .08, z), V(.06, .05, .06), C('#3f7a3a')); }
    }
    for (const z of [.7, 1.0]) b.shape('box', V(X1, T, z), V(.07, .2, .07), C('#e8dcc4'));
    b.shape('box', V(X1, T, .85), V(.02, .15, .28), C('#6a4a3a'));
    // la casa en escuadra con su portal de arcos al jardín
    b.shape('box', V(.22, T, .45), V(.95, .24, .28), C('#fbf6ec')); b.gable(.22, T + .24, .45, 1.0, .34, .1, C('#c8553d'), 0);
    b.shape('box', V(-.12, T, .82), V(.26, .24, .5), C('#fbf6ec')); b.gable(-.12, T + .24, .82, .56, .32, .1, C('#c8553d'), Math.PI / 2);
    arcos(b, .05, .66, .65, .66, 4, .17, '#fbf6ec');
    b.shape('box', V(.35, T + .17, .63), V(.64, .012, .1), C('#c8553d'));
    for (let i = 0; i < 4; i++) { b.shape('box', V(-.2 + i * .28, T + .13, .311), V(.07, .09, .004), C('#6a8aa0')); }
    for (let i = 0; i < 3; i++) b.shape('cyl6', V(.15 + i * .2, T + .17, .7), V(.025, .03, .025), C('#c8743a'));
    // andador de piedra del portón a la casa, y el pasto
    strip(b, X1 - .02, .85, .7, .85, .1, '#d8cfbf', T + .002); strip(b, .72, .85, .72, .7, .1, '#d8cfbf', T + .002);
    // la alberca con su piso, camastros, sombrillas y bañistas
    const px = .62, pz = 1.17;
    b.shape('box', V(px, T, pz), V(.86, .02, .42), C('#e6e0d2')); b.shape('box', V(px, T + .002, pz), V(.68, .022, .26), C('#4fc3d0'));
    for (let i = 0; i < 2; i++) { person(b, px - .15 + i * .25, pz, i + 3, -.04); }
    for (let i = 0; i < 3; i++) b.shape('box', V(px - .28 + i * .2, T + .02, pz - .24), V(.06, .014, .12), C('#fbf6ec'), { rot: E(-.15, 0, 0) });
    for (const [x, z, c] of [[px + .5, pz - .12, '#e84a8a'], [px - .5, pz + .05, '#f6efe0']]) { b.shape('cyl6', V(x, T, z), V(.005, .16, .005), C('#5a4632')); b.shape('cone8', V(x, T + .15, z), V(.11, .04, .11), C(c)); }
    // jacaranda grande, palmas y la hamaca
    jacaranda(b, .05, 1.25, 1.5, r); jacaranda(b, 1.12, .45, 1.2, r);
    palm(b, -.18, T, 1.38, 1.15, r, false); palm(b, 1.2, T, 1.38, 1.15, r, false); palm(b, .9, T, .38, 1.1, r, false);
    bar(b, V(-.18, T + .09, 1.38), V(-.18, T + .09, 1.05), .018, '#e84a3a'); palm(b, -.18, T, 1.05, 1.0, r, false);
    for (const [x, z] of [[.45, .78], [1.0, .62]]) bugambilia(b, x, z, 1.2, r);
    // afuera: la calle con las casas vecinas y, del lado del bosque, árboles
    street(b, 1.45, -.1, 1.45, 1.9, .12); street(b, -.6, 1.62, 1.45, 1.62, .12);
    busyLine(busy, 1.45, -.1, 1.45, 1.9, .13); busyLine(busy, -.6, 1.62, 1.45, 1.62, .13);
    const VEC = ['#fbf6ec', '#e8b4a0', '#f6d36b', '#f4c6c6', '#d8e4c8'];
    rowHouses(b, r, busy, 1.6, -.2, 1.6, 1.7, -1, 0, { gable: .8, cols: VEC });
    rowHouses(b, r, busy, -.7, 1.77, 1.3, 1.77, 0, -1, { gable: .8, cols: VEC });
    carA(b, 1.45, .5, Math.PI / 2, '#3a6ea5'); person(b, 1.42, 1.15, 1);
    fill3(b, r, busy, { step: .24, keep: .65, plant: (x, z) => { if (x < .2 && z < .4) { if (r() < .6) fir(b, x, T, z, 1.15, r); else laurel(b, x, z, 1.1, r); } else if (r() < .5) jacaranda(b, x, z, 1, r); else bugambilia(b, x, z, 1.2, r); busy.push({ x, z, r: .09 }); } });
    g.add(mesh(b));
    return g;
  }
  // Cecina de Yecapixtla: el oficio completo. En medio, el patio de oreado: tendederos largos de madera con las
  // sábanas de cecina (rojas, veteadas de grasa) colgando al sol; bajo su techito de lámina, el tajo donde el
  // cecinero corta la carne en sábanas, la sal en costales y la báscula; al norte, la calle con los puestos de
  // venta (cecina enrollada en pilas, crema y queso, letrero rojo) y la gente comprando; el anafre asando; y del
  // lado del campo, el corral con las reses.
  const CECINA = ['#b8383a', '#c84a48', '#a02e30', '#d05a50'];
  function sabanas(b, r, x0, z0, x1, z1, y) {
    bar(b, V(x0, y, z0), V(x1, y, z1), .004, '#d8d0c0');
    const L = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0), n = Math.max(2, Math.round(L / .085));
    for (let m = 0; m < n; m++) {
      const t = (m + .5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, h = .1 + r() * .04;
      b.shape('box', V(x, y - h, z), V(L / n * .86, h, .006), C(CECINA[Math.floor(r() * 4)]), { rot: E(0, a, 0) });
      b.shape('box', V(x, y - h * .55, z), V(L / n * .86, .012, .008), C('#f0d8c8'), { rot: E(0, a, 0) });
    }
  }
  function cecina3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9252);
    const outer = out3(nb, ['town', 'grass', 'field', 'town', 'grass', 'field']);
    floorBlend(g, T3, outer, 9252, byMid((x, z) => z < .35 ? 'town' : x < -.3 && z > 1.4 ? 'field' : 'town'));
    const busy = [];
    // el patio de oreado: tendederos de madera en hileras, con las sábanas de cecina
    const ang = .52, ca = Math.cos(ang), sa = Math.sin(ang);
    for (let j = -2; j <= 2; j++) {
      const v = j * .24, half = .62 - Math.abs(j) * .08, ox = .55 - v * sa, oz = 1.05 + v * ca;
      const xa = ox - ca * half, za = oz - sa * half, xb = ox + ca * half, zb = oz + sa * half;
      if (!inT3(xa, za, .1) || !inT3(xb, zb, .1)) continue;
      const k = Math.max(2, Math.round(half * 2 / .45));
      for (let i = 0; i <= k; i++) { const t = i / k; b.shape('box', V(xa + (xb - xa) * t, T, za + (zb - za) * t), V(.016, .26, .016), C('#8a6a4a')); }
      seg(b, xa, za, xb, zb, .016, .014, '#8a6a4a', T + .26);
      sabanas(b, r, xa, za, xb, zb, T + .25);
      busyLine(busy, xa, za, xb, zb, .1);
    }
    for (let i = 0; i < 3; i++) person(b, .2 + i * .35, 1.05 + (i - 1) * .3 + .14, i + 2);
    busy.push({ x: .55, z: 1.05, r: .72 });
    // el tajo bajo su techito: la mesa con la carne, el cecinero, la sal y la báscula
    const tx = 1.5, tz = 1.4;
    for (const [dx, dz] of [[-.2, -.14], [.2, -.14], [-.2, .14], [.2, .14]]) b.shape('box', V(tx + dx, T, tz + dz), V(.018, .22, .018), C('#7a6a5a'));
    b.shape('box', V(tx, T + .22, tz), V(.5, .012, .38), C('#b8c0c4'), { rot: E(.12, 0, 0) });
    b.shape('box', V(tx, T, tz), V(.3, .07, .14), C('#8a6a4a'));
    for (let k = 0; k < 3; k++) b.shape('box', V(tx - .08 + k * .08, T + .072, tz), V(.07, .006, .1), C(CECINA[k]));
    person(b, tx, tz - .12, 1); b.shape('box', V(tx + .03, T + .07, tz - .08), V(.004, .006, .04), C('#d8dcdf'));
    for (let k = 0; k < 2; k++) b.shape('oct1', V(tx + .22, T + .035, tz - .05 + k * .08), V(.035, .04, .03), C('#f4efe2'));
    b.shape('box', V(tx - .22, T, tz + .05), V(.06, .05, .05), C('#cfd4d8')); b.shape('box', V(tx - .22, T + .05, tz + .05), V(.07, .004, .07), C('#9aa4aa'));
    busy.push({ x: tx, z: tz, r: .32 });
    // la calle al norte con los puestos de venta
    street(b, -.75, .02, 2.1, .02, .14); busyLine(busy, -.75, .02, 2.1, .02, .14);
    for (let i = 0; i < 5; i++) {
      const x = -.45 + i * .5, z = .3; if (!inT3(x, z, .12)) continue;
      b.shape('box', V(x, T, z), V(.3, .07, .14), C('#a0703f'));
      for (let k = 0; k < 4; k++) b.shape('cyl6', V(x - .1 + k * .065, T + .07, z), V(.026, .03, .026), C(CECINA[k]), { rot: E(Math.PI / 2, 0, 0) });
      b.shape('box', V(x, T + .19, z + .02), V(.34, .008, .22), C(LONAS[(i + 1) % 6]), { rot: E(-.15, 0, 0) });
      for (const dx of [-.15, .15]) b.shape('box', V(x + dx, T, z + .1), V(.008, .2, .008), C('#8a7a6a'));
      b.shape('box', V(x, T + .2, z - .1), V(.16, .05, .006), C('#c8202a'));
      person(b, x + .05, z + .13, i + 4); person(b, x - .08, z - .14, i);
      busy.push({ x, z, r: .2 });
    }
    b.shape('cyl12', V(2.0, T, .28), V(.05, .07, .05), C('#3a3a3a')); b.shape('cyl12', V(2.0, T + .07, .28), V(.07, .005, .07), C('#8a2a1e')); humo(b, r, 2.0, T + .1, .28, 3); busy.push({ x: 2.0, z: .28, r: .1 });
    // casas del pueblo al otro lado de la calle
    rowHouses(b, r, busy, -.75, -.17, 1.9, -.17, 0, 1, { gable: .6, cols: ['#fbf6ec', '#f6d36b', '#e8b4a0', '#a6c9d8', '#f4c6c6'] });
    // el corral con las reses, del lado del campo
    const cx = -.2, cz = 2.05;
    for (let i = 0; i < 8; i++) { const a0 = i / 8 * 6.28, a1 = (i + 1) / 8 * 6.28; seg(b, cx + Math.cos(a0) * .3, cz + Math.sin(a0) * .22, cx + Math.cos(a1) * .3, cz + Math.sin(a1) * .22, .015, .06, '#8a6a4a'); }
    for (let i = 0; i < 4; i++) cow(b, cx - .12 + (i % 2) * .22, T, cz - .07 + Math.floor(i / 2) * .13, r() * 3, r);
    busy.push({ x: cx, z: cz, r: .36 });
    fill3(b, r, busy, { step: .24, keep: .6, plant: (x, z) => { if (r() < .6) laurel(b, x, z, 1.1, r); else jacaranda(b, x, z, 1, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }
  // Río de rafting (Amacuzac): el río cruza de una orilla de agua a la otra con piedras y espuma, y bajan las
  // balsas con sus remeros; al norte, la pared de caliza del cañón con selva encima; al sur, la playita de río con
  // el campamento: palapa, casas de campaña, fogata, balsas en tierra, guías con casco y la camioneta.
  function rafting3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9261);
    const outer = out3(nb, ['water', 'jungle', 'grass', 'water', 'jungle', 'grass']);
    const P = [[-.75, -.43], [0, .12], [.55, .5], [1.1, .7], [1.7, .98], [2.25, 1.3]];
    floorBlend(g, T3, outer, 9261, byMid((x, z) => dSeg(x, z, P) < .35 ? 'water' : 'grass'));
    const busy = [];
    for (let i = 0; i < P.length - 1; i++) {
      const [x0, z0] = P[i], [x1, z1] = P[i + 1], L = Math.hypot(x1 - x0, z1 - z0), ex = (x1 - x0) / L * .06, ez = (z1 - z0) / L * .06, s0 = i ? 1 : -3, s1 = i < P.length - 2 ? 1 : -3;
      strip(b, x0 - ex * s0, z0 - ez * s0, x1 + ex * s1, z1 + ez * s1, .58, '#d8c8a0', T - .02, .055);
      strip(b, x0 - ex * s0, z0 - ez * s0, x1 + ex * s1, z1 + ez * s1, .42, '#4f9fb8', T - .02, .065);
      busyLine(busy, x0, z0, x1, z1, .3);
      for (let k = 0; k < 2; k++) { const t = .2 + r() * .6, x = x0 + (x1 - x0) * t + (r() - .5) * .25, z = z0 + (z1 - z0) * t + (r() - .5) * .2; b.shape('ico0', V(x, T + .03, z), V(.05, .035, .045), C('#a89a86'), { rot: E(r(), r(), r()) }); foam(b, x, T + .045, z - .04, .06, r() * 3); }
    }
    // la pared del cañón: bloques de caliza al norte del río, con selva encima
    for (let i = 0; i < P.length - 1; i++) {
      const [x0, z0] = P[i], [x1, z1] = P[i + 1], L = Math.hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / L, nz = -(x1 - x0) / L;
      for (let t = 0; t < L; t += .16) { const x = x0 + (x1 - x0) * t / L + nx * .38, z = z0 + (z1 - z0) * t / L + nz * .38; if (!inT3(x, z, .1)) continue; const h = .14 + r() * .14; b.shape('box', V(x, T - .02, z), V(.18, h, .14), C(CALIZA[Math.floor(r() * 3)]), { rot: E(0, -Math.atan2(z1 - z0, x1 - x0) + (r() - .5) * .3, 0) }); b.shape('oct1', V(x + nx * .04, T + h - .02, z + nz * .04), V(.1, .05, .08), C(['#4f8a3a', '#5f9a44'][i % 2])); busy.push({ x, z, r: .1 }); }
    }
    // el campamento en la playita del sur
    const cx = .45, cz = 1.25;
    b.shape('cyl12', V(cx, T - .002, cz), V(.5, .012, .4), C('#e2d4a8'));
    for (const [dx, dz] of [[-.12, -.1], [.12, -.1], [-.12, .1], [.12, .1]]) b.shape('box', V(cx + dx, T, cz + dz), V(.015, .16, .015), C('#6e5640'));
    b.shape('cone8', V(cx, T + .15, cz), V(.24, .1, .24), C('#c8a050')); b.shape('box', V(cx, T, cz), V(.16, .05, .08), C('#8a6a4a'));
    for (const [x, z, c] of [[cx - .4, cz + .25, '#f07a3a'], [cx - .15, cz + .38, '#2fa3d9'], [cx + .3, cz + .32, '#4caf50']]) { b.shape('prism3', V(x, T, z), V(.08, .1, .1), C(c), { rot: E(0, .4, Math.PI / 2) }); }
    b.shape('cyl12', V(cx + .3, T, cz - .05), V(.04, .015, .04), C('#5a4a3a')); humo(b, r, cx + .3, T + .03, cz - .05, 3);
    for (let i = 0; i < 3; i++) { b.shape('box', V(cx - .35 + i * .14, T + .015, cz - .2), V(.1, .035, .22), C(['#e8433a', '#f2c230', '#2f6fb5'][i]), { rot: E(0, .35, 0) }); }
    for (let i = 0; i < 4; i++) { const x = cx + .1 + (i % 2) * .1, z = cz - .25 + Math.floor(i / 2) * .1; person(b, x, z, i); b.shape('oct1', V(x, T + .11, z), V(.017, .012, .017), C(['#f2c230', '#e8433a'][i % 2])); }
    carA(b, 1.2, 1.4, .6, '#fbf6ec'); carA(b, 1.32, 1.5, .6, '#fbf6ec');
    busy.push({ x: cx, z: cz, r: .5 }, { x: 1.26, z: 1.45, r: .14 });
    fill3(b, r, busy, { step: .26, keep: .55, plant: (x, z) => { if (z < .2 || dSeg(x, z, P) < .5) parkTree(b, x, z, 1.4, r); else calor(b, r, x, z, 1.3); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    // las balsas que bajan por el río
    const rafts = [];
    for (let i = 0; i < 2; i++) { const rb = new Builder(); rb.shape('box', V(0, 0, 0), V(.12, .035, .24), C(['#e8433a', '#f2c230'][i])); for (let k = 0; k < 4; k++) { const x = (k % 2 - .5) * .07, z = (Math.floor(k / 2) - .5) * .11; rb.shape('box', V(x, .03, z), V(.022, .04, .018), C('#f07a1a')); rb.shape('box', V(x, .07, z), V(.018, .018, .018), C('#e8e8e0')); } const m = mesh(rb); g.add(m); rafts.push(m); }
    const seg2 = P.length - 1;
    g.userData.update = t => rafts.forEach((m, i) => { const f0 = (((t * .05 + i / 2) % 1) + 1) % 1, u = Math.min(f0 * seg2, seg2 - 1e-4), j = Math.floor(u), f = u - j, [x0, z0] = P[j], [x1, z1] = P[j + 1]; m.position.set(x0 + (x1 - x0) * f, T + .045 + Math.sin(t * 3 + i) * .006, z0 + (z1 - z0) * f); m.rotation.y = Math.atan2(x1 - x0, z1 - z0) + Math.sin(t + i) * .2; });
    return g;
  }

  return {
    mor_tepozteco7: { name: 'El Tepozteco · 7', cells: FLOWER7, make: tepozteco7 },
    mor_xochicalco7: { name: 'Xochicalco · 7', cells: FLOWER7, make: xochicalco7 },
    mor_cortes7: { name: 'Palacio de Cortés · 7', cells: FLOWER7, make: cortes7 },
    mor_catedral7: { name: 'Catedral de Cuernavaca · 7', cells: FLOWER7, make: catedral7 },
    mor_borda7: { name: 'Jardín Borda · 7', cells: FLOWER7, make: borda7 },
    mor_teopanzolco7: { name: 'Teopanzolco · 7', cells: FLOWER7, make: teopanzolco7 },
    mor_estacas7: { name: 'Las Estacas · 7', cells: FLOWER7, make: estacas7 },
    mor_teques7: { name: 'Lago de Tequesquitengo · 7', cells: FLOWER7, make: teques7 },
    mor_zempoala7: { name: 'Lagunas de Zempoala · 7', cells: FLOWER7, make: zempoala7 },
    mor_chalcatzingo7: { name: 'Chalcatzingo · 7', cells: FLOWER7, make: chalca7 },
    mor_convento7: { name: 'Ex convento de Tepoztlán · 7', cells: FLOWER7, make: convento7 },
    mor_hacienda7: { name: 'Hacienda de Vista Hermosa · 7', cells: FLOWER7, make: hacienda7 },
    mor_zapata7: { name: 'Monumento a Emiliano Zapata · 7', cells: FLOWER7, make: zapata7 },
    mor_chinelos7: { name: 'Carnaval de chinelos · 7', cells: FLOWER7, make: chinelos7 },
    mor_lobos7: { name: 'Cañón de Lobos · 7', cells: FLOWER7, make: lobos7 },
    mor_nochebuena3: { name: 'Vivero de nochebuenas · 3', cells: T3, make: nochebuena3 },
    mor_cana3: { name: 'Cañaveral con trapiche · 3', cells: T3, make: cana3 },
    mor_arroz3: { name: 'Arrozal · 3', cells: T3, make: arroz3 },
    mor_casa3: { name: 'Casa de fin de semana · 3', cells: T3, make: casa3 },
    mor_cecina3: { name: 'Cecina de Yecapixtla · 3', cells: T3, make: cecina3 },
    mor_rafting3: { name: 'Río de rafting · 3', cells: T3, make: rafting3 },
  };
}
