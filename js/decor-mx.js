// Piezas mexicanas hechas con código (milpa, casitas, capilla, rascacielos, oyameles, chinampas).
// Las usan las losetas del juego (models.js) y la vitrina de dev/. «y» es la altura del piso.
import * as THREE from '../vendor/three.module.min.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);

export const WALLS = ['#f4a6b8', '#7fb8e0', '#f6d36b', '#e98a5b', '#b9e0a5', '#fbf4e6', '#c9a7e0'];
export const CITY = ['#e8b4a0', '#a8c8e0', '#f2dba0', '#c9b6e4', '#bfe0c0', '#f4c6c6', '#f6f1e6'];

// mata de maíz con hojas, elote y espiga
export function corn(b, x, y, z, sc, r) {
  const g = C('#6f9a3a').multiplyScalar(.9 + r() * .2);
  b.shape('cyl6', V(x, y, z), V(.011 * sc, .24 * sc, .011 * sc), g, { sway: .5 });
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7 + r(), yy = y + (.05 + i * .045) * sc;
    b.shape('box', V(x + Math.cos(a) * .03 * sc, yy, z + Math.sin(a) * .03 * sc), V(.012 * sc, .1 * sc, .024 * sc), g.clone().multiplyScalar(1.1), { rot: E(Math.sin(a) * .9, -a, Math.cos(a) * .9), sway: .9 });
  }
  if (r() < .7) b.shape('cone6', V(x + .018 * sc, y + .12 * sc, z), V(.018 * sc, .06 * sc, .018 * sc), C('#f2cf5b'), { rot: E(0, 0, -.4), sway: .6 });
  b.shape('cone6', V(x, y + .24 * sc, z), V(.012 * sc, .05 * sc, .012 * sc), C('#d9b45a'), { sway: 1.2 });
}
// mata de maíz ligera para el juego: tallo, dos hojas y espiga (pocas piezas)
export function cornLite(b, x, y, z, sc, r) {
  const g = C('#8db450').multiplyScalar(.95 + r() * .12);
  b.shape('cyl6', V(x, y, z), V(.012 * sc, .2 * sc, .012 * sc), g, { sway: .5 });
  const a = r() * 6.28;
  for (const s of [1, -1]) b.shape('box', V(x + Math.cos(a) * s * .025 * sc, y + .08 * sc, z + Math.sin(a) * s * .025 * sc), V(.014 * sc, .09 * sc, .026 * sc), g.clone().multiplyScalar(1.08), { rot: E(Math.sin(a) * s * .8, -a, Math.cos(a) * s * .8), sway: .9 });
  b.shape('cone6', V(x, y + .2 * sc, z), V(.016 * sc, .05 * sc, .016 * sc), C('#e2c46a'), { sway: 1.2 });
}
export function pumpkin(b, x, y, z, sc = 1) {
  b.shape('ico1', V(x, y + .03 * sc, z), V(.05 * sc, .038 * sc, .05 * sc), C('#e8833a'));
  b.shape('cyl6', V(x, y + .06 * sc, z), V(.006, .02 * sc, .006), C('#5a7a2a'));
}
// casita de colores: techo de teja o azotea, puerta y ventana. roof: true = al azar, 'gable' = siempre teja
// (la primera de cada loseta de pueblo, para que se lea como casa), false = azotea
export function house(b, x, y, z, w, d, h, wall, rot, r, roof = true) {
  b.shape('box', V(x, y, z), V(w, h, d), C(wall), { rot: E(0, rot, 0) });
  if (roof === 'gable' || (roof && r() < .5)) b.gable(x, y + h, z, w * 1.12, d * 1.1, h * .5, C('#c8553d'), rot);
  else { const o = b.role; b.role = 4; b.shape('box', V(x, y + h, z), V(w * 1.04, .015, d * 1.04), C(wall).multiplyScalar(.85), { rot: E(0, rot, 0) }); b.role = o; }
  const c = Math.cos(rot), s = Math.sin(rot);
  b.shape('box', V(x + s * d * .51, y, z + c * d * .51), V(w * .25, h * .55, .006), C('#6b4226'), { rot: E(0, rot, 0) });
  b.shape('box', V(x + s * d * .51 + c * w * .3, y + h * .5, z + c * d * .51 - s * w * .3), V(w * .16, h * .2, .006), C('#3b6e8f'), { rot: E(0, rot, 0) });
}
export function chapel(b, x, y, z, sc = 1, col = '#fbf4e6') {
  b.shape('box', V(x, y, z), V(.16 * sc, .14 * sc, .26 * sc), C(col));
  b.gable(x, y + .14 * sc, z, .17 * sc, .28 * sc, .06 * sc, C('#c8553d'), Math.PI / 2);
  b.shape('box', V(x, y, z + .14 * sc), V(.08 * sc, .27 * sc, .08 * sc), C(col));
  b.shape('ico2', V(x, y + .3 * sc, z + .14 * sc), V(.045 * sc, .045 * sc, .045 * sc), C('#f2c94c'));
  b.shape('box', V(x, y + .34 * sc, z + .14 * sc), V(.006, .06 * sc, .006), C('#5a4632'));
  b.shape('box', V(x, y + .37 * sc, z + .14 * sc), V(.03 * sc, .006, .006), C('#5a4632'));
}
// edificio de ciudad con ventanas al frente y a veces tinaco
export function cityBlock(b, x, y, z, w, h, col, rot, r) {
  { const o = b.role; b.role = 4; b.shape('box', V(x, y, z), V(w, h, w * .95), C(col), { rot: E(0, rot, 0) }); b.role = o; } // azotea marcada como techo
  const c = Math.cos(rot), s = Math.sin(rot);
  for (let fy = .04; fy < h - .03; fy += .05) b.shape('box', V(x + s * w * .48, y + fy, z + c * w * .48), V(w * .7, .018, .004), C('#5d7a94'), { rot: E(0, rot, 0) });
  if (r() < .4) b.shape('cyl12', V(x, y + h, z), V(.022, .035, .022), C('#ffffff'));
}
// oyamel: abeto de tres pisos
export function fir(b, x, y, z, sc, r) {
  const o = b.role; b.role = 3 + (((Math.sin(x * 91.7 + z * 47.3) * 43758.5453) % 1 + 1) % 1) * .98;
  fir0(b, x, y, z, sc, r); b.role = o;
}
function fir0(b, x, y, z, sc, r) {
  const col = C(['#2f6b55', '#3a7a5f', '#2a5f52', '#3f8064'][Math.floor(r() * 4)]);
  b.shape('trunk', V(x, y, z), V(.018 * sc, .06 * sc, .018 * sc), C('#5a4430'));
  for (let k = 0; k < 3; k++) b.shape('cone6', V(x, y + (.05 + k * .08) * sc, z), V((.1 - k * .025) * sc, .16 * sc, (.1 - k * .025) * sc), col.clone().multiplyScalar(1 + k * .06), { sway: (.3 + k * .3) * sc });
}
// ahuejote: árbol alto y delgado de las chinampas
export function ahuejote(b, x, y, z, sc, r) { const o = b.role; b.role = 2 + ((Math.sin(x * 91.7 + z * 47.3) * 43758.5453) % 1 + 1) % 1 * .98; ahuejote0(b, x, y, z, sc, r); b.role = o; }
function ahuejote0(b, x, y, z, sc, r) {
  b.shape('cyl6', V(x, y, z), V(.012 * sc, .08 * sc, .012 * sc), C('#6e5640'));
  b.shape('ico1', V(x, y + .2 * sc, z), V(.045 * sc, .17 * sc, .045 * sc), C('#5c8f4a').multiplyScalar(.9 + r() * .2), { sway: .7 });
}
// islote de chinampa: tierra oscura, cultivo verde con flores y ahuejotes en las orillas
// season: el cultivo cambia de color (otoño: cempasúchil, como en Xochimilco; primavera: brotes; invierno: hojas oscuras)
const CHIN = { primavera: ['#c7e88a', '#f6d04d', '#b8de7a'], otono: ['#f29a1e', '#f7b52a', '#e0892e'], invierno: ['#4f8f6a', '#e0413a', '#5f9a72'], secas: ['#a9b86a', '#d9b45a', '#a8b870'] };
export function chinampaPlot(b, x, yWater, yTop, z, len, rot, r, season = null) {
  const cc = CHIN[season] || ['#f39c12', '#e0413a', '#a8d86a'];
  const c = Math.cos(rot), s = Math.sin(rot);
  const P = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
  b.shape('box', V(x, yWater - .04, z), V(.2, yTop - yWater + .04, len), C('#6b4a2e'), { rot: E(0, rot, 0) });
  b.shape('box', V(x, yTop, z), V(.19, .01, len * .98), C('#86b85a'), { rot: E(0, rot, 0) });
  for (let d = -len / 2 + .04; d <= len / 2 - .03; d += .06) {
    for (const off of [-.045, .045]) {
      const [px, pz] = P(off, d);
      b.shape('ico0', V(px, yTop + .02, pz), V(.024, .02, .024), C(r() < .25 ? (r() < .5 ? cc[0] : cc[1]) : cc[2]));
    }
  }
  for (const side of [-1, 1]) for (let d = -len / 2 + .06; d <= len / 2 - .04; d += .2) { const [px, pz] = P(side * .09, d); ahuejote(b, px, yTop, pz, .75 + r() * .3, r); }
}

// ---------- cultivos alternativos a la milpa (todos ligeros: pocas piezas por mata) ----------
// nopal: 3 o 4 pencas y a veces tunas
export function nopal(b, x, y, z, sc, r) { const o = b.role; b.role = 5; nopal0(b, x, y, z, sc, r); b.role = o; }
function nopal0(b, x, y, z, sc, r) {
  const g = C('#5f9a4a').multiplyScalar(.92 + r() * .14);
  const a = r() * 3;
  b.shape('oct1', V(x, y + .06 * sc, z), V(.045 * sc, .06 * sc, .012 * sc), g, { rot: E(0, a, 0) });
  for (const s of [-1, 1]) if (r() < .7) b.shape('ico0', V(x + Math.cos(a) * s * .04 * sc, y + .13 * sc, z - Math.sin(a) * s * .04 * sc), V(.035 * sc, .045 * sc, .01 * sc), g.clone().multiplyScalar(1.07), { rot: E(0, a, s * -.5) });
  if (r() < .35) b.shape('ico0', V(x, y + .17 * sc, z), V(.012 * sc, .014 * sc, .012 * sc), C(r() < .5 ? '#d6336c' : '#f2c94c'));
}
// lechuga: roseta clara
export function lettuce(b, x, y, z, sc, r) {
  b.shape('ico0', V(x, y + .02 * sc, z), V(.04 * sc, .025 * sc, .04 * sc), C(r() < .25 ? '#8e4a6a' : '#9fd36a').multiplyScalar(.95 + r() * .1));
}
// maguey: roseta de hojas azuladas
export function agave(b, x, y, z, sc, r) {
  const g = C('#6f9f95').multiplyScalar(.92 + r() * .14);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + r(); b.shape('cone4', V(x, y, z), V(.018 * sc, .13 * sc, .008 * sc), g, { rot: E(Math.sin(a) * .75, -a, Math.cos(a) * .75) }); }
}
// los cultivos: cómo se siembra cada uno y qué color de tierra lleva
export const CROPS = {
  cafe: { name: 'Cafetal', soil: '#7a5a3a', soilSide: '#644a30', furrow: '#6a4e32', rowGap: .24, step: .15, fill: .8, noFurrow: true },
  campo: { name: 'Campo', soil: '#e6c35a', soilSide: '#c9a845', furrow: '#d9b853', rowGap: .2, step: .16, fill: .03, flat: true, noFurrow: true },
  milpa: { name: 'Milpa', soil: '#cdb46c', soilSide: '#b39a52', furrow: '#b89a5a', rowGap: .2, step: .16, fill: .6 },
  nopal: { name: 'Nopalera', soil: '#cbb88e', soilSide: '#b39f74', furrow: '#b8a37a', scatter: 2.6 }, // manchones al azar, como el bosque
  hortaliza: { name: 'Hortalizas', soil: '#a07a52', soilSide: '#87643f', furrow: '#7a5a3a', rowGap: .15, step: .11, fill: .85 },
  huerta: { name: 'Huerta', soil: '#a08a5a', soilSide: '#87724a', furrow: '#8f7a4e', rowGap: .28, step: .26, fill: .85, noFurrow: true },
  maguey: { name: 'Magueyal', soil: '#d3c193', soilSide: '#bba774', furrow: '#c2ad7e', rowGap: .24, step: .22, fill: .85 },
};

// parroquia de villa: dos torres con cúpulas y cruz
export function parish(b, x, y, z, sc = 1, rot = 0, col = '#f1e2c4') {
  const c = Math.cos(rot), s = Math.sin(rot), P = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
  b.shape('box', V(x, y, z), V(.2 * sc, .16 * sc, .3 * sc), C(col), { rot: E(0, rot, 0) });
  b.gable(x, y + .16 * sc, z, .21 * sc, .3 * sc, .07 * sc, C('#c8553d'), rot + Math.PI / 2);
  for (const side of [-1, 1]) {
    const [tx, tz] = P(side * .08 * sc, .15 * sc);
    b.shape('box', V(tx, y, tz), V(.07 * sc, .3 * sc, .07 * sc), C(col), { rot: E(0, rot, 0) });
    b.shape('oct1', V(tx, y + .32 * sc, tz), V(.035 * sc, .04 * sc, .035 * sc), C('#e8b860'));
  }
  const [dx, dz] = P(0, -.05 * sc);
  b.shape('oct1', V(dx, y + .2 * sc, dz), V(.06 * sc, .06 * sc, .06 * sc), C('#e8b860'));
  b.shape('box', V(dx, y + .26 * sc, dz), V(.005, .05 * sc, .005), C('#5a4632'));
}
// kiosko chico de plaza
export function kiosk(b, x, y, z, sc = 1) {
  b.shape('cyl12', V(x, y, z), V(.09 * sc, .025 * sc, .09 * sc), C('#fbf4e6'));
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; b.shape('cone4', V(x + Math.cos(a) * .075 * sc, y + .02 * sc, z + Math.sin(a) * .075 * sc), V(.006, .08 * sc, .006), C('#ffffff')); }
  b.shape('cone6', V(x, y + .1 * sc, z), V(.11 * sc, .07 * sc, .11 * sc), C('#3a8f6a'));
}
// casa de dos pisos con balcón
export function house2(b, x, y, z, w, d, h, wall, rot, r) {
  house(b, x, y, z, w, d, h, wall, rot, r, r() < .35);
  const c = Math.cos(rot), s = Math.sin(rot);
  b.shape('box', V(x + s * d * .52, y + h * .55, z + c * d * .52), V(w * .5, .008, .02), C('#5a4632'), { rot: E(0, rot, 0) });
  b.shape('box', V(x + s * d * .51, y + h * .6, z + c * d * .51), V(w * .2, h * .22, .006), C('#3b6e8f'), { rot: E(0, rot, 0) });
}

// ---------- desierto ----------
// sahuaro: tronco con uno o dos brazos que suben
export function saguaro(b, x, y, z, sc, r) {
  const g = C('#5f9a5a').multiplyScalar(.92 + r() * .12);
  const h = (.24 + r() * .12) * sc;
  b.shape('cyl6', V(x, y, z), V(.022 * sc, h, .022 * sc), g);
  b.shape('ico0', V(x, y + h, z), V(.022 * sc, .016 * sc, .022 * sc), g);
  const arms = 1 + (r() < .55 ? 1 : 0), a0 = r() * 6;
  for (let i = 0; i < arms; i++) {
    const a = a0 + i * Math.PI, ay = y + h * (.35 + r() * .2), ax = x + Math.cos(a) * .04 * sc, az = z + Math.sin(a) * .04 * sc;
    b.shape('cyl6', V(x + Math.cos(a) * .02 * sc, ay, z + Math.sin(a) * .02 * sc), V(.014 * sc, .045 * sc, .014 * sc), g, { rot: E(Math.sin(a) * 1.5, 0, -Math.cos(a) * 1.5) });
    b.shape('cyl6', V(ax, ay, az), V(.015 * sc, h * .4, .015 * sc), g);
    b.shape('ico0', V(ax, ay + h * .4, az), V(.015 * sc, .012 * sc, .015 * sc), g);
  }
}
// biznaga: cactus redondito con flor
export function barrel(b, x, y, z, sc, r) {
  b.shape('oct1', V(x, y + .03 * sc, z), V(.035 * sc, .035 * sc, .035 * sc), C('#6aa060'));
  if (r() < .6) b.shape('ico0', V(x, y + .065 * sc, z), V(.014 * sc, .01 * sc, .014 * sc), C(r() < .5 ? '#e8417a' : '#f2c230'));
}
// ---------- nieve ----------
// abeto nevado: tres pisos verdes con su capa blanca
export function snowFir(b, x, y, z, sc, r) {
  const col = C(['#2f5a4f', '#36655a', '#2a5048'][Math.floor(r() * 3)]);
  b.shape('trunk', V(x, y, z), V(.018 * sc, .06 * sc, .018 * sc), C('#5a4430'));
  for (let k = 0; k < 3; k++) {
    const yy = y + (.05 + k * .08) * sc, rad = (.1 - k * .025) * sc;
    b.shape('cone6', V(x, yy, z), V(rad, .16 * sc, rad), col);
    b.shape('cone6', V(x, yy + .07 * sc, z), V(rad * .62, .09 * sc, rad * .62), C('#f7fafc'));
  }
}
export function snowRock(b, x, y, z, sc, r) {
  b.shape('ico0', V(x, y + .02 * sc, z), V(.06 * sc, .04 * sc, .05 * sc), C('#8a8f98'), { rot: E(r(), r(), r()) });
  b.shape('oct1', V(x, y + .045 * sc, z), V(.045 * sc, .015 * sc, .04 * sc), C('#f7fafc'));
}
// ---------- costa y selva ----------
// dirección → giro (la forma base crece hacia +Y)
const UPV = new THREE.Vector3(0, 1, 0);
const aim = (dx, dy, dz) => new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UPV, new THREE.Vector3(dx, dy, dz).normalize()));
// hoja que sale en dirección f (vuelta) e inclinación el (0 = parada, 1.57 = acostada, más = colgando)
const leafRot = (f, el) => new THREE.Euler(el, f, 0, 'YXZ');
// palmera de coco: tronco curvo en tramos que embonan, penacho de hojas que caen y cocos
export function palm(b, x, y, z, sc, r, coconuts = true) {
  const a = r() * 6.28, lean = .3 + r() * .25, seg = 4, len = .08 * sc;
  let px = x, py = y, pz = z;
  for (let i = 0; i < seg; i++) {
    const t = lean * (i + .5) / seg, dx = Math.cos(a) * Math.sin(t), dy = Math.cos(t), dz = Math.sin(a) * Math.sin(t);
    b.shape('trunk', V(px, py, pz), V(.016 * sc * (1 - i * .1), len * 1.08, .016 * sc * (1 - i * .1)), C(i % 2 ? '#9a7a56' : '#8a6c4a'), { rot: aim(dx, dy, dz), sway: i * .25 });
    px += dx * len; py += dy * len; pz += dz * len;
  }
  const g = C(['#4f9a4a', '#5aa650', '#46904a'][Math.floor(r() * 3)]);
  for (let i = 0; i < 7; i++) {
    const f = i / 7 * 6.28 + r() * .4;
    b.shape('cone4', V(px, py, pz), V(.032 * sc, .15 * sc, .007 * sc), g.clone().multiplyScalar(.9 + r() * .2), { rot: leafRot(f, 1.75 + r() * .35), sway: 1.2 });
  }
  if (coconuts) for (let i = 0; i < 2; i++) b.shape('ico0', V(px + (i - .5) * .02 * sc, py - .012 * sc, pz + .008 * sc), V(.013 * sc, .013 * sc, .013 * sc), C('#6b4a2e'));
}
// ceiba: tronco claro que se abre arriba y copa ancha de varias bolas a distinta altura
export function ceiba(b, x, y, z, sc, r) { const o = b.role; b.role = 2 + ((Math.sin(x * 91.7 + z * 47.3) * 43758.5453) % 1 + 1) % 1 * .98; ceiba0(b, x, y, z, sc, r); b.role = o; }
function ceiba0(b, x, y, z, sc, r) {
  const h = (.15 + r() * .06) * sc;
  b.shape('trunk', V(x, y, z), V(.022 * sc, h, .022 * sc), C('#8f8670'));
  const g = C(['#3f8a3e', '#4a9644', '#36803c', '#52a04a'][Math.floor(r() * 4)]);
  const n = 2, a0 = r() * 6;
  b.shape('oct1', V(x, y + h + .04 * sc, z), V(.08 * sc, .06 * sc, .08 * sc), g, { sway: .5 });
  for (let i = 0; i < n; i++) {
    const a = a0 + i * 6.28 / n, d = (.06 + r() * .02) * sc;
    b.shape('oct1', V(x + Math.cos(a) * d, y + h + (.01 + r() * .03) * sc, z + Math.sin(a) * d), V(.06 * sc, .045 * sc, .06 * sc), g.clone().multiplyScalar(.88 + r() * .2), { sway: .5 });
  }
}
// planta de hoja grande (platanillo): hojas anchas que se abren y caen, a veces con flor
export function bigLeaf(b, x, y, z, sc, r) {
  const g = C(['#5fae4c', '#4e9e48', '#6cba52'][Math.floor(r() * 3)]);
  const n = 4, a0 = r() * 6;
  for (let i = 0; i < n; i++) b.shape('cone4', V(x, y, z), V(.04 * sc, .1 * sc, .006 * sc), g, { rot: leafRot(a0 + i / n * 6.28, .7 + r() * .5), sway: .9 });
  if (r() < .45) b.shape('cone4', V(x, y + .04 * sc, z), V(.016 * sc, .04 * sc, .016 * sc), C(r() < .5 ? '#e8452e' : '#f29a2a'));
}
// cresta de espuma: arquito blanco sobre el agua
export function foam(b, x, y, z, len, rot) {
  const c = Math.cos(rot), s = Math.sin(rot), up = V(0, 1, 0), col = C('#ffffff'), n = 4, w = .011;
  const P = (u, off) => { const ax = (u - .5) * len, az = -Math.pow((u - .5) * 2, 2) * len * .25 + off; return V(x + ax * c + az * s, y, z - ax * s + az * c); };
  for (let i = 0; i < n; i++) {
    const u0 = i / n, u1 = (i + 1) / n, k0 = Math.sin(u0 * Math.PI), k1 = Math.sin(u1 * Math.PI);
    b.quad(P(u0, -w * k0), P(u1, -w * k1), P(u1, w * k1), P(u0, w * k0), col, up);
  }
}
// ---------- evoluciones ----------
// mangle: raíces en arco que salen del agua y copa baja
export function mangrove(b, x, y, z, sc, r) {
  const g = C(['#3f7d4a', '#4a8a50', '#36704a'][Math.floor(r() * 3)]);
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * 6.28 + r() * .5;
    b.shape('trunk', V(x + Math.cos(a) * .045 * sc, y - .01, z + Math.sin(a) * .045 * sc), V(.007 * sc, .09 * sc, .007 * sc), C('#6e5a44'), { rot: E(-Math.sin(a) * .55, 0, Math.cos(a) * .55) });
  }
  b.shape('trunk', V(x, y + .06 * sc, z), V(.012 * sc, .06 * sc, .012 * sc), C('#6e5a44'));
  b.shape('oct1', V(x, y + .14 * sc, z), V(.08 * sc, .05 * sc, .08 * sc), g, { sway: .4 });
  b.shape('oct1', V(x + .04 * sc, y + .16 * sc, z - .02 * sc), V(.05 * sc, .04 * sc, .05 * sc), g.clone().multiplyScalar(1.1), { sway: .5 });
}
// castillete de mina: torre de madera con su rueda, y la boca de la mina
export function headframe(b, x, y, z, sc, rot) {
  const wood = C('#7a5a3c'), c = Math.cos(rot), s = Math.sin(rot);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(x + (dx * c + dz * s) * .03 * sc, y, z + (-dx * s + dz * c) * .03 * sc), V(.01 * sc, .2 * sc, .01 * sc), wood, { rot: E(dz * .12, rot, -dx * .12) });
  b.shape('box', V(x, y + .1 * sc, z), V(.07 * sc, .01 * sc, .07 * sc), wood, { rot: E(0, rot, 0) });
  b.shape('cyl12', V(x, y + .2 * sc, z - .006), V(.035 * sc, .012 * sc, .035 * sc), C('#4a4440'), { rot: E(Math.PI / 2, rot, 0) });
}
export function mineMouth(b, x, y, z, sc, rot) {
  b.shape('box', V(x, y - .01, z), V(.1 * sc, .085 * sc, .05 * sc), C('#8a7a66'), { rot: E(0, rot, 0) });
  const c = Math.cos(rot), s = Math.sin(rot);
  b.shape('box', V(x + s * .026 * sc, y - .01, z + c * .026 * sc), V(.06 * sc, .065 * sc, .004), C('#2e2622'), { rot: E(0, rot, 0) });
  b.shape('box', V(x + s * .028 * sc, y + .055 * sc, z + c * .028 * sc), V(.075 * sc, .012 * sc, .008), C('#7a5a3c'), { rot: E(0, rot, 0) });
}
// muelle de tablas con postes, de (x0,z0) a (x1,z1)
export function pier(b, x0, z0, x1, z1, y, yBed) {
  const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), rot = Math.atan2(dx, dz);
  b.shape('box', V((x0 + x1) / 2, y, (z0 + z1) / 2), V(.07, .012, len), C('#b08a5e'), { rot: E(0, rot, 0) });
  for (let t = .15; t <= 1; t += .28) for (const sd of [-1, 1]) {
    const px = x0 + dx * t + Math.cos(rot) * .035 * sd, pz = z0 + dz * t - Math.sin(rot) * .035 * sd;
    b.shape('cyl6', V(px, yBed, pz), V(.007, y - yBed + .025, .007), C('#7a5a3c'));
  }
}
// lancha de colores
export function boat(b, x, y, z, rot, col) {
  b.shape('box', V(x, y - .01, z), V(.05, .025, .13), C(col), { rot: E(0, rot, 0) });
  b.shape('box', V(x, y + .012, z), V(.04, .006, .11), C('#f6efe0'), { rot: E(0, rot, 0) });
  b.shape('cone4', V(x + Math.sin(rot) * .065, y - .01, z + Math.cos(rot) * .065), V(.035, .07, .02), C(col), { rot: E(Math.PI / 2, rot, 0) });
}
// palapa: techo de palma en cuatro postes
export function palapa(b, x, y, z, sc) {
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('cyl6', V(x + dx * .035 * sc, y, z + dz * .035 * sc), V(.006 * sc, .07 * sc, .006 * sc), C('#8a6c4a'));
  b.shape('cone6', V(x, y + .065 * sc, z), V(.08 * sc, .06 * sc, .08 * sc), C('#d9b36a'));
}
// cafeto: mata verde oscuro con granitos rojos
export function coffee(b, x, y, z, sc, r) {
  b.shape('ico0', V(x, y + .04 * sc, z), V(.042 * sc, .05 * sc, .042 * sc), C(['#2f6e3e', '#3a7a44', '#2a6438'][Math.floor(r() * 3)]), { sway: .4 });
  if (r() < .6) b.shape('cone4', V(x + .02 * sc, y + .04 * sc, z + .02 * sc), V(.01 * sc, .018 * sc, .01 * sc), C('#c8352e'));
}
// nube baja (niebla) o bocanada de humo: bolas aplastadas juntas
export function puff(b, x, y, z, sc, col, r) {
  for (let i = 0; i < 3; i++) b.shape('oct1', V(x + (i - 1) * .06 * sc, y + (i === 1 ? .012 : 0) * sc, z + (r() - .5) * .03 * sc), V(.06 * sc, .03 * sc, .045 * sc), C(col), { sway: .2 });
}
// ---------- evoluciones (2) ----------
// Regla: en un grupo de losetas con la misma evolución, la pieza única (casco, ceiba gigante, cola de
// ballena…) sale solo en la loseta del centro; el motor marca tile.center = false en las demás.
// vaca o caballo: cuerpo, cabeza y cuatro patas
export function cow(b, x, y, z, rot, r, horse = false) {
  const body = C(horse ? ['#8a5a3a', '#5a3a26', '#c9a27a'][Math.floor(r() * 3)] : ['#f4efe6', '#6b4a32', '#3b3430'][Math.floor(r() * 3)]);
  const c = Math.cos(rot), s = Math.sin(rot), P = (f, sd) => [x + s * f + c * sd, z + c * f - s * sd];
  for (const [f, sd] of [[-.025, -.012], [-.025, .012], [.025, -.012], [.025, .012]]) { const [px, pz] = P(f, sd); b.shape('box', V(px, y, pz), V(.008, .03, .008), C('#4a3a2e'), { rot: E(0, rot, 0) }); }
  b.shape('box', V(x, y + .028, z), V(.034, .03, .07), body, { rot: E(0, rot, 0) });
  if (!horse && r() < .6) { const [px, pz] = P(-.01, .012); b.shape('box', V(px, y + .04, pz), V(.012, .016, .03), C('#2e2a28'), { rot: E(0, rot, 0) }); }
  const [hx, hz] = P(.045, 0);
  b.shape('box', V(hx, y + (horse ? .05 : .035), hz), V(.022, .024, .03), body, { rot: E(horse ? -.5 : 0, rot, 0) });
}
// tramo de cerca: postes y dos travesaños
export function fence(b, x0, z0, x1, z1, y) {
  const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), rot = Math.atan2(dx, dz), wood = C('#9a7a56');
  for (let t = 0; t <= 1.001; t += .5) b.shape('box', V(x0 + dx * t, y, z0 + dz * t), V(.008, .04, .008), wood);
  for (const h of [.016, .032]) b.shape('box', V((x0 + x1) / 2, y + h, (z0 + z1) / 2), V(.004, .005, len), wood, { rot: E(0, rot, 0) });
}
// casco de rancho: casa larga con teja, portal de arcos y jagüey (estanque) con su corral
export function hacienda(b, x, y, z, rot, k = 1.5) {
  const c = Math.cos(rot), s = Math.sin(rot), R = (f, sd) => [x + (s * f + c * sd) * k, z + (c * f - s * sd) * k];
  b.shape('box', V(x, y, z), V(.26 * k, .09 * k, .11 * k), C('#f3e6cc'), { rot: E(0, rot, 0) });
  b.gable(x, y + .09 * k, z, .28 * k, .13 * k, .05 * k, C('#c8553d'), rot + Math.PI / 2);
  for (let i = -2; i <= 2; i++) { const [px, pz] = R(.058, i * .05); b.shape('box', V(px, y, pz), V(.012 * k, .06 * k, .012 * k), C('#e2d2b2'), { rot: E(0, rot, 0) }); }
  { const [px, pz] = R(.058, 0); b.shape('box', V(px, y + .06 * k, pz), V(.012 * k, .008 * k, .26 * k), C('#c8553d'), { rot: E(0, rot + Math.PI / 2, 0) }); }
  const [jx, jz] = R(-.17, .1);
  b.shape('cyl12', V(jx, y - .004, jz), V(.08 * k, .008, .06 * k), C('#5fb3c8'));
  const [kx, kz] = R(-.15, -.13);
  for (const [a0, a1] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) fence(b, kx + a0[0] * .055 * k, kz + a0[1] * .055 * k, kx + a1[0] * .055 * k, kz + a1[1] * .055 * k, y);
}
// mariposa monarca: dos alas en V (4 triángulos)
export function butterfly(b, x, y, z, rot, sw = .6, w = .02) {
  const o = C('#f08a24'), d = C('#e06a14'), c = Math.cos(rot), s = Math.sin(rot);
  const A = V(x, y, z), F = V(x + s * .008, y, z + c * .008), B = V(x - s * .008, y, z - c * .008);
  for (const sd of [-1, 1]) { const W = V(x + c * w * sd, y + .008, z - s * w * sd); b.tri(F, B, W, sd > 0 ? o : d, null, sw); b.tri(B, F, W, sd > 0 ? o : d, null, sw); }
}
// oyamel cubierto de mariposas (el del centro es gigante)
export function monarchFir(b, x, y, z, sc, r) {
  b.shape('trunk', V(x, y, z), V(.02 * sc, .07 * sc, .02 * sc), C('#5a4430'));
  for (let k = 0; k < 3; k++) {
    const yy = y + (.05 + k * .085) * sc, rad = (.105 - k * .027) * sc;
    b.shape('cone6', V(x, yy, z), V(rad, .17 * sc, rad), C('#2f6b55').multiplyScalar(1 + k * .06), { sway: .3 + k * .2 });
    // racimos de mariposas: manchas naranjas pegadas a las ramas
    const n = k === 0 ? 2 : 1;
    for (let i = 0; i < n; i++) { const a = r() * 6.28, h = (.02 + r() * .05) * sc, f = (1 - h / (.17 * sc)) * .95; b.shape('ico0', V(x + Math.cos(a) * rad * f, yy + h, z + Math.sin(a) * rad * f), V(.032 * sc, .022 * sc, .032 * sc), C(r() < .5 ? '#f08a24' : '#e8761c'), { sway: .3 }); }
  }
}
// ballena: lomo que asoma, o la cola alzada con su chorro
export function whaleBack(b, x, y, z, rot) {
  b.shape('oct1', V(x, y - .02, z), V(.09, .045, .24), C('#4a5a6e'), { rot: E(0, rot, 0) });
  b.shape('cone4', V(x + Math.sin(rot) * -.05, y + .015, z + Math.cos(rot) * -.05), V(.02, .045, .035), C('#3e4c5e'), { rot: E(0, rot, 0) });
}
export function whaleTail(b, x, y, z, rot) {
  const col = C('#4a5a6e');
  b.shape('cone6', V(x, y - .02, z), V(.05, .26, .036), col, { rot: E(.25, rot, 0), sway: .2 });
  for (const sd of [-1, 1]) b.shape('cone4', V(x + Math.cos(rot) * .008 * sd, y + .22, z - Math.sin(rot) * .008 * sd), V(.045, .17, .012), col, { rot: E(0, rot, sd * 1.25), sway: .3 });
  b.shape('cyl12', V(x, y - .005, z), V(.12, .006, .12), C('#ffffff'));
}
// tortuga (las crías son chiquitas) y nido marcado con estaca
export function turtle(b, x, y, z, rot, sc = 1) {
  b.shape('oct1', V(x, y + .008 * sc, z), V(.03 * sc, .014 * sc, .036 * sc), C('#5a6a3e'), { rot: E(0, rot, 0) });
  b.shape('ico0', V(x + Math.sin(rot) * .035 * sc, y + .008 * sc, z + Math.cos(rot) * .035 * sc), V(.01 * sc, .009 * sc, .012 * sc), C('#7a8a5a'));
}
export function nest(b, x, y, z, r) {
  b.shape('ico0', V(x, y, z), V(.045, .02, .045), C('#e6cf98'));
  b.shape('box', V(x + .03, y, z), V(.006, .08, .006), C('#9a7a56'));
  b.shape('box', V(x + .042, y + .065, z), V(.024, .015, .003), C(r() < .5 ? '#e05a4a' : '#f2c230'));
}
// guacamaya posada y mono colgando
export function macaw(b, x, y, z, rot, r) {
  const cols = [['#e0352e', '#2f6fd0'], ['#2f6fd0', '#f2c230'], ['#3fa04a', '#e0352e']][Math.floor(r() * 3)];
  b.shape('cone4', V(x, y, z), V(.01, .035, .01), C(cols[0]), { rot: E(0, rot, 0), sway: .5 });
  b.shape('cone4', V(x, y + .005, z), V(.006, .04, .006), C(cols[1]), { rot: E(Math.PI * .85, rot, 0), sway: .5 });
}
export function monkey(b, x, y, z, r) {
  b.shape('ico0', V(x, y - .02, z), V(.014, .018, .014), C('#5a4030'), { sway: .6 });
  b.shape('ico0', V(x, y - .042, z), V(.011, .011, .011), C('#7a5a40'), { sway: .7 });
  b.shape('box', V(x, y - .01, z), V(.003, .02, .003), C('#5a4030'), { sway: .5 });
}
// ceiba gigante: contrafuertes en la base y copa enorme en capas
export function giantCeiba(b, x, y, z, sc, r) {
  const bark = C('#9a9078');
  b.shape('trunk', V(x, y, z), V(.04 * sc, .34 * sc, .04 * sc), bark);
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + .4; b.shape('cone4', V(x + Math.cos(a) * .03 * sc, y, z + Math.sin(a) * .03 * sc), V(.012 * sc, .09 * sc, .035 * sc), bark, { rot: E(0, -a, 0) }); }
  const g = C('#3f8a3e');
  b.shape('oct1', V(x, y + .38 * sc, z), V(.15 * sc, .07 * sc, .15 * sc), g, { sway: .3 });
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + r(); b.shape('oct1', V(x + Math.cos(a) * .12 * sc, y + (.34 + r() * .04) * sc, z + Math.sin(a) * .12 * sc), V(.09 * sc, .05 * sc, .09 * sc), g.clone().multiplyScalar(.9 + r() * .2), { sway: .35 }); }
}

// ---------- evoluciones del banco nacional (27 nov) ----------
// árbol frutal de huerta: copa redonda baja con frutitas (naranja, manzana roja o aguacate)
export function fruitTree(b, x, y, z, sc, r) {
  const fr = ['#f08a24', '#d8402e', '#3f5a2a'][Math.floor(r() * 3)];
  b.shape('trunk', V(x, y, z), V(.012 * sc, .05 * sc, .012 * sc), C('#6a4a30'));
  // la copa, marcada como árbol de hoja: cambia con la estación como los del bosque (29 nov: la huerta se quedaba verde)
  { const o = b.role; b.role = 2; b.shape('oct1', V(x, y + .07 * sc, z), V(.05 * sc, .042 * sc, .05 * sc), C(['#4f8a3e', '#5a9444', '#46803a'][Math.floor(r() * 3)]), { sway: .4 }); b.role = o; }
  for (let i = 0; i < 2; i++) { const a = r() * 6.28; b.shape('ico0', V(x + Math.cos(a) * .042 * sc, y + (.06 + r() * .03) * sc, z + Math.sin(a) * .042 * sc), V(.012 * sc, .012 * sc, .012 * sc), C(fr)); }
}
// casco de hacienda: patio con barda, casa grande con portal de arcos, capilla con espadaña y chacuaco
export function haciendaCasco(b, x, y, z, rot, k = 1) {
  const c = Math.cos(rot), s = Math.sin(rot), P = (dx, dz) => [x + (dx * c + dz * s) * k, z + (-dx * s + dz * c) * k];
  const WALL = '#f0dfc0', OCHRE = '#d9a066', ROOF = '#c8553d';
  // barda del patio (cuadrado de .36) con su portón
  const H = .045 * k, L = .36;
  for (const [dx, dz, w, d] of [[0, -L / 2, L, .014], [-L / 2, 0, .014, L], [L / 2, 0, .014, L], [-.11, L / 2, .14, .014], [.11, L / 2, .14, .014]]) { const [px, pz] = P(dx, dz); b.shape('box', V(px, y, pz), V(w * k, H, d * k), C(WALL), { rot: E(0, rot, 0) }); }
  { const [px, pz] = P(0, L / 2); b.shape('box', V(px, y + H, pz), V(.09 * k, .03 * k, .02 * k), C(OCHRE), { rot: E(0, rot, 0) }); }
  // patio de tierra con fuente
  { const [px, pz] = P(0, .02); b.shape('box', V(px, y - .003, pz), V(L * k, .008, L * k), C('#e3cfa4'), { rot: E(0, rot, 0) }); b.shape('cyl12', V(px, y, pz), V(.035 * k, .018 * k, .035 * k), C('#d6c6a6')); b.shape('cyl12', V(px, y + .012 * k, pz), V(.025 * k, .006, .025 * k), C('#5fb3c8')); }
  // casa grande al fondo: dos aguas y portal de arcos hacia el patio
  { const [px, pz] = P(0, -.12); b.shape('box', V(px, y, pz), V(.3 * k, .1 * k, .09 * k), C(WALL), { rot: E(0, rot, 0) }); b.gable(px, y + .1 * k, pz, .32 * k, .11 * k, .045 * k, C(ROOF), rot); }
  for (let i = -3; i <= 3; i++) { const [px, pz] = P(i * .045, -.07); b.shape('box', V(px, y, pz), V(.01 * k, .055 * k, .01 * k), C(OCHRE), { rot: E(0, rot, 0) }); }
  { const [px, pz] = P(0, -.07); b.shape('box', V(px, y + .055 * k, pz), V(.3 * k, .012 * k, .014 * k), C(OCHRE), { rot: E(0, rot, 0) }); }
  // capilla al lado izquierdo, con espadaña de dos campanas
  { const [px, pz] = P(-.25, .02); b.shape('box', V(px, y, pz), V(.09 * k, .1 * k, .16 * k), C('#f6ead2'), { rot: E(0, rot, 0) }); b.gable(px, y + .1 * k, pz, .1 * k, .17 * k, .04 * k, C(ROOF), rot + Math.PI / 2); }
  { const [px, pz] = P(-.25, .1); b.shape('box', V(px, y, pz), V(.08 * k, .19 * k, .02 * k), C('#f6ead2'), { rot: E(0, rot, 0) }); for (const sd of [-1, 1]) { const [bx, bz] = P(-.25 + sd * .02, .104); b.shape('ico0', V(bx, y + .145 * k, bz), V(.01 * k, .012 * k, .01 * k), C('#b8862e')); } }
  // chacuaco (chimenea de ladrillo) y troje al otro lado
  { const [px, pz] = P(.26, -.12); b.shape('cyl12', V(px, y, pz), V(.024 * k, .32 * k, .024 * k), C('#b5674a')); b.shape('cyl12', V(px, y + .32 * k, pz), V(.03 * k, .015 * k, .03 * k), C('#9a5038')); }
  { const [px, pz] = P(.25, .08); b.shape('cyl12', V(px, y, pz), V(.05 * k, .08 * k, .05 * k), C('#d9c08a')); b.shape('cone6', V(px, y + .08 * k, pz), V(.062 * k, .05 * k, .062 * k), C('#b08a4a')); }
}
// papel picado: un cordón entre dos puntos con banderitas de colores
export function papelPicado(b, x0, z0, x1, z1, y, cols = ['#e84a8a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a', '#8e5bb5']) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(3, Math.round(L / .055)), rot = Math.atan2(x1 - x0, z1 - z0);
  for (let i = 1; i < n; i++) { const t = i / n, sag = Math.sin(t * Math.PI) * .02; b.shape('box', V(x0 + (x1 - x0) * t, y - sag - .018, z0 + (z1 - z0) * t), V(.026, .028, .003), C(cols[i % cols.length]), { rot: E(0, rot + Math.PI / 2, 0), sway: .6 }); }
  for (const [px, pz] of [[x0, z0], [x1, z1]]) b.shape('cyl6', V(px, y - .13, pz), V(.004, .13, .004), C('#6e5640'));
}
// canoa de pescador con la red de mariposa alzada (lagos del centro y occidente)
export function canoaRed(b, x, y, z, rot) {
  b.shape('box', V(x, y - .008, z), V(.035, .018, .13), C('#6a4a30'), { rot: E(0, rot, 0) });
  b.shape('box', V(x, y + .002, z), V(.026, .004, .11), C('#8a6644'), { rot: E(0, rot, 0) });
  const c = Math.cos(rot), s = Math.sin(rot), px = x + s * .02, pz = z + c * .02;
  b.shape('cyl6', V(px, y, pz), V(.008, .03, .008), C('#e8e0d0'));
  // las dos alas de la red: aros blancos de malla, abiertos
  for (const sd of [-1, 1]) { const ax = px + c * .045 * sd, az = pz - s * .045 * sd; b.shape('cyl12', V(ax, y + .06, az), V(.04, .004, .028), C('#f4f2ea'), { rot: E(Math.PI / 2 - .25, rot + Math.PI / 2, sd * .5) }); }
  b.shape('cyl6', V(px, y + .02, pz), V(.003, .08, .003), C('#8a6c4a'));
}
// mata de tule a la orilla del agua
export function tule(b, x, y, z, sc, r) {
  for (let i = 0; i < 5; i++) b.shape('cone4', V(x + (r() - .5) * .04 * sc, y, z + (r() - .5) * .04 * sc), V(.006 * sc, (.07 + r() * .05) * sc, .006 * sc), C(i % 2 ? '#6f8f3e' : '#86a04a'), { rot: E((r() - .5) * .4, 0, (r() - .5) * .4), sway: .9 });
}

// casa de barrio pegada a la calle: azotea con pretil, rodapié, puerta y ventana con herrería; a veces bugambilia
export function rowHouse(b, x, y, z, w, d, h, wall, rot, r) {
  const c = Math.cos(rot), s = Math.sin(rot), col = C(wall), F = (f, sd) => [x + s * f + c * sd, z + c * f - s * sd];
  b.shape('box', V(x, y, z), V(w, h, d), col, { rot: E(0, rot, 0) });
  b.shape('box', V(x, y + h, z), V(w * 1.03, .014, d * 1.03), col.clone().multiplyScalar(.82), { rot: E(0, rot, 0) });
  const sd = (r() - .5) * w * .4;
  { const [px, pz] = F(d * .51, sd); b.shape('box', V(px, y, pz), V(w * .24, h * .55, .006), C(r() < .5 ? '#6b4226' : '#3f5f7a'), { rot: E(0, rot, 0) }); }
  { const [px, pz] = F(d * .51, sd > 0 ? -w * .28 : w * .28); b.shape('box', V(px, y + h * .42, pz), V(w * .2, h * .26, .008), C('#2f3a44'), { rot: E(0, rot, 0) }); }
  if (r() < .4) { const [px, pz] = F(d * .52, (r() < .5 ? -1 : 1) * w * .45); b.shape('ico0', V(px, y + h * .9, pz), V(.035, .03, .03), C(r() < .5 ? '#d6337f' : '#e0559a'), { sway: .5 }); b.shape('ico0', V(px, y + h * .55, pz), V(.022, .03, .02), C('#c42a70'), { sway: .4 }); }
}
// farol de calle
export function streetLamp(b, x, y, z) {
  b.shape('cyl6', V(x, y, z), V(.005, .13, .005), C('#3a3a3a'));
  const o = b.glow; b.glow = 1; b.shape('box', V(x, y + .13, z), V(.018, .022, .018), C('#f6d36b')); b.glow = o; // se prende de noche
}
