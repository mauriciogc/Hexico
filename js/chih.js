// Un solo archivo por estado (10 dic): aquí están todas las joyas y rincones de Chihuahua, hechos a mano (joyas de
// 7, rincones de 3; ids de estados-piezas.js con su huella: chih_barrancas7, chih_canastas3…). La Sierra Tarahumara
// con sus barrancas rojizas, sus cascadas, sus rocas y los rarámuri; el Chepe; el desierto con Paquimé, los médanos
// y las grutas; la ciudad de Chihuahua con su catedral, la Quinta Gameros y el acueducto. El monumento manda, con
// espacio abierto y gente; la pieza va llena pero sin relleno diminuto y apretado (la tinta solo marca siluetas);
// orillas que no se notan. Herramientas comunes en mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, nopal, barrel, palm, papelPicado } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste (los tramos de engine.js)
const SIDE = (...t) => k => t[k];
const TP = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const DESIERTO = SIDE('desert', 'desert', 'grass', 'desert', 'desert', 'field');
const BOSQUE = SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass');
const BARRANCA = SIDE('grass', 'water', 'forest', 'grass', 'water', 'forest');
const ARAREKO = SIDE('water', 'water', 'water', 'forest', 'forest', 'forest');
const CAPAS = ['#b8704e', '#c8845a', '#a86446', '#d0946a', '#9a5a40']; // las capas rojizas de las barrancas
const CANT = ['#d8c4a4', '#cbb494', '#e2d0b2', '#bfa888'];
const ADOBE = ['#c8a07a', '#b8906a', '#d4ac86', '#a88460'];
const ROCA = ['#a89a86', '#988a76', '#b4a690', '#8a7c68'];
const OSCURO = '#3a2e26';
const COLOR = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#e84a8a', '#9b59b6', '#fbf6ec'];
const RARA = ['#e8433a', '#f2c230', '#2fa3d9', '#e84a8a', '#5aa860', '#f07a3a', '#9b59b6']; // la ropa rarámuri

export function chihPiezas(K) {
  const { T, mesh, floorBlend, person, strip, parkTree } = K;
  const { inF, hits, outerOf, grove, busyLine, humo, banca, iglesia, kiosko, fuente, stall, arcos, globero, T3, inT3, out3, fill3, gente,
    cunas, puntos, puntos3, YW, mancha, ondula, lado, lancha, garza, estero, roca, nadador, volando, organo, mezquite, maguey } = manoKit(K);

  // ---------- reusables de Chihuahua ----------
  const yuca = (b, r, x, z, s = 1, y = T) => { b.shape('cyl6', V(x, y, z), V(.014 * s, .22 * s, .014 * s), C('#8a7a5a')); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28 + r(); b.shape('cone4', V(x + Math.cos(a) * .02 * s, y + .22 * s, z + Math.sin(a) * .02 * s), V(.012 * s, .09 * s, .012 * s), C('#6f8a4a'), { rot: E(Math.sin(a) * .7, 0, -Math.cos(a) * .7) }); } };
  const sotol = (b, r, x, z, s = 1, y = T) => { for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28 + r(); b.shape('cone4', V(x + Math.cos(a) * .01 * s, y, z + Math.sin(a) * .01 * s), V(.006 * s, .1 * s, .006 * s), C('#8a9a6a'), { rot: E(Math.sin(a) * .5, 0, -Math.cos(a) * .5) }); } b.shape('cyl6', V(x, y + .05 * s, z), V(.005, .22 * s, .005), C('#a89060')); };
  const planta = (b, r, busy, at, yy) => (x, z) => {
    const y = typeof yy === 'function' ? yy(x, z) : yy, t = at ? at(x, z) : 'grass';
    if (t === 'desert') { const u = r(); if (u < .25) mezquite(b, r, x, z, 1.3, y); else if (u < .42) yuca(b, r, x, z, 1.2, y); else if (u < .56) sotol(b, r, x, z, 1.4, y); else if (u < .68) nopal(b, x, y, z, 1.2, r); else if (u < .76) barrel(b, x, y, z, 1.2, r); else return; }
    else if (t === 'forest') { if (r() < .7) fir(b, x, y, z, 1.5 + r() * .4, r); else tree(b, x, y, z, 1.9 + r() * .4, r, ['#5a7a40', '#647f44', '#4f6f3a'][Math.floor(r() * 3)]); }
    else if (t === 'field') { if (r() < .4) mezquite(b, r, x, z, 1.2, y); else return; }
    else if (t === 'water') return;
    else if (t === 'town') { if (r() < .5) casaAdobe(b, r, x, z, Math.atan2(-x, -z), { y }); else tree(b, x, y, z, 1.8, r, '#6a8a48'); }
    else { if (r() < .4) fir(b, x, y, z, 1.4, r); else if (r() < .3) tree(b, x, y, z, 1.8, r, '#6a8a48'); else return; }
    busy.push({ x, z, r: .11 });
  };
  const orilla = (b, r, busy, test, { at = null, keep = .6, y = T, m = .05, step = .26 } = {}) => grove(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const orilla3 = (b, r, busy, test, { at = null, keep = .6, y = T, m = .06, step = .26 } = {}) => fill3(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inT3(x, z, .35) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const sierra = (b, x, z, R, n, dh, { sq = .8, cols = null } = {}) => {
    const CO = cols || ['#a8987a', '#9e8e72', '#94846a', '#8a7a62', '#807058'];
    const RI = i => R * (1 - i / n * .8);
    for (let i = 0; i < n; i++) b.shape('cyl12', V(x, T - .02 + i * dh, z), V(RI(i), dh + .02, RI(i) * sq), C(CO[Math.min(CO.length - 1, Math.round(i / Math.max(1, n - 1) * (CO.length - 1)))]));
    return (px, pz) => { const d = Math.hypot(px - x, (pz - z) / sq); let k = 0; for (let i = 0; i < n; i++) if (RI(i) > d) k = i + 1; return k ? -.02 + k * dh : 0; };
  };
  // la barranca: las dos orillas suben en terrazas de capas rojizas desde el río del fondo; arriba, la mesa con pinos.
  // rio(z) = dónde va el río; w0 = medio ancho del fondo; w1 = dónde termina la subida; H = lo alto de la mesa; N = terrazas
  const barranca = (b, r, rio, { w0 = .28, w1 = 1.2, H = .8, N = 5, step = .19, cut = () => false } = {}) => {
    const hy = (x, z) => { const d = Math.abs(x - rio(z)); if (d < w0) return 0; const f = Math.min(1, (d - w0) / (w1 - w0)); return Math.ceil(f * N) / N * H; };
    for (const [x, z] of puntos(step, r)) { if (cut(x, z)) continue; const h = hy(x, z); if (h <= 0) continue; const lv = Math.round(h / H * N);
      b.shape('box', V(x, T - .02, z), V(step + .01, h + .02, step * .9 + .01), C(CAPAS[lv % 5]), { rot: E(0, (r() - .5) * .15, 0) });
      b.shape('box', V(x, T + h, z), V(step, .012, step * .9), C(lv === N ? '#7a8a50' : CAPAS[(lv + 2) % 5])); }
    return hy;
  };
  const rioAgua = (b, r, rio, w0, { z0 = -2.6, z1 = 2.6, col = ['#4a9a88', '#3a8a7a', '#5aa898'] } = {}) => { for (let z = z0; z < z1; z += .12) { const x = rio(z); if (!inF(x, z, -.05)) continue; b.shape('box', V(x, YW + .004, z), V(w0 * 1.9, .004, .14), C(col[Math.floor(r() * 3)])); } };
  // casa de adobe de techo plano (mira hacia a)
  const casaAdobe = (b, r, x, z, a, { w = .22, d = .18, h = .15, y = T, col = null } = {}) => { const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0), f = d / 2 + .003; b.shape('box', V(x, y - .02, z), V(w, h + .02, d), C(col || ADOBE[Math.floor(r() * 4)]), { rot: R }); b.shape('box', V(x, y + h, z), V(w + .01, .025, d + .01), C(ADOBE[3]), { rot: R }); b.shape('box', V(x + s * f - c * w * .2, y, z + c * f + s * w * .2), V(.045, .1, .004), C('#5a3a22'), { rot: R }); b.shape('box', V(x + s * f + c * w * .2, y + .05, z + c * f - s * w * .2), V(.04, .05, .004), C('#2a2e36'), { rot: R }); };
  // rarámuri: la falda ancha de colores y la blusa (mujer) o el taparrabo y la banda en la cabeza (hombre)
  const raramuri = (b, x, z, i, y = 0, mujer = true) => { person(b, x, z, 7, y); if (mujer) { b.shape('cone8', V(x, T + y, z), V(.03, .04, .03), C(RARA[i % 7])); b.shape('cyl12', V(x, T + y + .03, z), V(.018, .015, .018), C(RARA[(i + 3) % 7])); } else { b.shape('box', V(x, T + y + .012, z), V(.03, .02, .02), C('#fbfaf6')); } b.shape('cyl12', V(x, T + y + .055, z), V(.012, .005, .012), C(RARA[(i + 1) % 7])); };

  // ===================== Barrancas del Cobre =====================
  // La barranca manda: el cañón hondísimo que baja en terrazas de capas rojizas y ocres hasta el río verde del
  // fondo; arriba, en la orilla de la mesa de pinos, el mirador del Divisadero con su barandal y la gente asomada,
  // las rarámuri vendiendo sus canastas y el hotel colgado del borde; los zopilotes volando sobre el vacío.
  function barrancas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14000);
    const rio = z => Math.sin(z * .9) * .35 + .1, W0 = .3;
    const W = cunas(FLOWER7, lado(FLOWER7, BARRANCA, (x, z) => Math.abs(x - rio(z)) < .45 ? 'water' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => BARRANCA(k)), 14000, W.piso);
    const busy = [];
    const H = .9, hy = barranca(b, r, rio, { w0: W0, w1: 1.35, H, N: 6 });
    rioAgua(b, r, rio, W0);
    for (let z = -2.4; z < 2.4; z += .35) busy.push({ x: rio(z), z, r: 1.3 });
    // el mirador del Divisadero en la orilla de la mesa con la gente asomada
    const MX = rio(.3) - 1.45, MZ = .3, my = T + hy(MX, MZ);
    b.shape('box', V(MX + .1, my - .02, MZ), V(.32, .04, .5), C('#c8b89a')); for (let k = 0; k < 6; k++) b.shape('box', V(MX + .26, my, MZ - .22 + k * .09), V(.008, .06, .008), C('#5a4a3a')); b.shape('box', V(MX + .26, my + .06, MZ), V(.008, .008, .48), C('#5a4a3a'));
    for (let k = 0; k < 6; k++) person(b, MX + .2, MZ - .2 + k * .08, k, my - T);
    // las rarámuri vendiendo sus canastas y el hotel colgado del borde
    for (let k = 0; k < 3; k++) { const x = MX - .2, z = MZ - .3 + k * .25; raramuri(b, x, z, k, my - T); for (let j = 0; j < 3; j++) b.shape('cyl12', V(x + .06, my + .015, z - .04 + j * .04), V(.018, .025, .018), C(['#c8a060', '#a8804a', '#d8b070'][j])); }
    { const x = rio(-1.3) + 1.45, z = -1.3, y = T + hy(x, z); b.shape('box', V(x, y - .02, z), V(.42, .2, .26), C('#a8805a')); b.gable(x, y + .18, z, .45, .29, .1, C('#6a5a4a'), Math.PI / 2); for (let k = 0; k < 4; k++) b.shape('box', V(x - .27, y + .06, z - .1 + k * .07), V(.004, .07, .05), C('#8fb0c0')); b.shape('box', V(x - .3, y, z), V(.1, .02, .26), C('#8a6a48')); busy.push({ x, z, r: .26 }); }
    // los zopilotes volando sobre el vacío
    for (let i = 0; i < 7; i++) { const z = -2 + r() * 4; volando(b, rio(z) + (r() - .5) * .6, T + .5 + r() * .4, z, r() * 6); }
    // los pinos de la mesa y los encinos de las terrazas
    for (const [x, z] of puntos(.26, r)) { const h = hy(x, z); if (h < H * .3 || hits(busy, x, z, -1.0) && Math.abs(x - MX) < .4 || r() < .3) continue; if (Math.abs(x - MX) < .35 && Math.abs(z - MZ) < .4) continue; const y = T + h; if (h >= H - .01) fir(b, x, y, z, 1.5 + r() * .3, r); else if (r() < .4) tree(b, x, y, z, 1.4, r, '#6a7a48'); }
    g.add(mesh(b));
    return g;
  }

  // ===================== El Chepe =====================
  // El tren manda: El Chepe, con su locomotora y sus vagones de pasajeros de colores, cruzando el puente de fierro
  // alto sobre la barranca, de una mesa a la otra; el río verde abajo; las vías que siguen entre los pinos por las
  // dos orillas; los pasajeros asomados en las ventanas y la plataforma; los rarámuri mirando pasar el tren.
  function chepe7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14010);
    const rio = z => Math.sin(z * .8 + .5) * .25, W0 = .3;
    const W = cunas(FLOWER7, lado(FLOWER7, BARRANCA, (x, z) => Math.abs(x - rio(z)) < .45 ? 'water' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => BARRANCA(k)), 14010, W.piso);
    const busy = [];
    const H = .65, hy = barranca(b, r, rio, { w0: W0, w1: 1.0, H, N: 5 });
    rioAgua(b, r, rio, W0);
    // la vía que cruza de mesa a mesa por el puente de fierro
    const PZ = .1, DY = T + H + .02;
    for (let x = -2.4; x < 2.4; x += .1) { if (!inF(x, PZ, .02)) continue; b.shape('box', V(x, Math.max(DY, T + hy(x, PZ)) + .005, PZ), V(.11, .012, .1), C('#7a6a5a')); for (const sd of [-1, 1]) b.shape('box', V(x, Math.max(DY, T + hy(x, PZ)) + .014, PZ + sd * .025), V(.11, .006, .006), C('#4a4a4a')); }
    const X0 = rio(PZ) - 1.05, X1 = rio(PZ) + 1.05;
    for (const sd of [-1, 1]) bar(b, V(X0, DY - .02, PZ + sd * .05), V(X1, DY - .02, PZ + sd * .05), .012, '#5a5a5a');
    for (let k = 0; k <= 6; k++) { const x = X0 + (X1 - X0) * k / 6, gy = T + hy(x, PZ); if (DY - gy < .05) continue; for (const sd of [-1, 1]) bar(b, V(x, gy, PZ + sd * .07), V(x, DY - .02, PZ + sd * .05), .01, '#5a5a5a'); if (k < 6) { const xn = X0 + (X1 - X0) * (k + 1) / 6; bar(b, V(x, Math.max(gy, DY - .3), PZ), V(xn, DY - .02, PZ), .006, '#6a6a6a'); } }
    // El Chepe: la locomotora y los vagones de pasajeros con su gente asomada
    const vag = (x, col, loco = false) => { b.shape('box', V(x, DY + .03, PZ), V(.32, .11, .08), C(col)); b.shape('box', V(x, DY + .14, PZ), V(.33, .012, .09), C('#5a5a5a')); for (let k = 0; k < 4; k++) { b.shape('box', V(x - .1 + k * .065, DY + .09, PZ + .041), V(.04, .03, .004), C('#c8dce4')); if (k % 2) person(b, x - .1 + k * .065, PZ + .03, k, DY - T + .04); } for (const sd of [-1, 1]) b.shape('cyl12', V(x + sd * .1, DY + .025, PZ + .04), V(.02, .006, .02), C('#2a2a2a'), { rot: E(Math.PI / 2, 0, 0) }); if (loco) { b.shape('box', V(x + .12, DY + .14, PZ), V(.06, .05, .06), C('#3a3a3a')); b.shape('box', V(x + .17, DY + .05, PZ), V(.004, .06, .07), C('#f2c230')); } };
    vag(.95, '#c8302a', true); vag(.6, '#e8c030'); vag(.25, '#e8c030'); vag(-.1, '#e8c030'); vag(-.45, '#2a6a3a');
    busyLine(busy, -2.4, PZ, 2.4, PZ, .14);
    for (let z = -2.4; z < 2.4; z += .35) busy.push({ x: rio(z), z, r: .9 });
    // los rarámuri mirando pasar el tren
    for (let k = 0; k < 4; k++) { const x = rio(.6) - 1.35 + k * .08, z = .55; raramuri(b, x, z, k, hy(x, z), k % 2 === 0); }
    // los pinos de las dos mesas
    for (const [x, z] of puntos(.29, r)) { const h = hy(x, z); if (h < H * .5 || Math.abs(z - PZ) < .2 || r() < .4) continue; if (Math.abs(x - rio(.6) + 1.3) < .25 && Math.abs(z - .55) < .2) continue; fir(b, x, T + h, z, 1.5 + r() * .3, r); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Cascada de Basaseachi =====================
  // La cascada manda: el chorro larguísimo y blanco que cae desde el borde de la mesa de pinos hasta la poza del
  // fondo del cañón, con su nube de brisa; las paredes de roca en terrazas, el cañón que sigue hacia el frente con el
  // río; el mirador de arriba y la vereda que baja en zigzag con los caminantes.
  function basaseachi7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14020);
    const FZ = -.75; // donde cae la cascada
    const rio = z => Math.sin(z * .7) * .12;
    const enCanon = (x, z) => z > FZ - .05 && Math.abs(x - rio(z)) < .35;
    const W = cunas(FLOWER7, lado(FLOWER7, BOSQUE, () => 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => BOSQUE(k)), 14020, W.piso);
    const busy = [], H = 1.0;
    // la mesa alta con el cañón que se abre hacia el frente
    const hy0 = barranca(b, r, rio, { w0: .3, w1: 1.1, H, N: 6, cut: (x, z) => z < FZ - .05 && Math.abs(x - rio(z)) < .3 });
    const hy = (x, z) => z < FZ - .05 ? H : hy0(x, z);
    for (const [x, z] of puntos(.17, r)) { if (!(z < FZ - .05 && Math.abs(x - rio(z)) < .3)) continue; b.shape('box', V(x, T - .02, z), V(.18, H + .02, .16), C(CAPAS[Math.floor(r() * 5)])); b.shape('box', V(x, T + H, z), V(.17, .012, .15), C('#7a8a50')); }
    // el arroyo de arriba que llega al borde y el chorro que cae con su brisa
    for (let z = -2.6; z < FZ; z += .12) { const x = rio(z); if (inF(x, z, -.05)) b.shape('box', V(x, T + H + .015, z), V(.14, .006, .14), C('#5aa8a8')); }
    for (let k = 0; k < 5; k++) b.shape('box', V(rio(FZ) - .04 + k * .02, YW, FZ + .02 + (k % 2) * .01), V(.03, T + H - YW, .02), C(k % 2 ? '#f2f8fa' : '#e2eef2'));
    for (let k = 0; k < 8; k++) { const a = k / 7 * Math.PI; b.shape('oct1', V(rio(FZ) + Math.cos(a) * .18, YW + .03 + (k % 2) * .03, FZ + .12 + Math.sin(a) * .1), V(.08, .04, .06), C('#fbfdfd')); }
    b.shape('cyl12', V(rio(FZ), YW + .004, FZ + .15), V(.25, .004, .2), C('#4fa89a'));
    rioAgua(b, r, rio, .3, { z0: FZ + .1 });
    for (let z = FZ; z < 2.6; z += .35) busy.push({ x: rio(z), z, r: .8 });
    // el mirador de arriba con la gente y la vereda que baja en zigzag
    { const x = rio(FZ) + .55, z = FZ - .2, y = T + H; b.shape('box', V(x, y - .02, z), V(.26, .04, .18), C('#c8b89a')); for (let k = 0; k < 4; k++) person(b, x - .08 + k * .05, z + .05, k, H); busy.push({ x, z, r: .18 }); }
    const ZZ = []; for (let i = 0; i <= 14; i++) { const t = i / 14; ZZ.push([rio(0) - .45 - Math.abs(Math.sin(t * 7)) * .35, -.5 + t * 2.2]); }
    for (let i = 0; i < ZZ.length - 1; i++) { const [x0, z0] = ZZ[i], [x1, z1] = ZZ[i + 1]; b.shape('box', V((x0 + x1) / 2, T + hy(x0, z0) + .005, (z0 + z1) / 2), V(.06, .01, Math.hypot(x1 - x0, z1 - z0) + .02), C('#d8c8a0'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); if (i % 3 === 1) person(b, x0, z0, i, hy(x0, z0)); }
    // los pinos de la mesa
    for (const [x, z] of puntos(.25, r)) { const h = hy(x, z); if (h < H * .5 || enCanon(x, z) || hits(busy, x, z) || r() < .25) continue; fir(b, x, T + h, z, 1.5 + r() * .3, r); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Paquimé =====================
  // La Casa Grande manda (rehecha 10 dic): el bloque de adobe de tres pisos que sube en escalones al centro, con las
  // vigas de madera asomando de los muros, sus puertas en forma de T y sus escaleras de palo; alrededor, el laberinto
  // de cuartos de muros gruesos de tierra; los corrales de guacamaya con sus nidos de adobe y las guacamayas rojas;
  // el juego de pelota en I y el montículo de la cruz; detrás, la Sierra Madre en capas; los visitantes y el museo.
  function paquime7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14030);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, (x, z) => Math.hypot(x, z) < 1.5 ? 'grass' : 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 14030, W.piso);
    const busy = [], AD = ['#c8a07a', '#bc9470', '#d4ac86', '#b08866'];
    sierra(b, -.6, -2.15, 1.3, 7, .14, { sq: .42, cols: ['#a89a7a', '#9a8c70', '#8c7e66', '#807258', '#74684e'] }); sierra(b, 1.1, -2.1, .9, 6, .13, { sq: .45 }); busy.push({ x: -.6, z: -2.15, r: 1.0 }, { x: 1.1, z: -2.1, r: .7 });
    b.shape('cyl12', V(0, T + .001, -.1), V(1.5, .008, 1.3), C('#d8c098'));
    // muro de adobe grueso con su puerta en T (mira hacia +z o +x)
    const muro = (x, z, w, d, h, puerta) => { b.shape('box', V(x, T, z), V(w, h, d), C(AD[Math.floor(r() * 4)])); b.shape('box', V(x, T + h, z), V(w + .01, .012, d + .01), C(AD[3])); if (puerta) { const fx = w > d, ox = fx ? 0 : d / 2 + .002, oz = fx ? d / 2 + .002 : 0; b.shape('box', V(x + (fx ? 0 : w / 2 + .002), T, z + (fx ? d / 2 + .002 : 0)), V(fx ? .035 : .004, .07, fx ? .004 : .035), C(OSCURO)); b.shape('box', V(x + (fx ? 0 : w / 2 + .002), T + .07, z + (fx ? d / 2 + .002 : 0)), V(fx ? .08 : .004, .03, fx ? .004 : .08), C(OSCURO)); } };
    // la Casa Grande de tres pisos que sube en escalones, con vigas asomando y escaleras de palo
    const CX = -.1, CZ = -.45;
    for (let p = 0; p < 3; p++) { const w = .9 - p * .25, d = .6 - p * .16, y = p * .17; b.shape('box', V(CX + p * .04, T + y, CZ - p * .04), V(w, .17, d), C(AD[p % 3])); b.shape('box', V(CX + p * .04, T + y + .17, CZ - p * .04), V(w + .012, .012, d + .012), C(AD[3]));
      for (let k = 0; k < Math.round(w / .1); k++) b.shape('box', V(CX + p * .04 - w / 2 + .05 + k * .1, T + y + .15, CZ - p * .04 + d / 2 + .02), V(.012, .012, .05), C('#6a4a30'));
      for (let k = 0; k < Math.round(w / .22); k++) { const x = CX + p * .04 - w / 2 + .12 + k * .22, z = CZ - p * .04 + d / 2 + .002; b.shape('box', V(x, T + y + .02, z), V(.035, .07, .004), C(OSCURO)); b.shape('box', V(x, T + y + .09, z), V(.08, .03, .004), C(OSCURO)); } }
    for (let k = 0; k < 2; k++) { const x = CX + .3 - k * .5, z = CZ + .32; for (const sd of [-1, 1]) bar(b, V(x + sd * .025, T, z + .05), V(x + sd * .025, T + .2 + k * .14, z - .02), .006, '#7a5a3a'); for (let j = 1; j < 5; j++) b.shape('box', V(x, T + j * (.04 + k * .03), z + .05 - j * .015), V(.05, .006, .006), C('#7a5a3a')); }
    for (let k = 0; k < 4; k++) person(b, CX - .15 + k * .1, CZ + .05, k, .52);
    busy.push({ x: CX, z: CZ, r: .55 }, { x: CX - .3, z: CZ, r: .3 }, { x: CX + .3, z: CZ, r: .3 });
    // el laberinto de cuartos de muros gruesos alrededor
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = -1.2 + i * .28, z = .15 + j * .26; if (Math.hypot(x, z - .3) > 1.15 || hits(busy, x, z, -.1) || r() < .2) continue; const h = .12 + r() * .06; muro(x, z - .13, .3, .04, h, (i + j) % 2 === 0); muro(x - .14, z, .04, .28, h, false); busy.push({ x, z, r: .14 }); }
    // los corrales de guacamaya con sus nidos de adobe y las guacamayas rojas
    for (const [x, z] of [[1.05, -.55], [1.2, -.3], [1.05, -.05]]) { b.shape('box', V(x, T, z), V(.14, .12, .14), C(AD[1])); b.shape('cyl12', V(x, T + .06, z + .071), V(.028, .004, .028), C(OSCURO), { rot: E(Math.PI / 2, 0, 0) }); b.shape('cyl12', V(x, T + .12, z), V(.04, .02, .04), C(AD[3])); b.shape('oct1', V(x, T + .16, z), V(.018, .022, .036), C('#d8302a')); b.shape('box', V(x, T + .15, z - .04), V(.01, .008, .05), C('#2fa3d9')); busy.push({ x, z, r: .1 }); }
    for (let i = 0; i < 4; i++) volando(b, .9 + r() * .5, T + .35 + r() * .2, -.5 + r() * .5, r() * 6, '#d8302a', 1.2);
    // el juego de pelota en I y el montículo de la cruz
    { const x = .55, z = 1.1; b.shape('box', V(x, T + .002, z), V(.6, .006, .14), C('#c8a878')); for (const sd of [-1, 1]) { b.shape('box', V(x, T, z + sd * .11), V(.5, .09, .06), C(AD[0])); b.shape('box', V(x + sd * .33, T, z), V(.08, .07, .36), C(AD[2])); } busy.push({ x, z, r: .38 }); }
    { const x = -1.05, z = 1.0; for (let i = 0; i < 3; i++) b.shape('box', V(x, T + i * .06, z), V(.4 - i * .12, .06, .4 - i * .12), C(AD[i % 3])); for (const [u, v] of [[0, .22], [.22, 0], [0, -.22], [-.22, 0]]) b.shape('box', V(x + u, T, z + v), V(.08, .04, .08), C(AD[1])); busy.push({ x, z, r: .3 }); }
    // el museo bajo y los visitantes con el guía
    { const x = 1.5, z = .7; b.shape('box', V(x, T, z), V(.4, .14, .26), C('#d8c4a0')); b.shape('box', V(x, T + .14, z), V(.44, .015, .3), C('#8a7a62')); busy.push({ x, z, r: .26 }); }
    gente(b, r, 18, () => { const x = -1.2 + r() * 2.4, z = -.2 + r() * 1.5; return hits(busy, x, z, -.02) || Math.hypot(x, z) > 1.4 ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.hypot(x, z) > 1.4 && !hits(busy, x, z, .03), { at, keep: .6 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cuarenta Casas =====================
  // La cueva manda (rehecha 10 dic): la pared altísima de la barranca que sube en terrazas de capas rojizas y, a
  // media altura, la gran oquedad en arco donde están colgadas las casas de adobe de dos pisos con sus puertas en T
  // y sus vigas; la escalera de palo larga que sube hasta ellas con los visitantes; abajo, el arroyo con su vereda
  // y el bosque de pinos y encinos.
  function cuarenta7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14040);
    const W = cunas(FLOWER7, lado(FLOWER7, BOSQUE, () => 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => BOSQUE(k)), 14040, W.piso);
    const busy = [], AD = ['#c8a07a', '#bc9470', '#d4ac86'];
    // la pared de la barranca en terrazas de capas rojizas, más alta al fondo, con la cueva en arco
    const ZW = z => z < -.35, HMAX = 1.25, CY = .42, CH = .38, CX0 = -.8, CX1 = .7, CZ = -.55;
    const hpared = (x, z) => z > -.35 ? 0 : Math.min(HMAX, (-.35 - z) * 1.6 + .5);
    for (const [x, z] of puntos(.18, r)) { if (!ZW(z)) continue; const h = hpared(x, z), cueva = x > CX0 && x < CX1 && z > CZ - .4;
      if (cueva) { b.shape('box', V(x, T - .02, z), V(.19, CY + .02, .17), C(CAPAS[Math.floor(r() * 5)])); const top = Math.max(h, CY + CH + .1); b.shape('box', V(x, T + CY + CH, z), V(.19, top - CY - CH, .17), C(CAPAS[Math.floor(r() * 5)])); if (z < CZ - .25) b.shape('box', V(x, T + CY, z), V(.19, CH, .17), C('#4a3a30')); }
      else { b.shape('box', V(x, T - .02, z), V(.19, h + .02, .17), C(CAPAS[Math.floor(h * 6) % 5])); }
      b.shape('box', V(x, T + Math.max(h, cueva ? CY + CH + .1 : h), z), V(.18, .012, .16), C('#7a8a50')); busy.push({ x, z, r: .12 }); }
    for (let x = CX0; x <= CX1; x += .12) { const a = Math.PI * (x - CX0) / (CX1 - CX0); b.shape('box', V(x, T + CY + CH - .02 + Math.sin(a) * .06, CZ - .1), V(.13, .05, .12), C(CAPAS[2])); }
    // las casas de adobe colgadas en la cueva, de dos pisos, con puertas en T y vigas
    for (let k = 0; k < 6; k++) { const x = CX0 + .15 + k * .25, z = CZ - .32, h = .14 + (k % 2) * .1; b.shape('box', V(x, T + CY, z), V(.2, h, .2), C(AD[k % 3])); b.shape('box', V(x, T + CY + .02, z + .101), V(.035, .07, .004), C(OSCURO)); b.shape('box', V(x, T + CY + .09, z + .101), V(.08, .03, .004), C(OSCURO)); for (let j = 0; j < 3; j++) b.shape('box', V(x - .06 + j * .06, T + CY + h - .01, z + .11), V(.012, .012, .05), C('#6a4a30')); }
    for (let k = 0; k < 5; k++) person(b, CX0 + .2 + k * .3, CZ - .12, k, CY);
    // la escalera de palo larga que sube a la cueva con los visitantes
    const LX = CX1 - .1, L0 = -.1; for (let k = 0; k < 10; k++) b.shape('box', V(LX, T + k * CY / 10, L0 - k * .04), V(.09, .012, .02), C('#8a6a48')); for (const sd of [-1, 1]) bar(b, V(LX + sd * .045, T, L0), V(LX + sd * .045, T + CY + .05, L0 - .42), .007, '#7a5a3a');
    for (let k = 0; k < 3; k++) person(b, LX, L0 - .1 - k * .12, k + 2, .1 + k * .1);
    busy.push({ x: LX, z: L0 - .2, r: .1 });
    // el arroyo con su vereda y el bosque de pinos y encinos
    for (let x = -2.4; x < 2.4; x += .12) { const z = .55 + Math.sin(x * 1.4) * .12; if (inF(x, z, .02)) b.shape('box', V(x, T + .003, z), V(.13, .005, .12), C('#5aa0a0')); busy.push({ x, z, r: .07 }); }
    const VE = []; for (let i = 0; i <= 10; i++) { const t = i / 10; VE.push([LX + .1 + t * .9 + Math.sin(t * 6) * .2, L0 + .15 + t * 1.8]); }
    for (let i = 0; i < VE.length - 1; i++) { const [x0, z0] = VE[i], [x1, z1] = VE[i + 1]; if (!inF(x0, z0, .02)) continue; b.shape('box', V((x0 + x1) / 2, T + .002, (z0 + z1) / 2), V(.07, .008, Math.hypot(x1 - x0, z1 - z0) + .02), C('#c8b08a'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); busy.push({ x: x0, z: z0, r: .07 }); if (i % 3 === 1) person(b, x0, z0, i); }
    for (const [x, z] of puntos(.27, r)) { const h = hpared(x, z); if (!ZW(z) || r() < .4 || (x > CX0 - .1 && x < CX1 + .1 && z > -1.2)) continue; fir(b, x, T + Math.max(h, 0), z, 1.4, r); }
    orilla(b, r, busy, (x, z) => z > -.3 && !hits(busy, x, z, .03), { at, keep: .7, step: .25 });
    g.add(mesh(b));
    return g;
  }

  // torre barroca de cantera de la catedral de Chihuahua: cuerpos que se angostan con columnas y remate
  const torreCant = (b, x, z, { y = T, w = .2, h1 = .52, n = 3 } = {}) => {
    b.shape('box', V(x, y, z), V(w, h1, w), C(CANT[0])); b.shape('box', V(x, y + h1, z), V(w + .03, .022, w + .03), C(CANT[3]));
    let yy = y + h1 + .022, ww = w * .86;
    for (let k = 0; k < n; k++) { b.shape('box', V(x, yy, z), V(ww, .17, ww), C(CANT[k % 2 ? 2 : 0])); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(x + u * (ww / 2 + .002), yy + .035, z + v * (ww / 2 + .002)), V(v ? ww * .42 : .004, .1, u ? ww * .42 : .004), C(OSCURO)); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(x + u * ww / 2, yy, z + v * ww / 2), V(.013, .17, .013), C(CANT[3])); b.shape('box', V(x, yy + .17, z), V(ww + .02, .02, ww + .02), C(CANT[3])); yy += .19; ww *= .8; }
    b.shape('ico1', V(x, yy, z), V(ww * .6, ww * .75, ww * .6), C(CANT[1])); b.shape('box', V(x, yy + ww * .7, z), V(.006, .06, .006), C('#3a3a3a')); b.shape('box', V(x, yy + ww * .7 + .04, z), V(.03, .006, .006), C('#3a3a3a'));
  };

  // ===================== Catedral de Chihuahua =====================
  // La catedral manda: la fachada barroca de cantera rosada con la portada labrada de tres cuerpos y sus apóstoles,
  // y las dos torres altas gemelas de tres cuerpos; la cúpula detrás; enfrente, la Plaza de Armas con su kiosko de
  // hierro, la fuente, los árboles y las palomas; la gente, los boleros y el globero.
  function catedral7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14050);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 14050, W.piso);
    const busy = [];
    const CX = 0, CZ = -1.15, FZ = CZ + .38;
    b.shape('box', V(CX, T, CZ - .12), V(.56, .36, .82), C(CANT[1])); b.shape('box', V(CX, T + .36, CZ - .12), V(.58, .022, .84), C(CANT[3]));
    b.shape('cyl12', V(CX, T + .38, CZ - .3), V(.17, .12, .17), C(CANT[0])); b.shape('ico1', V(CX, T + .5, CZ - .3), V(.17, .19, .17), C('#d8c098')); b.shape('box', V(CX, T + .68, CZ - .3), V(.006, .07, .006), C('#3a3a3a'));
    b.shape('box', V(CX, T, FZ), V(.4, .5, .08), C(CANT[0])); b.shape('cone4', V(CX, T + .5, FZ), V(.22, .12, .05), C(CANT[0]), { rot: E(0, .785, 0) });
    for (let p = 0; p < 3; p++) for (const sd of [-1, 1]) { const y = T + .02 + p * .16; b.shape('cyl6', V(CX + sd * .13, y, FZ + .05), V(.014, .14, .014), C(CANT[3])); person(b, CX + sd * .07, FZ + .045, 6, y - T + .02); }
    b.shape('box', V(CX, T, FZ + .042), V(.1, .17, .006), C('#5a3a22')); b.shape('cyl12', V(CX, T + .17, FZ + .042), V(.05, .006, .05), C('#5a3a22'), { rot: E(Math.PI / 2, 0, 0) });
    for (const sd of [-1, 1]) torreCant(b, CX + sd * .3, FZ - .04, { w: .2, h1: .52, n: 3 });
    busy.push({ x: CX, z: CZ, r: .62 });
    // la Plaza de Armas: el kiosko, la fuente, los árboles y las bancas
    b.shape('box', V(0, T + .002, .5), V(2.0, .008, 1.5), C('#e8dcc4'));
    kiosko(b, 0, .65, 1.0, '#3a6a5a'); busy.push({ x: 0, z: .65, r: .3 });
    for (const x of [-.6, .6]) { fuente(b, x, .2, .55, CANT[2], CANT[1]); busy.push({ x, z: .2, r: .15 }); }
    for (const [x, z] of [[-.8, .65], [.8, .65], [-.75, 1.1], [.75, 1.1], [-.4, 1.2], [.4, 1.2]]) { parkTree(b, x, z, 1.05, r); busy.push({ x, z, r: .14 }); }
    for (const [x, z, a] of [[-.4, .65, 1.57], [.4, .65, -1.57]]) banca(b, x, z, a);
    gente(b, r, 32, () => { const x = (r() - .5) * 1.9, z = -.6 + r() * 1.8; return hits(busy, x, z, -.02) ? null : [x, z]; });
    globero(b, r, .35, .15);
    for (let k = 0; k < 12; k++) { const x = -.2 + r() * .4, z = -.3 + r() * .3; b.shape('oct1', V(x, T + .012, z), V(.012, .01, .016), C(['#8a8a90', '#a0a0a8', '#f2f2f2'][k % 3]), { rot: E(0, r() * 6, 0) }); }
    // las casonas de cantera alrededor
    grove(b, r, busy, { step: .32, keep: .75, m: .1, test: (x, z) => !hits(busy, x, z, .05) && (Math.abs(x) > 1.05 || z > 1.35 || z < -1.5), plant: (x, z) => { if (r() < .7 && mancha(x, z) > .3) casaAdobe(b, r, x, z, Math.atan2(-x, -z + .5), { w: .3, d: .22, h: .22, col: CANT[Math.floor(r() * 4)] }); else tree(b, x, T, z, 1.9, r, '#6a8a48'); busy.push({ x, z, r: .16 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Quinta Gameros =====================
  // La mansión manda: la casa art nouveau de cantera clara de dos pisos con sus mansardas de lámina verde, sus
  // torrecitas redondas, sus balcones curvos de hierro y la escalinata de la entrada; el jardín con la reja de
  // hierro, las fuentes, los macizos de flores y los senderos; los visitantes del museo; los árboles de la calle.
  function gameros7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14060);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, (x, z) => Math.hypot(x, z + .2) < 1.35 ? 'grass' : 'town')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 14060, W.piso);
    const busy = [], PI = '#ece2cc', PI2 = '#d8ccb0', MANS = '#5a8a7a';
    // la mansión: dos pisos, mansardas verdes, torrecitas redondas y balcones curvos
    const MX = 0, MZ = -.65, MW = .95, MD = .5;
    b.shape('box', V(MX, T, MZ), V(MW, .44, MD), C(PI)); b.shape('box', V(MX, T + .2, MZ), V(MW + .02, .02, MD + .02), C(PI2)); b.shape('box', V(MX, T + .44, MZ), V(MW + .04, .025, MD + .04), C(PI2));
    b.shape('box', V(MX, T + .465, MZ), V(MW - .08, .14, MD - .08), C(MANS)); b.shape('box', V(MX, T + .6, MZ), V(MW - .22, .04, MD - .22), C('#4a7a6a'));
    for (let k = 0; k < 4; k++) { const x = MX - .32 + k * .21; b.shape('box', V(x, T + .48, MZ + MD / 2 - .03), V(.07, .1, .06), C(PI)); b.shape('cone4', V(x, T + .58, MZ + MD / 2 - .03), V(.05, .05, .05), C(MANS), { rot: E(0, .785, 0) }); }
    for (const sd of [-1, 1]) { const x = MX + sd * (MW / 2 - .02), z = MZ + MD / 2 - .02; b.shape('cyl12', V(x, T, z), V(.11, .52, .11), C(PI)); b.shape('cone8', V(x, T + .52, z), V(.13, .22, .13), C(MANS)); b.shape('box', V(x, T + .74, z), V(.006, .06, .006), C('#3a3a3a')); for (let p = 0; p < 2; p++) b.shape('box', V(x, T + .08 + p * .2, z + .111), V(.05, .1, .004), C('#4a5a6a')); }
    for (let p = 0; p < 2; p++) for (let k = 0; k < 6; k++) { const x = MX - .3 + k * .12; b.shape('box', V(x, T + .05 + p * .21, MZ + MD / 2 + .002), V(.06, .12, .004), C(p ? '#4a5a6a' : '#5a3a22')); b.shape('cyl12', V(x, T + .17 + p * .21, MZ + MD / 2 + .002), V(.03, .004, .03), C(PI2), { rot: E(Math.PI / 2, 0, 0) }); }
    b.shape('cyl12', V(MX, T + .2, MZ + MD / 2), V(.2, .02, .08), C(PI2)); for (let k = 0; k < 9; k++) { const a = Math.PI * k / 8; b.shape('box', V(MX + Math.cos(a) * .19, T + .24, MZ + MD / 2 + Math.sin(a) * .07), V(.006, .05, .006), C('#2a2e36')); }
    for (let k = 0; k < 5; k++) b.shape('box', V(MX, T + k * .02, MZ + MD / 2 + .08 + (4 - k) * .035), V(.3 - k * .02, .02, .04), C(PI2));
    busy.push({ x: MX, z: MZ, r: .55 }, { x: MX - .4, z: MZ, r: .3 }, { x: MX + .4, z: MZ, r: .3 });
    // el jardín: senderos, fuentes, macizos de flores y la reja de hierro
    strip(b, MX, MZ + .45, MX, 1.3, .14, '#e2d6c0', T + .003); busyLine(busy, MX, MZ + .45, MX, 1.3, .08);
    for (const sd of [-1, 1]) { fuente(b, MX + sd * .55, .35, .55, PI, PI2); busy.push({ x: MX + sd * .55, z: .35, r: .15 }); }
    for (const [x, z] of [[-.35, .1], [.35, .1], [-.35, .75], [.35, .75], [-.85, .85], [.85, .85]]) { b.shape('cyl12', V(x, T, z), V(.14, .03, .1), C('#6a9a4a')); for (let k = 0; k < 6; k++) b.shape('ico0', V(x + (r() - .5) * .2, T + .04, z + (r() - .5) * .14), V(.022, .02, .022), C(['#e84a8a', '#f2c230', '#e8433a', '#c8b4e0'][k % 4])); busy.push({ x, z, r: .14 }); }
    for (let a = 0; a < 6.283; a += .12) { const x = Math.cos(a) * 1.3, z = -.2 + Math.sin(a) * 1.2; if (!inF(x, z, .02) || (Math.abs(x) < .12 && z > 0)) continue; b.shape('box', V(x, T, z), V(.006, .1, .006), C('#2a2e36')); }
    // los visitantes del museo
    gente(b, r, 18, () => { const x = (r() - .5) * 1.8, z = -.2 + r() * 1.4; return hits(busy, x, z, -.03) || Math.hypot(x, z + .2) > 1.25 ? null : [x, z]; });
    // los árboles de la calle y las casas de alrededor
    orilla(b, r, busy, (x, z) => Math.hypot(x, z + .2) > 1.4 && !hits(busy, x, z, .03), { at, keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // duna de arena: lomo alargado con su cresta
  const duna = (b, x, z, rx, rz, h, a, col, col2) => { b.shape('ico2', V(x, T - .02, z), V(rx, h, rz), C(col), { rot: E(0, a, 0) }); b.shape('ico2', V(x + Math.cos(a) * rx * .15, T - .02 + h * .25, z - Math.sin(a) * rx * .15), V(rx * .7, h * .78, rz * .45), C(col2), { rot: E(0, a, 0) }); };

  // ===================== Médanos de Samalayuca =====================
  // Las dunas mandan: los médanos altos de arena fina y clara que ondulan sin fin con sus crestas afiladas y sus
  // rizos; los que bajan deslizándose en tabla, los que suben con la tabla al hombro, las cuatrimotos con sus
  // huellas; el camión de los visitantes y el toldo; los pocos arbustos del desierto en la orilla.
  function samalayuca7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14070);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 14070, W.piso);
    const busy = [];
    const DUN = [[-.6, -.9, 1.2, .55, .55, .3], [.9, -.7, 1.0, .5, .48, -.2], [-.1, .35, 1.2, .55, .5, -.1], [1.4, .6, .65, .4, .32, .5], [-1.5, .4, .6, .42, .3, -.4], [.4, 1.6, .8, .4, .3, .1]];
    for (const [x, z, rx, rz, h, a] of DUN) { if (!inF(x, z, -.3)) continue; duna(b, x, z, rx, rz, h, a, '#ecd4a0', '#f4e0b0'); busy.push({ x, z, r: Math.min(rx, rz) }); }
    const hy = (x, z) => { let m = 0; for (const [dx, dz, rx, rz, h, a] of DUN) { const u = (x - dx) * Math.cos(a) - (z - dz) * Math.sin(a), v = (x - dx) * Math.sin(a) + (z - dz) * Math.cos(a), d = Math.hypot(u / rx, v / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
    // los rizos de la arena
    for (const [x, z] of puntos(.2, r)) { const h = hy(x, z); if (h < .05 || r() < .5) continue; b.shape('box', V(x, T + h - .018, z), V(.14, .006, .012), C('#d8bc88'), { rot: E(0, .3, 0) }); }
    // los que bajan en tabla y los que suben con la tabla al hombro
    for (const [x, z] of [[-.4, -.6], [.6, -.45], [.15, .2], [-.5, .3]]) { const y = T + hy(x, z) - .01; b.shape('box', V(x, y + .005, z), V(.03, .006, .1), C(COLOR[Math.floor(r() * 6)]), { rot: E(.3, 0, 0) }); person(b, x, z, Math.floor(r() * 6), y - T + .01); }
    for (let k = 0; k < 4; k++) { const x = -.9 + k * .1, z = -.4 + k * .08, y = T + hy(x, z) - .01; person(b, x, z, k, y - T); b.shape('box', V(x + .02, y + .05, z), V(.025, .1, .006), C(COLOR[k]), { rot: E(0, 0, .3) }); }
    // las cuatrimotos con sus huellas
    for (let s = 0; s < 2; s++) for (let k = 0; k < 14; k++) { const t = k / 13, x = -1.5 + t * 3, z = .9 + Math.sin(t * 4 + s) * .4 - s * .3; if (!inF(x, z, .05)) continue; b.shape('box', V(x, T + hy(x, z) - .012, z), V(.13, .006, .02), C('#c8a870'), { rot: E(0, -Math.atan(Math.cos(t * 4 + s) * 1.6 / 3), 0) }); }
    for (const [x, z, a, col] of [[.6, .9, .5, '#e8433a'], [-.8, 1.15, 2.5, '#2fa3d9']]) { const y = T + hy(x, z) - .01; b.shape('box', V(x, y + .025, z), V(.05, .03, .09), C(col), { rot: E(0, a, 0) }); for (const [u, v] of [[-.03, -.035], [.03, -.035], [-.03, .035], [.03, .035]]) b.shape('cyl12', V(x + Math.cos(a) * u + Math.sin(a) * v, y + .015, z - Math.sin(a) * u + Math.cos(a) * v), V(.016, .012, .016), C('#2a2a2a'), { rot: E(0, a, Math.PI / 2) }); person(b, x, z, 4, y - T + .03); }
    // el camión de los visitantes y el toldo
    { const x = 1.6, z = -.2; b.shape('box', V(x, T + .04, z), V(.14, .13, .38), C('#f2c230')); for (let k = 0; k < 4; k++) b.shape('box', V(x - .071, T + .12, z - .12 + k * .08), V(.004, .04, .05), C('#c8dce4')); for (const [dx, dz] of [[-.4, -.1], [-.2, -.1], [-.4, .12], [-.2, .12]]) b.shape('box', V(x + dx, T, z + dz), V(.008, .16, .008), C('#d8d0c0')); b.shape('box', V(x - .3, T + .16, z), V(.26, .008, .28), C('#e8433a')); for (let k = 0; k < 3; k++) person(b, x - .36 + k * .06, z, k); busy.push({ x: x - .15, z, r: .28 }); }
    orilla(b, r, busy, (x, z) => hy(x, z) < .03 && !hits(busy, x, z, .04), { at, keep: .4 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Valle de los Monjes =====================
  // Las rocas mandan: las torres de roca altas y redondeadas, de pie como monjes encapuchados, en grupo en medio del
  // valle de pinos; sus capas y sus grietas; los visitantes caminando entre ellas, el guía rarámuri, los caballos;
  // el pinar alrededor y los peñascos sueltos.
  function monjes7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14080);
    const W = cunas(FLOWER7, lado(FLOWER7, BOSQUE, (x, z) => Math.hypot(x, z) < 1.4 ? 'grass' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => BOSQUE(k)), 14080, W.piso);
    const busy = [], RM = ['#c8b494', '#bca888', '#d4c0a0', '#b09c7e'];
    // las torres de roca como monjes encapuchados: cuerpo alto, hombros y capucha redondeada
    const monje = (x, z, h, w) => { b.shape('cyl12', V(x, T - .02, z), V(w * 1.1, h * .3, w), C(RM[0])); b.shape('cyl12', V(x, T + h * .28, z), V(w * .9, h * .45, w * .85), C(RM[Math.floor(r() * 4)])); b.shape('ico2', V(x, T + h * .72, z), V(w * .78, h * .3, w * .72), C(RM[2])); for (let k = 0; k < 3; k++) b.shape('cyl12', V(x, T + h * (.2 + k * .2), z), V(w * (1.0 - k * .07), .012, w * (.95 - k * .07)), C(RM[3])); busy.push({ x, z, r: w + .06 }); };
    for (const [x, z, h, w] of [[-.4, -.5, 1.1, .17], [-.05, -.75, .9, .15], [.35, -.4, 1.2, .18], [.7, -.85, .8, .14], [-.8, -.1, .85, .15], [.15, .15, .7, .13], [-.35, .45, .6, .12], [.9, .1, .95, .16], [-1.1, -.75, .7, .13], [.55, .6, .55, .11]]) monje(x, z, h, w);
    // los peñascos sueltos
    for (let k = 0; k < 10; k++) { const x = -1.3 + r() * 2.6, z = -1.2 + r() * 2.4; if (hits(busy, x, z, .05) || Math.hypot(x, z) > 1.3) continue; b.shape('ico1', V(x, T - .01, z), V(.08 + r() * .05, .06, .07), C(RM[Math.floor(r() * 4)])); busy.push({ x, z, r: .1 }); }
    // los visitantes, el guía rarámuri y los caballos
    gente(b, r, 14, () => { const x = -1.2 + r() * 2.4, z = -.8 + r() * 1.8; return hits(busy, x, z, -.02) || Math.hypot(x, z) > 1.3 ? null : [x, z]; });
    raramuri(b, -.1, .85, 2, 0, false);
    const caballo = (x, z, a, col) => { const s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x, T + .05, z), V(.035, .035, .1), C(col), { rot: E(0, a, 0) }); for (const [u, v] of [[-.012, -.035], [.012, -.035], [-.012, .035], [.012, .035]]) b.shape('box', V(x + c * u + s * v, T, z - s * u + c * v), V(.008, .05, .008), C(col)); b.shape('box', V(x + s * .06, T + .09, z + c * .06), V(.02, .05, .025), C(col), { rot: E(.5, a, 0) }); person(b, x, z, Math.floor(r() * 6), .065); };
    caballo(1.05, .65, -1.2, '#8a5a3a'); caballo(1.2, .4, -1.0, '#5a3a2a');
    // el pinar alrededor
    orilla(b, r, busy, (x, z) => Math.hypot(x, z) > 1.25 && !hits(busy, x, z, .03), { at, keep: .8, step: .25 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Lago de Arareko =====================
  // Las rocas mandan (rehecho 10 dic): las rocas gigantes y redondas de la orilla del lago, unas como hongos con su
  // sombrero, otras como domos lisos y bolas apiladas, y el islote de roca en medio del agua azul oscura; las
  // lanchas de remo y el embarcadero; las casitas de troncos de los rarámuri con sus artesanías en la orilla; el
  // pinar alto alrededor.
  function arareko7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14090);
    const orZ = x => -.5 + Math.sin(x * 1.2) * .2 - x * .1;
    const W = cunas(FLOWER7, lado(FLOWER7, ARAREKO, (x, z) => z > orZ(x) ? 'water' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => ARAREKO(k)), 14090, W.piso);
    const busy = [], agua = (x, z) => z > orZ(x) + .08, RM = ['#c8b8a0', '#bcac94', '#d4c4ac', '#b0a088'];
    for (const [x, z] of puntos(.3, r)) if (agua(x, z) && r() < .55) b.shape('cyl6', V(x, YW + .003, z), V(.2, .003, .15), C(['#3a6a8a', '#2f5f80', '#4a7a98'][Math.floor(r() * 3)]));
    // las rocas gigantes de la orilla: hongos con su sombrero, domos lisos y bolas apiladas
    const hongo = (x, z, h, w) => { b.shape('cyl12', V(x, T - .02, z), V(w * .45, h, w * .4), C(RM[1])); b.shape('ico2', V(x, T + h - .02, z), V(w, w * .45, w * .9), C(RM[0])); busy.push({ x, z, r: w }); };
    const domo = (x, z, h, w) => { b.shape('ico2', V(x, T - .03, z), V(w, h, w * .85), C(RM[Math.floor(r() * 4)])); busy.push({ x, z, r: w }); };
    const bolas = (x, z, s) => { b.shape('ico2', V(x, T - .02, z), V(.2 * s, .16 * s, .18 * s), C(RM[2])); b.shape('ico2', V(x + .04 * s, T + .2 * s, z), V(.14 * s, .12 * s, .13 * s), C(RM[0])); b.shape('ico2', V(x - .02 * s, T + .36 * s, z), V(.09 * s, .08 * s, .08 * s), C(RM[3])); busy.push({ x, z, r: .2 * s }); };
    hongo(-1.25, -.95, .32, .3); hongo(.85, -1.15, .26, .26); domo(-.4, -1.15, .45, .45); domo(1.6, -.55, .35, .35); bolas(-1.75, -.1, 1.3); bolas(.3, -.85, 1.0); hongo(-2.0, .9, .22, .22);
    // el islote de roca en medio del lago con sus pinos
    { const x = .2, z = .7; b.shape('ico2', V(x, YW - .03, z), V(.38, .26, .3), C(RM[1])); b.shape('ico2', V(x + .12, YW + .05, z - .05), V(.2, .2, .17), C(RM[0])); for (let k = 0; k < 4; k++) fir(b, x - .15 + k * .1, YW + .18 - Math.abs(k - 1.5) * .04, z - .05 + (k % 2) * .08, 1.2, r); busy.push({ x, z, r: .42 }); }
    // rocas redondas sueltas en la orilla y metidas en el agua
    for (let x = -2.3; x < 2.3; x += .25) { const z = orZ(x) + (r() - .5) * .2; if (!inF(x, z, .02) || hits(busy, x, z) || r() < .35) continue; b.shape('ico2', V(x, YW - .03, z), V(.1 + r() * .08, .08 + r() * .05, .09 + r() * .06), C(RM[Math.floor(r() * 4)])); busy.push({ x, z, r: .12 }); }
    // el embarcadero y las lanchas de remo
    const EX = -.6, EZ = orZ(-.6); for (let k = 0; k < 5; k++) b.shape('box', V(EX, YW + .04, EZ + .05 + k * .1), V(.12, .015, .1), C('#a88158')); for (let k = 0; k < 3; k++) for (const sd of [-1, 1]) b.shape('cyl6', V(EX + sd * .055, YW - .02, EZ + .1 + k * .15), V(.008, .07, .008), C('#6e5238'));
    const remo = (x, z, a, col, n = 0) => { b.shape('box', V(x, YW + .006, z), V(.05, .022, .15), C(col), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .016, z), V(.04, .006, .12), C('#a88158'), { rot: E(0, a, 0) }); for (let k = 0; k < n; k++) person(b, x + Math.sin(a) * (k - .5) * .05, z + Math.cos(a) * (k - .5) * .05, k + 2, YW - T); };
    for (let k = 0; k < 3; k++) remo(EX + .15 + k * .07, EZ + .25, 0, ['#e8433a', '#2fa3d9', '#5aa860'][k]);
    for (const [x, z, a, n] of [[-1.0, .5, .9, 2], [1.0, .5, 2.1, 1], [-.5, 1.4, .3, 2], [1.2, 1.3, 1.4, 2]]) if (agua(x, z) && inF(x, z, .12) && !hits(busy, x, z)) remo(x, z, a, COLOR[Math.floor(r() * 6)], n);
    busyLine(busy, EX, EZ, EX, EZ + .5, .1);
    // las casitas de troncos y las artesanas rarámuri en la orilla
    for (const [x, z] of [[-1.3, -.55], [1.25, -.95]]) { if (!inF(x, z, .15) || hits(busy, x, z)) continue; b.shape('box', V(x, T, z), V(.22, .12, .17), C('#8a6a48')); for (let k = 0; k < 4; k++) b.shape('box', V(x, T + .02 + k * .028, z + .086), V(.22, .012, .004), C('#6a4a30')); b.gable(x, T + .12, z, .25, .2, .08, C('#7a7064'), 0); busy.push({ x, z, r: .15 }); }
    for (let k = 0; k < 4; k++) { const x = -.25 + k * .15, z = orZ(-.25 + k * .15) - .22; if (hits(busy, x, z, -.05)) continue; raramuri(b, x, z, k); b.shape('box', V(x + .05, T, z), V(.08, .006, .06), C(RARA[(k + 2) % 7])); }
    // el pinar alto alrededor
    orilla(b, r, busy, (x, z) => !agua(x, z) && z < orZ(x) - .15 && !hits(busy, x, z, .03), { at, keep: .75, step: .25 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Misión de Cusárare =====================
  // La misión manda (rehecha 10 dic): la iglesia jesuita de adobe blanco, alta y larga, con su techo de dos aguas, la
  // portada con su arco, el coro con su balcón de madera y la espadaña con dos campanas; el atrio grande cercado de
  // piedra con su portón de arco y la cruz; la fiesta rarámuri en el atrio con los danzantes y los violines; a un
  // lado, la cascada de Cusárare que cae entre las rocas a su poza; el pinar alrededor.
  function cusarare7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14100);
    const W = cunas(FLOWER7, lado(FLOWER7, BOSQUE, (x, z) => Math.hypot(x + .2, z) < 1.3 ? 'grass' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => BOSQUE(k)), 14100, W.piso);
    const busy = [];
    // la iglesia alta de adobe blanco con techo de dos aguas, el coro con su balcón y la espadaña de dos campanas
    const IX = -.35, IZ = -.65, IL = 1.15, IW = .44, IH = .38;
    b.shape('box', V(IX, T, IZ), V(IW, IH, IL), C('#f2ece0')); b.gable(IX, T + IH, IZ, IW + .06, IL + .04, .22, C('#8a8478'), 0);
    for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { b.shape('box', V(IX + sd * (IW / 2 + .002), T + .18, IZ - .4 + k * .27), V(.004, .1, .05), C('#4a3a2a')); b.shape('box', V(IX + sd * (IW / 2 + .03), T, IZ - .52 + k * .35), V(.06, IH * .6, .07), C('#e8e0d0')); }
    const FZ = IZ + IL / 2; b.shape('box', V(IX, T, FZ), V(IW + .06, IH + .12, .06), C('#f6f2e8'));
    b.shape('box', V(IX, T, FZ + .032), V(.12, .2, .004), C('#5a3a22')); b.shape('cyl12', V(IX, T + .2, FZ + .032), V(.06, .004, .06), C('#5a3a22'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(IX, T + .32, FZ + .06), V(.24, .015, .08), C('#8a6a48')); for (let k = 0; k < 6; k++) b.shape('box', V(IX - .1 + k * .04, T + .34, FZ + .1), V(.006, .05, .006), C('#7a5a3a')); b.shape('box', V(IX, T + .38, FZ + .1), V(.24, .008, .008), C('#7a5a3a'));
    b.shape('box', V(IX, T + IH + .12, FZ), V(.26, .18, .06), C('#f6f2e8')); for (const sd of [-1, 1]) { b.shape('box', V(IX + sd * .065, T + IH + .17, FZ), V(.06, .08, .062), C(OSCURO)); b.shape('cone8', V(IX + sd * .065, T + IH + .18, FZ), V(.022, .05, .022), C('#b08a3a')); } b.shape('cone4', V(IX, T + IH + .3, FZ), V(.1, .1, .04), C('#f6f2e8'), { rot: E(0, .785, 0) }); b.shape('box', V(IX, T + IH + .4, FZ), V(.006, .06, .006), C('#3a3a3a')); b.shape('box', V(IX, T + IH + .43, FZ), V(.03, .006, .006), C('#3a3a3a'));
    busy.push({ x: IX, z: IZ, r: .62 });
    // el atrio grande cercado de piedra con su portón de arco y la cruz
    const AZ = FZ + .55;
    for (let a = 0; a < 6.283; a += .16) { const x = IX + Math.cos(a) * .7, z = AZ + Math.sin(a) * .45; if (Math.sin(a) < -.85 || (Math.sin(a) > .9)) continue; b.shape('box', V(x, T, z), V(.09, .08, .07), C(ROCA[Math.floor(r() * 4)]), { rot: E(0, -a, 0) }); }
    { const z = AZ + .45; for (const sd of [-1, 1]) b.shape('box', V(IX + sd * .12, T, z), V(.07, .2, .07), C(ROCA[1])); b.shape('cyl12', V(IX, T + .2, z), V(.13, .02, .04), C(ROCA[2]), { rot: E(Math.PI / 2, 0, 0) }); }
    b.shape('box', V(IX, T, AZ), V(.1, .06, .1), C(ROCA[1])); b.shape('box', V(IX, T + .06, AZ), V(.025, .24, .025), C('#8a6a48')); b.shape('box', V(IX, T + .23, AZ), V(.12, .025, .025), C('#8a6a48'));
    busy.push({ x: IX, z: AZ, r: .14 });
    // la fiesta rarámuri en el atrio: los danzantes en rueda y los violines
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283, x = IX + Math.cos(a) * .42, z = AZ + Math.sin(a) * .26; raramuri(b, x, z, k, 0, k % 2 === 0); if (k % 3 === 1) b.shape('box', V(x + .015, T + .045, z + .01), V(.02, .012, .03), C('#a8805a'), { rot: E(0, 0, .5) }); }
    // la cascada de Cusárare a un lado, que cae entre las rocas a su poza
    const WX = 1.25, WZ = -.3, WH = .62;
    for (let k = 0; k < 9; k++) { const a = k / 8 * Math.PI, x = WX + Math.cos(a) * .32, z = WZ - .1 - Math.sin(a) * .18; b.shape('box', V(x, T - .02, z), V(.16, WH + .02 - Math.abs(k - 4) * .02, .18), C(ROCA[k % 4])); b.shape('box', V(x, T + WH - Math.abs(k - 4) * .02, z), V(.15, .015, .17), C('#5a7a40')); }
    for (let k = 0; k < 5; k++) b.shape('box', V(WX - .06 + k * .03, YW, WZ + .04 + (k % 2) * .01), V(.028, T + WH - YW, .02), C(k % 2 ? '#f2f8fa' : '#e2eef2'));
    b.shape('cyl12', V(WX, YW + .004, WZ + .25), V(.24, .004, .18), C('#4fa89a')); for (let k = 0; k < 6; k++) { const a = k / 5 * Math.PI; b.shape('oct1', V(WX + Math.cos(a) * .12, YW + .025, WZ + .12 + Math.sin(a) * .06), V(.06, .03, .05), C('#fbfdfd')); }
    for (let x = WX; x > -2.4; x -= .12) { const z = WZ + .45 + (WX - x) * .32 + Math.sin(x * 2) * .05; if (!inF(x, z, .02) || hits(busy, x, z, -.05)) continue; b.shape('box', V(x, T + .003, z), V(.13, .005, .12), C('#5aa0a0')); }
    busy.push({ x: WX, z: WZ, r: .4 }, { x: WX, z: WZ + .25, r: .25 });
    for (let k = 0; k < 3; k++) person(b, WX - .3 + k * .07, WZ + .45, k);
    // el pinar alrededor
    orilla(b, r, busy, (x, z) => Math.hypot(x + .2, z) > 1.2 && !hits(busy, x, z, .03), { at, keep: .75, step: .25 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Batopilas =====================
  // El pueblo minero manda: en el fondo de la barranca, junto al río, el pueblito de casas de colores con su plaza,
  // la iglesia de cantera y las ruinas de la Hacienda San Miguel con sus arcos entre la buganvilia; los mangos y las
  // palmas del calor del fondo; el puente colgante sobre el río; las paredes de la barranca que suben en terrazas.
  function batopilas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14110);
    const rio = z => .55 + Math.sin(z * .8) * .2, W0 = .25;
    const W = cunas(FLOWER7, lado(FLOWER7, BARRANCA, (x, z) => Math.abs(x - rio(z)) < .38 ? 'water' : x < rio(z) && x > rio(z) - 1.3 ? 'town' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => BARRANCA(k)), 14110, W.piso);
    const busy = [];
    // las paredes de la barranca que suben en terrazas a los lados, dejando el fondo plano del pueblo
    const plano = (x, z) => x < rio(z) && x > rio(z) - 1.3;
    const hy = barranca(b, r, rio, { w0: W0, w1: 1.9, H: .85, N: 5, cut: (x, z) => plano(x, z) || (x > rio(z) && x < rio(z) + .5) });
    const hyp = (x, z) => plano(x, z) || (x > rio(z) && x < rio(z) + .5) ? 0 : hy(x, z);
    rioAgua(b, r, rio, W0);
    for (let z = -2.4; z < 2.4; z += .3) busy.push({ x: rio(z), z, r: .32 });
    // la iglesia de cantera y la plaza
    iglesia(b, -.35, -.6, { w: .26, l: .42, h: .22, col: '#d8c4a4', trim: '#bfa888', front: '#e2d0b2', dome: '#d8c098', roof: '#c8bca4', towers: 1, th: .52, tw: .1, r });
    busy.push({ x: -.35, z: -.6, r: .32 });
    const PX = -.3, PZ = .1; b.shape('box', V(PX, T + .002, PZ), V(.6, .008, .45), C('#e2d6be')); tree(b, PX, T, PZ, 2.2, r, '#4f7a3a'); for (const a of [0, 2.1, 4.2]) banca(b, PX + Math.cos(a) * .22, PZ + Math.sin(a) * .16, -a + 1.57);
    busy.push({ x: PX, z: PZ, r: .3 });
    gente(b, r, 10, () => { const x = PX + (r() - .5) * .6, z = PZ + (r() - .5) * .45; return hits(busy, x, z, -.2) ? null : [x, z]; });
    // las ruinas de la Hacienda San Miguel con sus arcos entre la buganvilia
    const HX = -.45, HZ = .95; for (let k = 0; k < 5; k++) { b.shape('box', V(HX - .3 + k * .15, T, HZ), V(.05, .26 - (k % 2) * .06, .08), C('#c8a888')); if (k < 4) { b.shape('cyl12', V(HX - .225 + k * .15, T + .2, HZ), V(.06, .004, .08), C('#c8a888'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('ico1', V(HX - .225 + k * .15, T + .26, HZ + .04), V(.05, .04, .04), C('#d8408a')); } }
    busy.push({ x: HX, z: HZ, r: .35 });
    // las casas de colores del pueblo, los mangos y las palmas
    grove(b, r, busy, { step: .26, keep: .8, m: .08, test: (x, z) => plano(x, z) && !hits(busy, x, z, .04), plant: (x, z) => { const u = r(); if (u < .5) casaAdobe(b, r, x, z, Math.atan2(PX - x, PZ - z), { col: ['#f2c230', '#e8846a', '#7fc4d4', '#f4b6c8', '#a6d8a0', '#fbfaf6'][Math.floor(r() * 6)] }); else if (u < .8) tree(b, x, T, z, 2.0, r, '#3f7a3a'); else palm(b, x, T, z, 1.4, r); busy.push({ x, z, r: .12 }); } });
    // el puente colgante sobre el río
    const QZ = -1.2, Q0 = rio(QZ) - .4, Q1 = rio(QZ) + .4, QY = T + .2;
    for (let i = 0; i <= 10; i++) { const t = i / 10, x = Q0 + (Q1 - Q0) * t; b.shape('box', V(x, QY - Math.sin(t * Math.PI) * .06, QZ), V(.09, .008, .1), C('#a88158')); }
    for (const x of [Q0, Q1]) for (const sd of [-1, 1]) b.shape('box', V(x, T, QZ + sd * .05), V(.016, .3, .016), C('#6e5238'));
    for (const sd of [-1, 1]) for (let i = 0; i < 10; i++) { const P = t => [Q0 + (Q1 - Q0) * t, QY + .1 - Math.sin(t * Math.PI) * .06, QZ + sd * .05]; const [x0, y0, z0] = P(i / 10), [x1, y1, z1] = P((i + 1) / 10); bar(b, V(x0, y0, z0), V(x1, y1, z1), .003, '#d8c8a0'); }
    person(b, (Q0 + Q1) / 2, QZ, 2, .15);
    // los árboles en las terrazas y el pinar arriba
    for (const [x, z] of puntos(.27, r)) { const h = hyp(x, z); if (h < .15 || r() < .35) continue; const y = T + h; if (h > .7) fir(b, x, y, z, 1.4, r); else tree(b, x, y, z, 1.5, r, '#6a7a48'); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Acueducto de Chihuahua =====================
  // Los arcos mandan: el viejo acueducto colonial de cantera que cruza la pieza de lado a lado por en medio de la
  // avenida, con su fila larga de arcos de medio punto, sus pilares y el canal arriba; los coches pasando por
  // debajo, los camellones con árboles, la gente caminando junto a los arcos; las casas de la ciudad alrededor.
  function acueducto7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14120);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 14120, W.piso);
    const busy = [];
    const A = .25, ca = Math.cos(A), sa = Math.sin(A), P = (u, v) => [u * ca - v * sa, u * sa + v * ca];
    // la avenida a los dos lados del acueducto, con el camellón
    for (let u = -2.5; u <= 2.5; u += .12) for (const v of [-.32, .32]) { const [x, z] = P(u, v); if (inF(x, z, .02)) b.shape('box', V(x, T + .002, z), V(.13, .008, .36), C('#8f8a80'), { rot: E(0, -A, 0) }); }
    for (let u = -2.5; u <= 2.5; u += .12) { const [x, z] = P(u, 0); if (inF(x, z, .02)) b.shape('box', V(x, T + .004, z), V(.13, .01, .22), C('#7ea65a'), { rot: E(0, -A, 0) }); }
    // el acueducto: los pilares, los arcos de medio punto y el canal arriba
    const AH = .42, SP = .3;
    for (let u = -2.4; u <= 2.4; u += SP) { const [x, z] = P(u, 0); if (!inF(x, z, .05)) continue; b.shape('box', V(x, T, z), V(.08, AH - .1, .12), C(CANT[Math.floor(r() * 4)]), { rot: E(0, -A, 0) });
      const [nx, nz] = P(u + SP, 0); if (!inF(nx, nz, .05)) continue; for (let j = 1; j < 8; j++) { const a = Math.PI * j / 8, [px, pz] = P(u + SP / 2 - Math.cos(a) * SP / 2, 0); b.shape('box', V(px, T + AH - .14 + Math.sin(a) * .12, pz), V(.06, .03, .12), C(CANT[j % 4]), { rot: E(0, -A, (a - Math.PI / 2) * 1) }); }
      const [mx, mz] = P(u + SP / 2, 0); b.shape('box', V(mx, T + AH - .02, mz), V(SP + .02, .08, .13), C(CANT[1]), { rot: E(0, -A, 0) }); b.shape('box', V(mx, T + AH + .06, mz), V(SP + .02, .015, .06), C('#6aa0a0'), { rot: E(0, -A, 0) }); }
    for (let u = -2.4; u <= 2.4; u += .25) { const [x, z] = P(u, 0); busy.push({ x, z, r: .14 }); }
    // los coches pasando por la avenida y la gente junto a los arcos
    for (const [u, v, a, col] of [[-1.2, -.32, 0, '#c8302a'], [.3, -.32, 0, '#fbfaf6'], [-.5, .32, Math.PI, '#2a6ab8'], [1.2, .32, Math.PI, '#3a3a3a'], [1.8, -.32, 0, '#e8c030']]) { const [x, z] = P(u, v); if (!inF(x, z, .1)) continue; const aa = -A + Math.PI / 2 + a; b.shape('box', V(x, T + .02, z), V(.07, .035, .14), C(col), { rot: E(0, aa, 0) }); b.shape('box', V(x, T + .05, z), V(.064, .03, .07), C(col), { rot: E(0, aa, 0) }); }
    for (let u = -2.4; u <= 2.4; u += .3) for (const v of [-.32, .32]) busy.push({ ...(([x, z]) => ({ x, z }))(P(u, v)), r: .2 });
    gente(b, r, 18, () => { const u = -2 + r() * 4, v = (r() < .5 ? -1 : 1) * (.56 + r() * .1), [x, z] = P(u, v); return inF(x, z, .1) ? [x, z] : null; });
    // las casas de la ciudad y los árboles alrededor
    grove(b, r, busy, { step: .3, keep: .8, m: .1, test: (x, z) => !hits(busy, x, z, .05) && Math.abs(-x * sa + z * ca) > .7, plant: (x, z) => { if (r() < .7 && mancha(x, z) > .3) casaAdobe(b, r, x, z, Math.atan2(-x, -z), { w: .28, d: .22, h: .2, col: [CANT[0], CANT[2], '#e8c8a0', '#f2e6cc', '#c8d8d0'][Math.floor(r() * 5)] }); else parkTree(b, x, z, 1.0, r); busy.push({ x, z, r: .15 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Teleférico de las Barrancas =====================
  // La cabina manda: el teleférico que cruza de una mesa a la otra sobre el cañón de capas rojizas, con su cabina
  // grande (se mueve) colgada del cable; las estaciones de las dos orillas; la tirolesa larga con alguien bajando
  // colgado del arnés; el puente colgante del parque de aventura; el río al fondo y los pinos arriba.
  function teleferico7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14130);
    const rio = z => Math.sin(z * .9 + 1) * .3, W0 = .3;
    const W = cunas(FLOWER7, lado(FLOWER7, BARRANCA, (x, z) => Math.abs(x - rio(z)) < .45 ? 'water' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => BARRANCA(k)), 14130, W.piso);
    const busy = [];
    const H = .85, hy = barranca(b, r, rio, { w0: W0, w1: 1.3, H, N: 6 });
    rioAgua(b, r, rio, W0);
    for (let z = -2.4; z < 2.4; z += .35) busy.push({ x: rio(z), z, r: 1.2 });
    // las estaciones de las dos orillas y el cable
    const S0 = [rio(-.7) - 1.5, T + H, -.7], S1 = [rio(.5) + 1.5, T + H, .5];
    for (const [x, y, z] of [S0, S1]) { b.shape('box', V(x, y, z), V(.3, .18, .26), C('#e8e4da')); b.shape('box', V(x, y + .18, z), V(.34, .02, .3), C('#c8302a')); b.shape('box', V(x, y + .2, z), V(.04, .14, .04), C('#8a8478')); busy.push({ x, z, r: .22 }); }
    for (const sd of [-1, 1]) bar(b, V(S0[0], S0[1] + .32, S0[2] + sd * .03), V(S1[0], S1[1] + .32, S1[2] + sd * .03), .003, '#3a3a3a');
    for (const [x, y, z] of [S0, S1]) for (let k = 0; k < 3; k++) person(b, x + (k - 1) * .06, z + .18, k, y - T);
    // la tirolesa larga y el puente colgante del parque de aventura
    const Z0 = [rio(1.4) - 1.3, T + H + .15, 1.4], Z1 = [rio(1.0) + 1.3, T + H * .7, 1.0];
    for (const [x, y, z] of [Z0, Z1]) { b.shape('box', V(x, y - .15, z), V(.02, .2, .02), C('#7a5a3a')); b.shape('box', V(x, y, z), V(.1, .015, .1), C('#a88158')); }
    bar(b, V(...Z0), V(...Z1), .002, '#2a2a2a');
    const QZ = -1.5, Q0 = rio(QZ) - .6, Q1 = rio(QZ) + .6, QY = T + H * .6;
    for (let i = 0; i <= 12; i++) { const t = i / 12, x = Q0 + (Q1 - Q0) * t; b.shape('box', V(x, QY - Math.sin(t * Math.PI) * .1, QZ), V(.09, .008, .09), C('#a88158')); }
    for (const sd of [-1, 1]) for (let i = 0; i < 12; i++) { const Pq = t => [Q0 + (Q1 - Q0) * t, QY + .08 - Math.sin(t * Math.PI) * .1, QZ + sd * .045]; const [x0, y0, z0] = Pq(i / 12), [x1, y1, z1] = Pq((i + 1) / 12); bar(b, V(x0, y0, z0), V(x1, y1, z1), .002, '#d8c8a0'); }
    for (let k = 0; k < 3; k++) { const t = .25 + k * .25; person(b, Q0 + (Q1 - Q0) * t, QZ, k + 2, QY - T - Math.sin(t * Math.PI) * .1); }
    // los pinos arriba
    for (const [x, z] of puntos(.26, r)) { const h = hy(x, z); if (h < H * .5 || hits(busy, x, z, -1.0) && h < H - .01 || r() < .3) continue; if ([S0, S1].some(([sx, , sz]) => Math.hypot(x - sx, z - sz) < .3)) continue; fir(b, x, T + h, z, 1.5 + r() * .3, r); }
    g.add(mesh(b));
    // la cabina grande que cruza y el que baja por la tirolesa
    const cb = new Builder(); cb.shape('box', V(0, -.13, 0), V(.14, .1, .1), C('#c8302a')); cb.shape('box', V(0, -.11, .051), V(.12, .04, .004), C('#c8dce4')); cb.shape('box', V(0, -.11, -.051), V(.12, .04, .004), C('#c8dce4')); cb.shape('box', V(0, -.04, 0), V(.008, .08, .008), C('#3a3a3a'));
    const cab = mesh(cb); g.add(cab);
    const zb = new Builder(); person(zb, 0, 0, 2, -T - .075); zb.shape('box', V(0, -.012, 0), V(.016, .016, .016), C('#f2c230'));
    const zm = mesh(zb); g.add(zm);
    g.userData.update = t => { const u = (Math.sin(t * .15) + 1) / 2; cab.position.set(S0[0] + (S1[0] - S0[0]) * u, S0[1] + .32, S0[2] + (S1[2] - S0[2]) * u); const f = (t * .12) % 1; zm.position.set(Z0[0] + (Z1[0] - Z0[0]) * f, Z0[1] + (Z1[1] - Z0[1]) * f, Z0[2] + (Z1[2] - Z0[2]) * f); };
    g.userData.update(.3);
    return g;
  }

  // ===================== Grutas Nombre de Dios =====================
  // La gruta manda: el cerro del desierto abierto por delante para ver adentro la caverna, con sus estalactitas y
  // estalagmitas, las columnas y las cortinas de piedra, iluminadas de colores; la escalera y el pasillo con
  // barandal por donde bajan los visitantes con su casco y el guía; afuera, la entrada y el desierto.
  function grutas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14140);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 14140, W.piso);
    const busy = [];
    // el cerro: las paredes de los lados y de atrás, y el techo de roca; el frente abierto
    const GX = 0, GZ = -.45, GW = 2.0, GD = 1.2, GH = .62;
    for (let x = -GW / 2; x <= GW / 2; x += .2) { b.shape('box', V(GX + x, T - .02, GZ - GD / 2), V(.22, GH + .1, .25), C(ROCA[Math.floor(r() * 4)])); }
    for (const sd of [-1, 1]) for (let z = -GD / 2; z <= GD / 2; z += .2) b.shape('box', V(GX + sd * GW / 2, T - .02, GZ + z), V(.25, GH + .08 - (z + GD / 2) * .1, .22), C(ROCA[Math.floor(r() * 4)]));
    for (let x = -GW / 2; x <= GW / 2; x += .22) for (let z = -GD / 2; z <= GD / 2 - .2; z += .22) b.shape('box', V(GX + x, T + GH, GZ + z), V(.24, .1 + r() * .06, .24), C(ROCA[Math.floor(r() * 4)]));
    for (let x = -GW / 2; x <= GW / 2; x += .25) b.shape('box', V(GX + x, T + GH - .04, GZ + GD / 2 - .1), V(.27, .12, .12), C(ROCA[3]));
    b.shape('box', V(GX, T + .002, GZ), V(GW - .1, .008, GD - .1), C('#8a7a66'));
    for (const [x, z] of puntos(.3, r)) { if (Math.abs(x - GX) > GW / 2 || Math.abs(z - GZ) > GD / 2 || r() < .4) continue; if (x * .5 + z * .2 > 0) continue; organo(b, r, x, z, .9, T + GH + .1); }
    busy.push({ x: GX, z: GZ, r: 1.0 }, { x: GX - .7, z: GZ, r: .5 }, { x: GX + .7, z: GZ, r: .5 });
    // las estalactitas, las estalagmitas y las columnas iluminadas de colores
    for (let k = 0; k < 26; k++) { const x = GX - GW / 2 + .2 + r() * (GW - .4), z = GZ - GD / 2 + .2 + r() * (GD - .5), h = .06 + r() * .16; b.shape('cone6', V(x, T + GH - .002, z), V(.025, h, .025), C(['#e8dcc4', '#d8c8a8', '#f2e8d4'][k % 3]), { rot: E(Math.PI, 0, 0) }); if (k % 2) b.shape('cone6', V(x + (r() - .5) * .05, T, z), V(.03, h * .8, .03), C(['#e0d4bc', '#d0c0a0'][k % 2])); }
    for (const [x, z] of [[-.55, -.7], [.3, -.6], [.7, -.3], [-.2, -.25]]) { b.shape('cyl12', V(GX + x, T, GZ + z + .4), V(.04, GH, .04), C('#e8dcc4')); b.shape('cone8', V(GX + x, T, GZ + z + .4), V(.08, .12, .08), C('#d8c8a8')); }
    const gl = b.glow; b.glow = 1; for (const [x, z, col] of [[-.7, -.6, '#e85aa8'], [0, -.7, '#3ac8d8'], [.6, -.5, '#f2c230'], [-.3, -.2, '#6af06a']]) b.shape('oct1', V(GX + x, T + .03, GZ + z + .4), V(.03, .02, .03), C(col)); b.glow = gl;
    // la escalera y el pasillo con barandal; los visitantes con su casco y el guía
    const PS = []; for (let i = 0; i <= 12; i++) { const t = i / 12; PS.push([GX - .7 + t * 1.4, GZ + .35 - Math.sin(t * Math.PI) * .45]); }
    for (let i = 0; i < PS.length - 1; i++) { const [x0, z0] = PS[i], [x1, z1] = PS[i + 1]; b.shape('box', V((x0 + x1) / 2, T + .02, (z0 + z1) / 2), V(Math.hypot(x1 - x0, z1 - z0) + .01, .012, .09), C('#a8a49a'), { rot: E(0, -Math.atan2(z1 - z0, x1 - x0), 0) }); b.shape('box', V(x0, T + .02, z0 + .05), V(.005, .06, .005), C('#5a5a5a')); }
    for (let k = 0; k < 7; k++) { const [x, z] = PS[1 + k * 1.5 | 0]; person(b, x, z, k, .03); b.shape('cyl12', V(x, T + .092, z), V(.014, .01, .014), C(k === 0 ? '#fbfaf6' : '#f2c230')); }
    // afuera, la entrada y el desierto
    { const x = 1.4, z = .9; b.shape('box', V(x, T, z), V(.34, .16, .22), C('#e8dcc0')); b.shape('box', V(x, T + .16, z), V(.38, .015, .26), C('#a8443a')); b.shape('box', V(x, T + .12, z + .111), V(.22, .03, .004), C('#c8a040')); busy.push({ x, z, r: .22 }); }
    gente(b, r, 8, () => { const x = .6 + r() * 1.2, z = .7 + r() * .6; return hits(busy, x, z, -.02) || !inF(x, z, .15) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .6 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Canastas rarámuri (rincón de 3) =====================
  // Las canastas mandan: las mujeres rarámuri sentadas en la tierra con sus faldas anchas de colores tejiendo las
  // canastas de palmilla, de todos los tamaños, apiladas y en fila; el hombre tallando un violín de madera y los
  // violines colgados; la casita de troncos con su techo de tablas, el fogón; los pinos de la sierra.
  function canastas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14200);
    const W = cunas(T3, lado(T3, BOSQUE, (x, z) => Math.hypot(x - .5, z - .85) < .7 ? 'grass' : 'forest')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(BOSQUE)), 14200, W.piso);
    const busy = [], PALM = ['#c8a060', '#b89050', '#d8b070', '#a8804a'];
    const canasta = (x, y, z, s = 1) => { b.shape('cyl12', V(x, y, z), V(.03 * s, .04 * s, .03 * s), C(PALM[Math.floor(r() * 4)])); b.shape('cyl12', V(x, y + .04 * s, z), V(.032 * s, .006, .032 * s), C('#8a6a3a')); };
    // la casita de troncos con techo de tablas y el fogón
    const CX = .2, CZ = .35; b.shape('box', V(CX, T, CZ), V(.3, .16, .22), C('#8a6a48')); for (let k = 0; k < 5; k++) b.shape('box', V(CX, T + .02 + k * .028, CZ + .111), V(.3, .012, .004), C('#6a4a30')); b.gable(CX, T + .16, CZ, .34, .26, .08, C('#9a8a70'), 0); humo(b, r, CX + .1, T + .28, CZ, 2);
    busy.push({ x: CX, z: CZ, r: .2 });
    { const x = .55, z = .55; b.shape('cyl12', V(x, T, z), V(.06, .02, .06), C('#8a8478')); const gl = b.glow; b.glow = 1; b.shape('box', V(x, T + .02, z), V(.05, .02, .04), C('#e8602a')); b.glow = gl; humo(b, r, x, T + .05, z, 2); busy.push({ x, z, r: .08 }); }
    // las mujeres tejiendo canastas, las canastas apiladas y en fila
    for (const [x, z, i] of [[.3, .85, 0], [.55, .95, 3], [.8, .8, 5], [.4, 1.15, 1]]) { raramuri(b, x, z, i, -.02); canasta(x + .05, T, z + .02, .8); busy.push({ x, z, r: .07 }); }
    for (let k = 0; k < 8; k++) canasta(.1 + k * .09, T, 1.4 - k * .03, 1 + (k % 3) * .3);
    for (let k = 0; k < 4; k++) canasta(.95, T + k * .04, 1.15, 1.6 - k * .25);
    // el hombre tallando un violín y los violines colgados
    { const x = .95, z = .5; raramuri(b, x, z, 2, -.02, false); b.shape('box', V(x + .04, T + .02, z), V(.025, .01, .06), C('#a8805a')); for (let k = 0; k < 3; k++) b.shape('box', V(CX - .1 + k * .1, T + .1, CZ + .116), V(.025, .07, .006), C('#a8805a')); busy.push({ x, z, r: .07 }); }
    // los pinos de la sierra
    orilla3(b, r, busy, (x, z) => Math.hypot(x - .5, z - .85) > .65 && !hits(busy, x, z, .04), { at, keep: .7 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Taller de botas vaqueras (rincón de 3) =====================
  // Las botas mandan: el aparador del taller con las botas vaqueras de piel de colores en fila, con sus bordados y
  // sus puntas; el talabartero en su mesa cosiendo con la horma, las pieles colgadas, los cintos y los sombreros; los
  // clientes probándose las botas; la fachada de la tienda con su letrero.
  function botas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14210);
    const W = cunas(T3, lado(T3, TP, () => 'town')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 14210, W.piso);
    const busy = [], PIEL = ['#6a3a22', '#8a5a3a', '#3a2a22', '#a8703a', '#c8302a', '#2a4a6a'];
    const bota = (x, y, z, col, s = 1) => { b.shape('box', V(x, y, z), V(.03 * s, .07 * s, .03 * s), C(col)); b.shape('box', V(x, y, z + .022 * s), V(.026 * s, .022 * s, .05 * s), C(col)); b.shape('box', V(x, y + .03 * s, z + .016 * s), V(.004, .03 * s, .002), C('#e8c840')); b.shape('box', V(x, y, z - .01 * s), V(.032 * s, .014 * s, .014 * s), C('#2a2020')); };
    // la tienda con su aparador de botas y su letrero
    const TX = .45, TZ = .3; b.shape('box', V(TX, T, TZ - .1), V(.9, .3, .1), C('#e8dcc0')); b.shape('box', V(TX, T + .25, TZ - .045), V(.5, .05, .004), C('#6a3a22')); b.shape('box', V(TX, T + .25, TZ - .042), V(.4, .02, .002), C('#e8c840'));
    for (let p = 0; p < 2; p++) { b.shape('box', V(TX, T + .02 + p * .1, TZ), V(.8, .01, .1), C('#8a6a48')); for (let k = 0; k < 9; k++) bota(TX - .36 + k * .09, T + .03 + p * .1, TZ, PIEL[(k + p * 2) % 6], 1); }
    busy.push({ x: TX, z: TZ, r: .45 });
    // el talabartero en su mesa con la horma, las pieles colgadas y los sombreros
    { const x = .35, z = .95; b.shape('box', V(x, T, z), V(.34, .08, .16), C('#8a6a48')); b.shape('box', V(x - .05, T + .081, z), V(.16, .004, .1), C('#a8703a')); bota(x + .1, T + .08, z, '#d8b888'); person(b, x, z - .12, 3); b.shape('cyl12', V(x, T + .062, z - .12), V(.03, .006, .03), C('#e8dcb8')); busy.push({ x, z, r: .2 }); }
    for (let k = 0; k < 3; k++) { const x = .85 + k * .14, z = .75; b.shape('box', V(x, T + .08, z), V(.1, .14, .004), C(PIEL[k + 1])); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .06, T, z), V(.008, .22, .008), C('#7a5a3a')); busy.push({ x, z, r: .08 }); }
    for (let k = 0; k < 4; k++) { b.shape('cyl12', V(.05 + k * .09, T + .002, 1.3), V(.04, .004, .04), C('#e8dcb8')); b.shape('cyl6', V(.05 + k * .09, T + .006, 1.3), V(.02, .025, .02), C('#e8dcb8')); }
    // los clientes probándose las botas
    for (const [x, z, i] of [[.9, 1.2, 1], [1.05, 1.0, 4], [.6, 1.45, 2]]) { person(b, x, z, i); bota(x + .03, T, z + .05, PIEL[i % 6], .8); }
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Vinata de sotol (rincón de 3) =====================
  // El horno de tierra manda: el hoyo humeante donde se cuecen las piñas de sotol tapadas con tierra, el montón de
  // piñas cortadas; la tahona de piedra; el alambique de cobre con su serpentín y la olla; los garrafones del
  // destilado; el vinatero con su sombrero; alrededor, las matas de sotol del desierto.
  function sotol3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14220);
    const W = cunas(T3, lado(T3, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(DESIERTO)), 14220, W.piso);
    const busy = [];
    // el horno de tierra humeante y el montón de piñas cortadas
    const HX = .3, HZ = .5; b.shape('cyl12', V(HX, T, HZ), V(.22, .02, .22), C('#8a6a4a')); b.shape('ico2', V(HX, T, HZ), V(.2, .1, .2), C('#a8805a')); humo(b, r, HX, T + .1, HZ, 4); humo(b, r, HX + .1, T + .08, HZ - .05, 3);
    for (let k = 0; k < 10; k++) b.shape('ico1', V(HX + .35 + (r() - .5) * .16, T + .03 + (k % 3) * .02, HZ + (r() - .5) * .16), V(.035, .03, .035), C(['#d8c890', '#c8b878', '#e0d098'][k % 3]));
    busy.push({ x: HX, z: HZ, r: .24 }, { x: HX + .35, z: HZ, r: .12 });
    // la tahona de piedra
    { const x = .2, z = 1.1; b.shape('cyl12', V(x, T, z), V(.18, .04, .18), C('#a89880')); b.shape('cyl12', V(x + .06, T + .1, z), V(.07, .03, .07), C('#9a8a76'), { rot: E(0, 0, Math.PI / 2) }); bar(b, V(x, T + .1, z), V(x + .25, T + .1, z + .05), .008, '#7a5a3a'); busy.push({ x, z, r: .2 }); }
    // el alambique de cobre con su serpentín y los garrafones
    { const x = .95, z = .75; b.shape('cyl12', V(x, T, z), V(.08, .06, .08), C('#8a8478')); const gl = b.glow; b.glow = 1; b.shape('box', V(x, T + .02, z + .08), V(.05, .02, .01), C('#e8602a')); b.glow = gl; b.shape('cyl12', V(x, T + .06, z), V(.07, .1, .07), C('#c8743a')); b.shape('ico1', V(x, T + .16, z), V(.06, .05, .06), C('#c8743a')); bar(b, V(x, T + .2, z), V(x + .18, T + .16, z + .05), .008, '#c8743a'); b.shape('cyl12', V(x + .2, T, z + .05), V(.05, .14, .05), C('#a8a49a')); for (let k = 0; k < 4; k++) b.shape('cyl12', V(x + .1 + k * .06, T, z + .25), V(.022, .05, .022), C('#c8dce4')); person(b, x - .12, z + .1, 3); b.shape('cyl12', V(x - .12, T + .062, z + .1), V(.03, .006, .03), C('#e8dcb8')); busy.push({ x, z, r: .2 }, { x: x + .2, z: z + .15, r: .14 }); }
    // las matas de sotol del desierto alrededor
    fill3(b, r, busy, { step: .27, keep: .55, m: .06, test: (x, z) => !hits(busy, x, z, .04), plant: (x, z) => { if (r() < .7) sotol(b, r, x, z, 1.5); else yuca(b, r, x, z, 1.1); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Chile pasado (rincón de 3) =====================
  // Las chilacas mandan: los tendederos largos con las sartas de chiles tostados, rojos y cafés, secándose al sol;
  // la azotea de la casa de adobe tapizada de chiles extendidos; el comal grande donde se tuestan con su lumbre y la
  // señora volteándolos; los costales llenos; el desierto alrededor.
  function chile3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14230);
    const W = cunas(T3, lado(T3, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(DESIERTO)), 14230, W.piso);
    const busy = [], CH = ['#8a2a1a', '#a83a22', '#6a2a18', '#b84a2a'];
    // la casa de adobe con la azotea tapizada de chiles
    const CX = .3, CZ = .35; casaAdobe(b, r, CX, CZ, 0, { w: .4, d: .3, h: .2 }); for (let k = 0; k < 18; k++) b.shape('box', V(CX - .16 + (k % 6) * .065, T + .228, CZ - .1 + Math.floor(k / 6) * .1), V(.05, .01, .016), C(CH[k % 4]), { rot: E(0, r() * .6, 0) });
    busy.push({ x: CX, z: CZ, r: .25 });
    // los tendederos con las sartas de chiles
    for (let row = 0; row < 3; row++) { const z = .85 + row * .25, x0 = -.1 + row * .2, x1 = 1.2 - row * .1; for (const x of [x0, x1]) b.shape('box', V(x, T, z), V(.012, .26, .012), C('#7a5a3a')); b.shape('box', V((x0 + x1) / 2, T + .26, z), V(x1 - x0, .004, .004), C('#3a3a3a')); for (let x = x0 + .06; x < x1; x += .07) for (let k = 0; k < 4; k++) b.shape('box', V(x, T + .23 - k * .035, z), V(.014, .03, .014), C(CH[(k + Math.round(x * 10)) % 4])); busyLine(busy, x0, z, x1, z, .07); }
    // el comal con su lumbre y la señora volteando los chiles; los costales
    { const x = 1.0, z = .45; b.shape('cyl12', V(x, T, z), V(.1, .06, .1), C('#8a8478')); const gl = b.glow; b.glow = 1; b.shape('box', V(x, T + .02, z + .1), V(.05, .025, .01), C('#e8602a')); b.glow = gl; b.shape('cyl12', V(x, T + .06, z), V(.14, .012, .14), C('#3a3a3a')); for (let k = 0; k < 6; k++) b.shape('box', V(x + Math.cos(k) * .07, T + .075, z + Math.sin(k) * .07), V(.05, .01, .016), C('#5a8a3a'), { rot: E(0, k, 0) }); humo(b, r, x, T + .1, z, 2); person(b, x, z + .18, 2); busy.push({ x, z, r: .16 }); }
    for (let k = 0; k < 3; k++) { b.shape('cyl12', V(.6 + k * .09, T, .3), V(.04, .08, .04), C('#d8c8a0')); b.shape('ico0', V(.6 + k * .09, T + .08, .3), V(.035, .02, .035), C(CH[k])); }
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Carrera de bola rarámuri (rincón de 3) =====================
  // Los corredores mandan (rehecho 10 dic): la vereda de tierra que sube y baja por la ladera de la sierra entre
  // rocas, y en ella el grupo de corredores rarámuri con sus fajas y sus taparrabos blancos, el de adelante pateando
  // la bola de madera que vuela, todos levantando su nube de polvo; en la orilla, la gente del pueblo animando con sus
  // cobijas, la fogata con las ollas de pinole y las mujeres con el aro; las rocas grandes y los pinos.
  function bola3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14240);
    const W = cunas(T3, lado(T3, BOSQUE, () => 'grass')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(BOSQUE)), 14240, W.piso);
    const busy = [];
    // la ladera: lomas suaves por donde sube la vereda, y las rocas grandes
    const LOM = [[.2, .3, .7, .5, .18], [1.2, .7, .5, .45, .14], [.3, 1.6, .5, .4, .12]];
    for (const [x, z, rx, rz, h] of LOM) b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C('#8a9a5a'));
    const hy = (x, z) => { let m = 0; for (const [lx, lz, rx, rz, h] of LOM) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
    for (const [x, z, s] of [[-.2, .5, 1.3], [1.5, .3, 1.1], [.95, 1.5, 1.2], [-.1, 1.9, 1]]) { if (!inT3(x, z, .05)) continue; b.shape('ico2', V(x, T - .02, z), V(.14 * s, .12 * s, .12 * s), C(ROCA[Math.floor(r() * 4)])); busy.push({ x, z, r: .15 * s }); }
    // la vereda que serpentea por la ladera
    const VE = []; for (let i = 0; i <= 18; i++) { const t = i / 18; VE.push([-.1 + t * 1.5 + Math.sin(t * 6) * .18, .2 + t * 1.45 + Math.cos(t * 5) * .1]); }
    for (let i = 0; i < VE.length - 1; i++) { const [x0, z0] = VE[i], [x1, z1] = VE[i + 1]; if (!inT3(x0, z0, .02)) continue; b.shape('box', V((x0 + x1) / 2, T + hy(x0, z0) + .002, (z0 + z1) / 2), V(.18, .01, Math.hypot(x1 - x0, z1 - z0) + .02), C('#c8a878'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); busy.push({ x: x0, z: z0, r: .13 }); }
    // el grupo de corredores con su polvo; el de adelante patea la bola que vuela
    for (let k = 0; k < 7; k++) { const [x, z] = VE[4 + k], [x1, z1] = VE[5 + k], a = Math.atan2(x1 - x, z1 - z), y = hy(x, z); raramuri(b, x + (k % 2 ? .03 : -.03), z, k, y, false); b.shape('box', V(x + (k % 2 ? .03 : -.03), T + y + .022, z), V(.034, .012, .026), C(RARA[k % 7])); b.shape('oct1', V(x - Math.sin(a) * .06, T + y + .02, z - Math.cos(a) * .06), V(.06, .03, .05), C('#d8c4a0')); }
    { const [x, z] = VE[12], y = hy(x, z); b.shape('ico1', V(x, T + y + .06, z), V(.018, .018, .018), C('#8a5a3a')); for (let k = 0; k < 3; k++) b.shape('oct1', V(x - .04 - k * .04, T + y + .02 + k * .01, z - .03 - k * .03), V(.05 + k * .015, .025, .04 + k * .01), C('#e0ceac')); }
    // la gente del pueblo animando con sus cobijas, la fogata con el pinole y las mujeres con el aro
    for (let k = 0; k < 7; k++) { const [x, z] = VE[3 + k * 2]; const px = x + .2, pz = z - .12; if (!inT3(px, pz, .05) || hits(busy, px, pz, -.05)) continue; raramuri(b, px, pz, k + 2, hy(px, pz), k % 2 === 0); b.shape('box', V(px, T + hy(px, pz) + .03, pz - .012), V(.035, .03, .006), C(RARA[(k + 4) % 7])); }
    { const x = .45, z = 1.2; b.shape('cyl12', V(x, T, z), V(.07, .02, .07), C('#8a8478')); const gl = b.glow; b.glow = 1; b.shape('box', V(x, T + .02, z), V(.05, .03, .04), C('#e8602a')); b.glow = gl; humo(b, r, x, T + .06, z, 3); for (let k = 0; k < 2; k++) b.shape('cyl12', V(x + .1 + k * .06, T, z + .03), V(.025, .04, .025), C('#a8583e')); raramuri(b, x + .05, z - .1, 5); busy.push({ x, z, r: .14 }); }
    { const [x, z] = VE[15]; b.shape('cyl12', V(x - .15, T + hy(x, z) + .05, z), V(.035, .003, .035), C('#c8a060'), { rot: E(Math.PI / 2, 0, 0) }); raramuri(b, x - .2, z, 3); }
    // los pinos de la sierra
    fill3(b, r, busy, { step: .22, keep: .65, m: .06, test: (x, z) => !hits(busy, x, z, .05), plant: (x, z) => { fir(b, x, T + hy(x, z) - .01, z, 1.5 + r() * .3, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Danza de matachines (rincón de 3) =====================
  // Los danzantes mandan (rehecho 10 dic): en el atrio, frente al templo blanco, las dos filas largas de matachines
  // con sus coronas altas de espejos y listones de colores que les cuelgan por la espalda, sus capas rojas, la palma
  // en una mano y la sonaja en la otra; el monarca y la malinche al frente; el violinista y el guitarrero; la gente
  // del pueblo mirando, el papel picado y las banderitas.
  function matachines3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14250);
    const W = cunas(T3, lado(T3, TP, () => 'town')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 14250, W.piso);
    const busy = [];
    b.shape('box', V(.4, T + .002, .95), V(.8, .008, 1.3), C('#dccfb4'));
    // el templo blanco con su espadaña
    const IX = .35, IZ = .2; b.shape('box', V(IX, T, IZ - .1), V(.36, .28, .38), C('#f2ece0')); b.gable(IX, T + .28, IZ - .1, .4, .4, .12, C('#8a8478'), 0); b.shape('box', V(IX, T, IZ + .1), V(.4, .4, .04), C('#f6f2e8')); b.shape('box', V(IX, T, IZ + .122), V(.09, .16, .004), C('#5a3a22')); b.shape('box', V(IX, T + .4, IZ + .1), V(.16, .14, .04), C('#f6f2e8')); b.shape('box', V(IX, T + .43, IZ + .1), V(.06, .07, .042), C(OSCURO)); b.shape('cone8', V(IX, T + .44, IZ + .1), V(.024, .05, .024), C('#b08a3a'));
    busy.push({ x: IX, z: IZ, r: .26 });
    // el matachín: capa roja, corona alta de espejos con listones por la espalda, palma y sonaja
    const matachin = (x, z, i) => { person(b, x, z, 7); b.shape('cone8', V(x, T, z), V(.03, .05, .03), C('#c8302a')); b.shape('box', V(x, T + .01, z - .015), V(.036, .045, .006), C('#a8202a')); b.shape('cone6', V(x, T + .06, z), V(.022, .08, .022), C('#f2c230')); b.shape('box', V(x, T + .09, z + .012), V(.012, .012, .002), C('#d8e8f0')); for (let k = 0; k < 4; k++) b.shape('box', V(x - .015 + k * .01, T + .03, z - .02), V(.006, .06, .002), C(RARA[(i + k) % 7])); b.shape('cone4', V(x + .03, T + .05, z), V(.012, .05, .004), C('#4f8a3a')); b.shape('ico0', V(x - .03, T + .04, z + .01), V(.01, .01, .01), C('#e8c840')); };
    for (let k = 0; k < 6; k++) for (const sd of [-1, 1]) matachin(IX + sd * .15, IZ + .35 + k * .17, k + (sd > 0 ? 3 : 0));
    // el monarca y la malinche al frente
    matachin(IX, IZ + .3, 6); b.shape('cone6', V(IX, T + .13, IZ + .3), V(.026, .09, .026), C('#e8433a')); b.shape('cyl12', V(IX, T + .13, IZ + .3), V(.03, .012, .03), C('#f2c230'));
    raramuri(b, IX, IZ + .42, 4); b.shape('cone8', V(IX, T, IZ + .42), V(.032, .05, .032), C('#fbfaf6'));
    // el violinista y el guitarrero
    for (const [x, z, i] of [[IX + .42, IZ + .4, 2], [IX + .5, IZ + .55, 4]]) { raramuri(b, x, z, i, 0, false); b.shape('box', V(x + .015, T + .04, z + .01), V(.024, .014, .036), C('#a8805a'), { rot: E(0, 0, .5) }); }
    busy.push({ x: IX, z: IZ + .75, r: .32 }, { x: IX, z: IZ + 1.1, r: .25 });
    // el papel picado y las banderitas, la gente del pueblo mirando
    papelPicado(b, IX - .45, IZ + .5, IX + .45, IZ + .52, T + .32); papelPicado(b, IX - .4, IZ + .95, IX + .45, IZ + .98, T + .3);
    gente(b, r, 14, () => { const x = -.15 + r() * 1.6, z = .4 + r() * 1.4; return hits(busy, x, z, -.02) || !inT3(x, z, .15) ? null : [x, z]; });
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .06), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  return {
    chih_barrancas7: { name: 'Barrancas del Cobre · 7', cells: FLOWER7, make: barrancas7 },
    chih_chepe7: { name: 'El Chepe · 7', cells: FLOWER7, make: chepe7 },
    chih_basaseachi7: { name: 'Cascada de Basaseachi · 7', cells: FLOWER7, make: basaseachi7 },
    chih_paquime7: { name: 'Paquimé · 7', cells: FLOWER7, make: paquime7 },
    chih_cuarenta7: { name: 'Cuarenta Casas · 7', cells: FLOWER7, make: cuarenta7 },
    chih_catedral7: { name: 'Catedral de Chihuahua · 7', cells: FLOWER7, make: catedral7 },
    chih_gameros7: { name: 'Quinta Gameros · 7', cells: FLOWER7, make: gameros7 },
    chih_samalayuca7: { name: 'Médanos de Samalayuca · 7', cells: FLOWER7, make: samalayuca7 },
    chih_monjes7: { name: 'Valle de los Monjes · 7', cells: FLOWER7, make: monjes7 },
    chih_arareko7: { name: 'Lago de Arareko · 7', cells: FLOWER7, make: arareko7 },
    chih_cusarare7: { name: 'Misión de Cusárare · 7', cells: FLOWER7, make: cusarare7 },
    chih_batopilas7: { name: 'Batopilas · 7', cells: FLOWER7, make: batopilas7 },
    chih_acueducto7: { name: 'Acueducto de Chihuahua · 7', cells: FLOWER7, make: acueducto7 },
    chih_teleferico7: { name: 'Teleférico de las Barrancas · 7', cells: FLOWER7, make: teleferico7 },
    chih_grutas7: { name: 'Grutas Nombre de Dios · 7', cells: FLOWER7, make: grutas7 },
    chih_canastas3: { name: 'Canastas rarámuri · 3', cells: T3, make: canastas3 },
    chih_botas3: { name: 'Taller de botas vaqueras · 3', cells: T3, make: botas3 },
    chih_sotol3: { name: 'Vinata de sotol · 3', cells: T3, make: sotol3 },
    chih_chile3: { name: 'Chile pasado · 3', cells: T3, make: chile3 },
    chih_bola3: { name: 'Carrera de bola rarámuri · 3', cells: T3, make: bola3 },
    chih_matachines3: { name: 'Danza de matachines · 3', cells: T3, make: matachines3 },
  };
}
