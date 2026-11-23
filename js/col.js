// Colima: medianos y pro. Se registra como «col».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, house, palm, palapa, boat, foam, ceiba, bigLeaf, coffee } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const COSTA = ['sea', 'sea', 'sea', 'beach', 'beach', 'beach'];
const TROPICAL = { grass: { top: '#6faa4a', side: '#5a8a3a' } };
const BARRO = '#c8643a', BARRO2 = '#b8542a';

registrar('col', ctx => {
  const { tile, mesh, T } = ctx;
  const { franja, parkTree, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, volcan, laguna, estatua, lancha, faro, sembrar, barranca } = estadoKit(T);
  const WY = T * .35, BY = T * .62;
  // perrito de Colima: el xoloitzcuintle gordito de barro rojo pulido
  const perrito = (b, x, y, z, sc, rot = 0) => { const c = Math.cos(rot), s = Math.sin(rot); b.shape('ico1', V(x, y + .04 * sc, z), V(.04 * sc, .035 * sc, .06 * sc), C(BARRO), { rot: E(0, rot, 0) }); for (const [f, sd] of [[-.035, -.02], [-.035, .02], [.035, -.02], [.035, .02]]) b.shape('cyl6', V(x + (s * f + c * sd) * sc, y, z + (c * f - s * sd) * sc), V(.01 * sc, .03 * sc, .01 * sc), C(BARRO2)); b.shape('ico1', V(x + s * .06 * sc, y + .07 * sc, z + c * .06 * sc), V(.022 * sc, .022 * sc, .026 * sc), C(BARRO)); for (const sd of [-1, 1]) b.shape('cone4', V(x + (s * .06 + c * sd * .012) * sc, y + .085 * sc, z + (c * .06 - s * sd * .012) * sc), V(.007 * sc, .02 * sc, .005 * sc), C(BARRO2)); b.shape('cone4', V(x - s * .06 * sc, y + .05 * sc, z - c * .06 * sc), V(.006 * sc, .03 * sc, .006 * sc), C(BARRO2), { rot: E(-.8, rot, 0) }); };

  // ================= MEDIANOS =================

  // salinas de Cuyutlán: los cuadros de evaporación junto a la laguna y los montones de sal, con el salinero
  function salinas(seed = 2401) {
    const g = tile(['water', 'water', 'grass', 'grass', 'grass', 'water'], seed, { grass: { top: '#d8ccb0', side: '#b8ac90' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { const x = -.35 + k * .2, z = -.45 + i * .18; if (!inHex(x, z, .84)) continue; b.shape('box', V(x, T - .002, z), V(.17, .02, .15), C('#c8bca0')); b.shape('box', V(x, T, z), V(.15, .02, .13), C(['#e8f2f2', '#f6f8f8', '#dfeef0'][(i + k) % 3])); }
    for (let k = 0; k < 4; k++) b.shape('cone8', V(.3 + (k % 2) * .1, T, -.35 + Math.floor(k / 2) * .15), V(.05, .07, .05), C('#fbfbf8'));
    b.gable(.4, T + .1, -.05, .2, .16, .06, C('#c8a860'), 0); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(.4 + dx * .09, T, -.05 + dz * .07), V(.01, .1, .01), C('#8a6a4a'));
    people(b, 2, r, i => [[.0, -.2, true], [.25, -.2, true]][i]);
    g.add(mesh(b)); return g;
  }

  // tuba: el tubero con su bule de tuba fresca bajo los cocoteros, y las palmas raspadas
  function tuba(seed = 2402) {
    const g = tile(Array(6).fill('grass'), seed, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    sembrar(b, r, 14, 'palma', (x, z) => Math.hypot(x, z) > .3);
    for (let i = 0; i < 3; i++) { const x = -.15 + i * .15; person(b, x, T, .0, '#fbf6ec', true); bar(b, V(x - .03, T + .05, 0), V(x + .03, T + .05, 0), .006, '#6e5640'); for (const s of [-1, 1]) b.shape('ico1', V(x + s * .03, T + .02, 0), V(.016, .025, .016), C('#c8a860')); }
    b.shape('box', V(.1, T, .2), V(.2, .05, .1), C('#a0703f')); for (let k = 0; k < 5; k++) b.shape('cyl12', V(.03 + k * .035, T + .05, .2), V(.012, .03, .012), C('#e8dcc0'));
    g.add(mesh(b)); return g;
  }

  // limonar de Tecomán: los limoneros verdes en hileras, las cajas y la empacadora
  function limonar(seed = 2403) {
    const g = tile(Array(6).fill('grass'), seed, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.62; z <= .3; z += .22) for (let x = -.75; x <= .75; x += .22) { const xx = x + (Math.round(z * 4) % 2 ? .11 : 0); if (!inHex(xx, z, .84)) continue; b.shape('trunk', V(xx, T, z), V(.014, .05, .014), C('#5a4430')); b.shape('oct1', V(xx, T + .09, z), V(.075, .065, .075), C('#3a7a36'), { sway: .3 }); for (let k = 0; k < 3; k++) { const a = r() * 6.28; b.shape('box', V(xx + Math.cos(a) * .065, T + .06 + r() * .05, z + Math.sin(a) * .065), V(.014, .014, .014), C('#9ad040')); } }
    b.shape('box', V(.3, T, .55), V(.36, .12, .16), C('#e6e0d2')); b.shape('box', V(.3, T + .12, .55), V(.38, .012, .18), C('#8a9aa8'));
    for (let k = 0; k < 6; k++) b.shape('box', V(-.35 + (k % 3) * .07, T + Math.floor(k / 3) * .04, .5), V(.06, .04, .05), C('#9ad040'));
    people(b, 3, r, i => [[-.1, .1, true], [.3, .42], [-.4, .42]][i]);
    g.add(mesh(b)); return g;
  }

  // taller de perritos de Colima: los xolos gorditos de barro rojo pulido, el horno y la alfarera
  function perritos(seed = 2404) {
    const g = tile(Array(6).fill('grass'), seed, EARTH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.2, T, -.42, .45, .2, .13, '#fbf6ec', { rot: 0, wins: 2, roof: '#a8432e' });
    b.shape('cyl12', V(.4, T, -.35), V(.1, .1, .1), C('#a85a3a')); b.shape('ico2', V(.4, T + .1, -.35), V(.1, .07, .1), C('#b8643a')); smoke(b, .4, T + .2, -.35, r, 2);
    for (let i = 0; i < 6; i++) perrito(b, -.45 + (i % 3) * .3, T, .0 + Math.floor(i / 3) * .25, 1.1, r() * 6);
    perrito(b, .3, T, .45, 2.4, -.6);
    people(b, 2, r, i => [[.1, -.2], [-.45, .45]][i]);
    g.add(mesh(b)); return g;
  }

  // pan y ponche de Comala: los portales blancos con el pan dulce, el ponche y la gente en la banca
  function panComala(seed = 2405) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    arcos(b, -.6, .6, -.4, 8, .14, '#fbfbf8', { depth: .05 }); b.shape('box', V(0, T, -.5), V(1.2, .2, .14), C('#fbfbf8')); b.gable(0, T + .2, -.5, 1.22, .16, .05, C('#b8432e'), 0);
    for (const [x, z] of [[-.3, -.15], [.3, -.15]]) { b.shape('box', V(x, T, z), V(.22, .06, .12), C('#a0703f')); for (let k = 0; k < 6; k++) b.shape(k % 2 ? 'oct1' : 'cyl6', V(x - .07 + (k % 3) * .07, T + .065, z - .03 + Math.floor(k / 3) * .06), V(.022, .012, .022), C(['#e8b86a', '#d89a4a', '#c8844a'][k % 3])); }
    b.shape('box', V(0, T, .1), V(.16, .06, .1), C('#fbf6ec')); for (let k = 0; k < 3; k++) b.shape('cyl12', V(-.05 + k * .05, T + .06, .1), V(.018, .05, .018), C(['#c8352e', '#f2c230', '#8a3a6a'][k]));
    for (let i = 0; i < 3; i++) b.shape('box', V(-.4 + i * .4, T, .45), V(.15, .03, .04), C('#3a8f6a'));
    tourists(b, r, 8, () => [(r() - .5) * 1, .2 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // pesca deportiva: el muelle con el pez vela colgado en la báscula, los yates y los pescadores
  function pescaDeportiva(seed = 2406) {
    const g = tile(COSTA, seed, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(.1, WY + .02, .05), V(.08, .015, .6), C('#a0703f'));
    for (const s of [-1, 1]) b.shape('box', V(-.15 + s * .06, BY, -.3), V(.012, .2, .012), C('#8a6a4a')); b.shape('box', V(-.15, BY + .2, -.3), V(.14, .012, .012), C('#8a6a4a'));
    b.shape('box', V(-.15, BY + .05, -.3), V(.02, .14, .04), C('#2f5ab8')); b.shape('box', V(-.15, BY + .16, -.28), V(.006, .05, .06), C('#2f5ab8')); b.shape('cone4', V(-.15, BY + .02, -.3), V(.006, .05, .02), C('#2f5ab8'), { rot: E(Math.PI, 0, 0) });
    for (const [x, z] of [[.35, .3], [-.2, .45]]) { b.shape('box', V(x, WY, z), V(.08, .05, .22), C('#fbf6ec'), { rot: E(0, .3, 0) }); b.shape('box', V(x, WY + .05, z - .02), V(.06, .04, .08), C('#cfe6ee'), { rot: E(0, .3, 0) }); b.shape('box', V(x, WY + .09, z), V(.004, .1, .004), C('#5a5a5a')); }
    people(b, 4, r, i => [[-.25, -.25], [-.05, -.28], [.1, -.15], [-.3, -.1]][i]);
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // Volcán de Fuego: el volcán activo echando su columna de ceniza, con la lava roja y el Nevado detrás
  function volcanFuego() {
    const g = tile(Array(6).fill('grass'), 2411, { grass: { top: '#8a9a5a', side: '#6e7e44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2411);
    volcan(b, r, -.35, -.5, .3, .55, { col: '#7a6e66', snow: .35 });
    volcan(b, r, .1, -.05, .5, .65, { col: '#5a4a42' });
    for (let k = 0; k < 4; k++) bar(b, V(.1 + k * .04 - .06, T + .6, -.05 + .02), V(.1 + k * .08 - .1, T + .15, .25), .02, k % 2 ? '#e8433a' : '#f28a1a');
    for (let i = 0; i < 20; i++) { const a = r() * 6.28, d = .55 + r() * .3, x = .1 + Math.cos(a) * d, z = -.05 + Math.sin(a) * d * .8; if (inHex(x, z, .88)) fir(b, x, T, z, .7, r); }
    g.add(mesh(b));
    const sb = new Builder(); for (let i = 0; i < 5; i++) sb.shape('oct1', V(i * .03, i * .08, 0), V(.07 + i * .03, .05 + i * .02, .07 + i * .03), C(['#8a8480', '#a8a4a0', '#c8c4c0'][i % 3]));
    const sm = mesh(sb); sm.position.set(.1, T + .66, -.05); g.add(sm);
    g.userData.update = t => { const k = (t * .2) % 1; sm.position.y = T + .64 + k * .12; sm.scale.setScalar(.8 + k * .5); sm.rotation.y = t * .1; };
    return g;
  }

  // Nevado de Colima: la montaña blanca con sus pinos y el albergue en las faldas
  function nevado() {
    const g = tile(Array(6).fill('grass'), 2412, { grass: { top: '#8faa6a', side: '#6f8a50' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2412);
    volcan(b, r, 0, -.1, .62, .78, { col: '#6f6a62', snow: .5 });
    for (let i = 0; i < 30; i++) { const a = r() * 6.28, d = .4 + r() * .5, x = Math.cos(a) * d, z = -.1 + Math.sin(a) * d * .85; if (!inHex(x, z, .88)) continue; fir(b, x, T + Math.max(0, .78 * (1 - d / .62)) * .6 - .02, z, .7, r); }
    b.shape('box', V(.45, T, .5), V(.18, .09, .12), C('#9a6e4a')); b.gable(.45, T + .09, .5, .2, .14, .06, C('#c8553d'), 0);
    tourists(b, r, 3, () => [.35 + r() * .1, .4]);
    g.add(mesh(b)); return g;
  }

  // Comala, el pueblo blanco: manzanas de casas blancas con teja roja, los portales con el pan y el ponche, el jardín con kiosco, la parroquia blanca y los volcanes al fondo
  function comala(seed = 2413) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const BL = '#fbfbf8', ZO = '#c8553d';
    // los dos volcanes al fondo: el de Fuego humeando y el Nevado con su nieve
    volcan(b, r, .42, -.6, .17, .3, { col: '#6a6258', smoke: true });
    volcan(b, r, .12, -.68, .13, .26, { col: '#7a7468', snow: .35 });
    // la parroquia blanca de San Miguel, con una sola torre
    templo(b, -.32, -.42, .95, 0, { col: BL, trim: '#e8e2d6', towers: 1, domeCol: BL, roof: ZO });
    // el jardín: pasto, andadores en cruz, el kiosco blanco y los árboles
    b.shape('box', V(0, T - .002, .05), V(.52, .012, .4), C('#8fbf6a'));
    franja(b, -.26, .05, .26, .05, .05, '#e6dcc6', { y: T }); franja(b, 0, -.15, 0, .25, .05, '#e6dcc6', { y: T });
    b.shape('cyl12', V(0, T, .05), V(.09, .03, .09), C('#e6dcc6')); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; b.shape('cyl6', V(Math.cos(a) * .075, T + .03, .05 + Math.sin(a) * .075), V(.005, .08, .005), C(BL)); } b.shape('cone8', V(0, T + .11, .05), V(.1, .05, .1), C(ZO));
    for (const [x, z] of [[-.17, -.07], [.17, -.07], [-.17, .17], [.17, .17]]) parkTree(b, x, z, .7, r);
    // los portales blancos con los botaneros: arcos, mesas y las canastas de pan
    for (let k = 0; k <= 6; k++) b.shape('box', V(-.3 + k * .1, T, .32), V(.02, .08, .02), C(BL));
    b.shape('box', V(0, T + .08, .32), V(.64, .03, .025), C(BL)); b.shape('box', V(0, T, .4), V(.64, .12, .1), C(BL)); b.gable(0, T + .12, .38, .66, .16, .04, C(ZO), 0);
    for (let k = 0; k < 5; k++) { const x = -.24 + k * .12; b.shape('cyl6', V(x, T, .25), V(.02, .025, .02), C('#e8433a')); b.shape('cyl6', V(x + .04, T, .25), V(.016, .03, .016), C('#c8a060')); b.shape('oct1', V(x + .04, T + .035, .25), V(.014, .008, .014), C('#c8803a')); }
    // las casas blancas con su techo de teja en las orillas
    for (const [x, z, rot] of [[-.62, -.05, Math.PI / 2], [-.62, .2, Math.PI / 2], [.6, -.05, -Math.PI / 2], [.6, .2, -Math.PI / 2], [-.55, -.3, 0], [.55, -.3, 0], [-.4, .58, Math.PI], [-.15, .6, Math.PI], [.15, .6, Math.PI], [.4, .58, Math.PI]]) if (inHex(x, z, .86)) casa(b, x, T, z, .17, .12, .09, BL, { rot, roof: ZO });
    tourists(b, r, 8, () => r() < .5 ? [(r() - .5) * .4, .05 + (r() - .5) * .25] : [(r() - .5) * .6, .3]);
    g.add(mesh(b)); return g;
  }

  // la Escultura del Pez Vela (Manzanillo): el pez vela azul gigante saltando en la bahía
  function pezVela() {
    const g = tile(COSTA, 2414, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2414);
    const AZ = '#2f6ab8', AZ2 = '#4a8ad8';
    b.shape('cyl12', V(-.1, BY, -.2), V(.16, .04, .16), C('#e8e2d6'));
    const y = BY + .04;
    bar(b, V(-.1, y, -.2), V(-.05, y + .45, -.2), .07, AZ);
    b.shape('cone4', V(-.04, y + .45, -.2), V(.012, .2, .012), C(AZ2), { rot: E(0, 0, -.2) });
    b.shape('box', V(-.13, y + .2, -.2), V(.004, .22, .12), C(AZ2), { rot: E(0, 0, .2) });
    for (const s of [-1, 1]) b.shape('cone4', V(-.1, y + .02, -.2 + s * .03), V(.01, .1, .04), C(AZ), { rot: E(s * 1.2, 0, .3) });
    for (let i = 0; i < 3; i++) b.shape('box', V(-.08, y + .1 + i * .1, -.16), V(.02, .02, .006), C('#9ac8f0'));
    for (const [x, z, c] of [[.3, .3, '#fbf6ec'], [.0, .5, '#e8433a']]) boat(b, x, WY, z, 1, c);
    sembrar(b, r, 5, 'palma', (x, z) => z < -.4 && Math.abs(x + .1) > .2);
    tourists(b, r, 5, () => [-.1 + (r() - .5) * .4, .0 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Catedral de Colima: la catedral blanca de dos torres frente al Jardín Libertad
  function catedral() {
    const g = tile(Array(6).fill('grass'), 2415, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2415);
    templo(b, 0, -.25, 1.6, 0, { col: '#fbf8f0', trim: '#e8e0cc', domeCol: '#e8b860', roof: '#c8c0b0' });
    b.shape('box', V(0, T - .002, .3), V(.9, .012, .4), C('#ddd2bc'));
    for (const [x, z] of [[-.4, .25], [.4, .25], [-.2, .5], [.2, .5]]) palm(b, x, T, z, .9, r, false);
    tourists(b, r, 8, () => [(r() - .5) * .8, .2 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Jardín Libertad: el kiosco morisco de hierro, las palmeras reales de tronco gris, los portales y la catedral blanca de dos torres
  function jardinLibertad(seed = 2416) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const HI = '#3a5a4a';
    // el jardín: cuadro de pasto con andadores en diagonal y bancas de hierro
    b.shape('box', V(0, T - .002, .02), V(.74, .012, .62), C('#7fb35a'));
    franja(b, -.36, -.28, .36, .32, .05, '#e6dcc6', { y: T }); franja(b, -.36, .32, .36, -.28, .05, '#e6dcc6', { y: T });
    // el kiosco: base de cantera, columnas de hierro, arquitos de herradura, cúpula de bulbo y su remate dorado
    b.shape('cyl12', V(0, T, .02), V(.15, .045, .15), C('#e6dcc6')); b.shape('cyl12', V(0, T + .045, .02), V(.155, .008, .155), C('#c8b898'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; b.shape('cyl6', V(Math.cos(a) * .12, T + .05, .02 + Math.sin(a) * .12), V(.007, .15, .007), C(HI)); }
    for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 6.28; for (let k = 0; k < 5; k++) { const t = (k + .5) / 5 * Math.PI * 1.2 - .1; b.shape('box', V(Math.cos(a) * .12 + Math.cos(a + 1.57) * Math.cos(t) * .045, T + .17 + Math.sin(t) * .03, .02 + Math.sin(a) * .12 + Math.sin(a + 1.57) * Math.cos(t) * .045), V(.01, .01, .01), C(HI)); } }
    b.shape('cyl12', V(0, T + .2, .02), V(.14, .012, .14), C(HI));
    b.shape('ico2', V(0, T + .21, .02), V(.13, .12, .13), C('#4a7a6a')); b.shape('cone8', V(0, T + .32, .02), V(.03, .07, .03), C('#e2ae3a'));
    // las palmeras reales: tronco gris liso, la parte verde arriba y el penacho
    const real = (x, z, h) => { b.shape('cyl6', V(x, T, z), V(.016, h, .016), C('#c8c4bc')); b.shape('cyl6', V(x, T + h, z), V(.014, .05, .014), C('#7a9a5a')); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28; b.shape('cone4', V(x + Math.cos(a) * .04, T + h + .05, z + Math.sin(a) * .04), V(.02, .09, .006), C(['#4f8f4a', '#5f9f50'][k % 2]), { rot: E(Math.sin(a) * 1.9, 0, -Math.cos(a) * 1.9), sway: .4 }); } };
    for (const [x, z] of [[-.3, -.22], [.3, -.22], [-.3, .26], [.3, .26], [-.12, -.25], [.12, .29]]) real(x, z, .4 + r() * .08);
    // los portales con arcos a dos lados y la catedral blanca al fondo
    for (const s of [-1, 1]) { const x = s * .52; b.shape('box', V(x + s * .03, T, .05), V(.08, .11, .46), C('#fbfbf8')); b.shape('box', V(x + s * .03, T + .11, .05), V(.09, .015, .47), C('#c8553d')); for (let k = 0; k <= 6; k++) b.shape('box', V(x - s * .03, T, -.17 + k * .073), V(.016, .07, .016), C('#fbfbf8')); b.shape('box', V(x - s * .03, T + .07, .05), V(.02, .03, .46), C('#fbfbf8')); }
    templo(b, 0, -.5, .85, 0, { col: '#fbfbf8', trim: '#e8e0cc', towers: 2, domeCol: '#e8e0cc', roof: '#d8d0c0' });
    tourists(b, r, 10, () => { const a = r() * 6.28, d = .2 + r() * .14; return [Math.cos(a) * d, .02 + Math.sin(a) * d * .8]; });
    g.add(mesh(b)); return g;
  }

  // La Campana: las plazas y plataformas de piedra bola, los altares redondos, la tumba de tiro con su escalera y el volcán al fondo
  function laCampana(seed = 2417) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#9aaa6a', side: '#7a8a4e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const PB = ['#a89a80', '#988a70', '#b8aa90'];
    volcan(b, r, .45, -.62, .17, .3, { col: '#6a6258', smoke: true });
    // la plaza principal: piso de tierra apisonada
    b.shape('box', V(-.05, T - .002, .0), V(.7, .012, .55), C('#c8bca0'));
    // la gran plataforma con su escalinata y el altar redondo arriba
    b.shape('frustum4', V(-.15, T, -.28), V(.42, .07, .2), C(PB[0])); b.shape('frustum4', V(-.15, T + .07, -.28), V(.32, .06, .14), C(PB[1]));
    for (let i = 0; i < 6; i++) b.shape('box', V(-.15, T + i * .022, -.17 + i * .012), V(.14, .022, .02), C('#c8bca0'));
    b.shape('cyl12', V(-.15, T + .13, -.29), V(.05, .03, .05), C(PB[2]));
    // los altares circulares de piedra, escalonados, y las estructuras rectangulares bajas
    for (const [x, z, s] of [[.25, .05, .1], [-.4, .15, .08], [.05, .25, .07]]) for (let k = 0; k < 3; k++) b.shape('cyl12', V(x, T + k * .025, z), V(s - k * .025, .025, s - k * .025), C(PB[k % 3]));
    for (const [x, z, w, d] of [[.35, -.2, .18, .12], [-.45, -.12, .1, .2], [.3, .32, .14, .1]]) { b.shape('frustum4', V(x, T, z), V(w, .05, d), C(PB[1])); b.shape('box', V(x, T + .05, z), V(w * .7, .006, d * .7), C(PB[2])); }
    // la tumba de tiro: el pozo negro con su brocal de piedra y la escalera de palo que baja
    b.shape('cyl12', V(-.3, T, .4), V(.07, .02, .07), C(PB[0])); b.shape('cyl12', V(-.3, T + .004, .4), V(.045, .02, .045), C('#1a1612'));
    for (const s of [-1, 1]) bar(b, V(-.3 + s * .015, T - .02, .4), V(-.3 + s * .015, T + .1, .37), .006, '#8a6a4a');
    for (let k = 0; k < 4; k++) b.shape('box', V(-.3, T + .01 + k * .025, .395 - k * .006), V(.03, .004, .004), C('#8a6a4a'));
    // el techito de lámina que protege otra tumba, y un perrito de barro en su pedestal
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(.5 + dx * .07, T, .2 + dz * .06), V(.008, .1, .008), C('#6a6a6a'));
    b.shape('box', V(.5, T + .1, .2), V(.18, .006, .15), C('#b8bcc0')); b.shape('cyl12', V(.5, T, .2), V(.05, .01, .05), C('#1a1612'));
    b.shape('box', V(.15, T, -.02), V(.06, .04, .06), C('#e6dcc6')); perrito(b, .15, T + .04, -.02, .6, .6);
    sembrar(b, r, 8, 'arbol', (x, z) => !inHex(x, z, .62) && z > -.4);
    tourists(b, r, 5, () => [(r() - .5) * .5, .1 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Laguna La María: la laguna redonda en el cráter viejo, rodeada de selva y cafetales, las cabañas, el muelle con lanchas y el volcán humeando detrás
  function lagunaMaria(seed = 2418) {
    const g = tile(Array(6).fill('grass'), seed, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const lx = -.05, lz = .12, rx = .38, rz = .3;
    volcan(b, r, .32, -.6, .2, .36, { col: '#5a4a42', smoke: true });
    // el borde del cráter: loma suave alrededor de la laguna
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28, x = lx + Math.cos(a) * (rx + .14), z = lz + Math.sin(a) * (rz + .14); if (inHex(x, z, .86)) b.shape('ico1', V(x, T - .04, z), V(.14, .08, .1), C(['#5f9a40', '#6aa848'][k % 2]), { rot: E(0, -a, 0) }); }
    b.shape('cyl12', V(lx, T - .004, lz), V(rx + .03, .02, rz + .03), C('#8a7a5a'));
    b.shape('cyl12', V(lx, T - .002, lz), V(rx, .02, rz), C('#3f8a8a'));
    b.shape('cyl12', V(lx + .05, T, lz - .05), V(rx * .5, .02, rz * .4), C('#4f9a98'));
    // el muelle de tablas que sí entra al agua, con las lanchas y los kayaks
    const mz = lz - rz - .06; franja(b, lx - .15, mz, lx - .15, mz + .2, .05, '#a0703f', { y: T + .005, h: .01 });
    for (let k = 0; k < 4; k++) b.shape('box', V(lx - .15 + (k % 2 ? .03 : -.03), T - .02, mz + .04 + k * .05), V(.008, .04, .008), C('#6a4a2e'));
    for (let i = 0; i < 3; i++) lancha(b, lx - .05 + i * .1, T + .008, lz - .1 + i * .06, .4 + i * .3, ['#e8433a', '#2f6fb5', '#f2c230'][i]);
    for (let i = 0; i < 2; i++) b.shape('box', V(lx + .15 + i * .08, T + .006, lz + .1), V(.025, .012, .1), C(['#f07a1a', '#3a9a6a'][i]), { rot: E(0, .4 + i, 0) });
    // las cabañas de madera con techo de teja entre los árboles
    for (const [x, z] of [[-.55, -.25], [-.4, -.42]]) { b.shape('box', V(x, T, z), V(.12, .08, .1), C('#9a6e4a')); b.gable(x, T + .08, z, .14, .12, .05, C('#c8553d'), 0); }
    // la selva y los cafetales alrededor del borde
    for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = 1.25 + r() * .5, x = lx + Math.cos(a) * rx * d, z = lz + Math.sin(a) * rz * d; if (!inHex(x, z, .86) || (z < -.4 && x > .1)) continue; if (i % 3) ceiba(b, x, T, z, .75, r); else coffee(b, x, T, z, 1.2, r); }
    tourists(b, r, 3, () => [lx - .15, mz - .04 + r() * .05]);
    g.add(mesh(b)); return g;
  }

  // la Ola Verde de Cuyutlán: la ola grande de agua verde que se enrosca antes de romper, la playa de arena negra, las palapas y la gente mirando
  function olaVerde(seed = 2419) {
    const g = tile(COSTA, seed, { beach: { top: '#5a5450', side: '#4a4440' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed), K = terreno(COSTA, seed, T);
    // la ola: perfil de rizo (rampa atrás, cresta, labio que cae hacia la playa), en tramos a lo largo de x
    const zc = .36, R = .1, yc = WY + R, VE = ['#2f8a6a', '#3a9a7a', '#4aaa8a', '#5aba9a', '#7acab0', '#a8e0d0'];
    for (let x = -.7; x <= .7; x += .1) {
      const w = .105; if (!inHex(x, zc, .82)) continue;
      const amp = 1 - Math.abs(x) * .5;
      bar(b, V(x, WY - .01, zc + R + .2), V(x, yc * 0 + WY + R * amp, zc + R), w, VE[0], .025);
      for (let k = 0; k < 9; k++) { const a0 = k / 9 * Math.PI * .95, a1 = (k + 1) / 9 * Math.PI * .95; bar(b, V(x, WY + (R + R * Math.sin(a0)) * amp, zc + R * Math.cos(a0) * amp), V(x, WY + (R + R * Math.sin(a1)) * amp, zc + R * Math.cos(a1) * amp), w, VE[Math.min(5, k)], .025); }
      b.shape('oct1', V(x, WY + R * 1.7 * amp, zc - R * .6 * amp), V(.06, .025, .03), C('#f4fbfc'), { sway: .8 });
    }
    // la espuma de la ola que ya rompió, llegando a la arena
    for (let i = 0; i < 8; i++) foam(b, -.7 + i * .2, WY + .004, .1 + r() * .08, .12, r() * .3 - .15);
    for (let i = 0; i < 10; i++) b.shape('oct1', V(-.6 + i * .13, WY + .01, .18 + (r() - .5) * .05), V(.05, .015, .03), C('#e8f6f4'));
    // la playa negra con palapas, sillas y la gente viendo la ola
    for (const [x, z] of K.pts(['beach'], 4, r, { sep: .2, aparte: ['sea'], d: .14 })) { palapa(b, x, BY, z, .9); b.shape('box', V(x + .05, BY, z + .04), V(.03, .012, .05), C('#f2c230')); }
    for (const [x, z] of K.pts(['beach'], 6, r, { sep: .08, aparte: ['sea'], d: .04 }).filter(p => !K.lejos(p[0], p[1], ['sea'], .12))) person(b, x, BY, z, PEOPLE[Math.floor(r() * 8)], r() < .4);
    // el campamento tortuguero y su letrero
    for (let k = 0; k < 6; k++) b.shape('box', V(-.55 + k * .04, BY, -.55), V(.006, .05, .006), C('#8a6a4a'));
    b.shape('box', V(-.45, BY + .04, -.55), V(.22, .004, .004), C('#8a6a4a'));
    g.add(mesh(b)); return g;
  }

  // El Chanal: la Plaza del Tiempo hundida con su altar, las plataformas de piedra bola, la escalinata de los glifos y el juego de pelota
  function chanal(seed = 2420) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#9aaa6a', side: '#7a8a4e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const PB = ['#a89a80', '#988a70', '#b8aa90'];
    // la Plaza del Tiempo: el piso claro rodeado por plataformas escalonadas en tres lados
    b.shape('box', V(0, T - .002, -.05), V(.5, .012, .42), C('#d0c4a6'));
    for (const [x, z, w, d] of [[0, -.33, .62, .12], [-.32, -.05, .12, .46], [.32, -.05, .12, .46]]) { b.shape('frustum4', V(x, T, z), V(w, .05, d), C(PB[0])); b.shape('frustum4', V(x, T + .05, z), V(w * .8, .04, d * .9), C(PB[1])); }
    // la escalinata de los glifos: escalones anchos con piedras grabadas oscuras
    for (let i = 0; i < 5; i++) { b.shape('box', V(0, T + i * .018, -.26 - i * .015), V(.3, .018, .02), C('#c8bca0')); for (let k = 0; k < 5; k++) if ((i + k) % 2) b.shape('box', V(-.12 + k * .06, T + i * .018 + .006, -.249 - i * .015), V(.026, .01, .004), C('#5a4a3a')); }
    // el altar al centro y las piedras bola sueltas
    b.shape('box', V(0, T, -.02), V(.08, .04, .08), C(PB[1])); b.shape('box', V(0, T + .04, -.02), V(.06, .02, .06), C(PB[2]));
    for (let i = 0; i < 10; i++) { const x = (r() - .5) * .9, z = (r() - .5) * .9; if (!inHex(x, z, .7) || (Math.abs(x) < .4 && z < .2 && z > -.4)) continue; b.shape('ico0', V(x, T, z), V(.025, .02, .025), C(PB[i % 3])); }
    // el juego de pelota: la cancha en I con sus dos taludes
    const bx = .25, bz = .42;
    b.shape('box', V(bx, T - .001, bz), V(.36, .012, .07), C('#d8c8a6')); for (const s of [-1, 1]) b.shape('box', V(bx + s * .16, T - .001, bz), V(.06, .012, .18), C('#d8c8a6'));
    for (const s of [-1, 1]) b.shape('frustum4', V(bx, T, bz + s * .07), V(.24, .05, .06), C(PB[s > 0 ? 0 : 2]));
    // otra plataforma con su casita de techo de palma para proteger un hallazgo
    b.shape('frustum4', V(-.38, T, .38), V(.18, .06, .14), C(PB[0]));
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(-.38 + dx * .07, T + .06, .38 + dz * .05), V(.008, .07, .008), C('#6a4a2e'));
    b.shape('cone4', V(-.38, T + .13, .38), V(.13, .05, .1), C('#d9b36a'), { rot: E(0, Math.PI / 4, 0) });
    // las plataformas de atrás: una alta escalonada con su escalinata y otra larga
    stepPyramid(b, -.45, -.48, .26, 3, .05, PB[0], { shrink: .76, temple: false });
    b.shape('frustum4', V(.45, T, -.45), V(.22, .07, .16), C(PB[2])); b.shape('frustum4', V(.45, T + .07, -.45), V(.16, .05, .11), C(PB[1]));
    for (const [x, z] of [[.55, .05], [-.58, .05]]) { b.shape('frustum4', V(x, T, z), V(.12, .05, .2), C(PB[1])); }
    sembrar(b, r, 14, 'arbol', (x, z) => !inHex(x, z, .62) && Math.hypot(x + .45, z + .48) > .2 && Math.hypot(x - .45, z + .45) > .16);
    tourists(b, r, 5, () => [(r() - .5) * .35, -.05 + (r() - .5) * .25]);
    g.add(mesh(b)); return g;
  }

  // Hacienda de San Antonio: la hacienda cafetalera de piedra volcánica con su acueducto, al pie del volcán
  function haciendaSanAntonio() {
    const g = tile(Array(6).fill('grass'), 2421, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2421);
    volcan(b, r, .4, -.6, .22, .35, { col: '#5a4a42', smoke: true });
    const ST = '#5a5652', ST2 = '#4a4642';
    b.shape('box', V(-.2, T, -.25), V(.5, .2, .2), C(ST)); b.gable(-.2, T + .2, -.25, .52, .22, .08, C('#b8432e'), 0);
    for (let k = 0; k < 5; k++) b.shape('box', V(-.4 + k * .1, T + .03, -.149), V(.05, .12, .004), C('#fbf6ec'));
    b.shape('box', V(.1, T, -.35), V(.08, .28, .08), C(ST2)); b.shape('cone4', V(.1, T + .28, -.35), V(.06, .06, .06), C('#b8432e'));
    arcos(b, -.7, .1, .2, 6, .2, ST, { depth: .05 }); b.shape('box', V(-.3, T + .2, .2), V(.8, .02, .04), C('#5fb3c8'));
    for (let i = 0; i < 16; i++) { const x = (r() - .5) * 1.4, z = .35 + r() * .35; if (inHex(x, z, .86)) coffee(b, x, T, z, 1, r); }
    g.add(mesh(b)); return g;
  }

  // el puerto de Manzanillo: las grúas de contenedores, el buque cargado y los contenedores de colores
  function puertoManzanillo() {
    const g = tile(['sea', 'sea', 'sea', 'grass', 'grass', 'grass'], 2422, { grass: { top: '#a8a49c', side: '#888480' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2422);
    const CON = ['#c8352e', '#2f6fb5', '#f2a030', '#3a9a6a', '#8a8a8a', '#e8e2d6'];
    for (let i = 0; i < 24; i++) b.shape('box', V(-.55 + (i % 6) * .11, T + Math.floor(i / 12) * .045, -.4 + Math.floor((i % 12) / 6) * .1), V(.1, .045, .06), C(CON[Math.floor(r() * 6)]));
    for (const x of [-.3, .15]) { for (const s of [-1, 1]) b.shape('box', V(x + s * .06, T, -.05), V(.02, .34, .02), C('#f2a030')); b.shape('box', V(x, T + .34, .05), V(.16, .03, .4), C('#f2a030')); }
    b.shape('box', V(-.05, WY, .35), V(.9, .08, .2), C('#2a3a4a')); for (let i = 0; i < 12; i++) b.shape('box', V(-.4 + (i % 6) * .12, WY + .08, .3 + Math.floor(i / 6) * .08), V(.1, .045, .06), C(CON[Math.floor(r() * 6)]));
    b.shape('box', V(.35, WY + .08, .35), V(.12, .12, .16), C('#fbf6ec'));
    g.add(mesh(b)); return g;
  }

  // Laguna de Carrizalillos: la laguna entre cerros de selva, las palapas de mariscos, el muelle, las lanchas y la tirolesa de torre a torre
  function carrizalillos(seed = 2423) {
    const g = tile(Array(6).fill('grass'), seed, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const lx = .02, lz = .08, rx = .42, rz = .3;
    // los cerros de selva alrededor
    for (const [x, z, s] of [[-.45, -.45, .2], [.4, -.5, .18]]) b.shape('ico2', V(x, T - .06, z), V(s * 1.2, s * 1.3, s), C('#5a9a3a'), { jitter: .08, rand: r });
    b.shape('cyl12', V(lx, T - .004, lz), V(rx + .03, .02, rz + .03), C('#a89a6a'));
    b.shape('cyl12', V(lx, T - .002, lz), V(rx, .02, rz), C('#4f9fb0'));
    // las palapas de la orilla con sus mesas, y el muelle que entra a la laguna
    for (let i = 0; i < 3; i++) { const x = lx - .25 + i * .2, z = lz - rz - .08; palapa(b, x, T, z, 1); b.shape('cyl6', V(x, T, z), V(.03, .03, .03), C('#e8e2d4')); }
    franja(b, lx + .22, lz - rz - .04, lx + .22, lz - rz + .14, .05, '#a0703f', { y: T + .005, h: .01 });
    for (let k = 0; k < 3; k++) b.shape('box', V(lx + .22 + (k % 2 ? .025 : -.025), T - .02, lz - rz + .02 + k * .05), V(.008, .04, .008), C('#6a4a2e'));
    for (let i = 0; i < 3; i++) lancha(b, lx - .1 + i * .14, T + .008, lz + .05 - i * .04, .6 + i * .5, ['#e8433a', '#f2c230', '#2fa3d9'][i]);
    // la tirolesa: dos torres de madera y el cable que cruza la laguna, con alguien colgado
    const A = V(-.48, T, .32), B = V(.48, T, -.25);
    for (const p of [A, B]) { for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(b, V(p.x + dx * .04, T, p.z + dz * .04), V(p.x + dx * .015, T + .3, p.z + dz * .015), .008, '#8a6a4a'); b.shape('box', V(p.x, T + .29, p.z), V(.05, .012, .05), C('#a0703f')); }
    bar(b, V(A.x, T + .3, A.z), V(B.x, T + .24, B.z), .003, '#3a3a3a');
    const t = .4; person(b, A.x + (B.x - A.x) * t, T + .3 - .06 * t - .07, A.z + (B.z - A.z) * t, '#e8433a');
    // la selva en las orillas
    for (let i = 0; i < 22; i++) { const a = r() * 6.28, d = 1.18 + r() * .5, x = lx + Math.cos(a) * rx * d, z = lz + Math.sin(a) * rz * d; if (inHex(x, z, .86) && z > lz - rz - .02 && Math.hypot(x - A.x, z - A.z) > .08 && Math.hypot(x - B.x, z - B.z) > .08) ceiba(b, x, T, z, .75, r); }
    tourists(b, r, 4, () => [lx - .25 + r() * .4, lz - rz - .14]);
    g.add(mesh(b)); return g;
  }

  // Boca de Pascuales: las olas grandes de la playa de arena negra, los surfistas y la enramada
  function pascuales() {
    const g = tile(COSTA, 2424, { beach: { top: '#5a5450', side: '#4a4440' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2424);
    for (let i = 0; i < 4; i++) b.shape('box', V(.1, WY + .02 + (i === 1 ? .04 : 0), .15 + i * .15), V(1, .03 + (i === 1 ? .04 : 0), .04), C('#f4fbfc'), { rot: E(0, .1, 0) });
    palapa(b, -.35, BY, -.4, 1.6);
    for (let k = 0; k < 4; k++) b.shape('box', V(-.1 + k * .1, BY, -.25), V(.025, .14, .006), C(['#e8433a', '#f2c230', '#2fa3d9', '#fbf6ec'][k]), { rot: E(.25, 0, 0) });
    sembrar(b, r, 4, 'palma', (x, z) => z < -.5);
    g.add(mesh(b));
    const surfers = [0, 1].map(i => { const sb = new Builder(); sb.shape('box', V(0, 0, 0), V(.025, .008, .08), C(['#f2c230', '#e8433a'][i])); sb.shape('box', V(0, .008, 0), V(.012, .04, .012), C('#2a2a2a')); sb.shape('oct1', V(0, .055, 0), V(.01, .01, .01), C('#c68a5a')); const m = mesh(sb); g.add(m); return m; });
    g.userData.update = t => surfers.forEach((m, i) => { const k = (t * .08 + i / 2) % 1; m.position.set(-.5 + k * 1, WY + .04 + Math.sin(k * 9) * .02, .3 + i * .12); m.rotation.y = Math.PI / 2 - .3; });
    return g;
  }

  // Suchitlán: el pueblo de los mascareros, las casas de adobe con las máscaras de la danza colgadas, el taller tallando madera, la capilla y los cafetales
  function suchitlan(seed = 2425) {
    const g = tile(Array(6).fill('grass'), seed, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const MAS = ['#8a5a2a', '#c8352e', '#2a2a2a', '#f2c230', '#e8e2d4', '#3a7a4a'];
    // la calle empedrada
    b.shape('box', V(0, T - .002, .05), V(2 * halfW(.05, .9), .012, .16), C('#b8ac98'));
    // la capilla blanca al fondo de la calle
    templo(b, 0, -.48, .8, 0, { col: '#fbfbf8', trim: '#e8e2d6', towers: 1, domeCol: '#c8553d' });
    // una máscara: cara tallada, ojos, y orejas o cuernos según el animal
    const mascara = (x, y, z, rot, k) => {
      const c = Math.cos(rot), s = Math.sin(rot);
      b.shape('oct1', V(x, y, z), V(.022, .028, .008), C(MAS[k % MAS.length]), { rot: E(0, rot, 0) });
      for (const e of [-1, 1]) b.shape('box', V(x + c * e * .008 + s * .006, y + .006, z - s * e * .008 + c * .006), V(.006, .004, .002), C(k % 6 === 4 ? '#2a2a2a' : '#fbf6ec'), { rot: E(0, rot, 0) });
      for (const e of [-1, 1]) b.shape('cone4', V(x + c * e * .016, y + .025, z - s * e * .016), V(.005, k % 2 ? .025 : .014, .004), C(k % 2 ? '#e8dcc4' : MAS[k % MAS.length]), { rot: E(0, rot, e * (k % 2 ? .2 : .5)) });
    };
    // las casas de adobe con teja y su pared llena de máscaras viendo a la calle
    for (const [x, z, rot] of [[-.45, -.17, 0], [-.15, -.17, 0], [.3, -.17, 0], [-.4, .27, Math.PI], [-.1, .27, Math.PI], [.38, .27, Math.PI]]) {
      if (!inHex(x, z, .86)) continue;
      casa(b, x, T, z, .22, .14, .1, ['#e8d4b0', '#f2e6cc', '#d8b890'][Math.floor(r() * 3)], { rot, roof: '#b8432e', door: false });
      const f = rot ? -1 : 1, fz = z + f * .072;
      for (let k = 0; k < 6; k++) mascara(x - .08 + (k % 3) * .08, T + .035 + Math.floor(k / 3) * .04, fz, rot, k + Math.floor(r() * 6));
    }
    // el taller del mascarero: el tejabán, la mesa de trabajo, los troncos y las máscaras a medio pintar
    const tx = .6, tz = .5;
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (inHex(tx + dx * .08, tz + dz * .06, .9)) b.shape('box', V(tx + dx * .08, T, tz + dz * .06), V(.01, .1, .01), C('#6a4a2e'));
    b.shape('box', V(tx, T + .1, tz), V(.2, .008, .16), C('#b8432e'));
    b.shape('box', V(tx, T + .04, tz), V(.12, .008, .06), C('#a0703f')); for (let k = 0; k < 3; k++) mascara(tx - .03 + k * .03, T + .05, tz, 0, k + 2);
    for (let k = 0; k < 3; k++) b.shape('cyl6', V(tx - .1 + k * .05, T, tz + .1), V(.018, .05, .018), C('#c8a070'), { rot: E(Math.PI / 2, k, 0) });
    person(b, tx + .05, T, tz - .03, '#3a3a3a', true);
    // los danzantes con máscara en la calle
    for (let i = 0; i < 3; i++) { const x = -.25 + i * .22; person(b, x, T, .05, ['#c8352e', '#2a2a2a', '#8a5a2a'][i]); mascara(x, T + .058, .062, 0, i * 2 + 1); }
    // cafetales y árboles en las orillas
    for (let i = 0; i < 14; i++) { const x = (r() - .5) * 1.6, z = (r() - .5) * 1.5; if (!inHex(x, z, .86) || Math.abs(z - .05) < .4 || (z < -.3 && Math.abs(x) < .3)) continue; if (i % 3) coffee(b, x, T, z, 1.3, r); else parkTree(b, x, z, .8, r); }
    g.add(mesh(b)); return g;
  }

  return {
    salinas, tuba, limonar, perritos, panComala, pescaDeportiva,
    volcanFuego, nevado, comala, pezVela, catedral, jardinLibertad, laCampana, lagunaMaria,
    olaVerde, chanal, haciendaSanAntonio, puertoManzanillo, carrizalillos, pascuales, suchitlan,
  };
});
