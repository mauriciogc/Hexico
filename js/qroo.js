// Quintana Roo: medianos y pro. Se registra como «qroo».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { house, palm, palapa, boat, foam, ceiba, bigLeaf } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const PIEDRA = '#d8ccb0', PIEDRA2 = '#c4b898';
const COSTA = ['sea', 'sea', 'sea', 'beach', 'beach', 'beach'];
const SELVA = { grass: { top: '#5f9a4a', side: '#4a7a3a' } };
const CARIBE = ['#3fd0d8', '#2fb8d0', '#1f8ab8', '#1a6aa0'];
// agua cristalina: el fondo se ve, así que se dibuja como piso turquesa con lo de abajo encima
const CLARA = { grass: { top: '#6fd8dc', side: '#3fa8c0' } };

registrar('qroo', ctx => {
  const { tile, mesh, T } = ctx;
  const { parkTree, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, laguna, estatua, lancha, faro, sembrar, barranca } = estadoKit(T);
  const WY = T * .35, BY = T * .62;
  const selva = (b, r, n, keep) => { for (let i = 0; i < n * 3 && n > 0; i++) { const x = (r() - .5) * 1.8, z = (r() - .5) * 1.6; if (!inHex(x, z, .88) || !keep(x, z)) continue; n--; (i % 3 ? ceiba : bigLeaf)(b, x, T, z, .85 + r() * .3, r); } };
  const pez = (b, x, y, z, rot, c) => { b.shape('box', V(x, y, z), V(.012, .016, .03), C(c), { rot: E(0, rot, 0) }); b.shape('cone4', V(x - Math.sin(rot) * .02, y + .002, z - Math.cos(rot) * .02), V(.01, .016, .004), C(c), { rot: E(Math.PI / 2, rot, 0) }); };
  const coral = (b, r, x, z, y) => { const c = ['#f07a8a', '#f2a030', '#9b59b6', '#e8c040', '#f4a6c0'][Math.floor(r() * 5)]; for (let k = 0; k < 3; k++) b.shape(k % 2 ? 'oct1' : 'cone4', V(x + (k - 1) * .03, y, z + (r() - .5) * .03), V(.035, .05 + r() * .03, .035), C(c)); };

  // ================= MEDIANOS =================

  // chicleros: los chicozapotes rayados en zigzag, las bolsas de resina, el caldero y el campamento en la selva
  function chicle(seed = 1401) {
    const g = tile(Array(6).fill('grass'), seed, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 7; i++) { const x = -.5 + (i % 4) * .33 + (r() - .5) * .1, z = -.45 + Math.floor(i / 4) * .5; if (!inHex(x, z, .84)) continue; b.shape('trunk', V(x, T, z), V(.025, .22, .025), C('#7a6a50')); for (let k = 0; k < 4; k++) b.shape('box', V(x + .022, T + .03 + k * .04, z), V(.004, .006, .03), C('#e8dcb0'), { rot: E(k % 2 ? .6 : -.6, 0, 0) }); b.shape('oct1', V(x, T + .26, z), V(.12, .07, .12), C('#3f7a3a'), { sway: .3 }); }
    b.shape('cyl12', V(.1, T, .2), V(.06, .06, .06), C('#3a3a3a')); smoke(b, .1, T + .08, .2, r, 3);
    b.gable(-.3, T, .3, .2, .2, .12, C('#c8a860'), 0);
    for (let k = 0; k < 4; k++) b.shape('box', V(.3 + (k % 2) * .05, T, .3 + Math.floor(k / 2) * .05), V(.04, .035, .04), C('#e8dcb0'));
    people(b, 3, r, i => [[.2, .1, true], [-.1, .2, true], [.35, -.2, true]][i]);
    g.add(mesh(b)); return g;
  }

  // cooperativa de langosta: el muelle con las trampas apiladas, las lanchas y la palapa de los pescadores
  function langosta(seed = 1402) {
    const g = tile(COSTA, seed, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    bar(b, V(-.2, WY + .02, -.1), V(.25, WY + .02, .4), .06, '#a0703f', .015);
    for (let k = 0; k < 9; k++) b.shape('box', V(-.45 + (k % 3) * .06, BY + Math.floor(k / 3) * .04, -.2), V(.05, .04, .05), C(k % 2 ? '#a0703f' : '#c8a060'));
    for (let k = 0; k < 4; k++) b.shape('box', V(-.3 + k * .03, BY + .005, -.35), V(.024, .01, .04), C('#d8432e'));
    palapa(b, -.35, BY, -.45, 1);
    for (const [x, z, rot, c] of [[.3, .2, 1.2, '#2f8fb5'], [.1, .5, .6, '#fbf6ec'], [.5, .45, 1.8, '#e8433a']]) boat(b, x, WY, z, rot, c);
    people(b, 3, r, i => [[-.4, -.1], [-.2, -.25], [.1, .2]][i]);
    g.add(mesh(b)); return g;
  }

  // cabañas en la playa (Tulum): palapas de madera entre palmas, camastros, columpios y la arena blanca
  function cabanasPlaya(seed = 1403) {
    const g = tile(COSTA, seed, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (const [x, z] of [[-.5, -.4], [-.2, -.5], [.15, -.45]]) { b.shape('box', V(x, BY, z), V(.12, .08, .1), C('#c8a070')); b.shape('cone8', V(x, BY + .08, z), V(.11, .1, .09), C('#c8a860')); }
    for (let i = 0; i < 4; i++) { b.shape('box', V(-.35 + i * .15, BY, -.15), V(.05, .015, .1), C('#fbf6ec')); }
    for (const s of [-1, 1]) b.shape('box', V(.4 + s * .04, BY, -.2), V(.008, .12, .008), C('#8a6a4a')); b.shape('box', V(.4, BY + .12, -.2), V(.1, .008, .008), C('#8a6a4a')); bar(b, V(.4, BY + .12, -.2), V(.4, BY + .04, -.2), .004, '#d9c8a8');
    sembrar(b, r, 8, 'palma', (x, z) => z < -.05 && z > -.7);
    people(b, 3, r, i => [[-.3, -.05], [0, -.1], [.2, -.05]][i]);
    g.add(mesh(b)); return g;
  }

  // kayaks en la laguna: el embarcadero, los kayaks de colores y los manglares bajos
  function kayaks(seed = 1404) {
    const g = tile(['water', 'water', 'water', 'water', 'grass', 'grass'], seed, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    bar(b, V(-.1, WY + .02, -.45), V(-.1, WY + .02, -.1), .07, '#a0703f', .015);
    for (let k = 0; k < 6; k++) b.shape('box', V(.1 + k * .05, T, -.5), V(.03, .015, .14), C(['#f2c230', '#e8433a', '#2fa3d9', '#3a9a6a', '#f07a1a', '#e84a8a'][k]));
    selva(b, r, 6, (x, z) => z < -.5);
    g.add(mesh(b));
    const ks = [0, 1, 2].map(i => { const kb = new Builder(); kb.shape('box', V(0, 0, 0), V(.03, .015, .14), C(['#f2c230', '#e8433a', '#2fa3d9'][i])); kb.shape('box', V(0, .015, 0), V(.012, .035, .012), C('#3a3a3a')); kb.shape('oct1', V(0, .055, 0), V(.01, .01, .01), C('#c68a5a')); bar(kb, V(-.05, .03, 0), V(.05, .04, 0), .004, '#f2f2f2'); const m = mesh(kb); g.add(m); return m; });
    g.userData.update = t => ks.forEach((m, i) => { const a = t * .12 + i * 2.1; m.position.set(Math.cos(a) * .35, WY + .005, .2 + Math.sin(a) * .25); m.rotation.y = -a; });
    return g;
  }

  // kitesurf: la playa con viento, las cometas de colores y los que brincan sobre las olas
  function kitesurf(seed = 1405) {
    const g = tile(COSTA, seed, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 5; i++) foam(b, (r() - .5) * 1, WY + .004, .2 + r() * .4, .08, .2);
    for (let i = 0; i < 3; i++) b.shape('box', V(-.4 + i * .2, BY, -.3), V(.1, .006, .05), C(['#f2c230', '#e8433a', '#2fa3d9'][i]));
    palapa(b, .4, BY, -.45, 1);
    sembrar(b, r, 4, 'palma', (x, z) => z < -.45 && x < .2);
    g.add(mesh(b));
    const kites = [0, 1, 2].map(i => { const kb = new Builder(), c = ['#e8433a', '#f2c230', '#3a9a6a'][i]; kb.shape('box', V(0, 0, 0), V(.02, .006, .06), C('#fbf6ec')); kb.shape('box', V(0, .006, 0), V(.012, .035, .012), C('#2a2a2a')); bar(kb, V(0, .04, 0), V(.15, .35, -.05), .002, '#f2f2f2'); kb.shape('cyl12', V(.15, .35, -.05), V(.1, .01, .04), C(c), { rot: E(0, 0, .3) }); const m = mesh(kb); g.add(m); return m; });
    g.userData.update = t => kites.forEach((m, i) => { const k = (t * .05 + i / 3) % 1; m.position.set(-.5 + k * 1, WY + .01 + Math.abs(Math.sin(t * 2 + i)) * .03, .25 + i * .15); m.rotation.y = .2 + Math.sin(t + i) * .2; });
    return g;
  }

  // vivero de corales: el agua clara sobre las estructuras con corales creciendo, buzos y la lancha
  function corales(seed = 1406) {
    const g = tile(Array(6).fill('grass'), seed, CLARA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 4; i++) { const x = -.35 + (i % 2) * .5, z = -.2 + Math.floor(i / 2) * .4; for (let k = 0; k < 4; k++) bar(b, V(x - .1 + k * .07, T, z - .08), V(x - .1 + k * .07, T, z + .08), .008, '#8a9098'); for (let k = 0; k < 5; k++) coral(b, r, x - .08 + r() * .16, z - .06 + r() * .12, T + .005); }
    for (let i = 0; i < 8; i++) pez(b, (r() - .5) * 1, T + .06, (r() - .5) * .8, r() * 6, ['#f2c230', '#2fa3d9', '#e8433a', '#fbf6ec'][i % 4]);
    boat(b, .4, T + .12, .5, .4, '#fbf6ec');
    for (let i = 0; i < 2; i++) { const x = -.1 + i * .3; b.shape('box', V(x, T + .05, .05), V(.016, .016, .06), C('#2a2a2a')); b.shape('box', V(x, T + .065, .09), V(.02, .004, .03), C('#f2c230')); }
    for (let i = 0; i < 6; i++) b.shape('box', V((r() - .5) * 1.2, T + .11, (r() - .5) * 1), V(.12, .002, .01), C('#e8fafc'), { rot: E(0, r() * 3, 0), sway: .3 });
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // promontorio sobre la caleta, la muralla con su torre de vigía, iguanas y bañistas en la playa de abajo
  function tulum() {
    const E6 = ['sea', 'sea', 'beach', 'grass', 'grass', 'grass'];
    const g = tile(E6, 1411, { grass: { top: '#c8c4a0', side: '#a8a080' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1411), K = terreno(E6, 1411, T);
    const P1 = '#cfc6b0', P2 = '#b8ae96', P3 = '#a89e88';
    // El Castillo: basamento escalonado, el templo con sus dos columnas-serpiente y el remate
    const [cx, cz] = K.cerca(['grass'], ['sea', 'beach'], .2, .32, { cz: -.2 });
    b.shape('box', V(cx, T, cz), V(.42, .05, .3), C(P2));
    b.shape('box', V(cx, T + .05, cz - .02), V(.34, .05, .24), C(P1));
    b.shape('box', V(cx, T + .1, cz - .02), V(.22, .09, .14), C(P1));
    b.shape('box', V(cx, T + .19, cz - .02), V(.24, .02, .16), C(P3));
    b.shape('box', V(cx, T + .21, cz - .02), V(.16, .04, .1), C(P1));
    for (const s of [-1, 1]) { b.shape('box', V(cx + s * .035, T + .1, cz + .055), V(.025, .085, .025), C(P2)); b.shape('box', V(cx + s * .035, T + .1, cz + .068), V(.02, .02, .01), C('#a86a52')); }
    b.shape('box', V(cx, T + .11, cz + .051), V(.04, .07, .004), C('#2a2420'));
    for (const s of [-1, 1]) b.shape('box', V(cx + s * .19, T + .05, cz + .02), V(.1, .07, .14), C(P1)); // las alas
    for (let i = 0; i < 6; i++) b.shape('box', V(cx, T + i * .017, cz - .16 - i * .02), V(.12, .017, .03), C(P2)); // escalinata hacia tierra
    // Templo del Dios del Viento sobre la caleta
    const [tx, tz] = K.cerca(['grass'], ['sea', 'beach'], .08, .14, { cx: -.5, cz: .1 });
    b.shape('ico1', V(tx, T - .02, tz), V(.12, .07, .1), C('#9a9078'), { jitter: .1, rand: r });
    b.shape('box', V(tx, T + .04, tz), V(.09, .05, .08), C(P1)); b.shape('box', V(tx, T + .09, tz), V(.07, .06, .06), C(P1)); b.shape('box', V(tx, T + .09, tz + .031), V(.02, .035, .004), C('#2a2420')); b.shape('box', V(tx, T + .15, tz), V(.08, .015, .07), C(P3));
    // la muralla con su torre de vigía al fondo
    for (let x = -.7; x < .66; x += .1) { if (!inHex(x, -.55, .9)) continue; b.shape('box', V(x + .05, T, -.55), V(.1, .07, .05), C(P2)); }
    b.shape('box', V(.55, T, -.5), V(.1, .12, .1), C(P1)); b.shape('box', V(.55, T + .12, -.5), V(.07, .04, .07), C(P1));
    // palmas y matorral en tierra, lejos del borde
    for (const [x, z] of K.pts(['grass'], 9, r, { aparte: ['sea', 'beach'], d: .12, sep: .12 })) if (Math.hypot(x - cx, z - cz) > .3 && z > -.5) (r() < .55 ? palm(b, x, T, z, .9, r, true) : b.shape('oct1', V(x, T + .02, z), V(.06, .035, .05), C('#6f9a4a')));
    // iguanas en las piedras del templo
    for (const [x, z] of [[cx - .14, cz + .12], [cx + .2, cz + .1], [tx + .06, tz - .05]]) { b.shape('box', V(x, T + .055, z), V(.035, .01, .01), C('#7a8a5a')); b.shape('box', V(x + .025, T + .055, z), V(.03, .004, .004), C('#6a7a4a')); }
    // bañistas, toallas y una sombrilla en la arena de la caleta
    for (const [x, z] of K.pts(['beach'], 6, r, { sep: .08 })) { if (r() < .5) b.shape('box', V(x, T * .62, z), V(.05, .004, .025), C(['#e84a8a', '#2fa3d9', '#f2c230'][Math.floor(r() * 3)])); else person(b, x, T * .62, z, PEOPLE[Math.floor(r() * 8)]); }
    tourists(b, r, 6, () => [cx + (r() - .5) * .4, cz - .2 - r() * .15]);
    for (let i = 0; i < 6; i++) { const [x, z] = K.pts(['sea'], 1, r)[0] || [0, .5]; foam(b, x, WY + .004, z, .07, r() * 6); }
    g.add(mesh(b));
    const lb = new Builder(); lb.shape('box', V(0, 0, 0), V(.05, .02, .14), C('#fbf6ec')); lb.shape('box', V(0, .02, .02), V(.045, .006, .06), C('#3fa8c8')); const lm = mesh(lb); g.add(lm);
    g.userData.update = t => { const a = t * .12; lm.position.set(.25 + Math.cos(a) * .22, WY + .01, .5 + Math.sin(a) * .1); lm.rotation.y = -a; };
    return g;
  }

  // Laguna de Bacalar: las franjas de siete azules, el muelle con hamacas en el agua y el fuerte
  function bacalar() {
    const g = tile(['water', 'water', 'water', 'water', 'grass', 'grass'], 1412, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1412);
    for (let i = 0; i < 6; i++) { const z = -.3 + i * .18; const hw = halfW(z, .92); b.shape('box', V(0, WY + .002, z), V(hw * 2, .004, .18), C(['#bff4ee', '#7fe0e0', '#3fd0d8', '#2fb8d0', '#1f8ab8', '#1a6aa0'][i])); }
    bar(b, V(.2, WY + .02, -.5), V(.2, WY + .02, -.05), .06, '#a0703f', .015);
    for (const s of [-1, 1]) { b.shape('box', V(.2 + s * .08, WY, -.12), V(.006, .08, .006), C('#8a6a4a')); }
    bar(b, V(.12, WY + .06, -.12), V(.28, WY + .06, -.12), .02, '#e8433a', .005);
    b.shape('box', V(-.4, T, -.55), V(.18, .08, .14), C('#a89a8a')); for (let k = 0; k < 4; k++) b.shape('box', V(-.46 + k * .04, T + .08, -.48), V(.02, .02, .02), C('#988a7a'));
    selva(b, r, 6, (x, z) => z < -.5 && Math.abs(x + .4) > .14);
    g.add(mesh(b)); return g;
  }

  // Cobá: la gran pirámide Nohoch Mul que sale de la selva, con la escalinata y las bicis en el sacbé
  function coba() {
    const g = tile(Array(6).fill('grass'), 1413, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1413);
    let w = .5, y = T;
    for (let i = 0; i < 7; i++) { b.shape('box', V(0, y, -.2), V(w, .08, w * .8), C(i % 2 ? '#a8a088' : '#b8ac94')); y += .08; w *= .88; }
    b.shape('box', V(0, y, -.2), V(.12, .07, .09), C('#c8bca0'));
    bar(b, V(0, T, .1), V(0, y, -.2 + w * .3), .1, '#d0c4a8', .02);
    b.shape('box', V(0, T - .002, .45), V(.12, .012, .5), C('#e0d8c0'));
    for (let i = 0; i < 3; i++) { const z = .35 + i * .12; b.shape('box', V(.02, T + .02, z), V(.008, .025, .05), C('#3a3a3a')); person(b, .02, T + .02, z, PEOPLE[i]); }
    selva(b, r, 16, (x, z) => Math.hypot(x, z + .2) > .38 && Math.abs(x) > .1);
    g.add(mesh(b)); return g;
  }

  // de Ixchel en ruinas, el mar turquesa abierto, y los carritos de golf llegando
  function islaMujeres() {
    const E6 = ['sea', 'sea', 'sea', 'sea', 'grass', 'grass'];
    const g = tile(E6, 1414, { grass: { top: '#c8c09a', side: '#a8a07a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1414), K = terreno(E6, 1414, T);
    // la punta de roca entrando al mar
    for (let i = 0; i < 7; i++) { const a = -2.4 + i * .3, d = .35 + r() * .1; b.shape('ico1', V(Math.cos(a) * d, T - .04, -.25 + Math.sin(a) * d * .6), V(.1, .06, .08), C(['#9a9080', '#a89e8a', '#8a8070'][i % 3]), { jitter: .12, rand: r }); }
    // el faro blanco con franja roja y su casita
    faro(b, .25, -.5, .32, { a: '#fbf6ec', c: '#c8352e' });
    b.shape('box', V(.4, T, -.45), V(.12, .07, .1), C('#fbf6ec')); b.shape('box', V(.4, T + .07, -.45), V(.13, .01, .11), C('#c8352e'));
    // el templo de Ixchel: muros de piedra caídos en la orilla
    for (const [x, z, w, d, h] of [[-.35, -.35, .14, .03, .08], [-.42, -.3, .03, .12, .06], [-.28, -.3, .03, .1, .05]]) b.shape('box', V(x, T, z), V(w, h, d), C('#c8c0a8'));
    // andador de esculturas de colores (figuras abstractas grandes)
    const ESC = ['#e8433a', '#f2c230', '#2fa3d9', '#3a9a6a', '#e84a8a', '#f07a1a'];
    b.shape('box', V(-.05, T - .002, -.55), V(.6, .012, .08), C('#e6e0d2'));
    for (let i = 0; i < 6; i++) { const x = -.3 + i * .1, z = -.48; if (!K.es(x, z, ['grass'])) continue; const h = .06 + (i % 3) * .03; b.shape(i % 2 ? 'cone4' : 'box', V(x, T, z), V(.03, h, .03), C(ESC[i]), { rot: E(0, i, 0) }); b.shape('oct1', V(x, T + h + .01, z), V(.018, .018, .018), C(ESC[(i + 2) % 6])); }
    // carritos de golf y turistas
    for (let i = 0; i < 3; i++) { const x = -.05 + i * .14, z = -.65; if (!inHex(x, z, .86)) continue; b.shape('box', V(x, T + .02, z), V(.06, .025, .09), C(['#fbf6ec', '#f2c230', '#e84a8a'][i])); b.shape('box', V(x, T + .07, z), V(.065, .006, .09), C('#fbf6ec')); for (const s of [-1, 1]) b.shape('box', V(x + s * .028, T + .02, z), V(.004, .05, .004), C('#5a5a5a')); for (const s of [-1, 1]) for (const t of [-1, 1]) b.shape('cyl6', V(x + s * .03, T + .012, z + t * .03), V(.012, .006, .012), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); }
    tourists(b, r, 6, () => [-.05 + (r() - .5) * .5, -.52 + (r() - .5) * .04]);
    for (const [x, z] of K.pts(['sea'], 7, r, { sep: .15 })) foam(b, x, WY + .004, z, .08, r() * 6);
    boat(b, -.2, WY, .45, .8, '#fbf6ec'); boat(b, .35, WY, .2, 2.2, '#2fa3d9');
    g.add(mesh(b)); return g;
  }

  // de colores, los abanicos, los peces y los buzos con sus burbujas
  function cozumel() {
    const g = tile(Array(6).fill('grass'), 1415, { grass: { top: '#9adcd8', side: '#3fa8c0' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1415);
    const Y0 = T, AG = T + .15; // fondo y superficie
    // manchas de arena y de pasto marino en el fondo
    for (let i = 0; i < 6; i++) b.shape('cyl12', V((r() - .5) * 1.2, Y0 - .004, (r() - .5) * 1), V(.12 + r() * .1, .008, .1), C(i % 2 ? '#7ab89a' : '#d8e8d8'));
    // cabezas de coral: montículos con brazos y abanicos
    const COR = ['#f07a8a', '#f2a030', '#9b59b6', '#e8c040', '#f4a6c0', '#e86a3a'];
    for (let i = 0; i < 9; i++) {
      const x = (r() - .5) * 1.2, z = (r() - .5) * 1; if (!inHex(x, z, .78)) continue;
      b.shape('ico1', V(x, Y0 - .01, z), V(.09, .07, .08), C(['#c8a888', '#b89878'][i % 2]), { jitter: .2, rand: r });
      for (let k = 0; k < 4; k++) { const a = r() * 6.28; b.shape(k % 2 ? 'cone4' : 'oct1', V(x + Math.cos(a) * .05, Y0 + .03 + r() * .03, z + Math.sin(a) * .05), V(.025, .04 + r() * .03, .025), C(COR[Math.floor(r() * 6)])); }
      if (i % 3 === 0) b.shape('box', V(x + .05, Y0 + .02, z), V(.004, .08, .07), C('#9b59b6'), { rot: E(0, r() * 3, 0), sway: .4 });
    }
    // peces en cardumen y sueltos
    const pez = (x, y, z, rot, c, sc = 1) => { b.shape('ico1', V(x, y, z), V(.012 * sc, .014 * sc, .028 * sc), C(c), { rot: E(0, rot, 0) }); b.shape('cone4', V(x - Math.sin(rot) * .026 * sc, y, z - Math.cos(rot) * .026 * sc), V(.012 * sc, .02 * sc, .004), C(c), { rot: E(Math.PI / 2, rot, 0) }); };
    for (let i = 0; i < 14; i++) pez(.2 + (r() - .5) * .25, Y0 + .08 + r() * .04, -.2 + (r() - .5) * .2, 1.2, '#f2d030', .8);
    for (let i = 0; i < 8; i++) pez((r() - .5) * 1, Y0 + .05 + r() * .06, (r() - .5) * .8, r() * 6, ['#2fa3d9', '#e8433a', '#fbf6ec', '#3a9a6a'][i % 4], 1.2);
    // la tortuga y los buzos con tanque, aletas y burbujas
    b.shape('ico1', V(-.35, Y0 + .07, .15), V(.06, .02, .07), C('#6a7a4a')); for (const s of [-1, 1]) b.shape('box', V(-.35 + s * .06, Y0 + .07, .18), V(.05, .006, .025), C('#7a8a5a'), { rot: E(0, s * .5, 0) });
    for (const [x, z, rot] of [[-.1, .25, .4], [.25, .35, -.3]]) { const c = Math.cos(rot), sn = Math.sin(rot); b.shape('box', V(x, Y0 + .1, z), V(.025, .02, .07), C('#2a2a2a'), { rot: E(0, rot, 0) }); b.shape('cyl6', V(x, Y0 + .12, z), V(.008, .04, .008), C('#f2c230'), { rot: E(Math.PI / 2, rot, 0) }); b.shape('oct1', V(x + sn * .045, Y0 + .1, z + c * .045), V(.013, .013, .013), C('#2a2a2a')); for (const s of [-1, 1]) b.shape('box', V(x - sn * .05 + c * s * .01, Y0 + .1, z - c * .05 - sn * s * .01), V(.012, .003, .03), C('#f2c230'), { rot: E(0, rot, 0) }); for (let k = 0; k < 4; k++) b.shape('oct1', V(x + sn * .05, Y0 + .13 + k * .025, z + c * .05), V(.006, .006, .006), C('#e8fafc')); }
    // la superficie del agua: reflejos y la lancha de los buzos con su bandera
    for (let i = 0; i < 8; i++) b.shape('box', V((r() - .5) * 1.2, AG, (r() - .5) * 1), V(.14, .002, .008), C('#ffffff'), { rot: E(0, r() * 3, 0), sway: .3 });
    b.shape('box', V(.4, AG, -.45), V(.08, .035, .22), C('#fbf6ec'), { rot: E(0, .4, 0) }); b.shape('box', V(.4, AG + .035, -.45), V(.06, .03, .07), C('#2fa3d9'), { rot: E(0, .4, 0) });
    b.shape('box', V(.45, AG + .035, -.52), V(.004, .07, .004), C('#5a5a5a')); b.shape('box', V(.47, AG + .09, -.52), V(.04, .025, .003), C('#c8352e')); b.shape('box', V(.47, AG + .09, -.519), V(.04, .004, .003), C('#fbf6ec'), { rot: E(0, 0, .55) });
    g.add(mesh(b)); return g;
  }

  // Gran Cenote: el cenote abierto con agua transparente, las raíces, las plataformas de madera y los nadadores
  function granCenote() {
    const g = tile(Array(6).fill('grass'), 1416, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1416);
    b.shape('cyl12', V(0, T - .002, 0), V(.42, .012, .36), C('#a89a80'));
    b.shape('cyl12', V(0, T + .002, 0), V(.36, .012, .3), C('#5fd8e0'));
    b.shape('ico1', V(.1, T + .01, -.05), V(.16, .05, .1), C('#8a7e6a'));
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; b.shape('box', V(Math.cos(a) * .37, T - .02, Math.sin(a) * .31), V(.004, .1, .004), C('#6a5a3a'), { sway: .4 }); b.shape('box', V(Math.cos(a) * .42, T, Math.sin(a) * .36), V(.06, .05, .04), C('#b8aa90'), { rot: E(0, -a, 0) }); }
    bar(b, V(-.3, T + .02, .2), V(-.05, T + .02, .1), .06, '#a0703f', .012);
    for (let i = 0; i < 6; i++) b.shape('oct1', V((r() - .5) * .4, T + .015, (r() - .5) * .3), V(.012, .008, .012), C('#c68a5a'));
    for (let i = 0; i < 4; i++) pez(b, (r() - .5) * .3, T + .006, (r() - .5) * .25, r() * 6, '#5a6a7a');
    selva(b, r, 12, (x, z) => Math.hypot(x, z * 1.15) > .5);
    g.add(mesh(b)); return g;
  }

  // en la calle de arena, los flamencos en la orilla y el tiburón ballena junto a la lancha
  function holbox() {
    const E6 = ['sea', 'sea', 'sea', 'beach', 'beach', 'beach'];
    const g = tile(E6, 1417, { beach: { top: '#f2e8d0', side: '#d8ccb0' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1417), K = terreno(E6, 1417, T), BYY = T * .62;
    const COLS = ['#e84a8a', '#2fa3d9', '#f2c230', '#3a9a6a', '#f07a1a', '#9b59b6'];
    // la calle de arena con casas a los dos lados
    const casasPts = K.pts(['beach'], 7, r, { aparte: ['sea'], d: .14, sep: .2 });
    casasPts.forEach(([x, z], i) => { b.shape('box', V(x, BYY, z), V(.13, .08, .1), C(COLS[i % 6])); b.shape('box', V(x, BYY + .02, z + .051), V(.03, .05, .004), C('#5a3a2a')); b.shape('box', V(x + .04, BYY + .045, z + .051), V(.025, .025, .004), C('#fbf6ec')); b.shape('cone4', V(x, BYY + .08, z), V(.11, .07, .09), C('#c8a860')); for (let k = 0; k < 2; k++) b.shape('box', V(x - .05 + k * .1, BYY, z + .07), V(.006, .06, .006), C('#8a6a4a')); });
    // carritos de golf
    for (const [x, z] of K.pts(['beach'], 3, r, { aparte: ['sea'], d: .1, sep: .2 })) { b.shape('box', V(x, BYY + .02, z), V(.06, .025, .09), C('#fbf6ec')); b.shape('box', V(x, BYY + .07, z), V(.065, .006, .09), C('#3a9a6a')); for (const s of [-1, 1]) b.shape('box', V(x + s * .028, BYY + .02, z), V(.004, .05, .004), C('#5a5a5a')); }
    // palmas, hamacas y flamencos en la orilla
    for (const [x, z] of K.pts(['beach'], 6, r, { sep: .14 })) palm(b, x, BYY, z, .9, r, true);
    for (const [x, z] of K.pts(['sea'], 6, r, { aparte: ['beach'], d: 0, sep: .05 }).filter(([x, z]) => !K.lejos(x, z, ['beach'], .12))) { b.shape('box', V(x, WY, z), V(.003, .04, .003), C('#e86a7a')); b.shape('ico1', V(x, WY + .045, z), V(.016, .012, .025), C('#f48aa0')); }
    boat(b, .25, WY, .35, .4, '#fbf6ec');
    g.add(mesh(b));
    const sb = new Builder();
    sb.shape('ico1', V(0, 0, 0), V(.06, .03, .22), C('#4a5a6a'));
    for (let k = 0; k < 12; k++) sb.shape('box', V((r() - .5) * .08, .022, (r() - .5) * .3), V(.008, .004, .008), C('#e8ecf0'));
    sb.shape('cone4', V(0, .02, .02), V(.008, .05, .03), C('#4a5a6a'));
    sb.shape('cone4', V(0, 0, -.22), V(.005, .07, .04), C('#4a5a6a'), { rot: E(Math.PI / 2, 0, 0), sway: 1 });
    const shark = mesh(sb); g.add(shark);
    g.userData.update = t => { const a = t * .15; shark.position.set(.05 + Math.cos(a) * .25, WY - .01, .4 + Math.sin(a) * .12); shark.rotation.y = -a + Math.PI; };
    return g;
  }

  // escalonados en forma de pirámide sobre la arena, las albercas, sombrillas y el mar de dos azules
  function cancun() {
    const E6 = ['sea', 'sea', 'beach', 'beach', 'water', 'beach'];
    const g = tile(E6, 1418, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1418), K = terreno(E6, 1418, T), BYY = T * .62;
    // la franja: busco puntos de arena lejos de los dos agua y pongo ahí los hoteles en fila
    // la franja es la arena que tiene mar de un lado y laguna del otro (cerca de los dos)
    const arena = K.pts(['beach'], 60, r, { aparte: ['sea', 'water'], d: .08, sep: .04, m: .8 }).filter(([x, z]) => !K.lejos(x, z, ['sea'], .3) && !K.lejos(x, z, ['water'], .3));
    const ejes = arena.sort((a, c) => a[1] - c[1]);
    const HOT = ['#fbf6ec', '#f2e6cc', '#e8dcc4', '#f6d8c8', '#d8e4ea'];
    let last = null, n = 0;
    for (const [x, z] of ejes) {
      if (last && Math.hypot(x - last[0], z - last[1]) < .2) continue; last = [x, z]; n++;
      const h = .14 + r() * .18, w = .14, col = HOT[n % 5];
      if (n % 2) { for (let k = 0; k < 4; k++) b.shape('box', V(x, BYY + k * h / 4, z), V(w * (1 - k * .18), h / 4, w * .8 * (1 - k * .18)), C(col)); for (let k = 0; k < 4; k++) b.shape('box', V(x, BYY + k * h / 4 + h / 8, z), V(w * (1 - k * .18) + .004, .008, w * .8 * (1 - k * .18) + .004), C('#8fb3c9')); }
      else { b.shape('box', V(x, BYY, z), V(w * .7, h, w * .7), C(col)); for (let y = .03; y < h; y += .03) b.shape('box', V(x, BYY + y, z), V(w * .72, .006, w * .72), C('#8fb3c9')); b.shape('box', V(x, BYY + h, z), V(w * .5, .02, w * .5), C('#c8c0b0')); }
      // alberca al lado del mar
      const s = K.es(x + .1, z + .1, ['sea']) ? 1 : -1; b.shape('box', V(x + .06, BYY - .002, z + .07 * s), V(.06, .012, .04), C('#3fc8d8'));
      if (n > 5) break;
    }
    // sombrillas y gente solo en la arena junto al mar
    for (const [x, z] of K.pts(['beach'], 10, r, { sep: .07 }).filter(([x, z]) => !K.lejos(x, z, ['sea'], .1))) { if (r() < .6) { b.shape('cyl6', V(x, BYY, z), V(.004, .08, .004), C('#5a4632')); b.shape('cone8', V(x, BYY + .07, z), V(.05, .018, .05), C(['#e8433a', '#2fa3d9', '#f2c230'][Math.floor(r() * 3)])); } else person(b, x, BYY, z, PEOPLE[Math.floor(r() * 8)]); }
    for (const [x, z] of K.pts(['sea'], 7, r, { sep: .14 })) foam(b, x, WY + .004, z, .08, -.5);
    lancha(b, ...(K.pts(['water'], 1, r)[0] || [-.3, -.3]).flatMap((v, i) => i ? [WY + .006, v] : [v]), .5, '#f2c230');
    g.add(mesh(b)); return g;
  }

  // Sian Ka'an: los humedales y canales entre el manglar, el arco maya de Muyil y las garzas
  function sianKaan() {
    const g = tile(['water', 'grass', 'water', 'water', 'grass', 'water'], 1419, { grass: { top: '#8aaa5a', side: '#6e8a44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1419);
    for (let i = 0; i < 30; i++) { const x = (r() - .5) * 1.6, z = (r() - .5) * 1.4; if (inHex(x, z, .86)) b.shape('cone4', V(x, T * .5, z), V(.02, .06 + r() * .04, .02), C('#7a9a4a'), { sway: .6 }); }
    b.shape('box', V(.1, T, .05), V(.24, .2, .07), C(PIEDRA2)); b.shape('box', V(.1, T, .05), V(.08, .12, .08), C('#3a3028'));
    for (let i = 0; i < 5; i++) { const x = (r() - .5) * 1, z = (r() - .5) * .8; b.shape('ico1', V(x, WY + .04, z), V(.014, .018, .03), C('#ffffff')); b.shape('box', V(x, WY, z), V(.003, .04, .003), C('#3a3a3a')); }
    lancha(b, -.3, WY + .006, .3, .6, '#fbf6ec');
    g.add(mesh(b)); return g;
  }

  // Kohunlich: el Templo de los Mascarones con las caras gigantes de estuco a los lados de la escalinata
  function kohunlich() {
    const g = tile(Array(6).fill('grass'), 1420, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1420);
    let w = .55, y = T;
    for (let i = 0; i < 4; i++) { b.shape('box', V(0, y, -.15), V(w, .09, w * .7), C(i % 2 ? '#a8a088' : '#b8ac94')); for (const s of [-1, 1]) { b.shape('box', V(s * .1, y + .015, -.15 + w * .35 + .01), V(.08, .06, .02), C('#c8a878')); b.shape('box', V(s * .1, y + .045, -.15 + w * .35 + .022), V(.05, .012, .004), C('#5a4a3a')); b.shape('box', V(s * .1, y + .02, -.15 + w * .35 + .022), V(.03, .008, .004), C('#a8432e')); } y += .09; w *= .85; }
    bar(b, V(0, T, .1), V(0, y, -.15 + w * .3), .08, '#d0c4a8', .02);
    b.shape('box', V(0, y, -.15), V(.14, .06, .08), C('#c8bca0'));
    b.shape('box', V(0, y + .06, -.15), V(.24, .1, .2), C('#c8bca0'), { rot: E(0, 0, 0) }); b.shape('cone4', V(0, y + .16, -.15), V(.2, .06, .16), C('#c8a860'));
    selva(b, r, 14, (x, z) => Math.hypot(x, z + .15) > .42);
    tourists(b, r, 4, () => [(r() - .5) * .3, .3 + r() * .15]);
    g.add(mesh(b)); return g;
  }

  // el muelle de madera, las lanchas de pescadores y la plaza con palmeras
  function faroInclinado() {
    const E6 = ['sea', 'sea', 'sea', 'beach', 'beach', 'grass'];
    const g = tile(E6, 1421, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1421), K = terreno(E6, 1421, T), BYY = T * .62;
    const [fx, fz] = K.pts(['beach'], 1, r, { aparte: ['sea'], d: .15 })[0] || [-.3, -.3];
    // el faro nuevo, alto, de franjas blancas y rojas
    const [nx, nz] = K.pts(['beach', 'grass'], 1, r, { aparte: ['sea'], d: .25 })[0] || [.2, -.5];
    faro(b, nx, nz, .48, { a: '#fbf6ec', c: '#c8352e' });
    // la base de piedra del faro viejo
    b.shape('cyl12', V(fx, BYY, fz), V(.07, .02, .07), C('#a89a88'));
    // el muelle de madera que entra al mar, con sus postes
    const [mx, mz] = K.pts(['beach'], 1, r, { sep: .1 }).filter(([x, z]) => !K.lejos(x, z, ['sea'], .1))[0] || [.0, .1];
    const a = Math.atan2(-mz, -mx) + Math.PI; // hacia afuera (el mar)
    for (let i = 0; i < 8; i++) { const x = mx + Math.cos(a) * i * .05, z = mz + Math.sin(a) * i * .05; b.shape('box', V(x, WY + .025, z), V(.05, .01, .06), C('#a0703f'), { rot: E(0, -a, 0) }); b.shape('cyl6', V(x, WY - .04, z), V(.006, .07, .006), C('#6e5640')); }
    for (const [x, z, c] of [[mx + Math.cos(a) * .2 + .1, mz + Math.sin(a) * .2, '#2fa3d9'], [mx + Math.cos(a) * .3 - .1, mz + Math.sin(a) * .3, '#e8433a']]) if (K.es(x, z, ['sea'])) boat(b, x, WY, z, -a, c);
    for (const [x, z] of K.pts(['grass', 'beach'], 6, r, { aparte: ['sea'], d: .1, sep: .14 })) if (Math.hypot(x - fx, z - fz) > .14 && Math.hypot(x - nx, z - nz) > .12) palm(b, x, K.y(x, z), z, .9, r, true);
    for (const [x, z] of K.pts(['beach'], 5, r, { sep: .08 })) if (Math.hypot(x - fx, z - fz) > .1) person(b, x, BYY, z, PEOPLE[Math.floor(r() * 8)]);
    for (const [x, z] of K.pts(['sea'], 6, r, { sep: .15 })) foam(b, x, WY + .004, z, .08, r() * 6);
    g.add(mesh(b));
    const fb = new Builder(); faro(fb, 0, 0, .3, { a: '#fbf6ec', c: '#3a5a8a' }); // (el kit suma T: se compensa abajo)
    const fm = mesh(fb); fm.position.set(fx, BYY + .02 - T, fz); fm.rotation.z = .32; fm.rotation.y = .4; g.add(fm);
    return g;
  }

  // en su plaza frente al mar, con la Quinta Avenida y los turistas
  function portalMaya() {
    const E6 = ['sea', 'sea', 'sea', 'beach', 'grass', 'beach'];
    const g = tile(E6, 1422, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1422), K = terreno(E6, 1422, T);
    const BR = '#7a5a3a', BR2 = '#8a6a48';
    const [px, pz] = [0, -.35];
    b.shape('cyl12', V(px, T - .002, pz), V(.24, .014, .2), C('#e8dcc4'));
    // el arco: figuras humanas entrelazadas en dos patas que se juntan arriba
    for (let k = 0; k <= 12; k++) {
      const t = k / 12, a = Math.PI * t, x = px + Math.cos(a) * .14, y = T + .01 + Math.sin(a) * .3;
      b.shape('box', V(x, y, pz), V(.045, .05, .04), C(k % 2 ? BR : BR2), { rot: E(0, 0, a - Math.PI / 2 + (k % 2 ? .4 : -.4)) });
      if (k % 2) { b.shape('oct1', V(x + Math.cos(a) * .03, y + Math.sin(a) * .03, pz + .015), V(.014, .014, .014), C(BR2)); bar(b, V(x, y, pz - .02), V(x + Math.cos(a + 1) * .05, y + Math.sin(a + 1) * .05, pz - .02), .008, BR); }
    }
    // la Quinta Avenida al fondo: tiendas con toldos
    for (let i = 0; i < 6; i++) { const x = -.6 + i * .24, z = -.65; if (!inHex(x, z, .9)) continue; b.shape('box', V(x, T, z), V(.2, .12, .12), C(['#f2e6cc', '#e98a5b', '#7fb8e0', '#f6d36b', '#e8b4a0', '#b9e0a5'][i])); b.shape('box', V(x, T + .07, z + .07), V(.2, .006, .06), C(['#e8433a', '#2fa3d9', '#f2c230'][i % 3]), { rot: E(.3, 0, 0) }); }
    for (const [x, z] of K.pts(['grass', 'beach'], 6, r, { aparte: ['sea'], d: .1, sep: .15 })) if (Math.hypot(x - px, z - pz) > .26 && z > -.55) palm(b, x, K.y(x, z), z, .9, r, false);
    for (const [x, z] of K.pts(['beach'], 6, r, { sep: .08 })) person(b, x, T * .62, z, PEOPLE[Math.floor(r() * 8)]);
    tourists(b, r, 8, () => [px + (r() - .5) * .4, pz + (r() - .5) * .3]);
    for (const [x, z] of K.pts(['sea'], 6, r, { sep: .15 })) foam(b, x, WY + .004, z, .08, r());
    g.add(mesh(b)); return g;
  }

  // crucero enorme atracado y el arrecife con su línea de espuma
  function mahahual() {
    const E6 = ['sea', 'sea', 'sea', 'beach', 'beach', 'beach'];
    const g = tile(E6, 1423, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1423), K = terreno(E6, 1423, T), BYY = T * .62;
    // el malecón: tablas sobre la arena siguiendo la costa
    const orilla = K.pts(['beach'], 60, r, { sep: .03 }).filter(([x, z]) => !K.lejos(x, z, ['sea'], .14) && K.lejos(x, z, ['sea'], .05));
    for (const [x, z] of orilla) b.shape('box', V(x, BYY + .004, z), V(.05, .008, .05), C('#b8804a'));
    // palapas de los restaurantes y mesas, tierra adentro
    for (const [x, z] of K.pts(['beach'], 5, r, { aparte: ['sea'], d: .2, sep: .18 })) { palapa(b, x, BYY, z, 1.3); b.shape('box', V(x, BYY, z), V(.05, .03, .05), C('#a0703f')); }
    for (const [x, z] of K.pts(['beach'], 5, r, { aparte: ['sea'], d: .2, sep: .14 })) palm(b, x, BYY, z, 1, r, true);
    // el muelle largo y el crucero
    b.shape('box', V(.3, WY + .02, .25), V(.04, .012, .55), C('#c8c0b0'), { rot: E(0, -.3, 0) });
    const cx = .52, cz = .3, rot = -.3;
    b.shape('box', V(cx, WY - .02, cz), V(.14, .1, .62), C('#fbfbf8'), { rot: E(0, rot, 0) });
    for (let k = 0; k < 4; k++) b.shape('box', V(cx, WY + .08 + k * .035, cz - .02), V(.13 - k * .015, .035, .5 - k * .08), C(k % 2 ? '#2f5a8a' : '#fbfbf8'), { rot: E(0, rot, 0) });
    b.shape('cyl12', V(cx - .02, WY + .22, cz - .05), V(.03, .06, .03), C('#c8352e'));
    b.shape('box', V(cx, WY + .03, cz), V(.142, .015, .63), C('#2f5a8a'), { rot: E(0, rot, 0) });
    // la línea del arrecife a lo lejos
    for (let i = 0; i < 7; i++) foam(b, -.5 + i * .14, WY + .004, .62 - Math.abs(i - 3) * .02, .1, 0);
    for (const [x, z] of K.pts(['beach'], 6, r, { sep: .08 })) person(b, x, BYY, z, PEOPLE[Math.floor(r() * 8)]);
    g.add(mesh(b)); return g;
  }

  // buche rojo, los pelícanos en la playa, la torre de observación y la lancha de visitantes
  function contoy() {
    const g = tile(Array(6).fill('sea'), 1424, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1424);
    const IY = WY + .03;
    // la isla alargada: arena, monte bajo y la laguna de adentro
    b.shape('cyl12', V(0, WY - .04, 0), V(.55, .07, .26), C('#f0e6cc'), { rot: E(0, .5, 0) });
    b.shape('cyl12', V(.02, WY - .035, -.02), V(.42, .07, .18), C('#7a9a4a'), { rot: E(0, .5, 0) });
    b.shape('cyl12', V(-.1, WY - .03, .05), V(.12, .07, .07), C('#4fa0a8'), { rot: E(0, .5, 0) });
    for (let i = 0; i < 14; i++) { const t = (r() - .5) * .7, s = (r() - .5) * .24, x = Math.cos(.5) * t + Math.sin(.5) * s, z = -Math.sin(.5) * t + Math.cos(.5) * s; if (Math.hypot(x + .1, z - .05) < .14) continue; b.shape('oct1', V(x, IY + .015, z), V(.05, .03, .045), C(['#4f8a3a', '#5f9a44'][i % 2])); }
    // fragatas: negras con el buche rojo inflado, posadas y volando
    for (let i = 0; i < 9; i++) { const t = (r() - .5) * .6, s = (r() - .5) * .2, x = Math.cos(.5) * t + Math.sin(.5) * s, z = -Math.sin(.5) * t + Math.cos(.5) * s; if (Math.hypot(x + .1, z - .05) < .14) continue; b.shape('ico1', V(x, IY + .05, z), V(.012, .012, .02), C('#1a1a1e')); b.shape('oct1', V(x, IY + .045, z + .014), V(.01, .01, .01), C('#e8433a')); }
    // pelícanos en la orilla
    for (let i = 0; i < 5; i++) { const a = .3 + i * .5, x = Math.cos(a) * .5, z = Math.sin(a) * .2 + .05; b.shape('ico1', V(x, WY + .02, z), V(.016, .016, .026), C('#d8d4cc')); b.shape('box', V(x, WY + .03, z + .025), V(.006, .006, .025), C('#e8a030')); }
    // la torre de observación y el muelle
    const tx = .3, tz = -.1;
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(tx + dx * .025, IY, tz + dz * .025), V(.008, .18, .008), C('#8a6a4a'));
    b.shape('box', V(tx, IY + .18, tz), V(.07, .01, .07), C('#a0703f')); b.shape('cone4', V(tx, IY + .19, tz), V(.06, .04, .06), C('#c8a860'));
    bar(b, V(.25, WY + .02, .2), V(.42, WY + .02, .45), .04, '#a0703f', .01);
    boat(b, .5, WY, .5, .6, '#fbf6ec');
    for (let i = 0; i < 6; i++) b.shape('box', V((r() - .5) * .8, WY + .25 + r() * .1, (r() - .5) * .5), V(.05, .003, .012), C('#1a1a1e'), { rot: E(0, r() * 3, .2), sway: .6 });
    g.add(mesh(b)); return g;
  }

  // Chacchoben: los templos mayas entre la selva con sus escalinatas y la gran plaza
  function chacchoben() {
    const g = tile(Array(6).fill('grass'), 1425, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1425);
    b.shape('box', V(-.1, T, -.15), V(.6, .06, .5), C('#b8ac94'));
    stepPyramid(b, -.2, -.25, .3, 3, .06, '#c4b898', { shrink: .8 });
    stepPyramid(b, .15, -.05, .2, 2, .05, '#b8ac94', { shrink: .8 });
    for (let i = 0; i < 6; i++) { const x = -.35 + i * .1; b.shape('box', V(x, T + .06, .08), V(.06, .03, .04), C('#a8a088')); }
    selva(b, r, 14, (x, z) => !inHex(x + .1, z + .15, .5));
    tourists(b, r, 4, () => [(r() - .5) * .4, .2 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  return {
    chicle, langosta, cabanasPlaya, kayaks, kitesurf, corales,
    tulum, bacalar, coba, islaMujeres, cozumel, granCenote, holbox, cancun,
    sianKaan, kohunlich, faroInclinado, portalMaya, mahahual, contoy, chacchoben,
  };
});
