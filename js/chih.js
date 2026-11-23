// Chihuahua: medianos y pro. Se registra como «chih».
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, house, cow, saguaro, barrel } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';
import { registrar } from './estados-modelos.js';

const DESIERTO = { grass: { top: '#d8c090', side: '#b8a070' } };
const SIERRA = { grass: { top: '#8a9a6a', side: '#6e7e50' } };
const CANON = ['#b8845a', '#a8744a', '#c8946a', '#98643a'];
const RARAMURI = ['#e8433a', '#f2c230', '#2f6fb5', '#e84a8a', '#3a9a6a', '#fbfbf8'];

registrar('chih', ctx => {
  const { tile, mesh, T } = ctx;
  const { prismaPoly, recorteHex, parkTree, people, smoke, stepPyramid, tourists, templo, casitas, arcos, pena, cascada, volcan, laguna, estatua, lancha, faro, sembrar, barranca } = estadoKit(T);
  const WY = T * .35;
  // cañón en capas: escalones de roca rojiza que bajan hacia el centro desde ambos lados
  // el cañón en terrazas: tres escalones de roca rojiza por lado, cada uno un prisma liso con su franja de estrato y matorral en la orilla
  const canon = (b, h = .5) => { for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const x0 = .18 + k * .14, y1 = T + h * (k + 1) / 3; prismaPoly(b, recorteHex(.96, s, x0), T, y1, CANON[k % CANON.length], CANON[(k + 1) % CANON.length]); for (let z = -.7; z <= .7; z += .12) { const w = halfW(z, .96) - x0; if (w < .1) continue; const q = Math.sin(z * 31 + k * 7 + s); b.shape('box', V(s * (x0 + .004), y1 - h / 6 - .01, z), V(.012, .03, .118), C(CANON[(k + 2) % CANON.length])); if (q > -.3) b.shape('oct1', V(s * (x0 + .03 + .02 * q), y1 - .008, z), V(.04, .02 + .01 * q, .05), C(q > .4 ? '#5f7a44' : '#6f8a50')); } } };

  // ================= MEDIANOS =================

  // canastas rarámuri: las mujeres tejiendo canastas de palmilla y sotol, y los violines de madera
  function canastas(seed = 2901) {
    const g = tile(Array(6).fill('grass'), seed, SIERRA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(-.3, T, -.4), V(.24, .1, .16), C('#9a7a5a')); b.gable(-.3, T + .1, -.4, .26, .18, .07, C('#8a8a7a'), 0);
    for (let i = 0; i < 4; i++) { const x = -.35 + i * .22; person(b, x, T, -.1, RARAMURI[i]); b.shape('cone8', V(x, T + .04, -.1), V(.025, .04, .025), C(RARAMURI[(i + 2) % 6])); }
    for (let i = 0; i < 10; i++) { const x = -.45 + (i % 5) * .2, z = .15 + Math.floor(i / 5) * .18; b.shape('cyl12', V(x, T, z), V(.04 - (i % 3) * .008, .04 + (i % 2) * .02, .04 - (i % 3) * .008), C(['#c8a860', '#b89850', '#d8b870'][i % 3])); b.shape('cyl12', V(x, T + .03, z), V(.041, .008, .041), C('#8a5a2a')); }
    for (let k = 0; k < 3; k++) { b.shape('ico0', V(.4 + k * .06, T + .02, -.25), V(.02, .012, .035), C('#a86a3a')); b.shape('box', V(.4 + k * .06, T + .02, -.2), V(.006, .006, .05), C('#6a3a1e')); }
    sembrar(b, r, 6, 'pino', (x, z) => z < -.45 && x > 0 || z > .5);
    g.add(mesh(b)); return g;
  }

  // taller de botas vaqueras: las botas de piel exótica en el aparador, las hormas y el talabartero
  function botas(seed = 2902) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, 0, T, -.42, .65, .2, .15, '#e8dcc4', { rot: 0, wins: 3, flat: true });
    const LE = ['#6a3a1e', '#8a4a2a', '#2a2420', '#a86a3a', '#4a3a2a'];
    for (const [x, z] of [[-.35, -.05], [0, -.05], [.35, -.05]]) { b.shape('box', V(x, T, z), V(.26, .05, .12), C('#d8c8a8')); for (let k = 0; k < 4; k++) { const xx = x - .09 + k * .06; b.shape('box', V(xx, T + .05, z), V(.025, .07, .025), C(LE[(k + Math.round(x * 3) + 3) % 5])); b.shape('box', V(xx + .012, T + .05, z), V(.04, .015, .022), C(LE[(k + Math.round(x * 3) + 3) % 5])); } }
    b.shape('box', V(-.3, T, .35), V(.2, .06, .1), C('#8a6a4a')); person(b, -.3, T, .45, '#3a3a3a', true);
    people(b, 3, r, i => [[.1, .2], [.3, .25, true], [.45, .45]][i]);
    g.add(mesh(b)); return g;
  }

  // vinata de sotol: el horno de tierra, las piñas de sotol y el alambique, con los sotoles del desierto alrededor
  function sotol(seed = 2903) {
    const g = tile(Array(6).fill('grass'), seed, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('cone8', V(-.2, T, -.2), V(.16, .07, .16), C('#8a6a4a')); smoke(b, -.2, T + .08, -.2, r, 2);
    for (let k = 0; k < 8; k++) b.shape('ico1', V(-.45 + (k % 4) * .06, T + .025, .1 + Math.floor(k / 4) * .07), V(.03, .025, .03), C('#c8a060'));
    b.shape('box', V(.3, T, -.25), V(.26, .12, .18), C('#c8a07a')); b.gable(.3, T + .12, -.25, .28, .2, .07, C('#a8432e'), 0);
    b.shape('cyl12', V(.25, T, -.02), V(.04, .1, .04), C('#c87a3a')); b.shape('cone8', V(.25, T + .1, -.02), V(.04, .04, .04), C('#c87a3a'));
    for (let i = 0; i < 10; i++) { const x = (r() - .5) * 1.5, z = .3 + r() * .4; if (!inHex(x, z, .86)) continue; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; b.shape('box', V(x, T, z), V(.004, .1, .004), C('#8a9a5a'), { rot: E(Math.sin(a) * .6, 0, Math.cos(a) * .6) }); } }
    person(b, .1, T, .1, '#fbf6ec', true);
    g.add(mesh(b)); return g;
  }

  // chile pasado: las chilacas tostadas y peladas secándose en los tendederos y techos de la casa
  function chilePasado(seed = 2904) {
    const g = tile(Array(6).fill('grass'), seed, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    casa(b, -.2, T, -.42, .45, .18, .12, '#d8c098', { rot: 0, wins: 2, flat: true });
    for (let k = 0; k < 14; k++) b.shape('box', V(-.38 + k * .025, T + .125, -.42 + (k % 2) * .05), V(.015, .006, .06), C('#6a3a1e'));
    for (const z of [-.1, .15, .4]) { for (const x of [-.5, .5]) b.shape('box', V(x, T, z), V(.01, .2, .01), C('#8a6a4a')); b.shape('box', V(0, T + .19, z), V(1, .004, .004), C('#d9c8a8')); for (let k = 0; k < 18; k++) b.shape('box', V(-.45 + k * .053, T + .14, z), V(.012, .06, .006), C(['#5a3a1e', '#6a4a2a', '#3a5a2a'][k % 3]), { sway: .4 }); }
    b.shape('cyl12', V(.4, T, -.35), V(.08, .04, .08), C('#3a3a3a')); smoke(b, .4, T + .05, -.35, r, 2);
    people(b, 2, r, i => [[.3, -.25], [-.1, -.25, true]][i]);
    g.add(mesh(b)); return g;
  }

  // carrera de bola rarámuri: los corredores con su faja y huaraches pateando la bola de madera por la sierra
  function carreraBola(seed = 2905) {
    const g = tile(Array(6).fill('grass'), seed, SIERRA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    b.shape('box', V(0, T - .002, 0), V(.12, .012, 1.4), C('#c8a878'), { rot: E(0, .6, 0) });
    sembrar(b, r, 16, 'pino', (x, z) => Math.abs(x * Math.cos(.6) - z * Math.sin(.6)) > .14);
    for (let i = 0; i < 5; i++) { const t = (r() - .5) * .8, s = (r() < .5 ? -1 : 1) * .2; person(b, Math.sin(.6) * t + Math.cos(.6) * s, T, Math.cos(.6) * t - Math.sin(.6) * s, PEOPLE[i]); }
    g.add(mesh(b));
    const runners = [];
    for (let i = 0; i < 4; i++) { const rb = new Builder(); rb.shape('cyl6', V(0, 0, 0), V(.014, .045, .014), C(RARAMURI[i])); rb.shape('box', V(0, .02, 0), V(.03, .006, .03), C('#e8433a')); rb.shape('oct1', V(0, .056, 0), V(.012, .012, .012), C('#a86a3a')); rb.shape('box', V(0, .066, 0), V(.026, .006, .026), C('#fbfbf8')); const m = mesh(rb); g.add(m); runners.push(m); }
    const bb = new Builder(); bb.shape('ico1', V(0, .012, 0), V(.012, .012, .012), C('#8a5a2a')); const ball = mesh(bb); g.add(ball);
    g.userData.update = t => { const k = ((t * .08) % 1) - .5; ball.position.set(Math.sin(.6) * k * 1.2, T, Math.cos(.6) * k * 1.2); runners.forEach((m, i) => { const kk = k - .04 - i * .05; m.position.set(Math.sin(.6) * kk * 1.2 + (i % 2 ? .02 : -.02), T + Math.abs(Math.sin(t * 9 + i)) * .01, Math.cos(.6) * kk * 1.2); m.rotation.y = .6; }); };
    return g;
  }

  // danza de matachines: los danzantes con sus coronas de espejos y listones, sonajas y el violín, frente al templo
  function matachines(seed = 2906) {
    const g = tile(Array(6).fill('grass'), seed, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    templo(b, 0, -.5, .7, 0, { col: '#fbf6ec', towers: 1, dome: false });
    tourists(b, r, 8, () => { const a = r() * Math.PI * 2; return [Math.cos(a) * .5, .05 + Math.sin(a) * .35]; });
    person(b, -.35, T, -.1, '#3a3a3a', true);
    g.add(mesh(b));
    const ds = [];
    for (let i = 0; i < 8; i++) { const db = new Builder(); db.shape('cone8', V(0, 0, 0), V(.022, .06, .022), C('#c8352e')); for (let k = 0; k < 4; k++) db.shape('box', V(0, .04 - k * .008, -.02), V(.03, .004, .004), C(RARAMURI[k]), { sway: 1.2 }); db.shape('oct1', V(0, .07, 0), V(.012, .012, .012), C('#a86a3a')); db.shape('cone8', V(0, .078, 0), V(.022, .04, .022), C('#e2ae3a')); for (let k = 0; k < 3; k++) db.shape('box', V(0, .1 - k * .02, -.022), V(.004, .04, .004), C(RARAMURI[(k + i) % 6]), { sway: 1.5 }); const m = mesh(db); g.add(m); ds.push(m); }
    g.userData.update = t => ds.forEach((m, i) => { const row = i % 2, k = Math.floor(i / 2); m.position.set(-.15 + k * .1, T + Math.abs(Math.sin(t * 7 + i)) * .012, (row ? .15 : 0) + Math.sin(t * 1.5 + k) * .03); m.rotation.y = Math.sin(t * 2 + i) * .5; });
    return g;
  }

  // ================= PRO =================

  // Barrancas del Cobre (el Divisadero): el cañón profundo en capas rojizas, el mirador y el río al fondo
  function barrancas() {
    const g = tile(['grass', 'water', 'grass', 'grass', 'water', 'grass'], 2911, SIERRA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2911);
    canon(b, .5);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = s * (.5 + r() * .25), z = (r() - .5) * 1.2; if (inHex(x, z, .86)) fir(b, x, T + .5, z, .7, r); }
    b.shape('box', V(-.45, T + .5, .3), V(.2, .006, .14), C('#a0703f')); for (let k = 0; k < 5; k++) b.shape('box', V(-.36, T + .5, .24 + k * .03), V(.006, .05, .006), C('#8a6a4a'));
    for (let i = 0; i < 4; i++) person(b, -.45 + (r() - .5) * .14, T + .5, .28 + (r() - .5) * .08, PEOPLE[i]);
    g.add(mesh(b)); return g;
  }

  // el Chepe: el tren de pasajeros cruzando el puente sobre la barranca entre los pinos
  function chepe() {
    const g = tile(['grass', 'water', 'grass', 'grass', 'water', 'grass'], 2912, SIERRA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2912);
    barranca(b, -1, .25, .35, CANON); barranca(b, 1, .25, .35, CANON);
    const Y = T + .33;
    b.shape('box', V(0, Y, 0), V(1.7, .02, .08), C('#5a5a62'));
    for (let i = 0; i < 6; i++) { const x = -.25 + i * .1; bar(b, V(x, T, -.04), V(x, Y, -.04), .015, '#6a6a72'); bar(b, V(x, T, .04), V(x, Y, .04), .015, '#6a6a72'); if (i < 5) { bar(b, V(x, T + .05, 0), V(x + .1, Y, 0), .01, '#6a6a72'); } }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = s * (.4 + r() * .3), z = (r() - .5) * 1.2; if (inHex(x, z, .86) && Math.abs(z) > .1) fir(b, x, T + .35, z, .7, r); }
    g.add(mesh(b));
    const tb = new Builder();
    for (let k = 0; k < 3; k++) { const x = -k * .16; tb.shape('box', V(x, .01, 0), V(.15, .06, .065), C(k ? '#c8352e' : '#3a4a5a')); tb.shape('box', V(x, .045, 0), V(.13, .02, .067), C(k ? '#f2c230' : '#cfe6ee')); tb.shape('box', V(x, .07, 0), V(.15, .008, .06), C('#5a5a5a')); }
    const train = mesh(tb); g.add(train);
    g.userData.update = t => { train.position.set(((t * .12) % 2.2) - 1.1, Y, 0); };
    return g;
  }

  // Cascada de Basaseachi: la caída larguísima de 246 metros desde la mesa de pinos al fondo del cañón
  function basaseachi() {
    const g = tile(Array(6).fill('grass'), 2913, SIERRA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2913);
    for (let i = 0; i < 6; i++) { const x = -.65 + i * .26; b.shape('box', V(x, T, -.42), V(.26, .75, .24), C(CANON[i % 4])); b.shape('box', V(x, T + .75, -.42), V(.262, .02, .242), C('#6f8a50')); }
    for (let i = 0; i < 6; i++) fir(b, -.6 + i * .24, T + .76, -.45, .6, r);
    b.shape('box', V(0, T, -.29), V(.05, .76, .02), C('#e8f6fa'), { sway: .15 });
    b.shape('box', V(0, T + .76, -.45), V(.06, .012, .2), C('#5fb3c8'));
    laguna(b, 0, -.1, .2, .14, { col: '#4fa8b8', shore: '#9a8a70' });
    for (let k = 0; k < 4; k++) b.shape('oct1', V((r() - .5) * .15, T + .02, -.2 + r() * .06), V(.05, .025, .04), C('#f4fbfc'), { sway: .6 });
    sembrar(b, r, 10, 'pino', (x, z) => z > .15);
    g.add(mesh(b)); return g;
  }

  // Paquimé: la ciudad de adobe con sus muros en laberinto, las puertas en forma de T y los nidos de guacamaya
  function paquime() {
    const g = tile(Array(6).fill('grass'), 2914, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2914);
    const AD = ['#c8946a', '#b8845a', '#d8a47a'];
    for (let i = 0; i < 12; i++) { const x = -.45 + (i % 4) * .3 + (r() - .5) * .05, z = -.35 + Math.floor(i / 4) * .3; if (!inHex(x, z, .8)) continue; const h = .08 + r() * .1, w = .22, d = .2; for (const [dx, dz, ww, dd] of [[0, -d / 2, w, .03], [0, d / 2, w, .03], [-w / 2, 0, .03, d], [w / 2, 0, .03, d]]) b.shape('box', V(x + dx, T, z + dz), V(ww, h, dd), C(AD[i % 3])); b.shape('box', V(x, T + .02, z + d / 2 + .016), V(.025, .05, .004), C('#3a2a1e')); b.shape('box', V(x, T + .06, z + d / 2 + .016), V(.045, .015, .004), C('#3a2a1e')); }
    for (let k = 0; k < 3; k++) { b.shape('box', V(.5, T, -.1 + k * .1), V(.05, .05, .05), C('#a8744a')); b.shape('box', V(.5, T + .05, -.1 + k * .1), V(.04, .02, .04), C('#e8433a')); }
    sembrar(b, r, 6, 'maguey', (x, z) => !inHex(x, z, .78));
    tourists(b, r, 4, () => [(r() - .5) * .3, .55]);
    g.add(mesh(b)); return g;
  }

  // Cuarenta Casas: las casas de adobe colgadas en la cueva del acantilado, sobre la barranca
  function cuarentaCasas() {
    const g = tile(Array(6).fill('grass'), 2915, SIERRA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2915);
    b.shape('box', V(0, T, -.4), V(1.2, .6, .3), C(CANON[0]));
    b.shape('box', V(0, T + .22, -.27), V(.7, .18, .06), C('#4a3a2a'));
    for (let i = 0; i < 5; i++) { const x = -.25 + i * .12; b.shape('box', V(x, T + .22, -.26), V(.1, .1, .08), C('#c8946a')); b.shape('box', V(x, T + .24, -.219), V(.025, .045, .004), C('#3a2a1e')); b.shape('box', V(x, T + .265, -.219), V(.04, .012, .004), C('#3a2a1e')); }
    b.shape('box', V(0, T + .6, -.4), V(1.2, .02, .3), C('#6f8a50'));
    for (let i = 0; i < 8; i++) fir(b, -.5 + i * .14, T + .61, -.45, .6, r);
    for (let i = 0; i < 8; i++) b.shape('box', V(.35 - i * .03, T + i * .028, .1 - i * .045), V(.05, .02, .04), C('#a8946a'));
    sembrar(b, r, 8, 'pino', (x, z) => z > .2);
    g.add(mesh(b)); return g;
  }

  // Catedral de Chihuahua: la catedral barroca de cantera con sus dos torres altas, frente a la Plaza de Armas
  function catedral() {
    const g = tile(Array(6).fill('grass'), 2916, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2916);
    templo(b, 0, -.25, 1.7, 0, { col: '#c8b8a0', trim: '#b8a488', domeCol: '#b8a488', roof: '#a89880', tall: 1.1 });
    for (let j = 0; j < 5; j++) for (let k = 0; k < 4; k++) b.shape(j % 2 ? 'oct1' : 'box', V(-.1 + k * .066, T + .05 + j * .06, -.25 + .054), V(.024, .024, .008), C('#dccca8'));
    b.shape('box', V(0, T - .002, .3), V(.9, .012, .4), C('#ddd2bc'));
    b.shape('cyl12', V(0, T, .3), V(.12, .03, .12), C('#e6dcc6')); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('cyl6', V(Math.cos(a) * .09, T + .03, .3 + Math.sin(a) * .09), V(.006, .1, .006), C('#3a3a3a')); } b.shape('ico1', V(0, T + .14, .3), V(.1, .05, .1), C('#3a5a3a'));
    tourists(b, r, 8, () => [(r() - .5) * .8, .2 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Quinta Gameros: la mansión art nouveau de cantera rosada, mansardas de pizarra, torre esquinera con cupulín, balcones y el jardín enrejado
  function quintaGameros(seed = 2917) {
    const g = tile(Array(6).fill('grass'), seed, GREEN, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const PI = '#ecdcc8', CO = '#d8c0a4', PZ = '#5a6a7a', HI = '#3a4a3a';
    const x0 = .02, z0 = -.25, W = .5, D = .32, H1 = .14, H2 = .12;
    // cuerpo de dos pisos con la franja entre pisos y las cornisas
    b.shape('box', V(x0, T, z0), V(W, .03, D + .02), C('#c8b498'));
    b.shape('box', V(x0, T + .03, z0), V(W, H1, D), C(PI)); b.shape('box', V(x0, T + .03 + H1, z0), V(W + .012, .014, D + .012), C(CO));
    b.shape('box', V(x0, T + .044 + H1, z0), V(W, H2, D), C(PI)); b.shape('box', V(x0, T + .044 + H1 + H2, z0), V(W + .02, .016, D + .02), C(CO));
    // la mansarda: techo inclinado de pizarra con buhardillas redondas
    const yM = T + .06 + H1 + H2;
    b.shape('frustum4', V(x0, yM, z0), V(W, .09, D), C(PZ)); b.shape('box', V(x0, yM + .09, z0), V(W * .6, .006, D * .55), C('#4a5a6a'));
    for (let k = 0; k < 4; k++) { const x = x0 - .18 + k * .12; b.shape('box', V(x, yM + .02, z0 + D / 2 - .03), V(.035, .045, .03), C(PI)); b.shape('cyl12', V(x, yM + .065, z0 + D / 2 - .03), V(.018, .03, .018), C(PI), { rot: E(Math.PI / 2, 0, 0) }); b.shape('box', V(x, yM + .03, z0 + D / 2 - .014), V(.02, .03, .004), C(HI)); }
    // ventanas altas con su marco en los dos pisos, del frente y del lado
    for (let k = 0; k < 5; k++) for (const [y, h] of [[T + .06, .08], [T + .07 + H1, .07]]) {
      const x = x0 - .2 + k * .1; b.shape('box', V(x, y - .006, z0 + D / 2 + .001), V(.05, h + .012, .004), C(CO)); b.shape('box', V(x, y, z0 + D / 2 + .003), V(.034, h, .004), C(HI));
    }
    for (let k = 0; k < 3; k++) for (const y of [T + .06, T + .07 + H1]) b.shape('box', V(x0 + W / 2 + .003, y, z0 - .1 + k * .1), V(.004, .07, .034), C(HI));
    // torre esquinera redonda con su cupulín de pizarra y la linternilla
    const tx = x0 + W / 2 - .02, tz = z0 + D / 2 - .02;
    b.shape('cyl12', V(tx, T, tz), V(.075, .38, .075), C(PI)); for (const y of [T + .17, T + .3]) b.shape('cyl12', V(tx, y, tz), V(.08, .012, .08), C(CO));
    b.shape('cone8', V(tx, T + .38, tz), V(.085, .14, .085), C(PZ)); b.shape('cyl6', V(tx, T + .52, tz), V(.006, .05, .006), C('#3a3a3a'));
    for (let k = 0; k < 3; k++) { const a = -.6 + k * .9; b.shape('box', V(tx + Math.sin(a) * .074, T + .22, tz + Math.cos(a) * .074), V(.03, .06, .004), C(HI), { rot: E(0, a, 0) }); }
    // el balcón curvo al centro, sobre la entrada con su escalinata
    b.shape('cyl12', V(x0 - .05, T + .03 + H1, z0 + D / 2), V(.09, .012, .05), C(CO)); b.shape('cyl12', V(x0 - .05, T + .042 + H1, z0 + D / 2), V(.088, .03, .048), C('#3a4a3a'), { rot: E(0, 0, 0) });
    b.shape('box', V(x0 - .05, T + .03, z0 + D / 2 + .003), V(.06, .1, .004), C('#5a3a2a'));
    for (let i = 0; i < 4; i++) b.shape('box', V(x0 - .05, T + i * .008, z0 + D / 2 + .02 + i * .018), V(.16 - i * .015, .008 + (3 - i) * .0, .018), C('#d8ccb2'));
    // la reja negra de hierro con sus postes de cantera, el jardín y la fuente
    const fz = .55;
    for (let x = -.55; x <= .58; x += .012) { if (Math.abs(x - .0) < .05) continue; b.shape('box', V(x, T, fz), V(.003, .05, .003), C('#2a2a2a')); }
    for (let x = -.55; x <= .6; x += .23) b.shape('box', V(x, T, fz), V(.025, .07, .025), C(CO));
    b.shape('box', V(.02, T + .045, fz), V(1.14, .005, .005), C('#2a2a2a'));
    b.shape('box', V(.0, T - .002, .3), V(.09, .012, .5), C('#e6dcc6'));
    for (const s of [-1, 1]) { b.shape('box', V(s * .3, T - .002, .3), V(.32, .014, .32), C('#6f9a4a')); for (let k = 0; k < 6; k++) b.shape('oct1', V(s * (.17 + (k % 3) * .12), T + .012, .17 + Math.floor(k / 3) * .26), V(.035, .028, .035), C(['#4f7f3a', '#e8a0b8', '#f2c230'][k % 3])); }
    b.shape('cyl12', V(-.3, T, .3), V(.07, .03, .07), C('#d8ccb2')); b.shape('cyl12', V(-.3, T + .004, .3), V(.058, .03, .058), C('#6ab8d0')); b.shape('cyl6', V(-.3, T + .03, .3), V(.012, .06, .012), C('#d8ccb2')); b.shape('oct1', V(-.3, T + .1, .3), V(.02, .025, .02), C('#e8f4f8'), { sway: .5 });
    sembrar(b, r, 6, 'arbol', (x, z) => (z < -.45 && Math.abs(x) > .35) || (Math.abs(x) > .5 && z < .45));
    tourists(b, r, 6, () => [(r() - .5) * .12, .1 + r() * .35]);
    g.add(mesh(b)); return g;
  }

  // Médanos de Samalayuca: las dunas de arena fina con sus crestas, las ondas del viento, los que bajan en tabla y la gobernadora
  function samalayuca(seed = 2918) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#f0d8a8', side: '#d0b888' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const AR = ['#f2d8a4', '#ead0a0', '#f6e0b4', '#e4c490'];
    // cada duna: una loma larga y baja, suave del lado del viento y con su cara empinada en sombra
    const DU = [[-.35, -.4, .5, .16, .4], [.3, -.3, .55, .2, .3], [-.25, .15, .6, .14, .5], [.4, .3, .4, .12, .2], [-.05, -.05, .35, .1, .2]];
    for (const [x, z, L, h, a] of DU) {
      // la cresta: pirámides bajas encimadas a lo largo de una curva de media luna, más altas al centro
      const n = 9;
      for (let k = 0; k < n; k++) {
        const f = k / (n - 1) - .5, hh = h * (1 - f * f * 2.6), bend = f * f * .5 * L;
        const px = x + Math.cos(a) * f * L + Math.sin(a) * bend, pz = z - Math.sin(a) * f * L + Math.cos(a) * bend;
        if (!inHex(px, pz, .86)) continue;
        b.shape('cone4', V(px, T - .01, pz), V(L * .42, (hh + .01) * 1.05, L * .5), C(AR[(k + Math.round(x * 10)) % 4]), { rot: E(0, a + Math.PI / 4, 0) });
      }
    }
    // los que bajan en tabla por la cara de una duna, y los que suben a pie
    for (let i = 0; i < 3; i++) { const x = -.05 + i * .12, z = .45 + i * .04, y = T; b.shape('box', V(x, y, z), V(.025, .006, .09), C(['#e8433a', '#2fa3d9', '#f2c230'][i]), { rot: E(-.35, .5, 0) }); person(b, x, y + .004, z, PEOPLE[i]); }
    for (let i = 0; i < 3; i++) person(b, .1 + i * .05, T, .05 + i * .04, PEOPLE[i + 3]);
    // un arenero y sus huellas
    b.shape('box', V(.45, T + .04, .0), V(.07, .03, .05), C('#f07a1a'), { rot: E(0, .4, 0) }); for (const s of [-1, 1]) for (const f of [-1, 1]) b.shape('cyl6', V(.45 + s * .025, T + .03, f * .025), V(.015, .02, .015), C('#2a2a2a'), { rot: E(0, 0, Math.PI / 2) });
    for (let k = 1; k < 7; k++) b.shape('box', V(.45 - k * .06, T + .002, -k * .03 + Math.sin(k) * .02), V(.05, .002, .04), C('#d8b07a'), { rot: E(0, .4, 0) });
    // la gobernadora y los matorrales en las hondonadas
    for (let i = 0; i < 14; i++) { const x = (r() - .5) * 1.6, z = (r() - .5) * 1.4; if (!inHex(x, z, .86) || DU.some(([dx, dz, L]) => Math.hypot(x - dx, z - dz) < L * .45)) continue; b.shape('oct1', V(x, T + .015, z), V(.035, .03, .035), C(['#7a8a4a', '#8a9a5a', '#6a7a3a'][i % 3]), { sway: .2 }); }
    g.add(mesh(b)); return g;
  }

  // Valle de los Monjes (Creel): las torres de roca altas como monjes encapuchados entre los pinos
  function valleMonjes() {
    const g = tile(Array(6).fill('grass'), 2919, SIERRA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2919);
    for (let i = 0; i < 14; i++) { const a = r() * Math.PI * 2, d = r() * .5, x = Math.cos(a) * d, z = Math.sin(a) * d * .8 - .1; if (!inHex(x, z, .8)) continue; const h = .25 + r() * .3; b.shape('cyl12', V(x, T, z), V(.05, h, .05), C(['#c8a888', '#b8987a', '#d8b898'][i % 3])); b.shape('ico1', V(x, T + h, z), V(.055, .05, .055), C('#b8987a')); }
    sembrar(b, r, 10, 'pino', (x, z) => z > .35 || Math.abs(x) > .6);
    tourists(b, r, 3, () => [(r() - .5) * .3, .5]);
    g.add(mesh(b)); return g;
  }

  // Lago de Arareko: el lago entre los pinos y las rocas redondas, con las lanchas y las casitas rarámuri
  function arareko() {
    const g = tile(['water', 'water', 'water', 'grass', 'grass', 'grass'], 2920, SIERRA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2920);
    for (const [x, z, s] of [[-.4, -.35, .12], [.1, -.5, .1], [.45, -.3, .14]]) b.shape('ico2', V(x, T + s * .4, z), V(s, s * .8, s * .9), C('#b8a888'));
    for (let i = 0; i < 2; i++) { b.shape('box', V(-.15 + i * .25, T, -.3), V(.1, .07, .08), C('#9a7a5a')); b.shape('box', V(-.15 + i * .25, T + .07, -.3), V(.11, .01, .09), C('#8a8a7a')); }
    sembrar(b, r, 10, 'pino', (x, z) => z < -.4);
    for (const [x, z, c] of [[.1, .3, '#e8433a'], [-.2, .4, '#2f6fb5']]) lancha(b, x, WY + .006, z, .4, c);
    g.add(mesh(b)); return g;
  }

  // Misión de Cusárare: la misión jesuita de adobe con su techo de dos aguas, en el valle entre pinos
  function cusarare() {
    const g = tile(Array(6).fill('grass'), 2921, SIERRA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2921);
    b.shape('box', V(0, T, -.2), V(.24, .18, .5), C('#f2ece0')); b.gable(0, T + .18, -.2, .26, .52, .08, C('#6a6a62'), Math.PI / 2);
    b.shape('box', V(0, T, .05), V(.26, .24, .03), C('#f2ece0')); b.shape('box', V(0, T, .068), V(.06, .1, .006), C('#5a4a3a'));
    for (let k = 0; k < 4; k++) b.shape('box', V(0, T + .12 + k * .02, .07), V(.18 - k * .03, .01, .004), C(['#e8433a', '#3a5a9a', '#f2c230', '#3a9a6a'][k]));
    b.shape('box', V(0, T + .24, .05), V(.08, .06, .03), C('#f2ece0'));
    for (const [x0, z0, x1, z1] of [[-.35, .35, .35, .35], [-.35, -.5, -.35, .35], [.35, -.5, .35, .35]]) { const L = Math.hypot(x1 - x0, z1 - z0); b.shape('box', V((x0 + x1) / 2, T, (z0 + z1) / 2), V(.03, .06, L), C('#c8a47a'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); }
    sembrar(b, r, 12, 'pino', (x, z) => !inHex(x, z + .05, .55));
    tourists(b, r, 4, () => [(r() - .5) * .4, .2]);
    g.add(mesh(b)); return g;
  }

  // Batopilas: el pueblo minero en el fondo de la barranca, con su iglesia, los mangos y el río
  function batopilas() {
    const g = tile(['grass', 'water', 'grass', 'grass', 'water', 'grass'], 2922, { grass: { top: '#8aaa5a', side: '#6e8a44' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2922);
    canon(b, .55);
    templo(b, -.0, -.4, .55, 0, { col: '#fbf6ec', towers: 1, domeCol: '#c8553d' });
    for (let i = 0; i < 6; i++) house(b, -.1 + (i % 2) * .22, T, -.15 + Math.floor(i / 2) * .2, .1, .08, .07, ['#fbf4e6', '#f6d36b', '#7fb8e0'][i % 3], Math.PI / 2, r);
    for (let i = 0; i < 4; i++) { b.shape('trunk', V(-.12 + (i % 2) * .24, T, .4 + Math.floor(i / 2) * .15), V(.016, .06, .016), C('#5a4430')); b.shape('oct1', V(-.12 + (i % 2) * .24, T + .1, .4 + Math.floor(i / 2) * .15), V(.07, .06, .07), C('#3a7a36')); }
    g.add(mesh(b)); return g;
  }

  // Acueducto de Chihuahua: los arcos de cantera del viejo acueducto colonial por la avenida
  function acueducto() {
    const g = tile(Array(6).fill('grass'), 2923, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2923);
    arcos(b, -.9, .9, 0, 10, .34, '#c8b090', { depth: .07, rot: -.25 });
    b.shape('box', V(0, T + .34, 0), V(1.8, .02, .08), C('#b8a080'), { rot: E(0, -.25, 0) });
    b.shape('box', V(0, T - .004, .3), V(1.5, .02, .16), C('#8f8a80'), { rot: E(0, -.25, 0) });
    sembrar(b, r, 8, 'arbol', (x, z) => Math.abs(z - Math.tan(.25) * x * -1) > .12 && Math.abs(z - .3) > .12);
    g.add(mesh(b)); return g;
  }

  // el teleférico de las Barrancas: la cabina cruzando sobre el cañón y la tirolesa del parque de aventura
  function telefericoBarrancas() {
    const g = tile(['grass', 'water', 'grass', 'grass', 'water', 'grass'], 2924, SIERRA, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2924);
    canon(b, .5);
    const A = V(-.6, T + .58, -.3), B = V(.6, T + .55, .3);
    for (const P of [A, B]) { b.shape('box', V(P.x, T + .5, P.z), V(.14, .1, .12), C('#e6e0d2')); }
    bar(b, A, B, .004, '#3a3a3a');
    bar(b, V(-.6, T + .55, .3), V(.6, T + .5, -.2), .003, '#f2c230');
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (.5 + r() * .25), z = (r() - .5) * 1.1; if (inHex(x, z, .86) && Math.abs(z - s * .3) > .15) fir(b, x, T + .5, z, .7, r); }
    g.add(mesh(b));
    const cb = new Builder(); cb.shape('box', V(0, -.07, 0), V(.07, .05, .05), C('#c8352e')); cb.shape('box', V(0, -.055, 0), V(.072, .018, .052), C('#cfe6ee')); cb.shape('box', V(0, -.03, 0), V(.003, .04, .003), C('#3a3a3a'));
    const cab = mesh(cb); g.add(cab);
    g.userData.update = t => { const k = (Math.sin(t * .2) + 1) / 2; cab.position.lerpVectors(A, B, k); };
    return g;
  }

  // Grutas Nombre de Dios: la cueva con sus salas de estalactitas, la escalera y los visitantes con casco
  function grutas() {
    const g = tile(Array(6).fill('grass'), 2925, DESIERTO, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(2925);
    for (let i = 0; i < 10; i++) { const a = Math.PI * (.05 + i / 9 * .9), x = Math.cos(a) * .55, z = -Math.sin(a) * .45 + .05; b.shape('ico1', V(x, T - .02, z), V(.18, .45, .15), C(CANON[i % 4]), { jitter: .1, rand: r }); }
    b.shape('box', V(0, T - .002, -.15), V(.8, .012, .5), C('#4a3830'));
    for (let i = 0; i < 9; i++) b.shape('cone6', V((r() - .5) * .6, T, -.35 + r() * .35), V(.025, .08 + r() * .12, .025), C('#e8d0b0'));
    for (let i = 0; i < 8; i++) { const x = (r() - .5) * .6, z = -.35 + r() * .35; b.shape('cone6', V(x, T + .45, z), V(.02, .1, .02), C('#e8d0b0'), { rot: E(Math.PI, 0, 0) }); }
    for (let i = 0; i < 4; i++) { const x = -.2 + i * .12; person(b, x, T, .05, PEOPLE[i]); b.shape('ico1', V(x, T + .06, .05), V(.014, .01, .014), C('#f2c230')); }
    sembrar(b, r, 6, 'sahuaro', (x, z) => z > .3);
    g.add(mesh(b)); return g;
  }

  return {
    canastas, botas, sotol, chilePasado, carreraBola, matachines,
    barrancas, chepe, basaseachi, paquime, cuarentaCasas, catedral, quintaGameros, samalayuca,
    valleMonjes, arareko, cusarare, batopilas, acueducto, telefericoBarrancas, grutas,
  };
});
