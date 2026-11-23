// Campeche: medianos y pro. Se registra como «camp».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { house, palm, palapa, boat, foam, ceiba, bigLeaf, monkey } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const PIEDRA = '#d0c4a8', PIEDRA2 = '#bcb094', MURO = '#b8ac98';
const COSTA = ['sea', 'sea', 'sea', 'beach', 'beach', 'beach'];
const SELVA = { grass: { top: '#5f9a4a', side: '#4a7a3a' } };
const CASAS = ['#f2c84a', '#7fb8e0', '#e98a5b', '#f4a6b8', '#b9e0a5', '#c9a7e0', '#fbf4e6', '#e8433a'];

registrar('camp', ctx => {
  const { tile, mesh, T } = ctx;
  const { parkTree, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, laguna, estatua, lancha, faro, sembrar, barranca } = estadoKit(T);
  const WY = T * .35, BY = T * .62;
  const selva = (b, r, n, keep, y = T) => { for (let i = 0; i < n * 3 && n > 0; i++) { const x = (r() - .5) * 1.8, z = (r() - .5) * 1.6; if (!inHex(x, z, .88) || !keep(x, z)) continue; n--; (i % 3 ? ceiba : bigLeaf)(b, x, y, z, .85 + r() * .3, r); } };
  // casas coloniales de colores en hilera (planas, con balcón)
  const fachadas = (b, r, x0, x1, z, side = 1, h = .14) => { for (let x = x0; x < x1 - .05; x += .16) { const c = CASAS[Math.floor(r() * CASAS.length)]; b.shape('box', V(x + .08, T, z), V(.155, h, .14), C(c)); b.shape('box', V(x + .08, T + h, z), V(.16, .012, .145), C('#e8e0d0')); b.shape('box', V(x + .08, T, z + side * .071), V(.035, .07, .004), C('#5a3a2a')); b.shape('box', V(x + .08, T + .09, z + side * .072), V(.06, .004, .02), C('#3a3a3a')); } };
  // muralla con almenas de x0 a x1 sobre z (o girada)
  const muralla = (b, x0, z0, x1, z1, h = .14) => { const L = Math.hypot(x1 - x0, z1 - z0), rot = Math.atan2(x1 - x0, z1 - z0); b.shape('box', V((x0 + x1) / 2, T, (z0 + z1) / 2), V(.07, h, L), C(MURO), { rot: E(0, rot, 0) }); for (let t = .02; t < L; t += .05) b.shape('box', V(x0 + (x1 - x0) * t / L, T + h, z0 + (z1 - z0) * t / L), V(.06, .025, .025), C('#a89c88'), { rot: E(0, rot, 0) }); };

  // ================= MEDIANOS =================

  // sombreros de jipi (Bécal): la cueva fresca donde tejen, los sombreros apilados y la palma secándose
  function jipi(seed = 1501) {
    const g = tile(Array(6).fill('grass'), seed, EARTH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('ico2', V(-.3, T - .05, -.35), V(.35, .2, .25), C('#a89a80'));
    b.shape('ico1', V(-.3, T + .02, -.18), V(.12, .07, .06), C('#2a2420'));
    person(b, -.32, T, -.2, '#fbf6ec');
    const hat = (x, z, y = T) => { b.shape('cyl12', V(x, y, z), V(.045, .006, .045), C('#efe2b8')); b.shape('cyl6', V(x, y + .006, z), V(.025, .025, .025), C('#efe2b8')); b.shape('cyl6', V(x, y + .01, z), V(.026, .006, .026), C('#2a2420')); };
    for (let i = 0; i < 12; i++) hat(.0 + (i % 4) * .1, .05 + Math.floor(i / 4) * .1);
    for (let k = 0; k < 5; k++) hat(.45, .2, T + k * .012);
    for (let k = 0; k < 3; k++) { b.shape('box', V(-.4, T, .35 + k * .1), V(.4, .004, .06), C('#d8c890')); }
    casa(b, .45, T, -.35, .22, .16, .1, '#fbf6ec', { rot: 0, wins: 1, roof: '#c8a860' });
    g.add(mesh(b)); return g;
  }

  // barcos camaroneros: los barcos con sus brazos y redes abiertas, el muelle y las cajas de hielo
  function camaroneros(seed = 1502) {
    const g = tile(COSTA, seed, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const shrimp = (x, z, rot, c) => { const cs = Math.cos(rot), sn = Math.sin(rot); b.shape('box', V(x, WY - .01, z), V(.09, .05, .26), C(c), { rot: E(0, rot, 0) }); b.shape('box', V(x + sn * .05, WY + .04, z + cs * .05), V(.06, .05, .07), C('#fbf6ec'), { rot: E(0, rot, 0) }); b.shape('box', V(x, WY + .04, z), V(.008, .2, .008), C('#5a5a5a')); for (const s of [-1, 1]) { bar(b, V(x, WY + .2, z), V(x + cs * s * .17, WY + .08, z - sn * s * .17), .006, '#5a5a5a'); b.shape('box', V(x + cs * s * .17, WY + .02, z - sn * s * .17), V(.04, .06, .004), C('#3a6a7a'), { rot: E(0, rot, 0) }); } };
    shrimp(.2, .25, .5, '#2f6fb5'); shrimp(-.2, .45, .9, '#e8433a');
    b.shape('box', V(.1, BY + .01, -.2), V(.6, .015, .1), C('#a0703f'), { rot: E(0, -.2, 0) });
    for (let k = 0; k < 6; k++) b.shape('box', V(-.35 + (k % 3) * .07, BY + Math.floor(k / 3) * .04, -.4), V(.06, .04, .05), C('#fbf6ec'));
    people(b, 3, r, i => [[-.3, -.25], [-.1, -.3], [.3, -.3]][i]);
    g.add(mesh(b)); return g;
  }

  // apiario: cajas de colmena de colores entre la selva baja, el ahumador y los apicultores de velo
  function apiario(seed = 1503) {
    const g = tile(Array(6).fill('grass'), seed, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 12; i++) { const x = -.45 + (i % 4) * .2, z = -.3 + Math.floor(i / 4) * .2, c = ['#fbf6ec', '#f2c230', '#7fb8e0', '#b9e0a5'][i % 4]; b.shape('box', V(x, T, z), V(.08, .02, .08), C('#6e5640')); b.shape('box', V(x, T + .02, z), V(.07, .07, .07), C(c)); b.shape('box', V(x, T + .09, z), V(.08, .012, .08), C('#a8a8a8')); }
    for (let i = 0; i < 2; i++) { person(b, -.1 + i * .3, T, .3, '#fbfbf8'); b.shape('ico1', V(-.1 + i * .3, T + .06, .3), V(.018, .016, .018), C('#e8e0c0')); }
    smoke(b, .3, T + .1, .2, r, 2);
    selva(b, r, 8, (x, z) => z > .45 || z < -.45);
    g.add(mesh(b)); return g;
  }

  // pan de cazón: la fonda del mercado con el pan de cazón, las salsas y las mesas
  function cazon(seed = 1504) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    fachadas(b, r, -.6, .6, -.45, 1, .16);
    b.shape('box', V(0, T, -.2), V(.6, .06, .1), C('#fbf6ec'));
    for (let k = 0; k < 5; k++) { b.shape('cyl12', V(-.2 + k * .1, T + .06, -.2), V(.035, .02, .035), C('#e8b870')); b.shape('cyl12', V(-.2 + k * .1, T + .08, -.2), V(.03, .006, .03), C('#c8352e')); }
    for (const [x, z, c] of [[-.35, .1, '#2fa3d9'], [0, .15, '#f2c230'], [.35, .1, '#e84a8a'], [-.2, .42, '#3a9a6a'], [.2, .42, '#e8433a']]) { b.shape('box', V(x, T, z), V(.16, .05, .1), C(c)); for (const s of [-1, 1]) b.shape('box', V(x, T, z + s * .08), V(.14, .025, .025), C('#a0703f')); }
    people(b, 7, r, i => [[-.35, .02], [-.35, .18], [0, .07], [.35, .18], [-.2, .5], [.2, .34], [.0, -.3]][i]);
    g.add(mesh(b)); return g;
  }

  // plataforma petrolera (Sonda de Campeche): la plataforma de acero en el mar con su torre y el mechero
  function plataforma(seed = 1505) {
    const g = tile(Array(6).fill('sea'), seed, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (const [x, z] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) b.shape('cyl12', V(x, WY - .05, z), V(.03, .2, .03), C('#e8a030'));
    b.shape('box', V(0, WY + .15, 0), V(.5, .04, .5), C('#8a9098'));
    b.shape('box', V(-.1, WY + .19, -.1), V(.2, .14, .16), C('#fbf6ec')); b.shape('box', V(.12, WY + .19, .1), V(.16, .02, .16), C('#3a9a6a'));
    for (const s of [-1, 1]) for (const t of [-1, 1]) bar(b, V(.12 + s * .05, WY + .19, -.12 + t * .05), V(.12, WY + .5, -.12), .008, '#c8352e');
    bar(b, V(.25, WY + .19, .2), V(.5, WY + .4, .45), .012, '#8a9098');
    b.shape('cone8', V(.5, WY + .4, .45), V(.03, .08, .03), C('#f28a1a')); b.shape('cone8', V(.5, WY + .43, .45), V(.018, .06, .018), C('#f2d030'));
    boat(b, -.45, WY, .45, .6, '#fbf6ec');
    g.add(mesh(b)); return g;
  }

  // delfines de la Laguna de Términos: los cayucos en la ría y los delfines brincando
  function delfines(seed = 1506) {
    const g = tile(['water', 'water', 'water', 'water', 'grass', 'grass'], seed, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    bar(b, V(-.2, WY + .02, -.5), V(-.2, WY + .02, -.2), .06, '#a0703f', .015);
    for (let i = 0; i < 3; i++) b.shape('box', V(-.1 + i * .15, WY, -.25), V(.035, .02, .14), C(['#5a3a2a', '#2f6fb5', '#e8433a'][i]));
    selva(b, r, 6, (x, z) => z < -.5);
    g.add(mesh(b));
    const ds = [0, 1, 2].map(i => { const db = new Builder(); db.shape('ico1', V(0, 0, 0), V(.02, .02, .06), C('#7a8a98')); db.shape('cone4', V(0, .02, 0), V(.006, .025, .015), C('#7a8a98')); db.shape('cone4', V(0, 0, -.06), V(.004, .03, .02), C('#7a8a98'), { rot: E(Math.PI / 2, 0, 0) }); const m = mesh(db); g.add(m); return m; });
    g.userData.update = t => ds.forEach((m, i) => { const k = (t * .3 + i * .33) % 1, x = -.4 + k * .8; m.position.set(x, WY - .03 + Math.max(0, Math.sin(k * Math.PI * 3)) * .1, .2 + i * .12); m.rotation.set(-Math.cos(k * Math.PI * 3) * .6, Math.PI / 2, 0); });
    return g;
  }

  // ================= PRO =================

  // Murallas de Campeche: el baluarte con su garita, las murallas almenadas y la Puerta de Mar
  function murallas() {
    const g = tile(Array(6).fill('grass'), 1511, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1511);
    muralla(b, -.7, .1, -.15, .1); muralla(b, .2, .1, .7, .1);
    b.shape('box', V(.02, T, .1), V(.34, .22, .1), C(MURO)); b.shape('box', V(.02, T, .152), V(.12, .14, .006), C('#3a2a20')); b.shape('cyl12', V(.02, T + .14, .152), V(.06, .006, .06), C('#3a2a20'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('cone4', V(.02, T + .22, .1), V(.2, .07, .07), C('#a89c88'));
    // baluarte en punta con garita redonda
    b.shape('cone4', V(-.5, T, -.25), V(.3, .16, .3), C(MURO), { rot: E(0, .3, 0) }); b.shape('box', V(-.5, T, -.25), V(.28, .15, .28), C(MURO), { rot: E(0, .3 + Math.PI / 4, 0) });
    b.shape('cyl12', V(-.5, T + .15, -.42), V(.04, .08, .04), C('#c8bca8')); b.shape('cone8', V(-.5, T + .23, -.42), V(.05, .05, .05), C('#a89c88'));
    for (const x of [-.6, -.4]) b.shape('cyl12', V(x, T + .17, -.2), V(.012, .08, .012), C('#3a3a3a'), { rot: E(Math.PI / 2 - .2, 0, 0) });
    fachadas(b, r, -.6, .6, .45, -1);
    tourists(b, r, 6, () => [(r() - .5) * 1, .25 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Calakmul: las pirámides altísimas asomando sobre el techo verde de la selva, con monos
  function calakmul() {
    const g = tile(Array(6).fill('grass'), 1512, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1512);
    // el dosel de la selva: copas apretadas a media altura
    for (let i = 0; i < 40; i++) { const x = (r() - .5) * 1.8, z = (r() - .5) * 1.6; if (!inHex(x, z, .88) || Math.hypot(x + .1, z + .1) < .3 || Math.hypot(x - .45, z - .35) < .17) continue; b.shape('trunk', V(x, T, z), V(.016, .14, .016), C('#5a4430')); b.shape('oct1', V(x, T + .17, z), V(.11, .07, .11), C(['#3f7a3a', '#4f8a42', '#36703a'][i % 3])); }
    let w = .52, y = T;
    for (let i = 0; i < 7; i++) { b.shape('box', V(-.1, y, -.1), V(w, .09, w), C(i % 2 ? PIEDRA2 : PIEDRA)); y += .09; w *= .86; }
    b.shape('box', V(-.1, y, -.1), V(.14, .08, .1), C('#d8ccb0'));
    bar(b, V(-.1, T, .17), V(-.1, y, -.1 + w * .4), .08, '#e0d6bc', .02);
    stepPyramid(b, .45, .35, .24, 4, .07, PIEDRA2, { shrink: .8 });
    for (let i = 0; i < 3; i++) monkey(b, (r() - .5) * 1, T + .22, (r() - .5) * .8, r);
    for (let i = 0; i < 3; i++) person(b, -.12 + i * .03, y + .08, -.1, PEOPLE[i]);
    g.add(mesh(b)); return g;
  }

  // Edzná: el Edificio de los Cinco Pisos, con cuartos en cada nivel y la crestería arriba
  function edzna() {
    const g = tile(Array(6).fill('grass'), 1513, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1513);
    b.shape('box', V(0, T, -.1), V(.9, .06, .7), C('#b8ac94'));
    let w = .6, y = T + .06;
    for (let i = 0; i < 5; i++) { b.shape('box', V(0, y, -.2), V(w, .07, w * .7), C(i % 2 ? PIEDRA2 : PIEDRA)); for (let k = 0; k < 4; k++) if (Math.abs(k - 1.5) > .9 || i > 2) b.shape('box', V(-w / 2 + .06 + k * (w - .12) / 3, y + .015, -.2 + w * .35 + .001), V(.035, .04, .004), C('#3a3028')); y += .07; w *= .84; }
    b.shape('box', V(0, y, -.2), V(.1, .12, .03), C(PIEDRA));
    for (let k = 0; k < 3; k++) b.shape('box', V(-.03 + k * .03, y + .04, -.184), V(.015, .05, .004), C('#3a3028'));
    bar(b, V(0, T + .06, .12), V(0, y, -.2 + w * .3), .12, '#e0d6bc', .02);
    for (const s of [-1, 1]) b.shape('box', V(s * .38, T + .06, .2), V(.14, .1, .12), C(PIEDRA2));
    tourists(b, r, 6, () => [(r() - .5) * .6, .15 + r() * .1]);
    selva(b, r, 8, (x, z) => !inHex(x, z + .1, .62));
    g.add(mesh(b)); return g;
  }

  // Catedral de Campeche: la fachada de piedra con dos torres frente al parque y su kiosko
  function catedral() {
    const g = tile(Array(6).fill('grass'), 1514, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1514);
    templo(b, 0, -.25, 1.6, 0, { col: '#e8dcc0', trim: '#d8c8a6', domeCol: '#e8dcc0', roof: '#c8bca0', tall: 1.05 });
    b.shape('cyl12', V(0, T, .35), V(.12, .03, .12), C('#e6dcc6')); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('cyl6', V(Math.cos(a) * .09, T + .03, .35 + Math.sin(a) * .09), V(.006, .1, .006), C('#fbf6ec')); } b.shape('cone8', V(0, T + .13, .35), V(.12, .06, .12), C('#3a8f6a'));
    for (const [x, z] of [[-.45, .2], [.45, .2], [-.45, .5], [.45, .5]]) parkTree(b, x, z, 1, r);
    tourists(b, r, 8, () => [(r() - .5) * .9, .15 + r() * .45]);
    g.add(mesh(b)); return g;
  }

  // la calle 59: la calle peatonal con las casas coloniales de colores, faroles y la gente paseando
  function calle59() {
    const g = tile(Array(6).fill('grass'), 1515, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1515);
    b.shape('box', V(0, T - .002, 0), V(1.7, .012, .26), C('#c8bca6'));
    fachadas(b, r, -.8, .8, -.21, 1, .17); fachadas(b, r, -.8, .8, .21, -1, .15);
    for (let i = 0; i < 6; i++) { const x = -.6 + i * .24; b.shape('cyl6', V(x, T, (i % 2 ? .1 : -.1)), V(.005, .14, .005), C('#3a3a46')); b.shape('oct1', V(x, T + .145, (i % 2 ? .1 : -.1)), V(.014, .014, .014), C('#fff1b8')); }
    tourists(b, r, 10, () => [(r() - .5) * 1.3, (r() - .5) * .14]);
    g.add(mesh(b)); return g;
  }

  // Fuerte de San Miguel: el fuerte en lo alto con su foso, el puente levadizo y los cañones apuntando al mar
  function sanMiguel() {
    const g = tile(Array(6).fill('grass'), 1516, { grass: { top: '#8faa5a', side: '#6f8a44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1516);
    b.shape('box', V(0, T - .002, 0), V(.8, .012, .7), C('#6a5a44'));
    b.shape('box', V(0, T, 0), V(.6, .16, .5), C(MURO));
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; b.shape('cone4', V(Math.cos(a) * .36, T, Math.sin(a) * .3), V(.14, .18, .14), C('#a89c88'), { rot: E(0, -a, 0) }); }
    for (let t = -.28; t < .28; t += .06) for (const s of [-1, 1]) b.shape('box', V(t, T + .16, s * .24), V(.04, .03, .03), C('#a89c88'));
    b.shape('box', V(0, T + .16, 0), V(.4, .006, .3), C('#d8ccb2'));
    for (const x of [-.15, 0, .15]) b.shape('cyl12', V(x, T + .17, .24), V(.012, .08, .012), C('#2a2a2a'), { rot: E(Math.PI / 2 - .15, 0, 0) });
    b.shape('box', V(0, T + .02, .33), V(.1, .012, .14), C('#a0703f'), { rot: E(-.3, 0, 0) });
    b.shape('box', V(0, T, .251), V(.08, .1, .006), C('#3a2a20'));
    for (let i = 0; i < 4; i++) person(b, (r() - .5) * .3, T + .16, (r() - .5) * .2, PEOPLE[i]);
    sembrar(b, r, 8, 'arbol', (x, z) => !inHex(x, z, .58));
    g.add(mesh(b)); return g;
  }

  // malecón de Campeche: el paseo largo junto al mar, las bancas, los ciclistas y el atardecer
  function malecon() {
    const g = tile(['sea', 'sea', 'sea', 'grass', 'grass', 'grass'], 1517, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1517);
    b.shape('box', V(0, T - .002, -.05), V(1.6, .012, .16), C('#e8dcc4'));
    b.shape('box', V(0, T - .002, -.2), V(1.6, .012, .08), C('#c8352e'));
    for (let i = 0; i < 7; i++) { const x = -.6 + i * .2; b.shape('cyl6', V(x, T, .03), V(.005, .14, .005), C('#3a3a46')); b.shape('oct1', V(x, T + .145, .03), V(.014, .014, .014), C('#fff1b8')); }
    for (let i = 0; i < 4; i++) palm(b, -.55 + i * .35, T, -.4, .9, r, false);
    fachadas(b, r, -.7, .7, -.6, 1);
    b.shape('ico1', V(.3, WY + .2, .7), V(.08, .08, .02), C('#f28a3a'));
    for (let i = 0; i < 3; i++) { const x = -.4 + i * .3; b.shape('box', V(x, T + .02, -.2), V(.008, .02, .06), C('#2a2a2a')); person(b, x, T + .02, -.2, PEOPLE[i]); }
    tourists(b, r, 6, () => [(r() - .5) * 1.2, -.05]);
    g.add(mesh(b)); return g;
  }

  // Becán: la ciudad maya rodeada de su foso, con el puente de tierra y los templos de torres
  function becan() {
    const g = tile(Array(6).fill('grass'), 1518, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1518);
    b.shape('cyl12', V(0, T - .004, 0), V(.62, .02, .55), C('#7a6a4a'));
    b.shape('cyl12', V(0, T - .002, 0), V(.52, .024, .46), C('#9aaa6a'));
    b.shape('box', V(0, T, .5), V(.1, .02, .14), C('#a89a78'));
    stepPyramid(b, -.15, -.12, .32, 4, .07, PIEDRA, { shrink: .8, temple: false });
    for (const s of [-1, 1]) { b.shape('box', V(-.15 + s * .07, T + .28, -.12), V(.06, .18, .06), C(PIEDRA2)); b.shape('box', V(-.15 + s * .07, T + .46, -.12), V(.065, .03, .065), C(PIEDRA)); }
    stepPyramid(b, .25, .15, .2, 2, .06, PIEDRA2, { shrink: .8 });
    selva(b, r, 10, (x, z) => !inHex(x / 1.1, z / 1.1, .62));
    tourists(b, r, 4, () => [(r() - .5) * .4, .2 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Xpujil: el templo de las tres torres falsas con escalinatas imposibles, en la selva
  function xpujil() {
    const g = tile(Array(6).fill('grass'), 1519, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1519);
    b.shape('box', V(0, T, -.1), V(.7, .12, .3), C(PIEDRA2));
    for (const x of [-.22, 0, .22]) { const h = x ? .32 : .4; b.shape('box', V(x, T + .12, -.12), V(.13, h, .13), C(PIEDRA)); for (let k = 0; k < 5; k++) b.shape('box', V(x, T + .14 + k * h / 5, -.12 + .067), V(.08, .02, .006), C('#a89a78')); b.shape('box', V(x, T + .12 + h, -.12), V(.09, .05, .09), C(PIEDRA2)); }
    b.shape('box', V(0, T, .1), V(.12, .12, .04), C('#3a3028'));
    selva(b, r, 14, (x, z) => !inHex(x, z + .05, .48));
    tourists(b, r, 3, () => [(r() - .5) * .4, .22]);
    g.add(mesh(b)); return g;
  }

  // Palizada: el pueblo de casas de colores con techos de teja francesa a la orilla del río
  function palizada() {
    const g = tile(['water', 'water', 'water', 'grass', 'grass', 'grass'], 1520, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1520);
    for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) { const x = -.6 + i * .2, z = -.55 + k * .3; if (!inHex(x, z, .86)) continue; const c = CASAS[(i + k * 3) % 8]; b.shape('box', V(x, T, z), V(.17, .13, .14), C(c)); b.gable(x, T + .13, z, .19, .16, .06, C('#b8432e'), 0); b.shape('box', V(x, T, z + .071), V(.035, .07, .004), C('#5a3a2a')); }
    templo(b, .45, -.25, .55, 0, { col: '#f6d36b', towers: 1, domeCol: '#c8553d' });
    for (const [x, z, c] of [[-.2, .35, '#2f6fb5'], [.3, .45, '#e8433a']]) lancha(b, x, WY + .006, z, .4, c);
    tourists(b, r, 5, () => [(r() - .5) * 1, -.12]);
    g.add(mesh(b)); return g;
  }

  // Puente de Ciudad del Carmen: el puente larguísimo sobre el mar hacia la isla
  function puenteCarmen() {
    const g = tile(Array(6).fill('sea'), 1521, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1521);
    b.shape('box', V(0, WY + .08, 0), V(1.9, .025, .1), C('#d8d4cc'), { rot: E(0, .3, 0) });
    for (let i = 0; i < 12; i++) { const t = -.85 + i * .155; b.shape('box', V(t * Math.cos(.3), WY - .05, -t * Math.sin(.3)), V(.03, .14, .07), C('#c8c4bc'), { rot: E(0, .3, 0) }); }
    for (const [x, c] of [[-.3, '#c8352e'], [.2, '#fbf6ec'], [.5, '#3b6e8f']]) { b.shape('box', V(x * Math.cos(.3), WY + .105, -x * Math.sin(.3) + .02), V(.08, .03, .045), C(c), { rot: E(0, .3, 0) }); }
    for (let i = 0; i < 4; i++) foam(b, (r() - .5) * 1, WY + .004, (r() - .5) * .8, .08, r());
    boat(b, .3, WY, .45, .5, '#2fa3d9');
    g.add(mesh(b)); return g;
  }

  // Grutas de X'tacumbilxuna'an: la boca de la gruta que baja en el cerro, con la escalera y las estalactitas
  function xtacumbil() {
    const g = tile(Array(6).fill('grass'), 1522, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1522);
    b.shape('ico2', V(0, T - .1, -.2), V(.6, .38, .45), C('#a89a80'), { jitter: .06, rand: r });
    b.shape('cyl12', V(.05, T + .1, .05), V(.16, .02, .12), C('#2a2420'));
    for (let i = 0; i < 8; i++) b.shape('box', V(.05, T + .1 - i * .012, .12 + i * .02), V(.08, .01, .02), C('#c8b898'));
    for (let i = 0; i < 6; i++) b.shape('cone4', V(-.05 + i * .04, T + .12, .03), V(.01, .05, .01), C('#d8c8a8'), { rot: E(Math.PI, 0, 0) });
    selva(b, r, 10, (x, z) => z > .3);
    tourists(b, r, 3, () => [.05, .3 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Champotón: el fortín en la desembocadura del río, las lanchas de pescadores y las palmas
  function champoton() {
    const g = tile(['sea', 'sea', 'sea', 'beach', 'water', 'beach'], 1523, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1523);
    b.shape('box', V(-.35, BY, -.35), V(.26, .14, .26), C(MURO)); for (let t = -.1; t < .12; t += .05) for (const s of [-1, 1]) b.shape('box', V(-.35 + t, BY + .14, -.35 + s * .12), V(.03, .025, .025), C('#a89c88'));
    b.shape('cyl12', V(-.24, BY + .14, -.24), V(.035, .06, .035), C('#c8bca8')); b.shape('cone8', V(-.24, BY + .2, -.24), V(.04, .04, .04), C('#a89c88'));
    for (const [x, z, rot, c] of [[.2, .3, 1, '#e8433a'], [.4, .1, 1.5, '#2fa3d9'], [-.1, .45, .5, '#f2c230']]) boat(b, x, WY, z, rot, c);
    sembrar(b, r, 6, 'palma', (x, z) => z < -.1 && Math.hypot(x + .35, z + .35) > .2);
    g.add(mesh(b)); return g;
  }

  // Hormiguero: la fachada estilo Chenes con la puerta como boca abierta de monstruo
  function hormiguero() {
    const g = tile(Array(6).fill('grass'), 1524, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1524);
    b.shape('box', V(0, T, -.2), V(.6, .1, .35), C(PIEDRA2));
    b.shape('box', V(0, T + .1, -.25), V(.5, .22, .2), C(PIEDRA));
    const fz = -.149;
    b.shape('box', V(0, T + .1, fz), V(.12, .1, .006), C('#2a2420'));
    for (let k = 0; k < 6; k++) { b.shape('cone4', V(-.05 + k * .02, T + .2, fz + .004), V(.008, .025, .004), C('#f4f0e6'), { rot: E(Math.PI, 0, 0) }); b.shape('cone4', V(-.05 + k * .02, T + .1, fz + .004), V(.008, .025, .004), C('#f4f0e6')); }
    for (const s of [-1, 1]) { b.shape('ico1', V(s * .08, T + .27, fz + .004), V(.03, .02, .008), C('#e8e0cc')); b.shape('oct1', V(s * .08, T + .27, fz + .01), V(.012, .012, .004), C('#2a2420')); for (let k = 0; k < 4; k++) b.shape('box', V(s * .2, T + .12 + k * .05, fz), V(.08, .02, .006), C('#a89a78')); }
    b.shape('box', V(0, T + .32, -.25), V(.3, .05, .04), C(PIEDRA));
    selva(b, r, 12, (x, z) => !inHex(x, z + .1, .48));
    tourists(b, r, 3, () => [(r() - .5) * .3, .1 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Isla de Jaina: la isla-cementerio de los mayas, con su templo y las figurillas de barro
  function jaina() {
    const g = tile(Array(6).fill('sea'), 1525, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1525);
    b.shape('cyl12', V(0, WY - .03, 0), V(.42, .07, .34), C('#d8ccb0'));
    stepPyramid(b, 0, -.05, .26, 3, .05, PIEDRA2, { shrink: .8 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, x = Math.cos(a) * .27, z = Math.sin(a) * .22; b.shape('cone8', V(x, WY + .04, z), V(.015, .04, .015), C('#c8845a')); b.shape('oct1', V(x, WY + .09, z), V(.012, .014, .012), C('#c8845a')); }
    for (let i = 0; i < 4; i++) b.shape('oct1', V((r() - .5) * .6, WY + .06, (r() - .5) * .5), V(.06, .04, .06), C('#6f9a4a'));
    lancha(b, .45, WY + .006, .4, .6, '#fbf6ec');
    g.add(mesh(b)); return g;
  }

  return {
    jipi, camaroneros, apiario, cazon, plataforma, delfines,
    murallas, calakmul, edzna, catedral, calle59, sanMiguel, malecon, becan,
    xpujil, palizada, puenteCarmen, xtacumbil, champoton, hormiguero, jaina,
  };
});
