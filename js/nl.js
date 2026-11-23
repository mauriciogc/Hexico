// Nuevo León: medianos y pro. Se registra como «nl».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, house, cow, saguaro, palm } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const NORTE = { grass: { top: '#b8b07a', side: '#98905e' } };
const SIERRA = { grass: { top: '#7a9a5a', side: '#5f7a44' } };
const ROCA = ['#9a9088', '#8a8078', '#aaa098'];

registrar('nl', ctx => {
  const { tile, mesh, T } = ctx;
  const { franja, parkTree, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, volcan, laguna, estatua, lancha, faro, sembrar, barranca } = estadoKit(T);
  const WY = T * .35;
  // edificio de oficinas de cristal
  const torre = (b, x, z, w, h, col = '#8fb3c9') => { b.shape('box', V(x, T, z), V(w, h, w), C(col)); for (let y = .04; y < h - .02; y += .04) b.shape('box', V(x, T + y, z), V(w * 1.02, .006, w * 1.02), C('#c4dbe8')); };

  // ================= MEDIANOS =================

  // cabrito al pastor: los cabritos abiertos en sus varas alrededor de la lumbre, en el restaurante
  function cabrito(seed = 2601) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, 0, T, -.45, .6, .18, .14, '#e8dcc4', { rot: 0, wins: 3, roof: '#a8432e' });
    b.shape('box', V(0, T, -.15), V(.3, .03, .2), C('#3a2a20'));
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, x = Math.cos(a) * .14, z = -.15 + Math.sin(a) * .1; bar(b, V(x, T, z), V(x * .8, T + .16, z * .9 - .015), .006, '#8a6a4a'); b.shape('box', V(x * .9, T + .07, z * .95 - .008), V(.05, .08, .006), C('#a8643a'), { rot: E(0, -a + Math.PI / 2, .2) }); }
    smoke(b, 0, T + .05, -.15, r, 3);
    for (const [x, z, c] of [[-.35, .2, '#c8352e'], [0, .25, '#2f6fb5'], [.35, .2, '#3a9a6a']]) { b.shape('box', V(x, T, z), V(.16, .05, .1), C(c)); for (const s of [-1, 1]) b.shape('box', V(x, T, z + s * .08), V(.14, .025, .025), C('#a0703f')); }
    people(b, 6, r, i => [[-.35, .12], [-.35, .28], [0, .17], [.35, .28], [.2, -.05, true], [-.2, -.05]][i]);
    g.add(mesh(b)); return g;
  }

  // glorias de Linares: la fábrica de dulces de leche con nuez, las charolas y el empaque de celofán rojo
  function glorias(seed = 2602) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, 0, T, -.45, .6, .18, .14, '#f2e6cc', { rot: 0, wins: 3, roof: '#a8432e' });
    for (const x of [-.25, .05]) { b.shape('cyl12', V(x, T, -.2), V(.06, .06, .06), C('#8a8478')); b.shape('cyl12', V(x, T + .06, -.2), V(.065, .03, .065), C('#c87a3a')); smoke(b, x, T + .1, -.2, r, 2); }
    for (const [x, z] of [[-.3, .15], [.05, .15], [.35, .15]]) { b.shape('box', V(x, T, z), V(.24, .05, .14), C('#a0703f')); for (let k = 0; k < 8; k++) { const xx = x - .09 + (k % 4) * .06, zz = z - .03 + Math.floor(k / 4) * .06; b.shape('oct1', V(xx, T + .06, zz), V(.018, .012, .018), C('#e8433a')); b.shape('box', V(xx, T + .072, zz), V(.008, .01, .008), C('#e8433a')); } }
    people(b, 4, r, i => [[-.3, -.05], [.05, -.05], [.35, .35], [-.4, .45]][i]);
    g.add(mesh(b)); return g;
  }

  // asado con discada: la carne asada del domingo en el patio, el asador, el disco y la familia
  function asado(seed = 2603) {
    const g = tile(Array(6).fill('grass'), seed, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.15, T, -.45, .5, .18, .13, '#e8dcc4', { rot: 0, wins: 2, flat: true });
    b.shape('box', V(-.25, T, -.15), V(.24, .08, .12), C('#3a3a3a')); b.shape('box', V(-.25, T + .08, -.15), V(.22, .006, .1), C('#5a5a5a')); for (let k = 0; k < 5; k++) b.shape('box', V(-.33 + k * .04, T + .086, -.15), V(.03, .006, .06), C('#8a3a2a')); smoke(b, -.25, T + .1, -.15, r, 3);
    b.shape('cyl12', V(.15, T, -.15), V(.06, .06, .06), C('#3a3a3a')); b.shape('cyl12', V(.15, T + .06, -.15), V(.08, .02, .08), C('#2a2a2a')); b.shape('cyl12', V(.15, T + .07, -.15), V(.06, .01, .06), C('#a8643a'));
    b.shape('box', V(0, T, .2), V(.4, .05, .14), C('#fbf6ec')); for (const s of [-1, 1]) b.shape('box', V(0, T, .2 + s * .1), V(.36, .025, .03), C('#3a3a3a'));
    for (let k = 0; k < 3; k++) b.shape('cyl6', V(.3 + k * .06, T, .45), V(.03, .06, .03), C(['#c8352e', '#2f6fb5', '#fbf6ec'][k]));
    people(b, 8, r, i => [[-.15, .1], [0, .1], [.15, .1], [-.15, .3], [0, .3], [.15, .3], [-.3, -.05, true], [.25, -.05]][i]);
    g.add(mesh(b)); return g;
  }

  // rancho norteño: el papalote de lámina sacando agua al bebedero, el ganado y la casa de rancho
  function rancho(seed = 2604) {
    const g = tile(Array(6).fill('grass'), seed, NORTE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const px = .2, pz = -.15;
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(b, V(px + dx * .06, T, pz + dz * .06), V(px, T + .4, pz), .01, '#8a9098');
    b.shape('cyl12', V(.35, T, -.05), V(.08, .1, .08), C('#a8b0b8'));
    b.shape('box', V(.05, T, .15), V(.3, .04, .06), C('#8a9098'));
    casa(b, -.35, T, -.35, .3, .16, .1, '#e8dcc4', { rot: 0, wins: 2, roof: '#8a8a8a' });
    for (let i = 0; i < 6; i++) cow(b, -.4 + r() * .8, T, .25 + r() * .35, r() * 6, r);
    sembrar(b, r, 6, 'maguey', (x, z) => z < -.5 || x > .6);
    g.add(mesh(b));
    const wb = new Builder(); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; wb.shape('box', V(Math.cos(a) * .06, Math.sin(a) * .06, 0), V(.05, .02, .004), C('#c8ccd0'), { rot: E(0, 0, a) }); } wb.shape('box', V(-.08, 0, -.03), V(.08, .05, .004), C('#c8352e'), { rot: E(0, Math.PI / 2, 0) });
    const wheel = mesh(wb); wheel.position.set(px, T + .42, pz + .02); g.add(wheel);
    g.userData.update = t => { wheel.rotation.z = t * 1.2; };
    return g;
  }

  // campo de béisbol de barrio: el diamante de tierra, la barda, las gradas techadas, el pizarrón, las torres de luz y el juego en marcha
  function beisbol(seed = 2605) {
    const g = tile(Array(6).fill('grass'), seed, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // home en (0, .42); el campo abre hacia -z
    const hx = 0, hz = .42, d = .2, A = Math.PI / 4;
    // el jardín: un abanico de pasto más verde con su barda curva
    for (let k = 0; k < 12; k++) { const a = -Math.PI / 4 + (k + .5) / 12 * Math.PI / 2; b.shape('cone4', V(hx + Math.sin(a) * .3, T - .004, hz - Math.cos(a) * .3), V(.06, .012, .3), C('#5f9e40'), { rot: E(0, -a, 0) }); }
    for (let k = 0; k <= 12; k++) { const a = -Math.PI / 4 + k / 12 * Math.PI / 2, x = hx + Math.sin(a) * .66, z = hz - Math.cos(a) * .66; if (!inHex(x, z, .9)) continue; b.shape('box', V(x, T, z), V(.13, .05, .012), C(k % 2 ? '#2f6f9a' : '#3a7aa8'), { rot: E(0, -a, 0) }); }
    // el cuadro: tierra, pasto adentro, las bases y la loma del pícher
    b.shape('box', V(hx, T - .001, hz - d * .7), V(d * 1.25, .012, d * 1.25), C('#c8946a'), { rot: E(0, A, 0) });
    b.shape('box', V(hx, T, hz - d * .7), V(d * .85, .008, d * .85), C('#6fae4a'), { rot: E(0, A, 0) });
    b.shape('cyl12', V(hx, T + .004, hz - d * .7), V(.03, .01, .03), C('#c8946a'));
    for (const [dx, dz] of [[0, 0], [d * .7, -d * .7], [0, -d * 1.4], [-d * .7, -d * .7]]) b.shape('box', V(hx + dx, T + .008, hz + dz), V(.02, .004, .02), C('#fbfbf8'), { rot: E(0, A, 0) });
    for (const s of [-1, 1]) franja(b, hx, hz, hx + s * .5, hz - .5, .006, '#fbfbf8', { h: .002, y: T + .006 });
    // la malla detrás de home y las gradas techadas a los lados
    for (let k = -3; k <= 3; k++) b.shape('box', V(hx + k * .04, T, hz + .1), V(.004, .12, .004), C('#5a5a5a'));
    b.shape('box', V(hx, T + .06, hz + .1), V(.26, .12, .002), C('#c8ccd0'));
    for (const s of [-1, 1]) {
      // a lo largo de la línea de base, del lado de afuera: u = dirección de la línea, n = hacia afuera
      const ux = s * .707, uz = -.707, nx = s * .707, nz = .707, th = s > 0 ? Math.PI / 4 : 3 * Math.PI / 4;
      for (let k = 0; k < 4; k++) { const x = hx + ux * .26 + nx * (.08 + k * .025), z = hz + uz * .26 + nz * (.08 + k * .025); b.shape('box', V(x, T, z), V(.28, .02 + k * .022, .026), C(k % 2 ? '#c8c4bc' : '#d8d4cc'), { rot: E(0, th, 0) }); }
      for (let i = 0; i < 10; i++) { const k = i % 3 + 1, f = (Math.floor(i / 3) - 1.5) * .07, x = hx + ux * (.26 + f) + nx * (.08 + k * .025), z = hz + uz * (.26 + f) + nz * (.08 + k * .025); b.shape('box', V(x, T + .02 + k * .022, z), V(.014, .022, .014), C(PEOPLE[(i + (s > 0 ? 3 : 0)) % 8])); }
    }
    // los jugadores en su lugar: pícher, cácher, bateador, ampáyer, cuadro y jardineros
    const pos = [[0, -.14], [0, .03], [.04, .02], [0, .06], [.13, -.14], [.06, -.24], [-.06, -.24], [-.13, -.14], [-.3, -.45], [0, -.55], [.3, -.45]];
    pos.forEach(([dx, dz], i) => person(b, hx + dx, T, hz + dz, i === 2 ? '#c8352e' : i === 3 ? '#2a2a2a' : '#fbfbf8', i > 3));
    bar(b, V(hx + .055, T + .04, hz + .02), V(hx + .02, T + .08, hz), .006, '#c8a070');
    // el pizarrón y las torres de luz
    b.shape('box', V(hx, T, hz - .78), V(.012, .16, .012), C('#5a5a5a')); b.shape('box', V(hx, T + .14, hz - .78), V(.24, .1, .02), C('#2a4a3a'));
    for (let k = 0; k < 4; k++) b.shape('box', V(hx - .08 + k * .05, T + .17, hz - .768), V(.025, .03, .004), C('#f2c230'));
    for (const [x, z] of [[-.55, .25], [.55, .25], [-.5, -.35], [.5, -.35]]) { if (!inHex(x, z, .86)) continue; b.shape('cyl6', V(x, T, z), V(.008, .34, .008), C('#8a8a8a')); b.shape('box', V(x, T + .34, z), V(.07, .04, .015), C('#fbf6dc')); }
    g.add(mesh(b)); return g;
  }

  // puesto de elotes y raspados: los carritos en la plaza con elotes, raspados de colores y la gente
  function elotes(seed = 2606) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    templo(b, 0, -.55, .65, 0, { col: '#e8dcc4', towers: 1, domeCol: '#c8553d' });
    for (const [x, z, k] of [[-.3, -.05, 0], [.3, -.05, 1], [0, .3, 0]]) { b.shape('box', V(x, T + .03, z), V(.16, .08, .1), C('#fbf6ec')); for (const s of [-1, 1]) b.shape('cyl12', V(x + s * .06, T + .02, z + .05), V(.022, .006, .022), C('#3a3a3a'), { rot: E(Math.PI / 2, 0, 0) }); if (k) for (let j = 0; j < 6; j++) b.shape('cyl12', V(x - .05 + (j % 3) * .05, T + .11, z - .02 + Math.floor(j / 3) * .04), V(.012, .025, .012), C(['#e84a8a', '#2fa3d9', '#f2c230', '#3a9a6a', '#e8433a', '#9b59b6'][j])); else for (let j = 0; j < 4; j++) b.shape('cyl12', V(x - .04 + j * .027, T + .12, z), V(.01, .05, .01), C('#f2d040'), { rot: E(.4, 0, 0) }); b.shape('cyl6', V(x, T, z), V(.004, .18, .004), C('#5a4632')); b.shape('cone8', V(x, T + .17, z), V(.12, .04, .12), C(['#e8433a', '#2fa3d9'][k])); }
    tourists(b, r, 10, () => [(r() - .5) * 1, .05 + r() * .45]);
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // Cerro de la Silla: la montaña de cuatro picos con su silla al centro, faldas verdes y la ciudad de Monterrey al pie
  function cerroSilla(seed = 2611) {
    const g = tile(Array(6).fill('grass'), seed, SIERRA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // la falda verde y luego la roca: los picos son pilas de piedras rugosas, más altas en los extremos y bajas en la silla
    b.shape('ico2', V(0, T - .12, -.36), V(.78, .3, .3), C('#6f8a50'), { jitter: .06, rand: r });
    const PI = [[-.5, -.42, .42], [-.32, -.4, .34], [-.1, -.38, .2], [.08, -.4, .17], [.26, -.42, .3], [.45, -.45, .5], [.58, -.5, .34]];
    PI.forEach(([x, z, h], i) => {
      b.shape('cone8', V(x, T - .02, z), V(.17, h * 1.15, .13), C(ROCA[i % 3]), { jitter: .14, rand: r, rot: E(0, i, 0) });
      b.shape('oct1', V(x, T + .12, z + .08), V(.1, .06, .06), C('#5f7a44'), { jitter: .2, rand: r });
    });
    // la antena en el pico del sur
    b.shape('box', V(.45, T - .02 + .56, -.45), V(.008, .14, .008), C('#d8d8d8')); b.shape('box', V(.45, T - .02 + .69, -.45), V(.02, .006, .02), C('#c8352e'));
    // la ciudad: manzanas de casas, unas torres de cristal y el río Santa Catarina seco con su pasto
    b.shape('box', V(0, T - .002, .08), V(2 * halfW(.14, .9), .014, .12), C('#c8bc98')); b.shape('box', V(0, T, .08), V(2 * halfW(.14, .9), .01, .04), C('#8fb8c0'));
    for (let x = -.66; x <= .66; x += .12) for (let z = .2; z <= .66; z += .12) { if (!inHex(x, z, .86) || r() < .35) continue; if (r() < .12) torre(b, x, z, .08, .16 + r() * .18, ['#8fb3c9', '#d8d4cc', '#a8c0d0'][Math.floor(r() * 3)]); else house(b, x, T, z, .08, .07, .05 + r() * .03, ['#e8dcc4', '#d8c8a8', '#f6d36b', '#fbf6ec'][Math.floor(r() * 4)], 0, r); }
    
    g.add(mesh(b)); return g;
  }

  // la Macroplaza y el Faro del Comercio: el prisma naranja con su láser, el Palacio Municipal sobre columnas, la Catedral y la explanada con fuentes
  function faroComercio(seed = 2612) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // la explanada larga, con sus camellones de pasto y árboles, y el espejo de agua
    b.shape('box', V(0, T - .002, 0), V(.46, .012, 1.4), C('#e6e0d2'));
    for (const s of [-1, 1]) { b.shape('box', V(s * .17, T, .05), V(.08, .012, 1.1), C('#7fae5a')); for (let z = -.45; z <= .55; z += .2) parkTree(b, s * .17, z, .75, r); }
    b.shape('box', V(0, T, .4), V(.16, .012, .3), C('#d8ccb2')); b.shape('box', V(0, T + .004, .4), V(.13, .012, .27), C('#6ab8d0'));
    for (let k = 0; k < 4; k++) b.shape('oct1', V(0, T + .03, .3 + k * .065), V(.012, .03, .012), C('#e8f4f8'), { sway: .6 });
    // el Faro del Comercio: prisma alto naranja, delgado, con su ranura
    b.shape('box', V(0, T, -.02), V(.05, .7, .11), C('#e8743a')); b.shape('box', V(.026, T + .05, -.02), V(.003, .6, .02), C('#b8542a'));
    // el Palacio Municipal: la caja de concreto levantada en columnas, al fondo
    b.shape('box', V(0, T - .001, -.55), V(.42, .012, .2), C('#d8d4cc'));
    for (const s of [-1, 1]) for (const f of [-1, 1]) b.shape('box', V(s * .15, T, -.55 + f * .06), V(.03, .1, .03), C('#b8b4ac'));
    b.shape('box', V(0, T + .1, -.55), V(.42, .1, .2), C('#c8c4bc')); for (let k = 0; k < 7; k++) b.shape('box', V(-.18 + k * .06, T + .13, -.449), V(.03, .04, .004), C('#5a6a7a'));
    // la Catedral amarilla y el Palacio de Gobierno rosado a los lados
    templo(b, -.45, .25, .75, Math.PI / 2, { col: '#f0d070', trim: '#d8b050', towers: 1, domeCol: '#e8c860', roof: '#d8b050' });
    b.shape('box', V(.47, T, .1), V(.2, .16, .3), C('#e8b8a0')); b.shape('box', V(.47, T + .16, .1), V(.21, .015, .31), C('#d8a890'));
    for (let k = 0; k < 5; k++) b.shape('cyl6', V(.36, T, -.02 + k * .06), V(.012, .15, .012), C('#f6e6d8'));
    b.shape('box', V(.36, T + .15, .1), V(.04, .04, .3), C('#e8c0a8'));
    tourists(b, r, 10, () => [(r() - .5) * .25, (r() - .5) * 1.1]);
    g.add(mesh(b));
    const lb = new Builder(); lb.shape('box', V(0, 0, .55), V(.008, .008, 1.1), C('#5aff6a'));
    const laser = mesh(lb); laser.position.set(0, T + .69, -.02); laser.castShadow = false; laser.userData.noOutline = true; g.add(laser);
    g.userData.update = t => { laser.rotation.y = t * .6; };
    return g;
  }

  // Parque Fundidora: los altos hornos de la vieja fundición convertidos en parque, con el lago
  function fundidora() {
    const g = tile(Array(6).fill('grass'), 2613, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2613);
    const AC = '#6a5a52', AC2 = '#8a6a5a';
    for (const [x, z] of [[-.25, -.3], [.1, -.35]]) { b.shape('cyl12', V(x, T, z), V(.09, .4, .09), C(AC)); b.shape('cyl12', V(x, T + .4, z), V(.06, .14, .06), C(AC2)); for (let k = 0; k < 3; k++) bar(b, V(x + .09, T + .1 + k * .1, z), V(x + .25, T + .05 + k * .08, z + .1), .02, AC2); }
    b.shape('box', V(.4, T, -.25), V(.18, .5, .14), C(AC)); for (let k = 0; k < 5; k++) b.shape('box', V(.4, T + .05 + k * .09, -.179), V(.15, .04, .004), C('#3a3a3a'));
    for (let k = 0; k < 2; k++) b.shape('cyl12', V(-.5 + k * .08, T, -.1), V(.025, .55, .025), C('#8a7a6a'));
    laguna(b, -.1, .3, .3, .15, { col: '#4fa0b8', shore: '#c8c0a8' });
    sembrar(b, r, 8, 'arbol', (x, z) => z > .05 && Math.hypot(x + .1, z - .3) > .35);
    tourists(b, r, 6, () => [(r() - .5) * .8, .05 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Grutas de García: el teleférico que sube a la boca de la cueva en el cerro, y las salas de estalactitas
  function grutasGarcia() {
    const g = tile(Array(6).fill('grass'), 2614, NORTE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2614);
    b.shape('ico2', V(-.15, T - .1, -.35), V(.6, .6, .4), C(ROCA[0]), { jitter: .06, rand: r });
    b.shape('ico1', V(-.1, T + .35, -.05), V(.1, .08, .05), C('#2a2420'));
    for (let i = 0; i < 4; i++) b.shape('cone4', V(-.15 + i * .03, T + .42, -.02), V(.01, .04, .01), C('#d8c8a8'), { rot: E(Math.PI, 0, 0) });
    const A = V(.5, T + .1, .45), B = V(-.05, T + .4, -.0);
    b.shape('box', V(A.x, T, A.z), V(.12, .1, .1), C('#e6e0d2'));
    bar(b, A, B, .004, '#3a3a3a');
    sembrar(b, r, 8, 'maguey', (x, z) => z > .3 && x < .35);
    g.add(mesh(b));
    const cb = new Builder(); cb.shape('box', V(0, -.05, 0), V(.05, .04, .04), C('#c8352e')); cb.shape('box', V(0, -.025, 0), V(.003, .03, .003), C('#3a3a3a'));
    const cab = mesh(cb); g.add(cab);
    g.userData.update = t => { const k = (Math.sin(t * .3) + 1) / 2; cab.position.lerpVectors(A, B, k); };
    return g;
  }

  // Cascada Cola de Caballo: el agua que cae en abanico como cola de caballo entre la vegetación de la sierra
  function colaCaballo() {
    const g = tile(Array(6).fill('grass'), 2615, SIERRA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2615);
    for (let i = 0; i < 5; i++) { const x = -.6 + i * .3; b.shape('ico1', V(x, T - .02, -.45), V(.2, .6, .2), C(ROCA[i % 3]), { jitter: .08, rand: r }); b.shape('oct1', V(x, T + .55, -.38), V(.15, .06, .1), C('#4f7a3a')); }
    for (let k = 0; k < 7; k++) { const t = k / 6; b.shape('box', V(-.06 + t * .12, T, -.3 + Math.abs(t - .5) * .04), V(.02, .55 - Math.abs(t - .5) * .15, .015), C(k % 2 ? '#dff4f8' : '#c8ecf4'), { rot: E(.1, 0, (t - .5) * .3), sway: .15 }); }
    laguna(b, 0, -.12, .22, .14, { col: '#4fb3c8', shore: '#8a8070' });
    b.shape('box', V(0, T - .002, .3), V(.1, .012, .5), C('#4fb3c8'));
    sembrar(b, r, 12, 'arbol', (x, z) => z > -.2 && Math.abs(x) > .2);
    tourists(b, r, 4, () => [(r() < .5 ? -1 : 1) * (.25 + r() * .1), .0]);
    g.add(mesh(b)); return g;
  }

  // Barrio Antiguo: las casas de sillar con sus portones, los faroles y la calle empedrada con terrazas
  function barrioAntiguo() {
    const g = tile(Array(6).fill('grass'), 2616, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2616);
    b.shape('box', V(0, T - .002, 0), V(.22, .012, 1.6), C('#a89a80'));
    for (const s of [-1, 1]) for (let z = -.65; z <= .65; z += .2) { const x = s * .25; if (!inHex(x, z, .9)) continue; const c = ['#e8d8b8', '#f2c84a', '#e8b4a0', '#7fb8e0', '#c8a888'][Math.floor(r() * 5)]; b.shape('box', V(x, T, z), V(.26, .14, .19), C(c)); b.shape('box', V(x - s * .131, T, z), V(.004, .1, .06), C('#5a3a2a')); b.shape('box', V(x - s * .131, T + .1, z), V(.004, .02, .07), C('#8a6a4a')); }
    for (let i = 0; i < 5; i++) { const z = -.5 + i * .25; b.shape('cyl6', V(.09, T, z), V(.004, .14, .004), C('#3a3a46')); b.shape('oct1', V(.09, T + .14, z), V(.012, .012, .012), C('#fff1b8')); }
    tourists(b, r, 8, () => [(r() - .5) * .14, (r() - .5) * 1.3]);
    g.add(mesh(b)); return g;
  }

  // Paseo Santa Lucía: el río de concreto con sus andadores, los puentes, las lanchas, los árboles y los edificios de la ciudad
  function santaLucia(seed = 2617) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // el canal: tramos que siguen una curva suave y no se salen de la loseta
    const P = []; for (let k = 0; k <= 12; k++) { const z = -.78 + k * .13; P.push([Math.sin(z * 2.2) * .15, z]); }
    for (let k = 0; k < P.length - 1; k++) {
      const [x0, z0] = P[k], [x1, z1] = P[k + 1]; if (!inHex((x0 + x1) / 2, (z0 + z1) / 2, .88)) continue;
      franja(b, x0, z0, x1, z1, .32, '#d8ccb2', { h: .014, y: T - .004 });
      franja(b, x0, z0, x1, z1, .16, '#3f9ab8', { h: .014, y: T - .002 });
      for (const s of [-1, 1]) bar(b, V(x0 + s * .085, T, z0), V(x1 + s * .085, T, z1), .012, '#b8ac94', .02);
    }
    // los puentes peatonales cruzando
    for (const k of [3, 8]) { const [x, z] = P[k]; b.shape('box', V(x, T + .03, z), V(.26, .015, .05), C('#e8e2d4')); for (const s of [-1, 1]) b.shape('box', V(x + s * .11, T, z), V(.015, .03, .04), C('#c8c0ae')); }
    // árboles en los andadores, y los edificios de cristal y ladrillo de cada lado
    for (let k = 1; k < P.length - 1; k++) for (const s of [-1, 1]) { const [x, z] = P[k]; if (k % 2 && inHex(x + s * .14, z, .86)) parkTree(b, x + s * .14, z, .6, r); }
    for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, z = -.6 + Math.floor(i / 2) * .28, x = Math.sin(z * 2.2) * .15 + s * (.36 + r() * .14); if (!inHex(x, z, .86)) continue; if (r() < .5) torre(b, x, z, .12, .2 + r() * .25, ['#8fb3c9', '#a8c0d0', '#d8d4cc'][Math.floor(r() * 3)]); else { b.shape('box', V(x, T, z), V(.16, .1 + r() * .06, .14), C(['#b8643a', '#d8c8a8', '#e8dcc4'][Math.floor(r() * 3)])); } }
    tourists(b, r, 8, () => { const [x, z] = P[1 + Math.floor(r() * 10)]; return [x + (r() < .5 ? -1 : 1) * .11, z + (r() - .5) * .1]; });
    g.add(mesh(b));
    const lb = new Builder(); lb.shape('box', V(0, 0, 0), V(.06, .03, .15), C('#fbf6ec')); lb.shape('box', V(0, .03, -.02), V(.055, .006, .09), C('#2f6fb5')); for (let k = 0; k < 3; k++) lb.shape('box', V(0, .03, -.04 + k * .03), V(.04, .012, .01), C(PEOPLE[k]));
    const boat = mesh(lb); g.add(boat);
    g.userData.update = t => { const z = Math.sin(t * .15) * .55, dz = .01; boat.position.set(Math.sin(z * 2.2) * .15, T + .008, z); boat.rotation.y = Math.atan2(Math.sin((z + dz) * 2.2) * .15 - Math.sin(z * 2.2) * .15, dz); };
    return g;
  }

  // Catedral de Monterrey: la catedral amarilla con su torre de campanario y la Macroplaza enfrente
  function catedral() {
    const g = tile(Array(6).fill('grass'), 2618, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2618);
    templo(b, 0, -.25, 1.5, 0, { col: '#f2d890', trim: '#e8c060', towers: 1, domeCol: '#e8b860' });
    b.shape('box', V(0, T - .002, .3), V(.9, .012, .4), C('#e6e0d2'));
    for (let i = 0; i < 4; i++) torre(b, -.6 + i * .4, -.6, .1, .2 + r() * .1, '#a8c0d0');
    tourists(b, r, 8, () => [(r() - .5) * .8, .2 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Puente de la Unidad: el puente atirantado blanco con su mástil inclinado, cruzando el ancho río Santa Catarina con su cauce de pasto
  function puenteUnidad(seed = 2619) {
    const g = tile(Array(6).fill('grass'), seed, NORTE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // el cauce: ancho, de grava, con el hilito de agua y matorral; corre a lo largo de x
    b.shape('box', V(0, T - .003, 0), V(2 * halfW(.2, .9), .014, .44), C('#c8b898'));
    franja(b, -.75, .04, -.2, -.04, .06, '#7fb8c8', { h: .012, y: T - .001 }); franja(b, -.2, -.04, .4, .05, .06, '#7fb8c8', { h: .012, y: T - .001 }); franja(b, .4, .05, .78, -.02, .06, '#7fb8c8', { h: .012, y: T - .001 });
    for (let i = 0; i < 14; i++) { const x = (r() - .5) * 1.4, z = (r() - .5) * .36; if (!inHex(x, z, .86) || Math.abs(x) < .06) continue; b.shape('oct1', V(x, T + .01, z), V(.03, .02, .03), C(['#8a9a5a', '#9aaa68'][i % 2])); }
    // los muros del cauce
    for (const s of [-1, 1]) b.shape('box', V(0, T, s * .23), V(2 * halfW(.23, .9), .03, .02), C('#d8d0c0'));
    // el tablero blanco del puente, cruzando en z, con pilas y coches
    b.shape('box', V(0, T + .07, 0), V(.12, .02, 1.5), C('#fbfbf8'));
    for (const z of [-.15, .15]) b.shape('box', V(0, T, z), V(.06, .07, .04), C('#e8e6e0'));
    for (const [z, c] of [[.35, '#c8352e'], [-.25, '#fbf6ec'], [.0, '#2f6fb5']]) { b.shape('box', V(z > 0 ? .025 : -.025, T + .09, z), V(.04, .025, .07), C(c)); b.shape('box', V(z > 0 ? .025 : -.025, T + .115, z), V(.035, .015, .04), C('#cfe6ee')); }
    // el mástil inclinado y sus tirantes en abanico
    const top = V(0, T + .7, -.08), base = V(0, T + .07, -.42);
    bar(b, base, top, .045, '#fbfbf8');
    for (let k = 0; k < 9; k++) { const f = .35 + k * .07, a = V(0, base.y + (top.y - base.y) * f, base.z + (top.z - base.z) * f); bar(b, a, V(0, T + .09, -.3 + k * .09), .005, '#e0e0dc'); }
    // las torres de San Pedro al fondo y las colonias del otro lado
    for (let i = 0; i < 5; i++) torre(b, -.55 + i * .26, -.48 - (i % 2) * .12, .1, .2 + r() * .25, ['#8fb3c9', '#a8c0d0', '#d8d4cc'][i % 3]);
    for (let x = -.6; x <= .6; x += .12) for (const z of [.36, .5]) if (inHex(x, z, .86) && Math.abs(x) > .1) house(b, x, T, z, .09, .08, .06, ['#e8dcc4', '#d8c8a8', '#f6d36b'][Math.floor(r() * 3)], 0, r);
    g.add(mesh(b)); return g;
  }

  // el Obispado: el palacio del obispo con su capilla barroca en lo alto de la loma, la bandera monumental ondeando y la ciudad abajo
  function obispado(seed = 2620) {
    const g = tile(Array(6).fill('grass'), seed, SIERRA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // la loma, con su cima plana para el palacio
    b.shape('ico2', V(-.05, T - .14, -.2), V(.62, .34, .5), C('#7a9a5a'), { jitter: .05, rand: r });
    b.shape('cyl12', V(-.05, T + .14, -.22), V(.3, .05, .24), C('#8aa868'));
    const Y = T + .19;
    // el palacio: cuerpo bajo de cantera, la capilla con portada barroca y espadaña, y su cupulita
    b.shape('box', V(.05, Y, -.28), V(.32, .09, .16), C('#e8d8b8')); b.shape('box', V(.05, Y + .09, -.28), V(.33, .012, .17), C('#c8b898'));
    for (let k = 0; k < 5; k++) b.shape('box', V(-.07 + k * .06, Y + .03, -.199), V(.025, .04, .004), C('#5a4a3a'));
    b.shape('box', V(-.18, Y, -.25), V(.12, .14, .14), C('#ecdcbc'));
    b.shape('box', V(-.18, Y + .02, -.179), V(.06, .1, .004), C('#d8b890')); b.shape('box', V(-.18, Y + .02, -.176), V(.03, .06, .004), C('#5a3a2a'));
    b.shape('box', V(-.18, Y + .14, -.25), V(.1, .05, .03), C('#ecdcbc')); b.shape('box', V(-.18, Y + .155, -.235), V(.025, .025, .004), C('#5a4a3a'));
    b.shape('cyl12', V(-.18, Y + .14, -.3), V(.04, .02, .04), C('#e8d8b8')); b.shape('ico1', V(-.18, Y + .16, -.3), V(.04, .03, .04), C('#e8c860'));
    // escalinata hacia la ciudad
    for (let i = 0; i < 6; i++) b.shape('box', V(-.05, T + .14 - i * .025, -.02 + i * .04), V(.07, .02, .04), C('#d8ccb2'));
    // la ciudad al pie: casas y algunas torres
    for (let x = -.66; x <= .66; x += .11) for (let z = .2; z <= .66; z += .11) { if (!inHex(x, z, .86) || r() < .25) continue; if (r() < .1) torre(b, x, z, .08, .15 + r() * .15, '#a8c0d0'); else house(b, x, T, z, .08, .07, .06, ['#e8dcc4', '#d8c8a8', '#f6d36b', '#fbf6ec'][Math.floor(r() * 4)], 0, r); }
    // asta monumental en la cima
    b.shape('box', V(.32, T + .12, -.05), V(.07, .03, .07), C('#d8ccb2'));
    b.shape('cyl12', V(.32, T + .15, -.05), V(.01, .55, .01), C('#d8dce2'));
    g.add(mesh(b));
    const fb = new Builder(); for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) fb.shape('box', V(.06 + k * .12, -j * .05, 0), V(.12, .05, .004), C(['#2a8a4a', '#fbf6ec', '#c8352e'][k]), { sway: 1.4 });
    fb.shape('box', V(.18, -.05, .003), V(.03, .03, .002), C('#a87a3a'));
    const flag = mesh(fb); flag.position.set(.32, T + .69, -.05); g.add(flag);
    g.userData.update = t => { flag.rotation.y = Math.sin(t * .4) * .4; };
    return g;
  }

  // Potrero Chico: las paredes de caliza verticales donde escalan, el cañón y el camino de entrada
  function potreroChico() {
    const g = tile(Array(6).fill('grass'), 2621, NORTE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2621);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -.6 + i * .24, x = s * (.3 + r() * .05); if (!inHex(x, z, .85)) continue; b.shape('box', V(x, T, z), V(.12, .55 + r() * .15, .25), C(ROCA[i % 3]), { rot: E(0, 0, s * -.05) }); b.shape('box', V(x + s * .02, T + .2, z), V(.125, .015, .252), C('#7a7068')); }
    b.shape('box', V(0, T - .002, 0), V(.18, .012, 1.4), C('#c8b898'));
    for (const [x, z, y] of [[-.24, -.2, .3], [.24, .1, .4], [-.24, .3, .2]]) { bar(b, V(x, T + .6, z), V(x, T, z), .003, '#f2c230'); person(b, x + (x < 0 ? .015 : -.015), T + y, z, PEOPLE[Math.floor(r() * 8)]); }
    sembrar(b, r, 6, 'maguey', (x, z) => Math.abs(x) < .1 && r() < .5);
    g.add(mesh(b)); return g;
  }

  // Chipinque: la sierra de pinos y encinos, la carretera que sube en curvas, el mirador de piedra y la ciudad allá abajo
  function chipinque(seed = 2622) {
    const g = tile(Array(6).fill('forest'), seed, { forest: { top: '#6f8a50', side: '#5a7044' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // la sierra sube hacia atrás: dos lomas y las peñas de caliza
    b.shape('ico2', V(-.05, T - .15, -.32), V(.62, .34, .36), C('#6a8a4a'), { jitter: .06, rand: r });
    for (const [x, z, h] of [[-.4, -.55, .3], [.15, -.6, .26], [.42, -.45, .2]]) b.shape('ico1', V(x, T + h * .5, z), V(.12, h * .5, .1), C(ROCA[Math.floor(r() * 3)]), { jitter: .2, rand: r });
    // el mirador de piedra con su barandal, en la orilla
    const mx = .35, mz = .25;
    b.shape('cyl12', V(mx, T, mz), V(.14, .04, .1), C('#b8a888')); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI + .2; b.shape('box', V(mx + Math.cos(a) * .13, T + .04, mz + Math.sin(a) * .09), V(.006, .04, .006), C('#5a4a3a')); }
    bar(b, V(mx - .13, T + .08, mz + .02), V(mx + .13, T + .08, mz + .02), .006, '#5a4a3a');
    // pinos y encinos mezclados, y ciclistas
    sembrar(b, r, 16, 'pino', (x, z) => Math.hypot(x - mx, z - mz) > .2 && z < .45);
    sembrar(b, r, 8, 'arbol', (x, z) => Math.hypot(x - mx, z - mz) > .2 && z < .5, .8);
    for (let i = 0; i < 3; i++) { const x = .2 - i * .12, z = .45 - i * .03; b.shape('box', V(x, T + .012, z), V(.006, .02, .05), C('#2a2a2a')); person(b, x, T + .02, z, PEOPLE[i]); }
    // la ciudad allá abajo, en la orilla de enfrente: techitos y torres chiquitas
    for (let x = -.6; x <= .6; x += .07) for (let z = .55; z <= .75; z += .07) { if (!inHex(x, z, .88)) continue; if (r() < .15) torre(b, x, z, .05, .08 + r() * .1, '#a8c0d0'); else b.shape('box', V(x, T, z), V(.05, .03, .05), C(['#e8dcc4', '#d8c8a8', '#c8553d'][Math.floor(r() * 3)])); }
    tourists(b, r, 4, () => [mx + (r() - .5) * .15, mz + (r() - .5) * .1]);
    g.add(mesh(b)); return g;
  }

  // Santiago: la parroquia de Santiago Apóstol, la plaza con kiosco, las casas con portal y la sierra de fondo
  function santiago(seed = 2623) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // la sierra de fondo: lomas verdes con peñas
    b.shape('ico2', V(0, T - .1, -.56), V(.56, .26, .14), C('#6f8a50'), { jitter: .06, rand: r });
    for (const [x, h] of [[-.45, .24], [-.15, .3], [.3, .26]]) b.shape('ico1', V(x * .8, T + h * .4, -.56), V(.1, h * .5, .08), C(ROCA[Math.floor(r() * 3)]), { jitter: .2, rand: r });
    // la parroquia blanca de una torre, con su atrio
    templo(b, 0, -.3, 1, 0, { col: '#fbf6ec', trim: '#e0d0b0', towers: 1, domeCol: '#c8553d' });
    b.shape('box', V(0, T - .002, -.05), V(.34, .012, .12), C('#e6dcc6'));
    // la plaza: kiosco, jardín y bancas
    b.shape('box', V(0, T - .001, .2), V(.5, .012, .3), C('#88b060'));
    b.shape('cyl12', V(0, T, .2), V(.1, .03, .1), C('#e6dcc6')); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('cyl6', V(Math.cos(a) * .08, T + .03, .2 + Math.sin(a) * .08), V(.006, .09, .006), C('#fbf6ec')); } b.shape('cone8', V(0, T + .12, .2), V(.11, .06, .11), C('#3a8f6a'));
    for (const [x, z] of [[-.19, .1], [.19, .1], [-.19, .3], [.19, .3]]) parkTree(b, x, z, .75, r);
    // las casas con portal de arcos en los lados de la plaza
    for (const s of [-1, 1]) { const x = s * .45; b.shape('box', V(x, T, .0), V(.18, .12, .44), C(s < 0 ? '#f2e2c4' : '#e8c8a0')); b.shape('box', V(x, T + .12, .0), V(.19, .014, .45), C('#c8553d')); for (let k = 0; k < 5; k++) { b.shape('box', V(x - s * .095, T, -.18 + k * .09), V(.016, .08, .016), C('#fbf6ec')); } b.shape('box', V(x - s * .095, T + .08, .0), V(.02, .03, .42), C('#fbf6ec')); }
    casitas(b, r, -.7, .55, .7, .55, { side: -1 });
    tourists(b, r, 8, () => [(r() - .5) * .5, .05 + r() * .35]);
    g.add(mesh(b)); return g;
  }

  // Cañón de Matacanes: el río turquesa entre paredes de roca, con la gente brincando a las pozas y rapeleando
  function matacanes() {
    const g = tile(['grass', 'water', 'grass', 'grass', 'water', 'grass'], 2624, SIERRA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2624);
    barranca(b, -1, .22, .35, ROCA); barranca(b, 1, .22, .35, ROCA);
    for (let i = 0; i < 3; i++) { const z = -.4 + i * .35; b.shape('cyl12', V(0, WY + .002, z), V(.12, .01, .1), C('#3fc8d8')); }
    for (const [x, z, y] of [[-.18, -.2, .25], [.18, .2, .3]]) { bar(b, V(x, T + .35, z), V(x, T, z), .003, '#f2c230'); person(b, x, T + y, z, '#e8433a'); }
    person(b, .05, T + .2, .0, '#f2c230');
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = s * (.4 + r() * .3), z = (r() - .5) * 1.2; if (inHex(x, z, .86)) b.shape('oct1', V(x, T + .37, z), V(.08, .04, .08), C('#4f7a3a')); }
    g.add(mesh(b)); return g;
  }

  // Presa La Boca: el embalse entre los cerros, la cortina de concreto, los muelles, las casas de fin de semana y los veleros
  function presaBoca(seed = 2625) {
    const E6 = ['water', 'water', 'water', 'water', 'grass', 'grass'];
    const g = tile(E6, seed, SIERRA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed), K = terreno(E6, seed, T);
    // los cerros de la sierra detrás de las casas
    for (const [x, z, s] of [[.4, -.45, .2], [.15, -.55, .16], [.58, -.18, .14]]) if (inHex(x, z, .9 - s)) { b.shape('ico2', V(x, T - .06, z), V(s * 1.2, s * 1.2, s), C('#6a8a4a'), { jitter: .1, rand: r }); b.shape('ico1', V(x, T + s * .6, z), V(s * .5, s * .5, s * .45), C(ROCA[0]), { jitter: .2, rand: r }); }
    // la cortina: muro de concreto curvo en la orilla del agua, con su vertedor
    const [cx, cz] = K.cerca(['grass'], ['water'], .02, .1, { cx: -.6, cz: -.5 });
    for (let k = 0; k < 6; k++) { const a = -.6 + k * .2, x = cx + Math.sin(a) * .1, z = cz + Math.cos(a) * .1 - .1; b.shape('box', V(x, WY - .02, z), V(.06, T - WY + .06, .04), C('#d8d4cc'), { rot: E(0, a, 0) }); }
    // las casas de fin de semana con su muelle que sí llega al agua
    for (const [x, z] of K.pts(['grass'], 4, r, { sep: .2, m: .82 }).filter(p => !K.lejos(p[0], p[1], ['water'], .2) && K.lejos(p[0], p[1], ['water'], .06))) {
      house(b, x, T, z, .13, .1, .08, ['#e8dcc4', '#fbf6ec', '#f6d36b', '#c8b498'][Math.floor(r() * 4)], 0, r);
      let wx = x, wz = z; for (let k = 0; k < 10 && !K.es(wx, wz, ['water']); k++) wz += .03;
      if (K.es(wx, wz, ['water'])) { b.shape('box', V(x, T - .01, (z + .06 + wz + .08) / 2), V(.035, .012, wz + .08 - z - .06), C('#a0703f')); b.shape('box', V(x + .05, WY + .01, wz + .06), V(.03, .015, .07), C('#fbf6ec')); }
    }
    for (const [x, z] of K.pts(['grass'], 6, r, { sep: .1, aparte: ['water'], d: .08 })) parkTree(b, x, z, .7, r);
    g.add(mesh(b));
    const boats = [0, 1, 2].map(i => { const vb = new Builder(); vb.shape('box', V(0, 0, 0), V(.03, .02, .09), C('#fbf6ec')); vb.shape('box', V(0, .02, 0), V(.004, .12, .004), C('#5a4632')); vb.shape('cone4', V(0, .03, .015), V(.004, .1, .05), C(['#fbf6ec', '#e8433a', '#2fa3d9'][i])); const m = mesh(vb); g.add(m); return m; });
    g.userData.update = t => boats.forEach((m, i) => { const a = t * .1 + i * 2.1; m.position.set(-.05 + Math.cos(a) * .3, WY + .01, .3 + Math.sin(a) * .2); m.rotation.y = -a; });
    return g;
  }

  return {
    cabrito, glorias, asado, rancho, beisbol, elotes,
    cerroSilla, faroComercio, fundidora, grutasGarcia, colaCaballo, barrioAntiguo, santaLucia, catedral,
    puenteUnidad, obispado, potreroChico, chipinque, santiago, matacanes, presaBoca,
  };
});
