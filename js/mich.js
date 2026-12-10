// Un solo archivo por estado (1 dic): aquí están todas las joyas y rincones de Michoacán, hechos a mano (joyas
// de 7, rincones de 3). El monumento manda, con espacio abierto y gente; las orillas van SUELTAS (árboles y alguna
// casita salteada, nunca un cordón de casas). Herramientas comunes en mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, house, cow, butterfly, monarchFir, fruitTree, canoaRed, tule, boat, papelPicado, streetLamp, bigLeaf, palm } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste
const SIDE = (...t) => k => t[k];
const TOWN = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const FOREST = SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass');
const CANT = '#d89a84', CANT2 = '#c8866e', CANT3 = '#e6b2a0'; // cantera rosa de Morelia
const ROCA = ['#a8987e', '#9a8a72', '#b4a488', '#8c7e68'];
const COBRE = ['#c87a3a', '#d88a48', '#b86a2e', '#e09a5a'];
// casas de los pueblos purépechas: blancas con zoclo rojo y techo de teja
const BLANCA = '#f6f0e4', ZOCLO = '#a8322a', TEJA = '#b8543a';

export function michPiezas(K) {
  const { T, mesh, floorBlend, person, jacaranda, parkTree, strip } = K;
  const { inF, hits, byMid, outerOf, grove, busyLine, carA, laurel, globero, humo, seg, stall, iglesia, bed, calle, portales,
    arcos, T3, inT3, out3, fill3, rows3, gente, ahuehuete, retablo, atrio, cerro, kiosko, fuente, banca } = manoKit(K);
  const YW = T * .4; // la superficie del agua

  // ---------- reusables de Michoacán ----------
  // casa purépecha: blanca, zoclo rojo abajo, techo de teja a dos aguas
  const casaP = (b, r, x, z, rot, y = T, s = 1) => { const w = (.17 + r() * .05) * s, d = .14 * s, h = (.11 + r() * .03) * s, R = E(0, rot, 0); b.shape('box', V(x, y, z), V(w, h, d), C(BLANCA), { rot: R }); b.shape('box', V(x, y, z), V(w + .004, h * .3, d + .004), C(ZOCLO), { rot: R }); b.gable(x, y + h, z, w + .03, d + .03, .07 * s, C(TEJA), rot); };
  // troje: casita de tablas de madera con techo alto de tejamanil
  const troje = (b, r, x, z, rot, s = 1) => { const R = E(0, rot, 0); b.shape('box', V(x, T, z), V(.2 * s, .14 * s, .16 * s), C(['#8a6040', '#7a5434', '#946a48'][Math.floor(r() * 3)]), { rot: R }); b.gable(x, T + .14 * s, z, .26 * s, .22 * s, .14 * s, C('#6a5a48'), rot); b.shape('box', V(x + Math.sin(rot) * .081 * s, T, z + Math.cos(rot) * .081 * s), V(.04 * s, .09 * s, .004), C('#3a2a1e'), { rot: R }); };
  // orilla suelta: árboles y alguna casita purépecha, con huecos
  const orilla = (b, r, busy, test, { keep = .32, casas = .18, pino = .3, m = .05 } = {}) => grove(b, r, busy, { step: .3, keep, m, test, plant: (x, z) => {
    const t = r();
    if (t < casas) casaP(b, r, x, z, Math.atan2(-x, -z));
    else if (t < casas + pino) fir(b, x, T, z, 1 + r() * .3, r);
    else if (t < casas + pino + .25) jacaranda(b, x, z, 1 + r() * .2, r);
    else tree(b, x, T, z, 1.7 + r() * .4, r, '#5f8a48');
    busy.push({ x, z, r: .1 });
  } });
  // estatua de piedra o bronce con el puño en alto (Morelos en Janitzio, a escala s)
  function puno(b, x, y, z, s, col = '#9a9488', col2 = '#8a8478') {
    for (const k of [-1, 1]) b.shape('box', V(x + k * .045 * s, y, z), V(.07 * s, .3 * s, .09 * s), C(col2));
    b.shape('frustum4', V(x, y + .26 * s, z), V(.26 * s, .32 * s, .16 * s), C(col));
    b.shape('box', V(x, y + .58 * s, z), V(.22 * s, .08 * s, .13 * s), C(col));
    b.shape('box', V(x, y + .66 * s, z), V(.1 * s, .12 * s, .1 * s), C(col)); b.shape('box', V(x, y + .74 * s, z), V(.12 * s, .04 * s, .11 * s), C(col2));
    b.shape('box', V(x + .13 * s, y + .66 * s, z), V(.06 * s, .3 * s, .06 * s), C(col2), { rot: E(0, 0, -.1) });
    b.shape('box', V(x + .15 * s, y + .96 * s, z), V(.08 * s, .07 * s, .07 * s), C(col2));
    b.shape('box', V(x - .13 * s, y + .36 * s, z), V(.06 * s, .26 * s, .07 * s), C(col2), { rot: E(0, 0, .12) });
  }

  // ===================== Acueducto de Morelia =====================
  // La fuente manda, con el acueducto detrás: la Fuente de las Tarascas al frente (las tres mujeres purépechas
  // levantando la batea de frutas sobre su taza), y de ahí arranca en diagonal la fila de arcos de cantera rosa por
  // la calzada de fresnos, con los coches; gente alrededor de la fuente.
  function acueducto7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9300);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9300, 'town');
    const busy = [];
    // la glorieta de la fuente
    const FX = -.55, FZ = .95;
    b.shape('cyl12', V(FX, T - .004, FZ), V(.85, .016, .8), C('#e8dcc8'));
    b.shape('cyl12', V(FX, T, FZ), V(.48, .07, .48), C(CANT2)); b.shape('cyl12', V(FX, T + .002, FZ), V(.43, .072, .43), C('#7fc4d4'));
    b.shape('cyl12', V(FX, T, FZ), V(.1, .16, .1), C(CANT));
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * 6.283 + .4, x = FX + Math.cos(a) * .07, z = FZ + Math.sin(a) * .07, y = T + .16;
      b.shape('cone8', V(x, y, z), V(.07, .26, .07), C(['#7a3a8a', '#2f5fa0', '#a8322a'][i])); // nagua
      b.shape('box', V(x, y + .22, z), V(.07, .1, .05), C('#fbf6ec'), { rot: E(0, -a, 0) }); // huanengo
      b.shape('oct1', V(x, y + .37, z), V(.035, .04, .035), C('#8a5a3a')); b.shape('oct1', V(x, y + .385, z - .01), V(.036, .03, .032), C('#1a1a1a'));
      b.shape('box', V(x - Math.cos(a) * .03, y + .44, z - Math.sin(a) * .03), V(.02, .14, .02), C('#8a5a3a'), { rot: E(Math.sin(a) * .3, 0, -Math.cos(a) * .3) });
    }
    const BY = T + .16 + .56;
    b.shape('cyl12', V(FX, BY, FZ), V(.2, .03, .2), C('#8a5a30'));
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, d = (i % 2) * .08 + .06; b.shape('oct1', V(FX + Math.cos(a) * d, BY + .05, FZ + Math.sin(a) * d), V(.035, .03, .035), C(['#f07a3a', '#e8433a', '#f2c230', '#5aa860'][i % 4])); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; b.shape('cyl6', V(FX + Math.cos(a) * .32, T + .07, FZ + Math.sin(a) * .32), V(.008, .06, .008), C('#dff2f6')); }
    busy.push({ x: FX, z: FZ, r: .55 });
    gente(b, r, 16, () => { const a = r() * 6.283, d = .58 + r() * .22, x = FX + Math.cos(a) * d, z = FZ + Math.sin(a) * d; return [x, z]; });
    // la calzada y los arcos: arrancan junto a la fuente y se van hacia atrás a la derecha
    const A = [FX + .55, FZ - .45], B = [2.4, -2.2], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L, nx = -uz, nz = ux, ang = Math.atan2(uz, ux);
    let t1 = 0; for (let t = 0; t <= L; t += .02) if (inF(A[0] + ux * t, A[1] + uz * t, .15)) t1 = t;
    const P = (t, o = 0) => [A[0] + ux * t + nx * o, A[1] + uz * t + nz * o];
    strip(b, ...P(0), ...P(t1), .95, '#e6dccb', T + .001); strip(b, ...P(0), ...P(t1), .75, '#8f8a80', T + .003); strip(b, ...P(0), ...P(t1), .14, '#c8bca8', T + .006);
    arcos(b, ...P(.05), ...P(t1 - .05), 12, .5, CANT, false, T + .006);
    seg(b, ...P(.05), ...P(t1 - .05), .09, .04, CANT2, T + .506);
    for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, [x, z] = P(.3 + i * (t1 - .5) / 8, s * .2); carA(b, x, z, ang, ['#e9e3d6', '#c8352e', '#3b6e8f', '#5a5a5a'][i % 4]); }
    busyLine(busy, ...P(0), ...P(t1), .52);
    // fresnos grandes en las banquetas
    for (let t = .35; t < t1; t += .45) for (const s of [-1, 1]) { const [x, z] = P(t, s * .58); if (!inF(x, z, .12)) continue; tree(b, x, T, z, 2.4, r, '#4f7f42'); busy.push({ x, z, r: .14 }); }
    gente(b, r, 10, () => { const [x, z] = P(r() * t1, (r() < .5 ? -1 : 1) * .43); return inF(x, z, .05) ? [x, z] : null; });
    orilla(b, r, busy, () => true, { casas: .22, pino: 0 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Catedral de Morelia =====================
  // La catedral manda: las dos torres gemelas altísimas de cantera rosa, de tres cuerpos con su cupulín, la
  // fachada con sus portadas, la cúpula de azulejo; el atrio con su reja; enfrente la plaza con la fuente, las
  // bancas, los globeros y mucha gente; unos fresnos sueltos alrededor.
  function catedral7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9310);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9310, 'town');
    const busy = [];
    const MX = 0, MZ = -.85, W = .72, L = 1.35;
    b.shape('box', V(MX, T, MZ + .25), V(1.25, .06, 1.75), C(CANT2));
    const door = iglesia(b, MX, MZ, { w: W, l: L, h: .55, y: T + .06, th: 1.75, tw: .26, towers: 2, col: CANT, front: CANT3, trim: '#f2cbb8', dome: '#3f7aa0', tiles: ['#3f7aa0', '#f2c230', '#fbf6ec'], roof: '#e8c4b4', r });
    retablo(b, r, MX, MZ, { w: W, l: L, h: .55, y: T + .06, relief: '#f0c4b0', leaf: '#c88a76', accent: '#f6dccc', saint: '#f6e8e0' });
    busy.push({ x: MX, z: MZ, r: .9 });
    // la reja del atrio
    for (let i = 0; i < 26; i++) b.shape('box', V(MX - .62 + i * .05, T + .06, MZ + 1.1), V(.006, .1, .006), C('#2a2a2a'));
    bar(b, V(MX - .62, T + .15, MZ + 1.1), V(MX + .62, T + .15, MZ + 1.1), .004, '#2a2a2a');
    // la plaza de enfrente
    const PZ = 1.15;
    b.shape('box', V(0, T - .004, PZ), V(2.3, .014, 1.1), C('#e8dfcc'));
    fuente(b, 0, PZ, 1.1, CANT, CANT2); busy.push({ x: 0, z: PZ, r: .28 });
    for (const [x, z] of [[-.8, PZ - .2], [.8, PZ - .2], [-.8, PZ + .3], [.8, PZ + .3]]) { bed(b, x, z, .4, .26); tree(b, x, T, z, 2.2, r, '#4f7f42'); banca(b, x, z + .18, 0); busy.push({ x, z, r: .24 }); }
    for (const x of [-1.05, -.35, .35, 1.05]) streetLamp(b, x, T, PZ - .5);
    globero(b, r, .45, PZ + .3); globero(b, r, -.4, PZ - .35);
    gente(b, r, 24, () => { const x = -1.1 + r() * 2.2, z = PZ - .55 + r() * 1.1; return hits(busy, x, z) ? null : [x, z]; });
    gente(b, r, 6, () => [door[0] + (r() - .5) * .5, door[1] + r() * .2, .06]);
    orilla(b, r, busy, (x, z) => Math.abs(x) > 1.25 || z > 1.75 || z < -1.9, { pino: 0, casas: .25 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Isla de Janitzio =====================
  // La isla manda: el cerrito en medio del lago, con las casitas blancas de teja subiendo en escalones hasta el
  // Morelos gigante de piedra con el puño en alto; el embarcadero con las lanchas; alrededor, en el agua, los
  // pescadores en canoa con sus redes de mariposa, y tule en las orillas.
  function janitzio7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9320);
    const isla = (x, z) => Math.hypot(x, (z + .15) / .9) < 1.25;
    floorBlend(g, FLOWER7, outerOf(nb, () => 'water'), 9320, byMid((x, z) => isla(x, z) ? 'grass' : 'water'));
    const busy = [];
    const HX = 0, HZ = -.15;
    const hy = cerro(b, HX, HZ, 1.2, 7, .1, ['#9aa070', '#a0a676', '#94985e'], .9);
    // las casitas en escalones
    for (let x = -1.15; x < 1.2; x += .17) for (let z = -1.3; z < 1.05; z += .15) {
      const px = x + (r() - .5) * .03, pz = z + (r() - .5) * .03, d = Math.hypot(px - HX, (pz - HZ) / .9);
      if (d > 1.08 || d < .42 || r() < .2) continue;
      const y = T + hy(px, pz) - .02;
      casaP(b, r, px, pz, Math.atan2(px - HX, pz - HZ), y, .85);
    }
    // el Morelos en la cima
    const Y = T + hy(HX, HZ);
    b.shape('box', V(HX, Y, HZ), V(.32, .3, .3), C('#a8a296')); b.shape('box', V(HX, Y + .3, HZ), V(.36, .03, .34), C('#98928a'));
    puno(b, HX, Y + .33, HZ, 1.45);
    busy.push({ x: HX, z: HZ, r: 1.25 });
    // el embarcadero y las lanchas
    const ex = .3, ez = 1.15;
    b.shape('box', V(ex, YW, ez + .15), V(.14, .03, .5), C('#9a6a40'));
    for (let i = 0; i < 4; i++) boat(b, ex + (i % 2 ? .18 : -.18), YW + .01, ez + .1 + Math.floor(i / 2) * .22, 0, ['#2fa3d9', '#e8433a', '#f2c230', '#5aa860'][i]);
    for (let i = 0; i < 5; i++) person(b, ex + (r() - .5) * .08, ez + .3 - i * .08, i, YW - T + .03);
    busy.push({ x: ex, z: ez + .2, r: .35 });
    // los pescadores con red de mariposa y el tule
    for (const [x, z, a] of [[-1.7, .7, .4], [1.65, -.4, -.6], [-1.4, -1.35, 1.2], [1.3, 1.6, -.2], [-.3, -2.0, .9]]) { if (!inF(x, z, .15)) continue; canoaRed(b, x, YW + .012, z, a); busy.push({ x, z, r: .15 }); }
    for (let i = 0; i < 22; i++) { const a = r() * 6.283, x = HX + Math.cos(a) * 1.28, z = HZ + Math.sin(a) * 1.15; if (!hits(busy, x, z, -.1)) tule(b, x, YW, z, 1.4, r); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Santuario de la monarca =====================
  // Las mariposas mandan: el bosque de oyameles cubiertos de racimos naranjas, con el oyamel gigante en el claro
  // del centro, y la nube de monarcas revoloteando encima (se mueve); la vereda con los visitantes en silencio,
  // el guía y los caballos que suben.
  function monarca7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9330);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => FOREST(k)), 9330, byMid((x, z) => Math.hypot(x, z - .1) < 1.0 ? 'grass' : 'forest'));
    const busy = [];
    // el claro y el oyamel gigante
    b.shape('cyl12', V(0, T - .004, .1), V(.95, .014, .85), C('#a8a070'));
    monarchFir(b, -.1, T, -.25, 4.2, r);
    busy.push({ x: -.1, z: -.25, r: .5 });
    // la vereda con barandal de lazo y los visitantes
    const vr = z => .45 + Math.sin(z * 1.4) * .25;
    for (let z = .2; z < 2.5; z += .2) strip(b, vr(z), z, vr(z + .2), z + .22, .2, '#b89a70', T + .002, .01);
    for (let z = .3; z < 2.4; z += .25) for (const s of [-1, 1]) b.shape('box', V(vr(z) + s * .14, T, z), V(.012, .07, .012), C('#7a5a3a'));
    busyLine(busy, vr(.2), .2, vr(2.4), 2.4, .15);
    for (let i = 0; i < 12; i++) { const z = .35 + i * .17; person(b, vr(z) + (i % 2 ? .04 : -.04), z, i); }
    for (let i = 0; i < 8; i++) { const a = -.8 + i * .25; person(b, -.1 + Math.cos(a) * .7, .1 + Math.sin(a) * .6, i + 3); }
    for (const [x, z] of [[1.0, 1.9], [1.2, 2.1]]) { cow(b, x, T, z, 1.2, r, true); person(b, x, z, 2, .05); }
    // el bosque de oyameles con monarcas
    grove(b, r, busy, { step: .24, keep: .75, test: (x, z) => Math.hypot(x, z - .1) > .9, plant: (x, z) => { if (r() < .55) monarchFir(b, x, T, z, 1.6 + r() * .5, r); else fir(b, x, T, z, 1.1 + r() * .3, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    // la nube de mariposas que revolotea
    const mb = new Builder(), mr = rnd(9331);
    for (let i = 0; i < 90; i++) { const a = mr() * 6.283, d = mr() * 1.1, y = .3 + mr() * 1.2; butterfly(mb, Math.cos(a) * d, y, Math.sin(a) * d * .8, mr() * 6.28, .8, .03); }
    const nube = mesh(mb); nube.position.set(-.1, T, -.1); g.add(nube);
    g.userData.update = t => { nube.rotation.y = t * .18; nube.position.y = T + Math.sin(t * .7) * .05; };
    g.userData.update(0);
    return g;
  }

  // ===================== Plaza de Pátzcuaro =====================
  // La plaza manda: la Plaza Vasco de Quiroga, enorme, con sus fresnos viejos, la fuente de piedra con la estatua
  // de don Vasco al centro y los andadores; de dos lados, los portales de casonas blancas con zoclo rojo y teja;
  // el tianguis de artesanías en el suelo y mucha gente.
  function patzcuaro7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9340);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9340, 'town');
    const busy = [];
    const X = .1, Z = .1;
    b.shape('box', V(X, T - .004, Z), V(2.6, .014, 2.3), C('#e4d8c4'));
    // la fuente con don Vasco
    b.shape('cyl12', V(X, T, Z), V(.42, .07, .42), C('#a89e8e')); b.shape('cyl12', V(X, T + .002, Z), V(.37, .072, .37), C('#7fb8c8'));
    b.shape('box', V(X, T, Z), V(.16, .26, .16), C('#a89e8e')); b.shape('box', V(X, T + .26, Z), V(.19, .03, .19), C('#988e7e'));
    const SY = T + .29, ST = '#8e877c';
    b.shape('cone8', V(X, SY, Z), V(.07, .3, .07), C(ST)); b.shape('box', V(X, SY + .26, Z), V(.11, .07, .07), C(ST)); b.shape('oct1', V(X, SY + .36, Z), V(.03, .035, .03), C(ST));
    b.shape('box', V(X + .07, SY + .2, Z + .02), V(.025, .14, .025), C(ST), { rot: E(.4, 0, -.4) });
    busy.push({ x: X, z: Z, r: .45 });
    // andadores y fresnos viejos
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; strip(b, X + Math.cos(a) * .45, Z + Math.sin(a) * .45, X + Math.cos(a) * 1.25, Z + Math.sin(a) * 1.1, .12, '#d8ccb4', T + .008, .004); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + .26, x = X + Math.cos(a) * .85, z = Z + Math.sin(a) * .78; tree(b, x, T, z, 2.6, r, '#4f7f42'); busy.push({ x, z, r: .13 }); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .39; banca(b, X + Math.cos(a) * .58, Z + Math.sin(a) * .54, -a + Math.PI / 2); }
    // los portales de dos lados (adentro de la orilla)
    portales(b, r, busy, -1.45, -1.25, 1.25, -1.25, 0, 1, [BLANCA]);
    portales(b, r, busy, -1.35, -.95, -1.35, 1.0, 1, 0, [BLANCA]);
    for (let i = 0; i < 12; i++) b.shape('box', V(-1.45 + i * .23, T, -1.36), V(.2, .035, .006), C(ZOCLO));
    // el tianguis en el suelo
    const COL = ['#e84a8a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#9b6ab8'];
    for (let i = 0; i < 7; i++) { const x = -.7 + i * .28, z = 1.05 + (i % 2) * .08; b.shape('box', V(x, T, z), V(.2, .006, .14), C(COL[i % 6])); for (let k = 0; k < 3; k++) b.shape('cyl12', V(x - .06 + k * .06, T, z), V(.02, .03, .02), C(['#b8643a', '#3a7a4a', '#c8a060'][k])); person(b, x, z + .12, i, -.015); busy.push({ x, z, r: .12 }); }
    gente(b, r, 26, () => { const x = X - 1.1 + r() * 2.2, z = Z - .9 + r() * 1.9; return hits(busy, x, z) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => x > 1.45 || z > 1.4, { casas: .25 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Volcán Paricutín =====================
  // El volcán manda: el cono negro de ceniza al fondo con su cráter humeante; al frente, el mar de lava negra y
  // rugosa que se tragó al pueblo, y de ella asoma la torre y la fachada del templo de San Juan Parangaricutiro;
  // los visitantes llegan a caballo con su guía; pinos en la orilla que no alcanzó la lava.
  function paricutin7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9350);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('grass', 'forest', 'grass', 'forest', 'grass', 'grass')(k)), 9350, byMid((x, z) => x > 1.1 ? 'forest' : 'grass'));
    const busy = [];
    const LAVA = ['#3a3532', '#2e2a28', '#45403b', '#353030'];
    // el cono de ceniza
    const VX = -.35, VZ = -1.2;
    for (let i = 0; i < 6; i++) b.shape('cyl12', V(VX, T - .02 + i * .2, VZ), V(1.15 - i * .17, .22, 1.0 - i * .15), C(['#4a4440', '#433d3a', '#4e4844'][i % 3]));
    b.shape('cyl12', V(VX, T + 1.18, VZ), V(.25, .03, .22), C('#2a2422'));
    humo(b, r, VX, T + 1.25, VZ, 4); humo(b, r, VX + .08, T + 1.3, VZ - .05, 3);
    busy.push({ x: VX, z: VZ, r: 1.05 });
    // el mar de lava
    const lava = (x, z) => x < 1.05 && Math.hypot(x - VX, z - VZ) > .95;
    for (let x = -2.4; x < 1.1; x += .2) for (let z = -2.4; z < 2.5; z += .2) { const px = x + (r() - .5) * .08, pz = z + (r() - .5) * .08; if (!inF(px, pz, .03) || !lava(px, pz) || r() < .2) continue; b.shape('ico0', V(px, T + .02, pz), V(.12 + r() * .06, .05 + r() * .06, .1 + r() * .06), C(LAVA[Math.floor(r() * 4)]), { rot: E(r(), r() * 3, r()) }); }
    // el templo que asoma: la torre entera y la fachada a medio enterrar
    const TX = -.2, TZ = .65;
    b.shape('box', V(TX, T, TZ), V(.62, .22, .22), C('#a89a88'));
    b.shape('box', V(TX, T + .22, TZ), V(.4, .12, .2), C('#b4a694'));
    b.shape('box', V(TX + .24, T + .22, TZ + .01), V(.18, .14, .004), C('#2a2422'));
    b.shape('box', V(TX - .34, T, TZ - .02), V(.2, .9, .2), C('#b4a694'));
    for (const [ox, oz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) b.shape('box', V(TX - .34 + ox * .1, T + .64, TZ - .02 + oz * .1), V(oz ? .08 : .004, .14, ox ? .08 : .004), C('#2a2422'));
    b.shape('box', V(TX - .34, T + .9, TZ - .02), V(.22, .03, .22), C('#a89a88')); b.shape('box', V(TX - .34, T + .93, TZ - .02), V(.12, .12, .12), C('#b4a694')); b.shape('ico1', V(TX - .34, T + 1.08, TZ - .02), V(.07, .06, .07), C('#a89a88'));
    for (let i = 0; i < 10; i++) b.shape('ico0', V(TX - .4 + r() * .8, T + .05, TZ + .15 + r() * .2), V(.12, .08, .1), C(LAVA[i % 4]), { rot: E(r(), r() * 3, 0) });
    busy.push({ x: TX, z: TZ, r: .5 });
    for (let i = 0; i < 6; i++) person(b, TX - .3 + i * .12, TZ + .42, i, .06);
    // los caballos con sus jinetes
    for (const [x, z] of [[1.15, 1.25], [1.3, 1.5], [1.0, 1.7]]) { cow(b, x, T, z, -1.8, r, true); person(b, x, z, 3, .05); busy.push({ x, z, r: .12 }); }
    grove(b, r, busy, { step: .22, keep: .7, test: (x, z) => !lava(x, z), plant: (x, z) => { fir(b, x, T, z, 1.05 + r() * .3, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Tzintzuntzan =====================
  // Las yácatas mandan: la gran plataforma de piedra con las cinco yácatas en fila, cada una con su cuerpo
  // rectangular y su medio círculo escalonado (la planta en forma de llave), y la escalinata ancha al frente; atrás,
  // el lago de Pátzcuaro con las canoas; adelante el campo con milpa y los visitantes.
  function tzintzuntzan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9360);
    const lago = (x, z) => z < -1.35 + Math.sin(x * 1.2) * .15;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('grass', 'field', 'grass', 'water', 'water', 'grass')(k)), 9360, byMid((x, z) => lago(x, z) ? 'water' : z > 1.3 ? 'field' : 'grass'));
    const busy = [];
    const PIE = ['#9a8e7c', '#8c8070', '#a69a86'];
    // la gran plataforma
    b.shape('box', V(0, T, -.4), V(3.0, .18, 1.25), C(PIE[0])); b.shape('box', V(0, T + .18, -.4), V(3.04, .02, 1.29), C('#b4a890'));
    for (let i = 0; i < 4; i++) b.shape('box', V(0, T, .26 + i * .06), V(1.2, .18 - i * .045, .07), C(PIE[i % 3]));
    // las cinco yácatas
    for (let i = 0; i < 5; i++) {
      const x = -1.15 + i * .58, z = -.55, y = T + .2;
      for (let k = 0; k < 4; k++) { const s = 1 - k * .18; b.shape('box', V(x, y + k * .09, z - .1), V(.4 * s, .09, .3 * s), C(PIE[(k + i) % 3])); b.shape('cyl12', V(x, y + k * .09, z + .08), V(.2 * s, .09, .2 * s), C(PIE[(k + i + 1) % 3])); }
      b.shape('box', V(x, y, z + .28), V(.08, .3, .1), C('#b4a890'), { rot: E(-.6, 0, 0) });
      busy.push({ x, z, r: .3 });
    }
    gente(b, r, 12, () => [-1.3 + r() * 2.6, -.05 + r() * .25, .2]);
    // el lago con canoas detrás
    for (const [x, z, a] of [[-1.3, -2.0, .3], [.5, -2.2, -.5], [1.6, -1.7, .8]]) if (inF(x, z, .12)) canoaRed(b, x, YW + .012, z, a);
    for (let i = 0; i < 14; i++) { const x = -2.2 + r() * 4.4, z = -1.3 + Math.sin(x * 1.2) * .15; if (inF(x, z, .05)) tule(b, x, YW, z, 1.4, r); }
    // la milpa adelante y los visitantes
    for (let x = -1.8; x < 1.9; x += .14) for (let z = 1.45; z < 2.5; z += .16) { if (!inF(x, z, .08) || r() < .3) continue; b.shape('box', V(x, T, z), V(.03, .12 + r() * .05, .03), C(r() < .5 ? '#6f9a3e' : '#7fa84a'), { sway: .6 }); }
    gente(b, r, 10, () => { const x = -1.4 + r() * 2.8, z = .55 + r() * .7; return inF(x, z, .1) ? [x, z] : null; });
    orilla(b, r, busy, (x, z) => !lago(x, z) && z < 1.35 && (Math.abs(x) > 1.6 || z > .9), { pino: .1, casas: .15 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cascada de Tzaráracua =====================
  // La cascada manda: la barranca verde en herradura y, por su pared del fondo, el agua cae en un abanico ancho
  // de muchos chorros blancos hasta la poza verde azul con su brisa; la escalinata de piedra que baja por la
  // ladera con los visitantes y los caballitos; selva de Uruapan en las paredes.
  function tzararacua7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9370);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => FOREST(k)), 9370, 'forest');
    const busy = [];
    const PZ = -.25, HW = .95;
    // las paredes de la barranca en herradura, cubiertas de verde
    const alto = (x, z) => { const d = Math.hypot(x, (z - PZ) * 1.15); return d > .85 && z < PZ + .9 ? Math.min(HW, (d - .85) * 1.4 + .35) : 0; };
    for (let x = -2.5; x < 2.6; x += .24) for (let z = -2.6; z < 1.0; z += .24) {
      const px = x + (r() - .5) * .05, pz = z + (r() - .5) * .05, h = alto(px, pz);
      if (!inF(px, pz, .05) || h < .1) continue;
      b.shape('box', V(px, T - .02, pz), V(.26, h, .26), C(['#7a8a5a', '#6f8050', '#848e60'][Math.floor(r() * 3)]));
      b.shape('box', V(px, T - .02 + h, pz), V(.25, .02, .25), C('#5f9a44'));
      if (r() < .45) bigLeaf(b, px, T - .02 + h, pz, 1.3, r);
      busy.push({ x: px, z: pz, r: .14 });
    }
    // el abanico de chorros en la pared del fondo
    const top = .75;
    for (let i = 0; i < 9; i++) { const a = -.55 + i * .1375, x = Math.sin(a) * .9, z = PZ - Math.cos(a) * .82; for (let k = 0; k < 4; k++) b.shape('box', V(x, T + k * top / 4, z + .03), V(.06, top / 4 + .01, .02), C(k % 2 ? '#eef8fa' : '#dcf0f4'), { rot: E(0, -a, 0) }); }
    for (let i = 0; i < 9; i++) b.shape('oct1', V((r() - .5) * 1.3, T + .05 + r() * .12, PZ - .55 + r() * .2), V(.12, .05, .08), C('#f4fafb'), { sway: .8 });
    // la poza y el río que sale
    b.shape('cyl12', V(0, T - .004, PZ - .2), V(.7, .02, .5), C('#c0b090')); b.shape('cyl12', V(0, T, PZ - .2), V(.62, .02, .43), C('#5aa8a0'));
    for (let z = PZ + .2; z < 2.6; z += .2) { const x = Math.sin(z * 1.6) * .2; strip(b, x, z, Math.sin((z + .2) * 1.6) * .2, z + .22, .24, '#5aa8a0', T - .002, .02); }
    busyLine(busy, 0, PZ, 0, 2.5, .25); busy.push({ x: 0, z: PZ - .2, r: .65 });
    for (let i = 0; i < 6; i++) person(b, -.4 + i * .16, PZ + .25 + (i % 2) * .06, i);
    // la escalinata por la ladera derecha con visitantes y caballitos
    for (let i = 0; i < 8; i++) { const x = .55 + i * .2, z = .9 - i * .02; b.shape('box', V(x, T, z), V(.18, .02 + i * .02, .12), C('#c8bca4')); person(b, x, z, i, .02 + i * .02); }
    for (const [x, z] of [[-.7, 1.4], [-.9, 1.6]]) { cow(b, x, T, z, .4, r, true); busy.push({ x, z, r: .1 }); }
    grove(b, r, busy, { step: .24, keep: .6, plant: (x, z) => { const t = r(); if (t < .4) tree(b, x, T, z, 2 + r() * .4, r, '#4f8a42'); else if (t < .7) bigLeaf(b, x, T, z, 1.4, r); else palm(b, x, T, z, 1.1, r, false); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Barranca del Cupatitzio =====================
  // El río manda: nace en la Rodilla del Diablo y baja por el parque entre la selva, haciendo cascaditas en
  // escalones, con fuentes que brincan en chorros, puentecitos de piedra y andadores empedrados; plátanos,
  // helechos y árboles grandes; los paseantes.
  function cupatitzio7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9380);
    const rio = z => Math.sin(z * 1.2) * .35;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('water', 'forest', 'forest', 'water', 'forest', 'town')(k)), 9380, byMid((x, z) => Math.abs(x - rio(z)) < .35 ? 'water' : 'forest'));
    const busy = [];
    // el nacimiento: la poza de piedra al fondo
    b.shape('cyl12', V(rio(-1.9), T - .01, -1.9), V(.5, .1, .4), C('#a89a80')); b.shape('cyl12', V(rio(-1.9), T - .008, -1.9), V(.42, .1, .33), C('#4ab0a8'));
    // el río con sus cascaditas en escalones
    for (let z = -1.5; z < 2.6; z += .2) { const x0 = rio(z), x1 = rio(z + .2); strip(b, x0, z, x1, z + .22, .48, '#a89a80', T - .006, .016); strip(b, x0, z, x1, z + .22, .38, '#4ab0a8', T - .002, .022); }
    for (const z of [-1.1, -.3, .5, 1.3, 2.0]) { const x = rio(z); b.shape('box', V(x, T - .01, z), V(.5, .05, .06), C('#9a8a72'), { rot: E(0, Math.atan2(.42 * Math.cos(z * 1.2), 1), 0) }); b.shape('box', V(x, T + .02, z + .04), V(.38, .02, .05), C('#eef8fa')); for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (k - 1) * .12, T + .03, z + .08), V(.06, .025, .04), C('#f4fafb')); }
    busyLine(busy, rio(-2), -2, rio(2.5), 2.5, .32);
    // las fuentes que brincan en chorros
    for (const [x, z] of [[-1.0, -.7], [1.05, .35], [-.95, 1.3]]) { b.shape('cyl12', V(x, T, z), V(.2, .05, .2), C('#a89a80')); b.shape('cyl12', V(x, T + .002, z), V(.17, .052, .17), C('#6ac0c8')); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; b.shape('cyl6', V(x + Math.cos(a) * .08, T + .05, z + Math.sin(a) * .08), V(.006, .1 + (k % 2) * .06, .006), C('#e8f6f8')); } b.shape('cyl6', V(x, T + .05, z), V(.012, .25, .012), C('#eef8fa')); busy.push({ x, z, r: .25 }); }
    // puentecitos de piedra y andadores
    for (const z of [-.75, .85, 1.75]) { const x = rio(z); b.shape('box', V(x, T + .04, z), V(.62, .04, .14), C('#b4a488')); for (const s of [-1, 1]) b.shape('box', V(x, T + .08, z + s * .065), V(.62, .05, .02), C('#a89a80')); person(b, x + .1, z, 2, .08); }
    for (const s of [-1, 1]) for (let z = -1.6; z < 2.4; z += .2) strip(b, rio(z) + s * .48, z, rio(z + .2) + s * .48, z + .22, .12, '#d8ccb0', T + .002, .006);
    gente(b, r, 16, () => { const z = -1.5 + r() * 3.8, x = rio(z) + (r() < .5 ? -1 : 1) * .48; return inF(x, z, .05) ? [x, z] : null; });
    // la selva del parque
    grove(b, r, busy, { step: .21, keep: .75, test: (x, z) => Math.abs(x - rio(z)) > .6, plant: (x, z) => { const t = r(); if (t < .35) tree(b, x, T, z, 2.1 + r() * .5, r, '#3f7a3e'); else if (t < .65) bigLeaf(b, x, T, z, 1.5, r); else if (t < .85) palm(b, x, T, z, 1.0, r, false); else ahuehuete(b, x, z, 1.3, r); busy.push({ x, z, r: .09 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Lago de Cuitzeo =====================
  // El convento manda: en la orilla, el convento agustino fortificado con su fachada plateresca, la barda
  // almenada, la torre y la capilla abierta; enfrente el lago grande y bajito con las garzas blancas en la orilla,
  // las lanchas y la calzada que lo cruza con los coches; parcelas en la orilla de campo.
  function cuitzeo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9390);
    const tierra = (x, z) => z < -.85 - x * .3;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('water', 'water', 'water', 'water', 'town', 'field')(k)), 9390, byMid((x, z) => tierra(x, z) ? (x > .6 ? 'field' : 'town') : 'water'));
    const busy = [];
    // el convento con su atrio
    const MX = -.65, MZ = -1.55, W = .5, L = .95, H = .45;
    iglesia(b, MX, MZ, { w: W, l: L, h: H, th: .82, tw: .17, towers: 1, col: '#d8c8a8', front: '#c8b088', trim: '#e8d8b8', dome: false, roof: '#d0c0a0', r });
    retablo(b, r, MX, MZ, { w: W, l: L, h: H, relief: '#e8d8b8', leaf: '#b8a078', accent: '#d8c098' });
    for (let i = 0; i < 10; i++) b.shape('box', V(MX - W / 2 - .02, T + H, MZ - L / 2 + .05 + i * .1), V(.04, .06, .04), C('#d8c8a8'));
    b.shape('box', V(MX + .55, T, MZ - .2), V(.5, .34, .5), C('#d0c0a0')); arcos(b, MX + .32, MZ + .06, MX + .78, MZ + .06, 3, .28, '#d8c8a8', true);
    busy.push({ x: MX, z: MZ, r: .6 }, { x: MX + .55, z: MZ - .2, r: .35 });
    b.shape('box', V(MX + .1, T - .002, MZ + .85), V(1.3, .012, .6), C('#e2d6be'));
    gente(b, r, 8, () => [MX - .4 + r() * 1, MZ + .65 + r() * .4]);
    // la calzada que cruza el lago
    const A = [-2.4, 1.3], B = [2.4, .3];
    let t0 = null, t1 = 0; const L2 = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L2, uz = (B[1] - A[1]) / L2, ang = Math.atan2(uz, ux);
    for (let t = 0; t <= L2; t += .02) if (inF(A[0] + ux * t, A[1] + uz * t, .14)) { if (t0 === null) t0 = t; t1 = t; }
    const P = t => [A[0] + ux * t, A[1] + uz * t];
    strip(b, ...P(t0), ...P(t1), .34, '#b8a888', YW - .01, T - YW + .03); strip(b, ...P(t0), ...P(t1), .22, '#8f8a80', T + .02);
    for (let i = 0; i < 6; i++) { const [x, z] = P(t0 + .3 + i * (t1 - t0 - .6) / 5); carA(b, x - uz * (i % 2 ? .05 : -.05), z + ux * (i % 2 ? .05 : -.05), ang, ['#fbf6ec', '#c8352e', '#3b6e8f'][i % 3]); }
    busyLine(busy, ...P(t0), ...P(t1), .25);
    // garzas, lanchas y tule
    for (let i = 0; i < 14; i++) { const x = -2 + r() * 4, z = -.85 - x * .3 + .12 + r() * .12; if (!inF(x, z, .05) || hits(busy, x, z)) continue; b.shape('oct1', V(x, YW + .045, z), V(.018, .02, .03), C('#fbfaf6')); b.shape('box', V(x, YW, z), V(.004, .045, .004), C('#2a2a2a')); b.shape('box', V(x, YW + .06, z + .02), V(.006, .04, .006), C('#fbfaf6'), { rot: E(.4, 0, 0) }); }
    for (const [x, z, a] of [[-.9, .05, .5], [.7, -.35, -.3], [1.0, 1.4, .8], [-1.2, 2.0, .2]]) if (inF(x, z, .15) && !hits(busy, x, z)) { boat(b, x, YW + .01, z, a, ['#2fa3d9', '#e8433a', '#f2c230', '#5aa860'][Math.floor(r() * 4)]); person(b, x, z, 2, YW - T + .02); }
    for (let i = 0; i < 18; i++) { const x = -2.2 + r() * 4.4, z = -.85 - x * .3 + .05; if (inF(x, z, .05) && !hits(busy, x, z)) tule(b, x, YW, z, 1.3, r); }
    // parcelas en la orilla de campo
    for (let i = 0; i < 6; i++) { const x = .9 + (i % 3) * .35, z = -1.6 - Math.floor(i / 3) * .35 - (i % 3) * .1; if (!inF(x, z, .15) || !tierra(x, z)) continue; b.shape('box', V(x, T - .005, z), V(.3, .02, .28), C('#a8906a'), { rot: E(0, .3, 0) }); for (let k = 0; k < 4; k++) b.shape('box', V(x, T + .01, z - .1 + k * .065), V(.26, .05, .03), C('#7fa84a'), { rot: E(0, .3, 0) }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Tlalpujahua =====================
  // El templo enterrado manda: la llanura de lodo seco que dejó el derrumbe de la mina, de donde salen la torre y
  // lo alto de la fachada del templo del Carmen; al lado, la fábrica de esferas: los puestos con esferas navideñas
  // de colores y la esfera gigante; el pueblo de teja y los pinos en la orilla de monte.
  function tlalpujahua7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9400);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('forest', 'town', 'grass', 'town', 'forest', 'grass')(k)), 9400, byMid((x, z) => Math.hypot(x + .3, z + .2) < 1.3 ? 'grass' : 'town'));
    const busy = [];
    // la llanura de lodo
    b.shape('cyl12', V(-.3, T, -.2), V(1.3, .1, 1.15), C('#9a8466')); b.shape('cyl12', V(-.3, T + .1, -.2), V(1.25, .01, 1.1), C('#a89272'));
    for (let i = 0; i < 18; i++) { const a = r() * 6.283, d = r() * 1.1; b.shape('box', V(-.3 + Math.cos(a) * d, T + .1, -.2 + Math.sin(a) * d), V(.15 + r() * .1, .006, .006), C('#7a6650'), { rot: E(0, r() * 3, 0) }); }
    // el templo enterrado: la torre completa y la fachada asomando
    const TX = -.3, TZ = -.4, Y = T + .1;
    b.shape('box', V(TX, Y, TZ), V(.55, .2, .14), C('#d8c4a8'));
    b.shape('cone4', V(TX, Y + .2, TZ), V(.18, .14, .07), C('#d8c4a8'), { rot: E(0, Math.PI / 4, 0) });
    b.shape('box', V(TX, Y + .06, TZ + .073), V(.12, .1, .004), C('#3a2a1e'));
    b.shape('box', V(TX + .38, Y, TZ - .05), V(.24, .62, .24), C('#e0ccb0'));
    for (const [ox, oz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) b.shape('box', V(TX + .38 + ox * .121, Y + .4, TZ - .05 + oz * .121), V(oz ? .1 : .004, .14, ox ? .1 : .004), C('#3a2a1e'));
    b.shape('box', V(TX + .38, Y + .62, TZ - .05), V(.27, .03, .27), C('#c8b498')); b.shape('box', V(TX + .38, Y + .65, TZ - .05), V(.16, .16, .16), C('#e0ccb0')); b.shape('ico1', V(TX + .38, Y + .86, TZ - .05), V(.09, .08, .09), C('#c8b498')); b.shape('box', V(TX + .38, Y + .94, TZ - .05), V(.008, .08, .008), C('#3a2a1e'));
    busy.push({ x: TX + .1, z: TZ, r: .5 });
    gente(b, r, 12, () => { const a = r() * 6.283, d = .55 + r() * .6, x = -.3 + Math.cos(a) * d, z = -.2 + Math.sin(a) * d; return hits(busy, x, z) ? null : [x, z, .1]; });
    // la esfera gigante y los puestos de esferas
    const SX = 1.25, SZ = .9, ESF = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#9b6ab8', '#e84a8a', '#c0c8d0'];
    b.shape('cyl12', V(SX, T, SZ), V(.18, .06, .18), C('#d8c8b0')); b.shape('ico2', V(SX, T + .3, SZ), V(.25, .25, .25), C('#c8352e')); b.shape('cyl12', V(SX, T + .54, SZ), V(.05, .05, .05), C('#e8c060'));
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; b.shape('oct1', V(SX + Math.cos(a) * .25, T + .3 + Math.sin(i) * .1, SZ + Math.sin(a) * .25), V(.03, .03, .01), C('#f2e6a0'), { rot: E(0, -a, 0) }); }
    busy.push({ x: SX, z: SZ, r: .3 });
    for (let i = 0; i < 4; i++) { const x = .2 + i * .32, z = 1.65; stall(b, x, z, 0, ESF[i]); for (let k = 0; k < 6; k++) b.shape('oct1', V(x - .04 + (k % 3) * .04, T + .06 + Math.floor(k / 3) * .02, z), V(.016, .016, .016), C(ESF[(i + k) % 7])); person(b, x, z - .12, i); busy.push({ x, z, r: .12 }); }
    gente(b, r, 8, () => [-.2 + r() * 1.7, 1.3 + r() * .2]);
    orilla(b, r, busy, (x, z) => Math.hypot(x + .3, z + .2) > 1.35, { pino: .45, casas: .22 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Lago de Zirahuén =====================
  // El lago manda: el agua azul profundo que llena casi toda la pieza, entre cerros cubiertos de pinos al fondo;
  // en la orilla de enfrente, el muelle de madera con las lanchas y los kayaks de colores, dos cabañas de troncos
  // y la gente; garzas y tule.
  function zirahuen7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9410);
    const seco = (x, z) => z < -1.3 + Math.sin(x * 1.5) * .2 || x > 1.6 + Math.sin(z) * .1;
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('water', 'water', 'water', 'water', 'forest', 'forest')(k)), 9410, byMid((x, z) => seco(x, z) ? 'forest' : 'water'));
    const busy = [];
    // los cerros de pino al fondo
    for (let x = -2.4; x < 2.5; x += .24) for (let z = -2.5; z < -1.2; z += .24) {
      const px = x + (r() - .5) * .04, pz = z + (r() - .5) * .04; if (!inF(px, pz, .05) || !seco(px, pz)) continue;
      const h = Math.max(.06, (-1.25 - pz) * .5 + Math.sin(px * 2.1) * .08);
      b.shape('box', V(px, T - .02, pz), V(.26, h, .26), C(['#7a8a5a', '#6f8050'][Math.floor(r() * 2)])); fir(b, px, T - .02 + h, pz, 1.1 + r() * .3, r);
      busy.push({ x: px, z: pz, r: .12 });
    }
    // el muelle, las lanchas y los kayaks (desde la orilla de la derecha)
    const MZ = .3;
    b.shape('box', V(1.15, YW + .015, MZ), V(.9, .025, .14), C('#9a6a40'));
    for (let i = 0; i < 6; i++) b.shape('box', V(.75 + i * .16, YW - .03, MZ + .06), V(.02, .06, .02), C('#6a4a30'));
    for (let i = 0; i < 3; i++) boat(b, .85 + i * .25, YW + .01, MZ + .2, Math.PI / 2, ['#2fa3d9', '#e8433a', '#f2c230'][i]);
    for (let i = 0; i < 4; i++) person(b, .9 + i * .15, MZ, i, YW - T + .03);
    for (const [x, z, a, c] of [[-.4, .3, .4, '#f2c230'], [.1, 1.0, -.3, '#e8433a'], [-1.0, 1.2, 1.1, '#5aa860']]) { b.shape('box', V(x, YW, z), V(.025, .016, .13), C(c), { rot: E(0, a, 0) }); person(b, x, z, 2, YW - T); bar(b, V(x - Math.cos(a) * .06, YW + .03, z + Math.sin(a) * .06), V(x + Math.cos(a) * .06, YW + .04, z - Math.sin(a) * .06), .003, '#3a3a3a'); }
    busy.push({ x: 1.15, z: MZ, r: .5 });
    // las cabañas de troncos en la orilla
    for (const [x, z, a] of [[1.95, -.6, -1.2], [1.95, -.1, -1.6]]) { if (!inF(x, z, .1)) continue; b.shape('box', V(x, T, z), V(.26, .16, .22), C('#8a5a34'), { rot: E(0, a, 0) }); b.gable(x, T + .16, z, .3, .26, .13, C('#6a4a30'), a); busy.push({ x, z, r: .2 }); }
    // garzas y tule
    for (let i = 0; i < 18; i++) { const x = -2.2 + r() * 4.4, z = -1.3 + Math.sin(x * 1.5) * .2 + .08; if (inF(x, z, .05) && !hits(busy, x, z)) tule(b, x, YW, z, 1.3, r); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Angahuan =====================
  // El templo manda: Santiago Apóstol con su portada de piedra labrada al estilo mudéjar (el alfiz, los relieves
  // y los ángeles), en su atrio con la cruz; alrededor, sueltas, las trojes de madera de techo alto; las mujeres
  // con rebozo azul, los caballos que llevan al Paricutín y los pinos.
  function angahuan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9420);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('forest', 'town', 'grass', 'forest', 'town', 'forest')(k)), 9420, byMid((x, z) => Math.abs(x) < 1.2 && z > -1.8 ? 'grass' : 'forest'));
    const busy = [];
    const MX = 0, MZ = -.85, W = .56, L = 1.1, H = .45, PI = '#c8b8a0';
    iglesia(b, MX, MZ, { w: W, l: L, h: H, th: .78, tw: .16, towers: 1, col: '#e8dcc8', front: PI, trim: '#b8a488', dome: false, roof: '#8a6a50', r });
    // la portada mudéjar: el alfiz y los relieves
    const FZ = MZ + L / 2 + .03;
    b.shape('box', V(MX, T + .02, FZ), V(.36, .46, .01), C('#b8a488'));
    b.shape('box', V(MX, T + .03, FZ + .006), V(.32, .44, .006), C('#d4c4a8'));
    b.shape('box', V(MX, T, FZ + .01), V(.12, .2, .006), C('#3a2a1e')); b.shape('cyl12', V(MX, T + .2, FZ + .01), V(.06, .006, .06), C('#3a2a1e'), { rot: E(Math.PI / 2, 0, 0) });
    for (let i = 0; i < 16; i++) { const a = i / 15 * Math.PI; b.shape('box', V(MX + Math.cos(a) * .1, T + .2 + Math.sin(a) * .1, FZ + .012), V(.018, .018, .006), C('#a89478')); }
    for (let i = 0; i < 10; i++) b.shape('oct1', V(MX - .14 + (i % 5) * .07, T + .36 + Math.floor(i / 5) * .06, FZ + .012), V(.018, .018, .006), C('#a89478'));
    busy.push({ x: MX, z: MZ, r: .7 });
    atrio(b, busy, MX - .9, -.2, MX + .9, 1.15, '#d8ccb4');
    b.shape('box', V(MX, T - .004, .48), V(1.75, .012, 1.3), C('#d8ccae'));
    for (let i = 0; i < 12; i++) { const x = MX - .7 + r() * 1.4, z = -.05 + r() * 1.1; if (hits(busy, x, z)) continue; person(b, x, z, i); if (i % 2) b.shape('box', V(x, T + .03, z), V(.03, .02, .024), C('#2f5fa0')); }
    // las trojes sueltas y los caballos
    for (const [x, z] of [[1.45, .2], [1.6, -.9], [-1.5, .55], [-1.45, -.6], [1.2, 1.5]]) { if (!inF(x, z, .2)) continue; troje(b, r, x, z, Math.atan2(-x, -z), 1.2); busy.push({ x, z, r: .22 }); }
    for (const [x, z] of [[.9, 1.55], [.7, 1.75]]) { cow(b, x, T, z, .3, r, true); busy.push({ x, z, r: .1 }); }
    grove(b, r, busy, { step: .26, keep: .45, test: (x, z) => !(Math.abs(x) < 1.0 && z > -.25 && z < 1.25), plant: (x, z) => { fir(b, x, T, z, 1.05 + r() * .3, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Capula y sus catrinas =====================
  // La catrina manda: la catrina monumental de barro en medio de la plaza, con su vestido largo de colores, la
  // calavera blanca, el sombrero enorme lleno de flores y plumas; alrededor, los puestos con catrinas chiquitas,
  // el papel picado y la gente; el templo de Capula al fondo; árboles sueltos.
  function capula7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9430);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9430, 'town');
    const busy = [];
    const catrina = (x, y, z, s, i) => {
      const VEST = ['#7a3a8a', '#c8352e', '#2f5fa0', '#e8a030', '#2f7a5a'];
      b.shape('cone8', V(x, y, z), V(.1 * s, .3 * s, .1 * s), C(VEST[i % 5]));
      b.shape('cyl12', V(x, y + .02 * s, z), V(.1 * s, .02 * s, .1 * s), C(VEST[(i + 2) % 5]));
      b.shape('box', V(x, y + .28 * s, z), V(.07 * s, .08 * s, .05 * s), C(VEST[i % 5]));
      b.shape('oct1', V(x, y + .4 * s, z), V(.035 * s, .042 * s, .035 * s), C('#fbf8f0'));
      if (s > 1) { b.shape('box', V(x - .012 * s, y + .41 * s, z + .03 * s), V(.012 * s, .012 * s, .004), C('#1a1a1a')); b.shape('box', V(x + .012 * s, y + .41 * s, z + .03 * s), V(.012 * s, .012 * s, .004), C('#1a1a1a')); }
      b.shape('cyl12', V(x, y + .45 * s, z), V(.1 * s, .01 * s, .1 * s), C('#2a2a2a')); b.shape('cyl12', V(x, y + .46 * s, z), V(.04 * s, .03 * s, .04 * s), C('#2a2a2a'));
      for (let k = 0; k < (s > 1 ? 7 : 2); k++) { const a = k / 7 * 6.283; b.shape('oct1', V(x + Math.cos(a) * .06 * s, y + .47 * s, z + Math.sin(a) * .06 * s), V(.018 * s, .014 * s, .018 * s), C(['#e84a8a', '#f2c230', '#fbf6ec', '#e8433a'][k % 4])); }
      if (s > 1) b.shape('cone4', V(x - .05 * s, y + .48 * s, z - .03 * s), V(.01 * s, .14 * s, .01 * s), C('#e8e0d0'), { rot: E(-.3, 0, .5) });
    };
    // la plaza y la catrina monumental
    const CX = 0, CZ = .25;
    b.shape('cyl12', V(CX, T - .004, CZ), V(1.4, .014, 1.25), C('#e8dcc4'));
    b.shape('cyl12', V(CX, T, CZ), V(.3, .1, .3), C('#b8643a')); b.shape('cyl12', V(CX, T + .1, CZ), V(.27, .02, .27), C('#c87a4a'));
    catrina(CX, T + .12, CZ, 3.2, 0);
    busy.push({ x: CX, z: CZ, r: .45 });
    for (let i = 0; i < 10; i++) { const a = .4 + i * .25; person(b, CX + Math.cos(a) * .55, CZ + Math.sin(a) * .5, i); }
    // los puestos de catrinas
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .5, x = CX + Math.cos(a) * 1.0, z = CZ + Math.sin(a) * .9; if (!inF(x, z, .15)) continue; stall(b, x, z, -a, ['#e84a8a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#9b6ab8'][i]); for (let k = 0; k < 3; k++) catrina(x + Math.sin(a) * (k - 1) * .035, T + .05, z - Math.cos(a) * (k - 1) * .035, .26, k + i); busy.push({ x, z, r: .13 }); }
    papelPicado(b, -1.1, CZ - .5, 1.1, CZ - .5, T + .5, ['#e84a8a', '#9b6ab8', '#f07a3a', '#f2c230']); papelPicado(b, -1.1, CZ + .7, 1.1, CZ + .7, T + .42, ['#e84a8a', '#9b6ab8', '#f07a3a', '#f2c230']);
    gente(b, r, 18, () => { const a = r() * 6.283, d = .55 + r() * .75, x = CX + Math.cos(a) * d, z = CZ + Math.sin(a) * d * .9; return hits(busy, x, z) ? null : [x, z]; });
    // el templo de Capula al fondo
    iglesia(b, -.2, -1.65, { w: .34, l: .5, h: .3, th: .62, towers: 1, col: '#f2ece0', front: '#e8dcc8', trim: '#c8b498', dome: false, r });
    busy.push({ x: -.2, z: -1.65, r: .35 });
    orilla(b, r, busy, (x, z) => Math.hypot(x - CX, (z - CZ) / .9) > 1.3, { pino: .1, casas: .25 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Santa Clara del Cobre =====================
  // El cazo manda: el cazo de cobre gigante en medio de la plaza, martillado y brillante sobre su base; alrededor,
  // el jardín con el kiosko, y los portales de dos lados con las tiendas llenas de cazos, jarras y platones de
  // cobre colgados; los artesanos martillando en la banqueta y la gente.
  function santaclara7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9440);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9440, 'town');
    const busy = [];
    const X = .15, Z = .2;
    b.shape('box', V(X, T - .004, Z), V(2.3, .014, 2.0), C('#e4d8c4'));
    // el cazo gigante
    b.shape('cyl12', V(X, T, Z), V(.36, .12, .36), C('#a89e8e'));
    b.shape('cyl12', V(X, T + .12, Z), V(.5, .3, .5), C(COBRE[0])); b.shape('cyl12', V(X, T + .41, Z), V(.53, .03, .53), C(COBRE[3]));
    b.shape('cyl12', V(X, T + .38, Z), V(.46, .02, .46), C('#8a4a1e'));
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; b.shape('oct1', V(X + Math.cos(a) * .5, T + .2 + (i % 3) * .06, Z + Math.sin(a) * .5), V(.03, .03, .01), C(COBRE[i % 4]), { rot: E(0, -a, 0) }); }
    for (const s of [-1, 1]) b.shape('cyl12', V(X + s * .54, T + .36, Z), V(.06, .015, .06), C(COBRE[2]), { rot: E(0, 0, Math.PI / 2) });
    busy.push({ x: X, z: Z, r: .6 });
    for (let i = 0; i < 10; i++) { const a = .3 + i * .3; person(b, X + Math.cos(a) * .68, Z + Math.sin(a) * .62, i); }
    kiosko(b, X - .8, Z + .8, .9, COBRE[2]); busy.push({ x: X - .8, z: Z + .8, r: .28 });
    for (const [x, z] of [[X + .8, Z + .75], [X + .85, Z - .55], [X - .8, Z - .55]]) { bed(b, x, z, .36, .26); tree(b, x, T, z, 2.2, r, '#4f7f42'); busy.push({ x, z, r: .22 }); }
    // los portales con las tiendas de cobre
    portales(b, r, busy, -1.35, -1.2, 1.4, -1.2, 0, 1, [BLANCA]);
    for (let i = 0; i < 14; i++) { const x = -1.2 + i * .19; b.shape('cyl12', V(x, T + .02, -1.0), V(.035, .04, .035), C(COBRE[i % 4])); if (i % 2) b.shape('cyl12', V(x, T + .2, -1.07), V(.05, .006, .05), C(COBRE[(i + 1) % 4]), { rot: E(Math.PI / 2, 0, 0) }); }
    // artesanos martillando
    for (let i = 0; i < 3; i++) { const x = -.6 + i * .5, z = -.75; b.shape('cyl12', V(x, T, z), V(.04, .06, .04), C('#6a4a30')); b.shape('cyl12', V(x, T + .06, z), V(.05, .02, .05), C(COBRE[i])); person(b, x, z + .1, i + 2); busy.push({ x, z, r: .1 }); }
    gente(b, r, 18, () => { const x = X - 1.1 + r() * 2.2, z = Z - .9 + r() * 1.9; return hits(busy, x, z) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => z > 1.3 || Math.abs(x - X) > 1.25, { casas: .25, pino: .1 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Huerta de aguacate (rincón de 3) =====================
  // Los aguacates mandan: hileras de árboles frondosos y oscuros cargados de aguacates, los cortadores con sus
  // varas y bolsas; las cajas apiladas, la camioneta y el galerón de la empacadora.
  function aguacate3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9900);
    floorBlend(g, T3, out3(nb, ['forest', 'forest', 'grass', 'forest', 'forest', 'grass']), 9900, 'grass');
    const busy = [];
    const ex = .55, ez = .2;
    b.shape('box', V(ex, T, ez), V(.7, .26, .36), C('#e8e0d0')); b.gable(ex, T + .26, ez, .74, .4, .1, C('#a8a8a0'), 0);
    b.shape('box', V(ex, T, ez + .181), V(.3, .2, .006), C('#3a3a3a'));
    for (let i = 0; i < 9; i++) b.shape('box', V(ex - .3 + (i % 3) * .09, T + Math.floor(i / 3) * .05, ez + .32), V(.08, .05, .06), C('#c8a060'));
    b.shape('box', V(ex + .35, T + .02, ez + .42), V(.3, .1, .14), C('#2f6fb0')); b.shape('box', V(ex + .25, T + .1, ez + .42), V(.1, .06, .13), C('#cfe0ea'));
    for (let k = 0; k < 4; k++) b.shape('box', V(ex + .4, T + .12, ez + .42), V(.14, .04, .1), C('#c8a060'));
    busy.push({ x: ex, z: ez, r: .45 }, { x: ex + .1, z: ez + .38, r: .3 });
    rows3(.6, .3, .1, (x0, z0, x1, z1, i) => {
      const L = Math.hypot(x1 - x0, z1 - z0);
      for (let t = .1; t < L; t += .28) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; if (hits(busy, x, z, .05)) continue;
        b.shape('trunk', V(x, T, z), V(.02, .08, .02), C('#5a4430')); b.shape('oct1', V(x, T + .17, z), V(.13, .12, .13), C(['#2f5a32', '#355f36', '#2a522e'][Math.floor(r() * 3)]), { sway: .3 });
        for (let k = 0; k < 3; k++) { const a = r() * 6.283; b.shape('ico0', V(x + Math.cos(a) * .12, T + .12 + r() * .08, z + Math.sin(a) * .12), V(.016, .022, .016), C('#3a4a24')); }
        busy.push({ x, z, r: .13 }); }
    });
    for (let i = 0; i < 5; i++) { const x = .0 + i * .3, z = .9 + (i % 2) * .5; if (!inT3(x, z, .1)) continue; person(b, x, z, i); bar(b, V(x, T + .05, z), V(x + .05, T + .3, z - .05), .003, '#8a6a4a'); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Taller de guitarras (rincón de 3) =====================
  // La guitarra gigante manda: el monumento de Paracho en medio de la placita; el taller de los lauderos con su
  // portal lleno de guitarras colgadas, los cuerpos de madera sin barnizar secándose en la reja y el laudero
  // trabajando en su mesa; alguien probando una guitarra en la banca.
  function guitarras3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9910);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9910, 'town');
    const busy = [];
    const MAD = ['#c88a4a', '#b8783a', '#d8a060', '#a0642a', '#e0b070'];
    const guitarra = (x, y, z, s, a, col) => { const c = Math.cos(a), sn = Math.sin(a); b.shape('cyl12', V(x, y, z), V(.05 * s, .012 * s, .05 * s), C(col), { rot: E(Math.PI / 2, a, 0) }); b.shape('cyl12', V(x, y + .06 * s, z), V(.04 * s, .012 * s, .04 * s), C(col), { rot: E(Math.PI / 2, a, 0) }); b.shape('cyl12', V(x + sn * .007 * s, y + .02 * s, z + c * .007 * s), V(.014 * s, .004, .014 * s), C('#2a1a12'), { rot: E(Math.PI / 2, a, 0) }); b.shape('box', V(x, y + .09 * s, z), V(.012 * s, .1 * s, .008 * s), C('#5a3a22'), { rot: E(0, a, 0) }); };
    // la guitarra gigante
    const mx = .55, mz = 1.0;
    b.shape('cyl12', V(mx, T - .004, mz), V(.6, .014, .55), C('#e8dcc4'));
    b.shape('box', V(mx, T, mz), V(.26, .08, .18), C('#c8b8a0'));
    guitarra(mx, T + .2, mz, 6, 0, '#c88a4a');
    busy.push({ x: mx, z: mz, r: .35 });
    for (let i = 0; i < 6; i++) { const a = .5 + i * .4; person(b, mx + Math.cos(a) * .48, mz + Math.sin(a) * .42, i); }
    // el taller con el portal
    const hx = .4, hz = .1;
    b.shape('box', V(hx, T, hz - .05), V(.9, .28, .28), C(BLANCA)); b.shape('box', V(hx, T, hz - .05), V(.904, .07, .284), C(ZOCLO)); b.gable(hx, T + .28, hz, .96, .44, .1, C(TEJA), 0);
    for (let i = 0; i < 5; i++) b.shape('box', V(hx - .4 + i * .2, T, hz + .2), V(.025, .26, .025), C('#7a5a3a'));
    for (let i = 0; i < 8; i++) guitarra(hx - .38 + i * .105, T + .1, hz + .1, 1, 0, MAD[i % 5]);
    b.shape('box', V(hx + .2, T, hz + .35), V(.22, .07, .12), C('#a0703f')); guitarra(hx + .2, T + .075, hz + .35, .8, 0, MAD[2]); person(b, hx + .2, hz + .45, 3);
    busy.push({ x: hx, z: hz, r: .5 });
    // los cuerpos secándose en la reja
    const rx = 1.35, rz = .55;
    for (let i = 0; i < 5; i++) { b.shape('box', V(rx - .2 + i * .1, T, rz), V(.01, .22, .01), C('#3a3a3a')); }
    bar(b, V(rx - .2, T + .2, rz), V(rx + .2, T + .2, rz), .004, '#3a3a3a');
    for (let i = 0; i < 4; i++) guitarra(rx - .15 + i * .1, T + .06, rz + .02, .9, 0, '#e8c898');
    busy.push({ x: rx, z: rz, r: .25 });
    banca(b, .0, 1.55, .4); person(b, .0, 1.55, 1, .02); guitarra(.04, T + .04, 1.6, .7, .4, MAD[0]);
    fill3(b, r, busy, { step: .32, keep: .3, m: .07, test: (x, z) => Math.hypot(x - mx, z - mz) > .7, plant: (x, z) => { if (r() < .3) casaP(b, r, x, z, Math.atan2(.5 - x, .9 - z)); else tree(b, x, T, z, 1.9, r, '#5f8a48'); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Taller de cobre (rincón de 3) =====================
  // La fragua manda: el fogón de ladrillo con el fuelle y las brasas, y alrededor los martilladores en círculo
  // golpeando la pieza al rojo sobre su tronco; las repisas con cazos, jarrones y platones de cobre brillando al
  // sol; el humo, la leña y el patio de tierra.
  function cobre3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9920);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9920, 'town');
    const busy = [];
    const fx = .5, fz = .85;
    b.shape('cyl12', V(fx, T - .004, fz), V(.75, .015, .7), C('#c8b490'));
    b.shape('box', V(fx, T, fz - .25), V(.4, .14, .26), C('#a85a34')); b.shape('box', V(fx, T + .14, fz - .25), V(.3, .02, .18), C('#3a2a1e'));
    for (let i = 0; i < 6; i++) b.shape('oct1', V(fx - .1 + (i % 3) * .1, T + .16, fz - .28 + Math.floor(i / 3) * .07), V(.03, .015, .03), C(i % 2 ? '#f07a3a' : '#e8433a'));
    b.shape('box', V(fx + .26, T + .05, fz - .25), V(.14, .06, .12), C('#6a4a30'));
    b.shape('cyl12', V(fx - .15, T + .14, fz - .36), V(.03, .3, .03), C('#8a4a2a')); humo(b, r, fx - .15, T + .48, fz - .36, 4);
    busy.push({ x: fx, z: fz - .25, r: .3 });
    // los martilladores en círculo alrededor del tronco
    const tx = fx, tz = fz + .2;
    b.shape('cyl12', V(tx, T, tz), V(.07, .08, .07), C('#6a4a30')); b.shape('cyl12', V(tx, T + .08, tz), V(.08, .015, .08), C('#e8603a'));
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + .3, x = tx + Math.cos(a) * .2, z = tz + Math.sin(a) * .2; person(b, x, z, i); bar(b, V(x, T + .05, z), V(tx + Math.cos(a) * .09, T + .1, tz + Math.sin(a) * .09), .005, '#5a4430'); }
    busy.push({ x: tx, z: tz, r: .28 });
    // las repisas con cobre
    for (const [x, z, a] of [[-.15, .35, .5], [1.25, .45, -.5]]) {
      for (let k = 0; k < 3; k++) { b.shape('box', V(x, T + .02 + k * .1, z), V(.42, .012, .1), C('#8a6a48'), { rot: E(0, a, 0) }); for (let i = 0; i < 5; i++) { const o = (i - 2) * .08; b.shape(k % 2 ? 'cyl12' : 'ico1', V(x + Math.cos(a) * o, T + .05 + k * .1, z - Math.sin(a) * o), V(.03, .035, .03), C(COBRE[(i + k) % 4])); } }
      for (const s of [-1, 1]) b.shape('box', V(x + Math.cos(a) * s * .2, T, z - Math.sin(a) * s * .2), V(.015, .32, .015), C('#6a4a30'));
      busy.push({ x, z, r: .25 });
    }
    for (let i = 0; i < 3; i++) { const x = 1.1 + i * .1, z = 1.35; b.shape('cyl12', V(x, T + .02, z), V(.012, .3, .012), C('#7a5a3a'), { rot: E(0, 0, Math.PI / 2 - .1) }); }
    gente(b, r, 6, () => { const x = -.2 + r() * 1.6, z = 1.3 + r() * .6; return inT3(x, z, .08) && !hits(busy, x, z) ? [x, z] : null; });
    fill3(b, r, busy, { step: .32, keep: .3, m: .07, plant: (x, z) => { if (r() < .35) casaP(b, r, x, z, Math.atan2(.5 - x, .9 - z)); else tree(b, x, T, z, 1.9, r, '#5f8a48'); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Piñas de barro (rincón de 3) =====================
  // Las piñas mandan: filas de piñas de barro verde vidriado de todos tamaños secándose al sol en el patio, la
  // grande al frente; el horno de adobe en forma de domo con su humo; los alfareros pegando los gajos y la casa de
  // teja con su corredor.
  function pinas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9930);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9930, 'town');
    const busy = [];
    const VERDE = ['#2f7a4a', '#3a8a52', '#26703f', '#4a9a5a'];
    const pina = (x, z, s) => { b.shape('oct1', V(x, T + .06 * s, z), V(.045 * s, .065 * s, .045 * s), C(VERDE[Math.floor(r() * 4)])); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; b.shape('ico0', V(x + Math.cos(a) * .042 * s, T + (.03 + (k % 3) * .03) * s, z + Math.sin(a) * .042 * s), V(.012 * s, .012 * s, .008 * s), C(VERDE[(k + 1) % 4])); } b.shape('cone4', V(x, T + .12 * s, z), V(.025 * s, .05 * s, .025 * s), C('#2f6a3a')); };
    b.shape('cyl12', V(.5, T - .004, .95), V(.85, .014, .8), C('#c8b490'));
    pina(.5, 1.0, 3.2); busy.push({ x: .5, z: 1.0, r: .2 });
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, d = .38 + (i % 2) * .2, x = .5 + Math.cos(a) * d, z = 1.0 + Math.sin(a) * d * .9; if (!inT3(x, z, .08)) continue; pina(x, z, .9 + r() * .7); busy.push({ x, z, r: .06 }); }
    // el horno de domo
    const ox = 1.35, oz = .55;
    b.shape('cyl12', V(ox, T, oz), V(.2, .08, .2), C('#b88a5a')); b.shape('ico1', V(ox, T + .08, oz), V(.2, .18, .2), C('#c89868'));
    b.shape('box', V(ox - .05, T + .02, oz + .17), V(.08, .08, .03), C('#2a1a14')); humo(b, r, ox, T + .3, oz, 4);
    busy.push({ x: ox, z: oz, r: .26 });
    // la casa y los alfareros
    const hx = .2, hz = .15;
    b.shape('box', V(hx, T, hz), V(.6, .24, .26), C(BLANCA)); b.shape('box', V(hx, T, hz), V(.604, .07, .264), C(ZOCLO)); b.gable(hx, T + .24, hz + .04, .66, .4, .1, C(TEJA), 0);
    for (let i = 0; i < 3; i++) { const x = hx - .15 + i * .15, z = hz + .3; b.shape('box', V(x, T, z), V(.1, .05, .08), C('#a0703f')); pina(x, z, .6); person(b, x, z + .08, i, -.01); }
    busy.push({ x: hx, z: hz, r: .38 });
    fill3(b, r, busy, { step: .32, keep: .3, m: .07, test: (x, z) => Math.hypot(x - .5, z - 1) > .8, plant: (x, z) => { tree(b, x, T, z, 1.9, r, '#5f8a48'); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Muebles pintados (rincón de 3) =====================
  // Los muebles mandan: frente al taller de Cuanajo, la exhibición de sillas, roperos, baúles y cabeceras pintados
  // de colores vivos con flores y pájaros; el carpintero pintando, la madera de pino apilada y el bosque detrás.
  function muebles3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9940);
    floorBlend(g, T3, out3(nb, ['town', 'forest', 'town', 'grass', 'forest', 'town']), 9940, 'town');
    const busy = [];
    const VIVO = ['#e8433a', '#2f6fb0', '#f2c230', '#2f8a5a', '#e84a8a', '#f07a3a'];
    const flores = (x, y, z, w, a) => { for (let k = 0; k < 3; k++) b.shape('oct1', V(x + Math.cos(a) * (k - 1) * w * .3, y, z - Math.sin(a) * (k - 1) * w * .3), V(.012, .012, .004), C(['#fbf6ec', '#f2c230', '#e84a8a'][k]), { rot: E(0, a, 0) }); };
    // el taller
    const hx = .45, hz = .15;
    b.shape('box', V(hx, T, hz), V(.8, .26, .3), C('#8a6040')); b.gable(hx, T + .26, hz + .04, .86, .42, .12, C('#6a5a48'), 0);
    b.shape('box', V(hx, T, hz + .151), V(.3, .2, .006), C('#3a2a1e'));
    busy.push({ x: hx, z: hz, r: .45 });
    // la exhibición: roperos, sillas y baúles
    for (let i = 0; i < 4; i++) { const x = -.05 + i * .3, z = .55, col = VIVO[i]; b.shape('box', V(x, T, z), V(.16, .3, .08), C(col)); b.shape('box', V(x, T + .3, z), V(.18, .03, .09), C(VIVO[(i + 2) % 6])); flores(x, T + .18, z + .041, .16, 0); flores(x, T + .08, z + .041, .16, 0); busy.push({ x, z, r: .11 }); }
    for (let i = 0; i < 6; i++) { const x = .0 + i * .2, z = .95 + (i % 2) * .08, col = VIVO[(i + 1) % 6]; b.shape('box', V(x, T + .05, z), V(.07, .012, .07), C(col)); for (const [dx, dz] of [[-.03, -.03], [.03, -.03], [-.03, .03], [.03, .03]]) b.shape('box', V(x + dx, T, z + dz), V(.008, .05, .008), C(col)); b.shape('box', V(x, T + .05, z - .033), V(.07, .1, .008), C(col)); flores(x, T + .1, z - .028, .07, 0); busy.push({ x, z, r: .07 }); }
    for (let i = 0; i < 3; i++) { const x = .25 + i * .3, z = 1.35, col = VIVO[(i + 3) % 6]; b.shape('box', V(x, T, z), V(.18, .1, .1), C(col)); b.shape('box', V(x, T + .1, z), V(.19, .025, .105), C(VIVO[(i + 4) % 6])); flores(x, T + .06, z + .051, .18, 0); busy.push({ x, z, r: .11 }); }
    // el carpintero pintando y la madera
    person(b, 1.2, .9, 2); b.shape('box', V(1.25, T, .8), V(.16, .26, .08), C('#e8d8b8')); b.shape('cyl12', V(1.12, T, .95), V(.02, .03, .02), C('#e8433a'));
    for (let k = 0; k < 4; k++) b.shape('box', V(1.45, T + .02 + k * .025, .4), V(.4, .025, .08), C(['#c8a070', '#b89060'][k % 2]), { rot: E(0, -.5, 0) });
    busy.push({ x: 1.3, z: .7, r: .3 });
    gente(b, r, 7, () => { const x = -.2 + r() * 1.5, z = .7 + r() * 1.2; return inT3(x, z, .08) && !hits(busy, x, z) ? [x, z] : null; });
    fill3(b, r, busy, { step: .26, keep: .5, m: .06, test: (x, z) => z > 1.5 || x > 1.55 || z < .05, plant: (x, z) => { fir(b, x, T, z, 1.05 + r() * .3, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Pelota purépecha (rincón de 3) =====================
  // La uarhukua manda: la cancha larga de tierra marcada con cal, los jugadores de manta blanca con sus bastones
  // curvos persiguiendo la pelota de fuego (va y viene por la cancha, se mueve); la gente mirando a los lados,
  // la casa de teja y los pinos.
  function uarhukua3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9950);
    floorBlend(g, T3, out3(nb, ['town', 'forest', 'grass', 'grass', 'forest', 'town']), 9950, 'grass');
    const busy = [];
    const A = [-.15, .3], B = [1.15, 1.45], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L, nx = -uz, nz = ux, ang = Math.atan2(uz, ux);
    strip(b, ...A, ...B, .5, '#c8a878', T + .002, .01);
    for (const s of [-1, 1]) strip(b, A[0] + nx * s * .25, A[1] + nz * s * .25, B[0] + nx * s * .25, B[1] + nz * s * .25, .015, '#fbf8f0', T + .008, .004);
    for (const t of [0, L]) strip(b, A[0] + ux * t - nx * .25, A[1] + uz * t - nz * .25, A[0] + ux * t + nx * .25, A[1] + uz * t + nz * .25, .015, '#fbf8f0', T + .008, .004);
    busyLine(busy, ...A, ...B, .35);
    // los jugadores con sus bastones
    for (let i = 0; i < 10; i++) { const t = .25 + i * .1 + (r() - .5) * .05, s = (r() - .5) * .3, x = A[0] + ux * t + nx * s, z = A[1] + uz * t + nz * s; person(b, x, z, i % 2 ? 2 : 0); bar(b, V(x, T + .04, z), V(x + ux * .05, T + .005, z + uz * .05), .003, '#6a4a30'); }
    // la gente a los lados
    for (const s of [-1, 1]) for (let t = .1; t < L; t += .12) { if (r() < .3) continue; const x = A[0] + ux * t + nx * s * .38, z = A[1] + uz * t + nz * s * .38; if (inT3(x, z, .05)) person(b, x, z, Math.floor(r() * 6)); }
    // la casa y los pinos
    casaP(b, r, 1.55, .3, -.8, T, 1.4); busy.push({ x: 1.55, z: .3, r: .2 });
    fill3(b, r, busy, { step: .26, keep: .5, m: .06, plant: (x, z) => { fir(b, x, T, z, 1.05 + r() * .3, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    // la pelota de fuego que va y viene
    const pb = new Builder(); pb.shape('oct1', V(0, .025, 0), V(.022, .022, .022), C('#f2a020')); pb.shape('oct1', V(0, .05, 0), V(.016, .03, .016), C('#f07a1a')); pb.shape('oct1', V(0, .08, 0), V(.009, .02, .009), C('#f2d060'));
    const bola = mesh(pb); g.add(bola);
    g.userData.update = t => { const f = (Math.sin(t * .6) + 1) / 2 * .8 + .1; bola.position.set(A[0] + ux * L * f + nx * Math.sin(t * 1.7) * .1, T, A[1] + uz * L * f + nz * Math.sin(t * 1.7) * .1); };
    g.userData.update(0);
    return g;
  }

  return {
    mich_acueducto7: { name: 'Acueducto de Morelia · 7', cells: FLOWER7, make: acueducto7 },
    mich_catedral7: { name: 'Catedral de Morelia · 7', cells: FLOWER7, make: catedral7 },
    mich_janitzio7: { name: 'Isla de Janitzio · 7', cells: FLOWER7, make: janitzio7 },
    mich_monarca7: { name: 'Santuario de la monarca · 7', cells: FLOWER7, make: monarca7 },
    mich_patzcuaro7: { name: 'Plaza de Pátzcuaro · 7', cells: FLOWER7, make: patzcuaro7 },
    mich_paricutin7: { name: 'Volcán Paricutín · 7', cells: FLOWER7, make: paricutin7 },
    mich_tzintzuntzan7: { name: 'Tzintzuntzan · 7', cells: FLOWER7, make: tzintzuntzan7 },
    mich_tzararacua7: { name: 'Cascada de Tzaráracua · 7', cells: FLOWER7, make: tzararacua7 },
    mich_cupatitzio7: { name: 'Barranca del Cupatitzio · 7', cells: FLOWER7, make: cupatitzio7 },
    mich_cuitzeo7: { name: 'Lago de Cuitzeo · 7', cells: FLOWER7, make: cuitzeo7 },
    mich_tlalpujahua7: { name: 'Tlalpujahua · 7', cells: FLOWER7, make: tlalpujahua7 },
    mich_zirahuen7: { name: 'Lago de Zirahuén · 7', cells: FLOWER7, make: zirahuen7 },
    mich_angahuan7: { name: 'Angahuan · 7', cells: FLOWER7, make: angahuan7 },
    mich_capula7: { name: 'Capula y sus catrinas · 7', cells: FLOWER7, make: capula7 },
    mich_santaclara7: { name: 'Santa Clara del Cobre · 7', cells: FLOWER7, make: santaclara7 },
    mich_aguacate3: { name: 'Huerta de aguacate · 3', cells: T3, make: aguacate3 },
    mich_guitarras3: { name: 'Taller de guitarras · 3', cells: T3, make: guitarras3 },
    mich_cobre3: { name: 'Taller de cobre · 3', cells: T3, make: cobre3 },
    mich_pinas3: { name: 'Piñas de barro · 3', cells: T3, make: pinas3 },
    mich_muebles3: { name: 'Muebles pintados · 3', cells: T3, make: muebles3 },
    mich_uarhukua3: { name: 'Pelota purépecha · 3', cells: T3, make: uarhukua3 },
  };
}
