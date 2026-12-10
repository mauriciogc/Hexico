// Un solo archivo por estado (1 dic): aquí están todas las joyas y rincones de Oaxaca, hechos a mano (joyas de
// 7, rincones de 3). El monumento manda, con espacio abierto y gente; las orillas van SUELTAS (nunca un cordón de
// casas); en la costa el agua y la arena van por cuñas (cunas/conMar). Herramientas comunes en mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, house, palm, palapa, boat, foam, bigLeaf, papelPicado, mangrove, turtle, cow } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste
const SIDE = (...t) => k => t[k];
const TOWN = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const HILL = SIDE('grass', 'forest', 'grass', 'forest', 'grass', 'grass');
const COAST = SIDE('beach', 'beach', 'beach', 'beach', 'grass', 'beach');
const VERDE = '#a8b088', VERDE2 = '#98a078', VERDE3 = '#b8c098'; // cantera verde de Oaxaca
const PIEDRA = ['#c8bca0', '#bcb094', '#d0c4a8', '#b4a88c']; // piedra de las zonas arqueológicas
const COLOR = ['#e8433a', '#2f6fb0', '#f2c230', '#2f8a5a', '#e84a8a', '#f07a3a', '#9b59b6'];
const CASAS = ['#f2c8a0', '#e8a0a0', '#a6c9d8', '#f6e0a8', '#c8d89a', '#f4ead8', '#e8b48a'];

export function oaxPiezas(K) {
  const { T, mesh, floorBlend, person, jacaranda, parkTree, strip } = K;
  const { inF, hits, byMid, outerOf, grove, busyLine, laurel, globero, humo, seg, stall, iglesia, bed, arcos, T3, inT3, out3,
    fill3, rows3, gente, organo, mezquite, maguey, retablo, atrio, cerro, kiosko, fuente, banca, cunas, conMar,
    puntos, puntos3, espuma, sombrilla, YW, YB } = manoKit(K);

  // ---------- reusables de Oaxaca ----------
  // orilla suelta: árboles, agaves y alguna casita de color, con huecos
  const orilla = (b, r, busy, test, { keep = .32, casas = .18, y = T, m = .05 } = {}) => grove(b, r, busy, { step: .3, keep, m, test, plant: (x, z) => {
    const t = r(), yy = typeof y === 'function' ? y(x, z) : y;
    if (t < casas) house(b, x, yy, z, .18, .14, .12, CASAS[Math.floor(r() * CASAS.length)], Math.atan2(-x, -z), r, r() < .5 ? 'gable' : false);
    else if (t < casas + .3) jacaranda(b, x, z, 1 + r() * .2, r);
    else if (t < casas + .45) agave(b, x, yy, z, 1.4, r);
    else tree(b, x, yy, z, 1.8 + r() * .4, r, '#5f8a48');
    busy.push({ x, z, r: .1 });
  } });
  // basamento escalonado de piedra con su escalinata al frente (rot: hacia dónde mira la escalinata)
  function basamento(b, x, z, w, d, n, dh, { rot = 0, y = T, col = PIEDRA, top = true } = {}) {
    const c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i < n; i++) { const k = 1 - i * .16; b.shape('box', V(x, y + i * dh, z), V(w * k, dh, d * k), C(col[i % col.length]), { rot: E(0, rot, 0) }); }
    const H = n * dh, sw = Math.min(w, d) * .3, L = d * .5;
    b.shape('box', V(x + s * (d * .42), y, z + c * (d * .42)), V(sw, H * .98, L), C(col[2 % col.length]), { rot: E(-Math.atan2(H, L) * .9, rot, 0) });
    if (top) b.shape('box', V(x, y + H, z), V(w * .4, dh * 1.6, d * .35), C(col[1]), { rot: E(0, rot, 0) });
    return y + H;
  }
  // greca de piedra: franja de escalones en zigzag sobre un muro (de (x0, z0) a (x1, z1), a la altura y)
  function greca(b, x0, z0, x1, z1, y, fx, fz, h = .05, col = '#e8dcc4') {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(L / .035), rot = Math.atan2(fx, fz);
    for (let i = 0; i < n; i++) { const f = (i + .5) / n, k = i % 6, dy = (k < 3 ? k : 6 - k) * h / 3; b.shape('box', V(x0 + (x1 - x0) * f + fx * .003, y + dy, z0 + (z1 - z0) * f + fz * .003), V(.03, h / 3, .006), C(col), { rot: E(0, rot, 0) }); }
  }

  // ===================== Monte Albán =====================
  // La gran plaza manda: la explanada larga en la cima aplanada del cerro, cerrada al norte por la plataforma con
  // su escalinata ancha y al sur por la plataforma sur; en medio, los edificios del centro y el observatorio en
  // forma de punta de flecha; a los lados, las filas de basamentos escalonados y el juego de pelota; los
  // visitantes cruzando la plaza; el cerro con encinos y la orilla suelta.
  function montealban7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8800);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => HILL(k)), 8800, byMid((x, z) => Math.abs(x) < 1.3 && Math.abs(z) < 2.0 ? 'grass' : 'forest'));
    const busy = [];
    const Y = T + .12;
    // la meseta aplanada
    b.shape('box', V(0, T - .02, 0), V(2.5, .14, 3.9), C('#b8a888')); b.shape('box', V(0, Y - .002, 0), V(2.4, .012, 3.8), C('#a8b878'));
    // la plataforma norte (atrás) y la sur (adelante)
    basamento(b, 0, -1.65, 1.8, .45, 3, .1, { rot: 0, y: Y }); for (let i = 0; i < 6; i++) b.shape('cyl12', V(-.5 + i * .2, Y + .3, -1.65), V(.025, .1, .025), C('#c8bca0'));
    basamento(b, 0, 1.6, 1.1, .5, 4, .1, { rot: Math.PI, y: Y });
    // los del centro y el observatorio (punta de flecha)
    basamento(b, 0, -.25, .5, .35, 3, .09, { rot: 0, y: Y }); basamento(b, -.35, -.25, .25, .3, 2, .08, { rot: 0, y: Y, top: false }); basamento(b, .35, -.25, .25, .3, 2, .08, { rot: 0, y: Y, top: false });
    b.shape('prism3', V(0, Y, .75), V(.28, .22, .28), C(PIEDRA[2]), { rot: E(0, Math.PI / 6 + Math.PI, 0) }); b.shape('box', V(0, Y, .55), V(.22, .22, .2), C(PIEDRA[0]));
    // las filas de los lados
    for (const z of [-1.0, -.3, .4]) basamento(b, 1.0, z, .38, .4, 3, .08, { rot: -Math.PI / 2, y: Y });
    for (const z of [-.8, .5]) basamento(b, -1.0, z, .42, .55, 3, .09, { rot: Math.PI / 2, y: Y });
    // el juego de pelota (al noreste)
    const px = .95, pz = -1.65;
    for (const s of [-1, 1]) b.shape('box', V(px + s * .14, Y, pz), V(.1, .1, .45), C(PIEDRA[1]), { rot: E(0, 0, s * .2) });
    b.shape('box', V(px, Y, pz), V(.16, .006, .45), C('#d8ccb0'));
    busy.push({ x: 0, z: 0, r: 2.0 }); busyLine(busy, 0, -1.9, 0, 1.9, 1.2);
    // los visitantes
    gente(b, r, 26, () => { const x = -.8 + r() * 1.6, z = -1.35 + r() * 2.7; return Math.abs(x) < .3 && z > -.5 && z < .95 ? null : [x, z, Y - T]; });
    for (let i = 0; i < 6; i++) person(b, -.3 + i * .12, -1.42, i, Y - T + .3);
    // el cerro alrededor: encinos sueltos y las laderas
    grove(b, r, [], { step: .26, keep: .5, test: (x, z) => Math.abs(x) > 1.3 || Math.abs(z) > 1.95, plant: (x, z) => { if (r() < .7) tree(b, x, T, z, 1.8 + r() * .4, r, '#6f8a48'); else agave(b, x, T, z, 1.4, r); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Hierve el Agua =====================
  // Las cascadas petrificadas mandan: la pared del cerro al frente cubierta por los chorros blancos de piedra
  // (como agua congelada, con sus gotas y pliegues); arriba, en el borde, las pozas naturales turquesa con sus
  // bordes de toba y los bañistas; los manantiales que las llenan, la gente asomada al mirador, los puestos y el
  // monte de encinos detrás.
  function hierve7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8810);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => HILL(k)), 8810, 'grass');
    const busy = [];
    const borde = x => .35 + Math.sin(x * 1.3) * .2, H = .7; // la orilla del acantilado (z) y su alto
    // la meseta: atrás alta, termina en el acantilado
    for (let x = -2.5; x < 2.6; x += .24) for (let z = -2.6; z < 2.6; z += .24) {
      const px = x + (r() - .5) * .04, pz = z + (r() - .5) * .04; if (!inF(px, pz, .03) || pz > borde(px)) continue;
      b.shape('box', V(px, T - .02, pz), V(.25, H + .02, .25), C(['#b8a888', '#ab9a7c', '#c0b090'][Math.floor(r() * 3)]));
      b.shape('box', V(px, T + H, pz), V(.24, .015, .24), C(['#9aa868', '#a4b070'][Math.floor(r() * 2)]));
    }
    // la cascada petrificada: chorros blancos colgando del borde, con pliegues y gotas
    for (let x = -1.9; x < 1.95; x += .07) {
      const z = borde(x) + .06, w = Math.abs(x - .2) < .9 ? 1 : .6; if (!inF(x, z, .05) || r() < .1) continue;
      const len = H * (w * (.75 + r() * .3));
      b.shape('box', V(x, T + H - len, z), V(.075, len, .05 + r() * .04), C(['#f4f0e6', '#ece6d8', '#f8f4ec', '#e2dccc'][Math.floor(r() * 4)]));
      if (r() < .5) b.shape('cone4', V(x, T + H - len - .04, z + .01), V(.03, .06, .02), C('#ece6d8'), { rot: E(Math.PI, 0, 0) });
    }
    // las pozas en el borde de arriba
    for (const [x, z, rad] of [[-.6, -.05, .35], [.15, .05, .3], [.85, -.25, .32], [-.15, -.6, .28]]) {
      b.shape('cyl12', V(x, T + H - .02, z), V(rad, .05, rad * .7), C('#e8e2d0')); b.shape('cyl12', V(x, T + H, z), V(rad - .05, .035, (rad - .05) * .7), C('#5ac8c8'));
      for (let i = 0; i < 3; i++) person(b, x + (r() - .5) * rad, z + (r() - .5) * rad * .5, i, H - .03);
      busy.push({ x, z, r: rad + .05 });
    }
    // el mirador y los puestos
    for (let i = 0; i < 8; i++) person(b, -1.4 + i * .1, -.2 + (i % 2) * .06, i, H);
    for (let i = 0; i < 3; i++) { const x = 1.2 + i * .25, z = -1.1, y = T + H + .015; b.shape('box', V(x, y, z), V(.1, .05, .07), C('#a0703f')); b.shape('box', V(x, y + .1, z), V(.13, .01, .1), C(COLOR[i])); for (const s of [-1, 1]) b.shape('box', V(x + s * .05, y, z - .03), V(.006, .1, .006), C('#d8d0c0')); person(b, x, z + .1, i, H + .015); }
    // abajo, el pie de la cascada con su ladera verde y gente mirando para arriba
    gente(b, r, 8, () => { const x = -1.4 + r() * 2.8, z = borde(x) + .5 + r() * .8; return inF(x, z, .1) ? [x, z] : null; });
    // el monte de encinos arriba y la orilla de abajo
    grove(b, r, busy, { step: .26, keep: .45, test: (x, z) => z < borde(x) - .3 && (Math.abs(x) > 1.2 || z < -.95), plant: (x, z) => { tree(b, x, T + H, z, 1.7 + r() * .4, r, '#6f8a48'); busy.push({ x, z, r: .08 }); } });
    orilla(b, r, busy, (x, z) => z > borde(x) + .5, { casas: .05 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Árbol del Tule =====================
  // El árbol manda: el ahuehuete gigantesco, de tronco anchísimo hecho de troncos retorcidos y la copa enorme y
  // oscura que cubre media pieza, con su reja alrededor; al lado, el templo blanco de Santa María del Tule con sus
  // molduras de colores; el jardín con la gente y los fotógrafos.
  function tule7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8820);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 8820, byMid(() => 'grass'));
    const busy = [];
    const AX = -.35, AZ = -.15;
    // el tronco: varios troncos retorcidos que se juntan
    const o = b.role; b.role = 2.5;
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, d = .28; b.shape('trunk', V(AX + Math.cos(a) * d, T, AZ + Math.sin(a) * d), V(.18, .7, .18), C(['#6a4e38', '#5e4430', '#74563e'][i % 3]), { rot: E(Math.sin(a) * .12, a, -Math.cos(a) * .12) }); }
    b.shape('trunk', V(AX, T, AZ), V(.35, .8, .35), C('#5e4430'));
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .3; b.shape('trunk', V(AX + Math.cos(a) * .3, T + .65, AZ + Math.sin(a) * .3), V(.07, .5, .07), C('#5e4430'), { rot: E(Math.sin(a) * .8, 0, -Math.cos(a) * .8) }); }
    // la copa: bultos oscuros enormes
    for (let i = 0; i < 16; i++) { const a = r() * 6.283, d = r() * 1.05, y = T + 1.05 + r() * .45 - d * .25; b.shape('oct1', V(AX + Math.cos(a) * d, y, AZ + Math.sin(a) * d * .9), V(.42 + r() * .15, .26 + r() * .08, .42 + r() * .15), C(['#3a6a3e', '#40723f', '#356238', '#477a44'][i % 4]), { sway: .25 }); }
    b.role = o;
    // la reja y el pasto
    for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; b.shape('box', V(AX + Math.cos(a) * .62, T, AZ + Math.sin(a) * .55), V(.008, .1, .008), C('#2a2a2a')); }
    for (let i = 0; i < 4; i++) bar(b, V(AX + Math.cos(i * 1.57) * .62, T + .09, AZ + Math.sin(i * 1.57) * .55), V(AX + Math.cos(i * 1.57 + 1.57) * .62, T + .09, AZ + Math.sin(i * 1.57 + 1.57) * .55), .003, '#2a2a2a');
    busy.push({ x: AX, z: AZ, r: .75 });
    // el templo de Santa María del Tule
    const TX = 1.35, TZ = -.75;
    iglesia(b, TX, TZ, { w: .36, l: .7, h: .32, th: .7, towers: 2, tw: .12, col: '#fbf8f0', front: '#fbf8f0', trim: '#e8433a', dome: '#e8c060', tiles: ['#2f6fb0', '#e8433a', '#f2c230'], roof: '#f2ece0', r });
    for (let i = 0; i < 8; i++) b.shape('box', V(TX - .2 + i * .057, T + .33, TZ + .37), V(.03, .03, .006), C(['#2f6fb0', '#e8433a', '#f2c230'][i % 3]));
    busy.push({ x: TX, z: TZ, r: .5 });
    // el jardín y la gente
    b.shape('box', V(.3, T - .002, 1.1), V(2.2, .012, .8), C('#e4d8c4'));
    for (const [x, z] of [[-1.0, 1.1], [.3, 1.35], [1.4, 1.0]]) { bed(b, x, z, .38, .24); for (let k = 0; k < 5; k++) b.shape('oct1', V(x - .12 + k * .06, T + .035, z), V(.022, .015, .022), C(COLOR[k])); busy.push({ x, z, r: .22 }); }
    for (let i = 0; i < 6; i++) banca(b, -1.2 + i * .45, .65, 0);
    gente(b, r, 22, () => { const a = r() * 6.283, d = .7 + r() * .7, x = AX + Math.cos(a) * d, z = AZ + Math.sin(a) * d; return hits(busy, x, z) || !inF(x, z, .05) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.hypot(x - AX, z - AZ) > 1.6, { casas: .25 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Santo Domingo de Guzmán =====================
  // El templo manda: Santo Domingo de cantera verde, con sus dos torres y la fachada-retablo, sobre el gran atrio
  // con las hileras de agaves; detrás, el jardín etnobotánico con sus filas de órganos altísimos; el andador con
  // la gente, globeros y vendedoras.
  function santodomingo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8830);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 8830, 'town');
    const busy = [];
    const MX = 0, MZ = -.95, W = .66, L = 1.3, H = .55;
    iglesia(b, MX, MZ, { w: W, l: L, h: H, th: 1.25, tw: .24, towers: 2, col: VERDE, front: VERDE2, trim: VERDE3, dome: '#c8c098', roof: '#c8c8a8', r });
    retablo(b, r, MX, MZ, { w: W, l: L, h: H, relief: VERDE3, leaf: '#7a8a5a', accent: '#d8d8b8', saint: '#e8e8d8' });
    busy.push({ x: MX, z: MZ, r: .85 });
    // el atrio con hileras de agaves
    b.shape('box', V(0, T - .004, .55), V(2.2, .014, 1.5), C('#d8d0b8'));
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const x = -1.0 + i * .4, z = .05 + j * .38; if (Math.abs(x) < .3) continue; b.shape('box', V(x, T, z), V(.24, .025, .2), C('#a89a80')); agave(b, x, T + .02, z, 1.8, r); busy.push({ x, z, r: .14 }); }
    gente(b, r, 22, () => { const x = -1 + r() * 2, z = -.15 + r() * 1.4; return hits(busy, x, z) ? null : [x, z]; });
    globero(b, r, .45, 1.1); globero(b, r, -.6, .3);
    // el jardín etnobotánico detrás y a un lado: órganos en filas
    for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) { const x = 1.15 + j * .25, z = -1.8 + i * .26; if (!inF(x, z, .15)) continue; organo(b, r, x, z, 2.2); busy.push({ x, z, r: .08 }); }
    for (let i = 0; i < 5; i++) { const x = -1.35 - (i % 2) * .2, z = -1.6 + i * .3; if (inF(x, z, .15)) organo(b, r, x, z, 2.0); }
    orilla(b, r, busy, (x, z) => z > 1.35 || Math.abs(x) > 1.6, { casas: .3 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Mitla =====================
  // Las grecas mandan: el palacio de las columnas, edificios largos y bajos cuyos muros están cubiertos de grecas
  // de piedra en franjas, alrededor de sus patios; sobre la ruina vecina, el templo colonial de San Pablo con sus
  // cúpulas rojas; los visitantes en los patios; la milpa en la orilla.
  function mitla7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8840);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('field', 'field', 'grass', 'field', 'town', 'field')(k)), 8840, byMid((x, z) => Math.hypot(x, z) < 1.7 ? 'grass' : 'field'));
    const busy = [];
    const P = '#c8b498', P2 = '#b8a488';
    // un edificio con grecas: cuerpo largo, plataforma y tres franjas de grecas en el frente
    const palacio = (x, z, w, d, rot) => {
      const fx = Math.sin(rot), fz = Math.cos(rot), ux = Math.cos(rot), uz = -Math.sin(rot);
      b.shape('box', V(x, T, z), V(w + .1, .08, d + .1), C(P2), { rot: E(0, rot, 0) });
      b.shape('box', V(x, T + .08, z), V(w, .26, d), C(P), { rot: E(0, rot, 0) });
      b.shape('box', V(x, T + .34, z), V(w + .02, .025, d + .02), C(P2), { rot: E(0, rot, 0) });
      for (let k = 0; k < 3; k++) greca(b, x - ux * w * .46 + fx * d / 2, z - uz * w * .46 + fz * d / 2, x + ux * w * .46 + fx * d / 2, z + uz * w * .46 + fz * d / 2, T + .12 + k * .07, fx, fz, .05, '#ece0c8');
      b.shape('box', V(x + fx * (d / 2 + .003), T + .08, z + fz * (d / 2 + .003)), V(.1, .14, .006), C('#3a2a1e'), { rot: E(0, rot, 0) });
      busy.push({ x, z, r: Math.max(w, d) * .55 });
    };
    // el patio de las columnas: cuatro edificios alrededor de un patio
    const PX = -.3, PZ = .2;
    palacio(PX, PZ - .7, 1.3, .32, 0); palacio(PX - .75, PZ, .32, 1.0, 0); palacio(PX + .75, PZ, .32, 1.0, 0);
    palacio(PX, PZ + .72, 1.0, .25, Math.PI);
    for (let i = 0; i < 6; i++) b.shape('cyl12', V(PX - .4 + i * .16, T + .08, PZ - .7), V(.03, .28, .03), C(P2));
    b.shape('box', V(PX, T - .002, PZ), V(1.1, .012, 1.1), C('#d8ccb0'));
    gente(b, r, 12, () => [PX - .45 + r() * .9, PZ - .4 + r() * .9]);
    // el templo de San Pablo con sus cúpulas rojas, al lado
    const TX = 1.25, TZ = -.85;
    b.shape('box', V(TX, T, TZ), V(.75, .12, .65), C(P2));
    iglesia(b, TX, TZ, { w: .34, l: .6, h: .3, y: T + .12, th: .6, towers: 1, tw: .12, col: '#f2e8d8', front: '#ecdcc0', trim: '#c8a878', dome: '#c8432e', r });
    for (let i = 0; i < 2; i++) b.shape('ico2', V(TX, T + .45, TZ - .05 - i * .18), V(.08, .08, .08), C('#c8432e'));
    busy.push({ x: TX, z: TZ, r: .45 });
    gente(b, r, 8, () => { const x = .6 + r() * 1.0, z = .2 + r() * 1.0; return hits(busy, x, z) || !inF(x, z, .1) ? null : [x, z]; });
    // la milpa en la orilla de campo
    for (let x = -2.4; x < 2.5; x += .13) for (let z = -2.5; z < 2.5; z += .15) { if (!inF(x, z, .08) || Math.hypot(x, z) < 1.8 || hits(busy, x, z) || r() < .35) continue; b.shape('box', V(x, T, z), V(.03, .12 + r() * .06, .03), C(r() < .5 ? '#6f9a3e' : '#7fa84a'), { sway: .6 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== La Guelaguetza =====================
  // El auditorio manda: el graderío en semicírculo cavado en el cerro del Fortín, lleno de gente de colores, con
  // la cubierta blanca de lona tensada; abajo, el escenario redondo donde las mujeres de huipil rojo bailan la flor
  // de piña en círculo con la piña al hombro, y la banda a un lado; los pinos del cerro detrás.
  function guelaguetza7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8850);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 8850, byMid((x, z) => z < .4 ? 'grass' : 'town'));
    const busy = [];
    const SX = 0, SZ = .75;
    // el graderío: anillos que suben hacia atrás, con gente
    for (let k = 0; k < 8; k++) {
      const rad = .62 + k * .19, y = .04 + k * .07;
      for (let i = 0; i < 22; i++) {
        const a = Math.PI + .2 + i / 21 * (Math.PI - .4), x = SX + Math.cos(a) * rad, z = SZ + Math.sin(a) * rad;
        if (!inF(x, z, .06)) continue;
        b.shape('box', V(x, T - .02, z), V(.19, y + .02, .13), C(k % 2 ? '#e0d8c8' : '#d8d0bc'), { rot: E(0, -a + Math.PI / 2, 0) });
        if (r() < .8) person(b, x, z, Math.floor(r() * 6), y);
      }
    }
    // la cubierta de lona: velas blancas en punta
    for (let i = 0; i < 7; i++) { const a = Math.PI + .35 + i / 6 * (Math.PI - .7), x = SX + Math.cos(a) * 1.45, z = SZ + Math.sin(a) * 1.45; b.shape('box', V(x, T + .3, z), V(.02, .55, .02), C('#d8d8d8')); b.shape('cone4', V(x + Math.cos(a) * -.2, T + .82, z + Math.sin(a) * -.2), V(.26, .1, .18), C('#fbfaf6'), { rot: E(0, -a, 0) }); }
    busy.push({ x: SX, z: SZ - .6, r: 1.5 });
    // el escenario y la flor de piña
    b.shape('cyl12', V(SX, T, SZ), V(.52, .05, .44), C('#c89868')); b.shape('cyl12', V(SX, T + .05, SZ), V(.5, .004, .42), C('#d8a878'));
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, x = SX + Math.cos(a) * .3, z = SZ + Math.sin(a) * .25; b.shape('cone8', V(x, T + .055, z), V(.022, .06, .022), C('#c8352e')); b.shape('box', V(x, T + .095, z), V(.03, .02, .02), C(['#f2c230', '#2f8a5a', '#e84a8a'][i % 3])); b.shape('oct1', V(x, T + .125, z), V(.012, .013, .012), C('#a8704a')); b.shape('oct1', V(x + .02, T + .14, z), V(.012, .018, .012), C('#e8b040')); }
    for (let i = 0; i < 5; i++) person(b, SX - .15 + i * .07, SZ + .02, 6, .055);
    busy.push({ x: SX, z: SZ, r: .55 });
    for (let i = 0; i < 6; i++) { const x = SX + .75 + (i % 3) * .08, z = SZ + .35 + Math.floor(i / 3) * .08; person(b, x, z, 1); b.shape('cyl12', V(x + .02, T + .05, z), V(.012, .03, .012), C('#e8c060')); }
    gente(b, r, 10, () => { const x = -1.4 + r() * 2.8, z = SZ + .55 + r() * .5; return inF(x, z, .05) && !hits(busy, x, z) ? [x, z] : null; });
    // los pinos del cerro atrás y orilla suelta
    grove(b, r, busy, { step: .26, keep: .5, test: (x, z) => Math.hypot(x - SX, z - SZ) > 2.0 && z < 0, plant: (x, z) => { fir(b, x, T, z, 1.05 + r() * .3, r); busy.push({ x, z, r: .08 }); } });
    orilla(b, r, busy, (x, z) => z > SZ + .5, { casas: .2 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Basílica de la Soledad =====================
  // La fachada manda: la basílica de cantera verde con su fachada-retablo altísima en forma de biombo, de tres
  // cuerpos con columnas, nichos y santos, rematada en la Virgen; el atrio elevado con su escalinata y la barda;
  // abajo, la explanada de las nieves con sus puestos y sombrillas, y la gente.
  function soledad7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8860);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 8860, 'town');
    const busy = [];
    const MX = 0, MZ = -1.05, W = .62, L = 1.1, H = .5, AY = T + .1;
    b.shape('box', V(MX, T, MZ + .35), V(1.5, .1, 1.7), C(VERDE2));
    for (let i = 0; i < 4; i++) b.shape('box', V(MX, T, MZ + 1.22 + i * .07), V(.8 - i * .05, .1 - i * .025, .07), C('#c8c0a0'));
    iglesia(b, MX, MZ, { w: W, l: L, h: H, y: AY, th: .9, towers: 2, tw: .16, col: '#d8d8c0', front: VERDE, trim: VERDE3, dome: '#c8c098', roof: '#d8d8c0', r });
    // la fachada-biombo: un panel alto de tres cuerpos con columnas y nichos, más ancho que la nave
    const FZ = MZ + L / 2 + .04, FW = W + .08;
    for (let k = 0; k < 3; k++) {
      const y = AY + k * .26, w = FW * (1 - k * .18);
      b.shape('box', V(MX, y, FZ), V(w, .26, .05), C(k % 2 ? VERDE : VERDE2));
      for (let i = 0; i < 5; i++) { const x = MX - w / 2 + .03 + i * (w - .06) / 4; b.shape('cyl12', V(x, y + .01, FZ + .03), V(.014, .24, .014), C(VERDE3)); }
      for (let i = 0; i < 4; i++) { const x = MX - w / 2 + .03 + (i + .5) * (w - .06) / 4; b.shape('box', V(x, y + .06, FZ + .027), V(.05, .12, .006), C('#5a5a48')); b.shape('cyl6', V(x, y + .065, FZ + .032), V(.011, .07, .011), C('#efefe0')); b.shape('oct1', V(x, y + .145, FZ + .032), V(.01, .01, .01), C('#efefe0')); }
      b.shape('box', V(MX, y + .25, FZ + .01), V(w + .02, .02, .07), C(VERDE3));
    }
    b.shape('box', V(MX, AY + .78, FZ), V(.2, .14, .05), C(VERDE)); b.shape('cone8', V(MX, AY + .8, FZ + .03), V(.03, .1, .02), C('#2a2a3a'));
    busy.push({ x: MX, z: MZ, r: .9 });
    // la barda del atrio
    for (const s of [-1, 1]) seg(b, MX + s * .74, MZ - .45, MX + s * .74, MZ + 1.15, .05, .1, VERDE2, AY);
    // la explanada de las nieves
    const NZ = 1.05;
    b.shape('box', V(0, T - .004, NZ), V(2.4, .014, 1.0), C('#e8dfcc'));
    const NIEVE = ['#f4a6c0', '#a6d8f0', '#f6e08a', '#b8e0a8', '#f0b890', '#c8a8e0'];
    for (let i = 0; i < 6; i++) { const x = -1.0 + i * .4, z = NZ - .2 + (i % 2) * .1; b.shape('box', V(x, T, z), V(.22, .08, .1), C('#fbf6ec')); for (let k = 0; k < 4; k++) b.shape('cyl12', V(x - .075 + k * .05, T + .08, z), V(.018, .02, .018), C(NIEVE[(i + k) % 6])); b.shape('box', V(x, T, z - .06), V(.006, .24, .006), C('#8a8a8a')); b.shape('cone8', V(x, T + .22, z - .06), V(.14, .05, .14), C(NIEVE[i])); person(b, x, z - .12, i); busy.push({ x, z, r: .14 }); }
    gente(b, r, 24, () => { const x = -1.2 + r() * 2.4, z = NZ - .5 + r() * 1.0; return hits(busy, x, z) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.abs(x) > 1.25 || z > 1.6, { casas: .25 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Puerto Escondido =====================
  // Las olas mandan: el mar abierto de Zicatela con las olas grandes que se levantan y revientan en fila (se
  // mueven hacia la playa), los surfistas montándolas y esperando en sus tablas; la playa larga con los que miran,
  // las tablas clavadas en la arena, las palapas y las palmas; detrás, unas cabañas sueltas.
  function puerto7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8870);
    const W = cunas(FLOWER7, (x, z) => z > .25 + x * .08 ? 'sea' : z > -.85 + x * .08 ? 'beach' : 'grass'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COAST, W.piso), 8870, W.piso);
    const busy = [], P = puntos(.15, r).map(([x, z]) => [x, z, at(x, z)]);
    const junto = (x, z, t, d) => [[d, 0], [-d, 0], [0, d], [0, -d]].some(([a, c]) => at(x + a, z + c) === t);
    // la espuma de la orilla
    for (const [x, z, t] of P) if (t === 'sea' && junto(x, z, 'beach', .15) && r() < .8) foam(b, x, YW + .004, z, .08 + r() * .06, r() * .5);
    // la playa: gente mirando, tablas clavadas, palapas y palmas
    for (const [x, z, t] of P) {
      if (t !== 'beach' || hits(busy, x, z)) continue;
      if (junto(x, z, 'sea', .2)) { if (r() < .25) person(b, x, z, Math.floor(r() * 6), YB - T); else if (r() < .12) b.shape('box', V(x, YB, z), V(.04, .2, .012), C(COLOR[Math.floor(r() * 7)]), { rot: E(0, r(), .1) }); }
      else if (r() < .1) { palapa(b, x, YB, z, 1.3); for (let k = 0; k < 2; k++) person(b, x + (k ? .08 : -.08), z + .1, k, YB - T); busy.push({ x, z, r: .22 }); }
      else if (r() < .1) { palm(b, x, YB, z, 1.3, r); busy.push({ x, z, r: .08 }); }
    }
    orilla(b, r, busy, (x, z) => at(x, z) === 'grass', { casas: .35 });
    g.add(mesh(b));
    // las olas: filas de crestas solo donde hay mar, que se levantan y revientan (se mueven), con sus surfistas
    const olas = [];
    for (let k = 0; k < 3; k++) {
      const ob = new Builder(), z0 = .75 + k * .5;
      for (let x = -2.4; x < 2.5; x += .18) { const z = z0 + x * .08 + Math.sin(x * 2 + k) * .05; if (!inF(x, z, .1) || at(x, z) !== 'sea' || at(x, z - .2) !== 'sea') continue; ob.shape('box', V(x, 0, z), V(.2, .07, .09), C('#3a9ad0')); ob.shape('box', V(x, .06, z + .025), V(.2, .025, .06), C('#e9fbff')); }
      const m = mesh(ob); m.position.y = YW - .02; g.add(m); olas.push(m);
    }
    const sb = new Builder(); for (let i = 0; i < 5; i++) { const x = -1.4 + i * .7, z = .95 + (i % 3) * .5 + x * .08; if (!inF(x, z, .1) || at(x, z) !== 'sea') continue; sb.shape('box', V(x, YW + .005, z), V(.03, .006, .1), C(COLOR[i + 1])); person(sb, x, z, i, YW - T + (i % 2 ? .01 : 0)); }
    g.add(mesh(sb));
    g.userData.update = t => olas.forEach((m, k) => { m.scale.y = .5 + Math.max(0, Math.sin(t * .9 - k * 1.3)) * 1.1; });
    g.userData.update(0);
    return g;
  }

  // ===================== Mazunte =====================
  // Punta Cometa manda: la lengua de roca con pasto que entra al mar a un lado, con la gente sentada esperando el
  // atardecer; la playa de las tortugas: el corral del campamento con las estacas de los nidos, las tortuguitas
  // recién nacidas corriendo al mar y las grandes saliendo a desovar; las cabañas de palma detrás.
  function mazunte7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8880);
    const punta = (x, z) => x > .6 && x < 1.8 && z > -.2 && z < 2.6 - (x - .6) * .3;
    const W = cunas(FLOWER7, (x, z) => punta(x, z) ? 'grass' : z > .45 ? 'sea' : z > -.6 ? 'beach' : 'jungle'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COAST, W.piso), 8880, W.piso);
    const busy = [], P = puntos(.15, r).map(([x, z]) => [x, z, at(x, z)]);
    const junto = (x, z, t, d) => [[d, 0], [-d, 0], [0, d], [0, -d]].some(([a, c]) => at(x + a, z + c) === t);
    // la punta: roca con pasto, peñascos al mar y la gente sentada
    for (const [x, z, t] of P) {
      if (t === 'grass' && z > -.3) { const borde = junto(x, z, 'sea', .18); b.shape('box', V(x, T - .02, z), V(.17, (borde ? .16 : .3) + .02, .17), C(['#9a8870', '#8a7a62'][Math.floor(r() * 2)])); b.shape('box', V(x, T + (borde ? .16 : .3), z), V(.16, .015, .16), C('#8aa858')); if (borde && r() < .6) b.shape('ico0', V(x + (r() - .5) * .1, YW, z + .06), V(.08, .05, .07), C('#8a7a62')); }
      if (t === 'sea' && (junto(x, z, 'beach', .15) || junto(x, z, 'grass', .15)) && r() < .75) foam(b, x, YW + .004, z, .07 + r() * .05, r() * 6.28);
    }
    for (let i = 0; i < 10; i++) { const x = 1.0 + r() * .6, z = .4 + r() * 1.4; if (at(x, z) === 'grass') person(b, x, z, i, .3); }
    // el campamento tortuguero: el corral con estacas, la caseta y las tortugas
    const cx = -.6, cz = -.25;
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; b.shape('box', V(cx + Math.cos(a) * .4, YB, cz + Math.sin(a) * .22), V(.012, .08, .012), C('#8a6a48')); }
    for (let i = 0; i < 12; i++) b.shape('box', V(cx - .3 + (i % 6) * .12, YB, cz - .1 + Math.floor(i / 6) * .2), V(.008, .05, .008), C('#d8c8a0'));
    b.shape('box', V(cx - .7, YB, cz - .1), V(.22, .16, .18), C('#c8a870')); b.gable(cx - .7, YB + .16, cz - .1, .26, .22, .1, C('#c8a860'), 0);
    busy.push({ x: cx, z: cz, r: .45 }, { x: cx - .7, z: cz - .1, r: .18 });
    for (const [x, z, t] of P) if (t === 'beach' && z > cz + .15 && x < .5 && r() < .35) turtle(b, x, YB, z, Math.PI / 2 + (r() - .5) * .5, .35);
    for (const [x, z, a] of [[-1.3, .2, -1.3], [.1, .25, -1.8]]) if (at(x, z) === 'beach') turtle(b, x, YB, z, a, 1.3);
    for (let i = 0; i < 8; i++) { const x = -1.3 + r() * 1.6, z = .0 + r() * .3; if (at(x, z) === 'beach' && !hits(busy, x, z)) person(b, x, z, i, YB - T); }
    // cabañas de palma y la selva detrás
    for (const [x, z, t] of P) if (t === 'jungle' && junto(x, z, 'beach', .3) && r() < .25 && !hits(busy, x, z)) { b.shape('box', V(x, T, z), V(.2, .13, .16), C('#c8a870')); b.gable(x, T + .13, z, .26, .22, .12, C('#b89850'), 0); busy.push({ x, z, r: .15 }); }
    grove(b, r, busy, { step: .26, keep: .5, test: (x, z) => at(x, z) === 'jungle', plant: (x, z) => { if (r() < .5) palm(b, x, T, z, 1.2, r); else bigLeaf(b, x, T, z, 1.3, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Bahías de Huatulco =====================
  // Las calas mandan: dos bahías de agua turquesa separadas por una punta de roca con selva, cada una con su playa
  // blanca; los yates y las lanchas, la palapa grande del restaurante, las sombrillas; en lo alto de la punta, la
  // capilla blanca de la Santa Cruz con su cruz.
  function huatulco7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8890);
    const bahia = (x, z) => z > .2 + Math.abs(x) * .15 && Math.abs(x) > .45 ? 'sea' : null;
    const W = cunas(FLOWER7, (x, z) => z > 1.85 || bahia(x, z) ? 'sea' : Math.abs(x) < .5 && z > -.3 ? 'jungle' : z > -.45 ? 'beach' : 'jungle'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COAST, W.piso), 8890, W.piso);
    const busy = [], P = puntos(.15, r).map(([x, z]) => [x, z, at(x, z)]);
    const junto = (x, z, t, d) => [[d, 0], [-d, 0], [0, d], [0, -d]].some(([a, c]) => at(x + a, z + c) === t);
    // la punta de en medio: roca con selva, más alta hacia el mar
    for (const [x, z, t] of P) {
      if (t === 'sea') { if (!junto(x, z, 'sea', .15) || junto(x, z, 'beach', .14)) { if (r() < .7) foam(b, x, YW + .004, z, .06 + r() * .05, r() * 6.28); } continue; }
      if (t === 'jungle' && Math.abs(x) < .55 && z > -.35) { const h = .15 + Math.max(0, z) * .12; b.shape('box', V(x, T - .02, z), V(.17, h + .02, .17), C(['#9a8870', '#a89478'][Math.floor(r() * 2)])); if (r() < .5) palm(b, x, T + h, z, 1.0, r); else b.shape('oct1', V(x, T + h + .04, z), V(.08, .05, .08), C('#5f9a48')); }
    }
    // la capilla de la Santa Cruz en la punta
    const kx = 0, kz = .05, ky = T + .16;
    b.shape('box', V(kx, ky, kz), V(.2, .15, .26), C('#fbf8f0')); b.gable(kx, ky + .15, kz, .22, .28, .09, C('#c8432e'), 0); b.shape('box', V(kx, ky + .15, kz + .13), V(.012, .14, .012), C('#6a4a30')); b.shape('box', V(kx, ky + .25, kz + .13), V(.08, .012, .012), C('#6a4a30'));
    busy.push({ x: kx, z: kz, r: .2 });
    // las dos playas: sombrillas, gente y la palapa grande
    for (const [x, z, t] of P) { if (t !== 'beach' || hits(busy, x, z)) continue; if (junto(x, z, 'sea', .15)) { if (r() < .2) person(b, x, z, Math.floor(r() * 6), YB - T); } else if (r() < .25) sombrilla(b, x, z, Math.floor(r() * 6)); }
    palapa(b, -1.2, YB, .15, 2.4); for (let k = 0; k < 6; k++) person(b, -1.4 + k * .08, .3, k, YB - T); busy.push({ x: -1.2, z: .15, r: .3 });
    // yates y lanchas
    for (const [x, z, a] of [[-1.1, 1.1, .4], [1.2, 1.2, -.3], [.4, 2.2, 1.0]]) if (inF(x, z, .15) && at(x, z) === 'sea') { b.shape('box', V(x, YW, z), V(.11, .05, .36), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .05, z), V(.08, .05, .16), C('#e8eef2'), { rot: E(0, a, 0) }); b.shape('box', V(x, YW + .1, z), V(.06, .015, .08), C('#2f6fb0'), { rot: E(0, a, 0) }); }
    for (const [x, z, a] of [[-.8, 1.5, .2], [.9, .75, -.5]]) if (at(x, z) === 'sea') boat(b, x, YW + .012, z, a, COLOR[Math.floor(r() * 7)]);
    grove(b, r, busy, { step: .26, keep: .5, test: (x, z) => at(x, z) === 'jungle' && z < -.35, plant: (x, z) => { if (r() < .5) palm(b, x, T, z, 1.2, r); else tree(b, x, T, z, 1.9, r, '#4f8a42'); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Lagunas de Chacahua =====================
  // La barra manda: la franja de arena entre el mar con olas (adelante) y la laguna quieta (atrás); en la orilla de
  // la laguna, el manglar con sus raíces, los cocodrilos asoleándose y las garzas; las lanchas del paseo cruzando
  // los canales; en la barra, las enramadas de los pescadores, las redes y las palmas.
  function chacahua7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8900);
    const W = cunas(FLOWER7, (x, z) => z > .95 - x * .1 ? 'sea' : z < -.55 - x * .1 ? 'water' : 'beach'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, SIDE('beach', 'beach', 'beach', 'water', 'water', 'water'), W.piso), 8900, W.piso);
    const busy = [], P = puntos(.15, r).map(([x, z]) => [x, z, at(x, z)]);
    const junto = (x, z, t, d) => [[d, 0], [-d, 0], [0, d], [0, -d]].some(([a, c]) => at(x + a, z + c) === t);
    for (const [x, z, t] of P) {
      if (t === 'sea') { if (junto(x, z, 'beach', .15) ? r() < .75 : r() < .12) foam(b, x, YW + .004, z, .1 + r() * .05, r() * .4); continue; }
      if (t === 'water') { if (junto(x, z, 'beach', .2) && r() < .5) { mangrove(b, x, YW, z, 1.1, r); busy.push({ x, z, r: .1 }); } else if (r() < .03) { b.shape('oct1', V(x, YW + .045, z), V(.018, .02, .03), C('#fbfaf6')); b.shape('box', V(x, YW, z), V(.004, .045, .004), C('#2a2a2a')); } continue; }
      if (hits(busy, x, z)) continue;
      if (junto(x, z, 'water', .2) && r() < .12) { const a = r() * 6.28; b.shape('box', V(x, YB + .01, z), V(.2, .025, .05), C('#5a6a48'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.cos(a) * .12, YB + .008, z - Math.sin(a) * .12), V(.07, .018, .035), C('#5a6a48'), { rot: E(0, a, 0) }); busy.push({ x, z, r: .15 }); }
      else if (!junto(x, z, 'sea', .2) && !junto(x, z, 'water', .2) && r() < .08) { for (const [dx, dz] of [[-.1, -.08], [.1, -.08], [-.1, .08], [.1, .08]]) b.shape('box', V(x + dx, YB, z + dz), V(.012, .14, .012), C('#8a6a48')); b.shape('box', V(x, YB + .14, z), V(.26, .025, .2), C('#c8a860')); person(b, x, z, 2, YB - T); bar(b, V(x + .14, YB + .1, z), V(x + .3, YB + .1, z + .05), .01, '#d8d0b0'); busy.push({ x, z, r: .2 }); }
      else if (r() < .08) palm(b, x, YB, z, 1.3, r);
      else if (r() < .06) person(b, x, z, Math.floor(r() * 6), YB - T);
    }
    // las lanchas del paseo en la laguna
    const lag = P.filter(p => p[2] === 'water' && !junto(p[0], p[1], 'beach', .3));
    lag.filter((_, i) => i % 13 === 4).slice(0, 3).forEach(([x, z], i) => { boat(b, x, YW + .012, z, 1.2 + i, COLOR[i + 1]); person(b, x, z, i, YW - T + .02); person(b, x + .02, z + .04, i + 2, YW - T + .02); });
    g.add(mesh(b));
    return g;
  }

  // ===================== Ex convento de Cuilapam =====================
  // La basílica abierta manda: la nave larguísima en ruinas, sin techo, con sus dos filas de columnas toscanas y
  // los arcos de medio punto, los muros laterales con sus contrafuertes y la portada de la iglesia al lado; el
  // convento con su claustro de dos pisos; la gente entre las columnas; la milpa en la orilla.
  function cuilapam7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8910);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('field', 'field', 'grass', 'field', 'town', 'field')(k)), 8910, byMid((x, z) => Math.hypot(x, z) < 1.75 ? 'grass' : 'field'));
    const busy = [];
    const P = '#c8b498', P2 = '#b8a488', P3 = '#d4c2a6';
    // la basílica: piso, muros laterales y columnas en dos filas, de lado (a lo largo de x)
    const BX = -.2, BZ = -.15, L = 2.3, Wd = .85;
    b.shape('box', V(BX, T - .002, BZ), V(L, .02, Wd), C('#d8ccb0'));
    for (const s of [-1, 1]) {
      seg(b, BX - L / 2, BZ + s * Wd / 2, BX + L / 2, BZ + s * Wd / 2, .07, .45, P);
      for (let i = 0; i < 7; i++) { const x = BX - L / 2 + .12 + i * (L - .24) / 6; b.shape('box', V(x, T, BZ + s * (Wd / 2 + .05)), V(.08, .4, .08), C(P2)); }
      for (let i = 0; i < 11; i++) { if (r() < .2) continue; b.shape('box', V(BX - L / 2 + .1 + i * .21, T + .45, BZ + s * Wd / 2), V(.18, .05 + r() * .1, .07), C(P3)); }
    }
    for (const s of [-1, 1]) { const z = BZ + s * .2; arcos(b, BX - L / 2 + .15, z, BX + L / 2 - .15, z, 9, .42, P3, false); }
    seg(b, BX - L / 2, BZ - Wd / 2, BX - L / 2, BZ + Wd / 2, .1, .55, P);
    b.shape('cone4', V(BX - L / 2, T + .55, BZ), V(.1, .15, .3), C(P), { rot: E(0, Math.PI / 4, 0) });
    busy.push({ x: BX, z: BZ, r: .05 }); busyLine(busy, BX - L / 2, BZ, BX + L / 2, BZ, .55);
    gente(b, r, 16, () => [BX - L / 2 + .2 + r() * (L - .4), BZ + (r() - .5) * .6]);
    // la iglesia con su portada y el claustro
    iglesia(b, .6, -1.35, { w: .38, l: .7, h: .36, th: .7, towers: 1, tw: .13, col: P3, front: P, trim: P2, dome: '#c8a878', r });
    busy.push({ x: .6, z: -1.35, r: .45 });
    const CX = -.9, CZ = 1.05;
    b.shape('box', V(CX, T - .002, CZ), V(.72, .012, .6), C('#c8d0a0'));
    for (const [ax, az, bx, bz] of [[CX - .36, CZ - .3, CX + .36, CZ - .3], [CX - .36, CZ + .3, CX + .36, CZ + .3]]) { arcos(b, ax, az, bx, bz, 4, .22, P3, true); arcos(b, ax, az, bx, bz, 4, .18, P3, false, T + .24); }
    for (const s of [-1, 1]) seg(b, CX + s * .36, CZ - .3, CX + s * .36, CZ + .3, .08, .44, P);
    busy.push({ x: CX, z: CZ, r: .45 });
    // la milpa en la orilla de campo
    for (let x = -2.4; x < 2.5; x += .13) for (let z = -2.5; z < 2.5; z += .15) { if (!inF(x, z, .08) || Math.hypot(x, z) < 1.85 || hits(busy, x, z) || r() < .35) continue; b.shape('box', V(x, T, z), V(.03, .12 + r() * .06, .03), C(r() < .5 ? '#6f9a3e' : '#7fa84a'), { sway: .6 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Yagul =====================
  // La fortaleza manda: el cerro de roca al fondo con sus murallas que lo rodean y la escalera de piedra que sube;
  // abajo, el palacio de los seis patios (una cuadrícula de cuartos bajos alrededor de patios) y el juego de
  // pelota grande en forma de I; el semidesierto con órganos, cazahuates y la gente recorriendo.
  function yagul7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8920);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('desert', 'desert', 'grass', 'desert', 'desert', 'field')(k)), 8920, 'desert');
    const busy = [];
    // el cerro de roca con la muralla
    const HX = .2, HZ = -1.35;
    const hy = cerro(b, HX, HZ, 1.2, 7, .14, ['#a89478', '#9a8870', '#b4a084'], .7);
    for (let i = 0; i < 22; i++) { const a = Math.PI * .05 + i / 21 * Math.PI * .9, x = HX + Math.cos(a) * .8, z = HZ + Math.sin(a) * .56; const a2 = a + Math.PI * .9 / 21, x2 = HX + Math.cos(a2) * .8, z2 = HZ + Math.sin(a2) * .56; seg(b, x, z, x2, z2, .05, .1, PIEDRA[i % 4], T + hy(x, z) - .02); }
    for (let i = 0; i < 6; i++) { const z = HZ + .9 - i * .12, x = HX - .45 + i * .05; b.shape('box', V(x, T - .01, z), V(.14, hy(x, z) + .03, .12), C(PIEDRA[i % 4])); }
    for (let i = 0; i < 5; i++) person(b, HX - .3 + i * .1, HZ + .1, i, hy(HX, HZ) + .02);
    busy.push({ x: HX, z: HZ, r: 1.15 });
    // el palacio de los seis patios: cuadrícula de cuartos bajos
    const PX = -.75, PZ = .55;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
      const cx = PX - .4 + i * .4, cz = PZ - .2 + j * .4;
      for (const [ax, az, bx, bz] of [[-.18, -.18, .18, -.18], [.18, -.18, .18, .18], [.18, .18, -.18, .18], [-.18, .18, -.18, -.18]]) seg(b, cx + ax, cz + az, cx + bx, cz + bz, .05, .07, PIEDRA[(i + j) % 4]);
      b.shape('box', V(cx, T - .001, cz), V(.3, .01, .3), C('#d8ccb0'));
    }
    busy.push({ x: PX, z: PZ, r: .7 });
    // el juego de pelota en I
    const JX = .85, JZ = .75;
    b.shape('box', V(JX, T - .001, JZ), V(.22, .01, .9), C('#d8ccb0')); for (const s of [-1, 1]) b.shape('box', V(JX, T - .001, JZ + s * .5), V(.5, .01, .16), C('#d8ccb0'));
    for (const s of [-1, 1]) { b.shape('box', V(JX + s * .17, T, JZ), V(.12, .12, .7), C(PIEDRA[1]), { rot: E(0, 0, -s * .3) }); b.shape('box', V(JX + s * .3, T, JZ), V(.12, .14, .7), C(PIEDRA[0])); }
    busy.push({ x: JX, z: JZ, r: .55 });
    gente(b, r, 12, () => { const x = -1.3 + r() * 2.6, z = .0 + r() * 1.6; return hits(busy, x, z) || !inF(x, z, .1) ? null : [x, z]; });
    // semidesierto
    grove(b, r, busy, { step: .24, keep: .45, plant: (x, z) => { const t = r(); if (t < .4) organo(b, r, x, z, 1.8); else if (t < .7) tree(b, x, T, z, 1.5, r, '#9aa860'); else agave(b, x, T, z, 1.5, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Pueblos Mancomunados =====================
  // El puente manda: la barranca honda que cruza la pieza y, de orilla a orilla, el puente colgante de tablas con
  // sus cables y la gente cruzando; el bosque de pinos y encinos en las dos orillas, con niebla en el fondo de la
  // barranca; las cabañas de madera sueltas y los ciclistas en la vereda.
  function mancomunados7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8930);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass')(k)), 8930, 'forest');
    const busy = [];
    const bz = x => .1 + Math.sin(x * 1.1) * .2, ANCHO = .45, HB = .7;
    const top = (x, z) => Math.abs(z - bz(x)) < ANCHO ? T : T - .02 + HB - Math.max(0, Math.abs(z - bz(x)) - 1.3) * .3;
    // las dos orillas altas
    for (let x = -2.5; x < 2.6; x += .24) for (let z = -2.6; z < 2.6; z += .24) {
      const px = x + (r() - .5) * .05, pz = z + (r() - .5) * .05, d = Math.abs(pz - bz(px)); if (!inF(px, pz, .04) || d < ANCHO) continue;
      const h = top(px, pz) - T + .02; b.shape('box', V(px, T - .02, pz), V(.25, h, .25), C(['#8a7a62', '#9a8a70', '#7e6e58'][Math.floor(r() * 3)])); b.shape('box', V(px, T - .02 + h, pz), V(.24, .018, .24), C('#6f9a48'));
    }
    // el fondo: arroyo y niebla
    for (let x = -2.4; x < 2.4; x += .3) strip(b, x, bz(x), x + .32, bz(x + .32), .16, '#5aa4a0', T - .002, .018);
    for (let i = 0; i < 12; i++) { const x = -2 + r() * 4; b.shape('oct1', V(x, T + .15 + r() * .2, bz(x)), V(.25, .06, .15), C('#f4f6f6'), { sway: .6 }); }
    // el puente colgante
    const x0 = -.1, A = [x0, bz(x0) - ANCHO - .1], B = [x0 + .1, bz(x0 + .1) + ANCHO + .1], yA = top(...A), yB = top(...B);
    for (const [P, y] of [[A, yA], [B, yB]]) for (const s of [-1, 1]) b.shape('box', V(P[0] + s * .08, y, P[1]), V(.025, .2, .025), C('#6a4a30'));
    const n = 14;
    for (let i = 0; i <= n; i++) { const f = i / n, x = A[0] + (B[0] - A[0]) * f, z = A[1] + (B[1] - A[1]) * f, y = yA + (yB - yA) * f - Math.sin(f * Math.PI) * .12; b.shape('box', V(x, y, z), V(.16, .012, .06), C('#9a7048')); if (i % 3 === 1) person(b, x, z, i, y - T + .012); }
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const f0 = i / n, f1 = (i + 1) / n, y0 = yA + (yB - yA) * f0 - Math.sin(f0 * Math.PI) * .12 + .12, y1 = yA + (yB - yA) * f1 - Math.sin(f1 * Math.PI) * .12 + .12; bar(b, V(A[0] + (B[0] - A[0]) * f0 + s * .08, y0, A[1] + (B[1] - A[1]) * f0), V(A[0] + (B[0] - A[0]) * f1 + s * .08, y1, A[1] + (B[1] - A[1]) * f1), .003, '#3a3a3a'); }
    busy.push({ x: A[0], z: A[1], r: .25 }, { x: B[0], z: B[1], r: .25 });
    // cabañas sueltas y ciclistas
    for (const [x, z] of [[1.4, bz(1.4) + 1.0], [-1.5, bz(-1.5) - 1.0], [1.2, bz(1.2) - 1.1]]) { if (!inF(x, z, .2)) continue; const y = top(x, z); b.shape('box', V(x, y, z), V(.26, .15, .2), C('#8a5a34')); b.gable(x, y + .15, z, .3, .24, .13, C('#6a4a30'), 0); busy.push({ x, z, r: .22 }); }
    gente(b, r, 8, () => { const x = -1.6 + r() * 3.2, z = bz(x) + (r() < .5 ? -1 : 1) * (ANCHO + .3 + r() * .5); return inF(x, z, .1) && !hits(busy, x, z) ? [x, z, top(x, z) - T] : null; });
    grove(b, r, busy, { step: .22, keep: .62, test: (x, z) => Math.abs(z - bz(x)) > ANCHO + .1, plant: (x, z) => { const y = top(x, z); if (r() < .6) fir(b, x, y, z, 1.05 + r() * .3, r); else tree(b, x, y, z, 1.8, r, '#5f8a48'); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== La calenda =====================
  // Los monos mandan: frente al templo, los monos de calenda gigantes (muñecos de carrizo y tela con cabezota)
  // bailando, las marmotas (globos redondos de tela en su palo) y las chinas oaxaqueñas con sus canastas de flores
  // en la cabeza; la banda de viento, el papel picado, los cohetes y la gente alrededor.
  function calenda7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(8940);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 8940, 'town');
    const busy = [];
    iglesia(b, 0, -1.35, { w: .5, l: .9, h: .42, th: .95, towers: 2, tw: .16, col: VERDE, front: VERDE2, trim: VERDE3, dome: '#e8c060', r });
    busy.push({ x: 0, z: -1.35, r: .6 });
    b.shape('box', V(0, T - .004, .4), V(2.4, .014, 2.0), C('#e2d6c2'));
    // los monos de calenda
    for (const [x, z, c, s] of [[-.6, .1, '#e8433a', 1.2], [.55, .0, '#2f6fb0', 1.1], [-.05, .8, '#f2c230', 1.25], [.9, .9, '#2f8a5a', 1.0]]) {
      b.shape('cone8', V(x, T, z), V(.13 * s, .42 * s, .13 * s), C(c)); b.shape('cyl12', V(x, T + .02, z), V(.13 * s, .03 * s, .13 * s), C('#fbf6ec'));
      b.shape('box', V(x, T + .36 * s, z), V(.32 * s, .04 * s, .05 * s), C(c), { rot: E(0, 0, .25) });
      b.shape('oct1', V(x, T + .52 * s, z), V(.09 * s, .1 * s, .09 * s), C('#f2d2b8')); b.shape('oct1', V(x, T + .58 * s, z - .02), V(.095 * s, .06 * s, .09 * s), C('#2a1a12'));
      for (const d of [-1, 1]) b.shape('box', V(x + d * .03 * s, T + .53 * s, z + .085 * s), V(.015 * s, .015 * s, .004), C('#1a1a1a'));
      busy.push({ x, z, r: .18 });
    }
    // las marmotas
    for (const [x, z, c] of [[-1.0, .55, '#f2c230'], [1.05, .3, '#e84a8a'], [.3, 1.4, '#fbf6ec']]) { b.shape('box', V(x, T, z), V(.012, .42, .012), C('#6a4a30')); b.shape('ico1', V(x, T + .55, z), V(.14, .14, .14), C(c)); for (let k = 0; k < 4; k++) b.shape('box', V(x, T + .5 + k * .03, z + .14), V(.2, .012, .004), C(COLOR[k])); person(b, x, z + .05, 3); busy.push({ x, z, r: .15 }); }
    // las chinas oaxaqueñas con canastas
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, x = .0 + Math.cos(a) * .55, z = .45 + Math.sin(a) * .45; if (hits(busy, x, z, -.05)) continue; b.shape('cone8', V(x, T, z), V(.03, .07, .03), C(COLOR[i % 7])); b.shape('box', V(x, T + .06, z), V(.025, .025, .02), C('#fbf6ec')); b.shape('oct1', V(x, T + .095, z), V(.012, .013, .012), C('#a8704a')); b.shape('cyl12', V(x, T + .11, z), V(.035, .03, .035), C('#c8a060')); for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (k - 1) * .02, T + .145, z), V(.012, .01, .012), C(COLOR[(i + k) % 7])); }
    // la banda de viento
    for (let i = 0; i < 6; i++) { const x = -1.0 + (i % 3) * .09, z = 1.1 + Math.floor(i / 3) * .09; person(b, x, z, 1); b.shape('cyl12', V(x + .02, T + .06, z + .01), V(.012, .03, .012), C('#e8c060'), { rot: E(.6, 0, 0) }); }
    papelPicado(b, -1.2, -.6, 1.2, -.6, T + .65); papelPicado(b, -1.2, .45, 1.2, .45, T + .7); papelPicado(b, -1.0, 1.4, 1.0, 1.4, T + .55);
    gente(b, r, 26, () => { const x = -1.3 + r() * 2.6, z = -.7 + r() * 2.3; return hits(busy, x, z) || !inF(x, z, .05) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.abs(x) > 1.35 || z > 1.7, { casas: .3 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Barro negro (rincón de 3) =====================
  // Los cántaros mandan: las repisas y el patio llenos de cántaros, ollas y figuras de barro negro brillante, el
  // horno enterrado humeando con su tapa de tepalcates, la alfarera torneando a mano sobre dos platos y puliendo
  // con su piedra de cuarzo; los montones de barro y la casa de adobe.
  function barronegro3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9700);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9700, 'town');
    const busy = [];
    const NEGRO = ['#1e1e22', '#2a2a30', '#36363e'];
    const cantaro = (x, y, z, s, k) => { b.shape('oct1', V(x, y + .04 * s, z), V(.035 * s, .04 * s, .035 * s), C(NEGRO[k % 3])); b.shape('cyl12', V(x, y + .07 * s, z), V(.014 * s, .03 * s, .014 * s), C(NEGRO[(k + 1) % 3])); b.shape('box', V(x + .015 * s, y + .055 * s, z + .025 * s), V(.01 * s, .006 * s, .002), C('#8a8a96')); };
    b.shape('cyl12', V(.5, T - .004, .95), V(.85, .015, .8), C('#c8b490'));
    // la casa de adobe con las repisas al frente
    const hx = .45, hz = .12;
    b.shape('box', V(hx, T, hz - .04), V(.9, .26, .24), C('#c8a880')); b.shape('box', V(hx, T + .26, hz + .04), V(.96, .02, .42), C('#8a6a48'));
    for (let k = 0; k < 3; k++) { b.shape('box', V(hx, T + .03 + k * .07, hz + .12), V(.8, .01, .07), C('#7a5a3a')); for (let i = 0; i < 11; i++) cantaro(hx - .37 + i * .074, T + .04 + k * .07, hz + .12, .8, i + k); }
    busy.push({ x: hx, z: hz, r: .5 });
    // el patio con cántaros grandes y el horno enterrado
    for (let i = 0; i < 9; i++) { const a = .3 + i * .3, x = .5 + Math.cos(a) * .45, z = .85 + Math.sin(a) * .3; cantaro(x, T, z, 1.6 + (i % 3) * .3, i); busy.push({ x, z, r: .06 }); }
    const ox = 1.25, oz = .55;
    b.shape('cyl12', V(ox, T - .01, oz), V(.22, .04, .22), C('#8a6a48')); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; b.shape('box', V(ox + Math.cos(a) * .12, T + .03, oz + Math.sin(a) * .12), V(.07, .015, .05), C(['#a85a34', '#8a4a2a'][k % 2]), { rot: E(.3, -a, 0) }); }
    humo(b, r, ox, T + .06, oz, 4); busy.push({ x: ox, z: oz, r: .26 });
    // la alfarera y los montones de barro
    const ax = .35, az = 1.4;
    b.shape('box', V(ax, T, az), V(.24, .006, .18), C('#c8a860')); b.shape('cyl12', V(ax + .04, T + .006, az), V(.05, .01, .05), C('#8a8a8a')); b.shape('oct1', V(ax + .04, T + .05, az), V(.04, .04, .04), C('#6a5a4a'));
    person(b, ax - .05, az - .02, 2, -.015); person(b, ax + .2, az + .08, 4, -.015); cantaro(ax + .25, T + .02, az + .03, 1, 1);
    for (const [x, z] of [[1.05, 1.15], [1.15, 1.3]]) b.shape('ico1', V(x, T + .02, z), V(.09, .05, .08), C('#5a4a3a'));
    busy.push({ x: ax, z: az, r: .2 }, { x: 1.1, z: 1.22, r: .15 });
    gente(b, r, 5, () => { const x = -.1 + r() * 1.3, z = .6 + r() * 1.3; return inT3(x, z, .08) && !hits(busy, x, z) ? [x, z] : null; });
    fill3(b, r, busy, { step: .32, keep: .3, m: .07, plant: (x, z) => { if (r() < .4) organo(b, r, x, z, 1.6); else tree(b, x, T, z, 1.8, r, '#7a9a4a'); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Taller de alebrijes (rincón de 3) =====================
  // El alebrije manda: en medio del patio, el alebrije gigante (un jaguar-dragón con alas, cola enroscada y pintado
  // de mil colores y puntitos); alrededor, las mesas con alebrijes chicos de todos los animales, los talladores
  // sacándolos del copal con su machete y las pintoras con sus pinceles; el árbol de copal.
  function alebrijes3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9710);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9710, 'town');
    const busy = [];
    const VIVO = ['#e8433a', '#2f6fb0', '#f2c230', '#2f8a5a', '#e84a8a', '#f07a3a', '#9b59b6', '#1fa3a3'];
    // un alebrije: cuerpo, patas, cabeza con orejas, cola y alas, pintado con puntitos (s = escala)
    const alebrije = (x, z, s, k, a = 0, y = T) => {
      const c = Math.cos(a), sn = Math.sin(a), P = (u, v) => [x + c * u + sn * v, z - sn * u + c * v], col = VIVO[k % 8];
      b.shape('oct1', V(x, y + .06 * s, z), V(.06 * s, .035 * s, .03 * s), C(col), { rot: E(0, a, 0) });
      for (const [u, v] of [[-.035, -.02], [.035, -.02], [-.035, .02], [.035, .02]]) { const [px, pz] = P(u * s, v * s); b.shape('box', V(px, y, pz), V(.01 * s, .045 * s, .01 * s), C(VIVO[(k + 3) % 8])); }
      const [hx, hz] = P(.065 * s, 0); b.shape('oct1', V(hx, y + .09 * s, hz), V(.03 * s, .028 * s, .026 * s), C(VIVO[(k + 1) % 8])); for (const d of [-1, 1]) { const [ex, ez] = P(.06 * s, d * .015 * s); b.shape('cone4', V(ex, y + .11 * s, ez), V(.008 * s, .03 * s, .008 * s), C(VIVO[(k + 4) % 8])); }
      const [tx, tz] = P(-.07 * s, 0); b.shape('box', V(tx, y + .08 * s, tz), V(.04 * s, .008 * s, .008 * s), C(VIVO[(k + 2) % 8]), { rot: E(0, a, .8) });
      if (s > 1.5) for (const d of [-1, 1]) { const [wx, wz] = P(0, d * .05 * s); b.shape('box', V(wx, y + .1 * s, wz), V(.06 * s, .004 * s, .05 * s), C(VIVO[(k + 5) % 8]), { rot: E(d * .5, a, 0) }); }
      for (let i = 0; i < (s > 1.5 ? 18 : 3); i++) { const u = (r() - .5) * .1 * s, v = (r() < .5 ? -1 : 1) * .031 * s, [px, pz] = P(u, v); b.shape('box', V(px, y + (.05 + r() * .025) * s, pz), V(.008 * s, .008 * s, .003), C(VIVO[(i + k + 2) % 8]), { rot: E(0, a, 0) }); }
    };
    b.shape('cyl12', V(.5, T - .004, .9), V(.85, .015, .8), C('#d8c4a0'));
    // el alebrije gigante en su base
    b.shape('cyl12', V(.5, T, .9), V(.3, .05, .2), C('#c8b898'));
    alebrije(.5, .9, 6, 2, .3, T + .05);
    busy.push({ x: .5, z: .9, r: .45 });
    for (let i = 0; i < 5; i++) { const a = 1.2 + i * .35; person(b, .5 + Math.cos(a) * .5, .9 + Math.sin(a) * .4, i); }
    // las mesas con alebrijes chicos, talladores y pintoras
    for (const [x, z, a] of [[-.05, .3, .5], [.6, .2, 0], [1.2, .4, -.5]]) {
      b.shape('box', V(x, T, z), V(.36, .07, .18), C('#8a6a48'), { rot: E(0, a, 0) });
      for (let k = 0; k < 5; k++) { const u = (k - 2) * .07; alebrije(x + Math.cos(a) * u, z - Math.sin(a) * u, .8, k + Math.round(x * 10), a + k, T + .07); }
      const px = x - Math.sin(a) * .16, pz = z - Math.cos(a) * .16; person(b, px, pz, 3); bar(b, V(px, T + .05, pz), V(px + Math.sin(a) * .07, T + .075, pz + Math.cos(a) * .07), .002, '#5a3a22');
      busy.push({ x, z, r: .22 });
    }
    // los troncos de copal y el árbol
    for (let k = 0; k < 4; k++) b.shape('cyl12', V(1.25 + (k % 2) * .1, T + .03, 1.1 + Math.floor(k / 2) * .08), V(.03, .16, .03), C('#c8a878'), { rot: E(0, 0, Math.PI / 2) });
    person(b, 1.15, 1.25, 1); tree(b, .1, T, 1.45, 2.2, r, '#7a9a4a'); busy.push({ x: 1.25, z: 1.15, r: .18 }, { x: .1, z: 1.45, r: .14 });
    gente(b, r, 4, () => { const x = -.1 + r() * 1.3, z = 1.35 + r() * .5; return inT3(x, z, .08) && !hits(busy, x, z) ? [x, z] : null; });
    fill3(b, r, busy, { step: .32, keep: .3, m: .07, plant: (x, z) => { if (r() < .35) house(b, x, T, z, .18, .14, .12, CASAS[Math.floor(r() * 7)], Math.atan2(.5 - x, .9 - z), r); else tree(b, x, T, z, 1.8, r, '#7a9a4a'); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Palenque de mezcal (rincón de 3) =====================
  // La tahona manda: el molino circular de piedra donde la rueda gigante, jalada por el caballo, da vueltas
  // machacando las piñas cocidas (se mueve); al lado, el horno de tierra cónico humeando, el montón de piñas de
  // agave, las tinas de madera fermentando y los alambiques de cobre bajo su techito; el agave espadín alrededor.
  function mezcal3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9720);
    floorBlend(g, T3, out3(nb, ['desert', 'desert', 'grass', 'desert', 'desert', 'field']), 9720, 'desert');
    const busy = [];
    const pina = (x, y, z, s = 1) => { b.shape('oct1', V(x, y + .03 * s, z), V(.04 * s, .035 * s, .04 * s), C(['#e8d090', '#c8a058', '#d8b870'][Math.floor(r() * 3)])); };
    // la tahona: el foso circular de piedra
    const tx = .45, tz = .9;
    b.shape('cyl12', V(tx, T, tz), V(.42, .06, .42), C('#a89a80')); b.shape('cyl12', V(tx, T + .002, tz), V(.36, .06, .36), C('#c8a868'));
    b.shape('cyl12', V(tx, T, tz), V(.05, .2, .05), C('#6a4a30'));
    busy.push({ x: tx, z: tz, r: .5 });
    // el horno de tierra y el montón de piñas
    const hx = 1.25, hz = .5;
    b.shape('cone8', V(hx, T, hz), V(.26, .18, .26), C('#8a6a48')); for (let k = 0; k < 6; k++) b.shape('ico0', V(hx + (r() - .5) * .3, T + .05, hz + (r() - .5) * .3), V(.04, .03, .04), C('#6a5040'));
    humo(b, r, hx, T + .18, hz, 4); busy.push({ x: hx, z: hz, r: .3 });
    for (let k = 0; k < 18; k++) { const a = r() * 6.283, d = r() * .18; pina(.0 + Math.cos(a) * d, T + (d < .08 ? .05 : 0), .55 + Math.sin(a) * d * .8, 1.1); }
    busy.push({ x: 0, z: .55, r: .25 });
    // las tinas de fermentación y los alambiques bajo el techito
    const ax = .5, az = .1;
    for (const [dx, dz] of [[-.4, -.12], [.4, -.12], [-.4, .15], [.4, .15]]) b.shape('box', V(ax + dx, T, az + dz), V(.02, .26, .02), C('#7a5a3a'));
    b.shape('box', V(ax, T + .26, az), V(.92, .02, .38), C('#a8a8a0'), { rot: E(.08, 0, 0) });
    for (let i = 0; i < 3; i++) { const x = ax - .3 + i * .12; b.shape('cyl12', V(x, T, az - .02), V(.05, .1, .05), C('#8a6040')); b.shape('cyl12', V(x, T + .1, az - .02), V(.045, .004, .045), C('#c8b070')); }
    for (let i = 0; i < 2; i++) { const x = ax + .15 + i * .18; b.shape('cyl12', V(x, T, az + .02), V(.05, .06, .05), C('#a85a34')); b.shape('oct1', V(x, T + .1, az + .02), V(.05, .05, .05), C('#c87a3a')); b.shape('cyl12', V(x, T + .15, az + .02), V(.012, .06, .012), C('#c87a3a')); bar(b, V(x, T + .2, az + .02), V(x + .08, T + .08, az + .12), .006, '#c87a3a'); }
    person(b, ax, az + .25, 2); busy.push({ x: ax, z: az, r: .5 });
    // el agave espadín alrededor, en hileras
    rows3(.3, .22, .1, (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0); for (let t = .08; t < L; t += .24) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; if (hits(busy, x, z, .05)) continue; agave(b, x, T, z, 1.6 + r() * .3, r); } });
    g.add(mesh(b));
    // la rueda de piedra y el caballo dando vueltas
    const wb = new Builder();
    wb.shape('cyl12', V(.18, .12, 0), V(.11, .07, .11), C('#8a8070'), { rot: E(0, 0, Math.PI / 2) });
    bar(wb, V(0, .17, 0), V(.42, .14, 0), .01, '#6a4a30');
    cow(wb, .45, 0, 0, Math.PI, r, true);
    const rueda = mesh(wb); rueda.position.set(tx, T + .02, tz); g.add(rueda);
    g.userData.update = t => { rueda.rotation.y = -t * .5; };
    g.userData.update(0);
    return g;
  }

  // ===================== Tapetes de lana (rincón de 3) =====================
  // Los tapetes mandan: colgados en los mecates del patio, los tapetes de lana con sus grecas y grecas de colores
  // naturales (grana cochinilla, añil, pericón); el telar de pedal grande con el tejedor; las ollas de tinte
  // hirviendo y las madejas secándose; la casa de Teotitlán con su corredor.
  function tapetes3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9730);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9730, 'town');
    const busy = [];
    const TINTE = ['#b8282e', '#2a3a7a', '#e8b030', '#5a3a2a', '#e8e0cc', '#7a2a5a', '#3a6a3a'];
    // un tapete colgado: rectángulo con franjas y un rombo en medio
    const tapete = (x, y, z, w, h, a, k) => {
      const c = Math.cos(a), s = Math.sin(a);
      b.shape('box', V(x, y, z), V(w, h, .006), C(TINTE[k % 7]), { rot: E(0, a, 0), sway: .2 });
      for (const f of [.12, .88]) b.shape('box', V(x - s * .004, y + h * f - .01, z - c * .004), V(w * .95, .02, .004), C(TINTE[(k + 2) % 7]), { rot: E(0, a, 0), sway: .2 });
      b.shape('box', V(x - s * .005, y + h * .5 - h * .15, z - c * .005), V(w * .3, h * .3, .004), C(TINTE[(k + 4) % 7]), { rot: E(0, a + 0, Math.PI / 4), sway: .2 });
      b.shape('box', V(x - s * .006, y + h * .5 - h * .07, z - c * .006), V(w * .14, h * .14, .004), C(TINTE[(k + 1) % 7]), { rot: E(0, a, Math.PI / 4), sway: .2 });
    };
    // la casa con su corredor
    const hx = .45, hz = .05;
    b.shape('box', V(hx, T, hz), V(.9, .24, .26), C('#e8c8a0')); b.shape('box', V(hx, T + .24, hz + .06), V(.96, .02, .42), C('#a8432e'));
    for (let i = 0; i < 5; i++) b.shape('box', V(hx - .4 + i * .2, T, hz + .25), V(.02, .24, .02), C('#7a5a3a'));
    for (let i = 0; i < 3; i++) tapete(hx - .3 + i * .3, T + .03, hz + .135, .2, .17, 0, i + 2);
    busy.push({ x: hx, z: hz, r: .5 });
    // los mecates con tapetes en el patio
    for (const [x0, z0, x1, z1] of [[-.25, .6, .75, .55], [.0, 1.05, 1.1, .95], [-.1, 1.55, .6, 1.8]]) {
      for (const [x, z] of [[x0, z0], [x1, z1]]) b.shape('box', V(x, T, z), V(.018, .36, .018), C('#8a6a4a'));
      bar(b, V(x0, T + .35, z0), V(x1, T + .35, z1), .003, '#d9c8a8');
      const L = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0), n = Math.floor(L / .25);
      for (let i = 0; i < n; i++) { const f = (i + .5) / n; tapete(x0 + (x1 - x0) * f, T + .08, z0 + (z1 - z0) * f, .2, .26, a, i + Math.round(x0 * 10) + 7); }
      busyLine(busy, x0, z0, x1, z1, .1);
    }
    // el telar de pedal con el tejedor
    const lx = 1.3, lz = .5;
    for (const [dx, dz] of [[-.13, -.1], [.13, -.1], [-.13, .1], [.13, .1]]) b.shape('box', V(lx + dx, T, lz + dz), V(.02, .3, .02), C('#6a4a30'));
    b.shape('box', V(lx, T + .3, lz), V(.3, .02, .22), C('#6a4a30')); b.shape('box', V(lx, T + .08, lz), V(.24, .2, .006), C(TINTE[0])); for (let k = 0; k < 4; k++) b.shape('box', V(lx, T + .1 + k * .045, lz + .004), V(.22, .012, .003), C(TINTE[(k + 2) % 7]));
    person(b, lx, lz + .16, 3); busy.push({ x: lx, z: lz, r: .22 });
    // las ollas de tinte y las madejas
    for (let i = 0; i < 3; i++) { const x = 1.0 + i * .14, z = 1.3; b.shape('cyl12', V(x, T, z), V(.05, .07, .05), C('#5a4a3a')); b.shape('cyl12', V(x, T + .07, z), V(.044, .004, .044), C(TINTE[i])); humo(b, r, x, T + .1, z, 2); }
    for (let i = 0; i < 6; i++) b.shape('cyl12', V(.95 + i * .07, T + .2, 1.55), V(.02, .06, .02), C(TINTE[i % 7]));
    bar(b, V(.9, T + .25, 1.55), V(1.35, T + .25, 1.55), .003, '#8a6a4a');
    busy.push({ x: 1.15, z: 1.4, r: .25 });
    gente(b, r, 5, () => { const x = -.1 + r() * 1.3, z = .75 + r() * 1.2; return inT3(x, z, .08) && !hits(busy, x, z) ? [x, z] : null; });
    fill3(b, r, busy, { step: .32, keep: .3, m: .07, plant: (x, z) => { if (r() < .4) agave(b, x, T, z, 1.5, r); else tree(b, x, T, z, 1.8, r, '#7a9a4a'); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Molino de chocolate (rincón de 3) =====================
  // El molino manda (rehecho 1 dic): la tienda-molino con su fachada roja y amarilla, el letrero y el mostrador
  // abierto, y adentro la fila de molinos de colores moliendo; al frente, la olla grande de chocolate humeando
  // con su molinillo, las señoras moliendo el cacao en metate de rodillas, las torres de tablillas de chocolate y
  // los costales de cacao abiertos; la mesa donde la gente toma su taza con pan de yema; el árbol de cacao con
  // sus mazorcas.
  function chocolate3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9740);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9740, 'town');
    const busy = [];
    const MOL = ['#c8352e', '#2f8a5a', '#f2c230', '#2f6fb0'], CHOCO = '#5a2e1e', CH2 = '#6a3a26';
    b.shape('cyl12', V(.5, T - .004, .95), V(.85, .015, .8), C('#d8c8a8'));
    // la tienda-molino: fachada, letrero, mostrador y los molinos adentro
    const hx = .45, hz = .12, W = 1.05;
    b.shape('box', V(hx, T, hz - .06), V(W, .42, .32), C('#f2e0c0'));
    b.shape('box', V(hx, T, hz + .102), V(W + .01, .06, .004), C('#c8352e'));
    b.shape('box', V(hx, T + .3, hz + .104), V(W * .8, .08, .006), C('#f2c230')); for (let i = 0; i < 9; i++) b.shape('box', V(hx - .3 + i * .075, T + .32, hz + .108), V(.045, .04, .003), C('#c8352e'));
    b.shape('box', V(hx, T + .06, hz + .104), V(W * .86, .22, .004), C('#3a2a22'));
    for (let i = 0; i < 4; i++) { const x = hx - .36 + i * .24, col = MOL[i]; b.shape('box', V(x, T + .06, hz + .03), V(.1, .12, .1), C(col)); b.shape('cyl12', V(x, T + .18, hz + .03), V(.05, .06, .05), C('#c8c8c8')); b.shape('cone8', V(x, T + .24, hz + .03), V(.06, .05, .06), C(col)); }
    b.gable(hx, T + .42, hz - .06, W + .06, .38, .1, C('#b8543a'), 0);
    b.shape('box', V(hx, T, hz + .2), V(W * .8, .1, .1), C('#8a5a3a')); for (let k = 0; k < 10; k++) b.shape('box', V(hx - .38 + k * .085, T + .1, hz + .2), V(.06, .012, .07), C(k % 2 ? CHOCO : CH2));
    for (let i = 0; i < 3; i++) person(b, hx - .3 + i * .3, hz + .08, i + 2, .0);
    busy.push({ x: hx, z: hz, r: .58 });
    // la olla grande de chocolate con su molinillo
    const ox = .2, oz = .72;
    b.shape('cyl12', V(ox, T, oz), V(.15, .07, .15), C('#a85a34')); b.shape('box', V(ox, T + .02, oz + .14), V(.06, .04, .02), C('#e8603a'));
    b.shape('oct1', V(ox, T + .17, oz), V(.15, .12, .15), C('#b8643a')); b.shape('cyl12', V(ox, T + .26, oz), V(.09, .02, .09), C('#b8643a')); b.shape('cyl12', V(ox, T + .28, oz), V(.08, .004, .08), C('#c8a080'));
    b.shape('cyl12', V(ox + .02, T + .27, oz), V(.008, .22, .008), C('#a0703f')); b.shape('oct1', V(ox + .02, T + .29, oz), V(.025, .02, .025), C('#a0703f'));
    humo(b, r, ox, T + .32, oz, 4); person(b, ox + .18, oz + .05, 4);
    busy.push({ x: ox, z: oz, r: .24 });
    // las señoras moliendo en metate
    for (let i = 0; i < 3; i++) { const x = .55 + i * .22, z = .72; b.shape('box', V(x, T + .02, z), V(.13, .02, .08), C('#6a6a62'), { rot: E(.25, 0, 0) }); for (const s of [-1, 1]) b.shape('box', V(x + s * .05, T, z + .03), V(.015, .04, .015), C('#5a5a52')); b.shape('cyl12', V(x, T + .05, z), V(.012, .1, .012), C('#7a7a70'), { rot: E(0, 0, Math.PI / 2) }); b.shape('box', V(x, T + .055, z - .02), V(.07, .004, .04), C(CHOCO)); person(b, x, z + .1, i + 1, -.02); }
    busy.push({ x: .77, z: .72, r: .32 });
    // las torres de tablillas y los costales de cacao
    for (let i = 0; i < 4; i++) { const x = 1.2 + (i % 2) * .12, z = .5 + Math.floor(i / 2) * .12; for (let k = 0; k < 5; k++) b.shape('box', V(x, T + k * .018, z), V(.08, .016, .05), C(k % 2 ? CHOCO : CH2), { rot: E(0, k * .2, 0) }); }
    for (let i = 0; i < 4; i++) { const x = 1.15 + i * .1, z = .85; b.shape('cyl12', V(x, T, z), V(.045, .09, .045), C('#c8b088')); b.shape('cyl12', V(x, T + .09, z), V(.04, .006, .04), C('#7a4a2a')); for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (r() - .5) * .05, T + .1, z + (r() - .5) * .05), V(.01, .006, .008), C('#6a3a26')); }
    busy.push({ x: 1.25, z: .65, r: .3 });
    // la mesa larga con tazas y pan de yema
    const mx = .45, mz = 1.25;
    b.shape('box', V(mx, T, mz), V(.75, .07, .17), C('#e8433a')); b.shape('box', V(mx, T + .07, mz), V(.76, .004, .18), C('#f2c230'));
    for (let i = 0; i < 6; i++) { const x = mx - .3 + i * .12; b.shape('cyl12', V(x, T + .074, mz - .04), V(.016, .025, .016), C('#fbf6ec')); b.shape('cyl12', V(x, T + .1, mz - .04), V(.013, .004, .013), C(CH2)); b.shape('oct1', V(x + .03, T + .085, mz + .04), V(.025, .014, .02), C('#e8b060')); for (const s of [-1, 1]) person(b, x, mz + s * .14, i + (s > 0 ? 3 : 0)); }
    busy.push({ x: mx, z: mz, r: .45 });
    // el árbol de cacao con sus mazorcas
    const cx = 1.0, cz = 1.45;
    b.shape('trunk', V(cx, T, cz), V(.02, .1, .02), C('#6a4a30')); b.shape('oct1', V(cx, T + .2, cz), V(.14, .1, .14), C('#3f7a3a'));
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; b.shape('oct1', V(cx + Math.cos(a) * .04, T + .06 + (i % 3) * .03, cz + Math.sin(a) * .04), V(.015, .025, .015), C(['#e8a030', '#c8432e', '#d8c040'][i % 3])); }
    busy.push({ x: cx, z: cz, r: .16 });
    fill3(b, r, busy, { step: .32, keep: .28, m: .07, plant: (x, z) => { if (r() < .35) house(b, x, T, z, .18, .14, .12, CASAS[Math.floor(r() * 7)], Math.atan2(.5 - x, .9 - z), r); else jacaranda(b, x, z, 1, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Pasillo de tlayudas (rincón de 3) =====================
  // El humo manda (rehecho 1 dic): el pasillo de humo del mercado, techado con su armazón de fierro y lámina, y
  // las columnas de humo que salen por la linternilla del techo; a los dos lados, las carnicerías con cortinas de
  // tasajo, cecina y chorizo colgando, y frente a ellas la fila de anafres de carbón con las carnes y las tlayudas
  // en la parrilla, las cocineras abanicando; en medio, el mar de gente escogiendo y las mesas largas al fondo.
  function tlayudas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9750);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9750, 'town');
    const busy = [];
    const A = [-.15, .25], B = [1.3, 1.25], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L, nx = -uz, nz = ux, ang = Math.atan2(uz, ux);
    const P = (t, o) => [A[0] + ux * t + nx * o, A[1] + uz * t + nz * o];
    const WP = .46, H = .48;
    strip(b, ...A, ...B, WP * 2 + .1, '#c8b8a0', T + .002, .01);
    // el armazón del techo: columnas, cerchas y la lámina de los lados; linternilla abierta en medio
    for (let t = 0; t <= L + .01; t += L / 5) for (const s of [-1, 1]) { const [x, z] = P(t, s * WP); b.shape('box', V(x, T, z), V(.03, H, .03), C('#4f6a6a')); }
    for (let t = 0; t <= L + .01; t += L / 5) { const [x0, z0] = P(t, -WP), [x1, z1] = P(t, WP), [xm, zm] = P(t, 0); bar(b, V(x0, T + H, z0), V(xm, T + H + .14, zm), .008, '#4f6a6a'); bar(b, V(x1, T + H, z1), V(xm, T + H + .14, zm), .008, '#4f6a6a'); }
    for (const s of [-1, 1]) { const [x0, z0] = P(0, s * WP * .62), [x1, z1] = P(L, s * WP * .62); seg(b, x0, z0, x1, z1, WP * .75, .012, '#b8b8b0', T + H + .045); }
    // las carnicerías con las cortinas de tasajo y chorizo
    const CARNE = ['#a8322a', '#c8432e', '#8a2a22', '#b8503a'];
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const t = .15 + i * (L - .3) / 4, [x, z] = P(t, s * (WP - .08));
      b.shape('box', V(x, T, z), V(.2, .1, .12), C('#e8e8e0'), { rot: E(0, -ang, 0) });
      bar(b, V(x - ux * .1, T + .36, z - uz * .1), V(x + ux * .1, T + .36, z + uz * .1), .004, '#5a5a5a');
      for (let k = 0; k < 7; k++) { const f = (k - 3) * .028; b.shape('box', V(x + ux * f, T + .22, z + uz * f), V(.014, .14 + (k % 3) * .02, .006), C(CARNE[k % 4]), { rot: E(0, -ang, 0), sway: .2 }); }
      for (let k = 0; k < 3; k++) b.shape('oct1', V(x + ux * (k - 1) * .06, T + .2, z + uz * (k - 1) * .06 - s * .02), V(.012, .03, .012), C('#a8322a'));
    }
    // la fila de anafres con carne y tlayudas, con su humo que sube por la linternilla
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const t = .15 + i * (L - .3) / 4, [x, z] = P(t, s * (WP - .26));
      b.shape('box', V(x, T, z), V(.14, .11, .12), C('#5a4a3a'), { rot: E(0, -ang, 0) }); b.shape('box', V(x, T + .11, z), V(.13, .006, .11), C('#2a2a2a'), { rot: E(0, -ang, 0) });
      b.shape('oct1', V(x, T + .114, z), V(.025, .006, .015), C('#e8603a'));
      if (i % 2) b.shape('cyl12', V(x + ux * .02, T + .118, z), V(.055, .004, .055), C('#d8a858')); else for (let k = 0; k < 3; k++) b.shape('box', V(x + ux * (k - 1) * .035, T + .118, z), V(.03, .006, .08), C(CARNE[k]), { rot: E(0, -ang, 0) });
      person(b, x + nx * s * .09, z + nz * s * .09, i + (s > 0 ? 2 : 0));
      for (let k = 0; k < 4; k++) b.shape('oct1', V(x + (r() - .5) * .04 - nx * s * k * .05, T + .16 + k * .11, z + (r() - .5) * .04 - nz * s * k * .04), V(.04 + k * .016, .03 + k * .01, .04 + k * .016), C(k % 2 ? '#ecebe6' : '#e2e0da'), { sway: .8 });
    }
    // la gente en el pasillo y las mesas largas al fondo
    gente(b, r, 16, () => { const t = .05 + r() * (L - .5), [x, z] = P(t, (r() - .5) * .2); return [x, z]; });
    const [tx, tz] = P(L - .12, 0);
    for (const s of [-1, 1]) { const [x, z] = [tx + nx * s * .13, tz + nz * s * .13]; b.shape('box', V(x, T, z), V(.08, .07, .5), C(['#e8433a', '#2fa3d9'][s > 0 ? 1 : 0]), { rot: E(0, -ang, 0) }); for (let k = 0; k < 4; k++) person(b, x + ux * (k - 1.5) * .11 + nx * s * .07, z + uz * (k - 1.5) * .11 + nz * s * .07, k + 1); }
    busyLine(busy, ...A, ...B, WP + .12);
    fill3(b, r, busy, { step: .34, keep: .22, m: .07, plant: (x, z) => { if (r() < .4) house(b, x, T, z, .18, .14, .12, CASAS[Math.floor(r() * 7)], Math.atan2(.5 - x, .9 - z), r); else jacaranda(b, x, z, 1, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  return {
    oax_montealban7: { name: 'Monte Albán · 7', cells: FLOWER7, make: montealban7 },
    oax_hierve7: { name: 'Hierve el Agua · 7', cells: FLOWER7, make: hierve7 },
    oax_tule7: { name: 'Árbol del Tule · 7', cells: FLOWER7, make: tule7 },
    oax_santodomingo7: { name: 'Santo Domingo de Guzmán · 7', cells: FLOWER7, make: santodomingo7 },
    oax_mitla7: { name: 'Mitla · 7', cells: FLOWER7, make: mitla7 },
    oax_guelaguetza7: { name: 'La Guelaguetza · 7', cells: FLOWER7, make: guelaguetza7 },
    oax_soledad7: { name: 'Basílica de la Soledad · 7', cells: FLOWER7, make: soledad7 },
    oax_puerto7: { name: 'Puerto Escondido · 7', cells: FLOWER7, make: puerto7 },
    oax_mazunte7: { name: 'Mazunte · 7', cells: FLOWER7, make: mazunte7 },
    oax_huatulco7: { name: 'Bahías de Huatulco · 7', cells: FLOWER7, make: huatulco7 },
    oax_chacahua7: { name: 'Lagunas de Chacahua · 7', cells: FLOWER7, make: chacahua7 },
    oax_cuilapam7: { name: 'Ex convento de Cuilapam · 7', cells: FLOWER7, make: cuilapam7 },
    oax_yagul7: { name: 'Yagul · 7', cells: FLOWER7, make: yagul7 },
    oax_mancomunados7: { name: 'Pueblos Mancomunados · 7', cells: FLOWER7, make: mancomunados7 },
    oax_calenda7: { name: 'La calenda · 7', cells: FLOWER7, make: calenda7 },
    oax_barronegro3: { name: 'Barro negro · 3', cells: T3, make: barronegro3 },
    oax_alebrijes3: { name: 'Taller de alebrijes · 3', cells: T3, make: alebrijes3 },
    oax_mezcal3: { name: 'Palenque de mezcal · 3', cells: T3, make: mezcal3 },
    oax_tapetes3: { name: 'Tapetes de lana · 3', cells: T3, make: tapetes3 },
    oax_chocolate3: { name: 'Molino de chocolate · 3', cells: T3, make: chocolate3 },
    oax_tlayudas3: { name: 'Pasillo de tlayudas · 3', cells: T3, make: tlayudas3 },
  };
}
