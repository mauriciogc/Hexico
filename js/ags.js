// Aguascalientes: medianos y pro. Se registra como «ags».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, house, cow, headframe, mineMouth } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const CANTERA = '#e8c8a8', CANTERA2 = '#d0a888', ROSA = '#e0a898';
const FERIA = ['#e8433a', '#f2c230', '#2fa3d9', '#e84a8a', '#3a9a6a', '#9b59b6'];

registrar('ags', ctx => {
  const { tile, mesh, T } = ctx;
  const { franja, parkTree, jacaranda, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, laguna, estatua, lancha, sembrar, barranca } = estadoKit(T);
  // plaza de toros: gradas en anillos que bajan hacia el centro, la barrera roja, el ruedo y la fachada con arcos; jardin = ruedo de pasto
  function ruedo(b, r, x, z, R, { h = .16, fach = '#efe4cc', arco = '#5a4030', jardin = false, gente = .6 } = {}) {
    const n = 5, rin = R * .55, S = 18, yb = T + h * .3;
    // anillo de bloques entre ra y rb, con la tapa en y1
    const anillo = (ra, rb, y1, col) => { const rm = (ra + rb) / 2, w = 2 * Math.PI * rm / S * 1.06; for (let k = 0; k < S; k++) { const a = (k + .5) / S * 6.28; b.shape('box', V(x + Math.cos(a) * rm, T, z + Math.sin(a) * rm), V(w, y1 - T, rb - ra), C(col), { rot: E(0, -a + Math.PI / 2, 0) }); } };
    // la fachada: muro de afuera con sus arcos y la cornisa
    anillo(R - .03, R, T + h, fach);
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.28; b.shape('box', V(x + Math.cos(a) * (R + .002), T + .01, z + Math.sin(a) * (R + .002)), V(R * .2, h * .45, .004), C(arco), { rot: E(0, -a + Math.PI / 2, 0) }); b.shape('box', V(x + Math.cos(a) * (R + .002), T + h * .62, z + Math.sin(a) * (R + .002)), V(R * .1, h * .18, .004), C(arco), { rot: E(0, -a + Math.PI / 2, 0) }); }
    // las gradas: cada anillo más bajo hacia adentro, con la gente sentada
    for (let k = 0; k < n; k++) {
      const ra = R - .03 - (k + 1) * (R - .03 - rin) / n, rb = R - .03 - k * (R - .03 - rin) / n, yy = T + h - .01 - k * (h * .65) / n;
      anillo(ra, rb, yy, k % 2 ? '#d8d0c0' : '#c8c0ae');
      if (gente) for (let i = 0; i < 16; i++) { if (r() > gente) continue; const a = r() * 6.28, d = (ra + rb) / 2; b.shape('box', V(x + Math.cos(a) * d, yy, z + Math.sin(a) * d), V(.014, .02, .014), C(PEOPLE[Math.floor(r() * 8)])); }
    }
    // la barrera roja y el ruedo
    anillo(rin - .012, rin, yb + .03, '#c8352e');
    b.shape('cyl12', V(x, yb - .01, z), V(rin - .006, .012, rin - .006), C(jardin ? '#6faa4a' : '#e0b878'));
    b.shape('cyl12', V(x, T, z), V(rin, yb - .01 - T, rin), C('#b8a888'));
    return yb + .002;
  }
  const WY = T * .35;
  // la Catrina: esqueleto elegante con sombrero de plumas
  const catrina = (b, x, z, sc, col = '#3a3a5a') => { b.shape('cone8', V(x, T, z), V(.05 * sc, .16 * sc, .05 * sc), C(col)); b.shape('box', V(x, T + .1 * sc, z), V(.045 * sc, .07 * sc, .03 * sc), C(col)); b.shape('oct1', V(x, T + .19 * sc, z), V(.025 * sc, .03 * sc, .025 * sc), C('#fbf8f0')); for (const s of [-1, 1]) b.shape('box', V(x + s * .01 * sc, T + .195 * sc, z + .023 * sc), V(.01 * sc, .01 * sc, .004 * sc), C('#2a2a2a')); b.shape('cyl12', V(x, T + .22 * sc, z), V(.07 * sc, .008 * sc, .07 * sc), C('#2a2a2a')); for (let k = 0; k < 4; k++) b.shape('oct1', V(x + (k - 1.5) * .025 * sc, T + .235 * sc, z), V(.015 * sc, .015 * sc, .015 * sc), C(FERIA[k + 1])); b.shape('cone4', V(x + .04 * sc, T + .25 * sc, z), V(.008 * sc, .06 * sc, .008 * sc), C('#fbf6ec'), { rot: E(0, 0, -.5), sway: .5 }); };

  // ================= MEDIANOS =================

  // huerta de guayaba (Calvillo): los guayabos con fruta amarilla, las cajas y el puesto de ates
  function guayabas(seed = 1901) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#9aaa5a', side: '#7a8a44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.62; z <= .3; z += .23) for (let x = -.75; x <= .75; x += .23) { const xx = x + (Math.round(z * 4) % 2 ? .11 : 0); if (!inHex(xx, z, .84)) continue; b.shape('trunk', V(xx, T, z), V(.014, .06, .014), C('#8a6a4a')); b.shape('oct1', V(xx, T + .1, z), V(.08, .06, .08), C('#5f8a3a'), { sway: .3 }); for (let k = 0; k < 3; k++) { const a = r() * 6.28; b.shape('box', V(xx + Math.cos(a) * .07, T + .07 + r() * .05, z + Math.sin(a) * .07), V(.018, .02, .018), C('#e8d040')); } }
    b.shape('box', V(.3, T, .5), V(.26, .06, .12), C('#a0703f')); for (let k = 0; k < 6; k++) b.shape('box', V(.2 + (k % 3) * .07, T + .06, .47 + Math.floor(k / 3) * .05), V(.05, .02, .03), C(['#c8453a', '#e8a040'][k % 2]));
    b.shape('cyl6', V(.3, T, .5), V(.004, .16, .004), C('#5a4632')); b.shape('cone8', V(.3, T + .15, .5), V(.14, .04, .14), C('#e84a8a'));
    people(b, 3, r, i => [[-.2, .0, true], [.3, .62], [.45, .3]][i]);
    g.add(mesh(b)); return g;
  }

  // deshilado: las bordadoras en el patio con sus bastidores y los manteles calados colgados
  function deshilado(seed = 1902) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, 0, T, -.45, .6, .18, .13, CANTERA, { rot: 0, wins: 3, roof: '#a8432e' });
    for (let i = 0; i < 4; i++) { const x = -.4 + i * .27; b.shape('box', V(x, T, -.15), V(.16, .06, .1), C('#8a6a4a')); b.shape('box', V(x, T + .06, -.15), V(.14, .004, .09), C('#fbfbf8')); for (let k = 0; k < 6; k++) b.shape('box', V(x - .05 + (k % 3) * .05, T + .063, -.17 + Math.floor(k / 3) * .04), V(.02, .002, .02), C('#e8e2d6')); person(b, x, T, -.05, PEOPLE[i]); }
    for (const x of [-.55, .55]) b.shape('box', V(x, T, .4), V(.012, .24, .012), C('#8a6a4a'));
    b.shape('box', V(0, T + .23, .4), V(1.1, .004, .004), C('#d9c8a8'));
    for (let i = 0; i < 5; i++) { const x = -.4 + i * .2; b.shape('box', V(x, T + .07, .4), V(.16, .16, .004), C('#fbfbf8'), { sway: .3 }); for (let k = 0; k < 9; k++) b.shape('box', V(x - .05 + (k % 3) * .05, T + .1 + Math.floor(k / 3) * .045, .403), V(.02, .02, .002), C('#d8d2c4'), { sway: .3 }); }
    g.add(mesh(b)); return g;
  }

  // baños termales: las albercas de agua caliente con vapor, los vestidores y los arquitos
  function termales(seed = 1903) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (const [x, z, w, d] of [[-.25, .0, .4, .3], [.3, .1, .3, .22]]) { b.shape('box', V(x, T - .004, z), V(w + .04, .026, d + .04), C('#e6dcc6')); b.shape('box', V(x, T - .002, z), V(w, .026, d), C('#7fd0d8')); for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (r() - .5) * w, T + .06 + k * .02, z + (r() - .5) * d), V(.04, .02, .03), C('#f4f8f8'), { sway: .6 }); for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (r() - .5) * w * .8, T + .025, z + (r() - .5) * d * .8), V(.012, .012, .012), C('#c68a5a')); }
    arcos(b, -.5, .5, -.45, 6, .14, CANTERA, { depth: .06 });
    b.shape('box', V(0, T, -.55), V(1, .14, .12), C(CANTERA2));
    sembrar(b, r, 4, 'arbol', (x, z) => z > .4);
    g.add(mesh(b)); return g;
  }

  // talleres del ferrocarril: la locomotora en reparación, las vías y la nave de ladrillo con su reloj
  function ferrocarril(seed = 1904) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#a89a80', side: '#88786a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(0, T, -.4), V(.8, .22, .22), C('#b8643a')); b.gable(0, T + .22, -.4, .82, .24, .08, C('#6a6a72'), 0);
    for (let k = 0; k < 3; k++) b.shape('box', V(-.25 + k * .25, T, -.288), V(.16, .18, .006), C('#3a3a3a'));
    b.shape('cyl12', V(0, T + .26, -.288), V(.035, .006, .035), C('#fbf6ec'), { rot: E(Math.PI / 2, 0, 0) });
    for (const z of [0, .25]) for (const s of [-1, 1]) b.shape('box', V(0, T + .004, z + s * .025), V(1.6, .006, .006), C('#6a6a6a'));
    // la locomotora de vapor
    const lx = -.15, lz = 0;
    b.shape('box', V(lx, T + .02, lz), V(.3, .03, .08), C('#2a2a2a'));
    b.shape('cyl12', V(lx + .03, T + .08, lz), V(.04, .2, .04), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) });
    b.shape('box', V(lx - .1, T + .05, lz), V(.08, .1, .09), C('#2a2a2a')); b.shape('box', V(lx - .1, T + .15, lz), V(.09, .01, .1), C('#c8352e'));
    b.shape('cyl12', V(lx + .1, T + .12, lz), V(.018, .06, .018), C('#2a2a2a'));
    for (let k = 0; k < 3; k++) for (const s of [-1, 1]) b.shape('cyl12', V(lx - .05 + k * .07, T + .03, lz + s * .045), V(.025, .006, .025), C('#c8352e'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(.3, T + .03, .25), V(.24, .08, .08), C('#3a5a3a'));
    people(b, 3, r, i => [[.05, .1], [-.35, .12, true], [.4, -.1]][i]);
    g.add(mesh(b)); return g;
  }

  // gorditas de nata: el puesto con el comal, las gorditas apiladas y la gente con su cafecito
  function gorditas(seed = 1905) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    templo(b, 0, -.55, .65, 0, { col: CANTERA, towers: 1, domeCol: '#c8553d' });
    for (const [x, z] of [[-.3, -.05], [.3, -.05], [0, .3]]) { b.shape('box', V(x, T, z), V(.2, .06, .12), C('#a0703f')); b.shape('cyl12', V(x - .04, T + .06, z), V(.04, .006, .04), C('#3a3a3a')); for (let k = 0; k < 5; k++) b.shape('cyl12', V(x + .05, T + .06 + k * .008, z), V(.025, .008, .025), C('#e8c890')); smoke(b, x - .04, T + .08, z, r, 2); b.shape('cyl6', V(x, T, z), V(.004, .18, .004), C('#5a4632')); b.shape('cone8', V(x, T + .17, z), V(.14, .04, .14), C(FERIA[Math.floor(r() * 6)])); }
    tourists(b, r, 8, () => [(r() - .5) * .9, .05 + r() * .45]);
    g.add(mesh(b)); return g;
  }

  // viñedo de Aguascalientes: las hileras de vid, la cava y la vendimia con sus cajas de uva
  function vinedo(seed = 1906) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#b8a070', side: '#94805a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.7; z <= .3; z += .12) { const hw = halfW(z, .9) - .05; for (let x = -hw; x <= hw; x += .16) { b.shape('box', V(x, T, z), V(.01, .08, .01), C('#8a6a4a')); b.shape('box', V(x, T + .05, z), V(.13, .05, .03), C(['#5f8f3a', '#6f9f44'][Math.floor(r() * 2)]), { sway: .3 }); if (r() < .45) b.shape('box', V(x + .03, T + .04, z + .02), V(.015, .02, .01), C('#4a2a4a')); } }
    b.shape('box', V(.1, T, .55), V(.5, .14, .2), C(CANTERA)); b.gable(.1, T + .14, .55, .52, .22, .07, C('#a8432e'), 0);
    for (let k = 0; k < 6; k++) b.shape('box', V(-.35 + (k % 3) * .07, T + Math.floor(k / 3) * .04, .45), V(.06, .04, .05), C('#a0703f'));
    people(b, 3, r, i => [[-.2, -.05, true], [.25, .2, true], [.4, .4]][i]);
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // Feria de San Marcos: los juegos mecánicos, la rueda, los puestos y las luces de la feria nacional
  function feria() {
    const g = tile(Array(6).fill('grass'), 1911, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1911);
    for (let i = 0; i < 8; i++) { const x = -.6 + i * .17, z = .5; if (!inHex(x, z, .86)) continue; b.shape('box', V(x, T, z), V(.13, .05, .09), C('#fbf6ec')); b.shape('box', V(x, T + .14, z), V(.15, .008, .12), C(FERIA[i % 6]), { rot: E(.12, 0, 0) }); }
    for (let k = 0; k < 14; k++) b.shape('oct1', V(-.6 + k * .09, T + .22, .38 + Math.sin(k) * .02), V(.008, .008, .008), C('#fff1b8'));
    // el carrusel
    b.shape('cyl12', V(.35, T, -.1), V(.15, .03, .15), C('#e8433a')); b.shape('cyl6', V(.35, T, -.1), V(.015, .2, .015), C('#f2c230')); b.shape('cone8', V(.35, T + .2, -.1), V(.17, .07, .17), C('#2fa3d9'));
    g.add(mesh(b));
    const R = .3, HY = T + .38, wb = new Builder(), N = 10;
    for (let i = 0; i < N; i++) { const a0 = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2; bar(wb, V(Math.cos(a0) * R, Math.sin(a0) * R, 0), V(Math.cos(a1) * R, Math.sin(a1) * R, 0), .012, '#fbf6ec'); bar(wb, V(0, 0, 0), V(Math.cos(a0) * R, Math.sin(a0) * R, 0), .006, '#d8dce2'); wb.shape('box', V(Math.cos(a0) * R, Math.sin(a0) * R - .04, 0), V(.04, .04, .04), C(FERIA[i % 6])); }
    const sb = new Builder(); for (const s of [-1, 1]) bar(sb, V(-.3 + s * .15, T, -.2), V(-.3, HY, -.2), .02, '#c8ccd0');
    g.add(mesh(sb));
    const wheel = mesh(wb); wheel.position.set(-.3, HY, -.2); g.add(wheel);
    const pb = new Builder(); for (let i = 0; i < 10; i++) { const x = (r() - .5) * 1.1, z = .1 + r() * .3; person(pb, x, T, z, PEOPLE[i % 8]); } g.add(mesh(pb));
    g.userData.update = t => { wheel.rotation.z = t * .3; };
    return g;
  }

  // la Catrina monumental: la catrina gigante de Posada a la entrada de la ciudad, con su jardín
  function catrinaMonumental() {
    const g = tile(Array(6).fill('grass'), 1912, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1912);
    b.shape('cyl12', V(0, T, 0), V(.22, .05, .22), C('#d8ccb2'));
    catrina(b, 0, 0, 3.6, '#5a3a6a');
    for (const [x, z] of [[-.45, .3], [-.25, .45], [.25, .45], [.45, .3]]) catrina(b, x, z, .7, FERIA[Math.floor(r() * 6)]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; b.shape('oct1', V(Math.cos(a) * .3, T + .02, Math.sin(a) * .3), V(.06, .025, .06), C(['#f28a1a', '#e8433a'][i % 2])); }
    sembrar(b, r, 4, 'jacaranda', (x, z) => z < -.4);
    tourists(b, r, 6, () => [(r() - .5) * .8, .2 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Templo de San Antonio: las torres de muchos estilos y colores, con su cúpula y la fachada rosa
  function sanAntonio() {
    const g = tile(Array(6).fill('grass'), 1913, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1913);
    templo(b, 0, -.15, 1.4, 0, { col: '#e8b090', trim: '#c88070', towers: 0, domeCol: '#e8c860' });
    for (const s of [-1, 1]) { const x = s * .17; b.shape('cyl12', V(x, T, -.15), V(.05, .35, .05), C('#e8b090')); b.shape('cyl12', V(x, T + .35, -.15), V(.055, .03, .055), C('#c88070')); b.shape('ico2', V(x, T + .38, -.15), V(.05, .07, .05), C('#3a8fb5')); b.shape('cone8', V(x, T + .45, -.15), V(.015, .06, .015), C('#e8c860')); for (let k = 0; k < 4; k++) b.shape('box', V(x, T + .08 + k * .07, -.1), V(.025, .04, .004), C('#5a3a2a')); }
    b.shape('cyl12', V(0, T + .3, -.4), V(.08, .05, .08), C('#e8b090')); b.shape('ico2', V(0, T + .35, -.4), V(.08, .1, .08), C('#e8c860'));
    b.shape('box', V(0, T - .002, .35), V(.9, .012, .4), C('#ddd2bc'));
    tourists(b, r, 8, () => [(r() - .5) * .8, .2 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Catedral de Aguascalientes: la catedral de cantera rosa frente a la Plaza de la Patria y su exedra
  function catedral() {
    const g = tile(Array(6).fill('grass'), 1914, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1914);
    templo(b, 0, -.3, 1.55, 0, { col: ROSA, trim: '#c88070', domeCol: '#e8c860', roof: '#b8735a' });
    b.shape('box', V(0, T - .002, .3), V(1, .012, .45), C('#ddd2bc'));
    b.shape('cyl12', V(0, T, .35), V(.04, .45, .04), C('#efe8da')); b.shape('cyl12', V(0, T + .45, .35), V(.05, .02, .05), C('#d8ccb2')); b.shape('ico1', V(0, T + .5, .35), V(.025, .04, .025), C('#8a6a3a'));
    for (let i = 0; i < 6; i++) { const a = Math.PI * (1.15 + i / 5 * .7); b.shape('cyl12', V(Math.cos(a) * .3, T, .35 + Math.sin(a) * .3), V(.016, .1, .016), C('#efe8da')); }
    tourists(b, r, 8, () => [(r() - .5) * .9, .2 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Palacio de Gobierno: el edificio de tezontle rojo con marcos de cantera rosa, el patio de dos pisos de arcos con su escalera y los murales, y la Plaza de la Patria con la Exedra
  function palacio(seed = 1906) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const TZ = '#a8402e', TZ2 = '#983828', CR = '#e8b0a0';
    const px = 0, pz = -.25, W = .62, D = .5, H = .2, ala = .14;
    // las cuatro alas alrededor del patio: muros de tezontle, cornisa de cantera
    for (const [x, z, w, d] of [[px, pz - D / 2 + ala / 2, W, ala], [px, pz + D / 2 - ala / 2, W, ala], [px - W / 2 + ala / 2, pz, ala, D - 2 * ala], [px + W / 2 - ala / 2, pz, ala, D - 2 * ala]]) {
      b.shape('box', V(x, T, z), V(w, H, d), C(TZ)); b.shape('box', V(x, T + H, z), V(w + .01, .015, d + .01), C(CR)); b.shape('box', V(x, T + H * .5, z), V(w + .006, .008, d + .006), C(CR));
    }
    // la fachada de enfrente: ventanas con marco de cantera, balcones y la portada central
    const fz = pz + D / 2 + .002;
    for (let k = 0; k < 7; k++) { const x = px - .26 + k * .087; if (k === 3) continue; for (const y of [T + .03, T + .12]) { b.shape('box', V(x, y - .005, fz), V(.045, .06, .004), C(CR)); b.shape('box', V(x, y, fz + .002), V(.03, .048, .004), C('#3a3a3a')); } b.shape('box', V(x, T + .115, fz + .012), V(.05, .004, .02), C('#3a3a3a')); }
    b.shape('box', V(px, T, fz), V(.1, .19, .006), C(CR)); b.shape('box', V(px, T, fz + .004), V(.05, .09, .004), C('#3a2a22')); b.shape('box', V(px, T + .12, fz + .004), V(.03, .05, .004), C('#3a3a3a'));
    b.shape('box', V(px, T + H + .015, fz - .02), V(.12, .05, .03), C(CR)); b.shape('cyl12', V(px, T + H + .045, fz - .004), V(.015, .004, .015), C('#fbf6ec'), { rot: E(Math.PI / 2, 0, 0) });
    // el patio: piso de cantera, dos pisos de arquería alrededor y la escalera; los murales de colores en el fondo de los portales
    const iw = W - 2 * ala, id = D - 2 * ala;
    b.shape('box', V(px, T - .002, pz), V(iw, .012, id), C('#e8d8c0'));
    for (const [side, len, nx, nz, rot] of [[-1, iw, 0, 1, 0], [1, iw, 0, 1, 0], [-1, id, 1, 0, Math.PI / 2], [1, id, 1, 0, Math.PI / 2]]) {
      const n = Math.round(len / .055);
      for (let k = 0; k <= n; k++) { const t = -len / 2 + k * len / n; const x = px + (nz ? t : side * (iw / 2 - .005)), z = pz + (nz ? side * (id / 2 - .005) : t); for (const y of [T, T + H * .5]) b.shape('box', V(x, y, z), V(.012, H * .36, .012), C(CR)); }
      for (const y of [T + H * .36, T + H * .86]) b.shape('box', V(px + (nz ? 0 : side * (iw / 2 - .005)), y, pz + (nz ? side * (id / 2 - .005) : 0)), V(nz ? len : .016, H * .14, nz ? .016 : len), C(CR));
      for (let k = 0; k < 4; k++) { const t = -len / 2 + (k + .5) * len / 4; b.shape('box', V(px + (nz ? t : side * (iw / 2 + .012)), T + .03, pz + (nz ? side * (id / 2 + .012) : t)), V(nz ? len / 4 - .01 : .004, .05, nz ? .004 : len / 4 - .01), C(['#2f6fb5', '#f2c230', '#3a9a6a', '#e8743a', '#c8352e'][(k + (side > 0 ? 2 : 0)) % 5])); }
    }
    for (let i = 0; i < 5; i++) b.shape('box', V(px, T + i * .02, pz - .05 + i * .02), V(.08, .02, .02), C('#d8c8b0'));
    // la Plaza de la Patria: piso, la Exedra (media luna de columnas) y la columna con el águila
    b.shape('box', V(0, T - .003, .35), V(1.1, .012, .4), C('#e6dcc6'));
    for (let k = 0; k <= 8; k++) { const a = Math.PI * (k / 8), x = .25 + Math.cos(a) * .18, z = .5 - Math.sin(a) * .12; b.shape('cyl6', V(x, T, z), V(.012, .12, .012), C(CR)); }
    for (let k = 0; k < 8; k++) { const a0 = Math.PI * (k / 8), a1 = Math.PI * ((k + 1) / 8); bar(b, V(.25 + Math.cos(a0) * .18, T + .125, .5 - Math.sin(a0) * .12), V(.25 + Math.cos(a1) * .18, T + .125, .5 - Math.sin(a1) * .12), .02, CR, .02); }
    b.shape('box', V(-.25, T, .42), V(.06, .04, .06), C('#d8ccb2')); b.shape('cyl12', V(-.25, T + .04, .42), V(.015, .32, .015), C(CR)); b.shape('box', V(-.25, T + .36, .42), V(.04, .03, .02), C('#5a4a3a'), { rot: E(0, 0, .3) });
    for (const [x, z] of [[-.55, .3], [.55, .25], [-.5, .55]]) if (inHex(x, z, .86)) parkTree(b, x, z, .8, r);
    tourists(b, r, 8, () => [(r() - .5) * 1, .2 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Jardín de San Marcos: el jardín cercado por su balaustrada de cantera, con el templo y las fuentes
  function jardinSanMarcos() {
    const g = tile(Array(6).fill('grass'), 1916, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1916);
    b.shape('box', V(0, T - .002, .05), V(.9, .012, .7), C('#8fbf6a'));
    for (const [x0, z0, x1, z1] of [[-.45, -.3, .45, -.3], [-.45, .4, .45, .4], [-.45, -.3, -.45, .4], [.45, -.3, .45, .4]]) { const L = Math.hypot(x1 - x0, z1 - z0), rot = Math.atan2(x1 - x0, z1 - z0); b.shape('box', V((x0 + x1) / 2, T, (z0 + z1) / 2), V(.025, .05, L), C(CANTERA), { rot: E(0, rot, 0) }); for (let t = .03; t < L; t += .05) b.shape('cyl6', V(x0 + (x1 - x0) * t / L, T + .05, z0 + (z1 - z0) * t / L), V(.008, .025, .008), C(CANTERA2)); }
    templo(b, 0, -.55, .7, 0, { col: CANTERA, towers: 1, domeCol: '#e8b860' });
    b.shape('cyl12', V(0, T, .05), V(.1, .04, .1), C('#d8ccb2')); b.shape('cyl12', V(0, T + .004, .05), V(.08, .04, .08), C('#7fc8d8'));
    for (let i = 0; i < 8; i++) { const x = -.35 + (i % 4) * .23, z = -.15 + Math.floor(i / 4) * .4; parkTree(b, x, z, 1, r); }
    tourists(b, r, 6, () => [(r() - .5) * .6, .05 + (r() - .5) * .4]);
    g.add(mesh(b)); return g;
  }

  // el Cristo Roto: la escultura del Cristo partido que sale del agua de la presa, con la isla y las lanchas
  function cristoRoto() {
    const g = tile(['water', 'water', 'water', 'water', 'grass', 'grass'], 1917, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1917);
    b.shape('cyl12', V(0, WY - .02, .1), V(.2, .06, .18), C('#a89a80'));
    const W = '#e8e2d6';
    b.shape('box', V(0, WY + .04, .1), V(.12, .28, .08), C(W));
    b.shape('box', V(-.04, WY + .32, .1), V(.05, .1, .07), C(W), { rot: E(0, 0, .2) });
    b.shape('oct1', V(.03, WY + .38, .1), V(.04, .045, .04), C(W));
    b.shape('box', V(.1, WY + .26, .1), V(.12, .04, .04), C(W), { rot: E(0, 0, -.4) });
    b.shape('box', V(-.15, WY + .02, .2), V(.1, .05, .06), C(W), { rot: E(.3, .4, .2) });
    for (let i = 0; i < 8; i++) b.shape('box', V(-.25 + i * .02, T + i * .01, -.5 + i * .04), V(.06, .01, .04), C('#c8bca0'));
    for (const [x, z, c] of [[.35, .35, '#fbf6ec'], [-.35, .4, '#e8433a']]) lancha(b, x, WY + .006, z, .5, c);
    sembrar(b, r, 6, 'maguey', (x, z) => z < -.5);
    g.add(mesh(b)); return g;
  }

  // Real de Asientos: el pueblo minero de piedra, la parroquia, el túnel del tranvía y los nopales
  function realAsientos() {
    const g = tile(Array(6).fill('grass'), 1918, { grass: { top: '#b8a888', side: '#98886a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1918);
    templo(b, -.2, -.3, 1, 0, { col: '#c8b898', trim: '#b8a888', towers: 1, domeCol: '#c8b898' });
    headframe(b, .45, T, -.3, 1.4, 0);
    mineMouth(b, .4, T, .2, 1.2, Math.PI);
    for (let i = 0; i < 6; i++) { const x = -.6 + i * .2, z = .4; if (inHex(x, z, .86)) { b.shape('box', V(x, T, z), V(.16, .1, .12), C(['#c8b898', '#b8a888', '#d8c8a8'][i % 3])); b.shape('box', V(x, T + .1, z), V(.17, .012, .13), C('#a89878')); } }
    sembrar(b, r, 8, 'maguey', (x, z) => Math.abs(x) > .55 || z > .55);
    tourists(b, r, 4, () => [(r() - .5) * .6, .1 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Sierra Fría: el bosque de encinos y pinos, los venados y la cabaña del guardabosques
  function sierraFria() {
    const g = tile(Array(6).fill('forest'), 1919, { forest: { top: '#8a9a5a', side: '#6e7e44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1919);
    for (let i = 0; i < 20; i++) { const x = (r() - .5) * 1.8, z = (r() - .5) * 1.6; if (!inHex(x, z, .88) || Math.hypot(x, z) < .3) continue; if (i % 2) fir(b, x, T, z, .8 + r() * .3, r); else { b.shape('trunk', V(x, T, z), V(.018, .08, .018), C('#5a4430')); b.shape('oct1', V(x, T + .12, z), V(.1, .07, .1), C('#5a7a3a')); } }
    for (let i = 0; i < 3; i++) { const x = -.15 + i * .12, z = .05 + (i % 2) * .08, rot = r() * 6; b.shape('box', V(x, T + .035, z), V(.025, .03, .06), C('#a87a4a'), { rot: E(0, rot, 0) }); for (let k = 0; k < 4; k++) b.shape('box', V(x + (k % 2 ? .01 : -.01), T, z + (k > 1 ? .02 : -.02)), V(.006, .035, .006), C('#8a5a3a')); b.shape('box', V(x + Math.sin(rot) * .035, T + .06, z + Math.cos(rot) * .035), V(.014, .03, .02), C('#a87a4a'), { rot: E(-.4, rot, 0) }); }
    b.shape('box', V(.1, T, -.2), V(.16, .09, .12), C('#9a6e4a')); b.gable(.1, T + .09, -.2, .18, .14, .07, C('#5a3a2a'), 0);
    g.add(mesh(b)); return g;
  }

  // Boca del Túnel: la cañada con los puentes colgantes, las tirolesas y el túnel en la roca
  function bocaTunel() {
    const g = tile(['grass', 'water', 'grass', 'grass', 'water', 'grass'], 1920, { grass: { top: '#9a9a6a', side: '#7a7a4e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1920);
    barranca(b, -1, .25, .3, ['#a89a80', '#988a70']); barranca(b, 1, .25, .3, ['#a89a80', '#988a70']);
    for (const z of [-.3, .25]) for (let i = 0; i <= 8; i++) { const t = i / 8, x = -.25 + t * .5; b.shape('box', V(x, T + .28 - Math.sin(t * Math.PI) * .05, z), V(.05, .006, .06), C('#a0703f')); }
    bar(b, V(-.6, T + .4, .0), V(.6, T + .32, -.1), .004, '#3a3a3a');
    b.shape('box', V(.4, T + .1, .5), V(.1, .1, .04), C('#2a2420'));
    person(b, .1, T + .27, -.05, '#f2c230');
    g.add(mesh(b)); return g;
  }

  // el complejo ferrocarrilero: la estación antigua con su reloj, los andenes y la locomotora expuesta
  function estacion() {
    const g = tile(Array(6).fill('grass'), 1921, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1921);
    b.shape('box', V(0, T, -.4), V(.7, .2, .2), C('#e8d8b8')); b.gable(0, T + .2, -.4, .72, .22, .07, C('#a8432e'), 0);
    b.shape('box', V(0, T, -.3), V(.14, .3, .04), C('#e8d8b8')); b.shape('cyl12', V(0, T + .25, -.278), V(.035, .006, .035), C('#fbf6ec'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(0, T + .002, -.18), V(.8, .03, .1), C('#c8bca6'));
    for (const s of [-1, 1]) b.shape('box', V(0, T + .004, .02 + s * .025), V(1.6, .006, .006), C('#6a6a6a'));
    b.shape('box', V(-.2, T + .02, .02), V(.3, .03, .08), C('#2a2a2a')); b.shape('cyl12', V(-.17, T + .08, .02), V(.04, .2, .04), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); b.shape('box', V(-.3, T + .05, .02), V(.08, .1, .09), C('#2a2a2a')); b.shape('cyl12', V(-.1, T + .12, .02), V(.018, .06, .018), C('#2a2a2a'));
    sembrar(b, r, 6, 'jacaranda', (x, z) => z > .3);
    tourists(b, r, 6, () => [(r() - .5) * .8, -.18]);
    g.add(mesh(b)); return g;
  }

  // Plaza de Toros Monumental: el ruedo grande lleno de gente en la feria de San Marcos, la fachada de arcos, el arco de entrada con su toro y los puestos afuera
  function plazaToros(seed = 1913) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const yr = ruedo(b, r, -.02, -.08, .46, { h: .2, fach: '#f2e6cc', arco: '#8a3a2e', gente: .75 });
    // en el ruedo: el torero con su capote y el toro
    b.shape('cone6', V(.02, yr, -.06), V(.02, .045, .02), C('#e8c84a')); b.shape('oct1', V(.02, yr + .052, -.06), V(.01, .01, .01), C('#c9926a')); b.shape('box', V(.045, yr + .025, -.06), V(.04, .035, .004), C('#e8346a'), { rot: E(0, .3, 0) });
    b.shape('box', V(-.08, yr + .02, -.1), V(.03, .03, .06), C('#2a2422'), { rot: E(0, .8, 0) }); for (const [f, sd] of [[-.02, -.01], [-.02, .01], [.02, -.01], [.02, .01]]) b.shape('box', V(-.08 + sd, yr, -.1 + f), V(.006, .02, .006), C('#2a2422'));
    b.shape('box', V(-.055, yr + .03, -.08), V(.02, .02, .025), C('#2a2422'), { rot: E(0, .8, 0) }); for (const s of [-1, 1]) b.shape('cone4', V(-.05 + s * .012, yr + .045, -.075), V(.003, .015, .003), C('#f6efe0'), { rot: E(0, 0, s * .8) });
    // el arco de entrada con su remate y las banderas, al frente
    const ax = .42, az = .42;
    for (const s of [-1, 1]) b.shape('box', V(ax + s * .07, T, az), V(.04, .2, .05), C('#e8dcc4'));
    b.shape('box', V(ax, T + .2, az), V(.2, .05, .05), C('#e8dcc4')); b.shape('box', V(ax, T + .25, az), V(.08, .04, .04), C('#c8352e'));
    for (let k = 0; k <= 4; k++) { const a = k / 4 * Math.PI; b.shape('box', V(ax + Math.cos(a) * .05, T + .15 + Math.sin(a) * .04, az + .026), V(.018, .018, .004), C('#d8c4a0')); }
    for (const s of [-1, 1]) { b.shape('cyl6', V(ax + s * .07, T + .2, az), V(.004, .12, .004), C('#5a5a5a')); b.shape('box', V(ax + s * .07 + .025, T + .29, az), V(.05, .03, .002), C(FERIA[s > 0 ? 0 : 2]), { sway: .8 }); }
    // los puestos de la feria afuera, con sus toldos de colores, y la gente
    for (let i = 0; i < 5; i++) { const x = -.6 + i * .2, z = .55; if (!inHex(x, z, .86)) continue; b.shape('box', V(x, T, z), V(.13, .06, .08), C('#e8e2d4')); b.shape('box', V(x, T + .1, z), V(.15, .008, .11), C(FERIA[i % FERIA.length])); for (const s of [-1, 1]) b.shape('box', V(x + s * .065, T, z + .05), V(.006, .1, .006), C('#5a5a5a')); }
    tourists(b, r, 8, () => [(r() - .5) * 1.1, .42 + (r() - .5) * .08]);
    g.add(mesh(b)); return g;
  }

  // Calvillo: la parroquia de San José con su cúpula enorme y el pueblo guayabero
  function calvillo() {
    const g = tile(Array(6).fill('grass'), 1923, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1923);
    templo(b, 0, -.2, 1.3, 0, { col: '#f2e6cc', trim: '#d8c8a6', towers: 1, dome: false });
    b.shape('cyl12', V(0, T + .24, -.5), V(.16, .1, .16), C('#f2e6cc')); b.shape('ico2', V(0, T + .34, -.5), V(.17, .2, .17), C('#e8c860')); b.shape('cyl12', V(0, T + .52, -.5), V(.03, .06, .03), C('#f2e6cc'));
    casitas(b, r, -.75, .5, .75, .5, { side: -1 });
    for (let i = 0; i < 4; i++) b.shape('oct1', V(-.5 + i * .33, T + .08, .2), V(.07, .05, .07), C('#5f8a3a'));
    tourists(b, r, 6, () => [(r() - .5) * .6, .1 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Los Arquitos: los baños antiguos con su fachada de arcos, convertidos en centro cultural, y el arroyo
  function arquitos() {
    const g = tile(Array(6).fill('grass'), 1924, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1924);
    arcos(b, -.45, .45, -.2, 7, .2, CANTERA, { depth: .08 });
    b.shape('box', V(0, T, -.35), V(.9, .24, .2), C(CANTERA2));
    b.shape('box', V(0, T + .24, -.28), V(.94, .03, .36), C(CANTERA));
    b.shape('box', V(0, T - .002, .3), V(1.4, .012, .14), C('#7fc8d8'), { rot: E(0, .1, 0) });
    sembrar(b, r, 8, 'arbol', (x, z) => z > .05 && Math.abs(z - .3) > .1);
    tourists(b, r, 6, () => [(r() - .5) * .8, -.05 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Templo del Encino: el templo con su Cristo negro, el jardín y el barrio de casas de colores
  function encino() {
    const g = tile(Array(6).fill('grass'), 1925, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1925);
    templo(b, 0, -.3, 1.3, 0, { col: '#e8c8a8', trim: '#b8846a', towers: 1, domeCol: '#c8553d' });
    b.shape('box', V(0, T - .002, .25), V(.8, .012, .4), C('#8fbf6a'));
    for (let i = 0; i < 6; i++) parkTree(b, -.35 + (i % 3) * .35, .15 + Math.floor(i / 3) * .2, .9, r);
    casitas(b, r, -.75, .6, .75, .6, { side: -1 });
    tourists(b, r, 6, () => [(r() - .5) * .6, .0 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  return {
    guayabas, deshilado, termales, ferrocarril, gorditas, vinedo,
    feria, catrinaMonumental, sanAntonio, catedral, palacio, jardinSanMarcos, cristoRoto, realAsientos,
    sierraFria, bocaTunel, estacion, plazaToros, calvillo, arquitos, encino,
  };
});
