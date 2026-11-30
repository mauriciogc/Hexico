// Qué estados se juegan (29 nov). Se empieza solo con CDMX; cada estado abierto que junta ABRIR_ESTRELLAS (3)
// estrellas (sumando todas sus islas, también las de reto) da UNA llave, y con ella el jugador escoge qué estado
// abrir, siempre uno que TOQUE por un lado a alguno abierto en el mapa (VECINOS). Orden de apertura guardado en la
// partida («estados-abiertos»); llaves gastadas en «llaves-gastadas» (estado que la dio).
// Modo dev (store.devOn): todos abiertos.
import * as store from './store.js';
import { ESTADOS } from './estados.js';

export const ABRIR_ESTRELLAS = 3;
export const INICIO = 'CDMX';

// vecinos = los que se TOCAN POR UN LADO en el mapa de hexágonos (regla del usuario, 29 nov: no las fronteras
// reales; si en el mapa no se tocan, no son vecinos). Misma fila a una columna, o fila de junto a media columna.
export const VECINOS = {};
for (const [k, , c, r] of ESTADOS) VECINOS[k] = new Set(ESTADOS.filter(([k2, , c2, r2]) => k2 !== k && ((r2 === r && Math.abs(c2 - c) === 1) || (Math.abs(r2 - r) === 1 && Math.abs(c2 - c) === .5))).map(e => e[0]));

const prog = () => store.getJSON('progreso', {});
const starsOf = k => prog()[k]?.starsTotal || 0;

// Modo dev, «Simular mapa»: en vez de todo abierto, la copia arranca con CDMX y en la ficha hay un botón para dar
// las 3 estrellas de un estado (y así ir abriendo vecinos sin jugar). Dura lo que dure el modo dev.
const SIM = 'islas-dev-sim';
export const simOn = () => store.devOn() && globalThis.sessionStorage?.getItem(SIM) === '1';
export function setSim(on) {
  if (on) { sessionStorage.setItem(SIM, '1'); store.setJSON('estados-abiertos', [INICIO]); store.setJSON('llaves-gastadas', []); }
  else sessionStorage.removeItem(SIM);
}

// los abiertos, en el orden en que se abrieron. La primera vez en una partida que ya traía juego: CDMX y los que
// ya se habían jugado (para no perder islas a medias).
export function abiertos() {
  if (store.devOn() && !simOn()) return ESTADOS.map(e => e[0]);
  let L = store.getJSON('estados-abiertos');
  if (!Array.isArray(L)) {
    const p = prog();
    L = [INICIO, ...ESTADOS.map(e => e[0]).filter(k => k !== INICIO && ((p[k]?.played || 0) > 0 || store.get('partida-' + k)))];
    store.setJSON('estados-abiertos', L);
  }
  return L;
}
export const abierto = k => abiertos().includes(k);
export const contiguo = k => [...(VECINOS[k] || [])].some(abierto);

// estados abiertos que ya dieron su llave y no la han gastado
function fuentes() {
  const gast = store.getJSON('llaves-gastadas', []);
  return abiertos().filter(k => starsOf(k) >= ABRIR_ESTRELLAS && !gast.includes(k));
}
export const llaves = () => store.devOn() && !simOn() ? 0 : fuentes().length;
export const puedeAbrir = k => !abierto(k) && contiguo(k) && llaves() > 0;

// abre k gastando una llave (de preferencia la de un vecino suyo)
export function abrir(k) {
  if (!puedeAbrir(k)) return false;
  const F = fuentes(), src = F.find(s => VECINOS[k]?.has(s)) || F[0];
  store.setJSON('llaves-gastadas', [...store.getJSON('llaves-gastadas', []), src]);
  store.setJSON('estados-abiertos', [...abiertos(), k]);
  return true;
}

// para la ficha de un estado cerrado: qué le falta. { kind: 'listo' | 'estrellas' | 'lejos', ... }
export function comoAbrir(k) {
  if (abierto(k)) return null;
  const vec = [...(VECINOS[k] || [])];
  if (!contiguo(k)) return { kind: 'lejos', vecinos: vec };
  if (llaves() > 0) return { kind: 'listo' };
  // el vecino abierto que va más cerca de las 3 estrellas
  const gast = store.getJSON('llaves-gastadas', []);
  const cand = vec.filter(abierto).map(s => ({ k: s, stars: starsOf(s), spent: gast.includes(s) }));
  const best = cand.filter(c => !c.spent).sort((a, b) => b.stars - a.stars)[0];
  return { kind: 'estrellas', best, abiertos: abiertos().filter(s => !gast.includes(s)).map(s => ({ k: s, stars: starsOf(s) })) };
}

// llaves ganadas en total (gastadas o no): para avisar UNA vez por cada llave nueva (store «llaves-vistas»)
export const llavesGanadas = () => store.devOn() && !simOn() ? 0 : abiertos().filter(k => starsOf(k) >= ABRIR_ESTRELLAS).length;
// los que se pueden abrir ahora, primero los vecinos de quien dio la llave
export function candidatos() {
  if (!llaves()) return [];
  const src = fuentes();
  return ESTADOS.map(e => e[0]).filter(k => !abierto(k) && contiguo(k))
    .sort((a, b) => src.some(s => VECINOS[s].has(b)) - src.some(s => VECINOS[s].has(a)));
}
export const fuenteDeLlave = () => fuentes()[0] || null;
