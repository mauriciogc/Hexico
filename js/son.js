// Un solo archivo por estado (10 dic): aquí están todas las joyas y rincones de Sonora, hechos a mano (joyas de 7,
// rincones de 3; ids de estados-piezas.js con su huella: son_pinacate7, son_palofierro3…). El desierto de Sonora con
// sus sahuaros, el volcán negro del Pinacate y el mar de dunas de Altar; las costas del Mar de Cortés (San Carlos,
// Kino, Peñasco, Guaymas); los pueblos de misión (Álamos, Caborca, Magdalena, Arizpe) y Hermosillo; los yaquis y los
// seris; el trigo y la uva. El monumento manda, con espacio abierto y gente; la pieza va llena pero sin relleno
// diminuto y apretado (la tinta solo marca siluetas); orillas que no se notan. Herramientas comunes en mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { palm, palapa, foam, nopal, barrel, saguaro } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7, VOLC } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste (los tramos de engine.js)
const SIDE = (...t) => k => t[k];
const TP = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const DESIERTO = SIDE('desert', 'desert', 'grass', 'desert', 'desert', 'field');
const COSTA = SIDE('beach', 'beach', 'beach', 'beach', 'grass', 'beach');
const CAMPO = SIDE('field', 'field', 'grass', 'field', 'town', 'field');
const ARIZPE = SIDE('grass', 'water', 'field', 'town', 'water', 'field');
const ROCA = ['#a89a86', '#988a76', '#b4a690', '#8a7c68'];
const ROJA = ['#b8704e', '#c8845a', '#a86446', '#d0946a', '#9a5a40'];
const ENCAL = ['#f6f2e8', '#efe8da', '#f2e6cc', '#e8dcc4'];
const OSCURO = '#3a2e26';
const COLOR = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#e84a8a', '#9b59b6', '#fbf6ec'];

export function sonPiezas(K) {
  const { T, mesh, floorBlend, person, strip, parkTree } = K;
  const { inF, hits, outerOf, grove, busyLine, humo, banca, iglesia, kiosko, fuente, stall, arcos, globero, T3, inT3, out3, fill3, gente,
    cunas, conMar, puntos, puntos3, YW, YB, sombrilla, mancha, ondula, lado, lancha, garza, pelicano,
    junto, pacifico, estero, roca, pena, volando, casaTeja, tabla, nadador, paseo, organo, mezquite } = manoKit(K);

  // ---------- reusables de Sonora ----------
  const ocotillo = (b, r, x, z, s = 1, y = T) => { for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28 + r(); bar(b, V(x, y, z), V(x + Math.cos(a) * .06 * s, y + (.2 + r() * .08) * s, z + Math.sin(a) * .06 * s), .004 * s, '#6a6a48'); if (r() < .5) b.shape('cone4', V(x + Math.cos(a) * .06 * s, y + (.24 + r() * .04) * s, z + Math.sin(a) * .06 * s), V(.008, .025, .008), C('#e8433a')); } };
  const paloVerde = (b, r, x, z, s = 1, y = T) => { b.shape('trunk', V(x, y, z), V(.012 * s, .1 * s, .012 * s), C('#8aa858')); for (let k = 0; k < 4; k++) { const a = k * 1.6 + r(); b.shape('oct1', V(x + Math.cos(a) * .05 * s, y + (.12 + r() * .04) * s, z + Math.sin(a) * .05 * s), V(.07 * s, .035 * s, .06 * s), C(['#a8b860', '#b8c470', '#98a858'][k % 3]), { sway: .3 }); } };
  const planta = (b, r, busy, at, yy) => (x, z) => {
    const y = typeof yy === 'function' ? yy(x, z) : yy, t = at ? at(x, z) : 'grass';
    if (t === 'desert') { const u = r(); if (u < .22) saguaro(b, x, y, z, 1.3 + r() * .4, r); else if (u < .4) ocotillo(b, r, x, z, 1.2, y); else if (u < .55) paloVerde(b, r, x, z, 1.3, y); else if (u < .68) barrel(b, x, y, z, 1.2, r); else if (u < .78) nopal(b, x, y, z, 1.1, r); else if (u < .86) organo(b, r, x, z, 1.0, y); else return; }
    else if (t === 'beach') { if (r() < .45) palm(b, x, YB, z, 1.2 + r() * .3, r); else return; }
    else if (t === 'field') { if (r() < .4) mezquite(b, r, x, z, 1.2, y); else return; }
    else if (t === 'water' || t === 'sea') return;
    else if (t === 'town') { if (r() < .5) casona(b, r, x, z, Math.atan2(-x, -z), { y }); else tree(b, x, y, z, 1.8, r, '#6a8a48'); }
    else if (t === 'forest') tree(b, x, y, z, 1.9, r, '#5a7a40');
    else { if (r() < .4) paloVerde(b, r, x, z, 1.3, y); else if (r() < .3) mezquite(b, r, x, z, 1.2, y); else return; }
    busy.push({ x, z, r: .11 });
  };
  const orilla = (b, r, busy, test, { at = null, keep = .6, y = T, m = .05, step = .26 } = {}) => grove(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const orilla3 = (b, r, busy, test, { at = null, keep = .6, y = T, m = .06, step = .26 } = {}) => fill3(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inT3(x, z, .35) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const sierra = (b, x, z, R, n, dh, { sq = .8, cols = null, y0 = T - .02 } = {}) => {
    const CO = cols || ['#a8987a', '#9e8e72', '#94846a', '#8a7a62', '#807058'];
    const RI = i => R * (1 - i / n * .8);
    for (let i = 0; i < n; i++) b.shape('cyl12', V(x, y0 + i * dh, z), V(RI(i), dh + .02, RI(i) * sq), C(CO[Math.min(CO.length - 1, Math.round(i / Math.max(1, n - 1) * (CO.length - 1)))]));
    return (px, pz) => { const d = Math.hypot(px - x, (pz - z) / sq); let k = 0; for (let i = 0; i < n; i++) if (RI(i) > d) k = i + 1; return k ? y0 - T + k * dh : 0; };
  };
  const duna = (b, x, z, rx, rz, h, a, col, col2) => { b.shape('ico2', V(x, T - .02, z), V(rx, h, rz), C(col), { rot: E(0, a, 0) }); b.shape('ico2', V(x + Math.cos(a) * rx * .15, T - .02 + h * .25, z - Math.sin(a) * rx * .15), V(rx * .7, h * .78, rz * .45), C(col2), { rot: E(0, a, 0) }); };
  const dunasAlto = DUN => (x, z) => { let m = 0; for (const [dx, dz, rx, rz, h, a] of DUN) { const u = (x - dx) * Math.cos(a) - (z - dz) * Math.sin(a), v = (x - dx) * Math.sin(a) + (z - dz) * Math.cos(a), d = Math.hypot(u / rx, v / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
  // casona encalada del noroeste: muros blancos gruesos, techo plano con pretil, ventanas con reja y portón (mira hacia a)
  const casona = (b, r, x, z, a, { w = .24, d = .2, h = .17, y = T, col = null } = {}) => { const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0), f = d / 2 + .003; b.shape('box', V(x, y - .02, z), V(w, h + .02, d), C(col || ENCAL[Math.floor(r() * 4)]), { rot: R }); b.shape('box', V(x, y + h, z), V(w + .012, .025, d + .012), C('#d8ccb4'), { rot: R }); b.shape('box', V(x, y - .02, z), V(w + .004, .04, d + .004), C(['#8a5a3a', '#4a6a8a', '#5a7a4a'][Math.floor(r() * 3)]), { rot: R }); b.shape('box', V(x + s * f - c * w * .22, y, z + c * f + s * w * .22), V(.05, .12, .004), C('#6a4428'), { rot: R }); b.shape('box', V(x + s * f + c * w * .2, y + .05, z + c * f - s * w * .2), V(.045, .07, .004), C('#2a2e36'), { rot: R }); };
  // cono de ceniza negro o rojizo con su cráter
  const conoCeniza = (b, x, z, R, h, col = '#3a3430') => { b.shape('cone8', V(x, T - .02, z), V(R, h, R * .9), C(col)); b.shape('cyl12', V(x, T - .02 + h * .82, z), V(R * .22, .02, R * .2), C('#2a2422')); };

  // ===================== El Pinacate =====================
  // El cráter manda: El Elegante, el cráter enorme y redondo de paredes empinadas que se abre en el campo de lava
  // negra, con su fondo pálido allá abajo; alrededor, los conos de ceniza negros y rojizos, los ríos de lava vieja
  // en bloques, los ocotillos y las choyas; el mirador en el borde con los visitantes y la troca del camino.
  function pinacate7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14400);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 14400, W.piso);
    const busy = [];
    // el cráter: el borde que sube en anillos y el fondo pálido; las paredes de capas por dentro
    const KX = -.15, KZ = -.2, KR = .85, RIM = .32;
    for (let i = 0; i < 5; i++) { const rr = KR + .55 - i * .1, h = (i + 1) * RIM / 5; for (let k = 0; k < 36; k++) { const a = k / 36 * 6.283; b.shape('box', V(KX + Math.cos(a) * rr, T - .02, KZ + Math.sin(a) * rr * .85), V(.17, h + .02, .1), C(['#6a5a4a', '#7a6a58', '#5e5044', '#8a7866', '#4e443c'][(i + k) % 5]), { rot: E(0, -a + 1.57, 0) }); } }
    for (let i = 0; i < 4; i++) { const rr = KR - i * .08; for (let k = 0; k < 30; k++) { const a = k / 30 * 6.283; b.shape('box', V(KX + Math.cos(a) * rr, T - .02, KZ + Math.sin(a) * rr * .85), V(.17, RIM - i * .08, .06), C(['#a8846a', '#c89a78', '#987660', '#b88e6e'][(i + k) % 4]), { rot: E(0, -a + 1.57, 0) }); } }
    b.shape('cyl12', V(KX, T + .002, KZ), V(KR - .32, .008, (KR - .32) * .85), C('#e2d2b0'));
    for (let k = 0; k < 8; k++) { const a = r() * 6.283, d = r() * .4; b.shape('ico0', V(KX + Math.cos(a) * d, T + .01, KZ + Math.sin(a) * d * .8), V(.025, .02, .025), C('#8a9a58')); }
    busy.push({ x: KX, z: KZ, r: KR + .6 });
    // los conos de ceniza negros y rojizos, y la lava vieja en bloques
    for (const [x, z, R, h, col] of [[1.55, -1.1, .45, .42, '#3a3430'], [1.7, .55, .32, .3, '#7a3a2a'], [-1.75, 1.0, .35, .32, '#3a3430'], [.8, 1.65, .28, .24, '#5a2e24']]) { if (!inF(x, z, -.1)) continue; conoCeniza(b, x, z, R, h, col); busy.push({ x, z, r: R }); }
    for (const [x, z] of puntos(.14, r)) { if (hits(busy, x, z) || x + z * .3 < .6 || r() < .4) continue; b.shape('ico0', V(x, T + .012, z), V(.05 + r() * .04, .03 + r() * .03, .05 + r() * .03), C(['#3d3835', '#2f2b29', '#4a4440'][Math.floor(r() * 3)]), { rot: E(r(), r() * 3, r()) }); busy.push({ x, z, r: .06 }); }
    // el mirador en el borde con los visitantes y la troca del camino
    { const a = 2.2, x = KX + Math.cos(a) * (KR + .65), z = KZ + Math.sin(a) * (KR + .65) * .85; b.shape('box', V(x, T + RIM - .02, z), V(.26, .03, .16), C('#c8b89a')); for (let k = 0; k < 4; k++) person(b, x - .08 + k * .05, z, k, RIM); busy.push({ x, z, r: .16 }); }
    for (let i = 0; i < 12; i++) { const t = i / 11, x = -2.2 + t * 1.3, z = 1.9 - t * .9; if (!inF(x, z, .02)) continue; b.shape('box', V(x, T + .002, z), V(.13, .008, .1), C('#d8c4a0'), { rot: E(0, .6, 0) }); busy.push({ x, z, r: .07 }); }
    { const x = -1.6, z = 1.55; b.shape('box', V(x, T + .02, z), V(.07, .035, .16), C('#fbfaf6'), { rot: E(0, .6, 0) }); b.shape('box', V(x + .02, T + .055, z + .025), V(.066, .035, .06), C('#fbfaf6'), { rot: E(0, .6, 0) }); }
    // los ocotillos y las choyas
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .03), { at, keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Gran Desierto de Altar =====================
  // El mar de dunas manda: los médanos dorados altísimos, en estrella, con sus crestas afiladas que ondulan hasta
  // donde se ve, y detrás de ellos el volcán negro de la sierra del Pinacate; las huellas de los que suben a pie, el
  // mirador del centro de visitantes; los ocotillos y la gobernadora en la orilla.
  function altar7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14410);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 14410, W.piso);
    const busy = [];
    // el volcán negro detrás
    sierra(b, -.7, -2.1, 1.1, 7, .15, { sq: .45, cols: ['#4a4440', '#3d3835', '#4a4440', '#3a3430', '#2f2b29'] }); conoCeniza(b, .9, -2.15, .5, .5); busy.push({ x: -.7, z: -2.1, r: .9 }, { x: .9, z: -2.15, r: .5 });
    // las dunas en estrella con sus crestas
    const DUN = [[-.7, -.7, 1.2, .55, .6, .3], [.9, -.6, 1.0, .5, .55, -.4], [-.1, .45, 1.2, .55, .58, .1], [1.4, .7, .65, .4, .36, .6], [-1.5, .55, .65, .42, .34, -.4], [.3, 1.65, .85, .4, .32, -.2]];
    for (const [x, z, rx, rz, h, a] of DUN) { if (!inF(x, z, -.3)) continue; duna(b, x, z, rx, rz, h, a, '#e8b870', '#f0c886'); duna(b, x, z, rz * 1.1, rx * .5, h * .8, a + 1.4, '#e2b068', '#eec080'); busy.push({ x, z, r: Math.min(rx, rz) }); }
    const hy = dunasAlto(DUN);
    for (const [x, z] of puntos(.2, r)) { const h = hy(x, z); if (h < .06 || r() < .55) continue; b.shape('box', V(x, T + h - .02, z), V(.14, .006, .012), C('#d0a060'), { rot: E(0, .4, 0) }); }
    // las huellas de los que suben a pie y la gente en la cresta
    for (let k = 0; k < 14; k++) { const t = k / 13, x = -.6 + t * .9, z = .9 - t * .5; if (!inF(x, z, .05)) continue; b.shape('box', V(x, T + hy(x, z) - .015, z), V(.025, .004, .015), C('#c8985a')); }
    for (let k = 0; k < 4; k++) { const x = .2 + k * .06, z = .45, y = hy(x, z); person(b, x, z, k, y - .02); }
    // el mirador del centro de visitantes
    { const x = 1.6, z = -.1; b.shape('box', V(x, T, z), V(.36, .14, .24), C('#c8a878')); b.shape('box', V(x, T + .14, z), V(.42, .015, .3), C('#8a7a62')); b.shape('box', V(x - .22, T + .14, z), V(.2, .02, .26), C('#d8c4a0')); for (let k = 0; k < 3; k++) person(b, x - .25 + k * .05, z, k, .16); busy.push({ x, z, r: .26 }); }
    orilla(b, r, busy, (x, z) => hy(x, z) < .03 && !hits(busy, x, z, .04), { at, keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== San Carlos =====================
  // El Tetakawi manda: el cerro de roca rojiza de dos picos que se levanta sobre la bahía, con sus paredes y sus
  // capas; la bahía azul con los veleros blancos y los yates de la marina; la playa con sus palapas y los bañistas;
  // los kayaks y el que bucea; los pelícanos; las casas blancas de la ladera y los sahuaros.
  function sancarlos7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14420);
    const orZ = x => .45 + Math.sin(x * .8) * .12;
    const dentro = (x, z) => z > orZ(x) + .12 ? 'sea' : z > orZ(x) - .2 ? 'beach' : 'desert';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 14420, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', arena = (x, z) => at(x, z) === 'beach';
    pacifico(b, r, at);
    // el Tetakawi: el cerro de roca rojiza de dos picos
    const p1 = sierra(b, -.7, -1.05, .85, 10, .14, { sq: .7, cols: ROJA }), p2 = sierra(b, .05, -1.15, .75, 9, .14, { sq: .7, cols: ROJA }), p0 = sierra(b, -.35, -1.2, 1.4, 3, .12, { sq: .55, cols: ['#a8846a', '#b88e6e', '#987660'] });
    const hy = (x, z) => Math.max(p0(x, z), p1(x, z), p2(x, z));
    for (let k = 0; k < 14; k++) { const x = -1.3 + k * .14, z = -.6 + Math.abs(Math.sin(k)) * .1, y = T + hy(x, z); if (y < T + .2) continue; b.shape('box', V(x, y - .05, z), V(.04, .02, .16), C('#7a4a32'), { rot: E(.6, (k % 2 - .5) * .3, 0) }); }
    busy.push({ x: -.35, z: -1.1, r: 1.1 });
    // la bahía con los veleros y los yates de la marina
    const velero = (x, z, a, col = '#fbfaf6') => { b.shape('box', V(x, YW + .005, z), V(.05, .025, .16), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .02, z), V(.005, .26, .005), C('#d8d8d0')); b.shape('cone4', V(x - Math.cos(a) * .045, YW + .04, z + Math.sin(a) * .045), V(.006, .24, .08), C(col), { rot: E(0, a, 0) }); };
    for (const [x, z, a, col] of [[-1.3, 1.3, .3, '#fbfaf6'], [-.3, 1.7, .5, '#fbfaf6'], [.8, 1.4, .2, '#e8433a'], [1.6, 1.0, .6, '#fbfaf6'], [.2, 2.1, .4, '#2fa3d9']]) if (mar(x, z) && inF(x, z, .12)) velero(x, z, a, col);
    { const x = 1.4, z = orZ(1.4) + .25; for (let k = 0; k < 4; k++) b.shape('box', V(x - .2 + k * .14, YW + .04, z + .2), V(.03, .015, .4), C('#d8d4cc')); for (let k = 0; k < 3; k++) { b.shape('box', V(x - .13 + k * .14, YW - .01, z + .25), V(.07, .05, .2), C('#fbfaf6')); b.shape('box', V(x - .13 + k * .14, YW + .04, z + .22), V(.05, .04, .08), C('#e8e8e4')); } busy.push({ x, z: z + .2, r: .3 }); }
    // la playa con sus palapas, los bañistas, los kayaks, el que bucea y los pelícanos
    for (let k = 0; k < 4; k++) { const x = -1.6 + k * .55, z = orZ(x) - .05; if (!inF(x, z, .12) || hits(busy, x, z)) continue; palapa(b, x, YB, z, 1.9); for (const sd of [-1, 1]) person(b, x + sd * .06, z + .03, Math.floor(r() * 6), YB - T); busy.push({ x, z, r: .15 }); }
    for (const [x, z] of puntos(.2, r)) { if (!arena(x, z) || hits(busy, x, z)) continue; if (r() < .15) sombrilla(b, x, z, Math.floor(r() * 6)); else if (r() < .14) person(b, x, z, Math.floor(r() * 6), YB - T); }
    for (const [x, z, a] of [[-.8, .95, .5], [-.55, 1.05, .4]]) if (mar(x, z)) { b.shape('box', V(x, YW + .004, z), V(.035, .02, .17), C(COLOR[Math.floor(r() * 6)]), { rot: E(0, a, 0) }); person(b, x, z, 2, YW - T); }
    nadador(b, .3, 1.0); for (let k = 0; k < 4; k++) pelicano(b, -1.9 + k * .12, YB, orZ(-1.9 + k * .12) + .05, 1.2);
    // las casas blancas de la ladera y los sahuaros
    grove(b, r, busy, { step: .28, keep: .7, m: .08, test: (x, z) => at(x, z) === 'desert' && !hits(busy, x, z, .03), plant: (x, z) => { const y = T + hy(x, z) - .02; if (r() < .45 && hy(x, z) < .15) casona(b, r, x, z, Math.atan2(-x, -z + 2), { y }); else if (r() < .5) saguaro(b, x, y, z, 1.3, r); else paloVerde(b, r, x, z, 1.2, y); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Bahía de Kino =====================
  // La isla manda: frente a la playa, la Isla Tiburón grande y montañosa de roca café en el mar azul, con su orilla
  // de espuma; la playa larga de Kino con las palapas, las pangas jaladas en la arena y los pescadores; las
  // artesanas seris con sus collares y sus figuras de palo fierro; los pelícanos y las gaviotas.
  function kino7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14430);
    const orZ = x => -.25 + Math.sin(x * .7) * .1;
    const IX = .2, IZ = 1.55, IRX = 1.5, IRZ = .55; // la Isla Tiburón
    const dentro = (x, z) => z > orZ(x) + .12 ? 'sea' : z > orZ(x) - .3 ? 'beach' : 'desert';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 14430, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', arena = (x, z) => at(x, z) === 'beach';
    pacifico(b, r, at);
    // la Isla Tiburón: montaña de roca café en capas que sale del mar, con su espuma
    const isla = sierra(b, IX, IZ, IRX, 7, .1, { sq: IRZ / IRX, y0: YW - .03, cols: ['#c8b090', '#a8805e', '#9a7656', '#8a6a4a', '#806048', '#74583e', '#6a5038'] });
    for (let k = 0; k < 22; k++) { const a = k / 22 * 6.283, x = IX + Math.cos(a) * (IRX + .05), z = IZ + Math.sin(a) * (IRZ + .05); if (inF(x, z, .05) && Math.sin(a) < .2) foam(b, x, YW + .004, z, .12, -a); }
    for (let k = 0; k < 8; k++) { const x = IX - 1 + r() * 2, z = IZ - .2 + r() * .3; if (isla(x, z) > .2 && inF(x, z, .1)) saguaro(b, x, T + isla(x, z) - .02, z, 1.1, r); }
    busy.push({ x: IX, z: IZ, r: .9 });
    // la playa larga con las palapas, las pangas jaladas en la arena y los pescadores
    for (let k = 0; k < 5; k++) { const x = -1.8 + k * .8, z = orZ(x) - .18; if (!inF(x, z, .12)) continue; palapa(b, x, YB, z, 1.9); for (const sd of [-1, 1]) person(b, x + sd * .06, z + .03, Math.floor(r() * 6), YB - T); busy.push({ x, z, r: .15 }); }
    for (const [x, a, col] of [[-1.4, 1.2, '#2fa3d9'], [-.5, 1.5, '#e8433a'], [.6, 1.3, '#fbfaf6'], [1.5, 1.8, '#5aa860']]) { const z = orZ(x) + .02; if (!arena(x, z) && !mar(x, z)) continue; lancha(b, x, YB + .012, z, a, col, 0); person(b, x + .1, z - .05, 3, YB - T); busy.push({ x, z, r: .14 }); }
    for (const [x, z, a] of [[-1.0, .55, .4], [.9, .4, -.3]]) if (mar(x, z) && inF(x, z, .14)) lancha(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 6)], 2);
    // las artesanas seris con sus collares y sus figuras de palo fierro
    for (let k = 0; k < 3; k++) { const x = -.3 + k * .35, z = orZ(x) - .45; person(b, x, z, 7); b.shape('cone8', V(x, T, z), V(.03, .045, .03), C(['#e84a8a', '#2fa3d9', '#f2c230'][k])); b.shape('box', V(x + .08, T, z), V(.12, .006, .08), C('#e8dcc0')); for (let j = 0; j < 3; j++) b.shape('oct1', V(x + .05 + j * .03, T + .015, z), V(.012, .012, .02), C('#4a3020')); busy.push({ x, z, r: .1 }); }
    // los pelícanos y las gaviotas
    for (let k = 0; k < 5; k++) pelicano(b, -1.6 + k * .7, YB, orZ(-1.6 + k * .7) + .08, 1.5);
    for (let i = 0; i < 8; i++) volando(b, -1.5 + r() * 3, T + .45 + r() * .3, .3 + r() * .8, r() * 6, '#fbfaf6');
    // las casas y el desierto de atrás
    orilla(b, r, busy, (x, z) => at(x, z) === 'desert' && !hits(busy, x, z, .03), { at, keep: .6 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Álamos =====================
  // El pueblo colonial manda: la parroquia de la Purísima Concepción de cantera rosada con su torre alta de tres
  // cuerpos, frente a la plaza con su kiosko y sus árboles; los portales de arcos y las casonas encaladas con sus
  // ventanas altas de reja, sus portones y sus zaguanes; las calles empedradas, el callejón del beso; la gente y los
  // músicos; las buganvilias.
  function alamos7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14440);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 14440, W.piso);
    const busy = [], CR = '#d8a890', CR2 = '#c89478';
    // la parroquia de cantera rosada con su torre alta
    iglesia(b, -.1, -1.0, { w: .32, l: .55, h: .28, col: CR, trim: CR2, front: '#e0b49c', dome: '#e8c8a0', roof: '#c8a888', towers: 1, th: .82, tw: .14, r });
    busy.push({ x: -.1, z: -1.0, r: .42 });
    // la plaza con su kiosko, sus árboles y las bancas
    const PX = 0, PZ = .25; b.shape('box', V(PX, T + .002, PZ), V(1.3, .008, 1.0), C('#e2d6be'));
    kiosko(b, PX, PZ, .85, '#3a6a5a'); busy.push({ x: PX, z: PZ, r: .26 });
    for (const [dx, dz] of [[-.45, -.3], [.45, -.3], [-.45, .32], [.45, .32]]) { parkTree(b, PX + dx, PZ + dz, 1.1, r); busy.push({ x: PX + dx, z: PZ + dz, r: .14 }); }
    for (const [x, z, a] of [[-.62, 0, 1.57], [.62, 0, -1.57], [0, -.45, 0], [0, .47, 3.14]]) { banca(b, PX + x, PZ + z, a); person(b, PX + x, PZ + z, Math.floor(r() * 6)); }
    // los portales de arcos y las casonas encaladas con ventanas altas de reja y buganvilias
    for (const [x, z, a, w] of [[-1.2, .25, Math.PI / 2, .8], [1.2, .25, -Math.PI / 2, .8], [0, 1.3, Math.PI, .95]]) { if (!inF(x, z, .2)) continue; const s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x - s * .05, T - .02, z - c * .05), V(w, .26, .22), C(ENCAL[Math.floor(r() * 4)]), { rot: E(0, a, 0) }); b.shape('box', V(x - s * .05, T + .24, z - c * .05), V(w + .02, .025, .24), C('#d8ccb4'), { rot: E(0, a, 0) }); arcos(b, x + s * .07 - c * w * .45, z + c * .07 + s * w * .45, x + s * .07 + c * w * .45, z + c * .07 - s * w * .45, Math.round(w / .12), .16, '#efe8da', true); busy.push({ x, z, r: .2 }, { x: x - c * w * .3, z: z + s * w * .3, r: .2 }, { x: x + c * w * .3, z: z - s * w * .3, r: .2 }); }
    grove(b, r, busy, { step: .3, keep: .85, m: .08, test: (x, z) => !hits(busy, x, z, .05), plant: (x, z) => { if (r() < .75 && mancha(x, z) > .3) { casona(b, r, x, z, Math.atan2(PX - x, PZ - z), { w: .28, d: .22, h: .22 }); if (r() < .5) b.shape('ico1', V(x + .1, T + .2, z + .08), V(.06, .05, .05), C('#d8408a')); } else tree(b, x, T, z, 1.9, r, '#5f8a44'); busy.push({ x, z, r: .15 }); } });
    // los músicos y la gente
    for (let k = 0; k < 4; k++) { person(b, PX + .25 + k * .06, PZ - .55, k + 1); b.shape('box', V(PX + .26 + k * .06, T + .03, PZ - .53), V(.02, .03, .012), C('#a8805a')); }
    gente(b, r, 22, () => { const x = PX + (r() - .5) * 1.3, z = PZ + (r() - .5) * 1.0; return hits(busy, x, z, -.03) ? null : [x, z]; });
    g.add(mesh(b));
    return g;
  }

  // ===================== Catedral de Hermosillo =====================
  // La catedral manda: la fachada blanca neoclásica con sus dos torres de tres cuerpos y remate, el frontón y el
  // reloj, la cúpula detrás; enfrente, la Plaza Zaragoza con su kiosko morisco de hierro de colores, las palmeras
  // altas, los laureles y las bancas; el Palacio de Gobierno a un lado; la gente, el globero, los vendedores.
  function catedral7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14450);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 14450, W.piso);
    const busy = [], BL = '#f8f5ee', BL2 = '#e6dcc8';
    // la catedral: nave, cúpula, fachada con frontón y reloj, las dos torres
    const CX = 0, CZ = -1.2, FZ = CZ + .38;
    b.shape('box', V(CX, T, CZ - .12), V(.54, .34, .82), C(BL)); b.shape('box', V(CX, T + .34, CZ - .12), V(.56, .02, .84), C(BL2));
    b.shape('cyl12', V(CX, T + .36, CZ - .32), V(.16, .1, .16), C(BL)); b.shape('ico1', V(CX, T + .46, CZ - .32), V(.16, .18, .16), C('#e8dcc4')); b.shape('box', V(CX, T + .63, CZ - .32), V(.006, .07, .006), C('#3a3a3a'));
    b.shape('box', V(CX, T, FZ), V(.42, .46, .07), C(BL)); b.shape('cone4', V(CX, T + .46, FZ), V(.24, .12, .04), C(BL2), { rot: E(0, .785, 0) });
    for (const sd of [-1, 1]) for (const y of [0, .23]) b.shape('cyl6', V(CX + sd * .12, T + y, FZ + .045), V(.016, .21, .016), C(BL2));
    b.shape('box', V(CX, T, FZ + .037), V(.1, .18, .004), C('#5a3a22')); b.shape('cyl12', V(CX, T + .18, FZ + .037), V(.05, .004, .05), C('#5a3a22'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('cyl12', V(CX, T + .36, FZ + .04), V(.045, .006, .045), C('#2a2a2a'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('cyl12', V(CX, T + .36, FZ + .044), V(.038, .004, .038), C('#fbf8ee'), { rot: E(Math.PI / 2, 0, 0) });
    for (const sd of [-1, 1]) { const tx = CX + sd * .28, tz = FZ - .03; let y = T, w = .19; b.shape('box', V(tx, y, tz), V(w, .5, w), C(BL)); y += .5; for (let k = 0; k < 3; k++) { w *= .84; b.shape('box', V(tx, y, tz), V(w + .03, .02, w + .03), C(BL2)); b.shape('box', V(tx, y + .02, tz), V(w, .15, w), C(BL)); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(tx + u * (w / 2 + .002), y + .05, tz + v * (w / 2 + .002)), V(v ? w * .44 : .004, .09, u ? w * .44 : .004), C(OSCURO)); y += .17; } b.shape('ico1', V(tx, y, tz), V(w * .5, w * .7, w * .5), C('#e8dcc4')); b.shape('box', V(tx, y + w * .65, tz), V(.006, .06, .006), C('#3a3a3a')); }
    busy.push({ x: CX, z: CZ, r: .62 });
    // la Plaza Zaragoza con su kiosko morisco de hierro de colores, palmeras y laureles
    b.shape('box', V(0, T + .002, .45), V(2.0, .008, 1.4), C('#e8dcc4'));
    const KX = 0, KZ = .5, KR = .28; b.shape('cyl12', V(KX, T, KZ), V(KR + .05, .08, KR + .05), C('#e8dcc4'));
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; b.shape('cyl6', V(KX + Math.cos(a) * KR, T + .08, KZ + Math.sin(a) * KR), V(.009, .24, .009), C('#2f5a7a')); const a2 = (i + .5) / 10 * 6.283; b.shape('cyl12', V(KX + Math.cos(a2) * KR, T + .32, KZ + Math.sin(a2) * KR), V(.07, .006, .09), C('#c8302a'), { rot: E(Math.PI / 2, 0, -a2 + Math.PI / 2) }); }
    b.shape('cyl12', V(KX, T + .34, KZ), V(KR + .04, .03, KR + .04), C('#f2c230')); b.shape('ico2', V(KX, T + .37, KZ), V(.2, .2, .2), C('#2f7a6a')); b.shape('cone8', V(KX, T + .55, KZ), V(.04, .1, .04), C('#f2c230'));
    busy.push({ x: KX, z: KZ, r: KR + .1 });
    for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { const x = sd * .75, z = -.1 + k * .38; palm(b, x, T, z, 2.0, r, false); busy.push({ x, z, r: .07 }); if (k % 2) banca(b, x - sd * .12, z, 1.57); }
    for (const [x, z] of [[-.4, 1.05], [.4, 1.05]]) { parkTree(b, x, z, 1.0, r); busy.push({ x, z, r: .13 }); }
    // el Palacio de Gobierno a un lado
    { const x = 1.35, z = -.85; b.shape('box', V(x, T, z), V(.5, .3, .4), C('#f2e6cc')); arcos(b, x - .24, z + .205, x + .24, z + .205, 5, .14, '#f6efe0', true); b.shape('box', V(x, T + .3, z), V(.52, .02, .42), C(BL2)); busy.push({ x, z, r: .32 }); }
    gente(b, r, 32, () => { const x = (r() - .5) * 1.9, z = -.6 + r() * 1.8; return hits(busy, x, z, -.02) ? null : [x, z]; });
    globero(b, r, -.35, .9);
    orilla(b, r, busy, (x, z) => (Math.abs(x) > 1.05 || z > 1.3 || z < -1.5) && !hits(busy, x, z, .03), { at: () => 'town', keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cerro de la Campana =====================
  // El cerro manda: la loma de roca café en capas que se levanta sobre Hermosillo, con el camino que sube en curvas,
  // la bandera monumental en la cima, el mirador con la gente y las antenas; sus sahuaros y palos verdes en la
  // ladera; abajo, la ciudad con sus casas y sus edificios, el Museo de Sonora y las calles.
  function campana7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14460);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, (x, z) => Math.hypot(x + .1, (z + .5) / .85) < 1.35 ? 'desert' : 'town')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 14460, W.piso);
    const busy = [];
    const CX = -.1, CZ = -.5;
    const hy = sierra(b, CX, CZ, 1.3, 8, .13, { sq: .85, cols: ['#a88a6a', '#9e8060', '#947658', '#8a6e52', '#a8805e', '#9a7656', '#8e6c50', '#84644a'] });
    const top = T + hy(CX, CZ);
    // la cima: el mirador, la bandera monumental y las antenas
    b.shape('cyl12', V(CX, top - .02, CZ), V(.3, .04, .26), C('#d8ccb4')); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283; b.shape('box', V(CX + Math.cos(a) * .29, top + .02, CZ + Math.sin(a) * .25), V(.03, .05, .03), C('#c8bca4')); }
    b.shape('cyl12', V(CX + .1, top, CZ), V(.012, .85, .012), C('#d8d8d4')); for (const [col, k] of [['#2a7a4a', 0], ['#fbfaf6', 1], ['#c8302a', 2]]) b.shape('box', V(CX + .12 + .08 + k * .16, top + .72, CZ), V(.16, .26, .006), C(col));
    b.shape('ico1', V(CX + .36, top + .72, CZ + .005), V(.025, .03, .006), C('#8a6a3a'));
    for (const dx of [-.15, -.2]) { b.shape('box', V(CX + dx, top, CZ - .1), V(.012, .3, .012), C('#c8c8c0')); b.shape('cyl12', V(CX + dx, top + .25, CZ - .09), V(.03, .006, .03), C('#e8e8e0'), { rot: E(Math.PI / 2, 0, 0) }); }
    for (let k = 0; k < 5; k++) person(b, CX - .15 + k * .07, CZ + .15, k, top - T);
    busy.push({ x: CX, z: CZ, r: 1.0 });
    // el camino que sube en curvas con los coches
    const CM = []; for (let i = 0; i <= 20; i++) { const t = i / 20, a = 1.2 + t * 4.4, d = 1.25 - t * 1.0; CM.push([CX + Math.cos(a) * d, CZ + Math.sin(a) * d * .85]); }
    for (let i = 0; i < CM.length - 1; i++) { const [x0, z0] = CM[i], [x1, z1] = CM[i + 1]; if (!inF(x0, z0, .02)) continue; b.shape('box', V((x0 + x1) / 2, T + hy(x0, z0) - .005, (z0 + z1) / 2), V(.1, .01, Math.hypot(x1 - x0, z1 - z0) + .02), C('#8f8a80'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); }
    for (const i of [5, 13]) { const [x, z] = CM[i], [x1, z1] = CM[i + 1], a = Math.atan2(x1 - x, z1 - z), y = T + hy(x, z); b.shape('box', V(x, y + .01, z), V(.07, .035, .14), C(COLOR[i % 6]), { rot: E(0, a, 0) }); b.shape('box', V(x, y + .04, z), V(.064, .03, .07), C(COLOR[i % 6]), { rot: E(0, a, 0) }); }
    // los sahuaros y palos verdes de la ladera
    for (const [x, z] of puntos(.27, r)) { const h = hy(x, z); if (h < .08 || h > .85 || r() < .45 || CM.some(([cx, cz]) => Math.hypot(x - cx, z - cz) < .1)) continue; const y = T + h - .02; if (r() < .5) saguaro(b, x, y, z, 1.2, r); else paloVerde(b, r, x, z, 1.1, y); }
    // abajo, la ciudad: el Museo de Sonora y las casas
    { const x = 1.3, z = .9; b.shape('box', V(x, T, z), V(.5, .2, .3), C('#d8c4a0')); arcos(b, x - .22, z + .155, x + .22, z + .155, 5, .13, '#e8dcc4', true); b.shape('box', V(x, T + .2, z), V(.52, .02, .32), C('#a8987a')); busy.push({ x, z, r: .3 }); }
    grove(b, r, busy, { step: .28, keep: .85, m: .08, test: (x, z) => at(x, z) === 'town' && !hits(busy, x, z, .04), plant: (x, z) => { if (r() < .75) casona(b, r, x, z, Math.atan2(-x, -z), { w: .2, d: .16, h: .14, col: ['#f6f2e8', '#f2d8b8', '#c8d8d8', '#e8c8a0'][Math.floor(r() * 4)] }); else paloVerde(b, r, x, z, 1.2); busy.push({ x, z, r: .12 }); } });
    gente(b, r, 10, () => { const x = -2 + r() * 4, z = .8 + r() * 1.0; return at(x, z) === 'town' && !hits(busy, x, z, -.06) && inF(x, z, .1) ? [x, z] : null; });
    g.add(mesh(b));
    return g;
  }

  // faro blanco con su linterna y su cúpula roja
  const faro = (b, x, y, z, h = .45) => { b.shape('box', V(x, y, z), V(.12, .06, .12), C('#fbfaf6')); b.shape('cyl12', V(x, y + .06, z), V(.045, h, .045), C('#fbfaf6')); b.shape('cyl12', V(x, y + .06 + h * .7, z), V(.047, h * .1, .047), C('#c8302a')); b.shape('cyl12', V(x, y + .06 + h, z), V(.06, .012, .06), C('#3a3a3a')); const gl = b.glow; b.glow = 1; b.shape('cyl12', V(x, y + .072 + h, z), V(.035, .045, .035), C('#fff1b8')); b.glow = gl; b.shape('cone8', V(x, y + .117 + h, z), V(.045, .04, .045), C('#c8302a')); };

  // ===================== Puerto Peñasco =====================
  // La playa manda: la arena ancha y larga de Peñasco con sus sombrillas, sus camastros y sus bañistas, el mar azul
  // del Golfo; en la punta, el Cerro de la Ballena de roca con el faro blanco arriba; las pangas de los pescadores,
  // el malecón con los puestos de mariscos, los hoteles; los cuatrimotos en la arena y los pelícanos.
  function penasco7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14470);
    const orZ = x => .5 + Math.sin(x * .6) * .1;
    const dentro = (x, z) => z > orZ(x) + .05 ? 'sea' : z < -1.3 ? 'grass' : 'beach';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 14470, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', arena = (x, z) => at(x, z) === 'beach';
    pacifico(b, r, at);
    for (let k = 0; k < 2; k++) for (let x = -2.3; x < 2.3; x += .2) { const z = orZ(x) + .12 + k * .4; if (mar(x, z) && inF(x, z, .05)) foam(b, x, YW + .005, z, .14, Math.PI / 2); }
    // el Cerro de la Ballena de roca en la punta con el faro blanco arriba
    const BX = 1.45, BZ = .1;
    const hy = sierra(b, BX, BZ, .8, 6, .1, { sq: 1, cols: ['#8a7a68', '#7a6a58', '#9a8a76', '#6e6050', '#8a7a68', '#7a6a58'] });
    faro(b, BX, T + hy(BX, BZ) - .02, BZ, .4);
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; foam(b, BX + Math.cos(a) * .82, YW + .004, BZ + Math.sin(a) * .82, .1, -a); }
    busy.push({ x: BX, z: BZ, r: .8 });
    // el malecón con los puestos de mariscos y los hoteles
    for (let x = -2.3; x < 1.0; x += .1) { const z = -.65; if (inF(x, z, .02)) b.shape('box', V(x, T + .002, z), V(.11, .01, .2), C('#e6dcc8')); }
    busyLine(busy, -2.3, -.65, 1.0, -.65, .12);
    for (let k = 0; k < 4; k++) { const x = -1.6 + k * .55, z = -.85; stall(b, x, z, 0, COLOR[k]); person(b, x, z - .1, k); busy.push({ x, z, r: .1 }); }
    for (let k = 0; k < 4; k++) { const x = -1.6 + k * .85, z = -1.3; if (!inF(x, z, .2)) continue; const h = .3 + (k % 2) * .25; b.shape('box', V(x, T, z), V(.42, h, .26), C(['#f6efe0', '#f2c8a0', '#c8e0e8', '#f6dc98'][k])); for (let y = .06; y < h - .02; y += .065) b.shape('box', V(x, T + y, z + .136), V(.38, .014, .014), C('#8fc4d8')); b.shape('box', V(x, T + h, z), V(.44, .015, .28), C('#c8c0b0')); busy.push({ x, z, r: .24 }); }
    // la arena con sus sombrillas, camastros y bañistas; las pangas y los cuatrimotos
    for (const [x, z] of puntos(.2, r)) { if (!arena(x, z) || hits(busy, x, z) || z < -.5) continue; if (r() < .22) sombrilla(b, x, z, Math.floor(r() * 6)); else if (r() < .15) person(b, x, z, Math.floor(r() * 6), YB - T); }
    for (const [x, a, col] of [[-1.9, 1.2, '#2fa3d9'], [-1.5, 1.4, '#e8433a']]) { const z = orZ(x) - .05; if (arena(x, z)) { lancha(b, x, YB + .012, z, a, col, 0); busy.push({ x, z, r: .14 }); } }
    for (const [x, z, a, col] of [[-.3, -.2, .4, '#f2c230'], [.5, .0, 2.0, '#e8433a']]) { if (!arena(x, z)) continue; b.shape('box', V(x, YB + .025, z), V(.05, .03, .09), C(col), { rot: E(0, a, 0) }); for (const [u, v] of [[-.03, -.035], [.03, -.035], [-.03, .035], [.03, .035]]) b.shape('cyl12', V(x + Math.cos(a) * u + Math.sin(a) * v, YB + .015, z - Math.sin(a) * u + Math.cos(a) * v), V(.016, .012, .016), C('#2a2a2a'), { rot: E(0, a, Math.PI / 2) }); person(b, x, z, 4, YB - T + .03); }
    for (let i = 0; i < 12; i++) { const x = -2 + r() * 3, z = orZ(x) + .15 + r() * .5; if (mar(x, z) && inF(x, z, .1)) nadador(b, x, z, false); }
    for (let k = 0; k < 4; k++) pelicano(b, -2.1 + k * .14, YB, orZ(-2.1 + k * .14) - .02, 1.2);
    orilla(b, r, busy, (x, z) => at(x, z) === 'grass' && !hits(busy, x, z, .03), { at: () => 'desert', keep: .6 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cañón del Nacapule =====================
  // El cañón manda: la grieta angosta entre dos paredes altísimas de roca rojiza en capas, y en el fondo, escondido,
  // el ojo de agua verde rodeado de palmas de abanico altas y de higueras; los que caminan por el fondo entre las
  // rocas y los que se meten al agua; fuera del cañón, el desierto con sus sahuaros y la troca.
  function nacapule7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14480);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 14480, W.piso);
    const busy = [];
    // las dos paredes altísimas de roca rojiza que dejan la grieta en medio (de atrás hacia el frente)
    const gx = z => Math.sin(z * 1.2) * .18, GW = z => .2 + (z + 2.6) * .05, H = 1.0;
    const hy = (x, z) => { const d = Math.abs(x - gx(z)); if (d < GW(z)) return 0; return Math.min(H, (d - GW(z)) * 2.2 + .35) * (z > 1.3 ? Math.max(0, 1 - (z - 1.3) * 1.2) : 1); };
    for (const [x, z] of puntos(.17, r)) { const h = hy(x, z); if (h < .03) continue; const lv = Math.floor(h * 7); b.shape('box', V(x, T - .02, z), V(.18, h + .02, .16), C(ROJA[lv % 5]), { rot: E(0, (r() - .5) * .15, 0) }); b.shape('box', V(x, T + h, z), V(.17, .012, .15), C(lv > 5 ? '#9a8a5a' : ROJA[(lv + 2) % 5])); }
    // el ojo de agua verde en el fondo con las palmas de abanico altas y las higueras
    const OX = gx(-.6), OZ = -.6; b.shape('cyl12', V(OX, T + .003, OZ), V(.2, .006, .32), C('#4a9a80')); b.shape('cyl12', V(OX, T + .005, OZ), V(.12, .004, .2), C('#5aaa90'));
    const abanico = (x, z, s = 1) => { b.shape('cyl6', V(x, T, z), V(.016 * s, .5 * s, .016 * s), C('#8a7a5a')); b.shape('ico1', V(x, T + .48 * s, z), V(.03 * s, .05 * s, .03 * s), C('#a8946a')); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283; b.shape('cone4', V(x, T + .52 * s, z), V(.04 * s, .1 * s, .006), C(['#5a8a48', '#6a9a52'][k % 2]), { rot: E(Math.sin(a) * 1.6, 0, -Math.cos(a) * 1.6), sway: .8 }); } };
    for (const [dx, dz, s] of [[-.12, -.3, 1.2], [.12, -.15, 1.1], [-.1, .2, 1.3], [.1, .4, 1.0], [-.08, -.9, 1.1], [.1, -1.3, 1.2]]) abanico(gx(OZ + dz) + dx, OZ + dz, s);
    for (const dz of [.7, 1.1]) tree(b, gx(dz) + .08, T, dz, 1.6, r, '#4f8a3a');
    // los que caminan por el fondo entre las rocas y los que se meten al agua
    for (let k = 0; k < 6; k++) { const z = .3 + k * .25, x = gx(z) + (k % 2 ? .05 : -.05); if (!inF(x, z, .05)) continue; person(b, x, z, k); b.shape('ico0', V(x + .08, T + .01, z + .05), V(.04, .03, .035), C(ROCA[k % 4])); }
    for (let k = 0; k < 3; k++) nadador(b, OX + (k - 1) * .06, OZ + .1 * (k - 1), false);
    for (let z = -2.4; z < 2.4; z += .3) busy.push({ x: gx(z), z, r: GW(z) + .1 });
    // fuera del cañón, el desierto con sus sahuaros y la troca
    { const x = .2, z = 2.1; b.shape('box', V(x, T + .02, z), V(.16, .035, .07), C('#c8302a')); b.shape('box', V(x + .03, T + .055, z), V(.06, .035, .066), C('#c8302a')); busy.push({ x, z, r: .12 }); }
    for (const [x, z] of puntos(.3, r)) { const h = hy(x, z); if (h < .2 || h > .85 || r() < .55) continue; const y = T + h; if (r() < .5) saguaro(b, x, y, z, 1.1, r); else paloVerde(b, r, x, z, 1.0, y); }
    orilla(b, r, busy, (x, z) => hy(x, z) < .03 && z > 1.2 && !hits(busy, x, z, .04), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Misión de Caborca =====================
  // La misión manda: el templo de la Purísima Concepción de Caborca, blanco, grande y macizo en medio del desierto,
  // con su fachada barroca de ladrillo encalado, sus dos torres de campanario con remate, la cúpula y los
  // contrafuertes; la barda del atrio, el cementerio viejo con sus cruces; los visitantes; los sahuaros, las choyas
  // y los mezquites alrededor, y el río seco.
  function caborca7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14490);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, (x, z) => Math.hypot(x, z) < 1.2 ? 'grass' : 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 14490, W.piso);
    const busy = [], BL = '#f8f5ee', BL2 = '#e6dcc8';
    // el templo: nave, contrafuertes, cúpula, la fachada barroca y las dos torres
    const CX = 0, CZ = -.55, FZ = CZ + .5;
    b.shape('box', V(CX, T, CZ - .05), V(.5, .38, 1.0), C(BL)); b.shape('box', V(CX, T + .38, CZ - .05), V(.52, .02, 1.02), C(BL2));
    for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) b.shape('box', V(CX + sd * .29, T, CZ - .45 + k * .27), V(.08, .3, .07), C(BL2), { rot: E(0, 0, sd * -.06) });
    b.shape('cyl12', V(CX, T + .4, CZ - .35), V(.16, .12, .16), C(BL)); b.shape('ico1', V(CX, T + .52, CZ - .35), V(.16, .17, .16), C('#e8dcc4')); b.shape('cyl12', V(CX, T + .69, CZ - .35), V(.04, .06, .04), C(BL)); b.shape('box', V(CX, T + .76, CZ - .35), V(.006, .06, .006), C('#3a3a3a'));
    b.shape('box', V(CX, T, FZ), V(.5, .5, .08), C(BL)); for (let p = 0; p < 2; p++) for (const sd of [-1, 1]) b.shape('cyl6', V(CX + sd * .12, T + p * .22, FZ + .05), V(.016, .2, .016), C(BL2));
    b.shape('box', V(CX, T, FZ + .042), V(.11, .19, .006), C('#5a3a22')); b.shape('cyl12', V(CX, T + .19, FZ + .042), V(.055, .006, .055), C('#5a3a22'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(CX, T + .32, FZ + .042), V(.05, .07, .004), C('#6a5a4a')); b.shape('cone4', V(CX, T + .5, FZ), V(.2, .1, .04), C(BL), { rot: E(0, .785, 0) });
    for (const sd of [-1, 1]) { const tx = CX + sd * .3, tz = FZ - .03; let y = T, w = .18; b.shape('box', V(tx, y, tz), V(w, .52, w), C(BL)); y += .52; for (let k = 0; k < 2; k++) { w *= .84; b.shape('box', V(tx, y, tz), V(w + .03, .02, w + .03), C(BL2)); b.shape('box', V(tx, y + .02, tz), V(w, .16, w), C(BL)); for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.shape('box', V(tx + u * (w / 2 + .002), y + .05, tz + v * (w / 2 + .002)), V(v ? w * .44 : .004, .09, u ? w * .44 : .004), C(OSCURO)); y += .18; } b.shape('ico1', V(tx, y, tz), V(w * .5, w * .7, w * .5), C('#e8dcc4')); b.shape('box', V(tx, y + w * .65, tz), V(.006, .06, .006), C('#3a3a3a')); }
    busy.push({ x: CX, z: CZ, r: .7 });
    // la barda del atrio, el cementerio viejo con sus cruces y los visitantes
    for (let a = 0; a < 6.283; a += .15) { const x = CX + Math.cos(a) * .95, z = FZ + .3 + Math.sin(a) * .5; if (Math.sin(a) < -.6 || !inF(x, z, .05)) continue; b.shape('box', V(x, T, z), V(.1, .07, .05), C(BL2), { rot: E(0, -a, 0) }); }
    for (let k = 0; k < 9; k++) { const x = .75 + (k % 3) * .14, z = -.5 + Math.floor(k / 3) * .18; b.shape('box', V(x, T, z), V(.012, .08, .012), C('#8a6a48')); b.shape('box', V(x, T + .06, z), V(.04, .012, .012), C('#8a6a48')); b.shape('box', V(x, T, z + .04), V(.05, .015, .08), C('#b8a888')); }
    busy.push({ x: .9, z: -.3, r: .3 });
    gente(b, r, 16, () => { const x = CX + (r() - .5) * 1.4, z = FZ + .1 + r() * .7; return hits(busy, x, z, -.02) ? null : [x, z]; });
    // el río seco y el desierto de sahuaros, choyas y mezquites
    for (let x = -2.4; x < 2.4; x += .12) { const z = 1.6 + Math.sin(x * 1.3) * .12; if (inF(x, z, .02)) b.shape('box', V(x, T + .002, z), V(.13, .005, .16), C('#d8c8a8')); }
    orilla(b, r, busy, (x, z) => Math.hypot(x, z) > 1.1 && !hits(busy, x, z, .03), { at, keep: .6 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Magdalena de Kino =====================
  // La cripta manda: en la plaza, el mausoleo redondo con su cúpula de cristal donde se ven los restos del padre
  // Kino, rodeado de su barandal y de los visitantes; el templo de Santa María Magdalena con sus dos torres y la
  // capilla de San Francisco; la plaza con sus arcos, su fuente, las bancas y los árboles; los peregrinos.
  function magdalena7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14500);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 14500, W.piso);
    const busy = [];
    b.shape('box', V(0, T + .002, .2), V(2.0, .008, 1.8), C('#e8dcc4'));
    // el templo de Santa María Magdalena con sus dos torres
    iglesia(b, -.35, -1.05, { w: .34, l: .55, h: .28, col: '#f2e6cc', trim: '#d8c4a0', front: '#f6ecd6', dome: '#d8a060', roof: '#d8ccb4', towers: 2, th: .66, tw: .12, r });
    busy.push({ x: -.35, z: -1.05, r: .45 });
    // la capilla de San Francisco
    { const x = .85, z = -1.0; b.shape('box', V(x, T, z), V(.24, .22, .34), C('#f2ece0')); b.shape('cyl12', V(x, T + .22, z - .05), V(.08, .06, .08), C('#f2ece0')); b.shape('ico1', V(x, T + .28, z - .05), V(.08, .09, .08), C('#c87a4a')); b.shape('box', V(x, T, z + .171), V(.06, .11, .004), C('#5a3a22')); busy.push({ x, z, r: .22 }); }
    // el mausoleo redondo con su cúpula de cristal y los restos del padre Kino
    const KX = .1, KZ = .15;
    b.shape('cyl12', V(KX, T, KZ), V(.36, .05, .36), C('#c8b89a')); b.shape('cyl12', V(KX, T + .05, KZ), V(.3, .04, .3), C('#d8ccb0'));
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; b.shape('cyl6', V(KX + Math.cos(a) * .26, T + .09, KZ + Math.sin(a) * .26), V(.012, .16, .012), C('#e8dcc4')); }
    b.shape('cyl12', V(KX, T + .25, KZ), V(.28, .025, .28), C('#d8ccb0')); b.shape('ico2', V(KX, T + .27, KZ), V(.26, .18, .26), C('#a8d4e0'));
    b.shape('box', V(KX, T + .09, KZ), V(.16, .03, .08), C('#8a7058')); b.shape('box', V(KX, T + .12, KZ), V(.1, .012, .03), C('#e8dcc0'));
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; b.shape('box', V(KX + Math.cos(a) * .42, T, KZ + Math.sin(a) * .42), V(.006, .06, .006), C('#2a2e36')); }
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 + .3; person(b, KX + Math.cos(a) * .5, KZ + Math.sin(a) * .5, k); }
    busy.push({ x: KX, z: KZ, r: .55 });
    // la plaza con sus arcos, su fuente, las bancas y los árboles; los peregrinos
    arcos(b, -1.0, .95, 1.0, .95, 10, .18, '#e8dcc4', true);
    for (let k = 0; k < 11; k++) busy.push({ x: -1.0 + k * .2, z: .95, r: .1 });
    fuente(b, -.85, .3, .6, '#e8dcc4', '#d8cdb8'); busy.push({ x: -.85, z: .3, r: .16 });
    for (const [x, z] of [[-.75, -.35], [.95, -.35], [.85, .5], [-.4, .6]]) { parkTree(b, x, z, 1.05, r); busy.push({ x, z, r: .14 }); }
    gente(b, r, 26, () => { const x = (r() - .5) * 2, z = -.6 + r() * 1.5; return hits(busy, x, z, -.02) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => (Math.abs(x) > 1.1 || z > 1.15 || z < -1.5) && !hits(busy, x, z, .03), { at: () => 'town', keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Guaymas =====================
  // El puerto manda: el malecón con el Monumento al Pescador de bronce (el pescador con su red en lo alto), las
  // palmas y las bancas; la catedral de San Fernando blanca con sus dos torres de remate; en la bahía, los barcos
  // camaroneros con sus redes abiertas en la tangonera, amarrados en fila, las pangas y los pelícanos; los cerros
  // de roca de la bahía detrás.
  function guaymas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14510);
    const orZ = x => .3 + Math.sin(x * .7) * .08;
    const dentro = (x, z) => z > orZ(x) + .05 ? 'sea' : z < -1.5 ? 'grass' : 'town';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 14510, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    pacifico(b, r, at);
    sierra(b, -1.3, -2.15, .8, 6, .12, { sq: .5, cols: ROJA }); sierra(b, 1.2, -2.1, .7, 5, .12, { sq: .5, cols: ROJA });
    // el malecón con su muro al mar, el andador, las palmas y las bancas
    for (let x = -2.45; x < 2.45; x += .1) { const z = orZ(x); if (!inF(x, z - .1, .02)) continue; b.shape('box', V(x, YW - .02, z + .02), V(.11, T - YW + .03, .06), C('#c8c0b0')); b.shape('box', V(x, T - .001, z - .14), V(.12, .012, .3), C('#e6dcc8')); b.shape('box', V(x, T, z + .01), V(.1, .045, .012), C('#fbf8ee')); }
    for (let x = -2.1; x < 2.2; x += .45) { const z = orZ(x) - .3; if (inF(x, z, .1)) palm(b, x, T, z, 1.5, r); }
    busyLine(busy, -2.4, orZ(0) - .14, 2.4, orZ(0) - .14, .2);
    // el Monumento al Pescador: el pedestal alto y el pescador de bronce con su red
    const MX = .25, MZ = orZ(.25) - .45, BR = '#5a5040';
    b.shape('box', V(MX, T, MZ), V(.22, .06, .22), C('#c8b89a')); b.shape('box', V(MX, T + .06, MZ), V(.12, .3, .12), C('#d8ccb0'));
    const my = T + .36; for (const sd of [-1, 1]) b.shape('box', V(MX + sd * .02, my, MZ), V(.03, .1, .035), C(BR)); b.shape('box', V(MX, my + .1, MZ), V(.08, .1, .05), C(BR)); b.shape('oct1', V(MX, my + .24, MZ), V(.025, .03, .025), C(BR));
    bar(b, V(MX + .04, my + .18, MZ), V(MX + .12, my + .3, MZ + .02), .012, BR); b.shape('cone8', V(MX + .14, my + .2, MZ + .02), V(.09, .12, .09), C('#7a6a50'), { rot: E(0, 0, -.3) });
    for (let k = 0; k < 6; k++) person(b, MX - .2 + k * .08, MZ + .18, k);
    busy.push({ x: MX, z: MZ, r: .22 });
    // la catedral de San Fernando con sus dos torres
    iglesia(b, -.9, -1.0, { w: .32, l: .5, h: .26, col: '#f8f5ee', trim: '#e0d6c4', front: '#f4efe4', dome: '#e8dcc4', roof: '#d8ccb4', towers: 2, th: .64, tw: .12, r });
    busy.push({ x: -.9, z: -1.0, r: .42 });
    // los barcos camaroneros amarrados en fila con sus redes en la tangonera, las pangas y los pelícanos
    const camaronero = (x, z, a) => { b.shape('box', V(x, YW - .01, z), V(.14, .07, .44), C(['#fbfaf6', '#e8f0f0', '#f2e8d0'][Math.floor(r() * 3)]), { rot: E(0, a, 0) }); b.shape('box', V(x - Math.sin(a) * .08, YW + .06, z - Math.cos(a) * .08), V(.11, .09, .13), C(COLOR[Math.floor(r() * 3)]), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.sin(a) * .07, YW + .06, z + Math.cos(a) * .07), V(.007, .28, .007), C('#d8d8d0')); for (const sd of [-1, 1]) { bar(b, V(x + Math.sin(a) * .07, YW + .26, z + Math.cos(a) * .07), V(x + Math.sin(a) * .07 + Math.cos(a) * sd * .28, YW + .12, z + Math.cos(a) * .07 - Math.sin(a) * sd * .28), .005, '#d8d8d0'); b.shape('cone4', V(x + Math.sin(a) * .07 + Math.cos(a) * sd * .26, YW + .03, z + Math.cos(a) * .07 - Math.sin(a) * sd * .26), V(.05, .1, .05), C('#8a8478')); } };
    for (let k = 0; k < 4; k++) { const x = -1.2 + k * .55, z = orZ(x) + .45; if (mar(x, z) && inF(x, z, .2)) camaronero(x, z, .05); }
    for (const [x, z, a] of [[1.3, 1.5, .8], [-.3, 1.6, 1.2]]) if (mar(x, z) && inF(x, z, .14)) lancha(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 6)], 2);
    for (let k = 0; k < 6; k++) pelicano(b, -2 + k * .7, T + .04, orZ(-2 + k * .7) + .01, 1.5);
    // la gente paseando y las casas del puerto
    gente(b, r, 20, () => { const x = -2.1 + r() * 4.2, z = orZ(x) - .05 - r() * .2; return hits(busy, x, z, -.1) || !inF(x, z, .15) ? null : [x, z]; });
    grove(b, r, busy, { step: .3, keep: .8, m: .08, test: (x, z) => z < orZ(x) - .75 && !hits(busy, x, z, .04), plant: (x, z) => { if (r() < .7) casona(b, r, x, z, Math.atan2(-x, -z + 2), { col: ['#f6f2e8', '#f2d8b8', '#c8d8d8', '#f6dc98'][Math.floor(r() * 4)] }); else palm(b, x, T, z, 1.3, r); busy.push({ x, z, r: .13 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Bosque de sahuaros =====================
  // Los sahuaros mandan: los gigantes del desierto, altísimos y de muchos brazos, de pie por todos lados como un
  // bosque, con sus flores blancas en la punta y el agujero del pájaro carpintero; las biznagas, los ocotillos, las
  // choyas y los palos verdes; el correcaminos corriendo, la liebre y el coyote; la vereda con los caminantes; los
  // cerros de roca al fondo.
  function sahuaros7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14520);
    const W = cunas(FLOWER7, lado(FLOWER7, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => DESIERTO(k)), 14520, W.piso);
    const busy = [];
    sierra(b, -.9, -2.15, .9, 6, .12, { sq: .45, cols: ROJA }); sierra(b, .6, -2.2, .8, 5, .12, { sq: .45, cols: ROCA }); busy.push({ x: -.9, z: -2.15, r: .7 }, { x: .6, z: -2.2, r: .6 });
    // la vereda con los caminantes
    const VE = []; for (let i = 0; i <= 16; i++) { const t = i / 16; VE.push([-1.9 + t * 3.6, 1.5 - t * 1.6 + Math.sin(t * 6) * .2]); }
    for (let i = 0; i < VE.length - 1; i++) { const [x0, z0] = VE[i], [x1, z1] = VE[i + 1]; if (!inF(x0, z0, .02)) continue; b.shape('box', V((x0 + x1) / 2, T + .002, (z0 + z1) / 2), V(.08, .008, Math.hypot(x1 - x0, z1 - z0) + .02), C('#d8c4a0'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); busy.push({ x: x0, z: z0, r: .08 }); if (i % 4 === 2) person(b, x0, z0, i); }
    // los sahuaros gigantes de muchos brazos, con sus flores blancas
    const gigante = (x, z, h) => { const g2 = C('#4f8a4a'); b.shape('cyl6', V(x, T, z), V(.04, h, .04), g2); b.shape('ico0', V(x, T + h, z), V(.04, .03, .04), g2); for (let k = 0; k < 2 + Math.floor(r() * 3); k++) { const a = r() * 6.283, y0 = T + h * (.3 + r() * .3), ah = h * (.3 + r() * .3); b.shape('cyl6', V(x + Math.cos(a) * .05, y0, z + Math.sin(a) * .05), V(.026, .03, .026), g2, { rot: E(0, 0, Math.PI / 2) }); b.shape('cyl6', V(x + Math.cos(a) * .08, y0, z + Math.sin(a) * .08), V(.026, ah, .026), g2); b.shape('ico0', V(x + Math.cos(a) * .08, y0 + ah, z + Math.sin(a) * .08), V(.022, .02, .022), C('#fbfaf6')); } b.shape('ico0', V(x, T + h + .02, z), V(.025, .02, .025), C('#fbfaf6')); b.shape('cyl12', V(x, T + h * .7, z + .04), V(.01, .004, .01), C('#2a2420'), { rot: E(Math.PI / 2, 0, 0) }); busy.push({ x, z, r: .14 }); };
    for (const [x, z] of puntos(.55, r)) { if (hits(busy, x, z, .05) || r() < .25) continue; gigante(x, z, .45 + r() * .35); }
    // las biznagas, ocotillos, choyas y palos verdes entre ellos
    for (const [x, z] of puntos(.3, r)) { if (hits(busy, x, z, .02) || r() < .55) continue; const u = r(); if (u < .3) barrel(b, x, T, z, 1.4, r); else if (u < .55) ocotillo(b, r, x, z, 1.3); else if (u < .8) paloVerde(b, r, x, z, 1.3); else nopal(b, x, T, z, 1.2, r); busy.push({ x, z, r: .08 }); }
    // el correcaminos corriendo, la liebre y el coyote
    const corre = (x, z, a) => { b.shape('oct1', V(x, T + .035, z), V(.012, .014, .03), C('#6a5a48'), { rot: E(0, a, 0) }); b.shape('box', V(x - Math.sin(a) * .04, T + .045, z - Math.cos(a) * .04), V(.006, .006, .04), C('#3a3028'), { rot: E(.4, a, 0) }); b.shape('oct1', V(x + Math.sin(a) * .028, T + .05, z + Math.cos(a) * .028), V(.008, .01, .01), C('#6a5a48')); for (const sd of [-1, 1]) b.shape('box', V(x + Math.cos(a) * sd * .005, T, z), V(.003, .03, .003), C('#3a3028')); };
    corre(.3, .9, 1.2); corre(-.8, .2, -.5);
    { const x = 1.2, z = .6; b.shape('box', V(x, T + .035, z), V(.03, .03, .09), C('#a8906a'), { rot: E(0, -1.0, 0) }); b.shape('box', V(x - .04, T + .07, z - .03), V(.02, .03, .03), C('#a8906a'), { rot: E(0, -1.0, 0) }); for (const [u, v] of [[-.01, -.03], [.01, -.03], [-.01, .03], [.01, .03]]) b.shape('box', V(x + u, T, z + v), V(.006, .035, .006), C('#8a7050')); }
    { const x = -1.3, z = .9; b.shape('oct1', V(x, T + .015, z), V(.014, .014, .02), C('#b8a080')); b.shape('box', V(x + .01, T + .035, z + .01), V(.004, .025, .004), C('#b8a080')); }
    orilla(b, r, busy, (x, z) => !hits(busy, x, z, .04), { at, keep: .3 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Dunas de Los Algodones =====================
  // Las dunas blancas mandan: los médanos de arena clara, casi blanca, que bajan ondulando hasta llegar al mar azul
  // del Golfo; la playa al pie de las dunas con las palapas y las sombrillas; los que bajan las dunas en tabla y los
  // que se meten al agua; los kayaks y las pangas; el cerro de roca a un lado.
  function algodones7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14530);
    const orZ = x => .75 + Math.sin(x * .7) * .1;
    const dentro = (x, z) => z > orZ(x) + .05 ? 'sea' : z > orZ(x) - .35 ? 'beach' : 'desert';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 14530, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', arena = (x, z) => at(x, z) === 'beach';
    pacifico(b, r, at);
    for (let k = 0; k < 2; k++) for (let x = -2.3; x < 2.3; x += .2) { const z = orZ(x) + .12 + k * .38; if (mar(x, z) && inF(x, z, .05)) foam(b, x, YW + .005, z, .14, Math.PI / 2); }
    // las dunas blancas que bajan hasta la playa
    const DUN = [[-.9, -.9, 1.1, .55, .55, .2], [.6, -.8, 1.0, .5, .5, -.3], [-.3, .05, 1.0, .45, .4, .1], [1.3, -.05, .6, .38, .32, .4], [-1.6, .1, .55, .35, .28, -.3]];
    for (const [x, z, rx, rz, h, a] of DUN) { if (!inF(x, z, -.3)) continue; duna(b, x, z, rx, rz, h, a, '#f2ead6', '#faf4e6'); busy.push({ x, z, r: Math.min(rx, rz) }); }
    const hy = dunasAlto(DUN);
    // el cerro de roca a un lado
    const ch = sierra(b, 1.7, -.9, .6, 6, .12, { sq: .8, cols: ROJA }); busy.push({ x: 1.7, z: -.9, r: .55 });
    // los que bajan en tabla y los que suben
    for (const [x, z] of [[-.6, -.6], [.4, -.5], [-.2, .1]]) { const y = T + hy(x, z) - .01; b.shape('box', V(x, y + .005, z), V(.03, .006, .1), C(COLOR[Math.floor(r() * 6)]), { rot: E(.3, 0, 0) }); person(b, x, z, Math.floor(r() * 6), y - T + .01); }
    // la playa al pie de las dunas con las palapas, las sombrillas y la gente
    for (let k = 0; k < 4; k++) { const x = -1.6 + k * .9, z = orZ(x) - .18; if (!inF(x, z, .12) || hits(busy, x, z, -.2)) continue; palapa(b, x, YB, z, 1.9); for (const sd of [-1, 1]) person(b, x + sd * .06, z + .03, Math.floor(r() * 6), YB - T); busy.push({ x, z, r: .15 }); }
    for (const [x, z] of puntos(.2, r)) { if (!arena(x, z) || hits(busy, x, z)) continue; if (r() < .18) sombrilla(b, x, z, Math.floor(r() * 6)); else if (r() < .14) person(b, x, z, Math.floor(r() * 6), YB - T); }
    // los kayaks, las pangas y los que nadan
    for (const [x, z, a] of [[-1.0, 1.3, .4], [-.7, 1.45, .5]]) if (mar(x, z)) { b.shape('box', V(x, YW + .004, z), V(.035, .02, .17), C(COLOR[Math.floor(r() * 6)]), { rot: E(0, a, 0) }); person(b, x, z, 2, YW - T); }
    for (const [x, z, a] of [[.8, 1.5, 1.2], [1.6, 1.0, .6]]) if (mar(x, z) && inF(x, z, .14)) lancha(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 6)], 2);
    for (let i = 0; i < 10; i++) { const x = -2 + r() * 3.5, z = orZ(x) + .15 + r() * .45; if (mar(x, z) && inF(x, z, .1)) nadador(b, x, z, false); }
    orilla(b, r, busy, (x, z) => at(x, z) === 'desert' && hy(x, z) < .03 && !hits(busy, x, z, .04), { at, keep: .4 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Arizpe =====================
  // El templo manda: el templo viejo de Nuestra Señora de la Asunción, de adobe encalado, con su torre y su atrio,
  // entre los álamos altos de la orilla del río Sonora; el río que corre por el valle con sus sauces; las huertas y
  // las milpas del otro lado; el pueblo de casas de adobe con sus portales; los vaqueros a caballo y la gente.
  function arizpe7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14540);
    const rio = z => .35 + Math.sin(z * .9) * .25;
    const W = cunas(FLOWER7, lado(FLOWER7, ARIZPE, (x, z) => Math.abs(x - rio(z)) < .3 ? 'water' : x < rio(z) ? 'town' : 'field')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => ARIZPE(k)), 14540, W.piso);
    const busy = [];
    // el río Sonora con sus sauces y sus álamos altos en la orilla
    for (let z = -2.6; z < 2.6; z += .12) { const x = rio(z); if (!inF(x, z, -.05)) continue; b.shape('box', V(x, YW + .004, z), V(.38, .004, .14), C(['#5a9a88', '#4a8a7a', '#6aa898'][Math.floor(r() * 3)]), { rot: E(0, -Math.atan(Math.cos(z * .9) * .225), 0) }); }
    for (let z = -2.4; z < 2.4; z += .3) busy.push({ x: rio(z), z, r: .3 });
    const alamo = (x, z, s = 1) => { b.shape('trunk', V(x, T, z), V(.016 * s, .14 * s, .016 * s), C('#a89888')); for (let k = 0; k < 4; k++) b.shape('oct1', V(x + (r() - .5) * .06 * s, T + (.2 + k * .07) * s, z + (r() - .5) * .06 * s), V(.07 * s, .07 * s, .07 * s), C(['#8ab050', '#9ac058', '#7aa048'][k % 3]), { sway: .4 }); busy.push({ x, z, r: .1 }); };
    for (let z = -2.3; z < 2.3; z += .32) for (const sd of [-1, 1]) { const x = rio(z) + sd * .42; if (inF(x, z, .1) && !hits(busy, x, z, -.05)) alamo(x, z, 1.2 + r() * .3); }
    // el templo viejo de adobe encalado con su torre y su atrio
    const IX = -.6, IZ = -.35;
    iglesia(b, IX, IZ, { w: .3, l: .52, h: .26, col: '#f2ece0', trim: '#d8ccb4', front: '#f6f2e8', dome: '#e8dcc4', roof: '#c8bca4', towers: 1, th: .6, tw: .12, r });
    for (let a = 0; a < 6.283; a += .2) { const x = IX + Math.cos(a) * .5, z = IZ + .45 + Math.sin(a) * .3; if (Math.sin(a) < -.7) continue; b.shape('box', V(x, T, z), V(.08, .06, .05), C('#e8dcc4'), { rot: E(0, -a, 0) }); }
    busy.push({ x: IX, z: IZ, r: .42 }, { x: IX, z: IZ + .45, r: .3 });
    gente(b, r, 10, () => { const x = IX + (r() - .5) * .8, z = IZ + .35 + r() * .35; return hits(busy, x, z, -.2) ? null : [x, z]; });
    // el pueblo de casas de adobe con sus portales
    grove(b, r, busy, { step: .3, keep: .8, m: .08, test: (x, z) => at(x, z) === 'town' && x < rio(z) - .55 && !hits(busy, x, z, .04), plant: (x, z) => { if (r() < .7) casona(b, r, x, z, Math.atan2(-x, -z), { col: ['#d4ac86', '#c8a07a', '#f2ece0', '#e8c8a0'][Math.floor(r() * 4)] }); else tree(b, x, T, z, 1.8, r, '#6a8a48'); busy.push({ x, z, r: .13 }); } });
    // las huertas y las milpas del otro lado del río
    for (const [x, z] of puntos(.16, r)) { if (x < rio(z) + .55 || hits(busy, x, z) || !inF(x, z, .05)) continue; if (z < 0) { b.shape('box', V(x, T, z), V(.012, .1, .012), C('#8a9a4a')); b.shape('cone4', V(x, T + .1, z), V(.02, .06, .02), C('#c8a850')); } else { tree(b, x, T, z, 1.3, r, '#4f8a3a'); if (r() < .4) b.shape('ico0', V(x + .03, T + .1, z), V(.015, .015, .015), C('#f07a1a')); } }
    // los vaqueros a caballo
    const caballo = (x, z, a, col) => { const s = Math.sin(a), c = Math.cos(a); b.shape('box', V(x, T + .05, z), V(.035, .035, .1), C(col), { rot: E(0, a, 0) }); for (const [u, v] of [[-.012, -.035], [.012, -.035], [-.012, .035], [.012, .035]]) b.shape('box', V(x + c * u + s * v, T, z - s * u + c * v), V(.008, .05, .008), C(col)); b.shape('box', V(x + s * .06, T + .09, z + c * .06), V(.02, .05, .025), C(col), { rot: E(.5, a, 0) }); person(b, x, z, 3, .065); b.shape('cyl12', V(x, T + .128, z), V(.026, .005, .026), C('#e8dcb8')); };
    caballo(-1.3, .8, .5, '#8a5a3a'); caballo(-1.1, .95, .3, '#5a3a2a');
    g.add(mesh(b));
    return g;
  }

  // ===================== Tallas de palo fierro (rincón de 3) =====================
  // Las tallas mandan: el artesano seri sentado bajo su ramada de ocotillo tallando con la lima los animales del
  // desierto y del mar en la madera oscura y pesada del palo fierro (tortugas, delfines, correcaminos, ballenas,
  // focas), lustrosos y en fila sobre la mesa; las mujeres seris con sus collares; el árbol de palo fierro y el
  // desierto alrededor.
  function palofierro3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14600);
    const W = cunas(T3, lado(T3, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(DESIERTO)), 14600, W.piso);
    const busy = [], PF = ['#3a2a22', '#4a3428', '#2e221c'];
    // la ramada de ocotillo con el artesano tallando
    const RX = .35, RZ = .55; for (const [dx, dz] of [[-.25, -.18], [.25, -.18], [-.25, .18], [.25, .18]]) b.shape('cyl6', V(RX + dx, T, RZ + dz), V(.012, .22, .012), C('#7a6a48'));
    for (let k = 0; k < 10; k++) b.shape('box', V(RX - .25 + k * .055, T + .22, RZ), V(.012, .012, .42), C('#6a6a48'));
    person(b, RX - .08, RZ + .05, 3, -.02); b.shape('box', V(RX - .04, T + .03, RZ + .05), V(.03, .01, .006), C('#c8c8c0')); b.shape('oct1', V(RX - .02, T + .035, RZ + .07), V(.02, .012, .03), C(PF[0]));
    // la mesa con los animales tallados lustrosos en fila
    const animal = (x, z, k) => { const t = k % 5, col = C(PF[k % 3]); if (t === 0) { b.shape('oct1', V(x, T + .095, z), V(.035, .015, .04), col); b.shape('oct1', V(x, T + .1, z + .04), V(.012, .01, .014), col); } else if (t === 1) { b.shape('oct1', V(x, T + .11, z), V(.014, .02, .045), col, { rot: E(.4, 0, 0) }); b.shape('cone4', V(x, T + .13, z), V(.006, .02, .01), col); } else if (t === 2) { b.shape('oct1', V(x, T + .11, z), V(.012, .016, .03), col); b.shape('box', V(x, T + .12, z - .04), V(.004, .004, .04), col, { rot: E(.5, 0, 0) }); b.shape('box', V(x, T + .09, z), V(.003, .02, .003), col); } else if (t === 3) { b.shape('oct1', V(x, T + .1, z), V(.025, .02, .06), col); b.shape('box', V(x, T + .11, z - .06), V(.04, .006, .012), col); } else { b.shape('oct1', V(x, T + .1, z), V(.018, .022, .03), col, { rot: E(-.4, 0, 0) }); b.shape('oct1', V(x, T + .125, z + .02), V(.012, .012, .012), col); } };
    { const x = .75, z = .85; b.shape('box', V(x, T, z), V(.5, .08, .16), C('#c8b090')); for (let k = 0; k < 6; k++) animal(x - .2 + k * .08, z, k); busy.push({ x, z, r: .26 }); }
    busy.push({ x: RX, z: RZ, r: .3 });
    // las mujeres seris con sus collares y la gente comprando
    for (const [x, z, i] of [[1.1, .6, 0], [1.25, .85, 1]]) { person(b, x, z, 7); b.shape('cone8', V(x, T, z), V(.03, .045, .03), C(['#e84a8a', '#2fa3d9'][i])); for (let k = 0; k < 3; k++) b.shape('cyl12', V(x, T + .04 - k * .006, z + .012), V(.014 + k * .003, .003, .014 + k * .003), C(['#f2c230', '#fbfaf6', '#e8433a'][k])); }
    for (const [x, z, i] of [[.6, 1.15, 2], [.85, 1.2, 4]]) person(b, x, z, i);
    // el árbol de palo fierro y el desierto alrededor
    { const x = .1, z = 1.3; b.shape('trunk', V(x, T, z), V(.02, .12, .02), C('#5a4a3a')); for (let k = 0; k < 5; k++) b.shape('oct1', V(x + (r() - .5) * .14, T + .16 + r() * .05, z + (r() - .5) * .12), V(.08, .04, .07), C(['#7a8a6a', '#6a7a5a'][k % 2])); busy.push({ x, z, r: .14 }); }
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Coyotas (rincón de 3) =====================
  // El horno manda: la panadería de coyotas con su horno grande de ladrillo encendido y la panadera metiendo la
  // charola con las coyotas; las mesas donde se rellenan de piloncillo y se cierran; las charolas de coyotas doradas
  // enfriándose, los paquetes envueltos; la tiendita del frente con su letrero y los clientes.
  function coyotas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14610);
    const W = cunas(T3, lado(T3, TP, () => 'town')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 14610, W.piso);
    const busy = [], CY = ['#e0b070', '#d8a060', '#e8bc80'];
    const coyota = (x, y, z) => b.shape('cyl12', V(x, y, z), V(.026, .008, .026), C(CY[Math.floor(r() * 3)]));
    // el horno grande de ladrillo encendido y la panadera
    const HX = .25, HZ = .55; b.shape('box', V(HX, T, HZ), V(.4, .14, .3), C('#a85a3e')); b.shape('ico2', V(HX, T + .14, HZ), V(.2, .14, .15), C('#b06a4a')); b.shape('box', V(HX, T + .05, HZ + .151), V(.12, .07, .004), C('#2a2420'));
    const gl = b.glow; b.glow = 1; b.shape('box', V(HX, T + .06, HZ + .15), V(.08, .03, .004), C('#e8702a')); b.glow = gl; b.shape('cyl12', V(HX + .15, T + .14, HZ - .08), V(.03, .2, .03), C('#8a4a32')); humo(b, r, HX + .15, T + .36, HZ - .08, 3);
    person(b, HX, HZ + .32, 2); bar(b, V(HX, T + .05, HZ + .3), V(HX, T + .07, HZ + .16), .004, '#a88158'); b.shape('box', V(HX, T + .07, HZ + .17), V(.1, .004, .06), C('#c8c8c0')); for (let k = 0; k < 3; k++) coyota(HX - .03 + k * .03, T + .075, HZ + .17);
    busy.push({ x: HX, z: HZ, r: .26 });
    // la mesa donde se rellenan y las charolas de coyotas enfriándose
    { const x = .85, z = .7; b.shape('box', V(x, T, z), V(.36, .08, .16), C('#a88158')); for (let k = 0; k < 5; k++) { coyota(x - .12 + k * .06, T + .085, z - .03); b.shape('cyl12', V(x - .12 + k * .06, T + .085, z + .04), V(.015, .006, .015), C('#6a3a1a')); } person(b, x, z - .12, 4); busy.push({ x, z, r: .2 }); }
    for (let p = 0; p < 3; p++) { const x = 1.3, z = .9, y = T + .05 + p * .07; b.shape('box', V(x, y, z), V(.18, .006, .14), C('#c8c8c0')); for (let k = 0; k < 6; k++) coyota(x - .05 + (k % 3) * .05, y + .006, z - .03 + Math.floor(k / 3) * .06); }
    for (const sd of [-1, 1]) b.shape('box', V(1.3 + sd * .09, T, .9), V(.01, .22, .14), C('#7a5a3a')); busy.push({ x: 1.3, z: .9, r: .12 });
    // la tiendita del frente con su letrero y los paquetes; los clientes
    { const x = .4, z = 1.5; b.shape('box', V(x, T, z - .08), V(.5, .22, .12), C('#f2e6cc')); b.shape('box', V(x, T + .17, z - .015), V(.3, .05, .004), C('#c8302a')); b.shape('box', V(x, T, z + .02), V(.4, .07, .08), C('#a88158')); for (let k = 0; k < 6; k++) b.shape('box', V(x - .15 + k * .06, T + .08, z + .02), V(.045, .025, .045), C(['#f2e6cc', '#e8dcc0'][k % 2])); busy.push({ x, z, r: .26 }); }
    for (const [x, z, i] of [[.8, 1.4, 1], [.95, 1.25, 3], [.15, 1.85, 5]]) { if (inT3(x, z, .05)) person(b, x, z, i); }
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .05), { at, keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Hot dogs sonorenses (rincón de 3) =====================
  // Los carritos mandan: de noche, los carritos de dogos con su plancha humeante, los dogos envueltos en tocino
  // dorándose, los botes de salsas, la cebolla asada y los chiles; los foquitos encendidos y el letrero luminoso;
  // la gente parada comiendo alrededor, las mesitas de plástico; la calle.
  function hotdogs3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14620);
    const W = cunas(T3, lado(T3, TP, () => 'town')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 14620, W.piso);
    const busy = [];
    strip(b, -.4, .6, 1.9, 1.0, .3, '#5a5a5a', T + .002);
    const carrito = (x, z, a, col) => {
      const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0);
      b.shape('box', V(x, T + .03, z), V(.3, .1, .14), C(col), { rot: R }); b.shape('box', V(x, T + .13, z), V(.32, .01, .16), C('#c8c8c0'), { rot: R });
      b.shape('box', V(x, T + .14, z), V(.2, .006, .1), C('#3a3a3a'), { rot: R }); for (let k = 0; k < 6; k++) b.shape('cyl12', V(x + c * (-.08 + k * .032), T + .148, z - s * (-.08 + k * .032)), V(.008, .05, .008), C(['#a85a2e', '#c8703a'][k % 2]), { rot: E(Math.PI / 2, a, 0) });
      humo(b, r, x, T + .17, z, 2); for (let k = 0; k < 4; k++) b.shape('cyl6', V(x + c * .12 + s * (-.04 + k * .025), T + .14, z - s * .12 + c * (-.04 + k * .025)), V(.01, .04, .01), C(['#c8302a', '#f2c230', '#5aa848', '#fbfaf6'][k]));
      for (const sd of [-1, 1]) b.shape('box', V(x + c * sd * .15, T + .13, z - s * sd * .15), V(.006, .2, .006), C('#d8d0c0')); b.shape('box', V(x, T + .33, z), V(.36, .008, .22), C(['#c8302a', '#2a6ab8', '#f2c230'][Math.floor(r() * 3)]), { rot: R });
      const gl = b.glow; b.glow = 1; for (let k = 0; k < 7; k++) b.shape('oct1', V(x + c * (-.16 + k * .053), T + .325, z - s * (-.16 + k * .053) + .1), V(.008, .008, .008), C('#fff1b8')); b.shape('box', V(x, T + .36, z), V(.2, .05, .006), C('#f2c230'), { rot: R }); b.glow = gl;
      person(b, x - s * .12, z - c * .12, 3);
      for (let k = 0; k < 4; k++) { const u = -.12 + k * .08; person(b, x + c * u + s * .18, z - s * u + c * .18, k + 1); b.shape('box', V(x + c * u + s * .18, T + .045, z - s * u + c * .18 - .012), V(.012, .008, .025), C('#e8c070')); }
      busy.push({ x, z, r: .26 });
    };
    carrito(.2, .35, 0, '#fbfaf6'); carrito(1.0, .6, -.4, '#e8e4da'); carrito(.35, 1.35, .3, '#fbfaf6');
    for (const [x, z] of [[.75, 1.05], [-.05, .85], [1.15, 1.25]]) { if (!inT3(x, z, .08) || hits(busy, x, z, -.05)) continue; b.shape('cyl12', V(x, T, z), V(.04, .05, .04), C('#e8433a')); for (const sd of [-1, 1]) person(b, x + sd * .06, z, Math.floor(r() * 6)); busy.push({ x, z, r: .1 }); }
    gente(b, r, 6, () => { const x = -.2 + r() * 1.6, z = .3 + r() * 1.4; return hits(busy, x, z, -.02) || !inT3(x, z, .15) ? null : [x, z]; });
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .06), { at, keep: .45 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Trigo del Valle del Yaqui (rincón de 3) =====================
  // Las franjas de trigo mandan: los cuadros de trigo dorado parejo, unos ya cosechados con sus pacas redondas, otros
  // todavía en pie meciéndose; el canal de riego de concreto que corre recto con su compuerta; la trilladora verde
  // cosechando con su nube de paja y el tráiler recibiendo el grano; los silos.
  function trigo3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14630);
    const W = cunas(T3, lado(T3, CAMPO, () => 'field')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(CAMPO)), 14630, W.piso);
    const busy = [];
    // el canal de riego de concreto recto con su compuerta
    strip(b, -.5, .95, 2.0, .95, .1, '#b8b4aa', T + .004); strip(b, -.5, .95, 2.0, .95, .06, '#5a9aa8', T + .008); b.shape('box', V(.6, T, .95), V(.04, .08, .14), C('#8a8478'));
    busyLine(busy, -.5, .95, 2.0, .95, .08);
    // la trilladora verde cosechando con su nube de paja y el tráiler recibiendo el grano
    { const x = .6, z = .55, a = 1.57; b.shape('box', V(x, T + .05, z), V(.14, .1, .2), C('#3a8a3a'), { rot: E(0, a, 0) }); b.shape('box', V(x + .03, T + .15, z), V(.08, .07, .07), C('#c8dce4'), { rot: E(0, a, 0) }); b.shape('box', V(x + .15, T + .02, z), V(.3, .04, .06), C('#e8c030'), { rot: E(0, a, 0) }); for (const sd of [-1, 1]) b.shape('cyl12', V(x, T + .04, z + sd * .07), V(.045, .015, .045), C('#2a2a2a'), { rot: E(Math.PI / 2, 0, 0) }); for (let k = 0; k < 3; k++) b.shape('oct1', V(x - .12 - k * .05, T + .06 + k * .02, z), V(.04 + k * .02, .025, .04 + k * .015), C('#e8d8a0')); bar(b, V(x - .05, T + .16, z), V(x - .1, T + .2, z - .2), .01, '#3a8a3a'); busy.push({ x, z, r: .2 }); }
    { const x = .55, z = .25; b.shape('box', V(x, T + .05, z), V(.3, .1, .12), C('#5a6a7a')); b.shape('box', V(x, T + .1, z), V(.28, .01, .1), C('#d8b860')); b.shape('box', V(x + .2, T + .05, z), V(.1, .1, .11), C('#c8302a')); busy.push({ x, z, r: .2 }); }
    // los silos
    for (let k = 0; k < 2; k++) { const x = 1.35 + k * .16, z = .55; b.shape('cyl12', V(x, T, z), V(.07, .4, .07), C('#c8ccd0')); b.shape('cone8', V(x, T + .4, z), V(.075, .06, .075), C('#a8aeb4')); busy.push({ x, z, r: .08 }); }
    // los cuadros de trigo: en pie meciéndose o ya cosechados con sus pacas
    for (const [x, z] of puntos3(.1, r)) { if (hits(busy, x, z, .02) || !inT3(x, z, .03)) continue; const cuadro = (Math.floor(x / .5) + Math.floor(z / .5)) % 2; if (z > .95 && cuadro) { b.shape('box', V(x, T + .002, z), V(.1, .004, .09), C('#d8c48a')); if (r() < .12) b.shape('cyl12', V(x, T + .03, z), V(.03, .05, .03), C('#e8d090'), { rot: E(0, 0, Math.PI / 2) }); } else b.shape('cone4', V(x, T, z), V(.03, .09 + r() * .02, .03), C(['#e8c860', '#d8b850', '#f0d070'][Math.floor(r() * 3)]), { sway: 1 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Uva de mesa (rincón de 3) =====================
  // El emparrado manda: el techo alto de parras sobre sus postes y alambres, verde y tupido, con los racimos de uva
  // colgando por debajo, verdes y moradas; los cortadores debajo, a la sombra, llenando las cajas; las cajas apiladas
  // en las tarimas, el montacargas y el tráiler refrigerado.
  function uvas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14640);
    const W = cunas(T3, lado(T3, CAMPO, () => 'field')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(CAMPO)), 14640, W.piso);
    const busy = [];
    // el emparrado alto: postes, techo verde de parras y racimos colgando
    const EH = .24;
    for (const [x, z] of puntos3(.24, r)) { if (!inT3(x, z, .1) || (x > 1.0 && z < .7)) continue; b.shape('box', V(x, T, z), V(.012, EH, .012), C('#8a7a5a')); b.shape('box', V(x, T + EH, z), V(.25, .03, .22), C(['#4f8a3a', '#5a9442', '#46803a'][Math.floor(r() * 3)])); for (let k = 0; k < 2; k++) b.shape('cone4', V(x + (r() - .5) * .18, T + EH - .05, z + (r() - .5) * .16), V(.02, .05, .02), C(r() < .5 ? '#8ab050' : '#6a2a5a'), { rot: E(Math.PI, 0, 0) }); busy.push({ x, z, r: .02 }); }
    // los cortadores debajo, a la sombra, llenando las cajas
    for (const [x, z, i] of [[.2, .5, 1], [.5, .9, 3], [.15, 1.3, 4], [.6, 1.5, 2]]) { if (!inT3(x, z, .08)) continue; person(b, x, z, i); b.shape('box', V(x + .06, T, z), V(.06, .04, .05), C('#c8945a')); b.shape('box', V(x + .06, T + .041, z), V(.05, .004, .04), C('#8ab050')); }
    // las cajas apiladas en las tarimas, el montacargas y el tráiler refrigerado
    { const x = 1.35, z = .35; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) b.shape('box', V(x - .1 + i * .07, T + .01 + j * .045, z), V(.06, .042, .05), C(j % 2 ? '#d8a868' : '#c8945a')); b.shape('box', V(x, T, z), V(.24, .01, .1), C('#a88158')); busy.push({ x, z, r: .15 }); }
    { const x = 1.1, z = .55; b.shape('box', V(x, T + .03, z), V(.08, .06, .1), C('#f2c230')); b.shape('box', V(x, T + .02, z + .08), V(.006, .14, .006), C('#3a3a3a')); person(b, x, z - .02, 4, .04); busy.push({ x, z, r: .08 }); }
    { const x = 1.7, z = .8, a = -.5; b.shape('box', V(x, T + .05, z), V(.16, .16, .5), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.sin(a) * .3, T + .05, z + Math.cos(a) * .3), V(.15, .13, .12), C('#2a6ab8'), { rot: E(0, a, 0) }); busy.push({ x, z, r: .26 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Danza del venado (rincón de 3) =====================
  // El venado manda: el danzante yaqui con la cabeza de venado amarrada a la frente sobre su paliacate blanco, el
  // torso desnudo, las sonajas en las manos y los capullos de mariposa en las piernas, bailando en el patio de
  // tierra; bajo la enramada, los músicos del venado con el tambor de agua, el raspador y la flauta de carrizo; los
  // pascolas con sus máscaras; la gente del pueblo mirando; el desierto.
  function venado3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(14650);
    const W = cunas(T3, lado(T3, DESIERTO, () => 'desert')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(DESIERTO)), 14650, W.piso);
    const busy = [];
    b.shape('cyl12', V(.5, T + .002, .95), V(.6, .008, .5), C('#c8b08a'));
    // el danzante del venado: la cabeza de venado con sus astas, el paliacate, las sonajas y los capullos en las piernas
    const DX = .5, DZ = 1.0; person(b, DX, DZ, 7, .01); b.shape('box', V(DX, T + .02, DZ), V(.032, .022, .02), C('#fbfaf6'));
    b.shape('box', V(DX, T + .072, DZ), V(.024, .008, .024), C('#fbfaf6')); b.shape('box', V(DX, T + .085, DZ + .008), V(.018, .022, .03), C('#a87a4a'), { rot: E(.4, 0, 0) }); b.shape('box', V(DX, T + .08, DZ + .03), V(.01, .01, .016), C('#3a2a22'));
    for (const sd of [-1, 1]) { bar(b, V(DX + sd * .008, T + .095, DZ), V(DX + sd * .04, T + .14, DZ - .01), .003, '#c8b090'); bar(b, V(DX + sd * .025, T + .12, DZ), V(DX + sd * .045, T + .13, DZ + .015), .002, '#c8b090'); b.shape('ico0', V(DX + sd * .035, T + .04, DZ + .01), V(.01, .01, .01), C('#a8805a')); for (let k = 0; k < 3; k++) b.shape('oct1', V(DX + sd * .01, T + .005 + k * .008, DZ), V(.006, .004, .006), C('#e8dcc0')); }
    busy.push({ x: DX, z: DZ, r: .12 });
    // los pascolas con sus máscaras
    for (const [x, z] of [[.25, .85], [.75, .8]]) { person(b, x, z, 7); b.shape('box', V(x, T + .055, z + .012), V(.02, .022, .006), C('#2a2a2a')); b.shape('box', V(x, T + .06, z + .016), V(.012, .004, .002), C('#fbfaf6')); b.shape('box', V(x, T + .02, z), V(.032, .015, .022), C('#fbfaf6')); }
    // la enramada con los músicos: el tambor de agua, el raspador y la flauta
    const EX = .45, EZ = .35; for (const [dx, dz] of [[-.25, -.12], [.25, -.12], [-.25, .12], [.25, .12]]) b.shape('cyl6', V(EX + dx, T, EZ + dz), V(.012, .2, .012), C('#7a5a3a'));
    b.shape('box', V(EX, T + .2, EZ), V(.6, .025, .32), C('#a8946a')); for (let k = 0; k < 8; k++) b.shape('box', V(EX - .25 + k * .07, T + .215, EZ), V(.02, .012, .34), C('#8a7a50'));
    for (let k = 0; k < 4; k++) { const x = EX - .18 + k * .12; person(b, x, EZ, k + 1, -.02); }
    b.shape('cyl12', V(EX - .18, T, EZ + .06), V(.035, .02, .035), C('#c8a060')); b.shape('ico1', V(EX - .18, T + .02, EZ + .06), V(.03, .01, .03), C('#a8805a'));
    b.shape('box', V(EX - .06, T + .03, EZ + .06), V(.006, .006, .07), C('#8a6a48')); bar(b, V(EX + .06, T + .05, EZ + .02), V(EX + .1, T + .04, EZ + .07), .003, '#c8b080');
    busy.push({ x: EX, z: EZ, r: .32 });
    // la gente del pueblo mirando y el desierto
    for (let k = 0; k < 9; k++) { const a = Math.PI * (.15 + k * .09), x = .5 + Math.cos(a) * .55, z = .95 + Math.sin(a) * .5; if (inT3(x, z, .05)) person(b, x, z, k); }
    orilla3(b, r, busy, (x, z) => Math.hypot(x - .5, z - .95) > .65 && !hits(busy, x, z, .05), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  return {
    son_pinacate7: { name: 'El Pinacate · 7', cells: FLOWER7, make: pinacate7 },
    son_altar7: { name: 'Gran Desierto de Altar · 7', cells: FLOWER7, make: altar7 },
    son_sancarlos7: { name: 'San Carlos · 7', cells: FLOWER7, make: sancarlos7 },
    son_kino7: { name: 'Bahía de Kino · 7', cells: FLOWER7, make: kino7 },
    son_alamos7: { name: 'Álamos · 7', cells: FLOWER7, make: alamos7 },
    son_catedral7: { name: 'Catedral de Hermosillo · 7', cells: FLOWER7, make: catedral7 },
    son_campana7: { name: 'Cerro de la Campana · 7', cells: FLOWER7, make: campana7 },
    son_penasco7: { name: 'Puerto Peñasco · 7', cells: FLOWER7, make: penasco7 },
    son_nacapule7: { name: 'Cañón del Nacapule · 7', cells: FLOWER7, make: nacapule7 },
    son_caborca7: { name: 'Misión de Caborca · 7', cells: FLOWER7, make: caborca7 },
    son_magdalena7: { name: 'Magdalena de Kino · 7', cells: FLOWER7, make: magdalena7 },
    son_guaymas7: { name: 'Guaymas · 7', cells: FLOWER7, make: guaymas7 },
    son_sahuaros7: { name: 'Bosque de sahuaros · 7', cells: FLOWER7, make: sahuaros7 },
    son_algodones7: { name: 'Dunas de Los Algodones · 7', cells: FLOWER7, make: algodones7 },
    son_arizpe7: { name: 'Arizpe · 7', cells: FLOWER7, make: arizpe7 },
    son_palofierro3: { name: 'Tallas de palo fierro · 3', cells: T3, make: palofierro3 },
    son_coyotas3: { name: 'Coyotas · 3', cells: T3, make: coyotas3 },
    son_hotdogs3: { name: 'Hot dogs sonorenses · 3', cells: T3, make: hotdogs3 },
    son_trigo3: { name: 'Trigo del Valle del Yaqui · 3', cells: T3, make: trigo3 },
    son_uvas3: { name: 'Uva de mesa · 3', cells: T3, make: uvas3 },
    son_venado3: { name: 'Danza del venado · 3', cells: T3, make: venado3 },
  };
}
