// Un solo archivo por estado (5 dic): aquí están todas las joyas y rincones de Coahuila, hechos a mano (joyas de 7,
// rincones de 3; ids de estados-piezas.js con su huella: coah_pozas7, coah_sarapes3…). El desierto de Chihuahua con
// las pozas turquesa y las dunas blancas de Cuatro Ciénegas, las dunas doradas de Viesca y los dinosaurios; Saltillo
// con su catedral churrigueresca, su plaza y sus sarapes; La Laguna con Torreón, el algodón y el melón; la sierra de
// pinos de Arteaga, Maderas del Carmen y la frontera del Bravo. El monumento manda, con espacio abierto y gente; la
// pieza va llena pero sin relleno diminuto y apretado (la tinta solo marca siluetas); orillas que no se notan.
// Herramientas comunes en mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, snowFir, nopal, barrel, foam } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste (los tramos de engine.js)
const SIDE = (...t) => k => t[k];
const TP = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const DESIERTO = SIDE('desert', 'desert', 'grass', 'desert', 'desert', 'field');
const CAMPO = SIDE('field', 'field', 'grass', 'field', 'town', 'field');
const MONTE = SIDE('grass', 'forest', 'grass', 'forest', 'grass', 'grass');
const ARTEAGA = SIDE('forest', 'forest', 'forest', 'forest', 'grass', 'forest');
const AMISTAD = SIDE('water', 'water', 'water', 'desert', 'desert', 'desert');
const CARMEN = SIDE('grass', 'forest', 'desert', 'desert', 'desert', 'grass');
const CANT = ['#d8c4a4', '#cbb494', '#e2d0b2', '#bfa888']; // la cantera rosada y clara de Saltillo
const ADOBE = ['#c8a07a', '#b8906a', '#d4ac86', '#a88460'];
const ROCA = ['#9a8c7a', '#8a7c6a', '#a89a86', '#7e705e'];
const OSCURO = '#3a2e26';
const COLOR = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#e84a8a', '#9b59b6', '#fbf6ec'];
const SARAPE = ['#e8433a', '#f2c230', '#2fa3d9', '#5aa860', '#e84a8a', '#f07a3a', '#6a3a8a', '#1f2a5a'];

export function coahPiezas(K) {
  const { T, mesh, floorBlend, person, strip, parkTree } = K;
  const { inF, hits, outerOf, grove, busyLine, humo, banca, iglesia, kiosko, fuente, stall, arcos, globero, T3, inT3, out3, fill3, gente,
    cunas, puntos, puntos3, YW, mancha, ondula, lado, lancha, garza, estero, roca, casaTeja, nadador, canon, volando, organo, mezquite, maguey } = manoKit(K);

  // ---------- reusables de Coahuila ----------
  const yuca = (b, r, x, z, s = 1, y = T) => { b.shape('cyl6', V(x, y, z), V(.014 * s, .22 * s, .014 * s), C('#8a7a5a')); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28 + r(); b.shape('cone4', V(x + Math.cos(a) * .02 * s, y + .22 * s, z + Math.sin(a) * .02 * s), V(.012 * s, .09 * s, .012 * s), C('#6f8a4a'), { rot: E(Math.sin(a) * .7, 0, -Math.cos(a) * .7) }); } };
  const lechuguilla = (b, r, x, z, s = 1, y = T) => { for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28 + r(); b.shape('cone4', V(x + Math.cos(a) * .01 * s, y, z + Math.sin(a) * .01 * s), V(.008 * s, .06 * s, .008 * s), C('#8a9a58'), { rot: E(Math.sin(a) * .4, 0, -Math.cos(a) * .4) }); } };
  // lo que crece en la orilla según el terreno (el desierto de Chihuahua)
  const planta = (b, r, busy, at, yy) => (x, z) => {
    const y = typeof yy === 'function' ? yy(x, z) : yy, t = at ? at(x, z) : 'grass';
    if (t === 'desert') { const u = r(); if (u < .22) mezquite(b, r, x, z, 1.3, y); else if (u < .4) yuca(b, r, x, z, 1.2, y); else if (u < .55) nopal(b, x, y, z, 1.2, r); else if (u < .68) lechuguilla(b, r, x, z, 1.4, y); else if (u < .78) barrel(b, x, y, z, 1.2, r); else return; }
    else if (t === 'forest') { if (r() < .6) fir(b, x, y, z, 1.4 + r() * .4, r); else tree(b, x, y, z, 1.9 + r() * .4, r, ['#5a7a40', '#647f44', '#4f6f3a'][Math.floor(r() * 3)]); }
    else if (t === 'field') { if (r() < .4) mezquite(b, r, x, z, 1.2, y); else return; }
    else if (t === 'water') return;
    else if (t === 'town') { if (r() < .5) casaAdobe(b, r, x, z, Math.atan2(-x, -z), { y }); else tree(b, x, y, z, 1.8, r, '#6a8a48'); }
    else { if (r() < .4) tree(b, x, y, z, 1.8, r, '#6a8a48'); else if (r() < .3) mezquite(b, r, x, z, 1.2, y); else return; }
    busy.push({ x, z, r: .11 });
  };
  const orilla = (b, r, busy, test, { at = null, keep = .6, y = T, m = .05, step = .26 } = {}) => grove(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const orilla3 = (b, r, busy, test, { at = null, keep = .6, y = T, m = .06, step = .26 } = {}) => fill3(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inT3(x, z, .35) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  // sierra en capas (como los volcanes); devuelve su altura en (x, z)
  const sierra = (b, x, z, R, n, dh, { sq = .8, cols = null } = {}) => {
    const CO = cols || ['#a8987a', '#9e8e72', '#94846a', '#8a7a62', '#807058', '#766850'];
    const RI = i => R * (1 - i / n * .8);
    for (let i = 0; i < n; i++) b.shape('cyl12', V(x, T - .02 + i * dh, z), V(RI(i), dh + .02, RI(i) * sq), C(CO[Math.min(CO.length - 1, Math.round(i / Math.max(1, n - 1) * (CO.length - 1)))]));
    return (px, pz) => { const d = Math.hypot(px - x, (pz - z) / sq); let k = 0; for (let i = 0; i < n; i++) if (RI(i) > d) k = i + 1; return k ? -.02 + k * dh : 0; };
  };
  // duna: lomo alargado con su cresta (devuelve nada)
  const duna = (b, x, z, rx, rz, h, a, col, col2) => { b.shape('ico2', V(x, T - .02, z), V(rx, h, rz), C(col), { rot: E(0, a, 0) }); b.shape('ico2', V(x + Math.cos(a) * rx * .15, T - .02 + h * .25, z - Math.sin(a) * rx * .15), V(rx * .7, h * .78, rz * .45), C(col2), { rot: E(0, a, 0) }); };
  // casa de adobe del pueblo, de techo plano con su pretil y su puerta de madera (mira hacia a)
  const casaAdobe = (b, r, x, z, a, { w = .22, d = .18, h = .15, y = T, col = null } = {}) => { const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0), f = d / 2 + .003; b.shape('box', V(x, y - .02, z), V(w, h + .02, d), C(col || ADOBE[Math.floor(r() * 4)]), { rot: R }); b.shape('box', V(x, y + h, z), V(w + .01, .025, d + .01), C(ADOBE[3]), { rot: R }); b.shape('box', V(x + s * f - c * w * .2, y, z + c * f + s * w * .2), V(.045, .1, .004), C('#5a3a22'), { rot: R }); b.shape('box', V(x + s * f + c * w * .2, y + .05, z + c * f - s * w * .2), V(.04, .05, .004), C('#2a2e36'), { rot: R }); };
  // torre churrigueresca de cantera: cuerpos labrados que se angostan, con sus estípites y su cupulín
  const torreCant = (b, x, z, { y = T, w = .2, h1 = .5, n = 3 } = {}) => {
    b.shape('box', V(x, y, z), V(w, h1, w), C(CANT[0])); b.shape('box', V(x, y + h1, z), V(w + .03, .022, w + .03), C(CANT[3]));
    let yy = y + h1 + .022, ww = w * .86;
    for (let k = 0; k < n; k++) { b.shape('box', V(x, yy, z), V(ww, .17, ww), C(CANT[k % 2 ? 2 : 0])); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(x + u * (ww / 2 + .002), yy + .035, z + v * (ww / 2 + .002)), V(v ? ww * .42 : .004, .1, u ? ww * .42 : .004), C(OSCURO)); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { b.shape('box', V(x + u * ww / 2, yy, z + v * ww / 2), V(.022, .17, .022), C(CANT[3])); b.shape('cone4', V(x + u * ww / 2, yy + .17, z + v * ww / 2), V(.018, .05, .018), C(CANT[3]), { rot: E(0, .785, 0) }); } b.shape('box', V(x, yy + .17, z), V(ww + .02, .02, ww + .02), C(CANT[3])); yy += .19; ww *= .8; }
    b.shape('ico1', V(x, yy, z), V(ww * .6, ww * .75, ww * .6), C(CANT[1])); b.shape('box', V(x, yy + ww * .7, z), V(.006, .06, .006), C('#3a3a3a')); b.shape('box', V(x, yy + ww * .7 + .04, z), V(.03, .006, .006), C('#3a3a3a'));
  };

  // ===================== Pozas de Cuatro Ciénegas =====================
  // Las pozas mandan: en medio del desierto blanco de yeso, las pozas redondas de agua azul turquesa, claras en la
  // orilla y hondas al centro, con los estromatolitos (las piedras vivas redondas) asomando en lo bajito; el
  // andador de madera con su barandal que las rodea y los visitantes mirando; los carrizos, los mezquites, las
  // yucas y las lechuguillas; detrás, la sierra de San Marcos en capas.
  function pozas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13600);
    const POZ = [[-.35, .2, .55], [.75, -.1, .38], [.35, .95, .32], [-1.2, .9, .28], [1.2, .85, .25]];
    const enPoza = (x, z, m = 0) => POZ.some(([px, pz, pr]) => Math.hypot(x - px, z - pz) < pr + m);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 13600, W.piso);
    const busy = [];
    const hy = sierra(b, -.3, -2.0, 1.3, 7, .14, { sq: .45 }); sierra(b, 1.2, -2.0, .8, 5, .13, { sq: .5 }); busy.push({ x: -.3, z: -2.0, r: 1.0 }, { x: 1.2, z: -2.0, r: .6 });
    // el piso de yeso blanco alrededor de las pozas
    for (const [x, z] of puntos(.22, r)) if (z > -1.4 && !enPoza(x, z, .05) && r() < .45) b.shape('cyl6', V(x, T + .002, z), V(.16, .004, .12), C(['#f2ede2', '#e8e2d2', '#f6f2e8'][Math.floor(r() * 3)]));
    // las pozas: orilla clara, el azul que se hace hondo y los estromatolitos
    for (const [px, pz, pr] of POZ) {
      b.shape('cyl12', V(px, T - .02, pz), V(pr + .04, .025, pr + .04), C('#e0dac8'));
      b.shape('cyl12', V(px, T - .005, pz), V(pr, .01, pr), C('#7ad8d4')); b.shape('cyl12', V(px, T + .001, pz), V(pr * .68, .01, pr * .68), C('#3ab0c8')); b.shape('cyl12', V(px, T + .003, pz), V(pr * .34, .01, pr * .34), C('#1f7ab0'));
      for (let k = 0; k < Math.round(pr * 14); k++) { const a = r() * 6.283, d = pr * (.72 + r() * .2); b.shape('ico1', V(px + Math.cos(a) * d, T - .012, pz + Math.sin(a) * d), V(.04 + r() * .02, .025, .035 + r() * .02), C(['#8a9a7a', '#7a8a6a', '#9aa684'][Math.floor(r() * 3)])); }
      busy.push({ x: px, z: pz, r: pr + .06 });
    }
    // el andador de madera con su barandal alrededor de la poza grande y los visitantes
    const [AX, AZ, AR] = POZ[0];
    for (let k = 0; k < 30; k++) { const a = k / 30 * 6.283; if (Math.sin(a) < -.4) continue; const x = AX + Math.cos(a) * (AR + .14), z = AZ + Math.sin(a) * (AR + .14); b.shape('box', V(x, T + .02, z), V(.13, .012, .1), C('#a88158'), { rot: E(0, -a + 1.57, 0) }); if (k % 2) b.shape('box', V(x + Math.cos(a) * .05, T + .02, z + Math.sin(a) * .05), V(.005, .06, .005), C('#7a5a3a')); }
    for (let k = 0; k < 9; k++) { const a = .3 + k * .32, x = AX + Math.cos(a) * (AR + .14), z = AZ + Math.sin(a) * (AR + .14); person(b, x, z, k, .03); }
    for (let k = 0; k < 6; k++) { const t = k / 5, x = AX + (POZ[2][0] - AX) * t, z = AZ + AR + (POZ[2][1] - AZ - AR) * t; b.shape('box', V(x, T + .02, z), V(.1, .012, .13), C('#a88158'), { rot: E(0, Math.atan2(POZ[2][0] - AX, POZ[2][1] - AZ), 0) }); }
    busy.push({ x: AX, z: AZ, r: AR + .22 });
    // los carrizos en la orilla de las pozas
    for (const [px, pz, pr] of POZ) for (let k = 0; k < 5; k++) { const a = r() * 6.283; if (Math.sin(a) > .5 && px === AX) continue; const x = px + Math.cos(a) * (pr + .06), z = pz + Math.sin(a) * (pr + .06); for (let j = 0; j < 3; j++) b.shape('cone4', V(x + (j - 1) * .015, T, z), V(.008, .12 + r() * .04, .008), C('#8a9a50')); }
    // el monte del desierto alrededor
    orilla(b, r, busy, (x, z) => !enPoza(x, z, .12) && !hits(busy, x, z, .03) && hy(x, z) < .05, { at, keep: .6 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Dunas de yeso =====================
  // Las dunas blancas mandan: los lomos de arena de yeso, blanquísimos, que ondulan uno tras otro, con sus crestas
  // y sus sombras; los cristales de yeso asomando como vidrios; los visitantes caminando descalzos en fila por la
  // cresta y los que se sientan arriba; las pocas yucas y los arbustos que aguantan; detrás, la sierra en capas.
  function yeso7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13610);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 13610, W.piso);
    const busy = [];
    sierra(b, -.6, -2.1, 1.2, 7, .14, { sq: .42 }); sierra(b, 1.1, -2.05, .9, 6, .13, { sq: .45 }); busy.push({ x: -.6, z: -2.1, r: .9 }, { x: 1.1, z: -2.05, r: .7 });
    // los lomos blancos que ondulan uno tras otro
    const DUN = [[-.6, -.6, 1.0, .45, .32, .3], [.7, -.4, .9, .4, .28, -.2], [-.2, .5, 1.1, .5, .38, .1], [1.2, .7, .7, .38, .26, .5], [-1.4, .6, .6, .35, .22, -.4], [.3, 1.6, .9, .38, .26, 0], [-1.1, -1.3, .6, .3, .2, .2]];
    for (const [x, z, rx, rz, h, a] of DUN) { if (!inF(x, z, -.3)) continue; duna(b, x, z, rx, rz, h, a, '#f4f0e6', '#fbf8f0'); busy.push({ x, z, r: Math.min(rx, rz) }); }
    const hy = (x, z) => { let m = 0; for (const [dx, dz, rx, rz, h, a] of DUN) { const u = (x - dx) * Math.cos(a) - (z - dz) * Math.sin(a), v = (x - dx) * Math.sin(a) + (z - dz) * Math.cos(a), d = Math.hypot(u / rx, v / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
    // los cristales de yeso asomando
    for (let k = 0; k < 26; k++) { const x = -2 + r() * 4, z = -1.4 + r() * 3.4; if (!inF(x, z, .1)) continue; const y = T + hy(x, z) - .02; b.shape('box', V(x, y + .02, z), V(.014, .06, .03), C(['#e8f0f2', '#d8e8ec', '#f2f6f6'][k % 3]), { rot: E(r() - .5, r() * 3, r() - .5) }); }
    // los visitantes descalzos en fila por la cresta y los que se sientan arriba
    { const [x, z, rx, , h, a] = DUN[2]; for (let k = 0; k < 7; k++) { const t = (k - 3) * .14, px = x + Math.cos(a) * t, pz = z - Math.sin(a) * t; person(b, px, pz, k, hy(px, pz) - .02); } }
    { const [x, z] = DUN[0]; for (let k = 0; k < 3; k++) person(b, x + k * .06, z, k + 3, hy(x, z) - .04); }
    // las pocas yucas y arbustos que aguantan
    for (const [x, z] of puntos(.34, r)) { if (!inF(x, z, .1) || r() < .55) continue; const y = T + hy(x, z) - .02; if (r() < .5) yuca(b, r, x, z, 1.3, y); else b.shape('ico1', V(x, y + .02, z), V(.05, .035, .05), C('#9aa070')); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Dunas de Bilbao =====================
  // Las dunas doradas mandan: los médanos altos de arena dorada de Viesca, con sus crestas afiladas y las huellas
  // de las motos que los suben y bajan; las cuatrimotos y el arenero saltando; los que bajan en tabla por la
  // pendiente; el campamento con su toldo y la troca; los mezquites y la sierra seca detrás.
  function bilbao7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13620);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 13620, W.piso);
    const busy = [];
    sierra(b, .2, -2.15, 1.2, 6, .13, { sq: .4, cols: ['#a88a6a', '#9a7e60', '#8e7256', '#82684e'] }); busy.push({ x: .2, z: -2.15, r: .9 });
    const DUN = [[-.5, -.7, 1.1, .5, .5, .4], [.9, -.5, .9, .45, .42, -.3], [-.1, .55, 1.0, .5, .45, -.1], [1.3, .8, .6, .38, .3, .6], [-1.4, .5, .6, .4, .3, -.5]];
    for (const [x, z, rx, rz, h, a] of DUN) { if (!inF(x, z, -.3)) continue; duna(b, x, z, rx, rz, h, a, '#e2b878', '#ecc88a'); busy.push({ x, z, r: Math.min(rx, rz) }); }
    const hy = (x, z) => { let m = 0; for (const [dx, dz, rx, rz, h, a] of DUN) { const u = (x - dx) * Math.cos(a) - (z - dz) * Math.sin(a), v = (x - dx) * Math.sin(a) + (z - dz) * Math.cos(a), d = Math.hypot(u / rx, v / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
    // las huellas de las motos subiendo y bajando
    for (let s = 0; s < 3; s++) for (let k = 0; k < 16; k++) { const t = k / 15, x = -1.6 + t * 3 + s * .2, z = -1.0 + Math.sin(t * 5 + s) * .5 + s * .6; if (!inF(x, z, .05)) continue; b.shape('box', V(x, T + hy(x, z) - .012, z), V(.13, .006, .02), C('#c89a60'), { rot: E(0, -Math.atan(Math.cos(t * 5 + s) * 2.5 / 3), 0) }); }
    // las cuatrimotos, el arenero saltando y los que bajan en tabla
    const cuatri = (x, z, a, col, salto = 0) => { const y = T + hy(x, z) - .01 + salto; b.shape('box', V(x, y + .025, z), V(.05, .03, .09), C(col), { rot: E(salto ? -.3 : 0, a, 0) }); for (const [u, v] of [[-.03, -.035], [.03, -.035], [-.03, .035], [.03, .035]]) b.shape('cyl12', V(x + Math.cos(a) * u + Math.sin(a) * v, y + .015, z - Math.sin(a) * u + Math.cos(a) * v), V(.016, .012, .016), C('#2a2a2a'), { rot: E(0, a, Math.PI / 2) }); person(b, x, z, 4, y - T + .03); };
    cuatri(-.5, -.5, .4, '#e8433a'); cuatri(.6, -.3, 2.2, '#2fa3d9'); cuatri(-1.2, .7, 1.2, '#f2c230');
    { const x = .3, z = .45, a = -.6, y = T + hy(x, z) + .1; b.shape('box', V(x, y, z), V(.1, .05, .16), C('#3a3a3a'), { rot: E(-.4, a, 0) }); b.shape('box', V(x, y + .06, z), V(.1, .006, .1), C('#f07a1a'), { rot: E(-.4, a, 0) }); for (const [u, v] of [[-.06, -.06], [.06, -.06], [-.06, .06], [.06, .06]]) b.shape('cyl12', V(x + Math.cos(a) * u + Math.sin(a) * v, y - .02, z - Math.sin(a) * u + Math.cos(a) * v), V(.025, .018, .025), C('#2a2a2a'), { rot: E(0, a, Math.PI / 2) }); person(b, x, z, 2, y - T); }
    for (const [x, z] of [[1.0, .6], [-.1, .3]]) { const y = T + hy(x, z) - .01; b.shape('box', V(x, y + .005, z), V(.03, .006, .1), C(COLOR[Math.floor(r() * 6)]), { rot: E(.3, 0, 0) }); person(b, x, z, Math.floor(r() * 6), y - T + .01); }
    // el campamento con su toldo y la troca
    { const x = 1.5, z = -.1; for (const [dx, dz] of [[-.12, -.1], [.12, -.1], [-.12, .1], [.12, .1]]) b.shape('box', V(x + dx, T, z + dz), V(.008, .16, .008), C('#d8d0c0')); b.shape('box', V(x, T + .16, z), V(.28, .008, .24), C('#e8433a')); for (let k = 0; k < 3; k++) person(b, x - .08 + k * .08, z, k); b.shape('box', V(x - .35, T + .02, z + .1), V(.16, .035, .07), C('#fbfaf6')); b.shape('box', V(x - .32, T + .055, z + .1), V(.06, .035, .066), C('#fbfaf6')); busy.push({ x, z, r: .22 }); }
    orilla(b, r, busy, (x, z) => hy(x, z) < .03 && !hits(busy, x, z, .04), { at, keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Catedral de Saltillo =====================
  // La catedral manda: la fachada churrigueresca de cantera rosada, labrada de arriba abajo con sus estípites, sus
  // nichos y sus santos, y la torre alta a un lado de tres cuerpos con su cupulín; la cúpula con su linternilla y la
  // capilla del Santo Cristo; enfrente, el atrio con su reja, la fuente y la gente; alrededor, las casonas de cantera.
  function catedral7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13630);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 13630, W.piso);
    const busy = [];
    // la nave, la cúpula con su linternilla y la capilla del Santo Cristo
    const CX = -.15, CZ = -1.05, FZ = CZ + .42;
    b.shape('box', V(CX, T, CZ - .1), V(.56, .36, .9), C(CANT[1])); b.shape('box', V(CX, T + .36, CZ - .1), V(.58, .022, .92), C(CANT[3]));
    b.shape('cyl12', V(CX, T + .38, CZ - .35), V(.18, .12, .18), C(CANT[0])); b.shape('ico1', V(CX, T + .5, CZ - .35), V(.18, .2, .18), C('#e2c8a0')); b.shape('cyl12', V(CX, T + .68, CZ - .35), V(.05, .08, .05), C(CANT[0])); b.shape('ico1', V(CX, T + .76, CZ - .35), V(.05, .05, .05), C('#e2c8a0'));
    b.shape('box', V(CX - .45, T, CZ - .15), V(.28, .28, .4), C(CANT[2])); b.shape('ico1', V(CX - .45, T + .28, CZ - .15), V(.12, .12, .12), C('#d8c098'));
    // la fachada churrigueresca: el muro alto, los estípites, los nichos con santos y el remate
    b.shape('box', V(CX, T, FZ), V(.5, .56, .08), C(CANT[0])); b.shape('cone4', V(CX, T + .56, FZ), V(.24, .16, .05), C(CANT[0]), { rot: E(0, .785, 0) });
    for (let p = 0; p < 2; p++) for (const sd of [-1, -.4, .4, 1]) { const x = CX + sd * .18, y = T + .02 + p * .26; b.shape('box', V(x, y, FZ + .05), V(.03, .22, .02), C(CANT[3])); b.shape('cone4', V(x, y + .1, FZ + .05), V(.03, .06, .025), C(CANT[2]), { rot: E(Math.PI, .785, 0) }); for (let k = 0; k < 3; k++) b.shape('box', V(x, y + .03 + k * .06, FZ + .062), V(.04, .012, .006), C(CANT[1])); }
    for (let p = 0; p < 2; p++) for (const sd of [-1, 1]) { const x = CX + sd * .29, y = T + .08 + p * .26; b.shape('box', V(x - sd * .0, y, FZ + .045), V(.06, .1, .006), C('#8a7058')); person(b, x, FZ + .05, 6, y - T - .01); }
    b.shape('box', V(CX, T, FZ + .045), V(.12, .2, .006), C('#5a3a22')); b.shape('cyl12', V(CX, T + .2, FZ + .045), V(.06, .006, .06), C('#5a3a22'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('cyl12', V(CX, T + .38, FZ + .046), V(.05, .006, .05), C('#8a7058'), { rot: E(Math.PI / 2, 0, 0) }); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; b.shape('box', V(CX + Math.cos(a) * .065, T + .38 + Math.sin(a) * .065, FZ + .046), V(.025, .012, .004), C(CANT[3]), { rot: E(0, 0, a) }); }
    torreCant(b, CX + .4, FZ - .1, { w: .22, h1: .62, n: 3 });
    busy.push({ x: CX, z: CZ, r: .68 }, { x: CX + .4, z: FZ - .1, r: .16 }, { x: CX - .45, z: CZ - .15, r: .25 });
    // el atrio con su reja, la fuente y la gente
    for (let k = 0; k < 11; k++) b.shape('box', V(CX - .55 + k * .11, T, FZ + .32), V(.006, .07, .006), C('#2a2e36')); b.shape('box', V(CX - .25, T + .07, FZ + .32), V(.6, .006, .006), C('#2a2e36')); b.shape('box', V(CX + .4, T + .07, FZ + .32), V(.3, .006, .006), C('#2a2e36'));
    b.shape('box', V(0, T + .002, .6), V(2.0, .008, 1.4), C('#e8dcc4'));
    fuente(b, 0, .65, 1.0, CANT[2], CANT[1]); busy.push({ x: 0, z: .65, r: .25 });
    for (const [x, z] of [[-.75, .3], [.75, .3], [-.75, 1.0], [.75, 1.0]]) { parkTree(b, x, z, 1.05, r); busy.push({ x, z, r: .14 }); }
    gente(b, r, 30, () => { const x = (r() - .5) * 1.9, z = -.4 + r() * 1.7; return hits(busy, x, z, -.02) ? null : [x, z]; });
    globero(b, r, -.35, .3);
    // las casonas de cantera alrededor
    grove(b, r, busy, { step: .32, keep: .75, m: .1, test: (x, z) => !hits(busy, x, z, .05) && (Math.abs(x) > 1.05 || z > 1.35 || z < -1.55), plant: (x, z) => { if (r() < .7 && mancha(x, z) > .3) casaAdobe(b, r, x, z, Math.atan2(-x, -z + .5), { w: .3, d: .22, h: .22, col: CANT[Math.floor(r() * 4)] }); else tree(b, x, T, z, 1.9, r, '#6a8a48'); busy.push({ x, z, r: .16 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Museo del Desierto =====================
  // El museo manda: el edificio largo y curvo que abraza la loma, con su muro de piedra y su franja de cristal, y
  // en la explanada de la entrada el tiranosaurio gigante de pie con la boca abierta; el jardín de cactáceas con las
  // biznagas, los órganos, las yucas y los nopales; los niños de excursión, el camión escolar y los visitantes.
  function museo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13640);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 13640, W.piso);
    const busy = [];
    // la loma y el edificio curvo que la abraza: muro de piedra, franja de cristal y techo
    const hy = sierra(b, -.1, -1.4, 1.6, 4, .1, { sq: .55, cols: ['#b8a888', '#a8987a', '#9e8e72', '#94846a'] });
    const AR = 1.25, AX = -.1, AZ = -.9;
    for (let k = 0; k < 16; k++) { const a = Math.PI * (.15 + k / 15 * .7), x = AX + Math.cos(a) * AR, z = AZ + Math.sin(a) * AR * .55, rot = -a + Math.PI / 2;
      b.shape('box', V(x, T, z), V(.2, .26, .2), C(['#b8a890', '#a89880'][k % 2]), { rot: E(0, rot, 0) });
      b.shape('box', V(x + Math.cos(a) * .101, T + .12, z + Math.sin(a) * .101 * .55), V(.2, .1, .006), C('#8fb0c0'), { rot: E(0, rot, 0) });
      b.shape('box', V(x, T + .26, z), V(.22, .02, .24), C('#d8d4cc'), { rot: E(0, rot, 0) }); busy.push({ x, z, r: .14 }); }
    // la explanada de la entrada y el tiranosaurio de pie con la boca abierta
    const DX = .1, DZ = .55, DC = '#5a6a4a';
    b.shape('box', V(DX, T + .002, DZ), V(1.5, .008, .9), C('#e2d8c4')); b.shape('box', V(DX, T, DZ), V(.4, .05, .3), C('#b8a890'));
    const dy = T + .05;
    for (const sd of [-1, 1]) { b.shape('box', V(DX + sd * .06, dy, DZ), V(.05, .16, .07), C(DC), { rot: E(.2, 0, 0) }); b.shape('box', V(DX + sd * .06, dy, DZ + .03), V(.06, .015, .1), C(DC)); }
    b.shape('oct1', V(DX, dy + .24, DZ - .02), V(.12, .1, .2), C(DC), { rot: E(-.4, 0, 0) });
    bar(b, V(DX, dy + .2, DZ - .18), V(DX, dy + .08, DZ - .55), .06, DC, .01);
    bar(b, V(DX, dy + .3, DZ + .08), V(DX, dy + .42, DZ + .16), .05, DC);
    b.shape('box', V(DX, dy + .45, DZ + .24), V(.09, .07, .16), C(DC)); b.shape('box', V(DX, dy + .39, DZ + .26), V(.08, .03, .14), C(DC), { rot: E(.35, 0, 0) }); b.shape('box', V(DX, dy + .42, DZ + .3), V(.075, .015, .08), C('#c8604a'));
    for (const sd of [-1, 1]) { b.shape('oct1', V(DX + sd * .046, dy + .48, DZ + .22), V(.008, .01, .01), C('#f2c230')); bar(b, V(DX + sd * .05, dy + .3, DZ + .1), V(DX + sd * .06, dy + .26, DZ + .16), .008, DC); }
    busy.push({ x: DX, z: DZ, r: .3 }, { x: DX, z: DZ - .4, r: .1 });
    // los niños de excursión, el camión escolar y los visitantes
    for (let k = 0; k < 10; k++) { const a = -1 + k * .2, x = DX + Math.sin(a) * .42, z = DZ + .1 + Math.cos(a) * .3; person(b, x, z, k, -.015); }
    { const x = 1.3, z = 1.25; b.shape('box', V(x, T + .03, z), V(.14, .12, .4), C('#f2c230'), { rot: E(0, .3, 0) }); for (let k = 0; k < 5; k++) b.shape('box', V(x + .071 * Math.cos(.3), T + .1, z - .14 + k * .07), V(.004, .04, .05), C('#c8dce4'), { rot: E(0, .3, 0) }); busy.push({ x, z, r: .22 }); }
    gente(b, r, 12, () => { const x = DX + (r() - .5) * 1.4, z = DZ + (r() - .5) * .8; return hits(busy, x, z, -.02) ? null : [x, z]; });
    // el jardín de cactáceas: biznagas, órganos, yucas, nopales y lechuguillas
    grove(b, r, busy, { step: .24, keep: .8, m: .06, test: (x, z) => !hits(busy, x, z, .04) && hy(x, z) < .12, plant: (x, z) => { const y = T + hy(x, z) - .02, u = r(); if (u < .25) barrel(b, x, y, z, 1.6, r); else if (u < .45) organo(b, r, x, z, 1.3, y); else if (u < .62) yuca(b, r, x, z, 1.3, y); else if (u < .8) nopal(b, x, y, z, 1.3, r); else lechuguilla(b, r, x, z, 1.6, y); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Parras de la Fuente =====================
  // Los viñedos mandan: las hileras largas de parras en sus espalderas, verdes y cargadas de uvas moradas, en el
  // valle; la casa grande de la hacienda vinícola con sus arcos, su capilla y la bodega de barricas; los nogales; en
  // el cerro de atrás, la capillita del Santo Madero con su escalinata larga; la gente en la vendimia.
  function parras7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13650);
    const W = cunas(FLOWER7, lado(FLOWER7, CAMPO, (x, z) => z < -1.1 && x < .2 ? 'town' : 'field')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => CAMPO(k)), 13650, W.piso);
    const busy = [];
    // el cerro de atrás con la capillita y su escalinata larga
    const hy = sierra(b, 1.0, -1.65, .9, 5, .12, { sq: .7, cols: ['#a8987a', '#9e9070', '#948868', '#8a8060', '#80785a'] });
    const PX = 1.0, PZ = -1.65, py = T + hy(PX, PZ);
    b.shape('box', V(PX, py - .02, PZ), V(.14, .14, .2), C('#f6f2e8')); b.gable(PX, py + .12, PZ, .16, .22, .06, C('#a8443a'), 0); b.shape('box', V(PX, py + .12, PZ + .11), V(.06, .1, .02), C('#f6f2e8'));
    for (let k = 0; k < 14; k++) { const t = k / 13, x = PX - .1 - t * .3, z = PZ + .15 + t * .55; b.shape('box', V(x, T + hy(x, z) - .01, z), V(.06, .015, .05), C('#e8dcc4'), { rot: E(0, -.5, 0) }); }
    busy.push({ x: PX, z: PZ, r: .7 });
    // la hacienda: la casa grande de arcos, la capilla y la bodega de barricas
    const HX = -.7, HZ = -1.1;
    b.shape('box', V(HX, T, HZ), V(.8, .26, .32), C('#f2e6cc')); b.gable(HX, T + .26, HZ, .84, .36, .1, C('#a8443a'), Math.PI / 2);
    arcos(b, HX - .36, HZ + .17, HX + .36, HZ + .17, 7, .16, '#e8dcc0', true);
    iglesia(b, HX - .55, HZ + .1, { w: .18, l: .3, h: .18, col: '#f2e6cc', trim: '#d8c4a0', front: '#ece0c8', dome: '#d8a060', roof: '#d8ccb4', towers: 1, th: .4, tw: .08, r });
    const BX = HX + .55, BZ = HZ + .1; b.shape('box', V(BX, T, BZ), V(.3, .2, .3), C('#d8c098')); b.gable(BX, T + .2, BZ, .32, .32, .08, C('#a8443a'), 0);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) b.shape('cyl12', V(BX - .12 + i * .08, T + .04 + j * .075, BZ + .2), V(.035, .07, .035), C('#8a5a3a'), { rot: E(0, 0, Math.PI / 2) });
    busy.push({ x: HX, z: HZ, r: .45 }, { x: HX - .55, z: HZ + .1, r: .22 }, { x: BX, z: BZ, r: .22 });
    gente(b, r, 10, () => { const x = HX + (r() - .5) * 1.1, z = HZ + .3 + r() * .25; return hits(busy, x, z, -.05) ? null : [x, z]; });
    // las hileras de parras en sus espalderas con las uvas y la gente en la vendimia
    for (let row = 0; row < 9; row++) { const z = -.45 + row * .26; for (let x = -2.3; x < 2.3; x += .12) { if (!inF(x, z, .04) || hits(busy, x, z)) continue; b.shape('box', V(x, T, z), V(.012, .1, .012), C('#7a5a3a')); b.shape('ico0', V(x, T + .1, z), V(.055, .04, .04), C(['#4f8a3a', '#5a9442', '#468036'][Math.floor(r() * 3)])); if (r() < .35) b.shape('ico0', V(x + .02, T + .07, z + .03), V(.014, .02, .014), C('#5a2a5a')); } }
    for (let k = 0; k < 8; k++) { const x = -1.6 + r() * 3.2, z = -.32 + Math.floor(r() * 8) * .26; if (!inF(x, z, .1) || hits(busy, x, z)) continue; person(b, x, z, k); b.shape('cyl12', V(x + .04, T, z), V(.025, .04, .025), C('#a88050')); }
    // los nogales en las orillas
    orilla(b, r, busy, (x, z) => at(x, z) === 'town' && !hits(busy, x, z, .03), { at: () => 'grass', keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Sierra de Arteaga =====================
  // La sierra manda: la montaña en capas cubierta de pinos que se pintan de blanco hacia arriba con la nieve; las
  // cabañas de madera con el techo nevado y su humo, la pista donde la gente se desliza en trineo y la que baja
  // esquiando; el muñeco de nieve, los niños; el camino que sube con la troca.
  function arteaga7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13660);
    const W = cunas(FLOWER7, lado(FLOWER7, ARTEAGA, () => 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => ARTEAGA(k)), 13660, W.piso);
    const busy = [];
    const hy = sierra(b, -.1, -1.3, 2.2, 8, .13, { sq: .6, cols: ['#5f8a44', '#5a8442', '#567f3e', '#6a7a5a', '#a8aaa4', '#e6e8ea', '#f2f4f6', '#f8fafb'] });
    const nieve = (x, z) => hy(x, z) > .5;
    // la pista blanca de trineos y esquí que baja por la ladera
    for (let k = 0; k < 18; k++) { const t = k / 17, x = .6 - t * .3 + Math.sin(t * 4) * .1, z = -1.55 + t * 1.9; if (!inF(x, z, .05)) continue; b.shape('box', V(x, T + hy(x, z) - .005, z), V(.28, .012, .14), C('#f8fafb')); busy.push({ x, z, r: .14 }); }
    for (const [t, i] of [[.25, 1], [.5, 3], [.7, 5]]) { const x = .6 - t * .3 + Math.sin(t * 4) * .1, z = -1.55 + t * 1.9, y = hy(x, z); b.shape('box', V(x, T + y + .005, z), V(.04, .01, .08), C('#c8302a')); person(b, x, z, i, y + .005); }
    { const t = .4, x = .7 - t * .3 + Math.sin(t * 4) * .1, z = -1.55 + t * 1.9, y = hy(x, z); person(b, x, z, 2, y); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .012, T + y + .003, z + .02), V(.008, .004, .1), C('#2a6ab8')); }
    // las cabañas de madera con techo nevado y su humo
    for (const [x, z] of [[-.8, -.1], [-1.3, .35], [-.4, .55], [1.2, .2], [1.5, -.35]]) { if (!inF(x, z, .15)) continue; const y = T + hy(x, z) - .02; b.shape('box', V(x, y, z), V(.24, .14, .18), C(['#8a5a3a', '#a8805a', '#7a4a30'][Math.floor(r() * 3)])); b.gable(x, y + .14, z, .28, .22, .1, C('#f4f6f8'), Math.atan2(-x, -z)); b.shape('box', V(x + .07, y + .14, z), V(.03, .12, .03), C('#8a8478')); humo(b, r, x + .07, y + .28, z, 3); b.shape('box', V(x, y + .04, z + .091), V(.05, .08, .004), C('#4a3020')); busy.push({ x, z, r: .16 }); }
    // el muñeco de nieve y los niños
    { const x = -.75, z = .9, y = T + hy(x, z); b.shape('ico1', V(x, y + .03, z), V(.05, .045, .05), C('#fbfbfa')); b.shape('ico1', V(x, y + .1, z), V(.035, .032, .035), C('#fbfbfa')); b.shape('cone4', V(x, y + .1, z + .035), V(.006, .025, .006), C('#f07a1a'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('cyl12', V(x, y + .13, z), V(.02, .03, .02), C('#2a2a2a')); for (let k = 0; k < 3; k++) person(b, x + .1 + k * .07, z + .05, k + 2, y - T - .015); busy.push({ x, z, r: .15 }); }
    // el camino que sube con la troca
    const CM = []; for (let i = 0; i <= 16; i++) { const t = i / 16; CM.push([-1.9 + t * 1.3 + Math.sin(t * 8) * .15, 1.6 - t * 1.6]); }
    for (let i = 0; i < CM.length - 1; i++) { const [x0, z0] = CM[i], [x1, z1] = CM[i + 1]; if (!inF(x0, z0, .02)) continue; b.shape('box', V((x0 + x1) / 2, T + hy(x0, z0) - .005, (z0 + z1) / 2), V(.1, .01, Math.hypot(x1 - x0, z1 - z0) + .02), C('#a8a49a'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); busy.push({ x: x0, z: z0, r: .08 }); }
    { const [x, z] = CM[7], [x1, z1] = CM[8], a = Math.atan2(x1 - x, z1 - z), y = T + hy(x, z); b.shape('box', V(x, y + .02, z), V(.07, .035, .16), C('#c8302a'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.sin(a) * .03, y + .055, z + Math.cos(a) * .03), V(.066, .035, .06), C('#c8302a'), { rot: E(0, a, 0) }); }
    // los pinos: verdes abajo y nevados arriba
    for (const [x, z] of puntos(.27, r)) { if (hits(busy, x, z, .03) || r() < .15) continue; const y = T + hy(x, z) - .02; if (nieve(x, z)) snowFir(b, x, y, z, 1.2, r); else fir(b, x, y, z, 1.4 + r() * .4, r); busy.push({ x, z, r: .1 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Presa de la Amistad =====================
  // La cortina manda: el muro de concreto largo y curvo que cierra el río Bravo, con sus compuertas, el camino arriba
  // y, en medio, la línea de la frontera con las dos águilas de bronce en sus pedestales (una de cada país); el
  // embalse azul que se extiende con las lanchas de pesca; del otro lado, el desierto de mezquites y la aduana.
  function amistad7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13670);
    const dz = x => -.2 + x * .1 - Math.cos(x * .6) * .15; // la línea de la cortina
    const W = cunas(FLOWER7, lado(FLOWER7, AMISTAD, (x, z) => z > dz(x) + .05 ? 'water' : 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => AMISTAD(k)), 13670, W.piso);
    const busy = [], agua = (x, z) => z > dz(x) + .12;
    for (const [x, z] of puntos(.3, r)) if (agua(x, z) && r() < .55) b.shape('cyl6', V(x, YW + .003, z), V(.2, .003, .15), C(['#3a8aa8', '#2f7a9a', '#4a9ab8'][Math.floor(r() * 3)]));
    // la cortina: el muro largo, las compuertas, el camino de arriba con los coches
    for (let x = -2.4; x < 2.4; x += .12) { const z = dz(x); if (!inF(x, z, -.02)) continue; const a = -Math.atan(.1 + Math.sin(x * .6) * .09); b.shape('box', V(x, YW - .02, z), V(.13, T - YW + .2, .18), C('#c8c4ba'), { rot: E(0, a, 0) }); b.shape('box', V(x, T + .18, z), V(.13, .02, .22), C('#a8a49a'), { rot: E(0, a, 0) }); b.shape('box', V(x, T + .21, z - .1), V(.13, .03, .012), C('#e8e4da'), { rot: E(0, a, 0) }); }
    for (let k = 0; k < 6; k++) { const x = -.9 + k * .3, z = dz(x) - .095; b.shape('box', V(x, T + .02, z), V(.14, .14, .01), C('#6a7a8a')); b.shape('box', V(x, T - .02, z - .15), V(.12, .02, .26), C('#e8f2f4')); }
    for (const [x, a, col] of [[-1.4, 1.57, '#c8302a'], [-.5, -1.57, '#fbfaf6'], [1.3, 1.57, '#2a6ab8']]) { const z = dz(x); b.shape('box', V(x, T + .22, z), V(.14, .035, .07), C(col)); b.shape('box', V(x + .02, T + .25, z), V(.06, .03, .066), C(col)); }
    busyLine(busy, -2.4, dz(-2.4), 2.4, dz(2.4), .14);
    // la línea de la frontera y las dos águilas de bronce en sus pedestales
    for (const sd of [-1, 1]) { const x = sd * .22, z = dz(x) - .02, y = T + .2; b.shape('box', V(x, y, z), V(.1, .22, .1), C('#d8d4cc')); const BR = '#6a5a3e'; b.shape('oct1', V(x, y + .3, z), V(.04, .05, .035), C(BR)); for (const s2 of [-1, 1]) b.shape('box', V(x + s2 * .06, y + .34, z), V(.09, .02, .04), C(BR), { rot: E(0, 0, s2 * .5) }); b.shape('oct1', V(x, y + .36, z + .03), V(.016, .018, .02), C(BR)); }
    b.shape('box', V(0, T + .201, dz(0)), V(.02, .004, .22), C('#c8302a'));
    for (let k = 0; k < 4; k++) person(b, -.1 + k * .07, dz(0) - .02, k, .2);
    // las lanchas de pesca en el embalse y las garzas
    for (const [x, z, a] of [[-1.0, 1.0, .5], [.5, 1.4, 1.2], [1.4, .6, 2.2], [-.3, .4, .9]]) if (agua(x, z) && inF(x, z, .14)) lancha(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 6)], 2);
    for (let k = 0; k < 4; k++) { const x = -2 + r() * 4, z = dz(x) + .2; if (agua(x, z) && inF(x, z, .05)) garza(b, x, YW, z, r() * 6); }
    // la aduana y el desierto de mezquites del otro lado
    { const x = -.9, z = -1.0; b.shape('box', V(x, T, z), V(.5, .16, .24), C('#e8e2d6')); b.shape('box', V(x, T + .16, z), V(.6, .015, .34), C('#5a6a7a')); for (let k = 0; k < 3; k++) b.shape('box', V(x - .15 + k * .15, T + .05, z + .121), V(.08, .08, .004), C('#8fb0c0')); busy.push({ x, z, r: .32 }); }
    orilla(b, r, busy, (x, z) => !agua(x, z) && z < dz(x) - .2 && !hits(busy, x, z, .03), { at, keep: .65 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Misión de San Bernardo =====================
  // Las ruinas mandan: los muros altísimos de piedra de la iglesia de la misión, sin techo, con la nave abierta al
  // cielo, el arranque de la cúpula y la portada con su arco; la torre trunca, los muros caídos del convento y los
  // montones de piedra; los visitantes con el guía; el desierto alrededor de mezquites y nopales.
  function sanbernardo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13680);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 13680, W.piso);
    const busy = [], PI = ['#b89a78', '#a88a6a', '#c4a888', '#9a7e60'];
    // la nave sin techo: los muros altísimos con sus ventanas y contrafuertes, el arranque de la cúpula
    const NX = -.1, NZ = -.45, NL = 1.3, NW = .5, NH = .62;
    for (const sd of [-1, 1]) { for (let k = 0; k < 6; k++) { const z = NZ - NL / 2 + .1 + k * .22, h = NH - (sd > 0 && k > 3 ? (k - 3) * .14 : 0) - r() * .04; b.shape('box', V(NX + sd * NW / 2, T, z), V(.07, h, .23), C(PI[(k + (sd > 0 ? 1 : 0)) % 4])); if (k % 2) b.shape('box', V(NX + sd * (NW / 2 + .036), T + h * .6, z), V(.004, .1, .06), C(OSCURO)); } for (let k = 0; k < 3; k++) b.shape('box', V(NX + sd * (NW / 2 + .06), T, NZ - .4 + k * .45), V(.06, NH * .7, .09), C(PI[3]), { rot: E(0, 0, sd * -.08) }); }
    b.shape('box', V(NX, T, NZ - NL / 2), V(NW + .07, NH * .9, .07), C(PI[1]));
    const DY = T + NH; for (let k = 0; k < 10; k++) { const a = Math.PI * k / 9; b.shape('box', V(NX + Math.cos(a) * .22, DY + Math.sin(a) * .12, NZ - .35), V(.05, .05, .07), C(PI[k % 4]), { rot: E(0, 0, a - Math.PI / 2) }); }
    b.shape('box', V(NX, T + .001, NZ), V(NW - .04, .008, NL - .05), C('#c8b490'));
    // la portada con su arco y la torre trunca
    const FZ = NZ + NL / 2;
    b.shape('box', V(NX, T, FZ), V(NW + .1, NH + .1, .09), C(PI[0])); b.shape('box', V(NX, T, FZ + .046), V(.16, .3, .004), C('#4a3828')); b.shape('cyl12', V(NX, T + .3, FZ + .046), V(.08, .006, .08), C('#4a3828'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(NX, T + .46, FZ + .046), V(.07, .08, .004), C(OSCURO)); for (const sd of [-1, 1]) b.shape('cyl6', V(NX + sd * .14, T, FZ + .055), V(.02, .4, .02), C(PI[2]));
    b.shape('box', V(NX - NW / 2 - .1, T, FZ - .05), V(.2, .5, .2), C(PI[1])); for (let k = 0; k < 4; k++) b.shape('box', V(NX - NW / 2 - .16 + (k % 2) * .12, T + .5, FZ - .1 + Math.floor(k / 2) * .1), V(.06, .03 + r() * .06, .06), C(PI[k % 4]));
    busy.push({ x: NX, z: NZ, r: .75 }, { x: NX, z: NZ + .55, r: .35 }, { x: NX - .35, z: FZ, r: .15 });
    // los muros caídos del convento y los montones de piedra
    for (const [x0, z0, x1, z1] of [[.35, -.8, .95, -.8], [.95, -.8, .95, -.1], [.35, -.1, .7, -.1]]) { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / .12); for (let k = 0; k <= n; k++) b.shape('box', V(x0 + (x1 - x0) * k / n, T, z0 + (z1 - z0) * k / n), V(.12, .08 + r() * .14, .08), C(PI[Math.floor(r() * 4)])); busyLine(busy, x0, z0, x1, z1, .1); }
    for (let k = 0; k < 8; k++) { const x = -.9 + r() * 2, z = -1.4 + r() * 2; if (hits(busy, x, z, .02) || !inF(x, z, .2)) continue; b.shape('ico0', V(x, T + .02, z), V(.06, .04, .05), C(PI[k % 4])); }
    // los visitantes con el guía
    gente(b, r, 16, () => { const x = -.6 + r() * 1.2, z = .3 + r() * .9; return hits(busy, x, z, -.03) ? null : [x, z]; });
    for (let k = 0; k < 5; k++) person(b, NX - .1 + k * .05, NZ + (k - 2) * .15, k);
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .6 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Maderas del Carmen =====================
  // Las montañas mandan: la sierra de roca rojiza que sube como isla en el desierto, con sus paredes y cañadas, y
  // arriba el bosque de pinos y encinos; abajo, el desierto de lechuguillas, yucas y candelillas; el oso negro con
  // sus oseznos en la ladera, el venado; la cabaña de los guardabosques y el camino de terracería con la troca.
  function carmen7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13690);
    const W = cunas(FLOWER7, lado(FLOWER7, CARMEN, (x, z) => z > .9 ? 'desert' : 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => CARMEN(k)), 13690, W.piso);
    const busy = [];
    // la sierra de roca rojiza en capas con el bosque arriba
    const s1 = sierra(b, -.3, -.85, 1.9, 9, .14, { sq: .62, cols: ['#b08a6a', '#a8805e', '#9e7656', '#946e50', '#8a6a4a', '#6a7a48', '#5a7442', '#567040', '#4f6a3a'] });
    const s2 = sierra(b, 1.4, -.4, .9, 6, .13, { sq: .7, cols: ['#b08a6a', '#a8805e', '#9e7656', '#6a7a48', '#5a7442', '#4f6a3a'] });
    const hy = (x, z) => Math.max(s1(x, z), s2(x, z));
    // las paredes y cañadas de roca en la cara
    for (let k = 0; k < 16; k++) { const x = -1.8 + k * .22, z = -.1 + Math.abs(Math.sin(k * 1.3)) * .15, y = T + hy(x, z); if (y < T + .15) continue; b.shape('box', V(x, y - .06, z), V(.05, .025, .18), C('#7a5a42'), { rot: E(.6, (k % 2 - .5) * .4, 0) }); }
    // el bosque de pinos y encinos arriba
    for (const [x, z] of puntos(.24, r)) { const h = hy(x, z); if (h < .7 || r() < .2) continue; const y = T + h - .02; if (r() < .65) fir(b, x, y, z, 1.4 + r() * .3, r); else tree(b, x, y, z, 1.8, r, '#4f6a3a'); busy.push({ x, z, r: .1 }); }
    // el oso negro con sus oseznos en la ladera y el venado
    const oso = (x, z, a, s = 1) => { const y = T + hy(x, z) - .01, sn = Math.sin(a), c = Math.cos(a); b.shape('oct1', V(x, y + .04 * s, z), V(.04 * s, .035 * s, .065 * s), C('#2a2422'), { rot: E(0, a, 0) }); b.shape('oct1', V(x + sn * .06 * s, y + .05 * s, z + c * .06 * s), V(.025 * s, .025 * s, .03 * s), C('#2a2422')); b.shape('box', V(x + sn * .085 * s, y + .045 * s, z + c * .085 * s), V(.014 * s, .012 * s, .014 * s), C('#8a6a4a')); for (const [u, v] of [[-.02, -.035], [.02, -.035], [-.02, .035], [.02, .035]]) b.shape('box', V(x + c * u * s + sn * v * s, y, z - sn * u * s + c * v * s), V(.014 * s, .03 * s, .014 * s), C('#2a2422')); };
    oso(.35, .1, -.6, 1.6); oso(.5, .2, -.3, .8); oso(.28, .25, .2, .8);
    { const x = -1.0, z = .35, y = T + hy(x, z); b.shape('box', V(x, y + .06, z), V(.035, .035, .09), C('#a87a4a'), { rot: E(0, .8, 0) }); for (const [u, v] of [[-.012, -.035], [.012, -.035], [-.012, .035], [.012, .035]]) b.shape('box', V(x + u, y, z + v), V(.007, .065, .007), C('#7a5a3a')); b.shape('box', V(x + .05, y + .1, z + .03), V(.018, .04, .022), C('#a87a4a')); }
    // la cabaña de los guardabosques y el camino de terracería con la troca
    { const x = 1.4, z = .85; b.shape('box', V(x, T, z), V(.26, .14, .2), C('#8a6a48')); b.gable(x, T + .14, z, .3, .24, .09, C('#5a6a5a'), 0); b.shape('box', V(x - .18, T, z + .05), V(.006, .3, .006), C('#d8d8d0')); b.shape('box', V(x - .14, T + .26, z + .05), V(.07, .045, .004), C('#2a7a4a')); busy.push({ x, z, r: .18 }); }
    for (let i = 0; i < 16; i++) { const t = i / 15, x = -2.2 + t * 3.4, z = 1.35 + Math.sin(t * 4) * .2; if (!inF(x, z, .02)) continue; b.shape('box', V(x, T + .002, z), V(.24, .008, .11), C('#d8c4a0'), { rot: E(0, -Math.atan(Math.cos(t * 4) * .24), 0) }); busy.push({ x, z, r: .08 }); }
    { const x = .3, z = 1.35 + Math.sin(.74 * 4) * .2; b.shape('box', V(x, T + .02, z), V(.16, .035, .07), C('#5a6a3a')); b.shape('box', V(x + .03, T + .055, z), V(.06, .035, .066), C('#5a6a3a')); }
    // abajo, el desierto de lechuguillas, yucas y candelillas
    orilla(b, r, busy, (x, z) => hy(x, z) < .05 && !hits(busy, x, z, .03), { at: () => 'desert', keep: .65 });
    for (const [x, z] of puntos(.3, r)) { const h = hy(x, z); if (h < .05 || h > .65 || hits(busy, x, z, .02) || r() < .5) continue; const y = T + h - .02; if (r() < .5) lechuguilla(b, r, x, z, 1.4, y); else yuca(b, r, x, z, 1.1, y); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Teleférico de Torreón =====================
  // El teleférico manda: las dos cabinas de colores que suben y bajan colgadas del cable (se mueven) desde la
  // estación del centro, entre los edificios, hasta la cima del Cerro de las Noas, con su Cristo blanco enorme de
  // brazos abiertos y su mirador; el cerro de roca en capas, la escalinata; abajo, la Plaza de Armas y la ciudad.
  function teleferico7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13700);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, (x, z) => Math.hypot(x + .6, (z + .9) / .8) < 1.2 ? 'grass' : 'town')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 13700, W.piso);
    const busy = [];
    // el Cerro de las Noas en capas de roca, con el mirador y el Cristo blanco en la cima
    const CX = -.6, CZ = -.9;
    const hy = sierra(b, CX, CZ, 1.2, 7, .12, { sq: .8, cols: ['#a89a80', '#9e9076', '#94866c', '#8a7c62', '#a89a80', '#b4a68a', '#c0b296'] });
    const top = T + hy(CX, CZ);
    b.shape('box', V(CX, top - .02, CZ), V(.4, .04, .32), C('#d8ccb4')); for (let k = 0; k < 7; k++) b.shape('box', V(CX - .18 + k * .06, top + .02, CZ + .16), V(.03, .04, .03), C('#c8bca4'));
    const CRB = '#f6f4ee'; b.shape('box', V(CX, top, CZ - .05), V(.1, .14, .1), C('#d8d0c0')); b.shape('cone6', V(CX, top + .14, CZ - .05), V(.06, .32, .05), C(CRB)); b.shape('box', V(CX, top + .42, CZ - .05), V(.05, .1, .04), C(CRB));
    for (const sd of [-1, 1]) b.shape('box', V(CX + sd * .1, top + .41, CZ - .05), V(.16, .03, .03), C(CRB), { rot: E(0, 0, sd * .08) }); b.shape('oct1', V(CX, top + .54, CZ - .05), V(.025, .03, .025), C(CRB));
    for (let k = 0; k < 4; k++) person(b, CX - .12 + k * .08, CZ + .1, k, top - T);
    busy.push({ x: CX, z: CZ, r: .9 });
    // la escalinata que sube al Cristo
    for (let k = 0; k < 14; k++) { const t = k / 13, x = CX + .7 - t * .55, z = CZ + .65 - t * .55; b.shape('box', V(x, T + hy(x, z) - .01, z), V(.1, .02, .06), C('#e0d4b8'), { rot: E(0, .8, 0) }); if (k % 4 === 1) person(b, x, z, k, hy(x, z) - .01); }
    // la estación de abajo entre los edificios, las torres y el cable
    const SX = 1.1, SZ = .7; b.shape('box', V(SX, T, SZ), V(.36, .2, .26), C('#e8e4da')); b.shape('box', V(SX, T + .2, SZ), V(.4, .02, .3), C('#c8302a')); for (let k = 0; k < 3; k++) b.shape('box', V(SX - .12 + k * .12, T + .05, SZ + .131), V(.07, .1, .004), C('#8fb0c0'));
    busy.push({ x: SX, z: SZ, r: .26 });
    const A0 = [SX - .1, T + .28, SZ - .1], A1 = [CX + .2, top + .08, CZ + .1];
    for (const t of [.35, .65]) { const x = A0[0] + (A1[0] - A0[0]) * t, z = A0[2] + (A1[2] - A0[2]) * t, y = A0[1] + (A1[1] - A0[1]) * t, gy = T + hy(x, z) - .02; b.shape('box', V(x, gy, z), V(.04, y - gy + .03, .04), C('#8a8478')); b.shape('box', V(x, y + .03, z), V(.14, .02, .03), C('#8a8478')); }
    for (const sd of [-1, 1]) bar(b, V(A0[0] + sd * .03, A0[1] + .04, A0[2]), V(A1[0] + sd * .03, A1[1] + .04, A1[2]), .003, '#3a3a3a');
    // la Plaza de Armas abajo y la ciudad
    const PX = .6, PZ = 1.45; b.shape('box', V(PX, T + .002, PZ), V(.9, .008, .6), C('#e8dcc4')); kiosko(b, PX, PZ, .6, '#3a6a7a'); for (const [dx, dz] of [[-.32, -.18], [.32, -.18], [-.32, .2], [.32, .2]]) parkTree(b, PX + dx, PZ + dz, .9, r);
    busy.push({ x: PX, z: PZ, r: .45 });
    gente(b, r, 14, () => { const x = PX + (r() - .5) * .9, z = PZ + (r() - .5) * .6; return hits(busy, x, z, -.3) ? null : [x, z]; });
    for (const [x, z] of [[1.7, .1], [1.7, -.5], [1.3, -1.1], [.6, -1.6], [-.4, 1.5], [-1.2, 1.2], [1.6, 1.3]]) { if (!inF(x, z, .18) || hits(busy, x, z, -.05)) continue; const h = .25 + r() * .4; b.shape('box', V(x, T, z), V(.32, h, .26), C(['#e8dcc0', '#d8d4cc', '#c8d8d8', '#f2d8b8'][Math.floor(r() * 4)])); for (let y = .06; y < h - .03; y += .07) b.shape('box', V(x, T + y, z + .133), V(.28, .03, .004), C('#8fb0c0')); busy.push({ x, z, r: .2 }); }
    orilla(b, r, busy, (x, z) => at(x, z) === 'town' && !hits(busy, x, z, .05), { at, keep: .5 });
    orilla(b, r, busy, (x, z) => at(x, z) === 'grass' && hy(x, z) < .3 && !hits(busy, x, z, .05), { at: () => 'desert', keep: .5, y: (x, z) => T + hy(x, z) - .02 });
    g.add(mesh(b));
    // las dos cabinas que suben y bajan
    const cabina = col => { const cb = new Builder(); cb.shape('box', V(0, -.1, 0), V(.08, .07, .08), C(col)); cb.shape('box', V(0, -.08, .041), V(.06, .03, .004), C('#c8dce4')); cb.shape('box', V(0, -.03, 0), V(.006, .05, .006), C('#3a3a3a')); const m = mesh(cb); g.add(m); return m; };
    const c1 = cabina('#c8302a'), c2 = cabina('#2a6ab8');
    const at2 = (u, sd) => [A0[0] + (A1[0] - A0[0]) * u + sd * .03, A0[1] + .04 + (A1[1] - A0[1]) * u, A0[2] + (A1[2] - A0[2]) * u];
    g.userData.update = t => { const u = (Math.sin(t * .2) + 1) / 2; c1.position.set(...at2(u, 1)); c2.position.set(...at2(1 - u, -1)); };
    g.userData.update(0);
    return g;
  }

  // ===================== Canal de la Perla =====================
  // El canal manda (rehecho 10 dic): la galería larga de bóvedas de ladrillo que cruza la pieza, con el techo abierto
  // en el tramo de en medio para ver adentro el agua iluminada de colores y los pasillos con los visitantes; en las
  // puntas la bóveda sigue cerrada y se mete bajo la tierra; la escalera por donde se baja, la caseta de la entrada
  // y los dos puentes de la calle que pasan por encima; alrededor, la plaza y los edificios del centro de Torreón.
  function perla7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13710);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 13710, W.piso);
    const busy = [], LAD = ['#b06a4a', '#a05e42', '#bc7656', '#9a5a3e'];
    const A = -.15, ca = Math.cos(A), sa = Math.sin(A), P = (u, v) => [u * ca - v * sa, u * sa + v * ca]; // u: a lo largo del canal
    const CW = .5, WH = .2, L = 2.3;
    // los muros de ladrillo de los dos lados y el fondo con los pasillos
    for (let u = -L; u <= L; u += .14) for (const sd of [-1, 1]) { const [x, z] = P(u, sd * CW / 2); if (!inF(x, z, .02)) continue; b.shape('box', V(x, T, z), V(.15, WH, .05), C(LAD[Math.floor(r() * 4)]), { rot: E(0, -A, 0) }); }
    for (let u = -L; u <= L; u += .14) { const [x, z] = P(u, 0); if (!inF(x, z, .02)) continue; for (const sd of [-1, 1]) { const [px, pz] = P(u, sd * .17); b.shape('box', V(px, T + .002, pz), V(.15, .01, .1), C('#c8b89a'), { rot: E(0, -A, 0) }); } }
    // el agua iluminada de colores por en medio
    const gl = b.glow; b.glow = 1;
    for (let u = -L; u <= L; u += .14) { const [x, z] = P(u, 0); if (!inF(x, z, .02)) continue; b.shape('box', V(x, T + .004, z), V(.15, .01, .2), C(['#3ac8d8', '#6a5ae8', '#3ae8a8', '#e85aa8'][Math.floor((u + L) / .56) % 4]), { rot: E(0, -A, 0) }); }
    for (let u = -1.2; u <= 1.2; u += .4) for (const sd of [-1, 1]) { const [x, z] = P(u, sd * (CW / 2 - .04)); b.shape('box', V(x, T + .14, z), V(.03, .02, .02), C('#fff1b8'), { rot: E(0, -A, 0) }); }
    b.glow = gl;
    // las bóvedas: cerradas en las puntas (se meten bajo la tierra), abiertas en medio con sólo los arcos
    for (let u = -L; u <= L; u += .14) { const abierta = Math.abs(u) < 1.25; if (abierta && Math.round(u / .14) % 3) continue; const [x, z] = P(u, 0); if (!inF(x, z, .05)) continue;
      for (let j = 0; j <= 8; j++) { const a = Math.PI * j / 8; const [px, pz] = P(u, Math.cos(a) * CW / 2); b.shape('box', V(px, T + WH + Math.sin(a) * .16, pz), V(abierta ? .05 : .15, .03, .07), C(LAD[(j + Math.round(u * 7)) % 4]), { rot: E(-(a - Math.PI / 2) * ca, -A, (a - Math.PI / 2) * sa) }); } }
    for (const sd of [-1, 1]) { const [x, z] = P(sd * (L - .05), 0); if (inF(x, z, .05)) b.shape('ico2', V(x, T - .02, z), V(.4, .32, .5), C('#c8b89a'), { rot: E(0, -A, 0) }); }
    // los visitantes por los pasillos
    for (let k = 0; k < 10; k++) { const u = -1.1 + k * .24, [x, z] = P(u, (k % 2 ? .17 : -.17)); person(b, x, z, k, .01); }
    for (let u = -L; u <= L; u += .25) { const [x, z] = P(u, 0); busy.push({ x, z, r: CW / 2 + .12 }); }
    // los dos puentes de la calle que pasan por encima, con sus coches
    for (const u of [-.75, .75]) { const [x, z] = P(u, 0); b.shape('box', V(x, T + WH + .17, z), V(.3, .03, CW + .5), C('#8f8a80'), { rot: E(0, -A, 0) }); for (const sd of [-1, 1]) { const [bx, bz] = P(u + sd * .14, 0); b.shape('box', V(bx, T + WH + .2, bz), V(.012, .05, CW + .5), C('#e8e4da'), { rot: E(0, -A, 0) }); } for (const sd of [-1, 1]) { const [rx, rz] = P(u, sd * (CW / 2 + .2)); b.shape('box', V(rx, T, rz), V(.3, WH + .17, .3), C('#a89880'), { rot: E(0, -A, 0) }); } b.shape('box', V(x + .04, T + WH + .21, z), V(.07, .035, .14), C(COLOR[u > 0 ? 0 : 1]), { rot: E(0, -A, 0) }); }
    // la caseta de la entrada con su escalera de bajada
    { const [x, z] = P(-1.55, CW / 2 + .32); b.shape('box', V(x, T, z), V(.32, .18, .22), C('#e8dcc0'), { rot: E(0, -A, 0) }); b.shape('box', V(x, T + .18, z), V(.36, .02, .26), C('#a8443a'), { rot: E(0, -A, 0) }); b.shape('box', V(x, T + .13, z + .111), V(.22, .03, .004), C('#c8a040'), { rot: E(0, -A, 0) }); busy.push({ x, z, r: .22 });
      for (let k = 0; k < 5; k++) { const [sx, sz] = P(-1.3 + k * .06, CW / 2 + .05 - k * .04); b.shape('box', V(sx, T + .02 + (4 - k) * .035, sz), V(.06, .03, .14), C('#c8bca8'), { rot: E(0, -A, 0) }); }
      for (let k = 0; k < 4; k++) { const [px, pz] = P(-1.45 + k * .1, CW / 2 + .5); person(b, px, pz, k + 2); } }
    // la plaza y los edificios del centro alrededor
    for (const [u, v, w] of [[-.9, -1.1, .5], [0, -1.25, .55], [.95, -1.1, .5], [-.4, 1.2, .5], [.6, 1.15, .5], [1.6, .9, .4], [-1.55, 1.0, .4]]) { const [x, z] = P(u, v); if (!inF(x, z, .2)) continue; const h = .28 + r() * .3; b.shape('box', V(x, T, z), V(w, h, .3), C(['#e8c8a0', '#d8b890', '#f2e6cc', '#c8a888'][Math.floor(r() * 4)]), { rot: E(0, -A, 0) }); b.shape('box', V(x, T + h, z), V(w + .02, .03, .32), C('#a8987a'), { rot: E(0, -A, 0) }); for (let k = 0; k < 3; k++) for (let p = 0; p < 2; p++) { const [wx, wz] = P(u - w * .3 + k * w * .3, v + (v > 0 ? -.152 : .152)); b.shape('box', V(wx, T + .05 + p * .13, wz), V(.06, .08, .004), C(p ? '#4a5a6a' : '#5a3a22'), { rot: E(0, -A, 0) }); } busy.push({ x, z, r: w / 2 + .05 }); }
    gente(b, r, 22, () => { const x = -2 + r() * 4, z = -1.6 + r() * 3.2; return hits(busy, x, z, -.02) || !inF(x, z, .15) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at: () => 'town', keep: .4 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Rincón Colorado =====================
  // Los dinosaurios mandan: entre los cerros rojizos en capas, la excavación con su cuadrícula de cordeles y el
  // esqueleto del hadrosaurio a medio desenterrar, blanco sobre la tierra; los paleontólogos con sus cepillos y sus
  // sombreros, las cubetas y las cajas; la carpa del campamento, la troca y los visitantes mirando desde el barandal.
  function rincon7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13720);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 13720, W.piso);
    const busy = [], ROJ = ['#c8805a', '#b8704e', '#a86446', '#d49070', '#9a5a40'];
    const s1 = sierra(b, -.9, -1.5, 1.1, 6, .13, { sq: .6, cols: ROJ }), s2 = sierra(b, .9, -1.6, 1.0, 5, .13, { sq: .6, cols: ROJ });
    const hy = (x, z) => Math.max(s1(x, z), s2(x, z));
    // la excavación con su cuadrícula y el esqueleto a medio desenterrar
    const EX = .1, EZ = .35, EW = 1.3, ED = .8;
    b.shape('box', V(EX, T - .02, EZ), V(EW, .03, ED), C('#b8906a'));
    for (let k = 0; k <= 6; k++) b.shape('box', V(EX - EW / 2 + k * EW / 6, T + .015, EZ), V(.004, .004, ED), C('#f2efe6')); for (let k = 0; k <= 4; k++) b.shape('box', V(EX, T + .015, EZ - ED / 2 + k * ED / 4), V(EW, .004, .004), C('#f2efe6'));
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(EX + u * EW / 2, T, EZ + v * ED / 2), V(.012, .06, .012), C('#a88158'));
    const HU = '#f2ead6';
    for (let k = 0; k < 14; k++) { const t = k / 13, x = EX - .5 + t * 1.0, z = EZ - .05 + Math.sin(t * 3) * .08; b.shape('box', V(x, T + .02, z), V(.06, .03, .04), C(HU), { rot: E(0, Math.cos(t * 3) * .3, 0) }); if (k > 3 && k < 10) for (const sd of [-1, 1]) bar(b, V(x, T + .02, z), V(x + .02, T + .02, z + sd * .14), .008, HU); }
    b.shape('box', V(EX + .58, T + .03, EZ - .02), V(.14, .05, .06), C(HU)); b.shape('box', V(EX + .66, T + .03, EZ - .02), V(.06, .03, .05), C(HU));
    for (const [dx, dz] of [[-.2, .2], [.15, .22], [-.15, -.25], [.2, -.22]]) { bar(b, V(EX + dx, T + .02, EZ + dz * .5), V(EX + dx * 1.2, T + .02, EZ + dz * 1.4), .012, HU); }
    busy.push({ x: EX, z: EZ, r: .7 }, { x: EX - .4, z: EZ, r: .4 }, { x: EX + .4, z: EZ, r: .4 });
    // los paleontólogos con sus cepillos, las cubetas y las cajas
    for (const [dx, dz, i] of [[-.35, .2, 1], [.05, .25, 3], [.4, -.2, 4], [-.1, -.28, 2]]) { const x = EX + dx, z = EZ + dz; person(b, x, z, i, -.015); b.shape('cyl12', V(x, T + .045, z), V(.026, .005, .026), C('#e8dcb8')); }
    for (let k = 0; k < 4; k++) { b.shape('cyl12', V(EX - .7 + k * .06, T, EZ + .5), V(.02, .035, .02), C(['#f07a1a', '#2fa3d9', '#5aa860', '#f2c230'][k])); b.shape('box', V(EX + .5 + k * .07, T, EZ + .5), V(.06, .04, .05), C('#a88158')); }
    // la carpa del campamento, la troca y los visitantes en el barandal
    { const x = -1.3, z = .6; for (const [dx, dz] of [[-.15, -.12], [.15, -.12], [-.15, .12], [.15, .12]]) b.shape('box', V(x + dx, T, z + dz), V(.008, .16, .008), C('#d8d0c0')); b.gable(x, T + .16, z, .34, .28, .08, C('#e8dcc0'), 0); b.shape('box', V(x, T, z), V(.2, .07, .1), C('#8a8478')); busy.push({ x, z, r: .22 }); }
    { const x = 1.3, z = .9; b.shape('box', V(x, T + .02, z), V(.16, .035, .07), C('#fbfaf6')); b.shape('box', V(x + .03, T + .055, z), V(.06, .035, .066), C('#fbfaf6')); busy.push({ x, z, r: .12 }); }
    for (let k = 0; k < 8; k++) b.shape('box', V(EX - .55 + k * .16, T, EZ + .62), V(.008, .07, .008), C('#5a4a3a')); b.shape('box', V(EX, T + .07, EZ + .62), V(1.15, .008, .008), C('#5a4a3a'));
    for (let k = 0; k < 7; k++) person(b, EX - .5 + k * .16, EZ + .72, k);
    busy.push({ x: EX, z: EZ + .7, r: .2 });
    orilla(b, r, busy, (x, z) => hy(x, z) < .05 && !hits(busy, x, z, .04), { at, keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Plaza de Armas de Saltillo =====================
  // La fuente manda: en medio de la plaza, la Fuente de las Ninfas con sus cuatro figuras de bronce y sus chorros;
  // enfrente, el Palacio de Gobierno de cantera rosada con sus arcos y su reloj; a un lado asoma la torre de la
  // catedral; los portales con sus cafés, las bancas, los boleros, el globero y la gente.
  function plaza7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13730);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 13730, W.piso);
    const busy = [];
    b.shape('box', V(0, T + .002, .1), V(2.0, .008, 1.7), C(CANT[2]));
    // la Fuente de las Ninfas con sus cuatro figuras de bronce y sus chorros
    const FX = 0, FZ = .2; b.shape('cyl12', V(FX, T, FZ), V(.45, .06, .45), C(CANT[1])); b.shape('cyl12', V(FX, T + .002, FZ), V(.41, .062, .41), C('#6ac0d0'));
    b.shape('cyl12', V(FX, T, FZ), V(.1, .2, .1), C(CANT[0])); b.shape('cyl12', V(FX, T + .2, FZ), V(.16, .025, .16), C(CANT[3])); b.shape('cyl12', V(FX, T + .225, FZ), V(.03, .1, .03), C(CANT[0]));
    for (let k = 0; k < 4; k++) { const a = k * 1.571 + .785, x = FX + Math.cos(a) * .22, z = FZ + Math.sin(a) * .22; b.shape('ico1', V(x, T + .04, z), V(.05, .04, .05), C(CANT[1])); person(b, x, z, 5, .07); b.shape('box', V(x, T + .11, z), V(.02, .06, .016), C('#6a5a3e')); b.shape('oct1', V(x, T + .155, z), V(.014, .014, .014), C('#6a5a3e')); }
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; bar(b, V(FX, T + .33, FZ), V(FX + Math.cos(a) * .22, T + .1, FZ + Math.sin(a) * .22), .005, '#d8f0f4'); }
    busy.push({ x: FX, z: FZ, r: .5 });
    // el Palacio de Gobierno de cantera rosada con arcos y reloj
    const PX = 0, PZ = -1.25; b.shape('box', V(PX, T, PZ), V(1.2, .34, .36), C('#d8a890')); b.shape('box', V(PX, T + .34, PZ), V(1.24, .025, .4), C('#c89478'));
    for (const y of [0, .17]) arcos(b, PX - .55, PZ + .185, PX + .55, PZ + .185, 9, .13, '#e8c4b0', true, T + y);
    b.shape('box', V(PX, T + .36, PZ + .1), V(.24, .14, .06), C('#d8a890')); b.shape('cyl12', V(PX, T + .43, PZ + .132), V(.045, .004, .045), C('#f6f2e6'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(PX, T + .44, PZ + .135), V(.004, .03, .002), C('#2a2a2a'));
    b.shape('box', V(PX + .45, T + .36, PZ), V(.006, .2, .006), C('#d8d8d0')); b.shape('box', V(PX + .5, T + .5, PZ), V(.09, .05, .004), C('#2a7a4a'));
    busy.push({ x: PX, z: PZ, r: .4 }, { x: PX - .45, z: PZ, r: .25 }, { x: PX + .45, z: PZ, r: .25 });
    // la torre de la catedral asomando y los portales con sus cafés
    torreCant(b, -1.55, -.85, { w: .2, h1: .55, n: 3 }); busy.push({ x: -1.55, z: -.85, r: .16 });
    for (const [x, sd] of [[1.45, -1], [-1.45, 1]]) { const z = .35; b.shape('box', V(x - sd * .08, T, z), V(.22, .26, 1.1), C(CANT[sd > 0 ? 0 : 2])); arcos(b, x + sd * .05, z - .5, x + sd * .05, z + .5, 7, .16, CANT[3], true); for (let k = 0; k < 3; k++) { const tz = z - .35 + k * .35; b.shape('cyl12', V(x + sd * .22, T, tz), V(.035, .05, .035), C('#fbfaf6')); person(b, x + sd * .22 + .05, tz, k); } busyLine(busy, x, z - .55, x, z + .55, .28); }
    // las bancas, los árboles, los boleros, el globero y la gente
    for (const [x, z] of [[-.8, -.4], [.8, -.4], [-.8, .85], [.8, .85]]) { parkTree(b, x, z, 1.05, r); busy.push({ x, z, r: .14 }); }
    for (const [x, z, a] of [[-.6, .2, 1.57], [.6, .2, -1.57], [0, .8, 3.14]]) banca(b, x, z, a);
    for (const [x, z] of [[-.4, -.7], [.45, -.7]]) { b.shape('box', V(x, T, z), V(.06, .06, .05), C('#5a3a22')); person(b, x, z + .05, 3); person(b, x, z - .04, 1); busy.push({ x, z, r: .08 }); }
    globero(b, r, .35, .75);
    gente(b, r, 30, () => { const x = (r() - .5) * 2, z = -.85 + r() * 1.9; return hits(busy, x, z, -.02) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at: () => 'town', keep: .4 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Plaza de Cuatro Ciénegas =====================
  // La estatua manda: en la plaza del pueblo, Venustiano Carranza de bronce en su pedestal alto, con su barba y su
  // sombrero en la mano; la parroquia de San José con su torre, el kiosko y los árboles; las casas de adobe y de
  // colores con sus portones, la gente en las bancas, las vinaterías del pueblo; la sierra detrás.
  function carranza7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13740);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 13740, W.piso);
    const busy = [];
    sierra(b, -.3, -2.15, 1.2, 7, .13, { sq: .4 }); busy.push({ x: -.3, z: -2.15, r: .9 });
    // la estatua de Carranza en su pedestal alto
    const SX = 0, SZ = .2, BR = '#5a5040';
    b.shape('box', V(SX, T, SZ), V(.26, .05, .26), C(CANT[1])); b.shape('box', V(SX, T + .05, SZ), V(.16, .26, .16), C(CANT[0])); b.shape('box', V(SX, T + .31, SZ), V(.2, .03, .2), C(CANT[3]));
    const sy = T + .34; for (const sd of [-1, 1]) b.shape('box', V(SX + sd * .025, sy, SZ), V(.035, .14, .04), C(BR)); b.shape('box', V(SX, sy + .14, SZ), V(.1, .16, .06), C(BR)); b.shape('oct1', V(SX, sy + .34, SZ), V(.035, .04, .035), C(BR)); b.shape('box', V(SX, sy + .3, SZ + .028), V(.04, .05, .02), C('#e8e4da'));
    bar(b, V(SX + .05, sy + .28, SZ), V(SX + .1, sy + .16, SZ + .02), .015, BR); b.shape('cyl12', V(SX + .11, sy + .15, SZ + .02), V(.04, .008, .04), C(BR));
    busy.push({ x: SX, z: SZ, r: .2 });
    b.shape('box', V(SX, T + .002, SZ + .1), V(1.4, .008, 1.1), C('#e2d6be'));
    for (const [dx, dz] of [[-.5, -.3], [.5, -.3], [-.5, .5], [.5, .5]]) { tree(b, SX + dx, T, SZ + dz, 2.1, r, '#5f8a44'); busy.push({ x: SX + dx, z: SZ + dz, r: .14 }); }
    kiosko(b, .55, .85, .55, '#6a7a6a'); busy.push({ x: .55, z: .85, r: .18 });
    for (const [x, z, a] of [[-.3, .2, 1.57], [.3, .2, -1.57], [0, .62, 3.14]]) { banca(b, x, z, a); person(b, x, z, Math.floor(r() * 6)); }
    // la parroquia de San José con su torre
    iglesia(b, -.15, -1.0, { w: .3, l: .5, h: .26, col: '#e8dcc0', trim: '#c8b494', front: '#efe4cc', dome: '#d8c098', roof: '#c8bca4', towers: 1, th: .66, tw: .12, r });
    busy.push({ x: -.15, z: -1.0, r: .4 });
    // las casas de adobe y de colores, y la vinatería
    for (const [x, z, a] of [[-1.3, .3, Math.PI / 2], [1.35, .25, -Math.PI / 2], [-.6, 1.5, Math.PI], [.5, 1.6, Math.PI], [-1.2, -.7, .4], [1.2, -.8, -.4]]) { if (!inF(x, z, .18)) continue; casaAdobe(b, r, x, z, a, { w: .38, d: .24, h: .18, col: [ADOBE[0], '#e8c8a0', '#c8d8d0', '#f2e2c4', ADOBE[2]][Math.floor(r() * 5)] }); busy.push({ x, z, r: .22 }); }
    { const x = 1.35, z = .25; for (let k = 0; k < 4; k++) b.shape('cyl12', V(x - .12, T, z - .1 + k * .06), V(.025, .06, .025), C('#5a3a22')); b.shape('box', V(x - .135, T + .14, z), V(.004, .04, .2), C('#8a2a2a')); }
    gente(b, r, 20, () => { const x = SX + (r() - .5) * 1.3, z = SZ + (r() - .5) * 1.1; return hits(busy, x, z, -.03) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at: () => 'town', keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Sarapes de Saltillo (rincón de 3) =====================
  // Los sarapes mandan: las hileras de sarapes de franjas encendidas colgados en los tendederos, con su degradado de
  // colores y su rombo al centro; el telar de pedal grande de madera con el tejedor y los hilos de colores, los
  // ovillos; la tienda con su puerta y los compradores.
  function sarapes3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13800);
    const W = cunas(T3, lado(T3, TP, () => 'town')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 13800, W.piso);
    const busy = [];
    const sarape = (x, y, z, a, k) => { const s = Math.sin(a), c = Math.cos(a); for (let j = 0; j < 7; j++) b.shape('box', V(x, y - .02 - j * .025, z), V(.16, .026, .006), C(SARAPE[(j + k) % 8]), { rot: E(0, a, 0) }); b.shape('box', V(x + s * .004, y - .095, z + c * .004), V(.04, .04, .004), C(SARAPE[(k + 4) % 8]), { rot: E(0, a + .785, .785) }); for (let j = 0; j < 5; j++) b.shape('box', V(x + c * (-.06 + j * .03), y - .2, z - s * (-.06 + j * .03)), V(.004, .02, .004), C(SARAPE[k % 8])); };
    // las hileras de sarapes en sus tendederos
    for (let row = 0; row < 3; row++) { const z = .25 + row * .32, x0 = -.2 + row * .25, x1 = 1.3 - row * .1; for (const x of [x0, x1]) b.shape('box', V(x, T, z), V(.012, .3, .012), C('#7a5a3a')); b.shape('box', V((x0 + x1) / 2, T + .3, z), V(x1 - x0, .004, .004), C('#3a3a3a')); for (let k = 0; k < Math.floor((x1 - x0) / .18); k++) sarape(x0 + .1 + k * .18, T + .3, z, 0, k + row * 3); busyLine(busy, x0, z, x1, z, .08); }
    // el telar de pedal con el tejedor y los ovillos
    const TX = .45, TZ = 1.4; for (const [dx, dz] of [[-.15, -.1], [.15, -.1], [-.15, .1], [.15, .1]]) b.shape('box', V(TX + dx, T, TZ + dz), V(.02, .24, .02), C('#8a6a48'));
    b.shape('box', V(TX, T + .24, TZ), V(.34, .02, .22), C('#8a6a48')); b.shape('box', V(TX, T + .08, TZ - .02), V(.26, .14, .004), C(SARAPE[0])); for (let k = 0; k < 6; k++) b.shape('box', V(TX - .12 + k * .05, T + .1, TZ - .015), V(.012, .1, .002), C(SARAPE[k + 1]));
    person(b, TX, TZ + .14, 3); busy.push({ x: TX, z: TZ, r: .22 });
    for (let k = 0; k < 6; k++) b.shape('ico1', V(TX + .25 + (k % 3) * .05, T + .02, TZ - .05 + Math.floor(k / 3) * .05), V(.022, .02, .022), C(SARAPE[k]));
    for (const [x, z, i] of [[.95, 1.2, 1], [1.1, 1.0, 4], [.05, 1.15, 2]]) person(b, x, z, i);
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Pan de pulque (rincón de 3) =====================
  // El horno manda: el horno de leña redondo de ladrillo con su boca encendida y el panadero metiendo la charola con
  // la pala larga; las charolas del pan de pulque rosado y dorado enfriándose en los anaqueles; la mesa donde se
  // bolea la masa, los costales de harina; la panadería con su letrero y los clientes con su bolsa de papel.
  function panpulque3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13810);
    const W = cunas(T3, lado(T3, TP, () => 'town')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 13810, W.piso);
    const busy = [], PAN = ['#e8a890', '#d89878', '#e8b880', '#f0c8a8'];
    // el horno de leña redondo con su boca encendida y el panadero
    const HX = .2, HZ = .6; b.shape('cyl12', V(HX, T, HZ), V(.24, .1, .24), C('#a85a3e')); b.shape('ico2', V(HX, T + .1, HZ), V(.24, .2, .24), C('#b06a4a'));
    b.shape('box', V(HX, T + .14, HZ + .21), V(.1, .08, .04), C('#2a2420')); const gl = b.glow; b.glow = 1; b.shape('box', V(HX, T + .14, HZ + .2), V(.07, .04, .02), C('#e8702a')); b.glow = gl; humo(b, r, HX - .1, T + .3, HZ - .1, 3);
    person(b, HX + .05, HZ + .45, 7); bar(b, V(HX + .04, T + .05, HZ + .42), V(HX, T + .14, HZ + .24), .004, '#a88158'); b.shape('box', V(HX, T + .14, HZ + .25), V(.08, .004, .06), C('#a88158'));
    busy.push({ x: HX, z: HZ + .1, r: .32 });
    // los anaqueles con las charolas del pan rosado
    const AX = 1.05, AZ = .55; for (const sd of [-1, 1]) b.shape('box', V(AX + sd * .2, T, AZ), V(.02, .4, .12), C('#7a5a3a'));
    for (let p = 0; p < 4; p++) { const y = T + .06 + p * .09; b.shape('box', V(AX, y, AZ), V(.4, .01, .14), C('#c8c8c0')); for (let k = 0; k < 6; k++) b.shape('ico1', V(AX - .16 + k * .065, y + .022, AZ), V(.026, .018, .03), C(PAN[(k + p) % 4])); }
    busy.push({ x: AX, z: AZ, r: .24 });
    // la mesa de bolear, los costales y la panadería con los clientes
    { const x = .55, z = 1.1; b.shape('box', V(x, T, z), V(.36, .08, .16), C('#a88158')); for (let k = 0; k < 6; k++) b.shape('ico1', V(x - .14 + k * .055, T + .095, z), V(.022, .016, .022), C('#f2e6d0')); person(b, x, z - .12, 2); busy.push({ x, z, r: .2 }); }
    for (let k = 0; k < 3; k++) b.shape('cyl12', V(-.05 + k * .08, T + .05, 1.15), V(.035, .05, .03), C('#f2ede2'), { rot: E(0, 0, Math.PI / 2) });
    { const x = .25, z = 1.6; b.shape('box', V(x, T, z - .08), V(.5, .24, .12), C('#f2e6cc')); b.shape('box', V(x, T + .18, z - .015), V(.3, .05, .004), C('#c8302a')); b.shape('box', V(x, T, z - .015), V(.1, .14, .004), C('#6a4428')); busy.push({ x, z, r: .26 }); }
    for (const [x, z, i] of [[.8, 1.5, 1], [.95, 1.35, 4], [1.15, 1.15, 3]]) { person(b, x, z, i); b.shape('box', V(x + .02, T + .03, z + .01), V(.02, .03, .012), C('#c8a878')); }
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Mina de carbón (rincón de 3) =====================
  // El castillete manda: la torre de acero del tiro con su rueda arriba, la casa de máquinas y la banda
  // transportadora inclinada que sube el carbón a la tolva; los montones negros de carbón, las vagonetas en su vía,
  // los mineros con su casco y su lámpara; el monte de la región carbonífera alrededor.
  function carbon3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13820);
    const W = cunas(T3, lado(T3, MONTE, () => 'grass')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(MONTE)), 13820, W.piso);
    const busy = [], AC = '#6a6460';
    // el castillete del tiro con su rueda y la casa de máquinas
    const CX = .2, CZ = .45, CH = .7;
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(b, V(CX + u * .1, T, CZ + v * .1), V(CX + u * .03, T + CH, CZ + v * .03), .012, AC);
    for (let k = 1; k < 4; k++) b.shape('box', V(CX, T + k * CH / 4, CZ), V(.2 - k * .04, .008, .2 - k * .04), C(AC));
    b.shape('cyl12', V(CX, T + CH + .04, CZ), V(.07, .015, .07), C('#3a3a3a'), { rot: E(Math.PI / 2, 0, 0) });
    bar(b, V(CX, T + CH + .04, CZ), V(CX + .4, T + .15, CZ - .1), .003, '#2a2a2a');
    b.shape('box', V(CX + .45, T, CZ - .12), V(.24, .16, .2), C('#a8583e')); b.gable(CX + .45, T + .16, CZ - .12, .26, .22, .06, C('#8a8478'), 0); b.shape('cyl12', V(CX + .52, T + .16, CZ - .18), V(.025, .2, .025), C('#5a4a40')); humo(b, r, CX + .52, T + .38, CZ - .18, 3);
    busy.push({ x: CX, z: CZ, r: .14 }, { x: CX + .45, z: CZ - .12, r: .16 });
    // la banda transportadora inclinada que sube a la tolva y los montones de carbón
    const B0 = [.35, T + .02, 1.3], B1 = [1.0, T + .38, .75];
    for (const sd of [-1, 1]) bar(b, V(B0[0], B0[1], B0[2] + sd * .03), V(B1[0], B1[1], B1[2] + sd * .03), .008, AC);
    bar(b, V(B0[0], B0[1] + .015, B0[2]), V(B1[0], B1[1] + .015, B1[2]), .022, '#2a2a2a');
    for (let k = 1; k < 4; k++) { const t = k / 4, x = B0[0] + (B1[0] - B0[0]) * t, y = B0[1] + (B1[1] - B0[1]) * t, z = B0[2] + (B1[2] - B0[2]) * t; b.shape('box', V(x, T, z), V(.015, y - T, .015), C(AC)); }
    b.shape('box', V(1.05, T + .25, .72), V(.16, .14, .16), C('#8a8478')); b.shape('cone4', V(1.05, T + .25, .72), V(.1, .1, .1), C('#7a7468'), { rot: E(Math.PI, .785, 0) }); for (const [u, v] of [[-.07, -.07], [.07, -.07], [-.07, .07], [.07, .07]]) b.shape('box', V(1.05 + u, T, .72 + v), V(.015, .25, .015), C(AC));
    for (const [x, z, s] of [[.5, 1.5, 1.2], [1.35, .95, 1], [.85, 1.25, .8]]) { b.shape('cone8', V(x, T, z), V(.16 * s, .12 * s, .14 * s), C('#2a2826')); for (let k = 0; k < 4; k++) b.shape('ico0', V(x + (r() - .5) * .2 * s, T + .01, z + (r() - .5) * .2 * s), V(.02, .015, .02), C('#1f1e1c')); busy.push({ x, z, r: .16 * s }); }
    busyLine(busy, B0[0], B0[2], B1[0], B1[2], .08); busy.push({ x: 1.05, z: .72, r: .12 });
    // las vagonetas en su vía y los mineros con casco y lámpara
    for (let x = -.2; x < .9; x += .1) { const z = .95; b.shape('box', V(x, T + .002, z), V(.11, .006, .07), C('#7a6a5a')); for (const sd of [-1, 1]) b.shape('box', V(x, T + .008, z + sd * .02), V(.11, .005, .005), C('#4a4a4a')); }
    for (let k = 0; k < 3; k++) { const x = .0 + k * .16, z = .95; b.shape('box', V(x, T + .035, z), V(.11, .055, .07), C('#5a5a5a')); b.shape('ico0', V(x, T + .068, z), V(.05, .02, .03), C('#2a2826')); for (const sd of [-1, 1]) b.shape('cyl12', V(x + sd * .035, T + .014, z), V(.014, .008, .014), C('#2a2a2a'), { rot: E(Math.PI / 2, 0, 0) }); }
    busyLine(busy, -.2, .95, .9, .95, .07);
    for (const [x, z, i] of [[.45, .75, 3], [.65, 1.05, 1], [-.05, .7, 4]]) { person(b, x, z, i); b.shape('cyl12', V(x, T + .062, z), V(.014, .01, .014), C('#f2c230')); const gl = b.glow; b.glow = 1; b.shape('box', V(x, T + .065, z + .014), V(.008, .008, .004), C('#fff1b8')); b.glow = gl; }
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Algodonal (rincón de 3) =====================
  // Las motas blancas mandan: los surcos de matas de algodón con sus bolas blancas abiertas; los pizcadores con su
  // costal largo arrastrando entre los surcos; las pacas apiladas y el remolque cargado de algodón blanco; la
  // despepitadora de lámina.
  function algodon3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13830);
    const W = cunas(T3, lado(T3, CAMPO, () => 'field')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(CAMPO)), 13830, W.piso);
    const busy = [];
    // la despepitadora de lámina y las pacas apiladas
    { const x = .9, z = .25; b.shape('box', V(x, T, z), V(.36, .22, .24), C('#a8aeb4')); b.gable(x, T + .22, z, .38, .26, .08, C('#8a9098'), Math.PI / 2); b.shape('cyl12', V(x + .22, T, z - .05), V(.04, .3, .04), C('#8a8478')); busy.push({ x, z, r: .26 }); }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) b.shape('box', V(.35 + i * .1, T + j * .06, .3), V(.09, .058, .07), C(j ? '#f4f2ec' : '#e8e6de'));
    busy.push({ x: .5, z: .3, r: .2 });
    // el remolque cargado de algodón
    { const x = 1.3, z = .85; b.shape('box', V(x, T + .06, z), V(.18, .12, .32), C('#2a6a3a')); b.shape('ico2', V(x, T + .17, z), V(.1, .08, .17), C('#fbfaf8')); for (const sd of [-1, 1]) b.shape('cyl12', V(x + sd * .09, T + .04, z), V(.04, .01, .04), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); busy.push({ x, z, r: .2 }); }
    // los surcos con las matas y sus motas blancas
    for (const [x, z] of puntos3(.145, r)) { if (hits(busy, x, z, .02) || !inT3(x, z, .03)) continue; const rz = z - x * .2; if (Math.abs(rz * 6 % 1) > .55) continue; b.shape('ico0', V(x, T + .03, z), V(.03, .035, .03), C('#5a7a3a')); if (r() < .8) b.shape('ico0', V(x + (r() - .5) * .03, T + .065, z), V(.016, .014, .016), C('#fbfaf8')); }
    // los pizcadores con su costal largo
    for (const [x, z, i] of [[.1, 1.1, 1], [.45, 1.4, 3], [.2, 1.7, 4]]) { person(b, x, z, i); b.shape('cyl12', V(x, T + .062, z), V(.028, .006, .028), C('#e8dcb8')); b.shape('cyl12', V(x, T + .015, z + .12), V(.025, .2, .025), C('#f2ede2'), { rot: E(Math.PI / 2, 0, 0) }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Melonar (rincón de 3) =====================
  // Los melones mandan (rehecho 10 dic): los surcos con las guías de hojas anchas y los melones grandes de cáscara
  // de red regados en el suelo; la fila de cortadores pasándose los melones de mano en mano hasta el camión de
  // redilas que se va llenando; las rejas de madera apiladas y llenas; el puesto de la orilla con el melón partido
  // en rebanadas anaranjadas, la báscula y la gente comprando.
  function melon3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13840);
    const W = cunas(T3, lado(T3, CAMPO, () => 'field')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(CAMPO)), 13840, W.piso);
    const busy = [], RED = ['#d8c48a', '#c8b47a', '#e0cc94'];
    const melon = (x, y, z, s = 1) => { b.shape('ico0', V(x, y + .03 * s, z), V(.04 * s, .034 * s, .04 * s), C(RED[Math.floor(r() * 3)])); b.shape('box', V(x, y + .064 * s, z), V(.006, .008, .006), C('#6a7a3a')); };
    // el camión de redilas que se va llenando
    const TX = 1.0, TZ = .4, A = -.5, sa = Math.sin(A), ca = Math.cos(A);
    b.shape('box', V(TX, T + .06, TZ), V(.22, .04, .42), C('#5a5a5a'), { rot: E(0, A, 0) }); b.shape('box', V(TX + sa * .27, T + .07, TZ + ca * .27), V(.2, .16, .14), C('#c8302a'), { rot: E(0, A, 0) }); b.shape('box', V(TX + sa * .34, T + .12, TZ + ca * .34), V(.17, .06, .004), C('#3a4a5a'), { rot: E(0, A, 0) });
    for (const sd of [-1, 1]) b.shape('box', V(TX + ca * sd * .11, T + .14, TZ - sa * sd * .11), V(.008, .12, .42), C('#a8805a'), { rot: E(0, A, 0) }); b.shape('box', V(TX - sa * .21, T + .14, TZ - ca * .21), V(.22, .12, .008), C('#a8805a'), { rot: E(0, A, 0) });
    for (let k = 0; k < 16; k++) { const u = (r() - .5) * .16, v = -.18 + r() * .34; melon(TX + ca * u + sa * v, T + .08 + (k % 3) * .03, TZ - sa * u + ca * v, 1.1); }
    for (const [u, v] of [[-.11, -.14], [.11, -.14], [-.11, .17], [.11, .17]]) b.shape('cyl12', V(TX + ca * u + sa * v, T + .04, TZ - sa * u + ca * v), V(.045, .014, .045), C('#2a2a2a'), { rot: E(0, A, Math.PI / 2) });
    person(b, TX, TZ, 4, .14);
    busy.push({ x: TX, z: TZ, r: .3 }, { x: TX + sa * .27, z: TZ + ca * .27, r: .14 });
    // la fila de cortadores pasándose los melones hasta el camión
    for (let k = 0; k < 5; k++) { const x = TX - .25 - k * .17, z = TZ + .2 + k * .17; person(b, x, z, k + 1); b.shape('cyl12', V(x, T + .062, z), V(.026, .005, .026), C('#e8dcb8')); if (k % 2 === 0) melon(x + .03, T + .04, z - .02, .8); busy.push({ x, z, r: .06 }); }
    // las rejas de madera apiladas y llenas
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = .2 + i * .1, z = .3; b.shape('box', V(x, T + j * .06, z), V(.09, .055, .07), C('#b8905a')); if (j === 2) for (let m = 0; m < 2; m++) melon(x + (m - .5) * .04, T + .17, z, .8); }
    busy.push({ x: .3, z: .3, r: .18 });
    // el puesto de la orilla con el melón partido, la báscula y la gente
    { const x = .2, z = 1.55; b.shape('box', V(x, T, z), V(.36, .08, .16), C('#a88158')); for (const [dx, dz] of [[-.17, -.08], [.17, -.08], [-.17, .08], [.17, .08]]) b.shape('box', V(x + dx, T, z + dz), V(.008, .24, .008), C('#d8d0c0')); b.shape('box', V(x, T + .24, z), V(.42, .008, .22), C('#2a8a4a'));
      for (let k = 0; k < 4; k++) { const sx = x - .12 + k * .06; b.shape('box', V(sx, T + .09, z), V(.04, .03, .02), C('#f0a050'), { rot: E(0, 0, .3) }); b.shape('box', V(sx, T + .088, z - .012), V(.04, .006, .004), C('#c8d890')); } melon(x + .12, T + .08, z + .02, 1.2); b.shape('box', V(x - .12, T + .08, z + .04), V(.05, .03, .04), C('#c8c8c0'));
      person(b, x, z - .12, 3); for (let k = 0; k < 3; k++) person(b, x - .1 + k * .1, z + .16, k + 4); busy.push({ x, z, r: .24 }); }
    // los surcos con las guías de hojas anchas y los melones grandes en el suelo
    for (let row = 0; row < 8; row++) { const z = .55 + row * .18; for (let x = -.35; x < 1.9; x += .11) { if (!inT3(x, z, .04) || hits(busy, x, z)) continue; b.shape('ico0', V(x, T + .012, z), V(.06, .016, .045), C(['#4f8a3a', '#5a9442', '#46803a'][Math.floor(r() * 3)])); if (r() < .4) melon(x + .02, T, z - .04, 1.1); } }
    g.add(mesh(b));
    return g;
  }

  // ===================== Establo lechero (rincón de 3) =====================
  // Las vacas mandan: las Holstein blancas con manchas negras en sus corrales, bajo los techos de sombra de lámina,
  // comiendo del pesebre largo; la sala de ordeña, los silos altos de alimento y la pipa de la leche; el
  // vaquero, los becerros en sus casitas.
  function establo3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13850);
    const W = cunas(T3, lado(T3, CAMPO, () => 'field')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(CAMPO)), 13850, W.piso);
    const busy = [];
    const vaca = (x, z, a) => { const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0); b.shape('box', V(x, T + .045, z), V(.045, .04, .1), C('#fbfaf6'), { rot: R }); b.shape('box', V(x + c * .012, T + .066, z - s * .012), V(.03, .004, .04), C('#1f1f1f'), { rot: R }); b.shape('box', V(x - c * .015 + s * .03, T + .05, z - s * .015 + c * .03), V(.018, .03, .03), C('#1f1f1f'), { rot: R }); for (const [u, v] of [[-.015, -.035], [.015, -.035], [-.015, .035], [.015, .035]]) b.shape('box', V(x + c * u + s * v, T, z - s * u + c * v), V(.008, .045, .008), C('#e8e4da')); b.shape('box', V(x + s * .065, T + .065, z + c * .065), V(.024, .026, .03), C('#1f1f1f'), { rot: R }); };
    // los corrales con los techos de sombra y el pesebre largo
    for (let row = 0; row < 2; row++) { const z = .45 + row * .55, x0 = -.2 + row * .2, x1 = 1.25 - row * .1, xm = (x0 + x1) / 2;
      for (const x of [x0, xm, x1]) for (const sd of [-1, 1]) b.shape('box', V(x, T, z + sd * .14), V(.012, .2, .012), C('#8a8478'));
      b.shape('box', V(xm, T + .2, z), V(x1 - x0 + .1, .012, .34), C('#a8aeb4'), { rot: E(.08, 0, 0) });
      b.shape('box', V(xm, T, z - .2), V(x1 - x0, .04, .05), C('#c8c4ba')); b.shape('box', V(xm, T + .041, z - .2), V(x1 - x0 - .02, .006, .04), C('#a8a060'));
      for (let k = 0; k < Math.floor((x1 - x0) / .12); k++) vaca(x0 + .08 + k * .12, z - .08 + (k % 2) * .04, Math.PI);
      busyLine(busy, x0, z, x1, z, .2); }
    // la sala de ordeña, los silos y la pipa de la leche
    { const x = .2, z = 1.55; b.shape('box', V(x, T, z), V(.36, .16, .22), C('#f2efe6')); b.gable(x, T + .16, z, .38, .24, .07, C('#5a6a7a'), Math.PI / 2); busy.push({ x, z, r: .22 }); }
    for (let k = 0; k < 2; k++) { const x = 1.45 + k * .16, z = .45; b.shape('cyl12', V(x, T, z), V(.07, .42, .07), C('#c8ccd0')); b.shape('cone8', V(x, T + .42, z), V(.075, .06, .075), C('#a8aeb4')); busy.push({ x, z, r: .08 }); }
    { const x = .65, z = 1.6, a = .3; b.shape('cyl12', V(x, T + .07, z), V(.06, .26, .06), C('#e8eaec'), { rot: E(Math.PI / 2, a, 0) }); b.shape('box', V(x + Math.sin(a) * .18, T + .06, z + Math.cos(a) * .18), V(.1, .1, .08), C('#2a6ab8'), { rot: E(0, a, 0) }); busy.push({ x, z, r: .18 }); }
    // el vaquero y los becerros en sus casitas
    person(b, .9, 1.25, 3);
    for (let k = 0; k < 3; k++) { const x = -.1 + k * .14, z = 1.9 - k * .08; if (!inT3(x, z, .06)) continue; b.shape('box', V(x, T, z), V(.08, .07, .1), C('#fbfaf6')); b.shape('cone4', V(x, T + .07, z), V(.065, .04, .07), C('#fbfaf6'), { rot: E(0, .785, 0) }); }
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  return {
    coah_pozas7: { name: 'Pozas de Cuatro Ciénegas · 7', cells: FLOWER7, make: pozas7 },
    coah_yeso7: { name: 'Dunas de yeso · 7', cells: FLOWER7, make: yeso7 },
    coah_bilbao7: { name: 'Dunas de Bilbao · 7', cells: FLOWER7, make: bilbao7 },
    coah_catedral7: { name: 'Catedral de Saltillo · 7', cells: FLOWER7, make: catedral7 },
    coah_museo7: { name: 'Museo del Desierto · 7', cells: FLOWER7, make: museo7 },
    coah_parras7: { name: 'Parras de la Fuente · 7', cells: FLOWER7, make: parras7 },
    coah_arteaga7: { name: 'Sierra de Arteaga · 7', cells: FLOWER7, make: arteaga7 },
    coah_amistad7: { name: 'Presa de la Amistad · 7', cells: FLOWER7, make: amistad7 },
    coah_sanbernardo7: { name: 'Misión de San Bernardo · 7', cells: FLOWER7, make: sanbernardo7 },
    coah_carmen7: { name: 'Maderas del Carmen · 7', cells: FLOWER7, make: carmen7 },
    coah_teleferico7: { name: 'Teleférico de Torreón · 7', cells: FLOWER7, make: teleferico7 },
    coah_perla7: { name: 'Canal de la Perla · 7', cells: FLOWER7, make: perla7 },
    coah_rincon7: { name: 'Rincón Colorado · 7', cells: FLOWER7, make: rincon7 },
    coah_plaza7: { name: 'Plaza de Armas de Saltillo · 7', cells: FLOWER7, make: plaza7 },
    coah_carranza7: { name: 'Plaza de Cuatro Ciénegas · 7', cells: FLOWER7, make: carranza7 },
    coah_sarapes3: { name: 'Sarapes de Saltillo · 3', cells: T3, make: sarapes3 },
    coah_panpulque3: { name: 'Pan de pulque · 3', cells: T3, make: panpulque3 },
    coah_carbon3: { name: 'Mina de carbón · 3', cells: T3, make: carbon3 },
    coah_algodon3: { name: 'Algodonal · 3', cells: T3, make: algodon3 },
    coah_melon3: { name: 'Melonar · 3', cells: T3, make: melon3 },
    coah_establo3: { name: 'Establo lechero · 3', cells: T3, make: establo3 },
  };
}
