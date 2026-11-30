// Estaciones, capas 2 y 3 (para todo el país): adornos de temporada por terreno y cultivos por estación.
// Los adornos usan su PROPIO azar (no el de la loseta): la isla queda acomodada igual en todas las estaciones
// y solo cambia lo de temporada. Los cultivos gastan el azar de la loseta igual que la mata normal (SINK).
import * as THREE from '../vendor/three.module.min.js';
import { rng } from './engine.js';
import { pumpkin, papelPicado, puff } from './decor-mx.js';

const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
// Builder de mentiras: dibujar aquí no pone nada, solo gasta el azar igual que la pieza de verdad
export const SINK = { shape() {}, gable() {}, tri() {}, quad() {}, triC() {} };
const fixed = (x, z, k = 1) => { const v = Math.sin(x * 91.7 + z * 47.3 + k * 13.1) * 43758.5453; return v - Math.floor(v); };

// ---------- capa 3: cultivos ----------
// Milpa: brotes (primavera), alta y verde (lluvias: la de siempre), seca y dorada (otoño), rastrojo (invierno, secas).
// Devuelve true si ya la dibujó (si no, se dibuja la mata normal).
export function cropSeason(b, season, cropK, x, y, z, sc, rand, normal) {
  if (!season || season === 'verano') return false;
  if (cropK === 'hortaliza') return hortSeason(b, season, x, y, z, sc, rand, normal);
  if (cropK !== 'milpa') return false;
  normal(SINK, x, y, z, sc, rand); // gasta el azar como la mata de siempre
  const a = fixed(x, z) * 6.28;
  if (season === 'primavera') {
    const g = C('#8fc456');
    for (const s of [1, -1]) b.shape('cone4', V(x + Math.cos(a) * s * .012, y, z + Math.sin(a) * s * .012), V(.012 * sc, .06 * sc, .012 * sc), g, { rot: E(Math.cos(a) * s * .5, 0, Math.sin(a) * s * .5), sway: .5 });
  } else if (season === 'otono') {
    const g = C('#cfae62').multiplyScalar(.92 + fixed(x, z, 2) * .14);
    b.shape('cyl6', V(x, y, z), V(.012 * sc, .19 * sc, .012 * sc), g, { sway: .4 });
    for (const s of [1, -1]) b.shape('box', V(x + Math.cos(a) * s * .025 * sc, y + .07 * sc, z + Math.sin(a) * s * .025 * sc), V(.014 * sc, .08 * sc, .024 * sc), g.clone().multiplyScalar(1.06), { rot: E(Math.sin(a) * s * 1.1, -a, Math.cos(a) * s * 1.1), sway: .7 });
    b.shape('cone6', V(x + .018 * sc, y + .1 * sc, z), V(.02 * sc, .06 * sc, .02 * sc), C('#f0c84e'), { rot: E(0, 0, -.5) });
  } else {
    // rastrojo: tocones y a veces un «tercio» (manojo de zacate parado)
    const g = C(season === 'secas' ? '#c9ad74' : '#b8996a');
    if (fixed(x, z, 3) < .14) b.shape('cone6', V(x, y, z), V(.045 * sc, .16 * sc, .045 * sc), C('#d1b678'), { sway: .2 });
    else b.shape('cyl6', V(x, y, z), V(.01 * sc, .045 * sc, .01 * sc), g);
  }
  return true;
}
// Hortalizas: almácigos (primavera), llenas (lluvias), cajas de cosecha (otoño), barbecho con poquitas (invierno, secas)
function hortSeason(b, season, x, y, z, sc, rand, normal) {
  const f = fixed(x, z, 4);
  if (season === 'otono' && f > .22) return false; // la mayoría siguen ahí
  normal(SINK, x, y, z, sc, rand);
  const lechuga = (k, col) => b.shape('cone6', V(x, y + .1 * sc * k, z), V(.11 * sc * k, .07 * sc * k, .11 * sc * k), C(col));
  if (season === 'otono') {
    // caja de madera con la cosecha
    b.shape('box', V(x, y, z), V(.08, .045, .055), C('#b08a5a'), { rot: E(0, f * 9, 0) });
    b.shape('box', V(x, y + .045, z), V(.07, .012, .047), C('#4f9a6a'), { rot: E(0, f * 9, 0) });
  } else if (season === 'primavera') lechuga(.45, '#7cc46a');
  else if (season === 'invierno' ? f < .3 : f < .5) lechuga(.6, season === 'secas' ? '#8aa24a' : '#4f8f6a');
  return true;
}
// Nopal: las pencas no cambian; flores amarillas (primavera), tunas rojas (lluvias) o moradas (otoño)
export function nopalSeason(b, season, x, y, z, sc) {
  const col = { primavera: '#f2d24a', verano: '#d6336c', otono: '#8e3b6a' }[season]; if (!col) return;
  const n = 2 + Math.floor(fixed(x, z, 5) * 2), a0 = fixed(x, z, 6) * 6.28;
  for (let i = 0; i < n; i++) { const a = a0 + i * 2.1; b.shape('ico0', V(x + Math.cos(a) * .035 * sc, y + (.15 + (i % 2) * .03) * sc, z + Math.sin(a) * .012 * sc), V(.013 * sc, .016 * sc, .013 * sc), C(col)); }
}
// calabazas en la milpa: no en invierno ni en secas
export const pumpkinsIn = season => season !== 'invierno' && season !== 'secas';
// Campo (trigo pintado): color de las espigas sueltas por estación (null = no hay espigas)
const SPIKE = { primavera: '#8fb84a', verano: '#a9b84a', invierno: null, secas: '#cdb27a' };
export const spikeColor = season => season in SPIKE ? SPIKE[season] : '#c9a23e';
// pacas: después de la cosecha
export const balesIn = season => !season || season === 'otono' || season === 'secas';

// ---------- capa 2: adornos de temporada ----------
export const MUERTOS = ['#f07a1a', '#8e3bb5', '#e84a8a', '#f2a91e', '#6a2c91'];
const FOCOS = ['#f2c230', '#e8433a', '#4fae5a', '#3f8fd0'];
const FLORES = ['#f6d04d', '#a98ad8', '#ef8fb5', '#ffffff', '#f29a3a'];
const OTONO = ['#e0892e', '#c9502f', '#e9b935', '#d06a2a', '#a8405a'];

function cempasuchil(b, x, y, z, r) {
  for (let i = 0; i < 4; i++) b.shape('ico0', V(x + (r() - .5) * .05, y + .012 + r() * .01, z + (r() - .5) * .05), V(.017, .014, .017), C(r() < .5 ? '#f29a1e' : '#f7b52a'));
  b.shape('cone4', V(x, y, z), V(.03, .02, .03), C('#5f8f3a'));
}
function maceta(b, x, y, z, r, flor) {
  b.shape('cyl6', V(x, y, z), V(.018, .028, .018), C('#b5603a'));
  b.shape('oct1', V(x, y + .036, z), V(.022, .014, .022), C('#4f8a3e'));
  for (let i = 0; i < 3; i++) b.shape('ico0', V(x + (r() - .5) * .025, y + .046, z + (r() - .5) * .025), V(.011, .009, .011), C(flor));
}
function nochebuena(b, x, y, z) {
  b.shape('cyl6', V(x, y, z), V(.018, .026, .018), C('#c9a24a'));
  b.shape('oct1', V(x, y + .038, z), V(.03, .014, .03), C('#d4262c'));
  b.shape('ico0', V(x, y + .048, z), V(.007, .006, .007), C('#f2c230'));
}
function pinata(b, x0, z0, x1, z1, y, r) {
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, L = Math.hypot(x1 - x0, z1 - z0), rot = Math.atan2(x1 - x0, z1 - z0);
  b.shape('box', V(mx, y, mz), V(.003, .003, L), C('#6b5a48'), { rot: E(0, rot, 0) });
  const cy = y - .07, col = C(['#e84a8a', '#f2c230', '#2fa3d9', '#f07a3a'][Math.floor(r() * 4)]);
  b.shape('box', V(mx, cy + .03, mz), V(.003, .04, .003), C('#6b5a48'));
  b.shape('ico1', V(mx, cy, mz), V(.026, .026, .026), col, { sway: .5 });
  // picos de la estrella, en el plano de la cuerda
  for (let k = 0; k < 7; k++) {
    const a = k / 7 * Math.PI * 2;
    b.shape('cone4', V(mx + Math.sin(rot) * Math.cos(a) * .02, cy + Math.sin(a) * .02, mz + Math.cos(rot) * Math.cos(a) * .02), V(.01, .04, .01), C(k % 2 ? '#f2c230' : '#ffffff'),
      { rot: E(0, rot + Math.PI / 2, -a + Math.PI / 2), sway: .5 });
  }
}
function focos(b, x0, z0, x1, z1, y) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(4, Math.round(L / .045));
  for (let i = 1; i < n; i++) { const t = i / n, sag = Math.sin(t * Math.PI) * .025; b.shape('ico0', V(x0 + (x1 - x0) * t, y - sag, z0 + (z1 - z0) * t), V(.009, .011, .009), C(FOCOS[i % 4])); }
}
const tuft = (b, x, y, z, col, h = .05) => { for (let j = 0; j < 3; j++) b.shape('cone4', V(x + (j - 1) * .014, y, z + (j % 2) * .01), V(.012, h, .012), C(col), { rot: E((j - 1) * .35, 0, (j - 1) * .3), sway: .8 }); };
const charco = (b, x, y, z, r) => { const w = .05 + r() * .035; b.shape('cyl12', V(x, y - .001, z), V(w, .003, w * (.6 + r() * .3)), C('#9cc0d0'), { rot: E(0, r() * 3, 0) }); };
const montonNieve = (b, x, y, z, r) => b.shape('oct1', V(x, y, z), V(.05 + r() * .04, .02, .04 + r() * .03), C('#f6f8fb'), { rot: E(0, r() * 3, 0) });
function hongo(b, x, y, z, r) {
  b.shape('cyl6', V(x, y, z), V(.006, .022, .006), C('#f4ead8'));
  b.shape('oct1', V(x, y + .024, z), V(.018, .01, .018), C(r() < .6 ? '#c8402e' : '#a8754a'));
}

// ctx: lo de la loseta (T, s, terr, gy, hexDist, avoid, occ = casas y lo que ya está puesto [x, z, radio], hasBuilding, count)
export function seasonDecor(b, tile, ctx) {
  const season = tile.season; if (!season) return;
  const { T, WY, s, terr, gy, hexDist, avoid, occ, hasBuilding, count } = ctx;
  const r = rng((tile.seed || tile.id || 1) * 7 + 101);
  const busy = (x, z, rad) => avoid.some(([ax, az, ar]) => Math.hypot(ax - x, az - z) < ar + rad * .5) || occ.some(([ax, az, ar]) => Math.hypot(ax - x, az - z) < ar + rad);
  const spot = (t, rad = .03, edge = .86) => {
    for (let i = 0; i < 14; i++) {
      const x = (r() * 2 - 1) * s, z = (r() * 2 - 1) * s;
      if (hexDist(x, z, s) > edge || (hasBuilding && Math.hypot(x, z) < .5) || terr(x, z) !== t || busy(x, z, rad)) continue;
      return [x, z];
    }
    return null;
  };
  const many = (n, t, fn, rad) => { for (let i = 0; i < n; i++) { const p = spot(t, rad); if (p) fn(p[0], gy(p[0], p[1]), p[1]); } };
  const houses = occ.filter(o => o[3] === 'house' || o[3] === 'city'), casitas = occ.filter(o => o[3] === 'house');
  // junto a una casa: al pie de una de sus paredes
  const byHouse = (fn, rad = .03) => {
    for (let i = 0; i < 8 && houses.length; i++) {
      const h = houses[Math.floor(r() * houses.length)], a = r() * 6.28, d = h[2] * .78 + rad;
      const x = h[0] + Math.cos(a) * d, z = h[1] + Math.sin(a) * d;
      if (hexDist(x, z, s) > .88 || terr(x, z) !== 'town' || (hasBuilding && Math.hypot(x, z) < .5)) continue;
      if (occ.some(o => o !== h && Math.hypot(o[0] - x, o[1] - z) < o[2] * .8 + rad)) continue;
      fn(x, T, z); return true;
    }
    return false;
  };
  // dos casas a buena distancia: para colgar algo entre ellas
  const pair = () => {
    for (let i = 0; i < houses.length; i++) for (let j = i + 1; j < houses.length; j++) {
      const A = houses[(i + Math.floor(r() * 3)) % houses.length], B = houses[j], d = Math.hypot(A[0] - B[0], A[1] - B[1]);
      if (A !== B && d > .2 && d < .5) return [A, B];
    }
    return null;
  };
  const nT = count('town'), nG = count('grass'), nF = count('forest'), nW = count('water');
  const snow = tile.snow ?? .25;

  if (nT) {
    if (season === 'otono') {
      const P = pair(); if (P) papelPicado(b, P[0][0], P[0][1], P[1][0], P[1][1], T + .2, MUERTOS);
      for (let i = 0; i < 2 + nT; i++) byHouse((x, y, z) => cempasuchil(b, x, y, z, r));
      for (let i = 0; i < 1 + (nT > 3); i++) byHouse((x, y, z) => pumpkin(b, x, y, z, .7));
    } else if (season === 'invierno') {
      const P = pair();
      if (P) { if (r() < .5) pinata(b, P[0][0], P[0][1], P[1][0], P[1][1], T + .22, r); else focos(b, P[0][0], P[0][1], P[1][0], P[1][1], T + .21); }
      for (let i = 0; i < 1 + Math.ceil(nT / 2); i++) byHouse((x, y, z) => nochebuena(b, x, y, z));
      // humo de chimenea en una o dos casas
      for (let i = 0; i < Math.min(casitas.length, 1 + (nT > 3)); i++) { const h = casitas[Math.floor(r() * casitas.length)]; puff(b, h[0] + .03, T + .33 + r() * .04, h[1], .45, '#ece8e2', r); }
    } else if (season === 'primavera') {
      for (let i = 0; i < 2 + nT; i++) byHouse((x, y, z) => maceta(b, x, y, z, r, FLORES[Math.floor(r() * 3)]));
      many(1, 'town', (x, y, z) => { b.shape('cyl6', V(x, y, z), V(.012, .09, .012), C('#6a4a30')); b.shape('oct1', V(x, y + .13, z), V(.075, .055, .075), C('#9a7fd0'), { sway: .6 }); b.shape('oct1', V(x + .03, y + .1, z + .02), V(.05, .04, .05), C('#ad92de'), { sway: .6 }); }, .08);
    } else if (season === 'verano') {
      many(2 + nT, 'town', (x, y, z) => charco(b, x, y, z, r), .06);
    } else if (season === 'secas') {
      many(nT, 'town', (x, y, z) => tuft(b, x, y, z, '#cdb27a', .035), .03);
    }
  }
  if (nG) {
    if (season === 'primavera') many(Math.ceil(nG * 1.3), 'grass', (x, y, z) => {
      const col = FLORES[Math.floor(r() * FLORES.length)];
      for (let j = 0; j < 6; j++) { const fx = x + (r() - .5) * .2, fz = z + (r() - .5) * .15; if (terr(fx, fz) === 'grass' && hexDist(fx, fz, s) < .93) b.shape('ico0', V(fx, gy(fx, fz) + .014, fz), V(.017, .013, .017), C(col)); }
    }, .1);
    else if (season === 'verano') { many(nG * 2, 'grass', (x, y, z) => tuft(b, x, y, z, '#5f9a3e', .085)); many(Math.ceil(nG * .4), 'grass', (x, y, z) => charco(b, x, y, z, r), .07); }
    else if (season === 'otono') many(Math.ceil(nG * .8), 'grass', (x, y, z) => { cempasuchil(b, x, y, z, r); if (r() < .7) cempasuchil(b, x + .05, y, z + .03, r); }, .08);
    else if (season === 'invierno') { many(Math.ceil(nG * 1.5), 'grass', (x, y, z) => tuft(b, x, y, z, '#c8b98a', .045)); if (snow >= .5) many(Math.ceil(nG * .8), 'grass', (x, y, z) => montonNieve(b, x, y, z, r), .06); }
    else if (season === 'secas') many(nG * 2, 'grass', (x, y, z) => tuft(b, x, y, z, '#d1b673', .05));
  }
  if (nF) {
    if (season === 'otono' || season === 'secas') many(nF * (season === 'otono' ? 9 : 5), 'forest', (x, y, z) => b.shape('box', V(x, y + .002, z), V(.026, .003, .02), C(season === 'otono' ? OTONO[Math.floor(r() * 5)] : '#a68a62'), { rot: E(0, r() * 3, 0) }), .0);
    else if (season === 'verano') many(Math.ceil(nF * 1.2), 'forest', (x, y, z) => { hongo(b, x, y, z, r); if (r() < .6) hongo(b, x + .025, y, z + .015, r); }, .02);
    else if (season === 'primavera') many(Math.ceil(nF * .6), 'forest', (x, y, z) => { for (let j = 0; j < 3; j++) b.shape('ico0', V(x + (r() - .5) * .06, y + .012, z + (r() - .5) * .06), V(.014, .011, .014), C('#f4f1ea')); }, .03);
    else if (season === 'invierno' && snow >= .5) many(nF, 'forest', (x, y, z) => montonNieve(b, x, y, z, r), .05);
  }
  // selva (29 nov): flores en primavera, charcos y hongos con lluvias, Hanal Pixán (velas y flores en el suelo) en
  // otoño, hojarasca seca en secas e invierno
  const nJ = count('jungle');
  if (nJ) {
    if (season === 'primavera') many(Math.ceil(nJ * .9), 'jungle', (x, y, z) => { const col = ['#e8433a', '#f29a3a', '#f6d04d', '#e84a8a'][Math.floor(r() * 4)]; for (let j = 0; j < 4; j++) b.shape('ico0', V(x + (r() - .5) * .07, y + .014, z + (r() - .5) * .07), V(.014, .011, .014), C(col)); }, .05);
    else if (season === 'verano') { many(Math.ceil(nJ * .6), 'jungle', (x, y, z) => charco(b, x, y, z, r), .06); many(Math.ceil(nJ * .8), 'jungle', (x, y, z) => { hongo(b, x, y, z, r); if (r() < .5) hongo(b, x + .022, y, z + .012, r); }, .02); }
    else if (season === 'otono') many(Math.ceil(nJ * .5), 'jungle', (x, y, z) => { // velita con sus flores de xpujuk (cempasúchil maya)
      b.shape('cyl6', V(x, y, z), V(.007, .03, .007), C('#f4ead8')); b.shape('ico0', V(x, y + .036, z), V(.005, .008, .005), C('#f2c230'));
      cempasuchil(b, x + .025, y, z + .01, r); }, .05);
    else many(nJ * 5, 'jungle', (x, y, z) => b.shape('box', V(x, y + .002, z), V(.024, .003, .018), C(['#b89a5a', '#a8804a', '#c9ad74'][Math.floor(r() * 3)]), { rot: E(0, r() * 3, 0) }), .01);
  }
  // playa: flores moradas de riñonina (primavera), sargazo en la orilla (lluvias), velitas (otoño), gaviotas (secas, invierno)
  const nB = count('beach');
  if (nB) {
    if (season === 'primavera') many(Math.ceil(nB * .7), 'beach', (x, y, z) => { for (let j = 0; j < 3; j++) { const fx = x + (r() - .5) * .08, fz = z + (r() - .5) * .08; b.shape('cyl6', V(fx, y + .002, fz), V(.02, .004, .02), C('#5f9a4a')); if (r() < .7) b.shape('ico0', V(fx, y + .01, fz), V(.012, .008, .012), C('#b06ad8')); } }, .06);
    else if (season === 'verano') many(nB * 2, 'beach', (x, y, z) => b.shape('oct1', V(x, y + .004, z), V(.045 + r() * .03, .008, .02 + r() * .015), C(r() < .5 ? '#8a6a2a' : '#a67c34'), { rot: E(0, r() * 3, 0) }), .05);
    else if (season === 'otono') many(Math.ceil(nB * .4), 'beach', (x, y, z) => { b.shape('cyl6', V(x, y, z), V(.007, .03, .007), C('#f4ead8')); b.shape('ico0', V(x, y + .036, z), V(.005, .008, .005), C('#f2c230')); }, .04);
    else many(Math.ceil(nB * .6), 'beach', (x, y, z) => { const a = r() * 6.28; b.shape('oct1', V(x, y + .018, z), V(.016, .014, .026), C('#f4f2ee'), { rot: E(0, a, 0) }); b.shape('box', V(x, y + .024, z), V(.05, .003, .012), C('#9aa0a6'), { rot: E(0, a + Math.PI / 2, 0) }); }, .05);
  }
  // desierto (29 nov): biznagas y nopales en flor (primavera), pasto verde que brota con las lluvias, velitas (otoño),
  // escarcha o rodadoras en invierno, rodadoras en secas
  const nD = count('desert');
  if (nD) {
    const rodadora = (x, y, z) => b.shape('ico1', V(x, y + .03, z), V(.035, .03, .035), C(r() < .5 ? '#b89a6a' : '#a8885a'), { rot: E(r(), r(), r()) });
    if (season === 'primavera') many(Math.ceil(nD * .9), 'desert', (x, y, z) => { const col = ['#e8417a', '#f2c230', '#f07a3a'][Math.floor(r() * 3)]; for (let j = 0; j < 3; j++) b.shape('ico0', V(x + (r() - .5) * .05, y + .012, z + (r() - .5) * .05), V(.012, .01, .012), C(col)); }, .04);
    else if (season === 'verano') { many(nD * 2, 'desert', (x, y, z) => tuft(b, x, y, z, '#8fae4a', .05)); many(Math.ceil(nD * .3), 'desert', (x, y, z) => charco(b, x, y, z, r), .06); }
    else if (season === 'otono') many(Math.ceil(nD * .4), 'desert', (x, y, z) => { b.shape('cyl6', V(x, y, z), V(.007, .03, .007), C('#f4ead8')); b.shape('ico0', V(x, y + .036, z), V(.005, .008, .005), C('#f2c230')); cempasuchil(b, x + .025, y, z + .01, r); }, .05);
    else if (season === 'invierno' && snow >= .4) many(Math.ceil(nD * .8), 'desert', (x, y, z) => montonNieve(b, x, y, z, r), .05);
    else many(Math.ceil(nD * .5), 'desert', rodadora, .05);
  }
  // rancho y hacienda: pacas en otoño (después de la cosecha)
  if (season === 'otono' && (tile.upgrade === 'rancho' || tile.upgrade === 'hacienda'))
    many(2, 'grass', (x, y, z) => b.shape('cyl12', V(x, y + .04, z), V(.045, .09, .045), C('#e8c860'), { rot: E(Math.PI / 2, 0, r() * 3) }), .07);
  // agua: lirio (lluvias), hojas flotando (otoño), neblina (invierno), piedras que asoman (secas)
  if (nW && WY != null) {
    const onW = (n, fn, rad = .05) => { for (let i = 0; i < n; i++) { const p = spot('water', rad, .82); if (p) fn(p[0], WY, p[1]); } };
    const pad = (x, y, z, flor) => { b.shape('cyl12', V(x, y + .003, z), V(.045, .005, .045), C('#6fae5a')); if (flor) b.shape('ico0', V(x + .012, y + .016, z), V(.014, .012, .014), C(flor)); };
    if (season === 'verano') onW(Math.ceil(nW * 1.6), (x, y, z) => { pad(x, y, z, '#a98ad8'); if (r() < .6) pad(x + .05, y, z + .03, r() < .5 ? '#a98ad8' : null); });
    else if (season === 'primavera') onW(Math.ceil(nW * .6), (x, y, z) => pad(x, y, z, '#ffffff'));
    else if (season === 'otono') onW(nW * 4, (x, y, z) => b.shape('box', V(x, y + .004, z), V(.026, .003, .02), C(OTONO[Math.floor(r() * 5)]), { rot: E(0, r() * 3, 0) }), .01);
    else if (season === 'invierno' && nW >= 2) onW(1, (x, y, z) => puff(b, x, y + .05, z, 1.1, '#f1f3f3', r), .1);
    else if (season === 'secas') onW(Math.ceil(nW * .8), (x, y, z) => b.shape('ico0', V(x, y - .005, z), V(.045 + r() * .03, .03, .04), C(r() < .5 ? '#a39a8e' : '#b5a68e'), { rot: E(r(), r(), r()) }), .06);
  }
}
