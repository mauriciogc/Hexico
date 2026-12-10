// Un solo archivo por estado (1 dic): aquí están todas las joyas y rincones de Guerrero, hechos a mano (joyas
// de 7, rincones de 3). El monumento manda, con espacio abierto y gente; las orillas van SUELTAS (palmas, árboles
// y alguna casita salteada, nunca un cordón de casas). Herramientas comunes en mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { house, palm, palapa, boat, foam, bigLeaf, papelPicado, streetLamp, mangrove } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste
const SIDE = (...t) => k => t[k];
const TOWN = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const COAST = SIDE('beach', 'beach', 'beach', 'beach', 'grass', 'beach');
const ROCA = ['#a8987e', '#9a8a72', '#b4a488', '#8c7e68'];
const ACANT = ['#9a7a62', '#8a6c56', '#a8866a', '#7e624e']; // acantilado de Acapulco
const SOMB = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#e84a8a'];
// Taxco: casas blancas de teja roja
const BLANCA = '#f8f4ec', TEJA = '#b8432e';

export function groPiezas(K) {
  const { T, mesh, floorBlend, person, jacaranda, parkTree, strip } = K;
  const { inF, hits, byMid, outerOf, grove, busyLine, carA, laurel, globero, humo, seg, stall, iglesia, bed, portales,
    T3, inT3, out3, fill3, rows3, gente, retablo, cerro, kiosko, fuente, banca, cunas, conMar, puntos, puntos3, espuma, sombrilla, YW, YB } = manoKit(K);

  // ---------- reusables de Guerrero ----------
  // casa de Taxco: blanca con techo de teja (y a la altura y del cerro)
  const casaT = (b, r, x, z, rot, y = T, s = 1) => { const w = (.15 + r() * .06) * s, d = .13 * s, h = (.1 + r() * .04) * s; b.shape('box', V(x, y - .02, z), V(w, h + .02, d), C(BLANCA), { rot: E(0, rot, 0) }); b.gable(x, y + h, z, w + .025, d + .025, .06 * s, C(TEJA), rot); b.shape('box', V(x + Math.sin(rot) * (d / 2 + .002), y + h * .35, z + Math.cos(rot) * (d / 2 + .002)), V(.03, .05, .004), C('#5a3a28'), { rot: E(0, rot, 0) }); };
  // orilla suelta de costa o de tierra: palmas, árboles y alguna casita
  const orilla = (b, r, busy, test, { keep = .32, casas = .15, palmas = .5, y = T, m = .05 } = {}) => grove(b, r, busy, { step: .3, keep, m, test, plant: (x, z) => {
    const t = r(), yy = typeof y === 'function' ? y(x, z) : y;
    if (t < casas) casaT(b, r, x, z, Math.atan2(-x, -z), yy);
    else if (t < casas + palmas) palm(b, x, yy, z, 1.1 + r() * .3, r);
    else tree(b, x, yy, z, 1.8 + r() * .4, r, '#4f8a42');
    busy.push({ x, z, r: .1 });
  } });
  // Cristo blanco de brazos abiertos (s = escala)
  function cristo(b, x, y, z, s, col = '#f4f2ec', col2 = '#e4e0d6') {
    b.shape('cone8', V(x, y, z), V(.09 * s, .5 * s, .09 * s), C(col));
    b.shape('box', V(x, y + .42 * s, z), V(.5 * s, .07 * s, .07 * s), C(col2));
    b.shape('box', V(x, y + .44 * s, z), V(.12 * s, .1 * s, .08 * s), C(col));
    b.shape('oct1', V(x, y + .58 * s, z), V(.04 * s, .05 * s, .04 * s), C(col));
  }

  // ===================== Clavadistas de La Quebrada =====================
  // El acantilado manda (rehecho 1 dic): la grieta de mar que entra por el centro entre dos paredes de roca altas
  // y rugosas, de peñascos apilados que caen al agua con espuma; arriba a la izquierda, el altar de la Virgen con
  // la plataforma de donde se avienta el clavadista (cae y vuelve a subir); a la derecha, el hotel blanco con sus
  // terrazas escalonadas llenas de gente mirando; palmas y matorral en lo alto.
  function quebrada7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9100);
    const W = cunas(FLOWER7, (x, z) => z > 1.15 || (Math.abs(x) < .5 && z > -.95) ? 'sea' : 'grass'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COAST, W.piso), 9100, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    const cerca = (x, z, d) => [[d, 0], [-d, 0], [0, d], [0, -d], [d * .7, d * .7], [-d * .7, d * .7], [d * .7, -d * .7], [-d * .7, -d * .7]].some(([a, c]) => mar(x + a, z + c));
    const alto = (x, z) => (x < 0 ? .95 : .62) + Math.sin(x * 3.1 + z * 2.3) * .05 - Math.max(0, Math.hypot(x, z) - 1.7) * .25;
    // la meseta de roca: bloques con su capa de verde arriba
    for (let x = -2.5; x < 2.6; x += .24) for (let z = -2.6; z < 2.0; z += .24) {
      const px = x + (r() - .5) * .05, pz = z + (r() - .5) * .05;
      if (!inF(px, pz, .03) || mar(px, pz) || cerca(px, pz, .2)) continue;
      const h = alto(px, pz);
      b.shape('box', V(px, YW - .02, pz), V(.25, T - YW + h + .02, .25), C(ACANT[Math.floor(r() * 4)]), { rot: E(0, (r() - .5) * .25, 0) });
      b.shape('box', V(px, T + h, pz), V(.24, .02, .24), C(['#7a9a48', '#86a24e', '#6f9044'][Math.floor(r() * 3)]));
    }
    // la pared que cae al mar: peñascos redondeados apilados, cada vez más chicos arriba
    for (let x = -2.5; x < 2.6; x += .17) for (let z = -2.6; z < 2.0; z += .17) {
      const px = x + (r() - .5) * .05, pz = z + (r() - .5) * .05;
      if (!inF(px, pz, .03) || mar(px, pz) || !cerca(px, pz, .2)) continue;
      const h = alto(px, pz);
      for (let y = YW - .04, k = 0; y < T + h - .05; k++) { const s = .17 - k * .012, hh = .17 + r() * .07; b.shape('ico0', V(px + (r() - .5) * .04, y + hh * .5, pz + (r() - .5) * .04), V(s, hh * .62, s), C(ACANT[(k + Math.floor(r() * 2)) % 4]), { rot: E(0, r() * 3, 0) }); y += hh * .85; }
      if (r() < .4) b.shape('oct1', V(px, T + h, pz), V(.07, .035, .07), C('#7a9a48'));
    }
    // el mar de la grieta: espuma al pie de las rocas y en la boca
    for (let x = -2.4; x < 2.5; x += .16) for (let z = -1.0; z < 2.5; z += .16) { const px = x + (r() - .5) * .06, pz = z + (r() - .5) * .06; if (inF(px, pz, .04) && mar(px, pz) && !mar(px + .16, pz) + !mar(px - .16, pz) + !mar(px, pz - .16) > 0 && r() < .6) foam(b, px, YW + .004, pz, .07 + r() * .05, r() * 6.28); }
    espuma(b, r, mar, 14);
    // el altar y la plataforma del clavadista (izquierda, junto a la grieta)
    const ax = -.62, az = -.2, ay = T + alto(ax, az);
    b.shape('box', V(ax - .12, ay, az - .05), V(.24, .2, .16), C('#f4efe2')); b.shape('cyl12', V(ax - .12, ay + .2, az - .05), V(.1, .006, .08), C('#f4efe2'), { rot: E(0, 0, Math.PI / 2) });
    b.shape('box', V(ax - .02, ay + .05, az - .05), V(.004, .1, .06), C('#2f6fb0')); b.shape('oct1', V(ax - .015, ay + .12, az - .05), V(.008, .012, .012), C('#f2c230'));
    for (let i = 0; i < 6; i++) b.shape('oct1', V(ax - .2 + i * .035, ay + .01, az + .06), V(.012, .012, .012), C(['#e84a8a', '#f2c230', '#fbf6ec'][i % 3]));
    b.shape('box', V(ax + .1, ay, az), V(.14, .02, .1), C('#d8ccb4'));
    // el hotel blanco de la derecha con terrazas escalonadas hacia la grieta
    const hx = 1.15, hz = -.1;
    for (let k = 0; k < 3; k++) { const y = T + alto(hx, hz) - k * .14, x = hx - .1 - k * .2; b.shape('box', V(x, y - .14, hz), V(.24, .16, .7), C('#f6f2ea')); b.shape('box', V(x, y + .02, hz), V(.26, .015, .72), C('#e8dccc')); bar(b, V(x - .12, y + .08, hz - .35), V(x - .12, y + .08, hz + .35), .004, '#2a2a2a'); for (let i = 0; i < 5; i++) person(b, x - .06, hz - .28 + i * .14, i + k, y - T + .035); }
    b.shape('box', V(hx + .25, T + alto(hx, hz), hz), V(.3, .3, .75), C('#f6f2ea')); for (let i = 0; i < 5; i++) b.shape('box', V(hx + .099, T + alto(hx, hz) + .08, hz - .3 + i * .15), V(.004, .12, .08), C('#7fb8d8'));
    busy.push({ x: hx, z: hz, r: .5 });
    // los de abajo, en las rocas de la boca
    for (let i = 0; i < 6; i++) { const x = -1.2 + i * .45, z = 1.0; if (!mar(x, z) && inF(x, z, .05)) person(b, x, z, i, alto(x, z) - .02); }
    // palmas y matorral en lo alto
    grove(b, r, [{ x: ax, z: az, r: .35 }, ...busy], { step: .3, keep: .35, test: (x, z) => !mar(x, z) && !cerca(x, z, .3), plant: (x, z) => { const y = T + alto(x, z) + .02; if (r() < .55) palm(b, x, y, z, 1.1 + r() * .3, r); else b.shape('oct1', V(x, y + .03, z), V(.07, .04, .07), C('#7a9a48')); } });
    g.add(mesh(b));
    // el clavadista: cae del borde al mar y vuelve a empezar
    const cb = new Builder(); person(cb, 0, 0, 0, -T); for (const s of [-1, 1]) cb.shape('box', V(s * .02, .04, 0), V(.006, .05, .006), C('#c9926a'), { rot: E(0, 0, s * 2.6) });
    const clav = mesh(cb); g.add(clav);
    const x0 = ax + .14, y0 = ay + .02, x1 = 0, y1 = YW;
    g.userData.update = t => { const f = (t * .25) % 1, k = f < .3 ? 0 : Math.min(1, (f - .3) / .4); clav.position.set(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k * k + Math.sin(k * Math.PI) * .12, az); clav.rotation.z = -k * Math.PI; clav.visible = f < .85; };
    g.userData.update(0);
    return g;
  }

  // ===================== Santa Prisca =====================
  // El templo manda: Santa Prisca de cantera rosa, con sus dos torres labradísimas, la portada como retablo y la
  // cúpula de azulejo verde y amarillo; enfrente, la Plaza Borda con sus laureles, el kiosko, bancas y gente; atrás
  // asoman unas casas blancas de teja en la ladera.
  function prisca7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9110);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9110, 'town');
    const busy = [];
    const MX = 0, MZ = -.85, W = .66, L = 1.25, H = .55, RO = '#e0a08a';
    const door = iglesia(b, MX, MZ, { w: W, l: L, h: H, th: 1.55, tw: .24, towers: 2, col: '#e8b49e', front: RO, trim: '#f2cbb8', dome: '#2f8a5a', tiles: ['#2f8a5a', '#f2c230', '#fbf6ec'], roof: '#ecc4b4', r });
    retablo(b, r, MX, MZ, { w: W, l: L, h: H, relief: '#f2c4b0', leaf: '#c88a76', accent: '#f8e0d0', saint: '#f8ece4' });
    // las torres labradas: relieve en los dos cuerpos de arriba
    for (const s of [-1, 1]) { const tx = MX + s * (W / 2 + .055), tz = MZ + L / 2 - .13; for (let i = 0; i < 14; i++) { const a = r() * 6.283; b.shape('oct1', V(tx + Math.cos(a) * .125, T + .9 + r() * .5, tz + Math.sin(a) * .125), V(.018, .022, .018), C(i % 3 ? '#f2c4b0' : '#c88a76')); } }
    busy.push({ x: MX, z: MZ, r: .9 });
    // la Plaza Borda
    const PZ = 1.05;
    b.shape('box', V(0, T - .004, PZ), V(2.3, .014, 1.2), C('#e8dfcc'));
    kiosko(b, 0, PZ, 1.0, '#6a8a6a'); busy.push({ x: 0, z: PZ, r: .3 });
    for (const [x, z] of [[-.8, PZ - .3], [.8, PZ - .3], [-.8, PZ + .35], [.8, PZ + .35]]) { bed(b, x, z, .38, .26); laurel(b, x, z, 1.3, r); banca(b, x, z + .19, 0); busy.push({ x, z, r: .24 }); }
    globero(b, r, .45, PZ + .35);
    gente(b, r, 24, () => { const x = -1.1 + r() * 2.2, z = PZ - .6 + r() * 1.2; return hits(busy, x, z) ? null : [x, z]; });
    gente(b, r, 6, () => [door[0] + (r() - .5) * .5, door[1] + r() * .15]);
    // casas blancas de teja en la ladera de atrás, sueltas y lejos de la orilla
    for (let i = 0; i < 18; i++) { const x = -1.7 + r() * 3.4, z = -2.1 + r() * .8; if (!inF(x, z, .35) || hits(busy, x, z)) continue; casaT(b, r, x, z, 0, T + (-1.3 - z) * .3 + .05); busy.push({ x, z, r: .1 }); }
    orilla(b, r, busy, (x, z) => z > -1.3, { palmas: .1 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Teleférico de Taxco =====================
  // Las góndolas mandan: suben y bajan (se mueven) por el cable desde la estación de abajo, entre las casas blancas
  // de teja de Taxco, hasta la estación del cerro arriba; las torres del cable; el cerro verde con sus árboles; la
  // gente haciendo fila en la estación.
  function teleferico7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9120);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9120, byMid((x, z) => z < -.3 ? 'grass' : 'town'));
    const busy = [];
    const HX = .5, HZ = -1.3;
    const hy = cerro(b, HX, HZ, 1.45, 8, .13, ['#8aa860', '#82a05a', '#90ae64'], .85);
    // estaciones
    const A = [-.9, 1.2], B = [HX, HZ], yA = T + .32, yB = T + hy(...B) + .32;
    b.shape('box', V(A[0], T, A[1]), V(.4, .28, .3), C('#f2ece0')); b.shape('box', V(A[0], T + .28, A[1]), V(.46, .04, .36), C('#c8432e'));
    for (let i = 0; i < 8; i++) person(b, A[0] - .15 + (i % 4) * .1, A[1] + .25 + Math.floor(i / 4) * .08, i);
    b.shape('box', V(B[0], T + hy(...B), B[1]), V(.42, .3, .32), C('#f2ece0')); b.shape('box', V(B[0], T + hy(...B) + .3, B[1]), V(.48, .04, .38), C('#c8432e'));
    busy.push({ x: A[0], z: A[1], r: .3 }, { x: B[0], z: B[1], r: .3 });
    // las torres del cable y los dos cables
    for (const f of [.33, .66]) { const x = A[0] + (B[0] - A[0]) * f, z = A[1] + (B[1] - A[1]) * f, y0 = T + (z < -.3 ? hy(x, z) : 0), yt = yA + (yB - yA) * f + .02; b.shape('box', V(x, y0, z), V(.04, yt - y0, .04), C('#7a7a7a')); b.shape('box', V(x, yt, z), V(.14, .02, .03), C('#7a7a7a')); busy.push({ x, z, r: .1 }); }
    const dx = (B[0] - A[0]), dz = (B[1] - A[1]), Ln = Math.hypot(dx, dz), nx = -dz / Ln * .05, nz = dx / Ln * .05;
    for (const s of [-1, 1]) bar(b, V(A[0] + nx * s, yA, A[1] + nz * s), V(B[0] + nx * s, yB, B[1] + nz * s), .003, '#3a3a3a');
    busyLine(busy, ...A, ...B, .18);
    // el pueblo blanco abajo (en medio de la pieza, no en la orilla)
    for (let x = -1.9; x < 2; x += .2) for (let z = -.5; z < 1.7; z += .18) { const px = x + (r() - .5) * .05, pz = z + (r() - .5) * .05; if (!inF(px, pz, .4) || hits(busy, px, pz) || r() < .35) continue; casaT(b, r, px, pz, Math.atan2(-px, 1 - pz) * .3, T + Math.max(0, -pz) * .15); busy.push({ x: px, z: pz, r: .08 }); }
    // árboles en el cerro
    grove(b, r, busy, { step: .24, keep: .5, test: (x, z) => Math.hypot(x - HX, (z - HZ) / .85) < 1.35, plant: (x, z) => { tree(b, x, T + hy(x, z), z, 1.8 + r() * .3, r, '#4f8a42'); busy.push({ x, z, r: .08 }); } });
    orilla(b, r, busy, () => true, { palmas: .15, casas: .1 });
    g.add(mesh(b));
    // las góndolas que suben y bajan
    const mk = col => { const gb = new Builder(); gb.shape('box', V(0, -.1, 0), V(.06, .06, .06), C(col)); gb.shape('box', V(0, -.07, 0), V(.062, .02, .062), C('#cfe0ea')); gb.shape('box', V(0, -.04, 0), V(.006, .04, .006), C('#3a3a3a')); return mesh(gb); };
    const gs = [mk('#e8433a'), mk('#f2c230'), mk('#2fa3d9'), mk('#5aa860')];
    gs.forEach(m => g.add(m));
    g.userData.update = t => gs.forEach((m, i) => { const up = i % 2 === 0, f = ((t * .05 + i * .25) % 1), k = up ? f : 1 - f, s = up ? -1 : 1; m.position.set(A[0] + dx * k + nx * s, yA + (yB - yA) * k, A[1] + dz * k + nz * s); });
    g.userData.update(0);
    return g;
  }

  // ===================== Bahía de Acapulco =====================
  // La bahía manda (rehecha 1 dic): el mar azul entra en herradura y llena el frente; alrededor, la franja de arena
  // con las sombrillas de colores, la gente y la espuma de la orilla; detrás de la arena, la fila de hoteles altos
  // de la costera siguiendo la curva, con palmas; en el agua, los barcos, las lanchas y el paracaídas que da
  // vueltas (se mueve); atrás, el cerro verde con unas casitas.
  function acapulco7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9130);
    const W = cunas(FLOWER7, (x, z) => z > .3 + x * x * .2 ? 'sea' : z > -.75 + x * x * .16 ? 'beach' : 'town'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COAST, W.piso), 9130, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    const junto = (x, z, t, d) => [[d, 0], [-d, 0], [0, d], [0, -d], [d * .7, d * .7], [-d * .7, d * .7]].some(([a, c]) => at(x + a, z + c) === t);
    const P = puntos(.15, r).map(([x, z]) => [x, z, at(x, z)]);
    // la orilla del mar con espuma, la arena con sombrillas y gente
    for (const [x, z, t] of P) {
      if (t === 'sea') { if (junto(x, z, 'beach', .15) && r() < .7) foam(b, x, YW + .004, z, .07 + r() * .05, r() * 6.28); continue; }
      if (t !== 'beach') continue;
      if (junto(x, z, 'sea', .14)) { if (r() < .3) person(b, x, z, Math.floor(r() * 6), YB - T); }
      else if (r() < .32) sombrilla(b, x, z, Math.floor(r() * 6));
      else if (r() < .15) person(b, x, z, Math.floor(r() * 6), YB - T);
    }
    // la costera: hoteles altos justo detrás de la arena, mirando al mar
    for (const [x, z, t] of P) {
      if (t !== 'town' || !junto(x, z, 'beach', .3) || r() < .45 || hits(busy, x, z) || !inF(x, z, .12)) continue;
      const h = .45 + r() * .6, w = .17 + r() * .06;
      b.shape('box', V(x, T, z), V(w, h, .15), C(['#f4efe6', '#e8e4dc', '#f2e2c8', '#dfe8ec', '#f6e6d8'][Math.floor(r() * 5)]));
      for (let y = .06; y < h - .03; y += .06) b.shape('box', V(x, T + y, z + .076), V(w * .85, .015, .004), C('#8fb8d0'));
      b.shape('box', V(x, T + h, z), V(w + .01, .015, .16), C('#c8c0b0'));
      busy.push({ x, z, r: .13 });
    }
    // palmas y coches en la costera
    for (const [x, z, t] of P) { if (t !== 'town' || hits(busy, x, z, -.02) || !junto(x, z, 'beach', .45) || r() < .7) continue; if (r() < .6) palm(b, x, T, z, 1.2, r); else carA(b, x, z, 0, SOMB[Math.floor(r() * 6)]); busy.push({ x, z, r: .08 }); }
    // barcos y lanchas en la bahía
    for (const [x, z, a, c] of [[-.5, 1.4, .5, '#fbf6ec'], [.55, 1.15, -.4, '#e8433a'], [.1, 2.05, 1.2, '#2fa3d9'], [-.15, .95, 0, '#f2c230']]) if (inF(x, z, .15) && mar(x, z)) boat(b, x, YW + .012, z, a, c);
    if (mar(.95, 1.85)) { b.shape('box', V(.95, YW + .01, 1.85), V(.12, .05, .42), C('#fbf6ec'), { rot: E(0, .6, 0) }); b.shape('box', V(.95, YW + .06, 1.85), V(.08, .05, .2), C('#2f6fb0'), { rot: E(0, .6, 0) }); }
    // atrás: el cerro verde con casitas y árboles sueltos
    orilla(b, r, busy, (x, z) => at(x, z) === 'town', { casas: .3, palmas: .3, keep: .3 });
    g.add(mesh(b));
    // el paracaídas que da vueltas por la bahía
    const pb = new Builder(); pb.shape('ico1', V(0, .5, 0), V(.12, .05, .08), C('#e8433a')); pb.shape('ico1', V(0, .505, 0), V(.06, .052, .082), C('#f2c230')); bar(pb, V(0, .47, 0), V(0, .38, 0), .002, '#3a3a3a'); person(pb, 0, 0, 2, .33 - T);
    const para = mesh(pb); g.add(para);
    g.userData.update = t => { const a = t * .25; para.position.set(Math.cos(a) * .8, T, 1.55 + Math.sin(a) * .5); };
    g.userData.update(0);
    return g;
  }

  // ===================== Fuerte de San Diego =====================
  // El fuerte manda: la fortaleza de piedra en forma de estrella de cinco puntas, con sus baluartes, la muralla
  // inclinada, el foso, los cañones asomando, el patio con los cuarteles y la bandera; abajo y enfrente, la bahía
  // con el barco; palmas sueltas alrededor.
  function sandiego7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9140);
    const mar = (x, z) => z > 1.45 + Math.sin(x * 1.3) * .15;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => COAST(k)), 9140, byMid((x, z) => mar(x, z) ? 'sea' : z > 1.1 ? 'beach' : 'grass'));
    const busy = [];
    const FX = 0, FZ = -.3, R1 = 1.15, R0 = .62, H = .32, PI2 = ['#c8b898', '#bcaa88', '#d0c0a0'];
    // el foso
    b.shape('cyl12', V(FX, T - .006, FZ), V(1.45, .014, 1.4), C('#9ab0a0'));
    // la estrella: cinco baluartes en punta y las cortinas entre ellos
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i / 5 * 6.283, a1 = a + 6.283 / 10;
      const P = [FX + Math.cos(a) * R1, FZ + Math.sin(a) * R1], M = [FX + Math.cos(a1) * R0, FZ + Math.sin(a1) * R0], Mp = [FX + Math.cos(a - 6.283 / 10) * R0, FZ + Math.sin(a - 6.283 / 10) * R0];
      for (const [Q, S] of [[P, M], [Mp, P]]) { seg(b, ...Q, ...S, .14, H, PI2[i % 3]); seg(b, ...Q, ...S, .16, .03, '#a89878', T + H); }
      b.shape('box', V(P[0], T, P[1]), V(.16, H + .08, .16), C(PI2[(i + 1) % 3]), { rot: E(0, -a, 0) });
      b.shape('cyl12', V(P[0], T + H + .08, P[1]), V(.07, .1, .07), C(PI2[2])); b.shape('cone8', V(P[0], T + H + .18, P[1]), V(.08, .06, .08), C('#a89878'));
      for (const s of [-1, 1]) { const ca = a + s * .5; b.shape('cyl12', V(P[0] - Math.cos(a) * .2 + Math.cos(ca) * .05, T + H + .02, P[1] - Math.sin(a) * .2 + Math.sin(ca) * .05), V(.016, .12, .016), C('#2a2a2a'), { rot: E(0, 0, 0) }); }
    }
    // el patio: los cuarteles y la bandera
    b.shape('cyl12', V(FX, T - .002, FZ), V(R0 - .05, .015, R0 - .05), C('#e2d6be'));
    for (const [x, z, a] of [[FX - .2, FZ - .2, .3], [FX + .25, FZ - .15, -.4]]) { b.shape('box', V(x, T, z), V(.32, .18, .16), C('#e8dcc4'), { rot: E(0, a, 0) }); b.shape('box', V(x, T + .18, z), V(.34, .02, .18), C('#a8432e'), { rot: E(0, a, 0) }); }
    b.shape('box', V(FX + .05, T, FZ + .25), V(.012, .55, .012), C('#d8d8d8'));
    for (let i = 0; i < 3; i++) b.shape('box', V(FX + .1 + i * .07, T + .48, FZ + .25), V(.07, .1, .006), C(['#1f7a46', '#fbfaf4', '#c8352e'][i]), { sway: .3 });
    for (let i = 0; i < 10; i++) person(b, FX - .3 + r() * .6, FZ + .05 + r() * .25, i);
    busy.push({ x: FX, z: FZ, r: 1.5 });
    // la bahía con el barco
    espuma(b, r, mar, 14);
    b.shape('box', V(-.6, YW, 2.0), V(.5, .08, .16), C('#fbf6ec'), { rot: E(0, .2, 0) }); b.shape('box', V(-.62, YW + .08, 2.0), V(.28, .08, .12), C('#f4efe6'), { rot: E(0, .2, 0) }); b.shape('box', V(-.66, YW + .16, 2.0), V(.04, .1, .04), C('#c8352e'));
    boat(b, .9, YW + .012, 1.9, .6, '#2fa3d9');
    gente(b, r, 8, () => { const x = -1.4 + r() * 2.8, z = 1.3 + r() * .15; return mar(x, z) || !inF(x, z, .05) ? null : [x, z, YB - T]; });
    orilla(b, r, busy, (x, z) => !mar(x, z), { casas: .1 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Grutas de Cacahuamilpa =====================
  // La caverna manda: el cerro abierto por delante como un salón gigante, oscuro por dentro, con columnas enormes
  // donde se juntan estalactitas y estalagmitas, y la vereda de cemento que serpentea iluminada con sus lámparas y
  // la fila de visitantes; afuera, la boca con la selva baja y el estacionamiento con el camión.
  function cacahuamilpa7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9150);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('grass', 'forest', 'grass', 'forest', 'grass', 'grass')(k)), 9150, 'grass');
    const busy = [];
    const CZ = -.5, RC = 1.45, HC = .95, PIE = ['#b8a890', '#a89a84', '#c4b49c'];
    // el cascarón del cerro: pared en herradura y el techo que se asoma al fondo
    for (let i = 0; i < 26; i++) { const a = Math.PI * (1.05 + i / 25 * .9), x = Math.cos(a) * RC, z = CZ + Math.sin(a) * RC * .9; b.shape('box', V(x, T - .02, z), V(.32, HC + r() * .1, .3), C(PIE[i % 3]), { rot: E(0, -a, 0) }); b.shape('box', V(x, T - .02 + HC, z), V(.3, .03, .28), C('#7a9a48')); }
    for (let i = 0; i < 6; i++) { const x = -1.1 + i * .44, z = CZ - .85; b.shape('box', V(x, T + HC * .7, z), V(.46, .3, .5), C(PIE[i % 3])); }
    // el piso oscuro de la caverna
    b.shape('cyl12', V(0, T - .004, CZ), V(RC - .15, .016, (RC - .15) * .9), C('#4a4038'));
    // columnas: estalagmita abajo y estalactita arriba que casi se tocan
    for (const [x, z, s] of [[-.75, CZ - .2, 1.2], [.6, CZ - .45, 1.0], [-.1, CZ - .75, .9], [.9, CZ + .25, .8], [-.95, CZ + .3, .75]]) {
      b.shape('cone8', V(x, T, z), V(.12 * s, .5 * s, .12 * s), C('#d8c8a8'));
      b.shape('cone8', V(x, T + HC - .02, z), V(.11 * s, .45 * s, .11 * s), C('#d0c0a0'), { rot: E(Math.PI, 0, 0) });
      busy.push({ x, z, r: .15 * s });
    }
    for (let i = 0; i < 20; i++) { const x = -1.1 + r() * 2.2, z = CZ - 1 + r() * 1.2; b.shape('cone4', V(x, T + HC * .7 + .02, z), V(.025, .1 + r() * .1, .025), C('#ccbca0'), { rot: E(Math.PI, 0, 0) }); }
    // la vereda iluminada que serpentea, con la fila
    const P = [[.3, 1.6], [-.2, .9], [.35, .3], [-.45, -.2], [.15, -.9]];
    for (let i = 0; i < P.length - 1; i++) { strip(b, ...P[i], ...P[i + 1], .14, '#d8d0c0', T + .004, .008); busyLine(busy, ...P[i], ...P[i + 1], .1); const mx = (P[i][0] + P[i + 1][0]) / 2, mz = (P[i][1] + P[i + 1][1]) / 2; b.shape('box', V(mx + .1, T, mz), V(.012, .1, .012), C('#3a3a3a')); b.shape('oct1', V(mx + .1, T + .11, mz), V(.02, .02, .02), C('#ffe8a0')); }
    for (let i = 0; i < 16; i++) { const k = Math.floor(i / 4), f = (i % 4 + .5) / 4; person(b, P[k][0] + (P[k + 1][0] - P[k][0]) * f, P[k][1] + (P[k + 1][1] - P[k][1]) * f, i); }
    // afuera: el camión y la selva baja
    b.shape('box', V(1.4, T + .004, 1.6), V(.36, .14, .13), C('#e8e0d0'), { rot: E(0, -.4, 0) }); b.shape('box', V(1.4, T + .1, 1.6), V(.34, .03, .135), C('#8ab0c8'), { rot: E(0, -.4, 0) });
    grove(b, r, busy, { step: .26, keep: .5, test: (x, z) => Math.hypot(x, (z - CZ) / .9) > RC + .15, plant: (x, z) => { if (r() < .6) tree(b, x, T, z, 1.8 + r() * .4, r, '#6f9a48'); else bigLeaf(b, x, T, z, 1.2, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Zihuatanejo =====================
  // La bahía manda (rehecha 1 dic): el mar tranquilo entra hasta la playa del pueblo; el muelle largo de madera
  // con su gente y las lanchas amarradas; en la arena, las lanchas de pescadores varadas, las palapas de los
  // restaurantes con sus mesas y el paseo del pescador; atrás, el pueblo blanco suelto con palmas.
  function zihua7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9160);
    const W = cunas(FLOWER7, (x, z) => z > .6 + x * x * .14 ? 'sea' : z > -.5 + x * x * .1 ? 'beach' : 'town'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COAST, W.piso), 9160, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    const junto = (x, z, t, d) => [[d, 0], [-d, 0], [0, d], [0, -d]].some(([a, c]) => at(x + a, z + c) === t);
    const P = puntos(.15, r).map(([x, z]) => [x, z, at(x, z)]);
    // el muelle largo, de la arena hacia adentro del mar
    let mz0 = -1; for (let z = 0; z < 2.6; z += .05) if (mar(.3, z)) { mz0 = z; break; }
    if (mz0 > 0) {
      const mz1 = Math.min(2.4, mz0 + 1.2);
      b.shape('box', V(.3, YW + .03, (mz0 + mz1) / 2 - .1), V(.14, .025, mz1 - mz0 + .2), C('#9a6a40'));
      for (let z = mz0; z < mz1; z += .2) for (const s of [-1, 1]) b.shape('box', V(.3 + s * .07, YW - .03, z), V(.02, .08, .02), C('#6a4a30'));
      for (let i = 0; i < 5; i++) person(b, .3, mz0 + .05 + i * .22, i, YW - T + .055);
      for (const s of [-1, 1]) boat(b, .3 + s * .17, YW + .012, mz1 - .25, 0, SOMB[s > 0 ? 1 : 2]);
      busyLine(busy, .3, mz0 - .2, .3, mz1, .2);
    }
    // la orilla: espuma en el agua, lanchas varadas y gente en la arena; palapas detrás
    for (const [x, z, t] of P) {
      if (t === 'sea') { if (junto(x, z, 'beach', .15) && r() < .6) foam(b, x, YW + .004, z, .06 + r() * .05, r() * 6.28); continue; }
      if (t !== 'beach' || hits(busy, x, z)) continue;
      if (junto(x, z, 'sea', .16)) { if (r() < .25) { boat(b, x, YB, z, .2 + r() * .5, SOMB[Math.floor(r() * 6)]); busy.push({ x, z, r: .1 }); } }
      else if (junto(x, z, 'town', .2)) { if (r() < .22) { palapa(b, x, YB, z, 1.4); for (let k = 0; k < 3; k++) { const mx = x - .12 + k * .12; b.shape('cyl12', V(mx, YB, z + .12), V(.03, .05, .03), C('#e8e0d0')); person(b, mx + .04, z + .15, k, YB - T); } busy.push({ x, z, r: .25 }); } }
      else if (r() < .12) person(b, x, z, Math.floor(r() * 6), YB - T);
    }
    // el paseo del pescador y la gente
    for (const [x, z, t] of P) if (t === 'town' && junto(x, z, 'beach', .17) && r() < .25 && !hits(busy, x, z)) person(b, x, z, Math.floor(r() * 6));
    // el pueblo blanco suelto, con palmas
    orilla(b, r, busy, (x, z) => at(x, z) === 'town' && !junto(x, z, 'beach', .2), { casas: .45, palmas: .4, keep: .38 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Pie de la Cuesta =====================
  // La franja de arena manda (rehecha 1 dic): la playa larga y angosta entre el mar abierto con sus olas
  // (adelante) y la laguna quieta (atrás); en la arena, las palmas con hamacas, las enramadas con mecedoras, los
  // caballos y la gente; en la laguna, lanchas, el esquiador y el lirio.
  function piecuesta7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9170);
    const W = cunas(FLOWER7, (x, z) => z > .85 + x * .1 ? 'sea' : z < -.85 + x * .1 ? 'water' : 'beach'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, SIDE('beach', 'beach', 'beach', 'water', 'water', 'beach'), W.piso), 9170, W.piso);
    const busy = [];
    const junto = (x, z, t, d) => [[d, 0], [-d, 0], [0, d], [0, -d]].some(([a, c]) => at(x + a, z + c) === t);
    const P = puntos(.15, r).map(([x, z]) => [x, z, at(x, z)]);
    // olas: espuma en filas en el mar abierto y en la orilla
    for (const [x, z, t] of P) if (t === 'sea' && (junto(x, z, 'beach', .15) ? r() < .75 : r() < .14)) foam(b, x, YW + .004, z, .1 + r() * .06, r() * .4);
    // en la arena: palmas con hamacas, enramadas y gente
    const arena = P.filter(p => p[2] === 'beach' && !junto(p[0], p[1], 'sea', .12) && !junto(p[0], p[1], 'water', .12));
    for (const [x, z] of arena) {
      if (hits(busy, x, z, .05)) continue;
      const t = r();
      if (t < .12 && at(x + .26, z + .04) === 'beach') { palm(b, x, YB, z, 1.4, r); palm(b, x + .26, YB, z + .04, 1.3, r); bar(b, V(x, YB + .1, z), V(x + .26, YB + .1, z + .04), .012, SOMB[Math.floor(r() * 6)]); busy.push({ x: x + .13, z, r: .2 }); }
      else if (t < .17) { for (const [dx, dz] of [[-.12, -.1], [.12, -.1], [-.12, .1], [.12, .1]]) b.shape('box', V(x + dx, YB, z + dz), V(.015, .16, .015), C('#8a6a48')); b.shape('box', V(x, YB + .16, z), V(.32, .03, .26), C('#c8a860')); for (let k = 0; k < 3; k++) { b.shape('box', V(x - .08 + k * .08, YB, z), V(.04, .05, .05), C('#e8433a')); person(b, x - .08 + k * .08, z + .02, k, YB - T + .02); } busy.push({ x, z, r: .22 }); }
      else if (t < .25) person(b, x, z, Math.floor(r() * 6), YB - T);
      else if (t < .3) palm(b, x, YB, z, 1.2, r);
    }
    for (const [x, z] of arena.filter((_, i) => i % 23 === 5).slice(0, 3)) { if (hits(busy, x, z)) continue; b.shape('box', V(x, YB + .03, z), V(.09, .04, .03), C('#8a5a3a')); b.shape('box', V(x + .05, YB + .06, z), V(.03, .04, .025), C('#8a5a3a'), { rot: E(0, 0, .5) }); for (const [ox, oz] of [[-.03, -.01], [.03, -.01], [-.03, .01], [.03, .01]]) b.shape('box', V(x + ox, YB, z + oz), V(.008, .03, .008), C('#5a3a2a')); person(b, x, z, 2, YB - T + .05); }
    // la laguna: lanchas, el esquiador y el lirio
    const lag = P.filter(p => p[2] === 'water' && !junto(p[0], p[1], 'beach', .25));
    lag.filter((_, i) => i % 17 === 3).slice(0, 2).forEach(([x, z], i) => boat(b, x, YW + .012, z, 1.4 + i * .3, ['#2fa3d9', '#f2c230'][i]));
    const sk = lag[Math.floor(lag.length / 2)]; if (sk) { person(b, sk[0], sk[1], 0, YW - T + .01); bar(b, V(sk[0], YW + .05, sk[1]), V(sk[0] + .4, YW + .03, sk[1] + .1), .002, '#3a3a3a'); }
    for (const [x, z] of lag) if (r() < .12) b.shape('oct1', V(x, YW + .004, z), V(.04, .006, .035), C('#5f9a4a'));
    g.add(mesh(b));
    return g;
  }

  // ===================== Capilla de la Paz =====================
  // La cruz manda: la cruz blanca gigantesca en lo alto del cerro, sobre la capilla de piedra y sus jardines con
  // escalinatas; abajo y enfrente, la bahía azul con los barcos; la gente en el mirador; palmas y selva baja en las
  // laderas.
  function paz7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9180);
    const mar = (x, z) => z > 1.35 + Math.sin(x * 1.1) * .15;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => COAST(k)), 9180, byMid((x, z) => mar(x, z) ? 'sea' : z > 1.0 ? 'beach' : 'grass'));
    const busy = [];
    const HX = -.1, HZ = -.55;
    const hy = cerro(b, HX, HZ, 1.55, 7, .1, ['#8aa860', '#82a05a', '#90ae64'], .9);
    const Y = T + hy(HX, HZ);
    b.shape('cyl12', V(HX, Y - .01, HZ), V(.6, .02, .55), C('#e6dcc8'));
    // la capilla y la cruz
    b.shape('box', V(HX + .3, Y, HZ + .1), V(.3, .18, .26), C('#d8c8a8')); b.gable(HX + .3, Y + .18, HZ + .1, .34, .3, .1, C('#a8432e'), 0);
    b.shape('box', V(HX + .3, Y, HZ + .231), V(.08, .12, .004), C('#4a3428'));
    b.shape('box', V(HX - .15, Y, HZ - .1), V(.3, .1, .3), C('#e8e2d6'));
    b.shape('box', V(HX - .15, Y + .1, HZ - .1), V(.13, 1.5, .13), C('#fbfaf6'));
    b.shape('box', V(HX - .15, Y + 1.15, HZ - .1), V(.72, .13, .13), C('#fbfaf6'));
    busy.push({ x: HX, z: HZ, r: .6 });
    for (let i = 0; i < 12; i++) { const a = .2 + i * .25; person(b, HX + Math.cos(a) * .48, HZ + Math.sin(a) * .44, i, Y - T); }
    // escalinata y jardines en la ladera
    for (let i = 0; i < 6; i++) { const z = HZ + 1.45 - i * .17; b.shape('box', V(HX + .55, T - .01, z), V(.2, hy(HX + .55, z) + .03, .17), C(i % 2 ? '#e2d6be' : '#d8ccb2')); }
    for (let i = 0; i < 6; i++) { const a = .5 + i * .9, x = HX + Math.cos(a) * .95, z = HZ + Math.sin(a) * .85; b.shape('oct1', V(x, T + hy(x, z) + .02, z), V(.1, .03, .08), C(['#e84a8a', '#f2c230', '#f07a3a'][i % 3])); }
    // la bahía con los barcos
    espuma(b, r, mar, 14);
    for (const [x, z, a, c] of [[-.8, 2.0, .4, '#fbf6ec'], [.6, 1.85, -.3, '#2fa3d9']]) if (inF(x, z, .15)) boat(b, x, YW + .012, z, a, c);
    grove(b, r, busy, { step: .26, keep: .45, test: (x, z) => !mar(x, z) && Math.hypot(x - HX, z - HZ) > .7, plant: (x, z) => { const y = T + hy(x, z) - (z > 1.0 ? T - YB : 0); if (r() < .55) palm(b, x, y, z, 1.1 + r() * .3, r); else tree(b, x, y, z, 1.8, r, '#6f9a48'); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cristo de Taxco =====================
  // El Cristo manda: la estatua blanca enorme de brazos abiertos en la cima del cerro del Atache, sobre su
  // basamento y el mirador con la gente; abajo, en la ladera, las casas blancas de teja de Taxco y sus callejones;
  // árboles en el cerro.
  function cristo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9190);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9190, byMid((x, z) => z < .4 ? 'grass' : 'town'));
    const busy = [];
    const HX = 0, HZ = -.5;
    const hy = cerro(b, HX, HZ, 1.8, 8, .1, ['#8aa860', '#82a05a', '#90ae64'], .9);
    const Y = T + hy(HX, HZ);
    b.shape('cyl12', V(HX, Y - .01, HZ), V(.5, .02, .45), C('#e6dcc8'));
    b.shape('box', V(HX, Y, HZ - .1), V(.3, .22, .3), C('#d8d0c0')); b.shape('box', V(HX, Y + .22, HZ - .1), V(.34, .03, .34), C('#c8c0b0'));
    cristo(b, HX, Y + .25, HZ - .1, 2.0);
    for (let i = 0; i < 12; i++) { const a = .1 + i * .26; person(b, HX + Math.cos(a) * .42, HZ + Math.sin(a) * .38, i, Y - T); }
    busy.push({ x: HX, z: HZ, r: .5 });
    // las casas blancas en la ladera de abajo (no en la orilla)
    for (let x = -1.6; x < 1.7; x += .18) for (let z = .3; z < 1.6; z += .16) { const px = x + (r() - .5) * .04, pz = z + (r() - .5) * .04; if (!inF(px, pz, .4) || r() < .35) continue; casaT(b, r, px, pz, 0, T + hy(px, pz) * .8); busy.push({ x: px, z: pz, r: .08 }); }
    grove(b, r, busy, { step: .24, keep: .5, test: (x, z) => z < .3 && Math.hypot(x - HX, z - HZ) > .55, plant: (x, z) => { tree(b, x, T + hy(x, z), z, 1.8 + r() * .3, r, '#4f8a42'); busy.push({ x, z, r: .08 }); } });
    orilla(b, r, busy, (x, z) => z > .3, { palmas: .15, casas: .1 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Pozas Azules de Atzala =====================
  // Las pozas mandan: las terrazas de toba blanca escalonadas, cada una con su poza turquesa, y el agua que cae de
  // una a otra en cascaditas; los bañistas en el agua y en las orillas; la selva baja alrededor con su palapa.
  function pozas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9200);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('jungle', 'jungle', 'grass', 'jungle', 'water', 'jungle')(k)), 9200, byMid((x, z) => Math.abs(x) < 1.1 ? 'grass' : 'jungle'));
    const busy = [];
    // las pozas: de atrás (altas) hacia adelante (bajas)
    const POZ = [[-.2, -1.5, .5, .55], [.25, -.85, .4, .55], [-.25, -.2, .3, .6], [.2, .5, .2, .55], [-.1, 1.25, .1, .6]];
    for (const [x, z, y, rad] of POZ) {
      b.shape('cyl12', V(x, T - .02, z), V(rad, y + .04, rad * .75), C('#ece4d0'));
      b.shape('cyl12', V(x, T + y - .015, z), V(rad - .06, .03, (rad - .06) * .75), C(['#4ac8d0', '#3ab8c8', '#58d0d4'][Math.floor(r() * 3)]));
      for (let i = 0; i < 3; i++) person(b, x + (r() - .5) * rad, z + (r() - .5) * rad * .5, i, y - .04);
      busy.push({ x, z, r: rad });
    }
    // las cascaditas entre pozas
    for (let i = 0; i < POZ.length - 1; i++) { const [x0, z0, y0, r0] = POZ[i], [x1, z1] = POZ[i + 1], mx = (x0 + x1) / 2, mz = z0 + r0 * .7; b.shape('box', V(mx, T + POZ[i + 1][2], mz), V(.25, y0 - POZ[i + 1][2] + .01, .03), C('#e8f6f8')); for (let k = 0; k < 2; k++) b.shape('oct1', V(mx + (k - .5) * .1, T + POZ[i + 1][2] + .02, mz + .05), V(.06, .025, .04), C('#f4fafb')); }
    // la palapa y la gente en las orillas
    palapa(b, 1.2, T, .3, 1.6); for (let i = 0; i < 4; i++) person(b, 1.1 + i * .07, .5, i);
    busy.push({ x: 1.2, z: .3, r: .25 });
    gente(b, r, 10, () => { const z = -1.6 + r() * 3, x = (r() < .5 ? -1 : 1) * (.65 + r() * .25); return hits(busy, x, z) ? null : [x, z]; });
    grove(b, r, busy, { step: .22, keep: .7, test: (x, z) => Math.abs(x) > .75, plant: (x, z) => { const t = r(); if (t < .4) tree(b, x, T, z, 1.9 + r() * .4, r, '#5f9a48'); else if (t < .7) bigLeaf(b, x, T, z, 1.3, r); else palm(b, x, T, z, 1, r, false); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Laguna de Coyuca =====================
  // La laguna manda: el agua verde quieta con sus islotes de palmas, los canales entre manglares, los pelícanos en
  // los troncos y las lanchas que pasean; en una orilla la barra de arena con las enramadas.
  function coyuca7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9210);
    const ISL = [[-.7, -.5, .45], [.65, .3, .4], [-.2, 1.1, .3], [.9, -1.3, .3]];
    const enIsla = (x, z) => ISL.some(([a, c, rr]) => Math.hypot(x - a, z - c) < rr);
    const barra = (x, z) => x > 1.5 && z > .6;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('water', 'water', 'water', 'water', 'water', 'beach')(k)), 9210, byMid((x, z) => barra(x, z) ? 'beach' : 'water'));
    const busy = [];
    // los islotes con palmas y su orilla de mangle
    for (const [x, z, rad] of ISL) {
      b.shape('cyl12', V(x, YW - .02, z), V(rad, T - YW + .02, rad * .8), C('#c8b890'));
      b.shape('cyl12', V(x, T, z), V(rad - .04, .012, (rad - .04) * .8), C('#8ab060'));
      for (let k = 0; k < Math.round(rad * 9); k++) { const a = r() * 6.283, d = r() * rad * .6; palm(b, x + Math.cos(a) * d, T, z + Math.sin(a) * d * .8, 1.1 + r() * .3, r); }
      for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; mangrove(b, x + Math.cos(a) * rad, YW, z + Math.sin(a) * rad * .8, .9, r); }
      busy.push({ x, z, r: rad + .1 });
    }
    // pelícanos en troncos
    for (let i = 0; i < 6; i++) { const x = -1.8 + r() * 3.6, z = -1.8 + r() * 3.6; if (!inF(x, z, .1) || hits(busy, x, z)) continue; b.shape('box', V(x, YW - .02, z), V(.02, .08, .02), C('#6a5040')); b.shape('oct1', V(x, YW + .08, z), V(.022, .02, .035), C('#c8c0b0')); b.shape('box', V(x, YW + .09, z + .035), V(.008, .006, .04), C('#e0a040')); }
    // las lanchas que pasean por los canales
    for (const [x, z, a, c] of [[0, -.1, .3, '#2fa3d9'], [-1.2, .6, 1.2, '#e8433a'], [.3, -1.6, -.5, '#f2c230']]) if (inF(x, z, .15) && !hits(busy, x, z)) { boat(b, x, YW + .012, z, a, c); person(b, x, z, 2, YW - T + .02); person(b, x + .02, z + .04, 4, YW - T + .02); }
    // la barra de arena con enramadas
    for (let i = 0; i < 3; i++) { const x = 1.75 + (i % 2) * .2, z = .9 + i * .35; if (!inF(x, z, .1)) continue; palapa(b, x, YB, z, 1.2); person(b, x - .1, z + .1, i, YB - T); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Isla La Roqueta =====================
  // La isla manda (rehecha 1 dic): el peñón de roca cubierto de selva en medio del mar, que es mar por todos lados;
  // el faro blanco con su franja roja en la punta más alta; la playita de la caleta con sombrillas; rocas y espuma
  // alrededor; la lancha de fondo de cristal que le da la vuelta (se mueve) y otras ancladas.
  function roqueta7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9220);
    const W = cunas(FLOWER7, (x, z) => Math.hypot(x, z) < 1.0 ? 'jungle' : 'sea'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COAST, W.piso), 9220, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    const isla = (x, z) => !mar(x, z) && !mar(x * 1.18, z * 1.18);
    // el peñón: cerro de roca en capas y peñascos en la orilla
    const hy = cerro(b, 0, -.1, .95, 7, .11, ACANT, .9);
    for (const [x, z] of puntos(.14, r)) { if (mar(x, z) || isla(x, z)) continue; b.shape('ico1', V(x, YW + .02, z), V(.09 + r() * .05, .06 + r() * .05, .08), C(ACANT[Math.floor(r() * 4)]), { rot: E(0, r() * 3, 0) }); }
    for (const [x, z] of puntos(.13, r)) if (mar(x, z) && !mar(x * .86, z * .86) && r() < .8) foam(b, x, YW + .004, z, .08 + r() * .05, r() * 6.28);
    // el faro en lo alto
    const fx = -.15, fz = -.3, fy = T + hy(fx, fz);
    b.shape('cyl12', V(fx, fy, fz), V(.07, .55, .07), C('#fbfaf6')); b.shape('cyl12', V(fx, fy + .22, fz), V(.072, .07, .072), C('#c8352e'));
    b.shape('cyl12', V(fx, fy + .55, fz), V(.075, .015, .075), C('#3a3a3a')); b.shape('cyl12', V(fx, fy + .565, fz), V(.055, .07, .055), C('#f2e6a0')); b.shape('cone8', V(fx, fy + .635, fz), V(.07, .07, .07), C('#c8352e'));
    b.shape('box', V(fx + .14, fy, fz + .02), V(.16, .1, .12), C('#fbfaf6')); b.shape('box', V(fx + .14, fy + .1, fz + .02), V(.18, .015, .14), C('#c8352e'));
    // la caleta: playita al frente con sombrillas y gente
    const px = .3, pz = .78;
    b.shape('cyl12', V(px, YB - .03, pz), V(.38, .04, .2), C('#ecdcb4'));
    for (let i = 0; i < 3; i++) sombrilla(b, px - .2 + i * .17, pz - .04, i, YB + .005);
    for (let i = 0; i < 5; i++) person(b, px - .25 + i * .12, pz + .1, i, YB - T + .005);
    // la selva encima del peñón
    grove(b, r, [{ x: fx, z: fz, r: .22 }, { x: px, z: pz, r: .35 }], { step: .17, keep: .78, test: (x, z) => Math.hypot(x, (z + .1) / .9) < .88, plant: (x, z) => { const y = T + hy(x, z); if (r() < .6) tree(b, x, y, z, 1.6 + r() * .4, r, ['#4f8a42', '#5a9444'][Math.floor(r() * 2)]); else palm(b, x, y, z, .95, r); } });
    // lanchas ancladas
    for (const [x, z, a, c] of [[-1.6, .9, .4, '#2fa3d9'], [1.7, -.6, -.6, '#f2c230'], [-.9, -1.9, 1.1, '#e8433a']]) if (inF(x, z, .15) && mar(x, z)) boat(b, x, YW + .012, z, a, c);
    g.add(mesh(b));
    // la lancha de fondo de cristal que le da la vuelta
    const lb = new Builder(); boat(lb, 0, YW + .012, 0, Math.PI / 2, '#fbf6ec'); lb.shape('box', V(0, YW + .03, 0), V(.08, .006, .05), C('#2f6fb0')); person(lb, -.01, 0, 1, YW - T + .02); person(lb, .02, .01, 3, YW - T + .02);
    const lancha = mesh(lb); g.add(lancha);
    g.userData.update = t => { const a = t * .22; lancha.position.set(Math.cos(a) * 1.75, 0, -.05 + Math.sin(a) * 1.55); lancha.rotation.y = -a; };
    g.userData.update(0);
    return g;
  }

  // ===================== Bandera de Iguala =====================
  // La bandera manda (rehecha 1 dic): el asta altísima con la bandera monumental colgando desde la punta, verde
  // junto al asta, blanca con el águila en medio y roja al vuelo, ondeando (se mueve, el águila con ella); abajo,
  // el basamento escalonado con la guardia; la plaza con los jardines y la gente.
  function bandera7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9230);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9230, 'town');
    const busy = [];
    const X = -.45, Z = .1, HP = 2.3, TOP = T + .18 + HP;
    b.shape('cyl12', V(X + .3, T - .004, Z), V(1.75, .016, 1.5), C('#e8dfcc'));
    for (let i = 0; i < 3; i++) b.shape('cyl12', V(X, T + i * .06, Z), V(.5 - i * .13, .06, .5 - i * .13), C(['#d8ccb4', '#cfc2a8', '#e2d6be'][i]));
    b.shape('cyl12', V(X, T + .18, Z), V(.045, HP, .045), C('#d8d8d8')); b.shape('ico1', V(X, TOP + .02, Z), V(.05, .05, .05), C('#e8c060'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; person(b, X + Math.cos(a) * .44, Z + Math.sin(a) * .44, 3, .06); }
    busy.push({ x: X, z: Z, r: .55 });
    // jardines y gente
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .5, x = X + .3 + Math.cos(a) * 1.15, z = Z + Math.sin(a) * 1.0; if (!inF(x, z, .25)) continue; bed(b, x, z, .45, .28, -a); laurel(b, x, z, 1.2, r); busy.push({ x, z, r: .25 }); }
    globero(b, r, X + .9, Z + .6);
    gente(b, r, 22, () => { const a = r() * 6.283, d = .6 + r() * .9, x = X + .3 + Math.cos(a) * d, z = Z + Math.sin(a) * d * .85; return hits(busy, x, z) || !inF(x, z, .05) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.hypot(x - X - .3, (z - Z) / .85) > 1.7, { palmas: .3, casas: .2 });
    g.add(mesh(b));
    // la bandera: tiras verticales colgadas de la punta (verde, blanco, rojo) que ondean; el águila en el centro
    const N = 9, FW = 1.35, FH = .78, tiras = [];
    for (let k = 0; k < N; k++) {
      const tb = new Builder(); tb.shape('box', V(FW / N / 2, -FH, 0), V(FW / N + .006, FH, .01), C(['#1f7a46', '#fbfaf4', '#c8352e'][Math.floor(k / 3)]));
      const m = mesh(tb); m.position.set(X + .05 + k * FW / N, TOP, Z); g.add(m); tiras.push(m);
    }
    const eb = new Builder(); // el escudo: águila café sobre el nopal verde
    eb.shape('oct1', V(0, .02, 0), V(.06, .065, .012), C('#7a5a34')); eb.shape('box', V(-.05, .04, 0), V(.06, .025, .01), C('#6a4a2a'), { rot: E(0, 0, .5) }); eb.shape('box', V(.05, .04, 0), V(.06, .025, .01), C('#6a4a2a'), { rot: E(0, 0, -.5) });
    eb.shape('oct1', V(.02, .09, 0), V(.02, .02, .01), C('#7a5a34')); eb.shape('oct1', V(0, -.07, 0), V(.05, .03, .01), C('#3f7a3a')); eb.shape('box', V(0, -.12, 0), V(.12, .012, .01), C('#3f7a3a'));
    const escudo = mesh(eb); g.add(escudo);
    const ola = (t, k) => Math.sin(t * 2.2 - k * .7) * .045 * (k / N);
    g.userData.update = t => { tiras.forEach((m, k) => { m.position.z = Z + ola(t, k); }); escudo.position.set(X + .05 + FW / 2, TOP - FH / 2, Z + ola(t, N / 2) + .012); };
    g.userData.update(0);
    return g;
  }

  // ===================== Palma Sola =====================
  // Las piedras grabadas mandan: en la ladera del cerro, las rocas redondas grandes con sus petroglifos (espirales,
  // figuras humanas, animales) marcados en la superficie, la vereda de escalones que las recorre con los
  // visitantes y el guía; abajo y enfrente, la bahía; selva baja y cactus columnares.
  function palmasola7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9240);
    const mar = (x, z) => z > 1.55 + Math.sin(x) * .15;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => COAST(k)), 9240, byMid((x, z) => mar(x, z) ? 'sea' : z > 1.2 ? 'beach' : 'grass'));
    const busy = [];
    const alto = z => Math.max(0, (.9 - z) * .22);
    // la ladera en terrazas suaves
    for (let x = -2.5; x < 2.6; x += .3) for (let z = -2.6; z < .9; z += .3) { const px = x + (r() - .5) * .05, pz = z + (r() - .5) * .05; if (!inF(px, pz, .05) || alto(pz) < .03) continue; b.shape('box', V(px, T - .02, pz), V(.31, alto(pz) + .02, .31), C(['#a89870', '#9a8a66', '#b0a078'][Math.floor(r() * 3)])); }
    // las rocas grabadas
    const glifo = (x, y, z, rad) => { for (let k = 0; k < 10; k++) { const a = k * .9, d = .01 + k * .007; b.shape('box', V(x + Math.cos(a) * d, y + rad * .95, z + Math.sin(a) * d), V(.012, .004, .012), C('#4a3a2e')); } };
    for (const [x, z, s] of [[-.6, -.6, 1.3], [.5, -.3, 1.1], [-.1, .2, 1.0], [.9, -1.2, .9], [-1.1, -1.4, 1.0], [.1, -1.6, 1.2]]) {
      const y = T + alto(z), rad = .22 * s;
      b.shape('ico1', V(x, y + rad * .5, z), V(rad, rad * .75, rad * .9), C(['#8a8070', '#9a9080', '#7e7464'][Math.floor(r() * 3)]), { rot: E(0, r() * 3, 0) });
      glifo(x, y, z, rad * .8);
      for (let k = 0; k < 2; k++) b.shape('box', V(x + rad * .5, y + rad * .4 + k * .05, z + rad * .6), V(.03, .012, .004), C('#4a3a2e'), { rot: E(0, -.6, 0) });
      busy.push({ x, z, r: rad + .08 });
    }
    // la vereda de escalones con los visitantes
    const P = [[.2, 1.1], [-.3, .5], [.25, -.05], [-.35, -1.0], [.3, -1.9]];
    for (let i = 0; i < P.length - 1; i++) { const n = 6; for (let k = 0; k < n; k++) { const f = k / n, x = P[i][0] + (P[i + 1][0] - P[i][0]) * f, z = P[i][1] + (P[i + 1][1] - P[i][1]) * f; b.shape('box', V(x, T - .01, z), V(.14, alto(z) + .025, .1), C('#d8ccb0')); } busyLine(busy, ...P[i], ...P[i + 1], .1); }
    for (let i = 0; i < 10; i++) { const k = Math.floor(r() * (P.length - 1)), f = r(), x = P[k][0] + (P[k + 1][0] - P[k][0]) * f + .08, z = P[k][1] + (P[k + 1][1] - P[k][1]) * f; person(b, x, z, i, alto(z) + .01); }
    espuma(b, r, mar, 10);
    grove(b, r, busy, { step: .26, keep: .5, test: (x, z) => !mar(x, z), plant: (x, z) => { const y = T + (z > 1.2 ? YB - T : alto(z)); const t = r(); if (t < .4) tree(b, x, y, z, 1.7, r, '#7a9a4a'); else if (t < .65) palm(b, x, y, z, 1.1, r); else { b.shape('cyl6', V(x, y, z), V(.016, .2, .016), C('#5f8f5a')); b.shape('cyl6', V(x + .025, y + .05, z), V(.012, .12, .012), C('#6a9a62')); } busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Taller de platería (rincón de 3) =====================
  // La plata manda (rehecho 1 dic): la casona blanca de dos pisos de Taxco con su balcón, el letrero y el portal
  // abierto donde trabajan los plateros (el yunque, el soplete con su llama azul); enfrente, el patio empedrado con
  // las mesas del mercado de plata: charolas brillantes de anillos, collares, aretes, platones y jarras; los
  // turistas probándose; bugambilias en la barda.
  function plateria3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9800);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9800, 'town');
    const busy = [];
    const PLATA = ['#e8ecf0', '#d0d6dc', '#f6f8fa', '#c4ccd4', '#b8c0c8'];
    // el patio empedrado
    b.shape('cyl12', V(.5, T - .004, .95), V(.85, .015, .8), C('#d8cfbf'));
    // la casona de dos pisos
    const hx = .45, hz = .12, W = 1.0;
    b.shape('box', V(hx, T, hz), V(W, .48, .34), C(BLANCA)); b.gable(hx, T + .48, hz, W + .06, .4, .14, C(TEJA), 0);
    b.shape('box', V(hx, T, hz + .172), V(W + .004, .04, .004), C('#c8b8a0'));
    b.shape('box', V(hx, T + .24, hz + .2), V(W * .8, .015, .07), C('#5a4430')); bar(b, V(hx - W * .4, T + .3, hz + .235), V(hx + W * .4, T + .3, hz + .235), .004, '#2a2a2a');
    for (let i = 0; i < 4; i++) { const x = hx - .36 + i * .24; b.shape('box', V(x, T + .27, hz + .172), V(.08, .14, .006), C('#5f7385')); b.shape('oct1', V(x + .05, T + .26, hz + .22), V(.035, .025, .02), C('#d84a8a')); }
    b.shape('box', V(hx, T + .43, hz + .175), V(.4, .05, .006), C('#3a3a42')); for (let i = 0; i < 7; i++) b.shape('box', V(hx - .15 + i * .05, T + .43, hz + .18), V(.025, .025, .003), C(PLATA[i % 5]));
    // el portal abierto con los plateros
    for (let i = 0; i < 4; i++) { const x = hx - .36 + i * .24; b.shape('box', V(x - .1, T, hz + .172), V(.03, .22, .006), C('#c8b8a0')); b.shape('cyl12', V(x, T + .2, hz + .172), V(.09, .006, .09), C('#3a2a22'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(x, T, hz + .172), V(.17, .2, .004), C('#3a2a22')); }
    for (let i = 0; i < 3; i++) { const x = hx - .28 + i * .28, z = hz + .3; b.shape('box', V(x, T, z), V(.16, .07, .08), C('#6a4a30')); b.shape('box', V(x - .03, T + .07, z), V(.04, .03, .03), C('#4a4a50')); person(b, x, z + .08, i); b.shape('cone4', V(x + .05, T + .08, z - .01), V(.008, .025, .008), C('#6ab8f8'), { rot: E(0, 0, -.8) }); for (let k = 0; k < 3; k++) b.shape('oct1', V(x + .02 + k * .02, T + .072, z + .02), V(.008, .004, .008), C(PLATA[k])); }
    busy.push({ x: hx, z: hz, r: .55 }, { x: hx, z: hz + .3, r: .3 });
    // el mercado de plata: mesas con charolas brillantes
    for (const [x, z, a] of [[.05, .8, .2], [.55, .85, 0], [1.05, .78, -.2], [.25, 1.25, .1], [.8, 1.28, -.1]]) {
      b.shape('box', V(x, T, z), V(.32, .08, .16), C('#2a2a3a'), { rot: E(0, a, 0) });
      for (let k = 0; k < 12; k++) { const u = (k % 6 - 2.5) * .045, v = (Math.floor(k / 6) - .5) * .06; b.shape(k % 4 === 0 ? 'cyl12' : 'oct1', V(x + Math.cos(a) * u + Math.sin(a) * v, T + .085, z - Math.sin(a) * u + Math.cos(a) * v), V(k % 4 === 0 ? .02 : .012, .006, k % 4 === 0 ? .02 : .012), C(PLATA[k % 5])); }
      b.shape('cyl12', V(x + .12, T + .08, z), V(.015, .04, .015), C(PLATA[0]));
      person(b, x - Math.sin(a) * .14, z - .14, Math.floor(r() * 6)); person(b, x + .05, z + .14, Math.floor(r() * 6));
      busy.push({ x, z, r: .22 });
    }
    gente(b, r, 6, () => { const x = .0 + r() * 1.1, z = 1.5 + r() * .5; return inT3(x, z, .08) && !hits(busy, x, z) ? [x, z] : null; });
    fill3(b, r, busy, { step: .32, keep: .3, m: .07, plant: (x, z) => { if (r() < .3) casaT(b, r, x, z, Math.atan2(.5 - x, .9 - z)); else if (r() < .5) jacaranda(b, x, z, 1, r); else b.shape('oct1', V(x, T + .05, z), V(.07, .05, .07), C('#d84a8a')); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Copra (rincón de 3) =====================
  // La copra manda (rehecha 1 dic): bajo el palmar, los tendales largos de madera con las mitades de coco abiertas
  // (la pulpa blanca al sol) y el secador de humo con su techo de palma; el montón grande de cocos verdes y cafés,
  // los copreros partiéndolos con machete, los costales llenos y el burro cargado.
  function copra3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9810);
    floorBlend(g, T3, out3(nb, ['beach', 'beach', 'beach', 'beach', 'grass', 'beach']), 9810, 'grass');
    const busy = [];
    b.shape('cyl12', V(.5, T - .004, .9), V(.8, .014, .75), C('#d8c8a0'));
    // los tendales largos
    for (let i = 0; i < 3; i++) {
      const x = .1 + i * .34, z = .75, L = .7;
      for (let k = 0; k < 4; k++) for (const s of [-1, 1]) b.shape('box', V(x + s * .1, T, z - L / 2 + k * L / 3), V(.015, .09, .015), C('#7a5a3a'));
      b.shape('box', V(x, T + .09, z), V(.24, .012, L), C('#9a7a56'));
      for (let k = 0; k < 24; k++) b.shape('ico0', V(x - .08 + (k % 4) * .055, T + .105, z - L / 2 + .05 + Math.floor(k / 4) * .11), V(.024, .011, .018), C(k % 3 ? '#f6efe0' : '#e2d2b0'));
      busy.push({ x, z, r: .3 }, { x, z: z + .25, r: .2 }, { x, z: z - .25, r: .2 });
    }
    // el secador de humo con techo de palma
    const sx = 1.3, sz = .45;
    b.shape('box', V(sx, T, sz), V(.32, .12, .26), C('#a8643a')); for (let k = 0; k < 10; k++) b.shape('ico0', V(sx - .12 + (k % 5) * .06, T + .125, sz - .05 + Math.floor(k / 5) * .1), V(.022, .01, .016), C('#c8a878'));
    for (const [dx, dz] of [[-.18, -.15], [.18, -.15], [-.18, .15], [.18, .15]]) b.shape('box', V(sx + dx, T, sz + dz), V(.015, .26, .015), C('#7a5a3a'));
    b.gable(sx, T + .26, sz, .46, .4, .14, C('#c8a860'), 0); humo(b, r, sx, T + .42, sz, 3);
    busy.push({ x: sx, z: sz, r: .3 });
    // el montón de cocos, los copreros, costales y el burro
    const mx = .55, mz = 1.4;
    for (let k = 0; k < 22; k++) { const a = r() * 6.283, d = r() * .17; b.shape('oct1', V(mx + Math.cos(a) * d, T + .03 + (d < .08 ? .05 : 0) + (d < .04 ? .04 : 0), mz + Math.sin(a) * d * .8), V(.032, .032, .032), C(k % 3 ? '#7a5a34' : '#6a8a3a')); }
    for (let i = 0; i < 3; i++) { const a = .5 + i * 1.1, x = mx + Math.cos(a) * .28, z = mz + Math.sin(a) * .22; person(b, x, z, i + 1); bar(b, V(x, T + .05, z), V(x - Math.cos(a) * .06, T + .08, z - Math.sin(a) * .06), .004, '#d8d8d8'); }
    for (let i = 0; i < 4; i++) b.shape('box', V(.95 + i * .09, T, 1.2 + (i % 2) * .05), V(.07, .1, .06), C('#d8c8a0'));
    const bx = 1.1, bz = 1.5;
    b.shape('box', V(bx, T + .05, bz), V(.11, .055, .045), C('#8a7a6a'), { rot: E(0, .3, 0) }); b.shape('box', V(bx + .06, T + .08, bz - .02), V(.045, .035, .03), C('#8a7a6a'), { rot: E(0, .3, .5) });
    for (const [ox, oz] of [[-.035, -.015], [.035, -.015], [-.035, .015], [.035, .015]]) b.shape('box', V(bx + ox, T, bz + oz), V(.01, .05, .01), C('#6a5a4a'));
    for (const s of [-1, 1]) b.shape('box', V(bx, T + .06, bz + s * .04), V(.07, .06, .03), C('#d8c8a0'), { rot: E(0, .3, 0) });
    busy.push({ x: mx, z: mz, r: .35 }, { x: bx, z: bz, r: .12 }, { x: 1.1, z: 1.22, r: .15 });
    // el palmar alrededor, ralo en la orilla
    fill3(b, r, busy, { step: .3, keep: .45, m: .07, plant: (x, z) => { palm(b, x, T, z, 1.3 + r() * .3, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Pescado a la talla (rincón de 3) =====================
  // La ramada manda (rehecha 1 dic): la enramada grande de palma en la arena, con la parrilla larga de leña y los
  // pescados abiertos embarrados de chile rojo y de ajo, el humo; las mesas de plástico con su gente, cubetas y
  // la hielera; en la orilla, la lancha varada con los pescadores bajando la pesca; el mar con su espuma.
  function pescado3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9820);
    const W = cunas(T3, (x, z) => z > 1.75 - x * .4 ? 'sea' : 'beach'), at = W.at;
    floorBlend(g, T3, conMar(nb, k => ['beach', 'beach', 'beach', 'beach', 'grass', 'beach'][k], W.piso), 9820, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    // la enramada grande con la parrilla
    const px = .35, pz = .45;
    for (const [dx, dz] of [[-.35, -.22], [.35, -.22], [-.35, .22], [.35, .22], [0, -.22], [0, .22]]) b.shape('box', V(px + dx, YB, pz + dz), V(.025, .3, .025), C('#8a6a48'));
    b.gable(px, YB + .3, pz, .86, .58, .16, C('#c8a860'), 0);
    b.shape('box', V(px, YB, pz - .08), V(.5, .1, .14), C('#a85a34')); b.shape('box', V(px, YB + .1, pz - .08), V(.48, .006, .12), C('#3a3a3a'));
    for (let i = 0; i < 6; i++) { const x = px - .2 + i * .08, c = i % 2 ? '#d8502a' : '#e8d8a0'; b.shape('box', V(x, YB + .108, pz - .08), V(.06, .008, .1), C(c)); b.shape('cone4', V(x, YB + .108, pz - .02), V(.02, .02, .006), C(c), { rot: E(Math.PI / 2, 0, 0) }); }
    humo(b, r, px - .1, YB + .15, pz - .08, 3); humo(b, r, px + .12, YB + .15, pz - .08, 3);
    person(b, px, pz - .2, 2, YB - T);
    for (let i = 0; i < 3; i++) { const x = px - .2 + i * .2, z = pz + .12; b.shape('cyl12', V(x, YB, z), V(.06, .06, .06), C('#fbf6ec')); b.shape('oct1', V(x, YB + .065, z), V(.02, .006, .015), C('#d8502a')); for (let k = 0; k < 2; k++) person(b, x + (k ? .08 : -.08), z, i + k, YB - T); }
    b.shape('box', V(px + .42, YB, pz + .1), V(.1, .07, .07), C('#2f6fb0'));
    busy.push({ x: px, z: pz, r: .5 });
    // mesas con sombrilla en la arena
    for (const [x, z] of [[-.05, 1.05], [.4, 1.15], [.95, .75], [1.3, .45]]) { if (!inT3(x, z, .1) || mar(x, z)) continue; sombrilla(b, x, z, Math.floor(r() * 6)); b.shape('cyl12', V(x, YB, z), V(.06, .06, .06), C('#fbf6ec')); for (let k = 0; k < 3; k++) person(b, x + Math.cos(k * 2.1) * .1, z + Math.sin(k * 2.1) * .1, k + 2, YB - T); busy.push({ x, z, r: .16 }); }
    // la lancha varada y los pescadores bajando la pesca
    let lx = .2, lz = 1.6; for (let z = 2.4; z > .8; z -= .05) if (!mar(.25, z)) { lz = z - .08; lx = .25; break; }
    boat(b, lx, YB, lz, .4, '#2fa3d9'); for (let i = 0; i < 2; i++) { person(b, lx + .12 + i * .08, lz - .05, i + 3, YB - T); b.shape('cyl12', V(lx + .15 + i * .08, YB, lz + .05), V(.025, .04, .025), C('#e8e0d0')); }
    busy.push({ x: lx, z: lz, r: .2 });
    for (const [x, z] of puntos3(.13, r)) if (mar(x, z) && (!mar(x - .15, z) || !mar(x, z - .15)) && r() < .7) foam(b, x, YW + .004, z, .06 + r() * .05, r() * 6.28);
    fill3(b, r, busy, { step: .3, keep: .35, m: .07, test: (x, z) => !mar(x, z) && !mar(x, z + .15), plant: (x, z) => { palm(b, x, YB, z, 1.25, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Lacas de Olinalá (rincón de 3) =====================
  // La caja manda (rehecha 1 dic): en medio del patio, el baúl gigante laqueado en negro con flores, pájaros y
  // grecas de colores (el de la plaza de Olinalá); alrededor, las mesas de las artesanas con cajitas, bules,
  // bateas y máscaras laqueadas; las artesanas rayando la laca; el árbol de linaloe que perfuma la madera.
  function olinala3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9830);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9830, 'town');
    const busy = [];
    const FONDO = ['#1a1a1a', '#c8352e', '#e8803a', '#2f6fb0', '#2a7a4a'], FLOR = ['#f2c230', '#5aa860', '#e84a8a', '#fbf6ec', '#f07a3a', '#2fa3d9'];
    const decora = (x, y, z, w, h, n, nx, nz) => { for (let k = 0; k < n; k++) { const u = (r() - .5) * w * .85, v = y + .02 + r() * (h - .04); b.shape(k % 3 ? 'oct1' : 'box', V(x + nz * u + nx * .002, v, z - nx * u + nz * .002), V(.014 + r() * .01, .012, .006), C(FLOR[k % FLOR.length])); } };
    const pieza = (x, y, z, k) => { const t = k % 4, col = FONDO[k % 5]; if (t === 0) { b.shape('box', V(x, y, z), V(.065, .045, .05), C(col)); b.shape('oct1', V(x, y + .046, z), V(.012, .004, .012), C(FLOR[k % 6])); } else if (t === 1) { b.shape('oct1', V(x, y + .03, z), V(.03, .032, .03), C(col)); b.shape('oct1', V(x, y + .04, z + .028), V(.01, .008, .004), C(FLOR[k % 6])); } else if (t === 2) { b.shape('cyl12', V(x, y, z), V(.045, .012, .045), C(col)); b.shape('oct1', V(x, y + .013, z), V(.02, .003, .02), C(FLOR[k % 6])); } else { b.shape('oct1', V(x, y + .03, z), V(.025, .03, .01), C(col)); b.shape('box', V(x, y + .035, z + .011), V(.03, .006, .002), C(FLOR[k % 6])); } };
    // el baúl gigante
    const bx = .5, bz = .9, BW = .62, BD = .4, BH = .32;
    b.shape('box', V(bx, T, bz), V(BW + .08, .04, BD + .08), C('#c8b898'));
    b.shape('box', V(bx, T + .04, bz), V(BW, BH, BD), C('#1a1a1a'));
    b.shape('box', V(bx, T + .04 + BH, bz), V(BW + .03, .05, BD + .03), C('#c8352e'));
    b.shape('box', V(bx, T + .04 + BH + .05, bz), V(BW * .9, .04, BD * .85), C('#1a1a1a'));
    for (const [nx, nz, w] of [[0, 1, BW], [1, 0, BD], [-1, 0, BD]]) { const fx = bx + nx * (nx ? BW / 2 : 0), fz = bz + nz * BD / 2 + 0; decora(fx, T + .04, fz, w, BH, 26, nx, nz); for (let k = 0; k < 10; k++) b.shape('box', V(fx + (nz ? (k - 4.5) * w / 10 : nx * .002), T + .06, fz + (nx ? (k - 4.5) * w / 10 : .002)), V(nz ? w / 22 : .004, .012, nx ? w / 22 : .004), C(FLOR[k % 2 ? 0 : 3])); }
    for (let k = 0; k < 14; k++) b.shape('oct1', V(bx + (r() - .5) * BW * .8, T + .04 + BH + .09, bz + (r() - .5) * BD * .7), V(.018, .004, .014), C(FLOR[k % 6]));
    b.shape('box', V(bx, T + .2, bz + BD / 2 + .004), V(.06, .07, .006), C('#e8c060'));
    busy.push({ x: bx, z: bz, r: .48 });
    for (let i = 0; i < 6; i++) { const a = .7 + i * .38; person(b, bx + Math.cos(a) * .5, bz + Math.sin(a) * .42, i); }
    // las mesas de las artesanas con sus piezas
    for (const [x, z, a] of [[-.05, .3, .5], [.55, .15, 0], [1.15, .35, -.5]]) {
      b.shape('box', V(x, T, z), V(.36, .07, .18), C('#8a6a48'), { rot: E(0, a, 0) });
      for (let k = 0; k < 8; k++) { const u = (k % 4 - 1.5) * .08, v = (Math.floor(k / 4) - .5) * .08; pieza(x + Math.cos(a) * u + Math.sin(a) * v, T + .07, z - Math.sin(a) * u + Math.cos(a) * v, k + Math.round(x * 10)); }
      const px = x - Math.sin(a) * .16, pz = z - Math.cos(a) * .16; person(b, px, pz, 3); bar(b, V(px, T + .05, pz), V(px + Math.sin(a) * .08, T + .075, pz + Math.cos(a) * .08), .002, '#e8c060');
      busy.push({ x, z, r: .22 });
    }
    // el linaloe
    tree(b, 1.25, T, 1.15, 2.4, r, '#6f9a48'); busy.push({ x: 1.25, z: 1.15, r: .15 });
    for (let i = 0; i < 3; i++) pieza(1.0 + i * .08, T, 1.35, i + 5);
    gente(b, r, 5, () => { const x = -.1 + r() * 1.3, z = 1.45 + r() * .5; return inT3(x, z, .08) && !hits(busy, x, z) ? [x, z] : null; });
    fill3(b, r, busy, { step: .32, keep: .3, m: .07, plant: (x, z) => { if (r() < .35) house(b, x, T, z, .2, .15, .13, '#d8b890', Math.atan2(.5 - x, .9 - z), r, 'gable'); else tree(b, x, T, z, 1.8, r, '#6f9a48'); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Huerta de mangos (rincón de 3) =====================
  // Los mangos mandan: las hileras de mangos grandes y redondos de hoja oscura, cargados de frutas amarillas y
  // rojizas; los cortadores con sus garrochas y las rejas de madera apiladas; la camioneta cargada.
  function mangos3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9840);
    floorBlend(g, T3, out3(nb, ['field', 'field', 'grass', 'field', 'town', 'field']), 9840, 'grass');
    const busy = [];
    const cx = .5, cz = .35;
    b.shape('box', V(cx, T + .02, cz), V(.32, .1, .15), C('#c8352e')); b.shape('box', V(cx - .1, T + .1, cz), V(.11, .06, .14), C('#cfe0ea'));
    for (let k = 0; k < 4; k++) b.shape('box', V(cx + .07, T + .12, cz - .03 + (k % 2) * .06), V(.1, .04, .05), C('#c8a060'));
    for (let i = 0; i < 8; i++) b.shape('box', V(cx - .3 + (i % 4) * .08, T + Math.floor(i / 4) * .05, cz + .22), V(.07, .05, .06), C('#c8a060'));
    busy.push({ x: cx, z: cz, r: .35 });
    rows3(.4, .32, .1, (x0, z0, x1, z1) => {
      const L = Math.hypot(x1 - x0, z1 - z0);
      for (let t = .12; t < L; t += .3) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; if (hits(busy, x, z, .05)) continue;
        b.shape('trunk', V(x, T, z), V(.022, .07, .022), C('#5a4430')); b.shape('oct1', V(x, T + .16, z), V(.14, .12, .14), C(['#2f6a36', '#36723c', '#2a6032'][Math.floor(r() * 3)]), { sway: .3 });
        for (let k = 0; k < 4; k++) { const a = r() * 6.283; b.shape('ico0', V(x + Math.cos(a) * .12, T + .1 + r() * .1, z + Math.sin(a) * .12), V(.017, .022, .017), C(['#f2c230', '#f07a3a', '#d8502a'][k % 3])); }
        busy.push({ x, z, r: .14 }); }
    });
    for (let i = 0; i < 4; i++) { const x = .0 + i * .35, z = 1.0 + (i % 2) * .5; if (!inT3(x, z, .1)) continue; person(b, x, z, i); bar(b, V(x, T + .05, z), V(x + .06, T + .32, z - .05), .003, '#8a6a4a'); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Pozolería (rincón de 3) =====================
  // El jueves pozolero manda (rehecho 1 dic): la cocina abierta con el fogón largo y las tres ollas de barro
  // enormes (pozole verde, blanco y rojo) humeando, la cocinera sirviendo con el cucharón; enfrente, las mesas
  // largas con manteles de colores, platos de pozole, los platitos de orégano, rábano, aguacate, chicharrón y
  // tostadas, las cervezas y la gente; el trío tocando y el papel picado encima.
  function pozole3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9850);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9850, 'town');
    const busy = [];
    b.shape('cyl12', V(.5, T - .004, .95), V(.85, .015, .8), C('#d8c8a8'));
    // la cocina abierta con las ollas
    const hx = .45, hz = .15;
    b.shape('box', V(hx, T, hz - .1), V(1.0, .34, .12), C('#f2dfb8')); for (let i = 0; i < 4; i++) b.shape('box', V(hx - .45 + i * .3, T, hz + .22), V(.025, .32, .025), C('#7a5a3a'));
    b.gable(hx, T + .32, hz + .05, 1.06, .5, .1, C(TEJA), 0);
    b.shape('box', V(hx, T, hz + .04), V(.82, .1, .16), C('#a85a34'));
    for (let i = 0; i < 3; i++) { const x = hx - .27 + i * .27, z = hz + .04; b.shape('cyl12', V(x, T + .1, z), V(.1, .13, .1), C('#a8643a')); b.shape('cyl12', V(x, T + .23, z), V(.09, .006, .09), C(['#5a8a3a', '#efe6d0', '#c8432e'][i])); for (const s of [-1, 1]) b.shape('box', V(x + s * .1, T + .19, z), V(.02, .03, .012), C('#a8643a')); humo(b, r, x, T + .27, z, 3); b.shape('box', V(x, T + .02, z + .08), V(.06, .05, .004), C('#e8603a')); }
    for (let i = 0; i < 5; i++) b.shape('cyl12', V(hx - .4 + i * .2, T + .25, hz - .15), V(.03, .04, .03), C(['#c8643a', '#2f6fb0', '#f2c230'][i % 3]));
    person(b, hx + .05, hz + .25, 2); bar(b, V(hx + .05, T + .06, hz + .24), V(hx + .02, T + .2, hz + .1), .004, '#8a6a48');
    busy.push({ x: hx, z: hz, r: .55 });
    // las mesas largas
    for (let k = 0; k < 2; k++) {
      const z = .72 + k * .42, x = .5, L = .95, col = ['#e8433a', '#2fa3d9'][k];
      b.shape('box', V(x, T, z), V(L, .07, .17), C(col)); b.shape('box', V(x, T + .07, z), V(L + .01, .004, .18), C(k ? '#f2c230' : '#5aa860'));
      for (let i = 0; i < 7; i++) { const mx = x - L / 2 + .07 + i * .135; b.shape('cyl12', V(mx, T + .074, z - .035), V(.028, .018, .028), C('#fbf6ec')); b.shape('cyl12', V(mx, T + .092, z - .035), V(.023, .003, .023), C(['#5a8a3a', '#efe6d0', '#c8432e'][(i + k) % 3])); b.shape('oct1', V(mx + .03, T + .08, z + .04), V(.012, .008, .012), C(['#e84a6a', '#7fb048', '#f2d07a', '#c8843a'][i % 4])); if (i % 2) b.shape('cyl6', V(mx - .03, T + .074, z + .04), V(.008, .04, .008), C('#b8782a')); for (const s of [-1, 1]) person(b, mx, z + s * .13, i + k * 3 + (s > 0 ? 1 : 0)); }
      busy.push({ x, z, r: .55 });
    }
    // el trío y el papel picado
    for (let i = 0; i < 3; i++) { const x = 1.3 + i * .09, z = .85 + i * .05; person(b, x, z, 6); b.shape('ico1', V(x - .015, T + .05, z + .02), V(.02, .022, .01), C('#a0642a'), { rot: E(0, 0, .5) }); }
    busy.push({ x: 1.38, z: .9, r: .18 });
    papelPicado(b, -.1, .5, 1.25, .55, T + .4); papelPicado(b, -.05, .95, 1.3, .95, T + .38); papelPicado(b, .1, 1.4, 1.1, 1.4, T + .36);
    gente(b, r, 5, () => { const x = -.1 + r() * 1.3, z = 1.55 + r() * .4; return inT3(x, z, .08) && !hits(busy, x, z) ? [x, z] : null; });
    fill3(b, r, busy, { step: .32, keep: .3, m: .07, test: (x, z) => z > 1.45 || x > 1.55, plant: (x, z) => { if (r() < .4) palm(b, x, T, z, 1.1, r); else tree(b, x, T, z, 1.8, r, '#5f8a48'); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  return {
    gro_quebrada7: { name: 'Clavadistas de La Quebrada · 7', cells: FLOWER7, make: quebrada7 },
    gro_prisca7: { name: 'Santa Prisca · 7', cells: FLOWER7, make: prisca7 },
    gro_teleferico7: { name: 'Teleférico de Taxco · 7', cells: FLOWER7, make: teleferico7 },
    gro_acapulco7: { name: 'Bahía de Acapulco · 7', cells: FLOWER7, make: acapulco7 },
    gro_sandiego7: { name: 'Fuerte de San Diego · 7', cells: FLOWER7, make: sandiego7 },
    gro_cacahuamilpa7: { name: 'Grutas de Cacahuamilpa · 7', cells: FLOWER7, make: cacahuamilpa7 },
    gro_zihua7: { name: 'Zihuatanejo · 7', cells: FLOWER7, make: zihua7 },
    gro_piecuesta7: { name: 'Pie de la Cuesta · 7', cells: FLOWER7, make: piecuesta7 },
    gro_paz7: { name: 'Capilla de la Paz · 7', cells: FLOWER7, make: paz7 },
    gro_cristo7: { name: 'Cristo de Taxco · 7', cells: FLOWER7, make: cristo7 },
    gro_pozas7: { name: 'Pozas Azules de Atzala · 7', cells: FLOWER7, make: pozas7 },
    gro_coyuca7: { name: 'Laguna de Coyuca · 7', cells: FLOWER7, make: coyuca7 },
    gro_roqueta7: { name: 'Isla La Roqueta · 7', cells: FLOWER7, make: roqueta7 },
    gro_bandera7: { name: 'Bandera de Iguala · 7', cells: FLOWER7, make: bandera7 },
    gro_palmasola7: { name: 'Palma Sola · 7', cells: FLOWER7, make: palmasola7 },
    gro_plateria3: { name: 'Taller de platería · 3', cells: T3, make: plateria3 },
    gro_copra3: { name: 'Copra · 3', cells: T3, make: copra3 },
    gro_pescado3: { name: 'Pescado a la talla · 3', cells: T3, make: pescado3 },
    gro_olinala3: { name: 'Lacas de Olinalá · 3', cells: T3, make: olinala3 },
    gro_mangos3: { name: 'Huerta de mangos · 3', cells: T3, make: mangos3 },
    gro_pozole3: { name: 'Pozolería · 3', cells: T3, make: pozole3 },
  };
}
