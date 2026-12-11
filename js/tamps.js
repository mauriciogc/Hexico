// Un solo archivo por estado (5 dic): aquí están todas las joyas y rincones de Tamaulipas, hechos a mano (joyas de
// 7, rincones de 3; ids de estados-piezas.js con su huella: tamps_cielo7, tamps_cueras3…). Tampico con sus edificios
// de balcones de madera, su catedral, su plaza y su puente sobre el Pánuco; las playas del Golfo, la Laguna Madre y
// la tortuga lora; el bosque de niebla de El Cielo, los cañones y las presas; los pueblos de piedra de la frontera,
// la cuera tamaulipeca, el sorgo y el petróleo. El monumento manda, con espacio abierto y gente; la pieza va llena
// pero sin relleno diminuto y apretado (la tinta solo marca siluetas); orillas que no se notan. Herramientas comunes
// en mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { palm, palapa, foam, fir, nopal, cow, turtle, bigLeaf, mangrove } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste (los tramos de engine.js)
const SIDE = (...t) => k => t[k];
const TP = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const COSTA = SIDE('beach', 'beach', 'beach', 'beach', 'grass', 'beach');
const BOSQUE = SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass');
const DESIERTO = SIDE('desert', 'desert', 'grass', 'desert', 'desert', 'field');
const CAMPO = SIDE('field', 'field', 'grass', 'field', 'town', 'field');
const PUENTE = SIDE('grass', 'water', 'water', 'town', 'water', 'water');
const LMADRE = SIDE('water', 'water', 'water', 'beach', 'water', 'water');
const BAGDAD = SIDE('beach', 'beach', 'beach', 'beach', 'water', 'beach');
const NOVILLO = SIDE('forest', 'water', 'grass', 'forest', 'water', 'grass');
const PRESA = SIDE('water', 'water', 'water', 'water', 'grass', 'grass');
const TORDO = SIDE('beach', 'beach', 'beach', 'water', 'water', 'beach');
const JAIBA = SIDE('water', 'water', 'water', 'water', 'grass', 'town');
const PIEDRA = ['#c8b89a', '#b8a888', '#d4c4a6', '#a89878']; // la piedra de sillar de la frontera
const LADRILLO = ['#b0583e', '#a04e36', '#bc6446', '#984a32'];
const ROCA = ['#9a958c', '#8a857c', '#a8a298', '#7e796f'];
const OSCURO = '#3a2e26', BLANCO = '#f6f2e8', BLANCO2 = '#e6dcc8';
const COLOR = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#e84a8a', '#9b59b6', '#fbf6ec'];
const BALCON = ['#f2e6cc', '#e8c8a0', '#c8dce0', '#f6dc98', '#d8e8c8', '#f4c8b8'];

export function tampsPiezas(K) {
  const { T, mesh, floorBlend, person, strip, parkTree } = K;
  const { inF, hits, outerOf, grove, busyLine, humo, banca, iglesia, kiosko, fuente, stall, arcos, globero, T3, inT3, out3, fill3, gente,
    cunas, conMar, puntos, puntos3, YW, YB, sombrilla, selva, mancha, ondula, lado, lancha, cayuco, garza, pelicano, flamenco,
    junto, pacifico, estero, roca, casaTeja, nadador, paseo, canon, volando, organo, mezquite, maguey } = manoKit(K);

  // ---------- reusables de Tamaulipas ----------
  // lo que crece en la orilla según el terreno
  const planta = (b, r, busy, at, yy) => (x, z) => {
    const y = typeof yy === 'function' ? yy(x, z) : yy, t = at ? at(x, z) : 'grass';
    if (t === 'desert') { const u = r(); if (u < .35) mezquite(b, r, x, z, 1.3, y); else if (u < .55) nopal(b, x, y, z, 1.2, r); else if (u < .7) maguey(b, x, z, 1.2, y); else if (u < .8) organo(b, r, x, z, 1.0, y); else return; }
    else if (t === 'beach') { if (r() < .55) palm(b, x, YB, z, 1.2 + r() * .3, r); else return; }
    else if (t === 'forest') { if (r() < .45) fir(b, x, y, z, 1.4 + r() * .4, r); else tree(b, x, y, z, 1.9 + r() * .4, r, ['#4f7a3a', '#5a7a40', '#466e36'][Math.floor(r() * 3)]); }
    else if (t === 'field') { if (r() < .4) mezquite(b, r, x, z, 1.2, y); else return; }
    else if (t === 'water' || t === 'sea') return;
    else if (t === 'town') { if (r() < .5) casaTeja(b, r, x, z, Math.atan2(-x, -z), { y }); else tree(b, x, y, z, 1.8, r, '#5f8a44'); }
    else { if (r() < .4) tree(b, x, y, z, 1.8, r, '#6a8a48'); else if (r() < .3) palm(b, x, y, z, 1.2, r); else return; }
    busy.push({ x, z, r: .11 });
  };
  const orilla = (b, r, busy, test, { at = null, keep = .6, y = T, m = .05, step = .26 } = {}) => grove(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const orilla3 = (b, r, busy, test, { at = null, keep = .6, y = T, m = .06, step = .26 } = {}) => fill3(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inT3(x, z, .35) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const loma = LOM => (x, z) => { let m = 0; for (const [lx, lz, rx, rz, h] of LOM) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
  const lomas = (b, LOM) => { for (const [x, z, rx, rz, h, col] of LOM) b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C(col)); return loma(LOM); };
  // sierra en capas (como los volcanes); devuelve su altura en (x, z)
  const sierra = (b, x, z, R, n, dh, { sq = .8, cols = null } = {}) => {
    const CO = cols || ['#5f8a44', '#5a8442', '#567f3e', '#52783c', '#4e7238'];
    const RI = i => R * (1 - i / n * .8);
    for (let i = 0; i < n; i++) b.shape('cyl12', V(x, T - .02 + i * dh, z), V(RI(i), dh + .02, RI(i) * sq), C(CO[Math.min(CO.length - 1, Math.round(i / Math.max(1, n - 1) * (CO.length - 1)))]));
    return (px, pz) => { const d = Math.hypot(px - x, (pz - z) / sq); let k = 0; for (let i = 0; i < n; i++) if (RI(i) > d) k = i + 1; return k ? -.02 + k * dh : 0; };
  };
  // edificio del centro de Tampico: dos o tres pisos con balcones corridos de madera y sus pilares (mira hacia a)
  const balcones = (b, r, x, z, a, { w = .4, d = .26, p = 2, col = null } = {}) => {
    const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0), cl = col || BALCON[Math.floor(r() * BALCON.length)], h = p * .16, f = d / 2;
    b.shape('box', V(x, T - .02, z), V(w, h + .02, d), C(cl), { rot: R }); b.shape('box', V(x, T + h, z), V(w + .02, .025, d + .02), C('#8a6a48'), { rot: R });
    for (let k = 0; k < Math.round(w / .1); k++) { const u = -w / 2 + .05 + k * .1; for (let pp = 0; pp < p; pp++) b.shape('box', V(x + s * (f + .002) + c * u, T + .03 + pp * .16, z + c * (f + .002) - s * u), V(.04, .1, .004), C(pp ? '#4a5a6a' : '#6a4a30'), { rot: R }); }
    for (let pp = 1; pp < p; pp++) { const y = T + pp * .16; b.shape('box', V(x + s * (f + .045), y, z + c * (f + .045)), V(w, .012, .09), C('#7a5a3a'), { rot: R }); b.shape('box', V(x + s * (f + .088), y + .045, z + c * (f + .088)), V(w, .006, .004), C('#5a3a22'), { rot: R }); for (let k = 0; k <= Math.round(w / .1); k++) { const u = -w / 2 + k * w / Math.round(w / .1); b.shape('box', V(x + s * (f + .085) + c * u, y - .16 + .005, z + c * (f + .085) - s * u), V(.012, .16, .012), C('#7a5a3a')); } }
    b.shape('box', V(x + s * (f + .045), T + h, z + c * (f + .045)), V(w, .012, .09), C('#7a5a3a'), { rot: R });
  };
  // faro rayado blanco y rojo sobre su base
  const faro = (b, x, y, z, h = .5) => { b.shape('box', V(x, y, z), V(.12, .06, .12), C('#fbfaf6')); b.shape('cyl12', V(x, y + .06, z), V(.045, h, .045), C('#fbfaf6')); for (let k = 0; k < 3; k++) b.shape('cyl12', V(x, y + .06 + h * (.15 + k * .3), z), V(.047, h * .12, .047), C('#c8302a')); b.shape('cyl12', V(x, y + .06 + h, z), V(.06, .012, .06), C('#3a3a3a')); const gl = b.glow; b.glow = 1; b.shape('cyl12', V(x, y + .072 + h, z), V(.035, .045, .035), C('#fff1b8')); b.glow = gl; b.shape('cone8', V(x, y + .117 + h, z), V(.045, .04, .045), C('#c8302a')); };
  // casa de piedra de sillar de la frontera, de techo plano con pretil (mira hacia a)
  const casaPiedra = (b, r, x, z, a, { w = .24, d = .2, h = .16, y = T } = {}) => { const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0), f = d / 2 + .003; b.shape('box', V(x, y - .02, z), V(w, h + .02, d), C(PIEDRA[Math.floor(r() * 4)]), { rot: R }); b.shape('box', V(x, y + h, z), V(w + .01, .025, d + .01), C(PIEDRA[3]), { rot: R }); b.shape('box', V(x + s * f - c * w * .2, y, z + c * f + s * w * .2), V(.05, .11, .004), C('#5a3a22'), { rot: R }); b.shape('box', V(x + s * f + c * w * .2, y + .05, z + c * f - s * w * .2), V(.045, .06, .004), C('#2a2e36'), { rot: R }); };
  // nube baja del bosque de niebla
  const nube = (b, r, x, y, z, s = 1) => { for (let k = 0; k < 4; k++) b.shape('oct1', V(x + (k - 1.5) * .09 * s, y + (k % 2) * .02, z + (r() - .5) * .05), V(.1 * s, .04 * s, .07 * s), C(k % 2 ? '#f4f6f6' : '#e8eced'), { sway: .2 }); };

  // ===================== Reserva El Cielo =====================
  // El bosque de niebla manda: la sierra que sube en capas cubierta de árboles altos llenos de musgo, con las
  // nubes bajas atoradas entre las copas; las orquídeas y bromelias de colores en las ramas, los helechos gigantes;
  // el sendero con los caminantes y el guía, la vieja estación biológica de madera del Rancho El Cielo, el arroyo.
  function cielo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13300);
    const W = cunas(FLOWER7, lado(FLOWER7, BOSQUE, () => 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => BOSQUE(k)), 13300, W.piso);
    const busy = [];
    const hy = sierra(b, -.2, -1.0, 2.2, 7, .13, { sq: .7 });
    // la estación biológica de madera
    const SX = .55, SZ = .5, sy = T + hy(SX, SZ) - .02;
    b.shape('box', V(SX, sy, SZ), V(.34, .15, .22), C('#8a6a48')); b.gable(SX, sy + .15, SZ, .38, .26, .1, C('#5a6a5a'), 0); b.shape('box', V(SX, sy, SZ + .14), V(.36, .02, .08), C('#a88158')); for (let k = 0; k < 3; k++) b.shape('box', V(SX - .12 + k * .12, sy + .05, SZ + .111), V(.05, .07, .004), C(k === 1 ? '#4a3020' : '#3e4a5a'));
    humo(b, r, SX + .12, sy + .28, SZ - .05, 2); for (let k = 0; k < 3; k++) person(b, SX - .1 + k * .1, SZ + .2, k + 2, sy - T);
    busy.push({ x: SX, z: SZ, r: .25 });
    // el arroyo que baja y el sendero con los caminantes
    for (let i = 0; i < 20; i++) { const t = i / 19, x = -1.2 + Math.sin(t * 6) * .2 + t * .4, z = -1.6 + t * 3.8; if (!inF(x, z, .03)) continue; b.shape('box', V(x, T + hy(x, z) - .008, z), V(.1, .006, .22), C('#6aa0a0'), { rot: E(0, Math.cos(t * 6) * .3, 0) }); busy.push({ x, z, r: .08 }); }
    const SE = []; for (let i = 0; i <= 16; i++) { const t = i / 16; SE.push([1.4 - t * 1.9 + Math.sin(t * 9) * .15, 1.9 - t * 2.9]); }
    for (let i = 0; i < SE.length - 1; i++) { const [x0, z0] = SE[i], [x1, z1] = SE[i + 1]; if (!inF(x0, z0, .02)) continue; b.shape('box', V((x0 + x1) / 2, T + hy(x0, z0) - .006, (z0 + z1) / 2), V(.07, .008, Math.hypot(x1 - x0, z1 - z0) + .02), C('#a88a62'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); busy.push({ x: x0, z: z0, r: .07 }); if (i % 3 === 2) person(b, x0, z0, i, hy(x0, z0) - .01); }
    // los árboles altos con musgo, orquídeas y bromelias; los helechos gigantes
    const arbolNiebla = (x, z) => { const y = T + hy(x, z) - .02; tree(b, x, y, z, 2.2 + r() * .4, r, ['#3f6a3a', '#466e3a', '#3a6034'][Math.floor(r() * 3)]); b.shape('box', V(x + .02, y + .08, z), V(.012, .08, .012), C('#7a9a5a')); if (r() < .5) b.shape('ico0', V(x + .05, y + .16 + r() * .06, z + .02), V(.022, .018, .022), C(['#e84a8a', '#f2c230', '#c84a6a', '#f07a3a'][Math.floor(r() * 4)])); };
    for (const [x, z] of puntos(.32, r)) { if (hits(busy, x, z, .02) || r() < .12) continue; if (r() < .22) bigLeaf(b, x, T + hy(x, z) - .02, z, 1.3, r); else arbolNiebla(x, z); busy.push({ x, z, r: .1 }); }
    // las nubes bajas atoradas entre las copas
    for (let k = 0; k < 11; k++) { const x = -2 + r() * 4, z = -2.1 + r() * 3.6; if (!inF(x, z, .2)) continue; nube(b, r, x, T + hy(x, z) + .22 + r() * .15, z, 1 + r() * .6); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Playa Miramar =====================
  // La playa manda: la arena larga de Tampico que corre de lado a lado frente al Golfo, con las palapas de los
  // restaurantes, los caballos y los camastros; a la derecha, la escollera de rocas que entra al mar con el faro
  // rayado en la punta y la gente pescando; el barco que entra al río; las olas, los bañistas y las sombrillas.
  function miramar7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13310);
    const orZ = x => .4 + Math.sin(x * .6) * .1;
    const dentro = (x, z) => z > orZ(x) + .05 ? 'sea' : z < -1.4 ? 'grass' : 'beach';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 13310, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', arena = (x, z) => at(x, z) === 'beach';
    pacifico(b, r, at);
    for (let k = 0; k < 2; k++) for (let x = -2.3; x < 2.3; x += .2) { const z = orZ(x) + .15 + k * .4; if (mar(x, z) && inF(x, z, .05)) foam(b, x, YW + .005, z, .14, Math.PI / 2); }
    // la escollera de rocas que entra al mar con el faro rayado en la punta
    const E0 = [1.35, orZ(1.35) - .1], E1 = [1.65, 2.0];
    for (let k = 0; k <= 14; k++) { const t = k / 14, x = E0[0] + (E1[0] - E0[0]) * t, z = E0[1] + (E1[1] - E0[1]) * t; if (!inF(x, z, .02)) continue; b.shape('box', V(x, YW - .02, z), V(.2, T - YW + .04, .14), C('#a8a49a'), { rot: E(0, .2, 0) }); for (const sd of [-1, 1]) roca(b, r, x + sd * .12, z, .8); }
    { const t = .9, x = E0[0] + (E1[0] - E0[0]) * t, z = E0[1] + (E1[1] - E0[1]) * t; faro(b, x, T + .02, z, .5); busy.push({ x, z, r: .1 }); }
    for (let k = 0; k < 5; k++) { const t = .3 + k * .1, x = E0[0] + (E1[0] - E0[0]) * t + .06, z = E0[1] + (E1[1] - E0[1]) * t; person(b, x, z, k, .02); bar(b, V(x + .01, T + .07, z), V(x + .16, T + .12, z + .05), .002, '#3a3a3a'); }
    busyLine(busy, ...E0, ...E1, .14);
    // el barco que entra al río por la escollera
    { const x = 2.05, z = 1.2, a = .2; if (inF(x, z, .1) && mar(x, z)) { b.shape('box', V(x, YW - .01, z), V(.14, .08, .6), C('#2a3a4a'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .07, z - .2), V(.12, .12, .14), C('#f2efe6'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .06, z + .08), V(.12, .04, .24), C('#c8302a'), { rot: E(0, a, 0) }); } }
    // las palapas de los restaurantes con sus mesas, los camastros y las sombrillas
    for (let k = 0; k < 6; k++) { const x = -2.0 + k * .62, z = orZ(x) - .65; if (!inF(x, z, .15) || hits(busy, x, z)) continue; for (const [dx, dz] of [[-.16, -.11], [.16, -.11], [-.16, .11], [.16, .11]]) b.shape('cyl6', V(x + dx, YB, z + dz), V(.01, .16, .01), C('#7a5a3a')); b.shape('cone6', V(x, YB + .16, z), V(.31, .11, .23), C('#c8a458')); for (const dx of [-.08, .08]) { b.shape('cyl12', V(x + dx, YB, z + .02), V(.03, .05, .03), C('#fbfaf6')); person(b, x + dx + .03, z + .04, k + (dx > 0 ? 1 : 0), YB - T); } busy.push({ x, z, r: .24 }); }
    for (const [x, z] of puntos(.2, r)) { if (!arena(x, z) || hits(busy, x, z) || z < orZ(x) - .45) continue; if (r() < .2) sombrilla(b, x, z, Math.floor(r() * 6)); else if (r() < .15) person(b, x, z, Math.floor(r() * 6), YB - T); }
    // los caballos con sus jinetes por la orilla y los bañistas
    const caballo = (x, z, a, col) => { const s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x, YB + .05, z), V(.035, .035, .1), C(col), { rot: E(0, a, 0) }); for (const [u, v] of [[-.012, -.035], [.012, -.035], [-.012, .035], [.012, .035]]) b.shape('box', V(x + c * u + s * v, YB, z - s * u + c * v), V(.008, .05, .008), C(col)); b.shape('box', V(x + s * .06, YB + .09, z + c * .06), V(.02, .05, .025), C(col), { rot: E(.5, a, 0) }); person(b, x, z, Math.floor(r() * 6), YB - T + .065); };
    for (const [x, a] of [[-1.6, 1.57], [-1.3, 1.57], [.2, -1.57]]) { const z = orZ(x) - .06; if (inF(x, z, .1)) caballo(x, z, a, ['#8a5a3a', '#5a3a2a', '#c8a070'][Math.floor(r() * 3)]); }
    for (let i = 0; i < 12; i++) { const x = -2 + r() * 3.2, z = orZ(x) + .2 + r() * .5; if (mar(x, z) && inF(x, z, .1)) nadador(b, x, z, false); }
    // el andador y los palmares de atrás
    grove(b, r, busy, { step: .27, keep: .7, m: .08, test: (x, z) => z < orZ(x) - .95 && !hits(busy, x, z, .03), plant: (x, z) => { if (r() < .6) palm(b, x, T, z, 1.4 + r() * .3, r); else if (r() < .4) casaTeja(b, r, x, z, 0, { col: BALCON[Math.floor(r() * 6)] }); else tree(b, x, T, z, 1.7, r, '#5f8a44'); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Catedral de Tampico =====================
  // La catedral manda: la fachada blanca de dos torres con su reloj grande al centro y su frontón, la cúpula y la
  // nave; enfrente, la Plaza de Armas con sus palmeras, la fuente y las bancas, la gente que sale de misa, los
  // boleros; alrededor, los edificios viejos de Tampico con sus balcones de madera.
  function catedral7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13320);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 13320, W.piso);
    const busy = [];
    // la catedral: nave, cúpula, la fachada con el reloj grande y las dos torres
    const CX = 0, CZ = -1.2, FZ = CZ + .38;
    b.shape('box', V(CX, T, CZ - .12), V(.52, .34, .82), C(BLANCO)); b.shape('box', V(CX, T + .34, CZ - .12), V(.54, .02, .84), C(BLANCO2));
    b.shape('cyl12', V(CX, T + .36, CZ - .32), V(.16, .1, .16), C(BLANCO)); b.shape('ico1', V(CX, T + .46, CZ - .32), V(.16, .17, .16), C('#d8d4cc')); b.shape('box', V(CX, T + .62, CZ - .32), V(.006, .07, .006), C('#3a3a3a'));
    b.shape('box', V(CX, T, FZ), V(.42, .48, .07), C(BLANCO)); b.shape('cone4', V(CX, T + .48, FZ), V(.24, .12, .04), C(BLANCO2), { rot: E(0, .785, 0) });
    for (const sd of [-1, 1]) for (const y of [0, .24]) b.shape('cyl6', V(CX + sd * .12, T + y, FZ + .045), V(.016, .22, .016), C(BLANCO2));
    b.shape('box', V(CX, T, FZ + .037), V(.1, .19, .004), C('#5a3a2a')); b.shape('cyl12', V(CX, T + .19, FZ + .037), V(.05, .004, .05), C('#5a3a2a'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('cyl12', V(CX, T + .37, FZ + .04), V(.06, .006, .06), C('#2a2a2a'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('cyl12', V(CX, T + .37, FZ + .044), V(.052, .004, .052), C('#fbf8ee'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(CX, T + .38, FZ + .047), V(.004, .04, .002), C('#2a2a2a')); b.shape('box', V(CX + .012, T + .37, FZ + .047), V(.025, .004, .002), C('#2a2a2a'));
    for (const sd of [-1, 1]) { const tx = CX + sd * .27, tz = FZ - .03; let y = T, w = .19; b.shape('box', V(tx, y, tz), V(w, .52, w), C(BLANCO)); y += .52; for (let k = 0; k < 2; k++) { w *= .85; b.shape('box', V(tx, y, tz), V(w + .03, .02, w + .03), C(BLANCO2)); b.shape('box', V(tx, y + .02, tz), V(w, .16, w), C(BLANCO)); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(tx + u * (w / 2 + .002), y + .05, tz + v * (w / 2 + .002)), V(v ? w * .44 : .004, .1, u ? w * .44 : .004), C(OSCURO)); y += .18; } b.shape('ico1', V(tx, y, tz), V(w * .5, w * .7, w * .5), C('#d8d4cc')); b.shape('box', V(tx, y + w * .65, tz), V(.006, .06, .006), C('#3a3a3a')); }
    busy.push({ x: CX, z: CZ, r: .62 });
    // la Plaza de Armas: palmeras, la fuente, las bancas y la gente
    b.shape('box', V(0, T + .002, .45), V(2.0, .008, 1.4), C('#e8dcc4'));
    fuente(b, 0, .45, 1.0, '#f2ede2', '#d8cdb8'); busy.push({ x: 0, z: .45, r: .25 });
    for (const [x, z] of [[-.7, 0], [.7, 0], [-.75, .9], [.75, .9], [-.35, 1.1], [.35, 1.1], [-.4, -.2], [.4, -.2]]) { palm(b, x, T, z, 1.9, r, false); busy.push({ x, z, r: .07 }); }
    for (const [x, z, a] of [[-.45, .45, 1.57], [.45, .45, -1.57], [0, .85, 3.14]]) banca(b, x, z, a);
    gente(b, r, 30, () => { const x = (r() - .5) * 1.9, z = -.6 + r() * 1.8; return hits(busy, x, z, -.02) ? null : [x, z]; });
    globero(b, r, .3, .1);
    for (const [x, z] of [[-.95, .45], [.95, .5]]) { b.shape('box', V(x, T, z), V(.06, .06, .05), C('#5a3a2a')); person(b, x, z + .05, 3); person(b, x, z - .04, 1); busy.push({ x, z, r: .08 }); }
    // los edificios viejos con balcones de madera alrededor
    for (const [x, z, a] of [[-1.3, -1.05, 0], [1.3, -1.05, 0], [-1.5, .2, Math.PI / 2], [1.5, .2, -Math.PI / 2], [-1.3, 1.35, Math.PI], [1.3, 1.4, Math.PI], [0, 1.65, Math.PI]]) { if (!inF(x, z, .2) || hits(busy, x, z, -.12)) continue; balcones(b, r, x, z, a, { w: .44, p: 2 + Math.floor(r() * 2) }); busy.push({ x, z, r: .26 }); }
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at: () => 'town', keep: .4 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Plaza de la Libertad =====================
  // El kiosko manda: el kiosko de hierro art nouveau de dos pisos, con su cúpula y su cresta, en medio de la plaza;
  // alrededor, los edificios de Tampico de tres pisos con sus balcones corridos de madera de colores, al estilo de
  // Nueva Orleans; las palmeras, las bancas, los boleros, la banda tocando y la gente; el tranvía turístico.
  function libertad7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13330);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 13330, W.piso);
    const busy = [];
    // la plaza y el kiosko de hierro de dos pisos con su cúpula
    b.shape('box', V(0, T + .002, 0), V(1.7, .008, 1.5), C('#e8dcc4'));
    const KR = .3; b.shape('cyl12', V(0, T, 0), V(KR + .06, .1, KR + .06), C('#d8ccb4'));
    for (let p = 0; p < 2; p++) { const y = T + .1 + p * .24, rr = KR - p * .07; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; b.shape('cyl6', V(Math.cos(a) * rr, y, Math.sin(a) * rr), V(.009, .22, .009), C('#2f4a5a')); } for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; b.shape('box', V(Math.cos(a) * rr, y + .03, Math.sin(a) * rr), V(.004, .05, .1 * rr / KR), C('#2f4a5a'), { rot: E(0, -a, 0) }); } b.shape('cyl12', V(0, y + .22, 0), V(rr + .04, .03, rr + .04), C('#4a6a7a')); }
    b.shape('ico2', V(0, T + .6, 0), V(.22, .2, .22), C('#5a7a8a')); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; b.shape('cone4', V(Math.cos(a) * .25, T + .63, Math.sin(a) * .25), V(.015, .05, .015), C('#c8a040')); } b.shape('cone8', V(0, T + .78, 0), V(.04, .14, .04), C('#c8a040'));
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; person(b, Math.cos(a) * .15, Math.sin(a) * .15, i, .1); }
    busy.push({ x: 0, z: 0, r: KR + .12 });
    // las palmeras, las bancas y la gente
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 + .3, x = Math.cos(a) * .72, z = Math.sin(a) * .62; palm(b, x, T, z, 1.9, r, false); busy.push({ x, z, r: .07 }); const bx = Math.cos(a + .3) * .55, bz = Math.sin(a + .3) * .47; banca(b, bx, bz, -a + 1.27); if (k % 2) person(b, bx, bz, k); }
    gente(b, r, 28, () => { const x = (r() - .5) * 1.6, z = (r() - .5) * 1.4; return hits(busy, x, z, -.03) ? null : [x, z]; });
    // los edificios de tres pisos con balcones corridos de madera de colores, alrededor
    for (const [x, z, a] of [[-1.0, -1.1, 0], [-.1, -1.2, 0], [.85, -1.1, 0], [1.4, -.25, -Math.PI / 2], [1.4, .6, -Math.PI / 2], [.9, 1.35, Math.PI], [-.05, 1.5, Math.PI], [-.95, 1.35, Math.PI], [-1.45, .5, Math.PI / 2], [-1.45, -.35, Math.PI / 2]]) { if (!inF(x, z, .18)) continue; balcones(b, r, x, z, a, { w: .5, d: .3, p: 3, col: BALCON[Math.floor(r() * 6)] }); busy.push({ x, z, r: .28 }); }
    // el tranvía turístico rodeando la plaza
    { const x = .85, z = .2, a = 0; b.shape('box', V(x, T + .03, z), V(.1, .12, .3), C('#2a8a4a'), { rot: E(0, a, 0) }); b.shape('box', V(x, T + .15, z), V(.11, .012, .32), C('#c8a040'), { rot: E(0, a, 0) }); for (let k = 0; k < 4; k++) b.shape('box', V(x + .051, T + .09, z - .1 + k * .065), V(.004, .04, .045), C('#c8dce4')); for (const sd of [-1, 1]) b.shape('cyl12', V(x + .05 * sd, T + .025, z), V(.025, .006, .025), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); busy.push({ x, z, r: .18 }); }
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at: () => 'town', keep: .35 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Puente Tampico =====================
  // El puente manda: el puente atirantado alto sobre el río Pánuco, con sus dos torres en forma de A y los tirantes
  // en abanico, el tablero largo que cruza de una orilla a la otra con los tráileres; abajo, el río ancho con el
  // buque petrolero y las lanchas pasando; en una orilla, la ciudad con sus casas y el muelle; en la otra, el
  // manglar y el pastizal.
  function puente7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13340);
    // el río va de sur-suroeste a norte-noreste; la ciudad al noroeste y el pastizal al sureste
    const A = .35, ca = Math.cos(A), sa = Math.sin(A), u = (x, z) => x * ca - z * sa; // u: atravesado al río
    const RW = .85;
    const W = cunas(FLOWER7, lado(FLOWER7, PUENTE, (x, z) => Math.abs(u(x, z)) < RW ? 'water' : u(x, z) < 0 ? 'town' : 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => PUENTE(k)), 13340, W.piso);
    const busy = [], agua = (x, z) => Math.abs(u(x, z)) < RW - .05;
    estero(b, r, at);
    for (const [x, z] of puntos(.3, r)) if (agua(x, z) && r() < .4) b.shape('cyl6', V(x, YW + .004, z), V(.2, .003, .15), C('#5a8a90'));
    // el tablero que cruza de orilla a orilla (atravesado al río) con sus tráileres
    const DY = T + .38, L = 2.6, dx = ca, dz = -sa, D0 = [-dx * L / 2, -dz * L / 2], D1 = [dx * L / 2, dz * L / 2], ang = Math.atan2(dx, dz);
    b.shape('box', V(0, DY, 0), V(.2, .03, L), C('#d8d8d4'), { rot: E(0, ang, 0) }); for (const sd of [-1, 1]) b.shape('box', V(Math.cos(ang) * sd * .095, DY + .03, -Math.sin(ang) * sd * .095), V(.008, .03, L), C('#fbfbfa'), { rot: E(0, ang, 0) });
    for (const t of [-.5, -.32, .32, .5]) { const x = dx * L * t, z = dz * L * t, y0 = Math.abs(u(x, z)) < RW ? YW - .02 : T; b.shape('box', V(x, y0, z), V(.06, DY - y0, .06), C('#c8c8c4')); }
    // las dos torres en A con sus tirantes en abanico
    for (const t of [-.17, .17]) { const x = dx * L * t, z = dz * L * t, px = Math.cos(ang), pz = -Math.sin(ang);
      for (const sd of [-1, 1]) bar(b, V(x + px * sd * .14, YW - .02, z + pz * sd * .14), V(x, DY + .6, z), .028, '#e8e8e4');
      b.shape('box', V(x, DY - .02, z), V(.3, .03, .05), C('#d8d8d4'), { rot: E(0, ang + Math.PI / 2, 0) });
      for (let k = 0; k < 6; k++) for (const s2 of [-1, 1]) { const tt = t + s2 * (.04 + k * .045); bar(b, V(x, DY + .55 - k * .05, z), V(dx * L * tt, DY + .03, dz * L * tt), .004, '#d0d0cc'); } }
    for (const [t, a2, col] of [[-.35, 0, '#c8302a'], [-.05, Math.PI, '#fbfaf6'], [.25, 0, '#2a6ab8']]) { const x = dx * L * t, z = dz * L * t, s2 = a2 ? 1 : -1; b.shape('box', V(x + Math.cos(ang) * s2 * .045, DY + .055, z - Math.sin(ang) * s2 * .045), V(.06, .05, .22), C(col), { rot: E(0, ang + a2, 0) }); }
    busyLine(busy, ...D0, ...D1, .14);
    // abajo, el buque petrolero y las lanchas pasando
    { const x = .55, z = 1.1, a = -A; if (agua(x, z)) { b.shape('box', V(x, YW - .01, z), V(.2, .08, .9), C('#3a4a3a'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .06, z), V(.18, .01, .8), C('#c8302a'), { rot: E(0, a, 0) }); b.shape('box', V(x - Math.sin(a) * .35, YW + .07, z - Math.cos(a) * .35), V(.16, .14, .14), C('#f2efe6'), { rot: E(0, a, 0) }); for (let k = 0; k < 4; k++) b.shape('cyl12', V(x + Math.sin(a) * (-.1 + k * .12), YW + .075, z + Math.cos(a) * (-.1 + k * .12)), V(.04, .02, .04), C('#e8e4da')); } }
    for (const [x, z, a2] of [[-.45, -1.0, -A], [.3, -1.8, -A + Math.PI]]) if (agua(x, z) && inF(x, z, .14)) lancha(b, x, YW + .012, z, a2, COLOR[Math.floor(r() * 6)], 2);
    // la orilla de la ciudad con sus casas y el muelle; la del pastizal con el manglar
    for (let k = 0; k < 5; k++) { const t = -.8 + k * .4, x = -RW * ca - .05 + t * sa, z = RW * sa + t * ca; if (inF(x, z, .05)) b.shape('box', V(x - .08 * ca, YW + .04, z + .08 * sa), V(.16, .015, .3), C('#a88158'), { rot: E(0, -A, 0) }); }
    grove(b, r, busy, { step: .28, keep: .8, m: .08, test: (x, z) => u(x, z) < -RW - .05 && !hits(busy, x, z, .03), plant: (x, z) => { if (r() < .72) casaTeja(b, r, x, z, -A - Math.PI / 2, { col: BALCON[Math.floor(r() * 6)] }); else palm(b, x, T, z, 1.4, r); busy.push({ x, z, r: .12 }); } });
    for (const [x, z] of puntos(.2, r)) { if (u(x, z) < RW - .1 || u(x, z) > RW + .1 || hits(busy, x, z) || r() < .4) continue; mangrove(b, x, YW, z, 1.3, r); if (r() < .2) garza(b, x + .05, YW + .1, z, r() * 6); busy.push({ x, z, r: .1 }); }
    orilla(b, r, busy, (x, z) => u(x, z) > RW + .1 && !hits(busy, x, z, .03), { at: () => 'grass', keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Balcón de Montezuma =====================
  // Las plataformas redondas mandan: en la loma, los basamentos circulares huastecos de piedra laja, unos más altos
  // con su escalinata, alrededor de la plaza; las banquetas y los muros bajos de las casas, los altares; los
  // visitantes con el guía; el monte bajo de la sierra alrededor, con sus encinos y palmas.
  function montezuma7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13350);
    const W = cunas(FLOWER7, lado(FLOWER7, BOSQUE, (x, z) => Math.hypot(x, z) < 1.45 ? 'grass' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => BOSQUE(k)), 13350, W.piso);
    const busy = [], LAJA = ['#a89a80', '#b8aa90', '#9a8c74', '#c4b69c'];
    const hy = sierra(b, 0, 0, 2.0, 3, .07, { sq: .9, cols: ['#7a9a50', '#80964e', '#86925a'] });
    const Y0 = T + hy(0, 0);
    b.shape('cyl12', V(0, Y0 - .01, 0), V(1.25, .012, 1.1), C('#c8b894'));
    // los basamentos circulares de piedra laja con su escalinata (mirando a la plaza)
    const circ = (x, z, R, n, dh) => { const a = Math.atan2(-x, -z); for (let i = 0; i < n; i++) { b.shape('cyl12', V(x, Y0 + i * dh, z), V(R - i * .08, dh, R - i * .08), C(LAJA[i % 4])); b.shape('cyl12', V(x, Y0 + i * dh + dh * .55, z), V(R - i * .08 + .006, .012, R - i * .08 + .006), C(LAJA[2])); }
      const s = Math.sin(a), c = Math.cos(a); for (let i = 0; i < n * 2; i++) { const f = i / (n * 2), d = R + .08 - f * (n * .08 + .08); b.shape('box', V(x + s * d, Y0 + f * n * dh, z + c * d), V(.18, n * dh / (n * 2) + .006, .07), C(LAJA[(i + 1) % 4]), { rot: E(0, a, 0) }); }
      busy.push({ x, z, r: R + .1 }); return Y0 + n * dh; };
    const top = circ(0, -.55, .45, 4, .07);
    b.shape('cyl12', V(0, top, -.55), V(.18, .05, .18), C(LAJA[3]));
    circ(-.85, .1, .32, 3, .065); circ(.8, .05, .34, 3, .065); circ(-.35, .75, .26, 2, .06); circ(.45, .8, .24, 2, .06);
    for (const [x, z, n] of [[-1.25, -.55, 1], [1.2, -.65, 1]]) circ(x, z, .2, n, .05);
    // los altares y los muros bajos de las casas
    for (const [x, z] of [[0, .2], [.1, -.05]]) { b.shape('box', V(x, Y0, z), V(.12, .05, .12), C(LAJA[0])); busy.push({ x, z, r: .1 }); }
    for (const [x0, z0, x1, z1] of [[-1.3, .7, -.9, 1.1], [1.0, 1.0, 1.35, .6]]) { const n = 8; for (let k = 0; k <= n; k++) b.shape('box', V(x0 + (x1 - x0) * k / n, Y0, z0 + (z1 - z0) * k / n), V(.07, .06, .07), C(LAJA[k % 4])); busyLine(busy, x0, z0, x1, z1, .08); }
    // los visitantes con el guía
    for (let k = 0; k < 5; k++) person(b, -.15 + k * .08, -.45, k, top - T);
    gente(b, r, 16, () => { const x = (r() - .5) * 2, z = (r() - .5) * 1.8; return hits(busy, x, z, -.02) || Math.hypot(x, z) > 1.2 ? null : [x, z, Y0 - T]; });
    // el monte bajo alrededor con sus encinos y palmas
    grove(b, r, busy, { step: .25, keep: .75, m: .06, test: (x, z) => Math.hypot(x, z) > 1.3 && !hits(busy, x, z, .03), plant: (x, z) => { const y = T + hy(x, z) - .02; if (r() < .7) tree(b, x, y, z, 1.6 + r() * .4, r, ['#5f7a40', '#6a8448', '#567038'][Math.floor(r() * 3)]); else palm(b, x, y, z, 1.1, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Laguna Madre =====================
  // La laguna manda: el agua somera y salada, verde clara, que se extiende entre las barras de arena; los
  // flamencos rosas en grupo metidos en el agua, los pelícanos blancos y las garzas; la barra de arena con sus dunas
  // bajas y los pastos; la lancha de los pescadores con sus redes, los postes de las trampas; las aves volando.
  function lagunamadre7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13360);
    const barra = (x, z) => x + z * .5 < -.9 && x + z * .5 > -2.0; // la barra de arena al noroeste
    const islote = (x, z) => Math.hypot((x - .7) / .45, (z + .3) / .3) < 1;
    const W = cunas(FLOWER7, lado(FLOWER7, LMADRE, (x, z) => barra(x, z) || islote(x, z) ? 'beach' : 'water')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => LMADRE(k)), 13360, W.piso);
    const busy = [], agua = (x, z) => !barra(x, z) && !islote(x, z);
    for (const [x, z] of puntos(.28, r)) if (agua(x, z) && r() < .55) b.shape('cyl6', V(x, YW + .003, z), V(.2, .003, .15), C(['#8acab8', '#7abcb0', '#9ad4c4'][Math.floor(r() * 3)]));
    // la barra de arena con sus dunas bajas y pastos, y el islote
    for (const [x, z] of puntos(.22, r)) { if (agua(x, z) || !inF(x, z, .04)) continue; if (r() < .35) b.shape('ico1', V(x, YB - .02, z), V(.14, .05, .1), C('#e6d4a4')); else if (r() < .35) for (let k = 0; k < 3; k++) b.shape('cone4', V(x + (k - 1) * .02, YB, z), V(.008, .06, .008), C('#a8a860')); }
    // los flamencos en grupo metidos en el agua
    for (let k = 0; k < 22; k++) { const x = -.5 + r() * 1.2, z = .3 + r() * .9; if (!agua(x, z) || !inF(x, z, .05)) continue; flamenco(b, x, YW, z, r() * 6.283, k % 3 === 0); }
    // los pelícanos blancos y las garzas
    for (let k = 0; k < 10; k++) { const x = .4 + r() * .7, z = -.5 + r() * .4; if (!islote(x, z)) continue; b.shape('oct1', V(x, YB + .03, z), V(.022, .02, .034), C('#fbfaf6'), { rot: E(0, r() * 6, 0) }); b.shape('box', V(x, YB + .045, z + .03), V(.008, .01, .04), C('#f2b040')); }
    for (let k = 0; k < 6; k++) { const x = -1.2 + r() * 1.2, z = -1.2 + r() * 1.0; if (agua(x, z) && inF(x, z, .05)) garza(b, x, YW, z, r() * 6); }
    // la lancha de los pescadores con sus redes y los postes de las trampas
    { const x = 1.1, z = 1.2, a = .6; lancha(b, x, YW + .012, z, a, '#2fa3d9', 2); b.shape('cone8', V(x + .15, YW + .005, z - .1), V(.1, .1, .1), C('#d8d4c8')); }
    for (let k = 0; k < 9; k++) { const x = 1.3 + (k % 3) * .15, z = .1 + Math.floor(k / 3) * .15; if (agua(x, z) && inF(x, z, .05)) b.shape('box', V(x, YW - .02, z), V(.012, .12, .012), C('#8a6a48')); }
    // las aves volando
    for (let i = 0; i < 12; i++) volando(b, -1 + r() * 2.4, T + .45 + r() * .35, -1 + r() * 2, r() * 6, i % 3 ? '#fbfaf6' : '#f28aa0');
    g.add(mesh(b));
    return g;
  }

  // ===================== Playa Bagdad =====================
  // La playa manda: la arena larguísima y ancha de Matamoros frente al Golfo, con los carros estacionados junto al
  // agua, las palapas y las sombrillas, la gente nadando en las olas; al norte, el río Bravo que llega al mar en su
  // desembocadura, con los pescadores en la barra y las aves; las dunas con sus pastos.
  function bagdad7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13370);
    const orZ = x => .55 + Math.sin(x * .5) * .08;
    const rio = (x, z) => z < -.6 && Math.abs(x - .3 + (z + .6) * .25) < .32; // el Bravo que baja del norte
    const dentro = (x, z) => z > orZ(x) + .05 ? 'sea' : rio(x, z) ? 'water' : 'beach';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'water' : dentro(x, z) === 'sea' && k !== 3 && k !== 5 ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, BAGDAD, W.piso), 13370, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', arena = (x, z) => at(x, z) === 'beach';
    pacifico(b, r, at);
    for (let k = 0; k < 3; k++) for (let x = -2.3; x < 2.3; x += .2) { const z = orZ(x) + .15 + k * .35; if (mar(x, z) && inF(x, z, .05)) foam(b, x, YW + .005, z, .14, Math.PI / 2); }
    // el río Bravo que llega del norte, con los pescadores en la barra y las aves
    for (const [x, z] of puntos(.16, r)) if (rio(x, z) && inF(x, z, .02)) b.shape('cyl6', V(x, YW + .004, z), V(.12, .003, .1), C('#7a9a8a'));
    for (let k = 0; k < 4; k++) { const z = -.75 - k * .35, x = .3 - (z + .6) * .25 + .38; if (!inF(x, z, .05)) continue; person(b, x, z, k + 2, YB - T); bar(b, V(x - .01, YB + .06, z), V(x - .18, YB + .1, z - .05), .002, '#3a3a3a'); }
    for (let k = 0; k < 6; k++) { const z = -.9 - r() * 1.2, x = .3 - (z + .6) * .25 - .3; if (inF(x, z, .05)) pelicano(b, x, YB, z, r() * 6); }
    // los carros estacionados junto al agua, las palapas y las sombrillas
    for (let k = 0; k < 7; k++) { const x = -2.0 + k * .6, z = orZ(x) - .25; if (!inF(x, z, .1) || hits(busy, x, z)) continue; const a = 0, col = ['#fbfaf6', '#c8302a', '#2a6ab8', '#3a3a3a', '#e8c030', '#8a8a8a', '#5a8a4a'][k]; b.shape('box', V(x, YB + .02, z), V(.08, .04, .16), C(col), { rot: E(0, a, 0) }); b.shape('box', V(x, YB + .05, z - .02), V(.074, .035, .08), C(col)); sombrilla(b, x + .14, z, k); person(b, x + .16, z + .08, k, YB - T); busy.push({ x, z, r: .14 }); }
    for (let k = 0; k < 4; k++) { const x = -1.6 + k * 1.0, z = orZ(x) - .75; if (!inF(x, z, .15) || rio(x, z)) continue; palapa(b, x, YB, z, 2.0); for (const sd of [-1, 1]) person(b, x + sd * .06, z + .03, Math.floor(r() * 6), YB - T); busy.push({ x, z, r: .15 }); }
    for (let i = 0; i < 16; i++) { const x = -2 + r() * 4, z = orZ(x) + .15 + r() * .5; if (mar(x, z) && inF(x, z, .1)) nadador(b, x, z, false); }
    // las dunas con sus pastos
    for (const [x, z] of puntos(.24, r)) { if (!arena(x, z) || hits(busy, x, z) || z > orZ(x) - 1.0 || rio(x, z)) continue; if (r() < .4) b.shape('ico1', V(x, YB - .02, z), V(.16, .06, .12), C('#e6d4a4')); if (r() < .5) for (let k = 0; k < 3; k++) b.shape('cone4', V(x + (k - 1) * .025, YB + .02, z), V(.008, .07, .008), C('#a8a860')); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Ciudad Mier =====================
  // El pueblo de piedra manda: las casas de sillar de piedra clara con sus techos planos, pretiles y portones, en
  // calles anchas de tierra; la parroquia de la Purísima Concepción de piedra con su torre y su atrio; la plaza
  // chiquita con su kiosko; alrededor, el monte de la frontera: mezquites, nopales, magueyes y huizaches.
  function mier7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13380);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, (x, z) => Math.hypot(x, z - .1) < 1.5 ? 'town' : 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 13380, W.piso);
    const busy = [];
    // la parroquia de piedra con su torre y su atrio
    iglesia(b, -.2, -.85, { w: .32, l: .55, h: .28, col: '#c8b494', trim: '#a89878', front: '#d4c0a0', dome: '#c8b494', roof: '#b8a888', towers: 1, th: .7, tw: .13, r });
    for (let k = 0; k < 9; k++) b.shape('box', V(-.6 + k * .1, T, -.42), V(.05, .07, .05), C(PIEDRA[k % 4]));
    busy.push({ x: -.2, z: -.85, r: .42 });
    // la plaza chiquita con su kiosko y sus árboles
    const PX = -.15, PZ = .3; b.shape('box', V(PX, T + .002, PZ), V(1.0, .008, .75), C('#e0d4bc'));
    kiosko(b, PX, PZ, .75, '#6a7a6a'); busy.push({ x: PX, z: PZ, r: .24 });
    for (const [dx, dz] of [[-.38, -.25], [.38, -.25], [-.38, .27], [.38, .27]]) { tree(b, PX + dx, T, PZ + dz, 1.8, r, '#6a8a48'); busy.push({ x: PX + dx, z: PZ + dz, r: .12 }); }
    gente(b, r, 14, () => { const x = PX + (r() - .5) * 1.0, z = PZ + (r() - .5) * .75; return hits(busy, x, z, -.03) ? null : [x, z]; });
    // las calles anchas de tierra y las casas de sillar de piedra en sus manzanas
    for (const [x0, z0, x1, z1] of [[-2.2, -.2, 2.2, -.25], [.6, -1.6, .55, 2.0]]) { strip(b, x0, z0, x1, z1, .22, '#d8c4a0', T + .002); busyLine(busy, x0, z0, x1, z1, .13); }
    grove(b, r, busy, { step: .3, keep: .85, m: .1, test: (x, z) => at(x, z) === 'town' && !hits(busy, x, z, .05), plant: (x, z) => { if (r() < .82) casaPiedra(b, r, x, z, Math.abs(z + .22) < .45 ? (z > -.22 ? Math.PI : 0) : (x > .58 ? -Math.PI / 2 : Math.PI / 2), { w: .26, d: .2, h: .15 + r() * .05 }); else mezquite(b, r, x, z, 1.3); busy.push({ x, z, r: .15 }); } });
    // la troca y la gente en la calle
    { const x = 1.3, z = -.22; b.shape('box', V(x, T + .02, z), V(.16, .035, .07), C('#c8302a')); b.shape('box', V(x + .03, T + .055, z), V(.06, .035, .066), C('#c8302a')); }
    gente(b, r, 8, () => { const x = -2 + r() * 4, z = -.22 + (r() - .5) * .15; return inF(x, z, .1) && !hits(busy, x, z, -.12) ? [x, z] : null; });
    // el monte de la frontera alrededor
    orilla(b, r, busy, (x, z) => at(x, z) !== 'town' && !hits(busy, x, z, .03), { at, keep: .65 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Tula, Tamaulipas =====================
  // La plaza manda: el kiosko en medio de la plaza con sus árboles, la parroquia de San Antonio con su torre y la
  // fachada amarilla, los portales con los puestos de las cueras tamaulipecas colgadas (la chamarra de gamuza con
  // flecos y bordados), las enchiladas tultecas; las casas de colores y la gente.
  function tula7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13390);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 13390, W.piso);
    const busy = [];
    iglesia(b, -.1, -1.0, { w: .32, l: .55, h: .28, col: '#f2d890', trim: '#d8b860', front: '#f2d890', dome: '#e8c070', roof: '#d8ccb4', towers: 1, th: .7, tw: .13, r });
    busy.push({ x: -.1, z: -1.0, r: .42 });
    const PX = 0, PZ = .3; b.shape('box', V(PX, T + .002, PZ), V(1.3, .008, 1.0), C('#e8dcc4'));
    kiosko(b, PX, PZ, .85, '#5a7a6a'); busy.push({ x: PX, z: PZ, r: .26 });
    for (const [dx, dz] of [[-.45, -.3], [.45, -.3], [-.45, .32], [.45, .32]]) { parkTree(b, PX + dx, PZ + dz, 1.05, r); busy.push({ x: PX + dx, z: PZ + dz, r: .14 }); }
    for (const [x, z, a] of [[-.62, 0, 1.57], [.62, 0, -1.57], [0, -.45, 0], [0, .47, 3.14]]) { banca(b, PX + x, PZ + z, a); person(b, PX + x, PZ + z, Math.floor(r() * 6)); }
    // los portales con los puestos de cueras colgadas
    for (const [x, z, a] of [[1.3, .3, -Math.PI / 2], [-1.3, .3, Math.PI / 2]]) { const s = Math.sin(a), c = Math.cos(a), w = .9; b.shape('box', V(x - s * .06, T - .02, z), V(.24, .26, w), C(x > 0 ? '#e8c8a0' : '#f2e6cc')); b.gable(x - s * .06, T + .24, z, .28, w + .04, .08, C('#b5553a'), Math.PI / 2); arcos(b, x + s * .08, z - w * .45, x + s * .08, z + w * .45, 6, .15, '#f2e8d4', true);
      for (let k = 0; k < 5; k++) { const cz = z - .35 + k * .175, cx = x + s * .2; cuera(b, cx, T + .18, cz, a); } person(b, x + s * .3, z, 3); busy.push({ x, z: z - .3, r: .2 }, { x, z, r: .2 }, { x, z: z + .3, r: .2 }); }
    // el puesto de enchiladas tultecas y la gente
    { const x = .55, z = .95; stall(b, x, z, 0, '#e8433a'); humo(b, r, x, T + .12, z, 2); person(b, x, z + .1, 2); busy.push({ x, z, r: .12 }); }
    gente(b, r, 24, () => { const x = PX + (r() - .5) * 1.3, z = PZ + (r() - .5) * 1.1; return hits(busy, x, z, -.03) ? null : [x, z]; });
    grove(b, r, busy, { step: .28, keep: .8, m: .08, test: (x, z) => !hits(busy, x, z, .05), plant: (x, z) => { if (r() < .72 && mancha(x, z) > .3) casaTeja(b, r, x, z, Math.atan2(PX - x, PZ - z)); else tree(b, x, T, z, 1.9, r, '#5f8a44'); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }
  // la cuera tamaulipeca colgada: la chamarra de gamuza clara, con los flecos abajo y en las mangas y los bordados rojos
  function cuera(b, x, y, z, a, s = 1) {
    const sn = Math.sin(a), c = Math.cos(a), R = E(0, a, 0), GAM = '#d8b888';
    b.shape('box', V(x, y - .09 * s, z), V(.09 * s, .1 * s, .012), C(GAM), { rot: R });
    for (const sd of [-1, 1]) b.shape('box', V(x + c * sd * .06 * s, y - .07 * s, z - sn * sd * .06 * s), V(.03 * s, .09 * s, .012), C(GAM), { rot: E(0, a, sd * .35) });
    for (let k = 0; k < 7; k++) b.shape('box', V(x + c * (-.04 + k * .013) * s, y - .15 * s, z - sn * (-.04 + k * .013) * s), V(.004, .03 * s, .004), C('#c8a070'));
    b.shape('box', V(x + sn * .007, y - .06 * s, z + c * .007), V(.07 * s, .012 * s, .002), C('#c8302a'), { rot: R }); b.shape('box', V(x + sn * .007, y - .1 * s, z + c * .007), V(.05 * s, .01 * s, .002), C('#2a6a3a'), { rot: R });
    b.shape('box', V(x, y - .03 * s, z), V(.004, .04 * s, .004), C('#5a3a22'));
  }

  // ===================== Cañón del Novillo =====================
  // El cañón manda: el río verde que corre por el fondo entre paredes de roca con su vegetación colgando, de pozas
  // claras; el puente colgante de tablas y cables que lo cruza de lado a lado con la gente; los que nadan y los
  // kayaks; las palmas y los sabinos en la orilla; arriba, el monte.
  function novillo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13400);
    const rio = z => Math.sin(z * .9 + .4) * .35;
    const W = cunas(FLOWER7, lado(FLOWER7, NOVILLO, (x, z) => Math.abs(x - rio(z)) < .5 ? 'water' : x > rio(z) ? 'grass' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => NOVILLO(k)), 13400, W.piso);
    const busy = [];
    for (let z = -2.6; z < 2.6; z += .12) { const x = rio(z); if (!inF(x, z, -.05)) continue; b.shape('box', V(x, YW + .003, z), V(.72, .004, .14), C(['#4a9a88', '#3a8a7a', '#5aa898'][Math.floor(r() * 3)]), { rot: E(0, -Math.atan(Math.cos(z * .9 + .4) * .315), 0) }); }
    for (const z of [-.9, .9]) { const x = rio(z); b.shape('cyl12', V(x, YW + .005, z), V(.25, .003, .2), C('#6ac8c0')); }
    busyLine(busy, rio(-2.6), -2.6, rio(2.6), 2.6, .4);
    // las paredes de roca con su vegetación colgando
    for (let z = -2.5; z < 2.5; z += .2) for (const sd of [-1, 1]) { const x = rio(z) + sd * (.5 + Math.abs(Math.sin(z * 2.4)) * .08); if (!inF(x, z, -.15)) continue; const h = .45 + Math.sin(z * 1.7 + sd) * .1 + r() * .06; b.shape('box', V(x + sd * .12, T - .02, z), V(.26, h + .02, .22), C(ROCA[Math.floor(r() * 4)]), { rot: E(0, (r() - .5) * .2, 0) }); b.shape('box', V(x + sd * .12, T + h, z), V(.25, .015, .21), C('#4f7a3a')); if (r() < .5) b.shape('box', V(x - sd * .015, T + h * .6, z), V(.012, h * .5, .14), C('#4f8a3a')); busy.push({ x: x + sd * .12, z, r: .16 }); }
    // el puente colgante de tablas y cables que cruza el cañón
    const PZ = .1, X0 = rio(PZ) - .75, X1 = rio(PZ) + .75, PY = T + .42;
    for (const x of [X0, X1]) for (const sd of [-1, 1]) b.shape('box', V(x, T + .3, PZ + sd * .06), V(.02, .26, .02), C('#6e5238'));
    for (let i = 0; i <= 16; i++) { const t = i / 16, x = X0 + (X1 - X0) * t, y = PY - Math.sin(t * Math.PI) * .12; b.shape('box', V(x, y, PZ), V(.09, .008, .11), C('#a88158')); }
    for (const sd of [-1, 1]) for (let i = 0; i < 16; i++) { const t0 = i / 16, t1 = (i + 1) / 16, P = t => [X0 + (X1 - X0) * t, PY + .1 - Math.sin(t * Math.PI) * .1, PZ + sd * .06]; const [x0, y0, z0] = P(t0), [x1, y1, z1] = P(t1); bar(b, V(x0, y0, z0), V(x1, y1, z1), .003, '#d8c8a0'); }
    for (let k = 0; k < 4; k++) { const t = .2 + k * .18; person(b, X0 + (X1 - X0) * t, PZ, k, PY - T - Math.sin(t * Math.PI) * .12); }
    // los que nadan en las pozas y los kayaks
    for (let i = 0; i < 8; i++) { const z = [-.9, .9][i % 2] + (r() - .5) * .3, x = rio(z) + (r() - .5) * .3; nadador(b, x, z, i % 3 === 0); }
    for (const z of [-1.8, 1.7]) { const x = rio(z); b.shape('box', V(x, YW + .004, z), V(.035, .02, .17), C(COLOR[Math.floor(r() * 6)]), { rot: E(0, -.3, 0) }); person(b, x, z, 2, YW - T); }
    // arriba, el monte con sus palmas y sabinos
    orilla(b, r, busy, (x, z) => Math.abs(x - rio(z)) > .78 && !hits(busy, x, z, .03), { at, keep: .7, y: T + .3 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Presa Vicente Guerrero =====================
  // El embalse manda: el agua enorme y quieta que llena el valle, con los troncos secos de los árboles que quedaron
  // dentro del agua; las lanchas de los pescadores de lobina con sus cañas; el muelle y las cabañas de los clubes
  // de pesca en la orilla del norte; las garzas y los cormoranes en los troncos; el monte bajo en la orilla.
  function presa7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13410);
    const orZ = x => -.9 - x * .2 + Math.sin(x * 1.3) * .12;
    const W = cunas(FLOWER7, lado(FLOWER7, PRESA, (x, z) => z > orZ(x) ? 'water' : 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => PRESA(k)), 13410, W.piso);
    const busy = [], agua = (x, z) => z > orZ(x) + .05;
    for (const [x, z] of puntos(.3, r)) if (agua(x, z) && r() < .55) b.shape('cyl6', V(x, YW + .003, z), V(.2, .003, .15), C(['#5a8aa0', '#4a7a94', '#6a9aac'][Math.floor(r() * 3)]));
    // los troncos secos dentro del agua con sus garzas y cormoranes
    for (let k = 0; k < 14; k++) { const x = -2 + r() * 4, z = orZ(x) + .3 + r() * 1.5; if (!agua(x, z) || !inF(x, z, .1)) continue; const h = .2 + r() * .2; b.shape('cyl6', V(x, YW - .02, z), V(.012, h, .012), C('#8a7a66')); for (let j = 0; j < 2; j++) bar(b, V(x, YW + h * .7, z), V(x + (r() - .5) * .14, YW + h + .05, z + (r() - .5) * .1), .005, '#8a7a66'); if (r() < .5) b.shape('oct1', V(x, YW + h + .02, z), V(.012, .014, .02), C(r() < .5 ? '#2a2a2e' : '#fbfaf6')); busy.push({ x, z, r: .08 }); }
    // las lanchas de los pescadores de lobina con sus cañas
    for (const [x, z, a] of [[-.9, .3, .4], [.3, .8, 1.2], [1.2, .1, 2.3], [-.4, 1.5, .9], [.9, 1.6, 1.8]]) { if (!agua(x, z) || !inF(x, z, .14) || hits(busy, x, z)) continue; lancha(b, x, YW + .012, z, a, ['#2a6a3a', '#5a6a7a', '#8a6a48'][Math.floor(r() * 3)], 2); for (const sd of [-1, 1]) bar(b, V(x + Math.cos(a) * sd * .02, YW + .07, z), V(x + Math.cos(a) * sd * .2, YW + .18, z - Math.sin(a) * sd * .1), .002, '#2a2a2a'); busy.push({ x, z, r: .15 }); }
    // el muelle y las cabañas de los clubes de pesca en la orilla
    for (let k = 0; k < 4; k++) { const x = -1.6 + k * 1.0, z = orZ(x) - .3; if (!inF(x, z, .15)) continue; b.shape('box', V(x, T, z), V(.28, .14, .2), C(['#a8805a', '#c8a070', '#e8dcc0', '#8a6a48'][k])); b.gable(x, T + .14, z, .31, .23, .08, C(k % 2 ? '#3a6a4a' : '#8a3a2a'), 0); b.shape('box', V(x, T, z + .14), V(.3, .02, .08), C('#a88158')); person(b, x + .08, z + .16, k);
      const mz = orZ(x); b.shape('box', V(x, YW + .04, mz + .2), V(.08, .015, .42), C('#a88158')); for (let t = 0; t < 3; t++) b.shape('cyl6', V(x + .035, YW - .02, mz + .05 + t * .14), V(.008, .07, .008), C('#6e5238')); busy.push({ x, z, r: .2 }); busyLine(busy, x, mz, x, mz + .42, .08); }
    // el monte bajo en la orilla
    orilla(b, r, busy, (x, z) => !agua(x, z) && !hits(busy, x, z, .03), { at: (x, z) => 'desert', keep: .65 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Rancho Nuevo =====================
  // Las tortugas lora mandan: la playa larga donde salen del mar las hembras a desovar, en fila, con sus huellas en
  // la arena; el corral grande de malla con las estacas de los nidos y su letrerito, los biólogos con sus cuatrimotos
  // y sus cubetas; las crías recién nacidas corriendo hacia el mar entre la gente que las cuida; el campamento de
  // palapa; las dunas con sus pastos.
  function ranchonuevo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13420);
    const orZ = x => .65 + Math.sin(x * .55) * .1;
    const dentro = (x, z) => z > orZ(x) + .05 ? 'sea' : z < -1.5 ? 'grass' : 'beach';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 13420, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', arena = (x, z) => at(x, z) === 'beach';
    pacifico(b, r, at);
    for (let k = 0; k < 2; k++) for (let x = -2.3; x < 2.3; x += .2) { const z = orZ(x) + .15 + k * .4; if (mar(x, z) && inF(x, z, .05)) foam(b, x, YW + .005, z, .14, Math.PI / 2); }
    // el corral grande de malla con las estacas de los nidos
    const CX = -.35, CZ = -.35, CW = 1.1, CD = .7;
    for (const [u, v, w, d] of [[0, -CD / 2, CW, .006], [0, CD / 2, CW, .006], [-CW / 2, 0, .006, CD], [CW / 2, 0, .006, CD]]) { b.shape('box', V(CX + u, YB + .04, CZ + v), V(w, .08, d), C('#d8dce0')); }
    for (let k = 0; k <= 10; k++) for (const v of [-CD / 2, CD / 2]) b.shape('box', V(CX - CW / 2 + k * CW / 10, YB, CZ + v), V(.01, .1, .01), C('#8a6a48'));
    for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) { const x = CX - CW / 2 + .1 + i * .15, z = CZ - CD / 2 + .1 + j * .16; b.shape('box', V(x, YB, z), V(.008, .06, .008), C('#a88158')); b.shape('box', V(x, YB + .06, z), V(.03, .02, .004), C(['#f2c230', '#fbfaf6', '#e8433a'][(i + j) % 3])); b.shape('cyl12', V(x, YB + .001, z + .03), V(.03, .004, .03), C('#d8c498')); }
    busy.push({ x: CX, z: CZ, r: .65 }, { x: CX - .35, z: CZ, r: .35 }, { x: CX + .35, z: CZ, r: .35 });
    // las hembras saliendo a desovar con sus huellas en la arena
    const lora = (x, z, a, s = 1.4) => { turtle(b, x, YB, z, a, s); for (let k = 1; k < 5; k++) for (const sd of [-1, 1]) b.shape('box', V(x - Math.sin(a) * k * .06 + Math.cos(a) * sd * .025, YB + .001, z - Math.cos(a) * k * .06 - Math.sin(a) * sd * .025), V(.012, .003, .02), C('#c8b088'), { rot: E(0, a, 0) }); };
    for (const [x, a] of [[.6, Math.PI], [1.0, Math.PI + .2], [1.4, Math.PI - .1], [-1.5, Math.PI]]) { const z = orZ(x) - .2; if (inF(x, z, .1)) lora(x, z, a); }
    // las crías corriendo al mar y la gente que las cuida
    for (let k = 0; k < 22; k++) { const x = .1 + r() * .9, z = orZ(x) - .4 + r() * .4; if (!arena(x, z) || hits(busy, x, z)) continue; turtle(b, x, YB, z, r() - .5, .45); }
    for (let k = 0; k < 6; k++) { const x = .05 + k * .18, z = orZ(.5) - .55; person(b, x, z, k, YB - T); }
    // los biólogos con sus cuatrimotos y sus cubetas, y el campamento de palapa
    const moto = (x, z, a, col) => { b.shape('box', V(x, YB + .025, z), V(.05, .03, .09), C(col), { rot: E(0, a, 0) }); for (const [u, v] of [[-.03, -.035], [.03, -.035], [-.03, .035], [.03, .035]]) b.shape('cyl12', V(x + Math.cos(a) * u + Math.sin(a) * v, YB + .015, z - Math.sin(a) * u + Math.cos(a) * v), V(.016, .012, .016), C('#2a2a2a'), { rot: E(0, a, Math.PI / 2) }); person(b, x, z, 4, YB - T + .03); };
    moto(1.3, -.3, -.4, '#2a6a3a'); moto(-1.4, .25, .9, '#c8302a');
    for (const [x, z] of [[.85, -.3], [.95, -.25]]) { b.shape('cyl12', V(x, YB, z), V(.02, .035, .02), C('#f2efe6')); person(b, x + .05, z, 2, YB - T); }
    { const x = .4, z = -1.2; for (const [dx, dz] of [[-.15, -.1], [.15, -.1], [-.15, .1], [.15, .1]]) b.shape('cyl6', V(x + dx, YB, z + dz), V(.01, .16, .01), C('#7a5a3a')); b.shape('cone6', V(x, YB + .16, z), V(.3, .1, .22), C('#c8a458')); b.shape('box', V(x, YB + .05, z), V(.2, .1, .1), C('#e8dcc0')); busy.push({ x, z, r: .22 }); }
    // las dunas con sus pastos
    for (const [x, z] of puntos(.22, r)) { if (!arena(x, z) || hits(busy, x, z) || z > orZ(x) - .7) continue; if (r() < .35) b.shape('ico1', V(x, YB - .02, z), V(.15, .06, .11), C('#e6d4a4')); if (r() < .4) for (let k = 0; k < 3; k++) b.shape('cone4', V(x + (k - 1) * .025, YB + .02, z), V(.008, .07, .008), C('#a8a860')); }
    orilla(b, r, busy, (x, z) => at(x, z) === 'grass' && !hits(busy, x, z, .03), { at, keep: .6 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Barra del Tordo =====================
  // La desembocadura manda: el río verde que llega del norte entre manglares y se abre al mar en la barra de arena,
  // con las escolleras de roca a los lados y el faro rayado en la punta; las lanchas de los pescadores entrando,
  // el muellecito y las palapas del pueblito de pescadores; las olas reventando en la barra.
  function tordo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13430);
    const orZ = x => .6 + Math.sin(x * .7) * .08;
    const rx = z => -.55 + (z + .3) * -.2; // el río baja del noroeste
    const rio = (x, z) => z < orZ(x) + .05 && Math.abs(x - rx(z)) < .34;
    const dentro = (x, z) => z > orZ(x) + .05 ? 'sea' : rio(x, z) ? 'water' : 'beach';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 3 || k === 4 ? 'water' : dentro(x, z) === 'sea' && k !== 5 ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, TORDO, W.piso), 13430, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', arena = (x, z) => at(x, z) === 'beach';
    pacifico(b, r, at);
    for (const [x, z] of puntos(.14, r)) if (rio(x, z) && inF(x, z, .02) && r() < .6) b.shape('cyl6', V(x, YW + .004, z), V(.12, .003, .1), C(['#5a9a80', '#4a8a72'][Math.floor(r() * 2)]));
    for (let k = 0; k < 3; k++) for (let x = -2.3; x < 2.3; x += .2) { const z = orZ(x) + .15 + k * .35; if (mar(x, z) && inF(x, z, .05)) foam(b, x, YW + .005, z, .14, Math.PI / 2); }
    // el manglar en las orillas del río
    for (const [x, z] of puntos(.2, r)) { if (rio(x, z) || !inF(x, z, .05) || z > orZ(x) - .3 || Math.abs(Math.abs(x - rx(z)) - .4) > .1 || hits(busy, x, z)) continue; mangrove(b, x, T, z, 1.4, r); if (r() < .2) garza(b, x + .05, T + .1, z, r() * 6); busy.push({ x, z, r: .1 }); }
    // las dos escolleras de roca en la boca y el faro rayado en la punta
    for (const sd of [-1, 1]) { const x0 = rx(orZ(0)) + sd * .38; for (let k = 0; k <= 10; k++) { const z = orZ(x0) - .1 + k * .08, x = x0 + sd * k * .01; if (!inF(x, z, .02)) continue; b.shape('box', V(x, YW - .02, z), V(.14, T - YW + .03, .1), C('#a8a49a')); if (k % 2) roca(b, r, x + sd * .08, z, .7); } busyLine(busy, x0, orZ(x0) - .1, x0 + sd * .1, orZ(x0) + .7, .1); }
    { const x = rx(orZ(0)) + .48, z = orZ(0) + .65; if (inF(x, z, .1)) faro(b, x, T + .02, z, .45); }
    // las lanchas de los pescadores entrando y el muellecito
    for (const [z, a] of [[orZ(0) + .4, Math.PI + .2], [-.2, Math.PI + .2], [-1.0, .2]]) { const x = rx(z) + (r() - .5) * .1; if (inF(x, z, .12)) lancha(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 6)], 2); }
    { const z = -.5, x = rx(z) + .32; for (let k = 0; k < 4; k++) b.shape('box', V(x + k * .1, YW + .04, z), V(.1, .015, .12), C('#a88158')); busy.push({ x: x + .15, z, r: .15 }); }
    // las palapas del pueblito de pescadores y la playa
    for (let k = 0; k < 5; k++) { const x = .4 + k * .4, z = orZ(x) - .55 - (k % 2) * .25; if (!inF(x, z, .15) || hits(busy, x, z)) continue; palapa(b, x, YB, z, 2.0); for (const sd of [-1, 1]) person(b, x + sd * .06, z + .03, Math.floor(r() * 6), YB - T); busy.push({ x, z, r: .15 }); }
    for (const [x, z] of puntos(.22, r)) { if (!arena(x, z) || hits(busy, x, z)) continue; if (r() < .12) lancha(b, x, YB + .012, z, r() * 6, COLOR[Math.floor(r() * 6)], 0), busy.push({ x, z, r: .14 }); else if (r() < .15) palm(b, x, YB, z, 1.3, r); else if (r() < .1) person(b, x, z, Math.floor(r() * 6), YB - T); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Casamata de Matamoros =====================
  // El fortín manda: la Casamata de ladrillo rojo, baja y maciza, con su torreón redondo almenado, sus muros con
  // troneras y el foso; los cañones de bronce frente a la puerta, el asta con la bandera; el museo adentro con sus
  // visitantes, el jardín de alrededor con sus palmas y bancas; la ciudad.
  function casamata7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13440);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, (x, z) => Math.hypot(x, z + .2) < 1.35 ? 'grass' : 'town')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 13440, W.piso);
    const busy = [];
    // el foso seco alrededor
    const FX = 0, FZ = -.3;
    for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283; b.shape('box', V(FX + Math.cos(a) * .82, T + .001, FZ + Math.sin(a) * .62), V(.24, .008, .1), C('#a89878'), { rot: E(0, -a + 1.57, 0) }); }
    // la Casamata: el cuerpo bajo de ladrillo con troneras, la puerta y el torreón redondo almenado
    b.shape('box', V(FX, T, FZ), V(1.0, .26, .6), C(LADRILLO[0])); b.shape('box', V(FX, T + .26, FZ), V(1.04, .03, .64), C(LADRILLO[3]));
    for (let k = 0; k < 11; k++) b.shape('box', V(FX - .5 + k * .1, T + .29, FZ + .3), V(.05, .05, .04), C(LADRILLO[1]));
    for (let k = 0; k < 11; k++) b.shape('box', V(FX - .5 + k * .1, T + .29, FZ - .3), V(.05, .05, .04), C(LADRILLO[1]));
    for (let k = 1; k < 5; k++) for (const v of [-1, 1]) b.shape('box', V(FX - .4 + k * .16, T + .12, FZ + v * .301), V(.025, .05, .004), C('#2a2420'));
    for (let y = .05; y < .26; y += .06) b.shape('box', V(FX, T + y, FZ + .302), V(1.0, .004, .002), C(LADRILLO[3]));
    b.shape('box', V(FX, T, FZ + .302), V(.12, .18, .004), C('#5a3a22')); b.shape('cyl12', V(FX, T + .18, FZ + .302), V(.06, .004, .06), C('#5a3a22'), { rot: E(Math.PI / 2, 0, 0) });
    const TX = FX - .4, TZ = FZ - .15; b.shape('cyl12', V(TX, T, TZ), V(.18, .48, .18), C(LADRILLO[2])); b.shape('cyl12', V(TX, T + .48, TZ), V(.2, .03, .2), C(LADRILLO[3]));
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; b.shape('box', V(TX + Math.cos(a) * .18, T + .51, TZ + Math.sin(a) * .18), V(.05, .06, .04), C(LADRILLO[1]), { rot: E(0, -a, 0) }); }
    for (let k = 0; k < 3; k++) { const a = .8 + k * .8; b.shape('box', V(TX + Math.cos(a) * .181, T + .3, TZ + Math.sin(a) * .181), V(.004, .06, .025), C('#2a2420'), { rot: E(0, -a, 0) }); }
    busy.push({ x: FX, z: FZ, r: .62 }, { x: TX, z: TZ, r: .22 });
    // los cañones de bronce frente a la puerta y el asta con la bandera
    for (const sd of [-1, 1]) canon(b, FX + sd * .25, T, FZ + .5, 0);
    { const x = FX + .4, z = FZ + .55; b.shape('box', V(x, T, z), V(.008, .6, .008), C('#d8d8d0')); b.shape('box', V(x + .07, T + .54, z), V(.04, .08, .004), C('#2a7a4a')); b.shape('box', V(x + .11, T + .54, z), V(.04, .08, .004), C('#fbfaf6')); b.shape('box', V(x + .15, T + .54, z), V(.04, .08, .004), C('#c8302a')); busy.push({ x, z, r: .08 }); }
    // el jardín de alrededor con sus palmas, bancas y los visitantes
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 + .3, x = FX + Math.cos(a) * 1.1, z = FZ + Math.sin(a) * .9; if (!inF(x, z, .1)) continue; if (k % 2) palm(b, x, T, z, 1.7, r, false); else banca(b, x, z, -a + 1.57); busy.push({ x, z, r: .08 }); }
    gente(b, r, 22, () => { const a = r() * 6.283, d = .75 + r() * .35, x = FX + Math.cos(a) * d, z = FZ + Math.sin(a) * d * .85; return hits(busy, x, z, -.02) ? null : [x, z]; });
    for (let k = 0; k < 4; k++) person(b, FX - .1 + k * .08, FZ + .4, k);
    // la ciudad alrededor
    for (const [x, z, a] of [[-1.5, .9, Math.PI / 2], [1.5, .9, -Math.PI / 2], [-.6, 1.6, Math.PI], [.6, 1.6, Math.PI], [1.45, -1.2, 0], [-1.45, -1.2, 0]]) { if (!inF(x, z, .2) || hits(busy, x, z, -.12)) continue; balcones(b, r, x, z, a, { w: .4, p: 2 }); busy.push({ x, z, r: .24 }); }
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Taller de cueras (rincón de 3) =====================
  // Las cueras mandan: el taller con las chamarras tamaulipecas de gamuza clara colgadas en fila, con sus flecos y
  // sus bordados rojos y verdes; el maniquí con la cuera puesta, la mesa del artesano cortando la piel, las pieles
  // extendidas y los rollos; los clientes probándosela; el tendero con su sombrero.
  function cueras3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13500);
    const W = cunas(T3, lado(T3, TP, () => 'town')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 13500, W.piso);
    const busy = [];
    // el taller: la galera abierta con el tubo de donde cuelgan las cueras
    const TX = .45, TZ = .45;
    b.shape('box', V(TX, T, TZ - .2), V(.9, .32, .06), C('#e8dcc0')); b.gable(TX, T + .32, TZ, .96, .5, .1, C('#b5553a'), 0);
    for (const sd of [-1, 1]) b.shape('box', V(TX + sd * .44, T, TZ + .2), V(.025, .32, .025), C('#7a5a3a'));
    b.shape('box', V(TX, T + .27, TZ - .1), V(.8, .008, .008), C('#5a3a22'));
    for (let k = 0; k < 7; k++) cuera(b, TX - .33 + k * .11, T + .27, TZ - .1, 0, 1);
    // el maniquí con la cuera puesta y la mesa del artesano cortando la piel
    { const x = TX + .3, z = TZ + .3; b.shape('cyl6', V(x, T, z), V(.008, .1, .008), C('#5a5a5a')); cuera(b, x, T + .22, z, 0, 1.1); b.shape('oct1', V(x, T + .24, z), V(.02, .022, .02), C('#d8c8b0')); busy.push({ x, z, r: .1 }); }
    { const x = TX - .15, z = TZ + .35; b.shape('box', V(x, T, z), V(.36, .08, .18), C('#8a6a48')); b.shape('box', V(x - .04, T + .081, z), V(.2, .003, .12), C('#d8b888')); b.shape('box', V(x + .1, T + .085, z), V(.05, .006, .03), C('#c8c8c0')); person(b, x, z + .12, 3); b.shape('cyl12', V(x, T + .062, z + .12), V(.03, .006, .03), C('#e8dcb8')); busy.push({ x, z, r: .2 }); }
    busy.push({ x: TX, z: TZ, r: .45 });
    // las pieles extendidas y los rollos; los clientes
    for (let k = 0; k < 2; k++) { const x = 1.2 + k * .2, z = .9 + k * .15; b.shape('box', V(x, T + .08, z), V(.004, .16, .14), C('#c8a070')); for (const sd of [-1, 1]) b.shape('box', V(x, T, z + sd * .08), V(.01, .2, .01), C('#7a5a3a')); busy.push({ x, z, r: .1 }); }
    for (let k = 0; k < 4; k++) b.shape('cyl12', V(.2 + k * .07, T + .02, 1.15), V(.025, .1, .025), C(['#d8b888', '#c8a070', '#a87850', '#e8c898'][k]), { rot: E(0, 0, Math.PI / 2) });
    for (const [x, z, i] of [[.6, 1.2, 1], [.75, 1.3, 4], [.3, 1.5, 2]]) person(b, x, z, i);
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Jaiberos (rincón de 3) =====================
  // Las trampas mandan: el muelle de tablas en la laguna con las trampas de jaiba de alambre apiladas y otras
  // metidas en el agua con su boya; las cubetas llenas de jaibas azules, los pescadores sacándolas, la lancha;
  // los pelícanos esperando su parte y el puestito de la orilla.
  function jaiba3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13510);
    const OWN = [0, 1, 2, 3, 4, 5].map(JAIBA);
    const W = cunas(T3, lado(T3, JAIBA, (x, z) => z < .25 && x > .3 ? 'town' : z < .4 ? 'grass' : 'water')), at = W.at;
    floorBlend(g, T3, out3(nb, OWN), 13510, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    estero(b, r, at, puntos3);
    const trampa = (x, y, z, a) => { b.shape('box', V(x, y, z), V(.06, .04, .06), C('#8a9aa0'), { rot: E(0, a, 0) }); b.shape('box', V(x, y + .041, z), V(.062, .004, .062), C('#6a7a80'), { rot: E(0, a, 0) }); };
    // el muelle de tablas con las trampas apiladas
    const M0 = [.2, .4], M1 = [.6, 1.6], ang = Math.atan2(M1[0] - M0[0], M1[1] - M0[1]);
    b.shape('box', V((M0[0] + M1[0]) / 2, YW + .05, (M0[1] + M1[1]) / 2), V(.2, .015, Math.hypot(M1[0] - M0[0], M1[1] - M0[1])), C('#a88158'), { rot: E(0, ang, 0) });
    for (let t = 0; t <= 1.001; t += .2) for (const sd of [-1, 1]) b.shape('cyl6', V(M0[0] + (M1[0] - M0[0]) * t + Math.cos(ang) * sd * .09, YW - .03, M0[1] + (M1[1] - M0[1]) * t - Math.sin(ang) * sd * .09), V(.01, .1, .01), C('#6e5238'));
    for (let k = 0; k < 6; k++) { const t = .2 + (k % 3) * .1; trampa(M0[0] + (M1[0] - M0[0]) * t - .04, YW + .065 + Math.floor(k / 3) * .042, M0[1] + (M1[1] - M0[1]) * t, ang); }
    busyLine(busy, ...M0, ...M1, .14);
    // las cubetas con las jaibas azules y los pescadores sacándolas
    for (let k = 0; k < 3; k++) { const t = .55 + k * .1, x = M0[0] + (M1[0] - M0[0]) * t + .05, z = M0[1] + (M1[1] - M0[1]) * t; b.shape('cyl12', V(x, YW + .065, z), V(.025, .04, .025), C('#f2efe6')); for (let j = 0; j < 3; j++) b.shape('oct1', V(x + (j - 1) * .012, YW + .105, z), V(.012, .006, .01), C('#3a6ab0')); }
    for (let k = 0; k < 3; k++) { const t = .5 + k * .18; person(b, M0[0] + (M1[0] - M0[0]) * t - .05, M0[1] + (M1[1] - M0[1]) * t, k + 2, YW - T + .06); }
    // las trampas metidas en el agua con su boya, la lancha y los pelícanos
    for (let k = 0; k < 7; k++) { const x = -.2 + r() * 1.6, z = .8 + r() * 1.3; if (!agua(x, z) || !inT3(x, z, .08) || hits(busy, x, z)) continue; b.shape('oct1', V(x, YW + .01, z), V(.018, .018, .018), C(k % 2 ? '#f07a1a' : '#fbfaf6')); bar(b, V(x, YW, z), V(x, YW - .03, z), .002, '#3a3a3a'); }
    { const x = 1.2, z = 1.4; if (agua(x, z)) { lancha(b, x, YW + .012, z, .6, '#2fa3d9', 1); trampa(x - .02, YW + .02, z + .04, .6); } }
    for (let k = 0; k < 4; k++) { const t = .85 + k * .04; pelicano(b, M0[0] + (M1[0] - M0[0]) * t + .1, YW + .06, M0[1] + (M1[1] - M0[1]) * t, ang); }
    // el puestito de la orilla
    { const x = .95, z = .2; stall(b, x, z, 0, '#2fa3d9'); for (let k = 0; k < 4; k++) b.shape('oct1', V(x - .03 + k * .02, T + .06, z), V(.012, .006, .01), C('#d8502a')); person(b, x, z + .1, 3); busy.push({ x, z, r: .12 }); }
    orilla3(b, r, busy, (x, z) => !agua(x, z) && !hits(busy, x, z, .04), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Campos de sorgo (rincón de 3) =====================
  // Las espigas mandan: los surcos de sorgo con sus panojas rojizas y cafés, parejos hasta el horizonte; la
  // trilladora roja cosechando con su tolva, el camión recibiendo el grano; los silos altos de lámina con su
  // escalera y la bodega.
  function sorgo3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13520);
    const W = cunas(T3, lado(T3, CAMPO, () => 'field')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(CAMPO)), 13520, W.piso);
    const busy = [];
    // los silos altos de lámina y la bodega
    for (let k = 0; k < 3; k++) { const x = .05 + k * .2, z = .3; b.shape('cyl12', V(x, T, z), V(.085, .45, .085), C('#c8ccd0')); b.shape('cone8', V(x, T + .45, z), V(.09, .07, .09), C('#a8aeb4')); for (let j = 1; j < 4; j++) b.shape('cyl12', V(x, T + j * .11, z), V(.087, .008, .087), C('#a8aeb4')); busy.push({ x, z, r: .1 }); }
    b.shape('box', V(.05, T, .3), V(.006, .5, .006), C('#5a5a5a')); bar(b, V(.45, T + .48, .3), V(.7, T + .1, .45), .012, '#a8aeb4');
    { const x = .8, z = .2; b.shape('box', V(x, T, z), V(.3, .18, .2), C('#a8a49a')); b.gable(x, T + .18, z, .33, .23, .07, C('#8a8478'), 0); busy.push({ x, z, r: .2 }); }
    // la trilladora roja cosechando y el camión recibiendo el grano
    { const x = .55, z = 1.25, a = .3; b.shape('box', V(x, T + .05, z), V(.14, .1, .2), C('#c8302a'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.sin(a) * .03, T + .15, z + Math.cos(a) * .03), V(.08, .07, .07), C('#c8dce4'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.sin(a) * .15, T + .02, z + Math.cos(a) * .15), V(.3, .04, .06), C('#e8c030'), { rot: E(0, a, 0) }); for (const sd of [-1, 1]) b.shape('cyl12', V(x + Math.cos(a) * sd * .07, T + .04, z - Math.sin(a) * sd * .07), V(.045, .015, .045), C('#2a2a2a'), { rot: E(0, a, Math.PI / 2) }); bar(b, V(x - Math.cos(a) * .05, T + .16, z), V(x - Math.cos(a) * .2, T + .2, z + .05), .01, '#c8302a'); busy.push({ x, z, r: .2 }); }
    { const x = .3, z = 1.35, a = .3; b.shape('box', V(x, T + .05, z), V(.11, .08, .24), C('#5a6a7a'), { rot: E(0, a, 0) }); b.shape('box', V(x, T + .095, z), V(.1, .01, .22), C('#a8482e'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.sin(a) * .15, T + .05, z + Math.cos(a) * .15), V(.1, .09, .07), C('#fbfaf6'), { rot: E(0, a, 0) }); busy.push({ x, z, r: .16 }); }
    // los surcos de sorgo con sus panojas rojizas
    for (const [x, z] of puntos3(.14, r)) { if (hits(busy, x, z, .02) || !inT3(x, z, .03)) continue; const rz = z - x * .3; if (Math.abs(rz * 6 % 1) > .6) continue; b.shape('box', V(x, T, z), V(.008, .12, .008), C('#8a9a4a')); b.shape('ico0', V(x, T + .13, z), V(.018, .025, .018), C(['#a8482e', '#b8582e', '#8a3a22', '#c8743a'][Math.floor(r() * 4)])); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Rancho cinegético (rincón de 3) =====================
  // Los venados mandan: los venados cola blanca en el monte de mezquites, uno con su cornamenta grande, otros
  // tomando agua en el bebedero de concreto; la torre de observación de madera en zancos, el comedero, la cerca alta;
  // el monte de nopales, magueyes y huizaches alrededor.
  function venados3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13530);
    const W = cunas(T3, lado(T3, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(DESIERTO)), 13530, W.piso);
    const busy = [];
    const venado = (x, z, a, cuernos = false) => { const s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x, T + .06, z), V(.035, .035, .09), C('#a87a4a'), { rot: E(0, a, 0) }); for (const [u, v] of [[-.012, -.035], [.012, -.035], [-.012, .035], [.012, .035]]) b.shape('box', V(x + c * u + s * v, T, z - s * u + c * v), V(.007, .065, .007), C('#7a5a3a')); b.shape('box', V(x + s * .06, T + .1, z + c * .06), V(.018, .04, .022), C('#a87a4a'), { rot: E(.4, a, 0) }); b.shape('box', V(x - s * .05, T + .075, z - c * .05), V(.014, .02, .006), C('#fbfaf6')); if (cuernos) for (const sd of [-1, 1]) { bar(b, V(x + s * .06 + c * sd * .008, T + .13, z + c * .06 - s * sd * .008), V(x + s * .05 + c * sd * .04, T + .19, z + c * .05 - s * sd * .04), .004, '#c8b090'); bar(b, V(x + s * .055 + c * sd * .025, T + .16, z + c * .055 - s * sd * .025), V(x + s * .08 + c * sd * .03, T + .19, z + c * .08 - s * sd * .03), .003, '#c8b090'); } };
    // el bebedero con los venados tomando agua y el macho de la cornamenta
    const BX = .5, BZ = .85; b.shape('box', V(BX, T, BZ), V(.3, .05, .12), C('#a8a49a')); b.shape('box', V(BX, T + .002, BZ), V(.26, .05, .08), C('#6aa0a0'));
    for (const [x, z, a] of [[BX - .1, BZ + .12, Math.PI], [BX + .08, BZ + .13, Math.PI + .2], [BX, BZ - .13, 0]]) venado(x, z, a);
    venado(.95, .55, -.8, true); venado(.2, 1.4, 2.4); venado(.75, 1.5, 1.2);
    busy.push({ x: BX, z: BZ, r: .22 });
    // la torre de observación en zancos, el comedero y la cerca alta
    { const x = .1, z = .4; for (const [dx, dz] of [[-.05, -.05], [.05, -.05], [-.05, .05], [.05, .05]]) b.shape('box', V(x + dx, T, z + dz), V(.012, .32, .012), C('#7a5a3a')); b.shape('box', V(x, T + .32, z), V(.14, .1, .14), C('#8a6a48')); b.shape('box', V(x, T + .35, z + .071), V(.1, .03, .004), C('#2a2420')); b.shape('box', V(x, T + .42, z), V(.16, .01, .16), C('#5a5a5a')); bar(b, V(x + .07, T, z + .1), V(x + .05, T + .32, z + .05), .005, '#7a5a3a'); busy.push({ x, z, r: .12 }); }
    { const x = 1.25, z = 1.0; b.shape('cyl12', V(x, T + .1, z), V(.04, .1, .04), C('#5a6a5a')); for (let k = 0; k < 3; k++) bar(b, V(x, T + .1, z), V(x + Math.cos(k * 2.1) * .06, T, z + Math.sin(k * 2.1) * .06), .004, '#5a5a5a'); busy.push({ x, z, r: .08 }); }
    for (let k = 0; k < 9; k++) { const x = -.35 + k * .22, z = 1.95 - k * .14; if (!inT3(x, z, .03)) continue; b.shape('box', V(x, T, z), V(.01, .14, .01), C('#7a5a3a')); if (k < 8) b.shape('box', V(x + .11, T + .07, z - .07), V(.22, .12, .002), C('#b8bcc0'), { rot: E(0, Math.atan2(.14, .22), 0) }); }
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .65 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Torta de la barda (rincón de 3) =====================
  // La barda manda: el puesto junto a la barda pintada de colores con el letrero, el tortero armando las tortas
  // gigantes de muchos pisos (jamón, queso, chicharrón, frijoles, aguacate) en la tabla; la fila larga de gente
  // esperando, los que comen parados; los refrescos en la hielera.
  function torta3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13540);
    const W = cunas(T3, lado(T3, TP, () => 'town')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 13540, W.piso);
    const busy = [];
    // la barda pintada de colores con su letrero
    const BZ = .3, BX0 = -.4, BX1 = 1.35;
    b.shape('box', V((BX0 + BX1) / 2, T, BZ), V(BX1 - BX0, .3, .06), C('#f2ede2'));
    for (let k = 0; k < 7; k++) b.shape('box', V(BX0 + .12 + k * .24, T + .04 + (k % 2) * .05, BZ + .032), V(.2, .16, .004), C(COLOR[k % 7]));
    b.shape('box', V(.45, T + .24, BZ + .033), V(.6, .06, .004), C('#c8302a')); b.shape('box', V(.45, T + .24, BZ + .035), V(.5, .02, .002), C('#fbfaf6'));
    busyLine(busy, BX0, BZ, BX1, BZ, .08);
    // el puesto con la tabla y las tortas gigantes de muchos pisos
    const PX = .3, PZ = .55; b.shape('box', V(PX, T, PZ), V(.45, .09, .16), C('#a88158')); for (const [dx, dz] of [[-.2, -.08], [.2, -.08], [-.2, .08], [.2, .08]]) b.shape('box', V(PX + dx, T, PZ + dz), V(.008, .26, .008), C('#d8d0c0')); b.shape('box', V(PX, T + .26, PZ), V(.5, .008, .22), C('#2a6ab8'));
    const torta = (x, z, s = 1) => { const capas = ['#e8b060', '#f2e6c0', '#f2a0a0', '#f2d060', '#c8603a', '#6a3a22', '#7ab04a', '#e8b060']; for (let k = 0; k < capas.length; k++) b.shape('cyl12', V(x, T + .09 + k * .012 * s, z), V(.04 * s, .012 * s, .03 * s), C(capas[k])); b.shape('ico1', V(x, T + .09 + capas.length * .012 * s, z), V(.04 * s, .02 * s, .03 * s), C('#e8b060')); };
    for (let k = 0; k < 4; k++) torta(PX - .15 + k * .1, PZ, 1.2);
    person(b, PX, PZ - .12, 3); b.shape('cyl12', V(PX, T + .062, PZ - .12), V(.022, .015, .022), C('#fbfaf6'));
    busy.push({ x: PX, z: PZ, r: .26 });
    // la fila larga de gente y los que comen parados; los refrescos en la hielera
    for (let k = 0; k < 9; k++) person(b, PX + .2 + k * .09, PZ + .22 + k * .05, k);
    for (const [x, z] of [[.0, 1.1], [.15, 1.25], [.85, 1.3], [-.1, .85]]) { if (!inT3(x, z, .08)) continue; person(b, x, z, Math.floor(r() * 6)); b.shape('cyl12', V(x + .02, T + .035, z + .01), V(.012, .01, .009), C('#e8b060')); }
    { const x = 1.0, z = .55; b.shape('box', V(x, T, z), V(.12, .08, .08), C('#c8302a')); b.shape('box', V(x, T + .08, z), V(.12, .01, .08), C('#fbfaf6')); for (let k = 0; k < 4; k++) b.shape('cyl6', V(x - .04 + k * .027, T + .09, z), V(.008, .03, .008), C(['#3a2a22', '#e8a030', '#5aa848', '#3a2a22'][k])); busy.push({ x, z, r: .08 }); }
    busyLine(busy, PX + .2, PZ + .22, PX + .9, PZ + .62, .07);
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05) && z > .45, { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Balancines del petróleo (rincón de 3) =====================
  // Los balancines mandan: las bombas de cabeza de caballo cabeceando en el campo (se mueven), con su contrapeso y
  // su motor; los tanques de almacenamiento redondos, la tubería que corre por el suelo con sus válvulas, la torre de
  // perforación vieja; la camioneta de la compañía y los trabajadores de casco; el monte seco alrededor.
  function balancines3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13550);
    const W = cunas(T3, lado(T3, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(DESIERTO)), 13550, W.piso);
    const busy = [];
    // la base de cada balancín: el poste en A, el motor y el contrapeso (el brazo con la cabeza se mueve aparte)
    const POS = [[.15, .45, .2], [.95, .75, -.3], [.4, 1.45, .5]], H = .26;
    for (const [x, z, a] of POS) { b.shape('box', V(x, T, z), V(.08, .02, .36), C('#8a8478'), { rot: E(0, a, 0) }); for (const sd of [-1, 1]) bar(b, V(x + Math.cos(a) * sd * .04, T, z - Math.sin(a) * sd * .04), V(x, T + H, z), .01, '#3a3a3a'); b.shape('box', V(x - Math.sin(a) * .13, T, z - Math.cos(a) * .13), V(.06, .06, .06), C('#5a6a7a'), { rot: E(0, a, 0) }); b.shape('cyl6', V(x + Math.sin(a) * .16, T, z + Math.cos(a) * .16), V(.008, .06, .008), C('#5a5a5a')); busy.push({ x, z, r: .2 }); }
    // los tanques de almacenamiento, la tubería con sus válvulas y la torre vieja
    for (const [x, z] of [[1.05, .2], [1.35, .35]]) { b.shape('cyl12', V(x, T, z), V(.13, .18, .13), C('#e8e4da')); b.shape('cyl12', V(x, T + .18, z), V(.135, .01, .135), C('#c8c4ba')); b.shape('box', V(x, T + .06, z + .131), V(.06, .03, .004), C('#c8302a')); busy.push({ x, z, r: .15 }); }
    for (const [x0, z0, x1, z1] of [[.15, .45, 1.05, .2], [.95, .75, 1.05, .2], [.4, 1.45, .95, .75]]) { bar(b, V(x0, T + .015, z0), V(x1, T + .015, z1), .008, '#8a8a8a'); b.shape('box', V((x0 + x1) / 2, T + .015, (z0 + z1) / 2), V(.025, .04, .025), C('#c8302a')); }
    { const x = -.15, z = 1.2; for (const [dx, dz] of [[-.07, -.07], [.07, -.07], [-.07, .07], [.07, .07]]) bar(b, V(x + dx, T, z + dz), V(x, T + .55, z), .006, '#6a6460'); for (let k = 1; k < 4; k++) b.shape('box', V(x, T + k * .13, z), V(.14 - k * .03, .005, .14 - k * .03), C('#6a6460')); busy.push({ x, z, r: .1 }); }
    // la camioneta de la compañía y los trabajadores de casco
    { const x = .75, z = 1.25, a = .4; b.shape('box', V(x, T + .02, z), V(.07, .035, .16), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.sin(a) * .03, T + .055, z + Math.cos(a) * .03), V(.066, .035, .06), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('box', V(x, T + .04, z), V(.072, .012, .162), C('#2a7a4a'), { rot: E(0, a, 0) }); busy.push({ x, z, r: .12 }); }
    for (const [x, z, i] of [[.3, .7, 4], [1.15, .55, 2], [.55, 1.15, 3]]) { person(b, x, z, i); b.shape('cyl12', V(x, T + .062, z), V(.014, .01, .014), C('#f2c230')); }
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .5 });
    g.add(mesh(b));
    // los brazos con la cabeza de caballo cabeceando
    const brazos = POS.map(([x, z, a]) => { const bb = new Builder(); bb.shape('box', V(0, 0, 0), V(.03, .03, .34), C('#3a3a3a')); bb.shape('box', V(0, -.02, .19), V(.04, .1, .05), C('#2a2a2a'), { rot: E(.3, 0, 0) }); bb.shape('box', V(0, -.06, -.15), V(.06, .05, .05), C('#c8302a')); const m = mesh(bb); m.position.set(x, T + H + .015, z); m.rotation.y = a; g.add(m); return m; });
    g.userData.update = t => { brazos.forEach((m, k) => { m.rotation.x = Math.sin(t * 1.4 + k * 1.7) * .32; }); };
    g.userData.update(0);
    return g;
  }

  return {
    tamps_cielo7: { name: 'Reserva El Cielo · 7', cells: FLOWER7, make: cielo7 },
    tamps_miramar7: { name: 'Playa Miramar · 7', cells: FLOWER7, make: miramar7 },
    tamps_catedral7: { name: 'Catedral de Tampico · 7', cells: FLOWER7, make: catedral7 },
    tamps_libertad7: { name: 'Plaza de la Libertad · 7', cells: FLOWER7, make: libertad7 },
    tamps_puente7: { name: 'Puente Tampico · 7', cells: FLOWER7, make: puente7 },
    tamps_montezuma7: { name: 'Balcón de Montezuma · 7', cells: FLOWER7, make: montezuma7 },
    tamps_lagunamadre7: { name: 'Laguna Madre · 7', cells: FLOWER7, make: lagunamadre7 },
    tamps_bagdad7: { name: 'Playa Bagdad · 7', cells: FLOWER7, make: bagdad7 },
    tamps_mier7: { name: 'Ciudad Mier · 7', cells: FLOWER7, make: mier7 },
    tamps_tula7: { name: 'Tula, Tamaulipas · 7', cells: FLOWER7, make: tula7 },
    tamps_novillo7: { name: 'Cañón del Novillo · 7', cells: FLOWER7, make: novillo7 },
    tamps_presa7: { name: 'Presa Vicente Guerrero · 7', cells: FLOWER7, make: presa7 },
    tamps_ranchonuevo7: { name: 'Rancho Nuevo · 7', cells: FLOWER7, make: ranchonuevo7 },
    tamps_tordo7: { name: 'Barra del Tordo · 7', cells: FLOWER7, make: tordo7 },
    tamps_casamata7: { name: 'Casamata de Matamoros · 7', cells: FLOWER7, make: casamata7 },
    tamps_cueras3: { name: 'Taller de cueras · 3', cells: T3, make: cueras3 },
    tamps_jaiba3: { name: 'Jaiberos · 3', cells: T3, make: jaiba3 },
    tamps_sorgo3: { name: 'Campos de sorgo · 3', cells: T3, make: sorgo3 },
    tamps_venados3: { name: 'Rancho cinegético · 3', cells: T3, make: venados3 },
    tamps_torta3: { name: 'Torta de la barda · 3', cells: T3, make: torta3 },
    tamps_balancines3: { name: 'Balancines del petróleo · 3', cells: T3, make: balancines3 },
  };
}
