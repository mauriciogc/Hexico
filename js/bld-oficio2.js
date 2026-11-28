// Oficios grandes (28 nov): la versión que se gana cuando el oficio transforma 3 vecinas (engine.js EVOLUTIONS con
// oficio). Cada una reusa el oficio de base, más chico y hacia atrás, y suma lo suyo alrededor (así se reconoce que
// es el mismo que creció). Se registran en BUILDERS (buildings.js) con la clave del motor: «tortilleria2»…
import { C, V, E, WALL, TEJA, WOOD, WATER, STONE, WHITE, bar, casa, tree, person, flowers } from './bld-kit.js';
import { boat, cornLite, lettuce, papelPicado } from './decor-mx.js';

// dibuja el oficio de base escalado k y movido (ox, oz); sus piezas que se mueven y su humo también
function shrunk(B, type, b, y, r, fx, k = .74, ox = -.07, oz = -.09) {
  const start = b.p.length;
  const T = (x, yy, z) => V(x * k + ox, y + (yy - y) * k, z * k + oz);
  const fx2 = { ...fx, part: (fn, pos, kind, speed, o) => fx.part(sb => { const s0 = sb.p.length; fn(sb); for (let i = s0; i < sb.p.length; i++) sb.p[i] *= k; }, T(pos.x, pos.y, pos.z), kind, speed, o) };
  const smoke = B[type](b, y, r, fx2);
  for (let i = start; i < b.p.length; i += 3) { b.p[i] = b.p[i] * k + ox; b.p[i + 1] = y + (b.p[i + 1] - y) * k; b.p[i + 2] = b.p[i + 2] * k + oz; }
  return Array.isArray(smoke) ? smoke.map(p => T(p.x, p.y, p.z)) : [];
}
const sack = (b, x, y, z, col = '#e8dcc0') => { b.shape('oct1', V(x, y + .022, z), V(.022, .024, .018), C(col)); b.shape('cyl6', V(x, y + .044, z), V(.008, .01, .008), C('#a08a60')); };
const pot = (b, x, y, z, leaf, sc = 1) => { b.shape('cyl6', V(x, y, z), V(.016 * sc, .022 * sc, .016 * sc), C('#c2683a')); b.shape('oct1', V(x, y + .036 * sc, z), V(.022 * sc, .02 * sc, .022 * sc), C(leaf)); };
const umbrella = (b, x, y, z, col) => { b.shape('cyl6', V(x, y, z), V(.03, .03, .03), C(WOOD)); bar(b, V(x, y, z), V(x, y + .11, z), .004, '#8a8f94'); b.shape('cone8', V(x, y + .09, z), V(.065, .028, .065), C(col)); };

export function oficio2(B) {
  return {
    // Molino de nixtamal: la tortillería y, al lado, el molino con chacuaco, costales y la tina de nixtamal
    tortilleria2(b, y, r, fx) {
      const smoke = shrunk(B, 'tortilleria', b, y, r, fx);
      casa(b, .2, y, -.12, .16, .14, .13, '#e9dcc0', { roof: TEJA, wins: 1, rot: -.3 });
      b.shape('cyl12', V(.28, y, -.22), V(.025, .32, .025), C('#b5654a'));
      b.shape('cyl12', V(.28, y + .32, -.22), V(.032, .015, .032), C('#8a4a3a'));
      b.shape('cyl12', V(.24, y, .14), V(.06, .05, .06), C('#8a8a86'));
      b.shape('cyl12', V(.24, y + .05, .14), V(.052, .004, .052), C('#e8d38a'));
      for (let i = 0; i < 5; i++) sack(b, .06 + (i % 3) * .045, y + (i > 2 ? .036 : 0), .22 + (i > 2 ? .0 : .0) - (i % 2) * .02);
      for (let i = 0; i < 8; i++) b.shape('oct1', V(-.2 + (i % 4) * .03, y + .012 + Math.floor(i / 4) * .016, .24 + (i % 2) * .015), V(.02, .011, .011), C(['#f2cf5b', '#e8a23a', '#f6dc7a'][i % 3]), { rot: E(0, r() * 3, 0) });
      person(b, .14, y, .06, '#c8352e'); person(b, -.28, y, .12, '#7fb8e0'); person(b, -.32, y, .2, '#e98a5b');
      return [...smoke, V(.28, y + .36, -.22)];
    },
    // Vivero: el invernadero con un túnel más, mesas de macetas en hilera y su letrero
    invernadero2(b, y, r, fx) {
      shrunk(B, 'invernadero', b, y, r, fx, .74, -.06, -.12);
      b.shape('cyl12', V(-.04, y - .02, .2), V(.075, .3, .075), C('#e2efe9'), { rot: E(0, 0, -Math.PI / 2) });
      for (let i = 0; i < 4; i++) b.shape('cyl12', V(-.04 + i * .1 - .15, y - .02, .2), V(.078, .007, .078), C(WHITE), { rot: E(0, 0, -Math.PI / 2) });
      const LEAF = ['#5aa860', '#7fbf5a', '#3f8a52', '#e98aa8', '#f2c230'];
      for (const x of [.27, .35]) {
        b.shape('box', V(x, y + .03, -.02), V(.06, .006, .3), C(WOOD));
        for (const z of [-.15, .11]) bar(b, V(x, y, z), V(x, y + .03, z), .005, '#6e5040');
        for (let i = 0; i < 6; i++) pot(b, x, y + .036, -.14 + i * .05, LEAF[(i + (x > .3 ? 2 : 0)) % LEAF.length], .9);
      }
      for (let i = 0; i < 5; i++) pot(b, .16 + i * .045, y, .3, LEAF[i % LEAF.length], 1.2);
      bar(b, V(.18, y, -.26), V(.18, y + .16, -.26), .006, '#6e5040');
      b.shape('box', V(.18, y + .15, -.255), V(.12, .045, .008), C('#3a8f6a'));
      person(b, .31, y, .2, '#f4a6b8', true);
      return [];
    },
    // Meliponario: el apiario y una palapa con jobones (troncos huecos de las abejas meliponas) colgados
    apiario2(b, y, r, fx) {
      shrunk(B, 'apiario', b, y, r, fx, .72, -.1, -.1);
      const px = .2, pz = .12;
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(b, V(px + sx * .1, y, pz + sz * .08), V(px + sx * .1, y + .15, pz + sz * .08), .008, '#7a5a3c');
      b.gable(px, y + .15, pz, .26, .22, .08, C('#c9a86a'));
      for (let i = 0; i < 4; i++) {
        const x = px - .075 + i * .05;
        bar(b, V(x, y + .15, pz), V(x, y + .11, pz), .002, '#5a4632');
        b.shape('cyl6', V(x, y + .1, pz), V(.018, .12, .018), C(i % 2 ? '#8a6a48' : '#9a7650'), { rot: E(Math.PI / 2, 0, 0) });
        b.shape('cyl6', V(x, y + .1, pz + .061), V(.012, .002, .012), C('#3a2a1e'), { rot: E(Math.PI / 2, 0, 0) });
      }
      flowers(b, y, r, 26, ['#f08a1c', '#f5a524', '#f7c234'], .42, (x, z) => (x > .32 || z > .24) && Math.hypot(x, z) < .44);
      person(b, .2, y, .28, '#fbf6ec', true);
      return [];
    },
    // Aserradero: la cabaña y un cobertizo con la sierra girando, troncos grandes y tablas apiladas
    cabana2(b, y, r, fx) {
      const smoke = shrunk(B, 'cabana', b, y, r, fx, .72, -.14, -.12);
      const sx = .16, sz = .02;
      for (const [ax, az] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(b, V(sx + ax * .11, y, sz + az * .07), V(sx + ax * .11, y + .14, sz + az * .07), .008, '#6e4a30');
      b.gable(sx, y + .14, sz, .27, .18, .07, C('#5a4a3a'));
      b.shape('box', V(sx, y, sz), V(.2, .04, .05), C('#8a6a48'));
      b.shape('cyl6', V(sx - .02, y + .055, sz), V(.016, .16, .016), C('#a07a50'), { rot: E(0, 0, Math.PI / 2) });
      fx.part(sb => {
        sb.shape('cyl12', V(0, 0, 0), V(.05, .006, .05), C('#cfd6de'), { rot: E(Math.PI / 2, 0, 0) });
        for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; sb.shape('cone4', V(Math.cos(a) * .05, Math.sin(a) * .05, 0), V(.008, .014, .004), C('#9aa5b1'), { rot: E(0, 0, a - Math.PI / 2) }); }
      }, V(sx + .06, y + .065, sz), 'spinZ', 5);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) b.shape('cyl6', V(.02 + (j - (2 - i) / 2) * .04, y + .02 + i * .036, .24), V(.02, .2, .02), C(j % 2 ? '#8a6a48' : '#a07a50'), { rot: E(0, 0, Math.PI / 2) });
      for (let i = 0; i < 4; i++) b.shape('box', V(.3, y + .006 + i * .012, .2), V(.08, .01, .16), C(i % 2 ? '#d8b98a' : '#c9a27a'));
      person(b, .28, y, -.06, '#c8352e', true); person(b, -.24, y, .22, '#3b6e8f', true);
      return smoke;
    },
    // Truchería con fonda: los estanques y la fonda con su terraza, mesas con sombrilla y el asador humeando
    truchas2(b, y, r, fx) {
      shrunk(B, 'truchas', b, y, r, fx, .74, -.08, -.1);
      casa(b, .22, y, .0, .16, .12, .1, '#f3e6cc', { roof: TEJA, wins: 2, rot: Math.PI / 2 });
      b.shape('box', V(.22, y + .08, .0), V(.02, .02, .1), C('#c8352e'), { rot: E(0, 0, 0) });
      b.shape('box', V(.05, y, .25), V(.36, .01, .14), C('#c9a27a'));
      [[-.06, .25, '#c8352e'], [.07, .25, WHITE], [.2, .27, '#3f8fd0']].forEach(([x, z, c]) => umbrella(b, x, y + .01, z, c));
      b.shape('box', V(.32, y, .2), V(.06, .04, .04), C('#3a3a3a'));
      person(b, -.04, y + .01, .3, '#e98a5b'); person(b, .1, y + .01, .3, '#b9e0a5'); person(b, .3, y, .26, WHITE, true);
      return [V(.32, y + .06, .2)];
    },
    // Muelle de trajineras: la renta de lanchas y un muelle con dos trajineras de arco pintado
    lanchas2(b, y, r, fx) {
      shrunk(B, 'lanchas', b, y, r, fx, .7, -.12, -.12);
      b.shape('cyl12', V(.14, y - .016, .16), V(.3, .022, .2), C(WATER));
      b.shape('box', V(.14, y + .012, .02), V(.08, .012, .3), C('#b08a5e'), { rot: E(0, .9, 0) });
      const traj = (x, z, rot, col, name) => {
        const R = E(0, rot, 0), c = Math.cos(rot), s = Math.sin(rot);
        b.shape('box', V(x, y - .006, z), V(.24, .03, .07), C(col), { rot: R });
        for (const d of [-.08, .08]) for (const o of [-.03, .03]) bar(b, V(x + c * d - s * o * 0 + s * o, y + .02, z - s * d + c * o), V(x + c * d + s * o, y + .09, z - s * d + c * o), .004, '#6e5040');
        b.shape('box', V(x, y + .09, z), V(.22, .008, .08), C('#c8352e'), { rot: R });
        b.shape('box', V(x - c * .11, y + .1, z + s * .11), V(.012, .035, .07), C(name), { rot: R });
        b.shape('box', V(x, y + .02, z), V(.16, .012, .05), C('#f3e6cc'), { rot: R });
      };
      traj(.18, .12, .25, '#2f7d4e', '#f2c230');
      traj(.2, .27, .15, '#3f6fd0', '#e4007c');
      boat(b, -.12, y, .28, .4, '#f6d36b');
      person(b, .08, y + .02, .06, '#3b6e8f', true);
      return [];
    },
    // Lavadero público: techo grande de teja sobre columnas, fuente al centro y pilas a los lados
    lavaderos2(b, y, r, fx) {
      shrunk(B, 'lavaderos', b, y, r, fx, .7, -.14, -.14);
      const cx = .14, cz = .12;
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(cx + sx * .14, y, cz + sz * .1), V(.014, .14, .014), C(WALL));
      b.gable(cx, y + .14, cz, .34, .26, .08, C(TEJA));
      b.shape('cyl12', V(cx, y, cz), V(.06, .03, .06), C(STONE));
      b.shape('cyl12', V(cx, y + .03, cz), V(.052, .003, .052), C(WATER));
      b.shape('cyl6', V(cx, y + .03, cz), V(.01, .05, .01), C(STONE));
      b.shape('cyl12', V(cx, y + .08, cz), V(.025, .008, .025), C(STONE));
      for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) { const x = cx + sx * .11, z = cz - .05 + i * .1; b.shape('box', V(x, y, z), V(.05, .045, .07), C('#c9c0b0')); b.shape('box', V(x, y + .045, z), V(.04, .003, .055), C(WATER)); }
      person(b, cx - .07, y, cz + .04, '#c9a7e0'); person(b, cx + .07, y, cz - .03, '#e98a5b'); person(b, -.2, y, .26, '#f4a6b8');
      return [];
    },
    // Miscelánea: la tiendita con un segundo piso, letrero pintado, refrescos y la camioneta del reparto
    tiendita2(b, y, r, fx) {
      shrunk(B, 'tiendita', b, y, r, fx, .78, -.1, -.08);
      casa(b, .2, y, -.08, .16, .14, .2, '#f2c230', { flat: true, wins: 2 });
      b.shape('box', V(.2, y + .12, .0), V(.16, .035, .006), C('#e4007c'));
      b.shape('box', V(.2, y + .128, .004), V(.12, .014, .004), C(WHITE));
      for (let i = 0; i < 6; i++) b.shape('box', V(.08 + (i % 3) * .04, y + Math.floor(i / 3) * .03, .14), V(.035, .028, .03), C(i % 2 ? '#c8352e' : '#3a3a46'));
      // camioneta
      const tx = -.12, tz = .26;
      b.shape('box', V(tx, y + .02, tz), V(.2, .05, .08), C(WHITE));
      b.shape('box', V(tx + .065, y + .07, tz), V(.07, .04, .075), C('#3f8fd0'));
      b.shape('box', V(tx + .1, y + .075, tz), V(.004, .03, .065), C('#cfe6ee'));
      for (const dx of [-.06, .06]) for (const dz of [-.042, .042]) b.shape('cyl12', V(tx + dx, y + .018, tz + dz), V(.02, .012, .02), C('#2e2e2e'), { rot: E(Math.PI / 2, 0, 0) });
      for (let i = 0; i < 4; i++) b.shape('box', V(tx - .05 + (i % 2) * .04, y + .045 + Math.floor(i / 2) * .022, tz), V(.035, .02, .05), C(['#c8352e', '#f6d36b'][i % 2]));
      person(b, .14, y, .22, '#7fb8e0'); person(b, .3, y, .16, '#b9e0a5');
      return [];
    },
    // Taquería famosa: la taquería con más mesas, papel picado encima y la fila que da vuelta
    taqueria2(b, y, r, fx) {
      const smoke = shrunk(B, 'taqueria', b, y, r, fx, .78, -.06, -.1);
      papelPicado(b, -.3, .2, .32, .2, y + .2);
      [[.24, -.02, '#e4007c'], [.3, .1, '#f2c230']].forEach(([x, z, c]) => umbrella(b, x, y, z, c));
      const COL = ['#c9a7e0', '#7fb8e0', '#e98a5b', '#b9e0a5', '#f4a6b8', '#fbf6ec', '#3b6e8f'];
      for (let i = 0; i < 7; i++) { const a = -2.2 + i * .28; person(b, Math.cos(a) * .32 - .02, y, Math.sin(a) * -.32 + .02 + (i > 3 ? .02 : 0), COL[i]); }
      bar(b, V(-.32, y, -.18), V(-.32, y + .18, -.18), .006, '#6e5040');
      b.shape('box', V(-.32, y + .17, -.175), V(.11, .05, .008), C('#c8352e'));
      b.shape('box', V(-.32, y + .17, -.17), V(.08, .02, .004), C('#f6d36b'));
      return smoke;
    },
  };
}
