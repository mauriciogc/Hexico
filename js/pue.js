// Puebla: medianos y pro. Se registra como «pue» (modelos «pue.<nombre>»).
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, cow, palm, house, saguaro, coffee } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const TALAVERA = ['#1f4e9a', '#f2c230', '#fbf6ec', '#3a8f6a'];
const LADRILLO = '#b8643a';

registrar('pue', ctx => {
  const { tile, mesh, T } = ctx;
  const K = estadoKit(T);
  const { franja, parkTree, jacaranda, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, volcan, laguna, sembrar } = K;
  // azulejo: cuadritos de talavera sobre una pared (plano z = z0, mirando a +z)
  const azulejos = (b, r, x0, x1, y0, y1, z0, n = 6) => { for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) b.shape('box', V(x0 + (i + .5) * (x1 - x0) / n, y0 + (j + .2) * (y1 - y0) / 3, z0), V((x1 - x0) / n * .8, (y1 - y0) / 3 * .7, .004), C(TALAVERA[Math.floor(r() * 4)])); };

  // ================= MEDIANOS =================

  // taller de talavera: patio con jarrones azules y blancos, azulejos secando y el horno
  function talavera(seed = 401) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.2, T, -.42, .5, .2, .14, '#f2e2c4', { rot: 0, wins: 3 });
    azulejos(b, r, -.44, .04, T + .02, T + .12, -.318, 8);
    b.shape('cyl12', V(.4, T, -.3), V(.1, .12, .1), C(LADRILLO)); b.shape('ico2', V(.4, T + .12, -.3), V(.1, .07, .1), C('#a85a3a')); smoke(b, .4, T + .22, -.3, r, 2);
    // jarrones y tibores de talavera
    for (let i = 0; i < 10; i++) { const x = -.45 + (i % 5) * .2, z = .02 + Math.floor(i / 5) * .2; b.shape('cyl6', V(x, T, z), V(.035, .03, .035), C('#fbf6ec')); b.shape('ico1', V(x, T + .05, z), V(.045, .05, .045), C(i % 3 ? '#1f4e9a' : '#fbf6ec')); b.shape('cyl6', V(x, T + .09, z), V(.022, .025, .022), C(i % 3 ? '#fbf6ec' : '#1f4e9a')); b.shape('box', V(x, T + .05, z + .04), V(.03, .015, .004), C('#f2c230')); }
    // tablas de azulejos al sol
    for (let i = 0; i < 3; i++) { const x = -.3 + i * .25, z = .5; b.shape('box', V(x, T, z), V(.2, .02, .12), C('#a0703f')); for (let k = 0; k < 8; k++) b.shape('box', V(x - .075 + (k % 4) * .05, T + .02, z - .03 + Math.floor(k / 4) * .06), V(.04, .006, .04), C(TALAVERA[(k + i) % 4])); }
    people(b, 3, r, i => [[.15, -.12], [-.4, .3], [.5, .2, true]][i]);
    g.add(mesh(b)); return g;
  }

  // huerto de manzanas de Zacatlán: árboles con manzanas rojas, cajas, la sidrería y su barril
  function manzanas(seed = 402) {
    const g = tile(Array(6).fill('grass'), seed, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.62; z <= .62; z += .23) for (let x = -.8; x <= .8; x += .23) {
      const xx = x + (Math.round(z * 5) % 2 ? .1 : 0); if (!inHex(xx, z, .84) || (xx > .15 && z > .1)) continue;
      b.shape('trunk', V(xx, T, z), V(.014, .06, .014), C('#6e5640'));
      b.shape('oct1', V(xx, T + .1, z), V(.07, .055, .07), C(['#5f9e4a', '#6aa850'][Math.floor(r() * 2)]), { sway: .4 });
      for (let k = 0; k < 2; k++) { const a = r() * 6.28; b.shape('box', V(xx + Math.cos(a) * .055, T + .08 + r() * .05, z + Math.sin(a) * .055), V(.016, .016, .016), C(r() < .8 ? '#d42a2a' : '#e8c840')); }
    }
    casa(b, .45, T, .35, .26, .18, .12, '#e8d2b0', { rot: Math.PI, wins: 2 });
    for (let k = 0; k < 2; k++) b.shape('cyl12', V(.3 + k * .07, T + .035, .58), V(.03, .07, .03), C('#8a5a3a'), { rot: E(0, 0, Math.PI / 2) });
    for (let k = 0; k < 4; k++) b.shape('box', V(.15 + (k % 2) * .06, T + Math.floor(k / 2) * .035, .25), V(.05, .035, .04), C('#c9a27a'));
    people(b, 3, r, i => [[-.1, .0, true], [.3, .15], [-.4, -.4, true]][i]);
    g.add(mesh(b)); return g;
  }

  // cafetal con neblina (Cuetzalan): matas de café bajo árboles de sombra y nubes bajas
  function cafetalNiebla(seed = 403) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#5f8f4a', side: '#4a7a3a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.7; z <= .7; z += .12) for (let x = -.85; x <= .85; x += .12) { const xx = x + (r() - .5) * .04; if (inHex(xx, z, .86) && r() < .55) coffee(b, xx, T, z, 1, r); }
    for (let i = 0; i < 6; i++) { const x = (r() - .5) * 1.4, z = (r() - .5) * 1.2; if (inHex(x, z, .8)) { b.shape('trunk', V(x, T, z), V(.018, .2, .018), C('#6e5640')); b.shape('oct1', V(x, T + .24, z), V(.12, .05, .12), C('#3f7f3a'), { sway: .3 }); } }
    for (const [x, y, z] of [[-.4, .3, -.3], [.3, .34, .1], [-.1, .28, .45]]) for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (k - 1) * .09, T + y + (k === 1 ? .02 : 0), z), V(.1, .035, .07), C('#f4f6f6'), { sway: .3 });
    casa(b, .5, T, -.4, .2, .14, .09, '#fbf6ec', { rot: -.5, wins: 1 });
    for (let k = 0; k < 6; k++) b.shape('box', V(.3 + (k % 3) * .05, T, -.2 + Math.floor(k / 3) * .05), V(.04, .004, .04), C('#8a3a2a'));
    people(b, 2, r, i => [[.0, .1, true], [.3, -.1]][i]);
    g.add(mesh(b)); return g;
  }

  // campo de amaranto: matas rojas y moradas en surcos, y la casa donde hacen las alegrías
  function amaranto(seed = 404) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#a8875a', side: '#8a6a44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.7; z <= .5; z += .11) { const hw = halfW(z, .9) - .05; for (let x = -hw; x <= hw; x += .095) { if (x > .2 && z > .1) continue; b.shape('cone4', V(x, T, z), V(.022, .13, .022), C(['#b8264a', '#9a2a6a', '#c8452a'][Math.floor(r() * 3)]), { sway: .7 }); } }
    casa(b, .45, T, .42, .26, .18, .11, '#f6d36b', { rot: Math.PI, wins: 2 });
    for (let k = 0; k < 6; k++) b.shape('box', V(.32 + (k % 3) * .06, T + .02, .2 + Math.floor(k / 3) * .05), V(.045, .015, .045), C('#e8d090'));
    b.shape('box', V(.38, T, .22), V(.22, .02, .14), C('#a0703f'));
    people(b, 3, r, i => [[-.3, .0, true], [.1, -.3, true], [.3, .3]][i]);
    g.add(mesh(b)); return g;
  }

  // salinas de Zapotitlán: estanques de sal en cuadrícula, montones blancos y cactus columnares
  function salinas(seed = 405) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#c9a878', side: '#a8875a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const x = -.45 + k * .2, z = -.35 + i * .18; if (!inHex(x, z, .8)) continue; b.shape('box', V(x, T - .002, z), V(.17, .02, .15), C('#d8c8a8')); b.shape('box', V(x, T, z), V(.15, .02, .13), C(['#e8f2f2', '#cfe6ea', '#f0e4e8', '#dfeef0'][(i + k) % 4])); }
    for (let k = 0; k < 4; k++) b.shape('cone8', V(.45 + (k % 2) * .1, T, -.3 + Math.floor(k / 2) * .14), V(.05, .07, .05), C('#fbfbf8'));
    for (let i = 0; i < 10; i++) { const x = (r() - .5) * 1.7, z = .45 + r() * .35; if (inHex(x, z, .88)) saguaro(b, x, T, z, 1.1, r); }
    people(b, 2, r, i => [[.0, .0, true], [.35, -.05, true]][i]);
    g.add(mesh(b)); return g;
  }

  // chalupas y cemitas: la fonda con comales humeando, mesas con mantel y papel picado
  function chalupas(seed = 406) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, 0, T, -.42, .6, .2, .14, '#e98a5b', { rot: 0, wins: 3, flat: true });
    azulejos(b, r, -.28, .28, T + .1, T + .135, -.318, 10);
    for (const x of [-.2, 0, .2]) { b.shape('box', V(x, T, -.22), V(.14, .06, .08), C('#fbf6ec')); b.shape('cyl12', V(x, T + .06, -.22), V(.05, .006, .05), C('#3a3a3a')); for (let k = 0; k < 3; k++) b.shape('cyl12', V(x - .02 + k * .02, T + .066, -.22), V(.012, .004, .012), C(['#c8352e', '#3a8f6a'][k % 2])); smoke(b, x, T + .1, -.22, r, 2); }
    for (const [x, z, col] of [[-.35, .1, '#2fa3d9'], [.0, .15, '#e84a8a'], [.35, .1, '#f2c230'], [-.18, .42, '#4caf50'], [.2, .42, '#2fa3d9']]) { b.shape('box', V(x, T, z), V(.16, .05, .1), C(col)); for (const s of [-1, 1]) b.shape('box', V(x, T, z + s * .08), V(.14, .025, .025), C('#a0703f')); }
    const COLS = ['#e84a8a', '#2fa3d9', '#f2c230', '#4caf50', '#f07a3a'];
    for (const z of [-.05, .28]) for (let k = 0; k <= 10; k++) b.shape('box', V(-.5 + k * .1, T + .24, z), V(.03, .035, .003), C(COLS[k % 5]), { sway: 1.2 });
    for (const x of [-.55, .55]) for (const z of [-.05, .28]) b.shape('box', V(x, T, z), V(.01, .26, .01), C('#8a6a4a'));
    people(b, 8, r, i => [[-.35, .02], [-.35, .18], [0, .07], [0, .23], [.35, .18], [-.18, .5], [.2, .34], [.2, -.12]][i]);
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // Gran Pirámide de Cholula: el cerro verde que esconde la pirámide, con un costado excavado que deja ver los cuerpos de piedra, el santuario amarillo de los Remedios arriba con sus cúpulas de azulejo, la vereda que sube, Cholula abajo y el Popocatépetl humeando al fondo
  function cholula(seed = 410) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#9aba6a', side: '#7a9a50' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    volcan(b, r, .5, -.6, .2, .4, { col: '#7a6e64', snow: .3, smoke: true });
    // el cerro-pirámide: la loma verde con la cima plana
    const hx = -.1, hz = -.15;
    b.shape('ico2', V(hx, T - .12, hz), V(.46, .42, .4), C('#7fae5a'), { jitter: .04, rand: r });
    b.shape('cyl12', V(hx, T + .24, hz), V(.16, .04, .14), C('#8aba62'));
    // el costado excavado: los cuerpos de piedra escalonados que asoman
    for (let k = 0; k < 4; k++) b.shape('box', V(hx + .12 + k * .03, T + k * .05, hz + .25 - k * .04), V(.3 - k * .05, .05, .06), C(['#c8b89a', '#b8a88a', '#d0c0a0', '#c0b090'][k]), { rot: E(0, -.5, 0) });
    for (let k = 0; k < 6; k++) b.shape('box', V(hx + .02 + k * .05, T, hz + .36), V(.04, .03, .04), C('#b8a88a'), { rot: E(0, -.5, 0) });
    // el santuario de los Remedios: amarillo, con su torre, las cúpulas de azulejo y su barda
    const y = T + .27;
    templo(b, hx, hz - .02, .6, 0, { col: '#f2c84a', trim: '#e0a830', towers: 1, domeCol: '#2f6fb5', roof: '#e0a830', y });
    b.shape('ico1', V(hx + .07, y + .1, hz - .1), V(.03, .03, .03), C('#f2c230'));
    // la vereda que sube en zigzag y la gente
    for (let k = 0; k < 8; k++) { const t = k / 7, a = -1.2 + t * 2.2, rr = .42 - t * .26; b.shape('box', V(hx + Math.cos(a) * rr, T + .01 + t * .24, hz + Math.sin(a) * rr * .9 + .05), V(.06, .012, .04), C('#d8c8a6'), { rot: E(0, -a, 0) }); }
    // Cholula al pie: casitas y las cúpulas de sus iglesias
    for (let i = 0; i < 10; i++) { const x = -.7 + (i % 5) * .32 + (r() - .5) * .05, z = .35 + Math.floor(i / 5) * .22; if (!inHex(x, z, .84)) continue; house(b, x, T, z, .11, .09, .07, ['#f2c84a', '#e8b4a0', '#fbf6ec', '#c8553d'][i % 4], 0, r); }
    for (const [x, z] of [[.3, .3], [-.5, .15]]) { b.shape('box', V(x, T, z), V(.1, .1, .14), C('#f2e6cc')); b.shape('cyl12', V(x, T + .1, z - .02), V(.035, .03, .035), C('#f2e6cc')); b.shape('ico2', V(x, T + .13, z - .02), V(.035, .04, .035), C(TALAVERA[0])); }
    tourists(b, r, 5, () => [hx + (r() - .5) * .2, hz + .2 + r() * .15]);
    g.add(mesh(b)); return g;
  }

  // Catedral de Puebla: las torres más altas de México, la cúpula de azulejo y su atrio con rejas y ángeles
  function catedral() {
    const g = tile(Array(6).fill('grass'), 412, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(412);
    templo(b, 0, -.12, 1.85, 0, { col: '#9a8a7a', trim: '#b8a894', domeCol: '#e8b860', roof: '#8a7a6a', tall: 1.05 });
    // atrio con barda, rejas y ángeles en los pilares
    for (const [x0, z0, x1, z1] of [[-.7, .62, -.12, .62], [.12, .62, .7, .62], [-.7, .25, -.7, .62], [.7, .25, .7, .62]]) { const L = Math.hypot(x1 - x0, z1 - z0); b.shape('box', V((x0 + x1) / 2, T, (z0 + z1) / 2), V(.025, .04, L), C('#8a7a6a'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); }
    for (const x of [-.7, -.4, -.12, .12, .4, .7]) { b.shape('box', V(x, T, .62), V(.04, .1, .04), C('#8a7a6a')); b.shape('oct1', V(x, T + .12, .62), V(.016, .02, .016), C('#f4f0e8')); }
    for (const [x, z] of [[-.5, .35], [.5, .35], [-.75, -.1], [.75, -.1]]) if (inHex(x, z, .9)) jacaranda(b, x, z, 1, r);
    tourists(b, r, 10, () => [(r() - .5) * 1.1, .3 + r() * .25]);
    g.add(mesh(b)); return g;
  }

  // Capilla del Rosario (Santo Domingo): el templo sin techo para ver la capilla toda de oro
  function capillaRosario() {
    const g = tile(Array(6).fill('grass'), 413, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(413);
    const W = '#c8b8a0', GOLD = '#e2ae3a', G2 = '#f2d070';
    // muros del templo (sin techo) y su fachada
    for (const [x, z, w, d] of [[-.25, -.15, .03, .7], [.25, -.15, .03, .7], [0, -.5, .5, .03]]) b.shape('box', V(x, T, z), V(w, .22, d), C(W));
    b.shape('box', V(0, T, .2), V(.56, .3, .04), C(W));
    b.shape('box', V(0, T, .222), V(.08, .12, .006), C('#4a3a2e'));
    b.shape('box', V(.32, T, .18), V(.1, .4, .1), C(W)); b.shape('ico1', V(.32, T + .42, .18), V(.04, .05, .04), C('#e8b860'));
    // adentro: todo dorado, retablo, columnas salomónicas y la cúpula abierta
    b.shape('box', V(0, T - .002, -.15), V(.47, .012, .66), C('#d8a840'));
    for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) b.shape('box', V(-.18 + i * .09, T + .02 + k * .05, -.48), V(.06, .035, .02), C(k % 2 ? GOLD : G2));
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = -.4 + i * .14; b.shape('cyl6', V(s * .2, T, z), V(.014, .2, .014), C(GOLD)); for (let k = 0; k < 4; k++) b.shape('box', V(s * .2, T + .03 + k * .045, z), V(.03, .01, .03), C(G2), { rot: E(0, k * .8, 0) }); b.shape('box', V(s * .225, T + .08, z + .07), V(.004, .1, .06), C(GOLD)); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('box', V(Math.cos(a) * .13, T + .2, -.3 + Math.sin(a) * .13), V(.04, .02, .04), C(G2), { rot: E(0, -a, 0) }); }
    b.shape('box', V(0, T, -.42), V(.12, .14, .04), C(GOLD)); b.shape('oct1', V(0, T + .17, -.42), V(.03, .035, .02), C('#fbf6ec'));
    tourists(b, r, 7, () => [(r() - .5) * .3, -.3 + r() * .4]);
    tourists(b, r, 5, () => [(r() - .5) * 1, .4 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Popocatépetl: el volcán nevado echando fumarola, con su bosque de pinos y el paso de Cortés
  function popocatepetl() {
    const g = tile(Array(6).fill('grass'), 414, { grass: { top: '#a8b47a', side: '#86925e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(414);
    volcan(b, r, .05, -.12, .62, .85, { col: '#7a6e66', snow: .42, smoke: true });
    for (let i = 0; i < 30; i++) { const a = r() * 6.28, d = .55 + r() * .35, x = .05 + Math.cos(a) * d, z = -.12 + Math.sin(a) * d * .9; if (inHex(x, z, .88)) fir(b, x, T, z, .75 + r() * .3, r); }
    b.shape('box', V(-.35, T - .002, .5), V(.5, .014, .04), C('#c9b48a'), { rot: E(0, .4, 0) });
    tourists(b, r, 3, () => [-.4 + r() * .2, .45 + r() * .1]);
    g.add(mesh(b));
    // la fumarola sube y se desvanece
    const sb = new Builder(); for (let i = 0; i < 4; i++) sb.shape('oct1', V(i * .04, i * .1, 0), V(.06 + i * .025, .04 + i * .015, .06 + i * .025), C('#dedad4'));
    const sm = mesh(sb); sm.position.set(.05, T + .9, -.12); g.add(sm);
    g.userData.update = t => { const k = (t * .15) % 1; sm.position.y = T + .88 + k * .15; sm.scale.setScalar(.7 + k * .6); };
    return g;
  }

  // Africam Safari: la sabana con acacias de copa plana, las jirafas, las cebras rayadas, el rinoceronte, los leones echados en la roca, la charca con los flamencos y el camión rayado de los visitantes por el camino
  function africam(seed = 420) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#d0b878', side: '#b09858' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // el camino de terracería en curva
    for (let k = 0; k < 10; k++) { const t = k / 9, x = -.75 + t * 1.5, z = .35 + Math.sin(t * 3) * .12; if (!inHex(x, z, .8) || !inHex(x + .17, z, .8)) continue; franja(b, x, z, x + .17, .35 + Math.sin((t + .11) * 3) * .12, .08, '#c8a870', { y: T - .001 }); }
    // las acacias: tronco torcido y copa plana ancha
    for (const [x, z] of [[-.45, -.35], [.35, -.45], [.55, .05], [-.6, .05], [.05, -.1]]) { if (!inHex(x, z, .86)) continue; bar(b, V(x, T, z), V(x + .02, T + .16, z), .014, '#6a5a44'); b.shape('cyl12', V(x + .02, T + .16, z), V(.12, .03, .1), C('#7a9a44')); b.shape('cyl12', V(x + .02, T + .19, z), V(.08, .02, .07), C('#8aaa50')); }
    // la charca con sus flamencos
    b.shape('cyl12', V(-.15, T - .003, -.45), V(.16, .012, .1), C('#8a7a5a')); b.shape('cyl12', V(-.15, T - .001, -.45), V(.13, .012, .08), C('#6aa8b0'));
    for (let i = 0; i < 4; i++) { const x = -.22 + i * .04, z = -.45 + (i % 2) * .03; b.shape('box', V(x, T, z), V(.003, .03, .003), C('#e86a7a')); b.shape('ico0', V(x, T + .035, z), V(.012, .01, .018), C('#f48aa0')); }
    // jirafas: patas largas, cuello largo, manchas
    const jirafa = (x, z, a) => { const c = Math.cos(a), s = Math.sin(a); for (const [f, sd] of [[-.025, -.012], [-.025, .012], [.025, -.012], [.025, .012]]) b.shape('box', V(x + s * f + c * sd, T, z + c * f - s * sd), V(.008, .08, .008), C('#d8a050')); b.shape('box', V(x, T + .08, z), V(.03, .035, .07), C('#e0b060'), { rot: E(0, a, 0) }); for (let k = 0; k < 3; k++) b.shape('box', V(x + s * (k - 1) * .02, T + .1, z + c * (k - 1) * .02), V(.031, .012, .014), C('#9a6030'), { rot: E(0, a, 0) }); bar(b, V(x + s * .03, T + .1, z + c * .03), V(x + s * .05, T + .2, z + c * .05), .012, '#e0b060'); b.shape('box', V(x + s * .06, T + .2, z + c * .06), V(.016, .016, .03), C('#e0b060'), { rot: E(0, a, 0) }); };
    jirafa(.15, -.3, .8); jirafa(.3, -.2, -.4);
    // cebras: cuerpo blanco con rayas negras
    const cebra = (x, z, a) => { const c = Math.cos(a), s = Math.sin(a); for (const [f, sd] of [[-.02, -.01], [-.02, .01], [.02, -.01], [.02, .01]]) b.shape('box', V(x + s * f + c * sd, T, z + c * f - s * sd), V(.006, .03, .006), C('#2a2a2a')); b.shape('box', V(x, T + .03, z), V(.03, .025, .06), C('#f6f2ea'), { rot: E(0, a, 0) }); for (let k = 0; k < 4; k++) b.shape('box', V(x + s * (k - 1.5) * .014, T + .031, z + c * (k - 1.5) * .014), V(.032, .026, .005), C('#2a2a2a'), { rot: E(0, a, 0) }); b.shape('box', V(x + s * .04, T + .055, z + c * .04), V(.014, .02, .025), C('#f6f2ea'), { rot: E(-.5, a, 0) }); };
    for (const [x, z, a] of [[-.35, -.1, .3], [-.28, -.05, .5], [-.4, .02, .2], [.0, -.35, 2]]) cebra(x, z, a);
    // el rinoceronte gris y los leones en su roca
    b.shape('box', V(.4, T + .03, .2), V(.05, .04, .09), C('#8a8a8a'), { rot: E(0, -.6, 0) }); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(.4 + dx * .02, T, .2 + dz * .03), V(.014, .03, .014), C('#7a7a7a')); b.shape('box', V(.37, T + .04, .25), V(.035, .03, .04), C('#8a8a8a'), { rot: E(0, -.6, 0) }); b.shape('cone4', V(.355, T + .07, .27), V(.006, .025, .006), C('#e8e2d4'));
    b.shape('ico1', V(-.5, T - .01, -.25), V(.1, .06, .07), C('#a89a80'), { jitter: .15, rand: r });
    for (const dx of [-.03, .03]) { b.shape('box', V(-.5 + dx, T + .05, -.25), V(.035, .02, .05), C('#d8a860')); b.shape('oct1', V(-.5 + dx, T + .06, -.22), V(.02, .02, .02), C('#a8783a')); }
    // el camión de los visitantes rayado como cebra, con su toldo y gente asomándose
    const tx = .1, tz = .38;
    b.shape('box', V(tx, T + .015, tz), V(.2, .05, .08), C('#f6f2ea'), { rot: E(0, .2, 0) }); for (let k = 0; k < 5; k++) b.shape('box', V(tx - .08 + k * .04, T + .016, tz + .015), V(.012, .05, .082), C('#2a2a2a'), { rot: E(0, .2, 0) });
    b.shape('box', V(tx, T + .1, tz), V(.2, .008, .085), C('#3a8a5a'), { rot: E(0, .2, 0) }); for (const s of [-1, 1]) for (const f of [-1, 1]) b.shape('box', V(tx + s * .09, T + .065, tz + f * .035), V(.006, .04, .006), C('#5a5a5a'));
    for (let k = 0; k < 4; k++) b.shape('oct1', V(tx - .06 + k * .04, T + .075, tz - .01), V(.01, .01, .01), C('#c9926a'));
    for (const s of [-1, 1]) for (const f of [-1, 1]) b.shape('cyl6', V(tx + s * .07, T + .012, tz + f * .04), V(.018, .006, .018), C('#2a2a2a'), { rot: E(Math.PI / 2, .2, 0) });
    g.add(mesh(b)); return g;
  }

  // Cuetzalan: el pueblo en la neblina, la parroquia de San Francisco y los voladores girando en su palo
  function cuetzalan() {
    const g = tile(Array(6).fill('grass'), 416, { grass: { top: '#6f9f55', side: '#5a8a44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(416);
    templo(b, -.25, -.3, 1.1, 0, { col: '#efe4cc', towers: 1, domeCol: '#c8553d' });
    casitas(b, r, -.75, .35, .0, .55, { roof: true }); casitas(b, r, .25, -.6, .7, -.2, { side: -1 });
    b.shape('box', V(.2, T - .002, .1), V(.5, .012, .42), C('#c8bca6'));
    // el palo de los voladores
    const px = .25, pz = .1, PH = .6;
    b.shape('cyl6', V(px, T, pz), V(.012, PH, .012), C('#8a6a4a'));
    b.shape('box', V(px, T + PH, pz), V(.05, .015, .05), C('#5a4632'));
    person(b, px, T + PH + .015, pz, '#c8352e');
    for (const [x, y, z] of [[-.6, .3, -.3], [.5, .32, .55], [.0, .26, -.65]]) for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (k - 1) * .09, T + y, z), V(.1, .035, .07), C('#f4f6f6'), { sway: .3 });
    tourists(b, r, 6, () => [px + (r() - .5) * .4, pz + .1 + r() * .15]);
    g.add(mesh(b));
    // los cuatro voladores bajando en espiral, de cabeza
    const vs = [];
    for (let i = 0; i < 4; i++) { const vb = new Builder(); vb.shape('cyl6', V(0, -.05, 0), V(.012, .05, .012), C('#c8352e')); vb.shape('oct1', V(0, -.065, 0), V(.012, .012, .012), C('#c68a5a')); vb.shape('cone8', V(0, -.08, 0), V(.02, .03, .02), C(['#f2c230', '#2fa3d9', '#e84a8a', '#4caf50'][i]), { rot: E(Math.PI, 0, 0) }); const m = mesh(vb); g.add(m); vs.push(m); }
    const rope = new Builder(); for (let i = 0; i < 4; i++) bar(rope, V(0, 0, 0), V(.2, -.3, 0), .002, '#d9c8a8');
    g.userData.update = t => vs.forEach((m, i) => { const k = (t * .06) % 1, a = t * 1.2 + i * Math.PI / 2, rad = .05 + k * .22; m.position.set(px + Math.cos(a) * rad, T + PH - .02 - k * (PH - .1), pz + Math.sin(a) * rad); m.rotation.y = -a; });
    return g;
  }

  // La Estrella de Puebla: la rueda de la fortuna gigante con sus góndolas, que gira despacio
  function estrella() {
    const g = tile(Array(6).fill('grass'), 417, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(417);
    const R = .42, HY = T + .5;
    for (const s of [-1, 1]) for (const z of [-.06, .06]) bar(b, V(s * .25, T, z), V(0, HY, z), .02, '#d9dde2');
    b.shape('box', V(0, T, 0), V(.6, .03, .22), C('#b8bcc2'));
    for (let i = 0; i < 6; i++) { const x = -.6 + i * .24; if (inHex(x, .5, .86)) parkTree(b, x, .5, .9, r); }
    tourists(b, r, 8, () => [(r() - .5) * 1, .2 + r() * .2]);
    g.add(mesh(b));
    // la rueda: aro, rayos y góndolas (gira toda)
    const wb = new Builder(), N = 12;
    for (let i = 0; i < N; i++) { const a0 = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2; for (const z of [-.05, .05]) { bar(wb, V(Math.cos(a0) * R, Math.sin(a0) * R, z), V(Math.cos(a1) * R, Math.sin(a1) * R, z), .012, '#f2f4f6'); bar(wb, V(0, 0, z), V(Math.cos(a0) * R, Math.sin(a0) * R, z), .006, '#cfd6de'); } }
    wb.shape('cyl12', V(0, 0, -.07), V(.04, .14, .04), C('#8a9098'), { rot: E(Math.PI / 2, 0, 0) });
    const wheel = mesh(wb); wheel.position.set(0, HY, 0); g.add(wheel);
    const gons = [];
    for (let i = 0; i < N; i++) { const gb = new Builder(); gb.shape('box', V(0, -.05, 0), V(.05, .05, .06), C(['#e8433a', '#2fa3d9', '#f2c230', '#4caf50'][i % 4])); gb.shape('box', V(0, -.035, 0), V(.052, .015, .062), C('#cfe6ee')); const m = mesh(gb); g.add(m); gons.push(m); }
    g.userData.update = t => { const a = t * .12; wheel.rotation.z = a; gons.forEach((m, i) => { const ai = a + i / N * Math.PI * 2; m.position.set(Math.cos(ai) * R, HY + Math.sin(ai) * R, 0); }); };
    return g;
  }

  // Fuerte de Loreto: la fortaleza de muros en estrella, la capilla adentro y los cañones
  function fuerteLoreto() {
    const g = tile(Array(6).fill('grass'), 418, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(418);
    const ST = '#a8988a', ST2 = '#b8a898';
    b.shape('box', V(0, T - .002, 0), V(.8, .012, .8), C('#c8bca6'), { rot: E(0, .785, 0) });
    // muros en cuadro con baluartes en punta en las esquinas
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; b.shape('box', V(Math.cos(a) * .3, T, Math.sin(a) * .3), V(.05, .12, .6), C(ST), { rot: E(0, -a, 0) }); for (let k = 0; k < 8; k++) b.shape('box', V(Math.cos(a) * .3 - Math.sin(a) * (-.26 + k * .075), T + .12, Math.sin(a) * .3 + Math.cos(a) * (-.26 + k * .075)), V(.05, .03, .035), C(ST2), { rot: E(0, -a, 0) }); }
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; b.shape('cone4', V(Math.cos(a) * .42, T, Math.sin(a) * .42), V(.14, .13, .14), C(ST2), { rot: E(0, -a, 0) }); b.shape('box', V(Math.cos(a) * .42, T, Math.sin(a) * .42), V(.14, .12, .14), C(ST), { rot: E(0, -a + Math.PI / 4, 0) }); }
    // capilla al centro
    templo(b, 0, .05, .7, 0, { col: '#efe4cc', towers: 1, dome: false });
    // cañones afuera y la bandera
    for (const [x, z, rot] of [[-.15, .5, 0], [.15, .5, 0]]) { b.shape('cyl12', V(x, T + .03, z), V(.014, .1, .014), C('#3a3a3a'), { rot: E(Math.PI / 2 - .2, rot, 0) }); for (const s of [-1, 1]) b.shape('cyl12', V(x + s * .02, T + .02, z - .02), V(.02, .006, .02), C('#6e5640'), { rot: E(0, 0, Math.PI / 2) }); }
    b.shape('cyl6', V(.2, T, -.15), V(.005, .35, .005), C('#d0d0d0'));
    for (const [k, col] of [[0, '#2a8a4a'], [1, '#fbf6ec'], [2, '#c8352e']]) b.shape('box', V(.2 + .025 + k * .05, T + .3, -.15), V(.05, .06, .004), C(col), { sway: .4 });
    tourists(b, r, 5, () => [(r() - .5) * .3, -.1 + r() * .3]);
    sembrar(b, r, 6, 'arbol', (x, z) => Math.hypot(x, z) > .6);
    g.add(mesh(b)); return g;
  }

  // Santa María Tonantzintla: la iglesita de fachada roja con azulejo y el pueblo alrededor
  function tonantzintla() {
    const g = tile(Array(6).fill('grass'), 419, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(419);
    templo(b, 0, -.15, 1.25, 0, { col: '#b8432e', trim: '#f2c230', towers: 1, domeCol: '#2f6fb5', roof: '#a83a2a' });
    azulejos(b, r, -.13, .13, T + .05, T + .26, -.13 + .045, 6);
    b.shape('box', V(0, T - .002, .3), V(.6, .012, .4), C('#d8ccb2'));
    for (const [x0, z0, x1, z1] of [[-.3, .5, -.08, .5], [.08, .5, .3, .5], [-.3, .1, -.3, .5], [.3, .1, .3, .5]]) { const L = Math.hypot(x1 - x0, z1 - z0); b.shape('box', V((x0 + x1) / 2, T, (z0 + z1) / 2), V(.02, .05, L), C('#e8dcc0'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); }
    casitas(b, r, -.75, -.4, -.45, .3, {}); casitas(b, r, .5, -.35, .75, .25, { side: -1 });
    sembrar(b, r, 5, 'arbol', (x, z) => z > .55 || Math.abs(x) > .5);
    tourists(b, r, 6, () => [(r() - .5) * .5, .2 + r() * .25]);
    g.add(mesh(b)); return g;
  }

  // San Francisco Acatepec: la fachada forrada de talavera de colores, con su torre
  function acatepec() {
    const g = tile(Array(6).fill('grass'), 420, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(420);
    templo(b, 0, -.15, 1.35, 0, { col: '#d85a3a', trim: '#1f4e9a', towers: 1, domeCol: '#f2c230', roof: '#b8432e' });
    // toda la fachada y la torre cubiertas de azulejo
    azulejos(b, r, -.16, .16, T + .02, T + .3, -.15 + .028 * 1.35 + .002, 8);
    for (const side of [0, 1, 2, 3]) { const a = side * Math.PI / 2; for (let j = 0; j < 6; j++) for (let k = 0; k < 2; k++) b.shape('box', V(.175 + Math.sin(a) * .052 + Math.cos(a) * (-.02 + k * .04), T + .03 + j * .06, -.15 + Math.cos(a) * .052 - Math.sin(a) * (-.02 + k * .04)), V(.035, .045, .004), C(TALAVERA[(j + k + side) % 4]), { rot: E(0, a, 0) }); }
    b.shape('box', V(0, T - .002, .32), V(.7, .012, .45), C('#d8ccb2'));
    sembrar(b, r, 8, 'maguey', (x, z) => Math.abs(x) > .45 || z > .6);
    tourists(b, r, 6, () => [(r() - .5) * .5, .2 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Cascada de Quetzalapan: el agua cae entre la selva de la sierra a su poza
  function quetzalapan() {
    const g = tile(Array(6).fill('grass'), 421, { grass: { top: '#5f9a4a', side: '#4a7a3a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(421);
    // la pared de roca atrás con vegetación encima
    for (let i = 0; i < 5; i++) { const x = -.6 + i * .3; b.shape('box', V(x, T, -.42), V(.32, .5 + r() * .1, .3), C(['#8a8070', '#7a7062', '#9a8e7e'][i % 3]), { rot: E(0, (r() - .5) * .2, 0) }); b.shape('oct1', V(x, T + .55, -.42), V(.17, .05, .16), C('#4f8f42'), { sway: .3 }); }
    cascada(b, r, 0, -.26, .26, T + .55, { pool: true });
    b.shape('box', V(0, T - .002, .25), V(.12, .012, .7), C('#5fb3c8'));
    for (let i = 0; i < 12; i++) { const x = (r() - .5) * 1.6, z = -.1 + r() * .7; if (inHex(x, z, .88) && Math.abs(x) > .2) parkTree(b, x, z, 1 + r() * .3, r); }
    tourists(b, r, 4, () => [(r() < .5 ? -1 : 1) * (.14 + r() * .05), -.05 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // el Reloj Floral de Zacatlán: la carátula gigante hecha de flores en la ladera, con sus manecillas
  function relojFloral() {
    const g = tile(Array(6).fill('grass'), 422, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(422);
    const cx = 0, cz = -.05, Rr = .4;
    b.shape('cyl12', V(cx, T, cz), V(Rr + .04, .03, Rr + .04), C('#e6dcc6'));
    // anillo de flores por horas, alternando colores, y los números
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; b.shape('box', V(cx + Math.cos(a) * .33, T + .03, cz + Math.sin(a) * .33), V(.08, .02, .06), C(['#e8433a', '#f2c230', '#e84a8a', '#fbf6ec'][i % 4]), { rot: E(0, -a, 0) }); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; b.shape('box', V(cx + Math.cos(a) * .25, T + .03, cz + Math.sin(a) * .25), V(.025, .02, .04), C('#2a2a2a'), { rot: E(0, -a, 0) }); }
    b.shape('cyl12', V(cx, T + .03, cz), V(.2, .016, .2), C('#6fae4a'));
    b.shape('cyl12', V(cx, T + .045, cz), V(.03, .02, .03), C('#3a3a3a'));
    // banda del marco con bancas y gente
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .3, x = Math.cos(a) * .62, z = cz + Math.sin(a) * .58; if (inHex(x, z, .88)) parkTree(b, x, z, .9, r); }
    tourists(b, r, 8, () => { const a = r() * Math.PI * 2; return [Math.cos(a) * .5, cz + Math.sin(a) * .47]; });
    g.add(mesh(b));
    // manecillas que se mueven
    const hb = new Builder(), mb = new Builder();
    hb.shape('box', V(0, 0, .08), V(.025, .01, .16), C('#2a2a2a')); mb.shape('box', V(0, 0, .12), V(.018, .01, .24), C('#2a2a2a'));
    const hh = mesh(hb), mm = mesh(mb); for (const m of [hh, mm]) { m.position.set(cx, T + .06, cz); g.add(m); }
    g.userData.update = t => { mm.rotation.y = -t * .4; hh.rotation.y = -t * .4 / 12; };
    return g;
  }

  // Valle de Piedras Encimadas: rocas gigantes una sobre otra entre pinos
  function piedrasEncimadas() {
    const g = tile(Array(6).fill('grass'), 423, { grass: { top: '#8fae6a', side: '#6f9050' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(423);
    const RC = ['#a8a098', '#9a928a', '#b8b0a8', '#8a847e'];
    const stacks = [[-.35, -.25, 3], [.15, -.35, 4], [.45, .1, 3], [-.1, .2, 2], [-.55, .25, 2]];
    for (const [x, z, n] of stacks) { let y = T; for (let k = 0; k < n; k++) { const w = .13 - k * .015 + r() * .03, h = .1 + r() * .05; b.shape('ico1', V(x + (r() - .5) * .04, y + h * .45, z + (r() - .5) * .04), V(w, h * .55, w * .85), C(RC[Math.floor(r() * 4)]), { jitter: .12, rand: r, rot: E(r() * .3, r() * 3, r() * .3) }); y += h * .85; } }
    sembrar(b, r, 18, 'pino', (x, z) => stacks.every(([sx, sz]) => Math.hypot(x - sx, z - sz) > .16));
    tourists(b, r, 4, () => [(r() - .5) * .6, .45 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Callejón de los Sapos: la calle empedrada con fachadas de colores, balcones y puestos de antigüedades
  function callejonSapos() {
    const g = tile(Array(6).fill('grass'), 424, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(424);
    b.shape('box', V(0, T - .002, 0), V(.26, .012, 1.7), C('#bfae94'));
    const COLS = ['#e98a5b', '#f6d36b', '#7fb8e0', '#e8b4a0', '#b9e0a5', '#c9a7e0'];
    for (const s of [-1, 1]) for (let z = -.65; z <= .65; z += .19) {
      const x = s * .25; if (!inHex(x, z, .9)) continue;
      const h = .16 + r() * .08, col = COLS[Math.floor(r() * 6)];
      b.shape('box', V(x, T, z), V(.22, h, .18), C(col));
      b.shape('box', V(x - s * .112, T, z), V(.006, .08, .05), C('#4a3a2e'));
      b.shape('box', V(x - s * .115, T + .11, z), V(.03, .006, .1), C('#3a3a3a'));
      for (const dz of [-.035, .035]) b.shape('box', V(x - s * .112, T + .12, z + dz), V(.006, .04, .03), C('#3b6e8f'));
    }
    // puestos de antigüedades y la fuente con el sapo
    for (let i = 0; i < 4; i++) { const z = -.45 + i * .3, x = (i % 2 ? .06 : -.06); b.shape('box', V(x, T, z), V(.08, .04, .1), C('#a0703f')); for (let k = 0; k < 3; k++) b.shape(k % 2 ? 'ico0' : 'box', V(x, T + .05, z - .03 + k * .03), V(.018, .02, .018), C(['#e2ae3a', '#1f4e9a', '#8a5a3a'][k])); }
    b.shape('cyl12', V(0, T, .62), V(.08, .03, .08), C('#e6dcc6')); b.shape('ico1', V(0, T + .045, .62), V(.03, .02, .03), C('#5f8f4a'));
    tourists(b, r, 9, () => [(r() - .5) * .14, (r() - .5) * 1.3]);
    g.add(mesh(b)); return g;
  }

  // Chignahuapan: la laguna con el kiosko mudéjar sobre el agua y la esfera navideña gigante
  function chignahuapan() {
    const g = tile(Array(6).fill('grass'), 425, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(425);
    laguna(b, -.15, .1, .45, .36, { col: '#4fa6b8', shore: '#d8ccb2' });
    // kiosko mudéjar en su islita, con puente
    b.shape('cyl12', V(-.15, T, .1), V(.12, .03, .12), C('#e6dcc6'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('cyl6', V(-.15 + Math.cos(a) * .08, T + .03, .1 + Math.sin(a) * .08), V(.007, .12, .007), C('#fbf6ec')); }
    b.shape('cyl12', V(-.15, T + .15, .1), V(.1, .02, .1), C('#c8352e'));
    b.shape('ico2', V(-.15, T + .17, .1), V(.08, .08, .08), C('#3a8f6a'));
    b.shape('cyl12', V(-.15, T + .25, .1), V(.012, .04, .012), C('#e2ae3a'));
    bar(b, V(-.15, T + .015, .22), V(-.15, T + .015, .5), .05, '#a0703f', .012);
    // la esfera gigante de colores y la basílica
    b.shape('ico2', V(.5, T + .14, -.25), V(.15, .15, .15), C('#c8352e'));
    b.shape('cyl12', V(.5, T + .28, -.25), V(.03, .03, .03), C('#e2ae3a'));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; b.shape('box', V(.5 + Math.cos(a) * .15, T + .14, -.25 + Math.sin(a) * .15), V(.02, .02, .02), C('#f2c230')); }
    templo(b, .4, -.62, .7, 0, { col: '#f2e6cc', domeCol: '#2f6fb5' });
    sembrar(b, r, 6, 'pino', (x, z) => Math.hypot(x + .15, z - .1) > .5 && Math.hypot(x - .5, z + .25) > .2 && z > -.5);
    tourists(b, r, 6, () => { const a = r() * Math.PI * 2; return [-.15 + Math.cos(a) * .52, .1 + Math.sin(a) * .42]; });
    g.add(mesh(b)); return g;
  }

  return {
    talavera, manzanas, cafetalNiebla, amaranto, salinas, chalupas,
    cholula, catedral, capillaRosario, popocatepetl, africam, cuetzalan, estrella, fuerteLoreto,
    tonantzintla, acatepec, quetzalapan, relojFloral, piedrasEncimadas, callejonSapos, chignahuapan,
  };
});
