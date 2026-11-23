// Guerrero: medianos y pro. Se registra como «gro».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, house, palm, palapa, boat, foam } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const PLATA = '#d8dce2', PLATA2 = '#b8bcc4';
const COSTA = ['sea', 'sea', 'sea', 'beach', 'beach', 'beach'];
const HOTEL = ['#fbf6ec', '#f2e6cc', '#e8dcc4', '#d8e4ea', '#f6d36b', '#e8b4a0'];

registrar('gro', ctx => {
  const { tile, mesh, T } = ctx;
  const { parkTree, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, laguna, estatua, lancha, sembrar } = estadoKit(T);
  const WY = T * .35, BY = T * .62; // nivel del mar y de la arena
  const sombrilla = (b, x, y, z, col) => { b.shape('cyl6', V(x, y, z), V(.004, .1, .004), C('#5a4632')); b.shape('cone8', V(x, y + .09, z), V(.07, .025, .07), C(col)); b.shape('box', V(x + .05, y, z), V(.04, .01, .08), C('#fbf6ec')); };
  // casas blancas de teja que suben por el cerro (Taxco)
  const taxco = (b, r, keep) => { for (let z = -.72; z <= .72; z += .15) for (let x = -.85; x <= .85; x += .15) { const xx = x + (r() - .5) * .04, zz = z + (r() - .5) * .04; if (!inHex(xx, zz, .86) || !keep(xx, zz)) continue; const y = Math.max(0, (-zz + .3) * .1); if (y > .004) b.shape('box', V(xx, T, zz), V(.12, y, .1), C('#b8a88a')); b.shape('box', V(xx, T + y, zz), V(.11, .07, .09), C('#fbf8f0')); b.gable(xx, T + y + .07, zz, .13, .11, .04, C('#b8432e'), 0); } };

  // ================= MEDIANOS =================

  // taller de platería (Taxco): mesas con piezas de plata brillando, el soplete y la vitrina
  function plateria(seed = 1001) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, 0, T, -.42, .6, .2, .14, '#fbf8f0', { rot: 0, wins: 3, roof: '#b8432e' });
    for (const [x, z] of [[-.32, -.08], [.0, -.08], [.32, -.08]]) { b.shape('box', V(x, T, z), V(.22, .06, .12), C('#6a4a3a')); for (let k = 0; k < 6; k++) b.shape(k % 2 ? 'cyl12' : 'box', V(x - .07 + (k % 3) * .07, T + .06, z - .03 + Math.floor(k / 3) * .06), V(.022, .012, .022), C(k % 3 ? PLATA : PLATA2)); person(b, x, T, z + .11, '#3b6e8f'); }
    b.shape('box', V(-.2, T, .42), V(.4, .12, .1), C('#5a3a2a')); b.shape('box', V(-.2, T + .12, .42), V(.4, .06, .1), C('#cfe6ee'));
    for (let k = 0; k < 8; k++) b.shape('ico0', V(-.36 + k * .045, T + .13, .42), V(.012, .012, .012), C(PLATA));
    people(b, 4, r, i => [[.2, .45], [.35, .45], [-.45, .25], [.5, .2]][i]);
    g.add(mesh(b)); return g;
  }

  // copra: el palmar de coco, la copra secándose en tendales y el burro con las cargas
  function copra(seed = 1002) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#b8b07a', side: '#94905e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let i = 0; i < 14; i++) { const x = (r() - .5) * 1.6, z = -.7 + r() * .9; if (inHex(x, z, .86)) palm(b, x, T, z, 1 + r() * .3, r, true); }
    for (let k = 0; k < 3; k++) { const z = .25 + k * .15; b.shape('box', V(-.15, T, z), V(.6, .02, .1), C('#8a6a4a')); for (let i = 0; i < 10; i++) b.shape('box', V(-.42 + i * .06, T + .02, z), V(.04, .012, .06), C(['#e8dcc0', '#c8a878'][i % 2])); }
    b.shape('box', V(.45, T, .4), V(.2, .1, .14), C('#c9a27a')); b.gable(.45, T + .1, .4, .22, .16, .08, C('#c8a860'), 0);
    for (let k = 0; k < 6; k++) b.shape('ico0', V(.3 + (k % 3) * .03, T + .015 + Math.floor(k / 3) * .025, .2), V(.018, .018, .018), C('#6b4a2e'));
    people(b, 3, r, i => [[-.3, .15, true], [.2, .3, true], [.4, .2]][i]);
    g.add(mesh(b)); return g;
  }

  // pescado a la talla: la ramada en la playa con el pescado abierto en la parrilla y las mesas en la arena
  function pescadoTalla(seed = 1003) {
    const g = tile(COSTA, seed, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const x0 = -.35, z0 = -.25;
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(x0 + dx * .18, BY, z0 + dz * .12), V(.008, .16, .008), C('#8a6a4a'));
    b.shape('box', V(x0, BY + .16, z0), V(.44, .03, .32), C('#c8a860'), { rot: E(.05, 0, 0) });
    b.shape('box', V(x0 - .1, BY, z0 - .05), V(.14, .06, .08), C('#8a8478')); b.shape('box', V(x0 - .1, BY + .06, z0 - .05), V(.14, .006, .08), C('#3a3a3a'));
    for (let k = 0; k < 2; k++) b.shape('oct1', V(x0 - .13 + k * .06, BY + .068, z0 - .05), V(.025, .006, .014), C('#e8743a'));
    smoke(b, x0 - .1, BY + .1, z0 - .05, r, 2);
    for (const [x, z, col] of [[-.15, .05, '#2fa3d9'], [.05, -.1, '#f2c230'], [-.4, .1, '#e84a8a']]) sombrilla(b, x, BY, z, col);
    boat(b, .3, WY, .2, .8, '#2f6fb5');
    for (const [x, z] of [[x0 + .05, z0 + .05], [-.1, .1], [.1, -.05], [-.35, .2]]) person(b, x, BY, z, PEOPLE[Math.floor(r() * 8)]);
    g.add(mesh(b)); return g;
  }

  // lacas de Olinalá: las cajitas y bules de madera laqueada con flores y animales, y el taller
  function olinala(seed = 1004) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.15, T, -.42, .5, .2, .13, '#f2e6cc', { rot: 0, wins: 2, roof: '#b8432e' });
    const LC = ['#c8352e', '#1f2a44', '#e2ae3a', '#2a6a4a', '#e84a8a'];
    for (let i = 0; i < 12; i++) { const x = -.5 + (i % 6) * .2, z = -.05 + Math.floor(i / 6) * .3, c = LC[i % 5]; if (!inHex(x, z, .86)) continue; if (i % 3 === 0) { b.shape('box', V(x, T, z), V(.12, .07, .08), C(c)); b.shape('box', V(x, T + .07, z), V(.125, .015, .085), C(LC[(i + 2) % 5])); for (let k = 0; k < 3; k++) b.shape('oct1', V(x - .04 + k * .04, T + .035, z + .041), V(.012, .012, .004), C(LC[(i + k + 1) % 5])); } else if (i % 3 === 1) { b.shape('ico1', V(x, T + .05, z), V(.05, .05, .05), C(c)); b.shape('cyl12', V(x, T + .1, z), V(.02, .02, .02), C(c)); } else { b.shape('cyl12', V(x, T, z), V(.07, .02, .07), C(c)); for (let k = 0; k < 4; k++) b.shape('oct1', V(x + Math.cos(k * 1.57) * .04, T + .021, z + Math.sin(k * 1.57) * .04), V(.012, .004, .012), C(LC[(i + k + 1) % 5])); } }
    people(b, 3, r, i => [[-.3, .55], [.2, .55], [.45, -.2]][i]);
    g.add(mesh(b)); return g;
  }

  // huerta de mangos (Tierra Caliente): árboles redondos cargados de mangos y las cajas
  function mangos(seed = 1005) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#8faa5a', side: '#6f8a44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.62; z <= .62; z += .27) for (let x = -.75; x <= .75; x += .27) { const xx = x + (Math.round(z * 4) % 2 ? .13 : 0); if (!inHex(xx, z, .84) || (xx > .2 && z > .2)) continue; b.shape('trunk', V(xx, T, z), V(.02, .06, .02), C('#5a4430')); b.shape('oct1', V(xx, T + .12, z), V(.11, .09, .11), C('#3a7a36'), { sway: .3 }); for (let k = 0; k < 3; k++) { const a = r() * 6.28; b.shape('box', V(xx + Math.cos(a) * .09, T + .07 + r() * .06, z + Math.sin(a) * .09), V(.016, .022, .016), C(['#f2a030', '#e8c030', '#d84a2a'][k])); } }
    for (let k = 0; k < 6; k++) b.shape('box', V(.35 + (k % 3) * .07, T + Math.floor(k / 3) * .04, .45), V(.06, .04, .05), C('#c9a27a'));
    b.shape('box', V(.45, T + .03, .3), V(.1, .05, .18), C('#e8433a')); b.shape('box', V(.45, T + .07, .25), V(.09, .04, .06), C('#cfe6ee'));
    people(b, 3, r, i => [[-.2, .0, true], [.3, .55], [.15, -.3, true]][i]);
    g.add(mesh(b)); return g;
  }

  // pozolería (jueves de pozole verde): la fonda con las ollas, el mezcal y las mesas
  function pozole(seed = 1006) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, 0, T, -.42, .6, .2, .14, '#3a9a6a', { rot: 0, wins: 3, flat: true });
    b.shape('box', V(0, T + .12, -.318), V(.3, .03, .004), C('#fbf6ec'));
    for (const x of [-.25, 0, .25]) { b.shape('cyl12', V(x, T, -.2), V(.07, .09, .07), C('#5a5048')); b.shape('cyl12', V(x, T + .09, -.2), V(.065, .006, .065), C('#5a8a3a')); smoke(b, x, T + .12, -.2, r, 2); }
    for (const [x, z, col] of [[-.35, .1, '#e84a8a'], [0, .15, '#f2c230'], [.35, .1, '#2fa3d9'], [-.2, .45, '#e8433a'], [.2, .45, '#3a9a6a']]) { b.shape('box', V(x, T, z), V(.16, .05, .1), C(col)); for (let k = 0; k < 2; k++) b.shape('cyl12', V(x - .04 + k * .08, T + .05, z), V(.022, .015, .022), C('#5a8a3a')); for (const s of [-1, 1]) b.shape('box', V(x, T, z + s * .08), V(.14, .025, .025), C('#a0703f')); }
    people(b, 8, r, i => [[-.35, .02], [-.35, .18], [0, .07], [0, .23], [.35, .18], [-.2, .53], [.2, .37], [.2, .53]][i]);
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // La Quebrada: el acantilado sobre el mar, la capillita en lo alto y el clavadista que se avienta
  function quebrada() {
    const g = tile(['sea', 'sea', 'sea', 'sea', 'grass', 'grass'], 1011, { grass: { top: '#8a8a6a', side: '#6e6e52' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1011);
    // dos paredes de roca y el canal de mar entre ellas
    for (const [x, z, w, h] of [[-.35, -.15, .3, .55], [.3, -.25, .32, .5], [-.4, .2, .22, .4]]) { b.shape('box', V(x, WY - .05, z), V(w * .8, h * .85, .24), C('#7a6a5a'), { rot: E(0, (r() - .5) * .3, 0) }); b.shape('ico1', V(x, WY + h * .45, z), V(w * .62, h * .55, .2), C('#8a7a6a'), { jitter: .12, rand: r }); b.shape('oct1', V(x, WY - .05 + h, z), V(w * .4, .03, .12), C('#6f8a4a')); }
    b.shape('box', V(-.35, WY + .5, -.15), V(.08, .06, .06), C('#fbf6ec')); b.shape('cone4', V(-.35, WY + .56, -.15), V(.06, .04, .05), C('#c8553d'));
    b.shape('box', V(.3, WY + .45, -.25), V(.2, .006, .1), C('#d8ccb2'));
    for (let i = 0; i < 6; i++) person(b, .2 + i * .04, WY + .455, -.2, PEOPLE[i]);
    for (let i = 0; i < 4; i++) foam(b, (r() - .5) * .3, WY + .004, .1 + r() * .3, .08, r() * 6);
    g.add(mesh(b));
    const db = new Builder(); db.shape('box', V(0, 0, 0), V(.014, .05, .014), C('#c68a5a')); db.shape('oct1', V(0, .06, 0), V(.01, .01, .01), C('#c68a5a')); db.shape('box', V(0, .02, 0), V(.016, .016, .016), C('#c8352e'));
    const diver = mesh(db); g.add(diver);
    const from = V(-.25, WY + .5, -.12), to = V(-.02, WY - .02, .15);
    g.userData.update = t => { const p = (t * .25) % 1; if (p < .35) { diver.position.copy(from); diver.rotation.set(0, 0, 0); } else if (p < .7) { const k = (p - .35) / .35; diver.position.lerpVectors(from, to, k); diver.position.y += Math.sin(k * Math.PI) * .12; diver.rotation.set(0, 0, -k * Math.PI * .9); } else { diver.position.copy(to); diver.position.y = WY - .1; } };
    return g;
  }

  // Santa Prisca (Taxco): el templo barroco de cantera rosa con sus torres labradas, entre casas blancas
  function santaPrisca() {
    const g = tile(Array(6).fill('grass'), 1012, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1012);
    templo(b, 0, -.15, 1.75, 0, { col: '#e0a088', trim: '#c88070', domeCol: '#3a8fb5', roof: '#b8735a', tall: 1.1 });
    for (const s of [-1, 1]) for (let j = 0; j < 6; j++) b.shape('box', V(s * .228, T + .22 + j * .06, -.15 + .068), V(.02, .02, .006), C('#f2c8b0'));
    for (let j = 0; j < 5; j++) for (let k = 0; k < 3; k++) b.shape('oct1', V(-.06 + k * .06, T + .06 + j * .06, -.15 + .062), V(.016, .02, .006), C('#f2c8b0'));
    taxco(b, r, (x, z) => (Math.abs(x) > .48 || z > .35) && z > -.6);
    tourists(b, r, 6, () => [(r() - .5) * .6, .1 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Teleférico de Taxco: el pueblo blanco de teja trepando la ladera, Santa Prisca rosada con sus dos torres, el cerro con el hotel arriba y las góndolas rojas subiendo por el cable entre sus torres
  function telefericoTaxco(seed = 1013) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#8a9a5a', side: '#6e7e44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // el cerro del hotel, adentro de la loseta, con su vegetación y el hotel blanco arriba
    const hx = -.3, hz = -.42;
    b.shape('ico2', V(hx, T - .14, hz), V(.4, .48, .3), C('#7a8a50'), { jitter: .05, rand: r });
    for (let k = 0; k < 8; k++) { const a = r() * 6.28, d = .15 + r() * .15; b.shape('oct1', V(hx + Math.cos(a) * d, T + .12 + (1 - d / .3) * .12, hz + Math.sin(a) * d * .7), V(.05, .03, .05), C('#5f7a40')); }
    const top = T + .33;
    b.shape('box', V(hx, top - .02, hz), V(.24, .08, .12), C('#fbf6ec')); b.shape('box', V(hx, top + .06, hz), V(.25, .012, .13), C('#b8432e'));
    for (let k = 0; k < 5; k++) b.shape('box', V(hx - .09 + k * .045, top + .01, hz + .061), V(.025, .03, .004), C('#5a7a9a'));
    // el pueblo: casas blancas de teja en terrazas que suben hacia el cerro, con sus muros de contención
    for (let z = -.1; z <= .7; z += .13) for (let x = -.75; x <= .75; x += .14) {
      const xx = x + (r() - .5) * .04, zz = z + (r() - .5) * .04; if (!inHex(xx, zz, .84) || Math.hypot(xx - .05, zz - .2) < .2 || Math.abs(xx - (.45 - (zz - .55) * .9)) < .07) continue;
      const y = Math.max(0, (.3 - zz) * .12); if (y > .004) b.shape('box', V(xx, T, zz), V(.13, y, .11), C('#b8a88a'));
      b.shape('box', V(xx, T + y, zz), V(.11, .07, .09), C('#fbf8f0')); b.gable(xx, T + y + .07, zz, .13, .11, .04, C('#b8432e'), 0);
      if (r() < .5) b.shape('box', V(xx, T + y + .02, zz + .046), V(.02, .035, .004), C('#5a3a26'));
    }
    // Santa Prisca: la fachada rosa de cantera con sus dos torres labradas y la cúpula de azulejo
    templo(b, .05, .15, .9, 0, { col: '#e8b0a0', trim: '#d89080', towers: 2, domeCol: '#e8c860', roof: '#c8907a', tall: 1.2 });
    // las estaciones y torres del teleférico
    const A = V(.5, T + .16, .62), B = V(hx + .12, top + .12, hz + .02);
    b.shape('box', V(A.x, T, A.z), V(.12, .14, .1), C('#e8dcc4')); b.shape('box', V(A.x, T + .14, A.z), V(.13, .012, .11), C('#7a8a9a'));
    b.shape('box', V(B.x, top - .02, B.z), V(.08, .12, .08), C('#e8dcc4'));
    const M = V((A.x + B.x) / 2, 0, (A.z + B.z) / 2); M.y = (A.y + B.y) / 2 + .02;
    for (const s of [-1, 1]) bar(b, V(M.x + s * .02, T, M.z), V(M.x, M.y, M.z), .01, '#8a8a8a');
    bar(b, A, M, .004, '#3a3a3a'); bar(b, M, B, .004, '#3a3a3a');
    tourists(b, r, 6, () => [.05 + (r() - .5) * .3, .32 + r() * .1]);
    g.add(mesh(b));
    const cabs = [0, 1, 2].map(i => { const cb = new Builder(); cb.shape('box', V(0, -.05, 0), V(.04, .035, .03), C('#e8433a')); cb.shape('box', V(0, -.03, .016), V(.03, .015, .002), C('#cfe6ee')); cb.shape('box', V(0, -.02, 0), V(.003, .03, .003), C('#3a3a3a')); const m = mesh(cb); g.add(m); return m; });
    g.userData.update = t => cabs.forEach((m, i) => { const k = (t * .05 + i / 3) % 1; if (k < .5) m.position.lerpVectors(A, M, k * 2); else m.position.lerpVectors(M, B, k * 2 - 1); });
    return g;
  }

  // Bahía de Acapulco: la playa en curva, la costera con hoteles altos y los barquitos
  function bahiaAcapulco() {
    const g = tile(['sea', 'sea', 'sea', 'beach', 'grass', 'beach'], 1014, { grass: { top: '#7f9a5a', side: '#647e44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1014);
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.1 + i * .1), x = Math.cos(a) * .62, z = Math.sin(a) * .55 + .05; const h = .2 + r() * .3; b.shape('box', V(x, T, z), V(.1, h, .09), C(HOTEL[i % 6]), { rot: E(0, -a, 0) }); for (let y = .04; y < h; y += .04) b.shape('box', V(x, T + y, z), V(.102, .008, .092), C('#8fb3c9'), { rot: E(0, -a, 0) }); }
    for (let i = 0; i < 6; i++) { const a = Math.PI * (1.15 + i * .14); sombrilla(b, Math.cos(a) * .38, BY, Math.sin(a) * .34 + .05, ['#e8433a', '#2fa3d9', '#f2c230'][i % 3]); }
    for (const [x, z, rot, c] of [[.2, .35, .4, '#fbf6ec'], [-.25, .4, 1.2, '#2f6fb5'], [.45, .1, 2, '#f2c230']]) boat(b, x, WY, z, rot, c);
    sembrar(b, r, 5, 'palma', (x, z) => z < -.45);
    g.add(mesh(b)); return g;
  }

  // Fuerte de San Diego: la fortaleza de cinco puntas sobre la bahía, con su foso y cañones
  function sanDiego() {
    const g = tile(['grass', 'grass', 'grass', 'sea', 'sea', 'grass'], 1015, { grass: { top: '#8faa6a', side: '#6f8a50' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1015);
    const ST = '#a89a88', ST2 = '#b8ac9a', cx = .1, cz = .15;
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2, a1 = (i + 1) / 5 * Math.PI * 2 - Math.PI / 2; const p0 = [cx + Math.cos(a) * .32, cz + Math.sin(a) * .32], p1 = [cx + Math.cos(a1) * .32, cz + Math.sin(a1) * .32]; const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); b.shape('box', V((p0[0] + p1[0]) / 2, T, (p0[1] + p1[1]) / 2), V(.05, .12, L), C(ST), { rot: E(0, Math.atan2(p1[0] - p0[0], p1[1] - p0[1]), 0) }); b.shape('cone4', V(p0[0], T, p0[1]), V(.12, .13, .12), C(ST2), { rot: E(0, -a + Math.PI / 4, 0) }); b.shape('box', V(p0[0], T, p0[1]), V(.11, .12, .11), C(ST), { rot: E(0, -a + Math.PI / 4, 0) }); b.shape('cyl12', V(p0[0] + Math.cos(a) * .05, T + .1, p0[1] + Math.sin(a) * .05), V(.012, .06, .012), C('#3a3a3a'), { rot: E(Math.PI / 2, -a + Math.PI / 2, 0) }); }
    b.shape('cyl12', V(cx, T - .002, cz), V(.28, .012, .28), C('#7fae5a'));
    b.shape('box', V(cx, T, cz), V(.14, .08, .1), C(ST2));
    b.shape('cyl6', V(cx + .1, T, cz - .05), V(.004, .3, .004), C('#d0d0d0')); for (const [k, col] of [[0, '#2a8a4a'], [1, '#fbf6ec'], [2, '#c8352e']]) b.shape('box', V(cx + .125 + k * .05, T + .26, cz - .05), V(.05, .06, .004), C(col), { sway: .4 });
    tourists(b, r, 5, () => [cx + (r() - .5) * .3, cz + (r() - .5) * .3]);
    sembrar(b, r, 6, 'palma', (x, z) => Math.hypot(x - cx, z - cz) > .48 && z > -.2);
    g.add(mesh(b)); return g;
  }

  // Grutas de Cacahuamilpa: la caverna gigante abierta con sus columnas de piedra y la vereda iluminada
  function cacahuamilpa() {
    const g = tile(Array(6).fill('grass'), 1016, { grass: { top: '#7f8a5a', side: '#646e44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1016);
    for (let i = 0; i < 12; i++) { const a = Math.PI * (.02 + i / 11 * .96), x = Math.cos(a) * .6, z = -Math.sin(a) * .5 + .05; b.shape('ico1', V(x, T - .02, z), V(.2, .55, .17), C(['#8a7e70', '#9a8e80'][i % 2]), { jitter: .1, rand: r }); }
    b.shape('box', V(0, T - .002, -.15), V(.9, .012, .6), C('#4a4038'));
    for (let i = 0; i < 9; i++) { const x = (r() - .5) * .8, z = -.4 + r() * .45; b.shape('cone6', V(x, T, z), V(.04, .1 + r() * .2, .04), C('#d8c8a8')); }
    for (let i = 0; i < 7; i++) { const x = (r() - .5) * .7, z = -.4 + r() * .4; b.shape('cone6', V(x, T + .5, z), V(.03, .14, .03), C('#d8c8a8'), { rot: E(Math.PI, 0, 0) }); }
    for (const [x, z] of [[-.15, -.2], [.2, -.3]]) b.shape('cyl12', V(x, T, z), V(.04, .5, .04), C('#c8b898'));
    b.shape('box', V(0, T + .002, .1), V(.12, .008, .7), C('#c8b898'));
    for (let i = 0; i < 5; i++) b.shape('oct1', V(-.07, T + .02, -.2 + i * .15), V(.008, .008, .008), C('#fff1b8'));
    tourists(b, r, 6, () => [(r() - .5) * .1, -.2 + r() * .6]);
    g.add(mesh(b)); return g;
  }

  // Zihuatanejo: la bahía con la playa La Ropa, las lanchas de pescadores y el muelle
  function zihuatanejo() {
    const g = tile(['sea', 'sea', 'sea', 'beach', 'beach', 'grass'], 1017, { grass: { top: '#6f9a4a', side: '#5a7f3a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1017);
    for (let i = 0; i < 6; i++) { const x = -.6 + i * .2, z = -.45 + (i % 2) * .05; if (inHex(x, z, .86)) house(b, x, T, z, .11, .1, .08, ['#fbf6ec', '#f6d36b', '#e98a5b', '#7fb8e0'][i % 4], 0, r); }
    for (let i = 0; i < 4; i++) palapa(b, -.45 + i * .25, BY, -.15, .9);
    b.shape('box', V(.45, WY + .02, .05), V(.06, .015, .45), C('#a0703f'));
    for (const [x, z, rot, c] of [[.25, .3, 1, '#e8433a'], [.0, .45, .4, '#2fa3d9'], [-.3, .3, .9, '#f2c230'], [.55, .45, 1.6, '#3a9a6a']]) boat(b, x, WY, z, rot, c);
    sembrar(b, r, 6, 'palma', (x, z) => z < -.5 || (x < -.55 && z < 0));
    for (const [x, z] of [[-.3, -.05], [.0, -.08], [.2, -.1], [.45, -.15]]) person(b, x, BY, z, PEOPLE[Math.floor(r() * 8)]);
    g.add(mesh(b)); return g;
  }

  // Pie de la Cuesta: la playa larga entre el mar y la laguna, con hamacas y el atardecer naranja
  function pieCuesta() {
    const g = tile(['sea', 'sea', 'beach', 'water', 'water', 'beach'], 1018, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1018);
    for (let i = 0; i < 5; i++) { const x = -.3 + i * .15, z = -.1 + i * .02; palapa(b, x, BY, z, .8); b.shape('box', V(x + .05, BY + .05, z + .04), V(.08, .02, .006), C(['#e8433a', '#2fa3d9', '#f2c230'][i % 3]), { rot: E(.2, 0, 0) }); }
    for (let i = 0; i < 8; i++) { const x = (r() - .5) * 1.2, z = (r() - .5) * .3; if (inHex(x, z, .86)) palm(b, x, BY, z - .05, 1, r, true); }
    for (const [x, z] of [[-.3, -.45], [.2, -.5]]) lancha(b, x, WY + .006, z, .4, '#e8433a');
    b.shape('ico1', V(.5, T * 1.6, .55), V(.08, .08, .02), C('#f28a3a'));
    for (const [x, z] of [[-.2, .05], [.1, .08], [.3, .1], [-.4, .12]]) person(b, x, BY, z, PEOPLE[Math.floor(r() * 8)]);
    g.add(mesh(b)); return g;
  }

  // Capilla de la Paz: la cruz gigante blanca en lo alto del cerro sobre la bahía, con la capilla
  function capillaPaz() {
    const g = tile(['grass', 'grass', 'grass', 'sea', 'sea', 'grass'], 1019, { grass: { top: '#7f9a5a', side: '#647e44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1019);
    b.shape('ico2', V(.05, T - .1, .2), V(.55, .35, .45), C('#7f9a5a'));
    const y = T + .24;
    b.shape('box', V(.05, y, .2), V(.04, .6, .04), C('#fbfbf8'));
    b.shape('box', V(.05, y + .4, .2), V(.28, .04, .04), C('#fbfbf8'));
    b.shape('box', V(.25, y - .02, .3), V(.16, .1, .12), C('#fbf6ec')); b.shape('cone4', V(.25, y + .08, .3), V(.12, .06, .09), C('#c8553d'));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, x = .05 + Math.cos(a) * .3, z = .2 + Math.sin(a) * .25; house(b, x, T + .08, z, .1, .08, .07, HOTEL[i % 6], a, r); }
    sembrar(b, r, 6, 'arbol', (x, z) => Math.hypot(x - .05, z - .2) > .4 && z > -.2);
    tourists(b, r, 4, () => [.05 + (r() - .5) * .15, .3]);
    g.add(mesh(b)); return g;
  }

  // Cristo de Taxco: la estatua blanca con los brazos abiertos en el cerro, sobre el pueblo
  function cristoTaxco() {
    const g = tile(Array(6).fill('grass'), 1020, { grass: { top: '#8a9a5a', side: '#6e7e44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1020);
    b.shape('ico2', V(-.1, T - .12, -.35), V(.55, .42, .35), C('#7a8a50'));
    const y = T + .28, W = '#f4f2ec';
    b.shape('box', V(-.1, y, -.35), V(.12, .06, .12), C('#d8d0c0'));
    b.shape('cone8', V(-.1, y + .06, -.35), V(.05, .3, .045), C(W)); b.shape('box', V(-.1, y + .28, -.35), V(.34, .03, .03), C(W)); b.shape('oct1', V(-.1, y + .34, -.35), V(.025, .03, .025), C(W));
    taxco(b, r, (x, z) => z > -.1);
    tourists(b, r, 3, () => [-.1 + (r() - .5) * .1, -.25]);
    g.add(mesh(b)); return g;
  }

  // Pozas Azules de Atzala: pozas turquesa escalonadas con cascaditas entre la selva baja
  function pozasAzules() {
    const g = tile(Array(6).fill('grass'), 1021, { grass: { top: '#6f9a4a', side: '#5a7f3a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1021);
    for (let i = 0; i < 4; i++) { const x = -.3 + i * .2, z = -.4 + i * .25, y = T + (3 - i) * .06; b.shape('cyl12', V(x, T, z), V(.17, y - T + .02, .14), C('#c8b898')); b.shape('cyl12', V(x, y + .004, z), V(.14, .02, .11), C('#3fc8d0')); if (i < 3) b.shape('box', V(x + .1, y - .03, z + .12), V(.08, .06, .02), C('#bff0f4'), { rot: E(0, -.7, 0) }); b.shape('oct1', V(x + .03, y + .03, z), V(.012, .012, .012), C('#c68a5a')); }
    sembrar(b, r, 14, 'arbol', (x, z) => Math.abs(z - (x * 1.25 - .02)) > .25);
    g.add(mesh(b)); return g;
  }

  // Laguna de Coyuca: manglar, islotes con palmas, pelícanos y lanchas entre los canales
  function coyuca() {
    const g = tile(['water', 'water', 'water', 'water', 'water', 'grass'], 1022, { grass: { top: '#6f9a4a', side: '#5a7f3a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1022);
    for (const [x, z, rr] of [[-.2, .1, .15], [.3, -.1, .12], [.1, .45, .1]]) { b.shape('cyl12', V(x, WY - .02, z), V(rr, .05, rr * .8), C('#7fa85a')); for (let k = 0; k < 2; k++) palm(b, x + (k - .5) * .06, WY + .03, z, .8, r, true); }
    for (let i = 0; i < 5; i++) { const x = (r() - .5) * 1, z = (r() - .5) * .8; b.shape('ico1', V(x, WY + .02, z), V(.016, .016, .03), C('#d8d0c0')); b.shape('box', V(x, WY + .035, z + .03), V(.006, .006, .03), C('#e8a030')); }
    for (const [x, z, c] of [[.4, .3, '#2f6fb5'], [-.45, -.2, '#e8433a']]) lancha(b, x, WY + .006, z, 1, c);
    sembrar(b, r, 4, 'palma', (x, z) => z < -.55);
    g.add(mesh(b)); return g;
  }

  // Isla La Roqueta: la isla de roca y selva frente a Acapulco, con su faro y las lanchas de fondo de cristal
  function roqueta() {
    const g = tile(Array(6).fill('sea'), 1023, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1023);
    b.shape('ico2', V(0, WY - .12, -.05), V(.5, .38, .4), C('#6f8a4a'), { jitter: .06, rand: r });
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; b.shape('ico1', V(Math.cos(a) * .45, WY - .03, -.05 + Math.sin(a) * .36), V(.12, .1, .1), C('#8a7a6a'), { jitter: .12, rand: r }); }
    b.shape('cyl12', V(.15, WY + .2, -.2), V(.03, .14, .03), C('#fbf6ec')); b.shape('cyl12', V(.15, WY + .34, -.2), V(.035, .03, .035), C('#c8352e'));
    b.shape('cone8', V(-.3, WY - .01, .32), V(.12, .02, .06), C('#e8d8a8'));
    for (const [x, z, c] of [[.5, .45, '#f2c230'], [-.55, .2, '#2fa3d9'], [.0, .6, '#e8433a']]) boat(b, x, WY, z, 1.2, c);
    for (let i = 0; i < 5; i++) foam(b, (r() - .5) * 1, WY + .004, .45 + r() * .2, .08, r());
    g.add(mesh(b)); return g;
  }

  // Bandera monumental de Iguala: el asta gigante en la plaza con su escalinata, la bandera grande ondeando, el monumento y los tamarindos alrededor
  function banderaIguala(seed = 1024) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // la plaza redonda con su base escalonada y el asta
    b.shape('cyl12', V(0, T - .002, 0), V(.45, .012, .45), C('#e6dcc6'));
    for (let k = 0; k < 3; k++) b.shape('cyl12', V(0, T + k * .025, 0), V(.2 - k * .05, .025, .2 - k * .05), C(['#d8ccb2', '#c8bca6', '#b8ac96'][k]));
    b.shape('cyl12', V(0, T + .075, 0), V(.022, .95, .022), C('#d8dce2')); b.shape('ico1', V(0, T + 1.03, 0), V(.02, .02, .02), C('#e2ae3a'));
    // el monumento a la bandera: el muro con el escudo y las placas
    b.shape('box', V(0, T, .3), V(.3, .12, .04), C('#e8dcc4')); b.shape('cyl12', V(0, T + .07, .321), V(.03, .004, .03), C('#8a6a3a'), { rot: E(Math.PI / 2, 0, 0) });
    for (const s of [-1, 1]) b.shape('box', V(s * .1, T + .05, .321), V(.05, .03, .002), C('#5a5a5a'));
    // jardineras con los tamarindos y las bancas
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + .2, x = Math.cos(a) * .56, z = Math.sin(a) * .5; if (!inHex(x, z, .86)) continue; b.shape('cyl12', V(x, T, z), V(.07, .025, .07), C('#c8b898')); parkTree(b, x, z, .9, r); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + .5; b.shape('box', V(Math.cos(a) * .32, T, Math.sin(a) * .32), V(.08, .02, .025), C('#a0703f'), { rot: E(0, -a + Math.PI / 2, 0) }); }
    tourists(b, r, 10, () => { const a = r() * 6.28, d = .24 + r() * .18; return [Math.cos(a) * d, Math.sin(a) * d]; });
    g.add(mesh(b));
    // la bandera: tres franjas grandes que ondean, con el escudo al centro
    const fb = new Builder(); const W = .16, Hf = .26;
    for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) fb.shape('box', V(.025 + W / 2 + k * W, -Hf / 2 - j * Hf / 2 + Hf / 4, 0), V(W + .002, Hf / 2 + .002, .006), C(['#2a8a4a', '#fbf6ec', '#c8352e'][k]), { sway: .6 + k * .5 });
    fb.shape('oct1', V(.025 + W * 1.5, -Hf / 2, .005), V(.03, .03, .006), C('#8a6a3a'));
    const flag = mesh(fb); flag.position.set(0, T + 1.0, 0); g.add(flag);
    g.userData.update = t => { flag.rotation.y = Math.sin(t * .4) * .5; };
    return g;
  }

  // Palma Sola: las piedras de granito redondas con los petroglifos de espirales y figuras, el sendero con escalones y el mirador, y la bahía de Acapulco abajo con sus hoteles
  function palmaSola(seed = 1025) {
    const E6 = ['grass', 'grass', 'grass', 'grass', 'sea', 'sea'];
    const g = tile(E6, seed, { grass: { top: '#8a906a', side: '#6e744e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed), K = terreno(E6, seed, T);
    const GR = ['#b8aa98', '#a89a88', '#c8baa8'];
    // los peñascos de granito, redondos y encimados; cada uno con sus grabados en la cara de arriba
    const piedras = [[-.15, .3, .16], [.15, .42, .13], [.35, .2, .12], [-.38, .45, .11], [.0, .08, .1]];
    for (const [x, z, w] of piedras) {
      b.shape('ico2', V(x, T - w * .35, z), V(w, w * 1.15, w * .9), C(GR[Math.floor(r() * 3)]), { jitter: .08, rand: r, rot: E(0, r() * 3, 0) });
      b.shape('ico1', V(x + w * .5, T - .01, z + w * .3), V(w * .45, w * .4, w * .4), C(GR[2]), { jitter: .12, rand: r });
      const y = T + w * .78;
      // la espiral: anillitos que van cerrando, y unas figuras de palitos
      for (let k = 0; k < 6; k++) { const a = k * 1.3, rr = .012 + k * .007; b.shape('box', V(x + Math.cos(a) * rr - w * .2, y - k * .002, z + Math.sin(a) * rr), V(.012, .003, .004), C('#5a4a3a'), { rot: E(0, -a, 0) }); }
      for (let k = 0; k < 3; k++) b.shape('box', V(x + w * .25, y - .01, z - .02 + k * .02), V(.004, .003, .015), C('#5a4a3a'), { rot: E(0, k * .6, 0) });
    }
    // el sendero con escalones de piedra que sube entre los peñascos, y el mirador con barandal
    for (let i = 0; i < 8; i++) { const t = i / 7, x = -.5 + t * .55, z = .65 - t * .5; if (inHex(x, z, .86)) b.shape('box', V(x, T - .002, z), V(.07, .014, .04), C('#c8b898'), { rot: E(0, .8, 0) }); }
    const [mx, mz] = K.cerca(['grass'], ['sea'], .06, .2, { cx: .1, cz: -.1 });
    b.shape('box', V(mx, T, mz), V(.18, .02, .12), C('#c8b898')); for (let k = 0; k < 6; k++) b.shape('box', V(mx - .08 + k * .032, T + .02, mz - .055), V(.006, .04, .006), C('#5a4a3a'));
    b.shape('box', V(mx, T + .055, mz - .055), V(.18, .006, .006), C('#5a4a3a'));
    // la bahía: los hoteles altos en la orilla de enfrente, las lanchas y los veleros
    for (const [x, z] of K.pts(['grass'], 40, r, { sep: .1 }).filter(p => !K.lejos(p[0], p[1], ['sea'], .08) && p[1] < -.2).slice(0, 5)) { const h = .12 + r() * .14; b.shape('box', V(x, T, z), V(.07, h, .07), C(HOTEL[Math.floor(r() * HOTEL.length)])); for (let y = .03; y < h; y += .03) b.shape('box', V(x, T + y, z), V(.072, .004, .072), C('#8fb3c9')); }
    for (const [x, z] of K.pts(['sea'], 3, r, { sep: .2, aparte: ['grass'], d: .08 })) boat(b, x, WY + .01, z, r() * 3, '#fbf6ec');
    // la selva baja y las palmas de la ladera
    for (const [x, z] of K.pts(['grass'], 30, r, { sep: .09, aparte: ['sea'], d: .1 }).filter(p => piedras.every(([px, pz, w]) => Math.hypot(p[0] - px, p[1] - pz) > w + .05)).slice(0, 9)) parkTree(b, x, z, .8, r);
    tourists(b, r, 4, () => [mx + (r() - .5) * .12, mz + (r() - .5) * .06]);
    g.add(mesh(b)); return g;
  }

  return {
    plateria, copra, pescadoTalla, olinala, mangos, pozole,
    quebrada, santaPrisca, telefericoTaxco, bahiaAcapulco, sanDiego, cacahuamilpa, zihuatanejo, pieCuesta,
    capillaPaz, cristoTaxco, pozasAzules, coyuca, roqueta, banderaIguala, palmaSola,
  };
});
