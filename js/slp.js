// San Luis Potosí: medianos y pro. Se registra como «slp».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, house, cow, nopal, saguaro, ceiba, bigLeaf, macaw, palm, palapa } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const CANTERA = '#e8c8a0', CANTERA2 = '#d0aa80';
const HUASTECA = { grass: { top: '#4f9a44', side: '#3f7a36' } };
const ALTIPLANO = { grass: { top: '#c8b888', side: '#a8986a' } };

registrar('slp', ctx => {
  const { tile, mesh, T } = ctx;
  const { franja, parkTree, jacaranda, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, laguna, estatua, lancha, sembrar, barranca } = estadoKit(T);
  const WY = T * .35;
  const selva = (b, r, n, keep) => { for (let i = 0; i < n * 3 && n > 0; i++) { const x = (r() - .5) * 1.8, z = (r() - .5) * 1.6; if (!inHex(x, z, .88) || !keep(x, z)) continue; n--; (i % 3 ? ceiba : bigLeaf)(b, x, T, z, .9 + r() * .3, r); } };
  const terrazasAgua = (b, n, x0, z0, dz, w) => { for (let i = 0; i < n; i++) { const z = z0 + i * dz, y = T + (n - 1 - i) * .05; b.shape('box', V(x0, T, z), V(w, y - T + .02, Math.abs(dz) + .01), C('#c8c0a8')); b.shape('box', V(x0, y + .02, z), V(w - .03, .006, Math.abs(dz) - .02), C(['#3fc8d8', '#5fd8e0', '#2fb8d0'][i % 3])); b.shape('box', V(x0, y - .02, z + dz / 2), V(w - .02, .045, .012), C('#e8f6f8'), { sway: .2 }); } };

  // ================= MEDIANOS =================

  // rebozos de Santa María del Río: el telar de otate, los rebozos de seda colgados y las cajitas de madera
  function rebozos(seed = 2001) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, 0, T, -.45, .6, .18, .13, CANTERA, { rot: 0, wins: 3, roof: '#a8432e' });
    for (let i = 0; i < 3; i++) { const x = -.35 + i * .35; for (const dz of [-.06, .06]) b.shape('box', V(x, T, -.15 + dz), V(.012, .12, .012), C('#8a6a4a')); b.shape('box', V(x, T + .02, -.08), V(.06, .006, .3), C(['#2f4ab8', '#8a2a4a', '#3a3a3a'][i]), { rot: E(.3, 0, 0) }); person(b, x, T, -.25, '#fbf6ec'); }
    for (const x of [-.55, .55]) b.shape('box', V(x, T, .35), V(.012, .24, .012), C('#8a6a4a'));
    b.shape('box', V(0, T + .23, .35), V(1.1, .004, .004), C('#d9c8a8'));
    for (let i = 0; i < 6; i++) { const x = -.42 + i * .17; b.shape('box', V(x, T + .06, .35), V(.08, .17, .004), C(['#2f4ab8', '#8a2a4a', '#3a3a3a', '#3a6a5a', '#6a3a8a', '#b8432e'][i]), { sway: .4 }); for (let k = 0; k < 4; k++) b.shape('box', V(x - .03 + k * .02, T + .055, .352), V(.003, .03, .003), C('#e8dcc4'), { sway: .8 }); }
    for (let k = 0; k < 4; k++) b.shape('box', V(.4, T + k * .025, .0), V(.07, .025, .05), C('#c8945a'));
    g.add(mesh(b)); return g;
  }

  // queso de tuna: los nopales cargados de tunas, los peroles donde cuecen la miel y los bloques del queso
  function quesoTuna(seed = 2002) {
    const g = tile(Array(6).fill('grass'), seed, ALTIPLANO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 16; i++) { const x = (r() - .5) * 1.6, z = -.7 + r() * .7; if (inHex(x, z, .86)) nopal(b, x, T, z, 1.3, r); }
    for (const x of [-.3, -.05]) { b.shape('cyl12', V(x, T, .2), V(.07, .05, .07), C('#8a8478')); b.shape('cyl12', V(x, T + .05, .2), V(.075, .04, .075), C('#c87a3a')); b.shape('cyl12', V(x, T + .07, .2), V(.065, .02, .065), C('#7a2a4a')); smoke(b, x, T + .12, .2, r, 2); }
    b.shape('box', V(.35, T, .3), V(.26, .05, .14), C('#a0703f')); for (let k = 0; k < 6; k++) b.shape('box', V(.25 + (k % 3) * .07, T + .05, .27 + Math.floor(k / 3) * .06), V(.05, .03, .04), C('#5a2a3a'));
    people(b, 3, r, i => [[-.2, .35], [.3, .45], [.0, -.3, true]][i]);
    g.add(mesh(b)); return g;
  }

  // zacahuil: el horno de tierra con el tamal gigante envuelto en hojas de plátano, y la gente formada
  function zacahuil(seed = 2003) {
    const g = tile(Array(6).fill('grass'), seed, HUASTECA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(-.2, T, -.2), V(.3, .1, .2), C('#a8643a')); b.shape('ico2', V(-.2, T + .1, -.2), V(.16, .06, .11), C('#b8743a')); smoke(b, -.2, T + .16, -.2, r, 3);
    b.shape('box', V(.25, T, -.1), V(.36, .06, .12), C('#a0703f'));
    b.shape('cyl12', V(.25, T + .08, -.1), V(.04, .3, .04), C('#4f8f3a'), { rot: E(0, 0, Math.PI / 2) }); b.shape('box', V(.25, T + .1, -.06), V(.2, .02, .03), C('#e8a050'));
    for (let i = 0; i < 6; i++) person(b, .25 + (i - 2.5) * .06, T, .1, PEOPLE[i]);
    for (let i = 0; i < 3; i++) bigLeaf(b, -.55 + i * .1, T, .35, 1, r);
    selva(b, r, 6, (x, z) => z > .45 || z < -.5);
    g.add(mesh(b)); return g;
  }

  // taller de cantera: los bloques de cantera rosa, los canteros labrando y las piezas terminadas (columnas, fuentes)
  function cantera(seed = 2004) {
    const g = tile(Array(6).fill('grass'), seed, ALTIPLANO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 6; i++) b.shape('box', V(-.5 + (i % 3) * .14, T + Math.floor(i / 3) * .08, -.4), V(.12, .08, .1), C(i % 2 ? CANTERA : CANTERA2));
    for (const x of [-.1, .15]) { b.shape('box', V(x, T, -.15), V(.12, .1, .1), C(CANTERA)); person(b, x + .08, T, -.15, '#3a3a3a', true); }
    for (let i = 0; i < 4; i++) b.shape('cyl12', V(-.4 + i * .12, T, .2), V(.025, .2, .025), C(CANTERA));
    b.shape('cyl12', V(.35, T, .25), V(.12, .05, .12), C(CANTERA2)); b.shape('cyl12', V(.35, T + .05, .25), V(.04, .1, .04), C(CANTERA)); b.shape('cyl12', V(.35, T + .15, .25), V(.07, .02, .07), C(CANTERA2));
    b.shape('box', V(.45, T, -.35), V(.2, .12, .14), C('#fbf6ec')); b.gable(.45, T + .12, -.35, .22, .16, .06, C('#a8432e'), 0);
    sembrar(b, r, 4, 'maguey', (x, z) => z > .45);
    g.add(mesh(b)); return g;
  }

  // enchiladas potosinas: la cocina con las enchiladas rojas en el comal, el mercado y las mesas
  function enchiladas(seed = 2005) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, 0, T, -.42, .6, .2, .14, '#e8433a', { rot: 0, wins: 3, flat: true });
    for (const x of [-.2, .2]) { b.shape('box', V(x, T, -.2), V(.16, .06, .1), C('#fbf6ec')); b.shape('cyl12', V(x, T + .06, -.2), V(.06, .006, .06), C('#3a3a3a')); for (let k = 0; k < 4; k++) b.shape('box', V(x - .03 + k * .02, T + .066, -.2), V(.015, .006, .04), C('#c8352e')); smoke(b, x, T + .08, -.2, r, 2); }
    for (const [x, z, c] of [[-.35, .1, '#2fa3d9'], [0, .15, '#f2c230'], [.35, .1, '#3a9a6a'], [-.2, .42, '#e84a8a'], [.2, .42, '#f07a1a']]) { b.shape('box', V(x, T, z), V(.16, .05, .1), C(c)); for (const s of [-1, 1]) b.shape('box', V(x, T, z + s * .08), V(.14, .025, .025), C('#a0703f')); }
    people(b, 7, r, i => [[-.35, .02], [-.35, .18], [0, .07], [.35, .18], [-.2, .5], [.2, .34], [.0, -.3]][i]);
    g.add(mesh(b)); return g;
  }

  // piloncillo: los conos de piloncillo secando en sus moldes, el cazo de la miel y la caña amontonada
  function piloncillo(seed = 2006) {
    const g = tile(Array(6).fill('grass'), seed, HUASTECA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.gable(-.25, T + .12, -.3, .4, .3, .1, C('#c8a860'), 0); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(-.25 + dx * .18, T, -.3 + dz * .13), V(.012, .12, .012), C('#8a6a4a'));
    b.shape('cyl12', V(-.25, T, -.3), V(.12, .06, .12), C('#8a8478')); b.shape('cyl12', V(-.25, T + .06, -.3), V(.13, .02, .13), C('#a85a2a')); smoke(b, -.25, T + .1, -.3, r, 3);
    b.shape('box', V(.25, T, .0), V(.4, .05, .2), C('#a0703f'));
    for (let k = 0; k < 18; k++) b.shape('cone8', V(.08 + (k % 6) * .07, T + .05, -.06 + Math.floor(k / 6) * .06), V(.022, .045, .022), C('#8a4a1e'), { rot: E(Math.PI, 0, 0) });
    for (let k = 0; k < 8; k++) b.shape('box', V(-.3 + (r() - .5) * .2, T + .01 + k * .008, .35), V(.3, .01, .01), C('#a6b85a'), { rot: E(0, r() * .3, 0) });
    people(b, 3, r, i => [[-.1, -.25], [.25, .15], [-.4, .3, true]][i]);
    selva(b, r, 6, (x, z) => z > .5 || x > .6);
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // Las Pozas (Xilitla): el jardín surrealista de columnas, escaleras al cielo y arcos de concreto entre la selva y las pozas
  function lasPozas() {
    const g = tile(Array(6).fill('grass'), 2011, HUASTECA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2011);
    const CON = '#d8d4c8';
    laguna(b, .1, .25, .3, .15, { col: '#4fb8c8', shore: '#a89a80' });
    cascada(b, r, .1, .05, .2, T + .12, { pool: false });
    for (const [x, z, h] of [[-.4, -.3, .5], [-.25, -.35, .4], [.3, -.4, .45], [-.5, .1, .35]]) { b.shape('cyl12', V(x, T, z), V(.03, h, .03), C(CON)); b.shape('cone8', V(x, T + h, z), V(.06, .05, .06), C(CON), { rot: E(Math.PI, 0, 0) }); }
    for (let i = 0; i < 8; i++) b.shape('box', V(-.1 + i * .03, T + i * .05, -.4 + i * .01), V(.05, .012, .06), C(CON));
    for (let k = 0; k < 5; k++) { const a0 = k / 5 * Math.PI, a1 = (k + 1) / 5 * Math.PI; bar(b, V(.3 + Math.cos(a0) * .1, T + Math.sin(a0) * .25, -.15), V(.3 + Math.cos(a1) * .1, T + Math.sin(a1) * .25, -.15), .025, CON); }
    b.shape('cone8', V(-.4, T + .5, -.3), V(.03, .1, .03), C(CON));
    selva(b, r, 10, (x, z) => Math.hypot(x - .1, z - .25) > .32 && Math.abs(x) > .1);
    tourists(b, r, 4, () => [(r() - .5) * .3, .0 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Cascada de Tamul: el río turquesa en el cañón y la caída ancha de 105 metros, con las canoas que llegan remando
  function tamul() {
    const g = tile(['grass', 'water', 'grass', 'grass', 'water', 'grass'], 2012, HUASTECA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2012);
    for (const s of [-1, 1]) for (let z = -.75; z <= .75; z += .15) { const w = halfW(z, .96) - .2; if (w < .06) continue; b.shape('box', V(s * (.2 + w / 2), T, z), V(w, .45, .155), C(['#9a9080', '#8a8070'][Math.round(z * 7 + 7) % 2])); b.shape('box', V(s * (.2 + w / 2), T + .45, z), V(w, .03, .155), C('#4f8a3a')); }
    b.shape('box', V(0, T, -.65), V(.42, .45, .1), C('#8a8070'));
    for (let i = 0; i < 6; i++) b.shape('box', V(-.175 + i * .07, T, -.59), V(.065, .44, .02), C(i % 2 ? '#dff4f8' : '#c8ecf4'), { sway: .15 });
    for (let i = 0; i < 5; i++) b.shape('oct1', V((r() - .5) * .35, WY + .01, -.5 + r() * .1), V(.05, .025, .04), C('#f4fbfc'), { sway: .6 });
    for (const z of [.0, .3]) { b.shape('box', V(z * .1, WY, z), V(.04, .02, .14), C('#c8352e')); person(b, z * .1, WY + .015, z, '#f2c230'); }
    g.add(mesh(b)); return g;
  }

  // Sótano de las Golondrinas: el abismo vertical en la selva y la espiral de vencejos que sale al amanecer
  function golondrinas() {
    const g = tile(Array(6).fill('grass'), 2013, HUASTECA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2013);
    b.shape('cyl12', V(0, T - .002, 0), V(.34, .014, .3), C('#8a7a62'));
    b.shape('cyl12', V(0, T + .004, 0), V(.28, .014, .24), C('#121010'));
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; b.shape('box', V(Math.cos(a) * .3, T, Math.sin(a) * .26), V(.05, .04, .06), C('#9a8a72'), { rot: E(0, -a, 0) }); }
    bar(b, V(.3, T + .05, .1), V(-.05, T - .1, .05), .003, '#f2c230'); person(b, .05, T - .02, .07, '#e8433a');
    selva(b, r, 14, (x, z) => Math.hypot(x, z) > .42);
    tourists(b, r, 3, () => [.38, .2 + r() * .1]);
    g.add(mesh(b));
    const birds = [];
    for (let i = 0; i < 14; i++) { const bb = new Builder(); bb.shape('box', V(0, 0, 0), V(.04, .004, .012), C('#2a2a30'), { sway: 2 }); bb.shape('box', V(0, 0, 0), V(.008, .008, .02), C('#2a2a30')); const m = mesh(bb); g.add(m); birds.push(m); }
    g.userData.update = t => birds.forEach((m, i) => { const k = (t * .06 + i / 14) % 1, a = k * 14 + i * .4; m.position.set(Math.cos(a) * (.06 + k * .2), T - .05 + k * .6, Math.sin(a) * (.06 + k * .18)); m.rotation.y = -a; });
    return g;
  }

  // Real de Catorce: el pueblo fantasma de piedra en la sierra, la parroquia de San Francisco y los willys
  function realCatorce() {
    const g = tile(Array(6).fill('grass'), 2014, { grass: { top: '#b8a888', side: '#98886a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2014);
    b.shape('ico2', V(-.2, T - .1, -.5), V(.7, .4, .3), C('#9a8a70'));
    templo(b, .1, -.15, 1.1, 0, { col: '#c8b898', trim: '#b8a888', towers: 1, domeCol: '#c8b898' });
    for (let i = 0; i < 10; i++) { const x = -.65 + (i % 5) * .3 + (r() - .5) * .06, z = .2 + Math.floor(i / 5) * .25; if (!inHex(x, z, .86)) continue; b.shape('box', V(x, T, z), V(.16, .1 + r() * .05, .13), C(['#c8b898', '#b8a888', '#a89878'][i % 3])); if (i % 3 === 0) b.shape('box', V(x + .04, T + .1, z), V(.06, .04, .13), C('#a89878')); }
    b.shape('box', V(-.3, T + .02, .0), V(.07, .04, .11), C('#5a6a3a')); b.shape('box', V(-.3, T + .06, -.01), V(.06, .006, .07), C('#5a6a3a'));
    sembrar(b, r, 6, 'maguey', (x, z) => z > .55 || x > .55);
    tourists(b, r, 4, () => [(r() - .5) * .4, .05 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Puente de Dios: la poza turquesa dentro de la cueva, con la luz que entra y la cascada al fondo
  function puenteDios() {
    const g = tile(Array(6).fill('grass'), 2015, HUASTECA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2015);
    laguna(b, 0, .05, .38, .28, { col: '#2fc8d8', shore: '#9a9080' });
    for (let k = 0; k < 7; k++) { const a0 = k / 7 * Math.PI, a1 = (k + 1) / 7 * Math.PI; bar(b, V(Math.cos(a0) * .4, T + Math.sin(a0) * .3, -.15), V(Math.cos(a1) * .4, T + Math.sin(a1) * .3, -.15), .12, '#8a8070', .3); }
    for (let i = 0; i < 6; i++) b.shape('cone4', V(-.25 + i * .1, T + .28, -.15), V(.02, .07, .02), C('#c8b898'), { rot: E(Math.PI, 0, 0) });
    b.shape('box', V(0, T, -.32), V(.08, .3, .02), C('#dff4f8'), { sway: .2 });
    for (let i = 0; i < 4; i++) b.shape('oct1', V((r() - .5) * .4, T + .01, .1 + r() * .15), V(.012, .012, .012), C('#c68a5a'));
    selva(b, r, 8, (x, z) => z > .35 || Math.abs(x) > .5);
    g.add(mesh(b)); return g;
  }

  // Cascadas de Micos: el río turquesa que baja en pozas redondas con bordes de travertino, las caídas blancas, los que brincan con chaleco, los kayaks y la selva en las laderas
  function micos(seed = 2016) {
    const g = tile(Array(6).fill('grass'), seed, HUASTECA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const AG = ['#3fc8d8', '#5fd8e0', '#2fb8d0', '#4fd0dc'], TR = '#e8dcc0';
    // las laderas de selva a los dos lados, más altas que el río
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const z = -.5 + k * .33, x = s * (.45 + (k % 2) * .04); if (inHex(x, z, .66)) b.shape('ico2', V(x, T - .08, z), V(.2, .22 - k * .02, .2), C(['#4f9a44', '#5aa64a'][k % 2]), { jitter: .08, rand: r }); }
    // las pozas: de atrás (alta) hacia adelante (baja), cada una con su borde de travertino y su caída
    const N = 5, P = [];
    for (let i = 0; i < N; i++) { const z = -.6 + i * .3, x = Math.sin(i * 1.3) * .08, y = T + (N - 1 - i) * .06, w = .26 + (i % 2) * .05; P.push([x, z, y, w]); }
    P.forEach(([x, z, y, w], i) => {
      b.shape('cyl12', V(x, T, z), V(w, y - T + .012, .15), C(TR));
      b.shape('cyl12', V(x, y + .008, z), V(w - .03, .008, .12), C(AG[i % 4]));
      b.shape('cyl12', V(x + .03, y + .012, z - .02), V(w * .4, .006, .05), C('#8ae8ec'));
      if (i < N - 1) {
        // la caída: cortinas blancas desde el borde de esta poza a la de abajo, con espuma al pie
        const [nx, nz, ny] = P[i + 1], fz = z + .14;
        for (let k = 0; k < 4; k++) { const fx = x - w * .5 + (k + .5) * w / 4 + (r() - .5) * .02; b.shape('box', V(fx, ny + .012, fz), V(w / 4 - .01, y - ny, .014), C(k % 2 ? '#e8f8fa' : '#c8eef2'), { sway: .15 }); }
        for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (k - 1) * .08, ny + .02, fz + .04), V(.05, .02, .03), C('#f4fbfc'), { sway: .6 });
      }
    });
    // los que brincan: uno en el aire, otros en la orilla con chaleco naranja y casco, y un kayak
    const [jx, jz, jy] = P[1]; person(b, jx - .02, jy + .12, jz + .16, '#2a6fb5'); b.shape('box', V(jx - .02, jy + .135, jz + .16), V(.03, .025, .022), C('#f07a1a'));
    for (let i = 0; i < 4; i++) { const [px, pz, py, pw] = P[i]; const x = px + (i % 2 ? 1 : -1) * (pw - .02); person(b, x, py + .012, pz, PEOPLE[i]); b.shape('box', V(x, py + .028, pz), V(.03, .022, .022), C('#f07a1a')); b.shape('oct1', V(x, py + .066, pz), V(.014, .008, .014), C(['#e8433a', '#f2c230'][i % 2])); }
    const [kx, kz, ky] = P[N - 1]; b.shape('box', V(kx + .05, ky + .016, kz), V(.03, .015, .12), C('#e8433a'), { rot: E(0, .4, 0) }); person(b, kx + .05, ky + .016, kz, '#2a2a2a');
    // la selva arriba de las laderas
    for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, x = s * (.42 + r() * .25), z = (r() - .5) * 1.4; if (!inHex(x, z, .86)) continue; (i % 3 ? ceiba : bigLeaf)(b, x, T + .06, z, .8 + r() * .3, r); }
    g.add(mesh(b)); return g;
  }

  // la Media Luna: el manantial de agua cristalina en forma de media luna, con el fondo que se ve (arena clara, plantas y los ojos de agua azul oscuro), los buzos, los muelles de madera y las palmas
  function mediaLuna(seed = 2017) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#9aaa6a', side: '#7a8a4e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const arco = (k, n, R = .36) => { const a = Math.PI * (.08 + k / (n - 1) * .84); return [Math.cos(a) * R, -Math.sin(a) * R * .8 + .12]; };
    // la orilla de tierra clara y el agua en capas: orilla turquesa clara, fondo de arena, plantas y el centro más hondo
    for (let k = 0; k < 14; k++) { const [x, z] = arco(k, 14); b.shape('cyl12', V(x, T - .004, z), V(.15, .016, .14), C('#d8cca8')); }
    for (let k = 0; k < 14; k++) { const [x, z] = arco(k, 14); b.shape('cyl12', V(x, T - .002, z), V(.125, .016, .115), C('#9ae4e8')); }
    for (let k = 0; k < 14; k++) { const [x, z] = arco(k, 14); b.shape('cyl12', V(x, T, z), V(.08, .016, .07), C('#5ac8d8')); }
    for (let k = 0; k < 9; k++) { const [x, z] = arco(k * 1.6, 14); b.shape('cyl12', V(x + (r() - .5) * .04, T + .002, z + (r() - .5) * .04), V(.035, .016, .03), C('#1f6a9a')); }
    for (let k = 0; k < 10; k++) { const [x, z] = arco(r() * 13, 14); b.shape('oct1', V(x + (r() - .5) * .12, T + .006, z + (r() - .5) * .1), V(.025, .006, .02), C(['#4f9a5a', '#6aaa50'][k % 2])); }
    // los buzos: las aletas, el tubo naranja y las burbujas en la superficie
    for (let i = 0; i < 5; i++) { const [x, z] = arco(1.5 + i * 2.4, 14); b.shape('box', V(x, T + .016, z), V(.016, .006, .05), C('#2a2a2a'), { rot: E(0, r() * 3, 0) }); b.shape('box', V(x + .012, T + .02, z), V(.004, .02, .004), C('#f07a1a')); for (let k = 0; k < 2; k++) b.shape('ico0', V(x + .02 + k * .015, T + .02, z + .01), V(.006, .006, .006), C('#f4fbfc')); }
    // los muelles de madera en la orilla de adentro, las palapas y los vestidores
    for (const k of [3, 7, 11]) { const [x, z] = arco(k, 14, .24); franja(b, x * .7, z * .7 + .04, x, z, .05, '#a0703f', { y: T + .012, h: .01 }); }
    for (const [x, z] of [[-.08, .25], [.12, .28], [.3, .45]]) palapa(b, x, T, z, 1);
    b.shape('box', V(-.35, T, .45), V(.16, .08, .1), C('#e8dcc4')); b.gable(-.35, T + .08, .45, .18, .12, .04, C('#c8553d'), 0);
    // el canal de salida, palmas y la sierra seca al fondo
    franja(b, .32, -.08, .6, .3, .06, '#5ac8d8', { y: T - .002 });
    for (const [x, z] of [[.0, .4], [.2, .12], [-.2, .18], [.45, .2], [-.5, .25]]) palm(b, x, T, z, .9 + r() * .2, r, false);
    for (const [x, z, s] of [[-.4, -.6, .2], [.3, -.62, .16]]) b.shape('ico2', V(x, T - .06, z), V(s * 1.3, s, s * .7), C('#9a9a6a'), { jitter: .1, rand: r });
    tourists(b, r, 6, () => [(r() - .5) * .5, .3 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // la Caja del Agua: la fuente neoclásica de cantera, como un templete redondo, en la calzada
  function cajaAgua() {
    const g = tile(Array(6).fill('grass'), 2018, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2018);
    b.shape('box', V(0, T - .002, 0), V(.3, .012, 1.6), C('#c8bca6'));
    b.shape('cyl12', V(0, T, 0), V(.18, .05, .18), C(CANTERA2));
    b.shape('cyl12', V(0, T + .05, 0), V(.1, .22, .1), C(CANTERA));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('cyl12', V(Math.cos(a) * .13, T + .05, Math.sin(a) * .13), V(.012, .2, .012), C('#f2e6d0')); }
    b.shape('cyl12', V(0, T + .25, 0), V(.15, .03, .15), C(CANTERA2)); b.shape('ico2', V(0, T + .28, 0), V(.1, .08, .1), C(CANTERA)); b.shape('cone8', V(0, T + .35, 0), V(.03, .08, .03), C(CANTERA2));
    for (const s of [-1, 1]) for (let z = -.6; z <= .6; z += .3) if (Math.abs(z) > .2) jacaranda(b, s * .25, z, 1, r);
    tourists(b, r, 8, () => [(r() - .5) * .16, (r() - .5) * 1.2]);
    g.add(mesh(b)); return g;
  }

  // Teatro de la Paz: la fachada neoclásica con su pórtico de columnas y las estatuas en lo alto
  function teatroPaz() {
    const g = tile(Array(6).fill('grass'), 2019, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2019);
    b.shape('box', V(0, T, -.35), V(.7, .3, .36), C(CANTERA));
    for (let i = 0; i < 6; i++) b.shape('cyl12', V(-.25 + i * .1, T, -.13), V(.02, .26, .02), C('#f6ecd8'));
    b.shape('box', V(0, T + .26, -.13), V(.62, .05, .06), C(CANTERA2)); b.shape('cone4', V(0, T + .31, -.13), V(.34, .08, .05), C(CANTERA));
    for (let i = 0; i < 5; i++) { const x = -.24 + i * .12; b.shape('box', V(x, T + .3, -.32), V(.025, .05, .025), C('#5a5a4a')); b.shape('oct1', V(x, T + .37, -.32), V(.012, .014, .012), C('#5a5a4a')); }
    b.shape('box', V(0, T - .002, .35), V(1, .012, .45), C('#ddd2bc'));
    tourists(b, r, 8, () => [(r() - .5) * .9, .15 + r() * .4]);
    g.add(mesh(b)); return g;
  }

  // Templo del Carmen: la fachada churrigueresca más labrada de la ciudad, con su cúpula de azulejo
  function carmen() {
    const g = tile(Array(6).fill('grass'), 2020, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2020);
    templo(b, 0, -.2, 1.5, 0, { col: CANTERA, trim: CANTERA2, towers: 1, domeCol: '#2f8fb5' });
    for (let j = 0; j < 6; j++) for (let k = 0; k < 4; k++) b.shape(j % 2 ? 'oct1' : 'box', V(-.09 + k * .06, T + .04 + j * .05, -.2 + .047), V(.022, .022, .008), C('#f2dcc0'));
    b.shape('box', V(0, T - .002, .3), V(.9, .012, .4), C('#ddd2bc'));
    sembrar(b, r, 4, 'jacaranda', (x, z) => Math.abs(x) > .4 && z > 0);
    tourists(b, r, 6, () => [(r() - .5) * .7, .2 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Tamtoc: la zona huasteca con sus plataformas redondas, los canales de agua y el monumento de la escarificación
  function tamtoc() {
    const g = tile(Array(6).fill('grass'), 2021, HUASTECA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2021);
    for (const [x, z, rr, h] of [[-.2, -.2, .25, .18], [.35, -.15, .14, .1], [.1, .3, .12, .08]]) for (let k = 0; k < 3; k++) b.shape('cyl12', V(x, T + k * h / 3, z), V(rr * (1 - k * .25), h / 3, rr * (1 - k * .25)), C(k % 2 ? '#a89a80' : '#b8aa90'));
    b.shape('box', V(-.35, T - .002, .25), V(.3, .012, .06), C('#5fb3c8'));
    b.shape('box', V(-.45, T, .45), V(.1, .14, .03), C('#9a9080')); b.shape('oct1', V(-.45, T + .1, .467), V(.03, .03, .004), C('#7a7062'));
    selva(b, r, 10, (x, z) => !inHex(x, z, .6));
    tourists(b, r, 4, () => [(r() - .5) * .5, .05 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Cascadas de Tamasopo: las cascadas en abanico y el puente de piedra natural, con bañistas en las pozas
  function tamasopo() {
    const g = tile(Array(6).fill('grass'), 2022, HUASTECA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2022);
    for (let i = 0; i < 5; i++) { const x = -.5 + i * .25; b.shape('ico1', V(x, T - .02, -.42), V(.16, .28, .15), C(['#8a8070', '#9a9080'][i % 2]), { jitter: .1, rand: r }); cascada(b, r, x, -.28, .08, T + .22, { pool: false }); }
    laguna(b, 0, .0, .5, .22, { col: '#4fc8d0', shore: '#9a9080' });
    for (let i = 0; i < 6; i++) b.shape('oct1', V((r() - .5) * .7, T + .01, (r() - .5) * .3), V(.012, .012, .012), C('#c68a5a'));
    selva(b, r, 8, (x, z) => z > .3);
    g.add(mesh(b)); return g;
  }

  // Plaza de Armas de San Luis: el kiosko, la catedral de torres gemelas y el Palacio de Gobierno
  function plazaArmas() {
    const g = tile(Array(6).fill('grass'), 2023, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2023);
    templo(b, -.25, -.4, 1.1, 0, { col: CANTERA, trim: CANTERA2, domeCol: '#e8b860' });
    b.shape('box', V(.45, T, -.3), V(.28, .2, .36), C('#e8dcc4')); for (let k = 0; k < 4; k++) b.shape('box', V(.31, T + .05 + (k % 2) * .08, -.42 + Math.floor(k / 2) * .2), V(.004, .06, .06), C('#5a6a7a'));
    b.shape('cyl12', V(0, T, .2), V(.12, .03, .12), C('#e6dcc6')); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('cyl6', V(Math.cos(a) * .09, T + .03, .2 + Math.sin(a) * .09), V(.006, .1, .006), C('#3a3a3a')); } b.shape('ico1', V(0, T + .14, .2), V(.1, .06, .1), C('#3a5a3a'));
    for (const [x, z] of [[-.45, .2], [.45, .25], [-.25, .5], [.25, .5]]) parkTree(b, x, z, .9, r);
    tourists(b, r, 8, () => [(r() - .5) * .8, .05 + r() * .4]);
    g.add(mesh(b)); return g;
  }

  // el Túnel de Ogarrio: la boca del túnel de 2 km en la sierra, la fila de willys y los paseantes a caballo
  function ogarrio() {
    const g = tile(Array(6).fill('grass'), 2024, { grass: { top: '#b8a888', side: '#98886a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2024);
    b.shape('ico2', V(0, T - .1, -.4), V(.8, .5, .4), C('#9a8a70'));
    b.shape('box', V(0, T, -.05), V(.3, .22, .06), C('#b8a888')); b.shape('box', V(0, T, -.018), V(.12, .14, .006), C('#1a1816')); b.shape('cyl12', V(0, T + .14, -.018), V(.06, .006, .06), C('#1a1816'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(0, T - .002, .35), V(.16, .012, .8), C('#c8b898'));
    for (let i = 0; i < 3; i++) { const z = .15 + i * .15; b.shape('box', V(.04, T + .02, z), V(.06, .04, .1), C(['#5a6a3a', '#c8352e', '#3b6e8f'][i])); b.shape('box', V(.04, T + .06, z - .01), V(.055, .006, .07), C('#5a5a52')); }
    for (let i = 0; i < 2; i++) { cow(b, -.08, T, .25 + i * .15, 0, r, true); person(b, -.08, T + .05, .25 + i * .15, '#fbf6ec', true); }
    sembrar(b, r, 8, 'maguey', (x, z) => Math.abs(x) > .2 && z > -.1);
    g.add(mesh(b)); return g;
  }

  // Calzada y Santuario de Guadalupe: el santuario de dos torres al final de la calzada arbolada con sus bancas
  function santuario() {
    const g = tile(Array(6).fill('grass'), 2025, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2025);
    templo(b, 0, -.45, 1.3, 0, { col: '#f2e2c8', trim: CANTERA2, domeCol: '#e8b860' });
    b.shape('box', V(0, T - .002, .2), V(.26, .012, 1.1), C('#c8bca6'));
    for (const s of [-1, 1]) for (let z = -.15; z <= .7; z += .17) { if (!inHex(s * .2, z, .9)) continue; jacaranda(b, s * .2, z, 1, r); b.shape('box', V(s * .14, T, z + .08), V(.02, .025, .08), C(CANTERA)); }
    tourists(b, r, 8, () => [(r() - .5) * .16, -.15 + r() * .8]);
    g.add(mesh(b)); return g;
  }

  return {
    rebozos, quesoTuna, zacahuil, cantera, enchiladas, piloncillo,
    lasPozas, tamul, golondrinas, realCatorce, puenteDios, micos, mediaLuna, cajaAgua,
    teatroPaz, carmen, tamtoc, tamasopo, plazaArmas, ogarrio, santuario,
  };
});
