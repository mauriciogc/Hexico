// Edificios genéricos (fase 2): construcciones que hay en todo México, no de un estado en particular.
// Cada uno se dibuja sobre la base redonda de buildBuilding (radio ~.36, piso en «y», frente hacia +z).
// fx.part(fn, pos, tipo, vel) crea una pieza que se mueve (spinZ / spinY); fx.smoke(pos) echa humo.
import { cow, fence, agave, cornLite, boat, pier, palapa, headframe, mineMouth, lettuce } from './decor-mx.js';

import { TIERRA } from './bld-tierra.js';
import { MONTE } from './bld-monte.js';
import { AGUA } from './bld-agua.js';
import { CALOR } from './bld-calor.js';
import { oficio2 } from './bld-oficio2.js';
import { C, V, E, WALL, TEJA, WOOD, DARKW, DOOR, WIN, WATER, STONE, WHITE, GREEN, METAL, UP, bar, wallRing, casa, tree, cypress, flowers, person, pond, tent, campfire, ship, SQ, SIDES, lattice } from './bld-kit.js';

const BASE = {
  // ---------- pradera ----------
  rancho(b, y, r) {
    casa(b, -.1, y, -.15, .24, .11, .09, WALL, { wins: 2 });
    for (let i = -2; i <= 2; i++) b.shape('box', V(-.1 + i * .055, y, -.075), V(.01, .06, .01), C('#e2d2b2'));
    b.shape('box', V(-.1, y + .06, -.083), V(.27, .008, .03), C(TEJA));
    const cx = .1, cz = .1, s = .12;
    for (const [a, c] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) fence(b, cx + a[0] * s, cz + a[1] * s, cx + c[0] * s, cz + c[1] * s, y);
    cow(b, .06, y, .07, .6, r); cow(b, .14, y, .14, 2.3, r); cow(b, .08, y, .16, -1.2, r);
    b.shape('box', V(.18, y, .03), V(.03, .02, .08), C('#8a8a86'));
    b.shape('box', V(.18, y + .02, .03), V(.022, .002, .07), C(WATER));
    tree(b, -.27, y, .05, 1.3, r); tree(b, .22, y, -.18, 1.1, r);
  },
  apiario(b, y, r) {
    casa(b, -.14, y, -.17, .15, .1, .08, '#e9dcc0', { roof: '#8a6c4a', wins: 1 });
    const cols = ['#fbf6ec', '#f6d36b', '#a8c8e0', '#fbf6ec', '#f4c6c6', '#f6d36b'];
    [[-.03, -.04], [.08, -.06], [.19, -.02], [-.07, .1], [.05, .1], [.17, .13]].forEach(([x, z], i) => {
      const rot = (r() - .5) * .4, R = E(0, rot, 0);
      b.shape('box', V(x, y, z), V(.05, .016, .045), C('#6e5640'), { rot: R });
      b.shape('box', V(x, y + .016, z), V(.045, .032, .04), C(cols[i]), { rot: R });
      b.shape('box', V(x, y + .048, z), V(.045, .022, .04), C(cols[(i + 2) % 6]), { rot: R });
      b.shape('box', V(x, y + .07, z), V(.052, .008, .047), C('#8a8a86'), { rot: R });
    });
    flowers(b, y, r, 30, ['#b48ad6', '#f6d36b', '#fbf6ec', '#e98aa8'], .35, (x, z) => z > .16 || x < -.15 || Math.hypot(x, z) > .27);
    person(b, -.13, y, .02, '#fbf6ec', true);
  },
  estacion(b, y, r) {
    for (const z of [.13, .19]) bar(b, V(-.32, y + .006, z), V(.32, y + .006, z), .008, '#6a6a70');
    for (let x = -.3; x <= .3; x += .06) b.shape('box', V(x, y, .16), V(.018, .006, .1), C('#7a5a3c'));
    b.shape('box', V(-.03, y, .04), V(.5, .022, .11), C('#d9cfbd'));
    casa(b, -.05, y + .022, -.08, .24, .13, .11, '#f2d7a0', { wins: 4 });
    b.shape('box', V(-.05, y + .1, -.01), V(.28, .008, .05), C(TEJA), { rot: E(.25, 0, 0) });
    b.shape('cyl12', V(.14, y + .1, -.01), V(.016, .004, .016), C(WHITE), { rot: E(Math.PI / 2, 0, 0) });
    // locomotora
    const lx = .1, lz = .16, ly = y + .012;
    b.shape('box', V(lx, ly, lz), V(.2, .016, .06), C('#3a3a46'));
    b.shape('cyl12', V(lx - .02, ly + .045, lz), V(.032, .13, .032), C('#2f4f46'), { rot: E(0, 0, -Math.PI / 2) });
    b.shape('box', V(lx - .07, ly + .016, lz), V(.06, .08, .065), C('#7a3b2e'));
    b.shape('box', V(lx - .07, ly + .096, lz), V(.075, .01, .075), C('#3a3a46'));
    b.shape('cyl6', V(lx + .08, ly + .07, lz), V(.012, .045, .012), C('#3a3a46'));
    b.shape('cone6', V(lx + .08, ly + .115, lz), V(.02, .015, .02), C('#3a3a46'), { rot: E(Math.PI, 0, 0) });
    for (const x of [-.06, 0, .06]) for (const s of [-1, 1]) b.shape('cyl12', V(lx + x, ly + .016, lz + s * .034), V(.02, .008, .02), C('#c8352e'), { rot: E(Math.PI / 2, 0, 0) });
    return [V(lx + .08, ly + .13, lz)];
  },
  cancha(b, y, r) {
    b.shape('box', V(0, y, .03), V(.48, .006, .3), C('#7fb36a'));
    const L = (x0, z0, x1, z1) => bar(b, V(x0, y + .007, z0), V(x1, y + .007, z1), .008, WHITE, .002);
    L(-.22, -.12, .22, -.12); L(-.22, .18, .22, .18); L(-.22, -.12, -.22, .18); L(.22, -.12, .22, .18); L(0, -.12, 0, .18);
    wallRing(b, 0, y + .006, .03, .05, 10, .002, .008, WHITE);
    for (const s of [-1, 1]) {
      const x = s * .225;
      for (const z of [-.01, .07]) bar(b, V(x, y, z), V(x, y + .05, z), .006, WHITE);
      bar(b, V(x, y + .05, -.013), V(x, y + .05, .073), .006, WHITE);
    }
    for (let i = 0; i < 3; i++) b.shape('box', V(0, y, -.17 - i * .035), V(.4, .02 + i * .02, .035), C(['#c9b49a', '#b8a386', '#a8927a'][i]));
    [[-.1, .0, '#c8352e'], [-.05, .1, '#c8352e'], [.08, .05, '#3b6e8f'], [.13, -.04, '#3b6e8f']].forEach(([x, z, c]) => person(b, x, y + .006, z, c));
    b.shape('oct1', V(.02, y + .016, .03), V(.009, .009, .009), C(WHITE));
    tree(b, .27, y, -.16, 1.1, r); tree(b, -.28, y, -.12, 1.2, r);
  },
  papalote(b, y, r, fx) {
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(b, V(sx * .065, y, sz * .065), V(sx * .014, y + .4, sz * .014), .01, '#8a8f94');
    for (const h of [.12, .24, .34]) { const k = .065 - (h / .4) * .051; for (const [a, c] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) bar(b, V(a[0] * k, y + h, a[1] * k), V(c[0] * k, y + h, c[1] * k), .006, '#8a8f94'); }
    b.shape('box', V(0, y + .4, -.015), V(.03, .03, .05), C('#8a8f94'));
    bar(b, V(0, y + .415, -.02), V(0, y + .415, -.13), .006, '#8a8f94');
    b.shape('box', V(0, y + .38, -.14), V(.004, .07, .07), C('#c8352e'));
    fx.part(sb => {
      for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; bar(sb, V(Math.cos(a) * .02, Math.sin(a) * .02, 0), V(Math.cos(a) * .1, Math.sin(a) * .1, 0), .026, '#dfe3e6', .004); }
      sb.shape('cyl12', V(0, 0, -.01), V(.022, .025, .022), C('#c8352e'), { rot: E(Math.PI / 2, 0, 0) });
    }, V(0, y + .415, .015), 'spinZ', 2.4);
    b.shape('cyl12', V(.19, y, .1), V(.1, .07, .1), C(METAL));
    b.shape('cyl12', V(.19, y + .062, .1), V(.09, .006, .09), C(WATER));
    b.shape('box', V(.06, y, .22), V(.14, .025, .04), C('#8a8a86'));
    cow(b, .02, y, .27, 0, r, true); cow(b, -.15, y, .18, 2.2, r);
    agave(b, -.25, y, -.1, 1, r);
  },
  lienzo(b, y, r) {
    const cx = .07;
    b.shape('cyl12', V(cx, y - .014, 0), V(.21, .02, .21), C('#e4cf9e'));
    wallRing(b, cx, y, 0, .21, 16, .05, .014, '#f3e6cc', Math.PI * .1, Math.PI * 1.9);
    wallRing(b, cx, y + .05, 0, .21, 16, .008, .018, TEJA, Math.PI * .1, Math.PI * 1.9);
    for (const z of [-.05, .05]) b.shape('box', V(-.24, y, z), V(.22, .05, .014), C('#f3e6cc'));
    b.shape('box', V(-.24, y - .012, 0), V(.22, .016, .1), C('#e4cf9e'));
    for (let i = 0; i < 3; i++) wallRing(b, cx, y, 0, .235 + i * .03, 8, .06 + i * .025, .03, ['#c9b49a', '#b8a386', '#a8927a'][i], -Math.PI * .85, -Math.PI * .15);
    for (let i = 0; i < 5; i++) { const a = -Math.PI * (.8 - i * .15); b.shape('box', V(cx + Math.cos(a) * .27, y + .13, Math.sin(a) * .27), V(.08, .006, .06), C(i % 2 ? WHITE : TEJA), { rot: E(.3, -a - Math.PI / 2, 0) }); }
    cow(b, .1, y, .04, .9, r, true); person(b, .1, y + .045, .04, '#fbf6ec', true);
    cow(b, -.02, y, -.05, 2.6, r);
  },
  // ---------- bosque y montaña ----------
  cabana(b, y, r, fx) {
    casa(b, -.05, y, -.05, .2, .15, .1, '#9a6a44', { roof: '#5a4a3a', wins: 2 });
    for (let i = 1; i < 5; i++) b.shape('box', V(-.05, y + i * .02, .027), V(.202, .004, .002), C('#6e4a30'));
    b.shape('box', V(.04, y, -.1), V(.04, .17, .04), C(STONE));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) b.shape('cyl6', V(.14, y + .012 + i * .022, .08 + (j - (2 - i) / 2) * .024), V(.012, .09, .012), C(j % 2 ? '#b08a5e' : '#a07a50'), { rot: E(0, 0, Math.PI / 2) });
    b.shape('cyl6', V(-.12, y, .12), V(.03, .03, .03), C('#a07a50'));
    bar(b, V(-.12, y + .03, .12), V(-.09, y + .08, .13), .006, '#7a5a3c');
    return [V(.04, y + .2, -.1)];
  },
  torreVigia(b, y, r) {
    const H = .4;
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(b, V(sx * .08, y, sz * .08), V(sx * .045, y + H, sz * .045), .012, '#7a5a3c');
    for (const h of [.13, .26]) { const k = .08 - (h / H) * .035; bar(b, V(-k, y + h, k), V(k, y + h - .13, k), .006, '#7a5a3c'); bar(b, V(k, y + h, -k), V(k, y + h - .13, k), .006, '#7a5a3c'); }
    b.shape('box', V(0, y + H, 0), V(.13, .012, .13), C('#7a5a3c'));
    b.shape('box', V(0, y + H + .012, 0), V(.1, .03, .1), C('#e9dcc0'));
    b.shape('box', V(0, y + H + .042, 0), V(.104, .034, .104), C('#cfe6ee'));
    b.shape('cone4', V(0, y + H + .076, 0), V(.1, .07, .1), C('#5a6e4a'));
    bar(b, V(0, y + H + .146, 0), V(0, y + H + .2, 0), .004, '#5a4632');
    b.shape('box', V(.002, y + H + .17, 0), V(.004, .025, .04), C(TEJA), { rot: E(0, Math.PI / 2, 0) });
    for (let i = 0; i < 4; i++) bar(b, V(i % 2 ? .07 : -.07, y + i * .1, .1), V(i % 2 ? -.07 : .07, y + (i + 1) * .1, .1), .01, '#8a6a4a', .03);
  },
  refugio(b, y, r, fx) {
    const yb = y + .05;
    b.shape('box', V(0, y, 0), V(.26, .05, .2), C('#9a9288'));
    b.gable(0, yb, 0, .27, .22, .2, C('#f4f7fa'), Math.PI / 2);
    b.tri(V(-.11, yb, .101), V(.11, yb, .101), V(0, yb + .19, .101), C('#8a5a3a'), V(0, 0, 1));
    b.shape('box', V(0, yb + .04, .104), V(.05, .06, .004), C('#ffe8a3'));
    b.shape('box', V(0, y, .101), V(.035, .045, .004), C(DOOR));
    b.shape('box', V(.07, yb + .1, -.05), V(.035, .12, .035), C(STONE));
    for (const [x, z, s] of [[-.22, .12, .07], [.2, .16, .06], [-.18, -.18, .08], [.24, -.08, .05]]) b.shape('ico1', V(x, y, z), V(s, s * .5, s), C('#f4f7fa'));
    for (const dx of [0, .02]) bar(b, V(.16 + dx, y, .05), V(.14 + dx, y + .16, .1), .008, '#c8352e', .003);
    return [V(.07, yb + .24, -.05)];
  },
  // ---------- cultivo ----------
  troje(b, y, r) {
    b.shape('box', V(-.04, y, -.06), V(.2, .03, .2), C(STONE));
    b.shape('box', V(-.04, y + .03, -.06), V(.16, .13, .16), C('#8a5a3a'));
    for (let i = 1; i < 6; i++) b.shape('box', V(-.04, y + .03 + i * .022, .021), V(.162, .003, .003), C('#6e4430'));
    b.shape('box', V(-.04, y + .03, .022), V(.04, .08, .004), C('#4a2e1e'));
    b.shape('cone4', V(-.04, y + .16, -.06), V(.18, .17, .18), C('#6e5040'));
    b.shape('box', V(-.04, y + .16, .05), V(.2, .01, .06), C('#6e5040'), { rot: E(.4, 0, 0) });
    for (let i = 0; i < 9; i++) b.shape('oct1', V(.1 + (i % 3) * .025, y + .012 + Math.floor(i / 3) * .016, .1 + (i % 2) * .02), V(.02, .011, .011), C(['#f2cf5b', '#e8a23a', '#f6dc7a'][i % 3]), { rot: E(0, r() * 3, 0) });
    for (let i = 0; i < 9; i++) { const a = -1.2 + i * .35; cornLite(b, Math.cos(a) * .3, y, Math.sin(a) * .3, 1, r); }
  },
  invernadero(b, y, r) {
    for (const z of [-.12, .06]) {
      b.shape('cyl12', V(-.2, y - .02, z), V(.085, .36, .085), C('#e2efe9'), { rot: E(0, 0, -Math.PI / 2) });
      for (let i = 0; i < 5; i++) b.shape('cyl12', V(-.205 + i * .0925, y - .02, z), V(.088, .008, .088), C(WHITE), { rot: E(0, 0, -Math.PI / 2) });
      b.shape('box', V(.162, y, z), V(.004, .05, .03), C('#cfe6ee'));
    }
    for (let i = 0; i < 12; i++) lettuce(b, -.2 + (i % 6) * .07, y, .2 + Math.floor(i / 6) * .06, 1, r);
    b.shape('cyl12', V(.24, y, -.18), V(.05, .1, .05), C('#2e2e2e'));
    person(b, .2, y, .16, '#e98a5b', true);
  },
  tortilleria(b, y, r, fx) {
    casa(b, -.04, y, -.07, .24, .16, .12, '#f6d36b', { flat: true, wins: 2 });
    b.shape('box', V(-.04, y + .09, .012), V(.18, .03, .006), C('#c8352e'));
    b.shape('box', V(-.04, y + .098, .016), V(.14, .012, .004), C(WHITE));
    for (let i = 0; i < 5; i++) b.shape('box', V(-.12 + i * .04, y + .075, .03), V(.04, .006, .05), C(i % 2 ? WHITE : '#3a8f6a'), { rot: E(.45, 0, 0) });
    b.shape('cyl12', V(-.12, y + .125, -.1), V(.025, .08, .025), C(WHITE), { rot: E(0, 0, -Math.PI / 2) });
    b.shape('box', V(.04, y + .12, -.12), V(.03, .07, .03), C('#8a8a86'));
    for (let i = 0; i < 4; i++) b.shape('oct1', V(.14 + (i % 2) * .04, y + .025, .06 + Math.floor(i / 2) * .045), V(.022, .025, .02), C('#e2d2b2'));
    person(b, -.04, y, .12, '#c9a7e0'); person(b, .03, y, .14, '#7fb8e0');
    b.shape('box', V(-.21, y, .1), V(.025, .035, .03), C('#4a7a4a'));
    tree(b, .22, y, -.14, 1.2, r);
    return [V(.04, y + .2, -.12)];
  },
  noria(b, y, r, fx) {
    b.shape('cyl12', V(0, y, 0), V(.075, .045, .075), C(STONE));
    b.shape('cyl12', V(0, y + .04, 0), V(.06, .006, .06), C(WATER));
    for (const x of [-.06, .06]) bar(b, V(x, y + .04, 0), V(x, y + .17, 0), .012, '#7a5a3c');
    fx.part(sb => {
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, n = a + Math.PI / 5; for (const z of [-.02, .02]) bar(sb, V(Math.cos(a) * .08, Math.sin(a) * .08, z), V(Math.cos(n) * .08, Math.sin(n) * .08, z), .008, WOOD); bar(sb, V(0, 0, 0), V(Math.cos(a) * .08, Math.sin(a) * .08, 0), .006, WOOD); sb.shape('box', V(Math.cos(a) * .085, Math.sin(a) * .085 - .01, 0), V(.02, .02, .03), C('#c27a45')); }
    }, V(0, y + .14, 0), 'spinZ', .9);
    b.shape('cyl12', V(0, y + .14, -.06), V(.008, .12, .008), C('#5a4632'), { rot: E(Math.PI / 2, 0, 0) });
    fx.part(sb => { bar(sb, V(0, .17, 0), V(.19, .07, 0), .01, '#7a5a3c'); cow(sb, .19, 0, 0, Math.PI, () => .5, true); }, V(0, y, 0), 'spinY', .5);
    b.shape('cyl6', V(0, y, 0), V(.02, .17, .02), C('#7a5a3c'));
    b.shape('box', V(.2, y - .002, -.1), V(.24, .01, .03), C(WATER), { rot: E(0, -.6, 0) });
    for (let i = 0; i < 10; i++) { const a = 1.9 + i * .38; cornLite(b, Math.cos(a) * .31, y, Math.sin(a) * .31, 1, r); }
  },
  // ---------- agua ----------
  muelle(b, y, r) {
    b.shape('cyl12', V(.02, y - .016, -.17), V(.26, .022, .17), C(WATER));
    pier(b, .04, .0, .04, -.3, y + .03, y - .02);
    casa(b, -.15, y + .03, .07, .16, .13, .09, '#7fb8e0', { roof: '#d9b36a', wins: 1 });
    for (const [x, z] of [[-.22, .01], [-.08, .01], [-.22, .13], [-.08, .13]]) b.shape('cyl6', V(x, y, z), V(.008, .03, .008), C('#7a5a3c'));
    boat(b, .14, y + .008, -.2, .3, '#e98a5b'); boat(b, -.1, y + .008, -.22, -.25, '#f6d36b');
    for (const x of [.14, .26]) bar(b, V(x, y, .12), V(x, y + .1, .12), .008, '#7a5a3c');
    b.shape('box', V(.2, y + .03, .12), V(.12, .07, .004), C('#4a6a6a'));
    for (let i = 0; i < 3; i++) b.shape('box', V(.1 + i * .035, y + .03, -.03), V(.03, .02, .02), C('#b08a5e'));
    person(b, .04, y + .03, -.22, '#c8352e', true);
    palapa(b, .24, y, -.02, 1.2);
  },
  ruedaAgua(b, y, r, fx) {
    for (const s of [-1, 1]) b.shape('box', V(0, y - .006, .17 + s * .045), V(.62, .03, .02), C(STONE));
    b.shape('box', V(0, y - .012, .17), V(.62, .02, .07), C(WATER));
    casa(b, 0, y, -.07, .26, .18, .16, '#d9cbb3', { wins: 2, door: false });
    b.shape('box', V(-.08, y, .022), V(.034, .06, .004), C(DOOR));
    b.shape('cyl12', V(0, y + .11, .02), V(.012, .15, .012), C('#4a3a2e'), { rot: E(Math.PI / 2, 0, 0) });
    fx.part(sb => {
      const R = .11, n = 12;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, a2 = a + Math.PI * 2 / n;
        for (const z of [-.028, .028]) bar(sb, V(Math.cos(a) * R, Math.sin(a) * R, z), V(Math.cos(a2) * R, Math.sin(a2) * R, z), .012, '#7a5a3c');
        bar(sb, V(Math.cos(a) * .02, Math.sin(a) * .02, 0), V(Math.cos(a) * R * 1.1, Math.sin(a) * R * 1.1, 0), .008, WOOD, .06);
      }
      sb.shape('cyl12', V(0, 0, -.035), V(.025, .07, .025), C('#4a3a2e'), { rot: E(Math.PI / 2, 0, 0) });
    }, V(0, y + .11, .17), 'spinZ', .8);
  },
  acueducto(b, y, r) {
    const S = '#d4c0a0';
    for (const x of [-.27, -.09, .09, .27]) b.shape('box', V(x, y, -.04), V(.045, .17, .07), C(S));
    b.shape('box', V(0, y + .17, -.04), V(.62, .04, .075), C(S));
    b.shape('box', V(0, y + .21, -.04), V(.62, .006, .03), C(WATER));
    for (const s of [-1, 1]) b.shape('box', V(0, y + .21, -.04 + s * .025), V(.62, .014, .012), C(S));
    for (const cx of [-.18, 0, .18]) for (const s of [-1, 1]) b.shape('box', V(cx + s * .055, y + .135, -.04), V(.05, .05, .07), C(S), { rot: E(0, 0, s * Math.PI / 4) });
    b.shape('cyl12', V(.05, y, .17), V(.1, .04, .1), C(S));
    b.shape('cyl12', V(.05, y + .036, .17), V(.085, .006, .085), C(WATER));
    b.shape('cyl6', V(.05, y + .04, .17), V(.014, .07, .014), C(S));
    b.shape('oct1', V(.05, y + .11, .17), V(.02, .012, .02), C(S));
    person(b, -.12, y, .16, '#f4a6b8'); tree(b, -.25, y, .17, 1.1, r); tree(b, .26, y, .16, 1, r);
  },
  // ---------- pueblo ----------
  tiendita(b, y, r) {
    casa(b, -.04, y, -.06, .22, .16, .12, '#7fb8e0', { flat: true, wins: 2 });
    b.shape('box', V(-.04, y + .085, .021), V(.22, .03, .006), C('#c8352e'));
    b.shape('box', V(-.04, y + .093, .025), V(.15, .012, .004), C('#f6d36b'));
    b.shape('cyl12', V(.03, y + .134, -.1), V(.03, .05, .03), C('#2e2e2e'));
    b.shape('cyl12', V(.03, y + .184, -.1), V(.033, .008, .033), C('#2e2e2e'));
    for (let i = 0; i < 6; i++) b.shape('box', V(.1 + (i % 2) * .045, y + Math.floor(i / 2) * .022, .06), V(.04, .02, .035), C(['#c8352e', '#f6d36b', '#3a8f6a'][Math.floor(i / 2)]));
    b.shape('box', V(-.13, y, .09), V(.08, .02, .025), C(WOOD));
    person(b, -.1, y, .11, '#e98a5b'); person(b, -.15, y + .02, .085, '#b9e0a5');
    tree(b, -.24, y, -.14, 1.1, r);
    b.shape('box', V(.18, y, -.12), V(.06, .1, .05), C('#e8e8ea'));
  },
  panaderia(b, y, r, fx) {
    casa(b, -.06, y, -.06, .22, .15, .11, '#f4a6b8', { wins: 2 });
    b.shape('box', V(-.06, y + .085, .018), V(.14, .025, .006), C('#fbf4e6'));
    b.shape('oct1', V(.17, y, -.04), V(.075, .07, .075), C('#c98a5a'));
    b.shape('box', V(.17, y, .03), V(.035, .03, .006), C('#2e2622'));
    b.shape('cyl6', V(.17, y + .06, -.06), V(.012, .035, .012), C('#a86a4a'));
    b.shape('cyl12', V(.06, y, .13), V(.045, .02, .045), C('#a87a4a'));
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; b.shape('oct1', V(.06 + Math.cos(a) * .022, y + .024, .13 + Math.sin(a) * .022), V(.016, .01, .016), C(i % 2 ? '#d9a05b' : '#f2c27a')); }
    for (let i = 0; i < 6; i++) b.shape('cyl6', V(.1 + (i % 3) * .03, y + .1 + Math.floor(i / 3) * .03, .1), V(.012, .06, .012), C('#a07a50'), { rot: E(0, 0, Math.PI / 2) });
    person(b, -.03, y, .12, '#fbf6ec');
    tree(b, -.25, y, .1, 1.1, r);
    return [V(.17, y + .1, -.06)];
  },
  escuela(b, y, r) {
    casa(b, -.02, y, -.15, .34, .1, .1, '#f2dba0', { flat: true, wins: 6 });
    b.shape('box', V(-.02, y + .05, -.098), V(.342, .012, .004), C('#3a8f6a'));
    casa(b, -.2, y, .02, .1, .2, .1, '#f2dba0', { flat: true, wins: 0, door: false, rot: Math.PI / 2 });
    b.shape('box', V(.05, y, .07), V(.3, .006, .2), C('#d9d2c4'));
    for (const z of [-.02, .16]) bar(b, V(-.08, y + .007, z), V(.18, y + .007, z), .006, WHITE, .002);
    bar(b, V(.22, y, .15), V(.22, y + .32, .15), .007, '#d0d4d8');
    ['#3a8f4a', '#fbf6ec', '#c8352e'].forEach((c, i) => b.shape('box', V(.235 + i * .022, y + .27, .15), V(.022, .05, .003), C(c)));
    for (let i = 0; i < 5; i++) person(b, -.02 + (i % 3) * .06, y + .006, .06 + Math.floor(i / 3) * .05, ['#fbf6ec', '#7fb8e0', '#fbf6ec', '#c8352e', '#fbf6ec'][i]);
    tree(b, .25, y, -.14, 1.2, r);
  },
  panteon(b, y, r) {
    const W = '#efe4cf', w = .25, d = .2;
    for (const [x0, z0, x1, z1] of [[-w, -d, w, -d], [w, -d, w, d], [-w, -d, -w, d], [-w, d, -.04, d], [.04, d, w, d]]) bar(b, V(x0, y + .02, z0), V(x1, y + .02, z1), .045, W, .016);
    for (const s of [-1, 1]) b.shape('box', V(s * .045, y, d), V(.025, .1, .025), C(W));
    b.shape('box', V(0, y + .1, d), V(.115, .02, .025), C(W));
    for (let i = 0; i < 9; i++) {
      const x = -.15 + (i % 3) * .13, z = -.12 + Math.floor(i / 3) * .1;
      b.shape('box', V(x, y, z), V(.06, .015, .035), C(i % 2 ? '#e0dcd4' : '#cfc8bc'));
      b.shape('box', V(x, y + .015, z - .02), V(.01, .055, .01), C(i % 3 ? '#efe9de' : '#5a4632'));
      b.shape('box', V(x, y + .05, z - .02), V(.035, .01, .01), C(i % 3 ? '#efe9de' : '#5a4632'));
      b.shape('oct1', V(x + .02, y + .02, z + .01), V(.012, .01, .012), C(i % 2 ? '#e8833a' : '#b48ad6'));
    }
    cypress(b, -.2, y, -.15, 1); cypress(b, .2, y, -.15, 1.1); cypress(b, .2, y, .14, .9);
  },
  tanque(b, y, r) {
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(b, V(sx * .08, y, sz * .08), V(sx * .06, y + .3, sz * .06), .012, '#8a9aa4');
    for (const h of [.1, .2]) { const k = .08 - h / .3 * .02; for (const [a, c] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) bar(b, V(a[0] * k, y + h, a[1] * k), V(c[0] * k, y + h, c[1] * k), .006, '#8a9aa4'); }
    b.shape('cyl12', V(0, y + .3, 0), V(.11, .1, .11), C('#a8d0dc'));
    b.shape('cyl12', V(0, y + .34, 0), V(.112, .025, .112), C(WHITE));
    b.shape('cone8', V(0, y + .4, 0), V(.115, .05, .115), C('#7a9aa8'));
    bar(b, V(.0, y, .11), V(0, y + .3, .115), .02, '#6a7a84', .004);
    casa(b, .2, y, .15, .1, .08, .07, '#e9dcc0', { flat: true, wins: 0, rot: -.5 });
    b.shape('cyl6', V(.1, y + .005, .1), V(.008, .1, .008), C('#6a7a84'), { rot: E(0, 0, -Math.PI / 2) });
    tree(b, -.22, y, .12, 1.2, r); tree(b, -.2, y, -.18, 1, r);
  },
  // ---------- desierto ----------
  mina(b, y, r) {
    b.shape('ico1', V(-.1, y - .03, -.2), V(.15, .12, .11), C('#a8927a'), { jitter: .1, rand: r });
    mineMouth(b, -.08, y + .01, -.1, 1.6, 0);
    headframe(b, .16, y, -.12, 1.8, 0);
    for (const x of [-.1, -.06]) bar(b, V(x, y + .004, -.07), V(x, y + .004, .3), .006, '#6a6a70');
    for (let z = -.06; z < .3; z += .045) b.shape('box', V(-.08, y, z), V(.07, .005, .012), C('#7a5a3c'));
    b.shape('box', V(-.08, y + .012, .14), V(.06, .04, .08), C('#6a6a70'));
    for (let i = 0; i < 3; i++) b.shape('ico0', V(-.09 + i * .012, y + .055, .13 + (i % 2) * .02), V(.018, .014, .018), C('#8a7a66'));
    for (const [x, z, s] of [[.14, .14, .05], [.21, .07, .035], [.08, .22, .03]]) b.shape('ico0', V(x, y, z), V(s, s * .7, s), C('#9a8a76'));
    casa(b, .17, y, .21, .1, .08, .07, '#c9a27a', { roof: '#8a8f94', wins: 0, rot: -.4 });
    person(b, .05, y, .05, '#e98a5b', true);
  },
  palenque(b, y, r, fx) {
    b.shape('ico1', V(-.16, y - .01, -.1), V(.1, .05, .1), C('#8a6a4a'));
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; b.shape('ico0', V(-.16 + Math.cos(a) * .05, y + .03, -.1 + Math.sin(a) * .05), V(.02, .015, .02), C('#9a9288')); }
    const tx = .1, tz = .05;
    b.shape('cyl12', V(tx, y, tz), V(.14, .02, .14), C('#9a9288'));
    b.shape('cyl12', V(tx, y + .016, tz), V(.115, .006, .115), C('#c9b07a'));
    b.shape('cyl6', V(tx, y, tz), V(.016, .1, .016), C('#7a5a3c'));
    fx.part(sb => {
      bar(sb, V(0, .085, 0), V(.17, .06, 0), .01, '#7a5a3c');
      sb.shape('cyl12', V(.08, .045, -.012), V(.045, .024, .045), C('#a8a49c'), { rot: E(Math.PI / 2, 0, 0) });
      cow(sb, .19, 0, 0, Math.PI, () => .1, true);
    }, V(tx, y, tz), 'spinY', .45);
    palapa(b, -.15, y, .15, 1.6);
    b.shape('cyl12', V(-.15, y, .15), V(.035, .05, .035), C('#c27a45'));
    b.shape('cone8', V(-.15, y + .05, .15), V(.035, .03, .035), C('#c27a45'));
    for (const [x, z] of [[-.27, .05], [-.04, .24]]) b.shape('cyl12', V(x, y, z), V(.028, .06, .028), C('#8a5a3a'));
    for (const [x, z] of [[.26, -.12], [.1, -.25], [-.02, -.18], [-.3, -.08], [.28, .16]]) agave(b, x, y, z, 1.1, r);
    return [V(-.16, y + .06, -.1)];
  },
  ladrillera(b, y, r, fx) {
    b.shape('box', V(-.12, y, -.1), V(.18, .12, .16), C('#b0654a'));
    b.shape('box', V(-.12, y + .12, -.1), V(.15, .02, .13), C('#8a4a36'));
    b.shape('box', V(-.12, y, -.018), V(.05, .05, .006), C('#2e2622'));
    for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) b.shape('box', V(.08 + i * .07, y + k * .03, -.15), V(.055, .03, .09), C(k ? '#c8704e' : '#b8603e'));
    for (let i = 0; i < 15; i++) b.shape('box', V(-.16 + (i % 5) * .06, y, .1 + Math.floor(i / 5) * .055), V(.045, .01, .03), C('#d48a68'));
    for (const [x, z] of [[.14, -.04], [.26, -.04], [.14, .06], [.26, .06]]) b.shape('cyl6', V(x, y, z), V(.006, .09, .006), C('#7a5a3c'));
    b.shape('box', V(.2, y + .09, .01), V(.15, .006, .13), C('#a8aeb4'), { rot: E(0, 0, .08) });
    person(b, .2, y, .01, '#fbf6ec', true);
    agave(b, -.28, y, .02, 1, r);
    return [V(-.12, y + .16, -.1)];
  },
};

export const BUILDERS = { ...BASE, ...TIERRA, ...MONTE, ...AGUA, ...CALOR };
// oficios grandes (evolución del oficio, bld-oficio2.js): usan a los de arriba como base
Object.assign(BUILDERS, oficio2(BUILDERS));

// fichas para el catálogo: grupo, loseta donde se muestra y [clave, nombre, descripción con propuesta de puntos]
// (las reglas finales van en engine.js cuando se aprueben)
const HALF = (a, b2, n = 3) => [...Array(6)].map((_, k) => (k < 6 - n ? a : b2));
export const GENERIC = [
  ['Pradera', Array(6).fill('grass'), [
    ['rancho', 'Rancho', 'Casa larga con portal, corral y vacas. Propuesta: +3 por cada orilla de pradera alrededor.'],
    ['caballeriza', 'Caballeriza', 'Establo de puertas partidas, potrero con caballos y pacas. Propuesta: +3 por pradera; +6 si hay un lienzo cerca.'],
    ['gallinero', 'Gallinero', 'Casita en zancos con rampa, gallinas sueltas y huevos. Propuesta: +3 por pradera y +2 por cultivo alrededor.'],
    ['apiario', 'Apiario', 'Cajas de colmenas de colores entre flores. Propuesta: +2 por pradera y +2 por bosque alrededor.'],
    ['papalote', 'Papalote', 'Molino de viento de rancho que saca agua: el rehilete gira. Propuesta: +3 por pradera o desierto alrededor.'],
    ['lienzo', 'Lienzo charro', 'Ruedo con su callejón, gradas y un charro a caballo. Propuesta: +12 por cada rancho a dos losetas.'],
    ['estacion', 'Estación de tren', 'Andén, vías y una locomotora echando humo. Propuesta: +6 por cada pueblo a dos losetas.'],
    ['cancha', 'Cancha', 'Cancha de fútbol con porterías, gradas y jugadores. Propuesta: +10 si toca dos pueblos.'],
    ['feria', 'Feria', 'Rueda de la fortuna y carrusel que giran, y puestos con toldo. Propuesta: +5 por cada edificio vecino.'],
    ['globos', 'Globos aerostáticos', 'Tres globos que suben y bajan y uno inflándose en el pasto. Propuesta: +2 por cada loseta a dos de distancia.'],
  ]],
  ['Bosque', Array(6).fill('forest'), [
    ['cabana', 'Cabaña del leñador', 'Cabaña de troncos con leña apilada y humo en la chimenea. Propuesta: +4 por bosque alrededor.'],
    ['torreVigia', 'Torre de vigía', 'Torre forestal de madera con escalera y caseta. Propuesta: +2 por bosque a dos losetas.'],
    ['campamento', 'Campamento', 'Casas de campaña, fogata con humo y troncos para sentarse. Propuesta: +3 por bosque y +3 si toca agua.'],
    ['tirolesa', 'Tirolesa', 'Torre alta, cable y alguien deslizándose hasta la plataforma. Propuesta: +4 por bosque; +6 si toca cerro.'],
    ['vivero', 'Vivero forestal', 'Arbolitos en bolsas bajo malla sombra. Propuesta: +2 por bosque; convierte una pradera vecina en bosque.'],
    ['carbonera', 'Carbonera', 'Horno de tierra que humea, leña y costales de carbón. Propuesta: +4 por bosque alrededor.'],
    ['casaArbol', 'Casa del árbol', 'Casita en un árbol grande con escalera y columpio. Propuesta: +8 fijos, +2 por bosque.'],
    ['truchas', 'Criadero de truchas', 'Tres estanques de piedra con truchas y un restaurante. Propuesta: +3 por bosque y +4 por agua alrededor.'],
    ['mirador', 'Mirador', 'Terraza de madera en una peña, con barandal y telescopio. Propuesta: +1 por cada loseta a dos de distancia.'],
    ['ermita', 'Ermita', 'Capillita en el claro con veladoras y cruz. Propuesta: +6 fijos, +3 por pueblo cerca.'],
  ]],
  ['Nieve', Array(6).fill('snow'), [
    ['refugio', 'Refugio de montaña', 'Casita de techo empinado con nieve y humo. Propuesta: +5 por nieve alrededor.'],
    ['observatorio', 'Observatorio', 'Dos cúpulas blancas con la ranura abierta y una antena. Propuesta: +10 si está en lo más alto (nieve o cerro alrededor).'],
    ['teleferico', 'Teleférico', 'Estación, torre y cabinas rojas colgando del cable. Propuesta: +4 por nieve y +4 por cerro alrededor.'],
    ['meteorologica', 'Estación meteorológica', 'Caseta blanca, veleta y anemómetro que gira. Propuesta: +3 por nieve alrededor.'],
    ['campamentoBase', 'Campamento base', 'Casas de campaña, banderines de colores y mochilas. Propuesta: +4 por nieve; +5 si hay cumbre cerca.'],
    ['cruzCumbre', 'Cruz de la cumbre', 'Cruz de madera en las piedras y alpinistas con cuerda. Propuesta: +12 si todas las orillas son nieve o cerro.'],
    ['antena', 'Antena repetidora', 'Torre roja y blanca con platos y caseta. Propuesta: +2 por cada edificio a dos losetas.'],
    ['puestoAtole', 'Puesto de atole', 'Lona azul, olla de barro con humo, comal y muñeco de nieve. Propuesta: +3 por nieve y +3 por pueblo cerca.'],
    ['neveros', 'Neveros', 'Pozo de nieve con bloques de hielo y un burro cargado (los que bajaban hielo de los volcanes). Propuesta: +4 por nieve.'],
    ['trineos', 'Pista de trineos', 'Bajada de nieve con trineos de colores y muñecos de nieve. Propuesta: +3 por nieve y +2 por pueblo cerca.'],
  ]],
  ['Cerro y volcán', Array(6).fill('hill'), [
    ['mina', 'Mina', 'Bocamina en el cerro, castillete, vías y carrito con mineral. Propuesta: +5 por cerro alrededor.'],
    ['cantera', 'Cantera', 'Paredón cortado en escalones, bloques y una grúa. Propuesta: +4 por cerro; da +2 a cada pueblo vecino.'],
    ['cabras', 'Corral de cabras', 'Corral de piedra, cabras de colores, pastor y su perro. Propuesta: +3 por cerro y +2 por pradera.'],
    ['beneficioCafe', 'Beneficio de café', 'Patio de secado con granos, costales y cafetos. Propuesta: +4 por cerro y +2 por bosque.'],
    ['capillaCerro', 'Capilla del cerro', 'Capilla en la peña con escalinata y cruces. Propuesta: +8 fijos, +3 por pueblo cerca.'],
    ['monitoreo', 'Monitoreo del volcán', 'Caseta, antena, paneles y sensor naranja. Propuesta: +10 si hay volcán cerca.'],
    ['termales', 'Aguas termales', 'Pozas de piedra con vapor y gente remojándose. Propuesta: +6 si hay volcán cerca, +2 por cerro.'],
    ['cueva', 'Cueva', 'Boca oscura con faroles, camino de piedras y letrero. Propuesta: +4 por cerro alrededor.'],
    ['presa', 'Presa', 'Cortina curva de concreto, embalse y caída de agua. Propuesta: +3 por agua y +3 por cerro alrededor.'],
    ['parapente', 'Parapente', 'Rampa de despegue, manga de viento y un parapente que flota. Propuesta: +2 por cada loseta a dos de distancia.'],
  ]],
  ['Cultivo', Array(6).fill('field'), [
    ['troje', 'Troje', 'Granero de madera con techo alto y mazorcas. Propuesta: +4 por cultivo alrededor.'],
    ['silos', 'Silos', 'Tres silos de lámina, banda de carga y camioneta. Propuesta: +5 por cultivo alrededor.'],
    ['bodega', 'Bodega de granos', 'Nave con andén de carga, costales y camioneta. Propuesta: +3 por cultivo y +3 si toca pueblo.'],
    ['tractor', 'Cobertizo del tractor', 'Techo de lámina con pacas y el tractor rojo con remolque. Propuesta: +3 por cultivo a dos losetas.'],
    ['invernadero', 'Invernadero', 'Dos túneles de plástico y hortalizas. Propuesta: +3 por cultivo y +3 si toca agua.'],
    ['huerta', 'Huerta', 'Naranjos y limoneros con fruta, escalera y cajas. Propuesta: +3 por cultivo y +2 por pradera.'],
    ['noria', 'Noria', 'Pozo con rueda de cubetas que gira y un burro dando vueltas. Propuesta: +3 por cultivo y agua alrededor.'],
    ['pivote', 'Riego de pivote', 'Brazo de riego largo que da vueltas lento sobre el campo. Propuesta: +2 por cultivo a dos losetas.'],
    ['trapiche', 'Trapiche', 'Molino de caña con buey dando vueltas y pailas con humo. Propuesta: +4 por cultivo; +4 si toca selva.'],
    ['tortilleria', 'Tortillería', 'Local amarillo con toldo, tanque de gas y fila de clientes. Propuesta: +3 por cultivo y +3 por pueblo alrededor.'],
  ]],
  ['Agua', HALF('grass', 'water'), [
    ['ruedaAgua', 'Molino de agua', 'Casa de piedra con rueda de paletas que gira en el canal. Propuesta: +5 por agua alrededor.'],
    ['acueducto', 'Acueducto', 'Arcos de cantera con el canal arriba y una fuente. Propuesta: +4 por agua y +4 por pueblo alrededor.'],
    ['puente', 'Puente de piedra', 'Puente de un arco sobre su arroyo. Propuesta: une dos orillas de agua: +5 por cada lado.'],
    ['compuerta', 'Compuerta', 'Canal de concreto con su compuerta y volante rojo. Propuesta: +3 por agua y +3 por cultivo alrededor.'],
    ['lavaderos', 'Lavaderos', 'Lavaderos de piedra techados, ropa tendida y una pila. Propuesta: +3 por agua y +3 por pueblo.'],
    ['potabilizadora', 'Potabilizadora', 'Tanques redondos, estanque y tuberías. Propuesta: +2 por cada pueblo a dos losetas.'],
    ['balneario', 'Balneario', 'Alberca con tobogán, sombrillas y vestidores. Propuesta: +4 por agua y +2 por pueblo.'],
    ['pescaRio', 'Pesca en el río', 'Muellecito con tres pescadores, hielera y sombrilla. Propuesta: +3 por agua alrededor.'],
    ['palafito', 'Palafito', 'Casa en zancos sobre el agua, pasarela, cayuco y ropa tendida. Propuesta: +6 si está rodeado de agua.'],
    ['lanchas', 'Renta de lanchas', 'Embarcadero con lanchas de pedales de colores. Propuesta: +3 por agua a dos losetas.'],
  ]],
  ['Mar y playa', HALF('beach', 'sea', 2), [
    ['muelle', 'Muelle de pescadores', 'Muelle de tablas, lanchas, redes secándose y palapa. Propuesta: +3 por mar a dos losetas.'],
    ['palapaRest', 'Palapa restaurante', 'Palapa grande con mesas, hamacas y palmera. Propuesta: +3 por playa y +2 por mar.'],
    ['salvavidas', 'Torre de salvavidas', 'Torre de madera, bandera, tabla naranja y sombrilla. Propuesta: +4 por playa alrededor.'],
    ['cocos', 'Puesto de cocos', 'Puesto con cocos verdes, hamaca entre palmeras. Propuesta: +3 por playa alrededor.'],
    ['hotelPlaya', 'Hotel de playa', 'Edificio con balcones, alberca, sombrillas y palmeras. Propuesta: +3 por playa y +3 por mar.'],
    ['marina', 'Marina', 'Muelles con veleros de colores. Propuesta: +4 por mar alrededor.'],
    ['ballenas', 'Avistamiento de ballenas', 'Lancha con turistas y la cola de una ballena. Propuesta: +10 si hay 4 o más orillas de mar alrededor.'],
    ['astillero', 'Astillero', 'Barco de madera a medio armar, grúa y tablones. Propuesta: +3 por mar y +3 por bosque cerca.'],
    ['salinera', 'Salinera', 'Charcas de sal rosas y azules con montones blancos. Propuesta: +4 por playa y mar alrededor.'],
    ['fuerte', 'Fuerte', 'Baluarte de piedra con garita, cañones y bandera. Propuesta: +8 fijos, +3 por mar.'],
  ]],
  ['Selva', Array(6).fill('jungle'), [
    ['chozaMaya', 'Casa maya', 'Dos casas ovaladas con techo alto de palma, hamaca y olla. Propuesta: +3 por selva y +3 por pueblo.'],
    ['chicleros', 'Campamento chiclero', 'Chicozapotes rayados, cubetas, fogata y bloques de chicle. Propuesta: +4 por selva alrededor.'],
    ['cacao', 'Cacaotal', 'Árboles con mazorcas de cacao y granos secándose. Propuesta: +4 por selva alrededor.'],
    ['platanar', 'Platanar', 'Matas de plátano con racimos, cajas y cable. Propuesta: +3 por selva y +2 por agua.'],
    ['meliponario', 'Meliponario', 'Troncos con abejas sin aguijón bajo techo de palma, entre flores. Propuesta: +2 por selva y +2 por pradera.'],
    ['temazcal', 'Temazcal', 'Domo de adobe con vapor, piedras calientes y hierbas. Propuesta: +6 fijos, +2 por selva.'],
    ['torreAves', 'Torre de aves', 'Torre de madera sobre la selva con una guacamaya. Propuesta: +2 por selva a dos losetas.'],
    ['estacionBio', 'Estación biológica', 'Casa en pilotes con techo verde, pasarela y panel. Propuesta: +3 por selva y +3 por agua.'],
    ['puenteColgante', 'Puente colgante', 'Puente de tablas y cuerdas sobre el río. Propuesta: une dos orillas de agua: +5 por cada lado.'],
    ['embarcaderoRio', 'Embarcadero de río', 'Lancha larga con techo y pasajeros, muelle y palapa. Propuesta: +4 por agua alrededor.'],
  ]],
  ['Pueblo', Array(6).fill('town'), [
    ['tiendita', 'Tiendita', 'La de la esquina: toldo rojo, tinaco negro, rejas de refrescos y banca. Propuesta: +4 por pueblo alrededor.'],
    ['panaderia', 'Panadería', 'Horno de leña con humo y canasta de pan. Propuesta: +3 por pueblo y +2 por cultivo alrededor.'],
    ['taqueria', 'Taquería', 'Puesto con trompo que gira, comal con humo, mesas y sombrillas. Propuesta: +5 por pueblo alrededor.'],
    ['escuela', 'Escuela', 'Salones, patio, asta con bandera y niños. Propuesta: +15 si hay 3 pueblos alrededor.'],
    ['clinica', 'Centro de salud', 'Edificio blanco con franja verde, ambulancia y banca. Propuesta: +2 por cada pueblo a dos losetas.'],
    ['bomberos', 'Bomberos', 'Cocheras rojas, torre de mangueras, camión con escalera e hidrante. Propuesta: +2 por cada edificio a dos losetas.'],
    ['correos', 'Correos', 'Oficina con buzón verde, paquetes y cartero en bici. Propuesta: +3 por pueblo; +1 por cada edificio en la isla.'],
    ['cine', 'Cine', 'Marquesina con focos, carteles, taquilla y fila. Propuesta: +6 si hay 3 pueblos alrededor.'],
    ['panteon', 'Panteón', 'Barda, portón, tumbas con flores y cipreses. Propuesta: +8 fijos; +4 por capilla o parroquia cerca.'],
    ['tanque', 'Tanque elevado', 'Torre de agua del pueblo con su casita de bombeo. Propuesta: +2 por pueblo a dos losetas.'],
  ]],
  ['Desierto', Array(6).fill('desert'), [
    ['mision', 'Misión', 'Templo de adobe con espadaña, campana y huerto bardeado. Propuesta: +8 fijos, +2 por desierto.'],
    ['palenque', 'Palenque de mezcal', 'Tahona de piedra que da vueltas, horno de tierra con humo y alambique. Propuesta: +5 por magueyal alrededor.'],
    ['ladrillera', 'Ladrillera', 'Horno con humo, ladrillos apilados y secándose al sol. Propuesta: +3 por desierto y +3 por pueblo alrededor.'],
    ['candelilla', 'Candelillera', 'Matas de candelilla y tinas hirviendo la cera. Propuesta: +4 por desierto alrededor.'],
    ['plantaSolar', 'Planta solar', 'Doce paneles inclinados y su caseta. Propuesta: +3 por desierto; da +1 a cada edificio a dos losetas.'],
    ['eolico', 'Parque eólico', 'Tres aerogeneradores que giran. Propuesta: +3 por desierto o pradera alrededor.'],
    ['oasis', 'Oasis', 'Ojo de agua con palmeras y una casita de adobe. Propuesta: +10 si está rodeado de desierto.'],
    ['excavacion', 'Excavación de dinosaurio', 'Esqueleto saliendo de la arena, cuadrícula y paleontólogos. Propuesta: +12 fijos (una por isla).'],
    ['puebloFantasma', 'Pueblo fantasma', 'Casas de adobe sin techo, rueda de carreta y matas rodantes. Propuesta: +6 si no toca ningún pueblo.'],
    ['parador', 'Parador', 'Fonda de carretera con su letrero alto, camión y tráiler. Propuesta: +3 por desierto y +3 por pueblo cerca.'],
  ]],
];

// En qué estados se sugiere cada edificio (claves de js/estados.js). Son sugerencias: los «sencillos»
// se desbloquean con puntos; cada estado trae además sus «medianos» y sus «pro» (emblemáticos).
export const WHERE = {
  rancho: 'CHIH SON DGO ZAC JAL AGS NL COAH TAMPS'.split(' '),
  caballeriza: 'JAL AGS ZAC GTO QRO HGO MEX'.split(' '),
  gallinero: 'MEX PUE TLAX HGO MOR GTO JAL'.split(' '),
  apiario: 'YUC CAMP QROO MOR MICH JAL CDMX'.split(' '),
  papalote: 'CHIH SON COAH NL DGO ZAC SLP TAMPS'.split(' '),
  lienzo: 'JAL ZAC AGS HGO MEX GTO'.split(' '),
  estacion: 'CHIH SON NL COAH AGS QRO GTO PUE CDMX'.split(' '),
  cancha: 'CDMX MEX NL JAL PUE GTO VER'.split(' '),
  feria: 'AGS CDMX TLAX PUE JAL'.split(' '),
  globos: 'MEX GTO QRO PUE'.split(' '),
  cabana: 'CHIH DGO MICH MEX CDMX HGO'.split(' '),
  torreVigia: 'CHIH DGO MICH MEX JAL'.split(' '),
  campamento: 'CDMX MEX HGO PUE CHIH NL'.split(' '),
  tirolesa: 'HGO PUE VER CHIH NL SLP QROO'.split(' '),
  vivero: 'CDMX MEX MICH MOR'.split(' '),
  carbonera: 'MICH MEX GRO OAX DGO'.split(' '),
  casaArbol: 'VER PUE MOR CHIS'.split(' '),
  truchas: 'CDMX MEX MICH PUE HGO'.split(' '),
  mirador: 'CHIH CHIS HGO SLP NL'.split(' '),
  ermita: 'MEX HGO TLAX PUE MICH OAX CDMX'.split(' '),
  refugio: 'MEX PUE VER'.split(' '),
  observatorio: 'PUE BC SON MEX'.split(' '),
  teleferico: 'ZAC NL GTO CHIH'.split(' '),
  meteorologica: 'MEX PUE VER COAH'.split(' '),
  campamentoBase: 'PUE VER MEX'.split(' '),
  cruzCumbre: 'PUE VER MEX'.split(' '),
  antena: 'MEX PUE CDMX VER NL'.split(' '),
  puestoAtole: 'MEX PUE TLAX CDMX'.split(' '),
  neveros: 'PUE MEX'.split(' '),
  trineos: 'MEX PUE CHIH'.split(' '),
  mina: 'ZAC GTO GRO HGO SLP CHIH DGO SON'.split(' '),
  cantera: 'QRO ZAC GTO HGO PUE'.split(' '),
  cabras: 'COAH NL SLP OAX PUE ZAC'.split(' '),
  beneficioCafe: 'VER CHIS OAX PUE GRO'.split(' '),
  capillaCerro: 'GTO QRO MOR HGO OAX'.split(' '),
  monitoreo: 'PUE COL MEX MICH'.split(' '),
  termales: 'HGO MEX MICH AGS JAL'.split(' '),
  cueva: 'NL GRO CHIH QROO YUC'.split(' '),
  presa: 'NL CHIH SIN HGO MEX'.split(' '),
  parapente: 'MEX MOR JAL NAY'.split(' '),
  troje: 'MICH MEX'.split(' '),
  silos: 'SIN SON JAL GTO TAMPS'.split(' '),
  bodega: 'SIN SON JAL GTO'.split(' '),
  tractor: 'SIN SON CHIH GTO JAL TAMPS'.split(' '),
  invernadero: 'CDMX SIN BC MEX MOR'.split(' '),
  huerta: 'MICH VER NL TAMPS COL SIN'.split(' '),
  noria: 'GTO QRO HGO ZAC PUE'.split(' '),
  pivote: 'CHIH SON COAH SIN GTO'.split(' '),
  trapiche: 'VER MOR JAL SLP TAB COL'.split(' '),
  tortilleria: 'CDMX MEX PUE JAL TLAX OAX'.split(' '),
  ruedaAgua: 'PUE TLAX GTO QRO MEX'.split(' '),
  acueducto: 'QRO MICH ZAC CDMX MEX HGO'.split(' '),
  puente: 'GTO QRO MICH OAX PUE'.split(' '),
  compuerta: 'SIN SON TAMPS CDMX'.split(' '),
  lavaderos: 'CDMX MEX PUE TLAX GTO OAX'.split(' '),
  potabilizadora: 'NL CDMX JAL MEX'.split(' '),
  balneario: 'MOR HGO MEX JAL AGS'.split(' '),
  pescaRio: 'TAMPS SIN TAB VER CHIS'.split(' '),
  palafito: 'TAB NAY CAMP CHIS'.split(' '),
  lanchas: 'CDMX MEX MICH JAL'.split(' '),
  muelle: 'SIN BCS NAY GRO VER YUC CAMP'.split(' '),
  palapaRest: 'GRO NAY QROO OAX COL BCS'.split(' '),
  salvavidas: 'GRO QROO BCS NAY SIN'.split(' '),
  cocos: 'GRO COL OAX TAB QROO'.split(' '),
  hotelPlaya: 'QROO GRO BCS SIN NAY'.split(' '),
  marina: 'BCS BC SIN QROO'.split(' '),
  ballenas: 'BCS BC NAY'.split(' '),
  astillero: 'SIN CAMP VER BCS'.split(' '),
  salinera: 'BCS YUC COL OAX'.split(' '),
  fuerte: 'CAMP VER GRO QROO'.split(' '),
  chozaMaya: 'YUC CAMP QROO CHIS'.split(' '),
  chicleros: 'QROO CAMP'.split(' '),
  cacao: 'TAB CHIS'.split(' '),
  platanar: 'TAB CHIS VER COL NAY'.split(' '),
  meliponario: 'YUC CAMP QROO PUE VER'.split(' '),
  temazcal: 'MOR MEX PUE OAX CHIS'.split(' '),
  torreAves: 'CAMP CHIS QROO TAB'.split(' '),
  estacionBio: 'CHIS CAMP QROO VER'.split(' '),
  puenteColgante: 'CHIS VER SLP OAX'.split(' '),
  embarcaderoRio: 'CHIS TAB VER SLP'.split(' '),
  tiendita: 'CDMX MEX PUE JAL GTO OAX VER NL'.split(' '),
  panaderia: 'CDMX PUE GTO OAX HGO'.split(' '),
  taqueria: 'CDMX JAL NL PUE MEX SIN'.split(' '),
  escuela: 'CDMX MEX PUE OAX GRO CHIS'.split(' '),
  clinica: 'CDMX MEX NL JAL'.split(' '),
  bomberos: 'CDMX NL JAL'.split(' '),
  correos: 'CDMX GTO ZAC'.split(' '),
  cine: 'CDMX JAL NL GTO'.split(' '),
  panteon: 'MICH OAX CDMX GTO MEX'.split(' '),
  tanque: 'NL SON CHIH COAH TAMPS MEX'.split(' '),
  mision: 'BCS BC SON CHIH QRO'.split(' '),
  palenque: 'OAX GRO MICH DGO ZAC JAL SLP'.split(' '),
  ladrillera: 'PUE MEX OAX GTO'.split(' '),
  candelilla: 'COAH CHIH DGO'.split(' '),
  plantaSolar: 'SON COAH CHIH BC'.split(' '),
  eolico: 'OAX TAMPS BC NL'.split(' '),
  oasis: 'BCS SON COAH'.split(' '),
  excavacion: 'COAH CHIH PUE'.split(' '),
  puebloFantasma: 'SLP DGO ZAC CHIH SON'.split(' '),
  parador: 'SON CHIH COAH NL DGO SLP'.split(' '),
};
// la primera partida de CDMX: los sencillos que salen al empezar (uno o dos por terreno del Valle)
export const START = { CDMX: ['tortilleria', 'invernadero', 'lanchas', 'lavaderos', 'cabana', 'truchas', 'tiendita', 'taqueria', 'apiario'] };
