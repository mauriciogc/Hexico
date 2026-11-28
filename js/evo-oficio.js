// Evoluciones de piso por OFICIO (28 nov): lo que el oficio hace con sus vecinas (engine.js EVOLUTIONS con by).
// Se dibujan como las variantes (variantes.js): en decorateOrganic, antes que los árboles y las casas, y lo que
// ocupan va en avoid para que lo demás se haga a un lado. Cada una bajo 3,500 triángulos con su loseta.
import { C, V, E, bar, person } from './bld-kit.js';
import { pier, boat } from './decor-mx.js';
import { rng } from './engine.js';

export const OFICIO_FLOOR = new Set(['cempasuchil', 'lenieros', 'estanque', 'muelleCanal', 'lavadero', 'puestosCalle']);
const isW = t => t === 'water' || t === 'sea';

export function drawOficioFloor(b, U, tile, ctx) {
  const { T, WY, terr, gy, spot, avoid, hexDist, s } = ctx;
  const r = rng(((tile.seed || 1) ^ 0x5bd1e995) >>> 0);
  const yAt = (x, z) => gy ? gy(x, z) : T;
  const free = (x, z, rad) => !avoid.some(([ax, az, ar]) => Math.hypot(ax - x, az - z) < ar + rad);
  // un lugar del terreno t, libre, dentro de la loseta
  const find = (t, rad, { max = .82, tries = 40 } = {}) => {
    for (let i = 0; i < tries; i++) {
      const p = spot(); if (!p) continue;
      if (terr(p[0], p[1]) !== t || hexDist(p[0], p[1], s) > max || !free(p[0], p[1], rad)) continue;
      avoid.push([p[0], p[1], rad]); return p;
    }
    return null;
  };
  // dirección que más agua tiene desde el centro (para muelles y estanques)
  const waterDir = () => {
    let best = 0, bn = -1;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; let n = 0; for (let d = .1; d < .8; d += .1) if (isW(terr(Math.cos(a) * d, Math.sin(a) * d))) n++; if (n > bn) { bn = n; best = a; } }
    return best;
  };
  switch (U) {
    case 'cempasuchil': {
      // manchones de cempasúchil (naranja y amarillo)
      const COL = ['#f08a1c', '#f5a524', '#f7c234', '#e8701a'];
      // (sin tallos: la mata verde abajo y las flores encima; ico0 = 20 triángulos)
      for (let i = 0, n = 0; i < 160 && n < 13; i++) {
        const p = find('grass', .05, { max: .88 }); if (!p) continue;
        n++;
        b.shape('ico0', V(p[0], yAt(p[0], p[1]) + .012, p[1]), V(.045, .018, .045), C('#6f9a44'), { jitter: .1, rand: r });
        for (let j = 0; j < 3; j++) {
          const x = p[0] + (r() - .5) * .07, z = p[1] + (r() - .5) * .07;
          if (terr(x, z) !== 'grass' || hexDist(x, z, s) > .92) continue;
          b.shape('ico0', V(x, yAt(x, z) + .03 + r() * .015, z), V(.018, .013, .018), C(COL[Math.floor(r() * COL.length)]), { sway: .5, jitter: .12, rand: r });
        }
      }
      break;
    }
    case 'lenieros': {
      // brecha de tierra que cruza el monte, tocones, leña apilada y un leñador con su burro de carga
      const a = r() * Math.PI, dx = Math.cos(a), dz = Math.sin(a);
      for (let t = -.8; t <= .8; t += .07) {
        const x = dx * t + Math.sin(t * 5) * .03 * -dz, z = dz * t + Math.sin(t * 5) * .03 * dx;
        if (terr(x, z) !== 'forest' || hexDist(x, z, s) > .92) continue;
        b.shape('cyl6', V(x, yAt(x, z) - .003, z), V(.065, .005, .065), C('#b8986a'));
        avoid.push([x, z, .07]);
      }
      for (let i = 0; i < 5; i++) {
        const p = find('forest', .05); if (!p) continue;
        const y = yAt(p[0], p[1]);
        b.shape('cyl6', V(p[0], y, p[1]), V(.026, .03, .026), C('#7a5a3e'));
        b.shape('cyl6', V(p[0], y + .03, p[1]), V(.022, .003, .022), C('#d8b98a'));
      }
      for (let k = 0; k < 2; k++) {
        const p = find('forest', .1); if (!p) continue;
        const y = yAt(p[0], p[1]), ra = r() * 6.28, c = Math.cos(ra), sn = Math.sin(ra);
        [[-1, 0], [0, 0], [1, 0], [-.5, 1], [.5, 1], [0, 2]].forEach(([q, row]) => {
          const x = p[0] + c * q * .026, z = p[1] - sn * q * .026;
          b.shape('cyl6', V(x, y + .013 + row * .023, z), V(.013, .11, .013), C(q % 2 ? '#8a6a48' : '#a07a50'), { rot: E(Math.PI / 2, ra, 0) });
        });
      }
      const p = find('forest', .08);
      if (p) {
        const y = yAt(p[0], p[1]);
        person(b, p[0], y, p[1], '#8a4a3a', true);
        // burro con leña
        const bx = p[0] + .07, bz = p[1] + .02;
        b.shape('box', V(bx, y + .035, bz), V(.06, .03, .025), C('#8a8078'));
        b.shape('box', V(bx + .035, y + .05, bz), V(.022, .02, .018), C('#7a7068'));
        for (const ox of [-.022, .022]) for (const oz of [-.008, .008]) b.shape('cyl6', V(bx + ox, y, bz + oz), V(.005, .035, .005), C('#6a6058'));
        for (const oz of [-.018, .018]) b.shape('cyl6', V(bx, y + .06, bz + oz), V(.008, .07, .008), C('#a07a50'), { rot: E(0, 0, Math.PI / 2) });
      }
      break;
    }
    case 'estanque': {
      // estanques de piedra en hilera, metidos en el agua, con truchas y un pasillo de tablas
      const a = waterDir(), c = Math.cos(a), sn = Math.sin(a), px = -sn, pz = c;
      const rot = E(0, -a, 0);
      for (let i = -1; i <= 1; i++) {
        const cx = c * .3 + px * i * .19, cz = sn * .3 + pz * i * .19;
        if (!isW(terr(cx, cz)) || hexDist(cx, cz, s) > .8) continue;
        avoid.push([cx, cz, .12]);
        b.shape('box', V(cx, WY - .04, cz), V(.3, .09, .15), C('#9a9288'), { rot });
        b.shape('box', V(cx, WY + .03, cz), V(.26, .022, .11), C('#4aa8c0'), { rot });
        for (let k = 0; k < 3; k++) { const t = (r() - .5) * .18, o = (r() - .5) * .06; b.shape('oct1', V(cx + c * t + px * o, WY + .054, cz + sn * t + pz * o), V(.016, .004, .006), C('#d9a07a'), { rot: E(0, -a + (r() - .5), 0) }); }
      }
      // pasillo de tablas que llega a los estanques desde el centro
      for (let t = 0; t < .16; t += .03) b.shape('box', V(c * t, WY + .04, sn * t), V(.05, .008, .024), C('#a07a50'), { rot: E(0, -a + Math.PI / 2, 0) });
      person(b, c * .08, WY + .045, sn * .08, '#3b6e8f', true);
      break;
    }
    case 'muelleCanal': {
      // embarcadero de madera hacia el agua con lanchas de colores amarradas
      const a = waterDir(), c = Math.cos(a), sn = Math.sin(a);
      pier(b, c * -.12, sn * -.12, c * .62, sn * .62, WY + .03, WY - .04);
      for (let t = -.1; t < .6; t += .12) avoid.push([c * t, sn * t, .1]);
      const cols = ['#e05a4a', '#3f8fd0', '#f2c230', '#5aa860'];
      for (let i = 0; i < 4; i++) {
        const t = .16 + i * .12, side = i % 2 ? 1 : -1, bx = c * t - sn * .1 * side, bz = sn * t + c * .1 * side;
        if (isW(terr(bx, bz)) && hexDist(bx, bz, s) < .86) boat(b, bx, WY + .01, bz, Math.atan2(c, sn) + (r() - .5) * .3, cols[i]);
      }
      // poste con farol y un lanchero en la punta
      bar(b, V(c * .58 + sn * .04, WY, sn * .58 - c * .04), V(c * .58 + sn * .04, WY + .14, sn * .58 - c * .04), .008, '#6e5040');
      b.shape('box', V(c * .58 + sn * .04, WY + .14, sn * .58 - c * .04), V(.022, .025, .022), C('#f6d36b'));
      person(b, c * .5, WY + .04, sn * .5, '#c8352e', true);
      break;
    }
    case 'lavadero': {
      // piedras de lavar en la orilla del agua, lavanderas, cubetas y ropa tendida en tierra
      const a = waterDir(), c = Math.cos(a), sn = Math.sin(a), px = -sn, pz = c;
      // la orilla: el primer punto de agua desde el centro hacia el agua (o a media loseta)
      let d0 = .1; for (let d = 0; d < .7; d += .04) if (isW(terr(c * d, sn * d))) { d0 = d; break; }
      for (let i = -2; i <= 2; i++) {
        const x = c * (d0 + .04) + px * i * .1, z = sn * (d0 + .04) + pz * i * .1;
        if (hexDist(x, z, s) > .85) continue;
        b.shape('box', V(x, WY - .03, z), V(.07, .07, .05), C('#b8b0a2'), { rot: E(.25, -a + Math.PI / 2, 0) });
        if (i % 2 === 0) { const lx = x - c * .06, lz = z - sn * .06; person(b, lx, Math.max(WY + .02, yAt(lx, lz) - .02), lz, ['#c9a7e0', '#f4a6b8', '#e98a5b'][(i + 2) / 2], false); }
        else b.shape('cyl12', V(x - c * .07, WY + .02, z - sn * .07), V(.018, .025, .018), C(['#3f8fd0', '#e05a4a'][(i + 3) % 2]));
        avoid.push([x, z, .07]);
      }
      // tendedero del lado de tierra (o sobre el agua si todo es agua, en postes)
      const tx = -c * .25, tz = -sn * .25, ty = Math.max(yAt(tx, tz), WY);
      const p0 = V(tx + px * .2, ty, tz + pz * .2), p1 = V(tx - px * .2, ty, tz - pz * .2);
      bar(b, p0, V(p0.x, ty + .13, p0.z), .006, '#7a5a3c'); bar(b, p1, V(p1.x, ty + .13, p1.z), .006, '#7a5a3c');
      bar(b, V(p0.x, ty + .125, p0.z), V(p1.x, ty + .125, p1.z), .002, '#e8e2d6');
      const ROPA = ['#e05a4a', '#fbf6ec', '#3f8fd0', '#f2c230', '#e98aa8', '#5aa860'];
      for (let i = 0; i < 6; i++) { const t = (i + .5) / 6, x = p0.x + (p1.x - p0.x) * t, z = p0.z + (p1.z - p0.z) * t; b.shape('box', V(x, ty + .085, z), V(.045, .04, .004), C(ROPA[i]), { rot: E(0, -a, 0), sway: .4 }); }
      avoid.push([tx, tz, .22]);
      break;
    }
    case 'puestosCalle': {
      // calle de tierra con puestos de toldo de colores a los dos lados
      const a = (r() * 3 | 0) * Math.PI / 3 + Math.PI / 6, c = Math.cos(a), sn = Math.sin(a), px = -sn, pz = c;
      for (let t = -.85; t <= .85; t += .1) { const x = c * t, z = sn * t; if (terr(x, z) === 'town' && hexDist(x, z, s) < .95) { b.shape('box', V(x, yAt(x, z) - .003, z), V(.13, .006, .2), C('#cbb48e'), { rot: E(0, -a, 0) }); avoid.push([x, z, .13]); } }
      const TOLDO = ['#e4007c', '#f2c230', '#3f8fd0', '#e05a4a', '#5aa860', '#f08a1c'];
      const GOODS = ['#e05a4a', '#f2c230', '#5aa860', '#f08a1c', '#fbf6ec'];
      for (let i = 0; i < 6; i++) {
        const side = i % 2 ? 1 : -1, t = -.42 + Math.floor(i / 2) * .32 + (r() - .5) * .04;
        const x = c * t + px * side * .14, z = sn * t + pz * side * .14;
        if (terr(x, z) !== 'town' || hexDist(x, z, s) > .82) continue;
        const y = yAt(x, z), rot = E(0, -a, 0);
        b.shape('box', V(x, y, z), V(.09, .035, .05), C('#a07a50'), { rot });
        for (let k = 0; k < 3; k++) b.shape('oct1', V(x + c * (k - 1) * .026, y + .042, z + sn * (k - 1) * .026), V(.012, .008, .012), C(GOODS[(i + k) % GOODS.length]));
        for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(b, V(x + c * u * .045 + px * v * .028, y, z + sn * u * .045 + pz * v * .028), V(x + c * u * .045 + px * v * .028, y + .085, z + sn * u * .045 + pz * v * .028), .003, '#6e5040');
        b.shape('box', V(x, y + .085, z), V(.11, .006, .07), C(TOLDO[i % TOLDO.length]), { rot });
        if (r() < .7) person(b, x - px * side * .055, y, z - pz * side * .055, ['#c9a7e0', '#7fb8e0', '#e98a5b', '#b9e0a5'][i % 4]);
        avoid.push([x, z, .08]);
      }
      break;
    }
  }
}
