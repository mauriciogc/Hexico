// Veracruz: medianos y pro. Se registra como «ver».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, house, palm, palapa, boat, foam, coffee, cow, ceiba, bigLeaf, monkey } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const COSTA = ['sea', 'sea', 'sea', 'beach', 'beach', 'beach'];
const TROPICAL = { grass: { top: '#6faa4a', side: '#5a8a3a' } };
const TLACO = ['#e8433a', '#f2c230', '#2f8fb5', '#e84a8a', '#3a9a6a', '#9b59b6', '#f07a1a', '#7fb8e0'];

registrar('ver', ctx => {
  const { tile, mesh, T } = ctx;
  const { franja, parkTree, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, volcan, laguna, estatua, lancha, faro, sembrar, barranca } = estadoKit(T);
  const WY = T * .35, BY = T * .62;
  const selva = (b, r, n, keep) => { for (let i = 0; i < n * 3 && n > 0; i++) { const x = (r() - .5) * 1.8, z = (r() - .5) * 1.6; if (!inHex(x, z, .88) || !keep(x, z)) continue; n--; (i % 3 ? ceiba : bigLeaf)(b, x, T, z, .9 + r() * .3, r); } };

  // ================= MEDIANOS =================

  // vainilla de Papantla: las enredaderas en sus tutores, las vainas secándose al sol en petates
  function vainilla(seed = 1201) {
    const g = tile(Array(6).fill('grass'), seed, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.65; z <= .1; z += .18) for (let x = -.7; x <= .7; x += .18) { if (!inHex(x, z, .84)) continue; b.shape('trunk', V(x, T, z), V(.012, .16, .012), C('#6e5640')); for (let k = 0; k < 2; k++) b.shape('box', V(x + (r() - .5) * .02, T + .04 + k * .045, z + .012), V(.03, .03, .01), C('#4f9a3a'), { rot: E(0, r() * 3, 0) }); }
    for (let k = 0; k < 3; k++) { const z = .3 + k * .14; b.shape('box', V(-.15, T, z), V(.6, .006, .1), C('#d8c090')); for (let i = 0; i < 9; i++) b.shape('box', V(-.42 + i * .065, T + .006, z), V(.008, .006, .07), C('#3a2418')); }
    b.shape('box', V(.45, T, .4), V(.2, .1, .14), C('#fbf6ec')); b.gable(.45, T + .1, .4, .22, .16, .08, C('#c8a860'), 0);
    people(b, 3, r, i => [[-.3, .22, true], [.2, -.2, true], [.3, .5]][i]);
    g.add(mesh(b)); return g;
  }

  // beneficio de café (Coatepec): los patios de secado con el grano rojo y café, rastrillos y la bodega
  function beneficio(seed = 1202) {
    const g = tile(Array(6).fill('grass'), seed, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 4; i++) { const x = -.35 + (i % 2) * .4, z = -.1 + Math.floor(i / 2) * .35; b.shape('box', V(x, T - .002, z), V(.36, .012, .3), C('#d8d0c0')); b.shape('box', V(x, T + .006, z), V(.32, .006, .26), C(['#a8342a', '#6a3a1e', '#8a5a2a', '#5a3a1e'][i])); for (let k = 0; k < 6; k++) b.shape('box', V(x - .12 + k * .05, T + .01, z + (r() - .5) * .2), V(.03, .004, .01), C('#3a2418')); }
    b.shape('box', V(.2, T, -.5), V(.6, .16, .2), C('#f2e6cc')); b.gable(.2, T + .16, -.5, .62, .22, .08, C('#a8432e'), 0);
    for (let k = 0; k < 6; k++) b.shape('box', V(-.4 + (k % 3) * .07, T + Math.floor(k / 3) * .05, -.45), V(.06, .05, .05), C('#c8b088'));
    sembrar(b, r, 4, 'arbol', (x, z) => z > .45);
    people(b, 3, r, i => [[-.35, -.1, true], [.05, .25, true], [-.35, .25]][i]);
    g.add(mesh(b)); return g;
  }

  // fandango jarocho: la tarima con los zapateadores, el arpa, las jaranas y la gente alrededor
  function fandango(seed = 1203) {
    const g = tile(Array(6).fill('grass'), seed, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(0, T, 0), V(.4, .04, .3), C('#a0703f'));
    for (let i = 0; i < 4; i++) { const x = -.32 + i * .06; person(b, x, T, -.25, '#fbf6ec', true); }
    b.shape('box', V(-.15, T + .02, -.3), V(.012, .14, .05), C('#8a5a2a'), { rot: E(0, 0, .3) });
    for (let i = 0; i < 6; i++) { const a = r() * Math.PI * 2; person(b, Math.cos(a) * .4, T, Math.sin(a) * .32 + .05, PEOPLE[i % 8]); }
    for (const [x, z] of [[.6, .2], [-.6, .35], [.5, -.45]]) if (inHex(x, z, .9)) palm(b, x, T, z, 1, r, true);
    g.add(mesh(b));
    const ds = [];
    for (let i = 0; i < 4; i++) { const db = new Builder(); db.shape('cone8', V(0, 0, 0), V(.03, .06, .03), C('#fbf6ec')); db.shape('oct1', V(0, .07, 0), V(.012, .012, .012), C('#c68a5a')); if (i % 2) db.shape('box', V(0, .03, .016), V(.04, .02, .004), C('#e8433a')); else db.shape('cyl6', V(0, .078, 0), V(.022, .004, .022), C('#e2c87a')); const m = mesh(db); m.position.set(-.12 + i * .08, T + .04, (i % 2 ? .06 : -.04)); g.add(m); ds.push(m); }
    g.userData.update = t => ds.forEach((m, i) => { m.position.y = T + .04 + Math.abs(Math.sin(t * 10 + i * 1.7)) * .008; });
    return g;
  }

  // pesca en Alvarado: las lanchas en la orilla, las redes tendidas y el puesto de mariscos
  function pescaAlvarado(seed = 1204) {
    const g = tile(['water', 'water', 'water', 'grass', 'grass', 'grass'], seed, { grass: { top: '#c8b88a', side: '#a8986e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (const [x, z, rot, c] of [[.3, .3, .4, '#2f6fb5'], [-.1, .45, .9, '#e8433a'], [.5, .0, 1.4, '#3a9a6a']]) boat(b, x, WY, z, rot, c);
    for (let k = 0; k < 2; k++) { const z = -.25 - k * .2; for (const x of [-.6, .1]) b.shape('box', V(x, T, z), V(.01, .14, .01), C('#8a6a4a')); for (let i = 0; i < 7; i++) b.shape('box', V(-.55 + i * .09, T + .08, z), V(.08, .1, .003), C('#3a6a7a'), { sway: .4 }); }
    b.shape('box', V(.45, T, -.4), V(.24, .1, .16), C('#7fb8e0')); b.gable(.45, T + .1, -.4, .26, .18, .08, C('#c8a860'), 0);
    for (let k = 0; k < 4; k++) b.shape('cyl12', V(.35 + k * .06, T, -.25), V(.025, .04, .025), C('#c8c8c0'));
    people(b, 4, r, i => [[-.2, -.1], [.2, -.1, true], [.4, -.2], [-.4, -.45, true]][i]);
    g.add(mesh(b)); return g;
  }

  // ganado cebú: el potrero tropical con vacas blancas de joroba, la garza y el corral
  function cebu(seed = 1205) {
    const g = tile(Array(6).fill('grass'), seed, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 8; i++) { const x = -.6 + r() * 1, z = -.4 + r() * .8, rot = r() * 6, c = Math.cos(rot), s = Math.sin(rot); if (!inHex(x, z, .82)) continue; for (const [f, sd] of [[-.03, -.013], [-.03, .013], [.03, -.013], [.03, .013]]) b.shape('box', V(x + s * f + c * sd, T, z + c * f - s * sd), V(.009, .03, .009), C('#d8d0c0')); b.shape('box', V(x, T + .028, z), V(.04, .035, .085), C('#f2eee6'), { rot: E(0, rot, 0) }); b.shape('box', V(x + s * .02, T + .06, z + c * .02), V(.025, .02, .025), C('#e8e2d6'), { rot: E(0, rot, 0) }); b.shape('box', V(x + s * .05, T + .035, z + c * .05), V(.024, .026, .03), C('#d8d0c0'), { rot: E(0, rot, 0) }); b.shape('ico1', V(x - s * .01, T + .07, z - c * .01), V(.008, .01, .014), C('#ffffff')); }
    for (const [x, z] of [[.6, .3], [-.65, .2], [.3, -.6]]) if (inHex(x, z, .9)) palm(b, x, T, z, 1, r, false);
    sembrar(b, r, 3, 'arbol', (x, z) => z > .5);
    person(b, .1, T, .5, '#fbf6ec', true);
    g.add(mesh(b)); return g;
  }

  // naranjal (Álamo): árboles con naranjas, la carreta de reja y las cajas en la orilla del camino
  function naranjal(seed = 1206) {
    const g = tile(Array(6).fill('grass'), seed, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.62; z <= .35; z += .24) for (let x = -.75; x <= .75; x += .24) { const xx = x + (Math.round(z * 4) % 2 ? .12 : 0); if (!inHex(xx, z, .84)) continue; b.shape('trunk', V(xx, T, z), V(.016, .05, .016), C('#5a4430')); b.shape('oct1', V(xx, T + .1, z), V(.085, .08, .085), C('#3a7a36'), { sway: .3 }); for (let k = 0; k < 3; k++) { const a = r() * 6.28; b.shape('box', V(xx + Math.cos(a) * .07, T + .07 + r() * .06, z + Math.sin(a) * .07), V(.018, .018, .018), C('#f28a1a')); } }
    b.shape('box', V(0, T - .002, .55), V(1.4, .012, .14), C('#c8b088'));
    for (let k = 0; k < 8; k++) b.shape('box', V(-.4 + (k % 4) * .07, T + Math.floor(k / 4) * .04, .45), V(.06, .04, .05), C('#c9a27a'));
    b.shape('box', V(.3, T + .03, .55), V(.2, .06, .1), C('#e8433a')); b.shape('box', V(.3, T + .09, .55), V(.18, .04, .09), C('#f28a1a'));
    people(b, 3, r, i => [[-.1, .1, true], [.35, -.2, true], [-.4, .55]][i]);
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // El Tajín: la Pirámide de los Nichos, con sus cuerpos llenos de ventanitas, entre la selva
  function tajin() {
    const g = tile(Array(6).fill('grass'), 1211, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1211);
    let w = .66, y = T; const z0 = -.1;
    for (let i = 0; i < 6; i++) { b.shape('box', V(0, y, z0), V(w, .07, w), C('#b8a890')); b.shape('box', V(0, y + .06, z0), V(w * 1.04, .012, w * 1.04), C('#a89880')); for (let k = 0; k < Math.round(w * 14); k++) { const t = -w / 2 + .03 + k * (w - .06) / Math.max(1, Math.round(w * 14) - 1); for (const [dx, dz] of [[t, w / 2 + .001], [w / 2 + .001, t], [t, -w / 2 - .001], [-w / 2 - .001, t]]) b.shape('box', V(dx, y + .015, z0 + dz), V(Math.abs(dz) > Math.abs(dx) ? .022 : .004, .035, Math.abs(dz) > Math.abs(dx) ? .004 : .022), C('#3a3028')); } y += .07; w *= .84; }
    b.shape('box', V(0, y, z0), V(w * .7, .06, w * .7), C('#c8b8a0'));
    bar(b, V(0, T, z0 + .33 + .06), V(0, y, z0 + w * .4), .13, '#c8b8a0', .02);
    selva(b, r, 10, (x, z) => Math.hypot(x, z - z0) > .5);
    tourists(b, r, 6, () => [(r() - .5) * .6, .35 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // los Voladores de Papantla: el palo altísimo con los cuatro voladores girando de cabeza y el caporal arriba
  function voladores() {
    const g = tile(Array(6).fill('grass'), 1212, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1212);
    const PH = .85;
    b.shape('cyl6', V(0, T, 0), V(.014, PH, .014), C('#8a6a4a'));
    b.shape('box', V(0, T + PH, 0), V(.06, .015, .06), C('#5a4632'));
    person(b, 0, T + PH + .015, 0, '#e8433a'); b.shape('cone8', V(0, T + PH + .07, 0), V(.02, .03, .02), C('#f2c230'));
    for (let i = 0; i < 4; i++) bar(b, V(0, T + PH - .02, 0), V(Math.cos(i * 1.57) * .05, T + PH - .1, Math.sin(i * 1.57) * .05), .004, '#3a3a3a');
    templo(b, -.4, -.45, .7, .4, { col: '#fbf6ec', towers: 1, domeCol: '#c8553d' });
    tourists(b, r, 12, () => { const a = r() * Math.PI * 2; return [Math.cos(a) * (.35 + r() * .2), Math.sin(a) * (.35 + r() * .2)]; });
    g.add(mesh(b));
    const vs = [];
    for (let i = 0; i < 4; i++) { const vb = new Builder(); vb.shape('cyl6', V(0, -.05, 0), V(.012, .05, .012), C('#e8433a')); vb.shape('oct1', V(0, -.065, 0), V(.012, .012, .012), C('#c68a5a')); vb.shape('cone8', V(0, -.085, 0), V(.022, .03, .022), C(['#f2c230', '#2fa3d9', '#e84a8a', '#4caf50'][i]), { rot: E(Math.PI, 0, 0) }); for (let k = 0; k < 3; k++) vb.shape('box', V(0, -.05 - k * .01, .012), V(.03, .006, .004), C(['#f2c230', '#2fa3d9', '#e84a8a'][k]), { sway: 1 }); const m = mesh(vb); g.add(m); vs.push(m); }
    g.userData.update = t => vs.forEach((m, i) => { const k = (t * .05) % 1, a = t * 1.1 + i * Math.PI / 2, rad = .06 + k * .28; m.position.set(Math.cos(a) * rad, T + PH - .1 - k * (PH - .15), Math.sin(a) * rad); m.rotation.y = -a; });
    return g;
  }

  // Pico de Orizaba (Citlaltépetl): el volcán más alto del país, nevado, con su bosque y los pueblos al pie
  function picoOrizaba() {
    const g = tile(Array(6).fill('grass'), 1213, { grass: { top: '#8faa6a', side: '#6f8a50' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1213);
    volcan(b, r, 0, -.15, .62, .95, { col: '#7a6e66', snow: .5 });
    for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = .55 + r() * .3, x = Math.cos(a) * d, z = -.15 + Math.sin(a) * d * .85; if (inHex(x, z, .88)) fir(b, x, T, z, .7 + r() * .3, r); }
    for (let i = 0; i < 5; i++) house(b, -.3 + i * .14, T, .6, .1, .08, .07, ['#fbf6ec', '#f6d36b', '#e98a5b'][i % 3], 0, r);
    g.add(mesh(b)); return g;
  }

  // San Juan de Ulúa: la fortaleza de piedra sobre el mar, con sus baluartes, garitas y el muelle
  function ulua() {
    const g = tile(Array(6).fill('sea'), 1214, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1214);
    const ST = '#a89a8a', ST2 = '#988a7a';
    b.shape('box', V(0, WY - .05, -.05), V(.9, .12, .7), C('#8a7e72'));
    b.shape('box', V(0, WY + .07, -.05), V(.8, .14, .6), C(ST));
    for (const [x, z] of [[-.4, -.35], [.4, -.35], [-.4, .25], [.4, .25]]) { b.shape('box', V(x, WY + .07, z), V(.16, .18, .16), C(ST2), { rot: E(0, .785, 0) }); b.shape('cyl12', V(x, WY + .25, z), V(.03, .06, .03), C(ST)); b.shape('cone8', V(x, WY + .31, z), V(.035, .03, .035), C(ST2)); }
    for (let i = 0; i < 9; i++) b.shape('box', V(-.36 + i * .09, WY + .21, .25), V(.035, .03, .02), C(ST2));
    b.shape('box', V(0, WY + .21, -.05), V(.3, .12, .2), C('#e6dcc6'));
    b.shape('box', V(.5, WY, .45), V(.06, .015, .4), C('#a0703f'), { rot: E(0, .6, 0) });
    for (let i = 0; i < 6; i++) foam(b, (r() - .5) * 1.2, WY + .004, .42 + r() * .2, .08, r());
    for (let i = 0; i < 5; i++) person(b, (r() - .5) * .5, WY + .21, -.25 + r() * .1, PEOPLE[i]);
    g.add(mesh(b)); return g;
  }

  // el malecón y el faro de Veracruz: el paseo junto al mar, el faro Carranza y los barcos del puerto
  function malecon() {
    const g = tile(['sea', 'sea', 'sea', 'grass', 'grass', 'grass'], 1215, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1215);
    b.shape('box', V(-.1, T, -.3), V(.4, .22, .24), C('#f2e6cc')); b.shape('box', V(-.1, T + .22, -.3), V(.42, .02, .26), C('#d8c8a8'));
    for (let i = 0; i < 4; i++) b.shape('box', V(-.25 + i * .1, T + .04, -.178), V(.05, .14, .004), C('#5a6a7a'));
    faro(b, -.1, -.3, .3, { a: '#fbf6ec', c: '#5a7a8a' });
    for (let i = 0; i < 6; i++) { const x = -.6 + i * .25; b.shape('cyl6', V(x, T, -.02), V(.005, .14, .005), C('#3a3a46')); b.shape('oct1', V(x, T + .14, -.02), V(.014, .014, .014), C('#fff1b8')); }
    for (let i = 0; i < 4; i++) palm(b, -.55 + i * .35, T, -.55, .9, r, false);
    b.shape('box', V(.3, WY, .45), V(.12, .1, .5), C('#c8352e'), { rot: E(0, 1.2, 0) }); b.shape('box', V(.3, WY + .1, .45), V(.1, .08, .2), C('#fbf6ec'), { rot: E(0, 1.2, 0) });
    boat(b, -.3, WY, .35, .5, '#2f6fb5');
    tourists(b, r, 8, () => [(r() - .5) * 1.2, -.1 + r() * .06]);
    g.add(mesh(b)); return g;
  }

  // Museo de Antropología de Xalapa: el museo escalonado entre jardines con las cabezas olmecas
  function museoXalapa() {
    const g = tile(Array(6).fill('grass'), 1216, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1216);
    for (let i = 0; i < 4; i++) b.shape('box', V(-.1 + i * .02, T, -.4 + i * .1), V(.8 - i * .1, .1 + i * .02, .12), C('#e8e2d4'));
    for (let i = 0; i < 4; i++) b.shape('box', V(-.1 + i * .02, T + .1 + i * .02, -.4 + i * .1), V(.8 - i * .1, .02, .04), C('#8fb3c9'));
    const head = (x, z, sc) => { b.shape('box', V(x, T, z), V(.12 * sc, .02 * sc, .1 * sc), C('#a8a090')); b.shape('ico2', V(x, T + .08 * sc, z), V(.075 * sc, .08 * sc, .065 * sc), C('#7a786c')); b.shape('ico2', V(x, T + .12 * sc, z - .006 * sc), V(.08 * sc, .05 * sc, .07 * sc), C('#6a685e')); for (const s of [-1, 1]) b.shape('box', V(x + s * .03 * sc, T + .09 * sc, z + .065 * sc), V(.03 * sc, .015 * sc, .01 * sc), C('#4a4a44')); b.shape('box', V(x, T + .05 * sc, z + .07 * sc), V(.05 * sc, .015 * sc, .01 * sc), C('#4a4a44')); };
    head(-.35, .3, 1.8); head(.2, .35, 1.6); head(.5, .0, 1.3);
    for (let i = 0; i < 10; i++) b.shape('box', V(-.05, T + i * .01, .6 - i * .025), V(.2, .01, .03), C('#d8d0c0'));
    sembrar(b, r, 6, 'arbol', (x, z) => z > .5 || x < -.6);
    tourists(b, r, 6, () => [(r() - .5) * .9, .1 + r() * .4]);
    g.add(mesh(b)); return g;
  }

  // Cempoala: los templos totonacas de muros redondeados y escalinatas, y el muro de almenas
  function cempoala() {
    const g = tile(Array(6).fill('grass'), 1217, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1217);
    const W = '#e8e2d4';
    stepPyramid(b, -.2, -.25, .45, 4, .065, W, { shrink: .8 });
    for (let i = 0; i < 3; i++) b.shape('cyl12', V(.4, T + i * .05, .1), V(.2 - i * .04, .05, .2 - i * .04), C(i % 2 ? '#d8d2c4' : W));
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; b.shape('box', V(.4 + Math.cos(a) * .25, T, .1 + Math.sin(a) * .25), V(.05, .06, .03), C(W), { rot: E(0, -a, 0) }); }
    stepPyramid(b, -.35, .35, .22, 2, .05, '#d8d2c4', { stairs: true, temple: false });
    sembrar(b, r, 8, 'palma', (x, z) => Math.hypot(x + .2, z + .25) > .45 && Math.hypot(x - .4, z - .1) > .33);
    tourists(b, r, 6, () => [(r() - .5) * .5, .1 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Cascada de Texolo (Xico): la caída alta entre la selva húmeda, el puente y la poza
  function texolo() {
    const g = tile(Array(6).fill('grass'), 1218, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1218);
    for (let i = 0; i < 5; i++) { const x = -.6 + i * .3; b.shape('ico1', V(x, T - .02, -.45), V(.2, .55 + r() * .1, .2), C(['#6a7a5a', '#5a6a4a'][i % 2]), { jitter: .1, rand: r }); b.shape('oct1', V(x, T + .48, -.38), V(.15, .06, .1), C('#3f8a3a')); }
    cascada(b, r, 0, -.28, .18, T + .55, { pool: true });
    b.shape('box', V(0, T - .002, .3), V(.12, .012, .6), C('#5fb3c8'));
    bar(b, V(-.3, T + .06, .25), V(.3, T + .06, .25), .05, '#a0703f', .012);
    selva(b, r, 10, (x, z) => z > -.2 && Math.abs(x) > .2);
    tourists(b, r, 3, () => [(r() - .5) * .4, .25]);
    g.add(mesh(b)); return g;
  }

  // Tlacotalpan: las casas de portales de colores a la orilla del río Papaloapan
  function tlacotalpan() {
    const g = tile(['water', 'water', 'grass', 'grass', 'grass', 'grass'], 1219, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1219);
    for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) { const x = -.6 + i * .2, z = -.5 + k * .35; if (!inHex(x, z, .86)) continue; const c = TLACO[(i + k * 3) % 8]; b.shape('box', V(x, T, z), V(.19, .16, .14), C(c)); b.shape('box', V(x, T + .16, z), V(.2, .015, .2), C('#c8553d')); for (const dx of [-.07, 0, .07]) b.shape('cyl12', V(x + dx, T, z + .085), V(.01, .15, .01), C('#fbf6ec')); b.shape('box', V(x, T, z + .085), V(.19, .006, .05), C('#e8dcc4')); }
    templo(b, .45, -.05, .6, 0, { col: '#fbf6ec', trim: '#2f8fb5', towers: 1, domeCol: '#2f8fb5' });
    for (const [x, z] of [[.3, .45], [-.1, .55]]) lancha(b, x, WY + .006, z, .4, TLACO[Math.floor(r() * 8)]);
    tourists(b, r, 6, () => [(r() - .5) * 1, -.25 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Salto de Eyipantla: la cascada ancha en herradura, con el arcoíris y la escalinata que baja
  function eyipantla() {
    const g = tile(Array(6).fill('grass'), 1220, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1220);
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.15 + i / 8 * .7), x = Math.cos(a) * .55, z = Math.sin(a) * .45; b.shape('box', V(x, T, z), V(.2, .4, .12), C('#7a6a5a'), { rot: E(0, -a + Math.PI / 2, 0) }); if (i % 2 === 0) cascada(b, r, x * .85, z * .85, .16, T + .4, { rot: -a - Math.PI / 2, pool: false }); }
    laguna(b, 0, -.15, .4, .25, { col: '#5aa8b8', shore: '#a89a80' });
    for (let k = 0; k < 4; k++) b.shape('box', V(0, T + .25 + k * .012, -.15), V(.5 - k * .05, .01, .01), C(['#e8433a', '#f2c230', '#3a9a6a', '#2f6fb5'][k]), { rot: E(Math.PI / 2, 0, 0) });
    for (let i = 0; i < 10; i++) b.shape('box', V(.5 - i * .03, T + i * .03, .5 - i * .02), V(.05, .02, .04), C('#a89a80'));
    selva(b, r, 8, (x, z) => z > .25);
    tourists(b, r, 3, () => [.4, .4]);
    g.add(mesh(b)); return g;
  }

  // Laguna de Catemaco: la isla de los changos, las lanchas y la selva de Los Tuxtlas alrededor
  function catemaco() {
    const g = tile(['water', 'water', 'water', 'water', 'water', 'grass'], 1221, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1221);
    b.shape('cyl12', V(.05, WY - .02, .05), V(.25, .06, .2), C('#6f9a4a'));
    for (let i = 0; i < 4; i++) ceiba(b, .05 + (r() - .5) * .3, WY + .04, .05 + (r() - .5) * .25, .8, r);
    for (let i = 0; i < 3; i++) monkey(b, .05 + (r() - .5) * .2, WY + .14, .05 + (r() - .5) * .15, r);
    for (const [x, z, c] of [[-.4, .3, '#e8433a'], [.45, .4, '#2f6fb5'], [-.3, -.3, '#f2c230']]) lancha(b, x, WY + .006, z, 1, c);
    selva(b, r, 4, (x, z) => z < -.55);
    g.add(mesh(b)); return g;
  }

  // Coatepec: el pueblo cafetalero con su parroquia, los portales y el cafetal alrededor
  function coatepec() {
    const g = tile(Array(6).fill('grass'), 1222, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1222);
    b.shape('box', V(0, T - .002, -.05), V(.8, .012, .5), C('#d8ccb2'));
    templo(b, 0, -.3, 1, 0, { col: '#f2e6cc', trim: '#c8a070', towers: 2, domeCol: '#c8553d' });
    arcos(b, -.4, .4, .2, 6, .12, '#fbf6ec', { depth: .04 }); b.shape('box', V(0, T, .3), V(.8, .12, .14), C('#e8b4a0'));
    for (let i = 0; i < 26; i++) { const x = (r() - .5) * 1.7, z = (r() - .5) * 1.5; if (inHex(x, z, .88) && (z > .45 || Math.abs(x) > .5)) coffee(b, x, T, z, 1, r); }
    tourists(b, r, 6, () => [(r() - .5) * .6, -.05 + r() * .15]);
    g.add(mesh(b)); return g;
  }

  // Cofre de Perote: la montaña ancha de lomas con su bosque de pinos en las faldas, la peña rectangular del cofre en la cima con sus grietas, las antenas y la nieve en las sombras
  function cofrePerote(seed = 1223) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#8faa6a', side: '#6f8a50' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const cx = 0, cz = -.12, H = .68;
    // la montaña: capas redondeadas, cada una más chica, con el color pasando de verde a roca
    const C1 = ['#6f8a50', '#7a8a5a', '#8a8a6a', '#8a8070'];
    for (let k = 0; k < 4; k++) b.shape('ico2', V(cx + k * .02, T - .04 + k * H * .2, cz - k * .015), V(.62 - k * .13, H * .4, .54 - k * .11), C(C1[k]), { jitter: .06, rand: r });
    const alto = (x, z) => { const d = Math.hypot((x - cx) / .62, (z - cz) / .54); return T + Math.max(0, (1 - d)) * H * .95; };
    // el cofre: la peña rectangular en la cima, con escalón y grietas, y manchas de nieve
    const py = alto(cx, cz) - .02;
    b.shape('box', V(cx + .02, py, cz), V(.26, .16, .16), C('#7a6e62'), { rot: E(0, .2, 0) }); b.shape('box', V(cx + .02, py + .16, cz), V(.27, .025, .17), C('#6a5e52'), { rot: E(0, .2, 0) });
    for (let k = 0; k < 3; k++) b.shape('box', V(cx - .05 + k * .05, py + .03, cz + .067), V(.004, .08, .004), C('#4a4038'), { rot: E(0, .2, 0) });
    for (let k = 0; k < 4; k++) b.shape('oct1', V(cx - .12 + k * .08, py - .02, cz - .08 + (k % 2) * .03), V(.05, .015, .03), C('#f4f6f6'));
    // las antenas junto al cofre
    for (let k = 0; k < 2; k++) { b.shape('box', V(cx + .16 - k * .32, py - .03, cz - .03), V(.006, .16, .006), C('#c8ccd0')); b.shape('box', V(cx + .16 - k * .32, py + .12, cz - .03), V(.02, .02, .006), C('#e8433a')); }
    // el bosque de pinos en las faldas, cada pino a la altura de la ladera donde está
    for (let i = 0; i < 34; i++) { const a = r() * 6.28, d = .22 + r() * .5, x = cx + Math.cos(a) * d * 1.05, z = cz + Math.sin(a) * d * .9; if (!inHex(x, z, .88)) continue; const y = alto(x, z); if (y > T + .3) continue; fir(b, x, y - .02, z, .55 + r() * .25, r); }
    // la carretera de terracería que sube
    for (let k = 0; k < 7; k++) { const t = k / 6, x = .6 - t * .45, z = .55 - t * .45 + Math.sin(t * 6) * .05; if (inHex(x, z, .86)) b.shape('box', V(x, alto(x, z) - .006, z), V(.07, .012, .05), C('#b8a888'), { rot: E(0, t * 2, 0) }); }
    g.add(mesh(b)); return g;
  }

  // Teleférico de Orizaba: el cerro del Borrego con su mirador, la cabina que sube del Paseo del Río, el Palacio de Hierro de colores con su estructura y las casitas de Orizaba
  function telefericoOrizaba(seed = 1224) {
    const g = tile(Array(6).fill('grass'), seed, TROPICAL, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // el cerro del Borrego, adentro de la loseta, con su selva y el mirador arriba
    const hx = -.32, hz = -.42;
    b.shape('ico2', V(hx, T - .14, hz), V(.38, .5, .3), C('#5f8a44'), { jitter: .05, rand: r });
    for (let k = 0; k < 10; k++) { const a = r() * 6.28, d = .12 + r() * .16; b.shape('oct1', V(hx + Math.cos(a) * d, T + .1 + (1 - d / .3) * .14, hz + Math.sin(a) * d * .75), V(.05, .03, .05), C(['#4f7a3a', '#5a8a44'][k % 2])); }
    const top = T + .35;
    b.shape('box', V(hx, top - .02, hz), V(.14, .08, .1), C('#e6e0d2')); b.shape('box', V(hx, top + .06, hz), V(.16, .01, .12), C('#7a8a9a'));
    // el río con su paseo y barandal
    franja(b, -.75, .55, .75, .42, .1, '#5fb3c8', { y: T - .001 }); franja(b, -.75, .47, .75, .34, .04, '#d8ccb2', { y: T });
    // el Palacio de Hierro: la estructura de metal pintada, con su torrecita, ventanales y franjas de color
    const px = .38, pz = .1;
    b.shape('box', V(px, T, pz), V(.3, .16, .2), C('#c8b070')); for (let k = 0; k < 6; k++) { b.shape('box', V(px - .125 + k * .05, T, pz + .101), V(.012, .16, .004), C('#5a6a5a')); b.shape('box', V(px - .1 + k * .05, T + .04, pz + .101), V(.03, .08, .004), C('#8fb3c9')); }
    for (const y of [T + .02, T + .14]) b.shape('box', V(px, y, pz + .102), V(.3, .012, .004), C('#c8352e'));
    b.shape('frustum4', V(px, T + .16, pz), V(.3, .05, .2), C('#5a6a5a')); b.shape('box', V(px, T + .21, pz), V(.06, .06, .06), C('#c8b070')); b.shape('cone4', V(px, T + .27, pz), V(.05, .06, .05), C('#5a6a5a'), { rot: E(0, Math.PI / 4, 0) });
    // la estación de abajo y el cable con su torre a la mitad
    const A = V(.05, T + .14, .25), B = V(hx + .08, top + .1, hz + .02);
    b.shape('box', V(A.x, T, A.z), V(.1, .12, .08), C('#e6e0d2')); b.shape('box', V(A.x, T + .12, A.z), V(.11, .01, .09), C('#7a8a9a'));
    const M = V((A.x + B.x) / 2, (A.y + B.y) / 2 + .02, (A.z + B.z) / 2);
    for (const s of [-1, 1]) bar(b, V(M.x + s * .02, T, M.z), V(M.x, M.y, M.z), .01, '#8a8a8a');
    bar(b, A, M, .004, '#3a3a3a'); bar(b, M, B, .004, '#3a3a3a');
    casitas(b, r, -.7, .2, -.2, .3, { cols: TLACO });
    casitas(b, r, .1, .62, .6, .55, { cols: TLACO, side: -1 });
    tourists(b, r, 5, () => [-.4 + r() * .8, .4 + (r() - .5) * .04]);
    g.add(mesh(b));
    const cb = new Builder(); cb.shape('box', V(0, -.05, 0), V(.05, .04, .04), C('#f2c230')); cb.shape('box', V(0, -.04, .021), V(.035, .015, .002), C('#cfe6ee')); cb.shape('box', V(0, -.02, 0), V(.003, .03, .003), C('#3a3a3a'));
    const cab = mesh(cb); g.add(cab);
    g.userData.update = t => { const k = (Math.sin(t * .15) + 1) / 2; if (k < .5) cab.position.lerpVectors(A, M, k * 2); else cab.position.lerpVectors(M, B, k * 2 - 1); };
    return g;
  }

  // danzón en el zócalo de Veracruz: los portales, las palmas y las parejas bailando frente a la catedral
  function danzon() {
    const g = tile(Array(6).fill('grass'), 1225, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1225);
    templo(b, -.35, -.45, .8, 0, { col: '#f2e6cc', towers: 1, domeCol: '#e8b860' });
    arcos(b, .0, .75, -.45, 5, .14, '#fbf6ec', { depth: .04 }); b.shape('box', V(.37, T, -.55), V(.75, .2, .14), C('#f6d36b'));
    for (let i = 0; i < 6; i++) palm(b, -.55 + (i % 3) * .55, T, .0 + Math.floor(i / 3) * .5, 1, r, false);
    b.shape('box', V(.4, T, .3), V(.2, .03, .14), C('#e6dcc6')); for (let k = 0; k < 4; k++) person(b, .33 + k * .045, T + .03, .3, '#fbf6ec', true);
    g.add(mesh(b));
    const ps = [];
    for (let i = 0; i < 4; i++) { const pb = new Builder(); pb.shape('cone8', V(-.016, 0, 0), V(.022, .06, .022), C(['#e84a8a', '#e8433a', '#2fa3d9', '#f2c230'][i])); pb.shape('oct1', V(-.016, .07, 0), V(.011, .011, .011), C('#c68a5a')); pb.shape('cyl6', V(.016, 0, 0), V(.012, .06, .012), C('#fbf6ec')); pb.shape('oct1', V(.016, .07, 0), V(.011, .011, .011), C('#c68a5a')); pb.shape('cyl6', V(.016, .078, 0), V(.022, .004, .022), C('#f2eee6')); const m = mesh(pb); g.add(m); ps.push(m); }
    g.userData.update = t => ps.forEach((m, i) => { const a = i / 4 * Math.PI * 2 + t * .15; m.position.set(-.05 + Math.cos(a) * .18, T, .2 + Math.sin(a) * .12); m.rotation.y = t * .8 + i; });
    return g;
  }

  return {
    vainilla, beneficio, fandango, pescaAlvarado, cebu, naranjal,
    tajin, voladores, picoOrizaba, ulua, malecon, museoXalapa, cempoala, texolo,
    tlacotalpan, eyipantla, catemaco, coatepec, cofrePerote, telefericoOrizaba, danzon,
  };
});
