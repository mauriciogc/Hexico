// Edificios genéricos del monte: bosque, nieve y cerro/volcán.
import { chapel, coffee, snowRock } from './decor-mx.js';
import { C, V, E, TEJA, WOOD, DOOR, WIN, WATER, STONE, WHITE, METAL, bar, wallRing, casa, tree, person, pond, tent, campfire, SQ, lattice } from './bld-kit.js';

const log = (b, x, y, z, len, rot, col = '#8a6040') => b.shape('cyl6', V(x - Math.cos(rot) * len / 2, y + .012, z + Math.sin(rot) * len / 2), V(.012, len, .012), C(col), { rot: E(0, rot, -Math.PI / 2) });
function goat(b, x, y, z, rot, col = '#f1ece2') {
  const c = Math.cos(rot), s = Math.sin(rot), R = E(0, rot, 0);
  b.shape('box', V(x, y + .018, z), V(.022, .02, .045), C(col), { rot: R });
  b.shape('box', V(x + s * .028, y + .03, z + c * .028), V(.014, .016, .02), C(col), { rot: R });
  for (const [f, sd] of [[-.015, -.007], [-.015, .007], [.015, -.007], [.015, .007]]) b.shape('box', V(x + s * f + c * sd, y, z + c * f - s * sd), V(.005, .018, .005), C('#5a4a3e'), { rot: R });
}
function snowman(b, x, y, z) {
  b.shape('oct1', V(x, y + .025, z), V(.03, .028, .03), C('#f8fafc'));
  b.shape('oct1', V(x, y + .07, z), V(.021, .02, .021), C('#f8fafc'));
  b.shape('cone6', V(x, y + .072, z + .018), V(.005, .02, .005), C('#f28a2e'), { rot: E(Math.PI / 2, 0, 0) });
  b.shape('cyl6', V(x, y + .088, z), V(.016, .02, .016), C('#3a3a46'));
}
function dish(b, x, y, z, rr, rotY, tilt = .5) { b.shape('cyl12', V(x, y, z), V(rr, .01, rr), C('#e8ecef'), { rot: E(Math.PI / 2 - tilt, rotY, 0) }); }
const panel = (b, x, y, z, w, rot = 0) => { bar(b, V(x, y, z), V(x, y + .04, z), .006, '#8a8f94'); b.shape('box', V(x, y + .04, z), V(w, .004, w * .6), C('#2f4a7a'), { rot: E(-.5, rot, 0) }); };

export const MONTE = {
  // ---------- bosque ----------
  campamento(b, y, r) {
    tent(b, -.12, y, -.1, .1, .08, '#e98a5b', .4); tent(b, .1, y, -.14, .09, .07, '#f6d36b', -.3); tent(b, -.18, y, .12, .08, .065, '#7fb8e0', 1.2);
    const s = campfire(b, .04, y, .06);
    log(b, .04, y, .13, .1, 0); log(b, .12, y, .04, .1, Math.PI / 2);
    person(b, -.03, y, .09, '#c8352e'); person(b, .12, y, .1, '#3a8f6a');
    b.shape('box', V(.22, y, .12), V(.05, .03, .1), C('#c8352e'), { rot: E(0, .5, 0) });
    return [s];
  },
  tirolesa(b, y, r) {
    lattice(b, y, .06, .04, .3, '#7a5a3c', 2, -.2, -.12);
    b.shape('box', V(-.2, y + .3, -.12), V(.11, .012, .11), C('#8a6a4a'));
    b.shape('cone4', V(-.2, y + .38, -.12), V(.09, .06, .09), C('#5a6e4a'));
    for (const [sx, sz] of SQ) bar(b, V(-.2 + sx * .045, y + .3, -.12 + sz * .045), V(-.2 + sx * .045, y + .38, -.12 + sz * .045), .005, '#7a5a3c');
    b.shape('box', V(.22, y, .16), V(.09, .05, .09), C('#8a6a4a'));
    bar(b, V(-.2, y + .34, -.12), V(.22, y + .1, .16), .004, '#3a3a46');
    const mx = .01, mz = .02, my = y + .22;
    bar(b, V(mx, my, mz), V(mx, my - .04, mz), .003, '#3a3a46');
    person(b, mx, my - .1, mz, '#f28a2e');
    person(b, .22, y + .05, .14, '#3b6e8f');
  },
  vivero(b, y, r) {
    for (const [sx, sz] of SQ) b.shape('cyl6', V(sx * .15, y, -.04 + sz * .12), V(.006, .12, .006), C('#7a5a3c'));
    b.shape('box', V(0, y + .12, -.04), V(.32, .006, .26), C('#5a8a5a'));
    for (let i = 0; i < 24; i++) { const x = -.12 + (i % 6) * .05, z = -.12 + Math.floor(i / 6) * .055; b.shape('cyl6', V(x, y, z), V(.012, .018, .012), C('#2e2e2e')); b.shape('cone6', V(x, y + .018, z), V(.016, .04 + (i % 3) * .01, .016), C('#3a7a5f')); }
    b.shape('box', V(.22, y, .17), V(.006, .08, .006), C('#7a5a3c')); b.shape('box', V(.22, y + .07, .17), V(.08, .04, .006), C('#f3e6cc'));
    person(b, -.08, y, .17, '#c8a24a', true);
  },
  carbonera(b, y, r) {
    b.shape('ico1', V(-.06, y - .02, -.06), V(.13, .1, .13), C('#5a4a3e'));
    for (let i = 0; i < 6; i++) { const a = i * 1.1; b.shape('ico0', V(-.06 + Math.cos(a) * .08, y + .04, -.06 + Math.sin(a) * .08), V(.02, .01, .02), C('#3a3430')); }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) log(b, .18, y + i * .022, -.12 + (j - (2 - i) / 2) * .024, .12, 0);
    for (let i = 0; i < 4; i++) b.shape('oct1', V(.12 + (i % 2) * .04, y + .022, .12 + Math.floor(i / 2) * .04), V(.02, .022, .018), C('#2e2a28'));
    casa(b, -.16, y, .16, .11, .09, .07, '#8a6a4a', { roof: '#6e5545', wins: 0, rot: .5 });
    person(b, .04, y, .08, '#c8a24a', true);
    return [V(-.06, y + .09, -.06), V(-.12, y + .06, -.02)];
  },
  casaArbol(b, y, r) {
    b.shape('trunk', V(0, y, -.04), V(.05, .3, .05), C('#6e5640'));
    for (const [x, yy, z, s] of [[0, .36, -.04, .14], [-.1, .3, 0, .09], [.1, .32, -.08, .1], [0, .3, .06, .08]]) b.shape('oct1', V(x, y + yy, z), V(s, s * .8, s), C('#4f8a4a').multiplyScalar(.9 + r() * .2), { sway: .3 });
    b.shape('box', V(0, y + .15, -.04), V(.17, .012, .15), C('#8a6a4a'));
    casa(b, .01, y + .162, -.05, .1, .08, .07, '#c9a27a', { roof: '#c8553d', wins: 1 });
    for (let i = 0; i < 6; i++) b.shape('box', V(-.08, y + .02 + i * .022, .06), V(.03, .004, .006), C('#8a6a4a'));
    for (const x of [-.095, -.065]) bar(b, V(x, y, .06), V(x, y + .15, .04), .005, '#8a6a4a');
    for (const x of [.1, .14]) bar(b, V(x, y + .14, .04), V(x, y + .04, .06), .002, '#5a4632');
    b.shape('box', V(.12, y + .035, .06), V(.05, .006, .02), C('#8a6a4a'));
    person(b, .2, y, .14, '#f6d36b');
  },
  truchas(b, y, r) {
    for (let i = 0; i < 3; i++) {
      const x = -.18 + i * .13, z = -.08;
      b.shape('box', V(x, y - .01, z), V(.11, .03, .2), C(STONE));
      b.shape('box', V(x, y, z), V(.09, .022, .18), C('#4aa8c0'));
      for (let k = 0; k < 2; k++) b.shape('oct1', V(x + (k - .5) * .03, y + .024, z + (k ? .04 : -.03)), V(.012, .003, .005), C('#d9a07a'));
    }
    casa(b, .1, y, .17, .16, .1, .09, '#c9a27a', { roof: TEJA, wins: 2, rot: -.2 });
    b.shape('box', V(-.12, y, .14), V(.08, .02, .05), C(WOOD));
    person(b, -.08, y, .08, '#3b6e8f', true); person(b, -.19, y, .14, '#e98a5b');
  },
  mirador(b, y, r) {
    b.shape('ico1', V(.0, y - .03, -.05), V(.2, .14, .16), C('#9a9288'), { jitter: .1, rand: r });
    const top = y + .1;
    b.shape('box', V(.03, top, .02), V(.2, .014, .14), C('#8a6a4a'));
    for (const [x0, z0, x1, z1] of [[-.07, .09, .13, .09], [.13, -.05, .13, .09], [-.07, -.05, -.07, .09]]) {
      bar(b, V(x0, top + .045, z0), V(x1, top + .045, z1), .006, '#7a5a3c');
      for (let t = 0; t <= 1; t += .5) bar(b, V(x0 + (x1 - x0) * t, top, z0 + (z1 - z0) * t), V(x0 + (x1 - x0) * t, top + .045, z0 + (z1 - z0) * t), .006, '#7a5a3c');
    }
    for (let i = 0; i < 5; i++) b.shape('box', V(-.14 + i * .015, y + i * .02, .12 - i * .005), V(.05, .02, .03), C('#8a6a4a'));
    bar(b, V(.08, top + .014, .06), V(.08, top + .05, .06), .004, '#3a3a46');
    b.shape('cyl12', V(.08, top + .055, .05), V(.008, .035, .008), C('#3a3a46'), { rot: E(Math.PI / 2 - .2, 0, 0) });
    person(b, .02, top + .014, .04, '#c8352e');
  },
  ermita(b, y, r) {
    chapel(b, 0, y, -.06, .85, '#f3e6cc');
    for (let i = 0; i < 6; i++) b.shape('box', V(.02 * Math.sin(i), y, .1 + i * .04), V(.06, .006, .03), C(STONE));
    bar(b, V(-.16, y, .12), V(-.16, y + .12, .12), .01, '#5a4632');
    bar(b, V(-.19, y + .09, .12), V(-.13, y + .09, .12), .01, '#5a4632');
    for (let i = 0; i < 5; i++) b.shape('cyl6', V(.1 + i * .015, y, .12 + (i % 2) * .01), V(.004, .015 + (i % 3) * .005, .004), C('#fbf6ec'));
    person(b, .14, y, .2, '#5a6e8a');
  },
  // ---------- nieve ----------
  observatorio(b, y, r) {
    b.shape('cyl12', V(-.06, y, -.06), V(.11, .14, .11), C(WHITE));
    b.shape('oct1', V(-.06, y + .14, -.06), V(.112, .1, .112), C('#e8ecef'));
    b.shape('box', V(-.06, y + .16, .01), V(.03, .07, .04), C('#3a3a46'), { rot: E(-.6, 0, 0) });
    b.shape('cyl12', V(.16, y, -.02), V(.055, .07, .055), C(WHITE));
    b.shape('oct1', V(.16, y + .07, -.02), V(.056, .05, .056), C('#e8ecef'));
    casa(b, .06, y, .17, .16, .08, .06, '#d0d4d8', { flat: true, wins: 2, rot: -.2 });
    dish(b, -.22, y + .04, .12, .045, .6); bar(b, V(-.22, y, .12), V(-.22, y + .04, .12), .008, '#8a8f94');
    person(b, .2, y, .08, '#c8352e');
  },
  teleferico(b, y, r) {
    casa(b, .14, y, .14, .16, .12, .1, '#d0d4d8', { flat: true, wins: 2, rot: -.6 });
    lattice(b, y, .04, .015, .38, '#8a8f94', 3, -.1, -.08);
    bar(b, V(-.14, y + .38, -.08), V(-.06, y + .38, -.08), .012, '#8a8f94');
    for (const dx of [-.04, .04]) { bar(b, V(.14 + dx * .7, y + .1, .14), V(-.1 + dx, y + .38, -.08), .003, '#3a3a46'); bar(b, V(-.1 + dx, y + .38, -.08), V(-.3 + dx, y + .5, -.3), .003, '#3a3a46'); }
    for (const [x, yy, z, dx] of [[.03, .25, .03, .04], [-.22, .42, -.22, -.04]]) { bar(b, V(x + dx * .3, y + yy, z), V(x + dx * .3, y + yy - .04, z), .003, '#3a3a46'); b.shape('box', V(x + dx * .3, y + yy - .09, z), V(.05, .05, .05), C('#c8352e')); b.shape('box', V(x + dx * .3, y + yy - .07, z), V(.052, .02, .052), C('#cfe6ee')); }
    person(b, .2, y, .02, '#3b6e8f');
  },
  meteorologica(b, y, r, fx) {
    for (const [sx, sz] of SQ) bar(b, V(-.1 + sx * .025, y, -.06 + sz * .025), V(-.1 + sx * .025, y + .1, -.06 + sz * .025), .005, WHITE);
    b.shape('box', V(-.1, y + .1, -.06), V(.07, .06, .07), C(WHITE));
    for (let i = 0; i < 4; i++) b.shape('box', V(-.1, y + .107 + i * .013, -.024), V(.06, .004, .003), C('#c8ccd0'));
    b.shape('cone4', V(-.1, y + .16, -.06), V(.06, .025, .06), C(WHITE));
    bar(b, V(.12, y, -.1), V(.12, y + .3, -.1), .008, '#8a8f94');
    fx.part(sb => { for (let i = 0; i < 3; i++) { const a = i / 3 * 6.28; bar(sb, V(0, 0, 0), V(Math.cos(a) * .045, 0, Math.sin(a) * .045), .003, '#8a8f94'); sb.shape('oct1', V(Math.cos(a) * .045, 0, Math.sin(a) * .045), V(.012, .012, .012), C('#c8352e')); } }, V(.12, y + .3, -.1), 'spinY', 3);
    bar(b, V(.12, y + .25, -.1), V(.12, y + .25, -.18), .004, '#8a8f94'); b.shape('box', V(.12, y + .23, -.19), V(.004, .04, .04), C('#c8352e'));
    casa(b, .06, y, .15, .14, .09, .07, '#e8ecef', { flat: true, wins: 1, rot: -.3 });
    panel(b, -.18, y, .12, .08, .3);
  },
  campamentoBase(b, y, r) {
    tent(b, -.12, y, -.08, .09, .07, '#f28a2e', .3); tent(b, .06, y, -.14, .09, .07, '#f6d36b', -.4); tent(b, .16, y, .06, .08, .065, '#e9573a', -1.3);
    bar(b, V(-.25, y, .05), V(-.25, y + .16, .05), .005, '#8a8f94'); bar(b, V(.0, y, .24), V(.0, y + .12, .24), .005, '#8a8f94');
    for (let i = 0; i < 8; i++) { const t = i / 8, x = -.25 + .25 * t, z = .05 + .19 * t, yy = y + .16 - .04 * t - .04 * Math.sin(t * Math.PI); b.shape('cone4', V(x, yy - .025, z), V(.012, .025, .004), C(['#c8352e', '#f6d36b', '#3a8f6a', '#3b6e8f'][i % 4]), { rot: E(Math.PI, -.9, 0) }); }
    for (const [x, z, c] of [[-.04, .06, '#c8352e'], [.02, .08, '#3b6e8f']]) { b.shape('box', V(x, y, z), V(.03, .045, .02), C(c)); }
    person(b, -.08, y, .12, '#f28a2e', false); person(b, .1, y, .16, '#c8352e');
    snowRock(b, .22, y, -.14, 1, r);
  },
  cruzCumbre(b, y, r) {
    for (const [x, z, s] of [[0, -.04, .1], [-.08, .02, .07], [.07, .03, .06], [.02, -.12, .07]]) b.shape('ico1', V(x, y - .01, z), V(s, s * .6, s), C('#8a8278'), { jitter: .12, rand: r });
    bar(b, V(0, y + .04, -.04), V(0, y + .34, -.04), .016, '#5a4a3e');
    bar(b, V(-.07, y + .27, -.04), V(.07, y + .27, -.04), .016, '#5a4a3e');
    for (let i = 0; i < 5; i++) b.shape('box', V(-.04 + i * .02, y + .2 - i * .01, -.03), V(.016, .012, .002), C(['#c8352e', '#f6d36b', '#3a8f6a', '#3b6e8f', WHITE][i]));
    bar(b, V(-.24, y, .2), V(-.05, y + .05, .06), .003, '#e9573a');
    person(b, -.18, y, .16, '#e9573a'); person(b, -.11, y + .02, .11, '#3b6e8f'); person(b, .1, y + .03, .08, '#f6d36b');
  },
  antena(b, y, r) {
    for (let i = 0; i < 5; i++) { const h0 = i * .09, k0 = .06 - i * .01, k1 = .06 - (i + 1) * .01; for (const [sx, sz] of SQ) bar(b, V(sx * k0, y + h0, sz * k0), V(sx * k1, y + h0 + .09, sz * k1), .009, i % 2 ? WHITE : '#d6332c'); }
    dish(b, .03, y + .25, .02, .035, .5, .2); dish(b, -.03, y + .3, -.02, .03, 3.6, .2);
    b.shape('oct1', V(0, y + .46, 0), V(.01, .01, .01), C('#d6332c'));
    casa(b, .16, y, .12, .12, .09, .07, '#d0d4d8', { flat: true, wins: 0, rot: -.4 });
    panel(b, -.17, y, .12, .07);
    for (const [x, z] of [[-.2, -.12], [.2, -.14]]) snowRock(b, x, y, z, 1, r);
  },
  puestoAtole(b, y, r, fx) {
    for (const [sx, sz] of SQ) b.shape('cyl6', V(sx * .11, y, -.05 + sz * .07), V(.006, .11, .006), C('#8a8f94'));
    b.shape('box', V(0, y + .11, -.05), V(.26, .006, .18), C('#3b6e8f'), { rot: E(.12, 0, 0) });
    b.shape('box', V(0, y, -.1), V(.2, .05, .06), C('#c9a27a'));
    b.shape('cyl12', V(-.05, y + .05, -.1), V(.035, .05, .035), C('#b0654a'));
    b.shape('cyl12', V(.05, y + .05, -.1), V(.045, .005, .045), C('#3a3a46'));
    for (const z of [.06, .14]) b.shape('box', V(0, y, z), V(.2, .02, .03), C(WOOD));
    [[-.06, .08, '#c8352e'], [.04, .07, '#3a8f6a'], [.09, .15, '#f6d36b']].forEach(([x, z, c]) => person(b, x, y + .02, z, c));
    snowman(b, .23, y, .12);
    return [V(-.05, y + .11, -.1)];
  },
  neveros(b, y, r) {
    b.shape('cyl12', V(-.1, y - .03, -.1), V(.12, .04, .12), C('#5a6a7a'));
    for (let i = 0; i < 4; i++) b.shape('box', V(-.14 + (i % 2) * .07, y, -.12 + Math.floor(i / 2) * .06), V(.055, .03, .045), C('#bfe0f0'));
    const bx = .1, bz = .1;
    b.shape('box', V(bx, y + .028, bz), V(.03, .028, .06), C('#8a8278'), { rot: E(0, .4, 0) });
    for (const [f, sd] of [[-.02, -.01], [-.02, .01], [.02, -.01], [.02, .01]]) b.shape('box', V(bx + Math.sin(.4) * f + Math.cos(.4) * sd, y, bz + Math.cos(.4) * f - Math.sin(.4) * sd), V(.007, .03, .007), C('#5a4a3e'));
    b.shape('box', V(bx + .02, y + .045, bz + .045), V(.016, .018, .028), C('#8a8278'), { rot: E(-.4, .4, 0) });
    for (const sd of [-1, 1]) b.shape('box', V(bx + sd * .025, y + .05, bz), V(.02, .03, .03), C('#bfe0f0'), { rot: E(0, .4, 0) });
    b.shape('box', V(bx, y + .056, bz), V(.03, .01, .04), C('#d9c3a0'), { rot: E(0, .4, 0) });
    person(b, .18, y, .19, '#8a6a4a', true); person(b, -.02, y, .02, '#5a6e8a', true);
    for (const [x, z] of [[.2, -.15], [-.22, .14]]) snowRock(b, x, y, z, 1.1, r);
  },
  trineos(b, y, r) {
    b.shape('ico1', V(-.06, y - .02, -.14), V(.2, .14, .14), C('#f8fafc'));
    for (let i = 0; i < 3; i++) bar(b, V(-.1 + i * .05, y + .1, -.16), V(-.08 + i * .06, y + .005, .02), .012, '#dfe8f2', .003);
    [[-.06, .1, '#c8352e'], [.06, .14, '#3b6e8f'], [-.1, -.04, '#f6d36b']].forEach(([x, z, c]) => {
      b.shape('box', V(x, y + .002, z), V(.03, .01, .06), C(c), { rot: E(0, .2, 0) });
      person(b, x, y + .01, z - .01, c === '#f6d36b' ? '#3a8f6a' : '#f28a2e');
    });
    snowman(b, .2, y, -.08); snowman(b, -.22, y, .16);
  },
  // ---------- cerro y volcán ----------
  monitoreo(b, y, r) {
    casa(b, -.08, y, -.08, .14, .11, .08, '#d0d4d8', { flat: true, wins: 1 });
    lattice(b, y, .03, .01, .32, '#8a8f94', 3, .12, -.1);
    dish(b, .12, y + .25, -.08, .03, .5, .3);
    panel(b, -.18, y, .12, .08, .3); panel(b, -.08, y, .14, .08, .3);
    b.shape('box', V(.12, y, .14), V(.05, .04, .05), C('#f28a2e'));
    bar(b, V(.12, y + .04, .14), V(.12, y + .1, .14), .004, '#3a3a46');
    person(b, .2, y, .04, '#f28a2e', true);
  },
  capillaCerro(b, y, r) {
    b.shape('ico1', V(-.04, y - .03, -.08), V(.2, .12, .16), C('#a48c6c'), { jitter: .1, rand: r });
    chapel(b, -.04, y + .08, -.1, .6, '#f3e6cc');
    for (let i = 0; i < 7; i++) b.shape('box', V(.1 - i * .012, y, .2 - i * .03), V(.06, .012 + i * .012, .03), C(STONE), { rot: E(0, .3, 0) });
    for (let i = 0; i < 3; i++) { const x = .19 - i * .03, z = .17 - i * .1; bar(b, V(x, y, z), V(x, y + .06, z), .005, '#5a4632'); bar(b, V(x - .015, y + .045, z), V(x + .015, y + .045, z), .005, '#5a4632'); }
    person(b, .13, y + .012, .2, '#c9a7e0');
  },
  cantera(b, y, r) {
    for (let i = 0; i < 3; i++) b.shape('box', V(-.04, y, -.18 + i * .045), V(.34 - i * .04, .2 - i * .06, .06), C(['#c9b49a', '#d4c0a0', '#ddcbaa'][i]));
    for (let i = 0; i < 5; i++) b.shape('box', V(-.12 + i * .05, y, .08 + (i % 2) * .05), V(.04, .03, .03), C('#dccaa8'), { rot: E(0, r() * .5, 0) });
    bar(b, V(.18, y, .0), V(.18, y + .25, .0), .012, '#c8a020');
    bar(b, V(.18, y + .23, .0), V(.02, y + .18, -.02), .01, '#c8a020');
    bar(b, V(.04, y + .18, -.02), V(.04, y + .1, -.02), .003, '#3a3a46');
    b.shape('box', V(.04, y + .07, -.02), V(.04, .03, .03), C('#dccaa8'));
    person(b, -.05, y, .17, '#f28a2e', true); person(b, .1, y, .17, '#3b6e8f', true);
  },
  termales(b, y, r) {
    const pools = [[-.08, -.06, .13], [.14, .1, .09]];
    for (const [x, z, rr] of pools) { wallRing(b, x, y - .01, z, rr, 12, .035, .025, '#9a9288'); b.shape('cyl12', V(x, y - .01, z), V(rr, .03, rr), C('#7fcfc8')); }
    for (const [x, z] of [[-.12, -.02], [-.04, -.1], [.14, .1]]) b.shape('oct1', V(x, y + .025, z), V(.011, .011, .011), C('#c9926a'));
    for (let i = 0; i < 4; i++) b.shape('box', V(.14 + i * .002, y, -.16 + i * .045), V(.05, .006, .04), C(STONE));
    b.shape('cyl12', V(-.2, y, .16), V(.02, .02, .02), C(STONE));
    person(b, .02, y, .2, '#fbf6ec');
    return [V(-.08, y + .03, -.06), V(.14, y + .03, .1)];
  },
  beneficioCafe(b, y, r) {
    b.shape('box', V(.05, y, .06), V(.26, .012, .2), C('#e0d6c4'));
    for (let i = 0; i < 18; i++) b.shape('box', V(-.06 + (i % 6) * .045, y + .012, -.02 + Math.floor(i / 6) * .06), V(.03, .003, .04), C(i % 2 ? '#7a4a2a' : '#8a5a3a'));
    casa(b, -.1, y, -.16, .2, .1, .1, '#f3e6cc', { wins: 2 });
    for (let i = 0; i < 4; i++) b.shape('oct1', V(.16 + (i % 2) * .035, y + .022, -.13 + Math.floor(i / 2) * .03), V(.02, .022, .017), C('#d9c3a0'));
    for (const [x, z] of [[-.27, .05], [-.24, .15], [-.15, .24], [.25, -.1]]) coffee(b, x, y, z, 1.4, r);
    person(b, .1, y + .012, .1, '#fbf6ec', true);
  },
  parapente(b, y, r, fx) {
    b.shape('box', V(-.1, y, -.06), V(.16, .02, .2), C('#7fb36a'), { rot: E(.15, 0, 0) });
    bar(b, V(.14, y, -.12), V(.14, y + .14, -.12), .006, '#8a8f94');
    b.shape('cone8', V(.14, y + .12, -.14), V(.015, .06, .015), C('#f28a2e'), { rot: E(-Math.PI / 2 - .3, 0, 0) });
    fx.part(sb => {
      for (let i = -2; i <= 2; i++) sb.shape('box', V(i * .045, .14 - Math.abs(i) * .015, 0), V(.047, .006, .05), C(i % 2 ? '#f6d36b' : '#c8352e'), { rot: E(0, 0, -i * .25) });
      for (const sx of [-1, 1]) bar(sb, V(0, 0, 0), V(sx * .1, .12, 0), .002, '#5a5a5a');
      person(sb, 0, -.05, 0, '#3b6e8f');
    }, V(.08, y + .38, .12), 'bob', .7, { amp: .03 });
    person(b, -.1, y + .02, -.02, '#c8352e'); person(b, -.06, y + .02, .06, '#e98a5b');
  },
  cueva(b, y, r) {
    b.shape('ico1', V(-.02, y - .03, -.12), V(.25, .2, .17), C('#8a7c68'), { jitter: .12, rand: r });
    b.shape('ico1', V(-.02, y, .0), V(.075, .065, .03), C('#231e1a'));
    for (const x of [-.12, .08]) { bar(b, V(x, y, .04), V(x, y + .1, .04), .006, '#5a4632'); b.shape('box', V(x, y + .1, .04), V(.018, .022, .018), C('#ffd27a')); }
    for (let i = 0; i < 6; i++) b.shape('box', V(-.02 + Math.sin(i) * .03, y, .06 + i * .04), V(.05, .006, .03), C(STONE));
    b.shape('box', V(.18, y, .12), V(.006, .08, .006), C('#7a5a3c')); b.shape('box', V(.18, y + .06, .12), V(.07, .035, .006), C('#f3e6cc'));
    person(b, .06, y, .14, '#f28a2e', true);
  },
  presa(b, y, r) {
    pond(b, 0, y, -.2, .3, .14);
    wallRing(b, 0, y, .35, .4, 9, .12, .05, '#c8c0b0', -Math.PI * .69, -Math.PI * .31);
    wallRing(b, 0, y + .12, .35, .4, 9, .012, .06, '#a8a094', -Math.PI * .69, -Math.PI * .31);
    b.shape('box', V(0, y, .05), V(.04, .12, .1), C('#7fcfe0'), { rot: E(.5, 0, 0) });
    b.shape('cyl12', V(0, y - .01, .16), V(.07, .02, .06), C('#7fcfe0'));
    casa(b, .2, y + .0, .1, .08, .07, .06, '#f3e6cc', { flat: true, wins: 1, rot: -.4 });
    person(b, -.12, y + .132, -.04, '#3b6e8f');
  },
  cabras(b, y, r) {
    wallRing(b, .04, y, .06, .2, 16, .03, .025, '#a8a094', .4, Math.PI * 2);
    for (let i = 0; i < 7; i++) { const a = r() * 6.28, d = r() * .14; goat(b, .04 + Math.cos(a) * d, y, .06 + Math.sin(a) * d, r() * 6.28, r() < .3 ? '#5a4a3e' : r() < .5 ? '#c9a27a' : '#f1ece2'); }
    casa(b, -.18, y, -.16, .12, .09, .07, '#c9a27a', { roof: '#6e5545', wins: 0, rot: .5 });
    person(b, .25, y, -.08, '#8a6a4a', true);
    b.shape('box', V(.22, y, -.03), V(.012, .02, .03), C('#3a3430'));
  },
};
