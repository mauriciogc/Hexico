// Jalisco: medianos y pro. Se registra como «jal».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, house, palm, palapa, boat, foam, cow } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const CANTERA = '#e8d8b8', CANTERA2 = '#d8c4a0';
const AZULAGAVE = '#6a9ab0';
const COSTA = ['sea', 'sea', 'sea', 'beach', 'beach', 'beach'];

registrar('jal', ctx => {
  const { tile, mesh, T } = ctx;
  const { franja, parkTree, jacaranda, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, volcan, laguna, estatua, lancha, sembrar, barranca } = estadoKit(T);
  const WY = T * .35, BY = T * .62;
  // agave azul en hileras perfectas sobre tierra roja
  const agaveAzul = (b, x, z, sc, r) => { const g = C(AZULAGAVE).multiplyScalar(.92 + r() * .12); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + r() * .3; b.shape('cone4', V(x, T, z), V(.018 * sc, .12 * sc, .008 * sc), g, { rot: E(Math.sin(a) * .7, -a, Math.cos(a) * .7) }); } };
  // mariachi con traje de charro, sombrero e instrumento
  const mariachi = (b, x, z, inst = 0) => { b.shape('cyl6', V(x, T, z), V(.014, .045, .014), C('#1f1f26')); for (let k = 0; k < 3; k++) b.shape('box', V(x, T + .01 + k * .012, z + .013), V(.004, .004, .002), C('#e2ae3a')); b.shape('oct1', V(x, T + .056, z), V(.011, .011, .011), C('#c68a5a')); b.shape('cyl12', V(x, T + .064, z), V(.028, .004, .028), C('#1f1f26')); b.shape('cone8', V(x, T + .066, z), V(.012, .018, .012), C('#1f1f26')); if (inst === 1) b.shape('ico0', V(x + .014, T + .03, z + .012), V(.012, .016, .006), C('#c8843a')); else if (inst === 2) b.shape('cone8', V(x, T + .045, z + .02), V(.008, .02, .008), C('#e2ae3a'), { rot: E(-1.3, 0, 0) }); else b.shape('box', V(x + .012, T + .045, z + .01), V(.03, .006, .004), C('#8a5a2a'), { rot: E(0, 0, .5) }); };

  // ================= MEDIANOS =================

  // destilería de tequila: los hornos de mampostería, las piñas cocidas, la tahona y los alambiques de cobre
  function tequilera(seed = 1801) {
    const g = tile(Array(6).fill('grass'), seed, EARTH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(-.2, T, -.4), V(.6, .16, .22), C(CANTERA)); b.gable(-.2, T + .16, -.4, .62, .24, .08, C('#a8432e'), 0);
    b.shape('cyl12', V(.4, T, -.35), V(.05, .42, .05), C('#b8643a')); smoke(b, .4, T + .44, -.35, r, 2);
    for (const x of [-.35, -.1]) { b.shape('box', V(x, T, -.15), V(.2, .14, .14), C('#a89a88')); b.shape('box', V(x, T + .03, -.078), V(.07, .07, .004), C('#2a2420')); }
    for (let k = 0; k < 10; k++) b.shape('ico1', V(-.4 + (k % 5) * .07, T + .025, .1 + Math.floor(k / 5) * .07), V(.03, .025, .03), C('#c8783a'));
    for (const x of [.15, .3]) { b.shape('cyl12', V(x, T, .1), V(.05, .12, .05), C('#c87a3a')); b.shape('cone8', V(x, T + .12, .1), V(.05, .05, .05), C('#c87a3a')); bar(b, V(x, T + .16, .1), V(x + .08, T + .1, .2), .008, '#a85a2a'); }
    for (let k = 0; k < 4; k++) b.shape('cyl12', V(.4 + (k % 2) * .07, T + .03, .35 + Math.floor(k / 2) * .07), V(.03, .07, .03), C('#8a5a3a'), { rot: E(0, 0, Math.PI / 2) });
    for (let i = 0; i < 6; i++) agaveAzul(b, -.55 + i * .2, .55, 1.1, r);
    people(b, 3, r, i => [[-.25, .3], [.2, .25], [-.05, -.05]][i]);
    g.add(mesh(b)); return g;
  }

  // vidrio soplado (Tlaquepaque): el horno encendido, los sopladores con sus cañas y las piezas azules y verdes
  function vidrio(seed = 1802) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, 0, T, -.45, .6, .18, .14, CANTERA, { rot: 0, wins: 3, roof: '#a8432e' });
    b.shape('cyl12', V(0, T, -.15), V(.14, .14, .14), C('#8a6a4a')); b.shape('ico2', V(0, T + .14, -.15), V(.14, .08, .14), C('#7a5a3a'));
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + .5; b.shape('oct1', V(Math.cos(a) * .14, T + .06, -.15 + Math.sin(a) * .14), V(.025, .025, .006), C('#f28a1a')); bar(b, V(Math.cos(a) * .17, T + .05, -.15 + Math.sin(a) * .17), V(Math.cos(a) * .3, T + .06, -.15 + Math.sin(a) * .3), .006, '#5a5a5a'); person(b, Math.cos(a) * .32, T, -.15 + Math.sin(a) * .32, '#fbf6ec'); }
    for (let i = 0; i < 12; i++) { const x = -.45 + (i % 6) * .18, z = .3 + Math.floor(i / 6) * .15; b.shape(i % 2 ? 'cyl12' : 'ico1', V(x, T + (i % 2 ? 0 : .04), z), V(.03, .05, .03), C(['#5fa8d8', '#3a9a6a', '#8fd0e0', '#2f6fb5'][i % 4])); }
    g.add(mesh(b)); return g;
  }

  // taller de equipales: los sillones de cuero y varas de sabino, apilados frente al taller
  function equipales(seed = 1803) {
    const g = tile(Array(6).fill('grass'), seed, EARTH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.15, T, -.45, .5, .18, .12, '#fbf6ec', { rot: 0, wins: 2, roof: '#a8432e' });
    const equipal = (x, z, y = T) => { b.shape('cyl12', V(x, y, z), V(.04, .05, .04), C('#c8a070')); for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + .4; b.shape('box', V(x + Math.cos(a) * .035, y, z + Math.sin(a) * .035), V(.004, .05, .004), C('#8a6a4a'), { rot: E(Math.sin(a) * .3, 0, -Math.cos(a) * .3) }); } b.shape('cyl12', V(x, y + .05, z), V(.045, .01, .045), C('#a86a3a')); b.shape('box', V(x, y + .05, z - .035), V(.08, .06, .01), C('#a86a3a'), { rot: E(-.2, 0, 0) }); };
    for (let i = 0; i < 10; i++) equipal(-.45 + (i % 5) * .2, .0 + Math.floor(i / 5) * .22);
    for (let k = 0; k < 3; k++) equipal(.5, .45, T + k * .06);
    for (let k = 0; k < 6; k++) b.shape('cyl6', V(.4 + (k % 3) * .02, T + .01 + Math.floor(k / 3) * .02, -.2), V(.008, .3, .008), C('#a8845a'), { rot: E(0, 0, Math.PI / 2) });
    people(b, 3, r, i => [[-.3, .55], [.1, .55], [.3, -.15]][i]);
    g.add(mesh(b)); return g;
  }

  // birriería: las ollas de birria humeando, el consomé, las tortillas y la gente comiendo
  function birria(seed = 1804) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, 0, T, -.42, .6, .2, .14, '#c8352e', { rot: 0, wins: 3, flat: true });
    for (const x of [-.25, 0, .25]) { b.shape('cyl12', V(x, T, -.2), V(.08, .1, .08), C('#3a3a3a')); b.shape('cyl12', V(x, T + .1, -.2), V(.075, .006, .075), C('#8a2a1a')); smoke(b, x, T + .13, -.2, r, 2); }
    for (const [x, z, c] of [[-.35, .1, '#2fa3d9'], [0, .15, '#f2c230'], [.35, .1, '#e84a8a'], [-.2, .42, '#3a9a6a'], [.2, .42, '#e8433a']]) { b.shape('box', V(x, T, z), V(.16, .05, .1), C(c)); for (let k = 0; k < 2; k++) b.shape('cyl12', V(x - .04 + k * .08, T + .05, z), V(.022, .015, .022), C('#8a2a1a')); for (const s of [-1, 1]) b.shape('box', V(x, T, z + s * .08), V(.14, .025, .025), C('#a0703f')); }
    people(b, 8, r, i => [[-.35, .02], [-.35, .18], [0, .07], [0, .23], [.35, .18], [-.2, .5], [.2, .34], [.2, .5]][i]);
    g.add(mesh(b)); return g;
  }

  // charreada: el lienzo charro con el charro lazando y la escaramuza de faldas de colores
  function charreada(seed = 1805) {
    const g = tile(Array(6).fill('grass'), seed, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const cx = 0, cz = .05;
    b.shape('cyl12', V(cx, T - .002, cz), V(.34, .012, .34), C('#d8b878'));
    b.shape('box', V(cx, T - .002, cz - .5), V(.14, .012, .34), C('#d8b878'));
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; if (Math.abs(a - Math.PI * 1.5) < .3) continue; b.shape('box', V(cx + Math.cos(a) * .35, T, cz + Math.sin(a) * .35), V(.015, .08, .11), C(i % 2 ? '#c8352e' : '#fbf6ec'), { rot: E(0, -a, 0) }); }
    for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) { const a = Math.PI * (.15 + i / 5 * .7); b.shape('box', V(cx + Math.cos(a) * (.42 + k * .06), T, cz + Math.sin(a) * (.42 + k * .06)), V(.06, .05 + k * .04, .1), C('#e8dcc4'), { rot: E(0, -a, 0) }); }
    for (let i = 0; i < 3; i++) { const a = i * 2 + .5; cow(b, cx + Math.cos(a) * .18, T, cz + Math.sin(a) * .18, a + Math.PI / 2, r, true); person(b, cx + Math.cos(a) * .18, T + .055, cz + Math.sin(a) * .18, ['#e84a8a', '#2fa3d9', '#f2c230'][i], true); b.shape('cone8', V(cx + Math.cos(a) * .18, T + .055, cz + Math.sin(a) * .18), V(.03, .03, .03), C(['#e84a8a', '#2fa3d9', '#f2c230'][i])); }
    for (let i = 0; i < 14; i++) { const a = Math.PI * (.15 + r() * .7), d = .42 + Math.floor(r() * 3) * .06; b.shape('box', V(cx + Math.cos(a) * d, T + .06 + Math.round((d - .42) / .06) * .04, cz + Math.sin(a) * d), V(.014, .02, .014), C(PEOPLE[i % 8])); }
    g.add(mesh(b)); return g;
  }

  // charales en Chapala: el malecón con su muelle que entra al lago, los puestos de charales fritos con sus tiras secándose, los pescadores con atarraya, los pelícanos blancos y el lirio
  function charales(seed = 1806) {
    const E6 = ['water', 'water', 'water', 'water', 'grass', 'grass'];
    const g = tile(E6, seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed), K = terreno(E6, seed, T);
    // el malecón: andador con barandal blanco siguiendo la orilla
    for (const [x, z] of K.pts(['grass'], 40, r, { sep: .07 }).filter(p => !K.lejos(p[0], p[1], ['water'], .05)).slice(0, 10)) { b.shape('box', V(x, T, z), V(.05, .03, .05), C('#fbf6ec')); }
    // el muelle de madera sobre pilotes, que sí llega lejos en el agua, con las lanchas amarradas
    const [mx, mz] = K.cerca(['grass'], ['water'], .02, .08, { cx: .05, cz: -.1 });
    franja(b, mx, mz, mx - .1, mz + .45, .06, '#a0703f', { y: T - .01, h: .014 });
    for (let k = 1; k < 5; k++) { const t = k / 4.5; b.shape('box', V(mx - .1 * t + .035, WY - .03, mz + .45 * t), V(.01, T - WY + .02, .01), C('#6a4a2e')); b.shape('box', V(mx - .1 * t - .035, WY - .03, mz + .45 * t), V(.01, T - WY + .02, .01), C('#6a4a2e')); }
    for (const [dx, dz] of [[.08, .3], [-.18, .38]]) boat(b, mx + dx, WY + .01, mz + dz, .2, ['#2f6fb5', '#e8433a'][dx > 0 ? 0 : 1]);
    // los puestos de charales: mesa con los platos, el toldo de color y las tiras de charal colgadas
    for (const [x, z] of K.pts(['grass'], 4, r, { sep: .18, aparte: ['water'], d: .12 })) {
      b.shape('box', V(x, T, z), V(.14, .05, .08), C('#a0703f'));
      for (let k = 0; k < 4; k++) b.shape('cyl6', V(x - .045 + k * .03, T + .05, z), V(.012, .004, .012), C('#e8d8a8'));
      for (const s of [-1, 1]) for (const f of [-1, 1]) b.shape('box', V(x + s * .07, T, z + f * .05), V(.006, .13, .006), C('#5a5a5a'));
      b.shape('box', V(x, T + .13, z), V(.17, .006, .12), C(['#e84a8a', '#2fa3d9', '#f2c230', '#3a9a6a'][Math.floor(r() * 4)]));
      for (let k = 0; k < 5; k++) b.shape('box', V(x - .06 + k * .03, T + .09, z + .055), V(.006, .04, .002), C('#d8c8a0'));
      person(b, x, T, z - .07, PEOPLE[Math.floor(r() * 8)]);
    }
    // los pescadores en canoa tirando la atarraya
    for (const [x, z] of K.pts(['water'], 2, r, { sep: .3, aparte: ['grass'], d: .15 })) { b.shape('box', V(x, WY + .004, z), V(.035, .018, .15), C('#5a3a2a'), { rot: E(0, .4, 0) }); person(b, x, WY + .015, z, '#fbf6ec', true); b.shape('cone8', V(x + .07, WY + .002, z + .03), V(.07, .05, .07), C('#c8d0d4'), { rot: E(Math.PI, 0, 0) }); b.shape('cyl12', V(x + .07, WY + .004, z + .03), V(.07, .002, .07), C('#a8b4bc')); }
    // los pelícanos blancos flotando y el lirio acuático
    for (const [x, z] of K.pts(['water'], 4, r, { sep: .1, aparte: ['grass'], d: .06 })) { b.shape('ico1', V(x, WY + .015, z), V(.025, .02, .04), C('#fbfbf8')); b.shape('cone4', V(x, WY + .04, z + .03), V(.006, .025, .006), C('#f2c230'), { rot: E(1.2, 0, 0) }); b.shape('oct1', V(x, WY + .04, z + .02), V(.01, .012, .01), C('#fbfbf8')); }
    for (let i = 0; i < 6; i++) { const p = K.pts(['water'], 1, r, { aparte: ['grass'], d: .03 })[0]; if (p && !K.lejos(p[0], p[1], ['grass'], .2)) b.shape('oct1', V(p[0], WY + .004, p[1]), V(.04, .008, .035), C(['#4f8a3a', '#5f9a44'][i % 2])); }
    for (const [x, z] of K.pts(['grass'], 3, r, { sep: .2, aparte: ['water'], d: .2 })) palm(b, x, T, z, .9, r, false);
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // el paisaje agavero: las hileras de agave azul hasta el horizonte, los jimadores y el volcán de Tequila
  function agavero() {
    const g = tile(Array(6).fill('grass'), 1811, { grass: { top: '#b8644a', side: '#94503a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1811);
    volcan(b, r, .35, -.55, .28, .35, { col: '#6a7a5a' });
    for (let z = -.5; z <= .7; z += .14) { const hw = halfW(z, .9) - .05; for (let x = -hw; x <= hw; x += .14) if (!(x > .1 && z < -.25)) agaveAzul(b, x, z, 1.2, r); }
    for (let i = 0; i < 2; i++) { const x = -.2 + i * .3, z = .1; person(b, x, T, z, '#fbf6ec', true); bar(b, V(x + .012, T + .04, z), V(x + .05, T, z + .03), .006, '#8a6a4a'); b.shape('ico1', V(x + .05, T + .02, z + .04), V(.03, .025, .03), C('#e8d0a0')); }
    g.add(mesh(b)); return g;
  }

  // Catedral de Guadalajara: las dos agujas amarillas de azulejo, la fachada y las plazas en cruz
  function catedral() {
    const g = tile(Array(6).fill('grass'), 1812, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1812);
    templo(b, 0, -.15, 1.6, 0, { col: CANTERA, trim: CANTERA2, towers: 0, domeCol: '#f2c230' });
    for (const s of [-1, 1]) { const x = s * .2, z = -.15; b.shape('box', V(x, T, z), V(.09, .38, .09), C(CANTERA)); b.shape('box', V(x, T + .38, z), V(.075, .08, .075), C(CANTERA2)); b.shape('cone8', V(x, T + .46, z), V(.05, .26, .05), C('#f2c230')); for (let k = 0; k < 4; k++) b.shape('cone8', V(x, T + .48 + k * .055, z), V(.052 - k * .01, .008, .052 - k * .01), C('#2f6fb5')); b.shape('box', V(x, T + .72, z), V(.004, .05, .004), C('#5a4632')); }
    for (const [x, z] of [[-.6, -.1], [.6, -.1]]) { b.shape('box', V(x, T - .002, z), V(.3, .012, .4), C('#e6e0d2')); jacaranda(b, x, z - .1, 1, r); jacaranda(b, x, z + .1, 1, r); }
    b.shape('box', V(0, T - .002, .45), V(.6, .012, .3), C('#e6e0d2'));
    tourists(b, r, 8, () => [(r() - .5) * .8, .25 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Hospicio Cabañas: el edificio neoclásico con su gran cúpula (pintada por dentro) y los patios
  function cabanas() {
    const g = tile(Array(6).fill('grass'), 1813, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1813);
    b.shape('box', V(0, T, -.1), V(.9, .14, .6), C(CANTERA));
    for (let i = 0; i < 4; i++) b.shape('box', V(-.3 + (i % 2) * .6, T + .14, -.25 + Math.floor(i / 2) * .3), V(.2, .004, .18), C('#8fbf6a'));
    b.shape('cyl12', V(0, T + .14, -.1), V(.12, .12, .12), C(CANTERA)); b.shape('ico2', V(0, T + .26, -.1), V(.12, .12, .12), C('#f2e8d0'));
    b.shape('cyl12', V(0, T + .37, -.1), V(.025, .05, .025), C(CANTERA));
    for (let i = 0; i < 6; i++) b.shape('cyl12', V(-.12 + i * .048, T, .201), V(.012, .14, .012), C('#fbf6ec'));
    b.shape('cone4', V(0, T + .14, .2), V(.18, .05, .04), C(CANTERA2));
    b.shape('box', V(0, T - .002, .48), V(1, .012, .3), C('#e6e0d2'));
    tourists(b, r, 8, () => [(r() - .5) * 1, .35 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Teatro Degollado: el pórtico de dieciséis columnas corintias, el frontón triangular con su relieve de Apolo y las musas, el cuerpo del teatro con su cúpula plana y la plaza con la fuente
  function degollado(seed = 1814) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const tx = 0, tz = -.28;
    // el cuerpo del teatro, con sus ventanas y la cúpula baja
    b.shape('box', V(tx, T, tz - .05), V(.6, .26, .34), C(CANTERA)); b.shape('box', V(tx, T + .26, tz - .05), V(.62, .02, .36), C(CANTERA2));
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) b.shape('box', V(tx + s * .301, T + .1, tz - .17 + k * .08), V(.004, .09, .03), C('#5a5a4a'));
    b.shape('cyl12', V(tx, T + .28, tz - .08), V(.14, .04, .14), C('#a8b0a8')); b.shape('ico1', V(tx, T + .31, tz - .08), V(.12, .04, .12), C('#98a098'));
    // el pórtico: escalinata, dos filas de columnas con capitel, el entablamento y el frontón
    for (let i = 0; i < 6; i++) b.shape('box', V(tx, T + i * .012, tz + .23 - i * .014), V(.56, .012, .02), C(CANTERA2));
    const py = T + .07, pz = tz + .17;
    for (const row of [0, 1]) for (let i = 0; i < 8; i++) { const x = tx - .245 + i * .07, z = pz - row * .06; b.shape('cyl12', V(x, py, z), V(.016, .17, .016), C('#f6efe2')); b.shape('box', V(x, py + .17, z), V(.035, .015, .035), C('#e8dcc4')); b.shape('box', V(x, py - .01, z), V(.035, .012, .035), C('#e8dcc4')); }
    b.shape('box', V(tx, py - .01, pz - .03), V(.58, .012, .12), C(CANTERA));
    b.shape('box', V(tx, py + .185, pz - .03), V(.6, .05, .12), C(CANTERA)); b.shape('box', V(tx, py + .2, pz + .031), V(.56, .01, .004), C('#c8b89a'));
    const fy = py + .235, fh = .1;
    b.shape('prism3', V(tx, fy + fh * .5, pz + .03), V(.36, .12, fh), C(CANTERA2), { rot: E(-Math.PI / 2, 0, 0) });
    for (let k = 0; k < 9; k++) { const x = tx - .2 + k * .05, h = .02 + (1 - Math.abs(k - 4) / 4) * .045; b.shape('box', V(x, fy + .005, pz + .035), V(.018, h, .004), C('#b8a88a')); }
    for (const s of [-1, 1]) b.shape('box', V(tx + s * .27, fy, pz - .03), V(.03, .04, .03), C(CANTERA2));
    // la plaza enfrente: piso, la fuente, jardineras y la gente saliendo de la función
    b.shape('box', V(0, T - .002, .35), V(1.1, .012, .45), C('#e6e0d2'));
    b.shape('cyl12', V(0, T, .38), V(.12, .03, .12), C('#d8ccb2')); b.shape('cyl12', V(0, T + .005, .38), V(.1, .03, .1), C('#7fc8d8')); b.shape('cyl6', V(0, T + .03, .38), V(.015, .08, .015), C('#d8ccb2')); for (let k = 0; k < 3; k++) b.shape('oct1', V(0, T + .11 + k * .025, .38), V(.025 - k * .006, .02, .025 - k * .006), C('#e8f4f8'), { sway: .5 });
    for (const s of [-1, 1]) for (const z of [.2, .52]) { b.shape('box', V(s * .4, T, z), V(.14, .03, .1), C('#c8b898')); b.shape('oct1', V(s * .4, T + .04, z), V(.06, .035, .04), C('#5f9a4a')); }
    for (const s of [-1, 1]) if (inHex(s * .55, -.4, .88)) jacaranda(b, s * .55, -.4, .8, r);
    tourists(b, r, 10, () => [(r() - .5) * .9, .08 + r() * .45]);
    g.add(mesh(b)); return g;
  }

  // Plaza de los Mariachis: los portales de cantera con sus fondas, las mesas con mantel bajo las sombrillas, los grupos de mariachi con guitarrón, violines y trompetas, y la cúpula de San Juan de Dios
  function plazaMariachi(seed = 1815) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // los portales en escuadra: edificio de dos pisos con arcos abajo y balcones arriba
    const ala = (x0, z0, x1, z1, rot) => {
      const L = Math.hypot(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, nx = Math.sin(rot), nz = Math.cos(rot);
      b.shape('box', V(cx - nx * .06, T, cz - nz * .06), V(L, .2, .12), C('#e8b4a0'), { rot: E(0, rot, 0) }); b.shape('box', V(cx - nx * .06, T + .2, cz - nz * .06), V(L + .01, .015, .13), C('#c8553d'), { rot: E(0, rot, 0) });
      const n = Math.round(L / .14); arcos(b, -L / 2, L / 2, .0, n, .1, CANTERA, { depth: .03, rot, cx, cz });
      for (let k = 0; k < n; k++) { const t = -L / 2 + (k + .5) * L / n, x = cx + Math.cos(rot) * t - nx * .001, z = cz - Math.sin(rot) * t - nz * .001; b.shape('box', V(x, T + .13, z), V(.03, .045, .03), C('#3a4a5a'), { rot: E(0, rot, 0) }); b.shape('box', V(x + nx * .012, T + .125, z + nz * .012), V(.045, .004, .02), C('#3a3a3a'), { rot: E(0, rot, 0) }); }
    };
    ala(-.55, -.42, .4, -.42, 0); ala(-.62, -.3, -.62, .3, Math.PI / 2);
    // la cúpula de San Juan de Dios asomando detrás
    b.shape('cyl12', V(.52, T, -.52), V(.1, .2, .1), C('#e8dcc4')); b.shape('ico2', V(.52, T + .2, -.52), V(.1, .09, .1), C('#d8a860')); b.shape('cyl6', V(.52, T + .29, -.52), V(.015, .05, .015), C('#e8dcc4'));
    // las mesas con mantel y sombrilla, y la gente comiendo
    for (const [x, z] of [[-.3, -.15], [.28, -.12], [-.35, .2], [.3, .3]]) { b.shape('cyl6', V(x, T, z), V(.045, .04, .045), C('#fbf6ec')); b.shape('cyl6', V(x, T, z), V(.004, .12, .004), C('#5a5a5a')); b.shape('cone6', V(x, T + .12, z), V(.08, .025, .08), C(['#c8352e', '#2a8a4a', '#fbf6ec'][Math.floor(r() * 3)])); for (let k = 0; k < 2; k++) person(b, x + Math.cos(k * 3.1) * .07, T, z + Math.sin(k * 2.1) * .07, PEOPLE[(k + Math.floor(r() * 8)) % 8]); }
    // los mariachis en media luna junto a las mesas: guitarrón grande, guitarras, violines y trompetas
    for (const [cx, cz] of [[-.05, .08], [.05, .45]]) for (let k = 0; k < 5; k++) { const a = Math.PI * (.2 + k * .12), x = cx + Math.cos(a) * .12, z = cz - Math.sin(a) * .06; mariachi(b, x, z, k % 3); if (k === 0) b.shape('ico0', V(x + .02, T + .03, z + .015), V(.026, .03, .01), C('#a8683a')); }
    // el papel picado de banderitas
    for (let k = 0; k < 12; k++) b.shape('box', V(-.45 + k * .085, T + .24 - Math.sin(k / 11 * Math.PI) * .03, .15), V(.04, .035, .002), C(['#e84a8a', '#2fa3d9', '#f2c230', '#3a9a6a'][k % 4]), { sway: 1 });
    for (const s of [-1, 1]) b.shape('cyl6', V(s * .5, T, .15), V(.006, .25, .006), C('#5a5a5a'));
    g.add(mesh(b)); return g;
  }

  // Lago de Chapala: el malecón con su kiosko, los vendedores, las lanchas y los pelícanos blancos
  function chapala() {
    const g = tile(['water', 'water', 'water', 'water', 'grass', 'grass'], 1816, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1816);
    b.shape('box', V(0, T - .002, -.45), V(1.4, .012, .2), C('#e6e0d2'));
    b.shape('cyl12', V(-.2, T, -.45), V(.08, .03, .08), C('#e6dcc6')); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; b.shape('cyl6', V(-.2 + Math.cos(a) * .06, T + .03, -.45 + Math.sin(a) * .06), V(.005, .09, .005), C('#fbf6ec')); } b.shape('cone8', V(-.2, T + .12, -.45), V(.08, .05, .08), C('#3a8f6a'));
    bar(b, V(.3, WY + .02, -.4), V(.3, WY + .02, .1), .06, '#a0703f', .015);
    for (const [x, z, c] of [[.1, .2, '#e8433a'], [.45, .25, '#2fa3d9'], [-.3, .3, '#f2c230']]) lancha(b, x, WY + .006, z, .3, c);
    for (let i = 0; i < 6; i++) { const x = (r() - .5) * 1, z = -.15 + r() * .5; b.shape('ico1', V(x, WY + .02, z), V(.02, .016, .035), C('#fbfbf8')); b.shape('box', V(x, WY + .025, z + .03), V(.008, .008, .025), C('#f2a030')); }
    sembrar(b, r, 4, 'palma', (x, z) => z < -.55);
    tourists(b, r, 5, () => [(r() - .5) * 1.1, -.45]);
    g.add(mesh(b)); return g;
  }

  // malecón de Puerto Vallarta: la escultura del caballito de mar, los arcos del malecón y la bahía
  function vallarta() {
    const g = tile(COSTA, 1817, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1817);
    b.shape('box', V(0, BY + .02, -.2), V(1.3, .015, .14), C('#e6e0d2'), { rot: E(0, -.15, 0) });
    arcos(b, -.15, .25, -.3, 4, .16, '#e8dcc4', { depth: .04, y: BY + .02, rot: -.15 });
    b.shape('box', V(.3, BY + .02, -.1), V(.06, .03, .06), C('#a8a090')); b.shape('box', V(.3, BY + .05, -.1), V(.03, .1, .03), C('#6a5a3a')); b.shape('cone4', V(.3, BY + .15, -.1), V(.02, .05, .02), C('#6a5a3a'), { rot: E(0, 0, .5) }); person(b, .3, BY + .14, -.1, '#6a5a3a');
    templo(b, -.4, -.55, .6, 0, { col: '#fbf6ec', towers: 1, domeCol: '#c8a060', y: T });
    for (let i = 0; i < 4; i++) foam(b, (r() - .5) * 1, WY + .004, .3 + r() * .3, .08, r());
    boat(b, .3, WY, .45, .5, '#fbf6ec');
    tourists(b, r, 6, () => [(r() - .5) * 1, -.2 + r() * .05]);
    g.add(mesh(b)); return g;
  }

  // Tlaquepaque: el andador con las sombrillas de colores colgando, las galerías y El Parián
  function tlaquepaque() {
    const g = tile(Array(6).fill('grass'), 1818, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1818);
    b.shape('box', V(0, T - .002, 0), V(.3, .012, 1.6), C('#c8bca6'));
    for (const s of [-1, 1]) for (let z = -.65; z <= .65; z += .2) { const x = s * .25; if (!inHex(x, z, .9)) continue; b.shape('box', V(x, T, z), V(.2, .16, .19), C(['#e98a5b', '#f6d36b', '#7fb8e0', '#e8b4a0', '#c8352e', '#b9e0a5'][Math.floor(r() * 6)])); b.shape('box', V(x - s * .101, T, z), V(.004, .08, .05), C('#5a3a2a')); }
    for (let i = 0; i < 12; i++) { const z = -.6 + i * .11; b.shape('cone8', V((i % 2 ? .05 : -.05), T + .24, z), V(.05, .025, .05), C(['#e84a8a', '#2fa3d9', '#f2c230', '#3a9a6a', '#f07a1a', '#9b59b6'][i % 6]), { rot: E(Math.PI, 0, 0), sway: .5 }); }
    tourists(b, r, 10, () => [(r() - .5) * .14, (r() - .5) * 1.3]);
    g.add(mesh(b)); return g;
  }

  // Guachimontones: las pirámides circulares de anillos escalonados con su poste al centro
  function guachimontones() {
    const g = tile(Array(6).fill('grass'), 1819, { grass: { top: '#9aa86a', side: '#7a884e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1819);
    const guachi = (x, z, rad) => { b.shape('cyl12', V(x, T - .002, z), V(rad + .12, .012, rad + .12), C('#c8bca0')); for (let k = 0; k < 4; k++) b.shape('cyl12', V(x, T + k * .04, z), V(rad - k * rad * .2, .04, rad - k * rad * .2), C(k % 2 ? '#a89a80' : '#b8aa90')); b.shape('cyl6', V(x, T + .16, z), V(.008, .14, .008), C('#6e5640')); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('box', V(x + Math.cos(a) * (rad + .08), T, z + Math.sin(a) * (rad + .08)), V(.05, .04, .05), C('#a89a80')); } };
    guachi(-.15, -.15, .2); guachi(.4, .3, .13);
    tourists(b, r, 6, () => [(r() - .5) * .8, .35 + r() * .2]);
    sembrar(b, r, 6, 'maguey', (x, z) => Math.hypot(x + .15, z + .15) > .38 && Math.hypot(x - .4, z - .3) > .28);
    g.add(mesh(b)); return g;
  }

  // Mazamitla: el pueblo serrano de casas con techo de teja muy inclinado, entre pinos y neblina
  function mazamitla() {
    const g = tile(Array(6).fill('forest'), 1820, { forest: { top: '#6f9a55', side: '#5a8044' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1820);
    templo(b, 0, -.2, .9, 0, { col: '#fbf6ec', trim: '#6a4a3a', towers: 2, dome: false, roof: '#6a4a3a', domeCol: '#6a4a3a' });
    for (let i = 0; i < 8; i++) { const x = -.6 + (i % 4) * .4 + (r() - .5) * .05, z = .2 + Math.floor(i / 4) * .25; if (!inHex(x, z, .84)) continue; b.shape('box', V(x, T, z), V(.13, .1, .11), C('#fbf6ec')); b.shape('box', V(x, T, z), V(.132, .03, .112), C('#6a4a3a')); b.gable(x, T + .1, z, .16, .14, .1, C('#8a4a2a'), 0); }
    sembrar(b, r, 14, 'pino', (x, z) => z < -.45 || Math.abs(x) > .65);
    for (const [x, y, z] of [[-.4, .3, -.4], [.4, .28, -.5]]) for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (k - 1) * .09, T + y, z), V(.09, .03, .06), C('#f4f6f6'), { sway: .3 });
    g.add(mesh(b)); return g;
  }

  // Las Piedrotas de Tapalpa: rocas gigantes redondas en el llano verde, con la gente a sus pies
  function piedrotas() {
    const g = tile(Array(6).fill('grass'), 1821, { grass: { top: '#8faa5a', side: '#6f8a44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1821);
    for (const [x, z, s] of [[-.2, -.2, .3], [.2, -.05, .25], [-.05, .3, .18], [.45, .35, .14], [-.5, .15, .12]]) b.shape('ico2', V(x, T + s * .7, z), V(s, s * .85, s * .9), C(['#a8a098', '#9a928a', '#b8b0a8'][Math.floor(r() * 3)]), { jitter: .05, rand: r });
    for (let i = 0; i < 4; i++) cow(b, -.55 + r() * .3, T, -.5 + r() * .2, r() * 6, r);
    sembrar(b, r, 6, 'pino', (x, z) => z < -.45 || x > .6);
    tourists(b, r, 4, () => [(r() - .5) * .6, .05 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Basílica de Zapopan: la fachada plateresca con dos torres, el atrio grande y los peregrinos
  function zapopan() {
    const g = tile(Array(6).fill('grass'), 1822, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1822);
    templo(b, 0, -.3, 1.5, 0, { col: '#e8d8b8', trim: '#c8a878', domeCol: '#e8b860' });
    for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) b.shape('oct1', V(-.1 + k * .066, T + .05 + j * .06, -.3 + .05), V(.02, .02, .006), C('#d8b888'));
    b.shape('box', V(0, T - .002, .25), V(1, .012, .6), C('#e6e0d2'));
    for (const [x0, x1] of [[-.5, -.1], [.1, .5]]) b.shape('box', V((x0 + x1) / 2, T, .55), V(x1 - x0, .06, .025), C(CANTERA));
    tourists(b, r, 12, () => [(r() - .5) * .9, .0 + r() * .5]);
    g.add(mesh(b)); return g;
  }

  // Arcos Vallarta (Guadalajara): el arco triunfal de cantera con sus tres claros sobre la avenida
  function arcosGdl() {
    const g = tile(Array(6).fill('grass'), 1823, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1823);
    b.shape('box', V(0, T - .004, 0), V(.5, .02, 1.6), C('#8f8a80'));
    arcos(b, -.38, .38, 0, 3, .4, CANTERA, { depth: .12 });
    b.shape('box', V(0, T + .4, 0), V(.82, .08, .14), C(CANTERA2));
    for (let i = 0; i < 4; i++) b.shape('cyl12', V(-.38 + i * .253, T + .28, .065), V(.018, .12, .018), C('#fbf6ec'));
    b.shape('box', V(0, T + .48, 0), V(.14, .06, .1), C(CANTERA));
    for (const [z, col] of [[-.4, '#c8352e'], [.35, '#fbf6ec']]) { b.shape('box', V(.08, T + .02, z), V(.06, .03, .1), C(col)); b.shape('box', V(.08, T + .048, z), V(.05, .022, .05), C('#cfe6ee')); }
    for (const s of [-1, 1]) for (let z = -.6; z <= .6; z += .3) if (Math.abs(z) > .2) jacaranda(b, s * .38, z, 1, r);
    g.add(mesh(b)); return g;
  }

  // el pueblo de Tequila: la parroquia de Santiago, la plaza y el tren entre los campos de agave
  function puebloTequila() {
    const g = tile(Array(6).fill('grass'), 1824, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1824);
    templo(b, -.2, -.35, 1, 0, { col: CANTERA, trim: CANTERA2, towers: 1, domeCol: '#e8b860' });
    casitas(b, r, .1, -.6, .7, -.25, { side: -1 });
    for (const s of [-1, 1]) b.shape('box', V(0, T + .004, .3 + s * .02), V(1.6, .006, .006), C('#6a6a6a'));
    for (let k = 0; k < 3; k++) { const x = -.4 + k * .25; b.shape('box', V(x, T + .01, .3), V(.22, .1, .08), C(['#2a3a5a', '#c8a060', '#2a3a5a'][k])); b.shape('box', V(x, T + .07, .3), V(.2, .025, .082), C('#cfe6ee')); }
    for (let i = 0; i < 8; i++) agaveAzul(b, -.6 + i * .17, .55, 1, r);
    tourists(b, r, 5, () => [(r() - .5) * .6, .05 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // la Glorieta de la Minerva: la diosa con lanza y escudo sobre su pedestal en la fuente, entre la avenida
  function minerva() {
    const g = tile(Array(6).fill('grass'), 1825, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(1825);
    b.shape('cyl12', V(0, T - .004, 0), V(.62, .022, .62), C('#8f8a80'));
    b.shape('cyl12', V(0, T - .002, 0), V(.38, .026, .38), C('#8fbf6a'));
    b.shape('cyl12', V(0, T, 0), V(.22, .04, .22), C('#d8ccb2')); b.shape('cyl12', V(0, T + .004, 0), V(.19, .04, .19), C('#7fc8d8'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('cyl6', V(Math.cos(a) * .15, T + .04, Math.sin(a) * .15), V(.004, .05, .004), C('#dff4f8'), { rot: E(Math.sin(a) * .5, 0, -Math.cos(a) * .5) }); }
    b.shape('box', V(0, T + .04, 0), V(.1, .2, .1), C('#e6dcc6'));
    const y = T + .24, BR = '#5a5a4a';
    b.shape('cone8', V(0, y, 0), V(.035, .14, .035), C(BR)); b.shape('oct1', V(0, y + .16, 0), V(.016, .02, .016), C(BR)); b.shape('cone4', V(0, y + .18, 0), V(.016, .03, .016), C(BR));
    bar(b, V(.025, y + .02, 0), V(.04, y + .26, 0), .006, BR); b.shape('cyl12', V(-.03, y + .06, .01), V(.025, .006, .025), C(BR), { rot: E(0, 0, Math.PI / 2) });
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .3; b.shape('box', V(Math.cos(a) * .5, T + .02, Math.sin(a) * .5), V(.05, .03, .1), C(['#c8352e', '#fbf6ec', '#3b6e8f'][i % 3]), { rot: E(0, -a, 0) }); }
    sembrar(b, r, 4, 'jacaranda', (x, z) => Math.hypot(x, z) > .66);
    g.add(mesh(b)); return g;
  }

  return {
    tequilera, vidrio, equipales, birria, charreada, charales,
    agavero, catedral, cabanas, degollado, plazaMariachi, chapala, vallarta, tlaquepaque,
    guachimontones, mazamitla, piedrotas, zapopan, arcosGdl, puebloTequila, minerva,
  };
});
