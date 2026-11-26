// Sellos del estado: avance completo de cada tipo de pieza. Se gana el sello al tener TODOS los oficios
// (vistos), todos los rincones (abiertos) o todas las joyas (abiertas) de un estado. Se guardan en
// progreso[estado].sellos; checkSellos devuelve los recién ganados (para presentarlos una vez).
import { resumen, ESPECIALES, basicos } from './especiales.js';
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

// El dibujo: una medalla de hexágono (la forma de todo el juego) con una pieza de verdad adentro: el primer
// oficio, rincón o joya del estado, hecha igual que las miniaturas del mapa. Ganado: banda del color de su tipo.
// Sin ganar: la misma banda en papel, el avance dibujado SOBRE esa orilla y la pieza apagada.

// orilla de afuera empezando arriba a la izquierda (así el avance arranca ahí y va en el sentido del reloj)
const pts = r => { const P = [0, 1, 2, 3, 4, 5].map(i => { const a = (-120 + 60 * i) * Math.PI / 180; return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; }); return P.map(p => p.map(v => v.toFixed(2)).join(',')).join(' '); };
const OUT = pts(46), MID = pts(38), IN = pts(33);
// la pieza de cada sello: clave de miniatura
export function selloPieza(state, id) {
  const E = ESPECIALES[state];
  if (id === 'o') { const b = basicos(state)[0]; return b ? 'b:' + b.id : ''; }
  const x = id === 'r' ? E?.medianos[0] : E?.pro[0];
  return x?.model || '';
}
// small: sin pieza (para los chiquitos de la ficha)
export function selloHTML(state, id, on = true, k = 0, small = false) {
  const S = SELLOS.find(x => x.id === id), key = small ? '' : selloPieza(state, id);
  return `<span class="sello2 t-${id}${on ? ' on' : ' off'}${small ? ' sm' : ''}" style="--c:${S?.color || '#4a3a2a'}">
    <svg viewBox="0 0 100 100"><polygon class="band" points="${OUT}"/>${on ? '' : `<polygon class="prog" points="${OUT}" pathLength="100" stroke-dasharray="${(Math.min(1, k) * 100).toFixed(1)} 100"/>`}<polygon class="mid" points="${MID}"/><polygon class="in" points="${IN}"/></svg>
    ${key ? `<img alt="" data-mini="${key}">` : ''}</span>`;
}
// pone las piezas de verdad en los sellos que haya dentro de «el»
export async function fillSellos(el) {
  const imgs = [...el.querySelectorAll('img[data-mini]')];
  if (!imgs.length) return;
  const { miniatura } = await import('./miniaturas.js');
  for (const im of imgs) { const url = await miniatura(im.dataset.mini); if (url) im.src = url; }
}
// imagen del sello ganado (para la tarjeta «¡Sello nuevo!»): la medalla con su pieza, en un lienzo
export async function selloImagen(state, id, size = 384) {
  const S = SELLOS.find(x => x.id === id), key = selloPieza(state, id);
  const { miniatura } = await import('./miniaturas.js');
  const url = key ? await miniatura(key) : '';
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'), k = size / 100;
  const poly = r => { x.beginPath(); [0, 1, 2, 3, 4, 5].forEach(i => { const a = (-120 + 60 * i) * Math.PI / 180; x[i ? 'lineTo' : 'moveTo']((50 + r * Math.cos(a)) * k, (50 + r * Math.sin(a)) * k); }); x.closePath(); };
  x.lineJoin = 'round';
  poly(46); x.fillStyle = S.color; x.fill(); x.lineWidth = 2.6 * k; x.strokeStyle = '#3a2c1e'; x.stroke();
  poly(38); x.setLineDash([2.2 * k, 2.4 * k]); x.lineWidth = 1.4 * k; x.strokeStyle = 'rgba(255,250,240,.85)'; x.stroke(); x.setLineDash([]);
  poly(33); x.fillStyle = '#fffaf0'; x.fill();
  if (url) { const im = new Image(); im.src = url; await im.decode().catch(() => {}); poly(33); x.lineWidth = 2.2 * k; x.strokeStyle = '#3a2c1e'; x.stroke(); x.save(); x.shadowColor = 'rgba(58,44,30,.25)'; x.shadowOffsetY = 2 * k; x.shadowBlur = 2 * k; x.drawImage(im, 12 * k, 6 * k, 76 * k, 76 * k); x.restore(); }
  else { poly(33); x.lineWidth = 2.2 * k; x.strokeStyle = '#3a2c1e'; x.stroke(); }
  return c.toDataURL('image/png');
}
