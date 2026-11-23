// Sinaloa: medianos y pro. Se registra como «sin».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { house, palm, palapa, boat, foam, cow } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const COSTA = ['sea', 'sea', 'sea', 'beach', 'beach', 'beach'];
const CASAS = ['#f2c84a', '#7fb8e0', '#e98a5b', '#f4a6b8', '#b9e0a5', '#fbf4e6', '#e8433a'];

registrar('sin', ctx => {
  const { tile, mesh, T } = ctx;
  const { franja, parkTree, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, volcan, laguna, estatua, lancha, faro, sembrar, barranca } = estadoKit(T);
  const WY = T * .35, BY = T * .62;
  // pulmonía: el taxi abierto de Mazatlán, con su techito de lona y asientos
  const pulmonia = (b, x, y, z, rot, col) => { b.shape('box', V(x, y + .015, z), V(.06, .03, .11), C(col), { rot: E(0, rot, 0) }); b.shape('box', V(x, y + .07, z), V(.065, .006, .1), C('#fbf6ec'), { rot: E(0, rot, 0) }); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(x + (Math.cos(rot) * dx * .028 + Math.sin(rot) * dz * .045), y + .03, z + (-Math.sin(rot) * dx * .028 + Math.cos(rot) * dz * .045)), V(.004, .04, .004), C('#5a5a5a')); b.shape('box', V(x, y + .045, z), V(.055, .012, .03), C('#fbf6ec'), { rot: E(0, rot, 0) }); };

  // ================= MEDIANOS =================

  // tomate en invernadero (Culiacán): las naves de malla con las matas de tomate rojo y las cajas
  function tomate(seed = 2501) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#a8885a', side: '#8a6a44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (const z0 of [-.4, .05]) { b.shape('box', V(0, T, z0), V(1.1, .12, .34), C('#e8eeee')); b.gable(0, T + .12, z0, 1.1, .35, .06, C('#f4f8f8'), 0); for (let k = 0; k < 4; k++) for (let i = 0; i < 6; i++) b.shape('box', V(-.45 + i * .18, T + .004, z0 - .12 + k * .08), V(.14, .004, .02), C('#c8352e')); }
    for (let k = 0; k < 8; k++) b.shape('box', V(-.4 + (k % 4) * .07, T + Math.floor(k / 4) * .04, .5), V(.06, .04, .05), C('#c8352e'));
    b.shape('box', V(.35, T + .03, .5), V(.1, .06, .16), C('#fbf6ec')); b.shape('box', V(.35, T + .08, .45), V(.09, .04, .06), C('#cfe6ee'));
    people(b, 3, r, i => [[-.1, .3, true], [.2, .32], [-.5, .3]][i]);
    g.add(mesh(b)); return g;
  }

  // granja de camarón: los estanques rectangulares en la costa, los aireadores girando y la bodega
  function granjaCamaron(seed = 2502) {
    const g = tile(['sea', 'sea', 'grass', 'grass', 'grass', 'grass'], seed, { grass: { top: '#c8b88a', side: '#a8986e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 2; i++) for (let k = 0; k < 3; k++) { const x = -.45 + k * .3, z = -.45 + i * .3; if (!inHex(x, z, .84)) continue; b.shape('box', V(x, T - .002, z), V(.27, .02, .26), C('#b8a888')); b.shape('box', V(x, T, z), V(.24, .02, .23), C('#5a8a7a')); for (let a = 0; a < 2; a++) b.shape('box', V(x - .05 + a * .1, T + .02, z), V(.04, .01, .012), C('#f2c230')); }
    b.shape('box', V(.45, T, -.4), V(.18, .1, .14), C('#e6e0d2')); b.shape('box', V(.45, T + .1, -.4), V(.19, .01, .15), C('#8a9aa8'));
    people(b, 2, r, i => [[.15, -.1, true], [.3, -.3]][i]);
    g.add(mesh(b)); return g;
  }

  // banda sinaloense: los músicos de uniforme en media luna junto al kiosco, con tuba, tambora, tarola, clarinetes, trompetas y trombones, y las parejas bailando
  function banda(seed = 2503) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const OR = '#e2ae3a';
    // la plaza: jardineras, el kiosco y los postes con el papel picado
    b.shape('box', V(0, T - .002, .05), V(1, .012, .9), C('#e6dcc6'));
    for (const [x, z] of [[-.45, -.35], [.45, -.35], [-.45, .45], [.45, .45]]) { b.shape('box', V(x, T, z), V(.16, .03, .16), C('#c8b898')); b.shape('oct1', V(x, T + .05, z), V(.07, .05, .07), C('#5f9a4a')); b.shape('cyl6', V(x, T + .03, z), V(.008, .1, .008), C('#6a5a44')); b.shape('oct1', V(x, T + .16, z), V(.07, .06, .07), C('#4f8a3a')); }
    b.shape('cyl6', V(.0, T, -.48), V(.14, .04, .14), C('#e6dcc6')); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; b.shape('cyl6', V(Math.cos(a) * .12, T + .04, -.48 + Math.sin(a) * .12), V(.006, .1, .006), C('#fbf6ec')); } b.shape('cone6', V(0, T + .14, -.48), V(.15, .07, .15), C('#3a8f6a'));
    for (const [x, z] of [[-.55, -.1], [.55, -.1], [-.55, .25], [.55, .25]]) b.shape('cyl6', V(x, T, z), V(.008, .26, .008), C('#5a5a5a'));
    for (const [z, off] of [[-.1, 0], [.25, 1]]) for (let k = 0; k < 12; k++) { const x = -.5 + k * .091, sag = Math.sin(k / 11 * Math.PI) * .04; b.shape('box', V(x, T + .23 - sag, z), V(.06, .045, .003), C(['#e84a8a', '#2fa3d9', '#f2c230', '#3a9a6a', '#f07a1a'][(k + off) % 5]), { sway: 1 }); }
    // los músicos en media luna, viendo a la gente (+z): camisa blanca, pantalón negro y sombrero
    const M = ['tuba', 'tambora', 'tarola', 'clar', 'clar', 'trom', 'trom', 'tromb', 'tromb', 'tuba'];
    M.forEach((k, i) => {
      const a = Math.PI * (.15 + .7 * i / (M.length - 1)), x = -Math.cos(a) * .32, z = -.12 - Math.sin(a) * .14;
      b.shape('box', V(x, T, z), V(.022, .025, .016), C('#1a1a22'));
      b.shape('box', V(x, T + .025, z), V(.026, .022, .018), C('#fbf6ec'));
      b.shape('ico0', V(x, T + .056, z), V(.011, .011, .011), C('#c9926a'));
      b.shape('cone6', V(x, T + .064, z), V(.022, .014, .022), C('#2a2a2a'));
      if (k === 'tuba') { b.shape('cyl6', V(x, T + .045, z + .01), V(.018, .025, .018), C(OR)); b.shape('cone6', V(x - .006, T + .07, z - .005), V(.03, .03, .03), C(OR), { rot: E(Math.PI, 0, 0) }); b.shape('cyl6', V(x - .006, T + .08, z - .005), V(.03, .006, .03), C('#f2c850')); }
      else if (k === 'tambora') { b.shape('cyl6', V(x, T + .03, z + .02), V(.03, .03, .03), C('#c8352e'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('cyl6', V(x, T + .03, z + .036), V(.026, .002, .026), C('#f6efe0'), { rot: E(Math.PI / 2, 0, 0) }); }
      else if (k === 'tarola') b.shape('cyl6', V(x, T + .03, z + .02), V(.018, .012, .018), C('#d8dce2'));
      else if (k === 'clar') bar(b, V(x, T + .05, z + .012), V(x, T + .025, z + .04), .005, '#2a2a2a');
      else if (k === 'trom') { bar(b, V(x, T + .052, z + .012), V(x, T + .05, z + .05), .006, OR); b.shape('cone6', V(x, T + .05, z + .055), V(.01, .012, .01), C(OR), { rot: E(-Math.PI / 2, 0, 0) }); }
      else { bar(b, V(x, T + .052, z + .012), V(x, T + .045, z + .07), .005, OR); b.shape('cone6', V(x, T + .045, z + .075), V(.012, .014, .012), C(OR), { rot: E(-Math.PI / 2, 0, 0) }); }
    });
    // las parejas bailando frente a la banda y la gente mirando
    for (let i = 0; i < 4; i++) { const x = -.25 + (i % 2) * .5 + (r() - .5) * .05, z = .15 + Math.floor(i / 3) * .18; person(b, x - .015, T, z, PEOPLE[(i * 2) % 8], true); person(b, x + .015, T, z, ['#e84a8a', '#c8352e', '#f2c230', '#9b59b6'][i % 4]); }
    for (let i = 0; i < 1; i++) { const a = r() * Math.PI, x = Math.cos(a) * .48, z = .2 + Math.sin(a) * .22; if (inHex(x, z, .86)) person(b, x, T, z, PEOPLE[i % 8], i % 2 === 0); }
    // el carrito de raspados y las hieleras de cerveza
    b.shape('box', V(.52, T, .05), V(.08, .06, .12), C('#fbf6ec')); b.shape('box', V(.52, T + .1, .05), V(.12, .006, .16), C('#e8433a')); for (const f of [-1, 1]) b.shape('box', V(.52, T + .06, .05 + f * .06), V(.004, .04, .004), C('#5a5a5a'));
    for (let k = 0; k < 3; k++) b.shape('box', V(.5 + (k - 1) * .02, T + .06, .02 + k * .025), V(.015, .02, .015), C(['#f2c230', '#e84a8a', '#2fa3d9'][k]));
    g.add(mesh(b)); return g;
  }

  // carreta de mariscos: el puesto ambulante con aguachile, cocteles y ceviche, y los clientes parados
  function mariscos(seed = 2504) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (const [x, z] of [[-.25, -.1], [.3, .15]]) { b.shape('box', V(x, T + .03, z), V(.24, .08, .12), C('#fbf6ec')); for (const s of [-1, 1]) b.shape('cyl6', V(x + s * .09, T + .02, z + .06), V(.025, .006, .025), C('#3a3a3a'), { rot: E(Math.PI / 2, 0, 0) }); for (let k = 0; k < 5; k++) b.shape('cyl6', V(x - .08 + k * .04, T + .11, z), V(.015, .03, .015), C(['#e8743a', '#5aaa3a', '#c8352e'][k % 3])); b.shape('cyl6', V(x, T, z), V(.004, .2, .004), C('#5a4632')); b.shape('cone6', V(x, T + .19, z), V(.15, .04, .15), C(['#2fa3d9', '#f2c230'][x > 0 ? 1 : 0])); }
    people(b, 7, r, i => [[-.3, .05], [-.15, .05], [-.35, -.2], [.25, .3], [.4, .3], [.35, .0], [.0, .4]][i]);
    sembrar(b, r, 4, 'palma', (x, z) => z < -.4 || z > .5);
    g.add(mesh(b)); return g;
  }

  // parada de pulmonías: los taxis abiertos de Mazatlán esperando turistas junto al malecón
  function pulmonias(seed = 2505) {
    const g = tile(['sea', 'sea', 'sea', 'grass', 'grass', 'grass'], seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(0, T - .002, -.25), V(1.5, .012, .2), C('#8f8a80'));
    for (let i = 0; i < 5; i++) pulmonia(b, -.5 + i * .25, T, -.25, Math.PI / 2, ['#e8433a', '#f2c230', '#2fa3d9', '#3a9a6a', '#e84a8a'][i]);
    b.shape('box', V(0, T - .002, -.05), V(1.5, .012, .1), C('#e6e0d2'));
    for (let i = 0; i < 4; i++) palm(b, -.5 + i * .35, T, -.5, .9, r, false);
    tourists(b, r, 6, () => [(r() - .5) * 1.2, -.06]);
    g.add(mesh(b)); return g;
  }

  // ingenio azucarero (Los Mochis): la fábrica con su chimenea humeando, el tren de caña y los cañaverales
  function ingenio(seed = 2506) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#9aaa5a', side: '#7a8a44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(-.1, T, -.35), V(.5, .2, .24), C('#b8643a')); b.gable(-.1, T + .2, -.35, .52, .26, .08, C('#6a6a72'), 0);
    b.shape('cyl6', V(.25, T, -.4), V(.05, .5, .05), C('#a85a3a')); smoke(b, .25, T + .52, -.4, r, 3);
    for (const s of [-1, 1]) b.shape('box', V(0, T + .004, -.05 + s * .025), V(1.6, .006, .006), C('#6a6a6a'));
    for (let k = 0; k < 4; k++) { const x = -.45 + k * .22; b.shape('box', V(x, T + .02, -.05), V(.18, .06, .08), C('#3a5a3a')); for (let j = 0; j < 3; j++) b.shape('box', V(x, T + .08 + j * .012, -.05), V(.17, .012, .07), C('#a6b85a')); }
    for (let z = .15; z <= .75; z += .1) { const hw = halfW(z, .88) - .05; for (let x = -hw; x < hw - .05; x += .21) { const x1 = Math.min(hw, x + .2); b.shape('box', V((x + x1) / 2, T, z), V(x1 - x, .2, .045), C('#8faa4a'), { sway: .25 }); } }
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // el malecón de Mazatlán: el paseo larguísimo frente al mar, las pulmonías y los clavadistas en su roca
  function malecon() {
    const g = tile(COSTA, 2511, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2511);
    b.shape('box', V(0, BY + .02, -.25), V(1.6, .015, .14), C('#e6e0d2'), { rot: E(0, -.2, 0) });
    for (let i = 0; i < 6; i++) { const x = -.6 + i * .24; b.shape('cyl6', V(x, BY + .02, -.3 + x * -.2), V(.005, .14, .005), C('#3a3a46')); b.shape('oct1', V(x, BY + .16, -.3 + x * -.2), V(.014, .014, .014), C('#fff1b8')); }
    for (let i = 0; i < 3; i++) pulmonia(b, -.3 + i * .25, BY + .02, -.45 + i * -.05, Math.PI / 2 - .2, CASAS[i * 2]);
    b.shape('ico1', V(.35, WY + .05, .25), V(.08, .12, .07), C('#7a6a5a'), { jitter: .1, rand: r }); b.shape('box', V(.35, WY + .17, .25), V(.04, .02, .04), C('#a0703f')); person(b, .35, WY + .19, .25, '#c8352e');
    for (let i = 0; i < 5; i++) foam(b, (r() - .5) * 1, WY + .004, .3 + r() * .3, .08, r());
    tourists(b, r, 6, () => [(r() - .5) * 1.2, -.25]);
    g.add(mesh(b)); return g;
  }

  // El Faro de Mazatlán: el Cerro del Crestón de roca saliendo del mar, la escalera que sube en zigzag, el faro blanco arriba y el pedraplén que lo une a tierra
  function faroMazatlan(seed = 2512) {
    const E6 = ['sea', 'sea', 'sea', 'sea', 'grass', 'grass'];
    const g = tile(E6, seed, { grass: { top: '#8a9a5a', side: '#6e7e44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed), K = terreno(E6, seed, T);
    // el cerro: un domo de roca que sale del mar, con riscos al pie y matorral arriba
    const hx = -.22, hz = .12, RX = .36, RZ = .3, H = .5, y0 = WY - .06;
    const alto = (x, z) => { const q = 1 - ((x - hx) / RX) ** 2 - ((z - hz) / RZ) ** 2; return q > 0 ? y0 + H * Math.sqrt(q) : y0; };
    b.shape('ico2', V(hx, y0, hz), V(RX, H, RZ), C('#8a8070'), { jitter: .05, rand: r });
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28, x = hx + Math.cos(a) * RX * .95, z = hz + Math.sin(a) * RZ * .95; b.shape('ico1', V(x, y0, z), V(.08, .1 + r() * .06, .07), C(['#7a7060', '#9a9080', '#8a8070'][k % 3]), { jitter: .2, rand: r }); }
    for (let k = 0; k < 9; k++) { const a = r() * 6.28, f = .3 + r() * .5, x = hx + Math.cos(a) * RX * f, z = hz + Math.sin(a) * RZ * f; b.shape('oct1', V(x, alto(x, z) - .01, z), V(.07, .035, .06), C(['#6f8a4a', '#7a9a50'][k % 2]), { jitter: .2, rand: r }); }
    // la escalera en zigzag por la ladera de tierra adentro (-z), con su barandal blanco
    for (let k = 0; k < 14; k++) { const t = k / 13, x = hx + .2 - t * .2 + Math.sin(t * 12) * .05, z = hz - .26 + t * .26; b.shape('box', V(x, alto(x, z) - .002, z), V(.035, .01, .03), C('#d8ccb2')); if (k % 2) b.shape('box', V(x + .02, alto(x, z), z), V(.004, .03, .004), C('#fbf6ec')); }
    // el faro arriba: la casa del farero y la torre corta con su linterna
    const fy = alto(hx, hz) - .01;
    b.shape('box', V(hx, fy, hz), V(.13, .06, .1), C('#fbf6ec')); b.shape('box', V(hx, fy + .06, hz), V(.14, .01, .11), C('#c8bca6'));
    b.shape('cyl12', V(hx + .03, fy + .06, hz), V(.03, .12, .03), C('#fbf6ec'));
    b.shape('cyl12', V(hx + .03, fy + .18, hz), V(.026, .035, .026), C('#fff1b8')); b.shape('cone8', V(hx + .03, fy + .215, hz), V(.034, .03, .034), C('#c8352e'));
    // el pedraplén: el camino de piedra que une el cerro con tierra
    const [lx, lz] = K.cerca(['grass'], ['sea'], .02, .08, { cx: .1, cz: -.2 });
    franja(b, hx + .25, hz - .12, lx, lz, .08, '#b8ae9a', { h: T - WY + .02, y: WY - .02 });
    for (let k = 0; k < 6; k++) { const t = k / 5, x = hx + .25 + (lx - hx - .25) * t, z = hz - .12 + (lz - hz + .12) * t; b.shape('ico0', V(x + .04, WY - .02, z + .03), V(.03, .03, .03), C('#9a9488')); }
    // la ciudad en tierra: casas, palmas y el puerto
    for (const [x, z] of K.pts(['grass'], 6, r, { sep: .12, aparte: ['sea'], d: .06 })) house(b, x, T, z, .09, .08, .07, CASAS[Math.floor(r() * CASAS.length)], 0, r);
    for (const [x, z] of K.pts(['grass'], 4, r, { sep: .1, aparte: ['sea'], d: .03 })) palm(b, x, T, z, .8, r, false);
    for (const [x, z] of [[.35, .3], [.15, .5]]) if (K.es(x, z, ['sea'])) boat(b, x, WY + .01, z, 1.2, '#fbf6ec');
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; foam(b, hx + Math.cos(a) * (RX + .05), WY + .004, hz + Math.sin(a) * (RZ + .05), .06, a + 1.57); }
    g.add(mesh(b)); return g;
  }

  // Monumento a la Continuidad de la Vida: la pareja sobre la roca y los delfines de bronce saltando en espiral, en el malecón de Olas Altas
  function continuidad(seed = 2513) {
    const g = tile(COSTA, seed, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed), K = terreno(COSTA, seed, T);
    const BR = '#5a6a6a', BR2 = '#4a5a5a';
    // el malecón: andador claro con su murete, a lo largo de la playa, y la calle con las pulmonías
    for (let x = -.72; x <= .72; x += .12) { const z = -.38; if (!inHex(x, z, .88)) continue; b.shape('box', V(x, BY, z), V(.125, .014, .12), C('#e6dcc6')); b.shape('box', V(x, BY, z + .065), V(.125, .03, .012), C('#d0c4aa')); }
    for (let x = -.66; x <= .66; x += .12) { const z = -.56; if (!inHex(x, z, .88)) continue; b.shape('box', V(x, BY, z), V(.125, .012, .12), C('#8f8a80')); }
    pulmonia(b, -.25, BY + .012, -.56, Math.PI / 2, '#f2f0e6'); pulmonia(b, .3, BY + .012, -.56, -Math.PI / 2, '#e8433a');
    for (let k = 0; k < 6; k++) { const x = -.6 + k * .24, z = -.7; if (inHex(x, z, .86)) house(b, x, BY, z, .16, .1, .1 + r() * .05, CASAS[k % CASAS.length], 0, r); }
    // el monumento: la roca con su ola de piedra, la pareja de pie y los delfines en arco alrededor
    const mx = .0, mz = -.3, y = BY + .014;
    b.shape('cyl12', V(mx, y, mz), V(.15, .03, .12), C('#e6dcc6'));
    b.shape('ico1', V(mx, y + .02, mz), V(.1, .1, .08), C('#a89a88'), { jitter: .2, rand: r });
    b.shape('cone6', V(mx - .04, y + .06, mz), V(.06, .14, .05), C('#b8aa98'), { rot: E(0, 0, .3), jitter: .2, rand: r });
    for (const s of [-1, 1]) { const px = mx + s * .02, py = y + .11; b.shape('cyl6', V(px, py, mz), V(.012, .055, .012), C(BR)); b.shape('oct1', V(px, py + .065, mz), V(.011, .012, .011), C(BR)); bar(b, V(px, py + .05, mz), V(px + s * .02, py + .09, mz), .006, BR); }
    for (let k = 0; k < 9; k++) {
      // cada delfín: un cuerpo curvo de tres bolitas, siguiendo una espiral que sube
      const a = k / 9 * 6.28, rad = .09 + k * .004, py = y + .08 + k * .025, x = mx + Math.cos(a) * rad, z = mz + Math.sin(a) * rad * .8;
      for (let j = -1; j <= 1; j++) { const aa = a + j * .25; b.shape('oct1', V(mx + Math.cos(aa) * rad, py + (1 - j * j) * .015, mz + Math.sin(aa) * rad * .8), V(.012 - Math.abs(j) * .003, .01, .02), C(k % 2 ? BR : BR2), { rot: E(0, -aa, 0) }); }
      b.shape('cone4', V(x, py + .02, z), V(.003, .016, .008), C(BR2), { rot: E(0, -a, 0) });
    }
    b.shape('cyl12', V(mx, y + .02, mz + .07), V(.06, .01, .03), C('#6ab8d0'));
    // la playa con las olas grandes que rompen, palmas y la gente
    for (const [x, z] of K.pts(['beach'], 3, r, { sep: .2, aparte: ['sea'], d: .1 }).filter(p => p[1] > -.3)) palapa(b, x, BY, z, .8);
    for (let i = 0; i < 8; i++) foam(b, -.7 + i * .2, WY + .004, .05 + r() * .25, .1, r() * .3 - .15);
    for (const x of [-.55, -.35, .35, .55]) if (inHex(x, -.45, .86)) palm(b, x, BY, -.45, .9, r, false);
    tourists(b, r, 7, () => [(r() - .5) * 1.1, -.36 + (r() - .5) * .06]);
    g.add(mesh(b)); return g;
  }

  // Catedral de Mazatlán: la basílica con sus dos agujas amarillas y la plaza con kiosko
  function catedralMzt() {
    const g = tile(Array(6).fill('grass'), 2514, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2514);
    b.shape('box', V(0, T, -.35), V(.34, .24, .4), C('#f6f2e4'));
    for (const s of [-1, 1]) { const x = s * .15; b.shape('box', V(x, T, -.12), V(.09, .38, .09), C('#f6f2e4')); b.shape('box', V(x, T + .38, -.12), V(.075, .08, .075), C('#f2c84a')); b.shape('cone8', V(x, T + .46, -.12), V(.05, .22, .05), C('#f2c84a')); for (let k = 0; k < 4; k++) b.shape('box', V(x, T + .08 + k * .07, -.074), V(.025, .05, .004), C('#5a6a7a')); }
    b.shape('box', V(0, T, -.12), V(.22, .3, .06), C('#f6f2e4')); b.shape('box', V(0, T, -.088), V(.07, .12, .006), C('#5a4a3a'));
    b.shape('ico2', V(0, T + .26, -.4), V(.08, .08, .08), C('#f2c84a'));
    b.shape('cyl12', V(0, T, .3), V(.12, .03, .12), C('#e6dcc6')); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('cyl6', V(Math.cos(a) * .09, T + .03, .3 + Math.sin(a) * .09), V(.006, .1, .006), C('#fbf6ec')); } b.shape('cone8', V(0, T + .13, .3), V(.12, .06, .12), C('#3a8f6a'));
    sembrar(b, r, 4, 'palma', (x, z) => z > .1 && Math.abs(x) > .3);
    tourists(b, r, 8, () => [(r() - .5) * .8, .15 + r() * .4]);
    g.add(mesh(b)); return g;
  }

  // Teatro Ángela Peralta: el teatro italiano con su fachada de balcones en el barrio viejo de colores
  function teatro() {
    const g = tile(Array(6).fill('grass'), 2515, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2515);
    b.shape('box', V(0, T, -.3), V(.6, .3, .32), C('#f2e6cc'));
    for (let i = 0; i < 5; i++) { const x = -.2 + i * .1; b.shape('box', V(x, T + .02, -.138), V(.05, .1, .004), C('#5a3a2a')); b.shape('box', V(x, T + .16, -.138), V(.05, .08, .004), C('#5a6a7a')); b.shape('box', V(x, T + .15, -.125), V(.07, .006, .03), C('#3a3a3a')); }
    b.shape('box', V(0, T + .3, -.3), V(.62, .03, .34), C('#d8c8a8')); b.shape('cone4', V(0, T + .33, -.14), V(.2, .05, .03), C('#f2e6cc'));
    casitas(b, r, -.75, .1, -.4, .6, { cols: CASAS }); casitas(b, r, .4, .6, .75, .1, { cols: CASAS });
    b.shape('box', V(0, T - .002, .3), V(.5, .012, .6), C('#c8bca6'));
    tourists(b, r, 8, () => [(r() - .5) * .4, .0 + r() * .5]);
    g.add(mesh(b)); return g;
  }

  // El Fuerte: el fuerte-museo de piedra con sus baluartes en la loma sobre el río, el palacio municipal de portales, la parroquia y las casonas
  function elFuerte(seed = 2516) {
    const E6 = ['grass', 'grass', 'grass', 'water', 'water', 'grass'];
    const g = tile(E6, seed, { grass: { top: '#9aaa6a', side: '#7a8a4e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed), K = terreno(E6, seed, T);
    const ST = '#c8a888', ST2 = '#b8987a';
    // la loma junto al río con el fuerte: muros en talud, cuatro baluartes en punta, almenas y la bandera
    const [fx, fz] = K.cerca(['grass'], ['water'], .1, .3, { cx: .1, cz: -.3 });
    b.shape('ico2', V(fx, T - .12, fz), V(.36, .24, .3), C('#8aa05a'), { jitter: .05, rand: r });
    const y = T + .1;
    b.shape('frustum4', V(fx, y - .02, fz), V(.32, .12, .26), C(ST));
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, x = fx + Math.cos(a) * .2, z = fz + Math.sin(a) * .17; b.shape('frustum4', V(x, y - .02, z), V(.1, .13, .1), C(ST2), { rot: E(0, .785, 0) }); }
    for (let t = -.14; t <= .14; t += .04) for (const s of [-1, 1]) b.shape('box', V(fx + t, y + .1, fz + s * .125), V(.022, .025, .02), C(ST2));
    b.shape('box', V(fx, y + .1, fz), V(.12, .07, .1), C('#d8b898')); b.shape('box', V(fx, y + .17, fz), V(.13, .01, .11), C('#a8876a'));
    b.shape('box', V(fx, y + .02, fz + .131), V(.04, .06, .004), C('#5a3a2a'));
    b.shape('cyl6', V(fx + .1, y + .1, fz - .05), V(.005, .2, .005), C('#d8dce2')); for (let k = 0; k < 3; k++) b.shape('box', V(fx + .115 + k * .025, y + .27, fz - .05), V(.025, .04, .003), C(['#2a8a4a', '#fbf6ec', '#c8352e'][k]), { sway: .8 });
    // el pueblo: calle de casonas coloniales de colores, el palacio municipal con portales y la parroquia
    const [tx, tz] = K.cerca(['grass'], ['water'], .55, .95, { cx: .35, cz: .35 });
    templo(b, tx, tz, .8, 0, { col: '#f2e6cc', trim: '#d8c4a0', towers: 2, domeCol: '#e8b860' });
    for (const [x, z] of K.pts(['grass'], 14, r, { sep: .12, aparte: ['water'], d: .1 }).filter(p => Math.hypot(p[0] - fx, p[1] - fz) > .36 && Math.hypot(p[0] - tx, p[1] - tz) > .22)) casa(b, x, T, z, .12, .1, .08, ['#fbf4e6', '#e8b4a0', '#f6d36b', '#c8a888', '#7fb8e0'][Math.floor(r() * 5)], { rot: 0 });
    const [px, pz] = K.cerca(['grass'], ['water'], .5, .9, { cx: -.2, cz: .45 });
    b.shape('box', V(px, T, pz), V(.26, .12, .12), C('#e8c8b0')); b.shape('box', V(px, T + .12, pz), V(.27, .012, .13), C('#c8a890'));
    for (let k = 0; k <= 5; k++) b.shape('box', V(px - .12 + k * .048, T, pz + .07), V(.014, .07, .014), C('#fbf6ec'));
    b.shape('box', V(px, T + .07, pz + .07), V(.26, .02, .02), C('#fbf6ec'));
    // el río con su orilla de sabinos y una lancha
    for (const [x, z] of K.pts(['grass'], 30, r, { sep: .08 }).filter(p => !K.lejos(p[0], p[1], ['water'], .14) && Math.hypot(p[0] - fx, p[1] - fz) > .3).slice(0, 8)) parkTree(b, x, z, .8, r);
    for (const [x, z] of K.pts(['water'], 1, r, { aparte: ['grass'], d: .08 })) lancha(b, x, WY + .006, z, .6, '#2f6fb5');
    tourists(b, r, 5, () => { const p = K.pts(['grass'], 1, r)[0]; return p && Math.hypot(p[0] - px, p[1] - pz) < .3 ? p : null; });
    g.add(mesh(b)); return g;
  }

  // Copala: el pueblo minero de calles empedradas en la sierra, con su templo de San José
  function copala() {
    const g = tile(Array(6).fill('grass'), 2517, { grass: { top: '#8aa05a', side: '#6e8444' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2517);
    templo(b, 0, -.35, 1.1, 0, { col: '#f2e6cc', trim: '#d8c4a0', towers: 1, domeCol: '#c8553d' });
    for (let i = 0; i < 12; i++) { const x = -.6 + (i % 6) * .24 + (r() - .5) * .04, z = .1 + Math.floor(i / 6) * .25; if (inHex(x, z, .86) && Math.abs(x) > .1) house(b, x, T, z, .12, .1, .08, ['#fbf4e6', '#f6d36b', '#e98a5b', '#7fb8e0'][i % 4], 0, r); }
    b.shape('box', V(0, T - .002, .25), V(.16, .012, .7), C('#a89a80'));
    sembrar(b, r, 8, 'arbol', (x, z) => z < -.4 && Math.abs(x) > .3);
    g.add(mesh(b)); return g;
  }

  // Cosalá: la plaza con el kiosko, la parroquia de Santa Úrsula y las casonas con portales
  function cosala() {
    const g = tile(Array(6).fill('grass'), 2518, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2518);
    templo(b, 0, -.45, 1, 0, { col: '#fbf8f0', trim: '#e8e0cc', towers: 1, domeCol: '#c8553d' });
    arcos(b, -.65, -.2, .4, 3, .13, '#e8b4a0', { depth: .04 }); arcos(b, .2, .65, .4, 3, .13, '#f6d36b', { depth: .04 });
    b.shape('box', V(-.42, T, .5), V(.45, .13, .12), C('#e8b4a0')); b.shape('box', V(.42, T, .5), V(.45, .13, .12), C('#f6d36b'));
    b.shape('cyl12', V(0, T, .0), V(.12, .03, .12), C('#e6dcc6')); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('cyl6', V(Math.cos(a) * .09, T + .03, Math.sin(a) * .09), V(.006, .1, .006), C('#fbf6ec')); } b.shape('cone8', V(0, T + .13, .0), V(.12, .06, .12), C('#c8352e'));
    sembrar(b, r, 6, 'arbol', (x, z) => Math.hypot(x, z) > .22 && z > -.25 && z < .3);
    tourists(b, r, 6, () => [(r() - .5) * .8, .1 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Mocorito: la parroquia-fortaleza de piedra rojiza y el pueblo de la cuna de la banda
  function mocorito() {
    const g = tile(Array(6).fill('grass'), 2519, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2519);
    templo(b, 0, -.3, 1.3, 0, { col: '#b8846a', trim: '#a8745a', towers: 1, dome: false, roof: '#8a6a5a' });
    for (let k = 0; k < 6; k++) b.shape('box', V(-.15 + k * .06, T + .32, -.2), V(.03, .03, .03), C('#a8745a'));
    casitas(b, r, -.75, .5, .75, .5, { side: -1, cols: CASAS });
    for (let i = 0; i < 4; i++) { const x = -.2 + i * .12; person(b, x, T, .15, '#2a3a5a', true); }
    tourists(b, r, 6, () => [(r() - .5) * .8, .25 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Isla de la Piedra: la isla de playa larga con palapas, las pangas que cruzan y los caballos en la arena
  function islaPiedra() {
    const g = tile(['sea', 'sea', 'sea', 'beach', 'beach', 'beach'], 2520, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2520);
    for (let i = 0; i < 5; i++) palapa(b, -.55 + i * .25, BY, -.3, .85);
    for (let i = 0; i < 8; i++) palm(b, -.6 + r() * 1.2, BY, -.55 + r() * .15, 1, r, true);
    for (let i = 0; i < 2; i++) { cow(b, -.1 + i * .15, BY, -.1, Math.PI / 2, r, true); person(b, -.1 + i * .15, BY + .05, -.1, PEOPLE[i]); }
    for (const [x, z, c] of [[.3, .3, '#2fa3d9'], [-.2, .45, '#f2c230']]) boat(b, x, WY, z, 1.2, c);
    g.add(mesh(b)); return g;
  }

  // las tres islas de Mazatlán: Pájaros, Venados y Lobos frente a la costa, con los kayaks
  function tresIslas() {
    const g = tile(Array(6).fill('sea'), 2521, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2521);
    for (const [x, z, s] of [[-.4, -.2, .2], [.05, -.35, .24], [.4, .1, .17]]) { b.shape('ico2', V(x, WY - .05, z), V(s, s * 1.1, s * .9), C('#7a8a5a'), { jitter: .08, rand: r }); b.shape('cone8', V(x + s * .3, WY - .05, z + s * .5), V(s * .5, .03, s * .3), C('#e8dcc0')); }
    for (let i = 0; i < 8; i++) { const x = (r() - .5) * .8, z = -.3 + (r() - .5) * .3; b.shape('box', V(x, WY + .2, z), V(.04, .003, .012), C('#fbfbf8'), { rot: E(0, r() * 3, 0) }); }
    for (let i = 0; i < 3; i++) b.shape('box', V(-.1 + i * .15, WY, .35), V(.025, .012, .09), C(['#f2c230', '#e8433a', '#2fa3d9'][i]), { rot: E(0, .4, 0) });
    g.add(mesh(b)); return g;
  }

  // Las Labradas: las rocas volcánicas negras de la playa con cientos de petroglifos grabados
  function labradas() {
    const g = tile(COSTA, 2522, { beach: { top: '#c8b890', side: '#a8986e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2522);
    for (let i = 0; i < 14; i++) { const x = (r() - .5) * 1.1, z = -.4 + r() * .4; const s = .06 + r() * .06; b.shape('ico1', V(x, BY + s * .3, z), V(s, s * .5, s * .8), C('#2a2624'), { jitter: .15, rand: r }); for (let k = 0; k < 2; k++) b.shape('cyl12', V(x + (k - .5) * s * .5, BY + s * .62, z), V(s * .2, .003, s * .2), C('#8a8078')); }
    for (let i = 0; i < 4; i++) foam(b, (r() - .5) * .8, WY + .004, .3 + r() * .3, .08, r());
    for (let i = 0; i < 4; i++) person(b, (r() - .5) * .6, BY, -.1 + r() * .1, PEOPLE[i]);
    g.add(mesh(b)); return g;
  }

  // Catedral de Culiacán: la catedral de cantera con su torre alta y la plaza con palmeras
  function catedralCuliacan() {
    const g = tile(Array(6).fill('grass'), 2523, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2523);
    templo(b, -.1, -.25, 1.5, 0, { col: '#e8dcc4', trim: '#d0c0a0', towers: 1, domeCol: '#c8a868', tall: 1.1 });
    b.shape('box', V(0, T - .002, .3), V(.9, .012, .4), C('#ddd2bc'));
    for (let i = 0; i < 6; i++) palm(b, -.45 + (i % 3) * .45, T, .2 + Math.floor(i / 3) * .3, 1, r, false);
    tourists(b, r, 8, () => [(r() - .5) * .8, .15 + r() * .35]);
    g.add(mesh(b)); return g;
  }

  // la bahía de Topolobampo: la bahía con los lobos marinos en las rocas, los delfines y el ferry
  function topolobampo() {
    const g = tile(['sea', 'sea', 'sea', 'sea', 'grass', 'grass'], 2524, { grass: { top: '#b8a888', side: '#98886a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2524);
    pena(b, r, .3, .25, .15, .1, ['#7a6a5a', '#8a7a6a']);
    for (let i = 0; i < 5; i++) { const a = r() * 6.28; b.shape('ico1', V(.3 + Math.cos(a) * .12, WY + .06, .25 + Math.sin(a) * .1), V(.018, .014, .035), C('#5a4a3a')); }
    b.shape('box', V(-.25, WY, .2), V(.16, .1, .45), C('#fbf6ec'), { rot: E(0, .5, 0) }); b.shape('box', V(-.25, WY + .1, .2), V(.12, .06, .2), C('#2f6fb5'), { rot: E(0, .5, 0) });
    for (let i = 0; i < 4; i++) house(b, -.5 + i * .2, T, -.55, .12, .1, .08, ['#fbf4e6', '#7fb8e0', '#f6d36b'][i % 3], 0, r);
    g.add(mesh(b));
    const ds = [0, 1].map(i => { const db = new Builder(); db.shape('ico1', V(0, 0, 0), V(.02, .02, .06), C('#7a8a98')); db.shape('cone4', V(0, .02, 0), V(.006, .025, .015), C('#7a8a98')); const m = mesh(db); g.add(m); return m; });
    g.userData.update = t => ds.forEach((m, i) => { const k = (t * .3 + i * .5) % 1; m.position.set(-.5 + k * .9, WY - .02 + Math.max(0, Math.sin(k * Math.PI * 3)) * .08, .5); m.rotation.set(-Math.cos(k * Math.PI * 3) * .6, Math.PI / 2, 0); });
    return g;
  }

  // Templo del Rosario: el templo barroco con su retablo dorado, en el pueblo minero
  function rosario() {
    const g = tile(Array(6).fill('grass'), 2525, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2525);
    templo(b, 0, -.3, 1.3, 0, { col: '#f2e2c8', trim: '#e2ae3a', towers: 1, domeCol: '#e2ae3a' });
    for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) b.shape('box', V(-.07 + k * .045, T + .05 + j * .05, -.3 + .045), V(.03, .035, .006), C(j % 2 ? '#e2ae3a' : '#f2d070'));
    casitas(b, r, -.75, .5, .75, .5, { side: -1, cols: CASAS });
    tourists(b, r, 6, () => [(r() - .5) * .6, .15 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  return {
    tomate, granjaCamaron, banda, mariscos, pulmonias, ingenio,
    malecon, faroMazatlan, continuidad, catedralMzt, teatro, elFuerte, copala, cosala,
    mocorito, islaPiedra, tresIslas, labradas, catedralCuliacan, topolobampo, rosario,
  };
});
