// Baja California Sur: medianos y pro. Se registra como «bcs».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { agave, house, cow, saguaro, barrel, palm, palapa, boat, foam, whaleBack, whaleTail, turtle, mangrove, fir } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const DESIERTO = { grass: { top: '#d8c098', side: '#b8a078' } };
const COSTA = ['sea', 'sea', 'sea', 'beach', 'beach', 'beach'];
const SEA6 = Array(6).fill('sea');
const ROCA = ['#c8a888', '#b8987a', '#d8b898'];

registrar('bcs', ctx => {
  const { tile, mesh, T } = ctx;
  const { parkTree, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, volcan, laguna, estatua, lancha, faro, sembrar, barranca } = estadoKit(T);
  const WY = T * .35, BY = T * .62;
  // ballena gris que asoma junto a la panga (malla aparte para que nade)
  const ballenaNadando = (g, cx, cz, rad, speed) => { const wb = new Builder(); wb.shape('ico1', V(0, 0, 0), V(.08, .035, .2), C('#6a7480')); for (let k = 0; k < 6; k++) wb.shape('box', V((k % 2 - .5) * .06, .03, -.12 + k * .04), V(.02, .006, .02), C('#c8ccd0')); wb.shape('cone4', V(0, .01, -.22), V(.06, .03, .01), C('#6a7480'), { rot: E(Math.PI / 2, 0, 0) }); const m = mesh(wb); g.add(m); return t => { const a = t * speed; m.position.set(cx + Math.cos(a) * rad, WY - .02 + Math.max(0, Math.sin(t * .8)) * .03, cz + Math.sin(a) * rad); m.rotation.y = -a + Math.PI; }; };

  // ================= MEDIANOS =================

  // dátiles de Mulegé: el palmar datilero junto al río, los racimos naranjas y el puesto de dulces de dátil
  function datiles(seed = 3101) {
    const g = tile(['water', 'water', 'grass', 'grass', 'grass', 'grass'], seed, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 12; i++) { const x = (r() - .5) * 1.4, z = -.6 + r() * .9; if (!inHex(x, z, .84)) continue; palm(b, x, T, z, 1.3, r, false); b.shape('ico0', V(x, T + .28, z), V(.03, .04, .03), C('#e8843a')); }
    b.shape('box', V(.35, T, .45), V(.24, .06, .12), C('#a0703f')); for (let k = 0; k < 6; k++) b.shape('box', V(.27 + (k % 3) * .07, T + .06, .42 + Math.floor(k / 3) * .05), V(.05, .02, .03), C(['#8a4a1e', '#c8843a'][k % 2]));
    people(b, 3, r, i => [[.3, .58], [.45, .58], [-.2, .0, true]][i]);
    g.add(mesh(b)); return g;
  }

  // las montañas de sal, la cosechadora, los camiones y el barco de carga en el muelle
  function salina(seed = 3102) {
    const E6 = ['sea', 'sea', 'beach', 'grass', 'grass', 'beach'];
    const g = tile(E6, seed, { grass: { top: '#e8e2d4', side: '#c8c2b4' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed), K = terreno(E6, seed, T);
    // los vasos en cuadrícula, cada uno de un color según su salinidad, con bordos de tierra
    const VAS = ['#6ab8b0', '#9ad0c0', '#e8b8c0', '#f4c8d0', '#f8e8ec', '#fbfaf6'];
    let k = 0;
    for (let z = -.62; z <= .2; z += .2) for (let x = -.6; x <= .62; x += .24) {
      if (!inHex(x, z, .82) || !K.es(x, z, ['grass']) || !K.lejos(x, z, ['sea', 'beach'], .12)) continue;
      b.shape('box', V(x, T - .004, z), V(.23, .022, .19), C('#c8b898'));
      b.shape('box', V(x, T, z), V(.2, .02, .16), C(VAS[(k++ + Math.round(z * 3)) % 6]));
      if (k % 3 === 0) for (let i = 0; i < 4; i++) b.shape('box', V(x - .08 + i * .05, T + .02, z + (r() - .5) * .1), V(.03, .003, .01), C('#fbfbf8'));
    }
    // montañas de sal y la cosechadora
    const [mx, mz] = K.cerca(['grass'], ['sea', 'beach'], .12, .3, { cx: .4, cz: .3 });
    for (let i = 0; i < 3; i++) b.shape('cone8', V(mx + (i - 1) * .1, T, mz + (i % 2) * .06), V(.08, .13 - i * .02, .07), C('#fbfbf8'));
    bar(b, V(mx - .2, T, mz - .12), V(mx - .05, T + .1, mz - .02), .02, '#e8a030');
    b.shape('box', V(mx - .22, T + .02, mz - .14), V(.08, .05, .06), C('#e8a030')); b.shape('box', V(mx - .24, T + .07, mz - .14), V(.04, .03, .05), C('#cfe6ee'));
    // camión de volteo con la sal
    b.shape('box', V(mx + .15, T + .025, mz - .2), V(.07, .05, .14), C('#f2c230')); b.shape('box', V(mx + .15, T + .06, mz - .17), V(.065, .025, .07), C('#fbfbf8')); b.shape('box', V(mx + .15, T + .075, mz - .27), V(.06, .03, .04), C('#cfe6ee'));
    // el barco de carga y el muelle
    b.shape('box', V(-.1, WY - .01, .45), V(.12, .06, .4), C('#3a5a7a'), { rot: E(0, 1.3, 0) }); b.shape('box', V(-.25, WY + .05, .48), V(.08, .08, .08), C('#fbf6ec'));
    for (let i = 0; i < 5; i++) { const t = i / 4; b.shape('box', V(.1 + t * .2, T * .62 + .02, .25 + t * .12), V(.05, .01, .05), C('#8a8478')); }
    tourists(b, r, 3, () => [mx + (r() - .5) * .3, mz + .15]);
    g.add(mesh(b)); return g;
  }

  // misión-rancho de vaqueros: el rancho de la sierra con su corral de piedra, las cabras y el vaquero con su chaparrera
  function ranchoSierra(seed = 3103) {
    const g = tile(Array(6).fill('grass'), seed, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.25, T, -.4, .3, .16, .1, '#d8c098', { rot: 0, wins: 1, roof: '#c8a860' });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; b.shape('box', V(.25 + Math.cos(a) * .22, T, .15 + Math.sin(a) * .2), V(.06, .05, .05), C('#a89878'), { rot: E(0, -a, 0) }); }
    for (let i = 0; i < 6; i++) { const x = .25 + (r() - .5) * .3, z = .15 + (r() - .5) * .25, rot = r() * 6; b.shape('box', V(x, T + .015, z), V(.025, .025, .045), C(['#f4efe4', '#8a6a4a', '#3a3430'][i % 3]), { rot: E(0, rot, 0) }); }
    cow(b, -.3, T, .2, 1, r, true); person(b, -.3, T + .05, .2, '#8a5a3a', true);
    sembrar(b, r, 8, 'sahuaro', (x, z) => Math.hypot(x - .25, z - .15) > .3 && z > -.25);
    g.add(mesh(b)); return g;
  }

  // pesca de cola de abanico: la panga con el pez marlin y los pescadores, en el muelle de Cabo
  function marlin(seed = 3104) {
    const g = tile(COSTA, seed, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    bar(b, V(-.1, WY + .02, -.3), V(.3, WY + .02, .35), .07, '#a0703f', .015);
    for (const s of [-1, 1]) b.shape('box', V(-.3 + s * .07, BY, -.35), V(.012, .22, .012), C('#8a6a4a')); b.shape('box', V(-.3, BY + .22, -.35), V(.16, .012, .012), C('#8a6a4a'));
    b.shape('box', V(-.3, BY + .05, -.35), V(.03, .15, .05), C('#2a4a8a')); b.shape('cone4', V(-.3, BY + .2, -.35), V(.006, .06, .006), C('#2a4a8a')); b.shape('box', V(-.3, BY + .1, -.31), V(.006, .07, .06), C('#3a5a9a'));
    for (const [x, z] of [[.4, .15], [.2, .5]]) { b.shape('box', V(x, WY, z), V(.08, .05, .24), C('#fbf6ec'), { rot: E(0, .4, 0) }); b.shape('box', V(x, WY + .05, z), V(.06, .04, .07), C('#cfe6ee'), { rot: E(0, .4, 0) }); for (const s of [-1, 1]) bar(b, V(x, WY + .05, z - .05), V(x + s * .1, WY + .2, z - .1), .003, '#3a3a3a'); }
    people(b, 3, r, i => [[-.25, -.25], [-.4, -.25], [.0, -.1]][i]);
    g.add(mesh(b)); return g;
  }

  // cueva de pinturas de la Sierra de San Francisco: el abrigo rocoso con las figuras gigantes rojas y negras
  function pinturas(seed = 3105) {
    const g = tile(Array(6).fill('grass'), seed, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(0, T, -.45), V(1.2, .45, .2), C(ROCA[0]));
    b.shape('box', V(0, T + .36, -.3), V(1.1, .06, .2), C(ROCA[1]));
    const fig = (x, col) => { b.shape('box', V(x, T + .1, -.348), V(.04, .14, .004), C(col)); b.shape('oct1', V(x, T + .26, -.348), V(.018, .02, .004), C(col)); for (const s of [-1, 1]) b.shape('box', V(x + s * .04, T + .2, -.348), V(.06, .012, .004), C(col), { rot: E(0, 0, s * -.6) }); };
    for (let i = 0; i < 6; i++) fig(-.4 + i * .16, i % 2 ? '#2a2420' : '#a8341e');
    b.shape('box', V(.3, T + .05, -.348), V(.12, .05, .004), C('#a8341e')); b.shape('box', V(.36, T + .09, -.348), V(.004, .04, .004), C('#a8341e'));
    sembrar(b, r, 8, 'sahuaro', (x, z) => z > .05);
    tourists(b, r, 3, () => [(r() - .5) * .5, -.15]);
    g.add(mesh(b)); return g;
  }

  // granja de almejas chocolatas (Loreto): la playa con los almejeros, las cubetas y las almejas tatemadas
  function almejas(seed = 3106) {
    const g = tile(COSTA, seed, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 3; i++) { b.shape('box', V(-.3 + i * .1, BY - .01, .0), V(.016, .016, .05), C('#2a2a2a')); b.shape('oct1', V(-.3 + i * .1, BY + .01, .0), V(.012, .01, .012), C('#c68a5a')); }
    b.shape('box', V(-.2, BY, -.35), V(.3, .012, .2), C('#3a2a20')); for (let k = 0; k < 10; k++) b.shape('ico0', V(-.32 + (k % 5) * .06, BY + .014, -.4 + Math.floor(k / 5) * .08), V(.02, .008, .016), C('#6a3a1e'));
    smoke(b, -.2, BY + .03, -.35, r, 3);
    for (let k = 0; k < 3; k++) b.shape('cyl12', V(.2 + k * .07, BY, -.25), V(.025, .04, .025), C(['#fbf6ec', '#2f6fb5', '#e8433a'][k]));
    palapa(b, .35, BY, -.5, 1);
    lancha(b, .2, WY + .006, .4, .4, '#2fa3d9');
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // los lobos marinos en la roca y las lanchas de fondo de cristal dando la vuelta
  function arcoCabo() {
    const E6 = ['sea', 'sea', 'sea', 'sea', 'beach', 'sea'];
    const g = tile(E6, 3111, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3111), K = terreno(E6, 3111, T), BYY = T * .62;
    const R = ['#c8a888', '#b8987a', '#d8b898', '#a8886a'];
    // la cresta de peñas que entra al mar desde la arena
    const [bx, bz] = K.cerca(['beach'], ['sea'], .03, .1, { cx: 0, cz: -.6 });
    const ang = Math.atan2(-bz, -bx), dx = Math.cos(ang), dz = Math.sin(ang);
    for (let i = 0; i < 6; i++) { const t = i * .1, h = .25 + Math.sin(i * 1.3) * .1 + (i === 3 ? .12 : 0); b.shape('cone6', V(bx + dx * t + (r() - .5) * .04, WY - .04, bz + dz * t + (r() - .5) * .04), V(.09, h, .08), C(R[i % 4]), { rot: E(0, r() * 3, 0) }); }
    // el arco al final de la cresta
    const ax = bx + dx * .65, az = bz + dz * .65;
    // El Arco: dos patas de roca y el puente arriba, con el hueco por donde pasa el mar
    const px = -dz, pz = dx; // de lado, a lo largo de la cresta
    for (const s of [-1, 1]) b.shape('box', V(ax + px * s * .1, WY - .04, az + pz * s * .1), V(.08, .26, .09), C(R[s > 0 ? 0 : 2]), { rot: E(0, -ang, 0) });
    for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI; b.shape('box', V(ax + px * Math.cos(a) * .1, WY + .14 + Math.sin(a) * .08, az + pz * Math.cos(a) * .1), V(.07, .07, .09), C(R[k % 4]), { rot: E(0, -ang, 0) }); }
    b.shape('cone6', V(ax - px * .03, WY + .2, az - pz * .03), V(.06, .14, .05), C(R[1]));
    // la playita escondida y los lobos marinos
    b.shape('cyl12', V(bx + dx * .25 + dz * .08, WY - .01, bz + dz * .25 - dx * .08), V(.08, .02, .05), C('#f2e6c8'));
    for (let i = 0; i < 4; i++) b.shape('ico1', V(bx + dx * (.38 + i * .03) - dz * .06, WY + .03, bz + dz * (.38 + i * .03) + dx * .06), V(.018, .012, .035), C('#5a4a3a'));
    // gente en la arena
    for (const [x, z] of K.pts(['beach'], 5, r, { sep: .08 })) person(b, x, BYY, z, PEOPLE[Math.floor(r() * 8)]);
    for (const [x, z] of K.pts(['sea'], 8, r, { sep: .15 })) foam(b, x, WY + .004, z, .07, r() * 6);
    g.add(mesh(b));
    const lb = new Builder(); lb.shape('box', V(0, 0, 0), V(.06, .025, .16), C('#fbf6ec')); lb.shape('box', V(0, .025, 0), V(.055, .03, .08), C('#f2c230')); lb.shape('box', V(0, .055, 0), V(.06, .006, .09), C('#2fa3d9')); const lm = mesh(lb); g.add(lm);
    g.userData.update = t => { const a = t * .15; lm.position.set(ax + Math.cos(a) * .3, WY + .01, az + Math.sin(a) * .25); lm.rotation.y = -a; };
    return g;
  }

  // otra madre con su cría, la cola de otra que se hunde y el campamento de cabañas en la orilla
  function sanIgnacio() {
    const E6 = ['sea', 'sea', 'sea', 'sea', 'beach', 'beach'];
    const g = tile(E6, 3112, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3112), K = terreno(E6, 3112, T), BYY = T * .62;
    const GR = '#6a7480', MAN = '#c8ccd0';
    const ballena = (x, z, rot, sc) => { const c = Math.cos(rot), sn = Math.sin(rot); b.shape('ico1', V(x, WY - .015, z), V(.07 * sc, .03 * sc, .2 * sc), C(GR), { rot: E(0, rot, 0) }); for (let k = 0; k < 7; k++) b.shape('box', V(x + (r() - .5) * .08 * sc, WY + .012 * sc, z + (r() - .5) * .25 * sc), V(.016 * sc, .004, .016 * sc), C(MAN)); b.shape('ico1', V(x + sn * .17 * sc, WY - .005, z + c * .17 * sc), V(.04 * sc, .025 * sc, .06 * sc), C(GR), { rot: E(0, rot, 0) }); for (let k = 0; k < 2; k++) b.shape('oct1', V(x + sn * (.12 - k * .02) * sc, WY + .03 * sc + k * .02, z + c * (.12 - k * .02) * sc), V(.01, .012, .01), C('#e8fafc')); };
    ballena(.0, .15, .6, 1.1); ballena(.3, -.05, 2, .9); ballena(.38, .0, 2, .45);
    // la panga con los turistas inclinados hacia la ballena
    const px = -.12, pz = .32, pr = .6;
    b.shape('box', V(px, WY, pz), V(.07, .03, .22), C('#fbf6ec'), { rot: E(0, pr, 0) }); b.shape('box', V(px, WY + .03, pz), V(.072, .006, .2), C('#2f6fb5'), { rot: E(0, pr, 0) });
    for (let k = 0; k < 4; k++) { const t = -.06 + k * .04; const x = px + Math.sin(pr) * t, z = pz + Math.cos(pr) * t; person(b, x, WY + .02, z, ['#f2c230', '#e8433a', '#f07a1a', '#f2c230'][k]); bar(b, V(x + .01, WY + .06, z), V(x + .05, WY + .05, z - .03), .006, '#c68a5a'); }
    // la cola de la que se va
    const [qx, qz] = K.pts(['sea'], 1, r, { aparte: ['beach'], d: .25 })[0] || [-.45, .1];
    whaleTail(b, qx, WY, qz, 1.2);
    // el campamento en la orilla: cabañas de palma y kayaks
    for (const [x, z] of K.pts(['beach'], 3, r, { aparte: ['sea'], d: .1, sep: .2 })) { b.shape('box', V(x, BYY, z), V(.1, .06, .08), C('#e8dcc4')); b.shape('cone4', V(x, BYY + .06, z), V(.09, .05, .07), C('#c8a860')); }
    for (const [x, z] of K.pts(['beach'], 3, r, { sep: .1 }).filter(([x, z]) => !K.lejos(x, z, ['sea'], .1))) b.shape('box', V(x, BYY + .006, z), V(.025, .012, .1), C(['#f2c230', '#e8433a', '#2fa3d9'][Math.floor(r() * 3)]), { rot: E(0, r(), 0) });
    for (const [x, z] of K.pts(['sea'], 6, r, { sep: .15 })) foam(b, x, WY + .004, z, .06, r() * 6);
    g.add(mesh(b)); return g;
  }

  // cerros rojizos alrededor, los kayaks y la roca en forma de hongo
  function balandra() {
    const E6 = ['sea', 'beach', 'beach', 'grass', 'grass', 'beach'];
    const g = tile(E6, 3113, { grass: { top: '#c89878', side: '#a87858' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3113), K = terreno(E6, 3113, T), BYY = T * .62;
    // los cerros rojizos con matorral
    for (const [x, z] of K.pts(['grass'], 5, r, { aparte: ['beach', 'sea'], d: .12, sep: .22 })) { b.shape('ico2', V(x, T - .05, z), V(.22, .1, .16), C(['#b8785a', '#a8684a', '#c8886a'][Math.floor(r() * 3)]), { jitter: .12, rand: r, rot: E(0, r() * 3, 0) }); b.shape('ico1', V(x + .05, T - .02, z - .04), V(.12, .09, .1), C('#a8684a'), { jitter: .2, rand: r }); for (let k = 0; k < 2; k++) b.shape('oct1', V(x + (r() - .5) * .15, T + .06, z + (r() - .5) * .12), V(.04, .02, .03), C('#8a9a5a')); }
    // el agua bajita: una lámina turquesa clara sobre la arena junto al mar
    for (const [x, z] of K.pts(['beach'], 30, r, { sep: .07 }).filter(([x, z]) => !K.lejos(x, z, ['sea'], .2))) b.shape('cyl12', V(x, BYY - .004, z), V(.07, .008, .06), C('#9ae8e0'));
    // el hongo: la roca con su cabeza ancha sobre un pie delgado
    const [hx, hz] = K.cerca(['beach'], ['sea'], .03, .12, { cx: -.3, cz: .1 });
    b.shape('cyl12', V(hx, BYY, hz), V(.035, .14, .03), C('#a8684a')); b.shape('ico1', V(hx, BYY + .16, hz), V(.1, .05, .08), C('#b8785a'), { jitter: .1, rand: r });
    // gente caminando en el agua, kayaks y sombrillas
    for (const [x, z] of K.pts(['beach'], 6, r, { sep: .1 })) { if (r() < .5) { b.shape('cyl6', V(x, BYY, z), V(.004, .08, .004), C('#5a4632')); b.shape('cone8', V(x, BYY + .07, z), V(.05, .018, .05), C(['#e8433a', '#2fa3d9', '#f2c230'][Math.floor(r() * 3)])); } else person(b, x, BYY, z, PEOPLE[Math.floor(r() * 8)]); }
    for (const [x, z] of K.pts(['sea'], 3, r, { sep: .15 })) b.shape('box', V(x, WY + .006, z), V(.025, .012, .1), C(['#f2c230', '#e8433a', '#2fa3d9'][Math.floor(r() * 3)]), { rot: E(0, r() * 3, 0) });
    g.add(mesh(b)); return g;
  }

  // atrio con la cruz, el museo de las misiones en el claustro y el malecón con palmas
  function loreto() {
    const g = tile(Array(6).fill('grass'), 3114, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3114);
    const P = '#c8b8a0', P2 = '#b8a488';
    // nave de piedra con contrafuertes
    b.shape('box', V(-.05, T, -.3), V(.22, .2, .44), C(P)); b.gable(-.05, T + .2, -.3, .24, .46, .06, C('#a89880'), Math.PI / 2);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.shape('box', V(-.05 + s * .12, T, -.48 + i * .12), V(.03, .16, .04), C(P2));
    // fachada con portada sencilla y ventana del coro
    b.shape('box', V(-.05, T, -.07), V(.24, .26, .03), C(P)); b.shape('box', V(-.05, T, -.053), V(.06, .11, .006), C('#4a3a2e')); b.shape('cyl12', V(-.05, T + .11, -.053), V(.03, .006, .03), C('#4a3a2e'), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(-.05, T + .18, -.053), V(.03, .03, .004), C('#5a4a3a'));
    // la torre de tres cuerpos con remate rosa
    const tx = .12, tz = -.09;
    b.shape('box', V(tx, T, tz), V(.09, .3, .09), C(P)); b.shape('box', V(tx, T + .3, tz), V(.075, .08, .075), C(P2)); for (const [ox, oz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) b.shape('box', V(tx + ox * .038, T + .31, tz + oz * .038), V(oz ? .03 : .004, .05, ox ? .03 : .004), C('#3a2a1e'));
    b.shape('box', V(tx, T + .38, tz), V(.055, .05, .055), C('#e0a898')); b.shape('ico1', V(tx, T + .45, tz), V(.025, .035, .025), C('#e0a898')); b.shape('box', V(tx, T + .48, tz), V(.004, .04, .004), C('#5a4632'));
    // claustro-museo al lado y el atrio con la cruz
    b.shape('box', V(-.35, T, -.3), V(.22, .12, .3), C('#e8dcc4')); arcos(b, -.45, -.25, -.14, 3, .1, '#e8dcc4', { depth: .03 });
    b.shape('box', V(-.05, T - .002, .2), V(.6, .012, .4), C('#d8ccb2')); b.shape('box', V(-.05, T, .2), V(.05, .03, .05), C(P2)); b.shape('box', V(-.05, T + .03, .2), V(.012, .1, .012), C(P2)); b.shape('box', V(-.05, T + .1, .2), V(.05, .012, .012), C(P2));
    for (let i = 0; i < 6; i++) palm(b, -.55 + (i % 3) * .55, T, .35 + Math.floor(i / 3) * .25, 1.1, r, false);
    tourists(b, r, 6, () => [-.05 + (r() - .5) * .4, .05 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Todos Santos: el pueblo bohemio de casas de colores, la misión y el viejo Hotel California
  function todosSantos() {
    const g = tile(Array(6).fill('grass'), 3115, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3115);
    templo(b, -.3, -.45, .8, 0, { col: '#fbf6ec', towers: 1, domeCol: '#e8c860' });
    b.shape('box', V(.3, T, -.3), V(.32, .2, .2), C('#f2e6cc')); for (let k = 0; k < 4; k++) { b.shape('box', V(.18 + k * .08, T + .03, -.198), V(.04, .07, .004), C('#5a3a2a')); b.shape('box', V(.18 + k * .08, T + .13, -.198), V(.04, .05, .004), C('#2f6fb5')); } b.shape('box', V(.3, T + .2, -.3), V(.34, .02, .22), C('#c8a868'));
    casitas(b, r, -.75, .2, .75, .2, { side: -1, cols: ['#e84a8a', '#2fa3d9', '#f2c230', '#3a9a6a', '#f07a1a', '#9b59b6'] });
    sembrar(b, r, 6, 'palma', (x, z) => z > .4);
    tourists(b, r, 6, () => [(r() - .5) * 1, .0 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Malecón de La Paz: el paseo con las esculturas, el kiosko y el atardecer sobre la bahía
  function malecon() {
    const g = tile(['sea', 'sea', 'sea', 'grass', 'grass', 'grass'], 3116, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3116);
    b.shape('box', V(0, T - .002, -.12), V(1.4, .012, .16), C('#e6e0d2'));
    b.shape('cyl12', V(-.3, T, -.12), V(.1, .03, .1), C('#e6dcc6')); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; b.shape('cyl6', V(-.3 + Math.cos(a) * .07, T + .03, -.12 + Math.sin(a) * .07), V(.006, .1, .006), C('#fbf6ec')); } b.shape('cone8', V(-.3, T + .13, -.12), V(.1, .05, .1), C('#c8352e'));
    b.shape('box', V(.2, T, -.12), V(.04, .02, .04), C('#c8c0b0')); bar(b, V(.2, T + .02, -.12), V(.28, T + .18, -.1), .03, '#3a5a8a'); bar(b, V(.28, T + .18, -.1), V(.32, T + .12, -.08), .02, '#3a5a8a');
    for (let i = 0; i < 5; i++) palm(b, -.55 + i * .28, T, -.4, .9, r, false);
    b.shape('ico1', V(.1, WY + .15, .6), V(.1, .1, .02), C('#f28a3a'));
    tourists(b, r, 6, () => [(r() - .5) * 1.2, -.12]);
    g.add(mesh(b)); return g;
  }

  // Isla Espíritu Santo: los acantilados rojos con las calas turquesa y los lobos marinos de Los Islotes
  function espirituSanto() {
    const g = tile(SEA6, 3117, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3117);
    for (let i = 0; i < 6; i++) { const a = Math.PI * (.9 + i * .2); b.shape('box', V(Math.cos(a) * .4, WY - .05, Math.sin(a) * .35 - .1), V(.22, .3 + r() * .1, .18), C(['#b8643a', '#a8543a', '#c8744a'][i % 3]), { rot: E(0, -a, 0) }); b.shape('box', V(Math.cos(a) * .4, WY + .25, Math.sin(a) * .35 - .1), V(.22, .02, .18), C('#8a9a5a'), { rot: E(0, -a, 0) }); }
    b.shape('cyl12', V(-.05, WY - .01, -.1), V(.22, .03, .12), C('#f2e8d4'));
    b.shape('box', V(-.05, WY + .002, .05), V(.4, .004, .15), C('#7fe0dc'));
    for (let i = 0; i < 6; i++) { const x = .4 + (r() - .5) * .2, z = .3 + (r() - .5) * .15; b.shape('ico1', V(x, WY + .015, z), V(.02, .014, .035), C('#5a4a3a')); }
    b.shape('ico1', V(.4, WY - .02, .3), V(.12, .06, .1), C(ROCA[0]), { jitter: .1, rand: r });
    boat(b, -.4, WY, .45, .7, '#fbf6ec');
    g.add(mesh(b)); return g;
  }

  // Cabo Pulmo: el arrecife de coral vivo con los cardúmenes enormes que giran y los buzos
  function caboPulmo() {
    const g = tile(Array(6).fill('grass'), 3118, { grass: { top: '#6fd8dc', side: '#3fa8c0' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3118);
    for (let i = 0; i < 24; i++) { const x = (r() - .5) * 1.4, z = (r() - .5) * 1.2; if (!inHex(x, z, .8)) continue; const c = ['#f07a8a', '#f2a030', '#9b59b6', '#e8c040', '#f4a6c0'][Math.floor(r() * 5)]; for (let k = 0; k < 2; k++) b.shape(k ? 'oct1' : 'cone4', V(x + k * .03, T, z), V(.035, .05, .035), C(c)); }
    for (let i = 0; i < 2; i++) { const x = -.3 + i * .5; b.shape('box', V(x, T + .08, -.2), V(.016, .016, .06), C('#2a2a2a')); b.shape('box', V(x, T + .085, -.16), V(.024, .004, .03), C('#f2c230')); }
    for (let i = 0; i < 6; i++) b.shape('box', V((r() - .5) * 1.2, T + .11, (r() - .5) * 1), V(.12, .002, .01), C('#e8fafc'), { rot: E(0, r() * 3, 0), sway: .3 });
    g.add(mesh(b));
    const fb = new Builder(), rr = rnd(8);
    for (let i = 0; i < 50; i++) { const a = rr() * Math.PI * 2, d = .1 + rr() * .12; fb.shape('box', V(Math.cos(a) * d, rr() * .08, Math.sin(a) * d), V(.006, .006, .02), C('#c8d0d8'), { rot: E(0, -a, 0) }); }
    const school = mesh(fb); school.position.set(.1, T + .03, .1); g.add(school);
    g.userData.update = t => { school.rotation.y = t * .5; };
    return g;
  }

  // sus albercas infinitas de varios niveles, palapas y el mar abierto con sus olas
  function corredor() {
    const E6 = ['sea', 'sea', 'sea', 'beach', 'grass', 'grass'];
    const g = tile(E6, 3119, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3119), K = terreno(E6, 3119, T), BYY = T * .62;
    const HOT = ['#f2e6cc', '#e8dcc4', '#fbf6ec', '#f0d8c0'];
    // dos hoteles: terrazas que bajan hacia el mar con alberca en cada nivel
    for (const hx of [-.3, .25]) {
      // terrazas: cada nivel más bajo y más hacia el mar (+z), con su alberca al frente
      for (let k = 0; k < 4; k++) { const z = -.55 + k * .09, h = .22 - k * .045, y0 = K.y(hx, z); b.shape('box', V(hx, y0, z), V(.22, h, .09), C(HOT[k % 4])); for (let y = .025; y < h; y += .035) b.shape('box', V(hx, y0 + y, z), V(.222, .008, .092), C('#8fb3c9')); b.shape('box', V(hx, y0 + h, z + .03), V(.18, .012, .03), C('#3fc8d8')); }
    }
    for (const [x, z] of K.pts(['beach'], 5, r, { sep: .14 })) palapa(b, x, BYY, z, 1);
    for (const [x, z] of K.pts(['grass'], 5, r, { aparte: ['beach', 'sea'], d: .06, sep: .15 })) palm(b, x, T, z, 1, r, false);
    for (const [x, z] of K.pts(['beach'], 5, r, { sep: .08 })) person(b, x, BYY, z, PEOPLE[Math.floor(r() * 8)]);
    for (const [x, z] of K.pts(['sea'], 8, r, { sep: .14 })) foam(b, x, WY + .004, z, .09, r());
    boat(b, ...(K.pts(['sea'], 1, r, { aparte: ['beach'], d: .3 })[0] || [.1, .5]).flatMap((v, i) => i ? [WY, v] : [v]), .5, '#fbf6ec');
    g.add(mesh(b)); return g;
  }

  // francesas con su porche, la vieja fundición del Boleo con sus chimeneas y el puerto
  function santaRosalia() {
    const E6 = ['sea', 'sea', 'beach', 'grass', 'grass', 'grass'];
    const g = tile(E6, 3120, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3120), K = terreno(E6, 3120, T);
    // la iglesia de Santa Bárbara: lámina blanca, ventanas de colores en fila y la torrecita
    const [ix, iz] = K.cerca(['grass'], ['sea', 'beach'], .2, .4, { cx: -.2, cz: -.3 });
    b.shape('box', V(ix, T, iz), V(.2, .16, .32), C('#e8e8e4')); b.gable(ix, T + .16, iz, .22, .34, .08, C('#8a8a8e'), Math.PI / 2);
    for (let k = 0; k < 5; k++) for (const s of [-1, 1]) b.shape('box', V(ix + s * .101, T + .05, iz - .12 + k * .06), V(.004, .07, .03), C(['#c8352e', '#2f6fb5', '#f2c230', '#3a9a6a', '#e84a8a'][k]));
    for (let k = 0; k < 6; k++) for (const s of [-1, 1]) b.shape('box', V(ix + s * .102, T + .005, iz - .15 + k * .06), V(.004, .15, .004), C('#9a9a9e'));
    b.shape('box', V(ix, T, iz + .17), V(.08, .3, .06), C('#e8e8e4')); b.shape('cone4', V(ix, T + .3, iz + .17), V(.06, .1, .05), C('#8a8a8e')); b.shape('box', V(ix, T + .05, iz + .201), V(.04, .08, .004), C('#3a3a3a'));
    // casas de madera de colores con porche
    for (const [x, z] of K.pts(['grass'], 5, r, { aparte: ['sea', 'beach'], d: .06, sep: .2 })) { if (Math.hypot(x - ix, z - iz) < .25) continue; const c = ['#e8c870', '#a8c8e0', '#e8a888', '#c8e0a8', '#fbf6ec'][Math.floor(r() * 5)]; b.shape('box', V(x, T, z), V(.16, .1, .12), C(c)); b.gable(x, T + .1, z, .18, .14, .06, C('#c8432e'), 0); b.shape('box', V(x, T + .05, z + .08), V(.16, .006, .04), C('#8a6a4a')); for (const s of [-1, 1]) b.shape('box', V(x + s * .07, T, z + .1), V(.006, .05, .006), C('#8a6a4a')); }
    // la fundición: nave y chimeneas
    const [fx, fz] = K.cerca(['grass'], ['sea', 'beach'], .08, .2, { cx: .4, cz: -.2 });
    b.shape('box', V(fx, T, fz), V(.2, .12, .14), C('#6a5a52')); b.gable(fx, T + .12, fz, .22, .16, .05, C('#5a4a42'), 0);
    for (let k = 0; k < 2; k++) b.shape('cyl12', V(fx - .05 + k * .1, T, fz - .1), V(.025, .32, .025), C('#7a5a4a'));
    boat(b, ...(K.pts(['sea'], 1, r, { aparte: ['beach'], d: .15 })[0] || [.2, .5]).flatMap((v, i) => i ? [WY, v] : [v]), 1, '#2f6fb5');
    tourists(b, r, 5, () => [ix + (r() - .5) * .3, iz + .25 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // las dunas y el faro de Cabo Falso: la duna gigante, el faro viejo en ruinas y las tortugas en la playa
  function caboFalso() {
    const g = tile(COSTA, 3121, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3121);
    for (let i = 0; i < 3; i++) b.shape('ico2', V(-.45 + i * .3, BY - .02, -.45), V(.25, .18, .16), C(['#e8d0a0', '#f0dcb0'][i % 2]));
    b.shape('cyl12', V(.35, BY, -.35), V(.05, .26, .05), C('#d8d0c0')); b.shape('cyl12', V(.35, BY + .26, -.35), V(.045, .04, .045), C('#a8a098'));
    for (let i = 0; i < 6; i++) turtle(b, -.3 + r() * .6, BY, -.1 + r() * .15, r() * 6, .7);
    for (let i = 0; i < 4; i++) foam(b, (r() - .5) * .8, WY + .004, .3 + r() * .3, .08, r());
    g.add(mesh(b)); return g;
  }

  // Bahía Concepción: la bahía de aguas quietas con islitas, kayaks y las palapas de la playa El Requesón
  function concepcion() {
    const g = tile(['sea', 'sea', 'sea', 'sea', 'beach', 'grass'], 3122, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3122);
    for (const [x, z, s] of [[.1, .1, .14], [-.3, .3, .09], [.4, .4, .07]]) { b.shape('ico2', V(x, WY - .05, z), V(s, s * .8, s * .9), C('#9a8a6a')); b.shape('cyl12', V(x + s * .5, WY - .01, z + s * .3), V(s * .4, .02, s * .3), C('#f2e8d4')); }
    for (let i = 0; i < 4; i++) palapa(b, -.45 + i * .2, BY, -.4, .7);
    for (let i = 0; i < 3; i++) b.shape('box', V(-.2 + i * .15, WY + .005, -.05), V(.025, .01, .09), C(['#f2c230', '#e8433a', '#2fa3d9'][i]), { rot: E(0, .5, 0) });
    sembrar(b, r, 4, 'sahuaro', (x, z) => z < -.5);
    g.add(mesh(b)); return g;
  }

  // trescientos años, la acequia y la huerta de palmas y cítricos del oasis
  function sanJavier() {
    const g = tile(Array(6).fill('grass'), 3123, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3123);
    const P = '#a89a88', P2 = '#988a78', P3 = '#b8aa98';
    b.shape('box', V(0, T, -.3), V(.26, .2, .4), C(P)); b.gable(0, T + .2, -.3, .27, .42, .05, C(P2), Math.PI / 2);
    // fachada labrada: portada con columnas, nichos y ventana coral
    b.shape('box', V(0, T, -.09), V(.28, .28, .03), C(P3));
    for (const s of [-1, 1]) for (const d of [.05, .07]) b.shape('cyl12', V(s * d, T, -.07), V(.008, .18, .008), C('#c8bca8'));
    b.shape('box', V(0, T, -.073), V(.05, .1, .006), C('#4a3a2e')); b.shape('box', V(0, T + .19, -.073), V(.04, .04, .004), C('#4a3a2e'));
    for (const s of [-1, 1]) b.shape('box', V(s * .1, T + .12, -.073), V(.025, .04, .004), C('#6a5a4a'));
    b.shape('cone4', V(0, T + .28, -.09), V(.12, .05, .02), C(P3));
    // la torre y la cúpula
    b.shape('box', V(.18, T, -.12), V(.09, .32, .09), C(P)); b.shape('box', V(.18, T + .32, -.12), V(.075, .08, .075), C(P3)); for (const [ox, oz] of [[1, 0], [0, 1]]) b.shape('box', V(.18 + ox * .038, T + .33, -.12 + oz * .038), V(oz ? .03 : .004, .05, ox ? .03 : .004), C('#3a2a1e')); b.shape('ico1', V(.18, T + .41, -.12), V(.035, .04, .035), C(P2));
    b.shape('cyl12', V(0, T + .2, -.42), V(.08, .05, .08), C(P)); b.shape('ico2', V(0, T + .25, -.42), V(.08, .08, .08), C(P3));
    // el olivo gigante, la acequia y la huerta del oasis
    b.shape('trunk', V(.45, T, .2), V(.05, .12, .05), C('#6a5a4a')); for (let k = 0; k < 4; k++) b.shape('oct1', V(.45 + (r() - .5) * .14, T + .16 + r() * .04, .2 + (r() - .5) * .12), V(.1, .05, .09), C('#8a9a6a'));
    b.shape('box', V(-.2, T - .002, .3), V(.9, .012, .04), C('#5fa8b8'), { rot: E(0, .2, 0) });
    for (let i = 0; i < 8; i++) { const x = -.6 + (i % 4) * .17, z = .42 + Math.floor(i / 4) * .14; if (!inHex(x, z, .86)) continue; if (i % 2) palm(b, x, T, z, 1, r, false); else { b.shape('trunk', V(x, T, z), V(.012, .04, .012), C('#5a4430')); b.shape('oct1', V(x, T + .07, z), V(.05, .045, .05), C('#3f7a36')); for (let k = 0; k < 3; k++) b.shape('box', V(x + (r() - .5) * .06, T + .06, z + (r() - .5) * .06), V(.012, .012, .012), C('#f2a020')); } }
    for (const [x, z] of [[-.55, -.35], [.55, -.4], [-.6, .0]]) if (inHex(x, z, .88)) saguaro(b, x, T, z, 1.1, r);
    tourists(b, r, 5, () => [(r() - .5) * .4, .05 + r() * .15]);
    g.add(mesh(b)); return g;
  }

  // El Médano y los barcos de Cabo: la playa llena de sombrillas frente a la marina con los yates
  function medano() {
    const g = tile(COSTA, 3124, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3124);
    for (let i = 0; i < 10; i++) { const x = -.55 + (i % 5) * .25, z = -.35 + Math.floor(i / 5) * .15; b.shape('cyl6', V(x, BY, z), V(.004, .09, .004), C('#5a4632')); b.shape('cone8', V(x, BY + .08, z), V(.06, .02, .06), C(['#e8433a', '#2fa3d9', '#f2c230', '#3a9a6a', '#fbf6ec'][i % 5])); }
    for (let i = 0; i < 4; i++) { const x = -.3 + i * .2, z = .4; b.shape('box', V(x, WY, z), V(.07, .05, .2), C('#fbf6ec')); b.shape('box', V(x, WY + .05, z), V(.05, .04, .08), C('#cfe6ee')); }
    for (let i = 0; i < 3; i++) { const x = (r() - .5) * .6; b.shape('box', V(x, WY + .01, .15), V(.02, .008, .05), C('#e8433a')); person(b, x, WY + .015, .15, '#2a2a2a'); }
    tourists(b, r, 8, () => [(r() - .5) * 1.1, -.25 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // arroyo, las tiendas de los excursionistas, la fogata, y abajo a lo lejos el desierto con cardones
  function sierraLaguna() {
    const g = tile(Array(6).fill('forest'), 3125, { forest: { top: '#7a9a5a', side: '#5f7a44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(3125);
    // el llano de pasto y el arroyo que lo cruza
    b.shape('cyl12', V(0, T - .002, .05), V(.34, .014, .26), C('#a8c86a'));
    b.shape('box', V(0, T + .002, .05), V(.8, .006, .03), C('#5fa8c8'), { rot: E(0, .4, 0) });
    // tiendas de campaña, fogata y excursionistas con mochila
    for (const [x, z, c] of [[-.15, .1, '#e8433a'], [.05, .18, '#f2c230'], [.18, -.02, '#2f6fb5']]) { b.gable(x, T, z, .08, .1, .07, C(c), .3); b.shape('box', V(x + .02, T, z + .045), V(.025, .04, .004), C('#3a3a3a'), { rot: E(0, .3, 0) }); }
    b.shape('cyl12', V(-.02, T, -.08), V(.025, .01, .025), C('#5a5048')); for (let k = 0; k < 3; k++) b.shape('box', V(-.02, T + .008, -.08), V(.04, .008, .008), C('#6e5640'), { rot: E(0, k, 0) }); smoke(b, -.02, T + .03, -.08, r, 2);
    for (let i = 0; i < 4; i++) { const x = -.25 + i * .14, z = -.15; person(b, x, T, z, PEOPLE[i]); b.shape('box', V(x, T + .03, z - .014), V(.02, .025, .012), C(['#3a6a3a', '#c8352e', '#3a5a8a', '#e8a030'][i])); }
    // el bosque: pinos y encinos de copa redonda, más tupidos hacia la orilla
    for (let i = 0; i < 28; i++) { const x = (r() - .5) * 1.8, z = (r() - .5) * 1.6; if (!inHex(x, z, .88) || ((x / .38) ** 2 + ((z - .05) / .3) ** 2) < 1) continue; if (i % 3) fir(b, x, T, z, .8 + r() * .3, r); else { b.shape('trunk', V(x, T, z), V(.016, .07, .016), C('#5a4430')); b.shape('oct1', V(x, T + .11, z), V(.08, .06, .08), C('#5a7a3a')); } }
    // un venado bura asomando
    b.shape('box', V(.3, T + .035, .18), V(.025, .03, .06), C('#a87a4a')); b.shape('box', V(.3, T + .06, .21), V(.015, .025, .02), C('#a87a4a'));
    g.add(mesh(b)); return g;
  }

  return {
    datiles, salina, ranchoSierra, marlin, pinturas, almejas,
    arcoCabo, sanIgnacio, balandra, loreto, todosSantos, malecon, espirituSanto, caboPulmo,
    corredor, santaRosalia, caboFalso, concepcion, sanJavier, medano, sierraLaguna,
  };
});
