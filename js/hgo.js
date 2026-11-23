// Hidalgo: medianos y pro. Se registra como «hgo».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, house, headframe, mineMouth } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

registrar('hgo', ctx => {
  const { tile, mesh, T } = ctx;
  const { parkTree, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, laguna, estatua, sembrar, barranca } = estadoKit(T);
  const wall = (b, x0, z0, x1, z1, h, col, t = .03) => { const L = Math.hypot(x1 - x0, z1 - z0); b.shape('box', V((x0 + x1) / 2, T, (z0 + z1) / 2), V(t, h, L), C(col), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); };
  // órgano: cactus columnar de varios brazos rectos
  const organo = (b, x, z, sc, r) => { for (let k = 0; k < 3; k++) b.shape('cyl6', V(x + (k - 1) * .02 * sc, T, z + (r() - .5) * .02), V(.014 * sc, (.18 + r() * .1) * sc, .014 * sc), C('#5f8f5a')); };
  const ROOFS = '#b8432e';

  // ================= MEDIANOS =================

  // pastería de Real del Monte: casa roja con letrero, el horno de los pastes y las charolas
  function pastes(seed = 601) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.1, T, -.4, .55, .2, .15, '#c8352e', { rot: 0, wins: 3, roof: '#6a6a72' });
    b.shape('box', V(-.1, T + .12, -.298), V(.3, .03, .004), C('#fbf6ec'));
    b.shape('box', V(.4, T, -.35), V(.16, .14, .16), C('#8a8478')); b.shape('cyl12', V(.43, T + .14, -.38), V(.025, .12, .025), C('#6a6a72')); smoke(b, .43, T + .28, -.38, r, 2);
    for (const [x, z] of [[-.3, .05], [.05, .05], [.35, .1]]) { b.shape('box', V(x, T, z), V(.2, .06, .12), C('#a0703f')); for (let k = 0; k < 6; k++) b.shape('oct1', V(x - .06 + (k % 3) * .06, T + .068, z - .025 + Math.floor(k / 3) * .05), V(.026, .012, .018), C('#e0a858'), { rot: E(0, .3, 0) }); }
    casitas(b, r, -.7, .45, .7, .5, { side: -1, cols: ['#c8352e', '#fbf4e6', '#f6d36b', '#7fb8e0'] });
    people(b, 5, r, i => [[-.3, .18], [.05, .2], [.35, .25], [.55, -.1], [-.55, -.05]][i]);
    g.add(mesh(b)); return g;
  }

  // bordadoras de tenangos: patio con los bordados de animales de colores colgados y las mujeres bordando
  function tenangos(seed = 602) {
    const g = tile(Array(6).fill('grass'), seed, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.25, T, -.42, .4, .18, .12, '#f2e6cc', { rot: 0, wins: 2 });
    const COLS = ['#e8433a', '#2f6fb5', '#f2c230', '#3a8f6a', '#e84a8a', '#9b59b6', '#f07a1a'];
    for (const z of [-.05, .3]) { for (const x of [-.55, .55]) b.shape('box', V(x, T, z), V(.012, .24, .012), C('#8a6a4a')); b.shape('box', V(0, T + .23, z), V(1.1, .004, .004), C('#d9c8a8')); for (let i = 0; i < 5; i++) { const x = -.4 + i * .2; b.shape('box', V(x, T + .08, z), V(.16, .15, .006), C('#fbf8f0'), { sway: .3 }); for (let k = 0; k < 5; k++) b.shape(k % 2 ? 'box' : 'oct1', V(x - .05 + r() * .1, T + .1 + r() * .1, z + .006), V(.025, .02, .004), C(COLS[Math.floor(r() * 7)]), { sway: .3 }); } }
    for (let i = 0; i < 3; i++) { person(b, -.3 + i * .25, T, .55, '#fbf6ec'); b.shape('box', V(-.3 + i * .25, T + .03, .52), V(.04, .004, .03), C(COLS[i])); }
    sembrar(b, r, 4, 'arbol', (x, z) => x > .3 && z < -.2);
    g.add(mesh(b)); return g;
  }

  // tlachiquero en el magueyal: el maguey abierto, el burro con los botes y el raspador sacando aguamiel
  function tlachiquero(seed = 603) {
    const g = tile(Array(6).fill('grass'), seed, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.7; z <= .7; z += .2) for (let x = -.85; x <= .85; x += .2) { const xx = x + (Math.round(z * 5) % 2 ? .1 : 0); if (inHex(xx, z, .86) && Math.hypot(xx, z) > .25) agave(b, xx, T, z, 1.5 + r() * .3, r); }
    agave(b, 0, T, 0, 1.8, r); b.shape('cyl12', V(0, T + .03, 0), V(.03, .01, .03), C('#e8dcb0'));
    person(b, .07, T, .03, '#fbf6ec', true); bar(b, V(.06, T + .05, .03), V(.01, T + .04, .01), .01, '#c8b070');
    // burro con sus botes
    b.shape('box', V(.18, T + .03, .15), V(.03, .03, .07), C('#8a7a6a')); b.shape('box', V(.18, T + .045, .19), V(.02, .025, .03), C('#8a7a6a'), { rot: E(-.4, 0, 0) });
    for (const s of [-1, 1]) b.shape('cyl12', V(.18 + s * .025, T + .035, .14), V(.014, .035, .014), C('#c8c8c0'));
    g.add(mesh(b)); return g;
  }

  // campos de cebada de Apan: franjas doradas, los silos y la troje
  function cebada(seed = 604) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#c9b46a', side: '#a8944e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.74; z <= .74; z += .1) { const hw = halfW(z, .9) - .04; if (Math.abs(z - .1) < .2) continue; b.shape('box', V(0, T, z), V(hw * 2, .035, .1), C(Math.round(z * 10) % 2 ? '#e2c86a' : '#cfae50'), { sway: .15 }); }
    for (const x of [.2, .32]) { b.shape('cyl12', V(x, T, .1), V(.05, .26, .05), C('#c8ccd0')); b.shape('cone8', V(x, T + .26, .1), V(.055, .05, .055), C('#a8b0b8')); }
    b.shape('box', V(-.15, T, .1), V(.26, .12, .14), C('#c9a27a')); b.gable(-.15, T + .12, .1, .28, .16, .07, C(ROOFS), 0);
    b.shape('box', V(.5, T + .03, .1), V(.12, .06, .07), C('#c8352e')); b.shape('box', V(.47, T + .07, .1), V(.05, .04, .06), C('#cfe6ee'));
    g.add(mesh(b)); return g;
  }

  // Valle del Mezquital: casa de adobe con cerca de órganos, mezquites, nopales y chivos
  function mezquital(seed = 605) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#c9b48a', side: '#a8946e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.1, T, -.2, .3, .18, .11, '#c4a07a', { rot: 0, wins: 1, flat: true });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = -.1 + Math.cos(a) * .4, z = -.1 + Math.sin(a) * .35; if (i !== 3) organo(b, x, z, 1, r); }
    for (const [x, z] of [[.55, .3], [-.55, .45], [.5, -.45]]) if (inHex(x, z, .9)) { b.shape('trunk', V(x, T, z), V(.016, .08, .016), C('#5a4630')); b.shape('oct1', V(x, T + .1, z), V(.1, .04, .09), C('#8a9a5a'), { sway: .4 }); }
    for (let i = 0; i < 5; i++) { const x = .1 + r() * .4, z = .35 + r() * .3; if (!inHex(x, z, .84)) continue; b.shape('box', V(x, T + .015, z), V(.025, .025, .045), C(['#f4efe4', '#5a4a3a', '#c8a07a'][i % 3])); }
    person(b, .2, T, .45, '#c8352e', true);
    g.add(mesh(b)); return g;
  }

  // tarima de huapango (Huasteca): la tarima de madera con parejas zapateando y el trío huasteco
  function huapango(seed = 606) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#7fb05a', side: '#5f8f44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(0, T, 0), V(.5, .04, .36), C('#a0703f'));
    for (let k = 0; k < 6; k++) b.shape('box', V(-.21 + k * .085, T + .041, 0), V(.006, .002, .36), C('#7a5a3a'));
    for (let i = 0; i < 3; i++) { person(b, -.35 - .05, T, -.25 + i * .13, '#fbf6ec', true); b.shape('box', V(-.38, T + .03, -.25 + i * .13 + .02), V(.02, .04, .012), C('#8a5a2a')); }
    for (const [x, z] of [[.55, .2], [-.6, .35], [.5, -.45], [-.45, -.5]]) if (inHex(x, z, .9)) { b.shape('trunk', V(x, T, z), V(.02, .12, .02), C('#6e5640')); b.shape('oct1', V(x, T + .16, z), V(.11, .07, .1), C('#3f8a3e'), { sway: .3 }); }
    for (let i = 0; i < 6; i++) { const x = (r() - .5) * 1.2, z = .3 + r() * .3; if (inHex(x, z, .84)) person(b, x, T, z, PEOPLE[i % 8], i % 2 === 0); }
    g.add(mesh(b));
    // parejas que zapatean (brincan)
    const ds = [];
    for (let i = 0; i < 4; i++) { const db = new Builder(); db.shape('cone8', V(0, 0, 0), V(.022, .05, .022), C(i % 2 ? '#fbf6ec' : ['#e8433a', '#2f6fb5'][i >> 1])); db.shape('oct1', V(0, .06, 0), V(.012, .012, .012), C('#c68a5a')); if (i % 2) db.shape('cyl6', V(0, .068, 0), V(.022, .004, .022), C('#e2c87a')); const m = mesh(db); m.position.set(-.12 + i * .08, T + .04, (i % 2 ? .06 : -.06)); g.add(m); ds.push(m); }
    g.userData.update = t => ds.forEach((m, i) => { m.position.y = T + .04 + Math.abs(Math.sin(t * 9 + i)) * .008; });
    return g;
  }

  // ================= PRO =================

  // Grutas de Tolantongo: el río turquesa en la barranca y las pozas termales escalonadas en la pared
  function tolantongo() {
    const g = tile(Array(6).fill('grass'), 611, { grass: { top: '#9a8a6a', side: '#7a6a50' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(611);
    // pared de la barranca y el río abajo
    b.shape('box', V(-.35, T, -.1), V(.45, .55, 1.3), C('#a89070'));
    for (let i = 0; i < 4; i++) b.shape('box', V(-.35, T + .12 + i * .1, -.1), V(.46, .02, 1.3), C('#988060'));
    b.shape('box', V(.1, T - .002, 0), V(.22, .014, 1.6), C('#3fc8d0'), { rot: E(0, .05, 0) });
    // pozas escalonadas pegadas a la pared, como terrazas
    for (let i = 0; i < 5; i++) { const y = T + i * .07, z = -.4 + i * .18; b.shape('cyl12', V(-.08, y, z), V(.1, .05, .08), C('#e6dcc6')); b.shape('cyl12', V(-.08, y + .005, z), V(.085, .05, .066), C('#5fd0d8')); b.shape('oct1', V(-.08, y + .06, z), V(.012, .012, .012), C('#c68a5a')); }
    cascada(b, r, -.13, .45, .14, T + .4, { rot: Math.PI / 2, pool: false });
    // la gruta: boca oscura con vapor
    b.shape('ico1', V(-.13, T + .08, -.62), V(.08, .08, .05), C('#2a2420'));
    smoke(b, -.08, T + .14, -.6, r, 2);
    for (let i = 0; i < 6; i++) { const z = (r() - .5) * 1.2, x = .35 + r() * .3; if (inHex(x, z, .86)) { b.shape('trunk', V(x, T, z), V(.016, .08, .016), C('#5a4630')); b.shape('oct1', V(x, T + .1, z), V(.08, .05, .07), C('#6f8f4a'), { sway: .3 }); } }
    tourists(b, r, 5, () => [.1 + (r() - .5) * .12, (r() - .5) * 1.1]);
    g.add(mesh(b)); return g;
  }

  // Prismas Basálticos: columnas hexagonales de roca con la cascada que cae entre ellas
  function prismas() {
    const g = tile(Array(6).fill('grass'), 612, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(612);
    const RC = ['#5a5a58', '#4a4a4a', '#6a6a66', '#555552'];
    for (let i = 0; i < 46; i++) { const a = r() * Math.PI, d = .3 + r() * .3, x = Math.cos(a + Math.PI) * d, z = -.15 - Math.sin(a) * d * .9; if (!inHex(x, z, .86)) continue; const h = .25 + r() * .3; b.shape('cyl6', V(x, T, z), V(.045, h, .045), C(RC[Math.floor(r() * 4)])); b.shape('cyl6', V(x, T + h, z), V(.046, .006, .046), C('#7a7a74')); }
    cascada(b, r, 0, -.2, .16, T + .42, { pool: true });
    b.shape('box', V(0, T - .002, .3), V(.12, .012, .5), C('#5fb3c8'));
    b.shape('box', V(.35, T + .1, .3), V(.4, .012, .05), C('#a0703f'), { rot: E(0, -.4, 0) });
    sembrar(b, r, 8, 'arbol', (x, z) => z > .25 && Math.abs(x) > .12);
    tourists(b, r, 5, () => [.2 + r() * .3, .2 + r() * .25]);
    g.add(mesh(b)); return g;
  }

  // Reloj Monumental de Pachuca: la torre de cantera con sus cuatro carátulas, en la Plaza de la Independencia
  function reloj() {
    const g = tile(Array(6).fill('grass'), 613, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(613);
    const ST = '#efe6d4', ST2 = '#d8ccb2';
    b.shape('box', V(0, T, 0), V(.3, .04, .3), C(ST2));
    b.shape('box', V(0, T + .04, 0), V(.18, .3, .18), C(ST));
    for (const s of [-1, 1]) for (const t of [-1, 1]) b.shape('cyl12', V(s * .09, T + .04, t * .09), V(.018, .42, .018), C('#fbf8f0'));
    b.shape('box', V(0, T + .34, 0), V(.2, .14, .2), C(ST));
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; b.shape('cyl12', V(Math.sin(a) * .101, T + .41, Math.cos(a) * .101), V(.055, .006, .055), C('#fbf6ec'), { rot: E(Math.PI / 2, a, 0) }); b.shape('box', V(Math.sin(a) * .106, T + .41, Math.cos(a) * .106), V(.006, .04, .004), C('#2a2a2a'), { rot: E(0, a, .7) }); }
    b.shape('box', V(0, T + .48, 0), V(.16, .1, .16), C(ST2));
    b.shape('ico1', V(0, T + .6, 0), V(.07, .07, .07), C('#5a7a8a'));
    for (const s of [-1, 1]) for (const t of [-1, 1]) b.shape('box', V(s * .1, T + .48, t * .1), V(.03, .09, .03), C('#d8d0c0'));
    casitas(b, r, -.75, -.55, .75, -.55, { side: 1, cols: ['#c8352e', '#fbf4e6', '#f6d36b', '#7fb8e0', '#e8b4a0'] });
    sembrar(b, r, 6, 'arbol', (x, z) => Math.hypot(x, z) > .35 && z > -.35);
    tourists(b, r, 10, () => { const a = r() * Math.PI * 2; return [Math.cos(a) * (.25 + r() * .3), Math.sin(a) * (.25 + r() * .3)]; });
    g.add(mesh(b)); return g;
  }

  // Real del Monte: las calles empinadas de casas con techo rojo de lámina, la parroquia y la mina
  function realMonte() {
    const g = tile(Array(6).fill('grass'), 614, { grass: { top: '#7fa862', side: '#5f8a4a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(614);
    b.shape('ico2', V(-.2, T - .1, -.35), V(.8, .32, .5), C('#6f9a55'));
    for (let i = 0; i < 18; i++) { const x = -.75 + (i % 6) * .25 + (r() - .5) * .05, z = -.55 + Math.floor(i / 6) * .28; if (!inHex(x, z, .86)) continue; const lift = Math.max(0, .22 - (z + .55) * .3) * Math.max(0, 1 - Math.abs(x + .2) * .9); b.shape('box', V(x, T + lift - .05, z), V(.13, .05, .11), C('#8a8478')); b.shape('box', V(x, T + lift, z), V(.12, .09, .1), C(['#fbf4e6', '#f6d36b', '#e8b4a0', '#7fb8e0'][i % 4])); b.gable(x, T + lift + .09, z, .14, .12, .05, C(ROOFS), 0); }
    templo(b, .35, .3, .75, 0, { col: '#efe4cc', towers: 1, domeCol: '#c8553d' });
    headframe(b, .55, T, -.25, 1, -.4);
    sembrar(b, r, 8, 'pino', (x, z) => z < -.45 || x < -.6);
    tourists(b, r, 5, () => [(r() - .5) * .6, .4 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Panteón Inglés: las tumbas de los mineros de Cornualles entre los oyameles, con la neblina
  function panteonIngles() {
    const g = tile(Array(6).fill('forest'), 615, { forest: { top: '#6f8f5a', side: '#5a7a48' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(615);
    for (let i = 0; i < 26; i++) { const x = (r() - .5) * 1.1, z = (r() - .5) * .9; if (!inHex(x, z, .7)) continue; const rot = (r() - .5) * .4; if (i % 3 === 0) { b.shape('box', V(x, T, z), V(.012, .08, .012), C('#b8b4ac'), { rot: E(0, rot, 0) }); b.shape('box', V(x, T + .055, z), V(.045, .012, .012), C('#b8b4ac'), { rot: E(0, rot, 0) }); } else { b.shape('box', V(x, T, z), V(.04, .06, .015), C('#a8a49c'), { rot: E(r() * .2, rot, 0) }); b.shape('box', V(x, T - .004, z + .04), V(.04, .012, .07), C('#7a8a5a'), { rot: E(0, rot, 0) }); } }
    b.shape('box', V(0, T, -.55), V(.12, .14, .1), C('#8a8478')); b.gable(0, T + .14, -.55, .14, .12, .06, C('#5a5a5a'), 0);
    sembrar(b, r, 18, 'pino', (x, z) => !inHex(x, z, .72));
    for (const [x, y, z] of [[-.4, .18, .1], [.3, .2, -.2], [0, .16, .4]]) for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (k - 1) * .09, T + y, z), V(.1, .03, .07), C('#f2f4f4'), { sway: .3 });
    g.add(mesh(b)); return g;
  }

  // Atlantes de Tula: los cuatro guerreros gigantes de piedra arriba de la pirámide de Tlahuizcalpantecuhtli
  function atlantes() {
    const g = tile(Array(6).fill('grass'), 616, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(616);
    const top = stepPyramid(b, 0, -.1, .62, 4, .055, '#a8906a', { shrink: .86, temple: false });
    const ST = '#8a8070';
    for (let i = 0; i < 4; i++) { const x = -.18 + i * .12, z = -.05; b.shape('box', V(x, top, z), V(.07, .28, .06), C(ST)); b.shape('box', V(x, top + .28, z), V(.065, .06, .06), C('#7a7062')); b.shape('box', V(x, top + .34, z), V(.075, .05, .065), C('#6a6258')); for (let k = 0; k < 3; k++) b.shape('box', V(x, top + .04 + k * .05, z + .024), V(.05, .01, .004), C('#6a6258')); b.shape('box', V(x, top + .1, z + .026), V(.02, .02, .006), C('#9a8a70')); }
    for (let i = 0; i < 4; i++) b.shape('cyl6', V(-.15 + i * .1, top, -.2), V(.02, .2, .02), C('#9a8e7e'));
    // el vestíbulo de columnas al frente y el Coatepantli
    for (let i = 0; i < 8; i++) b.shape('box', V(-.35 + i * .1, T, .35), V(.035, .12, .035), C('#9a8e7e'));
    b.shape('box', V(0, T, .35), V(.85, .02, .2), C('#c4ae88'));
    tourists(b, r, 8, () => [(r() - .5) * .9, .5 + r() * .2]);
    sembrar(b, r, 6, 'maguey', (x, z) => Math.abs(x) > .5 && z < .2);
    g.add(mesh(b)); return g;
  }

  // Parque El Chico: las peñas gigantes (las Monjas) entre el bosque, con escaladores
  function elChico() {
    const g = tile(Array(6).fill('forest'), 617, { forest: { top: '#6f9a55', side: '#5a8044' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(617);
    const RC = ['#a8a098', '#9a928a', '#b8b0a8'];
    for (const [x, z, h] of [[-.25, -.2, .55], [-.05, -.3, .65], [.15, -.22, .5], [.35, -.35, .42], [-.45, -.05, .4]]) { b.shape('ico1', V(x, T - .02, z), V(.09, h, .08), C(RC[Math.floor(r() * 3)]), { jitter: .12, rand: r }); b.shape('ico1', V(x + .02, T + h * .7, z), V(.06, h * .25, .055), C(RC[Math.floor(r() * 3)]), { jitter: .15, rand: r }); }
    for (const [x, z, y] of [[-.14, -.22, .3], [.06, -.15, .22]]) { bar(b, V(x, T + .6, z), V(x, T, z), .003, '#f2c230'); person(b, x + .015, T + y, z, '#e8433a'); }
    sembrar(b, r, 22, 'pino', (x, z) => z > -.05 || Math.abs(x) > .55);
    g.add(mesh(b)); return g;
  }

  // Cristo Rey de Pachuca: la estatua blanca con los brazos abiertos en lo alto del cerro
  function cristoRey() {
    const g = tile(Array(6).fill('grass'), 618, { grass: { top: '#a8a06a', side: '#86804e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(618);
    b.shape('ico2', V(0, T - .12, -.1), V(.7, .42, .55), C('#9a9060'));
    const y = T + .28, W = '#f4f2ec';
    b.shape('box', V(0, y, -.1), V(.16, .1, .16), C('#d8d0c0'));
    b.shape('cone8', V(0, y + .1, -.1), V(.08, .42, .065), C(W));
    b.shape('box', V(0, y + .4, -.1), V(.5, .045, .045), C(W));
    b.shape('oct1', V(0, y + .5, -.1), V(.04, .045, .04), C(W));
    // la ciudad abajo, con techos de colores
    for (let i = 0; i < 14; i++) { const x = (r() - .5) * 1.6, z = .3 + r() * .5; if (inHex(x, z, .86)) house(b, x, T, z, .1, .09, .07, ['#fbf4e6', '#f6d36b', '#e98a5b', '#7fb8e0', '#c8352e'][i % 5], 0, r); }
    for (let i = 0; i < 8; i++) b.shape('box', V(.05 + i * .02, T + .02 + i * .033, .35 - i * .05), V(.05, .02, .04), C('#d8ccb2'));
    tourists(b, r, 4, () => [(r() - .5) * .2, .0 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Ex convento de Actopan: la capilla abierta de bóveda gigante, la torre mudéjar y el claustro
  function actopan() {
    const g = tile(Array(6).fill('grass'), 619, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(619);
    const W = '#d8ccb2', W2 = '#c4b49a';
    b.shape('box', V(-.1, T, -.4), V(.24, .24, .4), C(W));
    b.shape('box', V(-.1, T, -.195), V(.26, .28, .02), C(W2)); b.shape('box', V(-.1, T, -.183), V(.06, .1, .006), C('#4a3a2e'));
    // torre cuadrada con almenas
    b.shape('box', V(.12, T, -.25), V(.12, .4, .12), C(W)); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; b.shape('box', V(.12 + Math.sin(a) * .061, T + .3, -.25 + Math.cos(a) * .061), V(Math.cos(a) ? .04 : .004, .06, Math.cos(a) ? .004 : .04), C('#3a2a1e')); }
    for (let k = 0; k < 4; k++) b.shape('box', V(.08 + (k % 2) * .08, T + .4, -.29 + Math.floor(k / 2) * .08), V(.025, .03, .025), C(W2));
    // la capilla abierta: un arco gigante con la bóveda pintada adentro
    arcos(b, -.6, -.3, .1, 1, .3, W, { depth: .2 });
    b.shape('box', V(-.45, T, -.02), V(.24, .2, .02), C('#c8a070'));
    for (let k = 0; k < 6; k++) b.shape('box', V(-.55 + (k % 3) * .1, T + .04 + Math.floor(k / 3) * .08, -.008), V(.06, .05, .004), C(['#c8352e', '#2f6fb5', '#2a2a2a'][k % 3]));
    // claustro
    b.shape('box', V(.4, T, .1), V(.3, .14, .3), C(W)); b.shape('box', V(.4, T + .14, .1), V(.12, .004, .12), C('#7fae5a'));
    tourists(b, r, 6, () => [-.2 + (r() - .5) * .6, .3 + r() * .3]);
    sembrar(b, r, 6, 'maguey', (x, z) => z > .5 || x > .6);
    g.add(mesh(b)); return g;
  }

  // Mina de Acosta: el castillete, las vías con vagonetas y la casa de máquinas
  function minaAcosta() {
    const g = tile(Array(6).fill('grass'), 620, { grass: { top: '#8a8a70', side: '#6e6e58' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(620);
    headframe(b, -.1, T, -.15, 2, 0);
    mineMouth(b, .35, T, -.4, 1.6, -.3);
    b.shape('box', V(-.45, T, -.35), V(.3, .18, .2), C('#a85a3a')); b.gable(-.45, T + .18, -.35, .32, .22, .07, C('#6a6a72'), 0);
    b.shape('cyl12', V(-.62, T, -.45), V(.03, .38, .03), C('#a85a3a'));
    for (const s of [-1, 1]) b.shape('box', V(.1 + s * .02, T + .004, .2), V(.005, .006, 1.2), C('#6a6a6a'), { rot: E(0, .6, 0) });
    for (let k = 0; k < 3; k++) { const t = -.3 + k * .3, x = .1 + Math.sin(.6) * t, z = .2 + Math.cos(.6) * t; b.shape('box', V(x, T + .02, z), V(.06, .045, .08), C('#5a5a62'), { rot: E(0, .6, 0) }); b.shape('box', V(x, T + .06, z), V(.05, .01, .07), C('#4a4a4a'), { rot: E(0, .6, 0) }); }
    sembrar(b, r, 6, 'pino', (x, z) => z > .45 || x < -.6);
    tourists(b, r, 5, () => [-.1 + (r() - .5) * .4, .05 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Barranca de Metztitlán: la laguna verde en el fondo de la barranca, con el convento y los cactus
  function metztitlan() {
    const g = tile(['grass', 'water', 'water', 'grass', 'grass', 'grass'], 621, { grass: { top: '#a8a070', side: '#86804e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(621);
    for (let i = 0; i < 6; i++) { const x = -.7 + i * .28; b.shape('box', V(x, T, -.55), V(.3, .35 + r() * .15, .25), C(['#b8a080', '#a89070'][i % 2]), { rot: E(0, (r() - .5) * .2, 0) }); }
    templo(b, .35, -.05, .85, Math.PI / 6, { col: '#e6dcc4', towers: 1, dome: false });
    for (let i = 0; i < 12; i++) { const x = (r() - .5) * 1.4, z = -.3 + r() * .4; if (inHex(x, z, .84) && Math.hypot(x - .35, z + .05) > .25) organo(b, x, z, 1.2, r); }
    tourists(b, r, 3, () => [.35 + (r() - .5) * .2, .2]);
    g.add(mesh(b)); return g;
  }

  // Grutas de Xoxafi: la cueva abierta para ver sus estalactitas, con la vereda y los visitantes con casco
  function xoxafi() {
    const g = tile(Array(6).fill('grass'), 622, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(622);
    // el cerro cortado: bóveda de roca alrededor de una cámara
    for (let i = 0; i < 10; i++) { const a = Math.PI * (.05 + i / 9 * .9), x = Math.cos(a) * .5, z = -Math.sin(a) * .45; b.shape('ico1', V(x, T - .02, z), V(.17, .4, .15), C(['#8a7a6a', '#9a8a78'][i % 2]), { jitter: .1, rand: r }); }
    b.shape('box', V(0, T - .002, -.15), V(.7, .012, .5), C('#5a4a3e'));
    for (let i = 0; i < 14; i++) { const x = (r() - .5) * .6, z = -.35 + r() * .35; b.shape('cone4', V(x, T, z), V(.02, .05 + r() * .08, .02), C('#c8b898')); }
    for (let i = 0; i < 6; i++) { const x = (r() - .5) * .5, z = -.4 + r() * .2; b.shape('cone4', V(x, T + .32, z), V(.02, .1, .02), C('#c8b898'), { rot: E(Math.PI, 0, 0) }); }
    b.shape('cyl12', V(.1, T, -.2), V(.08, .01, .06), C('#4fb3c8'));
    for (let i = 0; i < 4; i++) { const x = -.2 + i * .12; person(b, x, T, .05, PEOPLE[i]); b.shape('ico1', V(x, T + .06, .05), V(.014, .01, .014), C('#f2c230')); }
    sembrar(b, r, 8, 'maguey', (x, z) => z > .25);
    g.add(mesh(b)); return g;
  }

  // Géiser de Tecozautla: el cono de travertino blanco y naranja de donde sale el chorro hirviendo con su vapor, las albercas termales escalonadas con tobogán, las palapas y las cabañas
  function geiser(seed = 623) {
    const g = tile(Array(6).fill('grass'), seed, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const gx = -.05, gz = -.3;
    // el cono del géiser: capas de travertino con los minerales naranjas escurriendo, y la barda
    for (let k = 0; k < 4; k++) b.shape('cyl12', V(gx, T + k * .03, gz), V(.2 - k * .04, .03, .18 - k * .035), C(['#e8dcc0', '#e8a860', '#f2ead8', '#d89850'][k]), { jitter: .05, rand: r });
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28; b.shape('box', V(gx + Math.cos(a) * .13, T + .03, gz + Math.sin(a) * .12), V(.02, .05, .05), C('#c8783a'), { rot: E(0, -a, .4) }); }
    b.shape('cyl12', V(gx, T + .12, gz), V(.035, .01, .035), C('#8a5a3a'));
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; b.shape('box', V(gx + Math.cos(a) * .26, T, gz + Math.sin(a) * .24), V(.004, .05, .004), C('#5a5a5a')); }
    // las albercas termales escalonadas con su agua azul y el tobogán
    for (const [x, z, w, d, y] of [[-.35, .25, .3, .2, T], [.25, .3, .32, .2, T], [.3, -.05, .22, .14, T + .04]]) { if (y > T) b.shape('box', V(x, T, z), V(w + .04, y - T, d + .04), C('#d8d4cc')); b.shape('box', V(x, y - .004, z), V(w + .04, .026, d + .04), C('#e6f2f2')); b.shape('box', V(x, y - .002, z), V(w, .026, d), C('#5fd0d8')); for (let k = 0; k < 4; k++) b.shape('oct1', V(x + (r() - .5) * w, y + .025, z + (r() - .5) * d), V(.012, .012, .012), C('#c68a5a')); }
    for (let k = 0; k < 8; k++) { const t = k / 7; b.shape('box', V(.42 - t * .2, T + .2 - t * .17, -.2 + t * .45), V(.04, .012, .06), C('#f2c230'), { rot: E(.7, -.4, 0) }); }
    for (const s of [-1, 1]) b.shape('box', V(.42 + s * .02, T, -.2), V(.008, .2, .008), C('#8a8a8a'));
    // las palapas y las cabañas en la orilla
    for (const [x, z] of [[-.55, -.1], [-.6, .45], [.0, .55]]) if (inHex(x, z, .86)) { for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(x + dx * .04, T, z + dz * .04), V(.006, .08, .006), C('#8a6c4a')); b.shape('cone6', V(x, T + .075, z), V(.09, .06, .09), C('#d9b36a')); }
    for (const [x, z] of [[.55, -.45], [.25, -.6]]) if (inHex(x, z, .86)) { b.shape('box', V(x, T, z), V(.14, .08, .1), C('#9a6e4a')); b.gable(x, T + .08, z, .16, .12, .05, C('#c8553d'), 0); }
    for (const [x, z] of [[-.6, -.35], [.62, .1]]) if (inHex(x, z, .9)) parkTree(b, x, z, 1, r);
    tourists(b, r, 6, () => { const a = r() * 6.28; return [gx + Math.cos(a) * .32, gz + Math.sin(a) * .28]; });
    g.add(mesh(b));
    // el chorro y el vapor que suben y bajan
    const jb = new Builder(); jb.shape('cyl6', V(0, 0, 0), V(.025, 1, .025), C('#e8f6fa')); for (let k = 0; k < 4; k++) jb.shape('oct1', V((k - 1.5) * .03, 1 + k * .05, 0), V(.06 + k * .015, .04, .06), C('#f6f8f8'));
    const jet = mesh(jb); jet.position.set(gx, T + .12, gz); g.add(jet);
    const vb = new Builder(); for (let k = 0; k < 5; k++) vb.shape('oct1', V((r() - .5) * .2, .05 + k * .06, (r() - .5) * .15), V(.06, .035, .05), C('#f4f6f6'), { sway: .8 });
    const vap = mesh(vb); vap.position.set(gx, T + .08, gz); g.add(vap);
    g.userData.update = t => { const h = .2 + Math.max(0, Math.sin(t * .8)) * .35; jet.scale.set(1, h, 1); vap.position.y = T + .08 + (t * .03) % .1; };
    return g;
  }

  // Presa Zimapán: la cortina de concreto curva entre las paredes del cañón, con el embalse verde
  function zimapan() {
    const g = tile(['water', 'water', 'water', 'grass', 'grass', 'grass'], 624, { grass: { top: '#a89a70', side: '#86784e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(624);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.shape('box', V(s * (.55 + i * .03), T, -.2 - i * .12), V(.3, .45 - i * .05, .2), C(['#a89070', '#988060'][i % 2]), { rot: E(0, s * .3, 0) });
    for (let i = 0; i < 10; i++) { const a = -.6 + i * .13, x = Math.sin(a) * .5, z = -.15 + Math.cos(a) * .12 - .1; b.shape('box', V(x, T * .35, z), V(.07, .42, .06), C('#d8d4cc'), { rot: E(0, a, 0) }); }
    b.shape('box', V(0, T * .35 + .42, -.25), V(.95, .02, .06), C('#c8c4bc'));
    b.shape('box', V(0, T - .002, -.6), V(.16, .012, .3), C('#5fb3c8'));
    tourists(b, r, 3, () => [(r() - .5) * .6, -.25]);
    g.add(mesh(b)); return g;
  }

  // Peña del Aire (Huasca): la aguja de roca al borde de la barranca, con la tirolesa que la cruza
  function penaAire() {
    const g = tile(Array(6).fill('grass'), 625, { grass: { top: '#7fa862', side: '#5f8a4a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(625);
    // barranca: dos orillas altas y el fondo con el arroyo
    for (const s of [-1, 1]) barranca(b, s, .28, .3, ['#9a8a70', '#8a7a62', '#a8987e']);
    b.shape('box', V(0, T - .002, 0), V(.12, .012, 1.5), C('#5fb3c8'));
    // la peña: aguja alta separada de la orilla
    b.shape('ico1', V(-.12, T - .02, -.1), V(.1, .62, .09), C('#a8a098'), { jitter: .12, rand: r });
    b.shape('ico1', V(-.1, T + .45, -.1), V(.07, .2, .065), C('#b8b0a8'), { jitter: .14, rand: r });
    b.shape('oct1', V(-.11, T + .64, -.1), V(.06, .03, .05), C('#5f8f4a'));
    // la tirolesa y el que va colgado
    bar(b, V(-.5, T + .42, .35), V(.5, T + .32, -.4), .004, '#3a3a3a');
    for (const [x, z, h] of [[-.5, .35, .12], [.5, -.4, .02]]) { bar(b, V(x - .03, T + .3, z), V(x, T + .3 + h, z), .012, '#8a6a4a'); bar(b, V(x + .03, T + .3, z), V(x, T + .3 + h, z), .012, '#8a6a4a'); }
    person(b, .1, T + .32, -.1, '#f2c230');
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = s * (.4 + r() * .3), z = (r() - .5) * 1.2; if (inHex(x, z, .86)) fir(b, x, T + .3, z, .7 + r() * .3, r); }
    g.add(mesh(b)); return g;
  }

  return {
    pastes, tenangos, tlachiquero, cebada, mezquital, huapango,
    tolantongo, prismas, reloj, realMonte, panteonIngles, atlantes, elChico, cristoRey,
    actopan, minaAcosta, metztitlan, xoxafi, geiser, zimapan, penaAire,
  };
});
