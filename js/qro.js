// Querétaro: medianos y pro. Se registra como «qro».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, house, saguaro, barrel } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const CANTERA = '#d8a878', CANTERA2 = '#c8946a';

registrar('qro', ctx => {
  const { tile, mesh, T } = ctx;
  const { parkTree, jacaranda, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, laguna, estatua, sembrar } = estadoKit(T);
  // hileras de cultivo (vid, lavanda): matas a lo largo de surcos
  const surcos = (b, r, z0, z1, dz, dx, plant, keep = () => true) => { for (let z = z0; z <= z1; z += dz) { const hw = halfW(z, .9) - .05; for (let x = -hw; x <= hw; x += dx) if (keep(x, z)) plant(x, z); } };

  // ================= MEDIANOS =================

  // viñedo: hileras de vid con postes, la cava de piedra y barricas
  function vinedo(seed = 701) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#b8a070', side: '#94805a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    surcos(b, r, -.7, .3, .12, .16, (x, z) => { b.shape('box', V(x, T, z), V(.01, .08, .01), C('#8a6a4a')); b.shape('box', V(x, T + .05, z), V(.12, .05, .03), C(['#5f8f3a', '#6f9f44'][Math.floor(r() * 2)]), { sway: .3 }); if (r() < .4) b.shape('box', V(x + .03, T + .04, z + .02), V(.015, .02, .01), C('#5a2a5a')); });
    b.shape('box', V(.1, T, .55), V(.5, .14, .2), C('#c8b89a')); b.gable(.1, T + .14, .55, .52, .22, .07, C('#a8432e'), 0);
    for (let k = 0; k < 4; k++) b.shape('cyl12', V(-.3 + k * .07, T + .03, .5), V(.03, .07, .03), C('#8a5a3a'), { rot: E(0, 0, Math.PI / 2) });
    people(b, 3, r, i => [[-.2, -.05, true], [.25, .2], [.4, .35]][i]);
    g.add(mesh(b)); return g;
  }

  // quesería: la casa con quesos madurando en repisas, las vacas y los botes de leche
  function queseria(seed = 702) {
    const g = tile(Array(6).fill('grass'), seed, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(-.15, T, -.35), V(.5, .16, .22), C('#f2e6cc')); b.gable(-.15, T + .16, -.35, .52, .24, .08, C('#a8432e'), 0);
    for (let j = 0; j < 3; j++) { b.shape('box', V(-.15, T + .02 + j * .045, -.22), V(.4, .008, .05), C('#8a6a4a')); for (let k = 0; k < 6; k++) b.shape('cyl12', V(-.32 + k * .07, T + .028 + j * .045, -.22), V(.025, .025, .025), C(['#f2d890', '#e8c070', '#fbf0c8'][(j + k) % 3])); }
    for (let k = 0; k < 4; k++) b.shape('cyl12', V(.3 + (k % 2) * .06, T, -.2 + Math.floor(k / 2) * .06), V(.022, .07, .022), C('#c8ccd0'));
    for (let i = 0; i < 5; i++) { const x = -.5 + r() * 1, z = .15 + r() * .45; if (!inHex(x, z, .84)) continue; const rot = r() * 6; b.shape('box', V(x, T + .02, z), V(.035, .03, .07), C(i % 2 ? '#f4efe6' : '#3b3430'), { rot: E(0, rot, 0) }); b.shape('box', V(x + Math.sin(rot) * .045, T + .03, z + Math.cos(rot) * .045), V(.022, .022, .03), C('#f4efe6'), { rot: E(0, rot, 0) }); }
    person(b, .1, T, -.1, '#fbf6ec', true);
    g.add(mesh(b)); return g;
  }

  // taller de ópalos: el tajo con las vetas de colores, los mineros y la mesa donde los pulen
  function opalos(seed = 703) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#c9a878', side: '#a8875a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 5; i++) b.shape('box', V(-.2 + i * .02, T, -.3 + i * .06), V(.7 - i * .1, .06 * (5 - i), .08), C(i % 2 ? '#c8946a' : '#b8845a'));
    for (let i = 0; i < 14; i++) b.shape('box', V(-.45 + r() * .5, T + .05 + r() * .2, -.255 + r() * .02), V(.02, .015, .006), C(['#e84a8a', '#2fa3d9', '#f2c230', '#4caf50', '#f07a1a'][i % 5]));
    b.shape('box', V(.35, T, .2), V(.25, .06, .14), C('#a0703f'));
    for (let k = 0; k < 8; k++) b.shape('oct1', V(.26 + (k % 4) * .055, T + .066, .17 + Math.floor(k / 4) * .05), V(.012, .008, .01), C(['#ffb0c8', '#9fe0ff', '#fff0a0', '#a8f0b8'][k % 4]));
    b.shape('cyl6', V(.35, T, .2), V(.004, .18, .004), C('#5a4632')); b.shape('cone8', V(.35, T + .17, .2), V(.16, .04, .12), C('#2fa3d9'));
    person(b, -.3, T + .12, -.1, '#f2c230', true); person(b, .3, T, .3, '#fbf6ec');
    sembrar(b, r, 8, 'sahuaro', (x, z) => z > .35 || x < -.6);
    g.add(mesh(b)); return g;
  }

  // campo de lavanda: hileras moradas, la casona y las abejas
  function lavanda(seed = 704) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#a8946a', side: '#86744e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    surcos(b, r, -.7, .4, .12, .12, (x, z) => b.shape('ico0', V(x, T + .02, z), V(.055, .04, .045), C(['#8a6ac8', '#9b7fd4', '#7a5ab8'][Math.floor(r() * 3)]), { sway: .5 }), (x, z) => !(x > .2 && z > .1));
    b.shape('box', V(.45, T, .4), V(.26, .14, .18), C('#f2ece0')); b.gable(.45, T + .14, .4, .28, .2, .07, C('#8a7a8a'), 0);
    for (let k = 0; k < 3; k++) b.shape('box', V(.3 + k * .05, T, .2), V(.04, .05, .04), C('#c8a0e0'));
    people(b, 3, r, i => [[-.3, .55, true], [.0, -.2, true], [.3, .2]][i]);
    g.add(mesh(b)); return g;
  }

  // cestería de mimbre (Tequisquiapan): canastas, sillas y lámparas tejidas apiladas frente al taller
  function cesteria(seed = 705) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.1, T, -.42, .55, .2, .13, '#f6d36b', { rot: 0, wins: 3 });
    const M = ['#c8a070', '#b88a5a', '#d8b888'];
    for (let i = 0; i < 16; i++) { const x = -.55 + (i % 8) * .15, z = -.05 + Math.floor(i / 8) * .25; const k = i % 4; if (k === 0) b.shape('cyl12', V(x, T, z), V(.05, .06, .05), C(M[i % 3])); else if (k === 1) { b.shape('box', V(x, T, z), V(.07, .05, .07), C(M[i % 3])); b.shape('box', V(x, T + .05, z - .03), V(.07, .07, .01), C(M[i % 3])); } else if (k === 2) b.shape('ico1', V(x, T + .05, z), V(.05, .05, .05), C(M[i % 3])); else { b.shape('cyl12', V(x, T, z), V(.035, .1, .035), C(M[i % 3])); b.shape('cyl12', V(x, T + .1, z), V(.04, .01, .04), C(M[(i + 1) % 3])); } }
    people(b, 4, r, i => [[-.3, .5], [.0, .52], [.3, .5, true], [.45, -.15]][i]);
    g.add(mesh(b)); return g;
  }

  // taller de muñecas de Amealco: muñecas de trapo con trenzas y listones, en el puesto y en el tendedero
  function munecas(seed = 706) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.15, T, -.42, .5, .2, .13, '#e98a5b', { rot: 0, wins: 2 });
    const doll = (x, z, sc) => { b.shape('cone8', V(x, T, z), V(.03 * sc, .07 * sc, .03 * sc), C(['#e84a8a', '#2fa3d9', '#f2c230', '#4caf50', '#9b59b6'][Math.floor(r() * 5)])); b.shape('box', V(x, T + .04 * sc, z), V(.04 * sc, .02 * sc, .03 * sc), C('#fbf6ec')); b.shape('oct1', V(x, T + .085 * sc, z), V(.02 * sc, .022 * sc, .02 * sc), C('#d8a878')); b.shape('box', V(x, T + .1 * sc, z), V(.045 * sc, .008 * sc, .01 * sc), C(['#e84a8a', '#2fa3d9', '#f2c230'][Math.floor(r() * 3)])); for (const s of [-1, 1]) b.shape('box', V(x + s * .016 * sc, T + .06 * sc, z), V(.008 * sc, .04 * sc, .008 * sc), C('#2a2420')); };
    for (const [x, z] of [[-.3, .05], [.05, .05], [.35, .05]]) { b.shape('box', V(x, T, z), V(.24, .05, .12), C('#a0703f')); for (let k = 0; k < 4; k++) doll(x - .08 + k * .055, z, .8); }
    doll(-.1, .4, 2.2); doll(.2, .45, 1.8);
    people(b, 4, r, i => [[-.3, .22], [.05, .22], [.35, .25], [-.5, .45]][i]);
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // el Acueducto de Querétaro: los arcos altos de cantera rosada cruzando la avenida
  function acueducto() {
    const g = tile(Array(6).fill('grass'), 711, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(711);
    b.shape('box', V(0, T - .004, .3), V(1.6, .02, .2), C('#8f8a80'));
    for (let x = -.8; x < .8; x += .14) b.shape('box', V(x, T + .016, .3), V(.06, .002, .01), C('#f2efe6'));
    arcos(b, -.95, .95, 0, 11, .5, CANTERA, { depth: .07, rot: -.15 });
    b.shape('box', V(0, T + .5, 0), V(1.9, .025, .09), C(CANTERA2), { rot: E(0, -.15, 0) });
    for (const [x, col] of [[-.4, '#c8352e'], [.1, '#fbf6ec'], [.5, '#3b6e8f']]) { b.shape('box', V(x, T + .02, .27), V(.1, .03, .05), C(col)); b.shape('box', V(x, T + .048, .27), V(.05, .022, .045), C('#cfe6ee')); }
    sembrar(b, r, 10, 'jacaranda', (x, z) => Math.abs(z) > .15 && Math.abs(z - .3) > .14);
    g.add(mesh(b)); return g;
  }

  // Peña de Bernal: el monolito gigante sobre el pueblo, con la capilla y las calles
  function bernal() {
    const g = tile(Array(6).fill('grass'), 712, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(712);
    b.shape('ico2', V(0, T - .05, -.25), V(.55, .22, .4), C('#9a9070'));
    b.shape('ico2', V(-.02, T, -.28), V(.22, .82, .2), C('#a89a88'), { jitter: .06, rand: r });
    b.shape('ico1', V(.04, T + .3, -.26), V(.14, .5, .13), C('#b8ac98'), { jitter: .1, rand: r });
    b.shape('ico1', V(-.06, T + .7, -.3), V(.07, .14, .06), C('#988a78'), { jitter: .1, rand: r });
    templo(b, -.35, .3, .7, 0, { col: '#efe4cc', towers: 1, dome: false });
    casitas(b, r, -.1, .55, .7, .4, { side: -1 });
    sembrar(b, r, 8, 'maguey', (x, z) => Math.hypot(x, z + .25) > .55 && z < .25);
    tourists(b, r, 6, () => [.1 + (r() - .5) * .5, .2 + r() * .15]);
    g.add(mesh(b)); return g;
  }

  // Misión de Jalpan (Sierra Gorda): la fachada barroca ocre y naranja llena de santos y follaje
  function jalpan() {
    const g = tile(Array(6).fill('grass'), 713, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(713);
    templo(b, 0, -.15, 1.45, 0, { col: '#e8b070', trim: '#d8783a', towers: 1, domeCol: '#e8c060' });
    // relieves: follaje y nichos en la fachada
    for (let j = 0; j < 5; j++) for (let k = 0; k < 4; k++) { const x = -.12 + k * .08, y = T + .04 + j * .065; b.shape(j % 2 ? 'oct1' : 'box', V(x, y, -.15 + .057), V(.025, .025, .008), C(['#c85a2a', '#3a8f6a', '#f2d070', '#2f6fb5'][(j + k) % 4])); }
    b.shape('box', V(0, T - .002, .3), V(.7, .012, .4), C('#d8ccb2'));
    for (const [x0, z0, x1, z1] of [[-.35, .5, -.08, .5], [.08, .5, .35, .5]]) b.shape('box', V((x0 + x1) / 2, T, z0), V(x1 - x0, .05, .025), C('#e8dcc0'));
    sembrar(b, r, 10, 'arbol', (x, z) => Math.abs(x) > .5 || z > .6);
    tourists(b, r, 6, () => [(r() - .5) * .5, .2 + r() * .25]);
    g.add(mesh(b)); return g;
  }

  // Templo de Santa Rosa de Viterbo: los contrafuertes con volutas gigantes y la torre con reloj
  function santaRosa() {
    const g = tile(Array(6).fill('grass'), 714, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(714);
    b.shape('box', V(0, T, -.1), V(.7, .26, .24), C(CANTERA));
    b.gable(0, T + .26, -.1, .72, .26, .07, C('#a8432e'), 0);
    // contrafuertes con volutas (rollos de cantera) a lo largo de la nave
    for (let i = 0; i < 4; i++) { const x = -.27 + i * .18; b.shape('box', V(x, T, .06), V(.04, .3, .08), C(CANTERA2)); b.shape('cyl12', V(x, T + .3, .09), V(.04, .04, .04), C(CANTERA2), { rot: E(0, 0, Math.PI / 2) }); b.shape('cyl12', V(x, T + .12, .12), V(.03, .04, .03), C(CANTERA2), { rot: E(0, 0, Math.PI / 2) }); }
    // torre con reloj y cúpula de azulejo
    b.shape('box', V(.45, T, -.1), V(.12, .45, .12), C(CANTERA)); b.shape('cyl12', V(.45, T + .32, -.038), V(.035, .006, .035), C('#fbf6ec'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(.45, T + .45, -.1), V(.1, .08, .1), C(CANTERA2)); b.shape('ico1', V(.45, T + .56, -.1), V(.045, .05, .045), C('#3a8f6a'));
    b.shape('cyl12', V(-.15, T + .26, -.15), V(.08, .05, .08), C(CANTERA)); b.shape('ico2', V(-.15, T + .31, -.15), V(.08, .08, .08), C('#f2c230'));
    for (let i = 0; i < 5; i++) b.shape('box', V(-.3 + i * .15, T + .02, .121 - .02), V(.05, .14, .004), C('#5a4a3a'));
    b.shape('box', V(0, T - .002, .45), V(1, .012, .4), C('#d8ccb2'));
    sembrar(b, r, 6, 'jacaranda', (x, z) => z > .3);
    tourists(b, r, 6, () => [(r() - .5) * .8, .25 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Cerro de las Campanas: la estatua gigante de Juárez en lo alto, la capilla y el parque
  function cerroCampanas() {
    const g = tile(Array(6).fill('grass'), 715, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(715);
    b.shape('ico2', V(0, T - .12, -.1), V(.7, .32, .55), C('#7fa862'));
    const y = T + .18;
    b.shape('box', V(0, y, -.15), V(.22, .1, .22), C('#a89a88')); for (let k = 0; k < 4; k++) b.shape('box', V(0, y + .1 + k * .02, -.15), V(.18 - k * .03, .02, .18 - k * .03), C('#988a78'));
    b.shape('box', V(0, y + .18, -.15), V(.07, .22, .05), C('#5a5a52')); b.shape('box', V(0, y + .26, -.12), V(.08, .1, .02), C('#4a4a44'));
    b.shape('oct1', V(0, y + .44, -.15), V(.03, .035, .03), C('#5a5a52'));
    b.shape('box', V(.04, y + .3, -.12), V(.02, .1, .02), C('#5a5a52'), { rot: E(-.4, 0, -.3) });
    templo(b, -.4, .3, .55, .4, { col: '#e8dcc0', towers: 1, dome: false });
    for (let i = 0; i < 8; i++) b.shape('box', V(.1 + i * .02, T + i * .025, .45 - i * .04), V(.06, .02, .04), C('#d8ccb2'));
    sembrar(b, r, 12, 'arbol', (x, z) => Math.hypot(x, (z + .1) * 1.2) > .5);
    tourists(b, r, 5, () => [(r() - .5) * .3, .05 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Teatro de la República: la fachada neoclásica con columnas y balcón, sobre la calle empedrada
  function teatro() {
    const g = tile(Array(6).fill('grass'), 716, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(716);
    b.shape('box', V(0, T, -.25), V(.7, .3, .4), C('#efe2cc'));
    b.shape('box', V(0, T + .3, -.25), V(.72, .025, .42), C('#d8c8a8'));
    for (let i = 0; i < 6; i++) { const x = -.28 + i * .112; b.shape('cyl12', V(x, T, -.02), V(.016, .26, .016), C('#fbf6ec')); }
    b.shape('box', V(0, T + .12, -.03), V(.66, .02, .06), C('#d8c8a8'));
    b.shape('box', V(0, T + .26, -.03), V(.7, .04, .06), C('#e8dcc0'));
    b.shape('cone4', V(0, T + .3, -.03), V(.3, .08, .05), C('#e8dcc0'));
    for (let i = 0; i < 5; i++) { b.shape('box', V(-.24 + i * .12, T, -.048), V(.05, .09, .004), C('#5a3a2a')); b.shape('box', V(-.24 + i * .12, T + .15, -.048), V(.04, .07, .004), C('#3b6e8f')); }
    b.shape('box', V(0, T - .002, .35), V(1.5, .012, .3), C('#bfae94'));
    casitas(b, r, -.75, .6, .75, .6, { side: -1 });
    tourists(b, r, 9, () => [(r() - .5) * 1, .15 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Jardín Zenea y templo de San Francisco: el jardín con su kiosko y fuente, y el templo de cúpula de azulejo
  function zenea() {
    const g = tile(Array(6).fill('grass'), 717, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(717);
    templo(b, -.3, -.4, 1.1, 0, { col: CANTERA, trim: CANTERA2, towers: 1, domeCol: '#2f8fb5' });
    b.shape('cyl12', V(.2, T, .15), V(.13, .04, .13), C('#e6dcc6'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('cyl6', V(.2 + Math.cos(a) * .1, T + .04, .15 + Math.sin(a) * .1), V(.006, .12, .006), C('#3a3a3a')); }
    b.shape('cone8', V(.2, T + .16, .15), V(.14, .08, .14), C('#3a5a3a'));
    b.shape('cyl12', V(-.25, T, .25), V(.08, .04, .08), C('#e6dcc6')); b.shape('cyl12', V(-.25, T + .005, .25), V(.065, .04, .065), C('#7fc8d8')); estatua(b, -.25, .25, .5, { col: '#8a8070' });
    sembrar(b, r, 10, 'arbol', (x, z) => Math.hypot(x - .2, z - .15) > .2 && Math.hypot(x + .25, z - .25) > .14 && z > -.1);
    tourists(b, r, 8, () => [(r() - .5) * 1, .0 + r() * .5]);
    g.add(mesh(b)); return g;
  }

  // Sótano del Barro: el hoyo gigante en la sierra, con las guacamayas que entran y salen volando
  function sotanoBarro() {
    const g = tile(Array(6).fill('grass'), 718, { grass: { top: '#6f9a55', side: '#5a8044' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(718);
    b.shape('cyl12', V(0, T - .002, -.05), V(.4, .014, .36), C('#8a7a62'));
    b.shape('cyl12', V(0, T + .004, -.05), V(.33, .014, .3), C('#2a2420'));
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; b.shape('box', V(Math.cos(a) * .35, T, -.05 + Math.sin(a) * .32), V(.06, .03, .1), C('#9a8a72'), { rot: E(0, -a, .2) }); }
    sembrar(b, r, 22, 'arbol', (x, z) => Math.hypot(x, (z + .05) * 1.1) > .46);
    tourists(b, r, 3, () => [.4 + r() * .1, .4]);
    g.add(mesh(b));
    const birds = [];
    for (let i = 0; i < 6; i++) { const bb = new Builder(); bb.shape('box', V(0, 0, 0), V(.02, .015, .05), C(i % 2 ? '#3a9a4a' : '#c8352e')); bb.shape('box', V(0, .005, 0), V(.07, .004, .02), C(i % 2 ? '#2f6fb5' : '#f2c230'), { sway: 2 }); const m = mesh(bb); g.add(m); birds.push(m); }
    g.userData.update = t => birds.forEach((m, i) => { const a = t * .7 + i * 1.05, k = (Math.sin(t * .3 + i) + 1) / 2; m.position.set(Math.cos(a) * .22, T + .02 + k * .45, -.05 + Math.sin(a) * .2); m.rotation.y = -a; });
    return g;
  }

  // Cascada El Chuveje: la caída larga y delgada por la pared de roca con musgo, y la poza
  function chuveje() {
    const g = tile(Array(6).fill('grass'), 719, { grass: { top: '#5f9a4a', side: '#4a7a3a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(719);
    for (let i = 0; i < 5; i++) { const x = -.6 + i * .3; b.shape('ico1', V(x, T - .02, -.45), V(.2, .65 + r() * .1, .18), C(['#7a7062', '#8a8070', '#6a6458'][i % 3]), { jitter: .08, rand: r }); b.shape('oct1', V(x, T + .2 + r() * .3, -.32), V(.08, .04, .04), C('#4f8f42')); }
    cascada(b, r, 0, -.3, .1, T + .66, { pool: true });
    b.shape('box', V(0, T - .002, .25), V(.1, .012, .6), C('#5fb3c8'));
    sembrar(b, r, 12, 'arbol', (x, z) => z > -.2 && Math.abs(x) > .14);
    tourists(b, r, 4, () => [(r() < .5 ? -1 : 1) * (.14 + r() * .05), -.1 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // El Cerrito: la gran pirámide cubierta de pasto con su escalinata excavada y la capilla de la hacienda
  function cerrito() {
    const g = tile(Array(6).fill('grass'), 720, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(720);
    stepPyramid(b, -.1, -.15, .75, 4, .075, '#8fa86a', { shrink: .78, temple: false });
    for (let i = 0; i < 4; i++) b.shape('box', V(-.1, T + i * .075, .18 - i * .06), V(.2, .075, .05), C('#b8a07a'));
    b.shape('box', V(.5, T, .35), V(.2, .12, .14), C('#efe4cc')); b.shape('box', V(.5, T + .12, .29), V(.06, .08, .02), C('#efe4cc'));
    tourists(b, r, 6, () => [(r() - .5) * .8, .45 + r() * .2]);
    sembrar(b, r, 6, 'arbol', (x, z) => Math.hypot(x + .1, z + .15) > .55);
    g.add(mesh(b)); return g;
  }

  // Quinta Schmoll (Cadereyta): el jardín de cactáceas con cientos de cactus, biznagas e invernadero
  function quintaSchmoll() {
    const g = tile(Array(6).fill('grass'), 721, { grass: { top: '#c9b08a', side: '#a8906e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(721);
    b.shape('box', V(-.2, T, -.45), V(.5, .12, .2), C('#e8f2f0'), { rot: E(0, .1, 0) }); b.gable(-.2, T + .12, -.45, .52, .22, .08, C('#f4fbfa'), .1);
    for (let i = 0; i < 6; i++) b.shape('box', V(-.5 + i * .2, T - .002, -.05 + (i % 2) * .4), V(.15, .012, .5), C('#d8c4a0'), { rot: E(0, .5, 0) });
    for (let i = 0; i < 40; i++) { const x = (r() - .5) * 1.7, z = -.25 + r() * 1; if (!inHex(x, z, .86)) continue; const k = i % 3; if (k === 0) saguaro(b, x, T, z, .9 + r() * .5, r); else if (k === 1) barrel(b, x, T, z, 1.2, r); else agave(b, x, T, z, .8, r); }
    tourists(b, r, 4, () => [(r() - .5) * .8, .1 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Zona arqueológica de Ranas: las terrazas de piedra en el cerro boscoso, con sus juegos de pelota
  function ranas() {
    const g = tile(Array(6).fill('grass'), 722, { grass: { top: '#6f9a55', side: '#5a8044' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(722);
    for (let i = 0; i < 4; i++) b.shape('box', V(-.05, T, -.2 + i * .02), V(.8 - i * .16, .06 * (i + 1), .5 - i * .1), C(i % 2 ? '#a89a80' : '#b8aa90'));
    b.shape('box', V(.4, T - .002, .35), V(.08, .012, .3), C('#d8c8a6'));
    for (const s of [-1, 1]) b.shape('box', V(.4 + s * .07, T, .35), V(.06, .06, .3), C('#a89a80'));
    stepPyramid(b, -.45, .35, .2, 2, .04, '#9c8e74', { stairs: false, temple: false });
    sembrar(b, r, 14, 'arbol', (x, z) => z > .55 || Math.abs(x) > .58);
    tourists(b, r, 4, () => [(r() - .5) * .5, .15 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Tequisquiapan: la plaza con la parroquia rosa, los portales y el kiosko
  function tequisquiapan() {
    const g = tile(Array(6).fill('grass'), 723, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(723);
    templo(b, 0, -.42, 1.1, 0, { col: '#e8a0a8', trim: '#f6e6e0', towers: 1, domeCol: '#e8b860' });
    arcos(b, -.6, .6, .55, 8, .13, '#f2e6cc', { depth: .05 });
    b.shape('box', V(0, T, .64), V(1.05, .13, .1), C('#f6d36b'));
    b.shape('cyl12', V(0, T, .05), V(.12, .03, .12), C('#e6dcc6')); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('cyl6', V(Math.cos(a) * .09, T + .03, .05 + Math.sin(a) * .09), V(.006, .1, .006), C('#fbf6ec')); } b.shape('cone8', V(0, T + .13, .05), V(.12, .06, .12), C('#3a8f6a'));
    sembrar(b, r, 6, 'jacaranda', (x, z) => Math.hypot(x, z - .05) > .2 && z > -.15 && z < .4);
    tourists(b, r, 8, () => [(r() - .5) * 1, -.05 + r() * .45]);
    g.add(mesh(b)); return g;
  }

  // Misión de Concá: la fachada roja con relieves de follaje y su espadaña, en la Sierra Gorda
  function conca() {
    const g = tile(Array(6).fill('grass'), 724, { grass: { top: '#7fb05a', side: '#5f8f44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(724);
    templo(b, 0, -.15, 1.35, 0, { col: '#c8553d', trim: '#e8a070', towers: 1, domeCol: '#e8c060', roof: '#a8432e' });
    for (let j = 0; j < 4; j++) for (let k = 0; k < 3; k++) b.shape('oct1', V(-.08 + k * .08, T + .06 + j * .07, -.15 + .053), V(.028, .022, .008), C(['#f2d070', '#3a8f6a', '#fbf6ec'][(j + k) % 3]));
    b.shape('box', V(0, T - .002, .32), V(.6, .012, .4), C('#d8ccb2'));
    sembrar(b, r, 14, 'arbol', (x, z) => Math.abs(x) > .42 || z > .55);
    tourists(b, r, 5, () => [(r() - .5) * .4, .2 + r() * .25]);
    g.add(mesh(b)); return g;
  }

  // Monumento a la Corregidora: la columna con la heroína en lo alto, en su jardín
  function corregidora() {
    const g = tile(Array(6).fill('grass'), 725, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(725);
    b.shape('box', V(0, T, 0), V(.34, .04, .34), C('#d8ccb2')); b.shape('box', V(0, T + .04, 0), V(.2, .14, .2), C('#e6dcc6'));
    for (const s of [-1, 1]) for (const t of [-1, 1]) b.shape('box', V(s * .1, T + .04, t * .1), V(.04, .06, .04), C('#c8bca6'));
    b.shape('cyl12', V(0, T + .18, 0), V(.035, .5, .035), C('#efe8da'));
    b.shape('cyl12', V(0, T + .68, 0), V(.05, .03, .05), C('#d8ccb2'));
    b.shape('cone8', V(0, T + .71, 0), V(.03, .08, .03), C('#6a6a5a')); b.shape('oct1', V(0, T + .8, 0), V(.015, .018, .015), C('#6a6a5a')); bar(b, V(.01, T + .77, 0), V(.04, T + .84, 0), .008, '#6a6a5a');
    casitas(b, r, -.75, -.55, .75, -.55, {});
    sembrar(b, r, 8, 'jacaranda', (x, z) => Math.hypot(x, z) > .3 && z > -.4);
    tourists(b, r, 8, () => { const a = r() * Math.PI * 2; return [Math.cos(a) * (.25 + r() * .3), Math.sin(a) * (.25 + r() * .3)]; });
    g.add(mesh(b)); return g;
  }

  return {
    vinedo, queseria, opalos, lavanda, cesteria, munecas,
    acueducto, bernal, jalpan, santaRosa, cerroCampanas, teatro, zenea, sotanoBarro,
    chuveje, cerrito, quintaSchmoll, ranas, tequisquiapan, conca, corregidora,
  };
});
