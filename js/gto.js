// Un solo archivo por estado (1 dic): aquí están todas las joyas y rincones de Guanajuato, hechos a mano (joyas
// de 7, rincones de 3). El monumento manda, con espacio abierto y gente; las orillas van SUELTAS (árboles y alguna
// casita salteada, nunca un cordón de casas, para que no se marque la huella). Herramientas comunes en mano-kit.js.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, barrel, nopal, house, cow, papelPicado, streetLamp, headframe } from './decor-mx.js';
import { bar, tree } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste
const SIDE = (...t) => k => t[k];
const TOWN = SIDE('town', 'town', 'grass', 'town', 'town', 'grass');
const HILL = SIDE('grass', 'forest', 'grass', 'forest', 'grass', 'grass');
// las casas de colores de Guanajuato capital
const GTO = ['#f2c230', '#e8433a', '#2fa3d9', '#5aa860', '#f07a3a', '#e84a8a', '#9b6ab8', '#f6e0a8', '#a6c9d8', '#f4ead8'];
const CANT = '#d8a890', CANT2 = '#c8967c', CANTV = '#8fa88a'; // cantera rosa y cantera verde
const ROCA = ['#a8987e', '#9a8a72', '#b4a488', '#8c7e68'];

export function gtoPiezas(K) {
  const { T, mesh, floorBlend, person, jacaranda, parkTree, strip } = K;
  const { inF, hits, byMid, outerOf, grove, busyLine, carA, laurel, globero, humo, seg, stall, iglesia, bed, calle,
    arcos, T3, inT3, out3, fill3, rows3, gente, organo, mezquite, retablo, atrio, cerro, kiosko, fuente, banca } = manoKit(K);

  // ---------- reusables de Guanajuato ----------
  // orilla suelta: árboles y de vez en cuando una casita, con huecos (no se marca la huella)
  const orilla = (b, r, busy, test, { keep = .32, casas = .2, m = .05 } = {}) => grove(b, r, busy, { step: .3, keep, m, test, plant: (x, z) => {
    const t = r();
    if (t < casas) house(b, x, T, z, .18, .14, .12 + r() * .05, GTO[Math.floor(r() * GTO.length)], Math.atan2(-x, -z), r, r() < .4 ? 'gable' : false);
    else if (t < casas + .35) jacaranda(b, x, z, 1 + r() * .2, r);
    else if (t < casas + .6) laurel(b, x, z, 1 + r() * .2, r);
    else parkTree(b, x, z, 1 + r() * .2, r);
    busy.push({ x, z, r: .1 });
  } });
  // casa de ladera: caja de color de azotea plana con su base de piedra hasta el suelo (y = alto del piso)
  const casaLadera = (b, r, x, z, y, rot = 0, s = 1) => {
    const w = (.15 + r() * .06) * s, d = .13 * s, h = (.1 + r() * .06) * s, R = E(0, rot, 0);
    if (y > .005) b.shape('box', V(x, T - .01, z), V(w, y + .01, d), C('#a89a80'), { rot: R });
    b.shape('box', V(x, T + y, z), V(w, h, d), C(GTO[Math.floor(r() * GTO.length)]), { rot: R });
    b.shape('box', V(x, T + y + h, z), V(w + .01, .012, d + .01), C('#f4efe2'), { rot: R });
    b.shape('box', V(x + Math.sin(rot) * (d / 2 + .002), T + y + h * .4, z + Math.cos(rot) * (d / 2 + .002)), V(.03, .045, .004), C('#3a4a5a'), { rot: R });
  };
  // laurel de la India recortado en caja (los del Jardín Unión y el Jardín Allende)
  const laurelCaja = (b, x, z, s = 1) => { b.shape('trunk', V(x, T, z), V(.016 * s, .08 * s, .016 * s), C('#6e5640')); b.shape('box', V(x, T + .08 * s, z), V(.17 * s, .12 * s, .17 * s), C('#3f7a4a')); b.shape('box', V(x, T + .2 * s, z), V(.15 * s, .015, .15 * s), C('#47824f')); };
  // estatua de bronce sencilla en su pedestal
  const estatua = (b, x, z, s = 1, col = '#5f7a66', ped = CANT) => { b.shape('box', V(x, T, z), V(.16 * s, .22 * s, .16 * s), C(ped)); b.shape('box', V(x, T + .22 * s, z), V(.19 * s, .025, .19 * s), C(ped)); const y = T + .245 * s; b.shape('cone8', V(x, y, z), V(.045 * s, .14 * s, .045 * s), C(col)); b.shape('box', V(x, y + .12 * s, z), V(.06 * s, .06 * s, .04 * s), C(col)); b.shape('oct1', V(x, y + .2 * s, z), V(.022 * s, .025 * s, .022 * s), C(col)); };

  // ===================== Teatro Juárez =====================
  // El teatro manda: la fachada de columnas dóricas de cantera verde y rosa sobre la escalinata ancha con sus
  // leones de bronce, y en lo alto del pretil las nueve musas de bronce; enfrente, el Jardín Unión con sus
  // laureles recortados en caja, el kiosko, las bancas y la estudiantina; detrás, la ladera de casas de colores.
  function teatro7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9400);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9400, 'town');
    const busy = [];
    const X = .1, Z = -.85, W = 1.5, D = .8, H = .62, FZ = Z + D / 2;
    // la escalinata ancha
    for (let i = 0; i < 6; i++) b.shape('box', V(X, T, FZ + .5 - i * .08), V(W * .9 - i * .02, .03 + i * .03, .1), C(i % 2 ? '#c8bba4' : '#d4c8b0'));
    for (const s of [-1, 1]) { b.shape('box', V(X + s * W * .47, T, FZ + .3), V(.1, .16, .34), C(CANT2)); b.shape('box', V(X + s * W * .47, T + .16, FZ + .3), V(.05, .06, .12), C('#4f5a48')); b.shape('oct1', V(X + s * W * .47, T + .24, FZ + .35), V(.03, .03, .03), C('#4f5a48')); }
    // el cuerpo y el pórtico de columnas
    b.shape('box', V(X, T + .18, Z), V(W, H, D), C(CANTV));
    b.shape('box', V(X, T + .18, FZ + .01), V(W * .96, .04, .2), C(CANT));
    for (let i = 0; i < 12; i++) { const x = X - W * .44 + i * W * .88 / 11; b.shape('cyl12', V(x, T + .22, FZ + .1), V(.03, H - .1, .03), C(i % 2 ? '#e8d4c0' : '#e2ccb6')); b.shape('box', V(x, T + .1 + H, FZ + .1), V(.08, .03, .08), C(CANT)); }
    b.shape('box', V(X, T + .13 + H, FZ + .1), V(W * .96, .07, .22), C(CANT)); // entablamento
    for (let i = 0; i < 24; i++) b.shape('box', V(X - W * .46 + i * W * .92 / 23, T + .15 + H, FZ + .213), V(.02, .035, .004), C('#5a6a5a'));
    for (let i = 0; i < 5; i++) { const x = X - W * .32 + i * W * .16; b.shape('box', V(x, T + .2, FZ - .002), V(.1, .26, .006), C('#4a3428')); }
    // el pretil con las musas
    b.shape('box', V(X, T + .2 + H, FZ + .04), V(W * .96, .08, .08), C(CANT));
    for (let i = 0; i < 9; i++) { const x = X - W * .42 + i * W * .84 / 8; b.shape('box', V(x, T + .28 + H, FZ + .04), V(.05, .03, .05), C(CANT2)); b.shape('cone8', V(x, T + .31 + H, FZ + .04), V(.025, .1, .025), C('#4f5a48')); b.shape('oct1', V(x, T + .43 + H, FZ + .04), V(.016, .018, .016), C('#4f5a48')); }
    b.shape('box', V(X, T + .2 + H, Z - .08), V(W * .5, .25, D * .5), C(CANTV)); b.gable(X, T + .45 + H, Z - .08, W * .52, D * .52, .12, C('#8a8a86'), 0);
    busy.push({ x: X, z: Z, r: .05 }); busyLine(busy, X - W / 2, Z + .2, X + W / 2, Z + .2, .62);
    gente(b, r, 12, () => [X + (r() - .5) * W * .8, FZ + .25 + r() * .25, .08]);
    // el Jardín Unión: triángulo de laureles en caja, kiosko y bancas
    const JZ = 1.25;
    b.shape('box', V(0, T - .004, JZ), V(2.4, .014, 1.05), C('#e4d8c4'));
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const x = -1.05 + i * .26, z = JZ + s * .4; laurelCaja(b, x, z, 1.15); busy.push({ x, z, r: .1 }); }
    kiosko(b, 0, JZ, 1.05, '#4f7a6a'); busy.push({ x: 0, z: JZ, r: .3 });
    for (let i = 0; i < 4; i++) { banca(b, -.85 + i * .28, JZ - .2, 0); banca(b, .35 + i * .2, JZ + .2, 0); }
    for (let i = 0; i < 6; i++) person(b, -.7 + i * .06, JZ + .05 + (i % 2) * .05, i === 2 ? 0 : 6, 0);
    gente(b, r, 14, () => { const x = -1.1 + r() * 2.2, z = JZ - .3 + r() * .6; return hits(busy, x, z) ? null : [x, z]; });
    // calle entre el teatro y el jardín
    strip(b, -2.4, FZ + .78, 2.4, FZ + .78, .26, '#9a8f80', T + .003); busyLine(busy, -2.4, FZ + .78, 2.4, FZ + .78, .14);
    // la ladera de casas detrás del teatro (sin tocar la orilla)
    for (let x = -1.9; x < 2; x += .2) for (let z = -2.2; z < -1.2; z += .17) { const px = x + (r() - .5) * .04, pz = z + (r() - .5) * .04; if (!inF(px, pz, .35) || hits(busy, px, pz) || r() < .25) continue; casaLadera(b, r, px, pz, (-1.2 - pz) * .35, 0); busy.push({ x: px, z: pz, r: .08 }); }
    orilla(b, r, busy, () => true);
    g.add(mesh(b));
    return g;
  }

  // ===================== Monumento al Pípila =====================
  // El Pípila manda: la estatua gigante de piedra en la cima del cerro, con la losa a la espalda y la antorcha en
  // alto; a sus pies el mirador con la gente; el cerro cubierto de casitas de colores en escalones y callejones;
  // el funicular que sube por la ladera.
  function pipila7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9410);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9410, byMid((x, z) => Math.hypot(x, z + .4) < 1.6 ? 'grass' : 'town'));
    const busy = [];
    const HX = 0, HZ = -.4;
    const hy = cerro(b, HX, HZ, 1.75, 7, .09, ['#b8a888', '#ae9e7e', '#b4a484'], .95);
    // casitas de colores en escalones por todo el cerro (no en la orilla de la pieza)
    for (let x = -1.7; x < 1.75; x += .19) for (let z = -2.1; z < 1.3; z += .17) {
      const px = x + (r() - .5) * .04, pz = z + (r() - .5) * .04, d = Math.hypot(px - HX, (pz - HZ) / .95);
      if (d > 1.62 || d < .62 || !inF(px, pz, .3) || Math.abs(px - .55) < .12 || r() < .18) continue;
      casaLadera(b, r, px, pz, hy(px, pz) - .02, Math.atan2(px - HX, pz - HZ));
    }
    // el funicular: rieles por la ladera y su carrito
    const F0 = [.55, 1.25], F1 = [.55, HZ + .55];
    for (const s of [-1, 1]) bar(b, V(F0[0] + s * .03, T + .01, F0[1]), V(F1[0] + s * .03, T + hy(...F1) + .01, F1[1]), .006, '#5a5a5a');
    const fc = .45; b.shape('box', V(F0[0], T + hy(F0[0], F0[1] + (F1[1] - F0[1]) * fc) + .01, F0[1] + (F1[1] - F0[1]) * fc), V(.09, .07, .13), C('#e8433a'), { rot: E(.4, 0, 0) });
    // la cima: mirador y la estatua
    const Y = T + hy(HX, HZ);
    b.shape('cyl12', V(HX, Y - .01, HZ), V(.55, .02, .5), C('#e6dcc8'));
    for (let i = 0; i < 14; i++) { const a = .1 + i * .22; b.shape('box', V(HX + Math.cos(a) * .53, Y, HZ + Math.sin(a) * .48), V(.012, .07, .012), C(CANT2)); }
    b.shape('box', V(HX, Y, HZ - .15), V(.3, .22, .3), C('#a89e8e')); b.shape('box', V(HX, Y + .22, HZ - .15), V(.34, .03, .34), C('#9a9080'));
    const SY = Y + .25, ST = '#8e877c', ST2 = '#7e776c', SZ = HZ - .15;
    for (const s of [-1, 1]) b.shape('box', V(HX + s * .05, SY, SZ), V(.07, .26, .09), C(ST2));
    b.shape('frustum4', V(HX, SY + .22, SZ), V(.24, .3, .14), C(ST));
    b.shape('box', V(HX, SY + .52, SZ), V(.2, .09, .12), C(ST));
    b.shape('box', V(HX, SY + .61, SZ), V(.1, .12, .1), C(ST));
    b.shape('box', V(HX, SY + .3, SZ - .09), V(.3, .38, .04), C('#9a9284'), { rot: E(-.15, 0, 0) }); // la losa
    b.shape('box', V(HX + .1, SY + .55, SZ), V(.06, .32, .06), C(ST2), { rot: E(0, 0, -.15) }); // brazo arriba
    b.shape('cone8', V(HX + .13, SY + .86, SZ), V(.03, .07, .03), C(ST2)); for (let i = 0; i < 3; i++) b.shape('oct1', V(HX + .13, SY + .94 + i * .03, SZ), V(.03 - i * .007, .025, .03 - i * .007), C(['#f07a3a', '#f2c230', '#fbe8a0'][i]));
    b.shape('box', V(HX - .11, SY + .32, SZ + .03), V(.06, .22, .06), C(ST2), { rot: E(.2, 0, .15) });
    busy.push({ x: HX, z: HZ, r: .55 });
    for (let i = 0; i < 12; i++) { const a = .3 + i * .22; person(b, HX + Math.cos(a) * .42, HZ + Math.sin(a) * .38, i, Y - T); }
    orilla(b, r, busy, (x, z) => Math.hypot(x - HX, (z - HZ) / .95) > 1.7, { keep: .35, casas: .1 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Callejón del Beso =====================
  // El callejón manda: dos hileras de casas altas de tres pisos, de colores, apretadas a los lados de un callejón
  // angostísimo de escalones que sube hacia atrás; en medio, los dos balcones que casi se tocan con la pareja
  // besándose; abajo, la fila de gente esperando su foto; macetas y faroles; afuera, la plazuela y los árboles.
  function beso7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9420);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9420, 'town');
    const busy = [];
    const GAP = .16, Z0 = 1.2, Z1 = -1.7;
    // el callejón de escalones
    const ys = z => Math.max(0, (Z0 - z) * .14);
    for (let z = Z0; z > Z1; z -= .12) b.shape('box', V(0, T - .01, z - .06), V(GAP, ys(z) + .01, .12), C(Math.round(z * 8) % 2 ? '#b8ab94' : '#c4b8a0'));
    // las dos hileras de casas altas
    for (const s of [-1, 1]) {
      for (let z = Z0 - .05; z > Z1; z -= .3) {
        const w = .5, d = .28, y = ys(z), h = .5 + r() * .12, x = s * (GAP / 2 + w / 2), col = GTO[Math.floor(r() * GTO.length)];
        if (y > .005) b.shape('box', V(x, T - .01, z - .15), V(w, y + .01, d + .02), C('#a89a80'));
        b.shape('box', V(x, T + y, z - .15), V(w, h, d), C(col));
        b.shape('box', V(x, T + y + h, z - .15), V(w + .01, .015, d + .01), C('#f4efe2'));
        for (let f = 0; f < 3; f++) { const fy = T + y + .06 + f * h * .3; b.shape('box', V(x - s * w / 2 - s * .002, fy, z - .15), V(.004, .08, .06), C('#3a4a5a')); if (f) { b.shape('box', V(x - s * w / 2 - s * .02, fy - .01, z - .15), V(.04, .01, .1), C('#5a4a3a')); b.shape('oct1', V(x - s * w / 2 - s * .03, fy, z - .12), V(.015, .012, .015), C(['#e84a8a', '#e8433a', '#f2c230'][f])); } }
        busy.push({ x, z: z - .15, r: .25 });
      }
    }
    // los balcones que casi se tocan, con la pareja
    const bz = -.35, by = T + ys(bz) + .32;
    for (const s of [-1, 1]) { b.shape('box', V(s * (GAP / 2 - .02), by, bz), V(.07, .012, .14), C('#6a4a34')); bar(b, V(s * .015, by + .06, bz - .07), V(s * .015, by + .06, bz + .07), .004, '#2a2a2a'); person(b, s * .035, bz, s > 0 ? 0 : 3, by - T + .012); }
    b.shape('oct1', V(0, by + .14, bz), V(.012, .012, .012), C('#e84a8a'));
    // la fila de abajo y los faroles
    for (let i = 0; i < 10; i++) person(b, (i % 2 ? .03 : -.03), Z0 + .1 + i * .09, i);
    for (const z of [.7, -.1, -.9]) b.shape('box', V(GAP / 2 - .01, T + ys(z) + .3, z), V(.03, .05, .03), C('#f2e6a0'));
    // la plazuela de enfrente con su fuente
    b.shape('cyl12', V(0, T - .004, 1.75), V(.95, .015, .55), C('#e4d8c4'));
    fuente(b, -.55, 1.8, .9, CANT, CANT2); busy.push({ x: -.55, z: 1.8, r: .25 }, { x: 0, z: 1.6, r: .35 });
    gente(b, r, 10, () => { const x = -.8 + r() * 1.6, z = 1.45 + r() * .55; return hits(busy, x, z) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.abs(x) > .75 || z > 2.1, { keep: .38, casas: .15 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Basílica de Guanajuato =====================
  // La basílica manda: el templo amarillo con molduras rojas, sus dos torres y la cúpula, sobre su atrio elevado;
  // enfrente, la Plaza de la Paz con el monumento a la Paz, los laureles, bancas y faroles, mucha gente; a los
  // lados unas casonas de cantera, sueltas.
  function basilica7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9430);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9430, 'town');
    const busy = [];
    const MX = 0, MZ = -.9;
    b.shape('box', V(MX, T, MZ + .2), V(1.0, .1, 1.5), C(CANT2));
    for (let i = 0; i < 4; i++) b.shape('box', V(MX, T, MZ + .98 + i * .07), V(.5, .1 - i * .025, .07), C('#d4c8b0'));
    const door = iglesia(b, MX, MZ, { w: .62, l: 1.15, h: .5, th: 1.1, tw: .2, towers: 2, y: T + .1, col: '#f2c84a', front: '#eebc3a', trim: '#c8432e', dome: '#c8432e', roof: '#e8d090', r });
    busy.push({ x: MX, z: MZ, r: .8 });
    // la Plaza de la Paz
    const PZ = .85;
    b.shape('box', V(0, T - .004, PZ), V(2.4, .014, 1.3), C('#e8dfcc'));
    estatua(b, 0, PZ, 1.5, '#5f7a66', CANT); busy.push({ x: 0, z: PZ, r: .25 });
    for (const [x, z] of [[-.75, PZ - .3], [.75, PZ - .3], [-.75, PZ + .35], [.75, PZ + .35]]) { bed(b, x, z, .4, .26); laurel(b, x, z, 1.25, r); banca(b, x, z + .2, 0); busy.push({ x, z, r: .24 }); }
    for (const x of [-1.1, -.4, .4, 1.1]) streetLamp(b, x, T, PZ - .6);
    globero(b, r, .35, PZ + .1);
    gente(b, r, 24, () => { const x = -1.1 + r() * 2.2, z = PZ - .65 + r() * 1.3; return hits(busy, x, z) ? null : [x, z]; });
    gente(b, r, 6, () => [door[0] + (r() - .5) * .4, door[1] + .05 + r() * .1, .1]);
    orilla(b, r, busy, (x, z) => Math.abs(x) > 1.25 || z > 1.55 || z < -1.75, { casas: .25 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Universidad de Guanajuato =====================
  // La escalinata manda: los escalones blancos enormes que suben de la calle hasta el edificio blanco de la
  // universidad, con su cuerpo central alto, sus torrecitas almenadas y los ventanales; los estudiantes sentados en
  // los escalones; abajo la calle con gente; atrás asoma la ladera de casas.
  function universidad7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9440);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9440, 'town');
    const busy = [];
    const X = 0, ZB = 1.2, N = 14, DZ = .1, DY = .045, WS = .9;
    // la escalinata
    for (let i = 0; i < N; i++) b.shape('box', V(X, T - .01, ZB - i * DZ - DZ / 2), V(WS, (i + 1) * DY + .01, DZ + .002), C(i % 2 ? '#f4f0e8' : '#ebe6dc'));
    for (const s of [-1, 1]) b.shape('box', V(X + s * (WS / 2 + .04), T - .01, ZB - N * DZ / 2), V(.08, N * DY * .6, N * DZ), C('#e0dad0'), { rot: E(-.4, 0, 0) });
    const YT = N * DY, ZT = ZB - N * DZ;
    for (let i = 0; i < 18; i++) { const k = Math.floor(r() * N); person(b, X + (r() - .5) * WS * .85, ZB - k * DZ - DZ / 2, i, (k + 1) * DY); }
    // el edificio blanco
    const BZ = ZT - .45;
    b.shape('box', V(X, T - .01, BZ + .2), V(2.2, YT + .01, .9), C('#e0dad0'));
    const Y0 = T + YT;
    b.shape('box', V(X, Y0, BZ), V(1.2, .55, .5), C('#f6f4ee'));
    b.shape('box', V(X, Y0 + .55, BZ), V(.5, .3, .45), C('#f6f4ee'));
    for (let i = 0; i < 7; i++) b.shape('box', V(X - .21 + i * .07, Y0 + .85, BZ + .2), V(.035, .05, .03), C('#f6f4ee'));
    for (const s of [-1, 1]) { b.shape('box', V(X + s * .7, Y0, BZ + .05), V(.26, .75, .26), C('#f2efe6')); for (let i = 0; i < 4; i++) b.shape('box', V(X + s * .7 - .09 + i * .06, Y0 + .75, BZ + .17), V(.035, .05, .03), C('#f2efe6')); }
    for (let f = 0; f < 3; f++) for (let i = 0; i < 6; i++) b.shape('box', V(X - .45 + i * .18, Y0 + .08 + f * .16, BZ + .252), V(.07, .1, .004), C('#4a5a6a'));
    b.shape('box', V(X, Y0, BZ + .252), V(.18, .2, .006), C('#5a3a2a')); b.shape('cyl12', V(X, Y0 + .2, BZ + .253), V(.09, .006, .09), C('#5a3a2a'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('cyl12', V(X, Y0 + .7, BZ + .23), V(.07, .008, .07), C('#c8a860'), { rot: E(Math.PI / 2, 0, 0) });
    busy.push({ x: X, z: BZ, r: .8 }, { x: X, z: ZB - N * DZ / 2, r: .55 });
    // la calle de abajo
    strip(b, -2.4, ZB + .25, 2.4, ZB + .25, .28, '#9a8f80', T + .003); busyLine(busy, -2.4, ZB + .25, 2.4, ZB + .25, .15);
    gente(b, r, 12, () => [-1.3 + r() * 2.6, ZB + .12 + r() * .25]);
    carA(b, 1.1, ZB + .3, 0, '#2fa3d9');
    // la ladera de casas detrás (lejos de la orilla)
    for (let x = -1.8; x < 1.9; x += .2) for (let z = -2.2; z < -1.35; z += .17) { const px = x + (r() - .5) * .04, pz = z; if (!inF(px, pz, .35) || hits(busy, px, pz) || r() < .3) continue; casaLadera(b, r, px, pz, (-1.3 - pz) * .4 + .1, 0); busy.push({ x: px, z: pz, r: .08 }); }
    orilla(b, r, busy, () => true);
    g.add(mesh(b));
    return g;
  }

  // ===================== Alhóndiga de Granaditas =====================
  // La Alhóndiga manda: el gran edificio cuadrado de cantera, con el piso de abajo ciego salvo el portón en arco,
  // el de arriba con sus ventanas y balcones, la cornisa, y los ganchos de hierro en las esquinas; por dentro
  // asoma el patio de arcos; enfrente, la escalinata y la explanada con gente; árboles sueltos alrededor.
  function alhondiga7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9450);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9450, 'town');
    const busy = [];
    const X = 0, Z = -.55, S = 1.5, H1 = .36, H2 = .32, CA = '#d8b89a', CA2 = '#c8a688';
    // los cuatro cuerpos alrededor del patio
    const half = S / 2, th = .36;
    for (const [x, z, w, d] of [[X, Z + half - th / 2, S, th], [X, Z - half + th / 2, S, th], [X - half + th / 2, Z, th, S - th * 2], [X + half - th / 2, Z, th, S - th * 2]]) { b.shape('box', V(x, T, z), V(w, H1 + H2, d), C(CA)); b.shape('box', V(x, T + H1 + H2, z), V(w + .02, .04, d + .02), C(CA2)); }
    b.shape('box', V(X, T, Z), V(S - th * 2, .02, S - th * 2), C('#e2d6c2'));
    for (const s of [-1, 1]) { arcos(b, X - half + th, Z + s * (half - th - .01), X + half - th, Z + s * (half - th - .01), 4, .3, CA, true); }
    // la fachada: piso ciego, portón y ventanas con balcón arriba
    const FZ = Z + half;
    b.shape('box', V(X, T, FZ + .003), V(.24, .26, .006), C('#4a3428')); b.shape('cyl12', V(X, T + .26, FZ + .003), V(.12, .006, .12), C('#4a3428'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(X, T + H1 - .02, FZ + .01), V(S + .02, .03, .03), C(CA2));
    for (let i = 0; i < 7; i++) { const x = X - half + .14 + i * (S - .28) / 6; b.shape('box', V(x, T + H1 + .05, FZ + .003), V(.08, .16, .006), C('#4a5a6a')); b.shape('box', V(x, T + H1 + .03, FZ + .03), V(.12, .01, .05), C(CA2)); bar(b, V(x - .06, T + H1 + .08, FZ + .055), V(x + .06, T + H1 + .08, FZ + .055), .003, '#2a2a2a'); }
    for (let i = 0; i < 7; i++) { const zz = Z - half + .14 + i * (S - .28) / 6; b.shape('box', V(X + half + .003, T + H1 + .05, zz), V(.006, .16, .08), C('#4a5a6a')); }
    // los ganchos en las esquinas
    for (const [sx, sz] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { const x = X + sx * (half + .01), z = Z + sz * (half + .01); b.shape('box', V(x, T + H1 + H2 - .1, z), V(.015, .015, .06), C('#2a2a2a'), { rot: E(0, Math.atan2(sx, sz), 0) }); b.shape('box', V(x + sx * .025, T + H1 + H2 - .14, z + sz * .025), V(.01, .05, .01), C('#2a2a2a')); }
    busy.push({ x: X, z: Z, r: .05 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) busy.push({ x: X + sx * .4, z: Z + sz * .4, r: .5 });
    // la escalinata y la explanada
    for (let i = 0; i < 4; i++) b.shape('box', V(X, T, FZ + .12 + i * .08), V(1.2 - i * .1, .08 - i * .02, .09), C('#d4c8b0'));
    const EZ = 1.35;
    b.shape('box', V(0, T - .004, EZ), V(2.6, .014, 1.0), C('#e8dfcc'));
    for (const x of [-1.0, -.35, .35, 1.0]) streetLamp(b, x, T, FZ + .5);
    gente(b, r, 22, () => { const x = -1.2 + r() * 2.4, z = FZ + .5 + r() * 1.15; return hits(busy, x, z) ? null : [x, z]; });
    for (let i = 0; i < 8; i++) person(b, -.35 + i * .1, FZ + .26, i, .04);
    orilla(b, r, busy, (x, z) => Math.abs(x) > 1.2 || z < -1.45 || z > 1.9);
    g.add(mesh(b));
    return g;
  }

  // ===================== Mercado Hidalgo =====================
  // El mercado manda: la nave larga de hierro verde y vidrio con su techo a dos aguas y los ventanales en arco, y
  // al frente la torre del reloj de cantera con su cupulita; afuera, los puestos de dulces, frutas y artesanías
  // con lonas de colores y la gente cargando bolsas; la calle con un camión.
  function mercado7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9460);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9460, 'town');
    const busy = [];
    const X = 0, Z = -.55, W = 1.0, L = 2.4, H = .42, IRON = '#4f7a6a';
    // la nave
    b.shape('box', V(X, T, Z), V(W, H, L), C('#e8e0cc'));
    b.gable(X, T + H, Z, W + .06, L + .04, .28, C('#9aa8a0'), Math.PI / 2);
    b.shape('box', V(X, T + H + .14, Z), V(.3, .16, L * .9), C('#cfe2e4')); b.gable(X, T + H + .3, Z, .34, L * .9, .08, C('#9aa8a0'), Math.PI / 2);
    for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const z = Z - L / 2 + .15 + i * (L - .3) / 7; b.shape('box', V(X + s * (W / 2 + .003), T + .1, z), V(.006, .24, .16), C('#cfe2e4')); b.shape('cyl12', V(X + s * (W / 2 + .003), T + .34, z), V(.08, .006, .08), C('#cfe2e4'), { rot: E(0, 0, Math.PI / 2) }); b.shape('box', V(X + s * (W / 2 + .006), T, z + .12), V(.02, H + .02, .02), C(IRON)); }
    // la torre del reloj al frente
    const TZ = Z + L / 2 + .1;
    b.shape('box', V(X, T, TZ), V(.34, 1.05, .3), C(CANT)); b.shape('box', V(X, T + 1.05, TZ), V(.38, .04, .34), C(CANT2));
    b.shape('box', V(X, T, TZ + .152), V(.14, .26, .006), C('#4a3428')); b.shape('cyl12', V(X, T + .26, TZ + .152), V(.07, .006, .07), C('#4a3428'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('cyl12', V(X, T + .85, TZ + .155), V(.09, .008, .09), C('#fbfaf4'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(X, T + .85, TZ + .162), V(.005, .07, .004), C('#1a1a1a')); b.shape('box', V(X + .02, T + .85, TZ + .162), V(.045, .005, .004), C('#1a1a1a'));
    for (const [ox, oz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(X + ox * .13, T + 1.09, TZ + oz * .11), V(.04, .16, .04), C(CANT));
    b.shape('box', V(X, T + 1.25, TZ), V(.32, .03, .28), C(CANT2)); b.shape('ico1', V(X, T + 1.34, TZ), V(.12, .1, .12), C(IRON)); b.shape('box', V(X, T + 1.42, TZ), V(.01, .1, .01), C('#2a2a2a'));
    busy.push({ x: X, z: Z, r: .05 }); busyLine(busy, X, Z - L / 2, X, TZ, .62);
    // los puestos de afuera
    const LONA = ['#e84a8a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#e8433a'];
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = X + s * .85, z = Z - 1.05 + i * .38; if (!inF(x, z, .1)) continue; stall(b, x, z, Math.PI / 2, LONA[(i + (s > 0 ? 3 : 0)) % 6]); for (let k = 0; k < 4; k++) b.shape('oct1', V(x - .03 + (k % 2) * .05, T + .058, z - .02 + Math.floor(k / 2) * .04), V(.016, .012, .016), C(['#f07a3a', '#e8433a', '#f2c230', '#5aa860'][k])); person(b, x + s * .1, z, i); busy.push({ x, z, r: .1 }); }
    gente(b, r, 22, () => { const x = X + (r() < .5 ? -1 : 1) * (.6 + r() * .4), z = Z - 1.2 + r() * 2.7; return hits(busy, x, z) || !inF(x, z, .05) ? null : [x, z]; });
    // la calle de enfrente
    strip(b, -2.4, TZ + .45, 2.4, TZ + .45, .28, '#9a8f80', T + .003); busyLine(busy, -2.4, TZ + .45, 2.4, TZ + .45, .15);
    b.shape('box', V(-.9, T + .004, TZ + .45), V(.36, .14, .12), C('#3b6e8f')); b.shape('box', V(-.9, T + .1, TZ + .45), V(.34, .03, .125), C('#cfe0ea'));
    gente(b, r, 10, () => [-1.4 + r() * 2.8, TZ + .2 + r() * .1]);
    orilla(b, r, busy, (x, z) => Math.abs(x) > 1.15 || z > TZ + .65);
    g.add(mesh(b));
    return g;
  }

  // ===================== Túneles de Guanajuato =====================
  // Los túneles mandan: el cerro de roca con sus bocas en arco de piedra, de donde entran y salen los coches por
  // la calle subterránea que se ve abierta (bóveda de piedra con sus faroles); encima del cerro, la ciudad: un
  // callejón con casitas de colores, una placita y gente asomada al barandal.
  function tuneles7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9470);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9470, 'town');
    const busy = [];
    const HZ = -.5, HH = .55, PIEDRA = ['#b8a890', '#a8987e', '#c0b098'];
    // el cerro de roca: bloques hasta el alto HH, con la calle de arriba
    for (let x = -2.4; x < 2.5; x += .24) for (let z = -2.4; z < .45; z += .24) {
      const px = x + (r() - .5) * .03, pz = z + (r() - .5) * .03; if (!inF(px, pz, .25)) continue;
      const h = HH - Math.max(0, -1.5 - pz) * .2;
      b.shape('box', V(px, T - .02, pz), V(.25, h, .25), C(ROCA[Math.floor(r() * 4)]));
    }
    const top = T - .02 + HH;
    // las bocas de los túneles en la pared de enfrente, con su arco de sillares
    const FZ = .45;
    for (const bx of [-.75, .75]) {
      b.shape('box', V(bx, T, FZ + .02), V(.48, HH * .9, .05), C(PIEDRA[0]));
      b.shape('box', V(bx, T, FZ + .045), V(.3, .24, .01), C('#1e1a16')); b.shape('cyl12', V(bx, T + .24, FZ + .045), V(.15, .01, .15), C('#1e1a16'), { rot: E(Math.PI / 2, 0, 0) });
      for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; b.shape('box', V(bx + Math.cos(a) * .17, T + .24 + Math.sin(a) * .17, FZ + .05), V(.05, .04, .015), C(PIEDRA[i % 3]), { rot: E(0, 0, a - Math.PI / 2) }); }
      for (let k = 0; k < 2; k++) carA(b, bx + (k ? .06 : -.06), FZ + .25 + k * .35, Math.PI / 2, ['#c8352e', '#f2c230'][k]);
      busy.push({ x: bx, z: FZ + .3, r: .28 });
    }
    // la calle subterránea abierta en medio: bóveda de piedra vista de lado, con faroles
    b.shape('box', V(0, T - .01, FZ - .05), V(.5, .015, .6), C('#5a5048'));
    for (let i = 0; i < 6; i++) { const a = i / 5 * Math.PI; b.shape('box', V(Math.cos(a) * .25, T + .02 + Math.sin(a) * .26, FZ - .05), V(.06, .05, .6), C(PIEDRA[i % 3]), { rot: E(0, 0, a - Math.PI / 2) }); }
    for (const z of [FZ - .25, FZ + .15]) b.shape('box', V(0, T + .22, z), V(.03, .04, .03), C('#f2e6a0'));
    carA(b, 0, FZ - .05, Math.PI / 2, '#fbf6ec');
    strip(b, -2.4, FZ + .55, 2.4, FZ + .55, .3, '#8f8a80', T + .003); busyLine(busy, -2.4, FZ + .55, 2.4, FZ + .55, .2);
    for (let i = 0; i < 3; i++) carA(b, -1.6 + i * 1.3, FZ + .6, 0, ['#3b6e8f', '#e9e3d6', '#f07a3a'][i]);
    // arriba: barandal, callejón con casitas y la placita
    bar(b, V(-1.6, top + .08, FZ - .05), V(1.6, top + .08, FZ - .05), .005, '#2a2a2a');
    for (let i = 0; i < 10; i++) person(b, -1.2 + i * .25, FZ - .12, i, HH - .02);
    strip(b, -1.8, -.2, 1.8, -.4, .18, '#c8bca8', top + .002);
    for (let x = -1.7; x < 1.8; x += .22) for (const s of [-1, 1]) { const z = -.3 - x * .055 + s * .22; if (!inF(x, z, .35) || r() < .2) continue; casaLadera(b, r, x, z, HH - .02, s < 0 ? 0 : Math.PI); }
    b.shape('cyl12', V(.2, top, -1.2), V(.42, .012, .32), C('#e4d8c4')); laurel(b, .2, -1.2, 1, r);
    for (let i = 0; i < 6; i++) person(b, -.05 + i * .1, -1.0 - (i % 2) * .1, i, HH - .02);
    for (let i = 0; i < 6; i++) { const x = -1.4 + r() * 2.8, z = -1.9 + r() * .5; if (inF(x, z, .35)) tree(b, x, top, z, 1.7, r); }
    orilla(b, r, busy, (x, z) => z > FZ + .75, { keep: .4 });
    g.add(mesh(b));
    return g;
  }

  // ===================== La Valenciana =====================
  // El templo manda: San Cayetano de cantera rosa con su fachada labrada como retablo, su única torre y la cúpula,
  // en su atrio con barda; al lado, el tiro de la mina: el brocal octagonal de piedra y el castillete con su rueda;
  // gente en el atrio, vagonetas y el monte de huizaches y encinos alrededor.
  function valenciana7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9480);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => HILL(k)), 9480, byMid((x, z) => Math.abs(x) < 1.4 && z > -1.8 ? 'grass' : 'forest'));
    const busy = [];
    const MX = -.4, MZ = -.85, W = .6, L = 1.15, H = .5;
    iglesia(b, MX, MZ, { w: W, l: L, h: H, th: 1.12, tw: .2, towers: 1, col: '#dcae98', front: '#d29a84', trim: '#ecc4b0', dome: '#dcae98', roof: '#e2c8b8', r });
    retablo(b, r, MX, MZ, { w: W, l: L, h: H, relief: '#e8bca8', leaf: '#c08a74', accent: '#f0d2c0', saint: '#f4e2d8' });
    busy.push({ x: MX, z: MZ, r: .75 });
    atrio(b, busy, MX - .85, -.2, MX + .85, 1.15, '#e2c4b0');
    b.shape('box', V(MX, T - .004, .48), V(1.65, .012, 1.3), C('#e8dcc8'));
    gente(b, r, 14, () => { const x = MX - .7 + r() * 1.4, z = -.1 + r() * 1.15; return hits(busy, x, z) ? null : [x, z]; });
    // el tiro de la mina
    const mx = 1.2, mz = -.45;
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; b.shape('box', V(mx + Math.cos(a) * .3, T, mz + Math.sin(a) * .3), V(.24, .32, .08), C(ROCA[i % 4]), { rot: E(0, -a + Math.PI / 2, 0) }); }
    b.shape('cyl12', V(mx, T + .005, mz), V(.26, .01, .26), C('#1e1a16'));
    headframe(b, mx, T + .3, mz, 2.0, 0);
    for (let i = 0; i < 3; i++) { b.shape('box', V(mx - .2 + i * .2, T, mz + .55), V(.12, .07, .08), C('#6a5a4a')); b.shape('box', V(mx - .2 + i * .2, T + .07, mz + .55), V(.1, .025, .07), C('#9a8a72')); }
    strip(b, mx - .5, mz + .55, mx + .5, mz + .55, .06, '#6a6a6a', T + .002);
    person(b, mx - .3, mz + .7, 2); person(b, mx + .25, mz + .72, 4);
    busy.push({ x: mx, z: mz, r: .5 }, { x: mx, z: mz + .6, r: .3 });
    grove(b, r, busy, { step: .24, keep: .45, test: (x, z) => !(x > MX - .95 && x < MX + .95 && z > -.25 && z < 1.25), plant: (x, z) => { const t = r(); if (t < .45) mezquite(b, r, x, z, 1.4); else if (t < .75) tree(b, x, T, z, 1.7 + r() * .4, r, '#6f8a48'); else agave(b, x, T, z, 1.5, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Parroquia de San Miguel =====================
  // La parroquia manda: la fachada neogótica de cantera rosa con su aguja central altísima rodeada de pináculos
  // y las torrecitas a los lados; enfrente, el Jardín Allende con los laureles recortados en caja, el kiosko y las
  // mojigangas gigantes bailando entre la gente; casonas sueltas.
  function sanmiguel7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9490);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9490, 'town');
    const busy = [];
    const X = 0, Z = -1.0, W = .7, L = 1.1, H = .5, ROSA = '#e2a08a', ROSA2 = '#cf8c76', ROSA3 = '#eab4a0';
    // la nave y la cúpula detrás
    b.shape('box', V(X, T, Z - .1), V(W, H, L), C(ROSA));
    b.shape('cyl12', V(X, T + H, Z - .4), V(.18, .16, .18), C(ROSA)); b.shape('ico2', V(X, T + H + .2, Z - .4), V(.18, .2, .18), C('#e8c070'));
    // la fachada: cuerpo bajo con tres portadas ojivales y pináculos
    const FZ = Z + L / 2 - .1;
    b.shape('box', V(X, T, FZ), V(W + .1, H * 1.1, .12), C(ROSA2));
    for (const s of [-1, 0, 1]) { b.shape('box', V(X + s * .24, T, FZ + .065), V(.1, .2, .006), C('#4a3428')); b.shape('cone4', V(X + s * .24, T + .2, FZ + .065), V(.05, .08, .004), C('#4a3428'), { rot: E(0, Math.PI / 4, 0) }); }
    // la torre central: cuerpos que se adelgazan, cada uno con su corona de pináculos, y la aguja
    let y = T + H * 1.1, w = .42;
    for (let k = 0; k < 4; k++) {
      const hh = [.32, .26, .22, .18][k];
      b.shape('box', V(X, y, FZ - .04), V(w, hh, w * .8), C(k % 2 ? ROSA : ROSA3));
      for (const [ox, oz] of [[0, 1], [1, 0], [-1, 0]]) b.shape('box', V(X + ox * w / 2, y + hh * .2, FZ - .04 + oz * w * .4), V(oz ? w * .25 : .006, hh * .55, ox ? w * .2 : .006), C('#5a4030'));
      for (const [ox, oz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cone4', V(X + ox * w * .5, y + hh, FZ - .04 + oz * w * .4), V(.03, .12 - k * .015, .03), C(ROSA2));
      y += hh; w *= .78;
    }
    b.shape('cone4', V(X, y, FZ - .04), V(w * .9, .42, w * .8), C(ROSA2), { rot: E(0, Math.PI / 4, 0) });
    b.shape('box', V(X, y + .42, FZ - .04), V(.008, .07, .008), C('#3a2a1e')); b.shape('box', V(X, y + .46, FZ - .04), V(.04, .008, .008), C('#3a2a1e'));
    // las torrecitas de los lados con pináculos
    for (const s of [-1, 1]) { b.shape('box', V(X + s * (W / 2 + .02), T, FZ - .02), V(.16, H * 1.6, .16), C(ROSA3)); b.shape('cone4', V(X + s * (W / 2 + .02), T + H * 1.6, FZ - .02), V(.1, .28, .1), C(ROSA2), { rot: E(0, Math.PI / 4, 0) }); for (const o of [-1, 1]) b.shape('cone4', V(X + s * (W / 2 + .02) + o * .07, T + H * 1.6, FZ + .05), V(.02, .1, .02), C(ROSA2)); }
    busy.push({ x: X, z: Z, r: .7 });
    // el Jardín Allende
    const JZ = .85;
    b.shape('box', V(0, T - .004, JZ), V(2.3, .014, 1.45), C('#e4d8c4'));
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) for (const t of [-1, 1]) { const x = s * (.35 + i * .14), z = JZ + t * .42; if (Math.abs(x) > 1.05) continue; laurelCaja(b, x, z, 1.2); busy.push({ x, z, r: .1 }); }
    kiosko(b, 0, JZ, 1.0, '#7a6a5a'); busy.push({ x: 0, z: JZ, r: .3 });
    // las mojigangas: muñecos gigantes de cartón bailando
    for (const [x, z, c] of [[-.65, JZ + .05, '#e84a8a'], [.6, JZ - .05, '#2fa3d9'], [.15, JZ + .65, '#f2c230']]) { b.shape('cone8', V(x, T, z), V(.08, .34, .08), C(c)); b.shape('box', V(x, T + .3, z), V(.18, .025, .04), C(c), { rot: E(0, 0, .3) }); b.shape('oct1', V(x, T + .4, z), V(.06, .07, .06), C('#f2d2b8')); b.shape('oct1', V(x, T + .45, z - .01), V(.065, .045, .06), C('#2a1a12')); busy.push({ x, z, r: .12 }); }
    papelPicado(b, -1.1, JZ - .7, 1.1, JZ - .7, T + .4);
    gente(b, r, 26, () => { const x = -1.1 + r() * 2.2, z = JZ - .7 + r() * 1.4; return hits(busy, x, z) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.abs(x) > 1.2 || z > 1.6 || z < -1.7, { casas: .3 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Dolores Hidalgo =====================
  // La parroquia manda: el templo barroco de cantera con sus dos torres y la fachada labrada, sobre su atrio con
  // escalinata, y la campana de la Independencia al centro de la fachada; enfrente, el jardín con la estatua de
  // Hidalgo, los carritos de nieves de colores y la gente con su cono.
  function dolores7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9500);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9500, 'town');
    const busy = [];
    const MX = 0, MZ = -1.0, W = .62, L = 1.1, H = .5;
    b.shape('box', V(MX, T, MZ + .25), V(1.3, .08, 1.6), C(CANT2));
    for (let i = 0; i < 3; i++) b.shape('box', V(MX, T, MZ + 1.08 + i * .07), V(.7, .08 - i * .025, .07), C('#d4c8b0'));
    iglesia(b, MX, MZ, { w: W, l: L, h: H, y: T + .08, th: 1.12, tw: .2, towers: 2, col: '#e0bca0', front: '#d8ac90', trim: '#ecd0b8', dome: '#e8c070', roof: '#e8d4c0', r });
    retablo(b, r, MX, MZ, { w: W, l: L, h: H, y: T + .08, relief: '#ecc8b0', leaf: '#b08a70', accent: '#f2dcc8' });
    const by = T + .08 + H * 1.38; b.shape('cone8', V(MX, by, MZ + L / 2 + .04), V(.06, .09, .06), C('#a07838')); b.shape('box', V(MX, by + .09, MZ + L / 2 + .04), V(.012, .04, .012), C('#3a2a1e'));
    busy.push({ x: MX, z: MZ, r: .85 });
    // el jardín con Hidalgo y las nieves
    const JZ = .85;
    b.shape('box', V(0, T - .004, JZ), V(2.3, .014, 1.4), C('#e8dfcc'));
    estatua(b, 0, JZ - .1, 1.6, '#4f6a58', CANT); bar(b, V(.05, T + .55, JZ - .1), V(.13, T + .62, JZ - .1), .008, '#4f6a58'); busy.push({ x: 0, z: JZ - .1, r: .25 });
    for (const [x, z] of [[-.85, JZ - .35], [.85, JZ - .35], [-.85, JZ + .4], [.85, JZ + .4]]) { bed(b, x, z, .4, .28); laurel(b, x, z, 1.25, r); busy.push({ x, z, r: .24 }); }
    const NIEVE = ['#f4a6c0', '#a6d8f0', '#f6e08a', '#b8e0a8', '#f0b890'];
    for (let i = 0; i < 5; i++) { const x = -.7 + i * .35, z = JZ + .55; b.shape('box', V(x, T + .02, z), V(.12, .08, .07), C('#fbf6ec')); for (const s of [-1, 1]) b.shape('cyl12', V(x + s * .045, T + .02, z), V(.02, .006, .02), C('#2a2a2a'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(x, T + .1, z), V(.006, .12, .006), C('#8a8a8a')); b.shape('cone8', V(x, T + .2, z), V(.1, .04, .1), C(NIEVE[i])); person(b, x, z + .1, i); busy.push({ x, z, r: .1 }); }
    gente(b, r, 24, () => { const x = -1.1 + r() * 2.2, z = JZ - .7 + r() * 1.4; return hits(busy, x, z) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.abs(x) > 1.2 || z > 1.6 || z < -1.85, { casas: .25 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Arco de la Calzada =====================
  // El arco manda: el arco triunfal amarillo de León con su gran vano de medio punto, las columnas, la cornisa y
  // el león de bronce arriba; detrás arranca la Calzada de los Héroes, el paseo ancho entre hileras de árboles
  // con sus fuentes; la gente pasea; la avenida con coches cruza por delante.
  function arco7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9510);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9510, 'town');
    const busy = [];
    const X = 0, Z = .55, AM = '#f0c050', AM2 = '#e0a838', BL = '#fbf2dc';
    // el arco
    for (const s of [-1, 1]) {
      b.shape('box', V(X + s * .4, T, Z), V(.34, .82, .3), C(AM));
      for (const o of [-1, 1]) b.shape('cyl12', V(X + s * .4 + o * .12, T, Z + .16), V(.03, .72, .03), C(BL));
      b.shape('box', V(X + s * .4, T + .2, Z + .155), V(.08, .16, .006), C('#5a4030'));
      b.shape('box', V(X + s * .4, T, Z), V(.38, .06, .34), C(AM2));
    }
    b.shape('box', V(X, T + .58, Z), V(.48, .24, .3), C(AM));
    b.shape('cyl12', V(X, T + .58, Z), V(.23, .3, .23), C(AM), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(X, T + .37, Z), V(.46, .22, .31), C('#ffffff'));
    b.shape('cyl12', V(X, T + .37, Z), V(.23, .31, .23), C('#ffffff'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(X, T, Z), V(.46, .37, .31), C('#ffffff'));
    // (el vano: se pinta del color del paseo para que se vea hueco)
    b.shape('box', V(X, T + .001, Z), V(.44, .005, .34), C('#d8ccb4'));
    b.shape('box', V(X, T + .82, Z), V(1.2, .06, .36), C(AM2)); b.shape('box', V(X, T + .88, Z), V(.9, .12, .3), C(AM)); b.shape('box', V(X, T + 1.0, Z), V(.95, .03, .32), C(AM2));
    for (let i = 0; i < 6; i++) b.shape('box', V(X - .3 + i * .12, T + .9, Z + .155), V(.06, .06, .006), C(BL));
    // el león
    const LY = T + 1.03, LB = '#7a6a4a';
    b.shape('box', V(X, LY, Z), V(.3, .04, .14), C(AM2));
    b.shape('box', V(X - .02, LY + .04, Z), V(.24, .1, .09), C(LB)); b.shape('oct1', V(X + .11, LY + .17, Z), V(.07, .08, .07), C(LB)); b.shape('box', V(X + .15, LY + .15, Z), V(.05, .05, .05), C('#6a5a3a'));
    for (const [ox, oz] of [[.08, -.035], [.08, .035], [-.1, -.035], [-.1, .035]]) b.shape('box', V(X + ox, LY + .04, Z + oz), V(.03, .04, .03), C(LB));
    b.shape('box', V(X - .15, LY + .12, Z), V(.12, .015, .015), C(LB), { rot: E(0, 0, .6) });
    busy.push({ x: X, z: Z, r: .7 });
    // detrás: la calzada peatonal con hileras de árboles y fuentes
    b.shape('box', V(X, T - .003, Z - 1.45), V(.75, .012, 2.6), C('#e4d8c4'));
    for (let z = Z - .45; z > -2.5; z -= .28) for (const s of [-1, 1]) { const x = X + s * .5; if (!inF(x, z, .1)) continue; tree(b, x, T, z, 1.9, r, '#5f8a48'); busy.push({ x, z, r: .1 }); }
    for (const z of [Z - .9, Z - 1.8]) { fuente(b, X, z, .9, '#e8d8b8', '#d8c4a0'); busy.push({ x: X, z, r: .22 }); }
    gente(b, r, 18, () => { const x = X + (r() - .5) * .6, z = Z - .3 - r() * 2.2; return hits(busy, x, z) || !inF(x, z, .05) ? null : [x, z]; });
    // la avenida de enfrente
    const AZ = Z + .55;
    strip(b, -2.5, AZ, 2.5, AZ, .5, '#e6dccb', T + .001); strip(b, -2.5, AZ, 2.5, AZ, .36, '#8f8a80', T + .003);
    for (let i = 0; i < 6; i++) carA(b, -1.8 + i * .7, AZ + (i % 2 ? .08 : -.08), 0, ['#c8352e', '#fbf6ec', '#3b6e8f', '#f2c230', '#5a5a5a', '#f07a3a'][i]);
    busyLine(busy, -2.5, AZ, 2.5, AZ, .3);
    gente(b, r, 10, () => [X + (r() - .5) * 1.4, Z + .2 + r() * .1]);
    orilla(b, r, busy, (x, z) => Math.abs(x) > .75 || z > AZ + .35, { casas: .3 });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cristo Rey del Cubilete =====================
  // El Cristo manda: en la cima del cerro, el santuario redondo con su cúpula como el mundo y, encima, el Cristo de
  // bronce con los brazos abiertos y los dos ángeles; el camino de curvas sube por el cerro con los peregrinos y
  // un camión; matorral y encinos en las laderas.
  function cubilete7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9520);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => HILL(k)), 9520, byMid(() => 'grass'));
    const busy = [];
    const HX = 0, HZ = -.35;
    const hy = cerro(b, HX, HZ, 2.0, 8, .085, ['#9aa86a', '#92a062', '#a0ae70', '#8a9a5e'], .95);
    // el camino de curvas
    const P = [[1.5, 1.6], [-.6, 1.05], [.9, .55], [-.4, .05], [.25, -.1]];
    for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1]; const n = 8; for (let k = 0; k < n; k++) { const f0 = k / n, f1 = (k + 1) / n, x0 = ax + (bx - ax) * f0, z0 = az + (bz - az) * f0, x1 = ax + (bx - ax) * f1, z1 = az + (bz - az) * f1; strip(b, x0, z0, x1, z1, .12, '#c8b898', T + hy((x0 + x1) / 2, (z0 + z1) / 2) + .004, .01); } busyLine(busy, ax, az, bx, bz, .1); }
    for (let i = 0; i < 14; i++) { const k = Math.floor(r() * (P.length - 1)), f = r(), x = P[k][0] + (P[k + 1][0] - P[k][0]) * f, z = P[k][1] + (P[k + 1][1] - P[k][1]) * f; person(b, x, z, i, hy(x, z) + .004); }
    // la cima: santuario redondo, el mundo y el Cristo
    const Y = T + hy(HX, HZ);
    b.shape('cyl12', V(HX, Y - .01, HZ), V(.5, .02, .48), C('#e6dcc8'));
    b.shape('cyl12', V(HX, Y, HZ - .05), V(.3, .22, .3), C('#e8e0d0'));
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; b.shape('box', V(HX + Math.cos(a) * .3, Y, HZ - .05 + Math.sin(a) * .3), V(.04, .22, .04), C('#d4ccbc'), { rot: E(0, -a, 0) }); }
    b.shape('ico2', V(HX, Y + .42, HZ - .05), V(.25, .25, .25), C('#c8c0a8'));
    for (let i = 0; i < 3; i++) b.shape('cyl12', V(HX, Y + .3 + i * .12, HZ - .05), V(.24 - Math.abs(i - 1) * .05, .006, .24 - Math.abs(i - 1) * .05), C('#a8a090'));
    const SY = Y + .66, BR = '#5a6a5a';
    b.shape('cone8', V(HX, SY, HZ - .05), V(.07, .42, .07), C(BR)); b.shape('box', V(HX, SY + .34, HZ - .05), V(.42, .05, .05), C(BR)); b.shape('oct1', V(HX, SY + .45, HZ - .05), V(.035, .04, .035), C(BR));
    b.shape('cone4', V(HX, SY + .48, HZ - .05), V(.05, .03, .05), C('#e8c060'));
    for (const s of [-1, 1]) { b.shape('cone8', V(HX + s * .2, Y + .4, HZ + .14), V(.04, .14, .04), C(BR)); b.shape('box', V(HX + s * .2, Y + .52, HZ + .12), V(.12, .05, .01), C(BR), { rot: E(0, 0, s * .4) }); }
    busy.push({ x: HX, z: HZ, r: .5 });
    for (let i = 0; i < 10; i++) { const a = .3 + i * .28; person(b, HX + Math.cos(a) * .42, HZ + Math.sin(a) * .4, i, Y - T); }
    // el camión de peregrinos abajo
    b.shape('box', V(1.55, T + .004, 1.75), V(.34, .13, .12), C('#e8e0d0'), { rot: E(0, .3, 0) }); b.shape('box', V(1.55, T + .09, 1.75), V(.32, .03, .125), C('#8ab0c8'), { rot: E(0, .3, 0) });
    // matorral y encinos en las laderas
    grove(b, r, busy, { step: .22, keep: .5, test: (x, z) => Math.hypot(x - HX, z - HZ) > .55, plant: (x, z) => { const y = T + hy(x, z); const t = r(); if (t < .5) tree(b, x, y, z, 1.6 + r() * .4, r, '#6f8a48'); else if (t < .8) b.shape('oct1', V(x, y + .03, z), V(.06, .035, .06), C('#7a9050')); else agave(b, x, y, z, 1.4, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Mineral de Pozos =====================
  // Las ruinas mandan: la hacienda minera de piedra sin techo, con sus muros de arcos rotos, y los tres hornos
  // de fundición en forma de pirámide alta (los de Santa Brígida) con sus chimeneas; el tiro con su castillete
  // viejo; el pueblo fantasma, el semidesierto con mezquites, nopales y biznagas, y unos cuantos visitantes.
  function pozos7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9530);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => SIDE('desert', 'desert', 'grass', 'desert', 'desert', 'field')(k)), 9530, 'desert');
    const busy = [];
    const PIE = ['#c8a888', '#b89878', '#d0b090', '#a88a6c'];
    // los tres hornos piramidales
    for (let i = 0; i < 3; i++) {
      const x = -.6 + i * .6, z = -.95 - (i === 1 ? .15 : 0);
      b.shape('frustum4', V(x, T, z), V(.42, .25, .42), C(PIE[i]));
      b.shape('frustum4', V(x, T + .25, z), V(.33, .9, .33), C(PIE[(i + 1) % 4]));
      b.shape('box', V(x, T + .02, z + .19), V(.12, .14, .02), C('#3a2a1e')); b.shape('cyl12', V(x, T + .16, z + .19), V(.06, .02, .06), C('#3a2a1e'), { rot: E(Math.PI / 2, 0, 0) });
      b.shape('box', V(x, T + 1.15, z), V(.11, .2, .11), C(PIE[3]));
      busy.push({ x, z, r: .3 });
    }
    // la hacienda en ruinas: muros sin techo con arcos y huecos
    const RX = .1, RZ = .45;
    const muro = (ax, az, bx, bz, h) => { const L = Math.hypot(bx - ax, bz - az), n = Math.floor(L / .1); for (let i = 0; i < n; i++) { if (r() < .18) continue; const f = (i + .5) / n, hh = h * (.5 + r() * .5); seg(b, ax + (bx - ax) * i / n, az + (bz - az) * i / n, ax + (bx - ax) * (i + 1) / n, az + (bz - az) * (i + 1) / n, .06, hh, PIE[Math.floor(r() * 4)]); } };
    muro(RX - .7, RZ - .4, RX + .7, RZ - .4, .32); muro(RX - .7, RZ - .4, RX - .7, RZ + .45, .26); muro(RX + .7, RZ - .4, RX + .7, RZ + .45, .24); muro(RX - .7, RZ + .45, RX - .2, RZ + .45, .2);
    arcos(b, RX - .55, RZ, RX + .55, RZ, 4, .3, PIE[0], false);
    b.shape('box', V(RX, T - .002, RZ), V(1.35, .012, .8), C('#c8b490'));
    for (let i = 0; i < 6; i++) b.shape('ico0', V(RX - .5 + r(), T + .015, RZ - .3 + r() * .7), V(.05, .03, .04), C(PIE[i % 4]));
    busy.push({ x: RX, z: RZ, r: .8 });
    // el tiro viejo con su castillete
    const tx = 1.4, tz = -.2;
    b.shape('cyl12', V(tx, T, tz), V(.2, .1, .2), C(PIE[2])); b.shape('cyl12', V(tx, T + .002, tz), V(.15, .1, .15), C('#1e1a16'));
    headframe(b, tx, T + .1, tz, 1.6, .4);
    busy.push({ x: tx, z: tz, r: .3 });
    // casitas vacías del pueblo fantasma, sueltas
    for (const [x, z] of [[-1.5, .5], [-1.2, 1.4], [1.3, 1.1], [.5, 1.7]]) { b.shape('box', V(x, T, z), V(.24, .14, .18), C(PIE[Math.floor(r() * 4)]), { rot: E(0, r(), 0) }); b.shape('box', V(x, T + .02, z + .091), V(.05, .08, .004), C('#3a2a1e')); busy.push({ x, z, r: .16 }); }
    for (let i = 0; i < 9; i++) person(b, -.5 + r() * 1.2, .05 + r() * 1.3, i);
    grove(b, r, busy, { step: .24, keep: .42, plant: (x, z) => { const t = r(); if (t < .35) mezquite(b, r, x, z, 1.4); else if (t < .6) nopal(b, x, T, z, 1.3, r); else if (t < .8) barrel(b, x, T, z, 1.5, r); else agave(b, x, T, z, 1.4, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Museo de las Momias =====================
  // El panteón manda: el panteón de Santa Paula con sus muros altos de gavetas (la cuadrícula de nichos con
  // lápidas y flores), las tumbas con cruces, cipreses y la capilla; a un lado, el museo con su entrada y la fila
  // larga de visitantes; puestos de dulces de momia y calaveritas afuera.
  function momias7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9540);
    floorBlend(g, FLOWER7, outerOf(nb, (q, rr, k) => TOWN(k)), 9540, byMid((x, z) => Math.hypot(x, z) < 1.5 ? 'grass' : 'town'));
    const busy = [];
    const GAV = '#e8e2d4';
    // los muros de gavetas en U
    const muroGavetas = (ax, az, bx, bz, fx, fz) => {
      seg(b, ax, az, bx, bz, .12, .42, GAV);
      const L = Math.hypot(bx - ax, bz - az), n = Math.floor(L / .09), rot = Math.atan2(fx, fz);
      for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const f = (i + .5) / n, x = ax + (bx - ax) * f + fx * .062, z = az + (bz - az) * f + fz * .062; b.shape('box', V(x, T + .03 + j * .095, z), V(.07, .075, .004), C(r() < .15 ? '#cfc6b4' : '#f6f2ea'), { rot: E(0, rot, 0) }); if (r() < .2) b.shape('oct1', V(x + fx * .008, T + .03 + j * .095, z + fz * .008), V(.015, .012, .008), C(['#f07a3a', '#e84a8a', '#f2c230'][Math.floor(r() * 3)])); }
      busyLine(busy, ax, az, bx, bz, .12);
    };
    muroGavetas(-1.3, -1.25, 1.3, -1.25, 0, 1); muroGavetas(-1.3, -1.25, -1.3, .5, 1, 0); muroGavetas(1.3, -1.25, 1.3, .5, -1, 0);
    // las tumbas con cruces y los cipreses
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const x = -.9 + i * .38 + (r() - .5) * .05, z = -.85 + j * .32; if (Math.abs(x) < .2 && j > 0) continue; b.shape('box', V(x, T, z), V(.12, .04, .2), C(['#d8d0c0', '#c8c0b0', '#e0d8c8'][Math.floor(r() * 3)])); b.shape('box', V(x, T + .04, z - .08), V(.015, .1, .015), C('#b8b0a0')); b.shape('box', V(x, T + .11, z - .08), V(.06, .015, .015), C('#b8b0a0')); if (r() < .4) b.shape('oct1', V(x, T + .05, z + .03), V(.025, .015, .025), C('#f07a3a')); busy.push({ x, z, r: .12 }); }
    for (const [x, z] of [[-1.1, -.9], [1.1, -.9], [-1.1, .2], [1.1, .2], [-.2, -1.05], [.2, -1.05]]) { b.shape('trunk', V(x, T, z), V(.015, .06, .015), C('#5e4632')); b.shape('cone8', V(x, T + .05, z), V(.06, .42, .06), C('#2f5a3a')); busy.push({ x, z, r: .08 }); }
    // la capilla al fondo del andador
    b.shape('box', V(0, T, -1.0), V(.26, .26, .2), C('#ece4d4')); b.gable(0, T + .26, -1.0, .28, .22, .1, C('#a8432e'), 0); b.shape('box', V(0, T + .32, -.9), V(.012, .1, .012), C('#5a3a2a')); b.shape('box', V(0, T + .38, -.9), V(.05, .012, .012), C('#5a3a2a'));
    // el museo y la fila
    const MZ = .95;
    b.shape('box', V(.6, T, MZ), V(.9, .28, .4), C('#d8c8b0')); b.shape('box', V(.6, T + .28, MZ), V(.94, .03, .44), C('#b8a890'));
    b.shape('box', V(.6, T, MZ + .203), V(.14, .18, .006), C('#2a1e18')); b.shape('box', V(.6, T + .2, MZ + .203), V(.4, .05, .006), C('#3a3a3a'));
    busy.push({ x: .6, z: MZ, r: .45 });
    for (let i = 0; i < 16; i++) person(b, .6 - .1 - i * .1, MZ + .32 + Math.sin(i * .6) * .05, i);
    // dulces de momia y calaveritas
    for (let i = 0; i < 3; i++) { const x = -1.2 + i * .4, z = 1.55; stall(b, x, z, 0, ['#9b6ab8', '#f07a3a', '#2a2a2a'][i]); for (let k = 0; k < 4; k++) b.shape('oct1', V(x - .04 + k * .027, T + .06, z), V(.012, .014, .012), C('#fbf6ec')); busy.push({ x, z, r: .12 }); }
    gente(b, r, 10, () => { const x = -1 + r() * 2, z = 1.2 + r() * .6; return hits(busy, x, z) ? null : [x, z]; });
    orilla(b, r, busy, (x, z) => Math.abs(x) > 1.5 || z > 1.85 || z < -1.5);
    g.add(mesh(b));
    return g;
  }

  // ===================== Taller de calzado (rincón de 3) =====================
  // El aparador manda: la tienda-taller de León con su vitrina grande llena de zapatos, botas vaqueras y bolsas
  // en repisas, las chamarras de piel colgadas en la puerta y el letrero; adelante, la mesa donde cortan la piel
  // con los rollos de cuero, el zapatero en su banco y los compradores.
  function calzado3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9600);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9600, 'town');
    const busy = [];
    const PIEL = ['#6a3a22', '#8a5030', '#2a1e18', '#a8683a', '#c89058', '#5a2a1a'];
    const hx = .5, hz = .3, FZ = hz + .2;
    b.shape('box', V(hx, T, hz), V(1.0, .34, .4), C('#f2dfb8')); b.shape('box', V(hx, T + .34, hz), V(1.04, .03, .44), C('#c8a878'));
    b.shape('box', V(hx, T + .26, FZ + .004), V(.6, .06, .006), C('#8a5030'));
    // la vitrina con zapatos en repisas
    b.shape('box', V(hx - .2, T + .03, FZ + .003), V(.5, .2, .006), C('#cfe2e8'));
    for (let k = 0; k < 3; k++) { b.shape('box', V(hx - .2, T + .04 + k * .065, FZ + .03), V(.48, .006, .05), C('#e8e0d0')); for (let i = 0; i < 7; i++) b.shape('box', V(hx - .41 + i * .068, T + .047 + k * .065, FZ + .03), V(.045, .022, .02), C(PIEL[(i + k) % 6])); }
    for (let i = 0; i < 3; i++) { b.shape('box', V(hx - .35 + i * .14, T, FZ + .09), V(.03, .07, .05), C(PIEL[i])); b.shape('box', V(hx - .35 + i * .14, T, FZ + .105), V(.03, .02, .03), C(PIEL[i])); }
    // la puerta con las chamarras colgadas
    b.shape('box', V(hx + .28, T, FZ + .003), V(.16, .24, .006), C('#3a2a1e'));
    for (let i = 0; i < 4; i++) b.shape('box', V(hx + .2 + i * .055, T + .1, FZ + .03), V(.045, .11, .015), C(PIEL[(i + 2) % 6]), { sway: .2 });
    busy.push({ x: hx, z: hz, r: .55 });
    // la mesa de corte, los rollos y el zapatero
    const mx = .4, mz = 1.05;
    b.shape('box', V(mx, T, mz), V(.5, .08, .26), C('#a0703f')); b.shape('box', V(mx, T + .08, mz), V(.36, .004, .2), C('#c89058'));
    for (let i = 0; i < 4; i++) b.shape('cyl12', V(mx + .38, T + .03, mz - .12 + i * .08), V(.03, .14, .03), C(PIEL[i]), { rot: E(0, 0, Math.PI / 2) });
    person(b, mx - .1, mz - .18, 3); person(b, mx + .1, mz + .18, 5);
    b.shape('box', V(mx - .35, T, mz + .25), V(.08, .05, .08), C('#6a4a30')); person(b, mx - .35, mz + .25, 1, .05);
    busy.push({ x: mx, z: mz, r: .4 });
    gente(b, r, 9, () => { const x = -.3 + r() * 1.9, z = .65 + r() * 1.6; return inT3(x, z, .08) && !hits(busy, x, z) ? [x, z] : null; });
    fill3(b, r, busy, { step: .3, keep: .32, m: .06, test: (x, z) => Math.hypot(x - .5, z - .7) > .8, plant: (x, z) => { if (r() < .3) house(b, x, T, z, .18, .14, .13, GTO[Math.floor(r() * GTO.length)], Math.atan2(.5 - x, .9 - z), r); else jacaranda(b, x, z, 1, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Campo de fresas (rincón de 3) =====================
  // Las fresas mandan: los surcos con su acolchado negro y las matas verdes llenas de fresas rojas, los
  // jornaleros pizcando con sus cajas; en la orilla, el puesto de fresas con crema con su sombrilla y la gente.
  function fresas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9610);
    floorBlend(g, T3, out3(nb, ['field', 'field', 'grass', 'field', 'town', 'field']), 9610, 'grass');
    const busy = [];
    const px = .25, pz = .35;
    b.shape('box', V(px, T, pz), V(.36, .09, .18), C('#fbf6ec')); b.shape('box', V(px, T + .09, pz), V(.38, .01, .2), C('#e8433a'));
    for (let i = 0; i < 6; i++) b.shape('cyl12', V(px - .14 + i * .056, T + .1, pz), V(.02, .025, .02), C(i % 2 ? '#f4a6c0' : '#e8433a'));
    b.shape('box', V(px + .25, T, pz + .05), V(.008, .3, .008), C('#8a8a8a')); b.shape('cone8', V(px + .25, T + .28, pz + .05), V(.22, .06, .22), C('#e8433a'));
    for (let i = 0; i < 5; i++) person(b, px - .2 + i * .1, pz + .2 + (i % 2) * .06, i);
    busy.push({ x: px, z: pz, r: .38 });
    rows3(.2, .22, .08, (x0, z0, x1, z1, i) => {
      const L = Math.hypot(x1 - x0, z1 - z0); if (L < .12) return;
      seg(b, x0, z0, x1, z1, .1, .025, '#2a2a2a', T);
      for (let t = .03; t < L; t += .14) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; if (hits(busy, x, z, .02)) continue; b.shape('ico0', V(x, T + .04, z), V(.06, .024, .045), C(['#4f8a3a', '#5a9a42'][Math.floor(r() * 2)])); if (r() < .5) b.shape('ico0', V(x + .02, T + .03, z + .025), V(.014, .016, .014), C('#e0302a')); }
      if (i % 3 === 0 && L > .5) { const t = .2 + r() * (L - .3), x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; if (!hits(busy, x, z, .05)) { person(b, x, z + .07, i, -.015); b.shape('box', V(x + .06, T, z + .07), V(.06, .03, .04), C('#c8a060')); } }
    });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cajeta de Celaya (rincón de 3) =====================
  // Los cazos mandan: los cazos de cobre grandes sobre sus fogones de ladrillo, con la cajeta borboteando y los
  // que la menean con la pala; la mesa con las cajitas de madera redondas apiladas; el corral con las chivas y la
  // casona de la dulcería con su portal.
  function cajeta3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9620);
    floorBlend(g, T3, out3(nb, ['grass', 'town', 'grass', 'field', 'grass', 'town']), 9620, 'town');
    const busy = [];
    // la casona con su portal
    const hx = .45, hz = .15;
    b.shape('box', V(hx, T, hz), V(.9, .28, .3), C('#f2dfb8')); b.gable(hx, T + .28, hz + .05, .96, .44, .12, C('#b8543a'), 0);
    for (let i = 0; i < 5; i++) b.shape('box', V(hx - .4 + i * .2, T, hz + .24), V(.025, .26, .025), C('#7a5a3a'));
    busy.push({ x: hx, z: hz, r: .5 });
    // los cazos de cobre en sus fogones
    for (let i = 0; i < 3; i++) {
      const x = .05 + i * .4, z = .75;
      b.shape('cyl12', V(x, T, z), V(.15, .1, .15), C('#a85a34')); b.shape('box', V(x, T + .02, z + .14), V(.07, .05, .02), C('#2a1a14')); b.shape('oct1', V(x, T + .04, z + .15), V(.03, .015, .01), C('#f07a3a'));
      b.shape('cyl12', V(x, T + .1, z), V(.16, .07, .16), C('#c87a3a')); b.shape('cyl12', V(x, T + .165, z), V(.14, .008, .14), C('#8a4a1e'));
      person(b, x + .17, z + .1, i); bar(b, V(x + .15, T + .08, z + .08), V(x + .03, T + .18, z), .006, '#a0703f');
      humo(b, r, x, T + .22, z, 3);
      busy.push({ x, z, r: .22 });
    }
    // la mesa con las cajitas
    const mx = .5, mz = 1.25;
    b.shape('box', V(mx, T, mz), V(.5, .08, .2), C('#a0703f'));
    for (let i = 0; i < 12; i++) b.shape('cyl12', V(mx - .2 + (i % 6) * .08, T + .08 + Math.floor(i / 6) * .025, mz - .03 + Math.floor(i / 6) * .02), V(.03, .022, .03), C(i % 2 ? '#d8b070' : '#c8a060'));
    person(b, mx, mz - .15, 4); gente(b, r, 5, () => [mx - .3 + r() * .6, mz + .18 + r() * .15]);
    busy.push({ x: mx, z: mz, r: .32 });
    // el corral de las chivas
    const cx = .2, cz = 1.85;
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; b.shape('box', V(cx + Math.cos(a) * .3, T, cz + Math.sin(a) * .22), V(.012, .07, .012), C('#7a5a3a')); }
    for (let i = 0; i < 5; i++) { const x = cx + (r() - .5) * .35, z = cz + (r() - .5) * .25, a = r() * 6.28; b.shape('box', V(x, T + .02, z), V(.045, .026, .022), C(['#e8e0d0', '#6a4a30', '#2a2420'][i % 3]), { rot: E(0, a, 0) }); b.shape('box', V(x + Math.cos(a) * .025, T + .04, z - Math.sin(a) * .025), V(.018, .018, .014), C(['#e8e0d0', '#6a4a30', '#2a2420'][i % 3]), { rot: E(0, a, 0) }); }
    busy.push({ x: cx, z: cz, r: .35 });
    fill3(b, r, busy, { step: .3, keep: .3, m: .06, plant: (x, z) => { if (r() < .6) mezquite(b, r, x, z, 1.3); else parkTree(b, x, z, 1.05, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Nieves de Dolores (rincón de 3) =====================
  // Las nieves mandan: alrededor de la fuente de la plazuela, los carritos de nieve con sus sombrillas de colores
  // y los botes de sabores raros; la gente formada y paseando con su cono; las bancas y unos laureles.
  function nieves3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9630);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9630, 'town');
    const busy = [];
    const cx = .5, cz = .85, NIEVE = ['#f4a6c0', '#a6d8f0', '#f6e08a', '#b8e0a8', '#f0b890', '#c8a8e0', '#fbf6ec'];
    b.shape('cyl12', V(cx, T - .004, cz), V(.95, .016, .9), C('#e8dcc4'));
    fuente(b, cx, cz, 1.2, CANT, CANT2); b.shape('cyl12', V(cx, T + .16, cz), V(.02, .1, .02), C('#7fc4d4'));
    busy.push({ x: cx, z: cz, r: .3 });
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * 6.283 + .3, x = cx + Math.cos(a) * .55, z = cz + Math.sin(a) * .52;
      b.shape('box', V(x, T + .02, z), V(.14, .09, .08), C('#fbf6ec'), { rot: E(0, -a, 0) });
      for (let k = 0; k < 3; k++) b.shape('cyl12', V(x + Math.sin(a) * (k - 1) * .04, T + .11, z - Math.cos(a) * (k - 1) * .04), V(.017, .02, .017), C(NIEVE[(i + k) % NIEVE.length]));
      b.shape('box', V(x, T + .1, z), V(.006, .16, .006), C('#8a8a8a')); b.shape('cone8', V(x, T + .25, z), V(.12, .05, .12), C(NIEVE[i]));
      person(b, x + Math.cos(a) * .1, z + Math.sin(a) * .1, i);
      for (let k = 0; k < 2; k++) person(b, x + Math.cos(a) * (.2 + k * .07), z + Math.sin(a) * (.2 + k * .07), i + k + 2);
      busy.push({ x, z, r: .14 });
    }
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + 1, x = cx + Math.cos(a) * .85, z = cz + Math.sin(a) * .8; if (!inT3(x, z, .1)) continue; banca(b, x, z, -a + Math.PI / 2); }
    gente(b, r, 14, () => { const a = r() * 6.283, d = .3 + r() * .7, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; return inT3(x, z, .06) && !hits(busy, x, z) ? [x, z] : null; });
    fill3(b, r, busy, { step: .3, keep: .3, m: .06, test: (x, z) => Math.hypot(x - cx, z - cz) > .95, plant: (x, z) => { laurel(b, x, z, 1.05, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Feria del alfeñique (rincón de 3) =====================
  // Las calaveritas mandan: los puestos en hilera con las repisas llenas de calaveritas de azúcar blancas con
  // adornos de colores, borreguitos y frutitas de alfeñique; papel picado de Muertos encima, velas, cempasúchil y
  // un altar escalonado; la gente recorriendo la feria.
  function alfenique3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9640);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9640, 'town');
    const busy = [];
    const COL = ['#e84a8a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#9b6ab8'];
    const calaverita = (x, y, z) => { b.shape('ico0', V(x, y + .014, z), V(.017, .017, .016), C('#fbf8f0')); b.shape('box', V(x, y + .016, z + .014), V(.016, .006, .004), C(COL[Math.floor(r() * 6)])); };
    // dos hileras de puestos con repisas escalonadas
    for (const [x0, z0, a] of [[-.1, .5, 0], [-.1, 1.15, 0]]) for (let i = 0; i < 4; i++) {
      const x = x0 + i * .34, z = z0;
      if (!inT3(x, z, .12)) continue;
      for (let k = 0; k < 3; k++) { b.shape('box', V(x, T, z - .04 + k * .035), V(.26, .04 + (2 - k) * .035, .035), C('#e8e0d0')); for (let m = 0; m < 5; m++) calaverita(x - .1 + m * .05, T + .04 + (2 - k) * .035, z - .04 + k * .035); }
      for (const [dx, dz] of [[-.13, -.06], [.13, -.06]]) b.shape('box', V(x + dx, T, z + dz), V(.008, .26, .008), C('#a0703f'));
      b.shape('box', V(x, T + .26, z), V(.3, .01, .16), C(COL[i % 6]));
      person(b, x, z + .14, i);
      busy.push({ x, z, r: .18 });
    }
    papelPicado(b, -.3, .82, 1.4, .82, T + .36, ['#e84a8a', '#9b6ab8', '#f07a3a', '#f2c230']);
    // el altar escalonado con velas y cempasúchil
    const ax = .45, az = 1.85;
    for (let k = 0; k < 3; k++) b.shape('box', V(ax, T + k * .06, az - k * .05), V(.4 - k * .1, .06, .2 - k * .03), C(k % 2 ? '#9b6ab8' : '#fbf6ec'));
    for (let i = 0; i < 8; i++) { b.shape('cyl6', V(ax - .17 + i * .05, T, az + .13), V(.008, .05, .008), C('#f6efe0')); b.shape('oct1', V(ax - .17 + i * .05, T + .06, az + .13), V(.006, .009, .006), C('#f2c230')); }
    for (let i = 0; i < 12; i++) b.shape('oct1', V(ax - .25 + r() * .5, T + .015, az + .2 + r() * .08), V(.022, .015, .022), C('#f08a1a'));
    calaverita(ax, T + .18, az - .1); calaverita(ax - .05, T + .12, az - .05); calaverita(ax + .05, T + .12, az - .05);
    busy.push({ x: ax, z: az, r: .3 });
    gente(b, r, 14, () => { const x = -.4 + r() * 1.8, z = .7 + r() * 1.1; return inT3(x, z, .08) && !hits(busy, x, z) ? [x, z] : null; });
    fill3(b, r, busy, { step: .32, keep: .3, m: .07, plant: (x, z) => { if (r() < .35) house(b, x, T, z, .18, .14, .13, GTO[Math.floor(r() * GTO.length)], Math.atan2(.5 - x, .9 - z), r); else jacaranda(b, x, z, 1, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Callejoneada (rincón de 3) =====================
  // La estudiantina manda: los músicos de capa negra con listones de colores, mandolinas, guitarras y la pandereta,
  // subiendo por el callejón empedrado de escalones; detrás, la gente con su jarrito y los faroles; casitas de
  // colores solo a los lados del callejón, y un burrito con el vino.
  function estudiantina3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9650);
    floorBlend(g, T3, out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']), 9650, 'town');
    const busy = [];
    const COL = ['#e84a8a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#9b6ab8', '#e8433a'];
    // el callejón de escalones, de la orilla de abajo hacia atrás
    const A = [.2, 1.9], B = [.9, -.1], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L, nx = -uz, nz = ux, ang = Math.atan2(uz, ux);
    const yAt = t => t * .08;
    for (let t = 0; t < L; t += .12) b.shape('box', V(A[0] + ux * (t + .06), T - .01, A[1] + uz * (t + .06)), V(.12, yAt(t) + .01, .34), C(Math.round(t * 8) % 2 ? '#b8ab94' : '#c4b8a0'), { rot: E(0, -ang, 0) });
    busyLine(busy, ...A, ...B, .2);
    // casitas a los dos lados, pegadas al callejón (dentro, no en la orilla)
    for (const s of [-1, 1]) for (let t = .15; t < L - .1; t += .28) { const x = A[0] + ux * t + nx * s * .33, z = A[1] + uz * t + nz * s * .33; if (!inT3(x, z, .12) || r() < .25) continue; casaLadera(b, r, x, z, yAt(t), Math.atan2(-nx * s, -nz * s), 1.25); b.shape('box', V(x - nx * s * .1, T + yAt(t) + .17, z - nz * s * .1), V(.025, .04, .025), C('#f2e6a0')); busy.push({ x, z, r: .15 }); }
    // la estudiantina con sus capas y listones, y la gente detrás
    for (let i = 0; i < 9; i++) {
      const t = .45 + i * .07, side = (i % 3 - 1) * .07, x = A[0] + ux * t + nx * side, z = A[1] + uz * t + nz * side, y = yAt(t);
      b.shape('cone8', V(x, T + y, z), V(.028, .08, .028), C('#1a1a22'));
      for (let k = 0; k < 3; k++) b.shape('box', V(x + (k - 1) * .008, T + y + .03, z + .02), V(.004, .05, .004), C(COL[(i + k) % COL.length]), { sway: .4 });
      b.shape('oct1', V(x, T + y + .09, z), V(.012, .013, .012), C('#c9926a'));
      if (i % 2) b.shape('ico1', V(x + .02, T + y + .05, z + .015), V(.018, .014, .008), C('#c08a4a'), { rot: E(0, -ang, .5) });
    }
    for (let i = 0; i < 14; i++) { const t = .05 + r() * .4, side = (r() - .5) * .22; person(b, A[0] + ux * t + nx * side, A[1] + uz * t + nz * side, i, yAt(t)); }
    // el burrito con el vino
    const bx = A[0] + nx * .15 + ux * .2, bz = A[1] + nz * .15 + uz * .2;
    b.shape('box', V(bx, T + .05, bz), V(.11, .055, .045), C('#8a7a6a'), { rot: E(0, -ang, 0) }); b.shape('box', V(bx + ux * .065, T + .08, bz + uz * .065), V(.045, .035, .03), C('#8a7a6a'), { rot: E(0, -ang, .5) });
    for (const s of [-1, 1]) b.shape('cyl12', V(bx + nx * s * .04, T + .05, bz + nz * s * .04), V(.022, .04, .022), C('#a85a34'));
    fill3(b, r, busy, { step: .3, keep: .3, m: .07, plant: (x, z) => { if (r() < .6) jacaranda(b, x, z, 1, r); else laurel(b, x, z, 1, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  return {
    gto_teatro7: { name: 'Teatro Juárez · 7', cells: FLOWER7, make: teatro7 },
    gto_pipila7: { name: 'Monumento al Pípila · 7', cells: FLOWER7, make: pipila7 },
    gto_beso7: { name: 'Callejón del Beso · 7', cells: FLOWER7, make: beso7 },
    gto_basilica7: { name: 'Basílica de Guanajuato · 7', cells: FLOWER7, make: basilica7 },
    gto_universidad7: { name: 'Universidad de Guanajuato · 7', cells: FLOWER7, make: universidad7 },
    gto_alhondiga7: { name: 'Alhóndiga de Granaditas · 7', cells: FLOWER7, make: alhondiga7 },
    gto_mercado7: { name: 'Mercado Hidalgo · 7', cells: FLOWER7, make: mercado7 },
    gto_tuneles7: { name: 'Túneles de Guanajuato · 7', cells: FLOWER7, make: tuneles7 },
    gto_valenciana7: { name: 'La Valenciana · 7', cells: FLOWER7, make: valenciana7 },
    gto_sanmiguel7: { name: 'Parroquia de San Miguel · 7', cells: FLOWER7, make: sanmiguel7 },
    gto_dolores7: { name: 'Dolores Hidalgo · 7', cells: FLOWER7, make: dolores7 },
    gto_arco7: { name: 'Arco de la Calzada · 7', cells: FLOWER7, make: arco7 },
    gto_cubilete7: { name: 'Cristo Rey del Cubilete · 7', cells: FLOWER7, make: cubilete7 },
    gto_pozos7: { name: 'Mineral de Pozos · 7', cells: FLOWER7, make: pozos7 },
    gto_momias7: { name: 'Museo de las Momias · 7', cells: FLOWER7, make: momias7 },
    gto_calzado3: { name: 'Taller de calzado · 3', cells: T3, make: calzado3 },
    gto_fresas3: { name: 'Campo de fresas · 3', cells: T3, make: fresas3 },
    gto_cajeta3: { name: 'Cajeta de Celaya · 3', cells: T3, make: cajeta3 },
    gto_nieves3: { name: 'Nieves de Dolores · 3', cells: T3, make: nieves3 },
    gto_alfenique3: { name: 'Feria del alfeñique · 3', cells: T3, make: alfenique3 },
    gto_estudiantina3: { name: 'Callejoneada · 3', cells: T3, make: estudiantina3 },
  };
}
