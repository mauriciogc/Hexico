// Oaxaca: medianos y pro. Se registra como «oax».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, house, palm, palapa, boat, foam, saguaro, turtle, mangrove, cow } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const VERDE = '#9ab88a', VERDE2 = '#7a9a6a'; // cantera verde de Oaxaca
const COLS = ['#e8433a', '#f2c230', '#2f6fb5', '#e84a8a', '#3a9a6a', '#f07a1a', '#9b59b6'];
const COSTA = ['sea', 'sea', 'sea', 'beach', 'beach', 'beach'];

registrar('oax', ctx => {
  const { tile, mesh, T } = ctx;
  const { parkTree, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, laguna, estatua, lancha, sembrar, barranca } = estadoKit(T);
  const WY = T * .35, BY = T * .62;
  // greca de Mitla: tablero con escalonados en relieve sobre una pared (plano z0)
  const greca = (b, x0, x1, y, z0, col = '#d8c8a8') => { for (let x = x0; x < x1 - .02; x += .05) { b.shape('box', V(x + .012, y, z0), V(.012, .03, .006), C(col)); b.shape('box', V(x + .025, y + .024, z0), V(.03, .008, .006), C(col)); b.shape('box', V(x + .037, y + .012, z0), V(.008, .02, .006), C(col)); } };

  // ================= MEDIANOS =================

  // barro negro (San Bartolo Coyotepec): cántaros negros brillantes, el horno enterrado y la alfarera
  function barroNegro(seed = 1101) {
    const g = tile(Array(6).fill('grass'), seed, EARTH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.2, T, -.42, .45, .2, .13, '#e8d8b8', { rot: 0, wins: 2, roof: '#a8432e' });
    b.shape('cyl12', V(.4, T - .01, -.3), V(.14, .03, .14), C('#5a4a3a')); smoke(b, .4, T + .04, -.3, r, 3);
    for (let i = 0; i < 12; i++) { const x = -.5 + (i % 6) * .2, z = .0 + Math.floor(i / 6) * .24; if (!inHex(x, z, .86)) continue; const k = i % 3; b.shape(k === 2 ? 'cyl12' : 'ico1', V(x, T + (k === 2 ? 0 : .05), z), V(.045, k === 2 ? .07 : .055, .045), C('#1f1c1e')); b.shape('cyl12', V(x, T + (k === 2 ? .07 : .1), z), V(.02, .03, .02), C('#2a2628')); b.shape('box', V(x + .02, T + .06, z + .03), V(.01, .02, .004), C('#5a5a62')); }
    person(b, .1, T, -.15, '#fbf6ec'); b.shape('ico1', V(.15, T + .03, -.13), V(.03, .03, .03), C('#6a5a4a'));
    g.add(mesh(b)); return g;
  }

  // alebrijes (San Martín Tilcajete): las figuras fantásticas de madera pintada en el patio del taller
  function alebrijes(seed = 1102) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, 0, T, -.45, .6, .18, .13, '#3a9a6a', { rot: 0, wins: 3, roof: '#a8432e' });
    const ale = (x, z, sc, rot) => { const c = C(COLS[Math.floor(r() * 7)]), c2 = COLS[Math.floor(r() * 7)], cs = Math.cos(rot), sn = Math.sin(rot); for (const [f, sd] of [[-.03, -.015], [-.03, .015], [.03, -.015], [.03, .015]]) b.shape('box', V(x + (sn * f + cs * sd) * sc, T, z + (cs * f - sn * sd) * sc), V(.01 * sc, .04 * sc, .01 * sc), c); b.shape('box', V(x, T + .04 * sc, z), V(.04 * sc, .035 * sc, .09 * sc), c, { rot: E(0, rot, 0) }); for (let k = 0; k < 4; k++) b.shape('box', V(x + sn * (-.03 + k * .02) * sc, T + .076 * sc, z + cs * (-.03 + k * .02) * sc), V(.042 * sc, .006 * sc, .008 * sc), C(c2), { rot: E(0, rot, 0) }); b.shape('box', V(x + sn * .06 * sc, T + .07 * sc, z + cs * .06 * sc), V(.03 * sc, .03 * sc, .04 * sc), c, { rot: E(0, rot, 0) }); for (const sd of [-1, 1]) b.shape('cone4', V(x + (sn * .07 + cs * sd * .012) * sc, T + .1 * sc, z + (cs * .07 - sn * sd * .012) * sc), V(.008 * sc, .03 * sc, .008 * sc), C(c2)); for (const sd of [-1, 1]) b.shape('box', V(x + cs * sd * .04 * sc, T + .07 * sc, z - sn * sd * .04 * sc), V(.05 * sc, .004 * sc, .03 * sc), C(c2), { rot: E(0, rot, sd * .5) }); b.shape('cone4', V(x - sn * .05 * sc, T + .06 * sc, z - cs * .05 * sc), V(.01 * sc, .05 * sc, .01 * sc), c, { rot: E(-.8, rot, 0) }); };
    for (let i = 0; i < 6; i++) ale(-.45 + (i % 3) * .3, -.05 + Math.floor(i / 3) * .28, 1.1, r() * 6);
    ale(.0, .45, 2.2, .5);
    people(b, 3, r, i => [[-.3, .35], [.35, .4, true], [.5, -.15]][i]);
    g.add(mesh(b)); return g;
  }

  // palenque de mezcal: la tahona de piedra que da vueltas jalada por el caballo, el horno de tierra y los alambiques
  function mezcal(seed = 1103) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#b8a070', side: '#94805a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('cyl12', V(0, T, 0), V(.22, .03, .22), C('#a89a88'));
    for (let k = 0; k < 10; k++) b.shape('box', V((r() - .5) * .28, T + .03, (r() - .5) * .28), V(.04, .012, .02), C('#c8b070'));
    b.shape('cyl6', V(0, T, 0), V(.015, .18, .015), C('#6e5640'));
    b.shape('cone8', V(-.45, T, -.2), V(.16, .08, .16), C('#8a6a4a')); smoke(b, -.45, T + .1, -.2, r, 2);
    for (let k = 0; k < 8; k++) b.shape('ico1', V(-.45 + (k % 4) * .06 - .1, T + .02, .2 + Math.floor(k / 4) * .07), V(.035, .03, .035), C('#c8a050'));
    b.shape('box', V(.45, T, -.3), V(.3, .12, .2), C('#c8a07a')); b.gable(.45, T + .12, -.3, .32, .22, .08, C('#a8432e'), 0);
    for (const x of [.35, .5]) { b.shape('cyl12', V(x, T, -.1), V(.04, .1, .04), C('#c87a3a')); b.shape('cone8', V(x, T + .1, -.1), V(.04, .04, .04), C('#c87a3a')); }
    sembrar(b, r, 10, 'maguey', (x, z) => Math.hypot(x, z) > .5);
    g.add(mesh(b));
    // la tahona y el caballo dando vueltas
    const tb = new Builder(), rr = rnd(3);
    tb.shape('cyl12', V(.13, .07, 0), V(.07, .05, .07), C('#9a9088'), { rot: E(0, 0, Math.PI / 2) });
    bar(tb, V(0, .16, 0), V(.24, .08, 0), .012, '#6e5640');
    cow(tb, .26, 0, .02, Math.PI, rr, true);
    const tah = mesh(tb); tah.position.set(0, T + .03, 0); g.add(tah);
    g.userData.update = t => { tah.rotation.y = -t * .4; };
    return g;
  }

  // tapetes de lana (Teotitlán del Valle): el telar de pedal, las madejas teñidas y los tapetes colgados
  function tapetes(seed = 1104) {
    const g = tile(Array(6).fill('grass'), seed, EARTH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.2, T, -.45, .45, .18, .13, '#f2e6cc', { rot: 0, wins: 2, roof: '#a8432e' });
    for (const s of [-1, 1]) for (const dz of [-.06, .06]) b.shape('box', V(.35 + s * .1, T, -.2 + dz), V(.012, .16, .012), C('#6e5640'));
    b.shape('box', V(.35, T + .08, -.2), V(.18, .006, .12), C('#c8352e'));
    // ollas de tinte y madejas
    for (const [x, c] of [[-.45, '#c8352e'], [-.3, '#2f4a8a'], [-.15, '#e8b030']]) { b.shape('cyl12', V(x, T, -.15), V(.05, .06, .05), C('#5a5048')); b.shape('cyl12', V(x, T + .06, -.15), V(.045, .004, .045), C(c)); }
    // tapetes colgados con grecas y rombos
    for (const x of [-.55, .55]) b.shape('box', V(x, T, .3), V(.012, .26, .012), C('#6e5640'));
    b.shape('box', V(0, T + .25, .3), V(1.1, .004, .004), C('#d9c8a8'));
    const T1 = ['#c8352e', '#2f4a8a', '#e8b030', '#3a6a3a', '#5a3a2a'];
    for (let i = 0; i < 5; i++) { const x = -.4 + i * .2, c = T1[i]; b.shape('box', V(x, T + .06, .3), V(.17, .18, .006), C(c), { sway: .2 }); b.shape('box', V(x, T + .15, .304), V(.06, .06, .004), C(T1[(i + 2) % 5]), { rot: E(0, 0, .785), sway: .2 }); b.shape('box', V(x, T + .065, .304), V(.15, .012, .004), C('#f4efe4'), { sway: .2 }); b.shape('box', V(x, T + .225, .304), V(.15, .012, .004), C('#f4efe4'), { sway: .2 }); }
    people(b, 3, r, i => [[.35, -.05], [-.3, .5], [.1, .55]][i]);
    g.add(mesh(b)); return g;
  }

  // molino de chocolate: la fila de molinos, el cacao en costales y las tablillas de chocolate
  function chocolate(seed = 1105) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, 0, T, -.42, .65, .2, .15, '#c8352e', { rot: 0, wins: 4, flat: true });
    for (let i = 0; i < 4; i++) { const x = -.3 + i * .2; b.shape('box', V(x, T, -.15), V(.1, .12, .08), C('#d8d8d8')); b.shape('cone8', V(x, T + .12, -.15), V(.035, .05, .035), C('#a8a8a8'), { rot: E(Math.PI, 0, 0) }); b.shape('cyl12', V(x, T + .02, -.08), V(.025, .02, .025), C('#4a2a1a')); }
    for (let k = 0; k < 6; k++) b.shape('box', V(-.45 + (k % 3) * .08, T + Math.floor(k / 3) * .05, .2), V(.07, .05, .06), C('#c8a878'));
    for (let k = 0; k < 8; k++) b.shape('ico0', V(-.45 + r() * .2, T + .1, .2 + (r() - .5) * .05), V(.012, .008, .012), C('#6a3a1a'));
    b.shape('box', V(.3, T, .2), V(.3, .06, .14), C('#a0703f'));
    for (let k = 0; k < 10; k++) b.shape('box', V(.18 + (k % 5) * .06, T + .06, .17 + Math.floor(k / 5) * .06), V(.045, .01, .03), C('#4a2a1a'));
    people(b, 5, r, i => [[-.3, -.02], [.1, -.02], [.3, .35], [.15, .35], [-.4, .45]][i]);
    g.add(mesh(b)); return g;
  }

  // tlayudas: los anafres con las tlayudas en la parrilla y el pasillo de humo del mercado
  function tlayudas(seed = 1106) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * .25, z = -.45 + i * .3; if (!inHex(x, z, .86)) continue; b.shape('box', V(x, T, z), V(.16, .06, .2), C('#5a5048')); b.shape('box', V(x, T + .06, z), V(.14, .004, .18), C('#2a2a2a')); for (let k = 0; k < 2; k++) b.shape('cyl12', V(x, T + .064, z - .05 + k * .1), V(.05, .004, .05), C('#e8c890')); smoke(b, x, T + .1, z, r, 2); b.shape('box', V(x + s * .1, T + .2, z), V(.008, .2, .008), C('#8a6a4a')); b.shape('box', V(x + s * .02, T + .4, z), V(.2, .006, .24), C(COLS[(i + (s > 0 ? 2 : 0)) % 7])); }
    tourists(b, r, 10, () => [(r() - .5) * .2, (r() - .5) * 1.2]);
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // Monte Albán: la gran plaza en la cima del cerro, con la plataforma sur, el observatorio y el juego de pelota
  function monteAlban() {
    const g = tile(Array(6).fill('grass'), 1111, { grass: { top: '#9aa06a', side: '#7a804e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1111);
    b.shape('box', V(0, T, 0), V(1.2, .06, .95), C('#8fa060'));
    const y = T + .06, ST = '#b8aa90';
    b.shape('box', V(0, y - .002, 0), V(.5, .012, .7), C('#c8ccaa'));
    stepPyramid(b, 0, -.48, .45, 3, .06, ST, { shrink: .8, temple: false });
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = s * .36, z = -.25 + i * .22; b.shape('box', V(x, y, z), V(.14, .07, .16), C(ST)); b.shape('box', V(x, y + .07, z), V(.1, .03, .12), C('#a89a80')); }
    b.shape('box', V(0, y, .08), V(.1, .06, .16), C(ST), { rot: E(0, .6, 0) }); // el observatorio en punta de flecha
    b.shape('box', V(0, y, .45), V(.4, .1, .12), C(ST));
    for (const s of [-1, 1]) b.shape('box', V(s * .12, y, -.06), V(.07, .05, .07), C('#a89a80'));
    tourists(b, r, 10, () => [(r() - .5) * .45, (r() - .5) * .6]);
    sembrar(b, r, 6, 'arbol', (x, z) => !inHex(x, z, .66));
    g.add(mesh(b)); return g;
  }

  // Hierve el Agua: las cascadas petrificadas blancas en la ladera y las pozas naturales en el borde
  function hierveAgua() {
    const g = tile(Array(6).fill('grass'), 1112, { grass: { top: '#9a906a', side: '#7a704e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1112);
    for (let z = -.7; z <= -.12; z += .145) { const w = halfW(z, .95); b.shape('box', V(0, T, z), V(w * 2, .32, .15), C('#9a8a70')); }
    for (let i = 0; i < 6; i++) { const x = -.45 + i * .18; for (let k = 0; k < 5; k++) b.shape('box', V(x + (r() - .5) * .03, T + .32 - k * .075, -.08 + k * .035), V(.13 - k * .012, .09, .05), C(['#f6f2ea', '#ece6d8', '#e0d8c6'][k % 3])); }
    for (const [x, z, rr] of [[-.3, -.42, .12], [.1, -.45, .1], [.4, -.38, .09]]) { b.shape('cyl12', V(x, T + .32, z), V(rr + .02, .01, rr * .8 + .02), C('#e8e2d4')); b.shape('cyl12', V(x, T + .325, z), V(rr, .01, rr * .8), C('#5fc8c8')); b.shape('oct1', V(x, T + .34, z), V(.012, .012, .012), C('#c68a5a')); }
    sembrar(b, r, 8, 'maguey', (x, z) => z > .1);
    for (let i = 0; i < 4; i++) person(b, (r() - .5) * 1, T + .32, -.55 + r() * .05, PEOPLE[i]);
    g.add(mesh(b)); return g;
  }

  // Árbol del Tule: el ahuehuete más ancho del mundo junto al templo de Santa María
  function tule() {
    const g = tile(Array(6).fill('grass'), 1113, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1113);
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; b.shape('cyl12', V(Math.cos(a) * .08, T, Math.sin(a) * .08 - .05), V(.11, .22, .11), C(['#6a5240', '#7a6048', '#5a4434'][k % 3])); }
    for (let i = 0; i < 6; i++) { const a = r() * 6.28, d = r() * .22; b.shape('oct1', V(Math.cos(a) * d, T + .35 + r() * .12, Math.sin(a) * d - .05), V(.26, .14, .24), C(['#3f6f3a', '#4a7a40', '#36603a'][i % 3]), { sway: .25 }); }
    b.shape('box', V(0, T - .002, -.05), V(.6, .012, .6), C('#d8ccb2'));
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; b.shape('box', V(Math.cos(a) * .33, T, -.05 + Math.sin(a) * .33), V(.01, .04, .1), C('#3a3a3a'), { rot: E(0, -a, 0) }); }
    templo(b, .5, -.5, .7, -.5, { col: '#fbf6ec', trim: '#e8433a', towers: 1, domeCol: '#2f6fb5' });
    tourists(b, r, 8, () => { const a = r() * Math.PI * 2; return [Math.cos(a) * .42, -.05 + Math.sin(a) * .4]; });
    g.add(mesh(b)); return g;
  }

  // Santo Domingo de Guzmán: el templo de cantera verde con su atrio de agaves y el jardín etnobotánico de cactus
  function santoDomingo() {
    const g = tile(Array(6).fill('grass'), 1114, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1114);
    templo(b, -.1, -.3, 1.6, 0, { col: VERDE, trim: VERDE2, domeCol: '#d8c8a8', roof: '#8a9a7a' });
    b.shape('box', V(.45, T, -.4), V(.35, .2, .4), C(VERDE));
    b.shape('box', V(0, T - .002, .3), V(.9, .012, .45), C('#ddd2bc'));
    for (let i = 0; i < 12; i++) { const x = -.4 + (i % 6) * .16, z = .2 + Math.floor(i / 6) * .2; agave(b, x, T, z, 1.3, r); }
    for (let i = 0; i < 6; i++) { const x = .55 + (r() - .5) * .2, z = .05 + r() * .35; if (inHex(x, z, .86)) for (let k = 0; k < 3; k++) b.shape('cyl6', V(x + (k - 1) * .02, T, z), V(.014, .2 + r() * .15, .014), C('#5f8f5a')); }
    tourists(b, r, 6, () => [(r() - .5) * .8, .1 + r() * .15]);
    g.add(mesh(b)); return g;
  }

  // Mitla: los palacios con sus muros cubiertos de grecas de piedra y la iglesia encima de la ruina
  function mitla() {
    const g = tile(Array(6).fill('grass'), 1115, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1115);
    const ST = '#c8b898';
    b.shape('box', V(-.1, T, -.1), V(.7, .05, .5), C('#b8a888'));
    for (const [x, z, w, d] of [[-.1, -.32, .6, .08], [-.38, -.1, .08, .4], [.18, -.1, .08, .4]]) b.shape('box', V(x, T + .05, z), V(w, .16, d), C(ST));
    greca(b, -.38, .18, T + .07, -.275); greca(b, -.38, .18, T + .14, -.275);
    for (let k = 0; k < 4; k++) b.shape('cyl12', V(-.25 + k * .1, T + .05, -.05), V(.025, .14, .025), C(ST));
    templo(b, .45, -.4, .7, 0, { col: '#f2e6cc', towers: 1, domeCol: '#c8553d' });
    sembrar(b, r, 6, 'maguey', (x, z) => z > .35);
    tourists(b, r, 6, () => [-.1 + (r() - .5) * .4, .25 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // la Guelaguetza: el auditorio en el cerro, el escenario y la danza de la flor de piña girando
  function guelaguetza() {
    const g = tile(Array(6).fill('grass'), 1116, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1116);
    for (let k = 0; k < 5; k++) for (let i = 0; i < 12; i++) { const a = Math.PI * (1.05 + i / 11 * .9), d = .38 + k * .08; b.shape('box', V(Math.cos(a) * d, T + k * .04, .1 + Math.sin(a) * d), V(.1, .04, .07), C(k % 2 ? '#e8e2d4' : '#d8d0c0'), { rot: E(0, -a + Math.PI / 2, 0) }); if (r() < .6) b.shape('box', V(Math.cos(a) * d, T + k * .04 + .04, .1 + Math.sin(a) * d), V(.014, .02, .014), C(COLS[Math.floor(r() * 7)])); }
    b.shape('cyl12', V(0, T, .15), V(.3, .02, .3), C('#c8a878'));
    for (let k = 0; k < 4; k++) b.shape('box', V(-.24 + k * .16, T + .02, .45), V(.08, .3, .02), C(COLS[k]));
    g.add(mesh(b));
    const ds = [];
    for (let i = 0; i < 8; i++) { const db = new Builder(), c = COLS[i % 7]; db.shape('cone8', V(0, 0, 0), V(.03, .07, .03), C(c)); db.shape('oct1', V(0, .08, 0), V(.012, .012, .012), C('#c68a5a')); db.shape('ico1', V(.025, .06, .01), V(.016, .02, .016), C('#f2c230')); db.shape('cone4', V(.025, .08, .01), V(.01, .02, .01), C('#3a9a3a')); const m = mesh(db); g.add(m); ds.push(m); }
    g.userData.update = t => ds.forEach((m, i) => { const a = i / 8 * Math.PI * 2 + t * .6; m.position.set(Math.cos(a) * .17, T + .02 + Math.abs(Math.sin(t * 5 + i)) * .01, .15 + Math.sin(a) * .17); m.rotation.y = -a + t * 2; });
    return g;
  }

  // Basílica de la Soledad: la fachada en forma de biombo de cantera verde y el atrio con escalinata
  function soledad() {
    const g = tile(Array(6).fill('grass'), 1117, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1117);
    b.shape('box', V(0, T, -.4), V(.32, .26, .4), C(VERDE));
    // la fachada-retablo: tres cuerpos con columnas y nichos, más alta que la nave
    for (let j = 0; j < 3; j++) { const w = .5 - j * .1, y = T + j * .14; b.shape('box', V(0, y, -.18), V(w, .14, .05), C(j % 2 ? VERDE2 : VERDE)); for (let k = 0; k < 4; k++) b.shape('cyl12', V(-w / 2 + .04 + k * (w - .08) / 3, y, -.15), V(.012, .13, .012), C('#c8d8b8')); b.shape('box', V(0, y + .03, -.153), V(.05, .08, .004), C('#5a6a4a')); }
    b.shape('cone4', V(0, T + .42, -.18), V(.15, .08, .05), C(VERDE));
    b.shape('ico2', V(0, T + .26, -.45), V(.08, .08, .08), C('#d8c8a8'));
    b.shape('box', V(0, T, .05), V(.9, .06, .4), C('#c8c0a8'));
    for (let i = 0; i < 4; i++) b.shape('box', V(0, T + i * .015, .27 + i * .03), V(.3, .015, .03), C('#d8d0b8'));
    sembrar(b, r, 6, 'arbol', (x, z) => z > .3 && Math.abs(x) > .25);
    tourists(b, r, 8, () => [(r() - .5) * .8, -.05 + r() * .25]);
    g.add(mesh(b)); return g;
  }

  // Puerto Escondido: la playa Zicatela con olas grandes, los surfistas y las palapas
  function puertoEscondido() {
    const g = tile(COSTA, 1118, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1118);
    for (let i = 0; i < 4; i++) { const z = .1 + i * .15; b.shape('box', V(.15, WY + .01, z), V(.9, .02 + (i === 1 ? .03 : 0), .03), C('#f4fbfc'), { rot: E(0, .1, 0) }); }
    for (let i = 0; i < 4; i++) palapa(b, -.5 + i * .25, BY, -.3, .85);
    for (let i = 0; i < 6; i++) { const x = (r() - .5) * 1.4, z = -.5 - r() * .2; if (inHex(x, z, .86)) palm(b, x, BY, z, 1, r, true); }
    for (let k = 0; k < 4; k++) { const x = -.3 + k * .2; b.shape('box', V(x, BY, -.12), V(.02, .12, .006), C(COLS[k]), { rot: E(.3, 0, .2) }); }
    g.add(mesh(b));
    const surfers = [0, 1, 2].map(i => { const sb = new Builder(); sb.shape('box', V(0, 0, 0), V(.025, .008, .08), C(COLS[i + 2])); sb.shape('box', V(0, .008, 0), V(.012, .04, .012), C('#2a2a2a')); sb.shape('oct1', V(0, .055, 0), V(.01, .01, .01), C('#c68a5a')); const m = mesh(sb); g.add(m); return m; });
    g.userData.update = t => surfers.forEach((m, i) => { const k = (t * .08 + i / 3) % 1; m.position.set(-.5 + k * 1.1, WY + .02 + Math.sin(k * 9) * .01, .2 + i * .15 - k * .1); m.rotation.y = Math.PI / 2 - .3; });
    return g;
  }

  // Mazunte: la playa de las tortugas, el campamento y Punta Cometa entrando al mar
  function mazunte() {
    const g = tile(COSTA, 1119, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1119);
    b.shape('ico2', V(.45, WY - .05, -.2), V(.25, .25, .2), C('#7f8a5a'));
    for (let i = 0; i < 10; i++) turtle(b, -.5 + r() * .8, BY, -.15 + r() * .2, r() * 6, .9);
    for (let i = 0; i < 4; i++) palapa(b, -.55 + i * .25, BY, -.45, .8);
    for (let i = 0; i < 6; i++) b.shape('box', V(-.3 + i * .08, BY, -.25), V(.004, .03, .004), C('#8a6a4a'));
    sembrar(b, r, 4, 'palma', (x, z) => z < -.5);
    tourists(b, r, 3, () => [-.2 + r() * .4, -.35]);
    g.add(mesh(b)); return g;
  }

  // Bahías de Huatulco: calas de agua turquesa, yates, la capilla de Santa Cruz y la palapa grande
  function huatulco() {
    const g = tile(['sea', 'sea', 'beach', 'grass', 'grass', 'beach'], 1120, { grass: { top: '#7f9a5a', side: '#647e44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1120);
    templo(b, -.3, -.3, .7, 0, { col: '#fbf6ec', towers: 1, domeCol: '#c8553d', roof: '#c8a860' });
    palapa(b, .1, BY, -.05, 2);
    for (const [x, z, rot] of [[.35, .35, .6], [-.1, .5, 1.2]]) { b.shape('box', V(x, WY, z), V(.07, .04, .2), C('#fbf6ec'), { rot: E(0, rot, 0) }); b.shape('box', V(x, WY + .04, z), V(.05, .03, .08), C('#cfe6ee'), { rot: E(0, rot, 0) }); }
    for (let i = 0; i < 4; i++) foam(b, (r() - .5) * .8, WY + .004, .3 + r() * .3, .08, r());
    sembrar(b, r, 8, 'arbol', (x, z) => z < -.4 && Math.abs(x + .3) > .15);
    tourists(b, r, 5, () => [(r() - .5) * .6, .0 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Lagunas de Chacahua: la barra de arena entre el mar y la laguna, manglares y cocodrilos
  function chacahua() {
    const g = tile(['sea', 'sea', 'beach', 'water', 'water', 'water'], 1121, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1121);
    for (let i = 0; i < 8; i++) { const x = -.5 + r() * .6, z = -.35 + r() * .3; if (inHex(x, z, .86)) mangrove(b, x, WY, z, .9, r); }
    for (const [x, z] of [[-.2, -.1], [.1, -.5]]) { b.shape('box', V(x, WY + .004, z), V(.03, .012, .12), C('#4a5a3a')); b.shape('box', V(x, WY + .01, z + .07), V(.02, .008, .03), C('#4a5a3a')); }
    for (let i = 0; i < 3; i++) palapa(b, .3 + i * .1, BY, .05 + i * .05, .7);
    lancha(b, -.3, WY + .006, .1, .3, '#2f6fb5');
    g.add(mesh(b)); return g;
  }

  // Ex convento de Cuilapam: la basílica abierta en ruinas, sin techo, con sus columnas y arcos
  function cuilapam() {
    const g = tile(Array(6).fill('grass'), 1122, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1122);
    const ST = '#c8b898';
    b.shape('box', V(0, T - .002, -.05), V(.8, .012, .4), C('#d8ccb2'));
    for (const s of [-1, 1]) b.shape('box', V(0, T, -.05 + s * .2), V(.82, .18, .04), C(ST));
    for (let i = 0; i < 6; i++) b.shape('cyl12', V(-.32 + i * .13, T, -.05), V(.022, .24, .022), C('#d8c8a8'));
    arcos(b, -.4, .4, -.05, 6, .26, ST, { depth: .03, y: T });
    templo(b, .45, -.45, .7, 0, { col: '#e6dcc4', towers: 1, dome: false });
    sembrar(b, r, 6, 'arbol', (x, z) => z > .25);
    tourists(b, r, 5, () => [(r() - .5) * .6, (r() - .5) * .2 - .05]);
    g.add(mesh(b)); return g;
  }

  // Yagul: la fortaleza en el cerro de roca, el palacio de los seis patios y el juego de pelota grande
  function yagul() {
    const g = tile(Array(6).fill('grass'), 1123, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1123);
    pena(b, r, -.25, -.4, .3, .4, ['#9a8a78', '#8a7a68', '#a89888']);
    for (let i = 0; i < 6; i++) { const x = .0 + (i % 3) * .2, z = -.05 + Math.floor(i / 3) * .2; b.shape('box', V(x, T, z), V(.18, .04, .18), C('#b8a888')); b.shape('box', V(x, T + .04, z), V(.1, .004, .1), C('#c8bca0')); for (const [dx, dz] of [[1, 0], [0, 1]]) b.shape('box', V(x + dx * .08, T + .04, z + dz * .08), V(dz ? .16 : .02, .05, dx ? .16 : .02), C('#a89a80')); }
    b.shape('box', V(-.4, T - .002, .35), V(.4, .012, .1), C('#d8c8a6'));
    for (const s of [-1, 1]) b.shape('box', V(-.4, T, .35 + s * .08), V(.4, .06, .06), C('#a89a80'));
    sembrar(b, r, 8, 'sahuaro', (x, z) => z > .5 || x > .55);
    tourists(b, r, 4, () => [.2 + (r() - .5) * .3, .1 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Pueblos Mancomunados: el puente colgante sobre la barranca entre el bosque de pinos y las cabañas
  function mancomunados() {
    const g = tile(Array(6).fill('grass'), 1124, { grass: { top: '#6f9a55', side: '#5a8044' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1124);
    for (const s of [-1, 1]) barranca(b, s, .28, .3, ['#9a8a70', '#8a7a62', '#a8987e']);
    b.shape('box', V(0, T - .002, 0), V(.12, .012, 1.5), C('#5fb3c8'));
    // el puente: tablas colgando en curva y los cables
    for (let i = 0; i <= 10; i++) { const t = i / 10, x = -.28 + t * .56, y = T + .3 - Math.sin(t * Math.PI) * .06; b.shape('box', V(x, y, 0), V(.05, .008, .08), C('#a0703f')); }
    for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { const t0 = i / 10, t1 = (i + 1) / 10; bar(b, V(-.28 + t0 * .56, T + .36 - Math.sin(t0 * Math.PI) * .06, s * .04), V(-.28 + t1 * .56, T + .36 - Math.sin(t1 * Math.PI) * .06, s * .04), .004, '#5a4632'); }
    for (const x of [-.6, .6]) { b.shape('box', V(x, T + .3, .3), V(.12, .08, .1), C('#9a6e4a')); b.gable(x, T + .38, .3, .14, .12, .06, C('#5a3a2a'), 0); }
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const x = s * (.4 + r() * .3), z = (r() - .5) * 1.2; if (inHex(x, z, .86) && Math.abs(z - .3) > .1) fir(b, x, T + .3, z, .8, r); }
    person(b, .05, T + .25, 0, '#e8433a');
    g.add(mesh(b)); return g;
  }

  // la calenda: los monos de calenda gigantes y las marmotas bailando frente al templo, con la banda
  function calenda() {
    const g = tile(Array(6).fill('grass'), 1125, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1125);
    templo(b, 0, -.5, 1, 0, { col: VERDE, trim: VERDE2, domeCol: '#d8c8a8' });
    for (let i = 0; i < 5; i++) { const x = -.5 + i * .25; b.shape('box', V(x, T, .55), V(.006, .25, .006), C('#8a6a4a')); }
    tourists(b, r, 10, () => [(r() - .5) * 1.1, .3 + r() * .25]);
    for (let i = 0; i < 4; i++) { person(b, -.5 + i * .06, T, .1, '#fbf6ec', true); b.shape('cone8', V(-.5 + i * .06, T + .03, .12), V(.012, .03, .012), C('#e2ae3a'), { rot: E(-1.2, 0, 0) }); }
    g.add(mesh(b));
    const parts = [];
    for (let i = 0; i < 3; i++) { const mb = new Builder(), c = COLS[i * 2]; mb.shape('cone8', V(0, 0, 0), V(.06, .22, .06), C(c)); mb.shape('box', V(0, .12, 0), V(.16, .025, .025), C(c)); mb.shape('oct1', V(0, .27, 0), V(.045, .055, .045), C('#e8c8a0')); mb.shape('box', V(0, .31, 0), V(.06, .03, .06), C('#2a2420')); const m = mesh(mb); g.add(m); parts.push(m); }
    for (let i = 0; i < 2; i++) { const mb = new Builder(); mb.shape('cyl6', V(0, 0, 0), V(.004, .3, .004), C('#5a4632')); mb.shape('ico2', V(0, .3, 0), V(.07, .07, .07), C(['#e8433a', '#2f6fb5'][i])); mb.shape('cone8', V(0, .36, 0), V(.02, .05, .02), C('#f2c230')); const m = mesh(mb); g.add(m); parts.push(m); }
    g.userData.update = t => parts.forEach((m, i) => { const a = i / parts.length * Math.PI * 2 + t * .3; m.position.set(Math.cos(a) * .25, T + Math.abs(Math.sin(t * 3 + i)) * .02, -.05 + Math.sin(a) * .15); m.rotation.y = Math.sin(t * 2 + i) * .6; });
    return g;
  }

  return {
    barroNegro, alebrijes, mezcal, tapetes, chocolate, tlayudas,
    monteAlban, hierveAgua, tule, santoDomingo, mitla, guelaguetza, soledad, puertoEscondido,
    mazunte, huatulco, chacahua, cuilapam, yagul, mancomunados, calenda,
  };
});
