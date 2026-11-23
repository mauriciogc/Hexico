// Modelos de la Ciudad de México: edificios, especiales (monumentos y lugares) y el ajolote.
// Código productivo: lo usa el juego y lo muestra el catálogo de dev/. Reciben «ctx» con:
// tile(edges, seed, terreno, opciones) → loseta base, mesh(builder) → malla, T (altura del piso).
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { house as mxHouse, WALLS } from './decor-mx.js';
import { rng as rnd } from './engine.js';
import { cdmxMedianos, metroSign, METRO } from './cdmx-medianos.js';
import { bar } from './bld-kit.js';
import { parkTrees } from './bld-otros.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
const inHex = (x, z, m = .82) => Math.max(Math.abs(x * .866 + z * .5), Math.abs(z), Math.abs(-x * .866 + z * .5)) < m * .866;

export function cdmxModels(ctx) {
  const { tile, mesh, T } = ctx;
  const house = (b, x, z, w, d, h, wall, rot, r, roof = true) => mxHouse(b, x, T, z, w, d, h, wall, rot, r, roof);

  function trajinera() {
    const g = new THREE.Group(), b = new Builder();
    const cols = ['#e84a8a', '#2fa3d9', '#f2c230', '#4caf50', '#f07a3a'];
    b.shape('box', V(0, 0, 0), V(.22, .05, .62), C('#3a7d5a'));
    b.shape('box', V(0, .05, 0), V(.24, .015, .64), C('#f2c230'));
    for (let i = 0; i < 6; i++) b.shape('box', V(.121, .015, -.27 + i * .1), V(.004, .03, .08), C(cols[i % 5]));
    for (let i = 0; i < 6; i++) b.shape('box', V(-.121, .015, -.27 + i * .1), V(.004, .03, .08), C(cols[(i + 2) % 5]));
    b.shape('box', V(0, .065, 0), V(.08, .04, .36), C('#c9a27a'));
    for (const [x, z] of [[-.1, -.22], [.1, -.22], [-.1, .22], [.1, .22]]) b.shape('box', V(x, .06, z), V(.012, .17, .012), C('#ffffff'));
    b.shape('box', V(0, .23, 0), V(.24, .015, .5), C('#e84a8a'));
    // arco del frente con el nombre
    b.shape('box', V(0, .24, .26), V(.26, .09, .015), C('#f2c230'));
    for (let i = 0; i < 5; i++) b.shape('ico0', V(-.09 + i * .045, .285, .27), V(.014, .014, .006), C(cols[i]));
    // remero
    b.shape('cyl6', V(0, .06, -.29), V(.025, .1, .025), C('#2fa3d9'));
    b.shape('ico1', V(0, .19, -.29), V(.025, .025, .025), C('#c68a5a'));
    b.shape('cone8', V(0, .21, -.29), V(.05, .025, .05), C('#e8d39a'));
    b.shape('cyl6', V(.04, -.08, -.32), V(.006, .42, .006), C('#8a6a4a'), { rot: E(.35, 0, -.2) });
    g.add(mesh(b));
    return g;
  }
  // ---------- monumentos de la Ciudad de México ----------
  const PAVE = { grass: { top: '#d6cdb9', side: '#bcb096' } };
  const STONE = '#e6e0d2', GOLD = '#e2ae3a', GLASS = ['#8fb3c9', '#a9c3d3', '#7f9fb5', '#9cbcc9'];
  const { jacaranda, parkTree } = parkTrees(T);
  // franja plana (pasarela, camino) de (x0, z0) a (x1, z1)
  const franja = (b, x0, z0, x1, z1, w, col, { h = .012, y = T - .002 } = {}) => { const L = Math.hypot(x1 - x0, z1 - z0); b.shape('box', V((x0 + x1) / 2, y, (z0 + z1) / 2), V(L + w * .5, h, w), C(col), { rot: E(0, -Math.atan2(z1 - z0, x1 - x0), 0) }); };
  function tower(b, x, z, w, h, col) {
    b.shape('box', V(x, T, z), V(w, h, w), C(col));
    for (let y = .04; y < h - .02; y += .035) b.shape('box', V(x, T + y, z), V(w * 1.01, .008, w * 1.01), C(col).multiplyScalar(1.12));
  }
  function angel() {
    const g = tile(Array(6).fill('grass'), 81, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(81);
    b.shape('box', V(0, T - .005, 0), V(1.7, .012, .3), C('#8f8a80'));
    for (let x = -.8; x < .8; x += .12) if (Math.abs(x) > .4) b.shape('box', V(x, T + .008, 0), V(.05, .003, .01), C('#f2efe6'));
    b.shape('cyl12', V(0, T, 0), V(.36, .012, .36), C('#cfc6b4'));
    b.shape('cyl12', V(0, T, 0), V(.27, .02, .27), C('#8fbf6a'));
    b.shape('box', V(0, T + .02, 0), V(.22, .07, .22), C(STONE));
    for (const [x, z] of [[.11, .11], [-.11, .11], [.11, -.11], [-.11, -.11]]) b.shape('ico1', V(x, T + .11, z), V(.025, .04, .025), C('#7a6a4a'));
    b.shape('cyl12', V(0, T + .09, 0), V(.08, .05, .08), C(STONE));
    b.shape('cyl12', V(0, T + .14, 0), V(.032, .78, .032), C('#efe9dc'));
    for (const y of [.3, .55, .8]) b.shape('cyl12', V(0, T + y, 0), V(.042, .015, .042), C(GOLD));
    b.shape('cyl12', V(0, T + .92, 0), V(.05, .025, .05), C(GOLD));
    // la Victoria alada
    const ay = T + .945;
    b.shape('cone8', V(0, ay, 0), V(.022, .08, .022), C(GOLD));
    b.shape('ico1', V(0, ay + .09, 0), V(.012, .012, .012), C(GOLD));
    for (const s of [-1, 1]) b.shape('box', V(-.012, ay + .07, s * .03), V(.008, .07, .045), C(GOLD), { rot: E(s * .5, 0, -.3) });
    b.shape('cyl6', V(.012, ay + .07, 0), V(.005, .06, .005), C(GOLD), { rot: E(0, 0, -.3) });
    b.shape('cyl12', V(.03, ay + .13, 0), V(.014, .004, .014), C(GOLD), { rot: E(Math.PI / 2, 0, 0) });
    // Reforma: rascacielos y jacarandas
    // torres de Reforma con su forma (sin copiar ninguna al detalle): de cristal con frente curvo,
    // de concreto con ranura oscura, de cristal con diagonales blancas, y delgadas
    const KINDS = ['curva', 'concreto', 'diagonal', 'delgada', 'curva', 'concreto'];
    let ti = 0;
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const x = -.62 + i * .55 + (s > 0 ? .12 : 0), z = s * (.42 + r() * .08);
      if (!inHex(x, z, .9)) continue;
      const kind = KINDS[ti++], f = -s; // el frente mira a la avenida
      if (kind === 'curva') {
        const h = .78, w = .15;
        b.shape('box', V(x, T, z), V(w, h, w * .8), C('#6f9fc8'));
        b.shape('cyl12', V(x, T, z + f * w * .4), V(w * .5, h * .97, w * .22), C('#7fb0d6'));
        for (let y = .05; y < h; y += .05) b.shape('box', V(x, T + y, z), V(w * 1.01, .006, w * .81), C('#a9cce6'));
      } else if (kind === 'concreto') {
        const h = .86, w = .14;
        b.shape('box', V(x, T, z), V(w, h, w), C('#cfc8bc'));
        b.shape('box', V(x, T + .04, z), V(w * .28, h - .06, w + .006), C('#56636f'));
        b.shape('box', V(x, T + .04, z), V(w + .006, h - .06, w * .28), C('#56636f'));
        for (let y = .12; y < h; y += .16) b.shape('box', V(x, T + y, z), V(w + .008, .02, w + .008), C('#6a7680'));
      } else if (kind === 'diagonal') {
        const h = .62, w = .17, zf = z + f * (w / 2 + .004);
        b.shape('box', V(x, T, z), V(w, h, w), C('#8fb3c9'));
        for (let k = 0; k < 3; k++) { const y0 = T + k * h / 3, y1 = y0 + h / 3; bar(b, V(x - w / 2, y0, zf), V(x + w / 2, y1, zf), .012, '#f3f0ea'); bar(b, V(x + w / 2, y0, zf), V(x - w / 2, y1, zf), .012, '#f3f0ea'); }
        b.shape('box', V(x, T + h, z), V(w * 1.02, .02, w * 1.02), C('#f3f0ea'));
      } else {
        const h = .55, w = .1;
        b.shape('box', V(x, T, z), V(w, h, w * 1.4), C('#e8e2d6'));
        for (let y = .05; y < h; y += .04) b.shape('box', V(x, T + y, z), V(w * .7, .016, w * 1.4 + .006), C('#7f9fb5'));
        b.shape('cone4', V(x, T + h, z), V(w * .7, .08, w), C('#c9c2b4'));
      }
    }
    for (const s of [-1, 1]) for (let x = -.7; x <= .7; x += .2) if (Math.abs(x) > .42 && inHex(x, s * .2)) jacaranda(b, x, s * .2, .8 + r() * .3, r);
    g.add(mesh(b));
    return g;
  }
  function bellasArtes() {
    const g = tile(Array(6).fill('grass'), 82, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(82);
    const M = '#f1ece0', M2 = '#e2dac8', z0 = -.16, zf = z0 + .17;
    // cuerpo de mármol: centro alto y dos alas
    b.shape('box', V(0, T, z0), V(.36, .24, .34), C(M));
    b.shape('box', V(0, T + .24, z0), V(.38, .02, .36), C(M2));
    for (const s of [-1, 1]) { b.shape('box', V(s * .26, T, z0 + .02), V(.18, .18, .3), C(M)); b.shape('box', V(s * .26, T + .18, z0 + .02), V(.2, .02, .32), C(M2)); }
    // fachada: tres arcos con columnas pareadas y esculturas arriba
    for (const i of [-1, 0, 1]) {
      b.shape('box', V(i * .1, T + .02, zf + .002), V(.064, .1, .004), C('#6a5a48'));
      b.shape('cyl12', V(i * .1, T + .12, zf - .001), V(.032, .006, .032), C('#6a5a48'), { rot: E(Math.PI / 2, 0, 0) });
    }
    for (const x of [-.15, -.135, -.05, .05, .135, .15]) b.shape('cyl12', V(x, T + .02, zf + .012), V(.009, .19, .009), C('#ffffff'));
    b.shape('box', V(0, T, zf + .03), V(.4, .02, .06), C(M2));
    for (const x of [-.15, 0, .15]) b.shape('ico0', V(x, T + .27, zf - .01), V(.022, .03, .018), C('#ffffff'));
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.shape('box', V(s * .26 + (i - 1) * .055, T + .07, z0 + .172), V(.03, .06, .004), C('#6a5a48'));
    // cúpula central: tambor, gajos naranjas con nervios dorados, linternilla y águila
    b.shape('cyl12', V(0, T + .26, z0), V(.12, .06, .12), C(M));
    b.shape('ico2', V(0, T + .32, z0), V(.125, .15, .125), C('#e8902e'));
    b.shape('cyl12', V(0, T + .355, z0), V(.118, .014, .118), C('#f2c94c'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; bar(b, V(Math.cos(a) * .124, T + .32, z0 + Math.sin(a) * .124), V(Math.cos(a) * .03, T + .462, z0 + Math.sin(a) * .03), .008, '#f6e3a0'); }
    b.shape('cyl12', V(0, T + .45, z0), V(.032, .05, .032), C(M));
    b.shape('cone8', V(0, T + .5, z0), V(.036, .03, .036), C(GOLD));
    b.shape('oct1', V(0, T + .545, z0), V(.012, .014, .012), C(GOLD));
    for (const s of [-1, 1]) b.shape('box', V(s * .02, T + .55, z0), V(.03, .006, .012), C(GOLD), { rot: E(0, 0, s * .4) });
    // cupulitas de las esquinas
    for (const s of [-1, 1]) { b.shape('cyl12', V(s * .15, T + .24, zf - .03), V(.036, .03, .036), C(M)); b.shape('ico1', V(s * .15, T + .27, zf - .03), V(.038, .045, .038), C('#e8b040')); }
    // atrás: la torre del escenario con techo de cristal
    b.shape('box', V(0, T, z0 - .23), V(.3, .34, .12), C(M2));
    b.shape('cone4', V(0, T + .34, z0 - .23), V(.2, .07, .09), C('#9fc0cf'));
    // explanada con los pegasos en sus pedestales
    b.shape('box', V(0, T - .003, .24), V(.9, .012, .34), C('#ece6d8'));
    for (const [x, z] of [[-.3, .12], [.3, .12], [-.3, .34], [.3, .34]]) {
      b.shape('box', V(x, T, z), V(.05, .08, .05), C(M2));
      b.shape('box', V(x, T + .1, z), V(.05, .024, .02), C('#f8f6f0'), { rot: E(0, 0, .3) });
      b.shape('box', V(x + .024, T + .115, z), V(.014, .04, .014), C('#f8f6f0'), { rot: E(0, 0, -.4) });
      for (const s of [-1, 1]) b.shape('box', V(x - .005, T + .115, z + s * .02), V(.04, .004, .03), C('#f8f6f0'), { rot: E(s * .7, 0, .2) });
    }
    // la Alameda a los lados
    for (let i = 0; i < 12; i++) { const x = (r() - .5) * 1.6, z = (r() - .5) * 1.4; if (inHex(x, z, .9) && Math.abs(x) > .48) parkTree(b, x, z, .8 + r() * .4, r); }
    g.add(mesh(b));
    return g;
  }
  // Castillo de Chapultepec: el cerro de roca con su bosque, el palacio largo de dos pisos con balaustradas y ventanales, el Caballero Alto con su torre y la bandera, el jardín de la terraza y la rampa que sube
  function castillo() {
    const g = tile(Array(6).fill('forest'), 83, { forest: { top: '#86b46a', side: '#6f9a55' } }, { hasBuilding: true });
    const b = new Builder(), r = rnd(83);
    // el cerro: tierra y roca con sus peñas
    b.shape('ico2', V(0, T - .06, 0), V(.5, .34, .44), C('#7fae5a'), { jitter: .05, rand: r });
    for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28 + .3; b.shape('ico1', V(Math.cos(a) * .4, T + .06, Math.sin(a) * .34), V(.08, .08, .06), C(['#a8a08a', '#9a9280', '#b8b09a'][k % 3]), { jitter: .2, rand: r, rot: E(0, -a, 0) }); }
    const y = T + .27, cream = '#efe2c4', cream2 = '#d9ccae', vid = '#6d8fa6';
    // la explanada de arriba
    b.shape('box', V(0, y - .03, 0), V(.68, .05, .42), C(cream2));
    // el palacio: dos cuerpos largos de dos pisos, con balaustrada arriba, cornisas y ventanales
    for (const [x, z, w, d] of [[-.12, -.08, .42, .16], [.18, .06, .2, .26]]) {
      b.shape('box', V(x, y, z), V(w, .14, d), C(cream)); b.shape('box', V(x, y + .07, z), V(w + .006, .008, d + .006), C(cream2)); b.shape('box', V(x, y + .14, z), V(w + .01, .012, d + .01), C(cream2));
      for (let k = 0; k < Math.floor(w / .045); k++) b.shape('box', V(x + .006, y + .152, z - d / 2 + .02 + k * (d - .04) / Math.max(1, Math.floor(w / .045) - 1)), V(w, .015, .004), C('#e8dcc0'));
    }
    for (let i = 0; i < 9; i++) for (const yy of [y + .02, y + .09]) { const x = -.31 + i * .045; b.shape('box', V(x, yy, .001), V(.022, .042, .004), C(vid)); }
    for (let i = 0; i < 5; i++) for (const yy of [y + .02, y + .09]) b.shape('box', V(.281, yy, -.04 + i * .045), V(.004, .042, .022), C(vid));
    // el corredor de vitrales con los arcos al frente
    for (let i = 0; i < 7; i++) b.shape('box', V(-.28 + i * .055, y, .012), V(.008, .065, .008), C(cream));
    // el Caballero Alto: el cuerpo cuadrado con su torrecita y la bandera
    b.shape('box', V(-.25, y + .14, -.12), V(.12, .1, .1), C(cream)); b.shape('box', V(-.25, y + .24, -.12), V(.13, .012, .11), C(cream2));
    b.shape('box', V(-.25, y + .25, -.12), V(.05, .07, .05), C(cream)); b.shape('cyl6', V(-.25, y + .32, -.12), V(.004, .12, .004), C('#5a4632'));
    for (let k = 0; k < 3; k++) b.shape('box', V(-.23 + k * .025, y + .42, -.12), V(.025, .035, .003), C(['#3c8a4f', '#fbf6ec', '#c8303a'][k]), { sway: .8 });
    // el jardín de la terraza con sus setos y la fuente
    b.shape('box', V(.08, y - .004, -.13), V(.22, .012, .12), C('#6faa4a')); for (const s of [-1, 1]) b.shape('box', V(.08 + s * .08, y + .006, -.13), V(.02, .02, .1), C('#4f8a3a')); b.shape('cyl12', V(.08, y + .004, -.13), V(.025, .015, .025), C('#7fc8d8'));
    // la rampa que sube por la ladera
    for (let k = 0; k < 7; k++) { const t = k / 6, a = 2.2 + t * 1.6, rr = .46 - t * .14, xx = Math.cos(a) * rr, zz = Math.sin(a) * rr * .9; b.shape('box', V(xx, T + .02 + t * .22, zz), V(.07, .014, .05), C('#c8bca6'), { rot: E(0, -a, 0) }); }
    // el bosque alrededor
    for (let i = 0; i < 26; i++) {
      const a = r() * 6.28, d = .56 + r() * .32, x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (!inHex(x, z, .92)) continue;
      parkTree(b, x, z, .55 + r() * .3, r);
    }
    g.add(mesh(b));
    return g;
  }
  function antropologia() {
    const g = tile(Array(6).fill('grass'), 84, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(84);
    const W = '#e8e2d6', D = '#8a8478', H = .14;
    // museo en U alrededor del patio, con celosía oscura arriba
    for (const [x, z, w, d] of [[0, -.52, .86, .14], [-.43, -.1, .14, .7], [.43, -.1, .14, .7]]) {
      b.shape('box', V(x, T, z), V(w, H, d), C(W));
      b.shape('box', V(x, T + H * .55, z), V(w + .006, H * .35, d + .006), C(D));
      for (let i = 0; i < Math.max(w, d) / .05; i++) { const t = -Math.max(w, d) / 2 + .025 + i * .05; b.shape('box', V(x + (w > d ? t : 0), T + H * .55, z + (w > d ? 0 : t)), V(w > d ? .012 : w + .01, H * .35, w > d ? d + .01 : .012), C(W)); }
      b.shape('box', V(x, T + H, z), V(w + .02, .015, d + .02), C(W));
    }
    // estanque al fondo del patio con juncos
    b.shape('box', V(0, T - .002, -.33), V(.6, .012, .22), C('#7fc8d8'));
    for (let i = 0; i < 10; i++) b.shape('cyl6', V(-.26 + i * .055, T, -.4 + (i % 2) * .02), V(.004, .05 + (i % 3) * .015, .004), C('#5f8f4a'));
    // el paraguas: una columna sola que carga el techo, con la cortina de agua alrededor
    const pz = .08, top = T + .26;
    b.shape('cyl12', V(0, T, pz), V(.08, .012, .08), C('#7fc8d8'));
    b.shape('cyl12', V(0, T, pz), V(.03, .26, .03), C('#a89a84'));
    for (let k = 0; k < 4; k++) b.shape('box', V(0, T + .05 + k * .05, pz), V(.064, .018, .064), C('#8a7a64'), { rot: E(0, k * .4, 0) });
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; b.shape('box', V(Math.cos(a) * .045, T, pz + Math.sin(a) * .045), V(.012, .25, .004), C('#cfeef6'), { rot: E(0, -a + Math.PI / 2, 0) }); }
    b.shape('box', V(0, top, pz), V(.56, .03, .42), C('#c9c2b4'));
    b.shape('box', V(0, top + .03, pz), V(.5, .008, .36), C('#b8b0a2'));
    // entrada y el monolito de piedra
    b.shape('box', V(0, T - .003, .55), V(.7, .012, .2), C('#ece6d8'));
    b.shape('box', V(.36, T, .55), V(.07, .2, .05), C('#8a8478'));
    for (let i = 0; i < 4; i++) b.shape('box', V(.36, T + .04 + i * .04, .576), V(.05, .006, .004), C('#6a6458'));
    for (let i = 0; i < 4; i++) { const x = -.25 + i * .12; b.shape('cyl6', V(x, T, .5 + (i % 2) * .05), V(.012, .045, .012), C(['#c8352e', '#3b6e8f', '#f6d36b', '#fbf6ec'][i])); b.shape('oct1', V(x, T + .056, .5 + (i % 2) * .05), V(.011, .011, .011), C('#c68a5a')); }
    for (let i = 0; i < 10; i++) { const x = (r() - .5) * 1.7, z = .3 + r() * .5; if (inHex(x, z, .9) && Math.abs(x) > .52) parkTree(b, x, z, .9, r); }
    g.add(mesh(b));
    return g;
  }
  // Monumento a la Revolución: los cuatro pilares de piedra con sus arcos enormes, el cubo con el friso, la cúpula de cobre verde con sus costillas y la linternilla, las esculturas en las esquinas y la plaza con las fuentes que brotan del piso
  function revolucion() {
    const g = tile(Array(6).fill('grass'), 85, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(85);
    const stone = '#a08f7c', stone2 = '#8f7f6c', copper = '#5f9e8a', copper2 = '#4f8a78';
    // la plaza con lajas y las fuentes del piso (chorritos en cuadrícula)
    for (let x = -.6; x <= .6; x += .15) b.shape('box', V(x, T + .002, 0), V(.006, .002, 1.2), C('#c4bba6'));
    for (let i = 0; i < 12; i++) { const x = -.45 + (i % 6) * .18, z = .45 + Math.floor(i / 6) * .1; if (!inHex(x, z, .86)) continue; b.shape('cyl6', V(x, T, z), V(.008, .05 + (i % 3) * .02, .008), C('#e8f6fa')); b.shape('oct1', V(x, T + .06 + (i % 3) * .02, z), V(.014, .01, .014), C('#f4fbfc')); }
    // los cuatro pilares macizos con su basamento
    const S = .16, Pw = .1, H = .36;
    b.shape('box', V(0, T, 0), V(.46, .02, .46), C('#c8bca6'));
    for (const [x, z] of [[S, S], [-S, S], [S, -S], [-S, -S]]) { b.shape('box', V(x, T + .02, z), V(Pw, H, Pw), C(stone)); b.shape('box', V(x, T + .02, z), V(Pw + .01, .03, Pw + .01), C(stone2)); }
    // los arcos: medio círculo entre cada par de pilares, en los cuatro lados
    for (const [ax, az, rot] of [[0, S, 0], [0, -S, 0], [S, 0, Math.PI / 2], [-S, 0, Math.PI / 2]]) {
      const rr = S - Pw / 2, yc = T + .02 + H - rr - .04;
      for (let k = 0; k < 6; k++) { const a0 = k / 6 * Math.PI, a1 = (k + 1) / 6 * Math.PI, c = Math.cos(rot), s = Math.sin(rot); bar(b, V(ax + Math.cos(a0) * rr * c, yc + Math.sin(a0) * rr, az - Math.cos(a0) * rr * s), V(ax + Math.cos(a1) * rr * c, yc + Math.sin(a1) * rr, az - Math.cos(a1) * rr * s), .03, stone, Pw); }
      b.shape('box', V(ax, yc + rr, az), V(rot ? Pw : S * 2, .05, rot ? S * 2 : Pw), C(stone), { });
    }
    // el cubo de arriba con el friso y las esculturas de las esquinas
    const yb = T + .02 + H;
    b.shape('box', V(0, yb, 0), V(.44, .05, .44), C(stone2)); b.shape('box', V(0, yb + .05, 0), V(.46, .012, .46), C('#c8bca6'));
    for (const [x, z] of [[S, S], [-S, S], [S, -S], [-S, -S]]) { b.shape('box', V(x, yb + .062, z), V(.06, .03, .06), C(stone2)); b.shape('cone6', V(x, yb + .092, z), V(.025, .07, .025), C('#5a4a3a')); b.shape('oct1', V(x, yb + .17, z), V(.018, .02, .018), C('#5a4a3a')); }
    // la cúpula: el tambor, la media esfera de cobre con sus costillas y la linternilla
    b.shape('cyl12', V(0, yb + .062, 0), V(.15, .05, .15), C(stone));
    b.shape('ico2', V(0, yb + .11, 0), V(.155, .16, .155), C(copper));
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; for (let j = 0; j < 3; j++) { const t0 = j / 3 * Math.PI / 2, t1 = (j + 1) / 3 * Math.PI / 2; bar(b, V(Math.cos(a) * Math.cos(t0) * .157, yb + .11 + Math.sin(t0) * .16, Math.sin(a) * Math.cos(t0) * .157), V(Math.cos(a) * Math.cos(t1) * .157, yb + .11 + Math.sin(t1) * .16, Math.sin(a) * Math.cos(t1) * .157), .008, copper2, .008); } }
    b.shape('cyl12', V(0, yb + .26, 0), V(.035, .05, .035), C(copper)); b.shape('cone8', V(0, yb + .31, 0), V(.035, .05, .035), C(copper2));
    // el elevador de cristal al mirador y la gente
    b.shape('box', V(0, T + .02, 0), V(.04, H, .04), C('#9ac0d0'));
    for (let i = 0; i < 12; i++) { const a = r() * 6.28, d = .3 + r() * .25, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!inHex(x, z, .84)) continue; b.shape('cyl6', V(x, T, z), V(.011, .035, .011), C(['#3b6e8f', '#c8352e', '#fbf6ec', '#f6d36b', '#7fb8e0', '#e98a5b'][i % 6])); b.shape('oct1', V(x, T + .045, z), V(.01, .01, .01), C('#c9926a')); }
    g.add(mesh(b));
    return g;
  }
  // el Zócalo: la plancha enorme con la bandera monumental, la Catedral con sus dos torres de campana y la cúpula, el Sagrario rojizo, el Palacio Nacional de tezontle con sus tres portadas y el balcón, los edificios del Gobierno con arcos y los portales
  function zocalo() {
    const g = tile(Array(6).fill('grass'), 86, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(86);
    const cath = '#cbbfa8', cath2 = '#b8ab92', TZ = '#a65a48', TZ2 = '#944a3a', CANT = '#e8dcc4';
    // la plancha: lajas en cuadrícula
    for (let x = -.5; x <= .4; x += .12) b.shape('box', V(x, T + .002, .0), V(.004, .002, .84), C('#c4bba6'));
    for (let z = -.36; z <= .42; z += .12) b.shape('box', V(-.05, T + .002, z), V(.92, .002, .004), C('#c4bba6'));
    // la Catedral al norte: nave, dos torres de tres cuerpos con remate de campana, la portada y la cúpula
    const cz = -.55;
    b.shape('box', V(-.1, T, cz - .04), V(.5, .2, .22), C(cath)); b.shape('box', V(-.1, T + .2, cz - .04), V(.52, .015, .24), C(cath2));
    b.shape('box', V(-.1, T, cz + .075), V(.16, .26, .02), C(cath2)); b.shape('box', V(-.1, T, cz + .087), V(.05, .1, .004), C('#4a3a2e'));
    b.shape('prism3', V(-.1, T + .29, cz + .07), V(.1, .03, .05), C(cath), { rot: E(-Math.PI / 2, 0, 0) });
    for (const s of [-1, 1]) {
      const x = -.1 + s * .2;
      b.shape('box', V(x, T, cz + .05), V(.1, .26, .1), C(cath)); b.shape('box', V(x, T + .26, cz + .05), V(.11, .012, .11), C(cath2));
      b.shape('box', V(x, T + .27, cz + .05), V(.08, .08, .08), C(cath)); for (const f of [-1, 1]) b.shape('box', V(x + f * .02, T + .29, cz + .091), V(.012, .04, .004), C('#3a3028'));
      b.shape('ico2', V(x, T + .35, cz + .05), V(.045, .07, .045), C('#b8a88e')); b.shape('cyl6', V(x, T + .41, cz + .05), V(.004, .04, .004), C('#5a4632'));
    }
    b.shape('cyl12', V(-.1, T + .2, cz - .08), V(.06, .05, .06), C(cath)); b.shape('ico2', V(-.1, T + .25, cz - .08), V(.06, .07, .06), C('#c9b892')); b.shape('cone6', V(-.1, T + .31, cz - .08), V(.015, .04, .015), C(cath));
    // el Sagrario a un lado: la fachada churrigueresca rojiza
    b.shape('box', V(.27, T, cz + .02), V(.18, .16, .16), C('#c8907a')); b.shape('box', V(.27, T, cz + .102), V(.1, .15, .004), C('#e8c8a8'));
    for (let k = 0; k < 4; k++) b.shape('cone4', V(.2 + k * .045, T + .16, cz + .1), V(.012, .04, .012), C('#c8907a'));
    // el Palacio Nacional al oriente: largo, de tezontle, con su cornisa, ventanas con marco y las tres portadas
    const px = .6;
    b.shape('box', V(px, T, .02), V(.16, .16, .78), C(TZ)); b.shape('box', V(px, T + .16, .02), V(.17, .02, .79), C(CANT));
    for (let i = 0; i < 9; i++) for (const y of [T + .03, T + .1]) { const z = -.33 + i * .088; b.shape('box', V(px - .081, y - .004, z), V(.004, .05, .036), C(CANT)); b.shape('box', V(px - .083, y, z), V(.004, .036, .024), C('#3a3a3a')); }
    for (const z of [-.24, .02, .28]) { b.shape('box', V(px - .085, T, z), V(.01, .14, .07), C(CANT)); b.shape('box', V(px - .09, T, z), V(.004, .08, .04), C('#3a2a22')); }
    b.shape('box', V(px - .09, T + .1, .02), V(.03, .006, .1), C('#3a3a3a')); b.shape('box', V(px, T + .18, .02), V(.06, .07, .06), C(CANT)); b.shape('box', V(px - .031, T + .2, .02), V(.004, .03, .02), C('#c8a040'));
    // los edificios del Gobierno al sur, con su arquería
    b.shape('box', V(-.05, T, .58), V(.8, .14, .14), C('#d8b8a0')); b.shape('box', V(-.05, T + .14, .58), V(.81, .015, .15), C(CANT));
    for (let i = 0; i <= 9; i++) b.shape('box', V(-.43 + i * .085, T, .508), V(.016, .07, .012), C(CANT)); b.shape('box', V(-.05, T + .07, .508), V(.78, .02, .012), C(CANT));
    // los portales al poniente
    b.shape('box', V(-.62, T, .05), V(.14, .14, .6), C('#e0c8a8')); b.shape('box', V(-.62, T + .14, .05), V(.15, .015, .61), C(CANT));
    for (let i = 0; i <= 6; i++) b.shape('box', V(-.546, T, -.22 + i * .09), V(.012, .07, .016), C(CANT));
    // el asta y la gente en la plancha
    b.shape('box', V(-.05, T, .02), V(.08, .03, .08), C(CANT)); b.shape('cyl12', V(-.05, T + .03, .02), V(.012, .8, .012), C('#e6e0d2'));
    for (let i = 0; i < 14; i++) { const x = -.45 + r() * .8, z = -.3 + r() * .65; b.shape('cyl6', V(x, T, z), V(.011, .035, .011), C(['#3b6e8f', '#c8352e', '#fbf6ec', '#f6d36b', '#7fb8e0', '#e98a5b'][i % 6])); b.shape('oct1', V(x, T + .045, z), V(.01, .01, .01), C('#c9926a')); }
    g.add(mesh(b));
    const fb = new Builder(); const W = .1, Hf = .17;
    for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) fb.shape('box', V(.015 + W / 2 + k * W, -Hf / 4 - j * Hf / 2, 0), V(W + .002, Hf / 2 + .002, .005), C(['#2f8a4e', '#ffffff', '#c8303a'][k]), { sway: .6 + k * .5 });
    fb.shape('oct1', V(.015 + W * 1.5, -Hf / 2, .004), V(.018, .018, .004), C('#8a5a2a'));
    const flag = mesh(fb); flag.position.set(-.05, T + .82, .02); g.add(flag);
    g.userData.update = t => { flag.rotation.y = Math.sin(t * .4) * .5; };
    return g;
  }
  function torreLatino() {
    const g = tile(Array(6).fill('grass'), 87, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(87);
    const glass = '#7f9fb5', tx = -.12, tz = -.12;
    // la torre
    b.shape('box', V(tx, T, tz), V(.24, .05, .24), C('#9aa8b2'));
    tower(b, tx, tz, .18, .78, glass); tower(b, tx, tz, .14, .9, glass); tower(b, tx, tz, .1, .98, '#8fb0c4');
    b.shape('cyl6', V(tx, T + .98, tz), V(.008, .2, .008), C('#d9d4cc'));
    // calles del Centro: avenida con coches y calle peatonal de cantera
    b.shape('box', V(.2, T - .004, 0), V(.16, .02, 1.7), C('#8f8a80'));
    for (let z = -.75; z < .75; z += .14) b.shape('box', V(.2, T + .017, z), V(.008, .002, .06), C('#f2efe6'));
    b.shape('box', V(0, T - .004, .2), V(1.9, .02, .13), C('#d9c8a8'));
    for (const [z, col] of [[-.4, '#f4a6c0'], [.45, '#f6efe0'], [-.62, '#3b6e8f']]) { b.shape('box', V(.2 + (z > 0 ? .03 : -.03), T + .03, z), V(.06, .03, .11), C(col)); b.shape('box', V(.2 + (z > 0 ? .03 : -.03), T + .06, z), V(.052, .024, .06), C('#cfe6ee')); }
    for (let i = 0; i < 7; i++) { const x = -.6 + i * .17 + (r() - .5) * .05, z = .2 + (r() - .5) * .07; if (Math.abs(x - .2) < .1) continue; b.shape('cyl6', V(x, T, z), V(.012, .045, .012), C(['#c8352e', '#3b6e8f', '#f6d36b', '#fbf6ec', '#7fb8e0'][i % 5])); b.shape('oct1', V(x, T + .056, z), V(.011, .011, .011), C('#c68a5a')); }
    // edificios coloniales de tezontle y cantera (uno de azulejos), de dos o tres pisos
    const COLS = ['#a04a38', '#d9c8a8', '#e8d2a0', '#b85a44', '#e2d6c0'];
    let n = 0;
    for (let gx = -.65; gx <= .66; gx += .2) for (let gz = -.65; gz <= .66; gz += .2) {
      const x = gx + (r() - .5) * .03, z = gz + (r() - .5) * .03;
      if (!inHex(x, z, .88) || Math.abs(x - .2) < .16 || Math.abs(z - .2) < .15 || Math.hypot(x - tx, z - tz) < .24) continue;
      const tiles = n++ === 3, col = tiles ? '#3b6ea8' : COLS[Math.floor(r() * COLS.length)], h = .12 + Math.floor(r() * 2) * .06, w = .16, d = .16;
      b.shape('box', V(x, T, z), V(w, h, d), C(col));
      if (tiles) for (let k = 0; k < 6; k++) b.shape('box', V(x, T + .02 + k * .025, z), V(w + .004, .008, d + .004), C('#f3eee2'));
      for (let f = 0; f < h / .06; f++) { b.shape('box', V(x, T + .03 + f * .06, z), V(w * .7, .022, d + .004), C('#4a3a32')); b.shape('box', V(x, T + .03 + f * .06, z), V(w + .004, .022, d * .7), C('#4a3a32')); }
      b.shape('box', V(x, T + h, z), V(w + .015, .014, d + .015), C('#d9c8a8'));
    }
    g.add(mesh(b));
    return g;
  }

  function ajolote() {
    const g = new THREE.Group();
    const pink = '#f6b3c4', gillC = '#e8506e';
    const part = (fn) => { const b = new Builder(); fn(b); return mesh(b); };
    const body = part(b => {
      b.shape('ico2', V(-.02, 0, 0), V(.11, .055, .065), C(pink));
      b.shape('ico2', V(.11, .02, 0), V(.08, .06, .1), C(pink));
      for (const s of [-1, 1]) {
        b.shape('ico2', V(.165, .045, s * .06), V(.015, .016, .012), C('#1f1a26'));
        b.shape('ico0', V(.172, .052, s * .066), V(.005, .005, .004), C('#ffffff'));
        b.shape('ico1', V(.16, .01, s * .07), V(.014, .008, .01), C('#f48aa6'));
      }
      // sonrisa
      for (let i = 0; i < 7; i++) { const a = (i - 3) * .22; b.shape('ico0', V(.185 - Math.abs(a) * .03, -.005 - Math.cos(a) * .006, Math.sin(a) * .05), V(.006, .004, .006), C('#b84a64')); }
      for (const [x, s] of [[.05, 1], [.05, -1], [-.07, 1], [-.07, -1]]) b.shape('ico1', V(x, -.035, s * .07), V(.022, .012, .03), C(pink));
    });
    g.add(body);
    // las branquias: tres por lado, pegadas a la cabeza (la base queda dentro de la cabeza), en la misma pieza que el cuerpo
    const gb = new Builder(), up = new THREE.Vector3();
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
      const e = E(sd * (1.15 + (i - 1) * .45), 0, .6 - (i - 1) * .55), o = V(.09, .04 + (1 - i) * .018, sd * .07);
      gb.shape('cone6', o, V(.013, .1, .013), C(gillC), { rot: e });
      up.set(0, 1, 0).applyEuler(e);
      for (let k = 0; k < 4; k++) gb.shape('ico0', V(o.x + up.x * (.03 + k * .018), o.y + up.y * (.03 + k * .018), o.z + up.z * (.03 + k * .018)), V(.012, .008, .012), C('#f27a92'));
    }
    const gillsM = mesh(gb); body.add(gillsM);
    const tail = new THREE.Group(); tail.position.set(-.12, 0, 0); g.add(tail);
    tail.add(part(b => { b.shape('ico2', V(-.07, .005, 0), V(.085, .045, .014), C('#f9c6d3')); }));
    g.userData.update = (t) => {
      tail.rotation.y = Math.sin(t * 5) * .45;
      body.rotation.y = Math.sin(t * 5 + 1) * .08;
      gillsM.scale.y = 1 + Math.sin(t * 4) * .06;
    };
    return g;
  }
  // ---------- 13 especiales más ----------
  const stone = '#b9a88e', white = '#f3eee2';
  function basilica() {
    const g = tile(Array(6).fill('grass'), 91, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(91);
    for (let x = -.6; x <= .6; x += .15) b.shape('box', V(x, T + .002, .05), V(.004, .002, 1.1), C('#c4bba6'));
    // la nueva: redonda con techo de carpa verde
    b.shape('cyl12', V(.1, T, -.1), V(.36, .07, .36), C(white));
    b.shape('cone8', V(.1, T + .07, -.1), V(.42, .26, .42), C('#3f8f7a'));
    b.shape('cyl6', V(.1, T + .33, -.1), V(.006, .12, .006), C('#d9b45a'));
    b.shape('box', V(.1, T + .42, -.1), V(.05, .008, .008), C('#d9b45a'));
    // la antigua: con cuatro torres y cúpula amarilla
    const ox = -.42, oz = .32;
    b.shape('box', V(ox, T, oz), V(.26, .16, .22), C('#d9c3a5'));
    for (const [dx, dz] of [[-.13, -.11], [.13, -.11], [-.13, .11], [.13, .11]]) { b.shape('box', V(ox + dx, T, oz + dz), V(.06, .24, .06), C('#d9c3a5')); b.shape('oct1', V(ox + dx, T + .26, oz + dz), V(.03, .035, .03), C('#e8b860')); }
    b.shape('oct1', V(ox, T + .2, oz), V(.08, .08, .08), C('#f2c94c'));
    for (let i = 0; i < 6; i++) { const x = .3 + (r() - .5) * .5, z = .45 + (r() - .5) * .3; if (inHex(x, z, .9)) parkTree(b, x, z, .7, r); }
    g.add(mesh(b)); return g;
  }
  // el Templo Mayor: la zona arqueológica hundida con las etapas del templo encimadas una sobre otra, la escalinata doble con las cabezas de serpiente, los adoratorios de Tláloc y Huitzilopochtli, la piedra de Coyolxauhqui, las pasarelas y el museo
  function temploMayor() {
    const g = tile(Array(6).fill('grass'), 92, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(92);
    const P1 = '#b8a68a', P2 = '#a99779', P3 = '#c8b89a';
    // el hoyo de la excavación: el piso de tierra y los muros de contención alrededor
    b.shape('box', V(-.05, T - .002, -.02), V(.92, .012, .82), C('#bfae8c'));
    for (const [x, z, w, d] of [[-.05, -.43, .94, .03], [-.05, .39, .94, .03], [-.51, -.02, .03, .84], [.41, -.02, .03, .84]]) b.shape('box', V(x, T, z), V(w, .05, d), C('#9a8a70'));
    // las etapas del templo: cuerpos en talud encimados, cada uno un poco corrido, con sus orillas rotas
    for (let i = 0; i < 5; i++) {
      const w = .74 - i * .12, d = .6 - i * .09, y = T + i * .05;
      b.shape('frustum4', V(-.05, y, -.1 - i * .015), V(w, .05, d), C(i % 2 ? P2 : P1));
      for (let k = 0; k < 3; k++) b.shape('box', V(-.05 - w / 2 + .04 + r() * (w - .08), y + .05, -.1 - i * .015 + d / 2 - .02), V(.03, .015 + r() * .02, .03), C('#9a8a6e'));
    }
    // la escalinata doble con sus alfardas, y las cabezas de serpiente al pie
    for (const s of [-1, 1]) {
      for (let i = 0; i < 10; i++) { const h = (i + 1) * .025, z = .19 - i * .025; b.shape('box', V(-.05 + s * .065, T, z), V(.09, h, .026), C(i % 2 ? '#c8b89a' : '#d4c4a4')); b.shape('box', V(-.05 + s * .122, T, z), V(.022, h + .01, .026), C('#9a8a6e')); }
      b.shape('ico1', V(-.05 + s * .125, T + .02, .22), V(.025, .022, .03), C('#a89a80'));
    }
    // los dos adoratorios arriba: el de Tláloc con franjas azules y blancas, el de Huitzilopochtli rojo
    const yt = T + .25;
    for (const s of [-1, 1]) {
      const x = -.05 + s * .08; b.shape('box', V(x, yt, -.16), V(.12, .08, .1), C(s < 0 ? '#f2ece0' : '#c8553d'));
      if (s < 0) for (let k = 0; k < 3; k++) b.shape('box', V(x, yt + .015 + k * .025, -.109), V(.12, .01, .004), C('#4f7fae'));
      else for (let k = 0; k < 4; k++) b.shape('box', V(x - .045 + k * .03, yt + .06, -.109), V(.012, .012, .004), C('#f2ece0'));
      b.shape('box', V(x, yt, -.109), V(.035, .05, .004), C('#3a3028'));
    }
    // la piedra de Coyolxauhqui: el disco grabado al pie, en la plataforma
    b.shape('cyl12', V(-.05, T + .004, .3), V(.07, .012, .07), C('#d8c8a8')); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28; b.shape('box', V(-.05 + Math.cos(a) * .035, T + .017, .3 + Math.sin(a) * .035), V(.025, .003, .006), C('#8a7a5e'), { rot: E(0, -a, 0) }); }
    // la pasarela de madera por arriba de las ruinas, con barandal, y la gente mirando
    franja(b, .5, -.6, .5, .6, .07, '#a0703f', { y: T + .06, h: .012 }); franja(b, -.55, .5, .5, .5, .07, '#a0703f', { y: T + .06, h: .012 });
    for (let z = -.55; z <= .5; z += .1) { b.shape('box', V(.5, T, z), V(.01, .07, .01), C('#7a5a3a')); b.shape('box', V(.465, T + .06, z), V(.004, .04, .004), C('#3a3a3a')); }
    for (let k = 0; k < 5; k++) { const z = -.4 + k * .2; b.shape('cyl6', V(.51, T + .072, z), V(.011, .035, .011), C(['#3b6e8f', '#c8352e', '#fbf6ec', '#f6d36b', '#7fb8e0'][k])); b.shape('oct1', V(.51, T + .117, z), V(.01, .01, .01), C('#c9926a')); }
    // el museo de concreto en la esquina y la Catedral asomando
    b.shape('box', V(-.5, T, .6), V(.3, .14, .16), C('#d8d0c4')); for (let k = 0; k < 4; k++) b.shape('box', V(-.62 + k * .08, T + .04, .519), V(.04, .06, .004), C('#5a6a7a'));
    b.shape('box', V(.55, T, -.62), V(.2, .2, .1), C('#cbbfa8')); b.shape('ico2', V(.55, T + .24, -.62), V(.04, .06, .04), C('#b8a88e')); b.shape('box', V(.55, T + .2, -.6), V(.07, .06, .07), C('#cbbfa8'));
    g.add(mesh(b)); return g;
  }
  function hemiciclo() {
    const g = tile(Array(6).fill('grass'), 93, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(93);
    b.shape('cyl12', V(0, T - .004, .1), V(.5, .01, .35), C('#e6dcc6'));
    b.shape('box', V(0, T, -.12), V(.6, .04, .16), C(white));
    for (let i = 0; i <= 11; i++) {
      const a = Math.PI * (i / 11), x = Math.cos(a) * .32, z = -.12 - Math.sin(a) * .14;
      b.shape('cyl12', V(x, T + .04, z), V(.018, .2, .018), C('#fbf8f0'));
      if (i < 11) { const a2 = Math.PI * ((i + .5) / 11); b.shape('box', V(Math.cos(a2) * .32, T + .24, -.12 - Math.sin(a2) * .14), V(.07, .03, .03), C(white), { rot: E(0, -a2 + Math.PI / 2, 0) }); }
    }
    b.shape('box', V(0, T + .04, -.08), V(.1, .12, .08), C(white));
    b.shape('ico1', V(0, T + .2, -.08), V(.035, .05, .03), C('#6b5a3a'));
    for (const s of [-1, 1]) b.shape('ico1', V(s * .1, T + .07, .02), V(.035, .025, .02), C('#6b5a3a'));
    for (let i = 0; i < 10; i++) { const x = (r() - .5) * 1.5, z = .2 + r() * .55; if (inHex(x, z, .9) && Math.abs(x) > .15) parkTree(b, x, z, .8 + r() * .4, r); }
    g.add(mesh(b)); return g;
  }
  function bibliotecaCU() {
    const g = tile(Array(6).fill('grass'), 94, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(94);
    b.shape('box', V(0, T, 0), V(.55, .05, .35), C('#d8d0bf'));
    b.shape('box', V(0, T + .05, 0), V(.5, .06, .3), C('#8fb3c9'));
    b.shape('box', V(0, T + .11, -.02), V(.3, .42, .24), C('#e2c88a'));
    // los murales de mosaico: cuadros de colores en las cuatro caras
    const cols = ['#c8553d', '#e2a040', '#3f6e9a', '#6b8f4a', '#8a5a3a', '#f2dfa8', '#2f4a6a'];
    for (const [nx, nz, w] of [[0, 1, .3], [0, -1, .3], [1, 0, .24], [-1, 0, .24]]) {
      for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) {
        const u = (i - 1.5) / 4 * w, y = T + .14 + j * .065;
        const x = nx * .152 + (nz ? u : 0), z = -.02 + nz * .122 + (nx ? u : 0);
        b.shape('box', V(x, y, z), V(nz ? w / 4.4 : .004, .058, nx ? w / 4.4 : .004), C(cols[Math.floor(r() * cols.length)]));
      }
    }
    for (let i = 0; i < 8; i++) { const x = (r() - .5) * 1.5, z = (r() - .5) * 1.4; if (inHex(x, z, .9) && Math.hypot(x, z) > .45) parkTree(b, x, z, .75, r); }
    g.add(mesh(b)); return g;
  }
  function estadio() {
    const g = tile(Array(6).fill('grass'), 95, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder();
    b.shape('cyl12', V(0, T, 0), V(.5, .012, .38), C('#5aa84a'));
    b.shape('box', V(0, T + .013, 0), V(.5, .002, .006), C('#ffffff'));
    b.shape('cyl12', V(0, T + .013, 0), V(.08, .002, .08), C('#ffffff'));
    b.shape('cyl12', V(0, T + .011, 0), V(.075, .003, .075), C('#5aa84a'));
    // gradas en óvalo
    const n = 28;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, x = Math.cos(a) * .58, z = Math.sin(a) * .45;
      b.shape('box', V(x, T, z), V(.08, .18, .14), C(i % 2 ? '#c9c2b4' : '#bdb5a5'), { rot: E(0, -a, 0) });
      b.shape('box', V(Math.cos(a) * .52, T + .02, Math.sin(a) * .4), V(.05, .1, .14), C(['#c8553d', '#3f6e9a', '#e2c040'][i % 3]), { rot: E(0, -a, .5) });
    }
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .78; b.shape('cyl6', V(Math.cos(a) * .66, T, Math.sin(a) * .52), V(.012, .34, .012), C('#d9d4cc')); b.shape('box', V(Math.cos(a) * .66, T + .34, Math.sin(a) * .52), V(.07, .04, .02), C('#fffbe0'), { rot: E(0, -a, 0) }); }
    g.add(mesh(b)); return g;
  }
  function embarcadero() {
    const g = tile(['water', 'water', 'water', 'water', 'grass', 'grass'], 96);
    const b = new Builder();
    b.shape('box', V(-.35, T * .6, .3), V(.5, .02, .12), C('#a0703f'), { rot: E(0, .5, 0) });
    g.add(mesh(b));
    [[.05, .1, .6], [.32, -.18, .4], [-.05, -.4, .7]].forEach(([x, z, rot]) => { const t = trajinera(); t.position.set(x, T * .35 + .02, z); t.rotation.y = rot; t.scale.setScalar(.8); g.add(t); });
    g.userData.update = tt => g.children.slice(-3).forEach((t, i) => { t.position.y = T * .35 + .02 + Math.sin(tt * 2 + i) * .008; t.rotation.z = Math.sin(tt * 1.6 + i) * .03; });
    return g;
  }
  function islaMunecas() {
    const g = tile(['water', 'water', 'water', 'water', 'water', 'water'], 97);
    const b = new Builder(), r = rnd(97);
    b.shape('cyl12', V(0, T * .3, 0), V(.42, T * .75, .36), C('#7a9a4a'));
    b.shape('box', V(.15, T, .08), V(.16, .11, .12), C('#8a6a4a'));
    b.gable(.15, T + .11, .08, .19, .15, .06, C('#6e5640'));
    // árbol lleno de muñecas colgando
    b.shape('trunk', V(-.12, T, -.05), V(.03, .3, .03), C('#6e5640'));
    for (let i = 0; i < 4; i++) { const a = i * 1.6; b.shape('trunk', V(-.12, T + .22, -.05), V(.012, .16, .012), C('#6e5640'), { rot: E(Math.sin(a) * .9, 0, Math.cos(a) * .9) }); }
    b.shape('oct1', V(-.12, T + .38, -.05), V(.14, .1, .14), C('#5f8a4a'), { sway: .5 });
    for (let i = 0; i < 14; i++) {
      const a = r() * 6.28, d = .06 + r() * .1, x = -.12 + Math.cos(a) * d, z = -.05 + Math.sin(a) * d, y = T + .16 + r() * .14;
      b.shape('box', V(x, y, z), V(.002, .04, .002), C('#5a4632'));
      b.shape('ico0', V(x, y - .015, z), V(.013, .02, .01), C(['#f2b6c6', '#e8e0d0', '#c9d8f0'][i % 3]));
      b.shape('ico0', V(x, y + .008, z), V(.011, .011, .011), C('#f6dcc8'));
    }
    for (const [x, z] of [[.3, -.15], [-.3, .2], [.05, .28]]) b.shape('cyl6', V(x, T, z), V(.012, .2, .012), C('#6e5640'));
    g.add(mesh(b)); return g;
  }
  function coyote(b, x, z, rot, sc = 1) {
    const c = Math.cos(rot), s = Math.sin(rot), R = (dx, dz) => [x + dx * c - dz * s, z + dx * s + dz * c], bronze = C('#7a6a4a');
    const y = T + .1;
    b.shape('ico1', V(x, y + .06 * sc, z), V(.06 * sc, .035 * sc, .03 * sc), bronze, { rot: E(0, -rot, 0) });
    const [hx, hz] = R(.06 * sc, 0); b.shape('cone6', V(hx, y + .09 * sc, hz), V(.02 * sc, .07 * sc, .02 * sc), bronze, { rot: E(0, -rot, -1.1) });
    for (const d of [-1, 1]) { const [ex, ez] = R(.055 * sc, d * .012); b.shape('cone4', V(ex, y + .1 * sc, ez), V(.008, .03 * sc, .008), bronze); }
    for (const [dx, dz] of [[.03, .015], [.03, -.015], [-.03, .015], [-.03, -.015]]) { const [lx, lz] = R(dx * sc, dz * sc); b.shape('cyl6', V(lx, y, lz), V(.006, .05 * sc, .006), bronze); }
    const [tx, tz] = R(-.07 * sc, 0); b.shape('cone6', V(tx, y + .04 * sc, tz), V(.012 * sc, .06 * sc, .012 * sc), bronze, { rot: E(0, -rot, 1.2) });
  }
  function fuenteCoyotes() {
    const g = tile(Array(6).fill('grass'), 98, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(98);
    b.shape('cyl12', V(0, T, 0), V(.32, .06, .32), C('#c9bfa8'));
    b.shape('cyl12', V(0, T + .06, 0), V(.28, .004, .28), C('#7fd0e0'));
    b.shape('cyl12', V(0, T + .06, 0), V(.08, .04, .08), C('#b8ad96'));
    coyote(b, -.03, 0, .3, 1.4); coyote(b, .06, .03, 2.6, 1.2);
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28, x = Math.cos(a) * .62, z = Math.sin(a) * .55; if (inHex(x, z, .92)) parkTree(b, x, z, .75 + r() * .3, r); }
    g.add(mesh(b)); return g;
  }
  function casaAzul() {
    const g = tile(Array(6).fill('grass'), 99, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(99);
    const blue = '#2a62c4', red = '#c8303a';
    // casa en «U» alrededor del patio
    for (const [x, z, w, d] of [[0, -.32, .7, .14], [-.3, 0, .14, .5], [.3, 0, .14, .5]]) { b.shape('box', V(x, T, z), V(w, .16, d), C(blue)); b.shape('box', V(x, T + .16, z), V(w + .01, .012, d + .01), C(red)); }
    for (let i = 0; i < 4; i++) b.shape('box', V(-.24 + i * .16, T + .04, -.249), V(.05, .09, .004), C('#2a4a3a'));
    // patio con plantas y la pirámide chica
    b.shape('box', V(0, T, .02), V(.12, .04, .12), C('#c8553d'));
    b.shape('box', V(0, T + .04, .02), V(.08, .04, .08), C('#c8553d'));
    for (let i = 0; i < 8; i++) { const x = (r() - .5) * .4, z = (r() - .5) * .4; if (Math.hypot(x, z - .02) > .1) b.shape('oct1', V(x, T + .03, z), V(.04, .05, .04), C(['#4f8a3a', '#6aa86a', '#e8417a'][i % 3]), { sway: .4 }); }
    b.shape('box', V(0, T, .32), V(.62, .06, .02), C(blue));
    g.add(mesh(b)); return g;
  }
  function mariachi(b, x, z, rot, col = '#1f1f26') {
    const y = T;
    b.shape('cyl6', V(x, y, z), V(.02, .08, .02), C(col));
    b.shape('box', V(x, y + .08, z), V(.045, .06, .03), C(col), { rot: E(0, rot, 0) });
    b.shape('ico1', V(x, y + .16, z), V(.018, .02, .018), C('#c68a5a'));
    b.shape('cyl12', V(x, y + .17, z), V(.05, .006, .05), C('#e8d39a'));
    b.shape('cone8', V(x, y + .175, z), V(.022, .035, .022), C('#e8d39a'));
    for (let i = 0; i < 4; i++) b.shape('ico0', V(x + .023 * Math.cos(rot), y + .09 + i * .012, z - .023 * Math.sin(rot)), V(.004, .004, .004), C('#e8c860'));
  }
  function garibaldi() {
    const g = tile(Array(6).fill('grass'), 100, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(100);
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + .3; mariachi(b, Math.cos(a) * .16, Math.sin(a) * .16, -a + Math.PI); }
    b.shape('cone6', V(.02, T + .06, 0), V(.03, .07, .02), C('#a0642a'), { rot: E(0, 0, .6) });
    // casas con portales alrededor y cuerdas de foquitos
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28, x = Math.cos(a) * .6, z = Math.sin(a) * .55; if (inHex(x, z, .9)) house(b, x, z, .2, .14, .16, WALLS[i % WALLS.length], -a + Math.PI / 2, r, false); }
    for (let line = 0; line < 2; line++) for (let k = 0; k <= 10; k++) { const t = k / 10, a = line * Math.PI / 2 + .4, x = Math.cos(a) * (.5 - t), z = Math.sin(a) * (.5 - t), y = T + .3 - Math.sin(t * Math.PI) * .04; b.shape('ico0', V(x, y, z), V(.008, .008, .008), C('#fff3b0')); }
    g.add(mesh(b)); return g;
  }
  function lagoChapultepec() {
    const g = tile(['water', 'water', 'water', 'water', 'water', 'forest'], 101);
    const b = new Builder(), r = rnd(101);
    b.shape('cyl12', V(-.1, T * .3, .1), V(.16, T * .75, .14), C('#7a9a4a'));
    for (let i = 0; i < 3; i++) parkTree(b, -.1 + (i - 1) * .07, .1 + (i % 2) * .05, .7, r);
    b.shape('box', V(.45, T * .6, -.3), V(.25, .02, .08), C('#a0703f'), { rot: E(0, -.5, 0) });
    g.add(mesh(b));
    const boats = [];
    for (let i = 0; i < 5; i++) {
      const lb = new Builder();
      lb.shape('box', V(0, 0, 0), V(.08, .03, .05), C(['#e84a8a', '#2fa3d9', '#f2c230', '#4caf50', '#f07a3a'][i]));
      lb.shape('box', V(0, .03, 0), V(.05, .025, .045), C('#ffffff'));
      const m = mesh(lb); m.position.set(Math.cos(i * 1.3) * .45, T * .35, Math.sin(i * 1.3) * .4); g.add(m); boats.push(m);
    }
    g.userData.update = t => boats.forEach((m, i) => { const a = i * 1.3 + t * .15; m.position.x = Math.cos(a) * .45; m.position.z = Math.sin(a) * .4; m.rotation.y = -a; m.position.y = T * .35 + Math.sin(t * 2 + i) * .006; });
    return g;
  }
  function cuicuilco() {
    const g = tile(Array(6).fill('grass'), 102, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(102);
    for (let i = 0; i < 4; i++) b.shape('cyl12', V(0, T + i * .06, 0), V(.52 - i * .1, .06, .52 - i * .1), C(i % 2 ? '#b0a088' : '#a39278'));
    b.shape('box', V(0, T, .5), V(.12, .02, .3), C('#9a8a70'), { rot: E(-.5, 0, 0) });
    // roca volcánica (pedregal) alrededor
    for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = .6 + r() * .25, x = Math.cos(a) * d, z = Math.sin(a) * d; if (inHex(x, z, .92)) b.shape('ico0', V(x, T + .02, z), V(.05 + r() * .04, .03, .05), C('#4a4440'), { rot: E(r(), r(), r()) }); }
    g.add(mesh(b)); return g;
  }
  // Kiosko Morisco (Santa María la Ribera): el kiosco octagonal de hierro con columnas delgadas, arcos de herradura de colores, el friso de azulejo, la cúpula de cristal con sus costillas y el águila, en la alameda con sus fuentes
  function kioskoMorisco() {
    const g = tile(Array(6).fill('grass'), 103, {}, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(103);
    const AZ = '#2f5a8a', RO = '#c8553d', OR = '#e2a03a', CR = '#e2c88a';
    // la alameda: andadores en cruz y el piso de la explanada
    b.shape('cyl12', V(0, T - .004, 0), V(.42, .01, .42), C('#e6d6b6'));
    for (const a of [0, Math.PI / 2]) b.shape('box', V(0, T - .003, 0), V(1.5, .012, .1), C('#e6d6b6'), { rot: E(0, a, 0) });
    // la base octagonal de cantera con sus escalinatas a los cuatro lados
    b.shape('cyl6', V(0, T, 0), V(.28, .05, .28), C('#c9bfa8'), { rot: E(0, Math.PI / 6, 0) });
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; for (let i = 0; i < 3; i++) b.shape('box', V(Math.cos(a) * (.27 + i * .025), T + .035 - i * .017, Math.sin(a) * (.27 + i * .025)), V(.1, .017, .03), C('#d8ccb2'), { rot: E(0, -a + Math.PI / 2, 0) }); }
    // las ocho columnas delgadas de hierro y los arcos de herradura entre ellas
    const n = 8, R = .2, y0 = T + .05, H = .2;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, x = Math.cos(a) * R, z = Math.sin(a) * R;
      b.shape('cyl6', V(x, y0, z), V(.01, H, .01), C(AZ)); b.shape('box', V(x, y0 + H - .01, z), V(.026, .014, .026), C(OR));
      // el arco: más de media vuelta, en tramitos, alternando rojo y dorado
      const a2 = (i + .5) / n * Math.PI * 2, cx = Math.cos(a2) * R * .924, cz = Math.sin(a2) * R * .924, half = R * Math.sin(Math.PI / n), tx = -Math.sin(a2), tz = Math.cos(a2), rr = half * .95, yc = y0 + H - rr * .9;
      for (let k = 0; k < 9; k++) { const t0 = -.25 + k / 9 * 1.5, t1 = -.25 + (k + 1) / 9 * 1.5; const p0 = V(cx + tx * Math.cos(t0 * Math.PI) * rr, yc + Math.sin(t0 * Math.PI) * rr, cz + tz * Math.cos(t0 * Math.PI) * rr), p1 = V(cx + tx * Math.cos(t1 * Math.PI) * rr, yc + Math.sin(t1 * Math.PI) * rr, cz + tz * Math.cos(t1 * Math.PI) * rr); bar(b, p0, p1, .012, k % 2 ? RO : OR, .008); }
      // el barandal de abajo
      b.shape('box', V(cx, y0 + .02, cz), V(half * 1.9, .03, .006), C(AZ), { rot: E(0, -a2 + Math.PI / 2, 0) });
    }
    // el friso de azulejo y la cornisa
    b.shape('cyl12', V(0, y0 + H, 0), V(R + .03, .03, R + .03), C(CR));
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; b.shape('box', V(Math.cos(a) * (R + .031), y0 + H + .008, Math.sin(a) * (R + .031)), V(.03, .015, .004), C(i % 2 ? AZ : RO), { rot: E(0, -a + Math.PI / 2, 0) }); }
    b.shape('cyl12', V(0, y0 + H + .03, 0), V(R + .045, .012, R + .045), C(OR));
    // la cúpula de cristal con sus costillas de hierro, la linternilla y el águila
    const yd = y0 + H + .042;
    b.shape('ico2', V(0, yd, 0), V(R * .9, .14, R * .9), C('#9ad0e0'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; for (let k = 0; k < 4; k++) { const t0 = k / 4 * Math.PI / 2, t1 = (k + 1) / 4 * Math.PI / 2; bar(b, V(Math.cos(a) * Math.cos(t0) * R * .9, yd + Math.sin(t0) * .14, Math.sin(a) * Math.cos(t0) * R * .9), V(Math.cos(a) * Math.cos(t1) * R * .9, yd + Math.sin(t1) * .14, Math.sin(a) * Math.cos(t1) * R * .9), .008, AZ, .008); } }
    b.shape('cyl6', V(0, yd + .13, 0), V(.025, .04, .025), C(OR)); b.shape('cone6', V(0, yd + .17, 0), V(.03, .04, .03), C(AZ));
    b.shape('box', V(0, yd + .22, 0), V(.05, .02, .008), C('#c8a030'), { rot: E(0, 0, .2) }); b.shape('oct1', V(0, yd + .215, 0), V(.012, .02, .012), C('#c8a030'));
    // las fuentes de la alameda, las bancas y los árboles
    for (const [x, z] of [[.45, .45], [-.45, -.45]]) { b.shape('cyl12', V(x, T, z), V(.08, .025, .08), C('#d8ccb2')); b.shape('cyl12', V(x, T + .004, z), V(.065, .025, .065), C('#7fc8d8')); }
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; b.shape('box', V(Math.cos(a) * .36, T, Math.sin(a) * .36), V(.1, .02, .03), C('#3a5a4a'), { rot: E(0, -a + Math.PI / 2, 0) }); }
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28 + .3, x = Math.cos(a) * .66, z = Math.sin(a) * .58; if (inHex(x, z, .9) && Math.abs(Math.sin(a * 2)) > .25) parkTree(b, x, z, .75 + r() * .35, r); }
    for (let i = 0; i < 7; i++) { const a = r() * 6.28, d = .3 + r() * .12, x = Math.cos(a) * d, z = Math.sin(a) * d; b.shape('cyl6', V(x, T, z), V(.012, .04, .012), C(['#3b6e8f', '#c8352e', '#fbf6ec', '#f6d36b', '#7fb8e0', '#e98a5b'][i % 6])); b.shape('oct1', V(x, T + .05, z), V(.011, .011, .011), C('#c9926a')); }
    g.add(mesh(b)); return g;
  }
  // Metro Insurgentes: la glorieta redonda con su plaza hundida, el anillo de locales con arcos,
  // las bocas naranjas, los letreros del metro y el Metrobús rojo cruzando por Insurgentes
  function metroInsurgentes() {
    const g = tile(Array(6).fill('grass'), 92, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(92);
    const ASP = '#8f8a80', WALKC = '#e6e0d2', A = k => (30 + 60 * k) * Math.PI / 180;
    // tres avenidas que llegan a la glorieta (Insurgentes es la más ancha, de norte a sur)
    for (const [k, w] of [[1, .3], [0, .2], [2, .2]]) {
      const rot = E(0, -A(k), 0);
      b.shape('box', V(0, T - .008, 0), V(1.74, .02, w + .12), C(WALKC), { rot });
      b.shape('box', V(0, T - .006, 0), V(1.74, .022, w), C(ASP), { rot });
      for (const s of [-1, 1]) for (let d = .66; d < .84; d += .1) { const c = Math.cos(A(k)), sn = Math.sin(A(k)); b.shape('box', V(c * d * s, T + .016, sn * d * s), V(.05, .002, .01), C('#f2efe6'), { rot }); }
    }
    // la glorieta: banqueta, arroyo, y el anillo de la plaza
    b.shape('cyl12', V(0, T - .004, 0), V(.64, .024, .64), C(WALKC));
    b.shape('cyl12', V(0, T - .002, 0), V(.6, .024, .6), C(ASP));
    b.shape('cyl12', V(0, T, 0), V(.42, .028, .42), C(WALKC));
    // plaza hundida: piso de cantera más oscuro con dibujo radial
    b.shape('cyl12', V(0, T + .002, 0), V(.3, .028, .3), C('#bfae94'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.shape('box', V(Math.cos(a) * .15, T + .03, Math.sin(a) * .15), V(.3, .002, .01), C('#d8cab2'), { rot: E(0, -a, 0) }); }
    b.shape('cyl12', V(0, T + .002, 0), V(.08, .03, .08), C('#d8cab2'));
    // anillo de locales con arcos y escalinatas que bajan a la plaza (una por avenida)
    const gaps = [1, 4, 0, 3, 2, 5].map(A);
    const near = a => gaps.some(ga => Math.abs(((a - ga) + 9.42) % 6.283 - 3.14) < .2);
    for (let i = 0; i < 24; i++) {
      const a = (i + .5) / 24 * Math.PI * 2, x = Math.cos(a) * .35, z = Math.sin(a) * .35, rot = E(0, -a + Math.PI / 2, 0);
      if (near(a)) { b.shape('box', V(x, T + .02, z), V(.09, .012, .09), C('#d8cab2'), { rot }); continue; }
      b.shape('box', V(x, T + .02, z), V(.096, .07, .07), C('#ece4d4'), { rot });
      b.shape('box', V(Math.cos(a) * .314, T + .03, Math.sin(a) * .314), V(.05, .04, .004), C('#5a5048'), { rot });
      b.shape('box', V(x, T + .09, z), V(.1, .012, .08), C('#c9bca4'), { rot });
    }
    // bocas del metro en la banqueta de afuera, con techo naranja, y letreros
    for (const k of [0.5, 2.5, 4.5]) {
      const x = Math.cos(A(k)) * .74, z = Math.sin(A(k)) * .74, rot = E(0, -A(k), 0);
      b.shape('box', V(x, T - .003, z), V(.14, .02, .1), C('#2a2622'), { rot });
      for (const s of [-1, 1]) b.shape('box', V(x - Math.sin(A(k)) * s * .055, T, z + Math.cos(A(k)) * s * .055), V(.15, .045, .01), C(METRO), { rot });
      b.shape('box', V(x, T + .11, z), V(.17, .012, .13), C(METRO), { rot: E(0, -A(k), .1) });
      for (const s of [-1, 1]) b.shape('cyl6', V(x - Math.sin(A(k)) * s * .065, T, z + Math.cos(A(k)) * s * .065), V(.005, .11, .005), C('#5a5a5a'));
      metroSign(b, x + Math.cos(A(k)) * .1, T, z + Math.sin(A(k)) * .1, Math.atan2(-Math.cos(A(k)), -Math.sin(A(k))), .3);
    }
    // letrero grande en la plaza
    metroSign(b, .12, T + .03, .12, Math.atan2(-1, -1), .3);
    // edificios de las esquinas, entre avenidas: bajos (de dos a cuatro pisos) y una torre de cristal atrás
    const COLS = ['#d9cfc0', '#c9bca4', '#e8e2d6', '#b8b0a2'];
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      for (const off of i % 2 ? [-.23, .23] : [0]) { // en las esquinas impares va una boca del metro en medio
        const d = off ? .74 : .79, x = Math.cos(a) * d - Math.sin(a) * off, z = Math.sin(a) * d + Math.cos(a) * off;
        const tall = i === 4, h = tall ? .6 : .1 + r() * .1, w = tall ? .14 : .13;
        const col = tall ? '#8fb3c9' : COLS[Math.floor(r() * 4)], rot = E(0, -a, 0);
        b.shape('box', V(x, T, z), V(w, h, w), C(col), { rot });
        for (let y = .04; y < h - .02; y += tall ? .045 : .05) b.shape('box', V(x, T + y, z), V(w * 1.02, .012, w * 1.02), C(tall ? '#c4dbe8' : '#7f8a94'), { rot });
        b.shape('box', V(x, T + h, z), V(w * 1.06, .012, w * 1.06), C('#a89e8e'), { rot });
      }
    }
    // jacarandas en la banqueta de la glorieta
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; jacaranda(b, Math.cos(a) * .64, Math.sin(a) * .64, .7, r); }
    // gente en la plaza y en las escalinatas
    for (let i = 0; i < 12; i++) {
      const a = r() * Math.PI * 2, d = .05 + r() * .22, x = Math.cos(a) * d, z = Math.sin(a) * d;
      b.shape('cyl6', V(x, T + .03, z), V(.012, .04, .012), C(['#3b6e8f', '#c8352e', '#fbf6ec', '#f6d36b', '#7fb8e0', '#e98a5b'][i % 6]));
      b.shape('oct1', V(x, T + .08, z), V(.011, .011, .011), C('#c68a5a'));
    }
    // coches dando la vuelta: taxis rosas, blancos y algún vocho
    const CARS = ['#f4a6c0', '#fbf6ec', '#3b6e8f', '#f4a6c0', '#c8352e', '#6aa86a', '#f6d36b'];
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2 + .25, x = Math.cos(a) * .51, z = Math.sin(a) * .51, rot = E(0, -a, 0);
      if (Math.abs(a - 3.6) < .4) continue; // ahí va el Metrobús
      b.shape('box', V(x, T + .022, z), V(.05, .028, .09), C(CARS[i]), { rot });
      b.shape('box', V(x, T + .05, z), V(.044, .022, .05), C('#cfe6ee'), { rot });
    }
    // Metrobús rojo de dos vagones: uno en la glorieta y uno entrando por Insurgentes
    const bus = (x, z, rotY) => {
      const c = Math.cos(rotY), s = Math.sin(rotY);
      for (const u of [-.07, .07]) {
        const px = x + u * s, pz = z + u * c, rot = E(0, rotY, 0);
        b.shape('box', V(px, T + .02, pz), V(.07, .07, .13), C('#c8262c'), { rot });
        b.shape('box', V(px, T + .055, pz), V(.072, .022, .12), C('#cfe6ee'), { rot });
        b.shape('box', V(px, T + .09, pz), V(.06, .008, .1), C('#e6e0d2'), { rot });
      }
    };
    bus(.07, .72, 0);
    bus(Math.cos(3.6) * .51, Math.sin(3.6) * .51, -3.6);
    g.add(mesh(b));
    return g;
  }

  // Arena México: la nave de concreto con letrero azul y marquesina; sin techo para ver el ring,
  // las gradas llenas y un luchador que se avienta desde la tercera cuerda
  function arenaMexico() {
    const g = tile(Array(6).fill('grass'), 93, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(93);
    const WALLC = '#d9d4ca', x0 = -.5, x1 = .5, z0 = -.56, z1 = .22, H = .2;
    // muros de la nave
    b.shape('box', V(0, T, z0), V(x1 - x0, H, .03), C(WALLC));
    for (const x of [x0, x1]) b.shape('box', V(x, T, (z0 + z1) / 2), V(.03, H, z1 - z0), C(WALLC));
    for (const x of [x0, x1]) for (let z = z0 + .08; z < z1; z += .12) b.shape('box', V(x, T + .02, z), V(.034, H - .04, .02), C('#c4bdb0'));
    // gradas: tres escalones por lado, con público
    const FANS = ['#c8352e', '#2fa3d9', '#f6d36b', '#fbf6ec', '#3a8f6a', '#9b59b6', '#e98a5b'];
    for (let i = 0; i < 3; i++) {
      const h = .15 - i * .045, d = .05, col = C(i % 2 ? '#3b5f9a' : '#c8352e');
      const ix0 = x0 + .015 + d * (i + .5), ix1 = x1 - .015 - d * (i + .5), iz0 = z0 + .015 + d * (i + .5), iz1 = z1 - .06 - d * (i + .5);
      b.shape('box', V(0, T, iz0), V(ix1 - ix0 + d, h, d), col);
      b.shape('box', V(0, T, iz1), V(ix1 - ix0 + d, h, d), col);
      for (const x of [ix0, ix1]) b.shape('box', V(x, T, (iz0 + iz1) / 2), V(d, h, iz1 - iz0 - d), col);
      for (let k = 0; k < 18; k++) {
        const side = k % 4, t = r();
        const [fx, fz] = side === 0 ? [ix0 + t * (ix1 - ix0), iz0] : side === 1 ? [ix0 + t * (ix1 - ix0), iz1] : [side === 2 ? ix0 : ix1, iz0 + t * (iz1 - iz0)];
        b.shape('box', V(fx, T + h, fz), V(.016, .022, .016), C(FANS[Math.floor(r() * FANS.length)]));
      }
    }
    // el ring: lona azul, faldón, esquineros y cuerdas roja, blanca y azul
    const rz = (z0 + z1) / 2 - .02, RS = .13, RY = T + .05;
    b.shape('box', V(0, T, rz), V(RS * 2 + .02, .05, RS * 2 + .02), C('#1f2a44'));
    b.shape('box', V(0, RY, rz), V(RS * 2, .006, RS * 2), C('#2f6fb5'));
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(sx * RS, RY, rz + sz * RS), V(.014, .08, .014), C(sx * sz > 0 ? '#c8352e' : '#2f6fb5'));
    [['#c8352e', .025], ['#fbf6ec', .045], ['#2f6fb5', .065]].forEach(([col, y]) => {
      for (const s of [-1, 1]) { b.shape('box', V(0, RY + y, rz + s * RS), V(RS * 2, .005, .005), C(col)); b.shape('box', V(s * RS, RY + y, rz), V(.005, .005, RS * 2), C(col)); }
    });
    // réferi y el rudo esperando en la lona
    const fighter = (bb, x, y, z, body, mask) => {
      bb.shape('box', V(x, y, z), V(.022, .05, .016), C(body));
      bb.shape('oct1', V(x, y + .062, z), V(.014, .015, .014), C(mask));
      for (const s of [-1, 1]) bb.shape('oct1', V(x + s * .006, y + .066, z + .012), V(.005, .003, .003), C('#fbf6ec'));
    };
    fighter(b, .05, RY, rz + .03, '#1f1f26', '#c8352e');
    b.shape('box', V(-.06, RY, rz - .07), V(.02, .05, .014), C('#f3eee2'));
    b.shape('oct1', V(-.06, RY + .06, rz - .07), V(.012, .012, .012), C('#c68a5a'));
    // fachada: letrero azul con letras blancas, máscaras gigantes, marquesina con foquitos y puertas
    const FZ = z1 + .02;
    b.shape('box', V(0, T, FZ), V(1.04, .34, .05), C('#e6e1d8'));
    b.shape('box', V(0, T + .24, FZ + .027), V(.7, .08, .006), C('#1f4e9a'));
    let lx = -.31; for (const w of [.04, .04, .04, .04, .04, 0, .05, .04, .04, .04, .04, .04]) { if (w) b.shape('box', V(lx + w / 2, T + .255, FZ + .031), V(w * .8, .05, .004), C('#fbf6ec')); lx += .055; }
    for (const [s, c1, c2] of [[-1, '#c8352e', '#f2c230'], [1, '#2fa3d9', '#fbf6ec']]) {
      b.shape('oct1', V(s * .43, T + .2, FZ + .03), V(.06, .08, .015), C(c1));
      for (const e of [-1, 1]) b.shape('oct1', V(s * .43 + e * .024, T + .22, FZ + .042), V(.02, .012, .005), C(c2));
      b.shape('box', V(s * .43, T + .155, FZ + .042), V(.03, .006, .004), C(c2));
    }
    b.shape('box', V(0, T + .13, FZ + .06), V(.6, .02, .1), C('#c8352e'));
    for (let i = 0; i < 14; i++) b.shape('box', V(-.28 + i * .043, T + .122, FZ + .11), V(.012, .012, .012), C('#fff1b8'));
    for (const x of [-.18, 0, .18]) b.shape('box', V(x, T, FZ + .026), V(.1, .1, .006), C('#3a2a1e'));
    // calle Dr. Lavista enfrente: arroyo, taxis rosas y la fila de aficionados
    b.shape('box', V(0, T - .004, .5), V(1.9, .02, .16), C('#8f8a80'));
    for (let x = -.8; x < .8; x += .14) b.shape('box', V(x, T + .017, .5), V(.06, .002, .01), C('#f2efe6'));
    for (const [x, col] of [[-.4, '#f4a6c0'], [.12, '#fbf6ec'], [.5, '#f4a6c0']]) { b.shape('box', V(x, T + .018, .53), V(.11, .03, .06), C(col)); b.shape('box', V(x, T + .048, .53), V(.06, .024, .052), C('#cfe6ee')); }
    for (let i = 0; i < 14; i++) {
      const x = -.42 + i * .062 + (r() - .5) * .02, z = FZ + .17 + (r() - .5) * .03;
      b.shape('cyl6', V(x, T, z), V(.013, .045, .013), C(FANS[i % FANS.length]));
      b.shape('oct1', V(x, T + .055, z), V(.012, .012, .012), C(i % 3 ? '#c68a5a' : FANS[(i + 2) % FANS.length]));
    }
    // puestos de máscaras del otro lado de la calle
    for (const x of [-.3, 0, .3]) {
      const z = .68; if (!inHex(x, z, .88)) continue;
      b.shape('box', V(x, T, z), V(.16, .05, .06), C('#a0703f'));
      b.shape('box', V(x, T, z + .04), V(.16, .15, .008), C('#8a6a4a'));
      for (let k = 0; k < 4; k++) b.shape('oct1', V(x - .055 + k * .037, T + .11, z + .032), V(.014, .018, .005), C(FANS[(k + Math.round(x * 10) + 7) % FANS.length]));
      b.shape('box', V(x, T + .17, z), V(.19, .008, .1), C(x ? '#e84a8a' : '#2fa3d9'), { rot: E(-.15, 0, 0) });
    }
    g.add(mesh(b));
    // el volador: sube a la esquina, se avienta en plancha y cae en la lona
    const fb = new Builder(); fighter(fb, 0, 0, 0, '#2fa3d9', '#f2c230');
    fb.shape('box', V(0, .02, -.012), V(.028, .04, .004), C('#f2c230'));
    const fly = mesh(fb); g.add(fly);
    const from = V(RS - .005, RY + .072, rz - RS + .005), to = V(.02, RY, rz - .01);
    g.userData.update = t => {
      const p = (t * .35) % 1;
      if (p < .45) { fly.position.copy(from); fly.rotation.set(0, -.8, 0); fly.position.y += Math.abs(Math.sin(t * 6)) * .006; }
      else if (p < .7) { const k = (p - .45) / .25; fly.position.lerpVectors(from, to, k); fly.position.y += Math.sin(k * Math.PI) * .12; fly.rotation.set(0, -.8, -k * Math.PI / 2); }
      else { fly.position.copy(to); fly.rotation.set(0, -.8, -Math.PI / 2); }
    };
    return g;
  }

  // el ajolote nadando en su loseta de canal
  function ajoloteTile() {
    const g = tile(Array(6).fill('water'), 62); const a = ajolote(); a.scale.setScalar(1.7); g.add(a);
    g.userData.update = t => { a.userData.update(t); const k = t * .35; a.position.set(Math.cos(k) * .35, T * .35 + .01 + Math.sin(t * 2) * .01, Math.sin(k) * .35); a.rotation.y = -k - Math.PI / 2; };
    return g;
  }
  function trajineraTile() {
    const g = tile(['water', 'water', 'water', 'water', 'grass', 'grass'], 41, {}, { bare: true }); const t = trajinera(); t.position.set(.05, T * .35 + .02, .1); t.rotation.y = .6; g.add(t);
    g.userData.update = tt => { t.position.y = T * .35 + .02 + Math.sin(tt * 2) * .008; t.rotation.z = Math.sin(tt * 1.6) * .03; };
    return g;
  }

  return { ...cdmxMedianos(ctx), trajinera, angel, bellasArtes, castillo, antropologia, revolucion, zocalo, torreLatino, ajolote, ajoloteTile, trajineraTile, basilica, temploMayor, hemiciclo, bibliotecaCU, estadio, embarcadero, islaMunecas, fuenteCoyotes, casaAzul, garibaldi, lagoChapultepec, cuicuilco, kioskoMorisco, metroInsurgentes, arenaMexico };
}
