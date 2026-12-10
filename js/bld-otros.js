// Árboles de parque y de plaza que usan varios estados (estado-kit, grandes). El mercado y el kiosko de una loseta
// que vivían aquí se quitaron (3 dic): son rincones de 3 hechos a mano en cdmx.js (mercado3, kiosko3).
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
