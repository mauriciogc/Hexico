// Modelos de Morelos: medianos (lugares típicos) y pro (emblemáticos).
// Código productivo: lo usa el juego y lo muestra el catálogo de dev/. Reciben «ctx» con:
// tile(edges, seed, terreno, opciones) → loseta base, mesh(builder) → malla, T (altura del piso).
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, cow, palm, house, ceiba, bigLeaf, foam } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, PEOPLE, DRY, EARTH, PAVE, GREEN, estadoKit, terreno } from './estado-kit.js';

const BUGAMBILIA = ['#d6338a', '#e84a9a', '#c22a7a'];
const LUSH = { grass: { top: '#8fbf62', side: '#6f9a4a' } }; // verde de tierra caliente

export function morModels(ctx) {
  const { tile, mesh, T } = ctx;
  const { parkTree, jacaranda, people, smoke, stepPyramid, tourists, templo, franja, barranca } = estadoKit(T);
  const WY = T * .35; // nivel del agua en las losetas con río o lago
  // mata de bugambilia: tres bolitas magenta
  const bugambilia = (b, x, y, z, sc, r) => { for (let i = 0; i < 3; i++) b.shape('oct1', V(x + (r() - .5) * .06 * sc, y + r() * .04 * sc, z + (r() - .5) * .06 * sc), V(.045 * sc, .035 * sc, .045 * sc), C(BUGAMBILIA[i]), { sway: .4 }); };
  // árbol frondoso de tierra caliente (laurel de la India, amate)
  const laurel = (b, x, z, sc, r) => { b.shape('trunk', V(x, T, z), V(.02 * sc, .09 * sc, .02 * sc), C('#6e5640')); for (let i = 0; i < 2; i++) b.shape('oct1', V(x + (r() - .5) * .05 * sc, T + (.14 + i * .04) * sc, z + (r() - .5) * .05 * sc), V(.09 * sc, .06 * sc, .09 * sc), C(['#3f7f3a', '#4f8f42'][i]), { sway: .4 }); };
  const wall = (b, x0, z0, x1, z1, h, col) => { const L = Math.hypot(x1 - x0, z1 - z0); b.shape('box', V((x0 + x1) / 2, T, (z0 + z1) / 2), V(.03, h, L), C(col), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); };

  // cerro de roca: un domo de columnas verticales de alto distinto (más altas al centro) con tope redondeado y matorral entre ellas
  const cerroRoca = (b, r, x, z, w, h, cols, { verde = '#6a8a44', d = .7 } = {}) => {
    b.shape('ico2', V(x, T - .05, z), V(w * .9, h * .5, w * d * .9), C(cols[0]), { jitter: .08, rand: r });
    for (let i = 0; i < 14; i++) {
      const a = (i / 13 - .5) * 2.6, rr = w * (.55 + r() * .3), cx = x + Math.sin(a) * rr, cz = z + Math.cos(a) * rr * d * .8, f = 1 - Math.abs(a) / 1.6, hh = h * (.35 + .65 * f) * (.85 + r() * .25);
      if (!inHex(cx, cz, .88)) continue;
      b.shape('box', V(cx, T - .02, cz), V(.06 + r() * .03, hh, .06), C(cols[i % cols.length]), { rot: E(0, -a, 0) });
      b.shape('ico1', V(cx, T - .02 + hh, cz), V(.04, .03, .035), C(cols[(i + 1) % cols.length]), { jitter: .2, rand: r });
      if (r() < .5) b.shape('oct1', V(cx + .02, T + hh * (.3 + r() * .4), cz + .03), V(.035, .025, .025), C(verde));
    }
    b.shape('ico1', V(x, T + h * .75, z), V(w * .45, h * .3, w * d * .4), C(cols[1 % cols.length]), { jitter: .15, rand: r });
  };

  // ================= MEDIANOS =================

  // vivero de nochebuenas: la casa de sombra con la malla enrollada a medias para ver las hileras rojas, las macetas afuera en el patio, el puesto con su letrero y la camioneta cargada
  function nochebuenaTile(seed = 301) {
    const g = tile(Array(6).fill('grass'), seed, EARTH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // la nochebuena: maceta negra, dos estrellas rojas encimadas y el centro amarillo
    const flor = (x, z, sc = 1) => { const rr = r(), col = rr < .8 ? '#d42a2a' : rr < .9 ? '#f6f1e6' : '#f4a6c0'; b.shape('box', V(x, T, z), V(.026 * sc, .024 * sc, .026 * sc), C('#2a2a2a')); b.shape('cone4', V(x, T + .03 * sc, z), V(.03 * sc, .014 * sc, .03 * sc), C(col), { rot: E(0, Math.PI / 4 + r(), 0) }); b.shape('cone4', V(x, T + .034 * sc, z), V(.024 * sc, .012 * sc, .024 * sc), C(col), { rot: E(0, r(), 0) }); };
    // la casa de sombra: postes, la malla blanca encima de la mitad de atrás y el rollo de malla
    const W = 1.0, D = .5, z0 = -.25;
    for (const x of [-W / 2, -W / 4, 0, W / 4, W / 2]) for (const s of [-1, 0, 1]) b.shape('box', V(x, T, z0 + s * D / 2), V(.01, .16, .01), C('#d9d4cc'));
    b.shape('box', V(0, T + .16, z0 - D / 4), V(W + .02, .006, D / 2 + .01), C('#f4f4f0'));
    b.shape('cyl6', V(W / 2, T + .165, z0 + .01), V(.016, W, .016), C('#e8e8e2'), { rot: E(0, 0, Math.PI / 2) });
    for (let k = 0; k < 5; k++) b.shape('box', V(-W / 2 + k * W / 4, T + .16, z0 + D / 4), V(.006, .006, D / 2), C('#c8c4bc'));
    for (let i = 0; i < 4; i++) for (let k = 0; k < 10; k++) { const x = -W / 2 + .06 + k * .098, z = z0 - D / 2 + .06 + i * .12; flor(x, z, 1.1); }
    // el patio de venta: macetas grandes en grupitos, el puesto con techito y su letrero, los compradores
    for (let i = 0; i < 12; i++) { const x = -.5 + r() * .65, z = .15 + r() * .3; if (inHex(x, z, .84)) flor(x, z, 1.3); }
    b.shape('box', V(.42, T, .2), V(.16, .06, .08), C('#a0703f')); for (const s of [-1, 1]) b.shape('box', V(.42 + s * .075, T, .2), V(.008, .13, .008), C('#6a4a2e'));
    b.shape('box', V(.42, T + .13, .2), V(.2, .006, .12), C('#3a8a5a')); b.shape('box', V(.42, T + .15, .145), V(.16, .035, .004), C('#fbf6ec')); b.shape('box', V(.42, T + .15, .143), V(.1, .012, .002), C('#d42a2a'));
    // la camioneta con la caja llena de nochebuenas
    const cx = .5, cz = .48;
    b.shape('box', V(cx, T + .01, cz), V(.16, .04, .08), C('#2f6fb5')); b.shape('box', V(cx + .05, T + .05, cz), V(.05, .04, .075), C('#2f6fb5')); b.shape('box', V(cx + .076, T + .06, cz), V(.004, .025, .06), C('#cfe6ee'));
    for (const s of [-1, 1]) for (const f of [-1, 1]) b.shape('cyl6', V(cx + s * .05, T + .01, cz + f * .04), V(.016, .006, .016), C('#2a2a2a'), { rot: E(Math.PI / 2, 0, 0) });
    for (let k = 0; k < 4; k++) b.shape('cone4', V(cx - .045 + (k % 2) * .035, T + .05, cz - .02 + Math.floor(k / 2) * .04), V(.022, .02, .022), C('#d42a2a'), { rot: E(0, k, 0) });
    tourists(b, r, 5, () => [-.2 + r() * .5, .25 + r() * .25]);
    g.add(mesh(b)); return g;
  }

  // cañaveral con trapiche: la caña alta en surcos con sus hojas largas, la parte ya cortada con las gavillas y los cortadores, el trapiche con la mula dando vueltas, las pailas humeando y el piloncillo
  function canaTile(seed = 302) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#b8a86a', side: '#98884e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // la caña: macollos de tallos altos con las hojas abiertas arriba, en surcos
    for (let row = 0; row < 7; row++) for (let k = 0; k < 9; k++) {
      const z = -.66 + row * .11, x = -.62 + k * .1 + (row % 2) * .05;
      if (!inHex(x, z, .84) || (x > .05 && z > -.15) || r() < .08) continue;
      const h = .18 + r() * .06, col = ['#7aa040', '#8ab048', '#6a9038'][Math.floor(r() * 3)];
      b.shape('cone4', V(x, T, z), V(.022, h, .022), C('#a8b860'));
      b.shape('box', V(x, T + h * .8, z), V(.11, .005, .016), C(col), { rot: E(0, r() * 3, .35), sway: .6 });
    }
    // lo ya cortado: rastrojo, las gavillas amarradas y los cortadores con sombrero y machete
    for (let i = 0; i < 6; i++) { const x = .12 + r() * .45, z = -.05 + r() * .25; if (!inHex(x, z, .84)) continue; b.shape('box', V(x, T + .012, z), V(.14, .025, .035), C('#c8b870'), { rot: E(0, r() * 3, 0) }); }
    for (let i = 0; i < 3; i++) { const x = .1 + i * .08, z = -.12; person(b, x, T, z, ['#fbf6ec', '#3a6e9a', '#c8352e'][i], true); b.shape('box', V(x + .015, T + .03, z + .01), V(.003, .03, .003), C('#c8ccd0'), { rot: E(0, 0, .6) }); }
    // el trapiche: el molino de rodillos, la viga larga y la mula que da vueltas, el bagazo
    const tx = -.25, tz = .4;
    b.shape('cyl12', V(tx, T - .002, tz), V(.2, .012, .2), C('#c8b088'));
    b.shape('box', V(tx, T, tz), V(.07, .08, .05), C('#5a4a3a')); for (let k = 0; k < 3; k++) b.shape('cyl6', V(tx - .02 + k * .02, T + .08, tz), V(.01, .04, .01), C('#7a7a7a'));
    bar(b, V(tx, T + .13, tz), V(tx + .18, T + .07, tz + .05), .012, '#8a6a4a');
    cow(b, tx + .18, T, tz + .06, .3, r, true);
    for (let k = 0; k < 4; k++) b.shape('ico1', V(tx - .12 + (r() - .5) * .06, T, tz - .05 + (r() - .5) * .06), V(.035, .02, .03), C('#d8c890'));
    // las pailas bajo su tejabán: el fuego, el humo y los conos de piloncillo
    const px = .4, pz = .38;
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(px + dx * .1, T, pz + dz * .07), V(.01, .12, .01), C('#6a4a2e'));
    b.gable(px, T + .12, pz, .24, .18, .05, C('#8a8a8a'), 0);
    b.shape('box', V(px, T, pz), V(.18, .04, .08), C('#8a6a4a')); for (let k = 0; k < 3; k++) { b.shape('cyl12', V(px - .055 + k * .055, T + .04, pz), V(.025, .012, .025), C('#3a3a3a')); b.shape('cyl12', V(px - .055 + k * .055, T + .046, pz), V(.02, .008, .02), C('#a8642a')); }
    smoke(b, px, T + .19, pz, r, 3);
    for (let k = 0; k < 6; k++) b.shape('cone6', V(px - .08 + k * .03, T, pz + .12), V(.012, .025, .012), C('#8a4a1a'), { rot: E(Math.PI, 0, 0) });
    g.add(mesh(b)); return g;
  }

  // arrozal de Jojutla: las parcelas inundadas en dos niveles con sus bordos, las matas en hileras reflejadas en el agua, el canal de riego, los campesinos trasplantando y las garzas blancas
  function arrozTile(seed = 303) {
    const g = tile(Array(6).fill('grass'), seed, LUSH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // el canal de riego que cruza por un lado
    franja(b, -.72, .55, .72, .4, .07, '#6ab0c0', { y: T - .001 }); franja(b, -.72, .5, .72, .35, .02, '#a89a70', { y: T });
    // las parcelas: cuadros de agua en dos niveles (la de atrás un poco más alta), con su bordo de tierra
    const P = [[-.4, -.38, .34, .26, .02], [.0, -.42, .32, .24, .02], [.38, -.35, .3, .26, .02], [-.4, -.06, .34, .26, 0], [.0, -.1, .32, .26, 0], [.38, -.04, .3, .26, 0], [-.2, .22, .36, .18, 0], [.25, .2, .36, .18, 0]];
    P.forEach(([x, z, w, d, y], i) => {
      if (!inHex(x, z, .78)) return;
      if (y) b.shape('box', V(x, T, z), V(w + .02, y, d + .02), C('#8a9a5a'));
      b.shape('box', V(x, T + y - .002, z), V(w + .02, .02, d + .02), C('#a89a70'));
      b.shape('box', V(x, T + y, z), V(w - .01, .02, d - .01), C(['#7fb8c8', '#8fc4c8', '#78b0c0'][i % 3]));
      // las matas: hileras de mechoncitos verdes; algunas parcelas recién plantadas, otras ya tupidas
      const den = i % 3 === 0 ? 2 : 1;
      for (let a = -w / 2 + .03; a < w / 2 - .02; a += .055 * den) for (let c = -d / 2 + .03; c < d / 2 - .02; c += .06) b.shape('cone4', V(x + a, T + y + .018, z + c), V(.012, .03 + (den > 1 ? 0 : .015), .012), C(i % 2 ? '#7ab048' : '#8ac058'));
    });
    // los campesinos trasplantando con su sombrero, las garzas blancas parada en el agua
    for (let i = 0; i < 4; i++) { const [x, z, , , y] = P[i * 2 % P.length]; person(b, x + .08, T + y + .015, z, ['#fbf6ec', '#3a6e9a', '#c8352e', '#f2c230'][i], true); }
    for (let i = 0; i < 6; i++) { const [x, z, w, d, y] = P[Math.floor(r() * P.length)]; const gx = x + (r() - .5) * w * .8, gz = z + (r() - .5) * d * .8; if (!inHex(gx, gz, .78)) continue; b.shape('box', V(gx, T + y + .015, gz), V(.003, .03, .003), C('#3a3a3a')); b.shape('ico1', V(gx, T + y + .05, gz), V(.012, .012, .022), C('#fbfbf8')); bar(b, V(gx, T + y + .055, gz + .01), V(gx, T + y + .08, gz + .018), .004, '#fbfbf8'); b.shape('cone4', V(gx, T + y + .08, gz + .03), V(.003, .016, .003), C('#f2c230'), { rot: E(1.5, 0, 0) }); }
    // los árboles de la orilla
    for (const [x, z] of [[-.62, .25], [.62, .2], [-.05, .6]]) if (inHex(x, z, .86)) laurel(b, x, z, .9, r);
    g.add(mesh(b)); return g;
  }

  // casa de fin de semana: barda cubierta de bugambilias, casa blanca con teja y terraza, alberca y palmas
  function casaFindeTile(seed = 304) {
    const g = tile(Array(6).fill('grass'), seed, LUSH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // barda alrededor con bugambilias encima
    const P = [[-.62, -.5], [.62, -.5], [.75, 0], [.62, .5], [-.62, .5], [-.75, 0]];
    for (let i = 0; i < 6; i++) { const [x0, z0] = P[i], [x1, z1] = P[(i + 1) % 6]; if (i === 3) { wall(b, x0, z0, .1, z1, .08, '#f2e6cc'); wall(b, -.1, z0, x1, z1, .08, '#f2e6cc'); } else wall(b, x0, z0, x1, z1, .08, '#f2e6cc'); for (let k = 0; k < 3; k++) { const t = (k + .5) / 3; bugambilia(b, x0 + (x1 - x0) * t, T + .08, z0 + (z1 - z0) * t, .9, r); } }
    // la casa: un piso, teja, terraza con arcos
    casa(b, -.2, T, -.28, .5, .22, .13, '#fbf6ec', { rot: 0, wins: 3 });
    b.shape('box', V(-.2, T, -.1), V(.5, .01, .12), C('#c8553d'));
    for (let i = 0; i < 4; i++) b.shape('box', V(-.4 + i * .13, T, -.05), V(.016, .1, .016), C('#fbf6ec'));
    b.shape('box', V(-.2, T + .1, -.08), V(.52, .012, .1), C('#c8553d'));
    // alberca con camastros y sombrilla
    b.shape('box', V(.1, T - .004, .22), V(.42, .026, .22), C('#e6f2f2'));
    b.shape('box', V(.1, T - .002, .22), V(.38, .026, .18), C('#4fc3d0'));
    for (const x of [-.18, -.08]) b.shape('box', V(x, T, .42), V(.05, .015, .1), C('#fbf6ec'));
    b.shape('cyl6', V(.38, T, .42), V(.004, .1, .004), C('#5a4632')); b.shape('cone8', V(.38, T + .09, .42), V(.07, .025, .07), C('#f2c230'));
    // jardín: palmas, jacaranda y pasto
    palm(b, .5, T, -.2, .9, r, false); palm(b, -.55, T, .25, .8, r, false);
    jacaranda(b, .45, .12, 1, r);
    people(b, 2, r, i => [[.05, .22], [-.13, .42]][i]);
    g.add(mesh(b));
    return g;
  }

  // cecina de Yecapixtla: tendederos con la cecina al sol, anafres humeando y mesas
  function cecinaTile(seed = 305) {
    const g = tile(Array(6).fill('grass'), seed, EARTH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // tendederos: postes, mecate y tiras de cecina
    for (const z of [-.42, -.24, -.06]) {
      for (const x of [-.5, .5]) b.shape('box', V(x, T, z), V(.012, .2, .012), C('#8a6a4a'));
      b.shape('box', V(0, T + .19, z), V(1, .004, .004), C('#d9c8a8'));
      for (let x = -.46; x < .46; x += .045) b.shape('box', V(x + (r() - .5) * .01, T + .12, z), V(.03, .07, .004), C(['#a8432e', '#8f3a28', '#b85a3a'][Math.floor(r() * 3)]), { sway: .6 });
    }
    // fonda: casita, anafres con humo y mesas con mantel
    casa(b, .3, T, .45, .3, .16, .1, '#f6d36b', { rot: Math.PI, wins: 2 });
    for (const x of [-.1, .05]) { b.shape('cyl12', V(x, T, .3), V(.035, .05, .035), C('#3a3a3a')); b.shape('cyl12', V(x, T + .05, .3), V(.04, .006, .04), C('#8a8478')); smoke(b, x, T + .08, .3, r, 2); }
    for (const [x, z, col] of [[-.42, .25, '#2fa3d9'], [-.42, .48, '#e84a8a']]) { b.shape('box', V(x, T, z), V(.22, .05, .1), C(col)); for (let k = 0; k < 3; k++) b.shape('cyl12', V(x - .07 + k * .07, T + .05, z), V(.018, .008, .018), C('#fbf6ec')); }
    people(b, 6, r, i => [[-.5, .17], [-.34, .17], [-.5, .56], [-.34, .56], [-.02, .22, true], [.15, .2]][i]);
    g.add(mesh(b));
    return g;
  }

  // río de rafting: el río que baja con sus piedras grandes y la espuma de los rápidos, las balsas amarillas con sus remeros de casco, el campamento con las casitas de campaña, la camioneta con las balsas en el techo y la selva de amates
  function raftingTile(seed = 306) {
    const g = tile(Array(6).fill('grass'), seed, LUSH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // el río: tramos que serpentean de un borde al otro, con su orilla de piedra
    const RIO = []; for (let k = 0; k <= 14; k++) { const x = -.86 + k * .123; RIO.push([x, Math.sin(k * .6) * .14 - .02]); }
    for (let k = 0; k < RIO.length - 1; k++) { const [x0, z0] = RIO[k], [x1, z1] = RIO[k + 1]; if (!inHex((x0 + x1) / 2, (z0 + z1) / 2, .9)) continue; franja(b, x0, z0, x1, z1, .32, '#b8ac98', { y: T - .004, h: .014 }); franja(b, x0, z0, x1, z1, .22, '#5fa8c0', { y: T - .002, h: .014 }); }
    // las piedras del río y la espuma de los rápidos alrededor
    for (let k = 1; k < RIO.length - 1; k++) { const [x, z] = RIO[k]; if (!inHex(x, z, .84)) continue; for (let j = 0; j < 2; j++) { const px = x + (r() - .5) * .1, pz = z + (r() - .5) * .16; b.shape('ico0', V(px, T, pz), V(.03 + r() * .02, .022, .025), C(['#8a8478', '#9a9488', '#7a7468'][j])); b.shape('box', V(px - .03, T + .008, pz), V(.04, .004, .02), C('#f4fbfc'), { rot: E(0, r() * 3, 0) }); } }
    // las balsas con sus remeros de casco amarillo y chaleco
    for (const k of [3, 8, 11]) { const [x, z] = RIO[k], [nx, nz] = RIO[k + 1], a = Math.atan2(nx - x, nz - z); b.shape('cyl12', V(x, T + .004, z), V(.05, .02, .09), C('#f2c230'), { rot: E(0, a, 0) }); for (let j = 0; j < 4; j++) { const px = x + Math.sin(a) * (j - 1.5) * .035 + Math.cos(a) * (j % 2 ? .025 : -.025), pz = z + Math.cos(a) * (j - 1.5) * .035 - Math.sin(a) * (j % 2 ? .025 : -.025); b.shape('box', V(px, T + .02, pz), V(.016, .02, .014), C('#e8433a')); b.shape('oct1', V(px, T + .045, pz), V(.01, .01, .01), C('#f2c230')); } }
    // el campamento: casitas de campaña, la palapa y la camioneta con las balsas arriba
    for (const [x, z, c] of [[-.4, -.5, '#2f6fb5'], [-.22, -.55, '#f07a1a'], [-.48, .45, '#3a9a6a']]) if (inHex(x, z, .84)) b.shape('cone4', V(x, T, z), V(.06, .06, .05), C(c), { rot: E(0, Math.PI / 4, 0) });
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(.1 + dx * .05, T, -.5 + dz * .04), V(.006, .08, .006), C('#8a6c4a')); b.shape('cone6', V(.1, T + .075, -.5), V(.1, .06, .08), C('#d9b36a'));
    const vx = .45, vz = .45;
    b.shape('box', V(vx, T + .01, vz), V(.16, .045, .08), C('#e8e2d4')); b.shape('box', V(vx + .03, T + .055, vz), V(.08, .035, .075), C('#e8e2d4')); b.shape('cyl12', V(vx, T + .095, vz), V(.03, .015, .07), C('#f2c230'), { rot: E(0, Math.PI / 2, 0) });
    for (const s of [-1, 1]) for (const f of [-1, 1]) b.shape('cyl6', V(vx + s * .05, T + .01, vz + f * .04), V(.016, .006, .016), C('#2a2a2a'), { rot: E(Math.PI / 2, 0, 0) });
    // los amates y la selva en las orillas
    for (let i = 0; i < 8; i++) { const x = (r() - .5) * 1.6, z = (r() - .5) * 1.4; if (!inHex(x, z, .84) || RIO.some(([rx, rz]) => Math.hypot(x - rx, z - rz) < .22) || Math.hypot(x - vx, z - vz) < .15) continue; (i % 3 ? laurel : (b, x, z, sc, r) => ceiba(b, x, T, z, sc, r))(b, x, z, .85, r); }
    tourists(b, r, 3, () => [.1 + (r() - .5) * .15, -.4]);
    g.add(mesh(b)); return g;
  }

  // ================= PRO =================

  // El Tepozteco: la sierra de peñas verticales como columnas, con la vegetación entre ellas, la pirámide chiquita en la orilla del risco, la vereda en zigzag con su escalera, y Tepoztlán abajo con su ex convento
  function tepozteco() {
    const g = tile(Array(6).fill('grass'), 315, LUSH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(315);
    const RO = ['#a8785a', '#98684a', '#b8886a', '#8a5a42'];
    // la sierra: dos domos de columnas de roca rojiza
    cerroRoca(b, r, -.3, -.5, .3, .42, RO); cerroRoca(b, r, .2, -.52, .26, .36, RO);
    // la cima con la pirámide: una repisa de roca y el templo escalonado arriba
    const px = .2, pz = -.52, py = T + .34;
    
    for (let k = 0; k < 3; k++) b.shape('box', V(px, py + k * .025, pz), V(.12 - k * .025, .025, .09 - k * .02), C(['#c8b898', '#b8a888', '#d0c0a0'][k]));
    b.shape('box', V(px, py + .075, pz), V(.04, .03, .035), C('#a89878'));
    // la vereda en zigzag que sube, con su escalera de piedra
    for (let k = 0; k < 8; k++) { const t = k / 7, x = .1 + Math.sin(t * 6) * .1, z = .15 - t * .45; b.shape('box', V(x, T - .002, z), V(.06, .012, .06), C('#c8b898'), { rot: E(0, t * 3, 0) }); }
    // Tepoztlán abajo: casas de teja, el ex convento con su atrio y la gente subiendo
    b.shape('box', V(-.3, T, .32), V(.2, .14, .14), C('#e8dcc4')); b.shape('box', V(-.38, T, .32), V(.06, .22, .06), C('#e8dcc4')); b.shape('cone4', V(-.38, T + .22, .32), V(.04, .05, .04), C('#c8553d'), { rot: E(0, Math.PI / 4, 0) });
    b.shape('box', V(-.3, T - .002, .48), V(.28, .012, .14), C('#d8ccb2'));
    for (let i = 0; i < 9; i++) { const x = -.68 + (i % 5) * .3 + (r() - .5) * .05, z = .15 + Math.floor(i / 5) * .35 + (r() - .5) * .05; if (!inHex(x, z, .84) || Math.hypot(x + .3, z - .35) < .2) continue; house(b, x, T, z, .12, .1, .08, ['#fbf6ec', '#e8b4a0', '#f6d36b', '#e8dcc4'][i % 4], 0, r); }
    for (let i = 0; i < 6; i++) { const x = (r() - .5) * 1.4, z = .05 + r() * .5; if (inHex(x, z, .84) && Math.hypot(x + .3, z - .35) > .2) laurel(b, x, z, .8, r); }
    for (let k = 0; k < 4; k++) { const t = k / 5, x = .1 + Math.sin(t * 6) * .1, z = .15 - t * .45; person(b, x, T, z, PEOPLE[k]); }
    g.add(mesh(b)); return g;
  }

  // Xochicalco: la pirámide de la Serpiente Emplumada con sus relieves, el juego de pelota y las terrazas
  function xochicalco() {
    const g = tile(Array(6).fill('grass'), 312, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(312);
    // terrazas de la acrópolis
    b.shape('box', V(-.1, T - .004, -.1), V(1.1, .04, .8), C('#b8a07a'));
    b.shape('box', V(-.15, T + .036, -.18), V(.8, .03, .5), C('#c4ae88'));
    const y0 = T + .066;
    // la pirámide: talud con la serpiente labrada en relieve, tablero y muros del templo arriba
    const cx = -.15, cz = -.2, W = .44;
    b.shape('frustum4', V(cx, y0, cz), V(W, .09, W), C('#9a9a88'));
    for (const s of [-1, 1]) for (let k = 0; k < 7; k++) { const t = -W * .4 + k * W * .8 / 6; b.shape('box', V(cx + t, y0 + .03 + Math.sin(k * 1.3) * .015, cz + s * W * .45), V(.06, .016, .01), C('#7f8a6a'), { rot: E(0, 0, Math.cos(k * 1.3) * .5) }); }
    b.shape('box', V(cx, y0 + .09, cz), V(W * .82, .05, W * .82), C('#a8a896'));
    for (let k = 0; k < 6; k++) b.shape('box', V(cx - W * .32 + k * W * .128, y0 + .1, cz + W * .41 + .002), V(.03, .03, .004), C('#6e6e5e'));
    for (const [x, z, w, d] of [[0, -.15, .3, .02], [-.15, 0, .02, .3], [.15, 0, .02, .3]]) b.shape('box', V(cx + x, y0 + .14, cz + z), V(w, .05, d), C('#b0ae9a'));
    bar(b, V(cx, y0, cz + W / 2 + .06), V(cx, y0 + .09, cz + W * .41), .1, '#cbc4ac', .02);
    // juego de pelota en forma de I con sus anillos
    const jx = .42, jz = .32;
    b.shape('box', V(jx, T - .002, jz), V(.1, .02, .42), C('#d8c8a6'));
    for (const s of [-1, 1]) { b.shape('box', V(jx + s * .09, T, jz), V(.08, .06, .38), C('#9a8a70')); b.shape('box', V(jx, T, jz + s * .26), V(.3, .03, .1), C('#a8987a')); b.shape('cyl12', V(jx + s * .05, T + .05, jz), V(.016, .006, .016), C('#d8d0bc'), { rot: E(0, 0, Math.PI / 2) }); }
    // magueyes, nopales y visitantes
    tourists(b, r, 8, () => { const x = (r() - .5) * 1, z = .25 + r() * .4; return inHex(x, z, .84) && Math.abs(x - jx) > .15 ? [x, z] : null; });
    for (const [x, z] of [[.62, -.3], [-.7, .2], [.2, .62]]) if (inHex(x, z, .9)) parkTree(b, x, z, .9, r);
    g.add(mesh(b));
    return g;
  }

  // Palacio de Cortés (Cuernavaca): el palacio-fortaleza con galería de arcos en dos pisos y la plaza enfrente
  function palacioCortes() {
    const g = tile(Array(6).fill('grass'), 313, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(313);
    const ST = '#a89a88', ST2 = '#bfb2a0';
    // cuerpo de piedra
    b.shape('box', V(0, T, -.32), V(1, .3, .26), C(ST));
    b.shape('box', V(0, T + .3, -.32), V(1.02, .02, .28), C('#c8553d'));
    // galería de arcos: abajo y arriba, al frente (+z)
    const fz = -.19;
    for (const [y, h] of [[0, .13], [.15, .12]]) for (let i = 0; i < 9; i++) {
      const x = -.4 + i * .1;
      b.shape('box', V(x, T + y, fz + .002), V(.06, h * .72, .006), C('#3a3430'));
      b.shape('cyl12', V(x, T + y + h * .72, fz + .002), V(.03, .006, .03), C('#3a3430'), { rot: E(Math.PI / 2, 0, 0) });
    }
    b.shape('box', V(0, T + .14, fz + .02), V(.96, .012, .04), C(ST2));
    // torres de los extremos
    for (const s of [-1, 1]) { b.shape('box', V(s * .52, T, -.32), V(.16, .36, .3), C(ST2)); for (let k = 0; k < 4; k++) b.shape('box', V(s * .52 - .06 + k * .04, T + .36, -.18), V(.02, .025, .02), C(ST2)); }
    // la plaza: laureles, bancas, kiosko chico y gente
    for (const [x, z] of [[-.5, .2], [-.25, .45], [.25, .45], [.5, .2], [-.6, .5], [.6, .5]]) if (inHex(x, z, .9)) laurel(b, x, z, 1.05, r);
    b.shape('cyl12', V(0, T, .3), V(.12, .03, .12), C('#e6e0d2'));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; b.shape('cyl6', V(Math.cos(a) * .09, T + .03, .3 + Math.sin(a) * .09), V(.006, .1, .006), C('#ffffff')); }
    b.shape('cone8', V(0, T + .13, .3), V(.13, .07, .13), C('#3a8f6a'));
    tourists(b, r, 9, () => { const x = (r() - .5) * 1, z = .0 + r() * .6; return inHex(x, z, .84) ? [x, z] : null; });
    g.add(mesh(b));
    return g;
  }

  // Catedral de Cuernavaca: el gran atrio arbolado con barda almenada, la nave-fortaleza,
  // la torre con cúpula de azulejo y la capilla de la Tercera Orden
  function catedralCuernavaca() {
    const g = tile(Array(6).fill('grass'), 314, { grass: { top: '#c9c0a8', side: '#aaa08a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(314);
    const W = '#e8dcc0', W2 = '#d8c8a6';
    // nave larga con almenas y contrafuertes
    b.shape('box', V(-.1, T, -.32), V(.6, .28, .2), C(W));
    for (let x = -.38; x < .2; x += .05) b.shape('box', V(x, T + .28, -.22), V(.022, .03, .02), C(W2));
    for (let x = -.35; x < .2; x += .14) b.shape('box', V(x, T, -.21), V(.035, .24, .03), C(W2));
    // torre con su cúpula amarilla
    const tx = .3, tz = -.3;
    b.shape('box', V(tx, T, tz), V(.12, .38, .12), C(W));
    b.shape('box', V(tx, T + .38, tz), V(.1, .08, .1), C(W2));
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) b.shape('box', V(tx + dx * .05, T + .39, tz + dz * .05), V(dz ? .04 : .005, .05, dx ? .04 : .005), C('#3a2a1e'));
    b.shape('ico2', V(tx, T + .46, tz), V(.05, .06, .05), C('#f2c230'));
    // capilla de la Tercera Orden con fachada colorida
    b.shape('box', V(-.5, T, .0), V(.16, .16, .24), C(W));
    b.shape('box', V(-.5, T, .121), V(.14, .14, .006), C('#e0b878'));
    b.shape('box', V(-.5, T, .125), V(.04, .06, .004), C('#4a3a2e'));
    b.shape('ico1', V(-.5, T + .17, -.04), V(.05, .05, .05), C('#e8b860'));
    // atrio enorme: barda almenada y árboles
    for (const [x0, z0, x1, z1] of [[-.7, .62, .7, .62], [-.7, -.5, -.7, .62], [.7, -.5, .7, .62]]) { wall(b, x0, z0, x1, z1, .07, W); const L = Math.hypot(x1 - x0, z1 - z0); for (let t = .02; t < L; t += .06) b.shape('box', V(x0 + (x1 - x0) * t / L, T + .07, z0 + (z1 - z0) * t / L), V(.022, .022, .022), C(W2)); }
    for (let i = 0; i < 12; i++) { const x = -.6 + (i % 4) * .4 + (r() - .5) * .08, z = .02 + Math.floor(i / 4) * .2 + (r() - .5) * .05; if (inHex(x, z, .86) && !(Math.abs(x + .1) < .12 && z < .3)) (i % 3 ? laurel(b, x, z, .9, r) : jacaranda(b, x, z, .9, r)); }
    tourists(b, r, 6, () => [-.15 + (r() - .5) * .2, -.1 + r() * .5]);
    g.add(mesh(b));
    return g;
  }

  // Jardín Borda: las terrazas con sus balaustradas y escalinatas, las fuentes, el gran estanque con lanchitas, los arcos de la pérgola, los mangos y la casa del museo
  function jardinBorda() {
    const g = tile(Array(6).fill('grass'), 316, LUSH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(316);
    const CA = '#e8dcc4', CA2 = '#d8c8a8';
    // la casa-museo arriba, con su portal
    b.shape('box', V(.0, T, -.55), V(.5, .14, .14), C('#f2e6cc')); b.shape('box', V(.0, T + .14, -.55), V(.52, .015, .16), C('#c8553d'));
    for (let k = 0; k <= 6; k++) b.shape('box', V(-.22 + k * .073, T, -.475), V(.016, .08, .016), C(CA));
    // tres terrazas bajando hacia el estanque, cada una con balaustrada y una fuente al centro
    for (let t = 0; t < 3; t++) {
      const z = -.36 + t * .16, y = .06 - t * .02;
      b.shape('box', V(0, T, z), V(.84 - t * .04, y + .01, .16), C(t % 2 ? '#7fae5a' : '#8fbf62'));
      for (let k = 0; k < 14; k++) b.shape('box', V(-.39 + t * .02 + k * .059, T + y, z + .075), V(.012, .03, .012), C(CA));
      b.shape('box', V(0, T + y + .03, z + .075), V(.82 - t * .04, .008, .014), C(CA));
      b.shape('cyl12', V(0, T + y, z), V(.04, .02, .04), C(CA2)); b.shape('cyl12', V(0, T + y + .004, z), V(.032, .02, .032), C('#7fc8d8')); b.shape('oct1', V(0, T + y + .04, z), V(.012, .025, .012), C('#e8f6fa'), { sway: .5 });
      for (const s of [-1, 1]) laurel(b, s * .3, z, .55, r);
    }
    // las escalinatas del centro y la pérgola de arcos a un lado
    for (let i = 0; i < 4; i++) b.shape('box', V(.2, T, -.27 + i * .1), V(.08, .05 - i * .012, .04), C(CA2));
    for (let k = 0; k < 5; k++) { const z = -.3 + k * .11; for (const s of [-1, 1]) b.shape('box', V(-.62 + s * .04, T, z), V(.012, .1, .012), C(CA)); b.shape('box', V(-.62, T + .1, z), V(.1, .012, .012), C(CA)); }
    // el estanque grande con su orilla, la fuente y las lanchitas
    b.shape('box', V(0, T - .004, .32), V(.74, .025, .3), C(CA2)); b.shape('box', V(0, T - .002, .32), V(.68, .025, .24), C('#5fb3c8'));
    for (const [x, z, c] of [[-.15, .3, '#e8433a'], [.1, .38, '#f2c230'], [.25, .26, '#2f6fb5']]) { b.shape('box', V(x, T + .02, z), V(.03, .015, .07), C(c), { rot: E(0, r() * 3, 0) }); person(b, x, T + .022, z, PEOPLE[Math.floor(r() * 8)]); }
    // los mangos en las orillas
    for (const [x, z] of [[-.62, .2], [.62, .15], [-.55, .5], [.5, .52], [.62, -.25]]) if (inHex(x, z, .88)) laurel(b, x, z, 1, r);
    tourists(b, r, 5, () => [(r() - .5) * .6, -.3 + r() * .3]);
    g.add(mesh(b)); return g;
  }

  // Teopanzolco: la pirámide de los templos gemelos (dos escalinatas, dos templos arriba) en su parque
  function teopanzolco() {
    const g = tile(Array(6).fill('grass'), 316, LUSH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(316);
    b.shape('box', V(0, T - .004, -.05), V(.8, .02, .7), C('#d8c8a6'));
    const W = .56, cz = -.12;
    let w = W, y = T;
    for (let i = 0; i < 4; i++) { b.shape('frustum4', V(0, y, cz), V(w, .06, w * .85), C(i % 2 ? '#a89070' : '#b49a7a')); y += .06; w *= .82; }
    // dos escalinatas y dos templos
    for (const s of [-1, 1]) {
      bar(b, V(s * .09, T, cz + W * .425 + .03), V(s * .07, y, cz + w * .4), .1, '#d8c8a6', .02);
      b.shape('box', V(s * .08, y, cz - .02), V(.12, .07, .12), C('#c4ae94'));
      b.shape('box', V(s * .08, y, cz + .04), V(.04, .05, .006), C('#3a2a1e'));
    }
    b.shape('box', V(0, T, .35), V(.3, .03, .12), C('#a89070'));
    for (const [x, z] of [[-.6, -.3], [.6, -.3], [-.62, .3], [.62, .3], [-.3, .58], [.3, .58], [0, -.62]]) if (inHex(x, z, .9)) (r() < .5 ? laurel : jacaranda)(b, x, z, 1, r);
    tourists(b, r, 7, () => { const x = (r() - .5) * .7, z = .25 + r() * .3; return [x, z]; });
    g.add(mesh(b));
    return g;
  }

  // Las Estacas: el río de agua cristalina donde se ve el fondo verde, la gente flotando con chaleco, los muelles y escaleritas para meterse, las palapas, las hamacas, las palmas y los amates
  function lasEstacas() {
    const g = tile(Array(6).fill('grass'), 317, LUSH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(317);
    // el río en curva: orilla, agua clara turquesa, el fondo con las plantas verdes y lo más hondo
    const RIO = []; for (let k = 0; k <= 12; k++) { const z = -.82 + k * .137; RIO.push([Math.sin(k * .55) * .18, z]); }
    for (let k = 0; k < RIO.length - 1; k++) { const [x0, z0] = RIO[k], [x1, z1] = RIO[k + 1]; if (!inHex((x0 + x1) / 2, (z0 + z1) / 2, .9)) continue; franja(b, x0, z0, x1, z1, .34, '#c8bca0', { y: T - .004, h: .014 }); franja(b, x0, z0, x1, z1, .26, '#7fd8e0', { y: T - .002, h: .014 }); franja(b, x0, z0, x1, z1, .1, '#4fc0d0', { y: T, h: .014 }); }
    for (let k = 1; k < RIO.length - 1; k++) { const [x, z] = RIO[k]; if (!inHex(x, z, .84)) continue; for (let j = 0; j < 3; j++) b.shape('oct1', V(x + (r() - .5) * .18, T + .008, z + (r() - .5) * .1), V(.03, .005, .015), C(['#4f9a6a', '#5faa70'][j % 2]), { rot: E(0, r() * 3, 0) }); }
    // los nadadores flotando con su chaleco naranja
    for (let i = 0; i < 6; i++) { const [x, z] = RIO[2 + Math.floor(r() * 9)]; b.shape('box', V(x + (r() - .5) * .12, T + .012, z), V(.022, .012, .03), C('#f07a1a')); }
    // los muelles con escalerita de un lado y las palapas con hamacas
    for (const k of [3, 7, 10]) { const [x, z] = RIO[k], s = k % 2 ? 1 : -1; b.shape('box', V(x + s * .19, T + .006, z), V(.12, .012, .06), C('#a0703f')); for (let j = 0; j < 3; j++) b.shape('box', V(x + s * (.13 - j * .02), T - .01 + j * .006, z), V(.02, .004, .05), C('#8a6a4a')); }
    for (const [x, z] of [[-.5, -.3], [.52, .1], [-.45, .4]]) if (inHex(x, z, .84)) { for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(x + dx * .045, T, z + dz * .045), V(.006, .08, .006), C('#8a6c4a')); b.shape('cone6', V(x, T + .075, z), V(.1, .06, .1), C('#d9b36a')); b.shape('box', V(x, T + .03, z), V(.08, .006, .025), C(['#e84a8a', '#2fa3d9', '#f2c230'][Math.floor(r() * 3)]), { rot: E(0, .3, 0) }); }
    // palmas y amates en las orillas
    for (let i = 0; i < 14; i++) { const x = (r() - .5) * 1.6, z = (r() - .5) * 1.5; if (!inHex(x, z, .86) || RIO.some(([rx, rz]) => Math.hypot(x - rx, z - rz) < .22)) continue; if (i % 2) palm(b, x, T, z, .9 + r() * .2, r, false); else laurel(b, x, z, .85, r); }
    tourists(b, r, 4, () => { const [x, z] = RIO[3 + Math.floor(r() * 7)]; return [x + (r() < .5 ? -1 : 1) * .22, z]; });
    g.add(mesh(b)); return g;
  }

  // Lago de Tequesquitengo: el lago con la torre de la iglesia sumergida asomando del agua, la lancha jalando al esquiador con su estela, las casas con sus muelles y los cerros alrededor
  function tequesquitengo() {
    const E6 = ['water', 'water', 'water', 'water', 'grass', 'grass'];
    const g = tile(E6, 318, LUSH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(318), K = terreno(E6, 318, T);
    // la torre de la iglesia que se quedó bajo el agua: el campanario y la cruz asomando
    const [tx, tz] = K.pts(['water'], 1, r, { aparte: ['grass'], d: .3 })[0] || [-.2, .3];
    b.shape('box', V(tx, WY - .02, tz), V(.07, .12, .07), C('#d8ccb2')); b.shape('box', V(tx, WY + .1, tz), V(.075, .012, .075), C('#c8bca6'));
    for (const [dx, dz] of [[1, 0], [0, 1]]) b.shape('box', V(tx + dx * .036, WY + .05, tz + dz * .036), V(dx ? .004 : .025, .035, dz ? .004 : .025), C('#3a3028'));
    b.shape('ico1', V(tx, WY + .13, tz), V(.035, .03, .035), C('#c8bca6')); b.shape('box', V(tx, WY + .16, tz), V(.004, .04, .004), C('#5a4632')); b.shape('box', V(tx, WY + .18, tz), V(.02, .004, .004), C('#5a4632'));
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28; foam(b, tx + Math.cos(a) * .06, WY + .004, tz + Math.sin(a) * .06, .03, a); }
    // las casas de fin de semana con alberca y su muelle que llega al agua
    for (const [x, z] of K.pts(['grass'], 30, r, { sep: .14, m: .84 }).filter(p => !K.lejos(p[0], p[1], ['water'], .22) && K.lejos(p[0], p[1], ['water'], .04)).slice(0, 7)) {
      house(b, x, T, z, .12, .1, .08, ['#fbf6ec', '#f6d36b', '#e8b4a0', '#e8dcc4'][Math.floor(r() * 4)], 0, r);
      let wz = z; for (let k = 0; k < 10 && !K.es(x, wz, ['water']); k++) wz += .03;
      if (K.es(x, wz, ['water'])) franja(b, x + .03, z + .05, x + .03, wz + .08, .03, '#a0703f', { y: T - .01, h: .012 });
    }
    for (const [x, z] of K.pts(['grass'], 30, r, { sep: .1, aparte: ['water'], d: .08 }).slice(0, 6)) palm(b, x, T, z, .85, r, false);
    // los cerros alrededor del lago
    for (const [x, z, s] of [[.45, -.5, .2], [.15, -.6, .15]]) if (inHex(x, z, .9 - s)) b.shape('ico2', V(x, T - .06, z), V(s * 1.3, s * 1.1, s), C('#6f9a4a'), { jitter: .08, rand: r });
    g.add(mesh(b));
    // la lancha con el esquiador y su estela, dando vueltas
    const lb = new Builder(); lb.shape('box', V(0, 0, 0), V(.05, .025, .12), C('#fbf6ec')); lb.shape('box', V(0, .025, -.02), V(.045, .015, .04), C('#c8352e')); lb.shape('cone4', V(0, 0, .07), V(.025, .04, .015), C('#fbf6ec'), { rot: E(Math.PI / 2, 0, 0) });
    for (let k = 0; k < 4; k++) lb.shape('box', V(0, -.006, -.08 - k * .05), V(.03 + k * .02, .004, .05), C('#e8f6fa'));
    bar(lb, V(0, .02, -.06), V(0, .03, -.28), .002, '#3a3a3a'); person(lb, 0, 0, -.3, '#f2c230'); lb.shape('box', V(0, -.004, -.3), V(.012, .004, .06), C('#e8433a'));
    const boat = mesh(lb); g.add(boat);
    g.userData.update = t => { const a = t * .25; boat.position.set(-.1 + Math.cos(a) * .3, WY + .006, .25 + Math.sin(a) * .25); boat.rotation.y = -a; };
    return g;
  }

  // Lagunas de Zempoala: lagunas entre el bosque de oyamel, con neblina y caballos
  function zempoala() {
    const g = tile(Array(6).fill('forest'), 319, { forest: { top: '#7fa862', side: '#5f8a4a' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(319);
    const lakes = [[-.2, .05, .28, .2], [.32, -.22, .17, .13], [.3, .35, .12, .1]];
    for (const [x, z, rx, rz] of lakes) { b.shape('cyl12', V(x, T - .004, z), V(rx + .03, .02, rz + .03), C('#c9b896')); b.shape('cyl12', V(x, T - .002, z), V(rx, .02, rz), C('#4f8fa8')); }
    for (let i = 0; i < 34; i++) { const x = (r() - .5) * 1.8, z = (r() - .5) * 1.6; if (!inHex(x, z, .9) || lakes.some(([lx, lz, rx, rz]) => ((x - lx) / (rx + .06)) ** 2 + ((z - lz) / (rz + .06)) ** 2 < 1)) continue; fir(b, x, T, z, .75 + r() * .4, r); }
    // neblina que se queda en el bosque
    for (const [x, y, z] of [[-.5, .2, -.35], [.1, .26, -.55], [.55, .18, .1]]) for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (k - 1) * .08, T + y + (k === 1 ? .02 : 0), z), V(.09, .035, .06), C('#f6f8f8'), { sway: .3 });
    for (let i = 0; i < 3; i++) cow(b, -.2 + i * .07, T, .32, 1 + i * .3, r, true);
    people(b, 2, r, i => [[-.05, .38, true], [.08, -.25]][i]);
    g.add(mesh(b));
    return g;
  }

  // Chalcatzingo: los dos cerros de roca, la peña con el relieve de «El Rey» sentado en la boca de la cueva, las terrazas de la zona arqueológica con su estela y los campos al pie
  function chalcatzingo() {
    const g = tile(Array(6).fill('grass'), 321, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(321);
    const RO = ['#a89880', '#988870', '#b8a890'];
    // los dos cerros: domos de roca con estrías verticales y matorral en las grietas
    cerroRoca(b, r, -.3, -.4, .3, .46, RO, { verde: '#7a8a4a' }); cerroRoca(b, r, .25, -.46, .24, .38, RO, { verde: '#7a8a4a' });
    // el relieve de «El Rey»: la boca de la cueva estilizada en la peña, con la figura sentada adentro
    const rx = -.18, rz = -.13, ry = T + .1;
    b.shape('box', V(rx, ry - .02, rz), V(.16, .14, .02), C('#c8b898'), { rot: E(-.2, .3, 0) });
    b.shape('cyl12', V(rx, ry + .05, rz + .015), V(.05, .006, .04), C('#5a4a3a'), { rot: E(Math.PI / 2 - .2, 0, -.3) });
    b.shape('box', V(rx, ry + .03, rz + .018), V(.02, .04, .006), C('#8a7a5e'), { rot: E(-.2, .3, 0) });
    for (let k = 0; k < 3; k++) b.shape('oct1', V(rx - .04 + k * .04, ry + .1, rz + .01), V(.012, .02, .006), C('#8a7a5e'));
    // las terrazas de la zona arqueológica, la estela y la plataforma
    for (let k = 0; k < 3; k++) b.shape('box', V(.1, T, .05 + k * .1), V(.6 - k * .1, .025 * (3 - k), .1), C(['#c8b898', '#bca888', '#d0c0a0'][k]));
    b.shape('box', V(.32, T, .2), V(.04, .14, .025), C('#b8a888')); b.shape('box', V(.32, T + .05, .214), V(.025, .07, .004), C('#8a7a5e'));
    b.shape('frustum4', V(-.25, T, .15), V(.18, .06, .14), C('#bca888'));
    // los campos de sorgo y milpa al pie, y los huizaches
    for (let k = 0; k < 18; k++) { const x = -.6 + (k % 9) * .14, z = .45 + Math.floor(k / 9) * .1; if (inHex(x, z, .84)) b.shape('cone4', V(x, T, z), V(.03, .08, .03), C('#c8a050')); }
    for (let i = 0; i < 5; i++) { const x = (r() - .5) * 1.4, z = (r() - .5) * .4 + .1; if (!inHex(x, z, .84)) continue; b.shape('trunk', V(x, T, z), V(.01, .05, .01), C('#5a4a36')); b.shape('oct1', V(x, T + .07, z), V(.07, .03, .07), C('#7a8a4a')); }
    tourists(b, r, 4, () => [.05 + (r() - .5) * .3, .1 + r() * .15]);
    g.add(mesh(b)); return g;
  }

  // Ex convento de Tepoztlán: el templo con su atrio de capillas posas, el claustro
  // y el tianguis de colores enfrente
  function conventoTepoztlan() {
    const g = tile(Array(6).fill('grass'), 321, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(321);
    const W = '#e6dcc4', W2 = '#cfc0a0';
    // templo con fachada y espadaña
    b.shape('box', V(-.1, T, -.4), V(.2, .26, .4), C(W));
    b.shape('box', V(-.1, T, -.195), V(.22, .3, .02), C(W2));
    b.shape('box', V(-.1, T, -.183), V(.06, .1, .006), C('#4a3a2e'));
    b.shape('box', V(-.1, T + .3, -.195), V(.1, .06, .02), C(W2));
    b.shape('box', V(-.1, T + .31, -.182), V(.025, .03, .004), C('#3a2a1e'));
    // claustro de dos pisos al lado
    b.shape('box', V(.2, T, -.4), V(.32, .18, .3), C(W));
    for (let i = 0; i < 5; i++) for (const y of [.02, .1]) b.shape('box', V(.08 + i * .06, T + y, -.248), V(.035, .055, .004), C('#5a4a3a'));
    b.shape('box', V(.2, T + .18, -.4), V(.33, .012, .31), C('#c8553d'));
    // atrio con las cuatro capillas posas en las esquinas
    for (const [x, z] of [[-.55, -.1], [.45, -.1], [-.55, .25], [.45, .25]]) { b.shape('box', V(x, T, z), V(.1, .09, .1), C(W)); b.shape('cone4', V(x, T + .09, z), V(.075, .06, .075), C(W2)); }
    for (const [x, z] of [[-.3, .1], [.2, .1]]) parkTree(b, x, z, 1.05, r);
    // tianguis al frente, con lonas de colores
    const LON = ['#e84a8a', '#2fa3d9', '#f2c230', '#4caf50', '#f07a3a'];
    for (let i = 0; i < 7; i++) { const x = -.55 + i * .17, z = .52; if (!inHex(x, z, .86)) continue; b.shape('box', V(x, T, z), V(.12, .045, .08), C('#a0703f')); for (let k = 0; k < 2; k++) b.shape('ico0', V(x - .025 + k * .05, T + .055, z), V(.02, .018, .02), C(['#e74c3c', '#f1c40f', '#2ecc71'][(i + k) % 3])); b.shape('box', V(x, T + .14, z), V(.16, .008, .13), C(LON[i % 5]), { rot: E(.12, 0, 0) }); }
    tourists(b, r, 10, () => { const x = (r() - .5) * 1.1, z = .05 + r() * .6; return inHex(x, z, .84) ? [x, z] : null; });
    g.add(mesh(b));
    return g;
  }

  // Hacienda de Vista Hermosa: el casco de cantera rojiza, la chimenea del ingenio,
  // el acueducto de arcos que llega a la alberca y las bugambilias
  function haciendaAzucarera() {
    const g = tile(Array(6).fill('grass'), 322, LUSH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(322);
    const ROJ = '#b86a4a', ROJ2 = '#a85a3a';
    // casco con patio y arcos
    b.shape('box', V(-.25, T, -.35), V(.5, .18, .14), C(ROJ));
    b.shape('box', V(-.45, T, -.15), V(.12, .18, .34), C(ROJ));
    for (let i = 0; i < 5; i++) b.shape('box', V(-.43 + i * .09, T + .02, -.278), V(.05, .1, .004), C('#3a2a20'));
    b.shape('box', V(-.25, T + .18, -.35), V(.52, .014, .16), C(ROJ2));
    // la chimenea alta del ingenio
    b.shape('cyl12', V(.2, T, -.45), V(.05, .5, .05), C('#a85a3a'));
    b.shape('cyl12', V(.2, T + .5, -.45), V(.06, .03, .06), C('#8a4a2a'));
    b.shape('box', V(.2, T, -.45), V(.14, .08, .14), C(ROJ2));
    // acueducto de arcos que baja a la alberca
    for (let i = 0; i < 6; i++) { const x = -.15 + i * .1; b.shape('box', V(x, T, .0), V(.025, .14, .05), C(ROJ)); }
    b.shape('box', V(.1, T + .14, 0), V(.56, .03, .06), C(ROJ2));
    for (let i = 0; i < 5; i++) b.shape('cyl12', V(-.1 + i * .1, T + .14, 0), V(.038, .052, .038), C(ROJ), { rot: E(Math.PI / 2, 0, 0) });
    // alberca grande entre ruinas
    b.shape('box', V(.25, T - .004, .32), V(.56, .026, .3), C('#e6dcc6'));
    b.shape('box', V(.25, T - .002, .32), V(.52, .026, .26), C('#4fc3d0'));
    for (const [x, z] of [[-.3, .2], [-.35, .45], [.6, -.1], [.55, .6]]) if (inHex(x, z, .9)) bugambilia(b, x, T, z, 1.2, r);
    for (const [x, z] of [[-.6, .3], [.62, .1], [-.1, .6]]) if (inHex(x, z, .9)) palm(b, x, T, z, .9, r, false);
    people(b, 4, r, i => [[.15, .32], [.3, .28], [-.1, .35], [0, -.15]][i]);
    g.add(mesh(b));
    return g;
  }

  // Monumento a Emiliano Zapata (Cuautla): Zapata a caballo sobre su pedestal en la plaza
  function zapata() {
    const g = tile(Array(6).fill('grass'), 323, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(323);
    const BR = '#5a4a3a', BR2 = '#6e5a46';
    // pedestal escalonado de cantera
    b.shape('box', V(0, T, 0), V(.42, .03, .42), C('#d8ccb2'));
    b.shape('box', V(0, T + .03, 0), V(.3, .04, .3), C('#cfc0a0'));
    b.shape('box', V(0, T + .07, 0), V(.22, .16, .12), C('#e6dcc6'));
    b.shape('box', V(0, T + .12, .062), V(.12, .04, .004), C(BR));
    // el caballo (de bronce) con la pata levantada
    const y = T + .23;
    b.shape('box', V(0, y + .07, 0), V(.07, .07, .2), C(BR));
    b.shape('box', V(0, y + .13, .1), V(.04, .08, .05), C(BR), { rot: E(-.6, 0, 0) });
    b.shape('box', V(0, y + .16, .14), V(.035, .035, .07), C(BR2), { rot: E(.3, 0, 0) });
    for (const [x, z, rx] of [[-.025, -.07, 0], [.025, -.07, 0], [-.025, .07, 0], [.025, .07, -.9]]) b.shape('box', V(x, y + (rx ? .04 : 0), z), V(.016, .075, .016), C(BR), { rot: E(rx, 0, 0) });
    b.shape('box', V(0, y + .06, -.11), V(.014, .07, .014), C(BR), { rot: E(.5, 0, 0) });
    // Zapata: cuerpo, cananas, bigote y el sombrero ancho
    b.shape('box', V(0, y + .14, -.01), V(.045, .08, .035), C(BR2));
    for (const s of [-1, 1]) bar(b, V(s * .022, y + .21, -.01), V(-s * .022, y + .15, -.01), .008, '#8a7a5a');
    b.shape('oct1', V(0, y + .24, -.01), V(.02, .022, .02), C(BR2));
    b.shape('cyl12', V(0, y + .255, -.01), V(.065, .008, .065), C(BR));
    b.shape('cone8', V(0, y + .26, -.01), V(.025, .05, .025), C(BR));
    // la plaza: laureles, bancas, papel picado y gente
    for (const [x, z] of [[-.55, -.3], [.55, -.3], [-.55, .35], [.55, .35], [0, -.62], [0, .62]]) if (inHex(x, z, .9)) laurel(b, x, z, 1.05, r);
    for (const [x, z, rot] of [[-.32, 0, Math.PI / 2], [.32, 0, Math.PI / 2], [0, .34, 0], [0, -.34, 0]]) b.shape('box', V(x, T, z), V(.12, .03, .03), C('#3a8f6a'), { rot: E(0, rot, 0) });
    tourists(b, r, 9, () => { const a = r() * Math.PI * 2, d = .28 + r() * .3; return [Math.cos(a) * d, Math.sin(a) * d]; });
    g.add(mesh(b));
    return g;
  }

  // Carnaval de chinelos (Tepoztlán): la plaza con la banda y los chinelos brincando,
  // Carnaval de chinelos: la plaza de Tepoztlán con su parroquia de una torre, los puestos de comida con toldos, el papel picado, la banda de viento con sombrero y los chinelos brincando con sus túnicas de terciopelo, sombreros altos con plumas y barbas
  function chinelos() {
    const g = tile(Array(6).fill('grass'), 324, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(324);
    const COLS = ['#e84a8a', '#2fa3d9', '#f2c230', '#4caf50', '#f07a3a', '#9b59b6'];
    // la parroquia al fondo con su atrio y la barda
    templo(b, -.1, -.5, .85, 0, { col: '#efe4cc', trim: '#d8c4a0', towers: 1, domeCol: '#e8b860' });
    b.shape('box', V(-.1, T - .002, -.25), V(.5, .012, .12), C('#e6dcc6'));
    for (const s of [-1, 1]) b.shape('box', V(-.1 + s * .26, T, -.26), V(.02, .05, .14), C('#e0d4bc'));
    // los puestos de comida con sus toldos de colores a los lados de la plaza
    for (let i = 0; i < 5; i++) { const x = .58, z = -.3 + i * .15; if (!inHex(x, z, .86)) continue; b.shape('box', V(x, T, z), V(.08, .05, .12), C('#e8e2d4')); b.shape('box', V(x - .01, T + .11, z), V(.12, .006, .14), C(COLS[i % 6])); for (const f of [-1, 1]) b.shape('box', V(x - .06, T, z + f * .06), V(.006, .11, .006), C('#5a5a5a')); b.shape('cyl6', V(x, T + .05, z), V(.025, .006, .025), C('#8a8a8a')); }
    // el papel picado cruzando la plaza
    for (const z of [-.1, .2, .5]) { for (const x of [-.55, .5]) b.shape('box', V(x, T, z), V(.01, .3, .01), C('#8a6a4a')); for (let k = 0; k <= 12; k++) { const t = k / 12; b.shape('box', V(-.55 + t * 1.05, T + .27 - Math.sin(t * Math.PI) * .04, z), V(.035, .035, .003), C(COLS[(k + Math.round(z * 10)) % 6]), { sway: 1.2 }); } }
    // la banda de viento con sombrero: tuba, trompetas, clarinete, tambora
    for (let i = 0; i < 6; i++) { const x = -.6 + i * .07, z = .45; if (!inHex(x, z, .86)) continue; person(b, x, T, z, '#fbf6ec', true); if (i === 0) b.shape('cone6', V(x, T + .06, z + .015), V(.025, .03, .025), C('#e2ae3a'), { rot: E(Math.PI, 0, 0) }); else if (i === 5) b.shape('cyl6', V(x, T + .03, z + .02), V(.022, .022, .022), C('#c8352e'), { rot: E(Math.PI / 2, 0, 0) }); else b.shape('cone6', V(x, T + .05, z + .03), V(.008, .025, .008), C('#e2ae3a'), { rot: E(-1.3, 0, 0) }); }
    tourists(b, r, 10, () => { const a = r() * 6.28, d = .4 + r() * .1, x = -.05 + Math.cos(a) * d, z = .08 + Math.sin(a) * d * .7; return inHex(x, z, .84) && x < .5 ? [x, z] : null; });
    g.add(mesh(b));
    // los chinelos: cada uno es una malla que brinca
    const dancers = [];
    for (let i = 0; i < 8; i++) {
      const cb = new Builder(), col = ['#3a2a6a', '#1f4e9a', '#7a1f3a', '#1f5a3a', '#2a2a2a', '#6a2a6a', '#1f4e9a', '#7a1f3a'][i];
      cb.shape('cone8', V(0, 0, 0), V(.032, .08, .032), C(col));
      cb.shape('box', V(0, .02, .02), V(.035, .04, .004), C(COLS[i % 6]));
      for (let k = 0; k < 4; k++) cb.shape('box', V((k - 1.5) * .014, .01, .028), V(.006, .006, .002), C('#f2c230'));
      cb.shape('oct1', V(0, .09, 0), V(.016, .018, .016), C('#f6efe0'));
      cb.shape('box', V(0, .078, .012), V(.016, .014, .008), C('#2a2a2a'));
      cb.shape('cone8', V(0, .1, 0), V(.035, .07, .035), C(col), { rot: E(Math.PI, 0, 0) });
      cb.shape('cone8', V(0, .1, 0), V(.028, .015, .028), C(COLS[(i + 2) % 6]));
      for (let k = 0; k < 3; k++) cb.shape('box', V((k - 1) * .016, .17, 0), V(.006, .06, .006), C(COLS[(i + k) % 6]), { rot: E(0, 0, (k - 1) * .4), sway: 1.5 });
      const m = mesh(cb); g.add(m); dancers.push(m);
    }
    g.userData.update = t => dancers.forEach((m, i) => {
      const a = i / dancers.length * Math.PI * 2 + t * .25, d = .22 + (i % 2) * .08;
      m.position.set(-.05 + Math.cos(a) * d, T + Math.abs(Math.sin(t * 5 + i * 1.3)) * .045, .12 + Math.sin(a) * d * .7);
      m.rotation.y = -a + Math.sin(t * 5 + i) * .5;
    });
    return g;
  }

  // Cañón de Lobos: las dos paredes de roca caliza en capas, el arroyo con sus pozas al fondo, los escaladores colgados de sus cuerdas y la gente caminando por el cauce
  function canonLobos() {
    const g = tile(Array(6).fill('grass'), 325, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(325);
    // el cauce: grava, el arroyo y unas pozas
    b.shape('box', V(0, T - .003, 0), V(.5, .012, 1.7), C('#c8b898'));
    franja(b, -.05, -.8, .05, 0, .07, '#7fb8c8', { y: T }); franja(b, .05, 0, -.03, .8, .07, '#7fb8c8', { y: T });
    for (const z of [-.3, .35]) b.shape('cyl12', V(z > 0 ? .0 : .0, T + .001, z), V(.08, .012, .06), C('#5fa8c0'));
    for (let i = 0; i < 10; i++) b.shape('ico1', V((r() - .5) * .4, T, (r() - .5) * 1.4), V(.03, .02, .025), C(['#b8a888', '#a89878'][i % 2]));
    // las paredes de roca
    barranca(b, -1, .24, .3, ['#a89078', '#988068', '#b8a088'], { verde: '#7f9a4a' });
    barranca(b, 1, .24, .27, ['#a89078', '#988068', '#b8a088'], { verde: '#7f9a4a' });
    // los escaladores en la cara de la pared, con su cuerda amarilla desde arriba
    for (const [s, z, y] of [[-1, -.1, .2], [-1, .25, .1], [1, .05, .2], [1, -.35, .12]]) { const x = s * .235; bar(b, V(x, T + .3, z), V(x, T, z), .003, '#f2c230'); person(b, x - s * .015, T + y, z, PEOPLE[Math.floor(r() * 8)]); b.shape('oct1', V(x - s * .015, T + y + .06, z), V(.012, .008, .012), C('#e8433a')); }
    tourists(b, r, 4, () => [(r() - .5) * .25, (r() - .5) * 1]);
    g.add(mesh(b));
    return g;
  }

  return {
    nochebuenaTile, canaTile, arrozTile, casaFindeTile, cecinaTile, raftingTile,
    tepozteco, xochicalco, palacioCortes, catedralCuernavaca, jardinBorda, teopanzolco, lasEstacas, tequesquitengo,
    zempoala, chalcatzingo, conventoTepoztlan, haciendaAzucarera, zapata, chinelos, canonLobos,
  };
}
