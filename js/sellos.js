// Sellos del estado: avance completo de cada tipo de pieza. Se gana el sello al tener TODOS los oficios
// (vistos), todos los rincones (abiertos) o todas las joyas (abiertas) de un estado. Se guardan en
// progreso[estado].sellos; checkSellos devuelve los recién ganados (para presentarlos una vez).
import { resumen, ESPECIALES, basicos } from './especiales.js';
import * as store from './store.js';

export const SELLOS = [
  { id: 'o', key: 'oficios', name: 'Sello de Oficios', color: '#6f8f5a', ink: '#435d33', text: n => `Ya salieron los ${n} oficios del estado.` },
  { id: 'r', key: 'rincones', name: 'Sello de Rincones', color: '#d9982f', ink: '#9a6414', text: n => `Abriste los ${n} rincones del estado.` },
  { id: 'j', key: 'joyas', name: 'Sello de Joyas', color: '#a33d7c', ink: '#6a1f4f', text: n => `Abriste las ${n} joyas del estado.` },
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

// El dibujo: una losetita de hexágono del color de su tipo (como las de la bitácora y la Ayuda). Sin ganar,
// la misma losetita en papel. Nada encima.
const HEXP = '6,3 18,3 23,12 18,21 6,21 1,12';
// (la firma se queda igual que antes para no tocar a quien la usa; state, k y small ya no cambian nada)
export function selloHTML(state, id, on = true) {
  const S = SELLOS.find(x => x.id === id);
  return `<svg class="sello3${on ? ' on' : ''}" viewBox="0 0 24 24"><polygon points="${HEXP}" fill="${on ? S?.color : '#f1e8d6'}" stroke="${on ? S?.ink : '#cbb691'}" stroke-width="1.2" stroke-linejoin="round"${on ? ` style="filter:drop-shadow(0 1.5px 0 ${S?.ink}40)"` : ''}/></svg>`;
}
export const fillSellos = () => {};
// imagen para la tarjeta «¡Sello nuevo!»: la misma losetita, grande
export async function selloImagen(state, id) {
  const S = SELLOS.find(x => x.id === id);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 26 26" width="384" height="384"><polygon points="${HEXP}" fill="${S.color}" stroke="${S.ink}" stroke-width="1" stroke-linejoin="round"/></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
