// Zacatecas: medianos y pro. Se registra como «zac».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, house, cow, nopal, saguaro, headframe, mineMouth } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const ROSA = '#d8988a', ROSA2 = '#c8806e'; // cantera rosa de Zacatecas
const SECO = { grass: { top: '#c8b088', side: '#a8906a' } };

registrar('zac', ctx => {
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
  // jinete de bronce: caballo con su jinete sobre pedestal
  const jinete = (b, x, z, rot, sc = 1, col = '#5a4a3a', y0 = T) => { const c = Math.cos(rot), s = Math.sin(rot), P = (f, sd) => [x + s * f + c * sd, z + c * f - s * sd]; b.shape('box', V(x, y0, z), V(.14 * sc, .1 * sc, .2 * sc), C('#a89a88'), { rot: E(0, rot, 0) }); const y = y0 + .1 * sc; for (const [f, sd] of [[-.05, -.02], [-.05, .02], [.05, -.02], [.05, .02]]) { const [px, pz] = P(f * sc, sd * sc); b.shape('box', V(px, y, pz), V(.016 * sc, .07 * sc, .016 * sc), C(col)); } b.shape('box', V(x, y + .06 * sc, z), V(.05 * sc, .05 * sc, .14 * sc), C(col), { rot: E(0, rot, 0) }); const [hx, hz] = P(.08 * sc, 0); b.shape('box', V(hx, y + .1 * sc, hz), V(.03 * sc, .06 * sc, .04 * sc), C(col), { rot: E(-.5, rot, 0) }); b.shape('box', V(x, y + .11 * sc, z), V(.035 * sc, .07 * sc, .03 * sc), C(col)); b.shape('oct1', V(x, y + .2 * sc, z), V(.016 * sc, .018 * sc, .016 * sc), C(col)); b.shape('cyl12', V(x, y + .215 * sc, z), V(.04 * sc, .005 * sc, .04 * sc), C(col)); };

  // ================= MEDIANOS =================

  // chile seco: los campos de chile y los tendidos rojos de chile guajillo secándose al sol
  function chileSeco(seed = 2101) {
    const g = tile(Array(6).fill('grass'), seed, SECO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let k = 0; k < 4; k++) { const z = -.5 + k * .16; const hw = halfW(z, .85) - .1; b.shape('box', V(0, T, z), V(hw * 2, .015, .12), C(['#a8241a', '#b8341e', '#98201a'][k % 3])); for (let i = 0; i < 10; i++) b.shape('box', V(-hw + .05 + i * hw * .2, T + .015, z + (r() - .5) * .08), V(.03, .01, .01), C('#7a1a12'), { rot: E(0, r() * 3, 0) }); }
    for (let z = .2; z <= .7; z += .1) { const hw = halfW(z, .88) - .05; for (let x = -hw; x <= hw; x += .1) { b.shape('box', V(x, T, z), V(.05, .05, .045), C('#4f8a3a')); if (r() < .5) b.shape('box', V(x + .02, T + .04, z), V(.008, .02, .008), C('#c8241a')); } }
    b.shape('box', V(.5, T, -.25), V(.2, .1, .14), C('#e8d8b8')); b.gable(.5, T + .1, -.25, .22, .16, .06, C('#a8432e'), 0);
    people(b, 3, r, i => [[-.3, .05, true], [.2, -.1, true], [.4, .1]][i]);
    g.add(mesh(b)); return g;
  }

  // Tamborazo y callejoneada: la banda de tambora, trompetas, saxofones y clarinete subiendo por el callejón de cantera, el burrito con su barril de mezcal y la gente bailando
  function tamborazo(seed = 2102) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const OR = '#e2ae3a';
    // el callejón empedrado en curva y las casas de cantera rosa con balcones de los dos lados
    const P = []; for (let k = 0; k <= 10; k++) { const z = -.75 + k * .15; P.push([Math.sin(z * 2) * .12, z]); }
    for (let k = 0; k < P.length - 1; k++) { const [x0, z0] = P[k], [x1, z1] = P[k + 1]; if (inHex((x0 + x1) / 2, (z0 + z1) / 2, .88)) franja(b, x0, z0, x1, z1, .26, '#b8a890', { y: T }); }
    for (let k = 0; k < P.length; k++) for (const s of [-1, 1]) {
      const [cx, cz] = P[k], x = cx + s * .23; if (!inHex(x, cz, .84) || k % 2) continue;
      const h = .12 + r() * .06, col = [ROSA, ROSA2, '#e8c8a8', '#f2e2c4'][Math.floor(r() * 4)];
      b.shape('box', V(x, T, cz), V(.12, h, .26), C(col)); b.shape('box', V(x, T + h, cz), V(.13, .014, .27), C(C(col).multiplyScalar(.85)));
      for (const f of [-1, 1]) { b.shape('box', V(x - s * .061, T + .03, cz + f * .07), V(.004, .06, .04), C('#5a3a26')); b.shape('box', V(x - s * .07, T + h - .05, cz + f * .07), V(.02, .004, .05), C('#3a3a3a')); }
    }
    // la banda subiendo por el callejón: tambora, tarola, trompetas, saxofones y clarinete
    const M = ['tambora', 'tarola', 'trom', 'trom', 'sax', 'sax', 'clar', 'trom'];
    M.forEach((k, i) => {
      const [cx, cz] = P[4 + Math.floor(i / 2)], x = cx + (i % 2 ? .05 : -.05), z = cz + (i % 2) * .03;
      person(b, x, T, z, ['#c8352e', '#2a2a2a'][i % 2], true);
      if (k === 'tambora') { b.shape('cyl6', V(x, T + .03, z + .02), V(.028, .028, .028), C('#c8352e'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('cyl6', V(x, T + .03, z + .035), V(.024, .002, .024), C('#f6efe0'), { rot: E(Math.PI / 2, 0, 0) }); }
      else if (k === 'tarola') b.shape('cyl6', V(x, T + .03, z + .02), V(.018, .012, .018), C('#d8dce2'));
      else if (k === 'sax') { bar(b, V(x, T + .05, z + .012), V(x + .005, T + .02, z + .02), .007, OR); b.shape('cone6', V(x + .005, T + .02, z + .025), V(.008, .014, .008), C(OR)); }
      else if (k === 'clar') bar(b, V(x, T + .05, z + .012), V(x, T + .025, z + .04), .005, '#2a2a2a');
      else { bar(b, V(x, T + .052, z + .012), V(x, T + .055, z + .05), .006, OR); b.shape('cone6', V(x, T + .055, z + .055), V(.01, .012, .01), C(OR), { rot: E(-Math.PI / 2, 0, 0) }); }
    });
    // el burrito con su barril de mezcal y sus jarritos colgando, adelante de la banda
    const [bx, bz] = P[7]; const bxx = bx + .02, bzz = bz + .06;
    for (const [f, sd] of [[-.02, -.01], [-.02, .01], [.02, -.01], [.02, .01]]) b.shape('box', V(bxx + sd, T, bzz + f), V(.007, .025, .007), C('#6a6058'));
    b.shape('box', V(bxx, T + .022, bzz), V(.028, .025, .06), C('#8a8078')); b.shape('box', V(bxx, T + .04, bzz + .04), V(.02, .025, .025), C('#8a8078'), { rot: E(-.5, 0, 0) });
    for (const sd of [-1, 1]) b.shape('cone4', V(bxx + sd * .008, T + .058, bzz + .045), V(.004, .02, .004), C('#6a6058'));
    b.shape('cyl6', V(bxx, T + .055, bzz - .005), V(.02, .04, .02), C('#a0703f'), { rot: E(0, 0, Math.PI / 2) }); for (const sd of [-1, 1]) b.shape('cyl6', V(bxx + sd * .016, T + .055, bzz - .005), V(.021, .004, .021), C('#5a4a3a'), { rot: E(0, 0, Math.PI / 2) });
    for (const sd of [-1, 1]) b.shape('cyl6', V(bxx + sd * .022, T + .03, bzz - .02), V(.006, .01, .006), C('#c8643a'));
    // la gente bailando y siguiendo a la banda, y el papel picado entre los balcones
    for (let i = 0; i < 10; i++) { const [cx, cz] = P[1 + Math.floor(r() * 4)]; person(b, cx + (r() - .5) * .18, T, cz + (r() - .5) * .1, PEOPLE[i % 8], i % 3 === 0); }
    for (const k of [3, 6]) { const [cx, cz] = P[k]; for (let j = 0; j < 7; j++) b.shape('box', V(cx - .15 + j * .05, T + .17 - Math.sin(j / 6 * Math.PI) * .03, cz), V(.035, .03, .002), C(['#e84a8a', '#2fa3d9', '#f2c230', '#3a9a6a'][j % 4]), { sway: 1 }); }
    g.add(mesh(b)); return g;
  }

  // frijolero: las parcelas de frijol, las trojes de adobe y la trilla con el tractor
  function frijolero(seed = 2103) {
    const g = tile(Array(6).fill('grass'), seed, SECO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.7; z <= .2; z += .1) { const hw = halfW(z, .88) - .05; for (let x = -hw; x <= hw; x += .1) b.shape('box', V(x, T, z), V(.05, .04, .045), C(['#6a8a3a', '#7a9a44'][Math.floor(r() * 2)]), { rot: E(0, r(), 0) }); }
    for (const x of [-.3, .0]) { b.shape('box', V(x, T, .45), V(.2, .14, .16), C('#c8a47a')); b.shape('box', V(x, T + .14, .45), V(.21, .012, .17), C('#a8845a')); }
    b.shape('box', V(.4, T + .03, .4), V(.1, .06, .14), C('#c8352e')); b.shape('cyl12', V(.38, T + .04, .45), V(.04, .02, .04), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) }); b.shape('box', V(.4, T + .09, .38), V(.05, .05, .05), C('#cfe6ee'));
    for (let k = 0; k < 6; k++) b.shape('box', V(-.55 + (k % 3) * .06, T + Math.floor(k / 3) * .04, .3), V(.05, .04, .05), C('#d8c8a0'));
    people(b, 2, r, i => [[.2, .25, true], [-.5, -.2, true]][i]);
    g.add(mesh(b)); return g;
  }

  // patio de amalgamación: el patio de la hacienda de beneficio donde las mulas pisan el lodo de plata
  function amalgamacion(seed = 2104) {
    const g = tile(Array(6).fill('grass'), seed, SECO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (const [x0, z0, x1, z1] of [[-.6, -.5, .5, -.5], [-.6, -.5, -.6, .35], [.5, -.5, .5, .35]]) { const L = Math.hypot(x1 - x0, z1 - z0), rot = Math.atan2(x1 - x0, z1 - z0); b.shape('box', V((x0 + x1) / 2, T, (z0 + z1) / 2), V(.08, .16, L), C('#c8a888'), { rot: E(0, rot, 0) }); }
    b.shape('box', V(-.05, T - .002, -.08), V(.9, .012, .7), C('#7a7068'));
    for (let i = 0; i < 4; i++) { const x = -.35 + i * .2, z = -.1 + (i % 2) * .15; cow(b, x, T, z, r() * 6, r, true); }
    person(b, .1, T, .15, '#fbf6ec', true);
    b.shape('cyl12', V(.4, T, -.4), V(.05, .4, .05), C('#b8643a'));
    for (let k = 0; k < 5; k++) b.shape('box', V(-.4 + k * .06, T, .5), V(.05, .03 + k * .01, .05), C('#5a5a5a'));
    g.add(mesh(b)); return g;
  }

  // charamusqueros: el puesto de dulces de charamusca torcida y las figuritas de azúcar de colores
  function charamuscas(seed = 2105) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    templo(b, 0, -.55, .65, 0, { col: ROSA, trim: ROSA2, towers: 1, domeCol: '#e8b860' });
    for (const [x, z] of [[-.35, -.05], [.35, -.05], [0, .3]]) { b.shape('box', V(x, T, z), V(.22, .06, .12), C('#a0703f')); for (let k = 0; k < 6; k++) { const xx = x - .08 + (k % 3) * .08, zz = z - .03 + Math.floor(k / 3) * .06; if (k % 2) for (let j = 0; j < 3; j++) b.shape('box', V(xx + (j - 1) * .006, T + .06 + j * .012, zz), V(.012, .012, .012), C('#c8843a'), { rot: E(0, j * .8, 0) }); else b.shape('cone8', V(xx, T + .06, zz), V(.015, .04, .015), C(['#e84a8a', '#2fa3d9', '#f2c230'][k % 3])); } b.shape('cyl6', V(x, T, z), V(.004, .18, .004), C('#5a4632')); b.shape('cone8', V(x, T + .17, z), V(.14, .04, .14), C(['#e8433a', '#2fa3d9', '#f2c230'][Math.floor(r() * 3)])); }
    tourists(b, r, 8, () => [(r() - .5) * .9, .05 + r() * .45]);
    g.add(mesh(b)); return g;
  }

  // la morisma de Bracho: la batalla representada entre moros de turbante y cristianos de casco, en el cerro
  function morisma(seed = 2106) {
    const g = tile(Array(6).fill('grass'), seed, SECO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(-.45, T, -.45), V(.2, .2, .2), C('#c8a888')); for (let k = 0; k < 4; k++) b.shape('box', V(-.52 + k * .045, T + .2, -.36), V(.025, .03, .025), C('#b8987a'));
    for (let i = 0; i < 8; i++) { const x = -.35 + (i % 4) * .08, z = .0 + Math.floor(i / 4) * .08; person(b, x, T, z, '#e8433a'); b.shape('oct1', V(x, T + .065, z), V(.016, .012, .016), C('#fbf6ec')); }
    for (let i = 0; i < 8; i++) { const x = .1 + (i % 4) * .08, z = .0 + Math.floor(i / 4) * .08; person(b, x, T, z, '#2f4ab8'); b.shape('cone8', V(x, T + .06, z), V(.013, .02, .013), C('#b8bcc4')); }
    for (const [x, c] of [[-.25, '#e8433a'], [.25, '#2f4ab8']]) { b.shape('box', V(x, T, -.2), V(.004, .2, .004), C('#5a4632')); b.shape('box', V(x + .03, T + .16, -.2), V(.06, .04, .004), C(c), { sway: .6 }); }
    tourists(b, r, 8, () => [(r() - .5) * 1.2, .4 + r() * .2]);
    sembrar(b, r, 6, 'maguey', (x, z) => z < -.3 && x > -.2);
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // Catedral de Zacatecas: la fachada churrigueresca de cantera rosa más labrada de México
  function catedral() {
    const g = tile(Array(6).fill('grass'), 2111, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2111);
    templo(b, 0, -.2, 1.7, 0, { col: ROSA, trim: ROSA2, domeCol: '#e8c860', roof: '#b8735a', tall: 1.05 });
    for (let j = 0; j < 6; j++) for (let k = 0; k < 5; k++) b.shape(j % 2 ? 'oct1' : 'box', V(-.12 + k * .06, T + .04 + j * .055, -.2 + .055), V(.024, .024, .008), C(['#f0b8a8', '#b8705e'][(j + k) % 2]));
    b.shape('cyl12', V(0, T + .2, -.2 + .058), V(.05, .006, .05), C('#b8705e'), { rot: E(Math.PI / 2, 0, 0) });
    casitas(b, r, -.75, .55, .75, .55, { side: -1, cols: [ROSA, '#f6d36b', '#e8b4a0', '#fbf4e6'] });
    tourists(b, r, 8, () => [(r() - .5) * .8, .15 + r() * .25]);
    g.add(mesh(b)); return g;
  }

  // Cerro de la Bufa: la peña de roca con su cresta, la capilla del Patrocinio, la cruz, los tres jinetes de bronce, el teleférico y la ciudad de cantera rosa al pie
  function bufa(seed = 2112) {
    const g = tile(Array(6).fill('grass'), seed, SECO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // la loma y la peña: bloques de roca en capas, con el frente cortado como muro
    b.shape('ico2', V(-.05, T - .12, -.3), V(.6, .32, .4), C('#a89070'), { jitter: .06, rand: r });
    const RO = ['#8a7a68', '#9a8a76', '#7a6a58'];
    for (let k = 0; k < 8; k++) { const x = -.4 + k * .1, h = .22 + Math.sin(k / 7 * Math.PI) * .14 + r() * .03; b.shape('box', V(x, T + .08, -.45 + (r() - .5) * .04), V(.12, h, .14), C(RO[k % 3]), { rot: E(0, (r() - .5) * .3, (r() - .5) * .1) }); b.shape('box', V(x, T + .08 + h, -.45), V(.1, .02, .12), C(RO[(k + 1) % 3]), { rot: E(0, (r() - .5) * .3, 0) }); }
    // la explanada de arriba con la capilla del Patrocinio, la cruz y los jinetes
    const y = T + .16;
    b.shape('box', V(.1, y - .02, -.2), V(.42, .04, .24), C('#c8b898'));
    templo(b, .18, -.26, .55, 0, { col: ROSA, trim: ROSA2, towers: 1, domeCol: '#e8c860', y });
    for (let i = 0; i < 3; i++) jinete(b, -.07 + i * .07, -.12, Math.PI * .1, .45, '#4a3a2a', y);
    b.shape('box', V(-.1, T + .42, -.45), V(.012, .1, .012), C('#fbfbf8')); b.shape('box', V(-.1, T + .49, -.45), V(.05, .012, .012), C('#fbfbf8'));
    // el teleférico: el cable que baja a la ciudad con su cabina roja
    bar(b, V(.3, y + .06, -.15), V(.6, T + .18, .45), .004, '#3a3a3a');
    b.shape('box', V(.3, y - .02, -.15), V(.06, .1, .06), C('#e8e2d4')); b.shape('box', V(.6, T, .45), V(.06, .18, .06), C('#e8e2d4'));
    b.shape('box', V(.45, y - .05, .15), V(.04, .04, .04), C('#c8352e')); bar(b, V(.45, y - .01, .15), V(.45, y + .01, .15), .003, '#3a3a3a');
    // la ciudad de cantera rosa: casas apretadas en la ladera, cúpulas y calles
    for (let x = -.66; x <= .5; x += .11) for (let z = .05; z <= .66; z += .11) { if (!inHex(x, z, .86) || r() < .3 || Math.hypot(x - .6, z - .45) < .1) continue; house(b, x, T, z, .08, .08, .06 + r() * .04, [ROSA, ROSA2, '#e8c8a8', '#f2e2c4', '#fbf6ec'][Math.floor(r() * 5)], 0, r); }
    templo(b, -.35, .32, .55, 0, { col: ROSA, trim: ROSA2, towers: 2, domeCol: '#e8c860' });
    tourists(b, r, 0, () => null);
    g.add(mesh(b));
    const pb = new Builder(); for (let i = 0; i < 4; i++) person(pb, -.02 + i * .06, 0, -.05 - (i % 2) * .04, PEOPLE[i], i % 2 === 0);
    const gente = mesh(pb); gente.position.y = y; g.add(gente);
    return g;
  }

  // el teleférico de Zacatecas: la cabina roja cruzando sobre la ciudad de la Bufa al cerro del Grillo
  function teleferico() {
    const g = tile(Array(6).fill('grass'), 2113, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2113);
    for (let i = 0; i < 18; i++) { const x = (r() - .5) * 1.5, z = (r() - .5) * 1.2; if (inHex(x, z, .84) && Math.abs(z - x * .55) > .12) house(b, x, T, z, .1, .09, .08 + r() * .04, [ROSA, '#f6d36b', '#e8b4a0', '#fbf4e6', '#c8806e'][i % 5], 0, r); }
    const A = V(-.6, T + .45, -.3), B = V(.6, T + .45, .35);
    for (const P of [A, B]) { b.shape('box', V(P.x, T, P.z), V(.14, P.y - T, .12), C('#b8a088')); b.shape('box', V(P.x, P.y, P.z), V(.18, .04, .14), C('#e8e2d6')); }
    bar(b, A, B, .004, '#3a3a3a');
    g.add(mesh(b));
    const cb = new Builder(); cb.shape('box', V(0, -.07, 0), V(.06, .05, .05), C('#c8352e')); cb.shape('box', V(0, -.055, 0), V(.062, .018, .052), C('#cfe6ee')); cb.shape('box', V(0, -.03, 0), V(.003, .04, .003), C('#3a3a3a'));
    const cab = mesh(cb); g.add(cab);
    g.userData.update = t => { const k = (Math.sin(t * .25) + 1) / 2; cab.position.lerpVectors(A, B, k); };
    return g;
  }

  // Acueducto El Cubo: los arcos de cantera rosa del viejo acueducto en la avenida, con el jardín
  function acueducto() {
    const g = tile(Array(6).fill('grass'), 2114, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2114);
    arcos(b, -.9, .9, 0, 10, .32, ROSA, { depth: .07, rot: .3 });
    b.shape('box', V(0, T + .32, 0), V(1.8, .025, .09), C(ROSA2), { rot: E(0, .3, 0) });
    b.shape('box', V(.0, T - .004, .3), V(1.4, .02, .16), C('#8f8a80'), { rot: E(0, .3, 0) });
    sembrar(b, r, 8, 'arbol', (x, z) => Math.abs(z + Math.tan(.3) * x * -1 - 0) > .12 && Math.abs(z - .3) > .12);
    tourists(b, r, 5, () => [(r() - .5) * 1, -.15]);
    g.add(mesh(b)); return g;
  }

  // Mina El Edén: el tren minero que entra al cerro, la boca del socavón y el castillete
  function minaEden() {
    const g = tile(Array(6).fill('grass'), 2115, SECO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2115);
    b.shape('ico2', V(-.1, T - .1, -.4), V(.7, .45, .4), C('#8a7a6a'));
    mineMouth(b, -.1, T, -.05, 2, 0);
    headframe(b, .45, T, -.3, 1.5, 0);
    for (const s of [-1, 1]) b.shape('box', V(-.1, T + .004, .35 + s * .025), V(.05, .006, .8), C('#6a6a6a'));
    for (let k = 0; k < 3; k++) { const z = .15 + k * .15; b.shape('box', V(-.1, T + .02, z), V(.08, .05, .1), C(['#c8352e', '#2f6fb5', '#f2c230'][k])); person(b, -.1, T + .04, z, PEOPLE[k]); b.shape('ico1', V(-.1, T + .1, z), V(.014, .01, .014), C('#f2c230')); }
    sembrar(b, r, 6, 'maguey', (x, z) => x > .3 && z > 0);
    g.add(mesh(b)); return g;
  }

  // La Quemada: el Salón de las Columnas y la pirámide votiva en la ladera del cerro
  function quemada() {
    const g = tile(Array(6).fill('grass'), 2116, SECO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2116);
    b.shape('ico2', V(.1, T - .1, -.45), V(.6, .4, .3), C('#9a8a70'));
    b.shape('box', V(-.15, T - .002, .1), V(.5, .012, .4), C('#b8a888'));
    for (const s of [-1, 1]) b.shape('box', V(-.15, T, .1 + s * .2), V(.5, .08, .04), C('#a89878'));
    for (let i = 0; i < 11; i++) b.shape('cyl12', V(-.37 + (i % 6) * .09, T, .02 + Math.floor(i / 6) * .16), V(.03, .22, .03), C('#a89878'));
    b.shape('cone4', V(.4, T, .1), V(.2, .32, .2), C('#9a8a70'));
    sembrar(b, r, 8, 'sahuaro', (x, z) => z > .4 || x < -.5);
    tourists(b, r, 4, () => [(r() - .5) * .4, .35]);
    g.add(mesh(b)); return g;
  }

  // Teatro Hinojosa (Jerez): el teatro de herradura con sus palcos, y el jardín con kiosko
  function jerez() {
    const g = tile(Array(6).fill('grass'), 2117, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2117);
    b.shape('box', V(0, T, -.35), V(.6, .26, .32), C('#e8c8a8')); b.shape('box', V(0, T + .26, -.35), V(.62, .02, .34), C('#b8735a'));
    for (let i = 0; i < 5; i++) { b.shape('box', V(-.2 + i * .1, T + .03, -.188), V(.05, .1, .004), C('#5a3a2a')); b.shape('box', V(-.2 + i * .1, T + .16, -.188), V(.05, .06, .004), C('#5a6a7a')); }
    b.shape('cone4', V(0, T + .26, -.2), V(.3, .06, .04), C('#e8c8a8'));
    b.shape('cyl12', V(0, T, .3), V(.12, .03, .12), C('#e6dcc6')); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('cyl6', V(Math.cos(a) * .09, T + .03, .3 + Math.sin(a) * .09), V(.006, .1, .006), C('#3a3a3a')); } b.shape('ico1', V(0, T + .14, .3), V(.1, .05, .1), C('#3a5a3a'));
    sembrar(b, r, 6, 'arbol', (x, z) => z > .05 && Math.hypot(x, z - .3) > .2);
    tourists(b, r, 6, () => [(r() - .5) * .8, .1 + r() * .4]);
    g.add(mesh(b)); return g;
  }

  // Quinta Real: la vieja plaza de toros de cantera con su ruedo convertido en jardín y las mesas, bajo los arcos altos del acueducto de El Cubo
  function quintaReal(seed = 2118) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const yr = ruedo(b, r, .08, .12, .34, { h: .14, fach: '#d8a898', arco: '#7a4a3a', jardin: true, gente: 0 });
    // el jardín del ruedo con la fuente y las mesas con sombrilla
    b.shape('cyl12', V(.08, yr, .12), V(.04, .02, .04), C('#d8ccb2')); b.shape('cyl12', V(.08, yr + .004, .12), V(.032, .02, .032), C('#6ab8d0'));
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28, x = .08 + Math.cos(a) * .11, z = .12 + Math.sin(a) * .11; b.shape('cyl6', V(x, yr, z), V(.018, .02, .018), C('#fbf6ec')); b.shape('cyl6', V(x, yr, z), V(.003, .05, .003), C('#5a5a5a')); b.shape('cone6', V(x, yr + .05, z), V(.03, .015, .03), C(['#f2e6cc', '#c8553d'][i % 2])); }
    // el acueducto: arcos altos de cantera que pasan junto a la plaza
    arcos(b, -.75, .75, -.36, 9, .4, ROSA, { depth: .06 });
    b.shape('box', V(0, T + .4, -.36), V(1.36, .03, .065), C(ROSA2));
    // el hotel: las ventanas de las habitaciones en la fachada y la entrada
    b.shape('box', V(.08, T, .12 + .345), V(.06, .1, .03), C('#c8907a')); b.shape('box', V(.08, T, .12 + .36), V(.03, .07, .004), C('#3a2a22'));
    sembrar(b, r, 5, 'jacaranda', (x, z) => z > .48 || (x < -.4 && z > -.2));
    tourists(b, r, 6, () => [.08 + (r() - .5) * .2, .12 + (r() - .5) * .2]);
    g.add(mesh(b)); return g;
  }

  // Santuario de Plateros (Fresnillo): el santuario del Santo Niño de Atocha, con los peregrinos y los puestos
  function plateros() {
    const g = tile(Array(6).fill('grass'), 2119, SECO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2119);
    templo(b, 0, -.3, 1.4, 0, { col: '#f2e6cc', trim: '#c8a070', towers: 2, domeCol: '#c8553d' });
    b.shape('box', V(0, T - .002, .25), V(.9, .012, .5), C('#e6dcc6'));
    for (let i = 0; i < 6; i++) { const x = -.55 + i * .22, z = .55; if (!inHex(x, z, .86)) continue; b.shape('box', V(x, T, z), V(.14, .045, .08), C('#a0703f')); b.shape('box', V(x, T + .12, z), V(.17, .006, .12), C(['#e84a8a', '#2fa3d9', '#f2c230'][i % 3])); }
    tourists(b, r, 14, () => [(r() - .5) * .8, .0 + r() * .45]);
    g.add(mesh(b)); return g;
  }

  // Sierra de Órganos: las formaciones de roca como tubos de órgano, en el desierto con cactus
  function sierraOrganos() {
    const g = tile(Array(6).fill('grass'), 2120, SECO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2120);
    for (let i = 0; i < 28; i++) { const a = r() * Math.PI * 2, d = r() * .55, x = Math.cos(a) * d - .05, z = Math.sin(a) * d * .8 - .2; if (!inHex(x, z, .8)) continue; const h = .12 + r() * .4; b.shape('cyl6', V(x, T, z), V(.04, h, .04), C(['#9a8a7a', '#a89888', '#8a7a6a'][i % 3])); b.shape('ico0', V(x, T + h, z), V(.04, .03, .04), C('#a89888')); }
    sembrar(b, r, 8, 'sahuaro', (x, z) => z > .3);
    tourists(b, r, 3, () => [(r() - .5) * .5, .45]);
    g.add(mesh(b)); return g;
  }

  // Convento de Guadalupe: el templo y el convento franciscano con la capilla de Nápoles de cúpula dorada
  function guadalupe() {
    const g = tile(Array(6).fill('grass'), 2121, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2121);
    templo(b, -.15, -.3, 1.3, 0, { col: ROSA, trim: ROSA2, towers: 2, domeCol: '#c8a050' });
    b.shape('box', V(.4, T, -.3), V(.3, .18, .36), C('#e8c8a8'));
    b.shape('cyl12', V(.4, T + .18, -.3), V(.07, .05, .07), C('#e8c8a8')); b.shape('ico2', V(.4, T + .23, -.3), V(.07, .08, .07), C('#e2ae3a'));
    b.shape('box', V(0, T - .002, .3), V(.9, .012, .4), C('#ddd2bc'));
    sembrar(b, r, 6, 'arbol', (x, z) => z > .1 && Math.abs(x) > .2);
    tourists(b, r, 6, () => [(r() - .5) * .7, .15 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Mercado González Ortega: el mercado de hierro y cantera con sus portales y la escalinata
  function mercado() {
    const g = tile(Array(6).fill('grass'), 2122, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2122);
    b.shape('box', V(0, T, -.1), V(.8, .14, .4), C(ROSA));
    arcos(b, -.4, .4, .1, 8, .13, ROSA2, { depth: .03 });
    b.shape('box', V(0, T + .14, -.1), V(.8, .14, .4), C('#4a5a5a'));
    for (let i = 0; i < 10; i++) b.shape('box', V(-.36 + i * .08, T + .16, .101), V(.05, .1, .004), C('#cfe6ee'));
    b.shape('box', V(0, T + .28, -.1), V(.82, .02, .42), C('#3a4a4a'));
    for (let i = 0; i < 5; i++) b.shape('box', V(0, T + i * .012, .2 + i * .03), V(.3, .012, .03), C('#d8ccb2'));
    tourists(b, r, 8, () => [(r() - .5) * 1, .3 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Museo de las Máscaras (Rafael Coronel): el ex convento en ruinas, con el muro lleno de máscaras de colores
  function mascaras() {
    const g = tile(Array(6).fill('grass'), 2123, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2123);
    b.shape('box', V(0, T, -.35), V(.8, .26, .06), C('#d8c4a8'));
    for (let j = 0; j < 4; j++) for (let k = 0; k < 10; k++) { const x = -.36 + k * .08, y = T + .04 + j * .055; b.shape('oct1', V(x, y, -.317), V(.022, .026, .008), C(['#e8433a', '#f2c230', '#2fa3d9', '#3a9a6a', '#e84a8a', '#8a5a2a', '#fbf6ec'][(j * 3 + k) % 7])); b.shape('box', V(x, y + .005, -.31), V(.02, .004, .002), C('#2a2a2a')); }
    for (const [x, z, w, d] of [[-.4, -.05, .04, .5], [.4, -.05, .04, .5]]) b.shape('box', V(x, T, z), V(w, .2, d), C('#c8b498'));
    arcos(b, -.3, .3, .15, 4, .16, '#c8b498', { depth: .04 });
    sembrar(b, r, 8, 'arbol', (x, z) => z > .35 || Math.abs(x) > .5);
    tourists(b, r, 5, () => [(r() - .5) * .5, -.15 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Templo de Santo Domingo: el templo jesuita de cantera con su fachada barroca, en lo alto de la escalinata
  function santoDomingo() {
    const g = tile(Array(6).fill('grass'), 2124, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2124);
    b.shape('box', V(0, T, -.2), V(.8, .1, .5), C('#c8b0a0'));
    templo(b, 0, -.25, 1.2, 0, { col: ROSA, trim: ROSA2, towers: 2, domeCol: '#c8553d', y: T + .1 });
    for (let i = 0; i < 6; i++) b.shape('box', V(0, T + i * .016, .08 + i * .03), V(.36, .016, .03), C('#d8ccb2'));
    casitas(b, r, -.75, .55, .75, .55, { side: -1, cols: [ROSA, '#f6d36b', '#e8b4a0', '#fbf4e6'] });
    tourists(b, r, 6, () => [(r() - .5) * .6, .3 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Monumento a la Toma de Zacatecas: los tres generales a caballo en la cima de la Bufa
  function tomaZacatecas() {
    const g = tile(Array(6).fill('grass'), 2125, SECO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2125);
    b.shape('ico2', V(0, T - .1, -.1), V(.75, .3, .6), C('#8a7a6a'), { jitter: .05, rand: r });
    const y = T + .19;
    b.shape('box', V(0, y, -.1), V(.7, .012, .4), C('#a89a88'));
    jinete(b, -.25, -.1, .3, 1.2, '#5a4a3a', y); jinete(b, 0, -.15, 0, 1.35, '#5a4a3a', y); jinete(b, .25, -.1, -.3, 1.2, '#5a4a3a', y);
    for (let i = 0; i < 5; i++) person(b, -.2 + i * .1, y, .12, PEOPLE[i]);
    g.add(mesh(b)); return g;
  }

  return {
    chileSeco, tamborazo, frijolero, amalgamacion, charamuscas, morisma,
    catedral, bufa, teleferico, acueducto, minaEden, quemada, jerez, quintaReal,
    plateros, sierraOrganos, guadalupe, mercado, mascaras, santoDomingo, tomaZacatecas,
  };
});
