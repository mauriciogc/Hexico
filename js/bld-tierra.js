// Edificios genéricos de tierra adentro: pradera, cultivo y pueblo (los primeros están en buildings.js).
import * as THREE from '../vendor/three.module.min.js';
import { cow, fence } from './decor-mx.js';
import { C, V, E, TEJA, WOOD, DOOR, WIN, WATER, STONE, WHITE, METAL, bar, wallRing, casa, tree, person, campfire, SQ, lattice } from './bld-kit.js';

// globo aerostático armado en (0,0,0): canasta abajo, gajos de dos colores
function balloon(b, c1, c2) {
  b.shape('box', V(0, 0, 0), V(.03, .025, .03), C('#8a6a4a'));
  for (const [sx, sz] of SQ) bar(b, V(sx * .014, .025, sz * .014), V(sx * .03, .07, sz * .03), .003, '#5a4632');
  b.shape('cone8', V(0, .13, 0), V(.062, .07, .062), C(c2), { rot: E(Math.PI, 0, 0) });
  b.shape('ico1', V(0, .165, 0), V(.088, .092, .088), C(c1));
  b.shape('cyl12', V(0, .14, 0), V(.09, .035, .09), C(c2));
}
const hay = (b, x, y, z, rot = 0) => b.shape('cyl12', V(x - Math.sin(rot) * .025, y + .033, z - Math.cos(rot) * .025), V(.033, .05, .033), C('#e2c46a'), { rot: E(Math.PI / 2, rot, 0) });
function chicken(b, x, y, z, r) {
  const col = C(r() < .5 ? '#fbf6ec' : '#b5653a');
  b.shape('oct1', V(x, y + .014, z), V(.014, .012, .011), col);
  b.shape('oct1', V(x + .011, y + .028, z), V(.007, .008, .007), col);
  b.shape('box', V(x + .011, y + .034, z), V(.003, .006, .006), C('#d6332c'));
}
function truck(b, x, y, z, col, rot = 0) {
  const c = Math.cos(rot), s = Math.sin(rot), P = (f) => [x + s * f, z + c * f], R = E(0, rot, 0);
  b.shape('box', V(x, y + .012, z), V(.06, .022, .14), C('#3a3a46'), { rot: R });
  const [cx, cz] = P(.04); b.shape('box', V(cx, y + .03, cz), V(.06, .045, .05), C(col), { rot: R });
  b.shape('box', V(cx + s * .026, y + .052, cz + c * .026), V(.05, .02, .003), C('#cfe6ee'), { rot: R });
  const [bx, bz] = P(-.03); b.shape('box', V(bx, y + .03, bz), V(.06, .02, .08), C(col).multiplyScalar(.85), { rot: R });
  for (const f of [.045, -.045]) for (const sd of [-1, 1]) { const px = x + s * f + c * sd * .032, pz = z + c * f - s * sd * .032; b.shape('cyl12', V(px, y + .012, pz), V(.013, .008, .013), C('#2e2e2e'), { rot: E(0, rot, Math.PI / 2) }); }
}

export const TIERRA = {
  // ---------- pradera ----------
  caballeriza(b, y, r) {
    casa(b, -.04, y, -.15, .32, .12, .1, '#b5563f', { roof: '#6e5545', wins: 0, door: false });
    for (let i = 0; i < 5; i++) {
      b.shape('box', V(-.17 + i * .065, y, -.089), V(.042, .07, .004), C('#f3e6cc'));
      b.shape('box', V(-.17 + i * .065, y + .04, -.087), V(.032, .026, .003), C('#3a2a1e'));
    }
    const cx = .02, cz = .13, R = .16;
    for (let i = 0; i < 9; i++) { const a = -.5 + i * .62, a2 = a + .62; fence(b, cx + Math.cos(a) * R, cz + Math.sin(a) * R * .7, cx + Math.cos(a2) * R, cz + Math.sin(a2) * R * .7, y); }
    cow(b, -.04, y, .12, .4, r, true); cow(b, .08, y, .15, 2, r, true); cow(b, .03, y, .07, -1.4, r, true);
    hay(b, .26, y, -.06, .3); hay(b, .27, y, .03, -.2);
    tree(b, -.26, y, .1, 1.2, r);
  },
  globos(b, y, r, fx) {
    fx.part(sb => balloon(sb, '#e98a5b', '#f6d36b'), V(-.12, y + .3, -.08), 'bob', .8, { amp: .04 });
    fx.part(sb => balloon(sb, '#7fb8e0', '#fbf6ec'), V(.14, y + .44, -.02), 'bob', .6, { amp: .05 });
    fx.part(sb => balloon(sb, '#c9a7e0', '#f4a6b8'), V(.02, y + .58, -.2), 'bob', .7, { amp: .04 });
    b.shape('box', V(.08, y, .14), V(.03, .025, .03), C('#8a6a4a'));
    b.shape('ico1', V(.0, y + .02, .15), V(.1, .03, .06), C('#e8b4a0'), { rot: E(0, .2, 0) });
    person(b, .12, y, .1, '#3b6e8f'); person(b, -.07, y, .2, '#e98a5b');
    truck(b, -.2, y, .1, '#fbf6ec', .5);
  },
  feria(b, y, r, fx) {
    const wx = -.1, H = .2;
    for (const z of [-.04, .04]) { bar(b, V(wx - .1, y, z), V(wx, y + H, z), .01, '#d0d4d8'); bar(b, V(wx + .1, y, z), V(wx, y + H, z), .01, '#d0d4d8'); }
    fx.part(sb => {
      const R = .16, n = 12;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, a2 = a + Math.PI * 2 / n;
        for (const z of [-.025, .025]) { bar(sb, V(Math.cos(a) * R, Math.sin(a) * R, z), V(Math.cos(a2) * R, Math.sin(a2) * R, z), .007, '#fbf6ec'); bar(sb, V(0, 0, z), V(Math.cos(a) * R, Math.sin(a) * R, z), .004, '#d0d4d8'); }
        sb.shape('box', V(Math.cos(a) * R, Math.sin(a) * R - .03, 0), V(.03, .03, .045), C(['#e98a5b', '#7fb8e0', '#f6d36b', '#b9e0a5'][i % 4]));
      }
      sb.shape('cyl12', V(0, 0, -.04), V(.02, .08, .02), C('#c8352e'), { rot: E(Math.PI / 2, 0, 0) });
    }, V(wx, y + H, 0), 'spinZ', .35);
    // carrusel
    fx.part(sb => {
      sb.shape('cyl12', V(0, 0, 0), V(.08, .015, .08), C('#f3e6cc'));
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; bar(sb, V(Math.cos(a) * .065, .015, Math.sin(a) * .065), V(Math.cos(a) * .065, .09, Math.sin(a) * .065), .004, '#f2c94c'); sb.shape('box', V(Math.cos(a) * .065, .03, Math.sin(a) * .065), V(.012, .02, .03), C(i % 2 ? WHITE : '#c9a27a'), { rot: E(0, -a, 0) }); }
      sb.shape('cone8', V(0, .09, 0), V(.095, .05, .095), C('#c8352e'));
      sb.shape('cone8', V(0, .089, 0), V(.097, .012, .097), C(WHITE));
    }, V(.17, y, .1), 'spinY', .8);
    for (const [x, z, c] of [[.16, -.15, '#3a8f6a'], [.03, .22, '#e98a5b']]) {
      b.shape('box', V(x, y, z), V(.08, .05, .05), C(WHITE));
      for (let i = 0; i < 4; i++) b.shape('box', V(x - .03 + i * .02, y + .06, z + .01), V(.02, .006, .07), C(i % 2 ? WHITE : c), { rot: E(.3, 0, 0) });
    }
    person(b, -.02, y, .12, '#c9a7e0'); person(b, .07, y, .1, '#f6d36b');
  },
  gallinero(b, y, r) {
    for (const [sx, sz] of SQ) b.shape('cyl6', V(-.1 + sx * .07, y, -.1 + sz * .05), V(.007, .05, .007), C('#7a5a3c'));
    casa(b, -.1, y + .05, -.1, .17, .12, .08, '#e9dcc0', { roof: TEJA, wins: 1 });
    bar(b, V(-.1, y + .06, -.035), V(-.1, y, .05), .03, '#a07a50', .004);
    for (const [a, c] of [[[-.22, .0], [.22, .0]], [[.22, .0], [.22, .26]], [[.22, .26], [-.22, .26]], [[-.22, .26], [-.22, .0]]]) fence(b, a[0], a[1], c[0], c[1], y);
    for (let i = 0; i < 9; i++) chicken(b, -.17 + r() * .34, y, .04 + r() * .19, r);
    b.shape('cyl12', V(.12, y, .12), V(.03, .02, .03), C('#a8aeb4'));
    for (let i = 0; i < 4; i++) b.shape('oct1', V(.16 + i * .02, y + .008, -.1), V(.01, .012, .008), C('#f6efe0'));
    person(b, .26, y, -.12, '#e98a5b', true);
  },
  // ---------- cultivo ----------
  silos(b, y, r) {
    [[-.15, -.12, .08, .3], [.02, -.15, .08, .3], [.18, -.1, .065, .24]].forEach(([x, z, rr, h]) => {
      b.shape('cyl12', V(x, y, z), V(rr, h, rr), C(METAL));
      for (let k = 1; k < 4; k++) b.shape('cyl12', V(x, y + h * k / 4, z), V(rr * 1.01, .004, rr * 1.01), C('#9aa0a6'));
      b.shape('cone8', V(x, y + h, z), V(rr * 1.02, .06, rr * 1.02), C('#9aa0a6'));
    });
    bar(b, V(-.08, y, .12), V(-.15, y + .32, -.08), .018, '#c8553d', .03);
    casa(b, .12, y, .15, .14, .1, .08, '#f2dba0', { flat: true, wins: 1, rot: -.3 });
    truck(b, -.17, y, .14, '#c8553d', 1.2);
  },
  tractor(b, y, r) {
    for (const [sx, sz] of SQ) b.shape('cyl6', V(-.06 + sx * .14, y, -.1 + sz * .08), V(.008, .13, .008), C('#7a5a3c'));
    b.shape('box', V(-.06, y + .13, -.1), V(.32, .01, .2), C('#a8aeb4'), { rot: E(.08, 0, 0) });
    hay(b, -.16, y, -.16); hay(b, -.1, y, -.16); hay(b, -.13, y + .062, -.16);
    // tractor
    const tx = .06, tz = .1;
    b.shape('box', V(tx, y + .03, tz), V(.06, .04, .12), C('#c8352e'));
    b.shape('box', V(tx, y + .07, tz - .03), V(.055, .055, .05), C('#c8352e'));
    b.shape('box', V(tx, y + .125, tz - .03), V(.065, .006, .06), C('#2e2e2e'));
    b.shape('cyl6', V(tx + .015, y + .07, tz + .04), V(.005, .05, .005), C('#2e2e2e'));
    for (const sd of [-1, 1]) {
      b.shape('cyl12', V(tx + sd * .04 - (sd > 0 ? 0 : .02), y + .04, tz - .035), V(.04, .02, .04), C('#2e2e2e'), { rot: E(0, 0, -Math.PI / 2) });
      b.shape('cyl12', V(tx + sd * .035 - (sd > 0 ? 0 : .012), y + .022, tz + .045), V(.022, .012, .022), C('#2e2e2e'), { rot: E(0, 0, -Math.PI / 2) });
    }
    b.shape('box', V(tx - .1, y + .02, tz + .02), V(.1, .015, .14), C('#7a5a3c'));
    person(b, .2, y, .0, '#3b6e8f', true);
    tree(b, .25, y, -.18, 1.2, r);
  },
  trapiche(b, y, r, fx) {
    b.shape('cyl12', V(0, y, 0), V(.06, .03, .06), C(STONE));
    for (const a of [0, 2.1, 4.2]) b.shape('cyl12', V(Math.cos(a) * .02, y + .03, Math.sin(a) * .02), V(.018, .07, .018), C('#7a7a7a'));
    fx.part(sb => { bar(sb, V(0, .12, 0), V(.2, .06, 0), .01, '#7a5a3c'); cow(sb, .2, 0, 0, Math.PI, () => .3); }, V(0, y, 0), 'spinY', .4);
    b.shape('cyl6', V(0, y, 0), V(.012, .13, .012), C('#7a5a3c'));
    for (let i = 0; i < 10; i++) bar(b, V(-.28 + i * .008, y + .01, .1 + (i % 3) * .01), V(-.16 + i * .008, y + .015, .14 + (i % 3) * .01), .008, '#8db450');
    b.shape('box', V(.04, y, -.24), V(.26, .05, .08), C('#b0654a'));
    for (const x of [-.04, .04, .12]) b.shape('cyl12', V(x, y + .05, -.24), V(.03, .015, .03), C('#c27a45'));
    person(b, .22, y, -.14, '#fbf6ec', true);
    return [V(.04, y + .1, -.24), V(.12, y + .1, -.24)];
  },
  huerta(b, y, r) {
    for (let i = 0; i < 6; i++) {
      const x = -.2 + (i % 3) * .14, z = -.16 + Math.floor(i / 3) * .15;
      tree(b, x, y, z, 1.3, r, '#4f8a4a');
      for (let k = 0; k < 4; k++) { const a = k * 1.7 + i; b.shape('oct1', V(x + Math.cos(a) * .06, y + .12 + (k % 2) * .03, z + Math.sin(a) * .06), V(.011, .011, .011), C(i % 2 ? '#f29a2e' : '#e8c440')); }
    }
    for (let i = 0; i < 5; i++) b.shape('box', V(.18 + (i % 2) * .05, y + Math.floor(i / 2) * .03, .18), V(.045, .028, .035), C('#c9a27a'));
    bar(b, V(.02, y, .04), V(-.04, y + .14, -.0), .012, '#9a7a56', .004);
    person(b, .06, y, .15, '#e98a5b', true); person(b, -.12, y, .2, '#7fb8e0', true);
  },
  bodega(b, y, r) {
    casa(b, -.04, y, -.1, .32, .2, .14, '#e9dcc0', { roof: '#a8aeb4', wins: 2, door: false });
    b.shape('box', V(-.04, y, .002), V(.09, .1, .006), C('#8a8f94'));
    b.shape('box', V(-.04, y, .04), V(.3, .03, .07), C(STONE));
    for (let i = 0; i < 6; i++) b.shape('oct1', V(-.15 + i * .025, y + .045, .04 + (i % 2) * .015), V(.018, .016, .014), C('#e2d2b2'));
    truck(b, .17, y, .16, '#7fb8e0', -.6);
    person(b, -.08, y + .03, .06, '#3b6e8f');
  },
  pivote(b, y, r, fx) {
    b.shape('cyl12', V(0, y, 0), V(.04, .02, .04), C(STONE));
    lattice(b, y, .03, .012, .09, '#a8aeb4', 1);
    fx.part(sb => {
      bar(sb, V(0, .09, 0), V(.34, .07, 0), .008, '#a8aeb4');
      for (let k = 1; k <= 3; k++) { const x = k * .11; for (const sd of [-1, 1]) bar(sb, V(x, .075, 0), V(x, 0, sd * .025), .005, '#a8aeb4'); sb.shape('cyl12', V(x, .01, .03), V(.012, .006, .012), C('#3a3a46'), { rot: E(Math.PI / 2, 0, 0) }); }
      for (let k = 0; k < 8; k++) sb.shape('cone6', V(.05 + k * .04, .04, 0), V(.008, .025, .008), C('#a8dbe8'));
    }, V(0, y, 0), 'spinY', .25);
    b.shape('box', V(-.22, y, .14), V(.08, .06, .07), C('#f2dba0'));
  },
  // ---------- pueblo ----------
  taqueria(b, y, r, fx) {
    b.shape('box', V(-.06, y, -.08), V(.2, .07, .08), C('#f3e6cc'));
    for (let i = 0; i < 5; i++) b.shape('box', V(-.14 + i * .04, y + .14, -.05), V(.04, .006, .11), C(i % 2 ? WHITE : '#c8352e'), { rot: E(.22, 0, 0) });
    for (const x of [-.155, .035]) bar(b, V(x, y, -.005), V(x, y + .14, -.005), .006, '#8a8f94');
    fx.part(sb => { sb.shape('cone8', V(0, 0, 0), V(.022, .07, .022), C('#c8653a'), { rot: E(Math.PI, 0, 0) }); sb.shape('cone8', V(0, -.07, 0), V(.02, .02, .02), C('#a8452a')); sb.shape('oct1', V(0, .012, 0), V(.012, .014, .012), C('#e8c440')); }, V(-.12, y + .14, -.08), 'spinY', 1.2);
    bar(b, V(-.12, y + .07, -.08), V(-.12, y + .16, -.08), .004, '#5a5a5a');
    b.shape('box', V(-.02, y + .07, -.08), V(.08, .006, .05), C('#3a3a46'));
    [[.1, .1, '#c8352e'], [-.1, .14, '#3b6e8f']].forEach(([x, z, c]) => {
      b.shape('box', V(x, y, z), V(.06, .035, .06), C(c));
      bar(b, V(x, y + .035, z), V(x, y + .12, z), .004, '#8a8f94');
      b.shape('cone8', V(x, y + .1, z), V(.07, .03, .07), C(c === '#c8352e' ? '#f6d36b' : WHITE));
      for (const sx of [-1, 1]) b.shape('cyl6', V(x + sx * .045, y, z), V(.012, .02, .012), C(c));
    });
    person(b, -.06, y, .0, '#fbf6ec'); person(b, .14, y, .06, '#e98a5b'); person(b, -.14, y, .18, '#b9e0a5');
    return [V(-.02, y + .1, -.08)];
  },
  clinica(b, y, r) {
    casa(b, -.04, y, -.1, .3, .15, .12, WHITE, { flat: true, wins: 4 });
    b.shape('box', V(-.04, y + .1, -.024), V(.302, .016, .004), C('#3a8f6a'));
    b.shape('box', V(.08, y + .13, -.1), V(.012, .04, .012), C('#3a8f6a'));
    b.shape('box', V(.08, y + .144, -.1), V(.04, .012, .012), C('#3a8f6a'));
    const ax = .12, az = .14;
    b.shape('box', V(ax, y + .008, az), V(.07, .06, .14), C(WHITE), { rot: E(0, .4, 0) });
    b.shape('box', V(ax, y + .03, az), V(.072, .012, .142), C('#3a8f6a'), { rot: E(0, .4, 0) });
    b.shape('box', V(ax, y + .068, az), V(.03, .008, .02), C('#d6332c'), { rot: E(0, .4, 0) });
    b.shape('box', V(-.16, y, .1), V(.08, .02, .025), C(WOOD));
    tree(b, -.25, y, -.12, 1.2, r); tree(b, -.22, y, .18, 1, r);
    person(b, -.16, y + .02, .085, '#c9a7e0');
  },
  bomberos(b, y, r) {
    casa(b, -.06, y, -.1, .28, .16, .13, '#e8d2b0', { flat: true, wins: 0, door: false });
    for (const x of [-.13, -.01]) b.shape('box', V(x, y, -.019), V(.09, .1, .004), C('#c8352e'));
    b.shape('box', V(.14, y, -.15), V(.07, .3, .07), C('#e8d2b0'));
    b.shape('box', V(.14, y + .3, -.15), V(.08, .015, .08), C('#c8352e'));
    const tx = -.02, tz = .12;
    b.shape('box', V(tx, y + .01, tz), V(.2, .055, .07), C('#c8352e'), { rot: E(0, .1, 0) });
    b.shape('box', V(tx + .08, y + .065, tz - .008), V(.05, .02, .06), C('#cfe6ee'), { rot: E(0, .1, 0) });
    bar(b, V(tx - .09, y + .07, tz + .01), V(tx + .06, y + .08, tz - .005), .02, '#d0d4d8', .004);
    for (const f of [-.06, .06]) for (const sd of [-1, 1]) b.shape('cyl12', V(tx + f, y + .015, tz + sd * .037), V(.016, .008, .016), C('#2e2e2e'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('cyl6', V(.2, y, .1), V(.012, .035, .012), C('#c8352e'));
    person(b, .14, y, .02, '#e8a23a');
  },
  correos(b, y, r) {
    casa(b, -.04, y, -.1, .26, .15, .13, '#f2dba0', { roof: TEJA, wins: 2 });
    b.shape('box', V(-.04, y + .09, -.022), V(.12, .02, .004), C(WHITE));
    b.shape('box', V(.16, y, .08), V(.006, .05, .006), C('#3a3a46'));
    b.shape('box', V(.16, y + .05, .08), V(.035, .045, .03), C('#3a8f6a'));
    b.shape('box', V(.16, y + .095, .08), V(.038, .006, .033), C('#2e6a4a'));
    for (let i = 0; i < 3; i++) b.shape('box', V(-.12 + i * .03, y, .06), V(.026, .02, .02), C('#c9a27a'));
    for (const z of [.13, .18]) b.shape('cyl12', V(.02, y + .016, z), V(.016, .004, .016), C('#2e2e2e'), { rot: E(Math.PI / 2, 0, 0) });
    bar(b, V(.02, y + .016, .13), V(.02, y + .016, .19), .006, '#3b6e8f');
    person(b, .02, y + .02, .16, '#3b6e8f', true);
    tree(b, -.24, y, .14, 1.2, r);
  },
  cine(b, y, r) {
    casa(b, 0, y, -.12, .3, .16, .17, '#c9a7e0', { flat: true, wins: 0 });
    b.shape('box', V(0, y + .09, -.03), V(.24, .045, .03), C(WHITE));
    for (let i = 0; i < 10; i++) b.shape('oct1', V(-.11 + i * .0245, y + .136, -.014), V(.005, .005, .005), C('#f6d36b'));
    for (const x of [-.1, .1]) b.shape('box', V(x, y + .02, -.038), V(.05, .07, .004), C(x < 0 ? '#e98a5b' : '#7fb8e0'));
    b.shape('box', V(.18, y, .06), V(.05, .07, .05), C('#c8352e'));
    b.shape('box', V(.18, y + .03, .086), V(.03, .02, .003), C('#cfe6ee'));
    [[-.02, .04], [.03, .07], [.08, .09], [.12, .1]].forEach(([x, z], i) => person(b, x, y, z, ['#f6d36b', '#e98a5b', '#7fb8e0', '#b9e0a5'][i]));
    tree(b, -.24, y, .12, 1.1, r);
  },
};
