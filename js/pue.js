// Un solo archivo por estado (30 nov): aquí están todas las joyas y rincones de este estado, hechos a mano.
// Joyas y rincones de Puebla hechos a mano para su huella (30 nov; joyas de 7, rincones de 3), como los de
// Morelos: aprovechar todo el espacio y más detalle. Herramientas comunes en mano-kit.js (iglesia, portales,
// jardineras…); lo de grandesModels llega en K.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, cow, saguaro, papelPicado } from './decor-mx.js';
import { bar } from './bld-kit.js';
import { manoKit, FLOWER7 } from './mano-kit.js';
import { coffee } from './decor-mx.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// orillas: k0 sureste, k1 sur (hacia la cámara), k2 suroeste, k3 noroeste, k4 norte, k5 noreste
const SIDE = (...t) => k => t[k];
const TALAVERA = ['#1f4e9a', '#f2c230', '#fbf6ec', '#3a8f6a'];
const LADRILLO = ['#b8643a', '#a85a34', '#c27048'];
const LONAS = ['#e84a8a', '#2fa3d9', '#f2c230', '#4caf50', '#f07a3a', '#9b59b6'];


export function puePiezas(K) {
  const { T, mesh, floorBlend, person, jacaranda, parkTree, strip } = K;
  const { inF, hits, byMid, outerOf, grove, rowHouses, street, busyLine, carA, laurel, globero, stall, humo, seg,
    iglesia, portales, bed, dSeg, calle, cuadra, parcelas, T3, CX3, CZ3, inT3, out3, fill3, rows3, arcos } = manoKit(K);

  // casa poblana: dos pisos de ladrillo rojo (petatillo) o de color, cornisa clara, ventanas con marco blanco,
  // balcón y tableros de azulejo de talavera entre las ventanas
  function poblanas(b, r, busy, x0, z0, x1, z1, fx, fz, { d = .2, h = [.22, .3] } = {}) {
    const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, rot = Math.atan2(fx, fz), R = E(0, rot, 0);
    for (let t = 0; t < L - .1;) {
      const w = .2 + r() * .1, m = t + w / 2, x = x0 + ux * m - fx * d / 2, z = z0 + uz * m - fz * d / 2; t += w + .006;
      if (!inF(x, z, .07) || hits(busy, x, z, .01)) continue;
      const hh = h[0] + r() * (h[1] - h[0]), brick = r() < .55, col = brick ? LADRILLO[Math.floor(r() * 3)] : ['#f2dcb0', '#e8b4a0', '#fbf6ec', '#f6d36b', '#a6c9d8'][Math.floor(r() * 5)];
      b.shape('box', V(x, T, z), V(w, hh, d), C(col), { rot: R });
      b.shape('box', V(x, T + hh, z), V(w + .012, .016, d + .012), C('#f4efe2'), { rot: R });
      const fxo = x + fx * (d / 2 + .002), fzo = z + fz * (d / 2 + .002);
      for (let fl = 0; fl < 2; fl++) for (const j of [-1, 1]) {
        const wx = fxo + ux * j * w * .25, wz = fzo + uz * j * w * .25, y = T + .03 + fl * hh * .5;
        b.shape('box', V(wx, y, wz), V(.05, .085, .004), C('#f4efe2'), { rot: R });
        b.shape('box', V(wx + fx * .002, y + .01, wz + fz * .002), V(.034, .065, .004), C(fl ? '#3a4a5a' : '#4a3428'), { rot: R });
      }
      b.shape('box', V(fxo + fx * .015, T + hh * .5, fzo + fz * .015), V(w * .7, .008, .03), C('#3a3a3a'), { rot: R });
      if (brick) b.shape('box', V(fxo, T + hh * .5 + .07, fzo), V(.035, .05, .006), C(TALAVERA[Math.floor(r() * 2)]), { rot: R });
      busy.push({ x, z, r: .09 });
    }
  }
  // árbol sobre una ladera (y = altura del suelo en ese punto)
  const arbolY = (b, r, x, z, y, sc = 1) => { b.shape('trunk', V(x, y - .01, z), V(.018 * sc, .07 * sc, .018 * sc), C('#6e5640')); b.shape('oct1', V(x, y + .1 * sc, z), V(.09 * sc, .08 * sc, .09 * sc), C(['#4f8a3a', '#5f9a44', '#3f7a3a', '#6aa04a'][Math.floor(r() * 4)]), { sway: .4 }); };

  // ===================== Gran Pirámide de Cholula =====================
  // La pirámide más grande del mundo hecha cerro: la loma verde con árboles, el costado excavado al sur con sus
  // cuerpos de piedra escalonados y la escalinata; arriba, el santuario amarillo de los Remedios con su torre, su
  // cúpula de azulejo y su barda; la vereda en zigzag con peregrinos. El Popocatépetl nevado echando humo al
  // noreste. Abajo, Cholula: la Capilla Real con sus 49 cupulitas junto a San Gabriel, calles con casas de colores
  // y otras iglesitas; el jardín al suroeste.
  function cholula7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9310);
    const outer = outerOf(nb, (q, rr, k) => SIDE('town', 'town', 'grass', 'town', 'town', 'grass')(k));
    const hx = -.25, hz = -.15, R = 1.2, H = .62, y0 = T - .06;
    floorBlend(g, FLOWER7, outer, 9310, byMid((x, z) => Math.hypot(x - hx, z - hz) < R + .1 || (x > .9 && z < -.5) || (x < -.9 && z > .4) ? 'grass' : 'town'));
    const hy = (x, z) => { const d = Math.hypot(x - hx, z - hz) / R; return d >= 1 ? T : Math.max(T, y0 + H * Math.sqrt(1 - d * d)); };
    const busy = [{ x: hx, z: hz, r: R }];
    b.shape('ico2', V(hx, y0, hz), V(R, H, R), C('#86b45e'));
    // el costado excavado: cuerpos de piedra escalonados con su tablero, y la escalinata al centro
    for (let k = 0; k < 5; k++) {
      const z = hz + R * (.9 - k * .16), wd = 1.2 - k * .16, top = hy(hx, z - .06) + .015;
      b.shape('box', V(hx, T - .02, z), V(wd, top - T + .02, .2), C(['#c8b89a', '#bcae90', '#d0c2a4'][k % 3]));
      b.shape('box', V(hx, top - .05, z + .101), V(wd - .02, .025, .004), C('#9a8a70'));
    }
    for (let k = 0; k < 12; k++) { const z = hz + R * .98 - k * .07; b.shape('box', V(hx, T - .02, z), V(.14, hy(hx, z) - T + .035, .07), C('#e0d4b8')); }
    // la cima con su barda y el santuario de los Remedios
    const ty = y0 + H;
    b.shape('cyl12', V(hx, ty - .04, hz), V(.36, .05, .33), C('#9ac46a'));
    for (let i = 0; i < 16; i++) { const a0 = i / 16 * 6.283, a1 = (i + 1) / 16 * 6.283; if (i === 4) continue; seg(b, hx + Math.cos(a0) * .35, hz + Math.sin(a0) * .32, hx + Math.cos(a1) * .35, hz + Math.sin(a1) * .32, .025, .05, '#f2e2a8', ty); }
    iglesia(b, hx, hz - .03, { y: ty, w: .2, l: .42, h: .17, th: .44, col: '#f2c84a', trim: '#e0a830', front: '#f2c84a', towers: 1, dome: '#2f6fb5', tiles: TALAVERA, roof: '#e8d8a0' });
    for (let i = 0; i < 4; i++) person(b, hx - .12 + i * .08, hz + .26, i, ty - T);
    // la vereda en zigzag por el oriente, con peregrinos
    const zig = [[.9, .65], [.55, .2], [.75, -.1], [.35, -.35], [.5, -.55], [.1, -.4]].map(([a, d]) => [hx + Math.cos(a) * R * d * 1.0, hz + Math.sin(a) * R * d * 1.0]);
    for (let i = 0; i < zig.length - 1; i++) { const [x0, z0] = zig[i], [x1, z1] = zig[i + 1], L = Math.hypot(x1 - x0, z1 - z0); for (let t = 0; t < L; t += .05) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; b.shape('box', V(x, hy(x, z) - .01, z), V(.06, .02, .06), C('#e0d4b8'), { rot: E(0, -Math.atan2(z1 - z0, x1 - x0), 0) }); } if (i % 2 === 0) person(b, x0, z0, i + 3, hy(x0, z0) - T); }
    // árboles y matorral en la loma (no sobre el costado excavado ni la vereda)
    for (let i = 0; i < 46; i++) {
      const a = r() * 6.283, d = (.4 + r() * .52) * R, x = hx + Math.cos(a) * d, z = hz + Math.sin(a) * d;
      if (Math.abs(x - hx) < .62 && z > hz + .3) continue;
      if (dSeg(x, z, zig) < .09) continue;
      arbolY(b, r, x, z, hy(x, z), .9 + r() * .4);
    }
    // el Popocatépetl al noreste: nevado, con su fumarola y pinos en las faldas
    // (5 dic: en capas, como los volcanes de Nayarit y Colima: bosque, roca, nieve y el anillo del cráter)
    const vx = 1.5, vz = -.87, VC = ['#5f8a44', '#7a8a5a', '#857a68', '#766c62', '#6c645c', '#eceeef', '#f4f6f8', '#f8fafb'];
    for (let i = 0; i < VC.length; i++) { const rr = .74 * (1 - i / VC.length * .82); b.shape('cyl12', V(vx, T - .02 + i * .125, vz), V(rr, .145, rr * .94), C(VC[i])); }
    const vt = T - .02 + VC.length * .125, vr = .74 * (1 - (VC.length - 1) / VC.length * .82) * .8;
    for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; b.shape('box', V(vx + Math.cos(a) * vr, vt, vz + Math.sin(a) * vr * .94), V(.06, .04, .04), C(k % 3 ? '#8a827a' : '#eef0f2'), { rot: E(0, -a + 1.57, 0) }); }
    b.shape('cyl12', V(vx, vt - .005, vz), V(vr - .02, .015, (vr - .02) * .94), C('#3a3430'));
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + .4, i = 4, rr = .74 * (1 - i / VC.length * .82) - .02; b.shape('box', V(vx + Math.cos(a) * rr, T - .02 + (i + 1) * .125 - .008, vz + Math.sin(a) * rr * .94), V(.04, .01, .09), C('#f2f4f6'), { rot: E(0, -a + 1.57, 0) }); }
    for (let i = 0; i < 5; i++) b.shape('oct1', V(vx + .05 + i * .06, vt + .04 + i * .09, vz - .02 - i * .04), V(.06 + i * .02, .05 + i * .015, .06 + i * .02), C('#ece8e0'), { sway: .8 });
    busy.push({ x: vx, z: vz, r: .72 });
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + r() * .2, d = .7 + r() * .12, x = vx + Math.cos(a) * d, z = vz + Math.sin(a) * d; if (inF(x, z, .08) && !hits(busy, x, z, -.05)) { fir(b, x, T, z, .9 + r() * .3, r); } }
    // la Capilla Real de Naturales (sus 49 cupulitas) y San Gabriel, al sureste
    const cx = 1.35, cz = .7;
    b.shape('box', V(cx, T, cz), V(.62, .16, .62), C('#efe4cc'));
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) b.shape('ico0', V(cx - .26 + i * .087, T + .17, cz - .26 + j * .087), V(.036, .045, .036), C((i + j) % 3 ? '#e8d8b0' : '#d8c8a0'));
    for (let i = 0; i < 7; i++) { b.shape('box', V(cx - .26 + i * .087, T, cz + .312), V(.05, .1, .004), C('#4a3a2e')); }
    iglesia(b, cx - .02, cz + 1.0, { w: .26, l: .55, h: .22, th: .46, towers: 1, col: '#efe4cc', dome: '#e8b860' });
    busy.push({ x: cx, z: cz, r: .42 }, { x: cx, z: cz + .95, r: .36 });
    for (let i = 0; i < 5; i++) person(b, cx - .3 + i * .12, cz + .42, i);
    // calles con casas de colores en lo de pueblo
    calle(b, busy, -1.1, 1.38, .9, 1.38, .14);
    calle(b, busy, .75, 1.38, .75, 2.4, .13);
    calle(b, busy, -2.4, -.95, -.9, -1.55, .13);
    const COL = ['#f2c84a', '#e8b4a0', '#fbf6ec', '#a6c9d8', '#f4c6c6', '#c8553d', '#d8e4c8'];
    rowHouses(b, r, busy, -1.0, 1.55, .6, 1.55, 0, -1, { cols: COL, gable: .1, h: [.16, .24] });
    rowHouses(b, r, busy, -1.0, 1.2, .6, 1.2, 0, 1, { cols: COL, gable: .1, h: [.16, .24] });
    rowHouses(b, r, busy, .9, 1.5, .9, 2.4, -1, 0, { cols: COL, gable: .1, h: [.16, .24] });
    rowHouses(b, r, busy, .6, 1.5, .6, 2.4, 1, 0, { cols: COL, gable: .1, h: [.16, .24] });
    rowHouses(b, r, busy, -2.35, -1.17, -.95, -1.75, .38, .92, { cols: COL, gable: .1, h: [.16, .24] });
    rowHouses(b, r, busy, -2.35, -.73, -.9, -1.33, -.38, -.92, { cols: COL, gable: .1, h: [.16, .24] });
    iglesia(b, .15, -1.95, { w: .22, l: .45, h: .18, th: .38, towers: 1, col: '#e8b4a0', dome: '#2f6fb5', tiles: TALAVERA });
    busy.push({ x: .15, z: -1.95, r: .32 });
    for (let i = 0; i < 6; i++) person(b, -.8 + i * .3, 1.38, i);
    // jardín al suroeste y jacarandas entre las casas
    grove(b, r, busy, { step: .24, keep: .85, plant: (x, z) => {
      if (x < -.9 && z > .4) { if (r() < .5) jacaranda(b, x, z, 1.15, r); else laurel(b, x, z, 1.15, r); }
      else if (x > .9 && z < -.5) fir(b, x, T, z, .9, r);
      else if (r() < .65) { cuadra(b, r, x, z, Math.round(r() * 3) * Math.PI / 2, ['#f2c84a', '#e8b4a0', '#fbf6ec', '#a6c9d8', '#f4c6c6', '#d8e4c8']); busy.push({ x, z, r: .12 }); return; }
      else if (r() < .5) jacaranda(b, x, z, 1, r); else return;
      busy.push({ x, z, r: .08 });
    } });
    for (let i = 0; i < 4; i++) person(b, -1.7 + i * .15, .95 + (i % 2) * .15, i + 1);
    globero(b, r, -1.45, 1.2);
    g.add(mesh(b));
    return g;
  }

  // ===================== Catedral de Puebla =====================
  // La catedral de cantera gris con las torres más altas del país, la cúpula de azulejo amarillo y azul y su
  // atrio en alto con rejas y ángeles; enfrente el zócalo con jardineras de laureles y jacarandas, la fuente de
  // San Miguel, bancas, globeros y gente; portales a los lados y casas poblanas de ladrillo y talavera.
  function catedral7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9320);
    const outer = outerOf(nb, (q, rr, k) => SIDE('town', 'town', 'grass', 'town', 'town', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9320, 'town');
    const busy = [];
    const GRIS = '#9a948a', GRIS2 = '#b2aca0';
    // el atrio en alto con su reja y los ángeles
    b.shape('box', V(0, T, -.8), V(1.0, .04, 1.6), C('#c8c0b0'));
    for (const [x0, z0, x1, z1] of [[-.5, .0, -.1, .0], [.1, .0, .5, .0], [-.5, .0, -.5, -1.6], [.5, .0, .5, -1.6]]) {
      seg(b, x0, z0, x1, z1, .012, .07, '#2a2a2a', T + .04);
      const L = Math.hypot(x1 - x0, z1 - z0); for (let t = 0; t <= L + .001; t += .2) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; b.shape('box', V(x, T + .04, z), V(.04, .08, .04), C(GRIS2)); b.shape('oct1', V(x, T + .14, z), V(.015, .022, .015), C('#f4f0e6')); }
    }
    for (let k = 0; k < 3; k++) b.shape('box', V(0, T, .04 + k * .03), V(.2, .04 - k * .013, .03), C('#c8c0b0'));
    // la catedral (fachada al sur), más alta y de cantera
    iglesia(b, 0, -.82, { y: T + .04, w: .6, l: 1.2, h: .34, th: 1.35, col: GRIS, trim: GRIS2, front: GRIS, towers: 2, dome: '#f2c230', tiles: ['#f2c230', '#1f4e9a', '#fbf6ec'], roof: '#c8c0b0' });
    for (let i = 0; i < 6; i++) person(b, -.3 + i * .12, -.1, i, .04);
    busy.push({ x: 0, z: -.8, r: .75 }, { x: 0, z: -1.4, r: .5 }, { x: 0, z: -.2, r: .45 });
    // la calle entre el atrio y el zócalo
    calle(b, busy, -2.4, .2, 2.4, .2, .15);
    for (const [x, c] of [[-1.3, '#e9e3d6'], [.9, '#c8352e'], [1.9, '#2f6fb0']]) carA(b, x, .2, 0, c);
    // el zócalo: cuatro jardineras con árboles, andadores en cruz y la fuente de San Miguel
    const zx = 0, zz = .95;
    b.shape('box', V(zx, T, zz), V(1.7, .012, 1.1), C('#d8cfbf'));
    for (const [dx, dz] of [[-.47, -.28], [.47, -.28], [-.47, .28], [.47, .28]]) {
      bed(b, zx + dx, zz + dz, .66, .4);
      for (const [ex, ez] of [[-.2, -.1], [.2, .1], [.2, -.1], [-.2, .1]]) { const x = zx + dx + ex, z = zz + dz + ez; if (r() < .5) laurel(b, x, z, 1.25, r); else jacaranda(b, x, z, 1.15, r); }
      for (const s of [-1, 1]) b.shape('box', V(zx + dx + s * .36, T, zz + dz), V(.025, .03, .1), C('#7a5a3a'));
    }
    b.shape('cyl12', V(zx, T, zz), V(.16, .04, .16), C('#cfc6b4')); b.shape('cyl12', V(zx, T + .005, zz), V(.13, .04, .13), C('#5fb8c8'));
    b.shape('cyl12', V(zx, T, zz), V(.03, .16, .03), C('#cfc6b4')); b.shape('oct1', V(zx, T + .19, zz), V(.022, .035, .022), C('#8a8478'));
    for (let k = 0; k < 4; k++) { const a = k * 1.57 + .4; b.shape('oct1', V(zx + Math.cos(a) * .07, T + .14, zz + Math.sin(a) * .07), V(.012, .012, .012), C('#e8f6f8')); }
    for (let i = 0; i < 12; i++) { const a = r() * 6.28, d = .2 + r() * .55; const x = zx + Math.cos(a) * d * 1.3, z = zz + Math.sin(a) * d * .6; person(b, x, z, i); }
    globero(b, r, zx + .25, zz - .05); globero(b, r, zx - .55, zz + .02);
    busy.push({ x: zx, z: zz, r: .7 }, { x: zx - .55, z: zz, r: .4 }, { x: zx + .55, z: zz, r: .4 });
    // portales a los lados del zócalo, mirando a la plaza
    portales(b, r, busy, -1.08, .4, -1.08, 1.6, 1, 0, LADRILLO.concat(['#f2dcb0', '#fbf6ec']));
    portales(b, r, busy, 1.08, 1.6, 1.08, .4, -1, 0, LADRILLO.concat(['#f6d36b', '#fbf6ec']));
    // el palacio municipal al sur del zócalo
    b.shape('box', V(0, T, 1.82), V(1.2, .32, .26), C(GRIS2));
    for (let i = 0; i < 9; i++) { const x = -.52 + i * .13; b.shape('box', V(x, T, 1.69), V(.06, .1, .006), C('#4a3a2e')); b.shape('box', V(x, T + .17, 1.69), V(.045, .08, .006), C('#3a4a5a')); }
    b.shape('box', V(0, T + .32, 1.82), V(.3, .12, .2), C(GRIS2)); b.shape('box', V(0, T + .38, 1.71), V(.06, .06, .006), C('#fbf6ec'));
    busy.push({ x: 0, z: 1.82, r: .62 }, { x: -.4, z: 1.82, r: .3 }, { x: .4, z: 1.82, r: .3 });
    // calles y casas poblanas en lo demás
    calle(b, busy, -1.3, -2.2, -1.3, .2, .13);
    calle(b, busy, 1.3, -2.2, 1.3, .2, .13);
    poblanas(b, r, busy, -1.45, -1.9, -1.45, .05, -1, 0);
    poblanas(b, r, busy, -1.15, .05, -1.15, -1.9, 1, 0);
    poblanas(b, r, busy, 1.15, -1.9, 1.15, .05, -1, 0);
    poblanas(b, r, busy, 1.45, .05, 1.45, -1.9, 1, 0);
    poblanas(b, r, busy, -2.4, .4, -1.3, .4, 0, -1);
    poblanas(b, r, busy, 1.3, .4, 2.4, .4, 0, -1);
    poblanas(b, r, busy, -2.4, 1.9, -1.3, 1.1, .6, .8);
    poblanas(b, r, busy, 1.3, 1.1, 2.4, 1.9, -.6, .8);
    poblanas(b, r, busy, -.7, -2.0, .7, -2.0, 0, 1);
    poblanas(b, r, busy, -.7, 2.3, .7, 2.3, 0, -1);
    grove(b, r, busy, { step: .27, keep: .5, plant: (x, z) => { if (r() < .45) { cuadra(b, r, x, z, Math.round(r() * 3) * Math.PI / 2, ['#b8643a', '#a85a34', '#f2dcb0', '#e8b4a0', '#fbf6ec', '#f6d36b', '#a6c9d8']); busy.push({ x, z, r: .12 }); return; } if (r() < .6) jacaranda(b, x, z, 1.05, r); else laurel(b, x, z, 1.1, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Capilla del Rosario =====================
  // El templo de Santo Domingo de cantera gris con su torre y su atrio arbolado; a su lado la Capilla del Rosario
  // sin techo, para ver lo de adentro: todo forrado de oro, las columnas, los muros labrados, el baldaquino en
  // medio y la cúpula de nervaduras doradas. Enfrente la calle peatonal 5 de Mayo llena de gente, con globeros,
  // dulces típicos y tiendas; casas poblanas de ladrillo y talavera alrededor.
  function rosario7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9330);
    const outer = outerOf(nb, (q, rr, k) => SIDE('town', 'town', 'grass', 'town', 'town', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9330, 'town');
    const busy = [];
    const ORO = ['#e8b830', '#f2c84a', '#d8a020', '#f6d86a'];
    // Santo Domingo, fachada al sur
    iglesia(b, .35, -.55, { w: .4, l: 1.15, h: .3, th: .78, col: '#a8a296', trim: '#c8c0b0', front: '#a8a296', towers: 1, dome: '#c8c0b0', roof: '#c8c0b0' });
    busy.push({ x: .35, z: -.55, r: .65 }, { x: .35, z: -1.0, r: .4 });
    // la Capilla del Rosario sin techo, pegada al poniente del templo
    const kx = -.35, kz = -.6, S = .78, h = .28;
    b.shape('box', V(kx, T, kz), V(S, .012, S), C('#c89a30'));
    for (const [dx, dz, w, d] of [[0, -S / 2, S, .05], [0, S / 2, S, .05], [-S / 2, 0, .05, S], [S / 2, 0, .05, S]]) {
      b.shape('box', V(kx + dx, T, kz + dz), V(w, h, d), C('#efe4cc'));
      b.shape('box', V(kx + dx * .94, T + .01, kz + dz * .94), V(Math.max(w * .96, .012), h * .95, Math.max(d * .96, .012)), C(ORO[0]));
    }
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .39, px = kx + Math.cos(a) * S * .42, pz = kz + Math.sin(a) * S * .42; b.shape('cyl12', V(px, T, pz), V(.022, h * .95, .022), C(ORO[1])); b.shape('box', V(px, T + h * .95, pz), V(.05, .02, .05), C(ORO[2])); }
    for (let i = 0; i < 24; i++) { const sd = i % 4, f = (Math.floor(i / 4) + .5) / 6 - .5, y = T + .05 + (i % 3) * .07; const [px, pz, w, d] = sd === 0 ? [kx + f * S, kz - S / 2 + .04, .05, .006] : sd === 1 ? [kx + f * S, kz + S / 2 - .04, .05, .006] : sd === 2 ? [kx - S / 2 + .04, kz + f * S, .006, .05] : [kx + S / 2 - .04, kz + f * S, .006, .05]; b.shape('box', V(px, y, pz), V(w, .04, d), C(ORO[(i + 2) % 4])); }
    // el baldaquino: templete dorado con columnas y cupulita
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; b.shape('cyl12', V(kx + Math.cos(a) * .1, T + .03, kz + Math.sin(a) * .1), V(.012, .17, .012), C(ORO[3])); }
    b.shape('cyl12', V(kx, T, kz), V(.15, .03, .15), C(ORO[2])); b.shape('cyl12', V(kx, T + .2, kz), V(.13, .025, .13), C(ORO[0]));
    b.shape('ico1', V(kx, T + .225, kz), V(.1, .09, .1), C(ORO[1])); b.shape('oct1', V(kx, T + .08, kz), V(.025, .05, .025), C('#fbf6ec'));
    // la cúpula de nervaduras doradas y la linternilla, abierta
    const top = T + h + .34;
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; let px = kx + Math.cos(a) * S * .46, pz = kz + Math.sin(a) * S * .46, py = T + h; for (let k = 1; k <= 4; k++) { const e2 = k / 4 * 1.45, nx = kx + Math.cos(a) * S * .46 * Math.cos(e2), nz = kz + Math.sin(a) * S * .46 * Math.cos(e2), ny = T + h + (top - T - h) * Math.sin(e2); bar(b, V(px, py, pz), V(nx, ny, nz), .012, ORO[k % 2]); px = nx; pz = nz; py = ny; } }
    b.shape('cyl12', V(kx, top - .02, kz), V(.07, .07, .07), C(ORO[0])); b.shape('ico1', V(kx, top + .06, kz), V(.05, .05, .05), C(ORO[1]));
    for (let i = 0; i < 4; i++) person(b, kx - .15 + i * .1, kz + .25, i, .01);
    busy.push({ x: kx, z: kz, r: .5 });
    // el atrio arbolado
    b.shape('box', V(.0, T, .35), V(1.4, .02, .45), C('#cfc6b4'));
    for (const x of [-.55, -.2, .7, 1.0]) laurel(b, x, .35, 1.2, r);
    for (let i = 0; i < 4; i++) person(b, .1 + i * .1, .25, i + 2);
    busy.push({ x: 0, z: .35, r: .7 }, { x: .8, z: .35, r: .3 });
    // la calle 5 de Mayo, peatonal y llena de gente, con dulces y globos
    calle(b, [], -2.4, .82, 2.4, .82, .3);
    for (let i = 0; i < 22; i++) person(b, -2.2 + r() * 4.4, .72 + r() * .2, i);
    globero(b, r, -.6, .8); globero(b, r, 1.1, .86);
    for (const x of [-1.6, .2, 1.6]) { stall(b, x, .9, 0, LONAS[Math.floor(r() * 6)]); for (let k = 0; k < 4; k++) b.shape('box', V(x - .04 + (k % 2) * .05, T + .055, .88 + Math.floor(k / 2) * .03), V(.03, .012, .02), C(['#f2c230', '#e8a0a0', '#fbf6ec', '#c8743a'][k])); }
    busyLine(busy, -2.1, .82, 2.1, .82, .2);
    poblanas(b, r, busy, -2.4, 1.05, 2.4, 1.05, 0, -1, { h: [.24, .32] });
    poblanas(b, r, busy, -2.4, .62, -1.0, .62, 0, 1, { h: [.24, .32] });
    poblanas(b, r, busy, 1.15, .62, 2.4, .62, 0, 1, { h: [.24, .32] });
    // calles de atrás con más casas
    calle(b, busy, -1.05, .6, -1.05, -2.3, .13);
    poblanas(b, r, busy, -1.22, -2.2, -1.22, .45, -1, 0); poblanas(b, r, busy, -2.4, -.3, -1.3, -.3, 0, 1);
    poblanas(b, r, busy, 1.0, .45, 1.0, -2.0, 1, 0); poblanas(b, r, busy, -.9, -1.6, .9, -1.6, 0, 1);
    calle(b, busy, -1.0, 1.55, 1.0, 2.3, .13);
    poblanas(b, r, busy, -1.1, 1.75, .9, 2.5, .35, -.94); poblanas(b, r, busy, .9, 2.12, -1.1, 1.37, -.35, .94);
    grove(b, r, busy, { step: .27, keep: .5, plant: (x, z) => { if (r() < .45) { cuadra(b, r, x, z, Math.round(r() * 3) * Math.PI / 2, ['#b8643a', '#a85a34', '#f2dcb0', '#e8b4a0', '#fbf6ec', '#f6d36b', '#a6c9d8']); busy.push({ x, z, r: .12 }); return; } if (r() < .6) jacaranda(b, x, z, 1.05, r); else laurel(b, x, z, 1.1, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }
  // ===================== Africam Safari =====================
  // La sabana abierta con acacias de copa plana, los termiteros y la roca de los leones; jirafas, cebras,
  // rinocerontes, elefantes, avestruces y antílopes en manada; la charca al noreste con flamencos; el camino de
  // terracería en circuito con los camiones rayados de visitantes; la entrada con palapas y el estacionamiento al
  // sur, y el bosque al suroeste.
  // animales: cuerpo con sus patas, mirando a «a»; sc agranda todo
  const animal = (b, x, z, a, sc) => { const c = Math.cos(a), s = Math.sin(a); return (f, y, sd, sx, sy, sz, col, ex = {}) => b.shape(ex.shape || 'box', V(x + (s * f + c * sd) * sc, T + y * sc, z + (c * f - s * sd) * sc), V(sx * sc, sy * sc, sz * sc), C(col), { rot: ex.rot || E(0, a, 0) }); };
  function jirafa(b, x, z, a, sc = 1.6) {
    const P = animal(b, x, z, a, sc), Y = '#e0aa58', M = '#8a5a2a';
    for (const [f, sd] of [[-.035, -.015], [-.035, .015], [.035, -.015], [.035, .015]]) P(f, 0, sd, .009, .12, .009, '#d8a050');
    P(0, .12, 0, .05, .06, .1, Y);
    for (let k = 0; k < 4; k++) P(-.03 + k * .02, .15, (k % 2 - .5) * .03, .016, .032, .016, M);
    P(.06, .15, 0, .022, .17, .022, Y, { rot: E(.35 * Math.cos(a), 0, -.35 * Math.sin(a)) });
    P(.03, .25, 0, .014, .03, .014, M);
    P(.11, .31, 0, .025, .025, .055, '#d8a050');
  }
  function cebra(b, x, z, a, sc = 1.6) {
    const P = animal(b, x, z, a, sc);
    for (const [f, sd] of [[-.025, -.012], [-.025, .012], [.025, -.012], [.025, .012]]) P(f, 0, sd, .008, .045, .008, '#2a2a2a');
    P(0, .045, 0, .035, .04, .07, '#f4f0e6');
    for (let k = 0; k < 3; k++) P(-.022 + k * .022, .045, 0, .037, .042, .008, '#2a2a2a');
    P(.05, .07, 0, .03, .03, .022, '#f4f0e6'); P(.064, .072, 0, .03, .022, .012, '#2a2a2a');
  }
  function bulto(b, x, z, a, col, sc, horn) {
    const c = Math.cos(a), s = Math.sin(a), P = (f, sd) => [x + s * f + c * sd, z + c * f - s * sd];
    for (const [f, sd] of [[-.04, -.02], [-.04, .02], [.04, -.02], [.04, .02]]) { const [px, pz] = P(f * sc, sd * sc); b.shape('box', V(px, T, pz), V(.02 * sc, .045 * sc, .02 * sc), C(col)); }
    b.shape('box', V(x, T + .04 * sc, z), V(.07 * sc, .055 * sc, .12 * sc), C(col), { rot: E(0, a, 0) });
    const [hx, hz] = P(.075 * sc, 0); b.shape('box', V(hx, T + .045 * sc, hz), V(.045 * sc, .045 * sc, .05 * sc), C(col), { rot: E(0, a, 0) });
    if (horn === 'rino') { const [kx, kz] = P(.105 * sc, 0); b.shape('cone4', V(kx, T + .07 * sc, kz), V(.01 * sc, .04 * sc, .01 * sc), C('#d8d0c0')); }
    else { for (const sd of [-1, 1]) { const [ex, ez] = P(.06 * sc, sd * .04 * sc); b.shape('box', V(ex, T + .05 * sc, ez), V(.005, .05 * sc, .04 * sc), C(col), { rot: E(0, a, 0) }); } const [tx, tz] = P(.11 * sc, 0); b.shape('box', V(tx, T + .01 * sc, tz), V(.014 * sc, .06 * sc, .014 * sc), C(col)); }
  }
  const acacia = (b, r, x, z, sc = 1) => { b.shape('trunk', V(x, T, z), V(.016 * sc, .18 * sc, .016 * sc), C('#7a6248')); b.shape('box', V(x + .02 * sc, T + .12 * sc, z), V(.006, .08 * sc, .006), C('#7a6248'), { rot: E(0, 0, -.6) }); b.shape('oct1', V(x, T + .2 * sc, z), V(.16 * sc, .035 * sc, .14 * sc), C(['#7a9a3e', '#6a8a36', '#8aa848'][Math.floor(r() * 3)]), { sway: .3 }); };
  function africam7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9340);
    const outer = outerOf(nb, (q, rr, k) => SIDE('grass', 'grass', 'forest', 'grass', 'grass', 'water')(k));
    floorBlend(g, FLOWER7, outer, 9340, 'grass');
    const busy = [];
    // la charca con flamencos y su orilla de lodo
    const wx = 1.6, wz = -.95;
    b.shape('cyl12', V(wx, T - .002, wz), V(.6, .014, .45), C('#a89470')); b.shape('cyl12', V(wx, T + .001, wz), V(.5, .016, .37), C('#5fa8b8'));
    for (let i = 0; i < 9; i++) { const x = wx - .3 + r() * .6, z = wz - .2 + r() * .35; b.shape('box', V(x, T, z), V(.004, .06, .004), C('#e88a8a')); b.shape('oct1', V(x, T + .07, z), V(.016, .014, .024), C('#f29a9a')); b.shape('box', V(x, T + .095, z + .015), V(.005, .035, .005), C('#f29a9a'), { rot: E(.4, 0, 0) }); }
    bulto(b, wx - .75, wz + .35, 2.2, '#8a8682', 2.8, 'ele'); bulto(b, wx - .45, wz + .6, 2.6, '#8a8682', 2.1, 'ele');
    busy.push({ x: wx, z: wz, r: .65 }, { x: wx - .45, z: wz + .4, r: .3 });
    // la roca de los leones
    const lx = -.35, lz = -.55;
    for (let k = 0; k < 4; k++) b.shape('ico1', V(lx + (k - 1.5) * .14, T - .02, lz + (k % 2) * .08), V(.16, .12 + k % 2 * .06, .13), C(['#b8a088', '#a89078', '#c8b098'][k % 3]));
    for (let k = 0; k < 3; k++) { const x = lx - .1 + k * .12, z = lz + .02; b.shape('box', V(x, T + .13, z), V(.06, .03, .03), C('#d8a860')); b.shape('oct1', V(x + .035, T + .15, z), V(.022, .022, .022), C(k ? '#d8a860' : '#8a5a2a')); }
    busy.push({ x: lx, z: lz, r: .35 });
    // el camino en circuito y los camiones rayados
    const RING = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * 6.283; RING.push([.05 + Math.cos(a) * 1.55, .15 + Math.sin(a) * 1.25]); }
    for (let i = 0; i < 24; i++) { const [x0, z0] = RING[i], [x1, z1] = RING[i + 1]; strip(b, x0, z0, x1, z1, .14, '#c8a878', T + .002); }
    const truck = (x, z, a) => { b.shape('box', V(x, T + .02, z), V(.1, .07, .26), C('#f4f0e6'), { rot: E(0, a, 0) }); for (let k = 0; k < 4; k++) b.shape('box', V(x + Math.sin(a) * (-.09 + k * .06), T + .025, z + Math.cos(a) * (-.09 + k * .06)), V(.104, .06, .025), C('#2a2a2a'), { rot: E(0, a, 0) }); b.shape('box', V(x, T + .095, z), V(.1, .01, .26), C('#e8d8a0'), { rot: E(0, a, 0) }); };
    truck(RING[3][0], RING[3][1], -.95); truck(RING[15][0], RING[15][1], -4.1);
    for (let i = 0; i < 24; i++) { const [x, z] = RING[i]; busy.push({ x, z, r: .1 }); }
    // las manadas
    for (const [x, z, a] of [[.75, -.25, .5], [-.95, .25, 2], [.95, .55, -1]]) { jirafa(b, x, z, a); acacia(b, r, x + .14, z - .1, 1.25); busy.push({ x, z, r: .18 }); }
    for (let i = 0; i < 7; i++) { const x = -.3 + (i % 4) * .12 + r() * .04, z = .55 + Math.floor(i / 4) * .12; cebra(b, x, z, .3 + r() * .4); busy.push({ x, z, r: .07 }); }
    for (const [x, z, a] of [[.35, -1.05, 1.2], [-.95, -.95, -.6]]) { bulto(b, x, z, a, '#9a948c', 2, 'rino'); busy.push({ x, z, r: .14 }); }
    for (let i = 0; i < 5; i++) { const x = -1.25 + r() * .3, z = -.25 + r() * .3; b.shape('box', V(x, T, z), V(.006, .05, .006), C('#d8c8a0')); b.shape('oct1', V(x, T + .06, z), V(.025, .02, .03), C('#2a2a2a')); b.shape('box', V(x, T + .08, z + .02), V(.006, .05, .006), C('#e8d8c0')); }
    for (let i = 0; i < 8; i++) { const x = .3 + r() * .5, z = .9 + r() * .3, a = r() * 6, c = Math.cos(a), s = Math.sin(a); b.shape('box', V(x, T + .03, z), V(.045, .025, .02), C('#c88a4a'), { rot: E(0, a, 0) }); for (const f of [-1, 1]) b.shape('box', V(x + c * f * .016, T, z - s * f * .016), V(.005, .03, .005), C('#8a5a2a')); b.shape('box', V(x + c * .028, T + .05, z - s * .028), V(.004, .025, .004), C('#3a2a1e')); }
    // termiteros y acacias por la sabana
    for (let i = 0; i < 4; i++) { const x = (r() - .5) * 3.6, z = (r() - .5) * 3.6; if (!inF(x, z, .2) || hits(busy, x, z, .05)) continue; b.shape('cone6', V(x, T, z), V(.05, .14, .05), C('#b88a5a')); busy.push({ x, z, r: .06 }); }
    // la entrada: palapas, el estacionamiento y los visitantes
    const ex = .15, ez = 1.95;
    for (let k = 0; k < 3; k++) { const x = ex - .35 + k * .35; b.shape('box', V(x, T, ez), V(.18, .1, .14), C('#e8d8b8')); b.shape('cone8', V(x, T + .1, ez), V(.17, .12, .14), C('#c8a050')); busy.push({ x, z: ez, r: .14 }); }
    b.shape('box', V(ex, T, ez + .35), V(.9, .008, .3), C('#9a948a'));
    for (let k = 0; k < 6; k++) carA(b, ex - .38 + k * .15, ez + .35, Math.PI / 2, ['#e9e3d6', '#c8352e', '#2f6fb0', '#f2c230', '#5a5a5a', '#3a8f6a'][k]);
    for (let i = 0; i < 6; i++) person(b, ex - .3 + i * .12, ez - .15, i);
    busy.push({ x: ex, z: ez + .3, r: .45 });
    grove(b, r, busy, { step: .32, keep: .8, plant: (x, z) => {
      if (x < -.9 && z > .5) { if (r() < .5) parkTree(b, x, z, 1.3, r); else laurel(b, x, z, 1.2, r); }
      else if (r() < .16) acacia(b, r, x, z, 1.2 + r() * .4); else if (r() < .25) b.shape('oct1', V(x, T + .03, z), V(.07, .05, .06), C('#8a9a4a')); else return;
      busy.push({ x, z, r: .1 });
    } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cuetzalan y los voladores =====================
  // El pueblo de la sierra en terrazas: en la de arriba la parroquia de San Francisco con su torre alta y, en el
  // atrio, el palo de los voladores (bajan girando); abajo, la plaza con el tianguis de lonas y gente de la sierra;
  // escalinatas entre terrazas, calles empedradas con casas de teja roja, el santuario de los Jarritos; cafetales,
  // bosque de niebla y nubes bajas en las orillas.
  function cuetzalan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9350);
    const outer = outerOf(nb, (q, rr, k) => SIDE('forest', 'town', 'forest', 'town', 'forest', 'grass')(k));
    const core = (x, z) => Math.hypot(x * .9, z) < 1.45;
    floorBlend(g, FLOWER7, outer, 9350, byMid((x, z) => core(x, z) ? 'town' : x > .9 && z < -.4 ? 'grass' : z > .9 && Math.abs(x) < .8 ? 'town' : x < -.9 && z < 0 ? 'town' : 'forest'));
    const busy = [];
    const PIEDRA = ['#a8a090', '#9a9282', '#b8b0a0'];
    // las terrazas: la de arriba (atrio) y la de la plaza, con muros de piedra
    const up = .14, mid = .07;
    const terr = (x, z, w, d, y) => { b.shape('box', V(x, T - .02, z), V(w, y + .02, d), C(PIEDRA[Math.floor(r() * 3)])); b.shape('box', V(x, T + y - .004, z), V(w - .02, .01, d - .02), C('#d0c8b8')); };
    terr(0, -.75, 1.5, .9, up);
    terr(0, .25, 1.9, .9, mid);
    for (let k = 0; k < 4; k++) b.shape('box', V(.55, T - .02, -.27 + k * .03), V(.18, up - k * .02 + .02, .04), C('#c8c0b0'));
    for (let k = 0; k < 4; k++) b.shape('box', V(-.3, T - .02, .73 + k * .03), V(.2, mid - k * .018 + .02, .04), C('#c8c0b0'));
    // la parroquia con su torre alta (fachada al sur)
    iglesia(b, -.25, -.95, { y: T + up, w: .32, l: .75, h: .26, th: .9, col: '#f4efe2', trim: '#d8d0c0', towers: 1, dome: false, roof: '#c8553d' });
    busy.push({ x: -.25, z: -.95, r: .5 }, { x: 0, z: -.75, r: .4 });
    // el palo de los voladores en el atrio, con el capitán arriba; los cuatro bajan girando
    const px = .3, pz = -.55, PH = 1.15;
    b.shape('cyl12', V(px, T + up, pz), V(.018, PH, .018), C('#7a5a3a'));
    b.shape('cyl12', V(px, T + up + PH, pz), V(.04, .012, .04), C('#8a6a4a'));
    person(b, px, pz, 5, up + PH + .012);
    for (let k = 0; k < 6; k++) b.shape('box', V(px + (r() - .5) * .02, T + up + .1 + k * .15, pz), V(.03, .005, .005), C('#5a4632'), { rot: E(0, k, 0) });
    const vg = new THREE.Group(); vg.position.set(px, T + up, pz);
    const fly = [];
    for (let i = 0; i < 4; i++) {
      const vb = new Builder();
      vb.shape('box', V(0, -.04, 0), V(.022, .06, .016), C('#c8202a')); vb.shape('box', V(0, -.075, 0), V(.024, .02, .018), C('#fbf6ec'));
      vb.shape('oct1', V(0, -.095, 0), V(.012, .013, .012), C('#c68a5a'));
      vb.shape('cone8', V(0, -.11, 0), V(.022, -.035, .022), C(LONAS[i]));
      for (let k = 0; k < 3; k++) vb.shape('box', V((k - 1) * .01, -.15, 0), V(.004, .04, .004), C(LONAS[(i + k + 1) % 6]));
      vb.shape('box', V(0, .05, 0), V(.002, .1, .002), C('#e8e2d6'));
      const m = mesh(vb); vg.add(m); fly.push(m);
    }
    g.add(vg);
    busy.push({ x: px, z: pz, r: .12 });
    // la plaza con el tianguis de lonas
    for (let i = 0; i < 10; i++) { const x = -.75 + (i % 5) * .36, z = .1 + Math.floor(i / 5) * .3; b.shape('box', V(x, T + mid, z), V(.18, .045, .1), C('#a0703f')); for (let k = 0; k < 3; k++) b.shape('oct1', V(x - .05 + k * .05, T + mid + .055, z), V(.02, .015, .02), C(['#e85a3a', '#f2c230', '#7fbf4a', '#8a5a2a'][(i + k) % 4])); b.shape('box', V(x, T + mid + .15, z), V(.24, .008, .2), C(LONAS[i % 6]), { rot: E(.08, 0, 0) }); for (const dx of [-.11, .11]) b.shape('box', V(x + dx, T + mid, z + .09), V(.006, .15, .006), C('#8a7a6a')); person(b, x + .04, z + .13, i, mid); if (i % 2) person(b, x - .06, z - .12, i + 3, mid); }
    busy.push({ x: 0, z: .25, r: .95 }, { x: -.7, z: .25, r: .3 }, { x: .7, z: .25, r: .3 });
    // el santuario de los Jarritos al noroeste
    iglesia(b, -1.55, -.8, { w: .22, l: .45, h: .18, th: .5, towers: 1, col: '#fbf6ec', trim: '#e8e0d0', dome: '#c8553d', roof: '#c8553d' });
    busy.push({ x: -1.55, z: -.8, r: .35 });
    // calles empedradas con casas de teja roja que bajan
    calle(b, busy, -1.0, .78, 1.0, .78, .12);
    calle(b, busy, .9, .78, .5, 2.3, .12);
    calle(b, busy, -.95, .78, -2.2, -.2, .12);
    const TEJA = ['#fbf6ec', '#f4efe2', '#e8d8c0', '#d8e4c8', '#f6d36b'];
    rowHouses(b, r, busy, -.9, .95, .8, .95, 0, -1, { gable: 1, cols: TEJA });
    rowHouses(b, r, busy, .73, 1.0, .35, 2.4, .97, .26, { gable: 1, cols: TEJA });
    rowHouses(b, r, busy, 1.07, .9, .67, 2.3, -.97, -.26, { gable: 1, cols: TEJA });
    rowHouses(b, r, busy, -1.05, .95, -2.3, 0, .6, -.8, { gable: 1, cols: TEJA });
    rowHouses(b, r, busy, -.85, .6, -2.1, -.4, -.6, .8, { gable: 1, cols: TEJA });
    rowHouses(b, r, busy, .8, -1.25, .8, -.3, 1, 0, { gable: 1, cols: TEJA });
    for (let i = 0; i < 5; i++) person(b, -.8 + i * .4, .78, i + 1);
    // cafetales, bosque de niebla y nubes bajas
    grove(b, r, busy, { step: .22, keep: .9, plant: (x, z) => {
      if (x > .9 && z < -.4) { for (let k = 0; k < 2; k++) b.shape('oct1', V(x + (k - .5) * .06, T + .05, z), V(.05, .06, .05), C('#3f6a32')); if (r() < .2) b.shape('oct1', V(x, T + .06, z + .03), V(.012, .012, .012), C('#c8202a')); }
      else if (core(x, z)) { if (r() < .5) laurel(b, x, z, 1, r); else return; }
      else if (r() < .55) fir(b, x, T, z, 1.05 + r() * .3, r); else parkTree(b, x, z, 1.25, r);
      busy.push({ x, z, r: .08 });
    } });
    for (let i = 0; i < 12; i++) { const a = r() * 6.283, d = 1.7 + r() * .7, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!inF(x, z, .2)) continue; for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (k - 1) * .12, T + .35 + r() * .1, z + (r() - .5) * .08), V(.16, .06, .1), C('#f4f4f0'), { sway: .6 }); }
    g.add(mesh(b));
    g.userData.update = t => {
      vg.rotation.y = t * .9;
      fly.forEach((m, i) => { const f = (((t * .045) % 1) + 1) % 1, a = i * 1.5708, rad = .06 + f * .38, y = PH - .02 - f * (PH - .2); m.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad); m.rotation.y = -a; });
    };
    return g;
  }

  // ===================== La Estrella de Puebla =====================
  // La rueda de la fortuna gigante manda: su aro doble con rayos, el eje sobre dos patas en A, las góndolas de
  // colores que giran con ella. Abajo la explanada con la taquilla de cristal, la fila de visitantes y el espejo
  // de agua del paseo; al norte el Museo Barroco blanco de muros ondulados; pasto, arbolitos y la avenida.
  function estrella7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9360);
    const outer = outerOf(nb, (q, rr, k) => SIDE('town', 'town', 'grass', 'town', 'town', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9360, byMid((x, z) => Math.abs(z) < .7 && Math.abs(x) < 1.3 ? 'town' : 'grass'));
    const busy = [];
    const R = 1.2, HY = T + 1.45, ACERO = '#e8ecf0', ACERO2 = '#c8d0d8';
    // las patas en A y la base
    b.shape('box', V(0, T, 0), V(1.5, .04, .5), C('#c8c4bc'));
    for (const zs of [-1, 1]) for (const xs of [-1, 1]) bar(b, V(xs * .7, T + .04, zs * .32), V(0, HY, zs * .1), .035, ACERO2);
    for (const zs of [-1, 1]) bar(b, V(-.42, T + .6, zs * .24), V(.42, T + .6, zs * .24), .02, ACERO2);
    busy.push({ x: 0, z: 0, r: .8 }, { x: -.6, z: 0, r: .3 }, { x: .6, z: 0, r: .3 });
    g.add(mesh(b));
    // la rueda (gira toda) y las góndolas
    const wb = new Builder(), N = 24;
    for (let i = 0; i < N; i++) {
      const a0 = i / N * 6.283, a1 = (i + 1) / N * 6.283;
      for (const zz of [-.09, .09]) { bar(wb, V(Math.cos(a0) * R, Math.sin(a0) * R, zz), V(Math.cos(a1) * R, Math.sin(a1) * R, zz), .018, ACERO); if (i % 2 === 0) bar(wb, V(0, 0, zz * .5), V(Math.cos(a0) * R, Math.sin(a0) * R, zz), .008, ACERO2); }
      bar(wb, V(Math.cos(a0) * R, Math.sin(a0) * R, -.09), V(Math.cos(a0) * R, Math.sin(a0) * R, .09), .01, ACERO2);
      wb.shape('oct1', V(Math.cos(a0) * (R + .02), Math.sin(a0) * (R + .02), 0), V(.014, .014, .014), C(['#f2c230', '#e84a8a', '#2fa3d9'][i % 3]));
    }
    for (let i = 0; i < N; i += 2) { const a = i / N * 6.283; bar(wb, V(Math.cos(a) * R * .55, Math.sin(a) * R * .55, -.06), V(Math.cos(a + .52) * R * .55, Math.sin(a + .52) * R * .55, -.06), .008, ACERO2); }
    wb.shape('cyl12', V(0, 0, -.13), V(.08, .26, .08), C('#8a9098'), { rot: E(Math.PI / 2, 0, 0) });
    const wheel = mesh(wb); wheel.position.set(0, HY, 0); g.add(wheel);
    const gons = [], NG = 16;
    for (let i = 0; i < NG; i++) { const gb = new Builder(), col = ['#e8433a', '#2fa3d9', '#f2c230', '#4caf50'][i % 4]; gb.shape('box', V(0, -.11, 0), V(.09, .08, .1), C(col)); gb.shape('box', V(0, -.09, 0), V(.092, .035, .102), C('#cfe6ee')); gb.shape('box', V(0, -.03, 0), V(.006, .05, .006), C(ACERO2)); const m = mesh(gb); g.add(m); gons.push(m); }
    g.userData.update = t => { const a = t * .08; wheel.rotation.z = a; gons.forEach((m, i) => { const ai = a + i / NG * 6.283; m.position.set(Math.cos(ai) * (R + .01), HY + Math.sin(ai) * (R + .01), 0); }); };
    const b2 = new Builder();
    // la taquilla de cristal, la fila y el espejo de agua
    b2.shape('box', V(.9, T, .45), V(.42, .14, .22), C('#a8d0e0')); b2.shape('box', V(.9, T + .14, .45), V(.46, .02, .26), C('#e8ecf0'));
    for (let i = 0; i < 9; i++) person(b2, .65 - i * .1, .5 + (i % 2) * .03, i);
    b2.shape('box', V(-.15, T, 1.15), V(2.0, .015, .28), C('#d8d4cc')); b2.shape('box', V(-.15, T + .002, 1.15), V(1.9, .016, .18), C('#7fc8d8'));
    for (let i = 0; i < 8; i++) person(b2, -1.0 + i * .26, 1.38 + (i % 2) * .06, i + 2);
    busy.push({ x: .9, z: .45, r: .3 }, { x: -.15, z: 1.15, r: .25 }, { x: -.9, z: 1.15, r: .25 }, { x: .6, z: 1.15, r: .25 });
    // el Museo Barroco al norte: muros blancos ondulados
    for (let i = 0; i < 9; i++) { const x = -1.0 + i * .25, h = .28 + Math.sin(i * .9) * .07; b2.shape('box', V(x, T, -1.55 + Math.sin(i * 1.3) * .06), V(.2, h, .22), C(i % 2 ? '#f8f6f2' : '#eceae4'), { rot: E(0, Math.sin(i) * .3, 0) }); }
    b2.shape('box', V(.0, T, -1.85), V(2.1, .16, .35), C('#dcdad4'));
    busy.push({ x: 0, z: -1.65, r: .6 }, { x: -.7, z: -1.65, r: .4 }, { x: .7, z: -1.65, r: .4 });
    // la avenida al sur y el pasto con arbolitos
    calle(b2, busy, -2.4, 1.78, 2.4, 1.78, .2);
    for (const [x, c] of [[-1.2, '#c8352e'], [-.2, '#e9e3d6'], [.8, '#2f6fb0']]) carA(b2, x, 1.74, 0, c);
    grove(b2, r, busy, { step: .36, keep: .32, plant: (x, z) => { if (r() < .5) parkTree(b2, x, z, 1.4, r); else jacaranda(b2, x, z, 1.3, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b2));
    return g;
  }

  // ===================== Fuerte de Loreto =====================
  // El fuerte manda, en lo alto del cerro: muros de piedra en cuadro con baluartes en punta y troneras, el foso y
  // el puente a la puerta; adentro la capilla de Loreto con su torre, el patio con cañones y la gran bandera; en
  // las faldas el pasto del parque con árboles, la estatua ecuestre de Zaragoza, el Planetario en pirámide de
  // cristal y unas casas en las orillas de pueblo.
  function loreto7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9370);
    const outer = outerOf(nb, (q, rr, k) => SIDE('grass', 'town', 'grass', 'grass', 'town', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9370, 'grass');
    const busy = [];
    const ST = '#a8988a', ST2 = '#b8a898', ST3 = '#988878';
    // el cerro con la meseta
    b.shape('ico2', V(0, T - .12, -.1), V(1.75, .34, 1.6), C('#8ab460'));
    const Y = T + .2;
    b.shape('cyl12', V(0, Y - .06, -.1), V(1.3, .07, 1.25), C('#9ac46a'));
    // el foso
    b.shape('box', V(0, Y - .01, -.1), V(1.85, .012, 1.85), C('#7a9a50'), { rot: E(0, .785, 0) });
    // muros con baluartes en punta y almenas
    const S = .68;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2, cx = Math.cos(a) * S, cz = -.1 + Math.sin(a) * S;
      b.shape('box', V(cx, Y, cz), V(.09, .26, 1.36), C(ST), { rot: E(0, -a, 0) });
      for (let k = 0; k < 13; k++) { const o = -.6 + k * .1; b.shape('box', V(cx - Math.sin(a) * o, Y + .26, cz + Math.cos(a) * o), V(.09, .045, .05), C(ST2), { rot: E(0, -a, 0) }); }
      for (const o of [-.2, .2]) b.shape('box', V(cx + Math.cos(a) * .042 - Math.sin(a) * o, Y + .12, cz + Math.sin(a) * .042 + Math.cos(a) * o), V(.004, .04, .05), C('#3a3a3a'), { rot: E(0, -a, 0) });
      const ba = a + Math.PI / 4, bx = Math.cos(ba) * S * 1.3, bz = -.1 + Math.sin(ba) * S * 1.3;
      b.shape('box', V(bx, Y, bz), V(.36, .26, .36), C(ST3), { rot: E(0, -ba + Math.PI / 4, 0) });
      b.shape('box', V(bx, Y + .26, bz), V(.38, .03, .38), C(ST2), { rot: E(0, -ba + Math.PI / 4, 0) });
      b.shape('cyl12', V(bx + Math.cos(ba) * .14, Y + .29, bz + Math.sin(ba) * .12), V(.018, .1, .018), C('#3a3a3a'), { rot: E(Math.PI / 2 - .1, -ba + Math.PI / 2, 0) });
      b.shape('box', V(bx + Math.cos(ba) * .24, Y + .3, bz + Math.sin(ba) * .24), V(.06, .08, .06), C(ST2));
    }
    // la puerta al sur, el puente sobre el foso y la rampa
    b.shape('box', V(0, Y, -.1 + S + .045), V(.18, .2, .02), C(ST2)); b.shape('box', V(0, Y, -.1 + S + .057), V(.08, .12, .006), C('#4a3428'));
    for (let k = 0; k < 6; k++) b.shape('box', V(0, T + .2 * k / 6 - .02, -.1 + S + .12 + (5 - k) * .1), V(.14, .04, .1), C('#c8b898'));
    // la capilla de Loreto y el patio con cañones
    iglesia(b, -.05, -.25, { y: Y, w: .3, l: .62, h: .24, th: .62, col: '#efe4cc', trim: '#d8c8a8', towers: 1, dome: '#e8b860' });
    for (const [x, z] of [[.25, .15], [.3, -.05], [-.3, .2]]) { b.shape('cyl12', V(x, Y + .03, z), V(.016, .12, .016), C('#3a3a3a'), { rot: E(Math.PI / 2 - .15, 0, 0) }); for (const s of [-1, 1]) b.shape('cyl12', V(x + s * .025, Y + .025, z - .03), V(.025, .006, .025), C('#6e5640'), { rot: E(0, 0, Math.PI / 2) }); }
    for (let k = 0; k < 4; k++) b.shape('oct1', V(.32 + (k % 2) * .03, Y + .01, .3 + Math.floor(k / 2) * .03), V(.014, .014, .014), C('#2a2a2a'));
    // la gran bandera
    b.shape('cyl6', V(.25, Y, -.35), V(.01, .75, .01), C('#d0d0d0'));
    for (const [k, col] of [[0, '#2a8a4a'], [1, '#fbf6ec'], [2, '#c8352e']]) b.shape('box', V(.25 + .05 + k * .1, Y + .62, -.35), V(.1, .13, .006), C(col), { sway: .4 });
    b.shape('oct1', V(.4, Y + .62, -.345), V(.02, .02, .004), C('#8a6a2a'));
    for (let i = 0; i < 5; i++) person(b, -.2 + i * .1, .2, i, Y - T);
    busy.push({ x: 0, z: -.1, r: 1.45 });
    // en las faldas: Zaragoza a caballo, el Planetario y gente paseando
    const zx = -1.6, zz = 1.0;
    b.shape('box', V(zx, T, zz), V(.22, .2, .14), C('#c8c0b0')); b.shape('box', V(zx, T + .2, zz), V(.16, .06, .06), C('#4a5a48')); for (const s of [-1, 1]) b.shape('box', V(zx + s * .06, T + .2, zz), V(.012, .05, .012), C('#4a5a48')); b.shape('box', V(zx + .1, T + .25, zz), V(.04, .05, .03), C('#4a5a48')); b.shape('oct1', V(zx, T + .3, zz), V(.022, .04, .022), C('#4a5a48'));
    busy.push({ x: zx, z: zz, r: .2 });
    b.shape('cone4', V(1.6, T, 1.0), V(.42, .45, .42), C('#8ac0d8'), { rot: E(0, .785, 0) }); b.shape('cone4', V(1.6, T + .005, 1.0), V(.3, .32, .3), C('#a8d4e6'), { rot: E(0, .785, 0) });
    busy.push({ x: 1.6, z: 1.0, r: .38 });
    for (let i = 0; i < 6; i++) person(b, -1.1 + i * .45, 1.55, i + 1);
    // casas solo en las orillas de pueblo (sur y norte)
    rowHouses(b, r, busy, -.6, 2.4, .6, 2.4, 0, -1, { gable: .4, h: [.12, .18] });
    rowHouses(b, r, busy, -.6, -2.45, .6, -2.45, 0, 1, { gable: .4, h: [.12, .18] });
    grove(b, r, busy, { step: .34, keep: .4, plant: (x, z) => { if (r() < .5) parkTree(b, x, z, 1.4, r); else jacaranda(b, x, z, 1.3, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Santa María Tonantzintla =====================
  // La iglesita manda: grande al centro, fachada de ladrillo rojo con tableros de azulejo y molduras amarillas,
  // su torre y la cúpula de talavera; el atrio amplio con su barda de arcos, la portada atrial, la cruz y los
  // árboles; alrededor un pueblo chico de adobe solo en las orillas, milpas y magueyes.
  function tonantzintla7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9380);
    const outer = outerOf(nb, (q, rr, k) => SIDE('town', 'town', 'grass', 'town', 'town', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9380, byMid((x, z) => Math.hypot(x, z) < 1.3 ? 'grass' : 'town'));
    const busy = [];
    iglesia(b, 0, -.6, { w: .56, l: 1.1, h: .44, th: 1.25, col: '#efe0c8', trim: '#f2c230', front: '#b8432e', towers: 1, dome: '#f2c230', tiles: TALAVERA, roof: '#d8c8a8' });
    busy.push({ x: 0, z: -.55, r: .65 }, { x: .3, z: -.05, r: .2 });
    // el atrio con barda de arcos, portada atrial, cruz y árboles
    const az = .45;
    b.shape('box', V(0, T, az), V(1.5, .012, .9), C('#d8ccb2'));
    for (const [x0, z0, x1, z1] of [[-.75, -.0, -.75, .9], [.75, -.0, .75, .9], [-.75, .9, -.15, .9], [.15, .9, .75, .9]]) {
      seg(b, x0, z0 + az - .45, x1, z1 + az - .45, .04, .12, '#efe0c8');
      const L = Math.hypot(x1 - x0, z1 - z0); for (let t = .1; t < L; t += .15) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L + az - .45; b.shape('cyl12', V(x, T + .04, z), V(.035, .05, .035), C('#c8a060'), { rot: E(Math.PI / 2, x1 === x0 ? Math.PI / 2 : 0, 0) }); }
    }
    b.shape('box', V(0, T, az + .45), V(.34, .26, .06), C('#b8432e')); b.shape('box', V(0, T, az + .482), V(.12, .16, .006), C('#4a3428'));
    for (const s of [-1, 1]) b.shape('box', V(s * .12, T + .1, az + .482), V(.05, .1, .004), C(TALAVERA[0]));
    b.shape('box', V(0, T + .26, az + .45), V(.14, .06, .06), C('#f2c230'));
    b.shape('box', V(0, T, az), V(.08, .05, .08), C('#c8b898')); b.shape('box', V(0, T + .05, az), V(.016, .16, .016), C('#c8b898')); b.shape('box', V(0, T + .16, az), V(.07, .016, .016), C('#c8b898'));
    for (const [x, z] of [[-.5, .15], [.5, .15], [-.5, .7], [.5, .7]]) laurel(b, x, az - .45 + z + .2, 1.2, r);
    for (let i = 0; i < 6; i++) person(b, -.3 + i * .12, az - .2 + (i % 2) * .1, i);
    busy.push({ x: 0, z: az, r: .8 }, { x: -.5, z: az + .2, r: .4 }, { x: .5, z: az + .2, r: .4 });
    // el pueblo chico de adobe: tres calles en las orillas con sus casas bajitas, el tianguis y huertitos
    const ADOBE = ['#d8b890', '#e0c8a0', '#c8a880', '#fbf6ec', '#f2c84a', '#e8b4a0'];
    for (const [x0, z0, x1, z1] of [[-2.3, -.55, -1.0, -1.6], [1.0, -1.6, 2.3, -.55], [-1.1, 1.85, 1.1, 1.85]]) {
      const c = calle(b, busy, x0, z0, x1, z1, .12); if (!c) continue;
      const L = Math.hypot(c[2] - c[0], c[3] - c[1]), nx = -(c[3] - c[1]) / L, nz = (c[2] - c[0]) / L;
      for (const sd of [-1, 1]) rowHouses(b, r, busy, c[0] + nx * sd * .16, c[1] + nz * sd * .16, c[2] + nx * sd * .16, c[3] + nz * sd * .16, -nx * sd, -nz * sd, { cols: ADOBE, gable: .35, h: [.11, .16] });
    }
    for (let i = 0; i < 4; i++) { const x = -.45 + i * .3, z = 1.55; b.shape('box', V(x, T, z), V(.16, .04, .09), C('#a0703f')); b.shape('box', V(x, T + .13, z), V(.2, .008, .15), C(LONAS[i]), { rot: E(.08, 0, 0) }); for (const dx of [-.09, .09]) b.shape('box', V(x + dx, T, z + .07), V(.006, .13, .006), C('#8a7a6a')); person(b, x + .04, z + .1, i); busy.push({ x, z, r: .13 }); }
    grove(b, r, busy, { step: .3, keep: .55, plant: (x, z) => { if (r() < .5) jacaranda(b, x, z, 1.25, r); else laurel(b, x, z, 1.25, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== San Francisco Acatepec =====================
  // La iglesia manda: grande, con la fachada y la torre forradas de talavera de colores (amarillo, azul, verde y
  // rojo, tablero por tablero), cúpula de azulejo; su atrio con barda y cruz; magueyes y milpas en surcos
  // alrededor; unas casas solo en la orilla de pueblo del norte.
  function acatepec7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9390);
    const outer = outerOf(nb, (q, rr, k) => SIDE('field', 'field', 'grass', 'field', 'town', 'field')(k));
    floorBlend(g, FLOWER7, outer, 9390, byMid((x, z) => Math.hypot(x, z + .2) < 1.2 ? 'grass' : z < -1.2 ? 'town' : 'field'));
    const busy = [];
    const AZ = ['#f2c230', '#1f4e9a', '#3a8f6a', '#c8432e', '#fbf6ec', '#e87a2a'];
    const W = .56, L = 1.1, H = .46, cz = -.4;
    iglesia(b, 0, cz, { w: W, l: L, h: H, th: 1.15, col: '#e8d8c0', trim: '#f2c230', front: '#d85a3a', towers: 1, dome: '#f2c230', tiles: AZ, roof: '#d8c8a8' });
    // forro de talavera: la fachada entera y las cuatro caras de la torre, tablero por tablero
    const fz = cz + L / 2 + .026;
    for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { const x = -W / 2 + .02 + (i + .5) * (W + .01) / 9; if (Math.abs(x) < W * .2 && j < 4) continue; b.shape('box', V(x, T + .02 + j * H * 1.2 / 7, fz), V(W / 9 * .82, H * 1.2 / 7 * .8, .004), C(AZ[(i * 3 + j * 2) % 6])); }
    const tx = W / 2 + .03, tz = cz + L / 2 - .07, TH = 1.15;
    for (const [ox, oz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (let j = 0; j < 8; j++) for (let k = 0; k < 2; k++) { const o = (k - .5) * .055; b.shape('box', V(tx + ox * .067 + (oz ? o : 0), T + .03 + j * TH * .55 / 8, tz + oz * .067 + (ox ? o : 0)), V(oz ? .05 : .004, TH * .55 / 8 * .8, ox ? .05 : .004), C(AZ[(j + k + ox + 2 * oz + 6) % 6])); }
    busy.push({ x: 0, z: cz, r: .65 }, { x: .3, z: cz + .4, r: .2 });
    // el atrio con su barda, la cruz y los fieles
    b.shape('box', V(0, T, .55), V(1.3, .012, .7), C('#d8ccb2'));
    for (const [x0, z0, x1, z1] of [[-.65, .2, -.65, .9], [.65, .2, .65, .9], [-.65, .9, -.12, .9], [.12, .9, .65, .9]]) seg(b, x0, z0, x1, z1, .04, .1, '#e8d8c0');
    for (const s of [-1, 1]) b.shape('box', V(s * .12, T, .9), V(.06, .2, .06), C('#d85a3a'));
    b.shape('box', V(0, T, .55), V(.07, .04, .07), C('#c8b898')); b.shape('box', V(0, T + .04, .55), V(.015, .15, .015), C('#c8b898')); b.shape('box', V(0, T + .14, .55), V(.065, .015, .015), C('#c8b898'));
    for (let i = 0; i < 5; i++) person(b, -.3 + i * .15, .4 + (i % 2) * .15, i);
    busy.push({ x: 0, z: .55, r: .72 });
    // casas solo en la orilla de pueblo del norte
    rowHouses(b, r, busy, -.9, -2.35, .9, -2.35, 0, 1, { cols: ['#d8b890', '#e0c8a0', '#fbf6ec', '#f2c84a'], gable: .3, h: [.11, .16] });
    // parcelas de maguey y milpa alrededor, y unos árboles junto al atrio
    parcelas(b, r, busy, (x, z) => Math.hypot(x, z + .2) > 1.2, { ang: .5, kinds: ['maguey', 'maguey', 'milpa', 'tierra', 'trigo'] });
    grove(b, r, busy, { step: .34, keep: .45, plant: (x, z) => { laurel(b, x, z, 1.3, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cascada de Quetzalapan =====================
  // La cascada manda: una pared de roca altísima en herradura al norte, con bosque encima; el chorro cae desde
  // arriba en tres saltos a la poza, con espuma y brisa; el río sale de la poza; la escalera de madera baja en
  // zigzag por la pared, el mirador con gente y la tirolesa cruzando la barranca; bosque de pinos alrededor.
  function quetzalapan7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9400);
    const outer = outerOf(nb, (q, rr, k) => SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9400, byMid((x, z) => x < -.6 && z > .4 ? 'grass' : 'forest'));
    const busy = [];
    const ROC = ['#8a8070', '#7a7062', '#9a8e7e', '#6e6456'];
    // la pared en herradura: bloques altos en capas, más altos al fondo
    const top = T + 1.25;
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI + .45 + i / 14 * (Math.PI - .9), rx = 1.45, rz = 1.0, x = Math.cos(a) * rx, z = -.45 + Math.sin(a) * rz;
      if (!inF(x, z, .18)) continue;
      const h = (top - T) * (.65 + .35 * Math.abs(Math.sin(a)));
      for (let k = 0; k < 3; k++) b.shape('box', V(x + (r() - .5) * .05, T - .02 + k * h / 3, z - k * .03), V(.32, h / 3 + .01, .32 - k * .04), C(ROC[(i + k) % 4]), { rot: E(0, -a + Math.PI / 2 + (r() - .5) * .2, 0) });
      b.shape('oct1', V(x, T + h + .02, z - .05), V(.2, .06, .18), C(['#4f8f42', '#3f7a3a'][i % 2]), { sway: .3 });
      for (let k = 0; k < 2; k++) b.shape('oct1', V(x + Math.cos(a) * -.12, T + h * (.3 + k * .3), z + Math.sin(a) * -.12), V(.06, .04, .05), C('#5f9a44'));
      busy.push({ x, z, r: .22 });
    }
    // el chorro en tres saltos, la espuma y la brisa
    const cx = 0, cz = -1.45;
    for (let k = 0; k < 3; k++) { const y0 = top - k * (top - T) / 3, y1 = y0 - (top - T) / 3; b.shape('box', V(cx + k * .03, y1, cz + .1 + k * .08), V(.16 - k * .02, y0 - y1, .05), C(k % 2 ? '#e8f4f8' : '#cfe8f0')); b.shape('oct1', V(cx + k * .03, y1, cz + .13 + k * .08), V(.12, .04, .07), C('#ffffff')); }
    for (let i = 0; i < 6; i++) b.shape('oct1', V(cx + (r() - .5) * .3, T + .05 + r() * .12, cz + .45 + r() * .2), V(.1, .06, .08), C('#f4f8fa'), { sway: .8 });
    // la poza y el río que sale al sur
    b.shape('cyl12', V(cx, T - .002, cz + .55), V(.42, .02, .3), C('#5fb3c8'));
    for (const [x0, z0, x1, z1] of [[cx, cz + .75, .15, .2], [.15, .2, -.05, 1.2], [-.05, 1.2, .2, 2.3]]) { strip(b, x0, z0, x1, z1, .34, '#9a8a6a', T - .02, .05); strip(b, x0, z0, x1, z1, .26, '#5fb3c8', T - .02, .058); }
    for (let i = 0; i < 6; i++) { const z = -.6 + i * .5; b.shape('ico0', V(.06 + .1 * (i % 2 ? 1 : -1), T + .03, z), V(.05, .03, .04), C('#a89a86')); }
    busy.push({ x: cx, z: cz + .55, r: .45 }); busyLine(busy, cx, cz + .75, .15, .2, .25); busyLine(busy, .15, .2, -.05, 1.2, .25); busyLine(busy, -.05, 1.2, .2, 2.3, .25);
    // la escalera de madera en zigzag por la pared poniente y el mirador
    const st = [[-.65, .25], [-.95, -.05], [-.75, -.35], [-1.0, -.6], [-.85, -.85]];
    for (let i = 0; i < st.length - 1; i++) { const [x0, z0] = st[i], [x1, z1] = st[i + 1]; const n = 6; for (let k = 0; k < n; k++) { const f = (i + k / n) / (st.length - 1), x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n; b.shape('box', V(x, T + f * .7, z), V(.08, .02, .06), C('#9a6a40'), { rot: E(0, -Math.atan2(z1 - z0, x1 - x0), 0) }); b.shape('box', V(x, T, z), V(.012, f * .7, .012), C('#7a5030')); } person(b, x0, z0, i, i / (st.length - 1) * .7 + .02); }
    const mx = .75, mz = .35;
    b.shape('box', V(mx, T + .1, mz), V(.36, .02, .24), C('#9a6a40')); for (const [dx, dz] of [[-.16, -.1], [.16, -.1], [-.16, .1], [.16, .1]]) b.shape('box', V(mx + dx, T, mz + dz), V(.015, .1, .015), C('#7a5030'));
    seg(b, mx - .17, mz - .11, mx + .17, mz - .11, .01, .05, '#7a5030', T + .12);
    for (let i = 0; i < 4; i++) person(b, mx - .12 + i * .08, mz, i + 2, .12);
    busy.push({ x: mx, z: mz, r: .25 });
    // la tirolesa cruzando la barranca
    bar(b, V(-1.2, T + .9, .1), V(1.15, T + .5, -.3), .004, '#3a3a3a');
    for (const [x, z, h] of [[-1.2, .1, .9], [1.15, -.3, .5]]) b.shape('box', V(x, T, z), V(.03, h + .03, .03), C('#7a5030'));
    person(b, .2, -.11, 4, .58);
    // bosque de pinos y oyameles alrededor
    grove(b, r, busy, { step: .26, keep: .7, plant: (x, z) => { if (x < -.6 && z > .4 && r() < .5) return; if (r() < .7) fir(b, x, T, z, 1.1 + r() * .35, r); else parkTree(b, x, z, 1.25, r); busy.push({ x, z, r: .09 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Reloj Floral de Zacatlán =====================
  // El reloj manda: la carátula enorme de flores inclinada sobre su talud, anillos de flores de colores, las
  // horas en piedra blanca y las manecillas que avanzan; la plaza abierta llena de gente, el palacio municipal de
  // portales al fondo, la parroquia a un lado y unos puestos de manzanas de Zacatlán.
  function reloj7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9410);
    const outer = outerOf(nb, (q, rr, k) => SIDE('town', 'town', 'grass', 'town', 'town', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9410, 'town');
    const busy = [];
    const cx = 0, cz = -.25, R = 1.05, tilt = .62, Yc = T + .02 + R * Math.sin(tilt), ct = Math.cos(tilt), st = Math.sin(tilt);
    const P = (lx, lz, up = 0) => V(cx + lx, Yc - lz * st + up * ct, cz + lz * ct + up * st);
    // el talud de pasto que lo sostiene: terraplén escalonado bajo la carátula inclinada
    for (let k = 0; k < 6; k++) { const f = k / 6, zf = cz + R * ct * (1 - 2 * f), hgt = Yc - (zf - cz) / ct * st - T - .03; if (hgt <= .01) continue; const d = zf - (cz - R * ct); b.shape('box', V(cx, T - .02, zf - d / 2), V(2 * R * .98, hgt + .02, d), C(k % 2 ? '#7fae5a' : '#86b45e')); }
    for (let i = 0; i < 9; i++) { const x = cx - R + i * R / 4; b.shape('oct1', V(x, T + 2 * R * st * .15, cz - R * ct - .05), V(.12, .1, .08), C('#5f8a3e')); }
    // la carátula: aro de piedra y anillos de flores
    const RINGS = [[1.06, '#d8d0c0'], [1.0, '#c8202a'], [.86, '#f2c230'], [.72, '#8a4ab8'], [.58, '#fbf6ec'], [.44, '#e8743a'], [.3, '#5a9a3e']];
    RINGS.forEach(([rad, col], i) => b.shape('ico2', P(0, 0, .004 + i * .006), V(rad * R / 1.06, .02, rad * R / 1.06), C(col), { rot: E(tilt, 0, 0) }));
    for (let i = 0; i < 40; i++) { const a = r() * 6.283, d = (.32 + r() * .68) * R; b.shape('oct1', P(Math.cos(a) * d, Math.sin(a) * d, .05), V(.02, .012, .02), C(['#fbf6ec', '#f2c230', '#e84a8a'][i % 3])); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 - Math.PI / 2; b.shape('box', P(Math.cos(a) * R * .93, Math.sin(a) * R * .93, .05), V(i % 3 ? .05 : .08, .03, .1), C('#fbf6ec'), { rot: E(tilt, -a + Math.PI / 2, 0, 'XYZ') }); }
    b.shape('cyl12', P(0, 0, .04), V(.06, .04, .06), C('#2a2a2a'), { rot: E(tilt, 0, 0) });
    busy.push({ x: cx, z: cz, r: 1.1 }, { x: cx - .8, z: cz, r: .5 }, { x: cx + .8, z: cz, r: .5 });
    // las manecillas (avanzan)
    const hg = new THREE.Group(); hg.position.copy(P(0, 0, .06)); hg.rotation.x = tilt; g.add(hg);
    const mk = (len, w) => { const hb = new Builder(); hb.shape('box', V(0, 0, -len / 2 + .05), V(w, .02, len), C('#2a2a2a')); hb.shape('cone4', V(0, 0, -len + .02), V(w * 1.4, .02, w * 2), C('#2a2a2a'), { rot: E(-Math.PI / 2, 0, 0) }); const m = mesh(hb); hg.add(m); return m; };
    const hh = mk(R * .55, .05), mm = mk(R * .85, .035);
    // la plaza abierta llena de gente, bancas y puestos de manzanas
    b.shape('box', V(0, T, 1.15), V(3.2, .012, 1.3), C('#d8cfbf'));
    for (let i = 0; i < 46; i++) { const x = (r() - .5) * 3, z = .65 + r() * 1.1; if (inF(x, z, .1) && !hits(busy, x, z)) person(b, x, z, i); }
    for (const [x, z] of [[-1.5, .7], [1.5, .7], [-1.2, 1.6], [1.2, 1.6]]) { b.shape('box', V(x, T, z), V(.22, .06, .12), C('#a0703f')); for (let k = 0; k < 6; k++) b.shape('oct1', V(x - .07 + (k % 3) * .07, T + .075, z - .025 + Math.floor(k / 3) * .05), V(.022, .02, .022), C(k % 2 ? '#c8202a' : '#e8b030')); b.shape('box', V(x, T + .17, z), V(.28, .008, .18), C(LONAS[(x > 0) + (z > 1) * 2])); for (const dx of [-.12, .12]) b.shape('box', V(x + dx, T, z + .08), V(.006, .17, .006), C('#8a7a6a')); busy.push({ x, z, r: .18 }); }
    // el palacio municipal de portales al fondo y la parroquia a un lado
    portales(b, r, busy, -1.6, -1.85, 1.0, -1.85, 0, 1, ['#f2dcb0', '#fbf6ec', '#e8c9a0']);
    iglesia(b, 1.65, -1.0, { w: .28, l: .6, h: .26, th: .62, towers: 1, col: '#efe4cc', dome: '#c8553d', rot: -.5 });
    busy.push({ x: 1.65, z: -1.0, r: .4 });
    rowHouses(b, r, busy, -2.4, .45, -2.0, 1.4, .9, -.35, { gable: .7, h: [.12, .18] });
    rowHouses(b, r, busy, 2.0, 1.4, 2.4, .45, -.9, -.35, { gable: .7, h: [.12, .18] });
    for (const [x, z] of [[-2.0, -.6], [2.15, .1], [-.9, 2.2], [.9, 2.2]]) laurel(b, x, z, 1.4, r);
    g.add(mesh(b));
    g.userData.update = t => { mm.rotation.y = -t * .5; hh.rotation.y = -t * .5 / 12 - 1; };
    return g;
  }

  // ===================== Valle de Piedras Encimadas =====================
  // Las piedras mandan: torres de rocas enormes y redondeadas, una encima de otra, regadas por el valle de pasto
  // (la más alta al centro); visitantes chiquitos a sus pies, caballos de paseo, un puesto de antojitos y la
  // tirolesa; pinos solo en las orillas del bosque.
  function piedras7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9420);
    const outer = outerOf(nb, (q, rr, k) => SIDE('forest', 'forest', 'grass', 'forest', 'forest', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9420, 'grass');
    const busy = [];
    const GRAN = ['#b8ae9e', '#a89e8e', '#c4baa8', '#9a9080', '#aca290'];
    const torre = (x, z, n, w0) => {
      let y = T - .04, w = w0;
      for (let k = 0; k < n; k++) {
        const h = w * (.75 + r() * .4), ox = (r() - .5) * w * .25, oz = (r() - .5) * w * .25;
        b.shape('ico2', V(x + ox, y + h * .5, z + oz), V(w * (.85 + r() * .25), h * .55, w * (.75 + r() * .25)), C(GRAN[Math.floor(r() * 5)]), { rot: E((r() - .5) * .3, r() * 3, (r() - .5) * .3) });
        if (r() < .5) b.shape('oct1', V(x + ox + w * .4, y + h * .85, z + oz), V(w * .18, w * .08, w * .15), C('#6a8a4a'));
        y += h * .92; w *= .62 + r() * .2;
      }
      busy.push({ x, z, r: w0 * .95 });
      return y;
    };
    torre(-.1, -.3, 4, .5);
    for (const [x, z, n, w] of [[1.3, -1.1, 3, .38], [-1.4, -.9, 3, .4], [1.25, .75, 3, .34], [-1.2, 1.0, 2, .36], [.3, -1.9, 2, .3], [.2, 1.5, 3, .3], [-1.95, .05, 2, .26], [2.0, -.2, 2, .26]]) if (inF(x, z, w)) torre(x, z, n, w);
    for (let i = 0; i < 14; i++) { const x = (r() - .5) * 4, z = (r() - .5) * 4.2; if (!inF(x, z, .1) || hits(busy, x, z, .05)) continue; b.shape('ico1', V(x, T - .01, z), V(.08 + r() * .06, .05, .07), C(GRAN[i % 5]), { rot: E(0, r() * 3, 0) }); busy.push({ x, z, r: .1 }); }
    // veredas, visitantes, caballos y el puesto
    const PATH = [[-2.0, 1.3], [-.9, .45], [.1, .55], [.8, .2], [1.9, .6]];
    for (let i = 0; i < PATH.length - 1; i++) { strip(b, ...PATH[i], ...PATH[i + 1], .12, '#d8c8a0', T + .002); busyLine(busy, ...PATH[i], ...PATH[i + 1], .1); }
    for (let i = 0; i < 18; i++) { const k = Math.floor(r() * (PATH.length - 1)), f = r(), [x0, z0] = PATH[k], [x1, z1] = PATH[k + 1]; person(b, x0 + (x1 - x0) * f + (r() - .5) * .1, z0 + (z1 - z0) * f + (r() - .5) * .1, i); }
    for (const [x, z] of [[-.55, .7], [-.4, .78], [.5, .4]]) { cow(b, x, T, z, 1.2, r, true); person(b, x, z, 4, .04); }
    const sx = .9, sz = 1.55; b.shape('box', V(sx, T, sz), V(.3, .16, .2), C('#9a6a40')); b.shape('box', V(sx, T + .16, sz), V(.36, .02, .26), C('#c8553d'), { rot: E(.1, 0, 0) }); person(b, sx - .1, sz + .14, 2); person(b, sx + .05, sz + .16, 5);
    busy.push({ x: sx, z: sz, r: .22 });
    bar(b, V(-1.4, T + .9, -.9), V(1.3, T + .7, -1.1), .004, '#3a3a3a'); person(b, -.1, -1.0, 6, .7);
    // pinos solo en las orillas del bosque
    grove(b, r, busy, { step: .24, keep: .85, plant: (x, z) => { const d = Math.hypot(x, z * .95); if (d < 1.85 || (x < -.9 && z > .6)) return; fir(b, x, T, z, 1.1 + r() * .35, r); busy.push({ x, z, r: .09 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Callejón de los Sapos =====================
  // El callejón manda: la calle empedrada cruza en diagonal entre casas de dos pisos de colores fuertes con
  // balcones de hierro y macetas; en medio la placita con la fuente del sapo; los domingos, las mesas de
  // antigüedades y mucha gente. Alrededor, poco: unas jacarandas y techos bajos en las orillas.
  function sapos7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9430);
    const outer = outerOf(nb, (q, rr, k) => SIDE('town', 'town', 'grass', 'town', 'town', 'grass')(k));
    floorBlend(g, FLOWER7, outer, 9430, 'town');
    const busy = [];
    const FUERTES = ['#2f6fb0', '#f2c230', '#e84a8a', '#3a8f6a', '#e8743a', '#8a4ab8', '#c8202a', '#5fb8c8'];
    // la placita y la fuente del sapo
    b.shape('cyl12', V(0, T, 0), V(.75, .012, .65), C('#cfc6b4'));
    b.shape('cyl12', V(0, T, 0), V(.2, .07, .2), C('#a89a86')); b.shape('cyl12', V(0, T + .01, 0), V(.17, .07, .17), C('#5fb8c8'));
    b.shape('box', V(0, T + .07, 0), V(.06, .06, .06), C('#a89a86'));
    b.shape('ico1', V(0, T + .15, 0), V(.07, .05, .08), C('#4f8a3a')); for (const s of [-1, 1]) b.shape('ico0', V(s * .03, T + .19, .04), V(.018, .018, .018), C('#3f7a2a'));
    for (let k = 0; k < 4; k++) { const a = k * 1.57; b.shape('oct1', V(Math.cos(a) * .1, T + .12 - k * .0, Math.sin(a) * .1), V(.012, .012, .012), C('#e8f6f8')); }
    busy.push({ x: 0, z: 0, r: .3 });
    // el callejón en diagonal con sus casas de colores de dos pisos, balcones y macetas
    const A = [-2.2, -1.3], B2 = [2.2, 1.3], L = Math.hypot(B2[0] - A[0], B2[1] - A[1]), ux = (B2[0] - A[0]) / L, uz = (B2[1] - A[1]) / L, nx = -uz, nz = ux;
    calle(b, busy, ...A, ...B2, .36);
    for (const sd of [-1, 1]) {
      for (let t = .2; t < L - .1;) {
        const w = .26 + r() * .08, m = t + w / 2; t += w + .01;
        const x = A[0] + ux * m + nx * sd * .38, z = A[1] + uz * m + nz * sd * .38;
        if (!inF(x, z, .1) || Math.hypot(x, z) < .62) continue;
        const rot = Math.atan2(-nx * sd, -nz * sd), Rr = E(0, rot, 0), col = FUERTES[Math.floor(r() * FUERTES.length)], h = .34 + r() * .1, fx = -nx * sd, fz = -nz * sd;
        b.shape('box', V(x, T, z), V(w, h, .24), C(col), { rot: Rr });
        b.shape('box', V(x, T + h, z), V(w + .015, .02, .255), C('#f4efe2'), { rot: Rr });
        for (const j of [-1, 1]) {
          const wx = x + ux * j * w * .24 + fx * .123, wz = z + uz * j * w * .24 + fz * .123;
          b.shape('box', V(wx, T, wz), V(.06, .12, .004), C('#4a3428'), { rot: Rr });
          b.shape('box', V(wx, T + h * .55, wz), V(.055, .1, .004), C('#f4efe2'), { rot: Rr }); b.shape('box', V(wx + fx * .002, T + h * .55 + .01, wz + fz * .002), V(.04, .08, .004), C('#3a4a5a'), { rot: Rr });
          b.shape('box', V(wx + fx * .02, T + h * .55, wz + fz * .02), V(.075, .006, .04), C('#2a2a2a'), { rot: Rr });
          b.shape('box', V(wx + fx * .038, T + h * .55, wz + fz * .038), V(.075, .035, .003), C('#2a2a2a'), { rot: Rr });
          b.shape('oct1', V(wx + fx * .03, T + h * .55 + .045, wz + fz * .03), V(.018, .016, .014), C(['#c8202a', '#e84a8a', '#4f8a3a'][Math.floor(r() * 3)]));
        }
        busy.push({ x, z, r: .17 });
      }
    }
    // las mesas de antigüedades y la gente
    for (let i = 0; i < 8; i++) { const f = .12 + i * .1, x = A[0] + ux * L * f + nx * (i % 2 ? .1 : -.1), z = A[1] + uz * L * f + nz * (i % 2 ? .1 : -.1); if (Math.hypot(x, z) < .5 || !inF(x, z, .1)) continue; b.shape('box', V(x, T, z), V(.16, .05, .07), C('#8a6a4a'), { rot: E(0, -Math.atan2(uz, ux), 0) }); for (let k = 0; k < 3; k++) b.shape(['ico0', 'cyl6', 'box'][k], V(x - .05 + k * .05, T + .065, z), V(.018, .022, .018), C(['#c9a227', '#1f4e9a', '#8a5a3a'][k])); }
    for (let i = 0; i < 40; i++) { const f = r(), o = (r() - .5) * .3, x = A[0] + ux * L * f + nx * o, z = A[1] + uz * L * f + nz * o; if (inF(x, z, .1) && !hits(busy, x, z, -.05)) person(b, x, z, i); }
    for (let i = 0; i < 10; i++) { const a = r() * 6.283, d = .35 + r() * .3; person(b, Math.cos(a) * d, Math.sin(a) * d * .85, i + 3); }
    // alrededor, poco: jacarandas y techitos bajos
    grove(b, r, busy, { step: .36, keep: .32, plant: (x, z) => { if (r() < .4) { cuadra(b, r, x, z, Math.round(r() * 3) * Math.PI / 2, ['#f2dcb0', '#e8b4a0', '#fbf6ec', '#b8643a']); busy.push({ x, z, r: .13 }); return; } jacaranda(b, x, z, 1.25, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Chignahuapan =====================
  // La laguna al sur con el kiosco mudéjar de colores en su islita y su puente; la esfera navideña gigante, roja
  // con franjas doradas, en la orilla; la basílica de la Inmaculada al noroeste; la plaza abierta con gente y
  // puestos de esferas; el bosque al noreste. Poco pueblo: solo en la orilla del noroeste.
  function chigna7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9440);
    const outer = outerOf(nb, (q, rr, k) => SIDE('water', 'water', 'water', 'town', 'grass', 'forest')(k));
    floorBlend(g, FLOWER7, outer, 9440, byMid((x, z) => z > .55 ? 'water' : x > .9 && z < -.3 ? 'forest' : x < -.9 && z < .2 ? 'town' : 'grass'));
    const busy = [];
    // la laguna (sobre el piso de agua) con su orilla, el kiosco mudéjar en la islita y el puente
    const kx = .1, kz = 1.45;
    b.shape('cyl12', V(kx, T, kz), V(.42, .04, .38), C('#c8b896'));
    b.shape('cyl12', V(kx, T + .04, kz), V(.34, .02, .3), C('#8fbf62'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; b.shape('box', V(kx + Math.cos(a) * .2, T + .06, kz + Math.sin(a) * .2), V(.03, .22, .03), C(['#c8202a', '#f2c230'][i % 2])); }
    b.shape('cyl12', V(kx, T + .06, kz), V(.24, .03, .24), C('#e8e0d0'));
    b.shape('cone8', V(kx, T + .28, kz), V(.27, .14, .27), C('#3a8f6a')); b.shape('cone8', V(kx, T + .42, kz), V(.1, .12, .1), C('#f2c230')); b.shape('ico1', V(kx, T + .55, kz), V(.025, .03, .025), C('#c8202a'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .39; b.shape('box', V(kx + Math.cos(a) * .2, T + .25, kz + Math.sin(a) * .2), V(.1, .02, .006), C(['#1f4e9a', '#c8202a'][i % 2]), { rot: E(0, -a + Math.PI / 2, 0) }); }
    for (let i = 0; i < 4; i++) person(b, kx - .08 + i * .05, kz + .08, i, .06);
    for (let k = 0; k < 7; k++) b.shape('box', V(kx - .05, T + .02 + Math.sin(k / 6 * Math.PI) * .05, .7 + k * .06), V(.12, .02, .07), C('#9a6a40'));
    busy.push({ x: kx, z: kz, r: .5 });
    for (let i = 0; i < 3; i++) { const x = -1.1 + i * .5, z = 1.6 + (i % 2) * .3; b.shape('box', V(x, T + .01, z), V(.08, .025, .2), C(['#e84a3a', '#f2c230', '#2fa3d9'][i]), { rot: E(0, .5, 0) }); person(b, x, z, i, .02); }
    // la esfera navideña gigante en la orilla
    const ex = 1.15, ez = .3;
    b.shape('cyl12', V(ex, T, ez), V(.24, .08, .24), C('#d8d0c0')); b.shape('cyl12', V(ex, T + .08, ez), V(.16, .06, .16), C('#c8c0b0'));
    b.shape('ico2', V(ex, T + .5, ez), V(.38, .38, .38), C('#c8202a'));
    for (const y of [-.12, .12]) b.shape('cyl12', V(ex, T + .5 + y, ez), V(.36, .03, .36), C('#e8c040'));
    b.shape('cyl12', V(ex, T + .87, ez), V(.06, .05, .06), C('#e8c040')); b.shape('cyl12', V(ex, T + .93, ez), V(.03, .04, .03), C('#e8c040'), { rot: E(Math.PI / 2, 0, 0) });
    for (let i = 0; i < 6; i++) person(b, ex - .35 + i * .14, ez + .42, i + 2);
    busy.push({ x: ex, z: ez, r: .45 });
    // la basílica de la Inmaculada al noroeste
    iglesia(b, -1.0, -1.0, { w: .42, l: .85, h: .34, th: .95, col: '#efe4cc', trim: '#d8b880', towers: 2, dome: '#2f6fb0', tiles: ['#2f6fb0', '#f2c230', '#fbf6ec'], rot: .35 });
    busy.push({ x: -1.0, z: -1.0, r: .6 }, { x: -.9, z: -.5, r: .3 });
    // la plaza abierta con gente y los puestos de esferas
    b.shape('box', V(-.05, T, -.15), V(1.6, .012, .9), C('#d8cfbf'), { rot: E(0, .35, 0) });
    for (let i = 0; i < 32; i++) { const x = -.7 + r() * 1.4, z = -.5 + r() * .75; if (!hits(busy, x, z)) person(b, x, z, i); }
    for (let i = 0; i < 5; i++) { const x = -.55 + i * .3, z = .3; b.shape('box', V(x, T, z), V(.18, .05, .09), C('#a0703f')); for (let k = 0; k < 5; k++) b.shape('ico0', V(x - .06 + k * .03, T + .065, z), V(.014, .014, .014), C(['#c8202a', '#f2c230', '#2fa3d9', '#3a8f6a', '#e84a8a'][(i + k) % 5])); b.shape('box', V(x, T + .15, z), V(.22, .008, .14), C(LONAS[i % 6])); for (const dx of [-.1, .1]) b.shape('box', V(x + dx, T, z + .06), V(.006, .15, .006), C('#8a7a6a')); busy.push({ x, z, r: .13 }); }
    // poco pueblo, solo al noroeste; bosque al noreste
    rowHouses(b, r, busy, -2.4, .0, -1.7, -1.2, .86, .5, { gable: .8, h: [.12, .18] });
    rowHouses(b, r, busy, -.4, -2.4, .6, -2.4, 0, 1, { gable: .8, h: [.12, .18] });
    grove(b, r, busy, { step: .26, keep: .8, plant: (x, z) => { if (z > .6) return; if (x > .9 && z < -.3) fir(b, x, T, z, 1.15 + r() * .3, r); else if (r() < .3) laurel(b, x, z, 1.3, r); else return; busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Taller de talavera (rincón de 3) =====================
  // El patio del taller: anaqueles con jarrones, tibores y platos azul y blanco secándose, el horno de ladrillo
  // humeando, el torno con su alfarero, las mesas de las pintoras y la tienda con fachada de azulejo; la calle
  // con dos casas en la orilla de pueblo.
  function talavera3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9450);
    const outer = out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']);
    floorBlend(g, T3, outer, 9450, 'town');
    const busy = [];
    const AZ = ['#1f4e9a', '#2f6fb0'], BL = '#fbf6ec';
    // el patio enlosado
    b.shape('box', V(CX3, T, CZ3), V(1.5, .012, 1.2), C('#c8a888'), { rot: E(0, .52, 0) });
    // la tienda con su fachada de azulejo (al norte)
    const sx = .1, sz = -.15;
    b.shape('box', V(sx, T, sz), V(.8, .3, .3), C('#f2e2c4'));
    b.shape('box', V(sx, T + .3, sz), V(.84, .02, .34), C('#e8dcc4'));
    for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) b.shape('box', V(sx - .36 + i * .066, T + .03 + j * .065, sz + .152), V(.055, .055, .004), C((i + j) % 3 ? AZ[(i + j) % 2] : BL));
    b.shape('box', V(sx, T, sz + .155), V(.14, .2, .006), C('#4a3428'));
    busy.push({ x: sx, z: sz, r: .45 });
    // anaqueles con piezas secándose
    for (let k = 0; k < 3; k++) {
      const x = .1 + k * .45, z = .85 + k * .26, a = .52;
      for (let lvl = 0; lvl < 3; lvl++) b.shape('box', V(x, T + .02 + lvl * .1, z), V(.42, .012, .12), C('#9a6a40'), { rot: E(0, -a, 0) });
      for (const s of [-1, 1]) b.shape('box', V(x + Math.cos(a) * s * .2, T, z + Math.sin(a) * s * .2), V(.015, .24, .12), C('#7a5030'), { rot: E(0, -a, 0) });
      for (let lvl = 0; lvl < 3; lvl++) for (let i = 0; i < 5; i++) { const o = -.16 + i * .08, px = x + Math.cos(a) * o, pz = z + Math.sin(a) * o, y = T + .032 + lvl * .1; if (lvl === 2) b.shape('cyl12', V(px, y + .02, pz), V(.03, .005, .03), C(i % 2 ? AZ[0] : BL), { rot: E(Math.PI / 2 - .2, -a, 0) }); else { b.shape('ico1', V(px, y + .03, pz), V(.024, .03, .024), C(i % 2 ? AZ[0] : BL)); b.shape('cyl6', V(px, y + .05, pz), V(.013, .02, .013), C(i % 2 ? BL : AZ[1])); } }
      busy.push({ x, z, r: .26 });
    }
    // el horno de ladrillo humeando
    const hx = 1.6, hz = .55;
    b.shape('cyl12', V(hx, T, hz), V(.17, .2, .17), C(LADRILLO[0])); b.shape('ico2', V(hx, T + .2, hz), V(.17, .13, .17), C(LADRILLO[1]));
    b.shape('box', V(hx, T, hz + .16), V(.08, .08, .02), C('#2a1a12')); b.shape('oct1', V(hx, T + .03, hz + .18), V(.03, .02, .01), C('#f07a1a'));
    humo(b, r, hx, T + .34, hz, 4);
    for (let k = 0; k < 6; k++) b.shape('box', V(hx + .25 + (k % 3) * .04, T + Math.floor(k / 3) * .03, hz - .15), V(.035, .03, .12), C('#8a6a4a'));
    busy.push({ x: hx, z: hz, r: .28 });
    // el torno y las mesas de las pintoras
    b.shape('cyl12', V(.9, T, .3), V(.05, .06, .05), C('#5a4632')); b.shape('cyl12', V(.9, T + .06, .3), V(.035, .03, .035), C('#c8a878')); person(b, .97, .3, 3, -.03);
    for (let k = 0; k < 2; k++) { const x = .35 + k * .5, z = 1.55 + k * .1; b.shape('box', V(x, T, z), V(.3, .06, .14), C('#8a6a4a')); for (let i = 0; i < 4; i++) b.shape('cyl12', V(x - .1 + i * .065, T + .065, z), V(.025, .004, .025), C(i % 2 ? BL : AZ[0])); for (const s of [-1, 1]) person(b, x + s * .08, z + .11, k * 2 + (s > 0), -.02); busy.push({ x, z, r: .2 }); }
    // la calle con dos casas en la orilla de pueblo
    rowHouses(b, r, busy, -.6, 2.2, .4, 2.5, .3, -.95, { gable: .6, h: [.14, .2] });
    fill3(b, r, busy, { step: .32, keep: .3, plant: (x, z) => { jacaranda(b, x, z, 1.15, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Campo de amaranto (rincón de 3) =====================
  // El campo manda: hileras de amaranto alto con sus penachos rojo, guinda, magenta y dorado, por parcelas; en
  // la orilla de pueblo, el patio donde hacen alegrías: el comal donde revienta la semilla, el cazo de miel, las
  // charolas con alegrías cortadas y la gente trabajando.
  function amaranto3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9460);
    const outer = out3(nb, ['field', 'field', 'grass', 'field', 'town', 'field']);
    floorBlend(g, T3, outer, 9460, 'field');
    const busy = [];
    // el patio de las alegrías, al norte
    const px = .35, pz = -.2;
    b.shape('box', V(px, T, pz), V(.95, .012, .55), C('#d8cfbf'));
    b.shape('box', V(px - .25, T, pz - .2), V(.45, .22, .18), C('#f2dcb0')); b.shape('box', V(px - .25, T + .22, pz - .2), V(.48, .02, .22), C('#c8553d'));
    b.shape('box', V(px - .25, T, pz - .109), V(.1, .14, .004), C('#4a3428'));
    for (let k = 0; k < 2; k++) { const x = px + .15 + k * .22, z = pz - .05; b.shape('cyl12', V(x, T, z), V(.07, .05, .07), C('#8a5a3a')); b.shape('cyl12', V(x, T + .05, z), V(.09, .008, .09), C('#3a3a3a')); for (let i = 0; i < 5; i++) b.shape('oct1', V(x + (r() - .5) * .08, T + .065, z + (r() - .5) * .08), V(.012, .008, .012), C('#f4efe2')); humo(b, r, x, T + .09, z, 2); person(b, x, z + .12, k + 1); }
    for (let k = 0; k < 3; k++) { const x = px - .2 + k * .2, z = pz + .17; b.shape('box', V(x, T, z), V(.16, .06, .1), C('#8a6a4a')); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) b.shape('box', V(x - .05 + i * .05, T + .065, z - .02 + j * .04), V(.04, .012, .03), C(j ? '#f0e2c0' : '#e8d4a8')); }
    b.shape('cyl12', V(px + .4, T, pz + .15), V(.05, .06, .05), C('#c8743a')); b.shape('cyl12', V(px + .4, T + .055, pz + .15), V(.042, .006, .042), C('#b8742a'));
    busy.push({ x: px, z: pz, r: .55 }, { x: px - .35, z: pz, r: .3 }, { x: px + .35, z: pz, r: .3 });
    // el amaranto: penachos de color por parcelas, en hileras de orilla a orilla
    const PEN = ['#b8203a', '#8a1a3a', '#d8327a', '#d8a030'];
    rows3(.52, .19, .08, (x0, z0, x1, z1, i) => {
      const L = Math.hypot(x1 - x0, z1 - z0);
      for (let t = .05; t < L; t += .14) {
        const x = x0 + (x1 - x0) * t / L + (r() - .5) * .02, z = z0 + (z1 - z0) * t / L; if (hits(busy, x, z, .04)) continue;
        const band = Math.floor((x * .9 + z * .5 + 3) / .9) % 4, h = .16 + r() * .06;
        b.shape('box', V(x, T, z), V(.012, h, .012), C('#5f8a3e'));
        b.shape('box', V(x, T + h * .5, z), V(.07, .012, .025), C('#6a9a44'), { rot: E(0, r() * 3, .3) });
        b.shape('cone4', V(x, T + h + .1, z), V(.032, -.12, .032), C(PEN[band]), { rot: E((r() - .5) * .4, r() * 3, 0), sway: .6 });
      }
    });
    for (const [x, z] of [[1.4, .5], [.2, 1.6], [1.6, 1.1]]) { person(b, x, z, 2); b.shape('cyl12', V(x, T + .108, z), V(.03, .004, .03), C('#e8d39a')); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Salinas de Zapotitlán (rincón de 3) =====================
  // Las salinas mandan: la cuadrícula de pozas de sal con bordos de piedra (unas con agua rosada, otras con la
  // costra blanca), montones de sal, salineros con su rastrillo, la choza con los costales; y alrededor, en lo
  // seco, el bosque de cactus columnares (tetechos y cardones) del valle.
  function salinas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9470);
    const outer = out3(nb, ['desert', 'desert', 'grass', 'desert', 'desert', 'field']);
    floorBlend(g, T3, outer, 9470, 'desert');
    const busy = [];
    const ang = .52, ca = Math.cos(ang), sa = Math.sin(ang), PS = .26;
    for (let i = -4; i <= 4; i++) for (let j = -3; j <= 3; j++) {
      const x = CX3 + i * PS * ca - j * PS * sa, z = CZ3 + .05 + i * PS * sa + j * PS * ca;
      if (Math.hypot(x - CX3, (z - CZ3) * 1.1) > 1.0 || !inT3(x, z, .2)) continue;
      const k = r();
      b.shape('box', V(x, T - .02, z), V(PS - .005, .07, PS - .005), C('#b8a890'), { rot: E(0, -ang, 0) });
      b.shape('box', V(x, T - .02, z), V(PS - .05, .074, PS - .05), C(k < .35 ? '#e8c8c0' : k < .7 ? '#f6f4ee' : '#cfe4e8'), { rot: E(0, -ang, 0) });
      if (k >= .35 && k < .7 && r() < .5) b.shape('cone6', V(x, T + .05, z), V(.05, .06, .05), C('#ffffff'));
    }
    busy.push({ x: CX3, z: CZ3, r: 1.05 });
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28 + .3, x = CX3 + Math.cos(a) * .55, z = CZ3 + .05 + Math.sin(a) * .5; person(b, x, z, i, .05); b.shape('box', V(x + .03, T + .1, z), V(.004, .004, .1), C('#8a6a4a'), { rot: E(.6, 0, 0) }); }
    // montones de sal y la choza con costales
    for (const [x, z, s] of [[1.55, .15, 1], [1.75, .35, .8], [-.2, 1.65, .9]]) { b.shape('cone8', V(x, T, z), V(.12 * s, .12 * s, .12 * s), C('#fbfaf6')); busy.push({ x, z, r: .14 }); }
    const hx = -.35, hz = -.25;
    b.shape('box', V(hx, T, hz), V(.32, .16, .22), C('#c8a878')); b.shape('box', V(hx, T + .16, hz), V(.38, .02, .28), C('#8a7a5a'), { rot: E(.08, 0, 0) });
    for (let k = 0; k < 5; k++) b.shape('oct1', V(hx + .22 + (k % 3) * .05, T + .025 + Math.floor(k / 3) * .04, hz + .05), V(.028, .028, .022), C('#f4efe2'));
    busy.push({ x: hx, z: hz, r: .25 });
    // el bosque de cactus columnares en lo seco
    fill3(b, r, busy, { step: .2, keep: .75, plant: (x, z) => {
      const t = r();
      if (t < .55) { const h = .3 + r() * .25; b.shape('cyl6', V(x, T, z), V(.03, h, .03), C('#5f8a5a')); if (r() < .6) for (const s of [-1, 1]) { b.shape('cyl6', V(x + s * .045, T + h * .35, z), V(.02, h * .4, .02), C('#5f8a5a')); b.shape('box', V(x + s * .022, T + h * .35, z), V(.045, .02, .02), C('#5f8a5a')); } }
      else if (t < .8) saguaro(b, x, T, z, 1.1, r);
      else b.shape('ico0', V(x, T, z), V(.05, .03, .04), C('#a89a80'));
      busy.push({ x, z, r: .08 });
    } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Fonda de chalupas (rincón de 3) =====================
  // La fonda manda: el patio con tres comales enormes donde fríen las chalupas (rojas y verdes), las cocineras
  // con mandil, mesas largas con manteles de flores y la gente comiendo; papel picado de lado a lado; la casa de
  // la fonda con su portal y su letrero; dos casas en la orilla de pueblo.
  function chalupas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9480);
    const outer = out3(nb, ['town', 'town', 'grass', 'town', 'town', 'grass']);
    floorBlend(g, T3, outer, 9480, 'town');
    const busy = [];
    b.shape('box', V(CX3, T, CZ3), V(1.4, .012, 1.15), C('#d8b898'), { rot: E(0, .52, 0) });
    // la casa de la fonda con portal y letrero, al norte
    const hx = .2, hz = -.2;
    b.shape('box', V(hx, T, hz), V(.9, .3, .26), C(LADRILLO[0])); b.shape('box', V(hx, T + .3, hz), V(.94, .02, .3), C('#f4efe2'));
    arcos(b, hx - .4, hz + .17, hx + .4, hz + .17, 4, .2, '#f2dcb0');
    b.shape('box', V(hx, T + .22, hz + .19), V(.5, .07, .02), C('#fbf6ec')); for (let i = 0; i < 6; i++) b.shape('box', V(hx - .18 + i * .072, T + .255, hz + .201), V(.05, .025, .004), C(i % 2 ? '#c8202a' : '#3a8f6a'));
    for (let i = 0; i < 6; i++) b.shape('box', V(hx - .4 + i * .16, T + .12, hz + .132), V(.05, .05, .004), C(TALAVERA[i % 2]));
    busy.push({ x: hx, z: hz, r: .5 });
    // los tres comales enormes con chalupas, humo y las cocineras
    for (let k = 0; k < 3; k++) {
      const x = -.15 + k * .4, z = .35;
      b.shape('cyl12', V(x, T, z), V(.12, .08, .12), C('#8a5a3a'));
      b.shape('cyl12', V(x, T + .08, z), V(.16, .01, .16), C('#2a2a2a'));
      for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, d = i ? .09 : 0; b.shape('cyl12', V(x + Math.cos(a) * d, T + .092, z + Math.sin(a) * d), V(.035, .006, .035), C(i % 2 ? '#c8202a' : '#3a8a3a')); }
      humo(b, r, x, T + .12, z, 3);
      person(b, x, z - .2, 5 + k); b.shape('box', V(x, T + .03, z - .185), V(.03, .04, .004), C('#fbf6ec'));
      busy.push({ x, z, r: .2 });
    }
    // mesas largas con manteles de flores y la gente comiendo
    [[-.25, 1.0], [.45, 1.0], [1.2, 1.2], [-.1, 1.55], [.55, 1.5], [.1, 2.05]].forEach(([x, z], k) => {
      if (!inT3(x, z, .15)) return;
      b.shape('box', V(x, T, z), V(.4, .07, .13), C(['#f2c230', '#e84a8a', '#2fa3d9', '#4caf50', '#f07a3a', '#8a4ab8'][k]));
      for (let i = 0; i < 4; i++) b.shape('oct1', V(x - .15 + i * .1, T + .075, z + (i % 2 ? .03 : -.03)), V(.012, .006, .012), C(['#fbf6ec', '#c8202a', '#f07a3a'][i % 3]));
      for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) person(b, x - .12 + i * .12, z + sd * .13, i + k + (sd > 0) * 3);
      busy.push({ x, z, r: .26 });
    });
    // papel picado de lado a lado
    for (const [x0, z0, x1, z1] of [[-.6, .7, 1.75, .85], [-.55, 1.3, 1.55, 1.45], [-.45, 1.85, .85, 1.75]]) { papelPicado(b, x0, z0, x1, z1, T + .32); for (const [x, z] of [[x0, z0], [x1, z1]]) b.shape('box', V(x, T, z), V(.016, .34, .016), C('#8a6a4a')); }
    // dos casas en la orilla de pueblo y unos árboles
    rowHouses(b, r, busy, 1.6, .2, 2.2, .7, -.64, .77, { gable: .4, h: [.14, .2] });
    rowHouses(b, r, busy, -.6, 2.25, .3, 2.5, .27, -.96, { gable: .4, h: [.14, .2] });
    fill3(b, r, busy, { step: .34, keep: .35, plant: (x, z) => { jacaranda(b, x, z, 1.15, r); busy.push({ x, z, r: .12 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Huerto de manzanas (rincón de 3) =====================
  // El huerto manda: hileras de manzanos cargados de manzanas rojas y alguna amarilla, con su tierra limpia
  // debajo; los cosechadores en escaleras con sus canastas; la sidrería de madera con techo rojo, sus barriles y
  // el letrero; las cajas de fruta apiladas y la camioneta cargada; pinos de Zacatlán en las orillas.
  function manzanas3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9960);
    const outer = out3(nb, ['forest', 'forest', 'grass', 'forest', 'forest', 'grass']);
    floorBlend(g, T3, outer, 9960, 'grass');
    const busy = [];
    // la sidrería con sus barriles, al norte
    const sx = .55, sz = -.2;
    b.shape('box', V(sx, T, sz), V(.5, .24, .3), C('#a0703f')); b.gable(sx, T + .24, sz, .56, .36, .14, C('#b8432e'), 0);
    for (let i = 0; i < 6; i++) b.shape('box', V(sx - .22 + i * .088, T + .005, sz + .152), V(.004, .23, .004), C('#7a5030'));
    b.shape('box', V(sx, T + .07, sz + .153), V(.1, .14, .004), C('#4a3020'));
    b.shape('box', V(sx, T + .3, sz + .17), V(.3, .06, .01), C('#f2e6cc')); for (let i = 0; i < 5; i++) b.shape('oct1', V(sx - .1 + i * .05, T + .3, sz + .178), V(.012, .012, .004), C('#c8352e'));
    for (let i = 0; i < 5; i++) { const x = sx + .32 + (i % 2) * .07, z = sz - .05 + Math.floor(i / 2) * .07; b.shape('cyl12', V(x, T + (i > 3 ? .065 : 0), z), V(.032, .065, .032), C('#8a5a3a'), { rot: E(0, 0, i > 3 ? Math.PI / 2 : 0) }); }
    busy.push({ x: sx, z: sz, r: .34 }, { x: sx + .35, z: sz, r: .14 });
    // las cajas de fruta y la camioneta
    const cx = .05, cz = .3;
    for (let i = 0; i < 9; i++) { const x = cx + (i % 3) * .07, z = cz + Math.floor(i / 3) % 2 * .06, y = T + Math.floor(i / 6) * .045; b.shape('box', V(x, y, z), V(.06, .045, .05), C('#c9a27a')); b.shape('box', V(x, y + .04, z), V(.05, .01, .04), C(i % 4 ? '#d42a2a' : '#e8c840')); }
    b.shape('box', V(cx - .2, T + .02, cz + .05), V(.12, .06, .22), C('#5f8fb0')); b.shape('box', V(cx - .2, T + .08, cz + .12), V(.1, .04, .07), C('#cfe0ea'));
    for (let i = 0; i < 4; i++) b.shape('box', V(cx - .2 + (i % 2) * .05 - .025, T + .08, cz - .02 + Math.floor(i / 2) * .05), V(.045, .04, .04), C('#c9a27a'));
    person(b, cx + .25, cz + .02, 2); person(b, cx + .1, cz + .16, 4);
    busy.push({ x: cx, z: cz + .05, r: .3 });
    // las hileras de manzanos
    const pick = [];
    rows3(.55, .36, .12, (x0, z0, x1, z1, i) => {
      const L = Math.hypot(x1 - x0, z1 - z0);
      for (let t = .1; t < L; t += .34) {
        const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L;
        if (hits(busy, x, z, .06)) continue;
        b.shape('cyl6', V(x, T + .001, z), V(.1, .008, .1), C('#8a6a48'));
        b.shape('trunk', V(x, T, z), V(.02, .09, .02), C('#6e5640'));
        b.shape('oct1', V(x, T + .15, z), V(.11, .085, .11), C(['#5f9e4a', '#6aa850', '#58944a'][Math.floor(r() * 3)]), { sway: .4 });
        for (let k = 0; k < 3; k++) { const a = r() * 6.28; b.shape('box', V(x + Math.cos(a) * .09, T + .11 + r() * .08, z + Math.sin(a) * .09), V(.022, .022, .022), C(r() < .85 ? '#d42a2a' : '#e8c840')); }
        if (r() < .12) pick.push([x, z]);
      }
    });
    // los cosechadores con escalera y canasta
    for (const [x, z] of pick.slice(0, 5)) { bar(b, V(x + .1, T, z + .06), V(x + .06, T + .2, z + .02), .006, '#a07a4a'); person(b, x + .08, z + .04, 3, .1); b.shape('cyl12', V(x + .14, T, z + .1), V(.03, .04, .03), C('#c8a860')); }
    // pinos en las orillas
    fill3(b, r, busy, { step: .26, keep: .4, m: .05, test: (x, z) => !inT3(x, z, .3), plant: (x, z) => { fir(b, x, T, z, 1.05 + r() * .3, r); busy.push({ x, z, r: .08 }); } });
    g.add(mesh(b));
    return g;
  }

  // ===================== Cafetal con neblina (rincón de 3) =====================
  // El cafetal manda: la ladera en terrazas con las matas de café en hileras, cargadas de cerezas rojas, bajo los
  // árboles altos de sombra; la neblina se queda entre las copas; el patio de secado con el café extendido y alguien
  // rastrillándolo; la casa de la sierra con techo de lámina; las cortadoras con su canasta.
  function cafetal3(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9970);
    const outer = out3(nb, ['forest', 'forest', 'grass', 'forest', 'forest', 'grass']);
    floorBlend(g, T3, outer, 9970, 'forest');
    const busy = [];
    // el patio de secado y la casa
    const px = .95, pz = 1.25;
    b.shape('box', V(px, T - .002, pz), V(.6, .02, .42), C('#d8d0c0'), { rot: E(0, -.5, 0) });
    for (let i = 0; i < 6; i++) b.shape('box', V(px - .18 + (i % 3) * .18, T + .012, pz - .1 + Math.floor(i / 3) * .2), V(.15, .008, .15), C(i % 2 ? '#8a3a2a' : '#a8603a'), { rot: E(0, -.5, 0) });
    person(b, px + .1, pz, 2); bar(b, V(px + .1, T + .05, pz), V(px + .2, T, pz + .05), .004, '#a07a4a');
    const hx = px + .1, hz = pz - .45;
    b.shape('box', V(hx, T, hz), V(.32, .16, .22), C('#fbf6ec'), { rot: E(0, -.5, 0) }); b.gable(hx, T + .16, hz, .36, .26, .08, C('#8a8e94'), -.5);
    b.shape('box', V(hx - .06, T, hz + .1), V(.06, .1, .004), C('#3a6ea5'), { rot: E(0, -.5, 0) });
    busy.push({ x: px, z: pz, r: .38 }, { x: hx, z: hz, r: .24 });
    // los árboles de sombra, altos
    const shade = [];
    for (let i = 0; i < 9; i++) { const x = -.8 + r() * 3, z = -.7 + r() * 3.2; if (!inT3(x, z, .15) || hits(busy, x, z, .1) || shade.some(([a, c]) => Math.hypot(a - x, c - z) < .55)) continue; shade.push([x, z]); b.shape('trunk', V(x, T, z), V(.025, .32, .025), C('#6e5640')); b.shape('oct1', V(x, T + .38, z), V(.22, .1, .2), C(['#3f7a45', '#4a8650'][i % 2]), { sway: .4 }); }
    // las terrazas con las hileras de café
    rows3(.3, .2, .08, (x0, z0, x1, z1, i) => {
      const L = Math.hypot(x1 - x0, z1 - z0);
      if (i % 3 === 0) seg(b, x0, z0, x1, z1, .03, .025, '#7a5a3a', T);
      for (let t = .06; t < L; t += .14) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L; if (hits(busy, x, z, .02)) continue; coffee(b, x, T, z, 1.2, r); }
    });
    // las cortadoras con su canasta
    for (let i = 0; i < 5; i++) { const x = -.3 + r() * 1.6, z = .1 + r() * 1.6; if (!inT3(x, z, .2) || hits(busy, x, z)) continue; person(b, x, z, i); b.shape('cyl12', V(x + .03, T + .03, z + .02), V(.025, .03, .025), C('#c8a860')); }
    // la neblina entre las copas
    for (const [x, z] of shade) for (let k = 0; k < 2; k++) b.shape('oct1', V(x + (k - .5) * .2, T + .28 + k * .05, z + .12), V(.2, .045, .12), C('#f4f6f6'), { sway: .5 });
    for (let i = 0; i < 4; i++) { const x = -.6 + r() * 2.8, z = -.5 + r() * 2.8; if (inT3(x, z, .2)) b.shape('oct1', V(x, T + .14, z), V(.3, .05, .16), C('#eef2f2'), { sway: .5 }); }
    g.add(mesh(b));
    return g;
  }

  // ===================== Popocatépetl (joya de 7) =====================
  // El volcán manda (rehecho 5 dic, como los volcanes de Nayarit y Colima): el cono alto en capas que va del bosque
  // de pinos a la roca café y gris y a la nieve de arriba, con lenguas de nieve que bajan por las cañadas y las
  // cañadas de roca oscura; arriba, el anillo del cráter con su brillo rojo adentro y la fumarola que sube y se abre
  // (animada); los pinos suben por la ladera hasta donde se acaba el bosque. Abajo, el Paso de Cortés: el camino de
  // tierra, el mirador con gente, el albergue y el estacionamiento; la fila de excursionistas subiendo.
  function popo7(nb) {
    const g = new THREE.Group(), b = new Builder(), r = rnd(9980);
    const outer = outerOf(nb, (q, rr, k) => SIDE('grass', 'forest', 'forest', 'forest', 'grass', 'forest')(k));
    floorBlend(g, FLOWER7, outer, 9980, byMid((x, z) => z > 1.2 && x > -.6 ? 'grass' : 'forest'));
    const busy = [];
    const vx = 0, vz = -.5, R0 = 1.75, SQ = .92;
    // el cono en capas: bosque, roca café, roca gris y nieve
    const CO = ['#5a8442', '#62884a', '#728a56', '#857a68', '#7c7064', '#72685f', '#6a625b', '#e6e6e8', '#eef0f2', '#f4f6f8', '#f8fafb'];
    const N = CO.length, DH = .16, RI = i => R0 * (1 - i / N * .8);
    for (let i = 0; i < N; i++) b.shape('cyl12', V(vx, T - .03 + i * DH, vz), V(RI(i), DH + .02, RI(i) * SQ), C(CO[i]));
    const hy = (x, z) => { const d = Math.hypot(x - vx, (z - vz) / SQ); let k = 0; for (let i = 0; i < N; i++) if (RI(i) > d) k = i + 1; return k * DH; };
    const YT = T - .03 + N * DH, RT = RI(N - 1) * .8;
    // las lenguas de nieve que bajan por las cañadas y las cañadas de roca oscura
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283 + .3, n = 2 + (k % 3); for (let j = 0; j < n; j++) { const i = 6 - j, d = RI(i) - .04, x = vx + Math.cos(a) * d, z = vz + Math.sin(a) * d * SQ; b.shape('box', V(x, T - .03 + (i + 1) * DH - .01, z), V(.07 - j * .012, .012, .14), C('#f2f4f6'), { rot: E(0, -a + 1.57, 0) }); } }
    for (let k = 0; k < 11; k++) { const a = k / 11 * 6.283 + .6, i = 2 + (k % 4), d = RI(i) - .03, x = vx + Math.cos(a) * d, z = vz + Math.sin(a) * d * SQ; b.shape('box', V(x, T - .03 + (i + 1) * DH - .012, z), V(.05, .014, .16), C(['#4e4642', '#5a524c'][k % 2]), { rot: E(0, -a + 1.57, 0) }); }
    // el cráter: el anillo de roca nevada, el fondo oscuro y el brillo rojo
    for (let k = 0; k < 20; k++) { const a = k / 20 * 6.283; b.shape('box', V(vx + Math.cos(a) * RT, YT, vz + Math.sin(a) * RT * SQ), V(.12, .06 + (k % 3) * .02, .07), C(k % 4 ? '#8a827a' : '#eef0f2'), { rot: E(0, -a + 1.57, 0) }); }
    b.shape('cyl12', V(vx, YT - .005, vz), V(RT - .03, .02, (RT - .03) * SQ), C('#3a3430'));
    const gl = b.glow; b.glow = 1; b.shape('cyl12', V(vx, YT + .005, vz), V(RT * .4, .015, RT * .36), C('#e8602a')); b.glow = gl;
    busy.push({ x: vx, z: vz, r: R0 * .92 });
    // los pinos suben por la ladera hasta donde se acaba el bosque, y el bosque de alrededor
    for (let i = 0; i < 170; i++) {
      const a = r() * 6.283, d = RI(4) + r() * (R0 * 1.4 - RI(4)), x = vx + Math.cos(a) * d, z = vz + Math.sin(a) * d * SQ;
      if (!inF(x, z, .08) || (z > 1.0 && x > -.6 && x < 2.1) || r() > .45 + .55 * Math.min(1, (d - RI(4)) / (R0 - RI(4)))) continue;
      fir(b, x, T + hy(x, z) - .03, z, .85 + r() * .35, r);
    }
    // el Paso de Cortés: camino, mirador, albergue, estacionamiento
    const CAM = [[-.6, 2.5], [-.2, 1.7], [.5, 1.4], [1.3, 1.6], [2.0, 1.1]];
    for (let i = 0; i < CAM.length - 1; i++) { strip(b, ...CAM[i], ...CAM[i + 1], .16, '#c9b48a', T + .003); busyLine(busy, ...CAM[i], ...CAM[i + 1], .14); }
    b.shape('box', V(.55, T, 1.75), V(.5, .025, .3), C('#9a8a70'));
    seg(b, .3, 1.6, .8, 1.6, .02, .08, '#6a5040', T);
    for (let i = 0; i < 9; i++) person(b, .32 + i * .055, 1.68 + (i % 2) * .05, i);
    b.shape('box', V(1.25, T, 2.05), V(.36, .18, .24), C('#e8dcc4')); b.gable(1.25, T + .18, 2.05, .4, .28, .1, C('#4a6a8a'), 0); humo(b, r, 1.35, T + .3, 2.0, 2);
    for (let i = 0; i < 4; i++) carA(b, 1.65 + (i % 2) * .14, 1.5 + Math.floor(i / 2) * .12, 0, ['#e9e3d6', '#c8352e', '#3b6e8f', '#5a5a5a'][i]);
    busy.push({ x: .55, z: 1.75, r: .35 }, { x: 1.25, z: 2.05, r: .25 }, { x: 1.72, z: 1.56, r: .22 });
    // la vereda que sube por la ladera con la fila de excursionistas
    const VE = []; for (let i = 0; i <= 12; i++) { const t = i / 12, a = 1.9 - t * .5 + Math.sin(t * 9) * .12, d = R0 * 1.02 - t * (R0 - RI(5)); VE.push([vx + Math.cos(a) * d, vz + Math.sin(a) * d * SQ]); }
    for (let i = 0; i < VE.length - 1; i++) { const [x0, z0] = VE[i], [x1, z1] = VE[i + 1]; b.shape('box', V((x0 + x1) / 2, T + hy(x0, z0) - .02, (z0 + z1) / 2), V(.06, .01, Math.hypot(x1 - x0, z1 - z0) + .02), C('#d8c8a0'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); if (i % 2) { person(b, x0, z0, i + 3, hy(x0, z0) - .03); b.shape('box', V(x0, T + hy(x0, z0) + .02, z0 - .012), V(.018, .022, .01), C(['#e8433a', '#2fa3d9', '#f2c230'][i % 3])); } }
    grove(b, r, busy, { step: .3, keep: .3, test: (x, z) => z > 1.2, plant: (x, z) => { fir(b, x, T, z, .9 + r() * .3, r); busy.push({ x, z, r: .1 }); } });
    g.add(mesh(b));
    // la fumarola sube y se abre
    const sb = new Builder(); for (let i = 0; i < 6; i++) sb.shape('oct1', V(i * .05, i * .14, (i % 2) * .03), V(.1 + i * .05, .07 + i * .025, .1 + i * .05), C(i % 2 ? '#e4e0da' : '#d8d4ce'));
    const sm = mesh(sb); sm.castShadow = false; g.add(sm);
    g.userData.update = t => { const k = (t * .12) % 1; sm.position.set(vx, YT + .04 + k * .2, vz); sm.scale.setScalar(.75 + k * .5); };
    g.userData.update(0);
    return g;
  }

  return {
    pue_cholula7: { name: 'Gran Pirámide de Cholula · 7', cells: FLOWER7, make: cholula7 },
    pue_catedral7: { name: 'Catedral de Puebla · 7', cells: FLOWER7, make: catedral7 },
    pue_rosario7: { name: 'Capilla del Rosario · 7', cells: FLOWER7, make: rosario7 },
    pue_africam7: { name: 'Africam Safari · 7', cells: FLOWER7, make: africam7 },
    pue_cuetzalan7: { name: 'Cuetzalan y los voladores · 7', cells: FLOWER7, make: cuetzalan7 },
    pue_estrella7: { name: 'La Estrella de Puebla · 7', cells: FLOWER7, make: estrella7 },
    pue_loreto7: { name: 'Fuerte de Loreto · 7', cells: FLOWER7, make: loreto7 },
    pue_tonantzintla7: { name: 'Santa María Tonantzintla · 7', cells: FLOWER7, make: tonantzintla7 },
    pue_acatepec7: { name: 'San Francisco Acatepec · 7', cells: FLOWER7, make: acatepec7 },
    pue_quetzalapan7: { name: 'Cascada de Quetzalapan · 7', cells: FLOWER7, make: quetzalapan7 },
    pue_reloj7: { name: 'Reloj Floral de Zacatlán · 7', cells: FLOWER7, make: reloj7 },
    pue_piedras7: { name: 'Valle de Piedras Encimadas · 7', cells: FLOWER7, make: piedras7 },
    pue_sapos7: { name: 'Callejón de los Sapos · 7', cells: FLOWER7, make: sapos7 },
    pue_chignahuapan7: { name: 'Chignahuapan · 7', cells: FLOWER7, make: chigna7 },
    pue_talavera3: { name: 'Taller de talavera · 3', cells: T3, make: talavera3 },
    pue_amaranto3: { name: 'Campo de amaranto · 3', cells: T3, make: amaranto3 },
    pue_salinas3: { name: 'Salinas de Zapotitlán · 3', cells: T3, make: salinas3 },
    pue_chalupas3: { name: 'Fonda de chalupas · 3', cells: T3, make: chalupas3 },
    pue_manzanas3: { name: 'Huerto de manzanas · 3', cells: T3, make: manzanas3 },
    pue_cafetal3: { name: 'Cafetal con neblina · 3', cells: T3, make: cafetal3 },
    pue_popo7: { name: 'Popocatépetl · 7', cells: FLOWER7, make: popo7 },
  };
}
