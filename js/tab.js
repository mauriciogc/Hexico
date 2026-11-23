// Tabasco: medianos y pro. Se registra como «tab».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { house, palm, palapa, boat, foam, ceiba, bigLeaf, monkey, mangrove, macaw } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const SELVA = { grass: { top: '#4f9a44', side: '#3f7a36' } };
const LADRILLO = '#b8643a', LADRILLO2 = '#a8543a';
const COSTA = ['sea', 'sea', 'sea', 'beach', 'beach', 'beach'];

registrar('tab', ctx => {
  const { tile, mesh, T } = ctx;
  const { franja, parkTree, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, laguna, estatua, lancha, faro, sembrar, barranca } = estadoKit(T);
  const WY = T * .35, BY = T * .62;
  const selva = (b, r, n, keep) => { for (let i = 0; i < n * 3 && n > 0; i++) { const x = (r() - .5) * 1.8, z = (r() - .5) * 1.6; if (!inHex(x, z, .88) || !keep(x, z)) continue; n--; (i % 3 ? ceiba : bigLeaf)(b, x, T, z, .9 + r() * .3, r); } };
  // cabeza olmeca con su casco
  const olmeca = (b, x, z, sc, col = '#6a6a5a') => { b.shape('box', V(x, T, z), V(.12 * sc, .02 * sc, .1 * sc), C('#a8a090')); b.shape('ico2', V(x, T + .08 * sc, z), V(.075 * sc, .08 * sc, .065 * sc), C(col)); b.shape('ico2', V(x, T + .12 * sc, z - .006 * sc), V(.08 * sc, .05 * sc, .07 * sc), C(C(col).multiplyScalar(.85))); for (const s of [-1, 1]) b.shape('box', V(x + s * .025 * sc, T + .09 * sc, z + .06 * sc), V(.025 * sc, .01 * sc, .01 * sc), C('#3a3a32')); b.shape('box', V(x, T + .055 * sc, z + .063 * sc), V(.045 * sc, .014 * sc, .01 * sc), C('#4a4a40')); };

  // ================= MEDIANOS =================

  // hacienda cacaotera: los cacaotales con mazorcas pegadas al tronco, las cajas de fermentado y los granos secando
  function cacao(seed = 1601) {
    const g = tile(Array(6).fill('grass'), seed, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.65; z <= .1; z += .2) for (let x = -.75; x <= .75; x += .2) { const xx = x + (Math.round(z * 5) % 2 ? .1 : 0); if (!inHex(xx, z, .84)) continue; b.shape('trunk', V(xx, T, z), V(.016, .08, .016), C('#5a4430')); b.shape('oct1', V(xx, T + .12, z), V(.08, .06, .08), C('#2f6a2f')); for (let k = 0; k < 3; k++) { const a = r() * 6.28; b.shape('box', V(xx + Math.cos(a) * .02, T + .03 + r() * .04, z + Math.sin(a) * .02), V(.014, .024, .014), C(['#e8a030', '#c8452a', '#d8c030'][k])); } }
    for (let k = 0; k < 3; k++) b.shape('box', V(-.35 + k * .14, T, .35), V(.12, .07, .1), C('#8a6a4a'));
    b.shape('box', V(.3, T, .4), V(.36, .006, .2), C('#d8c8a8')); for (let k = 0; k < 14; k++) b.shape('box', V(.15 + (k % 7) * .05, T + .008, .34 + Math.floor(k / 7) * .1), V(.03, .006, .04), C('#6a3a1e'));
    people(b, 3, r, i => [[-.1, .45, true], [.3, .52], [.0, -.2, true]][i]);
    g.add(mesh(b)); return g;
  }

  // platanar: las matas de plátano con racimos en bolsa azul, el cable que los lleva y la empacadora
  function platanar(seed = 1602) {
    const g = tile(Array(6).fill('grass'), seed, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.7; z <= .2; z += .22) for (let x = -.75; x <= .75; x += .22) { const xx = x + (Math.round(z * 4) % 2 ? .11 : 0); if (!inHex(xx, z, .84)) continue; b.shape('cyl6', V(xx, T, z), V(.018, .16, .018), C('#7a9a4a')); for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + r(); b.shape('box', V(xx + Math.cos(a) * .05, T + .17, z + Math.sin(a) * .05), V(.1, .006, .035), C('#4f9a3a'), { rot: E(0, -a, .4), sway: .6 }); } b.shape('box', V(xx + .02, T + .1, z), V(.025, .05, .025), C('#2f5ab8')); }
    bar(b, V(-.7, T + .2, .35), V(.6, T + .2, .35), .004, '#5a5a5a');
    b.shape('box', V(.35, T, .5), V(.36, .12, .18), C('#e6e0d2')); b.shape('box', V(.35, T + .12, .5), V(.38, .012, .2), C('#8a9aa8'));
    for (let k = 0; k < 4; k++) b.shape('box', V(-.3 + k * .12, T + .15, .35), V(.025, .05, .025), C('#2f5ab8'));
    people(b, 3, r, i => [[-.2, .3, true], [.2, .45], [.45, .4]][i]);
    g.add(mesh(b)); return g;
  }

  // pejelagarto asado: la fonda junto al río con los pejelagartos ensartados en varas sobre las brasas
  function pejelagarto(seed = 1603) {
    const g = tile(['water', 'water', 'grass', 'grass', 'grass', 'grass'], seed, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    palapa(b, -.25, T, -.3, 1.6);
    b.shape('box', V(.15, T, -.2), V(.3, .03, .08), C('#3a2a20'));
    for (let k = 0; k < 4; k++) { const x = .04 + k * .07; bar(b, V(x, T, -.25), V(x, T + .12, -.15), .006, '#8a6a4a'); b.shape('box', V(x, T + .08, -.19), V(.018, .015, .08), C('#6a5a3a'), { rot: E(-.8, 0, 0) }); }
    smoke(b, .15, T + .06, -.2, r, 3);
    for (const [x, z, c] of [[-.4, .1, '#e8433a'], [-.1, .1, '#f2c230']]) { b.shape('box', V(x, T, z), V(.16, .05, .1), C(c)); }
    lancha(b, .3, WY + .006, .45, .5, '#2f6fb5');
    people(b, 4, r, i => [[-.4, .02], [-.1, .02], [.2, -.05], [-.25, -.15]][i]);
    g.add(mesh(b)); return g;
  }

  // jícaras talladas: el taller con las jícaras labradas de figuras, el árbol de jícaro y las piezas pintadas
  function jicaras(seed = 1604) {
    const g = tile(Array(6).fill('grass'), seed, EARTH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.2, T, -.42, .45, .18, .12, '#fbf6ec', { rot: 0, wins: 2, roof: '#a8432e' });
    b.shape('trunk', V(.4, T, -.3), V(.022, .14, .022), C('#5a4430')); b.shape('oct1', V(.4, T + .18, -.3), V(.12, .07, .12), C('#3a7a36')); for (let k = 0; k < 5; k++) b.shape('ico1', V(.4 + (r() - .5) * .14, T + .12 + r() * .06, -.3 + (r() - .5) * .14), V(.022, .022, .022), C('#6f9a3a'));
    for (let i = 0; i < 12; i++) { const x = -.45 + (i % 6) * .17, z = .05 + Math.floor(i / 6) * .22; b.shape('ico1', V(x, T + .03, z), V(.04, .03, .04), C(i % 3 ? '#3a2a20' : '#c8452a')); for (let k = 0; k < 3; k++) b.shape('box', V(x - .02 + k * .02, T + .045, z + .035), V(.01, .01, .004), C(['#f2c230', '#fbf6ec', '#e8433a'][k])); }
    people(b, 3, r, i => [[-.3, -.15], [0, -.18], [.45, .4]][i]);
    g.add(mesh(b)); return g;
  }

  // puesto de pozol: las jícaras de pozol de cacao, los cántaros y la gente refrescándose a la sombra
  function pozol(seed = 1605) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (const [x, z] of [[-.3, -.15], [.25, -.1], [0, .3]]) { b.shape('box', V(x, T, z), V(.2, .06, .12), C('#a0703f')); for (let k = 0; k < 2; k++) b.shape('ico1', V(x - .05 + k * .1, T + .09, z), V(.04, .045, .04), C('#b8643a')); for (let k = 0; k < 4; k++) b.shape('cyl12', V(x - .06 + k * .04, T + .06, z + .04), V(.016, .012, .016), C('#3a2a20')); b.shape('cyl6', V(x, T, z), V(.004, .18, .004), C('#5a4632')); b.shape('cone8', V(x, T + .17, z), V(.14, .04, .14), C(['#e8433a', '#2fa3d9', '#f2c230'][Math.floor(r() * 3)])); }
    for (const [x, z] of [[-.6, .2], [.6, .3], [.5, -.5], [-.5, -.5]]) if (inHex(x, z, .9)) parkTree(b, x, z, 1.2, r);
    people(b, 7, r, i => [[-.3, -.02], [.25, .02], [0, .43], [-.15, .45], [.15, .42], [-.4, .1], [.4, .1]][i]);
    g.add(mesh(b)); return g;
  }

  // cayucos en el pantano: los pescadores en cayuco entre los popales y tulares, con las garzas
  function cayucos(seed = 1606) {
    const g = tile(['water', 'water', 'water', 'water', 'water', 'grass'], seed, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 40; i++) { const x = (r() - .5) * 1.6, z = (r() - .5) * 1.4; if (inHex(x, z, .86) && Math.abs(x - z * .4) > .15) b.shape('cone4', V(x, WY, z), V(.02, .08 + r() * .05, .02), C(['#6a9a3a', '#7aaa4a', '#8aaa5a'][i % 3]), { sway: .6 }); }
    for (const [x, z, rot] of [[.05, .1, .4], [-.15, -.3, .5]]) { b.shape('box', V(x, WY, z), V(.035, .018, .16), C('#5a3a2a'), { rot: E(0, rot, 0) }); person(b, x, WY + .015, z, '#fbf6ec', true); }
    for (let i = 0; i < 4; i++) { const x = (r() - .5) * 1, z = (r() - .5) * .8; b.shape('ico1', V(x, WY + .04, z), V(.014, .018, .03), C('#ffffff')); b.shape('box', V(x, WY, z), V(.003, .04, .003), C('#3a3a3a')); }
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // Parque-Museo La Venta: las cabezas olmecas colosales entre la selva, con el altar y el jaguar
  function laVenta() {
    const g = tile(Array(6).fill('grass'), 1611, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1611);
    olmeca(b, -.25, -.1, 2.6); olmeca(b, .3, .15, 2.1, '#5a5a4e');
    b.shape('box', V(.25, T, -.4), V(.2, .1, .12), C('#7a7a6a')); b.shape('box', V(.25, T, -.338), V(.06, .06, .006), C('#3a3a32'));
    b.shape('box', V(-.1, T - .002, .35), V(.08, .012, .5), C('#c8b898'), { rot: E(0, .5, 0) });
    selva(b, r, 12, (x, z) => Math.hypot(x + .25, z + .1) > .3 && Math.hypot(x - .3, z - .15) > .25 && Math.hypot(x - .25, z + .4) > .15);
    tourists(b, r, 5, () => [(r() - .5) * .4, .3 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Pantanos de Centla: el manglar y los canales, la torre de observación y los cocodrilos
  function centla() {
    const g = tile(['water', 'water', 'grass', 'water', 'water', 'grass'], 1612, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1612);
    for (let i = 0; i < 10; i++) { const x = (r() - .5) * 1.4, z = (r() - .5) * 1.2; if (inHex(x, z, .84)) mangrove(b, x, WY, z, .9, r); }
    const tx = .3, tz = -.3;
    for (const s of [-1, 1]) for (const t of [-1, 1]) b.shape('box', V(tx + s * .05, T, tz + t * .05), V(.012, .4, .012), C('#8a6a4a'));
    for (let k = 0; k < 3; k++) b.shape('box', V(tx, T + .12 + k * .13, tz), V(.13, .012, .13), C('#a0703f'));
    b.shape('cone4', V(tx, T + .4, tz), V(.1, .06, .1), C('#c8a860'));
    person(b, tx, T + .38, tz, '#e8433a');
    for (const [x, z] of [[-.2, .2], [.0, -.5]]) { b.shape('box', V(x, WY + .004, z), V(.03, .012, .12), C('#4a5a3a')); b.shape('box', V(x, WY + .01, z + .07), V(.02, .008, .03), C('#4a5a3a')); }
    lancha(b, -.3, WY + .006, -.15, .5, '#fbf6ec');
    g.add(mesh(b)); return g;
  }

  // Comalcalco: las pirámides hechas de ladrillo cocido, la Gran Acrópolis y el árbol de cacao
  function comalcalco() {
    const g = tile(Array(6).fill('grass'), 1613, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1613);
    stepPyramid(b, -.2, -.2, .5, 4, .08, LADRILLO, { shrink: .8 });
    for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) b.shape('box', V(-.2 - .2 + k * .08, T + .02 + i * .08, -.2 + .25 * Math.pow(.8, i) + .002), V(.06, .006, .004), C(LADRILLO2));
    b.shape('box', V(.35, T, .2), V(.4, .12, .3), C(LADRILLO)); b.shape('box', V(.35, T + .12, .2), V(.25, .1, .15), C(LADRILLO2));
    for (let k = 0; k < 3; k++) b.shape('box', V(.27 + k * .08, T + .14, .276), V(.04, .06, .004), C('#3a2a20'));
    selva(b, r, 8, (x, z) => Math.hypot(x + .2, z + .2) > .4 && Math.hypot(x - .35, z - .2) > .3);
    tourists(b, r, 5, () => [(r() - .5) * .5, .4 + r() * .15]);
    g.add(mesh(b)); return g;
  }

  // Catedral del Señor de Tabasco: las dos agujas blancas altísimas y la fachada moderna
  function catedral() {
    const g = tile(Array(6).fill('grass'), 1614, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1614);
    b.shape('box', V(0, T, -.3), V(.4, .24, .4), C('#f4f2ec'));
    b.gable(0, T + .24, -.3, .42, .42, .08, C('#c8c4bc'), Math.PI / 2);
    for (const s of [-1, 1]) { b.shape('box', V(s * .16, T, -.08), V(.08, .5, .08), C('#fbfbf8')); b.shape('cone4', V(s * .16, T + .5, -.08), V(.06, .3, .06), C('#e8e6e0')); b.shape('box', V(s * .16, T + .8, -.08), V(.004, .06, .004), C('#5a5a5a')); for (let k = 0; k < 6; k++) b.shape('box', V(s * .16, T + .05 + k * .07, -.038), V(.025, .04, .004), C('#5a7a8a')); }
    b.shape('box', V(0, T, -.08), V(.24, .3, .06), C('#fbfbf8')); b.shape('box', V(0, T, -.048), V(.08, .14, .006), C('#5a4a3a'));
    b.shape('box', V(0, T - .002, .35), V(.8, .012, .4), C('#e6e0d2'));
    sembrar(b, r, 6, 'palma', (x, z) => z > .1 && Math.abs(x) > .3);
    tourists(b, r, 8, () => [(r() - .5) * .7, .15 + r() * .35]);
    g.add(mesh(b)); return g;
  }

  // Torre del Caballero y el río Grijalva: el mirador sobre el río, el puente peatonal y las lanchas
  function torreCaballero() {
    const g = tile(['water', 'water', 'water', 'grass', 'grass', 'grass'], 1615, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1615);
    b.shape('box', V(-.2, T, -.35), V(.14, .45, .14), C('#e8e2d6'));
    b.shape('box', V(-.2, T + .45, -.35), V(.2, .03, .2), C('#c8352e')); b.shape('box', V(-.2, T + .48, -.35), V(.16, .06, .16), C('#cfe6ee'));
    bar(b, V(-.1, T + .1, -.3), V(.45, T + .1, .4), .06, '#d8d4cc', .012);
    for (let k = 0; k < 4; k++) b.shape('box', V(.04 + k * .12, T * .35, -.1 + k * .17), V(.02, .1, .02), C('#c8c4bc'));
    for (const [x, z, c] of [[.4, .0, '#fbf6ec'], [-.2, .35, '#e8433a']]) boat(b, x, WY, z, 1.5, c);
    sembrar(b, r, 6, 'palma', (x, z) => z < -.5 || x < -.5);
    tourists(b, r, 5, () => [-.4 + r() * .4, -.15]);
    g.add(mesh(b)); return g;
  }

  // Yumká: la selva, la sabana y la laguna del parque, con elefantes, jirafas y el trenecito
  function yumka() {
    const g = tile(['grass', 'grass', 'grass', 'water', 'water', 'grass'], 1616, { grass: { top: '#8aaa5a', side: '#6e8a44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1616);
    for (const [x, z, rot] of [[.2, .1, .5], [-.1, .3, 2]]) { b.shape('box', V(x, T + .04, z), V(.07, .06, .1), C('#8a8478'), { rot: E(0, rot, 0) }); for (let k = 0; k < 4; k++) b.shape('box', V(x + (k % 2 ? .025 : -.025), T, z + (k > 1 ? .03 : -.03)), V(.018, .04, .018), C('#8a8478')); b.shape('box', V(x + Math.sin(rot) * .06, T + .06, z + Math.cos(rot) * .06), V(.04, .04, .03), C('#8a8478'), { rot: E(0, rot, 0) }); b.shape('box', V(x + Math.sin(rot) * .08, T + .02, z + Math.cos(rot) * .08), V(.01, .04, .01), C('#8a8478')); }
    for (let i = 0; i < 3; i++) { const x = .4 + i * .08, z = -.3; b.shape('box', V(x, T, z), V(.008, .08, .008), C('#d8a050')); b.shape('box', V(x, T + .08, z), V(.03, .03, .06), C('#e8b060')); bar(b, V(x, T + .1, z + .02), V(x, T + .2, z + .04), .012, '#e8b060'); }
    for (let k = 0; k < 3; k++) b.shape('box', V(-.3 + k * .1, T + .03, -.05), V(.08, .05, .06), C(['#c8352e', '#f2c230', '#2fa3d9'][k]));
    for (let i = 0; i < 4; i++) { b.shape('trunk', V(-.5 + i * .3, T, .55), V(.016, .14, .016), C('#6e5640')); b.shape('cyl12', V(-.5 + i * .3, T + .14, .55), V(.12, .025, .1), C('#6f9a3e')); }
    g.add(mesh(b)); return g;
  }

  // Grutas de Coconá: la cueva con sus galerías, el lago adentro y las estalactitas iluminadas
  function cocona() {
    const g = tile(Array(6).fill('grass'), 1617, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1617);
    for (let i = 0; i < 10; i++) { const a = Math.PI * (.05 + i / 9 * .9), x = Math.cos(a) * .55, z = -Math.sin(a) * .45 + .05; b.shape('ico1', V(x, T - .02, z), V(.18, .45, .15), C(['#8a8070', '#9a9080'][i % 2]), { jitter: .1, rand: r }); }
    b.shape('box', V(0, T - .002, -.15), V(.8, .012, .5), C('#3a3430'));
    b.shape('cyl12', V(0, T, -.2), V(.18, .012, .12), C('#3f8fa0'));
    for (let i = 0; i < 8; i++) { const x = (r() - .5) * .6, z = -.35 + r() * .35; b.shape('cone4', V(x, T + .42, z), V(.02, .1, .02), C('#e8d8a8'), { rot: E(Math.PI, 0, 0) }); b.shape('oct1', V(x, T + .3, z), V(.006, .006, .006), C('#fff1b8')); }
    for (let i = 0; i < 5; i++) b.shape('cone4', V((r() - .5) * .6, T, -.35 + r() * .3), V(.025, .08, .025), C('#d8c8a0'));
    selva(b, r, 8, (x, z) => z > .3);
    tourists(b, r, 4, () => [(r() - .5) * .3, .15 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Cascadas de Agua Blanca: escalones de agua blanca entre la selva y las pozas para nadar
  function aguaBlanca() {
    const g = tile(Array(6).fill('grass'), 1618, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1618);
    for (let i = 0; i < 4; i++) { const z = -.45 + i * .22, y = T + (3 - i) * .08, x = (i % 2 ? .05 : -.05); b.shape('box', V(x, T, z), V(.5, y - T + .02, .2), C('#8a8070')); b.shape('box', V(x, y + .02, z), V(.4, .006, .16), C('#5fb8c8')); if (i < 3) b.shape('box', V(x, y - .06, z + .1), V(.36, .08, .02), C('#e8f6fa'), { sway: .2 }); }
    b.shape('box', V(0, T - .002, .45), V(.4, .012, .2), C('#5fb8c8'));
    selva(b, r, 12, (x, z) => Math.abs(x) > .32);
    for (let i = 0; i < 4; i++) b.shape('oct1', V((r() - .5) * .3, T + .02, .45), V(.012, .012, .012), C('#c68a5a'));
    g.add(mesh(b)); return g;
  }

  // Boca del Cerro (Usumacinta): el río ancho entrando al cañón entre paredes de selva
  function usumacinta() {
    const g = tile(['grass', 'water', 'grass', 'grass', 'water', 'grass'], 1619, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1619);
    barranca(b, -1, .3, .3, ['#7a7a5a', '#6a6a4a', '#8a8a6a']); barranca(b, 1, .3, .3, ['#7a7a5a', '#6a6a4a', '#8a8a6a']);
    for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const x = s * (.35 + r() * .35), z = (r() - .5) * 1.3; if (inHex(x, z, .86)) { b.shape('oct1', V(x, T + .32, z), V(.1, .05, .1), C(['#3f7a3a', '#4f8a42'][i % 2])); } }
    lancha(b, 0, WY + .006, .2, 0, '#e8433a');
    g.add(mesh(b)); return g;
  }

  // Pomoná: la zona maya de la sierra con sus templos escalonados entre la vegetación
  function pomona() {
    const g = tile(Array(6).fill('grass'), 1620, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1620);
    b.shape('box', V(0, T, -.1), V(.8, .05, .6), C('#a8a088'));
    stepPyramid(b, -.15, -.25, .36, 4, .07, '#b8ac94', { shrink: .78 });
    stepPyramid(b, .3, .05, .22, 3, .06, '#a8a088', { shrink: .78 });
    for (let i = 0; i < 4; i++) b.shape('box', V(-.35 + i * .12, T + .05, .15), V(.08, .04, .06), C('#988c74'));
    selva(b, r, 12, (x, z) => !inHex(x, z + .1, .58));
    tourists(b, r, 4, () => [(r() - .5) * .5, .1 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Kolem Jaa': la tirolesa y los puentes colgantes sobre el río entre la selva de la sierra
  function kolemJaa() {
    const g = tile(['grass', 'water', 'grass', 'grass', 'water', 'grass'], 1621, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1621);
    selva(b, r, 14, (x, z) => Math.abs(x) > .2);
    bar(b, V(-.6, T + .45, -.3), V(.6, T + .25, .3), .004, '#3a3a3a');
    for (const [x, z, h] of [[-.6, -.3, .45], [.6, .3, .25]]) { b.shape('box', V(x, T, z), V(.04, h, .04), C('#8a6a4a')); b.shape('box', V(x, T + h, z), V(.1, .012, .1), C('#a0703f')); }
    for (let i = 0; i <= 8; i++) { const t = i / 8, x = -.25 + t * .5; b.shape('box', V(x, T + .12 - Math.sin(t * Math.PI) * .04, -.4), V(.05, .006, .06), C('#a0703f')); }
    person(b, .05, T + .3, .0, '#f2c230');
    g.add(mesh(b)); return g;
  }

  // Tapijulapa: el pueblo de casas blancas con zoclo rojo y teja, en la sierra, con su iglesia en lo alto
  function tapijulapa() {
    const g = tile(Array(6).fill('grass'), 1622, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1622);
    b.shape('ico2', V(.1, T - .08, -.35), V(.45, .25, .3), C('#5f8a44'));
    templo(b, .1, -.35, .7, 0, { col: '#fbf6ec', trim: '#c8352e', towers: 1, domeCol: '#c8553d', y: T + .14 });
    for (let i = 0; i < 12; i++) { const x = -.65 + (i % 6) * .24 + (r() - .5) * .04, z = .05 + Math.floor(i / 6) * .25; if (!inHex(x, z, .86)) continue; b.shape('box', V(x, T, z), V(.15, .1, .12), C('#fbf6ec')); b.shape('box', V(x, T, z), V(.152, .03, .122), C('#c8352e')); b.gable(x, T + .1, z, .17, .14, .06, C('#b8432e'), 0); }
    for (let i = 0; i < 8; i++) b.shape('box', V(.1, T + i * .018, .0 - i * .035), V(.08, .018, .035), C('#d8ccb2'));
    tourists(b, r, 5, () => [(r() - .5) * 1, .18]);
    g.add(mesh(b)); return g;
  }

  // Villa Luz: las cascadas de agua azul turquesa que brotan entre las rocas y la selva, con la casa de Garrido
  function villaLuz() {
    const g = tile(Array(6).fill('grass'), 1623, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1623);
    for (let i = 0; i < 6; i++) { const x = -.5 + i * .2, z = -.35 + (i % 2) * .1, h = .1 + r() * .1; b.shape('ico1', V(x, T, z), V(.12, h, .1), C('#c8c0b0'), { jitter: .1, rand: r }); b.shape('box', V(x, T, z + .1), V(.1, h, .02), C('#7fd8e0'), { sway: .2 }); }
    b.shape('box', V(0, T - .002, .15), V(1.1, .012, .3), C('#5fd0d8'));
    b.shape('box', V(.45, T, .5), V(.22, .12, .14), C('#fbf6ec')); b.gable(.45, T + .12, .5, .24, .16, .06, C('#b8432e'), 0);
    selva(b, r, 10, (x, z) => z < -.45 || (z > .35 && x < .2));
    for (let i = 0; i < 4; i++) b.shape('oct1', V((r() - .5) * .8, T + .02, .15), V(.012, .012, .012), C('#c68a5a'));
    g.add(mesh(b)); return g;
  }

  // Laguna de las Ilusiones: la laguna en la ciudad con el manatí, los cocodrilos y el malecón
  function ilusiones() {
    const g = tile(['water', 'water', 'water', 'water', 'grass', 'grass'], 1624, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1624);
    for (let i = 0; i < 6; i++) { const x = -.6 + i * .25; b.shape('box', V(x, T, -.55), V(.18, .2 + r() * .2, .14), C(['#fbf6ec', '#e8e2d6', '#d8e4ea'][i % 3])); }
    b.shape('box', V(0, T - .002, -.38), V(1.4, .012, .08), C('#e6e0d2'));
    for (let i = 0; i < 5; i++) palm(b, -.5 + i * .25, T, -.4, .8, r, false);
    b.shape('ico1', V(.1, WY - .005, .2), V(.05, .025, .1), C('#7a8a90')); b.shape('cone4', V(.1, WY, .1), V(.04, .03, .01), C('#7a8a90'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(-.3, WY + .004, .1), V(.03, .012, .12), C('#4a5a3a'));
    g.add(mesh(b)); return g;
  }

  // Playa de Chiltepec: la barra de arena entre el río y el mar, los cocales, el muelle de los pescadores en el río, las lanchas y las palapas de mariscos
  function chiltepec(seed = 1625) {
    const E6 = ['sea', 'sea', 'beach', 'water', 'water', 'beach'];
    const g = tile(E6, seed, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed), K = terreno(E6, seed, T);
    // el cocal: palmas de coco por toda la barra
    for (const [x, z] of K.pts(['beach'], 12, r, { sep: .11, aparte: ['sea', 'water'], d: .05 })) palm(b, x, BY, z, .8 + r() * .3, r, true);
    // las palapas de mariscos viendo al mar, con sus mesas y la gente
    for (const [x, z] of K.pts(['beach'], 3, r, { sep: .2, aparte: ['water'], d: .15 }).filter(p => !K.lejos(p[0], p[1], ['sea'], .2))) { palapa(b, x, BY, z, 1.2); b.shape('cyl6', V(x, BY, z), V(.03, .03, .03), C('#e8e2d4')); person(b, x + .04, BY, z + .03, PEOPLE[Math.floor(r() * 8)]); }
    // el muelle de los pescadores en el río, con las lanchas y el mangle de la orilla
    const [mx, mz] = K.cerca(['beach'], ['water'], .01, .06, { cx: -.2, cz: -.15 });
    franja(b, mx, mz, mx - .08, mz - .22, .05, '#a0703f', { y: BY - .01, h: .012 });
    for (let k = 1; k < 4; k++) { const t = k / 3.5; b.shape('box', V(mx - .08 * t, WY - .03, mz - .22 * t), V(.01, BY - WY + .02, .01), C('#6a4a2e')); }
    for (const [x, z] of K.pts(['water'], 3, r, { sep: .15, aparte: ['beach'], d: .05 })) boat(b, x, WY + .01, z, r() * 3, ['#2f6fb5', '#e8433a', '#3a9a6a'][Math.floor(r() * 3)]);
    for (const [x, z] of K.pts(['beach'], 30, r, { sep: .07 }).filter(p => !K.lejos(p[0], p[1], ['water'], .05) && K.lejos(p[0], p[1], ['sea'], .2)).slice(0, 6)) mangrove(b, x, BY, z, .7, r);
    // las redes tendidas a secar y las lanchas en el mar
    for (let k = 0; k < 2; k++) { const [x, z] = K.pts(['beach'], 1, r, { aparte: ['sea', 'water'], d: .1 })[0] || [0, 0]; for (const s of [-1, 1]) b.shape('box', V(x + s * .06, BY, z), V(.006, .06, .006), C('#6a4a2e')); b.shape('box', V(x, BY + .03, z), V(.12, .05, .002), C('#3a6a8a')); }
    for (const [x, z] of K.pts(['sea'], 2, r, { sep: .3, aparte: ['beach'], d: .12 })) boat(b, x, WY + .01, z, .3, '#fbf6ec');
    for (let i = 0; i < 6; i++) foam(b, -.1 + i * .16, WY + .004, .1 + r() * .45, .08, r() * .6);
    g.add(mesh(b)); return g;
  }

  return {
    cacao, platanar, pejelagarto, jicaras, pozol, cayucos,
    laVenta, centla, comalcalco, catedral, torreCaballero, yumka, cocona, aguaBlanca,
    usumacinta, pomona, kolemJaa, tapijulapa, villaLuz, ilusiones, chiltepec,
  };
});
