// Yucatán: medianos y pro. Se registra como «yuc».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { agave, house, palm, palapa, boat, foam, ceiba, bigLeaf, cow } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const PIEDRA = '#d8ccb0', PIEDRA2 = '#c4b898';
const AMARILLO = '#f2c84a';
const SELVA_BAJA = { grass: { top: '#8aaa5a', side: '#6e8a44' } };
const COSTA = ['sea', 'sea', 'sea', 'beach', 'beach', 'beach'];

registrar('yuc', ctx => {
  const { tile, mesh, T } = ctx;
  const { parkTree, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, laguna, estatua, lancha, faro, sembrar, barranca } = estadoKit(T);
  const WY = T * .35, BY = T * .62;
  const monte = (b, r, n, keep) => { for (let i = 0; i < n * 3 && n > 0; i++) { const x = (r() - .5) * 1.8, z = (r() - .5) * 1.6; if (!inHex(x, z, .88) || !keep(x, z)) continue; n--; if (i % 3) { b.shape('trunk', V(x, T, z), V(.014, .07, .014), C('#7a6a50')); b.shape('oct1', V(x, T + .1, z), V(.08, .05, .08), C(['#6a8a44', '#7a9a4a', '#5a7a3a'][i % 3]), { sway: .4 }); } else bigLeaf(b, x, T, z, .8, r); } };
  // casa maya (na): planta ovalada, muros blancos y techo de palma alto
  const na = (b, x, z, rot = 0, sc = 1) => { b.shape('cyl12', V(x, T, z), V(.08 * sc, .07 * sc, .05 * sc), C('#f6f2e8'), { rot: E(0, rot, 0) }); b.shape('cone8', V(x, T + .07 * sc, z), V(.1 * sc, .11 * sc, .07 * sc), C('#c8a860'), { rot: E(0, rot, 0) }); b.shape('box', V(x + Math.sin(rot) * .05 * sc, T, z + Math.cos(rot) * .05 * sc), V(.03 * sc, .05 * sc, .006), C('#5a4a3a'), { rot: E(0, rot, 0) }); };
  // cenote: hoyo redondo con el agua turquesa abajo, orilla de roca y lianas
  const cenote = (b, r, x, z, rad, depth = .06) => { b.shape('cyl12', V(x, T - .002, z), V(rad + .04, .012, rad + .04), C('#b8a888')); b.shape('cyl12', V(x, T + .002, z), V(rad, .012, rad), C('#2a8aa0')); b.shape('cyl12', V(x, T + .004, z), V(rad * .8, .012, rad * .8), C('#3fc8d8')); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; b.shape('box', V(x + Math.cos(a) * (rad + .02), T, z + Math.sin(a) * (rad + .02)), V(.05, .04 + r() * .03, .03), C(PIEDRA2), { rot: E(0, -a, 0) }); if (i % 2) b.shape('box', V(x + Math.cos(a) * rad * .95, T - .02, z + Math.sin(a) * rad * .95), V(.006, .08, .006), C('#4f8f3a'), { sway: .6 }); } void depth; };

  // ================= MEDIANOS =================

  // hacienda henequenera: los planteles de henequén, la casa de máquinas con chimenea y las vías del truck
  function henequen(seed = 1301) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#c8b88a', side: '#a8986e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.7; z <= .1; z += .16) for (let x = -.8; x <= .8; x += .16) { const xx = x + (Math.round(z * 6) % 2 ? .08 : 0); if (inHex(xx, z, .86)) agave(b, xx, T, z, 1.1, r); }
    b.shape('box', V(.3, T, .4), V(.36, .14, .2), C('#e8b4a0')); b.gable(.3, T + .14, .4, .38, .22, .07, C('#a8432e'), 0);
    b.shape('cyl12', V(.55, T, .3), V(.035, .4, .035), C('#b8735a'));
    for (const s of [-1, 1]) b.shape('box', V(-.25, T + .004, .35 + s * .02), V(.7, .006, .005), C('#6a6a6a'));
    b.shape('box', V(-.35, T + .03, .35), V(.12, .03, .08), C('#8a6a4a')); for (let k = 0; k < 4; k++) b.shape('box', V(-.35, T + .05 + k * .008, .35), V(.11, .008, .07), C('#c8d0a0'));
    cow(b, -.5, T, .35, Math.PI / 2, r, true);
    g.add(mesh(b)); return g;
  }

  // meliponario: los troncos huecos con las abejas meliponas, colgados bajo su techito de palma
  function meliponas(seed = 1302) {
    const g = tile(Array(6).fill('grass'), seed, SELVA_BAJA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (const z of [-.2, .15]) { for (const x of [-.4, .4]) b.shape('box', V(x, T, z), V(.012, .16, .012), C('#7a5a3a')); b.shape('box', V(0, T + .16, z), V(.9, .015, .16), C('#c8a860')); for (let i = 0; i < 6; i++) { b.shape('cyl12', V(-.33 + i * .13, T + .07, z), V(.03, .1, .03), C('#8a6a4a'), { rot: E(0, 0, Math.PI / 2) }); b.shape('cyl12', V(-.33 + i * .13 + .05, T + .07, z), V(.032, .006, .032), C('#c8a050'), { rot: E(0, 0, Math.PI / 2) }); } }
    na(b, .45, .5, Math.PI, 1.3); na(b, -.5, .45, Math.PI, 1.1);
    monte(b, r, 8, (x, z) => z < -.4);
    person(b, 0, T, .0, '#fbf6ec', true);
    g.add(mesh(b)); return g;
  }

  // taller de hamacas: las hamacas de colores colgadas entre horcones y el telar vertical
  function hamacas(seed = 1303) {
    const g = tile(Array(6).fill('grass'), seed, EARTH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    na(b, -.4, -.45, 0, 1.4);
    const HC = ['#e8433a', '#2f6fb5', '#f2c230', '#3a9a6a', '#e84a8a', '#9b59b6'];
    for (let i = 0; i < 4; i++) { const z = -.15 + i * .2; for (const x of [-.35, .35]) b.shape('box', V(x, T, z), V(.02, .18, .02), C('#6e5640')); for (let k = 0; k < 8; k++) { const t = k / 7, x = -.3 + t * .6, y = T + .14 - Math.sin(t * Math.PI) * .08; b.shape('box', V(x, y, z), V(.08, .01, .1), C(HC[(i + k % 2) % 6]), { sway: .4 }); } }
    b.shape('box', V(.5, T, -.35), V(.02, .26, .14), C('#8a6a4a')); b.shape('box', V(.5, T + .05, -.35), V(.006, .16, .12), C('#e8433a'));
    people(b, 3, r, i => [[.45, -.2], [-.1, .55], [.2, .55]][i]);
    g.add(mesh(b)); return g;
  }

  // solar maya: la casa de paja, el pozo, las gallinas, el ramón y las mujeres con huipil
  function solarMaya(seed = 1304) {
    const g = tile(Array(6).fill('grass'), seed, EARTH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    na(b, -.2, -.25, 0, 1.6); na(b, .3, -.35, -.4, 1.2);
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; b.shape('box', V(Math.cos(a) * .6, T, Math.sin(a) * .55), V(.06, .05, .05), C(PIEDRA2), { rot: E(0, -a, 0) }); }
    b.shape('cyl12', V(.25, T, .2), V(.05, .06, .05), C(PIEDRA)); bar(b, V(.2, T + .14, .2), V(.3, T + .14, .2), .006, '#6e5640');
    for (let i = 0; i < 6; i++) b.shape('ico0', V(-.3 + r() * .4, T + .012, .1 + r() * .3), V(.014, .014, .02), C(['#f4efe4', '#c8743a', '#3a3430'][i % 3]));
    for (let i = 0; i < 3; i++) { person(b, -.1 + i * .12, T, .25, '#fbfbf8'); b.shape('box', V(-.1 + i * .12, T + .03, .261), V(.02, .012, .002), C(['#e84a8a', '#3a9a6a', '#2f6fb5'][i])); }
    ceiba(b, .45, T, .2, 1, r);
    g.add(mesh(b)); return g;
  }

  // cochinita pibil: el pib (horno de tierra) humeando, las hojas de plátano y la cocina de paja
  function cochinita(seed = 1305) {
    const g = tile(Array(6).fill('grass'), seed, EARTH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('cyl12', V(-.2, T - .004, -.1), V(.16, .03, .16), C('#6a4a2a'));
    for (let k = 0; k < 6; k++) b.shape('box', V(-.2 + (r() - .5) * .14, T + .03, -.1 + (r() - .5) * .14), V(.14, .006, .06), C('#4f8f3a'), { rot: E(0, r() * 3, 0) });
    smoke(b, -.2, T + .06, -.1, r, 4);
    na(b, .35, -.35, 0, 1.4);
    for (const [x, z, c] of [[.1, .3, '#e8433a'], [.4, .2, '#2fa3d9'], [-.25, .4, '#f2c230']]) { b.shape('box', V(x, T, z), V(.16, .05, .1), C(c)); b.shape('cyl12', V(x, T + .05, z), V(.03, .01, .03), C('#e8a050')); }
    for (let i = 0; i < 3; i++) bigLeaf(b, -.55 + i * .1, T, .1 - i * .15, 1, r);
    people(b, 6, r, i => [[.1, .4], [.4, .3], [-.25, .5], [.0, .3], [-.05, -.2, true], [.25, -.15]][i]);
    g.add(mesh(b)); return g;
  }

  // plantío de chile habanero: matas con chiles naranjas y rojos, las cajas y la bomba de riego
  function habanero(seed = 1306) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#a8784a', side: '#8a5a34' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.7; z <= .35; z += .13) { const hw = halfW(z, .9) - .05; for (let x = -hw; x <= hw; x += .115) { b.shape('box', V(x, T, z), V(.06, .05, .05), C('#3f8a3a')); if (r() < .7) b.shape('box', V(x + .02, T + .05, z + .02), V(.016, .016, .016), C(r() < .6 ? '#f28a1a' : '#d42a2a')); } }
    for (let k = 0; k < 6; k++) b.shape('box', V(-.3 + (k % 3) * .07, T + Math.floor(k / 3) * .04, .5), V(.06, .04, .05), C('#f28a1a'));
    na(b, .45, .5, Math.PI, 1.1);
    people(b, 2, r, i => [[.0, .0, true], [-.3, -.4, true]][i]);
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // Chichén Itzá: El Castillo con sus cuatro escalinatas y las cabezas de serpiente, en la gran explanada
  function chichen() {
    const g = tile(Array(6).fill('grass'), 1311, SELVA_BAJA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1311);
    b.shape('box', V(0, T - .002, 0), V(1.2, .012, 1), C('#d8d0b0'));
    let w = .62, y = T;
    for (let i = 0; i < 9; i++) { b.shape('box', V(0, y, 0), V(w, .045, w), C(i % 2 ? PIEDRA2 : PIEDRA)); y += .045; w *= .91; }
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, s = Math.sin(a), c = Math.cos(a); bar(b, V(s * .32, T, c * .32), V(s * w * .5, y, c * w * .5), .1, '#e6dcc4', .02); for (const sd of [-1, 1]) bar(b, V(s * .32 + c * sd * .058, T, c * .32 - s * sd * .058), V(s * w * .5 + c * sd * .058, y, c * w * .5 - s * sd * .058), .014, PIEDRA2, .03); if (k === 0) for (const sd of [-1, 1]) { b.shape('box', V(sd * .058, T, .35), V(.04, .035, .05), C('#b8aa88')); b.shape('box', V(sd * .058, T + .035, .37), V(.03, .01, .01), C('#c8352e')); } }
    b.shape('box', V(0, y, 0), V(w * .8, .1, w * .8), C('#e0d6bc'));
    b.shape('box', V(0, y + .015, w * .4 + .001), V(.04, .06, .004), C('#3a3028'));
    tourists(b, r, 10, () => [(r() - .5) * 1.1, .4 + r() * .2]);
    monte(b, r, 8, (x, z) => !inHex(x, z, .7));
    g.add(mesh(b)); return g;
  }

  // Cenote Ik Kil: el hoyo redondo profundo con lianas colgando, el agua azul y los clavadistas
  function ikKil() {
    const g = tile(Array(6).fill('grass'), 1312, SELVA_BAJA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1312);
    cenote(b, r, 0, 0, .32);
    for (let i = 0; i < 16; i++) { const a = r() * Math.PI * 2; b.shape('box', V(Math.cos(a) * .28, T - .01, Math.sin(a) * .28), V(.004, .12 + r() * .05, .004), C('#3f8a3a'), { sway: .5 }); }
    for (let i = 0; i < 6; i++) b.shape('oct1', V((r() - .5) * .3, T + .015, (r() - .5) * .3), V(.012, .008, .012), C('#c68a5a'));
    b.shape('box', V(.32, T, .1), V(.06, .02, .12), C('#a0703f'));
    for (let i = 0; i < 6; i++) b.shape('box', V(-.35 + i * .02, T + i * .006, .25 + i * .01), V(.04, .008, .03), C(PIEDRA2));
    monte(b, r, 12, (x, z) => Math.hypot(x, z) > .45);
    tourists(b, r, 4, () => { const a = r() * Math.PI * 2; return [Math.cos(a) * .42, Math.sin(a) * .42]; });
    g.add(mesh(b)); return g;
  }

  // Uxmal: la Pirámide del Adivino de esquinas redondeadas, con su escalinata empinada
  function uxmal() {
    const g = tile(Array(6).fill('grass'), 1313, SELVA_BAJA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1313);
    for (let i = 0; i < 5; i++) b.shape('cyl12', V(0, T + i * .1, -.1), V(.32 - i * .045, .1, .22 - i * .03), C(i % 2 ? PIEDRA2 : PIEDRA));
    b.shape('box', V(0, T + .5, -.1), V(.12, .08, .08), C('#e0d6bc'));
    for (let k = 0; k < 4; k++) b.shape('box', V(-.045 + k * .03, T + .52, -.059), V(.02, .02, .004), C('#9a8e74'));
    bar(b, V(0, T, .15), V(0, T + .5, -.05), .1, '#e6dcc4', .02);
    // el Cuadrángulo de las Monjas a un lado
    for (const [x, z, w, d] of [[.5, .25, .3, .06], [.5, .55, .3, .06], [.35, .4, .06, .3]]) { b.shape('box', V(x, T, z), V(w, .1, d), C(PIEDRA)); for (let k = 0; k < 5; k++) b.shape('box', V(x - (w > d ? w / 2 - .03 - k * w / 5 : 0), T + .05, z - (w > d ? 0 : d / 2 - .03 - k * d / 5)), V(.02, .03, .02), C('#a89a78')); }
    tourists(b, r, 6, () => [(r() - .5) * .5, .25 + r() * .2]);
    monte(b, r, 8, (x, z) => z < -.4 || x < -.5);
    g.add(mesh(b)); return g;
  }

  // Izamal: el convento amarillo con su atrio de arcos, el pueblo todo pintado de amarillo
  function izamal() {
    const g = tile(Array(6).fill('grass'), 1314, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1314);
    b.shape('box', V(0, T, -.1), V(.9, .08, .7), C(AMARILLO));
    arcos(b, -.42, .42, .26, 10, .13, AMARILLO, { depth: .04, y: T + .08 });
    templo(b, 0, -.3, .9, 0, { col: AMARILLO, trim: '#fbf6ec', towers: 0, dome: false, y: T + .08 });
    b.shape('box', V(0, T + .08, -.15), V(.3, .32, .04), C(AMARILLO)); for (let k = 0; k < 2; k++) b.shape('box', V(-.06 + k * .12, T + .3, -.128), V(.04, .06, .004), C('#5a4a3a'));
    for (let i = 0; i < 5; i++) b.shape('box', V(0, T + i * .016, .38 + i * .03), V(.2, .016, .03), C('#e8dcc4'));
    casitas(b, r, -.75, .55, .75, .55, { side: -1, cols: [AMARILLO, '#f6d36b', '#e8c040'] });
    tourists(b, r, 6, () => [(r() - .5) * .6, .0 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Paseo de Montejo: la avenida con camellón, las casonas afrancesadas y el Monumento a la Patria
  function montejo() {
    const g = tile(Array(6).fill('grass'), 1315, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1315);
    b.shape('box', V(0, T - .004, 0), V(.4, .02, 1.6), C('#8f8a80'));
    b.shape('cyl12', V(0, T - .002, 0), V(.25, .024, .25), C('#8fbf6a'));
    b.shape('box', V(0, T, 0), V(.26, .1, .14), C(PIEDRA)); for (let k = 0; k < 6; k++) b.shape('box', V(-.1 + k * .04, T + .03, .071), V(.025, .05, .004), C('#9a8e74'));
    b.shape('box', V(0, T + .1, 0), V(.08, .16, .08), C(PIEDRA2)); b.shape('box', V(0, T + .26, 0), V(.04, .1, .04), C('#6a6a5a'));
    for (const s of [-1, 1]) for (let z = -.6; z <= .6; z += .3) { const x = s * .45; if (!inHex(x, z, .9)) continue; b.shape('box', V(x, T, z), V(.22, .18, .22), C(['#fbf6ec', '#f2e6cc', '#e8dcc4'][Math.floor(r() * 3)])); b.shape('box', V(x, T + .18, z), V(.24, .02, .24), C('#d8c8a8')); for (const dz of [-.06, .06]) b.shape('box', V(x - s * .111, T + .05, z + dz), V(.004, .08, .04), C('#5a6a7a')); }
    for (const s of [-1, 1]) for (let z = -.7; z <= .7; z += .2) if (Math.abs(z) > .3) parkTree(b, s * .24, z, .9, r);
    tourists(b, r, 5, () => [(r() < .5 ? -1 : 1) * .3, (r() - .5) * 1.2]);
    g.add(mesh(b)); return g;
  }

  // Catedral de Mérida: la fachada de piedra lisa y severa con sus dos torres, frente a la Plaza Grande
  function catedralMerida() {
    const g = tile(Array(6).fill('grass'), 1316, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1316);
    templo(b, 0, -.2, 1.75, 0, { col: '#d8ccb0', trim: '#c8bc9c', domeCol: '#d8ccb0', roof: '#b8ac90', tall: 1.05 });
    b.shape('box', V(0, T - .002, .35), V(1, .012, .45), C('#ddd2bc'));
    for (let i = 0; i < 8; i++) { const x = -.45 + (i % 4) * .3, z = .25 + Math.floor(i / 4) * .25; parkTree(b, x, z, 1, r); }
    tourists(b, r, 8, () => [(r() - .5) * .9, .2 + r() * .4]);
    g.add(mesh(b)); return g;
  }

  // Celestún: la ría con cientos de flamencos rosas, el manglar y las lanchas de los paseos
  function celestun() {
    const g = tile(['water', 'water', 'water', 'water', 'beach', 'beach'], 1317, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1317);
    for (let i = 0; i < 26; i++) { const x = -.5 + r() * 1, z = -.1 + r() * .6; if (!inHex(x, z, .84)) continue; b.shape('box', V(x, WY, z), V(.003, .04, .003), C('#e86a7a')); b.shape('ico1', V(x, WY + .045, z), V(.018, .014, .028), C(['#f48aa0', '#f07090', '#f8a0b0'][i % 3])); bar(b, V(x, WY + .05, z + .02), V(x, WY + .08, z + .03), .005, '#f48aa0'); }
    for (const [x, z] of [[-.4, .55], [.2, .6]]) lancha(b, x, WY + .006, z, .4, '#fbf6ec');
    for (let i = 0; i < 6; i++) { const x = -.6 + i * .25, z = -.6; if (inHex(x, z, .9)) palm(b, x, BY, z, .8, r, false); }
    g.add(mesh(b)); return g;
  }

  // Las Coloradas: las lagunas rosas de la salinera detrás de la duna, con sus bordos blancos, los cerros de sal, la banda y los camiones, los flamencos y el mar turquesa enfrente
  function coloradas(seed = 1318) {
    const E6 = ['sea', 'sea', 'beach', 'grass', 'grass', 'beach'];
    const g = tile(E6, seed, { grass: { top: '#e8e0d0', side: '#c8c0b0' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed), K = terreno(E6, seed, T);
    const RO = ['#f48aa8', '#f8a0b8', '#e87a98', '#f6b4c4'];
    // las lagunas: cuadros rosas con bordo de sal, de tonos distintos según lo concentrado
    let k = 0;
    for (let z = -.62; z <= -.1; z += .18) for (let x = -.66; x <= .4; x += .26) {
      if (!inHex(x, z, .84) || !K.es(x, z, ['grass']) || !K.lejos(x, z, ['beach', 'sea'], .1)) continue;
      b.shape('box', V(x, T - .004, z), V(.25, .022, .17), C('#f4f0e8')); b.shape('box', V(x, T, z), V(.22, .02, .14), C(RO[k++ % 4]));
      if (k % 2) b.shape('box', V(x + .04, T + .002, z - .02), V(.08, .02, .05), C('#fbd0dc'));
    }
    // los flamencos parados en el agua rosa
    for (let i = 0; i < 8; i++) { const x = -.55 + r() * .8, z = -.55 + r() * .4; if (!K.es(x, z, ['grass']) || !K.lejos(x, z, ['beach'], .1)) continue; b.shape('box', V(x, T, z), V(.003, .035, .003), C('#e86a7a')); b.shape('ico1', V(x, T + .04, z), V(.013, .01, .02), C('#f48aa0')); bar(b, V(x, T + .045, z + .01), V(x, T + .07, z + .015), .004, '#f48aa0'); b.shape('box', V(x, T + .07, z + .02), V(.005, .005, .01), C('#2a2a2a')); }
    // los cerros de sal blanca, la banda que los sube y el camión de volteo
    const [sx, sz] = K.cerca(['grass'], ['beach'], .05, .25, { cx: .5, cz: -.25 });
    for (let i = 0; i < 3; i++) b.shape('cone8', V(sx + (i - 1) * .1, T, sz + (i % 2) * .07), V(.09 - i * .01, .13 - i * .02, .08), C('#fbfbf8'));
    bar(b, V(sx - .2, T, sz + .1), V(sx - .05, T + .12, sz + .02), .02, '#5a5a5a', .008);
    b.shape('box', V(sx - .25, T, sz + .2), V(.06, .03, .1), C('#f2c230'), { rot: E(0, .6, 0) }); b.shape('box', V(sx - .23, T + .03, sz + .22), V(.05, .03, .05), C('#e8e2d4'), { rot: E(0, .6, 0) });
    // la duna con su pasto y las palmas, y el mar con la espuma
    for (const [x, z] of K.pts(['beach'], 8, r, { sep: .1, aparte: ['sea'], d: .1 })) b.shape('oct1', V(x, BY + .006, z), V(.03, .015, .03), C(['#8aaa5a', '#9aaa68'][Math.floor(r() * 2)]));
    for (const [x, z] of K.pts(['beach'], 3, r, { sep: .25, aparte: ['sea'], d: .12 })) palm(b, x, BY, z, .85, r, true);
    for (let i = 0; i < 6; i++) foam(b, -.6 + i * .24, WY + .004, .12 + r() * .25, .1, r() * .4 - .2);
    tourists(b, r, 4, () => { const p = K.pts(['grass'], 1, r)[0]; return p && !K.lejos(p[0], p[1], ['beach'], .15) ? p : null; });
    g.add(mesh(b)); return g;
  }

  // el muelle de Progreso: el muelle larguísimo entrando al mar, el malecón y el faro
  function progreso() {
    const g = tile(COSTA, 1319, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1319);
    b.shape('box', V(.05, WY + .04, .35), V(.08, .02, .9), C('#c8c0b0'));
    for (let i = 0; i < 10; i++) b.shape('cyl6', V(.05, WY - .05, -.05 + i * .09), V(.012, .09, .012), C('#a8a098'));
    faro(b, -.4, -.4, .35, { a: '#fbf6ec', c: '#c8352e' });
    for (let i = 0; i < 4; i++) palapa(b, -.1 + i * .2, BY, -.2, .7);
    b.shape('box', V(.3, WY, .7), V(.14, .1, .34), C('#5a6a7a'), { rot: E(0, .2, 0) });
    for (let i = 0; i < 5; i++) foam(b, (r() - .5) * 1, WY + .004, .3 + r() * .3, .08, r());
    tourists(b, r, 5, () => [(r() - .5) * .8, -.1 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Valladolid: el convento de San Bernardino con su fachada de espadaña y el atrio verde
  function valladolid() {
    const g = tile(Array(6).fill('grass'), 1320, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1320);
    b.shape('box', V(0, T, -.35), V(.3, .26, .4), C('#d8ccb0'));
    b.shape('box', V(0, T, -.14), V(.36, .34, .04), C('#d8ccb0')); b.shape('box', V(0, T + .34, -.14), V(.22, .1, .04), C('#d8ccb0'));
    for (let k = 0; k < 3; k++) b.shape('box', V(-.06 + k * .06, T + .36, -.118), V(.03, .05, .004), C('#3a2a1e'));
    b.shape('box', V(0, T, -.118), V(.07, .12, .004), C('#5a4a3a'));
    arcos(b, -.6, -.2, -.25, 4, .15, '#d8ccb0');
    b.shape('box', V(0, T - .002, .3), V(1.1, .012, .5), C('#8fbf6a'));
    casitas(b, r, -.7, .6, .7, .6, { side: -1, cols: ['#e8433a', '#f2c230', '#7fb8e0', '#e84a8a', '#3a9a6a'] });
    sembrar(b, r, 6, 'arbol', (x, z) => z > .05 && z < .5 && Math.abs(x) > .2);
    tourists(b, r, 6, () => [(r() - .5) * .5, .0 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Ek Balam: la Acrópolis con la gran boca del monstruo de la tierra labrada en estuco blanco
  function ekBalam() {
    const g = tile(Array(6).fill('grass'), 1321, SELVA_BAJA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1321);
    for (let i = 0; i < 5; i++) b.shape('box', V(0, T + i * .07, -.25 + i * .02), V(.9 - i * .12, .07, .4 - i * .05), C(i % 2 ? PIEDRA2 : PIEDRA));
    const y = T + .2, z = -.04;
    b.shape('box', V(0, y, z), V(.22, .14, .02), C('#f4f0e6'));
    b.shape('box', V(0, y, z + .01), V(.07, .08, .006), C('#2a2420'));
    for (let k = 0; k < 6; k++) { b.shape('cone4', V(-.08 + k * .032, y + .08, z + .012), V(.012, .025, .006), C('#fbfbf8'), { rot: E(Math.PI, 0, 0) }); b.shape('cone4', V(-.08 + k * .032, y, z + .012), V(.012, .025, .006), C('#fbfbf8')); }
    for (const s of [-1, 1]) b.shape('ico1', V(s * .07, y + .12, z + .012), V(.025, .02, .008), C('#e8e0cc'));
    bar(b, V(0, T, .3), V(0, T + .35, -.1), .12, '#e6dcc4', .02);
    tourists(b, r, 6, () => [(r() - .5) * .6, .3 + r() * .25]);
    monte(b, r, 10, (x, z) => z < -.5 || Math.abs(x) > .55);
    g.add(mesh(b)); return g;
  }

  // El Caracol (Chichén Itzá): las dos plataformas con su escalinata ancha, la torre redonda con sus molduras, las cuatro puertas y la cúpula a medio caer
  function caracol(seed = 1322) {
    const g = tile(Array(6).fill('grass'), seed, SELVA_BAJA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // la plataforma de abajo, ancha, con su cornisa
    b.shape('frustum4', V(0, T, -.05), V(.62, .08, .52), C(PIEDRA2)); b.shape('box', V(0, T + .075, -.05), V(.5, .012, .42), C(PIEDRA));
    // la escalinata del frente con sus alfardas
    for (let i = 0; i < 6; i++) b.shape('box', V(0, T + i * .014, .24 - i * .016), V(.2, .014, .018), C('#e6dcc4'));
    for (const s of [-1, 1]) bar(b, V(s * .11, T, .25), V(s * .11, T + .085, .16), .018, PIEDRA2, .02);
    // la de arriba, más chica, con esquinas redondeadas
    const y1 = T + .087;
    b.shape('box', V(0, y1, -.08), V(.36, .06, .26), C(PIEDRA)); for (const s of [-1, 1]) for (const f of [-1, 1]) b.shape('cyl12', V(s * .16, y1, -.08 + f * .11), V(.04, .06, .04), C(PIEDRA));
    for (let i = 0; i < 4; i++) b.shape('box', V(0, y1 + i * .015, .07 - i * .016), V(.12, .015, .018), C('#e6dcc4'));
    // la torre: el cuerpo redondo con dos molduras, las cuatro puertas y el cuerpo de arriba
    const y2 = y1 + .06, tz = -.1;
    b.shape('cyl12', V(0, y2, tz), V(.11, .14, .11), C('#e0d6bc'));
    for (const y of [y2 + .1, y2 + .135]) b.shape('cyl12', V(0, y, tz), V(.118, .012, .118), C('#cfc4a8'));
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 2; b.shape('box', V(Math.cos(a) * .108, y2 + .01, tz + Math.sin(a) * .108), V(.035, .06, .006), C('#3a3028'), { rot: E(0, -a + Math.PI / 2, 0) }); }
    b.shape('cyl12', V(0, y2 + .147, tz), V(.075, .05, .075), C('#d8ceb2'));
    // la cúpula rota: medio casco con su borde mellado y las ventanitas de observación
    for (let k = 0; k < 7; k++) { const a = -.4 + k * .42; b.shape('box', V(Math.cos(a) * .06, y2 + .2, tz + Math.sin(a) * .06), V(.04, .04 + (k % 3) * .015, .02), C('#c8bca0'), { rot: E(0, -a + Math.PI / 2, 0) }); }
    for (const a of [.4, 1.6]) b.shape('box', V(Math.cos(a) * .061, y2 + .215, tz + Math.sin(a) * .061), V(.012, .015, .004), C('#3a3028'), { rot: E(0, -a + Math.PI / 2, 0) });
    // el templete de la escalinata de arriba y las piedras caídas
    for (let i = 0; i < 6; i++) b.shape('box', V(.3 * (r() - .5), T, .2 + r() * .15), V(.03, .02, .025), C(PIEDRA2), { rot: E(0, r() * 3, 0) });
    tourists(b, r, 7, () => [(r() - .5) * .6, .32 + r() * .2]);
    monte(b, r, 14, (x, z) => !inHex(x, z, .64));
    g.add(mesh(b)); return g;
  }

  // Dzibilchaltún: el Templo de las Siete Muñecas al final del sacbé y el cenote Xlacah con nenúfares
  function dzibilchaltun() {
    const g = tile(Array(6).fill('grass'), 1323, SELVA_BAJA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1323);
    b.shape('box', V(-.2, T, -.35), V(.26, .08, .26), C(PIEDRA2));
    b.shape('box', V(-.2, T + .08, -.35), V(.16, .1, .16), C('#e0d6bc')); b.shape('box', V(-.2, T + .18, -.35), V(.08, .06, .08), C(PIEDRA));
    for (const [dx, dz] of [[0, 1], [1, 0]]) b.shape('box', V(-.2 + dx * .081, T + .1, -.35 + dz * .081), V(dz ? .04 : .004, .06, dx ? .04 : .004), C('#3a3028'));
    b.shape('box', V(-.05, T - .002, .05), V(.12, .012, .8), C('#e8e0cc'), { rot: E(0, .35, 0) });
    laguna(b, .35, .3, .22, .18, { col: '#3f8fa0', shore: PIEDRA2 });
    for (let i = 0; i < 6; i++) b.shape('cyl12', V(.35 + (r() - .5) * .3, T + .015, .3 + (r() - .5) * .25), V(.02, .004, .02), C('#5f9a4a'));
    tourists(b, r, 5, () => [.35 + Math.cos(r() * 6) * .28, .3 + Math.sin(r() * 6) * .24]);
    monte(b, r, 10, (x, z) => Math.hypot(x - .35, z - .3) > .3 && Math.abs(x + .05 - (z - .05) * .35) > .15);
    g.add(mesh(b)); return g;
  }

  // Grutas de Loltún: el cerro de piedra caliza con la boca enorme de la cueva, las raíces de los árboles colgando, las estalactitas, el hueco de luz con árboles y el camino de los visitantes con su guía
  function loltun(seed = 1324) {
    const g = tile(Array(6).fill('grass'), seed, SELVA_BAJA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const CA = ['#b8b098', '#a8a088', '#c8c0a8'];
    // el cerro: piedra caliza en capas con la selva arriba
    b.shape('ico2', V(0, T - .12, -.4), V(.72, .4, .34), C(CA[0]), { jitter: .1, rand: r });
    for (let k = 0; k < 6; k++) b.shape('ico1', V(-.5 + k * .2, T + .02, -.12 - (k % 2) * .04), V(.1, .08, .06), C(CA[k % 3]), { jitter: .2, rand: r });
    // la boca: un arco oscuro profundo con su labio de roca arriba
    const by = T, bz = -.04;
    b.shape('ico1', V(0, by, bz + .02), V(.2, .17, .06), C('#2a2420'));
    b.shape('ico1', V(0, by, bz + .035), V(.16, .13, .05), C('#141010'));
    for (let k = 0; k <= 8; k++) { const a = k / 8 * Math.PI; b.shape('ico0', V(Math.cos(a) * .22, by + Math.sin(a) * .2, bz + .03), V(.05, .04, .04), C(CA[k % 3]), { rot: E(0, 0, a) }); }
    // las raíces que cuelgan del labio y las estalactitas
    for (let i = 0; i < 12; i++) { const x = -.16 + i * .029; b.shape('box', V(x, by + .2 - (.06 + r() * .08), bz + .02), V(.004, .06 + r() * .08, .004), C('#6a5a3a'), { sway: .3 }); }
    for (let i = 0; i < 6; i++) b.shape('cone4', V(-.12 + i * .05, by + .17, bz - .01), V(.012, .04 + r() * .03, .012), C('#d8c8a8'), { rot: E(Math.PI, 0, 0) });
    // el hueco de luz en el techo del cerro con los árboles que salen
    b.shape('cyl12', V(.25, T + .27, -.32), V(.08, .02, .07), C('#1a1612'));
    for (let k = 0; k < 2; k++) { b.shape('trunk', V(.23 + k * .05, T + .26, -.32), V(.012, .1, .012), C('#7a6a50')); b.shape('oct1', V(.23 + k * .05, T + .38, -.32), V(.06, .04, .06), C('#6a9a44')); }
    // la selva encima del cerro
    for (let i = 0; i < 7; i++) { const x = -.5 + r() * 1, z = -.5 + r() * .2; if (!inHex(x, z, .86) || Math.hypot(x - .25, z + .32) < .1) continue; b.shape('oct1', V(x, T + .22 + (1 - Math.abs(x)) * .1, z), V(.07, .04, .06), C(['#6a8a44', '#7a9a4a'][i % 2])); }
    // el sendero de piedra que llega a la boca, con el guía y su linterna
    for (let i = 0; i < 6; i++) b.shape('box', V((r() - .5) * .04, T - .001, .04 + i * .07), V(.08, .01, .05), C('#d8ccb2'), { rot: E(0, r() * .4, 0) });
    person(b, -.03, T, .02, '#3a5a3a', true); b.shape('box', V(.0, T + .04, .03), V(.012, .015, .012), C('#fff1b8'));
    monte(b, r, 10, (x, z) => z > .15 && Math.abs(x) > .12);
    tourists(b, r, 5, () => [(r() - .5) * .12, .1 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // cenotes de Cuzamá: los trucks jalados por caballos sobre las vías entre el henequén, hasta los cenotes
  function cuzama() {
    const g = tile(Array(6).fill('grass'), 1325, SELVA_BAJA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1325);
    for (const s of [-1, 1]) b.shape('box', V(0, T + .004, s * .025), V(1.6, .006, .006), C('#6a6a6a'), { rot: E(0, .3, 0) });
    for (let i = 0; i < 14; i++) b.shape('box', V(-.7 + i * .1, T + .002, -.21 + i * .03), V(.012, .004, .08), C('#8a6a4a'), { rot: E(0, .3, 0) });
    cenote(b, r, -.35, .4, .14); cenote(b, r, .4, -.4, .12);
    for (let i = 0; i < 12; i++) { const x = (r() - .5) * 1.6, z = (r() - .5) * 1.4; if (inHex(x, z, .86) && Math.abs(z - x * .3) > .15 && Math.hypot(x + .35, z - .4) > .22 && Math.hypot(x - .4, z + .4) > .2) agave(b, x, T, z, 1, r); }
    g.add(mesh(b));
    const tb = new Builder(), rr = rnd(2);
    tb.shape('box', V(0, .03, 0), V(.14, .02, .08), C('#8a6a4a')); tb.shape('box', V(0, .05, 0), V(.12, .006, .07), C('#c8352e'));
    for (const s of [-1, 1]) tb.shape('cyl6', V(s * .06, .05, 0), V(.004, .06, .004), C('#5a4632'));
    tb.shape('box', V(0, .11, 0), V(.14, .006, .09), C('#2f6fb5'));
    cow(tb, -.12, 0, 0, -Math.PI / 2, rr, true);
    const truck = mesh(tb); g.add(truck);
    g.userData.update = t => { const k = ((t * .06) % 1) * 1.4 - .7; truck.position.set(Math.cos(.3) * k, T + .004, -Math.sin(.3) * k); truck.rotation.y = .3; };
    return g;
  }

  return {
    henequen, meliponas, hamacas, solarMaya, cochinita, habanero,
    chichen, ikKil, uxmal, izamal, montejo, catedralMerida, celestun, coloradas,
    progreso, valladolid, ekBalam, caracol, dzibilchaltun, loltun, cuzama,
  };
});
