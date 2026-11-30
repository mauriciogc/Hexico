// Edificios «otros»: medianos que no son de un solo estado (mercado, kiosko…), van en varios.
// Reciben «ctx» como los de cdmx.js: tile(edges, seed, terreno, opciones), mesh(builder), T.
import * as THREE from '../vendor/three.module.min.js';
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
const inHex = (x, z, m = .82) => Math.max(Math.abs(x * .866 + z * .5), Math.abs(z), Math.abs(-x * .866 + z * .5)) < m * .866;

// árboles de parque y de plaza (jacaranda y fresno) parados en el piso T
export function parkTrees(T) {
  // marcados como árbol de hoja (estaciones.js): cambian con la estación en rincones y joyas
  function jacaranda(b, x, z, sc, r) { const o = b.role; b.role = 2.05; jacaranda0(b, x, z, sc, r); b.role = o; }
  function parkTree(b, x, z, sc, r) { const o = b.role; b.role = 2 + ((Math.sin(x * 91.7 + z * 47.3) * 43758.5453) % 1 + 1) % 1 * .98; parkTree0(b, x, z, sc, r); b.role = o; }
  function jacaranda0(b, x, z, sc, r) {
    b.shape('trunk', V(x, T, z), V(.014 * sc, .09 * sc, .014 * sc), C('#6e5640'));
    for (let i = 0; i < 3; i++) b.shape('oct1', V(x + (r() - .5) * .06 * sc, T + (.13 + r() * .04) * sc, z + (r() - .5) * .06 * sc), V(.06 * sc, .05 * sc, .06 * sc), C(['#9b7fd4', '#b39ae0', '#8a6cc8'][i]), { sway: .7 });
  }
  function parkTree0(b, x, z, sc, r) {
    b.shape('trunk', V(x, T, z), V(.014 * sc, .08 * sc, .014 * sc), C('#6e5640'));
    b.shape('oct1', V(x, T + .13 * sc, z), V(.07 * sc, .065 * sc, .07 * sc), C(['#5f9e6a', '#6aa86a', '#4f8f62'][Math.floor(r() * 3)]), { sway: .6 });
  }
  return { jacaranda, parkTree };
}

export function otrosModels(ctx) {
  const { tile, mesh, T } = ctx;
  const { jacaranda, parkTree } = parkTrees(T);
  // mercado al aire libre: el piso de la loseta es el empedrado; puestos en hileras con su pasillo,
  // huacales en el suelo y papel picado de lado a lado (nada encima de una base redonda)
  function mercadoTile(seed) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#d9cbb0', side: '#bcb096' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const cols = ['#e84a8a', '#2fa3d9', '#4caf50', '#f2c230', '#f07a3a', '#9b59b6'];
    const FRUIT = ['#e74c3c', '#f39c12', '#2ecc71', '#f1c40f', '#8e44ad', '#e67e22'];
    // pasillo central de cantera más clara
    b.shape('box', V(0, T - .004, 0), V(1.7, .012, .16), C('#ece2cc'));
    let n = 0;
    for (const row of [-.24, .24]) for (let x = -.66; x <= .66; x += .19) {
      const px = x, pz = row; if (!inHex(px, pz, .74)) continue;
      const f = row > 0 ? -1 : 1, lona = cols[n++ % cols.length];
      b.shape('box', V(px, T, pz), V(.15, .055, .1), C('#a0703f'));
      for (let k = 0; k < 2; k++) b.shape('ico0', V(px - .03 + k * .06, T + .065, pz + f * .015), V(.026, .022, .026), C(FRUIT[Math.floor(r() * FRUIT.length)]));
      for (const dx of [-.07, .07]) b.shape('box', V(px + dx, T, pz - f * .045), V(.008, .17, .008), C('#f3eee2'));
      b.shape('box', V(px, T + .155, pz), V(.17, .01, .14), C(lona), { rot: E(f * .18, 0, 0) });
      if (r() < .45) b.shape('box', V(px + (r() - .5) * .08, T, pz + f * .085), V(.045, .03, .035), C('#c9a27a'));
    }
    // atrás de los puestos: sombra de fresnos, huacales apilados y una carretilla
    for (const sz of [-1, 1]) for (let x = -.45; x <= .46; x += .3) {
      const z = sz * (.5 + r() * .06) , xx = x + (r() - .5) * .08; if (!inHex(xx, z, .82)) continue;
      parkTree(b, xx, z, 1.05 + r() * .2, r);
      for (let k = 0; k < 3; k++) b.shape('box', V(xx + .1, T + (k === 2 ? .03 : 0), z + (k === 1 ? .035 : 0) - .03 * (k === 2)), V(.045, .03, .035), C(k === 2 ? '#d9b88a' : '#c9a27a'));
    }
    b.shape('box', V(.1, T + .02, .42), V(.07, .03, .1), C('#3a8f6a'));
    for (let k = 0; k < 3; k++) b.shape('ico0', V(.08 + k * .02, T + .055, .42), V(.018, .016, .018), C(FRUIT[k]));
    // marchantes y compradores en el pasillo
    for (let i = 0; i < 7; i++) {
      const x = -.6 + i * .2 + (r() - .5) * .06, z = (r() - .5) * .14;
      b.shape('cyl6', V(x, T, z), V(.014, .045, .014), C(['#3b6e8f', '#c8352e', '#fbf6ec', '#f6d36b', '#7fb8e0', '#e98a5b', '#5aa36a'][i]));
      b.shape('oct1', V(x, T + .056, z), V(.012, .012, .012), C('#c68a5a'));
    }
    g.add(mesh(b));
    // papel picado: cuerdas de un lado al otro del pasillo que se mecen
    const pb = new Builder();
    [-.5, -.17, .17, .5].forEach((x0, j) => {
      for (const s of [-1, 1]) pb.shape('box', V(x0, T, s * .33), V(.01, .28, .01), C('#8a6a4a'));
      for (let k = 0; k <= 7; k++) {
        const t = k / 7, z = -.32 + t * .64, y = T + .27 - Math.sin(t * Math.PI) * .04;
        pb.shape('box', V(x0, y - .035, z), V(.003, .035, .03), C(cols[(k + j * 2) % 6]), { sway: 1.2 });
      }
    });
    g.add(mesh(pb));
    return g;
  }
  // jardín de pueblo: el kiosko sobre su escalinata, con andadores, arriates, bancas y faroles
  // que forman parte del piso de la loseta
  function kioskoTile(seed) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#ddd3bf', side: '#bcb096' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // seis arriates (uno por esquina) separados por los andadores que van a cada orilla
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2, x = Math.cos(a) * .64, z = Math.sin(a) * .64, rot = E(0, -a, 0);
      b.shape('box', V(x, T - .004, z), V(.44, .028, .4), C('#cfc4ae'), { rot });
      b.shape('box', V(x, T - .002, z), V(.4, .03, .36), C('#7fae5a'), { rot });
      for (let k = 0; k < 4; k++) b.shape('box', V(x + (r() - .5) * .26, T + .028, z + (r() - .5) * .26), V(.022, .014, .022), C(['#e84a8a', '#f2c230', '#fbf6ec'][k % 3]));
      const tx = x + Math.cos(a) * .06, tz = z + Math.sin(a) * .06;
      if (i % 2) jacaranda(b, tx, tz, 1.1, r); else parkTree(b, tx, tz, 1.1, r);
      { const o = b.role; b.role = 2.3; b.shape('oct1', V(x - Math.sin(a) * .12, T + .04, z + Math.cos(a) * .12), V(.05, .04, .05), C('#5f9e6a'), { sway: .3 }); b.role = o; } // arbusto: árbol de hoja
      // banca y farol a la orilla del arriate que da al kiosko
      const bx = Math.cos(a) * .36, bz = Math.sin(a) * .36;
      b.shape('box', V(bx, T + .02, bz), V(.02, .012, .1), C('#3a8f6a'), { rot });
      b.shape('box', V(bx + Math.cos(a) * .012, T + .03, bz + Math.sin(a) * .012), V(.006, .03, .1), C('#3a8f6a'), { rot });
      const la = a + .52, lx = Math.cos(la) * .4, lz = Math.sin(la) * .4;
      b.shape('cyl6', V(lx, T, lz), V(.006, .16, .006), C('#3a3a46'));
      b.shape('oct1', V(lx, T + .165, lz), V(.016, .016, .016), C('#fff1b8'));
    }
    // el kiosko: escalinata, barandal, columnas de hierro, techo verde y linternilla
    b.shape('cyl12', V(0, T - .004, 0), V(.27, .03, .27), C('#cfc4ae'));
    b.shape('cyl12', V(0, T, 0), V(.24, .06, .24), C('#fbf4e6'));
    for (const a of [0, Math.PI]) b.shape('box', V(Math.cos(a) * .27, T, Math.sin(a) * .27), V(.06, .03, .1), C('#ece2cc'), { rot: E(0, -a, 0) });
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2, x = Math.cos(a) * .2, z = Math.sin(a) * .2;
      b.shape('cyl6', V(x, T + .06, z), V(.01, .2, .01), C('#ffffff'));
      b.shape('box', V(Math.cos(a + .39) * .2, T + .08, Math.sin(a + .39) * .2), V(.15, .025, .006), C('#3a8f6a'), { rot: E(0, -a - .39 + Math.PI / 2, 0) });
    }
    b.shape('cyl12', V(0, T + .26, 0), V(.24, .02, .24), C('#ffffff'));
    b.shape('cone8', V(0, T + .28, 0), V(.27, .13, .27), C('#3a8f6a'));
    b.shape('cyl12', V(0, T + .39, 0), V(.04, .05, .04), C('#ffffff'));
    b.shape('cone8', V(0, T + .44, 0), V(.05, .05, .05), C('#3a8f6a'));
    // gente paseando por los andadores
    for (let i = 0; i < 6; i++) {
      const a = (i + .5) / 6 * Math.PI * 2 + .52, d = .32 + r() * .4, x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (!inHex(x, z, .8)) continue;
      b.shape('cyl6', V(x, T, z), V(.014, .045, .014), C(['#3b6e8f', '#c8352e', '#fbf6ec', '#f6d36b', '#7fb8e0', '#e98a5b'][i]));
      b.shape('oct1', V(x, T + .056, z), V(.012, .012, .012), C('#c68a5a'));
    }
    g.add(mesh(b));
    return g;
  }
  return { mercadoTile, kioskoTile };
}
