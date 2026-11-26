// Sellos del estado: avance completo de cada tipo de pieza. Se gana el sello al tener TODOS los oficios
// (vistos), todos los rincones (abiertos) o todas las joyas (abiertas) de un estado. Se guardan en
// progreso[estado].sellos; checkSellos devuelve los recién ganados (para presentarlos una vez).
import { resumen } from './especiales.js';
import * as store from './store.js';

export const SELLOS = [
  { id: 'o', key: 'oficios', name: 'Sello de Oficios', color: '#6f8f5a', text: n => `Ya salieron los ${n} oficios del estado.` },
  { id: 'r', key: 'rincones', name: 'Sello de Rincones', color: '#d9982f', text: n => `Abriste los ${n} rincones del estado.` },
  { id: 'j', key: 'joyas', name: 'Sello de Joyas', color: '#a33d7c', text: n => `Abriste las ${n} joyas del estado.` },
];

// lo que va de cada sello: { id, name, have, total, done }
export function sellosDe(state) {
  const R = resumen(state);
  return SELLOS.map(S => { const o = R[S.key]; return { ...S, have: o.have, total: o.total, done: o.total > 0 && o.have >= o.total }; });
}

export function checkSellos(state) {
  const all = store.getJSON('progreso', {}), p = all[state] || {}, had = new Set(p.sellos || []);
  const fresh = sellosDe(state).filter(s => s.done && !had.has(s.id));
  if (fresh.length) { all[state] = { ...p, sellos: [...had, ...fresh.map(s => s.id)] }; store.setJSON('progreso', all); }
  return fresh;
}

// El dibujo: sello de goma con orilla ondulada, aro punteado y su figura al centro (casita = oficio,
// portal = rincón, gema = joya). Sin ganar: solo el contorno y un arco con lo que va.
const GLYPH = {
  o: '<path d="M38 52V40l12-10 12 10v12z" fill="#fffaf0" stroke="#3a2c1e" stroke-width="2.6" stroke-linejoin="round"/><path d="M46 52v-7h8v7" fill="none" stroke="#3a2c1e" stroke-width="2.6" stroke-linejoin="round"/><path d="M35 41l15-13 15 13" fill="none" stroke="#3a2c1e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  r: '<path d="M36 58V42a14 14 0 0 1 28 0v16z" fill="#fffaf0" stroke="#3a2c1e" stroke-width="2.6" stroke-linejoin="round"/><path d="M43 58V45a7 7 0 0 1 14 0v13" fill="none" stroke="#3a2c1e" stroke-width="2.6"/><path d="M32 58h36" stroke="#3a2c1e" stroke-width="3" stroke-linecap="round"/>',
  j: '<path d="M38 36h24l7 9-19 20-19-20z" fill="#fffaf0" stroke="#3a2c1e" stroke-width="2.6" stroke-linejoin="round"/><path d="M31 45h38M44 36l-3 9 9 20 9-20-3-9" fill="none" stroke="#3a2c1e" stroke-width="2" stroke-linejoin="round"/>',
};
export function selloSVG(id, on = true, k = 0) {
  const S = SELLOS.find(x => x.id === id), c = S?.color || '#4a3a2a';
  // orilla ondulada: 20 ondas alrededor
  let d = '';
  for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI * 2, r = 44 + Math.cos(a * 20) * 2.6; d += (i ? 'L' : 'M') + (50 + r * Math.cos(a)).toFixed(2) + ' ' + (50 + r * Math.sin(a)).toFixed(2); }
  if (!on) {
    const C = 2 * Math.PI * 40;
    return `<svg viewBox="0 0 100 100" class="sello off"><path d="${d}Z" fill="#f6eedd" stroke="#cbb691" stroke-width="2" stroke-dasharray="4 3"/>
      <circle cx="50" cy="50" r="40" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(C * Math.min(1, k)).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)" opacity=".75"/>
      <g opacity=".35">${GLYPH[id] || ''}</g></svg>`;
  }
  return `<svg viewBox="0 0 100 100" class="sello on"><path d="${d}Z" fill="${c}" stroke="#3a2c1e" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="50" cy="50" r="35" fill="none" stroke="#fffaf0" stroke-width="2" stroke-dasharray="3 3.2" opacity=".85"/>
    <circle cx="50" cy="50" r="29" fill="${c}" stroke="#3a2c1e" stroke-width="2"/>${GLYPH[id] || ''}</svg>`;
}
export const selloURL = id => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(selloSVG(id).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
