// Coahuila: medianos y pro. Se registra como «coah».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, house, cow, saguaro, barrel, nopal } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const DESIERTO = { grass: { top: '#d8c090', side: '#b8a070' } };
const YESO = { grass: { top: '#f4f0e6', side: '#d8d2c4' } };
const SARAPE = ['#c8352e', '#f2c230', '#2f6fb5', '#3a9a6a', '#e84a8a', '#f07a1a', '#9b59b6', '#2a2a2a'];

registrar('coah', ctx => {
  const { tile, mesh, T } = ctx;
  const { parkTree, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, volcan, laguna, estatua, lancha, faro, sembrar, barranca } = estadoKit(T);
  const WY = T * .35;
  // dinosaurio de esqueleto o de bulto: cuerpo, cuello largo, cola y patas
  const dino = (b, x, z, sc, col, rot = 0) => { const c = Math.cos(rot), s = Math.sin(rot), P = (f, sd = 0) => [x + s * f + c * sd, z + c * f - s * sd]; b.shape('ico1', V(x, T + .09 * sc, z), V(.06 * sc, .05 * sc, .1 * sc), C(col), { rot: E(0, rot, 0) }); for (const [f, sd] of [[-.05, -.03], [-.05, .03], [.05, -.03], [.05, .03]]) { const [px, pz] = P(f * sc, sd * sc); b.shape('box', V(px, T, pz), V(.02 * sc, .07 * sc, .02 * sc), C(col)); } const [n0x, n0z] = P(.08 * sc), [n1x, n1z] = P(.14 * sc); bar(b, V(n0x, T + .11 * sc, n0z), V(n1x, T + .22 * sc, n1z), .025 * sc, col); b.shape('ico1', V(n1x, T + .23 * sc, n1z), V(.025 * sc, .02 * sc, .035 * sc), C(col), { rot: E(0, rot, 0) }); const [t0x, t0z] = P(-.09 * sc), [t1x, t1z] = P(-.22 * sc); bar(b, V(t0x, T + .09 * sc, t0z), V(t1x, T + .03 * sc, t1z), .02 * sc, col); };

  // ================= MEDIANOS =================

  // sarapes de Saltillo: el taller de telar y la tienda con los sarapes de franjas de colores encendidos
  function sarapes(seed = 2801) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, 0, T, -.45, .65, .2, .15, '#e8d8b8', { rot: 0, wins: 3, roof: '#a8432e' });
    for (let i = 0; i < 2; i++) { const x = -.3 + i * .55; for (const s of [-1, 1]) for (const dz of [-.06, .06]) b.shape('box', V(x + s * .08, T, -.15 + dz), V(.012, .15, .012), C('#8a6a4a')); b.shape('box', V(x, T + .07, -.15), V(.16, .006, .12), C(SARAPE[i])); person(b, x, T, -.02, '#fbf6ec'); }
    for (const z of [.15, .45]) { for (const x of [-.55, .55]) b.shape('box', V(x, T, z), V(.012, .24, .012), C('#8a6a4a')); b.shape('box', V(0, T + .23, z), V(1.1, .004, .004), C('#d9c8a8')); for (let i = 0; i < 6; i++) { const x = -.42 + i * .17; for (let k = 0; k < 6; k++) b.shape('box', V(x, T + .06 + k * .028, z), V(.13, .028, .006), C(SARAPE[(i + k * 3) % 8]), { sway: .3 }); } }
    g.add(mesh(b)); return g;
  }

  // pan de pulque: la panadería con el horno de leña y las charolas del pan de pulque rosado
  function panPulque(seed = 2802) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.15, T, -.42, .5, .2, .14, '#f2e6cc', { rot: 0, wins: 2 });
    b.shape('cyl12', V(.4, T, -.3), V(.12, .08, .12), C('#a85a3a')); b.shape('ico2', V(.4, T + .08, -.3), V(.12, .08, .12), C('#b8643a')); smoke(b, .4, T + .18, -.3, r, 3);
    for (const [x, z] of [[-.35, .05], [0, .05], [.35, .1], [-.2, .38], [.15, .38]]) { b.shape('box', V(x, T, z), V(.22, .06, .12), C('#a0703f')); for (let k = 0; k < 6; k++) b.shape('oct1', V(x - .07 + (k % 3) * .07, T + .065, z - .03 + Math.floor(k / 3) * .06), V(.025, .016, .025), C(['#e8b0a0', '#d89a7a', '#e8c890'][k % 3])); }
    people(b, 5, r, i => [[-.35, .18], [.05, .18], [.3, .25], [-.2, .52], [.5, -.1, true]][i]);
    g.add(mesh(b)); return g;
  }

  // mina de carbón (Región Carbonífera): el tiro con su castillete, la banda transportadora y los montones de carbón
  function minaCarbon(seed = 2803) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#9a9080', side: '#7a7060' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(b, V(-.3 + dx * .08, T, -.3 + dz * .08), V(-.3, T + .4, -.3), .014, '#5a5a62');
    b.shape('cyl12', V(-.3, T + .4, -.3), V(.06, .015, .06), C('#3a3a3a'), { rot: E(Math.PI / 2, 0, 0) });
    bar(b, V(-.15, T + .1, -.2), V(.35, T + .3, .1), .04, '#6a6a72'); for (let k = 0; k < 6; k++) b.shape('box', V(-.1 + k * .08, T + .12 + k * .03, -.17 + k * .05), V(.03, .015, .03), C('#1a1a1a'));
    for (const [x, z, s] of [[.4, .2, .14], [.15, .4, .1]]) b.shape('cone8', V(x, T, z), V(s, s * .8, s), C('#1f1f22'));
    b.shape('box', V(.35, T, -.4), V(.24, .14, .16), C('#8a6a5a')); b.gable(.35, T + .14, -.4, .26, .18, .06, C('#5a5a62'), 0);
    people(b, 3, r, i => [[-.1, .1], [.0, .25], [-.45, .0]][i].concat([true]));
    for (let i = 0; i < 3; i++) b.shape('ico1', V(-.1 + i * .1, T + .065, .1 + (i % 2) * .15), V(.012, .008, .012), C('#f2c230'));
    g.add(mesh(b)); return g;
  }

  // algodonal (Comarca Lagunera): las matas con las motas blancas de algodón, la pizca y las pacas
  function algodon(seed = 2804) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#b89a6a', side: '#987a4e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.7; z <= .3; z += .125) { const hw = halfW(z, .88) - .05; for (let x = -hw; x <= hw; x += .125) { b.shape('box', V(x, T, z), V(.045, .05, .04), C('#5a7a3a')); b.shape('box', V(x + (r() - .5) * .02, T + .05, z), V(.025, .02, .02), C('#fbfbf8')); } }
    for (let k = 0; k < 4; k++) b.shape('box', V(-.3 + k * .15, T, .55), V(.12, .08, .1), C('#f4f0e6'));
    people(b, 4, r, i => [[-.3, -.2, true], [.1, -.4, true], [.3, .1, true], [-.5, .45]][i]);
    g.add(mesh(b)); return g;
  }

  // melonar: las guías con los melones en el suelo, las cajas y el camión de la cosecha
  function melonar(seed = 2805) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#b89a6a', side: '#987a4e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.7; z <= .3; z += .14) { const hw = halfW(z, .88) - .05; b.shape('box', V(0, T, z), V(hw * 2, .015, .06), C('#5a8a3a')); for (let x = -hw + .05; x < hw; x += .14) b.shape('ico0', V(x + (r() - .5) * .04, T + .02, z + (r() - .5) * .04), V(.028, .022, .022), C(['#d8c080', '#c8b070'][Math.floor(r() * 2)])); }
    b.shape('box', V(.3, T + .03, .5), V(.12, .07, .26), C('#2f6fb5')); b.shape('box', V(.3, T + .1, .4), V(.11, .05, .07), C('#cfe6ee')); for (let k = 0; k < 6; k++) b.shape('ico0', V(.27 + (k % 2) * .06, T + .1, .52 + Math.floor(k / 2) * .04), V(.02, .018, .018), C('#d8c080'));
    people(b, 3, r, i => [[-.2, .45, true], [0, .0, true], [-.4, -.3, true]][i]);
    g.add(mesh(b)); return g;
  }

  // establo lechero (La Laguna): las vacas Holstein en sus corrales con techo de sombra, los silos y la ordeña
  function establo(seed = 2806) {
    const g = tile(Array(6).fill('grass'), seed, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (const z of [-.3, .1]) { b.shape('box', V(-.1, T + .14, z), V(.8, .01, .22), C('#c8ccd0')); for (const x of [-.48, -.1, .28]) for (const s of [-1, 1]) b.shape('box', V(x, T, z + s * .1), V(.012, .14, .012), C('#8a9098')); for (let i = 0; i < 6; i++) { const x = -.42 + i * .12; b.shape('box', V(x, T + .02, z), V(.035, .03, .07), C('#f4f2ee')); b.shape('box', V(x, T + .036, z), V(.036, .015, .03), C('#1a1a1a')); } }
    for (const x of [.45, .58]) { b.shape('cyl12', V(x, T, -.1), V(.05, .3, .05), C('#c8ccd0')); b.shape('ico2', V(x, T + .3, -.1), V(.05, .04, .05), C('#a8b0b8')); }
    b.shape('box', V(.3, T, .45), V(.24, .12, .14), C('#fbf6ec'));
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // Pozas de Cuatro Ciénegas: las pozas azul turquesa en medio del desierto, con sus estromatolitos
  function cuatroCienegas() {
    const g = tile(Array(6).fill('grass'), 2811, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2811);
    for (const [x, z, rx, rz] of [[-.2, -.1, .25, .18], [.3, .2, .16, .12], [-.35, .35, .1, .08]]) { b.shape('cyl12', V(x, T - .002, z), V(rx + .03, .014, rz + .03), C('#e8e0c8')); b.shape('cyl12', V(x, T, z), V(rx, .014, rz), C('#2fb0c8')); b.shape('cyl12', V(x, T + .002, z), V(rx * .5, .014, rz * .5), C('#1a7aa0')); for (let k = 0; k < 4; k++) b.shape('cyl12', V(x + (r() - .5) * rx, T + .005, z + (r() - .5) * rz), V(.02, .01, .02), C('#8a7a5a')); }
    b.shape('box', V(.1, T + .02, -.1), V(.3, .006, .04), C('#a0703f'));
    sembrar(b, r, 10, 'sahuaro', (x, z) => r() < .4); sembrar(b, r, 8, 'maguey', () => true);
    tourists(b, r, 4, () => [.1 + (r() - .5) * .3, -.05]);
    g.add(mesh(b)); return g;
  }

  // Dunas de yeso de Cuatro Ciénegas: las dunas blancas como nieve, de cristales de yeso, con la sierra detrás
  function dunasYeso() {
    const g = tile(Array(6).fill('grass'), 2812, YESO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2812);
    for (let i = 0; i < 8; i++) { const x = (r() - .5) * 1.2, z = (r() - .5) * 1; b.shape('ico2', V(x, T - .01, z), V(.2 + r() * .1, .12 + r() * .06, .14), C(['#fbfaf6', '#ecE6da', '#f2eee4'][i % 3]), { rot: E(0, r() * 3, 0) }); }
    for (let i = 0; i < 6; i++) b.shape('cone6', V(-.6 + i * .25, T, -.65), V(.14, .28, .1), C(['#b8a088', '#a89078'][i % 2]));
    sembrar(b, r, 4, 'maguey', () => r() < .5);
    tourists(b, r, 4, () => [(r() - .5) * .5, .2 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Dunas de Bilbao: las dunas doradas de arena en el desierto de Viesca, con las huellas y los ciclistas
  function dunasBilbao() {
    const g = tile(Array(6).fill('grass'), 2813, { grass: { top: '#e8c890', side: '#c8a870' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2813);
    for (let i = 0; i < 6; i++) { const x = -.5 + (i % 3) * .5, z = -.35 + Math.floor(i / 3) * .5; b.shape('ico2', V(x, T - .02, z), V(.3, .2, .2), C(['#d8b070', '#e0bc80', '#c8a060'][i % 3]), { rot: E(0, .3, 0) }); b.shape('box', V(x + .05, T + .1, z), V(.3, .01, .02), C('#f6dcb0'), { rot: E(0, .3, .2) }); }
    for (let i = 0; i < 2; i++) { const x = -.1 + i * .3, z = .1; b.shape('box', V(x, T + .05, z), V(.05, .015, .1), C('#c8352e')); person(b, x, T + .06, z, '#2a2a2a'); }
    sembrar(b, r, 3, 'sahuaro', (x, z) => r() < .3);
    g.add(mesh(b)); return g;
  }

  // Catedral de Saltillo: la fachada churrigueresca de cantera con su torre alta y la Plaza de Armas
  function catedral() {
    const g = tile(Array(6).fill('grass'), 2814, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2814);
    templo(b, 0, -.25, 1.6, 0, { col: '#d8c8a8', trim: '#c8b090', towers: 1, domeCol: '#c8b090', tall: 1.1 });
    for (let j = 0; j < 6; j++) for (let k = 0; k < 4; k++) b.shape(j % 2 ? 'oct1' : 'box', V(-.1 + k * .066, T + .04 + j * .055, -.25 + .05), V(.024, .024, .008), C('#e8dcc0'));
    b.shape('box', V(0, T - .002, .3), V(.9, .012, .4), C('#ddd2bc'));
    b.shape('cyl12', V(0, T, .3), V(.1, .04, .1), C('#d8ccb2')); b.shape('cyl12', V(0, T + .005, .3), V(.08, .04, .08), C('#7fc8d8'));
    tourists(b, r, 8, () => [(r() - .5) * .8, .15 + r() * .35]);
    g.add(mesh(b)); return g;
  }

  // Museo del Desierto: el edificio curvo en el cerro, el dinosaurio de bulto en la entrada y los cactus
  function museoDesierto() {
    const g = tile(Array(6).fill('grass'), 2815, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2815);
    for (let k = 0; k < 8; k++) { const a = Math.PI * (1.1 + k / 7 * .8); b.shape('box', V(Math.cos(a) * .45, T, -.05 + Math.sin(a) * .35), V(.14, .18, .1), C('#c8a888'), { rot: E(0, -a + Math.PI / 2, 0) }); b.shape('box', V(Math.cos(a) * .4, T + .03, -.05 + Math.sin(a) * .31), V(.12, .1, .004), C('#8fb3c9'), { rot: E(0, -a + Math.PI / 2, 0) }); }
    dino(b, .0, .2, 2.4, '#7a8a5a', -.4);
    sembrar(b, r, 8, 'sahuaro', (x, z) => z > .4 || Math.abs(x) > .55); sembrar(b, r, 6, 'maguey', (x, z) => z > .45);
    tourists(b, r, 5, () => [(r() - .5) * .6, .45]);
    g.add(mesh(b)); return g;
  }

  // Parras de la Fuente: los viñedos más antiguos de América, la hacienda vinícola y la capilla del Santo Madero en el cerro
  function parras() {
    const g = tile(Array(6).fill('grass'), 2816, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2816);
    for (let z = -.1; z <= .7; z += .12) { const hw = halfW(z, .88) - .05; for (let x = -hw; x <= hw; x += .16) { b.shape('box', V(x, T, z), V(.01, .08, .01), C('#8a6a4a')); b.shape('box', V(x, T + .05, z), V(.13, .05, .03), C('#5f8f3a'), { sway: .3 }); } }
    b.shape('box', V(-.3, T, -.35), V(.36, .16, .2), C('#e8dcc4')); b.gable(-.3, T + .16, -.35, .38, .22, .07, C('#a8432e'), 0);
    for (let k = 0; k < 4; k++) b.shape('cyl12', V(-.45 + k * .1, T + .03, -.22), V(.03, .06, .03), C('#8a5a3a'), { rot: E(0, 0, Math.PI / 2) });
    b.shape('ico2', V(.4, T - .05, -.45), V(.25, .3, .2), C('#a89070'));
    templo(b, .4, -.45, .5, 0, { col: '#fbf6ec', towers: 1, dome: false, y: T + .22 });
    g.add(mesh(b)); return g;
  }

  // Sierra de Arteaga: el bosque de pinos en la montaña, las cabañas y la nieve en invierno
  function arteaga() {
    const g = tile(Array(6).fill('forest'), 2817, { forest: { top: '#7a9a6a', side: '#5f7a50' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2817);
    for (let i = 0; i < 4; i++) { const x = -.45 + i * .3, z = .05 + (i % 2) * .2; b.shape('box', V(x, T, z), V(.14, .09, .12), C('#9a6e4a')); b.gable(x, T + .09, z, .16, .14, .1, C('#fbfbf8'), 0); smoke(b, x + .04, T + .2, z, r, 1); }
    sembrar(b, r, 22, 'pino', (x, z) => Math.abs(z - .15) > .2);
    for (let i = 0; i < 12; i++) b.shape('oct1', V((r() - .5) * 1.4, T + .005, (r() - .5) * 1.2), V(.06, .008, .05), C('#fbfbf8'));
    g.add(mesh(b)); return g;
  }

  // Presa de la Amistad: la cortina binacional sobre el río Bravo, con el embalse y el monumento
  function presaAmistad() {
    const g = tile(['water', 'water', 'water', 'grass', 'grass', 'grass'], 2818, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2818);
    b.shape('box', V(0, T * .35, -.05), V(1.5, .14, .08), C('#d8d4cc'), { rot: E(0, .3, 0) });
    for (let i = 0; i < 5; i++) b.shape('box', V(-.5 + i * .25, T * .35 + .14, -.05 + (-.5 + i * .25) * -.3), V(.02, .06, .02), C('#c8c4bc'));
    b.shape('box', V(.1, T * .35 + .14, -.08), V(.04, .14, .04), C('#e8e2d6'));
    sembrar(b, r, 8, 'sahuaro', (x, z) => z < -.2); sembrar(b, r, 4, 'maguey', (x, z) => z < -.3);
    lancha(b, .1, WY + .006, .4, .5, '#fbf6ec');
    g.add(mesh(b)); return g;
  }

  // Misión de San Bernardo (Guerrero): el gran templo en ruinas de piedra rojiza, muros sin techo de orillas rotas, la portada con su arco y los mezquites
  function sanBernardo(seed = 2819) {
    const g = tile(Array(6).fill('grass'), seed, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const ST = ['#c89a78', '#b88a68', '#d0a888', '#a87a5a'];
    // un muro de sillares: tramos de alto distinto para que la orilla de arriba se vea quebrada
    const muro = (x0, z0, x1, z1, h, t = .035) => {
      const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L / .05)), a = Math.atan2(x1 - x0, z1 - z0);
      for (let i = 0; i < n; i++) { const f = (i + .5) / n, hh = h * (.65 + .35 * Math.abs(Math.sin(i * 1.7 + x0 * 9))) ; b.shape('box', V(x0 + (x1 - x0) * f, T, z0 + (z1 - z0) * f), V(t, hh, L / n + .002), C(ST[i % 4]), { rot: E(0, a, 0) }); }
    };
    // la nave en cruz: muros largos, crucero y ábside
    const cx = -.05, cz = -.2;
    muro(cx - .13, cz + .25, cx - .13, cz - .2, .28); muro(cx + .13, cz + .25, cx + .13, cz - .2, .26);
    muro(cx - .3, cz - .2, cx - .13, cz - .2, .22); muro(cx + .13, cz - .2, cx + .3, cz - .2, .2);
    muro(cx - .3, cz - .2, cx - .3, cz - .38, .2); muro(cx + .3, cz - .2, cx + .3, cz - .38, .18);
    muro(cx - .3, cz - .38, cx - .13, cz - .38, .2); muro(cx + .13, cz - .38, cx + .3, cz - .38, .2);
    muro(cx - .13, cz - .38, cx - .1, cz - .5, .24); muro(cx + .13, cz - .38, cx + .1, cz - .5, .24); muro(cx - .1, cz - .5, cx + .1, cz - .5, .26);
    // el arranque de la cúpula sobre el crucero: el tambor roto con huecos de ventana
    for (let k = 0; k < 10; k++) { if (k === 3 || k === 7) continue; const a = k / 10 * 6.28; b.shape('box', V(cx + Math.cos(a) * .1, T + .26, cz - .29 + Math.sin(a) * .1), V(.06, .05 + (k % 3) * .02, .03), C(ST[k % 4]), { rot: E(0, -a + Math.PI / 2, 0) }); }
    for (const [x, z] of [[-.13, -.2], [.13, -.2], [-.13, -.38], [.13, -.38]]) b.shape('box', V(cx + x, T, cz - .09 + z * 0 + (z + .29)), V(.05, .28, .05), C(ST[1]));
    // la portada: muro alto al frente con la puerta de arco, la ventana del coro y su remate
    const fz = cz + .26;
    b.shape('box', V(cx - .11, T, fz), V(.08, .36, .05), C(ST[2])); b.shape('box', V(cx + .11, T, fz), V(.08, .34, .05), C(ST[0]));
    b.shape('box', V(cx, T + .2, fz), V(.14, .14, .05), C(ST[2]));
    for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI; b.shape('box', V(cx + Math.cos(a) * .065, T + .14 + Math.sin(a) * .06, fz + .026), V(.022, .022, .006), C('#e0b898'), { rot: E(0, 0, a) }); }
    b.shape('box', V(cx, T + .27, fz + .026), V(.04, .05, .004), C('#5a4030'));
    b.shape('box', V(cx, T + .34, fz), V(.1, .04, .05), C(ST[3]));
    for (const s of [-1, 1]) b.shape('cyl6', V(cx + s * .1, T + .02, fz + .03), V(.012, .17, .012), C('#d8b090'));
    // piedras caídas, el muro bajo del atrio y los mezquites, gobernadoras y nopales
    for (let i = 0; i < 12; i++) { const x = cx + (r() - .5) * .8, z = cz + (r() - .5) * .9; if (!inHex(x, z, .84)) continue; b.shape('box', V(x, T, z), V(.05, .025, .035), C(ST[i % 4]), { rot: E(0, r() * 3, r() * .3) }); }
    for (let x = -.45; x <= .35; x += .06) if (Math.abs(x - cx) > .08) b.shape('box', V(x, T, .32), V(.06, .03 + r() * .02, .03), C(ST[Math.floor(r() * 4)]));
    for (let i = 0; i < 9; i++) { const x = (r() - .5) * 1.6, z = (r() - .5) * 1.4; if (!inHex(x, z, .86) || (Math.abs(x - cx) < .45 && z < .4 && z > -.75)) continue; if (i % 3) { b.shape('trunk', V(x, T, z), V(.012, .07, .012), C('#5a4a36')); b.shape('oct1', V(x, T + .09, z), V(.08, .04, .08), C('#7a8a4a'), { sway: .3 }); } else nopal(b, x, T, z, 1, r); }
    tourists(b, r, 4, () => [cx + (r() - .5) * .25, .4 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Maderas del Carmen: las montañas de roca con bosque arriba, el desierto abajo y el oso negro
  function maderasCarmen() {
    const g = tile(Array(6).fill('grass'), 2820, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2820);
    for (let i = 0; i < 5; i++) { const x = -.6 + i * .3; b.shape('box', V(x, T, -.45), V(.28, .45 + r() * .15, .25), C(['#c8946a', '#b8845a', '#d8a47a'][i % 3])); b.shape('box', V(x, T + .2, -.45), V(.282, .02, .252), C('#a8744a')); }
    for (let i = 0; i < 8; i++) fir(b, -.6 + r() * 1.2, T + .5, -.45 + (r() - .5) * .15, .6, r);
    b.shape('ico1', V(.1, T + .035, .1), V(.04, .035, .07), C('#2a2420')); b.shape('ico1', V(.1, T + .05, .16), V(.025, .025, .03), C('#2a2420'));
    sembrar(b, r, 8, 'maguey', (x, z) => z > -.2); sembrar(b, r, 4, 'sahuaro', (x, z) => z > .2);
    g.add(mesh(b)); return g;
  }

  // Teleférico de Torreón: la cabina que sube del centro al Cerro de las Noas con su Cristo
  function telefericoTorreon() {
    const g = tile(Array(6).fill('grass'), 2821, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2821);
    b.shape('ico2', V(-.35, T - .1, -.4), V(.4, .45, .3), C('#b8a07a'));
    const W = '#f4f2ec';
    b.shape('cone8', V(-.35, T + .32, -.4), V(.04, .22, .035), C(W)); b.shape('box', V(-.35, T + .5, -.4), V(.2, .025, .025), C(W)); b.shape('oct1', V(-.35, T + .56, -.4), V(.02, .025, .02), C(W));
    for (let i = 0; i < 14; i++) { const x = (r() - .5) * 1.2, z = .05 + r() * .6; if (inHex(x, z, .86)) house(b, x, T, z, .1, .08, .07 + r() * .05, ['#e8dcc4', '#d8c8a8', '#f6d36b', '#a8c0d0'][i % 4], 0, r); }
    const A = V(.45, T + .15, .35), B = V(-.25, T + .32, -.3);
    b.shape('box', V(A.x, T, A.z), V(.12, .15, .1), C('#e6e0d2'));
    bar(b, A, B, .004, '#3a3a3a');
    g.add(mesh(b));
    const cb = new Builder(); cb.shape('box', V(0, -.06, 0), V(.05, .045, .045), C('#c8352e')); cb.shape('box', V(0, -.03, 0), V(.003, .035, .003), C('#3a3a3a'));
    const cab = mesh(cb); g.add(cab);
    g.userData.update = t => { const k = (Math.sin(t * .3) + 1) / 2; cab.position.lerpVectors(A, B, k); };
    return g;
  }

  // Canal de la Perla: el viejo canal subterráneo de Torreón, con sus bóvedas de ladrillo y el agua iluminada
  function canalPerla() {
    const g = tile(Array(6).fill('grass'), 2822, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2822);
    const L = '#b8643a';
    b.shape('box', V(0, T - .002, 0), V(.2, .014, 1.5), C('#4fa0b8'));
    for (const s of [-1, 1]) b.shape('box', V(s * .14, T, 0), V(.08, .02, 1.5), C('#c8bca6'));
    for (let i = 0; i < 6; i++) { const z = -.55 + i * .22; for (let k = 0; k < 5; k++) { const a0 = k / 5 * Math.PI, a1 = (k + 1) / 5 * Math.PI; bar(b, V(Math.cos(a0) * .2, T + Math.sin(a0) * .2, z), V(Math.cos(a1) * .2, T + Math.sin(a1) * .2, z), .03, L, .06); } b.shape('oct1', V(0, T + .17, z + .1), V(.012, .012, .012), C('#fff1b8')); }
    for (const s of [-1, 1]) b.shape('box', V(s * .42, T, 0), V(.3, .18, 1.4), C('#e8dcc4'));
    tourists(b, r, 6, () => [(r() < .5 ? -1 : 1) * .13, (r() - .5) * 1.1]);
    g.add(mesh(b)); return g;
  }

  // Rincón Colorado: los paleontólogos desenterrando huesos de dinosaurio entre los cerros rojizos del desierto
  function rinconColorado() {
    const g = tile(Array(6).fill('grass'), 2823, { grass: { top: '#c8946a', side: '#a8744a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2823);
    for (let i = 0; i < 4; i++) b.shape('box', V(-.55 + i * .35, T, -.5), V(.3, .2 + r() * .1, .2), C(['#b8744a', '#c8845a', '#a8643a'][i % 3]));
    b.shape('box', V(0, T - .002, .05), V(.5, .012, .35), C('#a8744a'));
    for (let k = 0; k < 8; k++) b.shape('box', V(-.2 + k * .05, T + .006, .0 + Math.sin(k) * .04), V(.04, .012, .015), C('#f2e8d4'), { rot: E(0, k * .3, 0) });
    b.shape('ico0', V(.2, T + .015, .1), V(.05, .02, .04), C('#f2e8d4'));
    for (const [x0, z0, x1, z1] of [[-.25, -.12, .25, -.12], [-.25, .22, .25, .22]]) bar(b, V(x0, T + .02, z0), V(x1, T + .02, z1), .003, '#f2c230');
    for (let i = 0; i < 3; i++) person(b, -.15 + i * .15, T, .3, '#d8c8a0', true);
    b.gable(.45, T, .35, .2, .16, .12, C('#3a8a5a'), 0);
    sembrar(b, r, 4, 'maguey', (x, z) => z > .45);
    g.add(mesh(b)); return g;
  }

  // Plaza de Armas de Saltillo: la fuente de las ninfas, el Palacio de Gobierno y los portales
  function plazaArmas() {
    const g = tile(Array(6).fill('grass'), 2824, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2824);
    b.shape('box', V(0, T, -.5), V(.8, .22, .16), C('#d8c8a8')); for (let i = 0; i < 6; i++) b.shape('box', V(-.3 + i * .12, T + .05, -.418), V(.05, .1, .004), C('#5a6a7a'));
    b.shape('cyl12', V(0, T, .05), V(.16, .04, .16), C('#d8ccb2')); b.shape('cyl12', V(0, T + .005, .05), V(.14, .04, .14), C('#7fc8d8'));
    b.shape('cyl12', V(0, T + .04, .05), V(.04, .1, .04), C('#c8bca6')); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; person(b, Math.cos(a) * .06, T + .04, .05 + Math.sin(a) * .06, '#8a8070'); }
    arcos(b, -.65, -.25, .55, 3, .13, '#e8dcc4', { depth: .04 }); arcos(b, .25, .65, .55, 3, .13, '#e8dcc4', { depth: .04 });
    sembrar(b, r, 6, 'arbol', (x, z) => Math.hypot(x, z - .05) > .25 && z > -.35 && z < .4);
    tourists(b, r, 8, () => [(r() - .5) * .9, .05 + r() * .35]);
    g.add(mesh(b)); return g;
  }

  // Cuatro Ciénegas: la plaza del pueblo con la estatua de Carranza, la parroquia y las casas de adobe
  function carranza() {
    const g = tile(Array(6).fill('grass'), 2825, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2825);
    templo(b, 0, -.45, .9, 0, { col: '#e8dcc4', towers: 1, domeCol: '#c8b090' });
    estatua(b, 0, .1, .9, { col: '#5a5a4a', arm: .4 });
    casitas(b, r, -.75, .55, .75, .55, { side: -1, cols: ['#e8d0a8', '#d8c098', '#c8b088'] });
    sembrar(b, r, 6, 'arbol', (x, z) => Math.hypot(x, z - .1) > .22 && z > -.2 && z < .4);
    tourists(b, r, 6, () => [(r() - .5) * .7, .15 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  return {
    sarapes, panPulque, minaCarbon, algodon, melonar, establo,
    cuatroCienegas, dunasYeso, dunasBilbao, catedral, museoDesierto, parras, arteaga, presaAmistad,
    sanBernardo, maderasCarmen, telefericoTorreon, canalPerla, rinconColorado, plazaArmas, carranza,
  };
});
