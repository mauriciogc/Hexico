// Íconos propios (SVG, un solo trazo de tinta y relleno plano). Nada de emojis ni íconos del sistema.
// Terrenos: para encargos (etiqueta con ícono y número) y listas.
const W = (body, vb = '0 0 24 24') => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;
const INK = 'stroke="#4a3a2a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';

// Terreno: una losetita del color del terreno con su dibujo en blanco (se lee igual de chico que de grande).
const HEX = (fill, glyph) => W(`<polygon points="6.5,2.5 17.5,2.5 23,12 17.5,21.5 6.5,21.5 1,12" fill="${fill}" stroke="#4a3a2a" stroke-width="1.5" stroke-linejoin="round"/>${glyph}`);
const G = 'fill="none" stroke="#fffaf0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
export const TERRAIN_COLOR = { grass: '#8cbf5a', forest: '#3f7a4e', field: '#d9a93a', water: '#4b9cc4', town: '#c8553d', beach: '#e0b864', jungle: '#2f8a52', desert: '#c98a4a' };
export const TERRAIN_ICON = {
  grass: HEX(TERRAIN_COLOR.grass, `<path d="M8 16c0-3 1-5 3-6M12 16c0-3.5.3-6 1-8M16 16c0-2.5-.8-4.5-2.4-5.8" ${G}/>`),
  forest: HEX(TERRAIN_COLOR.forest, `<path d="M12 6l4 5.5h-2l3 4.5H7l3-4.5H8z" fill="#fffaf0"/><path d="M12 16v2.5" ${G}/>`),
  field: HEX(TERRAIN_COLOR.field, `<path d="M12 18.5V8M12 9.5l-2.6-2M12 9.5l2.6-2M12 12.5l-2.6-2M12 12.5l2.6-2M12 15.5l-2.6-2M12 15.5l2.6-2" ${G}/>`),
  water: HEX(TERRAIN_COLOR.water, `<path d="M6.5 10.5c1.8-1.6 3.7-1.6 5.5 0s3.7 1.6 5.5 0M6.5 14.5c1.8-1.6 3.7-1.6 5.5 0s3.7 1.6 5.5 0" ${G}/>`),
  town: HEX(TERRAIN_COLOR.town, `<path d="M7.5 12.3L12 8l4.5 4.3M8.8 11.3v5.7h6.4v-5.7" ${G}/>`),
  sea: HEX('#2f74b0', `<path d="M6.5 9.5c1.8-1.6 3.7-1.6 5.5 0s3.7 1.6 5.5 0M6.5 13c1.8-1.6 3.7-1.6 5.5 0s3.7 1.6 5.5 0M6.5 16.5c1.8-1.6 3.7-1.6 5.5 0s3.7 1.6 5.5 0" ${G}/>`),
  // selva: una hoja grande con su nervio
  jungle: HEX(TERRAIN_COLOR.jungle, `<path d="M7.5 16.5C7.5 10.5 11 7 17 6.8c.2 6-3.3 9.7-9.5 9.7z" fill="#fffaf0"/><path d="M7.5 16.5l6.5-6.5" fill="none" stroke="${TERRAIN_COLOR.jungle}" stroke-width="1.4" stroke-linecap="round"/>`),
  // desierto: un sahuaro
  desert: HEX(TERRAIN_COLOR.desert, `<path d="M12 18.5V6.5M12 13H9.2V9.8M12 11h2.8V8.2" ${G}/>`),
  beach: HEX(TERRAIN_COLOR.beach, `<circle cx="14.5" cy="9.5" r="2.2" fill="#fffaf0"/><path d="M6.5 15.5c1.8-1.6 3.7-1.6 5.5 0s3.7 1.6 5.5 0" ${G}/>`),
};
export const CHECK = W('<path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>');
export const LOCK = W('<rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="#4a3a2a"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none" stroke="#4a3a2a" stroke-width="2.4"/><circle cx="12" cy="15.5" r="1.6" fill="#fffaf0"/>');
export const REDO = W('<path d="M15 14l5-5-5-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 9H10a6 6 0 0 0 0 12h3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>');
export const CLOSE = W('<path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>');
// engrane: rueda con 8 dientes redondeados y su hoyo
export const GEAR = W(`<path d="${(() => { const P = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; for (const [da, rr] of [[-.24, 7.2], [-.15, 9.6], [.15, 9.6], [.24, 7.2]]) P.push([12 + rr * Math.cos(a + da), 12 + rr * Math.sin(a + da)]); } return 'M' + P.map(p => p.map(v => v.toFixed(2)).join(' ')).join('L') + 'Z'; })()}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/>`);

// isla libre: tres losetas juntas (armar con losetas a tu gusto; elegido el 11 dic entre cuatro propuestas)
export const LIBRE = W((() => { const hx = (cx, cy, r) => [...Array(6)].map((_, i) => { const a = Math.PI / 3 * i; return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`; }).join(' ');
  return [[8, 8.6], [15.3, 12.8], [8, 17]].map(([x, y]) => `<polygon points="${hx(x, y, 4.2)}" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>`).join(''); })());

// libro abierto (tutorial): dos hojas con su lomo
// casa clásica (regresar al mapa, el «inicio» del juego)
export const HELP = W('<path d="M8.8 9.2a3.3 3.3 0 1 1 4.6 3c-.9.4-1.4 1.1-1.4 2v.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="18.2" r="1.45" fill="currentColor"/>');
export const HOME = W('<path d="M3.5 11.5L12 4l8.5 7.5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 10v9.5h4.5V15h3v4.5H18V10" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>');
export const BOOK = W('<path d="M12 6.5C10 5 7.2 4.6 4 5v13c3.2-.4 6 0 8 1.5 2-1.5 4.8-1.9 8-1.5V5c-3.2-.4-6 0-8 1.5z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 6.5v13" fill="none" stroke="currentColor" stroke-width="2.2"/>');
// globito de diálogo (mensajes de la isla)
export const BUBBLE = W('<path d="M5 5.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-4.5 3.5V17.5H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 10.5h8M8 13.5h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>');

// Bitácora de la isla: cada mensaje con su losetita de color (mismo dibujo que los terrenos)
const MSG_G = {
  logro: ['#e2a92e', '<path d="M12 6.3l1.8 3.7 4 .5-3 2.8.8 4-3.6-2-3.6 2 .8-4-3-2.8 4-.5z" fill="#fffaf0"/>'],
  reto: ['#e2a92e', `<path d="M7.5 12.5l3 3 6-6.5" ${G}/>`],
  estrella: ['#d98e1f', '<path d="M12 6.3l1.8 3.7 4 .5-3 2.8.8 4-3.6-2-3.6 2 .8-4-3-2.8 4-.5z" fill="#fffaf0"/>'],
  aviso: ['#b4472f', `<path d="M12 7v6" ${G}/><circle cx="12" cy="16.6" r="1.3" fill="#fffaf0"/>`],
  evo: ['#e2a92e', `<path d="M8 14l4-4 4 4" ${G}/>`],
  oficio: ['#6f9f72', `<path d="M7.5 17V11l4.5-3.5 4.5 3.5v6M10.5 17v-3h3v3" ${G}/>`],
  rincon: ['#8a6bb5', `<path d="M7.5 17v-5.5a4.5 4.5 0 0 1 9 0V17M7 17h10" ${G}/>`],
  joya: ['#a8497f', `<path d="M8.5 9.5h7l2 2.5-5.5 6-5.5-6z" ${G}/>`],
  monton: ['#8b7a5e', `<path d="M7 15l5 2.5 5-2.5M7 12l5 2.5 5-2.5M12 6.5L7 9l5 2.5L17 9z" ${G}/>`],
  info: ['#9a8a6e', `<circle cx="12" cy="12" r="1.6" fill="#fffaf0"/>`],
};
export const MSG_ICON = Object.fromEntries(Object.entries(MSG_G).map(([k, [c, g]]) => [k, HEX(c, g)]));
