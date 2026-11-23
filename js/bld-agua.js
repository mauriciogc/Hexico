// Edificios genéricos de agua: canal/río y mar/playa.
import { palapa, palm, whaleTail, boat } from './decor-mx.js';
import { C, V, E, TEJA, WOOD, DOOR, WIN, WATER, STONE, WHITE, METAL, bar, wallRing, casa, tree, person, pond, ship, SQ, lattice } from './bld-kit.js';

const SEA = '#3f9ad8';
function umbrella(b, x, y, z, col, tilt = 0) {
  bar(b, V(x, y, z), V(x + tilt, y + .1, z), .004, '#e8e8e8');
  b.shape('cone8', V(x + tilt, y + .08, z), V(.05, .03, .05), C(col));
}
function sailboat(b, x, y, z, rot, col) {
  b.shape('box', V(x, y - .008, z), V(.035, .02, .1), C(WHITE), { rot: E(0, rot, 0) });
  b.shape('box', V(x, y + .012, z), V(.036, .004, .1), C(col), { rot: E(0, rot, 0) });
  bar(b, V(x, y, z), V(x, y + .16, z), .004, '#8a6a4a');
  const s = Math.sin(rot), c = Math.cos(rot);
  b.tri(V(x, y + .02, z), V(x, y + .155, z), V(x - s * .055, y + .02, z - c * .055), C('#fbf6ec'), V(c, 0, -s));
  b.tri(V(x, y + .02, z), V(x - s * .055, y + .02, z - c * .055), V(x, y + .155, z), C('#fbf6ec'), V(-c, 0, s));
}
function clothes(b, x0, z0, x1, z1, yy) {
  bar(b, V(x0, yy, z0), V(x1, yy, z1), .002, '#5a5a5a');
  for (let i = 1; i < 6; i++) { const t = i / 6; b.shape('box', V(x0 + (x1 - x0) * t, yy - .03, z0 + (z1 - z0) * t), V(.022, .028, .003), C(['#c8352e', '#f6d36b', '#7fb8e0', WHITE, '#c9a7e0'][i % 5]), { rot: E(0, -Math.atan2(z1 - z0, x1 - x0), 0) }); }
}

export const AGUA = {
  // ---------- canal y río ----------
  puente(b, y, r) {
    b.shape('box', V(0, y - .012, 0), V(.12, .02, .72), C(WATER));
    for (const sx of [-1, 1]) b.shape('box', V(sx * .065, y - .01, 0), V(.012, .025, .7), C('#9a9288'));
    const S = '#d4c0a0', H = .1;
    b.shape('box', V(0, y + H, 0), V(.36, .02, .1), C(S));
    for (const sx of [-1, 1]) b.shape('box', V(sx * .13, y, 0), V(.1, H, .1), C(S));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI, a2 = (i + 1) / 6 * Math.PI; bar(b, V(Math.cos(a) * .08, y + Math.sin(a) * .08, 0), V(Math.cos(a2) * .08, y + Math.sin(a2) * .08, 0), .02, S, .1); }
    for (const z of [-.045, .045]) { b.shape('box', V(0, y + H + .02, z), V(.36, .025, .012), C(S)); }
    for (const sx of [-1, 1]) for (const z of [-.045, .045]) b.shape('box', V(sx * .18, y + H, z), V(.025, .06, .025), C(S));
    person(b, .04, y + H + .02, 0, '#e98a5b');
    tree(b, -.25, y, .17, 1.2, r); tree(b, .26, y, -.16, 1.1, r);
  },
  lavaderos(b, y, r) {
    for (const [sx, sz] of SQ) b.shape('cyl6', V(sx * .15, y, -.06 + sz * .08), V(.01, .12, .01), C(STONE));
    b.gable(0, y + .12, -.06, .34, .2, .06, C(TEJA));
    for (let i = 0; i < 4; i++) { const x = -.11 + i * .075; b.shape('box', V(x, y, -.06), V(.06, .05, .08), C('#c9c0b0')); b.shape('box', V(x, y + .05, -.06), V(.05, .003, .065), C(WATER)); }
    for (const x of [-.09, .04]) person(b, x, y, .0, ['#c9a7e0', '#f4a6b8'][x < 0 ? 0 : 1]);
    clothes(b, -.22, .16, .22, .2, y + .12);
    for (const x of [-.22, .22]) bar(b, V(x, y, x < 0 ? .16 : .2), V(x, y + .12, x < 0 ? .16 : .2), .006, '#7a5a3c');
    b.shape('cyl12', V(.25, y, -.17), V(.05, .05, .05), C(STONE)); b.shape('cyl12', V(.25, y + .046, -.17), V(.042, .004, .042), C(WATER));
  },
  balneario(b, y, r) {
    b.shape('box', V(-.03, y - .01, .0), V(.34, .03, .24), C('#e8e2d6'));
    b.shape('box', V(-.03, y, .0), V(.3, .022, .2), C('#6fd0e0'));
    lattice(b, y, .025, .02, .2, '#d0d4d8', 1, .2, -.12);
    b.shape('box', V(.2, y + .2, -.12), V(.06, .01, .06), C('#d0d4d8'));
    bar(b, V(.2, y + .2, -.1), V(.06, y + .02, .0), .04, '#f28a2e', .008);
    for (const [x, z] of [[-.1, -.04], [.0, .05], [-.15, .06]]) b.shape('oct1', V(x, y + .026, z), V(.011, .011, .011), C('#c9926a'));
    umbrella(b, -.24, y, .18, '#f6d36b'); umbrella(b, .1, y, .2, '#c8352e');
    casa(b, -.2, y, -.2, .12, .08, .07, '#7fb8e0', { flat: true, wins: 1 });
    person(b, .05, y, .19, '#e98a5b');
  },
  potabilizadora(b, y, r) {
    for (const [x, z] of [[-.14, -.1], [.04, -.14]]) { b.shape('cyl12', V(x, y, z), V(.08, .06, .08), C('#d0d4d8')); b.shape('cyl12', V(x, y + .056, z), V(.07, .005, .07), C('#6fbfd6')); bar(b, V(x - .07, y + .065, z), V(x + .07, y + .065, z), .006, '#8a8f94'); }
    b.shape('box', V(.0, y - .005, .12), V(.3, .03, .1), C('#c9c0b0'));
    b.shape('box', V(.0, y, .12), V(.27, .03, .08), C('#6fbfd6'));
    bar(b, V(-.14, y + .03, -.03), V(-.14, y + .03, .08), .012, '#3b6e8f'); bar(b, V(.04, y + .03, -.07), V(.04, y + .03, .08), .012, '#3b6e8f');
    casa(b, .2, y, -.02, .1, .14, .09, '#f3e6cc', { flat: true, wins: 1, rot: -Math.PI / 2 });
    person(b, -.2, y, .06, '#3b6e8f', true);
  },
  compuerta(b, y, r) {
    b.shape('box', V(0, y - .012, .02), V(.72, .02, .1), C(WATER));
    for (const sz of [-1, 1]) b.shape('box', V(0, y - .01, .02 + sz * .058), V(.7, .03, .016), C('#c8c0b0'));
    for (const sz of [-1, 1]) b.shape('box', V(0, y, .02 + sz * .07), V(.05, .16, .03), C('#c8c0b0'));
    b.shape('box', V(0, y + .16, .02), V(.06, .02, .17), C('#c8c0b0'));
    b.shape('box', V(0, y + .02, .02), V(.012, .09, .11), C('#5a6a7a'));
    bar(b, V(0, y + .11, .02), V(0, y + .2, .02), .006, '#5a6a7a');
    b.shape('cyl12', V(-.01, y + .2, .02), V(.03, .01, .03), C('#c8352e'), { rot: E(0, 0, -Math.PI / 2) });
    casa(b, -.16, y, -.16, .12, .09, .08, '#f3e6cc', { wins: 1 });
    person(b, .12, y, -.08, '#3b6e8f', true);
    tree(b, .2, y, .2, 1.1, r);
  },
  pescaRio(b, y, r) {
    pond(b, 0, y, -.14, .3, .17);
    b.shape('box', V(-.02, y + .015, -.12), V(.24, .01, .07), C('#b08a5e'));
    for (const x of [-.12, -.02, .08]) {
      for (const sz of [-1, 1]) b.shape('cyl6', V(x, y - .02, -.12 + sz * .03), V(.006, .04, .006), C('#7a5a3c'));
      person(b, x, y + .02, -.12, ['#3b6e8f', '#c8352e', '#3a8f6a'][Math.round((x + .12) / .1)], true);
      bar(b, V(x, y + .06, -.13), V(x + .03, y + .14, -.28), .003, '#5a4632');
    }
    b.shape('box', V(.16, y, .08), V(.06, .04, .04), C('#3b8fd0')); b.shape('box', V(.16, y + .04, .08), V(.064, .008, .044), C(WHITE));
    umbrella(b, .22, y, .14, '#3a8f6a', -.02);
    tree(b, -.24, y, .16, 1.2, r);
  },
  palafito(b, y, r) {
    pond(b, 0, y, -.08, .3, .24);
    for (const [sx, sz] of SQ) b.shape('cyl6', V(-.02 + sx * .07, y - .02, -.12 + sz * .05), V(.008, .08, .008), C('#7a5a3c'));
    b.shape('box', V(-.02, y + .06, -.12), V(.18, .012, .13), C('#8a6a4a'));
    casa(b, -.02, y + .072, -.13, .13, .09, .08, '#c9a27a', { roof: '#d9b36a', wins: 1 });
    b.shape('box', V(-.02, y + .06, .04), V(.04, .008, .2), C('#8a6a4a'), { rot: E(.25, 0, 0) });
    boat(b, .17, y + .008, -.1, .2, '#7a5a3c');
    clothes(b, -.12, -.05, .08, -.05, y + .13);
    person(b, .03, y + .02, .15, '#c8352e', true);
  },
  lanchas(b, y, r) {
    pond(b, 0, y, -.12, .32, .2);
    b.shape('box', V(.0, y + .012, .06), V(.36, .012, .06), C('#b08a5e'));
    [[-.18, -.08, '#f4a6b8'], [-.06, -.16, '#f6d36b'], [.08, -.08, '#7fb8e0'], [.18, -.18, '#b9e0a5']].forEach(([x, z, c], i) => {
      b.shape('box', V(x, y - .005, z), V(.06, .03, .08), C(c), { rot: E(0, i * .4 - .6, 0) });
      b.shape('box', V(x, y + .025, z), V(.045, .006, .03), C(WHITE), { rot: E(0, i * .4 - .6, 0) });
      if (i % 2) person(b, x, y + .01, z, '#e98a5b');
    });
    b.shape('box', V(.16, y, .16), V(.08, .07, .06), C('#fbf6ec')); b.shape('box', V(.16, y + .07, .16), V(.1, .01, .08), C('#3a8f6a'));
    person(b, .06, y + .012, .12, '#3b6e8f');
    tree(b, -.22, y, .17, 1.2, r);
  },
  // ---------- mar y playa ----------
  palapaRest(b, y, r) {
    palapa(b, -.06, y, -.04, 2.6);
    for (const [x, z] of [[-.1, -.08], [-.02, .0], [-.12, .03]]) { b.shape('cyl12', V(x, y, z), V(.022, .035, .022), C('#8a6a4a')); for (let k = 0; k < 2; k++) b.shape('box', V(x + (k ? .03 : -.03), y, z), V(.014, .02, .014), C('#c8352e')); }
    palapa(b, .18, y, .14, 1.4);
    for (const [x, z] of [[-.2, .18], [.0, .2]]) { bar(b, V(x, y + .05, z), V(x + .1, y + .05, z), .02, ['#f6d36b', '#7fb8e0'][x < -.1 ? 0 : 1], .01); }
    person(b, -.06, y, .0, '#fbf6ec'); person(b, .04, y, .08, '#c8352e');
    palm(b, .24, y, -.16, 1.2, r);
  },
  salvavidas(b, y, r) {
    for (const [sx, sz] of SQ) bar(b, V(-.04 + sx * .05, y, -.04 + sz * .05), V(-.04 + sx * .035, y + .16, -.04 + sz * .035), .01, WHITE);
    b.shape('box', V(-.04, y + .16, -.04), V(.1, .012, .1), C('#c8352e'));
    b.shape('box', V(-.04, y + .172, -.06), V(.08, .06, .05), C('#f6d36b'));
    b.shape('cone4', V(-.04, y + .23, -.05), V(.08, .04, .08), C('#c8352e'));
    bar(b, V(-.04, y + .16, .02), V(-.04, y, .14), .04, '#d9c3a0', .008);
    bar(b, V(.12, y, -.12), V(.12, y + .2, -.12), .005, '#8a8f94'); b.shape('box', V(.145, y + .17, -.12), V(.05, .03, .003), C('#c8352e')); b.shape('box', V(.145, y + .155, -.12), V(.05, .015, .004), C('#f6d36b'));
    b.shape('box', V(.14, y + .002, .1), V(.04, .006, .14), C('#f28a2e'), { rot: E(0, .4, 0) });
    umbrella(b, -.2, y, .14, '#7fb8e0'); b.shape('box', V(-.16, y, .2), V(.05, .002, .09), C('#f4a6b8'));
    person(b, -.04, y + .172, -.0, '#c8352e');
  },
  astillero(b, y, r) {
    for (const z of [-.1, .0, .1]) b.shape('box', V(-.04, y, z), V(.08, .03, .02), C('#7a5a3c'));
    b.shape('box', V(-.04, y + .03, .0), V(.02, .015, .3), C('#8a6a4a'));
    for (let i = 0; i < 7; i++) { const z = -.13 + i * .043, w = .07 * Math.sin((i + 1) / 8 * Math.PI) + .02; for (const sx of [-1, 1]) bar(b, V(-.04, y + .04, z), V(-.04 + sx * w, y + .13, z), .008, '#b08a5e'); }
    for (const sx of [-1, 1]) b.shape('box', V(-.04 + sx * .055, y + .06, -.02), V(.012, .05, .2), C('#c9a27a'), { rot: E(0, 0, sx * .5) });
    bar(b, V(.18, y, -.15), V(.18, y + .28, -.15), .012, '#c8a020'); bar(b, V(.18, y + .26, -.15), V(.0, y + .22, -.05), .01, '#c8a020');
    for (let i = 0; i < 5; i++) b.shape('box', V(.16, y + i * .012, .14), V(.1, .01, .035), C('#c9a27a'));
    person(b, .06, y, .14, '#f28a2e', true); person(b, -.15, y, .12, '#3b6e8f', true);
    casa(b, .2, y, .0, .1, .1, .08, '#7fb8e0', { roof: '#a8aeb4', wins: 0, rot: -Math.PI / 2 });
  },
  salinera(b, y, r) {
    for (let i = 0; i < 6; i++) { const x = -.18 + (i % 3) * .13, z = -.12 + Math.floor(i / 3) * .13; b.shape('box', V(x, y - .006, z), V(.12, .016, .12), C('#d0c4b0')); b.shape('box', V(x, y, z), V(.1, .012, .1), C(i % 3 === 1 ? '#f4b8c8' : i % 2 ? '#dff2f4' : '#bfe4ec')); }
    for (const [x, z, s] of [[.2, .14, .05], [.12, .2, .04], [.26, .04, .035]]) b.shape('cone6', V(x, y, z), V(s, s * 1.1, s), C('#fbfbf8'));
    b.shape('box', V(.04, y, .2), V(.03, .015, .05), C('#8a8f94'));
    person(b, -.02, y, .18, '#fbf6ec', true);
  },
  hotelPlaya(b, y, r) {
    b.shape('box', V(-.04, y, -.14), V(.3, .2, .1), C('#f6f1e6'));
    for (let k = 0; k < 3; k++) { b.shape('box', V(-.04, y + .045 + k * .06, -.085), V(.3, .006, .02), C('#e8b4a0')); for (let i = 0; i < 5; i++) b.shape('box', V(-.16 + i * .06, y + .06 + k * .06, -.09), V(.03, .03, .003), C('#7fb8e0')); }
    b.shape('box', V(-.04, y + .2, -.14), V(.31, .012, .11), C('#e8b4a0'));
    b.shape('box', V(-.02, y - .005, .06), V(.22, .02, .12), C('#e8e2d6')); b.shape('box', V(-.02, y, .06), V(.19, .02, .09), C('#6fd0e0'));
    umbrella(b, .18, y, .12, '#f6d36b'); umbrella(b, -.2, y, .17, '#c8352e');
    palm(b, .22, y, -.08, 1.3, r); palm(b, -.25, y, .02, 1.1, r);
  },
  marina(b, y, r) {
    pond(b, 0, y, -.08, .32, .26, SEA);
    b.shape('box', V(0, y + .015, .08), V(.4, .012, .05), C('#b08a5e'));
    for (const x of [-.12, .0, .12]) b.shape('box', V(x, y + .015, -.02), V(.025, .01, .16), C('#b08a5e'));
    sailboat(b, -.06, y + .005, -.05, .0, '#3b6e8f'); sailboat(b, .06, y + .005, -.08, .0, '#c8352e'); sailboat(b, .18, y + .005, -.14, .3, '#3a8f6a');
    casa(b, -.2, y, .16, .1, .08, .08, WHITE, { roof: '#3b6e8f', wins: 1 });
    person(b, .08, y + .02, .08, '#f6d36b');
  },
  ballenas(b, y, r) {
    pond(b, 0, y, -.1, .32, .24, SEA);
    whaleTail(b, -.1, y + .005, -.14, .6);
    ship(b, .12, y + .01, -.04, .2, '#fbf6ec', -.6);
    for (const [x, z] of [[.1, -.02], [.14, -.06]]) person(b, x, y + .03, z, '#f28a2e');
    b.shape('box', V(-.1, y, .16), V(.1, .06, .06), C('#7fb8e0')); b.shape('box', V(-.1, y + .06, .16), V(.12, .01, .08), C('#3a8f6a'));
    palm(b, .22, y, .18, 1, r);
  },
  cocos(b, y, r) {
    b.shape('box', V(-.04, y, -.04), V(.14, .05, .07), C('#c9a27a'));
    for (const sx of [-1, 1]) bar(b, V(-.04 + sx * .065, y, -.07), V(-.04 + sx * .065, y + .12, -.07), .006, '#8a6a4a');
    b.shape('box', V(-.04, y + .12, -.05), V(.17, .006, .1), C('#3a8f6a'), { rot: E(.2, 0, 0) });
    for (let i = 0; i < 7; i++) b.shape('oct1', V(-.08 + (i % 4) * .025, y + .062 + Math.floor(i / 4) * .018, -.04), V(.014, .016, .014), C('#6f9a3a'));
    palm(b, .16, y, -.14, 1.3, r); palm(b, -.22, y, .1, 1.2, r);
    bar(b, V(.16, y + .06, -.14), V(-.22, y + .06, .1), .015, '#e98a5b', .003);
    person(b, .06, y, .1, '#f6d36b'); person(b, -.02, y, .02, '#fbf6ec', true);
  },
  fuerte(b, y, r) {
    const S = '#c9b48e', pts = [[-.22, -.18], [.18, -.2], [.24, .06], [.0, .22], [-.24, .08]];
    for (let i = 0; i < 5; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % 5]; bar(b, V(x0, y + .045, z0), V(x1, y + .045, z1), .09, S, .04); for (let t = .15; t < 1; t += .2) b.shape('box', V(x0 + (x1 - x0) * t, y + .09, z0 + (z1 - z0) * t), V(.02, .02, .02), C(S)); }
    const [gx, gz] = pts[2];
    b.shape('cyl12', V(gx, y + .09, gz), V(.03, .06, .03), C(S)); b.shape('oct1', V(gx, y + .15, gz), V(.032, .03, .032), C(S));
    for (const [x, z, a] of [[.06, .14, .6], [-.1, .12, -.3]]) b.shape('cyl12', V(x, y + .1, z), V(.012, .07, .012), C('#3a3a46'), { rot: E(Math.PI / 2 - .1, a, 0) });
    casa(b, -.04, y, -.04, .14, .1, .08, '#f3e6cc', { wins: 1 });
    bar(b, V(-.15, y, -.12), V(-.15, y + .26, -.12), .005, '#8a8f94');
    ['#3a8f4a', '#fbf6ec', '#c8352e'].forEach((c, i) => b.shape('box', V(-.138 + i * .022, y + .21, -.12), V(.022, .045, .003), C(c)));
  },
};
