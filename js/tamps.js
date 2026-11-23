// Tamaulipas: medianos y pro. Se registra como «tamps».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, house, palm, palapa, boat, foam, cow, ceiba, bigLeaf, turtle } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const COSTA = ['sea', 'sea', 'sea', 'beach', 'beach', 'beach'];
const NORTE = { grass: { top: '#b8b07a', side: '#98905e' } };
const HUMEDO = { grass: { top: '#6faa4a', side: '#5a8a3a' } };

registrar('tamps', ctx => {
  const { tile, mesh, T } = ctx;
  const { franja, parkTree, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, volcan, laguna, estatua, lancha, faro, sembrar, barranca } = estadoKit(T);
  const WY = T * .35, BY = T * .62;

  // ================= MEDIANOS =================

  // taller de cueras: la cuera tamaulipeca de gamuza con sus flecos y bordados, colgada en el taller
  function cueras(seed = 2701) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, 0, T, -.45, .6, .18, .13, '#e8dcc4', { rot: 0, wins: 3, roof: '#a8432e' });
    for (const x of [-.5, .5]) b.shape('box', V(x, T, .1), V(.012, .26, .012), C('#8a6a4a'));
    b.shape('box', V(0, T + .25, .1), V(1, .004, .004), C('#d9c8a8'));
    for (let i = 0; i < 5; i++) { const x = -.36 + i * .18; b.shape('box', V(x, T + .1, .1), V(.12, .14, .006), C(['#d8b888', '#c8a070', '#e8c898'][i % 3]), { sway: .3 }); for (let k = 0; k < 6; k++) b.shape('box', V(x - .05 + k * .02, T + .08, .104), V(.004, .04, .002), C('#a8845a'), { sway: .8 }); b.shape('box', V(x, T + .18, .104), V(.06, .02, .002), C('#8a3a2a'), { sway: .3 }); }
    b.shape('box', V(.3, T, -.2), V(.22, .06, .12), C('#a0703f')); person(b, .3, T, -.1, '#3a3a3a');
    people(b, 3, r, i => [[-.3, .4, true], [.0, .45], [-.2, -.15]][i]);
    g.add(mesh(b)); return g;
  }

  // jaiberos: los muelles de la laguna con las trampas de jaiba, las cubetas y los pescadores
  function jaiba(seed = 2702) {
    const g = tile(['water', 'water', 'water', 'water', 'grass', 'grass'], seed, HUMEDO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 3; i++) { const x = -.35 + i * .35; bar(b, V(x, WY + .02, -.45), V(x, WY + .02, -.05), .05, '#a0703f', .012); person(b, x, WY + .02, -.1, PEOPLE[i], true); b.shape('box', V(x + .04, WY, .05), V(.05, .03, .05), C('#6a8a9a')); }
    for (let i = 0; i < 8; i++) b.shape('box', V(-.5 + r() * 1, WY + .01, .1 + r() * .4), V(.01, .01, .01), C('#e8433a'));
    for (let k = 0; k < 4; k++) b.shape('cyl12', V(-.45 + k * .07, T, -.55), V(.025, .04, .025), C(['#fbf6ec', '#2f6fb5'][k % 2]));
    for (let k = 0; k < 5; k++) b.shape('box', V(-.45 + k * .02, T + .045, -.55), V(.016, .008, .02), C('#c8452a'));
    g.add(mesh(b)); return g;
  }

  // campos de sorgo: las espigas rojizas en surcos, la trilladora y los silos
  function sorgo(seed = 2703) {
    const g = tile(Array(6).fill('grass'), seed, NORTE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.7; z <= .35; z += .115) { const hw = halfW(z, .88) - .05; for (let x = -hw; x <= hw; x += .13) { b.shape('box', V(x, T, z), V(.006, .12, .006), C('#7a8a3a')); b.shape('box', V(x, T + .12, z), V(.025, .035, .025), C(['#a8452a', '#b8563a', '#984020'][Math.floor(r() * 3)]), { sway: .6 }); } }
    for (const x of [.25, .38]) { b.shape('cyl12', V(x, T, .55), V(.05, .24, .05), C('#c8ccd0')); b.shape('cone8', V(x, T + .24, .55), V(.055, .05, .055), C('#a8b0b8')); }
    b.shape('box', V(-.2, T + .03, .55), V(.18, .08, .1), C('#3a8a3a')); b.shape('box', V(-.25, T + .11, .55), V(.06, .04, .06), C('#cfe6ee'));
    g.add(mesh(b)); return g;
  }

  // rancho cinegético: el monte de mezquites con los venados cola blanca, el bebedero y la torre de observación
  function venados(seed = 2704) {
    const g = tile(Array(6).fill('grass'), seed, NORTE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 10; i++) { const x = (r() - .5) * 1.5, z = (r() - .5) * 1.3; if (!inHex(x, z, .86) || Math.hypot(x, z) < .3) continue; b.shape('trunk', V(x, T, z), V(.014, .06, .014), C('#5a4630')); b.shape('oct1', V(x, T + .08, z), V(.09, .035, .08), C('#8a9a5a'), { sway: .3 }); }
    b.shape('cyl12', V(0, T, 0), V(.12, .02, .1), C('#5fa8b8'));
    for (let i = 0; i < 4; i++) { const a = i * 1.6, x = Math.cos(a) * .18, z = Math.sin(a) * .15, rot = -a + Math.PI / 2; b.shape('box', V(x, T + .03, z), V(.025, .025, .06), C('#a87a4a'), { rot: E(0, rot, 0) }); for (let k = 0; k < 4; k++) b.shape('box', V(x + (k % 2 ? .01 : -.01), T, z + (k > 1 ? .02 : -.02)), V(.005, .035, .005), C('#8a5a3a')); b.shape('box', V(x + Math.sin(rot) * .035, T + .055, z + Math.cos(rot) * .035), V(.012, .02, .018), C('#a87a4a'), { rot: E(-.4, rot, 0) }); if (i % 2) for (const s of [-1, 1]) b.shape('box', V(x + Math.sin(rot) * .035 + s * .01, T + .075, z + Math.cos(rot) * .035), V(.003, .025, .003), C('#d8c8a8'), { rot: E(0, 0, s * .4) }); }
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(.5 + dx * .03, T, -.4 + dz * .03), V(.008, .2, .008), C('#8a6a4a')); b.shape('box', V(.5, T + .2, -.4), V(.08, .06, .08), C('#8a6a4a'));
    g.add(mesh(b)); return g;
  }

  // torta de la barda (Tampico): el puesto junto a la barda con las tortas gigantes y la fila de gente
  function tortaBarda(seed = 2705) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(0, T, -.4), V(1.2, .14, .04), C('#d8d0c0'));
    for (let k = 0; k < 6; k++) b.shape('box', V(-.5 + k * .2, T + .02, -.378), V(.15, .1, .004), C(['#e8433a', '#2f6fb5', '#f2c230', '#3a9a6a', '#e84a8a', '#f07a1a'][k]));
    b.shape('box', V(0, T, -.25), V(.36, .07, .12), C('#fbf6ec')); for (let k = 0; k < 4; k++) { b.shape('box', V(-.12 + k * .08, T + .07, -.25), V(.06, .015, .05), C('#e8c070')); b.shape('box', V(-.12 + k * .08, T + .085, -.25), V(.06, .015, .05), C('#5aaa3a')); b.shape('box', V(-.12 + k * .08, T + .1, -.25), V(.06, .015, .05), C('#e8c070')); }
    b.shape('cyl6', V(0, T, -.25), V(.004, .2, .004), C('#5a4632')); b.shape('cone8', V(0, T + .19, -.25), V(.2, .04, .2), C('#2fa3d9'));
    for (let i = 0; i < 8; i++) person(b, -.3 + i * .08, T, -.05 - (i % 2) * .03, PEOPLE[i % 8]);
    sembrar(b, r, 4, 'palma', (x, z) => z > .35);
    g.add(mesh(b)); return g;
  }

  // los balancines del petróleo: las bombas de balancín cabeceando en el campo, los tanques y la tubería
  function balancines(seed = 2706) {
    const g = tile(Array(6).fill('grass'), seed, NORTE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (const [x, z] of [[.35, -.3], [.4, .2]]) { b.shape('cyl12', V(x, T, z), V(.08, .16, .08), C('#c8ccd0')); b.shape('cyl12', V(x, T + .16, z), V(.085, .01, .085), C('#a8b0b8')); }
    b.shape('box', V(0, T + .01, .45), V(1.2, .012, .012), C('#5a5a5a'));
    sembrar(b, r, 6, 'maguey', (x, z) => x < .15 && z > .5);
    g.add(mesh(b));
    const pumps = [[-.35, -.25], [.0, .1], [-.3, .3]].map(([x, z]) => { const sb = new Builder(); sb.shape('box', V(x, T, z), V(.08, .02, .14), C('#5a5a5a')); for (const s of [-1, 1]) bar(sb, V(x + s * .03, T, z), V(x, T + .14, z), .012, '#3a3a3a'); g.add(mesh(sb)); const hb = new Builder(); hb.shape('box', V(0, 0, 0), V(.025, .025, .22), C('#e8b030')); hb.shape('box', V(0, -.03, .11), V(.04, .07, .02), C('#e8b030')); hb.shape('box', V(0, -.06, -.11), V(.04, .04, .04), C('#3a3a3a')); const m = mesh(hb); m.position.set(x, T + .15, z); g.add(m); return m; });
    g.userData.update = t => pumps.forEach((m, i) => { m.rotation.x = Math.sin(t * 1.5 + i) * .25; });
    return g;
  }

  // ================= PRO =================

  // Reserva El Cielo: el bosque de niebla en la sierra, con las nubes atoradas entre los árboles y las orquídeas
  function elCielo() {
    const g = tile(Array(6).fill('forest'), 2711, { forest: { top: '#4f8a44', side: '#3f6a36' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2711);
    for (let i = 0; i < 18; i++) { const x = (r() - .5) * 1.6, z = (r() - .5) * 1.4; if (!inHex(x, z, .86)) continue; i % 2 ? fir(b, x, T, z, .9, r) : (b.shape('trunk', V(x, T, z), V(.02, .16, .02), C('#5a4430')), b.shape('oct1', V(x, T + .2, z), V(.12, .07, .12), C('#3f7a52'), { sway: .3 })); for (let k = 0; k < 2; k++) b.shape('oct1', V(x + (r() - .5) * .04, T + .06 + r() * .08, z + .02), V(.012, .01, .008), C(['#e84a8a', '#f2c230', '#9b59b6'][k % 3])); }
    for (const [x, y, z] of [[-.4, .22, -.3], [.2, .26, -.4], [.4, .2, .2], [-.2, .18, .35], [.0, .3, .0]]) for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (k - 1) * .1, T + y + (k === 1 ? .02 : 0), z), V(.11, .04, .08), C('#f4f6f6'), { sway: .3 });
    b.shape('box', V(0, T - .002, .1), V(.08, .012, 1.2), C('#8a7a5a'), { rot: E(0, .4, 0) });
    tourists(b, r, 3, () => { const t = (r() - .5) * .8; return [Math.sin(.4) * t, .1 + Math.cos(.4) * t]; });
    g.add(mesh(b)); return g;
  }

  // Playa Miramar: la playa larga de Tampico con las palapas, las escolleras y el faro de la entrada del río
  function miramar() {
    const g = tile(COSTA, 2712, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2712);
    for (let i = 0; i < 6; i++) palapa(b, -.55 + i * .2, BY, -.3, .8);
    b.shape('box', V(.5, WY, .2), V(.08, .06, .6), C('#8a8478'), { rot: E(0, .4, 0) });
    faro(b, .62, .48, .22, { a: '#fbf6ec', c: '#c8352e' });
    for (let i = 0; i < 5; i++) foam(b, (r() - .5) * 1, WY + .004, .3 + r() * .3, .08, r());
    for (let i = 0; i < 4; i++) { cow(b, -.3 + i * .12, BY, -.1, Math.PI / 2, r, true); }
    tourists(b, r, 6, () => [(r() - .5) * 1.1, -.1]);
    g.add(mesh(b)); return g;
  }

  // Catedral de Tampico: la catedral blanca de dos torres con su reloj, frente a la Plaza de Armas
  function catedralTampico() {
    const g = tile(Array(6).fill('grass'), 2713, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2713);
    templo(b, 0, -.25, 1.6, 0, { col: '#fbfbf8', trim: '#e8e2d6', domeCol: '#e8e2d6', roof: '#c8c4bc', tall: 1.05 });
    b.shape('cyl12', V(0, T + .3, -.25 + .055), V(.035, .006, .035), C('#3a3a3a'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(0, T - .002, .3), V(.9, .012, .4), C('#ddd2bc'));
    for (let i = 0; i < 4; i++) palm(b, -.45 + i * .3, T, .45, 1, r, false);
    tourists(b, r, 8, () => [(r() - .5) * .8, .2 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Plaza de la Libertad (Tampico): el kiosko de hierro y los edificios de balcones de madera estilo Nueva Orleans
  function plazaLibertad() {
    const g = tile(Array(6).fill('grass'), 2714, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2714);
    for (const [x0, x1, z] of [[-.7, .7, -.5]]) { b.shape('box', V(0, T, z), V(x1 - x0, .26, .16), C('#f2e6cc')); for (let i = 0; i < 8; i++) { const x = x0 + .09 + i * .17; for (const y of [.02, .14]) b.shape('box', V(x, T + y, z + .081), V(.05, .09, .004), C('#5a6a7a')); } b.shape('box', V(0, T + .13, z + .12), V(x1 - x0, .01, .08), C('#3a5a4a')); for (let i = 0; i < 9; i++) b.shape('box', V(x0 + .01 + i * .17, T, z + .16), V(.008, .26, .008), C('#3a5a4a')); b.shape('box', V(0, T + .26, z + .12), V(x1 - x0, .01, .08), C('#3a5a4a')); }
    b.shape('cyl12', V(0, T, .15), V(.13, .04, .13), C('#e6dcc6'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('cyl6', V(Math.cos(a) * .1, T + .04, .15 + Math.sin(a) * .1), V(.006, .14, .006), C('#3a5a4a')); }
    b.shape('ico2', V(0, T + .18, .15), V(.13, .08, .13), C('#3a6a5a'));
    for (let i = 0; i < 6; i++) palm(b, Math.cos(i * 1.05) * .45, T, .15 + Math.sin(i * 1.05) * .35, .9, r, false);
    tourists(b, r, 8, () => [(r() - .5) * .8, .0 + r() * .4]);
    g.add(mesh(b)); return g;
  }

  // Puente Tampico: el puente atirantado alto sobre el río Pánuco, con los barcos pasando abajo
  function puenteTampico() {
    const g = tile(['grass', 'water', 'water', 'grass', 'water', 'water'], 2715, HUMEDO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2715);
    const Y = T + .3;
    b.shape('box', V(0, Y, 0), V(1.7, .025, .07), C('#d8d4cc'));
    for (const x of [-.3, .3]) { b.shape('box', V(x, WY - .05, 0), V(.05, .65, .05), C('#c8c4bc')); for (let k = 0; k < 6; k++) for (const s of [-1, 1]) bar(b, V(x, Y + .28 - k * .035, 0), V(x + s * (.05 + k * .05), Y + .025, 0), .004, '#f2f2f2'); }
    for (const x of [-.7, .7]) b.shape('box', V(x, T, 0), V(.05, Y - T, .05), C('#c8c4bc'));
    for (const [x, c] of [[-.4, '#c8352e'], [.2, '#fbf6ec']]) b.shape('box', V(x, Y + .025, .01), V(.08, .03, .04), C(c));
    boat(b, .1, WY, .35, Math.PI / 2, '#2f6fb5');
    g.add(mesh(b)); return g;
  }

  // Balcón de Montezuma: las plataformas circulares huastecas en la loma, entre el monte bajo
  function balconMontezuma() {
    const g = tile(Array(6).fill('grass'), 2716, { grass: { top: '#8aa05a', side: '#6e8444' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2716);
    for (const [x, z, rr] of [[-.25, -.15, .16], [.15, -.3, .12], [.3, .1, .14], [-.1, .25, .1], [-.45, .25, .09]]) { for (let k = 0; k < 3; k++) b.shape('cyl12', V(x, T + k * .03, z), V(rr - k * .025, .03, rr - k * .025), C(k % 2 ? '#a89a80' : '#b8aa90')); }
    b.shape('box', V(0, T - .002, 0), V(.08, .012, .7), C('#c8bca0'), { rot: E(0, .5, 0) });
    sembrar(b, r, 12, 'arbol', (x, z) => !inHex(x, z, .62));
    tourists(b, r, 4, () => [(r() - .5) * .4, (r() - .5) * .3]);
    g.add(mesh(b)); return g;
  }

  // Laguna Madre: la laguna hipersalina con flamencos y pelícanos, la barra de arena y los pescadores
  function lagunaMadre() {
    const g = tile(['water', 'water', 'water', 'beach', 'water', 'water'], 2717, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2717);
    for (let i = 0; i < 14; i++) { const x = (r() - .5) * 1, z = (r() - .5) * .8; b.shape('box', V(x, WY, z), V(.003, .04, .003), C('#e86a7a')); b.shape('ico1', V(x, WY + .045, z), V(.018, .014, .028), C(['#f48aa0', '#f07090'][i % 2])); }
    for (let i = 0; i < 5; i++) { const x = (r() - .5) * .8, z = (r() - .5) * .6; b.shape('ico1', V(x, WY + .02, z), V(.02, .016, .035), C('#fbfbf8')); b.shape('box', V(x, WY + .025, z + .03), V(.008, .008, .025), C('#f2a030')); }
    lancha(b, .3, WY + .006, .4, .5, '#2f6fb5');
    g.add(mesh(b)); return g;
  }

  // Playa Bagdad: la playa larga de Matamoros junto a la desembocadura del río Bravo, con sus palapas
  function bagdad() {
    const g = tile(['sea', 'sea', 'sea', 'beach', 'water', 'beach'], 2718, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2718);
    for (let i = 0; i < 5; i++) palapa(b, -.45 + i * .2, BY, -.1, .8);
    for (let i = 0; i < 6; i++) { b.shape('cyl6', V(-.4 + i * .15, BY, .05), V(.004, .09, .004), C('#5a4632')); b.shape('cone8', V(-.4 + i * .15, BY + .08, .05), V(.06, .02, .06), C(['#e8433a', '#2fa3d9', '#f2c230'][i % 3])); }
    for (let i = 0; i < 5; i++) foam(b, (r() - .5) * 1, WY + .004, .3 + r() * .3, .08, r());
    tourists(b, r, 6, () => [(r() - .5) * 1, -.05]);
    g.add(mesh(b)); return g;
  }

  // Ciudad Mier: las casas de sillar con pretil y canales de piedra, ventanas de madera, la parroquia de la Inmaculada y la plaza con su kiosco
  function mier(seed = 2719) {
    const g = tile(Array(6).fill('grass'), seed, NORTE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const SI = ['#d8c8a8', '#ccb894', '#e0d0b0', '#c8b08a'];
    // las calles de tierra en cruz
    b.shape('box', V(0, T - .003, .02), V(2 * halfW(.02, .9), .012, .12), C('#d0bc94')); b.shape('box', V(-.02, T - .003, 0), V(.12, .012, 1.5), C('#d0bc94'));
    // la parroquia de sillar con su torre de un lado
    templo(b, .32, -.4, .95, 0, { col: '#d8c4a0', trim: '#b8a07a', towers: 1, domeCol: '#c8b48e', roof: '#b8a07a' });
    // la plaza con árboles, bancas y el kiosco
    b.shape('box', V(.32, T - .001, .28), V(.38, .012, .32), C('#e2d6bc'));
    b.shape('cyl12', V(.32, T, .28), V(.08, .025, .08), C('#e6dcc6')); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; b.shape('cyl6', V(.32 + Math.cos(a) * .065, T + .025, .28 + Math.sin(a) * .065), V(.005, .08, .005), C('#fbf6ec')); } b.shape('cone8', V(.32, T + .105, .28), V(.09, .05, .09), C('#7a8a9a'));
    for (const [x, z] of [[.17, .15], [.47, .15], [.17, .41], [.47, .41]]) parkTree(b, x, z, .7, r);
    // las casas de sillar: muros gruesos, pretil arriba, canales que sacan el agua del techo, ventanas con postigos y puerta alta
    const casaSillar = (x, z, w, rot) => {
      const c = Math.cos(rot), s = Math.sin(rot), R = E(0, rot, 0), P = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c], h = .1 + r() * .03, col = SI[Math.floor(r() * 4)];
      b.shape('box', V(x, T, z), V(w, h, .13), C(col), { rot: R });
      b.shape('box', V(x, T + h, z), V(w + .006, .02, .136), C(C(col).multiplyScalar(.9)), { rot: R });
      for (let k = 0; k < 4; k++) { const [px, pz] = P(-w / 2 + .03 + k * (w - .06) / 3, .0); if (k % 3 === 0) continue; b.shape('box', V(px, T + h - .01, pz), V(.008, .008, .17), C('#a89070'), { rot: R }); }
      const [dx, dz] = P(-w * .2, .066); b.shape('box', V(dx, T, dz), V(.03, .07, .004), C('#6a4a2e'), { rot: R });
      for (const f of [.12, .32]) { const [wx, wz] = P(w * f, .066); b.shape('box', V(wx, T + .035, wz), V(.026, .04, .004), C('#3a4a5a'), { rot: R }); b.shape('box', V(wx, T + .035, wz), V(.04, .044, .002), C('#7a5a3a'), { rot: R }); }
    };
    for (const [x, z, w, rot] of [[-.3, -.1, .24, 0], [-.58, -.1, .2, 0], [-.3, .14, .24, Math.PI], [-.58, .14, .2, Math.PI], [-.3, -.4, .22, 0], [-.55, -.36, .18, 0], [.05, .45, .18, Math.PI], [-.3, .42, .22, Math.PI], [-.2, -.65, .2, 0], [.55, -.08, .16, 0]]) if (inHex(x, z, .84)) casaSillar(x, z, w, rot);
    // mezquites sueltos y la gente
    sembrar(b, r, 4, 'arbol', (x, z) => x > .55 && z > .1);
    tourists(b, r, 7, () => r() < .5 ? [.32 + (r() - .5) * .3, .28 + (r() - .5) * .2] : [(r() - .5) * 1, .02]);
    g.add(mesh(b)); return g;
  }

  // Tula: la parroquia de San Antonio de Padua, la plaza con su kiosco, los portales y los puestos de cueras tamaulipecas, y el cerro de Tammapul
  function tula(seed = 2720) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // la parroquia amarilla de cantera con su torre y el atrio
    templo(b, -.25, -.42, 1.05, 0, { col: '#f0d890', trim: '#d8b868', towers: 1, domeCol: '#e8c870', roof: '#c8553d' });
    b.shape('box', V(-.25, T - .002, -.18), V(.36, .012, .14), C('#e8dcc4'));
    // la plaza: jardín con kiosco verde, fuente y árboles
    b.shape('box', V(.0, T - .001, .2), V(.6, .012, .4), C('#88b060'));
    franja(b, -.3, .2, .3, .2, .05, '#e6dcc6', { h: .006, y: T + .004 }); franja(b, 0, .0, 0, .4, .05, '#e6dcc6', { h: .006, y: T + .004 });
    b.shape('cyl12', V(0, T, .2), V(.11, .03, .11), C('#e6dcc6')); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('cyl6', V(Math.cos(a) * .09, T + .03, .2 + Math.sin(a) * .09), V(.006, .09, .006), C('#fbf6ec')); } b.shape('cone8', V(0, T + .12, .2), V(.12, .06, .12), C('#3a8f6a')); b.shape('cyl6', V(0, T + .18, .2), V(.008, .03, .008), C('#3a8f6a'));
    for (const [x, z] of [[-.22, .06], [.22, .06], [-.22, .34], [.22, .34]]) parkTree(b, x, z, .75, r);
    // los portales con arcos a un lado de la plaza
    b.shape('box', V(.48, T, -.15), V(.18, .14, .42), C('#f2e6cc')); b.shape('box', V(.48, T + .14, -.15), V(.19, .014, .43), C('#e0d0b0'));
    for (let k = 0; k <= 5; k++) b.shape('box', V(.37, T, -.34 + k * .076), V(.018, .09, .018), C('#f6efe0'));
    b.shape('box', V(.37, T + .09, -.15), V(.03, .05, .42), C('#f6efe0')); b.shape('box', V(.42, T + .085, -.15), V(.08, .006, .4), C('#e0c8a0'));
    for (let k = 0; k < 5; k++) b.shape('box', V(.395, T + .04, -.3 + k * .076), V(.004, .05, .05), C(['#c8553d', '#f2c230', '#3a8f6a'][k % 3]));
    // los puestos de cueras: la chamarra de gamuza con sus flecos colgada en un tendedero
    for (let i = 0; i < 4; i++) {
      const x = -.5 + i * .14, z = .52; if (!inHex(x, z, .86)) continue;
      for (const s of [-1, 1]) b.shape('box', V(x + s * .055, T, z), V(.006, .14, .006), C('#6a4a2e'));
      b.shape('box', V(x, T + .135, z), V(.12, .006, .006), C('#6a4a2e'));
      b.shape('box', V(x, T + .07, z), V(.06, .06, .008), C(['#c89a6a', '#b88a5a', '#d8aa7a'][i % 3]));
      for (const s of [-1, 1]) b.shape('box', V(x + s * .04, T + .085, z), V(.02, .045, .006), C(['#c89a6a', '#b88a5a'][i % 2]), { rot: E(0, 0, s * .4) });
      for (let k = 0; k < 5; k++) b.shape('box', V(x - .025 + k * .012, T + .035, z), V(.004, .02, .004), C('#8a5a3a'));
      b.shape('box', V(x, T, z + .05), V(.1, .045, .05), C('#a0703f'));
    }
    // las casas de colores con su portal, y el cerro de Tammapul con la pirámide redonda al fondo
    casitas(b, r, -.75, .05, -.45, .45, { side: 1 });
    b.shape('ico2', V(.42, T - .06, -.6), V(.22, .12, .12), C('#8a9a5a'), { jitter: .1, rand: r });
    for (let k = 0; k < 3; k++) b.shape('cyl12', V(.42, T + .04 + k * .025, -.6), V(.08 - k * .02, .03, .08 - k * .02), C('#b8a888'));
    tourists(b, r, 8, () => r() < .6 ? [(r() - .5) * .5, .2 + (r() - .5) * .3] : [-.35 + r() * .45, .58]);
    g.add(mesh(b)); return g;
  }

  // Cañón del Novillo: el cañón de roca con el río y los puentes colgantes, cerca de Ciudad Victoria
  function novillo() {
    const g = tile(['grass', 'water', 'grass', 'grass', 'water', 'grass'], 2721, HUMEDO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2721);
    barranca(b, -1, .25, .3, ['#a89a88', '#988a78']); barranca(b, 1, .25, .3, ['#a89a88', '#988a78']);
    for (let i = 0; i <= 8; i++) { const t = i / 8, x = -.25 + t * .5; b.shape('box', V(x, T + .28 - Math.sin(t * Math.PI) * .05, .1), V(.05, .006, .06), C('#a0703f')); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = s * (.4 + r() * .3), z = (r() - .5) * 1.2; if (inHex(x, z, .86)) b.shape('oct1', V(x, T + .32, z), V(.08, .04, .08), C('#4f8a3a')); }
    person(b, 0, T + .23, .1, '#e8433a');
    g.add(mesh(b)); return g;
  }

  // Presa Vicente Guerrero: el embalse enorme con los pescadores de lobina y las cabañas
  function presaGuerrero() {
    const g = tile(['water', 'water', 'water', 'water', 'grass', 'grass'], 2722, NORTE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2722);
    for (let i = 0; i < 4; i++) { const x = -.45 + i * .3; b.shape('box', V(x, T, -.55), V(.14, .08, .1), C('#9a6e4a')); b.gable(x, T + .08, -.55, .16, .12, .06, C('#5a3a2a'), 0); }
    for (const [x, z] of [[.2, .2], [-.3, .35], [.4, -.1]]) { b.shape('box', V(x, WY, z), V(.04, .02, .14), C('#8a9098'), { rot: E(0, .6, 0) }); person(b, x, WY + .015, z, '#3a5a3a', true); bar(b, V(x, WY + .05, z), V(x + .1, WY + .1, z - .05), .003, '#5a4632'); }
    sembrar(b, r, 4, 'arbol', (x, z) => z < -.55);
    g.add(mesh(b)); return g;
  }

  // Rancho Nuevo: la playa donde llega a anidar la tortuga lora, el corral de nidos con sus estacas, el campamento y las crías corriendo al mar
  function ranchoNuevo(seed = 2723) {
    const g = tile(COSTA, seed, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed), K = terreno(COSTA, seed, T);
    // el corral de nidos: cerca de malla con postes, y adentro las estacas numeradas encima de cada nido
    const [cx, cz] = K.cerca(['beach'], ['sea'], .3, .5, { cx: -.2, cz: -.45 });
    const W = .4, D = .26;
    for (let k = 0; k <= 8; k++) for (const [x, z] of [[cx - W / 2 + k * W / 8, cz - D / 2], [cx - W / 2 + k * W / 8, cz + D / 2]]) b.shape('box', V(x, BY, z), V(.008, .06, .008), C('#8a6a4a'));
    for (let k = 1; k < 5; k++) for (const [x, z] of [[cx - W / 2, cz - D / 2 + k * D / 5], [cx + W / 2, cz - D / 2 + k * D / 5]]) b.shape('box', V(x, BY, z), V(.008, .06, .008), C('#8a6a4a'));
    for (const [x, z, w, d] of [[cx, cz - D / 2, W, .003], [cx, cz + D / 2, W, .003], [cx - W / 2, cz, .003, D], [cx + W / 2, cz, .003, D]]) b.shape('box', V(x, BY + .01, z), V(w, .045, d), C('#e8eef0'));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = cx - .14 + i * .095, z = cz - .07 + j * .07; b.shape('box', V(x, BY, z), V(.005, .035, .005), C('#f6efe0')); b.shape('box', V(x, BY + .03, z), V(.018, .012, .003), C(['#e8433a', '#f2c230', '#2fa3d9'][(i + j) % 3])); b.shape('cyl12', V(x, BY - .002, z), V(.018, .006, .018), C('#c8b890')); }
    // el campamento: la casita de los biólogos sobre pilotes, el tinaco y la cuatrimoto
    const [hx, hz] = K.cerca(['beach'], ['sea'], .45, .7, { cx: .4, cz: -.5 });
    for (const s of [-1, 1]) for (const f of [-1, 1]) b.shape('box', V(hx + s * .07, BY, hz + f * .05), V(.012, .05, .012), C('#6a4a2e'));
    b.shape('box', V(hx, BY + .05, hz), V(.18, .08, .13), C('#e8e2d4')); b.gable(hx, BY + .13, hz, .2, .15, .04, C('#3a8a6a'), 0);
    b.shape('box', V(hx, BY + .07, hz + .066), V(.03, .05, .004), C('#5a3a26'));
    b.shape('cyl12', V(hx + .14, BY, hz - .02), V(.03, .06, .03), C('#2a2a2a'));
    b.shape('box', V(hx - .15, BY + .015, hz + .08), V(.05, .025, .07), C('#3a7a4a'), { rot: E(0, .3, 0) });
    // las tortugas grandes llegando del mar, con su rastro en la arena
    for (const [x, z] of K.pts(['beach'], 4, r, { sep: .14, aparte: ['sea'], d: .03 }).filter(p => K.lejos(p[0], p[1], ['sea'], .03) && !K.lejos(p[0], p[1], ['sea'], .25))) {
      const a = Math.PI + (r() - .5) * .6; turtle(b, x, BY, z, a, 1.2);
      for (let k = 1; k < 5; k++) b.shape('box', V(x - Math.sin(a) * k * .04, BY + .001, z - Math.cos(a) * k * .04), V(.03, .002, .012), C('#c8b480'), { rot: E(0, a, 0) });
    }
    // las crías: una fila de tortuguitas que corren del corral al agua
    for (let i = 0; i < 14; i++) { const t = i / 13, x = cx + .1 + t * .2 + (r() - .5) * .08, z = cz + D / 2 + .03 + t * .45; if (!inHex(x, z, .86) || K.es(x, z, ['sea'])) continue; turtle(b, x, BY, z, (r() - .5) * .5, .35); }
    // los voluntarios con sus cubetas, y la espuma
    tourists(b, r, 4, () => { const p = K.pts(['beach'], 1, r)[0]; return p && Math.hypot(p[0] - cx, p[1] - cz) > .25 ? p : null; });
    for (let i = 0; i < 6; i++) foam(b, -.7 + i * .25, WY + .004, .05 + r() * .15, .1, r() * .4 - .2);
    g.add(mesh(b)); return g;
  }

  // Barra del Tordo: el río que llega al mar detrás de la barra de arena, las escolleras de piedra, las lanchas, las palapas de mariscos y el faro
  function barraTordo(seed = 2724) {
    const E6 = ['sea', 'sea', 'beach', 'water', 'water', 'beach'];
    const g = tile(E6, seed, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed), K = terreno(E6, seed, T);
    // las dos escolleras: hileras de piedras que salen al mar a los lados de la boca
    for (const x0 of [-.12, .1]) for (let k = 0; k < 9; k++) { const x = x0 + k * .005, z = -.04 + k * .06; if (!inHex(x, z, .88)) continue; b.shape('ico0', V(x, (K.es(x, z, ['sea', 'water']) ? WY : BY) - .02, z), V(.045, .04, .04), C(['#9a9488', '#8a8478', '#aaa498'][k % 3]), { rot: E(0, k, 0) }); }
    // el faro en la punta de la barra
    const [fx, fz] = K.cerca(['beach'], ['sea'], .05, .15, { cx: .35, cz: -.1 });
    b.shape('cyl12', V(fx, BY, fz), V(.06, .03, .06), C('#d8d0c0'));
    for (let i = 0; i < 4; i++) b.shape('tower8', V(fx, BY + .03 + i * .065, fz), V(.045 - i * .005, .065, .045 - i * .005), C(i % 2 ? '#2f6fb5' : '#fbf6ec'));
    b.shape('cyl12', V(fx, BY + .29, fz), V(.03, .035, .03), C('#fff1b8')); b.shape('cone8', V(fx, BY + .325, fz), V(.04, .035, .04), C('#2f6fb5'));
    // las lanchas: en el río amarradas y saliendo por la boca
    for (const [x, z] of K.pts(['water'], 4, r, { sep: .15, aparte: ['beach'], d: .05 })) boat(b, x, WY + .01, z, r() * 3, ['#e8433a', '#f2c230', '#2fa3d9', '#fbf6ec'][Math.floor(r() * 4)]);
    for (const [x, z] of K.pts(['sea'], 2, r, { sep: .3, aparte: ['beach'], d: .1 })) boat(b, x, WY + .01, z, .2, '#fbf6ec');
    // las palapas de mariscos en la orilla del río, con sus mesas
    for (const [x, z] of K.pts(['beach'], 4, r, { sep: .15, aparte: ['sea'], d: .12 }).filter(p => !K.lejos(p[0], p[1], ['water'], .15))) { palapa(b, x, BY, z, 1.1); b.shape('cyl6', V(x, BY, z), V(.03, .03, .03), C('#e8e2d4')); }
    // palmas y mangle en la orilla del río
    for (const [x, z] of K.pts(['beach'], 5, r, { sep: .12, aparte: ['sea'], d: .15 })) palm(b, x, BY, z, .85, r, true);
    for (const [x, z] of K.pts(['beach'], 6, r, { sep: .08 }).filter(p => !K.lejos(p[0], p[1], ['water'], .06) && K.lejos(p[0], p[1], ['sea'], .15))) b.shape('oct1', V(x, BY + .02, z), V(.05, .035, .05), C('#3f7a3a'), { sway: .2 });
    for (let i = 0; i < 5; i++) foam(b, -.1 + i * .18, WY + .004, .2 + r() * .4, .08, r());
    tourists(b, r, 5, () => { const p = K.pts(['beach'], 1, r)[0]; return p; });
    g.add(mesh(b)); return g;
  }

  // la Casamata de Matamoros: el fortín de ladrillo con su torreón, los cañones y el parque
  function casamata() {
    const g = tile(Array(6).fill('grass'), 2725, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2725);
    const L = '#b8643a', L2 = '#a8543a';
    b.shape('box', V(0, T, -.15), V(.5, .16, .3), C(L));
    for (let t = -.22; t < .23; t += .05) b.shape('box', V(t, T + .16, -.0), V(.025, .03, .025), C(L2));
    b.shape('cyl12', V(.25, T, -.15), V(.1, .26, .1), C(L)); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; b.shape('box', V(.25 + Math.cos(a) * .09, T + .26, -.15 + Math.sin(a) * .09), V(.025, .03, .025), C(L2)); }
    b.shape('box', V(0, T, .001), V(.08, .1, .006), C('#3a2a20'));
    for (const x of [-.25, .1]) { b.shape('cyl12', V(x, T + .03, .2), V(.014, .1, .014), C('#2a2a2a'), { rot: E(Math.PI / 2 - .2, 0, 0) }); for (const s of [-1, 1]) b.shape('cyl12', V(x + s * .02, T + .02, .18), V(.02, .006, .02), C('#6e5640'), { rot: E(0, 0, Math.PI / 2) }); }
    b.shape('cyl6', V(-.3, T, -.3), V(.004, .3, .004), C('#d0d0d0')); for (const [k, col] of [[0, '#2a8a4a'], [1, '#fbf6ec'], [2, '#c8352e']]) b.shape('box', V(-.27 + k * .05, T + .26, -.3), V(.05, .06, .004), C(col), { sway: .4 });
    sembrar(b, r, 8, 'arbol', (x, z) => Math.hypot(x, z + .15) > .45);
    tourists(b, r, 5, () => [(r() - .5) * .6, .3 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  return {
    cueras, jaiba, sorgo, venados, tortaBarda, balancines,
    elCielo, miramar, catedralTampico, plazaLibertad, puenteTampico, balconMontezuma, lagunaMadre, bagdad,
    mier, tula, novillo, presaGuerrero, ranchoNuevo, barraTordo, casamata,
  };
});
