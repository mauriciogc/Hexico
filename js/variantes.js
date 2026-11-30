// Variantes de las losetas genéricas: la misma pradera, bosque, campo, canal o pueblo con algo propio
// (pedregal, un pirul, un claro con leña, un espantapájaros, garzas, un tendedero…). Solo es dibujo: las reglas
// no cambian. Sale por la semilla de la loseta (así se repite igual en la mano, el fantasma y la isla) y solo
// en losetas sin evolución ni oficio. El catálogo de dev/ puede forzarla con tile.variant ('none' = ninguna).
import * as THREE from '../vendor/three.module.min.js';
import { rng } from './engine.js';
import { agave, cow, barrel, boat } from './decor-mx.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);

// por terreno: id, nombre y qué trae (center = va en medio: necesita el centro de la loseta de ese terreno)
export const VARIANTES = {
  grass: [
    { id: 'pedregal', name: 'Pedregal', text: 'Roca volcánica negra entre el pasto, con florecitas amarillas y matorral.' },
    { id: 'tecorral', name: 'Tecorral', text: 'Una barda baja de piedra suelta que cruza la pradera, con magueyes a un lado.' },
    { id: 'pirul', name: 'Pirul', center: true, text: 'Un pirul grande de ramas colgantes con sus frutitos rosas, y una vaca a la sombra.' },
  ],
  forest: [
    { id: 'claro', name: 'Claro con leña', center: true, text: 'Un claro en medio del bosque: tocón, leña apilada y unos hongos.' },
    { id: 'hongos', name: 'Hongos', text: 'Hongos rojos y cafés entre los árboles.' },
  ],
  field: [
    { id: 'espantapajaros', name: 'Espantapájaros', center: true, text: 'Un espantapájaros con sombrero en medio del cultivo y dos cuervos.' },
    { id: 'cuezcomate', name: 'Cuezcomate', center: true, text: 'El granero de barro con techo de paja donde se guarda el maíz.' },
  ],
  water: [
    { id: 'garzas', name: 'Garzas', text: 'Garzas blancas paradas en el agua, junto al tular.' },
    { id: 'patos', name: 'Patos', text: 'Una pata con sus patitos nadando en fila.' },
  ],
  town: [
    { id: 'tendedero', name: 'Tendedero', text: 'Ropa de colores colgada entre dos postes.' },
    { id: 'jacaranda', name: 'Jacaranda', text: 'Una jacaranda morada en la calle, con sus flores en el piso.' },
  ],
  // 29 nov: selva, playa y desierto
  jungle: [
    { id: 'chultun', name: 'Chultún', center: true, text: 'La cisterna maya de piedra con su tapa, para juntar el agua de lluvia, y un cántaro.' },
    { id: 'albarrada', name: 'Albarrada', text: 'Una barda de piedra caliza blanca, sin mezcla, que cruza la selva.' },
    { id: 'ruina', name: 'Ruina en la selva', center: true, text: 'Un montículo de piedras labradas comido por la selva, con raíces y una estela.' },
  ],
  beach: [
    { id: 'lancha', name: 'Lancha varada', text: 'Una lancha de colores en la arena con su red y los remos.' },
    { id: 'conchas', name: 'Conchas', text: 'Conchas, caracoles y estrellas de mar en la arena.' },
    { id: 'tronco', name: 'Tronco del mar', text: 'Un tronco que trajo el mar, blanqueado por el sol, con cocos tirados.' },
  ],
  desert: [
    { id: 'biznagas', name: 'Biznagas', text: 'Biznagas redondas en flor entre las piedras.' },
    { id: 'calavera', name: 'Calavera de vaca', text: 'La calavera de una res con sus cuernos, junto a unas piedras y una mata seca.' },
    { id: 'rocas', name: 'Rocas en equilibrio', center: true, text: 'Rocas redondas una sobre otra, como las del desierto de Baja California.' },
  ],
};
// cuántas losetas salen con variante
const VARIANT_P = .4;

// la variante de una loseta (o null): la del terreno que más orillas tiene (3 o más), por su semilla
export function variantOf(tile) {
  if (tile.variant !== undefined) return tile.variant === 'none' ? null : tile.variant;
  let dom = null, n = 2;
  for (const t of Object.keys(VARIANTES)) { const k = tile.edges.filter(e => e === t).length; if (k > n) { n = k; dom = t; } }
  if (!dom) return null;
  const r = rng(((tile.seed || tile.id * 7919) ^ 0x5bd1e995) >>> 0);
  if (r() > VARIANT_P) return null;
  const list = VARIANTES[dom];
  return list[Math.floor(r() * list.length)].id;
}
const INFO = Object.fromEntries(Object.entries(VARIANTES).flatMap(([t, l]) => l.map(v => [v.id, { ...v, terr: t }])));

// Dibuja la variante. ctx: { T, WY, s, terr, gy, spot, avoid, hexDist }. Lo que ocupa lo anota en avoid
// ([x, z, radio]) para que los árboles, casas y surcos de la loseta no se le encimen.
export function drawVariant(b, id, tile, ctx) {
  const v = INFO[id]; if (!v) return;
  const { T, WY, terr, gy, spot, avoid, hexDist, s } = ctx;
  const r = rng(((tile.seed || 1) ^ 0x27d4eb2d) >>> 0);
  if (v.center && (terr(0, 0) !== v.terr)) return;
  // busca un lugar del terreno (lejos del centro si min) que no choque con lo ya puesto
  const find = (rad, { min = 0, max = .82, tries = 40 } = {}) => {
    for (let i = 0; i < tries; i++) {
      const p = spot(); if (!p) continue;
      if (terr(p[0], p[1]) !== v.terr || Math.hypot(p[0], p[1]) < min || hexDist(p[0], p[1], s) > max) continue;
      avoid.push([p[0], p[1], rad]); return p;
    }
    return null;
  };
  const yAt = (x, z) => gy ? gy(x, z) : T;
  switch (id) {
    case 'pedregal': {
      const ROCK = ['#4a4440', '#5c544e', '#3f3a37', '#6a625a'];
      for (let i = 0; i < 7; i++) {
        const p = find(.09); if (!p) continue;
        const k = 2 + Math.floor(r() * 3);
        for (let j = 0; j < k; j++) {
          const x = p[0] + (r() - .5) * .1, z = p[1] + (r() - .5) * .1;
          if (terr(x, z) !== 'grass' || hexDist(x, z, s) > .9) continue;
          const w = .035 + r() * .045;
          b.shape('ico0', V(x, yAt(x, z) + .008, z), V(w, .018 + r() * .022, w * (.7 + r() * .4)), C(ROCK[Math.floor(r() * ROCK.length)]), { rot: E(r() * .4, r() * 6, r() * .4), jitter: .1, rand: r });
        }
        // florecitas amarillas y matorral entre las piedras
        for (let j = 0; j < 4; j++) { const x = p[0] + (r() - .5) * .14, z = p[1] + (r() - .5) * .14; if (terr(x, z) === 'grass' && hexDist(x, z, s) < .92) b.shape('ico0', V(x, yAt(x, z) + .012, z), V(.012, .01, .012), C(r() < .7 ? '#f2c94c' : '#f4ead8')); }
        if (r() < .5) { const x = p[0] + .05, z = p[1] - .04; if (terr(x, z) === 'grass') b.shape('oct1', V(x, yAt(x, z) + .025, z), V(.04, .035, .04), C('#8a9a6a'), { sway: .3, jitter: .15, rand: r }); }
      }
      break;
    }
    case 'tecorral': {
      // la barda cruza cerca del centro, en una dirección al azar
      const a = r() * Math.PI, dx = Math.cos(a), dz = Math.sin(a), off = (r() - .5) * .3, ox = -dz * off, oz = dx * off;
      for (let t = -.85; t <= .85; t += .052) {
        const x = ox + dx * t, z = oz + dz * t;
        if (terr(x, z) !== 'grass' || hexDist(x, z, s) > .88 || avoid.some(([px, pz, pr]) => Math.hypot(px - x, pz - z) < pr)) continue;
        const y = yAt(x, z), g = r() < .5 ? '#a39a8e' : '#8f857a';
        b.shape('ico0', V(x, y + .016, z), V(.03, .024, .026), C(g), { rot: E(r(), r(), r()), jitter: .12, rand: r });
        if (r() < .3) b.shape('ico0', V(x + (r() - .5) * .01, y + .036, z), V(.02, .015, .018), C(g), { rot: E(r(), r(), r()), jitter: .12, rand: r });
        avoid.push([x, z, .04]);
      }
      // magueyes de un lado de la barda
      const sd = r() < .5 ? 1 : -1;
      for (let i = 0, n = 0; i < 30 && n < 4; i++) {
        const t = (r() - .5) * 1.2, d = .1 + r() * .22, x = ox + dx * t - dz * d * sd, z = oz + dz * t + dx * d * sd;
        if (terr(x, z) !== 'grass' || hexDist(x, z, s) > .82 || avoid.some(([px, pz, pr]) => Math.hypot(px - x, pz - z) < pr + .03)) continue;
        agave(b, x, yAt(x, z), z, .75 + r() * .3, r); avoid.push([x, z, .07]); n++;
      }
      break;
    }
    case 'pirul': {
      const y = yAt(0, 0), lean = (r() - .5) * .3, ra = r() * 6.28;
      b.shape('trunk', V(0, y, 0), V(.028, .17, .028), C('#6a5040'), { rot: E(lean, ra, lean * .5) });
      const top = y + .17;
      const LEAF = ['#8fae5a', '#7ea04e', '#9cb866'];
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + r(), d = .06 + r() * .04; b.shape('oct1', V(Math.cos(a) * d, top + (r() - .3) * .03, Math.sin(a) * d), V(.085, .05, .085), C(LEAF[i % 3]), { sway: .4, jitter: .1, rand: r }); }
      b.shape('oct1', V(0, top + .04, 0), V(.09, .055, .09), C(LEAF[0]), { sway: .4 });
      // ramas que cuelgan y frutitos rosas
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + r() * .3, d = .13 + r() * .03; b.shape('cone4', V(Math.cos(a) * d, top - .01, Math.sin(a) * d), V(.014, .08 + r() * .03, .014), C(LEAF[i % 3]), { rot: E(Math.PI + Math.cos(a) * .15, 0, -Math.sin(a) * .15), sway: .9 }); }
      for (let i = 0; i < 6; i++) { const a = r() * 6.28, d = .1 + r() * .05; b.shape('ico0', V(Math.cos(a) * d, top - .02 - r() * .03, Math.sin(a) * d), V(.008, .008, .008), C('#e07a8a')); }
      avoid.push([0, 0, .2]);
      const ca = r() * 6.28; cow(b, Math.cos(ca) * .1, y, Math.sin(ca) * .1, ca + Math.PI / 2, r);
      break;
    }
    case 'claro': {
      const y = yAt(0, 0);
      avoid.push([0, 0, .3]);
      b.shape('cyl12', V(0, y - .004, 0), V(.24, .006, .24), C('#a8b870'));
      // tocón con su corte claro
      b.shape('cyl12', V(-.06, y, .04), V(.035, .035, .035), C('#7a5a3e'));
      b.shape('cyl12', V(-.06, y + .035, .04), V(.03, .003, .03), C('#d8b98a'));
      // leña apilada: tres abajo y dos arriba
      const a = r() * 6.28, c = Math.cos(a), sn = Math.sin(a), lx = .07, lz = -.04;
      [[-1, 0], [0, 0], [1, 0], [-.5, 1], [.5, 1]].forEach(([k, row]) => {
        const x = lx + c * k * .026, z = lz - sn * k * .026;
        b.shape('cyl6', V(x - sn * .06, y + .013 + row * .024, z - c * .06), V(.013, .12, .013), C(k % 2 ? '#8a6a48' : '#9a7650'), { rot: E(Math.PI / 2, a, 0) });
      });
      for (let i = 0; i < 4; i++) { const ma = r() * 6.28, d = .12 + r() * .08; mushroom(b, Math.cos(ma) * d, y, Math.sin(ma) * d, .9, r); }
      break;
    }
    case 'hongos': {
      for (let i = 0; i < 6; i++) { const p = find(.03); if (p) { mushroom(b, p[0], yAt(p[0], p[1]), p[1], .9 + r() * .4, r); if (r() < .4) mushroom(b, p[0] + .025, yAt(p[0], p[1]), p[1] + .01, .6, r); } }
      break;
    }
    case 'espantapajaros': {
      const y = yAt(0, 0), a = r() * 6.28, c = Math.cos(a), sn = Math.sin(a);
      avoid.push([0, 0, .1]);
      b.shape('box', V(0, y, 0), V(.008, .15, .008), C('#7a5a3e'));
      b.shape('box', V(0, y + .11, 0), V(.12, .007, .007), C('#7a5a3e'), { rot: E(0, a, 0) });
      b.shape('box', V(0, y + .075, 0), V(.05, .05, .022), C('#c8553d'), { rot: E(0, a, 0) }); // camisa
      b.shape('box', V(0, y + .055, 0), V(.044, .022, .02), C('#3f5a8a'), { rot: E(0, a, 0) }); // pantalón
      b.shape('ico0', V(0, y + .145, 0), V(.017, .019, .017), C('#e6d29a'));
      b.shape('cyl12', V(0, y + .158, 0), V(.04, .004, .04), C('#d9b86a'));
      b.shape('cone8', V(0, y + .16, 0), V(.02, .025, .02), C('#d9b86a'));
      for (const sd of [-1, 1]) b.shape('cone4', V(c * .06 * sd, y + .1, -sn * .06 * sd), V(.008, .02, .008), C('#e8c860'), { rot: E(Math.PI, 0, 0), sway: .8 }); // paja de las mangas
      crow(b, c * .05, y + .117, -sn * .05, a + 1.2);
      for (let i = 0, n = 0; i < 20 && n < 1; i++) { const ca = r() * 6.28, d = .14 + r() * .1, x = Math.cos(ca) * d, z = Math.sin(ca) * d; if (terr(x, z) === 'field') { crow(b, x, yAt(x, z), z, ca); n++; } }
      break;
    }
    case 'cuezcomate': {
      const y = yAt(0, 0);
      avoid.push([0, 0, .2]);
      b.shape('cyl12', V(0, y, 0), V(.1, .035, .1), C('#a89a88')); // base de piedra
      b.shape('tower8', V(0, y + .035, 0), V(.075, .09, .075), C('#b8865a'), { rot: E(Math.PI, 0, 0) }); // la olla, ancha arriba
      b.shape('cyl12', V(0, y + .035, 0), V(.06, .09, .06), C('#a8764c'));
      b.shape('cone8', V(0, y + .12, 0), V(.115, .1, .115), C('#d9b86a')); // techo de paja
      b.shape('cone8', V(0, y + .2, 0), V(.03, .04, .03), C('#c9a24e'));
      // mazorcas en el piso y una escalera recargada
      for (let i = 0; i < 5; i++) { const ma = r() * 6.28, d = .13 + r() * .04; b.shape('cyl6', V(Math.cos(ma) * d, y + .008, Math.sin(ma) * d), V(.009, .035, .009), C(r() < .3 ? '#c8553d' : '#e8c860'), { rot: E(Math.PI / 2, r() * 6, 0) }); }
      const la = r() * 6.28, lc = Math.cos(la), ls = Math.sin(la);
      for (const sd of [-1, 1]) b.shape('box', V(lc * .12 - ls * sd * .015, y, ls * .12 + lc * sd * .015), V(.005, .16, .005), C('#8a6a48'), { rot: E(0, -la, .35) });
      break;
    }
    case 'garzas': {
      for (let i = 0, n = 0, want = 2 + Math.floor(r() * 2); i < 50 && n < want; i++) {
        const p = spot(); if (!p || terr(p[0], p[1]) !== 'water' || hexDist(p[0], p[1], s) > .82 || avoid.some(([px, pz, pr]) => Math.hypot(px - p[0], pz - p[1]) < pr + .06)) continue;
        heron(b, p[0], WY, p[1], r() * 6.28); avoid.push([p[0], p[1], .05]); n++;
        if (r() < .7) { const x = p[0] + .07, z = p[1] + .04; if (terr(x, z) === 'water') tuleMata(b, x, WY, z, r); }
      }
      break;
    }
    case 'patos': {
      for (let i = 0; i < 40; i++) {
        const p = spot(); if (!p) continue;
        const a = r() * 6.28, dx = Math.cos(a), dz = Math.sin(a);
        const line = [0, 1, 2, 3].map(k => [p[0] - dx * k * .055, p[1] - dz * k * .055]);
        if (!line.every(([x, z]) => terr(x, z) === 'water' && hexDist(x, z, s) < .85)) continue;
        line.forEach(([x, z], k) => duck(b, x, WY, z, a, k ? .55 : 1));
        avoid.push([p[0], p[1], .2]);
        break;
      }
      break;
    }
    case 'tendedero': {
      for (let i = 0; i < 40; i++) {
        const p = spot(); if (!p || Math.hypot(p[0], p[1]) < .32) continue;
        const a = r() * 6.28, dx = Math.cos(a) * .09, dz = Math.sin(a) * .09;
        const ends = [[p[0] - dx, p[1] - dz], [p[0] + dx, p[1] + dz]];
        if (!ends.every(([x, z]) => terr(x, z) === 'town' && hexDist(x, z, s) < .86)) continue;
        const y = yAt(p[0], p[1]);
        for (const [x, z] of ends) b.shape('box', V(x, y, z), V(.006, .09, .006), C('#8a6a48'));
        b.shape('box', V(p[0], y + .088, p[1]), V(.002, .002, .18), C('#f4ead8'), { rot: E(0, Math.atan2(dx, dz), 0) });
        const CL = ['#e8735a', '#7fc0d8', '#f2c94c', '#f4ead8', '#9ed09a', '#c9a8e0'];
        for (let k = 0; k < 5; k++) { const t = (k + .5) / 5 * 2 - 1, h = .025 + r() * .015; b.shape('box', V(p[0] + dx * t * .9, y + .087 - h, p[1] + dz * t * .9), V(.022, h, .003), C(CL[Math.floor(r() * CL.length)]), { rot: E(0, Math.atan2(dx, dz) + Math.PI / 2, 0), sway: .5 }); }
        avoid.push([p[0], p[1], .12]);
        break;
      }
      break;
    }
    case 'chultun': {
      const y = yAt(0, 0); avoid.push([0, 0, .16]);
      b.shape('cyl12', V(0, y - .003, 0), V(.13, .01, .13), C('#d8ccb0'));
      b.shape('cyl12', V(0, y, 0), V(.075, .03, .075), C('#c9bc9c'));
      b.shape('cyl12', V(0, y + .03, 0), V(.06, .012, .06), C('#a39a8e')); // la tapa
      b.shape('cyl6', V(.11, y, .03), V(.025, .04, .025), C('#b5603a')); b.shape('cyl6', V(.11, y + .04, .03), V(.014, .01, .014), C('#9a4f30')); // cántaro
      break;
    }
    case 'albarrada': {
      const a = r() * Math.PI, dx = Math.cos(a), dz = Math.sin(a), off = (r() - .5) * .3, ox = -dz * off, oz = dx * off;
      for (let t = -.85; t <= .85; t += .05) {
        const x = ox + dx * t, z = oz + dz * t;
        if (terr(x, z) !== 'jungle' || hexDist(x, z, s) > .88 || avoid.some(([px, pz, pr]) => Math.hypot(px - x, pz - z) < pr)) continue;
        const y = yAt(x, z), g = r() < .5 ? '#ece4d2' : '#ddd3bd';
        b.shape('ico0', V(x, y + .016, z), V(.03, .025, .026), C(g), { rot: E(r(), r(), r()), jitter: .12, rand: r });
        if (r() < .4) b.shape('ico0', V(x, y + .038, z), V(.02, .016, .018), C(g), { rot: E(r(), r(), r()), jitter: .12, rand: r });
        avoid.push([x, z, .04]);
      }
      break;
    }
    case 'ruina': {
      const y = yAt(0, 0); avoid.push([0, 0, .2]);
      b.shape('frustum4', V(0, y, 0), V(.13, .06, .13), C('#b8ae94'), { rot: E(0, r() * 1.5, 0) });
      b.shape('frustum4', V(0, y + .06, 0), V(.08, .04, .08), C('#a8a084'), { rot: E(0, r() * 1.5, 0) });
      for (let i = 0; i < 6; i++) { const a = r() * 6.28, d = .1 + r() * .05; b.shape('oct1', V(Math.cos(a) * d, y + .05 + r() * .04, Math.sin(a) * d), V(.04, .03, .04), C(['#4f8a3e', '#3f7a3a'][i % 2]), { sway: .3 }); }
      b.shape('box', V(.16, y, -.06), V(.03, .09, .015), C('#c9bc9c'), { rot: E(0, r(), .1) }); // estela
      break;
    }
    case 'lancha': {
      const p = find(.12, { max: .75 }); if (!p) break;
      const a = r() * 6.28, y = yAt(p[0], p[1]) + .01, col = ['#e8433a', '#2f8fb5', '#f2c230', '#4caf50'][Math.floor(r() * 4)];
      boat(b, p[0], y, p[1], a, col);
      b.shape('box', V(p[0] + Math.cos(a) * .07, y - .008, p[1] - Math.sin(a) * .07), V(.06, .004, .05), C('#7a8a8a'), { rot: E(0, a, 0) }); // la red
      break;
    }
    case 'conchas': {
      for (let i = 0; i < 10; i++) {
        const p = find(.02); if (!p) continue;
        const y = yAt(p[0], p[1]), k = r();
        if (k < .3) for (let j = 0; j < 5; j++) b.shape('box', V(p[0] + Math.cos(j * 1.256) * .01, y + .003, p[1] + Math.sin(j * 1.256) * .01), V(.006, .003, .02), C('#e8734a'), { rot: E(0, -j * 1.256, 0) }); // estrella
        else b.shape('ico0', V(p[0], y + .005, p[1]), V(.014, .008, .011), C(['#f6c9c0', '#fff4e6', '#e9b98f', '#f2dccb'][Math.floor(r() * 4)]), { rot: E(0, r() * 3, 0) });
      }
      break;
    }
    case 'tronco': {
      const p = find(.14, { max: .75 }); if (!p) break;
      const y = yAt(p[0], p[1]), a = r() * 3;
      b.shape('cyl6', V(p[0], y + .015, p[1]), V(.018, .2, .018), C('#d8cfc0'), { rot: E(Math.PI / 2, a, 0) });
      b.shape('cyl6', V(p[0] + .03, y + .02, p[1] + .02), V(.01, .07, .01), C('#cfc6b4'), { rot: E(Math.PI / 2, a + 1, 0) });
      for (let i = 0; i < 2; i++) b.shape('ico0', V(p[0] + (r() - .5) * .14, y + .015, p[1] + (r() - .5) * .14), V(.018, .018, .018), C('#6a8a3a'));
      break;
    }
    case 'biznagas': {
      for (let i = 0; i < 6; i++) { const p = find(.04); if (!p) continue; barrel(b, p[0], yAt(p[0], p[1]), p[1], .8 + r() * .5, r); if (r() < .5) b.shape('ico0', V(p[0] + .04, yAt(p[0], p[1]) + .012, p[1]), V(.022, .015, .02), C('#b89a7a'), { rot: E(r(), r(), r()) }); }
      break;
    }
    case 'calavera': {
      const p = find(.08); if (!p) break;
      const [x, z] = p, y = yAt(x, z), a = r() * 6.28, c = Math.cos(a), sn = Math.sin(a);
      b.shape('box', V(x, y + .012, z), V(.022, .02, .04), C('#f4efe2'), { rot: E(0, a, 0) });
      for (const sd of [-1, 1]) b.shape('cone4', V(x + c * sd * .025, y + .03, z - sn * sd * .025), V(.008, .045, .008), C('#ece4d2'), { rot: E(0, a, sd * 1.1) });
      for (let i = 0; i < 3; i++) b.shape('ico0', V(x + (r() - .5) * .14, y + .015, z + (r() - .5) * .14), V(.025, .02, .022), C('#b89a7a'), { rot: E(r(), r(), r()) });
      b.shape('oct1', V(x - .07, y + .02, z + .05), V(.04, .03, .04), C('#b5a56a'), { sway: .3 });
      break;
    }
    case 'rocas': {
      const y = yAt(0, 0); avoid.push([0, 0, .16]);
      let h = y;
      for (const [w, dx] of [[.07, 0], [.055, .01], [.04, -.008]]) { b.shape('ico1', V(dx, h + w * .8, 0), V(w, w * .8, w * .9), C(r() < .5 ? '#c9a27a' : '#b8906a'), { rot: E(r(), r(), r()) }); h += w * 1.5; }
      b.shape('ico1', V(.1, y + .03, .05), V(.045, .035, .04), C('#c9a27a'), { rot: E(r(), r(), r()) });
      break;
    }
    case 'jacaranda': {
      const p = find(.12, { min: .32 }); if (!p) break;
      const [x, z] = p, y = yAt(x, z);
      b.shape('trunk', V(x, y, z), V(.016, .12, .016), C('#5a4636'));
      const LIL = ['#9a7fd0', '#a98ad8', '#8a70c4'];
      for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28 + r(), d = i ? .045 : 0; b.shape('oct1', V(x + Math.cos(a) * d, y + .14 + (i ? 0 : .025), z + Math.sin(a) * d), V(.07, .045, .07), C(LIL[i % 3]), { sway: .5, jitter: .1, rand: r }); }
      for (let i = 0; i < 10; i++) { const a = r() * 6.28, d = .03 + r() * .1, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (terr(px, pz) === 'town') b.shape('cyl6', V(px, yAt(px, pz) + .001, pz), V(.012, .002, .012), C(LIL[i % 3])); }
      break;
    }
  }
}

function mushroom(b, x, y, z, sc, r) {
  b.shape('cyl6', V(x, y, z), V(.005 * sc, .018 * sc, .005 * sc), C('#f4ead8'));
  b.shape('oct1', V(x, y + .019 * sc, z), V(.016 * sc, .009 * sc, .016 * sc), C(r() < .65 ? '#d8402e' : '#9a6a42'));
}
function crow(b, x, y, z, rot) {
  b.shape('oct1', V(x, y + .012, z), V(.01, .009, .017), C('#2a2a2e'), { rot: E(0, rot, 0) });
  b.shape('ico0', V(x + Math.sin(rot) * .016, y + .02, z + Math.cos(rot) * .016), V(.007, .007, .007), C('#2a2a2e'));
}
function heron(b, x, y, z, rot) {
  const s = Math.sin(rot), c = Math.cos(rot);
  for (const sd of [-1, 1]) b.shape('box', V(x + c * sd * .006, y - .01, z - s * sd * .006), V(.003, .055, .003), C('#3a3a3a'));
  b.shape('oct1', V(x, y + .055, z), V(.016, .016, .032), C('#fbf7ee'), { rot: E(-.3, rot, 0) });
  b.shape('cone4', V(x + s * .022, y + .06, z + c * .022), V(.006, .05, .006), C('#fbf7ee'), { rot: E(.35, rot, 0) });
  const hx = x + s * .04, hz = z + c * .04;
  b.shape('ico0', V(hx, y + .108, hz), V(.009, .008, .011), C('#fbf7ee'));
  b.shape('cone4', V(hx + s * .008, y + .106, hz + c * .008), V(.003, .022, .003), C('#e8b040'), { rot: E(Math.PI / 2, rot, 0) });
}
function duck(b, x, y, z, rot, sc) {
  const s = Math.sin(rot), c = Math.cos(rot), body = sc < 1 ? '#e8d27a' : '#a07a52';
  b.shape('oct1', V(x, y + .006 * sc, z), V(.016 * sc, .011 * sc, .024 * sc), C(body), { rot: E(0, rot, 0) });
  const hx = x + s * .02 * sc, hz = z + c * .02 * sc;
  b.shape('ico0', V(hx, y + .022 * sc, hz), V(.009 * sc, .009 * sc, .009 * sc), C(sc < 1 ? body : '#2f6a3a'));
  b.shape('box', V(hx + s * .01 * sc, y + .018 * sc, hz + c * .01 * sc), V(.006 * sc, .003 * sc, .008 * sc), C('#e8902a'), { rot: E(0, rot, 0) });
}
function tuleMata(b, x, y, z, r) {
  for (let i = 0; i < 4; i++) b.shape('cone4', V(x + (r() - .5) * .03, y, z + (r() - .5) * .03), V(.005, .06 + r() * .04, .005), C(i % 2 ? '#6f8f3e' : '#86a04a'), { rot: E((r() - .5) * .4, 0, (r() - .5) * .4), sway: .9 });
}
