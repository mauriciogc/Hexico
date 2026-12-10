// Un solo archivo por estado (1 dic): aquí están todas las joyas y rincones de Veracruz, hechos a mano (joyas de
// 7, rincones de 3; los ids son los de engine.js sin prefijo: tajin7, vainilla3…). El monumento manda, con espacio
// abierto y gente; orillas SUELTAS; el agua y el mar por cuñas (cunas/conMar). Herramientas comunes en mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, house, palm, palapa, boat, foam, coffee, cow, ceiba, bigLeaf, monkey, papelPicado, streetLamp, fruitTree } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste (los tramos de engine.js)
const SIDE = (...t) => k => t[k];
const TP = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const FOR = SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass');
const COLOR = ['#e8433a', '#2f6fb0', '#f2c230', '#2f8a5a', '#e84a8a', '#f07a3a', '#9b59b6'];
// Tlacotalpan y el puerto: casas de colores fuertes
const CASAS = ['#f2c230', '#e8433a', '#2fa3d9', '#5aa860', '#f07a3a', '#e84a8a', '#9b6ab8', '#a6d8e8', '#f6e0a8'];
const PIEDRA = ['#b8ae98', '#aca28c', '#c4baa2', '#a0967e'];

export function verPiezas(K) {
  const { T, mesh, floorBlend, person, jacaranda, parkTree, strip } = K;
  const { inF, hits, byMid, outerOf, grove, busyLine, carA, laurel, globero, humo, seg, stall, iglesia, bed, arcos, portales,
    T3, inT3, out3, fill3, rows3, gente, retablo, cerro, kiosko, fuente, banca, cunas, conMar, puntos, puntos3, espuma, sombrilla,
    YW, YB } = manoKit(K);

  // ---------- reusables de Veracruz ----------
  // orilla suelta tropical: palmas, platanares, árboles grandes y alguna casita
  const orilla = (b, r, busy, test, { keep = .32, casas = .15, y = T, m = .05 } = {}) => grove(b, r, busy, { step: .3, keep, m, test, plant: (x, z) => {
    const t = r(), yy = typeof y === 'function' ? y(x, z) : y;
    if (t < casas) house(b, x, yy, z, .18, .14, .12, CASAS[Math.floor(r() * CASAS.length)], Math.atan2(-x, -z), r, r() < .6 ? 'gable' : false);
    else if (t < casas + .3) palm(b, x, yy, z, 1.2 + r() * .3, r);
    else if (t < casas + .5) bigLeaf(b, x, yy, z, 1.3, r);
    else tree(b, x, yy, z, 1.9 + r() * .4, r, '#4f8a42');
    busy.push({ x, z, r: .1 });
  } });
  const junto = (at, x, z, t, d) => [[d, 0], [-d, 0], [0, d], [0, -d]].some(([a, c]) => at(x + a, z + c) === t);
  // cerro cónico de capas (volcán): devuelve la altura en un punto
  function volcan(b, x, z, R, H, n, cols, nieve = 0) {
    for (let i = 0; i < n; i++) { const f = i / n, rr = R * (1 - f * .9); b.shape('cyl12', V(x, T - .02 + f * H, z), V(rr, H / n + .02, rr * .92), C(f > 1 - nieve ? '#f4f6fa' : cols[i % cols.length])); }
    return (px, pz) => { const d = Math.hypot(px - x, (pz - z) / .92); return d > R ? 0 : Math.min(H, (1 - d / R) / .9 * H); };
  }

  // ===================== El Tajín =====================
  // La pirámide manda: la Pirámide de los Nichos al centro, seis cuerpos con su talud, su tablero lleno de nichos
  // oscuros y la cornisa volada que sobresale (lo propio del Tajín), la escalinata de frente con sus alfardas de
  // grecas y las plataformas de tres nichos que la interrumpen, y el templo arriba. Alrededor la gran plaza de pasto
  // con los visitantes y el guía, el Edificio 5 al oriente, el Edificio 3 rojizo al poniente y el juego de pelota
  // sur con sus tableros; la selva totonaca solo en las orillas, suelta.
  function tajin7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8600);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => FOR(k)), 8600, byMid((x, z) => Math.hypot(x, z - .1) < 1.85 ? 'grass' : 'forest'));
    const busy = [], NI = '#3a2e26', PI = '#cfc2a4';
    // un cuerpo escalonado del Tajín: talud, tablero (con nichos si n) y cornisa volada
    function cuerpo(x, y, z, sx, sz, h, n, col, front = 0) {
      b.shape('box', V(x, y, z), V(sx, h * .3, sz), C(col));
      b.shape('box', V(x, y + h * .3, z), V(sx - .05, h * .5, sz - .05), C(col).multiplyScalar(.96));
      b.shape('box', V(x, y + h * .8, z), V(sx + .04, h * .2, sz + .04), C(PI));
      if (!n) return;
      for (const [fx, fz, L] of [[0, 1, sx], [0, -1, sx], [1, 0, sz], [-1, 0, sz]]) {
        const k = Math.max(2, Math.round(L / n));
        for (let i = 0; i < k; i++) { const o = -L / 2 + (i + .5) * L / k; if (fz === 1 && Math.abs(o) < front) continue; const half = (fz ? sz : sx) / 2 - .022;
          b.shape('box', V(x + fx * half + fz * o, y + h * .38, z + fz * half + fx * o), V(fz ? L / k * .55 : .01, h * .34, fx ? L / k * .55 : .01), C(NI)); }
      }
    }
    // la Pirámide de los Nichos
    const PX = 0, PZ = -.4, N = 6, DH = .135, S0 = 1.55;
    for (let i = 0; i < N; i++) { const s = S0 - i * .14; cuerpo(PX, T + i * DH, PZ, s, s, DH, .085, PIEDRA[i % 4], .26); }
    const TOP = T + N * DH, st = S0 - N * .14;
    // el templo de arriba con su puerta y sus nichos
    cuerpo(PX, TOP, PZ, st * .7, st * .6, .16, .07, PIEDRA[1], .06);
    b.shape('box', V(PX, TOP + .16, PZ), V(st * .74, .025, st * .64), C(PI));
    b.shape('box', V(PX, TOP, PZ + st * .3 + .002), V(.08, .11, .01), C(NI));
    // la escalinata: escalones de verdad, alfardas con greca y tres plataformas de nichos sobre ella
    const Z0 = PZ + S0 / 2 + .42, Z1 = PZ + st / 2, NS = 16, W = .34;
    for (let i = 0; i < NS; i++) {
      const f = i / NS, y = T + f * (TOP - T), zf = Z0 + (Z1 - Z0) * f, hh = (TOP - T) / NS + .002;
      b.shape('box', V(PX, y, (zf + PZ) / 2), V(W, hh, zf - PZ), C(i % 2 ? '#d6c9ab' : '#cdbf9f'));
      for (const s of [-1, 1]) { b.shape('box', V(PX + s * (W / 2 + .035), y, (zf + .02 + PZ) / 2), V(.07, hh + .025, zf + .02 - PZ), C(PIEDRA[2])); if (i % 2) b.shape('box', V(PX + s * (W / 2 + .035), y + hh * .3, zf + .021), V(.04, .02, .006), C('#8a7a62')); }
    }
    for (const f of [.22, .5, .78]) {
      const y = T + f * (TOP - T), zf = Z0 + (Z1 - Z0) * f;
      b.shape('box', V(PX, y, zf - .03), V(.2, .09, .1), C(PIEDRA[3])); b.shape('box', V(PX, y + .09, zf - .03), V(.23, .018, .12), C(PI));
      for (let k = 0; k < 3; k++) b.shape('box', V(PX - .065 + k * .065, y + .025, zf + .021), V(.04, .045, .006), C(NI));
    }
    // visitantes subiendo y bajando, y arriba
    for (let i = 0; i < 6; i++) { const f = .08 + i * .15, s = i % 2 ? .1 : -.09; person(b, PX + s, Z0 + (Z1 - Z0) * f, i, f * (TOP - T) + .004); }
    person(b, PX - .1, PZ + .05, 3, TOP - T + .17); person(b, PX + .08, PZ + .02, 1, TOP - T + .17);
    busy.push({ x: PX, z: PZ, r: 1.05 }, { x: PX, z: Z0 - .2, r: .3 });
    // el Edificio 5 al oriente: plataforma de dos cuerpos con escalera al poniente y su templo
    const E5 = [1.55, -.25];
    cuerpo(E5[0], T, E5[1], .62, .7, .14, .09, PIEDRA[0]); cuerpo(E5[0], T + .14, E5[1], .48, .54, .13, .09, PIEDRA[2]);
    for (let i = 0; i < 6; i++) b.shape('box', V(E5[0] - .31 - .14 + i * .025, T, E5[1]), V(.3 - i * .05, .045 * (i + 1) * .9, .2), C('#d6c9ab'));
    cuerpo(E5[0] + .05, T + .27, E5[1], .26, .3, .12, 0, PIEDRA[1]);
    busy.push({ x: E5[0], z: E5[1], r: .5 });
    // el Edificio 3 al poniente, con restos de aplanado rojo
    const E3 = [-1.5, -.55];
    for (let i = 0; i < 3; i++) cuerpo(E3[0], T + i * .12, E3[1], .7 - i * .16, .62 - i * .14, .12, 0, i % 2 ? '#b8735a' : '#c4917a');
    for (let i = 0; i < 6; i++) b.shape('box', V(E3[0], T + i * .055, E3[1] + .31 + .2 - i * .04), V(.18, .06, .1), C('#d6c9ab'));
    busy.push({ x: E3[0], z: E3[1], r: .48 });
    // el juego de pelota sur: dos muros en talud con los tableros de relieve y la cancha de pasto
    const JX = -.95, JZ = 1.15, JA = .35, ca = Math.cos(JA), sa = Math.sin(JA);
    b.shape('box', V(JX, T - .002, JZ), V(.9, .008, .2), C('#9ec46a'), { rot: E(0, -JA, 0) });
    for (const s of [-1, 1]) {
      const x = JX - sa * s * .17, z = JZ + ca * s * .17;
      b.shape('box', V(x, T, z), V(.9, .1, .12), C(PIEDRA[s > 0 ? 0 : 2]), { rot: E(0, -JA, 0) });
      b.shape('box', V(x, T + .1, z), V(.94, .02, .14), C(PI), { rot: E(0, -JA, 0) });
      for (let k = 0; k < 3; k++) { const u = -.3 + k * .3, px = x + ca * u + sa * s * .062, pz = z + sa * u - ca * s * .062; b.shape('box', V(px, T + .02, pz), V(.14, .07, .006), C('#a89878'), { rot: E(0, -JA, 0) }); }
    }
    busy.push({ x: JX, z: JZ, r: .55 });
    // la plaza: el sendero de piedra al frente, los visitantes y el guía con su sombrilla
    strip(b, 0, Z0 + .05, .25, 2.2, .3, '#ddd2b8', T + .002);
    gente(b, r, 26, () => { const x = -1 + r() * 2.4, z = .2 + r() * 1.6; return hits(busy, x, z, .02) || !inF(x, z, .3) ? null : [x, z]; });
    const gx = .7, gz = .7; person(b, gx, gz, 5); b.shape('box', V(gx, T + .05, gz), V(.004, .06, .004), C('#3a3a3a')); b.shape('cone8', V(gx, T + .1, gz), V(.05, .025, .05), C('#e8433a'));
    for (let i = 0; i < 7; i++) { const a = i / 7 * 3.2 - .2; person(b, gx + Math.cos(a) * .13, gz + Math.sin(a) * .13, i + 1); }
    busy.push({ x: gx, z: gz, r: .18 });
    // la selva totonaca: solo en las orillas, suelta y con huecos
    grove(b, r, busy, { step: .26, keep: .5, test: (x, z) => Math.hypot(x, z - .1) > 1.9, plant: (x, z) => { const t = r(); if (t < .35) tree(b, x, T, z, 2.2 + r() * .5, r, ['#3f7a3e', '#4a8a44'][Math.floor(r() * 2)]); else if (t < .6) bigLeaf(b, x, T, z, 1.5, r); else if (t < .82) palm(b, x, T, z, 1.3, r); else ceiba(b, x, T, z, 1.1, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Voladores de Papantla =====================
  // Los voladores mandan: el palo altísimo con su bastidor arriba, donde el caporal toca la flauta y el tambor
  // parado en la punta, y los cuatro voladores colgados de cabeza dando vueltas al bajar (se mueven), con sus
  // trajes rojos y penachos; abajo, la gente en círculo mirando para arriba, la iglesia de Papantla y los puestos de
  // vainilla.
  function voladores7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8610);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 8610, 'town');
    const busy = [];
    const X = 0, Z = .2, HP = 2.1;
    b.shape('cyl12', V(X, T - .004, Z), V(1.25, .016, 1.15), C('#e4d8c4'));
    b.shape('cyl12', V(X, T, Z), V(.16, .05, .16), C('#a89a80'));
    b.shape('cyl12', V(X, T + .05, Z), V(.04, HP, .04), C('#8a6a48'));
    for (let i = 0; i < 12; i++) { const y = T + .2 + i * .15; bar(b, V(X - .04, y, Z), V(X + .04, y + .07, Z), .004, '#5a4430'); }
    b.shape('cyl12', V(X, T + HP + .02, Z), V(.07, .03, .07), C('#6a4a30'));
    person(b, X, Z, 0, HP + .05); b.shape('cone4', V(X, T + HP + .16, Z), V(.02, .04, .02), C('#e8433a'));
    busy.push({ x: X, z: Z, r: .25 });
    // la gente en círculo y los puestos de vainilla
    for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, d = .75 + (i % 2) * .14; person(b, X + Math.cos(a) * d, Z + Math.sin(a) * d * .92, i); }
    for (let i = 0; i < 4; i++) { const a = .5 + i * .45, x = X + Math.cos(a) * 1.15, z = Z + Math.sin(a) * 1.05; stall(b, x, z, -a, COLOR[i]); for (let k = 0; k < 4; k++) b.shape('box', V(x + (k - 1.5) * .02, T + .055, z), V(.008, .004, .06), C('#3a2418')); busy.push({ x, z, r: .12 }); }
    // la iglesia de Papantla detrás
    iglesia(b, -.3, -1.5, { w: .4, l: .7, h: .34, th: .78, towers: 1, tw: .14, col: '#f4ece0', front: '#efe4d0', trim: '#c8a878', dome: '#e8c060', r });
    busy.push({ x: -.3, z: -1.5, r: .5 });
    orilla(b, r, busy, (x, z) => Math.hypot(x - X, (z - Z) / .92) > 1.35, { casas: .3 });
    g.add(mesh(b));
    // los cuatro voladores que giran y van bajando, y el bastidor que gira
    const vb = new Builder();
    vb.shape('box', V(0, 0, 0), V(.34, .02, .34), C('#a0703f'));
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283, x = Math.cos(a) * .45, z = Math.sin(a) * .45; bar(vb, V(Math.cos(a) * .17, 0, Math.sin(a) * .17), V(x, -.5, z), .002, '#d8d0b0'); vb.shape('cyl6', V(x, -.6, z), V(.013, .05, .013), C('#c8352e')); vb.shape('oct1', V(x, -.61, z), V(.011, .011, .011), C('#c9926a')); vb.shape('cone4', V(x, -.66, z), V(.02, .05, .02), C(COLOR[i]), { rot: E(Math.PI, 0, 0) }); for (const s of [-1, 1]) vb.shape('box', V(x + Math.sin(a) * s * .03, -.58, z - Math.cos(a) * s * .03), V(.006, .05, .006), C('#c8352e'), { rot: E(0, 0, s * 1.2) }); }
    const giro = mesh(vb); g.add(giro);
    g.userData.update = t => { const f = (t * .06) % 1; giro.rotation.y = t * .9; giro.position.set(X, T + HP - .02 - f * 1.0, Z); giro.scale.set(1 + f * 1.4, 1, 1 + f * 1.4); };
    g.userData.update(0);
    return g;
  }

  // ===================== Pico de Orizaba =====================
  // El volcán manda: el cono altísimo, la montaña más alta de México, con la cumbre nevada y el glaciar que baja
  // en lenguas, las faldas de roca y luego el bosque de pinos; el albergue de montaña con los alpinistas en fila
  // subiendo por la arista; zacatonal en las faldas.
  function orizaba7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8620);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => FOR(k)), 8620, byMid((x, z) => Math.hypot(x, z + .4) < 1.6 ? 'grass' : 'forest'));
    const busy = [];
    const VX = 0, VZ = -.45, R = 1.65, H = 2.3;
    const hy = volcan(b, VX, VZ, R, H, 14, ['#8a7a6a', '#7e6e60', '#968676', '#a09080'], .34);
    for (let i = 0; i < 7; i++) { const a = -2.6 + i * .5, d = .5 + r() * .15; b.shape('box', V(VX + Math.cos(a) * d * .9, T + hy(VX + Math.cos(a) * d, VZ + Math.sin(a) * d) - .4, VZ + Math.sin(a) * d * .8), V(.08, .5, .05), C('#f4f6fa'), { rot: E(.5 * Math.sin(a), -a, 0) }); }
    b.shape('cyl12', V(VX, T + H - .05, VZ), V(.14, .06, .12), C('#d8dce4'));
    busy.push({ x: VX, z: VZ, r: R * .85 });
    // la ruta de los alpinistas
    for (let i = 0; i < 9; i++) { const f = .25 + i * .07, x = VX + .25 * (1 - f) + .08, z = VZ + R * .92 * (1 - f); person(b, x, z, i % 3, hy(x, z) + .005); }
    const ax = .55, az = .95, ay = T + hy(ax, az);
    b.shape('box', V(ax, ay, az), V(.22, .12, .16), C('#c8c0b0')); b.gable(ax, ay + .12, az, .26, .2, .1, C('#c8352e'), .3);
    // zacatonal y bosque
    grove(b, r, busy, { step: .22, keep: .7, test: (x, z) => hy(x, z) < .35, plant: (x, z) => { const y = T + hy(x, z); if (hy(x, z) > .12) b.shape('oct1', V(x, y + .02, z), V(.05, .03, .05), C('#b8a860')); else fir(b, x, y, z, 1.05 + r() * .35, r); busy.push({ x, z, r: .07 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== San Juan de Ulúa =====================
  // El fuerte manda: la fortaleza de piedra coralina en su islote, con los baluartes en las esquinas, las murallas
  // gruesas, el foso de agua de mar, el Caballero Alto (la torre) y las garitas; la bandera; el mar alrededor con
  // los barcos del puerto, la grúa del muelle a lo lejos y las lanchas que llevan a los visitantes.
  function ulua7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8630);
    const W = cunas(FLOWER7, (x, z) => Math.hypot(x, z + .15) < 1.25 ? 'beach' : 'sea'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, SIDE('water', 'water', 'beach', 'water', 'water', 'beach'), W.piso), 8630, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    const FX = 0, FZ = -.15, S = 1.0, H = .32, CO = ['#d8ccb4', '#cfc2a8', '#e0d4bc'];
    // el islote y el foso
    b.shape('cyl12', V(FX, YW - .02, FZ), V(1.15, YB - YW + .02, 1.05), C('#c8b898'));
    b.shape('box', V(FX, YB - .005, FZ), V(S + .32, .012, S + .32), C('#5aa8c0'));
    // las murallas y los baluartes en punta
    for (const [ax, az, bx, bz] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) { seg(b, FX + ax * S / 2, FZ + az * S / 2, FX + bx * S / 2, FZ + bz * S / 2, .12, H, CO[0], YB); seg(b, FX + ax * S / 2, FZ + az * S / 2, FX + bx * S / 2, FZ + bz * S / 2, .14, .03, '#b8ac94', YB + H); }
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const x = FX + sx * S / 2, z = FZ + sz * S / 2;
      b.shape('box', V(x, YB, z), V(.3, H + .04, .3), C(CO[1]), { rot: E(0, Math.PI / 4, 0) });
      b.shape('cyl12', V(x + sx * .12, YB + H + .04, z + sz * .12), V(.04, .1, .04), C(CO[2])); b.shape('cone8', V(x + sx * .12, YB + H + .14, z + sz * .12), V(.05, .05, .05), C('#b8ac94'));
      for (const d of [-1, 1]) b.shape('cyl12', V(x + sx * .1 + d * .05, YB + H, z + sz * .1 - d * .05), V(.014, .1, .014), C('#2a2a2a'), { rot: E(Math.PI / 2 * sz, 0, -Math.PI / 2 * sx * .5) });
    }
    // el patio, los cuarteles y el Caballero Alto
    b.shape('box', V(FX, YB + .01, FZ), V(S - .12, .012, S - .12), C('#e2d6be'));
    for (const [x, z, w, d] of [[FX - .22, FZ - .25, .35, .16], [FX + .25, FZ + .15, .16, .4]]) { b.shape('box', V(x, YB, z), V(w, .16, d), C(CO[2])); arcos(b, x - w / 2, z + d / 2 + .005, x + w / 2, z + d / 2 + .005, 3, .12, CO[2], true, YB); }
    b.shape('box', V(FX - .15, YB, FZ + .2), V(.24, .5, .24), C(CO[0])); for (const [ox, oz] of [[0, 1], [1, 0]]) b.shape('box', V(FX - .15 + ox * .121, YB + .34, FZ + .2 + oz * .121), V(oz ? .08 : .004, .1, ox ? .08 : .004), C('#3a3028'));
    b.shape('box', V(FX - .15, YB + .5, FZ + .2), V(.012, .3, .012), C('#d8d8d8')); for (let i = 0; i < 3; i++) b.shape('box', V(FX - .12 + i * .06, YB + .72, FZ + .2), V(.06, .08, .006), C(['#1f7a46', '#fbfaf4', '#c8352e'][i]), { sway: .3 });
    for (let i = 0; i < 12; i++) person(b, FX - .3 + r() * .6, FZ - .3 + r() * .6, i, YB - T + .012);
    busy.push({ x: FX, z: FZ, r: 1.2 });
    // el mar: espuma en la orilla del islote, barcos y lanchas
    for (const [x, z] of puntos(.15, r)) if (mar(x, z) && !mar(x * .87, (z + .15) * .87 - .15) && r() < .7) foam(b, x, YW + .004, z, .07, r() * 6.28);
    espuma(b, r, mar, 12);
    for (const [x, z, a] of [[1.6, -1.2, .3], [-1.7, .9, -.4]]) if (mar(x, z) && inF(x, z, .2)) { b.shape('box', V(x, YW, z), V(.18, .08, .55), C('#3a4a5a'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .08, z), V(.14, .1, .2), C('#f4efe6'), { rot: E(0, a, 0) }); for (let k = 0; k < 3; k++) b.shape('box', V(x + Math.sin(a) * (k - 1) * .12, YW + .08, z + Math.cos(a) * (k - 1) * .12 + .15), V(.1, .06, .08), C(COLOR[k]), { rot: E(0, a, 0) }); }
    for (const [x, z, a] of [[.9, 1.4, .5], [-1.2, -1.6, 1.2]]) if (mar(x, z) && inF(x, z, .1)) { boat(b, x, YW + .012, z, a, '#fbf6ec'); person(b, x, z, 2, YW - T + .02); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Malecón de Veracruz =====================
  // El malecón manda: el paseo junto al mar con su balaustrada, las palmas y la gente caminando, el Edificio de
  // Faros con su torre del faro antiguo, los vendedores de globos y de raspados; al fondo, el mar del puerto con el
  // barco grande, los remolcadores y las lanchas del paseo; adelante, la calle con los portales.
  function malecon7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8640);
    const W = cunas(FLOWER7, (x, z) => z < -.6 ? 'sea' : 'town'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, SIDE('town', 'town', 'town', 'beach', 'beach', 'beach'), W.piso), 8640, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    // la orilla del malecón: el muro y la balaustrada siguiendo las cuñas
    const borde = []; for (const [x, z] of puntos(.12, r)) if (!mar(x, z) && junto(at, x, z, 'sea', .13)) borde.push([x, z]);
    for (const [x, z] of borde) { b.shape('box', V(x, YW - .02, z), V(.13, T - YW + .03, .13), C('#c8bca8')); b.shape('box', V(x, T, z), V(.1, .07, .1), C('#efe8da')); b.shape('box', V(x, T + .07, z), V(.12, .012, .12), C('#d8d0c0')); }
    // el paseo, palmas y gente
    for (const [x, z] of puntos(.2, r)) { if (mar(x, z) || junto(at, x, z, 'sea', .13) || !junto(at, x, z, 'sea', .5)) continue; const t = r(); if (t < .18) { palm(b, x, T, z, 1.5, r); busy.push({ x, z, r: .08 }); } else if (t < .5) person(b, x, z, Math.floor(r() * 6)); }
    globero(b, r, -.4, -.05); globero(b, r, .9, .1);
    // el Edificio de Faros con su torre
    const FX = -1.2, FZ = .65;
    b.shape('box', V(FX, T, FZ), V(.7, .3, .45), C('#f2e8d0')); b.shape('box', V(FX, T + .3, FZ), V(.74, .03, .49), C('#c8b898'));
    for (let i = 0; i < 5; i++) b.shape('box', V(FX - .28 + i * .14, T + .1, FZ + .227), V(.06, .12, .004), C('#4a5a6a'));
    b.shape('box', V(FX + .2, T + .3, FZ - .05), V(.16, .55, .16), C('#f2e8d0')); b.shape('cyl12', V(FX + .2, T + .85, FZ - .05), V(.07, .08, .07), C('#f2e6a0')); b.shape('cone8', V(FX + .2, T + .93, FZ - .05), V(.08, .08, .08), C('#c8352e'));
    busy.push({ x: FX, z: FZ, r: .45 });
    // los portales de enfrente y la calle
    strip(b, -2.4, 1.35, 2.4, 1.35, .26, '#9a8f80', T + .003); busyLine(busy, -2.4, 1.35, 2.4, 1.35, .14);
    portales(b, r, busy, -.6, 1.85, 1.6, 1.85, 0, -1, CASAS);
    for (let i = 0; i < 4; i++) carA(b, -1.4 + i * .9, 1.35 + (i % 2 ? .05 : -.05), 0, COLOR[i]);
    gente(b, r, 10, () => { const x = -1.5 + r() * 3, z = .8 + r() * .4; return hits(busy, x, z) || mar(x, z) ? null : [x, z]; });
    // el mar del puerto con su barco y lanchas
    espuma(b, r, mar, 14);
    const SX = .7, SZ = -1.75; if (mar(SX, SZ)) { b.shape('box', V(SX, YW - .02, SZ), V(1.2, .14, .26), C('#2f4a6a')); b.shape('box', V(SX + .1, YW + .12, SZ), V(.5, .14, .2), C('#f4efe6')); b.shape('box', V(SX + .25, YW + .26, SZ), V(.06, .14, .06), C('#c8352e')); for (let k = 0; k < 5; k++) b.shape('box', V(SX - .45 + k * .1, YW + .12, SZ), V(.08, .07, .2), C(COLOR[k])); }
    for (const [x, z, a] of [[-1.0, -1.3, .4], [-.3, -2.2, -.6], [1.7, -.9, 1.1]]) if (mar(x, z) && inF(x, z, .1)) { boat(b, x, YW + .012, z, a, CASAS[Math.floor(r() * 9)]); person(b, x, z, 1, YW - T + .02); }
    orilla(b, r, busy, (x, z) => !mar(x, z) && z > 1.6 && !hits(busy, x, z), { casas: .1 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Museo de Antropología de Xalapa =====================
  // Las cabezas mandan: el jardín en terrazas escalonadas que bajan, con las cabezas colosales olmecas de basalto
  // oscuro sobre el pasto, sus cascos y caras; el edificio largo y bajo del museo con sus techos escalonados y los
  // ventanales; los visitantes; jacarandas y helechos.
  function xalapa7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8650);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('grass', 'grass', 'town', 'grass', 'grass', 'town')(k)), 8650, 'grass');
    const busy = [];
    const nivel = z => z < -1.0 ? .3 : z < -.2 ? .2 : z < .6 ? .1 : 0;
    // las terrazas de pasto con sus muros
    for (const [z0, z1, y] of [[-2.6, -1.0, .3], [-1.0, -.2, .2], [-.2, .6, .1]]) for (let x = -2.4; x < 2.5; x += .3) { const zm = (z0 + z1) / 2; if (!inF(x, zm, .08) && !inF(x, z1 - .1, .08)) continue; b.shape('box', V(x, T - .02, Math.max(z0, -2.4) / 2 + z1 / 2), V(.31, y + .02, z1 - Math.max(z0, -2.4)), C(['#8ab860', '#84b25a'][Math.round(x * 3) & 1])); b.shape('box', V(x, T - .02, z1), V(.31, y + .03, .03), C('#c8c0b0')); }
    // el museo largo y bajo, atrás
    const MZ = -1.7, MY = T + .3;
    for (let k = 0; k < 4; k++) { const x = -1.2 + k * .8; if (!inF(x, MZ, .25)) continue; b.shape('box', V(x, MY, MZ), V(.78, .2 + k % 2 * .05, .5), C('#e8e4dc')); b.shape('box', V(x, MY + .2 + k % 2 * .05, MZ), V(.8, .03, .52), C('#a8a8a0')); b.shape('box', V(x, MY + .05, MZ + .251), V(.6, .1, .004), C('#7fa8c0')); }
    busy.push({ x: 0, z: MZ, r: .05 }); busyLine(busy, -1.6, MZ, 1.6, MZ, .35);
    // las cabezas colosales en las terrazas
    const cabeza = (x, z, s, rot) => {
      const y = T + nivel(z), c = Math.cos(rot), sn = Math.sin(rot);
      b.shape('box', V(x, y, z), V(.32 * s, .06 * s, .3 * s), C('#8a8a80'));
      b.shape('oct1', V(x, y + .22 * s, z), V(.17 * s, .19 * s, .16 * s), C('#4a4a46'), { rot: E(0, rot, 0) });
      b.shape('oct1', V(x, y + .37 * s, z), V(.18 * s, .08 * s, .17 * s), C('#424240'), { rot: E(0, rot, 0) });
      const fx = sn * .14 * s, fz = c * .14 * s;
      for (const d of [-1, 1]) b.shape('box', V(x + fx + c * d * .05 * s, y + .26 * s, z + fz - sn * d * .05 * s), V(.04 * s, .015 * s, .01 * s), C('#2e2e2c'), { rot: E(0, rot, 0) });
      b.shape('box', V(x + fx * 1.08, y + .2 * s, z + fz * 1.08), V(.05 * s, .05 * s, .03 * s), C('#3e3e3a'), { rot: E(0, rot, 0) });
      b.shape('box', V(x + fx, y + .13 * s, z + fz), V(.09 * s, .025 * s, .01 * s), C('#2e2e2c'), { rot: E(0, rot, 0) });
      busy.push({ x, z, r: .22 * s });
    };
    cabeza(0, .15, 1.6, 0); cabeza(-1.05, -.55, 1.25, .4); cabeza(1.05, -.6, 1.25, -.4); cabeza(-.55, 1.15, 1.05, .2); cabeza(.75, 1.2, 1.1, -.25);
    gente(b, r, 18, () => { const x = -1.6 + r() * 3.2, z = -1.3 + r() * 2.8; return hits(busy, x, z) || !inF(x, z, .1) ? null : [x, z, nivel(z)]; });
    grove(b, r, busy, { step: .3, keep: .38, test: (x, z) => Math.abs(x) > 1.4 || z > 1.6, plant: (x, z) => { const y = T + nivel(z); if (r() < .5) jacaranda(b, x, z, 1.1, r); else bigLeaf(b, x, y, z, 1.2, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Zempoala =====================
  // El Templo Mayor manda: el basamento escalonado blanco de piedra bola y estuco con su escalinata ancha y el
  // templo arriba; a su lado, Las Chimeneas con sus columnas medio redondas, el templo redondo de Ehécatl y la
  // muralla almenada que encierra la plaza; los visitantes; potrero y palmas afuera.
  function cempoala7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8660);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('grass', 'forest', 'grass', 'grass', 'forest', 'grass')(k)), 8660, 'grass');
    const busy = [];
    const BL = ['#eee8dc', '#e4ddce', '#f2ede2'];
    // el Templo Mayor
    const TX = -.2, TZ = -.75;
    for (let i = 0; i < 5; i++) { const s = 1.1 - i * .17; b.shape('box', V(TX, T + i * .13, TZ), V(s, .13, s * .85), C(BL[i % 3])); b.shape('box', V(TX, T + i * .13 + .1, TZ + s * .425), V(s, .03, .01), C('#b8ae9a')); }
    b.shape('box', V(TX, T, TZ + .45), V(.4, .62, .4), C('#d8d0c0'), { rot: E(-.9, 0, 0) });
    b.shape('box', V(TX, T + .65, TZ - .05), V(.32, .16, .24), C(BL[0])); b.shape('box', V(TX, T + .65, TZ + .07), V(.08, .1, .004), C('#3a2e26'));
    for (let i = 0; i < 4; i++) person(b, TX + (i % 2 ? .05 : -.05), TZ + .65 - i * .1, i, .05 + i * .14);
    busy.push({ x: TX, z: TZ, r: .7 });
    // Las Chimeneas: basamento con columnas medio redondas
    const CX = 1.0, CZ = -.2;
    for (let i = 0; i < 3; i++) b.shape('box', V(CX, T + i * .1, CZ), V(.6 - i * .1, .1, .5 - i * .08), C(BL[i]));
    for (let i = 0; i < 5; i++) b.shape('cyl12', V(CX - .2 + i * .1, T + .3, CZ + .1), V(.035, .2, .035), C(BL[1]));
    busy.push({ x: CX, z: CZ, r: .4 });
    // el templo redondo de Ehécatl
    const EX = -1.05, EZ = .45;
    for (let i = 0; i < 4; i++) b.shape('cyl12', V(EX, T + i * .09, EZ), V(.32 - i * .06, .09, .32 - i * .06), C(BL[i % 3]));
    b.shape('box', V(EX, T, EZ + .3), V(.14, .34, .2), C('#d8d0c0'), { rot: E(-.8, 0, 0) });
    busy.push({ x: EX, z: EZ, r: .36 });
    // la muralla almenada de la plaza
    const MW = [[-1.6, 1.2], [1.55, 1.2], [1.6, -1.2]];
    for (let i = 0; i < MW.length - 1; i++) { const [ax, az] = MW[i], [bx, bz] = MW[i + 1]; seg(b, ax, az, bx, bz, .05, .1, BL[0]); const L = Math.hypot(bx - ax, bz - az), n = Math.floor(L / .1); for (let k = 0; k <= n; k++) if (k % 2 === 0) b.shape('box', V(ax + (bx - ax) * k / n, T + .1, az + (bz - az) * k / n), V(.04, .04, .04), C(BL[0])); }
    gente(b, r, 18, () => { const x = -1.3 + r() * 2.7, z = -.1 + r() * 1.2; return hits(busy, x, z) ? null : [x, z]; });
    grove(b, r, busy, { step: .3, keep: .38, test: (x, z) => z > 1.3 || (z < -1.3 && Math.abs(x) > .8) || Math.abs(x) > 1.7, plant: (x, z) => { if (r() < .5) palm(b, x, T, z, 1.3, r); else tree(b, x, T, z, 2.0, r, '#4f8a42'); busy.push({ x, z, r: .1 }); } });
    for (let i = 0; i < 3; i++) cow(b, .6 + i * .25, T, 1.65 + (i % 2) * .15, r() * 6, r);
    g.add(mesh(b));
    return g;
  }

  // ===================== Cascada de Texolo =====================
  // La cascada manda: en el bosque de niebla de Xico, el agua cae alta y blanca por la pared de roca cubierta de
  // helechos y musgo hasta la poza; el río sigue en diagonal entre piedras; el puente colgante de un lado al otro
  // con la gente; la neblina y el bosque tupido con helechos arborescentes.
  function texolo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8670);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('forest', 'forest', 'water', 'forest', 'forest', 'water')(k)), 8670, 'forest');
    const busy = [];
    const rio = x => -x * .55 + .15; // el río va de noreste a suroeste (z según x)
    // la pared de la cascada al noreste
    const PX = 1.0, PZ = -.9, HW = 1.15;
    for (let i = 0; i < 18; i++) { const a = Math.PI * .65 + i / 17 * Math.PI * 1.0, x = PX + Math.cos(a) * .7, z = PZ + Math.sin(a) * .6; if (!inF(x, z, .05)) continue; const h = HW * (.8 + r() * .2); b.shape('box', V(x, T - .02, z), V(.3, h, .28), C(['#7a7062', '#6e6458', '#86796a'][i % 3]), { rot: E(0, -a, 0) }); b.shape('box', V(x, T - .02 + h, z), V(.29, .03, .27), C('#5f8a44')); for (let k = 0; k < 2; k++) b.shape('oct1', V(x - Math.cos(a) * .15, T + h * (.3 + k * .3), z - Math.sin(a) * .14), V(.07, .05, .03), C('#5f9a48'), { rot: E(0, -a, 0) }); busy.push({ x, z, r: .18 }); }
    // la caída alta y blanca
    for (let i = 0; i < 8; i++) b.shape('box', V(PX - .05 + Math.sin(i) * .01, T + i * HW / 8, PZ + .02), V(.12, HW / 8 + .01, .03), C(i % 2 ? '#eef8fa' : '#dcf0f4'));
    for (let i = 0; i < 7; i++) b.shape('oct1', V(PX - .05 + (r() - .5) * .3, T + .05 + i * .06, PZ + .2 + r() * .12), V(.12, .06, .09), C('#f4fafb'), { sway: .8 });
    b.shape('cyl12', V(PX - .05, T - .004, PZ + .3), V(.45, .02, .35), C('#5aa8a0'));
    // el río en diagonal con piedras
    for (let x = PX - .3; x > -2.6; x -= .2) strip(b, x, rio(x), x - .2, rio(x - .2), .32, '#5aa8a0', T - .002, .02);
    for (let i = 0; i < 12; i++) { const x = -2 + r() * 2.6; b.shape('ico0', V(x, T + .01, rio(x) + (r() - .5) * .3), V(.05, .03, .04), C(PIEDRA[i % 4])); }
    busyLine(busy, PX - .3, rio(PX - .3), -2.5, rio(-2.5), .25);
    // el puente colgante y la gente
    const bx = -.5, A = [bx - .25, rio(bx) - .45], B = [bx + .25, rio(bx) + .45];
    for (const P of [A, B]) for (const s of [-1, 1]) b.shape('box', V(P[0] + s * .06, T, P[1]), V(.02, .22, .02), C('#6a4a30'));
    for (let i = 0; i <= 10; i++) { const f = i / 10, x = A[0] + (B[0] - A[0]) * f, z = A[1] + (B[1] - A[1]) * f, y = T + .08 - Math.sin(f * Math.PI) * .05; b.shape('box', V(x, y, z), V(.13, .01, .05), C('#9a7048'), { rot: E(0, -Math.atan2(B[1] - A[1], B[0] - A[0]), 0) }); if (i % 3 === 1) person(b, x, z, i, y - T + .01); }
    gente(b, r, 10, () => { const x = -.4 + r() * 1.3, z = PZ + .55 + r() * .6; return hits(busy, x, z) || !inF(x, z, .1) ? null : [x, z]; });
    // la neblina y el bosque de niebla
    for (let i = 0; i < 10; i++) b.shape('oct1', V(-1.5 + r() * 3, T + .5 + r() * .4, -1.5 + r() * 2.5), V(.35, .06, .2), C('#f4f6f6'), { sway: .6 });
    grove(b, r, busy, { step: .22, keep: .7, test: (x, z) => Math.abs(z - rio(x)) > .3, plant: (x, z) => { const t = r(); if (t < .4) tree(b, x, T, z, 2.0 + r() * .4, r, '#3f7a3e'); else if (t < .7) { b.shape('trunk', V(x, T, z), V(.012, .16, .012), C('#5a4430')); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; b.shape('box', V(x + Math.cos(a) * .05, T + .17, z + Math.sin(a) * .05), V(.1, .006, .025), C('#4f8a3e'), { rot: E(0, -a, -.4) }); } } else fir(b, x, T, z, 1.0 + r() * .3, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Tlacotalpan =====================
  // Los portales mandan: las casas de un piso con sus portales de columnas, cada una de un color fuerte distinto
  // (amarillo, rosa, azul, verde), alrededor de la plaza con el kiosko y la iglesia de la Candelaria; al frente, el
  // río Papaloapan con su embarcadero y las lanchas; jarochos paseando.
  function tlacotalpan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8680);
    const W = cunas(FLOWER7, (x, z) => z > 1.15 + x * .2 ? 'water' : 'town'), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => ['water', 'water', 'town', 'town', 'town', 'town'][k]), 8680, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    // casa de portal: un piso, columnas al frente, techo de teja
    const casaPortal = (x, z, w, rot, col) => { const c = Math.cos(rot), s = Math.sin(rot); b.shape('box', V(x, T, z), V(w, .2, .2), C(col), { rot: E(0, rot, 0) }); b.shape('box', V(x + s * .17, T + .19, z + c * .17), V(w, .02, .16), C(col), { rot: E(0, rot, 0) }); b.gable(x + s * .05, T + .21, z + c * .05, w + .02, .4, .08, C('#b8543a'), rot); const n = Math.max(2, Math.round(w / .1)); for (let i = 0; i <= n; i++) { const u = -w / 2 + i * w / n; b.shape('cyl12', V(x + c * u + s * .24, T, z - s * u + c * .24), V(.012, .19, .012), C('#fbf8f0')); } b.shape('box', V(x + s * .101, T, z + c * .101), V(.06, .12, .004), C('#5a3a28'), { rot: E(0, rot, 0) }); busy.push({ x: x + s * .1, z: z + c * .1, r: w * .5 }); };
    // la plaza con el kiosko y la iglesia
    b.shape('box', V(-.1, T - .004, -.2), V(1.5, .014, 1.3), C('#e4d8c4'));
    kiosko(b, -.1, -.15, 1.0, '#c8432e'); busy.push({ x: -.1, z: -.15, r: .3 });
    for (const [x, z] of [[-.6, .25], [.4, .25], [-.6, -.6], [.4, -.6]]) { bed(b, x, z, .3, .2); palm(b, x, T, z, 1.3, r); busy.push({ x, z, r: .18 }); }
    iglesia(b, -.15, -1.55, { w: .42, l: .7, h: .36, th: .82, towers: 1, tw: .14, col: '#f6f0e4', front: '#a6d8e8', trim: '#fbf8f0', dome: '#e8c060', r });
    busy.push({ x: -.15, z: -1.55, r: .5 });
    // las casas de portal de colores, rodeando la plaza por dentro
    let i = 0;
    for (const [x, z, rot] of [[-1.25, -.55, Math.PI / 2], [-1.25, .1, Math.PI / 2], [1.05, -.55, -Math.PI / 2], [1.05, .1, -Math.PI / 2], [1.0, -1.2, -Math.PI / 2], [-1.2, -1.2, Math.PI / 2], [-.75, .85, Math.PI], [.4, .8, Math.PI]]) { if (!inF(x, z, .25) || agua(x, z)) continue; casaPortal(x, z, .55, rot, CASAS[i++ % CASAS.length]); }
    gente(b, r, 20, () => { const x = -.9 + r() * 1.6, z = -1.0 + r() * 1.5; return hits(busy, x, z) ? null : [x, z]; });
    // el río con el embarcadero y lanchas
    for (const [x, z] of puntos(.15, r)) if (agua(x, z) && junto(at, x, z, 'town', .15) && r() < .4) b.shape('oct1', V(x, YW + .004, z), V(.04, .006, .035), C('#5f9a4a'));
    const ex = .1, ez = 1.45; b.shape('box', V(ex, YW + .03, ez + .1), V(.14, .02, .5), C('#9a6a40'));
    for (const [x, z, a] of [[.35, 1.65, .3], [-.3, 1.75, -.2], [1.1, 1.75, .8]]) if (agua(x, z)) { boat(b, x, YW + .012, z, a, CASAS[Math.floor(r() * 9)]); person(b, x, z, 2, YW - T + .02); }
    orilla(b, r, busy, (x, z) => !agua(x, z) && (Math.abs(x) > 1.6 || z < -1.9), { casas: .2 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Salto de Eyipantla =====================
  // La cascada manda: el salto ancho en herradura, una cortina de muchos chorros blancos que caen del río al
  // fondo, con la nube de brisa abajo; el río sigue hacia el frente; la escalinata larga que baja por la ladera con
  // los visitantes; platanares y árboles grandes en las orillas.
  function eyipantla7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8690);
    const W = cunas(FLOWER7, (x, z) => Math.abs(x + z * .05) < .55 ? 'water' : 'forest'), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => ['forest', 'water', 'forest', 'forest', 'water', 'forest'][k]), 8690, W.piso);
    const busy = [];
    const CZ = -.55, H = .62;
    // la herradura: el borde de roca alto con el río de arriba detrás
    for (let i = 0; i < 24; i++) { const a = Math.PI * 1.05 + i / 23 * Math.PI * .9, x = Math.cos(a) * 1.15, z = CZ + Math.sin(a) * .75; if (!inF(x, z, .04)) continue; b.shape('box', V(x, T - .02, z), V(.28, H + .02, .26), C(['#7a7062', '#6e6458', '#86796a'][i % 3]), { rot: E(0, -a, 0) }); b.shape('box', V(x, T + H, z), V(.27, .02, .25), C('#5f8a44')); busy.push({ x, z, r: .16 }); }
    for (let x = -2.4; x < 2.5; x += .24) for (let z = -2.6; z < CZ - .7; z += .24) { if (!inF(x, z, .04)) continue; const w = Math.abs(x) < .55; b.shape('box', V(x, T - .02, z), V(.25, H + (w ? -.02 : .02), .25), C(w ? '#5aa8a0' : '#7a7062')); if (!w) b.shape('box', V(x, T + H, z), V(.24, .02, .24), C('#5f8a44')); }
    // la cortina de chorros
    for (let i = 0; i < 22; i++) { const a = Math.PI * 1.1 + i / 21 * Math.PI * .8, x = Math.cos(a) * 1.0, z = CZ + Math.sin(a) * .62 + .06; b.shape('box', V(x, T, z), V(.09, H, .03), C(i % 2 ? '#eef8fa' : '#dcf0f4'), { rot: E(0, -a + Math.PI / 2, 0) }); }
    for (let i = 0; i < 14; i++) { const a = Math.PI * 1.1 + r() * Math.PI * .8, x = Math.cos(a) * .8, z = CZ + Math.sin(a) * .45 + .15; b.shape('oct1', V(x, T + .05 + r() * .15, z), V(.16, .07, .1), C('#f4fafb'), { sway: .8 }); }
    b.shape('cyl12', V(0, T - .004, CZ), V(1.0, .02, .6), C('#5aa8a0'));
    // la escalinata por la ladera de la derecha con visitantes
    for (let i = 0; i < 9; i++) { const x = 1.5 - i * .02, z = 1.3 - i * .2, y = Math.min(H, i * .07); b.shape('box', V(x, T - .01, z), V(.16, y + .02, .2), C('#c8bca4')); person(b, x, z, i, y + .01); }
    gente(b, r, 8, () => { const x = .7 + r() * .5, z = .1 + r() * .6; return hits(busy, x, z) || at(x, z) === 'water' ? null : [x, z]; });
    // platanares y árboles grandes
    grove(b, r, busy, { step: .24, keep: .6, test: (x, z) => at(x, z) !== 'water' && z > CZ - .65, plant: (x, z) => { const t = r(); if (t < .45) bigLeaf(b, x, T, z, 1.5, r); else if (t < .75) tree(b, x, T, z, 2.1, r, '#3f7a3e'); else palm(b, x, T, z, 1.2, r); busy.push({ x, z, r: .09 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Laguna de Catemaco =====================
  // La laguna manda: el agua verde grande al frente con la Isla de los Monos (los changos en los árboles), las
  // lanchas del paseo y los pescadores; en la orilla, el malecón con la basílica de la Virgen del Carmen, la choza
  // del brujo con sus amuletos y los puestos; la selva de Los Tuxtlas detrás.
  function catemaco7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8700);
    const W = cunas(FLOWER7, (x, z) => z > -.35 + x * .15 ? 'water' : 'forest'), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => ['water', 'water', 'water', 'forest', 'forest', 'forest'][k]), 8700, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    // la Isla de los Monos
    const IX = .3, IZ = 1.3;
    b.shape('cyl12', V(IX, YW - .02, IZ), V(.42, T - YW + .03, .32), C('#a89870'));
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283, x = IX + Math.cos(a) * .2, z = IZ + Math.sin(a) * .14; tree(b, x, T, z, 2.0, r, '#3f7a3e'); }
    for (let k = 0; k < 5; k++) { const a = r() * 6.283; monkey(b, IX + Math.cos(a) * .25, T + .1 + r() * .1, IZ + Math.sin(a) * .18, r); }
    busy.push({ x: IX, z: IZ, r: .45 });
    // lanchas del paseo y pescadores
    for (const [x, z, a] of [[-.7, .9, .4], [1.3, 1.5, -.6], [-1.4, 1.6, .9], [.9, .35, 1.3]]) if (agua(x, z) && inF(x, z, .1)) { boat(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 7)]); for (let k = 0; k < 2; k++) person(b, x + k * .02, z + k * .04, k + 1, YW - T + .02); }
    for (const [x, z] of puntos(.15, r)) if (agua(x, z) && junto(at, x, z, 'forest', .15) && r() < .3) b.shape('oct1', V(x, YW + .004, z), V(.04, .006, .035), C('#5f9a4a'));
    // la orilla: el malecón, la basílica, la choza del brujo y los puestos
    const borde = []; for (const [x, z] of puntos(.14, r)) if (!agua(x, z) && junto(at, x, z, 'water', .14)) borde.push([x, z]);
    for (const [x, z] of borde) { b.shape('box', V(x, YW - .02, z), V(.15, T - YW + .025, .15), C('#c8bca8')); if (r() < .35) person(b, x, z, Math.floor(r() * 6)); }
    iglesia(b, -.6, -1.1, { w: .42, l: .72, h: .36, th: .85, towers: 2, tw: .14, col: '#fbf8f0', front: '#f2e8a8', trim: '#c8a860', dome: '#e8c060', r });
    busy.push({ x: -.6, z: -1.1, r: .5 });
    const bx = .7, bz = -.75; b.shape('cyl12', V(bx, T, bz), V(.15, .12, .15), C('#c8a870')); b.shape('cone8', V(bx, T + .12, bz), V(.2, .14, .2), C('#a8904a')); for (let k = 0; k < 5; k++) b.shape('oct1', V(bx - .12 + k * .06, T + .1, bz + .16), V(.01, .02, .01), C(['#e8433a', '#1a1a1a', '#f2c230'][k % 3])); person(b, bx, bz + .22, 6);
    busy.push({ x: bx, z: bz, r: .22 });
    for (let k = 0; k < 3; k++) { const x = -1.5 + k * .3, z = -.55; stall(b, x, z, 0, COLOR[k + 2]); busy.push({ x, z, r: .1 }); }
    grove(b, r, busy, { step: .24, keep: .62, test: (x, z) => !agua(x, z) && !junto(at, x, z, 'water', .25), plant: (x, z) => { const t = r(); if (t < .4) tree(b, x, T, z, 2.1, r, '#3f7a3e'); else if (t < .7) bigLeaf(b, x, T, z, 1.4, r); else palm(b, x, T, z, 1.2, r); busy.push({ x, z, r: .09 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Coatepec =====================
  // El café manda: la plaza del pueblo cafetalero con la parroquia de San Jerónimo, el kiosko y los cafés con sus
  // mesitas bajo los portales; al poniente y al norte, el cafetal en la ladera bajo la sombra de los árboles, con
  // los cortadores de canastas y los costales de café cereza; las orquídeas y la neblina.
  function coatepec7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8710);
    const ladera = (x, z) => x < -.6 || z < -1.0;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => ['town', 'town', 'forest', 'forest', 'forest', 'town'][k]), 8710, byMid((x, z) => ladera(x, z) ? 'forest' : 'town'));
    const busy = [];
    // la plaza, la parroquia y el kiosko
    const PX = .65, PZ = .45;
    b.shape('box', V(PX, T - .004, PZ), V(1.5, .014, 1.4), C('#e4d8c4'));
    iglesia(b, PX + .1, -.5, { w: .42, l: .72, h: .36, th: .85, towers: 2, tw: .14, col: '#f4ece0', front: '#f2dcc0', trim: '#c8a878', dome: '#e8c060', r });
    busy.push({ x: PX + .1, z: -.5, r: .5 });
    kiosko(b, PX, PZ + .25, 1.0, '#5a7a5a'); busy.push({ x: PX, z: PZ + .25, r: .3 });
    for (const [x, z] of [[PX - .5, PZ - .2], [PX + .55, PZ - .1], [PX - .5, PZ + .75], [PX + .55, PZ + .8]]) { bed(b, x, z, .3, .22); laurel(b, x, z, 1.15, r); busy.push({ x, z, r: .2 }); }
    // los cafés con mesitas bajo el portal
    portales(b, r, busy, 1.55, 1.4, 1.55, -.2, -1, 0, CASAS);
    for (let k = 0; k < 4; k++) { const x = 1.2, z = .0 + k * .35; b.shape('cyl12', V(x, T, z), V(.04, .05, .04), C('#fbf6ec')); b.shape('cyl12', V(x, T + .05, z), V(.012, .012, .012), C('#5a2e1e')); for (const s of [-1, 1]) person(b, x + s * .07, z, k + (s > 0 ? 2 : 0)); }
    gente(b, r, 18, () => { const x = PX - .6 + r() * 1.2, z = PZ - .5 + r() * 1.4; return hits(busy, x, z) ? null : [x, z]; });
    // el cafetal en la ladera: matas de café bajo árboles de sombra, cortadores y costales
    grove(b, r, busy, { step: .17, keep: .82, test: ladera, plant: (x, z) => { if (r() < .2) tree(b, x, T, z, 2.2, r, '#3f7a3e'); else coffee(b, x, T, z, 1.3, r); busy.push({ x, z, r: .06 }); } });
    for (let k = 0; k < 6; k++) { const x = -1.2 - r() * .8, z = -.8 + r() * 1.6; if (inF(x, z, .1)) { person(b, x, z, k); b.shape('cyl12', V(x + .03, T + .03, z + .02), V(.02, .025, .02), C('#c8a060')); } }
    for (let k = 0; k < 4; k++) b.shape('cyl12', V(-.45 + k * .08, T, .9), V(.04, .09, .04), C('#c8b088'));
    for (let i = 0; i < 6; i++) b.shape('oct1', V(-2 + r() * 2, T + .45 + r() * .3, -1.8 + r() * 1.5), V(.3, .05, .18), C('#f4f6f6'), { sway: .6 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cofre de Perote =====================
  // La montaña manda: el volcán de cima chata con su peñasco en forma de cofre (la caja de roca) arriba y las
  // antenas a un lado; las faldas cubiertas de pinos y oyameles, el zacatonal y las rocas cerca de la cumbre; el
  // camino de terracería que sube en curvas con la camioneta y los excursionistas.
  function cofre7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8720);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => ['forest', 'forest', 'forest', 'grass', 'forest', 'forest'][k]), 8720, 'forest');
    const busy = [];
    const VX = 0, VZ = -.35;
    const hy = volcan(b, VX, VZ, 1.75, 1.35, 11, ['#7e7466', '#8a7e70', '#746a5e']);
    const Y = T + hy(VX, VZ);
    // el cofre: la caja de roca en la cima y las antenas
    b.shape('box', V(VX + .1, Y - .05, VZ - .05), V(.42, .36, .28), C('#6a625a'), { rot: E(0, .2, 0) }); b.shape('box', V(VX + .1, Y + .31, VZ - .05), V(.44, .03, .3), C('#5e564e'), { rot: E(0, .2, 0) });
    for (let k = 0; k < 3; k++) { const x = VX - .3 + k * .08, z = VZ + .05; b.shape('box', V(x, Y - .05, z), V(.012, .5 - k * .08, .012), C('#c8c8c8')); for (let j = 0; j < 4; j++) b.shape('box', V(x, Y + .1 + j * .09, z), V(.05, .005, .005), C('#c8c8c8')); }
    b.shape('box', V(VX - .25, Y - .05, VZ + .2), V(.14, .08, .12), C('#e8e4dc'));
    busy.push({ x: VX, z: VZ, r: .45 });
    // el camino en curvas con la camioneta y los excursionistas
    const P = [[1.3, 1.6], [-.5, 1.0], [.7, .45], [-.2, .05], [.15, -.15]];
    for (let i = 0; i < P.length - 1; i++) { for (let k = 0; k < 7; k++) { const f0 = k / 7, f1 = (k + 1) / 7, x0 = P[i][0] + (P[i + 1][0] - P[i][0]) * f0, z0 = P[i][1] + (P[i + 1][1] - P[i][1]) * f0, x1 = P[i][0] + (P[i + 1][0] - P[i][0]) * f1, z1 = P[i][1] + (P[i + 1][1] - P[i][1]) * f1; strip(b, x0, z0, x1, z1, .1, '#a8987c', T + hy((x0 + x1) / 2, (z0 + z1) / 2) + .004, .008); } busyLine(busy, ...P[i], ...P[i + 1], .08); }
    { const x = -.1, z = .82; b.shape('box', V(x, T + hy(x, z) + .005, z), V(.1, .04, .05), C('#c8352e'), { rot: E(0, .3, 0) }); }
    for (let i = 0; i < 6; i++) { const k = i % (P.length - 1), f = .5, x = P[k][0] + (P[k + 1][0] - P[k][0]) * f + .06, z = P[k][1] + (P[k + 1][1] - P[k][1]) * f; person(b, x, z, i, hy(x, z) + .005); }
    // rocas y zacatonal arriba, bosque abajo
    grove(b, r, busy, { step: .2, keep: .72, plant: (x, z) => { const h = hy(x, z), y = T + h; if (h > .85) b.shape('ico0', V(x, y + .02, z), V(.06, .04, .05), C('#8a8070')); else if (h > .6) b.shape('oct1', V(x, y + .02, z), V(.05, .03, .05), C('#b8a860')); else fir(b, x, y, z, 1.0 + r() * .35, r); busy.push({ x, z, r: .07 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Teleférico de Orizaba =====================
  // Las cabinas mandan: suben y bajan (se mueven) por el cable desde la estación junto al río, en la ciudad, hasta
  // la cima del cerro del Borrego cubierto de bosque; las torres del cable; abajo, el Palacio de Hierro de Orizaba
  // (la casa de fierro de colores) y la gente; el bosque en el cerro y el mirador arriba.
  function teleferico7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8730);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 8730, byMid((x, z) => z < -.3 ? 'forest' : 'town'));
    const busy = [];
    const HX = .55, HZ = -1.3;
    const hy = cerro(b, HX, HZ, 1.5, 9, .13, ['#6f9a48', '#679244', '#77a04c'], .85);
    // estaciones
    const A = [-1.0, .95], B = [HX, HZ], yA = T + .34, yB = T + hy(...B) + .34;
    b.shape('box', V(A[0], T, A[1]), V(.42, .3, .3), C('#e8e4dc')); b.shape('box', V(A[0], T + .3, A[1]), V(.48, .04, .36), C('#2f6fb0'));
    for (let i = 0; i < 8; i++) person(b, A[0] - .15 + (i % 4) * .1, A[1] + .25 + Math.floor(i / 4) * .08, i);
    const yt = T + hy(...B); b.shape('box', V(B[0], yt, B[1]), V(.44, .3, .32), C('#e8e4dc')); b.shape('box', V(B[0], yt + .3, B[1]), V(.5, .04, .38), C('#2f6fb0'));
    for (let i = 0; i < 5; i++) person(b, B[0] - .3 + i * .05, B[1] + .25, i, yt - T);
    busy.push({ x: A[0], z: A[1], r: .3 }, { x: B[0], z: B[1], r: .35 });
    const dx = B[0] - A[0], dz = B[1] - A[1], Ln = Math.hypot(dx, dz), nx = -dz / Ln * .05, nz = dx / Ln * .05;
    for (const f of [.35, .7]) { const x = A[0] + dx * f, z = A[1] + dz * f, y0 = T + (z < -.3 ? hy(x, z) : 0), y1 = yA + (yB - yA) * f + .02; b.shape('box', V(x, y0, z), V(.04, y1 - y0, .04), C('#7a7a7a')); b.shape('box', V(x, y1, z), V(.14, .02, .03), C('#7a7a7a')); }
    for (const s of [-1, 1]) bar(b, V(A[0] + nx * s, yA, A[1] + nz * s), V(B[0] + nx * s, yB, B[1] + nz * s), .003, '#3a3a3a');
    busyLine(busy, ...A, ...B, .18);
    // el Palacio de Hierro
    const PX = .6, PZ = .85;
    b.shape('box', V(PX, T, PZ), V(.7, .4, .45), C('#e8c060')); for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) b.shape('box', V(PX - .29 + i * .116, T + .07 + k * .17, PZ + .227), V(.07, .11, .004), C(k ? '#7fa8c0' : '#4a6a8a'));
    for (let i = 0; i < 7; i++) b.shape('box', V(PX - .33 + i * .11, T, PZ + .23), V(.015, .4, .015), C('#3a5a7a'));
    b.shape('box', V(PX, T + .4, PZ), V(.74, .03, .49), C('#3a5a7a')); b.gable(PX, T + .43, PZ, .7, .45, .12, C('#7a8a9a'), 0);
    busy.push({ x: PX, z: PZ, r: .45 });
    gente(b, r, 14, () => { const x = -1.4 + r() * 2.6, z = .3 + r() * 1.3; return hits(busy, x, z) || !inF(x, z, .1) ? null : [x, z]; });
    grove(b, r, busy, { step: .22, keep: .62, test: (x, z) => Math.hypot(x - HX, (z - HZ) / .85) < 1.4, plant: (x, z) => { const y = T + hy(x, z); if (r() < .5) fir(b, x, y, z, 1.0 + r() * .3, r); else tree(b, x, y, z, 1.9, r, '#3f7a3e'); busy.push({ x, z, r: .08 }); } });
    orilla(b, r, busy, (x, z) => z > -.3 && Math.hypot(x - HX, (z - HZ) / .85) > 1.5, { casas: .25 });
    g.add(mesh(b));
    const mk = col => { const gb = new Builder(); gb.shape('box', V(0, -.11, 0), V(.07, .07, .07), C(col)); gb.shape('box', V(0, -.08, 0), V(.072, .025, .072), C('#cfe0ea')); gb.shape('box', V(0, -.04, 0), V(.006, .04, .006), C('#3a3a3a')); return mesh(gb); };
    const gs = [mk('#e8433a'), mk('#f2c230'), mk('#2fa3d9'), mk('#5aa860')]; gs.forEach(m => g.add(m));
    g.userData.update = t => gs.forEach((m, i) => { const up = i % 2 === 0, f = (t * .05 + i * .25) % 1, k = up ? f : 1 - f, s = up ? -1 : 1; m.position.set(A[0] + dx * k + nx * s, yA + (yB - yA) * k, A[1] + dz * k + nz * s); });
    g.userData.update(0);
    return g;
  }

  // ===================== Danzón en el zócalo =====================
  // El danzón manda: en el zócalo de Veracruz, entre las palmas reales, las parejas bailando danzón (ellos de
  // guayabera blanca, ellas con abanico) frente al templete de la orquesta; el kiosko, la catedral blanca con su
  // cúpula de azulejo, los portales con las mesas del café y los meseros; globos y marimba.
  function danzon7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8740);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 8740, 'town');
    const busy = [];
    b.shape('box', V(0, T - .004, .15), V(2.6, .014, 2.4), C('#ece2d0'));
    for (let i = -5; i <= 5; i++) for (let j = -4; j <= 5; j++) if ((i + j) % 2 === 0) b.shape('box', V(i * .22, T + .008, .15 + j * .22), V(.22, .002, .22), C('#ddd2bc'));
    // la catedral al fondo
    iglesia(b, -.15, -1.5, { w: .5, l: .85, h: .4, th: .9, towers: 1, tw: .16, col: '#fbf8f0', front: '#f6f0e4', trim: '#c8b898', dome: '#2f8a5a', tiles: ['#2f8a5a', '#f2c230', '#fbf6ec'], r });
    busy.push({ x: -.15, z: -1.5, r: .55 });
    // el templete de la orquesta y las parejas bailando
    const OX = -.85, OZ = -.35;
    b.shape('box', V(OX, T, OZ), V(.55, .08, .35), C('#c8a878')); b.shape('box', V(OX, T + .3, OZ), V(.6, .02, .4), C('#fbf6ec'));
    for (const [dx, dz] of [[-.27, -.17], [.27, -.17], [-.27, .17], [.27, .17]]) b.shape('box', V(OX + dx, T, OZ + dz), V(.02, .3, .02), C('#fbf6ec'));
    for (let i = 0; i < 6; i++) { const x = OX - .2 + i * .08; person(b, x, OZ - .05, 2, .08); b.shape('cyl12', V(x + .015, T + .14, OZ - .02), V(.01, .03, .01), C('#e8c060'), { rot: E(.5, 0, 0) }); }
    b.shape('box', V(OX + .18, T + .08, OZ + .08), V(.18, .06, .07), C('#6a4a30'));
    busy.push({ x: OX, z: OZ, r: .38 });
    for (let i = 0; i < 9; i++) { const x = -.15 + (i % 3) * .3, z = .2 + Math.floor(i / 3) * .3, a = r() * 6; person(b, x - Math.cos(a) * .025, z - Math.sin(a) * .025, 2); b.shape('box', V(x - Math.cos(a) * .025, T + .02, z - Math.sin(a) * .025), V(.026, .03, .02), C('#fbfaf4')); person(b, x + Math.cos(a) * .025, z + Math.sin(a) * .025, [0, 4, 5][i % 3]); b.shape('cone8', V(x + Math.cos(a) * .025, T, z + Math.sin(a) * .025), V(.025, .045, .025), C(COLOR[i % 7])); }
    busy.push({ x: .15, z: .5, r: .55 });
    // las palmas reales y el kiosko
    for (const [x, z] of [[-1.3, .5], [1.2, -.6], [1.3, .55], [-.4, 1.3], [.75, 1.35], [-1.2, -1.05]]) { if (!inF(x, z, .15)) continue; b.shape('cyl12', V(x, T, z), V(.03, .6, .03), C('#d8d0c0')); palm(b, x, T + .5, z, 1.3, r); busy.push({ x, z, r: .1 }); }
    kiosko(b, .9, -.15, .95, '#c8b898'); busy.push({ x: .9, z: -.15, r: .3 });
    // los portales con las mesas del café
    portales(b, r, busy, -1.0, 1.95, 1.3, 1.95, 0, -1, ['#fbf6ec', '#f2e8d0']);
    for (let k = 0; k < 6; k++) { const x = -.8 + k * .35, z = 1.62; b.shape('cyl12', V(x, T, z), V(.045, .05, .045), C('#fbf6ec')); for (const s of [-1, 1]) person(b, x + s * .07, z, k + (s > 0 ? 2 : 0)); }
    globero(b, r, 1.35, 1.0);
    gente(b, r, 14, () => { const x = -1.3 + r() * 2.6, z = -.9 + r() * 2.3; return hits(busy, x, z) || !inF(x, z, .1) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.abs(x) > 1.5 || z < -1.95, { casas: .25 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Vainilla de Papantla (rincón de 3) =====================
  // El vainillal manda: las hileras de tutores (pichocos) con la enredadera de vainilla subiendo en espiral, sus
  // hojas carnosas, las flores amarillo pálido y los racimos de vainas verdes colgando, bajo la sombra; adelante, el
  // patio de curado: los tendales de madera con los petates llenos de vainas negras al sol, las mujeres totonacas de
  // blanco volteándolas, los cajones de «sudar» tapados con cobijas y la casa de palma donde las guardan.
  function vainilla3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8800);
    const patio = (x, z) => z > 1.05 - (x - .5) * .25 && x < 1.25;
    floorBlend(g, T3, out3(nb, ['forest', 'forest', 'field', 'forest', 'forest', 'field']), 8800, byMid((x, z) => patio(x, z) ? 'grass' : 'forest'));
    const busy = [];
    // el patio de tierra apisonada
    b.shape('cyl12', V(.35, T - .004, 1.55), V(.72, .014, .5), C('#d8c4a0'));
    // la casa de palma donde se guardan las vainas: bajareque encalado, techo alto de palma, puerta y ventanita
    const hx = -.15, hz = 1.2;
    b.shape('box', V(hx, T, hz), V(.4, .17, .28), C('#efe6d4'));
    b.gable(hx, T + .17, hz, .5, .4, .22, C('#c8a458'), 0);
    b.shape('box', V(hx + .06, T, hz + .141), V(.08, .12, .004), C('#4a3020')); b.shape('box', V(hx - .1, T + .08, hz + .141), V(.06, .045, .004), C('#4a3020'));
    for (let i = 0; i < 3; i++) b.shape('box', V(hx - .16 + i * .05, T + .1, hz - .141), V(.01, .1, .004), C('#3a2418'));
    busy.push({ x: hx, z: hz, r: .3 });
    // los tendales: mesas bajas de palo con su petate y las vainas negras en filas
    for (const [x, z, a] of [[.55, 1.25, .1], [.6, 1.75, -.05], [.05, 1.85, .15], [1.05, 1.5, -.2]]) {
      const c = Math.cos(a), s = Math.sin(a);
      for (const [u, v] of [[-.15, -.09], [.15, -.09], [-.15, .09], [.15, .09]]) b.shape('box', V(x + c * u + s * v, T, z - s * u + c * v), V(.012, .06, .012), C('#7a5a3a'));
      b.shape('box', V(x, T + .06, z), V(.36, .012, .24), C('#d8c08a'), { rot: E(0, a, 0) });
      for (let k = 0; k < 16; k++) { const u = -.14 + (k % 8) * .04, v = (Math.floor(k / 8) - .5) * .1; b.shape('box', V(x + c * u + s * v, T + .073, z - s * u + c * v), V(.008, .006, .075), C(k % 3 ? '#2e1c12' : '#4a2c1a'), { rot: E(0, a + (r() - .5) * .25, 0) }); }
      busy.push({ x, z, r: .22 });
    }
    // las mujeres de blanco volteando las vainas
    for (const [x, z] of [[.78, 1.33], [.38, 1.88], [.3, 1.6], [1.0, 1.72]]) { person(b, x, z, 2); b.shape('cone8', V(x, T, z), V(.022, .035, .022), C('#fbfaf4')); b.shape('box', V(x, T + .058, z), V(.03, .006, .02), C('#e84a8a')); }
    // los cajones de sudar, tapados con cobijas, y los manojos ya curados
    for (let i = 0; i < 3; i++) { const x = -.35 + i * .17, z = 1.6; b.shape('box', V(x, T, z), V(.14, .08, .11), C('#8a6a48')); b.shape('box', V(x, T + .08, z), V(.15, .02, .12), C(['#a8322a', '#2f4f8a', '#6a3a7a'][i])); busy.push({ x, z, r: .1 }); }
    for (let i = 0; i < 5; i++) b.shape('cyl6', V(-.1 + i * .045, T, 1.42), V(.016, .06, .016), C('#2e1c12'));
    // el vainillal: hileras de tutores con la enredadera en espiral, hojas, flores y vainas verdes
    const tutor = (x, z) => {
      const h = .26 + r() * .08;
      b.shape('trunk', V(x, T, z), V(.013, h, .013), C('#6e5640'));
      { const o = b.role; b.role = 2.5; b.shape('oct1', V(x, T + h + .03, z), V(.07, .045, .07), C(['#4f8a3e', '#5a9444'][Math.floor(r() * 2)]), { sway: .4 }); b.role = o; }
      const a0 = r() * 6.28;
      for (let k = 0; k < 4; k++) { const a = a0 + k * 1.6, y = .03 + k * h / 4.5; b.shape('cone4', V(x + Math.cos(a) * .018, T + y, z + Math.sin(a) * .018), V(.016, .045, .005), C(k % 2 ? '#5aa04a' : '#4a9040'), { rot: E(Math.sin(a) * .9, -a, Math.cos(a) * .9) }); }
      if (r() < .6) b.shape('cone4', V(x + .022, T + .05, z + .01), V(.012, .05, .006), C('#6a9a3a'), { rot: E(Math.PI, 0, 0) });
      if (r() < .5) b.shape('oct1', V(x - .018, T + h * .7, z + .012), V(.01, .008, .01), C('#f2ecb0'));
    };
    rows3(.55, .28, .09, (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0); for (let t = .08; t < L; t += .25) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; if (patio(x, z) || hits(busy, x, z, .06)) continue; tutor(x, z); busy.push({ x, z, r: .07 }); } });
    // un campesino entre las hileras polinizando a mano, con su sombrero
    for (const [x, z] of [[.55, .35], [1.3, .9]]) { person(b, x, z, 2); b.shape('cyl12', V(x, T + .06, z), V(.026, .004, .026), C('#e8d39a')); }
    // naranjos y plátanos sueltos en la orilla del patio
    fill3(b, r, busy, { step: .3, keep: .3, m: .06, test: (x, z) => patio(x, z) && Math.hypot(x - .35, z - 1.55) > .7, plant: (x, z) => { if (r() < .5) bigLeaf(b, x, T, z, 1.4, r); else fruitTree(b, x, T, z, 1.4, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Beneficio de café (rincón de 3) =====================
  // Los patios mandan: los patios de cemento con el grano de café extendido a secar (rojo de cereza, café y
  // pergamino claro) en franjas, los trabajadores con sus rastrillos de madera; la bodega con la despulpadora y
  // los costales apilados; el cafetal bajo sombra en la orilla.
  function beneficio3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8810);
    floorBlend(g, T3, out3(nb, ['forest', 'forest', 'grass', 'forest', 'forest', 'grass']), 8810, 'grass');
    const busy = [];
    const GRANO = ['#a8322a', '#6a3a22', '#d8c090'];
    // los patios de secado
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
      const x = .05 + i * .45, z = .65 + j * .45; if (!inT3(x, z, .2)) continue;
      b.shape('box', V(x, T, z), V(.4, .02, .4), C('#d8d4cc'));
      const c = GRANO[(i + j) % 3]; for (let k = 0; k < 5; k++) b.shape('box', V(x, T + .02, z - .14 + k * .07), V(.34, .006, .05), C(c).multiplyScalar(.9 + (k % 2) * .15));
      if ((i + j) % 2) { person(b, x + .1, z + .05, i + j); bar(b, V(x + .1, T + .05, z + .05), V(x + .02, T + .02, z + .1), .004, '#8a6a48'); }
      busy.push({ x, z, r: .26 });
    }
    // la bodega con la despulpadora y los costales
    const hx = .55, hz = .1;
    b.shape('box', V(hx, T, hz), V(.8, .3, .28), C('#e8e0d0')); b.gable(hx, T + .3, hz, .86, .34, .1, C('#a8a8a0'), 0);
    b.shape('box', V(hx - .2, T, hz + .2), V(.14, .14, .1), C('#4a6a5a')); b.shape('cone4', V(hx - .2, T + .14, hz + .2), V(.08, .08, .07), C('#4a6a5a'), { rot: E(Math.PI, 0, 0) });
    for (let i = 0; i < 6; i++) b.shape('cyl12', V(hx + .1 + (i % 3) * .08, T + Math.floor(i / 3) * .08, hz + .2), V(.035, .08, .035), C('#c8b088'), { rot: E(0, 0, Math.PI / 2) });
    person(b, hx - .05, hz + .25, 3);
    busy.push({ x: hx, z: hz, r: .45 });
    fill3(b, r, busy, { step: .2, keep: .6, m: .06, plant: (x, z) => { if (r() < .25) tree(b, x, T, z, 2.1, r, '#3f7a3e'); else coffee(b, x, T, z, 1.3, r); busy.push({ x, z, r: .07 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Fandango jarocho (rincón de 3) =====================
  // La tarima manda: el templete grande de madera, alzado sobre su cajón hueco, con las parejas zapateando (ellas de
  // blanco con falda de holanes, rebozo y flores rojas en el pelo; ellos de guayabera, paliacate y sombrero); de un
  // lado, bajo la enramada de palma, los soneros: el arpa jarocha alta, las jaranas, el requinto y la quijada;
  // alrededor la rueda de gente en sus bancas, la cocina con el comal humeando, la mesa de los toritos, los foquitos
  // y el papel picado colgados de los horcones. Casas jarochas y palmas sueltas en la orilla.
  function fandango3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8820);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 8820, 'town');
    const busy = [];
    const cx = .5, cz = .95;
    b.shape('cyl12', V(cx, T - .004, cz), V(.95, .015, .85), C('#e2d4bc'));
    // la tarima: cajón oscuro debajo, tablones encima, sus estacas
    b.shape('box', V(cx, T, cz), V(.66, .06, .44), C('#4a3220'));
    b.shape('box', V(cx, T + .06, cz), V(.72, .035, .5), C('#a8733f'));
    for (let k = 0; k < 9; k++) b.shape('box', V(cx - .32 + k * .08, T + .096, cz), V(.004, .002, .48), C('#7a5030'));
    for (const s of [-1, 1]) for (const t of [-1, 1]) b.shape('box', V(cx + s * .37, T, cz + t * .26), V(.03, .1, .03), C('#6a4a30'));
    // las parejas zapateando, frente a frente
    const Y = .095;
    for (let i = 0; i < 3; i++) {
      const x = cx - .2 + i * .2;
      // ella: falda blanca de holanes, rebozo, flores en el pelo
      const xz = cz - .07; b.shape('cone8', V(x, T + Y, xz), V(.032, .045, .032), C('#fbfaf4')); b.shape('cone8', V(x, T + Y + .012, xz), V(.026, .035, .026), C('#f2ede0'));
      person(b, x, xz, 2, Y); b.shape('box', V(x, T + Y + .04, xz), V(.04, .008, .016), C(['#e8433a', '#2f6fb0', '#e84a8a'][i])); b.shape('oct1', V(x + .008, T + Y + .07, xz - .006), V(.008, .008, .008), C('#e8433a'));
      // él: guayabera, paliacate y sombrero
      const hz = cz + .08; person(b, x + .02, hz, 2, Y); b.shape('box', V(x + .02, T + Y + .043, hz), V(.02, .006, .015), C('#c8352e'));
      b.shape('cyl12', V(x + .02, T + Y + .062, hz), V(.026, .004, .026), C('#ecdca0')); b.shape('cone8', V(x + .02, T + Y + .064, hz), V(.012, .018, .012), C('#ecdca0'));
    }
    busy.push({ x: cx, z: cz, r: .42 });
    // la enramada de los soneros: horcones y techo de palma, detrás de la tarima
    const ex = cx, ez = cz - .55;
    for (const s of [-1, 1]) for (const t of [-1, 1]) b.shape('cyl6', V(ex + s * .3, T, ez + t * .14), V(.012, .3, .012), C('#7a5a3a'));
    b.gable(ex, T + .3, ez, .76, .42, .14, C('#c8a458'), 0);
    // el arpa jarocha: caja inclinada, columna y clavijero
    const ax = ex - .2, az = ez;
    b.shape('box', V(ax, T, az), V(.05, .26, .04), C('#a0642a'), { rot: E(0, 0, .25) });
    b.shape('cyl6', V(ax + .1, T, az), V(.007, .26, .007), C('#6a3a1a'));
    bar(b, V(ax - .06, T + .25, az), V(ax + .1, T + .27, az), .008, '#6a3a1a');
    for (let k = 0; k < 4; k++) bar(b, V(ax - .03 + k * .03, T + .05 + k * .02, az), V(ax - .03 + k * .03, T + .25, az), .0012, '#f2ecd0');
    person(b, ax + .07, az + .06, 2);
    // jaranas, requinto y quijada
    for (let i = 0; i < 4; i++) { const x = ex - .06 + i * .1, z = ez + .04; person(b, x, z, 2); b.shape('ico1', V(x + .018, T + .05, z + .015), V(.018, .022, .008), C(i === 3 ? '#e8e0cc' : '#c08a4a'), { rot: E(0, 0, .6) }); bar(b, V(x + .025, T + .06, z + .015), V(x + .05, T + .09, z + .015), .003, '#6a3a1a'); b.shape('cyl12', V(x, T + .062, z), V(.026, .004, .026), C('#ecdca0')); }
    busy.push({ x: ex, z: ez, r: .38 });
    // foquitos y papel picado de horcón a horcón por encima de la tarima
    const P = [[cx - .5, cz - .4], [cx + .5, cz - .4], [cx + .5, cz + .45], [cx - .5, cz + .45]];
    for (const [x, z] of P) { b.shape('cyl6', V(x, T, z), V(.01, .42, .01), C('#7a5a3a')); busy.push({ x, z, r: .04 }); }
    papelPicado(b, P[0][0], P[0][1], P[2][0], P[2][1], T + .4); papelPicado(b, P[1][0], P[1][1], P[3][0], P[3][1], T + .38);
    const foco = (x0, z0, x1, z1) => { for (let k = 0; k <= 9; k++) { const t = k / 9; b.shape('ico0', V(x0 + (x1 - x0) * t, T + .41 - Math.sin(t * Math.PI) * .05, z0 + (z1 - z0) * t), V(.008, .008, .008), C(['#fff3b0', '#ffd27a'][k % 2])); } };
    foco(...P[2], ...P[3]); foco(...P[1], ...P[2]); foco(...P[3], ...P[0]);
    // la rueda de gente en sus bancas
    for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, x = cx + Math.cos(a) * .62, z = cz + Math.sin(a) * .5; if (hits(busy, x, z, -.02) || !inT3(x, z, .05)) continue; person(b, x, z, i); if (i % 3 === 0) b.shape('box', V(x + Math.cos(a) * .04, T, z + Math.sin(a) * .04), V(.1, .025, .03), C('#6a5040'), { rot: E(0, -a + Math.PI / 2, 0) }); }
    // la cocina con el comal humeando y la mesa de los toritos
    const kx = 1.35, kz = .75;
    b.shape('box', V(kx, T, kz), V(.16, .06, .12), C('#b8735a')); b.shape('cyl12', V(kx, T + .06, kz), V(.06, .006, .06), C('#2a2a2a')); humo(b, r, kx, T + .09, kz, 3);
    person(b, kx + .1, kz + .06, 2); b.shape('cone8', V(kx + .1, T, kz + .06), V(.022, .035, .022), C('#fbfaf4'));
    const mx = 1.2, mz = 1.25; b.shape('box', V(mx, T, mz), V(.22, .07, .14), C('#e8433a')); for (let k = 0; k < 4; k++) b.shape('cyl12', V(mx - .075 + k * .05, T + .07, mz), V(.012, .035, .012), C(['#f2e8c0', '#d8b880', '#fbf6ec', '#f6c060'][k]));
    busy.push({ x: kx, z: kz, r: .15 }, { x: mx, z: mz, r: .15 });
    // casas jarochas y palmas, sueltas en la orilla
    fill3(b, r, busy, { step: .34, keep: .3, m: .08, test: (x, z) => Math.hypot(x - cx, (z - cz) * 1.1) > .95, plant: (x, z) => { if (r() < .3) house(b, x, T, z, .18, .14, .12, CASAS[Math.floor(r() * 9)], Math.atan2(cx - x, cz - z), r, 'gable'); else if (r() < .7) palm(b, x, T, z, 1.3, r); else fruitTree(b, x, T, z, 1.5, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Pesca en Alvarado (rincón de 3) =====================
  // Las lanchas mandan: la flota de pangas de colores con su motor fuera de borda varadas en fila en la arena,
  // con la proa al agua, y las que llegan o salen por la boca del río; el embarcadero de palos con lanchas amarradas
  // y los pelícanos en los postes; la pescadería de lámina con las mesas de pescado plateado, la báscula y la gente
  // comprando; las redes colgadas a secar en sus varas altas con los pescadores remendándolas; las hieleras.
  function pesca3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8830);
    const W = cunas(T3, (x, z) => z * .8 + x * .6 > 1.85 ? 'water' : 'beach'), at = W.at;
    floorBlend(g, T3, conMar(nb, k => ['water', 'water', 'beach', 'beach', 'town', 'beach'][k], W.piso), 8830, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    // panga: casco largo de color con la borda blanca, la proa alzada y el motor atrás
    const panga = (x, y, z, a, col, gente = 0) => {
      const s = Math.sin(a), c = Math.cos(a);
      b.shape('box', V(x, y - .012, z), V(.075, .035, .22), C(col), { rot: E(0, a, 0) });
      b.shape('box', V(x, y + .018, z), V(.065, .007, .2), C('#f6efe0'), { rot: E(0, a, 0) });
      b.shape('box', V(x, y + .002, z), V(.055, .02, .18), C('#e8e2d4'), { rot: E(0, a, 0) });
      b.shape('cone4', V(x + s * .11, y - .012, z + c * .11), V(.052, .09, .03), C(col), { rot: E(Math.PI / 2, a, 0) });
      b.shape('box', V(x - s * .118, y, z - c * .118), V(.03, .06, .025), C('#2a2a2a'), { rot: E(0, a, 0) });
      b.shape('box', V(x - s * .118, y + .055, z - c * .118), V(.034, .02, .04), C('#d8d8d0'), { rot: E(0, a, 0) });
      for (let k = 0; k < gente; k++) person(b, x - s * (.05 - k * .07), z - c * (.05 - k * .07), k + 1, y - T + .004);
    };
    const COLS = ['#2fa3d9', '#e8433a', '#f2c230', '#5aa860', '#f07a3a', '#e84a8a', '#fbf6ec', '#2f6fb0'];
    // la boca del río: espuma suave y garzas en la orilla
    espuma(b, r, (x, z) => agua(x, z) && z * .8 + x * .6 > 2.2, 8);
    // el embarcadero de palos con las lanchas amarradas y los pelícanos en los postes
    const P0 = [.95, 1.45], P1 = [1.65, 2.15], L = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]), pa = Math.atan2(P1[0] - P0[0], P1[1] - P0[1]);
    b.shape('box', V((P0[0] + P1[0]) / 2, YB + .03, (P0[1] + P1[1]) / 2), V(.13, .015, L), C('#a88158'), { rot: E(0, pa, 0) });
    for (let t = 0; t <= 1.001; t += .25) for (const sd of [-1, 1]) { const x = P0[0] + (P1[0] - P0[0]) * t + Math.cos(pa) * .07 * sd, z = P0[1] + (P1[1] - P0[1]) * t - Math.sin(pa) * .07 * sd; b.shape('cyl6', V(x, YW - .02, z), V(.01, YB - YW + .09, .01), C('#6e5238'));
      if (t > .3 && (t * 4 + sd) % 3 < 1.2) { const y = YB + .075; b.shape('oct1', V(x, y + .012, z), V(.014, .016, .022), C('#8a8278')); b.shape('oct1', V(x, y + .035, z + .008), V(.008, .008, .008), C('#f2ece0')); b.shape('box', V(x, y + .03, z + .028), V(.006, .006, .03), C('#e8b040')); } }
    busyLine(busy, P0[0], P0[1], P1[0], P1[1], .1);
    panga(1.42, YW + .012, 2.12, pa + 1.57, COLS[0]); panga(1.85, YW + .012, 1.75, pa - 1.57, COLS[3], 1);
    person(b, P1[0] - .05, P1[1] - .07, 3, YB - T + .04); person(b, (P0[0] + P1[0]) / 2, (P0[1] + P1[1]) / 2, 5, YB - T + .04);
    // las pangas que llegan o salen por el río
    for (const [x, z, a] of [[.55, 2.45, .4], [2.25, 1.15, 2.6], [.0, 2.75, -.3]]) if (agua(x, z) && inT3(x, z, .12)) panga(x, YW + .012, z, a, COLS[Math.floor(r() * 8)], 2);
    // la flota varada en fila en la arena, con la proa hacia el agua
    let n = 0;
    for (let u = -.9; u <= 1.1; u += .19) {
      const x0 = .45 + u * .8, z0 = 1.85 - u * .6, x = x0 - .6 * .28, z = z0 - .8 * .28;
      if (!inT3(x, z, .1) || agua(x, z) || hits(busy, x, z, .02)) continue;
      panga(x, YB, z, Math.atan2(.6, .8), COLS[n++ % 8]); busy.push({ x, z, r: .11 });
      if (r() < .4) { b.shape('box', V(x + .09, YB, z - .05), V(.05, .04, .035), C('#fbfaf6')); b.shape('box', V(x + .09, YB + .04, z - .05), V(.052, .008, .037), C('#2fa3d9')); }
    }
    // la pescadería de lámina: postes, techo inclinado, las mesas con pescado, la báscula y los que compran
    const fx = .25, fz = .55;
    for (const [dx, dz] of [[-.3, -.18], [.3, -.18], [-.3, .18], [.3, .18]]) b.shape('box', V(fx + dx, YB, fz + dz), V(.015, .22 + (dz < 0 ? .03 : 0), .015), C('#8a8a86'));
    b.shape('box', V(fx, YB + .23, fz), V(.7, .012, .44), C('#b8c4c8'), { rot: E(.08, 0, 0) });
    for (let k = 0; k < 2; k++) { const x = fx - .14 + k * .28; b.shape('box', V(x, YB, fz), V(.22, .07, .14), C('#e8e8e2')); for (let j = 0; j < 8; j++) b.shape('oct1', V(x - .08 + (j % 4) * .053, YB + .078, fz - .03 + Math.floor(j / 4) * .06), V(.022, .007, .009), C(j % 3 ? '#b8c4cc' : '#d8848a'), { rot: E(0, .3, 0) }); }
    b.shape('cyl6', V(fx + .32, YB, fz - .1), V(.006, .09, .006), C('#5a5a5a')); b.shape('cyl12', V(fx + .32, YB + .09, fz - .1), V(.03, .006, .03), C('#d8d8d0'));
    for (let i = 0; i < 7; i++) { const a = i / 7 * 3 + .2; person(b, fx + Math.cos(a) * .36, fz + .1 + Math.sin(a) * .2, i, YB - T); }
    busy.push({ x: fx, z: fz, r: .45 });
    // las redes colgadas en sus varas altas y los pescadores remendando
    for (const [x0, z0, x1, z1] of [[-.6, 1.15, -.15, 1.55], [1.1, .25, 1.6, .55]]) {
      for (const [x, z] of [[x0, z0], [x1, z1]]) b.shape('cyl6', V(x, YB, z), V(.009, .3, .009), C('#8a6a4a'));
      bar(b, V(x0, YB + .29, z0), V(x1, YB + .29, z1), .003, '#d9c8a8');
      const Lr = Math.hypot(x1 - x0, z1 - z0), ra = -Math.atan2(z1 - z0, x1 - x0);
      b.shape('box', V((x0 + x1) / 2, YB + .1, (z0 + z1) / 2), V(Lr * .92, .19, .004), C('#d8d0b8'), { rot: E(0, ra, 0), sway: .2 });
      b.shape('box', V((x0 + x1) / 2, YB + .07, (z0 + z1) / 2), V(Lr * .9, .006, .006), C('#e8533a'), { rot: E(0, ra, 0) });
      for (let k = 0; k < 2; k++) { const t = .3 + k * .4; person(b, x0 + (x1 - x0) * t + .05, z0 + (z1 - z0) * t + .06, k + 2, YB - T); }
      busyLine(busy, x0, z0, x1, z1, .1);
    }
    // palmas sueltas en la orilla de tierra
    fill3(b, r, busy, { step: .32, keep: .3, m: .07, test: (x, z) => !agua(x, z) && !junto(at, x, z, 'water', .3), plant: (x, z) => { if (r() < .75) palm(b, x, YB, z, 1.3, r); else bigLeaf(b, x, YB, z, 1.3, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Ganado cebú (rincón de 3) =====================
  // El ganado manda: la manada de cebús grandes (blancos y grises, con su joroba alta, la papada colgando y las
  // orejas caídas) pastando en el potrero tropical y echados a la sombra del guanacaste, con las garzas
  // garrapateras en el lomo; el corral de palos con el embarcadero y el bebedero, el vaquero a caballo con su reata y
  // el cerco vivo de postes retoñados que corta el potrero; palmas sueltas en la orilla.
  function cebu3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8840);
    floorBlend(g, T3, out3(nb, ['grass', 'grass', 'grass', 'field', 'grass', 'grass']), 8840, 'grass');
    const busy = [];
    // cebú: cuerpo largo, joroba, papada, cabeza con orejas caídas y cuernos cortos (echado: sin patas)
    const cebu = (x, z, a, s = 1, echado = false) => {
      const c = Math.cos(a), sn = Math.sin(a), col = C(['#f2efe8', '#e2ded6', '#c8c4bc', '#a8a49c'][Math.floor(r() * 4)]), dark = col.clone().multiplyScalar(.7);
      const P = (f, sd) => [x + c * f * s - sn * sd * s, z + sn * f * s + c * sd * s], R = E(0, -a, 0), y = echado ? -.032 * s : 0;
      if (!echado) for (const [f, sd] of [[-.045, -.018], [-.045, .018], [.04, -.018], [.04, .018]]) { const [px, pz] = P(f, sd); b.shape('box', V(px, T, pz), V(.012 * s, .045 * s, .012 * s), C('#5a5048')); }
      b.shape('box', V(x, T + .04 * s + y, z), V(.13 * s, .055 * s, .055 * s), col, { rot: R });
      { const [px, pz] = P(.035, 0); b.shape('oct1', V(px, T + .1 * s + y, pz), V(.022 * s, .022 * s, .02 * s), col); }
      { const [px, pz] = P(.07, 0); b.shape('box', V(px, T + .03 * s + y, pz), V(.03 * s, .03 * s, .012 * s), dark, { rot: R }); }
      const [hx, hz] = P(.085, 0);
      b.shape('box', V(hx, T + .06 * s + y, hz), V(.045 * s, .03 * s, .03 * s), col, { rot: E(0, -a, -.5) });
      for (const d of [-1, 1]) { const [ex, ez] = P(.085, d * .022); b.shape('box', V(ex, T + .06 * s + y, ez), V(.012 * s, .03 * s, .006 * s), dark, { rot: E(d * .3, -a, 0) }); const [kx, kz] = P(.075, d * .012); b.shape('cone4', V(kx, T + .085 * s + y, kz), V(.005 * s, .02 * s, .005 * s), C('#3a3430')); }
      const [tx, tz] = P(-.068, 0); b.shape('box', V(tx, T + .02 * s + y, tz), V(.004, .05 * s, .004), dark);
      return [x, T + .1 * s + y, z];
    };
    const garza = (x, y, z) => { b.shape('oct1', V(x, y + .012, z), V(.01, .012, .016), C('#fbfaf6')); b.shape('oct1', V(x, y + .03, z + .01), V(.006, .007, .006), C('#fbfaf6')); b.shape('box', V(x, y + .03, z + .02), V(.003, .003, .012), C('#e8b040')); };
    // el guanacaste de sombra, grande, con las vacas echadas debajo
    const GX = .05, GZ = .35;
    { const o = b.role; b.role = 2.2; b.shape('trunk', V(GX, T, GZ), V(.045, .2, .045), C('#7a6a58'));
      for (let i = 0; i < 5; i++) { const a = i * 1.26 + .3; bar(b, V(GX, T + .18, GZ), V(GX + Math.cos(a) * .22, T + .28, GZ + Math.sin(a) * .2), .014, '#7a6a58'); }
      b.shape('oct1', V(GX, T + .34, GZ), V(.42, .1, .36), C('#4f8a3e'), { sway: .2 });
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + r(); b.shape('oct1', V(GX + Math.cos(a) * .28, T + .3 + r() * .04, GZ + Math.sin(a) * .24), V(.18, .07, .16), C(['#4a8440', '#58924a'][i % 2]), { sway: .25 }); }
      b.role = o; }
    for (const [dx, dz, a] of [[-.22, .12, .5], [.2, .18, 2.5], [.05, -.22, 4]]) cebu(GX + dx, GZ + dz, a, 1.5, true);
    busy.push({ x: GX, z: GZ, r: .42 });
    // el corral de palos con el embarcadero (rampa) y el bebedero
    const kx = 1.35, kz = .7, KR = .34;
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; if (Math.abs(a - 3.6) < .25) continue; b.shape('box', V(kx + Math.cos(a) * KR, T, kz + Math.sin(a) * KR * .85), V(.016, .11, .016), C('#7a5a3a')); }
    for (const y of [.04, .085]) for (let i = 0; i < 18; i++) { const a0 = i / 18 * 6.283, a1 = (i + 1) / 18 * 6.283; if (Math.abs(a0 - 3.6) < .3) continue; bar(b, V(kx + Math.cos(a0) * KR, T + y, kz + Math.sin(a0) * KR * .85), V(kx + Math.cos(a1) * KR, T + y, kz + Math.sin(a1) * KR * .85), .005, '#9a7a52'); }
    b.shape('box', V(kx + .3, T, kz - .4), V(.12, .08, .28), C('#9a7a52'), { rot: E(.25, .5, 0) });
    b.shape('box', V(kx, T, kz + .05), V(.26, .05, .07), C('#9a9a96')); b.shape('box', V(kx, T + .046, kz + .05), V(.24, .006, .055), C('#6ab0c8'));
    for (let i = 0; i < 3; i++) cebu(kx - .14 + i * .13, kz - .12 + (i % 2) * .05, 1.4 + r() * .4, 1.35);
    busy.push({ x: kx, z: kz, r: KR + .12 });
    // la manada en el potrero, con garzas en el lomo y a sus pies
    let n = 0;
    for (let i = 0; i < 40 && n < 10; i++) {
      const x = -.3 + r() * 2.2, z = .5 + r() * 2.0;
      if (!inT3(x, z, .14) || hits(busy, x, z, .1)) continue;
      const top = cebu(x, z, r() * 6.28, 1.45); n++; busy.push({ x, z, r: .14 });
      if (r() < .5) garza(top[0], top[1] - .005, top[2]); else garza(x + .1, T, z + .05);
    }
    // el vaquero a caballo con su reata
    const vx = .9, vz = 1.45; cow(b, vx, T, vz, .8, r, true); cow(b, vx, T, vz, .8, r, true);
    person(b, vx, vz, 2, .05); b.shape('cyl12', V(vx, T + .11, vz), V(.026, .004, .026), C('#e8d39a')); b.shape('cone8', V(vx, T + .112, vz), V(.012, .018, .012), C('#e8d39a'));
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; b.shape('box', V(vx + .06 + Math.cos(a) * .04, T + .16, vz + Math.sin(a) * .04), V(.02, .003, .003), C('#d8c8a0'), { rot: E(0, -a, 0) }); }
    busy.push({ x: vx, z: vz, r: .12 });
    // el cerco vivo: postes retoñados con su alambre, cruzando el potrero
    const F0 = [-.65, 1.0], F1 = [.75, 2.3];
    for (let t = 0; t <= 1.001; t += .1) { const x = F0[0] + (F1[0] - F0[0]) * t, z = F0[1] + (F1[1] - F0[1]) * t; if (!inT3(x, z, .04) || hits(busy, x, z, -.04)) continue; b.shape('trunk', V(x, T, z), V(.01, .1, .01), C('#7a6a50')); { const o = b.role; b.role = 2.6; b.shape('oct1', V(x, T + .12, z), V(.035, .03, .035), C(['#5a9a44', '#6aa64c'][Math.floor(t * 10) % 2]), { sway: .4 }); b.role = o; } }
    for (const y of [.045, .08]) bar(b, V(F0[0], T + y, F0[1]), V(F1[0], T + y, F1[1]), .0015, '#8a8a8a');
    // palmas sueltas en la orilla
    fill3(b, r, busy, { step: .36, keep: .25, m: .07, plant: (x, z) => { palm(b, x, T, z, 1.4, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Naranjal (rincón de 3) =====================
  // Las naranjas mandan: las hileras de naranjos redondos cargados de fruta, los cortadores en sus escaleras con
  // las bolsas de lona, las rejas de madera llenas apiladas y la camioneta cargando para el mercado; la casita del
  // encargado.
  function naranjal3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8850);
    floorBlend(g, T3, out3(nb, ['field', 'field', 'grass', 'field', 'field', 'forest']), 8850, 'grass');
    const busy = [];
    const cx = .55, cz = .3;
    b.shape('box', V(cx, T + .02, cz), V(.34, .1, .16), C('#f2efe6')); b.shape('box', V(cx - .1, T + .1, cz), V(.12, .06, .15), C('#cfe0ea'));
    for (let k = 0; k < 6; k++) b.shape('box', V(cx + .04 + (k % 3) * .05, T + .12 + Math.floor(k / 3) * .04, cz), V(.045, .04, .13), C('#c8a060'));
    for (let i = 0; i < 9; i++) b.shape('box', V(cx - .3 + (i % 3) * .08, T + Math.floor(i / 3) * .05, cz + .25), V(.07, .05, .06), C('#c8a060'));
    for (let k = 0; k < 6; k++) b.shape('oct1', V(cx - .3 + (k % 3) * .08, T + .155, cz + .25), V(.014, .01, .014), C('#f08a1a'));
    busy.push({ x: cx, z: cz, r: .35 });
    rows3(.4, .34, .1, (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0); for (let t = .12; t < L; t += .32) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; if (hits(busy, x, z, .05)) continue; b.shape('trunk', V(x, T, z), V(.018, .06, .018), C('#5a4430')); b.shape('oct1', V(x, T + .14, z), V(.12, .11, .12), C(['#3f7a3a', '#477f40'][Math.floor(r() * 2)]), { sway: .3 }); for (let k = 0; k < 4; k++) { const a = r() * 6.283; b.shape('ico0', V(x + Math.cos(a) * .11, T + .09 + r() * .1, z + Math.sin(a) * .11), V(.018, .018, .018), C('#f08a1a')); } busy.push({ x, z, r: .13 }); } });
    for (let i = 0; i < 4; i++) { const x = .05 + i * .32, z = .95 + (i % 2) * .5; if (!inT3(x, z, .1)) continue; person(b, x, z, i); b.shape('box', V(x + .05, T, z), V(.015, .25, .015), C('#8a6a48'), { rot: E(0, 0, -.15) }); }
    g.add(mesh(b));
    return g;
  }

  return {
    tajin7: { name: 'El Tajín · 7', cells: FLOWER7, make: tajin7 },
    voladores7: { name: 'Voladores de Papantla · 7', cells: FLOWER7, make: voladores7 },
    orizaba7: { name: 'Pico de Orizaba · 7', cells: FLOWER7, make: orizaba7 },
    ulua7: { name: 'San Juan de Ulúa · 7', cells: FLOWER7, make: ulua7 },
    malecon7: { name: 'Malecón de Veracruz · 7', cells: FLOWER7, make: malecon7 },
    xalapa7: { name: 'Museo de Antropología de Xalapa · 7', cells: FLOWER7, make: xalapa7 },
    cempoala7: { name: 'Zempoala · 7', cells: FLOWER7, make: cempoala7 },
    texolo7: { name: 'Cascada de Texolo · 7', cells: FLOWER7, make: texolo7 },
    tlacotalpan7: { name: 'Tlacotalpan · 7', cells: FLOWER7, make: tlacotalpan7 },
    eyipantla7: { name: 'Salto de Eyipantla · 7', cells: FLOWER7, make: eyipantla7 },
    catemaco7: { name: 'Laguna de Catemaco · 7', cells: FLOWER7, make: catemaco7 },
    coatepec7: { name: 'Coatepec · 7', cells: FLOWER7, make: coatepec7 },
    cofre7: { name: 'Cofre de Perote · 7', cells: FLOWER7, make: cofre7 },
    teleferico7: { name: 'Teleférico de Orizaba · 7', cells: FLOWER7, make: teleferico7 },
    danzon7: { name: 'Danzón en el zócalo · 7', cells: FLOWER7, make: danzon7 },
    vainilla3: { name: 'Vainilla de Papantla · 3', cells: T3, make: vainilla3 },
    beneficio3: { name: 'Beneficio de café · 3', cells: T3, make: beneficio3 },
    fandango3: { name: 'Fandango jarocho · 3', cells: T3, make: fandango3 },
    pesca3: { name: 'Pesca en Alvarado · 3', cells: T3, make: pesca3 },
    cebu3: { name: 'Ganado cebú · 3', cells: T3, make: cebu3 },
    naranjal3: { name: 'Naranjal · 3', cells: T3, make: naranjal3 },
  };
}
