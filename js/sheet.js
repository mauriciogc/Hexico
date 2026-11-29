// Subventana («hoja»): entra de lado; la isla se sigue viendo.
// Cabecera con título y tache; cuerpo con su propio scroll. Esc o tocar fuera la cierran.
// size: 'narrow' (Vista), 'mid' (Ayuda) o 'wide' (Colección: lista + detalle).
import { CLOSE } from './iconos.js';

const h = (tag, cls, html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };

// modeless: sin velo y la isla se sigue usando (girar, acercar); solo la cierran su tache o Esc
export function openSheet(host, { title, sub = '', size = 'mid', body = '', onClose, modeless = false } = {}) {
  host.querySelectorAll('.sheet-wrap').forEach(w => w._close?.());
  const wrap = h('div', 'sheet-wrap' + (modeless ? ' modeless' : ''));
  const el = h('section', 'sheet ' + size, `
    <header><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button class="sheet-x hx" aria-label="Cerrar">${CLOSE}</button></header>
    <div class="sheet-body">${body}</div>`);
  wrap.appendChild(el); host.appendChild(wrap);
  // que el navegador la acomode primero escondida (fuera de la pantalla): si no, a veces sale de golpe sin deslizarse
  void el.getBoundingClientRect();
  requestAnimationFrame(() => wrap.classList.add('on'));
  const close = () => {
    if (!wrap.isConnected) return;
    removeEventListener('keydown', onKey, true);
    wrap.classList.remove('on');
    setTimeout(() => wrap.remove(), 280);
    onClose?.();
  };
  const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  addEventListener('keydown', onKey, true);
  if (!modeless) wrap.addEventListener('pointerdown', e => { if (e.target === wrap) close(); });
  el.querySelector('.sheet-x').onclick = close;
  wrap._close = close;
  return { el, body: el.querySelector('.sheet-body'), close };
}
