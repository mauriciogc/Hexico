// Herramientas para dibujar edificios (las usan js/buildings.js y js/bld-*.js).
import * as THREE from '../vendor/three.module.min.js';

export const C = h => (h instanceof THREE.Color ? h.clone() : new THREE.Color(h));
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const E = (x, y, z) => new THREE.Euler(x, y, z);
export const WALL = '#f3e6cc', TEJA = '#c8553d', WOOD = '#9a7a56', DARKW = '#6e5040', DOOR = '#6b4226', WIN = '#3b6e8f',
  WATER = '#5fb3c8', STONE = '#b8ab98', WHITE = '#fbf6ec', GREEN = '#5c8f4a', METAL = '#b7bcc0';
export const UP = new THREE.Vector3(0, 1, 0);

// barra de a hasta c (postes, vigas, rieles): grosor t de lado y t2 de fondo
export function bar(b, a, c, t, col, t2 = t) {
  const d = new THREE.Vector3().subVectors(c, a), L = d.length();
  b.shape('box', a, V(t, L, t2), C(col), { rot: new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())) });
}
// barda en círculo hecha de tramos (de a0 a a1 en radianes; x = cos, z = sin)
export function wallRing(b, cx, y, cz, r, n, h, t, col, a0 = 0, a1 = Math.PI * 2) {
  const st = (a1 - a0) / n, seg = 2 * r * Math.sin(st / 2) * 1.08;
  for (let i = 0; i < n; i++) { const a = a0 + (i + .5) * st; b.shape('box', V(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r), V(t, h, seg), C(col), { rot: E(0, -a, 0) }); }
}
// casa: caja, techo de dos aguas (o azotea), puerta y ventanas al frente
export function casa(b, x, y, z, w, d, h, wall = WALL, { roof = TEJA, rh = h * .55, rot = 0, wins = 2, flat = false, door = true } = {}) {
  const c = Math.cos(rot), s = Math.sin(rot), P = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c], R = E(0, rot, 0);
  b.shape('box', V(x, y, z), V(w, h, d), C(wall), { rot: R });
  if (flat) b.shape('box', V(x, y + h, z), V(w * 1.05, .014, d * 1.05), C(wall).multiplyScalar(.86), { rot: R });
  else b.gable(x, y + h, z, w * 1.12, d * 1.14, rh, C(roof), rot);
  if (door) { const [px, pz] = P(0, d / 2 + .002); b.shape('box', V(px, y, pz), V(Math.min(.034, w * .24), Math.min(.062, h * .62), .006), C(DOOR), { rot: R }); }
  for (let i = 0; i < wins; i++) {
    const dx = (i - (wins - 1) / 2) * (w / (wins + (door ? 1 : .4)));
    if (door && Math.abs(dx) < .03) continue;
    const [px, pz] = P(dx, d / 2 + .002);
    b.shape('box', V(px, y + h * .42, pz), V(Math.min(.03, w * .14), Math.min(.034, h * .26), .006), C(WIN), { rot: R });
  }
}
// árboles de los oficios: marcados para las estaciones (2 = de hoja, 3 = conífera)
export function tree(b, x, y, z, sc, r, col = GREEN) { const o = b.role; b.role = 2 + ((Math.sin(x * 91.7 + z * 47.3) * 43758.5453) % 1 + 1) % 1 * .98; tree0(b, x, y, z, sc, r, col); b.role = o; }
function tree0(b, x, y, z, sc, r, col) {
  b.shape('trunk', V(x, y, z), V(.014 * sc, .07 * sc, .014 * sc), C('#6e5640'));
  b.shape('oct1', V(x, y + .1 * sc, z), V(.06 * sc, .055 * sc, .06 * sc), C(col).multiplyScalar(.9 + r() * .2), { sway: .5 });
}
export function cypress(b, x, y, z, sc) { const o = b.role; b.role = 3; cypress0(b, x, y, z, sc); b.role = o; }
function cypress0(b, x, y, z, sc) { b.shape('cone6', V(x, y, z), V(.035 * sc, .26 * sc, .035 * sc), C('#3d6b4a'), { sway: .4 }); }
export function flowers(b, y, r, n, cols, rad = .34, keep = () => true) {
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, d = .12 + r() * (rad - .12), x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (!keep(x, z)) continue;
    b.shape('oct1', V(x, y + .008, z), V(.014, .012, .014), C(cols[i % cols.length]));
  }
}
// ser humano mínimo: cuerpo, cabeza y sombrero opcional
export function person(b, x, y, z, col, hat = false) {
  b.shape('cyl6', V(x, y, z), V(.012, .04, .012), C(col));
  b.shape('oct1', V(x, y + .05, z), V(.011, .011, .011), C('#c9926a'));
  if (hat) { b.shape('cyl6', V(x, y + .056, z), V(.024, .004, .024), C('#e2c87a')); b.shape('cone6', V(x, y + .058, z), V(.011, .016, .011), C('#e2c87a')); }
}

// charco o estanque propio del edificio (para que se vea agua aunque la loseta no tenga)
export function pond(b, x, y, z, rx, rz, col = WATER) { b.shape('cyl12', V(x, y - .016, z), V(rx, .022, rz), C(col)); }
// casa de campaña
export function tent(b, x, y, z, w, h, col, rot = 0) { b.gable(x, y, z, w, w * 1.3, h, C(col), rot); }
// fogata con piedras (devuelve dónde sale el humo)
export function campfire(b, x, y, z) {
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; b.shape('ico0', V(x + Math.cos(a) * .028, y, z + Math.sin(a) * .028), V(.011, .008, .011), C('#8a8a86')); }
  b.shape('cone6', V(x, y, z), V(.016, .03, .016), C('#f28a2e'));
  return V(x, y + .05, z);
}
// barco o lancha grande: casco, cubierta y caseta
export function ship(b, x, y, z, len, col, rot = 0, cabin = true) {
  const R = E(0, rot, 0), c = Math.cos(rot), s = Math.sin(rot);
  b.shape('box', V(x, y - .015, z), V(len * .32, .035, len), C(col), { rot: R });
  b.shape('cone4', V(x + s * len * .5, y - .015, z + c * len * .5), V(len * .23, len * .3, len * .1), C(col), { rot: E(Math.PI / 2, rot, 0) });
  b.shape('box', V(x, y + .02, z), V(len * .28, .004, len * .95), C('#d9c3a0'), { rot: R });
  if (cabin) b.shape('box', V(x - s * len * .15, y + .024, z - c * len * .15), V(len * .2, .04, len * .25), C(WHITE), { rot: R });
}
export const SQ = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
export const SIDES = [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]];
// torre de cuatro patas que se angosta (con travesaños)
export function lattice(b, y, r0, r1, H, col, rings = 3, cx = 0, cz = 0) {
  for (const [sx, sz] of SQ) bar(b, V(cx + sx * r0, y, cz + sz * r0), V(cx + sx * r1, y + H, cz + sz * r1), .01, col);
  for (let i = 1; i <= rings; i++) { const h = H * i / (rings + 1), k = r0 + (r1 - r0) * h / H; for (const [a, c2] of SIDES) bar(b, V(cx + a[0] * k, y + h, cz + a[1] * k), V(cx + c2[0] * k, y + h, cz + c2[1] * k), .006, col); }
}
