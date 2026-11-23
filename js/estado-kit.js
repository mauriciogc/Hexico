// Herramientas comunes para las piezas de los estados (medianos y pro): gente, humo,
// pirámides escalonadas, colores de piso. Se usan en mex.js, mor.js y los que sigan.
import * as THREE from '../vendor/three.module.min.js';
import { person, bar } from './bld-kit.js';
import { house, fir, agave, palm, saguaro } from './decor-mx.js';
import { parkTrees } from './bld-otros.js';
import { terrainAt } from './models.js';

export const C = h => (h instanceof THREE.Color ? h.clone() : new THREE.Color(h));
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const E = (x, y, z) => new THREE.Euler(x, y, z);
export const inHex = (x, z, m = .82) => Math.max(Math.abs(x * .866 + z * .5), Math.abs(z), Math.abs(-x * .866 + z * .5)) < m * .866;
// medio ancho del hexágono a la altura z (las esquinas están en x = ±1)
export const halfW = (z, m = 1) => Math.max(0, m - Math.abs(z) * .577);
export const PEOPLE = ['#3b6e8f', '#c8352e', '#fbf6ec', '#f6d36b', '#7fb8e0', '#e98a5b', '#5aa36a', '#9b59b6'];
// pisos (se pasan como terreno a tile)
export const DRY = { grass: { top: '#c9b98a', side: '#a8976a' } };      // pasto seco
export const EARTH = { grass: { top: '#c9a27a', side: '#a8835c' } };    // tierra apisonada
export const PAVE = { grass: { top: '#d6cdb9', side: '#bcb096' } };     // plaza de cantera
export const GREEN = { grass: { top: '#9cc07a', side: '#7fa05e' } };    // pasto verde

// el terreno real de una loseta con orillas mixtas (la orilla es orgánica: no es una línea recta).
// t(x, z) → tipo de terreno · y(x, z) → altura del piso · pts(tipos, n, r) → puntos sobre esos terrenos
// · lejos(x, z, tipos, d) → ¿hay de esos terrenos a menos de d? (para no poner cosas pegadas al agua)
export function terreno(edges, seed, T) {
  const tl = { edges, seed, id: seed }, WY = T * .35, BY = T * .62;
  const t = (x, z) => terrainAt(tl, x, z, 1);
  const y = (x, z) => { const k = t(x, z); return k === 'water' || k === 'sea' ? WY : k === 'beach' ? BY : T; };
  const es = (x, z, tipos) => tipos.includes(t(x, z));
  const lejos = (x, z, tipos, d) => { for (let a = 0; a < 6.28; a += .79) if (es(x + Math.cos(a) * d, z + Math.sin(a) * d, tipos)) return false; return true; };
  const pts = (tipos, n, r, { m = .84, sep = .06, aparte = [], d = 0 } = {}) => { const out = []; for (let i = 0; i < n * 40 && out.length < n; i++) { const x = (r() - .5) * 1.9, z = (r() - .5) * 1.7; if (!inHex(x, z, m) || !es(x, z, tipos) || (d && !lejos(x, z, aparte, d)) || out.some(p => Math.hypot(p[0] - x, p[1] - z) < sep)) continue; out.push([x, z]); } return out; };
  // el punto de esos terrenos más cercano al centro que quede entre dmin y dmax de los otros (p. ej. tierra a .15–.3 del mar)
  const cerca = (tipos, otros, dmin, dmax, { m = .7, cx = 0, cz = 0 } = {}) => { let best = null, bd = 1e9; for (let x = -.8; x <= .8; x += .025) for (let z = -.75; z <= .75; z += .025) { if (!inHex(x, z, m) || !es(x, z, tipos) || !lejos(x, z, otros, dmin) || lejos(x, z, otros, dmax)) continue; const d = Math.hypot(x - cx, z - cz); if (d < bd) { bd = d; best = [x, z]; } } return best || [cx, cz]; };
  return { t, y, es, lejos, pts, cerca };
}

export function estadoKit(T) {
  const { parkTree, jacaranda } = parkTrees(T);
  const people = (b, n, r, at) => { for (let i = 0; i < n; i++) { const p = at(i); if (p) person(b, p[0], T, p[1], PEOPLE[i % PEOPLE.length], p[2]); } };
  const smoke = (b, x, y, z, r, n = 3) => { for (let i = 0; i < n; i++) b.shape('oct1', V(x + (r() - .5) * .03, y + i * .05, z + (r() - .5) * .03), V(.025 + i * .01, .02 + i * .008, .025 + i * .01), C('#f1eee8'), { sway: .8 + i * .4 }); };
  // pirámide escalonada de talud: niveles cuadrados, escalinata al frente (+z) y templo arriba
  function stepPyramid(b, x, z, base, levels, lh, col, { shrink = .74, stairs = true, temple = true } = {}) {
    let w = base, y = T;
    for (let i = 0; i < levels; i++) {
      b.shape('frustum4', V(x, y, z), V(w, lh, w), C(col).multiplyScalar(i % 2 ? .95 : 1.03));
      b.shape('box', V(x, y + lh, z), V(w * .78, .006, w * .78), C(col).multiplyScalar(.85));
      y += lh; w *= shrink;
    }
    // escalinata: una rampa clara por el frente (+z), con sus alfardas
    if (stairs) {
      const sw = base * .17, zb = z + base / 2 + .004, zt = z + w / 2 / shrink * .78;
      bar(b, V(x, T, zb), V(x, y, zt), sw, '#dccaa4', .02);
      for (const s of [-1, 1]) bar(b, V(x + s * sw * .55, T, zb), V(x + s * sw * .55, y, zt), .012, C(col).multiplyScalar(.8), .03);
    }
    if (temple) b.shape('box', V(x, y, z), V(w * .6, lh * .7, w * .6), C('#cbb894'));
    return y;
  }
  function tourists(b, r, n, zone) { for (let i = 0; i < n; i++) { const p = zone(); if (p) person(b, p[0], T, p[1], PEOPLE[i % PEOPLE.length], r() < .3); } }

  // ---------- piezas base para armar los emblemáticos ----------
  // todas miran al frente (+z) y giran con rot; (x, z) es el centro

  // pasa (dx, dz) local a coordenadas del mundo, girando rot alrededor de (x, z)
  const loc = (x, z, rot) => { const c = Math.cos(rot), s = Math.sin(rot); return (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c]; };

  // templo colonial: nave con techo, fachada con portada, 0 a 2 torres con campanario y cupulita, y cúpula
  function templo(b, x, z, sc = 1, rot = 0, { col = '#efe4cc', trim = '#d8c4a0', towers = 2, dome = true, domeCol = '#e8b860', roof = '#c8553d', tall = 1, y = T } = {}) {
    const P = loc(x, z, rot), R = E(0, rot, 0), k = sc, T = y; // y: altura del piso (p. ej. arriba de un cerro)
    const [nx, nz] = P(0, -.16 * k);
    b.shape('box', V(nx, T, nz), V(.2 * k, .18 * k * tall, .32 * k), C(col), { rot: R });
    b.gable(nx, T + .18 * k * tall, nz, .21 * k, .33 * k, .06 * k, C(roof), rot + Math.PI / 2);
    // fachada y portada
    const [fx, fz] = P(0, .01 * k);
    b.shape('box', V(fx, T, fz), V(.24 * k, .24 * k * tall, .03 * k), C(col), { rot: R });
    const [px, pz] = P(0, .028 * k);
    b.shape('box', V(px, T, pz), V(.11 * k, .17 * k * tall, .006), C(trim), { rot: R });
    const [dx, dz] = P(0, .032 * k);
    b.shape('box', V(dx, T, dz), V(.05 * k, .08 * k, .006), C('#4a3a2e'), { rot: R });
    b.shape('box', V(dx, T + .12 * k * tall, dz), V(.035 * k, .03 * k, .006), C('#5a4a3a'), { rot: R });
    const [gx, gz] = P(0, .01 * k);
    b.shape('cone4', V(gx, T + .24 * k * tall, gz), V(.1 * k, .05 * k, .02 * k), C(col), { rot: R });
    for (let i = 0; i < towers; i++) {
      const s = towers === 1 ? 1 : (i ? 1 : -1), [tx, tz] = P(s * .13 * k, .0);
      const th = .28 * k * tall;
      b.shape('box', V(tx, T, tz), V(.075 * k, th, .075 * k), C(col), { rot: R });
      b.shape('box', V(tx, T + th, tz), V(.065 * k, .08 * k, .065 * k), C(trim), { rot: R });
      for (const [ox, oz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const [wx, wz] = P(s * .13 * k + ox * .033 * k, oz * .033 * k); b.shape('box', V(wx, T + th + .015 * k, wz), V(oz ? .025 * k : .004, .045 * k, ox ? .025 * k : .004), C('#3a2a1e'), { rot: R }); }
      b.shape('ico1', V(tx, T + th + .08 * k, tz), V(.03 * k, .045 * k, .03 * k), C(domeCol));
      b.shape('box', V(tx, T + th + .12 * k, tz), V(.004, .04 * k, .004), C('#5a4632'));
    }
    if (dome) {
      const [cx, cz] = P(0, -.26 * k);
      b.shape('cyl12', V(cx, T + .18 * k * tall, cz), V(.07 * k, .05 * k, .07 * k), C(col));
      b.shape('ico2', V(cx, T + .23 * k * tall, cz), V(.07 * k, .075 * k, .07 * k), C(domeCol));
      b.shape('cyl12', V(cx, T + .3 * k * tall, cz), V(.016 * k, .035 * k, .016 * k), C(col));
    }
  }
  // fila de casas de colores a lo largo de una línea, mirando a un lado (side = 1 o -1)
  function casitas(b, r, x0, z0, x1, z1, { cols = ['#fbf4e6', '#f6d36b', '#e98a5b', '#f4a6b8', '#7fb8e0', '#b9e0a5'], w = .12, h = .1, roof = true, side = 1, skip = () => false } = {}) {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.floor(L / (w + .02))), ax = (x1 - x0) / L, az = (z1 - z0) / L, rot = Math.atan2(-az * side, ax * side);
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; if (!inHex(x, z, .86) || skip(x, z)) continue; house(b, x, T, z, w, .1, h * (.85 + r() * .35), cols[Math.floor(r() * cols.length)], rot + Math.PI / 2, roof ? r : () => .9); }
  }
  // arcos (portales, acueducto): n arcos de x0 a x1 sobre z, alto h
  function arcos(b, x0, x1, z, n, h, col, { depth = .06, rot = 0, cx = 0, cz = 0, y = T } = {}) {
    const P = loc(cx, cz, rot), sp = (x1 - x0) / n, pw = Math.min(.045, sp * .3), rr = (sp - pw) / 2, ys = y + h - .03 - rr;
    const R = E(0, rot, 0);
    for (let i = 0; i <= n; i++) { const [px, pz] = P(x0 + i * sp, z); b.shape('box', V(px, y, pz), V(pw, ys - y, depth), C(col), { rot: R }); const [qx, qz] = P(x0 + i * sp, z); b.shape('box', V(qx, ys + rr * .45, qz), V(pw + rr * .9, y + h - ys - rr * .45, depth), C(col), { rot: R }); }
    for (let i = 0; i < n; i++) {
      const ccx = x0 + (i + .5) * sp;
      for (let k = 0; k < 5; k++) { const a0 = k / 5 * Math.PI, a1 = (k + 1) / 5 * Math.PI; const [ax, az] = P(ccx + Math.cos(a0) * rr, z), [bx, bz] = P(ccx + Math.cos(a1) * rr, z); bar(b, V(ax, ys + Math.sin(a0) * rr, az), V(bx, ys + Math.sin(a1) * rr, bz), .018, col, depth); }
      const [tx, tz] = P(ccx, z); b.shape('box', V(tx, ys + rr, tz), V(sp * .4, y + h - ys - rr, depth), C(col), { rot: R });
    }
  }
  // peña o cerro de roca: varias piedras rugosas encimadas
  function pena(b, r, x, z, w, h, cols = ['#9a8a7a', '#8a7a6a', '#a89888'], { green = true } = {}) {
    b.shape('ico2', V(x, T - .04, z), V(w, h, w * .85), C(cols[0]), { jitter: .08, rand: r });
    b.shape('ico1', V(x + w * .35, T - .03, z + w * .3), V(w * .6, h * .6, w * .55), C(cols[1]), { jitter: .14, rand: r });
    b.shape('ico1', V(x - w * .4, T - .03, z - w * .2), V(w * .55, h * .5, w * .5), C(cols[2 % cols.length]), { jitter: .14, rand: r });
    if (green) for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (r() - .5) * w, T + h * (.3 + r() * .4), z + w * .6), V(.05, .03, .04), C('#6f9a4a'), { sway: .2 });
  }
  // cascada: caída de agua en franjas desde (x, y0, z) hasta el piso, con poza y espuma
  function cascada(b, r, x, z, w, y0, { rot = 0, pool = true } = {}) {
    const P = loc(x, z, rot), R = E(0, rot, 0);
    for (let i = 0; i < 4; i++) { const [cx, cz] = P(-w / 2 + (i + .5) * w / 4, .0); b.shape('box', V(cx, T, cz), V(w / 4 - .004, y0 - T, .02), C(i % 2 ? '#dff4f8' : '#bfe6f0'), { rot: R, sway: .15 }); }
    if (pool) { const [px, pz] = P(0, .12); b.shape('cyl12', V(px, T - .002, pz), V(w * .9, .02, .13), C('#4fb3c8')); for (let i = 0; i < 4; i++) { const [fx, fz] = P((r() - .5) * w, .04 + r() * .04); b.shape('oct1', V(fx, T + .01, fz), V(.04, .02, .03), C('#f4fbfc'), { sway: .6 }); } }
  }
  // volcán: cono con cráter, nieve opcional y fumarola
  function volcan(b, r, x, z, rad, h, { col = '#8a7a6a', snow = 0, smoke = false } = {}) {
    b.shape('cone8', V(x, T - .02, z), V(rad, h, rad), C(col));
    b.shape('cone8', V(x, T - .02, z), V(rad * 1.25, h * .35, rad * 1.2), C(col).multiplyScalar(.92));
    if (snow) b.shape('cone8', V(x, T - .02 + h * (1 - snow), z), V(rad * snow * 1.02, h * snow * .98, rad * snow * 1.02), C('#f6f6f4'));
    b.shape('cyl12', V(x, T + h * .93, z), V(rad * .1, .01, rad * .1), C('#4a4038'));
    if (smoke) for (let i = 0; i < 3; i++) b.shape('oct1', V(x + i * .03, T + h + .03 + i * .06, z), V(.05 + i * .02, .035 + i * .01, .05 + i * .02), C('#e8e6e2'), { sway: .9 + i * .4 });
  }
  // faro de franjas
  function faro(b, x, z, h, { a = '#fbf6ec', c = '#c8352e' } = {}) {
    b.shape('cyl12', V(x, T, z), V(.07, .03, .07), C('#d8d0c0'));
    for (let i = 0; i < 4; i++) b.shape('tower8', V(x, T + .03 + i * h / 4, z), V(.05 - i * .006, h / 4, .05 - i * .006), C(i % 2 ? c : a));
    b.shape('cyl12', V(x, T + .03 + h, z), V(.035, .04, .035), C('#fff1b8'));
    b.shape('cone8', V(x, T + .07 + h, z), V(.045, .04, .045), C(c));
  }
  // estatua sobre pedestal: figura (de bronce o piedra) con los brazos según pose
  function estatua(b, x, z, h, { col = '#5a4a3a', ped = '#e6dcc6', arm = 1, rot = 0 } = {}) {
    b.shape('box', V(x, T, z), V(.16 * h, .04 * h, .16 * h), C('#d8ccb2'));
    b.shape('box', V(x, T + .04 * h, z), V(.1 * h, .2 * h, .1 * h), C(ped));
    const y = T + .24 * h;
    b.shape('box', V(x, y, z), V(.05 * h, .14 * h, .035 * h), C(col), { rot: E(0, rot, 0) });
    b.shape('oct1', V(x, y + .17 * h, z), V(.022 * h, .025 * h, .022 * h), C(col));
    bar(b, V(x + .025 * h, y + .12 * h, z), V(x + .05 * h, y + (.12 + .1 * arm) * h, z + .01 * h), .014 * h, col);
  }
  // lago o laguna con orilla
  function laguna(b, x, z, rx, rz, { col = '#4f9fb8', shore = '#c9b896' } = {}) {
    b.shape('cyl12', V(x, T - .004, z), V(rx + .03, .022, rz + .03), C(shore));
    b.shape('cyl12', V(x, T - .002, z), V(rx, .022, rz), C(col));
  }
  // lanchita
  function lancha(b, x, y, z, rot, col) { b.shape('box', V(x, y, z), V(.04, .02, .1), C(col), { rot: E(0, rot, 0) }); b.shape('box', V(x, y + .02, z), V(.036, .006, .03), C('#fbf6ec'), { rot: E(0, rot, 0) }); }
  // prisma vertical de un polígono convexo pts = [[x, z], …], de y0 a y1 (tapa arriba y paredes)
  function prismaPoly(b, pts, y0, y1, col, colLado = col) {
    const n = pts.length; if (n < 3) return;
    const cx = pts.reduce((a, p) => a + p[0], 0) / n, cz = pts.reduce((a, p) => a + p[1], 0) / n, up = V(0, 1, 0), c = C(col), cl = C(colLado);
    for (let i = 1; i < n - 1; i++) b.tri(V(pts[0][0], y1, pts[0][1]), V(pts[i][0], y1, pts[i][1]), V(pts[i + 1][0], y1, pts[i + 1][1]), c, up);
    for (let i = 0; i < n; i++) { const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % n], mx = (ax + bx) / 2 - cx, mz = (az + bz) / 2 - cz; b.quad(V(ax, y0, az), V(bx, y0, bz), V(bx, y1, bz), V(ax, y1, az), cl, V(mx, 0, mz)); }
  }
  // el pedazo del hexágono (esquinas en x = ±m) que queda del lado s de la recta |x| = x0
  function recorteHex(m, s, x0) {
    const H = [[m, 0], [m / 2, .866 * m], [-m / 2, .866 * m], [-m, 0], [-m / 2, -.866 * m], [m / 2, -.866 * m]], out = [], f = p => s * p[0] - x0;
    for (let i = 0; i < 6; i++) { const a = H[i], c = H[(i + 1) % 6], fa = f(a), fc = f(c); if (fa >= 0) out.push(a); if ((fa >= 0) !== (fc >= 0)) { const t = fa / (fa - fc); out.push([a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t]); } }
    return out;
  }
  // pared de barranca de un lado (s = ±1), de |x| = x0 hasta la orilla del hexágono: el cerro con altura que
  // ondula suave, la cara con estratos horizontales largos que salen y entran, y el matorral corrido en el borde
  function barranca(b, s, x0, h, cols = ['#9a8a70', '#8a7a62', '#a8987e'], { verde = '#5f8a44' } = {}) {
    const alto = () => h;
    // el cuerpo: un solo prisma con la forma del pedazo de hexágono que queda de ese lado (sin escalones)
    prismaPoly(b, recorteHex(.96, s, x0), T, T + h, cols[0]);
    for (let z = -.75; z <= .75; z += .1) { const w = halfW(z, .96) - x0; if (w < .06) continue; const k = Math.sin(z * 37 + s * 5); b.shape('oct1', V(s * (x0 + .035 + w * (.25 + .1 * k)), T + h - .012, z), V(Math.min(.09, w * .5), .03 + .015 * k, .075), C(k > -.6 ? verde : cols[1]), { rot: E(0, z * 7, 0) }); }
    // la cara: estratos horizontales, tramos largos escalonados por capa
    for (let k = 0; k < 4; k++) {
      const L = .34, off = (k % 2) * L / 2, o = [.012, -.006, .016, 0][k];
      for (let z0 = -.8 - off; z0 < .8; z0 += L) {
        const zc = z0 + L / 2, zl = Math.max(-.78, z0), zr = Math.min(.78, z0 + L); if (zr - zl < .06) continue;
        const zm = (zl + zr) / 2, hm = Math.min(alto(zl), alto(zr), alto(zm)) * .96, y0 = T + hm * k / 4;
        if (halfW(zm, .96) - x0 < .05 || halfW(zl, .96) - x0 < .03 || halfW(zr, .96) - x0 < .03) continue;
        b.shape('box', V(s * (x0 + .02 + o), y0, zm), V(.04, hm / 4 + .004, zr - zl), C(C(cols[(k + 1) % cols.length]).multiplyScalar(.96 + k * .03)));
      }
    }
  }

  // franja plana (camino, río, andador) de (x0, z0) a (x1, z1), ancho w y grueso h, apoyada en y
  function franja(b, x0, z0, x1, z1, w, col, { h = .012, y = T - .002 } = {}) { const L = Math.hypot(x1 - x0, z1 - z0); b.shape('box', V((x0 + x1) / 2, y, (z0 + z1) / 2), V(L + w * .5, h, w), C(col), { rot: E(0, -Math.atan2(z1 - z0, x1 - x0), 0) }); }
  // relleno: árboles, magueyes, cactus o palmas sueltos donde no estorben
  function sembrar(b, r, n, kind, keep, sc = 1) {
    for (let i = 0; i < n * 3 && n > 0; i++) {
      const x = (r() - .5) * 1.8, z = (r() - .5) * 1.6; if (!inHex(x, z, .88) || !keep(x, z)) continue; n--;
      const k = sc * (.85 + r() * .35);
      if (kind === 'arbol') parkTree(b, x, z, k, r); else if (kind === 'pino') fir(b, x, T, z, k * .85, r); else if (kind === 'maguey') agave(b, x, T, z, k, r);
      else if (kind === 'palma') palm(b, x, T, z, k, r, false); else if (kind === 'sahuaro') saguaro(b, x, T, z, k, r);
      else if (kind === 'jacaranda') jacaranda(b, x, z, k, r);
    }
  }
  return { parkTree, jacaranda, people, smoke, stepPyramid, tourists, loc, franja, prismaPoly, recorteHex, templo, casitas, arcos, pena, cascada, volcan, faro, estatua, laguna, lancha, sembrar, barranca };
}
