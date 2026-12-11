// Un solo archivo por estado (5 dic): aquí están todas las joyas y rincones de Colima, hechos a mano (joyas de 7,
// rincones de 3; ids de estados-piezas.js con su huella: col_fuego7, col_salinas3…). Los dos volcanes (el de
// Fuego, siempre humeando, y el Nevado), los pueblos blancos de teja al pie, los jardines de palmeras de la
// capital, las zonas de tumbas de tiro y la costa de arena negra con sus olas, el puerto de Manzanillo y el pez
// vela. El monumento manda, con espacio abierto y gente; la pieza va llena pero sin relleno diminuto y apretado
// (la tinta solo marca siluetas); orillas que no se notan. Herramientas comunes en mano-kit.js (la costa del
// Pacífico viene de Nayarit).
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { palm, foam, fir, snowFir, coffee, cornLite, mangrove, papelPicado } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste (los tramos de engine.js)
const SIDE = (...t) => k => t[k];
const TP = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const COSTA = SIDE('beach', 'beach', 'beach', 'beach', 'grass', 'beach');
const MONTE = SIDE('grass', 'forest', 'grass', 'forest', 'grass', 'grass');
const NEVADO = SIDE('grass', 'forest', 'forest', 'forest', 'grass', 'forest');
const BOSQUE = SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass');
const CAMPO = SIDE('field', 'field', 'grass', 'field', 'town', 'field');
const SELVA = SIDE('jungle', 'jungle', 'grass', 'jungle', 'water', 'jungle');
const SALINA = SIDE('water', 'water', 'beach', 'grass', 'grass', 'water');
const PIEDRA = ['#b8ad98', '#a89c86', '#c4b8a2', '#9c907a'];
const CANTO = ['#a8a49a', '#9a968c', '#b4b0a4', '#8c887e']; // cantos rodados de río
const BLANCO = '#f8f5ee', BLANCO2 = '#ebe6da', VERDE = '#3f7a54', TEJA = '#b5553a', TEJA2 = '#a4482f', OSCURO = '#3a2e26';
const ARENA_N = ['#5a524a', '#4e4740', '#645c52']; // la arena negra volcánica
const COLOR = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#e84a8a', '#9b59b6', '#fbf6ec'];
const BARRO = ['#b5553a', '#c0603e', '#a84c32']; // el barro rojo bruñido de los perritos
const VOLC_C = ['#6a625b', '#7a7068', '#5e5650'];

export function colPiezas(K) {
  const { T, mesh, floorBlend, person, strip, parkTree } = K;
  const { inF, hits, outerOf, grove, busyLine, humo, banca, iglesia, kiosko, fuente, stall, arcos, globero, T3, inT3, out3, fill3, gente,
    cunas, conMar, puntos, puntos3, YW, YB, sombrilla, selva, mancha, ondula, lado, lancha, cayuco, garza, pelicano,
    junto, pacifico, estero, roca, pena, volando, casaTeja, tabla, surfista, nadador, paseo } = manoKit(K);

  // ---------- reusables de Colima ----------
  // lo que crece en la orilla según el terreno
  const planta = (b, r, busy, at, yy) => (x, z) => {
    const y = typeof yy === 'function' ? yy(x, z) : yy, t = at ? at(x, z) : 'grass';
    if (t === 'jungle') selva(b, r, x, z, y);
    else if (t === 'beach') { if (r() < .6) palm(b, x, YB, z, 1.2 + r() * .3, r); else return; }
    else if (t === 'forest') { if (r() < .55) fir(b, x, y, z, 1.4 + r() * .4, r); else tree(b, x, y, z, 1.9 + r() * .4, r, ['#5a7a40', '#647f44', '#4f6f3a'][Math.floor(r() * 3)]); }
    else if (t === 'field') { if (r() < .4) tree(b, x, y, z, 1.6, r, '#6a8a48'); else return; }
    else if (t === 'water' || t === 'sea') return;
    else if (t === 'town') { if (r() < .5) casaBlanca(b, r, x, z, Math.atan2(-x, -z)); else tree(b, x, y, z, 1.8, r, '#5f8a44'); }
    else { if (r() < .4) tree(b, x, y, z, 1.8, r, '#6a8a48'); else if (r() < .35) palm(b, x, y, z, 1.2, r); else return; }
    busy.push({ x, z, r: .11 });
  };
  const orilla = (b, r, busy, test, { at = null, keep = .6, y = T, m = .05, step = .26 } = {}) => grove(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const orilla3 = (b, r, busy, test, { at = null, keep = .6, y = T, m = .06, step = .26 } = {}) => fill3(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inT3(x, z, .35) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const loma = LOM => (x, z) => { let m = 0; for (const [lx, lz, rx, rz, h] of LOM) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
  const lomas = (b, LOM) => { for (const [x, z, rx, rz, h, col] of LOM) b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C(col)); return loma(LOM); };
  // casa blanca de los pueblos de Colima: muros encalados, zoclo verde o rojo, techo de teja y puerta de madera
  const casaBlanca = (b, r, x, z, a, { w = .2, d = .16, h = .14, y = T } = {}) => {
    const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0);
    b.shape('box', V(x, y - .02, z), V(w, h + .02, d), C(r() < .8 ? BLANCO : BLANCO2), { rot: R }); b.shape('box', V(x, y - .02, z), V(w + .004, .045, d + .004), C(r() < .6 ? VERDE : '#a8443a'), { rot: R });
    b.gable(x, y + h, z, w + .03, d + .03, .07, C(r() < .5 ? TEJA : TEJA2), a);
    b.shape('box', V(x + s * (d / 2 + .002) - c * w * .2, y, z + c * (d / 2 + .002) + s * w * .2), V(.04, .085, .004), C('#6a4a30'), { rot: R });
    b.shape('box', V(x + s * (d / 2 + .002) + c * w * .2, y + .045, z + c * (d / 2 + .002) - s * w * .2), V(.04, .05, .004), C('#6a4a30'), { rot: R });
  };
  // el volcán de Fuego (o el Nevado) a lo lejos: cono, punta oscura o nevada y su fumarola
  const volcanLejos = (b, r, x, z, R, h, { nieve = false, humea = true } = {}) => {
    b.shape('cone8', V(x, T - .02, z), V(R, h, R * .8), C('#7a8a5a')); b.shape('cone8', V(x, T - .02 + h * .5, z), V(R * .52, h * .5, R * .42), C(nieve ? '#f4f6f8' : '#6e6660'));
    if (humea) for (let k = 0; k < 4; k++) b.shape('oct1', V(x + k * .06, T + h + .04 + k * .07, z - k * .02), V(.07 + k * .03, .05 + k * .015, .06 + k * .025), C(k < 2 ? '#c8c4bc' : '#e0ddd6'), { sway: .5 });
  };
  // volcán en capas a lo lejos (5 dic, como el de Fuego): capas que van del verde a la ceniza, anillo del cráter y fumarola
  const volcanCapas = (b, r, x, z, R, n, dh, { nieve = false, sq = .8 } = {}) => {
    const CO = ['#6f9248', '#7a9450', '#8a9058', '#8e8a6a', '#8a8278', '#7e766e', '#6e6660', '#625a55'];
    const RI = i => R * (1 - i / n * .8);
    for (let i = 0; i < n; i++) b.shape('cyl12', V(x, T - .02 + i * dh, z), V(RI(i), dh + .02, RI(i) * sq), C(nieve && i >= n - 2 ? '#f2f4f6' : CO[Math.min(CO.length - 1, Math.round(i / (n - 1) * (CO.length - 1)))]));
    const top = T - .02 + n * dh, rt = RI(n - 1) * .8;
    for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; b.shape('box', V(x + Math.cos(a) * rt, top, z + Math.sin(a) * rt * sq), V(.07, .04, .04), C(VOLC_C[k % 3]), { rot: E(0, -a + 1.57, 0) }); }
    b.shape('cyl12', V(x, top - .005, z), V(rt - .02, .015, (rt - .02) * sq), C('#3d3835'));
    if (!nieve) for (let k = 0; k < 6; k++) b.shape('oct1', V(x + k * .05, top + .06 + k * .08, z - k * .02), V(.06 + k * .03, .045 + k * .015, .055 + k * .025), C(k < 2 ? '#a8a49e' : '#d0ccc4'), { sway: .5 });
    return top;
  };
  // palmera real: tronco liso y alto, gris claro, con su copa al final
  const palmaReal = (b, r, x, z, s = 1, y = T) => { b.shape('cyl6', V(x, y, z), V(.022 * s, .55 * s, .022 * s), C('#c8c4b8')); b.shape('cyl6', V(x, y + .5 * s, z), V(.019 * s, .08 * s, .019 * s), C('#7a9a5a')); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + r() * .3; b.shape('cone4', V(x, y + .58 * s, z), V(.03 * s, .17 * s, .006 * s), C(['#4f9a4a', '#5aa650', '#46904a'][k % 3]), { rot: E(Math.sin(a) * 1.9, 0, -Math.cos(a) * 1.9), sway: 1.1 }); } };
  // arena negra regada sobre la playa
  const arenaNegra = (b, r, at, pts = puntos) => { for (const [x, z] of pts(.2, r)) if (at(x, z) === 'beach' && r() < .7) b.shape('cyl6', V(x, YB + .001, z), V(.16 + r() * .06, .003, .13 + r() * .05), C(ARENA_N[Math.floor(r() * 3)])); };
  // ola grande que rompe: el lomo de agua verde que se enrosca y la cresta de espuma (mira hacia la orilla, a)
  const ola = (b, x, z, a, L, H, col = '#4aa88a') => {
    const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0);
    for (let k = 0; k < 6; k++) { const f = k / 5, ang = f * 2.4, u = -Math.cos(ang) * H * .55, v = Math.sin(ang) * H; b.shape('box', V(x + s * u, YW + v * .9, z + c * u), V(L * (1 - f * .08), .04, .1), C(k > 3 ? '#9ad8c4' : col), { rot: E(-ang + .6, a, 0) }); }
    for (let k = 0; k < Math.round(L / .1); k++) b.shape('oct1', V(x + c * (-L / 2 + k * .1 + .05) + s * H * .5, YW + H * .55, z - s * (-L / 2 + k * .1 + .05) + c * H * .5), V(.05, .03, .04), C('#fbfdfc'), { sway: .3 });
    foam(b, x + s * H * .9, YW + .005, z + c * H * .9, L * .9, a + Math.PI / 2);
  };

  // ===================== Volcán de Fuego =====================
  // El volcán manda: el cono alto y empinado, verde abajo y gris de ceniza arriba, con el cráter rojo encendido y
  // la columna de ceniza que sube y se abre; por un flanco bajan los ríos de lava roja con las rocas encendidas.
  // Detrás, a la izquierda, el Nevado con su punta blanca. En la falda, la estación de monitoreo con su antena y los
  // vulcanólogos, el camino de terracería con la troca y el bosque de pino y encino.
  function fuego7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12400);
    const VX = .1, VZ = -.2;
    const W = cunas(FLOWER7, lado(FLOWER7, MONTE, () => 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => MONTE(k)), 12400, W.piso);
    const busy = [];
    // el Nevado de atrás con su nieve
    volcanLejos(b, r, -1.45, -1.75, .75, 1.0, { nieve: true, humea: false });
    // el cono en capas: verde abajo, ceniza arriba
    const CO = ['#6f9248', '#7a9450', '#8a9058', '#8e8a6a', '#8a8278', '#7e766e', '#6e6660', '#625a55', '#56504a'];
    const N = 9, DH = .13, R0 = 1.4;
    for (let i = 0; i < N; i++) { const rr = R0 * (1 - i / N * .82); b.shape('cyl12', V(VX, T - .02 + i * DH, VZ), V(rr, DH + .02, rr * .92), C(CO[i])); }
    const hy = (x, z) => { const d = Math.hypot(x - VX, (z - VZ) / .92); let k = 0; for (let i = 0; i < N; i++) if (R0 * (1 - i / N * .82) > d) k = i + 1; return k * DH; };
    const TOP = T + N * DH - .02, RT = R0 * .18;
    // el cráter encendido
    b.shape('cyl12', V(VX, TOP, VZ), V(RT, .02, RT * .92), C('#3d3835'));
    const prev = b.glow; b.glow = 1;
    b.shape('cyl12', V(VX, TOP + .01, VZ), V(RT * .7, .02, RT * .65), C('#f0602a'));
    // los ríos de lava roja bajando por el flanco
    for (const [a0, w] of [[.9, .05], [1.35, .04]]) { let px = VX + Math.cos(a0) * RT, pz = VZ + Math.sin(a0) * RT * .92; for (let k = 0; k < 14; k++) { const a = a0 + Math.sin(k * .7) * .12, d = RT + k * .085, x = VX + Math.cos(a) * d, z = VZ + Math.sin(a) * d * .92; if (!inF(x, z, .05)) break; b.shape('box', V((px + x) / 2, T + hy(x, z) - .005, (pz + z) / 2), V(w + k * .004, .02, Math.hypot(x - px, z - pz) + .02), C(k < 5 ? '#f07a2a' : k < 10 ? '#d8402a' : '#8a2a22'), { rot: E(0, Math.atan2(x - px, z - pz), 0) }); px = x; pz = z; busy.push({ x, z, r: .08 }); } }
    for (let k = 0; k < 8; k++) { const a = .7 + r() * .9, d = RT + .3 + r() * .8, x = VX + Math.cos(a) * d, z = VZ + Math.sin(a) * d * .92; if (inF(x, z, .05)) b.shape('ico0', V(x, T + hy(x, z) + .01, z), V(.03, .025, .03), C(k % 2 ? '#e8502a' : '#f2902a')); }
    b.glow = prev;
    // la columna de ceniza que sube y se abre
    for (let k = 0; k < 9; k++) { const y = TOP + .06 + k * .1, s = .08 + k * .035; b.shape('oct1', V(VX + k * .05 + Math.sin(k) * .03, y, VZ - k * .03), V(s, s * .7, s * .85), C(['#8a8580', '#9a958e', '#aaa59e', '#bdb8b0'][Math.min(3, Math.floor(k / 2.5))]), { sway: .4 }); }
    busy.push({ x: VX, z: VZ, r: .95 });
    // la estación de monitoreo con su antena y los vulcanólogos
    const SX = -1.3, SZ = .6; b.shape('box', V(SX, T, SZ), V(.24, .13, .18), C('#f2efe6')); b.shape('box', V(SX, T + .13, SZ), V(.26, .015, .2), C('#8a8478')); b.shape('box', V(SX + .16, T, SZ), V(.008, .42, .008), C('#d8d8d0')); for (let k = 0; k < 3; k++) b.shape('box', V(SX + .16, T + .2 + k * .08, SZ), V(.05, .006, .006), C('#d8d8d0'));
    b.shape('box', V(SX - .05, T + .19, SZ + .04), V(.12, .006, .07), C('#2a3a5a'), { rot: E(.5, 0, 0) });
    for (let k = 0; k < 3; k++) { person(b, SX - .1 + k * .1, SZ + .18, k + 3); b.shape('cyl12', V(SX - .1 + k * .1, T + .062, SZ + .18), V(.014, .012, .014), C('#f2c230')); }
    b.shape('box', V(SX + .02, T, SZ + .32), V(.006, .06, .006), C('#3a3a3a')); b.shape('box', V(SX + .02, T + .06, SZ + .32), V(.04, .03, .02), C('#5a5a5a'));
    busy.push({ x: SX, z: SZ, r: .26 });
    // el camino de terracería con la troca
    const CM = []; for (let i = 0; i <= 18; i++) { const t = i / 18; CM.push([-2.0 + t * 1.6 + Math.sin(t * 6) * .12, 1.6 - t * 1.0]); }
    for (let i = 0; i < CM.length - 1; i++) { const [x0, z0] = CM[i], [x1, z1] = CM[i + 1]; if (!inF(x0, z0, .05)) continue; b.shape('box', V((x0 + x1) / 2, T + .002, (z0 + z1) / 2), V(.1, .008, Math.hypot(x1 - x0, z1 - z0) + .02), C('#c8b08a'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); busy.push({ x: x0, z: z0, r: .08 }); }
    { const [x, z] = CM[8], [x1, z1] = CM[9], a = Math.atan2(x1 - x, z1 - z); b.shape('box', V(x, T + .012, z), V(.07, .04, .14), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.sin(a) * .025, T + .05, z + Math.cos(a) * .025), V(.064, .035, .06), C('#fbfaf6'), { rot: E(0, a, 0) }); }
    // el bosque de pino y encino en las faldas (la ladera alta, pelona)
    orilla(b, r, busy, (x, z) => Math.hypot(x - VX, (z - VZ) / .92) > R0 * .55 && !hits(busy, x, z, .03) && Math.hypot(x + 1.45, z + 1.75) > .7, { at: (x, z) => Math.hypot(x - VX, (z - VZ) / .92) < R0 ? 'forest' : at(x, z), keep: .7, y: (x, z) => T + hy(x, z) - .02 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Nevado de Colima =====================
  // La montaña manda: el macizo ancho y alto con la cumbre de roca cubierta de nieve y sus antenas, los pinos de
  // altura que suben hasta la nieve, el zacatonal dorado más arriba; en las faldas, el albergue de piedra con techo
  // rojo y chimenea, el jeep subiendo por la brecha, la fila de montañistas con sus mochilas hacia la cumbre.
  function nevado7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12410);
    const VX = -.15, VZ = -.4;
    const W = cunas(FLOWER7, lado(FLOWER7, NEVADO, () => 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => NEVADO(k)), 12410, W.piso);
    const busy = [];
    // el macizo: capas anchas y bajas, el zacatonal y la nieve arriba con sus picos de roca
    const CO = ['#5f8a44', '#628a46', '#6a8a4a', '#a89a5a', '#b8a868', '#8a8478', '#f2f4f6', '#f6f8fa'];
    const N = 8, DH = .13, R0 = 1.65;
    for (let i = 0; i < N; i++) { const rr = R0 * (1 - i / N * .78); b.shape('cyl12', V(VX + i * .02, T - .02 + i * DH, VZ - i * .01), V(rr, DH + .02, rr * .85), C(CO[i])); }
    const hy = (x, z) => { const d = Math.hypot(x - VX, (z - VZ) / .85); let k = 0; for (let i = 0; i < N; i++) if (R0 * (1 - i / N * .78) > d) k = i + 1; return k * DH; };
    const TOP = T + N * DH - .02;
    for (const [dx, dz, h] of [[0, 0, .32], [.18, .08, .22], [-.16, -.05, .2], [.06, -.18, .16]]) { b.shape('cone6', V(VX + .16 + dx, TOP - .04, VZ - .08 + dz), V(.14, h, .12), C('#6a645e')); b.shape('cone6', V(VX + .16 + dx, TOP - .04 + h * .45, VZ - .08 + dz), V(.08, h * .55, .07), C('#f6f8fa')); }
    for (let k = 0; k < 14; k++) { const a = r() * 6.283, d = R0 * (.3 + r() * .2); b.shape('oct1', V(VX + Math.cos(a) * d, T + hy(VX + Math.cos(a) * d, VZ + Math.sin(a) * d * .85) - .01, VZ + Math.sin(a) * d * .85), V(.1, .02, .08), C('#f6f8fa')); }
    // las antenas de la cumbre
    for (const [dx, dz] of [[-.1, .1], [.05, .15]]) { const x = VX + dx, z = VZ + dz; b.shape('box', V(x, TOP, z), V(.012, .24, .012), C('#d8d8d0')); b.shape('cyl12', V(x, TOP + .18, z + .01), V(.035, .008, .035), C('#e8e8e0'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(x + .03, TOP, z), V(.05, .05, .04), C('#c8c8c0')); }
    busy.push({ x: VX, z: VZ, r: 1.0 });
    // la fila de montañistas hacia la cumbre
    for (let k = 0; k < 7; k++) { const t = k / 7, a = 1.2 + t * .3, d = R0 * (.75 - t * .45), x = VX + Math.cos(a) * d, z = VZ + Math.sin(a) * d * .85; person(b, x, z, k, hy(x, z) - .01); b.shape('box', V(x, T + hy(x, z) + .03, z - .012), V(.018, .022, .01), C(COLOR[k % 6])); }
    // el albergue de piedra con techo rojo y chimenea
    const AX = 1.25, AZ = .55; b.shape('box', V(AX, T, AZ), V(.34, .14, .22), C(PIEDRA[1])); b.gable(AX, T + .14, AZ, .38, .26, .12, C('#b8443a'), 0); b.shape('box', V(AX + .1, T + .14, AZ - .05), V(.04, .14, .04), C(PIEDRA[3])); humo(b, r, AX + .1, T + .3, AZ - .05, 3);
    for (let k = 0; k < 3; k++) b.shape('box', V(AX - .1 + k * .1, T + .04, AZ + .111), V(.04, .06, .004), C(k === 1 ? '#5a3a2a' : '#3e4a5a'));
    for (const sd of [-1, 1]) person(b, AX + sd * .12, AZ + .2, sd > 0 ? 2 : 5);
    busy.push({ x: AX, z: AZ, r: .26 });
    // la brecha que sube con el jeep
    const CM = []; for (let i = 0; i <= 18; i++) { const t = i / 18; CM.push([AX - .1 - t * 1.0 + Math.sin(t * 7) * .15, AZ - .2 - t * .9]); }
    for (let i = 0; i < CM.length - 1; i++) { const [x0, z0] = CM[i], [x1, z1] = CM[i + 1]; b.shape('box', V((x0 + x1) / 2, T + hy(x0, z0) + .002, (z0 + z1) / 2), V(.09, .008, Math.hypot(x1 - x0, z1 - z0) + .02), C('#c8b08a'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); busy.push({ x: x0, z: z0, r: .08 }); }
    { const [x, z] = CM[9], [x1, z1] = CM[10], a = Math.atan2(x1 - x, z1 - z), y = T + hy(x, z); b.shape('box', V(x, y + .015, z), V(.07, .05, .12), C('#3a6a4a'), { rot: E(0, a, 0) }); b.shape('box', V(x, y + .065, z - Math.cos(a) * .01), V(.066, .03, .07), C('#2a3a3a'), { rot: E(0, a, 0) }); }
    // los pinos de altura hasta la nieve y el bosque de abajo
    for (const [x, z] of puntos(.22, r)) { const d = Math.hypot(x - VX, (z - VZ) / .85); if (d > R0 * .95 || d < R0 * .48 || hits(busy, x, z) || r() > .55) continue; const y = T + hy(x, z) - .02; if (d < R0 * .62) snowFir(b, x, y, z, 1.1, r); else fir(b, x, y, z, 1.5 + r() * .3, r); busy.push({ x, z, r: .1 }); }
    orilla(b, r, busy, (x, z) => Math.hypot(x - VX, (z - VZ) / .85) > R0 * .9 && !hits(busy, x, z, .03), { at, keep: .7, y: (x, z) => T + hy(x, z) - .02 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Comala, el pueblo blanco =====================
  // El pueblo blanco manda: todas las casas encaladas con techo de teja roja y zoclo verde, alrededor del jardín
  // con su kiosko y sus árboles; la parroquia de San Miguel blanca con su torre; los portales con los botaneros y
  // sus mesas; en una banca del jardín, el Juan Rulfo de bronce leyendo. Al fondo, el volcán de Fuego humeando.
  function comala7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12420);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 12420, W.piso);
    const busy = [];
    // el volcán humeando al fondo
    volcanLejos(b, r, .9, -2.05, .7, .95);
    busy.push({ x: .9, z: -2.05, r: .65 });
    // el jardín con su kiosko, sus árboles, bancas y la estatua de Rulfo
    const JX = -.1, JZ = .35;
    b.shape('box', V(JX, T + .001, JZ), V(1.3, .008, 1.0), C('#e8dcc4'));
    for (const [x, z] of [[-.4, -.25], [.4, -.25], [-.4, .25], [.4, .25]]) { b.shape('box', V(JX + x, T + .004, JZ + z), V(.38, .02, .32), C('#7ea65a')); parkTree(b, JX + x, JZ + z, 1.05, r); busy.push({ x: JX + x, z: JZ + z, r: .2 }); }
    kiosko(b, JX, JZ, .85, '#3a7a5a'); busy.push({ x: JX, z: JZ, r: .26 });
    for (const [x, z, a] of [[-.62, 0, 1.57], [.62, 0, -1.57], [0, -.47, 0], [0, .47, 3.14]]) { banca(b, JX + x, JZ + z, a); b.shape('box', V(JX + x, T, JZ + z), V(.12, .03, .035), C(VERDE), { rot: E(0, a, 0) }); }
    { const x = JX + .2, z = JZ + .47; banca(b, x, z, 0); b.shape('box', V(x + .03, T + .03, z), V(.024, .04, .024), C('#5a5040')); b.shape('oct1', V(x + .03, T + .08, z), V(.012, .012, .012), C('#5a5040')); b.shape('box', V(x + .03, T + .06, z + .02), V(.02, .004, .016), C('#5a5040')); }
    // la parroquia de San Miguel, blanca, con su torre
    iglesia(b, -.15, -1.05, { w: .32, l: .55, h: .26, col: BLANCO, trim: '#e0d8c8', front: '#f4f0e6', dome: '#f2efe6', roof: '#d8ccb4', towers: 1, th: .62, tw: .12, r });
    busy.push({ x: -.15, z: -1.05, r: .42 });
    // los portales de los botaneros con sus mesas
    const PX = 1.1, PZ = .4; b.shape('box', V(PX + .1, T, PZ), V(.24, .26, 1.0), C(BLANCO)); b.gable(PX + .1, T + .26, PZ, .28, 1.02, .08, C(TEJA), Math.PI / 2); arcos(b, PX - .04, PZ - .45, PX - .04, PZ + .45, 6, .17, BLANCO2, true);
    for (let k = 0; k < 4; k++) { const z = PZ - .33 + k * .22, x = PX - .25; b.shape('cyl12', V(x, T, z), V(.04, .05, .04), C(k % 2 ? '#e8433a' : '#f2c230')); for (const sd of [-1, 1]) person(b, x + sd * .06, z, k + (sd > 0 ? 2 : 0)); }
    busy.push({ x: PX, z: PZ - .3, r: .22 }, { x: PX, z: PZ + .3, r: .22 }, { x: PX, z: PZ, r: .22 }, { x: PX - .25, z: PZ, r: .2 });
    // los músicos del portal y la gente paseando
    for (let k = 0; k < 3; k++) { person(b, PX - .45, PZ - .1 + k * .08, k + 1); b.shape('cyl12', V(PX - .45, T + .062, PZ - .1 + k * .08), V(.025, .004, .025), C('#e8d4a0')); }
    gente(b, r, 24, () => { const x = JX + (r() - .5) * 1.4, z = JZ + (r() - .5) * 1.1; return hits(busy, x, z, -.03) ? null : [x, z]; });
    // las casas blancas de teja en las orillas
    grove(b, r, busy, { step: .28, keep: .8, m: .08, test: (x, z) => !hits(busy, x, z, .04) && (Math.abs(x - JX) > .75 || Math.abs(z - JZ) > .6), plant: (x, z) => { if (r() < .72 && mancha(x, z) > .3) casaBlanca(b, r, x, z, Math.atan2(JX - x, JZ - z)); else if (r() < .5) tree(b, x, T, z, 1.9, r, '#5f8a44'); else palm(b, x, T, z, 1.3, r); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Escultura del Pez Vela =====================
  // El pez vela manda: la escultura azul gigante del pez saltando, con su vela alta y su pico, en la plaza del
  // malecón de Manzanillo; alrededor, el jardín con sus palmas y bancas, la gente tomándose la foto; enfrente, la
  // bahía con los barcos de pesca, el crucero anclado y los pelícanos; detrás, el cerro del centro con sus casas.
  function pezvela7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12430);
    const orZ = x => .55 + Math.sin(x * .9) * .1;
    const dentro = (x, z) => z > orZ(x) + .25 ? 'sea' : z > orZ(x) ? 'beach' : z < -1.5 ? 'grass' : 'town';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 12430, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    pacifico(b, r, at);
    // el malecón con su barandal
    for (let x = -2.4; x < 2.4; x += .1) { const z = orZ(x) - .1; if (!inF(x, z, .05)) continue; b.shape('box', V(x, T - .001, z), V(.12, .012, .24), C('#e6dcc8')); b.shape('box', V(x, T, orZ(x) + .01), V(.1, .045, .012), C('#fbf8ee')); }
    busyLine(busy, -2.4, orZ(0) - .1, 2.4, orZ(0) - .1, .14);
    // la plaza y el pez vela azul saltando
    const PX = -.1, PZ = -.3;
    b.shape('cyl12', V(PX, T + .002, PZ), V(.62, .008, .52), C('#e8dcc4')); b.shape('cyl12', V(PX, T, PZ), V(.22, .06, .2), C('#d8ccb4'));
    const AZUL = '#2a6ab8', AZUL2 = '#3a84d0', y0 = T + .06, A = .5;
    const P = (u, v, w) => V(PX + Math.cos(A) * u, y0 + v, PZ - Math.sin(A) * u + w);
    // el cuerpo en arco, de la cola (abajo) a la cabeza (arriba)
    const SP = []; for (let k = 0; k <= 8; k++) { const t = k / 8; SP.push([-.34 + t * .68, .02 + Math.sin(t * Math.PI * .85) * .62 + t * .18]); }
    for (let k = 0; k < SP.length - 1; k++) { const [u0, v0] = SP[k], [u1, v1] = SP[k + 1], th = .035 + Math.sin(k / 8 * Math.PI) * .05; bar(b, P(u0, v0, 0), P(u1, v1, 0), th, k % 2 ? AZUL : AZUL2, th * .9); }
    // la vela alta del lomo
    for (let k = 1; k < 7; k++) { const [u, v] = SP[k], h = Math.sin((k - 1) / 5 * Math.PI) * .26 + .06; bar(b, P(u, v, 0), P(u - .06, v + h, 0), .022, k % 2 ? '#1f5aa0' : AZUL); }
    // el pico, la cola abierta y las aletas
    { const [u, v] = SP[8]; bar(b, P(u, v, 0), P(u + .22, v + .1, 0), .008, '#1f4a80'); }
    { const [u, v] = SP[0]; for (const sd of [-1, 1]) bar(b, P(u, v, 0), P(u - .14, v + sd * .1 - .02, 0), .02, AZUL); }
    { const [u, v] = SP[5]; for (const sd of [-1, 1]) bar(b, P(u, v - .03, 0), P(u - .1, v - .14, sd * .07), .01, AZUL2); }
    busy.push({ x: PX, z: PZ, r: .32 });
    // la gente tomándose la foto, las palmas y las bancas del jardín
    for (let k = 0; k < 8; k++) { const a = .6 + k * .3, x = PX + Math.cos(a) * .45, z = PZ + Math.sin(a) * .38; person(b, x, z, k); }
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283, x = PX + Math.cos(a) * .72, z = PZ + Math.sin(a) * .6; if (!inF(x, z, .1) || hits(busy, x, z, -.1)) continue; if (k % 2) palm(b, x, T, z, 1.6, r); else banca(b, x, z, -a + 1.57); busy.push({ x, z, r: .08 }); }
    gente(b, r, 18, () => { const x = -2.1 + r() * 4.2, z = orZ(x) - .05 - r() * .18; return hits(busy, x, z, -.1) || !inF(x, z, .15) ? null : [x, z]; });
    // la bahía: barcos de pesca, el crucero anclado y los pelícanos
    { const x = 1.25, z = 1.75, a = 1.45; if (mar(x, z)) { b.shape('box', V(x, YW - .01, z), V(.16, .1, .7), C('#fbfaf6'), { rot: E(0, a, 0) }); for (let k = 0; k < 3; k++) b.shape('box', V(x + Math.sin(a) * (-.1 + k * .04), YW + .09 + k * .06, z + Math.cos(a) * (-.1 + k * .04)), V(.13 - k * .02, .06, .44 - k * .1), C('#f4f2ec'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .03, z), V(.161, .012, .7), C('#2f5f9a'), { rot: E(0, a, 0) }); b.shape('box', V(x - Math.sin(a) * .1, YW + .27, z), V(.05, .07, .05), C('#c8302a')); } }
    for (const [x, z, a, col] of [[-1.1, 1.3, .9, '#e8433a'], [-.3, 1.7, 1.3, '#2fa3d9'], [-1.7, .95, .4, '#fbfaf6']]) if (mar(x, z) && inF(x, z, .14)) lancha(b, x, YW + .012, z, a, col, 2);
    for (let i = 0; i < 6; i++) { const x = -2 + r() * 4; pelicano(b, x, T + .04, orZ(x) + .01, 1.57 + (r() - .5)); }
    // el cerro del centro con sus casas de colores y palmas
    const hy = lomas(b, [[-.9, -1.75, 1.3, .7, .42, '#5f8a44'], [1.2, -1.55, .9, .65, .32, '#6a9548']]);
    grove(b, r, busy, { step: .27, keep: .72, m: .08, test: (x, z) => z < orZ(x) - .35 && !hits(busy, x, z, .05), plant: (x, z) => { const y = T + hy(x, z); if (r() < .55) casaTeja(b, r, x, z, Math.atan2(-x, -z + 1), { y }); else if (r() < .5) palm(b, x, y, z, 1.3, r); else tree(b, x, y, z, 1.8, r, '#5f8a44'); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // torre neoclásica de la catedral de Colima: cuerpo blanco, campanario de arcos con columnas y remate de cupulín
  const torreBlanca = (b, x, z, { y = T, w = .19, h1 = .5 } = {}) => {
    b.shape('box', V(x, y, z), V(w, h1, w), C(BLANCO)); b.shape('box', V(x, y + h1, z), V(w + .03, .022, w + .03), C(BLANCO2));
    let yy = y + h1 + .022, ww = w * .86;
    for (let k = 0; k < 2; k++) {
      b.shape('box', V(x, yy, z), V(ww, .17, ww), C(BLANCO));
      for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { b.shape('box', V(x + u * (ww / 2 + .002), yy + .03, z + v * (ww / 2 + .002)), V(v ? ww * .42 : .004, .1, u ? ww * .42 : .004), C('#5a5a60')); b.shape('cyl12', V(x + u * (ww / 2 + .003), yy + .13, z + v * (ww / 2 + .003)), V(ww * .21, .004, ww * .21), C('#5a5a60'), { rot: E(u ? 0 : Math.PI / 2, 0, u ? Math.PI / 2 : 0) }); }
      for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(x + u * ww / 2, yy, z + v * ww / 2), V(.013, .17, .013), C(BLANCO2));
      b.shape('box', V(x, yy + .17, z), V(ww + .022, .02, ww + .022), C(BLANCO2)); yy += .19; ww *= .78;
    }
    b.shape('ico1', V(x, yy, z), V(ww * .62, ww * .75, ww * .62), C('#e8dcc4')); b.shape('cyl6', V(x, yy + ww * .7, z), V(.02, .05, .02), C(BLANCO2)); b.shape('box', V(x, yy + ww * .7 + .05, z), V(.006, .06, .006), C('#3a3a3a')); b.shape('box', V(x, yy + ww * .7 + .09, z), V(.03, .006, .006), C('#3a3a3a'));
  };

  // ===================== Catedral de Colima =====================
  // La catedral manda: la fachada blanca neoclásica con sus dos torres de campanario y remate, el frontón y el
  // reloj, y detrás la cúpula grande con su linternilla; a su lado, el Palacio de Gobierno de dos pisos con sus
  // arcos. Enfrente, el atrio y la plaza con las palmeras reales altísimas en fila, las fuentes y las bancas de
  // hierro; la gente saliendo de misa, el globero, los niños con las palomas.
  function catedral7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12440);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 12440, W.piso);
    const busy = [];
    // la plaza de piso claro con las palmeras reales en fila, las fuentes y las bancas
    b.shape('box', V(0, T + .001, .45), V(2.0, .008, 1.5), C('#e8dcc4'));
    for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) { const x = sd * .75, z = -.25 + k * .32; palmaReal(b, r, x, z, 1.15); busy.push({ x, z, r: .07 }); if (k % 2) banca(b, x - sd * .14, z, 1.57); }
    for (const z of [.15, .85]) { fuente(b, 0, z, .7, '#f2ede2', '#d8cdb8'); busy.push({ x: 0, z, r: .18 }); }
    // la catedral: nave, la cúpula grande, la fachada con frontón y reloj, y las dos torres
    const CX = -.1, CZ = -1.2, FZ = CZ + .38;
    b.shape('box', V(CX, T, CZ - .1), V(.52, .34, .85), C(BLANCO)); b.shape('box', V(CX, T + .34, CZ - .1), V(.54, .02, .87), C(BLANCO2));
    b.shape('cyl12', V(CX, T + .36, CZ - .2), V(.17, .14, .17), C(BLANCO)); b.shape('ico1', V(CX, T + .5, CZ - .2), V(.17, .2, .17), C('#e8dcc4')); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; b.shape('box', V(CX + Math.cos(a) * .171, T + .42, CZ - .2 + Math.sin(a) * .171), V(.004, .06, .03), C('#5a5a60'), { rot: E(0, -a, 0) }); }
    b.shape('cyl12', V(CX, T + .69, CZ - .2), V(.04, .07, .04), C(BLANCO)); b.shape('ico1', V(CX, T + .76, CZ - .2), V(.045, .05, .045), C('#e8dcc4')); b.shape('box', V(CX, T + .8, CZ - .2), V(.006, .06, .006), C('#3a3a3a'));
    b.shape('box', V(CX, T, FZ), V(.4, .46, .07), C(BLANCO)); b.shape('cone4', V(CX, T + .46, FZ), V(.26, .1, .04), C(BLANCO2), { rot: E(0, .785, 0) });
    for (const sd of [-1, 1]) for (const y of [0, .22]) b.shape('cyl6', V(CX + sd * .11, T + y, FZ + .045), V(.016, .2, .016), C(BLANCO2));
    b.shape('box', V(CX, T, FZ + .037), V(.1, .17, .004), C('#5a3a2a')); b.shape('cyl12', V(CX, T + .17, FZ + .037), V(.05, .004, .05), C('#5a3a2a'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(CX, T + .28, FZ + .037), V(.06, .08, .004), C('#5a6a7a')); b.shape('cyl12', V(CX, T + .43, FZ + .04), V(.035, .004, .035), C('#f6f2e6'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(CX, T + .43, FZ + .043), V(.004, .025, .002), C('#2a2a2a'));
    for (const sd of [-1, 1]) torreBlanca(b, CX + sd * .27, FZ - .03);
    busy.push({ x: CX, z: CZ, r: .6 });
    // el Palacio de Gobierno de dos pisos con sus arcos, al lado
    const GX = 1.15, GZ = -.9; b.shape('box', V(GX, T, GZ), V(.5, .34, .4), C('#f2e6cc')); b.shape('box', V(GX, T + .34, GZ), V(.52, .02, .42), C(BLANCO2));
    for (const y of [0, .17]) arcos(b, GX - .24, GZ + .205, GX + .24, GZ + .205, 5, .13, '#f6efe0', true, T + y);
    b.shape('box', V(GX, T + .36, GZ + .2), V(.008, .2, .008), C('#d8d8d0')); b.shape('box', V(GX + .055, T + .5, GZ + .2), V(.1, .06, .004), C('#2a8a4a')); b.shape('box', V(GX + .055, T + .5, GZ + .201), V(.034, .06, .004), C('#fbfaf6'));
    busy.push({ x: GX, z: GZ, r: .34 });
    // la gente saliendo de misa, el globero y las palomas
    gente(b, r, 30, () => { const x = (r() - .5) * 1.8, z = -.65 + r() * 1.7; return hits(busy, x, z, -.02) ? null : [x, z]; });
    globero(b, r, .35, .45);
    for (let k = 0; k < 14; k++) { const x = -.3 + r() * .6, z = .4 + r() * .3; b.shape('oct1', V(x, T + .012, z), V(.012, .01, .016), C(['#8a8a90', '#a0a0a8', '#f2f2f2'][k % 3]), { rot: E(0, r() * 6, 0) }); }
    // las casas y los árboles en las orillas
    orilla(b, r, busy, (x, z) => (Math.abs(x) > 1.05 || z > 1.25 || z < -1.5) && !hits(busy, x, z, .03), { at: () => 'town', keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Jardín Libertad =====================
  // El kiosko morisco manda: el kiosko de hierro con sus arcos de herradura, columnitas finas y la cúpula de bulbo,
  // en el centro del jardín de la capital; las palmeras reales altas alrededor, los prados con sus macetones, las
  // bancas de hierro verde; en los lados, los portales con los cafés y los boleros; la banda tocando en el kiosko,
  // el carrito de nieve de garrafa, los niños con globos, los viejitos en las bancas.
  function jardin7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12450);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 12450, W.piso);
    const busy = [];
    // el jardín: piso, prados en cuatro cuadros y los andadores en cruz y en diagonal
    b.shape('cyl12', V(0, T + .001, 0), V(1.45, .008, 1.3), C('#e8dcc4'));
    for (let k = 0; k < 4; k++) { const a = k * 1.571 + .785, x = Math.cos(a) * .72, z = Math.sin(a) * .64; b.shape('box', V(x, T + .004, z), V(.6, .02, .5), C('#7ea65a'), { rot: E(0, 0, 0) }); b.shape('cyl12', V(x, T, z), V(.07, .1, .07), C('#d8a080')); b.shape('ico1', V(x, T + .12, z), V(.08, .06, .08), C(['#e84a8a', '#f2c230', '#e8433a', '#c8b4e0'][k])); busy.push({ x, z, r: .1 }); }
    // el kiosko morisco: base, columnitas finas, arcos de herradura y cúpula de bulbo
    const KR = .34, KY = T + .1;
    b.shape('cyl12', V(0, T, 0), V(KR + .05, .1, KR + .05), C('#e8dcc4')); b.shape('cyl12', V(0, T + .1, 0), V(KR + .06, .012, KR + .06), C('#c8b898'));
    for (let k = 0; k < 4; k++) b.shape('box', V(0, T + k * .025, KR + .1 + k * .025), V(.16, .025, .05), C('#d8ccb4'));
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; b.shape('cyl6', V(Math.cos(a) * KR, KY, Math.sin(a) * KR), V(.009, .26, .009), C('#2f5a4a')); const a2 = (i + .5) / 12 * 6.283; b.shape('cyl12', V(Math.cos(a2) * KR, KY + .26, Math.sin(a2) * KR), V(.085, .006, .1), C('#2f5a4a'), { rot: E(Math.PI / 2, 0, -a2 + Math.PI / 2) }); b.shape('box', V(Math.cos(a2) * KR, KY + .03, Math.sin(a2) * KR), V(.004, .05, .16), C('#2f5a4a'), { rot: E(0, -a2, 0) }); }
    b.shape('cyl12', V(0, KY + .3, 0), V(KR + .04, .04, KR + .04), C('#3f6a5a')); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; b.shape('cone4', V(Math.cos(a) * (KR + .03), KY + .34, Math.sin(a) * (KR + .03)), V(.015, .04, .015), C('#3f6a5a')); }
    b.shape('ico2', V(0, KY + .34, 0), V(.24, .26, .24), C('#5a8a7a')); b.shape('cone8', V(0, KY + .56, 0), V(.06, .12, .06), C('#5a8a7a')); b.shape('ico1', V(0, KY + .68, 0), V(.022, .022, .022), C('#d8b860'));
    // la banda tocando en el kiosko
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, x = Math.cos(a) * .18, z = Math.sin(a) * .18; person(b, x, z, i, .1); if (i % 2) b.shape('cyl12', V(x + .02, KY + .05, z), V(.012, .03, .012), C('#d8b040'), { rot: E(0, 0, .8) }); }
    busy.push({ x: 0, z: 0, r: KR + .14 });
    // las palmeras reales alrededor y las bancas de hierro verde
    for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283 + .26, x = Math.cos(a) * 1.18, z = Math.sin(a) * 1.05; if (!inF(x, z, .1)) continue; palmaReal(b, r, x, z, 1.2); busy.push({ x, z, r: .07 }); const bx = Math.cos(a) * .98, bz = Math.sin(a) * .87; b.shape('box', V(bx, T, bz), V(.13, .035, .04), C(VERDE), { rot: E(0, -a + 1.57, 0) }); b.shape('box', V(bx + Math.cos(a) * .02, T + .035, bz + Math.sin(a) * .02), V(.13, .04, .008), C(VERDE), { rot: E(0, -a + 1.57, 0) }); if (k % 3 === 0) person(b, bx, bz, k, .0); }
    // el carrito de nieve de garrafa y los niños con globos
    { const x = .55, z = .5; b.shape('box', V(x, T + .03, z), V(.1, .06, .07), C('#fbfaf6')); for (const sd of [-1, 1]) b.shape('cyl12', V(x + sd * .025, T + .09, z), V(.018, .03, .018), C(['#f4b6c8', '#a6d8a0'][sd > 0 ? 1 : 0])); for (const sd of [-1, 1]) b.shape('cyl12', V(x + sd * .055, T + .02, z), V(.02, .006, .02), C('#3a3a3a'), { rot: E(0, 0, Math.PI / 2) }); b.shape('box', V(x, T + .12, z), V(.004, .1, .004), C('#d8d8d0')); b.shape('cone8', V(x, T + .2, z), V(.08, .03, .08), C('#e8433a')); person(b, x - .08, z, 3); busy.push({ x, z, r: .1 }); }
    globero(b, r, -.6, -.45); globero(b, r, .7, -.3);
    gente(b, r, 30, () => { const a = r() * 6.283, d = .45 + r() * .8, x = Math.cos(a) * d, z = Math.sin(a) * d * .9; return hits(busy, x, z, -.03) ? null : [x, z]; });
    // los portales con los cafés en los lados
    for (const [x, z, a] of [[-1.85, 0, Math.PI / 2], [1.85, 0, -Math.PI / 2]]) { const s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x - s * .08, T, z), V(.22, .26, 1.3), C(x < 0 ? '#f6dc98' : '#f2c8a0')); arcos(b, x + s * .05, z - .6, x + s * .05, z + .6, 8, .16, '#f2e8d4', true); for (let k = 0; k < 4; k++) { const tz = z - .45 + k * .3; b.shape('cyl12', V(x + s * .22, T, tz), V(.035, .05, .035), C('#fbfaf6')); person(b, x + s * .22 + .05, tz, k); } busyLine(busy, x, z - .7, x, z + .7, .3); }
    orilla(b, r, busy, (x, z) => (z < -1.15 || z > 1.15) && !hits(busy, x, z, .03), { at: () => 'town', keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== La Campana =====================
  // El gran basamento manda (rehecho 5 dic): la plataforma principal de esquinas redondeadas, alta, de hiladas de
  // cantos de río en bandas de gris, con su escalinata ancha al frente y el templo de zacate arriba; a su lado el
  // altar redondo escalonado y las plataformas bajas que cierran la plaza. A un lado, la tumba de tiro abierta en
  // corte: se ve el pozo que baja y la cámara del fondo con su ofrenda de ollas y perritos de barro, y la gente
  // asomada desde el barandal. Al fondo, el volcán de Fuego en capas humeando; el canal de piedra y los cañaverales.
  function campana7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12460);
    const W = cunas(FLOWER7, lado(FLOWER7, CAMPO, (x, z) => Math.hypot(x * .85, z - .1) < 1.6 ? 'grass' : z < -1.3 ? 'town' : 'field')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => CAMPO(k)), 12460, W.piso);
    const busy = [];
    volcanCapas(b, r, -.9, -2.1, .8, 7, .15); busy.push({ x: -.9, z: -2.1, r: .75 });
    // la plaza de tierra apisonada
    b.shape('box', V(.1, T + .001, .1), V(2.4, .008, 1.7), C('#d8c8a6'));
    // plataforma de esquinas redondeadas en hiladas de canto: cuerpos que se cierran, con su escalinata (mira hacia +z)
    const basa = (x, z, w, d, n, dh, esc = true) => {
      for (let i = 0; i < n; i++) { const ww = w - i * .16, dd = d - i * .16, y = T + i * dh, rc = .07;
        b.shape('box', V(x, y, z), V(ww - rc * 2, dh, dd), C(CANTO[i % 2])); b.shape('box', V(x, y, z), V(ww, dh, dd - rc * 2), C(CANTO[i % 2]));
        for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl12', V(x + u * (ww / 2 - rc), y, z + v * (dd / 2 - rc)), V(rc, dh, rc), C(CANTO[i % 2]));
        for (let k = 1; k < 3; k++) { b.shape('box', V(x, y + dh * k / 3, z + dd / 2 + .002), V(ww - rc * 2, .012, .006), C(CANTO[3])); b.shape('box', V(x + ww / 2 + .002, y + dh * k / 3, z), V(.006, .012, dd - rc * 2), C(CANTO[3])); }
      }
      if (esc) { const n2 = n * 3; for (let i = 0; i < n2; i++) { const f = i / n2, y = T + f * n * dh, zz = z + d / 2 + .16 - f * (n * .08 + .16); b.shape('box', V(x, y, zz), V(.32, n * dh / n2 + .006, .08), C(i % 2 ? CANTO[0] : CANTO[2])); } for (const sd of [-1, 1]) b.shape('box', V(x + sd * .2, T, z + d / 2 + .02), V(.07, n * dh, .3), C(CANTO[1]), { rot: E(-.4, 0, 0) }); }
      return T + n * dh;
    };
    const BX = -.15, BZ = -.55, top = basa(BX, BZ, 1.15, .8, 3, .14);
    b.shape('box', V(BX, top, BZ - .05), V(.42, .16, .26), C('#c8b48e')); b.shape('cone4', V(BX, top + .16, BZ - .05), V(.36, .18, .26), C('#c8a458'), { rot: E(0, .785, 0) }); b.shape('box', V(BX, top, BZ + .081), V(.08, .11, .004), C(OSCURO));
    for (let k = 0; k < 4; k++) person(b, BX - .3 + k * .2, BZ + .18, k, top - T);
    busy.push({ x: BX, z: BZ, r: .68 }, { x: BX, z: BZ + .55, r: .2 });
    // el altar redondo escalonado
    const AX = .95, AZ = -.35; for (let i = 0; i < 3; i++) { b.shape('cyl12', V(AX, T + i * .1, AZ), V(.36 - i * .1, .1, .36 - i * .1), C(CANTO[i % 2])); b.shape('cyl12', V(AX, T + i * .1 + .066, AZ), V(.362 - i * .1, .012, .362 - i * .1), C(CANTO[3])); }
    for (let i = 0; i < 6; i++) b.shape('box', V(AX - .02, T + i * .05, AZ + .42 - i * .045), V(.16, .055, .06), C(CANTO[i % 2 ? 0 : 2]));
    busy.push({ x: AX, z: AZ, r: .4 });
    // las plataformas bajas que cierran la plaza
    for (const [x, z, w, d] of [[-1.25, .35, .5, .7], [1.0, .55, .55, .4]]) { basa(x, z, w, d, 1, .1, false); busy.push({ x, z, r: Math.max(w, d) / 2 + .05 }); }
    // la tumba de tiro abierta en corte: el pozo, la cámara del fondo con su ofrenda y el barandal
    const TX = .05, TZ = .95;
    b.shape('box', V(TX, T, TZ - .05), V(.66, .3, .28), C('#8a7a62')); b.shape('box', V(TX, T + .3, TZ - .05), V(.68, .02, .3), C('#7a9a50'));
    b.shape('box', V(TX - .18, T + .04, TZ + .092), V(.1, .26, .006), C('#2a2420'));
    b.shape('box', V(TX + .08, T + .01, TZ + .06), V(.36, .14, .06), C('#3a302a'));
    for (let k = 0; k < 3; k++) { const x = TX - .02 + k * .1; b.shape('ico1', V(x, T + .04, TZ + .07), V(.03, .035, .03), C(BARRO[k % 3])); b.shape('oct1', V(x + .03, T + .035, TZ + .08), V(.015, .016, .026), C(BARRO[(k + 1) % 3])); b.shape('oct1', V(x + .03, T + .055, TZ + .105), V(.01, .01, .012), C(BARRO[0])); }
    b.shape('box', V(TX + .08, T + .012, TZ + .06), V(.3, .012, .05), C('#c8b898'));
    for (let k = 0; k < 6; k++) b.shape('box', V(TX - .3 + k * .12, T, TZ + .3), V(.008, .07, .008), C('#5a4a3a')); b.shape('box', V(TX, T + .07, TZ + .3), V(.62, .008, .008), C('#5a4a3a'));
    for (let k = 0; k < 5; k++) person(b, TX - .25 + k * .12, TZ + .4, k + 1);
    busy.push({ x: TX, z: TZ, r: .42 });
    // el canal de piedra que cruza
    for (let k = 0; k < 10; k++) { const x = -1.6 + k * .14, z = -.15 - k * .03; if (hits(busy, x, z, -.04)) continue; b.shape('box', V(x, T, z), V(.15, .04, .16), C(CANTO[k % 2])); b.shape('box', V(x, T + .041, z), V(.15, .004, .08), C('#7aa0a0')); }
    // los visitantes y el guía
    gente(b, r, 16, () => { const x = -1.2 + r() * 2.4, z = -.2 + r() * 1.0; return hits(busy, x, z, -.02) || Math.hypot(x * .85, z - .1) > 1.4 ? null : [x, z]; });
    // los cañaverales y lo que crece en las orillas
    for (const [x, z] of puntos(.15, r)) { if (at(x, z) !== 'field' || hits(busy, x, z) || !inF(x, z, .04) || Math.hypot(x * .85, z - .1) < 1.6) continue; for (let k = 0; k < 2; k++) b.shape('cone4', V(x + (k - .5) * .04, T, z), V(.016, .24 + r() * .06, .016), C(['#7aa050', '#8ab058'][k])); }
    orilla(b, r, busy, (x, z) => at(x, z) !== 'field' && Math.hypot(x * .85, z - .1) > 1.45 && !hits(busy, x, z, .03), { at, keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Laguna La María =====================
  // La laguna manda: el agua verde y quieta en el cráter viejo, redonda, rodeada de selva alta y de amates; detrás,
  // asomando, el volcán de Fuego con su penacho; en la orilla, el embarcadero con las lanchitas de remo, las
  // cabañas de madera y la palapa; los patos, el pescador en su lancha, los que caminan por el sendero de la vuelta.
  function maria7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12470);
    const LX = 0, LZ = -.3, LR = ondula(1.05, .06, 3, 1.2);
    const lago = (x, z) => Math.hypot(x - LX, (z - LZ) * 1.05) < LR(x - LX, z - LZ);
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA, (x, z) => Math.hypot(x - LX, z - LZ) < 1.25 ? 'water' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 12470, W.piso);
    const busy = [];
    // el agua verde y quieta
    b.shape('cyl12', V(LX, YW + .002, LZ), V(1.02, .004, .97), C('#5a9a78')); b.shape('cyl12', V(LX + .1, YW + .004, LZ - .05), V(.6, .003, .55), C('#4a8a6c'));
    for (let k = 0; k < 30; k++) { const a = k / 30 * 6.283, rr = LR(Math.cos(a), Math.sin(a)); b.shape('box', V(LX + Math.cos(a) * rr, YW - .005, LZ + Math.sin(a) * rr / 1.05), V(.22, .025, .08), C('#7a6a52'), { rot: E(0, -a + 1.57, 0) }); }
    // el volcán de Fuego asomando detrás, a la izquierda
    volcanLejos(b, r, -1.55, -1.3, .55, .85); busy.push({ x: -1.55, z: -1.3, r: .5 });
    // el embarcadero con las lanchitas de remo, las cabañas y la palapa
    const EX = .4, EZ = LZ + 1.02;
    b.shape('box', V(EX, YW + .04, EZ - .15), V(.11, .015, .36), C('#a88158')); for (let t = 0; t < 3; t++) for (const sd of [-1, 1]) b.shape('cyl6', V(EX + sd * .05, YW - .02, EZ - .3 + t * .12), V(.008, .07, .008), C('#6e5238'));
    const remo = (x, z, a, col, n = 0) => { b.shape('box', V(x, YW + .006, z), V(.05, .022, .15), C(col), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .016, z), V(.04, .006, .12), C('#a88158'), { rot: E(0, a, 0) }); for (let k = 0; k < n; k++) person(b, x + Math.sin(a) * (k - .5) * .05, z + Math.cos(a) * (k - .5) * .05, k + 2, YW - T); };
    for (let k = 0; k < 3; k++) remo(EX + .12 + k * .07, EZ - .2, 0, ['#e8433a', '#2fa3d9', '#5aa860'][k]);
    for (const [x, z, a, n] of [[-.3, -.1, .9, 2], [.4, -.6, 2.1, 1], [-.5, -.85, .3, 2]]) remo(x, z, a, COLOR[Math.floor(r() * 6)], n);
    { const x = .55, z = .1; remo(x, z, 1.4, '#7a5a3a', 1); bar(b, V(x, YW + .06, z), V(x + .14, YW + .16, z + .06), .002, '#8a6a48'); bar(b, V(x + .14, YW + .16, z + .06), V(x + .18, YW, z + .1), .001, '#e8e0cc'); }
    busyLine(busy, EX, EZ - .35, EX, EZ + .1, .1);
    for (const [x, z] of [[1.05, .85], [-1.05, .9], [1.4, .2]]) { if (!inF(x, z, .2)) continue; b.shape('box', V(x, T, z), V(.2, .12, .16), C('#a8805a')); b.gable(x, T + .12, z, .23, .19, .08, C('#c8a458'), Math.atan2(-x, -z)); b.shape('box', V(x, T, z + .085), V(.05, .08, .004), C('#5a3a2a')); busy.push({ x, z, r: .16 }); }
    const PX = -.15, PZ = 1.05; for (const [dx, dz] of [[-.13, -.1], [.13, -.1], [-.13, .1], [.13, .1]]) b.shape('cyl6', V(PX + dx, T, PZ + dz), V(.009, .15, .009), C('#7a5a3a')); b.shape('cone6', V(PX, T + .15, PZ), V(.27, .11, .2), C('#c8a458')); for (let k = 0; k < 3; k++) person(b, PX - .08 + k * .08, PZ + .03, k);
    busy.push({ x: PX, z: PZ, r: .22 });
    // los patos y las garzas
    for (let i = 0; i < 10; i++) { const a = r() * 6.283, d = .3 + r() * .55, x = LX + Math.cos(a) * d, z = LZ + Math.sin(a) * d; if (hits(busy, x, z)) continue; b.shape('oct1', V(x, YW + .01, z), V(.014, .01, .022), C(i % 3 ? '#8a6a48' : '#fbfaf6'), { rot: E(0, a, 0) }); b.shape('oct1', V(x + Math.sin(a) * .016, YW + .024, z + Math.cos(a) * .016), V(.007, .008, .007), C('#2f6a4a')); }
    for (let i = 0; i < 4; i++) { const a = r() * 6.283; garza(b, LX + Math.cos(a) * .98, YW, LZ + Math.sin(a) * .92, a); }
    // el sendero de la vuelta con los caminantes y la selva alta con amates
    for (let k = 0; k < 40; k++) { const a = k / 40 * 6.283, x = LX + Math.cos(a) * 1.22, z = LZ + Math.sin(a) * 1.16; if (!inF(x, z, .05) || hits(busy, x, z, -.05)) continue; b.shape('box', V(x, T + .002, z), V(.1, .006, .14), C('#c8b08a'), { rot: E(0, -a, 0) }); if (k % 6 === 0) person(b, x, z, k); }
    for (let k = 0; k < 40; k++) { const a = k / 40 * 6.283; busy.push({ x: LX + Math.cos(a) * 1.22, z: LZ + Math.sin(a) * 1.16, r: .08 }); }
    orilla(b, r, busy, (x, z) => !lago(x, z) && Math.hypot(x - LX, z - LZ) > 1.12 && !hits(busy, x, z, .03), { at: () => 'jungle', keep: .78, step: .24 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Ola Verde de Cuyutlán =====================
  // La ola manda: la ola gigante de agua verde que se levanta, se enrosca y revienta con su cresta de espuma frente
  // a la playa de arena negra; detrás de ella, el mar en filas de olas. En la arena negra, el viejo malecón de
  // tablas sobre pilotes, las sombrillas, los bañistas mirando la ola desde lejos y la torre del salvavidas; el
  // tortugario con sus corrales de nidos; atrás, el pueblo de madera y las palmas.
  function olaverde7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12480);
    const orZ = x => .3 + Math.sin(x * .7) * .1;
    const dentro = (x, z) => z > orZ(x) + .4 ? 'sea' : z > orZ(x) - .1 ? 'beach' : z < -1.5 ? 'grass' : 'town';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 12480, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', arena = (x, z) => at(x, z) === 'beach';
    pacifico(b, r, at); arenaNegra(b, r, at);
    // la ola verde gigante: el lomo que sube y se enrosca, más alto en medio, con su cresta
    const OZ = orZ(0) + 1.05;
    for (let k = 0; k < 9; k++) { const x = -1.6 + k * .4, z = orZ(x) + 1.0 + Math.sin(k) * .04; if (!inF(x, z, .15)) continue; const H = .2 + Math.sin(k / 8 * Math.PI) * .32; ola(b, x, z, Math.PI, .44, H, ['#3a9a7a', '#4aa88a', '#5ab898'][k % 3]); }
    for (let k = 0; k < 3; k++) for (let x = -2.3; x < 2.3; x += .22) { const z = OZ + .45 + k * .3; if (mar(x, z) && inF(x, z, .05)) foam(b, x, YW + .005, z, .14, Math.PI / 2); }
    for (let x = -2.3; x < 2.3; x += .14) { const z = orZ(x) + .42; if (mar(x, z) && inF(x, z, .05)) foam(b, x, YW + .005, z, .1, Math.PI / 2 + Math.sin(x * 4) * .3); }
    // el malecón de tablas sobre pilotes
    for (let x = -2.3; x < 2.3; x += .12) { const z = orZ(x) - .06; if (!inF(x, z, .05)) continue; b.shape('box', V(x, T + .03, z), V(.13, .012, .2), C('#a88158')); if (Math.round(x / .12) % 3 === 0) for (const sd of [-1, 1]) b.shape('cyl6', V(x, YB - .01, z + sd * .09), V(.01, T - YB + .04, .01), C('#7a5a3c')); b.shape('box', V(x, T + .03, z + .1), V(.12, .05, .008), C('#c8a070')); }
    busyLine(busy, -2.4, orZ(0) - .06, 2.4, orZ(0) - .06, .14);
    // la torre del salvavidas, las sombrillas y los bañistas mirando la ola
    const SX = .6, SZ = orZ(.6) + .22; for (const [dx, dz] of [[-.04, -.04], [.04, -.04], [-.04, .04], [.04, .04]]) b.shape('box', V(SX + dx, YB, SZ + dz), V(.008, .2, .008), C('#e8e0cc')); b.shape('box', V(SX, YB + .2, SZ), V(.12, .06, .12), C('#e8433a')); b.shape('cone4', V(SX, YB + .26, SZ), V(.1, .05, .1), C('#f2c230'), { rot: E(0, .785, 0) }); person(b, SX, SZ, 3, YB - T + .2); busy.push({ x: SX, z: SZ, r: .1 });
    for (const [x, z] of puntos(.2, r)) { if (!arena(x, z) || hits(busy, x, z)) continue; if (r() < .2) sombrilla(b, x, z, Math.floor(r() * 6)); else if (r() < .2) person(b, x, z, Math.floor(r() * 6), YB - T); }
    // el tortugario con sus corrales de nidos
    const TX = -1.2, TZ = orZ(-1.2) + .2; b.shape('box', V(TX, YB, TZ), V(.4, .004, .22), C('#c8b890')); for (let k = 0; k < 6; k++) { const x = TX - .15 + (k % 3) * .15, z = TZ - .05 + Math.floor(k / 3) * .1; b.shape('box', V(x, YB, z), V(.008, .05, .008), C('#a88158')); b.shape('ico0', V(x + .03, YB + .006, z), V(.022, .012, .022), C('#d8c8a0')); }
    for (const sd of [-1, 1]) b.shape('box', V(TX, YB + .02, TZ + sd * .11), V(.4, .03, .004), C('#d8d0c0'));
    person(b, TX + .25, TZ, 4, YB - T); busy.push({ x: TX, z: TZ, r: .24 });
    // el pueblo de madera y las palmas detrás
    gente(b, r, 12, () => { const x = -2.1 + r() * 4.2, z = orZ(x) - .06; return inF(x, z, .15) ? [x, z, .04] : null; });
    grove(b, r, busy, { step: .27, keep: .72, m: .08, test: (x, z) => z < orZ(x) - .25 && !hits(busy, x, z, .05), plant: (x, z) => { if (r() < .4) { const a = Math.atan2(-x, -z + 2); b.shape('box', V(x, T, z), V(.2, .14, .16), C(['#a8805a', '#c8a070', '#7fc4d4', '#f2c230'][Math.floor(r() * 4)]), { rot: E(0, a, 0) }); b.gable(x, T + .14, z, .23, .19, .06, C('#8a8478'), a); } else palm(b, x, T, z, 1.4 + r() * .3, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== El Chanal =====================
  // La Plaza del Tiempo manda (rehecha 5 dic): el basamento ancho con la gran escalinata, cada escalón con sus
  // glifos grandes labrados en relieve (los días y los dioses del calendario, en color), las alfardas a los lados y
  // el templo de zacate arriba; enfrente, la plaza hundida cerrada por plataformas con sus escaleras; a un lado, el
  // juego de pelota en forma de I con sus taludes; al fondo, el volcán de Fuego en capas humeando; los visitantes,
  // el guía y el río Colima con sus sabinos en la orilla.
  function chanal7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12490);
    const W = cunas(FLOWER7, lado(FLOWER7, CAMPO, (x, z) => Math.hypot(x * .85, z) < 1.6 ? 'grass' : z < -1.2 ? 'town' : 'field')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => CAMPO(k)), 12490, W.piso);
    const busy = [], PI = ['#b8a88e', '#a89880', '#c4b49a', '#9c8c74'];
    volcanCapas(b, r, 1.1, -2.1, .75, 7, .15); busy.push({ x: 1.1, z: -2.1, r: .7 });
    // el basamento ancho de la Plaza del Tiempo y su templo de zacate
    const BX = -.25, BZ = -.85, BW = 1.4, BD = .6, N = 6, DH = .075;
    for (let i = 0; i < N; i++) b.shape('box', V(BX, T + i * DH, BZ - i * .03), V(BW - i * .06, DH, BD - i * .06), C(PI[i % 2 ? 1 : 0]));
    const YT = T + N * DH;
    b.shape('box', V(BX, YT, BZ - .1), V(.5, .17, .26), C('#c8b48e')); b.shape('cone4', V(BX, YT + .17, BZ - .1), V(.42, .2, .26), C('#c8a458'), { rot: E(0, .785, 0) }); b.shape('box', V(BX, YT, BZ + .031), V(.09, .12, .004), C(OSCURO));
    // la gran escalinata con los glifos grandes en cada escalón
    const GL = ['#a8543a', '#5a7a4a', '#3a5a7a', '#c89a3a', '#8a4a6a'];
    for (let i = 0; i < N; i++) { const y = T + i * DH, z = BZ + BD / 2 + .28 - i * .05; b.shape('box', V(BX, y, z), V(.9, DH + .004, .1), C(i % 2 ? PI[2] : PI[0]));
      for (let k = 0; k < 4; k++) { const x = BX - .3 + k * .2; b.shape('box', V(x, y + .012, z + .051), V(.13, .05, .006), C(PI[3])); b.shape('box', V(x, y + .02, z + .055), V(.09, .034, .006), C(GL[(i + k) % 5])); b.shape('box', V(x, y + .03, z + .059), V(.03, .015, .004), C(PI[0])); } }
    for (const sd of [-1, 1]) b.shape('box', V(BX + sd * .5, T, BZ + BD / 2 + .1), V(.1, N * DH, .42), C(PI[3]), { rot: E(-.32, 0, 0) });
    for (let k = 0; k < 5; k++) person(b, BX - .4 + k * .2, BZ + .08, k, YT - T);
    busy.push({ x: BX, z: BZ, r: .78 }, { x: BX, z: BZ + .5, r: .3 }, { x: BX - .5, z: BZ, r: .3 }, { x: BX + .5, z: BZ, r: .3 });
    // la plaza hundida cerrada por plataformas con sus escaleras
    const PX = -.25, PZ = .35;
    b.shape('box', V(PX, T - .03, PZ), V(1.1, .035, .8), C('#cbb994'));
    for (const [u, v, w, d] of [[-.65, 0, .2, .95], [.65, 0, .2, .95], [0, .5, 1.5, .2]]) { b.shape('box', V(PX + u, T, PZ + v), V(w, .1, d), C(PI[2])); b.shape('box', V(PX + u, T + .1, PZ + v), V(w - .03, .012, d - .03), C(PI[0])); busy.push({ x: PX + u, z: PZ + v, r: Math.max(w, d) / 2 }); }
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) b.shape('box', V(PX + sd * (.53 - k * .03), T - .02 + k * .033, PZ), V(.04, .035, .18), C(PI[1]));
    gente(b, r, 10, () => { const x = PX + (r() - .5) * .9, z = PZ + (r() - .5) * .6; return [x, z, -.03]; });
    // el juego de pelota en forma de I con sus taludes
    const JX = 1.15, JZ = .25, JL = 1.0;
    b.shape('box', V(JX, T + .001, JZ), V(.2, .012, JL * .7), C('#c8b48e'));
    for (const sd of [-1, 1]) { b.shape('box', V(JX + sd * .17, T, JZ), V(.14, .14, JL * .6), C(PI[2]), { rot: E(0, 0, sd * .35) }); b.shape('box', V(JX + sd * .27, T, JZ), V(.12, .18, JL * .6), C(PI[0])); b.shape('box', V(JX, T, JZ + sd * JL * .42), V(.55, .08, .16), C(PI[1])); }
    for (const sd of [-1, 1]) person(b, JX, JZ + sd * .15, sd > 0 ? 2 : 4);
    busy.push({ x: JX, z: JZ, r: .4 }, { x: JX, z: JZ + .4, r: .3 }, { x: JX, z: JZ - .4, r: .3 });
    // los visitantes y el guía
    gente(b, r, 14, () => { const x = -1.3 + r() * 2.8, z = -.3 + r() * 1.5; return hits(busy, x, z, -.02) || Math.hypot(x * .85, z) > 1.4 ? null : [x, z]; });
    // el río con sus sabinos en una orilla, y los campos
    for (let x = -2.4; x < 0; x += .1) { const z = 1.6 + x * .25 + Math.sin(x * 2) * .06; if (!inF(x, z, .02)) continue; b.shape('box', V(x, T + .002, z), V(.12, .006, .16), C('#6aa0a0')); }
    for (let x = -2.2; x < -.1; x += .38) { const z = 1.6 + x * .25 - .2; if (inF(x, z, .1) && !hits(busy, x, z)) { tree(b, x, T, z, 2.1, r, '#4f7a3a'); busy.push({ x, z, r: .12 }); } }
    for (const [x, z] of puntos(.15, r)) { if (at(x, z) !== 'field' || hits(busy, x, z) || !inF(x, z, .04) || Math.hypot(x * .85, z) < 1.6) continue; cornLite(b, x, T, z, 1.4, r); }
    orilla(b, r, busy, (x, z) => at(x, z) !== 'field' && Math.hypot(x * .85, z) > 1.45 && !hits(busy, x, z, .03), { at, keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Hacienda de San Antonio =====================
  // La hacienda manda: el casco de piedra volcánica gris oscura con sus arcos, la capilla con su espadaña y el
  // acueducto de arcos que trae el agua desde el monte; el patio con su fuente, los jardines y la alberca; alrededor,
  // el cafetal en la sombra de los árboles, los cortadores con sus canastos y los patios de secado del café; al
  // fondo, el volcán de Fuego humeando sobre el bosque.
  function sanantonio7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12500);
    const W = cunas(FLOWER7, lado(FLOWER7, BOSQUE, (x, z) => Math.hypot(x, z - .1) < 1.35 ? 'grass' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => BOSQUE(k)), 12500, W.piso);
    const busy = [], PV = ['#5e5853', '#6a6460', '#54504c', '#76706a']; // piedra volcánica
    volcanLejos(b, r, .7, -2.0, .8, 1.15); busy.push({ x: .7, z: -2.0, r: .75 });
    // el casco: cuatro alas alrededor del patio, con arcos hacia dentro
    const HX = -.25, HZ = -.15, L = .9;
    for (const [u, v, w, d, rot] of [[0, -L / 2, L, .22, 0], [0, L / 2, L, .22, 0], [-L / 2, 0, .22, L - .2, 0], [L / 2, 0, .22, L - .2, 0]]) { b.shape('box', V(HX + u, T, HZ + v), V(w, .22, d), C(PV[Math.floor(r() * 4)])); b.shape('box', V(HX + u, T + .22, HZ + v), V(w + .02, .02, d + .02), C('#8a847c')); }
    for (const [x0, z0, x1, z1] of [[-L / 2 + .15, -L / 2 + .12, L / 2 - .15, -L / 2 + .12], [-L / 2 + .15, L / 2 - .12, L / 2 - .15, L / 2 - .12]]) arcos(b, HX + x0, HZ + z0, HX + x1, HZ + z1, 6, .16, PV[3], true);
    b.shape('box', V(HX, T + .001, HZ), V(L - .44, .008, L - .44), C('#d8ccb4'));
    fuente(b, HX, HZ, .6, '#8a847c', '#6a6460');
    for (const [dx, dz] of [[-.15, -.15], [.15, .15]]) b.shape('ico1', V(HX + dx, T + .03, HZ + dz), V(.06, .05, .06), C('#5f8a44'));
    // el portón del frente con sus ventanas
    b.shape('box', V(HX, T, HZ + L / 2 + .112), V(.12, .16, .004), C('#5a3a2a')); for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) b.shape('box', V(HX + sd * (.2 + k * .14), T + .08, HZ + L / 2 + .112), V(.05, .07, .004), C('#3e3a36'));
    busy.push({ x: HX, z: HZ, r: .6 });
    // la capilla con su espadaña
    const CX = HX - .78, CZ = HZ + .25; b.shape('box', V(CX, T, CZ), V(.22, .2, .38), C(PV[1])); b.gable(CX, T + .2, CZ, .24, .4, .08, C('#8a847c'), 0); b.shape('box', V(CX, T, CZ + .2), V(.26, .34, .04), C(PV[0])); b.shape('cone4', V(CX, T + .34, CZ + .2), V(.1, .1, .03), C(PV[0]), { rot: E(0, .785, 0) }); for (const sd of [-1, 1]) { b.shape('box', V(CX + sd * .05, T + .26, CZ + .2), V(.04, .06, .042), C(OSCURO)); b.shape('cone8', V(CX + sd * .05, T + .265, CZ + .2), V(.016, .035, .016), C('#b08a3a')); }
    b.shape('box', V(CX, T, CZ + .222), V(.06, .1, .004), C('#5a3a2a')); busy.push({ x: CX, z: CZ, r: .26 });
    // el acueducto de arcos que baja del monte
    const A0 = [HX + .5, HZ - .45], A1 = [1.75, -1.25];
    { const n = 7, dx = (A1[0] - A0[0]) / n, dz = (A1[1] - A0[1]) / n, a = Math.atan2(dx, dz); for (let k = 0; k <= n; k++) { const x = A0[0] + dx * k, z = A0[1] + dz * k, h = .18 + k * .025; b.shape('box', V(x, T, z), V(.06, h, .06), C(PV[k % 4])); if (k < n) { b.shape('box', V(x + dx / 2, T + h - .02, z + dz / 2), V(.06, .05, Math.hypot(dx, dz) + .06), C(PV[(k + 1) % 4]), { rot: E(0, a, 0) }); b.shape('cyl12', V(x + dx / 2, T + h - .07, z + dz / 2), V(Math.hypot(dx, dz) * .4, .005, .03), C(PV[2]), { rot: E(Math.PI / 2, a + Math.PI / 2, 0) }); } busy.push({ x, z, r: .08 }); } }
    // la alberca del hotel y los jardines
    const AX = .75, AZ = .55; b.shape('box', V(AX, T, AZ), V(.5, .03, .26), C('#d8ccb4')); b.shape('box', V(AX, T + .03, AZ), V(.44, .004, .2), C('#6ac8d8'));
    for (let k = 0; k < 3; k++) { b.shape('box', V(AX - .15 + k * .15, T, AZ + .22), V(.04, .014, .09), C('#fbfaf6')); person(b, AX - .15 + k * .15, AZ + .32, k + 1); }
    nadador(b, AX + .1, AZ, false); busy.push({ x: AX, z: AZ, r: .32 });
    // los patios de secado del café y los cortadores con sus canastos
    for (const [x, z] of [[-.5, .9], [-.05, 1.0]]) { b.shape('box', V(x, T + .002, z), V(.36, .012, .26), C('#c8c0b0')); for (let k = 0; k < 18; k++) b.shape('box', V(x + (r() - .5) * .32, T + .01, z + (r() - .5) * .22), V(.05, .004, .04), C(['#8a4a2a', '#a85a32', '#6a3a22'][k % 3])); person(b, x + .2, z, 3); busy.push({ x, z, r: .22 }); }
    // el cafetal bajo los árboles de sombra
    for (const [x, z] of puntos(.22, r)) { if (hits(busy, x, z, .02) || !inF(x, z, .06) || Math.hypot(x, z - .1) < 1.25 || r() < .3 || at(x, z) === 'forest' && r() < .5) continue; if (r() < .18) { tree(b, x, T, z, 2.1, r, '#4f7a3a'); busy.push({ x, z, r: .12 }); } else { coffee(b, x, T, z, 1.2, r); if (r() < .06) { person(b, x + .04, z, 2); b.shape('cyl12', V(x + .06, T + .02, z), V(.018, .025, .018), C('#a8805a')); } } }
    orilla(b, r, busy, (x, z) => at(x, z) === 'forest' && !hits(busy, x, z, .05), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Puerto de Manzanillo =====================
  // Las grúas mandan: las grúas pórtico de contenedores, altas, rojas y azules, con su pluma tendida sobre el buque;
  // el buque portacontenedores cargado de cajas de colores atracado en el muelle; el patio con las pilas de
  // contenedores, las grúas de patio y los tráileres en fila; los remolcadores en el agua y el faro en la escollera.
  function puerto7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12510);
    const MZ = .35; // la orilla del muelle
    const dentro = (x, z) => z > MZ + .05 ? 'sea' : z < -1.6 ? 'grass' : 'town';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 12510, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    pacifico(b, r, at);
    const CONT = ['#c8302a', '#2a6ab8', '#e8a030', '#3a8a5a', '#8a8a8a', '#f2efe6', '#5a3a8a', '#d8602a'];
    const caja = (x, y, z, a = 0, col) => { b.shape('box', V(x, y, z), V(.09, .042, .2), C(col || CONT[Math.floor(r() * CONT.length)]), { rot: E(0, a, 0) }); };
    // el muelle de concreto con su borde
    for (let x = -2.4; x < 2.4; x += .2) { if (!inF(x, MZ, .02)) continue; b.shape('box', V(x, YW - .02, MZ - .02), V(.21, T - YW + .03, .06), C('#b8b4aa')); }
    // el buque portacontenedores cargado
    const SX = 0, SZ = MZ + .38, SL = 2.6;
    b.shape('box', V(SX, YW - .02, SZ), V(SL, .12, .4), C('#2a3a4a')); b.shape('box', V(SX, YW - .02, SZ), V(SL + .01, .04, .41), C('#a83a2a')); b.shape('cone4', V(SX + SL / 2 + .1, YW - .02, SZ), V(.2, .2, .1), C('#2a3a4a'), { rot: E(0, 0, -Math.PI / 2) });
    b.shape('box', V(SX - SL / 2 + .18, YW + .1, SZ), V(.2, .26, .34), C('#f2efe6')); b.shape('box', V(SX - SL / 2 + .18, YW + .36, SZ), V(.22, .02, .4), C('#d8d4cc')); for (let k = 0; k < 3; k++) b.shape('box', V(SX - SL / 2 + .281, YW + .16 + k * .06, SZ), V(.004, .03, .28), C('#3a4a5a')); b.shape('box', V(SX - SL / 2 + .12, YW + .38, SZ), V(.05, .1, .06), C('#2a3a4a'));
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const h = 1 + Math.floor(r() * 3); for (let k = 0; k < h; k++) { const x = SX - SL / 2 + .45 + i * .23; if (!inF(x, SZ, .05)) continue; b.shape('box', V(x, YW + .1 + k * .044, SZ - .13 + j * .13), V(.21, .042, .12), C(CONT[Math.floor(r() * CONT.length)])); } }
    busyLine(busy, -1.4, SZ, 1.4, SZ, .25);
    // las grúas pórtico con su pluma sobre el buque
    const grua = (x, col) => { const z0 = MZ - .25, z1 = MZ - .02, H = .75;
      for (const [dx, dz] of [[-.1, z0], [.1, z0], [-.1, z1], [.1, z1]]) b.shape('box', V(x + dx, T, dz), V(.03, H, .03), C(col));
      for (const dz of [z0, z1]) b.shape('box', V(x, T + H * .45, dz), V(.22, .03, .03), C(col));
      b.shape('box', V(x, T + H, (z0 + z1) / 2 + .2), V(.06, .05, 1.25), C(col)); b.shape('box', V(x, T + H + .05, z0 + .05), V(.16, .1, .14), C('#f2efe6'));
      b.shape('box', V(x, T + H + .02, SZ), V(.08, .04, .08), C('#3a3a3a')); bar(b, V(x, T + H, SZ), V(x, YW + .25, SZ), .003, '#3a3a3a'); caja(x, YW + .2, SZ, Math.PI / 2, CONT[Math.floor(r() * 8)]);
      for (const sd of [-1, 1]) bar(b, V(x, T + H + .15, z0 + .05), V(x, T + H + .03, (z0 + z1) / 2 + .75 * sd + .2), .006, col);
      b.shape('box', V(x, T + H + .1, z0 + .05), V(.02, .12, .02), C(col));
      busy.push({ x, z: (z0 + z1) / 2, r: .2 }); };
    grua(-.9, '#c8302a'); grua(-.1, '#2a6ab8'); grua(.7, '#c8302a');
    // el patio con las pilas de contenedores, la grúa de patio y los tráileres
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const x = -1.6 + i * .5, z = -.4 - j * .32; if (!inF(x, z, .15)) continue; const h = 1 + Math.floor(r() * 3); for (let k = 0; k < h; k++) for (let m = 0; m < 2; m++) caja(x + (m - .5) * .1, T + k * .044, z, 0); busy.push({ x, z, r: .14 }); }
    { const x = .1, z = -.72; for (const sd of [-1, 1]) b.shape('box', V(x + sd * .16, T, z), V(.025, .25, .3), C('#f2c230')); b.shape('box', V(x, T + .25, z), V(.36, .03, .3), C('#f2c230')); }
    for (let k = 0; k < 4; k++) { const x = -1.8 + k * .45, z = -.08; if (!inF(x, z, .12)) continue; b.shape('box', V(x + .1, T + .02, z), V(.08, .06, .06), C(['#fbfaf6', '#c8302a', '#2a6ab8', '#3a8a5a'][k])); caja(x - .04, T + .03, z, Math.PI / 2); }
    // los remolcadores y el faro de la escollera
    for (const [x, z, a] of [[1.5, .95, .6], [-1.6, 1.15, 2.2]]) if (mar(x, z) && inF(x, z, .15)) { b.shape('box', V(x, YW - .01, z), V(.1, .05, .2), C('#2a3a4a'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .04, z), V(.07, .06, .08), C('#f2efe6'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW - .01, z), V(.102, .012, .2), C('#c8302a'), { rot: E(0, a, 0) }); foam(b, x - Math.sin(a) * .14, YW + .004, z - Math.cos(a) * .14, .1, a + 1.57); }
    const FX = 1.8, FZ = .8; for (let k = 0; k < 6; k++) roca(b, r, FX - .4 + k * .08, FZ - .3 + k * .06); if (inF(FX, FZ, .1)) { b.shape('cyl12', V(FX, YW, FZ), V(.05, .4, .05), C('#fbfaf6')); b.shape('cyl12', V(FX, YW + .25, FZ), V(.052, .06, .052), C('#c8302a')); b.shape('cyl12', V(FX, YW + .4, FZ), V(.035, .05, .035), C('#f6e8a0')); }
    // los cerros verdes de atrás
    const hy = lomas(b, [[-.8, -1.95, 1.2, .55, .36, '#5f8a44'], [1.2, -1.75, .8, .5, .3, '#6a9548']]);
    orilla(b, r, busy, (x, z) => z < -1.3 && !hits(busy, x, z, .03), { at, keep: .65, y: (x, z) => T + hy(x, z) - .02 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Laguna de Carrizalillos =====================
  // La laguna manda: el agua verde y redonda entre la selva, con la fila de palapas de los restaurantes en la orilla
  // y el muelle largo de madera; la tirolesa que cruza la laguna de una torre a la otra con alguien bajando (se
  // mueve); las lanchitas de remo y los kayaks, los patos, el pescador; los cerros de selva detrás.
  function carrizalillos7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12520);
    const LX = .05, LZ = -.35, LR = ondula(1.1, .07, 3, .3);
    const lago = (x, z) => Math.hypot(x - LX, (z - LZ) * 1.08) < LR(x - LX, z - LZ);
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA, (x, z) => Math.hypot(x - LX, z - LZ) < 1.3 ? 'water' : 'jungle')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 12520, W.piso);
    const busy = [];
    b.shape('cyl12', V(LX, YW + .002, LZ), V(1.06, .004, .98), C('#5a9a80')); b.shape('cyl12', V(LX - .1, YW + .004, LZ - .05), V(.6, .003, .55), C('#4a8a72'));
    for (let k = 0; k < 20; k++) { const a = r() * 6.283, d = .9 + r() * .15; b.shape('cyl6', V(LX + Math.cos(a) * d, YW + .004, LZ + Math.sin(a) * d / 1.08), V(.06, .004, .04), C('#6a9a4a')); }
    // la fila de palapas de los restaurantes en la orilla de enfrente
    for (let k = 0; k < 4; k++) { const a = .9 + k * .38, x = LX + Math.cos(a) * 1.32, z = LZ + Math.sin(a) * 1.25; if (!inF(x, z, .15)) continue; for (const [dx, dz] of [[-.12, -.09], [.12, -.09], [-.12, .09], [.12, .09]]) b.shape('cyl6', V(x + dx, T, z + dz), V(.009, .15, .009), C('#7a5a3a')); b.shape('cone6', V(x, T + .15, z), V(.25, .11, .19), C('#c8a458')); for (const sd of [-1, 1]) { b.shape('cyl12', V(x + sd * .06, T, z), V(.026, .045, .026), C(COLOR[(k + 2) % 7])); person(b, x + sd * .06 + .03, z + .03, k + (sd > 0 ? 3 : 0)); } busy.push({ x, z, r: .22 }); }
    // el muelle largo de madera hacia el centro
    const M0 = [LX - .2, LZ + 1.15], M1 = [LX - .05, LZ + .35];
    b.shape('box', V((M0[0] + M1[0]) / 2, YW + .04, (M0[1] + M1[1]) / 2), V(.11, .015, Math.hypot(M1[0] - M0[0], M1[1] - M0[1])), C('#a88158'), { rot: E(0, Math.atan2(M1[0] - M0[0], M1[1] - M0[1]), 0) });
    for (let t = 0; t <= 1.001; t += .2) for (const sd of [-1, 1]) b.shape('cyl6', V(M0[0] + (M1[0] - M0[0]) * t + sd * .05, YW - .02, M0[1] + (M1[1] - M0[1]) * t), V(.008, .08, .008), C('#6e5238'));
    for (let k = 0; k < 3; k++) person(b, M1[0] + (k - 1) * .03, M1[1] + .1 + k * .12, k, YW - T + .05);
    busyLine(busy, ...M0, ...M1, .1);
    // la tirolesa: dos torres de madera y el cable que cruza la laguna, con alguien bajando
    const Z0 = [LX - 1.25, T + .55, LZ - .55], Z1 = [LX + 1.2, T + .2, LZ + .2];
    for (const [x, y, z] of [Z0, Z1]) { for (const [dx, dz] of [[-.05, -.05], [.05, -.05], [-.05, .05], [.05, .05]]) b.shape('box', V(x + dx, T, z + dz), V(.014, y - T, .014), C('#7a5a3a')); b.shape('box', V(x, y - .02, z), V(.16, .015, .16), C('#a88158')); b.shape('cone4', V(x, y + .1, z), V(.13, .07, .13), C('#c8a458'), { rot: E(0, .785, 0) }); for (const sd of [-1, 1]) b.shape('box', V(x + sd * .06, y + .02, z), V(.006, .08, .006), C('#7a5a3a')); busy.push({ x, z, r: .14 }); }
    person(b, Z0[0], Z0[2] + .03, 4, Z0[1] - T - .01);
    bar(b, V(Z0[0], Z0[1] + .05, Z0[2]), V(Z1[0], Z1[1] + .05, Z1[2]), .003, '#3a3a3a');
    const bz = new Builder(); person(bz, 0, 0, 2, -T - .075); bz.shape('box', V(0, -.012, 0), V(.016, .016, .016), C('#c8302a')); bar(bz, V(0, -.012, 0), V(0, -.028, 0), .002, '#3a3a3a');
    const zm = mesh(bz); g.add(zm);
    g.userData.update = t => { const f = (t * .1) % 1; zm.position.set(Z0[0] + (Z1[0] - Z0[0]) * f, Z0[1] + .05 + (Z1[1] - Z0[1]) * f, Z0[2] + (Z1[2] - Z0[2]) * f); };
    g.userData.update(.3);
    // las lanchitas de remo, los kayaks, los patos y el pescador
    for (const [x, z, a] of [[-.5, -.2, .9], [.45, -.75, 2.2], [.55, .05, .3]]) { b.shape('box', V(x, YW + .006, z), V(.05, .022, .15), C(COLOR[Math.floor(r() * 6)]), { rot: E(0, a, 0) }); person(b, x, z, Math.floor(r() * 6), YW - T); }
    for (const [x, z, a] of [[-.2, -.85, 1.2], [.2, -1.0, 1.6]]) { b.shape('box', V(x, YW + .004, z), V(.035, .02, .17), C(COLOR[Math.floor(r() * 6)]), { rot: E(0, a, 0) }); person(b, x, z, 2, YW - T); }
    for (let i = 0; i < 9; i++) { const a = r() * 6.283, d = .3 + r() * .6, x = LX + Math.cos(a) * d, z = LZ + Math.sin(a) * d; if (hits(busy, x, z)) continue; b.shape('oct1', V(x, YW + .01, z), V(.014, .01, .022), C(i % 3 ? '#8a6a48' : '#fbfaf6'), { rot: E(0, a, 0) }); }
    for (let i = 0; i < 4; i++) { const a = r() * 6.283; garza(b, LX + Math.cos(a) * 1.0, YW, LZ + Math.sin(a) * .92, a); }
    // los cerros de selva alrededor
    const hy = lomas(b, [[-1.5, -1.65, .8, .6, .34, '#4f7f3a'], [1.4, -1.6, .8, .6, .3, '#567f3e']]);
    orilla(b, r, busy, (x, z) => !lago(x, z) && Math.hypot(x - LX, z - LZ) > 1.18 && !hits(busy, x, z, .03), { at: () => 'jungle', keep: .78, step: .24, y: (x, z) => T + hy(x, z) - .02 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Boca de Pascuales =====================
  // Las olas mandan: los tubos grandes que revientan uno tras otro en la playa de arena negra, con los surfistas
  // metidos en la ola y los que esperan remando; en la arena, la fila de enramadas de los restaurantes con sus
  // sillas, las tablas paradas, el campamento de surf con sus casas de campaña y la torre del salvavidas; a un
  // lado, la boca del río que llega al mar con su manglar y las garzas.
  function pascuales7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12530);
    const orZ = x => .35 + Math.sin(x * .8) * .08;
    const rio = (x, z) => x < -1.1 && Math.abs(z - (-.4 - (x + 1.1) * .6)) < .32 - (x + 1.1) * .08;
    const dentro = (x, z) => z > orZ(x) + .35 ? 'sea' : rio(x, z) ? 'water' : z > orZ(x) - .2 ? 'beach' : z < -1.5 ? 'grass' : 'beach';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 12530, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', arena = (x, z) => at(x, z) === 'beach';
    pacifico(b, r, at); arenaNegra(b, r, at);
    // los tubos grandes reventando uno tras otro, con los surfistas metidos
    for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) { const x = -1.3 + i * .85 + k * .35, z = orZ(x) + .85 + k * .55; if (!inF(x, z, .2)) continue; ola(b, x, z, Math.PI, .6, .3 + (i % 2) * .08, ['#2f8aa0', '#3a9aa8'][k]); }
    for (const [x, z] of [[-.9, 1.05], [.5, 1.1], [.2, 1.65]]) if (inF(x, z, .1)) { tabla(b, x, YW + .12, z, 1.57, COLOR[Math.floor(r() * 7)], false); person(b, x, z, Math.floor(r() * 6), YW - T + .124); }
    for (let i = 0; i < 6; i++) { const x = -1.8 + r() * 3.6, z = orZ(x) + 1.95 + r() * .3; if (mar(x, z) && inF(x, z, .1)) { tabla(b, x, YW, z, 0, COLOR[i % 7], false); b.shape('oct1', V(x, YW + .03, z), V(.012, .02, .012), C('#c9926a')); } }
    for (let x = -2.3; x < 2.3; x += .15) { const z = orZ(x) + .37; if (mar(x, z) && inF(x, z, .05)) foam(b, x, YW + .005, z, .11, Math.PI / 2); }
    // la fila de enramadas de los restaurantes con sus sillas
    for (let k = 0; k < 4; k++) { const x = -.6 + k * .5, z = orZ(x) - .4; if (!inF(x, z, .12)) continue; for (const [dx, dz] of [[-.15, -.1], [.15, -.1], [-.15, .1], [.15, .1]]) b.shape('cyl6', V(x + dx, YB, z + dz), V(.01, .17, .01), C('#7a5a3a')); b.shape('box', V(x, YB + .17, z), V(.38, .025, .28), C('#c8a458')); for (const dx of [-.08, .08]) { b.shape('cyl12', V(x + dx, YB, z), V(.03, .05, .03), C('#fbfaf6')); person(b, x + dx, z + .06, k + (dx > 0 ? 2 : 0), YB - T); } busy.push({ x, z, r: .24 }); }
    // las tablas paradas, el campamento con sus casas de campaña y la torre del salvavidas
    for (let k = 0; k < 7; k++) { const x = -.5 + k * .1, z = orZ(x) - .05; if (arena(x, z)) tabla(b, x, YB, z, 0, COLOR[k % 7]); }
    busyLine(busy, -.5, orZ(-.5) - .05, .2, orZ(.2) - .05, .08);
    for (const [x, z, col] of [[1.2, -.5, '#f07a3a'], [1.55, -.3, '#2fa3d9'], [1.35, -.85, '#5aa860']]) { if (!arena(x, z) || !inF(x, z, .1)) continue; b.shape('cone4', V(x, YB, z), V(.11, .1, .09), C(col), { rot: E(0, .785, 0) }); busy.push({ x, z, r: .1 }); }
    { const x = 1.5, z = orZ(1.5) - .05; for (const [dx, dz] of [[-.04, -.04], [.04, -.04], [-.04, .04], [.04, .04]]) b.shape('box', V(x + dx, YB, z + dz), V(.008, .2, .008), C('#e8e0cc')); b.shape('box', V(x, YB + .2, z), V(.12, .06, .12), C('#e8433a')); person(b, x, z, 3, YB - T + .2); busy.push({ x, z, r: .1 }); }
    for (const [x, z] of puntos(.22, r)) { if (!arena(x, z) || hits(busy, x, z) || rio(x, z)) continue; if (r() < .12) person(b, x, z, Math.floor(r() * 6), YB - T); else if (r() < .12 && z < orZ(x) - .5) palm(b, x, YB, z, 1.4, r); }
    // la boca del río con su manglar y las garzas
    for (const [x, z] of puntos(.16, r)) { if (!rio(x, z) || !inF(x, z, .04)) continue; b.shape('cyl6', V(x, YW + .003, z), V(.12, .003, .1), C('#6a9c90')); if (r() < .3) garza(b, x, YW, z, r() * 6); }
    for (const [x, z] of puntos(.18, r)) { if (rio(x, z) || x > -1.0 || !inF(x, z, .05) || hits(busy, x, z) || ![[.2, 0], [-.2, 0], [0, .2], [0, -.2]].some(([a, c]) => rio(x + a, z + c))) continue; mangrove(b, x, T, z, 1.4, r); busy.push({ x, z, r: .1 }); }
    orilla(b, r, busy, (x, z) => z < orZ(x) - .75 && !rio(x, z) && !hits(busy, x, z, .03), { at: () => 'grass', keep: .6 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Suchitlán =====================
  // Las máscaras mandan: el pueblo de los mascareros con las paredes de las casas cubiertas de máscaras de danza
  // talladas en madera y pintadas (diablos, viejos, tigres, morenos de bigote); los talleres abiertos con el
  // mascarero tallando; en la plaza, la Danza de los Morenos con sus máscaras y sus trajes de colores; el templo, las
  // calles empedradas, los cafetos y las bugambilias.
  function suchitlan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12540);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 12540, W.piso);
    const busy = [], MASC = ['#c8302a', '#2a2a2a', '#f2c230', '#f2e6d0', '#8a4a2a', '#2a6ab8', '#5aa860'];
    const mascara = (x, y, z, a, i) => { const s = Math.sin(a), c = Math.cos(a), col = MASC[i % MASC.length]; b.shape('box', V(x, y, z), V(.05, .06, .008), C(col), { rot: E(0, a, 0) }); for (const sd of [-1, 1]) b.shape('box', V(x + c * sd * .012 + s * .005, y + .035, z - s * sd * .012 + c * .005), V(.01, .008, .004), C(col === '#2a2a2a' ? '#fbfaf6' : '#2a2a2a'), { rot: E(0, a, 0) }); b.shape('box', V(x + s * .005, y + .015, z + c * .005), V(.03, .006, .004), C(i % 3 === 0 ? '#2a2a2a' : '#c8302a'), { rot: E(0, a, 0) }); if (i % 4 === 1) for (const sd of [-1, 1]) b.shape('cone4', V(x + c * sd * .02, y + .055, z - s * sd * .02), V(.008, .03, .008), C('#f2e6d0')); };
    // casa con la pared del frente llena de máscaras colgadas
    const casaMascaras = (x, z, a, w = .34) => { const s = Math.sin(a), c = Math.cos(a), d = .2, f = d / 2 + .006; casaBlanca(b, r, x, z, a, { w, d, h: .2 }); for (let i = 0; i < Math.round(w / .07); i++) for (let j = 0; j < 2; j++) { const u = -w / 2 + .045 + i * .07; if (Math.abs(u + w * .2) < .04) continue; mascara(x + s * f + c * u, T + .07 + j * .075, z + c * f - s * u, a, i * 3 + j + Math.floor(x * 7)); } };
    // la plaza con la danza de los Morenos
    const PX = 0, PZ = .2;
    b.shape('cyl12', V(PX, T + .002, PZ), V(.65, .008, .55), C('#d8ccb4'));
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, x = PX + Math.cos(a) * .32, z = PZ + Math.sin(a) * .26; person(b, x, z, i % 2 ? 5 : 2); mascara(x + Math.sin(a + 3.14) * .001, T + .045, z, -a + 1.57 + 3.14, i); b.shape('cone8', V(x, T + .056, z), V(.024, .05, .024), C(i % 2 ? '#2a2a2a' : '#c8302a')); b.shape('box', V(x, T + .02, z), V(.04, .03, .03), C(['#f2c230', '#2fa3d9', '#e84a8a'][i % 3])); }
    for (let k = 0; k < 3; k++) { person(b, PX - .1 + k * .1, PZ - .05, k + 1); b.shape('cyl12', V(PX - .1 + k * .1, T + .03, PZ - .02), V(.02, .02, .02), C('#a8805a'), { rot: E(Math.PI / 2, 0, 0) }); }
    busy.push({ x: PX, z: PZ, r: .5 });
    gente(b, r, 18, () => { const a = r() * 6.283, x = PX + Math.cos(a) * (.55 + r() * .15), z = PZ + Math.sin(a) * (.48 + r() * .12); return hits(busy, x, z, -.42) ? null : [x, z]; });
    // el templo
    iglesia(b, -.2, -1.1, { w: .3, l: .5, h: .24, col: BLANCO, trim: '#d8ccb4', front: '#f2ede2', dome: '#e8c070', roof: '#d8ccb4', towers: 1, th: .55, tw: .11, r });
    busy.push({ x: -.2, z: -1.1, r: .38 });
    // las casas de los mascareros con sus paredes llenas de máscaras, mirando a la plaza
    for (const [x, z] of [[-1.15, -.2], [1.1, -.35], [-1.05, .85], [1.05, .8], [.55, -.95], [-.2, 1.35], [.55, 1.35]]) { if (!inF(x, z, .2)) continue; casaMascaras(x, z, Math.atan2(PX - x, PZ - z)); busy.push({ x, z, r: .24 }); }
    // el taller abierto con el mascarero tallando y las máscaras sin pintar
    { const x = -1.3, z = .35; b.shape('box', V(x, T, z), V(.16, .05, .1), C('#8a6a48')); for (let k = 0; k < 3; k++) b.shape('box', V(x - .05 + k * .05, T + .05, z), V(.04, .05, .01), C('#c8a070')); person(b, x + .12, z, 3); for (const [dx, dz] of [[-.12, -.08], [.12, -.08], [-.12, .08], [.12, .08]]) b.shape('cyl6', V(x + dx, T, z + dz), V(.008, .16, .008), C('#7a5a3a')); b.shape('box', V(x, T + .16, z), V(.3, .015, .22), C(TEJA)); busy.push({ x, z, r: .18 }); }
    // las calles empedradas, los cafetos y las bugambilias en las orillas
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283 + .2, x = PX + Math.cos(a) * .78, z = PZ + Math.sin(a) * .66; if (!hits(busy, x, z, -.1)) b.shape('box', V(x, T + .002, z), V(.14, .006, .14), C('#b8ad98'), { rot: E(0, -a, 0) }); }
    grove(b, r, busy, { step: .26, keep: .7, m: .08, test: (x, z) => !hits(busy, x, z, .04) && Math.hypot(x - PX, z - PZ) > .85, plant: (x, z) => { const u = r(); if (u < .35) coffee(b, x, T, z, 1.3, r); else if (u < .55) { tree(b, x, T, z, 1.7, r, '#5f8a44'); b.shape('ico1', V(x + .03, T + .12, z), V(.05, .04, .05), C('#d8408a')); } else if (u < .8 && mancha(x, z) > .4) casaBlanca(b, r, x, z, Math.atan2(PX - x, PZ - z)); else tree(b, x, T, z, 1.9, r, '#4f7a3a'); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Salinas de Cuyutlán (rincón de 3) =====================
  // Los cuadros de sal mandan: los estanques bajos de evaporación en cuadrícula junto a la laguna, unos con agua
  // rosada, otros ya blancos de sal; los montones de sal como conos blancos, el salinero con la pala y la
  // carretilla, la galera de palma donde se guarda; la laguna de Cuyutlán y las garzas.
  function salinas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12600);
    const W = cunas(T3, lado(T3, SALINA, (x, z) => z > .9 && x > .2 ? 'water' : 'beach')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(SALINA)), 12600, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    estero(b, r, at, puntos3);
    // los estanques de evaporación en cuadrícula
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const x = -.25 + i * .22, z = .1 + j * .2; if (!inT3(x, z, .1) || agua(x, z)) continue; const t = (i + j) % 4; b.shape('box', V(x, T, z), V(.2, .02, .18), C('#d8ccb0')); b.shape('box', V(x, T + .021, z), V(.17, .004, .15), C(['#e8a0a8', '#d8c8d0', '#f6f6f2', '#f8f8f6'][t])); if (t === 3) for (let k = 0; k < 2; k++) b.shape('cone6', V(x + (k - .5) * .07, T + .02, z), V(.035, .04, .035), C('#fbfbfa')); busy.push({ x, z, r: .1 }); }
    // los montones grandes de sal, el salinero con la pala y la carretilla
    for (const [x, z, s] of [[.95, .35, 1.2], [1.2, .55, 1], [.85, .7, .9]]) { if (!inT3(x, z, .1)) continue; b.shape('cone8', V(x, T, z), V(.12 * s, .14 * s, .12 * s), C('#fbfbfa')); busy.push({ x, z, r: .12 * s }); }
    { const x = .75, z = .45; person(b, x, z, 3); b.shape('cyl12', V(x, T + .062, z), V(.026, .004, .026), C('#e8dcb8')); bar(b, V(x + .02, T + .03, z), V(x + .07, T, z + .05), .003, '#8a6a48'); b.shape('box', V(x - .08, T + .02, z + .05), V(.05, .03, .08), C('#7a8a9a')); b.shape('ico0', V(x - .08, T + .04, z + .05), V(.03, .015, .04), C('#fbfbfa')); }
    // la galera de palma
    const GX = 1.4, GZ = .1; for (const [dx, dz] of [[-.13, -.09], [.13, -.09], [-.13, .09], [.13, .09]]) b.shape('cyl6', V(GX + dx, T, GZ + dz), V(.009, .15, .009), C('#7a5a3a')); b.gable(GX, T + .15, GZ, .32, .24, .08, C('#c8a458'), 0); for (let k = 0; k < 4; k++) b.shape('box', V(GX - .08 + k * .055, T, GZ), V(.045, .05, .06), C('#e8e0cc')); busy.push({ x: GX, z: GZ, r: .2 });
    // la laguna con las garzas y la orilla
    for (let i = 0; i < 6; i++) { const x = .3 + r() * 1.3, z = 1.0 + r() * 1.2; if (agua(x, z) && inT3(x, z, .1)) garza(b, x, YW, z, r() * 6); }
    for (const [x, z] of puntos3(.2, r)) { if (agua(x, z) || hits(busy, x, z, .02) || !inT3(x, z, .05) || r() > .4) continue; if (z < .2) tree(b, x, T, z, 1.6, r, '#6a8a48'); else if (junto(at, x, z, 'water', .2)) mangrove(b, x, T, z, 1.2, r); else continue; busy.push({ x, z, r: .1 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Tuberos (rincón de 3) =====================
  // Los tuberos mandan: bajo los cocoteros, el tubero con su bule de tuba al hombro y su carrito, sirviendo en
  // vasos la tuba fresca con cacahuate y manzana picada; el que sube por la palma a cortar el corazón con su
  // escalera de muescas; los que toman sentados en la arena; las palmas cargadas y el mar al fondo.
  function tuba3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12610);
    const W = cunas(T3, (x, z) => z * .8 + x * .6 > 1.5 ? 'sea' : z < .2 && x < .8 ? 'grass' : 'beach'), at = W.at;
    floorBlend(g, T3, conMar(nb, COSTA, W.piso), 12610, W.piso);
    const busy = [];
    pacifico(b, r, at, puntos3);
    const bule = (x, y, z, s = 1) => { b.shape('ico1', V(x, y + .03 * s, z), V(.03 * s, .03 * s, .03 * s), C('#c8a050')); b.shape('ico1', V(x, y + .07 * s, z), V(.02 * s, .022 * s, .02 * s), C('#c8a050')); b.shape('cyl6', V(x, y + .088 * s, z), V(.006, .015, .006), C('#8a6a48')); };
    // el tubero con su bule al hombro y el carrito con los vasos
    const TX = .45, TZ = .7;
    person(b, TX, TZ, 3); b.shape('cyl12', V(TX, T + .062, TZ), V(.03, .004, .03), C('#e8dcb8')); bar(b, V(TX - .06, T + .06, TZ), V(TX + .06, T + .06, TZ), .004, '#8a6a48'); for (const sd of [-1, 1]) bule(TX + sd * .06, T - .01, TZ, .9);
    const CX = TX + .2, CZ = TZ + .05; b.shape('box', V(CX, T + .03, CZ), V(.14, .07, .09), C('#2fa3d9')); for (const sd of [-1, 1]) b.shape('cyl12', V(CX + sd * .07, T + .025, CZ), V(.025, .006, .025), C('#3a3a3a'), { rot: E(0, 0, Math.PI / 2) });
    for (let k = 0; k < 5; k++) { const x = CX - .05 + k * .025; b.shape('cyl12', V(x, T + .1, CZ), V(.01, .025, .01), C('#e8d8b0')); b.shape('cyl12', V(x, T + .122, CZ), V(.009, .004, .009), C('#f2c230')); }
    b.shape('cyl12', V(CX, T + .1, CZ + .03), V(.025, .02, .025), C('#c8945a')); bule(CX - .05, T + .1, CZ + .03, .7);
    busy.push({ x: TX, z: TZ, r: .14 }, { x: CX, z: CZ, r: .1 });
    // los que toman sentados en la arena con su vaso
    for (const [x, z, i] of [[.25, .95, 1], [.6, .98, 4], [.8, .85, 2]]) { person(b, x, z, i, YB - T - .02); b.shape('cyl12', V(x + .02, YB + .03, z + .01), V(.008, .02, .008), C('#e8d8b0')); }
    // la palma donde sube el tubero a cortar el corazón
    { const x = .05, z = .35; b.shape('trunk', V(x, T, z), V(.022, .5, .022), C('#9a7a56')); for (let k = 0; k < 7; k++) b.shape('box', V(x, T + .05 + k * .065, z + .02), V(.03, .006, .01), C('#7a5a3a')); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283; b.shape('cone4', V(x, T + .5, z), V(.035, .16, .007), C(['#4f9a4a', '#5aa650', '#46904a'][k % 3]), { rot: E(Math.sin(a) * 1.8, 0, -Math.cos(a) * 1.8), sway: 1.2 }); } for (let k = 0; k < 3; k++) b.shape('ico0', V(x + (k - 1) * .02, T + .47, z + .015), V(.016, .016, .016), C('#6b4a2e')); person(b, x, z + .03, 5, .34); bule(x + .03, T + .3, z + .04, .5); busy.push({ x, z, r: .1 }); }
    // las palmas cargadas de cocos y el mar
    for (const [x, z] of puntos3(.24, r)) { if (at(x, z) === 'sea' || hits(busy, x, z, .03) || !inT3(x, z, .06) || r() > .38) continue; palm(b, x, at(x, z) === 'beach' ? YB : T, z, 1.4 + r() * .3, r); busy.push({ x, z, r: .1 }); }
    for (const [x, z, a] of [[1.6, 1.6, .9]]) if (at(x, z) === 'sea') lancha(b, x, YW + .012, z, a, '#e8433a', 1);
    g.add(mesh(b));
    return g;
  }

  // ===================== Limonar (rincón de 3) =====================
  // Los limoneros mandan: las hileras de árboles redondos verde oscuro cargados de limones, los cortadores con sus
  // costales; la empacadora de Tecomán con su banda donde se escogen los limones, las cajas apiladas y el tráiler
  // cargando; el canal de riego entre las hileras.
  function limonar3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12620);
    const W = cunas(T3, lado(T3, CAMPO, (x, z) => 'field')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(CAMPO)), 12620, W.piso);
    const busy = [];
    // la empacadora con su banda, las cajas y el tráiler
    const EX = .1, EZ = .25; for (const [dx, dz] of [[-.25, -.14], [.25, -.14], [-.25, .14], [.25, .14]]) b.shape('box', V(EX + dx, T, EZ + dz), V(.02, .22, .02), C('#8a8478')); b.gable(EX, T + .22, EZ, .58, .34, .08, C('#a8a49a'), Math.PI / 2);
    b.shape('box', V(EX, T + .06, EZ), V(.42, .02, .08), C('#3a3a3a')); for (let k = 0; k < 12; k++) b.shape('ico0', V(EX - .19 + k * .035, T + .08, EZ + (r() - .5) * .05), V(.012, .012, .012), C('#6ac04a'));
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) person(b, EX - .12 + k * .12, EZ + sd * .1, k + (sd > 0 ? 3 : 0));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { b.shape('box', V(EX + .4 + i * .07, T + j * .045, EZ - .05), V(.06, .042, .045), C('#c8945a')); b.shape('box', V(EX + .4 + i * .07, T + j * .045 + .043, EZ - .05), V(.05, .004, .035), C('#6ac04a')); }
    busy.push({ x: EX, z: EZ, r: .32 }, { x: EX + .47, z: EZ - .05, r: .12 });
    { const x = .75, z = -.2, a = Math.PI / 2; b.shape('box', V(x, T + .03, z), V(.1, .1, .34), C('#e8e4da'), { rot: E(0, a, 0) }); b.shape('box', V(x - .24, T + .03, z), V(.1, .09, .12), C('#c8302a'), { rot: E(0, a, 0) }); busy.push({ x: x - .1, z, r: .22 }); }
    // las hileras de limoneros con sus limones y el canal de riego
    const limonero = (x, z) => { b.shape('trunk', V(x, T, z), V(.014, .06, .014), C('#6e5a44')); b.shape('ico0', V(x, T + .1, z), V(.09, .08, .09), C(['#2f6e3e', '#3a7a44', '#2a6438'][Math.floor(r() * 3)]), { sway: .2 }); for (let k = 0; k < 3; k++) { const a = r() * 6.283; b.shape('ico0', V(x + Math.cos(a) * .08, T + .08 + r() * .06, z + Math.sin(a) * .08), V(.012, .012, .012), C('#7ac84a')); } };
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const x = -.3 + i * .26 + (j % 2) * .05, z = .6 + j * .25; if (!inT3(x, z, .1) || hits(busy, x, z, .05)) continue; limonero(x, z); busy.push({ x, z, r: .1 }); }
    for (let j = 0; j < 7; j++) { const z = .72 + j * .25; strip(b, -.4, z, 1.8, z, .03, '#6aa0a0', T + .003); }
    for (const [x, z, i] of [[.3, 1.1, 1], [.8, .9, 4], [.05, 1.6, 2]]) { if (!inT3(x, z, .1)) continue; person(b, x, z, i); b.shape('cyl12', V(x + .04, T, z), V(.025, .05, .025), C('#c8b080')); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Perritos de Colima (rincón de 3) =====================
  // Los perritos mandan: las figuras de perros xoloitzcuintles gorditos de barro rojo bruñido, uno gigante sobre su
  // base en la plaza y muchos chiquitos secándose en fila; el taller con la alfarera modelando, el horno de leña
  // echando humo, los anaqueles con las piezas; la gente comprando.
  function perritos3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12630);
    const W = cunas(T3, lado(T3, TP, () => 'town')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 12630, W.piso);
    const busy = [];
    const perrito = (x, y, z, a, s = 1, col = BARRO[0]) => { const sn = Math.sin(a), c = Math.cos(a), R = E(0, a, 0);
      b.shape('oct1', V(x, y + .05 * s, z), V(.045 * s, .04 * s, .07 * s), C(col), { rot: R });
      for (const [u, v] of [[-.025, -.04], [.025, -.04], [-.025, .04], [.025, .04]]) b.shape('cyl6', V(x + c * u * s + sn * v * s, y, z - sn * u * s + c * v * s), V(.011 * s, .04 * s, .011 * s), C(col));
      b.shape('oct1', V(x + sn * .065 * s, y + .085 * s, z + c * .065 * s), V(.03 * s, .03 * s, .035 * s), C(col)); b.shape('cone4', V(x + sn * .09 * s, y + .08 * s, z + c * .09 * s), V(.014 * s, .03 * s, .014 * s), C(col), { rot: E(Math.PI / 2, a, 0) });
      for (const sd of [-1, 1]) b.shape('cone4', V(x + sn * .06 * s + c * sd * .018 * s, y + .11 * s, z + c * .06 * s - sn * sd * .018 * s), V(.01 * s, .025 * s, .008 * s), C(col));
      b.shape('cone4', V(x - sn * .07 * s, y + .06 * s, z - c * .07 * s), V(.008 * s, .04 * s, .008 * s), C(col), { rot: E(-1.2, a, 0) }); };
    // el perrito gigante en su base
    const GX = .5, GZ = .75; b.shape('box', V(GX, T, GZ), V(.36, .08, .3), C('#d8ccb4')); perrito(GX, T + .08, GZ, .6, 3.2); busy.push({ x: GX, z: GZ, r: .26 });
    for (let k = 0; k < 4; k++) person(b, GX - .25 + k * .17, GZ + .25, k);
    // el taller: la alfarera modelando, el horno echando humo y los anaqueles
    const TX = .1, TZ = 1.55; for (const [dx, dz] of [[-.2, -.12], [.2, -.12], [-.2, .12], [.2, .12]]) b.shape('cyl6', V(TX + dx, T, TZ + dz), V(.01, .18, .01), C('#7a5a3a')); b.shape('box', V(TX, T + .18, TZ), V(.48, .02, .32), C(TEJA));
    b.shape('box', V(TX - .05, T, TZ), V(.16, .06, .1), C('#8a6a48')); perrito(TX - .05, T + .06, TZ, 1.2, .8, '#c88a6a'); person(b, TX - .05, TZ + .1, 2);
    for (let k = 0; k < 3; k++) { b.shape('box', V(TX + .14, T + .03 + k * .06, TZ - .1), V(.14, .008, .06), C('#a88158')); for (let m = 0; m < 2; m++) perrito(TX + .1 + m * .07, T + .034 + k * .06, TZ - .1, 1.57, .5, BARRO[(k + m) % 3]); }
    busy.push({ x: TX, z: TZ, r: .28 });
    const HX = 1.35, HZ = .45; b.shape('cyl12', V(HX, T, HZ), V(.14, .12, .14), C('#b8664a')); b.shape('ico1', V(HX, T + .12, HZ), V(.14, .1, .14), C('#a8583e')); b.shape('box', V(HX, T + .02, HZ + .13), V(.06, .06, .02), C('#2a2420')); humo(b, r, HX, T + .22, HZ, 4); b.shape('box', V(HX + .2, T, HZ), V(.1, .06, .08), C('#8a6a48')); busy.push({ x: HX, z: HZ, r: .2 });
    // los perritos chiquitos secándose en fila
    for (let j = 0; j < 2; j++) for (let k = 0; k < 7; k++) { const x = .75 + k * .09, z = 1.15 + j * .14; if (inT3(x, z, .05) && !hits(busy, x, z)) perrito(x, T, z, 1.57 + (r() - .5) * .3, .55, BARRO[(k + j) % 3]); }
    busyLine(busy, .75, 1.2, 1.3, 1.2, .12);
    gente(b, r, 6, () => { const x = .2 + r() * 1.2, z = .3 + r() * 1.3; return hits(busy, x, z, -.02) || !inT3(x, z, .15) ? null : [x, z]; });
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .04) && Math.hypot(x - .6, z - .9) > .8, { at, keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Pan y ponche de Comala (rincón de 3) =====================
  // El portal manda (rehecho 5 dic): el portal blanco de arcos derecho al fondo, mirando al frente, con las mesas
  // largas llenas de canastas grandes de pan dulce (picones, conchas, cuernos) y sus vendedoras; a la derecha, el
  // puesto del ponche con su repisa alta de botellas de todos los colores (granada, tamarindo, guayaba, nanche) y
  // los vasitos de prueba; enfrente, el horno de leña redondo con el panadero sacando el pan con la pala; las bancas
  // verdes con la gente comiendo, la vendedora con su canasta en la cabeza y el papel picado.
  function pan3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12640);
    const W = cunas(T3, lado(T3, TP, () => 'town')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 12640, W.piso);
    const busy = [], PAN = ['#d8944a', '#c8803a', '#e8b060', '#b8703a', '#f0c880'];
    b.shape('box', V(.45, T + .002, .95), V(1.5, .008, 1.3), C('#e8dcc4'));
    const canasta = (x, y, z, s = 1) => { b.shape('cyl12', V(x, y, z), V(.07 * s, .035 * s, .07 * s), C('#a88050')); b.shape('cyl12', V(x, y + .033 * s, z), V(.074 * s, .008, .074 * s), C('#8a6a40')); for (let k = 0; k < 5; k++) { const a = k * 1.257; b.shape('ico0', V(x + Math.cos(a) * .035 * s, y + .045 * s, z + Math.sin(a) * .035 * s), V(.025 * s, .016 * s, .025 * s), C(PAN[k % 5])); } b.shape('ico0', V(x, y + .055 * s, z), V(.026 * s, .018 * s, .026 * s), C(PAN[4])); };
    // el portal blanco de arcos, derecho al fondo y mirando al frente
    const PZ = .2, PX0 = -.55, PX1 = .65;
    b.shape('box', V((PX0 + PX1) / 2, T, PZ - .12), V(PX1 - PX0, .3, .16), C(BLANCO)); b.gable((PX0 + PX1) / 2, T + .3, PZ - .05, PX1 - PX0 + .06, .32, .08, C(TEJA), 0);
    arcos(b, PX0 + .04, PZ + .08, PX1 - .04, PZ + .08, 5, .2, BLANCO2, true);
    for (let k = 0; k < 4; k++) b.shape('box', V(PX0 + .15 + k * .3, T + .06, PZ - .039), V(.08, .14, .004), C(k === 1 ? '#6a4a30' : '#4a5a6a'));
    // las mesas largas con las canastas grandes de pan y las vendedoras
    for (let k = 0; k < 2; k++) { const x = PX0 + .3 + k * .6, z = PZ + .02; b.shape('box', V(x, T, z), V(.5, .08, .14), C('#f2ede2')); b.shape('box', V(x, T + .08, z), V(.52, .006, .16), C(['#e8433a', '#2a8a4a'][k])); for (let m = 0; m < 3; m++) canasta(x - .16 + m * .16, T + .086, z, 1); person(b, x - .1, z - .1, k + 2); person(b, x + .1, z - .1, k + 4); }
    busy.push({ x: (PX0 + PX1) / 2, z: PZ, r: .35 }, { x: PX0 + .2, z: PZ, r: .25 }, { x: PX1 - .2, z: PZ, r: .25 });
    // el puesto del ponche con su repisa alta de botellas de colores
    const BX = 1.45, BZ = .65, PONCHE = ['#a8203a', '#8a4a22', '#e89a6a', '#f2c230', '#c84a7a', '#e8e0c0', '#6a2a5a'];
    b.shape('box', V(BX, T, BZ - .1), V(.5, .4, .06), C('#a88158'));
    for (let p = 0; p < 3; p++) { const y = T + .06 + p * .12; b.shape('box', V(BX, y, BZ - .05), V(.48, .012, .07), C('#8a6a48')); for (let k = 0; k < 8; k++) { b.shape('cyl6', V(BX - .2 + k * .057, y + .012, BZ - .05), V(.018, .08, .018), C(PONCHE[(k + p * 3) % 7])); b.shape('cyl6', V(BX - .2 + k * .057, y + .09, BZ - .05), V(.007, .02, .007), C('#3a3a3a')); } }
    b.shape('box', V(BX, T, BZ + .12), V(.46, .08, .12), C('#f2ede2')); for (let k = 0; k < 6; k++) b.shape('cyl12', V(BX - .17 + k * .07, T + .08, BZ + .12), V(.012, .02, .012), C(PONCHE[k]));
    for (const [dx, dz] of [[-.25, -.12], [.25, -.12], [-.25, .2], [.25, .2]]) b.shape('box', V(BX + dx, T, BZ + dz), V(.01, .46, .01), C('#d8d0c0')); b.shape('box', V(BX, T + .46, BZ + .04), V(.56, .01, .38), C('#e8433a'));
    person(b, BX + .05, BZ + .02, 3); for (let k = 0; k < 3; k++) person(b, BX - .12 + k * .12, BZ + .25, k + 1);
    busy.push({ x: BX, z: BZ + .03, r: .32 });
    // el horno de leña redondo con el panadero sacando el pan con la pala
    const HX = .05, HZ = 1.2;
    b.shape('cyl12', V(HX, T, HZ), V(.2, .08, .2), C('#c8b89a')); b.shape('ico2', V(HX, T + .08, HZ), V(.19, .17, .19), C('#c8785a')); b.shape('box', V(HX, T + .1, HZ + .17), V(.08, .07, .04), C('#2a2420'));
    const gl = b.glow; b.glow = 1; b.shape('box', V(HX, T + .1, HZ + .16), V(.05, .03, .02), C('#e8702a')); b.glow = gl; humo(b, r, HX + .05, T + .26, HZ - .05, 3);
    person(b, HX + .05, HZ + .38, 7); bar(b, V(HX + .04, T + .05, HZ + .35), V(HX, T + .1, HZ + .2), .004, '#a88158'); b.shape('box', V(HX, T + .1, HZ + .2), V(.06, .004, .05), C('#a88158'));
    for (let k = 0; k < 2; k++) canasta(HX + .25 + k * .14, T, HZ + .2, .9);
    busy.push({ x: HX, z: HZ + .1, r: .32 });
    // las bancas verdes con la gente comiendo y la vendedora con su canasta en la cabeza
    for (const [x, z, a] of [[.75, 1.25, 0], [.95, 1.7, 0], [.35, 1.85, 1.57]]) { if (!inT3(x, z, .12) || hits(busy, x, z, -.04)) continue; b.shape('box', V(x, T, z), V(.18, .035, .045), C(VERDE), { rot: E(0, a, 0) }); b.shape('box', V(x - Math.sin(a) * .025, T + .035, z - Math.cos(a) * .025), V(.18, .05, .01), C(VERDE), { rot: E(0, a, 0) }); for (const sd of [-1, 1]) person(b, x + Math.cos(a) * sd * .05, z - Math.sin(a) * sd * .05, Math.floor(r() * 6)); busy.push({ x, z, r: .12 }); }
    { const x = .55, z = .8; person(b, x, z, 2); canasta(x, T + .065, z, .8); busy.push({ x, z, r: .08 }); }
    papelPicado(b, PX0, .55, BX - .2, .5, T + .34);
    gente(b, r, 7, () => { const x = -.1 + r() * 1.5, z = .5 + r() * 1.2; return hits(busy, x, z, -.02) || !inT3(x, z, .15) ? null : [x, z]; });
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05) && (z < .05 || z > 1.9 || x > 1.75), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Pesca deportiva (rincón de 3) =====================
  // El pez vela en la báscula manda: el marco de madera con el pez vela azul colgado de la cola, su vela abierta y
  // su pico, y los pescadores posando para la foto con el trofeo; el muelle de tablas, los yates de pesca blancos con
  // sus tangones y sus cañas; la bahía y los pelícanos esperando su parte.
  function pesca3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12650);
    const W = cunas(T3, (x, z) => z * .8 + x * .6 > 1.25 ? 'sea' : z < .2 && x < .8 ? 'grass' : 'beach'), at = W.at;
    floorBlend(g, T3, conMar(nb, COSTA, W.piso), 12650, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    pacifico(b, r, at, puntos3);
    // el muelle de tablas que entra al mar
    const M0 = [.55, .75], M1 = [1.35, 1.85], ang = Math.atan2(M1[0] - M0[0], M1[1] - M0[1]);
    b.shape('box', V((M0[0] + M1[0]) / 2, T - .01, (M0[1] + M1[1]) / 2), V(.22, .02, Math.hypot(M1[0] - M0[0], M1[1] - M0[1])), C('#a88158'), { rot: E(0, ang, 0) });
    for (let t = 0; t <= 1.001; t += .2) for (const sd of [-1, 1]) b.shape('cyl6', V(M0[0] + (M1[0] - M0[0]) * t + Math.cos(ang) * sd * .1, YW - .03, M0[1] + (M1[1] - M0[1]) * t - Math.sin(ang) * sd * .1), V(.012, T - YW + .03, .012), C('#6e5238'));
    busyLine(busy, ...M0, ...M1, .14);
    // la báscula con el pez vela colgado y los pescadores posando
    const BX = .4, BZ = .5;
    for (const sd of [-1, 1]) b.shape('box', V(BX + sd * .15, T, BZ), V(.025, .42, .025), C('#7a5a3a')); b.shape('box', V(BX, T + .42, BZ), V(.36, .03, .03), C('#7a5a3a')); b.shape('box', V(BX, T + .38, BZ + .02), V(.06, .05, .03), C('#c8c8c0'));
    const AZ = '#2a6ab8'; bar(b, V(BX, T + .36, BZ + .02), V(BX, T + .1, BZ + .02), .028, AZ, .02); b.shape('cone4', V(BX, T + .37, BZ + .02), V(.04, .05, .01), C(AZ), { rot: E(Math.PI, 0, 0) });
    for (let k = 0; k < 4; k++) bar(b, V(BX, T + .28 - k * .04, BZ + .02), V(BX + .1 - k * .01, T + .29 - k * .045, BZ + .02), .012, '#1f4a90');
    bar(b, V(BX, T + .1, BZ + .02), V(BX, T - .0, BZ + .02), .004, '#1f3a60');
    for (let k = 0; k < 4; k++) { person(b, BX - .15 + k * .1, BZ + .16, k + 1); b.shape('cyl12', V(BX - .15 + k * .1, T + .062, BZ + .16), V(.022, .006, .022), C(['#fbfaf6', '#f2c230'][k % 2])); }
    person(b, BX + .1, BZ + .45, 4); b.shape('box', V(BX + .1, T + .04, BZ + .43), V(.02, .015, .012), C('#2a2a2a'));
    busy.push({ x: BX, z: BZ, r: .2 }, { x: BX, z: BZ + .2, r: .18 });
    // los yates de pesca con sus tangones y sus cañas
    const yate = (x, z, a) => { const s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x, YW - .01, z), V(.12, .06, .38), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('cone4', V(x + s * .22, YW - .01, z + c * .22), V(.085, .1, .045), C('#fbfaf6'), { rot: E(Math.PI / 2, a, 0) }); b.shape('box', V(x + s * .03, YW + .05, z + c * .03), V(.1, .07, .14), C('#f2efe6'), { rot: E(0, a, 0) }); b.shape('box', V(x + s * .03, YW + .12, z + c * .03), V(.11, .008, .16), C('#2a4a6a'), { rot: E(0, a, 0) }); for (const sd of [-1, 1]) bar(b, V(x + c * sd * .05, YW + .12, z - s * sd * .05), V(x + c * sd * .26 - s * .1, YW + .3, z - s * sd * .26 - c * .1), .004, '#d8d8d0'); for (let k = 0; k < 3; k++) bar(b, V(x - s * .16 + c * (k - 1) * .03, YW + .05, z - c * .16 - s * (k - 1) * .03), V(x - s * .26 + c * (k - 1) * .06, YW + .2, z - c * .26 - s * (k - 1) * .06), .002, '#2a2a2a'); };
    for (const [x, z, a] of [[1.15, 1.25, ang + Math.PI], [1.6, 1.4, ang + Math.PI]]) if (mar(x, z) && inT3(x, z, .1)) { yate(x, z, a); busy.push({ x, z, r: .2 }); }
    { const x = .6, z = 1.9; if (mar(x, z) && inT3(x, z, .15)) yate(x, z, .9); }
    // los pelícanos esperando su parte y la playita
    for (let k = 0; k < 5; k++) { const t = .2 + k * .15; pelicano(b, M0[0] + (M1[0] - M0[0]) * t + .1, T + .01, M0[1] + (M1[1] - M0[1]) * t, ang + 1.57); }
    for (const [x, z] of puntos3(.22, r)) { if (at(x, z) !== 'beach' || hits(busy, x, z)) continue; if (r() < .14) palm(b, x, YB, z, 1.3, r); else if (r() < .1) person(b, x, z, Math.floor(r() * 6), YB - T); }
    orilla3(b, r, busy, (x, z) => at(x, z) === 'grass' && !hits(busy, x, z, .03), { at, keep: .6 });
    g.add(mesh(b));
    return g;
  }

  return {
    col_fuego7: { name: 'Volcán de Fuego · 7', cells: FLOWER7, make: fuego7 },
    col_nevado7: { name: 'Nevado de Colima · 7', cells: FLOWER7, make: nevado7 },
    col_comala7: { name: 'Comala, el pueblo blanco · 7', cells: FLOWER7, make: comala7 },
    col_pezvela7: { name: 'Escultura del Pez Vela · 7', cells: FLOWER7, make: pezvela7 },
    col_catedral7: { name: 'Catedral de Colima · 7', cells: FLOWER7, make: catedral7 },
    col_jardin7: { name: 'Jardín Libertad · 7', cells: FLOWER7, make: jardin7 },
    col_campana7: { name: 'La Campana · 7', cells: FLOWER7, make: campana7 },
    col_maria7: { name: 'Laguna La María · 7', cells: FLOWER7, make: maria7 },
    col_olaverde7: { name: 'Ola Verde de Cuyutlán · 7', cells: FLOWER7, make: olaverde7 },
    col_chanal7: { name: 'El Chanal · 7', cells: FLOWER7, make: chanal7 },
    col_sanantonio7: { name: 'Hacienda de San Antonio · 7', cells: FLOWER7, make: sanantonio7 },
    col_puerto7: { name: 'Puerto de Manzanillo · 7', cells: FLOWER7, make: puerto7 },
    col_carrizalillos7: { name: 'Laguna de Carrizalillos · 7', cells: FLOWER7, make: carrizalillos7 },
    col_pascuales7: { name: 'Boca de Pascuales · 7', cells: FLOWER7, make: pascuales7 },
    col_suchitlan7: { name: 'Suchitlán · 7', cells: FLOWER7, make: suchitlan7 },
    col_salinas3: { name: 'Salinas de Cuyutlán · 3', cells: T3, make: salinas3 },
    col_tuba3: { name: 'Tuberos · 3', cells: T3, make: tuba3 },
    col_limonar3: { name: 'Limonar · 3', cells: T3, make: limonar3 },
    col_perritos3: { name: 'Perritos de Colima · 3', cells: T3, make: perritos3 },
    col_pan3: { name: 'Pan y ponche de Comala · 3', cells: T3, make: pan3 },
    col_pesca3: { name: 'Pesca deportiva · 3', cells: T3, make: pesca3 },
  };
}
