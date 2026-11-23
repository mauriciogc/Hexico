// Edificios genéricos de tierra caliente: selva y desierto.
import { bigLeaf, macaw, palm, saguaro, agave, barrel } from './decor-mx.js';
import { C, V, E, TEJA, WOOD, DOOR, WIN, WATER, STONE, WHITE, METAL, bar, wallRing, casa, tree, person, pond, campfire, SQ, lattice } from './bld-kit.js';

const THATCH = '#c9a86a';
// casa maya: muros ovalados y techo alto de palma
function mayaHouse(b, x, y, z, sc = 1, rot = 0) {
  b.shape('cyl12', V(x, y, z), V(.11 * sc, .07 * sc, .065 * sc), C('#efe4cf'), { rot: E(0, rot, 0) });
  b.shape('cone8', V(x, y + .07 * sc, z), V(.13 * sc, .14 * sc, .085 * sc), C(THATCH), { rot: E(0, rot, 0) });
  b.shape('box', V(x + Math.sin(rot) * .064 * sc, y, z + Math.cos(rot) * .064 * sc), V(.03 * sc, .05 * sc, .004), C('#4a2e1e'), { rot: E(0, rot, 0) });
}
const hut = (b, x, y, z, w, d, col = THATCH) => {
  for (const [sx, sz] of SQ) b.shape('cyl6', V(x + sx * w / 2, y, z + sz * d / 2), V(.006, .09, .006), C('#7a5a3c'));
  b.gable(x, y + .09, z, w * 1.2, d * 1.3, .06, C(col));
};
function turbine(fx, b, x, y, z, h) {
  b.shape('cyl6', V(x, y, z), V(.01, h, .01), C(WHITE));
  b.shape('box', V(x, y + h - .01, z - .015), V(.022, .022, .05), C(WHITE));
  fx.part(sb => { for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + .3; sb.shape('box', V(Math.cos(a) * .065, Math.sin(a) * .065, 0), V(.016, .13, .004), C(WHITE), { rot: E(0, 0, a - Math.PI / 2) }); } sb.shape('oct1', V(0, 0, 0), V(.012, .012, .016), C('#e8e8e8')); }, V(x, y + h, z + .015), 'spinZ', 1.6 + h);
}

export const CALOR = {
  // ---------- selva ----------
  chozaMaya(b, y, r) {
    mayaHouse(b, -.08, y, -.08, 1.1, 0); mayaHouse(b, .15, y, .02, .8, -.9);
    bar(b, V(-.24, y, .12), V(-.24, y + .09, .12), .008, '#7a5a3c'); bar(b, V(-.08, y, .2), V(-.08, y + .09, .2), .008, '#7a5a3c');
    for (let i = 0; i < 6; i++) { const t = (i + .5) / 6; b.shape('box', V(-.24 + .16 * t, y + .07 - .03 * Math.sin(t * Math.PI), .12 + .08 * t), V(.026, .006, .04), C(['#c8352e', '#f6d36b', '#3a8f6a'][i % 3]), { rot: E(0, -.46, 0) }); }
    b.shape('cyl12', V(.06, y, .18), V(.03, .03, .03), C('#b0654a'));
    person(b, .02, y, .1, '#fbf6ec');
  },
  chicleros(b, y, r) {
    for (const [x, z] of [[-.18, -.12], [.14, -.16]]) {
      b.shape('trunk', V(x, y, z), V(.03, .26, .03), C('#7a5a46'));
      for (let k = 0; k < 4; k++) bar(b, V(x - .02, y + .04 + k * .05, z + .026), V(x + .02, y + .065 + k * .05, z + .026), .005, '#f2e6c8', .002);
      b.shape('oct1', V(x, y + .3, z), V(.11, .08, .11), C('#3f7a44'), { sway: .3 });
      b.shape('cyl12', V(x, y, z + .04), V(.02, .025, .02), C('#e8dcc0'));
    }
    hut(b, .0, y, .08, .16, .1, '#3a8f6a');
    b.shape('cyl12', V(.18, y + .03, .14), V(.03, .03, .03), C('#3a3a46'));
    const s = campfire(b, .18, y, .14);
    for (let i = 0; i < 3; i++) b.shape('box', V(-.04 + i * .035, y, .08), V(.03, .025, .05), C('#d8c8a0'));
    person(b, -.06, y, .2, '#8a6a4a', true);
    return [V(.18, y + .08, .14)];
  },
  cacao(b, y, r) {
    for (const [x, z] of [[-.2, -.12], [-.05, -.18], [.12, -.14], [.24, -.02], [-.24, .06]]) {
      tree(b, x, y, z, 1.4, r, '#3f7a44');
      for (let k = 0; k < 3; k++) b.shape('oct1', V(x + Math.cos(k * 2.1) * .016, y + .03 + k * .02, z + Math.sin(k * 2.1) * .016), V(.008, .015, .008), C(['#e8a23a', '#c8553d', '#d9b443'][k]));
    }
    b.shape('box', V(.02, y, .1), V(.22, .006, .14), C('#c9a86a'));
    for (let i = 0; i < 16; i++) b.shape('oct1', V(-.07 + (i % 8) * .025, y + .008, .06 + Math.floor(i / 8) * .07), V(.014, .005, .014), C('#6a3a24'));
    person(b, .16, y, .16, '#fbf6ec', true);
  },
  torreAves(b, y, r) {
    lattice(b, y, .07, .05, .36, '#7a5a3c', 3);
    b.shape('box', V(0, y + .36, 0), V(.14, .012, .14), C('#8a6a4a'));
    for (const [sx, sz] of SQ) bar(b, V(sx * .06, y + .36, sz * .06), V(sx * .06, y + .43, sz * .06), .005, '#7a5a3c');
    b.shape('cone4', V(0, y + .43, 0), V(.12, .07, .12), C(THATCH));
    for (let i = 0; i < 4; i++) bar(b, V(i % 2 ? .08 : -.08, y + i * .09, .09), V(i % 2 ? -.08 : .08, y + (i + 1) * .09, .09), .01, '#8a6a4a', .03);
    person(b, .02, y + .372, .02, '#3a8f6a', true);
    macaw(b, -.05, y + .44, -.02, .6, r);
  },
  estacionBio(b, y, r) {
    for (const [sx, sz] of SQ) b.shape('cyl6', V(-.06 + sx * .09, y, -.1 + sz * .06), V(.008, .05, .008), C('#7a5a3c'));
    b.shape('box', V(-.06, y + .05, -.1), V(.22, .012, .15), C('#8a6a4a'));
    casa(b, -.06, y + .062, -.11, .18, .11, .08, '#e9dcc0', { roof: '#3a8f6a', wins: 2 });
    for (let i = 0; i < 6; i++) b.shape('box', V(.02 + i * .04, y + .03, .02 + i * .03), V(.05, .008, .04), C('#8a6a4a'), { rot: E(0, -.6, 0) });
    b.shape('box', V(.15, y + .14, -.12), V(.08, .004, .05), C('#2f4a7a'), { rot: E(-.4, 0, 0) });
    b.shape('box', V(-.2, y, .14), V(.006, .08, .006), C('#7a5a3c')); b.shape('box', V(-.2, y + .06, .14), V(.08, .035, .006), C('#3a8f6a'));
    person(b, .1, y, .14, '#c8a24a', true);
  },
  puenteColgante(b, y, r) {
    b.shape('box', V(0, y - .012, 0), V(.14, .02, .72), C('#4aa8b0'));
    const P = (t) => [-.26 + .52 * t, y + .08 - .045 * Math.sin(t * Math.PI)];
    for (let i = 0; i < 12; i++) { const [x0, y0] = P(i / 12), [x1, y1] = P((i + 1) / 12); bar(b, V(x0, y0, 0), V(x1, y1, 0), .012, '#a07a50', .07); }
    for (const sx of [-1, 1]) for (const z of [-.04, .04]) bar(b, V(sx * .27, y, z), V(sx * .27, y + .16, z), .012, '#7a5a3c');
    for (const z of [-.04, .04]) for (let i = 0; i < 8; i++) { const t0 = i / 8, t1 = (i + 1) / 8, [x0, y0] = P(t0), [x1, y1] = P(t1); bar(b, V(x0, y0 + .07 + .04 * Math.abs(t0 - .5) * 2, z), V(x1, y1 + .07 + .04 * Math.abs(t1 - .5) * 2, z), .003, '#c9a86a'); }
    person(b, .06, y + .045, 0, '#e98a5b');
    for (const [x, z] of [[-.27, .18], [.27, -.18]]) bigLeaf(b, x, y, z, 1.1, r);
  },
  meliponario(b, y, r) {
    hut(b, -.02, y, -.08, .24, .12);
    for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) b.shape('cyl6', V(-.12 + i * .065, y + .02 + k * .045, -.12), V(.02, .09, .02), C(k ? '#8a6040' : '#7a5236'), { rot: E(Math.PI / 2, 0, 0) });
    bar(b, V(-.15, y + .02, -.08), V(.11, y + .02, -.08), .01, '#7a5a3c');
    for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = .16 + r() * .18; b.shape('oct1', V(Math.cos(a) * d, y + .01, Math.sin(a) * d * .9 + .04), V(.013, .012, .013), C(['#f6d36b', '#e98aa8', '#fbf6ec', '#f28a2e'][i % 4])); }
    person(b, .12, y, .1, '#fbf6ec', true);
  },
  temazcal(b, y, r) {
    b.shape('oct1', V(-.04, y - .01, -.06), V(.13, .1, .13), C('#b8804e'));
    b.shape('box', V(-.04, y, .06), V(.045, .045, .03), C('#3a2a1e'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; b.shape('ico0', V(.17 + Math.cos(a) * .035, y, .06 + Math.sin(a) * .035), V(.015, .012, .015), C('#7a7a72')); }
    const s = campfire(b, .17, y, .06);
    for (const [x, z] of [[-.22, .12], [-.12, .2], [.08, .2]]) b.shape('oct1', V(x, y + .02, z), V(.03, .025, .03), C('#6a9a5a'));
    person(b, .06, y, .14, '#fbf6ec'); person(b, -.2, y, -.14, '#c9a7e0');
    return [s, V(-.04, y + .1, -.06)];
  },
  platanar(b, y, r) {
    for (const [x, z] of [[-.2, -.12], [-.05, -.2], [.1, -.14], [.24, -.04], [-.24, .06], [-.1, .02]]) {
      b.shape('cyl6', V(x, y, z), V(.014, .14, .014), C('#8aa04a'));
      bigLeaf(b, x, y + .1, z, .9, r);
      b.shape('cone6', V(x + .02, y + .1, z), V(.018, .045, .018), C(r() < .5 ? '#8db450' : '#e8c440'), { rot: E(Math.PI, 0, 0) });
    }
    for (let i = 0; i < 6; i++) b.shape('box', V(.08 + (i % 3) * .045, y + Math.floor(i / 3) * .03, .14), V(.04, .028, .035), C('#c9a27a'));
    bar(b, V(-.28, y + .14, .2), V(.28, y + .14, .2), .003, '#5a5a5a');
    person(b, .0, y, .16, '#3b6e8f', true);
  },
  embarcaderoRio(b, y, r) {
    pond(b, 0, y, -.12, .32, .2, '#4aa8b0');
    b.shape('box', V(-.04, y + .012, .04), V(.14, .012, .1), C('#8a6a4a'));
    const lx = .04, lz = -.16, rot = Math.PI / 2;
    b.shape('box', V(lx, y - .01, lz), V(.06, .03, .3), C('#c8553d'), { rot: E(0, rot, 0) });
    for (const dx of [-.1, .1]) for (const dz of [-.022, .022]) bar(b, V(lx + dx, y + .02, lz + dz), V(lx + dx, y + .08, lz + dz), .004, '#8a6a4a');
    b.shape('box', V(lx, y + .08, lz), V(.06, .006, .26), C('#3a8f6a'), { rot: E(0, rot, 0) });
    for (const dx of [-.05, .0, .05]) person(b, lx + dx, y + .01, lz, ['#f6d36b', '#c8352e', '#fbf6ec'][Math.round(dx / .05) + 1]);
    hut(b, -.18, y, .16, .1, .08);
    bigLeaf(b, .24, y, .14, 1.1, r);
  },
  // ---------- desierto ----------
  mision(b, y, r) {
    const A = '#e8d2b0';
    b.shape('box', V(.0, y, -.1), V(.13, .14, .26), C(A));
    b.gable(0, y + .14, -.1, .14, .27, .05, C('#c8a27a'), Math.PI / 2);
    b.shape('box', V(0, y, .035), V(.17, .2, .02), C(A));
    b.shape('box', V(0, y + .2, .035), V(.1, .05, .02), C(A));
    b.shape('box', V(0, y + .2, .046), V(.03, .035, .004), C('#3a2a1e'));
    b.shape('box', V(0, y, .046), V(.045, .09, .004), C(DOOR));
    bar(b, V(0, y + .25, .035), V(0, y + .3, .035), .006, '#5a4632'); bar(b, V(-.015, y + .285, .035), V(.015, y + .285, .035), .006, '#5a4632');
    wallRing(b, .17, y, -.06, .1, 8, .05, .02, A, -Math.PI * .8, Math.PI * .7);
    saguaro(b, .22, y, .17, 1.1, r); saguaro(b, -.22, y, .12, .9, r);
    person(b, .08, y, .13, '#8a6a4a', true);
  },
  plantaSolar(b, y, r) {
    for (let i = 0; i < 12; i++) { const x = -.18 + (i % 4) * .12, z = -.18 + Math.floor(i / 4) * .12; bar(b, V(x, y, z), V(x, y + .03, z), .006, '#8a8f94'); b.shape('box', V(x, y + .03, z), V(.1, .006, .07), C('#2f4a7a'), { rot: E(-.5, 0, 0) }); b.shape('box', V(x, y + .034, z + .002), V(.098, .002, .002), C('#6a8ac0'), { rot: E(-.5, 0, 0) }); }
    b.shape('box', V(.24, y, .2), V(.05, .05, .04), C('#d0d4d8'));
    person(b, .2, y, .12, '#f28a2e', true);
  },
  eolico(b, y, r, fx) {
    turbine(fx, b, -.14, y, -.12, .36); turbine(fx, b, .14, y, -.04, .3); turbine(fx, b, -.02, y, .16, .24);
    b.shape('box', V(.22, y, .2), V(.06, .04, .05), C('#d0d4d8'));
    barrel(b, -.24, y, .14, 1, r);
  },
  excavacion(b, y, r) {
    b.shape('box', V(-.02, y - .01, .0), V(.34, .02, .2), C('#d9b880'));
    for (let i = 0; i < 9; i++) b.shape('oct1', V(-.14 + i * .03, y + .016 + Math.sin(i * .5) * .008, .0), V(.014, .01, .012), C('#f3ead8'));
    for (let i = 0; i < 5; i++) for (const sz of [-1, 1]) bar(b, V(-.06 + i * .03, y + .02, 0), V(-.06 + i * .03, y + .008, sz * .05), .006, '#f3ead8');
    b.shape('box', V(.14, y + .01, .0), V(.05, .025, .035), C('#f3ead8'), { rot: E(0, 0, .2) });
    for (const [x, z] of [[-.19, -.1], [.15, -.1], [-.19, .1], [.15, .1]]) b.shape('box', V(x, y, z), V(.006, .03, .006), C('#7a5a3c'));
    for (const z of [-.1, .1]) bar(b, V(-.19, y + .025, z), V(.15, y + .025, z), .002, '#c8352e');
    hut(b, .0, y, -.24, .18, .08, '#f3ead8');
    person(b, -.08, y, .06, '#f28a2e', true); person(b, .06, y, -.06, '#3b6e8f', true);
  },
  oasis(b, y, r) {
    pond(b, -.04, y, .0, .16, .12, '#5fc0c8');
    for (const [x, z, s] of [[-.2, -.1, 1.3], [.12, -.12, 1.1], [.1, .12, 1.2], [-.22, .1, 1]]) palm(b, x, y, z, s, r);
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; b.shape('oct1', V(-.04 + Math.cos(a) * .17, y + .01, Math.sin(a) * .13), V(.02, .015, .02), C('#7fa85a')); }
    casa(b, .22, y, -.02, .1, .08, .07, '#e8c9a0', { flat: true, wins: 0, rot: -Math.PI / 2 });
    person(b, .06, y, .2, '#fbf6ec', true);
  },
  candelilla(b, y, r) {
    for (let i = 0; i < 9; i++) { const x = -.22 + (i % 3) * .07, z = -.18 + Math.floor(i / 3) * .07; for (let k = 0; k < 5; k++) b.shape('cone6', V(x + (k - 2) * .008, y, z + (k % 2) * .008), V(.005, .05 + (k % 3) * .015, .005), C('#9aa88a'), { rot: E(0, 0, (k - 2) * .15) }); }
    for (const x of [.06, .18]) { b.shape('box', V(x, y, .0), V(.1, .04, .1), C('#8a6a4a')); b.shape('cyl12', V(x, y + .04, .0), V(.045, .05, .045), C('#8a8f94')); b.shape('cyl12', V(x, y + .086, .0), V(.04, .004, .04), C('#e8d890')); }
    for (let i = 0; i < 4; i++) b.shape('box', V(.06 + i * .04, y, .16), V(.03, .02, .03), C('#e8d890'));
    person(b, -.02, y, .12, '#fbf6ec', true);
    return [V(.06, y + .1, .0), V(.18, y + .1, .0)];
  },
  puebloFantasma(b, y, r) {
    const A = '#c9a27a';
    for (const [x, z, w, d, h, rot] of [[-.14, -.12, .14, .1, .09, .2], [.12, -.14, .12, .1, .06, -.3], [-.08, .14, .1, .08, .05, .6]]) {
      const c = Math.cos(rot), s = Math.sin(rot), P = (dx, dz) => V(x + dx * c + dz * s, y, z - dx * s + dz * c);
      b.shape('box', P(0, -d / 2), V(w, h, .012), C(A), { rot: E(0, rot, 0) });
      b.shape('box', P(-w / 2, 0), V(.012, h * .7, d), C(A), { rot: E(0, rot, 0) });
      b.shape('box', P(w / 2, 0), V(.012, h * .45, d), C(A), { rot: E(0, rot, 0) });
      b.shape('box', P(-w * .2, d / 2), V(w * .5, h * .3, .012), C(A), { rot: E(0, rot, 0) });
    }
    b.shape('cyl12', V(.1, y + .04, .12), V(.04, .006, .04), C('#7a5a3c'), { rot: E(Math.PI / 2, 0, .3) });
    for (const [x, z] of [[.22, .02], [-.24, .02], [.02, .0]]) b.shape('ico0', V(x, y + .02, z), V(.025, .022, .025), C('#a8885a'));
    bar(b, V(.24, y, .18), V(.24, y + .1, .18), .008, '#7a5a3c'); b.shape('box', V(.24, y + .08, .182), V(.08, .03, .006), C('#a8885a'), { rot: E(0, 0, .15) });
  },
  parador(b, y, r) {
    b.shape('box', V(0, y - .006, .16), V(.72, .012, .1), C('#5a5a60'));
    for (let i = 0; i < 6; i++) b.shape('box', V(-.3 + i * .12, y + .001, .16), V(.05, .002, .008), C('#f6d36b'));
    casa(b, -.06, y, -.1, .24, .14, .1, '#e8c9a0', { flat: true, wins: 3 });
    b.shape('box', V(-.06, y + .07, -.028), V(.24, .006, .04), C('#c8352e'), { rot: E(.2, 0, 0) });
    bar(b, V(.18, y, -.04), V(.18, y + .26, -.04), .01, '#8a8f94'); b.shape('box', V(.18, y + .2, -.04), V(.12, .06, .01), C('#f6d36b')); b.shape('box', V(.18, y + .215, -.034), V(.09, .02, .004), C('#c8352e'));
    b.shape('box', V(.12, y + .01, .16), V(.06, .05, .14), C('#3b6e8f'), { rot: E(0, Math.PI / 2, 0) });
    b.shape('box', V(.04, y + .01, .16), V(.06, .065, .07), C('#c8352e'), { rot: E(0, Math.PI / 2, 0) });
    saguaro(b, -.26, y, .02, 1, r); agave(b, .27, y, -.16, 1, r);
    person(b, -.1, y, .03, '#fbf6ec', true);
  },
};
