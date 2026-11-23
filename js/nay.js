// Nayarit: medianos y pro. Se registra como «nay».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { house, palm, palapa, boat, foam, ceiba, bigLeaf, mangrove, turtle } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const COSTA = ['sea', 'sea', 'sea', 'beach', 'beach', 'beach'];
const TROPICAL = { grass: { top: '#6faa4a', side: '#5a8a3a' } };
const CHAQUIRA = ['#e8433a', '#f2c230', '#2f6fb5', '#3a9a6a', '#e84a8a', '#f07a1a', '#9b59b6'];

registrar('nay', ctx => {
  const { tile, mesh, T } = ctx;
  const { parkTree, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, volcan, laguna, estatua, lancha, faro, sembrar, barranca } = estadoKit(T);
  const WY = T * .35, BY = T * .62;
  const selva = (b, r, n, keep) => { for (let i = 0; i < n * 3 && n > 0; i++) { const x = (r() - .5) * 1.8, z = (r() - .5) * 1.6; if (!inHex(x, z, .88) || !keep(x, z)) continue; n--; (i % 3 ? ceiba : bigLeaf)(b, x, T, z, .9 + r() * .3, r); } };

  // ================= MEDIANOS =================

  // arte de chaquira: el taller de los artesanos wixárika con las figuras cubiertas de chaquira de colores
  function chaquira(seed = 2301) {
    const g = tile(Array(6).fill('grass'), seed, EARTH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('cyl12', V(-.3, T, -.35), V(.16, .12, .14), C('#c8a47a')); b.shape('cone8', V(-.3, T + .12, -.35), V(.2, .12, .18), C('#c8a860'));
    const figura = (x, z, sc) => { b.shape('ico1', V(x, T + .04 * sc, z), V(.05 * sc, .04 * sc, .07 * sc), C(CHAQUIRA[Math.floor(r() * 7)])); b.shape('ico1', V(x, T + .07 * sc, z + .06 * sc), V(.03 * sc, .03 * sc, .03 * sc), C(CHAQUIRA[Math.floor(r() * 7)])); for (let k = 0; k < 6; k++) b.shape('box', V(x + (r() - .5) * .08 * sc, T + .06 * sc + r() * .02 * sc, z + (r() - .5) * .1 * sc), V(.014 * sc, .006, .014 * sc), C(CHAQUIRA[k % 7])); };
    for (let i = 0; i < 6; i++) figura(-.3 + (i % 3) * .3, .05 + Math.floor(i / 3) * .3, 1.2);
    b.shape('box', V(.35, T, -.3), V(.24, .06, .14), C('#a0703f')); for (let k = 0; k < 8; k++) b.shape('cyl12', V(.25 + (k % 4) * .06, T + .06, -.33 + Math.floor(k / 4) * .06), V(.02, .015, .02), C(CHAQUIRA[k % 7]));
    for (let i = 0; i < 3; i++) person(b, .2 + i * .1, T, -.15, ['#fbfbf8', '#fbfbf8', '#e84a8a'][i]);
    g.add(mesh(b)); return g;
  }

  // tabaco: el campo de tabaco de hojas anchas y las casas de secado con las hojas colgadas
  function tabaco(seed = 2302) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#a8885a', side: '#8a6a44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.7; z <= .1; z += .135) { const hw = halfW(z, .88) - .05; for (let x = -hw; x <= hw; x += .14) { b.shape('box', V(x, T, z), V(.008, .1, .008), C('#5a8a3a')); for (let k = 0; k < 2; k++) b.shape('box', V(x, T + .04 + k * .04, z), V(.06, .004, .03), C('#6f9a3e'), { rot: E(0, k * 1.5 + r(), .3), sway: .4 }); } }
    for (const x of [-.25, .25]) { b.shape('box', V(x, T, .4), V(.3, .16, .2), C('#9a7a5a')); b.gable(x, T + .16, .4, .32, .22, .08, C('#c8a860'), 0); for (let k = 0; k < 5; k++) b.shape('box', V(x - .12 + k * .06, T + .06, .302), V(.03, .08, .004), C('#c8a050')); }
    people(b, 2, r, i => [[0, -.2, true], [.4, .2, true]][i]);
    g.add(mesh(b)); return g;
  }

  // huerta de yaca: los árboles de yaca con sus frutos enormes pegados al tronco, y el puesto de la orilla
  function yaca(seed = 2303) {
    const g = tile(Array(6).fill('grass'), seed, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 9; i++) { const x = -.55 + (i % 3) * .45 + (r() - .5) * .08, z = -.5 + Math.floor(i / 3) * .35; if (!inHex(x, z, .82)) continue; b.shape('trunk', V(x, T, z), V(.022, .16, .022), C('#5a4430')); b.shape('oct1', V(x, T + .2, z), V(.12, .08, .12), C('#2f6a2f')); for (let k = 0; k < 3; k++) { const a = k * 2.1 + r(); b.shape('ico1', V(x + Math.cos(a) * .03, T + .06 + k * .03, z + Math.sin(a) * .03), V(.025, .04, .025), C('#9aaa3a')); } }
    b.shape('box', V(.35, T, .55), V(.24, .06, .12), C('#a0703f')); for (let k = 0; k < 3; k++) b.shape('ico1', V(.28 + k * .07, T + .09, .55), V(.03, .045, .03), C('#a8b840'));
    people(b, 3, r, i => [[.2, .45], [-.2, .0, true], [.4, .4]][i]);
    g.add(mesh(b)); return g;
  }

  // pescado zarandeado: la enramada en la playa con el pescado abierto en la zaranda sobre las brasas
  function zarandeado(seed = 2304) {
    const g = tile(COSTA, seed, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    palapa(b, -.35, BY, -.35, 1.8);
    b.shape('box', V(-.05, BY, -.25), V(.18, .06, .1), C('#5a4a42')); b.shape('box', V(-.05, BY + .07, -.25), V(.16, .006, .08), C('#3a3a3a'));
    for (let k = 0; k < 2; k++) b.shape('oct1', V(-.09 + k * .08, BY + .078, -.25), V(.03, .006, .018), C('#c8743a'));
    smoke(b, -.05, BY + .1, -.25, r, 3);
    for (const [x, z, c] of [[-.45, .0, '#2fa3d9'], [-.2, .05, '#f2c230']]) { b.shape('box', V(x, BY, z), V(.14, .05, .1), C(c)); for (let k = 0; k < 2; k++) person(b, x + (k - .5) * .1, BY, z + .08, PEOPLE[Math.floor(r() * 8)]); }
    boat(b, .35, WY, .25, .6, '#2f6fb5');
    sembrar(b, r, 4, 'palma', (x, z) => z < -.5);
    g.add(mesh(b)); return g;
  }

  // tapos de camarón: las trampas de varas en el estero y los pescadores en sus pangas
  function tapos(seed = 2305) {
    const g = tile(['water', 'water', 'water', 'water', 'water', 'grass'], seed, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 2; i++) { const z = -.2 + i * .35; for (let k = 0; k < 20; k++) b.shape('box', V(-.55 + k * .055, WY, z + Math.sin(k * .5) * .04), V(.008, .1, .008), C('#8a6a4a')); }
    for (const [x, z] of [[.2, .05], [-.3, .4]]) { b.shape('box', V(x, WY, z), V(.04, .02, .14), C('#fbf6ec'), { rot: E(0, .5, 0) }); person(b, x, WY + .015, z, '#2f6fb5', true); }
    for (let i = 0; i < 6; i++) { const x = (r() - .5) * 1, z = (r() - .5) * .8; if (inHex(x, z, .84)) mangrove(b, x, WY, z, .7, r); }
    g.add(mesh(b)); return g;
  }

  // ostionería: el puesto en la playa con los ostiones de piedra abiertos, los limones y los buzos que los sacan
  function ostiones(seed = 2306) {
    const g = tile(COSTA, seed, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 5; i++) b.shape('ico1', V((r() - .5) * .8, WY - .01, .2 + r() * .4), V(.08, .04, .06), C('#6a6a62'), { jitter: .2, rand: r });
    b.shape('box', V(-.2, BY, -.25), V(.3, .06, .14), C('#a0703f'));
    for (let k = 0; k < 10; k++) { const x = -.32 + (k % 5) * .06, z = -.28 + Math.floor(k / 5) * .06; b.shape('ico0', V(x, BY + .065, z), V(.022, .008, .018), C('#c8c8c0')); b.shape('ico0', V(x, BY + .07, z), V(.012, .004, .01), C('#e8dcc4')); }
    for (let k = 0; k < 4; k++) b.shape('ico0', V(-.05 + k * .02, BY + .07, -.22), V(.008, .008, .008), C('#5aaa3a'));
    b.shape('cyl6', V(-.2, BY, -.25), V(.004, .18, .004), C('#5a4632')); b.shape('cone8', V(-.2, BY + .17, -.25), V(.16, .04, .16), C('#e8433a'));
    for (let k = 0; k < 2; k++) { b.shape('box', V(.1 + k * .2, WY - .01, .3), V(.016, .016, .05), C('#2a2a2a')); b.shape('oct1', V(.1 + k * .2, WY + .01, .3), V(.014, .012, .012), C('#c68a5a')); }
    people(b, 3, r, i => [[-.25, -.1], [-.1, -.12], [-.4, -.1]][i]);
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // Islas Marietas: la isla con el cráter abierto arriba y la Playa del Amor escondida adentro
  function marietas() {
    const g = tile(Array(6).fill('sea'), 2311, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2311);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; b.shape('ico1', V(Math.cos(a) * .32, WY + .05, Math.sin(a) * .28 - .05), V(.14, .18, .12), C(['#8a8070', '#9a9080'][i % 2]), { jitter: .12, rand: r }); b.shape('oct1', V(Math.cos(a) * .32, WY + .22, Math.sin(a) * .28 - .05), V(.08, .03, .07), C('#6f9a4a')); }
    b.shape('cyl12', V(0, WY - .01, -.05), V(.2, .04, .16), C('#f2e6c4'));
    b.shape('cyl12', V(.05, WY + .005, -.05), V(.1, .02, .08), C('#3fc8d8'));
    for (let i = 0; i < 4; i++) person(b, -.08 + i * .04, WY + .03, -.1, PEOPLE[i]);
    for (const [x, z, c] of [[.55, .45, '#fbf6ec'], [-.5, .4, '#f2c230']]) boat(b, x, WY, z, 1, c);
    for (let i = 0; i < 6; i++) { const x = (r() - .5) * .9, z = .35 + r() * .2; b.shape('box', V(x, WY + .05, z), V(.03, .015, .01), C('#3a5a8a')); b.shape('box', V(x, WY + .045, z), V(.012, .012, .012), C('#3a8aa8')); }
    g.add(mesh(b)); return g;
  }

  // Mexcaltitán: la isla redonda en la laguna, con sus calles en cruz, la iglesia al centro y las canoas
  function mexcaltitan() {
    const g = tile(Array(6).fill('water'), 2312, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2312);
    b.shape('cyl12', V(0, WY - .02, 0), V(.45, .08, .42), C('#c8b88a'));
    const y = WY + .06;
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, d = .22 + (i % 2) * .1; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.min(Math.abs(x), Math.abs(z)) < .06) continue; b.shape('box', V(x, y, z), V(.08, .07, .07), C(['#fbf4e6', '#f6d36b', '#e98a5b', '#7fb8e0', '#f4a6b8'][i % 5]), { rot: E(0, -a, 0) }); b.gable(x, y + .07, z, .09, .08, .03, C('#b8432e'), -a); }
    b.shape('box', V(0, y, 0), V(.12, .12, .14), C('#fbf6ec')); b.shape('box', V(0, y, .08), V(.05, .2, .05), C('#fbf6ec')); b.shape('ico1', V(0, y + .22, .08), V(.025, .03, .025), C('#e8b860'));
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .4; lancha(b, Math.cos(a) * .6, WY + .006, Math.sin(a) * .55, -a, ['#e8433a', '#2f6fb5', '#f2c230', '#3a9a6a'][i]); }
    g.add(mesh(b)); return g;
  }

  // Sayulita: el pueblo de surfistas, la playa con las tablas, el papel picado y las casas de colores
  function sayulita() {
    const g = tile(COSTA, 2313, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2313);
    for (let i = 0; i < 6; i++) { const x = -.55 + i * .2, z = -.55; if (inHex(x, z, .86)) { b.shape('box', V(x, BY, z), V(.15, .12, .12), C(['#e84a8a', '#2fa3d9', '#f2c230', '#3a9a6a', '#f07a1a', '#9b59b6'][i])); b.shape('box', V(x, BY + .12, z), V(.16, .01, .13), C('#fbf6ec')); } }
    for (let k = 0; k < 12; k++) b.shape('box', V(-.55 + k * .1, BY + .22, -.35), V(.035, .035, .003), C(['#e84a8a', '#2fa3d9', '#f2c230', '#3a9a6a'][k % 4]), { sway: 1 });
    for (let k = 0; k < 5; k++) b.shape('box', V(-.3 + k * .12, BY, -.2), V(.025, .14, .006), C(['#e8433a', '#f2c230', '#2fa3d9', '#fbf6ec', '#3a9a6a'][k]), { rot: E(.25, 0, 0) });
    for (let i = 0; i < 4; i++) b.shape('box', V((r() - .5) * .9, WY + .02, .2 + i * .12), V(.6, .02, .03), C('#f4fbfc'), { rot: E(0, .1, 0) });
    for (let i = 0; i < 3; i++) { const x = -.3 + i * .3, z = .35; b.shape('box', V(x, WY + .01, z), V(.025, .008, .08), C('#f2c230')); person(b, x, WY + .015, z, '#2a2a2a'); }
    g.add(mesh(b)); return g;
  }

  // San Blas: el cerro de San Basilio con las ruinas de la Contaduría y su arquería, el templo viejo sin techo, los cañones mirando al mar y el estero con manglar
  function sanBlas(seed = 2314) {
    const E6 = ['grass', 'grass', 'grass', 'sea', 'sea', 'grass'];
    const g = tile(E6, seed, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed), K = terreno(E6, seed, T);
    const ST = ['#a89a88', '#b8aa98', '#988a78'];
    // el cerro, con la cima plana
    const hx = .05, hz = .32;
    b.shape('ico2', V(hx, T - .16, hz), V(.5, .34, .36), C('#6f9a4a'), { jitter: .05, rand: r });
    b.shape('cyl12', V(hx, T + .12, hz), V(.3, .05, .22), C('#7aa652'));
    const y = T + .17;
    // la Contaduría: muros de piedra sin techo, con la arquería del frente que ve al mar
    b.shape('box', V(hx + .08, y, hz - .12), V(.3, .1, .03), C(ST[0]));
    for (let k = 0; k < 5; k++) { const x = hx - .04 + k * .06; b.shape('box', V(x, y + .02, hz - .136), V(.03, .055, .006), C('#3a3028')); b.shape('cyl12', V(x, y + .075, hz - .136), V(.015, .006, .015), C('#3a3028'), { rot: E(Math.PI / 2, 0, 0) }); }
    for (const [x, z, w, d, h] of [[hx - .07, hz - .03, .03, .2, .09], [hx + .23, hz - .03, .03, .2, .07], [hx + .08, hz + .07, .3, .03, .06]]) b.shape('box', V(x, y, z), V(w, h, d), C(ST[1]));
    // el templo del Rosario en ruinas: la fachada alta con su ventana de arco y la espadaña, y los muros sin techo
    const tx = hx - .2, tz = hz + .05;
    b.shape('box', V(tx, y, tz - .1), V(.14, .2, .03), C(ST[2])); b.shape('box', V(tx, y + .2, tz - .1), V(.08, .06, .03), C(ST[2])); b.shape('box', V(tx, y + .21, tz - .116), V(.025, .03, .004), C('#3a3028'));
    b.shape('box', V(tx, y, tz - .116), V(.045, .1, .004), C('#3a3028')); b.shape('cyl12', V(tx, y + .1, tz - .116), V(.022, .006, .022), C('#3a3028'), { rot: E(Math.PI / 2, 0, 0) });
    for (const s of [-1, 1]) b.shape('box', V(tx + s * .065, y, tz + .02), V(.02, .12 - (s > 0 ? .04 : 0), .22), C(ST[0]));
    for (let k = 0; k < 3; k++) b.shape('oct1', V(tx + (r() - .5) * .1, y + .12, tz + (r() - .5) * .15), V(.03, .02, .03), C('#5f8a3a'));
    // la fila de cañones en el parapeto, apuntando al mar
    for (let k = 0; k < 4; k++) { const x = hx - .08 + k * .1, z = hz - .2; b.shape('box', V(x, y, z), V(.04, .02, .05), C('#6a4a2e')); b.shape('cyl12', V(x, y + .03, z - .02), V(.012, .08, .012), C('#2a2a2a'), { rot: E(-Math.PI / 2 - .15, 0, 0) }); }
    b.shape('box', V(hx + .07, y, hz - .2 - .045), V(.42, .03, .02), C(ST[1]));
    // la escalera de piedra que baja hacia el pueblo
    for (let i = 0; i < 6; i++) b.shape('box', V(hx + .32 + i * .03, y - .03 - i * .03, hz + .05 + i * .03), V(.05, .03, .04), C('#c8bca8'));
    // el estero: manglar en la orilla, lanchas y la palapa de los paseos
    for (const [x, z] of K.pts(['grass'], 30, r, { sep: .08 }).filter(p => !K.lejos(p[0], p[1], ['sea'], .1)).slice(0, 8)) mangrove(b, x, T, z, .8, r);
    for (const [x, z] of K.pts(['sea'], 3, r, { sep: .2, aparte: ['grass'], d: .08 })) lancha(b, x, WY + .006, z, r() * 3, ['#2f6fb5', '#e8433a', '#f2c230'][Math.floor(r() * 3)]);
    for (const [x, z] of K.pts(['grass'], 30, r, { sep: .12 }).filter(p => K.lejos(p[0], p[1], ['sea'], .1) && Math.hypot(p[0] - hx, p[1] - hz) > .45).slice(0, 5)) palm(b, x, T, z, .9, r, true);
    tourists(b, r, 5, () => [hx + (r() - .5) * .3, hz - .05 + (r() - .5) * .12].map((v, i) => v));
    g.add(mesh(b));
    // la gente arriba del cerro: se sube a la altura de la cima
    const pb = new Builder(); for (let i = 0; i < 4; i++) person(pb, hx - .05 + i * .07, 0, hz - .02 + (i % 2) * .05, PEOPLE[i], i % 2 === 0);
    const gente = mesh(pb); gente.position.y = y; g.add(gente);
    return g;
  }

  // La Tovara: el río entre el manglar que forma un túnel, las lanchas y los cocodrilos en la orilla
  function tovara() {
    const g = tile(['grass', 'water', 'grass', 'grass', 'water', 'grass'], 2315, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2315);
    for (let i = 0; i < 18; i++) { const z = -.7 + i * .08, s = i % 2 ? 1 : -1, x = s * (.16 + r() * .05); mangrove(b, x, T * .5, z, .9, r); b.shape('oct1', V(x * .5, T + .2, z), V(.12, .04, .06), C('#3f7a3a')); }
    for (const [x, z] of [[.2, .3], [-.2, -.3]]) { b.shape('box', V(x, T, z), V(.03, .012, .12), C('#4a5a3a')); b.shape('box', V(x, T + .008, z + .07), V(.02, .008, .03), C('#4a5a3a')); }
    b.shape('box', V(0, WY, .1), V(.05, .025, .18), C('#fbf6ec')); b.shape('box', V(0, WY + .03, .1), V(.05, .006, .14), C('#2f6fb5'));
    selva(b, r, 8, (x, z) => Math.abs(x) > .35);
    g.add(mesh(b)); return g;
  }

  // Isla Isabel: la isla volcánica con su pasto y bosque bajo, el lago del cráter verde, las Monas de roca en el mar, los piqueros de patas azules y las fragatas con su buche rojo
  function isabel(seed = 2316) {
    const g = tile(Array(6).fill('sea'), seed, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const ix = -.05, iz = -.05;
    // la isla: acantilados de roca oscura, la loma verde arriba
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.28, x = ix + Math.cos(a) * .4, z = iz + Math.sin(a) * .3; b.shape('ico1', V(x, WY - .05, z), V(.12, .08 + r() * .04, .08), C(['#6a7050', '#7a7a5a', '#5a6048'][k % 3]), { jitter: .15, rand: r, rot: E(0, -a, 0) }); }
    b.shape('ico2', V(ix, WY - .12, iz), V(.46, .28, .36), C('#7a9a4a'), { jitter: .06, rand: r });
    const top = WY + .14;
    // el cráter con su lago verde y su orilla
    b.shape('cyl12', V(ix + .1, top - .015, iz - .05), V(.13, .02, .1), C('#8a7a5a')); b.shape('cyl12', V(ix + .1, top - .012, iz - .05), V(.105, .02, .08), C('#4f9a7a'));
    // la playita de los pescadores con sus chozas y lanchas
    b.shape('cyl12', V(ix - .3, WY - .01, iz + .3), V(.14, .02, .08), C('#e8d8b0'));
    for (let i = 0; i < 2; i++) { const x = ix - .34 + i * .08, z = iz + .26; b.shape('box', V(x, WY + .01, z), V(.06, .04, .05), C('#b8946a')); b.shape('cone4', V(x, WY + .05, z), V(.05, .03, .045), C('#d9b36a'), { rot: E(0, Math.PI / 4, 0) }); }
    for (const [x, z] of [[ix - .3, iz + .45], [ix - .45, iz + .38]]) boat(b, x, WY + .01, z, .4 + r(), '#fbf6ec');
    // las Monas: dos agujas de roca en el mar
    for (const [x, z, h] of [[.5, .35, .26], [.6, .2, .18]]) { b.shape('cone6', V(x, WY - .03, z), V(.06, h, .05), C('#6a6058'), { jitter: .12, rand: r }); b.shape('box', V(x, WY - .03 + h - .02, z), V(.01, .01, .01), C('#fbfbf8')); }
    // los arbolitos donde anidan las fragatas, y las fragatas con su buche rojo inflado
    for (let i = 0; i < 6; i++) { const a = r() * 6.28, d = .15 + r() * .12, x = ix + Math.cos(a) * d - .05, z = iz + Math.sin(a) * d * .8; b.shape('trunk', V(x, top - .02, z), V(.008, .04, .008), C('#6a5a44')); b.shape('oct1', V(x, top + .04, z), V(.045, .03, .045), C('#4f7a3a')); if (i % 2) { b.shape('box', V(x, top + .075, z), V(.06, .004, .015), C('#2a2a2a'), { rot: E(0, a, 0) }); b.shape('oct1', V(x, top + .07, z + .008), V(.01, .012, .01), C('#e8433a')); } }
    // los piqueros: blancos, con las patas azul fuerte, en el pasto
    for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = .12 + r() * .2, x = ix + Math.cos(a) * d, z = iz + Math.sin(a) * d * .78; if (Math.hypot(x - ix - .1, z - iz + .05) < .14) continue; const yy = top - .02 - d * .12; b.shape('box', V(x, yy, z), V(.014, .008, .016), C('#2a8ad8')); b.shape('ico1', V(x, yy + .015, z), V(.011, .014, .016), C('#f4f2ec')); b.shape('cone4', V(x, yy + .028, z + .012), V(.004, .01, .004), C('#8aa0b0'), { rot: E(1.4, 0, 0) }); }
    // fragatas volando y la espuma
    for (let i = 0; i < 3; i++) { const x = (r() - .5) * .9, z = (r() - .5) * .7; b.shape('box', V(x, WY + .35 + i * .05, z), V(.08, .004, .016), C('#2a2a2a'), { rot: E(0, r() * 3, .2) }); }
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28; foam(b, ix + Math.cos(a) * .52, WY + .004, iz + Math.sin(a) * .4, .07, a + 1.57); }
    g.add(mesh(b)); return g;
  }

  // Volcán Ceboruco: el volcán con su doble cráter y el campo de lava vieja con vapor en las fumarolas
  function ceboruco() {
    const g = tile(Array(6).fill('grass'), 2317, { grass: { top: '#8a9a5a', side: '#6e7e44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2317);
    volcan(b, r, 0, -.15, .58, .55, { col: '#6a6a52' });
    b.shape('cyl12', V(0, T + .45, -.15), V(.14, .02, .14), C('#4a4038')); b.shape('cone8', V(.02, T + .45, -.15), V(.08, .06, .08), C('#5a5048'));
    for (let i = 0; i < 3; i++) smoke(b, -.1 + i * .1, T + .48, -.1, r, 2);
    for (let i = 0; i < 14; i++) { const x = (r() - .5) * 1.5, z = .35 + r() * .4; if (inHex(x, z, .86)) b.shape('ico0', V(x, T, z), V(.06, .03, .05), C('#3a3632'), { rot: E(r(), r(), r()) }); }
    sembrar(b, r, 6, 'arbol', (x, z) => z > .5);
    g.add(mesh(b)); return g;
  }

  // Laguna de Santa María del Oro: el lago redondo en el cráter, rodeado de cerros de bosque, con kayaks
  function santaMaria() {
    const g = tile(Array(6).fill('forest'), 2318, { forest: { top: '#5f9a4a', side: '#4a7a3a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2318);
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; b.shape('ico1', V(Math.cos(a) * .6, T - .02, Math.sin(a) * .55), V(.2, .15, .18), C('#4f8a3a'), { jitter: .1, rand: r }); }
    laguna(b, 0, 0, .42, .38, { col: '#3f8aa0', shore: '#c8b896' });
    for (let i = 0; i < 3; i++) { const a = i * 2.1; b.shape('box', V(Math.cos(a) * .2, T + .01, Math.sin(a) * .18), V(.025, .01, .08), C(['#f2c230', '#e8433a', '#2fa3d9'][i]), { rot: E(0, a, 0) }); }
    for (let i = 0; i < 3; i++) { const x = .3 + i * .1, z = .4; b.shape('box', V(x, T + .08, z), V(.1, .07, .08), C('#fbf6ec')); b.gable(x, T + .15, z, .11, .09, .05, C('#b8432e'), 0); }
    g.add(mesh(b)); return g;
  }

  // Catedral de Tepic: las dos agujas neogóticas blancas y amarillas frente a la plaza principal
  function catedralTepic() {
    const g = tile(Array(6).fill('grass'), 2319, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2319);
    b.shape('box', V(0, T, -.35), V(.34, .26, .4), C('#f6f2e4'));
    for (const s of [-1, 1]) { const x = s * .14; b.shape('box', V(x, T, -.12), V(.09, .42, .09), C('#f6f2e4')); b.shape('box', V(x, T + .42, -.12), V(.075, .08, .075), C('#f2d890')); b.shape('cone4', V(x, T + .5, -.12), V(.05, .22, .05), C('#f2d890')); for (let k = 0; k < 4; k++) b.shape('box', V(x, T + .1 + k * .08, -.074), V(.025, .05, .004), C('#5a6a7a')); }
    b.shape('box', V(0, T, -.12), V(.2, .3, .06), C('#f6f2e4')); b.shape('cone4', V(0, T + .3, -.12), V(.1, .06, .04), C('#f2d890')); b.shape('box', V(0, T, -.088), V(.06, .12, .006), C('#5a4a3a'));
    b.shape('box', V(0, T - .002, .35), V(1, .012, .45), C('#ddd2bc'));
    for (const [x, z] of [[-.4, .25], [.4, .25], [-.2, .5], [.2, .5]]) parkTree(b, x, z, .9, r);
    tourists(b, r, 8, () => [(r() - .5) * .8, .15 + r() * .4]);
    g.add(mesh(b)); return g;
  }

  // Rincón de Guayabitos: la bahía tranquila con la Isla del Coral enfrente y las lanchas de fondo de cristal
  function guayabitos() {
    const g = tile(COSTA, 2320, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2320);
    b.shape('ico2', V(.25, WY - .05, .35), V(.18, .14, .14), C('#7a8a5a'), { jitter: .1, rand: r });
    for (let i = 0; i < 6; i++) { const x = -.5 + i * .2; b.shape('cyl6', V(x, BY, -.2), V(.004, .09, .004), C('#5a4632')); b.shape('cone8', V(x, BY + .08, -.2), V(.06, .02, .06), C(['#e8433a', '#2fa3d9', '#f2c230'][i % 3])); }
    for (let i = 0; i < 5; i++) { const x = -.6 + i * .25, z = -.55; if (inHex(x, z, .86)) { b.shape('box', V(x, BY, z), V(.16, .14, .12), C(['#fbf6ec', '#f6d36b', '#7fb8e0'][i % 3])); } }
    for (const [x, z, c] of [[-.1, .3, '#fbf6ec'], [.0, .5, '#2fa3d9']]) boat(b, x, WY, z, .8, c);
    people(b, 4, r, i => [[-.4, -.1], [-.1, -.05], [.2, -.08], [.0, .1]][i]);
    g.add(mesh(b)); return g;
  }

  // Basílica de Jala: la basílica neogótica de cantera gris con su torre de aguja, los ventanales de punta y el rosetón, la plaza con el maíz gigante y el Ceboruco al fondo
  function jala(seed = 2321) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#8a9a5a', side: '#6e7e44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const CG = '#a8a49c', CG2 = '#989490', CG3 = '#b8b4ac';
    volcan(b, r, .42, -.62, .2, .3, { col: '#6a6a52' });
    // la nave larga con contrafuertes y ventanales de punta
    const bx = -.12, bz = -.32;
    b.shape('box', V(bx, T, bz), V(.24, .2, .4), C(CG)); b.gable(bx, T + .2, bz, .26, .42, .1, C('#7a7670'), Math.PI / 2);
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const z = bz - .15 + k * .1; b.shape('box', V(bx + s * .135, T, z), V(.03, .16, .025), C(CG2)); b.shape('box', V(bx + s * .121, T + .06, z + .05), V(.004, .08, .03), C('#5a6a7a')); b.shape('cone4', V(bx + s * .121, T + .14, z + .05), V(.004, .03, .022), C('#5a6a7a'), { rot: E(0, Math.PI / 4, 0) }); }
    // la fachada: dos cuerpos con pináculos, portada de arco apuntado, rosetón y la torre central de aguja
    const fz = bz + .21;
    b.shape('box', V(bx, T, fz), V(.3, .26, .05), C(CG3));
    b.shape('box', V(bx, T, fz + .026), V(.07, .13, .004), C('#3a3028')); b.shape('cone4', V(bx, T + .13, fz + .026), V(.05, .06, .004), C('#3a3028'), { rot: E(0, Math.PI / 4, 0) });
    b.shape('cyl12', V(bx, T + .2, fz + .026), V(.035, .004, .035), C('#5a7a9a'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('cyl12', V(bx, T + .2, fz + .028), V(.018, .004, .018), C('#c8a050'), { rot: E(Math.PI / 2, 0, 0) });
    for (const s of [-1, 1]) { b.shape('box', V(bx + s * .13, T, fz), V(.05, .32, .06), C(CG)); b.shape('cone4', V(bx + s * .13, T + .32, fz), V(.04, .1, .04), C(CG2)); }
    b.shape('box', V(bx, T + .26, fz - .02), V(.1, .16, .1), C(CG3)); b.shape('box', V(bx, T + .32, fz + .031), V(.03, .06, .004), C('#3a3028'));
    b.shape('cone4', V(bx, T + .42, fz - .02), V(.08, .28, .08), C(CG2)); b.shape('box', V(bx, T + .7, fz - .02), V(.006, .04, .006), C('#5a5a5a')); b.shape('box', V(bx, T + .715, fz - .02), V(.025, .006, .006), C('#5a5a5a'));
    // el atrio y la plaza, con el maíz gigante de Jala en su parcelita
    b.shape('box', V(bx, T - .002, fz + .15), V(.4, .012, .22), C('#d8d4cc'));
    for (let i = 0; i < 9; i++) { const x = .32 + (i % 3) * .09, z = .1 + Math.floor(i / 3) * .1; b.shape('cyl6', V(x, T, z), V(.008, .3 + r() * .08, .008), C('#7aa040')); for (let k = 0; k < 3; k++) b.shape('cone4', V(x, T + .08 + k * .07, z), V(.04, .006, .012), C('#6f9a3e'), { rot: E(0, k * 2 + i, .5) }); b.shape('cyl6', V(x + .01, T + .17, z), V(.012, .05, .012), C('#f2d040'), { rot: E(0, 0, .3) }); b.shape('cone4', V(x, T + .32, z), V(.02, .05, .005), C('#d8b860')); }
    b.shape('box', V(.41, T - .002, .2), V(.32, .012, .34), C('#8a6a4a'));
    // casas de piedra y la gente
    casitas(b, r, -.7, .55, .2, .6, { side: -1, cols: ['#c8c0b0', '#e8dcc4', '#d8c8a8'] });
    sembrar(b, r, 5, 'arbol', (x, z) => x < -.45 && z > -.2 && z < .35);
    tourists(b, r, 6, () => [bx + (r() - .5) * .35, fz + .12 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Islas Marías: la isla con la antigua prisión convertida en reserva, el muelle y el faro
  function islasMarias() {
    const g = tile(Array(6).fill('sea'), 2322, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2322);
    b.shape('cyl12', V(-.1, WY - .03, -.1), V(.5, .08, .4), C('#7a9a5a'));
    const y = WY + .05;
    b.shape('box', V(-.15, y, -.2), V(.3, .1, .16), C('#e8e2d6')); b.shape('box', V(-.15, y + .1, -.2), V(.31, .01, .17), C('#a8432e'));
    for (let k = 0; k < 5; k++) b.shape('box', V(-.27 + k * .06, y + .03, -.119), V(.02, .04, .004), C('#3a3a3a'));
    for (const [x0, z0, x1, z1] of [[-.4, -.4, .15, -.4], [-.4, -.4, -.4, .05]]) { const L = Math.hypot(x1 - x0, z1 - z0); b.shape('box', V((x0 + x1) / 2, y, (z0 + z1) / 2), V(.02, .06, L), C('#c8c4bc'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); }
    faro(b, .25, -.35, .25, { a: '#fbf6ec', c: '#c8352e' });
    b.shape('box', V(.2, WY + .02, .35), V(.05, .015, .35), C('#a0703f'));
    for (let i = 0; i < 8; i++) { const x = -.3 + r() * .5, z = -.05 + r() * .25; b.shape('oct1', V(x, y + .04, z), V(.06, .04, .06), C('#4f8a3a')); }
    g.add(mesh(b)); return g;
  }

  // Chacala: la caleta escondida entre peñas, con la playa de arena dorada, las palapas y las pangas
  function chacala() {
    const g = tile(COSTA, 2323, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2323);
    for (const [x, z] of [[-.65, .1], [.6, -.15]]) pena(b, r, x, z, .18, .25, ['#8a8070', '#9a9080', '#7a7062']);
    for (let i = 0; i < 4; i++) palapa(b, -.35 + i * .22, BY, -.3, .8);
    for (const [x, z, c] of [[-.1, .3, '#e8433a'], [.2, .35, '#2f6fb5'], [-.3, .45, '#f2c230']]) boat(b, x, WY, z, 1.1, c);
    sembrar(b, r, 6, 'palma', (x, z) => z < -.45);
    people(b, 3, r, i => [[-.2, -.15], [.1, -.12], [.3, -.15]][i]);
    g.add(mesh(b)); return g;
  }

  // Ixtlán del Río (Los Toriles): el templo redondo de Quetzalcóatl-Ehécatl con sus ventanas en cruz
  function ixtlan() {
    const g = tile(Array(6).fill('grass'), 2324, { grass: { top: '#9aa86a', side: '#7a884e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2324);
    b.shape('cyl12', V(0, T, -.05), V(.3, .06, .3), C('#a89a80'));
    b.shape('cyl12', V(0, T + .06, -.05), V(.22, .14, .22), C('#b8aa90'));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; b.shape('box', V(Math.cos(a) * .221, T + .1, -.05 + Math.sin(a) * .221), V(.006, .05, .015), C('#3a3028'), { rot: E(0, -a, 0) }); b.shape('box', V(Math.cos(a) * .221, T + .115, -.05 + Math.sin(a) * .221), V(.006, .015, .04), C('#3a3028'), { rot: E(0, -a, 0) }); }
    for (let i = 0; i < 5; i++) b.shape('box', V(0, T + i * .03, .25 + i * .0), V(.12, .03, .06), C('#c8bca0'));
    for (const [x, z] of [[-.5, .3], [.5, .35], [.45, -.4]]) stepPyramid(b, x, z, .16, 2, .04, '#a89a80', { stairs: false, temple: false });
    sembrar(b, r, 6, 'arbol', (x, z) => Math.hypot(x, z + .05) > .5);
    tourists(b, r, 4, () => [(r() - .5) * .4, .35]);
    g.add(mesh(b)); return g;
  }

  // Salto de Jumatán: la cascada alta que cae entre la selva a la barranca, con la vieja hidroeléctrica
  function jumatan() {
    const g = tile(Array(6).fill('grass'), 2325, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2325);
    for (let i = 0; i < 5; i++) { const x = -.6 + i * .3; b.shape('ico1', V(x, T - .02, -.45), V(.2, .6, .2), C(['#7a7062', '#6a6458'][i % 2]), { jitter: .08, rand: r }); b.shape('oct1', V(x, T + .55, -.38), V(.15, .06, .1), C('#3f7a3a')); }
    cascada(b, r, 0, -.3, .24, T + .6, { pool: true });
    b.shape('box', V(.4, T, .2), V(.22, .14, .16), C('#c8b898')); b.shape('box', V(.4, T + .14, .2), V(.23, .012, .17), C('#a8432e'));
    b.shape('box', V(0, T - .002, .3), V(.12, .012, .6), C('#5fb3c8'));
    selva(b, r, 10, (x, z) => z > -.2 && Math.abs(x) > .15 && Math.hypot(x - .4, z - .2) > .18);
    tourists(b, r, 3, () => [(r() - .5) * .3, .0]);
    g.add(mesh(b)); return g;
  }

  return {
    chaquira, tabaco, yaca, zarandeado, tapos, ostiones,
    marietas, mexcaltitan, sayulita, sanBlas, tovara, isabel, ceboruco, santaMaria,
    catedralTepic, guayabitos, jala, islasMarias, chacala, ixtlan, jumatan,
  };
});
