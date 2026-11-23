// Chiapas: medianos y pro. Se registra como «chis».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, house, palm, coffee, ceiba, bigLeaf, monkey, macaw } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const SELVA = { grass: { top: '#4f9a44', side: '#3f7a36' } };
const ALTOS = { grass: { top: '#7fa862', side: '#5f8a4a' } };
const PIEDRA = '#c8c0a8', PIEDRA2 = '#b4ac94';
const TEXTIL = ['#d42a6a', '#2f4ab8', '#3a9a6a', '#f2c230', '#9b2a9b', '#e8433a'];

registrar('chis', ctx => {
  const { tile, mesh, T } = ctx;
  const { prismaPoly, recorteHex, franja, parkTree, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, volcan, laguna, estatua, lancha, sembrar, barranca } = estadoKit(T);
  const WY = T * .35;
  const selva = (b, r, n, keep) => { for (let i = 0; i < n * 3 && n > 0; i++) { const x = (r() - .5) * 1.8, z = (r() - .5) * 1.6; if (!inHex(x, z, .88) || !keep(x, z)) continue; n--; (i % 3 ? ceiba : bigLeaf)(b, x, T, z, .9 + r() * .3, r); } };
  // escalones de agua turquesa (Agua Azul): terrazas con su borde blanco de travertino
  const terrazasAgua = (b, n, x0, z0, dz, w) => { for (let i = 0; i < n; i++) { const z = z0 + i * dz, y = T + (n - 1 - i) * .05; b.shape('box', V(x0, T, z), V(w, y - T + .02, Math.abs(dz) + .01), C('#c8c0a8')); b.shape('box', V(x0, y + .02, z), V(w - .03, .006, Math.abs(dz) - .02), C(['#3fc8d8', '#5fd8e0', '#2fb8d0'][i % 3])); b.shape('box', V(x0, y - .02, z + dz / 2), V(w - .02, .045, .012), C('#e8f6f8'), { sway: .2 }); } };

  // ================= MEDIANOS =================

  // finca cafetalera de altura: la casa grande de madera, los cafetos en la ladera y los patios de secado
  function finca(seed = 1701) {
    const g = tile(Array(6).fill('grass'), seed, ALTOS, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(-.25, T, -.42), V(.42, .16, .18), C('#fbf6ec')); b.gable(-.25, T + .16, -.42, .46, .22, .1, C('#c8352e'), 0);
    for (let k = 0; k < 5; k++) b.shape('box', V(-.42 + k * .085, T, -.325), V(.012, .14, .012), C('#8a5a3a'));
    b.shape('box', V(.35, T - .002, -.35), V(.36, .012, .3), C('#d8d0c0')); b.shape('box', V(.35, T + .006, -.35), V(.32, .006, .26), C('#8a5a2a'));
    for (let i = 0; i < 26; i++) { const x = (r() - .5) * 1.6, z = -.1 + r() * .8; if (inHex(x, z, .86)) coffee(b, x, T, z, 1, r); }
    for (let i = 0; i < 4; i++) { const x = (r() - .5) * 1.2, z = .1 + r() * .5; if (inHex(x, z, .8)) { b.shape('trunk', V(x, T, z), V(.016, .2, .016), C('#6e5640')); b.shape('oct1', V(x, T + .23, z), V(.12, .05, .12), C('#3f7a3a')); } }
    people(b, 3, r, i => [[.2, -.2, true], [-.1, .3, true], [.4, .3, true]][i]);
    g.add(mesh(b)); return g;
  }

  // ámbar de Simojovel: la mina en la ladera, la mesa del pulidor y las piezas de ámbar color miel
  function ambar(seed = 1702) {
    const g = tile(Array(6).fill('grass'), seed, ALTOS, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('ico2', V(-.3, T - .05, -.4), V(.45, .3, .3), C('#8a7a5a')); b.shape('box', V(-.25, T, -.2), V(.1, .1, .04), C('#2a2420'));
    for (const s of [-1, 1]) b.shape('box', V(-.25 + s * .06, T, -.19), V(.015, .12, .015), C('#8a6a4a')); b.shape('box', V(-.25, T + .12, -.19), V(.14, .015, .02), C('#8a6a4a'));
    b.shape('box', V(.3, T, .1), V(.3, .06, .16), C('#a0703f'));
    for (let k = 0; k < 10; k++) b.shape('ico0', V(.18 + (k % 5) * .06, T + .07, .05 + Math.floor(k / 5) * .08), V(.016, .014, .016), C(['#f2a020', '#e88a10', '#f8c040'][k % 3]));
    b.shape('cyl12', V(.3, T + .06, .1), V(.03, .02, .03), C('#8a8a8a'));
    casa(b, .35, T, .5, .26, .16, .1, '#fbf6ec', { rot: Math.PI, wins: 2, roof: '#a8432e' });
    people(b, 3, r, i => [[.3, .22], [-.2, -.1, true], [.0, .3]][i]);
    sembrar(b, r, 6, 'arbol', (x, z) => x < -.3 && z > 0);
    g.add(mesh(b)); return g;
  }

  // telar de cintura (Zinacantán): las tejedoras en el patio con sus telares atados al poste, y los huipiles bordados de flores
  function telarCintura(seed = 1703) {
    const g = tile(Array(6).fill('grass'), seed, EARTH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.15, T, -.45, .5, .18, .12, '#fbf6ec', { rot: 0, wins: 2, roof: '#a8432e' });
    for (let i = 0; i < 4; i++) { const x = -.45 + i * .28; b.shape('box', V(x, T, -.15), V(.02, .16, .02), C('#6e5640')); b.shape('box', V(x, T + .03, -.02), V(.12, .004, .2), C(TEXTIL[i]), { rot: E(.4, 0, 0) }); for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (k - 1) * .03, T + .05, -.02), V(.012, .006, .012), C(TEXTIL[(i + k + 2) % 6])); person(b, x, T, .1, TEXTIL[(i + 3) % 6]); }
    for (const x of [-.5, .5]) b.shape('box', V(x, T, .45), V(.012, .22, .012), C('#6e5640'));
    b.shape('box', V(0, T + .21, .45), V(1, .004, .004), C('#d9c8a8'));
    for (let i = 0; i < 6; i++) { b.shape('box', V(-.38 + i * .15, T + .1, .45), V(.11, .12, .006), C(TEXTIL[i]), { sway: .3 }); for (let k = 0; k < 3; k++) b.shape('oct1', V(-.38 + i * .15 + (k - 1) * .03, T + .14, .455), V(.012, .012, .004), C(TEXTIL[(i + k + 1) % 6]), { sway: .3 }); }
    g.add(mesh(b)); return g;
  }

  // la marimba en el parque: los marimbistas tocando bajo el kiosko y las parejas bailando
  function marimba(seed = 1704) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('cyl12', V(0, T, -.2), V(.22, .04, .22), C('#e6dcc6'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('cyl6', V(Math.cos(a) * .18, T + .04, -.2 + Math.sin(a) * .18), V(.007, .16, .007), C('#fbf6ec')); }
    b.shape('cone8', V(0, T + .2, -.2), V(.22, .08, .22), C('#c8352e'));
    b.shape('box', V(0, T + .1, -.2), V(.26, .02, .06), C('#8a5a2a')); for (let k = 0; k < 12; k++) b.shape('box', V(-.12 + k * .022, T + .12, -.2), V(.016, .004, .05 - k * .002), C('#c8945a'));
    for (const s of [-1, 1]) b.shape('box', V(s * .12, T + .04, -.2), V(.008, .06, .04), C('#8a5a2a'));
    for (let i = 0; i < 4; i++) person(b, -.12 + i * .08, T + .04, -.27, '#fbf6ec');
    for (let i = 0; i < 6; i++) { const a = r() * Math.PI * 2; person(b, Math.cos(a) * .3, T, .2 + Math.sin(a) * .2, PEOPLE[i]); }
    sembrar(b, r, 6, 'arbol', (x, z) => Math.hypot(x, z - .1) > .45);
    g.add(mesh(b)); return g;
  }

  // invernaderos de flores (Zinacantán): los invernaderos de plástico llenos de flores y las mujeres con su atuendo morado
  function floresZina(seed = 1705) {
    const g = tile(Array(6).fill('grass'), seed, ALTOS, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (const [x, z] of [[-.35, -.3], [.25, -.35], [-.2, .2]]) { b.shape('box', V(x, T, z), V(.36, .1, .22), C('#eef2ee')); b.gable(x, T + .1, z, .36, .23, .08, C('#f6f9f6'), 0); for (let k = 0; k < 6; k++) b.shape('box', V(x - .14 + k * .055, T + .003, z + .1), V(.04, .03, .02), C(['#e84a8a', '#f2c230', '#9b59b6', '#e8433a', '#fbf6ec'][k % 5])); }
    for (let i = 0; i < 3; i++) { person(b, .3 + i * .08, T, .2, '#7a2a8a'); b.shape('box', V(.3 + i * .08, T + .03, .21), V(.03, .015, .002), C('#e84a8a')); }
    for (let k = 0; k < 4; k++) b.shape('cyl12', V(.4, T, .4 + k * .0), V(.03, .06, .03), C('#3a8a5a'));
    sembrar(b, r, 4, 'pino', (x, z) => z > .45 && x < .2);
    g.add(mesh(b)); return g;
  }

  // los parachicos de Chiapa de Corzo: bailando con su máscara de madera, el tocado de ixtle y el chinchín
  function parachicos(seed = 1706) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    templo(b, 0, -.55, .7, 0, { col: '#fbf6ec', trim: '#c8352e', towers: 1, domeCol: '#c8553d' });
    tourists(b, r, 10, () => { const a = r() * Math.PI * 2; return [Math.cos(a) * (.45 + r() * .1), Math.sin(a) * (.35 + r() * .1)]; });
    g.add(mesh(b));
    const ds = [];
    for (let i = 0; i < 6; i++) { const db = new Builder(); db.shape('cone8', V(0, 0, 0), V(.025, .07, .025), C('#1f1f26')); db.shape('box', V(0, .03, .015), V(.04, .02, .004), C(TEXTIL[i % 6])); db.shape('oct1', V(0, .08, 0), V(.016, .018, .016), C('#f0d8b0')); db.shape('ico1', V(0, .1, 0), V(.03, .03, .03), C('#e8c860')); for (let k = 0; k < 4; k++) db.shape('box', V(0, .08 - k * .01, -.02), V(.04, .004, .004), C('#e8c860'), { sway: 1 }); db.shape('cyl12', V(.03, .05, 0), V(.012, .025, .012), C('#e8433a')); const m = mesh(db); g.add(m); ds.push(m); }
    g.userData.update = t => ds.forEach((m, i) => { const a = i / 6 * Math.PI * 2 + t * .2; m.position.set(Math.cos(a) * .22, T + Math.abs(Math.sin(t * 6 + i)) * .015, .05 + Math.sin(a) * .16); m.rotation.y = -a + Math.sin(t * 3 + i) * .5; });
    return g;
  }

  // ================= PRO =================

  // Cañón del Sumidero: las paredes de roca altísimas y lisas con su selva arriba, el río verde con las lanchas de turistas, la cascada del Árbol de Navidad con su musgo y los cocodrilos en la orilla
  function sumidero(seed = 1711) {
    const g = tile(['grass', 'water', 'grass', 'grass', 'water', 'grass'], seed, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const RO = ['#9a9080', '#8a8070', '#a89e8e'], H = .5, X0 = .27;
    // el río verde jade en el fondo
    b.shape('box', V(0, T - .002, 0), V(X0 * 2 + .02, .014, 1.7), C('#4f8a6a'));
    for (const s of [-1, 1]) {
      const x0 = X0 + (s > 0 ? .02 : 0);
      prismaPoly(b, recorteHex(.96, s, x0), T, T + H, '#5f8a44', RO[0]);
      // la cara: franjas verticales de roca más clara y oscura, chorreaduras y repisas con matas
      for (let z = -.7; z <= .7; z += .07) { const q = Math.sin(z * 53 + s * 3); if (halfW(z, .96) - x0 < .04) continue; b.shape('box', V(s * (x0 - .002), T + .02, z), V(.006, H * (.55 + .4 * Math.abs(q)), .03 + .02 * Math.abs(q)), C(RO[1 + (q > 0 ? 1 : 0)])); }
      for (let k = 0; k < 6; k++) { const z = -.6 + k * .24 + s * .05, y = T + .12 + ((k * 7 + (s > 0 ? 3 : 0)) % 5) * .08; if (halfW(z, .96) - x0 < .05) continue; b.shape('oct1', V(s * (x0 + .005), y, z), V(.025, .018, .05), C('#5f8a44')); }
      // la selva en la orilla de arriba
      for (let z = -.7; z <= .7; z += .1) { const w = halfW(z, .96) - x0; if (w < .08) continue; b.shape('oct1', V(s * (x0 + .05 + w * .2), T + H - .005, z), V(.07, .035, .07), C(['#4f8a3a', '#5a9a44', '#3f7a30'][Math.round(z * 10 + 10) % 3])); }
    }
    // la cascada del Árbol de Navidad: el agua que cae por los conos de musgo verde, como un pino
    const cz = .25, cx = -X0 + .005;
    for (let k = 0; k < 5; k++) b.shape('cone8', V(cx + .02, T + .08 + k * .09, cz), V(.025 + (4 - k) * .014, .1, .03 + (4 - k) * .01), C(['#5f9a4a', '#4f8a3a'][k % 2]), { rot: E(Math.PI, 0, 0) });
    for (let k = 0; k < 3; k++) b.shape('box', V(cx + .012, T + .02, cz - .03 + k * .03), V(.006, H - .05, .012), C(k % 2 ? '#e8f6f8' : '#cfeef2'), { sway: .15 });
    b.shape('oct1', V(cx + .05, T + .01, cz), V(.05, .015, .07), C('#f4fbfc'), { sway: .5 });
    // las lanchas largas con los turistas de chaleco naranja
    for (const [x, z, a] of [[.06, -.35, .05], [-.06, .05, -.05], [.05, .5, .02]]) { b.shape('box', V(x, WY + .01, z), V(.06, .022, .2), C(['#fbf6ec', '#e8433a', '#2f6fb5'][Math.floor(r() * 3)]), { rot: E(0, a, 0) }); for (let k = 0; k < 4; k++) b.shape('oct1', V(x, WY + .035, z - .07 + k * .045), V(.012, .012, .012), C('#f2a030')); b.shape('box', V(x, WY + .022, z + .07), V(.06, .004, .05), C('#2a2a2a'), { rot: E(0, a, 0) }); }
    // un cocodrilo asoleándose en la piedrita de la orilla y los cormoranes
    b.shape('ico1', V(X0 - .03, WY, -.1), V(.04, .02, .05), C('#8a8070'));
    b.shape('box', V(X0 - .03, WY + .02, -.1), V(.018, .012, .09), C('#4a5a3a'), { rot: E(0, .3, 0) });
    for (let k = 0; k < 4; k++) b.shape('box', V((r() - .5) * .3, T + .25 + r() * .15, (r() - .5) * 1), V(.05, .004, .012), C('#2a2a2a'), { rot: E(0, r() * 3, .2) });
    g.add(mesh(b)); return g;
  }

  // Palenque: el Templo de las Inscripciones con su escalinata, y el Palacio con su torre, en la selva
  function palenque() {
    const g = tile(Array(6).fill('grass'), 1712, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1712);
    let w = .44, y = T;
    for (let i = 0; i < 8; i++) { b.shape('box', V(-.25, y, -.3), V(w, .05, w * .75), C(i % 2 ? PIEDRA2 : PIEDRA)); y += .05; w *= .92; }
    b.shape('box', V(-.25, y, -.3), V(.24, .1, .12), C('#d8d0b8')); for (let k = 0; k < 5; k++) b.shape('box', V(-.33 + k * .04, y + .02, -.238), V(.022, .06, .004), C('#3a3028'));
    b.shape('box', V(-.25, y + .1, -.3), V(.22, .04, .1), C('#a8a088'));
    bar(b, V(-.25, T, -.3 + .165 + .06), V(-.25, y, -.3 + .06), .08, '#ddd4bc', .02);
    // el Palacio y su torre de cuatro pisos
    b.shape('box', V(.3, T, .2), V(.44, .1, .36), C(PIEDRA2)); b.shape('box', V(.3, T + .1, .2), V(.4, .08, .3), C(PIEDRA));
    for (let k = 0; k < 6; k++) b.shape('box', V(.12 + k * .07, T + .12, .351), V(.035, .05, .004), C('#3a3028'));
    for (let k = 0; k < 4; k++) b.shape('box', V(.42, T + .18 + k * .06, .1), V(.08 - k * .008, .06, .08 - k * .008), C(k % 2 ? PIEDRA2 : PIEDRA));
    b.shape('cone4', V(.42, T + .42, .1), V(.06, .05, .06), C('#a8a088'));
    selva(b, r, 10, (x, z) => Math.hypot(x + .25, z + .3) > .35 && Math.hypot(x - .3, z - .2) > .32);
    tourists(b, r, 6, () => [(r() - .5) * .5, .0 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Cascadas de Agua Azul: el río que baja en muchas terrazas anchas de travertino blanco con pozas turquesa, las cortinas de agua, los puestos de la orilla y la selva
  function aguaAzul(seed = 1713) {
    const g = tile(Array(6).fill('grass'), seed, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const AG = ['#3fc8d8', '#5fd8e0', '#2fb8d0', '#4fd0dc'], TR = '#f2ece0';
    // las terrazas: anchas, de bordes curvos que se enciman, bajando de atrás hacia adelante
    const N = 6, P = [];
    for (let i = 0; i < N; i++) { const z = -.62 + i * .23, x = Math.sin(i * .9) * .06, y = T + (N - 1 - i) * .045, w = .34 + (i % 2) * .06; P.push([x, z, y, w]); }
    P.forEach(([x, z, y, w], i) => {
      const ro = E(0, (i % 2 ? .18 : -.15), 0);
      b.shape('cyl12', V(x, T, z), V(w, y - T + .012, .13), C(TR), { rot: ro });
      b.shape('cyl12', V(x, y + .008, z - .005), V(w - .03, .008, .1), C(AG[i % 4]), { rot: ro });
      b.shape('cyl12', V(x - .05, y + .011, z - .02), V(w * .35, .006, .04), C('#8ae8ec'));
      if (i < N - 1) {
        const ny = P[i + 1][2], fz = z + .12;
        for (let k = 0; k < 6; k++) { const fx = x - w * .7 + (k + .5) * w * 1.4 / 6; b.shape('box', V(fx, ny + .01, fz), V(w * 1.4 / 6 - .012, y - ny + .005, .014), C(k % 2 ? '#f0fafc' : '#d0f0f4'), { sway: .15 }); }
        b.shape('oct1', V(x, ny + .016, fz + .035), V(w * .8, .012, .03), C('#f4fbfc'), { sway: .5 });
      }
    });
    // los bañistas en la poza de abajo y los que miran desde las piedras
    const [lx, lz, ly] = P[N - 1]; for (let k = 0; k < 3; k++) b.shape('oct1', V(lx - .1 + k * .1, ly + .016, lz + .02), V(.012, .012, .012), C('#c68a5a'));
    // los puestos de la orilla con sus techos de lámina y la selva alta
    for (let k = 0; k < 3; k++) { const x = -.58, z = -.2 + k * .2; if (!inHex(x, z, .86)) continue; b.shape('box', V(x, T, z), V(.1, .06, .12), C('#c8a070')); b.shape('box', V(x, T + .09, z), V(.13, .006, .15), C(['#2f6fb5', '#c8352e', '#3a9a6a'][k])); for (const f of [-1, 1]) b.shape('box', V(x + .06, T, z + f * .06), V(.006, .09, .006), C('#5a5a5a')); }
    selva(b, r, 16, (x, z) => Math.abs(x) > .44 && !(x < -.5 && z > -.3 && z < .3));
    tourists(b, r, 5, () => [-.45 + (r() - .5) * .1, (r() - .5) * .5]);
    g.add(mesh(b)); return g;
  }

  // Misol-Ha: la cascada sola de 35 metros cayendo a su poza redonda, con la cueva detrás
  function misolHa() {
    const g = tile(Array(6).fill('grass'), 1714, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1714);
    for (let i = 0; i < 7; i++) { const a = Math.PI * (1.15 + i / 6 * .7), x = Math.cos(a) * .48, z = Math.sin(a) * .4 - .05; b.shape('box', V(x, T, z), V(.2, .6, .12), C(['#7a7062', '#6a6458'][i % 2]), { rot: E(0, -a + Math.PI / 2, 0) }); b.shape('oct1', V(x, T + .6, z), V(.12, .05, .08), C('#3f7a3a')); }
    b.shape('box', V(0, T, -.42), V(.06, .58, .02), C('#dff4f8'), { sway: .15 });
    laguna(b, 0, -.15, .3, .22, { col: '#3f9fb0', shore: '#8a8070' });
    for (let i = 0; i < 4; i++) b.shape('oct1', V((r() - .5) * .2, T + .01, -.3 + r() * .05), V(.04, .02, .03), C('#f4fbfc'));
    selva(b, r, 8, (x, z) => z > .2);
    tourists(b, r, 4, () => [(r() - .5) * .5, .15 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Lagos de Montebello: las lagunas de distintos colores entre el bosque de pinos
  function montebello() {
    const g = tile(Array(6).fill('forest'), 1715, { forest: { top: '#6f9a55', side: '#5a8044' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1715);
    const lakes = [[-.3, -.25, .2, .15, '#2fb8c8'], [.25, -.3, .16, .12, '#1a6aa0'], [.1, .2, .22, .16, '#3fd0b0'], [-.4, .3, .13, .1, '#5a9a8a']];
    for (const [x, z, rx, rz, c] of lakes) laguna(b, x, z, rx, rz, { col: c, shore: '#c9b896' });
    for (let i = 0; i < 34; i++) { const x = (r() - .5) * 1.8, z = (r() - .5) * 1.6; if (inHex(x, z, .9) && lakes.every(([lx, lz, rx, rz]) => ((x - lx) / (rx + .06)) ** 2 + ((z - lz) / (rz + .06)) ** 2 > 1)) fir(b, x, T, z, .7 + r() * .3, r); }
    lancha(b, .1, T + .008, .2, .4, '#c8a060');
    g.add(mesh(b)); return g;
  }

  // Catedral de San Cristóbal: la fachada amarilla con relieves rojos y blancos, frente a la plaza
  function catedralSanCristobal() {
    const g = tile(Array(6).fill('grass'), 1716, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1716);
    templo(b, 0, -.25, 1.5, 0, { col: '#f2c230', trim: '#c8352e', towers: 1, domeCol: '#c8352e', roof: '#a8432e' });
    for (let j = 0; j < 4; j++) for (let k = 0; k < 5; k++) b.shape('box', V(-.14 + k * .07, T + .05 + j * .07, -.25 + .048), V(.02, .04, .004), C(j % 2 ? '#fbf6ec' : '#c8352e'));
    b.shape('box', V(0, T - .002, .3), V(.9, .012, .4), C('#ddd2bc'));
    casitas(b, r, -.75, .6, .75, .6, { side: -1, cols: ['#fbf6ec', '#f2c230', '#e98a5b', '#7fb8e0', '#c8352e'] });
    tourists(b, r, 8, () => [(r() - .5) * .8, .15 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Bonampak: el templo de los murales abierto para ver las pinturas de colores en sus cuartos
  function bonampak() {
    const g = tile(Array(6).fill('grass'), 1717, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1717);
    for (let i = 0; i < 4; i++) b.shape('box', V(0, T + i * .05, -.3 + i * .04), V(.8 - i * .1, .05, .35 - i * .05), C(i % 2 ? PIEDRA2 : PIEDRA));
    const y = T + .2;
    b.shape('box', V(0, y, -.22), V(.48, .14, .12), C('#d8d0b8'));
    for (let k = 0; k < 3; k++) { const x = -.15 + k * .15; b.shape('box', V(x, y, -.159), V(.1, .11, .004), C('#2f6fb5')); for (let j = 0; j < 3; j++) b.shape('box', V(x - .03 + j * .03, y + .03, -.156), V(.016, .05, .004), C(['#c8352e', '#f2c230', '#e8c8a0'][j])); }
    b.shape('box', V(0, y + .14, -.22), V(.5, .03, .14), C('#c8c0a8'));
    estatua(b, -.1, .3, .6, { col: '#9a9080', ped: '#b8ac94', arm: .3 });
    selva(b, r, 12, (x, z) => !inHex(x, z + .1, .5));
    tourists(b, r, 4, () => [(r() - .5) * .4, .1 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Yaxchilán: la acrópolis en la loma sobre el Usumacinta, el Edificio 33 con su crestería calada y la escalinata, las estelas, las lanchas largas con toldo que llegan y la selva con monos
  function yaxchilan(seed = 1718) {
    const E6 = ['water', 'water', 'water', 'grass', 'grass', 'grass'];
    const g = tile(E6, seed, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed), K = terreno(E6, seed, T);
    // la loma con sus terrazas de piedra
    const ax = -.05, az = -.45;
    for (let i = 0; i < 3; i++) b.shape('frustum4', V(ax, T + i * .06, az + i * .03), V(.66 - i * .13, .06, .28 - i * .05), C(i % 2 ? PIEDRA2 : PIEDRA));
    const y = T + .18;
    // el Edificio 33: cuarto largo con tres puertas, friso, y la crestería calada encima
    b.shape('box', V(ax, y, az + .05), V(.3, .09, .1), C('#d8d0b8')); for (let k = 0; k < 3; k++) b.shape('box', V(ax - .1 + k * .1, y, az + .101), V(.04, .065, .004), C('#3a3028'));
    b.shape('frustum4', V(ax, y + .09, az + .05), V(.32, .04, .12), C(PIEDRA2));
    for (let k = 0; k < 5; k++) b.shape('box', V(ax - .12 + k * .06, y + .13, az + .05), V(.03, .1, .015), C(PIEDRA)); b.shape('box', V(ax, y + .23, az + .05), V(.28, .02, .015), C(PIEDRA2));
    for (let k = 0; k < 4; k++) b.shape('box', V(ax - .09 + k * .06, y + .17, az + .05), V(.03, .012, .016), C(PIEDRA2));
    // la gran escalinata que baja al río y las estelas en la plaza
    for (let i = 0; i < 9; i++) b.shape('box', V(ax, T + .18 - i * .02, az + .18 + i * .025), V(.2, .02, .03), C('#ddd4bc'));
    for (const [x, z] of [[ax - .25, -.05], [ax + .22, -.08], [ax + .35, -.25]]) { b.shape('box', V(x, T, z), V(.04, .12, .02), C('#c8c0a8')); b.shape('box', V(x, T + .05, z + .011), V(.025, .06, .002), C('#a89e88')); }
    // los otros edificios en ruinas entre la selva
    for (const [x, z] of [[-.5, -.2], [.42, -.42]]) { b.shape('frustum4', V(x, T, z), V(.16, .05, .12), C(PIEDRA2)); b.shape('box', V(x, T + .05, z), V(.1, .06, .07), C('#d0c8b0')); b.shape('box', V(x, T + .05, z + .036), V(.025, .04, .004), C('#3a3028')); }
    // el embarcadero y las lanchas largas con su toldo, en el río
    const [mx, mz] = K.cerca(['grass'], ['water'], .02, .08, { cx: ax, cz: 0 });
    franja(b, mx, mz - .04, mx, mz + .14, .06, '#a0703f', { y: T - .01, h: .012 });
    for (const [x, z, a] of [[mx + .2, mz + .15, .3], [mx - .25, mz + .3, -.2], [.4, .45, .5]]) { if (!K.es(x, z, ['water'])) continue; b.shape('box', V(x, WY + .008, z), V(.05, .02, .22), C('#2f6fb5'), { rot: E(0, a, 0) }); b.shape('box', V(x, WY + .06, z), V(.054, .006, .14), C('#f2c230'), { rot: E(0, a, 0) }); for (const f of [-1, 1]) b.shape('box', V(x + Math.sin(a) * f * .06, WY + .02, z + Math.cos(a) * f * .06), V(.004, .04, .004), C('#5a5a5a')); }
    selva(b, r, 14, (x, z) => K.es(x, z, ['grass']) && Math.hypot(x - ax, (z - az) * 1.6) > .42 && K.lejos(x, z, ['water'], .06));
    for (let k = 0; k < 2; k++) monkey(b, -.6 + k * 1.1, T + .28, -.35 + k * .1, r);
    tourists(b, r, 5, () => [ax + (r() - .5) * .25, az + .2 + r() * .15]);
    g.add(mesh(b)); return g;
  }

  // Toniná: la acrópolis gigante en terrazas que sube por el cerro, con sus templos arriba
  function tonina() {
    const g = tile(Array(6).fill('grass'), 1719, ALTOS, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1719);
    for (let i = 0; i < 7; i++) b.shape('box', V(0, T, -.5 + i * .09), V(1.1 - i * .1, .07 * (7 - i), .1), C(i % 2 ? PIEDRA2 : PIEDRA));
    for (const x of [-.25, 0, .25]) { b.shape('box', V(x, T + .49, -.5), V(.12, .1, .08), C('#d8d0b8')); b.shape('box', V(x, T + .49, -.459), V(.04, .06, .004), C('#3a3028')); }
    bar(b, V(0, T, .15), V(0, T + .49, -.45), .12, '#ddd4bc', .02);
    sembrar(b, r, 8, 'arbol', (x, z) => z > .25);
    tourists(b, r, 5, () => [(r() - .5) * .3, .0 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // El Chiflón: la cascada «velo de novia» que cae blanca por la pared y las pozas turquesa abajo
  function chiflon() {
    const g = tile(Array(6).fill('grass'), 1720, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1720);
    for (let i = 0; i < 5; i++) { const x = -.6 + i * .3; b.shape('ico1', V(x, T - .02, -.45), V(.2, .65, .2), C(['#8a8070', '#7a7062'][i % 2]), { jitter: .08, rand: r }); b.shape('oct1', V(x, T + .6, -.38), V(.14, .05, .1), C('#3f7a3a')); }
    cascada(b, r, 0, -.3, .2, T + .65, { pool: false });
    terrazasAgua(b, 3, 0, -.15, .2, .4);
    selva(b, r, 8, (x, z) => Math.abs(x) > .25 && z > -.2);
    g.add(mesh(b)); return g;
  }

  // La Pila de Chiapa de Corzo: la fuente mudéjar de ladrillo en forma de corona, en la plaza
  function laPila() {
    const g = tile(Array(6).fill('grass'), 1721, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1721);
    const L = '#b8643a', L2 = '#c8784a';
    b.shape('cyl12', V(0, T, 0), V(.32, .03, .32), C('#d8ccb2'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, x = Math.cos(a) * .24, z = Math.sin(a) * .24; b.shape('box', V(x, T + .03, z), V(.05, .3, .05), C(L)); b.shape('cone8', V(x, T + .33, z), V(.035, .07, .035), C(L2)); }
    for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * Math.PI * 2; for (let k = 0; k < 5; k++) { const t = (k + .5) / 5 * Math.PI; b.shape('box', V(Math.cos(a) * .24 + Math.cos(a + Math.PI / 2) * Math.cos(t) * .08, T + .2 + Math.sin(t) * .07, Math.sin(a) * .24 + Math.sin(a + Math.PI / 2) * Math.cos(t) * .08), V(.03, .02, .03), C(L2)); } }
    b.shape('cyl12', V(0, T + .03, 0), V(.16, .1, .16), C(L)); b.shape('cyl12', V(0, T + .13, 0), V(.13, .006, .13), C('#7fc8d8'));
    b.shape('ico2', V(0, T + .3, 0), V(.2, .15, .2), C(L2)); b.shape('cone8', V(0, T + .44, 0), V(.04, .08, .04), C(L));
    sembrar(b, r, 6, 'arbol', (x, z) => Math.hypot(x, z) > .45);
    tourists(b, r, 8, () => { const a = r() * Math.PI * 2; return [Math.cos(a) * .38, Math.sin(a) * .36]; });
    g.add(mesh(b)); return g;
  }

  // San Juan Chamula: la iglesia blanca con su portada pintada de verde y azul, y la plaza del mercado
  function chamula() {
    const g = tile(Array(6).fill('grass'), 1722, ALTOS, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1722);
    b.shape('box', V(0, T - .002, .1), V(1, .012, .6), C('#d8ccb2'));
    b.shape('box', V(0, T, -.35), V(.32, .24, .4), C('#fbfbf8')); b.gable(0, T + .24, -.35, .34, .42, .08, C('#c8c4bc'), Math.PI / 2);
    b.shape('box', V(0, T, -.14), V(.36, .32, .04), C('#fbfbf8'));
    b.shape('box', V(0, T, -.118), V(.2, .26, .006), C('#3a9a6a'));
    b.shape('box', V(0, T + .2, -.114), V(.14, .03, .004), C('#2f6fb5')); for (let k = 0; k < 5; k++) b.shape('oct1', V(-.08 + k * .04, T + .16, -.113), V(.012, .012, .004), C(TEXTIL[k]));
    b.shape('box', V(0, T, -.112), V(.08, .12, .004), C('#5a4a3a'));
    b.shape('box', V(.3, T, -.25), V(.08, .3, .08), C('#fbfbf8')); b.shape('cone4', V(.3, T + .3, -.25), V(.06, .06, .06), C('#c8c4bc'));
    for (let i = 0; i < 6; i++) { const x = -.5 + i * .2, z = .3; b.shape('box', V(x, T, z), V(.14, .045, .08), C('#a0703f')); b.shape('box', V(x, T + .13, z), V(.17, .006, .12), C(TEXTIL[i])); }
    tourists(b, r, 8, () => [(r() - .5) * .9, .05 + r() * .4]);
    sembrar(b, r, 4, 'pino', (x, z) => z < -.45 && Math.abs(x) > .4);
    g.add(mesh(b)); return g;
  }

  // Sima de las Cotorras: el hoyo enorme en la selva con las pinturas rupestres y las cotorras que salen en espiral
  function simaCotorras() {
    const g = tile(Array(6).fill('grass'), 1723, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1723);
    b.shape('cyl12', V(0, T - .002, 0), V(.45, .014, .42), C('#8a7a62'));
    b.shape('cyl12', V(0, T + .004, 0), V(.38, .014, .35), C('#2a2a22'));
    b.shape('cyl12', V(0, T + .006, 0), V(.22, .014, .2), C('#3f6a3a'));
    for (let k = 0; k < 4; k++) b.shape('box', V(-.3 + k * .02, T - .02, -.2 + k * .04), V(.03, .02, .004), C('#c8452a'), { rot: E(0, .8, 0) });
    selva(b, r, 14, (x, z) => Math.hypot(x, z) > .5);
    tourists(b, r, 3, () => [.4, .3]);
    g.add(mesh(b));
    const birds = [];
    for (let i = 0; i < 10; i++) { const bb = new Builder(); bb.shape('box', V(0, 0, 0), V(.016, .012, .035), C('#3a9a4a')); bb.shape('box', V(0, .004, 0), V(.05, .003, .014), C('#4aaa5a'), { sway: 2 }); const m = mesh(bb); g.add(m); birds.push(m); }
    g.userData.update = t => birds.forEach((m, i) => { const k = (t * .08 + i / 10) % 1, a = k * 12 + i; m.position.set(Math.cos(a) * (.1 + k * .25), T + .02 + k * .5, Math.sin(a) * (.1 + k * .22)); m.rotation.y = -a; });
    return g;
  }

  // Arco del Tiempo: el arco natural gigante de roca sobre el río La Venta, en el cañón
  function arcoTiempo() {
    const g = tile(['grass', 'water', 'grass', 'grass', 'water', 'grass'], 1724, SELVA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1724);
    barranca(b, -1, .3, .35, ['#a89a80', '#988a70', '#b8aa90']); barranca(b, 1, .3, .35, ['#a89a80', '#988a70', '#b8aa90']);
    for (let k = 0; k < 9; k++) { const a0 = k / 9 * Math.PI, a1 = (k + 1) / 9 * Math.PI; bar(b, V(Math.cos(a0) * .32, T + .25 + Math.sin(a0) * .35, 0), V(Math.cos(a1) * .32, T + .25 + Math.sin(a1) * .35, 0), .1, '#a89a80', .2); }
    b.shape('oct1', V(0, T + .64, 0), V(.12, .04, .1), C('#4f8a3a'));
    lancha(b, .02, WY + .006, .35, 0, '#e8433a');
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = s * (.4 + r() * .3), z = (r() - .5) * 1.2; if (inHex(x, z, .86)) b.shape('oct1', V(x, T + .37, z), V(.08, .04, .08), C('#3f7a3a')); }
    g.add(mesh(b)); return g;
  }

  // Volcán Tacaná: el volcán en la frontera, con los cafetales en sus faldas y la nube en la cumbre
  function tacana() {
    const g = tile(Array(6).fill('grass'), 1725, ALTOS, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1725);
    volcan(b, r, 0, -.15, .62, .8, { col: '#6f7a5a', snow: 0 });
    b.shape('cone8', V(0, T + .5, -.15), V(.22, .3, .22), C('#7a7062'));
    for (const [x, y, z] of [[-.1, .78, -.15], [.1, .82, -.2]]) b.shape('oct1', V(x, T + y, z), V(.14, .04, .1), C('#f4f6f6'), { sway: .3 });
    for (let i = 0; i < 30; i++) { const a = r() * 6.28, d = .5 + r() * .38, x = Math.cos(a) * d, z = -.15 + Math.sin(a) * d * .85; if (inHex(x, z, .88)) coffee(b, x, T, z, 1, r); }
    g.add(mesh(b)); return g;
  }

  return {
    finca, ambar, telarCintura, marimba, floresZina, parachicos,
    sumidero, palenque, aguaAzul, misolHa, montebello, catedralSanCristobal, bonampak, yaxchilan,
    tonina, chiflon, laPila, chamula, simaCotorras, arcoTiempo, tacana,
  };
});
