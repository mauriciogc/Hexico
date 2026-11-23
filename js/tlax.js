// Tlaxcala: medianos y pro. Se registra como «tlax».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, cow, house } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const ROJO = '#b8432e', ROJO2 = '#a83a2a';

registrar('tlax', ctx => {
  const { tile, mesh, T } = ctx;
  const { franja, parkTree, jacaranda, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, volcan, laguna, sembrar } = estadoKit(T);
  const wall = (b, x0, z0, x1, z1, h, col, t = .03) => { const L = Math.hypot(x1 - x0, z1 - z0); b.shape('box', V((x0 + x1) / 2, T, (z0 + z1) / 2), V(t, h, L), C(col), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); };

  // ================= MEDIANOS =================

  // bosque de oyamel con cabañas: claro con cabañas de madera, fogata y leña
  function bosqueCabanas(seed = 501) {
    const g = tile(Array(6).fill('forest'), seed, { forest: { top: '#7fa862', side: '#5f8a4a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (const [x, z, rot] of [[-.25, -.2, .3], [.2, -.3, -.4], [.05, .2, 3]]) { b.shape('box', V(x, T, z), V(.18, .09, .14), C('#9a6e4a'), { rot: E(0, rot, 0) }); b.gable(x, T + .09, z, .2, .17, .09, C('#5a3a2a'), rot); b.shape('box', V(x + Math.sin(rot) * .071, T, z + Math.cos(rot) * .071), V(.035, .06, .004), C('#3a2a1e'), { rot: E(0, rot, 0) }); }
    b.shape('cyl12', V(-.05, T, -.02), V(.05, .015, .05), C('#5a5048')); smoke(b, -.05, T + .05, -.02, r, 2);
    for (let k = 0; k < 3; k++) b.shape('cyl6', V(.35, T + .02 + k * .03, .1), V(.015, .12, .015), C('#8a6a4a'), { rot: E(0, 0, Math.PI / 2) });
    sembrar(b, r, 26, 'pino', (x, z) => Math.hypot(x, z) > .45);
    people(b, 3, r, i => [[-.12, .05], [.02, -.1], [-.15, -.1]][i]);
    g.add(mesh(b)); return g;
  }

  // telar de sarapes (Chiautempan): taller con telares de pedal y sarapes colgados de colores
  function telar(seed = 502) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, 0, T, -.45, .6, .2, .14, '#f2e2c4', { rot: 0, wins: 3 });
    // telares de madera con la tela a medias
    for (const x of [-.3, 0, .3]) { for (const s of [-1, 1]) for (const dz of [-.06, .06]) b.shape('box', V(x + s * .07, T, -.1 + dz), V(.012, .14, .012), C('#8a6a4a')); b.shape('box', V(x, T + .07, -.1), V(.14, .006, .12), C(['#c8352e', '#2f6fb5', '#f2c230'][Math.floor(r() * 3)])); b.shape('box', V(x, T + .14, -.1), V(.16, .012, .012), C('#8a6a4a')); person(b, x, T, .0, '#fbf6ec'); }
    // sarapes colgados de un mecate
    for (const x of [-.55, .55]) b.shape('box', V(x, T, .35), V(.012, .22, .012), C('#8a6a4a'));
    b.shape('box', V(0, T + .21, .35), V(1.1, .004, .004), C('#d9c8a8'));
    const S = ['#c8352e', '#2f6fb5', '#f2c230', '#3a8f6a', '#e84a8a', '#f07a1a'];
    for (let i = 0; i < 8; i++) { const x = -.46 + i * .13; for (let k = 0; k < 4; k++) b.shape('box', V(x, T + .07 + k * .035, .35), V(.11, .035, .006), C(S[(i + k) % 6]), { sway: .5 }); }
    people(b, 3, r, i => [[-.3, .55], [.1, .55], [.4, .2]][i]);
    g.add(mesh(b)); return g;
  }

  // troje y milpa: el granero de madera con techo de tejamanil sobre su base de piedra, mazorcas al sol
  function troje(seed = 503) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#b8a46a', side: '#94834e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(-.2, T, -.25), V(.26, .05, .22), C('#8a8478'));
    b.shape('box', V(-.2, T + .05, -.25), V(.24, .14, .2), C('#9a6e4a'));
    for (let k = 0; k < 5; k++) b.shape('box', V(-.2, T + .06 + k * .028, -.149), V(.24, .006, .004), C('#7a5a3a'));
    b.gable(-.2, T + .19, -.25, .3, .26, .12, C('#7a6a5a'), 0);
    // mazorcas secándose en un petate y la milpa alrededor
    b.shape('box', V(.25, T, -.15), V(.3, .006, .2), C('#d8c090'));
    for (let k = 0; k < 18; k++) b.shape('box', V(.13 + (k % 6) * .045, T + .012, -.22 + Math.floor(k / 6) * .07), V(.014, .014, .04), C(['#f2c230', '#e8a030', '#9a3a5a', '#2a2a4a'][Math.floor(r() * 4)]), { rot: E(0, r() * .5, 0) });
    for (let z = .1; z <= .75; z += .1) { const hw = halfW(z, .88) - .05; for (let x = -hw; x <= hw; x += .1) { b.shape('box', V(x, T, z), V(.01, .16 + r() * .05, .01), C('#7f9a3e'), { sway: .5 }); b.shape('cone4', V(x + .01, T + .1, z), V(.04, .006, .01), C('#8faa4a'), { rot: E(0, r() * 3, 1.2), sway: .7 }); } }
    people(b, 2, r, i => [[.25, -.32, true], [-.4, .0, true]][i]);
    g.add(mesh(b)); return g;
  }

  // ganadería de toros de lidia: potrero con toros negros, la placita de tientas y el casco
  function ganaderia(seed = 504) {
    const g = tile(Array(6).fill('grass'), seed, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // placita de tientas: ruedo de arena con barrera roja y blanca
    const px = .25, pz = .15;
    b.shape('cyl12', V(px, T - .002, pz), V(.26, .012, .26), C('#d8b878'));
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; b.shape('box', V(px + Math.cos(a) * .27, T, pz + Math.sin(a) * .27), V(.012, .06, .1), C(i % 2 ? ROJO : '#fbf6ec'), { rot: E(0, -a, 0) }); }
    // casco y toros
    casa(b, -.35, T, -.45, .4, .18, .12, '#f2e6cc', { rot: 0, wins: 3 });
    const bull = (x, z, rot) => { const c = Math.cos(rot), s = Math.sin(rot); for (const [f, sd] of [[-.03, -.013], [-.03, .013], [.03, -.013], [.03, .013]]) b.shape('box', V(x + s * f + c * sd, T, z + c * f - s * sd), V(.009, .03, .009), C('#1a1a1a')); b.shape('box', V(x, T + .028, z), V(.04, .036, .085), C('#1f1c1a'), { rot: E(0, rot, 0) }); b.shape('box', V(x + s * .05, T + .04, z + c * .05), V(.026, .026, .03), C('#1f1c1a'), { rot: E(0, rot, 0) }); for (const sd of [-1, 1]) b.shape('cone4', V(x + s * .055 + c * sd * .016, T + .055, z + c * .055 - s * sd * .016), V(.005, .025, .005), C('#efe4cc'), { rot: E(0, rot, sd * .8) }); };
    for (let i = 0; i < 5; i++) bull(-.6 + i * .14 + r() * .04, -.1 + (i % 2) * .2, r() * 6);
    bull(px, pz, 1.2); person(b, px - .08, T, pz + .05, '#f2c230', true);
    for (const [x0, z0, x1, z1] of [[-.75, .45, -.05, .45], [-.05, .45, -.05, -.25]]) wall(b, x0, z0, x1, z1, .04, '#8a6a4a', .012);
    sembrar(b, r, 4, 'arbol', (x, z) => z > .5 || x > .6);
    g.add(mesh(b)); return g;
  }

  // rebaño y trasquila: corral con borregos, la lana en costales y la casa del pastor
  function trasquila(seed = 505) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#a8b47a', side: '#86925e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (const [x0, z0, x1, z1] of [[-.5, -.4, .3, -.4], [.3, -.4, .3, .2], [.3, .2, -.5, .2], [-.5, .2, -.5, -.4]]) wall(b, x0, z0, x1, z1, .05, '#8a6a4a', .012);
    for (let i = 0; i < 14; i++) { const x = -.45 + r() * .7, z = -.35 + r() * .5, rot = r() * 6, c = Math.cos(rot), sn = Math.sin(rot); b.shape('box', V(x, T + .012, z), V(.035, .03, .05), C(r() < .85 ? '#f4efe4' : '#5a4a3a'), { rot: E(0, rot, 0) }); b.shape('box', V(x + sn * .03, T + .025, z + c * .03), V(.018, .02, .02), C('#2a2420'), { rot: E(0, rot, 0) }); }
    for (let k = 0; k < 4; k++) b.shape('box', V(.45 + (k % 2) * .08, T, -.2 + Math.floor(k / 2) * .08), V(.07, .06, .06), C('#efe8da'));
    casa(b, .45, T, .45, .26, .16, .1, '#e8d2b0', { rot: Math.PI, wins: 2 });
    person(b, .35, T, -.05, '#3b6e8f', true); person(b, -.6, T, .35, '#c8352e', true);
    b.shape('cone4', V(-.68, T, .4), V(.012, .03, .012), C('#3a3a3a')); // el perro
    sembrar(b, r, 5, 'maguey', (x, z) => z > .3 && x < .2);
    g.add(mesh(b)); return g;
  }

  // panadería de pan de fiesta: horno de leña, charolas de pan y la vitrina
  function panaderia(seed = 506) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.15, T, -.4, .5, .2, .14, '#f6d36b', { rot: 0, wins: 2 });
    b.shape('cyl12', V(.4, T, -.3), V(.12, .08, .12), C('#a85a3a')); b.shape('ico2', V(.4, T + .08, -.3), V(.12, .08, .12), C('#b8643a')); b.shape('box', V(.4, T + .05, -.18), V(.06, .05, .02), C('#2a1e18')); smoke(b, .4, T + .18, -.3, r, 3);
    // mesas con charolas de pan: conchas, roscas y panes de fiesta
    for (const [x, z] of [[-.35, .05], [0, .05], [.35, .1], [-.2, .38], [.15, .38]]) { b.shape('box', V(x, T, z), V(.22, .06, .12), C('#a0703f')); for (let k = 0; k < 6; k++) b.shape(k % 3 ? 'oct1' : 'cyl6', V(x - .07 + (k % 3) * .07, T + .065, z - .03 + Math.floor(k / 3) * .06), V(.024, .014, .024), C(['#e8b86a', '#d89a4a', '#f2d8a0'][k % 3])); }
    people(b, 5, r, i => [[-.35, .18], [.05, .18], [.3, .25], [-.2, .52], [.5, -.1, true]][i]);
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // Cacaxtla: el Gran Basamento con sus cuartos y pórticos, la cubierta enorme de lámina sobre armaduras, los murales del hombre-pájaro y el jaguar en rojo y azul, el andador de los visitantes y Xochitécatl en la otra loma
  function cacaxtla(seed = 511) {
    const g = tile(Array(6).fill('grass'), seed, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // el basamento: talud de tierra y piedra con sus escalones y los cuartos de adobe encima
    b.shape('frustum4', V(0, T, -.08), V(.82, .12, .6), C('#b8a07a'));
    const y = T + .12;
    for (const [x, z, w, d] of [[-.25, -.22, .14, .18], [-.05, -.24, .16, .16], [.18, -.22, .14, .18], [-.28, .06, .1, .16], [.25, .06, .12, .14]]) { b.shape('box', V(x, y, z), V(w, .06, d), C('#a8906a')); b.shape('box', V(x, y + .06, z), V(w + .006, .008, d + .006), C('#988058')); }
    for (let i = 0; i < 5; i++) b.shape('box', V(0, T + i * .024, .24 - i * .02), V(.18, .024, .022), C('#c8b088'));
    // los murales: el hombre-pájaro (azul con plumas verdes) y el hombre-jaguar (piel con manchas), sobre fondo rojo
    for (const [x, z, k] of [[-.12, -.13, 0], [.06, -.13, 1], [-.2, .15, 2], [.18, .15, 3]]) {
      b.shape('box', V(x, y, z), V(.12, .08, .006), C('#b8302a'));
      if (k % 2 === 0) { b.shape('box', V(x, y + .015, z + .004), V(.02, .05, .003), C('#2f4ab8')); b.shape('cone4', V(x - .02, y + .05, z + .004), V(.02, .025, .002), C('#3a9a6a'), { rot: E(0, 0, .8) }); b.shape('cone4', V(x + .02, y + .05, z + .004), V(.02, .025, .002), C('#3a9a6a'), { rot: E(0, 0, -.8) }); }
      else { b.shape('box', V(x, y + .015, z + .004), V(.025, .05, .003), C('#e8a840')); for (let j = 0; j < 4; j++) b.shape('box', V(x - .008 + (j % 2) * .016, y + .025 + Math.floor(j / 2) * .02, z + .006), V(.005, .005, .002), C('#2a2a2a')); }
      b.shape('box', V(x, y + .074, z + .004), V(.12, .008, .003), C('#2f6fb5'));
    }
    // el andador de madera con barandal por donde caminan los visitantes
    franja(b, -.36, .2, .36, .2, .05, '#a0703f', { y: y + .01, h: .01 }); for (let k = 0; k < 9; k++) b.shape('box', V(-.34 + k * .085, y + .02, .225), V(.005, .04, .005), C('#6a4a2e'));
    // la cubierta enorme: columnas de acero, armaduras y la lámina en dos aguas muy bajas
    for (const x of [-.48, -.16, .16, .48]) for (const z of [-.44, .0]) b.shape('cyl6', V(x, T, z), V(.012, .55, .012), C('#c4c8cc'));
    for (const x of [-.48, -.16, .16, .48]) { bar(b, V(x, T + .55, -.44), V(x, T + .6, -.22), .012, '#b8bcc2'); bar(b, V(x, T + .6, -.22), V(x, T + .55, .0), .012, '#b8bcc2'); }
    for (const [z0, z1] of [[-.48, -.22], [-.22, .04]]) { const yy0 = z0 < -.3 ? T + .55 : T + .615, yy1 = z0 < -.3 ? T + .615 : T + .55; b.shape('box', V(0, (yy0 + yy1) / 2 + .01, (z0 + z1) / 2), V(1.08, .012, z1 - z0 + .01), C('#e8ecee'), { rot: E(Math.atan2(yy0 - yy1, z1 - z0), 0, 0) }); }
    // Xochitécatl en la otra loma: la pirámide redonda de la Espiral
    b.shape('ico2', V(.5, T - .06, .52), V(.2, .1, .14), C('#a8a070'));
    for (let k = 0; k < 3; k++) b.shape('cyl12', V(.5, T + .02 + k * .025, .52), V(.08 - k * .02, .025, .08 - k * .02), C('#c8b088'));
    tourists(b, r, 7, () => [(r() - .5) * .6, .32 + r() * .1]);
    sembrar(b, r, 8, 'maguey', (x, z) => (z > .4 || Math.abs(x) > .6) && Math.hypot(x - .5, z - .52) > .2);
    g.add(mesh(b)); return g;
  }

  // Xochitécatl: la Pirámide de las Flores y el basamento redondo de la Espiral, en el cerro
  function xochitecatl() {
    const g = tile(Array(6).fill('grass'), 512, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(512);
    stepPyramid(b, -.15, -.15, .6, 4, .07, '#a8906a', { shrink: .76 });
    // la espiral: plataforma circular de anillos
    for (let i = 0; i < 4; i++) b.shape('cyl12', V(.42, T + i * .035, .3), V(.22 - i * .045, .035, .22 - i * .045), C(i % 2 ? '#b8a07a' : '#a8906a'));
    stepPyramid(b, -.45, .4, .2, 2, .04, '#9c8460', { stairs: false, temple: false });
    tourists(b, r, 8, () => [(r() - .5) * .9, .25 + r() * .4]);
    sembrar(b, r, 8, 'maguey', (x, z) => Math.hypot(x + .15, z + .15) > .5 && Math.hypot(x - .42, z - .3) > .3);
    g.add(mesh(b)); return g;
  }

  // Basílica de Ocotlán: la fachada blanca labrada como encaje, entre torres con bases de ladrillo rojo
  function ocotlan() {
    const g = tile(Array(6).fill('grass'), 513, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(513);
    templo(b, 0, -.12, 1.5, 0, { col: '#fbf8f0', trim: '#fbf8f0', domeCol: '#f2c230', roof: '#c8553d', tall: 1.1 });
    // bases de las torres con ladrillo rojo en escamas y el encaje blanco de la fachada
    for (const s of [-1, 1]) for (let j = 0; j < 7; j++) for (let k = 0; k < 2; k++) b.shape('box', V(s * .195 + (k - .5) * .05, T + .02 + j * .06, -.12 + .058), V(.04, .045, .004), C(j % 2 ? ROJO : ROJO2), { rot: E(0, 0, .785) });
    for (let j = 0; j < 6; j++) for (let k = 0; k < 5; k++) b.shape('box', V(-.1 + k * .05, T + .05 + j * .055, -.12 + .052), V(.03, .03, .004), C('#efe8da'), { rot: E(0, 0, .785) });
    // explanada con escalinata
    b.shape('box', V(0, T - .002, .35), V(.9, .012, .45), C('#ddd2bc'));
    for (let i = 0; i < 3; i++) b.shape('box', V(0, T + i * .012, .1 - i * .03), V(.5, .012, .04), C('#d8ccb2'));
    sembrar(b, r, 6, 'arbol', (x, z) => Math.abs(x) > .5 && z > -.1);
    tourists(b, r, 8, () => [(r() - .5) * .8, .2 + r() * .35]);
    g.add(mesh(b)); return g;
  }

  // Ex convento de San Francisco: el atrio en alto con su rampa, la torre suelta y la capilla abierta
  function conventoFrancisco() {
    const g = tile(Array(6).fill('grass'), 514, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(514);
    b.shape('box', V(-.05, T, -.2), V(.9, .06, .6), C('#cfc4ae'));
    const y = T + .06;
    b.shape('box', V(-.15, y, -.35), V(.5, .2, .18), C('#e8dcc0'));
    b.gable(-.15, y + .2, -.35, .52, .2, .07, C('#a8432e'), 0);
    b.shape('box', V(-.15, y, -.258), V(.07, .1, .006), C('#4a3a2e'));
    // torre separada del templo
    b.shape('box', V(.3, y, -.35), V(.1, .34, .1), C('#e8dcc0')); b.shape('box', V(.3, y + .34, -.35), V(.08, .08, .08), C('#d8c8a6')); b.shape('cone4', V(.3, y + .42, -.35), V(.07, .07, .07), C('#a8432e'));
    // capilla abierta con arcos
    arcos(b, -.45, -.05, -.02, 3, .14, '#efe4cc', { y });
    // la rampa y los árboles del atrio
    b.shape('box', V(.1, T, .3), V(.14, .03, .4), C('#d8ccb2'), { rot: E(-.15, 0, 0) });
    for (const [x, z] of [[-.4, .3], [.4, .35], [.55, -.05], [-.65, .0]]) if (inHex(x, z, .9)) parkTree(b, x, z, 1.05, r);
    tourists(b, r, 6, () => [(r() - .5) * .6, -.15 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Plaza de la Constitución: el Palacio de Gobierno de ladrillo rojo con sus arcos, la fuente y los portales
  function plazaTlaxcala() {
    const g = tile(Array(6).fill('grass'), 515, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(515);
    b.shape('box', V(0, T, -.45), V(1, .24, .2), C(ROJO));
    for (let i = 0; i < 9; i++) { const x = -.42 + i * .105; b.shape('box', V(x, T + .03, -.348), V(.05, .07, .006), C('#efe4cc')); b.shape('box', V(x, T + .14, -.348), V(.04, .05, .006), C('#efe4cc')); }
    b.shape('box', V(0, T + .24, -.45), V(1.02, .02, .22), C('#efe4cc'));
    arcos(b, -.6, .6, .5, 8, .14, '#efe4cc', { depth: .05 });
    b.shape('box', V(0, T, .58), V(1.2, .14, .16), C('#e8b4a0'));
    // la fuente de Santa Cruz y los árboles
    b.shape('cyl12', V(0, T, .05), V(.12, .04, .12), C('#d8ccb2')); b.shape('cyl12', V(0, T + .005, .05), V(.1, .04, .1), C('#7fc8d8')); b.shape('cyl6', V(0, T + .04, .05), V(.02, .12, .02), C('#d8ccb2')); b.shape('cyl12', V(0, T + .16, .05), V(.05, .012, .05), C('#d8ccb2'));
    for (const [x, z] of [[-.45, -.1], [.45, -.1], [-.45, .25], [.45, .25]]) parkTree(b, x, z, 1, r);
    tourists(b, r, 10, () => [(r() - .5) * 1, -.2 + r() * .55]);
    g.add(mesh(b)); return g;
  }

  // Parroquia de San José: la fachada amarilla con ladrillo, su torre y la plaza
  function sanJose() {
    const g = tile(Array(6).fill('grass'), 516, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(516);
    templo(b, 0, -.15, 1.4, 0, { col: '#f2c84a', trim: ROJO, towers: 2, domeCol: '#c8553d' });
    for (let j = 0; j < 5; j++) b.shape('box', V(0, T + .04 + j * .055, -.15 + .057), V(.12, .03, .004), C(j % 2 ? ROJO : '#e8b040'));
    casitas(b, r, -.75, .45, .75, .5, { side: -1 });
    sembrar(b, r, 4, 'jacaranda', (x, z) => Math.abs(x) > .45 && z < .3 && z > -.4);
    tourists(b, r, 8, () => [(r() - .5) * .8, .1 + r() * .25]);
    g.add(mesh(b)); return g;
  }

  // Plaza de Toros Jorge «El Ranchero» Aguilar: el ruedo antiguo con sus tendidos y arcos
  function plazaToros() {
    const g = tile(Array(6).fill('grass'), 517, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(517);
    b.shape('cyl12', V(0, T - .002, 0), V(.32, .014, .32), C('#d8b070'));
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; b.shape('box', V(Math.cos(a) * .33, T, Math.sin(a) * .33), V(.012, .06, .09), C(ROJO), { rot: E(0, -a, 0) }); for (let k = 0; k < 3; k++) b.shape('box', V(Math.cos(a) * (.38 + k * .06), T, Math.sin(a) * (.38 + k * .06)), V(.06, .06 + k * .05, .1), C(k % 2 ? '#efe4cc' : '#e6d8bc'), { rot: E(0, -a, 0) }); b.shape('box', V(Math.cos(a) * .55, T, Math.sin(a) * .55), V(.04, .22, .13), C('#e8dcc0'), { rot: E(0, -a, 0) }); if (i % 2) b.shape('box', V(Math.cos(a) * .572, T + .06, Math.sin(a) * .572), V(.006, .09, .05), C('#5a4a3a'), { rot: E(0, -a, 0) }); }
    for (let i = 0; i < 40; i++) { const a = r() * Math.PI * 2, d = .39 + Math.floor(r() * 3) * .06; b.shape('box', V(Math.cos(a) * d, T + .06 + Math.round((d - .39) / .06) * .05, Math.sin(a) * d), V(.014, .02, .014), C(PEOPLE[i % 8])); }
    person(b, .05, T, .0, '#f2c230'); b.shape('box', V(.08, T + .02, .0), V(.004, .04, .05), C('#c8352e'));
    g.add(mesh(b)); return g;
  }

  // La Malinche: la montaña alta y boscosa, con su cumbre de roca y el albergue al pie
  function malinche() {
    const g = tile(Array(6).fill('grass'), 518, { grass: { top: '#8fae6a', side: '#6f9050' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(518);
    volcan(b, r, 0, -.1, .6, .78, { col: '#6f7f5a', snow: .12 });
    b.shape('cone8', V(0, T + .5, -.1), V(.17, .27, .17), C('#8a7d6e'));
    for (let i = 0; i < 36; i++) { const a = r() * 6.28, d = .3 + r() * .55, x = Math.cos(a) * d, z = -.1 + Math.sin(a) * d * .9; if (!inHex(x, z, .9)) continue; const y = T + Math.max(0, .78 * (1 - d / .6)) * .9; fir(b, x, y - .02, z, .65 + r() * .25, r); }
    b.shape('box', V(.45, T, .5), V(.2, .1, .14), C('#9a6e4a')); b.gable(.45, T + .1, .5, .22, .16, .07, C('#c8553d'), 0);
    tourists(b, r, 3, () => [.3 + r() * .2, .4 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Santuario de luciérnagas (Nanacamilpa): el bosque de oyamel con miles de lucecitas que parpadean
  function luciernagas() {
    const g = tile(Array(6).fill('forest'), 519, { forest: { top: '#4f6f4a', side: '#3a5a3a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(519);
    sembrar(b, r, 30, 'pino', (x, z) => Math.abs(x - z * .3) > .12);
    b.shape('box', V(0, T - .002, 0), V(.12, .012, 1.6), C('#8a7a5a'), { rot: E(0, .3, 0) });
    tourists(b, r, 5, () => { const t = (r() - .5) * 1.2; return [Math.sin(.3) * t, Math.cos(.3) * t]; });
    g.add(mesh(b));
    // las luciérnagas: dos grupos que se prenden y apagan por turnos
    const flies = [0, 1].map(k => { const fb = new Builder(), rr = rnd(77 + k); for (let i = 0; i < 70; i++) { const x = (rr() - .5) * 1.6, z = (rr() - .5) * 1.4; if (inHex(x, z, .88)) fb.shape('oct1', V(x, T + .03 + rr() * .3, z), V(.008, .008, .008), C('#f6f08a')); } const m = mesh(fb); m.castShadow = false; m.userData.noOutline = true; g.add(m); return m; });
    g.userData.update = t => flies.forEach((m, k) => { const on = (Math.sin(t * 2.2 + k * Math.PI) + 1) / 2; m.scale.setScalar(.4 + on * .8); m.visible = on > .15; });
    return g;
  }

  // Hacienda Soltepec: el casco grande con su capilla, la troje y los campos alrededor
  function soltepec() {
    const g = tile(Array(6).fill('grass'), 520, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(520);
    for (const [x0, z0, x1, z1] of [[-.5, -.5, .4, -.5], [.4, -.5, .4, .1], [-.5, -.5, -.5, .1]]) wall(b, x0, z0, x1, z1, .16, '#efe2c8', .1);
    b.shape('box', V(-.05, T, .1), V(.92, .1, .04), C('#efe2c8'));
    b.shape('box', V(-.05, T, .1), V(.12, .09, .05), C('#5a4a3a'));
    templo(b, .1, -.3, .7, 0, { col: '#f2e6cc', towers: 1, domeCol: '#c8553d' });
    b.shape('box', V(-.3, T, -.25), V(.26, .14, .14), C('#c9a27a')); b.gable(-.3, T + .14, -.25, .28, .16, .07, C('#7a6a5a'), 0);
    for (let z = .3; z < .8; z += .1) { const hw = halfW(z, .88) - .05; for (let x = -hw; x <= hw; x += .1) b.shape('box', V(x, T, z), V(.012, .1 + r() * .04, .012), C('#a6b85a'), { sway: .5 }); }
    cow(b, .55, T, -.1, 1, r, true); person(b, .5, T, .0, '#fbf6ec', true);
    g.add(mesh(b)); return g;
  }

  // Atlihuetzía: la cascada junto a las ruinas del templo sin techo
  function atlihuetzia() {
    const g = tile(Array(6).fill('grass'), 521, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(521);
    // barranca y cascada
    for (let i = 0; i < 4; i++) b.shape('box', V(.35 + (i % 2) * .1, T, -.55 + i * .1), V(.3, .45 - i * .05, .2), C(['#8a8070', '#7a7062'][i % 2]));
    cascada(b, r, .2, -.35, .12, T + .42, { rot: -Math.PI / 2 });
    b.shape('box', V(.1, T - .002, .2), V(.1, .012, .8), C('#5fb3c8'), { rot: E(0, .2, 0) });
    // las ruinas: muros sin techo, arco de la portada y espadaña
    for (const [x, z, w, d, h] of [[-.45, -.2, .03, .5, .2], [-.15, -.2, .03, .5, .16], [-.3, -.45, .3, .03, .22]]) b.shape('box', V(x, T, z), V(w, h, d), C('#c4b49a'));
    b.shape('box', V(-.3, T, .05), V(.33, .26, .04), C('#c4b49a'));
    b.shape('box', V(-.3, T, .072), V(.08, .14, .006), C('#5a4a3a'));
    for (let i = 0; i < 5; i++) b.shape('box', V(-.45 + r() * .3, T, -.4 + r() * .4), V(.04, .02, .03), C('#a89a80'), { rot: E(0, r() * 3, 0) });
    sembrar(b, r, 10, 'arbol', (x, z) => z > .2 && Math.abs(x - .1) > .12);
    tourists(b, r, 4, () => [-.3 + (r() - .5) * .2, .15 + r() * .15]);
    g.add(mesh(b)); return g;
  }

  // Huamantla, la noche que nadie duerme: tapetes de aserrín de colores por la calle hasta la basílica
  function huamantla() {
    const g = tile(Array(6).fill('grass'), 522, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(522);
    templo(b, 0, -.5, 1, 0, { col: '#f2e6cc', domeCol: '#e8b860' });
    b.shape('box', V(0, T - .002, .2), V(.3, .012, 1.1), C('#bfae94'));
    const COLS = ['#e8433a', '#f2c230', '#2f6fb5', '#3a8f6a', '#e84a8a', '#f07a1a', '#9b59b6', '#fbf6ec'];
    for (let i = 0; i < 6; i++) { const z = -.2 + i * .15; b.shape('box', V(0, T + .002, z), V(.24, .008, .13), C(COLS[i % 8])); for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + i; b.shape('box', V(Math.cos(a) * .06, T + .008, z + Math.sin(a) * .035), V(.04, .006, .02), C(COLS[(i + k + 3) % 8]), { rot: E(0, a, 0) }); } b.shape('cyl12', V(0, T + .008, z), V(.025, .006, .025), C(COLS[(i + 5) % 8])); }
    casitas(b, r, -.3, -.25, -.3, .75, {}); casitas(b, r, .3, .75, .3, -.25, {});
    tourists(b, r, 10, () => [(r() < .5 ? -1 : 1) * (.18 + r() * .04), -.2 + r() * .9]);
    g.add(mesh(b)); return g;
  }

  // Tizatlán: los dos altares con su pintura de colores bajo el techito, el basamento del palacio de Xicohténcatl, la capilla abierta de indios con sus arcos y el templo de San Esteban
  function tizatlan(seed = 512) {
    const g = tile(Array(6).fill('grass'), seed, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // el basamento del palacio con sus escalones y los muros de adobe
    b.shape('frustum4', V(-.15, T, -.05), V(.6, .07, .44), C('#c8b088'));
    for (let i = 0; i < 4; i++) b.shape('box', V(-.15, T + i * .018, .2 - i * .015), V(.2, .018, .02), C('#d8c098'));
    const y = T + .07;
    for (const [x, z, w, d] of [[-.38, -.2, .03, .2], [-.15, -.25, .4, .03], [.08, -.12, .03, .22]]) b.shape('box', V(x, y, z), V(w, .05, d), C('#b89a72'));
    // los dos altares pintados: bancas con franjas rojas, negras y blancas con figuras
    for (const ax of [-.27, -.05]) {
      b.shape('box', V(ax, y, -.08), V(.14, .05, .08), C('#d8c8a8'));
      for (let k = 0; k < 3; k++) b.shape('box', V(ax, y + .01 + k * .014, -.039), V(.14, .01, .004), C(['#b8302a', '#2a2a2a', '#f2ece0'][k]));
      for (let k = 0; k < 3; k++) b.shape('box', V(ax - .04 + k * .04, y + .03, -.037), V(.02, .02, .003), C(['#2f6fb5', '#f2c230', '#3a9a6a'][k]));
    }
    // el techito de lámina sobre los altares
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(-.16 + dx * .2, y, -.08 + dz * .1), V(.008, .18, .008), C('#a8acb0'));
    b.shape('box', V(-.16, y + .18, -.08), V(.46, .01, .26), C('#d8dce0'), { rot: E(.08, 0, 0) });
    // la capilla abierta de indios: muro con sus arcos y el presbiterio, al lado del templo de San Esteban
    const cx = .4, cz = .15;
    b.shape('box', V(cx, T, cz - .08), V(.24, .16, .06), C('#e8dcc4'));
    for (let k = 0; k < 3; k++) { const x = cx - .08 + k * .08; b.shape('box', V(x, T, cz - .048), V(.045, .1, .006), C('#5a4a3a')); b.shape('cyl12', V(x, T + .1, cz - .048), V(.0225, .006, .0225), C('#5a4a3a'), { rot: E(Math.PI / 2, 0, 0) }); }
    templo(b, .42, -.35, .75, 0, { col: '#f2e6cc', trim: '#d8c4a0', towers: 1, domeCol: '#e8b860' });
    // magueyes y la gente
    sembrar(b, r, 9, 'maguey', (x, z) => (z > .35 || x < -.55) && inHex(x, z, .84));
    tourists(b, r, 5, () => [-.15 + (r() - .5) * .4, .28 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Tlaxco: la parroquia de San Agustín con su fachada rosa labrada, los portales con sus arcos, el jardín con el kiosco y las calles empedradas de casas de colores
  function tlaxco(seed = 513) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // la parroquia rosa con una torre y su atrio con barda
    templo(b, .25, -.42, 1, 0, { col: '#e8a8a0', trim: '#d08880', towers: 1, domeCol: '#f2c84a', roof: '#c8553d' });
    b.shape('box', V(.25, T - .002, -.15), V(.36, .012, .14), C('#e6dcc6')); for (const s of [-1, 1]) b.shape('box', V(.25 + s * .19, T, -.15), V(.02, .05, .14), C('#e8a8a0'));
    // el jardín con su kiosco, andadores y árboles
    b.shape('box', V(-.25, T - .001, .02), V(.42, .012, .4), C('#88b060'));
    franja(b, -.46, .02, -.04, .02, .045, '#e6dcc6', { y: T }); franja(b, -.25, -.18, -.25, .22, .045, '#e6dcc6', { y: T });
    b.shape('cyl12', V(-.25, T, .02), V(.08, .025, .08), C('#e6dcc6')); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; b.shape('cyl6', V(-.25 + Math.cos(a) * .065, T + .025, .02 + Math.sin(a) * .065), V(.005, .08, .005), C('#fbf6ec')); } b.shape('cone8', V(-.25, T + .105, .02), V(.09, .05, .09), C('#3a8a5a'));
    for (const [x, z] of [[-.4, -.12], [-.1, -.12], [-.4, .16], [-.1, .16]]) parkTree(b, x, z, .7, r);
    // los portales con arcos a un lado de la plaza
    b.shape('box', V(.25, T, .2), V(.36, .13, .12), C('#f2e6cc')); b.shape('box', V(.25, T + .13, .2), V(.37, .015, .13), C('#c8553d'));
    for (let k = 0; k <= 5; k++) b.shape('box', V(.08 + k * .068, T, .135), V(.014, .075, .014), C('#fbf6ec')); b.shape('box', V(.25, T + .075, .135), V(.36, .025, .016), C('#fbf6ec'));
    // las calles de casas de colores
    casitas(b, r, -.72, .48, .72, .48, { side: -1 });
    casitas(b, r, -.72, -.35, -.25, -.62, { cols: ['#f2c84a', '#e98a5b', '#7fb8e0', '#b9e0a5', '#f4a6b8'] });
    tourists(b, r, 8, () => [(r() - .5) * .9, (r() - .5) * .5]);
    g.add(mesh(b)); return g;
  }

  // San Miguel del Milagro: el santuario barroco en lo alto del cerro con sus dos torres, el pozo del agua milagrosa con su capillita, la escalinata larga que sube y los puestos de los peregrinos
  function sanMiguel(seed = 514) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#9aaa6a', side: '#7a8a4e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // el cerro con la cima plana para el atrio
    const hx = .0, hz = -.25;
    b.shape('ico2', V(hx, T - .14, hz), V(.5, .38, .4), C('#8aa05a'), { jitter: .04, rand: r });
    b.shape('cyl12', V(hx, T + .18, hz), V(.3, .05, .24), C('#d8ccb2'));
    const y = T + .23;
    templo(b, hx, hz - .06, .8, 0, { col: '#f2d890', trim: '#d8b868', towers: 2, domeCol: '#e8b860', roof: '#c8553d', y });
    for (const s of [-1, 1]) b.shape('box', V(hx + s * .29, y, hz + .05), V(.02, .04, .2), C('#e8dcc4'));
    // la escalinata larga que baja hacia el pueblo
    for (let i = 0; i < 10; i++) b.shape('box', V(hx, T, hz + .22 + i * .04), V(.12, Math.max(.008, .22 - i * .024), .04), C(i % 2 ? '#d8ccb2' : '#e6dcc6'));
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) b.shape('box', V(hx + s * .07, T, hz + .24 + i * .08), V(.012, Math.max(.02, .24 - i * .05), .012), C('#c8bca6'));
    // el pozo del agua milagrosa con su capillita y la fila con garrafones
    const px = -.42, pz = .2;
    b.shape('cyl12', V(px, T, pz), V(.05, .04, .05), C('#d8ccb2')); b.shape('cyl12', V(px, T + .035, pz), V(.035, .008, .035), C('#4f9fb8'));
    for (const s of [-1, 1]) b.shape('box', V(px + s * .045, T, pz), V(.01, .12, .01), C('#e8dcc4')); b.gable(px, T + .12, pz, .12, .08, .04, C('#c8553d'), 0);
    for (let i = 0; i < 5; i++) { const x = px + .1 + i * .06, z = pz + .08; person(b, x, T, z, PEOPLE[i]); b.shape('cyl6', V(x + .015, T, z + .01), V(.01, .025, .01), C('#e8f4f8')); }
    // los puestos de los peregrinos con sus toldos: veladoras, estampas y comida
    for (let i = 0; i < 4; i++) { const x = .3 + (i % 2) * .16, z = .2 + Math.floor(i / 2) * .2; b.shape('box', V(x, T, z), V(.12, .05, .07), C('#e8e2d4')); b.shape('box', V(x, T + .1, z), V(.14, .006, .1), C(['#e84a8a', '#2fa3d9', '#f2c230', '#3a9a6a'][i])); for (const s of [-1, 1]) b.shape('box', V(x + s * .06, T, z + .04), V(.006, .1, .006), C('#5a5a5a')); for (let k = 0; k < 4; k++) b.shape('cyl6', V(x - .04 + k * .027, T + .05, z), V(.007, .015, .007), C(['#f2c230', '#e8433a', '#fbf6ec'][k % 3])); }
    sembrar(b, r, 6, 'arbol', (x, z) => z > .4 && Math.abs(x) > .2);
    tourists(b, r, 6, () => [hx + (r() - .5) * .08, hz + .3 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  return {
    bosqueCabanas, telar, troje, ganaderia, trasquila, panaderia,
    cacaxtla, xochitecatl, ocotlan, conventoFrancisco, plazaTlaxcala, sanJose, plazaToros, malinche,
    luciernagas, soltepec, atlihuetzia, huamantla, tizatlan, tlaxco, sanMiguel,
  };
});
