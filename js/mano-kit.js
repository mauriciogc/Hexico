// Herramientas para modelar a mano las piezas grandes (joyas de 7 y rincones de 3) de cualquier estado:
// árboles regados, filas de casas alineadas, calles, gente, puestos, mariachis, coches, pedregal, rincones de
// calle (salidas hacia las vecinas de calle) y avenidas. Reciben en K lo de grandesModels (grandes.js).
import * as THREE from '../vendor/three.module.min.js';
import { house, house2, foam, palm, bigLeaf, ceiba } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';

const MAYA_COL = ['#e8433a', '#2f6fb5', '#f2c230', '#3a9a6a', '#e84a8a', '#9b59b6', '#f07a3a']; // bordados del huipil
const SELVA_VERDES = ['#5f8f44', '#6a9a4a', '#567f3e', '#78a452'];
export const PACIFICO = ['#6ac0c8', '#4aa8c0', '#3a8ab0', '#2f78a4']; // el Pacífico, de la orilla a lo hondo
export const VOLC = ['#7a6e64', '#6a5f56', '#857a6e', '#5e544c']; // roca volcánica de las islas
const CASAS_MAR = ['#f2c230', '#e8846a', '#7fc4d4', '#f4b6c8', '#a6d8a0', '#c8b4e0', '#fbfaf6', '#e8433a', '#2fa3d9'];
const TEJA = '#b5553a', TEJA2 = '#a4482f';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
export const DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
export const FLOWER7 = [[0, 0], [1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
export const SQ3 = Math.sqrt(3);
// a dónde mira cada orilla: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste

export function manoKit(K) {
  const { T, strip, person, insideFoot, parkTree, jacaranda } = K;
  const inF = (x, z, m = 0) => insideFoot(FLOWER7, x, z, m);
  const hits = (busy, x, z, pad = 0) => busy.some(B => Math.hypot(x - B.x, z - B.z) < B.r + pad);
  // terreno de las orillas de dentro según dónde cae su punto medio (así las dos losetas que la comparten dicen lo mismo)
  const byMid = f => (q, rr, k) => { const x = 1.5 * q + .75 * DIRS[k][0], z = SQ3 * (rr + q / 2) + SQ3 / 2 * (DIRS[k][1] + DIRS[k][0] / 2); return f(x, z); };
  const outerOf = (nb, own) => (q, rr, k) => nb?.(q + DIRS[k][0], rr + DIRS[k][1], (k + 3) % 6) || own(q, rr, k);
  // árboles regados en lo que quede libre: rejilla con temblor, dentro de la huella y fuera de lo ocupado
  function grove(b, r, busy, { step = .26, keep = .7, m = .06, test = () => true, plant }) {
    for (let x = -2.5; x <= 2.5; x += step) for (let z = -2.6; z <= 2.6; z += step * .87) {
      const px = x + (Math.round(z / (step * .87)) & 1) * step / 2 + (r() - .5) * step * .7, pz = z + (r() - .5) * step * .6;
      if (r() > keep || !inF(px, pz, m) || !test(px, pz) || hits(busy, px, pz, .05)) continue;
      plant(px, pz);
    }
  }
  // ahuehuete: tronco grueso y copa oscura en bultos (los del bosque de Chapultepec)
  function ahuehuete(b, x, z, sc, r) {
    const o = b.role; b.role = 2 + ((Math.sin(x * 91.7 + z * 47.3) * 43758.5453) % 1 + 1) % 1 * .98;
    b.shape('trunk', V(x, T, z), V(.022 * sc, .12 * sc, .022 * sc), C('#5e4632'));
    const col = C(['#3f6b45', '#46744a', '#3a6342'][Math.floor(r() * 3)]);
    b.shape('oct1', V(x, T + .16 * sc, z), V(.085 * sc, .08 * sc, .085 * sc), col, { sway: .5 });
    b.shape('oct1', V(x + (r() - .5) * .05 * sc, T + .24 * sc, z + (r() - .5) * .05 * sc), V(.06 * sc, .06 * sc, .06 * sc), col.clone().multiplyScalar(1.1), { sway: .6 });
    b.role = o;
  }
  // puesto con su lona de color
  const stall = (b, x, z, a, col) => { b.shape('box', V(x, T, z), V(.1, .05, .07), C('#a0703f'), { rot: E(0, a, 0) }); for (const [dx, dz] of [[-.045, -.03], [.045, -.03], [-.045, .03], [.045, .03]]) b.shape('box', V(x + dx * Math.cos(a) + dz * Math.sin(a), T, z - dx * Math.sin(a) + dz * Math.cos(a)), V(.006, .11, .006), C('#d8d0c0')); b.shape('box', V(x, T + .11, z), V(.13, .01, .1), C(col), { rot: E(0, a, 0) }); };
  // globero: alguien con su ramo de globos
  const globero = (b, r, x, z) => { person(b, x, z, 4); for (let i = 0; i < 6; i++) { const bx = x + (r() - .5) * .07, bz = z + (r() - .5) * .07, by = T + .13 + r() * .05; bar(b, V(x, T + .05, z), V(bx, by, bz), .0015, '#fbf6ec'); b.shape('oct1', V(bx, by + .014, bz), V(.016, .02, .016), C(['#e84a8a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#8e5bb5'][i])); } };


  // ---------- herramientas del segundo grupo ----------
  const COYO = ['#e8b04a', '#c8553d', '#2f6fb0', '#f2dcb0', '#d98f6f', '#f4c6c6', '#a6c9d8', '#e8d07a', '#b9d4a6'];
  // fila de casas pegadas a lo largo de (x0, z0)→(x1, z1), con la fachada hacia (fx, fz): calles alineadas
  function rowHouses(b, r, busy, x0, z0, x1, z1, fx, fz, { d = .17, h = [.14, .24], cols = COYO, gable = .2, two = false, tinaco = 0 } = {}) {
    const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, rot = Math.atan2(fx, fz);
    for (let t = 0; t < L - .08;) {
      const w = .14 + r() * .09, m = t + w / 2, x = x0 + ux * m - fx * d / 2, z = z0 + uz * m - fz * d / 2;
      t += w + .008;
      if (!inF(x, z, .07) || hits(busy, x, z, .02)) continue;
      const hh = h[0] + r() * (h[1] - h[0]);
      if (two) house2(b, x, T, z, w, d, hh, cols[Math.floor(r() * cols.length)], rot, r); else house(b, x, T, z, w, d, hh, cols[Math.floor(r() * cols.length)], rot, r, r() < gable ? 'gable' : false);
      if (r() < tinaco) b.shape('cyl12', V(x - fx * d * .2, T + hh + .012, z - fz * d * .2), V(.022, .035, .022), C(r() < .6 ? '#2a2a2a' : '#e8e2d6'));
      busy.push({ x, z, r: .07 });
    }
  }
  // calle empedrada con banquetas
  const street = (b, x0, z0, x1, z1, w = .2) => { strip(b, x0, z0, x1, z1, w + .1, '#d8cfbf', T + .001); strip(b, x0, z0, x1, z1, w, '#9a8f80', T + .003); };
  const busyLine = (busy, x0, z0, x1, z1, rad) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / (rad * .8)); for (let i = 0; i <= n; i++) busy.push({ x: x0 + (x1 - x0) * i / n, z: z0 + (z1 - z0) * i / n, r: rad }); };
  // laurel de la India: copa redonda, tupida y oscura (los de los jardines de Coyoacán)
  function laurel(b, x, z, sc, r) { const o = b.role; b.role = 2.3; b.shape('trunk', V(x, T, z), V(.018 * sc, .08 * sc, .018 * sc), C('#6e5640')); b.shape('oct1', V(x, T + .15 * sc, z), V(.1 * sc, .085 * sc, .1 * sc), C(['#3f7a4a', '#47824f', '#3a7044'][Math.floor(r() * 3)]), { sway: .4 }); b.role = o; }
  // mariachi con su traje de charro, sombrero e instrumento
  function mariachi(b, x, z, rot, col = '#1f1f26', inst = 0) {
    b.shape('cyl6', V(x, T, z), V(.014, .05, .014), C(col));
    b.shape('box', V(x, T + .05, z), V(.03, .035, .02), C(col), { rot: E(0, rot, 0) });
    b.shape('oct1', V(x, T + .1, z), V(.012, .013, .012), C('#c68a5a'));
    b.shape('cyl12', V(x, T + .108, z), V(.034, .004, .034), C(col === '#f4f0e6' ? '#e8d39a' : '#2a2a2a'));
    b.shape('cone8', V(x, T + .11, z), V(.014, .022, .014), C(col === '#f4f0e6' ? '#e8d39a' : '#2a2a2a'));
    for (let i = 0; i < 3; i++) b.shape('ico0', V(x + .016 * Math.sin(rot), T + .02 + i * .012, z + .016 * Math.cos(rot)), V(.003, .003, .003), C('#e8c860'));
    const fx = Math.sin(rot) * .02, fz = Math.cos(rot) * .02;
    if (inst === 1) b.shape('ico1', V(x + fx, T + .055, z + fz), V(.028, .03, .014), C('#a0642a'), { rot: E(0, rot, .4) }); // guitarrón
    else if (inst === 2) b.shape('box', V(x + fx, T + .085, z + fz), V(.006, .006, .04), C('#c8b070'), { rot: E(0, rot, 0) }); // trompeta
    else b.shape('ico1', V(x + fx, T + .06, z + fz), V(.018, .02, .01), C('#c08a4a'), { rot: E(0, rot, .5) }); // guitarra o violín
  }
  // bandita de mariachis en semicírculo mirando a (fx, fz)
  const mariachiGroup = (b, r, x, z, n, col) => { const a0 = r() * 6.28; for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .5; mariachi(b, x + Math.sin(a) * .12, z + Math.cos(a) * .12, a + Math.PI, col, i % 3); } };
  // foquitos colgados de (x0, z0) a (x1, z1), con su comba
  const lights = (b, x0, z0, x1, z1, y = .32) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .09); for (let k = 0; k <= n; k++) { const t = k / n; b.shape('ico0', V(x0 + (x1 - x0) * t, T + y - Math.sin(t * Math.PI) * .06, z0 + (z1 - z0) * t), V(.009, .009, .009), C(['#fff3b0', '#ffd27a', '#ffb0b0'][k % 3])); } };


  // ---------- tercer grupo ----------
  const PEOPLE2 = ['#3b6e8f', '#c8352e', '#fbf6ec', '#f6d36b', '#7fb8e0', '#e98a5b', '#9b59b6'];
  // coche con su ángulo (los de car() van solo en dos direcciones)
  const carA = (b, x, z, a, col) => { b.shape('box', V(x, T + .004, z), V(.09, .03, .045), C(col), { rot: E(0, -a, 0) }); b.shape('box', V(x, T + .034, z), V(.05, .02, .04), C('#cfe0ea'), { rot: E(0, -a, 0) }); };
  // roca volcánica del pedregal
  const lava = (b, r, x, z, s = 1) => b.shape('ico0', V(x, T + .015, z), V((.05 + r() * .05) * s, (.03 + r() * .03) * s, (.05 + r() * .04) * s), C(['#4a4440', '#3d3835', '#57504a'][Math.floor(r() * 3)]), { rot: E(r(), r() * 3, r()) });
  // matas del pedregal: palo loco (copa amarilla), maguey, nopal chico
  function pedregalPlant(b, r, x, z) {
    const t = r();
    if (t < .35) { b.shape('trunk', V(x, T, z), V(.01, .07, .01), C('#7a6a4a')); b.shape('oct1', V(x, T + .09, z), V(.04, .03, .04), C(r() < .5 ? '#e8c640' : '#8fae4a'), { sway: .4 }); }
    else if (t < .65) for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; b.shape('cone4', V(x + Math.cos(a) * .015, T, z + Math.sin(a) * .015), V(.008, .07, .016), C('#7a9a6a'), { rot: E(Math.sin(a) * .5, a, Math.cos(a) * .5) }); }
    else { b.shape('oct1', V(x, T + .03, z), V(.018, .03, .008), C('#5f8f4a')); b.shape('oct1', V(x + .02, T + .06, z), V(.014, .024, .007), C('#6a9a50'), { rot: E(0, 0, .5) }); }
  }


  // ---------- rincones de calle de 3 (triángulo) ----------
  const T3 = [[0, 0], [1, 0], [0, 1]], CX3 = .5, CZ3 = .866;
  const inT3 = (x, z, m = 0) => insideFoot(T3, x, z, m);
  const hexW = (q, rr) => ({ x: 1.5 * q, z: SQ3 * (rr + q / 2) });
  // orillas de afuera del triángulo: celda, orilla, punto medio
  const T3EDGES = []; for (const [q, rr] of T3) DIRS.forEach(([dq, dr], k) => { if (T3.some(([a, c]) => a === q + dq && c === rr + dr)) return; const c = hexW(q, rr), o = hexW(dq, dr); T3EDGES.push({ q, rr, k, x: c.x + o.x / 2, z: c.z + o.z / 2 }); });
  const streetExits = nb => T3EDGES.filter(e => nb?.(e.q + DIRS[e.k][0], e.rr + DIRS[e.k][1], (e.k + 3) % 6) === 'street');
  const outer3 = (nb, own = 'town') => (q, rr, k) => { const v = nb?.(q + DIRS[k][0], rr + DIRS[k][1], (k + 3) % 6); return v === 'street' ? 'town' : v || own; };
  const edgeOf = (q, rr, k) => T3EDGES.find(e => e.q === q && e.rr === rr && e.k === k);
  // casas de dos pisos con balcón y tinaco a los dos lados de un tramo de calle
  const CALLE = ['#e8c9a0', '#d98f6f', '#f2dfb8', '#a6c9d8', '#e8a0a0', '#b9d4a6', '#f4c6c6', '#e8d07a'];
  function lineHouses(b, r, busy, x0, z0, x1, z1, off, opts = {}) {
    const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, nx = -uz, nz = ux;
    for (const s of [-1, 1]) rowHouses(b, r, busy, x0 + nx * s * off, z0 + nz * s * off, x1 + nx * s * off, z1 + nz * s * off, -nx * s, -nz * s, { two: true, h: [.18, .26], cols: CALLE, d: .19, tinaco: .6, ...opts });
  }


  // tramos de avenida (de (x0, z0) hacia afuera): camellón con jacarandas, coches y edificios alineados detrás de la banqueta
  function avenueSegs(b, r, busy, segs, W) {
    for (const [x0, z0, x1, z1] of segs) {
      const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, nx = -uz, nz = ux, a = Math.atan2(uz, ux);
      strip(b, x0, z0, x1, z1, W + .16, '#e6e0d2', T + .001); strip(b, x0, z0, x1, z1, W, '#8f8a80', T + .003);
      strip(b, x0 + ux * .1, z0 + uz * .1, x1, z1, .09, '#8fbf6a', T + .006);
      for (let t = .2; t < L; t += .3) jacaranda(b, x0 + ux * t, z0 + uz * t, 1.0 + r() * .2, r);
      for (let t = .25; t < L - .05; t += .2) for (const s of [-1, 1]) b.shape('box', V(x0 + ux * t + nx * s * .14, T + .009, z0 + uz * t + nz * s * .14), V(.05, .002, .008), C('#f2efe6'), { rot: E(0, -a, 0) });
      for (let i = 0; i < 4; i++) { const t = .2 + r() * (L - .3), s = i % 2 ? 1 : -1; carA(b, x0 + ux * t + nx * s * .12, z0 + uz * t + nz * s * .12, a, ['#f4a6c0', '#fbf6ec', '#3b6e8f', '#c8352e'][i]); }
      busyLine(busy, x0, z0, x1, z1, W / 2 + .12);
      // edificios alineados detrás de la banqueta, con la fachada hacia la avenida
      for (const s of [-1, 1]) {
        const off = W / 2 + .1 + .13;
        let t = .3;
        while (t < L - .28) {
          const w = .17 + r() * .08, x = x0 + ux * (t + w / 2) + nx * s * off, z = z0 + uz * (t + w / 2) + nz * s * off; t += w + .02;
          if (!inT3(x, z, .06) || hits(busy, x, z)) continue;
          const tall = r() < .35, h = tall ? .45 + r() * .3 : .2 + r() * .15, col = tall ? ['#8fb3c9', '#cfc8bc', '#9fb8c8'][Math.floor(r() * 3)] : CALLE[Math.floor(r() * CALLE.length)], rot = Math.atan2(-nx * s, -nz * s);
          b.shape('box', V(x, T, z), V(w, h, .22), C(col), { rot: E(0, rot, 0) });
          for (let y = .05; y < h - .02; y += .05) b.shape('box', V(x - nx * s * .111, T + y, z - nz * s * .111), V(w * .8, .02, .004), C(tall ? '#c4dbe8' : '#5f7385'), { rot: E(0, rot, 0) });
          b.shape('box', V(x, T + h, z), V(w + .01, .012, .23), C('#a89e8e'), { rot: E(0, rot, 0) });
          busy.push({ x, z, r: .11 });
        }
      }
      for (let k = 0; k < 4; k++) { const t = .3 + r() * (L - .4), s = r() < .5 ? -1 : 1; person(b, x0 + ux * t + nx * s * (W / 2 + .05), z0 + uz * t + nz * s * (W / 2 + .05), k); }
    }
  }


  // ---------- más para rincones de 3 (30 nov, del Estado de México) ----------
  const out3 = (nb, own) => (q, rr, k) => { const v = nb?.(q + [1, 0, -1, -1, 0, 1][k], rr + [0, 1, 1, 0, -1, -1][k], (k + 3) % 6); return v === 'street' ? 'town' : v || own[k]; };
  // árboles y matas por todo el triángulo (como grove, pero en la huella de 3)
  function fill3(b, r, busy, { step = .2, keep = .8, m = .05, test = () => true, plant }) {
    for (let x = -1.1; x <= 2.6; x += step) for (let z = -.9; z <= 2.7; z += step * .87) {
      const px = x + (Math.round(z / (step * .87)) & 1) * step / 2 + (r() - .5) * step * .6, pz = z + (r() - .5) * step * .5;
      if (r() > keep || !inT3(px, pz, m) || !test(px, pz) || hits(busy, px, pz, .03)) continue;
      plant(px, pz);
    }
  }
  // hileras rectas que llenan el triángulo: por cada hilera, los tramos que caen dentro (un tramo = una pieza)
  function rows3(ang, gap, m, cb) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let v = -2.2, i = 0; v <= 2.2; v += gap, i++) {
      let start = null;
      for (let u = -2.4; u <= 2.45; u += .04) {
        const x = CX3 + u * ca - v * sa, z = CZ3 + u * sa + v * ca, inn = inT3(x, z, m) && u < 2.4;
        if (inn && start === null) start = [x, z];
        if (!inn && start) { cb(start[0], start[1], x - .04 * ca, z - .04 * sa, i); start = null; }
      }
    }
  }
  const humo = (b, r, x, y, z, n = 3) => { for (let i = 0; i < n; i++) b.shape('oct1', V(x + (r() - .5) * .03, y + i * .06, z + (r() - .5) * .03), V(.03 + i * .012, .025 + i * .01, .03 + i * .012), C('#f1eee8'), { sway: .8 }); };
  const seg = (b, x0, z0, x1, z1, w, h, col, y = T) => { const L = Math.hypot(x1 - x0, z1 - z0); if (L < .03) return; b.shape('box', V((x0 + x1) / 2, y, (z0 + z1) / 2), V(L, h, w), C(col), { rot: E(0, -Math.atan2(z1 - z0, x1 - x0), 0) }); };

  // ---- comunes de los estados hechos a mano ----
  // distancia de (x, z) a una línea quebrada P
  const dSeg = (x, z, P) => { let m = 9; for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return m; };
  // fila de arcos: pilares a lo largo de (x0, z0)→(x1, z1), con el medio punto y la cornisa; corredor oscuro detrás
  function arcos(b, x0, z0, x1, z1, n, h, col, dark = true, y = T) {
    const L = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, sp = L / n, rad = sp * .32;
    if (dark) seg(b, x0 - ux * .01, z0 - uz * .01, x1 + ux * .01, z1 + uz * .01, .02, h * .95, '#4a3428', y);
    for (let i = 0; i <= n; i++) b.shape('box', V(x0 + ux * sp * i, y, z0 + uz * sp * i), V(sp * .32, h - rad * .4, .07), C(col), { rot: E(0, a, 0) });
    for (let i = 0; i < n; i++) { const m = (i + .5) * sp; b.shape('cyl12', V(x0 + ux * m, y + h - rad * .9, z0 + uz * m), V(rad, .07, rad * .9), C(col), { rot: E(Math.PI / 2, 0, -a) }); }
    seg(b, x0, z0, x1, z1, .08, h * .14, col, y + h * .86);
  }
  // portales: fila de casas de dos pisos con arcos abajo, a lo largo de (x0, z0)→(x1, z1), mirando a (fx, fz)
  function portales(b, r, busy, x0, z0, x1, z1, fx, fz, cols = COYO) {
    const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, rot = Math.atan2(fx, fz);
    for (let t = 0; t < L - .1;) {
      const w = .3 + r() * .1, m = t + w / 2, d = .24, h = .26 + r() * .06, x = x0 + ux * m - fx * d / 2, z = z0 + uz * m - fz * d / 2; t += w + .005;
      if (!inF(x, z, .06) || hits(busy, x, z, -.02)) continue;
      const col = cols[Math.floor(r() * cols.length)];
      b.shape('box', V(x, T, z), V(w, h, d), C(col), { rot: E(0, rot, 0) });
      b.shape('box', V(x, T + h, z), V(w + .01, .015, d + .01), C(col).multiplyScalar(.82), { rot: E(0, rot, 0) });
      for (let k = 0; k < 3; k++) { const o = (k - 1) * w / 3, ax = x + ux * o + fx * (d / 2 + .002), az = z + uz * o + fz * (d / 2 + .002); b.shape('box', V(ax, T, az), V(.055, .09, .004), C('#4a3a2e'), { rot: E(0, rot, 0) }); b.shape('cyl12', V(ax, T + .09, az), V(.028, .004, .028), C('#4a3a2e'), { rot: E(Math.PI / 2, 0, rot) }); b.shape('box', V(ax, T + .16, az), V(.04, .06, .004), C('#5f7385'), { rot: E(0, rot, 0) }); b.shape('box', V(ax + fx * .012, T + .145, az + fz * .012), V(.06, .006, .02), C('#3a3a3a'), { rot: E(0, rot, 0) }); }
      busy.push({ x, z, r: .15 });
    }
  }
  // jardinera: un cuadro de pasto con borde de cantera (para que las plazas no queden como una plancha vacía)
  const bed = (b, x, z, w, d, rot = 0) => { b.shape('box', V(x, T, z), V(w + .04, .025, d + .04), C('#cfc4ae'), { rot: E(0, rot, 0) }); b.shape('box', V(x, T + .002, z), V(w, .028, d), C('#8fbf62'), { rot: E(0, rot, 0) }); };

  // iglesia novohispana a mano: nave con contrafuertes y ventanas altas, fachada con portada, puerta y ventana del
  // coro, de 0 a 2 torres de dos cuerpos con campanarios abiertos y cupulín, y cúpula sobre tambor con linternilla.
  // Mira hacia rot (0 = fachada al sur, +z). tiles = colores de azulejo para la fachada y la cúpula (talavera).
  // Devuelve el punto frente a la puerta.
  function iglesia(b, x, z, { rot = 0, w = .3, l = .7, h = .3, y = T, col = '#efe4cc', trim = '#d8c4a0', towers = 2, th = h * 1.9, dome = '#e8b860', tiles = null, front = null, roof = '#e6dcc8', tw = .13, r = Math.random } = {}) {
    const q = tw / .13;
    const c = Math.cos(rot), s = Math.sin(rot), P = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c], R = E(0, rot, 0), F = front || col;
    const box = (lx, ly, lz, sx, sy, sz, cl) => { const [px, pz] = P(lx, lz); b.shape('box', V(px, y + ly, pz), V(sx, sy, sz), C(cl), { rot: R }); };
    const DARK = '#3a2a1e';
    box(0, 0, 0, w, h, l, col); box(0, h, 0, w + .02, .02, l + .02, roof); box(0, h + .02, -.02, w * .6, .035, l * .9, roof);
    for (let i = 0; i < 4; i++) { const lz = -l / 2 + (i + .5) * l / 4; for (const sd of [-1, 1]) { box(sd * (w / 2 + .015), 0, lz - l / 8, .03, h * .85, .045, col); box(sd * (w / 2 + .002), h * .55, lz, .004, h * .22, .04, DARK); } }
    box(0, 0, l / 2, w + .05, h * 1.25, .045, F);
    box(0, h * 1.25, l / 2, w * .34, h * .2, .045, F); box(0, h * 1.45, l / 2, .006, .05, .006, DARK); box(0, h * 1.48, l / 2, .03, .006, .006, DARK);
    box(0, 0, l / 2 + .024, w * .42, h * .98, .006, trim);
    box(0, 0, l / 2 + .028, w * .15, h * .4, .006, '#4a3428');
    box(0, h * .7, l / 2 + .028, w * .12, w * .12, .006, DARK);
    if (tiles) for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) box(sd * (w * .3 + i * w * .085), .04 + j * h * .26, l / 2 + .025, w * .075, h * .22, .004, tiles[(i + j + (sd > 0)) % tiles.length]);
    const bodies = (tx, tz) => {
      box(tx, 0, tz, .13 * q, th * .58, .13 * q, F);
      box(tx, th * .58, tz, .14 * q, .015, .14 * q, trim);
      box(tx, th * .595, tz, .115 * q, th * .2, .115 * q, F);
      for (const [ox, oz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) box(tx + ox * .058 * q, th * .62, tz + oz * .058 * q, oz ? .05 * q : .004, th * .13, ox ? .05 * q : .004, DARK);
      box(tx, th * .795, tz, .125 * q, .012, .125 * q, trim);
      box(tx, th * .81, tz, .085 * q, th * .1, .085 * q, F);
      for (const [ox, oz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) box(tx + ox * .043 * q, th * .825, tz + oz * .043 * q, oz ? .035 * q : .004, th * .07, ox ? .035 * q : .004, DARK);
      const [px, pz] = P(tx, tz);
      b.shape('ico1', V(px, y + th * .91, pz), V(.05 * q, .06 * q, .05 * q), C(tiles ? tiles[0] : dome));
      b.shape('box', V(px, y + th * .96, pz), V(.006, .06, .006), C(DARK)); b.shape('box', V(px, y + th * .99, pz), V(.03, .006, .006), C(DARK));
    };
    if (towers === 2) for (const sd of [-1, 1]) bodies(sd * (w / 2 + .03 * q), l / 2 - .07 * q);
    else if (towers === 1) bodies(w / 2 + .03 * q, l / 2 - .07 * q);
    if (dome) {
      const [dx, dz] = P(0, -l * .22), rad = w * .38;
      b.shape('cyl12', V(dx, y + h, dz), V(rad, h * .35, rad), C(col));
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; b.shape('box', V(dx + Math.cos(a) * rad, y + h + h * .1, dz + Math.sin(a) * rad), V(.02, h * .15, .02), C(DARK), { rot: E(0, -a, 0) }); }
      b.shape('ico2', V(dx, y + h + h * .35, dz), V(rad, rad * 1.05, rad), C(dome));
      if (tiles) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, e2 = .35 + (i % 2) * .4; b.shape('box', V(dx + Math.cos(a) * rad * Math.cos(e2), y + h + h * .35 + rad * 1.05 * Math.sin(e2), dz + Math.sin(a) * rad * Math.cos(e2)), V(.035, .035, .035), C(tiles[i % tiles.length]), { rot: E(0, -a, 0) }); }
      b.shape('cyl12', V(dx, y + h + h * .35 + rad, dz), V(rad * .25, rad * .4, rad * .25), C(col));
      b.shape('ico1', V(dx, y + h + h * .35 + rad * 1.4, dz), V(rad * .22, rad * .25, rad * .22), C(dome));
    }
    return P(0, l / 2 + .12);
  }

  // calle recortada a la huella (no se sale por la orilla); devuelve el tramo que quedó, o null
  function calle(b, busy, x0, z0, x1, z1, w = .13, m = .02) {
    let a = -1, e = -1;
    for (let i = 0; i <= 80; i++) { const f = i / 80; if (inF(x0 + (x1 - x0) * f, z0 + (z1 - z0) * f, w / 2 + m)) { if (a < 0) a = f; e = f; } }
    if (a < 0 || e - a < .02) return null;
    const p = [x0 + (x1 - x0) * a, z0 + (z1 - z0) * a, x0 + (x1 - x0) * e, z0 + (z1 - z0) * e];
    street(b, ...p, w); busyLine(busy, ...p, w + .01); return p;
  }
  // cuadra: casa de ciudad para rellenar manzanas (caja de color con cornisa, dos ventanas y a veces tinaco)
  function cuadra(b, r, x, z, rot, cols) {
    const w = .17 + r() * .07, d = .16 + r() * .05, h = .12 + r() * .1, R = E(0, rot, 0), c = Math.cos(rot), s = Math.sin(rot), col = cols[Math.floor(r() * cols.length)];
    b.shape('box', V(x, T, z), V(w, h, d), C(col), { rot: R });
    b.shape('box', V(x, T + h, z), V(w + .01, .014, d + .01), C('#f4efe2'), { rot: R });
    for (const j of [-1, 1]) b.shape('box', V(x + c * j * w * .25 + s * (d / 2 + .002), T + h * .55, z - s * j * w * .25 + c * (d / 2 + .002)), V(.035, .05, .004), C('#3a4a5a'), { rot: R });
    if (r() < .4) b.shape('cyl12', V(x - s * d * .2, T + h + .012, z - c * d * .2), V(.02, .032, .02), C(r() < .6 ? '#2a2a2a' : '#e8e2d6'));
  }

  // parcelas: cuadrícula girada de terrenos de cultivo con bordo, cada una con sus surcos (milpa, maguey,
  // alfalfa, trigo o tierra recién arada); test(x, z) dice dónde sí
  function parcelas(b, r, busy, test, { size = .52, ang = .35, kinds = ['milpa', 'maguey', 'alfalfa', 'trigo', 'tierra'] } = {}) {
    const ca = Math.cos(ang), sa = Math.sin(ang), W = size, D = size * .78;
    for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) {
      const x = i * W * ca - j * D * sa, z = i * W * sa + j * D * ca;
      if (!inF(x, z, size * .5) || !test(x, z) || hits(busy, x, z, size * .35)) continue;
      const kind = kinds[Math.floor(r() * kinds.length)];
      b.shape('box', V(x, T - .01, z), V(W - .02, .03, D - .02), C('#a8906a'), { rot: E(0, -ang, 0) });
      const n = 5;
      for (let m = 0; m < n; m++) {
        const v = (m - (n - 1) / 2) * (D - .08) / n, u = (W - .1) / 2, ax = x - u * ca - v * sa, az = z - u * sa + v * ca, bx = x + u * ca - v * sa, bz = z + u * sa + v * ca;
        if (kind === 'maguey') { for (let q = 0; q < 4; q++) { const f = (q + .5) / 4, px = ax + (bx - ax) * f, pz = az + (bz - az) * f; for (let k2 = 0; k2 < 4; k2++) { const a = k2 * 1.57 + .4; b.shape('cone4', V(px + Math.cos(a) * .012, T + .01, pz + Math.sin(a) * .012), V(.014, .075, .014), C('#6a9a8a'), { rot: E(Math.sin(a) * .55, 0, -Math.cos(a) * .55) }); } } }
        else if (kind === 'milpa') seg(b, ax, az, bx, bz, .045, .09, m % 2 ? '#6f9a3e' : '#7fa84a', T + .01);
        else if (kind === 'alfalfa') seg(b, ax, az, bx, bz, .06, .03, '#8fc05a', T + .01);
        else if (kind === 'trigo') seg(b, ax, az, bx, bz, .06, .05, m % 2 ? '#e0c060' : '#d8b450', T + .01);
        else seg(b, ax, az, bx, bz, .03, .025, '#8a6a48', T + .01);
      }
      busy.push({ x, z, r: size * .5 });
    }
  }

  // gente regada: zone() da [x, z, alto] o null
  const gente = (b, r, n, zone) => { for (let i = 0; i < n; i++) { const p = zone(); if (p) person(b, p[0], p[1], i, p[2] || 0); } };
  // órgano: cactus columnar de brazos rectos (Mezquital, Metztitlán, semidesierto queretano)
  const organo = (b, r, x, z, sc = 1, y = T) => { const n = 3 + Math.floor(r() * 3); for (let k = 0; k < n; k++) { const a = k / n * 6.28 + r(), d = k ? .018 * sc : 0; b.shape('cyl6', V(x + Math.cos(a) * d, y, z + Math.sin(a) * d), V(.012 * sc, (.16 + r() * .12) * sc, .012 * sc), C(k % 2 ? '#5f8f5a' : '#6a9a62')); } };
  // mezquite: tronco torcido y copa ancha y plana
  const mezquite = (b, r, x, z, sc = 1, y = T) => { const o = b.role; b.role = 2.4; b.shape('trunk', V(x, y, z), V(.014 * sc, .09 * sc, .014 * sc), C('#6a5038'), { rot: E(.2, 0, .15) }); b.shape('oct1', V(x + .01 * sc, y + .11 * sc, z), V(.1 * sc, .035 * sc, .09 * sc), C(['#7a9a4a', '#86a252', '#6f9044'][Math.floor(r() * 3)]), { sway: .4 }); b.role = o; };
  const maguey = (b, x, z, sc = 1, y = T) => { for (let k = 0; k < 6; k++) { const a = k * 1.047 + .3; b.shape('cone4', V(x + Math.cos(a) * .015 * sc, y, z + Math.sin(a) * .015 * sc), V(.02 * sc, .11 * sc, .02 * sc), C(k % 2 ? '#6a9a8a' : '#5a8a7a'), { rot: E(Math.sin(a) * .6, 0, -Math.cos(a) * .6) }); } };

  // ---------- de Querétaro (1 dic), también para Guanajuato y los que sigan ----------
  // retablo de las misiones de la Sierra Gorda: estípites, nichos con santos y follaje en relieve sobre la fachada
  // de una iglesia (la de iglesia() con los mismos x, z, rot, w, l, h)
  function retablo(b, r, x, z, { rot = 0, w, l, h, y = T, relief = '#f2d8a8', saint = '#f6efe0', leaf = '#7f9a48', accent = '#c8432e' }) {
    const c = Math.cos(rot), s = Math.sin(rot), R = E(0, rot, 0), lz = l / 2 + .03;
    const P = (lx, dz) => [x + lx * c + (lz + dz) * s, z - lx * s + (lz + dz) * c];
    const box = (lx, ly, dz, sx, sy, sz, col) => { const [px, pz] = P(lx, dz); b.shape('box', V(px, y + ly, pz), V(sx, sy, sz), C(col), { rot: R }); };
    const santo = (lx, ly) => { box(lx, ly, -.004, .07, .12, .01, '#5a3a2a'); const [px, pz] = P(lx, .006); b.shape('cyl6', V(px, y + ly + .01, pz), V(.013, .07, .013), C(saint)); b.shape('oct1', V(px, y + ly + .09, pz), V(.012, .012, .012), C(saint)); };
    // estípites: columnas con anillos
    for (const lx of [-w * .44, -w * .22, w * .22, w * .44]) { box(lx, .01, 0, .032, h * 1.15, .022, relief); for (let k = 0; k < 5; k++) box(lx, .06 + k * h * .23, .006, .046, .022, .014, k % 2 ? accent : relief); }
    for (const lx of [-w * .33, w * .33]) for (const ly of [h * .22, h * .68]) santo(lx, ly);
    santo(0, h * .84);
    box(0, h * 1.18, 0, w * .5, .03, .02, relief);
    // follaje y frutas en relieve, sin tapar la puerta
    for (let i = 0; i < 26; i++) {
      const lx = (r() - .5) * w * .95, ly = .04 + r() * h * 1.15;
      if (Math.abs(lx) < w * .12 && ly < h * .78) continue;
      const [px, pz] = P(lx, .012);
      b.shape('oct1', V(px, y + ly, pz), V(.02, .015, .008), C(i % 4 === 0 ? accent : i % 3 ? leaf : relief), { rot: R });
    }
  }
  // atrio con barda almenada, arco de entrada al frente y capillas posas en las esquinas
  function atrio(b, busy, x0, z0, x1, z1, col = '#e8d8b8') {
    const wall = (ax, az, bx, bz) => { seg(b, ax, az, bx, bz, .05, .1, col); const L = Math.hypot(bx - ax, bz - az), n = Math.floor(L / .12); for (let i = 0; i <= n; i++) b.shape('cone4', V(ax + (bx - ax) * i / n, T + .1, az + (bz - az) * i / n), V(.025, .05, .025), C(col)); };
    const mx = (x0 + x1) / 2;
    wall(x0, z0, x0, z1); wall(x1, z0, x1, z1); wall(x0, z1, mx - .2, z1); wall(mx + .2, z1, x1, z1);
    arcos(b, mx - .22, z1, mx + .22, z1, 3, .26, col, true);
    for (const [px, pz] of [[x0 + .12, z0 + .1], [x1 - .12, z0 + .1], [x0 + .12, z1 - .12], [x1 - .12, z1 - .12]]) {
      b.shape('box', V(px, T, pz), V(.16, .16, .16), C(col)); b.shape('cone4', V(px, T + .16, pz), V(.12, .1, .12), C('#c8a878'), { rot: E(0, Math.PI / 4, 0) });
      b.shape('box', V(px, T, pz + .081), V(.06, .1, .004), C('#5a3a2a')); busy.push({ x: px, z: pz, r: .14 });
    }
    // la cruz atrial al centro
    const cx = mx, cz = (z0 + z1) / 2 + .15;
    b.shape('box', V(cx, T, cz), V(.12, .06, .12), C(col)); b.shape('box', V(cx, T + .06, cz), V(.025, .2, .025), C('#d8c4a0')); b.shape('box', V(cx, T + .2, cz), V(.1, .025, .025), C('#d8c4a0'));
    busy.push({ x: cx, z: cz, r: .1 });
  }
  // cerro hecho de capas: radio de cada capa y alto; devuelve la altura en un punto
  function cerro(b, x, z, R, n, dh, cols, sq = 1) {
    for (let i = 0; i < n; i++) { const rr = R * (1 - i / n * .72); b.shape('cyl12', V(x, T - .02 + i * dh, z), V(rr, dh + .02, rr * sq), C(cols[i % cols.length])); }
    return (px, pz) => { const d = Math.hypot(px - x, (pz - z) / sq); let k = 0; for (let i = 0; i < n; i++) if (R * (1 - i / n * .72) > d) k = i + 1; return k * dh; };
  }
  // kiosko porfiriano de hierro: base, columnitas, techo de lámina y remate
  function kiosko(b, x, z, s = 1, roof = '#5f8a7a') {
    b.shape('cyl12', V(x, T, z), V(.26 * s, .07 * s, .26 * s), C('#e8dcc4')); b.shape('cyl12', V(x, T + .07 * s, z), V(.27 * s, .01, .27 * s), C('#c8b898'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; b.shape('cyl6', V(x + Math.cos(a) * .22 * s, T + .07 * s, z + Math.sin(a) * .22 * s), V(.008, .22 * s, .008), C('#3f5a50')); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; b.shape('box', V(x + Math.cos(a) * .23 * s, T + .07 * s, z + Math.sin(a) * .23 * s), V(.004, .045 * s, .09 * s), C('#3f5a50'), { rot: E(0, -a, 0) }); }
    b.shape('cone8', V(x, T + .29 * s, z), V(.32 * s, .13 * s, .32 * s), C(roof)); b.shape('cyl6', V(x, T + .42 * s, z), V(.03 * s, .05 * s, .03 * s), C(roof)); b.shape('cone6', V(x, T + .47 * s, z), V(.035 * s, .07 * s, .035 * s), C(roof));
  }
  // fuente redonda con su taza
  function fuente(b, x, z, s = 1, CANT = '#e2b496', CANT2 = '#d29e80') {
    b.shape('cyl12', V(x, T, z), V(.22 * s, .06, .22 * s), C(CANT2)); b.shape('cyl12', V(x, T + .002, z), V(.19 * s, .062, .19 * s), C('#7fc4d4'));
    b.shape('cyl12', V(x, T, z), V(.04 * s, .14 * s, .04 * s), C(CANT)); b.shape('cyl12', V(x, T + .14 * s, z), V(.09 * s, .02, .09 * s), C(CANT2));
  }
  // banca de parque
  const banca = (b, x, z, a) => b.shape('box', V(x, T, z), V(.12, .03, .035), C('#6a5040'), { rot: E(0, a, 0) });


  // terreno por CUÑAS (1 dic): el piso de cada loseta de la huella se pinta en 6 cuñas, una por orilla, así que el
  // mar, la arena y la tierra se deciden por cuña: fn(x, z) se mide en el punto medio de cada orilla. piso va a
  // floorBlend (adentro y, con conMar, afuera) y at(x, z) dice qué terreno tiene la cuña donde cae un punto, para
  // poner las cosas donde de verdad está ese terreno (sin tierra en el mar ni lanchas en la arena).
  function cunas(cells, fn) {
    const mid = (q, rr, k) => { const c = hexW(q, rr); return [c.x + .75 * DIRS[k][0], c.z + SQ3 / 2 * (DIRS[k][1] + DIRS[k][0] / 2)]; };
    const piso = (q, rr, k) => fn(...mid(q, rr, k));
    const at = (x, z) => {
      let bc = cells[0], bd = 9; for (const c of cells) { const p = hexW(...c), d = Math.hypot(x - p.x, z - p.z); if (d < bd) { bd = d; bc = c; } }
      let bk = 0, bm = 9; for (let k = 0; k < 6; k++) { const [mx, mz] = mid(bc[0], bc[1], k), d = Math.hypot(x - mx, z - mz); if (d < bm) { bm = d; bk = k; } }
      return piso(bc[0], bc[1], bk);
    };
    return { piso, at };
  }
  // orillas de afuera: donde la cuña es mar, se pinta mar (aunque el tramo del motor sea playa); si no, lo de siempre
  const conMar = (nb, own, piso) => (q, rr, k) => { if (piso(q, rr, k) === 'sea') return 'sea'; const v = nb?.(q + DIRS[k][0], rr + DIRS[k][1], (k + 3) % 6); return v === 'street' ? 'town' : v || own(k); };

  // ---- de costa (1 dic, de Guerrero) ----
  const YW = T * .4, YB = T * .62; // superficie del agua y de la arena
  // sombrilla de playa con su camastro
  const sombrilla = (b, x, z, i, y = YB) => { b.shape('box', V(x, y, z), V(.006, .12, .006), C('#e8e0d0')); b.shape('cone8', V(x, y + .1, z), V(.09, .04, .09), C(['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#e84a8a'][i % 6])); b.shape('box', V(x + .05, y, z + .03), V(.035, .012, .08), C('#fbf6ec')); };
  // puntos regados con temblor dentro de la huella de 7 (puntos) o de 3 (puntos3)
  const malla = (inside, x0, x1, z0, z1) => (step, r) => { const out = []; for (let x = x0; x <= x1; x += step) for (let z = z0; z <= z1; z += step * .87) { const px = x + (r() - .5) * step * .6, pz = z + (r() - .5) * step * .6; if (inside(px, pz)) out.push([px, pz]); } return out; };
  const puntos = malla((x, z) => inF(x, z, .04), -2.5, 2.5, -2.6, 2.6), puntos3 = malla((x, z) => inT3(x, z, .04), -1.1, 2.6, -.9, 2.7);
  // espuma regada en el mar
  const espuma = (b, r, test, n = 20) => { for (let i = 0; i < n; i++) { const x = -2.4 + r() * 4.8, z = -2.4 + r() * 4.8; if (inF(x, z, .05) && test(x, z)) foam(b, x, YW + .004, z, .08 + r() * .08, r() * 6.28); } };

  // ---- de la península (1 dic, de Yucatán; también Quintana Roo y Campeche) ----
  // casa maya (na): planta ovalada, muros encalados, techo de huano alto y la puerta al frente (rot)
  const na = (b, x, z, rot = 0, s = 1, y = T) => {
    b.shape('cyl12', V(x, y, z), V(.1 * s, .09 * s, .06 * s), C('#f6f2e8'), { rot: E(0, rot, 0) });
    b.shape('cyl12', V(x, y, z), V(.102 * s, .012 * s, .062 * s), C('#c8a878'), { rot: E(0, rot, 0) });
    const o = b.role; b.role = 4; b.shape('cone8', V(x, y + .085 * s, z), V(.125 * s, .14 * s, .085 * s), C('#c8a458'), { rot: E(0, rot, 0) }); b.role = o;
    b.shape('box', V(x + Math.sin(rot) * .06 * s, y, z + Math.cos(rot) * .06 * s), V(.035 * s, .065 * s, .006), C('#4a3a2a'), { rot: E(0, rot, 0) });
  };
  // mestiza con su huipil blanco bordado de flores
  const mestiza = (b, x, z, i = 0, y = 0) => {
    person(b, x, z, 2, y);
    b.shape('cone8', V(x, T + y, z), V(.022, .042, .022), C('#fbfaf4'));
    b.shape('cyl12', V(x, T + y + .004, z), V(.0225, .008, .0225), C(MAYA_COL[i % MAYA_COL.length]));
    b.shape('cyl12', V(x, T + y + .036, z), V(.014, .006, .014), C(MAYA_COL[(i + 2) % MAYA_COL.length]));
  };
  // selva baja: chacá, ramón, guano, plátano y alguna ceiba
  const selva = (b, r, x, z, y = T) => {
    const t = r();
    if (t < .4) tree(b, x, y, z, 1.9 + r() * .5, r, SELVA_VERDES[Math.floor(r() * 4)]);
    else if (t < .6) palm(b, x, y, z, 1.1 + r() * .2, r, false);
    else if (t < .82) bigLeaf(b, x, y, z, 1.3, r);
    else ceiba(b, x, y, z, 1.0, r);
  };
  // escalinata maya mirando a rot (0 = hacia +z): escalones de y0 a y1, del frente d0 al fondo d1 (medidos desde
  // (x, z) hacia afuera), ancho w, con alfardas de piedra a los lados
  function escalera(b, x, z, rot, w, y0, y1, d0, d1, n, col = '#d6caae', alf = '#c2b496') {
    const c = Math.cos(rot), s = Math.sin(rot), R = E(0, rot, 0);
    for (let i = 0; i < n; i++) {
      const f = i / n, y = y0 + f * (y1 - y0), df = d0 + (d1 - d0) * f, hh = (y1 - y0) / n + .002, m = (df + d1 - .05) / 2, L = df - d1 + .05;
      b.shape('box', V(x + s * m, y, z + c * m), V(w, hh, L), C(i % 2 ? col : C(col).multiplyScalar(.95).getStyle()), { rot: R });
      for (const sd of [-1, 1]) b.shape('box', V(x + s * m + c * sd * (w / 2 + .025), y, z + c * m - s * sd * (w / 2 + .025)), V(.05, hh + .02, L), C(alf), { rot: R });
    }
  }
  // flamenco: cuerpo rosa, cuello en S, patas largas; agachado (comiendo) o erguido
  const flamenco = (b, x, y, z, a, low = false) => {
    const c = Math.cos(a), s = Math.sin(a), col = C(['#f28aa0', '#ee7f96', '#f49ab0'][Math.floor(Math.abs(Math.sin(x * 51 + z * 17)) * 3)]);
    b.shape('box', V(x, y, z), V(.003, .05, .003), C('#e0708a'));
    b.shape('oct1', V(x, y + .058, z), V(.012, .01, .018), col, { rot: E(0, a, 0) });
    if (low) bar(b, V(x + s * .012, y + .062, z + c * .012), V(x + s * .03, y + .03, z + c * .03), .0025, col.getStyle());
    else { bar(b, V(x + s * .012, y + .062, z + c * .012), V(x + s * .016, y + .095, z + c * .016), .0025, col.getStyle()); b.shape('box', V(x + s * .022, y + .095, z + c * .022), V(.005, .004, .012), C('#2a2a2a'), { rot: E(0, a, 0) }); }
  };

  // ---- orillas que no se notan (4 dic, de Campeche) ----
  // manchones suaves (para que la selva no sea un cordón parejo) y un radio que ondula (para que un claro no sea un círculo)
  const mancha = (x, z) => .5 + .25 * Math.sin(x * 2.3 + z * 1.7) + .25 * Math.sin(z * 2.9 - x * 1.3);
  const ondula = (R, amp, f = 3, fase = 0) => (x, z) => R + amp * Math.sin(Math.atan2(z, x) * f + fase) + amp * .5 * Math.sin(Math.atan2(z, x) * (f + 2) - fase);
  // para cunas(): las cuñas de las orillas de afuera toman el tramo de su lado (own(k, x, z), con el punto medio) y las de adentro lo que diga
  // inner(x, z); así el terreno de la orilla siempre es el del tramo y no se marca la huella
  const lado = (cells, own, inner) => (x, z) => {
    for (const [q, rr] of cells) { const c = hexW(q, rr); for (let k = 0; k < 6; k++) {
      const o = hexW(...DIRS[k]); if (Math.abs(c.x + o.x / 2 - x) > 1e-3 || Math.abs(c.z + o.z / 2 - z) > 1e-3) continue;
      if (!cells.some(([a, e]) => a === q + DIRS[k][0] && e === rr + DIRS[k][1])) return own(k, x, z);
    } }
    return inner(x, z);
  };

  // ---- del agua (4 dic, de Quintana Roo, Campeche y Tabasco) ----
  // lancha (panga) de motor fuera de borda
  const lancha = (b, x, y, z, a, col, n = 0) => {
    const s = Math.sin(a), c = Math.cos(a);
    b.shape('box', V(x, y - .012, z), V(.075, .035, .22), C(col), { rot: E(0, a, 0) });
    b.shape('box', V(x, y + .002, z), V(.06, .02, .19), C('#f6efe0'), { rot: E(0, a, 0) });
    b.shape('cone4', V(x + s * .11, y - .012, z + c * .11), V(.052, .09, .03), C(col), { rot: E(Math.PI / 2, a, 0) });
    b.shape('box', V(x - s * .118, y, z - c * .118), V(.03, .06, .025), C('#2a2a2a'), { rot: E(0, a, 0) });
    for (let k = 0; k < n; k++) person(b, x - s * (.06 - k * .05), z - c * (.06 - k * .05), k + 1, y - T + .004);
  };
  // cayuco: la canoa de un tronco, angosta y café, con quien rema
  const cayuco = (b, x, y, z, a, n = 1, col = '#6a4a30') => {
    const s = Math.sin(a), c = Math.cos(a);
    b.shape('box', V(x, y - .012, z), V(.045, .026, .24), C(col), { rot: E(0, a, 0) });
    b.shape('box', V(x, y + .002, z), V(.032, .014, .2), C('#3e2a1c'), { rot: E(0, a, 0) });
    for (const sd of [-1, 1]) b.shape('cone4', V(x + s * sd * .12, y - .012, z + c * sd * .12), V(.032, .05, .018), C(col), { rot: E(sd * Math.PI / 2, a, 0) });
    for (let k = 0; k < n; k++) { const o = (k - (n - 1) / 2) * .08; person(b, x + s * o, z + c * o, k + 2, y - T - .004); }
    if (n) bar(b, V(x + s * .04 + c * .02, y + .06, z + c * .04 - s * .02), V(x + s * .02 + c * .06, y - .01, z + c * .02 - s * .06), .002, '#8a6a48');
  };
  // pelícano gris parado (en un poste o en la arena)
  const pelicano = (b, x, y, z, a = 1.5) => { const s = Math.sin(a), c = Math.cos(a); b.shape('oct1', V(x, y + .022, z), V(.016, .016, .026), C('#8f897c'), { rot: E(0, a, 0) }); b.shape('oct1', V(x + s * .02, y + .045, z + c * .02), V(.008, .009, .008), C('#f2efe6')); b.shape('box', V(x + s * .034, y + .04, z + c * .034), V(.006, .008, .03), C('#e8b040'), { rot: E(0, a, 0) }); };
  // garza blanca parada en el agua o en la orilla
  const garza = (b, x, y, z, a = 0) => { const s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x, y, z), V(.003, .045, .003), C('#3a3a3a')); b.shape('oct1', V(x, y + .055, z), V(.012, .014, .022), C('#fbfaf6'), { rot: E(0, a, 0) }); bar(b, V(x + s * .012, y + .06, z + c * .012), V(x + s * .016, y + .09, z + c * .016), .003, '#fbfaf6'); b.shape('box', V(x + s * .026, y + .09, z + c * .026), V(.004, .004, .02), C('#e8b040'), { rot: E(0, a, 0) }); };
  // cocodrilo de pantano (asoleándose o con el lomo afuera del agua)
  const cocodrilo = (b, x, y, z, a, s = 1) => {
    const R = E(0, a, 0), sn = Math.sin(a), c = Math.cos(a), G = '#4f5a3a';
    b.shape('box', V(x, y, z), V(.05 * s, .022 * s, .16 * s), C(G), { rot: R });
    b.shape('box', V(x + sn * .11 * s, y, z + c * .11 * s), V(.03 * s, .016 * s, .07 * s), C(G), { rot: R });
    b.shape('cone4', V(x - sn * .08 * s, y + .006 * s, z - c * .08 * s), V(.022 * s, .14 * s, .012 * s), C(G), { rot: E(-Math.PI / 2, a, 0) });
    for (let k = 0; k < 5; k++) b.shape('box', V(x + sn * (.06 - k * .03) * s, y + .02 * s, z + c * (.06 - k * .03) * s), V(.03 * s, .006, .012 * s), C('#3e4a2e'), { rot: R });
  };


  // ---- de la costa del Pacífico (5 dic, de Nayarit; también Colima) ----
  // ¿hay terreno t a distancia d de (x, z)? (con at de cunas)
  const junto = (at, x, z, t, d) => [[d, 0], [-d, 0], [0, d], [0, -d]].some(([a, c]) => at(x + a, z + c) === t);
  // el Pacífico en manchones: más claro cerca de la arena, más azul a lo hondo; espuma donde rompe
  const pacifico = (b, r, at, pts = puntos, mar = 'sea') => {
    for (const [x, z] of pts(.3, r)) { if (at(x, z) !== mar) continue; const k = junto(at, x, z, 'beach', .3) ? 0 : junto(at, x, z, 'beach', .6) ? 1 : 2 + (r() < .4 ? 1 : 0); if (r() < .55) b.shape('cyl6', V(x, YW + .002, z), V(.2 + r() * .08, .003, .16 + r() * .06), C(PACIFICO[k])); }
    for (const [x, z] of pts(.15, r)) if (at(x, z) === mar && junto(at, x, z, 'beach', .16) && r() < .55) foam(b, x, YW + .004, z, .08, r() * .5);
  };
  // laguna o estero de agua quieta
  const estero = (b, r, at, pts = puntos, t = 'water') => { for (const [x, z] of pts(.28, r)) if (at(x, z) === t && r() < .5) b.shape('cyl6', V(x, YW + .003, z), V(.2, .003, .14), C(r() < .5 ? '#7aa89a' : '#6a9c90')); };
  // roca volcánica suelta (en el agua o en la orilla)
  const roca = (b, r, x, z, s = 1, y = YW - .02) => b.shape('ico1', V(x, y, z), V((.08 + r() * .05) * s, (.07 + r() * .06) * s, (.07 + r() * .05) * s), C(VOLC[Math.floor(r() * 4)]), { rot: E(0, r() * 3, 0) });
  // peña de la costa: un montón de rocas grandes con su copete verde
  const pena = (b, r, x, z, R, h, verde = true, y = YW - .03) => {
    const n = Math.max(3, Math.round(R * 9));
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r() * .5, d = R * (.35 + r() * .45); b.shape('ico1', V(x + Math.cos(a) * d, y, z + Math.sin(a) * d), V(R * (.42 + r() * .2), h * (.55 + r() * .35), R * (.4 + r() * .2)), C(VOLC[Math.floor(r() * 4)]), { rot: E(0, r() * 3, 0) }); }
    b.shape('ico1', V(x, y, z), V(R * .7, h, R * .7), C(VOLC[0]));
    if (verde) { b.shape('ico1', V(x, y + h * .82, z), V(R * .55, h * .28, R * .55), C('#6f9a4a')); for (let k = 0; k < 3; k++) { const a = r() * 6.283; b.shape('oct1', V(x + Math.cos(a) * R * .3, y + h * .95, z + Math.sin(a) * R * .3), V(.05, .04, .05), C('#5a8a40')); } }
  };
  // piquero de patas azules (sentado o parado) y fragata (con el buche rojo inflado si es macho); aves volando
  const piquero = (b, x, y, z, a = 0) => { const s = Math.sin(a), c = Math.cos(a); for (const sd of [-1, 1]) b.shape('box', V(x + c * sd * .01, y, z - s * sd * .01), V(.012, .006, .016), C('#3aa8e0'), { rot: E(0, a, 0) }); b.shape('oct1', V(x, y + .022, z), V(.016, .02, .02), C('#8a6e52'), { rot: E(0, a, 0) }); b.shape('oct1', V(x, y + .024, z + c * .006), V(.012, .016, .014), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('oct1', V(x + s * .012, y + .046, z + c * .012), V(.009, .01, .009), C('#9a7e60')); b.shape('cone4', V(x + s * .024, y + .044, z + c * .024), V(.005, .016, .004), C('#5a7a8a'), { rot: E(Math.PI / 2, a, 0) }); };
  const fragata = (b, x, y, z, a = 0, buche = false) => { b.shape('oct1', V(x, y, z), V(.014, .013, .028), C('#26262c'), { rot: E(0, a, 0) }); if (buche) b.shape('oct1', V(x + Math.sin(a) * .016, y - .002, z + Math.cos(a) * .016), V(.016, .017, .016), C('#e0302a')); };
  const volando = (b, x, y, z, a, col = '#26262c', s = 1) => { b.shape('oct1', V(x, y, z), V(.01 * s, .007 * s, .02 * s), C(col), { rot: E(0, a, 0) }); for (const sd of [-1, 1]) b.shape('box', V(x + Math.cos(a) * sd * .04 * s, y + .008 * s, z - Math.sin(a) * sd * .04 * s), V(.07 * s, .003, .016 * s), C(col), { rot: E(0, a, sd * .3) }); };
  // casa del pueblo costeño: muros de color y techo de teja
  const casaTeja = (b, r, x, z, a, { w = .19, d = .15, h = .13, y = T, col = null } = {}) => {
    const cl = col || CASAS_MAR[Math.floor(r() * CASAS_MAR.length)], s = Math.sin(a), c = Math.cos(a);
    b.shape('box', V(x, y - .02, z), V(w, h + .02, d), C(cl), { rot: E(0, a, 0) }); b.gable(x, y + h, z, w + .03, d + .03, .07, C(r() < .5 ? TEJA : TEJA2), a);
    b.shape('box', V(x + s * (d / 2 + .002), y, z + c * (d / 2 + .002)), V(.04, .08, .004), C('#5a3a2a'), { rot: E(0, a, 0) });
  };
  // tabla de surf parada en la arena, acostada o con su surfista encima de la ola
  const tabla = (b, x, y, z, a, col, parada = true) => b.shape('oct1', V(x, y + (parada ? .07 : .004), z), V(.018, parada ? .075 : .006, parada ? .008 : .075), C(col), { rot: E(0, a, 0) });
  const surfista = (b, r, x, z, a, col, i = 0) => { tabla(b, x, YW + .004, z, a, col, false); person(b, x, z, i, YW - T + .008); foam(b, x - Math.sin(a) * .06, YW + .006, z - Math.cos(a) * .06, .12, a + 1.57); foam(b, x - Math.sin(a) * .14, YW + .005, z - Math.cos(a) * .14, .16, a + 1.57); };
  // nadador (la cabeza y el chaleco naranja)
  const nadador = (b, x, z, chaleco = true) => { b.shape('oct1', V(x, YW + .012, z), V(.012, .012, .012), C('#c9926a')); if (chaleco) b.shape('oct1', V(x, YW + .002, z), V(.02, .008, .016), C('#f07a1a')); };
  // lancha de paseo con toldo y su gente con chaleco
  const paseo = (b, x, z, a, col, n = 3) => { lancha(b, x, YW + .012, z, a, col, 0); const s = Math.sin(a), c = Math.cos(a); for (let k = 0; k < n; k++) { const o = (k - (n - 1) / 2) * .05; person(b, x + s * o, z + c * o, k, YW - T + .004); b.shape('box', V(x + s * o, YW + .04, z + c * o), V(.024, .02, .016), C('#f07a1a'), { rot: E(0, a, 0) }); } b.shape('box', V(x, YW + .1, z), V(.08, .006, .16), C(col), { rot: E(0, a, 0) }); for (const [u, v] of [[-.035, -.07], [.035, -.07], [-.035, .07], [.035, .07]]) b.shape('box', V(x + c * u + s * v, YW + .01, z - s * u + c * v), V(.004, .09, .004), C('#d8d0c0')); };
  // cañón viejo en su cureña, mirando hacia a
  const canon = (b, x, y, z, a) => { const s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x, y, z), V(.05, .03, .07), C('#5a4030'), { rot: E(0, a, 0) }); for (const sd of [-1, 1]) b.shape('cyl12', V(x + c * sd * .028, y + .015, z - s * sd * .028), V(.022, .008, .022), C('#4a3424'), { rot: E(0, a, Math.PI / 2) }); b.shape('cyl12', V(x + s * .03, y + .045, z + c * .03), V(.016, .11, .016), C('#2e2e30'), { rot: E(Math.PI / 2 - .12, a, 0) }); };

  return { junto, pacifico, estero, roca, pena, piquero, fragata, volando, casaTeja, tabla, surfista, nadador, paseo, canon, lancha, cayuco, garza, pelicano, cocodrilo, mancha, ondula, lado, na, mestiza, selva, escalera, flamenco, YW, YB, puntos, puntos3, espuma, sombrilla, cunas, conMar, retablo, atrio, cerro, kiosko, fuente, banca, gente, organo, mezquite, maguey, parcelas, calle, cuadra, iglesia, dSeg, arcos, portales, bed, out3, fill3, rows3, humo, seg, CALLE, COYO, CX3, CZ3, PEOPLE2, T3, T3EDGES, ahuehuete, avenueSegs, busyLine, byMid, carA, edgeOf, globero, grove, hexW, hits, inF, inT3, laurel, lava, lights, lineHouses, mariachi, mariachiGroup, outer3, outerOf, pedregalPlant, rowHouses, stall, street, streetExits };
}
