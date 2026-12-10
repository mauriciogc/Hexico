// Un solo archivo por estado (30 nov): aquí están todas las joyas y rincones de este estado, hechos a mano.
// Joyas y rincones del Estado de México hechos a mano para su huella (30 nov; joyas de 7, rincones de 3).
// Pedido del usuario: aprovechar todo el espacio y más detalle. Herramientas comunes en mano-kit.js; lo de
// grandesModels (piso que se funde, barrio, gente, coches, árboles) llega en K.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { agave, nopal, fir, house, palm, cow } from './decor-mx.js';
import { bar, casa } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste
const TP = k => k === 2 || k === 5 ? 'grass' : 'town'; // las joyas de pueblo: pradera al suroeste y al noreste

export function mexPiezas(K) {
  const { T, mesh, floorBlend, barrio, strip, person, scaled, jacaranda, parkTree } = K;
  const { inF, hits, byMid, outerOf, grove, stall, globero, rowHouses, street, busyLine, carA, COYO, T3, CX3, CZ3, inT3, T3EDGES, out3, fill3, rows3, humo, seg } = manoKit(K);
  const cornerGrass = (x, z) => (x > 1.25 && z < -.6) || (x < -1.25 && z > .6);

  // pirámide de talud con su escalinata en la cara que mira a (fx, fz) (un eje: (−1, 0) poniente, (0, 1) sur)
  function pyramid(b, x, z, base, levels, lh, col, fx, fz, { shrink = .72, temple = false } = {}) {
    let w = base, y = T;
    for (let i = 0; i < levels; i++) {
      b.shape('frustum4', V(x, y, z), V(w, lh, w), C(col).multiplyScalar(i % 2 ? .94 : 1.03));
      b.shape('box', V(x, y + lh, z), V(w * .8, .008, w * .8), C(col).multiplyScalar(.82));
      y += lh; w *= shrink;
    }
    // la escalinata: escalones que suben por la cara, de la base a la cima
    const top = y, n = Math.round((top - T) / .025);
    for (let k = 0; k < n; k++) {
      const t = k / n, d = base / 2 * (1 - t * (1 - w / shrink / base)) + .02, sw = base * .14;
      b.shape('box', V(x + fx * d, T + t * (top - T), z + fz * d), V(fx ? .03 : sw, .025, fx ? sw : .03), C(col).multiplyScalar(1.12));
    }
    if (temple) { b.shape('box', V(x, top, z), V(w * .8, .07, w * .8), C(col).multiplyScalar(.9)); }
    return top;
  }
  // globos aerostáticos que flotan despacio (Teotihuacán al amanecer)
  function balloons(g, spots) {
    const list = spots.map(([x, y, z, c1, c2]) => {
      const gb = new Builder();
      gb.shape('ico1', V(0, .2, 0), V(.15, .18, .15), C(c1));
      gb.shape('cyl12', V(0, .17, 0), V(.152, .06, .152), C(c2));
      gb.shape('cone8', V(0, .045, 0), V(.08, .11, .08), C(c1), { rot: E(Math.PI, 0, 0) });
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(gb, V(dx * .02, -.03, dz * .02), V(dx * .05, .05, dz * .05), .004, '#5a4632');
      gb.shape('box', V(0, -.07, 0), V(.05, .04, .05), C('#a0703f'));
      const m = mesh(gb); m.castShadow = true; g.add(m); m.userData.home = [x, y, z]; return m;
    });
    return t => list.forEach((m, i) => { const [x, y, z] = m.userData.home; m.position.set(x + Math.sin(t * .1 + i) * .12, y + Math.sin(t * .35 + i * 2) * .07, z + Math.cos(t * .08 + i) * .1); });
  }
  // plataforma de talud y tablero (las de la calzada y las plazas)
  const platform = (b, x, z, w, d, h, col = '#a8906a') => { b.shape('frustum4', V(x, T, z), V(w, h * .55, d), C(col)); b.shape('box', V(x, T + h * .55, z), V(w * .86, h * .45, d * .86), C(col).multiplyScalar(.92)); b.shape('box', V(x, T + h, z), V(w * .8, .008, d * .8), C(col).multiplyScalar(.8)); };
  // matas del valle: magueyes, nopales y pirules en lo que quede
  const valley = (b, r, busy, test = () => true, keep = .5) => grove(b, r, busy, { step: .28, keep, test, plant: (x, z) => { const t = r(); if (t < .45) agave(b, x, T, z, 1.3, r); else if (t < .75) nopal(b, x, T, z, 1.2, r); else parkTree(b, x, z, 1.1 + r() * .3, r); busy.push({ x, z, r: .08 }); } });

  // ===================== Pirámide del Sol =====================
  // La pirámide enorme (cinco cuerpos de talud) con su escalinata hacia el poniente y la plataforma adosada; la
  // Calzada de los Muertos de norte a sur por el poniente con sus plataformas; turistas subiendo, vendedores de
  // obsidiana y artesanías al pie, globos aerostáticos encima, el valle con magueyes y nopales, y el pueblo de
  // San Juan en las orillas.
  function sol7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8010);
    const outer = outerOf(nb, (q, rr, k) => TP(k));
    floorBlend(g, FLOWER7, outer, 8010, byMid((x, z) => cornerGrass(x, z) ? 'grass' : 'town'));
    const px = .35, pz = -.3, BASE = 1.75, busy = [{ x: px, z: pz, r: 1.15 }];
    b.shape('box', V(px, T - .002, pz), V(BASE + .3, .012, BASE + .3), C('#cbb894'));
    const top = pyramid(b, px, pz, BASE, 5, .17, '#b49a74', -1, 0);
    b.shape('box', V(px, top, pz), V(.3, .02, .3), C('#a8906a'));
    for (let i = 0; i < 6; i++) person(b, px + (r() - .5) * .2, pz + (r() - .5) * .2, i, top - T + .02);
    // turistas en la escalinata
    for (let i = 0; i < 14; i++) { const t = r(), d = BASE / 2 * (1 - t * .75) + .03; person(b, px - d, pz + (r() - .5) * .18, i, t * (top - T)); }
    // la plataforma adosada al frente
    platform(b, px - BASE / 2 - .2, pz, .32, .9, .14);
    busy.push({ x: px - BASE / 2 - .2, z: pz, r: .4 });
    // la Calzada de los Muertos y sus plataformas al poniente
    const CX = -1.25;
    strip(b, CX, -1.68, CX, 1.68, .36, '#d8c8a6', T + .002);
    for (let z = -1.5; z <= 1.5; z += .5) { const x = CX - .42; if (inF(x, z, .15)) { platform(b, x, z, .3, .34, .1); busy.push({ x, z, r: .2 }); } }
    busyLine(busy, CX, -1.68, CX, 1.68, .22);
    for (let i = 0; i < 18; i++) { const z = -1.6 + r() * 3.2; if (inF(CX, z, .1)) person(b, CX + (r() - .5) * .25, z, i); }
    // vendedores al pie: mantas con obsidiana, sombreros y silbatos de jaguar
    for (let i = 0; i < 5; i++) { const x = -.6 + i * .32, z = .85; if (!inF(x, z, .1)) continue; b.shape('box', V(x, T + .003, z), V(.18, .004, .12), C(['#e84a3a', '#2f8fb5', '#f2c230', '#4caf50', '#e84a8a'][i])); for (let k = 0; k < 4; k++) b.shape('ico0', V(x - .06 + k * .04, T + .015, z), V(.014, .014, .014), C(['#2a2a2a', '#c9a24a', '#7a5a3a', '#e8e0cc'][k])); person(b, x, z + .1, i); busy.push({ x, z, r: .12 }); }
    stall(b, .95, .9, 0, '#e84a8a'); stall(b, 1.2, .85, 0, '#f2c230'); busy.push({ x: 1.05, z: .88, r: .2 });
    // el pueblo de San Juan en las orillas de pueblo, y el valle en lo que queda
    barrio(b, FLOWER7, busy, r, outer, { n: 2, inset: .72, fade: true });
    valley(b, r, busy);
    g.add(mesh(b));
    g.userData.update = balloons(g, [[-.6, 1.35, -.9, '#e8433a', '#f2c230'], [1.4, 1.55, .4, '#2fa3d9', '#fbf6ec'], [.3, 1.8, 1.2, '#4caf50', '#f07a3a'], [-1.6, 1.6, 1.0, '#9b59b6', '#f2c230'], [1.0, 1.9, -1.6, '#f07a3a', '#2fa3d9']]);
    return g;
  }

  // ===================== Pirámide de la Luna =====================
  // La pirámide al norte con su plataforma adosada; delante la Plaza de la Luna con el altar al centro y el anillo
  // de plataformas; el Palacio de Quetzalpapálotl con su patio de pilares al poniente; la Calzada de los Muertos
  // que arranca al sur con plataformas a los lados; turistas, vendedores, globos y el valle.
  function luna7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8020);
    const outer = outerOf(nb, (q, rr, k) => TP(k));
    floorBlend(g, FLOWER7, outer, 8020, byMid((x, z) => cornerGrass(x, z) ? 'grass' : 'town'));
    const lx = 0, lz = -1.35, BASE = 1.35, busy = [{ x: lx, z: lz, r: .85 }];
    const top = pyramid(b, lx, lz, BASE, 4, .17, '#a8906a', 0, 1);
    platform(b, lx, lz + BASE / 2 + .15, .8, .35, .3, '#b49a74');
    for (let i = 0; i < 10; i++) { const t = r(), d = BASE / 2 * (1 - t * .7) + .03; person(b, lx + (r() - .5) * .15, lz + d, i, t * (top - T)); }
    busy.push({ x: lx, z: lz + .85, r: .4 });
    // la Plaza de la Luna: piso, altar central y las plataformas alrededor
    const qx = 0, qz = .25;
    b.shape('box', V(qx, T - .002, qz), V(1.9, .012, 1.3), C('#ddd0b0'));
    platform(b, qx, qz, .22, .22, .08, '#9c8460');
    for (let i = 0; i < 10; i++) { const a = Math.PI * (1.05 + i / 9 * .9), x = qx + Math.cos(a) * .85, z = qz - Math.sin(a) * .55; platform(b, x, z, .2, .2, .12, '#9c8460'); busy.push({ x, z, r: .14 }); }
    for (let i = 0; i < 22; i++) person(b, qx + (r() - .5) * 1.4, qz + (r() - .5) * .9, i);
    busy.push({ x: qx, z: qz, r: .75 }, { x: qx - .6, z: qz, r: .45 }, { x: qx + .6, z: qz, r: .45 });
    // el Palacio de Quetzalpapálotl: patio con pilares labrados y techo alrededor
    const ppx = -1.45, ppz = -.35;
    b.shape('box', V(ppx, T, ppz), V(.7, .05, .6), C('#b8a080'));
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { b.shape('box', V(ppx - .24 + i * .16, T + .05, ppz + s * .2), V(.05, .14, .05), C('#c8b090')); b.shape('box', V(ppx + s * .3, T + .05, ppz - .18 + i * .12), V(.05, .14, .05), C('#c8b090')); }
    b.shape('box', V(ppx, T + .19, ppz - .26), V(.72, .03, .12), C('#a8906a'));
    for (const s of [-1, 1]) b.shape('box', V(ppx + s * .3, T + .19, ppz), V(.12, .03, .5), C('#a8906a'));
    for (let i = 0; i < 4; i++) person(b, ppx - .1 + i * .07, ppz + .05, i);
    busy.push({ x: ppx, z: ppz, r: .45 });
    // la Calzada de los Muertos hacia el sur, con plataformas a los dos lados
    strip(b, 0, qz + .65, 0, 2.6, .42, '#d8c8a6', T + .002);
    busyLine(busy, 0, qz + .7, 0, 2.6, .24);
    for (let z = 1.25; z <= 2.4; z += .42) for (const s of [-1, 1]) { const x = s * .48; if (inF(x, z, .12)) { platform(b, x, z, .28, .3, .1); busy.push({ x, z, r: .18 }); } }
    for (let i = 0; i < 10; i++) person(b, (r() - .5) * .3, 1.0 + r() * 1.5, i);
    for (let i = 0; i < 3; i++) { const x = 1.0 + i * .3, z = .95 + i * .1; stall(b, x, z, -.2, ['#e84a8a', '#2fa3d9', '#f2c230'][i]); busy.push({ x, z, r: .1 }); }
    barrio(b, FLOWER7, busy, r, outer, { n: 2, inset: .72, fade: true });
    valley(b, r, busy);
    g.add(mesh(b));
    g.userData.update = balloons(g, [[-1.0, 1.5, .8, '#e8433a', '#f2c230'], [1.3, 1.7, -.6, '#2fa3d9', '#fbf6ec'], [.6, 1.95, 1.4, '#4caf50', '#f07a3a']]);
    return g;
  }

  // ===================== Nevado de Toluca =====================
  // Toda la joya es el volcán: las faldas con bosque de oyamel (tramos de bosque) y zacatonal (tramos de pradera);
  // arriba el borde del cráter, un anillo de picos de roca con nieve (los más altos atrás, el Fraile); dentro la
  // arena volcánica con la Laguna del Sol, la de la Luna y el Ombligo; la vereda en zigzag que sube, el
  // estacionamiento con coches y excursionistas.
  function nevado7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8030);
    const fo = k => k % 2 === 1;
    const outer = outerOf(nb, (q, rr, k) => fo(k) ? 'forest' : 'grass');
    floorBlend(g, FLOWER7, outer, 8030, 'grass');
    const cx = 0, cz = -.2, RIM = 1.25, busy = [{ x: cx, z: cz, r: RIM + .35 }];
    // la falda que sube al borde: anillo de lomas de tierra volcánica
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28; b.shape('ico1', V(cx + Math.cos(a) * (RIM + .15), T - .06, cz + Math.sin(a) * (RIM + .05)), V(.42, .26 + .1 * Math.max(0, -Math.sin(a)), .32), C('#a8946e'), { rot: E(0, -a, 0), jitter: .08, rand: r }); }
    // el piso del cráter, las lagunas y el Ombligo
    b.shape('cyl12', V(cx, T + .03, cz), V(RIM, .02, RIM * .9), C('#c9b896'));
    b.shape('cyl12', V(cx - .35, T + .045, cz + .15), V(.55, .02, .42), C('#3f98a8'));
    b.shape('cyl12', V(cx + .55, T + .045, cz - .3), V(.28, .02, .22), C('#5fb3c4'));
    b.shape('ico1', V(cx + .2, T + .03, cz - .05), V(.18, .14, .15), C('#8a7d6e'), { jitter: .1, rand: r });
    // el borde: picos de roca; más altos hacia atrás (norte), con nieve arriba
    const N = 34;
    for (let i = 0; i < N; i++) {
      const a = i / N * 6.28, x = cx + Math.cos(a) * RIM, z = cz + Math.sin(a) * RIM * .9;
      const back = Math.max(0, -Math.sin(a)), h = .25 + .45 * back + r() * .12, w = .3 + r() * .1;
      if (Math.sin(a) > .55 && i % 2) continue; // por enfrente, más bajito y con huecos para ver adentro
      b.shape('cone6', V(x, T, z), V(w, h * (Math.sin(a) > .3 ? .6 : 1), w * .8), C(['#7a6e62', '#8a7d6e', '#6e645a'][i % 3]), { rot: E(0, r() * 3, 0) });
      if (h > .38) b.shape('cone6', V(x, T + h * .6, z), V(w * .42, h * .4, w * .34), C('#f6f6f4'), { rot: E(0, r() * 3, 0) });
    }
    // nieve regada adentro de los picos de atrás
    for (let i = 0; i < 10; i++) { const a = Math.PI * (1.15 + r() * .7), d = RIM * (.8 + r() * .15); b.shape('cyl12', V(cx + Math.cos(a) * d, T + .045, cz + Math.sin(a) * d * .9), V(.1 + r() * .08, .01, .06), C('#f4f6f8')); }
    // excursionistas en la orilla de la laguna y en el borde
    for (let i = 0; i < 12; i++) { const a = r() * 6.28; person(b, cx - .35 + Math.cos(a) * .6, cz + .15 + Math.sin(a) * .48, i, .05); }
    // la vereda en zigzag que sube por el frente y el estacionamiento abajo
    const path = [[.9, 2.2], [.3, 1.85], [.8, 1.55], [.25, 1.25], [.55, .95]];
    for (let i = 0; i < path.length - 1; i++) { strip(b, path[i][0], path[i][1], path[i + 1][0], path[i + 1][1], .07, '#d8c8a6', T + .004); busyLine(busy, path[i][0], path[i][1], path[i + 1][0], path[i + 1][1], .08); person(b, path[i][0], path[i][1], i); }
    b.shape('box', V(1.15, T + .002, 2.05), V(.7, .012, .4), C('#a8a090'));
    for (let i = 0; i < 6; i++) carA(b, .9 + (i % 3) * .2, 1.95 + Math.floor(i / 3) * .2, Math.PI / 2, ['#fbf6ec', '#c8352e', '#3b6e8f', '#5a5a5a', '#f2c230', '#6aa86a'][i]);
    busy.push({ x: 1.15, z: 2.05, r: .4 });
    // las faldas: oyameles donde el tramo es de bosque y zacatón donde es de pradera
    const isForest = (x, z) => { const a = Math.atan2(z, x), k = ((Math.round((a / (Math.PI / 3)) - .5) % 6) + 6) % 6; return fo(k); };
    grove(b, r, busy, { step: .21, keep: .85, plant: (x, z) => { if (isForest(x, z)) fir(b, x, T, z, 1.3 + r() * .4, r); else for (let j = 0; j < 3; j++) b.shape('cone4', V(x + (j - 1) * .02, T, z + (j % 2) * .015), V(.016, .07 + r() * .03, .016), C(['#c9b46a', '#b8a45a'][j % 2]), { rot: E((j - 1) * .4, 0, (j - 1) * .35), sway: .6 }); busy.push({ x, z, r: .07 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cosmovitral =====================
  // En el centro de Toluca: la nave de vitrales (el Hombre Sol al frente) con el jardín botánico que se ve por el
  // techo de cristal, más grande; delante su plaza con fuente y gente; la Catedral al poniente; los Portales
  // (los arcos largos) al sur, del otro lado de la calle; casas alineadas en las calles de las orillas de pueblo y
  // jardines con jacarandas en las de pradera.
  function cosmoCore(b) {
    const r = rnd(214), GL = ['#e8433a', '#f2c230', '#2f6fb5', '#4caf50', '#f07a3a', '#9b59b6', '#2fa3d9', '#c8352e'];
    const X = .4, Z = .3, H = .26;
    b.shape('box', V(0, T - .002, 0), V(X * 2, .02, Z * 2), C('#7fae5a'));
    b.shape('box', V(0, T, 0), V(X * 2, .022, .06), C('#d8cab2'));
    b.shape('cyl12', V(-.15, T, -.12), V(.08, .022, .06), C('#5fb3c8'));
    for (let i = 0; i < 12; i++) { const x = (r() - .5) * .7, z = (r() - .5) * .5; if (Math.abs(z) > .05) parkTree(b, x, z, .55 + r() * .3, r); }
    const panel = (x, y, z, w, h, rotY) => b.shape('box', V(x, y, z), V(w, h, .012), C(GL[Math.floor(r() * GL.length)]).multiplyScalar(.85 + r() * .25), { rot: E(0, rotY, 0) });
    for (const s of [-1, 1]) {
      b.shape('box', V(0, T, s * Z), V(X * 2 + .02, H, .01), C('#2a2a30'));
      for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) panel(-X + .05 + i * .1, T + .01 + j * .085, s * (Z + .008), .088, .075, 0);
      b.shape('box', V(s * X, T, 0), V(.01, H, Z * 2), C('#2a2a30'));
      for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) panel(s * (X + .008), T + .01 + j * .085, -Z + .05 + i * .1, .088, .075, Math.PI / 2);
    }
    b.shape('cyl12', V(0, T + .13, Z + .02), V(.1, .01, .1), C('#f2c230'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('cyl12', V(0, T + .13, Z + .03), V(.065, .01, .065), C('#f07a1a'), { rot: E(Math.PI / 2, 0, 0) });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; b.shape('box', V(Math.cos(a) * .12, T + .13 + Math.sin(a) * .12, Z + .02), V(.03, .012, .008), C('#e8433a'), { rot: E(0, 0, a) }); }
    for (let i = 0; i <= 8; i++) bar(b, V(-X + i * .1, T + H, -Z), V(-X + i * .1, T + H, Z), .006, '#8a8a92');
    b.shape('box', V(0, T + H - .004, 0), V(X * 2, .004, Z * 2), C('#dfeef2'));
    for (const s of [-1, 1]) b.shape('box', V(0, T + H, s * Z), V(X * 2 + .03, .02, .02), C('#cfc8bc'));
  }
  function cosmovitral7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8040);
    const outer = outerOf(nb, (q, rr, k) => TP(k));
    floorBlend(g, FLOWER7, outer, 8040, byMid((x, z) => cornerGrass(x, z) ? 'grass' : 'town'));
    const KC = 2.3, cz = -.75, busy = [{ x: 0, z: cz, r: 1.0 }, { x: -.55, z: cz, r: .7 }, { x: .55, z: cz, r: .7 }];
    // la plaza de enfrente: fuente, bancas, gente
    b.shape('box', V(0, T - .001, .3), V(2.0, .012, .7), C('#e6e0d2'));
    b.shape('cyl12', V(0, T, .3), V(.18, .04, .18), C('#d8d0c0')); b.shape('cyl12', V(0, T + .008, .3), V(.15, .04, .15), C('#7fc8d8')); b.shape('cyl6', V(0, T + .04, .3), V(.02, .08, .02), C('#d8d0c0'));
    for (let i = 0; i < 6; i++) b.shape('box', V(-.8 + i * .32, T + .015, .58), V(.12, .015, .03), C('#5a4a3a'));
    for (let i = 0; i < 18; i++) { const x = (r() - .5) * 1.9, z = .05 + r() * .5; if (Math.hypot(x, z - .3) < .22) continue; person(b, x, z, i); }
    globero(b, r, .55, .15);
    busy.push({ x: -.5, z: .3, r: .5 }, { x: .5, z: .3, r: .5 });
    // la calle de enfrente y los Portales del otro lado: arcos largos con tiendas
    const SZ = .85;
    street(b, -2.2, SZ, 2.2, SZ, .22); busyLine(busy, -2.2, SZ, 2.2, SZ, .18);
    for (let i = 0; i < 5; i++) carA(b, -1.7 + i * .8 + r() * .1, SZ + (i % 2 ? .05 : -.05), 0, ['#fbf6ec', '#c8352e', '#3b6e8f', '#f2c230', '#5a5a5a'][i]);
    const PZ = 1.3, PW = 1.7;
    b.shape('box', V(0, T, PZ + .08), V(PW, .26, .3), C('#e8d6b0'));
    b.shape('box', V(0, T + .26, PZ + .08), V(PW + .02, .02, .32), C('#c8553d'));
    for (let i = 0; i < 14; i++) { const x = -PW / 2 + .06 + i * (PW - .12) / 13; b.shape('box', V(x, T, PZ - .075), V(.022, .13, .02), C('#f4ecd8')); if (i < 13) b.shape('box', V(x + .06, T + .1, PZ - .075), V(.1, .03, .02), C('#f4ecd8')); b.shape('box', V(x + .06, T + .17, PZ - .07), V(.05, .06, .006), C('#5f7385')); }
    for (let i = 0; i < 8; i++) person(b, -.8 + r() * 1.6, PZ - .2, i);
    busy.push({ x: -.45, z: PZ + .05, r: .35 }, { x: .45, z: PZ + .05, r: .35 }, { x: 0, z: PZ + .05, r: .35 });
    // la Catedral de Toluca al poniente, mirando a la plaza
    const kx = -1.55, kz = -.15;
    b.shape('box', V(kx, T, kz), V(.42, .3, .6), C('#d8c8a8'));
    b.shape('box', V(kx + .22, T, kz), V(.05, .4, .3), C('#e2d4b6'));
    b.shape('cyl12', V(kx, T + .3, kz - .05), V(.14, .1, .14), C('#d8c8a8')); b.shape('ico2', V(kx, T + .4, kz - .05), V(.14, .13, .14), C('#c8a86a')); b.shape('cyl6', V(kx, T + .52, kz - .05), V(.03, .07, .03), C('#e2d4b6'));
    for (const s of [-1, 1]) { b.shape('box', V(kx + .2, T, kz + s * .2), V(.1, .48, .1), C('#e2d4b6')); b.shape('ico1', V(kx + .2, T + .52, kz + s * .2), V(.05, .06, .05), C('#c8a86a')); }
    busy.push({ x: kx, z: kz, r: .42 });
    // casas alineadas en la calle del noroeste y jardines con jacarandas en las esquinas de pradera
    street(b, -2.3, -1.25, -1.0, -1.25); busyLine(busy, -2.3, -1.25, -1.0, -1.25, .17);
    rowHouses(b, r, busy, -2.3, -1.42, -1.0, -1.42, 0, 1, { h: [.16, .26] });
    rowHouses(b, r, busy, -2.3, -1.08, -1.2, -1.08, 0, -1, { h: [.16, .22] });
    rowHouses(b, r, busy, -.95, 2.25, .95, 2.25, 0, 1, { h: [.18, .28] });
    grove(b, r, busy, { step: .27, keep: .8, test: (x, z) => cornerGrass(x, z) || (z < -1.2 && x > -.9), plant: (x, z) => { (r() < .5 ? jacaranda : parkTree)(b, x, z, 1.05 + r() * .35, r); busy.push({ x, z, r: .09 }); } });
    barrio(b, FLOWER7, busy, r, outer, { n: 2, inset: .72, fade: true, h: [.14, .24] });
    g.add(mesh(b));
    g.add(scaled(cosmoCore, KC, 0, cz));
    return g;
  }

  // ===================== Torres de Satélite =====================
  // Las cinco torres de colores, altísimas, en su isla en medio del Periférico, que cruza la joya de norte a sur
  // con muchos carriles y coches en los dos sentidos; un puente peatonal; a los lados Ciudad Satélite: casas con
  // jardín alineadas en calles curvas y jacarandas, y la plaza comercial con su estacionamiento al oriente.
  function satelite7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8050);
    const outer = outerOf(nb, (q, rr, k) => TP(k));
    floorBlend(g, FLOWER7, outer, 8050, byMid((x, z) => cornerGrass(x, z) ? 'grass' : 'town'));
    const busy = [];
    // el Periférico: dos cuerpos que se abren alrededor de la isla de las torres
    // cada cuerpo: se abre a .8 del centro y se cierra a .3 en las puntas (para no salirse de la huella)
    const lane = (s2, dir) => {
      const P = [[s2 * .3, -2.6], [s2 * .8, -1.85], [s2 * .8, 1.85], [s2 * .3, 2.6]];
      for (let i = 0; i < 3; i++) { const [x0, z0] = P[i], [x1, z1] = P[i + 1]; strip(b, x0, z0, x1, z1, .46, '#8f8a80', T + .002); busyLine(busy, x0, z0, x1, z1, .28); for (let t = 0; t < 1; t += .1) for (const o of [-.08, .08]) b.shape('box', V(x0 + (x1 - x0) * t + o, T + .009, z0 + (z1 - z0) * t), V(.008, .002, .05), C('#f2efe6'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); }
      for (let i = 0; i < 12; i++) { const z = -1.8 + r() * 3.6; carA(b, s2 * .8 + (Math.floor(r() * 3) - 1) * .14, z, Math.PI / 2 * dir, ['#fbf6ec', '#c8352e', '#3b6e8f', '#5a5a5a', '#f2c230', '#6aa86a', '#e9e3d6'][i % 7]); }
    };
    lane(-1, 1); lane(1, -1);
    // la isla de las torres: pasto, la explanada de concreto y las cinco torres
    b.shape('box', V(0, T - .001, 0), V(.95, .012, 3.6), C('#9cc07a'));
    b.shape('box', V(0, T + .004, -.1), V(.8, .014, 1.3), C('#e6e0d2'));
    const TW = [[-.2, -.4, 1.95, '#c8352e', .3], [.0, .05, 1.6, '#f2c230', 1.4], [.22, -.45, 1.45, '#fbf6ec', 2.1], [.25, .25, 1.2, '#2f6fb5', .8], [-.25, .35, 1.0, '#f07a3a', 2.6]];
    for (const [x, z, h, col, rot] of TW) {
      b.shape('prism3', V(x, T, z), V(.17, h, .17), C(col), { rot: E(0, rot, 0) });
      for (let y = .15; y < h; y += .18) b.shape('prism3', V(x, T + y, z), V(.175, .015, .175), C(col).multiplyScalar(.88), { rot: E(0, rot, 0) });
    }
    for (let i = 0; i < 8; i++) person(b, (r() - .5) * .6, .55 + r() * .2, i);
    busy.push({ x: 0, z: 0, r: .6 });
    for (let z = -1.7; z <= 1.7; z += .35) if (Math.abs(z) > .8) { parkTree(b, (r() - .5) * .4, z, 1.0, r); }
    // el puente peatonal que cruza todo
    const BZ = 1.35; strip(b, -1.4, BZ, 1.4, BZ, .08, '#d8d0c0', T + .28, .02); for (const x of [-1.35, -.4, .4, 1.35]) b.shape('box', V(x, T, BZ), V(.04, .28, .04), C('#b8b0a2'));
    for (const s of [-1, 1]) b.shape('box', V(s * 1.4, T, BZ), V(.1, .28, .12), C('#b8b0a2'));
    // Ciudad Satélite al poniente: casas con jardín en calles curvas
    for (const [cx0, side] of [[-1.85, -1]]) for (let k = 0; k < 3; k++) {
      const zc = -1.6 + k * 1.3; street(b, cx0 + .35 * side, zc - .5, cx0 - .2 * side, zc + .5, .14); busyLine(busy, cx0 + .35 * side, zc - .5, cx0 - .2 * side, zc + .5, .12);
    }
    grove(b, r, busy, { step: .27, keep: .9, test: (x, z) => x < -1.15, plant: (x, z) => { if (r() < .6 && !cornerGrass(x, z)) { house(b, x, T, z, .15, .13, .12 + r() * .05, COYO[Math.floor(r() * COYO.length)], Math.PI / 2 + (r() - .5) * .4, r, 'gable'); b.shape('box', V(x + .1, T + .002, z), V(.06, .004, .14), C('#8fbf6a')); busy.push({ x, z, r: .1 }); } else { jacaranda(b, x, z, 1.0 + r() * .3, r); busy.push({ x, z, r: .08 }); } } });
    // la plaza comercial al oriente: la caja grande con su letrero y el estacionamiento lleno
    const mx = 1.75, mz = -.5;
    b.shape('box', V(mx, T, mz), V(.6, .24, 1.1), C('#e8e2d6')); b.shape('box', V(mx, T + .24, mz), V(.62, .02, 1.12), C('#c9c2b4'));
    b.shape('box', V(mx - .305, T + .14, mz), V(.006, .06, .5), C('#c8352e'));
    for (let i = 0; i < 5; i++) b.shape('box', V(mx - .302, T + .02, mz - .4 + i * .2), V(.006, .1, .1), C('#5f7385'));
    busy.push({ x: mx, z: mz - .3, r: .45 }, { x: mx, z: mz + .3, r: .45 });
    for (let x = 1.25; x <= 2.3; x += .11) for (let z = .3; z <= 1.7; z += .26) { if (!inF(x, z, .1) || hits(busy, x, z)) continue; b.shape('box', V(x + .055, T + .003, z), V(.004, .002, .11), C('#f2efe6')); if (r() < .7) b.shape('box', V(x, T + .004, z), V(.045, .03, .09), C(['#e9e3d6', '#c8352e', '#3b6e8f', '#5a5a5a', '#f2c230'][Math.floor(r() * 5)])); }
    grove(b, r, busy, { step: .3, keep: .7, test: (x, z) => x > 1.15, plant: (x, z) => { jacaranda(b, x, z, 1.0 + r() * .3, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ---------- segunda tanda ----------
  // ===================== Acueducto del Padre Tembleque =====================
  // La arquería altísima de cantera cruza la joya de oriente a poniente sobre la barranca (los arcos más altos en
  // medio, donde la barranca es honda, y más bajos hacia las orillas); abajo el arroyo con piedras y sauces; el
  // llano con magueyales en hileras, nopales y pirules, un pastor con borregos, el mirador con visitantes y el
  // camino de terracería; el pueblo en las orillas de pueblo.
  function acueducto7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8060);
    const outer = outerOf(nb, (q, rr, k) => TP(k));
    floorBlend(g, FLOWER7, outer, 8060, byMid((x, z) => cornerGrass(x, z) ? 'grass' : 'town'));
    const busy = [], ST = '#d8c4a0', ST2 = '#c4ae88', AZ = -.35, L = 4.1, N = 17, sp = L / N, pw = .1;
    // la barranca de norte a sur bajo los arcos: el cauce oscuro, el arroyo, piedras y sauces
    b.shape('box', V(.05, T - .003, 0), V(.9, .014, 5.2), C('#9a8262'));
    b.shape('box', V(.05, T + .001, 0), V(.16, .014, 5.2), C('#7fb8c8'));
    for (let i = 0; i < 16; i++) { const z = -2.4 + i * .32, x = .05 + (r() - .5) * .6; if (inF(x, z, .1)) b.shape('ico0', V(x, T + .02, z), V(.05 + r() * .04, .035, .05), C('#8a7d6e'), { rot: E(r(), r(), r()) }); }
    for (let i = 0; i < 6; i++) { const z = -2 + i * .8, x = .05 + (i % 2 ? .35 : -.35); if (inF(x, z, .1)) { b.shape('trunk', V(x, T, z), V(.02, .1, .02), C('#6e5640')); b.shape('oct1', V(x, T + .16, z), V(.09, .1, .09), C('#8fae5a'), { sway: .7 }); } }
    for (let z = -2.5; z <= 2.5; z += .3) busy.push({ x: .05, z, r: .42 });
    // la arquería: pilares, arcos de medio punto, enjutas y el canal arriba
    const top = x => T + 1.05 - .62 * (x / (L / 2)) ** 2;
    for (let i = 0; i <= N; i++) {
      const x = -L / 2 + i * sp, yT = Math.min(top(x - sp / 2), top(x + sp / 2)), rr = (sp - pw) / 2, ys = yT - .07 - rr;
      b.shape('box', V(x, T, AZ), V(pw, ys - T, .13), C(ST)); b.shape('box', V(x, T, AZ), V(pw + .04, .07, .17), C(ST2));
      b.shape('box', V(x, ys - .02, AZ), V(pw + .02, .02, .14), C(ST2));
    }
    for (let i = 0; i < N; i++) {
      const cx = -L / 2 + (i + .5) * sp, yT = top(cx), rr = (sp - pw) / 2, ys = yT - .07 - rr;
      for (let k = 0; k < 7; k++) { const a0 = k / 7 * Math.PI, a1 = (k + 1) / 7 * Math.PI; bar(b, V(cx + Math.cos(a0) * rr, ys + Math.sin(a0) * rr, AZ), V(cx + Math.cos(a1) * rr, ys + Math.sin(a1) * rr, AZ), .035, ST2, .13); }
      for (const s of [-1, 1]) b.shape('box', V(cx + s * (rr * .75 + pw * .3), ys + rr * .55, AZ), V(rr * .5 + pw * .6, yT - ys - rr * .55, .13), C(ST));
      b.shape('box', V(cx, ys + rr, AZ), V(sp * .4, yT - ys - rr, .13), C(ST));
      b.shape('box', V(cx, yT, AZ), V(sp + .01, .04, .16), C(ST2));
      b.shape('box', V(cx, yT + .04, AZ), V(sp, .014, .06), C('#7fb8c8'));
    }
    busyLine(busy, -L / 2, AZ, L / 2, AZ, .14);
    // el camino de terracería que pasa bajo un arco, con una carreta
    strip(b, -1.0, 2.3, -.45, -2.4, .14, '#c9b48a', T + .002); busyLine(busy, -1.0, 2.3, -.45, -2.4, .12);
    b.shape('box', V(-.82, T + .04, 1.0), V(.1, .06, .16), C('#8a6a4a')); for (const s of [-1, 1]) b.shape('cyl12', V(-.82 + s * .06, T + .04, 1.0), V(.04, .008, .04), C('#5a4632'), { rot: E(0, 0, Math.PI / 2) });
    // el mirador con visitantes
    b.shape('box', V(.95, T, .55), V(.4, .03, .25), C('#d8cbb0')); for (let i = 0; i < 6; i++) person(b, .8 + i * .06, .5 + (i % 2) * .08, i, .03); busy.push({ x: .95, z: .55, r: .25 });
    // el pastor con sus borregos
    for (let i = 0; i < 9; i++) { const x = 1.4 + (r() - .5) * .5, z = 1.3 + (r() - .5) * .35; b.shape('oct1', V(x, T + .03, z), V(.035, .025, .045), C('#f2ede0')); b.shape('oct1', V(x, T + .04, z + .04), V(.014, .014, .016), C('#3a3a3a')); }
    person(b, 1.15, 1.25, 4); busy.push({ x: 1.4, z: 1.3, r: .35 });
    // magueyal en hileras, nopales y pirules
    for (let x = -2.4; x <= 2.4; x += .2) for (let z = -2.5; z <= 2.5; z += .22) { if (!inF(x, z, .08) || hits(busy, x, z) || ((x * 3 + z) % 1.6 + 1.6) % 1.6 > .9) continue; agave(b, x, T, z, 1.25, r); busy.push({ x, z, r: .08 }); }
    barrio(b, FLOWER7, busy, r, outer, { n: 2, inset: .72, fade: true });
    valley(b, r, busy, () => true, .6);
    g.add(mesh(b));
    return g;
  }

  // ===================== Templo de Tepotzotlán =====================
  // El templo de San Francisco Javier (fachada churrigueresca dorada, torre de tres cuerpos, cúpula) más grande,
  // con el Colegio jesuita a un lado (claustro de arcos con su naranjo); el atrio con barda, cruz y pirules; la
  // plaza con kiosko, puestos y gente; portales y casas alineadas en las calles de pueblo.
  function tepoCore(b) {
    const CANT = '#e2c896', CANT2 = '#cfae78', W = '#efe4cc';
    // nave y colegio a un lado
    b.shape('box', V(.05, T, -.3), V(.24, .2, .5), C(W));
    b.gable(.05, T + .2, -.3, .5, .25, .06, C('#c4a070'), Math.PI / 2);
    b.shape('box', V(-.3, T, -.3), V(.3, .14, .34), C(W));
    for (let i = 0; i < 4; i++) b.shape('box', V(-.41 + i * .07, T + .06, -.128), V(.03, .05, .004), C('#5a4a3a'));
    // fachada churrigueresca: tablero dorado con estípites y nichos
    const fz = -.05;
    b.shape('box', V(.05, T, fz), V(.26, .28, .03), C(CANT));
    for (let i = 0; i < 4; i++) { const x = -.06 + i * .073; b.shape('box', V(x, T + .03, fz + .018), V(.016, .22, .012), C(CANT2)); for (let k = 0; k < 4; k++) b.shape('box', V(x, T + .06 + k * .05, fz + .025), V(.026, .012, .008), C('#f2d9a6')); }
    for (const [x, y] of [[.015, .14], [.085, .14], [.05, .2], [.015, .08], [.085, .08]]) b.shape('box', V(x, T + y, fz + .02), V(.022, .035, .006), C('#8a6a4a'));
    b.shape('box', V(.05, T, fz + .018), V(.05, .07, .006), C('#4a3a2e'));
    b.shape('cone4', V(.05, T + .28, fz), V(.13, .06, .015), C(CANT));
    // torre de tres cuerpos, cada uno más fino y labrado
    const tx = .25, tz = -.08;
    b.shape('box', V(tx, T, tz), V(.1, .28, .1), C(W));
    let y = T + .28, w = .1;
    for (let k = 0; k < 3; k++) {
      b.shape('box', V(tx, y, tz), V(w, .09, w), C(CANT));
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) b.shape('box', V(tx + dx * w * .5, y + .02, tz + dz * w * .5), V(dz ? w * .4 : .006, .05, dx ? w * .4 : .006), C('#4a3a2e'));
      b.shape('box', V(tx, y + .09, tz), V(w * 1.1, .012, w * 1.1), C(CANT2));
      y += .1; w *= .82;
    }
    b.shape('ico1', V(tx, y, tz), V(.035, .05, .035), C('#c4a070'));
    b.shape('box', V(tx, y + .05, tz), V(.004, .05, .004), C('#5a4632'));
    // cúpula de azulejo con linternilla
    b.shape('cyl12', V(.05, T + .2, -.45), V(.08, .05, .08), C(W));
    b.shape('ico2', V(.05, T + .25, -.45), V(.08, .08, .08), C('#e8b860'));
    b.shape('cyl12', V(.05, T + .32, -.45), V(.02, .04, .02), C(W));
  }
  function tepotzotlan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8070);
    const outer = outerOf(nb, (q, rr, k) => TP(k));
    floorBlend(g, FLOWER7, outer, 8070, byMid((x, z) => cornerGrass(x, z) ? 'grass' : 'town'));
    const KT = 2.5, tz = -.85, busy = [{ x: 0, z: tz - .5, r: .85 }, { x: .6, z: tz - .1, r: .4 }, { x: -.75, z: tz - .6, r: .5 }];
    // el Colegio: claustro cuadrado con arcos y el patio con su naranjo, al poniente
    const cx = -1.45, cz = -.75;
    b.shape('box', V(cx, T - .001, cz), V(.8, .012, .8), C('#d8cfbf'));
    for (const [dx, dz, w, d] of [[0, -.35, .8, .12], [0, .35, .8, .12], [-.35, 0, .12, .8], [.35, 0, .12, .8]]) { b.shape('box', V(cx + dx, T, cz + dz), V(w, .22, d), C('#efe4cc')); b.shape('box', V(cx + dx, T + .22, cz + dz), V(w + .02, .02, d + .02), C('#c8553d')); }
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { b.shape('box', V(cx - .2 + i * .1, T + .03, cz + s * .285), V(.05, .08, .004), C('#8a7a64')); b.shape('box', V(cx + s * .285, T + .03, cz - .2 + i * .1), V(.004, .08, .05), C('#8a7a64')); }
    b.shape('cyl12', V(cx, T, cz), V(.06, .03, .06), C('#cfc4ae')); b.shape('trunk', V(cx + .12, T, cz + .1), V(.016, .1, .016), C('#6e5640')); b.shape('oct1', V(cx + .12, T + .15, cz + .1), V(.08, .07, .08), C('#4f8a3a')); for (let i = 0; i < 5; i++) b.shape('ico0', V(cx + .12 + (r() - .5) * .1, T + .14 + r() * .06, cz + .1 + (r() - .5) * .1), V(.012, .012, .012), C('#f29a1e'));
    busy.push({ x: cx, z: cz, r: .55 });
    // el atrio: barda con su portada, cruz atrial, pirules y gente
    const az = .1;
    b.shape('box', V(0, T - .001, az), V(1.5, .012, .9), C('#cfc4ae'));
    for (const [x0, z0, x1, z1] of [[-.75, az - .45, -.75, az + .45], [.75, az - .45, .75, az + .45], [-.75, az + .45, -.15, az + .45], [.15, az + .45, .75, az + .45]]) strip(b, x0, z0, x1, z1, .04, '#efe4cc', T, .07);
    for (const s of [-1, 1]) b.shape('box', V(s * .15, T, az + .45), V(.06, .16, .06), C('#e2c896'));
    b.shape('box', V(0, T, az), V(.08, .04, .08), C('#cfae78')); b.shape('box', V(0, T + .04, az), V(.02, .18, .02), C('#cfae78')); b.shape('box', V(0, T + .17, az), V(.09, .02, .02), C('#cfae78'));
    for (const [x, z] of [[-.5, az - .2], [-.5, az + .25], [.5, az - .2], [.5, az + .25]]) { parkTree(b, x, z, 1.25, r); busy.push({ x, z, r: .1 }); }
    for (let i = 0; i < 12; i++) person(b, (r() - .5) * 1.2, az + (r() - .5) * .7, i);
    busy.push({ x: -.4, z: az, r: .5 }, { x: .4, z: az, r: .5 });
    // la plaza con kiosko, puestos y gente
    const pz = 1.3;
    b.shape('box', V(0, T - .001, pz), V(1.7, .012, .6), C('#e2d6c0'));
    b.shape('cyl12', V(.3, T, pz), V(.16, .04, .16), C('#efe4cc')); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; b.shape('cyl6', V(.3 + Math.cos(a) * .13, T + .04, pz + Math.sin(a) * .13), V(.008, .14, .008), C('#f4f0e6')); } b.shape('cone6', V(.3, T + .18, pz), V(.18, .09, .18), C('#3a8f6a'));
    for (let i = 0; i < 4; i++) stall(b, -.75 + i * .22, pz + .1, 0, ['#e84a8a', '#2fa3d9', '#f2c230', '#4caf50'][i]);
    for (let i = 0; i < 12; i++) person(b, (r() - .5) * 1.5, pz + (r() - .5) * .45, i + 3);
    busy.push({ x: 0, z: pz, r: .55 }, { x: -.6, z: pz, r: .35 }, { x: .6, z: pz, r: .35 });
    // portales y casas alineadas en las calles de pueblo
    rowHouses(b, r, busy, -.95, 1.78, .95, 1.78, 0, -1, { h: [.2, .28], gable: .1 });
    street(b, 1.0, -2.0, 1.0, .9); busyLine(busy, 1.0, -2.0, 1.0, .9, .17);
    rowHouses(b, r, busy, 1.18, -1.9, 1.18, .8, 1, 0, { h: [.16, .24] });
    rowHouses(b, r, busy, -2.2, .45, -1.0, .45, 0, 1, { h: [.16, .24] });
    grove(b, r, busy, { step: .28, keep: .8, test: cornerGrass, plant: (x, z) => { (r() < .5 ? jacaranda : parkTree)(b, x, z, 1.05 + r() * .3, r); busy.push({ x, z, r: .09 }); } });
    barrio(b, FLOWER7, busy, r, outer, { n: 2, inset: .72, fade: true });
    g.add(mesh(b));
    g.add(scaled(tepoCore, KT, -.12, tz + .1));
    return g;
  }

  // ===================== Malinalco =====================
  // El cerro de los Ídolos ocupa el poniente y el norte: peñas, encinos y la terraza tallada con el templo redondo
  // (techo de zacate, la boca de serpiente) y los otros edificios; la escalinata larga baja en zigzag hasta el
  // pueblo; el pueblo de teja al oriente con el convento agustino y su atrio; huertas y milpa al sur.
  function malinalco7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8080);
    const own = k => k === 0 || k === 4 ? 'town' : k === 3 ? 'forest' : 'grass';
    const outer = outerOf(nb, (q, rr, k) => own(k));
    floorBlend(g, FLOWER7, outer, 8080, byMid((x, z) => x > .8 && z > -1.2 ? 'town' : 'grass'));
    const hx = -.55, hz = -.7, busy = [{ x: hx, z: hz, r: 1.2 }, { x: hx - .6, z: hz + .5, r: .6 }];
    // el cerro: una peña grande y lomas, con encinos en las laderas
    b.shape('ico2', V(hx, T - .1, hz), V(1.25, .85, .95), C('#a8907a'), { jitter: .07, rand: r });
    b.shape('ico1', V(hx - .85, T - .05, hz + .55), V(.6, .45, .5), C('#9a8470'), { jitter: .1, rand: r });
    b.shape('ico1', V(hx + .7, T - .05, hz - .55), V(.55, .5, .45), C('#b09a82'), { jitter: .1, rand: r });
    const hy = (x, z) => T - .1 + .85 * Math.sqrt(Math.max(0, 1 - ((x - hx) / 1.25) ** 2 - ((z - hz) / .95) ** 2));
    for (let i = 0; i < 40; i++) { const a = r() * 6.28, k = .35 + r() * .6, x = hx + Math.cos(a) * 1.2 * k, z = hz + Math.sin(a) * .9 * k; if (!inF(x, z, .1) || Math.hypot(x - hx, z - (hz + .1)) < .35) continue; b.shape('oct1', V(x, hy(x, z) - .02, z), V(.08, .05, .08), C(['#5f8f4a', '#6f9f55', '#4f7f42'][i % 3]), { sway: .3 }); }
    // la terraza tallada con el templo redondo y dos edificios más
    const ty = hy(hx, hz + .1) - .02, tx = hx, tz = hz + .1;
    b.shape('box', V(tx, ty - .03, tz), V(.75, .05, .45), C('#b8a088'));
    b.shape('cyl12', V(tx, ty, tz), V(.16, .14, .16), C('#c4ae94')); b.shape('box', V(tx, ty, tz + .15), V(.07, .1, .02), C('#2a1e18'));
    b.shape('cone8', V(tx, ty + .14, tz), V(.22, .24, .22), C('#d8b86a'));
    for (const s of [-1, 1]) b.shape('ico0', V(tx + s * .12, ty + .01, tz + .18), V(.04, .045, .06), C('#9a8470'));
    for (const s of [-1, 1]) { b.shape('box', V(tx + s * .3, ty, tz - .05), V(.14, .08, .14), C('#b8a088')); b.shape('cone4', V(tx + s * .3, ty + .08, tz - .05), V(.12, .08, .12), C('#d8b86a')); }
    for (let i = 0; i < 6; i++) person(b, tx - .25 + i * .1, tz + .17, i, ty - T);
    // la escalinata en zigzag que baja al pueblo
    const st = [[tx + .1, tz + .25], [tx + .45, tz + .55], [tx + .1, tz + .85], [tx + .6, tz + 1.15], [.75, .9]];
    for (let i = 0; i < st.length - 1; i++) { const [x0, z0] = st[i], [x1, z1] = st[i + 1], n = 8; for (let k = 0; k < n; k++) { const t = k / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; b.shape('box', V(x, hy(x, z) - .02, z), V(.08, .03, .06), C('#c9b49a'), { rot: E(0, -Math.atan2(z1 - z0, x1 - x0), 0) }); } person(b, x0, z0, i, hy(x0, z0) - T); }
    // el pueblo de teja al oriente, con calles y el convento agustino
    const kx = 1.5, kz = .55;
    b.shape('box', V(kx, T - .001, kz + .35), V(.7, .012, .45), C('#d8cfbf'));
    b.shape('box', V(kx, T, kz - .1), V(.26, .26, .55), C('#efe4cc')); b.gable(kx, T + .26, kz - .1, .6, .3, .08, C('#c8553d'), Math.PI / 2);
    b.shape('box', V(kx + .17, T, kz + .1), V(.1, .42, .1), C('#efe4cc')); b.shape('ico1', V(kx + .17, T + .45, kz + .1), V(.05, .06, .05), C('#c8553d'));
    b.shape('box', V(kx - .35, T, kz - .2), V(.4, .18, .35), C('#e8dcc4')); for (let i = 0; i < 4; i++) b.shape('box', V(kx - .5 + i * .1, T + .03, kz - .02), V(.05, .08, .004), C('#8a7a64'));
    b.shape('box', V(kx, T, kz + .35), V(.03, .14, .03), C('#e2c896')); b.shape('box', V(kx, T + .12, kz + .35), V(.07, .015, .015), C('#e2c896'));
    for (let i = 0; i < 5; i++) person(b, kx - .25 + i * .12, kz + .45, i);
    busy.push({ x: kx, z: kz, r: .45 }, { x: kx - .35, z: kz - .2, r: .3 });
    street(b, .7, -.5, 2.3, -.5); busyLine(busy, .7, -.5, 2.3, -.5, .16);
    rowHouses(b, r, busy, .75, -.67, 2.3, -.67, 0, 1, { gable: .85, cols: ['#fbf4e6', '#f6d36b', '#e98a5b', '#f4a6b8', '#fbf4e6'] });
    rowHouses(b, r, busy, .9, -.33, 2.3, -.33, 0, -1, { gable: .85, cols: ['#fbf4e6', '#f6d36b', '#e98a5b', '#fbf4e6'] });
    barrio(b, FLOWER7, busy, r, outer, { n: 2, inset: .72, fade: true });
    // huertas y milpa al sur
    grove(b, r, busy, { step: .24, keep: .85, test: (x, z) => z > .5 || x < -1.5, plant: (x, z) => { const t = r(); if (z > .9 && t < .5) for (let k = 0; k < 3; k++) b.shape('cone4', V(x + (k - 1) * .04, T, z), V(.012, .12, .012), C('#7fa84a')); else parkTree(b, x, z, 1.0 + r() * .3, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Valle de Bravo =====================
  // La presa al sur (sus tramos de agua) con veleros que dan vueltas, lanchas y el muelle; el pueblo blanco de
  // teja en la ladera del noroeste, con calles que bajan y la parroquia de dos torres; la Peña al noreste con su
  // bosque de pinos y el parapente que planea; pinos al norte.
  function valle7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8090);
    const own = k => k <= 2 ? 'water' : k === 3 ? 'town' : 'forest';
    const outer = outerOf(nb, (q, rr, k) => own(k));
    const wet = (x, z) => z > .25 - x * .15;
    floorBlend(g, FLOWER7, outer, 8090, byMid((x, z) => wet(x, z) ? 'water' : x < -.3 ? 'town' : 'forest'));
    const YW = T * .4, busy = [];
    for (let x = -2.5; x <= 2.5; x += .2) for (let z = -2.6; z <= 2.6; z += .2) if (wet(x, z - .15)) busy.push({ x, z, r: .1 });
    // el muelle y el malecón con lanchas
    strip(b, -1.4, .3, .4, .05, .14, '#d8cfbf', T + .003); busyLine(busy, -1.4, .3, .4, .05, .1);
    for (const [x, z] of [[-.9, .55], [-.2, .45]]) { strip(b, x, z - .25, x + .05, z + .25, .08, '#a0703f', T - .005, .015); for (const s of [-1, 1]) { b.shape('box', V(x + s * .1, YW, z + .15), V(.05, .025, .14), C(['#2f6fb5', '#e84a3a'][s > 0 ? 1 : 0])); } }
    // el pueblo: calles que bajan, casas blancas con teja, la parroquia
    for (const [x0, z0, x1, z1] of [[-2.0, -1.1, -1.0, .2], [-1.2, -1.8, -.2, -.2]]) { street(b, x0, z0, x1, z1, .14); busyLine(busy, x0, z0, x1, z1, .13); }
    const pk = [-1.25, -.75];
    b.shape('box', V(pk[0], T, pk[1]), V(.24, .26, .4), C('#fbf6ec')); b.gable(pk[0], T + .26, pk[1], .44, .27, .08, C('#c8553d'), Math.PI / 2);
    for (const s of [-1, 1]) { b.shape('box', V(pk[0] + s * .09, T, pk[1] + .22), V(.08, .42, .08), C('#fbf6ec')); b.shape('cone4', V(pk[0] + s * .09, T + .42, pk[1] + .22), V(.06, .1, .06), C('#c8553d')); }
    busy.push({ x: pk[0], z: pk[1], r: .3 });
    grove(b, r, busy, { step: .2, keep: .9, test: (x, z) => x < -.2 && !wet(x, z - .2), plant: (x, z) => { house(b, x, T, z, .14, .12, .1 + r() * .05, r() < .8 ? '#fbf6ec' : '#f6e6c4', .5 + (r() - .5) * .2, r, 'gable'); busy.push({ x, z, r: .09 }); } });
    // la Peña: roca grande con pinos
    const px = 1.5, pz = -1.1;
    b.shape('ico2', V(px, T - .05, pz), V(.55, .75, .45), C('#8a7d6e'), { jitter: .12, rand: r });
    busy.push({ x: px, z: pz, r: .5 });
    grove(b, r, busy, { step: .21, keep: .85, test: (x, z) => x >= -.2 && !wet(x, z - .2), plant: (x, z) => { fir(b, x, T, z, 1.2 + r() * .4, r); busy.push({ x, z, r: .07 }); } });
    g.add(mesh(b));
    // veleros, lanchas y el parapente, en movimiento
    const boats = ['#fbf6ec', '#f2c230', '#e84a8a', '#2fa3d9', '#fbf6ec'].map((sail, i) => {
      const vb = new Builder();
      vb.shape('box', V(0, 0, 0), V(.06, .035, .18), C(i % 2 ? '#fbf6ec' : '#2f6fb5'));
      vb.shape('box', V(0, .03, .01), V(.007, .26, .007), C('#5a4632'));
      vb.shape('cone4', V(0, .05, .03), V(.008, .22, .1), C(sail));
      const m = mesh(vb); g.add(m); return m;
    });
    const pb = new Builder();
    pb.shape('box', V(0, .14, 0), V(.32, .012, .1), C('#e8433a'));
    for (const s of [-1, 1]) bar(pb, V(s * .14, .14, 0), V(0, 0, 0), .003, '#3a3a3a');
    pb.shape('box', V(0, -.05, 0), V(.02, .05, .02), C('#2f6fb5'));
    const pg = mesh(pb); g.add(pg);
    g.userData.update = t => {
      boats.forEach((m, i) => { const a = t * .08 + i * 1.25; m.position.set(.2 + Math.cos(a) * 1.3, YW + .01, 1.45 + Math.sin(a) * .7); m.rotation.y = -a; m.rotation.z = Math.sin(t * 1.5 + i) * .05; });
      const a = t * .15; pg.position.set(.6 + Math.cos(a) * 1.0, 1.4 + Math.sin(t * .4) * .1, -.2 + Math.sin(a) * .8); pg.rotation.y = -a; pg.rotation.z = .25;
    };
    return g;
  }

  // ===================== Templo de Quetzalcóatl (la Ciudadela) =====================
  // La Ciudadela: la plaza hundida enorme cercada por los terraplenes con sus plataformas encima; el templo de
  // talud y tablero con las cabezas de serpiente emplumada y de Tláloc (el de siempre, más grande) al fondo, con
  // la plataforma adosada; el altar en medio, turistas, vendedores y, por fuera, la Calzada de los Muertos y el valle.
  function quetzalCore(b) {
    const ST = '#a8906a', ST2 = '#b8a07a';
    let w = .66, y = T; const z0 = -.12;
    for (let i = 0; i < 6; i++) {
      b.shape('frustum4', V(0, y, z0), V(w, .025, w), C(ST));
      b.shape('box', V(0, y + .025, z0), V(w * .8, .035, w * .8), C(ST2));
      b.shape('box', V(0, y + .06, z0), V(w * .82, .006, w * .82), C('#8a7458'));
      // cabezas en el tablero del frente: serpiente (con colmillos) y Tláloc (anteojeras), alternadas
      const n = Math.max(2, Math.round(w * 8)), zf = z0 + w * .4 + .012;
      for (let k = 0; k < n; k++) {
        const x = -w * .36 + k * (w * .72 / (n - 1)); if (Math.abs(x) < .07) continue;
        if (k % 2) { b.shape('ico1', V(x, y + .043, zf), V(.016, .015, .02), C('#d8d0bc')); b.shape('box', V(x, y + .03, zf + .016), V(.014, .006, .004), C('#fbf6ec')); }
        else { b.shape('box', V(x, y + .03, zf - .004), V(.026, .026, .014), C('#9a8a70')); for (const s of [-1, 1]) b.shape('cyl12', V(x + s * .007, y + .046, zf + .004), V(.006, .004, .006), C('#e8e0cc'), { rot: E(Math.PI / 2, 0, 0) }); }
      }
      y += .061; w *= .84;
    }
    // escalinata al frente con alfardas y una gran cabeza de serpiente a cada lado
    const zb = z0 + .33 + .03, zt = z0 + w * .45;
    bar(b, V(0, T, zb), V(0, y, zt), .13, '#d8c8a6', .02);
    for (const s of [-1, 1]) {
      bar(b, V(s * .075, T, zb), V(s * .075, y, zt), .02, '#8a7458', .03);
      for (let k = 0; k < 4; k++) { const t = (k + .5) / 4; b.shape('ico1', V(s * .085, T + (y - T) * t + .015, zb + (zt - zb) * t + .015), V(.022, .02, .028), C('#e2dac6')); b.shape('box', V(s * .085, T + (y - T) * t + .003, zb + (zt - zb) * t + .04), V(.018, .008, .006), C('#c8352e')); }
    }
  }
  function quetzalcoatl7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8100);
    const outer = outerOf(nb, (q, rr, k) => TP(k));
    floorBlend(g, FLOWER7, outer, 8100, byMid((x, z) => cornerGrass(x, z) ? 'grass' : 'town'));
    const busy = [];
    // la plaza hundida y los terraplenes alrededor (oriente, sur y poniente; al norte el templo)
    const PX = .1, PZ = .1, W = 2.3, D = 2.2;
    b.shape('box', V(PX, T - .002, PZ), V(W, .012, D), C('#cbb894'));
    for (const [x, z, w, d] of [[PX - W / 2 - .17, PZ, .34, D + .3], [PX + W / 2 + .17, PZ, .34, D + .3], [PX, PZ + D / 2 + .17, W + .68, .34]]) {
      if (!inF(x, z, -.2)) continue;
      b.shape('frustum4', V(x, T, z), V(w, .12, d), C('#a8906a'));
      busy.push({ x, z, r: .3 });
      const n = Math.round(Math.max(w, d) / .55);
      for (let k = 0; k < n; k++) { const t = (k + .5) / n - .5, px = x + (w > d ? t * w : 0), pz = z + (w > d ? 0 : t * d); if (inF(px, pz, .12)) platform(b, px, pz, .22, .22, .12, '#9c8460'); }
    }
    for (let k = 0; k < 3; k++) { const x = PX - W / 2 - .17, z = PZ - D / 2 + .3 + k * .6; busy.push({ x, z, r: .25 }); }
    for (let x = -1.3; x <= 1.5; x += .3) busy.push({ x, z: PZ + D / 2 + .17, r: .25 });
    for (let z = -1; z <= 1.3; z += .3) { busy.push({ x: PX - W / 2 - .17, z, r: .22 }); busy.push({ x: PX + W / 2 + .17, z, r: .22 }); }
    // el altar al centro y la plataforma adosada frente al templo
    platform(b, PX, PZ + .35, .3, .3, .1, '#9c8460');
    platform(b, PX, PZ - .3, .9, .55, .22, '#a8906a');
    busy.push({ x: PX, z: PZ - .3, r: .5 }, { x: PX, z: PZ + .35, r: .2 }, { x: PX, z: -1.2, r: .9 });
    for (let i = 0; i < 20; i++) { const x = PX + (r() - .5) * 2, z = PZ + .1 + r() * .9; if (!hits(busy, x, z, -.1)) person(b, x, z, i); }
    for (let i = 0; i < 4; i++) { const x = -.6 + i * .35, z = 1.0; stall(b, x, z, 0, ['#e84a8a', '#2fa3d9', '#f2c230', '#4caf50'][i]); }
    // la Calzada de los Muertos por fuera, al poniente, con gente
    strip(b, -1.75, -1.6, -1.75, 1.6, .3, '#d8c8a6', T + .002); busyLine(busy, -1.75, -1.6, -1.75, 1.6, .2);
    for (let i = 0; i < 8; i++) person(b, -1.75 + (r() - .5) * .2, -1.4 + r() * 2.8, i);
    barrio(b, FLOWER7, busy, r, outer, { n: 2, inset: .72, fade: true });
    valley(b, r, busy, () => true, .55);
    g.add(mesh(b));
    g.add(scaled(quetzalCore, 2.5, PX, -1.05));
    return g;
  }

  // ---------- tercera tanda ----------
  // ===================== Mexicable =====================
  // Todo el cerro de Ecatepec lleno de casas de colores que suben en escalones hacia atrás, cada azotea con su
  // mural (lo que se ve desde las cabinas); el cable cruza la joya en diagonal de la estación de abajo (sureste)
  // a la de arriba (noroeste) con tres torres y las cabinas rojas que suben y bajan; escalinatas, la iglesia, el
  // paradero con micros al pie, una cancha y un jardincito en las esquinas de pradera.
  function mexicable7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8110);
    const outer = outerOf(nb, (q, rr, k) => TP(k));
    floorBlend(g, FLOWER7, outer, 8110, byMid((x, z) => cornerGrass(x, z) ? 'grass' : 'town'));
    const WALLC = ['#f4a6b8', '#7fb8e0', '#f6d36b', '#e98a5b', '#b9e0a5', '#fbf4e6', '#c9a7e0', '#e8b4a0', '#d9d4ca'];
    const MURAL = ['#e8433a', '#f2c230', '#2f6fb5', '#4caf50', '#e84a8a', '#f07a3a', '#9b59b6'];
    const lift = (x, z) => Math.max(0, (-z - x * .3 + 2.2) * .07); // el cerro sube hacia el noroeste
    const A = V(1.55, 0, 1.05), B = V(-1.5, 0, -1.25); A.y = T + lift(A.x, A.z) + .38; B.y = T + lift(B.x, B.z) + .4;
    const busy = [];
    const ux = (B.x - A.x), uz = (B.z - A.z), L = Math.hypot(ux, uz), cable = (x, z) => Math.abs(((x - A.x) * uz - (z - A.z) * ux) / L);
    // las estaciones (abajo con su paradero, arriba) y las torres
    for (const [P, h] of [[A, .3], [B, .32]]) { const y0 = T + lift(P.x, P.z); b.shape('box', V(P.x, T, P.z), V(.4, y0 - T + h, .34), C('#e6e0d2')); b.shape('box', V(P.x, y0 + h, P.z), V(.46, .04, .4), C('#2f6fb5')); b.shape('box', V(P.x, y0 + .03, P.z + .171), V(.3, .05, .006), C('#f07a1a')); busy.push({ x: P.x, z: P.z, r: .35 }); }
    for (const t of [.27, .52, .76]) { const x = A.x + (B.x - A.x) * t, z = A.z + (B.z - A.z) * t, yy = A.y + (B.y - A.y) * t + .08, y0 = T + lift(x, z); bar(b, V(x - .06, y0, z), V(x, yy, z), .025, '#f2f2f2'); bar(b, V(x + .06, y0, z), V(x, yy, z), .025, '#f2f2f2'); b.shape('box', V(x, yy, z), V(.06, .025, .2), C('#f07a1a'), { rot: E(0, Math.atan2(ux, uz), 0) }); busy.push({ x, z, r: .12 }); }
    const perp = V(-uz, 0, ux).normalize().multiplyScalar(.06);
    for (const s of [-1, 1]) bar(b, A.clone().add(perp.clone().multiplyScalar(s)).setY(A.y + .02), B.clone().add(perp.clone().multiplyScalar(s)).setY(B.y + .02), .005, '#3a3a3a');
    // el paradero al pie de la estación de abajo
    for (let i = 0; i < 3; i++) { const x = .9 + i * .25, z = 1.7; b.shape('box', V(x, T + .02, z), V(.1, .08, .2), C('#4caf6a')); b.shape('box', V(x, T + .065, z), V(.102, .022, .19), C('#cfe6ee')); busy.push({ x, z, r: .14 }); }
    for (let i = 0; i < 10; i++) person(b, .8 + r() * .9, 1.45 + r() * .15, i);
    // la iglesia del cerro y las escalinatas
    const cx = -.3, cz = -.55, cy = T + lift(cx, cz);
    b.shape('box', V(cx, T, cz), V(.28, cy - T + .24, .42), C('#f2e2b8')); b.gable(cx, cy + .24, cz, .46, .3, .08, C('#c8553d'), Math.PI / 2);
    b.shape('box', V(cx + .12, T, cz + .2), V(.1, cy - T + .42, .1), C('#f2e2b8')); b.shape('ico1', V(cx + .12, cy + .45, cz + .2), V(.05, .06, .05), C('#f2c230'));
    busy.push({ x: cx, z: cz, r: .3 });
    for (const [x0, z0, x1, z1] of [[-.6, 1.9, -1.4, -.3], [.4, .2, -.2, -2.2]]) { const n = 26; for (let k = 0; k < n; k++) { const t = k / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; b.shape('box', V(x, T, z), V(.14, lift(x, z) + .004, .1), C('#cfc6b4'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); busy.push({ x, z, r: .09 }); if (k % 7 === 3) person(b, x, z, k, lift(x, z)); } }
    // la cancha en la esquina suroeste y un jardincito al noreste
    b.shape('box', V(-1.75, T + .002, 1.15), V(.5, .012, .34), C('#6fae5a')); b.shape('box', V(-1.75, T + .009, 1.15), V(.004, .002, .34), C('#fbf6ec')); for (let i = 0; i < 6; i++) person(b, -1.95 + r() * .4, 1.0 + r() * .3, i);
    busy.push({ x: -1.75, z: 1.15, r: .32 });
    for (const [x, z] of [[1.75, -1.15], [2.0, -.8], [1.45, -1.5]]) { parkTree(b, x, z, 1.1, r); busy.push({ x, z, r: .1 }); }
    // las casas: en escalones, pegadas, con su mural en la azotea; bajo el cable queda libre
    for (let gx = -2.5; gx <= 2.5; gx += .2) for (let gz = -2.6; gz <= 2.6; gz += .2) {
      const x = gx + (r() - .5) * .03, z = gz + (r() - .5) * .03;
      if (!inF(x, z, .06) || hits(busy, x, z, -.02) || cable(x, z) < .1) continue;
      const lf = lift(x, z), h = .05 + r() * .06, w = .145 + r() * .04;
      if (lf > .005) b.shape('box', V(x, T, z), V(w + .012, lf, w + .012), C('#b8a68a'));
      b.shape('box', V(x, T + lf, z), V(w, h, w), C(WALLC[Math.floor(r() * WALLC.length)]));
      b.shape('box', V(x, T + lf + h, z), V(w * .9, .006, w * .9), C(MURAL[Math.floor(r() * MURAL.length)]));
      if (r() < .4) b.shape('box', V(x, T + lf + h + .003, z), V(w * .45, .006, w * .45), C(MURAL[Math.floor(r() * MURAL.length)]), { rot: E(0, .785, 0) });
      if (r() < .25) b.shape('cyl6', V(x + .03, T + lf + h, z - .03), V(.016, .03, .016), C('#2e2e2e'));
    }
    g.add(mesh(b));
    const cabs = [];
    for (let i = 0; i < 10; i++) { const cb = new Builder(); cb.shape('box', V(0, -.1, 0), V(.06, .07, .06), C('#c8352e')); cb.shape('box', V(0, -.075, 0), V(.062, .024, .062), C('#cfe6ee')); cb.shape('box', V(0, -.04, 0), V(.005, .06, .005), C('#3a3a3a')); const m = mesh(cb); g.add(m); cabs.push(m); }
    g.userData.update = t => cabs.forEach((m, i) => { const up = i % 2, k = (t * .035 + i / 10) % 1, u = up ? k : 1 - k; m.position.lerpVectors(A, B, u).add(perp.clone().multiplyScalar(up ? 1 : -1)); m.position.y += .02; m.rotation.y = Math.atan2(ux, uz); });
    return g;
  }

  // ===================== Santuario de Chalma =====================
  // El santuario al fondo de la barranca: paredes de roca con encinos alrededor (norte y lados), el templo con su
  // fachada de cantera, dos torres y cúpula amarilla, más grande; el atrio lleno de peregrinos con estandartes y
  // danzantes; el río que baja del noroeste con su puente; el ahuehuete gigante lleno de listones junto al agua;
  // la calle de puestos (veladoras, coronas de flores, pan) y el pueblo arriba.
  function chalmaCore(b) {
    const W = '#f2e2b8', CANT = '#d9b878';
    const tz = -.15;
    b.shape('box', V(0, T, tz - .14), V(.2, .18, .3), C(W));
    b.gable(0, T + .18, tz - .14, .3, .21, .06, C('#c8553d'), Math.PI / 2);
    b.shape('box', V(0, T, tz + .02), V(.28, .22, .04), C(CANT));
    b.shape('box', V(0, T, tz + .042), V(.06, .09, .006), C('#4a3a2e'));
    b.shape('cyl12', V(0, T + .13, tz + .042), V(.025, .006, .025), C('#4a3a2e'), { rot: E(Math.PI / 2, 0, 0) });
    for (const s of [-1, 1]) {
      b.shape('box', V(s * .12, T, tz + .01), V(.07, .3, .07), C(W));
      b.shape('box', V(s * .12, T + .3, tz + .01), V(.06, .07, .06), C(CANT));
      b.shape('box', V(s * .12, T + .31, tz + .042), V(.02, .04, .004), C('#3a2a1e'));
      b.shape('ico1', V(s * .12, T + .38, tz + .01), V(.03, .04, .03), C('#f2c230'));
    }
    b.shape('cyl12', V(0, T + .2, tz - .2), V(.07, .05, .07), C(W));
    b.shape('ico2', V(0, T + .25, tz - .2), V(.07, .08, .07), C('#f2c230'));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; bar(b, V(Math.cos(a) * .07, T + .25, tz - .2 + Math.sin(a) * .07), V(0, T + .33, tz - .2), .008, '#3a8f6a'); }
  }
  function chalma7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8120);
    const own = k => [ 'grass', 'forest', 'grass', 'water', 'town', 'forest'][k];
    const outer = outerOf(nb, (q, rr, k) => own(k));
    // el río: del noroeste baja por el poniente hacia el sur
    const river = [[-2.2, -.5], [-1.4, -.1], [-1.0, .6], [-.6, 1.4], [-.4, 2.5]];
    const rd = (x, z) => { let m = 9; for (let i = 0; i < river.length - 1; i++) { const [x0, z0] = river[i], [x1, z1] = river[i + 1], dx = x1 - x0, dz = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz))); m = Math.min(m, Math.hypot(x - x0 - dx * t, z - z0 - dz * t)); } return m; };
    floorBlend(g, FLOWER7, outer, 8120, byMid((x, z) => rd(x, z) < .35 ? 'water' : z < -1.2 ? 'town' : 'grass'));
    const busy = [];
    for (let i = 0; i < river.length - 1; i++) { const [x0, z0] = river[i], [x1, z1] = river[i + 1]; strip(b, x0, z0, x1, z1, .32, '#5fb3c8', T - .004, .012); busyLine(busy, x0, z0, x1, z1, .25); }
    // el puente de piedra
    b.shape('box', V(-1.0, T + .02, .6), V(.5, .04, .14), C('#c9b49a'), { rot: E(0, -.9, 0) });
    // las paredes de la barranca atrás y a los lados, con encinos encima
    for (let i = 0; i < 22; i++) { const a = Math.PI + .1 + i / 21 * (Math.PI - .2), x = Math.cos(a) * 2.05, z = Math.sin(a) * 1.65 + .1; if (!inF(x, z, -.15) || rd(x, z) < .4) continue; b.shape('ico1', V(x, T - .04, z), V(.42, .55 + r() * .3, .34), C(['#9a8470', '#8a7662', '#a8907a'][i % 3]), { jitter: .12, rand: r }); b.shape('oct1', V(x * .97, T + .45 + r() * .15, z * .97), V(.16, .08, .13), C('#5f8f4a'), { sway: .2 }); busy.push({ x, z, r: .32 }); }
    // el templo, más grande, y su atrio
    const KT = 2.4, tz = -.55;
    busy.push({ x: 0, z: tz - .35, r: .75 });
    b.shape('box', V(0, T - .001, .35), V(1.4, .012, .85), C('#e6dcc6'));
    for (let i = 0; i < 26; i++) person(b, (r() - .5) * 1.3, .05 + r() * .75, i);
    for (const x of [-.45, .1, .5]) { b.shape('box', V(x, T, .5), V(.006, .3, .006), C('#5a4632')); b.shape('box', V(x, T + .22, .5), V(.006, .1, .09), C(['#2f6fb5', '#e84a8a', '#f2c230'][Math.round(x * 4 + 2) % 3]), { sway: .5 }); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, x = .35 + Math.cos(a) * .16, z = .3 + Math.sin(a) * .12; person(b, x, z, 1); b.shape('cone6', V(x, T + .06, z), V(.02, .05, .006), C(['#e84a3a', '#f2c230', '#3fa36a'][i % 3]), { rot: E(0, -a, 0) }); }
    busy.push({ x: 0, z: .35, r: .7 }, { x: -.5, z: .35, r: .45 }, { x: .5, z: .35, r: .45 });
    // el ahuehuete gigante con listones, junto al río
    const ax = -.35, az = 1.35;
    b.shape('trunk', V(ax, T, az), V(.12, .35, .12), C('#5a4430'));
    for (let i = 0; i < 6; i++) b.shape('oct1', V(ax + (r() - .5) * .3, T + .45 + r() * .15, az + (r() - .5) * .25), V(.25, .18, .22), C(['#4f7f42', '#5f8f4a', '#3f6f3a'][i % 3]), { sway: .4 });
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28; b.shape('box', V(ax + Math.cos(a) * .13, T + .18, az + Math.sin(a) * .13), V(.01, .15, .01), C(['#e8433a', '#f2c230', '#2fa3d9', '#e84a8a', '#4caf50'][i % 5]), { sway: .9 }); }
    for (let i = 0; i < 6; i++) person(b, ax + .25 + r() * .2, az + (r() - .5) * .3, i);
    busy.push({ x: ax, z: az, r: .4 });
    // la calle de puestos que baja al santuario desde el oriente
    street(b, 2.2, .4, .75, .6, .18); busyLine(busy, 2.2, .4, .75, .6, .15);
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const t = i / 5, x = .85 + t * 1.25, z = .6 - t * .2 + s * .2; if (!inF(x, z, .1)) continue; stall(b, x, z, -.15, ['#e84a8a', '#f2c230', '#2fa3d9', '#4caf50', '#f07a3a'][(i + (s > 0)) % 5]); for (let k = 0; k < 3; k++) b.shape('cyl6', V(x - .03 + k * .03, T + .05, z), V(.008, .03, .008), C(['#fbf6ec', '#e8433a', '#f2c230'][k])); busy.push({ x, z, r: .1 }); }
    for (let i = 0; i < 10; i++) person(b, .9 + r() * 1.2, .5 + (r() - .5) * .08, i);
    // el pueblo arriba (norte) y encinos en las laderas del sur
    barrio(b, FLOWER7, busy, r, outer, { n: 3, inset: .72, fade: true });
    grove(b, r, busy, { step: .24, keep: .8, test: (x, z) => z > .9 || x > 1.2, plant: (x, z) => { parkTree(b, x, z, 1.05 + r() * .35, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    g.add(scaled(chalmaCore, KT, 0, tz));
    return g;
  }

  // ===================== Convento de Acolman =====================
  // La iglesia-fortaleza con almenas, la portada plateresca, la espadaña, el convento con su claustro y la capilla
  // abierta (el de siempre, más grande); el atrio enorme con barda almenada, la cruz atrial y pirules; y como
  // Acolman es la cuna de la piñata, la plaza de enfrente con puestos de piñatas de estrella; el pueblo y los
  // magueyales del valle alrededor.
  function acolmanCore(b) {
    const W = '#e6d8bc', CANT = '#cdb48a', ALM = '#d8c8a8';
    const merlons = (x, y, z, len, alongX) => { for (let t = -len / 2 + .02; t < len / 2; t += .045) b.shape('box', V(x + (alongX ? t : 0), y, z + (alongX ? 0 : t)), V(.02, .025, .02), C(ALM)); };
    // la iglesia: nave alta y lisa con almenas
    b.shape('box', V(-.15, T, -.25), V(.22, .26, .52), C(W));
    merlons(-.26, T + .26, -.25, .5, false); merlons(-.04, T + .26, -.25, .5, false);
    for (let i = 0; i < 4; i++) b.shape('box', V(-.035, T + .04, -.45 + i * .12), V(.016, .22, .04), C(CANT));
    // fachada plateresca: portada labrada con columnas, ventana coral y frontón
    const fz = .01;
    b.shape('box', V(-.15, T, fz), V(.24, .3, .02), C(W));
    b.shape('box', V(-.15, T, fz + .012), V(.13, .17, .008), C(CANT));
    b.shape('box', V(-.15, T, fz + .018), V(.05, .085, .006), C('#4a3a2e'));
    b.shape('cyl12', V(-.15, T + .085, fz + .018), V(.025, .006, .025), C('#4a3a2e'), { rot: E(Math.PI / 2, 0, 0) });
    for (const s of [-1, 1]) for (const dx of [.04, .055]) b.shape('cyl12', V(-.15 + s * dx, T, fz + .02), V(.006, .15, .006), C('#efe4cc'));
    for (let k = 0; k < 6; k++) b.shape('box', V(-.21 + k * .024, T + .155, fz + .02), V(.014, .012, .005), C('#efe4cc'));
    b.shape('box', V(-.15, T + .21, fz + .014), V(.035, .035, .006), C('#5a4a3a'));
    // espadaña con campanas al lado
    b.shape('box', V(.0, T, fz - .02), V(.07, .32, .04), C(W));
    b.shape('box', V(.0, T + .32, fz - .02), V(.05, .06, .04), C(W));
    for (const y of [.25, .34]) b.shape('box', V(.0, T + y, fz + .001), V(.022, .035, .005), C('#3a2a1e'));
    // convento con claustro y la capilla abierta
    b.shape('box', V(.22, T, -.3), V(.34, .14, .36), C(W));
    merlons(.22, T + .14, -.12, .32, true); merlons(.39, T + .14, -.3, .34, false);
    b.shape('box', V(.22, T + .14, -.3), V(.14, .006, .14), C('#8fbf6a'));
    b.shape('box', V(.14, T, -.1), V(.16, .1, .06), C(W));
    for (let i = 0; i < 3; i++) b.shape('box', V(.09 + i * .05, T, -.068), V(.03, .07, .006), C('#5a4a3a'));
  }
  function acolman7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8130);
    const outer = outerOf(nb, (q, rr, k) => TP(k));
    floorBlend(g, FLOWER7, outer, 8130, byMid((x, z) => cornerGrass(x, z) ? 'grass' : 'town'));
    const KA = 2.4, cz = -.85, busy = [{ x: -.1, z: cz - .4, r: .8 }, { x: .55, z: cz - .55, r: .55 }];
    // el atrio con barda almenada, la cruz atrial y pirules
    const az = .2, AW = 2.0, AD = 1.0, ALM = '#d8c8a8';
    b.shape('box', V(0, T - .001, az), V(AW, .012, AD), C('#d8ccb2'));
    for (const [x0, z0, x1, z1] of [[-AW / 2, az - AD / 2, -AW / 2, az + AD / 2], [AW / 2, az - AD / 2, AW / 2, az + AD / 2], [-AW / 2, az + AD / 2, -.18, az + AD / 2], [.18, az + AD / 2, AW / 2, az + AD / 2]]) {
      strip(b, x0, z0, x1, z1, .05, '#e6d8bc', T, .08);
      const L = Math.hypot(x1 - x0, z1 - z0); for (let t = .03; t < L; t += .07) b.shape('box', V(x0 + (x1 - x0) * t / L, T + .08, z0 + (z1 - z0) * t / L), V(.03, .035, .03), C(ALM));
    }
    for (const s of [-1, 1]) b.shape('box', V(s * .18, T, az + AD / 2), V(.08, .2, .08), C('#cdb48a'));
    b.shape('box', V(-.35, T, az), V(.12, .07, .12), C('#cdb48a')); b.shape('box', V(-.35, T + .07, az), V(.03, .26, .03), C('#bfae8a')); b.shape('box', V(-.35, T + .26, az), V(.13, .03, .03), C('#bfae8a'));
    const pirul = (x, z) => { b.shape('trunk', V(x, T, z), V(.025, .14, .025), C('#6e5640')); for (let k = 0; k < 4; k++) b.shape('oct1', V(x + (k - 1.5) * .06, T + .2 - Math.abs(k - 1.5) * .03, z + (r() - .5) * .05), V(.09, .07, .09), C('#7a9f5a'), { sway: .8 }); };
    for (const [x, z] of [[.55, az - .2], [.75, az + .25], [-.75, az + .25], [-.7, az - .25]]) { pirul(x, z); busy.push({ x, z, r: .12 }); }
    for (let i = 0; i < 12; i++) person(b, (r() - .5) * 1.4, az + (r() - .5) * .7, i);
    busy.push({ x: -.5, z: az, r: .55 }, { x: .5, z: az, r: .55 });
    // la plaza de las piñatas: puestos con piñatas de estrella colgando
    const pz = 1.35;
    b.shape('box', V(0, T - .001, pz), V(1.8, .012, .55), C('#e2d6c0'));
    const pinata = (x, y, z, i) => { const cols = ['#e84a8a', '#f2c230', '#2fa3d9', '#4caf50', '#f07a3a', '#9b59b6']; b.shape('ico0', V(x, y, z), V(.035, .035, .035), C(cols[i % 6])); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; b.shape('cone4', V(x + Math.cos(a) * .03, y + Math.sin(a) * .03, z), V(.012, .045, .012), C(cols[(i + k + 1) % 6]), { rot: E(0, 0, a - Math.PI / 2) }); } };
    for (let i = 0; i < 6; i++) { const x = -.8 + i * .32, z = pz - .05; if (!inF(x, z, .1)) continue; stall(b, x, z, 0, ['#e84a8a', '#2fa3d9', '#f2c230'][i % 3]); bar(b, V(x - .12, T + .2, z - .08), V(x + .12, T + .2, z - .08), .003, '#5a4632'); for (let k = 0; k < 3; k++) pinata(x - .08 + k * .08, T + .16, z - .08, i * 3 + k); busy.push({ x, z, r: .14 }); }
    for (let i = 0; i < 10; i++) person(b, (r() - .5) * 1.6, pz + .15 + r() * .1, i);
    busy.push({ x: 0, z: pz, r: .5 }, { x: -.6, z: pz, r: .35 }, { x: .6, z: pz, r: .35 });
    rowHouses(b, r, busy, -.95, 1.78, .95, 1.78, 0, -1, { h: [.16, .24] });
    // el pueblo y los magueyales del valle alrededor
    barrio(b, FLOWER7, busy, r, outer, { n: 2, inset: .72, fade: true });
    for (let x = -2.4; x <= 2.4; x += .2) for (let z = -2.5; z <= 2.5; z += .22) { if (!inF(x, z, .08) || hits(busy, x, z) || ((x * 2 - z) % 1.4 + 1.4) % 1.4 > .8) continue; agave(b, x, T, z, 1.2, r); busy.push({ x, z, r: .08 }); }
    valley(b, r, busy, () => true, .5);
    g.add(mesh(b));
    g.add(scaled(acolmanCore, KA, .1, cz));
    return g;
  }

  // ===================== Iztaccíhuatl =====================
  // La Mujer Dormida de punta a punta de la joya: cabeza, pecho, vientre, rodillas y pies, nevada arriba y con
  // sus glaciares; abajo el pastizal alpino (zacatón), el bosque de oyamel en las faldas (sus tramos de bosque);
  // al noreste el Paso de Cortés con el albergue, el estacionamiento y excursionistas; la vereda que sube.
  function izta7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8140);
    const own = k => k === 1 || k === 5 ? 'grass' : 'forest';
    const outer = outerOf(nb, (q, rr, k) => own(k));
    floorBlend(g, FLOWER7, outer, 8140, 'grass');
    const zc = -.75, busy = [];
    // la sierra: de la cabeza (oriente, +x) a los pies (poniente): [x, alto, ancho]
    const BODY = [[1.65, .55, .5], [1.1, .8, .7], [.5, .95, .8], [-.15, 1.0, .85], [-.75, .8, .7], [-1.3, .65, .6], [-1.8, .5, .45]];
    b.shape('ico2', V(0, T - .12, zc), V(2.2, .45, 1.0), C('#8a7d6e'), { jitter: .05, rand: r });
    for (const [x, h, w] of BODY) {
      b.shape('ico2', V(x, T - .02, zc), V(w * 1.15, h, w * .95), C('#7a6e62'), { jitter: .06, rand: r });
      b.shape('ico1', V(x, T + h * .6, zc), V(w * .78, h * .42, w * .6), C('#f4f4f2'), { jitter: .08, rand: r });
      for (let k = 0; k < 3; k++) { const s = k % 2 ? 1 : -1; b.shape('ico0', V(x + (r() - .5) * w * .7, T + h * (.35 + r() * .15), zc + s * w * (.45 + r() * .2)), V(w * .3, h * .22, w * .2), C('#e8ecee'), { rot: E(r(), r(), r()) }); }
      busy.push({ x, z: zc, r: w * .95 });
    }
    // el pastizal alpino al pie de la sierra y el bosque de oyamel abajo
    grove(b, r, busy, { step: .2, keep: .85, plant: (x, z) => { const alp = z < .1; if (alp || (own(((Math.round((Math.atan2(z, x) / (Math.PI / 3)) - .5) % 6) + 6) % 6) === 'grass' && r() < .6)) for (let j = 0; j < 3; j++) b.shape('cone4', V(x + (j - 1) * .02, T, z + (j % 2) * .015), V(.016, .07 + r() * .03, .016), C(['#c9b46a', '#b8a45a'][j % 2]), { rot: E((j - 1) * .4, 0, (j - 1) * .35), sway: .6 }); else fir(b, x, T, z, 1.3 + r() * .4, r); busy.push({ x, z, r: .07 }); } });
    // el Paso de Cortés: albergue, estacionamiento y excursionistas
    const px = 1.55, pz = .55;
    b.shape('box', V(px, T, pz), V(.36, .16, .24), C('#d8cfbf')); b.gable(px, T + .16, pz, .4, .28, .08, C('#7a6a5a'), 0);
    b.shape('box', V(px + .05, T + .002, pz + .35), V(.6, .012, .3), C('#a8a090'));
    for (let i = 0; i < 4; i++) carA(b, px - .15 + i * .14, pz + .35, Math.PI / 2, ['#fbf6ec', '#c8352e', '#3b6e8f', '#5a5a5a'][i]);
    // la vereda que sube a la sierra, con excursionistas
    const path = [[px - .2, pz - .1], [1.0, .1], [.7, -.05], [.4, -.2]];
    for (let i = 0; i < path.length - 1; i++) { strip(b, path[i][0], path[i][1], path[i + 1][0], path[i + 1][1], .06, '#d8c8a6', T + .004); person(b, path[i][0], path[i][1], i); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Balneario de Ixtapan de la Sal =====================
  // El balneario llena la joya: albercas de agua termal de formas distintas (la grande con bañistas, la de olas,
  // la de niños), el río lento que da la vuelta, dos torres de toboganes de colores que bajan en caracol, palapas,
  // camastros, sombrillas y palmeras; los hoteles con balcones en las orillas de pueblo y jardines en las de pradera.
  function ixtapan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8150);
    const outer = outerOf(nb, (q, rr, k) => TP(k));
    floorBlend(g, FLOWER7, outer, 8150, byMid((x, z) => cornerGrass(x, z) ? 'grass' : 'town'));
    const POOL = '#4fc3d0', busy = [];
    b.shape('box', V(0, T - .002, 0), V(3.2, .012, 3.0), C('#e8e0d0'));
    const pool = (x, z, w, d, rot = 0, col = POOL) => { b.shape('box', V(x, T - .001, z), V(w + .06, .026, d + .06), C('#f2f6f6'), { rot: E(0, rot, 0) }); b.shape('box', V(x, T + .001, z), V(w, .026, d), C(col), { rot: E(0, rot, 0) }); busy.push({ x, z, r: Math.max(w, d) * .5 }); };
    const heads = (x, z, w, d, n) => { for (let i = 0; i < n; i++) b.shape('oct1', V(x + (r() - .5) * w * .9, T + .03, z + (r() - .5) * d * .9), V(.014, .014, .014), C('#c68a5a')); };
    pool(-.45, .3, 1.1, .6); heads(-.45, .3, 1.1, .6, 24);
    pool(.7, .6, .55, .4, 0, '#6fd0dc'); heads(.7, .6, .55, .4, 8); for (let i = 0; i < 4; i++) b.shape('box', V(.7, T + .03, .45 + i * .08), V(.5, .008, .015), C('#e8fbfb')); // la de olas
    pool(.75, -.25, .45, .45, .4); heads(.75, -.25, .45, .45, 6);
    b.shape('cyl12', V(-.3, T + .001, -.45), V(.28, .026, .28), C('#7fd8e0')); heads(-.3, -.45, .4, .4, 6); busy.push({ x: -.3, z: -.45, r: .3 }); // la de niños
    // el río lento que rodea todo, con flotadores
    const RR = 1.75; for (let i = 0; i < 28; i++) { const a0 = i / 28 * 6.28, a1 = (i + 1) / 28 * 6.28, x0 = Math.cos(a0) * RR, z0 = Math.sin(a0) * RR * .82, x1 = Math.cos(a1) * RR, z1 = Math.sin(a1) * RR * .82; if (!inF(x0, z0, .15) || !inF(x1, z1, .15)) continue; strip(b, x0, z0, x1, z1, .16, POOL, T + .002, .014); if (i % 3 === 0) b.shape('cyl12', V(x0, T + .02, z0), V(.04, .01, .04), C(['#e84a8a', '#f2c230', '#2fa3d9'][i % 3])); busy.push({ x: x0, z: z0, r: .13 }); }
    // dos torres de toboganes con resbaladillas en caracol
    for (const [tx, tz, TH] of [[-1.35, -.55, .7], [1.45, -.95, .55]]) {
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(tx + dx * .07, T, tz + dz * .07), V(.02, TH, .02), C('#f2f2f2'));
      b.shape('box', V(tx, T + TH, tz), V(.2, .02, .2), C('#2f6fb5')); b.shape('cone4', V(tx, T + TH + .02, tz), V(.16, .1, .16), C('#e8433a'));
      [['#f2c230', .2], ['#e84a8a', 2.3], ['#4caf50', 4.2]].forEach(([col, a0]) => { let P = V(tx, T + TH, tz); for (let k = 1; k <= 10; k++) { const t = k / 10, a = a0 + t * 3.2, rad = .1 + t * .35; const Q = V(tx + Math.cos(a) * rad, T + TH * (1 - t) + .03, tz + Math.sin(a) * rad); bar(b, P, Q, .05, col, .02); P = Q; } });
      busy.push({ x: tx, z: tz, r: .45 });
    }
    // palapas, camastros, sombrillas y bañistas en la orilla
    for (const [x, z] of [[-1.2, .95], [.05, 1.05], [1.3, .1], [-1.55, .25]]) { if (!inF(x, z, .12) || hits(busy, x, z, -.05)) continue; b.shape('cyl6', V(x, T, z), V(.014, .2, .014), C('#8a6a4a')); b.shape('cone8', V(x, T + .17, z), V(.2, .12, .2), C('#d8b86a')); busy.push({ x, z, r: .18 }); }
    for (let i = 0; i < 26; i++) { const x = (r() - .5) * 3.4, z = (r() - .5) * 3; if (!inF(x, z, .15) || hits(busy, x, z, -.04)) continue; b.shape('box', V(x, T + .004, z), V(.07, .018, .14), C('#fbf6ec'), { rot: E(0, (r() - .5) * .5, 0) }); if (i % 2) { b.shape('cyl6', V(x + .06, T, z), V(.005, .14, .005), C('#5a4632')); b.shape('cone8', V(x + .06, T + .13, z), V(.09, .035, .09), C(['#e84a8a', '#2fa3d9', '#f2c230', '#f07a3a'][i % 4])); } else person(b, x, z + .1, i); busy.push({ x, z, r: .1 }); }
    // hoteles con balcones en las orillas de pueblo, palmeras y jardines en las de pradera
    rowHouses(b, r, busy, -.95, 2.2, .95, 2.2, 0, -1, { two: true, h: [.32, .45], d: .22, gable: 0, cols: ['#fbf6ec', '#f2e2b8', '#e8c9a0', '#f4c6c6'] });
    rowHouses(b, r, busy, -2.25, -.55, -1.3, -1.7, .77, .64, { two: true, h: [.3, .4], d: .22, gable: 0, cols: ['#fbf6ec', '#f2e2b8', '#e8c9a0'] });
    grove(b, r, busy, { step: .3, keep: .75, plant: (x, z) => { if (cornerGrass(x, z)) parkTree(b, x, z, 1.1 + r() * .3, r); else if (r() < .45) palm(b, x, T, z, 1.2 + r() * .3, r, false); else return; busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ---------- rincones (triángulo de 3) ----------
  // ===================== Campos de flores (Villa Guerrero) =====================
  // Todo el triángulo es campo de flor: franjas largas de colores de orilla a orilla; tres invernaderos grandes de
  // plástico en una esquina, el cobertizo de empaque con cubetas, el camino de tierra con la camioneta cargada y
  // la gente cortando entre las franjas.
  function flores3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8210);
    const outer = out3(nb, ['field', 'field', 'grass', 'field', 'town', 'grass']);
    floorBlend(g, T3, outer, 8210, 'field');
    const busy = [], COLS = ['#e8433a', '#f2c230', '#f4a6c0', '#fbf6ec', '#9b59b6', '#f07a3a', '#e84a8a', '#c8202a'];
    // los invernaderos (esquina de la celda de arriba)
    for (const [x, z] of [[-.15, -.35], [.3, -.15], [-.35, .1]]) { b.shape('box', V(x, T, z), V(.5, .14, .32), C('#e9efec'), { rot: E(0, .52, 0) }); b.gable(x, T + .14, z, .52, .34, .09, C('#f6f9f7'), -.52); busy.push({ x, z, r: .3 }); }
    // el cobertizo de empaque con cubetas de flores
    const ex = 1.85, ez = .75;
    b.shape('box', V(ex, T, ez), V(.36, .02, .26), C('#cfc6b4')); for (const [dx, dz] of [[-.16, -.11], [.16, -.11], [-.16, .11], [.16, .11]]) b.shape('box', V(ex + dx, T, ez + dz), V(.015, .16, .015), C('#8a6a4a')); b.shape('box', V(ex, T + .16, ez), V(.4, .015, .3), C('#a8a8a0'), { rot: E(.08, 0, 0) });
    for (let i = 0; i < 12; i++) { const x = ex - .12 + (i % 4) * .08, z = ez - .06 + Math.floor(i / 4) * .06; b.shape('cyl6', V(x, T + .02, z), V(.022, .03, .022), C('#2f6fb5')); b.shape('oct1', V(x, T + .06, z), V(.026, .02, .026), C(COLS[i % COLS.length])); }
    person(b, ex, ez + .2, 2); busy.push({ x: ex, z: ez, r: .28 });
    // el camino de tierra y la camioneta cargada
    seg(b, .2, 1.1, 1.65, .8, .16, .012, '#b89a6a', T - .001); busyLine(busy, .2, 1.1, 1.65, .8, .12);
    const tx = 1.1, tz = .95, ta = -.2;
    b.shape('box', V(tx, T + .03, tz), V(.24, .06, .12), C('#3b6e8f'), { rot: E(0, ta, 0) }); b.shape('box', V(tx + .08, T + .09, tz - .016), V(.08, .05, .11), C('#cfe6ee'), { rot: E(0, ta, 0) });
    for (let k = 0; k < 6; k++) { const x = tx - .1 + (k % 3) * .045, z = tz - .03 + Math.floor(k / 3) * .05; b.shape('oct1', V(x, T + .08, z), V(.024, .02, .024), C(COLS[k + 1])); }
    // las franjas de flor, de orilla a orilla
    rows3(.52, .11, .07, (x0, z0, x1, z1, i) => {
      const col = COLS[i % COLS.length], L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L;
      let t = 0;
      while (t < L) { // se corta donde hay algo
        let e = t; while (e < L && !hits(busy, x0 + ux * e, z0 + uz * e, -.04)) e += .04;
        if (e - t > .08) { seg(b, x0 + ux * t, z0 + uz * t, x0 + ux * e, z0 + uz * e, .07, .03, '#5f8f4a', T - .004); seg(b, x0 + ux * (t + .01), z0 + uz * (t + .01), x0 + ux * (e - .01), z0 + uz * (e - .01), .05, .014, col, T + .02); }
        t = e + .04;
      }
    });
    // la gente cortando entre las franjas
    for (let i = 0; i < 10; i++) { const x = CX3 + (r() - .5) * 2.2, z = CZ3 + (r() - .5) * 2.2; if (inT3(x, z, .1) && !hits(busy, x, z)) person(b, x, z, i, -.01); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Criadero de truchas =====================
  // El arroyo baja del bosque (norte) y llena seis estanques de piedra escalonados que bajan hacia su orilla de
  // agua (suroeste), con las truchas brincando; la fonda de madera con humo, mesas con sombrilla y gente pescando
  // con caña; todo lo demás es bosque de oyamel.
  function truchas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8220);
    const outer = out3(nb, ['forest', 'forest', 'water', 'forest', 'forest', 'grass']);
    floorBlend(g, T3, outer, 8220, 'forest');
    const busy = [];
    // el arroyo y los estanques escalonados
    const PO = [[.35, -.55], [.3, -.15], [.15, .25], [-.05, .65], [-.2, 1.05], [-.35, 1.45]];
    for (let i = 0; i < PO.length; i++) {
      const [x, z] = PO[i], y = T + .12 - i * .022;
      b.shape('box', V(x, T - .01, z), V(.42, y - T + .04, .3), C('#9a948a'), { rot: E(0, .3, 0) });
      b.shape('box', V(x, y + .022, z), V(.36, .01, .24), C('#4f9fb8'), { rot: E(0, .3, 0) });
      for (let k = 0; k < 5; k++) b.shape('box', V(x + (r() - .5) * .25, y + .032, z + (r() - .5) * .16), V(.03, .004, .008), C('#d9c8b0'), { rot: E(0, r() * 3, 0) });
      if (i < PO.length - 1) seg(b, x, z, PO[i + 1][0], PO[i + 1][1], .05, .012, '#7fc8d8', y + .01);
      if (i % 2) for (let k = 0; k < 2; k++) person(b, x + .25, z + (k - .5) * .12, i + k, y - T + .02);
      busy.push({ x, z, r: .28 });
    }
    seg(b, .45, -.95, .35, -.55, .06, .012, '#7fc8d8', T + .1);
    // la fonda con su humo, las mesas con sombrilla y la gente
    const fx = 1.55, fz = .85;
    casa(b, fx, T, fz, .5, .3, .16, '#c9a27a', { rot: -.4, wins: 3 }); humo(b, r, fx - .15, T + .32, fz, 4); busy.push({ x: fx, z: fz, r: .4 });
    for (const [x, z, col] of [[.85, .6, '#c8352e'], [1.05, .3, '#2fa3d9'], [.95, 1.0, '#f2c230'], [1.25, .45, '#4caf50']]) { b.shape('box', V(x, T, z), V(.12, .05, .08), C('#a0703f')); b.shape('cyl6', V(x, T, z), V(.005, .16, .005), C('#5a4632')); b.shape('cone8', V(x, T + .15, z), V(.11, .04, .11), C(col)); for (let k = 0; k < 2; k++) person(b, x + (k - .5) * .12, z + .06, k); busy.push({ x, z, r: .13 }); }
    // oyameles por todo lo demás
    // el estacionamiento con coches y el puesto que renta cañas y vende carnada
    const sx = 1.7, sz = 1.75;
    b.shape('box', V(sx, T + .002, sz), V(.6, .012, .4), C('#b8ab92'));
    for (let i = 0; i < 6; i++) carA(b, sx - .2 + (i % 3) * .2, sz - .1 + Math.floor(i / 3) * .2, Math.PI / 2, ['#fbf6ec', '#c8352e', '#3b6e8f', '#5a5a5a', '#f2c230', '#6aa86a'][i]);
    busy.push({ x: sx, z: sz, r: .38 });
    stall(b, 1.1, 1.55, -.3, '#2fa3d9'); for (let k = 0; k < 4; k++) b.shape('cyl6', V(1.02 + k * .04, T + .05, 1.6), V(.003, .16, .003), C('#8a6a4a'), { rot: E(.3, 0, 0) }); person(b, 1.1, 1.65, 3); busy.push({ x: 1.1, z: 1.55, r: .12 });
    fill3(b, r, busy, { step: .21, keep: .6, plant: (x, z) => { fir(b, x, T, z, 1.3 + r() * .4, r); busy.push({ x, z, r: .07 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Llano de paseo =====================
  // Un claro grande en medio del bosque: caballos ensillados para rentar con su caballerango y jinetes paseando,
  // la fila de puestos de quesadillas con comal, humo y mesas, el estanque con lanchitas, familias de día de campo
  // con su manta, niños jugando; oyameles alrededor (sus tramos de bosque).
  function llano3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8230);
    const outer = out3(nb, ['forest', 'forest', 'grass', 'forest', 'forest', 'forest']);
    floorBlend(g, T3, outer, 8230, 'grass');
    const busy = [], clear = (x, z) => Math.hypot(x - CX3, z - CZ3) < 1.05;
    // los puestos de quesadillas en fila
    for (let i = 0; i < 4; i++) {
      const x = -.05 + i * .28, z = .2;
      b.shape('box', V(x, T, z), V(.2, .07, .1), C('#fbf6ec')); b.shape('cyl12', V(x, T + .07, z), V(.045, .006, .045), C('#3a3a3a'));
      for (const dx of [-.09, .09]) b.shape('box', V(x + dx, T, z - .045), V(.01, .2, .01), C('#8a6a4a'));
      b.shape('box', V(x, T + .2, z), V(.24, .01, .16), C(['#e84a8a', '#2fa3d9', '#f2c230', '#4caf50'][i]), { rot: E(-.15, 0, 0) });
      humo(b, r, x, T + .24, z, 2); b.shape('box', V(x, T, z + .16), V(.16, .04, .06), C('#a0703f')); person(b, x, z - .08, i); person(b, x - .05, z + .22, i + 2); person(b, x + .05, z + .22, i + 3);
      busy.push({ x, z: z + .05, r: .17 });
    }
    // los caballos para rentar, el caballerango y jinetes paseando
    for (let i = 0; i < 6; i++) { const x = .25 + i * .12, z = 1.35 + (i % 2) * .05; cow(b, x, T, z, Math.PI / 2 + (r() - .5) * .3, r, true); b.shape('box', V(x, T + .058, z), V(.03, .008, .028), C('#3a2a1e')); busy.push({ x, z, r: .06 }); }
    person(b, .1, 1.35, 1); b.shape('cyl12', V(.1, T + .06, 1.35), V(.03, .004, .03), C('#d8c48a'));
    for (const [x, z, a] of [[1.2, 1.0, .5], [-.1, .8, 2.0], [.9, 1.6, -.3]]) { cow(b, x, T, z, a, r, true); person(b, x, z, 3, .045); busy.push({ x, z, r: .07 }); }
    // el estanque con lanchitas
    const px = 1.35, pz = .45;
    b.shape('cyl12', V(px, T - .004, pz), V(.36, .02, .26), C('#5fb3c8')); busy.push({ x: px, z: pz, r: .38 });
    for (const [x, z, col] of [[px - .12, pz + .05, '#e84a8a'], [px + .14, pz - .06, '#f2c230'], [px, pz + .12, '#2fa3d9']]) { b.shape('box', V(x, T + .014, z), V(.08, .025, .045), C(col)); person(b, x, z, 2, .01); }
    // familias de día de campo y niños jugando
    for (const [x, z, col] of [[.55, .7, '#c8352e'], [.05, 1.15, '#2fa3d9'], [.95, 1.25, '#f2c230']]) { b.shape('box', V(x, T + .002, z), V(.16, .004, .12), C(col)); b.shape('box', V(x, T, z), V(.04, .03, .03), C('#a0703f')); for (let k = 0; k < 3; k++) person(b, x + (k - 1) * .06, z + .08, k, -.015); busy.push({ x, z, r: .12 }); }
    for (let i = 0; i < 8; i++) { const x = CX3 + (r() - .5) * 1.4, z = CZ3 + (r() - .5) * 1.2; if (clear(x, z) && !hits(busy, x, z)) person(b, x, z, i); }
    b.shape('oct1', V(.6, T + .015, 1.0), V(.015, .015, .015), C('#fbf6ec'));
    // el bosque alrededor
    fill3(b, r, busy, { step: .18, keep: .9, test: (x, z) => !clear(x, z), plant: (x, z) => { fir(b, x, T, z, 1.2 + r() * .4, r); busy.push({ x, z, r: .06 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Taller de barro (Metepec) =====================
  // El patio grande del taller con barda de adobe y su portón: el árbol de la vida gigante en medio, otros más
  // chicos alrededor, el taller con teja y los alfareros trabajando, el horno de leña con humo y la leña, las ollas,
  // cazuelas y soles secándose en hileras; la calle de las tiendas de artesanía en su orilla de pueblo, y una
  // milpita con el banco de barro en la de campo.
  function barro3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8240);
    const outer = out3(nb, ['town', 'town', 'grass', 'field', 'town', 'grass']);
    floorBlend(g, T3, outer, 8240, 'town');
    const busy = [], ADOBE = '#b88a62', BARRO = '#b8643a', LIFE = ['#e84a8a', '#f2c230', '#2fa3d9', '#4caf50', '#f07a3a', '#9b59b6'];
    b.shape('cyl12', V(CX3, T - .001, CZ3), V(.95, .012, .9), C('#c9a27a'));
    // la barda de adobe alrededor del patio, con su portón al sur
    for (let i = 0; i < 24; i++) { const a0 = i / 24 * 6.28, a1 = (i + 1) / 24 * 6.28; if (Math.abs(a0 - 1.57) < .25) continue; seg(b, CX3 + Math.cos(a0) * .95, CZ3 + Math.sin(a0) * .9, CX3 + Math.cos(a1) * .95, CZ3 + Math.sin(a1) * .9, .05, .12, ADOBE); }
    // el árbol de la vida gigante, y los chicos
    const lifeTree = (x, z, sc) => {
      b.shape('cyl12', V(x, T, z), V(.04 * sc, .035 * sc, .04 * sc), C(BARRO)); b.shape('box', V(x, T + .03 * sc, z), V(.018 * sc, .24 * sc, .018 * sc), C(BARRO));
      for (let k = 0; k < 4; k++) { const y = T + (.08 + k * .05) * sc, w = (.14 - k * .03) * sc; for (const s2 of [-1, 1]) { bar(b, V(x, y, z), V(x + s2 * w, y + .04 * sc, z), .011 * sc, BARRO); b.shape('ico0', V(x + s2 * w, y + .05 * sc, z), V(.018 * sc, .018 * sc, .018 * sc), C(LIFE[(k * 2 + (s2 > 0)) % 6])); } }
      b.shape('ico0', V(x, T + .29 * sc, z), V(.03 * sc, .03 * sc, .03 * sc), C('#f2c230'));
      busy.push({ x, z, r: .1 * sc });
    };
    lifeTree(CX3, CZ3, 2.4); lifeTree(CX3 - .5, CZ3 + .35, 1.1); lifeTree(CX3 + .55, CZ3 + .3, 1.0);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; person(b, CX3 + Math.cos(a) * .35, CZ3 + Math.sin(a) * .3, i); }
    // el taller con teja y los alfareros en su torno
    casa(b, CX3 - .1, T, CZ3 - .65, .6, .22, .16, '#e8d2b0', { rot: 0, wins: 3 }); busy.push({ x: CX3 - .1, z: CZ3 - .65, r: .32 });
    for (let i = 0; i < 3; i++) { const x = CX3 - .35 + i * .22, z = CZ3 - .4; b.shape('cyl12', V(x, T, z), V(.03, .04, .03), C('#6e5640')); b.shape('cyl12', V(x, T + .04, z), V(.025, .02, .025), C(BARRO)); person(b, x, z + .05, i, -.01); }
    // el horno de leña con humo y la leña
    const hx = CX3 + .6, hz = CZ3 - .3;
    b.shape('cyl12', V(hx, T, hz), V(.15, .05, .15), C(ADOBE)); b.shape('ico2', V(hx, T + .05, hz), V(.14, .12, .14), C('#a87a52')); b.shape('box', V(hx, T + .05, hz + .14), V(.07, .06, .02), C('#2a1e18')); humo(b, r, hx, T + .2, hz, 4);
    for (let i = 0; i < 6; i++) b.shape('box', V(hx + .2 + (i % 2) * .03, T + Math.floor(i / 2) * .02, hz + .1), V(.14, .02, .02), C('#7a5a3a'), { rot: E(0, .4, 0) });
    busy.push({ x: hx, z: hz, r: .22 });
    // ollas, cazuelas y soles secándose en hileras
    for (let i = 0; i < 18; i++) { const x = CX3 - .6 + (i % 9) * .13, z = CZ3 + .58 + Math.floor(i / 9) * .1; if (hits(busy, x, z, -.05)) continue; b.shape(i % 3 === 2 ? 'cyl12' : 'ico1', V(x, T + (i % 3 === 2 ? 0 : .025), z), V(.035, i % 3 === 2 ? .02 : .03, .035), C(i % 3 ? BARRO : '#d88a5a')); }
    busy.push({ x: CX3, z: CZ3, r: .95 });
    // la calle de las tiendas de artesanía (fuera del patio) y la milpita con el banco de barro
    for (const e of T3EDGES) if (outer(e.q, e.rr, e.k) === 'town' && Math.hypot(e.x - CX3, e.z - CZ3) > 1.2) { const a = Math.atan2(e.z - CZ3, e.x - CX3); const x = e.x - Math.cos(a) * .28, z = e.z - Math.sin(a) * .28; if (!inT3(x, z, .05) || hits(busy, x, z)) continue; casa(b, x, T, z, .22, .16, .14, COYO[Math.floor(r() * COYO.length)], { rot: Math.PI / 2 - a + Math.PI, wins: 1 }); for (let k = 0; k < 4; k++) b.shape('ico1', V(x + Math.cos(a) * .12 + (k - 1.5) * .04 * Math.sin(a), T + .02, z + Math.sin(a) * .12 - (k - 1.5) * .04 * Math.cos(a)), V(.018, .02, .018), C(LIFE[k])); busy.push({ x, z, r: .16 }); }
    fill3(b, r, busy, { step: .24, keep: .45, plant: (x, z) => { const t = r(); if (outer(0, 0, 3) === 'field' && x < .2 && z < .3) for (let k = 0; k < 3; k++) b.shape('cone4', V(x + (k - 1) * .04, T, z), V(.012, .12, .012), C('#7fa84a')); else if (t < .65) parkTree(b, x, z, 1.05 + r() * .3, r); else house(b, x, T, z, .14, .12, .12, COYO[Math.floor(r() * COYO.length)], r() * 6, r, 'gable'); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Barbacoa de hoyo (Texcoco) =====================
  // Domingo de barbacoa: dos hoyos tapados con pencas humeando, las pencas apiladas y la leña; la cocina con las
  // ollas del consomé; las mesas largas con mantel de plástico llenas de gente; el corral con los borregos; el
  // magueyal en hileras (sus tramos de campo) y el pueblo en su orilla de pueblo.
  function barbacoa3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8250);
    const outer = out3(nb, ['field', 'town', 'field', 'field', 'grass', 'field']);
    floorBlend(g, T3, outer, 8250, 'field');
    const busy = [];
    // los hoyos humeando
    for (const [x, z] of [[.1, .2], [.45, -.05]]) {
      b.shape('cyl12', V(x, T - .004, z), V(.2, .03, .2), C('#8a6a4a')); b.shape('ico1', V(x, T - .02, z), V(.17, .07, .17), C('#7a5a3a'));
      for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28 + .2, d = .05 + (i % 3) * .025; b.shape('box', V(x + Math.cos(a) * d, T + .035 + (i % 2) * .006, z + Math.sin(a) * d), V(.2, .012, .05), C(i % 2 ? '#6f9f95' : '#7fae9f'), { rot: E(0, -a, (i % 2 ? .15 : -.1)) }); }
      humo(b, r, x, T + .08, z, 5); busy.push({ x, z, r: .24 });
    }
    for (let i = 0; i < 8; i++) b.shape('box', V(.75 + (i % 4) * .02, T + Math.floor(i / 4) * .015, .25), V(.22, .015, .06), C('#7fae9f'), { rot: E(0, .8 + i * .1, 0) });
    for (let i = 0; i < 6; i++) b.shape('box', V(-.25 + (i % 2) * .03, T + Math.floor(i / 2) * .02, .5), V(.16, .02, .02), C('#7a5a3a'), { rot: E(0, .4, 0) });
    busy.push({ x: .75, z: .25, r: .14 }, { x: -.25, z: .5, r: .1 });
    // la cocina: lámina, comales y las ollas del consomé
    const kx = 1.6, kz = .85;
    b.shape('box', V(kx, T, kz), V(.5, .02, .34), C('#cfc6b4')); for (const [dx, dz] of [[-.23, -.15], [.23, -.15], [-.23, .15], [.23, .15]]) b.shape('box', V(kx + dx, T, kz + dz), V(.015, .2, .015), C('#8a8a88'));
    b.shape('box', V(kx, T + .2, kz), V(.56, .012, .4), C('#a8a8a0'), { rot: E(.08, 0, 0) });
    for (let i = 0; i < 3; i++) { const x = kx - .15 + i * .15; b.shape('cyl12', V(x, T, kz - .05), V(.06, .08, .06), C('#3a3a3a')); humo(b, r, x, T + .12, kz - .05, 2); }
    for (let i = 0; i < 3; i++) person(b, kx - .15 + i * .15, kz + .08, i);
    busy.push({ x: kx, z: kz, r: .32 });
    // las mesas largas con mantel y la gente
    for (const [z, col] of [[1.0, '#e84a8a'], [1.3, '#2fa3d9'], [1.6, '#f2c230']]) {
      const x = .35; b.shape('box', V(x, T, z), V(.8, .06, .1), C(col)); for (const s2 of [-1, 1]) b.shape('box', V(x, T, z + s2 * .09), V(.76, .03, .03), C('#a0703f'));
      for (let k = 0; k < 7; k++) { b.shape('cyl12', V(x - .33 + k * .11, T + .06, z), V(.02, .01, .02), C('#fbf6ec')); person(b, x - .33 + k * .11, z + (k % 2 ? .09 : -.09), k, -.015); }
      busy.push({ x: x - .25, z, r: .16 }, { x: x + .25, z, r: .16 }, { x, z, r: .16 });
    }
    // el corral con los borregos
    const cx = -.3, cz = -.35;
    for (let i = 0; i < 12; i++) { const a0 = i / 12 * 6.28, a1 = (i + 1) / 12 * 6.28; seg(b, cx + Math.cos(a0) * .3, cz + Math.sin(a0) * .22, cx + Math.cos(a1) * .3, cz + Math.sin(a1) * .22, .015, .06, '#8a6a4a'); }
    for (let i = 0; i < 8; i++) { const x = cx + (r() - .5) * .4, z = cz + (r() - .5) * .28; b.shape('oct1', V(x, T + .03, z), V(.035, .025, .045), C('#f2ede0')); b.shape('oct1', V(x, T + .04, z + .04), V(.014, .014, .016), C('#3a3a3a')); }
    busy.push({ x: cx, z: cz, r: .32 });
    // el magueyal en hileras en lo que queda
    rows3(.3, .24, .08, (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0); for (let t = .05; t < L; t += .22) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; if (hits(busy, x, z, .02)) continue; agave(b, x, T, z, 1.25 + r() * .3, r); busy.push({ x, z, r: .07 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Hacienda pulquera =====================
  // El casco con su portal de arcos y el patio, la capilla con espadaña, el tinacal abierto con las tinas de pulque
  // en fila y el tinacalero, el chacuaco de ladrillo, el burro con los barriles saliendo por el camino; y el
  // magueyal en hileras llenando todo lo demás, con el tlachiquero raspando un maguey.
  function pulquera3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8260);
    const outer = out3(nb, ['field', 'field', 'field', 'field', 'grass', 'field']);
    floorBlend(g, T3, outer, 8260, 'field');
    const busy = [], W = '#efe2c8', ROJO = '#a8432e';
    const hx = .3, hz = .35;
    // el patio del casco
    b.shape('box', V(hx, T - .001, hz + .25), V(1.1, .012, .7), C('#d8c8a6'));
    // el casco con portal de arcos
    b.shape('box', V(hx, T, hz - .15), V(1.0, .2, .32), C(W)); b.shape('box', V(hx, T + .2, hz - .15), V(1.02, .02, .34), C(ROJO));
    for (let i = 0; i < 9; i++) { const x = hx - .44 + i * .11; b.shape('box', V(x, T, hz + .012), V(.06, .12, .006), C('#6b4a3a')); b.shape('cyl12', V(x, T + .12, hz + .013), V(.03, .006, .03), C('#6b4a3a'), { rot: E(Math.PI / 2, 0, 0) }); }
    busy.push({ x: hx - .3, z: hz - .15, r: .22 }, { x: hx + .3, z: hz - .15, r: .22 }, { x: hx, z: hz - .15, r: .22 });
    // la capilla con espadaña
    const cx = hx + .7, cz = hz - .2;
    b.shape('box', V(cx, T, cz), V(.22, .26, .3), C(W)); b.gable(cx, T + .26, cz, .34, .24, .07, C(ROJO), Math.PI / 2);
    b.shape('box', V(cx, T + .2, cz + .16), V(.16, .16, .03), C(W)); b.shape('box', V(cx, T + .26, cz + .178), V(.04, .05, .004), C('#3a2a1e'));
    busy.push({ x: cx, z: cz, r: .2 });
    // el tinacal abierto: techo sobre pilares y las tinas de pulque en fila
    const tx = hx - .15, tz = hz + .45;
    b.shape('box', V(tx, T, tz), V(.7, .02, .3), C('#cfc6b4'));
    for (let i = 0; i < 5; i++) for (const s2 of [-1, 1]) b.shape('box', V(tx - .32 + i * .16, T, tz + s2 * .14), V(.02, .16, .02), C('#e6d6b6'));
    b.gable(tx, T + .16, tz, .76, .34, .07, C(ROJO), 0);
    for (let i = 0; i < 5; i++) { const x = tx - .28 + i * .14; b.shape('box', V(x, T, tz), V(.1, .06, .16), C('#8a6a4a')); b.shape('box', V(x, T + .058, tz), V(.08, .006, .14), C('#f4f0e6')); }
    person(b, tx + .05, tz + .05, 2);
    busy.push({ x: tx, z: tz, r: .38 });
    // el chacuaco
    b.shape('cyl12', V(hx + .55, T, hz + .45), V(.05, .55, .05), C('#b8643a')); b.shape('cyl12', V(hx + .55, T + .55, hz + .45), V(.065, .03, .065), C('#8a4a2a'));
    busy.push({ x: hx + .55, z: hz + .45, r: .08 });
    // el camino con el burro cargado de barriles
    seg(b, hx, hz + .6, .9, 2.4, .14, .01, '#c9b48a', T - .001); busyLine(busy, hx, hz + .6, .9, 2.4, .12);
    cow(b, .55, T, 1.4, .3, r, true); for (const s2 of [-1, 1]) b.shape('cyl12', V(.55 + s2 * .025, T + .04, 1.4), V(.014, .035, .014), C('#a0703f')); person(b, .6, 1.5, 4);
    // el magueyal en hileras, y el tlachiquero raspando uno
    rows3(-.4, .22, .07, (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0); for (let t = .05; t < L; t += .2) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; if (hits(busy, x, z, .02)) continue; agave(b, x, T, z, 1.3 + r() * .35, r); busy.push({ x, z, r: .07 }); } });
    person(b, 1.7, .55, 1); b.shape('cyl6', V(1.73, T + .03, .55), V(.006, .08, .006), C('#a0703f'), { rot: E(0, 0, .6) });
    g.add(mesh(b));
    return g;
  }

  return {
    mex_sol7: { name: 'Pirámide del Sol · 7', cells: FLOWER7, make: sol7 },
    mex_luna7: { name: 'Pirámide de la Luna · 7', cells: FLOWER7, make: luna7 },
    mex_nevado7: { name: 'Nevado de Toluca · 7', cells: FLOWER7, make: nevado7 },
    mex_cosmovitral7: { name: 'Cosmovitral · 7', cells: FLOWER7, make: cosmovitral7 },
    mex_satelite7: { name: 'Torres de Satélite · 7', cells: FLOWER7, make: satelite7 },
    mex_acueducto7: { name: 'Acueducto del Padre Tembleque · 7', cells: FLOWER7, make: acueducto7 },
    mex_tepotzotlan7: { name: 'Templo de Tepotzotlán · 7', cells: FLOWER7, make: tepotzotlan7 },
    mex_malinalco7: { name: 'Malinalco · 7', cells: FLOWER7, make: malinalco7 },
    mex_valle7: { name: 'Valle de Bravo · 7', cells: FLOWER7, make: valle7 },
    mex_quetzalcoatl7: { name: 'Templo de Quetzalcóatl · 7', cells: FLOWER7, make: quetzalcoatl7 },
    mex_mexicable7: { name: 'Mexicable · 7', cells: FLOWER7, make: mexicable7 },
    mex_chalma7: { name: 'Santuario de Chalma · 7', cells: FLOWER7, make: chalma7 },
    mex_acolman7: { name: 'Convento de Acolman · 7', cells: FLOWER7, make: acolman7 },
    mex_izta7: { name: 'Iztaccíhuatl · 7', cells: FLOWER7, make: izta7 },
    mex_ixtapan7: { name: 'Balneario de Ixtapan de la Sal · 7', cells: FLOWER7, make: ixtapan7 },
    mex_flores3: { name: 'Campos de flores · 3', cells: T3, make: flores3 },
    mex_truchas3: { name: 'Criadero de truchas · 3', cells: T3, make: truchas3 },
    mex_llano3: { name: 'Llano de paseo · 3', cells: T3, make: llano3 },
    mex_barro3: { name: 'Taller de barro · 3', cells: T3, make: barro3 },
    mex_barbacoa3: { name: 'Barbacoa de hoyo · 3', cells: T3, make: barbacoa3 },
    mex_pulquera3: { name: 'Hacienda pulquera · 3', cells: T3, make: pulquera3 },
  };
}
