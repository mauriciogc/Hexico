// Durango: medianos y pro. Se registra como «dgo».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, house, cow, nopal, saguaro, barrel, headframe, mineMouth } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const CANTERA = '#d8c0a0', CANTERA2 = '#c0a080';
const DESIERTO = { grass: { top: '#d8c090', side: '#b8a070' } };
const SIERRA = { forest: { top: '#7a9a5a', side: '#5f7a44' } };

registrar('dgo', ctx => {
  const { tile, mesh, T } = ctx;
  const { franja, parkTree, jacaranda, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, volcan, laguna, estatua, lancha, sembrar, barranca } = estadoKit(T);
  const WY = T * .35;
  // fachada del viejo oeste: casa de madera con frente alto, letrero y portal
  const western = (b, x, z, rot, col) => { const c = Math.cos(rot), s = Math.sin(rot), P = (f, sd) => [x + s * f + c * sd, z + c * f - s * sd]; b.shape('box', V(x, T, z), V(.16, .12, .14), C(col), { rot: E(0, rot, 0) }); const [fx, fz] = P(.072, 0); b.shape('box', V(fx, T, fz), V(.18, .18, .01), C(col), { rot: E(0, rot, 0) }); const [lx, lz] = P(.078, 0); b.shape('box', V(lx, T + .14, lz), V(.12, .025, .004), C('#fbf6ec'), { rot: E(0, rot, 0) }); const [px, pz] = P(.11, 0); b.shape('box', V(px, T + .09, pz), V(.18, .008, .07), C('#8a6a4a'), { rot: E(0, rot, 0) }); for (const sd of [-.08, .08]) { const [qx, qz] = P(.14, sd); b.shape('box', V(qx, T, qz), V(.008, .09, .008), C('#6e5640')); } const [dx, dz] = P(.078, 0); b.shape('box', V(dx, T, dz), V(.04, .07, .004), C('#3a2a1e'), { rot: E(0, rot, 0) }); };

  // ================= MEDIANOS =================

  // aserradero de la sierra: los troncos de pino apilados, la sierra y el camión maderero entre el bosque
  function aserradero(seed = 2201) {
    const g = tile(Array(6).fill('forest'), seed, SIERRA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(-.1, T, -.1), V(.36, .14, .2), C('#9a7a5a')); b.gable(-.1, T + .14, -.1, .38, .22, .07, C('#6a6a72'), 0);
    for (let k = 0; k < 9; k++) b.shape('cyl6', V(.3 + (k % 3) * .045 - .045, T + .02 + Math.floor(k / 3) * .04, .1), V(.02, .3, .02), C('#b8946a'), { rot: E(Math.PI / 2, 0, 0) });
    for (let k = 0; k < 6; k++) b.shape('box', V(-.35 + (k % 3) * .02, T + Math.floor(k / 3) * .015, .25), V(.2, .012, .06), C('#e8c890'));
    b.shape('box', V(-.1, T + .03, .45), V(.12, .06, .3), C('#c8352e')); b.shape('box', V(-.1, T + .09, .35), V(.11, .05, .08), C('#cfe6ee')); for (let k = 0; k < 4; k++) b.shape('cyl6', V(-.1 + (k % 2 ? .03 : -.03), T + .1 + Math.floor(k / 2) * .04, .5), V(.018, .2, .018), C('#b8946a'), { rot: E(Math.PI / 2, 0, 0) });
    sembrar(b, r, 18, 'pino', (x, z) => Math.hypot(x, z) > .55);
    people(b, 2, r, i => [[.2, -.15, true], [-.3, .15, true]][i]);
    g.add(mesh(b)); return g;
  }

  // quesería menonita: la granja con el silo, las vacas Holstein y las ruedas de queso, con el carruaje negro
  function menonitas(seed = 2202) {
    const g = tile(Array(6).fill('grass'), seed, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(-.25, T, -.35), V(.36, .16, .22), C('#fbf6ec')); b.gable(-.25, T + .16, -.35, .38, .24, .1, C('#5a5a62'), 0);
    b.shape('cyl12', V(.15, T, -.4), V(.07, .32, .07), C('#c8ccd0')); b.shape('ico2', V(.15, T + .32, -.4), V(.07, .05, .07), C('#a8b0b8'));
    for (let i = 0; i < 5; i++) { const x = -.3 + r() * .7, z = .05 + r() * .4, rot = r() * 6; b.shape('box', V(x, T + .02, z), V(.035, .03, .07), C('#f4f2ee'), { rot: E(0, rot, 0) }); b.shape('box', V(x, T + .036, z), V(.036, .015, .03), C('#1a1a1a'), { rot: E(0, rot, .3) }); }
    for (let k = 0; k < 6; k++) b.shape('cyl12', V(.4 + (k % 3) * .06, T + Math.floor(k / 3) * .025, -.1), V(.028, .025, .028), C('#f2d890'));
    b.shape('box', V(-.45, T + .03, .2), V(.06, .06, .1), C('#1a1a1a')); for (const s of [-1, 1]) b.shape('cyl12', V(-.45 + s * .035, T + .03, .2), V(.03, .006, .03), C('#3a3a3a'), { rot: E(0, 0, Math.PI / 2) }); cow(b, -.45, T, .32, 0, r, true);
    person(b, .3, T, -.1, '#2a3a5a'); b.shape('cyl12', V(.3, T + .064, -.1), V(.02, .004, .02), C('#d8c890'));
    g.add(mesh(b)); return g;
  }

  // alacranes de Durango: el puesto de artesanías con alacranes en resina y los alacranes gigantes de adorno
  function alacranes(seed = 2203) {
    const g = tile(Array(6).fill('grass'), seed, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const alacran = (x, z, sc, col = '#c8843a') => { b.shape('box', V(x, T + .01 * sc, z), V(.03 * sc, .015 * sc, .06 * sc), C(col)); for (let k = 0; k < 5; k++) b.shape('box', V(x, T + .015 * sc + k * .012 * sc, z - .035 * sc - k * .01 * sc), V(.014 * sc, .012 * sc, .012 * sc), C(col)); b.shape('cone4', V(x, T + .07 * sc, z - .07 * sc), V(.008 * sc, .02 * sc, .008 * sc), C('#3a2a1e'), { rot: E(1.5, 0, 0) }); for (const s of [-1, 1]) { b.shape('box', V(x + s * .03 * sc, T + .01 * sc, z + .03 * sc), V(.03 * sc, .008 * sc, .008 * sc), C(col), { rot: E(0, s * .6, 0) }); b.shape('box', V(x + s * .045 * sc, T + .01 * sc, z + .05 * sc), V(.014 * sc, .01 * sc, .02 * sc), C(col)); for (let k = 0; k < 3; k++) b.shape('box', V(x + s * .025 * sc, T + .004 * sc, z + (k - 1) * .015 * sc), V(.03 * sc, .004 * sc, .004 * sc), C(col), { rot: E(0, 0, s * .3) }); } };
    alacran(-.1, -.05, 4);
    for (const [x, z] of [[-.4, .35], [.35, .35]]) { b.shape('box', V(x, T, z), V(.22, .06, .12), C('#a0703f')); for (let k = 0; k < 4; k++) { b.shape('box', V(x - .07 + k * .045, T + .06, z), V(.035, .02, .035), C('#e8d080')); alacran(x - .07 + k * .045, z, .4, '#3a2a1e'); } b.shape('cyl6', V(x, T, z), V(.004, .18, .004), C('#5a4632')); b.shape('cone8', V(x, T + .17, z), V(.14, .04, .14), C(['#e8433a', '#2fa3d9'][x > 0 ? 1 : 0])); }
    sembrar(b, r, 6, 'sahuaro', (x, z) => z < -.4 || Math.abs(x) > .6);
    tourists(b, r, 5, () => [(r() - .5) * .8, .5 + r() * .15]);
    g.add(mesh(b)); return g;
  }

  // rodeo: el corral con los vaqueros, el toro reparando y las gradas de madera
  function rodeo(seed = 2204) {
    const g = tile(Array(6).fill('grass'), seed, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(0, T - .002, 0), V(.7, .012, .6), C('#c8a070'));
    for (const [x0, z0, x1, z1] of [[-.35, -.3, .35, -.3], [-.35, .3, .35, .3], [-.35, -.3, -.35, .3], [.35, -.3, .35, .3]]) for (const y of [.03, .07]) { const L = Math.hypot(x1 - x0, z1 - z0); b.shape('box', V((x0 + x1) / 2, T + y, (z0 + z1) / 2), V(.008, .012, L), C('#8a6a4a'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); }
    for (let i = 0; i < 4; i++) b.shape('box', V(.5, T + i * .04, -.2 + i * .0), V(.08 + i * .0, .04, .5), C('#9a7a5a'));
    for (let i = 0; i < 10; i++) b.shape('box', V(.48 + Math.floor(i / 5) * .04, T + .06 + Math.floor(i / 5) * .04, -.4 + (i % 5) * .1), V(.014, .02, .014), C(PEOPLE[i % 8]));
    b.shape('box', V(0, T + .04, 0), V(.05, .04, .09), C('#3a2a1e'), { rot: E(.4, .3, 0) }); person(b, 0, T + .07, 0, '#3b6e8f', true);
    for (let i = 0; i < 3; i++) { cow(b, -.2 + i * .1, T, -.18, 0, r, true); person(b, -.2 + i * .1, T + .05, -.18, '#fbf6ec', true); }
    g.add(mesh(b)); return g;
  }

  // caldillo duranguense: la fonda con la olla de caldillo, las gorditas y las mesas con mantel
  function caldillo(seed = 2205) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, 0, T, -.42, .6, .2, .14, CANTERA, { rot: 0, wins: 3, roof: '#a8432e' });
    for (const x of [-.2, .2]) { b.shape('cyl12', V(x, T, -.2), V(.07, .09, .07), C('#3a3a3a')); b.shape('cyl12', V(x, T + .09, -.2), V(.065, .006, .065), C('#a8432e')); smoke(b, x, T + .12, -.2, r, 2); }
    for (const [x, z, c] of [[-.35, .1, '#2fa3d9'], [0, .15, '#e8433a'], [.35, .1, '#f2c230'], [-.2, .42, '#3a9a6a'], [.2, .42, '#e84a8a']]) { b.shape('box', V(x, T, z), V(.16, .05, .1), C(c)); for (const s of [-1, 1]) b.shape('box', V(x, T, z + s * .08), V(.14, .025, .025), C('#a0703f')); }
    people(b, 7, r, i => [[-.35, .02], [-.35, .18], [0, .07], [.35, .18], [-.2, .5], [.2, .34], [.0, -.3]][i]);
    g.add(mesh(b)); return g;
  }

  // nogalera: las hileras de nogales altos, la sacudidora de nueces y los costales
  function nogalera(seed = 2206) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#9a9a6a', side: '#7a7a4e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.6; z <= .4; z += .25) for (let x = -.75; x <= .75; x += .25) { if (!inHex(x, z, .84)) continue; b.shape('trunk', V(x, T, z), V(.02, .12, .02), C('#6e5640')); b.shape('oct1', V(x, T + .16, z), V(.11, .08, .11), C('#5a7a3a'), { sway: .3 }); }
    b.shape('box', V(.2, T + .02, .55), V(.1, .05, .14), C('#e8b030')); bar(b, V(.2, T + .06, .48), V(.25, T + .1, .4), .012, '#5a5a5a');
    for (let k = 0; k < 6; k++) b.shape('box', V(-.35 + (k % 3) * .07, T + Math.floor(k / 3) * .04, .55), V(.06, .05, .05), C('#c8b088'));
    for (let k = 0; k < 20; k++) b.shape('box', V((r() - .5) * 1.2, T, (r() - .5) * .9), V(.01, .006, .01), C('#7a5a3a'));
    people(b, 2, r, i => [[-.1, .3, true], [.4, .1, true]][i]);
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // Catedral de Durango: la catedral barroca de cantera con sus torres, frente a la Plaza de Armas
  function catedral() {
    const g = tile(Array(6).fill('grass'), 2211, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2211);
    templo(b, 0, -.25, 1.7, 0, { col: CANTERA, trim: CANTERA2, domeCol: '#c8a868', roof: '#a8846a', tall: 1.05 });
    b.shape('cyl12', V(0, T, .35), V(.12, .03, .12), C('#e6dcc6')); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('cyl6', V(Math.cos(a) * .09, T + .03, .35 + Math.sin(a) * .09), V(.006, .1, .006), C('#3a3a3a')); } b.shape('ico1', V(0, T + .14, .35), V(.1, .05, .1), C('#3a5a3a'));
    for (const [x, z] of [[-.45, .3], [.45, .3], [-.3, .55], [.3, .55]]) parkTree(b, x, z, .9, r);
    tourists(b, r, 8, () => [(r() - .5) * .8, .2 + r() * .35]);
    g.add(mesh(b)); return g;
  }

  // Paseo del Viejo Oeste: el pueblo de película con su calle de tierra, cantina, banco y los vaqueros
  function viejoOeste() {
    const g = tile(Array(6).fill('grass'), 2212, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2212);
    b.shape('box', V(0, T - .002, 0), V(.3, .012, 1.6), C('#c8a070'));
    const COLS = ['#a87a5a', '#c8a070', '#8a6a4a', '#d8b888', '#9a6a4a'];
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = -.5 + i * .32; if (inHex(s * .3, z, .86)) western(b, s * .3, z, s > 0 ? -Math.PI / 2 : Math.PI / 2, COLS[(i + (s > 0 ? 2 : 0)) % 5]); }
    for (let i = 0; i < 2; i++) { cow(b, .05, T, -.2 + i * .3, 0, r, true); person(b, .05, T + .05, -.2 + i * .3, '#3a3a3a', true); }
    b.shape('ico1', V(-.08, T + .02, .45), V(.025, .02, .025), C('#c8b070'));
    sembrar(b, r, 4, 'sahuaro', (x, z) => Math.abs(x) > .5);
    g.add(mesh(b)); return g;
  }

  // la Zona del Silencio: el desierto plano con las piedras negras de meteorito, el cráter y los mojones
  function zonaSilencio() {
    const g = tile(Array(6).fill('grass'), 2213, { grass: { top: '#e0c898', side: '#c0a878' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2213);
    b.shape('cyl12', V(.1, T - .002, -.1), V(.2, .012, .18), C('#b8a070')); b.shape('ico1', V(.1, T, -.1), V(.06, .04, .05), C('#2a2624'));
    for (let i = 0; i < 12; i++) b.shape('ico0', V((r() - .5) * 1.4, T + .01, (r() - .5) * 1.2), V(.03 + r() * .03, .02, .03), C('#2a2624'), { rot: E(r(), r(), r()) });
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; b.shape('box', V(Math.cos(a) * .5, T, Math.sin(a) * .45), V(.03, .08, .03), C('#e8dcc4')); }
    sembrar(b, r, 8, 'sahuaro', () => true); sembrar(b, r, 6, 'maguey', () => true);
    b.shape('box', V(-.4, T + .03, .3), V(.1, .06, .16), C('#c8c8c0')); for (let k = 0; k < 2; k++) person(b, -.3 + k * .05, T, .35, PEOPLE[k]);
    g.add(mesh(b)); return g;
  }

  // Puente Baluarte: el puente atirantado más alto, con sus dos torres y los tirantes sobre la barranca
  function baluarte() {
    const g = tile(['grass', 'water', 'grass', 'grass', 'water', 'grass'], 2214, { grass: { top: '#7a9a5a', side: '#5f7a44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2214);
    barranca(b, -1, .25, .25, ['#9a8a70', '#8a7a62']); barranca(b, 1, .25, .25, ['#9a8a70', '#8a7a62']);
    const Y = T + .32;
    b.shape('box', V(0, Y, 0), V(1.7, .025, .07), C('#d8d4cc'));
    for (const x of [-.25, .25]) { b.shape('box', V(x, T - .1, 0), V(.05, .7, .05), C('#c8c4bc')); for (let k = 0; k < 6; k++) for (const s of [-1, 1]) bar(b, V(x, Y + .3 - k * .03, 0), V(x + s * (.05 + k * .045), Y + .025, 0), .004, '#f2f2f2'); }
    for (let i = 0; i < 4; i++) b.shape('box', V(-.7 + i * .15, T, 0), V(.04, Y - T, .04), C('#c8c4bc'));
    for (const [x, c] of [[-.4, '#c8352e'], [.3, '#fbf6ec']]) b.shape('box', V(x, Y + .025, .01), V(.08, .03, .04), C(c));
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = s * (.4 + r() * .3), z = (r() - .5) * 1.2; if (inHex(x, z, .86) && Math.abs(z) > .08) fir(b, x, T + .25, z, .7, r); }
    g.add(mesh(b)); return g;
  }

  // Cerro del Mercado: la montaña de mineral de hierro oscuro y rojizo, cortada en bancos escalonados por la mina a cielo abierto, con los camiones de acarreo, la banda y la ciudad al pie
  function cerroMercado(seed = 2215) {
    const g = tile(Array(6).fill('grass'), seed, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const FE = ['#7a3a2a', '#8a4a32', '#6a3428', '#9a5a3a'];
    const cx = -.05, cz = -.25;
    // el cerro: capas de mineral, cada una más chica, como bancos de mina; la orilla rugosa
    for (let k = 0; k < 6; k++) { const s = 1 - k * .15; b.shape('cyl12', V(cx + k * .02, T + k * .06, cz - k * .015), V(.5 * s, .06, .38 * s), C(FE[k % 4]), { jitter: .06, rand: r }); b.shape('cyl12', V(cx + k * .02, T + k * .06 + .058, cz - k * .015), V(.5 * s - .03, .006, .38 * s - .03), C('#a8683a')); }
    b.shape('ico1', V(cx + .12, T + .36, cz - .09), V(.1, .06, .08), C(FE[2]), { jitter: .2, rand: r });
    // la rampa de acarreo que baja en diagonal por los bancos, y los camiones amarillos
    for (let k = 0; k < 6; k++) { const s = 1 - k * .15, a = .9 + k * .5, x = cx + k * .02 + Math.cos(a) * .5 * s * .92, z = cz - k * .015 + Math.sin(a) * .38 * s * .92, yy = T + k * .06 + .064; b.shape('box', V(x, yy, z), V(.07, .03, .045), C('#e8b030'), { rot: E(0, -a, 0) }); b.shape('box', V(x + Math.cos(a + 1.57) * .025, yy + .03, z + Math.sin(a + 1.57) * .025), V(.03, .02, .04), C('#c89020'), { rot: E(0, -a, 0) }); if (k > 2) break; }
    // la banda transportadora que sale del cerro a la planta, con su tolva
    const p0 = V(cx + .35, T + .12, cz + .2), p1 = V(.5, T + .2, .2);
    bar(b, p0, p1, .03, '#5a5a5a', .012); for (let k = 1; k < 4; k++) { const t = k / 4, x = p0.x + (p1.x - p0.x) * t, z = p0.z + (p1.z - p0.z) * t, yy = p0.y + (p1.y - p0.y) * t; b.shape('box', V(x, T, z), V(.008, yy - T, .008), C('#6a6a6a')); }
    b.shape('box', V(.52, T, .22), V(.14, .14, .12), C('#a8a8a0')); b.shape('frustum4', V(.52, T + .14, .22), V(.12, .06, .1), C('#8a8a84'), { rot: E(Math.PI, 0, 0) });
    b.shape('cone8', V(.55, T, .4), V(.1, .08, .08), C(FE[1])); b.shape('cone8', V(.38, T, .42), V(.07, .06, .06), C(FE[3]));
    // la ciudad de Durango al pie: manzanas de casas de cantera, la catedral a lo lejos y las calles
    for (let x = -.66; x <= .3; x += .11) for (let z = .18; z <= .66; z += .11) { if (!inHex(x, z, .86) || r() < .2) continue; house(b, x, T, z, .08, .07, .05 + r() * .03, ['#d8c0a0', '#f6d36b', '#e8b4a0', '#fbf6ec', '#c0a080'][Math.floor(r() * 5)], 0, r); }
    templo(b, -.45, .45, .6, 0, { col: CANTERA, trim: CANTERA2, towers: 2, domeCol: '#c8a060' });
    franja(b, -.75, .12, .6, .12, .05, '#c8b898', { y: T });
    for (let i = 0; i < 4; i++) { const x = .25 + (r() - .5) * .3, z = -.65 + r() * .15; if (inHex(x, z, .86)) nopal(b, x, T, z, 1, r); }
    g.add(mesh(b)); return g;
  }

  // Teleférico de Durango: la cabina que cruza sobre el centro histórico, del cerro de los Remedios al del Calvario
  function teleferico() {
    const g = tile(Array(6).fill('grass'), 2216, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2216);
    b.shape('ico2', V(-.55, T - .1, -.35), V(.3, .4, .3), C('#9a8a70')); b.shape('ico2', V(.55, T - .1, .35), V(.3, .35, .3), C('#9a8a70'));
    templo(b, -.55, -.35, .45, 0, { col: CANTERA, towers: 1, dome: false, y: T + .28 });
    for (let i = 0; i < 14; i++) { const x = (r() - .5) * 1.2, z = (r() - .5) * 1; if (inHex(x, z, .8) && Math.abs(z - x * .6) > .1 && Math.hypot(x + .55, z + .35) > .3 && Math.hypot(x - .55, z - .35) > .3) house(b, x, T, z, .1, .09, .08, [CANTERA, '#f6d36b', '#e8b4a0', '#7fb8e0'][i % 4], 0, r); }
    const A = V(-.45, T + .38, -.28), B = V(.5, T + .32, .3);
    bar(b, A, B, .004, '#3a3a3a');
    g.add(mesh(b));
    const cb = new Builder(); cb.shape('box', V(0, -.06, 0), V(.06, .05, .05), C('#2f6fb5')); cb.shape('box', V(0, -.045, 0), V(.062, .018, .052), C('#cfe6ee')); cb.shape('box', V(0, -.025, 0), V(.003, .03, .003), C('#3a3a3a'));
    const cab = mesh(cb); g.add(cab);
    g.userData.update = t => { const k = (Math.sin(t * .25) + 1) / 2; cab.position.lerpVectors(A, B, k); };
    return g;
  }

  // Mexiquillo: las formaciones de roca entre el bosque de pinos y los túneles del viejo ferrocarril
  function mexiquillo() {
    const g = tile(Array(6).fill('forest'), 2217, SIERRA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2217);
    for (let i = 0; i < 9; i++) { const x = (r() - .5) * 1.1, z = -.4 + r() * .5; b.shape('ico1', V(x, T + .08, z), V(.07, .1 + r() * .1, .06), C(['#a89a88', '#9a8a78', '#b8aa98'][i % 3]), { jitter: .15, rand: r }); b.shape('ico1', V(x + .02, T + .22, z), V(.05, .05, .045), C('#a89a88'), { jitter: .2, rand: r }); }
    b.shape('box', V(.4, T, .3), V(.2, .2, .16), C('#9a8a78')); b.shape('box', V(.4, T, .381), V(.08, .1, .006), C('#1a1816'));
    b.shape('box', V(.1, T - .002, .3), V(.5, .012, .06), C('#a89878'));
    sembrar(b, r, 14, 'pino', (x, z) => z > .05 && Math.hypot(x - .4, z - .3) > .2);
    g.add(mesh(b)); return g;
  }

  // Puente de Ojuela (Mapimí): el puente colgante de la mina sobre la barranca, junto al pueblo fantasma
  function ojuela() {
    const g = tile(Array(6).fill('grass'), 2218, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2218);
    barranca(b, -1, .25, .32, ['#b8987a', '#a8886a']); barranca(b, 1, .25, .32, ['#b8987a', '#a8886a']);
    const Y = T + .3;
    for (let i = 0; i <= 12; i++) { const t = i / 12, x = -.28 + t * .56; b.shape('box', V(x, Y - Math.sin(t * Math.PI) * .03, 0), V(.045, .008, .07), C('#a0703f')); }
    for (const x of [-.28, .28]) for (const s of [-1, 1]) b.shape('box', V(x, Y, s * .04), V(.02, .14, .02), C('#8a6a4a'));
    for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const t0 = i / 12, t1 = (i + 1) / 12; bar(b, V(-.28 + t0 * .56, Y + .12 - Math.sin(t0 * Math.PI) * .08, s * .04), V(-.28 + t1 * .56, Y + .12 - Math.sin(t1 * Math.PI) * .08, s * .04), .004, '#5a5a5a'); }
    for (let i = 0; i < 5; i++) b.shape('box', V(.5 + (i % 2) * .1, T + .32, -.3 + i * .12), V(.08, .06, .03), C('#b8987a'));
    headframe(b, -.55, T + .32, -.3, 1, 0);
    person(b, .05, Y, 0, '#e8433a');
    g.add(mesh(b)); return g;
  }

  // Grutas del Rosario: la caverna con sus columnas y estalactitas, y la vereda iluminada
  function grutasRosario() {
    const g = tile(Array(6).fill('grass'), 2219, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2219);
    for (let i = 0; i < 10; i++) { const a = Math.PI * (.05 + i / 9 * .9), x = Math.cos(a) * .55, z = -Math.sin(a) * .45 + .05; b.shape('ico1', V(x, T - .02, z), V(.18, .45, .15), C(['#a89a80', '#988a70'][i % 2]), { jitter: .1, rand: r }); }
    b.shape('box', V(0, T - .002, -.15), V(.8, .012, .5), C('#4a4038'));
    for (let i = 0; i < 9; i++) b.shape('cone6', V((r() - .5) * .6, T, -.35 + r() * .35), V(.03, .08 + r() * .14, .03), C('#e8d8b0'));
    for (let i = 0; i < 8; i++) { const x = (r() - .5) * .6, z = -.35 + r() * .35; b.shape('cone6', V(x, T + .45, z), V(.025, .12, .025), C('#e8d8b0'), { rot: E(Math.PI, 0, 0) }); b.shape('oct1', V(x, T + .3, z), V(.006, .006, .006), C('#fff1b8')); }
    sembrar(b, r, 6, 'sahuaro', (x, z) => z > .3);
    tourists(b, r, 4, () => [(r() - .5) * .3, .1 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // El Saltito: la cascada ancha que cae en cortina por la pared de basalto, con la poza
  function saltito() {
    const g = tile(Array(6).fill('grass'), 2220, { grass: { top: '#9aaa6a', side: '#7a8a4e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2220);
    for (let i = 0; i < 6; i++) b.shape('cyl6', V(-.5 + i * .2, T, -.4), V(.11, .3, .1), C('#5a5652'));
    for (let i = 0; i < 6; i++) b.shape('box', V(-.25 + i * .1, T, -.3), V(.09, .3, .02), C(i % 2 ? '#dff4f8' : '#c8ecf4'), { sway: .15 });
    laguna(b, 0, -.05, .45, .2, { col: '#4fa8b8', shore: '#7a7062' });
    b.shape('box', V(0, T - .002, .4), V(.12, .012, .4), C('#4fa8b8'));
    sembrar(b, r, 8, 'arbol', (x, z) => z > .2 && Math.abs(x) > .12);
    tourists(b, r, 4, () => [(r() - .5) * .6, .2]);
    g.add(mesh(b)); return g;
  }

  // Palacio de Zambrano: el palacio de gobierno de fachada neoclásica con su balcón y el patio
  function zambrano() {
    const g = tile(Array(6).fill('grass'), 2221, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2221);
    b.shape('box', V(0, T, -.25), V(.8, .28, .4), C('#e8dcc4'));
    for (let i = 0; i < 7; i++) { const x = -.3 + i * .1; b.shape('box', V(x, T + .03, -.048), V(.05, .09, .004), C('#5a4a3a')); b.shape('box', V(x, T + .16, -.048), V(.045, .08, .004), C('#5a6a7a')); }
    b.shape('box', V(0, T + .14, -.03), V(.3, .01, .04), C('#3a3a3a'));
    b.shape('box', V(0, T + .28, -.25), V(.82, .03, .42), C(CANTERA2)); b.shape('box', V(0, T + .31, -.06), V(.2, .07, .02), C('#e8dcc4'));
    b.shape('box', V(0, T - .002, .35), V(1, .012, .5), C('#ddd2bc'));
    sembrar(b, r, 4, 'arbol', (x, z) => z > .2 && Math.abs(x) > .3);
    tourists(b, r, 8, () => [(r() - .5) * .9, .1 + r() * .4]);
    g.add(mesh(b)); return g;
  }

  // La Ferrería: la zona arqueológica en el cerro, con su juego de pelota y la casa de los caciques
  function ferreria() {
    const g = tile(Array(6).fill('grass'), 2222, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2222);
    b.shape('ico2', V(0, T - .1, -.2), V(.65, .25, .5), C('#b8a07a'));
    const y = T + .14;
    b.shape('box', V(-.15, y, -.2), V(.3, .06, .2), C('#a89070')); b.shape('box', V(-.15, y + .06, -.2), V(.2, .05, .12), C('#9a8060'));
    b.shape('box', V(.25, y - .02, -.15), V(.08, .012, .3), C('#d8c8a6')); for (const s of [-1, 1]) b.shape('box', V(.25 + s * .07, y - .02, -.15), V(.06, .05, .3), C('#a89070'));
    sembrar(b, r, 8, 'sahuaro', (x, z) => z > .25); sembrar(b, r, 4, 'maguey', (x, z) => z > .3);
    tourists(b, r, 4, () => [(r() - .5) * .5, .3]);
    g.add(mesh(b)); return g;
  }

  // Malpaís de La Breña: los conos de volcán apagados y el campo de lava negra con su cráter grande
  function brena() {
    const g = tile(Array(6).fill('grass'), 2223, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2223);
    for (let i = 0; i < 22; i++) { const x = (r() - .5) * 1.5, z = (r() - .5) * 1.3; if (inHex(x, z, .86)) b.shape('ico0', V(x, T, z), V(.08 + r() * .06, .04 + r() * .03, .07), C(['#2a2624', '#3a3432', '#4a4240'][i % 3]), { rot: E(r(), r(), r()) }); }
    volcan(b, r, -.2, -.25, .25, .25, { col: '#5a4a42' });
    b.shape('cyl12', V(.3, T - .002, .15), V(.22, .03, .2), C('#3a3432')); b.shape('cyl12', V(.3, T + .002, .15), V(.15, .03, .13), C('#c8b088'));
    volcan(b, r, .45, -.45, .14, .14, { col: '#6a5a4a' });
    sembrar(b, r, 6, 'sahuaro', (x, z) => r() < .5);
    g.add(mesh(b)); return g;
  }

  // Presa Guadalupe Victoria: el embalse con sus veleros, la cortina y el bosque alrededor
  function presa() {
    const g = tile(['water', 'water', 'water', 'water', 'forest', 'forest'], 2224, SIERRA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2224);
    b.shape('box', V(0, T * .35, -.45), V(.9, .14, .06), C('#d8d4cc'), { rot: E(0, 0, 0) });
    sembrar(b, r, 10, 'pino', (x, z) => z < -.5);
    g.add(mesh(b));
    const boats = [0, 1, 2].map(i => { const vb = new Builder(); vb.shape('box', V(0, 0, 0), V(.03, .02, .09), C('#fbf6ec')); vb.shape('box', V(0, .02, 0), V(.004, .12, .004), C('#5a4632')); vb.shape('cone4', V(0, .03, .015), V(.004, .1, .05), C(['#fbf6ec', '#e8433a', '#2fa3d9'][i])); const m = mesh(vb); g.add(m); return m; });
    g.userData.update = t => boats.forEach((m, i) => { const a = t * .1 + i * 2.1; m.position.set(Math.cos(a) * .35, WY + .01, .15 + Math.sin(a) * .25); m.rotation.y = -a; });
    return g;
  }

  // Cristo de las Noas (Torreón/Gómez Palacio): el Cristo gigante en lo alto del cerro sobre la ciudad
  function cristoNoas() {
    const g = tile(Array(6).fill('grass'), 2225, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2225);
    b.shape('ico2', V(0, T - .12, -.15), V(.65, .4, .5), C('#b8a07a'));
    const y = T + .26, W = '#f4f2ec';
    b.shape('box', V(0, y, -.15), V(.14, .06, .14), C('#d8d0c0'));
    b.shape('cone8', V(0, y + .06, -.15), V(.06, .38, .05), C(W)); b.shape('box', V(0, y + .36, -.15), V(.4, .04, .04), C(W)); b.shape('oct1', V(0, y + .45, -.15), V(.03, .035, .03), C(W));
    for (let i = 0; i < 14; i++) { const x = (r() - .5) * 1.5, z = .3 + r() * .45; if (inHex(x, z, .86)) house(b, x, T, z, .1, .08, .07, ['#d8c0a0', '#f6d36b', '#e8b4a0', '#fbf4e6'][i % 4], 0, r); }
    tourists(b, r, 3, () => [(r() - .5) * .2, -.0]);
    g.add(mesh(b)); return g;
  }

  return {
    aserradero, menonitas, alacranes, rodeo, caldillo, nogalera,
    catedral, viejoOeste, zonaSilencio, baluarte, cerroMercado, teleferico, mexiquillo, ojuela,
    grutasRosario, saltito, zambrano, ferreria, brena, presa, cristoNoas,
  };
});
