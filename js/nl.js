// Un solo archivo por estado (5 dic): aquí están todas las joyas y rincones de Nuevo León, hechos a mano (joyas de
// 7, rincones de 3; ids de estados-piezas.js con su huella: nl_silla7, nl_cabrito3…). Monterrey entre montañas: el
// Cerro de la Silla, la Macroplaza con el Faro del Comercio, la Fundidora, el Barrio Antiguo de sillar y el Paseo
// Santa Lucía; la sierra con sus cascadas, grutas, cañones y paredes de escalada; el rancho norteño, el cabrito y
// la carne asada. El monumento manda, con espacio abierto y gente; la pieza va llena pero sin relleno diminuto y
// apretado (la tinta solo marca siluetas); orillas que no se notan. Herramientas comunes en mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, nopal, cow, foam } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste (los tramos de engine.js)
const SIDE = (...t) => k => t[k];
const TP = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const MONTE = SIDE('grass', 'forest', 'grass', 'forest', 'grass', 'grass');
const BOSQUE = SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass');
const MATACANES = SIDE('grass', 'water', 'forest', 'grass', 'water', 'forest');
const PRESA = SIDE('water', 'water', 'water', 'water', 'forest', 'grass');
const RANCHO = SIDE('desert', 'desert', 'grass', 'desert', 'desert', 'field');
const SILLAR = ['#e8dcc0', '#ddd0b2', '#f0e6cc', '#d4c6a6']; // el sillar de las casas viejas de Monterrey
const ROCA = ['#9a958c', '#8a857c', '#a8a298', '#7e796f'];
const CALIZA = ['#cfc6b4', '#c2b8a4', '#d8d0c0', '#b8ae9a'];
const OSCURO = '#3a2e26', ACERO = '#6a6460', OXIDO = ['#8a5a3a', '#7a4a32', '#9a6a46'];
const COLOR = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#e84a8a', '#9b59b6', '#fbf6ec'];
const VIDRIO = ['#8fb4c8', '#7fa4bc', '#a0c0d0', '#6f94ac'];

export function nlPiezas(K) {
  const { T, mesh, floorBlend, person, strip, parkTree } = K;
  const { inF, hits, outerOf, grove, busyLine, humo, banca, iglesia, kiosko, fuente, stall, arcos, globero, T3, inT3, out3, fill3, gente,
    cunas, puntos, YW, mancha, ondula, lado, lancha, garza, organo, mezquite, maguey, estero, roca, casaTeja } = manoKit(K);

  // ---------- reusables de Nuevo León ----------
  // lo que crece en la orilla según el terreno (el monte norteño: encinos, pinos, mezquites, magueyes, nopales)
  const planta = (b, r, busy, at, yy) => (x, z) => {
    const y = typeof yy === 'function' ? yy(x, z) : yy, t = at ? at(x, z) : 'grass';
    if (t === 'desert') { const u = r(); if (u < .3) mezquite(b, r, x, z, 1.3, y); else if (u < .5) maguey(b, x, z, 1.3, y); else if (u < .7) nopal(b, x, y, z, 1.2, r); else if (u < .82) organo(b, r, x, z, 1.1, y); else return; }
    else if (t === 'forest') { if (r() < .55) fir(b, x, y, z, 1.4 + r() * .4, r); else tree(b, x, y, z, 1.9 + r() * .4, r, ['#5a7a40', '#647f44', '#4f6f3a'][Math.floor(r() * 3)]); }
    else if (t === 'field') { if (r() < .4) mezquite(b, r, x, z, 1.2, y); else return; }
    else if (t === 'water') return;
    else if (t === 'town') { if (r() < .5) casaSillar(b, r, x, z, Math.atan2(-x, -z), { y }); else tree(b, x, y, z, 1.8, r, '#5f8a44'); }
    else { if (r() < .45) tree(b, x, y, z, 1.8, r, '#6a8a48'); else if (r() < .3) mezquite(b, r, x, z, 1.2, y); else return; }
    busy.push({ x, z, r: .11 });
  };
  const orilla = (b, r, busy, test, { at = null, keep = .6, y = T, m = .05, step = .26 } = {}) => grove(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const orilla3 = (b, r, busy, test, { at = null, keep = .6, y = T, m = .06, step = .26 } = {}) => fill3(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inT3(x, z, .35) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const loma = LOM => (x, z) => { let m = 0; for (const [lx, lz, rx, rz, h] of LOM) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
  const lomas = (b, LOM) => { for (const [x, z, rx, rz, h, col] of LOM) b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C(col)); return loma(LOM); };
  // pico de montaña en capas (como los volcanes): capas que van del verde a la roca gris; devuelve su altura en (x, z)
  const pico = (b, x, z, R, n, dh, { sq = .8, cols = null, y0 = T - .02 } = {}) => {
    const CO = cols || ['#6f8a48', '#748a4c', '#7e8a58', '#8a8a6a', '#8e8a80', '#8a857c', '#807b72', '#787369', '#706b62'];
    const RI = i => R * (1 - i / n * .8);
    for (let i = 0; i < n; i++) b.shape('cyl12', V(x, y0 + i * dh, z), V(RI(i), dh + .02, RI(i) * sq), C(CO[Math.min(CO.length - 1, Math.round(i / Math.max(1, n - 1) * (CO.length - 1)))]));
    return (px, pz) => { const d = Math.hypot(px - x, (pz - z) / sq); let k = 0; for (let i = 0; i < n; i++) if (RI(i) > d) k = i + 1; return k ? y0 - T + k * dh : 0; };
  };
  // casa de sillar de Monterrey: muros de bloque claro, pretil, portón de madera alto y ventanas con reja (mira hacia a)
  const casaSillar = (b, r, x, z, a, { w = .24, d = .18, h = .18, y = T, col = null } = {}) => {
    const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0), cl = col || SILLAR[Math.floor(r() * 4)], f = d / 2 + .003;
    b.shape('box', V(x, y - .02, z), V(w, h + .02, d), C(cl), { rot: R }); b.shape('box', V(x, y + h, z), V(w + .012, .03, d + .012), C(SILLAR[3]), { rot: R });
    b.shape('box', V(x + s * f - c * w * .22, y, z + c * f + s * w * .22), V(.06, .13, .004), C('#6a4428'), { rot: R });
    b.shape('box', V(x + s * f + c * w * .2, y + .05, z + c * f - s * w * .2), V(.05, .08, .004), C('#2a2e36'), { rot: R });
  };
  // edificio moderno de la ciudad: bloque con franjas de ventanas (mira hacia a)
  const edificio = (b, r, x, z, w, d, h, a = 0, col = null) => {
    const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0), cl = col || ['#d8d4cc', '#c8c4bc', '#e8e2d6', '#b8c0c8'][Math.floor(r() * 4)];
    b.shape('box', V(x, T, z), V(w, h, d), C(cl), { rot: R });
    for (let y = .06; y < h - .03; y += .07) b.shape('box', V(x + s * (d / 2 + .003), T + y, z + c * (d / 2 + .003)), V(w * .9, .03, .004), C(VIDRIO[Math.floor(r() * 4)]), { rot: R });
    b.shape('box', V(x, T + h, z), V(w + .01, .015, d + .01), C('#8a8680'), { rot: R });
  };
  // troca norteña (pickup) con su carga (mira hacia a)
  const troca = (b, x, z, a, col, y = T) => { const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0); b.shape('box', V(x, y + .02, z), V(.07, .035, .16), C(col), { rot: R }); b.shape('box', V(x + s * .03, y + .055, z + c * .03), V(.066, .035, .06), C(col), { rot: R }); b.shape('box', V(x + s * .03, y + .06, z + c * .062), V(.06, .022, .004), C('#3a4a5a'), { rot: R }); for (const [u, v] of [[-.035, -.05], [.035, -.05], [-.035, .05], [.035, .05]]) b.shape('cyl12', V(x + c * u + s * v, y + .016, z - s * u + c * v), V(.017, .01, .017), C('#2a2a2a'), { rot: E(0, a, Math.PI / 2) }); };

  // ===================== Cerro de la Silla =====================
  // La montaña manda: la mole de roca gris con su silueta de silla de montar (los dos picos, el Norte más alto y el
  // Sur, con la silla hundida en medio y La Antena a un lado), las laderas verdes de encino abajo y las cañadas de
  // roca; la vereda con los que suben; a sus pies (rehecho 5 dic), el Estadio BBVA, el «Gigante de Acero», con su
  // fachada de paneles de acero inclinados, la cancha y las gradas llenas de azul y blanco; la avenida con coches.
  function silla7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13000);
    const W = cunas(FLOWER7, lado(FLOWER7, MONTE, (x, z) => z > .9 ? 'town' : 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => MONTE(k)), 13000, W.piso);
    const busy = [];
    // la montaña: la falda ancha y los tres picos en capas (la silla entre los dos grandes)
    const base = pico(b, -.05, -.75, 1.75, 4, .12, { sq: .55 });
    const pN = pico(b, -.85, -.85, .9, 9, .14, { sq: .75, y0: T - .02 + .3 }), pS = pico(b, .7, -.8, .85, 8, .135, { sq: .75, y0: T - .02 + .3 }), pA = pico(b, 1.45, -.6, .5, 5, .12, { sq: .8, y0: T - .02 + .1 });
    const hy = (x, z) => Math.max(base(x, z), pN(x, z), pS(x, z), pA(x, z));
    // las cañadas de roca oscura que bajan por la cara
    for (let k = 0; k < 14; k++) { const x = -1.5 + k * .22, z = -.4 + Math.abs(Math.sin(k)) * .1, y = T + hy(x, z); if (y < T + .2) continue; b.shape('box', V(x, y - .05, z), V(.04, .02, .16), C(ROCA[3]), { rot: E(.6, (k % 2 - .5) * .3, 0) }); }
    for (let k = 0; k < 4; k++) { const x = 1.45 + (k - 1.5) * .02, y = T + hy(1.45, -.6); if (k === 0) { b.shape('box', V(x, y, -.6), V(.012, .26, .012), C('#d8d8d0')); b.shape('box', V(x, y + .26, -.6), V(.05, .02, .02), C('#c8302a')); } }
    busy.push({ x: -.05, z: -.8, r: 1.3 }, { x: 1.45, z: -.6, r: .4 });
    // el encino en las laderas bajas y las cañadas
    for (let i = 0; i < 90; i++) { const x = -2.2 + r() * 4.4, z = -2.4 + r() * 3.1, h = hy(x, z); if (!inF(x, z, .06) || h < .05 || h > .55 || r() < .25) continue; tree(b, x, T + h - .03, z, 1.5 + r() * .4, r, ['#5f7a40', '#6a8448', '#567038'][Math.floor(r() * 3)]); }
    // la vereda con los que suben
    const VE = []; for (let i = 0; i <= 14; i++) { const t = i / 14; VE.push([-.1 + Math.sin(t * 8) * .2 - t * .6, .45 - t * 1.15]); }
    for (let i = 0; i < VE.length - 1; i++) { const [x0, z0] = VE[i], [x1, z1] = VE[i + 1]; b.shape('box', V((x0 + x1) / 2, T + hy(x0, z0) - .005, (z0 + z1) / 2), V(.06, .01, Math.hypot(x1 - x0, z1 - z0) + .02), C('#d8c8a0'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); if (i % 3 === 1) person(b, x0, z0, i, hy(x0, z0) - .01); }
    // a sus pies: la avenida con los coches y el Estadio BBVA, el «Gigante de Acero» (rehecho 5 dic, pedido del usuario)
    strip(b, -2.4, .78, 2.4, .78, .16, '#8f8a80', T + .002); busyLine(busy, -2.4, .78, 2.4, .78, .1);
    for (const [x, a, col] of [[-1.4, 1.57, '#c8302a'], [-.3, -1.57, '#fbfaf6'], [.7, 1.57, '#2a6ab8'], [1.6, -1.57, '#3a3a3a']]) troca(b, x, .78 + (a > 0 ? -.04 : .04), a, col);
    const EX = .15, EZ = 1.55, EW = 1.25, ED = .8, EH = .32;
    // la cancha con sus líneas
    b.shape('box', V(EX, T + .004, EZ), V(EW * .56, .008, ED * .5), C('#4f9a48'));
    for (let k = 0; k < 6; k++) b.shape('box', V(EX - EW * .25 + k * EW * .1, T + .006, EZ), V(EW * .05, .008, ED * .5), C(k % 2 ? '#4f9a48' : '#5aa850'));
    b.shape('box', V(EX, T + .011, EZ), V(.004, .002, ED * .5), C('#fbfaf6')); b.shape('cyl12', V(EX, T + .011, EZ), V(.05, .002, .05), C('#fbfaf6'));
    for (const sd of [-1, 1]) { b.shape('box', V(EX + sd * EW * .28, T + .011, EZ), V(.004, .002, ED * .5), C('#fbfaf6')); b.shape('box', V(EX + sd * EW * .27, T + .02, EZ), V(.006, .04, .08), C('#fbfaf6')); }
    // las gradas: cuatro tribunas inclinadas llenas de aficionados de azul y blanco
    for (const [u, v, w, d, rx, rz] of [[0, -1, EW * .62, .14, -.55, 0], [0, 1, EW * .62, .14, .55, 0], [-1, 0, .14, ED * .56, 0, .55], [1, 0, .14, ED * .56, 0, -.55]]) {
      const x = EX + u * EW * .36, z = EZ + v * ED * .34;
      b.shape('box', V(x, T + .02, z), V(w, .1, d), C('#8a96a4'), { rot: E(rx, 0, rz) });
      for (let k = 0; k < 7; k++) { const t = (k + .5) / 7 - .5, px = x + (u ? 0 : t * w * .9), pz = z + (v ? 0 : t * d * .9); b.shape('box', V(px, T + .085, pz), V(u ? .1 : w / 8, .012, v ? .1 : d / 8), C(k % 2 ? '#2a4a8a' : '#fbfaf6'), { rot: E(rx, 0, rz) }); }
    }
    // la fachada de acero: paneles plateados inclinados hacia afuera, alrededor
    const NP = 26;
    for (let k = 0; k < NP; k++) { const a = k / NP * 6.283, ca = Math.cos(a), sa = Math.sin(a), m = Math.max(Math.abs(ca) / (EW / 2), Math.abs(sa) / (ED / 2)), px = EX + ca / m, pz = EZ + sa / m, side = Math.abs(ca) / (EW / 2) > Math.abs(sa) / (ED / 2);
      b.shape('box', V(px, T, pz), V(side ? .03 : EW / NP * 2.4, EH, side ? ED / NP * 2.6 : .03), C(k % 2 ? '#c8ccd2' : '#b4bac2'), { rot: E(side ? 0 : sa * .25, 0, side ? -ca * .25 : 0) }); }
    // el techo: el anillo que vuela sobre las gradas, y las torres de luz
    for (const [u, v, w, d] of [[0, -1, EW + .06, .14], [0, 1, EW + .06, .14], [-1, 0, .14, ED], [1, 0, .14, ED]]) b.shape('box', V(EX + u * (EW / 2 - .02), T + EH + .01, EZ + v * (ED / 2 - .02)), V(w, .025, d), C('#9aa2ac'));
    const gl = b.glow; b.glow = 1; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(EX + u * EW * .45, T + EH + .04, EZ + v * ED * .42), V(.08, .03, .02), C('#fff4c8')); b.glow = gl;
    busy.push({ x: EX, z: EZ, r: .5 }, { x: EX - .45, z: EZ, r: .4 }, { x: EX + .45, z: EZ, r: .4 });
    // los aficionados llegando y el estacionamiento
    for (let k = 0; k < 14; k++) { const x = -1.6 + r() * 3.4, z = .9 + r() * .2; if (inF(x, z, .1) && !hits(busy, x, z, -.1)) { person(b, x, z, k % 2 ? 1 : 7); b.shape('box', V(x, T + .02, z), V(.026, .022, .018), C(k % 3 ? '#2a4a8a' : '#fbfaf6')); } }
    for (let k = 0; k < 8; k++) { const x = -1.85 + (k % 2) * .16, z = 1.1 + Math.floor(k / 2) * .2; if (inF(x, z, .1)) troca(b, x, z, 0, COLOR[k % 7]); }
    gente(b, r, 10, () => { const x = -2 + r() * 4, z = .62 + r() * .05; return inF(x, z, .1) ? [x, z] : null; });
    orilla(b, r, busy, (x, z) => at(x, z) !== 'town' && hy(x, z) < .05 && !hits(busy, x, z, .03), { at, keep: .6 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Macroplaza y Faro del Comercio =====================
  // El Faro manda: el prisma alto y delgado de concreto naranja que se levanta en la explanada, con su rayo láser
  // verde girando arriba (se mueve); la Macroplaza larga con sus jardines, la Fuente de la Vida con Neptuno, los
  // andadores y la gente; al fondo, el Palacio de Gobierno de cantera rosada con su cúpula; a los lados, los
  // edificios de la ciudad; detrás, la silueta del Cerro de la Silla.
  function faro7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13010);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 13010, W.piso);
    const busy = [];
    // el Cerro de la Silla de fondo
    pico(b, -1.0, -2.15, .7, 6, .13, { sq: .5 }); pico(b, .1, -2.2, .65, 5, .13, { sq: .5 });
    busy.push({ x: -.5, z: -2.15, r: .7 });
    // la Macroplaza: la explanada larga, los jardines en franjas y los andadores
    b.shape('box', V(0, T + .002, .1), V(1.3, .008, 3.4), C('#e8dcc4'));
    for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { const z = -1.1 + k * .7; b.shape('box', V(sd * .45, T + .005, z), V(.3, .02, .5), C('#7ea65a')); parkTree(b, sd * .45, z, .9, r); busy.push({ x: sd * .45, z, r: .15 }); }
    // el Faro del Comercio: el prisma naranja alto y delgado
    const FX = .05, FZ = .35, FH = 1.45;
    b.shape('box', V(FX, T, FZ), V(.16, .04, .1), C('#c8c0b0')); b.shape('box', V(FX, T + .04, FZ), V(.1, FH, .045), C('#e8702a')); b.shape('box', V(FX, T + .04, FZ + .024), V(.08, FH - .02, .004), C('#d8602a'));
    const gl = b.glow; b.glow = 1; b.shape('box', V(FX, T + .04 + FH, FZ), V(.04, .02, .03), C('#6af06a')); b.glow = gl;
    busy.push({ x: FX, z: FZ, r: .14 });
    // la Fuente de la Vida con Neptuno
    const NX = 0, NZ = 1.3; b.shape('cyl12', V(NX, T, NZ), V(.36, .06, .3), C('#c8b89a')); b.shape('cyl12', V(NX, T + .002, NZ), V(.32, .062, .26), C('#6ac0d0'));
    b.shape('ico1', V(NX, T + .06, NZ), V(.12, .08, .1), C('#8a8478')); person(b, NX, NZ, 5, .12); b.shape('box', V(NX + .03, T + .16, NZ), V(.004, .1, .004), C('#5a5040')); for (let k = 0; k < 3; k++) b.shape('oct1', V(NX - .1 + k * .1, T + .1, NZ + .12), V(.03, .025, .05), C('#6a6458'));
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; bar(b, V(NX + Math.cos(a) * .3, T + .06, NZ + Math.sin(a) * .24), V(NX + Math.cos(a) * .18, T + .2, NZ + Math.sin(a) * .14), .006, '#d8f0f4'); }
    busy.push({ x: NX, z: NZ, r: .38 });
    // el Palacio de Gobierno de cantera rosada al fondo, con su cúpula
    const PX = 0, PZ = -1.55; b.shape('box', V(PX, T, PZ), V(.9, .3, .32), C('#d8a890')); b.shape('box', V(PX, T + .3, PZ), V(.94, .025, .36), C('#c89478'));
    for (let k = 0; k < 8; k++) { const x = PX - .38 + k * .108; b.shape('cyl6', V(x, T, PZ + .17), V(.016, .28, .016), C('#e8c8b0')); b.shape('box', V(x + .054, T + .08, PZ + .161), V(.04, .1, .004), C('#4a5a6a')); }
    b.shape('cyl12', V(PX, T + .32, PZ), V(.12, .08, .12), C('#d8a890')); b.shape('ico1', V(PX, T + .4, PZ), V(.12, .12, .12), C('#5a8a7a')); b.shape('box', V(PX, T + .52, PZ), V(.006, .12, .006), C('#d8d8d0')); b.shape('box', V(PX + .05, T + .6, PZ), V(.09, .05, .004), C('#2a8a4a'));
    busy.push({ x: PX, z: PZ, r: .5 }, { x: PX - .35, z: PZ, r: .2 }, { x: PX + .35, z: PZ, r: .2 });
    // la gente paseando
    gente(b, r, 34, () => { const x = (r() - .5) * 1.1, z = -1.3 + r() * 3; return hits(busy, x, z, -.02) || !inF(x, z, .15) ? null : [x, z]; });
    globero(b, r, .25, .9);
    // los edificios de la ciudad a los lados
    for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { const x = sd * (1.05 + (k % 2) * .5), z = -1.0 + k * .65; if (!inF(x, z, .2)) continue; edificio(b, r, x, z, .36, .3, .3 + r() * .55, sd > 0 ? -Math.PI / 2 : Math.PI / 2); busy.push({ x, z, r: .22 }); }
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at: () => 'town', keep: .4 });
    g.add(mesh(b));
    // el rayo láser verde girando desde la punta
    const lb = new Builder(); const lg = lb.glow; lb.glow = 1; lb.shape('box', V(.85, 0, 0), V(1.7, .006, .006), C('#5af05a')); lb.glow = lg;
    const laser = mesh(lb); laser.castShadow = false; laser.position.set(FX, T + .05 + FH, FZ); g.add(laser);
    g.userData.update = t => { laser.rotation.y = t * .6; };
    g.userData.update(0);
    return g;
  }

  // ===================== Parque Fundidora =====================
  // El Horno Alto 3 manda (rehecho 5 dic): la torre de la vieja fundición, alta y oxidada, con el cuerpo del horno
  // panzón, el tragante arriba con sus cuatro tubos que suben, se juntan y bajan al colector de polvo; el puente de
  // carga inclinado que sube desde el piso hasta la boca, las pasarelas con su barandal rojo y la gente arriba en el
  // mirador; al lado, las cuatro estufas altas con sus domos y la chimenea. Ahora es parque: el lago con las
  // lanchitas de pedal, los prados, la vieja locomotora y la gente en bici; al fondo, el Cerro de la Silla.
  function fundidora7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13020);
    const LX = 1.0, LZ = 1.0; // el lago
    const W = cunas(FLOWER7, lado(FLOWER7, TP, (x, z) => Math.hypot(x - LX, (z - LZ) * 1.3) < .7 ? 'water' : 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 13020, W.piso);
    const busy = [];
    pico(b, .7, -2.2, .7, 6, .13, { sq: .5 }); pico(b, 1.6, -2.1, .6, 5, .13, { sq: .5 }); busy.push({ x: 1.1, z: -2.15, r: .7 });
    // la base de concreto y el cuerpo del horno: crisol, panza, cuba y el tragante
    const HX = -.25, HZ = -.35, H0 = T + .08;
    b.shape('box', V(HX, T, HZ), V(.7, .08, .7), C('#9a948a'));
    b.shape('cyl12', V(HX, H0, HZ), V(.17, .16, .17), C(OXIDO[1])); b.shape('cyl12', V(HX, H0 + .16, HZ), V(.2, .14, .2), C(OXIDO[0]));
    b.shape('cyl12', V(HX, H0 + .3, HZ), V(.19, .3, .19), C(OXIDO[2])); b.shape('cyl12', V(HX, H0 + .6, HZ), V(.15, .2, .15), C(OXIDO[1])); b.shape('cone8', V(HX, H0 + .8, HZ), V(.15, .1, .15), C(OXIDO[0]));
    for (let k = 0; k < 6; k++) b.shape('cyl12', V(HX, H0 + .2 + k * .1, HZ), V(.2 - (k > 3 ? .04 : 0), .01, .2 - (k > 3 ? .04 : 0)), C('#5a3a2a'));
    // las columnas de la estructura y las pasarelas con barandal rojo
    for (const [u, v] of [[-.26, -.26], [.26, -.26], [-.26, .26], [.26, .26]]) b.shape('box', V(HX + u, T, HZ + v), V(.035, 1.15, .035), C(ACERO));
    for (const y of [.3, .62, .92]) { b.shape('box', V(HX, T + y, HZ), V(.56, .014, .56), C(ACERO)); for (const v of [-.28, .28]) b.shape('box', V(HX, T + y + .045, HZ + v), V(.56, .006, .006), C('#c8302a')); for (const u of [-.28, .28]) b.shape('box', V(HX + u, T + y + .045, HZ), V(.006, .006, .56), C('#c8302a')); }
    b.shape('box', V(HX, T + 1.15, HZ), V(.4, .02, .4), C(ACERO));
    // los cuatro tubos que suben del tragante, se juntan y bajan al colector de polvo
    for (const [u, v] of [[-.08, -.08], [.08, -.08], [-.08, .08], [.08, .08]]) bar(b, V(HX + u, H0 + .88, HZ + v), V(HX + u * .4, T + 1.4, HZ + v * .4), .02, OXIDO[2]);
    b.shape('ico1', V(HX, T + 1.42, HZ), V(.05, .05, .05), C(OXIDO[0]));
    const DX = HX - .7, DZ = HZ + .2; bar(b, V(HX, T + 1.42, HZ), V(DX, T + .55, DZ), .035, OXIDO[1]);
    b.shape('cyl12', V(DX, T + .2, DZ), V(.12, .3, .12), C(OXIDO[0])); b.shape('cone8', V(DX, T + .5, DZ), V(.12, .1, .12), C(OXIDO[2])); b.shape('cone8', V(DX, T + .2, DZ), V(.12, .12, .12), C(OXIDO[1]), { rot: E(Math.PI, 0, 0) }); for (const [u, v] of [[-.1, -.1], [.1, -.1], [-.1, .1], [.1, .1]]) b.shape('box', V(DX + u, T, DZ + v), V(.02, .22, .02), C(ACERO));
    // el puente de carga inclinado desde el piso hasta la boca
    const S0 = [HX + 1.1, T, HZ + .55], S1 = [HX + .1, H0 + .85, HZ + .05];
    for (const sd of [-1, 1]) bar(b, V(S0[0], S0[1] + .02, S0[2] + sd * .06), V(S1[0], S1[1], S1[2] + sd * .06), .014, OXIDO[2]);
    for (let k = 1; k < 9; k++) { const t = k / 9, x = S0[0] + (S1[0] - S0[0]) * t, y = S0[1] + (S1[1] - S0[1]) * t, z = S0[2] + (S1[2] - S0[2]) * t; b.shape('box', V(x, y, z), V(.012, .012, .14), C(ACERO)); if (k % 2) { bar(b, V(x, y, z - .06), V(x + .1, y - .08, z + .06), .006, ACERO); b.shape('box', V(x, T, z), V(.02, y - T, .02), C(ACERO)); } }
    b.shape('box', V(S0[0] + (S1[0] - S0[0]) * .55, S0[1] + (S1[1] - S0[1]) * .55 + .03, S0[2] + (S1[2] - S0[2]) * .55), V(.08, .05, .08), C('#c8a030'));
    // la gente arriba en el mirador y en las pasarelas
    for (let k = 0; k < 5; k++) person(b, HX - .18 + k * .09, HZ + .22, k, 1.16);
    for (let k = 0; k < 4; k++) person(b, HX + .2, HZ - .18 + k * .1, k + 3, .63);
    busy.push({ x: HX, z: HZ, r: .45 }, { x: DX, z: DZ, r: .18 }, { x: HX + .65, z: HZ + .35, r: .2 }, { x: HX + .95, z: HZ + .5, r: .12 });
    // las cuatro estufas altas con sus domos y la chimenea
    for (let k = 0; k < 4; k++) { const x = HX - .35 + k * .25, z = HZ - .7; b.shape('cyl12', V(x, T, z), V(.1, .7, .1), C(OXIDO[k % 3])); b.shape('ico1', V(x, T + .7, z), V(.1, .08, .1), C(OXIDO[(k + 1) % 3])); for (const y of [.2, .45]) b.shape('cyl12', V(x, T + y, z), V(.103, .012, .103), C('#5a3a2a')); busy.push({ x, z, r: .12 }); }
    b.shape('cyl12', V(HX + .75, T, HZ - .7), V(.07, 1.35, .07), C('#7a4a32')); b.shape('cyl12', V(HX + .75, T + 1.35, HZ - .7), V(.08, .03, .08), C(ACERO)); busy.push({ x: HX + .75, z: HZ - .7, r: .1 });
    bar(b, V(HX - .35, T + .6, HZ - .7), V(HX + .4, T + .6, HZ - .7), .025, ACERO);
    // el lago con las lanchitas de pedal y los patos
    b.shape('cyl12', V(LX, YW + .003, LZ), V(.6, .004, .46), C('#5a98a8'));
    for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283; b.shape('box', V(LX + Math.cos(a) * .62, T - .02, LZ + Math.sin(a) * .48), V(.17, .04, .05), C('#b8b4aa'), { rot: E(0, -a + 1.57, 0) }); }
    for (const [x, z, a] of [[.85, .95, .5], [1.2, 1.1, 2], [1.0, .75, 1.2], [.7, 1.2, 2.6]]) { b.shape('box', V(x, YW + .02, z), V(.07, .035, .1), C(COLOR[Math.floor(r() * 6)]), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .06, z), V(.07, .006, .08), C('#fbfaf6'), { rot: E(0, a, 0) }); person(b, x, z, Math.floor(r() * 6), YW - T + .02); }
    busy.push({ x: LX, z: LZ, r: .66 });
    // la vieja locomotora en exhibición
    { const x = -1.4, z = .7; b.shape('box', V(x, T, z), V(.5, .02, .1), C('#8a7a66')); b.shape('cyl12', V(x + .05, T + .06, z), V(.05, .26, .05), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); b.shape('box', V(x - .15, T + .03, z), V(.12, .14, .1), C('#2a2a2a')); b.shape('cyl12', V(x + .14, T + .1, z), V(.018, .06, .018), C('#2a2a2a')); for (let k = 0; k < 3; k++) b.shape('cyl12', V(x - .1 + k * .1, T + .035, z + .05), V(.035, .008, .035), C('#c8302a'), { rot: E(Math.PI / 2, 0, 0) }); busy.push({ x, z, r: .28 }); }
    // los andadores con la gente en bici, los prados y los árboles
    strip(b, -2.3, .35, 2.3, .3, .14, '#d8ccb0', T + .003); busyLine(busy, -2.3, .35, 2.3, .3, .08);
    for (let k = 0; k < 6; k++) { const x = -1.9 + k * .7, z = .33; if (!inF(x, z, .1) || hits(busy, x, z, -.07)) continue; person(b, x, z, k + 1, .02); b.shape('cyl12', V(x - .03, T + .015, z), V(.015, .003, .015), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); b.shape('cyl12', V(x + .03, T + .015, z), V(.015, .003, .015), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); }
    gente(b, r, 16, () => { const x = -2 + r() * 4, z = -1.3 + r() * 3.2; return hits(busy, x, z, -.02) || !inF(x, z, .15) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at: (x, z) => at(x, z) === 'water' ? 'water' : 'grass', keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Grutas de García =====================
  // La sierra manda: la montaña de caliza gris con la boca de la cueva abierta allá arriba en la pared; el teleférico
  // que sube con su cabina roja desde la estación de abajo hasta la boca (se mueve), con sus torres; la escalinata
  // de la entrada con la gente, el mirador; abajo, el estacionamiento, la estación con su techo y los puestos;
  // el matorral del monte en las laderas.
  function grutas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13030);
    const W = cunas(FLOWER7, lado(FLOWER7, MONTE, () => 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => MONTE(k)), 13030, W.piso);
    const busy = [];
    // la sierra de caliza en capas
    const CO = ['#7a8a5a', '#8a8a6a', '#a8a08a', '#b8b0a0', '#c2b8a6', '#b8ae9a', '#aaa090', '#9e9484', '#948a7a'];
    const p1 = pico(b, -.4, -1.0, 1.7, 9, .15, { sq: .6, cols: CO }), p2 = pico(b, 1.3, -1.3, .9, 6, .14, { sq: .7, cols: CO });
    const hy = (x, z) => Math.max(p1(x, z), p2(x, z));
    // la boca de la cueva en la pared, la escalinata y el mirador
    const BX = -.25, BZ = -.55, BY = T + hy(BX, BZ);
    b.shape('box', V(BX, BY - .06, BZ + .05), V(.4, .08, .22), C('#c8bca8'));
    b.shape('ico1', V(BX, BY + .02, BZ - .04), V(.17, .14, .06), C('#2a2420'));
    for (let k = 0; k < 6; k++) b.shape('cone4', V(BX - .12 + k * .05, BY + .14, BZ - .02), V(.012, .04, .012), C('#d8d0c0'), { rot: E(Math.PI, 0, 0) });
    for (let k = 0; k < 4; k++) person(b, BX - .12 + k * .08, BZ + .1, k, BY - T - .02);
    for (const sd of [-1, 1]) b.shape('box', V(BX + sd * .2, BY - .02, BZ + .16), V(.004, .05, .004), C('#3a3a3a')); b.shape('box', V(BX, BY + .03, BZ + .16), V(.4, .004, .004), C('#3a3a3a'));
    busy.push({ x: -.4, z: -1.0, r: 1.2 }, { x: 1.3, z: -1.3, r: .6 });
    // la estación de abajo con su techo, el estacionamiento y los puestos
    const SX = .9, SZ = 1.25; b.shape('box', V(SX, T, SZ), V(.4, .16, .26), C('#e8e2d6')); b.shape('box', V(SX, T + .16, SZ), V(.46, .02, .32), C('#c8302a')); for (let k = 0; k < 3; k++) b.shape('box', V(SX - .12 + k * .12, T + .05, SZ + .131), V(.06, .08, .004), C('#4a5a6a'));
    busy.push({ x: SX, z: SZ, r: .28 });
    b.shape('box', V(-.3, T + .002, 1.6), V(1.0, .008, .4), C('#8f8a80'));
    for (let k = 0; k < 6; k++) troca(b, -.7 + k * .16, 1.6, 0, ['#fbfaf6', '#c8302a', '#2a6ab8', '#3a3a3a', '#e8c030', '#8a8a8a'][k]);
    busy.push({ x: -.3, z: 1.6, r: .5 });
    for (const [x, z, k] of [[.25, 1.05, 0], [.45, .9, 2]]) { stall(b, x, z, 0, COLOR[k]); person(b, x, z + .1, k); busy.push({ x, z, r: .1 }); }
    gente(b, r, 12, () => { const x = -.1 + r() * 1.4, z = .9 + r() * .5; return hits(busy, x, z, -.02) ? null : [x, z]; });
    // el teleférico: las torres y el cable, de la estación a la boca
    const A0 = [SX - .1, T + .22, SZ - .1], A1 = [BX + .15, BY + .1, BZ + .15];
    for (const t of [.35, .7]) { const x = A0[0] + (A1[0] - A0[0]) * t, z = A0[2] + (A1[2] - A0[2]) * t, y = A0[1] + (A1[1] - A0[1]) * t, gy = T + hy(x, z) - .03; b.shape('box', V(x, gy, z), V(.03, y - gy + .02, .03), C(ACERO)); b.shape('box', V(x, y + .02, z), V(.1, .015, .02), C(ACERO)); }
    for (const sd of [-1, 1]) bar(b, V(A0[0] + sd * .02, A0[1] + .03, A0[2]), V(A1[0] + sd * .02, A1[1] + .03, A1[2]), .003, '#3a3a3a');
    // el matorral del monte en las laderas
    for (const [x, z] of puntos(.2, r)) { const h = hy(x, z); if (h > .7 || hits(busy, x, z, -.6) && h > .15 || hits(busy, x, z) && h < .05 || r() < .45) continue; const y = T + h - .02; if (r() < .5) tree(b, x, y, z, 1.4, r, ['#6a7a48', '#5f7040'][Math.floor(r() * 2)]); else maguey(b, x, z, 1.2, y); }
    orilla(b, r, busy, (x, z) => hy(x, z) < .05 && !hits(busy, x, z, .03), { at, keep: .5 });
    g.add(mesh(b));
    // la cabina roja que sube y baja
    const cb = new Builder(); cb.shape('box', V(0, -.1, 0), V(.08, .07, .08), C('#c8302a')); cb.shape('box', V(0, -.08, .041), V(.06, .03, .004), C('#c8dce4')); cb.shape('box', V(0, -.03, 0), V(.006, .05, .006), C('#3a3a3a'));
    const cab = mesh(cb); g.add(cab);
    g.userData.update = t => { const u = (Math.sin(t * .25) + 1) / 2; cab.position.set(A0[0] + (A1[0] - A0[0]) * u, A0[1] + .03 + (A1[1] - A0[1]) * u, A0[2] + (A1[2] - A0[2]) * u); };
    g.userData.update(0);
    return g;
  }

  // ===================== Cascada Cola de Caballo =====================
  // La cascada manda: el agua que cae desde lo alto de la pared y se abre en abanico sobre la roca cubierta de musgo,
  // como cola de caballo, hasta la poza de abajo; la pared de roca de la sierra con sus pinos y sabinos; el andador
  // de piedra que sube con los paseantes y el puentecito; las carretas jaladas por caballos que suben a la gente;
  // la entrada con sus puestos.
  function cola7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13040);
    const W = cunas(FLOWER7, lado(FLOWER7, BOSQUE, (x, z) => Math.hypot(x + .1, z + .1) < .5 ? 'water' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => BOSQUE(k)), 13040, W.piso);
    const busy = [];
    // la pared de roca de atrás, alta, con su copete de pinos
    const WZ = -.75, HW = 1.0;
    for (let x = -2.3; x < 2.3; x += .2) { const z = WZ - .2 - Math.abs(x) * .22 + Math.sin(x * 2.6) * .06; if (!inF(x, z, -.1)) continue; const h = HW - Math.abs(x) * .22 + (r() - .5) * .08; b.shape('box', V(x, T - .02, z - .2), V(.22, h + .02, .5), C(ROCA[Math.floor(r() * 4)]), { rot: E(0, (r() - .5) * .2, 0) }); b.shape('box', V(x, T + h, z - .2), V(.21, .015, .49), C('#4f7a3a')); if (r() < .7 && Math.abs(x + .1) > .3) fir(b, x, T + h, z - .2, 1.3, r); busyLine(busy, x, z - .4, x, z, .14); }
    // la cola de caballo: el chorro que sale arriba y se abre en abanico sobre la roca de musgo
    const CX = -.1, TOPY = T + HW - .05;
    b.shape('cone6', V(CX, T - .02, WZ + .05), V(.32, HW - .1, .18), C('#5a7a4a'));
    for (let k = 0; k < 9; k++) { const f = k / 8, u = (f - .5) * .5; bar(b, V(CX + u * .15, TOPY, WZ - .08), V(CX + u, YW + .02, WZ + .2 + Math.abs(u) * .1), .026 - Math.abs(u) * .02, k % 2 ? '#f2f8fa' : '#e2eef2', .045); }
    for (let k = 0; k < 9; k++) { const a = k / 8 * Math.PI; b.shape('oct1', V(CX + Math.cos(a) * .28, YW + .025, WZ + .25 + Math.sin(a) * .1), V(.07, .03, .05), C('#fbfdfd')); }
    // la poza de abajo y los que se mojan los pies
    b.shape('cyl12', V(CX, YW + .003, -.1), V(.48, .004, .42), C('#5aa8a8')); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; if (Math.sin(a) < -.5) continue; b.shape('ico0', V(CX + Math.cos(a) * .48, YW, -.1 + Math.sin(a) * .42), V(.08, .05, .06), C(ROCA[k % 4])); }
    for (let k = 0; k < 5; k++) { const a = .5 + k * .5, x = CX + Math.cos(a) * .52, z = -.1 + Math.sin(a) * .46; person(b, x, z, k); }
    busy.push({ x: CX, z: -.1, r: .55 });
    // el andador de piedra que sube con los paseantes y el puentecito
    const AN = [[1.6, 1.8], [1.1, 1.2], [.7, .7], [.45, .3]];
    for (let i = 0; i < AN.length - 1; i++) { const [x0, z0] = AN[i], [x1, z1] = AN[i + 1], L = Math.hypot(x1 - x0, z1 - z0); for (let t = 0; t < L; t += .1) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; b.shape('box', V(x, T + .002, z), V(.14, .012, .1), C(['#c8bca8', '#b8ac98'][Math.floor(t * 10) % 2]), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); } busyLine(busy, x0, z0, x1, z1, .12); }
    for (let k = 0; k < 6; k++) { const t = k / 5, x = 1.5 - t * 1.0, z = 1.7 - t * 1.3; person(b, x + .05, z, k + 1); }
    { const x = .45, z = .3; b.shape('box', V(x - .2, T + .03, z + .05), V(.4, .015, .12), C('#a88158')); for (const sd of [-1, 1]) b.shape('box', V(x - .2, T + .06, z + .05 + sd * .06), V(.4, .03, .006), C('#7a5a3a')); }
    // las carretas jaladas por caballos que suben a la gente
    const carreta = (x, z, a) => { const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0); b.shape('box', V(x, T + .05, z), V(.1, .04, .16), C('#8a5a3a'), { rot: R }); for (const sd of [-1, 1]) b.shape('cyl12', V(x + c * sd * .055, T + .04, z - s * sd * .055), V(.04, .006, .04), C('#5a3a2a'), { rot: E(0, a, Math.PI / 2) }); for (let k = 0; k < 2; k++) person(b, x - s * (k * .05 - .03), z - c * (k * .05 - .03), k + 3, .06); const hx = x + s * .17, hz = z + c * .17; b.shape('box', V(hx, T + .05, hz), V(.035, .035, .1), C('#6a4a30'), { rot: R }); for (const [u, v] of [[-.012, -.035], [.012, -.035], [-.012, .035], [.012, .035]]) b.shape('box', V(hx + c * u + s * v, T, hz - s * u + c * v), V(.008, .05, .008), C('#5a3a2a')); b.shape('box', V(hx + s * .06, T + .09, hz + c * .06), V(.02, .05, .025), C('#6a4a30'), { rot: E(.5, a, 0) }); };
    carreta(1.25, 1.55, -2.4); carreta(.85, .95, -2.4);
    // la entrada con sus puestos y el bosque de pinos y sabinos
    for (const [x, z, k] of [[1.75, 1.15, 0], [1.95, .85, 2], [1.45, 2.05, 4]]) { if (!inF(x, z, .1)) continue; stall(b, x, z, -.6, COLOR[k]); person(b, x - .08, z + .08, k); busy.push({ x, z, r: .12 }); }
    orilla(b, r, busy, (x, z) => z > WZ - .05 && !hits(busy, x, z, .03), { at: () => 'forest', keep: .78, step: .24 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Barrio Antiguo =====================
  // Las casas de sillar mandan: las calles empedradas en cruz con las casas viejas de bloque claro, sus portones de
  // madera altos, sus ventanas con reja y sus pretiles; los faroles de hierro encendidos, las mesas de los cafés y
  // los bares en la banqueta; la capillita de los Dulces Nombres en la esquina; la gente de noche paseando, el
  // músico de la esquina; al fondo, los edificios de la ciudad y el Cerro de la Silla.
  function barrio7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13050);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 13050, W.piso);
    const busy = [];
    pico(b, -.6, -2.2, .7, 6, .12, { sq: .45 }); pico(b, .5, -2.25, .6, 5, .12, { sq: .45 });
    // las calles empedradas en cruz
    const CW = .3;
    for (const [x0, z0, x1, z1] of [[-2.4, .1, 2.4, .1], [.05, -1.7, .05, 2.4]]) { const L = Math.hypot(x1 - x0, z1 - z0); for (let t = 0; t < L; t += .1) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; if (!inF(x, z, .02)) continue; b.shape('box', V(x, T + .002, z), V(x0 === x1 ? CW : .11, .008, x0 === x1 ? .11 : CW), C(['#a89c86', '#9a8e78', '#b4a890'][Math.floor(t * 10) % 3])); } busyLine(busy, x0, z0, x1, z1, CW / 2 + .02); }
    // las casas de sillar en hilera a lo largo de las calles, con portones, rejas y pretiles
    for (const [qx, qz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let k = 0; k < 4; k++) { const along = .45 + k * .45, x = .05 + qx * along, z = .1 + qz * .38; if (!inF(x, z, .15)) continue; casaSillar(b, r, x, z, qz > 0 ? Math.PI : 0, { w: .4, d: .3, h: .22 + (k % 2) * .06 }); busy.push({ x, z, r: .2 }); }
    for (const [qx, qz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let k = 0; k < 3; k++) { const along = .55 + k * .45, x = .05 + qx * .4, z = .1 + qz * along; if (!inF(x, z, .15) || hits(busy, x, z, -.05)) continue; casaSillar(b, r, x, z, qx > 0 ? -Math.PI / 2 : Math.PI / 2, { w: .36, d: .28, h: .22 }); busy.push({ x, z, r: .18 }); }
    // la capillita de los Dulces Nombres en la esquina
    { const x = -.55, z = -.55; b.shape('box', V(x, T, z), V(.26, .24, .34), C('#f2ece0')); b.gable(x, T + .24, z, .28, .36, .08, C('#a8a49a'), 0); b.shape('box', V(x, T, z + .18), V(.3, .36, .04), C('#f2ece0')); b.shape('cone4', V(x, T + .36, z + .18), V(.1, .08, .03), C('#f2ece0'), { rot: E(0, .785, 0) }); b.shape('box', V(x, T + .3, z + .2), V(.04, .04, .004), C(OSCURO)); b.shape('box', V(x, T, z + .202), V(.07, .12, .004), C('#6a4428')); busy.push({ x, z, r: .25 }); }
    // los faroles encendidos y las mesas de los cafés en la banqueta
    const gl = b.glow;
    for (let k = 0; k < 10; k++) { const t = k / 9, x = -2.1 + t * 4.3, z = .1 + (k % 2 ? .19 : -.19); if (!inF(x, z, .1) || Math.abs(x - .05) < .2) continue; b.shape('cyl6', V(x, T, z), V(.006, .2, .006), C('#2a2e36')); b.glow = 1; b.shape('box', V(x, T + .2, z), V(.026, .03, .026), C('#fff1b8')); b.glow = gl; }
    for (let k = 0; k < 7; k++) { const t = k / 6, z = -1.4 + t * 3.4, x = .05 + (k % 2 ? .2 : -.2); if (!inF(x, z, .1) || Math.abs(z - .1) < .25) continue; b.shape('cyl6', V(x, T, z), V(.006, .2, .006), C('#2a2e36')); b.glow = 1; b.shape('box', V(x, T + .2, z), V(.026, .03, .026), C('#fff1b8')); b.glow = gl; }
    for (const [x, z] of [[-.75, .28], [-1.25, -.08], [.85, -.08], [1.35, .28], [.22, -.75], [-.12, 1.0]]) { b.shape('cyl12', V(x, T, z), V(.03, .045, .03), C('#3a3a3a')); for (const sd of [-1, 1]) person(b, x + sd * .045, z, Math.floor(r() * 6)); b.shape('box', V(x, T, z), V(.006, .12, .006), C('#d8d0c0')); b.shape('cone8', V(x, T + .12, z), V(.06, .025, .06), C(COLOR[Math.floor(r() * 6)])); }
    // la gente paseando y el músico de la esquina
    gente(b, r, 26, () => { const u = r() < .5, t = -2 + r() * 4, x = u ? t : .05 + (r() - .5) * .22, z = u ? .1 + (r() - .5) * .22 : t * .9; return inF(x, z, .1) ? [x, z] : null; });
    { const x = .3, z = .35; person(b, x, z, 3); b.shape('box', V(x + .02, T + .03, z + .02), V(.03, .04, .012), C('#a8805a')); }
    // los edificios de la ciudad al fondo
    for (let k = 0; k < 4; k++) { const x = -1.4 + k * .95, z = -1.55; if (!inF(x, z, .2) || hits(busy, x, z, -.1)) continue; edificio(b, r, x, z, .4, .3, .5 + r() * .5); busy.push({ x, z, r: .24 }); }
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at: () => 'town', keep: .4 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Paseo Santa Lucía =====================
  // El río manda: el canal de agua verde que corre en curvas por en medio, con sus andadores de cantera a los dos
  // lados, los puentes peatonales y las fuentes de chorros; las lanchas del paseo con su toldo llenas de gente; los
  // árboles y las jardineras; los museos y los edificios modernos de los lados, la gente caminando junto al agua.
  function santalucia7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13060);
    const rio = x => .1 + Math.sin(x * 1.1) * .35, RW = .26;
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 13060, W.piso);
    const busy = [];
    // el canal: el agua, los muros de cantera y los andadores a los dos lados
    for (let x = -2.45; x < 2.45; x += .08) { const z = rio(x), a = -Math.atan(Math.cos(x * 1.1) * .385); if (!inF(x, z, -.05)) continue;
      b.shape('box', V(x, T - .04, z), V(.09, .045, RW * 2), C('#3a8a80'), { rot: E(0, a, 0) }); b.shape('box', V(x, T - .002, z), V(.09, .004, RW * 1.8), C('#4a9a8c'), { rot: E(0, a, 0) });
      for (const sd of [-1, 1]) { b.shape('box', V(x, T - .01, z + sd * (RW + .02)), V(.09, .02, .04), C('#c8b89a'), { rot: E(0, a, 0) }); b.shape('box', V(x, T + .002, z + sd * (RW + .16)), V(.09, .008, .24), C('#e6dcc8'), { rot: E(0, a, 0) }); } }
    for (let x = -2.4; x < 2.4; x += .2) busy.push({ x, z: rio(x), r: RW + .28 });
    // los puentes peatonales y las fuentes de chorros
    for (const x of [-1.3, .2, 1.5]) { const z = rio(x); b.shape('box', V(x, T + .05, z), V(.16, .025, RW * 2 + .14), C('#d8ccb4')); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .075, T + .08, z), V(.008, .04, RW * 2 + .14), C('#fbf8ee')); for (const sd of [-1, 1]) b.shape('box', V(x, T, z + sd * (RW + .04)), V(.16, .06, .04), C('#c8b89a')); }
    for (const x of [-.6, .85]) { const z = rio(x); for (let k = 0; k < 5; k++) bar(b, V(x - .1 + k * .05, T - .03, z + (k % 2 ? .06 : -.06)), V(x - .1 + k * .05, T + .14 + (k % 2) * .05, z), .006, '#d8f0f4'); }
    // las lanchas del paseo con toldo y gente
    const lanchaPaseo = (x, col) => { const z = rio(x), a = Math.PI / 2 - Math.atan(Math.cos(x * 1.1) * .385); b.shape('box', V(x, T - .025, z), V(.09, .04, .3), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('box', V(x, T + .09, z), V(.1, .008, .28), C(col), { rot: E(0, a, 0) }); for (const [u, v] of [[-.04, -.12], [.04, -.12], [-.04, .12], [.04, .12]]) b.shape('box', V(x + Math.cos(a) * u + Math.sin(a) * v, T - .01, z - Math.sin(a) * u + Math.cos(a) * v), V(.004, .1, .004), C('#d8d0c0')); for (let k = 0; k < 4; k++) person(b, x + Math.sin(a) * (k - 1.5) * .06, z + Math.cos(a) * (k - 1.5) * .06, k, -.03); };
    lanchaPaseo(-1.8, '#2a8a4a'); lanchaPaseo(-.2, '#c8302a'); lanchaPaseo(1.1, '#2a6ab8');
    // los árboles y las jardineras en los andadores, y la gente caminando junto al agua
    for (let x = -2.2; x < 2.3; x += .45) for (const sd of [-1, 1]) { const z = rio(x) + sd * (RW + .33); if (!inF(x, z, .1)) continue; b.shape('box', V(x, T, z), V(.12, .04, .12), C('#c8b89a')); tree(b, x, T + .04, z, 1.6, r, '#5f8a44'); busy.push({ x, z, r: .08 }); }
    gente(b, r, 28, () => { const x = -2.2 + r() * 4.4, sd = r() < .5 ? -1 : 1, z = rio(x) + sd * (RW + .1 + r() * .14); return inF(x, z, .12) ? [x, z] : null; });
    // los museos y los edificios modernos de los lados
    for (const [x, sd, w, h] of [[-1.5, -1, .5, .3], [-.5, -1, .45, .5], [.6, -1, .55, .35], [1.5, -1, .4, .6], [-1.4, 1, .45, .45], [-.3, 1, .5, .3], [.8, 1, .45, .55]]) { const z = rio(x) + sd * (RW + .75); if (!inF(x, z, .2)) continue; edificio(b, r, x, z, w, .32, h, sd < 0 ? 0 : Math.PI, ['#e8dcc0', '#d8d4cc', '#c8a878', '#b8c0c8'][Math.floor(r() * 4)]); busy.push({ x, z, r: .25 }); }
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at: () => 'town', keep: .4 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Catedral de Monterrey =====================
  // La catedral manda: la fachada barroca amarilla con su portada labrada, la torre del campanario alta de tres
  // cuerpos en un lado y la cúpula; enfrente, la explanada de la Macroplaza con sus fuentes de chorros y los árboles,
  // la gente saliendo de misa, el globero, las palomas; detrás asoman el Faro naranja y el Cerro de la Silla.
  function catedral7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13070);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 13070, W.piso);
    const busy = [], AM = '#f0c860', AM2 = '#d8a840', CANT = '#e8dcc0';
    pico(b, .8, -2.2, .65, 6, .12, { sq: .45 }); pico(b, 1.7, -2.05, .55, 5, .12, { sq: .45 });
    // la catedral: nave, cúpula, la portada barroca y la torre alta de tres cuerpos
    const CX = -.2, CZ = -1.15, FZ = CZ + .38;
    b.shape('box', V(CX, T, CZ - .12), V(.52, .34, .82), C(AM)); b.shape('box', V(CX, T + .34, CZ - .12), V(.54, .02, .84), C(AM2));
    b.shape('cyl12', V(CX, T + .36, CZ - .3), V(.16, .12, .16), C(AM)); b.shape('ico1', V(CX, T + .48, CZ - .3), V(.16, .17, .16), C('#c87a4a')); b.shape('cyl12', V(CX, T + .64, CZ - .3), V(.04, .06, .04), C(AM)); b.shape('box', V(CX, T + .7, CZ - .3), V(.006, .06, .006), C('#3a3a3a'));
    b.shape('box', V(CX, T, FZ), V(.5, .5, .07), C(AM)); b.shape('box', V(CX, T, FZ + .036), V(.28, .46, .01), C(CANT));
    for (const sd of [-1, 1]) for (const y of [0, .22]) b.shape('cyl6', V(CX + sd * .1, T + y, FZ + .05), V(.016, .2, .016), C(AM2));
    b.shape('box', V(CX, T, FZ + .042), V(.1, .18, .004), C('#5a3a2a')); b.shape('cyl12', V(CX, T + .18, FZ + .042), V(.05, .004, .05), C('#5a3a2a'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(CX, T + .3, FZ + .043), V(.05, .1, .004), C('#c8a040')); b.shape('cone4', V(CX, T + .5, FZ), V(.2, .1, .04), C(AM), { rot: E(0, .785, 0) });
    const TX = CX + .4, TZ = FZ - .06; let y = T, w = .22;
    b.shape('box', V(TX, y, TZ), V(w, .55, w), C(AM)); y += .55;
    for (let k = 0; k < 3; k++) { w *= .84; b.shape('box', V(TX, y, TZ), V(w + .03, .02, w + .03), C(AM2)); b.shape('box', V(TX, y + .02, TZ), V(w, .18, w), C(AM)); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(TX + u * (w / 2 + .002), y + .05, TZ + v * (w / 2 + .002)), V(v ? w * .45 : .004, .11, u ? w * .45 : .004), C(OSCURO)); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(TX + u * w / 2, y + .02, TZ + v * w / 2), V(.012, .18, .012), C(AM2)); y += .2; }
    b.shape('ico1', V(TX, y, TZ), V(w * .55, w * .7, w * .55), C('#c87a4a')); b.shape('box', V(TX, y + w * .65, TZ), V(.006, .08, .006), C('#3a3a3a')); b.shape('box', V(TX, y + w * .65 + .05, TZ), V(.035, .006, .006), C('#3a3a3a'));
    busy.push({ x: CX, z: CZ, r: .6 }, { x: TX, z: TZ, r: .16 });
    // el Faro naranja asomando atrás
    b.shape('box', V(-1.4, T, -1.5), V(.08, 1.2, .035), C('#e8702a')); busy.push({ x: -1.4, z: -1.5, r: .1 });
    // la explanada de la Macroplaza con sus fuentes de chorros y los árboles
    b.shape('box', V(0, T + .002, .55), V(2.2, .008, 1.6), C('#e8dcc4'));
    for (const [x, z] of [[-.5, .45], [.5, .45]]) { b.shape('box', V(x, T, z), V(.5, .02, .3), C('#c8b89a')); for (let k = 0; k < 6; k++) bar(b, V(x - .2 + k * .08, T + .02, z), V(x - .2 + k * .08, T + .12 + (k % 2) * .06, z), .008, '#d8f0f4'); busy.push({ x, z, r: .28 }); }
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const x = sd * 1.05, z = .1 + k * .45; parkTree(b, x, z, 1.05, r); busy.push({ x, z, r: .14 }); }
    // la gente saliendo de misa, el globero y las palomas
    gente(b, r, 32, () => { const x = (r() - .5) * 2, z = -.6 + r() * 1.8; return hits(busy, x, z, -.02) ? null : [x, z]; });
    globero(b, r, .3, .95);
    for (let k = 0; k < 12; k++) { const x = -.2 + r() * .5, z = .85 + r() * .3; b.shape('oct1', V(x, T + .012, z), V(.012, .01, .016), C(['#8a8a90', '#a0a0a8', '#f2f2f2'][k % 3]), { rot: E(0, r() * 6, 0) }); }
    // los edificios de la ciudad en las orillas
    for (const [x, z, a] of [[1.3, -.9, 0], [-1.35, .3, Math.PI / 2], [1.4, .45, -Math.PI / 2], [-.9, 1.55, Math.PI], [.6, 1.6, Math.PI]]) { if (!inF(x, z, .2) || hits(busy, x, z, -.1)) continue; edificio(b, r, x, z, .4, .3, .35 + r() * .45, a); busy.push({ x, z, r: .24 }); }
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at: () => 'town', keep: .4 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Puente de la Unidad =====================
  // El puente manda: el puente atirantado blanco con su mástil alto e inclinado y los tirantes en abanico que
  // sostienen el tablero sobre el cauce ancho del río Santa Catarina (casi seco, con sus canchas de futbol, sus
  // árboles y el hilo de agua); los coches cruzando, las avenidas de las dos orillas y los edificios de San Pedro
  // detrás, con la sierra de fondo.
  function puente7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13080);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, (x, z) => Math.abs(z - .2) < .75 ? 'grass' : 'town')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 13080, W.piso);
    const busy = [];
    pico(b, -1.0, -2.2, .75, 6, .13, { sq: .45 }); pico(b, .3, -2.25, .7, 6, .14, { sq: .45 }); pico(b, 1.5, -2.1, .6, 5, .12, { sq: .45 });
    // el cauce ancho: los bordos, las canchas, el hilo de agua y los árboles
    const RZ = .2, RW = .7;
    for (const sd of [-1, 1]) for (let x = -2.45; x < 2.45; x += .12) { const z = RZ + sd * RW; if (inF(x, z, .02)) b.shape('box', V(x, T, z), V(.13, .06, .08), C('#b8b0a0'), { rot: E(sd * .4, 0, 0) }); }
    b.shape('box', V(0, T + .001, RZ), V(4.6, .006, RW * 2 - .1), C('#c8b890'));
    for (let x = -2.4; x < 2.4; x += .1) { const z = RZ + .3 + Math.sin(x * 2.2) * .08; if (inF(x, z, .02)) b.shape('box', V(x, T + .004, z), V(.11, .004, .07), C('#6aa0a0')); }
    for (const x of [-1.6, 1.3]) { b.shape('box', V(x, T + .005, RZ - .2), V(.5, .006, .3), C('#6a9a4a')); for (const sd of [-1, 1]) { b.shape('box', V(x + sd * .24, T, RZ - .2), V(.008, .05, .08), C('#fbfaf6')); } b.shape('box', V(x, T + .009, RZ - .2), V(.004, .004, .3), C('#fbfaf6')); for (let k = 0; k < 8; k++) person(b, x - .2 + (k % 4) * .13, RZ - .28 + Math.floor(k / 4) * .16, k % 2 ? 0 : 2); busy.push({ x, z: RZ - .2, r: .3 }); }
    for (let k = 0; k < 8; k++) { const x = -2.1 + k * .6, z = RZ + (k % 2 ? .45 : -.5); if (inF(x, z, .1) && !hits(busy, x, z)) { tree(b, x, T, z, 1.6, r, '#6a8a48'); busy.push({ x, z, r: .1 }); } }
    // el puente: el tablero que cruza, el mástil inclinado y los tirantes en abanico
    const PX = -.2, DY = T + .14;
    b.shape('box', V(PX, DY, RZ), V(.22, .025, RW * 2 + .5), C('#e8e8e4')); for (const sd of [-1, 1]) b.shape('box', V(PX + sd * .105, DY + .03, RZ), V(.008, .03, RW * 2 + .5), C('#fbfbfa'));
    for (const t of [-.45, .45]) b.shape('box', V(PX, T, RZ + t), V(.06, .14, .06), C('#d8d8d4'));
    const MB = [PX + .02, DY, RZ - RW - .15], MT = [PX + .02, DY + 1.05, RZ - RW - .55];
    bar(b, V(...MB), V(...MT), .045, '#f6f6f4', .03);
    for (let k = 0; k < 9; k++) { const f = .25 + k * .085, mx = MB[0] + (MT[0] - MB[0]) * f, my = MB[1] + (MT[1] - MB[1]) * f, mz = MB[2] + (MT[2] - MB[2]) * f; for (const sd of [-1, 1]) bar(b, V(mx, my, mz), V(PX + sd * .1, DY + .03, RZ - RW + .2 + k * .18), .004, '#d8d8d4'); }
    for (let k = 0; k < 4; k++) bar(b, V(MT[0], MT[1] - .02, MT[2]), V(PX, T + .1, MT[2] - .45 - k * .1), .004, '#d8d8d4');
    for (const [z, a, col] of [[-.3, 0, '#c8302a'], [.15, Math.PI, '#fbfaf6'], [.55, 0, '#2a6ab8'], [.85, Math.PI, '#3a3a3a']]) troca(b, PX + (a ? .045 : -.045), RZ + z - .1, a, col, DY + .01);
    busyLine(busy, PX, RZ - RW - .7, PX, RZ + RW + .3, .16);
    // las avenidas de las dos orillas con los coches y los edificios de San Pedro detrás
    for (const z of [RZ - RW - .25, RZ + RW + .2]) { strip(b, -2.4, z, 2.4, z, .2, '#8f8a80', T + .003); busyLine(busy, -2.4, z, 2.4, z, .12); for (let k = 0; k < 3; k++) { const x = -1.8 + k * 1.5 + (z > 0 ? .5 : 0); if (inF(x, z, .1)) troca(b, x, z, Math.PI / 2 * (k % 2 ? 1 : -1), COLOR[(k + (z > 0 ? 3 : 0)) % 7]); } }
    for (let k = 0; k < 6; k++) { const x = -2.0 + k * .8, z = -1.25 - (k % 2) * .25; if (!inF(x, z, .2) || hits(busy, x, z, -.1)) continue; edificio(b, r, x, z, .36, .3, .5 + r() * .7, 0, ['#c8d0d8', '#b8c4cc', '#d8d4cc', '#a8b8c4'][k % 4]); busy.push({ x, z, r: .24 }); }
    orilla(b, r, busy, (x, z) => at(x, z) === 'town' && !hits(busy, x, z, .05), { at, keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== El Obispado =====================
  // La loma manda: arriba, el Palacio del Obispado de cantera clara con su capilla de portada barroca, su torrecita
  // y sus terrazas, y junto a él la Bandera Monumental en su asta altísima; el camino que sube en curvas con los
  // coches y la gente en el mirador; abajo, la ciudad que se extiende con sus casas y edificios.
  function obispado7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13090);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, (x, z) => Math.hypot(x + .2, z + .4) < 1.3 ? 'grass' : 'town')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 13090, W.piso);
    const busy = [];
    // la loma en capas de pasto y roca
    const hy = pico(b, -.2, -.4, 1.35, 5, .11, { sq: .85, cols: ['#7a9a50', '#7e9650', '#88924e', '#8e9058', '#9a9468'] });
    const TOP = T + hy(-.2, -.4);
    // el palacio con su capilla de portada barroca, la torrecita y las terrazas
    const PX = -.35, PZ = -.5;
    b.shape('box', V(PX, TOP - .02, PZ), V(.7, .05, .5), C('#d8ccb4'));
    b.shape('box', V(PX - .1, TOP, PZ), V(.45, .2, .32), C('#ece0c8')); b.shape('box', V(PX - .1, TOP + .2, PZ), V(.47, .02, .34), C('#cdb894'));
    for (let k = 0; k < 4; k++) b.shape('box', V(PX - .28 + k * .12, TOP + .05, PZ + .161), V(.05, .09, .004), C('#4a5a6a'));
    const CX = PX + .25; b.shape('box', V(CX, TOP, PZ + .02), V(.2, .28, .26), C('#ece0c8')); b.shape('box', V(CX, TOP, PZ + .155), V(.2, .36, .03), C('#e2d2b4')); b.shape('cone4', V(CX, TOP + .36, PZ + .155), V(.09, .08, .02), C('#e2d2b4'), { rot: E(0, .785, 0) });
    for (const sd of [-1, 1]) b.shape('cyl6', V(CX + sd * .06, TOP, PZ + .175), V(.012, .26, .012), C('#cdb894')); b.shape('box', V(CX, TOP, PZ + .172), V(.06, .13, .004), C('#5a3a2a')); b.shape('box', V(CX, TOP + .2, PZ + .172), V(.05, .06, .004), C('#c8a878'));
    b.shape('box', V(CX - .06, TOP + .28, PZ - .05), V(.08, .12, .08), C('#ece0c8')); b.shape('ico1', V(CX - .06, TOP + .4, PZ - .05), V(.04, .05, .04), C('#d8a060'));
    for (let k = 0; k < 9; k++) b.shape('box', V(PX - .33 + k * .085, TOP + .02, PZ + .26), V(.04, .05, .04), C('#cdb894'));
    busy.push({ x: PX, z: PZ, r: .45 });
    // la Bandera Monumental en su asta altísima
    const BX = .55, BZ = -.85, by = T + hy(BX, BZ);
    b.shape('cyl12', V(BX, by - .02, BZ), V(.08, .05, .08), C('#c8c0b0')); b.shape('cyl12', V(BX, by, BZ), V(.018, 1.5, .018), C('#d8d8d4'));
    const FW = .7, FH = .44; for (const [col, k] of [['#2a7a4a', 0], ['#fbfaf6', 1], ['#c8302a', 2]]) b.shape('box', V(BX + .02 + FW / 6 + k * FW / 3, by + 1.46 - FH / 2, BZ), V(FW / 3, FH, .006), C(col), { rot: E(0, 0, 0) });
    // el escudo al centro de la franja blanca, de los dos lados: el águila de perfil con las alas abiertas sobre el nopal y la serpiente en el pico
    for (const sd of [-1, 1]) { const ex = BX + .02 + FW / 2, ey = by + 1.46 - FH / 2, ez = BZ + sd * .005;
      b.shape('box', V(ex, ey - .075, ez), V(.11, .006, .004), C('#4a7a3a')); b.shape('box', V(ex - .04, ey - .085, ez), V(.05, .03, .004), C('#4a7a3a'), { rot: E(0, 0, .5) }); b.shape('box', V(ex + .04, ey - .085, ez), V(.05, .03, .004), C('#4a7a3a'), { rot: E(0, 0, -.5) });
      b.shape('box', V(ex, ey - .055, ez), V(.04, .03, .004), C('#3e8a4a')); b.shape('box', V(ex - .015, ey - .04, ez), V(.022, .018, .004), C('#3e8a4a'));
      b.shape('box', V(ex, ey - .02, ez), V(.03, .05, .005), C('#6a4a2a')); b.shape('box', V(ex - .02, ey + .03, ez), V(.022, .02, .005), C('#6a4a2a'));
      b.shape('box', V(ex - .035, ey + .022, ez), V(.014, .006, .005), C('#d8a030'));
      b.shape('box', V(ex + .035, ey + .01, ez), V(.06, .022, .005), C('#5a3a22'), { rot: E(0, 0, .6) }); b.shape('box', V(ex + .03, ey - .01, ez), V(.05, .018, .005), C('#5a3a22'), { rot: E(0, 0, .2) });
      b.shape('box', V(ex - .045, ey + .005, ez), V(.05, .004, .005), C('#4a8a3a'), { rot: E(0, 0, .8) }); }
    busy.push({ x: BX, z: BZ, r: .1 });
    // el camino que sube en curvas con los coches y el mirador con la gente
    const CM = []; for (let i = 0; i <= 18; i++) { const t = i / 18, a = .8 + t * 3.2, d = 1.25 - t * .7; CM.push([-.2 + Math.cos(a) * d, -.4 + Math.sin(a) * d * .85]); }
    for (let i = 0; i < CM.length - 1; i++) { const [x0, z0] = CM[i], [x1, z1] = CM[i + 1]; b.shape('box', V((x0 + x1) / 2, T + hy(x0, z0) - .005, (z0 + z1) / 2), V(.1, .01, Math.hypot(x1 - x0, z1 - z0) + .02), C('#8f8a80'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); busy.push({ x: x0, z: z0, r: .08 }); }
    for (const i of [4, 11]) { const [x, z] = CM[i], [x1, z1] = CM[i + 1]; troca(b, x, z, Math.atan2(x1 - x, z1 - z), COLOR[i % 7], T + hy(x, z) - .01); }
    { const x = .3, z = -.2, y = T + hy(x, z); b.shape('box', V(x, y - .02, z), V(.3, .02, .16), C('#c8b89a')); for (let k = 0; k < 5; k++) person(b, x - .12 + k * .06, z + .04, k, y - T - .01); }
    // abajo, la ciudad con sus casas y edificios
    for (const [x, z] of [[1.4, .3], [1.75, -.2], [1.2, 1.1], [.4, 1.5], [-.6, 1.6], [-1.6, .9], [-1.9, -.1], [-1.5, -1.2], [1.5, -1.0]]) { if (!inF(x, z, .2) || hits(busy, x, z, -.05)) continue; edificio(b, r, x, z, .32, .26, .25 + r() * .5, Math.atan2(-x, -z)); busy.push({ x, z, r: .2 }); }
    grove(b, r, busy, { step: .26, keep: .8, m: .08, test: (x, z) => at(x, z) === 'town' && !hits(busy, x, z, .03), plant: (x, z) => { if (r() < .7) casaSillar(b, r, x, z, Math.atan2(-x, -z), { w: .17, d: .14, h: .12, col: ['#e8dcc0', '#f2e8d4', '#e8c8a0', '#c8d8d8'][Math.floor(r() * 4)] }); else tree(b, x, T, z, 1.8, r, '#5f8a44'); busy.push({ x, z, r: .11 }); } });
    orilla(b, r, busy, (x, z) => at(x, z) === 'grass' && !hits(busy, x, z, .05), { at, keep: .5, y: (x, z) => T + hy(x, z) - .02 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Potrero Chico =====================
  // Las paredes mandan: las dos murallas de caliza verticales y altísimas, de franjas grises y cremas, que se abren
  // en el cañón por donde entra el camino; los escaladores colgados de sus cuerdas en la pared, con sus cascos de
  // colores y los que aseguran abajo; el campamento con sus casas de campaña y la palapa; el monte de
  // matorral, las palmas yucas y los magueyes.
  function potrero7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13100);
    const W = cunas(FLOWER7, lado(FLOWER7, MONTE, () => 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => MONTE(k)), 13100, W.piso);
    const busy = [];
    // las dos murallas de caliza a los lados del cañón: losas verticales en franjas, cada vez más altas atrás
    const muro = (sd) => { for (let k = 0; k < 9; k++) { const t = k / 8, x = sd * (.42 + t * .25 + Math.sin(k * 1.3) * .06), z = 1.0 - t * 2.9, h = .7 + t * .65 + (k % 2) * .1; if (!inF(x, z, -.25)) continue; const w = .34 + r() * .12; for (let j = 0; j < 4; j++) b.shape('box', V(x + sd * j * .07, T - .02 + j * h * .02, z), V(w * (1 - j * .12), h * (1 - j * .15) + .02, .36), C(CALIZA[(k + j) % 4]), { rot: E(0, sd * (.1 + Math.sin(k) * .1), 0) }); busy.push({ x: x + sd * .1, z, r: .28 }); } };
    muro(-1); muro(1);
    for (let k = 0; k < 18; k++) { const sd = k % 2 ? 1 : -1, t = r(), x = sd * (.42 + t * .25 + .08), z = 1.0 - t * 2.9, y = T + .15 + r() * (.5 + t * .5); if (!inF(x, z, -.2)) continue; b.shape('box', V(x - sd * .17, y, z), V(.006, .04, .3), C(CALIZA[3])); }
    // los escaladores colgados de sus cuerdas y los que aseguran abajo
    for (const [sd, t, f] of [[-1, .2, .5], [-1, .45, .75], [1, .3, .6], [1, .6, .4], [-1, .65, .35]]) { const x = sd * (.42 + t * .25) - sd * .2, z = 1.0 - t * 2.9, h = (.7 + t * .65) * f; if (!inF(x, z, -.1)) continue; person(b, x, z, Math.floor(r() * 6), h); b.shape('cyl12', V(x, T + h + .062, z), V(.014, .01, .014), C(COLOR[Math.floor(r() * 6)])); bar(b, V(x, T + h + .03, z), V(x, T + .7 + t * .6, z - .02), .002, COLOR[Math.floor(r() * 6)]); bar(b, V(x, T + h + .03, z), V(x + sd * .04, T + .03, z + .2), .002, '#f2c230'); person(b, x + sd * .04, z + .2, 3); }
    // el camino que entra por el cañón con la troca
    const CM = []; for (let i = 0; i <= 16; i++) { const t = i / 16; CM.push([Math.sin(t * 5) * .1, 2.5 - t * 4.6]); }
    for (let i = 0; i < CM.length - 1; i++) { const [x0, z0] = CM[i], [x1, z1] = CM[i + 1]; if (!inF(x0, z0, .02)) continue; b.shape('box', V((x0 + x1) / 2, T + .002, (z0 + z1) / 2), V(.14, .008, Math.hypot(x1 - x0, z1 - z0) + .02), C('#d8c8a0'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); busy.push({ x: x0, z: z0, r: .1 }); }
    troca(b, .03, 1.4, Math.PI, '#c8302a'); for (let k = 0; k < 4; k++) person(b, -.05 + (k % 2) * .1, .5 - k * .35, k + 2);
    // el campamento con sus casas de campaña y la palapa
    for (const [x, z, col] of [[-1.3, 1.3, '#f07a3a'], [-1.0, 1.65, '#2fa3d9'], [-1.6, 1.75, '#5aa860'], [-.75, 1.25, '#f2c230']]) { if (!inF(x, z, .1)) continue; b.shape('cone4', V(x, T, z), V(.11, .1, .09), C(col), { rot: E(0, .785, 0) }); busy.push({ x, z, r: .1 }); }
    { const x = -1.35, z = .85; for (const [dx, dz] of [[-.13, -.1], [.13, -.1], [-.13, .1], [.13, .1]]) b.shape('cyl6', V(x + dx, T, z + dz), V(.009, .15, .009), C('#7a5a3a')); b.shape('cone6', V(x, T + .15, z), V(.27, .1, .2), C('#c8a458')); for (let k = 0; k < 3; k++) person(b, x - .08 + k * .08, z, k + 1); busy.push({ x, z, r: .22 }); }
    // el monte: matorral, yucas y magueyes
    const yuca = (x, z, s = 1) => { b.shape('cyl6', V(x, T, z), V(.014 * s, .22 * s, .014 * s), C('#8a7a5a')); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28 + r(); b.shape('cone4', V(x + Math.cos(a) * .02 * s, T + .22 * s, z + Math.sin(a) * .02 * s), V(.012 * s, .09 * s, .012 * s), C('#6f8a4a'), { rot: E(Math.sin(a) * .7, 0, -Math.cos(a) * .7) }); } };
    grove(b, r, busy, { step: .27, keep: .65, m: .06, test: (x, z) => !hits(busy, x, z, .03) && r() < mancha(x, z), plant: (x, z) => { const u = r(); if (u < .3) yuca(x, z, 1.3); else if (u < .55) maguey(b, x, z, 1.3); else if (u < .75) mezquite(b, r, x, z, 1.2); else tree(b, x, T, z, 1.5, r, '#6a7a48'); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Chipinque =====================
  // El bosque manda: la sierra cubierta de pinos y encinos que sube en capas; arriba, el mirador de piedra en la
  // orilla del risco con la gente mirando la ciudad; el hotel de cabañas con techos de lámina verde; los senderos
  // con los caminantes y los ciclistas de montaña; el camino que sube en curvas; abajo, asoma la ciudad.
  function chipinque7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13110);
    const W = cunas(FLOWER7, lado(FLOWER7, BOSQUE, (x, z) => z > 1.4 ? 'town' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => BOSQUE(k)), 13110, W.piso);
    const busy = [];
    // la sierra que sube en capas hacia atrás
    const hy = pico(b, -.1, -1.4, 2.2, 7, .12, { sq: .6, cols: ['#5f8a44', '#5a8442', '#567f3e', '#5a7a40', '#68784a', '#7a7a5a', '#8a857c'] });
    // el mirador de piedra en la orilla del risco con la gente
    const MX = .45, MZ = -.4, my = T + hy(MX, MZ);
    b.shape('box', V(MX, my - .03, MZ + .05), V(.42, .04, .26), C('#b8ae9a')); for (let k = 0; k < 7; k++) b.shape('box', V(MX - .18 + k * .06, my, MZ + .17), V(.05, .05, .04), C('#a89c86'));
    for (let k = 0; k < 6; k++) person(b, MX - .15 + k * .06, MZ + .1, k, my - T - .01);
    b.shape('box', V(MX + .25, my - .02, MZ), V(.008, .2, .008), C('#5a4a3a')); b.shape('box', V(MX + .25, my + .14, MZ), V(.1, .05, .006), C('#4a6a4a'));
    busy.push({ x: MX, z: MZ, r: .3 });
    // el hotel de cabañas con techo de lámina verde
    for (const [x, z] of [[-.85, -.25], [-1.25, .1], [-.6, .25]]) { const y = T + hy(x, z) - .02; b.shape('box', V(x, y, z), V(.22, .13, .17), C('#a8805a')); b.gable(x, y + .13, z, .25, .2, .09, C('#3a6a4a'), Math.atan2(-x, -z)); b.shape('box', V(x, y + .1, z), V(.02, .1, .02), C('#8a8478')); humo(b, r, x, y + .24, z, 2); busy.push({ x, z, r: .16 }); }
    // el camino que sube en curvas y los senderos con caminantes y ciclistas
    const CM = []; for (let i = 0; i <= 20; i++) { const t = i / 20; CM.push([1.6 - t * 1.6 + Math.sin(t * 10) * .25, 1.6 - t * 2.1]); }
    for (let i = 0; i < CM.length - 1; i++) { const [x0, z0] = CM[i], [x1, z1] = CM[i + 1]; if (!inF(x0, z0, .02)) continue; b.shape('box', V((x0 + x1) / 2, T + hy(x0, z0) - .005, (z0 + z1) / 2), V(.1, .01, Math.hypot(x1 - x0, z1 - z0) + .02), C('#8f8a80'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); busy.push({ x: x0, z: z0, r: .08 }); }
    { const [x, z] = CM[8], [x1, z1] = CM[9]; troca(b, x, z, Math.atan2(x1 - x, z1 - z), '#fbfaf6', T + hy(x, z) - .01); }
    const SE = []; for (let i = 0; i <= 14; i++) { const t = i / 14; SE.push([-1.5 + t * 1.3 + Math.sin(t * 7) * .15, .9 - t * 1.6]); }
    for (let i = 0; i < SE.length - 1; i++) { const [x0, z0] = SE[i], [x1, z1] = SE[i + 1]; if (!inF(x0, z0, .02)) continue; b.shape('box', V((x0 + x1) / 2, T + hy(x0, z0) - .008, (z0 + z1) / 2), V(.06, .008, Math.hypot(x1 - x0, z1 - z0) + .02), C('#c8b08a'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); busy.push({ x: x0, z: z0, r: .06 }); if (i % 3 === 1) { person(b, x0, z0, i, hy(x0, z0) - .01); if (i % 2) { b.shape('cyl12', V(x0 - .03, T + hy(x0, z0) + .005, z0), V(.015, .003, .015), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); b.shape('cyl12', V(x0 + .03, T + hy(x0, z0) + .005, z0), V(.015, .003, .015), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); } } }
    // abajo, asoma la ciudad
    for (let k = 0; k < 6; k++) { const x = -1.8 + k * .7, z = 1.85 - (k % 2) * .15; if (!inF(x, z, .15) || hits(busy, x, z, -.05)) continue; edificio(b, r, x, z, .3, .24, .2 + r() * .35, 0); busy.push({ x, z, r: .18 }); }
    // el bosque de pinos y encinos
    for (const [x, z] of puntos(.28, r)) { if (at(x, z) === 'town' || hits(busy, x, z, .02) || r() < .15) continue; const y = T + hy(x, z) - .02; if (r() < .65) fir(b, x, y, z, 1.4 + r() * .4, r); else tree(b, x, y, z, 1.9, r, ['#4f7a3a', '#5a7a40'][Math.floor(r() * 2)]); busy.push({ x, z, r: .09 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Santiago =====================
  // El pueblo mágico manda: la parroquia de Santiago Apóstol blanca con su torre de cantera, frente a la plaza con su
  // kiosko, sus nogales y sus bancas; las casas de sillar y adobe con techos de teja y sus portales; las calles
  // empedradas con la gente, el puesto de nieves; detrás, los picos de la Sierra Madre en capas, altos y grises.
  function santiago7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13120);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 13120, W.piso);
    const busy = [];
    // los picos de la Sierra Madre detrás
    pico(b, -1.3, -2.1, .8, 8, .14, { sq: .45 }); pico(b, -.2, -2.25, .75, 9, .15, { sq: .45 }); pico(b, 1.0, -2.15, .8, 7, .14, { sq: .45 });
    busy.push({ x: -.2, z: -2.15, r: .8 }, { x: -1.3, z: -2.1, r: .6 }, { x: 1.0, z: -2.15, r: .6 });
    // la parroquia blanca con su torre de cantera
    iglesia(b, -.1, -1.0, { w: .32, l: .55, h: .28, col: '#f8f5ee', trim: '#c8b494', front: '#f4efe4', dome: '#e8dcc4', roof: '#d8ccb4', towers: 1, th: .72, tw: .13, r });
    busy.push({ x: -.1, z: -1.0, r: .42 });
    // la plaza con su kiosko, los nogales y las bancas
    const PX = -.05, PZ = .3;
    b.shape('box', V(PX, T + .002, PZ), V(1.3, .008, 1.0), C('#e8dcc4'));
    kiosko(b, PX, PZ, .85, '#a8443a'); busy.push({ x: PX, z: PZ, r: .26 });
    for (const [dx, dz] of [[-.45, -.3], [.45, -.3], [-.45, .32], [.45, .32]]) { tree(b, PX + dx, T, PZ + dz, 2.3, r, ['#4f7a3a', '#5a8442'][Math.floor(r() * 2)]); busy.push({ x: PX + dx, z: PZ + dz, r: .14 }); }
    for (const [x, z, a] of [[-.62, 0, 1.57], [.62, 0, -1.57], [0, -.45, 0], [0, .47, 3.14]]) { banca(b, PX + x, PZ + z, a); person(b, PX + x, PZ + z, Math.floor(r() * 6)); }
    { const x = .5, z = .85; stall(b, x, z, 0, '#2fa3d9'); for (let k = 0; k < 4; k++) b.shape('cyl12', V(x - .03 + k * .02, T + .06, z), V(.008, .02, .008), C(['#f4b6c8', '#f2c230', '#a6d8a0', '#fbfaf6'][k])); person(b, x, z + .1, 3); busy.push({ x, z, r: .1 }); }
    gente(b, r, 22, () => { const x = PX + (r() - .5) * 1.3, z = PZ + (r() - .5) * 1.0; return hits(busy, x, z, -.03) ? null : [x, z]; });
    // las casas de sillar y adobe con techo de teja y portales alrededor
    for (const [x, z, a, w] of [[-1.15, .25, 1.57, .75], [1.1, .25, -1.57, .75], [-.05, 1.3, 3.14, .9]]) { if (!inF(x, z, .2)) continue; const s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x - s * .05, T - .02, z - c * .05), V(w, .24, .22), C(['#e8dcc0', '#f2e2c4', '#d8b898'][Math.floor(r() * 3)]), { rot: E(0, a, 0) }); b.gable(x - s * .05, T + .22, z - c * .05, w + .04, .26, .08, C('#b5553a'), a); arcos(b, x + s * .07 - c * w * .45, z + c * .07 + s * w * .45, x + s * .07 + c * w * .45, z + c * .07 - s * w * .45, Math.round(w / .12), .15, '#ece2cc', true); busy.push({ x, z, r: .2 }, { x: x - c * w * .3, z: z + s * w * .3, r: .18 }, { x: x + c * w * .3, z: z - s * w * .3, r: .18 }); }
    grove(b, r, busy, { step: .28, keep: .8, m: .08, test: (x, z) => !hits(busy, x, z, .05), plant: (x, z) => { if (r() < .7 && mancha(x, z) > .3) casaTeja(b, r, x, z, Math.atan2(PX - x, PZ - z), { col: ['#e8dcc0', '#f2e2c4', '#d8b898', '#f8f5ee'][Math.floor(r() * 4)] }); else tree(b, x, T, z, 1.9, r, '#5f8a44'); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cañón de Matacanes =====================
  // El cañón manda: el río de agua turquesa que baja entre dos paredes de roca altas, de poza en poza, con los
  // saltos y la cascada donde bajan a rapel; los aventureros con su casco, su chaleco y su traje brincando desde las
  // rocas al agua y nadando en fila detrás del guía; la cueva de la entrada; arriba, el bosque de la sierra.
  function matacanes7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13130);
    const rio = z => Math.sin(z * 1.1) * .3 - .05;
    const W = cunas(FLOWER7, lado(FLOWER7, MATACANES, (x, z) => Math.abs(x - rio(z)) < .45 ? 'water' : x > rio(z) ? 'forest' : 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => MATACANES(k)), 13130, W.piso);
    const busy = [];
    // el río turquesa, de poza en poza, con sus saltos
    for (let z = -2.6; z < 2.6; z += .12) { const x = rio(z); if (!inF(x, z, -.05)) continue; b.shape('box', V(x, YW + .003, z), V(.62, .004, .14), C(['#4ac0c0', '#3ab0b8', '#5acac8'][Math.floor(r() * 3)]), { rot: E(0, -Math.atan(Math.cos(z * 1.1) * .33), 0) }); }
    for (const z of [-1.2, .1, 1.3]) { const x = rio(z); b.shape('box', V(x, YW - .02, z), V(.62, .06, .06), C(ROCA[1])); for (let k = 0; k < 5; k++) foam(b, x - .24 + k * .12, YW + .005, z + .06, .08, 0); }
    busyLine(busy, rio(-2.6), -2.6, rio(2.6), 2.6, .35);
    // las paredes altas de roca a los dos lados
    for (let z = -2.5; z < 2.5; z += .2) for (const sd of [-1, 1]) { const x = rio(z) + sd * (.42 + Math.abs(Math.sin(z * 3)) * .08); if (!inF(x, z, -.15)) continue; const h = .55 + Math.sin(z * 2 + sd) * .12 + r() * .06; b.shape('box', V(x + sd * .12, T - .02, z), V(.28, h + .02, .22), C(ROCA[Math.floor(r() * 4)]), { rot: E(0, (r() - .5) * .2, 0) }); b.shape('box', V(x + sd * .12, T + h, z), V(.27, .015, .21), C(sd > 0 ? '#4f7a3a' : '#6a8a48')); busy.push({ x: x + sd * .12, z, r: .16 }); }
    // la cascada del rapel con la cuerda y el que baja
    { const z = -.55, x = rio(z) + .35; for (let k = 0; k < 4; k++) b.shape('box', V(x - .08 - k * .03, YW, z + (k % 2) * .02), V(.03, .6, .02), C(k % 2 ? '#e8f4f6' : '#d8eef2')); bar(b, V(x, T + .62, z), V(x - .1, YW + .1, z + .02), .002, '#f2c230'); person(b, x - .06, z + .03, 2, .3); b.shape('cyl12', V(x - .06, T + .362, z + .03), V(.014, .01, .014), C('#e8433a')); }
    // los aventureros: brincando desde las rocas, nadando en fila detrás del guía
    const aventurero = (x, y, z, i) => { person(b, x, z, 7, y); b.shape('box', V(x, T + y + .025, z), V(.03, .025, .022), C('#f07a1a')); b.shape('cyl12', V(x, T + y + .062, z), V(.014, .01, .014), C(COLOR[i % 6])); };
    for (const [z, sd, h] of [[.6, -1, .5], [-1.6, 1, .45]]) { const x = rio(z) + sd * .38; aventurero(x, h, z, Math.floor(r() * 6)); aventurero(x - sd * .14, h * .5, z + .05, Math.floor(r() * 6)); }
    for (let k = 0; k < 8; k++) { const z = 1.9 - k * .2, x = rio(z) + Math.sin(k) * .1; if (!inF(x, z, .05)) continue; b.shape('oct1', V(x, YW + .012, z), V(.012, .012, .012), C('#c9926a')); b.shape('oct1', V(x, YW + .003, z), V(.02, .008, .016), C('#f07a1a')); b.shape('cyl12', V(x, YW + .022, z), V(.013, .008, .013), C(COLOR[k % 6])); }
    // la cueva de la entrada
    { const z = 2.0, x = rio(z) + .42; b.shape('ico1', V(x + .1, T - .02, z), V(.3, .32, .26), C(ROCA[3])); b.shape('ico1', V(x - .03, YW + .06, z), V(.1, .1, .14), C('#2a2420')); }
    // arriba, el bosque de la sierra y el pastizal
    orilla(b, r, busy, (x, z) => Math.abs(x - rio(z)) > .75 && !hits(busy, x, z, .03), { at, keep: .75 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Presa La Boca =====================
  // El embalse manda: el agua azul que llena el valle entre los cerros, con los veleros de colores navegando, las
  // motos de agua y los esquiadores; a un lado, la cortina de la presa con su vertedor; en la orilla del norte, las
  // casas de fin de semana con sus muelles y lanchas, los sabinos y los pinos del cerro de atrás.
  function presa7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13140);
    const orZ = x => -.85 + Math.sin(x * 1.2) * .15;
    const W = cunas(FLOWER7, lado(FLOWER7, PRESA, (x, z) => z > orZ(x) ? 'water' : x > .6 ? 'grass' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => PRESA(k)), 13140, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water' && z > orZ(x) + .05;
    for (const [x, z] of puntos(.3, r)) if (agua(x, z) && r() < .55) b.shape('cyl6', V(x, YW + .003, z), V(.2, .003, .15), C(['#4a8ab0', '#3a7aa4', '#5a9ab8'][Math.floor(r() * 3)]));
    // la cortina de la presa con su vertedor
    const CX = 1.75, CZ = .7;
    b.shape('box', V(CX, YW - .02, CZ), V(.16, T - YW + .14, 1.1), C('#c8c4ba'), { rot: E(0, .5, 0) }); b.shape('box', V(CX, T + .12, CZ), V(.18, .02, 1.12), C('#a8a49a'), { rot: E(0, .5, 0) });
    for (let k = 0; k < 4; k++) b.shape('box', V(CX + .06 - k * .02, YW, CZ + .3 - k * .03), V(.04, .12, .2), C('#e8f2f4'), { rot: E(0, .5, 0) });
    busy.push({ x: CX, z: CZ, r: .5 });
    // los veleros de colores, las motos de agua y el esquiador
    const velero = (x, z, a, col) => { b.shape('box', V(x, YW + .005, z), V(.05, .025, .16), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .02, z), V(.005, .26, .005), C('#d8d8d0')); b.shape('cone4', V(x - Math.cos(a) * .045, YW + .04, z + Math.sin(a) * .045), V(.006, .24, .08), C(col), { rot: E(0, a, 0) }); };
    for (const [x, z, a, col] of [[-.9, .1, .4, '#e8433a'], [-.2, .6, .2, '#f2c230'], [.6, -.1, .6, '#2fa3d9'], [-1.4, .9, .3, '#5aa860'], [.3, 1.4, .1, '#e84a8a'], [-.6, 1.8, .5, '#fbfaf6']]) if (agua(x, z) && inF(x, z, .12)) velero(x, z, a, col);
    for (const [x, z, a] of [[1.0, .9, 1.4], [-.1, -.2, 2.0]]) if (agua(x, z)) { b.shape('box', V(x, YW + .01, z), V(.04, .025, .09), C('#e8433a'), { rot: E(0, a, 0) }); person(b, x, z, 2, YW - T + .02); foam(b, x - Math.sin(a) * .1, YW + .005, z - Math.cos(a) * .1, .1, a); }
    { const x = .8, z = .45, a = 2.4; lancha(b, x, YW + .012, z, a, '#2a6ab8', 1); bar(b, V(x - Math.sin(a) * .1, YW + .03, z - Math.cos(a) * .1), V(x - Math.sin(a) * .4, YW + .03, z - Math.cos(a) * .4), .002, '#e8e0cc'); person(b, x - Math.sin(a) * .42, z - Math.cos(a) * .42, 4, YW - T + .01); foam(b, x - Math.sin(a) * .45, YW + .005, z - Math.cos(a) * .45, .1, a); }
    // las casas de fin de semana con sus muelles y lanchas en la orilla del norte
    for (let k = 0; k < 6; k++) { const x = -1.9 + k * .6, z = orZ(x) - .35; if (!inF(x, z, .15)) continue; const a = Math.PI; b.shape('box', V(x, T, z), V(.3, .16, .22), C(['#f2ece0', '#e8c8a0', '#c8d8d8', '#f6dc98', '#fbfaf6', '#d8b898'][k])); b.gable(x, T + .16, z, .33, .25, .09, C(k % 2 ? '#b5553a' : '#5a6a7a'), 0); for (let j = 0; j < 2; j++) b.shape('box', V(x - .07 + j * .14, T + .05, z + .111), V(.06, .07, .004), C('#4a5a6a'));
      const mz = orZ(x) + .02; b.shape('box', V(x, YW + .04, mz + .18), V(.08, .015, .36), C('#a88158')); lancha(b, x + .1, YW + .012, mz + .28, 0, COLOR[k % 7], 0); busy.push({ x, z, r: .2 }); busyLine(busy, x, mz, x, mz + .36, .08); }
    gente(b, r, 8, () => { const x = -2 + r() * 3.6, z = orZ(x) - .08; return inF(x, z, .1) && !hits(busy, x, z, -.1) ? [x, z] : null; });
    // los pinos del cerro de atrás y los sabinos
    const hy = lomas(b, [[-.9, -2.0, 1.3, .6, .4, '#5f8a44'], [1.0, -1.9, 1.0, .55, .32, '#6a9548']]);
    orilla(b, r, busy, (x, z) => !agua(x, z) && z < orZ(x) - .1 && !hits(busy, x, z, .03), { at, keep: .75, y: (x, z) => T + hy(x, z) - .02 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cabrito al pastor (rincón de 3) =====================
  // La lumbre manda: el círculo de brasas de leña en el piso con los cabritos abiertos clavados en sus varas
  // inclinadas alrededor, dorándose despacio, y el cabritero volteándolos; detrás, el restaurante con su portal y
  // sus mesas de manteles a cuadros, la gente comiendo con tortillas de harina; el humo que sube.
  function cabrito3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13200);
    const W = cunas(T3, lado(T3, TP, () => 'town')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 13200, W.piso);
    const busy = [];
    // la lumbre con los cabritos en sus varas alrededor
    const LX = .5, LZ = .95;
    b.shape('cyl12', V(LX, T, LZ), V(.32, .02, .32), C('#8a8478')); b.shape('cyl12', V(LX, T + .01, LZ), V(.18, .02, .18), C('#3a302a'));
    const gl = b.glow; b.glow = 1; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; b.shape('box', V(LX + Math.cos(a) * .08, T + .03, LZ + Math.sin(a) * .08), V(.1, .025, .025), C(k % 2 ? '#e8602a' : '#f2902a'), { rot: E(0, -a, 0) }); } b.glow = gl;
    humo(b, r, LX, T + .1, LZ, 4);
    for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, x = LX + Math.cos(a) * .26, z = LZ + Math.sin(a) * .26; bar(b, V(x + Math.cos(a) * .05, T, z + Math.sin(a) * .05), V(x - Math.cos(a) * .04, T + .3, z - Math.sin(a) * .04), .006, '#8a6a48'); b.shape('box', V(x, T + .15, z), V(.08, .17, .02), C(['#b8703a', '#a8602e', '#c8803e'][k % 3]), { rot: E(-Math.sin(a) * .25, -a + Math.PI / 2, Math.cos(a) * .25) }); for (const sd of [-1, 1]) bar(b, V(x, T + .23, z), V(x + Math.sin(a) * sd * .06, T + .27, z - Math.cos(a) * sd * .06), .008, '#a8602e'); }
    person(b, LX + .38, LZ + .1, 3); bar(b, V(LX + .36, T + .04, LZ + .1), V(LX + .28, T + .12, LZ + .05), .004, '#8a6a48');
    busy.push({ x: LX, z: LZ, r: .42 });
    // el restaurante con su portal y las mesas de manteles a cuadros
    const RX = .35, RZ = .1; b.shape('box', V(RX, T, RZ - .08), V(.9, .26, .16), C('#e8dcc0')); b.gable(RX, T + .26, RZ, .95, .32, .08, C('#b5553a'), 0); arcos(b, RX - .4, RZ + .08, RX + .4, RZ + .08, 5, .17, '#f2e8d4', true);
    b.shape('box', V(RX, T + .3, RZ + .085), V(.4, .06, .006), C('#c8302a'));
    for (const [x, z] of [[.0, 1.5], [.95, 1.35], [1.3, .9], [-.05, .5]]) { if (!inT3(x, z, .12) || hits(busy, x, z, -.05)) continue; b.shape('box', V(x, T, z), V(.14, .06, .12), C('#fbfaf6')); for (let k = 0; k < 4; k++) b.shape('box', V(x - .05 + (k % 2) * .1, T + .061, z - .03 + Math.floor(k / 2) * .06), V(.04, .002, .04), C('#c8302a')); for (const sd of [-1, 1]) person(b, x + sd * .1, z, Math.floor(r() * 6)); busy.push({ x, z, r: .14 }); }
    busy.push({ x: RX, z: RZ, r: .3 }, { x: RX - .3, z: RZ, r: .2 }, { x: RX + .3, z: RZ, r: .2 });
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Glorias de Linares (rincón de 3) =====================
  // Los cazos mandan: la fábrica de dulces con los cazos de cobre grandes sobre la lumbre y las dulceras meneando la
  // leche quemada con su pala larga; la mesa donde se bolean las glorias con su nuez y la fila de dulces envueltos
  // en celofán rojo; las cajas listas, la tiendita del frente y la gente comprando.
  function glorias3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13210);
    const W = cunas(T3, lado(T3, TP, () => 'town')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 13210, W.piso);
    const busy = [];
    // la galera de la fábrica con los cazos de cobre en la lumbre
    const FX = .35, FZ = .5;
    for (const [dx, dz] of [[-.4, -.25], [.4, -.25], [-.4, .25], [.4, .25]]) b.shape('box', V(FX + dx, T, FZ + dz), V(.025, .3, .025), C('#8a6a48')); b.gable(FX, T + .3, FZ, .9, .6, .1, C('#a8a49a'), Math.PI / 2);
    for (let k = 0; k < 3; k++) { const x = FX - .25 + k * .25, z = FZ - .05; b.shape('cyl12', V(x, T, z), V(.09, .06, .09), C('#8a8478')); const gl = b.glow; b.glow = 1; b.shape('box', V(x, T + .02, z + .09), V(.05, .025, .01), C('#e8602a')); b.glow = gl; b.shape('cyl12', V(x, T + .06, z), V(.1, .05, .1), C('#c8743a')); b.shape('cyl12', V(x, T + .109, z), V(.085, .004, .085), C('#c8945a')); person(b, x, z + .15, k + 2); bar(b, V(x, T + .05, z + .13), V(x - .02, T + .12, z + .02), .004, '#a88158'); humo(b, r, x, T + .14, z, 2); }
    // la mesa donde se bolean las glorias y los dulces envueltos en celofán rojo
    b.shape('box', V(FX, T, FZ + .32), V(.6, .07, .12), C('#a88158'));
    for (let k = 0; k < 12; k++) b.shape('ico0', V(FX - .26 + k * .047, T + .085, FZ + .32 + (k % 2 ? .02 : -.02)), V(.016, .014, .016), C(k % 3 ? '#d8302a' : '#c8945a'));
    for (let k = 0; k < 3; k++) person(b, FX - .2 + k * .2, FZ + .44, k + 4);
    busy.push({ x: FX, z: FZ, r: .5 });
    // las cajas listas y la tiendita del frente con la gente comprando
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) b.shape('box', V(1.05 + i * .07, T + j * .04, .9), V(.06, .038, .05), C(j % 2 ? '#fbfaf6' : '#d8302a'));
    const TX = .6, TZ = 1.45; b.shape('box', V(TX, T, TZ - .08), V(.5, .22, .14), C('#f2e6cc')); b.shape('box', V(TX, T + .22, TZ - .08), V(.54, .02, .2), C('#d8302a')); b.shape('box', V(TX, T, TZ + .02), V(.42, .08, .08), C('#a88158'));
    for (let k = 0; k < 8; k++) b.shape('ico0', V(TX - .17 + k * .05, T + .095, TZ + .02), V(.016, .014, .016), C('#d8302a'));
    b.shape('box', V(TX, T + .19, TZ + .0), V(.3, .05, .004), C('#fbfaf6'));
    for (let k = 0; k < 4; k++) person(b, TX - .15 + k * .1, TZ + .16, k);
    busy.push({ x: TX, z: TZ, r: .3 }, { x: 1.12, z: .9, r: .14 });
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Carne asada con discada (rincón de 3) =====================
  // El asador manda: el asador de tambo con la carne y las cebollitas sobre la parrilla, echando humo, y a su lado
  // el disco de arado en sus patas con la discada; el señor de sombrero con las pinzas; la familia sentada en la
  // mesa larga del patio bajo el árbol, la hielera, la troca estacionada y los niños jugando.
  function asado3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13220);
    const W = cunas(T3, lado(T3, TP, () => 'town')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 13220, W.piso);
    const busy = [];
    b.shape('box', V(.5, T + .002, .85), V(1.3, .008, 1.1), C('#c8bca8'));
    // el asador de tambo con la carne y el disco con la discada
    const AX = .2, AZ = .6;
    b.shape('cyl12', V(AX, T + .14, AZ), V(.1, .26, .1), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); for (const sd of [-1, 1]) b.shape('box', V(AX + sd * .1, T, AZ), V(.012, .14, .1), C('#3a3a3a'));
    for (let k = 0; k < 5; k++) b.shape('box', V(AX - .09 + k * .045, T + .245, AZ), V(.035, .008, .07), C(k % 2 ? '#8a3a2a' : '#a8482e'));
    for (let k = 0; k < 4; k++) b.shape('ico0', V(AX - .06 + k * .04, T + .25, AZ + .05), V(.012, .01, .012), C('#e8e0c8')); humo(b, r, AX, T + .3, AZ, 4);
    const DX = .55, DZ = .45; for (let k = 0; k < 3; k++) { const a = k * 2.094; bar(b, V(DX + Math.cos(a) * .1, T, DZ + Math.sin(a) * .1), V(DX, T + .14, DZ), .008, '#3a3a3a'); } b.shape('cyl12', V(DX, T + .14, DZ), V(.1, .02, .1), C('#3a3a3a')); b.shape('cyl12', V(DX, T + .155, DZ), V(.08, .006, .08), C('#8a4a2a')); for (let k = 0; k < 6; k++) b.shape('ico0', V(DX + Math.cos(k) * .05, T + .162, DZ + Math.sin(k) * .05), V(.012, .008, .012), C(['#5aa848', '#e8c040', '#c8302a'][k % 3]));
    { const x = AX + .1, z = AZ + .15; person(b, x, z, 3); b.shape('cyl12', V(x, T + .062, z), V(.03, .006, .03), C('#e8dcb8')); b.shape('cyl6', V(x, T + .066, z), V(.014, .014, .014), C('#e8dcb8')); }
    busy.push({ x: AX, z: AZ, r: .18 }, { x: DX, z: DZ, r: .14 });
    // la mesa larga del patio bajo el árbol con la familia, la hielera y los niños
    const MX = .5, MZ = 1.25; b.shape('box', V(MX, T, MZ), V(.5, .07, .16), C('#a88158')); for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) person(b, MX - .18 + k * .12, MZ + sd * .12, k * 2 + (sd > 0 ? 1 : 0));
    for (let k = 0; k < 4; k++) b.shape('cyl12', V(MX - .16 + k * .11, T + .07, MZ), V(.01, .025, .01), C('#a85a2a'));
    tree(b, MX + .35, T, MZ - .25, 2.4, r, '#4f7a3a'); busy.push({ x: MX, z: MZ, r: .3 }, { x: MX + .35, z: MZ - .25, r: .14 });
    b.shape('box', V(.95, T, .75), V(.1, .07, .07), C('#2fa3d9')); b.shape('box', V(.95, T + .07, .75), V(.1, .01, .07), C('#fbfaf6'));
    for (let k = 0; k < 3; k++) person(b, .2 + k * .09, 1.65 + (k % 2) * .06, k + 2, -.015);
    // la troca estacionada
    troca(b, 1.35, 1.0, -.5, '#c8302a'); busy.push({ x: 1.35, z: 1.0, r: .14 }, { x: .95, z: .75, r: .08 });
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05) && (x > 1.2 || z < .25 || z > 1.8), { at, keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Rancho norteño (rincón de 3) =====================
  // El papalote manda: la torre de fierro alta con su rueda de aspas girando al viento (se mueve) y su veleta,
  // sacando agua a la pila redonda de piedra y al bebedero; el ganado tomando agua, el vaquero a caballo, la cerca
  // de alambre; alrededor, el monte de mezquites, nopales y magueyes.
  function rancho3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13230);
    const W = cunas(T3, lado(T3, RANCHO, () => 'desert')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(RANCHO)), 13230, W.piso);
    const busy = [];
    // el papalote: la torre de fierro, la plataforma y la veleta (la rueda gira aparte)
    const PX = .3, PZ = .55, PH = .75;
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(b, V(PX + u * .08, T, PZ + v * .08), V(PX + u * .015, T + PH, PZ + v * .015), .006, '#6a6460');
    for (let k = 1; k < 4; k++) { const y = T + PH * k / 4, w = .16 - k * .03; b.shape('box', V(PX, y, PZ), V(w, .006, w), C('#6a6460')); }
    b.shape('box', V(PX, T + PH, PZ), V(.04, .03, .06), C('#5a5a5a')); b.shape('box', V(PX, T + PH + .015, PZ - .12), V(.004, .06, .14), C('#c8302a'));
    // la pila redonda de piedra, el bebedero y el ganado tomando agua
    b.shape('cyl12', V(PX + .4, T, PZ + .1), V(.18, .08, .18), C('#b8a888')); b.shape('cyl12', V(PX + .4, T + .002, PZ + .1), V(.16, .082, .16), C('#6aa0a0'));
    bar(b, V(PX + .02, T + .05, PZ), V(PX + .24, T + .07, PZ + .1), .006, '#5a5a5a');
    b.shape('box', V(PX + .45, T, PZ + .45), V(.5, .05, .08), C('#a8a49a')); b.shape('box', V(PX + .45, T + .002, PZ + .45), V(.46, .05, .06), C('#6aa0a0'));
    for (let k = 0; k < 4; k++) cow(b, PX + .25 + k * .14, T, PZ + .58, Math.PI, r);
    busy.push({ x: PX, z: PZ, r: .14 }, { x: PX + .4, z: PZ + .1, r: .2 }, { x: PX + .45, z: PZ + .5, r: .3 });
    // el vaquero a caballo y la cerca de alambre
    cow(b, .2, T, 1.35, .8, r, true); person(b, .2, 1.35, 3, .07); b.shape('cyl12', V(.2, T + .132, 1.35), V(.03, .006, .03), C('#e8dcb8'));
    for (let k = 0; k < 10; k++) { const x = -.3 + k * .2, z = 1.75 - k * .08; if (!inT3(x, z, .03)) continue; b.shape('box', V(x, T, z), V(.012, .09, .012), C('#7a5a3a')); if (k < 9) for (const y of [.035, .07]) bar(b, V(x, T + y, z), V(x + .2, T + y, z - .08), .001, '#8a8478'); }
    // el monte de mezquites, nopales y magueyes
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .6 });
    g.add(mesh(b));
    // la rueda de aspas girando
    const wb = new Builder(); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; wb.shape('box', V(Math.cos(a) * .07, Math.sin(a) * .07, 0), V(.022, .1, .004), C('#d8d8d0'), { rot: E(0, .4, a - Math.PI / 2) }); } wb.shape('cyl12', V(0, 0, 0), V(.02, .02, .02), C('#5a5a5a'), { rot: E(Math.PI / 2, 0, 0) });
    const rueda = mesh(wb); rueda.position.set(PX, T + PH + .02, PZ + .05); g.add(rueda);
    g.userData.update = t => { rueda.rotation.z = t * 1.6; };
    g.userData.update(0);
    return g;
  }

  // ===================== Béisbol de barrio (rincón de 3) =====================
  // El diamante manda: el campo de tierra con su pasto, las bases y el montículo, el pitcher lanzando, el bateador
  // en el home con el catcher y el ampáyer, los jugadores en sus posiciones; las gradas llenas de gente, las torres
  // de luz encendidas, la malla detrás del home y el marcador.
  function beisbol3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13240);
    const W = cunas(T3, lado(T3, TP, () => 'grass')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 13240, W.piso);
    const busy = [];
    // el diamante: pasto, tierra, bases y montículo (home abajo, hacia la cámara)
    const HX = .5, HZ = 1.45, A = Math.PI; // el campo se abre hacia atrás
    b.shape('cyl12', V(HX, T + .002, HZ - .55), V(.75, .006, .75), C('#6a9a4a'));
    b.shape('box', V(HX, T + .004, HZ - .38), V(.5, .006, .5), C('#c89a6a'), { rot: E(0, .785, 0) }); b.shape('box', V(HX, T + .006, HZ - .38), V(.34, .006, .34), C('#6a9a4a'), { rot: E(0, .785, 0) });
    const BASES = [[HX, HZ - .02], [HX + .26, HZ - .38], [HX, HZ - .74], [HX - .26, HZ - .38]];
    for (const [x, z] of BASES) b.shape('box', V(x, T + .008, z), V(.035, .006, .035), C('#fbfaf6'), { rot: E(0, .785, 0) });
    b.shape('cyl12', V(HX, T + .006, HZ - .4), V(.06, .015, .06), C('#c89a6a'));
    const jugador = (x, z, i) => { person(b, x, z, i); b.shape('cyl12', V(x, T + .062, z), V(.014, .008, .014), C('#2a4a8a')); };
    jugador(HX, HZ - .4, 0); bar(b, V(HX + .015, T + .05, HZ - .4), V(HX + .03, T + .07, HZ - .38), .004, '#c9926a');
    person(b, HX + .04, HZ + .02, 4); bar(b, V(HX + .04, T + .045, HZ + .02), V(HX + .09, T + .09, HZ - .02), .005, '#a8805a');
    person(b, HX, HZ + .1, 1, -.02); person(b, HX, HZ + .17, 7);
    for (const [x, z] of [[HX + .28, HZ - .4], [HX + .12, HZ - .62], [HX - .12, HZ - .62], [HX - .28, HZ - .4], [HX - .45, HZ - .9], [HX, HZ - 1.05], [HX + .45, HZ - .9]]) jugador(x, z, 0);
    busy.push({ x: HX, z: HZ - .55, r: .8 });
    // la malla detrás del home y las gradas llenas
    for (let k = 0; k < 7; k++) { const a = -.6 + k * .2, x = HX + Math.sin(a) * .3, z = HZ + .25 + Math.cos(a) * .02; b.shape('box', V(x, T, z), V(.006, .24, .006), C('#5a5a5a')); }
    b.shape('box', V(HX, T + .12, HZ + .26), V(.6, .24, .004), C('#c8ccd0'));
    for (const sd of [-1, 1]) { const x = HX + sd * .62, z = HZ - .1, a = sd * .785; for (let p = 0; p < 4; p++) { b.shape('box', V(x + sd * p * .05, T + p * .05, z + p * .05), V(.5, .05, .07), C('#c8c4ba'), { rot: E(0, a, 0) }); for (let k = 0; k < 6; k++) person(b, x + sd * p * .05 + Math.cos(a) * (-.2 + k * .08), z + p * .05 - Math.sin(a) * (-.2 + k * .08), k + p, p * .05 + .05); } busy.push({ x, z, r: .32 }); }
    // las torres de luz encendidas y el marcador
    const gl = b.glow;
    for (const [x, z] of [[HX - .9, HZ - .9], [HX + .9, HZ - .9]]) { if (!inT3(x, z, .05)) continue; b.shape('box', V(x, T, z), V(.02, .7, .02), C('#8a8478')); b.glow = 1; b.shape('box', V(x, T + .7, z), V(.12, .06, .02), C('#fff4c8')); b.glow = gl; }
    { const x = HX, z = HZ - 1.25; if (inT3(x, z, .05)) { b.shape('box', V(x, T, z), V(.015, .2, .015), C('#5a5a5a')); b.shape('box', V(x, T + .2, z), V(.3, .12, .02), C('#2a4a3a')); b.glow = 1; for (let k = 0; k < 4; k++) b.shape('box', V(x - .1 + k * .065, T + .25, z + .012), V(.04, .03, .004), C('#f2c230')); b.glow = gl; } }
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at: () => 'town', keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Elotes y raspados (rincón de 3) =====================
  // Los carritos mandan (rehecho 5 dic): dos carritos grandes con su sombrilla de colores en la plaza. El de elotes
  // con su olla de peltre humeante, los elotes en su palo bañados de mayonesa, queso y chile, los vasos de esquite y
  // los frascos; el de raspados con el bloque de hielo, el cepillo y la repisa de botellas de jarabe de todos
  // colores. La fila de niños con su vaso, el señor de la bicicleta de paletas, las bancas y los árboles de la plaza.
  function elotes3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(13250);
    const W = cunas(T3, lado(T3, TP, () => 'town')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 13250, W.piso);
    const busy = [];
    b.shape('box', V(.5, T + .002, .85), V(1.5, .008, 1.3), C('#e8dcc4'));
    // carrito grande con su sombrilla de gajos de colores
    const carrito = (x, z, col, cols) => {
      b.shape('box', V(x, T + .05, z), V(.34, .14, .18), C(col)); b.shape('box', V(x, T + .19, z), V(.36, .012, .2), C('#e8e8e4'));
      for (const sd of [-1, 1]) b.shape('cyl12', V(x + sd * .13, T + .045, z + .1), V(.045, .01, .045), C('#3a3a3a'), { rot: E(Math.PI / 2, 0, 0) });
      b.shape('box', V(x, T + .2, z - .08), V(.008, .28, .008), C('#d8d0c0'));
      for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; b.shape('cone4', V(x + Math.cos(a) * .06, T + .46, z - .08 + Math.sin(a) * .06), V(.14, .06, .06), C(cols[k % cols.length]), { rot: E(0, -a, 0) }); }
      b.shape('cone8', V(x, T + .45, z - .08), V(.25, .07, .25), C(cols[0]));
    };
    // el carrito de elotes: la olla humeante, los elotes en su palo y los vasos de esquite
    carrito(.15, .5, '#f2c230', ['#e8433a', '#f2c230', '#5aa860']);
    b.shape('cyl12', V(.06, T + .2, .5), V(.08, .1, .08), C('#c8ccd0')); b.shape('cyl12', V(.06, T + .3, .5), V(.085, .01, .085), C('#a8aeb4')); humo(b, r, .06, T + .32, .5, 3);
    for (let k = 0; k < 5; k++) { const x = .17 + (k % 3) * .05, z = .46 + Math.floor(k / 3) * .07; b.shape('box', V(x, T + .2, z), V(.005, .05, .005), C('#d8c8a0')); b.shape('cyl12', V(x, T + .25, z), V(.02, .07, .02), C('#f2d060')); b.shape('cyl12', V(x, T + .27, z), V(.022, .03, .022), C('#f8f4e8')); b.shape('cyl12', V(x, T + .3, z), V(.021, .01, .021), C('#d8402a')); }
    for (let k = 0; k < 4; k++) { b.shape('cyl12', V(.03 + k * .05, T + .2, .58), V(.016, .035, .016), C('#fbfaf6')); b.shape('cyl12', V(.03 + k * .05, T + .235, .58), V(.015, .006, .015), C('#f2d060')); }
    person(b, .15, .34, 3);
    // el carrito de raspados: el bloque de hielo, el cepillo y la repisa de jarabes
    carrito(1.0, .8, '#2fa3d9', ['#e84a8a', '#2fa3d9', '#f2c230']);
    b.shape('box', V(.92, T + .2, .8), V(.1, .07, .08), C('#e8f6fa')); b.shape('box', V(.92, T + .275, .8), V(.04, .02, .06), C('#c8c8c0'));
    b.shape('box', V(1.08, T + .2, .74), V(.16, .01, .05), C('#a88158')); for (let k = 0; k < 6; k++) b.shape('cyl6', V(1.02 + k * .025, T + .21, .74), V(.011, .07, .011), C(['#e8433a', '#f2c230', '#5aa860', '#2fa3d9', '#e84a8a', '#f07a3a'][k]));
    person(b, 1.0, .64, 4);
    busy.push({ x: .15, z: .5, r: .24 }, { x: 1.0, z: .8, r: .24 });
    // la fila de niños con su vaso o su elote
    for (let k = 0; k < 6; k++) { const x = .3 + k * .1, z = 1.05 + (k % 2) * .05; person(b, x, z, k, -.015); if (k % 2) b.shape('cyl12', V(x + .015, T + .03, z), V(.01, .02, .01), C(['#e8433a', '#f2c230', '#5aa860', '#2fa3d9', '#e84a8a', '#f07a3a'][k])); else { b.shape('cyl12', V(x + .015, T + .035, z), V(.008, .03, .008), C('#f2d060')); } }
    // el señor de la bicicleta de paletas
    { const x = 1.35, z = 1.35; b.shape('box', V(x, T + .06, z), V(.1, .07, .08), C('#fbfaf6')); for (const sd of [-1, 1]) b.shape('cyl12', V(x + sd * .06, T + .03, z + .05), V(.03, .004, .03), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); person(b, x, z - .08, 2, .02); busy.push({ x, z, r: .1 }); }
    // las bancas y los árboles de la plaza
    for (const [x, z, a] of [[-.05, 1.4, 0], [.55, 1.65, 0]]) { if (!inT3(x, z, .1)) continue; banca(b, x, z, a); person(b, x, z, Math.floor(r() * 6)); busy.push({ x, z, r: .1 }); }
    for (const [x, z] of [[.15, 1.75], [1.25, .4], [-.15, .9]]) { if (!inT3(x, z, .1)) continue; parkTree(b, x, z, 1.1, r); busy.push({ x, z, r: .14 }); }
    gente(b, r, 6, () => { const x = -.1 + r() * 1.5, z = .3 + r() * 1.4; return hits(busy, x, z, -.02) || !inT3(x, z, .15) ? null : [x, z]; });
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05) && (z < .2 || z > 1.9 || x > 1.6), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  return {
    nl_silla7: { name: 'Cerro de la Silla · 7', cells: FLOWER7, make: silla7 },
    nl_faro7: { name: 'Macroplaza y Faro del Comercio · 7', cells: FLOWER7, make: faro7 },
    nl_fundidora7: { name: 'Parque Fundidora · 7', cells: FLOWER7, make: fundidora7 },
    nl_grutas7: { name: 'Grutas de García · 7', cells: FLOWER7, make: grutas7 },
    nl_cola7: { name: 'Cascada Cola de Caballo · 7', cells: FLOWER7, make: cola7 },
    nl_barrio7: { name: 'Barrio Antiguo · 7', cells: FLOWER7, make: barrio7 },
    nl_santalucia7: { name: 'Paseo Santa Lucía · 7', cells: FLOWER7, make: santalucia7 },
    nl_catedral7: { name: 'Catedral de Monterrey · 7', cells: FLOWER7, make: catedral7 },
    nl_puente7: { name: 'Puente de la Unidad · 7', cells: FLOWER7, make: puente7 },
    nl_obispado7: { name: 'El Obispado · 7', cells: FLOWER7, make: obispado7 },
    nl_potrero7: { name: 'Potrero Chico · 7', cells: FLOWER7, make: potrero7 },
    nl_chipinque7: { name: 'Chipinque · 7', cells: FLOWER7, make: chipinque7 },
    nl_santiago7: { name: 'Santiago · 7', cells: FLOWER7, make: santiago7 },
    nl_matacanes7: { name: 'Cañón de Matacanes · 7', cells: FLOWER7, make: matacanes7 },
    nl_presa7: { name: 'Presa La Boca · 7', cells: FLOWER7, make: presa7 },
    nl_cabrito3: { name: 'Cabrito al pastor · 3', cells: T3, make: cabrito3 },
    nl_glorias3: { name: 'Glorias de Linares · 3', cells: T3, make: glorias3 },
    nl_asado3: { name: 'Carne asada con discada · 3', cells: T3, make: asado3 },
    nl_rancho3: { name: 'Rancho norteño · 3', cells: T3, make: rancho3 },
    nl_beisbol3: { name: 'Béisbol de barrio · 3', cells: T3, make: beisbol3 },
    nl_elotes3: { name: 'Elotes y raspados · 3', cells: T3, make: elotes3 },
  };
}
