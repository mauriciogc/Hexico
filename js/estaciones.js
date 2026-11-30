// Estaciones del año. Cada loseta toma UNA estación al dibujarse (tile.season) y con ella:
//   capa 1 (aquí, paintSeason): colores de lo MARCADO al dibujar (atributo role del Builder):
//     1 = pasto del piso (pradera, bosque, cerro) · 2 = árbol de hoja y arbustos · 3 = oyamel · 4 = techo
//     5 = planta que no cambia de color (nopal): solo lleva escarcha o nieve
//   capa 2 (estaciones-kit.js): adornos de temporada por terreno (cempasúchil, nochebuenas, charcos…)
//   capa 3 (estaciones-kit.js): cultivos con su versión por estación (brotes, milpa alta, cosecha, rastrojo)
// Lo que no está marcado (nopal, hortalizas, casas, agua, piezas especiales) no cambia de color.
// Sin tile.season la loseta se dibuja como siempre.
import * as THREE from '../vendor/three.module.min.js';

export const ESTACIONES = {
  primavera: { name: 'Primavera', terreno: 'grass' },
  verano: { name: 'Lluvias', terreno: 'water' },
  otono: { name: 'Otoño', terreno: 'field' },
  invierno: { name: 'Invierno', terreno: 'forest' },
  secas: { name: 'Secas', terreno: 'town' },
};
export const SEASON_IDS = Object.keys(ESTACIONES);
// Orden de las zonas alrededor de la isla (0° = atrás de la vista inicial). Sur tropical: secas en vez de invierno.
export const ZONAS = {
  default: ['primavera', 'verano', 'otono', 'invierno'],
  tropical: ['primavera', 'verano', 'otono', 'secas'],
};

// Las zonas y la estación de cada celda se calculan en engine.js (la misma cuenta para reglas y dibujo).
export { zonas, toda, seasonPick } from './engine.js';
import { seasonPick } from './engine.js';
// función por celda para world.setSeason: at(x, z) → pesos
export const celdas = at => at ? (q, r) => seasonPick(at, q, r) : null;

// ---------- capa 1: colores de lo marcado ----------
const C = s => new THREE.Color(s);
const P = {
  jaca: [C('#8f74d0'), C('#a58ae0'), C('#9a7fd6')], rosa: C('#e99abb'), tierno: C('#a3d46a'),
  otono: [C('#e0892e'), C('#c9502f'), C('#e9b935'), C('#d06a2a'), C('#a8405a')], pastoOtono: C('#9aa04e'),
  pelon: C('#8e7f6c'), invHoja: C('#5f7f6e'), pastoInv: C('#a7ad8e'), nieve: C('#f3f6fa'),
  paja: C('#d4bd78'), seco: C('#a08d6e'), olivo: C('#a9a565'), lluvia: C('#6faa4a'),
};
const hsl = { h: 0, s: 0, l: 0 };
const isGreen = c => { c.getHSL(hsl); return hsl.h > .15 && hsl.h < .55 && hsl.s > .12; };
function vnoise(x, z) {
  const h = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = h(xi, zi), b = h(xi + 1, zi), c = h(xi, zi + 1), d = h(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const T1 = new THREE.Color();
function paint(season, c, role, k, x, z, ny, snow) {
  const leaf = (role === 2 || role === 3) && isGreen(c); // el tronco no es verde: no cambia
  c.getHSL(hsl); const L = hsl.l;
  // pone otro color conservando la luz de cada parte (las bolitas de la copa no son del mismo tono)
  const put = (col, amt = 1) => { T1.copy(col).getHSL(hsl); T1.setHSL(hsl.h, hsl.s, Math.min(.85, hsl.l * (.55 + .45 * L / .45))); c.lerp(T1, amt); };
  // 6 = planta siempre verde (palmera, mangle, seto, nenúfar… y todo lo verde que no traía marca): no se pela ni
  // se pinta de otoño, solo cambia el tono: tierno en primavera, más vivo con lluvias, opaco en invierno, olivo en secas
  if (role === 6) {
    if (season === 'primavera') put(P.tierno, .15);
    else if (season === 'verano') { c.getHSL(hsl); c.setHSL(hsl.h + .01, Math.min(1, hsl.s * 1.12), hsl.l * .93); }
    else if (season === 'otono') put(P.pastoOtono, .22);
    else if (season === 'invierno') { c.getHSL(hsl); c.setHSL(hsl.h, hsl.s * .62, hsl.l * .9); if (snow > 0 && ny > .5) c.lerp(P.nieve, Math.min(.6, snow * .9 * (ny - .5) / .5)); }
    else if (season === 'secas') put(P.olivo, .4);
    return;
  }
  if (season === 'primavera') {
    if (role === 2 && leaf) { if (k < .22) put(P.jaca[Math.floor(k * 13.6) % 3]); else if (k < .32) put(P.rosa); else put(P.tierno, .35); }
    else if (role === 1) put(P.tierno, .3);
    else if (leaf) put(P.tierno, .15);
  } else if (season === 'verano') {
    if (role === 1) put(P.lluvia, .35);
    if (role === 1 || leaf) { c.getHSL(hsl); c.setHSL(hsl.h + .01, Math.min(1, hsl.s * 1.15), hsl.l * .9); }
    if (role === 4 && ny > .3) c.multiplyScalar(.8); // techos mojados
  } else if (season === 'otono') {
    if (role === 2 && leaf) { if (k < .82) put(P.otono[Math.floor(k / .82 * 5) % 5], .9); }
    else if (role === 1) put(P.pastoOtono, .45);
  } else if (season === 'invierno') {
    if (role === 2 && leaf) put(k < .45 ? P.pelon : P.invHoja, .8);
    else if (role === 3) { c.getHSL(hsl); c.setHSL(hsl.h, hsl.s * .75, hsl.l * .92); }
    else if (role === 1) put(P.pastoInv, .6);
    if (snow > 0) {
      if ((role === 2 || role === 3) && ny > .25) c.lerp(P.nieve, Math.min(1, snow * 1.6 * (ny - .25) / .75 + snow * .25));
      else if (role === 4 && ny > .3) c.lerp(P.nieve, Math.min(1, .25 + snow * 1.4));
      else if (role === 5 && ny > .4) c.lerp(P.nieve, Math.min(.9, snow * 1.2));
      else if (role === 1) { const n = vnoise(x * 3.2, z * 3.2); if (n > 1 - snow) c.lerp(P.nieve, Math.min(.85, (n - (1 - snow)) * 5)); }
    }
  } else if (season === 'secas') {
    if (role === 2 && leaf) put(k < .45 ? P.seco : P.olivo, .8);
    else if (role === 1) put(P.paja, .6);
  }
}
// Pinta lo marcado: posiciones, normales, colores y marcas en arreglos planos. ox/oz: desfase para el ruido de la escarcha.
function paintArrays(Pa, Na, Ca, Ra, season, snow, ox, oz) {
  const c = new THREE.Color();
  for (let i = 0; i < Ra.length; i++) {
    const r = Ra[i]; if (!r) continue;
    const role = Math.floor(r), k = r - role;
    c.setRGB(Ca[i * 3], Ca[i * 3 + 1], Ca[i * 3 + 2]);
    paint(season, c, role, k, Pa[i * 3] + ox, Pa[i * 3 + 2] + oz, Na[i * 3 + 1], snow);
    Ca[i * 3] = c.r; Ca[i * 3 + 1] = c.g; Ca[i * 3 + 2] = c.b;
  }
}
// en el Builder, antes de build() (losetas). Usa la posición de la loseta en el MUNDO (tile.wx, wz y su giro wr) para que la
// escarcha siga de una loseta a la otra, y cerca de cada orilla mezcla el color con la estación de la vecina (tile.nbs, en
// el orden propio de la loseta): en la orilla queda mitad y mitad, así el cambio de estación no se ve cortado.
const SEC = Math.PI / 3, APO = Math.sqrt(3) / 2, BLEND = .42;
export function paintSeason(b, tile) {
  const season = tile.season; if (!season) return;
  const snow = tile.snow ?? .25, nbs = tile.nbs || [], s = tile.gap || 1;
  const cr = Math.cos(tile.wr || 0), sr = Math.sin(tile.wr || 0), wx = tile.wx || 0, wz = tile.wz || 0;
  const c = new THREE.Color(), c2 = new THREE.Color();
  for (let i = 0; i < b.a.length; i++) {
    const r = b.a[i]; if (!r) continue;
    const role = Math.floor(r), k = r - role, lx = b.p[i * 3], lz = b.p[i * 3 + 2], ny = b.n[i * 3 + 1];
    const x = wx + lx * cr + lz * sr, z = wz - lx * sr + lz * cr;
    c.setRGB(b.c[i * 3], b.c[i * 3 + 1], b.c[i * 3 + 2]); c2.copy(c);
    paint(season, c, role, k, x, z, ny, snow);
    // ¿la vecina de este lado es de otra estación? cerca de la orilla, mitad y mitad
    let e = Math.floor(Math.atan2(lz, lx) / SEC); e = ((e % 6) + 6) % 6;
    const ns = nbs[e];
    if (ns && ns !== season) {
      const d = APO * s - (lx * Math.cos((e + .5) * SEC) + lz * Math.sin((e + .5) * SEC));
      const t = Math.max(0, Math.min(1, d / BLEND)), w = .5 * (1 - t * t * (3 - 2 * t));
      if (w > .002) { paint(ns, c2, role, k, x, z, ny, snow); c.lerp(c2, w); }
    }
    b.c[i * 3] = c.r; b.c[i * 3 + 1] = c.g; b.c[i * 3 + 2] = c.b;
  }
}
// en un modelo ya armado (rincones y joyas: sus árboles, techos y piso están marcados). Guarda el color de
// siempre (color0) para poder cambiar de estación o quitarla.
export function paintObject(obj, season, snow = .25) {
  obj.traverse(o => {
    const g = o.geometry; if (!o.isMesh || !g?.attributes.aSeason || !g.attributes.color) return;
    const col = g.attributes.color;
    if (!g.userData.color0) g.userData.color0 = col.array.slice();
    col.array.set(g.userData.color0);
    if (season) paintArrays(g.attributes.position.array, g.attributes.normal.array, col.array, g.attributes.aSeason.array, season, snow, 0, 0);
    col.needsUpdate = true;
  });
}
// tinte del agua por estación (multiplica el color del agua)
const WATER = { secas: '#ddd2b2', invierno: '#e2eaef', otono: '#f4f0e2' };
export const waterTint = season => WATER[season] || null;

// Tierra de los cultivos por estación (sin dato, la de siempre). Campo: el color pintado ES el trigo.
const SOIL = {
  campo: { primavera: ['#a9c45c', '#93ad4c', '#bcd06a', '#9fbe58'], verano: ['#bcc25a', '#a3a94a', '#cfd06a', '#d9c860'], invierno: ['#a8865e', '#8f7050', '#b89670', '#9c7c58'], secas: ['#cfb57a', '#b89c62', '#d9c48c', '#c4aa70'] },
  milpa: { primavera: ['#a88a5a', '#8f744a'], invierno: ['#b49a6e', '#9c8458'], secas: ['#c2a878', '#a89060'] },
  // huerta: pasto entre los árboles en primavera y lluvias, hojarasca en otoño, tierra seca en invierno y secas
  huerta: { primavera: ['#9fb05a', '#86964a'], verano: ['#8faa52', '#7a9244'], otono: ['#b08a52', '#957444'], invierno: ['#a89070', '#8f7a5c'], secas: ['#c2a878', '#a89060'] },
};
// [tierra, lado, mancha 1, mancha 2] o null
export const seasonSoil = (crop, season) => SOIL[crop]?.[season] || null;
