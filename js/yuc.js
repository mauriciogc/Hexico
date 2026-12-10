// Un solo archivo por estado (1 dic): aquí están todas las joyas y rincones de Yucatán, hechos a mano (joyas de 7,
// rincones de 3; los ids son los de engine.js: chichen7, henequen3…). El monumento manda, con espacio abierto y
// gente; orillas SUELTAS de selva baja (sin cordón de casas); el agua, la arena y el mar por cuñas (cunas/conMar).
// Herramientas comunes en mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { agave, palm, palapa, boat, foam, ceiba, bigLeaf, cow, mangrove, fruitTree, streetLamp } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste (los tramos de engine.js)
const SIDE = (...t) => k => t[k];
const TP = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
// piedra maya: caliza clara con pátina gris
const PIEDRA = ['#d8ccb0', '#cdc0a2', '#c2b496', '#d2c6aa'];
const PATINA = '#a89e88', OSCURO = '#3a2e26';
// Izamal y los pueblos: amarillo con blanco, y las casas de colores de Valladolid y Mérida
const AMARILLO = '#f2c230', AMARILLO2 = '#e8b420';
const CASAS = ['#f2c230', '#e8846a', '#7fc4d4', '#f4c6c6', '#a6d8a0', '#f6e0a8', '#e89a5a', '#c8b4e0', '#f2efe6'];
const HAMACA = ['#e8433a', '#2f6fb5', '#f2c230', '#3a9a6a', '#e84a8a', '#9b59b6', '#f07a3a'];
const VERDES = ['#5f8f44', '#6a9a4a', '#567f3e', '#78a452'];

export function yucPiezas(K) {
  const { T, mesh, floorBlend, person, strip } = K;
  const { inF, hits, byMid, outerOf, grove, busyLine, carA, humo, seg, stall, iglesia, bed, arcos,
    T3, inT3, out3, fill3, rows3, gente, kiosko, fuente, banca, cunas, conMar, puntos, puntos3, espuma, sombrilla,
    YW, YB, na, mestiza, selva, escalera, flamenco } = manoKit(K);

  // ---------- reusables de Yucatán ----------
  // orilla suelta de selva con alguna casita maya
  const orilla = (b, r, busy, test, { keep = .4, casas = .08, y = T, m = .05, step = .27 } = {}) => grove(b, r, busy, { step, keep, m, test, plant: (x, z) => {
    const yy = typeof y === 'function' ? y(x, z) : y;
    if (r() < casas) na(b, x, z, Math.atan2(-x, -z), 1, yy); else selva(b, r, x, z, yy);
    busy.push({ x, z, r: .1 });
  } });
  const junto = (at, x, z, t, d) => [[d, 0], [-d, 0], [0, d], [0, -d]].some(([a, c]) => at(x + a, z + c) === t);
  // cenote abierto: el agua turquesa redonda con su orilla de roca, raíces y lianas colgando del borde
  const cenoteChico = (b, r, x, z, R) => {
    b.shape('cyl12', V(x, T - .004, z), V(R + .06, .02, R + .06), C('#b8a888'));
    b.shape('cyl12', V(x, T, z), V(R, .02, R), C('#1f7f96')); b.shape('cyl12', V(x, T + .002, z), V(R * .75, .02, R * .75), C('#3fc6d6'));
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + r() * .3; b.shape('ico0', V(x + Math.cos(a) * (R + .03), T, z + Math.sin(a) * (R + .03)), V(.04, .03 + r() * .03, .03), C(PIEDRA[i % 4]), { rot: E(0, -a, 0) }); }
  };
  // calesa: carruaje de caballo de Mérida e Izamal
  const calesa = (b, x, z, a, col = '#2a2a2a') => {
    const c = Math.cos(a), s = Math.sin(a), R = E(0, a, 0);
    b.shape('box', V(x, T + .02, z), V(.05, .035, .07), C(col), { rot: R });
    b.shape('box', V(x - s * .01, T + .055, z - c * .01), V(.054, .006, .05), C('#3a3a3a'), { rot: R });
    for (const sd of [-1, 1]) b.shape('cyl12', V(x + c * sd * .03, T, z - s * sd * .03), V(.024, .004, .024), C('#c8432e'), { rot: E(0, a, Math.PI / 2) });
    b.shape('box', V(x + s * .085, T, z + c * .085), V(.022, .05, .06), C('#8a5a3a'), { rot: R });
    b.shape('box', V(x + s * .12, T + .04, z + c * .12), V(.015, .03, .03), C('#8a5a3a'), { rot: E(-.5, a, 0) });
  };

  // ===================== Chichén Itzá =====================
  // El Castillo manda: la pirámide de Kukulcán al centro, nueve cuerpos con sus tableros, las cuatro escalinatas
  // con sus alfardas, el templo de arriba con sus columnas de serpiente y, al pie de la escalinata del frente, las dos
  // cabezas de serpiente; la gran explanada de pasto con los visitantes y el guía haciendo aplaudir (el eco del
  // quetzal); al oriente el bosque de columnas blancas; los
  // artesanos con sus mantas en el sacbé de entrada; la selva solo en las orillas.
  function chichen7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8900);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => ['jungle', 'jungle', 'grass', 'jungle', 'jungle', 'grass'][k]), 8900, byMid((x, z) => Math.hypot(x * .9, z - .1) < 1.95 ? 'grass' : 'jungle'));
    const busy = [];
    const PX = 0, PZ = -.35, N = 9, DH = .1, S0 = 1.9, DS = .135;
    for (let i = 0; i < N; i++) {
      const s = S0 - i * DS, y = T + i * DH;
      b.shape('box', V(PX, y, PZ), V(s, DH * .65, s), C(PIEDRA[i % 4]));
      b.shape('box', V(PX, y + DH * .65, PZ), V(s - .03, DH * .35, s - .03), C(PATINA));
      // los tableros: paneles hundidos en cada cara (sin tapar las escalinatas)
      for (const [fx, fz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (const sd of [-1, 1]) { const o = sd * (s / 4 + .08), half = s / 2 + .002; b.shape('box', V(PX + fx * half + fz * o, y + DH * .2, PZ + fz * half + fx * o), V(fz ? s / 2 - .3 : .006, DH * .32, fx ? s / 2 - .3 : .006), C('#b8aa8c')); }
    }
    const TOP = T + N * DH, st = S0 - N * DS;
    // el templo de arriba: muros, friso, puertas y las columnas de serpiente al frente
    b.shape('box', V(PX, TOP, PZ), V(st * .8, .17, st * .8), C(PIEDRA[1]));
    b.shape('box', V(PX, TOP + .17, PZ), V(st * .84, .05, st * .84), C(PIEDRA[3])); b.shape('box', V(PX, TOP + .22, PZ), V(st * .7, .02, st * .7), C(PATINA));
    for (const [fx, fz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(PX + fx * st * .401, TOP, PZ + fz * st * .401), V(fz ? .1 : .006, .12, fx ? .1 : .006), C(OSCURO));
    for (const sd of [-1, 1]) b.shape('cyl6', V(PX + sd * .08, TOP, PZ + st * .41), V(.022, .16, .022), C(PIEDRA[2]));
    // las cuatro escalinatas
    for (let k = 0; k < 4; k++) escalera(b, PX, PZ, k * Math.PI / 2, .36, T, TOP, S0 / 2 + .32, st / 2, 20, '#ddd2b6', PIEDRA[2]);
    // las cabezas de serpiente al pie de la escalinata del frente y el cuerpo bajando por la alfarda
    for (const sd of [-1, 1]) {
      const x = PX + sd * .205, z = PZ + S0 / 2 + .36;
      b.shape('box', V(x, T, z), V(.09, .09, .12), C('#cfc2a4')); b.shape('box', V(x, T + .01, z + .065), V(.08, .035, .02), C('#e8e0cc'));
      for (const e of [-1, 1]) b.shape('box', V(x + e * .025, T + .065, z + .061), V(.018, .014, .004), C(OSCURO));
      b.shape('box', V(x, T + .002, z + .072), V(.07, .008, .02), C('#c8432e'));
      bar(b, V(x, T + .1, z), V(x, TOP - .02, PZ + st / 2), .018, '#bdb092');
    }
    // visitantes subiendo
    for (let i = 0; i < 5; i++) { const f = .1 + i * .17; person(b, PX + (i % 2 ? .1 : -.1), PZ + S0 / 2 + .32 - f * (S0 / 2 + .32 - st / 2), i, f * (TOP - T) + .004); }
    busy.push({ x: PX, z: PZ, r: 1.3 }, { x: PX, z: PZ + 1.2, r: .3 });
    // el bosque de columnas blancas al oriente (sin la pirámide del Templo de los Guerreros: pedido del usuario, 1 dic)
    const GX = 1.75, GZ = -.75;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { const x = GX - .55 - i * .12, z = GZ - .4 + j * .13; if (!inF(x, z, .06)) continue; b.shape('cyl6', V(x, T, z), V(.022, .16, .022), C(j % 2 ? '#eae2d0' : '#e0d6c0')); b.shape('box', V(x, T + .16, z), V(.05, .018, .05), C('#d6caae')); }
    busy.push({ x: GX - .73, z: GZ, r: .38 });
    // el guía con su grupo aplaudiendo al pie del Castillo
    const ax = -.75, az = .95; person(b, ax, az, 5); b.shape('cone8', V(ax, T + .1, az), V(.05, .025, .05), C('#f2c230')); b.shape('box', V(ax, T + .05, az), V(.004, .06, .004), C('#3a3a3a'));
    for (let i = 0; i < 9; i++) { const a = -2.6 + i * .5; person(b, ax + Math.cos(a) * .16, az + Math.sin(a) * .14 + .06, i + 1); }
    busy.push({ x: ax, z: az, r: .22 });
    // el sacbé de entrada con los artesanos y sus mantas de colores
    strip(b, -.9, 2.3, .1, 1.25, .26, '#e6dcc4', T + .002);
    for (let i = 0; i < 6; i++) { const t = .15 + i * .14, x = -.9 + 1.0 * t, z = 2.3 - 1.05 * t, sd = i % 2 ? 1 : -1, px = x + sd * .2 * .72, pz = z + sd * .2 * .69; if (!inF(px, pz, .1)) continue;
      b.shape('box', V(px, T, pz), V(.12, .006, .09), C(HAMACA[i % 7]), { rot: E(0, .78, 0) }); for (let k = 0; k < 3; k++) b.shape('box', V(px - .03 + k * .03, T + .006, pz), V(.016, .02 + (k % 2) * .015, .016), C(['#3a2e26', '#e8e0cc', '#2f6fb5'][k])); person(b, px + sd * .07, pz + sd * .07, i); busy.push({ x: px, z: pz, r: .1 }); }
    // los visitantes por la explanada
    gente(b, r, 34, () => { const x = -1.9 + r() * 3.8, z = -1.6 + r() * 3.6; return hits(busy, x, z, .02) || Math.hypot(x * .9, z - .1) > 1.85 ? null : [x, z]; });
    // la selva baja, solo en las orillas
    orilla(b, r, busy, (x, z) => Math.hypot(x * .9, z - .1) > 1.95, { keep: .5, casas: 0 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cenote Ik Kil =====================
  // El cenote manda: el pozo redondo y hondo en medio, con sus paredes de roca vertical, las raíces y lianas que
  // cuelgan hasta el agua turquesa, la cascadita que cae del borde, la escalera labrada que baja en caracol a la
  // plataforma de los clavados y los nadadores con su chaleco naranja; arriba, el mirador con la gente asomada, la
  // palapa del restaurante y la selva alrededor.
  function ikkil7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8910);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => ['jungle', 'jungle', 'water', 'jungle', 'jungle', 'jungle'][k]), 8910, byMid((x, z) => Math.hypot(x, z) < 1.4 ? 'water' : 'jungle'));
    const busy = [];
    const CX = 0, CZ = 0, R = 1.15, HW = .42;
    // el agua del fondo, turquesa con el centro más hondo
    b.shape('cyl12', V(CX, T - .01, CZ), V(R + .02, .02, R + .02), C('#178299')); b.shape('cyl12', V(CX, T - .006, CZ), V(R * .7, .02, R * .7), C('#2fb8c8'));
    // la pared del pozo: anillo de roca que se alza, con su borde de selva encima
    const NW = 30;
    for (let i = 0; i < NW; i++) {
      const a = i / NW * 6.283, x = CX + Math.cos(a) * (R + .14), z = CZ + Math.sin(a) * (R + .14), h = HW + (i % 3) * .03;
      b.shape('box', V(x, T - .01, z), V(.3, h, .27), C(['#b8a888', '#a89878', '#c4b494'][i % 3]), { rot: E(0, -a + Math.PI / 2, 0) });
      b.shape('box', V(x + Math.cos(a) * .03, T + h - .01, z + Math.sin(a) * .03), V(.28, .03, .26), C('#6a8a44'), { rot: E(0, -a + Math.PI / 2, 0) });
      // raíces y lianas colgando hasta el agua
      for (let k = 0; k < 2; k++) { const aa = a + (k - .5) * .1, lx = CX + Math.cos(aa) * (R - .005), lz = CZ + Math.sin(aa) * (R - .005), L = h - .02 - r() * .15; b.shape('box', V(lx, T + h - L, lz), V(.006, L, .006), C(k ? '#4f7f3a' : '#6a5a40'), { sway: .3 }); }
      if (i % 4 === 0) bigLeaf(b, x + Math.cos(a) * .04, T + h + .02, z + Math.sin(a) * .04, 1.2, r);
    }
    // la cascadita que cae del borde
    const ca = 2.4; b.shape('box', V(CX + Math.cos(ca) * (R - .01), T, CZ + Math.sin(ca) * (R - .01)), V(.07, HW, .012), C('#e8f6f8'), { rot: E(0, -ca + Math.PI / 2, 0) });
    b.shape('cyl12', V(CX + Math.cos(ca) * (R - .1), T + .004, CZ + Math.sin(ca) * (R - .1)), V(.1, .01, .08), C('#e8f6f8'));
    // la escalera labrada que baja en caracol por la pared y la plataforma de clavados
    for (let i = 0; i < 14; i++) { const a = -.4 + i * .09, y = HW - i * (HW / 14), x = CX + Math.cos(a) * (R - .05), z = CZ + Math.sin(a) * (R - .05); b.shape('box', V(x, T, z), V(.12, y, .1), C('#cfc2a4'), { rot: E(0, -a + Math.PI / 2, 0) }); if (i % 4 === 1) person(b, x, z, i, y); }
    const DA = .95, dx = CX + Math.cos(DA) * (R - .15), dz = CZ + Math.sin(DA) * (R - .15);
    b.shape('box', V(dx, T, dz), V(.2, .05, .14), C('#a88158'), { rot: E(0, -DA, 0) }); b.shape('box', V(dx - Math.cos(DA) * .06, T + .05, dz - Math.sin(DA) * .06), V(.14, .012, .05), C('#c8a070'), { rot: E(0, -DA + Math.PI / 2, 0) });
    person(b, dx - Math.cos(DA) * .1, dz - Math.sin(DA) * .1, 3, .06);
    // los nadadores con su chaleco naranja
    for (let i = 0; i < 14; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * (R - .2), x = CX + Math.cos(a) * d, z = CZ + Math.sin(a) * d; b.shape('oct1', V(x, T + .006, z), V(.016, .008, .016), C('#f07a1a')); b.shape('oct1', V(x, T + .018, z), V(.01, .01, .01), C('#c9926a')); }
    // arriba: el mirador con la gente asomada y la palapa del restaurante
    for (let i = 0; i < 16; i++) { const a = -2.6 + i * .16, x = CX + Math.cos(a) * (R + .34), z = CZ + Math.sin(a) * (R + .34); if (!inF(x, z, .08)) continue; person(b, x, z, i, HW + .02); }
    for (let i = 0; i <= 16; i++) { const a = -2.6 + i * .16; b.shape('box', V(CX + Math.cos(a) * (R + .27), T + HW + .02, CZ + Math.sin(a) * (R + .27)), V(.02, .06, .1), C('#8a6a4a'), { rot: E(0, -a, 0) }); }
    busy.push({ x: CX, z: CZ, r: R + .45 });
    const px = 1.55, pz = 1.45; palapa(b, px, T, pz, 4.5); for (let k = 0; k < 4; k++) { const x = px - .12 + (k % 2) * .24, z = pz - .1 + Math.floor(k / 2) * .2; b.shape('cyl12', V(x, T, z), V(.04, .05, .04), C('#c8a070')); person(b, x + .05, z, k); }
    busy.push({ x: px, z: pz, r: .4 });
    gente(b, r, 10, () => { const x = -2 + r() * 4, z = 1.4 + r() * .8; return hits(busy, x, z, .03) || !inF(x, z, .2) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.hypot(x, z) > R + .5, { keep: .48, casas: .05 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Uxmal =====================
  // La Pirámide del Adivino manda: alta y ovalada, de esquinas redondas, con la escalinata empinadísima y el
  // templo de arriba con su fachada de mascarones de Chaac; detrás, el Cuadrángulo de las Monjas: cuatro edificios
  // largos alrededor del patio, con el friso Puuc de celosía y grecas en la mitad de arriba; la explanada de pasto
  // con los visitantes y las iguanas tomando el sol en las piedras; la selva en las orillas.
  function uxmal7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8920);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => ['jungle', 'grass', 'jungle', 'jungle', 'grass', 'jungle'][k]), 8920, byMid((x, z) => Math.hypot(x, z - .1) < 1.95 ? 'grass' : 'jungle'));
    const busy = [];
    // el Adivino: cuerpos ovalados que se van cerrando
    const AX = -.35, AZ = .1, N = 7;
    for (let i = 0; i < N; i++) { const f = i / N, rx = .78 * (1 - f * .45), rz = .5 * (1 - f * .42); b.shape('cyl12', V(AX, T + i * .17, AZ), V(rx, .17, rz), C(PIEDRA[i % 4])); b.shape('cyl12', V(AX, T + i * .17 + .15, AZ), V(rx + .015, .02, rz + .015), C(PATINA)); }
    const TOP = T + N * .17;
    // el templo de arriba con su fachada de mascarones
    b.shape('box', V(AX, TOP, AZ), V(.5, .2, .26), C(PIEDRA[1])); b.shape('box', V(AX, TOP + .2, AZ), V(.54, .03, .3), C(PATINA));
    for (let k = 0; k < 5; k++) { const x = AX - .2 + k * .1; b.shape('box', V(x, TOP + .1, AZ + .131), V(.06, .06, .006), C('#b8aa8c')); b.shape('box', V(x, TOP + .145, AZ + .135), V(.02, .02, .006), C(OSCURO)); }
    b.shape('box', V(AX, TOP, AZ + .132), V(.08, .1, .006), C(OSCURO));
    // la escalinata empinadísima del frente, con su cadena de mascarones a los lados
    escalera(b, AX, AZ, 0, .3, T, TOP, .72, .2, 28, '#ddd2b6', PIEDRA[2]);
    for (let i = 1; i < 6; i++) { const f = i / 6; for (const sd of [-1, 1]) b.shape('box', V(AX + sd * .19, T + f * (TOP - T) + .01, AZ + .72 - f * .52 + .02), V(.04, .04, .006), C('#9a8e76')); }
    for (let i = 0; i < 3; i++) person(b, AX + (i % 2 ? .07 : -.07), AZ + .62 - i * .14, i, (i + 1) * .3 * (TOP - T) / 1.1);
    busy.push({ x: AX, z: AZ, r: .85 }, { x: AX, z: AZ + .7, r: .2 });
    // el Cuadrángulo de las Monjas: cuatro edificios largos con friso Puuc alrededor del patio
    const QX = 1.15, QZ = -.95, QS = .95;
    const monja = (x, z, L, rot) => {
      const R = E(0, rot, 0), c = Math.cos(rot), s = Math.sin(rot);
      b.shape('box', V(x, T, z), V(L, .03, .24), C(PIEDRA[2]), { rot: R });
      b.shape('box', V(x, T + .03, z), V(L - .02, .09, .2), C(PIEDRA[0]), { rot: R });
      b.shape('box', V(x, T + .12, z), V(L - .02, .1, .2), C('#cfc2a2'), { rot: R });
      b.shape('box', V(x, T + .22, z), V(L, .02, .22), C(PATINA), { rot: R });
      // celosía y grecas en el friso, y las puertas abajo, por las dos caras
      for (const sd of [-1, 1]) {
        const ox = -s * sd * .101, oz = -c * sd * .101;
        const n = Math.round(L / .07);
        for (let i = 0; i < n; i++) { const u = -L / 2 + (i + .5) * L / n; b.shape('box', V(x + c * u + ox, T + .135 + (i % 2) * .03, z - s * u + oz), V(.022, .022, .006), C(i % 4 < 2 ? '#a8987a' : '#b8aa8c'), { rot: R }); }
        for (let i = 0; i < 5; i++) { const u = -L / 2 + (i + .5) * L / 5; b.shape('box', V(x + c * u + ox, T + .03, z - s * u + oz), V(.045, .07, .006), C(OSCURO), { rot: R }); }
      }
    };
    monja(QX, QZ - QS / 2, QS + .2, 0); monja(QX, QZ + QS / 2, QS - .1, 0); monja(QX - QS / 2, QZ, QS - .2, Math.PI / 2); monja(QX + QS / 2, QZ, QS - .2, Math.PI / 2);
    b.shape('box', V(QX, T - .002, QZ), V(QS - .25, .006, QS - .25), C('#a8c870'));
    gente(b, r, 8, () => { const x = QX - .3 + r() * .6, z = QZ - .3 + r() * .6; return [x, z]; });
    busy.push({ x: QX, z: QZ, r: .7 });
    // un juego de pelota chico al oriente
    for (const sd of [-1, 1]) b.shape('box', V(1.55 + sd * .16, T, .65), V(.14, .12, .55), C(PIEDRA[sd > 0 ? 1 : 3]));
    b.shape('cyl12', V(1.55 + .09, T + .08, .65), V(.03, .006, .03), C(PIEDRA[0]), { rot: E(0, 0, Math.PI / 2) });
    busy.push({ x: 1.55, z: .65, r: .35 });
    // iguanas al sol en las piedras y los visitantes
    for (let i = 0; i < 7; i++) { const x = -1.6 + r() * 3.2, z = -1.3 + r() * 2.8; if (hits(busy, x, z, .03) || !inF(x, z, .3)) continue; b.shape('ico0', V(x, T + .03, z), V(.05, .03, .04), C(PIEDRA[i % 4])); b.shape('box', V(x, T + .055, z), V(.05, .012, .014), C('#6a7a5a'), { rot: E(0, r() * 3, 0) }); }
    gente(b, r, 24, () => { const x = -1.8 + r() * 3.6, z = -1.4 + r() * 3.2; return hits(busy, x, z, .02) || Math.hypot(x, z - .1) > 1.9 ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.hypot(x, z - .1) > 1.95, { keep: .5, casas: 0 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Izamal =====================
  // El convento manda: el convento de San Antonio de Padua todo amarillo con blanco, alzado sobre la plataforma de una
  // pirámide maya, con su atrio enorme rodeado de arcos (el segundo más grande del mundo), la iglesia con la
  // espadaña y la rampa de subida; abajo la plaza con las calesas amarillas y la gente; al fondo el cerro de la
  // pirámide de Kinich Kak Moo; casas amarillas sueltas en la orilla.
  function izamal7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8930);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 8930, 'town');
    const busy = [];
    // la plataforma prehispánica: amarilla, con su borde blanco
    const PX = 0, PZ = -.4, PW = 2.2, PD = 1.75, PH = .2;
    b.shape('box', V(PX, T, PZ), V(PW, PH, PD), C(AMARILLO2)); b.shape('box', V(PX, T + PH, PZ), V(PW + .02, .015, PD + .02), C('#fbf8ee'));
    // la rampa de subida al frente
    b.shape('box', V(PX, T, PZ + PD / 2 + .2), V(.5, PH * .5, .4), C('#e6dcc4')); b.shape('box', V(PX, T + PH * .5, PZ + PD / 2 + .1), V(.5, PH * .5, .2), C('#e6dcc4'));
    const Y = T + PH;
    // el atrio de pasto con los arcos alrededor (por tres lados), amarillos con su cornisa blanca
    b.shape('box', V(PX, Y, PZ + .15), V(PW - .3, .006, PD - .6), C('#9ec46a'));
    const ARC = (x0, z0, x1, z1, n) => { arcos(b, x0, z0, x1, z1, n, .2, AMARILLO, true, Y); seg(b, x0, z0, x1, z1, .09, .015, '#fbf8ee', Y + .2); };
    ARC(PX - PW / 2 + .08, PZ - PD / 2 + .3, PX - PW / 2 + .08, PZ + PD / 2 - .08, 9);
    ARC(PX + PW / 2 - .08, PZ - PD / 2 + .3, PX + PW / 2 - .08, PZ + PD / 2 - .08, 9);
    ARC(PX - PW / 2 + .08, PZ + PD / 2 - .08, PX - .3, PZ + PD / 2 - .08, 5); ARC(PX + .3, PZ + PD / 2 - .08, PX + PW / 2 - .08, PZ + PD / 2 - .08, 5);
    // la iglesia al fondo del atrio, mirando al frente, con su espadaña
    const IZ = PZ - .5;
    b.shape('box', V(PX, Y, IZ - .25), V(.44, .3, .7), C(AMARILLO)); b.shape('box', V(PX, Y + .3, IZ - .25), V(.46, .02, .72), C('#fbf8ee'));
    b.shape('box', V(PX, Y, IZ + .1), V(.56, .42, .06), C(AMARILLO));
    b.shape('box', V(PX, Y + .42, IZ + .1), V(.3, .16, .06), C(AMARILLO)); b.shape('box', V(PX, Y + .58, IZ + .1), V(.14, .08, .06), C(AMARILLO));
    for (const [x, y] of [[-.08, .46], [.08, .46], [0, .6]]) b.shape('box', V(PX + x, Y + y, IZ + .132), V(.045, .06, .006), C(OSCURO));
    b.shape('box', V(PX, Y, IZ + .132), V(.12, .2, .006), C('#fbf8ee')); b.shape('box', V(PX, Y, IZ + .135), V(.07, .14, .006), C('#5a3a28'));
    for (const sd of [-1, 1]) b.shape('box', V(PX + sd * .25, Y, IZ + .135), V(.03, .4, .006), C('#fbf8ee'));
    // el convento a un lado
    b.shape('box', V(PX + .55, Y, IZ - .1), V(.5, .2, .4), C(AMARILLO2)); b.shape('box', V(PX + .55, Y + .2, IZ - .1), V(.52, .015, .42), C('#fbf8ee'));
    for (let i = 0; i < 4; i++) b.shape('box', V(PX + .37 + i * .12, Y + .06, IZ + .101), V(.05, .08, .006), C('#5a3a28'));
    busy.push({ x: PX, z: PZ, r: 1.25 });
    // gente en el atrio y en la rampa
    gente(b, r, 16, () => { const x = PX - .8 + r() * 1.6, z = PZ + .1 + r() * .6; return [x, z, PH]; });
    // la plaza de abajo con las calesas amarillas
    b.shape('box', V(PX, T - .004, 1.45), V(2.4, .012, .7), C('#e8dcc0'));
    for (const [x, z, a] of [[-.9, 1.35, 1.57], [-.6, 1.6, 1.57], [.75, 1.4, -1.57], [1.1, 1.62, -1.57]]) { calesa(b, x, z, a, AMARILLO); busy.push({ x, z, r: .12 }); }
    gente(b, r, 20, () => { const x = -1.1 + r() * 2.2, z = 1.1 + r() * .8; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    for (const [x, z] of [[-1.3, 1.05], [1.35, 1.0], [-.2, 1.9], [.35, 1.95]]) { tree(b, x, T, z, 2.2, r, '#4f8a42'); busy.push({ x, z, r: .12 }); }
    // al fondo, el cerro de la pirámide de Kinich Kak Moo, con selva encima
    const KX = -1.55, KZ = -1.4;
    for (let i = 0; i < 3; i++) b.shape('box', V(KX, T + i * .1, KZ), V(.7 - i * .18, .1, .6 - i * .16), C(['#b8a888', '#a89878', '#c4b494'][i]));
    for (let i = 0; i < 5; i++) selva(b, r, KX - .25 + r() * .5, KZ - .2 + r() * .4, T + .3);
    busy.push({ x: KX, z: KZ, r: .45 });
    // casas amarillas y árboles sueltos en la orilla
    grove(b, r, busy, { step: .4, keep: .25, m: .1, test: (x, z) => !inF(x, z, .5), plant: (x, z) => { b.shape('box', V(x, T, z), V(.18, .12, .14), C(r() < .7 ? AMARILLO : '#fbf8ee'), { rot: E(0, Math.atan2(-x, -z), 0) }); b.shape('box', V(x, T + .12, z), V(.19, .012, .15), C('#fbf8ee'), { rot: E(0, Math.atan2(-x, -z), 0) }); busy.push({ x, z, r: .12 }); } });
    orilla(b, r, busy, (x, z) => !inF(x, z, .45) || z > 2.05, { keep: .35, casas: 0 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Paseo de Montejo =====================
  // El Monumento a la Patria manda: la glorieta redonda con el gran muro circular de piedra labrada (la historia de
  // México en relieve), el asta con la bandera y la fuente de la ceiba al centro; de ahí sale el paseo ancho con su
  // camellón de flamboyanes rojos, las calesas y los coches; a los lados, las casonas afrancesadas blancas y
  // pastel con sus columnas, balaustradas y techos de mansarda, con jardín al frente; la gente paseando.
  function montejo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8940);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 8940, 'town');
    const busy = [];
    const MX = 0, MZ = -.1;
    // el paseo que cruza de atrás a enfrente, con su camellón de flamboyanes
    const A = .25, ca = Math.cos(A), sa = Math.sin(A);
    for (const sd of [-1, 1]) {
      const x0 = MX + sa * sd * 2.6, z0 = MZ - ca * sd * 2.6, x1 = MX + sa * sd * .78, z1 = MZ - ca * sd * .78;
      strip(b, x0, z0, x1, z1, .78, '#e6e0d2', T + .001); strip(b, x0, z0, x1, z1, .6, '#8f8a80', T + .003); strip(b, x0, z0, x1, z1, .1, '#8fbf6a', T + .006);
      for (let t = .1; t < .95; t += .2) { const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; if (!inF(x, z, .1)) continue; const o = b.role; b.role = 2.3; b.shape('trunk', V(x, T, z), V(.014, .1, .014), C('#6e5640')); b.shape('oct1', V(x, T + .13, z), V(.12, .045, .11), C(['#e8432e', '#f05a30'][Math.floor(t * 5) % 2]), { sway: .3 }); b.role = o; }
      busyLine(busy, x0, z0, x1, z1, .36);
      // coches y calesas por el paseo
      for (let i = 0; i < 3; i++) { const t = .2 + i * .25, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, side = i % 2 ? 1 : -1; if (!inF(x, z, .2)) continue; const px = x + ca * side * .17, pz = z + sa * side * .17; if (i === 1) calesa(b, px, pz, A + (side > 0 ? 0 : Math.PI), '#2a2a2a'); else carA(b, px, pz, Math.PI / 2 - A, CASAS[i * 3 + 1]); }
    }
    // la glorieta: anillo de calle, prado y el muro circular del Monumento a la Patria
    b.shape('cyl12', V(MX, T - .002, MZ), V(.9, .012, .9), C('#8f8a80')); b.shape('cyl12', V(MX, T + .004, MZ), V(.72, .012, .72), C('#e8e0d0'));
    b.shape('cyl12', V(MX, T + .006, MZ), V(.66, .012, .66), C('#8fbf62'));
    const RM = .42, NM = 22;
    for (let i = 0; i < NM; i++) {
      const a = i / NM * 6.283; if (Math.abs(a - Math.PI / 2) < .2) continue;
      const x = MX + Math.cos(a) * RM, z = MZ + Math.sin(a) * RM;
      b.shape('box', V(x, T, z), V(.13, .3, .09), C(i % 2 ? '#d8c6a4' : '#cfbb98'), { rot: E(0, -a + Math.PI / 2, 0) });
      // los relieves: figuras en la cara de afuera
      for (let k = 0; k < 2; k++) b.shape('box', V(x + Math.cos(a) * .047, T + .06 + k * .11, z + Math.sin(a) * .047), V(.07, .07, .006), C('#b8a480'), { rot: E(0, -a + Math.PI / 2, 0) });
    }
    b.shape('cyl12', V(MX, T + .3, MZ), V(RM + .06, .025, RM + .06), C('#c8b490'));
    b.shape('cyl12', V(MX, T + .3, MZ), V(RM - .06, .03, RM - .06), C('#8fbf62'));
    // el asta con la bandera y la fuente de la ceiba al centro
    b.shape('cyl12', V(MX, T, MZ), V(.12, .05, .12), C('#d8c6a4')); b.shape('cyl12', V(MX, T + .002, MZ), V(.1, .052, .1), C('#7fc4d4'));
    b.shape('cyl6', V(MX, T, MZ), V(.008, .9, .008), C('#d8d8d0'));
    b.shape('box', V(MX + .04, T + .78, MZ), V(.06, .1, .004), C('#2f8a4a'), { sway: .3 }); b.shape('box', V(MX + .1, T + .78, MZ), V(.06, .1, .004), C('#fbfaf6'), { sway: .3 }); b.shape('box', V(MX + .16, T + .78, MZ), V(.06, .1, .004), C('#c8352e'), { sway: .3 });
    gente(b, r, 12, () => { const a = r() * 6.283, d = .58 + r() * .1; return [MX + Math.cos(a) * d, MZ + Math.sin(a) * d]; });
    busy.push({ x: MX, z: MZ, r: .95 });
    // las casonas afrancesadas con su jardín, mirando al paseo
    const casona = (x, z, rot, col) => {
      const R = E(0, rot, 0), c = Math.cos(rot), s = Math.sin(rot), w = .34, d = .26, h = .22;
      b.shape('box', V(x, T, z), V(w + .1, .006, d + .14), C('#8fbf62'), { rot: R });
      b.shape('box', V(x, T, z), V(w, .03, d), C('#d8d0c0'), { rot: R });
      b.shape('box', V(x, T + .03, z), V(w, h, d), C(col), { rot: R });
      b.shape('box', V(x, T + .03 + h, z), V(w + .02, .02, d + .02), C('#fbf8f0'), { rot: R });
      b.shape('frustum4', V(x, T + .05 + h, z), V(w * .95, .1, d * .95), C('#5f6a72'), { rot: R });
      for (let i = 0; i < 4; i++) { const u = -w / 2 + .045 + i * (w - .09) / 3; b.shape('cyl6', V(x + c * u + s * (d / 2 + .02), T + .03, z - s * u + c * (d / 2 + .02)), V(.01, h, .01), C('#fbf8f0')); }
      for (let i = 0; i < 3; i++) { const u = -w / 2 + .07 + i * (w - .14) / 2; for (const y of [.07, .17]) b.shape('box', V(x + c * u + s * (d / 2 + .002), T + y, z - s * u + c * (d / 2 + .002)), V(.04, .06, .004), C('#4a5a68'), { rot: R }); }
      b.shape('box', V(x + s * (d / 2 + .03), T + .03 + h * .55, z + c * (d / 2 + .03)), V(w, .015, .05), C('#fbf8f0'), { rot: R });
      busy.push({ x, z, r: .24 });
    };
    let i = 0;
    for (const [u, sd] of [[-1.5, 1], [-1.5, -1], [1.3, 1], [1.3, -1], [-2.15, 1], [2.0, -1]]) {
      const x = MX + sa * u + ca * sd * .72, z = MZ - ca * u + sa * sd * .72;
      if (!inF(x, z, .22) || hits(busy, x, z, -.05)) continue;
      casona(x, z, Math.atan2(-ca * sd, -sa * sd), ['#fbf8f0', '#f4d8c8', '#e8e0f0', '#f6e8c0', '#d8e8f0', '#f2efe6'][i++ % 6]);
    }
    gente(b, r, 22, () => { const x = -2 + r() * 4, z = -2.2 + r() * 4.4; return hits(busy, x, z, .02) || !inF(x, z, .15) ? null : [x, z]; });
    orilla(b, r, busy, () => true, { keep: .3, casas: 0 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Catedral de Mérida =====================
  // La catedral manda: San Ildefonso, la más antigua de tierra firme, de piedra lisa y severa, con sus dos torres
  // de campanario con cupulín, el gran arco hundido de la fachada con su portada y el escudo, y la cúpula atrás;
  // enfrente la Plaza Grande con sus laureles podados redondos, las «confidentes» blancas (las bancas en S para
  // platicar frente a frente), el kiosko y la gente; a los lados el Palacio de Gobierno con su arcada y las calesas.
  function merida7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8950);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 8950, 'town');
    const busy = [], ST = '#d8ccb4', ST2 = '#c8bca2';
    const CX = 0, CZ = -1.0, W = 1.2, L = 1.1, H = .5;
    // la nave y la cúpula
    b.shape('box', V(CX, T, CZ - .1), V(W * .8, H * .85, L), C(ST)); b.shape('box', V(CX, T + H * .85, CZ - .1), V(W * .82, .03, L + .02), C(ST2));
    b.shape('cyl12', V(CX, T + H * .85, CZ - .35), V(.2, .14, .2), C(ST)); b.shape('ico2', V(CX, T + H * .85 + .14, CZ - .35), V(.2, .2, .2), C('#cfc4ae')); b.shape('cyl12', V(CX, T + H * .85 + .32, CZ - .35), V(.04, .08, .04), C(ST));
    // la fachada: muro alto, el gran arco hundido y la portada
    const FZ = CZ + L / 2 - .05;
    b.shape('box', V(CX, T, FZ), V(W, H, .1), C(ST)); b.shape('box', V(CX, T + H, FZ), V(W + .02, .03, .11), C(ST2));
    b.shape('box', V(CX, T + H + .03, FZ), V(.4, .1, .08), C(ST)); b.shape('box', V(CX, T + H + .13, FZ), V(.2, .06, .08), C(ST));
    b.shape('box', V(CX, T + .08, FZ + .051), V(.42, .38, .006), C('#bfb296')); b.shape('cyl12', V(CX, T + .44, FZ + .052), V(.21, .006, .12), C('#bfb296'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(CX, T, FZ + .056), V(.12, .22, .006), C('#4a3020')); b.shape('box', V(CX, T + .3, FZ + .056), V(.1, .1, .006), C('#a89a80'));
    for (const sd of [-1, 1]) b.shape('box', V(CX + sd * .11, T, FZ + .056), V(.03, .28, .006), C('#e4dac4'));
    // las dos torres con sus campanarios y cupulines
    for (const sd of [-1, 1]) {
      const x = CX + sd * (W / 2 - .02);
      b.shape('box', V(x, T, FZ - .02), V(.2, H + .2, .2), C(ST)); b.shape('box', V(x, T + H + .2, FZ - .02), V(.22, .02, .22), C(ST2));
      b.shape('box', V(x, T + H + .22, FZ - .02), V(.15, .16, .15), C(ST));
      for (const [ox, oz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(x + ox * .076, T + H + .25, FZ - .02 + oz * .076), V(oz ? .06 : .004, .09, ox ? .06 : .004), C(OSCURO));
      b.shape('ico1', V(x, T + H + .4, FZ - .02), V(.07, .07, .07), C('#cfc4ae')); b.shape('box', V(x, T + H + .45, FZ - .02), V(.006, .06, .006), C('#3a3a3a'));
    }
    busy.push({ x: CX, z: CZ, r: .75 });
    // la Plaza Grande: plancha, laureles redondos, confidentes, kiosko y gente
    const PZ = .65;
    b.shape('box', V(CX, T - .004, PZ), V(2.3, .014, 1.6), C('#e8dcc4'));
    for (const [dx, dz] of [[-.75, -.45], [.75, -.45], [-.75, .45], [.75, .45], [-.3, -.55], [.3, -.55], [-.3, .55], [.3, .55]]) { const x = CX + dx, z = PZ + dz; b.shape('trunk', V(x, T, z), V(.016, .07, .016), C('#6e5640')); const o = b.role; b.role = 2.2; b.shape('oct1', V(x, T + .13, z), V(.12, .08, .12), C('#3f7a3e'), { sway: .2 }); b.role = o; busy.push({ x, z, r: .1 }); }
    // confidentes: dos asientos blancos frente a frente, unidos en S
    for (const [dx, dz, a] of [[-.95, 0, 0], [.95, 0, 0], [-.5, -.2, 1.57], [.5, .2, 1.57], [0, -.75, 0], [0, .75, 0]]) { const x = CX + dx, z = PZ + dz, c = Math.cos(a), s = Math.sin(a); for (const sd of [-1, 1]) { b.shape('box', V(x + c * sd * .03, T, z - s * sd * .03), V(.04, .03, .05), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('box', V(x + c * sd * .05, T + .03, z - s * sd * .05 + sd * .02), V(.008, .04, .05), C('#fbfaf6'), { rot: E(0, a, 0) }); } person(b, x + c * .03, z - s * .03, 2); person(b, x - c * .03, z + s * .03, 5); }
    kiosko(b, CX + .1, PZ, .7, '#5f8a7a'); busy.push({ x: CX + .1, z: PZ, r: .22 });
    gente(b, r, 30, () => { const x = CX - 1.05 + r() * 2.1, z = PZ - .75 + r() * 1.5; return hits(busy, x, z, .02) ? null : [x, z]; });
    // el Palacio de Gobierno con su arcada, a la derecha, y el Palacio Municipal con su torre, a la izquierda
    const pal = (x, z, rot, col, torre) => { const R = E(0, rot, 0); b.shape('box', V(x, T, z), V(.9, .3, .3), C(col), { rot: R }); b.shape('box', V(x, T + .3, z), V(.92, .02, .32), C('#fbf8f0'), { rot: R }); arcos(b, x - Math.cos(rot) * .42 - Math.sin(rot) * .16, z + Math.sin(rot) * .42 - Math.cos(rot) * .16, x + Math.cos(rot) * .42 - Math.sin(rot) * .16, z - Math.sin(rot) * .42 - Math.cos(rot) * .16, 7, .14, '#fbf8f0', true); if (torre) { b.shape('box', V(x, T + .3, z), V(.14, .2, .14), C(col)); b.shape('cone4', V(x, T + .5, z), V(.1, .08, .1), C('#c8432e')); } busy.push({ x, z, r: .48 }); };
    pal(CX + 1.65, PZ, Math.PI / 2, '#f0e0b8', false); pal(CX - 1.65, PZ, -Math.PI / 2, '#f4c6a0', true);
    // las calesas esperando y la calle de enfrente
    strip(b, -2, 1.65, 2, 1.65, .3, '#9a9488', T + .003);
    for (const [x, a] of [[-.6, 0], [-.25, 0], [.45, Math.PI]]) calesa(b, x, 1.62, a + Math.PI / 2, '#2a2a2a');
    busyLine(busy, -2, 1.65, 2, 1.65, .18);
    orilla(b, r, busy, (x, z) => z > 1.85 || z < -1.6 || Math.abs(x) > 2.0, { keep: .3, casas: 0 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Celestún =====================
  // Los flamencos mandan: la ría ancha y baja de agua rosada y café, con cientos de flamencos en bandadas (comiendo
  // con el cuello abajo, parados, alguno volando), las lanchas del paseo con los turistas mirándolos, los manglares
  // en las orillas con las garzas y el embarcadero; del otro lado, la barra de arena con palmas y palapas.
  function celestun7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8960);
    const W = cunas(FLOWER7, (x, z) => x - z * .35 < -1.35 ? 'beach' : 'water'), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => ['water', 'water', 'water', 'beach', 'beach', 'water'][k]), 8960, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    // manchas rosadas y cafés del agua baja
    for (const [x, z] of puntos(.3, r)) if (agua(x, z) && r() < .35) b.shape('cyl6', V(x, YW + .002, z), V(.16 + r() * .1, .004, .12 + r() * .08), C(r() < .5 ? '#d8a8a0' : '#b8a080'));
    // las bandadas de flamencos
    for (const [cx, cz, n] of [[.4, -.5, 24], [1.2, .7, 18], [-.2, .9, 13], [.9, -1.6, 10]]) {
      for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * .45, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d * .7; if (!agua(x, z) || !inF(x, z, .05)) continue; flamenco(b, x, YW, z, r() * 6.283, r() < .55); }
      busy.push({ x: cx, z: cz, r: .45 });
    }
    // flamencos volando
    for (let i = 0; i < 5; i++) { const x = -.4 + i * .25, z = -.2 - i * .1, y = T + .45 + i * .03; b.shape('oct1', V(x, y, z), V(.014, .01, .022), C('#f28aa0')); b.shape('box', V(x, y + .004, z), V(.09, .003, .02), C(i % 2 ? '#f28aa0' : '#2a2a2a')); }
    // las lanchas del paseo con turistas
    for (const [x, z, a] of [[-.4, .1, .7], [1.6, -.3, 2.2], [.2, 1.75, -.5]]) if (agua(x, z) && inF(x, z, .15)) { b.shape('box', V(x, YW, z), V(.08, .03, .24), C('#fbf6ec'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .03, z), V(.075, .005, .2), C('#2fa3d9'), { rot: E(0, a, 0) }); for (let k = 0; k < 4; k++) person(b, x + Math.sin(a) * (k - 1.5) * .045, z + Math.cos(a) * (k - 1.5) * .045, k + 1, YW - T + .01); }
    // los manglares de la orilla con las garzas
    for (const [x, z] of puntos(.2, r)) { if (!agua(x, z) || !inF(x, z, .06) || hits(busy, x, z, .05)) continue; const borde = Math.hypot(x, z) > 2.0 || junto(at, x, z, 'beach', .25); if (!borde || r() < .5) continue; mangrove(b, x, YW, z, 1.3 + r() * .4, r); if (r() < .25) { b.shape('oct1', V(x + .05, YW + .14, z), V(.012, .014, .02), C('#fbfaf6')); } busy.push({ x, z, r: .1 }); }
    // el embarcadero y la barra de arena con palmas y palapas
    const ex = -1.3, ez = .4; b.shape('box', V(ex + .25, YB + .02, ez), V(.5, .015, .1), C('#a88158'), { rot: E(0, -.3, 0) }); for (let k = 0; k < 4; k++) person(b, ex - .05 + k * .05, ez + .12, k, YB - T);
    for (const [x, z] of puntos(.3, r)) { if (agua(x, z) || hits(busy, x, z) || r() < .45) continue; if (r() < .25) palapa(b, x, YB, z, 2.2); else palm(b, x, YB, z, 1.2, r); busy.push({ x, z, r: .12 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Las Coloradas =====================
  // Las charcas rosas mandan (rehecha 1 dic): grandes lagunas de sal de formas sueltas en rosa fuerte, rosa chicle
  // y rosa pálido, separadas por bordos naturales de costra blanca; el camino blanco que las cruza con la camioneta
  // de la salinera; el mirador de madera con la gente tomando fotos; los flamencos en una de las charcas; a la
  // derecha, los cerros de sal y la banda; atrás, la duna con palmas y el mar.
  function coloradas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8970);
    const W = cunas(FLOWER7, (x, z) => z < -1.55 + x * .1 ? 'sea' : 'beach'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, k => ['beach', 'beach', 'water', 'beach', 'beach', 'beach'][k], W.piso), 8970, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    // las charcas: cada una, manchones de elipses; primero la costra blanca de todas y encima el rosa
    const POZAS = [
      [[-1.1, -.55, .55, .42], [-.65, -.35, .45, .4], [-1.3, -.15, .35, .3]],
      [[.05, -.7, .5, .35], [.55, -.6, .45, .32]],
      [[-.85, .55, .5, .45], [-.35, .75, .45, .4], [-1.25, .95, .35, .3]],
      [[.35, .3, .45, .38], [.75, .55, .35, .3]],
      [[-.25, 1.6, .5, .35], [.3, 1.75, .35, .3]],
      [[1.3, -.35, .4, .35]],
    ];
    const ROSA = ['#ee5e92', '#f487b2', '#f9b6cf', '#e9487f', '#f6a0c2', '#f3cddc'];
    const pozaOk = ([x, z, rx]) => inF(x, z, rx * .5) && !mar(x, z);
    POZAS.forEach(P => P.filter(pozaOk).forEach(([x, z, rx, rz]) => { b.shape('cyl12', V(x, YB - .012, z), V(rx, .02, rz), C('#f6f2ea'), { rot: E(0, x * 3, 0) }); busy.push({ x, z, r: Math.min(rx, rz) }); }));
    POZAS.forEach((P, i) => P.filter(pozaOk).forEach(([x, z, rx, rz]) => { b.shape('cyl12', V(x, YB - .009, z), V(rx * .86, .02, rz * .84), C(ROSA[i]), { rot: E(0, x * 3, 0) }); b.shape('cyl12', V(x + .04, YB - .008, z - .03), V(rx * .5, .02, rz * .45), C(ROSA[i]).lerp(C('#ffffff'), .18), { rot: E(0, x * 3, 0) }); }));
    // cristales de sal en las orillas de las charcas
    for (let i = 0; i < 40; i++) { const P = POZAS[i % POZAS.length][0]; const a = r() * 6.283, x = P[0] + Math.cos(a) * P[2] * .9, z = P[1] + Math.sin(a) * P[3] * .9; if (inF(x, z, .05) && !mar(x, z)) b.shape('ico0', V(x, YB, z), V(.02, .012, .02), C('#ffffff')); }
    // el camino blanco que cruza, con la camioneta de la salinera
    const R0 = [-2.0, 1.3], R1 = [1.9, -.1];
    strip(b, R0[0], R0[1], R1[0], R1[1], .18, '#efe9dc', YB + .002);
    { const t = .58, x = R0[0] + (R1[0] - R0[0]) * t, z = R0[1] + (R1[1] - R0[1]) * t, a = Math.atan2(R1[0] - R0[0], R1[1] - R0[1]); b.shape('box', V(x, YB + .01, z), V(.07, .06, .14), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.sin(a) * .035, YB + .07, z + Math.cos(a) * .035), V(.065, .035, .05), C('#cfe0ea'), { rot: E(0, a, 0) }); }
    busyLine(busy, R0[0], R0[1], R1[0], R1[1], .1);
    // el mirador de madera con la gente tomando fotos
    const MX = -.15, MZ = .15;
    for (const [dx, dz] of [[-.13, -.09], [.13, -.09], [-.13, .09], [.13, .09]]) b.shape('box', V(MX + dx, YB, MZ + dz), V(.015, .14, .015), C('#7a5a3a'));
    b.shape('box', V(MX, YB + .14, MZ), V(.32, .02, .24), C('#a88158'));
    for (const sd of [-1, 1]) b.shape('box', V(MX, YB + .16, MZ + sd * .115), V(.32, .04, .008), C('#8a6a48'));
    for (let i = 0; i < 5; i++) b.shape('box', V(MX + .16 + i * .035, YB + i * .028, MZ), V(.04, .012, .1), C('#a88158'));
    for (let i = 0; i < 5; i++) person(b, MX - .1 + i * .05, MZ + (i % 2 ? .06 : -.05), i, YB - T + .16);
    busy.push({ x: MX, z: MZ, r: .22 });
    // flamencos en la charca de enfrente
    for (let i = 0; i < 12; i++) { const P = POZAS[4][i % 2], a = r() * 6.283, d = Math.sqrt(r()) * .7, x = P[0] + Math.cos(a) * P[2] * d, z = P[1] + Math.sin(a) * P[3] * d; if (inF(x, z, .05)) flamenco(b, x, YB - .006, z, r() * 6.283, r() < .5); }
    // la salinera: los cerros de sal y la banda, a la derecha
    const SX = 1.6, SZ = .9;
    for (const [dx, dz, s] of [[0, 0, 1], [.25, .35, .8], [-.35, .3, .65]]) { b.shape('cone8', V(SX + dx, YB, SZ + dz), V(.28 * s, .32 * s, .24 * s), C('#fbfbf8')); b.shape('cone8', V(SX + dx + .03, YB, SZ + dz + .02), V(.25 * s, .27 * s, .21 * s), C('#ecece6')); }
    bar(b, V(SX - .45, YB + .02, SZ - .2), V(SX - .05, YB + .28, SZ), .02, '#5a5a5a');
    for (let k = 0; k < 3; k++) { const x = SX - .35 + k * .15, z = SZ + .5; person(b, x, z, k + 1, YB - T); bar(b, V(x + .015, YB + .05, z), V(x + .05, YB + .01, z + .03), .003, '#8a6a48'); }
    busy.push({ x: SX, z: SZ, r: .5 });
    // la duna con palmas, el mar con espuma y una lancha
    for (const [x, z] of puntos(.26, r)) { if (mar(x, z) || hits(busy, x, z) || z > -1.0 || r() < .55) continue; palm(b, x, YB, z, 1.2, r); busy.push({ x, z, r: .1 }); }
    for (const [x, z] of puntos(.16, r)) if (mar(x, z) && junto(at, x, z, 'beach', .16) && r() < .6) foam(b, x, YW + .004, z, .08 + r() * .05, r() * 6.28);
    if (mar(-.3, -2.1)) boat(b, -.3, YW + .012, -2.1, 1.2, '#2fa3d9');
    g.add(mesh(b));
    return g;
  }

  // ===================== Muelle de Progreso =====================
  // El muelle manda: el muelle larguísimo de concreto (el más largo de México) que sale de la playa y se pierde mar
  // adentro sobre sus pilotes, con los camiones y la gente asomada, y el barco al final; en tierra, el faro blanco
  // con su linterna, el malecón con las palapas, la arena con sombrillas y bañistas y los puestos de coco.
  function progreso7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8980);
    const W = cunas(FLOWER7, (x, z) => z < -.55 + x * .08 ? 'sea' : z < .25 ? 'beach' : 'town'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, k => ['town', 'town', 'town', 'beach', 'beach', 'beach'][k], W.piso), 8980, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    // el muelle: de la playa hacia atrás (al norte), sobre pilotes, hasta salir de la pieza
    const MX = .35, Z0 = .1, Z1 = -2.55;
    b.shape('box', V(MX, T + .05, (Z0 + Z1) / 2), V(.2, .025, Z0 - Z1), C('#d8d4cc'));
    for (const sd of [-1, 1]) b.shape('box', V(MX + sd * .095, T + .075, (Z0 + Z1) / 2), V(.008, .025, Z0 - Z1), C('#f2efe6'));
    for (let z = Z0 - .15; z > Z1; z -= .2) for (const sd of [-1, 1]) b.shape('cyl6', V(MX + sd * .08, YW - .02, z), V(.014, T + .07 - YW, .014), C('#b8b4aa'));
    for (let k = 0; k < 2; k++) { const z = -.6 - k * 1.1; b.shape('box', V(MX + .03, T + .075, z), V(.06, .05, .12), C(['#c8432e', '#2f6fb0'][k])); b.shape('box', V(MX + .03, T + .125, z + .035), V(.055, .035, .04), C('#dfe8ec')); }
    for (let i = 0; i < 10; i++) { const z = Z0 - .1 - r() * 2.3; person(b, MX + (i % 2 ? .07 : -.07), z, i, .075); }
    // el barco al final del muelle
    if (mar(MX - .4, -2.1)) { b.shape('box', V(MX - .35, YW - .01, -2.05), V(.2, .1, .7), C('#2f4f6a')); b.shape('box', V(MX - .35, YW + .09, -1.95), V(.16, .1, .3), C('#fbfaf6')); b.shape('cyl6', V(MX - .35, YW + .19, -1.95), V(.03, .1, .03), C('#c8432e')); }
    busyLine(busy, MX, Z0, MX, Z1, .16);
    // el faro blanco y su linterna, con la casa del farero
    const FX = -1.25, FZ = .9;
    b.shape('cyl12', V(FX, T, FZ), V(.1, .85, .1), C('#fbfaf6')); for (let k = 0; k < 3; k++) b.shape('cyl12', V(FX, T + .2 + k * .22, FZ), V(.103, .04, .103), C('#c8352e'));
    b.shape('cyl12', V(FX, T + .85, FZ), V(.14, .02, .14), C('#3a3a3a')); b.shape('cyl12', V(FX, T + .87, FZ), V(.07, .08, .07), C('#f6e8a0')); b.shape('cone8', V(FX, T + .95, FZ), V(.09, .07, .09), C('#c8352e'));
    b.shape('box', V(FX + .25, T, FZ + .1), V(.3, .16, .22), C('#fbfaf6')); b.shape('box', V(FX + .25, T + .16, FZ + .1), V(.32, .015, .24), C('#c8352e'));
    busy.push({ x: FX, z: FZ, r: .2 }, { x: FX + .25, z: FZ + .1, r: .2 });
    // el malecón con palapas, la arena con sombrillas y bañistas
    strip(b, -2.2, .3, 2.2, .3, .16, '#e6e0d2', T + .003);
    for (const [x, z] of puntos(.2, r)) {
      const t = at(x, z); if (hits(busy, x, z)) continue;
      if (t === 'sea') { if (junto(at, x, z, 'beach', .15) && r() < .5) foam(b, x, YW + .004, z, .08, r() * 6.28); else if (junto(at, x, z, 'beach', .35) && r() < .15) person(b, x, z, Math.floor(r() * 6), YW - T); continue; }
      if (t === 'beach') { if (r() < .2) sombrilla(b, x, z, Math.floor(r() * 6)); else if (r() < .15) person(b, x, z, Math.floor(r() * 6), YB - T); continue; }
    }
    for (let i = 0; i < 5; i++) { const x = -1.9 + i * .55; if (Math.abs(x - MX) < .3) continue; palapa(b, x, T, .45, 2.6); for (const sd of [-1, 1]) person(b, x + sd * .07, .5, i + sd + 2); busy.push({ x, z: .45, r: .15 }); }
    // puestos de coco y la calle con casitas sueltas
    for (let k = 0; k < 3; k++) { const x = -.5 + k * .35, z = .75; stall(b, x, z, 0, HAMACA[k]); for (let j = 0; j < 3; j++) b.shape('ico0', V(x - .03 + j * .03, T + .06, z + .05), V(.016, .016, .016), C('#6a8a3a')); busy.push({ x, z, r: .1 }); }
    gente(b, r, 14, () => { const x = -2 + r() * 4, z = .2 + r() * .9; return hits(busy, x, z, .02) || !inF(x, z, .15) ? null : [x, z]; });
    grove(b, r, busy, { step: .34, keep: .35, m: .06, test: (x, z) => at(x, z) === 'town' && z > 1.05, plant: (x, z) => { if (r() < .45) { b.shape('box', V(x, T, z), V(.18, .12, .14), C(CASAS[Math.floor(r() * 9)]), { rot: E(0, Math.atan2(-x, -z), 0) }); b.shape('box', V(x, T + .12, z), V(.19, .012, .15), C('#fbf8ee'), { rot: E(0, Math.atan2(-x, -z), 0) }); } else palm(b, x, T, z, 1.3, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Valladolid =====================
  // El convento manda: San Bernardino de Siena en Sisal, una fortaleza franciscana de piedra con su espadaña alta y
  // almenada, la capilla abierta con arcos a un lado y el atrio enorme de pasto con sus árboles; enfrente, la Calzada
  // de los Frailes, la calle empedrada con sus casas de colores fuerte y faroles que viene del centro, con gente y
  // una calesa; el cenote del convento en la huerta; selva baja y casitas sueltas en la orilla.
  function valladolid7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8990);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 8990, byMid((x, z) => x < -.4 && z < -.3 ? 'grass' : 'town'));
    const busy = [], ST = '#d8c8a8', ST2 = '#c4b490';
    // el atrio de pasto con su barda almenada
    const AX = -.55, AZ = -.75;
    b.shape('box', V(AX, T - .002, AZ), V(1.6, .008, 1.3), C('#9ec46a'));
    for (const [x0, z0, x1, z1] of [[AX - .8, AZ - .65, AX - .8, AZ + .65], [AX - .8, AZ + .65, AX - .15, AZ + .65], [AX + .15, AZ + .65, AX + .8, AZ + .65]]) { seg(b, x0, z0, x1, z1, .05, .08, ST); const L = Math.hypot(x1 - x0, z1 - z0); for (let i = 0; i <= L / .1; i++) b.shape('cone4', V(x0 + (x1 - x0) * i / (L / .1), T + .08, z0 + (z1 - z0) * i / (L / .1)), V(.02, .04, .02), C(ST)); }
    // la iglesia-fortaleza al fondo del atrio, con la espadaña sobre la fachada
    const IX = AX, IZ = AZ - .3;
    b.shape('box', V(IX, T, IZ - .25), V(.48, .34, .9), C(ST)); b.shape('box', V(IX, T + .34, IZ - .25), V(.5, .02, .92), C(ST2));
    for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) b.shape('box', V(IX + sd * .25, T, IZ - .6 + i * .22), V(.04, .3, .06), C(ST2));
    const FZ = IZ + .2;
    b.shape('box', V(IX, T, FZ), V(.56, .44, .08), C(ST));
    b.shape('box', V(IX, T + .44, FZ), V(.4, .18, .08), C(ST)); b.shape('box', V(IX, T + .62, FZ), V(.22, .12, .08), C(ST));
    for (let i = 0; i < 5; i++) b.shape('cone4', V(IX - .18 + i * .09, T + .62, FZ), V(.025, .05, .025), C(ST2));
    for (const [x, y] of [[-.1, .5], [.1, .5], [0, .66]]) { b.shape('box', V(IX + x, T + y, FZ + .042), V(.06, .08, .006), C(OSCURO)); b.shape('cyl12', V(IX + x, T + y + .02, FZ + .02), V(.018, .03, .018), C('#a07a40')); }
    b.shape('box', V(IX, T, FZ + .042), V(.13, .22, .006), C('#4a3020')); b.shape('box', V(IX, T + .26, FZ + .042), V(.06, .06, .006), C(OSCURO));
    // la capilla abierta con sus arcos, a la derecha
    arcos(b, IX + .35, FZ + .02, IX + .75, FZ + .02, 3, .26, ST, true);
    b.shape('box', V(IX + .55, T, FZ - .15), V(.42, .3, .26), C(ST)); b.shape('box', V(IX + .55, T + .3, FZ - .08), V(.44, .02, .4), C(ST2));
    busy.push({ x: IX, z: IZ - .1, r: .6 }, { x: IX + .55, z: FZ - .1, r: .28 });
    for (const [x, z] of [[AX - .55, AZ + .35], [AX + .5, AZ + .4], [AX - .6, AZ - .3]]) { tree(b, x, T, z, 2.4, r, '#4f8a42'); busy.push({ x, z, r: .13 }); }
    gente(b, r, 12, () => { const x = AX - .6 + r() * 1.2, z = AZ + .05 + r() * .5; return hits(busy, x, z, .02) ? null : [x, z]; });
    // el cenote del convento en la huerta, con su noria
    cenoteChico(b, r, -1.65, .2, .22); b.shape('box', V(-1.65, T, .5), V(.1, .18, .03), C(ST)); busy.push({ x: -1.65, z: .25, r: .35 });
    // la Calzada de los Frailes: de la esquina de enfrente-derecha al atrio, con casas de colores y faroles
    const C0 = [1.95, 1.4], C1 = [-.35, .1], L = Math.hypot(C1[0] - C0[0], C1[1] - C0[1]), ux = (C1[0] - C0[0]) / L, uz = (C1[1] - C0[1]) / L, nx = -uz, nz = ux;
    strip(b, C0[0], C0[1], C1[0], C1[1], .4, '#d8cfbf', T + .001); strip(b, C0[0], C0[1], C1[0], C1[1], .26, '#9a8f80', T + .003);
    busyLine(busy, C0[0], C0[1], C1[0], C1[1], .22);
    let k = 0;
    for (let t = .12; t < L - .15; t += .27) for (const sd of [-1, 1]) {
      const x = C0[0] + ux * t + nx * sd * .32, z = C0[1] + uz * t + nz * sd * .32;
      if (!inF(x, z, .18) || hits(busy, x, z, -.04)) continue;
      const rot = Math.atan2(-nx * sd, -nz * sd), h = .16 + r() * .05, R = E(0, rot, 0);
      b.shape('box', V(x, T, z), V(.24, h, .18), C(CASAS[k++ % 9]), { rot: R }); b.shape('box', V(x, T + h, z), V(.25, .015, .19), C('#fbf8ee'), { rot: R });
      b.shape('box', V(x - nx * sd * .091, T, z - nz * sd * .091), V(.05, .11, .004), C('#5a3a28'), { rot: R });
      b.shape('box', V(x - nx * sd * .091 + ux * .07, T + .05, z - nz * sd * .091 + uz * .07), V(.04, .06, .004), C('#3a4a5a'), { rot: R });
      if (t % .54 < .27) streetLamp(b, x - nx * sd * .14, T, z - nz * sd * .14);
      busy.push({ x, z, r: .15 });
    }
    for (let i = 0; i < 12; i++) { const t = r() * L; person(b, C0[0] + ux * t + nx * (r() - .5) * .3, C0[1] + uz * t + nz * (r() - .5) * .3, i); }
    calesa(b, C0[0] + ux * .9, C0[1] + uz * .9, Math.atan2(ux, uz), '#2a2a2a');
    orilla(b, r, busy, (x, z) => !inF(x, z, .5), { keep: .35, casas: .15 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Ek Balam =====================
  // La Acrópolis manda: el basamento enorme y ancho de muchos cuerpos, con su escalinata central y, a media altura,
  // la gran boca del monstruo de la tierra en estuco blanco (los colmillos, los ojos y las figuras aladas a los
  // lados), con el techo de palma que la protege; enfrente la plaza con las Gemelas y el juego de pelota, y la
  // entrada por el arco maya de bóveda falsa; la selva alrededor.
  function ekbalam7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9000);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => ['jungle', 'jungle', 'jungle', 'grass', 'jungle', 'jungle'][k]), 9000, byMid((x, z) => Math.hypot(x, z - .2) < 1.9 ? 'grass' : 'jungle'));
    const busy = [];
    // la Acrópolis: ancha y alta
    const AX = 0, AZ = -.95, N = 6, W0 = 2.6, D0 = 1.0, DH = .12;
    for (let i = 0; i < N; i++) { const w = W0 - i * .2, d = D0 - i * .1; b.shape('box', V(AX, T + i * DH, AZ - i * .02), V(w, DH * .8, d), C(PIEDRA[i % 4])); b.shape('box', V(AX, T + i * DH + DH * .8, AZ - i * .02), V(w - .04, DH * .2, d - .04), C(PATINA)); }
    const TOP = T + N * DH;
    escalera(b, AX, AZ, 0, .42, T, TOP, D0 / 2 + .4, D0 / 2 - .4, 22, '#ddd2b6', PIEDRA[2]);
    // la boca del monstruo de la tierra, a media altura, a la izquierda de la escalinata, con su techo de palma
    const BX = AX - .55, BY = T + 3 * DH, BZ = AZ + D0 / 2 - .3 * .1 - .02;
    b.shape('box', V(BX, BY, BZ), V(.48, .3, .05), C('#f2ede0'));
    b.shape('box', V(BX, BY + .03, BZ + .026), V(.16, .18, .006), C(OSCURO));
    for (let i = 0; i < 6; i++) { b.shape('cone4', V(BX - .07 + i * .028, BY + .21, BZ + .03), V(.012, .03, .008), C('#fbfaf6'), { rot: E(Math.PI, 0, 0) }); b.shape('cone4', V(BX - .07 + i * .028, BY + .03, BZ + .03), V(.012, .03, .008), C('#fbfaf6')); }
    for (const sd of [-1, 1]) { b.shape('oct1', V(BX + sd * .1, BY + .25, BZ + .03), V(.03, .02, .01), C('#e8e0cc')); b.shape('oct1', V(BX + sd * .1, BY + .25, BZ + .04), V(.012, .012, .006), C(OSCURO)); b.shape('box', V(BX + sd * .2, BY + .08, BZ + .03), V(.04, .14, .006), C('#e4dccc')); b.shape('box', V(BX + sd * .24, BY + .16, BZ + .03), V(.05, .03, .006), C('#d8cfb8'), { rot: E(0, 0, sd * .5) }); }
    for (const sd of [-1, 1]) b.shape('box', V(BX + sd * .27, BY, BZ + .1), V(.012, .38, .012), C('#7a5a3a'));
    b.gable(BX, BY + .38, BZ + .02, .66, .3, .08, C('#c8a458'), 0);
    // visitantes en la escalinata y arriba
    for (let i = 0; i < 6; i++) { const f = .08 + i * .15; person(b, AX + (i % 2 ? .12 : -.12), AZ + D0 / 2 + .4 - f * .8, i, f * (TOP - T) + .004); }
    for (let i = 0; i < 4; i++) person(b, AX - .4 + i * .25, AZ - .3, i + 2, TOP - T);
    busy.push({ x: AX, z: AZ, r: 1.3 }, { x: AX - .9, z: AZ, r: .5 }, { x: AX + .9, z: AZ, r: .5 });
    // las Gemelas y el juego de pelota en la plaza
    for (const sd of [-1, 1]) { const x = sd * .95, z = .55; for (let i = 0; i < 3; i++) b.shape('box', V(x, T + i * .09, z), V(.42 - i * .1, .09, .36 - i * .08), C(PIEDRA[(i + 2) % 4])); busy.push({ x, z, r: .28 }); }
    for (const sd of [-1, 1]) b.shape('box', V(sd * .14, T, .45), V(.1, .1, .4), C(PIEDRA[sd > 0 ? 0 : 1]), { rot: E(0, 0, sd * -.2) });
    busy.push({ x: 0, z: .45, r: .2 });
    // el arco de entrada: bóveda falsa (dos muros que se cierran hacia arriba) al frente
    const GX = .25, GZ = 1.75;
    for (const sd of [-1, 1]) { b.shape('box', V(GX + sd * .2, T, GZ), V(.2, .2, .16), C(PIEDRA[0])); b.shape('box', V(GX + sd * .11, T + .2, GZ), V(.14, .1, .16), C(PIEDRA[1]), { rot: E(0, 0, sd * .4) }); }
    b.shape('box', V(GX, T + .28, GZ), V(.5, .06, .17), C(PIEDRA[2]));
    for (const sd of [-1, 1]) seg(b, GX + sd * .3, GZ, GX + sd * .85, GZ + .15, .06, .07, PIEDRA[3]);
    busy.push({ x: GX, z: GZ, r: .35 });
    gente(b, r, 22, () => { const x = -1.6 + r() * 3.2, z = -.2 + r() * 2; return hits(busy, x, z, .02) || Math.hypot(x, z - .2) > 1.85 ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.hypot(x, z - .2) > 1.9, { keep: .5, casas: 0 });
    g.add(mesh(b));
    return g;
  }

  // ===================== El Caracol =====================
  // El observatorio manda: la torre redonda sobre su doble plataforma rectangular (de esquinas cortadas), con sus
  // escalinatas, la cúpula cuarteada con las ventanitas alineadas con Venus y el sol, y los astrónomos de piedra;
  // alrededor, la plaza de pasto con los visitantes, la Casa Colorada y las Monjas a lo lejos; la selva suelta.
  function caracol7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9010);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => ['jungle', 'grass', 'jungle', 'grass', 'jungle', 'grass'][k]), 9010, byMid((x, z) => Math.hypot(x, z) < 1.95 ? 'grass' : 'jungle'));
    const busy = [];
    const OX = 0, OZ = -.2;
    // la plataforma de abajo, ancha, y la de arriba
    b.shape('box', V(OX, T, OZ), V(1.6, .14, 1.3), C(PIEDRA[0])); b.shape('box', V(OX, T + .12, OZ), V(1.62, .03, 1.32), C(PATINA));
    escalera(b, OX, OZ, 0, .5, T, T + .14, .95, .65, 5);
    b.shape('box', V(OX, T + .15, OZ - .1), V(1.0, .14, .85), C(PIEDRA[2])); b.shape('box', V(OX, T + .27, OZ - .1), V(1.02, .03, .87), C(PATINA));
    escalera(b, OX, OZ - .1, 0, .3, T + .15, T + .29, .7, .42, 5);
    // la torre redonda con su cornisa, sus ventanitas y la cúpula cuarteada
    const TY = T + .29;
    b.shape('cyl12', V(OX, TY, OZ - .1), V(.36, .04, .36), C(PIEDRA[1]));
    b.shape('cyl12', V(OX, TY + .04, OZ - .1), V(.3, .3, .3), C(PIEDRA[3])); b.shape('cyl12', V(OX, TY + .26, OZ - .1), V(.315, .035, .315), C(PATINA));
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + .785; b.shape('box', V(OX + Math.cos(a) * .3, TY + .04, OZ - .1 + Math.sin(a) * .3), V(.004, .12, .07), C(OSCURO), { rot: E(0, -a, 0) }); }
    b.shape('cyl12', V(OX, TY + .3, OZ - .1), V(.2, .1, .2), C(PIEDRA[0]));
    b.shape('ico1', V(OX - .02, TY + .38, OZ - .1), V(.17, .13, .17), C('#c8bc9e'));
    b.shape('box', V(OX + .06, TY + .38, OZ - .1), V(.1, .12, .14), C('#a89e88'), { rot: E(0, .5, .3) });
    for (let i = 0; i < 3; i++) b.shape('box', V(OX - .08 + i * .08, TY + .44, OZ + .02), V(.03, .04, .006), C(OSCURO));
    for (const sd of [-1, 1]) { const x = OX + sd * .45, z = OZ + .35; b.shape('box', V(x, T + .15, z), V(.1, .06, .08), C(PIEDRA[1])); }
    busy.push({ x: OX, z: OZ, r: 1.05 });
    for (let i = 0; i < 6; i++) { const a = r() * 6.283; person(b, OX + Math.cos(a) * .55, OZ - .1 + Math.sin(a) * .4, i, .29); }
    for (let i = 0; i < 3; i++) person(b, OX + (i - 1) * .12, OZ + .7 - i * .08, i, .02 + i * .05);
    // la Casa Colorada y las Monjas a los lados
    const casaMaya = (x, z, w, d, col, rot) => { const R = E(0, rot, 0); b.shape('box', V(x, T, z), V(w, .14, d), C(PIEDRA[1]), { rot: R }); b.shape('box', V(x, T + .14, z), V(w * .7, .14, d * .55), C(col), { rot: R }); b.shape('box', V(x, T + .28, z), V(w * .72, .03, d * .58), C(PATINA), { rot: R }); b.shape('box', V(x, T + .31, z), V(w * .3, .08, .02), C(col), { rot: R }); for (let i = 0; i < 3; i++) { const u = -w * .22 + i * w * .22; b.shape('box', V(x + Math.cos(rot) * u + Math.sin(rot) * d * .28, T + .14, z - Math.sin(rot) * u + Math.cos(rot) * d * .28), V(.05, .09, .006), C(OSCURO), { rot: R }); } busy.push({ x, z, r: Math.max(w, d) * .55 }); };
    casaMaya(-1.45, -.95, .65, .5, '#c8a08a', .3); casaMaya(1.5, -1.0, .8, .55, PIEDRA[0], -.25);
    gente(b, r, 26, () => { const x = -1.8 + r() * 3.6, z = -1.4 + r() * 3.2; return hits(busy, x, z, .02) || Math.hypot(x, z) > 1.85 ? null : [x, z]; });
    // árboles de sombra sueltos en el pasto y la selva en las orillas
    for (const [x, z] of [[-1.0, .9], [1.1, .8], [.3, 1.5]]) { tree(b, x, T, z, 2.6, r, '#4f8a42'); busy.push({ x, z, r: .15 }); }
    orilla(b, r, busy, (x, z) => Math.hypot(x, z) > 1.95, { keep: .5, casas: 0 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Dzibilchaltún =====================
  // El Templo de las Siete Muñecas manda: el templo cuadrado sobre su basamento, con su torrecita al centro del
  // techo y las puertas por los cuatro lados (en el equinoccio el sol sale justo por la puerta), al final del sacbé
  // blanco y ancho que cruza la pieza; del otro lado del sacbé, el cenote Xlacah abierto y redondo con sus nenúfares
  // y los nadadores; la capilla abierta franciscana de piedra entre las ruinas; la selva suelta.
  function dzibilchaltun7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9020);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => ['jungle', 'jungle', 'water', 'jungle', 'jungle', 'grass'][k]), 9020, byMid((x, z) => Math.hypot(x + 1.05, z - 1.0) < .85 ? 'water' : Math.abs(z - x * .45) < .55 || Math.hypot(x - .9, z + .6) < .8 ? 'grass' : 'jungle'));
    const busy = [];
    // el sacbé ancho y blanco que cruza de poniente a oriente
    const S0 = [-2.3, -.55], S1 = [.35, -.05];
    strip(b, S0[0], S0[1], S1[0], S1[1], .44, '#eee8d8', T + .004); strip(b, S0[0], S0[1], S1[0], S1[1], .5, '#d8ceb6', T + .002);
    busyLine(busy, S0[0], S0[1], S1[0], S1[1], .25);
    // el Templo de las Siete Muñecas al final, sobre su basamento escalonado
    const TX = .95, TZ = -.55;
    for (let i = 0; i < 3; i++) { const s = 1.0 - i * .18; b.shape('box', V(TX, T + i * .12, TZ), V(s, .12, s), C(PIEDRA[i % 4])); b.shape('box', V(TX, T + i * .12 + .1, TZ), V(s + .02, .02, s + .02), C(PATINA)); }
    for (let k = 0; k < 4; k++) escalera(b, TX, TZ, k * Math.PI / 2, .26, T, T + .36, .72, .32, 8);
    const Y = T + .36;
    b.shape('box', V(TX, Y, TZ), V(.42, .2, .42), C(PIEDRA[0])); b.shape('box', V(TX, Y + .2, TZ), V(.46, .04, .46), C(PATINA));
    for (const [fx, fz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { b.shape('box', V(TX + fx * .211, Y, TZ + fz * .211), V(fz ? .09 : .006, .13, fx ? .09 : .006), C(OSCURO)); for (const sd of [-1, 1]) b.shape('box', V(TX + fx * .212 + fz * sd * .13, Y + .1, TZ + fz * .212 + fx * sd * .13), V(fz ? .05 : .006, .05, fx ? .05 : .006), C('#b8aa8c')); }
    b.shape('box', V(TX, Y + .24, TZ), V(.18, .16, .18), C(PIEDRA[1])); b.shape('box', V(TX, Y + .4, TZ), V(.2, .025, .2), C(PATINA));
    busy.push({ x: TX, z: TZ, r: .75 });
    for (let i = 0; i < 5; i++) person(b, TX - .5 - i * .13, TZ + .1 + i * .02, i);
    // el cenote Xlacah con nenúfares y nadadores
    const CX = -1.05, CZ = 1.0, CR = .6;
    b.shape('cyl12', V(CX, T - .004, CZ), V(CR + .08, .016, CR * .8 + .08), C('#c4b494'));
    b.shape('cyl12', V(CX, T, CZ), V(CR, .016, CR * .8), C('#2f8f86')); b.shape('cyl12', V(CX + .1, T + .002, CZ - .05), V(CR * .55, .016, CR * .45), C('#3fb8b0'));
    for (let i = 0; i < 22; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * CR * .9, x = CX + Math.cos(a) * d, z = CZ + Math.sin(a) * d * .8; b.shape('cyl12', V(x, T + .016, z), V(.03, .003, .03), C('#4f9a4a')); if (r() < .25) b.shape('oct1', V(x, T + .02, z), V(.01, .008, .01), C(r() < .5 ? '#fbfaf6' : '#f4b8c8')); }
    for (let i = 0; i < 6; i++) { const x = CX - .2 + r() * .4, z = CZ - .2 + r() * .3; b.shape('oct1', V(x, T + .018, z), V(.012, .012, .012), C('#c9926a')); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; b.shape('ico0', V(CX + Math.cos(a) * (CR + .05), T, CZ + Math.sin(a) * (CR * .8 + .05)), V(.05, .035, .04), C(PIEDRA[i % 4]), { rot: E(0, -a, 0) }); }
    gente(b, r, 8, () => { const a = r() * 6.283; return [CX + Math.cos(a) * (CR + .14), CZ + Math.sin(a) * (CR * .8 + .14)]; });
    busy.push({ x: CX, z: CZ, r: CR + .15 });
    // la capilla abierta franciscana: un arco grande con su bóveda, entre las ruinas
    const KX = -.75, KZ = -1.25;
    b.shape('box', V(KX, T, KZ - .1), V(.4, .32, .26), C('#c8bca0'));
    b.shape('box', V(KX, T, KZ + .04), V(.4, .32, .04), C('#d2c6aa')); b.shape('box', V(KX, T, KZ + .065), V(.18, .24, .006), C(OSCURO));
    b.shape('box', V(KX, T + .32, KZ - .03), V(.42, .03, .3), C(PATINA)); b.shape('box', V(KX, T + .35, KZ + .04), V(.12, .08, .03), C('#d2c6aa'));
    busy.push({ x: KX, z: KZ, r: .3 });
    for (let i = 0; i < 4; i++) { const x = .2 + i * .3, z = .75 + (i % 2) * .2; b.shape('box', V(x, T, z), V(.22, .06 + (i % 2) * .04, .18), C(PIEDRA[i % 4])); busy.push({ x, z, r: .14 }); }
    gente(b, r, 14, () => { const x = -1.8 + r() * 3.4, z = -1.0 + r() * 1.2; return hits(busy, x, z, .02) || !inF(x, z, .3) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.hypot(x, z) > 1.75, { keep: .45, casas: 0 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Grutas de Loltún =====================
  // La gruta manda: el cerro de roca de la entrada, con la boca enorme y oscura de la cueva, las raíces de los
  // álamos que bajan colgando por la piedra, las estalactitas en el borde, el guía con su linterna y el grupo
  // entrando por la escalinata; a un lado, la Cabeza de Loltún labrada y el relieve del guerrero; el árbol encima
  // del cerro; la selva y la milpa sueltas.
  function loltun7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9030);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => 'jungle'), 9030, byMid((x, z) => z > .4 && Math.abs(x) < 1.3 ? 'grass' : 'jungle'));
    const busy = [];
    const ROCA = ['#a89a80', '#9a8c72', '#b4a68a', '#8e826a'];
    // el cerro de roca: peñas apiladas que se van cerrando hacia arriba
    const CX = 0, CZ = -.85;
    for (let i = 0; i < 70; i++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * 1.25, x = CX + Math.cos(a) * d * 1.25, z = CZ + Math.sin(a) * d * .75;
      if (!inF(x, z, .1)) continue;
      const h = .55 * (1 - d / 1.3) + .08, front = z > CZ + .25 && Math.abs(x - CX) < .5;
      if (front && h < .5) continue;
      b.shape('ico0', V(x, T + h * .3, z), V(.22 + r() * .12, h, .2 + r() * .1), C(ROCA[i % 4]), { rot: E(r() * .3, r() * 3, r() * .3) });
    }
    // la boca de la cueva: el arco oscuro, con la sombra adentro
    b.shape('cyl12', V(CX, T + .02, CZ + .4), V(.42, .02, .3), C('#2a221c'), { rot: E(Math.PI / 2 - .15, 0, 0) });
    b.shape('box', V(CX, T, CZ + .3), V(.8, .25, .3), C('#2a221c'));
    b.shape('cyl12', V(CX, T + .25, CZ + .38), V(.4, .06, .3), C('#3a3028'), { rot: E(Math.PI / 2, 0, 0) });
    for (const sd of [-1, 1]) b.shape('ico0', V(CX + sd * .52, T + .25, CZ + .35), V(.18, .32, .18), C(ROCA[sd > 0 ? 0 : 2]));
    b.shape('box', V(CX, T + .4, CZ + .38), V(1.1, .2, .26), C(ROCA[1]));
    // estalactitas en el borde y raíces que cuelgan por la piedra
    for (let i = 0; i < 9; i++) b.shape('cone4', V(CX - .32 + i * .08, T + .26 - (i % 2) * .03, CZ + .5), V(.018, .07 + (i % 3) * .02, .018), C('#c8bca0'), { rot: E(Math.PI, 0, 0) });
    for (let i = 0; i < 12; i++) { const x = CX - .55 + i * .1, L = .2 + r() * .25; b.shape('box', V(x, T + .55 - L, CZ + .52 + (i % 2) * .02), V(.008, L, .008), C(i % 3 ? '#6a5a40' : '#4f7f3a'), { sway: .2 }); }
    // el árbol encima del cerro
    ceiba(b, CX + .2, T + .55, CZ - .1, 1.5, r); ceiba(b, CX - .5, T + .4, CZ - .3, 1.2, r);
    busy.push({ x: CX, z: CZ, r: 1.3 });
    // la escalinata de bajada, el guía con su linterna y el grupo
    for (let i = 0; i < 5; i++) b.shape('box', V(CX, T - .01, CZ + .6 + i * .1), V(.5, .02 + (4 - i) * .006, .1), C('#cfc2a4'));
    const gx = CX + .05, gz = CZ + .62; person(b, gx, gz, 5); b.shape('cyl6', V(gx + .02, T + .04, gz - .02), V(.008, .02, .008), C('#f6e8a0'));
    for (let i = 0; i < 10; i++) person(b, CX - .25 + (i % 5) * .12, CZ + .85 + Math.floor(i / 5) * .14, i);
    busy.push({ x: CX, z: CZ + .85, r: .38 });
    // la Cabeza de Loltún y el relieve del guerrero
    const HX = 1.2, HZ = .2;
    b.shape('box', V(HX, T, HZ), V(.24, .08, .22), C(ROCA[3])); b.shape('ico1', V(HX, T + .17, HZ), V(.11, .12, .1), C('#b0a48a'));
    for (const sd of [-1, 1]) b.shape('box', V(HX + sd * .035, T + .2, HZ + .09), V(.03, .012, .006), C(OSCURO));
    b.shape('box', V(HX, T + .12, HZ + .095), V(.05, .015, .006), C(OSCURO));
    b.shape('box', V(-1.25, T, .05), V(.3, .4, .12), C(ROCA[0]), { rot: E(0, .4, 0) }); b.shape('box', V(-1.21, T + .08, .11), V(.12, .24, .006), C('#8a7e64'), { rot: E(0, .4, 0) });
    busy.push({ x: HX, z: HZ, r: .2 }, { x: -1.25, z: .05, r: .22 });
    gente(b, r, 10, () => { const x = -1.2 + r() * 2.4, z = .45 + r() * 1.3; return hits(busy, x, z, .02) || !inF(x, z, .2) ? null : [x, z]; });
    // la milpa de enfrente y la selva suelta
    for (let i = 0; i < 18; i++) { const x = .7 + (i % 6) * .12, z = 1.5 + Math.floor(i / 6) * .14; if (!inF(x, z, .08) || hits(busy, x, z)) continue; b.shape('box', V(x, T, z), V(.012, .11, .012), C('#7fa84a')); b.shape('cone4', V(x, T + .08, z), V(.03, .05, .006), C('#6f9a3e'), { rot: E(0, i, .6) }); }
    busy.push({ x: 1.0, z: 1.65, r: .4 });
    orilla(b, r, busy, (x, z) => Math.hypot(x, z - .3) > 1.3, { keep: .45, casas: .1 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cenotes de Cuzamá =====================
  // Los trucks mandan: las vías angostas de la vieja hacienda que cruzan los planteles de henequén, con los trucks
  // (plataformas con su techito y bancas) jalados por un caballo, llenos de visitantes, uno llegando y otro
  // saliendo; al final, la boca del cenote con la escalera de palo que baja al agua turquesa; la casa de máquinas
  // de la hacienda con su chimenea; selva baja en las orillas.
  function cuzama7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9040);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => ['field', 'field', 'jungle', 'field', 'field', 'jungle'][k]), 9040, byMid((x, z) => x < -1.3 || x > 1.6 ? 'jungle' : 'field'));
    const busy = [];
    // las vías: una recta de enfrente hacia atrás con una curva al cenote y su ramal
    const VIA = [[.0, 2.5], [.05, 1.0], [.25, -.1], [.75, -.9], [1.1, -1.3]], RAM = [[.05, 1.0], [-.55, .1], [-1.0, -.6]];
    const via = P => { for (let i = 0; i < P.length - 1; i++) { const [x0, z0] = P[i], [x1, z1] = P[i + 1], L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L;
      strip(b, x0, z0, x1, z1, .16, '#c8b890', T + .002); for (const sd of [-1, 1]) seg(b, x0 - uz * sd * .045, z0 + ux * sd * .045, x1 - uz * sd * .045, z1 + ux * sd * .045, .008, .012, '#5a5a5a', T + .006);
      for (let t = .05; t < L; t += .07) seg(b, x0 + ux * t - uz * .07, z0 + uz * t + ux * .07, x0 + ux * t + uz * .07, z0 + uz * t - ux * .07, .018, .008, '#7a5a3a', T + .003);
      busyLine(busy, x0, z0, x1, z1, .14); } };
    via(VIA); via(RAM);
    // el truck: plataforma con ruedas, bancas, techito y el caballo jalando
    const truck = (x, z, a, n = 4) => {
      const c = Math.cos(a), s = Math.sin(a), R = E(0, a, 0);
      b.shape('box', V(x, T + .02, z), V(.11, .012, .19), C('#8a6a48'), { rot: R });
      for (const [u, v] of [[-.045, -.07], [.045, -.07], [-.045, .07], [.045, .07]]) b.shape('cyl12', V(x + c * u + s * v, T + .004, z - s * u + c * v), V(.016, .008, .016), C('#3a3a3a'), { rot: E(0, a, Math.PI / 2) });
      for (const [u, v] of [[-.045, -.08], [.045, -.08], [-.045, .08], [.045, .08]]) b.shape('box', V(x + c * u + s * v, T + .03, z - s * u + c * v), V(.006, .1, .006), C('#6a4a30'));
      b.shape('box', V(x, T + .13, z), V(.13, .008, .21), C(['#2f8a5a', '#c8432e', '#2f6fb0'][Math.floor(Math.abs(x * 10)) % 3]), { rot: R });
      for (let k = 0; k < n; k++) person(b, x + c * (k % 2 ? .025 : -.025) + s * (-.05 + Math.floor(k / 2) * .07), z - s * (k % 2 ? .025 : -.025) + c * (-.05 + Math.floor(k / 2) * .07), k, .028);
      const hx = x + s * .2, hz = z + c * .2; cow(b, hx, T, hz, a, r, true); bar(b, V(x + s * .1, T + .04, z + c * .1), V(hx - s * .03, T + .04, hz - c * .03), .003, '#3a2a1a');
      person(b, x + s * .085, z + c * .085, 2, .03); b.shape('cyl12', V(x + s * .085, T + .088, z + c * .085), V(.022, .004, .022), C('#e8d39a'));
      busy.push({ x, z, r: .12 });
    };
    truck(.03, 1.6, Math.PI, 4); truck(.15, .35, -2.95, 3); truck(-.6, .15, -2.4, 4);
    // la boca del cenote con la escalera de palo
    const CX = 1.15, CZ = -1.45;
    b.shape('cyl12', V(CX, T - .004, CZ), V(.38, .02, .3), C('#a89878'));
    b.shape('cyl12', V(CX, T, CZ), V(.24, .02, .18), C('#1a1610')); b.shape('cyl12', V(CX, T + .002, CZ), V(.12, .02, .09), C('#2fb8c8'));
    for (let i = 0; i < 6; i++) b.shape('box', V(CX - .1, T + .02 + i * .03, CZ + .12 - i * .02), V(.08, .006, .02), C('#8a6a48'));
    for (const sd of [-1, 1]) bar(b, V(CX - .1 + sd * .04, T, CZ + .14), V(CX - .1 + sd * .04, T + .22, CZ + .02), .005, '#6a4a30');
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; person(b, CX + Math.cos(a) * .32, CZ + Math.sin(a) * .25, i); }
    palapa(b, CX - .5, T, CZ + .1, 2.4);
    busy.push({ x: CX, z: CZ, r: .42 }, { x: CX - .5, z: CZ + .1, r: .15 });
    // la casa de máquinas de la hacienda con su chimenea (chacuaco)
    const HX = -1.05, HZ = 1.1;
    b.shape('box', V(HX, T, HZ), V(.5, .22, .3), C('#e8b4a0')); b.shape('box', V(HX, T + .22, HZ), V(.52, .02, .32), C('#fbf8ee'));
    for (let i = 0; i < 4; i++) b.shape('box', V(HX - .18 + i * .12, T + .02, HZ + .151), V(.06, .14, .006), C('#5a3a28'));
    b.shape('cyl12', V(HX + .32, T, HZ - .1), V(.045, .65, .045), C('#b8735a')); b.shape('cyl12', V(HX + .32, T + .62, HZ - .1), V(.055, .04, .055), C('#a0634a'));
    busy.push({ x: HX, z: HZ, r: .35 }, { x: HX + .32, z: HZ - .1, r: .1 });
    // los planteles de henequén en hileras
    for (let x = -2.4; x < 2.4; x += .19) for (let z = -2.4; z < 2.5; z += .21) {
      const px = x + (Math.round(z / .21) & 1) * .09, pz = z;
      if (!inF(px, pz, .08) || hits(busy, px, pz, .04) || px < -1.3 || px > 1.6) continue;
      agave(b, px, T, pz, 1.25, r);
    }
    orilla(b, r, busy, (x, z) => x < -1.3 || x > 1.6, { keep: .45, casas: .1 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Hacienda henequenera (rincón de 3) =====================
  // La casa de máquinas manda: el edificio de la desfibradora color ladrillo con sus arcos, la chimenea alta
  // (el chacuaco) humeando, los tendederos con la fibra de sosquil dorada colgada a secar, el truck cargado de
  // pencas en sus vías; alrededor, los planteles de henequén en hileras con los cortadores.
  function henequen3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9100);
    floorBlend(g, T3, out3(nb, ['field', 'field', 'grass', 'field', 'field', 'grass']), 9100, byMid((x, z) => Math.hypot(x - .45, z - .75) < .75 ? 'grass' : 'field'));
    const busy = [];
    // la casa de máquinas con arcos y su chimenea
    const HX = .35, HZ = .55;
    b.shape('box', V(HX, T, HZ), V(.7, .3, .36), C('#d88f70')); b.shape('box', V(HX, T + .3, HZ), V(.72, .025, .38), C('#fbf2e4'));
    b.shape('box', V(HX, T + .325, HZ), V(.4, .06, .38), C('#d88f70')); b.shape('box', V(HX, T + .385, HZ), V(.42, .02, .4), C('#fbf2e4'));
    arcos(b, HX - .33, HZ + .2, HX + .33, HZ + .2, 4, .22, '#e8a888', true);
    b.shape('cyl12', V(HX + .45, T, HZ - .15), V(.06, .85, .06), C('#b8735a')); b.shape('cyl12', V(HX + .45, T + .82, HZ - .15), V(.075, .05, .075), C('#a0634a'));
    for (let i = 0; i < 4; i++) b.shape('cyl12', V(HX + .45, T + .15 + i * .18, HZ - .15), V(.063, .012, .063), C('#c88468'));
    humo(b, r, HX + .45, T + .9, HZ - .15, 3);
    busy.push({ x: HX, z: HZ, r: .45 }, { x: HX + .45, z: HZ - .15, r: .1 });
    // los tendederos con la fibra dorada colgada
    for (let k = 0; k < 3; k++) {
      const x0 = -.25 + k * .05, z0 = 1.0 + k * .2, x1 = x0 + .7, z1 = z0;
      for (const x of [x0, x1]) b.shape('box', V(x, T, z0), V(.014, .2, .014), C('#7a5a3a'));
      bar(b, V(x0, T + .19, z0), V(x1, T + .19, z1), .003, '#6a5a40');
      for (let i = 0; i < 9; i++) b.shape('box', V(x0 + .04 + i * .075, T + .08, z0), V(.04, .11, .008), C(i % 2 ? '#e8d090' : '#f2dca0'), { sway: .3 });
      busyLine(busy, x0, z0, x1, z1, .08);
    }
    person(b, .6, 1.35, 2); person(b, .1, 1.5, 5);
    // las vías con el truck cargado de pencas
    const V0 = [-.6, .1], V1 = [1.7, 1.4];
    strip(b, V0[0], V0[1], V1[0], V1[1], .14, '#c8b890', T + .002);
    { const L = Math.hypot(V1[0] - V0[0], V1[1] - V0[1]), ux = (V1[0] - V0[0]) / L, uz = (V1[1] - V0[1]) / L; for (const sd of [-1, 1]) seg(b, V0[0] - uz * sd * .04, V0[1] + ux * sd * .04, V1[0] - uz * sd * .04, V1[1] + ux * sd * .04, .008, .012, '#5a5a5a', T + .006);
      const tx = V0[0] + ux * 1.95, tz = V0[1] + uz * 1.95, a = Math.atan2(ux, uz);
      b.shape('box', V(tx, T + .02, tz), V(.1, .02, .18), C('#8a6a48'), { rot: E(0, a, 0) });
      for (let k = 0; k < 9; k++) b.shape('box', V(tx + (r() - .5) * .06, T + .04 + Math.floor(k / 3) * .02, tz + (r() - .5) * .1), V(.02, .015, .14), C('#7a9a8a'), { rot: E(0, a + (r() - .5) * .3, 0) });
      cow(b, tx + ux * .2, T, tz + uz * .2, a, r, true);
      busyLine(busy, V0[0], V0[1], V1[0], V1[1], .1); }
    // los planteles de henequén y los cortadores
    rows3(.95, .24, .07, (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0); for (let t = .05; t < L; t += .22) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; if (hits(busy, x, z, .03)) continue; agave(b, x, T, z, 1.2, r); } });
    for (const [x, z] of [[1.6, .6], [-.3, 1.95], [1.05, 1.9]]) { if (!inT3(x, z, .05)) continue; person(b, x, z, 2); b.shape('cyl12', V(x, T + .062, z), V(.024, .004, .024), C('#e8d39a')); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Meliponario (rincón de 3) =====================
  // La jobonera manda: la galera de palma donde cuelgan en filas los jobones (troncos huecos tapados con barro, cada
  // uno una colmena de abeja melipona sin aguijón), en varios pisos; la señora que cosecha la miel con su jícara, las
  // ollitas de miel, las flores de tajonal amarillo y el xtabentún alrededor, la casa maya y la selva baja.
  function meliponas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9110);
    floorBlend(g, T3, out3(nb, ['jungle', 'jungle', 'grass', 'jungle', 'jungle', 'grass']), 9110, byMid((x, z) => Math.hypot(x - .5, z - .95) < .8 ? 'grass' : 'jungle'));
    const busy = [];
    // la jobonera: horcones, techo de palma y tres pisos de jobones a lo largo
    const JX = .55, JZ = .7, JL = 1.0, A = .25, c = Math.cos(A), s = Math.sin(A);
    for (let i = 0; i <= 4; i++) for (const sd of [-1, 1]) { const u = -JL / 2 + i * JL / 4; b.shape('cyl6', V(JX + c * u + s * sd * .14, T, JZ - s * u + c * sd * .14), V(.012, .32, .012), C('#7a5a3a')); }
    b.gable(JX, T + .32, JZ, JL + .14, .42, .16, C('#c8a458'), A);
    for (let y = 0; y < 3; y++) for (const sd of [-1, 1]) {
      bar(b, V(JX - c * JL / 2 + s * sd * .08, T + .06 + y * .08, JZ + s * JL / 2 + c * sd * .08), V(JX + c * JL / 2 + s * sd * .08, T + .06 + y * .08, JZ - s * JL / 2 + c * sd * .08), .006, '#6a4a30');
      for (let i = 0; i < 9; i++) { const u = -JL / 2 + .06 + i * (JL - .12) / 8, x = JX + c * u + s * sd * .08, z = JZ - s * u + c * sd * .08; b.shape('cyl6', V(x, T + .075 + y * .08, z), V(.024, .09, .024), C(['#8a6a4a', '#7a5a3a', '#9a7a58'][(i + y) % 3]), { rot: E(Math.PI / 2, A, 0) }); b.shape('cyl6', V(x + s * sd * .046, T + .075 + y * .08, z + c * sd * .046), V(.022, .004, .022), C('#b8865a'), { rot: E(Math.PI / 2, A, 0) }); }
    }
    busy.push({ x: JX, z: JZ, r: .6 });
    // la abejita: puntitos dorados alrededor de las piqueras
    for (let i = 0; i < 18; i++) b.shape('ico0', V(JX + (r() - .5) * .9, T + .1 + r() * .25, JZ + .25 + r() * .1), V(.006, .006, .006), C('#e8b030'));
    // la señora cosechando con su jícara y las ollitas de miel
    mestiza(b, JX + .1, JZ + .28, 1); b.shape('cyl12', V(JX + .13, T + .045, JZ + .3), V(.016, .01, .016), C('#c8a050'));
    for (let k = 0; k < 5; k++) b.shape('ico1', V(JX - .25 + k * .06, T + .02, JZ + .32), V(.022, .025, .022), C(['#b8543a', '#a8483a'][k % 2]));
    // la casa maya
    na(b, -.3, 1.5, Math.PI * .8, 1.6); busy.push({ x: -.3, z: 1.5, r: .22 });
    // las flores de tajonal y xtabentún, y la selva baja
    fill3(b, r, busy, { step: .13, keep: .5, m: .05, test: (x, z) => Math.hypot(x - .5, z - .95) < 1.0, plant: (x, z) => { b.shape('ico0', V(x, T + .02, z), V(.025, .022, .025), C(r() < .6 ? '#f2c830' : '#fbfaf6')); } });
    fill3(b, r, busy, { step: .28, keep: .5, m: .06, test: (x, z) => Math.hypot(x - .5, z - .95) > .95, plant: (x, z) => { selva(b, r, x, z); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Taller de hamacas (rincón de 3) =====================
  // Las hamacas mandan: muchas hamacas de colores colgadas entre horcones en el solar, unas extendidas y otras
  // amarradas, con sus brazos de hilo; el telar vertical grande con la hamaca a medio tejer y la tejedora; la casa
  // maya con su hamaca adentro, las madejas de hilo de colores al sol y la gente que viene a comprar.
  function hamacas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9120);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9120, 'town');
    const busy = [];
    // hamaca colgada de (x0, z0) a (x1, z1): los brazos de hilo y la tela en comba
    const hamaca = (x0, z0, x1, z1, col, y = .2) => {
      const L = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0);
      for (const [x, z] of [[x0, z0], [x1, z1]]) { b.shape('cyl6', V(x, T, z), V(.014, y + .04, .014), C('#6e5640')); busy.push({ x, z, r: .05 }); }
      for (let k = 1; k < 10; k++) { const t = k / 10, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, yy = T + y - Math.sin(t * Math.PI) * .12; if (t < .2 || t > .8) bar(b, V(x0 + (x1 - x0) * (t < .5 ? 0 : 1), T + y, z0 + (z1 - z0) * (t < .5 ? 0 : 1)), V(x, yy, z), .0015, '#f2ecd8'); else b.shape('box', V(x, yy, z), V(L / 10 + .01, .008, .11), C(k % 2 ? col : C(col).multiplyScalar(.85).getStyle()), { rot: E(0, a, 0), sway: .3 }); }
    };
    let i = 0;
    for (const [x0, z0, x1, z1] of [[-.4, .15, .2, .35], [.25, .0, .9, .1], [.6, .45, 1.3, .55], [1.05, .95, 1.75, 1.15], [-.5, .7, .1, .95], [.2, 1.25, .8, 1.5], [-.45, 1.65, .15, 2.0]]) { if (!inT3(x0, z0, .05) || !inT3(x1, z1, .05)) continue; hamaca(x0, z0, x1, z1, HAMACA[i++ % 7]); busyLine(busy, x0, z0, x1, z1, .08); }
    // el telar vertical con la hamaca a medio tejer y la tejedora
    const TX = .5, TZ = .85;
    for (const sd of [-1, 1]) b.shape('box', V(TX + sd * .2, T, TZ), V(.025, .42, .025), C('#7a5a3a'));
    for (const y of [.04, .4]) b.shape('box', V(TX, T + y, TZ), V(.44, .022, .022), C('#7a5a3a'));
    for (let k = 0; k < 14; k++) bar(b, V(TX - .17 + k * .026, T + .05, TZ), V(TX - .17 + k * .026, T + .39, TZ), .0012, '#f2ecd8');
    for (let k = 0; k < 6; k++) b.shape('box', V(TX, T + .06 + k * .02, TZ + .002), V(.36, .016, .004), C(HAMACA[(k >> 1) % 7]));
    mestiza(b, TX, TZ + .1, 3);
    busy.push({ x: TX, z: TZ, r: .25 });
    // la casa maya y las madejas de colores
    na(b, 1.55, .3, -Math.PI * .7, 1.6); busy.push({ x: 1.55, z: .3, r: .22 });
    for (let k = 0; k < 8; k++) b.shape('cyl12', V(.95 + (k % 4) * .05, T, 1.55 + Math.floor(k / 4) * .06), V(.02, .03, .02), C(HAMACA[k % 7]), { rot: E(0, 0, Math.PI / 2) });
    // los que vienen a comprar y un árbol de sombra
    gente(b, r, 6, () => { const x = -.3 + r() * 1.6, z = .2 + r() * 1.6; return hits(busy, x, z, .02) || !inT3(x, z, .1) ? null : [x, z]; });
    fill3(b, r, busy, { step: .32, keep: .3, m: .07, plant: (x, z) => { if (r() < .5) tree(b, x, T, z, 2.2, r, '#4f8a42'); else palm(b, x, T, z, 1.2, r, false); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Solar maya (rincón de 3) =====================
  // La casa maya manda: la na grande de muros encalados y techo de huano, con su cocina de humo al lado y la
  // hamaca adentro; el solar cercado por la albarrada de piedra seca, el pozo con su rueda, el fogón con el comal,
  // las gallinas y los pavos de monte, la mujer de huipil echando maíz, los árboles de ramón y naranja agria; un
  // pedacito de milpa y la selva fuera de la albarrada.
  function solar3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9130);
    const dentro = (x, z) => Math.hypot(x - .5, (z - .9) * 1.05) < .95;
    floorBlend(g, T3, out3(nb, ['jungle', 'jungle', 'jungle', 'town', 'town', 'town']), 9130, byMid((x, z) => dentro(x, z) ? 'town' : 'jungle'));
    const busy = [];
    // la albarrada: piedras apiladas en círculo, con su entrada al frente
    for (let i = 0; i < 70; i++) { const a = i / 70 * 6.283; if (Math.abs(a - 1.75) < .14) continue; const x = .5 + Math.cos(a) * .97, z = .9 + Math.sin(a) * .92; if (!inT3(x, z, .03)) continue; b.shape('ico0', V(x, T + .02, z), V(.05, .045, .04), C(['#b8ae98', '#a49a84', '#c4baa2'][i % 3]), { rot: E(0, a, r()) }); }
    // la casa grande y la cocina
    na(b, .35, .55, .3, 2.6); busy.push({ x: .35, z: .55, r: .32 });
    b.shape('box', V(.37, T + .02, .6), V(.18, .004, .01), C(HAMACA[1]));
    na(b, .95, .45, -.4, 1.7); humo(b, r, .95, T + .4, .45, 3); busy.push({ x: .95, z: .45, r: .22 });
    // el pozo con su rueda
    const PX = .9, PZ = 1.2;
    b.shape('cyl12', V(PX, T, PZ), V(.08, .08, .08), C('#e8e2d4')); b.shape('cyl12', V(PX, T + .07, PZ), V(.06, .012, .06), C('#2a4a5a'));
    for (const sd of [-1, 1]) b.shape('box', V(PX + sd * .07, T, PZ), V(.012, .2, .012), C('#7a5a3a'));
    b.shape('cyl12', V(PX, T + .18, PZ), V(.04, .02, .04), C('#8a6a48'), { rot: E(0, 0, Math.PI / 2) });
    busy.push({ x: PX, z: PZ, r: .12 });
    // el fogón con el comal
    const FX = .2, FZ = 1.15;
    for (let k = 0; k < 3; k++) { const a = k / 3 * 6.283; b.shape('ico0', V(FX + Math.cos(a) * .04, T + .02, FZ + Math.sin(a) * .04), V(.03, .03, .03), C('#7a7068')); }
    b.shape('cyl12', V(FX, T + .045, FZ), V(.05, .005, .05), C('#2a2a2a')); humo(b, r, FX, T + .07, FZ, 2);
    mestiza(b, FX + .08, FZ + .06, 4);
    busy.push({ x: FX, z: FZ, r: .1 });
    // las gallinas, los pavos de monte y la mujer echando maíz
    mestiza(b, .55, 1.4, 0);
    for (let i = 0; i < 12; i++) { const x = .35 + r() * .5, z = 1.3 + r() * .35; if (!dentro(x, z) || hits(busy, x, z, -.02)) continue; const pavo = i < 3; b.shape('oct1', V(x, T + .015, z), V(pavo ? .024 : .016, pavo ? .02 : .014, pavo ? .03 : .02), C(pavo ? '#3a4a5a' : ['#f2efe6', '#a0643a', '#2a2a2a'][i % 3]), { rot: E(0, r() * 6, 0) }); b.shape('oct1', V(x, T + .035, z + .012), V(.006, .008, .006), C(pavo ? '#5a8aa0' : '#c8352e')); }
    // árboles del solar: ramón, naranja agria, ciruela
    for (const [x, z] of [[-.2, .85], [1.2, .85], [.6, 1.7]]) { if (r() < .5) fruitTree(b, x, T, z, 2.2, r); else tree(b, x, T, z, 2.4, r, VERDES[1]); busy.push({ x, z, r: .13 }); }
    // fuera de la albarrada: un pedazo de milpa y la selva suelta
    fill3(b, r, busy, { step: .13, keep: .7, m: .05, test: (x, z) => !dentro(x, z) && z > 1.6 && x < .6, plant: (x, z) => { b.shape('box', V(x, T, z), V(.012, .1, .012), C('#7fa84a')); b.shape('cone4', V(x, T + .07, z), V(.026, .045, .006), C('#6f9a3e'), { rot: E(0, x * 9, .6) }); busy.push({ x, z, r: .05 }); } });
    fill3(b, r, busy, { step: .26, keep: .5, m: .06, test: (x, z) => !dentro(x, z) && Math.hypot(x - .5, z - .9) > 1.05, plant: (x, z) => { selva(b, r, x, z); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cochinita pibil (rincón de 3) =====================
  // La cochinería manda (rehecha 1 dic): la palapa grande y larga de huano sobre sus horcones, con las mesas
  // largas llenas de gente comiendo tacos y tortas, y al fondo el mostrador con las cazuelas de cochinita naranja,
  // los chiquihuites de tortillas y las cocineras de huipil; enfrente, el pib abierto echando humo, con dos hombres
  // sacando el bulto grande envuelto en hoja de plátano colgado de un palo; la leña apilada, el triciclo de reparto
  // y los plátanos sueltos en la orilla.
  function cochinita3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9140);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9140, 'town');
    const busy = [];
    b.shape('cyl12', V(.55, T - .004, .85), V(1.0, .014, .85), C('#dcc8a4'));
    // la palapa grande: horcones, vigas y techo de huano alto
    const PX = .6, PZ = .55, PL = 1.15, PD = .62, PA = .1, c = Math.cos(PA), s = Math.sin(PA), R = E(0, -PA, 0);
    const at = (u, v) => [PX + c * u - s * v, PZ + s * u + c * v];
    for (let i = 0; i <= 4; i++) for (const sd of [-1, 1]) { const [x, z] = at(-PL / 2 + i * PL / 4, sd * PD / 2); b.shape('cyl6', V(x, T, z), V(.014, .3, .014), C('#7a5a3a')); }
    b.gable(PX, T + .3, PZ, PL + .2, PD + .22, .3, C('#c8a458'), -PA);
    // el mostrador del fondo: cazuelas de cochinita, tortillas y las cocineras
    { const [x, z] = at(0, -PD / 2 + .08); b.shape('box', V(x, T, z), V(.8, .08, .1), C('#c8a880'), { rot: R });
      for (let k = 0; k < 4; k++) { const [cx, cz] = at(-.3 + k * .2, -PD / 2 + .08); b.shape('cyl12', V(cx, T + .08, cz), V(.05, .03, .05), C('#8a4a2a')); b.shape('cyl12', V(cx, T + .105, cz), V(.042, .006, .042), C(k % 2 ? '#e8742a' : '#d8602a')); }
      for (let k = 0; k < 2; k++) { const [cx, cz] = at(-.4 + k * .8, -PD / 2 + .1); b.shape('cyl12', V(cx, T + .08, cz), V(.035, .03, .035), C('#c8a050')); }
      for (let k = 0; k < 3; k++) { const [cx, cz] = at(-.25 + k * .25, -PD / 2 - .02); mestiza(b, cx, cz, k + 1); } }
    // las mesas largas con su mantel y la gente comiendo
    for (const v of [-.05, .17]) {
      const [x, z] = at(0, v);
      b.shape('box', V(x, T, z), V(.85, .065, .1), C('#fbfaf4'), { rot: R }); b.shape('box', V(x, T + .065, z), V(.87, .004, .12), C(HAMACA[v > 0 ? 3 : 0]), { rot: R });
      for (let k = 0; k < 7; k++) { const u = -.36 + k * .12, [px, pz] = at(u, v); b.shape('cyl12', V(px, T + .07, pz), V(.018, .006, .018), C('#e8742a')); if (k % 3 === 1) b.shape('cyl12', V(px + .03, T + .07, pz), V(.012, .02, .012), C('#c8436a')); for (const sd of [-1, 1]) { if ((k + (sd > 0)) % 4 === 3) continue; const [qx, qz] = at(u, v + sd * .085); person(b, qx, qz, k + (sd > 0 ? 3 : 0)); } }
    }
    busy.push({ x: PX, z: PZ, r: .7 });
    // el pib enfrente: el hoyo, las piedras, el humo y el bulto saliendo colgado del palo
    const HX = .15, HZ = 1.45;
    b.shape('cyl12', V(HX, T, HZ), V(.3, .035, .24), C('#8a6a48')); b.shape('cyl12', V(HX, T + .002, HZ), V(.22, .035, .17), C('#2e2218'));
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; b.shape('ico0', V(HX + Math.cos(a) * .26, T + .035, HZ + Math.sin(a) * .2), V(.035, .025, .03), C(['#7a7068', '#c86a3a', '#6a6058'][i % 3])); }
    for (let i = 0; i < 4; i++) b.shape('box', V(HX - .08 + (i % 2) * .14, T + .04, HZ - .05 + Math.floor(i / 2) * .1), V(.1, .035, .07), C('#4f8a3e'), { rot: E(0, i, 0) });
    humo(b, r, HX - .05, T + .07, HZ, 4); humo(b, r, HX + .1, T + .07, HZ + .04, 3);
    const B0 = [HX + .25, HZ - .12], B1 = [HX + .55, HZ + .05];
    person(b, ...B0, 2); person(b, ...B1, 5);
    bar(b, V(B0[0], T + .055, B0[1]), V(B1[0], T + .055, B1[1]), .006, '#7a5a3a');
    b.shape('ico1', V((B0[0] + B1[0]) / 2, T + .015, (B0[1] + B1[1]) / 2), V(.06, .045, .05), C('#4f8a3e'));
    for (let k = 0; k < 3; k++) bar(b, V((B0[0] + B1[0]) / 2 + (k - 1) * .03, T + .05, (B0[1] + B1[1]) / 2), V((B0[0] + B1[0]) / 2 + (k - 1) * .03, T + .02, (B0[1] + B1[1]) / 2), .002, '#c8b080');
    busy.push({ x: HX + .2, z: HZ, r: .45 });
    // la leña apilada y el triciclo de reparto
    for (let k = 0; k < 9; k++) b.shape('cyl6', V(-.3, T + .012 + Math.floor(k / 3) * .022, 1.0 + (k % 3) * .03), V(.011, .2, .011), C(['#8a6a48', '#7a5a3a'][k % 2]), { rot: E(0, 0, Math.PI / 2) });
    { const tx = 1.25, tz = 1.35; b.shape('box', V(tx, T + .03, tz), V(.1, .06, .09), C('#2f6fb0')); b.shape('cyl12', V(tx + .1, T, tz), V(.025, .004, .025), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); for (const sd of [-1, 1]) b.shape('cyl12', V(tx, T, tz + sd * .05), V(.025, .004, .025), C('#2a2a2a'), { rot: E(Math.PI / 2, 0, 0) }); person(b, tx + .09, tz, 2, .02); busy.push({ x: tx, z: tz, r: .12 }); }
    busy.push({ x: -.3, z: 1.03, r: .1 });
    gente(b, r, 5, () => { const x = .5 + r() * .9, z = 1.0 + r() * .5; return hits(busy, x, z, .02) || !inT3(x, z, .1) ? null : [x, z]; });
    fill3(b, r, busy, { step: .32, keep: .3, m: .07, test: (x, z) => Math.hypot(x - .55, z - .85) > .95, plant: (x, z) => { if (r() < .6) bigLeaf(b, x, T, z, 1.5, r); else palm(b, x, T, z, 1.2, r, false); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Chile habanero (rincón de 3) =====================
  // Las matas mandan: los surcos largos de habanero con las matas tupidas cargadas de chiles naranjas, rojos y
  // amarillos; los pizcadores con sus cubetas, las cajas de madera llenas apiladas, la casa de malla sombra con las
  // plántulas, la camioneta cargando y la casita del campo; la selva baja en las orillas.
  function habanero3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9150);
    floorBlend(g, T3, out3(nb, ['field', 'field', 'jungle', 'field', 'field', 'town']), 9150, 'field');
    const busy = [];
    // la casa de malla sombra con las charolas de plántulas
    const MX = .25, MZ = .3;
    for (const [dx, dz] of [[-.3, -.18], [.3, -.18], [-.3, .18], [.3, .18], [0, -.18], [0, .18]]) b.shape('box', V(MX + dx, T, MZ + dz), V(.012, .22, .012), C('#d8d8d0'));
    b.shape('box', V(MX, T + .22, MZ), V(.64, .006, .4), C('#4a5a4a'));
    for (const sd of [-1, 1]) b.shape('box', V(MX, T + .11, MZ + sd * .2), V(.64, .22, .004), C('#5a6a5a'));
    for (let k = 0; k < 4; k++) { b.shape('box', V(MX - .2 + k * .13, T, MZ), V(.1, .05, .28), C('#3a3a3a')); for (let j = 0; j < 4; j++) b.shape('ico0', V(MX - .2 + k * .13, T + .06, MZ - .1 + j * .065), V(.018, .015, .018), C('#6aaa4a')); }
    busy.push({ x: MX, z: MZ, r: .4 });
    // la casita del campo y la camioneta cargando cajas
    na(b, 1.55, .35, -Math.PI * .7, 1.5); busy.push({ x: 1.55, z: .35, r: .2 });
    const CX = 1.05, CZ = .25; b.shape('box', V(CX, T + .02, CZ), V(.3, .1, .14), C('#fbfaf6')); b.shape('box', V(CX - .09, T + .1, CZ), V(.12, .06, .13), C('#cfe0ea'));
    for (let k = 0; k < 6; k++) b.shape('box', V(CX + .04 + (k % 3) * .045, T + .12 + Math.floor(k / 3) * .035, CZ), V(.04, .035, .12), C('#c8a060'));
    for (let k = 0; k < 9; k++) { const x = CX - .2 + (k % 3) * .07, z = CZ + .2 + Math.floor(k / 3) * .0; b.shape('box', V(x, T + Math.floor(k / 3) * .045, z), V(.06, .045, .05), C('#c8a060')); }
    for (let k = 0; k < 6; k++) b.shape('ico0', V(CX - .2 + (k % 3) * .07, T + .14, CZ + .2), V(.014, .012, .014), C(['#f07a1a', '#e8432e'][k % 2]));
    busy.push({ x: CX, z: CZ, r: .3 });
    // los surcos de matas de habanero cargadas
    rows3(.55, .26, .08, (x0, z0, x1, z1) => {
      const L = Math.hypot(x1 - x0, z1 - z0); strip(b, x0, z0, x1, z1, .09, '#9a7048', T + .003);
      for (let t = .05; t < L; t += .18) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; if (hits(busy, x, z, .03)) continue;
        b.shape('oct1', V(x, T + .04, z), V(.05, .045, .05), C(['#3f7a3a', '#4a8440', '#367034'][Math.floor(r() * 3)]), { sway: .2 });
        for (let k = 0; k < 2; k++) { const a = r() * 6.283; b.shape('cone4', V(x + Math.cos(a) * .04, T + .03 + r() * .04, z + Math.sin(a) * .04), V(.012, .02, .012), C(['#f07a1a', '#e8432e', '#f2c230', '#f07a1a'][Math.floor(r() * 4)])); } } });
    // los pizcadores con sus cubetas
    for (const [x, z] of [[.3, 1.15], [.9, 1.05], [-.1, 1.75], [1.4, 1.0], [.55, 1.7]]) { if (!inT3(x, z, .05)) continue; person(b, x, z, 2); b.shape('cyl12', V(x, T + .062, z), V(.024, .004, .024), C('#e8d39a')); b.shape('cyl12', V(x + .04, T, z), V(.018, .03, .018), C('#e8a030')); }
    g.add(mesh(b));
    return g;
  }

  return {
    chichen7: { name: 'Chichén Itzá · 7', cells: FLOWER7, make: chichen7 },
    ikkil7: { name: 'Cenote Ik Kil · 7', cells: FLOWER7, make: ikkil7 },
    uxmal7: { name: 'Uxmal · 7', cells: FLOWER7, make: uxmal7 },
    izamal7: { name: 'Izamal · 7', cells: FLOWER7, make: izamal7 },
    montejo7: { name: 'Paseo de Montejo · 7', cells: FLOWER7, make: montejo7 },
    merida7: { name: 'Catedral de Mérida · 7', cells: FLOWER7, make: merida7 },
    celestun7: { name: 'Celestún · 7', cells: FLOWER7, make: celestun7 },
    coloradas7: { name: 'Las Coloradas · 7', cells: FLOWER7, make: coloradas7 },
    progreso7: { name: 'Muelle de Progreso · 7', cells: FLOWER7, make: progreso7 },
    valladolid7: { name: 'Valladolid · 7', cells: FLOWER7, make: valladolid7 },
    ekbalam7: { name: 'Ek Balam · 7', cells: FLOWER7, make: ekbalam7 },
    caracol7: { name: 'El Caracol · 7', cells: FLOWER7, make: caracol7 },
    dzibilchaltun7: { name: 'Dzibilchaltún · 7', cells: FLOWER7, make: dzibilchaltun7 },
    loltun7: { name: 'Grutas de Loltún · 7', cells: FLOWER7, make: loltun7 },
    cuzama7: { name: 'Cenotes de Cuzamá · 7', cells: FLOWER7, make: cuzama7 },
    henequen3: { name: 'Hacienda henequenera · 3', cells: T3, make: henequen3 },
    meliponas3: { name: 'Meliponario · 3', cells: T3, make: meliponas3 },
    hamacas3: { name: 'Taller de hamacas · 3', cells: T3, make: hamacas3 },
    solar3: { name: 'Solar maya · 3', cells: T3, make: solar3 },
    cochinita3: { name: 'Cochinita pibil · 3', cells: T3, make: cochinita3 },
    habanero3: { name: 'Chile habanero · 3', cells: T3, make: habanero3 },
  };
}
