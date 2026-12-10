// Un solo archivo por estado (1 dic): aquí están todas las joyas y rincones de Quintana Roo, hechos a mano (joyas
// de 7, rincones de 3; ids de estados-piezas.js con su huella: qroo_tulum7, qroo_chicle3…). El monumento manda,
// con espacio abierto y gente; orillas SUELTAS de selva o de palmas; el mar Caribe, la arena y las lagunas por
// cuñas (cunas/conMar). Herramientas comunes en mano-kit.js (las de la península: na, selva, escalera…).
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { palm, palapa, foam, bigLeaf, mangrove, turtle, monkey, ceiba, house, cow } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste (los tramos de engine.js)
const SIDE = (...t) => k => t[k];
const COAST = SIDE('beach', 'beach', 'beach', 'beach', 'grass', 'beach');
const SELVA = SIDE('jungle', 'grass', 'jungle', 'jungle', 'grass', 'jungle');
const PLAYA = SIDE('beach', 'beach', 'beach', 'beach', 'beach', 'beach');
const PIEDRA = ['#d8ccb0', '#cdc0a2', '#c2b496', '#d2c6aa'];
const PATINA = '#a89e88', OSCURO = '#3a2e26';
const COLOR = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#e84a8a', '#9b59b6', '#fbf6ec'];
const CARIBE = ['#7fe0e0', '#5fd0dc', '#3fb8d0', '#2fa0c8', '#2a86b8']; // de la orilla a lo hondo
const CORAL = ['#f28a6a', '#e8c040', '#c86ab0', '#f4a0a0', '#7ac0a0', '#f07a3a'];

export function qrooPiezas(K) {
  const { T, mesh, floorBlend, person, strip } = K;
  const { inF, hits, byMid, outerOf, grove, busyLine, humo, seg, stall, T3, inT3, out3, fill3, rows3, gente, cunas, conMar,
    puntos, puntos3, espuma, sombrilla, YW, YB, na, mestiza, selva, escalera, flamenco, lancha } = manoKit(K);

  // ---------- reusables de Quintana Roo ----------
  const junto = (at, x, z, t, d) => [[d, 0], [-d, 0], [0, d], [0, -d]].some(([a, c]) => at(x + a, z + c) === t);
  // orilla suelta: selva baja (o palmas en la arena) y alguna casita maya
  const orilla = (b, r, busy, test, { keep = .4, casas = .06, palmas = 0, y = T, m = .05, step = .27 } = {}) => grove(b, r, busy, { step, keep, m, test, plant: (x, z) => {
    const yy = typeof y === 'function' ? y(x, z) : y;
    if (r() < casas) na(b, x, z, Math.atan2(-x, -z), 1, yy); else if (r() < palmas) palm(b, x, yy, z, 1.2 + r() * .3, r); else selva(b, r, x, z, yy);
    busy.push({ x, z, r: .1 });
  } });
  // el mar Caribe en franjas: manchones de turquesa claro cerca de la arena, más azul a lo hondo
  const caribe = (b, r, at, mar = 'sea') => { for (const [x, z] of puntos(.3, r)) { if (at(x, z) !== mar) continue; const k = junto(at, x, z, 'beach', .3) ? 0 : junto(at, x, z, 'beach', .6) ? 1 : 2; if (r() < .55) b.shape('cyl6', V(x, YW + .002, z), V(.2 + r() * .08, .003, .16 + r() * .06), C(CARIBE[k])); } };
  // carrito de golf (Isla Mujeres, Holbox)
  const carrito = (b, x, z, a, col = '#fbfaf6', y = T) => {
    const R = E(0, a, 0), s = Math.sin(a), c = Math.cos(a);
    b.shape('box', V(x, y + .012, z), V(.06, .03, .1), C(col), { rot: R });
    for (const sd of [-1, 1]) b.shape('box', V(x + s * sd * .04, y + .04, z + c * sd * .04), V(.004, .05, .004), C('#3a3a3a'));
    b.shape('box', V(x, y + .09, z), V(.066, .006, .1), C(col), { rot: R });
    for (const [u, v] of [[-.03, -.035], [.03, -.035], [-.03, .035], [.03, .035]]) b.shape('box', V(x + c * u + s * v, y, z - s * u + c * v), V(.012, .02, .02), C('#2a2a2a'), { rot: R });
  };
  // pez de colores, coral ramoso y buzo (bajo el agua transparente)
  const pez = (b, x, y, z, a, col) => { b.shape('oct1', V(x, y, z), V(.014, .01, .006), C(col), { rot: E(0, a, 0) }); b.shape('cone4', V(x - Math.cos(a) * .016, y, z + Math.sin(a) * .016), V(.008, .012, .003), C(col), { rot: E(0, a, Math.PI / 2) }); };
  const coral = (b, r, x, y, z, s = 1) => {
    const col = CORAL[Math.floor(r() * CORAL.length)], t = r();
    if (t < .4) for (let k = 0; k < 4; k++) { const a = k * 1.6 + r(); b.shape('cone4', V(x + Math.cos(a) * .012 * s, y, z + Math.sin(a) * .012 * s), V(.01 * s, .06 * s, .01 * s), C(col), { rot: E(Math.sin(a) * .4, 0, Math.cos(a) * .4) }); }
    else if (t < .7) b.shape('oct1', V(x, y + .012 * s, z), V(.035 * s, .022 * s, .03 * s), C(col));
    else { b.shape('cone4', V(x, y, z), V(.04 * s, .012 * s, .006), C(col), { rot: E(Math.PI / 2, r() * 3, 0) }); b.shape('box', V(x, y, z), V(.004, .05 * s, .05 * s), C(col)); }
  };
  const buzo = (b, x, y, z, a) => { b.shape('box', V(x, y, z), V(.014, .012, .06), C('#1f2a36'), { rot: E(0, a, 0) }); b.shape('cyl6', V(x, y + .01, z), V(.007, .03, .007), C('#f2c230'), { rot: E(Math.PI / 2, a, 0) }); b.shape('oct1', V(x + Math.sin(a) * .036, y, z + Math.cos(a) * .036), V(.01, .01, .01), C('#c9926a')); b.shape('box', V(x - Math.sin(a) * .04, y, z - Math.cos(a) * .04), V(.024, .003, .02), C('#2fa3d9'), { rot: E(0, a, 0) }); };
  // camastro blanco en la arena
  const camastro = (b, x, z, a, y = YB) => { b.shape('box', V(x, y, z), V(.035, .014, .09), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('box', V(x - Math.sin(a) * .04, y + .01, z - Math.cos(a) * .04), V(.035, .03, .012), C('#fbfaf6'), { rot: E(.5, a, 0) }); };
  // hotel de playa escalonado con sus balcones mirando al mar (rot)
  const hotel = (b, x, z, w, h, d, rot, col = '#f4efe6') => {
    const R = E(0, rot, 0), s = Math.sin(rot), c = Math.cos(rot);
    b.shape('box', V(x, T, z), V(w, h, d), C(col), { rot: R });
    for (let y = .05; y < h - .02; y += .055) b.shape('box', V(x + s * (d / 2 + .006), T + y, z + c * (d / 2 + .006)), V(w * .94, .012, .012), C('#8fc4d8'), { rot: R });
    b.shape('box', V(x, T + h, z), V(w + .02, .015, d + .02), C('#c8c0b0'), { rot: R });
  };

  // ===================== Tulum =====================
  // El Castillo manda (rehecho 1 dic): el templo maya grande en la orilla del acantilado, con su basamento, el
  // templo de dos columnas y las alas, mirando a tierra y con la espalda al mar; el acantilado de roca blanca cae
  // directo al agua turquesa (la tierra está alta y el mar abajo), salvo la caleta de arena de la izquierda con
  // los bañistas; a la derecha, el Templo del Dios del Viento en su punta; detrás, la plaza de pasto con los
  // visitantes y las iguanas, y la muralla al fondo; palmas sueltas.
  function tulum7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9200);
    const orillaZ = x => .35 + Math.sin(x * 1.6) * .15 + (x > 1 ? (x - 1) * .5 : 0);
    const caleta = (x, z) => x < -.35 && x > -1.75 && z < orillaZ(x) + .7;
    const W = cunas(FLOWER7, (x, z) => z < orillaZ(x) ? 'grass' : caleta(x, z) ? 'beach' : 'sea'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COAST, W.piso), 9200, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    caribe(b, r, at);
    // el acantilado: peñas blancas apiladas a lo largo de la orilla, del agua a lo alto
    const RO = ['#e2d8c4', '#d4c8b0', '#cfc2a8', '#e8e0cc'];
    for (let x = -2.5; x < 2.5; x += .13) {
      const z = orillaZ(x); if (!inF(x, z, .04)) continue;
      const abajo = caleta(x, z + .1) ? YB : YW;
      b.shape('ico0', V(x, abajo, z + .03), V(.1 + r() * .04, T - abajo + .02, .08), C(RO[Math.floor(r() * 4)]), { rot: E(0, r() * 3, 0) });
      if (r() < .5) b.shape('ico0', V(x + .05, abajo, z + .1), V(.07, (T - abajo) * .6, .06), C(RO[Math.floor(r() * 4)]), { rot: E(0, r() * 3, 0) });
      if (!caleta(x, z + .1) && r() < .7) foam(b, x, YW + .004, z + .17, .09, .1);
    }
    // el Castillo: basamento, escalinata hacia tierra, templo con dos columnas, friso y las alas
    const CX = .25, CZ = -.15;
    b.shape('box', V(CX, T, CZ), V(1.0, .18, .7), C(PIEDRA[0])); b.shape('box', V(CX, T + .18, CZ), V(1.02, .025, .72), C(PATINA));
    escalera(b, CX, CZ, Math.PI, .42, T, T + .2, .8, .3, 8);
    const Y = T + .2;
    b.shape('box', V(CX, Y, CZ + .05), V(.48, .26, .36), C(PIEDRA[1])); b.shape('box', V(CX, Y + .26, CZ + .05), V(.52, .06, .4), C(PATINA)); b.shape('box', V(CX, Y + .32, CZ + .05), V(.4, .05, .3), C(PIEDRA[3]));
    b.shape('box', V(CX, Y, CZ - .131), V(.22, .17, .006), C(OSCURO));
    for (const sd of [-1, 1]) b.shape('cyl6', V(CX + sd * .07, Y, CZ - .14), V(.022, .19, .022), C(PIEDRA[2]));
    for (let k = 0; k < 3; k++) b.shape('box', V(CX - .14 + k * .14, Y + .27, CZ - .152), V(.07, .035, .006), C('#b8aa8c'));
    for (const sd of [-1, 1]) b.shape('box', V(CX + sd * .1, Y + .14, CZ + .232), V(.04, .05, .006), C(OSCURO));
    for (const sd of [-1, 1]) { const x = CX + sd * .62; b.shape('box', V(x, T, CZ + .05), V(.3, .2, .36), C(PIEDRA[2])); b.shape('box', V(x, T + .2, CZ + .05), V(.32, .025, .38), C(PATINA)); b.shape('box', V(x, T + .03, CZ - .131), V(.08, .1, .006), C(OSCURO)); }
    for (let i = 0; i < 5; i++) person(b, CX - .2 + i * .1, CZ - .55 - (i % 2) * .05, i);
    busy.push({ x: CX, z: CZ, r: .85 }, { x: CX, z: CZ - .55, r: .25 });
    // el Templo del Dios del Viento en su punta, a la derecha
    const VX = 1.55, VZ = .55;
    b.shape('box', V(VX, T, VZ), V(.3, .1, .26), C(PIEDRA[0])); b.shape('box', V(VX, T + .1, VZ), V(.2, .14, .18), C(PIEDRA[1])); b.shape('box', V(VX, T + .24, VZ), V(.22, .025, .2), C(PATINA)); b.shape('box', V(VX, T + .1, VZ - .091), V(.06, .09, .006), C(OSCURO));
    busy.push({ x: VX, z: VZ, r: .25 });
    // la caleta: bañistas en la arena y en el agua clarita
    for (const [x, z] of puntos(.15, r)) { if (hits(busy, x, z)) continue; const t = at(x, z);
      if (t === 'beach') { if (r() < .25) person(b, x, z, Math.floor(r() * 6), YB - T); else if (r() < .1) camastro(b, x, z, 2.6); }
      else if (t === 'sea') { if (junto(at, x, z, 'beach', .15) && r() < .6) foam(b, x, YW + .004, z, .07, r() * .4); else if (junto(at, x, z, 'beach', .45) && r() < .15) person(b, x, z, Math.floor(r() * 6), YW - T); } }
    for (const [x, z, a] of [[.6, 1.5, .4], [-.3, 2.0, -.6]]) if (mar(x, z) && inF(x, z, .15)) lancha(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 7)], 2);
    // detrás: templos chicos, la muralla, iguanas y visitantes
    for (const [x, z] of [[-1.2, -.6], [-.7, -1.1], [1.15, -.75]]) { b.shape('box', V(x, T, z), V(.3, .12, .24), C(PIEDRA[Math.floor(Math.abs(x * 3)) % 4])); b.shape('box', V(x, T + .12, z), V(.32, .02, .26), C(PATINA)); b.shape('box', V(x, T + .02, z + .121), V(.05, .07, .006), C(OSCURO)); busy.push({ x, z, r: .18 }); }
    seg(b, -2.2, -1.25, -.9, -1.6, .12, .2, PIEDRA[2]); seg(b, -.6, -1.68, .9, -1.75, .12, .2, PIEDRA[2]);
    busyLine(busy, -2.2, -1.25, .9, -1.75, .12);
    for (let i = 0; i < 6; i++) { const x = -1.6 + r() * 2.8, z = -1.3 + r() * 1.3; if (hits(busy, x, z, .03) || at(x, z) !== 'grass') continue; b.shape('box', V(x, T, z), V(.05, .012, .014), C('#5a6a4a'), { rot: E(0, r() * 3, 0) }); }
    gente(b, r, 20, () => { const x = -1.9 + r() * 3.6, z = -1.3 + r() * 1.5; return hits(busy, x, z, .02) || at(x, z) !== 'grass' || z > orillaZ(x) - .15 || !inF(x, z, .2) ? null : [x, z]; });
    grove(b, r, busy, { step: .32, keep: .3, m: .06, test: (x, z) => at(x, z) === 'grass' && z < orillaZ(x) - .15, plant: (x, z) => { palm(b, x, T, z, 1.4 + r() * .3, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Laguna de Bacalar =====================
  // Las franjas mandan: la laguna de los siete colores, del turquesa casi blanco de la orilla al azul marino de lo
  // hondo, en bandas largas; el muelle de madera que entra con su palapita y las hamacas colgadas sobre el agua,
  // la gente echándose al agua y los kayaks; en la orilla, el Fuerte de San Felipe de piedra con sus baluartes y su
  // foso; los estromatolitos; la selva y unas casitas atrás.
  function bacalar7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9210);
    const W = cunas(FLOWER7, (x, z) => z > -.35 + x * .35 ? 'water' : x > .7 ? 'town' : 'jungle'), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => ['water', 'water', 'water', 'water', 'jungle', 'town'][k]), 9210, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    // los siete azules en bandas paralelas a la orilla
    const SIETE = ['#c8f4ec', '#a0ece4', '#6fdcd8', '#3fc4d0', '#2fa4c8', '#2a7eb8', '#22609a'];
    for (const [x, z] of puntos(.22, r)) { if (!agua(x, z)) continue; const d = (z - (-.35 + x * .35)) / 1.06, k = Math.min(6, Math.max(0, Math.floor(d * 2.6))); b.shape('cyl6', V(x, YW + .003, z), V(.16, .003, .13), C(SIETE[k])); }
    // estromatolitos en la orilla (piedras redondas y claras bajo el agua)
    for (const [x, z] of puntos(.18, r)) if (agua(x, z) && junto(at, x, z, 'jungle', .2) && r() < .45) b.shape('ico0', V(x, YW - .012, z), V(.04, .014, .035), C('#d8d0b8'));
    // el muelle con la palapita y las hamacas sobre el agua
    const M0 = [-.85, -.45], M1 = [-.35, 1.0], L = Math.hypot(M1[0] - M0[0], M1[1] - M0[1]), a = Math.atan2(M1[0] - M0[0], M1[1] - M0[1]);
    b.shape('box', V((M0[0] + M1[0]) / 2, YW + .05, (M0[1] + M1[1]) / 2), V(.13, .015, L), C('#b08a5e'), { rot: E(0, a, 0) });
    for (let t = 0; t <= 1.001; t += .2) for (const sd of [-1, 1]) b.shape('cyl6', V(M0[0] + (M1[0] - M0[0]) * t + Math.cos(a) * sd * .065, YW - .03, M0[1] + (M1[1] - M0[1]) * t - Math.sin(a) * sd * .065), V(.008, .09, .008), C('#7a5a3c'));
    const PX = M1[0], PZ = M1[1];
    b.shape('box', V(PX, YW + .05, PZ), V(.36, .015, .3), C('#b08a5e'));
    for (const [dx, dz] of [[-.16, -.13], [.16, -.13], [-.16, .13], [.16, .13]]) b.shape('cyl6', V(PX + dx, YW + .06, PZ + dz), V(.01, .2, .01), C('#7a5a3c'));
    b.shape('cone6', V(PX, YW + .26, PZ), V(.27, .14, .24), C('#c8a458'));
    for (let k = 0; k < 2; k++) { const z = PZ - .06 + k * .12; for (let i = 1; i < 6; i++) { const t = i / 6; b.shape('box', V(PX - .14 + t * .28, YW + .16 - Math.sin(t * Math.PI) * .07, z), V(.05, .006, .06), C(COLOR[(k * 3 + 1) % 7]), { sway: .3 }); } person(b, PX, z, k + 2, YW - T + .08); }
    for (let i = 0; i < 4; i++) person(b, M0[0] + (M1[0] - M0[0]) * (.2 + i * .2), M0[1] + (M1[1] - M0[1]) * (.2 + i * .2), i, YW - T + .065);
    busyLine(busy, M0[0], M0[1], M1[0], M1[1], .12); busy.push({ x: PX, z: PZ, r: .25 });
    // gente en el agua y kayaks
    for (let i = 0; i < 6; i++) { const x = PX + (r() - .5) * .7, z = PZ + .25 + r() * .4; if (agua(x, z) && inF(x, z, .05)) { b.shape('oct1', V(x, YW + .006, z), V(.012, .012, .012), C('#c9926a')); } }
    for (const [x, z, ka] of [[.6, 1.3, .3], [1.1, .9, -.4], [.0, 1.85, 1.2], [1.4, 1.6, .8]]) if (agua(x, z) && inF(x, z, .1)) { b.shape('box', V(x, YW + .002, z), V(.035, .02, .16), C(COLOR[Math.floor(r() * 7)]), { rot: E(0, ka, 0) }); person(b, x, z, 2, YW - T); bar(b, V(x - Math.cos(ka) * .07, YW + .03, z + Math.sin(ka) * .07), V(x + Math.cos(ka) * .07, YW + .05, z - Math.sin(ka) * .07), .003, '#e8e0cc'); }
    // el Fuerte de San Felipe en la orilla de arriba: cuadrado con baluartes en punta, foso y bandera
    const FX = 1.25, FZ = -.8, FS = .55;
    b.shape('box', V(FX, T - .006, FZ), V(FS + .35, .012, FS + .35), C('#5f9a8a'));
    b.shape('box', V(FX, T, FZ), V(FS, .2, FS), C('#c8bca0')); b.shape('box', V(FX, T + .2, FZ), V(FS + .02, .02, FS + .02), C('#b8ac90'));
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { b.shape('box', V(FX + sx * FS / 2, T, FZ + sz * FS / 2), V(.2, .2, .2), C('#bcb094'), { rot: E(0, Math.PI / 4, 0) }); b.shape('cone4', V(FX + sx * FS / 2, T + .2, FZ + sz * FS / 2), V(.06, .05, .06), C('#a89c80')); }
    b.shape('box', V(FX, T + .002, FZ), V(FS - .12, .2, FS - .12), C('#9ec46a'));
    b.shape('box', V(FX, T, FZ + FS / 2 + .002), V(.08, .1, .006), C(OSCURO));
    b.shape('cyl6', V(FX + .15, T + .2, FZ - .1), V(.005, .3, .005), C('#d8d8d0')); for (let k = 0; k < 3; k++) b.shape('box', V(FX + .17 + k * .035, T + .44, FZ - .1), V(.035, .06, .004), C(['#2f8a4a', '#fbfaf6', '#c8352e'][k]), { sway: .3 });
    for (let k = 0; k < 4; k++) b.shape('cyl6', V(FX - .2 + k * .13, T + .2, FZ + FS / 2 - .02), V(.012, .05, .012), C('#3a3a3a'), { rot: E(Math.PI / 2, 0, 0) });
    gente(b, r, 6, () => [FX - .15 + r() * .3, FZ - .15 + r() * .3, .2]);
    busy.push({ x: FX, z: FZ, r: .55 });
    // casitas del pueblo y la selva atrás, sueltas
    orilla(b, r, busy, (x, z) => !agua(x, z) && !junto(at, x, z, 'water', .15), { keep: .4, casas: .25 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cobá =====================
  // Nohoch Mul manda: la pirámide más alta de la península, de cuerpos redondeados en las esquinas, con su
  // escalinata empinada y la cuerda por donde suben los visitantes, y el templito arriba asomando sobre la selva;
  // al pie, el sacbé blanco por donde llegan en bicis y en triciclos; la estela tallada bajo su palapita; la selva
  // alta y tupida alrededor (aquí la selva sí llega cerca: Cobá está dentro de ella).
  function coba7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9220);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 9220, byMid((x, z) => Math.hypot(x, z + .3) < 1.25 || Math.abs(x - z * .35 - .2) < .3 ? 'grass' : 'jungle'));
    const busy = [];
    const PX = 0, PZ = -.45, N = 7, DH = .17;
    for (let i = 0; i < N; i++) {
      const w = 1.5 - i * .14, d = 1.25 - i * .12, y = T + i * DH;
      b.shape('box', V(PX, y, PZ), V(w, DH * .85, d), C(PIEDRA[i % 4]));
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl12', V(PX + sx * (w / 2 - .06), y, PZ + sz * (d / 2 - .06)), V(.075, DH * .85, .075), C(PIEDRA[(i + 1) % 4]));
      b.shape('box', V(PX, y + DH * .85, PZ), V(w - .05, DH * .15, d - .05), C(PATINA));
    }
    const TOP = T + N * DH;
    b.shape('box', V(PX, TOP, PZ - .1), V(.34, .17, .26), C(PIEDRA[1])); b.shape('box', V(PX, TOP + .17, PZ - .1), V(.38, .03, .3), C(PATINA)); b.shape('box', V(PX, TOP, PZ + .031), V(.08, .11, .006), C(OSCURO));
    escalera(b, PX, PZ, 0, .4, T, TOP, 1.25 / 2 + .45, .05, 30, '#d6caae');
    bar(b, V(PX - .06, T + .03, PZ + 1.08), V(PX - .06, TOP + .03, PZ + .1), .004, '#e8e0cc');
    for (let i = 0; i < 9; i++) { const f = .05 + i * .11; person(b, PX + (i % 2 ? .1 : -.1), PZ + 1.07 - f * 1.0, i, f * (TOP - T) + .004); }
    for (let i = 0; i < 4; i++) person(b, PX - .15 + i * .1, PZ + .12, i + 2, TOP - T);
    busy.push({ x: PX, z: PZ, r: .95 }, { x: PX, z: PZ + .9, r: .3 });
    // el sacbé con bicis y triciclos
    const S0 = [.75, 2.5], S1 = [.2, .75];
    strip(b, S0[0], S0[1], S1[0], S1[1], .34, '#eee8d8', T + .003);
    busyLine(busy, S0[0], S0[1], S1[0], S1[1], .2);
    const bici = (x, z, a, col) => { for (const sd of [-1, 1]) b.shape('cyl12', V(x + Math.sin(a) * sd * .025, T + .016, z + Math.cos(a) * sd * .025), V(.016, .003, .016), C('#2a2a2a'), { rot: E(Math.PI / 2, a, 0) }); bar(b, V(x - Math.sin(a) * .025, T + .016, z - Math.cos(a) * .025), V(x + Math.sin(a) * .025, T + .03, z + Math.cos(a) * .025), .003, col); person(b, x, z, Math.floor(Math.abs(x * 37)) % 6, .02); };
    { const a = Math.atan2(S1[0] - S0[0], S1[1] - S0[1]); for (let i = 0; i < 6; i++) { const t = .1 + i * .15, sd = i % 2 ? .08 : -.08; bici(S0[0] + (S1[0] - S0[0]) * t + Math.cos(a) * sd, S0[1] + (S1[1] - S0[1]) * t - Math.sin(a) * sd, a + (i % 3 ? 0 : Math.PI), COLOR[i]); } }
    { const tx = .55, tz = 1.75; b.shape('box', V(tx, T + .03, tz), V(.08, .006, .08), C('#c8352e')); for (const sd of [-1, 1]) b.shape('cyl12', V(tx + sd * .04, T + .016, tz + .03), V(.016, .003, .016), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); person(b, tx, tz, 1, .035); person(b, tx + .02, tz - .07, 5, .02); }
    // la estela bajo su palapita
    const EX = -.95, EZ = .75;
    b.shape('box', V(EX, T, EZ), V(.1, .26, .05), C('#b8ac90')); for (let k = 0; k < 4; k++) b.shape('box', V(EX, T + .04 + k * .055, EZ + .026), V(.07, .03, .004), C('#9a8e74'));
    for (const [dx, dz] of [[-.13, -.1], [.13, -.1], [-.13, .1], [.13, .1]]) b.shape('cyl6', V(EX + dx, T, EZ + dz), V(.008, .3, .008), C('#7a5a3a'));
    b.shape('cone6', V(EX, T + .3, EZ), V(.24, .1, .2), C('#c8a458'));
    for (let i = 0; i < 4; i++) person(b, EX + .2 + (i % 2) * .06, EZ + .1 + i * .03, i);
    busy.push({ x: EX, z: EZ, r: .2 });
    gente(b, r, 12, () => { const x = -1 + r() * 2, z = .4 + r() * .7; return hits(busy, x, z, .02) || Math.hypot(x, z + .3) > 1.3 ? null : [x, z]; });
    // la selva alta y tupida, con ceibas y monos
    grove(b, r, busy, { step: .24, keep: .62, test: (x, z) => Math.hypot(x, z + .3) > 1.25 && Math.abs(x - z * .35 - .2) > .3, plant: (x, z) => { const t = r(); if (t < .45) tree(b, x, T, z, 2.4 + r() * .6, r, ['#3f7a3e', '#4a8a44', '#367034'][Math.floor(r() * 3)]); else if (t < .62) ceiba(b, x, T, z, 1.3, r); else if (t < .8) bigLeaf(b, x, T, z, 1.5, r); else palm(b, x, T, z, 1.2, r, false); busy.push({ x, z, r: .1 }); } });
    for (let i = 0; i < 3; i++) monkey(b, -1.9 + i * 1.6, T + .2, -1.5 + (i % 2) * .4, r);
    g.add(mesh(b));
    return g;
  }

  // ===================== Isla Mujeres =====================
  // Punta Sur manda: la punta de roca que entra al mar, con el faro blanco y rojo, el sendero y las esculturas de
  // colores del jardín de esculturas, y el templito de Ixchel en la orilla; el mar turquesa batiendo en las rocas;
  // detrás, el pueblo de casitas de colores con las calles de arena y los carritos de golf; la playa con palapas.
  function mujeres7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9230);
    const punta = (x, z) => x > -.2 && z > -.4 && z < 2.6 - x * .3 && Math.abs(z - .9 - (x - .9) * .5) < .75 - (x - .9) * .1;
    const W = cunas(FLOWER7, (x, z) => punta(x, z) ? 'grass' : z > .2 - x * .15 ? 'sea' : z > -.55 ? 'beach' : 'town'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COAST, W.piso), 9230, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    caribe(b, r, at);
    // la punta de roca alzada con pasto encima y su orilla cortada
    for (const [x, z] of puntos(.17, r)) {
      if (at(x, z) !== 'grass') continue;
      const borde = junto(at, x, z, 'sea', .18), h = borde ? .12 : .2;
      b.shape('box', V(x, T - .02, z), V(.18, h + .02, .18), C(['#cfc2a8', '#c2b496', '#d8ccb4'][Math.floor(r() * 3)]));
      b.shape('box', V(x, T + h, z), V(.17, .012, .17), C(borde ? '#c8bc9c' : '#8aae5a'));
      if (borde && r() < .5) { b.shape('ico0', V(x + (r() - .5) * .15, YW, z + (r() - .5) * .15), V(.08, .05, .07), C('#b8ac90')); foam(b, x + .1, YW + .004, z + .1, .08, r() * 6); }
    }
    // el faro en la punta y el templito de Ixchel en la orilla
    const FX = 1.25, FZ = 1.25, Y = T + .2;
    b.shape('box', V(FX, Y, FZ), V(.16, .1, .16), C('#fbfaf6'));
    b.shape('cyl12', V(FX, Y + .1, FZ), V(.06, .55, .06), C('#fbfaf6')); for (let k = 0; k < 2; k++) b.shape('cyl12', V(FX, Y + .2 + k * .2, FZ), V(.063, .06, .063), C('#c8352e'));
    b.shape('cyl12', V(FX, Y + .65, FZ), V(.085, .015, .085), C('#3a3a3a')); b.shape('cyl12', V(FX, Y + .665, FZ), V(.045, .06, .045), C('#f6e8a0')); b.shape('cone8', V(FX, Y + .725, FZ), V(.06, .05, .06), C('#c8352e'));
    const IX = 1.75, IZ = 2.1; b.shape('box', V(IX, Y - .08, IZ), V(.18, .1, .16), C(PIEDRA[2])); b.shape('box', V(IX, Y + .02, IZ), V(.2, .02, .18), C(PATINA)); b.shape('box', V(IX - .091, Y - .06, IZ), V(.006, .06, .05), C(OSCURO));
    busy.push({ x: FX, z: FZ, r: .14 }, { x: IX, z: IZ, r: .14 });
    // el sendero y las esculturas de colores
    for (let i = 0; i < 8; i++) { const t = i / 7, x = .2 + t * 1.4, z = .2 + t * 1.75 + Math.sin(t * 6) * .08; if (at(x, z) !== 'grass') continue; b.shape('box', V(x, Y + .002, z), V(.12, .006, .12), C('#e8dcc0'), { rot: E(0, t * 2, 0) }); if (i % 2) { const sx = x + .12, sz = z - .05; b.shape('box', V(sx, Y, sz), V(.05, .14, .05), C(COLOR[i % 7]), { rot: E(0, i, .2) }); b.shape('oct1', V(sx, Y + .16, sz), V(.04, .04, .04), C(COLOR[(i + 3) % 7])); busy.push({ x: sx, z: sz, r: .06 }); } else person(b, x, z, i, .2); }
    // la playa con palapas, camastros y bañistas
    for (const [x, z] of puntos(.18, r)) { if (hits(busy, x, z)) continue; const t = at(x, z);
      if (t === 'beach') { if (r() < .07) { palapa(b, x, YB, z, 1.6); camastro(b, x + .08, z + .05, 2.8); busy.push({ x, z, r: .15 }); } else if (r() < .15) person(b, x, z, Math.floor(r() * 6), YB - T); }
      else if (t === 'sea' && junto(at, x, z, 'beach', .15) && r() < .6) foam(b, x, YW + .004, z, .07, r() * .4); }
    for (const [x, z, a] of [[-.6, 1.4, .8], [.2, 2.1, -.3]]) if (mar(x, z) && inF(x, z, .15)) lancha(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 7)], 2);
    // el pueblo de colores atrás con sus calles de arena y los carritos de golf
    strip(b, -2.3, -.8, 1.2, -1.2, .2, '#ece2cc', T + .002); busyLine(busy, -2.3, -.8, 1.2, -1.2, .12);
    for (const [x, a, col] of [[-1.4, 1.46, '#fbfaf6'], [-.6, -1.68, '#f2c230'], [.4, 1.46, '#7fc4d4']]) carrito(b, x, -.85 - (x + 2.3) * .114 + (a > 0 ? -.04 : .04), a, col);
    grove(b, r, busy, { step: .32, keep: .45, m: .08, test: (x, z) => at(x, z) === 'town', plant: (x, z) => { if (r() < .55) house(b, x, T, z, .18, .14, .14, ['#f2c230', '#e8846a', '#7fc4d4', '#f4c6c6', '#a6d8a0', '#c8b4e0', '#fbfaf6'][Math.floor(r() * 7)], Math.atan2(0, 1), r, false); else palm(b, x, T, z, 1.3, r); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Arrecife de Cozumel =====================
  // El arrecife manda: el agua tan clara que deja ver el fondo, con las cabezas de coral de colores (abanicos,
  // cerebros, cuernos), los cardúmenes de peces amarillos y azules, la tortuga, la mantarraya y los buzos con sus
  // tanques siguiendo al guía; arriba, las lanchas de buceo con la bandera roja de la raya blanca y los que hacen
  // snorkel; en la orilla de atrás, el muelle de madera, la arena y las palmas.
  function cozumel7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9240);
    const W = cunas(FLOWER7, (x, z) => z < -1.75 + x * .12 ? 'beach' : 'sea'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, PLAYA, W.piso), 9240, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', Y0 = YW - .045;
    // el fondo de arena clara y las cabezas de coral
    for (const [x, z] of puntos(.34, r)) if (mar(x, z) && r() < .55) b.shape('cyl6', V(x, Y0 - .004, z), V(.2, .004, .16), C(r() < .5 ? '#e8e0c4' : '#d8d0b0'));
    for (const [x, z] of puntos(.13, r)) { if (!mar(x, z) || junto(at, x, z, 'beach', .3)) continue; const banco = Math.sin(x * 1.7 + 1) + Math.cos(z * 1.9) > .2; if (!banco || r() < .3) continue; coral(b, r, x, Y0, z, 1 + r() * .6); }
    // cardúmenes, la tortuga y la mantarraya
    for (const [cx, cz, col] of [[-.6, .2, '#f2c230'], [.8, -.3, '#2fa3d9'], [.2, 1.2, '#f2c230'], [-1.2, 1.3, '#e8433a']]) for (let i = 0; i < 9; i++) { const x = cx + (r() - .5) * .3, z = cz + (r() - .5) * .2; if (mar(x, z) && inF(x, z, .05)) pez(b, x, YW - .018 - r() * .015, z, .4, col); }
    turtle(b, .9, YW - .025, .9, 2.4, 1.2);
    { const mx = -.9, mz = -.6; b.shape('oct1', V(mx, Y0 + .008, mz), V(.09, .008, .07), C('#5a5a62')); b.shape('box', V(mx - .11, Y0 + .008, mz), V(.1, .003, .004), C('#5a5a62')); }
    // los buzos siguiendo al guía
    for (let i = 0; i < 5; i++) buzo(b, -.2 + i * .14, YW - .03, .55 - i * .1, 1.1);
    // las lanchas de buceo con su bandera y los de snorkel
    for (const [x, z, a] of [[.3, -.35, .3], [-1.4, .3, -.6], [1.5, .6, 1.2]]) {
      if (!mar(x, z) || !inF(x, z, .2)) continue;
      b.shape('box', V(x, YW - .005, z), V(.11, .045, .32), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .04, z - Math.cos(a) * .04), V(.1, .006, .14), C('#2f6fb0'), { rot: E(0, a, 0) });
      for (const sd of [-1, 1]) b.shape('box', V(x + Math.cos(a) * sd * .045, YW + .04, z - Math.sin(a) * sd * .045), V(.004, .04, .004), C('#d8d8d0'));
      b.shape('box', V(x, YW + .04, z + .1), V(.004, .1, .004), C('#d8d8d0')); b.shape('box', V(x + .02, YW + .12, z + .1), V(.04, .03, .003), C('#d8302a')); b.shape('box', V(x + .02, YW + .12, z + .1), V(.045, .006, .004), C('#fbfaf6'), { rot: E(0, 0, -.6) });
      for (let k = 0; k < 3; k++) person(b, x + Math.sin(a) * (k - 1) * .07, z + Math.cos(a) * (k - 1) * .07, k, YW - T + .02);
    }
    for (let i = 0; i < 7; i++) { const x = -.9 + r() * 1.6, z = -.9 + r() * .9; if (!mar(x, z)) continue; b.shape('oct1', V(x, YW + .006, z), V(.012, .01, .02), C('#1f2a36')); b.shape('box', V(x, YW + .012, z - .01), V(.004, .02, .004), C('#f07a1a')); }
    // la orilla de atrás: muelle, arena y palmas
    const M0 = [-.3, -1.85], M1 = [-.25, -1.15];
    b.shape('box', V(-.28, YB + .02, -1.5), V(.12, .015, .7), C('#b08a5e')); for (let z = -1.8; z < -1.15; z += .16) for (const sd of [-1, 1]) b.shape('cyl6', V(-.28 + sd * .055, YW - .02, z), V(.008, YB - YW + .05, .008), C('#7a5a3c'));
    busyLine(busy, ...M0, ...M1, .1);
    for (const [x, z] of puntos(.2, r)) { if (mar(x, z) || hits(busy, x, z)) continue; if (r() < .2) palm(b, x, YB, z, 1.3, r); else if (r() < .15) person(b, x, z, Math.floor(r() * 6), YB - T); }
    for (const [x, z] of puntos(.15, r)) if (mar(x, z) && junto(at, x, z, 'beach', .15) && r() < .5) foam(b, x, YW + .004, z, .07, r() * .4);
    g.add(mesh(b));
    // los peces que van y vienen
    const fb = new Builder(); for (let i = 0; i < 10; i++) pez(fb, (i % 5) * .06, YW - .02, Math.floor(i / 5) * .05, 0, '#2fa3d9');
    const cardumen = mesh(fb); g.add(cardumen);
    g.userData.update = t => { const a = t * .3; cardumen.position.set(Math.cos(a) * .9, 0, .2 + Math.sin(a) * .6); cardumen.rotation.y = -a - Math.PI / 2; };
    g.userData.update(0);
    return g;
  }

  // ===================== Gran Cenote =====================
  // El cenote manda: la poza abierta en forma de media luna con el agua transparente y la cueva que se mete bajo la
  // roca (la sombra del techo, las estalactitas, las raíces que bajan hasta el agua), las plataformas y escaleras
  // de madera, los nadadores con snorkel y las tortugas del cenote; arriba, la selva alrededor y la gente bajando.
  function grancenote7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9250);
    const poza = (x, z) => Math.hypot(x * .85, z - .25) < 1.05 && Math.hypot(x * .85 + .15, z - .8) > .45;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 9250, byMid((x, z) => poza(x, z) ? 'water' : 'jungle'));
    const busy = [];
    // el agua clarísima con el fondo de piedra
    for (const [x, z] of puntos(.16, r)) if (poza(x, z)) { b.shape('cyl6', V(x, T - .012, z), V(.1, .006, .09), C(r() < .5 ? '#7fd8d0' : '#a8e8e0')); if (r() < .15) b.shape('ico0', V(x, T - .02, z), V(.04, .02, .04), C('#c8c0a8')); }
    // la pared y la cueva: roca alta en la orilla de atrás, con el techo volado y su sombra
    const H = .4;
    for (let i = 0; i < 26; i++) {
      const a = Math.PI * 1.05 + i / 25 * Math.PI * .95, x = Math.cos(a) * 1.3 / .85, z = .25 + Math.sin(a) * 1.25;
      if (!inF(x, z, .05)) continue;
      b.shape('box', V(x, T - .02, z), V(.32, H + .02 + (i % 3) * .03, .3), C(['#b8ae94', '#a89e86', '#c4baa2'][i % 3]), { rot: E(0, -a + Math.PI / 2, 0) });
      b.shape('box', V(x, T + H + (i % 3) * .03, z), V(.3, .02, .28), C('#5f8a44'), { rot: E(0, -a + Math.PI / 2, 0) });
    }
    b.shape('box', V(-.1, T + .16, -.45), V(1.3, .07, .45), C('#9a9078'), { rot: E(0, .05, 0) });
    b.shape('box', V(-.1, T - .01, -.4), V(1.2, .16, .36), C('#1e2a2a'), { rot: E(0, .05, 0) });
    for (let i = 0; i < 12; i++) b.shape('cone4', V(-.65 + i * .1, T + .16, -.24 - (i % 3) * .03), V(.018, .06 + (i % 3) * .02, .018), C('#c8bca0'), { rot: E(Math.PI, 0, 0) });
    for (let i = 0; i < 14; i++) { const x = -.75 + i * .11, L = .15 + r() * .2; b.shape('box', V(x, T + .3 - L, -.2 + (i % 2) * .03), V(.007, L, .007), C(i % 3 ? '#6a5a40' : '#4f7f3a'), { sway: .2 }); }
    busy.push({ x: 0, z: .25, r: 1.15 });
    // la islita de roca del medio con su árbol
    b.shape('ico0', V(-.15, T - .01, .8), V(.3, .1, .26), C('#b8ae94')); tree(b, -.15, T + .06, .8, 2.0, r, '#4f8a42');
    // las plataformas y escaleras de madera
    const plat = (x, z, w, d, a, y = T + .02) => { b.shape('box', V(x, y, z), V(w, .015, d), C('#a88158'), { rot: E(0, a, 0) }); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(x + u * w * .45, T - .03, z + v * d * .45), V(.008, y - T + .05, .008), C('#7a5a3c')); };
    plat(.85, .3, .3, .2, .4); plat(-.85, .55, .25, .3, -.3);
    for (let i = 0; i < 6; i++) b.shape('box', V(1.05 + i * .05, T + .02 + i * .045, .15 - i * .06), V(.12, .012, .06), C('#a88158'), { rot: E(0, .4, 0) });
    for (let i = 0; i < 4; i++) person(b, .8 + (i % 2) * .1, .28 + (i > 1 ? .06 : -.06), i, .035);
    person(b, -.85, .55, 3, .035);
    // los nadadores con snorkel y las tortugas
    for (let i = 0; i < 12; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * .9, x = Math.cos(a) * d / .85, z = .25 + Math.sin(a) * d; if (!poza(x, z) || z < -.15) continue; b.shape('oct1', V(x, T - .004, z), V(.012, .008, .02), C(['#f07a1a', '#2fa3d9', '#e84a8a'][i % 3])); b.shape('oct1', V(x, T + .004, z - .015), V(.009, .009, .009), C('#c9926a')); }
    for (const [x, z, a] of [[.3, .55, 1], [-.5, .1, 2.5]]) turtle(b, x, T - .02, z, a, .8);
    // la gente bajando por el sendero y la selva alrededor
    gente(b, r, 10, () => { const x = .8 + r() * 1, z = .6 + r() * 1.2; return poza(x, z) || hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => !poza(x, z) && Math.hypot(x * .85, z - .25) > 1.25, { keep: .55, casas: 0 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Holbox =====================
  // El tiburón ballena manda: el pez más grande del mar, gris azul con sus puntos blancos y la boca ancha, nadando
  // en el agua verde clara junto a la lancha, con los que nadan a su lado con snorkel (se mueve despacio); la
  // isla de arena blanca con las hamacas colgadas dentro del agua, el pueblo de casitas de colores con murales y
  // techos de palma, las calles de arena con los carritos de golf; los flamencos en la orilla de la laguna.
  function holbox7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9260);
    const W = cunas(FLOWER7, (x, z) => z > -.05 - x * .1 ? 'sea' : z > -.75 - x * .1 ? 'beach' : 'town'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COAST, W.piso), 9260, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    for (const [x, z] of puntos(.3, r)) if (mar(x, z) && r() < .5) b.shape('cyl6', V(x, YW + .002, z), V(.2, .003, .16), C(junto(at, x, z, 'beach', .4) ? '#9ee0c8' : '#6cc8bc'));
    // las lanchas del paseo, con su gente
    for (const [x, z, a] of [[-.35, 1.25, 1.2], [1.4, .7, -.4], [-1.5, .9, .6]]) if (mar(x, z) && inF(x, z, .2)) lancha(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 7)], 3);
    for (let i = 0; i < 7; i++) { const a = r() * 6.283, x = .35 + Math.cos(a) * .55, z = 1.3 + Math.sin(a) * .4; if (!mar(x, z)) continue; b.shape('oct1', V(x, YW + .006, z), V(.012, .01, .02), C('#1f2a36')); b.shape('box', V(x, YW + .012, z - .01), V(.004, .02, .004), C('#f07a1a')); }
    // las hamacas dentro del agua, en la orilla, y el letrero de colores
    for (let i = 0; i < 4; i++) { const x = -1.6 + i * .35, z = .2 - x * .1 + .12; if (!mar(x, z)) continue; for (const sd of [-1, 1]) b.shape('cyl6', V(x + sd * .12, YW - .02, z), V(.01, .2, .01), C('#7a5a3c')); for (let k = 1; k < 6; k++) { const t = k / 6; b.shape('box', V(x - .12 + t * .24, YW + .14 - Math.sin(t * Math.PI) * .07, z), V(.05, .006, .06), C(COLOR[i + 1]), { sway: .3 }); } person(b, x, z, i, YW - T + .08); }
    { const lx = .8, lz = -.35; for (let k = 0; k < 6; k++) b.shape('box', V(lx - .2 + k * .08, YB, lz), V(.06, .1, .03), C(COLOR[k])); busy.push({ x: lx, z: lz, r: .25 }); }
    // la playa con gente
    for (const [x, z] of puntos(.17, r)) { if (hits(busy, x, z)) continue; const t = at(x, z); if (t === 'beach' && r() < .15) person(b, x, z, Math.floor(r() * 6), YB - T); else if (t === 'sea' && junto(at, x, z, 'beach', .15) && r() < .5) foam(b, x, YW + .004, z, .07, r() * .4); }
    // el pueblo: casitas de colores con murales y techo de palma, calle de arena y carritos de golf
    strip(b, -2.3, -1.15, 2.0, -1.55, .2, '#f0e6d0', T + .002); busyLine(busy, -2.3, -1.15, 2.0, -1.55, .12);
    for (const [x, a, col] of [[-1.3, 1.48, '#fbfaf6'], [.0, -1.66, '#7fc4d4'], [1.1, 1.48, '#f2c230']]) carrito(b, x, -1.27 - (x + 2.3) * .093, a, col);
    grove(b, r, busy, { step: .34, keep: .45, m: .08, test: (x, z) => at(x, z) === 'town', plant: (x, z) => {
      if (r() < .55) { const col = ['#f2c230', '#e8846a', '#7fc4d4', '#f4c6c6', '#a6d8a0', '#c8b4e0'][Math.floor(r() * 6)]; b.shape('box', V(x, T, z), V(.2, .13, .15), C(col)); b.shape('box', V(x - .03, T + .03, z + .076), V(.08, .07, .004), C(COLOR[Math.floor(r() * 7)])); b.gable(x, T + .13, z, .24, .19, .1, C('#c8a458'), 0); }
      else palm(b, x, T, z, 1.3, r); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    // el tiburón ballena: cuerpo ancho gris azul con puntos blancos, aleta y cola, nadando despacio
    const tb = new Builder();
    tb.shape('oct1', V(0, 0, 0), V(.13, .05, .42), C('#4a5a72'));
    tb.shape('box', V(0, -.004, .4), V(.2, .02, .06), C('#4a5a72'));
    tb.shape('box', V(0, -.02, .43), V(.14, .008, .008), C('#22283a'));
    tb.shape('cone4', V(0, .03, -.05), V(.04, .1, .012), C('#3f4e66'));
    tb.shape('cone4', V(0, 0, -.45), V(.012, .16, .05), C('#3f4e66'), { rot: E(0, 0, 0) });
    for (let i = 0; i < 26; i++) { const u = (i % 3 - 1) * .07, v = -.3 + Math.floor(i / 3) * .075; tb.shape('ico0', V(u + (i % 2) * .02, .038, v), V(.008, .003, .008), C('#e8eef4')); }
    for (let k = 0; k < 3; k++) { const s = k % 2 ? 1 : -1; tb.shape('oct1', V(s * .2, .02, .1 - k * .15), V(.012, .01, .02), C('#1f2a36')); tb.shape('oct1', V(s * .2, .028, .085 - k * .15), V(.009, .009, .009), C('#c9926a')); }
    const tib = mesh(tb); g.add(tib);
    g.userData.update = t => { const a = t * .08; tib.position.set(.35 + Math.cos(a) * .25, YW - .01, 1.35 + Math.sin(a) * .1); tib.rotation.y = 1.25 + Math.sin(a) * .2; };
    g.userData.update(0);
    return g;
  }

  // ===================== Zona hotelera de Cancún =====================
  // Los hoteles mandan: la franja angosta de arena entre el Caribe y la laguna Nichupté, con la fila de hoteles
  // altos y escalonados (el de pirámide al centro), sus albercas y palapas; el bulevar Kukulcán con sus coches y
  // camiones; enfrente la playa blanca con sombrillas y el mar turquesa con los motos acuáticas y el parasail;
  // atrás, la laguna con los manglares y las lanchas.
  function cancun7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9270);
    const W = cunas(FLOWER7, (x, z) => z > .9 + x * .1 ? 'sea' : z < -1.0 + x * .1 ? 'water' : 'beach'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, SIDE('beach', 'beach', 'beach', 'water', 'water', 'beach'), W.piso), 9270, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', lag = (x, z) => at(x, z) === 'water';
    caribe(b, r, at);
    // el bulevar Kukulcán, por atrás de los hoteles
    const B0 = [-2.4, -.62], B1 = [2.4, -.14];
    strip(b, ...B0, ...B1, .3, '#e6e0d2', YB + .002); strip(b, ...B0, ...B1, .22, '#8f8a80', YB + .004);
    { const a = Math.atan2(B1[1] - B0[1], B1[0] - B0[0]); for (let i = 0; i < 6; i++) { const t = .1 + i * .16, sd = i % 2 ? .05 : -.05, x = B0[0] + (B1[0] - B0[0]) * t, z = B0[1] + (B1[1] - B0[1]) * t + sd; if (!inF(x, z, .1)) continue; b.shape('box', V(x, YB + .005, z), V(i === 2 ? .16 : .09, .035, .045), C(COLOR[i]), { rot: E(0, -a, 0) }); } }
    busyLine(busy, ...B0, ...B1, .17);
    // la fila de hoteles mirando al mar, con el de pirámide al centro
    const ang = Math.atan2(.48, 4.8);
    for (const [x, h, w, col] of [[-1.85, .7, .4, '#f4efe6'], [-1.25, 1.0, .45, '#f2e2c8'], [.6, .85, .5, '#e8e4dc'], [1.25, 1.1, .4, '#dfe8ec'], [1.85, .6, .35, '#f6e6d8']]) {
      const z = -.25 + (x + 2.4) * .1; if (!inF(x, z, .15)) continue;
      hotel(b, x, z, w, h, .3, -ang, col); busy.push({ x, z, r: w * .6 });
      b.shape('box', V(x, YB + .002, z + .38), V(w * .8, .01, .18), C('#5fc8e0')); b.shape('box', V(x, YB, z + .38), V(w * .84, .008, .22), C('#e8e0d0'));
    }
    // el de pirámide escalonada, más grande
    { const x = -.3, z = -.12; for (let i = 0; i < 9; i++) { const d = .5 - i * .045, y = YB + i * .13; b.shape('box', V(x, y, z - (.5 - d) * .6), V(.9 - i * .04, .13, d), C(i % 2 ? '#f4efe6' : '#ece6da'), { rot: E(0, -ang, 0) }); b.shape('box', V(x, y + .08, z - (.5 - d) * .6 + d / 2 + .004), V(.86 - i * .04, .025, .006), C('#8fc4d8'), { rot: E(0, -ang, 0) }); }
      b.shape('box', V(x, YB + .002, z + .5), V(.7, .01, .22), C('#5fc8e0')); b.shape('box', V(x, YB, z + .5), V(.74, .008, .26), C('#e8e0d0'));
      busy.push({ x, z, r: .55 }, { x, z: z + .5, r: .3 }); }
    // la playa con sombrillas y gente, el mar con motos acuáticas
    for (const [x, z] of puntos(.16, r)) { if (hits(busy, x, z)) continue; const t = at(x, z);
      if (t === 'beach' && z > .3) { if (junto(at, x, z, 'sea', .15)) { if (r() < .25) person(b, x, z, Math.floor(r() * 6), YB - T); } else if (r() < .28) sombrilla(b, x, z, Math.floor(r() * 6)); }
      else if (t === 'sea') { if (junto(at, x, z, 'beach', .15) && r() < .6) foam(b, x, YW + .004, z, .08, r() * .4); else if (junto(at, x, z, 'beach', .4) && r() < .1) person(b, x, z, Math.floor(r() * 6), YW - T); } }
    for (const [x, z, a] of [[-.8, 1.85, .5], [.9, 1.75, -1], [.1, 2.3, 2]]) if (mar(x, z) && inF(x, z, .1)) { b.shape('box', V(x, YW, z), V(.035, .02, .08), C(COLOR[Math.floor(r() * 7)]), { rot: E(0, a, 0) }); person(b, x, z, 2, YW - T + .01); foam(b, x - Math.sin(a) * .08, YW + .004, z - Math.cos(a) * .08, .06, a); }
    // la laguna de atrás: manglares y lanchas
    for (const [x, z] of puntos(.2, r)) { if (!lag(x, z) || hits(busy, x, z)) continue; if (junto(at, x, z, 'beach', .2) && r() < .4) { mangrove(b, x, YW, z, 1.2, r); busy.push({ x, z, r: .08 }); } }
    for (const [x, z, a] of [[-1.0, -1.6, 1.4], [.8, -1.6, -1.7]]) if (lag(x, z) && inF(x, z, .15)) lancha(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 7)], 2);
    // palmas sueltas en la arena
    grove(b, r, busy, { step: .3, keep: .3, m: .06, test: (x, z) => at(x, z) === 'beach' && z < .4, plant: (x, z) => { palm(b, x, YB, z, 1.3, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    // el parasail dando vueltas sobre el mar
    const pb = new Builder(); pb.shape('ico1', V(0, .55, 0), V(.12, .05, .08), C('#f2c230')); pb.shape('ico1', V(0, .555, 0), V(.06, .052, .082), C('#e8433a')); bar(pb, V(0, .52, 0), V(0, .43, 0), .002, '#3a3a3a'); person(pb, 0, 0, 2, .38 - T);
    const para = mesh(pb); g.add(para);
    g.userData.update = t => { const a = t * .22; para.position.set(Math.cos(a) * 1.0, T, 1.9 + Math.sin(a) * .35); };
    g.userData.update(0);
    return g;
  }

  // ===================== Sian Ka'an =====================
  // Los canales mandan: el humedal enorme de agua clara y verdosa, cortado por los canales mayas entre el manglar y
  // el zacatal, por donde baja la gente flotando con su chaleco y pasa la lancha; el templito maya de la aduana a
  // la orilla del canal y el arco maya; las garzas, las espátulas rosas y el cocodrilo; los petenes (islitas de
  // selva) en medio del agua.
  function siankaan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9280);
    const canal = (x, z) => Math.abs(z - Math.sin(x * 1.3) * .45 - .1) < .22;
    const peten = (x, z) => Math.hypot(x - 1.2, z + 1.2) < .5 || Math.hypot(x + 1.3, z - 1.4) < .45;
    const W = cunas(FLOWER7, (x, z) => canal(x, z) ? 'water' : peten(x, z) ? 'jungle' : 'water'), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => ['water', 'jungle', 'water', 'water', 'jungle', 'water'][k]), 9280, W.piso);
    const busy = [];
    // el humedal: zacatal y manglar bajito en el agua, dejando libre el canal
    for (const [x, z] of puntos(.14, r)) {
      if (canal(x, z) || peten(x, z) || hits(busy, x, z)) continue;
      const borde = Math.abs(z - Math.sin(x * 1.3) * .45 - .1) < .34;
      if (borde && r() < .7) { mangrove(b, x, YW, z, 1.1 + r() * .3, r); busy.push({ x, z, r: .07 }); }
      else if (r() < .45) for (let k = 0; k < 3; k++) b.shape('cone4', V(x + (r() - .5) * .08, YW, z + (r() - .5) * .08), V(.008, .07 + r() * .04, .008), C(['#a8b860', '#98a850', '#b8c070'][k]));
    }
    // el canal con el agua clarita, la gente flotando y la lancha
    for (let x = -2.4; x < 2.5; x += .16) { const z = Math.sin(x * 1.3) * .45 + .1; if (inF(x, z, .05)) b.shape('cyl6', V(x, YW + .003, z), V(.13, .003, .12), C('#9ee8dc')); }
    for (let i = 0; i < 7; i++) { const x = -1.2 + i * .18, z = Math.sin(x * 1.3) * .45 + .1 + (i % 2 ? .05 : -.05); b.shape('oct1', V(x, YW + .006, z), V(.016, .012, .022), C('#f07a1a')); b.shape('oct1', V(x, YW + .016, z + .016), V(.01, .01, .01), C('#c9926a')); }
    { const x = 1.1, z = Math.sin(1.1 * 1.3) * .45 + .1; lancha(b, x, YW + .012, z, 1.3, '#fbfaf6', 3); }
    // el templito de la aduana en la orilla del canal y el arco maya
    const TX = -.4, TZ = -.75;
    b.shape('box', V(TX, YW, TZ), V(.42, .1 + T - YW, .36), C(PIEDRA[2])); b.shape('box', V(TX, T + .1, TZ), V(.3, .18, .24), C(PIEDRA[0])); b.shape('box', V(TX, T + .28, TZ), V(.34, .03, .28), C(PATINA)); b.shape('box', V(TX, T + .1, TZ + .121), V(.07, .11, .006), C(OSCURO));
    escalera(b, TX, TZ, 0, .2, YW, T + .1, .4, .18, 6);
    const AX = .55, AZ = .95;
    for (const sd of [-1, 1]) { b.shape('box', V(AX + sd * .15, YW, AZ), V(.14, .22 + T - YW, .16), C(PIEDRA[1])); b.shape('box', V(AX + sd * .08, T + .22, AZ), V(.1, .1, .16), C(PIEDRA[3]), { rot: E(0, 0, sd * .45) }); }
    b.shape('box', V(AX, T + .3, AZ), V(.4, .05, .17), C(PATINA));
    busy.push({ x: TX, z: TZ, r: .3 }, { x: AX, z: AZ, r: .25 });
    // las garzas, las espátulas rosas y el cocodrilo
    for (let i = 0; i < 12; i++) { const x = -2 + r() * 4, z = -2 + r() * 4; if (canal(x, z) || peten(x, z) || !inF(x, z, .1) || hits(busy, x, z, -.03)) continue; if (i % 3 === 0) flamenco(b, x, YW, z, r() * 6, true); else { b.shape('box', V(x, YW, z), V(.003, .05, .003), C('#2a2a2a')); b.shape('oct1', V(x, YW + .058, z), V(.012, .012, .02), C('#fbfaf6')); b.shape('box', V(x, YW + .08, z + .01), V(.003, .03, .003), C('#fbfaf6')); } }
    { const x = -1.5, z = Math.sin(-1.5 * 1.3) * .45 + .3; b.shape('box', V(x, YW + .006, z), V(.2, .02, .05), C('#5a6a48'), { rot: E(0, .4, 0) }); b.shape('box', V(x + .12, YW + .005, z - .05), V(.07, .016, .035), C('#5a6a48'), { rot: E(0, .4, 0) }); }
    // los petenes: islitas de selva alta en medio del agua
    grove(b, r, busy, { step: .2, keep: .75, m: .05, test: peten, plant: (x, z) => { if (r() < .25) palm(b, x, T, z, 1.3, r, false); else tree(b, x, T, z, 2.2 + r() * .4, r, ['#3f7a3e', '#4a8a44'][Math.floor(r() * 2)]); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Kohunlich =====================
  // Los mascarones mandan: el templo de escalinata ancha con, a cada lado, los mascarones gigantes de estuco del
  // dios Sol (caras con orejeras, ojos grandes, nariz y la boca), bajo sus techitos de palma; la plaza de pasto con
  // los visitantes; los palacios y el juego de pelota en la selva; las palmas de corozo altísimas por todos lados.
  function kohunlich7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9290);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 9290, byMid((x, z) => Math.hypot(x, z - .2) < 1.8 ? 'grass' : 'jungle'));
    const busy = [];
    // el templo: cuerpos anchos, escalinata y templo arriba
    const PX = 0, PZ = -.7, N = 4, DH = .17;
    for (let i = 0; i < N; i++) { const w = 2.0 - i * .3, d = 1.0 - i * .14; b.shape('box', V(PX, T + i * DH, PZ - i * .03), V(w, DH * .85, d), C(PIEDRA[i % 4])); b.shape('box', V(PX, T + i * DH + DH * .85, PZ - i * .03), V(w - .04, DH * .15, d - .04), C(PATINA)); }
    const TOP = T + N * DH;
    b.shape('box', V(PX, TOP, PZ - .15), V(.5, .16, .3), C(PIEDRA[1])); b.shape('box', V(PX, TOP + .16, PZ - .15), V(.54, .03, .34), C(PATINA)); b.shape('box', V(PX, TOP, PZ + .002), V(.08, .1, .006), C(OSCURO));
    escalera(b, PX, PZ, 0, .38, T, TOP, .5 + .4, .3, 16);
    // los mascarones: caras grandes de estuco a los lados de la escalinata, en dos pisos, con su techito
    const mascaron = (x, y, z) => {
      b.shape('box', V(x, y, z), V(.3, .3, .05), C('#c8a888'));
      b.shape('box', V(x, y + .26, z + .03), V(.3, .05, .02), C('#b89878'));
      for (const sd of [-1, 1]) { b.shape('cyl12', V(x + sd * .17, y + .14, z + .02), V(.05, .02, .05), C('#b89878'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(x + sd * .06, y + .17, z + .03), V(.07, .045, .012), C('#e8dcc8')); b.shape('box', V(x + sd * .06, y + .17, z + .038), V(.03, .03, .006), C(OSCURO)); }
      b.shape('box', V(x, y + .1, z + .036), V(.04, .07, .02), C('#b89878'));
      b.shape('box', V(x, y + .03, z + .03), V(.14, .045, .012), C('#9a6a50')); for (let k = 0; k < 3; k++) b.shape('box', V(x - .04 + k * .04, y + .04, z + .037), V(.016, .02, .004), C('#efe6d8'));
      for (const sd of [-1, 1]) b.shape('cyl6', V(x + sd * .18, T, z + .14), V(.008, y - T + .38, .008), C('#7a5a3a'));
      b.gable(x, y + .38, z + .06, .46, .26, .07, C('#c8a458'), 0);
    };
    for (const sd of [-1, 1]) { mascaron(PX + sd * .42, T + .02, PZ + .52); mascaron(PX + sd * .38, T + DH + .03, PZ + .38); }
    for (let i = 0; i < 5; i++) person(b, PX + (i % 2 ? .1 : -.1), PZ + .85 - i * .12, i, i * .14);
    busy.push({ x: PX, z: PZ, r: 1.1 }, { x: PX, z: PZ + .75, r: .45 });
    // la plaza con los visitantes, el palacio y el juego de pelota
    gente(b, r, 24, () => { const x = -1.4 + r() * 2.8, z = .2 + r() * 1.4; return hits(busy, x, z, .02) || Math.hypot(x, z - .2) > 1.7 ? null : [x, z]; });
    for (const sd of [-1, 1]) b.shape('box', V(1.35 + sd * .15, T, .75), V(.12, .1, .6), C(PIEDRA[sd > 0 ? 0 : 2]), { rot: E(0, 0, sd * -.15) });
    busy.push({ x: 1.35, z: .75, r: .35 });
    { const x = -1.35, z = .5; b.shape('box', V(x, T, z), V(.55, .1, .4), C(PIEDRA[3])); for (let k = 0; k < 4; k++) b.shape('box', V(x - .2 + k * .13, T + .1, z), V(.08, .12, .3), C(PIEDRA[k % 4])); busy.push({ x, z, r: .32 }); }
    // las palmas de corozo, altísimas, y la selva alrededor
    for (const [x, z] of [[-.9, 1.4], [.9, 1.5], [-1.6, -.4], [1.65, -.3], [.3, 1.9]]) { if (!inF(x, z, .1)) continue; palm(b, x, T, z, 2.2, r, false); busy.push({ x, z, r: .1 }); }
    orilla(b, r, busy, (x, z) => Math.hypot(x, z - .2) > 1.8, { keep: .5, casas: 0, palmas: .25 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Faro inclinado de Puerto Morelos =====================
  // El faro chueco manda: el faro viejo de rayas, ladeado desde que lo tumbó el huracán Beulah y que ya nadie
  // endereza, junto al faro nuevo derecho; el muelle de madera con las lanchas de los pescadores y la gente
  // tomándose la foto con el chueco; la plaza del pueblo, la playa con palapas y el mar con el arrecife (la raya
  // de espuma) a lo lejos.
  function faro7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9300);
    const W = cunas(FLOWER7, (x, z) => z > .35 + x * .05 ? 'sea' : z > -.45 ? 'beach' : 'town'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COAST, W.piso), 9300, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    caribe(b, r, at);
    // el faro chueco: torre de rayas ladeada hacia el mar, con su linterna
    const FX = -.35, FZ = .25, inc = .28, fb = new Builder();
    fb.shape('cyl12', V(0, 0, 0), V(.09, .55, .09), C('#fbfaf6')); for (let k = 0; k < 3; k++) fb.shape('cyl12', V(0, .08 + k * .16, 0), V(.093, .06, .093), C('#c8352e'));
    fb.shape('cyl12', V(0, .55, 0), V(.12, .015, .12), C('#3a3a3a')); fb.shape('cyl12', V(0, .565, 0), V(.06, .06, .06), C('#f6e8a0')); fb.shape('cone8', V(0, .625, 0), V(.075, .05, .075), C('#c8352e'));
    const chueco = mesh(fb); chueco.position.set(FX, YB, FZ); chueco.rotation.set(inc, 0, -.12); g.add(chueco);
    b.shape('cyl12', V(FX, YB - .01, FZ), V(.16, .03, .16), C('#c8bca0'));
    busy.push({ x: FX, z: FZ + .1, r: .25 });
    for (let i = 0; i < 6; i++) { const a = -.5 + i * .35; person(b, FX + Math.cos(a) * .32, FZ - .05 + Math.sin(a) * .12 - .05, i, YB - T); }
    // el faro nuevo, derecho y alto, detrás
    const NX = .55, NZ = -.85;
    b.shape('box', V(NX, T, NZ), V(.22, .14, .22), C('#fbfaf6'));
    b.shape('cyl12', V(NX, T + .14, NZ), V(.07, .85, .07), C('#fbfaf6')); b.shape('cyl12', V(NX, T + .99, NZ), V(.1, .015, .1), C('#3a3a3a')); b.shape('cyl12', V(NX, T + 1.0, NZ), V(.05, .06, .05), C('#f6e8a0')); b.shape('cone8', V(NX, T + 1.06, NZ), V(.065, .05, .065), C('#c8352e'));
    busy.push({ x: NX, z: NZ, r: .18 });
    // el muelle de madera y las lanchas de los pescadores
    const M0 = [.55, .1], M1 = [.75, 1.85], L = Math.hypot(M1[0] - M0[0], M1[1] - M0[1]), a = Math.atan2(M1[0] - M0[0], M1[1] - M0[1]);
    b.shape('box', V((M0[0] + M1[0]) / 2, YB + .03, (M0[1] + M1[1]) / 2), V(.14, .015, L), C('#b08a5e'), { rot: E(0, a, 0) });
    for (let t = 0; t <= 1.001; t += .16) for (const sd of [-1, 1]) b.shape('cyl6', V(M0[0] + (M1[0] - M0[0]) * t + sd * .07, YW - .02, M0[1] + (M1[1] - M0[1]) * t), V(.009, YB - YW + .06, .009), C('#7a5a3c'));
    for (let i = 0; i < 5; i++) person(b, M0[0] + (M1[0] - M0[0]) * (.25 + i * .15), M0[1] + (M1[1] - M0[1]) * (.25 + i * .15), i, YB - T + .04);
    for (const [x, z, la] of [[1.0, .95, .1], [1.05, 1.45, .2], [.35, 1.25, -.2], [1.6, .85, .6]]) if (mar(x, z)) lancha(b, x, YW + .012, z, la, COLOR[Math.floor(r() * 7)], 1);
    busyLine(busy, ...M0, ...M1, .12);
    // la raya de espuma del arrecife a lo lejos
    for (let x = -2.3; x < 2.4; x += .2) { const z = 2.0 + Math.sin(x * 2) * .1; if (inF(x, z, .05) && mar(x, z)) foam(b, x, YW + .004, z, .12, .1); }
    // la playa, palapas y la plaza del pueblo atrás
    for (const [x, z] of puntos(.18, r)) { if (hits(busy, x, z)) continue; const t = at(x, z);
      if (t === 'beach') { if (r() < .06) { palapa(b, x, YB, z, 1.7); busy.push({ x, z, r: .14 }); } else if (r() < .12) person(b, x, z, Math.floor(r() * 6), YB - T); }
      else if (t === 'sea' && junto(at, x, z, 'beach', .15) && r() < .6) foam(b, x, YW + .004, z, .07, r() * .4); }
    b.shape('box', V(-1.0, T - .004, -1.0), V(1.0, .012, .7), C('#e8dcc4'));
    for (let k = 0; k < 4; k++) { const x = -1.4 + k * .26; b.shape('box', V(x, T, -1.0), V(.1, .03, .035), C('#fbfaf6')); }
    gente(b, r, 10, () => [-1.4 + r() * .8, -1.25 + r() * .5]);
    busy.push({ x: -1.0, z: -1.0, r: .45 });
    grove(b, r, busy, { step: .32, keep: .4, m: .07, test: (x, z) => at(x, z) === 'town', plant: (x, z) => { if (r() < .4) house(b, x, T, z, .18, .14, .13, ['#fbfaf6', '#f2c230', '#7fc4d4', '#f4c6c6'][Math.floor(r() * 4)], 0, r, false); else palm(b, x, T, z, 1.3, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Portal Maya =====================
  // El Portal manda: la escultura de bronce altísima de figuras humanas entrelazadas que forman un arco, en la
  // explanada frente al mar de Playa del Carmen; la Quinta Avenida peatonal que llega con sus tiendas y la gente;
  // la playa con camastros, el muelle del ferry a Cozumel con el barco y el mar turquesa.
  function portal7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9310);
    const W = cunas(FLOWER7, (x, z) => z > .55 - x * .1 ? 'sea' : z > -.2 - x * .1 ? 'beach' : 'town'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COAST, W.piso), 9310, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    caribe(b, r, at);
    // la explanada redonda y el Portal: dos columnas de figuras que suben y se juntan en arco
    const PX = -.2, PZ = .05, BR = '#7a5a3a', BR2 = '#8a6a48';
    b.shape('cyl12', V(PX, YB - .004, PZ), V(.6, .02, .5), C('#e8e0d0'));
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, ang = t * Math.PI, x = PX + Math.cos(ang) * .38, y = YB + Math.sin(ang) * .78, ry = Math.cos(ang) * .12;
      const s = .085 - Math.abs(t - .5) * .03;
      b.shape('oct1', V(x, y, PZ), V(s, .07, s * .8), C(i % 2 ? BR : BR2), { rot: E(0, i, ry) });
      // brazos y cabezas que salen de la columna
      b.shape('box', V(x + Math.cos(ang) * .05, y + .02, PZ + (i % 2 ? .04 : -.04)), V(.012, .08, .012), C(BR), { rot: E(.3, 0, ang - Math.PI / 2 + (i % 3 - 1) * .4) });
      if (i % 3 === 1) b.shape('oct1', V(x - Math.cos(ang) * .05, y + .04, PZ + .03), V(.022, .022, .022), C(BR2));
    }
    for (const sd of [-1, 1]) b.shape('box', V(PX + sd * .38, YB - .004, PZ), V(.2, .04, .2), C('#5a4a3a'));
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; person(b, PX + Math.cos(a) * .52, PZ + Math.sin(a) * .42, i, YB - T); }
    busy.push({ x: PX, z: PZ, r: .6 });
    // la Quinta Avenida con sus tiendas y la gente
    const Q0 = [-.45, -.45], Q1 = [-.8, -2.5];
    strip(b, ...Q0, ...Q1, .36, '#e0d4bc', T + .003); busyLine(busy, ...Q0, ...Q1, .2);
    for (let t = .1; t < 1.0; t += .18) for (const sd of [-1, 1]) { const x = Q0[0] + (Q1[0] - Q0[0]) * t + sd * .33, z = Q0[1] + (Q1[1] - Q0[1]) * t; if (!inF(x, z, .12)) continue; b.shape('box', V(x, T, z), V(.22, .2, .2), C(['#fbfaf6', '#f2c230', '#e8846a', '#7fc4d4', '#f4c6c6'][Math.floor(t * 10 + sd) % 5])); b.shape('box', V(x - sd * .105, T + .02, z), V(.006, .1, .12), C('#5f7385')); b.shape('box', V(x - sd * .12, T + .13, z), V(.04, .012, .16), C(COLOR[Math.floor(t * 10) % 7])); busy.push({ x, z, r: .13 }); }
    for (let i = 0; i < 16; i++) { const t = r(), x = Q0[0] + (Q1[0] - Q0[0]) * t + (r() - .5) * .25, z = Q0[1] + (Q1[1] - Q0[1]) * t; if (inF(x, z, .05)) person(b, x, z, i); }
    // el muelle del ferry con el barco
    const M0 = [.9, .0], M1 = [1.25, 1.3];
    b.shape('box', V((M0[0] + M1[0]) / 2, YB + .03, (M0[1] + M1[1]) / 2), V(.16, .02, 1.35), C('#d8d4cc'), { rot: E(0, Math.atan2(M1[0] - M0[0], M1[1] - M0[1]), 0) });
    for (let t = 0; t <= 1.001; t += .2) b.shape('cyl6', V(M0[0] + (M1[0] - M0[0]) * t, YW - .02, M0[1] + (M1[1] - M0[1]) * t), V(.014, YB - YW + .06, .014), C('#b8b4aa'));
    busyLine(busy, ...M0, ...M1, .12);
    if (mar(1.6, 1.45)) { const fx = 1.6, fz = 1.45; b.shape('box', V(fx, YW - .01, fz), V(.16, .06, .55), C('#fbfaf6'), { rot: E(0, .26, 0) }); b.shape('box', V(fx, YW + .05, fz), V(.13, .06, .32), C('#e8eef2'), { rot: E(0, .26, 0) }); b.shape('box', V(fx, YW + .11, fz), V(.1, .02, .18), C('#2f6fb0'), { rot: E(0, .26, 0) }); }
    // la playa con camastros y gente
    for (const [x, z] of puntos(.16, r)) { if (hits(busy, x, z)) continue; const t = at(x, z);
      if (t === 'beach') { if (r() < .12) camastro(b, x, z, 2.9); else if (r() < .12) person(b, x, z, Math.floor(r() * 6), YB - T); }
      else if (t === 'sea') { if (junto(at, x, z, 'beach', .15) && r() < .6) foam(b, x, YW + .004, z, .07, r() * .4); else if (junto(at, x, z, 'beach', .4) && r() < .1) person(b, x, z, Math.floor(r() * 6), YW - T); } }
    grove(b, r, busy, { step: .32, keep: .3, m: .06, test: (x, z) => !mar(x, z), plant: (x, z) => { palm(b, x, at(x, z) === 'beach' ? YB : T, z, 1.4, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Mahahual =====================
  // El crucero manda: el barco gigante blanco de muchos pisos atracado en el muelle largo que entra al mar, con sus
  // chimeneas, botes salvavidas y la gente en cubierta; en la orilla, el malecón de madera con sus palapas, los
  // restaurantes de colores con mesas en la arena, columpios y la gente; el mar turquesa con la raya del arrecife.
  function mahahual7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9320);
    const W = cunas(FLOWER7, (x, z) => z > -.15 + x * .05 ? 'sea' : z > -.95 ? 'beach' : 'town'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COAST, W.piso), 9320, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    caribe(b, r, at);
    // el muelle largo de concreto
    const M0 = [-1.4, -.2], M1 = [-1.0, 2.3];
    b.shape('box', V((M0[0] + M1[0]) / 2, YB + .03, (M0[1] + M1[1]) / 2), V(.18, .025, 2.55), C('#d8d4cc'), { rot: E(0, Math.atan2(M1[0] - M0[0], M1[1] - M0[1]), 0) });
    for (let t = 0; t <= 1.001; t += .14) b.shape('cyl6', V(M0[0] + (M1[0] - M0[0]) * t, YW - .02, M0[1] + (M1[1] - M0[1]) * t), V(.015, YB - YW + .07, .015), C('#b8b4aa'));
    for (let i = 0; i < 8; i++) { const t = .15 + i * .1; person(b, M0[0] + (M1[0] - M0[0]) * t + (i % 2 ? .05 : -.05), M0[1] + (M1[1] - M0[1]) * t, i, YB - T + .05); }
    busyLine(busy, ...M0, ...M1, .14);
    // el crucero atracado junto al muelle: casco, pisos de camarotes, chimeneas y botes
    const SX = -.35, SZ = 1.05, SA = .16, R = E(0, SA, 0), c = Math.cos(SA), s = Math.sin(SA), SL = 2.0;
    const at2 = (u, v) => [SX + s * u + c * v, SZ + c * u - s * v];
    b.shape('box', V(SX, YW - .03, SZ), V(.38, .14, SL), C('#2a3a5a'), { rot: R });
    b.shape('box', V(SX, YW + .11, SZ), V(.38, .02, SL), C('#c8352e'), { rot: R });
    for (let i = 0; i < 5; i++) { const w = .36 - i * .02, l = SL * (.92 - i * .08); b.shape('box', V(SX - s * .1 * i, YW + .13 + i * .07, SZ - c * .1 * i), V(w, .07, l), C(i % 2 ? '#f4f4f0' : '#fbfbf8'), { rot: R }); for (const sd of [-1, 1]) { const [px, pz] = at2(0, sd * (w / 2 + .002)); b.shape('box', V(px - s * .1 * i, YW + .155 + i * .07, pz - c * .1 * i), V(.004, .018, l * .95), C('#5f8fb0'), { rot: R }); } }
    for (let k = 0; k < 2; k++) { const [px, pz] = at2(-.3 - k * .4, 0); b.shape('box', V(px, YW + .48, pz), V(.12, .14, .16), C('#fbfbf8'), { rot: R }); b.shape('box', V(px, YW + .6, pz), V(.13, .04, .17), C('#c8352e'), { rot: R }); }
    for (let k = 0; k < 6; k++) for (const sd of [-1, 1]) { const [px, pz] = at2(-.7 + k * .28, sd * .2); b.shape('box', V(px, YW + .17, pz), V(.04, .03, .12), C('#f07a1a'), { rot: R }); }
    { const [px, pz] = at2(.95, 0); b.shape('cone4', V(px, YW - .03, pz), V(.19, .2, .06), C('#2a3a5a'), { rot: E(Math.PI / 2, SA, 0) }); }
    for (let i = 0; i < 10; i++) { const [px, pz] = at2(-.6 + r() * 1.2, (r() - .5) * .25); person(b, px, pz, i, YW - T + .48); }
    busy.push({ x: SX, z: SZ, r: .6 }, { x: SX - .15, z: SZ - .8, r: .3 }, { x: SX + .15, z: SZ + .8, r: .3 });
    // el malecón de madera con palapas y los restaurantes de colores
    const B0 = [-2.4, -.62], B1 = [2.4, -.38];
    b.shape('box', V(0, YB + .01, -.5), V(4.8, .012, .2), C('#b08a5e'), { rot: E(0, -Math.atan2(.24, 4.8), 0) });
    busyLine(busy, ...B0, ...B1, .12);
    for (let i = 0; i < 5; i++) { const x = .2 + i * .42, z = -.9 + x * .05; if (!inF(x, z, .15)) continue; b.shape('box', V(x, T, z), V(.28, .14, .2), C(['#f2c230', '#e8846a', '#7fc4d4', '#a6d8a0', '#e84a8a'][i])); b.gable(x, T + .14, z, .34, .26, .12, C('#c8a458'), 0); busy.push({ x, z, r: .17 }); }
    for (const [x, z] of puntos(.17, r)) { if (hits(busy, x, z)) continue; const t = at(x, z);
      if (t === 'beach') { if (r() < .08) { palapa(b, x, YB, z, 1.5); b.shape('cyl12', V(x, YB, z), V(.04, .05, .04), C('#c8a070')); person(b, x + .06, z, 2, YB - T); busy.push({ x, z, r: .14 }); } else if (r() < .12) person(b, x, z, Math.floor(r() * 6), YB - T); }
      else if (t === 'sea' && junto(at, x, z, 'beach', .15) && r() < .6) foam(b, x, YW + .004, z, .07, r() * .4); }
    for (let x = .5; x < 2.4; x += .22) { const z = 2.1 + Math.sin(x * 2) * .08; if (inF(x, z, .05) && mar(x, z)) foam(b, x, YW + .004, z, .12, .1); }
    grove(b, r, busy, { step: .3, keep: .35, m: .06, test: (x, z) => at(x, z) === 'town' || (at(x, z) === 'beach' && z < -.6), plant: (x, z) => { palm(b, x, at(x, z) === 'beach' ? YB : T, z, 1.4, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Isla Contoy =====================
  // La isla manda (rehecha 1 dic, ahora sí isla): una isla larga y angosta en medio del mar turquesa, rodeada de su
  // playa blanca y la espuma, con el manglar y el matorral por dentro lleno de fragatas (los machos con el buche
  // rojo inflado) y bobos anidando, los pelícanos en la arena y las aves volando; la laguna interior, la torre de
  // observación y el muelle con la lancha de los biólogos.
  function contoy7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9330);
    const A = .45, ca = Math.cos(A), sa = Math.sin(A);
    const iso = (x, z) => { const u = x * ca + z * sa, v = -x * sa + z * ca; return Math.hypot(u / 1.6, v / .62); };
    const lagu = (x, z) => Math.hypot(x + .4, z + .1) < .26;
    const W = cunas(FLOWER7, (x, z) => iso(x, z) > 1 ? 'sea' : lagu(x, z) ? 'water' : iso(x, z) > .72 ? 'beach' : 'jungle'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, PLAYA, W.piso), 9330, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    caribe(b, r, at);
    for (const [x, z] of puntos(.14, r)) if (mar(x, z) && junto(at, x, z, 'beach', .16) && r() < .7) foam(b, x, YW + .004, z, .07, r() * 6);
    // la torre de observación
    const TX = .35, TZ = .2;
    for (const [dx, dz] of [[-.07, -.07], [.07, -.07], [-.07, .07], [.07, .07]]) b.shape('box', V(TX + dx, T, TZ + dz), V(.014, .5, .014), C('#8a6a48'));
    for (let k = 0; k < 3; k++) b.shape('box', V(TX, T + .15 + k * .16, TZ), V(.17, .012, .17), C('#a88158'));
    b.gable(TX, T + .5, TZ, .22, .22, .08, C('#c8a458'), 0);
    for (let k = 0; k < 3; k++) person(b, TX - .04 + k * .04, TZ + .03, k, .5);
    busy.push({ x: TX, z: TZ, r: .15 });
    // fragatas y bobos anidando en el manglar
    const fragata = (x, y, z, buche) => { b.shape('oct1', V(x, y, z), V(.016, .014, .028), C('#2a2a30')); b.shape('box', V(x, y + .008, z - .03), V(.004, .004, .02), C('#2a2a30')); if (buche) b.shape('oct1', V(x, y - .002, z + .02), V(.016, .018, .016), C('#e8302a')); };
    for (const [x, z] of puntos(.2, r)) {
      if (at(x, z) !== 'jungle' || hits(busy, x, z) || r() < .2) continue;
      mangrove(b, x, T, z, 1.5 + r() * .3, r);
      if (r() < .7) fragata(x + (r() - .5) * .05, T + .15 + r() * .03, z + (r() - .5) * .05, r() < .55);
      if (r() < .25) { b.shape('oct1', V(x + .04, T + .15, z), V(.014, .014, .022), C('#fbfaf6')); b.shape('box', V(x + .04, T + .155, z + .025), V(.006, .006, .012), C('#4f9ac8')); }
      busy.push({ x, z, r: .1 });
    }
    // pelícanos en la playa y aves volando sobre la isla
    for (let i = 0; i < 14; i++) { const x = -2 + r() * 4, z = -2 + r() * 4; if (at(x, z) !== 'beach' || hits(busy, x, z, -.02)) continue; b.shape('oct1', V(x, YB + .03, z), V(.022, .02, .03), C('#8a8278')); b.shape('box', V(x, YB + .05, z + .03), V(.008, .008, .035), C('#e8b040')); }
    for (let i = 0; i < 16; i++) { const a = r() * 6.283, d = r() * 1.4, x = Math.cos(a) * d * 1.3, z = Math.sin(a) * d * .7, y = T + .45 + r() * .4; b.shape('oct1', V(x, y, z), V(.012, .008, .02), C('#2a2a30')); b.shape('box', V(x, y + .004, z), V(.1, .003, .02), C('#2a2a30'), { rot: E(0, r() * 3, (r() - .5) * .4) }); }
    // el muelle hacia el mar con la lancha de los biólogos
    const M0 = [.55, .55], M1 = [.95, 1.3];
    b.shape('box', V((M0[0] + M1[0]) / 2, YB + .02, (M0[1] + M1[1]) / 2), V(.12, .015, Math.hypot(M1[0] - M0[0], M1[1] - M0[1])), C('#b08a5e'), { rot: E(0, Math.atan2(M1[0] - M0[0], M1[1] - M0[1]), 0) });
    for (let t = 0; t <= 1.001; t += .25) b.shape('cyl6', V(M0[0] + (M1[0] - M0[0]) * t, YW - .02, M0[1] + (M1[1] - M0[1]) * t), V(.008, YB - YW + .04, .008), C('#7a5a3c'));
    if (mar(1.1, 1.2)) lancha(b, 1.1, YW + .012, 1.2, .5, '#fbfaf6', 2);
    person(b, .8, 1.0, 2, YB - T + .03);
    // en el mar: otra lancha de visitantes
    if (mar(-1.3, 1.3)) lancha(b, -1.3, YW + .012, 1.3, -.8, COLOR[1], 3);
    g.add(mesh(b));
    return g;
  }

  // ===================== Chacchoben =====================
  // El Gran Basamento manda: la plataforma enorme con sus templos encima (el Templo 1 de escalinata ancha con
  // restos de pintura roja) saliendo de entre la selva, los otros templos a los lados y la plaza de pasto con los
  // visitantes y el guía; los árboles gigantes (chicozapote, ceiba) cerca, las orillas de selva sueltas.
  function chacchoben7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9340);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 9340, byMid((x, z) => Math.hypot(x, z) < 1.85 ? 'grass' : 'jungle'));
    const busy = [];
    // el Gran Basamento
    const BX = 0, BZ = -.55, BW = 2.2, BD = 1.25, BH = .16;
    b.shape('box', V(BX, T, BZ), V(BW, BH, BD), C(PIEDRA[2])); b.shape('box', V(BX, T + BH, BZ), V(BW + .02, .02, BD + .02), C(PATINA));
    escalera(b, BX, BZ, 0, .7, T, T + BH, BD / 2 + .2, BD / 2 - .05, 5);
    const Y = T + BH + .02;
    // el Templo 1: tres cuerpos, escalinata, templo con restos de rojo
    const TX = .1, TZ = -.75;
    for (let i = 0; i < 3; i++) { const w = .9 - i * .16, d = .65 - i * .12; b.shape('box', V(TX, Y + i * .14, TZ), V(w, .14, d), C(PIEDRA[i % 4])); b.shape('box', V(TX, Y + i * .14 + .1, TZ), V(w + .02, .04, d + .02), C(i === 1 ? '#c87a5a' : PATINA)); }
    escalera(b, TX, TZ, 0, .3, Y, Y + .42, .55, .18, 10);
    b.shape('box', V(TX, Y + .42, TZ - .05), V(.4, .16, .26), C(PIEDRA[0])); b.shape('box', V(TX, Y + .58, TZ - .05), V(.44, .03, .3), C('#b86a50')); b.shape('box', V(TX, Y + .42, TZ + .082), V(.07, .1, .006), C(OSCURO));
    // templos chicos a los lados del basamento
    for (const sd of [-1, 1]) { const x = sd * .78, z = BZ + .1; b.shape('box', V(x, Y, z), V(.36, .14, .3), C(PIEDRA[1])); b.shape('box', V(x, Y + .14, z), V(.38, .02, .32), C(PATINA)); b.shape('box', V(x, Y + .03, z + .151), V(.06, .08, .006), C(OSCURO)); }
    gente(b, r, 10, () => { const x = BX - .9 + r() * 1.8, z = BZ + .2 + r() * .35; return Math.abs(x - TX) < .25 ? null : [x, z, BH + .02]; });
    busy.push({ x: BX, z: BZ, r: 1.2 });
    // la plaza con los visitantes y el guía con su sombrilla
    gente(b, r, 22, () => { const x = -1.5 + r() * 3, z = .2 + r() * 1.5; return hits(busy, x, z, .02) || Math.hypot(x, z) > 1.8 ? null : [x, z]; });
    { const gx = .7, gz = .85; person(b, gx, gz, 5); b.shape('box', V(gx, T + .05, gz), V(.004, .06, .004), C('#3a3a3a')); b.shape('cone8', V(gx, T + .1, gz), V(.05, .025, .05), C('#2fa3d9')); for (let i = 0; i < 6; i++) { const a = i / 6 * 3 + .2; person(b, gx + Math.cos(a) * .13, gz + Math.sin(a) * .12, i + 1); } busy.push({ x: gx, z: gz, r: .18 }); }
    // árboles gigantes cerca de la plaza y la selva en las orillas
    for (const [x, z] of [[-1.35, .65], [1.45, .2]]) { ceiba(b, x, T, z, 1.6, r); busy.push({ x, z, r: .2 }); }
    orilla(b, r, busy, (x, z) => Math.hypot(x, z) > 1.85, { keep: .52, casas: 0, palmas: .15 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Campamento chiclero (rincón de 3) =====================
  // El chicozapote manda (rehecho 1 dic): un árbol grande y viejo al centro, de tronco grueso y gris, rayado de
  // abajo a arriba con los cortes en zigzag del machete (las «V» que escurren el látex blanco hasta la bolsa de
  // abajo), con el chiclero trepado amarrado con su soga y la copa ancha y oscura; alrededor, dos más chicos
  // también rayados; el campamento: el caldero donde se cuece la resina humeando, las marquetas apiladas, la
  // galera de palma con hamacas y las mulas cargadas.
  function chicle3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9400);
    floorBlend(g, T3, out3(nb, ['jungle', 'grass', 'jungle', 'jungle', 'grass', 'jungle']), 9400, byMid((x, z) => Math.hypot(x - .5, z - .9) < .85 ? 'grass' : 'jungle'));
    const busy = [];
    // chicozapote rayado: tronco grueso, cortes en V alrededor de la cara de enfrente, látex y bolsa, copa ancha
    const chico = (x, z, s, trepa) => {
      const h = .7 * s, R = .05 * s;
      { const o = b.role; b.role = 2.4; b.shape('trunk', V(x, T, z), V(R, h, R), C('#8a8070'));
        for (let k = 0; k < 3; k++) { const a = k * 2.1 + .5; b.shape('oct1', V(x + Math.cos(a) * .12 * s, T + h + .02, z + Math.sin(a) * .1 * s), V(.17 * s, .09 * s, .15 * s), C(['#3a6e3a', '#447a40', '#36683a'][k]), { sway: .25 }); }
        b.shape('oct1', V(x, T + h + .1 * s, z), V(.2 * s, .1 * s, .18 * s), C('#3f7a3e'), { sway: .25 }); b.role = o; }
      // las V: dos rayas que bajan a la canal del centro, en la cara de enfrente y en las de los lados
      for (const a of [Math.PI / 2, Math.PI / 2 + 1.1, Math.PI / 2 - 1.1]) {
        const ox = Math.cos(a) * (R * .92), oz = Math.sin(a) * (R * .92), ty = -a + Math.PI / 2;
        for (let k = 0; k < 6; k++) { const y = T + .07 * s + k * h / 7.5; for (const sd of [-1, 1]) b.shape('box', V(x + ox + Math.cos(ty) * sd * .016 * s, y, z + oz - Math.sin(ty) * sd * .016 * s), V(.036 * s, .008, .008), C('#f4f0e0'), { rot: E(0, ty, sd * .55) }); }
        b.shape('box', V(x + ox, T + .05 * s, z + oz), V(.006, h * .75, .006), C('#e8e0c8'), { rot: E(0, ty, 0) });
      }
      b.shape('oct1', V(x, T + .025, z + R + .012), V(.022 * s, .025 * s, .014), C('#c8a870'));
      if (trepa) { bar(b, V(x - .03, T + h * .9, z + R), V(x - .03, T + .02, z + R + .04), .002, '#d8c8a0'); bar(b, V(x - R, T + h * .55, z), V(x + R, T + h * .55 - .02, z), .003, '#c8b890'); person(b, x - .02, z + R + .02, 2, h * .5); b.shape('cyl12', V(x - .02, T + h * .5 + .062, z + R + .02), V(.024, .004, .024), C('#e8d39a')); b.shape('box', V(x + .01, T + h * .5 + .03, z + R + .03), V(.004, .04, .004), C('#c8c8c0'), { rot: E(0, 0, .6) }); }
      busy.push({ x, z, r: .22 * s });
    };
    chico(.5, .65, 1.25, true); chico(-.25, 1.6, .85, false); chico(1.55, .7, .8, false);
    // el caldero humeando con el que mueve, y las marquetas
    const KX = .2, KZ = 1.15;
    for (let k = 0; k < 3; k++) { const a = k / 3 * 6.283; b.shape('ico0', V(KX + Math.cos(a) * .08, T + .03, KZ + Math.sin(a) * .08), V(.04, .04, .04), C('#6a6058')); }
    b.shape('cyl12', V(KX, T + .04, KZ), V(.1, .07, .1), C('#2a2a2a')); b.shape('cyl12', V(KX, T + .105, KZ), V(.085, .006, .085), C('#e8dcc0'));
    humo(b, r, KX, T + .12, KZ, 4);
    person(b, KX + .15, KZ + .05, 2); bar(b, V(KX + .13, T + .06, KZ + .05), V(KX + .02, T + .14, KZ), .004, '#8a6a48');
    for (let k = 0; k < 9; k++) b.shape('box', V(KX + .3 + (k % 3) * .07, T + Math.floor(k / 3) * .04, KZ + .15), V(.06, .04, .05), C(['#d8c8a0', '#c8b890', '#e0d4b0'][k % 3]));
    busy.push({ x: KX, z: KZ, r: .2 }, { x: KX + .37, z: KZ + .15, r: .12 });
    // la galera de palma con las hamacas y las mulas cargadas
    const GX = 1.0, GZ = 1.4;
    for (const [dx, dz] of [[-.2, -.13], [.2, -.13], [-.2, .13], [.2, .13]]) b.shape('cyl6', V(GX + dx, T, GZ + dz), V(.011, .24, .011), C('#7a5a3a'));
    b.gable(GX, T + .24, GZ, .5, .36, .14, C('#c8a458'), .3);
    for (let k = 0; k < 2; k++) { const z = GZ - .05 + k * .1; for (let i = 1; i < 5; i++) { const t = i / 5; b.shape('box', V(GX - .17 + t * .34, T + .14 - Math.sin(t * Math.PI) * .06, z), V(.07, .006, .06), C(['#e8433a', '#2f6fb5'][k]), { sway: .3 }); } }
    busy.push({ x: GX, z: GZ, r: .28 });
    for (const [x, z, a] of [[1.45, 1.2, 2], [1.0, .1, .5]]) { cow(b, x, T, z, a, r, true); b.shape('box', V(x, T + .06, z), V(.05, .03, .04), C('#c8a870')); busy.push({ x, z, r: .08 }); }
    fill3(b, r, busy, { step: .27, keep: .45, m: .06, test: (x, z) => Math.hypot(x - .5, z - .9) > .8, plant: (x, z) => { selva(b, r, x, z); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cooperativa de langosta (rincón de 3) =====================
  // Las nasas mandan: las trampas de madera (nasas) apiladas en torres altas en el muelle, con las boyas de colores;
  // las langostas rojas en las cajas, los pescadores reparando nasas, la báscula; las lanchas de la cooperativa
  // amarradas; la palapa de la cooperativa con su letrero; el agua clara.
  function langosta3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9410);
    const W = cunas(T3, (x, z) => z * .8 + x * .6 > 1.75 ? 'sea' : 'beach'), at = W.at;
    floorBlend(g, T3, conMar(nb, k => ['beach', 'beach', 'beach', 'beach', 'grass', 'beach'][k], W.piso), 9410, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    for (const [x, z] of puntos3(.25, r)) if (mar(x, z) && r() < .5) b.shape('cyl6', V(x, YW + .002, z), V(.17, .003, .14), C(junto(at, x, z, 'beach', .3) ? '#8fe0dc' : '#4fc0d4'));
    // el muelle
    const P0 = [.9, 1.3], P1 = [1.6, 2.05], pa = Math.atan2(P1[0] - P0[0], P1[1] - P0[1]);
    b.shape('box', V((P0[0] + P1[0]) / 2, YB + .03, (P0[1] + P1[1]) / 2), V(.2, .015, Math.hypot(P1[0] - P0[0], P1[1] - P0[1])), C('#a88158'), { rot: E(0, pa, 0) });
    for (let t = 0; t <= 1.001; t += .25) for (const sd of [-1, 1]) b.shape('cyl6', V(P0[0] + (P1[0] - P0[0]) * t + Math.cos(pa) * .1 * sd, YW - .02, P0[1] + (P1[1] - P0[1]) * t - Math.sin(pa) * .1 * sd), V(.01, YB - YW + .06, .01), C('#6e5238'));
    busyLine(busy, ...P0, ...P1, .14);
    // las nasas: cajas de tablitas apiladas en torres, con boyas
    const nasa = (x, y, z, a) => { b.shape('box', V(x, y, z), V(.1, .05, .07), C('#b89868'), { rot: E(0, a, 0) }); for (let k = 0; k < 3; k++) b.shape('box', V(x, y + .012 + k * .014, z), V(.104, .004, .074), C('#8a6a48'), { rot: E(0, a, 0) }); };
    for (const [x, z, n] of [[.35, .5, 6], [.55, .55, 5], [.45, .7, 4], [.15, .7, 5], [.75, .85, 3], [1.05, 1.15, 4]]) { for (let i = 0; i < n; i++) nasa(x, YB + i * .05, z, (i % 2) * .2); busy.push({ x, z, r: .08 }); }
    for (let k = 0; k < 10; k++) { const x = -.1 + r() * .5, z = .9 + r() * .4; b.shape('ico0', V(x, YB + .015, z), V(.02, .02, .02), C(COLOR[k % 7])); }
    // las cajas de langostas, la báscula y los pescadores
    for (let k = 0; k < 3; k++) { const x = .95 + k * .13, z = .55; b.shape('box', V(x, YB, z), V(.1, .05, .08), C('#3a6a9a')); for (let j = 0; j < 4; j++) { b.shape('box', V(x - .03 + (j % 2) * .06, YB + .05, z - .015 + Math.floor(j / 2) * .03), V(.04, .012, .012), C('#d8402e'), { rot: E(0, .3, 0) }); } }
    b.shape('cyl6', V(1.35, YB, .65), V(.006, .1, .006), C('#5a5a5a')); b.shape('cyl12', V(1.35, YB + .1, .65), V(.03, .006, .03), C('#d8d8d0'));
    for (const [x, z] of [[.3, .95], [.8, .4], [1.2, .7], [.65, 1.05]]) { person(b, x, z, 2, YB - T); b.shape('cyl12', V(x, YB + .062, z), V(.022, .004, .022), C('#e8d39a')); }
    busy.push({ x: 1.1, z: .6, r: .3 });
    // las lanchas amarradas
    for (const [x, z, a] of [[1.45, 1.6, pa + 1.57], [1.85, 1.75, pa - 1.57], [1.2, 2.2, .5]]) if (mar(x, z) && inT3(x, z, .1)) lancha(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 7)], 1);
    // la palapa de la cooperativa con su letrero
    const CX = -.3, CZ = .2;
    for (const [dx, dz] of [[-.2, -.14], [.2, -.14], [-.2, .14], [.2, .14]]) b.shape('cyl6', V(CX + dx, YB, CZ + dz), V(.012, .22, .012), C('#7a5a3a'));
    b.shape('cone6', V(CX, YB + .22, CZ), V(.34, .14, .28), C('#c8a458'));
    b.shape('box', V(CX, YB + .16, CZ + .15), V(.3, .05, .01), C('#2f6fb0')); b.shape('box', V(CX, YB + .175, CZ + .156), V(.22, .012, .004), C('#fbfaf6'));
    b.shape('box', V(CX, YB, CZ), V(.3, .07, .14), C('#c8a880'));
    busy.push({ x: CX, z: CZ, r: .28 });
    for (const [x, z] of puntos3(.15, r)) if (mar(x, z) && junto(at, x, z, 'beach', .15) && r() < .6) foam(b, x, YW + .004, z, .07, r() * .4);
    fill3(b, r, busy, { step: .32, keep: .3, m: .07, test: (x, z) => !mar(x, z) && !junto(at, x, z, 'sea', .25), plant: (x, z) => { palm(b, x, YB, z, 1.3, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cabañas en la playa (rincón de 3) =====================
  // Las cabañas mandan: las cabañas de madera con techo alto de palma entre las palmeras, con su terracita, sus
  // hamacas y las luces; los columpios de madera colgados de las palmas y las camas de playa con cortinas blancas
  // en la arena, la gente; el mar turquesa al frente.
  function cabanas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9420);
    const W = cunas(T3, (x, z) => z * .8 + x * .6 > 1.9 ? 'sea' : 'beach'), at = W.at;
    floorBlend(g, T3, conMar(nb, k => ['beach', 'beach', 'beach', 'beach', 'grass', 'beach'][k], W.piso), 9420, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    for (const [x, z] of puntos3(.25, r)) if (mar(x, z) && r() < .5) b.shape('cyl6', V(x, YW + .002, z), V(.17, .003, .14), C(junto(at, x, z, 'beach', .3) ? '#8fe0dc' : '#4fc0d4'));
    // las cabañas: base alzada, muros de madera, techo alto de palma, terraza con hamaca
    const cabana = (x, z, a) => {
      const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0);
      b.shape('box', V(x, YB, z), V(.26, .04, .3), C('#a88158'), { rot: R });
      b.shape('box', V(x - s * .04, YB + .04, z - c * .04), V(.22, .16, .2), C('#c89868'), { rot: R });
      b.shape('box', V(x + s * .061, YB + .06, z + c * .061), V(.06, .11, .006), C('#5a3a28'), { rot: R });
      { const o = b.role; b.role = 4; b.shape('cone4', V(x - s * .02, YB + .2, z - c * .02), V(.24, .2, .28), C('#c8a458'), { rot: R }); b.role = o; }
      for (const sd of [-1, 1]) b.shape('cyl6', V(x + s * .13 + c * sd * .11, YB + .04, z + c * .13 - s * sd * .11), V(.007, .14, .007), C('#7a5a3a'));
      for (let i = 1; i < 5; i++) { const t = i / 5; b.shape('box', V(x + s * .13 + c * (-.11 + t * .22), YB + .14 - Math.sin(t * Math.PI) * .05, z + c * .13 - s * (-.11 + t * .22)), V(.05, .006, .05), C(COLOR[Math.floor(x * 10) % 7]), { rot: R, sway: .3 }); }
      busy.push({ x, z, r: .2 });
    };
    cabana(.0, .25, .6); cabana(.75, .3, .3); cabana(-.35, .9, .9); cabana(.4, 1.0, .5); cabana(-.4, 1.65, 1.0);
    // la cama de playa con cortinas y los columpios en las palmas
    for (const [x, z, a] of [[1.15, 1.05, .6], [.6, 1.75, .6]]) { const R = E(0, a, 0); b.shape('box', V(x, YB, z), V(.16, .04, .2), C('#fbfaf6'), { rot: R }); for (const [u, v] of [[-.08, -.1], [.08, -.1], [-.08, .1], [.08, .1]]) b.shape('cyl6', V(x + Math.cos(a) * u + Math.sin(a) * v, YB, z - Math.sin(a) * u + Math.cos(a) * v), V(.005, .2, .005), C('#d8c8a8')); b.shape('box', V(x, YB + .2, z), V(.17, .006, .21), C('#d8c8a8'), { rot: R }); b.shape('box', V(x - Math.cos(a) * .085, YB + .1, z + Math.sin(a) * .085), V(.004, .18, .2), C('#fbfaf6'), { rot: R, sway: .3 }); person(b, x, z, 3, YB - T + .04); busy.push({ x, z, r: .14 }); }
    for (const [x, z] of [[1.45, .7], [-.05, 1.35]]) { palm(b, x, YB, z, 1.8, r); b.shape('box', V(x + .06, YB + .06, z), V(.06, .008, .03), C('#a88158')); bar(b, V(x + .04, YB + .2, z), V(x + .04, YB + .06, z), .0015, '#d8c8a0'); bar(b, V(x + .08, YB + .2, z), V(x + .08, YB + .06, z), .0015, '#d8c8a0'); person(b, x + .06, z, 4, YB - T + .06); busy.push({ x, z, r: .1 }); }
    // gente en la arena y en el agua
    for (const [x, z] of puntos3(.16, r)) { if (hits(busy, x, z)) continue; const t = at(x, z);
      if (t === 'beach' && junto(at, x, z, 'sea', .3)) { if (r() < .2) person(b, x, z, Math.floor(r() * 6), YB - T); else if (r() < .1) camastro(b, x, z, 2.5); }
      else if (t === 'sea' && junto(at, x, z, 'beach', .15) && r() < .6) foam(b, x, YW + .004, z, .07, r() * .4); }
    fill3(b, r, busy, { step: .26, keep: .45, m: .06, test: (x, z) => !mar(x, z) && !junto(at, x, z, 'sea', .3), plant: (x, z) => { palm(b, x, YB, z, 1.4 + r() * .3, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Kayaks en la laguna (rincón de 3) =====================
  // Los kayaks mandan: muchos kayaks de colores remando en la laguna quieta y clara entre el manglar, en fila
  // detrás del guía, y otros alineados en el embarcadero de madera esperando; la palapita de la renta con los
  // chalecos colgados y los remos; las garzas y la selva en la orilla de atrás.
  function kayaks3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9430);
    const W = cunas(T3, (x, z) => z < .35 ? 'jungle' : 'water'), at = W.at;
    floorBlend(g, T3, out3(nb, ['water', 'water', 'water', 'water', 'jungle', 'jungle']), 9430, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    for (const [x, z] of puntos3(.24, r)) if (agua(x, z) && r() < .5) b.shape('cyl6', V(x, YW + .003, z), V(.16, .003, .13), C(r() < .5 ? '#7fd0c8' : '#5fb8c0'));
    // el embarcadero con los kayaks alineados y la palapita de la renta
    const E0 = [-.2, .55], E1 = [.7, .85];
    b.shape('box', V((E0[0] + E1[0]) / 2, YW + .04, (E0[1] + E1[1]) / 2), V(.95, .015, .18), C('#a88158'), { rot: E(0, -Math.atan2(E1[1] - E0[1], E1[0] - E0[0]), 0) });
    for (let t = 0; t <= 1.001; t += .25) for (const sd of [-1, 1]) b.shape('cyl6', V(E0[0] + (E1[0] - E0[0]) * t, YW - .03, E0[1] + (E1[1] - E0[1]) * t + sd * .09), V(.008, .08, .008), C('#6e5238'));
    for (let i = 0; i < 6; i++) { const t = .1 + i * .16, x = E0[0] + (E1[0] - E0[0]) * t, z = E0[1] + (E1[1] - E0[1]) * t + .16; b.shape('box', V(x, YW + .002, z), V(.035, .02, .17), C(COLOR[i % 7]), { rot: E(0, .2, 0) }); }
    busyLine(busy, ...E0, ...E1, .18);
    const PX = .05, PZ = .1;
    for (const [dx, dz] of [[-.13, -.1], [.13, -.1], [-.13, .1], [.13, .1]]) b.shape('cyl6', V(PX + dx, T, PZ + dz), V(.01, .2, .01), C('#7a5a3a'));
    b.shape('cone6', V(PX, T + .2, PZ), V(.24, .1, .2), C('#c8a458'));
    for (let k = 0; k < 4; k++) b.shape('box', V(PX - .1 + k * .065, T + .1, PZ + .1), V(.04, .05, .012), C('#f07a1a'));
    for (let k = 0; k < 3; k++) bar(b, V(PX + .14, T, PZ - .05 + k * .04), V(PX + .14, T + .18, PZ - .05 + k * .04), .004, '#e8e0cc');
    person(b, PX - .05, PZ + .02, 2); busy.push({ x: PX, z: PZ, r: .2 });
    // la fila de kayaks remando detrás del guía
    const kay = (x, z, a, col) => { b.shape('box', V(x, YW + .002, z), V(.035, .02, .17), C(col), { rot: E(0, a, 0) }); b.shape('cone4', V(x + Math.sin(a) * .1, YW + .002, z + Math.cos(a) * .1), V(.018, .04, .01), C(col), { rot: E(Math.PI / 2, a, 0) }); person(b, x, z, 2, YW - T); b.shape('box', V(x, YW + .04, z), V(.02, .006, .01), C('#f07a1a')); bar(b, V(x - Math.cos(a) * .08, YW + .03, z + Math.sin(a) * .08), V(x + Math.cos(a) * .08, YW + .05, z - Math.sin(a) * .08), .003, '#e8e0cc'); };
    for (let i = 0; i < 8; i++) { const t = i / 7, x = .5 + t * 1.3 + Math.sin(t * 4) * .15, z = 1.3 + t * .1 + Math.cos(t * 3) * .35; if (agua(x, z) && inT3(x, z, .08)) kay(x, z, 1.3 + Math.sin(t * 4) * .4, COLOR[i % 7]); }
    for (const [x, z, a] of [[-.2, 1.8, .4], [.15, 2.2, -.3]]) if (agua(x, z) && inT3(x, z, .08)) kay(x, z, a, COLOR[Math.floor(r() * 7)]);
    // el manglar en la orilla del agua, las garzas y la selva
    for (const [x, z] of puntos3(.17, r)) { if (!agua(x, z) || !junto(at, x, z, 'jungle', .2) || hits(busy, x, z) || r() < .35) continue; mangrove(b, x, YW, z, 1.2, r); if (r() < .3) b.shape('oct1', V(x + .04, YW + .12, z), V(.012, .012, .02), C('#fbfaf6')); busy.push({ x, z, r: .08 }); }
    fill3(b, r, busy, { step: .27, keep: .5, m: .06, test: (x, z) => !agua(x, z), plant: (x, z) => { selva(b, r, x, z); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Kitesurf (rincón de 3) =====================
  // Las cometas mandan: las velas grandes de colores en arco, altas en el cielo con sus líneas, jalando a los que
  // brincan sobre las olas con su tabla (se mueven con el viento); en la arena, las cometas tendidas listas para
  // salir, la escuelita con su bandera y la gente mirando; las palmas dobladas por el viento.
  function kitesurf3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9440);
    const W = cunas(T3, (x, z) => z * .8 + x * .6 > 1.35 ? 'sea' : 'beach'), at = W.at;
    floorBlend(g, T3, conMar(nb, k => ['beach', 'beach', 'beach', 'beach', 'grass', 'beach'][k], W.piso), 9440, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    for (const [x, z] of puntos3(.25, r)) if (mar(x, z) && r() < .5) b.shape('cyl6', V(x, YW + .002, z), V(.17, .003, .14), C(junto(at, x, z, 'beach', .3) ? '#8fe0dc' : '#4fc0d4'));
    for (const [x, z] of puntos3(.13, r)) if (mar(x, z) && r() < .45) foam(b, x, YW + .004, z, .08 + r() * .05, .6);
    // las cometas tendidas en la arena y la escuelita con su bandera
    for (const [x, z, col] of [[-.3, .3, COLOR[0]], [.15, .15, COLOR[2]], [-.55, .85, COLOR[5]]]) { b.shape('cyl12', V(x, YB + .02, z), V(.16, .03, .06), C(col), { rot: E(0, .4, Math.PI / 2) }); busy.push({ x, z, r: .17 }); }
    const SX = .7, SZ = .1;
    for (const [dx, dz] of [[-.13, -.1], [.13, -.1], [-.13, .1], [.13, .1]]) b.shape('cyl6', V(SX + dx, YB, SZ + dz), V(.01, .2, .01), C('#7a5a3a'));
    b.shape('box', V(SX, YB + .2, SZ), V(.32, .012, .26), C('#2fa3d9'));
    for (let k = 0; k < 4; k++) b.shape('box', V(SX - .1 + k * .07, YB, SZ - .08), V(.05, .14, .012), C(COLOR[k + 1]), { rot: E(0, 0, .15) });
    b.shape('cyl6', V(SX + .2, YB, SZ + .1), V(.005, .36, .005), C('#d8d8d0')); b.shape('box', V(SX + .24, YB + .32, SZ + .1), V(.08, .05, .004), C('#e8433a'), { sway: .6 });
    busy.push({ x: SX, z: SZ, r: .22 });
    gente(b, r, 9, () => { const x = -.4 + r() * 1.4, z = .2 + r() * .9; return mar(x, z) || hits(busy, x, z, .02) || !inT3(x, z, .08) ? null : [x, z, YB - T]; });
    fill3(b, r, busy, { step: .32, keep: .3, m: .07, test: (x, z) => !mar(x, z) && !junto(at, x, z, 'sea', .35), plant: (x, z) => { palm(b, x, YB, z, 1.4, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    // los que brincan con su cometa, moviéndose con el viento
    const kites = [];
    for (const [x, z, col, ph] of [[.6, 1.7, COLOR[1], 0], [1.5, 1.2, COLOR[4], 1.7], [-.1, 2.3, COLOR[6], 3.1], [1.2, 2.1, COLOR[0], 4.4]]) {
      if (!mar(x, z) || !inT3(x, z, .05)) continue;
      const kb = new Builder();
      kb.shape('box', V(0, YW + .004, 0), V(.07, .006, .022), C('#fbfaf6')); person(kb, 0, 0, 2, YW - T + .008);
      for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 2.2; kb.shape('box', V(-.15 + Math.sin(a) * .16, YW + .55 + Math.cos(a) * .1, -.25), V(.06, .012, .09), C(col), { rot: E(0, 0, -a) }); }
      bar(kb, V(0, YW + .06, 0), V(-.28, YW + .58, -.25), .0012, '#e8e8e0'); bar(kb, V(0, YW + .06, 0), V(-.02, YW + .58, -.25), .0012, '#e8e8e0');
      const m = mesh(kb); m.position.set(x, 0, z); g.add(m); kites.push([m, x, z, ph]);
    }
    g.userData.update = t => kites.forEach(([m, x, z, ph]) => { m.position.set(x + Math.sin(t * .5 + ph) * .12, Math.max(0, Math.sin(t * 1.3 + ph)) * .06, z + Math.cos(t * .4 + ph) * .06); m.rotation.y = Math.sin(t * .3 + ph) * .25; });
    g.userData.update(0);
    return g;
  }

  // ===================== Vivero de corales (rincón de 3) =====================
  // Los corales mandan: bajo el agua clarísima, las estructuras de varillas (árboles y mesas de vivero) con los
  // pedacitos de coral colgados creciendo, los buzos biólogos trabajándolos con sus tanques, los peces de colores; el
  // fondo de arena con las cabezas de coral ya replantadas; arriba, la lancha del proyecto con su bandera y las
  // boyas que marcan el vivero.
  function corales3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9450);
    const W = cunas(T3, (x, z) => z * .7 + x * .7 < -.15 ? 'beach' : 'sea'), at = W.at;
    floorBlend(g, T3, conMar(nb, k => 'beach', W.piso), 9450, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', Y0 = YW - .045;
    for (const [x, z] of puntos3(.3, r)) if (mar(x, z) && r() < .55) b.shape('cyl6', V(x, Y0 - .004, z), V(.18, .004, .15), C(r() < .5 ? '#e8e0c4' : '#d8d0b0'));
    // los árboles de vivero: un poste con brazos y los corales colgando
    const arbol = (x, z) => {
      b.shape('box', V(x, Y0, z), V(.006, .04, .006), C('#d8d8d0'));
      for (let k = 0; k < 3; k++) { const a = k * 2.1; bar(b, V(x, Y0 + .02 + k * .006, z), V(x + Math.cos(a) * .06, Y0 + .02 + k * .006, z + Math.sin(a) * .06), .002, '#d8d8d0'); for (let j = 0; j < 2; j++) { const px = x + Math.cos(a) * (.025 + j * .03), pz = z + Math.sin(a) * (.025 + j * .03); b.shape('cone4', V(px, Y0 + .008 + k * .006, pz), V(.008, .014, .008), C(CORAL[(k + j) % CORAL.length]), { rot: E(Math.PI, 0, 0) }); } }
      busy.push({ x, z, r: .08 });
    };
    // las mesas de vivero: rejilla sobre patas con los coralitos
    const mesa = (x, z, a) => { b.shape('box', V(x, Y0 + .014, z), V(.2, .003, .12), C('#a8a8a0'), { rot: E(0, a, 0) }); for (let k = 0; k < 8; k++) b.shape('oct1', V(x + Math.cos(a) * (-.08 + (k % 4) * .055) - Math.sin(a) * (k < 4 ? -.03 : .03), Y0 + .02, z - Math.sin(a) * (-.08 + (k % 4) * .055) - Math.cos(a) * (k < 4 ? -.03 : .03)), V(.012, .008, .012), C(CORAL[k % CORAL.length])); busy.push({ x, z, r: .13 }); };
    for (const [x, z] of [[.2, .6], [.45, .45], [.7, .6], [.3, .9], [.6, .95], [.95, .85], [1.2, 1.1], [.9, 1.3]]) if (mar(x, z) && inT3(x, z, .08)) arbol(x, z);
    for (const [x, z, a] of [[.1, 1.4, .3], [.5, 1.6, .3], [1.3, .55, -.2]]) if (mar(x, z) && inT3(x, z, .12)) mesa(x, z, a);
    // las cabezas de coral replantadas, los buzos y los peces
    for (const [x, z] of puntos3(.15, r)) if (mar(x, z) && !hits(busy, x, z) && r() < .22) coral(b, r, x, Y0, z, 1 + r() * .4);
    for (const [x, z, a] of [[.55, .75, .5], [.85, 1.05, 2], [.35, 1.2, -.8]]) buzo(b, x, YW - .028, z, a);
    for (let i = 0; i < 18; i++) { const x = r() * 1.8, z = .3 + r() * 1.8; if (mar(x, z) && inT3(x, z, .05)) pez(b, x, YW - .016 - r() * .015, z, r() * 6, ['#f2c230', '#2fa3d9', '#e8433a', '#9b59b6'][i % 4]); }
    // la lancha del proyecto con su bandera y las boyas
    const LX = 1.5, LZ = 1.7;
    if (mar(LX, LZ)) { b.shape('box', V(LX, YW - .005, LZ), V(.1, .04, .28), C('#fbfaf6'), { rot: E(0, .6, 0) }); b.shape('box', V(LX, YW + .035, LZ), V(.004, .1, .004), C('#d8d8d0')); b.shape('box', V(LX + .02, YW + .11, LZ), V(.04, .03, .003), C('#d8302a')); b.shape('box', V(LX + .02, YW + .11, LZ), V(.045, .006, .004), C('#fbfaf6'), { rot: E(0, 0, -.6) }); person(b, LX, LZ + .05, 2, YW - T + .02); }
    for (const [x, z] of [[.05, .35], [1.2, .2], [.0, 1.9], [1.5, 1.0]]) if (mar(x, z)) b.shape('oct1', V(x, YW + .01, z), V(.02, .02, .02), C('#f07a1a'));
    // la orilla de atrás con arena y palmas
    for (const [x, z] of puntos3(.16, r)) { if (mar(x, z)) { if (junto(at, x, z, 'beach', .15) && r() < .5) foam(b, x, YW + .004, z, .07, r() * .4); continue; } if (r() < .2) palm(b, x, YB, z, 1.3, r); }
    g.add(mesh(b));
    return g;
  }

  return {
    qroo_tulum7: { name: 'Tulum · 7', cells: FLOWER7, make: tulum7 },
    qroo_bacalar7: { name: 'Laguna de Bacalar · 7', cells: FLOWER7, make: bacalar7 },
    qroo_coba7: { name: 'Cobá · 7', cells: FLOWER7, make: coba7 },
    qroo_mujeres7: { name: 'Isla Mujeres · 7', cells: FLOWER7, make: mujeres7 },
    qroo_cozumel7: { name: 'Arrecife de Cozumel · 7', cells: FLOWER7, make: cozumel7 },
    qroo_grancenote7: { name: 'Gran Cenote · 7', cells: FLOWER7, make: grancenote7 },
    qroo_holbox7: { name: 'Holbox · 7', cells: FLOWER7, make: holbox7 },
    qroo_cancun7: { name: 'Zona hotelera de Cancún · 7', cells: FLOWER7, make: cancun7 },
    qroo_siankaan7: { name: "Sian Ka'an · 7", cells: FLOWER7, make: siankaan7 },
    qroo_kohunlich7: { name: 'Kohunlich · 7', cells: FLOWER7, make: kohunlich7 },
    qroo_faro7: { name: 'Faro inclinado de Puerto Morelos · 7', cells: FLOWER7, make: faro7 },
    qroo_portal7: { name: 'Portal Maya · 7', cells: FLOWER7, make: portal7 },
    qroo_mahahual7: { name: 'Mahahual · 7', cells: FLOWER7, make: mahahual7 },
    qroo_contoy7: { name: 'Isla Contoy · 7', cells: FLOWER7, make: contoy7 },
    qroo_chacchoben7: { name: 'Chacchoben · 7', cells: FLOWER7, make: chacchoben7 },
    qroo_chicle3: { name: 'Campamento chiclero · 3', cells: T3, make: chicle3 },
    qroo_langosta3: { name: 'Cooperativa de langosta · 3', cells: T3, make: langosta3 },
    qroo_cabanas3: { name: 'Cabañas en la playa · 3', cells: T3, make: cabanas3 },
    qroo_kayaks3: { name: 'Kayaks en la laguna · 3', cells: T3, make: kayaks3 },
    qroo_kitesurf3: { name: 'Kitesurf · 3', cells: T3, make: kitesurf3 },
    qroo_corales3: { name: 'Vivero de corales · 3', cells: T3, make: corales3 },
  };
}
