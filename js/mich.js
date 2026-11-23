// Michoacán: medianos y pro. Se registra como «mich».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, house, cow, butterfly, monarchFir } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const ROSA = '#d8a090', ROSA2 = '#c88878'; // cantera rosa de Morelia
const COBRE = '#c87a3a', COBRE2 = '#a85a2a';
const ADOBE = '#e8dcc4', TEJA = '#b8432e';

registrar('mich', ctx => {
  const { tile, mesh, T } = ctx;
  const { parkTree, jacaranda, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, volcan, laguna, estatua, lancha, sembrar } = estadoKit(T);
  const WY = T * .35;
  // casa purépecha de adobe blanco con zoclo rojo y techo de teja
  const casaP = (b, x, z, rot, r) => { b.shape('box', V(x, T, z), V(.12, .08, .1), C(ADOBE), { rot: E(0, rot, 0) }); b.shape('box', V(x, T, z), V(.122, .025, .102), C('#a8432e'), { rot: E(0, rot, 0) }); b.gable(x, T + .08, z, .14, .12, .05, C(TEJA), rot); };
  // pescador con red de mariposa sobre su canoa
  const mariposa = (b, x, y, z, rot) => { b.shape('box', V(x, y, z), V(.04, .015, .14), C('#5a4430'), { rot: E(0, rot, 0) }); person(b, x, y + .015, z, '#fbf6ec', true); const c = Math.cos(rot), s = Math.sin(rot); for (const sd of [-1, 1]) b.shape('box', V(x + c * sd * .04, y + .03, z - s * sd * .04), V(.08, .1, .003), C('#f4f4f0'), { rot: E(0, rot + Math.PI / 2, sd * .3) }); };

  // ================= MEDIANOS =================

  // huerta de aguacate: árboles frondosos con frutos, cajas y la empacadora
  function aguacate(seed = 901) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#6f9a4a', side: '#5a7f3a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.62; z <= .3; z += .24) for (let x = -.75; x <= .75; x += .24) { const xx = x + (Math.round(z * 4) % 2 ? .12 : 0); if (!inHex(xx, z, .84)) continue; b.shape('trunk', V(xx, T, z), V(.016, .06, .016), C('#5a4430')); b.shape('oct1', V(xx, T + .11, z), V(.09, .08, .09), C(['#2f6a2f', '#3a7a36'][Math.floor(r() * 2)]), { sway: .3 }); for (let k = 0; k < 2; k++) b.shape('box', V(xx + (r() - .5) * .1, T + .07, z + .07), V(.014, .02, .014), C('#3a4a1e')); }
    b.shape('box', V(.2, T, .55), V(.5, .14, .2), C('#e6e0d2')); b.shape('box', V(.2, T + .14, .55), V(.52, .012, .22), C('#8a9aa8'));
    for (let k = 0; k < 6; k++) b.shape('box', V(-.35 + (k % 3) * .07, T + Math.floor(k / 3) * .04, .5), V(.06, .04, .05), C('#c9a27a'));
    b.shape('box', V(-.15, T + .025, .58), V(.12, .05, .07), C('#fbf6ec')); b.shape('box', V(-.2, T + .07, .58), V(.04, .04, .065), C('#cfe6ee'));
    people(b, 3, r, i => [[-.1, -.15, true], [.35, .4], [-.45, .4]][i]);
    g.add(mesh(b)); return g;
  }

  // taller de guitarras de Paracho: guitarras colgadas, cuerpos de madera y el laudero trabajando
  function guitarras(seed = 902) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, 0, T, -.42, .6, .2, .15, '#f2e6cc', { rot: 0, wins: 3, roof: TEJA });
    const guitar = (x, y, z, rot, col) => { b.shape('cyl12', V(x, y, z), V(.03, .01, .03), C(col), { rot: E(Math.PI / 2, rot, 0) }); b.shape('cyl12', V(x, y + .04, z), V(.024, .01, .024), C(col), { rot: E(Math.PI / 2, rot, 0) }); b.shape('box', V(x, y + .05, z), V(.012, .08, .006), C('#5a3a2a'), { rot: E(0, rot, 0) }); };
    for (let i = 0; i < 8; i++) guitar(-.35 + i * .1, T + .03, -.305, 0, ['#d8a860', '#a86a3a', '#e8c890', '#6a3a1e'][i % 4]);
    for (const [x, z] of [[-.3, .05], [.05, .05], [.35, .05]]) { b.shape('box', V(x, T, z), V(.2, .07, .12), C('#a0703f')); guitar(x, T + .085, z, 0, '#e8c890'); b.shape('box', V(x + .06, T + .07, z), V(.04, .02, .06), C('#d8b888')); }
    for (let i = 0; i < 4; i++) b.shape('box', V(-.4 + i * .27, T, .4), V(.006, .2, .006), C('#5a5a5a'));
    b.shape('box', V(0, T + .2, .4), V(.85, .006, .006), C('#5a5a5a'));
    for (let i = 0; i < 6; i++) guitar(-.35 + i * .14, T + .09, .4, 0, ['#d8a860', '#a86a3a', '#e8c890'][i % 3]);
    people(b, 4, r, i => [[-.3, .14], [.05, .14], [.35, .14], [.5, .55]][i]);
    g.add(mesh(b)); return g;
  }

  // taller de cobre (Santa Clara): la fragua, el martilleo de los cazos y las piezas brillando al sol
  function cobre(seed = 903) {
    const g = tile(Array(6).fill('grass'), seed, EARTH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.2, T, -.42, .45, .2, .14, ADOBE, { rot: 0, wins: 2, roof: TEJA });
    b.shape('box', V(.35, T, -.3), V(.16, .12, .14), C('#8a8478')); b.shape('cyl12', V(.35, T + .12, -.3), V(.03, .14, .03), C('#6a6a6a')); b.shape('box', V(.35, T + .06, -.22), V(.06, .04, .006), C('#f07a1a')); smoke(b, .35, T + .27, -.3, r, 2);
    for (const x of [-.15, .15]) { b.shape('cyl12', V(x, T, -.05), V(.04, .06, .04), C('#5a5048')); person(b, x + .06, T, -.05, '#3a3a3a'); }
    for (let i = 0; i < 12; i++) { const x = -.5 + (i % 6) * .2, z = .25 + Math.floor(i / 6) * .22; if (!inHex(x, z, .86)) continue; const k = i % 3; if (k === 0) { b.shape('cyl12', V(x, T, z), V(.07, .05, .07), C(COBRE)); b.shape('cyl12', V(x, T + .05, z), V(.075, .008, .075), C(COBRE2)); } else if (k === 1) { b.shape('ico1', V(x, T + .05, z), V(.045, .05, .045), C(COBRE)); b.shape('cyl12', V(x, T + .09, z), V(.02, .03, .02), C(COBRE2)); } else b.shape('cyl12', V(x, T, z), V(.08, .015, .08), C(COBRE)); }
    g.add(mesh(b)); return g;
  }

  // piñas de barro verde (San José de Gracia): las piñas vidriadas puestas a secar y el horno
  function pinas(seed = 904) {
    const g = tile(Array(6).fill('grass'), seed, EARTH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casaP(b, -.35, -.42, 0, r); casaP(b, -.15, -.45, 0, r);
    b.shape('cyl12', V(.4, T, -.35), V(.1, .1, .1), C('#a85a3a')); b.shape('ico2', V(.4, T + .1, -.35), V(.1, .07, .1), C('#b8643a')); smoke(b, .4, T + .2, -.35, r, 2);
    const pina = (x, z, sc) => { b.shape('ico1', V(x, T + .05 * sc, z), V(.045 * sc, .06 * sc, .045 * sc), C('#3a8a3a')); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; b.shape('box', V(x + Math.cos(a) * .045 * sc, T + .055 * sc, z + Math.sin(a) * .045 * sc), V(.012 * sc, .012 * sc, .012 * sc), C('#5aaa4a')); } for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2; b.shape('cone4', V(x, T + .1 * sc, z), V(.012 * sc, .07 * sc, .006 * sc), C('#2f7a2f'), { rot: E(Math.sin(a) * .5, -a, Math.cos(a) * .5) }); } };
    for (let i = 0; i < 8; i++) pina(-.45 + (i % 4) * .28, -.05 + Math.floor(i / 4) * .25, .85 + r() * .3);
    pina(.35, .5, 1.6);
    people(b, 3, r, i => [[.1, -.3], [-.2, .45, true], [.55, .2]][i]);
    g.add(mesh(b)); return g;
  }

  // muebles pintados de Cuanajo: sillas, roperos y baúles de madera pintados de flores y colores
  function muebles(seed = 905) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casaP(b, -.3, -.45, 0, r); casaP(b, -.1, -.45, 0, r); casaP(b, .1, -.45, 0, r);
    const COLS = ['#e8433a', '#2f6fb5', '#f2c230', '#3a9a6a', '#e84a8a'];
    for (let i = 0; i < 12; i++) { const x = -.5 + (i % 6) * .2, z = -.1 + Math.floor(i / 6) * .3, c = COLS[i % 5], k = i % 3; if (!inHex(x, z, .86)) continue; if (k === 0) { b.shape('box', V(x, T, z), V(.08, .2, .05), C(c)); for (const s of [-1, 1]) b.shape('oct1', V(x + s * .02, T + .12, z + .026), V(.012, .012, .004), C('#fbf6ec')); } else if (k === 1) { b.shape('box', V(x, T + .04, z), V(.06, .008, .06), C(c)); b.shape('box', V(x, T + .04, z - .028), V(.06, .08, .008), C(c)); for (const s of [-1, 1]) for (const t of [-1, 1]) b.shape('box', V(x + s * .025, T, z + t * .025), V(.008, .04, .008), C('#5a3a2a')); } else { b.shape('box', V(x, T, z), V(.1, .06, .06), C(c)); b.shape('oct1', V(x, T + .035, z + .031), V(.018, .018, .004), C(COLS[(i + 2) % 5])); } }
    people(b, 3, r, i => [[.4, .2], [-.4, .55], [.1, .55]][i]);
    g.add(mesh(b)); return g;
  }

  // juego de pelota purépecha (uárhukua): la cancha de tierra con la pelota de fuego y los jugadores con bastón
  function uarhukua(seed = 906) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#8a9a5a', side: '#6e7e44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(0, T - .002, 0), V(.4, .012, 1.3), C('#a8885a'), { rot: E(0, .5, 0) });
    for (let i = 0; i < 8; i++) { const t = -.55 + i * .16, s = (i % 2 ? -1 : 1) * (.05 + r() * .08); const x = Math.sin(.5) * t + Math.cos(.5) * s, z = Math.cos(.5) * t - Math.sin(.5) * s; person(b, x, T, z, i % 2 ? '#fbf6ec' : '#e8433a'); bar(b, V(x + .012, T + .03, z), V(x + .04, T, z + .03), .006, '#8a6a4a'); }
    casaP(b, -.55, -.3, .5, r); casaP(b, .55, .35, .5, r);
    tourists(b, r, 6, () => { const t = (r() - .5) * 1.1, s = (r() < .5 ? -1 : 1) * .26; return [Math.sin(.5) * t + Math.cos(.5) * s, Math.cos(.5) * t - Math.sin(.5) * s]; });
    sembrar(b, r, 6, 'pino', (x, z) => Math.abs(x * Math.cos(.5) - z * Math.sin(.5)) > .35);
    g.add(mesh(b));
    const fb = new Builder(); fb.shape('oct1', V(0, 0, 0), V(.02, .02, .02), C('#f07a1a')); fb.shape('oct1', V(0, .02, 0), V(.016, .03, .016), C('#f2c230'), { sway: 1 });
    const ball = mesh(fb); g.add(ball);
    g.userData.update = t => { const k = Math.sin(t * .6) * .5; ball.position.set(Math.sin(.5) * k + Math.sin(t * 2) * .03, T + .015, Math.cos(.5) * k); };
    return g;
  }

  // ================= PRO =================

  // Acueducto de Morelia: los arcos de cantera rosa por la calzada con fresnos
  function acueducto() {
    const g = tile(Array(6).fill('grass'), 911, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(911);
    b.shape('box', V(0, T - .004, .25), V(1.62, .02, .2), C('#8f8a80'));
    arcos(b, -.95, .95, 0, 12, .36, ROSA, { depth: .06, rot: .25 });
    b.shape('box', V(0, T + .36, 0), V(1.9, .02, .08), C(ROSA2), { rot: E(0, .25, 0) });
    for (const [x, col] of [[-.3, '#c8352e'], [.35, '#fbf6ec']]) { b.shape('box', V(x, T + .02, .25), V(.1, .03, .05), C(col)); b.shape('box', V(x, T + .048, .25), V(.05, .022, .045), C('#cfe6ee')); }
    sembrar(b, r, 10, 'arbol', (x, z) => Math.abs(z + Math.tan(.25) * x) > .12 && Math.abs(z - .25) > .14);
    tourists(b, r, 5, () => [(r() - .5) * 1.2, -.12 + (r() - .5) * .05]);
    g.add(mesh(b)); return g;
  }

  // Catedral de Morelia: las torres gemelas de cantera rosa, la cúpula y la plaza con portales
  function catedral() {
    const g = tile(Array(6).fill('grass'), 912, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(912);
    templo(b, 0, -.15, 1.85, 0, { col: ROSA, trim: ROSA2, domeCol: '#e8c890', roof: '#a8735a', tall: 1.1 });
    for (const s of [-1, 1]) for (let j = 0; j < 3; j++) b.shape('box', V(s * .24, T + .42 + j * .06, -.15), V(.11, .012, .11), C(ROSA2));
    arcos(b, -.7, .7, .58, 9, .14, ROSA, { depth: .05 });
    sembrar(b, r, 6, 'arbol', (x, z) => z > .15 && z < .45 && Math.abs(x) > .3);
    tourists(b, r, 10, () => [(r() - .5) * 1, .2 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Isla de Janitzio: la isla con sus casas que suben hasta el Morelos gigante, y los pescadores con redes de mariposa
  function janitzio() {
    const g = tile(Array(6).fill('water'), 913, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(913);
    b.shape('ico2', V(0, WY - .1, -.05), V(.55, .4, .5), C('#7f9a5a'));
    for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = .2 + r() * .32, x = Math.cos(a) * d, z = -.05 + Math.sin(a) * d * .9; const y = WY - .1 + .4 * Math.sqrt(Math.max(0, 1 - (d / .55) ** 2)); b.shape('box', V(x, y - .02, z), V(.07, .06, .06), C(ADOBE), { rot: E(0, a, 0) }); b.gable(x, y + .04, z, .08, .07, .03, C(TEJA), a); }
    const y = WY + .3;
    b.shape('box', V(0, y - .04, -.05), V(.14, .1, .14), C('#a8a090'));
    b.shape('box', V(0, y + .06, -.05), V(.09, .32, .08), C('#b8b0a0'));
    b.shape('oct1', V(0, y + .42, -.05), V(.035, .04, .035), C('#b8b0a0'));
    bar(b, V(.04, y + .32, -.05), V(.1, y + .48, -.03), .028, '#b8b0a0');
    for (const [x, z, rot] of [[.55, .4, .3], [-.5, .45, -.6], [.6, -.3, 1.4]]) mariposa(b, x, WY + .005, z, rot);
    for (const [x, z] of [[-.4, -.5], [.3, .6]]) lancha(b, x, WY + .006, z, .4, '#c8352e');
    g.add(mesh(b)); return g;
  }

  // Santuario de la mariposa monarca: oyameles cubiertos de mariposas naranjas y la nube que revolotea
  function monarca() {
    const g = tile(Array(6).fill('forest'), 914, { forest: { top: '#6f8f5a', side: '#5a7a48' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(914);
    for (let i = 0; i < 18; i++) { const x = (r() - .5) * 1.6, z = (r() - .5) * 1.4; if (inHex(x, z, .86) && Math.abs(x - .05) > .1) monarchFir(b, x, T, z, .9 + r() * .3, r); }
    b.shape('box', V(.05, T - .002, 0), V(.1, .012, 1.4), C('#a8946a'));
    tourists(b, r, 5, () => [.05 + (r() - .5) * .05, (r() - .5) * 1]);
    g.add(mesh(b));
    const fb = new Builder(), rr = rnd(5);
    for (let i = 0; i < 40; i++) butterfly(fb, (rr() - .5) * 1.2, T + .1 + rr() * .4, (rr() - .5) * 1.1, rr() * 6, .8, .022);
    const fl = mesh(fb); g.add(fl);
    g.userData.update = t => { fl.position.y = Math.sin(t * .8) * .03; fl.rotation.y = Math.sin(t * .2) * .2; };
    return g;
  }

  // Pátzcuaro: la Plaza Vasco de Quiroga con casas blancas de zoclo rojo, portales y la fuente con la estatua
  function patzcuaro() {
    const g = tile(Array(6).fill('grass'), 915, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(915);
    for (const [x0, z0, x1, z1] of [[-.6, -.5, .6, -.5], [-.6, .55, .6, .55]]) { const L = x1 - x0; b.shape('box', V(0, T, z0), V(L, .18, .14), C(ADOBE)); b.shape('box', V(0, T, z0 + (z0 < 0 ? .071 : -.071)), V(L, .05, .004), C('#a8432e')); b.gable(0, T + .18, z0, L + .02, .16, .06, C(TEJA), 0); }
    arcos(b, -.55, .55, -.41, 8, .13, ADOBE, { depth: .04 });
    estatua(b, 0, .05, .6, { col: '#8a8478', ped: '#c8bca6' });
    b.shape('cyl12', V(0, T, .05), V(.13, .03, .13), C('#c8bca6')); b.shape('cyl12', V(0, T + .004, .05), V(.11, .03, .11), C('#7fc8d8'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; parkTree(b, Math.cos(a) * .42, .05 + Math.sin(a) * .3, 1.1, r); }
    tourists(b, r, 10, () => { const a = r() * Math.PI * 2; return [Math.cos(a) * .26, .05 + Math.sin(a) * .2]; });
    g.add(mesh(b)); return g;
  }

  // Volcán Paricutín: el volcán negro y el campo de lava que se tragó al pueblo; sólo asoma la torre de la iglesia
  function paricutin() {
    const g = tile(Array(6).fill('grass'), 916, { grass: { top: '#7f8a5a', side: '#646e44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(916);
    volcan(b, r, .3, -.35, .32, .45, { col: '#3a3634', smoke: true });
    for (let i = 0; i < 30; i++) { const x = -.6 + r() * 1, z = -.3 + r() * .8; if (inHex(x, z, .86)) b.shape('ico0', V(x, T - .02, z), V(.08 + r() * .06, .05 + r() * .04, .07), C(['#2a2826', '#3a3634', '#4a4442'][i % 3]), { rot: E(r(), r(), r()) }); }
    // la torre del templo de San Juan Parangaricutiro saliendo de la lava
    const tx = -.25, tz = .2;
    b.shape('box', V(tx, T, tz), V(.1, .32, .1), C('#c8bca6')); b.shape('box', V(tx, T + .32, tz), V(.09, .07, .09), C('#b8ac96'));
    for (const [dx, dz] of [[1, 0], [0, 1]]) b.shape('box', V(tx + dx * .046, T + .33, tz + dz * .046), V(dz ? .04 : .004, .05, dx ? .04 : .004), C('#3a2a1e'));
    b.shape('ico1', V(tx, T + .41, tz), V(.04, .045, .04), C('#b8ac96'));
    b.shape('box', V(tx + .15, T, tz + .05), V(.16, .1, .03), C('#c8bca6'));
    sembrar(b, r, 8, 'pino', (x, z) => z > .55 || x < -.65);
    tourists(b, r, 4, () => [tx + (r() - .5) * .2, tz + .25]);
    g.add(mesh(b)); return g;
  }

  // Tzintzuntzan: las yácatas, basamentos purépechas de planta redonda y rectangular, frente al lago
  function tzintzuntzan() {
    const g = tile(['grass', 'grass', 'grass', 'water', 'water', 'grass'], 917, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(917);
    b.shape('box', V(.1, T, .15), V(1.1, .08, .3), C('#9a8a70'));
    for (let i = 0; i < 5; i++) { const x = -.35 + i * .2, y = T + .08; for (let k = 0; k < 3; k++) b.shape('box', V(x, y + k * .04, .15), V(.15 - k * .03, .04, .22 - k * .03), C(k % 2 ? '#8a7a62' : '#9a8a70')); b.shape('cyl12', V(x, y, .27), V(.07, .1, .07), C('#8a7a62')); }
    for (let i = 0; i < 10; i++) b.shape('box', V(.1, T + i * .008, .4 + i * .03), V(.3, .008, .03), C('#a89a80'));
    tourists(b, r, 6, () => [(r() - .5) * .9, .5 + r() * .15]);
    sembrar(b, r, 6, 'arbol', (x, z) => z < -.1 && z > -.45);
    g.add(mesh(b)); return g;
  }

  // Cascada de Tzaráracua: el agua cae en abanico por la pared de la barranca verde
  function tzararacua() {
    const g = tile(Array(6).fill('grass'), 918, { grass: { top: '#5f9a4a', side: '#4a7a3a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(918);
    for (let i = 0; i < 5; i++) { const x = -.6 + i * .3; b.shape('ico1', V(x, T - .02, -.42), V(.2, .52, .2), C(['#6a7a5a', '#5a6a4a'][i % 2]), { jitter: .1, rand: r }); b.shape('oct1', V(x, T + .4, -.35), V(.14, .06, .1), C('#3f8a3a')); }
    cascada(b, r, 0, -.28, .3, T + .45, { pool: true });
    b.shape('box', V(.0, T - .002, .3), V(.14, .012, .6), C('#5fb3c8'));
    for (let i = 0; i < 10; i++) b.shape('box', V(-.35 + i * .04, T + i * .03, .3 - i * .06), V(.05, .02, .04), C('#a89a80'));
    sembrar(b, r, 12, 'arbol', (x, z) => z > -.15 && Math.abs(x) > .16);
    tourists(b, r, 4, () => [(r() < .5 ? -1 : 1) * (.18 + r() * .05), -.05 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Parque Barranca del Cupatitzio (Uruapan): el nacimiento del río, las fuentes y las cascaditas entre la selva
  function cupatitzio() {
    const g = tile(['water', 'grass', 'grass', 'water', 'grass', 'grass'], 919, { grass: { top: '#5f9a4a', side: '#4a7a3a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(919);
    for (let i = 0; i < 4; i++) { const t = -.5 + i * .3, x = Math.cos(Math.PI / 6) * t, z = Math.sin(Math.PI / 6) * t; b.shape('box', V(x, WY, z), V(.04, .04, .22), C('#f4fbfc'), { rot: E(0, -Math.PI / 6 + Math.PI / 2, 0) }); }
    for (const [x, z] of [[-.3, .35], [.3, -.4]]) { b.shape('cyl12', V(x, T, z), V(.08, .03, .08), C('#d8ccb2')); b.shape('cyl6', V(x, T + .03, z), V(.006, .1, .006), C('#cfeef6')); }
    bar(b, V(-.15, T + .02, -.35), V(.15, T + .02, .25), .05, '#a0703f', .012);
    for (let i = 0; i < 14; i++) { const x = (r() - .5) * 1.6, z = (r() - .5) * 1.4; if (!inHex(x, z, .86) || Math.abs(-Math.sin(Math.PI / 6) * x + Math.cos(Math.PI / 6) * z) < .2) continue; b.shape('trunk', V(x, T, z), V(.02, .14, .02), C('#5a4430')); b.shape('oct1', V(x, T + .17, z), V(.1, .07, .1), C(['#2f6a2f', '#3a7a36', '#4a8a3a'][i % 3]), { sway: .3 }); }
    tourists(b, r, 5, () => [(r() - .5) * .6, .4 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Cuitzeo: el gran lago con su convento agustino fortificado en la orilla y las garzas
  function cuitzeo() {
    const g = tile(['water', 'water', 'water', 'water', 'grass', 'grass'], 920, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(920);
    templo(b, -.05, -.5, 1, 0, { col: '#d8ccb2', trim: '#c4b49a', towers: 1, dome: false });
    b.shape('box', V(.3, T, -.5), V(.3, .16, .26), C('#d8ccb2')); for (let k = 0; k < 6; k++) b.shape('box', V(.18 + k * .05, T + .16, -.37), V(.02, .025, .02), C('#c4b49a'));
    for (let i = 0; i < 6; i++) { const x = -.4 + r() * .9, z = .1 + r() * .5; b.shape('ico1', V(x, WY + .03, z), V(.014, .018, .03), C('#ffffff')); b.shape('box', V(x, WY, z), V(.003, .03, .003), C('#3a3a3a')); }
    for (const [x, z] of [[.2, .3], [-.3, .5]]) lancha(b, x, WY + .006, z, .8, '#2f6fb5');
    sembrar(b, r, 5, 'arbol', (x, z) => z < -.35 && Math.abs(x - .1) > .35);
    g.add(mesh(b)); return g;
  }

  // Tlalpujahua: la iglesia del Carmen medio enterrada por el lodo de la mina, sólo asoman la torre y la fachada
  function tlalpujahua() {
    const g = tile(Array(6).fill('grass'), 921, { grass: { top: '#a89a70', side: '#86784e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(921);
    b.shape('box', V(0, T - .002, -.1), V(1.1, .03, .7), C('#c8b88a'));
    b.shape('box', V(-.1, T + .03, -.15), V(.3, .12, .04), C('#e8dcc4'));
    b.shape('box', V(-.1, T + .03, -.128), V(.08, .08, .006), C('#5a4a3a'));
    b.shape('box', V(.12, T + .03, -.15), V(.1, .32, .1), C('#e8dcc4')); b.shape('box', V(.12, T + .35, -.15), V(.08, .08, .08), C('#d8ccb2'));
    for (const [dx, dz] of [[1, 0], [0, 1]]) b.shape('box', V(.12 + dx * .041, T + .37, -.15 + dz * .041), V(dz ? .035 : .004, .05, dx ? .035 : .004), C('#3a2a1e'));
    b.shape('ico1', V(.12, T + .45, -.15), V(.04, .05, .04), C('#c8553d'));
    // esferas navideñas de colores (la otra fama del pueblo)
    for (let i = 0; i < 8; i++) { const x = -.5 + (i % 4) * .14, z = .4 + Math.floor(i / 4) * .12; b.shape('ico1', V(x, T + .04, z), V(.04, .04, .04), C(['#c8352e', '#2f6fb5', '#e2ae3a', '#3a9a6a'][i % 4])); }
    sembrar(b, r, 10, 'pino', (x, z) => z < -.5 || x > .55);
    tourists(b, r, 5, () => [(r() - .5) * .5, .1 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Lago de Zirahuén: el lago azul entre cerros de pino, con el muelle y las cabañas
  function zirahuen() {
    const g = tile(['water', 'water', 'water', 'water', 'forest', 'forest'], 922, { forest: { top: '#5f8f4a', side: '#4a7a3a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(922);
    for (const [x, z] of [[-.35, -.5], [.05, -.55], [.4, -.45]]) { b.shape('box', V(x, T, z), V(.12, .08, .1), C('#9a6e4a')); b.gable(x, T + .08, z, .14, .12, .06, C('#5a3a2a'), 0); }
    bar(b, V(.0, WY + .01, -.35), V(.0, WY + .01, .0), .05, '#a0703f', .012);
    for (const [x, z, c] of [[.3, .2, '#e8433a'], [-.2, .35, '#f2c230']]) lancha(b, x, WY + .006, z, .5, c);
    sembrar(b, r, 14, 'pino', (x, z) => z < -.4 && Math.abs(x) < .8 && [[-.35, -.5], [.05, -.55], [.4, -.45]].every(([a, c]) => Math.hypot(x - a, z - c) > .1));
    g.add(mesh(b)); return g;
  }

  // Angahuan: el templo de Santiago con la portada mudéjar labrada y el pueblo de trojes de madera
  function angahuan() {
    const g = tile(Array(6).fill('grass'), 923, { grass: { top: '#9a906a', side: '#7a704e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(923);
    templo(b, 0, -.2, 1.2, 0, { col: '#d8ccb2', trim: '#c8a070', towers: 1, dome: false, roof: '#6a5a4a' });
    for (let j = 0; j < 5; j++) for (let k = 0; k < 5; k++) b.shape('box', V(-.08 + k * .04, T + .04 + j * .04, -.2 + .04), V(.03, .03, .006), C((j + k) % 2 ? '#c8a070' : '#e8d8b0'), { rot: E(0, 0, .785) });
    for (let i = 0; i < 8; i++) { const x = -.6 + (i % 4) * .4 + (r() - .5) * .1, z = .25 + Math.floor(i / 4) * .25; if (!inHex(x, z, .86)) continue; b.shape('box', V(x, T, z), V(.13, .09, .1), C('#8a5a3a')); b.gable(x, T + .09, z, .16, .14, .08, C('#6a5a4a'), 0); }
    sembrar(b, r, 8, 'pino', (x, z) => z < -.4 || Math.abs(x) > .55);
    tourists(b, r, 5, () => [(r() - .5) * .4, .05 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Capula: la catrina monumental de barro en la plaza y los puestos de catrinas
  function capula() {
    const g = tile(Array(6).fill('grass'), 924, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(924);
    const catrina = (x, z, sc, col) => { b.shape('cone8', V(x, T, z), V(.06 * sc, .16 * sc, .06 * sc), C(col)); b.shape('box', V(x, T + .1 * sc, z), V(.05 * sc, .07 * sc, .03 * sc), C(col)); b.shape('oct1', V(x, T + .19 * sc, z), V(.026 * sc, .03 * sc, .026 * sc), C('#fbf8f0')); for (const s of [-1, 1]) b.shape('box', V(x + s * .01 * sc, T + .195 * sc, z + .024 * sc), V(.01 * sc, .01 * sc, .004 * sc), C('#2a2a2a')); b.shape('cyl12', V(x, T + .22 * sc, z), V(.07 * sc, .008 * sc, .07 * sc), C('#2a2a2a')); for (let k = 0; k < 4; k++) b.shape('oct1', V(x + (k - 1.5) * .025 * sc, T + .235 * sc, z), V(.015 * sc, .015 * sc, .015 * sc), C(['#e84a8a', '#f2c230', '#9b59b6', '#e8433a'][k])); };
    catrina(0, -.15, 3.4, '#9b59b6');
    b.shape('box', V(0, T, -.15), V(.3, .03, .3), C('#d8ccb2'));
    for (const [x, z] of [[-.5, .25], [-.18, .4], [.18, .4], [.5, .25]]) { b.shape('box', V(x, T, z), V(.22, .05, .1), C('#a0703f')); for (let k = 0; k < 3; k++) catrina(x - .06 + k * .06, z, .55, ['#e8433a', '#2f6fb5', '#3a9a6a'][k]); }
    templo(b, .5, -.5, .6, 0, { col: '#e8dcc4', towers: 1, dome: false });
    tourists(b, r, 8, () => [(r() - .5) * 1, .1 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Santa Clara del Cobre: la plaza con el cazo de cobre gigante, los portales y las tiendas de cobre
  function santaClara() {
    const g = tile(Array(6).fill('grass'), 925, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(925);
    b.shape('cyl12', V(0, T, 0), V(.1, .06, .1), C('#8a8478'));
    b.shape('cyl12', V(0, T + .06, 0), V(.26, .1, .26), C(COBRE)); b.shape('cyl12', V(0, T + .16, 0), V(.27, .015, .27), C(COBRE2)); b.shape('cyl12', V(0, T + .165, 0), V(.24, .01, .24), C('#7a3a1a'));
    for (const s of [-1, 1]) b.shape('box', V(s * .28, T + .12, 0), V(.06, .02, .03), C(COBRE2));
    arcos(b, -.7, .7, -.5, 9, .14, ADOBE, { depth: .05 });
    b.shape('box', V(0, T, -.6), V(1.4, .2, .14), C(ADOBE)); b.gable(0, T + .2, -.6, 1.42, .16, .05, C(TEJA), 0);
    for (let i = 0; i < 8; i++) { const x = -.6 + i * .17, z = .5; if (!inHex(x, z, .86)) continue; b.shape(i % 2 ? 'ico1' : 'cyl12', V(x, T + (i % 2 ? .04 : 0), z), V(.04, .04, .04), C(COBRE)); }
    sembrar(b, r, 6, 'arbol', (x, z) => Math.hypot(x, z) > .4 && z > -.35 && z < .4);
    tourists(b, r, 8, () => { const a = r() * Math.PI * 2; return [Math.cos(a) * .36, Math.sin(a) * .3]; });
    g.add(mesh(b)); return g;
  }

  return {
    aguacate, guitarras, cobre, pinas, muebles, uarhukua,
    acueducto, catedral, janitzio, monarca, patzcuaro, paricutin, tzintzuntzan, tzararacua,
    cupatitzio, cuitzeo, tlalpujahua, zirahuen, angahuan, capula, santaClara,
  };
});
