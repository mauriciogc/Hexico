// Sonora: medianos y pro. Se registra como «son».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { agave, house, cow, saguaro, barrel, palm, palapa, boat, foam } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const DESIERTO = { grass: { top: '#d8b888', side: '#b89868' } };
const LAVA = { grass: { top: '#5a4a42', side: '#4a3a34' } };
const COSTA = ['sea', 'sea', 'sea', 'beach', 'beach', 'beach'];

registrar('son', ctx => {
  const { tile, mesh, T } = ctx;
  const { franja, parkTree, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, volcan, laguna, estatua, lancha, faro, sembrar, barranca } = estadoKit(T);
  const WY = T * .35, BY = T * .62;

  // ================= MEDIANOS =================

  // tallas de palo fierro: el artesano seri tallando animales del desierto en madera oscura, y sus piezas
  function paloFierro(seed = 3001) {
    const g = tile(Array(6).fill('grass'), seed, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.gable(-.3, T + .1, -.35, .3, .24, .1, C('#c8a860'), 0); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(-.3 + dx * .13, T, -.35 + dz * .1), V(.012, .1, .012), C('#8a6a4a'));
    const W = '#4a3428', W2 = '#6a4a38';
    b.shape('box', V(.1, T, -.1), V(.4, .06, .14), C('#a0703f'));
    b.shape('ico1', V(-.02, T + .08, -.1), V(.03, .02, .05), C(W)); b.shape('cone4', V(-.02, T + .1, -.06), V(.006, .03, .01), C(W)); // la tortuga / el delfín
    b.shape('ico1', V(.08, T + .085, -.1), V(.02, .03, .02), C(W2)); b.shape('box', V(.08, T + .12, -.1), V(.004, .03, .004), C(W2)); // el correcaminos
    b.shape('ico1', V(.2, T + .08, -.1), V(.04, .02, .025), C(W)); b.shape('cone4', V(.24, T + .085, -.1), V(.005, .03, .005), C(W), { rot: E(0, 0, -1.2) });
    person(b, -.3, T, -.3, '#2f6fb5'); b.shape('box', V(-.27, T + .03, -.27), V(.03, .015, .03), C(W));
    for (let i = 0; i < 6; i++) { const x = -.4 + i * .16, z = .3; b.shape('box', V(x, T, z), V(.1, .03, .08), C('#e8dcc4')); b.shape('ico1', V(x, T + .05, z), V(.03, .02, .03), C(i % 2 ? W : W2)); }
    sembrar(b, r, 8, 'sahuaro', (x, z) => z > .45 || x > .55);
    g.add(mesh(b)); return g;
  }

  // coyotas: la panadería de las coyotas rellenas de piloncillo, el horno y las bolsas de papel
  function coyotas(seed = 3002) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.15, T, -.42, .5, .2, .14, '#e8d8b8', { rot: 0, wins: 2, flat: true });
    b.shape('cyl12', V(.4, T, -.3), V(.12, .08, .12), C('#a85a3a')); b.shape('ico2', V(.4, T + .08, -.3), V(.12, .08, .12), C('#b8643a')); smoke(b, .4, T + .18, -.3, r, 3);
    for (const [x, z] of [[-.35, .05], [0, .05], [.35, .1], [-.2, .38], [.15, .38]]) { b.shape('box', V(x, T, z), V(.22, .06, .12), C('#a0703f')); for (let k = 0; k < 6; k++) b.shape('cyl12', V(x - .07 + (k % 3) * .07, T + .06, z - .03 + Math.floor(k / 3) * .06), V(.028, .006, .028), C('#e8c890')); }
    people(b, 5, r, i => [[-.35, .18], [.05, .18], [.3, .25], [-.2, .52], [.5, -.1, true]][i]);
    g.add(mesh(b)); return g;
  }

  // carrito de hot dogs sonorenses: el carrito con la plancha, los dogos envueltos en tocino y la gente de noche
  function hotdogs(seed = 3003) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (const [x, z] of [[-.25, -.05], [.3, .15]]) { b.shape('box', V(x, T + .03, z), V(.26, .1, .14), C('#fbf6ec')); b.shape('box', V(x, T + .13, z), V(.26, .006, .14), C('#8a8a8a')); for (let k = 0; k < 6; k++) b.shape('box', V(x - .1 + k * .04, T + .136, z), V(.03, .012, .015), C('#c8743a')); for (const s of [-1, 1]) b.shape('cyl12', V(x + s * .1, T + .02, z + .07), V(.025, .006, .025), C('#3a3a3a'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(x, T + .28, z), V(.3, .01, .18), C('#e8433a')); for (const s of [-1, 1]) b.shape('box', V(x + s * .13, T + .13, z), V(.006, .15, .006), C('#5a5a5a')); for (let k = 0; k < 5; k++) b.shape('oct1', V(x - .12 + k * .06, T + .27, z + .09), V(.008, .008, .008), C('#fff1b8')); smoke(b, x, T + .16, z, r, 2); }
    people(b, 8, r, i => [[-.3, .1], [-.15, .1], [-.35, -.2], [.25, .3], [.4, .3], [.35, .0], [.0, .4], [-.5, .3]][i]);
    g.add(mesh(b)); return g;
  }

  // campos de trigo del Valle del Yaqui: el trigo dorado en franjas, la trilladora y el canal de riego
  function trigo(seed = 3004) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#d8b868', side: '#b8984e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.74; z <= .74; z += .12) { const hw = halfW(z, .9) - .04; if (Math.abs(z) < .1) continue; b.shape('box', V(0, T, z), V(hw * 2, .04, .1), C(Math.round(z * 10) % 2 ? '#e8c860' : '#d8b050'), { sway: .15 }); }
    b.shape('box', V(0, T - .002, 0), V(1.8, .012, .08), C('#5fb3c8'));
    b.shape('box', V(-.2, T + .03, .25), V(.14, .1, .2), C('#3a8a3a')); b.shape('box', V(-.2, T + .13, .2), V(.08, .06, .07), C('#cfe6ee')); b.shape('box', V(-.2, T + .04, .37), V(.22, .03, .04), C('#c8c040'));
    for (let k = 0; k < 4; k++) b.shape('cyl12', V(.4 + (k % 2) * .08, T, -.3 + Math.floor(k / 2) * .08), V(.035, .03, .035), C('#e8c860'), { rot: E(Math.PI / 2, 0, 0) });
    g.add(mesh(b)); return g;
  }

  // viñedos de uva de mesa (Hermosillo): las parras en emparrado alto y los cortadores con las cajas
  function uvas(seed = 3005) {
    const g = tile(Array(6).fill('grass'), seed, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.6; z <= .3; z += .18) { const hw = halfW(z, .86) - .08; for (let x = -hw; x <= hw; x += .2) for (const dz of [-.05, .05]) b.shape('box', V(x, T, z + dz), V(.008, .1, .008), C('#8a6a4a')); b.shape('box', V(0, T + .1, z), V(hw * 2, .02, .14), C('#5f8f3a'), { sway: .2 }); for (let x = -hw + .05; x < hw; x += .1) b.shape('box', V(x, T + .07, z + (r() - .5) * .08), V(.018, .03, .014), C(['#6a2a5a', '#8ab040'][Math.floor(r() * 2)])); }
    for (let k = 0; k < 8; k++) b.shape('box', V(-.35 + (k % 4) * .07, T + Math.floor(k / 4) * .04, .55), V(.06, .04, .05), C('#fbf6ec'));
    people(b, 3, r, i => [[-.2, .0, true], [.2, -.2, true], [.3, .5]][i]);
    g.add(mesh(b)); return g;
  }

  // danza del venado: el danzante yaqui con la cabeza de venado y las sonajas, los músicos con tambor de agua y raspador
  function danzaVenado(seed = 3006) {
    const g = tile(Array(6).fill('grass'), seed, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.gable(-.3, T + .14, -.35, .5, .3, .1, C('#c8a860'), 0); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(-.3 + dx * .23, T, -.35 + dz * .13), V(.012, .14, .012), C('#8a6a4a'));
    for (let i = 0; i < 3; i++) { const x = -.45 + i * .1; person(b, x, T, -.4, '#fbfbf8', true); } b.shape('cyl12', V(-.25, T, -.35), V(.04, .03, .04), C('#8a6a4a')); b.shape('cyl12', V(-.25, T + .03, -.35), V(.03, .006, .03), C('#5fb3c8'));
    tourists(b, r, 10, () => { const a = r() * Math.PI * 2; return [Math.cos(a) * .45, .1 + Math.sin(a) * .35]; });
    sembrar(b, r, 4, 'sahuaro', (x, z) => z > .55 || x > .6);
    g.add(mesh(b));
    const db = new Builder();
    db.shape('cyl6', V(0, 0, 0), V(.016, .045, .016), C('#fbfbf8')); db.shape('box', V(0, .01, 0), V(.04, .02, .03), C('#8a5a3a'));
    db.shape('oct1', V(0, .057, 0), V(.012, .012, .012), C('#a86a3a')); db.shape('box', V(0, .075, .01), V(.02, .018, .03), C('#a87a4a'));
    for (const s of [-1, 1]) { bar(db, V(s * .006, .085, 0), V(s * .03, .12, -.01), .004, '#e8dcc4'); bar(db, V(s * .02, .105, -.005), V(s * .04, .11, .01), .003, '#e8dcc4'); }
    const deer = mesh(db); g.add(deer);
    g.userData.update = t => { deer.position.set(Math.sin(t * .8) * .15, T + Math.abs(Math.sin(t * 5)) * .02, .1 + Math.cos(t * .6) * .1); deer.rotation.y = Math.sin(t * 1.2) * .8; };
    return g;
  }

  // ================= PRO =================

  // El Pinacate: el gran cráter El Elegante en el campo de lava negra, con los conos de ceniza
  function pinacate() {
    const g = tile(Array(6).fill('grass'), 3011, LAVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3011);
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; b.shape('ico1', V(Math.cos(a) * .42, T - .02, Math.sin(a) * .38), V(.14, .1, .12), C(['#6a5a50', '#7a6a5e'][i % 2]), { jitter: .1, rand: r }); }
    b.shape('cyl12', V(0, T - .002, 0), V(.36, .012, .32), C('#c8b088'));
    for (const [x, z, s] of [[.55, -.45, .14], [-.5, .5, .11], [.45, .5, .09]]) volcan(b, r, x, z, s, s * 1.2, { col: '#4a3a32' });
    for (let i = 0; i < 8; i++) saguaro(b, (r() - .5) * .5, T, (r() - .5) * .4, .8, r);
    tourists(b, r, 3, () => [.0, .4]);
    g.add(mesh(b)); return g;
  }

  // Gran Desierto de Altar: el mar de dunas doradas junto al volcán negro del Pinacate
  function dunasAltar() {
    const g = tile(Array(6).fill('grass'), 3012, { grass: { top: '#e8c890', side: '#c8a870' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3012);
    volcan(b, r, -.45, -.5, .25, .3, { col: '#3a3230' });
    for (let i = 0; i < 7; i++) { const x = -.3 + (i % 3) * .4 + (r() - .5) * .1, z = -.2 + Math.floor(i / 3) * .4; b.shape('ico2', V(x, T - .02, z), V(.3, .2, .18), C(['#e0bc80', '#d8b070', '#e8c890'][i % 3]), { rot: E(0, .5, 0) }); b.shape('box', V(x + .03, T + .12, z), V(.28, .008, .02), C('#f0d8a8'), { rot: E(0, .5, .25) }); }
    g.add(mesh(b)); return g;
  }

  // San Carlos: el cerro Tetakawi de dos picos sobre la bahía turquesa con los veleros
  function sanCarlos() {
    const g = tile(['sea', 'sea', 'sea', 'beach', 'grass', 'beach'], 3013, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3013);
    for (const [x, h] of [[-.35, .55], [-.15, .48]]) b.shape('cone6', V(x, T, -.5), V(.18, h, .16), C(['#8a6a5a', '#9a7a6a'][x < -.2 ? 0 : 1]), { rot: E(0, .5, 0) });
    b.shape('ico2', V(-.25, T - .05, -.5), V(.4, .15, .25), C('#8a7a6a'));
    sembrar(b, r, 6, 'sahuaro', (x, z) => z < -.2 && Math.abs(x + .25) > .35);
    g.add(mesh(b));
    const boats = [0, 1, 2].map(i => { const vb = new Builder(); vb.shape('box', V(0, 0, 0), V(.03, .02, .1), C('#fbf6ec')); vb.shape('box', V(0, .02, 0), V(.004, .14, .004), C('#5a4632')); vb.shape('cone4', V(0, .03, .015), V(.004, .12, .05), C(['#fbf6ec', '#e8433a', '#2fa3d9'][i])); const m = mesh(vb); g.add(m); return m; });
    g.userData.update = t => boats.forEach((m, i) => { const a = t * .1 + i * 2.1; m.position.set(.2 + Math.cos(a) * .3, WY + .01, .3 + Math.sin(a) * .2); m.rotation.y = -a; });
    return g;
  }

  // Bahía de Kino e Isla Tiburón: la isla grande frente a la playa, las pangas y la casita del museo seri
  function kino() {
    const g = tile(COSTA, 3014, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3014);
    b.shape('ico2', V(.25, WY - .05, .45), V(.35, .2, .2), C('#9a7a5a'), { jitter: .08, rand: r });
    for (let i = 0; i < 4; i++) palapa(b, -.5 + i * .25, BY, -.3, .8);
    for (const [x, z, c] of [[-.2, .1, '#fbf6ec'], [.0, .2, '#2fa3d9']]) boat(b, x, WY, z, 1, c);
    b.shape('box', V(-.45, BY, -.55), V(.18, .1, .12), C('#e8dcc4'));
    for (let i = 0; i < 4; i++) foam(b, (r() - .5) * .8, WY + .004, .2 + r() * .2, .08, r());
    sembrar(b, r, 4, 'sahuaro', (x, z) => z < -.5 && x > -.3);
    g.add(mesh(b)); return g;
  }

  // Álamos: el pueblo colonial de portales y casonas encaladas, con la parroquia de la Purísima Concepción
  function alamos() {
    const g = tile(Array(6).fill('grass'), 3015, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3015);
    templo(b, 0, -.4, 1.1, 0, { col: '#fbfbf8', trim: '#e8e2d6', towers: 1, domeCol: '#c8a868' });
    arcos(b, -.7, -.2, .45, 4, .14, '#fbfbf8', { depth: .04 }); arcos(b, .2, .7, .45, 4, .14, '#f2e6cc', { depth: .04 });
    b.shape('box', V(-.45, T, .55), V(.5, .14, .12), C('#fbfbf8')); b.shape('box', V(.45, T, .55), V(.5, .14, .12), C('#f2e6cc'));
    b.shape('cyl12', V(0, T, .05), V(.12, .03, .12), C('#e6dcc6')); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('cyl6', V(Math.cos(a) * .09, T + .03, .05 + Math.sin(a) * .09), V(.006, .1, .006), C('#3a3a3a')); } b.shape('ico1', V(0, T + .14, .05), V(.1, .05, .1), C('#3a5a3a'));
    sembrar(b, r, 6, 'arbol', (x, z) => Math.hypot(x, z - .05) > .2 && z > -.2 && z < .35);
    tourists(b, r, 6, () => [(r() - .5) * .8, .1 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Catedral de Hermosillo: la catedral blanca de dos torres frente a la Plaza Zaragoza con su kiosko
  function catedral() {
    const g = tile(Array(6).fill('grass'), 3016, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3016);
    templo(b, 0, -.25, 1.6, 0, { col: '#fbfbf8', trim: '#f2e6cc', domeCol: '#e8e2d6', roof: '#c8c4bc', tall: 1.05 });
    b.shape('box', V(0, T - .002, .3), V(.9, .012, .4), C('#ddd2bc'));
    b.shape('cyl12', V(0, T, .35), V(.12, .03, .12), C('#e6dcc6')); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('cyl6', V(Math.cos(a) * .09, T + .03, .35 + Math.sin(a) * .09), V(.006, .1, .006), C('#fbf6ec')); } b.shape('ico2', V(0, T + .14, .35), V(.11, .06, .11), C('#c8a868'));
    for (const [x, z] of [[-.45, .25], [.45, .25], [-.3, .55], [.3, .55]]) palm(b, x, T, z, 1, r, false);
    tourists(b, r, 6, () => [(r() - .5) * .8, .2 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Cerro de la Campana: el cerro sobre Hermosillo con su mirador, la bandera y las antenas
  function cerroCampana() {
    const g = tile(Array(6).fill('grass'), 3017, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3017);
    b.shape('ico2', V(0, T - .1, -.15), V(.6, .45, .45), C('#a8846a'), { jitter: .05, rand: r });
    b.shape('box', V(0, T + .33, -.15), V(.2, .03, .14), C('#e6e0d2'));
    b.shape('cyl12', V(.08, T + .36, -.15), V(.008, .3, .008), C('#d8dce2')); for (const [k, col] of [[0, '#2a8a4a'], [1, '#fbf6ec'], [2, '#c8352e']]) b.shape('box', V(.11 + k * .06, T + .6, -.15), V(.06, .1, .004), C(col), { sway: .6 });
    for (let k = 0; k < 2; k++) b.shape('box', V(-.1 + k * .06, T + .33, -.25), V(.006, .2, .006), C('#c8352e'));
    for (let i = 0; i < 8; i++) b.shape('box', V(.3 - i * .03, T + .02 + i * .04, .3 - i * .05), V(.06, .02, .04), C('#d8ccb2'));
    for (let i = 0; i < 12; i++) { const x = (r() - .5) * 1.5, z = .35 + r() * .4; if (inHex(x, z, .86)) house(b, x, T, z, .1, .08, .07, ['#e8dcc4', '#d8c8a8', '#f6d36b', '#fbf6ec'][i % 4], 0, r); }
    g.add(mesh(b)); return g;
  }

  // Puerto Peñasco: la playa ancha con el malecón, las pangas camaroneras y el cerro de la Ballena
  function penasco() {
    const g = tile(COSTA, 3018, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3018);
    b.shape('ico2', V(-.45, BY - .05, -.45), V(.25, .2, .2), C('#8a7a6a'));
    faro(b, -.45, -.45, .2, { a: '#fbf6ec', c: '#c8352e' }); // el faro en el cerro
    for (let i = 0; i < 6; i++) { b.shape('cyl6', V(-.1 + i * .12, BY, -.15), V(.004, .09, .004), C('#5a4632')); b.shape('cone8', V(-.1 + i * .12, BY + .08, -.15), V(.06, .02, .06), C(['#e8433a', '#2fa3d9', '#f2c230'][i % 3])); }
    for (const [x, z, c] of [[.3, .3, '#fbf6ec'], [.0, .45, '#c8352e']]) boat(b, x, WY, z, 1, c);
    for (let i = 0; i < 4; i++) foam(b, (r() - .5) * .8, WY + .004, .2 + r() * .3, .08, r());
    tourists(b, r, 5, () => [(r() - .5) * .8, -.05]);
    g.add(mesh(b)); return g;
  }

  // Cañón del Nacapule: el cañón angosto con palmas nativas y el ojo de agua escondido entre la roca roja
  function nacapule() {
    const g = tile(Array(6).fill('grass'), 3019, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3019);
    barranca(b, -1, .28, .26, ['#a8644a', '#98543a', '#b8745a']); barranca(b, 1, .28, .26, ['#a8644a', '#98543a', '#b8745a']);
    laguna(b, 0, .1, .12, .18, { col: '#4fa8a0', shore: '#8a7a5a' });
    for (let i = 0; i < 6; i++) palm(b, (r() - .5) * .25, T, -.5 + i * .2, .9, r, false);
    tourists(b, r, 3, () => [(r() - .5) * .15, .4]);
    g.add(mesh(b)); return g;
  }

  // Misión de Caborca: el templo de la misión con sus torres, la fachada blanca y el desierto alrededor
  function caborca() {
    const g = tile(Array(6).fill('grass'), 3020, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3020);
    templo(b, 0, -.2, 1.3, 0, { col: '#f2ece0', trim: '#d8c8a8', towers: 2, domeCol: '#e8dcc4' });
    b.shape('box', V(0, T - .002, .3), V(.7, .012, .4), C('#c8b090'));
    sembrar(b, r, 10, 'sahuaro', (x, z) => Math.abs(x) > .45 || z > .5);
    tourists(b, r, 4, () => [(r() - .5) * .5, .2 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Magdalena de Kino: la plaza con la cripta del padre Kino a la vista y el templo de Santa María Magdalena
  function magdalena() {
    const g = tile(Array(6).fill('grass'), 3021, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3021);
    templo(b, 0, -.45, 1, 0, { col: '#fbfbf8', trim: '#e8e2d6', towers: 1, domeCol: '#e8b860' });
    b.shape('cyl12', V(0, T, .1), V(.2, .03, .2), C('#d8ccb2'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('cyl6', V(Math.cos(a) * .17, T + .03, .1 + Math.sin(a) * .17), V(.01, .14, .01), C('#e8e2d6')); }
    b.shape('ico2', V(0, T + .17, .1), V(.2, .08, .2), C('#e8e2d6'));
    b.shape('cyl12', V(0, T - .002, .1), V(.12, .03, .12), C('#5a5048')); b.shape('box', V(0, T, .1), V(.08, .02, .04), C('#e8dcc0'));
    sembrar(b, r, 6, 'arbol', (x, z) => Math.hypot(x, z - .1) > .3 && z > -.25);
    tourists(b, r, 6, () => { const a = r() * Math.PI * 2; return [Math.cos(a) * .3, .1 + Math.sin(a) * .25]; });
    g.add(mesh(b)); return g;
  }

  // Guaymas: el malecón con la estatua del pescador, la catedral de San Fernando y los barcos camaroneros
  function guaymas() {
    const g = tile(['sea', 'sea', 'sea', 'grass', 'grass', 'grass'], 3022, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3022);
    templo(b, -.25, -.45, .8, 0, { col: '#fbf6ec', towers: 2, domeCol: '#c8a868' });
    b.shape('box', V(0, T - .002, -.12), V(1.4, .012, .14), C('#e6e0d2'));
    estatua(b, .35, -.15, .6, { col: '#4a5a5a', arm: .6 });
    for (const [x, z] of [[.1, .3], [-.3, .4]]) { b.shape('box', V(x, WY - .01, z), V(.09, .05, .26), C('#2f6fb5'), { rot: E(0, .5, 0) }); b.shape('box', V(x, WY + .04, z), V(.06, .05, .07), C('#fbf6ec'), { rot: E(0, .5, 0) }); b.shape('box', V(x, WY + .04, z), V(.006, .18, .006), C('#5a5a5a')); }
    for (let i = 0; i < 4; i++) palm(b, -.55 + i * .3, T, -.2, .8, r, false);
    tourists(b, r, 5, () => [(r() - .5) * 1, -.12]);
    g.add(mesh(b)); return g;
  }

  // el bosque de sahuaros: los sahuaros gigantes de muchos brazos en el desierto, con el atardecer
  function sahuaros() {
    const g = tile(Array(6).fill('grass'), 3023, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3023);
    for (let i = 0; i < 16; i++) { const x = (r() - .5) * 1.6, z = (r() - .5) * 1.4; if (inHex(x, z, .86)) saguaro(b, x, T, z, 1.6 + r() * .8, r); }
    for (let i = 0; i < 8; i++) { const x = (r() - .5) * 1.6, z = (r() - .5) * 1.4; if (inHex(x, z, .86)) barrel(b, x, T, z, 1.2, r); }
    b.shape('ico1', V(.0, T + .02, .1), V(.012, .02, .03), C('#6a5a4a')); b.shape('box', V(.0, T + .03, .13), V(.004, .02, .004), C('#6a5a4a'));
    g.add(mesh(b)); return g;
  }

  // las dunas de Los Algodones: las dunas blancas que llegan hasta el mar azul, con las palapas
  function algodones() {
    const g = tile(COSTA, 3024, { beach: { top: '#f4ecd8', side: '#d8ccb0' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3024);
    for (let i = 0; i < 4; i++) b.shape('ico2', V(-.5 + i * .3, BY - .02, -.45), V(.22, .14, .14), C(['#f4ecd8', '#ece2c8'][i % 2]));
    for (let i = 0; i < 4; i++) palapa(b, -.4 + i * .25, BY, -.1, .8);
    for (let i = 0; i < 5; i++) foam(b, (r() - .5) * 1, WY + .004, .3 + r() * .3, .08, r());
    tourists(b, r, 4, () => [(r() - .5) * .8, .0]);
    g.add(mesh(b)); return g;
  }

  // Arizpe (Ruta del Río Sonora): el templo de la Asunción con su torre, las casas de adobe con portal, el río entre álamos y las huertas de nogal
  function arizpe(seed = 3025) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#a8aa72', side: '#888a56' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // el río: tramos de agua que serpentean de un borde al otro, con su orilla de arena
    const RIO = []; for (let k = 0; k <= 14; k++) { const z = -.82 + k * .118; RIO.push([.32 + Math.sin(k * .7) * .12, z]); }
    for (let k = 0; k < RIO.length - 1; k++) { const [x0, z0] = RIO[k], [x1, z1] = RIO[k + 1]; if (!inHex((x0 + x1) / 2, (z0 + z1) / 2, .9)) continue; franja(b, x0, z0, x1, z1, .19, '#d8c49a', { h: .012, y: T - .004 }); franja(b, x0, z0, x1, z1, .12, '#5fa8c0', { h: .012, y: T - .002 }); }
    const lejosRio = (x, z, d) => RIO.every(([rx, rz]) => Math.hypot(x - rx, z - rz) > d);
    // los álamos a lo largo del río: troncos claros, copas altas amarillo verdosas
    for (let k = 0; k < RIO.length; k++) for (const s of [-1, 1]) { const [x, z] = RIO[k], px = x + s * (.15 + r() * .05); if (!inHex(px, z, .86) || r() < .35) continue; b.shape('trunk', V(px, T, z), V(.014, .12, .014), C('#c8c0a8')); b.shape('oct1', V(px, T + .17, z), V(.05, .1, .05), C(['#b8c860', '#a8b850', '#c8c870'][k % 3]), { sway: .4 }); }
    // el templo de la Asunción: nave de adobe encalado, torre de un lado con su campanario y el atrio con barda
    templo(b, -.3, -.35, 1, 0, { col: '#ece2cc', trim: '#c8b090', towers: 1, dome: false, roof: '#a89478' });
    b.shape('box', V(-.3, T - .002, -.08), V(.38, .012, .2), C('#d8c8a8'));
    for (const [x, z, w, d] of [[-.3, .02, .38, .02], [-.49, -.08, .02, .2], [-.11, -.08, .02, .2]]) if (!(w > .1 && false)) b.shape('box', V(x, T, z), V(w, .035, d), C('#e0d4b8'));
    // las casas de adobe con portal de vigas, en la calle de enfrente
    for (const [x, z, c] of [[-.6, .25, '#e8dcc0'], [-.42, .27, '#d8b890'], [-.24, .25, '#f2e6cc'], [-.5, .5, '#e0c8a0'], [-.32, .52, '#ecd8b8']]) {
      if (!inHex(x, z, .86)) continue;
      b.shape('box', V(x, T, z), V(.15, .08, .1), C(c)); b.shape('box', V(x, T + .08, z), V(.16, .012, .11), C(C(c).multiplyScalar(.85)));
      for (let k = -1; k <= 1; k++) b.shape('box', V(x + k * .065, T + .085, z + .052), V(.006, .006, .02), C('#6a4a2e'));
      b.shape('box', V(x, T + .07, z + .07), V(.16, .006, .04), C('#8a6a48')); for (const s of [-1, 1]) b.shape('box', V(x + s * .07, T, z + .088), V(.008, .07, .008), C('#6a4a2e'));
      b.shape('box', V(x + .03, T, z + .051), V(.03, .055, .004), C('#5a3a26'));
    }
    // la huerta de nogales del otro lado del río, en hileras, y una milpa de trigo
    for (let x = .55; x <= .75; x += .1) for (let z = -.45; z <= .2; z += .13) { if (!inHex(x, z, .86) || !lejosRio(x, z, .17)) continue; b.shape('trunk', V(x, T, z), V(.012, .06, .012), C('#6a5a44')); b.shape('oct1', V(x, T + .09, z), V(.055, .045, .055), C('#5f8a4a')); }
    b.shape('box', V(-.05, T - .002, .55), V(.3, .016, .18), C('#d8b860')); for (let k = 0; k < 5; k++) b.shape('box', V(-.05, T + .008, .48 + k * .035), V(.28, .006, .006), C('#c8a050'));
    // cerros bajos al fondo y la gente en el atrio
    for (const [x, z, s] of [[-.6, -.6, .14], [.05, -.72, .12]]) if (inHex(x, z, .9)) b.shape('ico1', V(x, T - .04, z), V(s * 1.6, s, s), C('#a89a70'), { jitter: .12, rand: r });
    tourists(b, r, 5, () => [-.3 + (r() - .5) * .3, -.08 + (r() - .5) * .1]);
    g.add(mesh(b)); return g;
  }

  return {
    paloFierro, coyotas, hotdogs, trigo, uvas, danzaVenado,
    pinacate, dunasAltar, sanCarlos, kino, alamos, catedral, cerroCampana, penasco,
    nacapule, caborca, magdalena, guaymas, sahuaros, algodones, arizpe,
  };
});
