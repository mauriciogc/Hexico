// Ciudad de México: TODAS sus joyas (de 7) y rincones (de 3), hechas a mano para su huella. Un solo archivo por
// estado (30 nov): aquí vive todo lo de CDMX; lo que reusan varias piezas está en «reusables de CDMX» (abajo) y lo
// común a todos los estados en mano-kit.js. Lo de grandes.js (piso que se funde, barrio, gente…) llega en K.
import * as THREE from '../vendor/three.module.min.js';
import { Builder, hexToWorld } from './models.js';
import { rng as rnd, DIRS } from './engine.js';
import { papelPicado, chinampaPlot, parish, ahuejote } from './decor-mx.js';
import { bar } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// a dónde mira cada orilla: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste

// ================= reusables de CDMX =================
// El letrero del metro (lo usan el rincón del metro y Metro Insurgentes) y la trajinera suelta.
const METRO = '#f07a1a';
// letrero del metro: poste y cuadro naranja con una «M» blanca, mirando hacia rot
function metroSign(b, x, y, z, rot = 0, h = .26) {
  const c = Math.cos(rot), s = Math.sin(rot), at = (u, v) => [x + u * c + v * s, z - u * s + v * c];
  b.shape('box', V(x, y, z), V(.014, h, .014), C('#4a4a52'), { rot: E(0, rot, 0) });
  b.shape('box', V(x, y + h, z), V(.1, .1, .02), C(METRO), { rot: E(0, rot, 0) });
  // la «M»: dos patas y la V del centro, en blanco sobre el cuadro
  const P = (u, yy) => { const [px, pz] = at(u, .012); return V(px, y + h + yy, pz); };
  for (const u of [-.032, .032]) bar(b, P(u, .02), P(u, .08), .014, '#ffffff');
  bar(b, P(-.032, .08), P(0, .04), .012, '#ffffff');
  bar(b, P(.032, .08), P(0, .04), .012, '#ffffff');
}


// La trajinera suelta (la usan Xochimilco, la Isla de las Muñecas y el embarcadero de trajineras).
function trajinera(mesh) {
  const g = new THREE.Group(), b = new Builder();
  const cols = ['#e84a8a', '#2fa3d9', '#f2c230', '#4caf50', '#f07a3a'];
  b.shape('box', V(0, 0, 0), V(.22, .05, .62), C('#3a7d5a'));
  b.shape('box', V(0, .05, 0), V(.24, .015, .64), C('#f2c230'));
  for (let i = 0; i < 6; i++) b.shape('box', V(.121, .015, -.27 + i * .1), V(.004, .03, .08), C(cols[i % 5]));
  for (let i = 0; i < 6; i++) b.shape('box', V(-.121, .015, -.27 + i * .1), V(.004, .03, .08), C(cols[(i + 2) % 5]));
  b.shape('box', V(0, .065, 0), V(.08, .04, .36), C('#c9a27a'));
  for (const [x, z] of [[-.1, -.22], [.1, -.22], [-.1, .22], [.1, .22]]) b.shape('box', V(x, .06, z), V(.012, .17, .012), C('#ffffff'));
  b.shape('box', V(0, .23, 0), V(.24, .015, .5), C('#e84a8a'));
  // arco del frente con el nombre
  b.shape('box', V(0, .24, .26), V(.26, .09, .015), C('#f2c230'));
  for (let i = 0; i < 5; i++) b.shape('ico0', V(-.09 + i * .045, .285, .27), V(.014, .014, .006), C(cols[i]));
  // remero
  b.shape('cyl6', V(0, .06, -.29), V(.025, .1, .025), C('#2fa3d9'));
  b.shape('ico1', V(0, .19, -.29), V(.025, .025, .025), C('#c68a5a'));
  b.shape('cone8', V(0, .21, -.29), V(.05, .025, .05), C('#e8d39a'));
  b.shape('cyl6', V(.04, -.08, -.32), V(.006, .42, .006), C('#8a6a4a'), { rot: E(.35, 0, -.2) });
  g.add(mesh(b));
  return g;
}

export function cdmxPiezas(K) {
  const { T, mesh, floorBlend, barrio, strip, person, car, scaled, insideFoot, jacaranda, parkTree } = K;
  const T3 = [[0, 0], [1, 0], [0, 1]];
  const STONE = '#e6e0d2', GOLD = '#e2ae3a';

  // ===================== Zócalo, tianguis, kiosko, Ángel, Bellas Artes y Templo Mayor =====================
  // El Zócalo, armado sobre una huella: L = { cells, cx, cz (centro de la plancha), P (media plancha), k (tamaño
  // de los edificios), templo: [x, z], trees: [[x, z]…] }. Alrededor de la plancha: Catedral y Sagrario al norte
  // (−z), Palacio Nacional al oriente (+x), portales al poniente, Gobierno al sur y el Templo Mayor al noreste.
  // nb(q, r) → terreno de la loseta vecina (o nada): la orilla de afuera de la joya toma el terreno de lo que tenga
  // al lado, para unirse sin línea; donde no hay vecina, el suyo (L.outer).
  function zocaloOn(L, seed = 860, nb = null) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(86);
    const own = L.outer;
    if (own) L = { ...L, outer: (q, rr, k) => nb?.(q + DIRS[k][0], rr + DIRS[k][1], (k + 3) % 6) || own(q, rr, k) };
    floorBlend(g, L.cells, L.outer, seed);
    const { cx, cz, P, k } = L;
    const cath = '#cbbfa8', cath2 = '#b8ab92', TZ = '#a65a48', CANT = '#e8dcc4', DARK = '#3a3028';
    const box = (x, y, z, w, h, d, col, o) => b.shape('box', V(x, T + y * k, z), V(w * k, h * k, d * k), C(col), o);
    // la plancha
    b.shape('box', V(cx, T - .004, cz), V(P * 2 + .06, .012, P * 2 + .06), C('#c9c0ab'));
    b.shape('box', V(cx, T, cz), V(P * 2, .01, P * 2), C('#ddd4c0'));
    const nl = Math.round(P * 9);
    for (let i = -nl; i <= nl; i++) { b.shape('box', V(cx + i * P / nl, T + .011, cz), V(.005, .002, P * 2), C('#c4bba6')); b.shape('box', V(cx, T + .011, cz + i * P / nl), V(P * 2, .002, .005), C('#c4bba6')); }
    // Catedral
    const kz = cz - P - .2 * k, kx = cx - .08 * k;
    box(kx, 0, kz - .06 * k, .78, .3, .3, cath); box(kx, .3, kz - .06 * k, .8, .02, .32, cath2);
    box(kx, 0, kz + .1 * k, .24, .4, .03, cath2);
    box(kx, 0, kz + .118 * k, .08, .16, .006, '#4a3a2e');
    for (const dx of [-.07, .07]) box(kx + dx * k, .2, kz + .118 * k, .03, .08, .006, '#4a3a2e');
    b.shape('prism3', V(kx, T + .44 * k, kz + .1 * k), V(.16 * k, .05 * k, .06 * k), C(cath), { rot: E(-Math.PI / 2, 0, 0) });
    for (const s of [-1, 1]) {
      const x = kx + s * .3 * k, z = kz + .07 * k;
      box(x, 0, z, .15, .4, .15, cath); box(x, .4, z, .165, .018, .165, cath2); box(x, .42, z, .12, .12, .12, cath);
      for (const f of [-1, 1]) box(x + f * .03 * k, .45, z + .062 * k, .018, .06, .006, DARK);
      b.shape('ico2', V(x, T + .54 * k, z), V(.068 * k, .1 * k, .068 * k), C('#b8a88e')); b.shape('cyl6', V(x, T + .63 * k, z), V(.006 * k, .06 * k, .006 * k), C('#5a4632'));
    }
    b.shape('cyl12', V(kx, T + .3 * k, kz - .12 * k), V(.09 * k, .07 * k, .09 * k), C(cath)); b.shape('ico2', V(kx, T + .37 * k, kz - .12 * k), V(.09 * k, .1 * k, .09 * k), C('#c9b892')); b.shape('cone6', V(kx, T + .46 * k, kz - .12 * k), V(.022 * k, .06 * k, .022 * k), C(cath));
    // Sagrario
    const sx = kx + .55 * k;
    box(sx, 0, kz + .02 * k, .26, .24, .22, '#c8907a'); box(sx, 0, kz + .132 * k, .14, .22, .006, '#e8c8a8');
    for (let i = 0; i < 5; i++) b.shape('cone4', V(sx + (-.1 + i * .05) * k, T + .24 * k, kz + .12 * k), V(.016 * k, .05 * k, .016 * k), C('#c8907a'));
    // Palacio Nacional: tan largo como la plancha
    const px = cx + P + .17 * k, PL = P * 2 + .1, nW = Math.round(PL / .09);
    b.shape('box', V(px, T, cz), V(.22 * k, .24 * k, PL), C(TZ)); b.shape('box', V(px, T + .24 * k, cz), V(.235 * k, .025 * k, PL + .01), C(CANT));
    for (let i = 0; i < nW; i++) for (const y of [.05, .15]) { const z = cz - PL / 2 + (i + .5) * PL / nW; b.shape('box', V(px - .111 * k, T + y * k - .005, z), V(.005, .07 * k, .046), C(CANT)); b.shape('box', V(px - .114 * k, T + y * k, z), V(.005, .05 * k, .03), C('#3a3a3a')); }
    for (const f of [-.33, 0, .33]) { b.shape('box', V(px - .118 * k, T, cz + f * PL), V(.012, .2 * k, .1 * k), C(CANT)); b.shape('box', V(px - .124 * k, T, cz + f * PL), V(.005, .11 * k, .055 * k), C('#3a2a22')); }
    box(px, .26, cz, .09, .1, .09, CANT); b.shape('box', V(px - .046 * k, T + .29 * k, cz), V(.005, .04 * k, .03 * k), C('#c8a040'));
    // portales (poniente) y Gobierno (sur)
    const wx = cx - P - .14 * k, WL = P * 1.65, nA = Math.round(WL / .1);
    b.shape('box', V(wx, T, cz + .05), V(.18 * k, .2 * k, WL), C('#e0c8a8')); b.shape('box', V(wx, T + .2 * k, cz + .05), V(.19 * k, .02 * k, WL + .01), C(CANT));
    for (let i = 0; i <= nA; i++) b.shape('box', V(wx + .094 * k, T, cz + .05 - WL / 2 + i * WL / nA), V(.014, .1 * k, .02), C(CANT));
    b.shape('box', V(wx + .094 * k, T + .1 * k, cz + .05), V(.016, .025 * k, WL), C(CANT));
    const gz = cz + P + .14 * k, GL = P * 1.42, nG = Math.round(GL / .085);
    b.shape('box', V(cx - .12, T, gz), V(GL, .2 * k, .18 * k), C('#d8b8a0')); b.shape('box', V(cx - .12, T + .2 * k, gz), V(GL + .01, .02 * k, .19 * k), C(CANT));
    for (let i = 0; i <= nG; i++) b.shape('box', V(cx - .12 - GL / 2 + i * GL / nG, T, gz - .094 * k), V(.02, .1 * k, .014), C(CANT));
    b.shape('box', V(cx - .12, T + .1 * k, gz - .094 * k), V(GL, .025 * k, .016), C(CANT));
    // Templo Mayor
    const [tx, tz] = L.templo;
    b.shape('box', V(tx, T - .03, tz), V(.5 * k, .035, .42 * k), C('#a8987c'));
    for (let i = 0; i < 4; i++) b.shape('box', V(tx, T + i * .045 * k - .03, tz), V((.4 - i * .07) * k, .045 * k, (.34 - i * .06) * k), C(['#b9a688', '#c4b296', '#b3a084', '#c8b89c'][i]));
    for (const s of [-1, 1]) b.shape('box', V(tx + s * .05 * k, T + .15 * k, tz - .02 * k), V(.07 * k, .06 * k, .07 * k), C(s < 0 ? '#3e6e9a' : '#b84a3a'));
    b.shape('box', V(tx, T + .02, tz + .16 * k), V(.06 * k, .14 * k, .04 * k), C('#cbbba0'), { rot: E(-.6, 0, 0) });
    // asta, bandera y gente
    b.shape('box', V(cx, T, cz), V(.12 * k, .04, .12 * k), C(CANT)); b.shape('cyl12', V(cx, T + .04, cz), V(.016 * k, 1.15 * k, .016 * k), C('#e6e0d2'));
    const nP = Math.round(P * P * 110);
    for (let i = 0; i < nP; i++) { const x = cx - P * .88 + r() * P * 1.76, z = cz - P * .88 + r() * P * 1.76; if (Math.hypot(x - cx, z - cz) < .1 * k) continue; b.shape('cyl6', V(x, T, z), V(.012, .04, .012), C(['#3b6e8f', '#c8352e', '#fbf6ec', '#f6d36b', '#7fb8e0', '#e98a5b'][i % 6])); b.shape('oct1', V(x, T + .05, z), V(.011, .011, .011), C('#c9926a')); }
    for (const [x, z] of L.trees) jacaranda(b, x, z, 1.1, r);
    if (L.outer) {
      // lo que ocupa el conjunto principal (para que las casitas no se le encimen)
      const busy = [{ x: cx, z: cz, r: P * 1.42 + .25 * k }, { x: kx, z: kz - .05 * k, r: .5 * k }, { x: sx, z: kz, r: .2 * k }, { x: L.templo[0], z: L.templo[1], r: .33 * k }, ...L.trees.map(([x, z]) => ({ x, z, r: .14 }))];
      barrio(b, L.cells, busy, r, L.outer, L.barrio);
    }
    g.add(mesh(b));
    const fb = new Builder(); const W = .15 * k, Hf = .24 * k;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) fb.shape('box', V(.02 + W / 2 + i * W, -Hf / 4 - j * Hf / 2, 0), V(W + .002, Hf / 2 + .002, .006), C(['#2f8a4e', '#ffffff', '#c8303a'][i]), { sway: .6 + i * .5 });
    fb.shape('oct1', V(.02 + W * 1.5, -Hf / 2, .005), V(.026 * k, .026 * k, .005), C('#8a5a2a'));
    const flag = mesh(fb); flag.position.set(cx, T + 1.17 * k, cz); g.add(flag);
    g.userData.update = t => { flag.rotation.y = Math.sin(t * .4) * .5; };
    return g;
  }
  // Tianguis de 3 (triángulo): tres calles que salen de una placita al centro (donde se juntan las tres losetas)
  // hacia cada loseta, con puestos de lonas rosas y azules a los lados, mercancía y gente. La orilla se adapta.
  function tianguis3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(312);
    const own = () => 'town', outer = (q, rr, k) => { const v = nb?.(q + DIRS[k][0], rr + DIRS[k][1], (k + 3) % 6); return v === 'street' ? 'town' : v || own(); };
    floorBlend(g, T3, outer, 3120);
    const cx = .5, cz = .866, LONA = ['#e84a8a', '#2fa3d9', '#e84a8a', '#f2c230', '#2fa3d9'], GOODS = ['#e9542f', '#f2c230', '#4caf50', '#f07a3a', '#c9a27a', '#8e5bb5'];
    const busy = [{ x: cx, z: cz, r: .2 }];
    // placita al centro con una jacaranda
    b.shape('cyl12', V(cx, T - .002, cz), V(.24, .012, .24), C('#d8cdb5'));
    jacaranda(b, cx, cz, 1.25, r);
    T3.forEach(([q, rr], i) => {
      const c = hexToWorld(q, rr), dx = c.x - cx, dz = c.z - cz, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, px = -uz, pz = ux;
      const len = L + .55, ang = Math.atan2(ux, uz);
      // la calle
      b.shape('box', V(cx + ux * len / 2, T - .001, cz + uz * len / 2), V(.2, .012, len), C('#cfc6b2'), { rot: E(0, ang, 0) });
      // puestos a los dos lados, de la placita hacia afuera
      for (let d = .3; d < len - .08; d += .16) for (const sd of [-1, 1]) {
        const x = cx + ux * d + px * sd * .17, z = cz + uz * d + pz * sd * .17, lc = LONA[(i * 3 + Math.round(d * 10) + (sd > 0 ? 1 : 0)) % LONA.length];
        b.shape('box', V(x, T, z), V(.11, .045, .1), C('#b88a5a'), { rot: E(0, ang, 0) });
        for (let k = 0; k < 3; k++) b.shape('box', V(x + ux * (k - 1) * .03, T + .045, z + uz * (k - 1) * .03), V(.025, .018, .03), C(GOODS[(k + i + Math.round(d * 7)) % GOODS.length]), { rot: E(0, ang, 0) });
        // la lona, inclinada hacia la calle
        b.shape('box', V(x - px * sd * .01, T + .11, z - pz * sd * .01), V(.14, .008, .13), C(lc), { rot: E(0, ang, sd * .22) });
        for (const e of [-1, 1]) b.shape('cyl6', V(x + px * sd * .05 + ux * e * .05, T, z + pz * sd * .05 + uz * e * .05), V(.005, .11, .005), C('#8a7a6a'));
        busy.push({ x, z, r: .1 });
      }
      // gente caminando por la calle
      for (let k = 0; k < 6; k++) { const d = .25 + r() * (len - .35), o = (r() - .5) * .1, x = cx + ux * d + px * o, z = cz + uz * d + pz * o; b.shape('cyl6', V(x, T, z), V(.012, .04, .012), C(['#3b6e8f', '#c8352e', '#fbf6ec', '#f6d36b', '#7fb8e0', '#e98a5b'][(k + i) % 6])); b.shape('oct1', V(x, T + .05, z), V(.011, .011, .011), C('#c9926a')); }
      busy.push({ x: cx + ux * len * .5, z: cz + uz * len * .5, r: .12 });
    });
    // calles hacia los rincones de calle vecinos: del centro de su loseta a la mitad de esa orilla
    for (const [q, rr] of T3) for (const [k, [dq, dr]] of DIRS.entries()) {
      if (T3.some(([a, c]) => a === q + dq && c === rr + dr) || nb?.(q + dq, rr + dr, (k + 3) % 6) !== 'street') continue;
      const c = hexToWorld(q, rr), o = hexToWorld(dq, dr), ex = c.x + o.x / 2, ez = c.z + o.z / 2;
      strip(b, c.x, c.z, ex, ez, .2, '#cfc6b2'); busy.push({ x: (c.x + ex) / 2, z: (c.z + ez) / 2, r: .14 });
    }
    // lo que queda: casitas o lo que traiga cada orilla
    barrio(b, T3, busy, r, outer, { n: 2, inset: .6 });
    g.add(mesh(b));
    return g;
  }

  // Kiosko de 3 (28 nov, hecho a mano para su espacio): plaza de cantera en medio del triángulo con el kiosko grande
  // (escalinata, columnas de hierro, techo verde y linternilla), tres andadores hacia cada loseta con papel picado en
  // la entrada, jardineras con jacarandas entre ellos, bancas y faroles alrededor, elotero, globero y paseantes;
  // en las orillas de afuera, casitas (o lo que traiga la vecina).
  function kiosko3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(313);
    const outer = (q, rr, k) => { const v = nb?.(q + DIRS[k][0], rr + DIRS[k][1], (k + 3) % 6); return v === 'street' ? 'town' : v || 'town'; };
    floorBlend(g, T3, outer, 3130, 'grass');
    const cx = .5, cz = .866, P = .6, K = 1.55, CANT = '#e6dcc6', EDGE = '#cfc4ae', GREEN = '#3a8f6a';
    const busy = [{ x: cx, z: cz, r: P + .06 }];
    // la plaza con su guarnición
    b.shape('cyl12', V(cx, T - .004, cz), V(P + .035, .014, P + .035), C(EDGE));
    b.shape('cyl12', V(cx, T - .002, cz), V(P, .016, P), C(CANT));
    // andadores: de la plaza al centro de cada loseta y hasta cerca de su orilla de afuera
    const dirs = T3.map(([q, rr]) => { const c = hexToWorld(q, rr), dx = c.x - cx, dz = c.z - cz, L = Math.hypot(dx, dz); return { a: Math.atan2(dz, dx), ux: dx / L, uz: dz / L, L }; });
    for (const d of dirs) {
      const x0 = cx + d.ux * P * .9, z0 = cz + d.uz * P * .9, x1 = cx + d.ux * (d.L + .55), z1 = cz + d.uz * (d.L + .55);
      strip(b, x0, z0, x1, z1, .2, EDGE, T - .003); strip(b, x0, z0, x1, z1, .16, CANT, T - .001);
      for (let t = 0; t <= 1; t += .25) busy.push({ x: x0 + (x1 - x0) * t, z: z0 + (z1 - z0) * t, r: .14 });
      // la entrada: dos postes con papel picado sobre el andador
      const ex = cx + d.ux * (P + .12), ez = cz + d.uz * (P + .12), px = -d.uz * .13, pz = d.ux * .13;
      papelPicado(b, ex + px, ez + pz, ex - px, ez - pz, T + .15);
    }
    // jardineras entre los andadores (hacia donde se juntan dos losetas), con jacaranda, árbol y flores
    for (let i = 0; i < 3; i++) {
      const A = dirs[i], B = dirs[(i + 1) % 3];
      let mx = A.ux + B.ux, mz = A.uz + B.uz; const ml = Math.hypot(mx, mz); mx /= ml; mz /= ml;
      const x = cx + mx * .92, z = cz + mz * .92, rot = E(0, -Math.atan2(mz, mx), 0);
      b.shape('box', V(x, T - .004, z), V(.42, .03, .5), C(EDGE), { rot });
      b.shape('box', V(x, T - .002, z), V(.38, .034, .46), C('#7fae5a'), { rot });
      for (let k = 0; k < 7; k++) b.shape('box', V(x + (r() - .5) * .3, T + .032, z + (r() - .5) * .34), V(.022, .014, .022), C(['#e84a8a', '#f2c230', '#fbf6ec', '#f08a1c'][k % 4]));
      jacaranda(b, x + mx * .06 - mz * .1, z + mz * .06 + mx * .1, 1.35, r);
      parkTree(b, x - mx * .04 + mz * .12, z - mz * .04 - mx * .12, 1.25, r);
      b.shape('oct1', V(x - mx * .12, T + .045, z - mz * .12), V(.06, .045, .06), C('#5f9e6a'), { sway: .3 });
      busy.push({ x, z, r: .32 });
    }
    // bancas y faroles alrededor de la plaza (entre los andadores)
    for (let i = 0; i < 9; i++) {
      const a = dirs[Math.floor(i / 3)].a + (i % 3 - 1) * .55 + 1.05, bx = cx + Math.cos(a) * (P - .07), bz = cz + Math.sin(a) * (P - .07), rot = E(0, -a, 0);
      if (i % 3 !== 1) {
        b.shape('box', V(bx, T + .02, bz), V(.024, .012, .13), C(GREEN), { rot });
        b.shape('box', V(bx + Math.cos(a) * .014, T + .032, bz + Math.sin(a) * .014), V(.006, .034, .13), C(GREEN), { rot });
      } else {
        b.shape('cyl6', V(bx, T, bz), V(.007, .2, .007), C('#3a3a46'));
        b.shape('oct1', V(bx, T + .205, bz), V(.02, .02, .02), C('#fff1b8'));
      }
    }
    // el kiosko
    b.shape('cyl12', V(cx, T - .004, cz), V(.27 * K, .03, .27 * K), C(EDGE));
    b.shape('cyl12', V(cx, T, cz), V(.24 * K, .06 * K, .24 * K), C('#fbf4e6'));
    for (const d of dirs) b.shape('box', V(cx + d.ux * .27 * K, T, cz + d.uz * .27 * K), V(.07 * K, .035 * K, .1 * K), C('#ece2cc'), { rot: E(0, -d.a, 0) });
    const top = T + .06 * K;
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2, x = cx + Math.cos(a) * .2 * K, z = cz + Math.sin(a) * .2 * K;
      b.shape('cyl6', V(x, top, z), V(.011, .2 * K, .011), C('#ffffff'));
      b.shape('box', V(cx + Math.cos(a + .39) * .2 * K, top + .02 * K, cz + Math.sin(a + .39) * .2 * K), V(.15 * K, .025 * K, .006), C(GREEN), { rot: E(0, -a - .39 + Math.PI / 2, 0) });
    }
    const roof = top + .2 * K;
    b.shape('cyl12', V(cx, roof, cz), V(.24 * K, .02 * K, .24 * K), C('#ffffff'));
    b.shape('cone8', V(cx, roof + .02 * K, cz), V(.27 * K, .13 * K, .27 * K), C(GREEN));
    b.shape('cyl12', V(cx, roof + .13 * K, cz), V(.04 * K, .05 * K, .04 * K), C('#ffffff'));
    b.shape('cone8', V(cx, roof + .18 * K, cz), V(.05 * K, .05 * K, .05 * K), C(GREEN));
    // la banda en el kiosko
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28 + .4; person(b, cx + Math.cos(a) * .1 * K, cz + Math.sin(a) * .1 * K, i + 2, .06 * K); }
    // elotero con su carrito y globero con sus globos
    const e = dirs[0], ex = cx + Math.cos(e.a + .8) * (P - .2), ez = cz + Math.sin(e.a + .8) * (P - .2);
    b.shape('box', V(ex, T + .03, ez), V(.07, .04, .05), C('#f2c230'));
    for (const s of [-1, 1]) b.shape('cyl6', V(ex + s * .03, T + .012, ez), V(.012, .006, .012), C('#3a3a46'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('cone8', V(ex, T + .12, ez), V(.06, .03, .06), C('#e84a8a'));
    bar(b, V(ex, T + .07, ez), V(ex, T + .12, ez), .003, '#8a8f94');
    person(b, ex + .05, ez + .03, 1);
    const gb = dirs[1], gx = cx + Math.cos(gb.a + .8) * (P - .2), gz = cz + Math.sin(gb.a + .8) * (P - .2);
    person(b, gx, gz, 4);
    for (let i = 0; i < 6; i++) { const bx = gx + (r() - .5) * .07, bz = gz + (r() - .5) * .07, by = T + .13 + r() * .05; bar(b, V(gx, T + .05, gz), V(bx, by, bz), .0015, '#fbf6ec'); b.shape('oct1', V(bx, by + .014, bz), V(.016, .02, .016), C(['#e84a8a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#8e5bb5'][i])); }
    // paseantes en la plaza y los andadores
    for (let i = 0; i < 12; i++) {
      const d = dirs[i % 3], on = i < 6, t = on ? .3 + r() * .5 : P * (.55 + r() * .3);
      const a = on ? d.a : r() * 6.28, x = cx + Math.cos(a) * (on ? P + t : t) + (on ? -d.uz * (r() - .5) * .1 : 0), z = cz + Math.sin(a) * (on ? P + t : t) + (on ? d.ux * (r() - .5) * .1 : 0);
      if (!on && Math.hypot(x - cx, z - cz) < .3 * K + .03) continue;
      person(b, x, z, i);
    }
    // lo que queda en las orillas de afuera: casitas o lo que traiga la vecina
    barrio(b, T3, busy, r, outer, { n: 2, inset: .6 });
    g.add(mesh(b));
    return g;
  }

  // Mercado de 3 (3 dic, hecho a mano para su espacio; antes era el de una loseta de «Otros»): el mercado público de
  // barrio en medio del triángulo (nave de cantera con zoclo rosa, nave alta con ventanas corridas, portadas con su
  // letrero verde), plaza alrededor con puestos de lona y fruta pegados a la nave, tres andadores hacia cada loseta
  // con papel picado, fresnos con huacales entre ellos, diablito, camioneta de carga y marchantes; en las orillas,
  // casitas sueltas (o lo que traiga la vecina).
  function mercado3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(314);
    const outer = (q, rr, k) => { const v = nb?.(q + DIRS[k][0], rr + DIRS[k][1], (k + 3) % 6); return v === 'street' ? 'town' : v || 'town'; };
    floorBlend(g, T3, outer, 3140);
    const cx = .5, cz = .866, W = 1.04, D = .56, H = .2, PISO = '#ddd4c0', EDGE = '#cfc4ae', MURO = '#efe4cf', CANT = '#e6dcc6';
    const ZOCLO = '#d9607a', VERDE = '#2f8a4e', DARK = '#4a3a2e', VID = '#5d7a94';
    const LONA = ['#e84a8a', '#2fa3d9', '#4caf50', '#f2c230', '#f07a3a', '#9b59b6'];
    const FRUTA = ['#e74c3c', '#f39c12', '#2ecc71', '#f1c40f', '#8e44ad', '#e67e22'];
    const busy = [{ x: cx, z: cz, r: .78 }];
    // la plaza
    b.shape('box', V(cx, T - .004, cz), V(W + .5, .012, D + .46), C(EDGE));
    b.shape('box', V(cx, T - .002, cz), V(W + .46, .014, D + .42), C(PISO));
    // ===== la nave =====
    b.shape('box', V(cx, T, cz), V(W + .03, .02, D + .03), C(CANT));
    b.shape('box', V(cx, T + .02, cz), V(W, H, D), C(MURO));
    b.shape('box', V(cx, T + .02, cz), V(W + .006, .045, D + .006), C(ZOCLO));
    b.shape('box', V(cx, T + .02 + H, cz), V(W + .05, .016, D + .05), C(CANT));
    // costados largos: puertas y ventanas
    for (const s of [-1, 1]) {
      const zf = cz + s * (D / 2 + .004);
      for (let i = 0; i < 7; i++) {
        const x = cx - W / 2 + (i + .5) * W / 7;
        if (i === 3) { b.shape('box', V(x, T + .02, zf), V(.12, .14, .008), C(DARK)); b.shape('box', V(x, T + .16, zf + s * .002), V(.15, .02, .01), C(CANT)); }
        else b.shape('box', V(x, T + .1, zf), V(.08, .07, .008), C(VID));
      }
    }
    // la nave alta con ventanas corridas y su techo
    const NH = .1, top = T + .036 + H;
    b.shape('box', V(cx, top, cz), V(W - .08, NH, D * .52), C(MURO));
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) b.shape('box', V(cx - (W - .08) / 2 + (i + .5) * (W - .08) / 9, top + .025, cz + s * (D * .26 + .004)), V(.075, .05, .008), C(VID));
    b.shape('box', V(cx, top + NH, cz), V(W - .04, .016, D * .52 + .06), C('#a9b6b2'));
    // portadas de los extremos: frontón con letrero verde y entrada grande
    for (const s of [-1, 1]) {
      const xf = cx + s * (W / 2 + .01);
      b.shape('box', V(xf, T + .02, cz), V(.04, H + .12, D * .62), C(MURO));
      b.shape('box', V(xf + s * .021, T + .02, cz), V(.008, .045, D * .62 + .006), C(ZOCLO));
      b.shape('box', V(xf + s * .022, T + .02, cz), V(.008, .15, .2), C(DARK));
      b.shape('box', V(xf + s * .024, T + .2, cz), V(.008, .07, D * .5), C(VERDE));
      for (let k = 0; k < 7; k++) b.shape('box', V(xf + s * .029, T + .218, cz - D * .2 + k * D * .4 / 6), V(.004, .032, .022), C('#fbf6ec'));
      b.shape('box', V(xf, T + .02 + H + .12, cz), V(.06, .016, D * .66), C(CANT));
      // reloj sobre la portada del oriente
      if (s > 0) { b.shape('cyl12', V(xf + .03, T + .3, cz), V(.04, .006, .04), C('#fbf6ec'), { rot: E(0, 0, Math.PI / 2) }); }
    }
    // ===== puestos pegados a la nave, mirando a la plaza =====
    let n = 0;
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
      if (i === 3) continue; // la puerta
      const x = cx - W / 2 + .07 + i * (W - .14) / 5.6, z = cz + s * (D / 2 + .1), lc = LONA[n++ % LONA.length];
      b.shape('box', V(x, T, z), V(.13, .05, .09), C('#a0703f'));
      for (let k = 0; k < 3; k++) b.shape('ico0', V(x - .04 + k * .04, T + .062, z), V(.022, .018, .022), C(FRUTA[Math.floor(r() * FRUTA.length)]));
      for (const dx of [-.06, .06]) b.shape('cyl6', V(x + dx, T, z + s * .05), V(.005, .15, .005), C('#f3eee2'));
      b.shape('box', V(x, T + .14, z), V(.15, .008, .14), C(lc), { rot: E(-s * .2, 0, 0) });
      if (r() < .5) for (let k = 0; k < 2; k++) b.shape('box', V(x + .05, T + k * .03, z + s * .07), V(.04, .028, .032), C(k ? '#d9b88a' : '#c9a27a'));
    }
    // ===== andadores hacia cada loseta con papel picado, fresnos con huacales entre ellos =====
    const dirs = T3.map(([q, rr]) => { const c = hexToWorld(q, rr), dx = c.x - cx, dz = c.z - cz, L = Math.hypot(dx, dz); return { a: Math.atan2(dz, dx), ux: dx / L, uz: dz / L, L }; });
    for (const d of dirs) {
      const x0 = cx + d.ux * .62, z0 = cz + d.uz * .5, x1 = cx + d.ux * (d.L + .45), z1 = cz + d.uz * (d.L + .45);
      strip(b, x0, z0, x1, z1, .2, EDGE, T - .003); strip(b, x0, z0, x1, z1, .16, PISO, T - .001);
      for (let t = 0; t <= 1; t += .25) busy.push({ x: x0 + (x1 - x0) * t, z: z0 + (z1 - z0) * t, r: .15 });
      const px = -d.uz * .12, pz = d.ux * .12;
      for (const t of [.3, .75]) { const ex = x0 + (x1 - x0) * t, ez = z0 + (z1 - z0) * t; papelPicado(b, ex + px, ez + pz, ex - px, ez - pz, T + .17); }
      // gente que llega con su bolsa del mandado
      for (let k = 0; k < 3; k++) { const t = .15 + r() * .75, o = (r() - .5) * .1; person(b, x0 + (x1 - x0) * t - d.uz * o, z0 + (z1 - z0) * t + d.ux * o, k + Math.round(d.a * 3)); }
    }
    for (let i = 0; i < 3; i++) {
      const A = dirs[i], B = dirs[(i + 1) % 3];
      let mx = A.ux + B.ux, mz = A.uz + B.uz; const ml = Math.hypot(mx, mz); mx /= ml; mz /= ml;
      const x = cx + mx * .98, z = cz + mz * .98;
      parkTree(b, x, z, 1.35, r);
      parkTree(b, x - mz * .2 + mx * .08, z + mx * .2 + mz * .08, 1.15, r);
      for (let k = 0; k < 3; k++) b.shape('box', V(x + mz * .14, T + (k === 2 ? .03 : 0), z - mx * .14 + (k === 1 ? .035 : 0)), V(.045, .03, .035), C(k === 2 ? '#d9b88a' : '#c9a27a'));
      busy.push({ x, z, r: .3 });
    }
    // camioneta de carga con huacales junto a la portada del poniente y un diablito
    {
      const x = cx - W / 2 - .2, z = cz + D / 2 + .1;
      b.shape('box', V(x, T + .012, z), V(.09, .035, .17), C('#f2f2ea'));
      b.shape('box', V(x, T + .047, z - .055), V(.085, .035, .06), C('#cfe0ea'));
      for (let k = 0; k < 4; k++) b.shape('box', V(x + (k % 2 - .5) * .04, T + .047 + Math.floor(k / 2) * .03, z + .04), V(.036, .028, .036), C(k % 3 ? '#c9a27a' : '#d9b88a'));
      for (const [wx, wz] of [[-.045, -.05], [.045, -.05], [-.045, .05], [.045, .05]]) b.shape('cyl6', V(x + wx, T + .012, z + wz), V(.014, .008, .014), C('#3a3a46'), { rot: E(0, 0, Math.PI / 2) });
      const dx = cx + W / 2 + .14, dz = cz - D / 2 - .14;
      bar(b, V(dx, T, dz), V(dx - .02, T + .1, dz - .03), .006, '#c8352e');
      for (let k = 0; k < 3; k++) b.shape('box', V(dx + .005, T + .008 + k * .028, dz + .012), V(.04, .026, .032), C(k === 1 ? '#d9b88a' : '#c9a27a'));
      person(b, dx - .03, dz - .05, 3);
    }
    // marchantes y compradores en la plaza
    for (let i = 0; i < 14; i++) {
      const s = i % 2 ? 1 : -1, x = cx - W / 2 + r() * W, z = cz + s * (D / 2 + .2 + r() * .06);
      person(b, x, z, i);
    }
    for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1; person(b, cx + s * (W / 2 + .1 + r() * .08), cz + (r() - .5) * .3, i + 2); }
    // lo que queda en las orillas: casitas sueltas o lo que traiga la vecina
    barrio(b, T3, busy, r, outer, { n: 2, inset: .6, fade: true });
    g.add(mesh(b));
    return g;
  }

  // torre de Reforma (cuatro clases: de cristal curva, de concreto con ranura, de cristal con diagonales, delgada)
  function tower(b, x, z, kind, f, sc = 1) {
    if (kind === 0) { const h = .78 * sc, w = .15 * sc; b.shape('box', V(x, T, z), V(w, h, w * .8), C('#6f9fc8')); b.shape('cyl12', V(x, T, z + f * w * .4), V(w * .5, h * .97, w * .22), C('#7fb0d6')); for (let y = .05; y < h; y += .06) b.shape('box', V(x, T + y, z), V(w * 1.01, .006, w * .81), C('#a9cce6')); }
    else if (kind === 1) { const h = .86 * sc, w = .14 * sc; b.shape('box', V(x, T, z), V(w, h, w), C('#cfc8bc')); b.shape('box', V(x, T + .04, z), V(w * .28, h - .06, w + .006), C('#56636f')); b.shape('box', V(x, T + .04, z), V(w + .006, h - .06, w * .28), C('#56636f')); for (let y = .12; y < h; y += .16) b.shape('box', V(x, T + y, z), V(w + .008, .02, w + .008), C('#6a7680')); }
    else if (kind === 2) { const h = .62 * sc, w = .17 * sc, zf = z + f * (w / 2 + .004); b.shape('box', V(x, T, z), V(w, h, w), C('#8fb3c9')); for (let k = 0; k < 3; k++) { const y0 = T + k * h / 3, y1 = y0 + h / 3; bar(b, V(x - w / 2, y0, zf), V(x + w / 2, y1, zf), .012, '#f3f0ea'); bar(b, V(x + w / 2, y0, zf), V(x - w / 2, y1, zf), .012, '#f3f0ea'); } b.shape('box', V(x, T + h, z), V(w * 1.02, .02, w * 1.02), C('#f3f0ea')); }
    else { const h = .55 * sc, w = .1 * sc; b.shape('box', V(x, T, z), V(w, h, w * 1.4), C('#e8e2d6')); for (let y = .05; y < h; y += .05) b.shape('box', V(x, T + y, z), V(w * .7, .016, w * 1.4 + .006), C('#7f9fb5')); b.shape('cone4', V(x, T + h, z), V(w * .7, .08, w), C('#c9c2b4')); }
  }

  // ===== Ángel de la Independencia (7): la glorieta con la columna al centro y Reforma que cruza la joya =====
  function angelColumn(b) {
    b.shape('cyl12', V(0, T, 0), V(.36, .012, .36), C('#cfc6b4'));
    b.shape('cyl12', V(0, T, 0), V(.27, .02, .27), C('#8fbf6a'));
    b.shape('box', V(0, T + .02, 0), V(.22, .07, .22), C(STONE));
    for (const [x, z] of [[.11, .11], [-.11, .11], [.11, -.11], [-.11, -.11]]) b.shape('ico1', V(x, T + .11, z), V(.025, .04, .025), C('#7a6a4a'));
    b.shape('cyl12', V(0, T + .09, 0), V(.08, .05, .08), C(STONE));
    b.shape('cyl12', V(0, T + .14, 0), V(.032, .78, .032), C('#efe9dc'));
    for (const y of [.3, .55, .8]) b.shape('cyl12', V(0, T + y, 0), V(.042, .015, .042), C(GOLD));
    b.shape('cyl12', V(0, T + .92, 0), V(.05, .025, .05), C(GOLD));
    const ay = T + .945;
    b.shape('cone8', V(0, ay, 0), V(.022, .08, .022), C(GOLD));
    b.shape('ico1', V(0, ay + .09, 0), V(.012, .012, .012), C(GOLD));
    for (const s of [-1, 1]) b.shape('box', V(-.012, ay + .07, s * .03), V(.008, .07, .045), C(GOLD), { rot: E(s * .5, 0, -.3) });
    b.shape('cyl6', V(.012, ay + .07, 0), V(.005, .06, .005), C(GOLD), { rot: E(0, 0, -.3) });
    b.shape('cyl12', V(.03, ay + .13, 0), V(.014, .004, .014), C(GOLD), { rot: E(Math.PI / 2, 0, 0) });
  }
  function angel7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(701);
    const outer = (q, rr, k) => nb?.(q + DIRS[k][0], rr + DIRS[k][1], (k + 3) % 6) || 'town';
    floorBlend(g, FLOWER7, outer, 7010);
    const busy = [];
    // Reforma: dos sentidos con camellón, cruzando la joya; la glorieta alrededor de la columna
    const X = 1.98;
    for (const s of [-1, 1]) { strip(b, -X, s * .15, X, s * .15, .2, '#8f8a80'); for (let x = -X + .1; x < X; x += .16) if (Math.abs(x) > .78) b.shape('box', V(x, T + .008, s * .15), V(.06, .003, .01), C('#f2efe6')); }
    strip(b, -X, 0, X, 0, .1, '#8fbf6a', T + .004);
    b.shape('cyl12', V(0, T - .001, 0), V(.78, .012, .78), C('#8f8a80'));
    for (let x = -X + .2; x < X - .1; x += .34) if (Math.abs(x) > .8) jacaranda(b, x, 0, 1.15, r);
    // banquetas con jacarandas
    for (const s of [-1, 1]) { strip(b, -X, s * .31, X, s * .31, .1, '#ddd4c2', T + .001); for (let x = -X + .15; x < X; x += .3) if (Math.abs(x) > .9) jacaranda(b, x, s * .31, .9 + r() * .2, r); }
    // coches en Reforma y dando la vuelta
    for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, x = -X + .15 + r() * (2 * X - .3); if (Math.abs(x) < .85) continue; car(b, x, s * (.1 + (i % 3 ? .1 : 0)), true, i); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + .4; car(b, Math.cos(a) * .66, Math.sin(a) * .66, Math.abs(Math.sin(a)) > .7, i + 2); }
    busy.push({ x: 0, z: 0, r: .85 });
    for (let x = -X; x <= X; x += .25) busy.push({ x, z: 0, r: .36 });
    // torres a los dos lados de Reforma
    let ti = 0;
    for (const s of [-1, 1]) for (const x of [-1.62, -1.12, .55, 1.08, 1.6, -.55]) {
      const z = s * (.6 + (ti % 2) * .12), kind = [0, 1, 2, 3, 1, 0, 2, 3, 0, 1, 3, 2][ti++];
      tower(b, x + (s > 0 ? .08 : 0), z, kind, -s, 1.25 + r() * .35);
      busy.push({ x, z, r: .2 });
    }
    // gente en la glorieta (el Ángel siempre tiene visitas)
    for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = .4 + r() * .1; person(b, Math.cos(a) * d, Math.sin(a) * d, i); }
    barrio(b, FLOWER7, busy, r, outer, { n: 3, inset: .62 });
    g.add(mesh(b));
    g.add(scaled(angelColumn, 1.75, 0, 0));
    return g;
  }

  // ===== Palacio de Bellas Artes (7): el palacio grande con su explanada y la Alameda al poniente =====
  function bellasPalace(b) {
    const M = '#f1ece0', M2 = '#e2dac8', z0 = -.16, zf = z0 + .17;
    b.shape('box', V(0, T, z0), V(.36, .24, .34), C(M));
    b.shape('box', V(0, T + .24, z0), V(.38, .02, .36), C(M2));
    for (const s of [-1, 1]) { b.shape('box', V(s * .26, T, z0 + .02), V(.18, .18, .3), C(M)); b.shape('box', V(s * .26, T + .18, z0 + .02), V(.2, .02, .32), C(M2)); }
    for (const i of [-1, 0, 1]) { b.shape('box', V(i * .1, T + .02, zf + .002), V(.064, .1, .004), C('#6a5a48')); b.shape('cyl12', V(i * .1, T + .12, zf - .001), V(.032, .006, .032), C('#6a5a48'), { rot: E(Math.PI / 2, 0, 0) }); }
    for (const x of [-.15, -.135, -.05, .05, .135, .15]) b.shape('cyl12', V(x, T + .02, zf + .012), V(.009, .19, .009), C('#ffffff'));
    b.shape('box', V(0, T, zf + .03), V(.4, .02, .06), C(M2));
    for (const x of [-.15, 0, .15]) b.shape('ico0', V(x, T + .27, zf - .01), V(.022, .03, .018), C('#ffffff'));
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.shape('box', V(s * .26 + (i - 1) * .055, T + .07, z0 + .172), V(.03, .06, .004), C('#6a5a48'));
    b.shape('cyl12', V(0, T + .26, z0), V(.12, .06, .12), C(M));
    b.shape('ico2', V(0, T + .32, z0), V(.125, .15, .125), C('#e8902e'));
    b.shape('cyl12', V(0, T + .355, z0), V(.118, .014, .118), C('#f2c94c'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; bar(b, V(Math.cos(a) * .124, T + .32, z0 + Math.sin(a) * .124), V(Math.cos(a) * .03, T + .462, z0 + Math.sin(a) * .03), .008, '#f6e3a0'); }
    b.shape('cyl12', V(0, T + .45, z0), V(.032, .05, .032), C(M));
    b.shape('cone8', V(0, T + .5, z0), V(.036, .03, .036), C(GOLD));
    b.shape('oct1', V(0, T + .545, z0), V(.012, .014, .012), C(GOLD));
    for (const s of [-1, 1]) b.shape('box', V(s * .02, T + .55, z0), V(.03, .006, .012), C(GOLD), { rot: E(0, 0, s * .4) });
    for (const s of [-1, 1]) { b.shape('cyl12', V(s * .15, T + .24, zf - .03), V(.036, .03, .036), C(M)); b.shape('ico1', V(s * .15, T + .27, zf - .03), V(.038, .045, .038), C('#e8b040')); }
    b.shape('box', V(0, T, z0 - .23), V(.3, .34, .12), C(M2));
    b.shape('cone4', V(0, T + .34, z0 - .23), V(.2, .07, .09), C('#9fc0cf'));
    // la explanada con los pegasos
    b.shape('box', V(0, T - .003, .24), V(.9, .012, .34), C('#ece6d8'));
    for (const [x, z] of [[-.3, .12], [.3, .12], [-.3, .34], [.3, .34]]) {
      b.shape('box', V(x, T, z), V(.05, .08, .05), C(M2));
      b.shape('box', V(x, T + .1, z), V(.05, .024, .02), C('#f8f6f0'), { rot: E(0, 0, .3) });
      b.shape('box', V(x + .024, T + .115, z), V(.014, .04, .014), C('#f8f6f0'), { rot: E(0, 0, -.4) });
      for (const s of [-1, 1]) b.shape('box', V(x - .005, T + .115, z + s * .02), V(.04, .004, .03), C('#f8f6f0'), { rot: E(s * .7, 0, .2) });
    }
  }
  function bellas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(702);
    // la Alameda (poniente) es pradera; lo demás, ciudad
    const own = (q, rr) => q < 0 ? 'grass' : 'town';
    const outer = (q, rr, k) => nb?.(q + DIRS[k][0], rr + DIRS[k][1], (k + 3) % 6) || own(q, rr, k);
    floorBlend(g, FLOWER7, outer, 7020);
    const K = 2.05, px = .25, pz = -.35, busy = [{ x: px, z: pz - .2, r: .95 }, { x: px, z: pz + .55, r: .7 }];
    // la Alameda: pasto, caminos en diagonal, fuentes y muchos árboles
    b.shape('box', V(-1.45, T - .001, .1), V(1.1, .01, 1.9), C('#9fc47a'), { rot: E(0, .52, 0) });
    strip(b, -1.95, -.7, -.85, .95, .07, '#e6dcc6', T + .006); strip(b, -1.9, .9, -.9, -.6, .07, '#e6dcc6', T + .006);
    for (const [x, z] of [[-1.4, .12], [-1.55, -.75], [-1.25, 1.05]]) { b.shape('cyl12', V(x, T, z), V(.13, .03, .13), C('#d8d0c0')); b.shape('cyl12', V(x, T + .01, z), V(.1, .025, .1), C('#8fc8e0')); b.shape('cyl6', V(x, T + .03, z), V(.015, .07, .015), C('#d8d0c0')); busy.push({ x, z, r: .16 }); }
    for (let i = 0; i < 26; i++) { const x = -2.1 + r() * 1.35, z = -1.4 + r() * 2.8; if (busy.some(B => Math.hypot(x - B.x, z - B.z) < B.r)) continue; if (Math.abs(z) > 1.6 - Math.abs(x + 1.4) * .3) continue; (i % 3 ? jacaranda : parkTree)(b, x, z, 1.05 + r() * .3, r); busy.push({ x, z, r: .1 }); }
    // Avenida Juárez al sur, con edificios y coches
    strip(b, -1, 1.12, 2, 1.12, .2, '#8f8a80');
    for (let i = 0; i < 6; i++) car(b, -.8 + i * .45 + r() * .1, 1.07 + (i % 2) * .1, true, i);
    for (const [x, h, col] of [[.05, .42, '#d8cfc0'], [.5, .55, '#c9b9a0'], [.95, .38, '#e2d6c2'], [1.4, .5, '#bfb2a0']]) { b.shape('box', V(x, T, 1.45), V(.32, h, .26), C(col)); for (let y = .06; y < h - .02; y += .07) b.shape('box', V(x, T + y, 1.319), V(.27, .03, .004), C('#6f8596')); busy.push({ x, z: 1.45, r: .22 }); }
    // gente en la explanada
    for (let i = 0; i < 18; i++) person(b, px - .7 + r() * 1.4, pz + .5 + r() * .45, i);
    barrio(b, FLOWER7, busy, r, outer, { n: 3, inset: .62 });
    g.add(mesh(b));
    g.add(scaled(bellasPalace, K, px, pz));
    return g;
  }

  // ===== Templo Mayor (7): la excavación grande con el templo doble, pasarelas, el museo y una iglesia =====
  function temploCore(b) {
    const P1 = '#b8a68a', P2 = '#a99779';
    b.shape('box', V(-.05, T - .002, -.02), V(.92, .012, .82), C('#bfae8c'));
    for (const [x, z, w, d] of [[-.05, -.43, .94, .03], [-.05, .39, .94, .03], [-.51, -.02, .03, .84], [.41, -.02, .03, .84]]) b.shape('box', V(x, T, z), V(w, .05, d), C('#9a8a70'));
    for (let i = 0; i < 5; i++) { const w = .74 - i * .12, d = .6 - i * .09, y = T + i * .05; b.shape('frustum4', V(-.05, y, -.1 - i * .015), V(w, .05, d), C(i % 2 ? P2 : P1)); }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 10; i++) { const h = (i + 1) * .025, z = .19 - i * .025; b.shape('box', V(-.05 + s * .065, T, z), V(.09, h, .026), C(i % 2 ? '#c8b89a' : '#d4c4a4')); b.shape('box', V(-.05 + s * .122, T, z), V(.022, h + .01, .026), C('#9a8a6e')); }
      b.shape('ico1', V(-.05 + s * .125, T + .02, .22), V(.025, .022, .03), C('#a89a80'));
    }
    const yt = T + .25;
    for (const s of [-1, 1]) {
      const x = -.05 + s * .08; b.shape('box', V(x, yt, -.16), V(.12, .08, .1), C(s < 0 ? '#f2ece0' : '#c8553d'));
      if (s < 0) for (let k = 0; k < 3; k++) b.shape('box', V(x, yt + .015 + k * .025, -.109), V(.12, .01, .004), C('#4f7fae'));
      else for (let k = 0; k < 4; k++) b.shape('box', V(x - .045 + k * .03, yt + .06, -.109), V(.012, .012, .004), C('#f2ece0'));
      b.shape('box', V(x, yt, -.109), V(.035, .05, .004), C('#3a3028'));
    }
    b.shape('cyl12', V(-.05, T + .004, .3), V(.07, .012, .07), C('#d8c8a8')); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28; b.shape('box', V(-.05 + Math.cos(a) * .035, T + .017, .3 + Math.sin(a) * .035), V(.025, .003, .006), C('#8a7a5e'), { rot: E(0, -a, 0) }); }
  }
  function templo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(703);
    const outer = (q, rr, k) => nb?.(q + DIRS[k][0], rr + DIRS[k][1], (k + 3) % 6) || 'town';
    floorBlend(g, FLOWER7, outer, 7030);
    const K = 2.25, busy = [{ x: -.1, z: -.05, r: 1.15 }];
    // pasarela de madera al oriente y al sur, con barandal y gente asomada
    const W = '#a0703f';
    strip(b, 1.05, -1.2, 1.05, 1.05, .1, W, T + .07, .014); strip(b, -1.25, 1.05, 1.05, 1.05, .1, W, T + .07, .014);
    for (let z = -1.15; z <= 1.0; z += .13) b.shape('box', V(1.05, T, z), V(.012, .08, .012), C('#7a5a3a'));
    for (let x = -1.2; x <= 1.0; x += .13) b.shape('box', V(x, T, 1.05), V(.012, .08, .012), C('#7a5a3a'));
    for (let i = 0; i < 16; i++) { const along = i % 2, t = -1.1 + r() * 2.1; person(b, along ? 1.05 : t, along ? t : 1.05, i, .084); }
    busy.push({ x: 1.05, z: 0, r: .14 }, { x: 0, z: 1.05, r: .14 });
    // el museo: caja de concreto al sureste con ventanales y una plaza al frente
    b.shape('box', V(1.55, T, .9), V(.55, .3, .45), C('#d8d0c4')); b.shape('box', V(1.55, T + .3, .9), V(.57, .02, .47), C('#bdb5a8'));
    for (let k = 0; k < 5; k++) b.shape('box', V(1.33 + k * .11, T + .08, .673), V(.07, .14, .004), C('#5a6a7a'));
    busy.push({ x: 1.55, z: .9, r: .4 });
    // la iglesia colonial al suroeste (la Catedral queda a un lado del Templo)
    b.shape('box', V(-1.35, T, 1.15), V(.5, .3, .3), C('#cbbfa8')); b.shape('box', V(-1.35, T + .3, 1.15), V(.52, .02, .32), C('#b8ab92'));
    for (const s of [-1, 1]) { b.shape('box', V(-1.35 + s * .2, T, .99), V(.12, .44, .12), C('#cbbfa8')); b.shape('ico2', V(-1.35 + s * .2, T + .5, .99), V(.06, .09, .06), C('#b8a88e')); }
    b.shape('cyl12', V(-1.35, T + .3, 1.2), V(.08, .06, .08), C('#cbbfa8')); b.shape('ico2', V(-1.35, T + .36, 1.2), V(.08, .1, .08), C('#c9b892'));
    busy.push({ x: -1.35, z: 1.1, r: .38 });
    // árboles y gente en la plaza de enfrente
    for (const [x, z] of [[-1.5, -.9], [-1.8, .2], [1.75, -.6], [.2, -1.85], [-.5, -1.8], [1.9, .1]]) { jacaranda(b, x, z, 1.1, r); busy.push({ x, z, r: .12 }); }
    for (let i = 0; i < 12; i++) person(b, -1.8 + r() * .5, -.5 + r() * 1.2, i + 3);
    barrio(b, FLOWER7, busy, r, outer, { n: 3, inset: .62 });
    g.add(mesh(b));
    g.add(scaled(temploCore, K, .02, -.05));
    return g;
  }



  // ===================== las demás, con manoKit =====================
  const mano = (() => {
    const { T, mesh, floorBlend, barrio, strip, person, car, scaled, insideFoot, jacaranda, parkTree } = K;
    const { CALLE, COYO, CX3, CZ3, PEOPLE2, T3, T3EDGES, ahuehuete, avenueSegs, busyLine, byMid, carA, edgeOf, globero, grove, hexW, hits, inF, inT3, laurel, lava, lights, lineHouses, mariachi, mariachiGroup, outer3, outerOf, pedregalPlant, rowHouses, stall, street, streetExits, calle, humo } = manoKit(K);
    // ===================== Castillo de Chapultepec =====================
    // El cerro con el castillo arriba en medio; el bosque de ahuehuetes lo rodea apretado. Por el sur sube la
    // calzada desde la Puerta de los Leones (suroeste, pradera) con puestos y paseantes; al sureste el Altar a la
    // Patria (las seis columnas de los Niños Héroes); al noreste (pradera) un claro con gente de día de campo.
    function castilloCore(b) {
      const r = rnd(83);
      b.shape('ico2', V(0, T - .06, 0), V(.5, .34, .44), C('#7fae5a'), { jitter: .05, rand: r });
      for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28 + .3; b.shape('ico1', V(Math.cos(a) * .4, T + .04 + (k % 2) * .04, Math.sin(a) * .34), V(.08, .08, .06), C(['#a8a08a', '#9a9280', '#b8b09a'][k % 3]), { jitter: .2, rand: r, rot: E(0, -a, 0) }); }
      const y = T + .27, cream = '#efe2c4', cream2 = '#d9ccae', vid = '#6d8fa6';
      b.shape('box', V(0, y - .03, 0), V(.68, .05, .42), C(cream2));
      for (const [x, z, w, d] of [[-.12, -.08, .42, .16], [.18, .06, .2, .26]]) {
        b.shape('box', V(x, y, z), V(w, .14, d), C(cream)); b.shape('box', V(x, y + .07, z), V(w + .006, .008, d + .006), C(cream2)); b.shape('box', V(x, y + .14, z), V(w + .01, .012, d + .01), C(cream2));
        for (let k = 0; k < Math.floor(w / .045); k++) b.shape('box', V(x + .006, y + .152, z - d / 2 + .02 + k * (d - .04) / Math.max(1, Math.floor(w / .045) - 1)), V(w, .015, .004), C('#e8dcc0'));
      }
      for (let i = 0; i < 9; i++) for (const yy of [y + .02, y + .09]) b.shape('box', V(-.31 + i * .045, yy, .001), V(.022, .042, .004), C(vid));
      for (let i = 0; i < 5; i++) for (const yy of [y + .02, y + .09]) b.shape('box', V(.281, yy, -.04 + i * .045), V(.004, .042, .022), C(vid));
      for (let i = 0; i < 7; i++) b.shape('box', V(-.28 + i * .055, y, .012), V(.008, .065, .008), C(cream));
      b.shape('box', V(-.25, y + .14, -.12), V(.12, .1, .1), C(cream)); b.shape('box', V(-.25, y + .24, -.12), V(.13, .012, .11), C(cream2));
      b.shape('box', V(-.25, y + .25, -.12), V(.05, .07, .05), C(cream)); b.shape('cyl6', V(-.25, y + .32, -.12), V(.004, .12, .004), C('#5a4632'));
      for (let k = 0; k < 3; k++) b.shape('box', V(-.23 + k * .025, y + .42, -.12), V(.025, .035, .003), C(['#3c8a4f', '#fbf6ec', '#c8303a'][k]), { sway: .8 });
      b.shape('box', V(.08, y - .004, -.13), V(.22, .012, .12), C('#6faa4a')); for (const s of [-1, 1]) b.shape('box', V(.08 + s * .08, y + .006, -.13), V(.02, .02, .1), C('#4f8a3a')); b.shape('cyl12', V(.08, y + .004, -.13), V(.025, .015, .025), C('#7fc8d8'));
      // la rampa que sube en curva por la ladera del frente
      for (let k = 0; k < 9; k++) { const t = k / 8, a = 1.0 + t * 1.9, rr = .5 - t * .17, xx = Math.cos(a) * rr, zz = Math.sin(a) * rr * .9; b.shape('box', V(xx, T + .01 + t * .23, zz), V(.07, .014, .05), C('#c8bca6'), { rot: E(0, -a, 0) }); }
      // algunos árboles en las laderas
      for (let k = 0; k < 10; k++) { const a = r() * 6.28, d = .3 + r() * .1; if (Math.sin(a) > .3) continue; parkTree(b, Math.cos(a) * d, Math.sin(a) * d * .9 - .02, .5 + r() * .2, r); }
    }
    function castillo7(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7040);
      const outer = outerOf(nb, (q, rr, k) => k === 2 || k === 5 ? 'grass' : 'forest');
      floorBlend(g, FLOWER7, outer, 7040, byMid((x, z) => x - z * .9 < -2.3 || x - z * .9 > 1.9 ? 'grass' : 'forest'));
      const KC = 2.15, cz = -.35, busy = [{ x: 0, z: cz, r: 1.05 }];
      // la calzada: de la Puerta de los Leones (suroeste) al pie de la rampa, con su banqueta de piedra
      const path = [[-2.05, 1.35], [-1.5, 1.45], [-.95, 1.25], [-.4, 1.15], [.1, .95], [.55, .75]];
      for (let i = 0; i < path.length - 1; i++) { const [x0, z0] = path[i], [x1, z1] = path[i + 1]; strip(b, x0, z0, x1, z1, .2, '#d9ccb0', T + .002); }
      for (const [x, z] of path) { b.shape('cyl12', V(x, T + .002, z), V(.1, .012, .1), C('#d9ccb0')); busy.push({ x, z, r: .17 }); }
      // la Puerta de los Leones: dos pedestales con su león echado y la reja
      for (const s of [-1, 1]) {
        const x = -2.0, z = 1.35 + s * .2;
        b.shape('box', V(x, T, z), V(.12, .12, .1), C('#cfc6b4')); b.shape('box', V(x, T + .12, z), V(.14, .015, .12), C('#b8ae9a'));
        b.shape('ico1', V(x, T + .16, z), V(.05, .035, .03), C('#7a6a4a')); b.shape('ico1', V(x + .04, T + .19, z), V(.025, .03, .025), C('#7a6a4a'));
      }
      for (let i = -3; i <= 3; i++) b.shape('box', V(-2.02, T, 1.35 + i * .045), V(.006, .1, .006), C('#3a3a3a'));
      // puestos a lo largo de la calzada (globos, dulces, juguetes) y paseantes
      [[-1.55, 1.68, '#e84a8a'], [-1.2, 1.55, '#2fa3d9'], [-.75, 1.02, '#f2c230'], [-.25, 1.4, '#4caf50']].forEach(([x, z, col], i) => { stall(b, x, z, i * .4, col); busy.push({ x, z, r: .1 }); });
      for (let i = 0; i < 16; i++) { const t = r() * (path.length - 1), j = Math.floor(t), f = t - j, [x0, z0] = path[j], [x1, z1] = path[j + 1]; person(b, x0 + (x1 - x0) * f + (r() - .5) * .12, z0 + (z1 - z0) * f + (r() - .5) * .12, i); }
      globero(b, r, -1.35, 1.25);
      // Altar a la Patria: las seis columnas en semicírculo sobre su escalinata, con la figura al centro
      const ax = 1.45, az = 1.05;
      b.shape('cyl12', V(ax, T, az), V(.42, .02, .34), C('#e6dfd0'));
      for (let i = 0; i < 3; i++) b.shape('box', V(ax, T + .02 + i * .015, az - .05 - i * .04), V(.5 - i * .05, .015, .12), C('#d6cdb9'));
      for (let i = 0; i < 6; i++) { const a = Math.PI * (.15 + i / 5 * .7), x = ax + Math.cos(a) * .3, z = az - .05 - Math.sin(a) * .2; b.shape('cyl12', V(x, T + .02, z), V(.02, .44 + (i === 2 || i === 3 ? .04 : 0), .02), C('#f4f0e6')); b.shape('ico1', V(x, T + .48, z), V(.026, .02, .02), C('#6b5a3a')); }
      b.shape('box', V(ax, T + .02, az - .12), V(.08, .1, .06), C('#e6dfd0')); b.shape('ico1', V(ax, T + .16, az - .12), V(.03, .05, .03), C('#6b5a3a'));
      for (let i = 0; i < 8; i++) person(b, ax - .25 + r() * .5, az + .12 + r() * .14, i + 2);
      busy.push({ x: ax, z: az - .05, r: .45 });
      // el claro del noreste: pasto con mantas de día de campo, gente y un balón
      const nx = 1.6, nz = -1.0;
      b.shape('cyl12', V(nx, T - .002, nz), V(.55, .008, .42), C('#a8cf72'));
      [['#e84a8a', .2], ['#2fa3d9', -.4], ['#f2c230', .9]].forEach(([col, a], i) => { const x = nx - .25 + i * .25, z = nz + (i - 1) * .12; b.shape('box', V(x, T + .004, z), V(.12, .004, .09), C(col), { rot: E(0, a, 0) }); person(b, x + .03, z + .02, i + 1); person(b, x - .04, z - .03, i + 4); });
      b.shape('oct1', V(nx + .3, T + .015, nz + .2), V(.015, .015, .015), C('#fbf6ec'));
      busy.push({ x: nx, z: nz, r: .48 });
      // el bosque: ahuehuetes y fresnos apretados por todo lo demás, más tupido hacia atrás
      grove(b, r, busy, { step: .25, keep: .78, plant: (x, z) => { if (z < -.4 || r() < .55) ahuehuete(b, x, z, .95 + r() * .45, r); else parkTree(b, x, z, 1 + r() * .4, r); busy.push({ x, z, r: .07 }); } });
      g.add(mesh(b));
      g.add(scaled(castilloCore, KC, 0, cz));
      return g;
    }

    // ===================== Museo Nacional de Antropología =====================
    // El museo en U con el patio, el estanque y el paraguas en medio; enfrente (sur) la explanada con el palo de
    // los Voladores de Papantla, que dan vueltas, y luego el bosque de Chapultepec (sureste, sur y suroeste). Atrás
    // (norte) Reforma con coches y jacarandas, el Tláloc de piedra al noreste y edificios de la ciudad al noroeste.
    function antropoCore(b) {
      const W = '#e8e2d6', D = '#8a8478', H = .14;
      for (const [x, z, w, d] of [[0, -.52, .86, .14], [-.43, -.1, .14, .7], [.43, -.1, .14, .7]]) {
        b.shape('box', V(x, T, z), V(w, H, d), C(W));
        b.shape('box', V(x, T + H * .55, z), V(w + .006, H * .35, d + .006), C(D));
        for (let i = 0; i < Math.max(w, d) / .05; i++) { const t = -Math.max(w, d) / 2 + .025 + i * .05; b.shape('box', V(x + (w > d ? t : 0), T + H * .55, z + (w > d ? 0 : t)), V(w > d ? .012 : w + .01, H * .35, w > d ? d + .01 : .012), C(W)); }
        b.shape('box', V(x, T + H, z), V(w + .02, .015, d + .02), C(W));
      }
      b.shape('box', V(0, T - .002, -.1), V(.72, .01, .7), C('#d6cdb9'));
      b.shape('box', V(0, T - .001, -.33), V(.6, .012, .22), C('#7fc8d8'));
      for (let i = 0; i < 10; i++) b.shape('cyl6', V(-.26 + i * .055, T, -.4 + (i % 2) * .02), V(.004, .05 + (i % 3) * .015, .004), C('#5f8f4a'));
      const pz = .08, top = T + .26;
      b.shape('cyl12', V(0, T, pz), V(.08, .012, .08), C('#7fc8d8'));
      b.shape('cyl12', V(0, T, pz), V(.03, .26, .03), C('#a89a84'));
      for (let k = 0; k < 4; k++) b.shape('box', V(0, T + .05 + k * .05, pz), V(.064, .018, .064), C('#8a7a64'), { rot: E(0, k * .4, 0) });
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; b.shape('box', V(Math.cos(a) * .045, T, pz + Math.sin(a) * .045), V(.012, .25, .004), C('#cfeef6'), { rot: E(0, -a + Math.PI / 2, 0) }); }
      b.shape('box', V(0, top, pz), V(.56, .03, .42), C('#c9c2b4'));
      b.shape('box', V(0, top + .03, pz), V(.5, .008, .36), C('#b8b0a2'));
    }
    function antropologia7(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7050);
      const outer = outerOf(nb, (q, rr, k) => k <= 2 ? 'forest' : 'town');
      floorBlend(g, FLOWER7, outer, 7050, byMid((x, z) => z > .9 - Math.abs(x) * .2 ? 'forest' : 'town'));
      const KM = 2.0, mz = -.2, busy = [{ x: 0, z: mz - .2, r: 1.0 }, { x: -.6, z: mz + .3, r: .4 }, { x: .6, z: mz + .3, r: .4 }];
      // explanada de la entrada, con gente
      b.shape('box', V(0, T - .002, .95), V(1.6, .012, .55), C('#e6dfd0'));
      for (let i = 0; i < 22; i++) person(b, -.7 + r() * 1.4, .75 + r() * .4, i);
      busy.push({ x: -.4, z: .95, r: .35 }, { x: .2, z: .95, r: .35 });
      // Reforma por detrás: dos sentidos, camellón con jacarandas y coches
      const RZ = -1.5;
      for (const s of [-1, 1]) strip(b, -2.05, RZ + s * .11, 2.05, RZ + s * .11, .17, '#8f8a80', T + .001);
      strip(b, -2.05, RZ, 2.05, RZ, .06, '#8fbf6a', T + .004);
      for (let x = -1.9; x <= 1.9; x += .42) jacaranda(b, x + (r() - .5) * .1, RZ, .95, r);
      for (let i = 0; i < 9; i++) car(b, -1.8 + i * .45 + r() * .1, RZ + (i % 2 ? .11 : -.11), true, i);
      for (let x = -2.1; x <= 2.1; x += .25) busy.push({ x, z: RZ, r: .26 });
      // el Tláloc: el monolito gris sobre su base, junto a Reforma (noreste)
      const tx = 1.55, tz = -.95;
      b.shape('box', V(tx, T, tz), V(.3, .03, .3), C('#d6cdb9'));
      b.shape('box', V(tx, T + .03, tz), V(.14, .42, .1), C('#8a8478'));
      for (let i = 0; i < 5; i++) b.shape('box', V(tx, T + .1 + i * .07, tz + .052), V(.1 - (i % 2) * .03, .02, .006), C('#6a6458'));
      b.shape('box', V(tx, T + .45, tz), V(.16, .04, .11), C('#7a7468'));
      for (let i = 0; i < 4; i++) person(b, tx - .15 + i * .1, tz + .22, i + 1);
      busy.push({ x: tx, z: tz, r: .25 });
      // los Voladores de Papantla: el palo alto con el bastidor que gira y los cuatro colgados de sus cuerdas
      const vx = 1.05, vz = 1.3, PH = 1.15;
      b.shape('cyl12', V(vx, T, vz), V(.22, .006, .22), C('#d9ccb0'));
      b.shape('cyl6', V(vx, T, vz), V(.016, PH, .016), C('#8a6a4a'));
      for (let i = 0; i < 4; i++) b.shape('box', V(vx, T + .04 + i * .015, vz), V(.008, .002, .03), C('#6a4a32'), { rot: E(0, i * .8, 0) });
      b.shape('cyl6', V(vx, T + PH, vz), V(.03, .012, .03), C('#6a4a32'));
      person(b, vx, vz, 1, PH + .012 - 0); // el caporal arriba
      for (let i = 0; i < 12; i++) { const a = r() * 6.28, d = .3 + r() * .08; person(b, vx + Math.cos(a) * d, vz + Math.sin(a) * d * .8, i); }
      busy.push({ x: vx, z: vz, r: .32 });
      const vol = new Builder();
      vol.shape('box', V(0, PH - .04, 0), V(.13, .01, .13), C('#a0703f'));
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * 6.28, x = Math.cos(a) * .3, z = Math.sin(a) * .3;
        bar(vol, V(Math.cos(a) * .06, PH - .04, Math.sin(a) * .06), V(x, PH * .55, z), .002, '#e8e0cc');
        vol.shape('cyl6', V(x, PH * .55 - .05, z), V(.011, .045, .011), C(['#c8352e', '#2f8fb5', '#f2c230', '#4caf50'][i]), { rot: E(0, 0, Math.PI) });
        vol.shape('cone6', V(x, PH * .55 - .1, z), V(.016, .03, .016), C('#c8352e'));
        vol.shape('oct1', V(x, PH * .55 - .085, z), V(.01, .01, .01), C('#c9926a'));
      }
      const vm = mesh(vol); vm.position.set(vx, T, vz);
      // el bosque al sur, con un andador que baja de la explanada
      strip(b, -.3, 1.2, -.6, 2.4, .12, '#d9ccb0', T + .002);
      for (let t = 0; t <= 1; t += .1) busy.push({ x: -.3 - .3 * t, z: 1.2 + 1.2 * t, r: .1 });
      grove(b, r, busy, { step: .25, keep: .8, test: (x, z) => z > .75 - Math.abs(x) * .15, plant: (x, z) => { (r() < .6 ? ahuehuete : (bb, xx, zz, s, rr) => parkTree(bb, xx, zz, s * 1.1, rr))(b, x, z, .9 + r() * .4, r); busy.push({ x, z, r: .07 }); } });
      // la ciudad al norte de Reforma y al noroeste: edificios de Polanco (lo de las orillas de pueblo)
      barrio(b, FLOWER7, busy, r, outer, { n: 3, inset: .6, h: [.14, .3] });
      g.add(mesh(b));
      g.add(scaled(antropoCore, KM, 0, mz));
      g.add(vm);
      g.userData.update = t => { vm.rotation.y = t * .9; };
      return g;
    }

    // ===================== Basílica de Guadalupe =====================
    // El atrio enorme lleno de peregrinos y concheros en medio; atrás la Basílica nueva (redonda, techo verde) y
    // la antigua al noroeste con sus cuatro torres; el Pocito (cúpula de azulejo) al oriente; al noreste el cerro
    // del Tepeyac con su escalinata y la capilla del Cerrito arriba; al suroeste un jardín; al sur la calzada
    // con los puestos de recuerdos.
    function basilicaNueva(b) {
      b.shape('cyl12', V(0, T, 0), V(.36, .08, .36), C('#f1ece0'));
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; b.shape('box', V(Math.cos(a) * .362, T + .01, Math.sin(a) * .362), V(.05, .06, .004), C('#c9c2b4'), { rot: E(0, -a + Math.PI / 2, 0) }); }
      b.shape('cone8', V(0, T + .08, 0), V(.44, .24, .44), C('#3f8f7a'));
      b.shape('cone8', V(0, T + .081, 0), V(.445, .02, .445), C('#2f7a66'));
      b.shape('cyl6', V(0, T + .3, 0), V(.006, .16, .006), C('#d9b45a'));
      b.shape('box', V(0, T + .42, 0), V(.06, .008, .008), C('#d9b45a'));
      b.shape('box', V(0, T, .37), V(.3, .1, .03), C('#e6dfd0'));
      for (let i = 0; i < 7; i++) b.shape('box', V(-.12 + i * .04, T + .015, .387), V(.026, .06, .004), C('#6a5a48'));
    }
    function basilicaAntigua(b) {
      b.shape('box', V(0, T, 0), V(.26, .16, .22), C('#d9c3a5'));
      b.shape('box', V(0, T + .16, 0), V(.27, .015, .23), C('#c8b090'));
      for (const [dx, dz] of [[-.13, -.11], [.13, -.11], [-.13, .11], [.13, .11]]) { b.shape('box', V(dx, T, dz), V(.06, .24, .06), C('#d9c3a5')); b.shape('oct1', V(dx, T + .26, dz), V(.03, .035, .03), C('#e8b860')); }
      b.shape('oct1', V(0, T + .2, 0), V(.08, .08, .08), C('#f2c94c'));
      b.shape('cone6', V(0, T + .27, 0), V(.015, .05, .015), C('#d9b45a'));
      b.shape('box', V(0, T + .02, .112), V(.06, .09, .004), C('#6a5a48'));
    }
    function basilica7(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7060);
      const outer = outerOf(nb, (q, rr, k) => k === 2 || k === 5 ? 'grass' : 'town');
      floorBlend(g, FLOWER7, outer, 7060, byMid((x, z) => (x > 1.0 && z < -.3) || (x < -1.2 && z > .4) ? 'grass' : 'town'));
      const busy = [];
      // el atrio: plancha de cantera con su cuadrícula
      const AX = -.05, AZ = .35, AW = 2.4, AD = 1.5;
      b.shape('box', V(AX, T - .001, AZ), V(AW, .012, AD), C('#e2d9c6'));
      for (let i = -5; i <= 5; i++) b.shape('box', V(AX + i * AW / 11, T + .006, AZ), V(.006, .002, AD), C('#cbbfa8'));
      for (let j = -3; j <= 3; j++) b.shape('box', V(AX, T + .006, AZ + j * AD / 7), V(AW, .002, .006), C('#cbbfa8'));
      // peregrinos: muchos, algunos de rodillas (más bajitos), y los concheros bailando en círculo con penacho
      for (let i = 0; i < 46; i++) { const x = AX - AW / 2 + .1 + r() * (AW - .2), z = AZ - AD / 2 + .15 + r() * (AD - .3); if (Math.hypot(x - .55, z - .55) < .3) continue; person(b, x, z, i, r() < .15 ? -.02 : 0); }
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, x = .55 + Math.cos(a) * .2, z = .55 + Math.sin(a) * .16; person(b, x, z, 1); b.shape('cone6', V(x, T + .06, z), V(.022, .045, .006), C(['#e84a3a', '#f2c230', '#3fa36a'][i % 3]), { rot: E(0, -a, 0) }); }
      b.shape('cyl6', V(.55, T, .55), V(.03, .04, .03), C('#8a5a3a')); // el tambor
      busy.push({ x: AX, z: AZ, r: 1.15 }, { x: AX - .8, z: AZ, r: .7 }, { x: AX + .8, z: AZ, r: .7 });
      // la Basílica nueva al fondo y la antigua al noroeste
      g.add(scaled(basilicaNueva, 2.4, .05, -1.35)); busy.push({ x: .05, z: -1.35, r: 1.0 });
      g.add(scaled(basilicaAntigua, 2.0, -1.45, -.6, .25)); busy.push({ x: -1.45, z: -.6, r: .45 });
      // el Pocito al oriente: capilla redonda con cúpula de azulejo blanco y azul
      const px = 1.55, pz = .55;
      b.shape('cyl12', V(px, T, pz), V(.17, .14, .17), C('#e8dcc4'));
      b.shape('ico2', V(px, T + .14, pz), V(.15, .12, .15), C('#f2f2ee'));
      for (let k = 0; k < 6; k++) b.shape('box', V(px, T + .17, pz), V(.305, .02, .012), C('#3f6eae'), { rot: E(0, k / 6 * Math.PI, 0) });
      b.shape('cyl6', V(px, T + .25, pz), V(.025, .05, .025), C('#e8dcc4')); b.shape('ico1', V(px, T + .31, pz), V(.03, .03, .03), C('#3f6eae'));
      for (const s of [-1, 1]) { b.shape('cyl12', V(px + s * .17, T, pz + .1), V(.07, .1, .07), C('#e8dcc4')); b.shape('ico1', V(px + s * .17, T + .1, pz + .1), V(.065, .06, .065), C('#f2f2ee')); }
      busy.push({ x: px, z: pz, r: .32 });
      // el cerro del Tepeyac al noreste: ladera verde, escalinata en zigzag y la capilla del Cerrito arriba
      const hx = 1.65, hz = -.95;
      b.shape('ico2', V(hx, T - .08, hz), V(.62, .42, .55), C('#8fb862'), { jitter: .06, rand: r });
      for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + .5; b.shape('ico1', V(hx + Math.cos(a) * .48, T + .02, hz + Math.sin(a) * .42), V(.07, .06, .06), C('#a89f88'), { jitter: .2, rand: r }); }
      for (let k = 0; k < 10; k++) { const t = k / 9, zig = (Math.floor(k / 2) % 2 ? 1 : -1) * .12; b.shape('box', V(hx - .35 + t * .28 + zig, T + .02 + t * .28, hz + .4 - t * .38), V(.09, .015, .05), C('#cfc3a8')); if (k % 3 === 1) person(b, hx - .35 + t * .28 + zig, hz + .4 - t * .38, k, .03 + t * .28); }
      b.shape('box', V(hx, T + .3, hz - .02), V(.16, .1, .12), C('#efe2c4')); b.shape('box', V(hx, T + .4, hz - .02), V(.17, .012, .13), C('#d9ccae'));
      b.shape('box', V(hx - .05, T + .4, hz - .02), V(.04, .08, .04), C('#efe2c4')); b.shape('ico1', V(hx - .05, T + .5, hz - .02), V(.025, .03, .025), C('#e8b860'));
      for (let k = 0; k < 7; k++) { const a = r() * 6.28, d = .25 + r() * .2, x = hx + Math.cos(a) * d, z = hz + Math.sin(a) * d * .9; if (Math.abs(x - hx + .2) < .12 && z > hz) continue; parkTree(b, x, z, .7 + r() * .3, r); }
      busy.push({ x: hx, z: hz, r: .62 });
      // jardín al suroeste: pasto, rosales y jacarandas con bancas
      const jx = -1.7, jz = 1.1;
      b.shape('cyl12', V(jx, T - .002, jz), V(.5, .008, .4), C('#a8cf72'));
      for (let k = 0; k < 14; k++) { const a = r() * 6.28, d = Math.sqrt(r()) * .38; b.shape('oct1', V(jx + Math.cos(a) * d, T + .02, jz + Math.sin(a) * d * .8), V(.03, .025, .03), C(['#e8434a', '#f4a6b8', '#fbf6ec', '#4f8a3a'][k % 4])); }
      for (const [dx, dz] of [[-.3, -.15], [.25, -.22], [.05, .3], [-.25, .25]]) jacaranda(b, jx + dx, jz + dz, 1.1, r);
      busy.push({ x: jx, z: jz, r: .45 });
      // la calzada del sur con los puestos de recuerdos y los peregrinos que llegan
      strip(b, AX, AZ + AD / 2, AX, 2.6, .34, '#d6cdb9', T + .001);
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const z = 1.3 + i * .3; if (!inF(AX + s * .3, z, .1)) continue; stall(b, AX + s * .3, z, 0, ['#e84a8a', '#2fa3d9', '#f2c230', '#4caf50', '#f07a3a'][(i * 2 + (s > 0)) % 5]); busy.push({ x: AX + s * .3, z, r: .1 }); }
      for (let i = 0; i < 12; i++) person(b, AX + (r() - .5) * .2, 1.2 + r() * 1.2, i);
      for (let z = 1.1; z <= 2.6; z += .2) busy.push({ x: AX, z, r: .22 });
      // la Villa alrededor: casas en manchones por las orillas de pueblo
      barrio(b, FLOWER7, busy, r, outer, { n: 3, inset: .62 });
      g.add(mesh(b));
      return g;
    }

    // ===================== Embarcadero de Xochimilco =====================
    // Canales por todos lados; el embarcadero al noroeste (tierra) con su escalinata, el letrero de colores y las
    // trajineras amarradas en fila; trajineras navegando, una con mariachis, canoas que venden flores y elotes;
    // chinampas con ahuejotes al sur y al noreste (las orillas de campo), lirios en el agua.
    function xochimilco7(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7070);
      const outer = outerOf(nb, (q, rr, k) => k % 2 ? 'field' : 'water');
      floorBlend(g, FLOWER7, outer, 7070, 'water');
      const YW = T * .4, busy = [];
      // el embarcadero: plataforma de ladrillo con escalones al agua, el arco del letrero y puestos
      const ex = -1.55, ez = -.7, ea = -.52; // mira hacia el centro
      const ca = Math.cos(ea), sa = Math.sin(ea), P = (u, v) => [ex + u * ca + v * sa, ez - u * sa + v * ca];
      b.shape('box', V(ex, YW - .04, ez), V(.9, T - YW + .06, .6), C('#b8674a'), { rot: E(0, ea, 0) });
      b.shape('box', V(ex, T + .02, ez), V(.9, .012, .6), C('#d9b48a'), { rot: E(0, ea, 0) });
      for (let i = 0; i < 3; i++) { const [x, z] = P(0, .32 + i * .05); b.shape('box', V(x, YW + .04 - i * .025, z), V(.8, .02, .05), C('#c98a6a'), { rot: E(0, ea, 0) }); }
      for (const s of [-1, 1]) { const [x, z] = P(s * .3, .2); b.shape('box', V(x, T + .03, z), V(.03, .3, .03), C('#e84a8a')); }
      { const [x, z] = P(0, .2); b.shape('box', V(x, T + .3, z), V(.66, .08, .02), C('#f2c230'), { rot: E(0, ea, 0) }); for (let i = 0; i < 7; i++) { const [lx, lz] = P(-.25 + i * .083, .21); b.shape('box', V(lx, T + .31, lz), V(.05, .05, .006), C(['#e84a8a', '#2fa3d9', '#4caf50', '#f07a3a'][i % 4]), { rot: E(0, ea, 0) }); } }
      [[-.3, -.15, '#e84a8a'], [.05, -.18, '#2fa3d9'], [.32, -.12, '#f07a3a']].forEach(([u, v, col]) => { const [x, z] = P(u, v); stall(b, x, z + 0, ea, col); });
      for (let i = 0; i < 10; i++) { const [x, z] = P(-.38 + r() * .76, -.05 + r() * .25); person(b, x, z, i, .03); }
      busy.push({ x: ex, z: ez, r: .6 });
      // trajineras: las amarradas en fila frente al embarcadero y las que van por los canales
      const boats = [];
      const addBoat = (x, z, a, sc) => { const t = trajinera(mesh); t.scale.setScalar(sc); t.position.set(x, YW + .02, z); t.rotation.y = a; g.add(t); boats.push(t); busy.push({ x, z, r: .22 * sc / .5 }); };
      for (let i = 0; i < 5; i++) { const [x, z] = P(-.36 + i * .18, .72); addBoat(x, z, ea, .5); }
      [[.4, -.15, 1.9], [-.35, .75, .5], [1.25, .35, 2.4], [.15, 1.35, 1.2]].forEach(([x, z, a]) => addBoat(x, z, a, .55));
      // la de los mariachis: gente de negro con sombrero encima de una trajinera
      { const [x, z] = [.4, -.15]; for (let i = 0; i < 4; i++) { const px = x + Math.cos(1.9) * 0 + (i - 1.5) * .045 * Math.sin(1.9), pz = z + (i - 1.5) * .045 * Math.cos(1.9); b.shape('cyl6', V(px, YW + .06, pz), V(.011, .04, .011), C('#2a2a2a')); b.shape('cyl6', V(px, YW + .11, pz), V(.024, .004, .024), C('#c9a24a')); } }
      // canoas de vendedores: flores y elotes
      [[.9, -.75, .9, '#e84a8a'], [-.6, .15, 2.6, '#f2c230'], [.75, 1.0, .3, '#f07a3a']].forEach(([x, z, a, col], i) => {
        b.shape('box', V(x, YW - .01, z), V(.06, .03, .2), C('#6e5640'), { rot: E(0, a, 0) });
        for (let k = -2; k <= 2; k++) b.shape('oct1', V(x + Math.sin(a) * k * .03, YW + .025, z + Math.cos(a) * k * .03), V(.02, .015, .02), C(i === 1 ? '#f2d24a' : [col, '#fbf6ec', '#f6a623'][(k + 2) % 3]));
        person(b, x - Math.sin(a) * .08, z - Math.cos(a) * .08, i, YW - T + .01);
        busy.push({ x, z, r: .14 });
      });
      // chinampas al sur y al noreste (los tramos de campo) y una en medio; con sus ahuejotes y cultivo
      [[-.15, 2.05, 1.6, .55], [.45, 2.15, 1.6, .5], [1.65, -1.35, .55, .6], [2.05, -.95, .55, .5], [-.55, -1.85, .1, .5], [-1.95, -.2, .5, .4], [.85, .25, 1.3, .55]].forEach(([x, z, a, len]) => {
        if (hits(busy, x, z, .05)) return;
        chinampaPlot(b, x, YW, T + .01, z, len, a, r); busy.push({ x, z, r: len * .5 + .1 });
      });
      // lirios y garzas en el agua
      for (let k = 0; k < 14; k++) { const x = (r() - .5) * 4.4, z = (r() - .5) * 4.6; if (!inF(x, z, .15) || hits(busy, x, z, .02)) continue; for (let j = 0; j < 4; j++) b.shape('cyl6', V(x + (r() - .5) * .14, YW + .002, z + (r() - .5) * .14), V(.022, .004, .022), C(j % 3 ? '#5f9a4a' : '#e8a0c8')); }
      for (const [x, z] of [[1.95, .55], [-.95, 1.55]]) { if (hits(busy, x, z)) continue; b.shape('cyl6', V(x, YW, z), V(.004, .06, .004), C('#3a3a3a')); b.shape('oct1', V(x, YW + .08, z), V(.018, .025, .014), C('#fbf6ec')); b.shape('cone4', V(x + .02, YW + .1, z), V(.005, .03, .005), C('#f2c230'), { rot: E(0, 0, -1.4) }); }
      g.add(mesh(b));
      g.userData.update = t => boats.forEach((bt, i) => { bt.position.y = YW + .02 + Math.sin(t * 1.8 + i * 1.3) * .006; bt.rotation.z = Math.sin(t * 1.4 + i) * .025; });
      return g;
    }

    // ===================== Hemiciclo a Juárez =====================
    // En la Alameda: el hemiciclo de mármol blanco con Juárez al centro, su explanada con gente, globero y
    // organillero; la Alameda alrededor con andadores en diagonal, fuentes y jacarandas; al sur la Avenida Juárez
    // con coches y edificios, y al noroeste la ciudad.
    function hemicicloCore(b) {
      const white = '#f4f0e6';
      b.shape('box', V(0, T, -.12), V(.66, .04, .2), C('#e6dfd0'));
      for (let i = 0; i < 3; i++) b.shape('box', V(0, T + i * .012, .0 + i * -.012), V(.5 - i * .06, .012, .06), C('#ddd5c4'));
      for (let i = 0; i <= 11; i++) {
        const a = Math.PI * (i / 11), x = Math.cos(a) * .32, z = -.12 - Math.sin(a) * .14;
        b.shape('cyl12', V(x, T + .04, z), V(.018, .2, .018), C('#fbf8f0'));
        if (i < 11) { const a2 = Math.PI * ((i + .5) / 11); b.shape('box', V(Math.cos(a2) * .32, T + .24, -.12 - Math.sin(a2) * .14), V(.07, .03, .03), C(white), { rot: E(0, -a2 + Math.PI / 2, 0) }); }
      }
      for (const s of [-1, 1]) { b.shape('box', V(s * .32, T + .24, -.12), V(.04, .06, .04), C(white)); b.shape('cone6', V(s * .32, T + .3, -.12), V(.02, .05, .02), C('#e2ae3a')); }
      b.shape('box', V(0, T + .04, -.08), V(.1, .12, .08), C(white));
      b.shape('ico1', V(0, T + .2, -.08), V(.035, .05, .03), C('#6b5a3a'));
      for (const s of [-1, 1]) b.shape('ico1', V(s * .07, T + .2, -.07), V(.02, .035, .02), C('#6b5a3a'));
      for (const s of [-1, 1]) { b.shape('box', V(s * .12, T + .04, .0), V(.05, .03, .05), C(white)); b.shape('ico1', V(s * .12, T + .09, .0), V(.03, .025, .02), C('#6b5a3a')); }
    }
    function hemiciclo7(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7080);
      const outer = outerOf(nb, (q, rr, k) => k === 1 || k === 3 ? 'town' : 'grass');
      floorBlend(g, FLOWER7, outer, 7080, 'grass');
      const KH = 2.4, hz = -.55, busy = [{ x: 0, z: hz - .25, r: .85 }];
      // la explanada delante del hemiciclo
      b.shape('cyl12', V(0, T - .001, .25), V(1.0, .012, .62), C('#e6dcc6'));
      for (let i = 0; i < 20; i++) { const a = r() * 6.28, d = Math.sqrt(r()), x = Math.cos(a) * d * .85, z = .25 + Math.sin(a) * d * .5; person(b, x, z, i); }
      globero(b, r, .5, .45);
      // organillero con su organillo
      b.shape('box', V(-.55, T + .03, .35), V(.07, .07, .05), C('#7a4a2a')); b.shape('cyl6', V(-.55, T, .35), V(.006, .03, .006), C('#3a3a3a')); person(b, -.62, .35, 4); b.shape('cyl6', V(-.62, T + .1, .35), V(.02, .02, .02), C('#c8b08a'));
      busy.push({ x: 0, z: .25, r: .85 }, { x: -.6, z: .25, r: .4 }, { x: .6, z: .25, r: .4 });
      // la Alameda: andadores en diagonal desde la explanada, fuentes en los cruces
      const walks = [[-.85, .45, -2.1, 1.3], [.85, .45, 2.1, 1.3], [-.95, 0, -2.1, -.55], [.95, 0, 2.1, -.55], [0, .87, 0, 1.55]];
      for (const [x0, z0, x1, z1] of walks) { strip(b, x0, z0, x1, z1, .1, '#e6dcc6', T + .003); for (let t = 0; t <= 1; t += .1) busy.push({ x: x0 + (x1 - x0) * t, z: z0 + (z1 - z0) * t, r: .08 }); }
      for (const [x, z, big] of [[-1.55, .95, 1], [1.55, .95, 1], [-1.6, -.35, 0], [1.6, -.35, 0]]) {
        const R = big ? .2 : .14;
        b.shape('cyl12', V(x, T, z), V(R, .035, R), C('#d8d0c0')); b.shape('cyl12', V(x, T + .01, z), V(R * .8, .03, R * .8), C('#8fc8e0'));
        b.shape('cyl6', V(x, T + .03, z), V(.02, .08, .02), C('#d8d0c0')); if (big) b.shape('ico1', V(x, T + .12, z), V(.025, .04, .02), C('#f4f0e6'));
        for (let k = 0; k < 4; k++) { const a = k / 4 * 6.28 + .4; b.shape('box', V(x + Math.cos(a) * (R + .08), T, z + Math.sin(a) * (R + .08)), V(.07, .02, .02), C('#6a5a48'), { rot: E(0, -a + Math.PI / 2, 0) }); }
        busy.push({ x, z, r: R + .1 });
      }
      // Avenida Juárez al sur, de orilla a orilla, con coches; los edificios van del otro lado (barrio, tramo de pueblo)
      const JZ = 1.48;
      strip(b, -1.95, JZ, 1.95, JZ, .22, '#8f8a80', T + .002);
      for (let x = -1.85; x <= 1.85; x += .2) b.shape('box', V(x, T + .01, JZ), V(.08, .003, .01), C('#f2efe6'));
      for (let i = 0; i < 7; i++) car(b, -1.7 + i * .55 + r() * .1, JZ + (i % 2 ? .05 : -.05), true, i);
      for (let x = -2; x <= 2; x += .2) busy.push({ x, z: JZ, r: .2 });
      // jacarandas y fresnos por toda la Alameda
      grove(b, r, busy, { step: .27, keep: .78, test: (x, z) => z < JZ - .2, plant: (x, z) => { (r() < .55 ? jacaranda : parkTree)(b, x, z, 1.05 + r() * .4, r); busy.push({ x, z, r: .08 }); } });
      // la ciudad al sur de la avenida y al noroeste (tramos de pueblo): casas y edificios en manchones
      barrio(b, FLOWER7, busy, r, outer, { n: 3, inset: .58, h: [.16, .32] });
      g.add(mesh(b));
      g.add(scaled(hemicicloCore, KH, 0, hz));
      return g;
    }

    // ===================== Monumento a la Revolución =====================
    // La Plaza de la República enorme y despejada (sin edificios alrededor, pedido del usuario): lajas, las fuentes
    // que brotan del piso con niños jugando, el monumento en medio con su elevador; la calle que la rodea con coches
    // y, por fuera, banquetas con jacarandas, faroles y carritos; jardines en las dos esquinas de pradera.
    function revolucionCore(b) {
      const stone = '#a08f7c', stone2 = '#8f7f6c', copper = '#5f9e8a', copper2 = '#4f8a78';
      const S = .16, Pw = .1, H = .36;
      b.shape('box', V(0, T, 0), V(.46, .02, .46), C('#c8bca6'));
      for (const [x, z] of [[S, S], [-S, S], [S, -S], [-S, -S]]) { b.shape('box', V(x, T + .02, z), V(Pw, H, Pw), C(stone)); b.shape('box', V(x, T + .02, z), V(Pw + .01, .03, Pw + .01), C(stone2)); }
      for (const [ax, az, rot] of [[0, S, 0], [0, -S, 0], [S, 0, Math.PI / 2], [-S, 0, Math.PI / 2]]) {
        const rr = S - Pw / 2, yc = T + .02 + H - rr - .04;
        for (let k = 0; k < 6; k++) { const a0 = k / 6 * Math.PI, a1 = (k + 1) / 6 * Math.PI, c = Math.cos(rot), s2 = Math.sin(rot); bar(b, V(ax + Math.cos(a0) * rr * c, yc + Math.sin(a0) * rr, az - Math.cos(a0) * rr * s2), V(ax + Math.cos(a1) * rr * c, yc + Math.sin(a1) * rr, az - Math.cos(a1) * rr * s2), .03, stone, Pw); }
        b.shape('box', V(ax, yc + rr, az), V(rot ? Pw : S * 2, .05, rot ? S * 2 : Pw), C(stone));
      }
      const yb = T + .02 + H;
      b.shape('box', V(0, yb, 0), V(.44, .05, .44), C(stone2)); b.shape('box', V(0, yb + .05, 0), V(.46, .012, .46), C('#c8bca6'));
      for (const [x, z] of [[S, S], [-S, S], [S, -S], [-S, -S]]) { b.shape('box', V(x, yb + .062, z), V(.06, .03, .06), C(stone2)); b.shape('cone6', V(x, yb + .092, z), V(.025, .07, .025), C('#5a4a3a')); b.shape('oct1', V(x, yb + .17, z), V(.018, .02, .018), C('#5a4a3a')); }
      b.shape('cyl12', V(0, yb + .062, 0), V(.15, .05, .15), C(stone));
      b.shape('ico2', V(0, yb + .11, 0), V(.155, .16, .155), C(copper));
      for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; for (let j = 0; j < 3; j++) { const t0 = j / 3 * Math.PI / 2, t1 = (j + 1) / 3 * Math.PI / 2; bar(b, V(Math.cos(a) * Math.cos(t0) * .157, yb + .11 + Math.sin(t0) * .16, Math.sin(a) * Math.cos(t0) * .157), V(Math.cos(a) * Math.cos(t1) * .157, yb + .11 + Math.sin(t1) * .16, Math.sin(a) * Math.cos(t1) * .157), .008, copper2, .008); } }
      b.shape('cyl12', V(0, yb + .26, 0), V(.035, .05, .035), C(copper)); b.shape('cone8', V(0, yb + .31, 0), V(.035, .05, .035), C(copper2));
      b.shape('box', V(0, T + .02, 0), V(.04, H, .04), C('#9ac0d0'));
    }
    function revolucion7(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7090);
      const outer = outerOf(nb, (q, rr, k) => k === 2 || k === 5 ? 'grass' : 'town');
      floorBlend(g, FLOWER7, outer, 7090, byMid((x, z) => (x > 1.2 && z < -.6) || (x < -1.2 && z > .6) ? 'grass' : 'town'));
      const P = 1.42, busy = [{ x: 0, z: 0, r: P + .3 }];
      // la plaza con lajas
      b.shape('box', V(0, T - .001, 0), V(P * 2, .012, P * 2), C('#ddd4c2'));
      for (let i = -6; i <= 6; i++) { b.shape('box', V(i * P / 6.5, T + .006, 0), V(.005, .002, P * 2), C('#c4bba6')); b.shape('box', V(0, T + .006, i * P / 6.5), V(P * 2, .002, .005), C('#c4bba6')); }
      // las fuentes del piso: chorritos en cuadrícula al frente, con niños jugando entre ellos
      for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const x = -.75 + i * .3, z = .78 + j * .2, hh = .06 + ((i + j) % 3) * .03; b.shape('cyl6', V(x, T, z), V(.008, hh, .008), C('#e8f6fa')); b.shape('oct1', V(x, T + hh, z), V(.018, .012, .018), C('#f4fbfc')); }
      for (let i = 0; i < 10; i++) person(b, -.8 + r() * 1.6, .72 + r() * .5, i);
      // gente paseando por la plaza y frente al monumento
      for (let i = 0; i < 26; i++) { const x = (r() - .5) * 2.6, z = (r() - .5) * 2.6; if (Math.hypot(x, z) < .7 || (z > .65 && Math.abs(x) < .9)) continue; person(b, x, z, i + 3); }
      // banderas en dos astas a los lados
      for (const s of [-1, 1]) { const x = s * 1.1, z = -1.1; b.shape('cyl6', V(x, T, z), V(.006, .5, .006), C('#d8d8d8')); for (let k = 0; k < 3; k++) b.shape('box', V(x + .03 + k * .03, T + .45, z), V(.03, .06, .003), C(['#3c8a4f', '#fbf6ec', '#c8303a'][k]), { sway: .8 }); }
      // la calle que da la vuelta, con coches
      const RP = P + .13;
      for (const [x0, z0, x1, z1] of [[-RP, -RP, RP, -RP], [-RP, RP, RP, RP], [-RP, -RP, -RP, RP], [RP, -RP, RP, RP]]) strip(b, x0, z0, x1, z1, .22, '#8f8a80', T + .002);
      for (let i = 0; i < 12; i++) { const side = i % 4, t = -1.2 + r() * 2.4; const [x, z] = [[t, -RP], [t, RP], [-RP, t], [RP, t]][side]; car(b, x, z, side < 2, i); }
      // por fuera: banquetas con jacarandas, faroles y carritos (tamales, elotes, raspados)
      const out = (x, z) => Math.max(Math.abs(x), Math.abs(z)) > RP + .16;
      grove(b, r, busy, { step: .3, keep: .7, test: out, plant: (x, z) => { jacaranda(b, x, z, 1.05 + r() * .35, r); busy.push({ x, z, r: .1 }); } });
      for (const [x, z, col] of [[-.6, RP + .3, '#f2c230'], [.7, RP + .32, '#e84a8a'], [-RP - .3, -.4, '#2fa3d9'], [RP + .3, .5, '#4caf50']]) { if (!inF(x, z, .08)) continue; b.shape('box', V(x, T, z), V(.08, .05, .05), C('#e8e2d6')); b.shape('cyl6', V(x, T + .05, z), V(.004, .08, .004), C('#888')); b.shape('cone8', V(x, T + .12, z), V(.07, .03, .07), C(col)); person(b, x + .06, z, 2); }
      for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28, x = Math.cos(a) * 1.9, z = Math.sin(a) * 1.9; if (!inF(x, z, .1)) continue; b.shape('cyl6', V(x, T, z), V(.006, .2, .006), C('#3a3a3a')); b.shape('oct1', V(x, T + .21, z), V(.016, .016, .016), C('#fff3c4')); }
      for (let i = 0; i < 12; i++) { const x = (r() - .5) * 4.4, z = (r() - .5) * 4.6; if (!out(x, z) || !inF(x, z, .1)) continue; person(b, x, z, i); }
      g.add(mesh(b));
      g.add(scaled(revolucionCore, 2.25, 0, -.1));
      return g;
    }

    // ===================== Lago de Chapultepec =====================
    // El lago cruza la joya del suroeste al noreste (sus tramos de agua), con una isla de ahuehuetes, el chorro de
    // la fuente y lanchas de pedales dando vueltas; el embarcadero de renta en la orilla noroeste, la Casa del Lago
    // en la del sureste, un andador por la orilla con paseantes y el bosque alrededor.
    function lago7(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7100);
      const outer = outerOf(nb, (q, rr, k) => k === 2 || k === 5 ? 'water' : 'forest');
      const across = (x, z) => x * .5 + z * .866; // de la orilla noroeste (−) a la sureste (+)
          // las dos esquinas de agua (celdas suroeste y noreste) son 100 % agua, con todas sus orillas (pedido del usuario)
      const POND = [[-1, 1], [1, -1]], inPond = (x, z, m = 0) => POND.some(([q, rr]) => insideFoot([[q, rr]], x, z, -m));
      const wet = (x, z, m = 0) => Math.abs(across(x, z)) < .95 + m || inPond(x, z, m);
      const outerL = (q, rr, k) => POND.some(([a, c]) => a === q && c === rr) ? 'water' : outer(q, rr, k);
      floorBlend(g, FLOWER7, outerL, 7100, byMid((x, z) => wet(x, z) ? 'water' : 'forest'));
      const YW = T * .4, ux = .866, uz = -.5, vx = .5, vz = .866, at = (u, v) => [u * ux + v * vx, u * uz + v * vz];
      const busy = [];
      for (let x = -2.5; x <= 2.5; x += .2) for (let z = -2.6; z <= 2.6; z += .2) if (wet(x, z, .05)) busy.push({ x, z, r: .1 });
      // la isla con sus ahuehuetes
      const [ix, iz] = at(-.85, -.05);
      b.shape('cyl12', V(ix, YW - .02, iz), V(.36, T - YW + .03, .3), C('#7a9a4a'));
      for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + r(), d = r() * .18; ahuehuete(b, ix + Math.cos(a) * d, iz + Math.sin(a) * d * .8, .8 + r() * .3, r); }
      // el chorro de la fuente
      const [fx, fz] = at(1.15, .1);
      b.shape('cyl12', V(fx, YW, fz), V(.1, .006, .1), C('#d8eef4')); b.shape('cyl6', V(fx, YW, fz), V(.012, .32, .012), C('#eef8fb')); b.shape('oct1', V(fx, YW + .32, fz), V(.04, .05, .04), C('#f4fbfc'));
      // el embarcadero de renta (orilla noroeste): muelle, caseta de rayas y lanchas formadas
      const [ex, ez] = at(.1, -1.0);
      b.shape('box', V(ex, T - .01, ez), V(.5, .03, .2), C('#a0703f'), { rot: E(0, Math.atan2(-uz, ux), 0) });
      for (const s of [-1, 1]) { const [px, pz] = at(.1 + s * .2, -.82); strip(b, ex + s * .2 * ux, ez + s * .2 * uz, px, pz, .06, '#a0703f', T - .01, .02); }
      const [kx, kz] = at(.1, -1.25); b.shape('box', V(kx, T, kz), V(.14, .1, .1), C('#f4f0e6')); for (let k = 0; k < 4; k++) b.shape('box', V(kx - .06 + k * .04, T + .1, kz), V(.04, .02, .12), C(k % 2 ? '#2fa3d9' : '#fbf6ec'));
      for (let i = 0; i < 5; i++) person(b, kx - .2 + i * .08, kz + .1, i);
      busy.push({ x: kx, z: kz, r: .25 });
      // la Casa del Lago (orilla sureste): dos pisos amarillo pálido con techo de mansarda gris y terraza
      const [hx, hz] = at(.45, 1.35);
      b.shape('box', V(hx, T, hz), V(.5, .22, .3), C('#f2e2b0'), { rot: E(0, -.52, 0) });
      b.shape('frustum4', V(hx, T + .22, hz), V(.52, .1, .32), C('#7a8590'), { rot: E(0, -.52, 0) });
      for (let i = 0; i < 6; i++) { const u = -.2 + i * .08; b.shape('box', V(hx + u * ux - .151 * vx, T + .05, hz + u * uz - .151 * vz), V(.035, .1, .004), C('#5f7385'), { rot: E(0, -.52, 0) }); }
      b.shape('box', V(hx - .2 * vx, T, hz - .2 * vz), V(.5, .02, .1), C('#e6dfd0'), { rot: E(0, -.52, 0) });
      busy.push({ x: hx, z: hz, r: .35 });
      // el andador por las dos orillas, con paseantes, bancas y un globero
      // (el andador se corta donde llega un brazo de agua)
      for (const v of [-1.12, 1.12]) for (let u = -2.6; u < 2.6; u += .2) { const [x0, z0] = at(u, v), [x1, z1] = at(u + .2, v); if (wet(x0, z0, .08) || wet(x1, z1, .08) || !inF((x0 + x1) / 2, (z0 + z1) / 2, .05)) continue; strip(b, x0, z0, x1, z1, .1, '#e2d6bc', T + .003); busy.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: .1 }); if (r() < .35) person(b, (x0 + x1) / 2, (z0 + z1) / 2, Math.floor(u * 10)); }
      { const [gx, gz] = at(-.6, 1.16); globero(b, r, gx, gz); }
      // patos
      for (let k = 0; k < 6; k++) { const [px, pz] = at(-1.6 + k * .12, .55 + (k % 2) * .06); b.shape('oct1', V(px, YW + .01, pz), V(.02, .015, .026), C('#f4f0e6')); b.shape('oct1', V(px, YW + .03, pz + .02), V(.01, .01, .01), C('#4f8a5a')); }
      // el bosque alrededor
      grove(b, r, busy, { step: .25, keep: .8, plant: (x, z) => { (r() < .6 ? ahuehuete : (bb, xx, zz, sc, rr) => parkTree(bb, xx, zz, sc * 1.1, rr))(b, x, z, .9 + r() * .4, r); busy.push({ x, z, r: .07 }); } });
      g.add(mesh(b));
      // lanchas de pedales: unas dan la vuelta por el lago, otras amarradas en el muelle
      const boats = [];
      const boat = i => { const lb = new Builder(); lb.shape('box', V(0, 0, 0), V(.09, .035, .06), C(['#e84a8a', '#2fa3d9', '#f2c230', '#4caf50', '#f07a3a'][i % 5])); lb.shape('box', V(0, .035, 0), V(.055, .03, .05), C('#ffffff')); lb.shape('oct1', V(-.01, .07, 0), V(.01, .01, .01), C('#c9926a')); const m = mesh(lb); g.add(m); return m; };
      for (let i = 0; i < 7; i++) boats.push(boat(i));
      const moored = []; for (let i = 0; i < 4; i++) { const m = boat(i + 2), [px, pz] = at(-.15 + i * .16, -.78); m.position.set(px, YW, pz); m.rotation.y = .5; moored.push(m); }
      g.userData.update = t => {
        boats.forEach((m, i) => { const a = i / 7 * 6.28 + t * .12, [px, pz] = at(.55 + Math.cos(a) * 1.05, Math.sin(a) * .5); m.position.set(px, YW + Math.sin(t * 2 + i) * .005, pz); m.rotation.y = -a + .5; });
        moored.forEach((m, i) => { m.position.y = YW + Math.sin(t * 1.7 + i) * .004; });
      };
      return g;
    }

    // ===================== Casa Azul de Coyoacán =====================
    // La casa de Frida en su manzana, en U alrededor del jardín con la pirámide, y su fila de visitantes en la calle
    // de Londres. Calles empedradas en cuadrícula, como en Coyoacán, con casas de colores pegadas a lo largo de las
    // banquetas (al norte, noroeste y noreste: sus tramos de pueblo) y al sur un jardín con jacarandas.
    function casaAzulCore(b) {
      const r = rnd(99), blue = '#2a62c4', red = '#c8303a';
      for (const [x, z, w, d] of [[0, -.32, .7, .14], [-.3, 0, .14, .5], [.3, 0, .14, .5]]) { b.shape('box', V(x, T, z), V(w, .16, d), C(blue)); b.shape('box', V(x, T + .16, z), V(w + .01, .012, d + .01), C(red)); }
      for (let i = 0; i < 4; i++) b.shape('box', V(-.24 + i * .16, T + .04, -.249), V(.05, .09, .004), C('#2a4a3a'));
      for (let i = 0; i < 3; i++) for (const s of [-1, 1]) b.shape('box', V(s * .229, T + .05, -.15 + i * .14), V(.004, .07, .04), C('#2a4a3a'));
      b.shape('box', V(0, T, .02), V(.12, .04, .12), C('#c8553d'));
      b.shape('box', V(0, T + .04, .02), V(.08, .04, .08), C('#c8553d'));
      b.shape('box', V(0, T + .08, .02), V(.04, .02, .04), C('#c8553d'));
      for (let i = 0; i < 12; i++) { const x = (r() - .5) * .42, z = (r() - .5) * .42; if (Math.hypot(x, z - .02) > .1) b.shape('oct1', V(x, T + .03, z), V(.035, .045, .035), C(['#4f8a3a', '#6aa86a', '#e8417a', '#f2c230'][i % 4]), { sway: .4 }); }
      b.shape('box', V(0, T, .32), V(.62, .06, .02), C(blue));
      b.shape('box', V(0, T + .06, .32), V(.63, .008, .03), C(red));
    }
    function casaazul7(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7110);
      const outer = outerOf(nb, (q, rr, k) => k <= 2 ? 'grass' : 'town');
      floorBlend(g, FLOWER7, outer, 7110, byMid((x, z) => z > .75 ? 'grass' : 'town'));
      const busy = [];
      // las calles: Londres (oriente-poniente) y dos que bajan hasta el jardín, más un andador al sur
      const LZ = -.98, AX = 1.33;
      street(b, -2.3, LZ, 2.3, LZ); busyLine(busy, -2.3, LZ, 2.3, LZ, .18);
      for (const s of [-1, 1]) { street(b, s * AX, -2.3, s * AX, .75); busyLine(busy, s * AX, -2.3, s * AX, .75, .18); }
      strip(b, -1.9, .9, 1.9, .9, .14, '#e2d6bc', T + .003); busyLine(busy, -1.9, .9, 1.9, .9, .1);
      // la manzana de la Casa Azul
      const KA = 2.0, cz = -.2;
      busy.push({ x: 0, z: cz - .1, r: .85 }, { x: -.6, z: cz + .4, r: .3 }, { x: .6, z: cz + .4, r: .3 });
      // la fila de visitantes en la banqueta
      for (let i = 0; i < 12; i++) person(b, .25 + i * .07, LZ + .17, i);
      // las casas pegadas a lo largo de las calles, con su fachada a la calle
      rowHouses(b, r, busy, -2.2, LZ - .16, 2.2, LZ - .16, 0, 1);
      rowHouses(b, r, busy, -2.2, LZ - .58, 2.2, LZ - .58, 0, -1, { h: [.12, .2] });
      for (const s of [-1, 1]) { rowHouses(b, r, busy, s * (AX + .16), -2.2, s * (AX + .16), .55, -s, 0); rowHouses(b, r, busy, s * (AX - .16), LZ + .22, s * (AX - .16), .6, s, 0, { h: [.12, .18] }); }
      // jacarandas en las banquetas
      for (const [x, z] of [[-.9, LZ + .16], [-2.0, LZ + .16], [1.9, LZ + .16], [-AX + .14, .35], [AX - .14, -.1]]) { jacaranda(b, x, z, .9, r); }
      // el jardín del sur: pasto, jacarandas, bancas, paseantes y un carrito de esquites
      b.shape('cyl12', V(0, T - .002, 1.75), V(1.0, .008, .6), C('#a8cf72'));
      grove(b, r, busy, { step: .3, keep: .6, test: (x, z) => z > 1.05, plant: (x, z) => { (r() < .6 ? jacaranda : laurel)(b, x, z, 1 + r() * .35, r); busy.push({ x, z, r: .1 }); } });
      for (let i = 0; i < 10; i++) person(b, -1.6 + r() * 3.2, .84 + r() * .12, i);
      b.shape('box', V(.6, T, 1.02), V(.08, .06, .05), C('#e8e2d6')); b.shape('cone8', V(.6, T + .12, 1.02), V(.07, .03, .07), C('#f2c230')); b.shape('cyl6', V(.6, T + .06, 1.02), V(.004, .06, .004), C('#888'));
      g.add(mesh(b));
      g.add(scaled(casaAzulCore, KA, 0, cz));
      return g;
    }

    // ===================== Fuente de los Coyotes =====================
    // El Jardín Centenario de Coyoacán: la fuente de los coyotes en medio (la de siempre, más grande), andadores
    // de piedra, laureles de la India, bancas, globeros, nieves y artesanos; los Arcos al noroeste; la parroquia
    // de San Juan Bautista al norte con su atrio, y casas de colores alineadas en las calles de los tramos de pueblo.
    function coyote(b, x, z, rot, sc = 1) {
      const c = Math.cos(rot), s2 = Math.sin(rot), R = (dx, dz) => [x + dx * c - dz * s2, z + dx * s2 + dz * c], bronze = C('#7a6a4a');
      const y = T + .1;
      b.shape('ico1', V(x, y + .06 * sc, z), V(.06 * sc, .035 * sc, .03 * sc), bronze, { rot: E(0, -rot, 0) });
      const [hx, hz] = R(.06 * sc, 0); b.shape('cone6', V(hx, y + .09 * sc, hz), V(.02 * sc, .07 * sc, .02 * sc), bronze, { rot: E(0, -rot, -1.1) });
      for (const d of [-1, 1]) { const [ex, ez] = R(.055 * sc, d * .012); b.shape('cone4', V(ex, y + .1 * sc, ez), V(.008, .03 * sc, .008), bronze); }
      for (const [dx, dz] of [[.03, .015], [.03, -.015], [-.03, .015], [-.03, -.015]]) { const [lx, lz] = R(dx * sc, dz * sc); b.shape('cyl6', V(lx, y, lz), V(.006, .05 * sc, .006), bronze); }
      const [tx, tz] = R(-.07 * sc, 0); b.shape('cone6', V(tx, y + .04 * sc, tz), V(.012 * sc, .06 * sc, .012 * sc), bronze, { rot: E(0, -rot, 1.2) });
    }
    function coyotesCore(b) {
      b.shape('cyl12', V(0, T, 0), V(.32, .06, .32), C('#c9bfa8'));
      b.shape('cyl12', V(0, T + .06, 0), V(.28, .004, .28), C('#7fd0e0'));
      b.shape('cyl12', V(0, T + .06, 0), V(.08, .04, .08), C('#b8ad96'));
      coyote(b, -.03, 0, .3, 1.4); coyote(b, .06, .03, 2.6, 1.2);
    }
    function coyotes7(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7120);
      const outer = outerOf(nb, (q, rr, k) => k <= 2 ? 'grass' : 'town');
      floorBlend(g, FLOWER7, outer, 7120, byMid((x, z) => z > -.6 ? 'grass' : 'town'));
      const fz = .35, busy = [{ x: 0, z: fz, r: .85 }];
      // andadores de piedra: un anillo alrededor de la fuente y caminos a las esquinas
      b.shape('cyl12', V(0, T - .001, fz), V(.95, .01, .95), C('#d8cfbf'));
      for (const [x1, z1] of [[-1.9, 1.5], [1.9, 1.5], [0, 2.4], [-1.6, -.7], [1.6, -.7], [0, -.9]]) { strip(b, 0, fz, x1, z1, .16, '#d8cfbf', T + .002); busyLine(busy, 0, fz, x1, z1, .1); }
      // gente alrededor de la fuente, globero, nieves, artesanos con su manta
      for (let i = 0; i < 18; i++) { const a = r() * 6.28, d = .72 + r() * .18; person(b, Math.cos(a) * d, fz + Math.sin(a) * d, i); }
      globero(b, r, .75, fz + .6);
      b.shape('box', V(-.75, T, fz + .62), V(.09, .07, .06), C('#f4f0e6')); b.shape('cone8', V(-.75, T + .14, fz + .62), V(.08, .03, .08), C('#e84a8a')); b.shape('cyl6', V(-.75, T + .07, fz + .62), V(.004, .07, .004), C('#888')); person(b, -.68, fz + .66, 2);
      for (const [x, z, col] of [[-.4, 1.55, '#e84a3a'], [.45, 1.6, '#2f8fb5']]) { b.shape('box', V(x, T + .003, z), V(.18, .004, .12), C(col)); for (let k = 0; k < 4; k++) b.shape('oct1', V(x - .06 + k * .04, T + .015, z), V(.012, .012, .012), C(['#f2c230', '#fbf6ec', '#4caf50', '#e84a8a'][k])); person(b, x, z + .1, 3); busy.push({ x, z, r: .14 }); }
      // bancas alrededor del anillo
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + .2, x = Math.cos(a) * 1.05, z = fz + Math.sin(a) * 1.05; b.shape('box', V(x, T + .015, z), V(.1, .015, .03), C('#6a5a48'), { rot: E(0, -a + Math.PI / 2, 0) }); }
      // la parroquia de San Juan Bautista al norte, con su atrio y barda
      const px = .1, pz = -1.65;
      b.shape('box', V(px, T - .001, pz + .55), V(1.0, .01, .45), C('#e2d6bc'));
      for (const s of [-1, 1]) b.shape('box', V(px + s * .5, T, pz + .55), V(.03, .06, .45), C('#e8d8b8'));
      parish(b, px, T, pz, 2.1, 0, '#efe0c0');
      for (let i = 0; i < 6; i++) person(b, px - .3 + r() * .6, pz + .45 + r() * .2, i + 2);
      busy.push({ x: px, z: pz, r: .5 }, { x: px, z: pz + .55, r: .45 });
      // los Arcos del Jardín Centenario al noroeste: tres pilares de piedra con dos arcos
      const ax = -1.05, az = -.55, aa = .5;
      for (let i = -1; i <= 1; i++) b.shape('box', V(ax + Math.cos(aa) * i * .2, T, az - Math.sin(aa) * i * .2), V(.06, .3, .07), C('#b89a7a'), { rot: E(0, aa, 0) });
      b.shape('box', V(ax, T + .3, az), V(.48, .07, .08), C('#a88a6a'), { rot: E(0, aa, 0) });
      for (const i of [-.5, .5]) for (let k = 0; k <= 4; k++) { const t = k / 4 * Math.PI; b.shape('box', V(ax + Math.cos(aa) * (i * .2 + Math.cos(t) * .07), T + .23 + Math.sin(t) * .05, az - Math.sin(aa) * (i * .2 + Math.cos(t) * .07)), V(.03, .02, .07), C('#a88a6a'), { rot: E(0, aa, 0) }); }
      busy.push({ x: ax, z: az, r: .3 });
      // calles con casas pegadas en los tramos de pueblo (noroeste y noreste)
      street(b, -2.3, -1.0, -.75, -1.0); street(b, .95, -1.0, 2.3, -1.0); busyLine(busy, -2.3, -1, -.75, -1, .17); busyLine(busy, .95, -1, 2.3, -1, .17);
      rowHouses(b, r, busy, -2.2, -1.17, -.8, -1.17, 0, 1); rowHouses(b, r, busy, 1.0, -1.17, 2.2, -1.17, 0, 1);
      rowHouses(b, r, busy, -.6, -2.4, -.6, -1.3, 1, 0, { h: [.12, .2] }); rowHouses(b, r, busy, .8, -2.4, .8, -1.3, -1, 0, { h: [.12, .2] });
      // laureles de la India por todo el jardín
      grove(b, r, busy, { step: .27, keep: .75, test: (x, z) => z > -.85, plant: (x, z) => { laurel(b, x, z, 1.05 + r() * .35, r); busy.push({ x, z, r: .1 }); } });
      g.add(mesh(b));
      g.add(scaled(coyotesCore, 2.1, 0, fz));
      return g;
    }

    // ===================== Plaza Garibaldi =====================
    // La explanada grande con el kiosko, bandas de mariachis (de negro, de blanco y de vino) tocando a sus clientes,
    // las estatuas de los cantantes en fila, foquitos colgados, el Tenampa y los portales con cantinas al norte,
    // fachadas de colores alineadas en los otros tramos de pueblo, puestos de comida y jardincitos en las esquinas.
    function garibaldi7(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7130);
      const outer = outerOf(nb, (q, rr, k) => k === 2 || k === 5 ? 'grass' : 'town');
      floorBlend(g, FLOWER7, outer, 7130, byMid((x, z) => (x > 1.3 && z < -.7) || (x < -1.3 && z > .7) ? 'grass' : 'town'));
      const busy = [];
      // la explanada
      b.shape('box', V(0, T - .001, .1), V(3.0, .012, 2.7), C('#e2d6c0'));
      for (let i = -7; i <= 7; i++) b.shape('box', V(i * .2, T + .006, .1), V(.005, .002, 2.7), C('#cdbfa6'));
      // el kiosko: base octagonal con escalones, columnas, barandal y cúpula
      const kx = -.35, kz = .15;
      b.shape('cyl12', V(kx, T, kz), V(.36, .06, .36), C('#e8e0cc')); b.shape('cyl12', V(kx, T, kz), V(.42, .03, .42), C('#d8cfbf'));
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; b.shape('cyl6', V(kx + Math.cos(a) * .3, T + .06, kz + Math.sin(a) * .3), V(.012, .24, .012), C('#f4f0e6')); b.shape('box', V(kx + Math.cos(a + .39) * .29, T + .1, kz + Math.sin(a + .39) * .29), V(.22, .02, .01), C('#3a7a5a'), { rot: E(0, -a - .39 + Math.PI / 2, 0) }); }
      b.shape('cyl12', V(kx, T + .3, kz), V(.36, .03, .36), C('#e8e0cc'));
      b.shape('ico2', V(kx, T + .31, kz), V(.32, .16, .32), C('#3a8f6a'));
      b.shape('cyl6', V(kx, T + .46, kz), V(.04, .06, .04), C('#e8e0cc')); b.shape('cone6', V(kx, T + .52, kz), V(.04, .05, .04), C('#e2ae3a'));
      mariachiGroup(b, r, kx, kz, 5, '#1f1f26'); // una banda arriba del kiosko
      busy.push({ x: kx, z: kz, r: .5 });
      // bandas de mariachis por la plaza, cada una con sus clientes
      [[.75, -.35, 6, '#1f1f26'], [.85, .85, 5, '#f4f0e6'], [-.2, 1.1, 4, '#6a1f2a'], [1.6, .25, 4, '#1f1f26'], [-1.15, -.55, 5, '#6a1f2a']].forEach(([x, z, n, col], j) => {
        mariachiGroup(b, r, x, z, n, col);
        for (let i = 0; i < 4; i++) person(b, x + (r() - .5) * .25, z + .2 + r() * .1, i + j);
        busy.push({ x, z, r: .28 });
      });
      for (let i = 0; i < 24; i++) { const x = (r() - .5) * 2.8, z = .1 + (r() - .5) * 2.4; if (hits(busy, x, z)) continue; person(b, x, z, i); }
      // las estatuas de los cantantes, en fila al poniente
      for (let i = 0; i < 5; i++) { const x = -1.85 + i * .05, z = -.75 + i * .38; if (!inF(x, z, .15)) continue; b.shape('box', V(x, T, z), V(.08, .1, .08), C('#bfb5a0')); b.shape('cyl6', V(x, T + .1, z), V(.016, .07, .016), C('#6b5a3a')); b.shape('oct1', V(x, T + .19, z), V(.014, .016, .014), C('#6b5a3a')); b.shape('cyl12', V(x, T + .2, z), V(.035, .004, .035), C('#6b5a3a')); busy.push({ x, z, r: .1 }); }
      // al norte el Tenampa y los portales con cantinas: arcos abajo, balcones arriba
      const NZ = -1.45;
      for (let i = 0; i < 6; i++) {
        const x = -1.0 + i * .4, w = .38, col = i === 2 ? '#c8303a' : COYO[(i * 3) % COYO.length], h = .3 + (i % 2) * .06;
        if (!inF(x, NZ - .12, .05)) continue;
        b.shape('box', V(x, T, NZ - .12), V(w, h, .24), C(col));
        b.shape('box', V(x, T + h, NZ - .12), V(w + .01, .015, .25), C(col).multiplyScalar(.85));
        for (let k = 0; k < 3; k++) { b.shape('box', V(x - .12 + k * .12, T, NZ + .004), V(.025, .12, .01), C('#f4f0e6')); b.shape('box', V(x - .12 + k * .12, T + .16, NZ + .004), V(.06, .07, .006), C('#5f7385')); }
        b.shape('box', V(x, T + .12, NZ + .01), V(w, .02, .02), C('#f4f0e6'));
        if (i === 2) { b.shape('box', V(x, T + h - .06, NZ + .012), V(.24, .05, .006), C('#f2c230')); }
        busy.push({ x, z: NZ - .12, r: .2 });
      }
      // fachadas alineadas en los otros tramos de pueblo
      rowHouses(b, r, busy, -.95, 2.05, .95, 2.05, 0, -1, { h: [.2, .3], gable: 0 });
      rowHouses(b, r, busy, 2.0, .2, 2.0, 1.55, -1, 0, { h: [.2, .3], gable: 0 });
      rowHouses(b, r, busy, -2.0, -1.4, -2.0, -.2, 1, 0, { h: [.2, .3], gable: 0 });
      // foquitos cruzando la plaza
      lights(b, -1.0, NZ, .9, 1.9); lights(b, 1.0, NZ, -.9, 1.9); lights(b, -1.9, -.2, 1.9, .9);
      // puestos de comida (el mercado de San Camilito) al sureste
      [[1.1, 1.55, '#e84a8a'], [1.35, 1.3, '#f2c230'], [1.55, 1.05, '#4caf50']].forEach(([x, z, col], i) => { stall(b, x, z, .9, col); person(b, x - .08, z - .05, i); busy.push({ x, z, r: .12 }); });
      // jardincitos en las dos esquinas de pradera
      for (const [x, z] of [[1.75, -1.15], [2.0, -.75], [1.45, -1.6], [-1.75, 1.15], [-2.0, .75], [-1.45, 1.6]]) { if (!inF(x, z, .1)) continue; jacaranda(b, x, z, 1.0 + r() * .3, r); }
      g.add(mesh(b));
      return g;
    }

    // ===================== Biblioteca Central (CU) =====================
    // El campus: la Biblioteca con sus murales en medio, más grande; Rectoría al poniente (la torre con el mural
    // en relieve); una facultad larga sobre pilotes al norte; las Islas (el pasto enorme) al sur con estudiantes
    // sentados y acostados, bicis, andadores de piedra, jacarandas, y el pedregal con su vegetación en los
    // tramos de bosque (suroeste y noreste).
    function bibliotecaCore(b) {
      const r = rnd(94);
      b.shape('box', V(0, T, 0), V(.55, .05, .35), C('#d8d0bf'));
      b.shape('box', V(0, T + .05, 0), V(.5, .06, .3), C('#8fb3c9'));
      b.shape('box', V(0, T + .11, -.02), V(.3, .42, .24), C('#e2c88a'));
      // los murales de mosaico: cuadros de colores en las cuatro caras
      const cols = ['#c8553d', '#e2a040', '#3f6e9a', '#6b8f4a', '#8a5a3a', '#f2dfa8', '#2f4a6a'];
      for (const [nx, nz, w] of [[0, 1, .3], [0, -1, .3], [1, 0, .24], [-1, 0, .24]]) {
        for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) {
          const u = (i - 1.5) / 4 * w, y = T + .14 + j * .065;
          const x = nx * .152 + (nz ? u : 0), z = -.02 + nz * .122 + (nx ? u : 0);
          b.shape('box', V(x, y, z), V(nz ? w / 4.4 : .004, .058, nx ? w / 4.4 : .004), C(cols[Math.floor(r() * cols.length)]));
        }
      }
    }
    function cu7(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7140);
      const outer = outerOf(nb, (q, rr, k) => k === 2 || k === 5 ? 'forest' : 'grass');
      floorBlend(g, FLOWER7, outer, 7140, byMid((x, z) => (x > 1.25 && z < -.6) || (x < -1.25 && z > .6) ? 'forest' : 'grass'));
      const bx = .25, bz = -.55, busy = [{ x: bx, z: bz, r: .8 }];
      // la explanada de piedra alrededor de la Biblioteca y los andadores
      b.shape('box', V(bx - .3, T - .001, bz + .1), V(2.2, .012, 1.3), C('#d8cfbf'));
      for (const [x0, z0, x1, z1] of [[-.6, .75, -.6, 2.3], [.8, .75, 1.4, 1.9], [-1.4, .2, -2.1, 1.1]]) { strip(b, x0, z0, x1, z1, .12, '#d8cfbf', T + .002); busyLine(busy, x0, z0, x1, z1, .09); }
      // Rectoría: la torre de vidrio y piedra, con el mural en relieve en la cara del sur
      const rx = -1.35, rz = -.75;
      b.shape('box', V(rx, T, rz), V(.24, .62, .32), C('#d8d0c0'));
      for (let y = .06; y < .6; y += .055) b.shape('box', V(rx + .121, T + y, rz), V(.004, .025, .28), C('#6f8a9c'));
      b.shape('box', V(rx, T + .25, rz + .162), V(.2, .3, .012), C('#c8553d')); b.shape('box', V(rx + .03, T + .3, rz + .17), V(.08, .16, .02), C('#3f6e9a')); b.shape('box', V(rx - .05, T + .28, rz + .17), V(.05, .1, .03), C('#e2a040'));
      b.shape('box', V(rx + .3, T, rz + .1), V(.45, .14, .25), C('#e2dccf')); for (let i = 0; i < 6; i++) b.shape('box', V(rx + .1 + i * .07, T + .05, rz + .226), V(.04, .06, .004), C('#5f7385'));
      busy.push({ x: rx, z: rz, r: .3 }, { x: rx + .3, z: rz + .1, r: .28 });
      // una facultad larga sobre pilotes al norte
      const fz = -1.85;
      b.shape('box', V(.3, T + .1, fz), V(1.2, .14, .22), C('#ece6d8'));
      for (let i = 0; i < 9; i++) { b.shape('box', V(-.25 + i * .14, T, fz), V(.03, .1, .03), C('#bdb5a8')); b.shape('box', V(-.25 + i * .14, T + .14, fz + .111), V(.08, .05, .004), C('#5f7385')); }
      b.shape('box', V(.3, T + .24, fz), V(1.22, .012, .24), C('#c9c2b4'));
      busy.push({ x: 0, z: fz, r: .3 }, { x: .6, z: fz, r: .3 });
      // las Islas: el pasto con estudiantes sentados en bolitas, acostados, y bicis
      b.shape('cyl12', V(.1, T - .002, 1.45), V(1.35, .008, .8), C('#9fcb62'));
      for (let k = 0; k < 7; k++) { const cx = -.9 + r() * 2.0, cz = 1.05 + r() * .9; if (!inF(cx, cz, .15)) continue; for (let i = 0; i < 3 + Math.floor(r() * 3); i++) { const a = r() * 6.28, x = cx + Math.cos(a) * .06, z = cz + Math.sin(a) * .06; if (r() < .3) b.shape('box', V(x, T + .006, z), V(.05, .012, .016), C(PEOPLE2[i % 7]), { rot: E(0, a, 0) }); else person(b, x, z, i + k, -.015); } busy.push({ x: cx, z: cz, r: .12 }); }
      for (let i = 0; i < 5; i++) { const x = .9 + i * .06, z = .7; b.shape('box', V(x, T + .02, z), V(.008, .03, .05), C('#2f6fb0')); b.shape('cyl6', V(x, T + .02, z - .02), V(.012, .003, .012), C('#333'), { rot: E(0, 0, Math.PI / 2) }); }
      for (let i = 0; i < 16; i++) person(b, bx - 1.2 + r() * 2.0, bz + .55 + r() * .25, i);
      // el pedregal en los tramos de bosque: rocas negras, palo loco, magueyes y encinos
      const ped = (x, z) => (x > 1.0 && z < -.4) || (x < -1.0 && z > .5);
      grove(b, r, busy, { step: .2, keep: .85, test: ped, plant: (x, z) => { const t = r(); if (t < .35) lava(b, r, x, z, 1.4); else if (t < .7) pedregalPlant(b, r, x, z); else parkTree(b, x, z, 1 + r() * .3, r); busy.push({ x, z, r: .06 }); } });
      // jacarandas a lo largo de todo lo demás
      grove(b, r, busy, { step: .36, keep: .55, test: (x, z) => !ped(x, z), plant: (x, z) => { jacaranda(b, x, z, 1.05 + r() * .3, r); busy.push({ x, z, r: .1 }); } });
      g.add(mesh(b));
      g.add(scaled(bibliotecaCore, 2.2, bx, bz));
      return g;
    }

    // ===================== Estadio (Azteca) =====================
    // El coloso de Santa Úrsula: óvalo de concreto gris con dos pisos de gradas llenas, el techo volado en anillo
    // con sus lámparas, las rampas en caracol de las esquinas, la cancha con sus rayas; afuera la explanada con el
    // Sol Rojo (la escultura roja), la gente entrando, puestos, y los estacionamientos llenos de coches.
    function estadio7(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7150);
      const outer = outerOf(nb, (q, rr, k) => k === 2 || k === 5 ? 'grass' : 'town');
      floorBlend(g, FLOWER7, outer, 7150, byMid((x, z) => (x > 1.3 && z < -.7) || (x < -1.3 && z > .7) ? 'grass' : 'town'));
      const cz = -.35, RX = 1.25, RZ = .98, busy = [{ x: 0, z: cz, r: 1.3 }, { x: -.7, z: cz, r: 1.0 }, { x: .7, z: cz, r: 1.0 }];
      const ring = (sx, sz, a) => [Math.cos(a) * sx, cz + Math.sin(a) * sz];
      // la cancha
      b.shape('cyl12', V(0, T, cz), V(.62, .012, .44), C('#5aa84a'));
      b.shape('box', V(0, T + .012, cz), V(.8, .004, .5), C('#62b052'));
      for (const [w, d, x] of [[.8, .006, 0], [.006, .5, 0], [.006, .5, -.4], [.006, .5, .4]]) b.shape('box', V(x, T + .016, cz), V(w || .006, .002, d), C('#ffffff'));
      b.shape('box', V(0, T + .016, cz + .25), V(.8, .002, .006), C('#ffffff')); b.shape('box', V(0, T + .016, cz - .25), V(.8, .002, .006), C('#ffffff'));
      b.shape('cyl12', V(0, T + .015, cz), V(.07, .003, .07), C('#ffffff')); b.shape('cyl12', V(0, T + .016, cz), V(.064, .003, .064), C('#62b052'));
      for (const s of [-1, 1]) { b.shape('box', V(s * .34, T + .016, cz), V(.12, .002, .2), C('#ffffff')); b.shape('box', V(s * .34, T + .017, cz), V(.11, .002, .19), C('#62b052')); b.shape('box', V(s * .405, T + .016, cz), V(.006, .05, .07), C('#ffffff')); }
      // las gradas: dos pisos de segmentos inclinados con público de colores, y el muro de afuera con columnas
      const N = 40, FANS = ['#2f8a4a', '#fbf6ec', '#c8352e', '#2f6fb0', '#f6d36b'];
      for (let i = 0; i < N; i++) {
        const a = i / N * 6.28, a2 = (i + .5) / N * 6.28, seg = 2 * Math.PI * 1.0 / N + .03;
        for (const [k, h, tilt, col] of [[.62, .14, .5, '#bdb5a5'], [.82, .3, .55, '#c9c2b4']]) {
          const [x, z] = ring(RX * k + .05, RZ * k + .05, a2);
          b.shape('box', V(x, T, z), V(.17, h, seg * (k + .2)), C(col), { rot: E(0, -a2, 0) });
          const [fx, fz] = ring(RX * k, RZ * k, a2);
          b.shape('box', V(fx, T + h * .7, fz), V(.1, .02, seg * (k + .1)), C(FANS[(i + Math.floor(k * 10)) % 5]), { rot: E(0, -a2, tilt) });
        }
        const [ox, oz] = ring(RX * .98, RZ * .98, a);
        b.shape('box', V(ox, T, oz), V(.04, .46, .04), C('#a8a090'));
        // el techo volado: anillo delgado arriba, salvo por el frente para que se vea la cancha
        if (Math.sin(a2) < .35) { const [tx, tz] = ring(RX * .86, RZ * .86, a2); b.shape('box', V(tx, T + .46, tz), V(.32, .02, seg * 1.05), C('#e8e4dc'), { rot: E(0, -a2, 0) }); if (i % 5 === 0) b.shape('box', V(tx, T + .48, tz), V(.06, .03, .03), C('#fffbe0'), { rot: E(0, -a2, 0) }); }
      }
      // las rampas en caracol de las cuatro esquinas
      for (const a of [.75, 2.4, 3.9, 5.5]) {
        const [x, z] = ring(RX * 1.08, RZ * 1.08, a);
        b.shape('cyl12', V(x, T, z), V(.14, .46, .14), C('#b8b0a2'));
        for (let k = 0; k < 5; k++) b.shape('cyl12', V(x, T + .04 + k * .09, z), V(.15, .018, .15), C('#9a9284'), { rot: E(.2 * (k % 2 ? 1 : -1), 0, .15) });
        busy.push({ x, z, r: .2 });
      }
      // la explanada del frente con el Sol Rojo y la gente entrando
      const ez = 1.25;
      b.shape('box', V(0, T - .001, ez), V(1.9, .012, .7), C('#d8cfbf'));
      const sx = .55, sz = ez + .05;
      for (const [dx, dz, tilt] of [[-.08, -.06, .35], [.09, -.05, -.35], [0, .1, .3]]) bar(b, V(sx + dx * 2.2, T, sz + dz * 2.2), V(sx, T + .42, sz), .03, '#d8302a');
      b.shape('ico1', V(sx, T + .43, sz), V(.05, .04, .05), C('#d8302a'));
      busy.push({ x: sx, z: sz, r: .2 });
      for (let i = 0; i < 30; i++) person(b, -.9 + r() * 1.8, ez - .3 + r() * .6, i);
      [[-.7, ez + .25, '#f2c230'], [-.35, ez + .3, '#e84a8a'], [.1, ez + .32, '#2fa3d9']].forEach(([x, z, col]) => { stall(b, x, z, 0, col); busy.push({ x, z, r: .1 }); });
      busy.push({ x: 0, z: ez, r: .5 }, { x: -.6, z: ez, r: .4 }, { x: .6, z: ez, r: .4 });
      // estacionamientos: rayas y coches formados en lo que queda
      const CARS = ['#e9e3d6', '#c8352e', '#f2c230', '#3b6e8f', '#5a5a5a', '#f07a3a', '#f4a6c0'];
      for (let x = -2.4; x <= 2.4; x += .11) for (let z = -2.5; z <= 2.5; z += .3) {
        if (!inF(x, z, .1) || hits(busy, x, z, .05) || Math.abs(Math.hypot(x, z) - 1.95) < .08) continue;
        b.shape('box', V(x + .055, T + .002, z), V(.004, .002, .11), C('#f2efe6'));
        if (r() < .62) b.shape('box', V(x, T + .004, z), V(.045, .03, .09), C(CARS[Math.floor(r() * 7)]));
      }
      // jardincitos en las esquinas de pradera
      for (const [x, z] of [[1.75, -1.25], [2.05, -.85], [-1.75, 1.2], [-2.05, .8]]) if (inF(x, z, .1)) jacaranda(b, x, z, 1.1, r);
      g.add(mesh(b));
      return g;
    }

    // ===================== Cuicuilco =====================
    // La pirámide redonda de cuerpos escalonados con su rampa al oriente, sobre el pedregal: lava negra, palo loco,
    // magueyes y nopales; el Xitle al norte (el volcán que la cubrió), el museíto, andadores y visitantes.
    function cuicuilco7(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7160);
      const fo = k => k === 1 || k === 4;
      const outer = outerOf(nb, (q, rr, k) => fo(k) ? 'forest' : 'grass');
      floorBlend(g, FLOWER7, outer, 7160, 'grass');
      const px = .1, pz = .1, busy = [{ x: px, z: pz, r: 1.25 }];
      // la pirámide: cuatro cuerpos redondos con talud, la rampa del oriente y el altar arriba
      for (let i = 0; i < 4; i++) b.shape('cyl12', V(px, T + i * .11, pz), V(1.1 - i * .2, .11, 1.1 - i * .2), C(i % 2 ? '#b0a088' : '#a39278'));
      for (let i = 0; i < 4; i++) for (let k = 0; k < 18; k++) { const a = k / 18 * 6.28, R = 1.1 - i * .2; b.shape('box', V(px + Math.cos(a) * R, T + i * .11 + .02, pz + Math.sin(a) * R), V(.05, .06, .2 * R / 1.1), C('#8f806a'), { rot: E(0, -a, 0) }); }
      for (let k = 0; k < 8; k++) b.shape('box', V(px + 1.15 - k * .1, T + k * .055, pz + .05), V(.12, .03, .26), C(k % 2 ? '#c4b498' : '#b8a88c'));
      b.shape('cyl12', V(px, T + .44, pz), V(.28, .03, .28), C('#c4b498')); b.shape('box', V(px - .05, T + .47, pz), V(.12, .05, .1), C('#9a8a70'));
      for (let i = 0; i < 6; i++) person(b, px + 1.3 - i * .06 + (r() - .5) * .05, pz + .05 + (r() - .5) * .1, i, i * .03);
      for (let i = 0; i < 5; i++) { const a = r() * 6.28; person(b, px + Math.cos(a) * .18, pz + Math.sin(a) * .18, i + 2, .47); }
      // el Xitle al norte (5 dic, en capas como los volcanes de Nayarit y Colima): el cono de piedra oscura con la
      // falda verde, el anillo del cráter, las lenguas de lava negra ya fría que bajan hacia la pirámide y los encinos
      const vx = -.3, vz = -2.0, SQ = .66, XC = ['#6f8450', '#6a7450', '#6a6252', '#625a50', '#5a524a', '#524b45'];
      const XR = i => .82 * (1 - i / XC.length * .72);
      for (let i = 0; i < XC.length; i++) b.shape('cyl12', V(vx, T - .02 + i * .09, vz), V(XR(i), .11, XR(i) * SQ), C(XC[i]));
      const xhy = (x, z) => { const d = Math.hypot(x - vx, (z - vz) / SQ); let k = 0; for (let i = 0; i < XC.length; i++) if (XR(i) > d) k = i + 1; return k * .09; };
      const xt = T - .02 + XC.length * .09, xr = XR(XC.length - 1) * .85;
      for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; b.shape('box', V(vx + Math.cos(a) * xr, xt, vz + Math.sin(a) * xr * SQ), V(.08, .04 + (k % 3) * .015, .05), C(k % 2 ? '#4e4842' : '#5e5650'), { rot: E(0, -a + 1.57, 0) }); }
      b.shape('cyl12', V(vx, xt - .005, vz), V(xr - .03, .015, (xr - .03) * SQ), C('#3a3430'));
      for (const a0 of [1.25, 1.75]) for (let k = 0; k < 9; k++) { const a = a0 + Math.sin(k * .8) * .1, d = xr + .1 + k * .1, x = vx + Math.cos(a) * d, z = vz + Math.sin(a) * d * SQ * (k > 4 ? 1.4 : 1); if (!inF(x, z, .05)) break; b.shape('ico0', V(x, T + xhy(x, z) + .01, z), V(.07 - k * .003, .03, .06), C(['#3d3835', '#2f2b29', '#4a4440'][k % 3]), { rot: E(0, a, 0) }); }
      for (let k = 0; k < 12; k++) { const a = Math.PI * (.05 + r() * .9) + (k % 2 ? Math.PI : 0), d = XR(1) + r() * .2, x = vx + Math.cos(a) * d, z = vz + Math.sin(a) * d * SQ; if (inF(x, z, .08)) parkTree(b, x, z, .85, r); }
      busy.push({ x: vx, z: vz, r: .75 });
      // el museíto: caja baja de piedra con su techo y una entrada
      const mx = 1.6, mz = -1.1;
      b.shape('box', V(mx, T, mz), V(.5, .13, .3), C('#c9bfae')); b.shape('box', V(mx, T + .13, mz), V(.54, .015, .34), C('#8a8478'));
      for (let i = 0; i < 4; i++) b.shape('box', V(mx - .18 + i * .12, T + .03, mz + .151), V(.06, .08, .004), C('#5f7385'));
      busy.push({ x: mx, z: mz, r: .32 });
      // andadores entre el pedregal
      for (const [x0, z0, x1, z1] of [[mx - .2, mz + .2, px + 1.25, pz - .05], [px + 1.25, pz + .2, 1.5, 1.9], [-1.0, -.6, -2.1, -.9], [-.9, .8, -1.5, 1.9]]) { strip(b, x0, z0, x1, z1, .1, '#d8cbb0', T + .003); busyLine(busy, x0, z0, x1, z1, .08); }
      for (let i = 0; i < 10; i++) { const t = r(); person(b, 1.45 + (r() - .5) * .1, .3 + t * 1.5, i); }
      // el pedregal: lava, palo loco, magueyes, nopales y algunos encinos en los tramos de bosque
      grove(b, r, busy, { step: .19, keep: .85, plant: (x, z) => { const t = r(); if (t < .4) lava(b, r, x, z, 1.3); else if (t < .82) pedregalPlant(b, r, x, z); else parkTree(b, x, z, 1 + r() * .3, r); busy.push({ x, z, r: .06 }); } });
      g.add(mesh(b));
      return g;
    }

    // ===================== Glorieta de Insurgentes =====================
    // La glorieta con la plaza hundida y su anillo de locales, y las tres avenidas COMPLETAS que la cruzan de
    // orilla a orilla (Insurgentes de norte a sur con el Metrobús); edificios alineados a lo largo de cada avenida,
    // banquetas con jacarandas, bocas del metro, coches y taxis; jardincitos en los tramos de pradera.
    function insurgentes7(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7170);
      const outer = outerOf(nb, (q, rr, k) => k === 2 || k === 5 ? 'grass' : 'town');
      floorBlend(g, FLOWER7, outer, 7170, 'town');
      const ASP = '#8f8a80', WALK = '#e6e0d2', busy = [{ x: 0, z: 0, r: 1.05 }];
      const A = k => (30 + 60 * k) * Math.PI / 180, END = 2.62;
      // las avenidas: banqueta, arroyo, rayas; Insurgentes (k = 1, norte-sur) más ancha con carril del Metrobús
      for (const k of [0, 1, 2]) {
        const c = Math.cos(A(k)), s2 = Math.sin(A(k)), w = k === 1 ? .42 : .3;
        strip(b, -c * END, -s2 * END, c * END, s2 * END, w + .16, WALK, T + .001);
        strip(b, -c * END, -s2 * END, c * END, s2 * END, w, ASP, T + .003);
        if (k === 1) strip(b, -c * END, -s2 * END, c * END, s2 * END, .1, '#b5554a', T + .005);
        for (let d = 1.1; d < END; d += .18) for (const sg of [-1, 1]) b.shape('box', V(c * d * sg - s2 * (k === 1 ? .1 : 0), T + .008, s2 * d * sg + c * (k === 1 ? .1 : 0)), V(.07, .002, .01), C('#f2efe6'), { rot: E(0, -A(k), 0) });
        busyLine(busy, -c * END, -s2 * END, c * END, s2 * END, w / 2 + .1);
        // coches por la avenida, y en Insurgentes el Metrobús rojo
        for (let i = 0; i < 6; i++) { const d = (1.15 + r() * 1.3) * (i % 2 ? 1 : -1), off = (r() < .5 ? -1 : 1) * w * .28; carA(b, c * d - s2 * off, s2 * d + c * off, A(k), ['#f4a6c0', '#fbf6ec', '#c8352e', '#3b6e8f', '#f4a6c0', '#6aa86a'][i]); }
        if (k === 1) for (const d of [-1.6, 1.4]) for (const u of [-.08, .08]) { const x = 0, z = d + u; b.shape('box', V(x, T + .02, z), V(.075, .075, .14), C('#c8262c')); b.shape('box', V(x, T + .055, z), V(.077, .022, .13), C('#cfe6ee')); }
        // edificios alineados a los dos lados, con la fachada a la avenida
        for (const sg of [-1, 1]) for (const side of [-1, 1]) {
          const nx = -s2 * side, nz = c * side, off = w / 2 + .1;
          let d = 1.2;
          while (d < END - .1) {
            const wB = .18 + r() * .1, dd = d + wB / 2, x = c * dd * sg + nx * (off + .12), z = s2 * dd * sg + nz * (off + .12);
            d += wB + .02;
            if (!inF(x, z, .08) || hits(busy, x, z, .0)) continue;
            const tall = r() < .15, h = tall ? .5 + r() * .25 : .14 + r() * .16, col = tall ? '#8fb3c9' : ['#d9cfc0', '#c9bca4', '#e8e2d6', '#b8b0a2', '#e8c9a0', '#d98f6f'][Math.floor(r() * 6)];
            const rot = Math.atan2(-nx, -nz);
            b.shape('box', V(x, T, z), V(wB, h, .2), C(col), { rot: E(0, rot, 0) });
            for (let y = .04; y < h - .02; y += .05) b.shape('box', V(x - nx * .101, T + y, z - nz * .101), V(wB * .8, .02, .004), C(tall ? '#c4dbe8' : '#5f7385'), { rot: E(0, rot, 0) });
            b.shape('box', V(x, T + h, z), V(wB + .01, .012, .21), C('#a89e8e'), { rot: E(0, rot, 0) });
            busy.push({ x, z, r: .1 });
          }
        }
        // jacarandas en las banquetas
        for (let d = 1.25; d < END; d += .45) for (const sg of [-1, 1]) { const off = (w / 2 + .05) * (r() < .5 ? -1 : 1), x = c * d * sg - s2 * off, z = s2 * d * sg + c * off; if (inF(x, z, .1)) jacaranda(b, x, z, .85, r); }
      }
      // la glorieta: banqueta, arroyo con coches dando la vuelta, y la plaza hundida con su anillo de locales
      b.shape('cyl12', V(0, T - .002, 0), V(1.02, .016, 1.02), C(WALK));
      b.shape('cyl12', V(0, T, 0), V(.94, .016, .94), C(ASP));
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + .3; carA(b, Math.cos(a) * .8, Math.sin(a) * .8, a + Math.PI / 2, ['#f4a6c0', '#fbf6ec', '#3b6e8f', '#c8352e', '#6aa86a'][i % 5]); }
      b.shape('cyl12', V(0, T + .002, 0), V(.66, .03, .66), C(WALK));
      b.shape('cyl12', V(0, T + .004, 0), V(.48, .03, .48), C('#bfae94'));
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; b.shape('box', V(Math.cos(a) * .24, T + .035, Math.sin(a) * .24), V(.48, .002, .015), C('#d8cab2'), { rot: E(0, -a, 0) }); }
      for (let i = 0; i < 30; i++) {
        const a = (i + .5) / 30 * 6.28, x = Math.cos(a) * .56, z = Math.sin(a) * .56, rot = E(0, -a + Math.PI / 2, 0);
        if ([0, 1, 2, 3, 4, 5].some(k => Math.abs(((a - A(k)) + 9.42) % 6.283 - 3.14) < .15)) { b.shape('box', V(x, T + .03, z), V(.12, .015, .12), C('#d8cab2'), { rot }); continue; }
        b.shape('box', V(x, T + .03, z), V(.11, .1, .09), C('#ece4d4'), { rot });
        b.shape('box', V(Math.cos(a) * .51, T + .04, Math.sin(a) * .51), V(.06, .06, .004), C('#5a5048'), { rot });
        b.shape('box', V(x, T + .13, z), V(.12, .014, .1), C('#c9bca4'), { rot });
      }
      for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = r() * .42; person(b, Math.cos(a) * d, Math.sin(a) * d, i, .03); }
      metroSign(b, .12, T + .03, .1, Math.atan2(-1, -1), .45);
      // bocas del metro con techo naranja, en las banquetas afuera de la glorieta
      for (const k of [.5, 2.5, 4.5]) { const x = Math.cos(A(k)) * 1.2, z = Math.sin(A(k)) * 1.2, rot = E(0, -A(k), 0); b.shape('box', V(x, T - .003, z), V(.2, .02, .14), C('#2a2622'), { rot }); b.shape('box', V(x, T + .16, z), V(.24, .014, .18), C(METRO), { rot: E(0, -A(k), .1) }); for (const sg of [-1, 1]) b.shape('cyl6', V(x - Math.sin(A(k)) * sg * .09, T, z + Math.cos(A(k)) * sg * .09), V(.006, .16, .006), C('#5a5a5a')); metroSign(b, x + Math.cos(A(k)) * .15, T, z + Math.sin(A(k)) * .15, Math.atan2(-Math.cos(A(k)), -Math.sin(A(k))), .4); busy.push({ x, z, r: .18 }); }
      // jardincitos en los tramos de pradera (las cuñas que dan al suroeste y al noreste)
      grove(b, r, busy, { step: .24, keep: .8, test: (x, z) => (x < -1.3 && z > -.2) || (x > 1.3 && z < .2), plant: (x, z) => { (r() < .5 ? jacaranda : parkTree)(b, x, z, 1 + r() * .3, r); busy.push({ x, z, r: .08 }); } });
      for (let i = 0; i < 14; i++) { const k = Math.floor(r() * 3), d = (1.1 + r() * 1.3) * (r() < .5 ? -1 : 1), w = k === 1 ? .42 : .3, off = (w / 2 + .04) * (r() < .5 ? -1 : 1), x = Math.cos(A(k)) * d - Math.sin(A(k)) * off, z = Math.sin(A(k)) * d + Math.cos(A(k)) * off; if (inF(x, z, .1)) person(b, x, z, i); }
      g.add(mesh(b));
      return g;
    }

    // ===================== Arena México =====================
    // La nave de concreto con el ring y las gradas llenas (la de siempre, más grande); enfrente la calle Dr. Lavista
    // con taxis rosas, la fila de aficionados y los puestos de máscaras; alrededor la colonia Doctores en cuadras:
    // calles con casas y edificios alineados, puestos de tacos y jacarandas.
    function arenaCore(b) {
      const r = rnd(93);
      const WALLC = '#d9d4ca', x0 = -.5, x1 = .5, z0 = -.56, z1 = .22, H = .2;
      // muros de la nave
      b.shape('box', V(0, T, z0), V(x1 - x0, H, .03), C(WALLC));
      for (const x of [x0, x1]) b.shape('box', V(x, T, (z0 + z1) / 2), V(.03, H, z1 - z0), C(WALLC));
      for (const x of [x0, x1]) for (let z = z0 + .08; z < z1; z += .12) b.shape('box', V(x, T + .02, z), V(.034, H - .04, .02), C('#c4bdb0'));
      // gradas: tres escalones por lado, con público
      const FANS = ['#c8352e', '#2fa3d9', '#f6d36b', '#fbf6ec', '#3a8f6a', '#9b59b6', '#e98a5b'];
      for (let i = 0; i < 3; i++) {
        const h = .15 - i * .045, d = .05, col = C(i % 2 ? '#3b5f9a' : '#c8352e');
        const ix0 = x0 + .015 + d * (i + .5), ix1 = x1 - .015 - d * (i + .5), iz0 = z0 + .015 + d * (i + .5), iz1 = z1 - .06 - d * (i + .5);
        b.shape('box', V(0, T, iz0), V(ix1 - ix0 + d, h, d), col);
        b.shape('box', V(0, T, iz1), V(ix1 - ix0 + d, h, d), col);
        for (const x of [ix0, ix1]) b.shape('box', V(x, T, (iz0 + iz1) / 2), V(d, h, iz1 - iz0 - d), col);
        for (let k = 0; k < 18; k++) {
          const side = k % 4, t = r();
          const [fx, fz] = side === 0 ? [ix0 + t * (ix1 - ix0), iz0] : side === 1 ? [ix0 + t * (ix1 - ix0), iz1] : [side === 2 ? ix0 : ix1, iz0 + t * (iz1 - iz0)];
          b.shape('box', V(fx, T + h, fz), V(.016, .022, .016), C(FANS[Math.floor(r() * FANS.length)]));
        }
      }
      // el ring: lona azul, faldón, esquineros y cuerdas roja, blanca y azul
      const rz = (z0 + z1) / 2 - .02, RS = .13, RY = T + .05;
      b.shape('box', V(0, T, rz), V(RS * 2 + .02, .05, RS * 2 + .02), C('#1f2a44'));
      b.shape('box', V(0, RY, rz), V(RS * 2, .006, RS * 2), C('#2f6fb5'));
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(sx * RS, RY, rz + sz * RS), V(.014, .08, .014), C(sx * sz > 0 ? '#c8352e' : '#2f6fb5'));
      [['#c8352e', .025], ['#fbf6ec', .045], ['#2f6fb5', .065]].forEach(([col, y]) => {
        for (const s of [-1, 1]) { b.shape('box', V(0, RY + y, rz + s * RS), V(RS * 2, .005, .005), C(col)); b.shape('box', V(s * RS, RY + y, rz), V(.005, .005, RS * 2), C(col)); }
      });
      // réferi y el rudo esperando en la lona
      const fighter = (bb, x, y, z, body, mask) => {
        bb.shape('box', V(x, y, z), V(.022, .05, .016), C(body));
        bb.shape('oct1', V(x, y + .062, z), V(.014, .015, .014), C(mask));
        for (const s of [-1, 1]) bb.shape('oct1', V(x + s * .006, y + .066, z + .012), V(.005, .003, .003), C('#fbf6ec'));
      };
      fighter(b, .05, RY, rz + .03, '#1f1f26', '#c8352e');
      b.shape('box', V(-.06, RY, rz - .07), V(.02, .05, .014), C('#f3eee2'));
      b.shape('oct1', V(-.06, RY + .06, rz - .07), V(.012, .012, .012), C('#c68a5a'));
      // fachada: letrero azul con letras blancas, máscaras gigantes, marquesina con foquitos y puertas
      const FZ = z1 + .02;
      b.shape('box', V(0, T, FZ), V(1.04, .34, .05), C('#e6e1d8'));
      b.shape('box', V(0, T + .24, FZ + .027), V(.7, .08, .006), C('#1f4e9a'));
      let lx = -.31; for (const w of [.04, .04, .04, .04, .04, 0, .05, .04, .04, .04, .04, .04]) { if (w) b.shape('box', V(lx + w / 2, T + .255, FZ + .031), V(w * .8, .05, .004), C('#fbf6ec')); lx += .055; }
      for (const [s, c1, c2] of [[-1, '#c8352e', '#f2c230'], [1, '#2fa3d9', '#fbf6ec']]) {
        b.shape('oct1', V(s * .43, T + .2, FZ + .03), V(.06, .08, .015), C(c1));
        for (const e of [-1, 1]) b.shape('oct1', V(s * .43 + e * .024, T + .22, FZ + .042), V(.02, .012, .005), C(c2));
        b.shape('box', V(s * .43, T + .155, FZ + .042), V(.03, .006, .004), C(c2));
      }
      b.shape('box', V(0, T + .13, FZ + .06), V(.6, .02, .1), C('#c8352e'));
      for (let i = 0; i < 14; i++) b.shape('box', V(-.28 + i * .043, T + .122, FZ + .11), V(.012, .012, .012), C('#fff1b8'));
      for (const x of [-.18, 0, .18]) b.shape('box', V(x, T, FZ + .026), V(.1, .1, .006), C('#3a2a1e'));
    }
    function arena7(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7180);
      const outer = outerOf(nb, (q, rr, k) => k === 2 || k === 5 ? 'grass' : 'town');
      floorBlend(g, FLOWER7, outer, 7180, 'town');
      const KA = 2.1, az = -.45, busy = [{ x: 0, z: az - .3, r: .8 }, { x: -.6, z: az - .2, r: .6 }, { x: .6, z: az - .2, r: .6 }];
      // Dr. Lavista enfrente, de orilla a orilla, con taxis rosas
      const LZ = .45;
      street(b, -2.2, LZ, 2.2, LZ, .26); busyLine(busy, -2.2, LZ, 2.2, LZ, .2);
      for (let i = 0; i < 7; i++) carA(b, -1.9 + i * .6 + r() * .1, LZ + (i % 2 ? .06 : -.06), 0, i % 3 ? '#f4a6c0' : '#fbf6ec');
      // la fila de aficionados, unos con máscara
      for (let i = 0; i < 22; i++) { const x = -1.0 + i * .09 + (r() - .5) * .02, z = LZ - .22 + (r() - .5) * .03; person(b, x, z, i); if (i % 3 === 0) b.shape('oct1', V(x, T + .05, z), V(.013, .013, .013), C(['#c8352e', '#2fa3d9', '#f2c230', '#fbf6ec'][i % 4])); }
      // los puestos de máscaras y de tacos del otro lado de la calle
      for (let i = 0; i < 6; i++) {
        const x = -1.1 + i * .42, z = LZ + .32; if (!inF(x, z, .1)) continue;
        b.shape('box', V(x, T, z), V(.22, .06, .08), C('#a0703f'));
        b.shape('box', V(x, T, z + .05), V(.22, .2, .01), C('#8a6a4a'));
        for (let k = 0; k < 5; k++) b.shape('oct1', V(x - .08 + k * .04, T + .14, z + .043), V(.017, .022, .006), C(['#c8352e', '#2fa3d9', '#f6d36b', '#fbf6ec', '#3a8f6a', '#9b59b6'][(k + i) % 6]));
        b.shape('box', V(x, T + .22, z), V(.26, .01, .13), C(['#e84a8a', '#2fa3d9', '#f2c230'][i % 3]), { rot: E(-.15, 0, 0) });
        person(b, x, z - .08, i);
        busy.push({ x, z, r: .15 });
      }
      // la colonia Doctores: calles en cuadrícula con casas y edificios alineados
      const XS = 1.42;
      for (const s of [-1, 1]) { street(b, s * XS, -2.3, s * XS, 2.3); busyLine(busy, s * XS, -2.3, s * XS, 2.3, .17); }
      street(b, -2.3, -1.45, 2.3, -1.45); busyLine(busy, -2.3, -1.45, 2.3, -1.45, .17);
      street(b, -1.4, 1.5, 1.4, 1.5); busyLine(busy, -1.4, 1.5, 1.4, 1.5, .17);
      const D = { cols: ['#d9cfc0', '#e8c9a0', '#d98f6f', '#c9bca4', '#a6c9d8', '#f4c6c6', '#e8d07a'], h: [.16, .32], gable: .05 };
      rowHouses(b, r, busy, -1.3, -1.62, 1.3, -1.62, 0, 1, D); rowHouses(b, r, busy, -.7, -1.28, .7, -1.28, 0, -1, D);
      rowHouses(b, r, busy, -1.3, LZ + .55, 1.3, LZ + .55, 0, -1, D); rowHouses(b, r, busy, -1.3, 1.67, 1.3, 1.67, 0, 1, D);
      for (const s of [-1, 1]) { rowHouses(b, r, busy, s * (XS + .17), -2.3, s * (XS + .17), 2.3, -s, 0, D); rowHouses(b, r, busy, s * (XS - .17), -1.25, s * (XS - .17), .25, s, 0, D); rowHouses(b, r, busy, s * (XS - .17), .7, s * (XS - .17), 1.35, s, 0, D); }
      rowHouses(b, r, busy, -2.3, -1.62, -1.6, -1.62, 0, 1, D); rowHouses(b, r, busy, 1.6, -1.62, 2.3, -1.62, 0, 1, D); rowHouses(b, r, busy, -2.3, -1.28, -1.6, -1.28, 0, -1, D); rowHouses(b, r, busy, 1.6, -1.28, 2.3, -1.28, 0, -1, D);
      // jacarandas en las banquetas y gente
      for (const [x, z] of [[-1.25, -.3], [1.25, -.6], [-1.25, 1.2], [1.25, 1.1], [-.9, -1.3], [.95, -1.3], [-1.9, .55], [1.95, .3]]) if (inF(x, z, .08) && !hits(busy, x, z, -.12)) jacaranda(b, x, z, .95, r);
      for (let i = 0; i < 14; i++) { const x = (r() - .5) * 4.2, z = LZ + (r() < .5 ? -.16 : .16) + (r() - .5) * .04; if (inF(x, z, .1)) person(b, x, z, i + 5); }
      g.add(mesh(b));
      g.add(scaled(arenaCore, KA, 0, az));
      return g;
    }

    // ---------- cuarto grupo ----------
    // ===================== Kiosko Morisco =====================
    // En la Alameda de Santa María la Ribera: el kiosko morisco en medio (el de siempre, más grande) con su
    // explanada, andadores en cruz, fuentes, bancas, parejas bailando danzón y un organillero; la Alameda tupida
    // de fresnos y jacarandas en los tramos de pradera (norte); al sur, la calle con casonas porfirianas de dos pisos
    // y el Museo de Geología con su portada de columnas.
    function moriscoCore(b) {
      const AZ = '#2f5a8a', RO = '#c8553d', OR = '#e2a03a', CR = '#e2c88a';
      // la base octagonal de cantera con sus escalinatas a los cuatro lados
      b.shape('cyl6', V(0, T, 0), V(.28, .05, .28), C('#c9bfa8'), { rot: E(0, Math.PI / 6, 0) });
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; for (let i = 0; i < 3; i++) b.shape('box', V(Math.cos(a) * (.27 + i * .025), T + .035 - i * .017, Math.sin(a) * (.27 + i * .025)), V(.1, .017, .03), C('#d8ccb2'), { rot: E(0, -a + Math.PI / 2, 0) }); }
      // las ocho columnas delgadas de hierro y los arcos de herradura entre ellas
      const n = 8, R = .2, y0 = T + .05, H = .2;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, x = Math.cos(a) * R, z = Math.sin(a) * R;
        b.shape('cyl6', V(x, y0, z), V(.01, H, .01), C(AZ)); b.shape('box', V(x, y0 + H - .01, z), V(.026, .014, .026), C(OR));
        // el arco: más de media vuelta, en tramitos, alternando rojo y dorado
        const a2 = (i + .5) / n * Math.PI * 2, cx = Math.cos(a2) * R * .924, cz = Math.sin(a2) * R * .924, half = R * Math.sin(Math.PI / n), tx = -Math.sin(a2), tz = Math.cos(a2), rr = half * .95, yc = y0 + H - rr * .9;
        for (let k = 0; k < 9; k++) { const t0 = -.25 + k / 9 * 1.5, t1 = -.25 + (k + 1) / 9 * 1.5; const p0 = V(cx + tx * Math.cos(t0 * Math.PI) * rr, yc + Math.sin(t0 * Math.PI) * rr, cz + tz * Math.cos(t0 * Math.PI) * rr), p1 = V(cx + tx * Math.cos(t1 * Math.PI) * rr, yc + Math.sin(t1 * Math.PI) * rr, cz + tz * Math.cos(t1 * Math.PI) * rr); bar(b, p0, p1, .012, k % 2 ? RO : OR, .008); }
        // el barandal de abajo
        b.shape('box', V(cx, y0 + .02, cz), V(half * 1.9, .03, .006), C(AZ), { rot: E(0, -a2 + Math.PI / 2, 0) });
      }
      // el friso de azulejo y la cornisa
      b.shape('cyl12', V(0, y0 + H, 0), V(R + .03, .03, R + .03), C(CR));
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; b.shape('box', V(Math.cos(a) * (R + .031), y0 + H + .008, Math.sin(a) * (R + .031)), V(.03, .015, .004), C(i % 2 ? AZ : RO), { rot: E(0, -a + Math.PI / 2, 0) }); }
      b.shape('cyl12', V(0, y0 + H + .03, 0), V(R + .045, .012, R + .045), C(OR));
      // la cúpula de cristal con sus costillas de hierro, la linternilla y el águila
      const yd = y0 + H + .042;
      b.shape('ico2', V(0, yd, 0), V(R * .9, .14, R * .9), C('#9ad0e0'));
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; for (let k = 0; k < 4; k++) { const t0 = k / 4 * Math.PI / 2, t1 = (k + 1) / 4 * Math.PI / 2; bar(b, V(Math.cos(a) * Math.cos(t0) * R * .9, yd + Math.sin(t0) * .14, Math.sin(a) * Math.cos(t0) * R * .9), V(Math.cos(a) * Math.cos(t1) * R * .9, yd + Math.sin(t1) * .14, Math.sin(a) * Math.cos(t1) * R * .9), .008, AZ, .008); } }
      b.shape('cyl6', V(0, yd + .13, 0), V(.025, .04, .025), C(OR)); b.shape('cone6', V(0, yd + .17, 0), V(.03, .04, .03), C(AZ));
      b.shape('box', V(0, yd + .22, 0), V(.05, .02, .008), C('#c8a030'), { rot: E(0, 0, .2) }); b.shape('oct1', V(0, yd + .215, 0), V(.012, .02, .012), C('#c8a030'));
    }
    function morisco7(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7190);
      const outer = outerOf(nb, (q, rr, k) => k <= 2 ? 'town' : 'grass');
      floorBlend(g, FLOWER7, outer, 7190, byMid((x, z) => z > 1.05 ? 'town' : 'grass'));
      const busy = [{ x: 0, z: -.2, r: .8 }];
      // la explanada octagonal y los andadores en cruz y en diagonal
      b.shape('cyl12', V(0, T - .001, -.2), V(.95, .012, .95), C('#e6d6b6'));
      for (const [x0, z0, x1, z1] of [[-2.3, -.2, 2.3, -.2], [0, -2.5, 0, 1.0], [-.7, -.9, -1.6, -1.8], [.7, -.9, 1.6, -1.8], [-.7, .5, -1.5, .95], [.7, .5, 1.5, .95]]) { strip(b, x0, z0, x1, z1, .14, '#e6d6b6', T + .002); busyLine(busy, x0, z0, x1, z1, .1); }
      // fuentes en las diagonales y bancas alrededor
      for (const [x, z] of [[-1.2, -1.4], [1.2, -1.4], [-1.25, .75], [1.25, .75]]) { b.shape('cyl12', V(x, T, z), V(.14, .035, .14), C('#d8ccb2')); b.shape('cyl12', V(x, T + .006, z), V(.11, .035, .11), C('#7fc8d8')); b.shape('cyl6', V(x, T + .03, z), V(.015, .06, .015), C('#d8ccb2')); busy.push({ x, z, r: .22 }); }
      for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28 + .3, x = Math.cos(a) * 1.0, z = -.2 + Math.sin(a) * 1.0; b.shape('box', V(x, T + .015, z), V(.1, .015, .03), C('#3a5a4a'), { rot: E(0, -a + Math.PI / 2, 0) }); }
      // parejas bailando danzón en la explanada, gente sentada y paseando, organillero y globero
      for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + .4, x = Math.cos(a) * .72, z = -.2 + Math.sin(a) * .62; person(b, x - .015, z, 1); person(b, x + .015, z, 2); }
      for (let i = 0; i < 12; i++) { const a = r() * 6.28, d = .78 + r() * .12; person(b, Math.cos(a) * d, -.2 + Math.sin(a) * d, i); }
      b.shape('box', V(.5, T + .03, .65), V(.07, .07, .05), C('#7a4a2a')); person(b, .43, .65, 4);
      globero(b, r, -.45, .7);
      busy.push({ x: 0, z: .7, r: .5 });
      // la calle del sur con casonas porfirianas de dos pisos y el Museo de Geología
      const SZ = 1.25;
      street(b, -2.3, SZ, 2.3, SZ, .22); busyLine(busy, -2.3, SZ, 2.3, SZ, .19);
      for (let i = 0; i < 4; i++) carA(b, -1.6 + i * 1.0 + r() * .2, SZ + (i % 2 ? .05 : -.05), 0, ['#fbf6ec', '#3b6e8f', '#f4a6c0', '#c8352e'][i]);
      const mx = .55, mz = SZ + .42;
      b.shape('box', V(mx, T, mz), V(.8, .3, .32), C('#d8cbb0')); b.shape('box', V(mx, T + .3, mz), V(.84, .03, .36), C('#c4b698'));
      b.shape('box', V(mx, T, mz - .175), V(.36, .02, .04), C('#c4b698'));
      for (let i = 0; i < 6; i++) b.shape('cyl12', V(mx - .15 + i * .06, T + .02, mz - .18), V(.014, .24, .014), C('#f0e8d8'));
      b.shape('prism3', V(mx, T + .27, mz - .17), V(.4, .07, .04), C('#e6dccb'));
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.shape('box', V(mx + s * (.26 + i * .03), T + .1, mz - .162), V(.02, .1, .004), C('#5f7385'));
      busy.push({ x: mx, z: mz, r: .45 });
      rowHouses(b, r, busy, -2.2, SZ + .17, 2.2, SZ + .17, 0, -1, { two: true, h: [.2, .28], cols: ['#e8c9a0', '#d98f6f', '#f2dfb8', '#c9a7e0', '#a6c9d8', '#e8a0a0', '#b9d4a6'], d: .2 });
      // la Alameda tupida
      grove(b, r, busy, { step: .26, keep: .82, test: (x, z) => z < SZ - .2, plant: (x, z) => { (r() < .45 ? jacaranda : parkTree)(b, x, z, 1.05 + r() * .4, r); busy.push({ x, z, r: .08 }); } });
      g.add(mesh(b));
      g.add(scaled(moriscoCore, 2.4, 0, -.2));
      return g;
    }

    // ===================== Isla de las Muñecas =====================
    // Pura agua alrededor (pedido del usuario): la islita en medio con la cabaña de don Julián, el árbol lleno de
    // muñecas y más muñecas colgadas de los postes y la cerca; trajineras de paseo que se acercan, una canoa,
    // lirios y garzas; al norte (sus tramos de bosque) una orilla de chinampa con ahuejotes.
    function munecas7(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7200);
      const outer = outerOf(nb, (q, rr, k) => k <= 2 ? 'water' : 'forest');
      floorBlend(g, FLOWER7, outer, 7200, 'water');
      const YW = T * .4, busy = [];
      // la isla: tierra, pasto, embarcadero de tablas
      const ix = 0, iz = -.1;
      b.shape('cyl12', V(ix, YW - .03, iz), V(.95, T - YW + .04, .8), C('#7a6a4a'));
      b.shape('cyl12', V(ix, T + .005, iz), V(.9, .012, .75), C('#7f9f4a'));
      b.shape('box', V(ix + .35, T, iz + .85), V(.16, .02, .3), C('#a0703f'));
      busy.push({ x: ix, z: iz, r: 1.0 }, { x: ix + .35, z: iz + .9, r: .2 });
      // la cabaña de madera con techo de lámina
      b.shape('box', V(ix + .35, T, iz - .1), V(.36, .22, .26), C('#8a6a4a'));
      b.gable(ix + .35, T + .22, iz - .1, .42, .32, .1, C('#7a7a72'), 0);
      b.shape('box', V(ix + .35, T, iz + .031), V(.08, .14, .004), C('#4a3422'));
      // el árbol grande cargado de muñecas
      const tx = -.35, tz = -.2;
      b.shape('trunk', V(tx, T, tz), V(.06, .55, .06), C('#6e5640'));
      for (let i = 0; i < 5; i++) { const a = i * 1.3; b.shape('trunk', V(tx, T + .4, tz), V(.022, .3, .022), C('#6e5640'), { rot: E(Math.sin(a) * .9, 0, Math.cos(a) * .9) }); }
      b.shape('oct1', V(tx, T + .7, tz), V(.3, .2, .3), C('#5f8a4a'), { sway: .5 });
      const doll = (x, y, z, i) => { b.shape('box', V(x, y, z), V(.002, .05, .002), C('#5a4632')); b.shape('ico0', V(x, y - .02, z), V(.02, .03, .015), C(['#f2b6c6', '#e8e0d0', '#c9d8f0', '#f6e0a0'][i % 4])); b.shape('ico0', V(x, y + .012, z), V(.016, .016, .016), C('#f6dcc8')); };
      for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = .1 + r() * .22; doll(tx + Math.cos(a) * d, T + .3 + r() * .3, tz + Math.sin(a) * d, i); }
      // postes y la cerca con muñecas colgadas por toda la orilla
      for (let k = 0; k < 16; k++) { const a = k / 16 * 6.28, x = ix + Math.cos(a) * .82, z = iz + Math.sin(a) * .68; b.shape('cyl6', V(x, T, z), V(.012, .2, .012), C('#6e5640')); if (k % 2 === 0) doll(x, T + .17, z + .02, k); if (k < 15) { const a2 = (k + 1) / 16 * 6.28; bar(b, V(x, T + .12, z), V(ix + Math.cos(a2) * .82, T + .12, iz + Math.sin(a2) * .68), .006, '#8a6a4a'); } }
      for (let i = 0; i < 4; i++) person(b, ix + .2 + i * .08, iz + .55 + (i % 2) * .05, i);
      // trajineras que llegan a verla, una canoa y otra amarrada al embarcadero
      const boats = [];
      const addBoat = (x, z, a, sc) => { const t = trajinera(mesh); t.scale.setScalar(sc); t.position.set(x, YW + .02, z); t.rotation.y = a; g.add(t); boats.push(t); busy.push({ x, z, r: .25 }); };
      addBoat(ix + .6, iz + 1.25, .3, .5); addBoat(-1.4, .9, 2.2, .55); addBoat(1.5, -.3, .9, .55); addBoat(-1.2, -1.35, 1.6, .5); addBoat(.6, 1.85, 1.4, .5);
      { const x = 1.6, z = .9; b.shape('box', V(x, YW - .01, z), V(.06, .03, .2), C('#6e5640'), { rot: E(0, .4, 0) }); person(b, x, z - .05, 2, YW - T + .01); busy.push({ x, z, r: .15 }); }
      // lirios, garzas
      for (let k = 0; k < 18; k++) { const x = (r() - .5) * 4.6, z = (r() - .5) * 4.8; if (!inF(x, z, .15) || hits(busy, x, z, .02)) continue; for (let j = 0; j < 4; j++) b.shape('cyl6', V(x + (r() - .5) * .16, YW + .002, z + (r() - .5) * .16), V(.024, .004, .024), C(j % 3 ? '#5f9a4a' : '#e8a0c8')); }
      for (const [x, z] of [[1.9, .3], [-1.85, .2], [.2, 2.2]]) { if (hits(busy, x, z)) continue; b.shape('cyl6', V(x, YW, z), V(.004, .06, .004), C('#3a3a3a')); b.shape('oct1', V(x, YW + .08, z), V(.018, .025, .014), C('#fbf6ec')); }
      // al norte, la orilla de chinampa con ahuejotes (los tramos de bosque)
      for (const [x, z, a, len] of [[-1.55, -1.55, .5, .9], [0, -2.25, 0, 1.0], [1.55, -1.55, -.5, .9]]) { chinampaPlot(b, x, YW, T + .01, z, len, a + Math.PI / 2, r); for (let k = 0; k < 4; k++) ahuejote(b, x + Math.cos(a) * (k - 1.5) * .22 - Math.sin(a) * .16, T + .01, z - Math.sin(a) * (k - 1.5) * .22 - Math.cos(a) * .16, 1.1, r); }
      g.add(mesh(b));
      g.userData.update = t => boats.forEach((bt, i) => { bt.position.y = YW + .02 + Math.sin(t * 1.8 + i * 1.3) * .006; bt.rotation.z = Math.sin(t * 1.4 + i) * .025; });
      return g;
    }

    // ===================== Vecindad (3) =====================
    // Una vecindad que ocupa todo el triángulo (pedido del usuario): edificios de dos pisos en triángulo alrededor
    // del patio largo, con el pasillo de arriba y su barandal, puertas de colores numeradas, macetas; en el patio
    // los lavaderos, tendederos cruzados con ropa, niños jugando y señoras platicando; el zaguán da a la calle.
    function vecindad3(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7310);
      const outer = outer3(nb);
      floorBlend(g, T3, outer, 7310);
      const busy = [];
      const P = [[-.42, -.28], [2.05, .9], [-.42, 2.05]]; // esquinas del triángulo de edificios
      const exits = streetExits(nb);
      // el patio: piso de cemento
      b.shape('cyl12', V(CX3 + .05, T - .001, CZ3 + .05), V(.75, .012, .75), C('#d8d0c0'));
      // los tres cuerpos de dos pisos, con el pasillo hacia el patio
      const WALLV = ['#e8c9a0', '#d98f6f', '#a6c9d8', '#f2dfb8', '#b9d4a6'];
      let door = 1;
      for (let i = 0; i < 3; i++) {
        const [x0, z0] = P[i], [x1, z1] = P[(i + 1) % 3], L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L;
        let nx = -uz, nz = ux; const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; if ((CX3 - mx) * nx + (CZ3 - mz) * nz < 0) { nx = -nx; nz = -nz; } // n: hacia el patio
        const D = .26, H = .3, rot = Math.atan2(nx, nz), ang = Math.atan2(ux, uz);
        for (let t = .2; t < L - .2; t += .32) {
          const x = x0 + ux * (t + .16) - nx * D / 2, z = z0 + uz * (t + .16) - nz * D / 2, col = WALLV[(i * 2 + Math.round(t * 3)) % WALLV.length];
          if (!inT3(x, z, .02)) continue;
          b.shape('box', V(x, T, z), V(.3, H, D), C(col), { rot: E(0, rot, 0) });
          b.shape('box', V(x, T + H, z), V(.31, .015, D + .01), C(col).multiplyScalar(.85), { rot: E(0, rot, 0) });
          if (r() < .5) b.shape('cyl12', V(x - nx * .05, T + H + .015, z - nz * .05), V(.025, .04, .025), C(r() < .6 ? '#2a2a2a' : '#e8e2d6'));
          // dos puertas abajo y dos arriba, con ventanita
          for (const [u, y] of [[-.07, 0], [.07, 0], [-.07, .15], [.07, .15]]) { const px = x + ux * u + nx * (D / 2 + .002), pz = z + uz * u + nz * (D / 2 + .002); b.shape('box', V(px, T + y + .005, pz), V(.045, .09, .004), C(['#6b4226', '#2f6fb0', '#3a7a5a', '#a0302a'][door++ % 4]), { rot: E(0, rot, 0) }); }
          busy.push({ x, z, r: .17 });
        }
        // el pasillo de arriba con su barandal y macetas
        const ex = .24;
        strip(b, x0 + ux * .25 + nx * ex * .3, z0 + uz * .25 + nz * ex * .3, x1 - ux * .25 + nx * ex * .3, z1 - uz * .25 + nz * ex * .3, .1, '#c9bca4', T + .15, .015);
        strip(b, x0 + ux * .25 + nx * (ex * .3 + .05), z0 + uz * .25 + nz * (ex * .3 + .05), x1 - ux * .25 + nx * (ex * .3 + .05), z1 - uz * .25 + nz * (ex * .3 + .05), .006, '#3a3a3a', T + .2, .004);
        for (let t = .35; t < L - .3; t += .2) { const x = x0 + ux * t + nx * (ex * .3 + .04), z = z0 + uz * t + nz * (ex * .3 + .04); b.shape('cyl6', V(x, T + .165, z), V(.012, .02, .012), C('#b8643a')); b.shape('oct1', V(x, T + .2, z), V(.02, .02, .02), C(['#4f8a3a', '#e8417a', '#f2c230'][Math.floor(r() * 3)])); }
      }
      // el zaguán: portón hacia la primera calle vecina (o al sur)
      const zg = exits[0] || edgeOf(0, 1, 1);
      { const a = Math.atan2(zg.z - CZ3, zg.x - CX3), x = CX3 + Math.cos(a) * .95, z = CZ3 + Math.sin(a) * .95; b.shape('box', V(x, T, z), V(.18, .22, .04), C('#6b4226'), { rot: E(0, Math.PI / 2 - a, 0) }); b.shape('box', V(x, T + .22, z), V(.24, .04, .06), C('#e8c9a0'), { rot: E(0, Math.PI / 2 - a, 0) }); street(b, x + Math.cos(a) * .03, z + Math.sin(a) * .03, zg.x, zg.z, .16); }
      for (const e of exits.slice(1)) street(b, CX3 + (e.x - CX3) * .55, CZ3 + (e.z - CZ3) * .55, e.x, e.z, .16);
      // los lavaderos en fila, con señoras lavando
      for (let i = 0; i < 4; i++) { const x = CX3 - .35 + i * .14, z = CZ3 - .35; b.shape('box', V(x, T, z), V(.11, .07, .08), C('#bdb5a8')); b.shape('box', V(x, T + .06, z + .01), V(.08, .012, .05), C('#8fc8e0')); person(b, x, z + .08, i); }
      // los tendederos cruzando el patio con ropa de colores
      for (const [x0, z0, x1, z1] of [[-.1, .4, 1.4, 1.0], [-.1, 1.5, 1.3, .55], [.2, .2, .2, 1.65]]) {
        bar(b, V(x0, T + .26, z0), V(x1, T + .26, z1), .003, '#e8e2d6');
        const n = 8; for (let k = 1; k < n; k++) { const t = k / n; b.shape('box', V(x0 + (x1 - x0) * t, T + .22, z0 + (z1 - z0) * t), V(.035, .05, .006), C(['#e84a8a', '#2fa3d9', '#f2c230', '#fbf6ec', '#4caf50', '#f07a3a'][(k * 3 + Math.round(x0 * 7)) % 6]), { rot: E(0, -Math.atan2(z1 - z0, x1 - x0), 0) }); }
      }
      // niños jugando (una pelota) y vecinos platicando
      for (let i = 0; i < 8; i++) person(b, CX3 - .3 + r() * .7, CZ3 - .1 + r() * .6, i + 2, -.012);
      b.shape('oct1', V(CX3 + .2, T + .015, CZ3 + .3), V(.015, .015, .015), C('#e84a3a'));
      // afuera, en lo que sobra: lo de cada orilla
      barrio(b, T3, busy, r, outer, { n: 1, inset: .7 });
      g.add(mesh(b));
      return g;
    }

    // ===================== Avenida con jacarandas (3) =====================
    // La avenida ancha de dos sentidos con camellón de jacarandas cruza el triángulo entre dos salidas (sus
    // vecinas avenida o glorieta; si no hay, de noroeste a sur), con coches; los edificios altos van ALINEADOS a los
    // dos lados, detrás de la banqueta y nunca sobre la avenida (corrección del usuario).
    function avenida3(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7320);
      const outer = outer3(nb);
      floorBlend(g, T3, outer, 7320);
      const busy = [];
      let exits = streetExits(nb).slice(0, 2);
      const defs = [edgeOf(0, 0, 3), edgeOf(1, 0, 1)];
      for (const d of defs) if (exits.length < 2 && !exits.includes(d)) exits.push(d);
      const W = .48, segs = exits.map(e => [CX3, CZ3, e.x, e.z]);
      // la vuelta en medio (donde se unen los dos tramos)
      b.shape('cyl12', V(CX3, T + .001, CZ3), V(W / 2 + .08, .012, W / 2 + .08), C('#e6e0d2')); b.shape('cyl12', V(CX3, T + .003, CZ3), V(W / 2, .012, W / 2), C('#8f8a80'));
      avenueSegs(b, r, busy, segs, W);
      barrio(b, T3, busy, r, outer, { n: 2, inset: .78, h: [.16, .28], fade: true });
      g.add(mesh(b));
      return g;
    }

    // ===================== Glorieta (3) =====================
    // La glorieta en medio del triángulo (fuente, jacarandas y coches dando la vuelta) y las avenidas que salen hacia
    // sus vecinas avenida (o tres, si no hay), con los edificios alineados atrás de la banqueta, nunca sobre la avenida.
    function glorieta3(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7330);
      const outer = outer3(nb);
      floorBlend(g, T3, outer, 7330);
      const busy = [{ x: CX3, z: CZ3, r: .62 }];
      let exits = streetExits(nb);
      if (exits.length < 2) exits = [edgeOf(0, 0, 4), edgeOf(1, 0, 0), edgeOf(0, 1, 2)];
      const W = .4, R = .55;
      const segs = exits.map(e => { const a = Math.atan2(e.z - CZ3, e.x - CX3); return [CX3 + Math.cos(a) * R, CZ3 + Math.sin(a) * R, e.x, e.z]; });
      avenueSegs(b, r, busy, segs, W);
      // la glorieta: banqueta, arroyo con coches, y la isleta con pasto, fuente y jacarandas
      b.shape('cyl12', V(CX3, T + .001, CZ3), V(R + .08, .012, R + .08), C('#e6e0d2'));
      b.shape('cyl12', V(CX3, T + .003, CZ3), V(R, .012, R), C('#8f8a80'));
      b.shape('cyl12', V(CX3, T + .006, CZ3), V(.33, .02, .33), C('#8fbf6a'));
      b.shape('cyl12', V(CX3, T + .02, CZ3), V(.17, .04, .17), C('#d8d0c0')); b.shape('cyl12', V(CX3, T + .03, CZ3), V(.14, .04, .14), C('#6fc3e0'));
      b.shape('cyl6', V(CX3, T + .05, CZ3), V(.03, .14, .03), C('#d8d0c0')); b.shape('cone8', V(CX3, T + .19, CZ3), V(.04, .1, .04), C('#bfe6f2'));
      for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + .3; jacaranda(b, CX3 + Math.cos(a) * .25, CZ3 + Math.sin(a) * .25, .85, r); }
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + .5; carA(b, CX3 + Math.cos(a) * .44, CZ3 + Math.sin(a) * .44, a + Math.PI / 2, ['#f4a6c0', '#fbf6ec', '#3b6e8f', '#c8352e', '#f2c230', '#6aa86a'][i]); }
      barrio(b, T3, busy, r, outer, { n: 2, inset: .78, h: [.16, .28], fade: true });
      g.add(mesh(b));
      return g;
    }

    // ===================== Mercado de flores (3) =====================
    // Todo el terreno es mercado (pedido del usuario): hileras de puestos con lona y cubetas de flores de colores
    // en pasillos, montones de cempasúchil y nochebuena, gladiolas altas, compradores; en la orilla del canal
    // (sus tramos de agua, noroeste y norte) un muelle por orilla con chalupas cargadas de flores.
    function flores3(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7340);
      const own = (q, rr, k) => k === 3 || k === 4 ? 'water' : 'grass';
      const outer = (q, rr, k) => { const v = nb?.(q + DIRS[k][0], rr + DIRS[k][1], (k + 3) % 6); return v === 'street' ? 'grass' : v || own(q, rr, k); };
      const WET = T3EDGES.filter(e => outer(e.q, e.rr, e.k) === 'water');
      const wet = (x, z, m = 0) => WET.some(e => Math.hypot(x - e.x, z - e.z) < .55 + m);
      floorBlend(g, T3, outer, 7340, byMid((x, z) => wet(x, z) ? 'water' : 'grass'));
      const busy = [], YW = T * .4, FL = ['#e84a8a', '#f2c230', '#f07a3a', '#fbf6ec', '#c8352e', '#9b59b6', '#f4a6c0'], LONA = ['#e84a8a', '#2fa3d9', '#f2c230', '#4caf50'];
      for (let x = -1.2; x < 2.8; x += .2) for (let z = -1.2; z < 3; z += .2) if (wet(x, z, .05)) busy.push({ x, z, r: .1 });
      // los muelles con sus chalupas de flores
      for (const e of WET) {
        const c = hexW(e.q, e.rr), ux = (e.x - c.x) / .866, uz = (e.z - c.z) / .866, a = Math.atan2(ux, uz);
        strip(b, e.x - ux * .45, e.z - uz * .45, e.x - ux * .05, e.z - uz * .05, .1, '#b08a5e', T + .005, .015);
        const bx = e.x - ux * .15 + uz * .14, bz = e.z - uz * .15 - ux * .14;
        b.shape('box', V(bx, YW - .005, bz), V(.08, .03, .22), C('#3a7d5a'), { rot: E(0, a, 0) });
        for (let i = 0; i < 6; i++) b.shape('oct1', V(bx + (r() - .5) * .05, YW + .03, bz + (r() - .5) * .14), V(.022, .018, .022), C(FL[i % FL.length]));
        person(b, bx, bz, 2, YW - T + .01);
      }
      // las hileras de puestos, alineadas, con pasillos entre ellas
      const ang = .52, ca = Math.cos(ang), sa = Math.sin(ang);
      for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) {
        const u = i * .24, v = j * .34, x = CX3 + u * ca - v * sa, z = CZ3 + u * sa + v * ca;
        if (!inT3(x, z, .14) || hits(busy, x, z, -.02)) continue;
        const rot = -ang;
        b.shape('box', V(x, T, z), V(.2, .05, .13), C('#8a6a4a'), { rot: E(0, rot, 0) });
        // las flores: un bulto de color por cubeta (sin la cubeta: cuesta triángulos y no se ve)
        for (let k = 0; k < 2; k++) { const ox = (k - .5) * .08, px = x + ox * ca, pz = z + ox * sa; b.shape('ico0', V(px, T + .07, pz), V(.045, .03, .04), C(FL[Math.floor(r() * FL.length)])); }
        if (r() < .25) b.shape('box', V(x, T + .05, z + .05), V(.08, .1, .01), C('#4f8a3a'), { rot: E(0, rot, 0) });
        b.shape('box', V(x, T + .17, z), V(.23, .008, .17), C(LONA[(i + j + 8) % 4]), { rot: E(0, rot, .08) });
        for (const dx of [-.1, .1]) b.shape('box', V(x + dx * ca, T, z + dx * sa), V(.006, .17, .006), C('#d0d4d8'));
        busy.push({ x, z, r: .12 });
      }
      // montones de cempasúchil y nochebuena en el piso, en los pasillos
      for (let k = 0; k < 10; k++) { const x = CX3 + (r() - .5) * 2.6, z = CZ3 + (r() - .5) * 2.6; if (!inT3(x, z, .12) || hits(busy, x, z, -.04)) continue; const col = r() < .6 ? ['#f29a1e', '#f7b52a'] : ['#c8202a', '#3f7a3a']; for (let i = 0; i < 5; i++) b.shape('oct1', V(x + (r() - .5) * .08, T + .02 + (i % 2) * .02, z + (r() - .5) * .08), V(.03, .022, .03), C(col[i % 2])); busy.push({ x, z, r: .06 }); }
      // compradores por los pasillos
      for (let i = 0; i < 26; i++) { const x = CX3 + (r() - .5) * 2.8, z = CZ3 + (r() - .5) * 2.8; if (!inT3(x, z, .1) || wet(x, z) || hits(busy, x, z, -.06)) continue; person(b, x, z, i); }
      g.add(mesh(b));
      return g;
    }

    // ===================== Metro y paradero (3) =====================
    // Las vías del metro a cielo abierto cruzan el triángulo entre bardas, con el tren naranja; la boca con su
    // techo naranja junto a la calle, el paradero con los micros verdes, puestos y gente; los edificios alineados
    // a lo largo de la calle (sin amontonarse en la orilla: lo de afuera se desvanece).
    function metro3(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7360);
      const outer = outer3(nb);
      floorBlend(g, T3, outer, 7360);
      const busy = [];
      // las vías: de la orilla noroeste a la noreste, un poco hacia adentro de la muesca
      const [ax, az, bx2, bz2] = [-.72, -.3, 2.2, .56], ta = Math.atan2(bz2 - az, bx2 - ax), tl = Math.hypot(bx2 - ax, bz2 - az), tux = (bx2 - ax) / tl, tuz = (bz2 - az) / tl;
      strip(b, ax, az, bx2, bz2, .26, '#9a9284', T - .001);
      for (const o of [-.045, .045]) strip(b, ax - tuz * o, az + tux * o, bx2 - tuz * o, bz2 + tux * o, .01, '#5a5650', T + .012, .008);
      for (const o of [-.14, .14]) strip(b, ax - tuz * o, az + tux * o, bx2 - tuz * o, bz2 + tux * o, .012, '#d9d2c4', T, .05);
      busyLine(busy, ax, az, bx2, bz2, .2);
      const train = new Builder();
      for (let i = 0; i < 3; i++) { const u = (i - 1) * .3; train.shape('box', V(u, .016, 0), V(.28, .09, .09), C(METRO)); train.shape('box', V(u, .056, 0), V(.27, .03, .092), C('#3a4650')); train.shape('box', V(u, .105, 0), V(.26, .012, .08), C('#f3eee2')); }
      const tm = mesh(train); tm.position.set(0, T, 0); tm.rotation.y = -ta; g.add(tm);
      // la calle hacia sus vecinas (o del suroeste al sureste), con la boca y el paradero
      let exits = streetExits(nb); if (!exits.length) exits = [edgeOf(0, 1, 2), edgeOf(1, 0, 0)];
      for (const e of exits) { street(b, CX3, CZ3 + .1, e.x, e.z, .24); busyLine(busy, CX3, CZ3 + .1, e.x, e.z, .2); }
      b.shape('cyl12', V(CX3, T + .002, CZ3 + .1), V(.2, .012, .2), C('#9a8f80'));
      // la boca del metro, entre la calle y las vías
      const mx = CX3 + .05, mz = CZ3 - .35;
      b.shape('box', V(mx, T - .003, mz), V(.42, .02, .3), C('#e9a46a'), { rot: E(0, -ta, 0) });
      b.shape('box', V(mx, T - .001, mz), V(.24, .02, .16), C('#2a2622'), { rot: E(0, -ta, 0) });
      for (let i = 0; i < 5; i++) b.shape('box', V(mx + tux * (i * .03 - .06), T + .001, mz + tuz * (i * .03 - .06)), V(.025, .02, .14), C('#9a948a'), { rot: E(0, -ta, 0) });
      b.shape('box', V(mx, T + .17, mz), V(.34, .016, .24), C(METRO), { rot: E(0, -ta, .08) });
      for (const sx2 of [-1, 1]) for (const sz2 of [-1, 1]) b.shape('cyl6', V(mx + tux * sx2 * .14 - tuz * sz2 * .1, T, mz + tuz * sx2 * .14 + tux * sz2 * .1), V(.006, .17, .006), C('#5a5a5a'));
      metroSign(b, mx + tux * .25, T, mz + tuz * .25, Math.atan2(tuz, -tux) + Math.PI / 2, .42);
      busy.push({ x: mx, z: mz, r: .25 });
      // el paradero: micros verdes formados en la calle y gente esperando
      const e0 = exits[0], ea = Math.atan2(e0.z - CZ3, e0.x - CX3);
      for (let i = 0; i < 3; i++) { const d = .45 + i * .26, x = CX3 + Math.cos(ea) * d + Math.sin(ea) * .05, z = CZ3 + .1 + Math.sin(ea) * d - Math.cos(ea) * .05, rr = Math.PI / 2 - ea; b.shape('box', V(x, T + .02, z), V(.09, .08, .21), C('#4caf6a'), { rot: E(0, rr, 0) }); b.shape('box', V(x, T + .065, z), V(.092, .022, .2), C('#cfe6ee'), { rot: E(0, rr, 0) }); b.shape('box', V(x, T + .02, z), V(.092, .015, .212), C('#fbf6ec'), { rot: E(0, rr, 0) }); }
      for (let i = 0; i < 14; i++) { const x = CX3 + (r() - .5) * .9, z = CZ3 + (r() - .5) * .7; if (hits(busy, x, z, -.12)) continue; person(b, x, z, i); }
      for (let i = 0; i < 3; i++) { const x = CX3 - .35 + i * .12, z = CZ3 + .38; stall(b, x, z, 0, ['#e84a8a', '#2fa3d9', '#f2c230'][i]); busy.push({ x, z, r: .08 }); }
      // edificios alineados a lo largo de la calle, sin llegar a la orilla
      for (const e of exits) lineHouses(b, r, busy, CX3 + (e.x - CX3) * .3, CZ3 + .1 + (e.z - CZ3 - .1) * .3, CX3 + (e.x - CX3) * .85, CZ3 + .1 + (e.z - CZ3 - .1) * .85, .3, { two: false, h: [.18, .32], gable: 0, tinaco: .5 });
      barrio(b, T3, busy, r, outer, { n: 2, inset: .78, h: [.16, .26], fade: true });
      g.add(mesh(b));
      g.userData.update = t => { const u = ((t * .12) % 1) * (tl + 1.2) - .6; tm.position.set(ax + tux * u, T, az + tuz * u); tm.visible = u > .1 && u < tl - .1; };
      return g;
    }

    // ===================== Torre Latinoamericana (7, a mano) =====================
    // La torre manda: el rascacielos de cristal azul en sus escalonamientos, con las franjas de las ventanas, las
    // esquinas oscuras, el mirador con gente arriba y la antena; al pie su plaza. Alrededor el Centro: Eje Central
    // de norte a sur con coches, la calle de Madero peatonal y llena de gente, la Casa de los Azulejos, y cuadras
    // de tezontle y cantera de dos y tres pisos, bajitas, para que la torre se vea sola.
    function torre7(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7400);
      const outer = outerOf(nb, (q, rr, k) => ['town', 'town', 'grass', 'town', 'town', 'grass'][k]);
      floorBlend(g, FLOWER7, outer, 7400, 'town');
      const busy = [];
      const EX = .95, MZ = .75, TX = -.15, TZ = -.4;
      // Eje Central con sus coches y Madero peatonal de cantera
      const ej = calle(b, busy, EX, -2.7, EX, 2.7, .36);
      for (let z = -2.4; z < 2.5; z += .22) if (inF(EX, z, .1) && Math.abs(z - MZ) > .25) b.shape('box', V(EX, T + .005, z), V(.012, .002, .08), C('#f2efe6'));
      [[-1.9, 1], [-1.2, -1], [-.5, 1], [.2, -1], [1.4, 1], [1.9, -1]].forEach(([z, s], i) => { if (inF(EX, z, .15)) carA(b, EX + s * .09, z, Math.PI / 2, ['#f4a6c0', '#fbf6ec', '#3b6e8f', '#c8352e', '#f4a6c0', '#5a5a5a'][i]); });
      for (let x = -2.5; x < EX - .2; x += .2) if (inF(x, MZ, .12)) { b.shape('box', V(x + .1, T - .002, MZ), V(.21, .014, .32), C('#d9c8a8')); busy.push({ x: x + .1, z: MZ, r: .18 }); }
      for (let i = 0; i < 34; i++) { const x = -2.2 + r() * (EX + 2.0), z = MZ + (r() - .5) * .26; if (inF(x, z, .1)) person(b, x, z, i); }
      for (let x = -1.9; x < EX - .3; x += .45) if (inF(x, MZ, .15)) for (const s of [-1, 1]) { b.shape('cyl6', V(x, T, MZ + s * .15), V(.006, .2, .006), C('#3a3a46')); b.shape('oct1', V(x, T + .2, MZ + s * .15), V(.016, .016, .016), C('#fff1b8')); }
      // la plaza al pie y la torre
      b.shape('box', V(TX, T - .002, TZ), V(.85, .014, .85), C('#cfc8bc'));
      b.shape('box', V(TX, T, TZ), V(.5, .1, .5), C('#9aa8b2'));
      const SEC = [[.4, 1.15], [.33, 1.5], [.26, 1.75], [.19, 1.92]];
      let y0 = T + .1;
      SEC.forEach(([w, top], s) => {
        const h = T + top - y0;
        b.shape('box', V(TX, y0, TZ), V(w, h, w), C(s % 2 ? '#7f9fb5' : '#7397b0'));
        for (let y = .04; y < h - .02; y += .055) b.shape('box', V(TX, y0 + y, TZ), V(w + .006, .014, w + .006), C('#b8d0de'));
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.shape('box', V(TX + sx * w / 2, y0, TZ + sz * w / 2), V(.03, h, .03), C('#56707f'));
        b.shape('box', V(TX, y0 + h, TZ), V(w + .03, .02, w + .03), C('#d9d4cc'));
        y0 += h + .02;
      });
      // el mirador: barandal y gente arriba, y la antena
      for (let i = 0; i < 6; i++) person(b, TX - .07 + (i % 3) * .07, TZ - .05 + Math.floor(i / 3) * .1, i, y0 - T);
      b.shape('cyl6', V(TX, y0, TZ), V(.012, .32, .012), C('#d9d4cc')); b.shape('oct1', V(TX, y0 + .33, TZ), V(.014, .014, .014), C('#e84a3a'));
      for (let i = 0; i < 10; i++) person(b, TX - .38 + r() * .76, TZ + .3 + r() * .1, i + 2);
      busy.push({ x: TX, z: TZ, r: .5 });
      // la Casa de los Azulejos, del lado norte de Madero
      const AX = -1.1, AZ = MZ - .38;
      b.shape('box', V(AX, T, AZ), V(.62, .3, .3), C('#3b6ea8'));
      for (let k = 0; k < 8; k++) b.shape('box', V(AX, T + .03 + k * .034, AZ), V(.625, .006, .305), C('#f3eee2'));
      b.shape('box', V(AX, T + .3, AZ), V(.66, .03, .34), C('#d9c8a8'));
      for (let i = 0; i < 5; i++) { b.shape('box', V(AX - .24 + i * .12, T + .02, AZ + .152), V(.05, .1, .006), C('#d9c8a8')); b.shape('box', V(AX - .24 + i * .12, T + .17, AZ + .155), V(.07, .008, .02), C('#3a3a3a')); }
      busy.push({ x: AX, z: AZ, r: .36 });
      // las cuadras del Centro: tezontle y cantera, alineadas a las calles, con sus ventanas
      const COLS = ['#a04a38', '#d9c8a8', '#e8d2a0', '#b85a44', '#e2d6c0', '#c86a50'];
      for (let gx = -2.45; gx <= 2.45; gx += .3) for (let gz = -2.55; gz <= 2.55; gz += .3) {
        const x = gx + (r() - .5) * .03, z = gz + (r() - .5) * .03;
        if (!inF(x, z, .1) || hits(busy, x, z, .02) || Math.abs(x - EX) < .3 || r() < .12) continue;
        const h = .12 + Math.floor(r() * 3) * .05, w = .23, d = .23, col = COLS[Math.floor(r() * COLS.length)];
        b.shape('box', V(x, T, z), V(w, h, d), C(col));
        for (let f = 0; f < h / .055 - 1; f++) { b.shape('box', V(x, T + .035 + f * .055, z), V(w * .72, .022, d + .004), C('#4a3a32')); b.shape('box', V(x, T + .035 + f * .055, z), V(w + .004, .022, d * .72), C('#4a3a32')); }
        b.shape('box', V(x, T + h, z), V(w + .015, .014, d + .015), C('#d9c8a8'));
        if (r() < .3) b.shape('cyl12', V(x + .05, T + h + .014, z - .05), V(.02, .03, .02), C(r() < .6 ? '#2a2a2a' : '#e8e2d6'));
        busy.push({ x, z, r: .12 });
      }
      g.add(mesh(b));
      return g;
    }

    // ===================== Calle de barrio (3, a mano) =====================
    // La calle manda: el cruce en medio y sus calles hacia las vecinas de calle (si no hay, tres que salen a las
    // orillas), con banqueta, rayas, faroles, el taxi rosa, el puesto de tacos humeando, la tiendita de la esquina
    // con su toldo y papel picado cruzando; casas de dos pisos con balcón y tinaco a los dos lados, sin llegar a la
    // orilla (las de la orilla, separadas).
    const armsOf = nb => { const ex = streetExits(nb); if (ex.length >= 2) return ex; const D = [edgeOf(0, 0, 3), edgeOf(1, 0, 0), edgeOf(0, 1, 1)]; return [...ex, ...D.filter(d => !ex.some(e => Math.hypot(e.x - d.x, e.z - d.z) < .9))].slice(0, 3); };
    function calle3(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7410);
      const outer = outer3(nb);
      floorBlend(g, T3, outer, 7410);
      const busy = [], arms = armsOf(nb);
      b.shape('cyl12', V(CX3, T + .001, CZ3), V(.24, .012, .24), C('#8f8a80'));
      for (const e of arms) {
        street(b, CX3, CZ3, e.x, e.z, .24); busyLine(busy, CX3, CZ3, e.x, e.z, .2);
        const L = Math.hypot(e.x - CX3, e.z - CZ3), ux = (e.x - CX3) / L, uz = (e.z - CZ3) / L, nx = -uz, nz = ux;
        for (let t = .28; t < L - .05; t += .16) b.shape('box', V(CX3 + ux * t, T + .006, CZ3 + uz * t), V(.07, .002, .012), C('#f2efe6'), { rot: E(0, -Math.atan2(uz, ux), 0) });
        for (let t = .35; t < L - .1; t += .42) for (const s of [-1, 1]) { const x = CX3 + ux * t + nx * s * .19, z = CZ3 + uz * t + nz * s * .19; b.shape('cyl6', V(x, T, z), V(.006, .19, .006), C('#3a3a46')); b.shape('oct1', V(x, T + .19, z), V(.016, .016, .016), C('#fff1b8')); }
        lineHouses(b, r, busy, CX3 + ux * .34, CZ3 + uz * .34, CX3 + ux * (L - .12), CZ3 + uz * (L - .12), .32, { h: [.2, .3] });
        for (let i = 0; i < 3; i++) { const t = .4 + r() * (L - .5), s = r() < .5 ? -1 : 1; person(b, CX3 + ux * t + nx * s * .16, CZ3 + uz * t + nz * s * .16, i); }
      }
      // el taxi, el puesto de tacos y la tiendita de la esquina
      { const e = arms[0], L = Math.hypot(e.x - CX3, e.z - CZ3), ux = (e.x - CX3) / L, uz = (e.z - CZ3) / L; carA(b, CX3 + ux * .5 - uz * .06, CZ3 + uz * .5 + ux * .06, Math.atan2(uz, ux), '#f4a6c0'); }
      const between = (i, d) => { const a = arms[i], c = arms[(i + 1) % arms.length], aa = Math.atan2(a.z - CZ3, a.x - CX3), ac = Math.atan2(c.z - CZ3, c.x - CX3); let m = (aa + ac) / 2; if (Math.abs(aa - ac) > Math.PI) m += Math.PI; return [CX3 + Math.cos(m) * d, CZ3 + Math.sin(m) * d]; };
      { const [x, z] = between(0, .3); stall(b, x, z, 0, '#f2c230'); b.shape('cyl12', V(x + .06, T, z), V(.03, .05, .03), C('#5a5a5a')); humo(b, r, x + .06, T + .06, z, 3); for (let i = 0; i < 3; i++) person(b, x + Math.cos(i * 2) * .1, z + Math.sin(i * 2) * .1, i + 3); busy.push({ x, z, r: .14 }); }
      if (arms.length > 2) { const [x, z] = between(1, .36); b.shape('box', V(x, T, z), V(.2, .2, .2), C('#f2dfb8')); b.shape('box', V(x, T + .11, z + .11), V(.22, .012, .08), C('#c8352e'), { rot: E(.4, 0, 0) }); b.shape('box', V(x, T + .2, z), V(.21, .015, .21), C('#d8c8a8')); person(b, x + .05, z + .16, 5); busy.push({ x, z, r: .14 }); }
      { const e = arms[arms.length - 1], f = .45, x0 = CX3 + (e.x - CX3) * f, z0 = CZ3 + (e.z - CZ3) * f, L = Math.hypot(e.x - CX3, e.z - CZ3), nx = -(e.z - CZ3) / L, nz = (e.x - CX3) / L; papelPicado(b, x0 - nx * .26, z0 - nz * .26, x0 + nx * .26, z0 + nz * .26, T + .3); }
      barrio(b, T3, busy, r, outer, { n: 2, inset: .78, h: [.14, .22], fade: true, gap: .07 });
      g.add(mesh(b));
      return g;
    }

    // ===================== Pulquería (3, a mano) =====================
    // La pulquería manda: la casona baja de esquina con su fachada pintada de colores (el mural de franjas, magueyes
    // y figuras), el letrero rojo grande, las puertas de vaivén y los barriles; afuera las mesas con jarros y los
    // parroquianos, un músico con guitarra; la calle pasa enfrente hacia las vecinas de calle; casas a los lados.
    function pulqueria3(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7420);
      const outer = outer3(nb);
      floorBlend(g, T3, outer, 7420);
      const busy = [], arms = armsOf(nb);
      // la calle de enfrente: del frente de la pulquería hacia cada salida
      const front = arms[0], fa = Math.atan2(front.z - CZ3, front.x - CX3), rot = Math.atan2(Math.cos(fa), Math.sin(fa));
      const PX = CX3 - Math.cos(fa) * .12, PZ = CZ3 - Math.sin(fa) * .12, F = (u, v) => [PX + Math.cos(fa) * v - Math.sin(fa) * u, PZ + Math.sin(fa) * v + Math.cos(fa) * u];
      const [sx, sz] = F(0, .5);
      b.shape('cyl12', V(sx, T + .001, sz), V(.2, .012, .2), C('#8f8a80'));
      for (const e of arms) { street(b, sx, sz, e.x, e.z, .22); busyLine(busy, sx, sz, e.x, e.z, .18); }
      // la casona
      const W = .92, D = .5, H = .34, Y = '#f2dba0';
      b.shape('box', V(PX, T, PZ), V(W, H, D), C(Y), { rot: E(0, rot, 0) });
      b.shape('box', V(PX, T + H, PZ), V(W + .03, .02, D + .03), C('#e2b860'), { rot: E(0, rot, 0) });
      const cols = ['#3a8f6a', '#e84a8a', '#2fa3d9', '#f07a3a', '#9b59b6', '#f2c230'];
      for (let i = 0; i < 9; i++) { const [x, z] = F(-.4 + i * .1, D / 2 + .003); b.shape('box', V(x, T + .05, z), V(.09, .14, .004), C(cols[i % 6]), { rot: E(0, rot, 0) }); if (i % 2 === 0) b.shape('cone4', V(x, T + .07, z + Math.cos(fa) * 0), V(.025, .08, .006), C('#5f8f5a'), { rot: E(0, rot, 0) }); else b.shape('oct1', V(x, T + .14, z), V(.022, .022, .006), C('#c68a5a'), { rot: E(0, rot, 0) }); }
      { const [x, z] = F(0, D / 2 + .006); b.shape('box', V(x, T + .23, z), V(.62, .08, .006), C('#c8352e'), { rot: E(0, rot, 0) }); for (let i = 0; i < 7; i++) { const [lx, lz] = F(-.24 + i * .08, D / 2 + .01); b.shape('box', V(lx, T + .245, lz), V(.045, .045, .004), C('#fbf6ec'), { rot: E(0, rot, 0) }); } }
      for (const s of [-1, 1]) { const [x, z] = F(s * .045, D / 2 + .02); b.shape('box', V(x, T + .02, z), V(.07, .1, .006), C('#8a5a3a'), { rot: E(0, rot + s * .5, 0) }); }
      for (let i = 0; i < 4; i++) { const [x, z] = F(.32 + (i % 2) * .07, D / 2 + .08 + Math.floor(i / 2) * .07); b.shape('cyl12', V(x, T, z), V(.03, .07, .03), C('#8a5a3a')); b.shape('cyl12', V(x, T + .02, z), V(.032, .006, .032), C('#4a4a4a')); }
      busy.push({ x: PX, z: PZ, r: .5 });
      // las mesas con jarros y los parroquianos, el músico
      for (const u of [-.32, -.08]) { const [x, z] = F(u, D / 2 + .2); b.shape('cyl12', V(x, T, z), V(.07, .06, .07), C('#a0703f')); for (let k = 0; k < 3; k++) { b.shape('cyl12', V(x - .03 + k * .03, T + .06, z), V(.01, .025, .01), C('#e8dcc4')); const a = k * 2.1; person(b, x + Math.cos(a) * .1, z + Math.sin(a) * .1, k + 1); } busy.push({ x, z, r: .14 }); }
      { const [x, z] = F(.15, D / 2 + .16); mariachi(b, x, z, rot, '#3a3a46', 0); }
      for (let i = 0; i < 6; i++) { const [x, z] = F(-.5 + r() * 1, D / 2 + .35 + r() * .2); if (!hits(busy, x, z, -.05)) person(b, x, z, i + 2); }
      // las casas de los lados y las de la orilla
      for (const e of arms) { const L = Math.hypot(e.x - sx, e.z - sz); if (L > .5) lineHouses(b, r, busy, sx + (e.x - sx) * .4, sz + (e.z - sz) * .4, sx + (e.x - sx) * .9, sz + (e.z - sz) * .9, .3, { h: [.18, .28] }); }
      barrio(b, T3, busy, r, outer, { n: 2, inset: .78, h: [.14, .22], fade: true, gap: .07 });
      g.add(mesh(b));
      return g;
    }

    // ===================== Jardín de barrio (3, a mano) =====================
    // El jardín manda: el prado redondo con su fuente de dos tazas al centro, los andadores de cantera que salen a
    // las calles vecinas (o a las orillas de pueblo), las jacarandas y fresnos en anillo con bancas debajo, faroles,
    // el organillero, el globero, el elotero con su carrito, niños con la pelota y las palomas.
    function jardin3(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7430);
      const outer = outer3(nb);
      floorBlend(g, T3, outer, 7430, 'grass');
      const busy = [];
      const PR = .95;
      b.shape('cyl12', V(CX3, T - .004, CZ3), V(PR, .014, PR), C('#8fbf6a'));
      // los andadores: un anillo y los rayos hacia las calles (o hacia las orillas de pueblo)
      b.shape('cyl12', V(CX3, T + .001, CZ3), V(.62, .012, .62), C('#e6dcc6')); b.shape('cyl12', V(CX3, T + .002, CZ3), V(.52, .012, .52), C('#8fbf6a'));
      let outs = streetExits(nb); if (!outs.length) outs = [edgeOf(0, 0, 4), edgeOf(1, 0, 1), edgeOf(0, 1, 2)].filter(Boolean);
      for (const e of outs) { strip(b, CX3, CZ3, e.x, e.z, .14, '#e6dcc6', T + .003); busyLine(busy, CX3, CZ3, e.x, e.z, .12); }
      // la fuente de dos tazas
      b.shape('cyl12', V(CX3, T, CZ3), V(.2, .05, .2), C('#c9c0b0')); b.shape('cyl12', V(CX3, T + .045, CZ3), V(.17, .008, .17), C('#6fc3e0'));
      b.shape('cyl6', V(CX3, T + .05, CZ3), V(.02, .12, .02), C('#c9c0b0')); b.shape('cyl12', V(CX3, T + .16, CZ3), V(.08, .025, .08), C('#c9c0b0')); b.shape('cyl12', V(CX3, T + .18, CZ3), V(.065, .006, .065), C('#6fc3e0'));
      b.shape('cone8', V(CX3, T + .18, CZ3), V(.015, .07, .015), C('#dff2f8'));
      busy.push({ x: CX3, z: CZ3, r: .25 });
      // el anillo de árboles con bancas y faroles
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * 6.283 + .13, x = CX3 + Math.cos(a) * .78, z = CZ3 + Math.sin(a) * .78;
        if (hits(busy, x, z, -.05)) continue;
        (i % 3 ? jacaranda : parkTree)(b, x, z, 1.25, r);
        const bx = CX3 + Math.cos(a + .26) * .66, bz = CZ3 + Math.sin(a + .26) * .66; b.shape('box', V(bx, T, bz), V(.1, .025, .03), C('#3a8f6a'), { rot: E(0, -a - .26 + Math.PI / 2, 0) });
        if (i % 4 === 0) { const lx = CX3 + Math.cos(a - .26) * .66, lz = CZ3 + Math.sin(a - .26) * .66; b.shape('cyl6', V(lx, T, lz), V(.006, .18, .006), C('#3a3a46')); b.shape('oct1', V(lx, T + .18, lz), V(.016, .016, .016), C('#fff1b8')); }
        busy.push({ x, z, r: .12 });
      }
      // el organillero, el globero, el elotero y los niños
      { const x = CX3 - .35, z = CZ3 + .18; b.shape('box', V(x, T, z), V(.06, .1, .05), C('#7a4a2a')); b.shape('box', V(x, T + .1, z), V(.065, .014, .055), C('#c8352e')); person(b, x + .06, z, 4); }
      globero(b, r, CX3 + .38, CZ3 - .2);
      { const x = CX3 + .3, z = CZ3 + .35; b.shape('box', V(x, T + .03, z), V(.1, .06, .07), C('#e8e2d6')); for (const s of [-1, 1]) b.shape('cyl12', V(x + s * .05, T + .02, z), V(.02, .005, .02), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); humo(b, r, x, T + .1, z, 2); person(b, x - .08, z, 1); }
      for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = .3 + r() * .25; person(b, CX3 + Math.cos(a) * d, CZ3 + Math.sin(a) * d, i, -.01); }
      b.shape('oct1', V(CX3 - .1, T + .015, CZ3 - .4), V(.016, .016, .016), C('#e84a3a'));
      for (let i = 0; i < 10; i++) b.shape('ico0', V(CX3 + (r() - .5) * .6, T + .016, CZ3 + .35 + r() * .15), V(.008, .006, .012), C('#8a8a92'));
      busy.push({ x: CX3, z: CZ3, r: PR });
      barrio(b, T3, busy, r, outer, { n: 2, inset: .8, h: [.14, .22], fade: true, gap: .07 });
      g.add(mesh(b));
      return g;
    }

    // ===================== Embarcadero de trajineras (3, a mano) =====================
    // El embarcadero manda: el muelle de ladrillo en medio con escalones al agua y su arco de colores con el
    // letrero; las trajineras amarradas en abanico alrededor (se mecen), una que sale con gente, la canoa que
    // vende flores y otra de elotes; en las orillas chinampas con ahuejotes, y lirios en el agua.
    function trajinera3(nb) {
      const g = new THREE.Group(), b = new Builder(), r = rnd(7440);
      const outer = outer3(nb);
      floorBlend(g, T3, outer, 7440, 'water');
      const YW = T * .4, busy = [], boats = [];
      // el muelle con escalones y el arco
      const mx = CX3, mz = CZ3 - .15;
      b.shape('box', V(mx, YW - .04, mz), V(.6, T - YW + .06, .42), C('#b8674a'));
      b.shape('box', V(mx, T + .02, mz), V(.6, .012, .42), C('#d9b48a'));
      for (let i = 0; i < 3; i++) b.shape('box', V(mx, YW + .04 - i * .025, mz + .23 + i * .05), V(.5, .02, .05), C('#c98a6a'));
      for (const s of [-1, 1]) b.shape('box', V(mx + s * .22, T + .03, mz + .14), V(.03, .3, .03), C('#e84a8a'));
      b.shape('box', V(mx, T + .3, mz + .14), V(.5, .08, .02), C('#f2c230'));
      for (let i = 0; i < 6; i++) b.shape('box', V(mx - .19 + i * .076, T + .31, mz + .151), V(.05, .05, .006), C(['#e84a8a', '#2fa3d9', '#4caf50', '#f07a3a'][i % 4]));
      for (let i = 0; i < 8; i++) person(b, mx - .22 + r() * .44, mz - .15 + r() * .25, i, .03);
      busy.push({ x: mx, z: mz, r: .4 });
      // las trajineras amarradas en abanico y las que navegan
      const addBoat = (x, z, a, sc) => { const t = trajinera(mesh); t.scale.setScalar(sc); t.position.set(x, YW + .02, z); t.rotation.y = a; g.add(t); boats.push(t); busy.push({ x, z, r: .2 }); };
      for (let i = 0; i < 5; i++) { const a = -.9 + i * .45 + Math.PI / 2, d = .62; addBoat(mx + Math.cos(a) * d, mz + Math.sin(a) * d, -a + Math.PI / 2, .45); }
      addBoat(CX3 + .75, CZ3 - .55, 1.1, .48); addBoat(CX3 - .7, CZ3 + 1.05, .3, .48);
      for (let i = 0; i < 5; i++) person(b, CX3 - .7 + (i % 3) * .05, CZ3 + 1.0 + (i % 2) * .08, i, YW - T + .06);
      // las canoas de flores y de elotes
      for (const [x, z, a, cs] of [[CX3 + .5, CZ3 + .75, .5, ['#e84a8a', '#f2c230', '#fbf6ec']], [CX3 - .55, CZ3 - .5, -.6, ['#f2e08a', '#6f9a3e', '#f2e08a']]]) { b.shape('box', V(x, YW, z), V(.06, .025, .24), C('#7a5a3a'), { rot: E(0, a, 0) }); for (let k = 0; k < 3; k++) b.shape('oct1', V(x + Math.sin(a) * (k - 1) * .06, YW + .03, z + Math.cos(a) * (k - 1) * .06), V(.03, .02, .03), C(cs[k])); person(b, x - Math.sin(a) * .1, z - Math.cos(a) * .1, 2, YW - T + .02); busy.push({ x, z, r: .15 }); }
      // chinampas con ahuejotes en las orillas, lirios
      for (let i = 0; i < 26; i++) { const x = -1 + r() * 3.5, z = -.9 + r() * 3.5; if (!inT3(x, z, .06) || inT3(x, z, .45) || hits(busy, x, z, .05)) continue; b.shape('box', V(x, YW - .02, z), V(.22, T - YW + .03, .14), C('#7fa85a'), { rot: E(0, r() * 3, 0) }); ahuejote(b, x, T, z, .9 + r() * .3, r); busy.push({ x, z, r: .16 }); }
      for (let i = 0; i < 30; i++) { const x = -1 + r() * 3.5, z = -.9 + r() * 3.5; if (!inT3(x, z, .08) || hits(busy, x, z)) continue; b.shape('cyl6', V(x, YW + .005, z), V(.025, .004, .025), C(i % 4 ? '#5f9a4a' : '#e8a0c8')); }
      g.add(mesh(b));
      g.userData.update = t => boats.forEach((m, i) => { m.position.y = YW + .02 + Math.sin(t * 2 + i) * .008; m.rotation.z = Math.sin(t * 1.6 + i) * .03; });
      return g;
    }

    return {
      castillo7: { name: 'Castillo de Chapultepec · 7', cells: FLOWER7, make: castillo7 },
      antropologia7: { name: 'Museo de Antropología · 7', cells: FLOWER7, make: antropologia7 },
      basilica7: { name: 'Basílica de Guadalupe · 7', cells: FLOWER7, make: basilica7 },
      xochimilco7: { name: 'Embarcadero de Xochimilco · 7', cells: FLOWER7, make: xochimilco7 },
      hemiciclo7: { name: 'Hemiciclo a Juárez · 7', cells: FLOWER7, make: hemiciclo7 },
      revolucion7: { name: 'Monumento a la Revolución · 7', cells: FLOWER7, make: revolucion7 },
      lago7: { name: 'Lago de Chapultepec · 7', cells: FLOWER7, make: lago7 },
      casaazul7: { name: 'Casa Azul · 7', cells: FLOWER7, make: casaazul7 },
      coyotes7: { name: 'Fuente de los Coyotes · 7', cells: FLOWER7, make: coyotes7 },
      garibaldi7: { name: 'Plaza Garibaldi · 7', cells: FLOWER7, make: garibaldi7 },
      cu7: { name: 'Biblioteca Central (CU) · 7', cells: FLOWER7, make: cu7 },
      estadio7: { name: 'Estadio · 7', cells: FLOWER7, make: estadio7 },
      cuicuilco7: { name: 'Cuicuilco · 7', cells: FLOWER7, make: cuicuilco7 },
      insurgentes7: { name: 'Metro Insurgentes · 7', cells: FLOWER7, make: insurgentes7 },
      arena7: { name: 'Arena México · 7', cells: FLOWER7, make: arena7 },
      morisco7: { name: 'Kiosko Morisco · 7', cells: FLOWER7, make: morisco7 },
      munecas7: { name: 'Isla de las Muñecas · 7', cells: FLOWER7, make: munecas7 },
      vecindad3: { name: 'Vecindad · 3', cells: T3, make: vecindad3 },
      avenida3: { name: 'Avenida · 3', cells: T3, make: avenida3 },
      glorieta3: { name: 'Glorieta · 3', cells: T3, make: glorieta3 },
      flores3: { name: 'Mercado de flores · 3', cells: T3, make: flores3 },
      metro3: { name: 'Metro y paradero · 3', cells: T3, make: metro3 },
      torre7: { name: 'Torre Latinoamericana · 7', cells: FLOWER7, make: torre7 },
      calle3: { name: 'Calle de barrio · 3', cells: T3, make: calle3 },
      pulqueria3: { name: 'Pulquería · 3', cells: T3, make: pulqueria3 },
      jardin3: { name: 'Jardín de barrio · 3', cells: T3, make: jardin3 },
      trajinera3: { name: 'Embarcadero de trajineras · 3', cells: T3, make: trajinera3 },
    };
  })();

  // ===================== el Zócalo =====================
  const Z7 = { outer: (q, r, k) => (q === -1 && r === 0) || (q === 1 && r === 0 && k === 1) || (q === 0 && r === 1 && k === 2) ? 'grass' : 'town', barrio: { n: 3, inset: .6 }, cells: [[0, 0], [1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]], cx: 0, cz: .05, P: .95, k: 1.5, templo: [1.75, -1.05], trees: [[-1.85, -.9], [-1.95, .95], [1.95, 1.05], [-.2, 2.3], [.6, 2.2], [-.55, -2.2], [1.9, .1]] };
  return {
    zocalo7: { name: 'Zócalo · 7', cells: Z7.cells, make: nb => zocaloOn(Z7, 860, nb) },
    tianguis3: { name: 'Tianguis · 3', cells: T3, make: tianguis3 },
    kiosko3: { name: 'Kiosko · 3', cells: T3, make: kiosko3 },
    mercado3: { name: 'Mercado · 3', cells: T3, make: mercado3 },
    angel7: { name: 'Ángel de la Independencia · 7', cells: FLOWER7, make: angel7 },
    bellas7: { name: 'Palacio de Bellas Artes · 7', cells: FLOWER7, make: bellas7 },
    templo7: { name: 'Templo Mayor · 7', cells: FLOWER7, make: templo7 },
    ...mano,
  };
}
