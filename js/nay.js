// Un solo archivo por estado (5 dic): aquí están todas las joyas y rincones de Nayarit, hechos a mano (joyas de 7,
// rincones de 3; ids de estados-piezas.js con su huella: nay_marietas7, nay_chaquira3…). La costa del Pacífico con
// sus islas volcánicas, bahías y pueblos de surf; los esteros y manglares de San Blas; la isla de Mexcaltitán; los
// volcanes, la laguna en el cráter y la cantera de Tepic y Jala. El monumento manda, con espacio abierto y gente; la
// pieza va llena pero sin relleno diminuto y apretado (la tinta solo marca siluetas); orillas que no se notan.
// Herramientas comunes en mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { palm, palapa, foam, mangrove, turtle, fir, papelPicado, house, cornLite, agave, bigLeaf } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7, PACIFICO, VOLC } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste (los tramos de engine.js)
const SIDE = (...t) => k => t[k];
const TP = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const COSTA = SIDE('beach', 'beach', 'beach', 'beach', 'grass', 'beach');
const PLAYA = SIDE('beach', 'beach', 'beach', 'beach', 'beach', 'beach');
const LAGUNA = SIDE('water', 'water', 'water', 'water', 'water', 'water');
const MONTE = SIDE('grass', 'forest', 'grass', 'forest', 'grass', 'grass');
const BOSQUE = SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass');
const CAMPO = SIDE('field', 'field', 'grass', 'field', 'town', 'field');
const SELVA = SIDE('jungle', 'jungle', 'grass', 'jungle', 'water', 'jungle');
const TOVARA = SIDE('jungle', 'water', 'jungle', 'jungle', 'water', 'jungle');
const PIEDRA = ['#b8ad98', '#a89c86', '#c4b8a2', '#9c907a'];
const CANT = '#f2ede2', CANT2 = '#d8cdb8', AMAR = '#f2c84a', GRIS = '#a8a49a', GRIS2 = '#8f8b82', OSCURO = '#3a2e26';
const CASAS = ['#f2c230', '#e8846a', '#7fc4d4', '#f4b6c8', '#a6d8a0', '#c8b4e0', '#fbfaf6', '#e8433a', '#2fa3d9'];
const COLOR = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#e84a8a', '#9b59b6', '#fbf6ec'];
const TEJA = '#b5553a', TEJA2 = '#a4482f';

export function nayPiezas(K) {
  const { T, mesh, floorBlend, person, strip, parkTree } = K;
  const { inF, hits, outerOf, grove, busyLine, humo, banca, iglesia, kiosko, fuente, stall, lava, T3, inT3, out3, fill3, gente,
    cunas, conMar, puntos, puntos3, YW, YB, sombrilla, selva, mancha, ondula, lado, arcos, globero, lancha, cayuco, garza, pelicano, cocodrilo,
    junto, pacifico, estero, roca, pena, piquero, fragata, volando, casaTeja, tabla, surfista, nadador, paseo, canon } = manoKit(K);

  // ---------- reusables de Nayarit (los de costa pasaron a mano-kit: pacifico, pena, piquero, casaTeja, tabla…) ----------
  // lo que crece en la orilla según el terreno
  const planta = (b, r, busy, at, yy) => (x, z) => {
    const y = typeof yy === 'function' ? yy(x, z) : yy, t = at ? at(x, z) : 'grass';
    if (t === 'jungle') selva(b, r, x, z, y);
    else if (t === 'beach') { if (r() < .6) palm(b, x, YB, z, 1.2 + r() * .3, r); else return; }
    else if (t === 'forest') { if (r() < .55) fir(b, x, y, z, 1.4 + r() * .4, r); else tree(b, x, y, z, 1.9 + r() * .4, r, ['#5a7a40', '#647f44', '#4f6f3a'][Math.floor(r() * 3)]); }
    else if (t === 'field') { if (r() < .4) tree(b, x, y, z, 1.6, r, '#6a8a48'); else return; }
    else if (t === 'water' || t === 'sea') return;
    else if (t === 'town') { if (r() < .5) casaTeja(b, r, x, z, Math.atan2(-x, -z)); else tree(b, x, y, z, 1.8, r, '#5f8a44'); }
    else { if (r() < .4) tree(b, x, y, z, 1.8, r, '#6a8a48'); else if (r() < .35) palm(b, x, y, z, 1.2, r); else return; }
    busy.push({ x, z, r: .11 });
  };
  const orilla = (b, r, busy, test, { at = null, keep = .6, y = T, m = .05, step = .26 } = {}) => grove(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const orilla3 = (b, r, busy, test, { at = null, keep = .6, y = T, m = .06, step = .26 } = {}) => fill3(b, r, busy, { step, keep, m,
    test: (x, z) => test(x, z) && r() < mancha(x, z) * (inT3(x, z, .35) ? 1 : .5), plant: planta(b, r, busy, at, y) });
  const suelto = (b, r, busy, test, plant, { keep = .5, step = .32, m = .08 } = {}) => grove(b, r, busy, { step, keep, m, test: (x, z) => test(x, z) && r() < mancha(x, z) * (inF(x, z, .45) ? 1 : .5), plant: (x, z) => { plant(x, z); busy.push({ x, z, r: .13 }); } });
  const loma = LOM => (x, z) => { let m = 0; for (const [lx, lz, rx, rz, h] of LOM) { const d = Math.hypot((x - lx) / rx, (z - lz) / rz); if (d < 1) m = Math.max(m, h * Math.sqrt(1 - d * d)); } return m; };
  const lomas = (b, LOM) => { for (const [x, z, rx, rz, h, col] of LOM) b.shape('ico2', V(x, T - .01, z), V(rx, h, rz), C(col)); return loma(LOM); };

  // ===================== Islas Marietas =====================
  // La Playa del Amor manda (la Playa Escondida): la isla de roca volcánica con el cráter abierto al cielo y, al
  // fondo del hoyo, la playita redonda de arena con los bañistas; se llega nadando por el túnel que corta la roca
  // hasta el mar, por donde entra la fila de nadadores con chaleco naranja detrás del guía. Encima de la isla, el
  // copete verde con los piqueros de patas azules; las fragatas volando; enfrente la islita con su arco de roca; las
  // lanchas de paseo esperando y los kayaks; el Pacífico azul con su espuma alrededor de las rocas.
  function marietas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12100);
    const A = .35, ca = Math.cos(A), sa = Math.sin(A), IX = -.2, IZ = -.35;
    const iso = (x, z) => { const u = (x - IX) * ca + (z - IZ) * sa, v = -(x - IX) * sa + (z - IZ) * ca; return Math.hypot(u / 1.55, v / .95); };
    const KX = .05, KZ = -.3, KR = .42; // el cráter
    const DX = .32, DZ = .95, dl = Math.hypot(DX, DZ), ux = DX / dl, uz = DZ / dl; // el túnel hacia el mar
    const tunel = (x, z) => { const t = (x - KX) * ux + (z - KZ) * uz; if (t < 0 || t > 1.35) return false; return Math.abs(-(x - KX) * uz + (z - KZ) * ux) < .11; };
    const RX = 1.45, RZ = 1.2; // la islita del arco
    const W = cunas(FLOWER7, (x, z) => iso(x, z) < 1.02 ? 'beach' : 'sea'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, PLAYA, W.piso), 12100, W.piso);
    const busy = [], mar = (x, z) => iso(x, z) > 1 && Math.hypot(x - RX, z - RZ) > .36;
    for (const [x, z] of puntos(.3, r)) { if (!mar(x, z)) continue; const k = iso(x, z) < 1.25 ? 0 : iso(x, z) < 1.6 ? 1 : 2 + (r() < .4 ? 1 : 0); if (r() < .55) b.shape('cyl6', V(x, YW + .003, z), V(.2 + r() * .08, .003, .16 + r() * .06), C(PACIFICO[k])); }
    // la isla: bloques de roca que suben hacia el centro, con el hoyo del cráter y el túnel
    const alto = (x, z) => { const e = iso(x, z); return .1 + .34 * Math.sqrt(Math.max(0, 1 - e * e)) + .04 * Math.sin(x * 7 + z * 5); };
    for (const [x, z] of puntos(.16, r)) {
      const e = iso(x, z), dk = Math.hypot(x - KX, z - KZ);
      if (e > .98 || dk < KR || tunel(x, z)) continue;
      const h = alto(x, z), borde = e > .82 || dk < KR + .12, top = T + h;
      b.shape('box', V(x, YW - .02, z), V(.17, top - YW + .02, .17), C(VOLC[Math.floor(r() * 4)]), { rot: E(0, r() * .3, 0) });
      b.shape('box', V(x, top, z), V(.165, .012, .165), C(borde ? '#8a7e6c' : ['#7a9a4a', '#6f9044', '#86a454'][Math.floor(r() * 3)]));
      if (e > .85 && r() < .5) { roca(b, r, x + (x - IX) * .12, z + (z - IZ) * .12); foam(b, x + (x - IX) * .18, YW + .004, z + (z - IZ) * .18, .1, Math.atan2(x - IX, z - IZ) + 1.57); }
    }
    busy.push({ x: IX, z: IZ, r: 1.0 }, { x: IX - .9, z: IZ - .3, r: .7 }, { x: IX + .9, z: IZ + .3, r: .6 });
    // el techo de roca sobre la boca del túnel (de afuera se ve el arco) y las paredes del cráter cortadas
    const BX = KX + ux * 1.05, BZ = KZ + uz * 1.05, h0 = alto(BX, BZ);
    b.shape('box', V(BX, T + h0 * .45, BZ), V(.32, h0 * .55 + .04, .14), C(VOLC[1]), { rot: E(0, Math.atan2(ux, uz), 0) });
    b.shape('box', V(BX, T + h0 + .0, BZ), V(.3, .012, .13), C('#7a9a4a'), { rot: E(0, Math.atan2(ux, uz), 0) });
    for (let k = 0; k < 18; k++) { const a = k / 18 * 6.283, x = KX + Math.cos(a) * (KR - .02), z = KZ + Math.sin(a) * (KR - .02); if (tunel(x, z)) continue; b.shape('box', V(x, YW, z), V(.09, alto(x, z) + T - YW - .03, .05), C(VOLC[k % 4]), { rot: E(0, -a + 1.57, (r() - .5) * .15) }); }
    // la playa escondida al fondo del hoyo: arena, el agua que entra por el túnel y los bañistas
    b.shape('cyl12', V(KX, YW - .01, KZ), V(KR - .03, YB - YW + .01, KR - .03), C('#ecd9a8'));
    b.shape('cyl12', V(KX + ux * .18, YB + .001, KZ + uz * .18), V(.22, .004, .17), C('#6ac8c8'), { rot: E(0, Math.atan2(ux, uz), 0) });
    for (let t = .1; t < 1.35; t += .1) { const x = KX + ux * (KR + t * .7), z = KZ + uz * (KR + t * .7); if (t * .7 + KR < 1.3) b.shape('box', V(x, YW + .002, z), V(.2, .003, .1), C('#5fbcc4'), { rot: E(0, Math.atan2(ux, uz), 0) }); }
    for (const [dx, dz, i] of [[-.22, -.12, 0], [-.12, -.25, 3], [.05, -.3, 5], [-.25, .05, 2], [.18, -.2, 1]]) person(b, KX + dx, KZ + dz, i, YB - T);
    for (const [dx, dz] of [[-.18, -.2], [-.02, -.22]]) b.shape('box', V(KX + dx, YB + .001, KZ + dz), V(.06, .003, .1), C(COLOR[Math.floor(r() * 6)]), { rot: E(0, .4, 0) });
    // la fila de nadadores con chaleco que entra por el túnel detrás del guía
    for (let i = 0; i < 8; i++) { const t = KR + .25 + i * .14, x = KX + ux * t + Math.sin(i * 1.7) * .02, z = KZ + uz * t; if (iso(x, z) > 1.45) break; nadador(b, x, z); }
    // copete verde con piqueros, y fragatas volando
    let np = 0; for (let i = 0; i < 60 && np < 18; i++) { const x = IX + (r() - .5) * 2.6, z = IZ + (r() - .5) * 1.8, e = iso(x, z); if (e > .78 || Math.hypot(x - KX, z - KZ) < KR + .08 || tunel(x, z)) continue; piquero(b, x, T + alto(x, z) + .01, z, r() * 6.283); np++; }
    for (let i = 0; i < 9; i++) { const a = r() * 6.283, d = .3 + r() * 1.2; volando(b, IX + Math.cos(a) * d * 1.3, T + .75 + r() * .35, IZ + Math.sin(a) * d * .8, r() * 6.283, i % 3 ? '#26262c' : '#fbfaf6'); }
    // la islita del arco: dos pilares de roca con su puente encima y su piquero
    for (const [dx, dz] of [[-.16, -.06], [.16, .06]]) b.shape('box', V(RX + dx, YW - .02, RZ + dz), V(.14, .34, .16), C(VOLC[Math.floor(r() * 4)]), { rot: E(0, .35, 0) });
    b.shape('box', V(RX, T + .16, RZ), V(.48, .1, .18), C(VOLC[2]), { rot: E(0, .35, 0) }); b.shape('box', V(RX, T + .26, RZ), V(.44, .012, .16), C('#7a9a4a'), { rot: E(0, .35, 0) });
    for (let k = 0; k < 4; k++) { roca(b, r, RX + (r() - .5) * .6, RZ + (r() - .5) * .5, 1.1); piquero(b, RX - .15 + k * .1, T + .27, RZ - .02 + k * .03, r() * 6); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; foam(b, RX + Math.cos(a) * .36, YW + .004, RZ + Math.sin(a) * .3, .1, a + 1.57); }
    busy.push({ x: RX, z: RZ, r: .4 });
    // las lanchas de paseo esperando, los kayaks y otras rocas sueltas
    for (const [x, z, a, col] of [[1.1, .2, 2.4, '#fbfaf6'], [.4, 2.05, 1.2, '#2fa3d9'], [-1.5, 1.2, .5, '#e8433a'], [-2.0, -.1, 2.9, '#f2c230']]) if (mar(x, z) && inF(x, z, .15)) paseo(b, x, z, a, col, 3);
    for (const [x, z, a] of [[-.6, 1.3, .3], [-.85, 1.55, .5], [1.9, -.2, 1.2]]) if (mar(x, z) && inF(x, z, .1)) { b.shape('box', V(x, YW + .004, z), V(.035, .02, .17), C(COLOR[Math.floor(r() * 6)]), { rot: E(0, a, 0) }); person(b, x, z, 2, YW - T); }
    for (let i = 0; i < 10; i++) { const x = -2.3 + r() * 4.6, z = -2.3 + r() * 4.6; if (!inF(x, z, .1) || !mar(x, z) || iso(x, z) < 1.2 || hits(busy, x, z, .1)) continue; roca(b, r, x, z, 1.2); foam(b, x + .06, YW + .004, z + .06, .09, r() * 6); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Mexcaltitán =====================
  // La isla manda: el pueblo redondo en medio de la laguna, con su calle de la vuelta y las dos calles en cruz que
  // se juntan en la plaza; al centro el templo de San Pedro y San Pablo, el kiosko y el museo; las casas de teja
  // con sus banquetas altas, y en temporada de lluvias una calle hecha canal con su canoa. Alrededor, la laguna con
  // los manglares, los pescadores tirando la atarraya desde el cayuco, el embarcadero con las pangas, las garzas y
  // el camarón secándose al sol en la orilla.
  function mexcaltitan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12110);
    const IR = 1.48; // radio del pueblo
    const W = cunas(FLOWER7, (x, z) => Math.hypot(x, z) < 1.6 ? 'town' : 'water'), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => LAGUNA(k)), 12110, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    estero(b, r, at);
    // la orilla de la isla: el borde de piedra y el andador
    for (let k = 0; k < 40; k++) { const a = k / 40 * 6.283, x = Math.cos(a) * IR, z = Math.sin(a) * IR; b.shape('box', V(x, YW - .02, z), V(.26, T - YW + .03, .08), C(PIEDRA[k % 4]), { rot: E(0, -a + 1.57, 0) }); }
    // la calle de la vuelta y las calles en cruz (la del sur, canal en tiempo de lluvias)
    const RR = 1.02, CW = .15;
    for (let k = 0; k < 32; k++) { const a0 = k / 32 * 6.283, a1 = (k + 1) / 32 * 6.283; strip(b, Math.cos(a0) * RR, Math.sin(a0) * RR, Math.cos(a1) * RR, Math.sin(a1) * RR, CW, '#e2d6bc', T + .002); }
    strip(b, -IR + .05, 0, IR - .05, 0, CW, '#e2d6bc', T + .002); strip(b, 0, -IR + .05, 0, -.3, CW, '#e2d6bc', T + .002);
    b.shape('box', V(0, T - .03, (.3 + IR) / 2), V(CW, .035, IR - .3), C('#7aa8a0'));
    cayuco(b, 0, T - .005, .9, 0, 1);
    for (const sd of [-1, 1]) for (let z = .35; z < IR - .1; z += .12) b.shape('box', V(sd * (CW / 2 + .03), T, z), V(.06, .03, .11), C('#d8ccb4'));
    busyLine(busy, -IR, 0, IR, 0, .12); busyLine(busy, 0, -IR, 0, IR, .12);
    for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283; busy.push({ x: Math.cos(a) * RR, z: Math.sin(a) * RR, r: .12 }); }
    // la plaza con el templo de San Pedro y San Pablo, el kiosko y el museo
    b.shape('cyl12', V(0, T + .001, 0), V(.42, .008, .42), C('#e8dcc4'));
    iglesia(b, 0, -.52, { w: .26, l: .42, h: .22, col: '#f6f0e2', trim: '#d8c4a0', front: '#f2e8d4', dome: '#e8c86a', roof: '#d8ccb4', towers: 1, th: .5, tw: .1, r });
    kiosko(b, 0, .02, .62, '#c8553a');
    for (const [x, z, a] of [[-.3, .2, 1.2], [.3, .2, -1.2], [-.28, -.2, 1.9], [.28, -.2, -1.9]]) banca(b, x, z, a);
    for (const [x, z] of [[-.34, -.05], [.34, -.05], [-.18, .32], [.18, .32]]) { parkTree(b, x, z, .8, r); }
    const MX = .55, MZ = .5; b.shape('box', V(MX, T, MZ), V(.28, .16, .2), C('#f2c8a0')); b.shape('box', V(MX, T + .16, MZ), V(.3, .02, .22), C(CANT2)); for (let k = 0; k < 3; k++) b.shape('box', V(MX - .08 + k * .08, T, MZ - .101), V(.04, .1, .004), C('#5a3a2a'));
    busy.push({ x: 0, z: -.5, r: .3 }, { x: 0, z: 0, r: .3 }, { x: MX, z: MZ, r: .18 });
    gente(b, r, 16, () => { const a = r() * 6.283, d = r() * .4; const x = Math.cos(a) * d, z = Math.sin(a) * d; return hits(busy, x, z, -.18) ? null : [x, z]; });
    gente(b, r, 10, () => { const a = r() * 6.283, x = Math.cos(a) * RR, z = Math.sin(a) * RR; return z > .2 && Math.abs(x) < .1 ? null : [x, z]; });
    // las casas de teja en las manzanas, de cara a la calle
    for (const [x, z] of puntos(.2, r)) {
      const d = Math.hypot(x, z); if (d > IR - .14 || d < .45 || hits(busy, x, z, -.02) || r() < .12) continue;
      const a = Math.abs(d - RR) < .3 ? Math.atan2(-x, -z) + (d > RR ? Math.PI : 0) : Math.abs(x) < Math.abs(z) ? Math.PI / 2 * Math.sign(-x) : Math.sign(-z) > 0 ? 0 : Math.PI;
      casaTeja(b, r, x, z, a, { w: .17, d: .14, h: .12 }); busy.push({ x, z, r: .1 });
    }
    // el embarcadero con las pangas, los cayucos con su atarraya, el manglar y las garzas
    for (let k = 0; k < 4; k++) b.shape('box', V(-IR - .05 - k * .14, YW + .04, .3), V(.14, .015, .14), C('#a88158'));
    for (const [x, z, a, col] of [[-1.9, .55, 1.4, '#2fa3d9'], [-1.95, .05, 1.7, '#e8433a'], [-1.85, -.4, 1.5, '#fbfaf6']]) if (agua(x, z) && inF(x, z, .14)) lancha(b, x, YW + .012, z, a, col, 1);
    const atarraya = (x, z, a) => { cayuco(b, x, YW + .012, z, a, 1); const s = Math.sin(a), c = Math.cos(a); b.shape('cone8', V(x + c * .14, YW + .005, z - s * .14), V(.11, .1, .11), C('#d8d4c8')); };
    for (const [x, z, a] of [[1.85, .9, .4], [.9, 1.9, 1.9], [-1.0, -1.85, .9], [1.75, -.85, 2.5]]) if (agua(x, z) && inF(x, z, .18)) atarraya(x, z, a);
    for (const [x, z] of puntos(.2, r)) { if (!agua(x, z) || !inF(x, z, .06) || Math.hypot(x, z) < 1.9 || hits(busy, x, z) || r() > mancha(x, z) * .55) continue; mangrove(b, x, YW, z, 1.3, r); if (r() < .25) garza(b, x + .05, YW + .1, z, r() * 6); busy.push({ x, z, r: .1 }); }
    for (let i = 0; i < 6; i++) { const a = r() * 6.283, x = Math.cos(a) * 1.75, z = Math.sin(a) * 1.75; if (agua(x, z) && !hits(busy, x, z)) garza(b, x, YW, z, a); }
    // el camarón secándose en petates en la orilla
    for (const a of [2.3, 3.9, 5.2]) { const x = Math.cos(a) * (IR - .2), z = Math.sin(a) * (IR - .2); if (hits(busy, x, z, -.06)) continue; b.shape('box', V(x, T + .002, z), V(.16, .004, .12), C('#d8c08a'), { rot: E(0, -a, 0) }); for (let k = 0; k < 10; k++) b.shape('box', V(x + (r() - .5) * .13, T + .006, z + (r() - .5) * .09), V(.012, .006, .008), C('#f07a4a')); person(b, x + .1, z, 3); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Sayulita =====================
  // La calle de colores manda: la calle principal que baja de la plaza a la playa con las tiras de papel picado
  // cruzando de lado a lado, entre las casas pintadas de todos los colores con sus tiendas; la plaza chiquita con
  // sus árboles, bancas y el carrito de tacos. En la arena, la fila de tablas de surf paradas, la escuelita de surf
  // con su bandera, las palapas; en el mar, los surfistas sobre las olas largas. Detrás, el cerro verde con casas
  // sueltas y palmas; los carritos de golf.
  function sayulita7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12120);
    const orZ = x => .6 + Math.sin(x * .8) * .14;
    const dentro = (x, z) => z > orZ(x) + .5 ? 'sea' : z > orZ(x) ? 'beach' : z < -1.5 ? 'grass' : 'town';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 12120, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', arena = (x, z) => at(x, z) === 'beach';
    pacifico(b, r, at);
    // las olas largas que rompen en filas
    for (let k = 0; k < 3; k++) for (let x = -2.3; x < 2.3; x += .2) { const z = orZ(x) + .7 + k * .38 + Math.sin(x * 2 + k) * .05; if (mar(x, z) && inF(x, z, .06)) foam(b, x, YW + .005, z, .16, Math.PI / 2); }
    // la calle principal con su papel picado, de la plaza a la arena
    const S0 = [-.15, -1.0], S1 = [.0, orZ(0) + .05];
    strip(b, S0[0], S0[1], S1[0], S1[1], .22, '#e6dac2', T + .002); busyLine(busy, ...S0, ...S1, .14);
    for (let k = 0; k < 7; k++) { const t = (k + .5) / 7, x = S0[0] + (S1[0] - S0[0]) * t, z = S0[1] + (S1[1] - S0[1]) * t; papelPicado(b, x - .2, z, x + .2, z + .01, T + .26); }
    for (let k = 0; k < 6; k++) { const t = (k + .5) / 6, x = S0[0] + (S1[0] - S0[0]) * t, z = S0[1] + (S1[1] - S0[1]) * t; for (const sd of [-1, 1]) { const hx = x + sd * .25; casaTeja(b, r, hx, z, sd > 0 ? -Math.PI / 2 : Math.PI / 2, { w: .22, d: .17, h: .2, col: CASAS[(k * 2 + (sd > 0 ? 1 : 0)) % CASAS.length] }); if (k % 2) { b.shape('box', V(x + sd * .145, T + .12, z), V(.04, .006, .14), C(COLOR[(k + 2) % 7])); } busy.push({ x: hx, z, r: .13 }); } }
    gente(b, r, 16, () => { const t = r(), x = S0[0] + (S1[0] - S0[0]) * t + (r() - .5) * .14, z = S0[1] + (S1[1] - S0[1]) * t; return [x, z]; });
    // la plaza chiquita con sus árboles, bancas y el carrito de tacos
    const PX = -.35, PZ = -1.25;
    b.shape('cyl12', V(PX, T + .002, PZ), V(.36, .008, .3), C('#e8dcc4'));
    for (const [dx, dz] of [[-.2, -.12], [.2, -.12], [-.22, .12], [.22, .12]]) parkTree(b, PX + dx, PZ + dz, .9, r);
    fuente(b, PX, PZ, .6); for (const a of [0, 1.57, 3.14, 4.71]) banca(b, PX + Math.cos(a) * .15, PZ + Math.sin(a) * .13, a + 1.57);
    stall(b, PX + .32, PZ + .2, 0, '#e8433a'); humo(b, r, PX + .32, T + .12, PZ + .2, 2); person(b, PX + .32, PZ + .3, 3);
    busy.push({ x: PX, z: PZ, r: .4 });
    gente(b, r, 8, () => { const x = PX + (r() - .5) * .6, z = PZ + (r() - .5) * .45; return hits(busy, x, z, -.32) ? null : [x, z]; });
    // la arena: las tablas paradas en fila, la escuelita de surf y las palapas
    for (let k = 0; k < 9; k++) { const x = .35 + k * .1, z = orZ(x) + .14; if (arena(x, z)) tabla(b, x, YB, z, 0, COLOR[k % 7]); }
    const EX = 1.0, EZ = orZ(1.0) + .3; for (const [dx, dz] of [[-.1, -.06], [.1, -.06], [-.1, .06], [.1, .06]]) b.shape('box', V(EX + dx, YB, EZ + dz), V(.006, .12, .006), C('#d8d0c0')); b.shape('box', V(EX, YB + .12, EZ), V(.24, .008, .16), C('#2fa3d9')); b.shape('box', V(EX + .14, YB, EZ), V(.004, .26, .004), C('#d8d0c0')); b.shape('box', V(EX + .17, YB + .22, EZ), V(.06, .04, .003), C('#f2c230'));
    for (let k = 0; k < 4; k++) { tabla(b, EX - .1 + k * .06, YB, EZ + .03, 0, COLOR[(k + 3) % 7], false); person(b, EX - .1 + k * .06, EZ + .1, k, YB - T); }
    busy.push({ x: EX, z: EZ, r: .2 }); busyLine(busy, .35, orZ(.35) + .14, 1.2, orZ(1.2) + .14, .08);
    for (const x of [-2.0, -1.4, -.8]) { const z = orZ(x) + .22; if (!arena(x, z) || !inF(x, z, .1)) continue; palapa(b, x, YB, z, 1.8); for (const sd of [-1, 1]) person(b, x + sd * .06, z + .03, Math.floor(r() * 6), YB - T); busy.push({ x, z, r: .15 }); }
    for (const [x, z] of puntos(.2, r)) { if (!arena(x, z) || hits(busy, x, z)) continue; if (r() < .16) sombrilla(b, x, z, Math.floor(r() * 6)); else if (r() < .14) person(b, x, z, Math.floor(r() * 6), YB - T); }
    // los surfistas sobre las olas y los que esperan sentados en su tabla
    for (const [x, z, a] of [[-1.3, 1.45, 1.3], [.4, 1.55, -1.4], [1.5, 1.3, 1.6], [-.4, 2.0, 1.5]]) if (mar(x, z) && inF(x, z, .12)) surfista(b, r, x, z, a, COLOR[Math.floor(r() * 7)], Math.floor(r() * 6));
    for (let i = 0; i < 6; i++) { const x = -2 + r() * 4, z = orZ(x) + 1.2 + r() * .6; if (!mar(x, z) || !inF(x, z, .1)) continue; tabla(b, x, YW, z, 1.57, COLOR[i % 7], false); b.shape('oct1', V(x, YW + .03, z), V(.012, .02, .012), C('#c9926a')); }
    // el pueblo de colores que sube por el cerro, con palmas y los carritos de golf
    const LOM = [[-.9, -1.9, 1.3, .7, .38, '#5f8a44'], [1.2, -1.7, 1.0, .6, .3, '#6a9548']];
    const hy = lomas(b, LOM);
    for (const [x, z, a, col] of [[.6, -.3, 1.4, '#fbfaf6'], [-.8, -.15, -1.6, '#f2c230']]) if (!hits(busy, x, z)) { b.shape('box', V(x, T + .012, z), V(.06, .03, .1), C(col), { rot: E(0, a, 0) }); b.shape('box', V(x, T + .09, z), V(.066, .006, .1), C(col), { rot: E(0, a, 0) }); for (const sd of [-1, 1]) b.shape('box', V(x + Math.sin(a) * sd * .04, T + .04, z + Math.cos(a) * sd * .04), V(.004, .05, .004), C('#3a3a3a')); busy.push({ x, z, r: .08 }); }
    grove(b, r, busy, { step: .27, keep: .7, m: .08, test: (x, z) => at(x, z) === 'town' || at(x, z) === 'grass', plant: (x, z) => { const y = T + hy(x, z); if (r() < .55) casaTeja(b, r, x, z, Math.atan2(-x, -z + 1), { y }); else if (r() < .55) palm(b, x, y, z, 1.3, r); else tree(b, x, y, z, 1.8, r, '#5f8a44'); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Fuerte de San Blas =====================
  // El cerro de la Contaduría manda: arriba, el viejo fuerte de piedra con sus muros rotos, la bandera y la fila
  // de cañones mirando al puerto; a media ladera, las ruinas del templo de la Virgen del Rosario, sin techo, con su
  // espadaña y las campanas de San Blas; el camino que sube en zigzag con los paseantes. Abajo, el puerto: la vieja
  // aduana de arcos, el muelle con el barco camaronero de redes abiertas, las pangas y los pelícanos en los postes;
  // el mar y el estero con el manglar.
  function sanblas7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12130);
    const orZ = x => .85 + x * .22 + Math.sin(x * 1.3) * .1;
    const dentro = (x, z) => z > orZ(x) + .45 ? 'sea' : z > orZ(x) ? 'beach' : 'grass';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 12130, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', arena = (x, z) => at(x, z) === 'beach';
    pacifico(b, r, at);
    // el cerro de la Contaduría con su ladera de piedra y pasto
    const HX = -.4, HZ = -.7;
    const LOM = [[HX, HZ, 1.25, .95, .62, '#6f9248'], [HX + .1, HZ - .1, .78, .6, .78, '#7a9a50'], [1.25, -1.1, .7, .6, .3, '#6a9548']];
    const hy = lomas(b, LOM), y0 = T + hy(HX, HZ) - .04;
    for (let i = 0; i < 12; i++) { const a = r() * 6.283, d = .5 + r() * .55; const x = HX + Math.cos(a) * d * 1.2, z = HZ + Math.sin(a) * d * .9; if (inF(x, z, .1)) b.shape('ico1', V(x, T + hy(x, z) - .05, z), V(.08, .06, .07), C(PIEDRA[i % 4])); }
    // el fuerte: plataforma, muros rotos, la Contaduría de arcos, la bandera y los cañones al mar
    b.shape('box', V(HX, y0, HZ), V(.9, .06, .62), C('#c2b496'));
    for (const [u, v, w, d] of [[0, -.3, .9, .05], [-.44, 0, .05, .62], [.44, -.1, .05, .4]]) b.shape('box', V(HX + u, y0 + .05, HZ + v), V(w, .09 + r() * .05, d), C(PIEDRA[Math.floor(r() * 4)]));
    const CX = HX - .15, CZ = HZ - .12; b.shape('box', V(CX, y0 + .05, CZ), V(.42, .2, .2), C('#d8ccb0'));
    for (let k = 0; k < 4; k++) { const x = CX - .15 + k * .1; b.shape('box', V(x, y0 + .05, CZ + .101), V(.06, .12, .004), C(OSCURO)); b.shape('cyl12', V(x, y0 + .17, CZ + .101), V(.03, .004, .03), C(OSCURO), { rot: E(Math.PI / 2, 0, 0) }); }
    for (let k = 0; k < 5; k++) b.shape('box', V(CX - .18 + k * .09, y0 + .25, CZ), V(.05, .03 + (k % 2) * .03, .2), C('#cdc0a2'));
    b.shape('box', V(CX + .25, y0 + .05, CZ - .05), V(.008, .42, .008), C('#d8d8d0')); b.shape('box', V(CX + .25 + .055, y0 + .4, CZ - .05), V(.1, .06, .004), C('#2a8a4a')); b.shape('box', V(CX + .25 + .055, y0 + .4, CZ - .049), V(.035, .06, .004), C('#fbfaf6')); b.shape('box', V(CX + .25 + .09, y0 + .4, CZ - .05), V(.034, .06, .005), C('#c8302a'));
    for (let k = 0; k < 6; k++) { const x = HX - .35 + k * .14, z = HZ + .2; b.shape('box', V(x, y0 + .05, z + .05), V(.1, .04, .03), C(PIEDRA[k % 4])); canon(b, x, y0 + .05, z, .35); }
    for (let k = 0; k < 7; k++) person(b, HX - .3 + r() * .7, HZ + .05 + r() * .1, k, y0 - T + .05);
    busy.push({ x: HX, z: HZ, r: .7 });
    // el templo de la Virgen del Rosario en ruinas: muros sin techo, arcos y la espadaña con las campanas
    const TX = .55, TZ = -.55, ty = T + hy(TX, TZ) - .03;
    for (const [u, w, d] of [[-.13, .04, .55], [.13, .04, .55]]) { b.shape('box', V(TX + u, ty, TZ), V(w, .3, d), C('#c8b89a')); for (let k = 0; k < 3; k++) b.shape('box', V(TX + u * 1.02, ty + .1, TZ - .17 + k * .17), V(.006, .12, .06), C(OSCURO)); }
    b.shape('box', V(TX, ty, TZ - .27), V(.3, .26, .04), C('#c8b89a'));
    b.shape('box', V(TX, ty, TZ + .28), V(.34, .38, .05), C('#d8ccb0')); b.shape('box', V(TX, ty, TZ + .306), V(.1, .18, .004), C(OSCURO)); b.shape('cyl12', V(TX, ty + .18, TZ + .306), V(.05, .004, .05), C(OSCURO), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(TX, ty + .38, TZ + .28), V(.22, .2, .05), C('#d8ccb0')); for (const sd of [-1, 1]) { b.shape('box', V(TX + sd * .055, ty + .42, TZ + .28), V(.06, .1, .052), C(OSCURO)); b.shape('cone8', V(TX + sd * .055, ty + .43, TZ + .28), V(.025, .05, .025), C('#b08a3a')); }
    b.shape('cone4', V(TX, ty + .58, TZ + .28), V(.08, .08, .03), C('#d8ccb0'));
    busy.push({ x: TX, z: TZ, r: .38 });
    // el camino en zigzag que sube y los paseantes
    const ZZ = [[.1, .55], [-.6, .2], [.05, -.05], [-.25, -.3]];
    for (let k = 0; k < ZZ.length - 1; k++) { const [x0, z0] = ZZ[k], [x1, z1] = ZZ[k + 1]; for (let t = 0; t < 1; t += .1) { const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; b.shape('box', V(x, T + hy(x, z) - .005, z), V(.1, .012, .1), C('#d8c8a6'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); } busyLine(busy, x0, z0, x1, z1, .08); }
    for (let k = 0; k < 6; k++) { const s = r() * 2.99, i = Math.floor(s), t = s - i, x = ZZ[i][0] + (ZZ[i + 1][0] - ZZ[i][0]) * t, z = ZZ[i][1] + (ZZ[i + 1][1] - ZZ[i][1]) * t; person(b, x, z, k, hy(x, z) - .01); }
    // abajo, el puerto: la aduana de arcos, el muelle, el camaronero, las pangas y los pelícanos
    const AX = 1.35, AZ = .25; b.shape('box', V(AX, T, AZ), V(.5, .22, .26), C('#e8c8a0')); b.shape('box', V(AX, T + .22, AZ), V(.54, .02, .3), C(CANT2));
    for (let k = 0; k < 5; k++) { const x = AX - .2 + k * .1; b.shape('box', V(x, T, AZ + .131), V(.06, .12, .004), C('#6a4a30')); b.shape('cyl12', V(x, T + .12, AZ + .131), V(.03, .004, .03), C('#6a4a30'), { rot: E(Math.PI / 2, 0, 0) }); }
    busy.push({ x: AX, z: AZ, r: .32 });
    const M0 = [.95, orZ(.95) - .05], M1 = [1.15, orZ(1.15) + .9];
    b.shape('box', V((M0[0] + M1[0]) / 2, T - .01, (M0[1] + M1[1]) / 2), V(.14, .02, Math.hypot(M1[0] - M0[0], M1[1] - M0[1])), C('#a88158'), { rot: E(0, Math.atan2(M1[0] - M0[0], M1[1] - M0[1]), 0) });
    for (let t = 0; t <= 1.001; t += .2) { const x = M0[0] + (M1[0] - M0[0]) * t, z = M0[1] + (M1[1] - M0[1]) * t; b.shape('cyl6', V(x + .07, YW - .03, z), V(.012, T - YW + .07, .012), C('#6e5238')); pelicano(b, x + .07, T + .04, z, 1.5 + t); }
    busyLine(busy, ...M0, ...M1, .1);
    const BX = 1.5, BZ = orZ(1.5) + .75;
    if (mar(BX, BZ)) { const a = .25; b.shape('box', V(BX, YW - .01, BZ), V(.16, .07, .5), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('box', V(BX, YW + .06, BZ - .08), V(.12, .1, .16), C('#2f6fb5'), { rot: E(0, a, 0) }); b.shape('box', V(BX, YW + .06, BZ + .1), V(.008, .32, .008), C('#d8d8d0')); for (const sd of [-1, 1]) { bar(b, V(BX, YW + .3, BZ + .1), V(BX + Math.cos(a) * sd * .32, YW + .14, BZ + .1 - Math.sin(a) * sd * .32), .006, '#d8d8d0'); b.shape('cone4', V(BX + Math.cos(a) * sd * .3, YW + .02, BZ + .1 - Math.sin(a) * sd * .3), V(.06, .12, .06), C('#8a8478')); } }
    for (const [x, z, a, col] of [[-.4, 1.55, .9, '#e8433a'], [.3, 1.6, 1.3, '#2fa3d9'], [-1.4, 1.2, .6, '#f2c230']]) if (mar(x, z) && inF(x, z, .14)) lancha(b, x, YW + .012, z, a, col, 1);
    for (const [x, z] of puntos(.22, r)) { if (!arena(x, z) || hits(busy, x, z)) continue; if (r() < .12) { lancha(b, x, YB + .012, z, r() * 6, COLOR[Math.floor(r() * 7)], 0); busy.push({ x, z, r: .14 }); } else if (r() < .2) palm(b, x, YB, z, 1.3, r); else if (r() < .1) person(b, x, z, Math.floor(r() * 6), YB - T); }
    // árboles y palmas sueltos en la ladera del cerro
    orilla(b, r, busy, (x, z) => at(x, z) === 'grass' && !hits(busy, x, z, .05), { at, keep: .5, y: (x, z) => T + hy(x, z) - .02 });
    g.add(mesh(b));
    return g;
  }

  // ===================== La Tovara =====================
  // El túnel de manglar manda: el río verde que serpentea entre el manglar y, en el tramo del centro, las ramas de
  // las dos orillas se juntan por arriba y forman el túnel por donde pasa la lancha con los paseantes; las raíces
  // zancudas en el agua, los cocodrilos asoleándose en la orilla, las tortugas en un tronco, las garzas. A un lado,
  // el ojo de agua de La Tovara con su agua clara, la palapa del restaurante, el columpio de cuerda y los que nadan.
  function tovara7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12140);
    const rio = z => Math.sin(z * 1.25) * .55 - .1 * Math.sin(z * 2.6), RW = .38;
    const OX = 1.15, OZ = -.2, OR = .42; // el ojo de agua
    const dentro = (x, z) => Math.abs(x - rio(z)) < RW + .1 || Math.hypot(x - OX, z - OZ) < OR + .1 ? 'water' : 'jungle';
    const W = cunas(FLOWER7, lado(FLOWER7, TOVARA, dentro)), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOVARA(k)), 12140, W.piso);
    const busy = [], agua = (x, z) => Math.abs(x - rio(z)) < RW || Math.hypot(x - OX, z - OZ) < OR;
    // el río verde y el ojo de agua clara
    for (let z = -2.6; z < 2.6; z += .14) { const x = rio(z); if (inF(x, z, .02)) b.shape('box', V(x, YW + .002, z), V(RW * 1.8, .003, .16), C(['#5a8a6a', '#4f8062', '#62927a'][Math.floor(r() * 3)]), { rot: E(0, -Math.atan(Math.cos(z * 1.25) * .69), 0) }); }
    b.shape('cyl12', V(OX, YW + .004, OZ), V(OR - .02, .003, OR - .05), C('#5fc0c0')); b.shape('cyl12', V(OX, YW + .006, OZ), V(OR * .55, .003, OR * .5), C('#7fd8d0'));
    for (let t = 0; t < 1; t += .1) { const x = rio(-.2) + (OX - rio(-.2)) * t, z = -.2; if (Math.abs(x - rio(z)) > RW - .05 && Math.hypot(x - OX, z - OZ) > OR - .05) b.shape('box', V(x, YW + .003, z), V(.12, .003, .16), C('#5fa8a0')); }
    busyLine(busy, rio(-2.6), -2.6, rio(0), 0, .2);
    // las raíces zancudas y el manglar en las dos orillas del río
    for (let z = -2.5; z < 2.5; z += .17) for (const sd of [-1, 1]) {
      const x = rio(z) + sd * (RW - .02 + r() * .06); if (!inF(x, z, .05) || Math.hypot(x - OX, z - OZ) < OR + .05) continue;
      if (r() < .85) mangrove(b, x, YW, z, 1.5 + r() * .4, r);
      busy.push({ x, z, r: .1 });
    }
    // el túnel: las copas de las dos orillas se juntan por arriba del río
    for (let z = -.55; z < .65; z += .14) {
      const x = rio(z), sl = Math.cos(z * 1.25) * .69;
      for (let k = 0; k <= 6; k++) { const f = k / 6, a = f * Math.PI, u = Math.cos(a) * (RW + .02), h = Math.sin(a) * .26; b.shape('oct1', V(x - u, YW + .14 + h, z + u * sl * .3), V(.075, .05, .08), C(['#3f7d4a', '#4a8a50', '#36704a'][(k + Math.floor(z * 7)) % 3]), { sway: .3 }); }
      for (const sd of [-1, 1]) bar(b, V(x + sd * (RW + .02), YW, z), V(x + sd * .12, YW + .3, z), .007, '#6e5a44');
    }
    // la lancha que entra al túnel con los paseantes, y otra que sale
    const L1 = .9, L2 = -1.3;
    paseo(b, rio(L1), L1, Math.atan(Math.cos(L1 * 1.25) * .69), '#2fa3d9', 4);
    lancha(b, rio(L2) + .08, YW + .012, L2, Math.atan(Math.cos(L2 * 1.25) * .69), '#fbfaf6', 3);
    // cocodrilos en la orilla, tortugas en un tronco, garzas
    for (const [z, sd] of [[1.6, 1], [-1.8, -1], [.2, 1]]) { const x = rio(z) + sd * (RW + .12); if (!inF(x, z, .1)) continue; cocodrilo(b, x, YW + .02, z, 1.57 * sd + .3, 1.1); busy.push({ x, z, r: .14 }); }
    const LX = rio(1.9) - .18, LZ = 1.9; b.shape('cyl6', V(LX, YW + .01, LZ), V(.02, .3, .02), C('#6a5240'), { rot: E(0, 0, 1.4) }); for (let k = 0; k < 3; k++) turtle(b, LX - .1 + k * .08, YW + .03, LZ, 1.57);
    for (const [z, sd] of [[-.9, 1], [2.2, -1], [-2.2, 1], [1.2, -1]]) { const x = rio(z) + sd * (RW - .1); if (inF(x, z, .05)) garza(b, x, YW, z, r() * 6); }
    // el ojo de agua: la palapa del restaurante, el columpio de cuerda y los que nadan
    const PX = OX + .25, PZ = OZ - .6;
    for (const [dx, dz] of [[-.14, -.1], [.14, -.1], [-.14, .1], [.14, .1]]) b.shape('cyl6', V(PX + dx, T, PZ + dz), V(.01, .16, .01), C('#7a5a3a'));
    b.shape('cone6', V(PX, T + .16, PZ), V(.3, .12, .22), C('#c8a458'));
    for (let k = 0; k < 3; k++) { b.shape('cyl12', V(PX - .1 + k * .1, T, PZ + .02), V(.03, .05, .03), C('#e8e0cc')); for (const sd of [-1, 1]) person(b, PX - .1 + k * .1 + sd * .04, PZ + .02, k * 2 + (sd > 0 ? 1 : 0)); }
    busy.push({ x: PX, z: PZ, r: .26 });
    const SX = OX - .1, SZ = OZ + .4; b.shape('cyl6', V(SX - .1, T, SZ + .1), V(.03, .3, .03), C('#7a6048')); bar(b, V(SX - .1, T + .28, SZ + .1), V(SX + .05, T + .28, SZ - .05), .01, '#7a6048'); bar(b, V(SX + .05, T + .28, SZ - .05), V(SX + .05, YW + .05, SZ - .1), .003, '#d8c8a0');
    person(b, SX + .05, SZ - .1, 2, YW - T + .03); busy.push({ x: SX - .1, z: SZ + .1, r: .1 });
    for (let i = 0; i < 6; i++) { const a = r() * 6.283, d = r() * (OR - .12); nadador(b, OX + Math.cos(a) * d, OZ + Math.sin(a) * d, i % 2 === 0); }
    for (let k = 0; k < 4; k++) { const a = -1.3 + k * .35; b.shape('box', V(OX + Math.cos(a) * (OR + .05), YW + .03, OZ + Math.sin(a) * (OR + .05)), V(.12, .05, .06), C('#c8bca0'), { rot: E(0, -a, 0) }); }
    // la selva alrededor
    orilla(b, r, busy, (x, z) => !agua(x, z) && !hits(busy, x, z, .03), { at: (x, z) => 'jungle', keep: .75, step: .24 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Isla Isabel =====================
  // Las aves mandan: la isla de roca volcánica con los piqueros de patas azules anidando en el suelo (parejas
  // bailando con las patas en alto) y las fragatas de buche rojo inflado en los arbolitos de la ladera; al centro,
  // el lago del cráter verde, la estación de los biólogos y el campamento de los pescadores con sus chozas en la
  // playa; enfrente, en el mar, Las Monas, las dos agujas de roca; las aves volando en nube sobre la isla.
  function isabel7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12150);
    const A = -.3, ca = Math.cos(A), sa = Math.sin(A), IX = -.25, IZ = -.3;
    const iso = (x, z) => { const u = (x - IX) * ca + (z - IZ) * sa, v = -(x - IX) * sa + (z - IZ) * ca; return Math.hypot(u / 1.6, v / 1.15) * (1 + .08 * Math.sin(Math.atan2(v, u) * 3)); };
    const LX = -.45, LZ = -.55, LR = .4; // el lago del cráter
    const PB = (x, z) => z > .35 && x > -.6 && x < .6; // la playa de los pescadores
    const W = cunas(FLOWER7, (x, z) => iso(x, z) < 1.02 ? 'beach' : 'sea'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, PLAYA, W.piso), 12150, W.piso);
    const busy = [], mar = (x, z) => iso(x, z) > 1;
    for (const [x, z] of puntos(.3, r)) { if (!mar(x, z)) continue; const k = iso(x, z) < 1.25 ? 0 : iso(x, z) < 1.6 ? 1 : 2 + (r() < .4 ? 1 : 0); if (r() < .55) b.shape('cyl6', V(x, YW + .003, z), V(.2 + r() * .08, .003, .16 + r() * .06), C(PACIFICO[k])); }
    // la isla de roca: sube suave hacia el borde del cráter, con matorral; la playita de arena al frente
    const alto = (x, z) => { const e = iso(x, z), dl = Math.hypot(x - LX, z - LZ); return .05 + .26 * Math.sqrt(Math.max(0, 1 - e * e)) + (dl < .75 ? .08 * (1 - Math.abs(dl - .55) / .2) : 0); };
    for (const [x, z] of puntos(.17, r)) {
      const e = iso(x, z); if (e > .98 || Math.hypot(x - LX, z - LZ) < LR || r() < .1) continue;
      if (PB(x, z) && e > .55) { if (r() < .5) foam(b, x, YW + .004, z + .12, .08, 0); continue; }
      const top = T + alto(x, z), borde = e > .84;
      b.shape('box', V(x, YW - .02, z), V(.18, top - YW + .02, .18), C(VOLC[Math.floor(r() * 4)]), { rot: E(0, r() * .3, 0) });
      b.shape('box', V(x, top, z), V(.17, .012, .17), C(borde ? '#8a7e6c' : ['#9aa060', '#8a9a58', '#a8a86a'][Math.floor(r() * 3)]));
      if (borde && r() < .4) { roca(b, r, x + (x - IX) * .1, z + (z - IZ) * .1); foam(b, x + (x - IX) * .16, YW + .004, z + (z - IZ) * .16, .1, r() * 6); }
    }
    // el lago del cráter
    b.shape('cyl12', V(LX, YW - .01, LZ), V(LR, T + .05 - YW, LR * .9), C('#6a7a5a')); b.shape('cyl12', V(LX, T + .04, LZ), V(LR - .03, .004, LR * .9 - .03), C('#5a9a78')); b.shape('cyl12', V(LX + .05, T + .045, LZ + .04), V(LR * .5, .003, LR * .4), C('#6aaa88'));
    for (let k = 0; k < 4; k++) { const a = r() * 6.283; garza(b, LX + Math.cos(a) * (LR - .06), T + .04, LZ + Math.sin(a) * (LR - .1), a); }
    busy.push({ x: LX, z: LZ, r: LR + .1 });
    // la estación de los biólogos con su panel y su antena
    const BX = .55, BZ = -.75, by = T + alto(BX, BZ);
    b.shape('box', V(BX, by, BZ), V(.3, .14, .2), C('#f2efe6')); b.gable(BX, by + .14, BZ, .34, .24, .07, C('#4a7a8a'), 0); b.shape('box', V(BX + .2, by, BZ), V(.006, .34, .006), C('#d8d8d0')); b.shape('box', V(BX - .02, by + .21, BZ + .05), V(.14, .006, .08), C('#2a3a5a'), { rot: E(.5, 0, 0) });
    for (const sd of [-1, 1]) person(b, BX + sd * .1, BZ + .16, sd > 0 ? 3 : 4, by - T);
    busy.push({ x: BX, z: BZ, r: .24 });
    // el campamento de los pescadores en la playa con sus chozas, pangas y redes
    for (const [x, z] of [[-.35, .75], [.05, .82], [.42, .72]]) { b.shape('box', V(x, YB, z), V(.18, .1, .14), C('#c8a878')); b.shape('cone4', V(x, YB + .1, z), V(.15, .08, .12), C('#b89a5a'), { rot: E(0, .785, 0) }); busy.push({ x, z, r: .13 }); }
    for (const [x, z, a, col] of [[-.2, 1.05, .3, '#2fa3d9'], [.3, 1.1, -.2, '#e8433a']]) lancha(b, x, YB + .012, z, a, col, 0);
    b.shape('box', V(-.55, YB + .06, .95), V(.2, .006, .1), C('#5a7a8a')); for (const sd of [-1, 1]) b.shape('box', V(-.55 + sd * .1, YB, .95), V(.006, .07, .006), C('#8a6a48'));
    for (let k = 0; k < 4; k++) person(b, -.5 + k * .3, .55 + (k % 2) * .08, k, YB - T);
    // los piqueros anidando en el suelo (algunas parejas con la pata en alto) y las fragatas en los arbolitos
    let np = 0; for (let i = 0; i < 90 && np < 26; i++) { const x = IX + (r() - .5) * 3.2, z = IZ + (r() - .5) * 2.3; if (iso(x, z) > .82 || hits(busy, x, z, -.02) || PB(x, z)) continue; const y = T + alto(x, z) + .006, a = r() * 6.283; piquero(b, x, y, z, a); if (np % 4 === 0) { piquero(b, x + .04, y, z + .02, a + 3.14); b.shape('box', V(x + .055, y + .03, z + .02), V(.012, .006, .016), C('#3aa8e0')); } np++; }
    for (let i = 0; i < 26; i++) { const x = IX + (r() - .5) * 3, z = IZ + (r() - .5) * 2.1; if (iso(x, z) > .75 || hits(busy, x, z, .02) || PB(x, z)) continue; const y = T + alto(x, z); tree(b, x, y, z, 1.4, r, ['#7a8a4a', '#8a9a58'][i % 2]); for (let k = 0; k < 2; k++) fragata(b, x + (k - .5) * .06, y + .13, z, r() * 6, r() < .5); busy.push({ x, z, r: .14 }); }
    for (let i = 0; i < 18; i++) { const a = r() * 6.283, d = .3 + r() * 1.3; volando(b, IX + Math.cos(a) * d * 1.3, T + .6 + r() * .5, IZ + Math.sin(a) * d, r() * 6.283, i % 4 ? '#26262c' : '#fbfaf6'); }
    // Las Monas: las dos agujas de roca en el mar
    for (const [x, z, h] of [[1.55, 1.15, .62], [1.85, .85, .5]]) { if (!mar(x, z)) continue; b.shape('cone6', V(x, YW - .02, z), V(.14, h, .13), C(VOLC[Math.floor(r() * 4)])); b.shape('cone6', V(x + .03, YW - .02, z + .02), V(.09, h * .8, .09), C(VOLC[2])); fragata(b, x, YW + h - .02, z, 0, true); for (let k = 0; k < 5; k++) foam(b, x + Math.cos(k * 1.3) * .17, YW + .004, z + Math.sin(k * 1.3) * .16, .08, k * 1.3 + 1.57); }
    for (let i = 0; i < 8; i++) { const x = -2.3 + r() * 4.6, z = -2.3 + r() * 4.6; if (!inF(x, z, .1) || !mar(x, z) || iso(x, z) < 1.15) continue; roca(b, r, x, z, 1); }
    if (mar(-1.5, 1.4)) lancha(b, -1.5, YW + .012, 1.4, .8, '#fbfaf6', 2);
    g.add(mesh(b));
    return g;
  }

  // ===================== Volcán Ceboruco =====================
  // El volcán manda: el cono ancho de laderas verdes y, arriba, el doble cráter (el anillo viejo de afuera y el
  // cono nuevo de adentro con su hoyo), las fumarolas echando vapor por las grietas; bajando por un lado, la
  // colada de lava negra en bloques, el malpaís sin árboles. El camino de terracería que sube con la troca de los
  // visitantes y los caminantes; en las faldas, el bosque de pino y encino y los campos de agave.
  function ceboruco7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12160);
    const VX = -.15, VZ = -.35;
    const lava = (x, z) => { const t = (x - VX) * .82 + (z - VZ) * .57, n = -(x - VX) * .57 + (z - VZ) * .82; return t > .5 && t < 2.6 && Math.abs(n + Math.sin(t * 2) * .12) < .22 + t * .08; };
    const W = cunas(FLOWER7, lado(FLOWER7, MONTE, () => 'grass')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => MONTE(k)), 12160, W.piso);
    const busy = [];
    // el cono en capas, con laderas verdes que se van secando hacia arriba
    const CO = ['#7a9a50', '#80964e', '#8a9258', '#948a60', '#9a8a66', '#8a7e6a', '#7e7266'];
    const N = 7, DH = .14, R0 = 1.5;
    for (let i = 0; i < N; i++) { const rr = R0 * (1 - i / N * .7); b.shape('cyl12', V(VX, T - .02 + i * DH, VZ), V(rr, DH + .02, rr * .9), C(CO[i])); }
    const hy = (x, z) => { const d = Math.hypot(x - VX, (z - VZ) / .9); let k = 0; for (let i = 0; i < N; i++) if (R0 * (1 - i / N * .7) > d) k = i + 1; return k * DH; };
    const TOP = T + N * DH - .02;
    // el doble cráter: el anillo viejo de afuera y el cono nuevo de adentro con su hoyo
    const RT = R0 * .3;
    for (let k = 0; k < 20; k++) { const a = k / 20 * 6.283; b.shape('box', V(VX + Math.cos(a) * RT, TOP, VZ + Math.sin(a) * RT * .9), V(.16, .08 + (k % 3) * .02, .09), C(VOLC[k % 4]), { rot: E(0, -a + 1.57, 0) }); }
    b.shape('cyl12', V(VX, TOP, VZ), V(RT - .05, .01, (RT - .05) * .9), C('#6a5f56'));
    b.shape('cone8', V(VX + .05, TOP, VZ + .02), V(.24, .14, .22), C('#857a6e'));
    b.shape('cyl12', V(VX + .05, TOP + .13, VZ + .02), V(.1, .012, .09), C('#3d3835'));
    // las fumarolas
    for (const [dx, dz] of [[.05, .02], [-.25, .1], [.2, -.22], [-.1, -.28]]) humo(b, r, VX + dx, TOP + (dx === .05 ? .14 : .06), VZ + dz, 4);
    busy.push({ x: VX, z: VZ, r: 1.1 });
    // la colada de lava negra en bloques bajando por la ladera
    for (const [x, z] of puntos(.12, r)) { if (!lava(x, z) || !inF(x, z, .06)) continue; const y = T + Math.max(0, hy(x, z) - .03); b.shape('ico0', V(x, y + .015, z), V(.06 + r() * .04, .035 + r() * .03, .06 + r() * .04), C(['#4a4440', '#3d3835', '#57504a', '#2f2b29'][Math.floor(r() * 4)]), { rot: E(r(), r() * 3, r()) }); busy.push({ x, z, r: .07 }); }
    // el camino de terracería que sube con la troca y los caminantes
    const CM = []; for (let i = 0; i <= 22; i++) { const t = i / 22, a = 2.4 + t * 3.4, d = 1.65 - t * 1.05; CM.push([VX + Math.cos(a) * d, VZ + Math.sin(a) * d * .9]); }
    for (let i = 0; i < CM.length - 1; i++) { const [x0, z0] = CM[i], [x1, z1] = CM[i + 1]; if (!inF(x0, z0, .05)) continue; const y = T + hy((x0 + x1) / 2, (z0 + z1) / 2) + .002; b.shape('box', V((x0 + x1) / 2, y, (z0 + z1) / 2), V(.1, .008, Math.hypot(x1 - x0, z1 - z0) + .02), C('#c8b08a'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); busy.push({ x: x0, z: z0, r: .08 }); }
    { const [x, z] = CM[6], [x1, z1] = CM[7], a = Math.atan2(x1 - x, z1 - z), y = T + hy(x, z); b.shape('box', V(x, y + .012, z), V(.07, .04, .14), C('#c8302a'), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.sin(a) * .025, y + .05, z + Math.cos(a) * .025), V(.064, .035, .06), C('#c8302a'), { rot: E(0, a, 0) }); }
    for (const i of [12, 15, 18, 20]) { const [x, z] = CM[i]; person(b, x + .03, z, i, hy(x, z)); }
    // el mirador en el borde con su gente
    const MX = VX + RT + .02, MZ = VZ + .05; b.shape('box', V(MX + .08, TOP - .01, MZ), V(.14, .02, .12), C('#c8b89a')); for (let k = 0; k < 3; k++) person(b, MX + .04 + k * .04, MZ - .03 + k * .02, k, TOP - T);
    // el bosque de pino y encino en las faldas y los campos de agave
    const AG = (x, z) => x > .7 && z < -.4;
    for (const [x, z] of puntos(.17, r)) { if (!AG(x, z) || hits(busy, x, z) || Math.hypot(x - VX, (z - VZ) / .9) < R0 + .05 || !inF(x, z, .05)) continue; agave(b, x, T, z, 1.1, r); }
    orilla(b, r, busy, (x, z) => !lava(x, z) && !AG(x, z) && Math.hypot(x - VX, (z - VZ) / .9) > R0 * .62 && !hits(busy, x, z, .03), { at: (x, z) => Math.hypot(x - VX, (z - VZ) / .9) < R0 ? 'forest' : at(x, z), keep: .7, y: (x, z) => T + hy(x, z) - .02 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Laguna de Santa María del Oro =====================
  // La laguna manda: el lago redondo y azul verdoso en el fondo del cráter, rodeado por las paredes del volcán
  // cubiertas de bosque de pino y encino; en la orilla de enfrente, el embarcadero con los kayaks de colores, las
  // cabañas y el restaurante de palapa; en el agua, los kayaks y una lancha; arriba en el borde, el mirador; el
  // camino que baja en curvas.
  function santamaria7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12170);
    const LR = ondula(1.12, .06, 3, .5);
    const lago = (x, z) => Math.hypot(x, z * 1.05) < LR(x, z);
    const W = cunas(FLOWER7, lado(FLOWER7, BOSQUE, (x, z) => Math.hypot(x, z) < 1.25 ? 'water' : 'forest')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => BOSQUE(k)), 12170, W.piso);
    const busy = [];
    // el lago: agua honda al centro, clara en la orilla
    for (let k = 0; k < 36; k++) { const a = k / 36 * 6.283, rr = LR(Math.cos(a), Math.sin(a)); b.shape('box', V(Math.cos(a) * rr * .98, YW - .01, Math.sin(a) * rr * .93), V(.24, .03, .1), C('#8a7e6a'), { rot: E(0, -a + 1.57, 0) }); }
    b.shape('cyl12', V(0, YW + .002, 0), V(1.08, .004, 1.02), C('#4a9a98')); b.shape('cyl12', V(.05, YW + .004, -.05), V(.7, .003, .65), C('#3a8088'));
    // las paredes del cráter: lomas de bosque alrededor (más altas atrás)
    const LOM = []; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283 + .2, d = 1.85 + (k % 2) * .15, h = .32 + .22 * Math.max(0, -Math.sin(a)); LOM.push([Math.cos(a) * d, Math.sin(a) * d, .85, .75, h, ['#5f8a44', '#567f3e', '#6a9548'][k % 3]]); }
    const hy = lomas(b, LOM);
    const borde = (x, z) => !lago(x, z) && Math.hypot(x, z) > LR(x, z) + .05;
    // el embarcadero de enfrente con los kayaks, las cabañas y la palapa del restaurante
    const EZ = 1.05, EX = .2;
    b.shape('box', V(EX, YW + .04, EZ - .2), V(.12, .015, .4), C('#a88158')); for (let t = 0; t < 4; t++) for (const sd of [-1, 1]) b.shape('cyl6', V(EX + sd * .055, YW - .02, EZ - .38 + t * .12), V(.008, .07, .008), C('#6e5238'));
    for (let k = 0; k < 6; k++) b.shape('box', V(EX + .16 + k * .05, T + .002, EZ + .08), V(.035, .02, .17), C(COLOR[k % 7]));
    busyLine(busy, EX, EZ - .4, EX, EZ + .1, .1); busy.push({ x: EX + .28, z: EZ + .08, r: .16 });
    const PX = -.45, PZ = 1.35; for (const [dx, dz] of [[-.14, -.1], [.14, -.1], [-.14, .1], [.14, .1]]) b.shape('cyl6', V(PX + dx, T, PZ + dz), V(.01, .16, .01), C('#7a5a3a'));
    b.shape('cone6', V(PX, T + .16, PZ), V(.3, .12, .22), C('#c8a458')); for (let k = 0; k < 3; k++) { b.shape('cyl12', V(PX - .1 + k * .1, T, PZ), V(.03, .05, .03), C('#e8e0cc')); person(b, PX - .1 + k * .1, PZ + .05, k); }
    busy.push({ x: PX, z: PZ, r: .26 });
    for (const [x, z] of [[.8, 1.3], [1.15, 1.05], [-.95, 1.2]]) { const y = T + hy(x, z) - .02; b.shape('box', V(x, y, z), V(.18, .12, .15), C('#c89a6a')); b.gable(x, y + .12, z, .21, .18, .07, C(TEJA), Math.atan2(-x, -z)); busy.push({ x, z, r: .14 }); }
    gente(b, r, 8, () => { const x = -.3 + r() * 1.2, z = 1.15 + r() * .3; return hits(busy, x, z, -.04) || lago(x, z) ? null : [x, z]; });
    // en el agua: los kayaks, la lancha y uno nadando
    const kay = (x, z, a, col) => { b.shape('box', V(x, YW + .004, z), V(.035, .02, .17), C(col), { rot: E(0, a, 0) }); person(b, x, z, 2, YW - T); bar(b, V(x - Math.cos(a) * .08, YW + .03, z + Math.sin(a) * .08), V(x + Math.cos(a) * .08, YW + .05, z - Math.sin(a) * .08), .003, '#e8e0cc'); };
    for (const [x, z, a] of [[-.3, .3, .8], [.5, -.2, -.5], [-.6, -.4, 1.9], [.1, -.7, .3], [.65, .45, 2.4]]) kay(x, z, a, COLOR[Math.floor(r() * 7)]);
    lancha(b, -.2, YW + .012, .8, 1.4, '#fbfaf6', 3); nadador(b, .3, .7);
    // el mirador en el borde de atrás y el camino que baja en curvas
    const VX = .25, VZ = -1.7, vy = T + hy(VX, VZ); b.shape('box', V(VX, vy - .02, VZ), V(.22, .03, .16), C('#c8b89a')); for (const sd of [-1, 1]) b.shape('box', V(VX + sd * .1, vy, VZ + .07), V(.004, .05, .004), C('#6a5040')); b.shape('box', V(VX, vy + .05, VZ + .08), V(.22, .006, .004), C('#6a5040'));
    for (let k = 0; k < 4; k++) person(b, VX - .07 + k * .05, VZ + .02, k, vy - T);
    busy.push({ x: VX, z: VZ, r: .18 });
    const CM = []; for (let i = 0; i <= 16; i++) { const t = i / 16; CM.push([1.9 - t * 1.0 + Math.sin(t * 9) * .18, -1.2 + t * 2.3]); }
    for (let i = 0; i < CM.length - 1; i++) { const [x0, z0] = CM[i], [x1, z1] = CM[i + 1]; if (!inF(x0, z0, .05) || lago(x0, z0)) continue; b.shape('box', V((x0 + x1) / 2, T + hy(x0, z0) + .002, (z0 + z1) / 2), V(.09, .008, Math.hypot(x1 - x0, z1 - z0) + .02), C('#c8b08a'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); busy.push({ x: x0, z: z0, r: .08 }); }
    // el bosque de pino y encino en las paredes del cráter
    orilla(b, r, busy, (x, z) => borde(x, z) && !hits(busy, x, z, .03), { at: () => 'forest', keep: .82, step: .23, y: (x, z) => T + hy(x, z) - .02 });
    g.add(mesh(b));
    return g;
  }

  // torre neogótica de la catedral de Tepic: cuerpo cuadrado con ventanas en ojiva, campanario y la aguja alta
  const aguja = (b, x, z, { y = T, w = .2, h1 = .62, col = CANT, trim = AMAR } = {}) => {
    b.shape('box', V(x, y, z), V(w, h1, w), C(col));
    for (let k = 0; k < 3; k++) b.shape('box', V(x, y + h1 * (.33 + k * .3), z), V(w + .012, .018, w + .012), C(trim));
    for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { b.shape('box', V(x + u * (w / 2 + .002), y + h1 * .48, z + v * (w / 2 + .002)), V(v ? w * .3 : .004, .12, u ? w * .3 : .004), C('#4a5a6a')); b.shape('cone4', V(x + u * (w / 2 + .003), y + h1 * .48 + .12, z + v * (w / 2 + .003)), V(w * .16, .05, w * .16), C('#4a5a6a'), { rot: E(0, .785, 0) }); }
    const yb = y + h1, wb = w * .84;
    b.shape('box', V(x, yb, z), V(wb, .2, wb), C(col));
    for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { b.shape('box', V(x + u * (wb / 2 + .002), yb + .03, z + v * (wb / 2 + .002)), V(v ? wb * .45 : .004, .13, u ? wb * .45 : .004), C(OSCURO)); b.shape('cone4', V(x + u * (wb / 2 + .003), yb + .16, z + v * (wb / 2 + .003)), V(wb * .26, .07, wb * .26), C(trim), { rot: E(0, .785, 0) }); }
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { b.shape('box', V(x + u * wb / 2, yb, z + v * wb / 2), V(.03, .24, .03), C(trim)); b.shape('cone4', V(x + u * wb / 2, yb + .24, z + v * wb / 2), V(.025, .1, .025), C(trim), { rot: E(0, .785, 0) }); }
    b.shape('cone8', V(x, yb + .2, z), V(wb * .62, .62, wb * .62), C(col)); for (let k = 0; k < 4; k++) b.shape('cone8', V(x, yb + .2 + k * .12, z), V(wb * (.63 - k * .12), .02, wb * (.63 - k * .12)), C(trim));
    b.shape('box', V(x, yb + .82, z), V(.008, .08, .008), C('#3a3a3a')); b.shape('box', V(x, yb + .87, z), V(.04, .008, .008), C('#3a3a3a'));
  };

  // ===================== Catedral de Tepic =====================
  // La catedral manda: la fachada neogótica blanca con sus dos torres de agujas altas ribeteadas de amarillo, las
  // ventanas en ojiva, el rosetón y el portón; a los lados, la nave con contrafuertes. Enfrente, la plaza principal
  // con sus palmas, sus fuentes y los jardines, la gente paseando, el globero y el bolero; al otro lado de la plaza,
  // el Palacio de Gobierno con su cúpula; los portales con sus arcos a un lado.
  function catedral7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12180);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, () => 'town'));
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 12180, W.piso);
    const busy = [];
    // la plaza: piso claro, cuatro jardines, palmas y fuentes
    b.shape('box', V(0, T + .001, .35), V(2.2, .008, 1.7), C('#e8dcc4'));
    for (const [x, z] of [[-.55, .0], [.55, .0], [-.55, .75], [.55, .75]]) { b.shape('box', V(x, T + .004, z), V(.62, .02, .42), C('#7ea65a')); b.shape('box', V(x, T + .002, z), V(.66, .028, .46), C('#d8ccb4')); for (const sd of [-1, 1]) palm(b, x + sd * .2, T + .02, z, 1.6, r, false); parkTree(b, x, z, .8, r); busy.push({ x, z, r: .3 }); }
    fuente(b, 0, .37, .9, '#f2ede2', '#d8cdb8');
    busy.push({ x: 0, z: .37, r: .22 });
    // la catedral: nave con contrafuertes, la fachada con rosetón y portón, y las dos torres de agujas
    const CX = 0, CZ = -1.25, FW = .6, FZ = CZ + .38;
    b.shape('box', V(CX, T, CZ - .12), V(.5, .34, .9), C(CANT)); b.gable(CX, T + .34, CZ - .12, .52, .9, .14, C('#c8c0b0'), 0);
    for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { const z = CZ - .5 + k * .2; b.shape('box', V(CX + sd * .27, T, z), V(.04, .26, .05), C(CANT2)); b.shape('box', V(CX + sd * .251, T + .12, z + .1), V(.004, .12, .05), C('#4a5a6a')); }
    b.shape('box', V(CX, T, FZ), V(FW - .3, .5, .08), C(CANT)); b.shape('cone4', V(CX, T + .5, FZ), V(.2, .16, .05), C(CANT), { rot: E(0, .785, 0) });
    b.shape('box', V(CX, T, FZ + .042), V(.12, .2, .004), C('#5a3a2a')); b.shape('cone4', V(CX, T + .2, FZ + .042), V(.06, .06, .004), C('#5a3a2a'), { rot: E(0, .785, 0) });
    b.shape('cyl12', V(CX, T + .34, FZ + .043), V(.065, .004, .065), C(AMAR), { rot: E(Math.PI / 2, 0, 0) }); b.shape('cyl12', V(CX, T + .34, FZ + .045), V(.045, .004, .045), C('#4a6aa0'), { rot: E(Math.PI / 2, 0, 0) });
    for (const y of [.24, .46]) b.shape('box', V(CX, T + y, FZ + .042), V(FW - .3, .014, .006), C(AMAR));
    for (const sd of [-1, 1]) aguja(b, CX + sd * .22, FZ - .02, { w: .2 });
    busy.push({ x: CX, z: CZ, r: .65 });
    // el atrio con su reja y la gente que sale de misa
    for (let k = 0; k < 9; k++) b.shape('box', V(CX - .4 + k * .1, T, FZ + .2), V(.006, .06, .006), C('#2a2e36'));
    b.shape('box', V(CX - .2, T + .06, FZ + .2), V(.4, .006, .006), C('#2a2e36')); b.shape('box', V(CX + .3, T + .06, FZ + .2), V(.2, .006, .006), C('#2a2e36'));
    // el Palacio de Gobierno al otro lado de la plaza, con su cúpula y sus columnas
    const PX = 0, PZ = 1.55;
    b.shape('box', V(PX, T, PZ), V(1.0, .26, .3), C('#f2e6cc')); b.shape('box', V(PX, T + .26, PZ), V(1.04, .025, .34), C(CANT2));
    for (let k = 0; k < 9; k++) { const x = PX - .44 + k * .11; b.shape('cyl6', V(x, T, PZ - .16), V(.014, .24, .014), C('#fbf8ee')); b.shape('box', V(x, T + .1, PZ - .151), V(.05, .08, .004), C('#4a5a6a')); }
    b.shape('cyl12', V(PX, T + .28, PZ), V(.13, .08, .13), C('#f2e6cc')); b.shape('ico1', V(PX, T + .36, PZ), V(.13, .13, .13), C('#c87a4a')); b.shape('box', V(PX, T + .48, PZ), V(.008, .1, .008), C('#d8d8d0'));
    b.shape('box', V(PX + .06, T + .54, PZ), V(.1, .06, .004), C('#2a8a4a')); b.shape('box', V(PX + .06, T + .54, PZ + .001), V(.034, .06, .004), C('#fbfaf6'));
    busy.push({ x: PX, z: PZ, r: .55 }, { x: PX - .4, z: PZ, r: .2 }, { x: PX + .4, z: PZ, r: .2 });
    // los portales con sus arcos a los lados de la plaza
    for (const sd of [-1, 1]) { const x = sd * 1.35, z = .35; b.shape('box', V(x + sd * .06, T, z), V(.22, .3, 1.1), C(sd > 0 ? '#f2c8a0' : '#f6dc98'), { rot: E(0, 0, 0) }); arcos(b, x - sd * .06, z - .5, x - sd * .06, z + .5, 7, .18, '#e8dcc4', true); busy.push({ x, z: z - .35, r: .2 }, { x, z: z + .35, r: .2 }, { x, z, r: .2 }); }
    // la gente paseando, el globero y los boleros
    gente(b, r, 34, () => { const x = (r() - .5) * 2.1, z = -.4 + r() * 1.6; return hits(busy, x, z, -.03) ? null : [x, z]; });
    globero(b, r, .3, -.25); globero(b, r, -.85, 1.1);
    for (const [x, z] of [[-1.15, -.2], [1.15, .9]]) { b.shape('box', V(x, T, z), V(.06, .06, .05), C('#5a3a2a')); person(b, x, z + .05, 3); person(b, x, z - .04, 1, .0); }
    // las casas y los árboles en las orillas
    orilla(b, r, busy, (x, z) => (Math.abs(x) > 1.6 || z < -1.0 || z > 1.85) && !hits(busy, x, z, .03), { at: (x, z) => 'town', keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Rincón de Guayabitos =====================
  // La bahía manda: el agua mansa y clara en una media luna de arena con las sombrillas de colores y los bañistas;
  // enfrente, la Isla del Coral, verde y redonda, con su playita, su palapa y la lancha de fondo de cristal que va y
  // viene; la banana jalada por la lancha, los kayaks. En la orilla, los hoteles bajos de colores, las palmas y el
  // andador; detrás, el cerro verde.
  function guayabitos7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12190);
    const orZ = x => -.05 + x * x * .12;
    const IX = .7, IZ = 1.6; // la Isla del Coral
    const dentro = (x, z) => z > orZ(x) + .45 ? 'sea' : z > orZ(x) ? 'beach' : z < -1.5 ? 'grass' : 'town';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 12190, W.piso);
    const busy = [], arena = (x, z) => at(x, z) === 'beach', isla = (x, z) => Math.hypot((x - IX) / .62, (z - IZ) / .45) < 1;
    const mar = (x, z) => at(x, z) === 'sea' && !isla(x, z);
    for (const [x, z] of puntos(.3, r)) { if (!mar(x, z)) continue; const k = z < orZ(x) + .8 ? 0 : 1 + (r() < .3 ? 1 : 0); if (r() < .55) b.shape('cyl6', V(x, YW + .003, z), V(.2 + r() * .08, .003, .16 + r() * .06), C(PACIFICO[k])); }
    for (let x = -2.3; x < 2.3; x += .17) { const z = orZ(x) + .47; if (inF(x, z, .05) && mar(x, z)) foam(b, x, YW + .004, z, .1, Math.PI / 2 + x * .2); }
    // la Isla del Coral: el cerro verde con su playita, la palapa y la escalera
    b.shape('ico2', V(IX, YW - .03, IZ), V(.62, .1, .45), C('#ecd9a8'));
    b.shape('ico2', V(IX + .05, YW - .02, IZ - .05), V(.52, .38, .36), C(VOLC[0])); b.shape('ico2', V(IX + .05, YW + .02, IZ - .05), V(.48, .36, .33), C('#5f8a44'));
    for (let k = 0; k < 9; k++) { const a = r() * 6.283, d = r() * .3; tree(b, IX + .05 + Math.cos(a) * d, YW + .3 - d * .5, IZ - .05 + Math.sin(a) * d * .7, 1.5, r, '#4f7a3a'); }
    for (let k = 0; k < 3; k++) { const x = IX - .4 + k * .12, z = IZ - .05; palm(b, x, YW + .05, z + .3, 1.2, r); }
    palapa(b, IX - .3, YW + .06, IZ + .25, 1.8); for (let k = 0; k < 4; k++) person(b, IX - .4 + k * .07, IZ + .36, k, YW - T + .06);
    for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; foam(b, IX + Math.cos(a) * .65, YW + .004, IZ + Math.sin(a) * .48, .1, a + 1.57); }
    busy.push({ x: IX, z: IZ, r: .65 });
    // la lancha de fondo de cristal yendo a la isla, la banana y los kayaks
    lancha(b, IX - 1.0, YW + .012, IZ - .5, .9, '#fbfaf6', 4); b.shape('box', V(IX - 1.0, YW + .1, IZ - .5), V(.08, .006, .18), C('#2fa3d9'), { rot: E(0, .9, 0) });
    { const x = -1.5, z = 1.1, a = 1.3; lancha(b, x, YW + .012, z, a, '#e8433a', 1); for (let k = 1; k <= 3; k++) { const bx = x - Math.sin(a) * (.12 + k * .08), bz = z - Math.cos(a) * (.12 + k * .08); b.shape('cyl12', V(bx, YW + .01, bz), V(.02, .07, .02), C('#f2c230'), { rot: E(Math.PI / 2, a, 0) }); person(b, bx, bz, k, YW - T + .02); } b.shape('box', V(x - Math.sin(a) * .2, YW + .01, z - Math.cos(a) * .2), V(.002, .002, .1), C('#d8d8d0'), { rot: E(0, a, 0) }); }
    for (const [x, z, a] of [[-.4, 1.0, .4], [-.7, 1.6, .2], [1.8, .7, 1.3]]) if (mar(x, z) && inF(x, z, .12)) { b.shape('box', V(x, YW + .004, z), V(.035, .02, .17), C(COLOR[Math.floor(r() * 6)]), { rot: E(0, a, 0) }); person(b, x, z, 2, YW - T); }
    for (let i = 0; i < 14; i++) { const x = -2 + r() * 4, z = orZ(x) + .5 + r() * .4; if (mar(x, z) && inF(x, z, .1)) nadador(b, x, z, false); }
    // la media luna de arena con sombrillas, camastros y bañistas
    for (const [x, z] of puntos(.18, r)) { if (!arena(x, z) || hits(busy, x, z)) continue; if (r() < .26) sombrilla(b, x, z, Math.floor(r() * 6)); else if (r() < .18) person(b, x, z, Math.floor(r() * 6), YB - T); }
    // el andador con palmas y los hoteles bajos de colores
    for (let x = -2.3; x < 2.3; x += .12) { const z = orZ(x) - .06; if (inF(x, z, .05)) b.shape('box', V(x, T - .001, z), V(.13, .012, .12), C('#e6dcc8')); }
    busyLine(busy, -2.4, orZ(0) - .06, 2.4, orZ(0) - .06, .08);
    for (let x = -2.1; x < 2.2; x += .42) { const z = orZ(x) - .2; if (inF(x, z, .1)) palm(b, x, T, z, 1.5, r); busy.push({ x, z, r: .08 }); }
    for (let k = 0; k < 6; k++) { const x = -1.85 + k * .72, z = orZ(x) - .55; if (!inF(x, z, .2)) continue; const h = .22 + (k % 3) * .08, col = ['#f6dc98', '#7fc4d4', '#f4b6c8', '#a6d8a0', '#fbfaf6', '#e8946a'][k]; b.shape('box', V(x, T, z), V(.42, h, .26), C(col)); for (let y = .06; y < h - .02; y += .06) b.shape('box', V(x, T + y, z + .136), V(.38, .012, .012), C('#8fc4d8')); b.shape('box', V(x, T + h, z), V(.44, .015, .28), C('#c8c0b0')); busy.push({ x, z, r: .26 }, { x: x - .15, z, r: .14 }, { x: x + .15, z, r: .14 }); }
    gente(b, r, 16, () => { const x = -2.1 + r() * 4.2, z = orZ(x) - .02 - r() * .1; return inF(x, z, .1) ? [x, z] : null; });
    // el cerro verde de atrás y lo que crece
    const hy = lomas(b, [[-.6, -2.0, 1.4, .6, .36, '#5f8a44'], [1.3, -1.8, .9, .55, .3, '#6a9548']]);
    orilla(b, r, busy, (x, z) => (at(x, z) === 'town' || at(x, z) === 'grass') && !hits(busy, x, z, .03), { at, keep: .65, y: (x, z) => T + hy(x, z) - .02 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Basílica de Jala =====================
  // La basílica manda: el templo gótico grande de cantera gris, con su torre alta de agujas, la nave de arbotantes y
  // la cúpula; detrás, la silueta del volcán Ceboruco. Enfrente, el atrio y la plaza en la Feria del Elote: los
  // elotes gigantes de Jala (más altos que la gente) en exhibición, el concurso con la báscula, los puestos de elote
  // y esquite; la milpa de maíz alto en la orilla; las casas de teja y la gente.
  function jala7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12200);
    const W = cunas(FLOWER7, lado(FLOWER7, TP, (x, z) => x > 1.0 && z > .2 ? 'field' : 'town')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TP(k)), 12200, W.piso);
    const busy = [];
    // el volcán de atrás (la silueta del Ceboruco)
    const hy = lomas(b, [[-.9, -2.05, 1.1, .55, .62, '#7a8a5a'], [-.9, -2.05, .45, .3, .78, '#857a6e'], [.9, -2.0, .9, .5, .32, '#6a9548']]);
    // la basílica: la nave gótica con arbotantes, la torre de agujas, la cúpula y la fachada con rosetón
    const BX = -.1, BZ = -.85;
    b.shape('box', V(BX, T, BZ), V(.5, .38, 1.1), C(GRIS)); b.gable(BX, T + .38, BZ, .52, 1.1, .2, C('#7a766e'), 0);
    for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) { const z = BZ - .45 + k * .22; b.shape('box', V(BX + sd * .36, T, z), V(.06, .24, .05), C(GRIS2)); bar(b, V(BX + sd * .36, T + .24, z), V(BX + sd * .25, T + .36, z), .015, GRIS2); b.shape('cone4', V(BX + sd * .36, T + .24, z), V(.03, .1, .03), C(GRIS2), { rot: E(0, .785, 0) }); b.shape('box', V(BX + sd * .252, T + .14, z + .11), V(.004, .15, .05), C('#4a5a7a')); b.shape('cone4', V(BX + sd * .253, T + .29, z + .11), V(.025, .04, .002), C('#4a5a7a'), { rot: E(0, Math.PI / 2, 0) }); }
    b.shape('cyl12', V(BX, T + .4, BZ - .3), V(.15, .12, .15), C(GRIS)); b.shape('ico1', V(BX, T + .52, BZ - .3), V(.15, .16, .15), C('#8a867e')); b.shape('cone8', V(BX, T + .66, BZ - .3), V(.03, .12, .03), C(GRIS2));
    const FZ = BZ + .56;
    b.shape('box', V(BX, T, FZ), V(.56, .48, .06), C(GRIS)); b.shape('cone4', V(BX, T + .48, FZ), V(.24, .18, .04), C(GRIS), { rot: E(0, .785, 0) });
    b.shape('box', V(BX, T, FZ + .032), V(.13, .22, .004), C('#4a3a2a')); b.shape('cone4', V(BX, T + .22, FZ + .032), V(.066, .08, .003), C('#4a3a2a'), { rot: E(0, .785, 0) });
    for (let k = 0; k < 3; k++) b.shape('cone4', V(BX, T + .22 + k * .03, FZ + .034 + k * .002), V(.08 + k * .02, .09 + k * .02, .002), C(GRIS2), { rot: E(0, .785, 0) });
    b.shape('cyl12', V(BX, T + .37, FZ + .033), V(.07, .004, .07), C('#5a6a8a'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('cyl12', V(BX, T + .37, FZ + .035), V(.04, .004, .04), C('#c8a050'), { rot: E(Math.PI / 2, 0, 0) });
    for (const sd of [-1, 1]) { b.shape('box', V(BX + sd * .26, T, FZ), V(.05, .52, .07), C(GRIS2)); b.shape('cone4', V(BX + sd * .26, T + .52, FZ), V(.035, .14, .035), C(GRIS2), { rot: E(0, .785, 0) }); }
    aguja(b, BX + .38, FZ - .1, { w: .22, h1: .7, col: GRIS, trim: GRIS2 });
    busy.push({ x: BX, z: BZ, r: .65 }, { x: BX + .38, z: FZ - .1, r: .2 });
    // el atrio y la plaza de la feria
    b.shape('box', V(BX, T + .001, FZ + .5), V(1.5, .008, .8), C('#dcd4c4'));
    // los elotes gigantes de Jala en exhibición: mazorcas más altas que la gente, con sus hojas abiertas
    const elote = (x, z, a, s = 1) => { b.shape('cyl12', V(x, T + .04 * s, z), V(.05 * s, .32 * s, .05 * s), C('#f2c230'), { rot: E(0, a, .08) }); b.shape('ico1', V(x + .012 * s, T + .36 * s, z), V(.05 * s, .06 * s, .05 * s), C('#f2c230')); for (let k = 0; k < 4; k++) { const ang = a + k * 1.57; b.shape('cone4', V(x + Math.cos(ang) * .04 * s, T, z + Math.sin(ang) * .04 * s), V(.035 * s, .26 * s, .01 * s), C(['#a8b860', '#c8c478', '#98a858'][k % 3]), { rot: E(Math.sin(ang) * .3, -ang, -Math.cos(ang) * .3) }); } b.shape('cone4', V(x + .012 * s, T + .4 * s, z), V(.02 * s, .1 * s, .02 * s), C('#c8945a')); };
    for (const [x, z, a, s] of [[-.55, FZ + .35, 0, 1.1], [-.38, FZ + .45, .6, .95], [.25, FZ + .42, 1.2, 1.15], [.42, FZ + .3, 2.1, 1]]) { b.shape('box', V(x, T, z), V(.14, .04, .14), C('#a88158')); elote(x, z, a, s); busy.push({ x, z, r: .1 }); }
    // el concurso: la mesa de los jueces, la báscula y las mazorcas en fila
    const MX = -.05, MZ = FZ + .78; b.shape('box', V(MX, T, MZ), V(.5, .07, .12), C('#f2ede2')); b.shape('box', V(MX, T + .07, MZ), V(.52, .006, .14), C('#2a8a4a'));
    for (let k = 0; k < 6; k++) b.shape('cyl12', V(MX - .2 + k * .08, T + .09, MZ), V(.016, .05, .016), C('#f2c230'), { rot: E(0, 0, Math.PI / 2) });
    b.shape('box', V(MX + .32, T, MZ), V(.08, .1, .07), C('#5a6a7a')); b.shape('box', V(MX + .32, T + .1, MZ), V(.1, .01, .09), C('#c8c8c0'));
    for (let k = 0; k < 4; k++) person(b, MX - .15 + k * .1, MZ - .1, k);
    busy.push({ x: MX, z: MZ, r: .3 });
    // los puestos de elote y esquite con su papel picado
    for (const [x, z, k] of [[-.9, .7, 0], [-.75, 1.05, 2], [.75, .95, 4], [.95, .65, 1]]) { stall(b, x, z, 0, COLOR[k]); humo(b, r, x, T + .12, z, 2); person(b, x, z + .1, k); busy.push({ x, z, r: .13 }); }
    papelPicado(b, -.9, .55, .95, .5, T + .34); papelPicado(b, -.75, 1.2, .75, 1.1, T + .3);
    gente(b, r, 30, () => { const x = BX + (r() - .5) * 1.6, z = FZ + .15 + r() * 1.0; return hits(busy, x, z, -.02) || !inF(x, z, .15) ? null : [x, z]; });
    // la milpa de maíz alto en la orilla del lado del campo
    for (const [x, z] of puntos(.12, r)) { if (at(x, z) !== 'field' || hits(busy, x, z) || !inF(x, z, .03)) continue; cornLite(b, x, T, z, 1.6, r); }
    // las casas de teja en la orilla
    orilla(b, r, busy, (x, z) => at(x, z) === 'town' && (Math.abs(x - BX) > .9 || z > 1.3 || z < -1.3) && !hits(busy, x, z, .03), { at, keep: .6, y: (x, z) => T + hy(x, z) - .02 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Islas Marías =====================
  // La isla manda: la Isla María Madre, verde y alta, con su caleta y el muelle donde llega el barco; el viejo
  // penal convertido en reserva: las barracas largas de techo rojo, la torre de vigilancia, la iglesita del poblado
  // de Puerto Balleto y el mural; en la punta, el faro blanco. Los venados y los mapaches en la orilla del bosque,
  // los visitantes con su guía; alrededor, el mar con las ballenas jorobadas soplando.
  function marias7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12210);
    const A = .2, ca = Math.cos(A), sa = Math.sin(A), IX = -.2, IZ = -.45;
    const iso = (x, z) => { const u = (x - IX) * ca + (z - IZ) * sa, v = -(x - IX) * sa + (z - IZ) * ca; return Math.hypot(u / 1.95, v / 1.35) * (1 + .07 * Math.sin(Math.atan2(v, u) * 4 + 1)); };
    const W = cunas(FLOWER7, (x, z) => iso(x, z) < 1.02 ? (z > IZ + .55 && x > -.9 && x < .7 ? 'beach' : 'grass') : 'sea'), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, PLAYA, W.piso), 12210, W.piso);
    const busy = [], mar = (x, z) => iso(x, z) > 1;
    for (const [x, z] of puntos(.3, r)) { if (!mar(x, z)) continue; const k = iso(x, z) < 1.2 ? 0 : iso(x, z) < 1.5 ? 1 : 2 + (r() < .4 ? 1 : 0); if (r() < .55) b.shape('cyl6', V(x, YW + .003, z), V(.2 + r() * .08, .003, .16 + r() * .06), C(PACIFICO[k])); }
    for (let k = 0; k < 40; k++) { const a = k / 40 * 6.283, x = IX + Math.cos(a) * 1.95 * ca - Math.sin(a) * 1.35 * sa, z = IZ + Math.cos(a) * 1.95 * sa + Math.sin(a) * 1.35 * ca; if (inF(x, z, .05) && r() < .7) foam(b, x + Math.cos(a) * .05, YW + .004, z + Math.sin(a) * .05, .1, -a); }
    // la sierra verde de la isla atrás
    const hy = lomas(b, [[IX - .5, IZ - .7, 1.2, .55, .48, '#5a8a40'], [IX + .9, IZ - .5, .8, .5, .36, '#628f44']]);
    // el muelle y el barco que llega
    const M0 = [-.1, .3], M1 = [-.1, 1.25];
    b.shape('box', V(M0[0], T - .01, (M0[1] + M1[1]) / 2), V(.16, .03, M1[1] - M0[1]), C('#c8c0b0')); for (let z = M0[1] + .15; z < M1[1]; z += .22) for (const sd of [-1, 1]) b.shape('cyl6', V(M0[0] + sd * .07, YW - .03, z), V(.014, T - YW + .03, .014), C('#9a9488'));
    busyLine(busy, ...M0, ...M1, .12);
    { const x = .28, z = 1.15, a = 0; b.shape('box', V(x, YW - .01, z), V(.2, .08, .7), C('#fbfaf6'), { rot: E(0, a, 0) }); b.shape('cone4', V(x, YW - .01, z + .42), V(.14, .16, .06), C('#fbfaf6'), { rot: E(Math.PI / 2, a, 0) }); b.shape('box', V(x, YW + .07, z - .05), V(.16, .1, .34), C('#e8e4da')); b.shape('box', V(x, YW + .17, z - .1), V(.12, .07, .16), C('#e8e4da')); b.shape('box', V(x, YW + .02, z), V(.205, .02, .7), C('#2f5f9a')); for (let k = 0; k < 4; k++) b.shape('box', V(x + .081, YW + .1, z - .18 + k * .09), V(.004, .03, .05), C('#3a4a5a')); for (let k = 0; k < 5; k++) person(b, x - .05 + (k % 2) * .1, z + .1 + k * .04, k, YW - T + .1); }
    // el viejo penal: las barracas largas de techo rojo, la torre de vigilancia y la barda
    for (let k = 0; k < 4; k++) { const x = -1.25 + (k % 2) * .5, z = -.35 - Math.floor(k / 2) * .4, y = T + hy(x, z) - .02; b.shape('box', V(x, y, z), V(.42, .14, .2), C('#f2ece0')); b.gable(x, y + .14, z, .45, .23, .07, C('#b8443a'), Math.PI / 2); for (let j = 0; j < 4; j++) b.shape('box', V(x - .15 + j * .1, y + .04, z + .101), V(.04, .06, .004), C('#4a4a50')); busy.push({ x, z, r: .24 }); }
    const VX = -1.65, VZ = .1; for (const [dx, dz] of [[-.05, -.05], [.05, -.05], [-.05, .05], [.05, .05]]) b.shape('box', V(VX + dx, T, VZ + dz), V(.014, .4, .014), C('#8a8478')); b.shape('box', V(VX, T + .4, VZ), V(.16, .1, .16), C('#e8e4da')); b.shape('cone4', V(VX, T + .5, VZ), V(.13, .06, .13), C('#b8443a'), { rot: E(0, .785, 0) }); busy.push({ x: VX, z: VZ, r: .12 });
    for (let t = 0; t < 1; t += .08) { const x = -1.6 + t * 1.0, z = .3 - t * .05; b.shape('box', V(x, T, z), V(.09, .08, .025), C('#e0dace')); }
    // el poblado de Puerto Balleto: la iglesita, el mural y las casas
    const IGX = .55, IGZ = -.1; b.shape('box', V(IGX, T, IGZ), V(.18, .16, .3), C('#f6efe0')); b.gable(IGX, T + .16, IGZ, .2, .3, .08, C('#b8443a'), 0); b.shape('box', V(IGX, T, IGZ + .16), V(.2, .28, .03), C('#f6efe0')); b.shape('cone4', V(IGX, T + .28, IGZ + .16), V(.08, .08, .02), C('#f6efe0'), { rot: E(0, .785, 0) }); b.shape('box', V(IGX, T + .36, IGZ + .16), V(.008, .06, .008), C('#3a3a3a'));
    b.shape('box', V(IGX, T, IGZ + .176), V(.06, .1, .004), C('#5a3a2a')); busy.push({ x: IGX, z: IGZ, r: .2 });
    const MUX = 1.0, MUZ = .3; b.shape('box', V(MUX, T, MUZ), V(.5, .2, .04), C('#f2ece0')); for (let k = 0; k < 5; k++) b.shape('box', V(MUX - .2 + k * .1, T + .04 + (k % 2) * .03, MUZ + .021), V(.08, .1, .004), C(COLOR[k])); busy.push({ x: MUX, z: MUZ, r: .28 });
    for (const [x, z] of [[.25, -.4], [.95, -.25], [1.25, -.6], [.6, -.6]]) { if (hits(busy, x, z)) continue; const y = T + hy(x, z) - .02; b.shape('box', V(x, y, z), V(.18, .12, .15), C(['#f2ece0', '#f6dc98', '#a6d8a0'][Math.floor(r() * 3)])); b.gable(x, y + .12, z, .2, .17, .06, C('#b8443a'), 0); busy.push({ x, z, r: .13 }); }
    // el faro blanco en la punta
    const FX = 1.55, FZ = -.15; b.shape('box', V(FX, T, FZ), V(.16, .08, .16), C('#fbfaf6')); b.shape('cyl12', V(FX, T + .08, FZ), V(.05, .46, .05), C('#fbfaf6')); b.shape('cyl12', V(FX, T + .54, FZ), V(.075, .015, .075), C('#3a3a3a')); b.shape('cyl12', V(FX, T + .555, FZ), V(.04, .06, .04), C('#f6e8a0')); b.shape('cone8', V(FX, T + .615, FZ), V(.055, .05, .055), C('#c8352e'));
    busy.push({ x: FX, z: FZ, r: .14 });
    // la caleta de arena con los visitantes y su guía
    gente(b, r, 18, () => { const x = -.85 + r() * 1.5, z = .15 + r() * .5; return hits(busy, x, z, -.03) || mar(x, z) ? null : [x, z, at(x, z) === 'beach' ? YB - T : 0]; });
    // los venados y los mapaches en la orilla del bosque
    const venado = (x, z, a, y) => { b.shape('box', V(x, y + .04, z), V(.025, .03, .07), C('#a87a4a'), { rot: E(0, a, 0) }); for (const [u, v] of [[-.01, -.025], [.01, -.025], [-.01, .025], [.01, .025]]) b.shape('box', V(x + Math.cos(a) * u + Math.sin(a) * v, y, z - Math.sin(a) * u + Math.cos(a) * v), V(.005, .04, .005), C('#7a5a3a')); b.shape('box', V(x + Math.sin(a) * .045, y + .07, z + Math.cos(a) * .045), V(.016, .03, .02), C('#a87a4a'), { rot: E(.4, a, 0) }); };
    for (const [x, z, a] of [[-.7, -.95, .5], [-.55, -1.1, 2.2], [.9, -.95, 1.2]]) if (!hits(busy, x, z)) venado(x, z, a, T + hy(x, z) - .01);
    for (const [x, z] of [[-.3, -.65], [.1, -.75]]) { const y = T + hy(x, z); b.shape('oct1', V(x, y + .015, z), V(.02, .016, .03), C('#8a8478')); b.shape('box', V(x, y + .022, z - .03), V(.01, .01, .025), C('#3a3a3a')); }
    // las ballenas jorobadas soplando en el mar
    for (const [x, z, a] of [[-1.7, 1.25, .5], [1.9, .95, 2.4]]) if (mar(x, z) && inF(x, z, .15)) { b.shape('oct1', V(x, YW, z), V(.08, .035, .2), C('#3a4650'), { rot: E(0, a, 0) }); for (let k = 0; k < 3; k++) b.shape('oct1', V(x + Math.sin(a) * .1, YW + .08 + k * .05, z + Math.cos(a) * .1), V(.02 + k * .01, .025, .02 + k * .01), C('#f2f6f8')); }
    { const x = -1.2, z = 1.8; if (mar(x, z) && inF(x, z, .1)) { b.shape('box', V(x, YW + .06, z), V(.004, .1, .06), C('#3a4650'), { rot: E(0, .4, 0) }); b.shape('box', V(x, YW + .12, z), V(.004, .04, .18), C('#3a4650'), { rot: E(0, .4, 0) }); foam(b, x, YW + .004, z, .12, .4); } }
    // el bosque seco de la isla
    orilla(b, r, busy, (x, z) => !mar(x, z) && at(x, z) === 'grass' && iso(x, z) < .95 && !hits(busy, x, z, .03), { at: () => 'forest', keep: .7, y: (x, z) => T + hy(x, z) - .02 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Chacala =====================
  // La caleta manda: la media luna de arena dorada escondida entre dos peñas altas de roca volcánica con su copete
  // de selva, el agua quieta y verde azulada; las pangas de colores jaladas en la arena, la fila de palapas de los
  // restaurantes con sus mesas, el muellecito de piedra; detrás, el palmar y las casitas del pueblo de pescadores.
  function chacala7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12220);
    const orZ = x => .2 - Math.cos(x * .75) * .45;
    const pena1 = [-1.75, .85], pena2 = [1.75, .7];
    const dentro = (x, z) => z > orZ(x) + .4 ? 'sea' : z > orZ(x) ? 'beach' : 'jungle';
    const W = cunas(FLOWER7, lado(FLOWER7, (k, x, z) => k === 4 ? 'grass' : k === 3 || k === 5 ? 'beach' : dentro(x, z) === 'sea' ? 'sea' : 'beach', dentro)), at = W.at;
    floorBlend(g, FLOWER7, conMar(nb, COSTA, W.piso), 12220, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea', arena = (x, z) => at(x, z) === 'beach';
    for (const [x, z] of puntos(.3, r)) { if (!mar(x, z)) continue; if (r() < .55) b.shape('cyl6', V(x, YW + .003, z), V(.2 + r() * .08, .003, .16 + r() * .06), C(['#6ac8c0', '#5ab8b8', '#4aa0b0'][Math.min(2, Math.floor((z - orZ(x)) * 1.2))])); }
    for (let x = -1.4; x < 1.4; x += .16) { const z = orZ(x) + .42; if (mar(x, z) && inF(x, z, .05)) foam(b, x, YW + .004, z, .09, Math.PI / 2 + x * .4); }
    // las dos peñas que cierran la caleta
    for (const [x, z, R, h] of [[...pena1, .55, .62], [...pena2, .5, .55]]) { pena(b, r, x, z, R, h); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283; foam(b, x + Math.cos(a) * (R + .08), YW + .004, z + Math.sin(a) * (R + .06), .1, a + 1.57); if (k % 2) roca(b, r, x + Math.cos(a) * (R + .12), z + Math.sin(a) * (R + .1)); } for (let k = 0; k < 3; k++) pelicano(b, x - .1 + k * .1, YW + h - .02, z + .05, r() * 6); busy.push({ x, z, r: R + .1 }); }
    // el muellecito de piedra junto a la peña de la derecha
    for (let k = 0; k < 6; k++) b.shape('box', V(1.25 - k * .04, YW, orZ(1.25) + .15 + k * .1), V(.14, T - YW + .02, .11), C(PIEDRA[k % 4]));
    busyLine(busy, 1.25, orZ(1.25), 1.05, orZ(1.25) + .7, .1);
    // las pangas en la arena y en el agua
    for (const [x, a, col] of [[-.9, .3, '#2fa3d9'], [-.6, .1, '#e8433a'], [.5, -.2, '#f2c230'], [.8, -.4, '#5aa860']]) { const z = orZ(x) + .22; if (!arena(x, z)) continue; lancha(b, x, YB + .012, z, a, col, 0); busy.push({ x, z, r: .14 }); }
    for (const [x, z, a, col] of [[-.3, 1.5, 1.2, '#fbfaf6'], [.4, 1.8, .4, '#2fa3d9'], [-1.0, 1.75, 2.0, '#e84a8a']]) if (mar(x, z) && inF(x, z, .15)) lancha(b, x, YW + .012, z, a, col, 2);
    for (let i = 0; i < 10; i++) { const x = -1.2 + r() * 2.4, z = orZ(x) + .45 + r() * .5; if (mar(x, z) && !hits(busy, x, z)) nadador(b, x, z, false); }
    // la fila de palapas de los restaurantes con sus mesas
    for (let k = 0; k < 6; k++) { const x = -1.15 + k * .46, z = orZ(x) - .05; if (!inF(x, z, .1) || hits(busy, x, z)) continue; for (const [dx, dz] of [[-.13, -.1], [.13, -.1], [-.13, .1], [.13, .1]]) b.shape('cyl6', V(x + dx, T, z + dz), V(.009, .15, .009), C('#7a5a3a')); b.shape('cone6', V(x, T + .15, z), V(.27, .11, .2), C('#c8a458')); for (const dx of [-.07, .07]) { b.shape('cyl12', V(x + dx, T, z + .02), V(.028, .045, .028), C(COLOR[(k + 3) % 7])); person(b, x + dx + .03, z + .03, k + (dx > 0 ? 1 : 0)); } busy.push({ x, z, r: .22 }); }
    for (const [x, z] of puntos(.2, r)) { if (!arena(x, z) || hits(busy, x, z)) continue; if (r() < .14) sombrilla(b, x, z, Math.floor(r() * 6)); else if (r() < .14) person(b, x, z, Math.floor(r() * 6), YB - T); }
    // el palmar y las casitas del pueblo de pescadores
    grove(b, r, busy, { step: .27, keep: .75, m: .08, test: (x, z) => at(x, z) !== 'sea' && !arena(x, z) && !hits(busy, x, z, .02), plant: (x, z) => { const u = r(); if (u < .25 && z > -1.6) casaTeja(b, r, x, z, Math.atan2(-x, -z + 2)); else if (u < .7) palm(b, x, T, z, 1.4 + r() * .3, r); else selva(b, r, x, z); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Ixtlán del Río =====================
  // El templo redondo manda: el gran basamento circular de Quetzalcóatl-Ehécatl, el dios del viento, con su
  // escalinata y, encima, el muro redondo con las ventanas en forma de cruz (las de Ehécatl) por donde pasa el aire;
  // alrededor, la plaza ceremonial con las plataformas bajas, los altares y los cuartos del palacio; los visitantes
  // y su guía; en las orillas, los campos de maíz y de agave.
  function ixtlan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12230);
    const W = cunas(FLOWER7, lado(FLOWER7, CAMPO, (x, z) => Math.hypot(x * .85, z) < 1.55 ? 'grass' : z < -1.1 ? 'town' : 'field')), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => CAMPO(k)), 12230, W.piso);
    const busy = [], PI = ['#c8b494', '#bca888', '#d2c0a0', '#b09c7e'];
    // la plaza ceremonial de tierra apisonada
    b.shape('cyl12', V(.1, T + .001, .1), V(1.35, .008, 1.15), C('#d8c8a6'));
    // el templo redondo: dos cuerpos circulares, la escalinata y el muro con las ventanas en cruz
    const TX = -.15, TZ = -.35, R1 = .62, R2 = .5, H1 = .14, H2 = .12;
    b.shape('cyl12', V(TX, T, TZ), V(R1, H1, R1), C(PI[0])); b.shape('cyl12', V(TX, T + H1, TZ), V(R1 + .015, .015, R1 + .015), C(PI[3]));
    b.shape('cyl12', V(TX, T + H1 + .015, TZ), V(R2, H2, R2), C(PI[2])); b.shape('cyl12', V(TX, T + H1 + H2 + .015, TZ), V(R2 + .015, .015, R2 + .015), C(PI[3]));
    const YT = T + H1 + H2 + .03, RM = .32;
    for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283; b.shape('box', V(TX + Math.cos(a) * RM, YT, TZ + Math.sin(a) * RM), V(.09, .2, .07), C(PI[k % 2 ? 1 : 2]), { rot: E(0, -a + 1.57, 0) }); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + .26, x = TX + Math.cos(a) * (RM + .037), z = TZ + Math.sin(a) * (RM + .037); b.shape('box', V(x, YT + .05, z), V(.022, .1, .006), C(OSCURO), { rot: E(0, -a + 1.57, 0) }); b.shape('box', V(x, YT + .085, z), V(.06, .024, .006), C(OSCURO), { rot: E(0, -a + 1.57, 0) }); }
    b.shape('cyl12', V(TX, YT, TZ), V(RM - .04, .01, RM - .04), C('#c8b89a'));
    { const a = 1.57 - .35, s = Math.sin(a), c = Math.cos(a), n = 9; for (let i = 0; i < n; i++) { const f = i / n, y = T + f * (H1 + H2), d = R1 + .2 - f * (R1 - R2 + .22); b.shape('box', V(TX + c * d, y, TZ + s * d), V(.3, (H1 + H2) / n + .006, .1), C(i % 2 ? PI[1] : PI[2]), { rot: E(0, -a + 1.57, 0) }); } for (const sd of [-1, 1]) b.shape('box', V(TX + c * (R1 + .05) - s * sd * .17, T, TZ + s * (R1 + .05) + c * sd * .17), V(.05, .2, .32), C(PI[3]), { rot: E(-.4, -a + 1.57, 0) }); }
    busy.push({ x: TX, z: TZ, r: R1 + .1 }, { x: TX + .25, z: TZ + .75, r: .2 });
    // las plataformas bajas, los altares y los cuartos del palacio
    for (const [x, z, w, d, h] of [[.9, -.6, .5, .32, .08], [1.0, .3, .3, .55, .1], [-.95, .55, .55, .3, .08], [.3, .95, .7, .26, .06]]) { b.shape('box', V(x, T, z), V(w, h, d), C(PI[Math.floor(r() * 4)])); b.shape('box', V(x, T + h, z), V(w - .04, .012, d - .04), C('#c8b89a')); for (let k = 0; k < 3; k++) b.shape('box', V(x, T + h * (k + 1) / 3, z + d / 2 + .02 + (2 - k) * .02), V(.14, h / 3 + .004, .04), C(PI[1])); busy.push({ x, z, r: Math.max(w, d) / 2 + .04 }); }
    for (const [x, z] of [[.4, -.1], [-.6, .25], [.55, .55]]) { b.shape('box', V(x, T, z), V(.12, .05, .12), C(PI[2])); b.shape('box', V(x, T + .05, z), V(.1, .006, .1), C(PI[0])); busy.push({ x, z, r: .1 }); }
    const PX = -1.05, PZ = -.35; for (const [u, v, w, d] of [[0, -.18, .5, .04], [0, .18, .5, .04], [-.25, 0, .04, .4], [.25, 0, .04, .4], [0, 0, .04, .4]]) b.shape('box', V(PX + u, T, PZ + v), V(w, .08, d), C(PI[Math.floor(r() * 4)]));
    busy.push({ x: PX, z: PZ, r: .3 });
    // los visitantes y su guía
    gente(b, r, 20, () => { const x = -1 + r() * 2.2, z = -.9 + r() * 2; return hits(busy, x, z, -.02) || Math.hypot(x * .85 - .1, z - .1) > 1.25 ? null : [x, z]; });
    for (let k = 0; k < 3; k++) person(b, TX - .1 + k * .1, TZ + .05, k, YT - T);
    // en las orillas, la milpa y los campos de agave; el pueblo de atrás
    for (const [x, z] of puntos(.15, r)) { if (at(x, z) !== 'field' || hits(busy, x, z) || !inF(x, z, .04) || Math.hypot(x * .85, z) < 1.6) continue; if (x < 0) cornLite(b, x, T, z, 1.4, r); else agave(b, x, T, z, 1.1, r); }
    orilla(b, r, busy, (x, z) => at(x, z) !== 'field' && Math.hypot(x * .85, z) > 1.4 && !hits(busy, x, z, .03), { at, keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Salto de Jumatán =====================
  // La cascada manda: la caída alta y blanca que baja por la pared de roca entre la selva hasta la poza verde;
  // arriba, el río que llega; a un lado, la vieja hidroeléctrica de ladrillo con su tubería que baja por la ladera;
  // el puente colgante sobre la poza, los nadadores, las escaleras de piedra y las palapas; la selva alta
  // alrededor con sus plátanos.
  function jumatan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12240);
    const PX = -.1, PZ = .15, PRR = .62, WZ = -.75; // la poza y la pared
    const dentro = (x, z) => Math.hypot(x - PX, (z - PZ) * 1.2) < PRR + .15 || (Math.abs(x - PX - (z + 2.6) * .05) < .3 && z < WZ) ? 'water' : 'jungle';
    const W = cunas(FLOWER7, lado(FLOWER7, SELVA, dentro)), at = W.at;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SELVA(k)), 12240, W.piso);
    const busy = [];
    // la pared de roca de atrás, alta, con el río arriba
    const HW = .85;
    for (let x = -2.3; x < 2.3; x += .2) { const z = WZ - .12 - Math.abs(x) * .18 + Math.sin(x * 3) * .05; if (!inF(x, z, -.1)) continue; const h = HW - Math.abs(x) * .18 + (r() - .5) * .08; b.shape('box', V(x, T - .02, z - .2), V(.22, h + .02, .5), C(PIEDRA[Math.floor(r() * 4)]), { rot: E(0, (r() - .5) * .2, 0) }); b.shape('box', V(x, T + h, z - .2), V(.21, .015, .49), C('#5a8a40')); busyLine(busy, x, z - .4, x, z, .14); }
    const RX = PX + .05, RT = T + HW - .02;
    b.shape('box', V(RX, RT, WZ - .9), V(.42, .02, 1.5), C('#5a9a88'));
    // la cascada: cortina blanca que cae de la pared a la poza, con su espuma
    const ZC = WZ - .02;
    for (let k = 0; k < 7; k++) { const x = RX - .15 + k * .05; b.shape('box', V(x, YW, ZC + (k % 2) * .015), V(.045, RT - YW + .01, .02), C(k % 2 ? '#f6fbfc' : '#e6f2f4')); }
    for (let k = 0; k < 4; k++) b.shape('box', V(RX - .1 + k * .07, YW + (RT - YW) * (.3 + k * .15), ZC + .025), V(.012, .1, .006), C('#c8e6ec'));
    for (let k = 0; k < 8; k++) { const a = k / 8 * 3.14; b.shape('oct1', V(RX + Math.cos(a) * .2, YW + .02, ZC + .08 + Math.sin(a) * .1), V(.07, .03, .05), C('#fbfcfc')); }
    // la poza verde y los nadadores
    b.shape('cyl12', V(PX, YW + .003, PZ), V(PRR, .003, PRR / 1.2), C('#4fa89a')); b.shape('cyl12', V(PX, YW + .005, PZ + .1), V(PRR * .55, .003, PRR * .45), C('#62b8a8'));
    for (let k = 0; k < 20; k++) { const a = k / 20 * 6.283; if (Math.sin(a) < -.6) continue; b.shape('ico0', V(PX + Math.cos(a) * PRR, YW, PZ + Math.sin(a) * PRR / 1.2), V(.09, .06, .07), C(PIEDRA[k % 4])); }
    for (let i = 0; i < 7; i++) { const a = r() * 6.283, d = r() * (PRR - .15); nadador(b, PX + Math.cos(a) * d, PZ + .1 + Math.sin(a) * d * .7, i % 3 === 0); }
    busy.push({ x: PX, z: PZ, r: PRR + .05 });
    // el puente colgante sobre la poza
    const B0 = [PX - .75, PZ + .25], B1 = [PX + .75, PZ + .45], BY = T + .18;
    for (let i = 0; i <= 14; i++) { const t = i / 14, x = B0[0] + (B1[0] - B0[0]) * t, z = B0[1] + (B1[1] - B0[1]) * t, y = BY - Math.sin(t * Math.PI) * .07; b.shape('box', V(x, y, z), V(.1, .008, .1), C('#a88158'), { rot: E(0, -Math.atan2(B1[1] - B0[1], B1[0] - B0[0]), 0) }); }
    for (const [x, z] of [B0, B1]) for (const sd of [-1, 1]) b.shape('box', V(x, T, z + sd * .055), V(.016, .26, .016), C('#6e5238'));
    for (const sd of [-1, 1]) for (let i = 0; i < 14; i++) { const t0 = i / 14, t1 = (i + 1) / 14, P = t => [B0[0] + (B1[0] - B0[0]) * t, B0[1] + (B1[1] - B0[1]) * t + sd * .055, BY + .08 - Math.sin(t * Math.PI) * .06]; const [x0, z0, y0] = P(t0), [x1, z1, y1] = P(t1); bar(b, V(x0, y0, z0), V(x1, y1, z1), .003, '#d8c8a0'); }
    for (let k = 0; k < 3; k++) { const t = .3 + k * .2; person(b, B0[0] + (B1[0] - B0[0]) * t, B0[1] + (B1[1] - B0[1]) * t, k, BY - T - Math.sin(t * Math.PI) * .07); }
    busyLine(busy, ...B0, ...B1, .1);
    // la vieja hidroeléctrica de ladrillo con su tubería que baja por la ladera
    const HX = 1.2, HZ = -.35;
    b.shape('box', V(HX, T, HZ), V(.4, .24, .28), C('#b8664a')); b.gable(HX, T + .24, HZ, .43, .31, .1, C('#8a8478'), Math.PI / 2);
    for (let k = 0; k < 3; k++) { b.shape('box', V(HX - .12 + k * .12, T + .06, HZ + .141), V(.06, .12, .004), C('#3e4a5a')); b.shape('cyl12', V(HX - .12 + k * .12, T + .18, HZ + .141), V(.03, .004, .03), C('#3e4a5a'), { rot: E(Math.PI / 2, 0, 0) }); }
    b.shape('cyl12', V(HX + .15, T + .24, HZ - .05), V(.03, .2, .03), C('#9a5a42'));
    bar(b, V(HX - .1, T + .2, HZ - .14), V(HX - .45, T + HW, WZ - .45), .03, '#5a5a5a');
    for (let t = .2; t < 1; t += .25) b.shape('box', V(HX - .1 - .35 * t, T + .2 + (HW - .2) * t - .05, HZ - .14 + (WZ - .45 - HZ + .14) * t), V(.05, .05, .05), C('#c8c0b0'));
    busy.push({ x: HX, z: HZ, r: .3 });
    // las escaleras de piedra que bajan a la poza y las palapas
    for (let k = 0; k < 8; k++) { const x = -1.3 + k * .08, z = -.55 + k * .1; b.shape('box', V(x, T + (7 - k) * .02, z), V(.14, .03, .1), C(PIEDRA[k % 4]), { rot: E(0, .7, 0) }); }
    busyLine(busy, -1.3, -.55, -.74, .15, .1);
    for (const [x, z] of [[-1.15, .55], [.95, .65]]) { for (const [dx, dz] of [[-.1, -.08], [.1, -.08], [-.1, .08], [.1, .08]]) b.shape('cyl6', V(x + dx, T, z + dz), V(.008, .14, .008), C('#7a5a3a')); b.shape('cone6', V(x, T + .14, z), V(.22, .1, .17), C('#c8a458')); for (const sd of [-1, 1]) person(b, x + sd * .05, z + .03, Math.floor(r() * 6)); busy.push({ x, z, r: .2 }); }
    gente(b, r, 8, () => { const a = r() * 6.283, x = PX + Math.cos(a) * (PRR + .12), z = PZ + Math.sin(a) * (PRR + .1) / 1.2; return z < PZ - .2 || hits(busy, x, z, -.12) ? null : [x, z]; });
    // la selva alta con sus plátanos, también arriba de la pared
    for (const [x, z] of puntos(.3, r)) { if (z > WZ - .45 || !inF(x, z, .1) || Math.abs(x - RX) < .3 || r() < .35) continue; const y = T + HW - Math.abs(x) * .18; if (r() < .4) bigLeaf(b, x, y, z, 1.3, r); else tree(b, x, y, z, 2.0, r, ['#3f7d4a', '#4a8a50', '#36704a'][Math.floor(r() * 3)]); }
    orilla(b, r, busy, (x, z) => z > WZ && at(x, z) === 'jungle' && !hits(busy, x, z, .03), { at: () => 'jungle', keep: .75, step: .24 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Arte de chaquira (rincón de 3) =====================
  // La cabeza de jaguar manda: la gran cabeza cubierta de chaquira de colores en franjas y grecas, y el venado azul
  // de chaquira a su lado; la ramada del taller con los artesanos wixárika sentados ensartando chaquira sobre la
  // cera; las tablas de estambre (nierikas) colgadas; la gente con su ropa blanca bordada y el sombrero de plumas.
  function chaquira3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12300);
    const W = cunas(T3, lado(T3, TP, () => 'town')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(TP)), 12300, W.piso);
    const busy = [], CHQ = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#e84a8a', '#1f2a5a', '#fbfaf6'];
    const wixarika = (x, z, i, y = 0) => { person(b, x, z, 7, y); b.shape('cone8', V(x, T + y, z), V(.022, .045, .022), C('#fbfaf6')); b.shape('cyl12', V(x, T + y + .01, z), V(.023, .008, .023), C(CHQ[i % 6])); b.shape('cyl12', V(x, T + y + .062, z), V(.026, .003, .026), C('#e8dcb8')); b.shape('cyl6', V(x, T + y + .062, z), V(.012, .012, .012), C('#e8dcb8')); b.shape('box', V(x + .012, T + y + .08, z), V(.003, .03, .003), C(CHQ[(i + 2) % 6])); };
    b.shape('cyl12', V(.5, T + .001, .85), V(.85, .008, .85), C('#e8dcc4'));
    // la cabeza de jaguar de chaquira: bolas en franjas de color, orejas, ojos y hocico
    const JX = .45, JZ = .55, JY = T + .06;
    b.shape('box', V(JX, T, JZ), V(.32, .06, .3), C('#5a3a2a'));
    for (let k = 0; k < 6; k++) b.shape('ico1', V(JX, JY + .04 + k * .035, JZ), V(.17 - Math.abs(k - 2.5) * .018, .02, .15 - Math.abs(k - 2.5) * .016), C(CHQ[k % 7]));
    b.shape('ico1', V(JX, JY + .14, JZ + .08), V(.09, .07, .08), C('#f2c230')); b.shape('ico1', V(JX, JY + .12, JZ + .15), V(.04, .03, .03), C('#1f2a5a'));
    for (const sd of [-1, 1]) { b.shape('cone6', V(JX + sd * .1, JY + .22, JZ - .02), V(.045, .07, .03), C('#e8433a')); b.shape('ico1', V(JX + sd * .06, JY + .17, JZ + .12), V(.025, .018, .01), C('#5aa860')); b.shape('oct1', V(JX + sd * .06, JY + .17, JZ + .128), V(.01, .01, .006), C('#1f2a2a')); for (let k = 0; k < 3; k++) b.shape('box', V(JX + sd * (.06 + k * .02), JY + .1 + k * .015, JZ + .14), V(.03, .004, .004), C('#fbfaf6'), { rot: E(0, 0, sd * .3) }); }
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; b.shape('oct1', V(JX + Math.cos(a) * .16, JY + .12 + Math.sin(a * 2) * .02, JZ + Math.sin(a) * .14), V(.018, .018, .018), C(CHQ[(k + 3) % 7])); }
    busy.push({ x: JX, z: JZ, r: .24 });
    // el venado azul de chaquira
    const DX = .95, DZ = 1.05, A = -.6, sa = Math.sin(A), cz = Math.cos(A);
    b.shape('box', V(DX, T, DZ), V(.08, .1, .2), C('#2fa3d9'), { rot: E(0, A, 0) }); for (let k = 0; k < 4; k++) b.shape('box', V(DX + sa * (-.06 + k * .04), T + .05, DZ + cz * (-.06 + k * .04)), V(.082, .012, .012), C(CHQ[k % 6]), { rot: E(0, A, 0) });
    b.shape('box', V(DX + sa * .1, T + .1, DZ + cz * .1), V(.04, .1, .04), C('#2fa3d9'), { rot: E(.3, A, 0) }); b.shape('oct1', V(DX + sa * .13, T + .2, DZ + cz * .13), V(.03, .028, .04), C('#2fa3d9'));
    for (const sd of [-1, 1]) { bar(b, V(DX + sa * .12 + cz * sd * .015, T + .22, DZ + cz * .12 - sa * sd * .015), V(DX + sa * .1 + cz * sd * .07, T + .32, DZ + cz * .1 - sa * sd * .07), .005, '#f2c230'); }
    for (const [u, v] of [[-.03, -.07], [.03, -.07], [-.03, .07], [.03, .07]]) b.shape('box', V(DX + cz * u + sa * v, T - .02, DZ - sa * u + cz * v), V(.016, .04, .016), C('#2fa3d9'), { rot: E(0, A, 0) });
    busy.push({ x: DX, z: DZ, r: .16 });
    // la ramada del taller con los artesanos ensartando chaquira y las nierikas de estambre colgadas
    const RX = .1, RZ = 1.35;
    for (const [dx, dz] of [[-.25, -.15], [.25, -.15], [-.25, .15], [.25, .15]]) b.shape('cyl6', V(RX + dx, T, RZ + dz), V(.012, .2, .012), C('#7a5a3a'));
    b.shape('box', V(RX, T + .2, RZ), V(.6, .025, .38), C('#c8a458'));
    b.shape('box', V(RX, T, RZ), V(.4, .05, .14), C('#8a6a48'));
    for (let k = 0; k < 4; k++) { b.shape('box', V(RX - .14 + k * .09, T + .05, RZ), V(.07, .004, .06), C(CHQ[(k * 3) % 8])); wixarika(RX - .14 + k * .09, RZ + .12, k); }
    for (let k = 0; k < 4; k++) { const x = RX - .2 + k * .13; b.shape('box', V(x, T + .07, RZ - .17), V(.11, .11, .006), C('#1f2a5a')); for (let j = 0; j < 3; j++) b.shape('box', V(x, T + .095 + j * .025, RZ - .166), V(.09 - j * .02, .015, .004), C(CHQ[(k + j) % 6])); }
    busy.push({ x: RX, z: RZ, r: .32 });
    // el puesto de venta con collares, pulseras y figuritas
    const SX = 1.2, SZ = .45; stall(b, SX, SZ, -.4, '#e84a8a'); for (let k = 0; k < 6; k++) b.shape('cyl12', V(SX - .04 + (k % 3) * .04, T + .058, SZ - .02 + Math.floor(k / 3) * .04), V(.014, .006, .014), C(CHQ[k])); wixarika(SX + .05, SZ + .1, 2);
    busy.push({ x: SX, z: SZ, r: .14 });
    gente(b, r, 7, () => { const x = -.1 + r() * 1.4, z = .3 + r() * 1.2; return hits(busy, x, z, -.02) || !inT3(x, z, .15) ? null : [x, z]; });
    for (const [x, z, i] of [[.75, .35, 1], [-.05, .7, 3]]) wixarika(x, z, i);
    orilla3(b, r, busy, (x, z) => Math.hypot(x - .5, z - .85) > .85 && !hits(busy, x, z, .03), { at, keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Campo de tabaco (rincón de 3) =====================
  // Las galeras mandan: los cobertizos altos de madera con techo de palma donde se secan las hojas de tabaco
  // colgadas en sartas (verdes las nuevas, doradas y cafés las ya curadas); enfrente, los surcos de matas de hoja
  // ancha con su flor rosa, los cortadores con las hojas en brazos y la carreta que las lleva.
  function tabaco3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12310);
    const W = cunas(T3, lado(T3, CAMPO, (x, z) => z < .45 ? 'grass' : 'field')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(CAMPO)), 12310, W.piso);
    const busy = [];
    // las dos galeras con las sartas de hojas colgando
    const galera = (x, z, a) => {
      const s = Math.sin(a), c = Math.cos(a), R = E(0, a, 0), L = .6, Wd = .3, H = .28;
      for (const u of [-1, 0, 1]) for (const v of [-1, 1]) b.shape('box', V(x + c * u * L / 2 + s * v * Wd / 2, T, z - s * u * L / 2 + c * v * Wd / 2), V(.02, H, .02), C('#7a5a3a'));
      b.gable(x, T + H, z, L + .06, Wd + .1, .14, C('#b89a5a'), a + Math.PI / 2);
      for (let i = 0; i < 9; i++) { const u = -L / 2 + .04 + i * (L - .08) / 8; for (let j = 0; j < 3; j++) { const v = -Wd / 2 + .06 + j * (Wd - .12) / 2, col = i < 3 ? '#7a9a3a' : i < 6 ? '#c8a040' : '#8a5a30'; b.shape('box', V(x + c * u + s * v, T + .1, z - s * u + c * v), V(.03, .16, .03), C(col), { rot: R }); } }
      for (const v of [-1, 1]) b.shape('box', V(x + s * v * (Wd / 2 + .01), T + .05, z + c * v * (Wd / 2 + .01)), V(L * .9, .1, .004), C('#8a6a48'), { rot: R });
    };
    galera(.05, .2, .3); galera(.9, .55, .3);
    busy.push({ x: .05, z: .2, r: .36 }, { x: .9, z: .55, r: .36 });
    // los surcos de tabaco: matas de hoja ancha con flor rosa
    const mata = (x, z) => { for (let k = 0; k < 3; k++) { const a = k / 3 * 6.283 + r(); b.shape('box', V(x + Math.cos(a) * .022, T + .02 + k * .014, z + Math.sin(a) * .022), V(.05, .006, .026), C(['#5a8a3a', '#6a9a40', '#4f7f34'][k % 3]), { rot: E(0, -a, .3) }); } if (r() < .5) b.shape('box', V(x, T + .1, z), V(.016, .012, .016), C('#f0a0b8')); };
    for (const [x, z] of puntos3(.16, r)) { if (at(x, z) !== 'field' || hits(busy, x, z) || !inT3(x, z, .04)) continue; const rz = z + x * .3; if (Math.abs(rz * 7 % 1) > .55) continue; mata(x, z); }
    // los cortadores con las hojas en brazos y la carreta
    for (const [x, z, i] of [[.3, 1.25, 1], [.0, 1.6, 3], [.6, 1.0, 5]]) { if (hits(busy, x, z)) continue; person(b, x, z, i); b.shape('box', V(x + .02, T + .03, z + .02), V(.05, .015, .03), C('#6a9a40')); b.shape('cyl12', V(x, T + .062, z), V(.03, .004, .03), C('#e8dcb8')); }
    const CX = .55, CZ = 1.4; b.shape('box', V(CX, T + .05, CZ), V(.14, .05, .22), C('#8a6a48')); for (let k = 0; k < 5; k++) b.shape('box', V(CX, T + .1 + k * .008, CZ - .08 + k * .04), V(.12, .02, .04), C('#7a9a3a')); for (const sd of [-1, 1]) b.shape('cyl12', V(CX + sd * .08, T + .05, CZ), V(.05, .012, .05), C('#5a4030'), { rot: E(0, 0, Math.PI / 2) });
    { const x = CX, z = CZ + .26; b.shape('box', V(x, T + .03, z), V(.05, .06, .12), C('#6a5040')); b.shape('box', V(x, T + .07, z + .07), V(.03, .04, .05), C('#6a5040')); }
    busy.push({ x: CX, z: CZ, r: .18 });
    orilla3(b, r, busy, (x, z) => at(x, z) === 'grass' && !hits(busy, x, z, .03), { at, keep: .5 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Huerta de yaca (rincón de 3) =====================
  // Las yacas mandan: los árboles frondosos con las frutas enormes, verdes y llenas de picos, pegadas al tronco y a
  // las ramas gruesas; el puesto de la orilla del camino con la yaca abierta en gajos amarillos, las cajas y la
  // báscula; la troca cargada, los que cosechan con la escalera; el canal de riego y la selva alrededor.
  function yaca3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12320);
    const W = cunas(T3, lado(T3, SELVA, () => 'grass')), at = W.at;
    floorBlend(g, T3, out3(nb, [0, 1, 2, 3, 4, 5].map(SELVA)), 12320, W.piso);
    const busy = [];
    const fruta = (x, y, z, s = 1) => { b.shape('ico1', V(x, y, z), V(.03 * s, .05 * s, .03 * s), C(['#9aa84a', '#a8b050', '#8a9a40'][Math.floor(r() * 3)])); };
    const yaca = (x, z, s = 1) => {
      b.shape('trunk', V(x, T, z), V(.03 * s, .24 * s, .03 * s), C('#6e5a44'));
      for (let k = 0; k < 3; k++) { const a = k * 2.1 + r(); bar(b, V(x, T + .18 * s, z), V(x + Math.cos(a) * .12 * s, T + .3 * s, z + Math.sin(a) * .12 * s), .012 * s, '#6e5a44'); }
      for (let k = 0; k < 5; k++) { const a = r() * 6.283; b.shape('oct1', V(x + Math.cos(a) * .1 * s, T + .32 * s + r() * .06 * s, z + Math.sin(a) * .1 * s), V(.11 * s, .07 * s, .11 * s), C(['#2f6e3e', '#3a7a44', '#2a6438'][k % 3]), { sway: .3 }); }
      for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 + r(); fruta(x + Math.cos(a) * .045 * s, T + (.06 + k * .04) * s, z + Math.sin(a) * .045 * s, s * (.9 + r() * .3)); }
    };
    for (const [x, z] of [[.2, .25], [.75, .3], [-.05, .85], [.45, .8], [1.1, .7], [.2, 1.4], [.65, 1.25]]) { if (!inT3(x, z, .15)) continue; yaca(x, z, 1.15); busy.push({ x, z, r: .2 }); }
    // la escalera y los que cosechan
    { const x = .55, z = .55; bar(b, V(x - .03, T, z + .05), V(x - .03, T + .26, z - .02), .006, '#a88158'); bar(b, V(x + .03, T, z + .05), V(x + .03, T + .26, z - .02), .006, '#a88158'); person(b, x, z + .02, 3, .14); person(b, x + .06, z + .1, 1); b.shape('box', V(x + .1, T, z + .1), V(.08, .05, .06), C('#5a7aa0')); fruta(x + .1, T + .07, z + .1); }
    // el puesto con la yaca abierta en gajos, las cajas y la báscula
    const SX = 1.45, SZ = 1.15;
    for (const [dx, dz] of [[-.13, -.09], [.13, -.09], [-.13, .09], [.13, .09]]) b.shape('box', V(SX + dx, T, SZ + dz), V(.008, .16, .008), C('#d8d0c0'));
    b.shape('box', V(SX, T + .16, SZ), V(.32, .01, .24), C('#2fa3d9')); b.shape('box', V(SX, T, SZ), V(.26, .07, .12), C('#a88158'));
    b.shape('ico1', V(SX - .06, T + .1, SZ), V(.05, .03, .04), C('#9aa84a')); b.shape('oct1', V(SX - .06, T + .12, SZ), V(.04, .006, .03), C('#f2c840'));
    for (let k = 0; k < 6; k++) b.shape('oct1', V(SX + .02 + (k % 3) * .03, T + .078, SZ - .02 + Math.floor(k / 3) * .04), V(.014, .008, .01), C('#f6d050'));
    b.shape('box', V(SX + .1, T + .07, SZ), V(.04, .02, .04), C('#c8c8c0'));
    for (let k = 0; k < 3; k++) { b.shape('box', V(SX - .2 + k * .06, T, SZ + .18), V(.06, .05, .05), C('#c8945a')); fruta(SX - .2 + k * .06, T + .07, SZ + .18, .8); }
    person(b, SX, SZ - .1, 4); person(b, SX + .05, SZ + .28, 2);
    busy.push({ x: SX, z: SZ, r: .24 });
    // la troca cargada de yacas
    const TX = 1.15, TZ = 1.55, A = -.5; b.shape('box', V(TX, T + .03, TZ), V(.12, .07, .26), C('#e8f0f2'), { rot: E(0, A, 0) }); b.shape('box', V(TX + Math.sin(A) * .08, T + .1, TZ + Math.cos(A) * .08), V(.11, .06, .08), C('#e8f0f2'), { rot: E(0, A, 0) });
    for (let k = 0; k < 5; k++) fruta(TX - Math.sin(A) * (.02 + k * .02) + (r() - .5) * .05, T + .14, TZ - Math.cos(A) * (.02 + k * .02), .85);
    for (const [u, v] of [[-.06, -.08], [.06, -.08], [-.06, .08], [.06, .08]]) b.shape('cyl12', V(TX + Math.cos(A) * u + Math.sin(A) * v, T + .02, TZ - Math.sin(A) * u + Math.cos(A) * v), V(.025, .014, .025), C('#2a2a2a'), { rot: E(0, A, Math.PI / 2) });
    busy.push({ x: TX, z: TZ, r: .18 });
    // el canal de riego hacia el agua y la selva alrededor
    strip(b, .05, .5, -.6, .2, .06, '#6aa0a0', T + .003);
    orilla3(b, r, busy, (x, z) => !hits(busy, x, z, .02) && (Math.hypot(x - .55, z - .85) > .75), { at: () => 'jungle', keep: .55 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Pescado zarandeado (rincón de 3) =====================
  // La enramada manda: el techo de palma sobre horcones en la arena, el fogón largo con las brasas, los pescados
  // abiertos en las zarandas de vara sobre el fuego echando humo, el parrillero volteándolos; las mesas de plástico
  // con las familias, las cubetas de cerveza; las pangas en la orilla y el mar.
  function zarandeado3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12330);
    const W = cunas(T3, (x, z) => z * .8 + x * .6 > 1.55 ? 'sea' : z < .2 && x < .8 ? 'grass' : 'beach'), at = W.at;
    floorBlend(g, T3, conMar(nb, COSTA, W.piso), 12330, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    pacifico(b, r, at, puntos3);
    // la enramada con su techo de palma
    const EX = .35, EZ = .75;
    for (const [dx, dz] of [[-.32, -.22], [.32, -.22], [-.32, .22], [.32, .22], [0, -.22], [0, .22]]) b.shape('cyl6', V(EX + dx, T, EZ + dz), V(.012, .2, .012), C('#7a5a3a'));
    b.shape('box', V(EX, T + .2, EZ), V(.78, .03, .55), C('#c8a458')); for (let k = 0; k < 6; k++) b.shape('box', V(EX - .36 + k * .145, T + .23, EZ), V(.02, .01, .56), C('#b8944a'));
    // el fogón con brasas y los pescados abiertos en las zarandas
    const FX = EX - .1, FZ = EZ - .1;
    b.shape('box', V(FX, T, FZ), V(.4, .07, .12), C('#8a8478')); b.shape('box', V(FX, T + .07, FZ), V(.36, .006, .09), C('#e8602a'));
    for (let k = 0; k < 4; k++) { const x = FX - .13 + k * .087; b.shape('box', V(x, T + .085, FZ), V(.06, .004, .08), C('#6a4a30')); b.shape('oct1', V(x, T + .09, FZ), V(.026, .006, .036), C(['#d8803a', '#c86a2a'][k % 2])); b.shape('cone4', V(x, T + .09, FZ - .045), V(.018, .025, .004), C('#c86a2a'), { rot: E(Math.PI / 2, 0, 0) }); }
    humo(b, r, FX - .1, T + .12, FZ, 3); humo(b, r, FX + .1, T + .12, FZ, 3);
    person(b, FX, FZ - .1, 3); b.shape('box', V(FX + .02, T + .06, FZ - .08), V(.004, .004, .05), C('#5a5a5a'));
    // las mesas de plástico con las familias y las cubetas
    for (const [x, z, k] of [[EX - .18, EZ + .12, 0], [EX + .2, EZ + .05, 2], [EX + .15, EZ - .15, 4]]) { b.shape('cyl12', V(x, T, z), V(.045, .05, .045), C(['#fbfaf6', '#f2c230', '#e8433a'][k % 3])); b.shape('cyl12', V(x, T + .05, z), V(.012, .02, .012), C('#9ab0c0')); for (let j = 0; j < 3; j++) { const a = j * 2.1; person(b, x + Math.cos(a) * .07, z + Math.sin(a) * .07, k + j); } }
    busy.push({ x: EX, z: EZ, r: .45 });
    // las pangas en la orilla y una entrando
    for (const [x, z, a, col] of [[1.35, .9, .5, '#2fa3d9'], [1.15, 1.25, .7, '#e8433a']]) if (at(x, z) === 'beach') { lancha(b, x, YB + .012, z, a, col, 0); busy.push({ x, z, r: .14 }); }
    for (const [x, z, a] of [[1.7, 1.55, .9], [.6, 2.05, 1.2]]) if (mar(x, z) && inT3(x, z, .12)) lancha(b, x, YW + .012, z, a, '#fbfaf6', 2);
    for (const [x, z] of puntos3(.2, r)) { if (at(x, z) !== 'beach' || hits(busy, x, z)) continue; if (r() < .12) sombrilla(b, x, z, Math.floor(r() * 6)); else if (r() < .14) person(b, x, z, Math.floor(r() * 6), YB - T); else if (r() < .12) palm(b, x, YB, z, 1.3, r); }
    orilla3(b, r, busy, (x, z) => at(x, z) === 'grass' && !hits(busy, x, z, .03), { at, keep: .6 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Tapos de camarón (rincón de 3) =====================
  // Los tapos mandan: las cercas de varas clavadas en el estero en forma de V, que cierran el paso al camarón y lo
  // llevan a la trampa del vértice; los pescadores en sus pangas sacando el camarón con el chinchorro y la
  // atarraya; la caseta de vigilancia en zancos, el manglar en la orilla y las garzas esperando su parte.
  function tapos3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12340);
    const OWN = ['water', 'water', 'water', 'water', 'water', 'jungle'];
    const W = cunas(T3, lado(T3, k => OWN[k], (x, z) => x > 1.15 && z < .55 ? 'jungle' : 'water')), at = W.at;
    floorBlend(g, T3, out3(nb, OWN), 12340, W.piso);
    const busy = [], agua = (x, z) => at(x, z) === 'water';
    estero(b, r, at, puntos3);
    // las cercas de varas en V con su trampa en el vértice
    const tapo = (x, z, a, L = .55) => {
      for (const sd of [-1, 1]) { const ang = a + sd * .55; for (let t = 0; t <= L; t += .03) { const px = x + Math.sin(ang) * t, pz = z + Math.cos(ang) * t; if (!inT3(px, pz, .02)) continue; b.shape('box', V(px, YW - .02, pz), V(.006, .1, .006), C('#8a6a48')); } bar(b, V(x, YW + .05, z), V(x + Math.sin(ang) * L, YW + .05, z + Math.cos(ang) * L), .003, '#a88158'); bar(b, V(x, YW + .02, z), V(x + Math.sin(ang) * L, YW + .02, z + Math.cos(ang) * L), .003, '#a88158'); }
      b.shape('cyl12', V(x, YW - .02, z), V(.06, .1, .06), C('#a88158')); b.shape('cyl12', V(x, YW + .08, z), V(.062, .006, .062), C('#8a6a48'));
    };
    tapo(.15, .35, 2.6); tapo(.5, 1.55, 2.2, .5); tapo(-.15, 1.2, 2.9, .45);
    busy.push({ x: .15, z: .35, r: .12 }, { x: .5, z: 1.55, r: .12 }, { x: -.15, z: 1.2, r: .12 });
    // los pescadores sacando el camarón: panga con la cubeta llena y el de la atarraya
    for (const [x, z, a, col] of [[.35, .55, 1.0, '#2fa3d9'], [.6, 1.8, .4, '#e8433a']]) { lancha(b, x, YW + .012, z, a, col, 2); b.shape('cyl12', V(x, YW + .02, z), V(.022, .03, .022), C('#f2efe6')); b.shape('cyl12', V(x, YW + .05, z), V(.02, .004, .02), C('#f08a6a')); busy.push({ x, z, r: .14 }); }
    { const x = .95, z = 1.15, a = 1.8; cayuco(b, x, YW + .012, z, a, 1); b.shape('cone8', V(x + .14, YW + .005, z + .05), V(.1, .1, .1), C('#d8d4c8')); busy.push({ x, z, r: .14 }); }
    // la caseta de vigilancia en zancos
    const CX = -.1, CZ = 1.75; for (const [dx, dz] of [[-.06, -.06], [.06, -.06], [-.06, .06], [.06, .06]]) b.shape('box', V(CX + dx, YW - .03, CZ + dz), V(.012, .26, .012), C('#7a5a3a'));
    b.shape('box', V(CX, YW + .22, CZ), V(.16, .1, .16), C('#c8a878')); b.shape('cone4', V(CX, YW + .32, CZ), V(.14, .07, .14), C('#b89a5a'), { rot: E(0, .785, 0) }); person(b, CX, CZ + .09, 3, YW - T + .22);
    busy.push({ x: CX, z: CZ, r: .14 });
    // el manglar de la orilla y las garzas
    for (const [x, z] of puntos3(.21, r)) { if (hits(busy, x, z, .02) || !inT3(x, z, .05)) continue; if (!agua(x, z)) { mangrove(b, x, T, z, 1.5, r); busy.push({ x, z, r: .1 }); continue; } if (junto(at, x, z, 'jungle', .22) && r() < .6) { mangrove(b, x, YW, z, 1.3, r); busy.push({ x, z, r: .1 }); } }
    for (let i = 0; i < 7; i++) { const x = -.2 + r() * 1.6, z = .2 + r() * 1.8; if (agua(x, z) && inT3(x, z, .1) && !hits(busy, x, z)) garza(b, x, YW, z, r() * 6); }
    for (let k = 0; k < 4; k++) pelicano(b, .15 + (k % 2) * .03, YW + .08, .35 + k * .02, r() * 6);
    g.add(mesh(b));
    return g;
  }

  // ===================== Ostionería (rincón de 3) =====================
  // El montón de ostiones manda: la mesa larga con los ostiones de piedra enormes abiertos sobre el hielo, las
  // cubetas de limones y la salsa; el ostionero con su cuchillo; los buzos saliendo del mar con sus costales de
  // ostiones y la careta, la panga con el compresor; detrás, el montón de conchas vacías, las sillas de plástico y
  // la sombrilla.
  function ostiones3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(12350);
    const W = cunas(T3, (x, z) => z * .8 + x * .6 > 1.4 ? 'sea' : z < .2 && x < .8 ? 'grass' : 'beach'), at = W.at;
    floorBlend(g, T3, conMar(nb, COSTA, W.piso), 12350, W.piso);
    const busy = [], mar = (x, z) => at(x, z) === 'sea';
    pacifico(b, r, at, puntos3);
    const ostion = (x, y, z, a, abierto = false) => { b.shape('oct1', V(x, y, z), V(.03, .01, .04), C(['#8a8478', '#9a9488', '#7a7468'][Math.floor(r() * 3)]), { rot: E(0, a, 0) }); if (abierto) b.shape('oct1', V(x, y + .006, z), V(.02, .004, .028), C('#e8e0cc'), { rot: E(0, a, 0) }); };
    // la mesa larga con los ostiones abiertos sobre hielo, limones y salsas
    const MX = .3, MZ = .65;
    b.shape('box', V(MX, T, MZ), V(.6, .09, .16), C('#5a7aa0')); b.shape('box', V(MX, T + .09, MZ), V(.62, .01, .18), C('#e8f0f2'));
    for (let k = 0; k < 10; k++) ostion(MX - .26 + k * .058, T + .1, MZ + (k % 2 ? .03 : -.03), r() * 6, true);
    for (let k = 0; k < 2; k++) { const x = MX - .1 + k * .3; b.shape('cyl12', V(x, T + .1, MZ - .1), V(.025, .03, .025), C('#5aa860')); for (let j = 0; j < 3; j++) b.shape('ico0', V(x + (j - 1) * .012, T + .13, MZ - .1), V(.01, .01, .01), C('#6ac04a')); }
    for (let k = 0; k < 3; k++) b.shape('cyl6', V(MX + .2 + k * .02, T + .1, MZ - .1), V(.006, .03, .006), C(['#c8302a', '#e8602a', '#5a3a2a'][k]));
    person(b, MX, MZ - .14, 3); b.shape('box', V(MX + .02, T + .06, MZ - .12), V(.004, .004, .03), C('#c8c8c0'));
    for (let k = 0; k < 4; k++) person(b, MX - .2 + k * .13, MZ + .14, k + 1);
    busy.push({ x: MX, z: MZ, r: .36 });
    // la sombrilla, las sillas de plástico y el montón de conchas vacías
    sombrilla(b, MX - .2, MZ + .35, 0, T); for (const [dx, dz] of [[-.25, .45], [-.12, .5], [-.3, .3]]) b.shape('box', V(MX + dx, T, MZ + dz), V(.04, .04, .04), C('#fbfaf6'));
    { const x = -.1, z = .25; for (let k = 0; k < 18; k++) ostion(x + (r() - .5) * .18, T + .01 + Math.floor(k / 6) * .015, z + (r() - .5) * .14, r() * 6); busy.push({ x, z, r: .14 }); }
    // los buzos saliendo del mar con sus costales y la panga con el compresor
    for (const [x, z, i] of [[1.05, 1.35, 2], [1.3, 1.05, 4]]) { const y = at(x, z) === 'beach' ? YB - T : YW - T; person(b, x, z, i, y); b.shape('box', V(x, T + y + .05, z + .012), V(.03, .01, .012), C('#2a3a4a')); b.shape('box', V(x + .03, T + y + .01, z), V(.04, .045, .04), C('#c8b080')); for (let k = 0; k < 3; k++) ostion(x + .03, T + y + .05, z, k, false); busy.push({ x, z, r: .08 }); }
    { const x = 1.5, z = 1.55, a = .8; if (mar(x, z)) { lancha(b, x, YW + .012, z, a, '#2fa3d9', 1); b.shape('box', V(x, YW + .03, z), V(.04, .03, .04), C('#c8302a')); bar(b, V(x, YW + .04, z), V(x + .25, YW + .002, z + .2), .002, '#f2c230'); nadador(b, x + .25, z + .2, false); } }
    for (const [x, z] of puntos3(.2, r)) { if (at(x, z) !== 'beach' || hits(busy, x, z)) continue; if (r() < .12) palm(b, x, YB, z, 1.3, r); else if (r() < .1) person(b, x, z, Math.floor(r() * 6), YB - T); }
    orilla3(b, r, busy, (x, z) => at(x, z) === 'grass' && !hits(busy, x, z, .03), { at, keep: .6 });
    g.add(mesh(b));
    return g;
  }

  return {
    nay_marietas7: { name: 'Islas Marietas · 7', cells: FLOWER7, make: marietas7 },
    nay_mexcaltitan7: { name: 'Mexcaltitán · 7', cells: FLOWER7, make: mexcaltitan7 },
    nay_sayulita7: { name: 'Sayulita · 7', cells: FLOWER7, make: sayulita7 },
    nay_sanblas7: { name: 'Fuerte de San Blas · 7', cells: FLOWER7, make: sanblas7 },
    nay_tovara7: { name: 'La Tovara · 7', cells: FLOWER7, make: tovara7 },
    nay_isabel7: { name: 'Isla Isabel · 7', cells: FLOWER7, make: isabel7 },
    nay_ceboruco7: { name: 'Volcán Ceboruco · 7', cells: FLOWER7, make: ceboruco7 },
    nay_santamaria7: { name: 'Laguna de Santa María del Oro · 7', cells: FLOWER7, make: santamaria7 },
    nay_catedral7: { name: 'Catedral de Tepic · 7', cells: FLOWER7, make: catedral7 },
    nay_guayabitos7: { name: 'Rincón de Guayabitos · 7', cells: FLOWER7, make: guayabitos7 },
    nay_jala7: { name: 'Basílica de Jala · 7', cells: FLOWER7, make: jala7 },
    nay_marias7: { name: 'Islas Marías · 7', cells: FLOWER7, make: marias7 },
    nay_chacala7: { name: 'Chacala · 7', cells: FLOWER7, make: chacala7 },
    nay_ixtlan7: { name: 'Ixtlán del Río · 7', cells: FLOWER7, make: ixtlan7 },
    nay_jumatan7: { name: 'Salto de Jumatán · 7', cells: FLOWER7, make: jumatan7 },
    nay_chaquira3: { name: 'Arte de chaquira · 3', cells: T3, make: chaquira3 },
    nay_tabaco3: { name: 'Campo de tabaco · 3', cells: T3, make: tabaco3 },
    nay_yaca3: { name: 'Huerta de yaca · 3', cells: T3, make: yaca3 },
    nay_zarandeado3: { name: 'Pescado zarandeado · 3', cells: T3, make: zarandeado3 },
    nay_tapos3: { name: 'Tapos de camarón · 3', cells: T3, make: tapos3 },
    nay_ostiones3: { name: 'Ostionería · 3', cells: T3, make: ostiones3 },
  };
}
