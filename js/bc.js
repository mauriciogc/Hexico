// Baja California: medianos y pro. Se registra como «bc».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, house, cow, saguaro, barrel, palm, palapa, boat, foam } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const DESIERTO = { grass: { top: '#d0b890', side: '#b09870' } };
const VALLE = { grass: { top: '#b8a878', side: '#98885a' } };
const COSTA = ['sea', 'sea', 'sea', 'beach', 'beach', 'beach'];
const ROCA = ['#a89a88', '#988a78', '#b8aa98'];

registrar('bc', ctx => {
  const { tile, mesh, T } = ctx;
  const { franja, parkTree, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, volcan, laguna, estatua, lancha, faro, sembrar, barranca } = estadoKit(T);
  const WY = T * .35, BY = T * .62;
  // hileras de vid sobre la tierra del valle
  const vinas = (b, r, z0, z1, keep = () => true) => { for (let z = z0; z <= z1; z += .12) { const hw = halfW(z, .88) - .05; for (let x = -hw; x <= hw; x += .16) { if (!keep(x, z)) continue; b.shape('box', V(x, T, z), V(.01, .08, .01), C('#8a6a4a')); b.shape('box', V(x, T + .05, z), V(.13, .05, .03), C(['#5f8f3a', '#6f9f44'][Math.floor(r() * 2)]), { sway: .3 }); } } };

  // ================= MEDIANOS =================

  // tacos de pescado (Ensenada): el puesto con el pescado capeado, las salsas y la gente parada
  function tacosPescado(seed = 3201) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (const [x, z] of [[-.25, -.1], [.3, .15]]) { b.shape('box', V(x, T, z), V(.28, .08, .14), C('#fbf6ec')); b.shape('cyl12', V(x - .08, T + .08, z), V(.05, .03, .05), C('#3a3a3a')); for (let k = 0; k < 4; k++) b.shape('box', V(x + .02 + k * .03, T + .085, z), V(.02, .01, .04), C('#e8b860')); for (let k = 0; k < 4; k++) b.shape('cyl12', V(x - .1 + k * .05, T + .08, z + .05), V(.012, .02, .012), C(['#c8352e', '#3a9a3a', '#f2e6c8', '#f28a1a'][k])); smoke(b, x - .08, T + .12, z, r, 2); b.shape('cyl6', V(x, T, z), V(.004, .2, .004), C('#5a4632')); b.shape('cone8', V(x, T + .19, z), V(.15, .04, .15), C(['#2fa3d9', '#f2c230'][x > 0 ? 1 : 0])); }
    people(b, 7, r, i => [[-.3, .05], [-.15, .05], [-.4, -.25], [.25, .3], [.4, .3], [.35, .0], [.0, .4]][i]);
    sembrar(b, r, 3, 'palma', (x, z) => z < -.45);
    g.add(mesh(b)); return g;
  }

  // cava de vino: la bodega de piedra semienterrada con las barricas en filas, y la cata
  function cava(seed = 3202) {
    const g = tile(Array(6).fill('grass'), seed, VALLE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(0, T, -.3), V(.7, .14, .3), C('#a89878')); b.shape('box', V(0, T + .14, -.3), V(.72, .03, .32), C('#8a9a5a'));
    b.shape('box', V(0, T, -.149), V(.12, .1, .006), C('#3a2a20'));
    for (let i = 0; i < 10; i++) b.shape('cyl12', V(-.4 + (i % 5) * .2, T + .035, .05 + Math.floor(i / 5) * .12), V(.035, .1, .035), C('#8a5a3a'), { rot: E(0, 0, Math.PI / 2) });
    b.shape('box', V(.35, T, .4), V(.24, .06, .1), C('#a0703f')); for (let k = 0; k < 5; k++) { b.shape('cyl6', V(.27 + k * .04, T + .06, .4), V(.006, .03, .006), C('#fbfbf8')); b.shape('ico0', V(.27 + k * .04, T + .095, .4), V(.012, .012, .012), C('#6a1a2a')); }
    vinas(b, r, .55, .75);
    people(b, 4, r, i => [[.3, .5], [.45, .5], [-.3, .3], [.0, .32]][i]);
    g.add(mesh(b)); return g;
  }

  // ostiones de San Quintín: las líneas de cultivo en la bahía con las boyas, y el puesto en la orilla
  function ostiones(seed = 3203) {
    const g = tile(['water', 'water', 'water', 'water', 'beach', 'beach'], seed, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let k = 0; k < 5; k++) { const z = -.1 + k * .14; b.shape('box', V(0, WY + .004, z), V(1.1, .004, .006), C('#3a3a3a')); for (let i = 0; i < 9; i++) b.shape('box', V(-.5 + i * .12, WY + .01, z), V(.02, .014, .02), C(i % 2 ? '#e8433a' : '#fbf6ec')); }
    b.shape('box', V(-.3, BY, -.5), V(.22, .06, .12), C('#a0703f')); for (let k = 0; k < 6; k++) b.shape('ico0', V(-.38 + (k % 3) * .07, BY + .065, -.53 + Math.floor(k / 3) * .05), V(.022, .008, .018), C('#c8c8c0'));
    b.shape('cyl6', V(-.3, BY, -.5), V(.004, .18, .004), C('#5a4632')); b.shape('cone8', V(-.3, BY + .17, -.5), V(.15, .04, .15), C('#2fa3d9'));
    lancha(b, .3, WY + .006, -.25, .4, '#fbf6ec');
    g.add(mesh(b)); return g;
  }

  // olivar del Valle: los olivos grises en hileras y la almazara con su prensa
  function olivar(seed = 3204) {
    const g = tile(Array(6).fill('grass'), seed, VALLE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.62; z <= .3; z += .22) for (let x = -.75; x <= .75; x += .22) { const xx = x + (Math.round(z * 4) % 2 ? .11 : 0); if (!inHex(xx, z, .84)) continue; b.shape('trunk', V(xx, T, z), V(.018, .06, .018), C('#6a5a4a')); b.shape('oct1', V(xx, T + .1, z), V(.08, .05, .08), C(['#8a9a6a', '#7a8a5a'][Math.floor(r() * 2)]), { sway: .3 }); }
    b.shape('box', V(.25, T, .5), V(.36, .14, .18), C('#e8dcc4')); b.gable(.25, T + .14, .5, .38, .2, .07, C('#a8432e'), 0);
    for (let k = 0; k < 4; k++) b.shape('cyl12', V(-.4 + k * .07, T, .5), V(.025, .06, .025), C('#5a6a3a'));
    people(b, 3, r, i => [[-.1, .1, true], [.2, -.2, true], [-.45, .4]][i]);
    g.add(mesh(b)); return g;
  }

  // Mercado Negro de pescados (Ensenada): la nave del mercado con los peces en hielo y los mariscos
  function mercadoNegro(seed = 3205) {
    const g = tile(['sea', 'sea', 'grass', 'grass', 'grass', 'grass'], seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(-.15, T, -.2), V(.6, .02, .4), C('#d8d4cc'));
    for (const s of [-1, 1]) for (const z of [-.38, -.02]) b.shape('box', V(-.15 + s * .28, T, z), V(.02, .2, .02), C('#5a5a62'));
    b.gable(-.15, T + .2, -.2, .64, .44, .08, C('#5a6a7a'), 0);
    for (let i = 0; i < 4; i++) { const x = -.38 + i * .15; b.shape('box', V(x, T, -.2), V(.12, .06, .3), C('#fbf6ec')); for (let k = 0; k < 5; k++) b.shape('box', V(x, T + .065, -.32 + k * .06), V(.08, .012, .025), C(['#8a9aa8', '#c8744a', '#e8a8a0', '#5a6a7a'][(i + k) % 4])); }
    for (const [x, z] of [[.4, .3]]) boat(b, x, WY, z, .5, '#2f6fb5');
    tourists(b, r, 8, () => [-.15 + (r() - .5) * .6, .08 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // langosta de Puerto Nuevo: el pueblo de restaurantes con la langosta, el arroz, los frijoles y las tortillas
  function langosta(seed = 3206) {
    const g = tile(['sea', 'sea', 'sea', 'grass', 'grass', 'grass'], seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casitas(b, r, -.7, -.5, .7, -.5, { cols: ['#c8352e', '#f2c230', '#2fa3d9', '#fbf6ec', '#3a9a6a'] });
    for (const [x, z, c] of [[-.4, -.2, '#e84a8a'], [-.05, -.2, '#2fa3d9'], [.3, -.2, '#f2c230']]) { b.shape('box', V(x, T, z), V(.22, .05, .12), C(c)); for (let k = 0; k < 2; k++) { b.shape('box', V(x - .05 + k * .1, T + .05, z), V(.05, .012, .03), C('#e84a2a')); for (const s of [-1, 1]) b.shape('box', V(x - .05 + k * .1 + s * .02, T + .055, z + .025), V(.008, .006, .02), C('#e84a2a'), { rot: E(0, s * .5, 0) }); } }
    people(b, 6, r, i => [[-.4, -.1], [-.05, -.1], [.3, -.1], [-.4, -.3], [-.05, -.3], [.3, -.3]][i]);
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // Valle de Guadalupe: las hileras de vid en las lomas, la vinícola de arquitectura moderna y las colinas secas
  function valleGuadalupe() {
    const g = tile(Array(6).fill('grass'), 3211, VALLE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3211);
    for (let i = 0; i < 4; i++) b.shape('ico2', V(-.42 + i * .28, T - .08, -.55), V(.16, .18, .1), C(['#a89a6a', '#988a5a'][i % 2]));
    vinas(b, r, -.4, .7, (x, z) => !(x > .1 && z < .1 && z > -.45));
    b.shape('box', V(.4, T, -.2), V(.36, .08, .2), C('#5a5048'));
    b.shape('box', V(.4, T + .08, -.2), V(.38, .02, .22), C('#a8a098'));
    b.shape('box', V(.4, T, -.098), V(.3, .06, .004), C('#8fb3c9'));
    for (let k = 0; k < 3; k++) b.shape('cyl12', V(.3 + k * .1, T + .035, -.05), V(.03, .07, .03), C('#8a5a3a'), { rot: E(0, 0, Math.PI / 2) });
    tourists(b, r, 4, () => [.3 + (r() - .5) * .3, .0]);
    g.add(mesh(b)); return g;
  }

  // La Bufadora: el géiser marino que escupe el agua por la grieta del acantilado, con el andador de puestos
  function bufadora() {
    const g = tile(['sea', 'sea', 'sea', 'grass', 'grass', 'grass'], 3212, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3212);
    for (let i = 0; i < 6; i++) { const a = Math.PI * (.95 + i * .2); b.shape('box', V(Math.cos(a) * .3 + .1, WY - .05, Math.sin(a) * .25 + .05), V(.2, .35, .16), C(ROCA[i % 3]), { rot: E(0, -a, 0) }); }
    for (let i = 0; i < 6; i++) { const x = -.6 + i * .2, z = -.5; if (!inHex(x, z, .86)) continue; b.shape('box', V(x, T, z), V(.14, .045, .08), C('#a0703f')); b.shape('box', V(x, T + .12, z), V(.17, .006, .12), C(['#e84a8a', '#2fa3d9', '#f2c230', '#3a9a6a'][i % 4])); }
    b.shape('box', V(-.1, T + .02, -.25), V(.3, .01, .06), C('#a0703f'));
    tourists(b, r, 6, () => [-.15 + (r() - .5) * .3, -.25]);
    g.add(mesh(b));
    const jb = new Builder(); jb.shape('cyl6', V(0, 0, 0), V(.04, 1, .04), C('#e8f6fa')); for (let k = 0; k < 4; k++) jb.shape('oct1', V((k - 1.5) * .04, 1 + k * .04, 0), V(.07, .05, .06), C('#f4fbfc'));
    const jet = mesh(jb); jet.position.set(.1, WY, .1); g.add(jet);
    g.userData.update = t => { const k = Math.max(0, Math.sin(t * 1.2)); jet.scale.set(1, .05 + k * .45, 1); };
    return g;
  }

  // Catedral de Mexicali y La Chinesca: la catedral de Guadalupe con su torre, la plaza con palmas altas y el barrio chino
  function mexicali(seed = 3213) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // la calle que cruza al frente, con sus coches
    b.shape('box', V(0, T - .003, .42), V(2 * halfW(.5, .9), .014, .16), C('#8f8a80'));
    for (let x = -.56; x <= .56; x += .14) b.shape('box', V(x, T + .008, .42), V(.06, .002, .008), C('#f2ecd8'));
    for (const [x, z, c] of [[-.35, .39, '#c8352e'], [.2, .45, '#f2ecd8'], [.5, .39, '#2f6fb5']]) { b.shape('box', V(x, T + .006, z), V(.1, .03, .05), C(c)); b.shape('box', V(x - .005, T + .036, z), V(.06, .022, .045), C('#cfe6ee')); }
    // la catedral: fachada clara de una torre al centro, nave larga y cúpula
    templo(b, -.3, -.32, 1.25, 0, { col: '#f2e6cc', trim: '#d8b890', towers: 1, domeCol: '#d8a860', roof: '#e8dcc4', tall: 1.15 });
    // la plaza: piso claro, fuente y palmas washingtonia altísimas, flacas, con su falda seca
    b.shape('box', V(-.3, T - .001, .08), V(.62, .012, .34), C('#e6dcc6'));
    b.shape('cyl12', V(-.3, T + .01, .1), V(.08, .025, .08), C('#d8ccb2')); b.shape('cyl12', V(-.3, T + .014, .1), V(.065, .024, .065), C('#6ab8d0')); b.shape('cyl6', V(-.3, T + .03, .1), V(.012, .05, .012), C('#d8ccb2'));
    const washi = (x, z, h) => {
      b.shape('cyl6', V(x, T, z), V(.012, h, .012), C('#9a8a70'));
      b.shape('cone6', V(x, T + h - .07, z), V(.026, .07, .026), C('#b8a070'), { rot: E(Math.PI, 0, 0) });
      for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28; b.shape('cone4', V(x + Math.cos(a) * .035, T + h + .005, z + Math.sin(a) * .035), V(.018, .08, .006), C(['#4f8f4a', '#5f9f50'][k % 2]), { rot: E(Math.sin(a) * 1.9, 0, -Math.cos(a) * 1.9), sway: .4 }); }
    };
    for (const [x, z] of [[-.58, -.05], [-.58, .2], [-.02, -.05], [-.02, .2], [-.6, -.55], [.02, -.55]]) washi(x, z, .38 + r() * .1);
    // La Chinesca: los locales con techos de pagoda verdes y rojos, los farolitos y el arco a la entrada
    for (const [x, z, w, c, tc] of [[.3, -.48, .2, '#f2e2c4', '#3a8a5a'], [.52, -.32, .18, '#e8c8a0', '#c8352e'], [.3, -.16, .22, '#f6efe0', '#c8352e'], [.56, -.02, .16, '#e8dcc4', '#3a8a5a']]) {
      const h = .12 + r() * .06;
      b.shape('box', V(x, T, z), V(w, h, .14), C(c));
      for (let k = 0; k < 3; k++) b.shape('box', V(x - w / 3 + k * w / 3, T + h * .5, z + .071), V(.03, .04, .004), C('#5a6a7a'));
      b.shape('box', V(x, T + h * .3, z + .074), V(w * .9, .006, .012), C('#c8352e'));
      b.shape('cone4', V(x, T + h, z), V(w * .78, .07, .12), C(tc), { rot: E(0, Math.PI / 4, 0) });
      b.shape('box', V(x, T + h + .002, z), V(w * 1.08, .01, .17), C(tc).multiplyScalar(.85));
      for (let k = 0; k < 3; k++) b.shape('oct1', V(x - w / 3 + k * w / 3, T + h - .02, z + .09), V(.012, .016, .012), C('#e8433a'), { sway: .5 });
    }
    // el arco chino: dos columnas rojas y el techo verde con las puntas levantadas
    for (const s of [-1, 1]) b.shape('cyl6', V(.3 + s * .1, T, .14), V(.012, .17, .012), C('#c8352e'));
    b.shape('box', V(.3, T + .15, .14), V(.24, .02, .03), C('#c8352e'));
    b.shape('cone4', V(.3, T + .17, .14), V(.2, .045, .05), C('#3a8a5a'), { rot: E(0, Math.PI / 4, 0) });
    b.shape('box', V(.3, T + .125, .156), V(.08, .02, .004), C('#f2c230'));
    // un árbol de sombra y la gente
    sembrar(b, r, 2, 'arbol', (x, z) => x > .55 && z > .05 && z < .3);
    tourists(b, r, 9, () => r() < .5 ? [-.3 + (r() - .5) * .5, .05 + r() * .2] : [.2 + r() * .3, .2 + (r() - .5) * .08]);
    g.add(mesh(b)); return g;
  }

  // la Torre de Agua Caliente y el arco de Tijuana: el arco monumental sobre la avenida Revolución
  function arcoTijuana() {
    const g = tile(Array(6).fill('grass'), 3214, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3214);
    b.shape('box', V(0, T - .004, 0), V(.4, .02, 1.6), C('#8f8a80'));
    for (const s of [-1, 1]) b.shape('box', V(s * .3, T, 0), V(.06, .25, .1), C('#d8d4cc'));
    for (let k = 0; k < 10; k++) { const a0 = k / 10 * Math.PI, a1 = (k + 1) / 10 * Math.PI; bar(b, V(Math.cos(a0) * .3, T + .25 + Math.sin(a0) * .25, 0), V(Math.cos(a1) * .3, T + .25 + Math.sin(a1) * .25, 0), .04, '#e8e4dc', .08); }
    b.shape('cyl12', V(0, T + .5, 0), V(.05, .006, .05), C('#3a3a3a'), { rot: E(Math.PI / 2, 0, 0) });
    for (const s of [-1, 1]) for (let z = -.65; z <= .65; z += .22) { const x = s * .48; if (!inHex(x, z, .9)) continue; b.shape('box', V(x, T, z), V(.18, .14 + r() * .1, .2), C(['#e84a8a', '#f2c230', '#2fa3d9', '#e8dcc4', '#3a9a6a'][Math.floor(r() * 5)])); }
    for (const [z, c] of [[.3, '#f2c230'], [-.35, '#fbf6ec']]) { b.shape('box', V(.06, T + .02, z), V(.06, .03, .1), C(c)); b.shape('box', V(.06, T + .048, z), V(.05, .022, .05), C('#cfe6ee')); }
    tourists(b, r, 8, () => [(r() < .5 ? -1 : 1) * (.26 + r() * .05), (r() - .5) * 1.2]);
    g.add(mesh(b)); return g;
  }

  // el muro en la playa de Tijuana: la reja que entra al mar, el faro de Playas, la plaza de toros junto al mar y el malecón
  function playasTijuana(seed = 3215) {
    const E6 = ['sea', 'sea', 'sea', 'beach', 'grass', 'grass'];
    const g = tile(E6, seed, { grass: { top: '#c8bc90', side: '#a89a70' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed), K = terreno(E6, seed, T);
    // la reja: postes oxidados muy juntos, todos con la misma punta, que bajan de la loma y entran al mar
    const FX = .18, TOP = BY + .2;
    for (let z = -.74; z <= .5; z += .03) { if (!inHex(FX, z, .9)) continue; const y0 = K.es(FX, z, ['sea']) ? WY - .04 : K.y(FX, z); b.shape('box', V(FX + (Math.round(z * 33) % 2) * .004, y0, z), V(.008, TOP - y0, .008), C(['#7a4a2e', '#8a5a36'][Math.round(z * 33) & 1])); }
    b.shape('box', V(FX, TOP - .012, -.12), V(.012, .012, 1.22), C('#6a3a22'));
    // del lado mexicano la reja está pintada y con cruces y listones
    for (let i = 0; i < 9; i++) b.shape('box', V(FX - .008, BY + .05 + (i % 3) * .04, -.35 + Math.floor(i / 3) * .08), V(.002, .03, .05), C(['#e84a8a', '#2fa3d9', '#f2c230', '#3a9a6a'][i % 4]));
    // gaviotas paradas en la reja
    for (const z of [-.05, .2, .38]) b.shape('ico0', V(FX, TOP + .008, z), V(.012, .01, .02), C('#fbfbf8'));
    // del otro lado: la loma con matorral, vacía
    for (const [x, z] of K.pts(['grass', 'beach'], 6, r, { sep: .1 }).filter(p => p[0] > FX + .08)) b.shape('ico1', V(x, K.y(x, z), z), V(.04, .03, .04), C(['#8a9a5a', '#9aa868'][Math.floor(r() * 2)]), { jitter: .2, rand: r });
    // la plaza de toros junto al mar: el anillo blanco con su franja roja y el ruedo de arena
    const [tx, tz] = K.cerca(['grass', 'beach'], ['sea'], .25, .5, { cx: -.4, cz: -.45 });
    b.shape('cyl12', V(tx, K.y(tx, tz), tz), V(.2, .1, .2), C('#f2ecdf')); b.shape('cyl12', V(tx, K.y(tx, tz) + .1, tz), V(.205, .016, .205), C('#c8352e'));
    b.shape('cyl12', V(tx, K.y(tx, tz) + .06, tz), V(.15, .05, .15), C('#d8c4a0')); b.shape('cyl12', V(tx, K.y(tx, tz) + .095, tz), V(.13, .025, .13), C('#e8c890'));
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; b.shape('box', V(tx + Math.cos(a) * .201, K.y(tx, tz) + .03, tz + Math.sin(a) * .201), V(.024, .05, .004), C('#c89a6a'), { rot: E(0, -a + Math.PI / 2, 0) }); }
    // el faro de Playas, blanco y negro, en el malecón
    const [fx, fz] = K.cerca(['beach', 'grass'], ['sea'], .1, .22, { cx: -.05, cz: -.2 });
    faro(b, fx, fz, .3, { a: '#fbf6ec', c: '#2a3a4a' });
    // el malecón: andador claro a lo largo de la playa, bancas y palapas
    for (let x = -.66; x < FX - .04; x += .1) { const z = -.08 - .12 + Math.abs(x) * 0; if (!K.es(x, z, ['beach', 'grass']) || Math.hypot(x - tx, z - tz) < .24) continue; b.shape('box', V(x, K.y(x, z), z), V(.1, .01, .06), C('#e6dcc6')); }
    for (const [x, z] of K.pts(['beach'], 4, r, { sep: .16 }).filter(p => p[0] < FX - .08 && Math.hypot(p[0] - tx, p[1] - tz) > .26)) palapa(b, x, BY, z, .8);
    for (let i = 0; i < 6; i++) foam(b, -.7 + i * .25, WY + .004, .08 + r() * .3, .1, r() * .4 - .2);
    tourists(b, r, 7, () => { const p = K.pts(['beach'], 1, r)[0]; return p && p[0] < FX - .04 ? p : null; });
    g.add(mesh(b)); return g;
  }

  // Ensenada: el puerto con la bandera monumental, el crucero en la bahía, el malecón y el Riviera del Pacífico
  function ensenada(seed = 3216) {
    const E6 = ['sea', 'sea', 'sea', 'beach', 'grass', 'grass'];
    const g = tile(E6, seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed), K = terreno(E6, seed, T);
    // el crucero bien adentro del agua: casco blanco, cubiertas escalonadas y su chimenea
    const sx = .05, sz = .42, sy = WY - .01;
    b.shape('box', V(sx, sy, sz), V(.62, .07, .13), C('#fbf6ec')); b.shape('box', V(sx, sy, sz), V(.625, .02, .135), C('#2a4a7a'));
    b.shape('cone4', V(sx + .34, sy, sz), V(.07, .07, .045), C('#fbf6ec'), { rot: E(0, 0, -Math.PI / 2) });
    for (let k = 0; k < 4; k++) { b.shape('box', V(sx - .02 - k * .02, sy + .07 + k * .035, sz), V(.5 - k * .09, .035, .11 - k * .012), C('#fbf6ec')); b.shape('box', V(sx - .02 - k * .02, sy + .085 + k * .035, sz), V(.5 - k * .09 + .002, .008, .112 - k * .012), C('#5a7a9a')); }
    b.shape('box', V(sx - .14, sy + .21, sz), V(.05, .06, .04), C('#c8352e')); b.shape('box', V(sx - .14, sy + .27, sz), V(.052, .012, .042), C('#2a2a2a'));
    // el muelle de cruceros, sobre pilotes
    const [mx, mz] = K.cerca(['grass', 'beach'], ['sea'], .04, .12, { cx: -.25, cz: 0 });
    b.shape('box', V(mx + .1, T - .01, mz + .2), V(.5, .02, .07), C('#d8d0c0'), { rot: E(0, -.3, 0) });
    for (let k = 0; k < 5; k++) b.shape('box', V(mx - .12 + k * .11, WY - .03, mz + .14 + k * .033), V(.012, T - WY + .02, .012), C('#9a9284'));
    // malecón con palmas y la bandera monumental en la plaza cívica
    for (const [x, z] of K.pts(['grass'], 5, r, { sep: .16, aparte: ['sea'], d: .05 }).filter(p => p[1] > -.35)) palm(b, x, T, z, .9, r, false);
    const [bx, bz] = K.cerca(['grass'], ['sea'], .14, .3, { cx: .3, cz: -.15 });
    b.shape('box', V(bx, T - .002, bz), V(.22, .015, .22), C('#e6dcc6')); b.shape('box', V(bx, T + .013, bz), V(.08, .03, .08), C('#c8b898'));
    b.shape('cyl12', V(bx, T + .04, bz), V(.01, .62, .01), C('#d8dce2'));
    // el Riviera del Pacífico: el casino blanco de estilo misión con su torre y techos de teja
    const [rx, rz] = K.cerca(['grass'], ['sea', 'beach'], .3, .6, { cx: .25, cz: -.55 });
    b.shape('box', V(rx, T, rz), V(.3, .13, .16), C('#f6efe0')); b.gable(rx, T + .13, rz, .32, .18, .05, C('#c8553d'), 0);
    b.shape('box', V(rx - .1, T, rz + .02), V(.08, .24, .08), C('#f6efe0')); b.shape('cone4', V(rx - .1, T + .24, rz + .02), V(.07, .06, .07), C('#c8553d'), { rot: E(0, Math.PI / 4, 0) });
    arcos(b, rx - .04, rx + .14, rz + .085, 3, .07, '#efe4cc', { depth: .02 });
    b.shape('box', V(rx, T - .002, rz + .14), V(.3, .012, .1), C('#7fb860'));
    // los cerros de atrás con las casitas trepadas
    for (const [x, z] of K.pts(['beach', 'grass'], 6, r, { m: .86, sep: .11 }).filter(p => p[1] < -.42 && Math.hypot(p[0] - rx, p[1] - rz) > .25)) house(b, x, K.y(x, z), z, .08, .07, .07, ['#fbf6ec', '#f6d36b', '#7fb8e0', '#f4a6b8'][Math.floor(r() * 4)], 0, r);
    // pangas y la gente
    for (const [x, z] of [[-.45, .3], [-.3, .5], [.55, .2]]) if (K.es(x, z, ['sea'])) boat(b, x, WY + .01, z, .4 + r(), ['#2f6fb5', '#e8433a', '#f2c230'][Math.floor(r() * 3)]);
    tourists(b, r, 7, () => { const p = K.pts(['grass', 'beach'], 1, r)[0]; return p && !K.lejos(p[0], p[1], ['sea'], .12) ? p : null; });
    g.add(mesh(b));
    const fb = new Builder(); for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) fb.shape('box', V(.07 + k * .14, -j * .055, 0), V(.14, .055, .004), C(['#2a8a4a', '#fbf6ec', '#c8352e'][k]), { sway: 1.4 });
    fb.shape('box', V(.21, -.055, .003), V(.03, .03, .002), C('#a87a3a'));
    const flag = mesh(fb); flag.position.set(bx, T + .64, bz); g.add(flag);
    g.userData.update = t => { flag.rotation.y = Math.sin(t * .4) * .4 - .4; };
    return g;
  }

  // Parque San Pedro Mártir: el bosque alto de pinos, la Picacho del Diablo y el observatorio con su cúpula
  function sanPedroMartir() {
    const g = tile(Array(6).fill('forest'), 3217, { forest: { top: '#7a9a6a', side: '#5f7a50' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3217);
    b.shape('cone6', V(-.4, T, -.5), V(.16, .5, .14), C(ROCA[0]), { rot: E(0, .4, 0) }); b.shape('cone6', V(-.25, T, -.55), V(.12, .38, .1), C(ROCA[1]));
    b.shape('cyl12', V(.3, T, -.2), V(.1, .12, .1), C('#fbfbf8')); b.shape('ico2', V(.3, T + .12, -.2), V(.1, .1, .1), C('#e8e8e4')); b.shape('box', V(.3, T + .15, -.11), V(.03, .1, .02), C('#3a3a3a'), { rot: E(-.4, 0, 0) });
    sembrar(b, r, 20, 'pino', (x, z) => Math.hypot(x - .3, z + .2) > .18 && Math.hypot(x + .35, z + .5) > .2);
    g.add(mesh(b)); return g;
  }

  // Cañón de Guadalupe: las pozas termales entre las palmas de abanico en el cañón del desierto
  function guadalupeCanon() {
    const g = tile(Array(6).fill('grass'), 3218, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3218);
    barranca(b, -1, .32, .18, ROCA); barranca(b, 1, .32, .18, ROCA);
    for (let i = 0; i < 3; i++) { const z = -.35 + i * .35; b.shape('cyl12', V(0, T, z), V(.1, .03, .08), C('#c8b898')); b.shape('cyl12', V(0, T + .005, z), V(.08, .03, .06), C('#5fd0d8')); b.shape('oct1', V(0, T + .045, z), V(.03, .02, .03), C('#f4f6f6'), { sway: .6 }); }
    for (let i = 0; i < 8; i++) palm(b, (r() < .5 ? -1 : 1) * (.15 + r() * .08), T, -.6 + r() * 1.2, 1.1, r, false);
    g.add(mesh(b)); return g;
  }

  // Rosarito: la playa ancha con los caballos, los cuatrimotos, el muelle largo y el viejo hotel junto al mar
  function rosarito(seed = 3219) {
    const E6 = ['sea', 'sea', 'beach', 'grass', 'grass', 'beach'];
    const g = tile(E6, seed, { grass: { top: '#c8bc90', side: '#a89a70' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed), K = terreno(E6, seed, T);
    // el Rosarito Beach Hotel: blanco con techos de teja, su torre y arcos
    const [hx, hz] = K.cerca(['grass'], ['beach'], .05, .25, { cx: -.3, cz: -.45 });
    b.shape('box', V(hx, T, hz), V(.4, .14, .16), C('#f6efe0')); b.gable(hx, T + .14, hz, .42, .18, .05, C('#c8553d'), 0);
    for (let k = 0; k < 5; k++) b.shape('box', V(hx - .16 + k * .08, T + .06, hz + .081), V(.04, .05, .004), C('#5a7a9a'));
    b.shape('box', V(hx + .22, T, hz), V(.09, .26, .09), C('#f6efe0')); b.shape('cone4', V(hx + .22, T + .26, hz), V(.08, .07, .08), C('#c8553d'), { rot: E(0, Math.PI / 4, 0) });
    arcos(b, hx - .18, hx + .1, hz + .1, 4, .06, '#efe4cc', { depth: .02 });
    b.shape('box', V(hx, T - .002, hz + .16), V(.4, .012, .1), C('#3fc8d8'));
    // el muelle largo de madera que entra al mar sobre pilotes
    const [px, pz] = K.cerca(['beach'], ['sea'], .02, .08, { cx: .3, cz: .05 });
    const L = .6, dx = .35, dz = .94;
    b.shape('box', V(px + dx * L / 2, BY + .02, pz + dz * L / 2), V(.05, .012, L), C('#b89a72'), { rot: E(0, Math.atan2(dx, dz), 0) });
    for (let k = 0; k <= 6; k++) { const t = k / 6 * L, x = px + dx * t, z = pz + dz * t; if (!inHex(x, z, .9)) continue; const y0 = K.es(x, z, ['sea']) ? WY - .04 : BY; b.shape('box', V(x, y0, z), V(.01, BY + .02 - y0, .01), C('#8a6c4a')); }
    // caballos con jinete y cuatrimotos en la arena
    for (const [x, z] of K.pts(['beach'], 4, r, { sep: .12, aparte: ['sea'], d: .04 })) { const a = r() * 6.28; cow(b, x, BY, z, a, r, true); person(b, x, BY + .045, z, PEOPLE[Math.floor(r() * PEOPLE.length)], true); }
    for (const [x, z] of K.pts(['beach'], 2, r, { sep: .2, aparte: ['sea'], d: .04 })) { const a = r() * 3; b.shape('box', V(x, BY + .02, z), V(.05, .03, .07), C(['#e8433a', '#2fa3d9'][Math.floor(r() * 2)]), { rot: E(0, a, 0) }); for (const s of [-1, 1]) for (const f of [-1, 1]) b.shape('cyl6', V(x + Math.cos(a) * s * .03 + Math.sin(a) * f * .025, BY, z - Math.sin(a) * s * .03 + Math.cos(a) * f * .025), V(.016, .022, .016), C('#2a2a2a')); person(b, x, BY + .04, z, PEOPLE[2]); }
    // palapas, sombrillas y el Cristo blanco sobre la loma
    for (const [x, z] of K.pts(['beach'], 3, r, { sep: .2 })) palapa(b, x, BY, z, .8);
    const [cx, cz] = K.cerca(['grass'], ['beach'], .3, .7, { cx: .2, cz: -.6 });
    b.shape('ico2', V(cx, T - .08, cz), V(.2, .14, .16), C('#b8a878'), { jitter: .1, rand: r });
    estatua(b, cx, cz, .7, { col: '#fbfbf8', ped: '#e8e2d4', arm: 0 }); b.shape('box', V(cx, T + .26 * .7, cz), V(.12 * .7, .025 * .7, .02 * .7), C('#fbfbf8'));
    for (let i = 0; i < 6; i++) foam(b, -.6 + i * .22, WY + .004, .25 + r() * .3, .1, r() * .4);
    g.add(mesh(b)); return g;
  }

  // Misión de San Borja: la iglesia de piedra labrada, las ruinas de adobe, el ojo de agua con palmas y los cirios del desierto
  function sanBorja(seed = 3220) {
    const g = tile(Array(6).fill('grass'), seed, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // la iglesia de cantera ocre con su espadaña de lado, la cúpula y el atrio
    templo(b, -.05, -.3, 1.15, 0, { col: '#c8a880', trim: '#a88a64', towers: 1, domeCol: '#b89870', roof: '#a88a64' });
    b.shape('box', V(-.05, T - .002, .02), V(.36, .012, .22), C('#d8c4a0'));
    for (const [x0, x1, z] of [[-.25, .15, .14]]) for (let x = x0; x <= x1; x += .05) b.shape('box', V(x, T, z), V(.05, .04 + (r() < .3 ? .02 : 0), .02), C('#b89a74'));
    // las ruinas de la primera misión: muros de adobe caídos a medias
    for (const [x, z, w, h, a] of [[.42, -.35, .26, .1, .1], [.55, -.22, .18, .06, 1.6], [.36, -.18, .12, .045, 1.6], [.46, -.48, .1, .07, 1.6]]) b.shape('box', V(x, T, z), V(w, h, .03), C('#b8946a'), { rot: E(0, a, 0) });
    b.shape('box', V(.42, T + .1, -.35), V(.06, .03, .032), C('#a8845a'), { rot: E(0, .1, 0) });
    // el ojo de agua con las palmas datileras y la huerta
    b.shape('cyl12', V(-.5, T - .004, .3), V(.14, .022, .1), C('#a89a6a')); b.shape('cyl12', V(-.5, T - .002, .3), V(.11, .022, .075), C('#4f9fb8'));
    for (const [x, z] of [[-.62, .18], [-.4, .17], [-.66, .38], [-.36, .42], [-.52, .48]]) palm(b, x, T, z, 1, r, false);
    // los cirios: troncos altos como zanahoria al revés, algunos doblados en la punta, con ramitas
    const cirio = (x, z, h) => {
      b.shape('cone6', V(x, T, z), V(.03, h, .03), C('#9aa060'));
      if (r() < .5) b.shape('cone6', V(x + .02, T + h * .85, z), V(.01, h * .3, .01), C('#9aa060'), { rot: E(0, 0, -1) });
      for (let k = 0; k < 5; k++) b.shape('box', V(x + (r() - .5) * .02, T + .04 + k * h * .16, z + (r() - .5) * .02), V(.03, .004, .004), C('#6a7a3a'), { rot: E(0, r() * 3, .4) });
    };
    // cardones, ocotillos y los cirios por todo el llano
    for (let i = 0; i < 26; i++) {
      const x = (r() - .5) * 1.7, z = (r() - .5) * 1.5;
      if (!inHex(x, z, .86) || Math.hypot(x + .05, z + .2) < .36 || Math.hypot(x + .5, z - .32) < .24 || (x > .25 && x < .7 && z < -.1 && z > -.55)) continue;
      const k = i % 3;
      if (k === 0) cirio(x, z, .25 + r() * .2);
      else if (k === 1) saguaro(b, x, T, z, 1 + r() * .3, r);
      else for (let j = 0; j < 5; j++) b.shape('cyl6', V(x, T, z), V(.004, .12 + r() * .06, .004), C('#6a5a3a'), { rot: E((r() - .5) * .7, 0, (r() - .5) * .7) });
    }
    // piedras redondas y el camino de terracería con la camioneta
    for (let i = 0; i < 8; i++) { const x = (r() - .5) * 1.6, z = (r() - .5) * 1.4; if (!inHex(x, z, .84) || Math.hypot(x + .05, z + .2) < .36) continue; b.shape('ico1', V(x, T - .01, z), V(.04, .03, .035), C(ROCA[i % 3]), { jitter: .2, rand: r }); }
    franja(b, .75, .45, .05, .12, .08, '#c8b088', { h: .012, y: T - .003 });
    b.shape('box', V(.4, T, .3), V(.1, .04, .055), C('#e8e2d4'), { rot: E(0, -.42, 0) }); b.shape('box', V(.38, T + .04, .29), V(.05, .03, .05), C('#cfe6ee'), { rot: E(0, -.42, 0) });
    tourists(b, r, 4, () => [-.05 + (r() - .5) * .3, .05 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Bahía de los Ángeles: la bahía turquesa con sus islas volcánicas, los tiburones ballena, las pangas y el pueblito
  function bahiaAngeles(seed = 3221) {
    const E6 = ['sea', 'sea', 'sea', 'sea', 'beach', 'grass'];
    const g = tile(E6, seed, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed), K = terreno(E6, seed, T);
    // las islas: rocosas, de colores rojizos, una con su cono volcánico (Coronado) y la playita blanca
    const isla = (x, z, s, cono) => {
      b.shape('cyl12', V(x, WY - .02, z), V(s * 1.15, .025, s * .95), C('#e8d8b0'));
      b.shape('ico2', V(x, WY - .03, z), V(s, s * .55, s * .8), C('#a8705a'), { jitter: .15, rand: r });
      b.shape('ico1', V(x + s * .35, WY - .02, z - s * .2), V(s * .6, s * .4, s * .5), C('#8a5a48'), { jitter: .2, rand: r });
      if (cono) b.shape('cone8', V(x - s * .2, WY + s * .2, z), V(s * .55, s * .75, s * .5), C('#9a6a50'), { jitter: .08, rand: r });
      for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (r() - .5) * s, WY + s * .38, z + (r() - .5) * s * .6), V(.02, .015, .02), C('#8a9a5a'));
    };
    isla(.25, .2, .15, true); isla(-.3, .35, .1, false); isla(.5, .5, .07, false); isla(-.55, -.2, .08, false);
    // los tiburones ballena: lomo oscuro con pintitas blancas apenas debajo del agua, y su aleta
    for (const [x, z, a] of [[-.05, .5, .6], [.05, -.05, 2.2]]) {
      if (!K.es(x, z, ['sea'])) continue;
      b.shape('ico1', V(x, WY - .012, z), V(.04, .02, .14), C('#3a4a5a'), { rot: E(0, a, 0) });
      for (let k = 0; k < 5; k++) b.shape('box', V(x + Math.sin(a) * (k - 2) * .025 + (r() - .5) * .02, WY + .006, z + Math.cos(a) * (k - 2) * .025), V(.008, .002, .008), C('#e8eef2'));
      b.shape('cone4', V(x + Math.sin(a) * .01, WY, z + Math.cos(a) * .01), V(.008, .045, .025), C('#3a4a5a'), { rot: E(0, a, 0) });
      b.shape('cone4', V(x - Math.sin(a) * .16, WY - .01, z - Math.cos(a) * .16), V(.006, .05, .04), C('#3a4a5a'), { rot: E(0, a, 0) });
    }
    // las pangas de los guías con la gente mirando
    for (const [x, z] of [[.12, .55], [-.2, .1], [.45, .05]]) if (K.es(x, z, ['sea'])) { boat(b, x, WY + .01, z, r() * 3, '#fbf6ec'); person(b, x, WY + .02, z, PEOPLE[Math.floor(r() * 4)], true); }
    // el pueblito: palapas en la playa, casitas bajas y el cerro pelón detrás
    for (const [x, z] of K.pts(['beach'], 3, r, { sep: .15 })) palapa(b, x, BY, z, .8);
    for (const [x, z] of K.pts(['grass'], 4, r, { sep: .12, aparte: ['sea'], d: .08 }).filter(p => p[1] > -.45)) house(b, x, T, z, .09, .08, .06, ['#fbf6ec', '#7fb8e0', '#f6d36b', '#e8c8a0'][Math.floor(r() * 4)], 0, r);
    for (const [x, z] of K.pts(['grass'], 7, r, { sep: .09, aparte: ['beach', 'sea'], d: .1 })) b.shape('ico1', V(x, T - .015, z), V(.06 + r() * .04, .04 + r() * .04, .05), C(['#a8705a', '#8a5a48', '#b8805a'][Math.floor(r() * 3)]), { jitter: .2, rand: r });
    for (const [x, z] of K.pts(['grass'], 4, r, { sep: .1 })) saguaro(b, x, T, z, .6, r);
    for (let i = 0; i < 4; i++) foam(b, -.5 + i * .3, WY + .004, -.05 + r() * .1, .07, r());
    g.add(mesh(b)); return g;
  }

  // Tecate: la cervecería de ladrillo con su chimenea y silos, el parque Hidalgo con kiosco, el pan dulce y el cerro Cuchumá
  function tecate(seed = 3222) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // el Cuchumá: cerro sagrado de roca, con peñascos redondos de granito encimados
    b.shape('ico2', V(-.05, T - .12, -.62), V(.44, .26, .17), C('#a8a080'), { jitter: .1, rand: r });
    for (let i = 0; i < 18; i++) { const a = r() * Math.PI, x = -.05 + Math.cos(a) * .36 * r(), z = -.62 + (r() - .5) * .16, y = T - .1 + Math.sin(a) * .26 * (1 - Math.abs(x + .05) / .45); if (!inHex(x, z, .88)) continue; b.shape('ico1', V(x, y, z), V(.07 + r() * .05, .055 + r() * .04, .06), C(['#d8ccb0', '#c8b898', '#e0d4bc'][i % 3]), { jitter: .18, rand: r }); }
    for (let i = 0; i < 6; i++) b.shape('oct1', V(-.4 + r() * .7, T + .02, -.5 + r() * .08), V(.03, .02, .03), C('#7a8a5a'));
    // la cervecería: naves de ladrillo con ventanales en arco, la chimenea alta, los silos y el tanque elevado
    b.shape('box', V(-.38, T, -.25), V(.38, .17, .2), C('#a8503a'));
    b.gable(-.38, T + .17, -.25, .4, .22, .05, C('#7a3a2a'), 0);
    for (let k = 0; k < 5; k++) { const x = -.54 + k * .08; b.shape('box', V(x, T + .05, -.149), V(.04, .07, .004), C('#3a4a5a')); b.shape('cyl6', V(x, T + .12, -.149), V(.02, .004, .02), C('#3a4a5a'), { rot: E(Math.PI / 2, 0, 0) }); }
    b.shape('box', V(-.38, T + .14, -.147), V(.26, .02, .004), C('#e8dcc4'));
    b.shape('cyl12', V(-.12, T, -.32), V(.035, .4, .035), C('#9a4a32')); for (let k = 1; k < 4; k++) b.shape('cyl12', V(-.12, T + k * .1, -.32), V(.038, .008, .038), C('#7a3a2a'));
    for (let i = 0; i < 3; i++) { b.shape('cyl12', V(-.66 + i * .06, T, -.06), V(.03, .22, .03), C('#d8dce2')); b.shape('cone8', V(-.66 + i * .06, T + .22, -.06), V(.03, .03, .03), C('#c8ccd2')); }
    for (const s of [-1, 1]) for (const f of [-1, 1]) b.shape('box', V(-.1 + s * .03, T, -.05 + f * .03), V(.006, .2, .006), C('#5a5a5a'));
    b.shape('cyl12', V(-.1, T + .2, -.05), V(.05, .06, .05), C('#c8352e')); b.shape('cone8', V(-.1, T + .26, -.05), V(.05, .025, .05), C('#5a5a5a'));
    smoke(b, -.12, T + .44, -.32, r, 3);
    // el parque Hidalgo: árboles, bancas y el kiosco
    b.shape('box', V(.3, T - .001, .1), V(.5, .012, .44), C('#8fb86a'));
    franja(b, .06, .1, .54, .1, .05, '#e6dcc6', { h: .006, y: T + .004 }); franja(b, .3, -.1, .3, .3, .05, '#e6dcc6', { h: .006, y: T + .004 });
    b.shape('cyl12', V(.3, T, .1), V(.1, .03, .1), C('#e6dcc6')); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('cyl6', V(.3 + Math.cos(a) * .08, T + .03, .1 + Math.sin(a) * .08), V(.005, .09, .005), C('#fbf6ec')); } b.shape('cone8', V(.3, T + .12, .1), V(.11, .06, .11), C('#3a8a5a'));
    for (const [x, z] of [[.12, -.04], [.48, -.04], [.12, .25], [.48, .25]]) parkTree(b, x, z, .8, r);
    // la panadería con sus charolas de pan en el aparador, y la calle de casitas
    house(b, .25, T, -.3, .2, .12, .11, '#f2c230', 0, () => .9);
    b.shape('box', V(.25, T + .04, -.239), V(.12, .04, .004), C('#cfe6ee'));
    for (let k = 0; k < 4; k++) b.shape('oct1', V(.2 + k * .033, T + .045, -.232), V(.012, .008, .01), C(['#c8803a', '#e8b860', '#a8603a'][k % 3]));
    b.shape('box', V(.25, T + .1, -.239), V(.14, .025, .004), C('#c8352e'));
    casitas(b, r, -.7, .5, .7, .5, { side: -1 });
    tourists(b, r, 6, () => [.3 + (r() - .5) * .4, .1 + (r() - .5) * .35]);
    g.add(mesh(b)); return g;
  }

  // San Felipe: el pueblo pesquero frente al Mar de Cortés, con el faro en el cerro y la marea baja
  function sanFelipe() {
    const g = tile(COSTA, 3223, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3223);
    b.shape('ico2', V(-.4, BY - .05, -.45), V(.25, .25, .2), C('#9a8a6a'));
    faro(b, -.4, -.45, .2, { a: '#fbf6ec', c: '#c8352e' });
    b.shape('box', V(.1, WY + .003, .1), V(.8, .004, .2), C('#c8b898'));
    for (const [x, z, c] of [[.0, .1, '#e8433a'], [.25, .15, '#2fa3d9'], [-.2, .2, '#f2c230']]) boat(b, x, WY + .01, z, 1.2, c);
    for (let i = 0; i < 4; i++) house(b, .1 + i * .15, BY, -.4, .12, .1, .08, ['#fbf6ec', '#7fb8e0', '#f6d36b'][i % 3], 0, r);
    g.add(mesh(b)); return g;
  }

  // el Centro Cultural Tijuana: la gran esfera del cine IMAX y el edificio del museo
  function cecut() {
    const g = tile(Array(6).fill('grass'), 3224, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3224);
    b.shape('box', V(.1, T, -.3), V(.6, .2, .3), C('#c8a888')); b.shape('box', V(.1, T + .2, -.3), V(.62, .02, .32), C('#a88868'));
    b.shape('ico2', V(-.3, T + .22, .0), V(.26, .26, .26), C('#d8d0c0'));
    b.shape('cyl12', V(-.3, T, .0), V(.18, .06, .18), C('#b8a888'));
    for (let i = 0; i < 4; i++) b.shape('box', V(-.1 + i * .12, T, .2), V(.006, .12, .006), C('#8a6a4a'));
    b.shape('box', V(0, T - .002, .45), V(1.1, .012, .3), C('#e6e0d2'));
    tourists(b, r, 8, () => [(r() - .5) * 1, .35 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Valle de los Gigantes: los cardones gigantes del desierto de San Felipe, con las rocas redondas
  function valleGigantes() {
    const g = tile(Array(6).fill('grass'), 3225, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3225);
    for (let i = 0; i < 10; i++) { const x = (r() - .5) * 1.5, z = (r() - .5) * 1.3; if (inHex(x, z, .84)) saguaro(b, x, T, z, 1.5 + r() * .5, r); }
    for (let i = 0; i < 6; i++) { const x = (r() - .5) * 1.5, z = (r() - .5) * 1.3; if (inHex(x, z, .86)) b.shape('ico2', V(x, T + .04, z), V(.08, .06, .07), C(ROCA[i % 3])); }
    person(b, .1, T, .1, '#e8433a', true);
    g.add(mesh(b)); return g;
  }

  return {
    tacosPescado, cava, ostiones, olivar, mercadoNegro, langosta,
    valleGuadalupe, bufadora, mexicali, arcoTijuana, playasTijuana, ensenada, sanPedroMartir, guadalupeCanon,
    rosarito, sanBorja, bahiaAngeles, tecate, sanFelipe, cecut, valleGigantes,
  };
});
