// Guanajuato: medianos y pro. Se registra como «gto».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, house, saguaro, cow, headframe, mineMouth } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

// los colores de las casas de Guanajuato
const GTO = ['#e8433a', '#f2c230', '#2f8fb5', '#e84a8a', '#3a9a6a', '#f07a1a', '#9b59b6', '#7fb8e0', '#f6d36b', '#e8b4a0'];
const CANT = '#b8c49a', CANT2 = '#9aaa7a'; // cantera verde

registrar('gto', ctx => {
  const { tile, mesh, T } = ctx;
  const { franja, parkTree, jacaranda, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, laguna, estatua, sembrar } = estadoKit(T);
  // cerro de casas de colores: casitas en escalones que suben hacia atrás
  const cerroCasas = (b, r, { keep = () => true, step = .15, lift = .1 } = {}) => { for (let z = -.7; z <= .7; z += step) for (let x = -.85; x <= .85; x += step) { const xx = x + (r() - .5) * .03, zz = z + (r() - .5) * .03; if (!inHex(xx, zz, .86) || !keep(xx, zz)) continue; const y = Math.max(0, (-zz + .2) * lift); if (y > .004) b.shape('box', V(xx, T, zz), V(step * .85, y, step * .85), C('#a89a80')); b.shape('box', V(xx, T + y, zz), V(step * .8, .07 + r() * .04, step * .75), C(GTO[Math.floor(r() * GTO.length)])); } };

  // ================= MEDIANOS =================

  // taller de calzado y talabartería (León): zapatos, botas y chamarras en el aparador
  function calzado(seed = 801) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, 0, T, -.42, .7, .2, .16, '#f2e6cc', { rot: 0, wins: 4, flat: true });
    b.shape('box', V(0, T + .13, -.318), V(.5, .03, .004), C('#5a3a2a'));
    const LE = ['#6a3a1e', '#8a4a2a', '#2a2420', '#a86a3a'];
    for (const [x, z] of [[-.35, -.05], [0, -.05], [.35, -.05]]) { b.shape('box', V(x, T, z), V(.26, .05, .12), C('#d8c8a8')); for (let k = 0; k < 6; k++) { const xx = x - .09 + (k % 3) * .09, zz = z - .03 + Math.floor(k / 3) * .06; b.shape('box', V(xx, T + .05, zz), V(.05, .015, .022), C(LE[k % 4])); if (k % 2) b.shape('box', V(xx - .018, T + .065, zz), V(.016, .03, .02), C(LE[k % 4])); } }
    for (let i = 0; i < 5; i++) { const x = -.4 + i * .2; b.shape('box', V(x, T, .3), V(.006, .2, .006), C('#5a5a5a')); b.shape('box', V(x, T + .08, .3), V(.08, .1, .03), C(LE[i % 4]), { sway: .3 }); }
    people(b, 5, r, i => [[-.3, .12], [.1, .12], [.4, .15], [-.2, .5], [.25, .52]][i]);
    g.add(mesh(b)); return g;
  }

  // campo de fresas de Irapuato: surcos con fresas rojas, cajas, y el puesto de fresas con crema
  function fresas(seed = 802) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#a8875a', side: '#8a6a44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (let z = -.7; z <= .35; z += .135) { const hw = halfW(z, .9) - .05; b.shape('box', V(0, T, z), V(hw * 2, .025, .06), C('#e6e0d4')); for (let x = -hw + .03; x < hw; x += .1) { b.shape('box', V(x, T + .025, z), V(.06, .02, .045), C('#4f8f3a')); if (r() < .6) b.shape('box', V(x + .02, T + .03, z + .025), V(.014, .014, .014), C('#d42a2a')); } }
    for (let k = 0; k < 6; k++) b.shape('box', V(-.4 + (k % 3) * .07, T + Math.floor(k / 3) * .035, .5), V(.06, .035, .04), C('#d42a2a'));
    b.shape('box', V(.35, T, .5), V(.22, .06, .1), C('#fbf6ec')); b.shape('cyl6', V(.35, T, .5), V(.004, .18, .004), C('#5a4632')); b.shape('cone8', V(.35, T + .17, .5), V(.15, .04, .15), C('#e84a8a'));
    people(b, 4, r, i => [[-.2, -.3, true], [.3, -.1, true], [.3, .62], [.45, .62]][i]);
    g.add(mesh(b)); return g;
  }

  // cajeta de Celaya: los cazos de cobre al fuego, las chivas en el corral y las cajitas de madera
  function cajeta(seed = 803) {
    const g = tile(Array(6).fill('grass'), seed, EARTH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.2, T, -.45, .5, .18, .13, '#f6d36b', { rot: 0, wins: 2 });
    for (const x of [-.3, -.05, .2]) { b.shape('cyl12', V(x, T, -.15), V(.06, .05, .06), C('#8a8478')); b.shape('cyl12', V(x, T + .05, -.15), V(.07, .04, .07), C('#c8743a')); b.shape('cyl12', V(x, T + .07, -.15), V(.06, .022, .06), C('#8a4a1e')); smoke(b, x, T + .12, -.15, r, 2); }
    for (const [x0, z0, x1, z1] of [[.15, .15, .7, .15], [.7, .15, .5, .55], [.15, .15, .15, .55]]) { const L = Math.hypot(x1 - x0, z1 - z0); b.shape('box', V((x0 + x1) / 2, T, (z0 + z1) / 2), V(.012, .05, L), C('#8a6a4a'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); }
    for (let i = 0; i < 6; i++) { const x = .25 + r() * .3, z = .2 + r() * .3, rot = r() * 6; b.shape('box', V(x, T + .015, z), V(.025, .025, .045), C(['#f4efe4', '#8a6a4a', '#3a3430'][i % 3]), { rot: E(0, rot, 0) }); b.shape('box', V(x + Math.sin(rot) * .028, T + .03, z + Math.cos(rot) * .028), V(.015, .018, .02), C('#f4efe4'), { rot: E(0, rot, 0) }); }
    for (let k = 0; k < 8; k++) b.shape('cyl12', V(-.45 + (k % 4) * .06, T + Math.floor(k / 4) * .025, .3), V(.025, .025, .025), C('#c9a27a'));
    people(b, 3, r, i => [[-.3, -.02], [0, -.02], [-.4, .45, true]][i]);
    g.add(mesh(b)); return g;
  }

  // nieves de Dolores: carritos de nieve con letreros de sabores raros y la gente con su cono
  function nieves(seed = 804) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const N = ['#f4a6c0', '#b9e0a5', '#f6d36b', '#c9a7e0', '#fbf6ec', '#8a5a3a'];
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, x = Math.cos(a) * .4, z = Math.sin(a) * .35; b.shape('box', V(x, T + .02, z), V(.12, .07, .08), C('#fbf6ec'), { rot: E(0, -a, 0) }); for (let k = 0; k < 3; k++) b.shape('cyl12', V(x + Math.cos(a + Math.PI / 2) * (k - 1) * .035, T + .09, z + Math.sin(a + Math.PI / 2) * (k - 1) * .035), V(.016, .012, .016), C(N[(i + k) % 6])); b.shape('cyl6', V(x, T, z), V(.004, .2, .004), C('#5a4632')); b.shape('cone8', V(x, T + .19, z), V(.1, .035, .1), C(GTO[i * 2])); }
    b.shape('cyl12', V(0, T, 0), V(.1, .04, .1), C('#e6dcc6')); b.shape('cyl12', V(0, T + .005, 0), V(.08, .04, .08), C('#7fc8d8'));
    templo(b, 0, -.62, .6, 0, { col: '#e8c890', towers: 1, dome: false });
    tourists(b, r, 10, () => { const a = r() * Math.PI * 2; return [Math.cos(a) * (.18 + r() * .1), Math.sin(a) * (.16 + r() * .1)]; });
    g.add(mesh(b)); return g;
  }

  // feria del alfeñique: puestos con calaveritas de azúcar de colores, papel picado y velas
  function alfenique(seed = 805) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    for (const z of [-.3, .1, .45]) { if (!inHex(0, z, .86)) continue; b.shape('box', V(0, T, z), V(.9, .05, .12), C('#a0703f')); for (let k = 0; k < 12; k++) { const x = -.38 + k * .07; b.shape('box', V(x, T + .05, z), V(.03, .028, .028), C('#fbf6ec')); b.shape('box', V(x, T + .066, z + .015), V(.026, .006, .002), C(GTO[(k + Math.round(z * 10) + 10) % GTO.length])); b.shape('box', V(x, T + .06, z + .015), V(.018, .006, .002), C('#2a2a2a')); } for (const s of [-1, 1]) b.shape('box', V(s * .45, T, z), V(.008, .22, .008), C('#8a6a4a')); for (let k = 0; k < 9; k++) b.shape('box', V(-.4 + k * .1, T + .2, z), V(.035, .035, .003), C(GTO[k % GTO.length]), { sway: 1.2 }); }
    for (let k = 0; k < 8; k++) { b.shape('cyl6', V(-.35 + k * .1, T, .65), V(.008, .04, .008), C('#fbf6ec')); b.shape('oct1', V(-.35 + k * .1, T + .045, .65), V(.006, .01, .006), C('#ffd070')); }
    tourists(b, r, 8, () => [(r() - .5) * .9, [-.18, .22, .58][Math.floor(r() * 3)]]);
    g.add(mesh(b)); return g;
  }

  // estudiantina en el callejón: los músicos con capa y mandolina, y la gente siguiéndolos
  function estudiantina(seed = 806) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(0, T - .002, 0), V(.3, .012, 1.6), C('#a89a80'), { rot: E(0, .3, 0) });
    cerroCasas(b, r, { keep: (x, z) => Math.abs(x * Math.cos(.3) - z * Math.sin(.3)) > .2, lift: .06 });
    tourists(b, r, 10, () => { const t = (r() - .5) * 1, s = (r() - .5) * .16; return [Math.sin(.3) * t + Math.cos(.3) * s, Math.cos(.3) * t - Math.sin(.3) * s]; });
    g.add(mesh(b));
    const mus = [];
    for (let i = 0; i < 5; i++) { const mb = new Builder(); mb.shape('cone8', V(0, 0, 0), V(.022, .06, .022), C('#1f1f26')); mb.shape('oct1', V(0, .07, 0), V(.012, .012, .012), C('#c68a5a')); for (let k = 0; k < 3; k++) mb.shape('box', V(0, .045 - k * .006, -.02), V(.01, .004, .006), C(GTO[(i + k) % GTO.length]), { sway: 1 }); mb.shape('ico0', V(.016, .035, .01), V(.012, .016, .006), C('#c8843a')); const m = mesh(mb); g.add(m); mus.push(m); }
    g.userData.update = t => mus.forEach((m, i) => { const k = ((t * .04 + i * .06) % 1) - .5; m.position.set(Math.sin(.3) * k * 1.2 + (i % 2 ? .04 : -.04), T + Math.abs(Math.sin(t * 6 + i)) * .006, Math.cos(.3) * k * 1.2); m.rotation.y = .3; });
    return g;
  }

  // ================= PRO =================

  // Teatro Juárez: la fachada de columnas con la escalinata, las musas de bronce en lo alto y el Jardín Unión
  function teatroJuarez() {
    const g = tile(Array(6).fill('grass'), 811, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(811);
    b.shape('box', V(0, T, -.38), V(.7, .32, .3), C(CANT));
    for (let i = 0; i < 10; i++) b.shape('box', V(0, T + i * .012, -.13 + i * .028), V(.62, .012, .03), C('#a8b48a'));
    for (let i = 0; i < 8; i++) b.shape('cyl12', V(-.28 + i * .08, T + .12, -.19), V(.016, .2, .016), C('#c8d0a8'));
    b.shape('box', V(0, T + .32, -.2), V(.68, .04, .06), C(CANT2));
    for (let i = 0; i < 8; i++) { const x = -.28 + i * .08; b.shape('box', V(x, T + .36, -.2), V(.025, .02, .025), C('#5a5a4a')); b.shape('box', V(x, T + .38, -.2), V(.016, .05, .014), C('#3a3a30')); b.shape('oct1', V(x, T + .44, -.2), V(.008, .01, .008), C('#3a3a30')); }
    for (const s of [-1, 1]) { b.shape('box', V(s * .38, T + .32, -.38), V(.05, .1, .05), C(CANT2)); b.shape('oct1', V(s * .38, T + .45, -.38), V(.02, .025, .02), C('#3a3a30')); }
    // el Jardín Unión: laureles podados en triángulo, bancas y el kiosko
    for (let i = 0; i < 10; i++) { const x = -.6 + (i % 5) * .3, z = .35 + Math.floor(i / 5) * .22; if (!inHex(x, z, .86)) continue; b.shape('trunk', V(x, T, z), V(.014, .06, .014), C('#6e5640')); b.shape('box', V(x, T + .06, z), V(.13, .07, .13), C('#3f7f3a')); }
    tourists(b, r, 10, () => [(r() - .5) * 1, .05 + r() * .15]);
    g.add(mesh(b)); return g;
  }

  // Monumento al Pípila: la estatua gigante con la antorcha en alto, sobre el cerro de casas de colores
  function pipila() {
    const g = tile(Array(6).fill('grass'), 812, { grass: { top: '#9a906a', side: '#7a704e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(812);
    cerroCasas(b, r, { keep: (x, z) => Math.hypot(x + .1, z + .35) > .32, lift: .1, step: .17 });
    const x = -.1, z = -.35, y = T + .2, S = '#8a7a62';
    b.shape('box', V(x, T, z), V(.26, .2, .26), C('#a89a80'));
    b.shape('box', V(x, y, z), V(.16, .4, .12), C(S));
    b.shape('box', V(x, y + .05, z - .07), V(.22, .22, .04), C('#7a6a52'), { rot: E(.2, 0, 0) });
    b.shape('oct1', V(x, y + .47, z), V(.06, .07, .06), C(S));
    bar(b, V(x + .06, y + .38, z), V(x + .15, y + .7, z + .03), .045, S);
    b.shape('cone8', V(x + .15, y + .7, z + .03), V(.045, .09, .045), C('#f07a1a'));
    tourists(b, r, 4, () => [x + (r() - .5) * .3, z + .18 + r() * .05]);
    g.add(mesh(b)); return g;
  }

  // Callejón del Beso: el callejón angostísimo con los balcones que casi se tocan y la pareja besándose
  function callejonBeso() {
    const g = tile(Array(6).fill('grass'), 813, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(813);
    b.shape('box', V(0, T - .002, 0), V(.08, .012, 1.4), C('#a89a80'));
    for (const s of [-1, 1]) for (let z = -.6; z <= .6; z += .2) { const x = s * .2; if (!inHex(x, z, .9)) continue; const h = .3 + r() * .15; b.shape('box', V(x, T, z), V(.3, h, .19), C(GTO[Math.floor(r() * GTO.length)])); for (const y of [.12, .22]) { b.shape('box', V(x - s * .16, T + y, z), V(.04, .008, .1), C('#3a3a3a')); b.shape('box', V(x - s * .151, T + y + .01, z), V(.004, .05, .06), C('#3b6e8f')); for (let k = 0; k < 2; k++) b.shape('oct1', V(x - s * .17, T + y + .015, z - .03 + k * .06), V(.014, .012, .014), C(['#d6338a', '#e8433a'][k])); } }
    // la pareja en los dos balcones que se tocan
    for (const s of [-1, 1]) { b.shape('box', V(s * .05, T + .22, 0), V(.04, .008, .1), C('#3a3a3a')); person(b, s * .045, T + .228, 0, s > 0 ? '#e84a8a' : '#3b6e8f'); }
    tourists(b, r, 5, () => [(r() - .5) * .04, (r() - .5) * 1]);
    g.add(mesh(b)); return g;
  }

  // Basílica de Guanajuato: el templo amarillo con su cúpula y torres sobre la Plaza de la Paz
  function basilica() {
    const g = tile(Array(6).fill('grass'), 814, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(814);
    templo(b, 0, -.2, 1.55, 0, { col: '#f2c84a', trim: '#e8a030', domeCol: '#c8553d', roof: '#b8432e' });
    b.shape('box', V(0, T - .002, .35), V(.9, .012, .4), C('#c8d0b0'));
    estatua(b, 0, .4, .5, { col: '#4a4a40' });
    casitas(b, r, -.75, .62, .75, .62, { side: -1, cols: GTO });
    sembrar(b, r, 4, 'arbol', (x, z) => Math.abs(x) > .4 && z > .2 && z < .5);
    tourists(b, r, 8, () => [(r() - .5) * .8, .2 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Universidad de Guanajuato: el edificio blanco de torres con su escalinata enorme
  function universidad() {
    const g = tile(Array(6).fill('grass'), 815, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(815);
    const W = '#f6f4ee';
    for (let i = 0; i < 12; i++) b.shape('box', V(0, T + i * .02, .5 - i * .05), V(.42, .02, .05), C('#e6e2d8'));
    const y = T + .24;
    b.shape('box', V(0, T, -.35), V(.7, .24, .3), C('#d8d4c8'));
    b.shape('box', V(0, y, -.3), V(.4, .3, .24), C(W));
    for (let i = 0; i < 5; i++) b.shape('box', V(-.14 + i * .07, y + .06, -.178), V(.035, .18, .004), C('#5a6a7a'));
    for (const s of [-1, 1]) { b.shape('box', V(s * .25, y, -.3), V(.1, .38, .12), C(W)); b.shape('cone4', V(s * .25, y + .38, -.3), V(.08, .08, .09), C('#c8c4ba')); }
    b.shape('cone4', V(0, y + .3, -.24), V(.2, .07, .03), C(W));
    casitas(b, r, -.8, -.1, -.4, .5, { cols: GTO }); casitas(b, r, .4, .5, .8, -.1, { cols: GTO });
    tourists(b, r, 8, () => [(r() - .5) * .3, .1 + r() * .4]);
    g.add(mesh(b)); return g;
  }

  // Alhóndiga de Granaditas: el edificio cuadrado de cantera, sin ventanas abajo, con los ganchos en las esquinas
  function alhondiga() {
    const g = tile(Array(6).fill('grass'), 816, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(816);
    b.shape('box', V(0, T, -.1), V(.75, .32, .6), C('#c8b88a'));
    for (let i = 0; i < 6; i++) b.shape('box', V(-.3 + i * .12, T + .16, .201), V(.05, .1, .006), C('#5a5040'));
    b.shape('box', V(0, T + .32, -.1), V(.78, .03, .63), C('#b8a87a'));
    for (let i = 0; i < 9; i++) b.shape('box', V(-.36 + i * .09, T + .35, .2), V(.03, .03, .03), C('#a8986a'));
    for (const s of [-1, 1]) { b.shape('box', V(s * .37, T + .25, .2), V(.012, .012, .06), C('#3a3a3a')); b.shape('box', V(s * .37, T + .22, .23), V(.03, .03, .03), C('#3a3a3a')); }
    b.shape('box', V(0, T, .21), V(.12, .14, .006), C('#4a3a2e'));
    b.shape('box', V(0, T - .002, .5), V(1.4, .012, .3), C('#bfae94'));
    tourists(b, r, 8, () => [(r() - .5) * 1, .4 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Mercado Hidalgo: la nave de hierro y vidrio con su torre del reloj, y los puestos alrededor
  function mercadoHidalgo() {
    const g = tile(Array(6).fill('grass'), 817, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(817);
    b.shape('box', V(0, T, -.1), V(.8, .22, .44), C('#c8a878'));
    for (let i = 0; i < 8; i++) b.shape('box', V(-.35 + i * .1, T + .04, .121), V(.06, .14, .004), C('#3a4a5a'));
    b.gable(0, T + .22, -.1, .82, .46, .14, C('#9ab0b8'), 0);
    b.shape('box', V(0, T, .14), V(.14, .2, .06), C('#c8a878'));
    b.shape('box', V(0, T, .1), V(.12, .5, .12), C('#d8b888')); b.shape('cyl12', V(0, T + .42, .161), V(.04, .006, .04), C('#fbf6ec'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('cone4', V(0, T + .5, .1), V(.1, .1, .1), C('#5a7a8a'));
    for (let i = 0; i < 6; i++) { const x = -.6 + i * .24, z = .45; if (!inHex(x, z, .86)) continue; b.shape('box', V(x, T, z), V(.16, .05, .1), C('#a0703f')); b.shape('box', V(x, T + .14, z), V(.2, .008, .14), C(GTO[i]), { rot: E(.12, 0, 0) }); }
    tourists(b, r, 10, () => [(r() - .5) * 1.1, .25 + r() * .4]);
    g.add(mesh(b)); return g;
  }

  // Túneles de Guanajuato: la calle subterránea de piedra, con sus bocas en arco y los coches entrando
  function tuneles() {
    const g = tile(Array(6).fill('grass'), 818, { grass: { top: '#9a906a', side: '#7a704e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(818);
    cerroCasas(b, r, { keep: (x, z) => z < -.05, lift: .12 });
    // muro de contención de piedra con las bocas
    b.shape('box', V(0, T, .05), V(1.6, .26, .08), C('#a89a80'));
    for (const x of [-.35, .35]) { b.shape('box', V(x, T, .092), V(.2, .13, .006), C('#2a2420')); b.shape('cyl12', V(x, T + .13, .092), V(.1, .006, .1), C('#2a2420'), { rot: E(Math.PI / 2, 0, 0) }); }
    b.shape('box', V(0, T - .002, .3), V(1.6, .012, .4), C('#6a6a62'));
    for (const [x, col] of [[-.35, '#c8352e'], [.2, '#fbf6ec'], [.5, '#3b6e8f']]) { b.shape('box', V(x, T + .02, .28), V(.1, .03, .05), C(col)); b.shape('box', V(x, T + .048, .28), V(.05, .022, .045), C('#cfe6ee')); }
    for (let i = 0; i < 5; i++) b.shape('cyl6', V(-.6 + i * .3, T + .2, .1), V(.006, .05, .006), C('#3a3a3a'));
    tourists(b, r, 4, () => [(r() - .5) * 1, .55]);
    g.add(mesh(b)); return g;
  }

  // La Valenciana: el templo de cantera rosa con su fachada labrada y, al lado, el castillete de la mina
  function valenciana() {
    const g = tile(Array(6).fill('grass'), 819, { grass: { top: '#9a906a', side: '#7a704e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(819);
    templo(b, -.15, -.15, 1.35, 0, { col: '#e0a088', trim: '#c88070', towers: 1, domeCol: '#e0a088', roof: '#b8735a' });
    for (let j = 0; j < 5; j++) for (let k = 0; k < 3; k++) b.shape('box', V(-.23 + k * .08, T + .05 + j * .06, -.15 + .052), V(.03, .035, .006), C('#d08870'));
    headframe(b, .45, T, -.2, 1.6, 0);
    mineMouth(b, .5, T, .25, 1.2, Math.PI);
    sembrar(b, r, 6, 'maguey', (x, z) => z > .45 || x < -.55);
    tourists(b, r, 6, () => [-.15 + (r() - .5) * .4, .2 + r() * .2]);
    g.add(mesh(b)); return g;
  }

  // Parroquia de San Miguel Arcángel (San Miguel de Allende): la fachada neogótica de cantera rosa con su aguja central y los pináculos, la torre de San Rafael al lado, el Jardín Allende con sus laureles recortados, el kiosco y las mojigangas
  function sanMiguel(seed = 820) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const P = '#e09080', P2 = '#d07868', P3 = '#e8a898';
    const px = -.05, pz = -.38;
    // la nave detrás, con su cúpula amarilla
    b.shape('box', V(px, T, pz - .12), V(.26, .22, .34), C(P3)); b.gable(px, T + .22, pz - .12, .28, .36, .06, C(P2), Math.PI / 2);
    b.shape('cyl12', V(px, T + .26, pz - .2), V(.07, .06, .07), C(P3)); b.shape('ico2', V(px, T + .32, pz - .2), V(.07, .06, .07), C('#e8c860'));
    // la fachada: un cuerpo ancho con la portada, y la torre central que sube angostándose entre pináculos
    b.shape('box', V(px, T, pz + .06), V(.32, .3, .07), C(P));
    b.shape('box', V(px, T, pz + .096), V(.07, .12, .004), C('#4a3a2e')); b.shape('cone4', V(px, T + .12, pz + .096), V(.05, .05, .004), C('#4a3a2e'), { rot: E(0, Math.PI / 4, 0) });
    for (const s of [-1, 1]) { b.shape('box', V(px + s * .15, T, pz + .06), V(.04, .4, .08), C(P2)); b.shape('cone4', V(px + s * .15, T + .4, pz + .06), V(.03, .12, .03), C(P)); for (let k = 0; k < 3; k++) b.shape('cone4', V(px + s * .15, T + .12 + k * .1, pz + .1), V(.01, .04, .01), C(P2)); }
    let w = .2, y = T + .3;
    for (let k = 0; k < 4; k++) {
      b.shape('box', V(px, y, pz + .06), V(w, .12, w * .5), C(k % 2 ? P2 : P));
      b.shape('box', V(px, y + .03, pz + .06 + w * .25 + .002), V(w * .3, .06, .004), C('#4a3a2e')); b.shape('cone4', V(px, y + .09, pz + .06 + w * .25 + .002), V(w * .2, .03, .004), C('#4a3a2e'), { rot: E(0, Math.PI / 4, 0) });
      for (const s of [-1, 1]) for (const t of [-1, 1]) b.shape('cone4', V(px + s * w * .46, y + .12, pz + .06 + t * w * .22), V(.012, .07, .012), C(P2));
      y += .12; w *= .76;
    }
    b.shape('cone4', V(px, y, pz + .06), V(.045, .18, .045), C(P2)); b.shape('box', V(px, y + .18, pz + .06), V(.004, .04, .004), C('#3a3a3a'));
    // San Rafael al lado: su torre de campanario más baja
    b.shape('box', V(px + .3, T, pz - .02), V(.14, .18, .22), C('#f2d8a0')); b.shape('box', V(px + .3, T, pz + .05), V(.07, .3, .07), C('#f2d8a0')); b.shape('cone4', V(px + .3, T + .3, pz + .05), V(.05, .08, .05), C('#e8b060'), { rot: E(0, Math.PI / 4, 0) });
    // el Jardín Allende: los laureles recortados como cajas redondas, los andadores y el kiosco
    b.shape('box', V(0, T - .002, .3), V(.7, .012, .36), C('#e6dcc6'));
    for (let i = 0; i < 8; i++) { const x = -.27 + (i % 4) * .18, z = .18 + Math.floor(i / 4) * .24; b.shape('trunk', V(x, T, z), V(.012, .05, .012), C('#6e5640')); b.shape('cyl12', V(x, T + .05, z), V(.065, .07, .065), C('#3f7f3a')); b.shape('ico1', V(x, T + .12, z), V(.065, .02, .065), C('#4a8a40')); }
    b.shape('cyl12', V(0, T, .3), V(.06, .02, .06), C('#e6dcc6')); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; b.shape('cyl6', V(Math.cos(a) * .05, T + .02, .3 + Math.sin(a) * .05), V(.004, .07, .004), C('#2a2a2a')); } b.shape('cone8', V(0, T + .09, .3), V(.07, .04, .07), C('#2a5a3a'));
    // las mojigangas: los muñecos gigantes de cartón con su falda y la cabeza grande
    for (const [x, z, c] of [[-.38, .02, '#e84a8a'], [.3, .02, '#2fa3d9']]) { b.shape('cone6', V(x, T, z), V(.04, .14, .04), C(c)); b.shape('box', V(x, T + .12, z), V(.06, .015, .012), C(c)); b.shape('oct1', V(x, T + .17, z), V(.03, .035, .03), C('#f2d0b0')); b.shape('oct1', V(x, T + .2, z), V(.033, .015, .033), C('#3a2a1a')); }
    // las casas de colores alrededor
    for (const [x, z, rot] of [[-.6, -.2, Math.PI / 2], [-.6, .1, Math.PI / 2], [.6, .15, -Math.PI / 2], [.55, -.2, -Math.PI / 2], [-.3, .6, Math.PI], [.3, .6, Math.PI]]) if (inHex(x, z, .86)) casa(b, x, T, z, .2, .12, .11, ['#e8b060', '#c8553d', '#f2d8a0', '#e09080', '#d8a040'][Math.floor(r() * 5)], { rot, flat: true });
    tourists(b, r, 9, () => [(r() - .5) * .6, .05 + r() * .5]);
    g.add(mesh(b)); return g;
  }

  // Dolores Hidalgo: la parroquia de la Independencia con su campana, el atrio y el pueblo
  function dolores() {
    const g = tile(Array(6).fill('grass'), 821, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(821);
    templo(b, 0, -.25, 1.4, 0, { col: '#d8b890', trim: '#c8a070', domeCol: '#c8a070' });
    // la campana del grito en el centro de la fachada
    b.shape('cone8', V(0, T + .34, -.25 + .05), V(.035, .05, .035), C('#8a6a2a'));
    b.shape('box', V(0, T - .002, .25), V(.9, .012, .5), C('#d8ccb2'));
    estatua(b, 0, .35, .55, { col: '#4a4a40', arm: 1.3 });
    for (const [x0, x1] of [[-.45, -.08], [.08, .45]]) b.shape('box', V((x0 + x1) / 2, T, .52), V(x1 - x0, .06, .025), C('#c8b890'));
    sembrar(b, r, 6, 'arbol', (x, z) => Math.abs(x) > .48);
    tourists(b, r, 8, () => [(r() - .5) * .7, .1 + r() * .35]);
    g.add(mesh(b)); return g;
  }

  // Arco de la Calzada (León): el arco triunfal amarillo con el león arriba, al inicio de la calzada
  function arcoCalzada() {
    const g = tile(Array(6).fill('grass'), 822, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(822);
    const A = '#f2d070', A2 = '#e0b850';
    b.shape('box', V(0, T - .002, 0), V(.4, .012, 1.6), C('#bfae94'));
    for (const s of [-1, 1]) { b.shape('box', V(s * .2, T, 0), V(.12, .34, .14), C(A)); b.shape('cyl12', V(s * .2, T, .075), V(.018, .3, .018), C('#fbf6ec')); }
    b.shape('box', V(0, T + .34, 0), V(.55, .1, .14), C(A2));
    b.shape('cyl12', V(0, T + .25, 0), V(.14, .14, .14), C(A), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('box', V(0, T + .2, 0), V(.28, .05, .15), C(A));
    // el león sentado en lo alto
    b.shape('box', V(0, T + .44, 0), V(.1, .06, .07), C('#8a6a3a')); b.shape('box', V(0, T + .48, .03), V(.05, .08, .04), C('#8a6a3a')); b.shape('oct1', V(0, T + .57, .04), V(.035, .03, .03), C('#a8783a'));
    for (const s of [-1, 1]) for (let z = -.6; z <= .6; z += .3) if (Math.abs(z) > .2) jacaranda(b, s * .35, z, 1, r);
    tourists(b, r, 8, () => [(r() - .5) * .3, (r() - .5) * 1.2]);
    g.add(mesh(b)); return g;
  }

  // Cristo Rey del Cubilete: la estatua de bronce sobre la cúpula-esfera en la cima del cerro
  function cubilete() {
    const g = tile(Array(6).fill('grass'), 823, { grass: { top: '#9aa06a', side: '#7a804e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(823);
    b.shape('ico2', V(0, T - .15, -.05), V(.75, .45, .62), C('#8a9a5a'));
    const y = T + .28;
    b.shape('cyl12', V(0, y, -.05), V(.16, .06, .16), C('#d8d0c0'));
    b.shape('ico2', V(0, y + .06, -.05), V(.15, .15, .15), C('#efe8da'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('box', V(Math.cos(a) * .17, y, -.05 + Math.sin(a) * .17), V(.03, .1, .03), C('#e6dcc6')); }
    b.shape('cone8', V(0, y + .2, -.05), V(.04, .22, .035), C('#6a6a5a'));
    b.shape('box', V(0, y + .36, -.05), V(.2, .025, .025), C('#6a6a5a'));
    b.shape('oct1', V(0, y + .43, -.05), V(.022, .026, .022), C('#6a6a5a'));
    for (let k = 0; k < 2; k++) b.shape('box', V(.18 - k * .36, y + .05, -.05), V(.012, .08, .012), C('#e2ae3a'));
    for (let i = 0; i < 10; i++) b.shape('box', V(-.3 + i * .03, T + .02 + i * .025, .55 - i * .04), V(.06, .02, .04), C('#d8ccb2'));
    tourists(b, r, 5, () => [(r() - .5) * .3, .15 + r() * .1]);
    g.add(mesh(b)); return g;
  }

  // Mineral de Pozos: las ruinas de la hacienda minera con sus chimeneas y hornos, en el pueblo fantasma
  function pozos() {
    const g = tile(Array(6).fill('grass'), 824, { grass: { top: '#c9b48a', side: '#a8946e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(824);
    const AD = ['#b89a78', '#a88a68', '#c8aa88'];
    for (let i = 0; i < 6; i++) { const x = -.5 + (i % 3) * .4 + (r() - .5) * .1, z = -.35 + Math.floor(i / 3) * .4; b.shape('box', V(x, T, z), V(.18, .12 + r() * .1, .03), C(AD[i % 3])); b.shape('box', V(x + .08, T, z + .08), V(.03, .1 + r() * .08, .16), C(AD[(i + 1) % 3])); b.shape('box', V(x, T + .04, z + .016), V(.04, .06, .004), C('#3a2a20')); }
    for (const [x, z, h] of [[-.2, -.1, .42], [.3, -.05, .5], [.05, .35, .35]]) { b.shape('cyl12', V(x, T, z), V(.05, h, .05), C('#a85a3a')); b.shape('cone8', V(x, T, z), V(.1, .08, .1), C('#b8a088')); }
    for (const [x, z] of [[-.55, .3], [.5, .4]]) if (inHex(x, z, .9)) { b.shape('cyl12', V(x, T, z), V(.07, .1, .07), C('#a89070')); b.shape('ico1', V(x, T + .1, z), V(.07, .05, .07), C('#a89070')); }
    sembrar(b, r, 10, 'sahuaro', (x, z) => r() < .5);
    tourists(b, r, 3, () => [(r() - .5) * .6, (r() - .5) * .5]);
    g.add(mesh(b)); return g;
  }

  // Museo de las Momias: el panteón de Santa Paula en la loma con sus muros de gavetas en terrazas, las cruces y el cempasúchil, la entrada del museo y la fila de visitantes, y las casitas de colores de Guanajuato detrás
  function momias(seed = 825) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#c9c0a0', side: '#a8a080' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // los muros de gavetas en dos terrazas, con sus lápidas y flores
    const gavetas = (x, y, z, L, rot, filas) => {
      const c = Math.cos(rot), s = Math.sin(rot);
      b.shape('box', V(x, y, z), V(L, filas * .05 + .02, .09), C('#ece2cc'), { rot: E(0, rot, 0) });
      b.shape('box', V(x, y + filas * .05 + .02, z), V(L + .01, .012, .1), C('#d8ccb2'), { rot: E(0, rot, 0) });
      const n = Math.floor(L / .06);
      for (let j = 0; j < filas; j++) for (let k = 0; k < n; k++) { const lx = -L / 2 + .03 + k * L / n; b.shape('box', V(x + lx * c + .046 * s, y + .015 + j * .05, z - lx * s + .046 * c), V(L / n - .01, .04, .004), C(r() < .12 ? ['#d6338a', '#f07a1a', '#f2c230'][Math.floor(r() * 3)] : ['#c8bca6', '#b8ac96', '#d8ccb6'][(j + k) % 3]), { rot: E(0, rot, 0) }); }
    };
    b.shape('box', V(-.1, T, -.5), V(.8, .1, .3), C('#b8ac8a'));
    gavetas(-.1, T + .1, -.6, .7, 0, 3); gavetas(-.1, T, -.3, .7, 0, 2); gavetas(-.5, T, -.05, .4, Math.PI / 2, 2);
    // las tumbas del patio: cruces, lápidas y cempasúchil
    for (let i = 0; i < 9; i++) { const x = -.3 + (i % 3) * .14, z = -.12 + Math.floor(i / 3) * .12; b.shape('box', V(x, T, z), V(.06, .015, .08), C('#d8d0bc')); b.shape('box', V(x, T + .015, z - .03), V(.008, .07, .008), C('#a8a49c')); b.shape('box', V(x, T + .06, z - .03), V(.035, .008, .008), C('#a8a49c')); b.shape('oct1', V(x + .02, T + .022, z + .02), V(.018, .012, .018), C(['#f07a1a', '#d6338a'][i % 2])); }
    // el museo: la entrada moderna con su letrero y la fila de visitantes que da vuelta
    b.shape('box', V(.42, T, .1), V(.28, .14, .22), C('#d8c8a8')); b.shape('box', V(.42, T + .14, .1), V(.3, .012, .24), C('#a89878'));
    b.shape('box', V(.42, T, .212), V(.07, .09, .006), C('#2a2020')); b.shape('box', V(.42, T + .11, .213), V(.16, .025, .004), C('#5a2a5a'));
    for (let i = 0; i < 10; i++) { const t = i / 9, x = .32 - t * .5, z = .3 + Math.sin(t * 3) * .05; person(b, x, T, z, PEOPLE[i % 8], i % 4 === 0); }
    // la calle y las casitas de colores de Guanajuato trepando atrás
    franja(b, -.7, .45, .7, .45, .08, '#b8ac98', { y: T });
    for (let i = 0; i < 8; i++) { const x = -.6 + i * .17, z = .58 + (i % 2) * .04; if (!inHex(x, z, .86)) continue; house(b, x, T, z, .12, .1, .08 + r() * .05, GTO[i % GTO.length], 0, r, false); }
    sembrar(b, r, 4, 'arbol', (x, z) => x > .3 && z < -.15);
    g.add(mesh(b)); return g;
  }

  return {
    calzado, fresas, cajeta, nieves, alfenique, estudiantina,
    teatroJuarez, pipila, callejonBeso, basilica, universidad, alhondiga, mercadoHidalgo, tuneles,
    valenciana, sanMiguel, dolores, arcoCalzada, cubilete, pozos, momias,
  };
});
