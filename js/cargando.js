// Pantalla de carga global: una flor de 7 losetas que salen una por una.
// Solo anima transform y opacity (las mueve la tarjeta de video), así sigue moviéndose
// aunque el juego esté ocupado armando la isla. index.html trae la misma marca para el arranque.
import { TERRAIN_COLOR as C } from './iconos.js';

const ORDEN = ['town', 'grass', 'forest', 'field', 'water', 'grass', 'field'];
// flor de hexágonos de punta: centro y sus 6 vecinas
const S = 17, W = S * Math.sqrt(3);
const POS = [[0, 0], [W, 0], [W / 2, 1.5 * S], [-W / 2, 1.5 * S], [-W, 0], [-W / 2, -1.5 * S], [W / 2, -1.5 * S]];

export function cargandoHTML(texto) {
  const hex = POS.map(([x, y], i) => `<i style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px"><b style="background:${C[ORDEN[i]]};animation-delay:${i * 90}ms"></b></i>`).join('');
  return `<div class="cg-flor" aria-hidden="true">${hex}</div><p class="cg-txt"></p>`;
}

function el() {
  let e = document.getElementById('cargando');
  if (!e) {
    e = document.createElement('div');
    e.id = 'cargando'; e.className = 'cargando';
    e.setAttribute('role', 'status');
    e.innerHTML = cargandoHTML();
    document.body.appendChild(e);
  }
  return e;
}
const cuadro = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

// Muestra la pantalla y espera a que ya esté pintada antes de seguir con lo pesado.
export async function mostrarCarga(texto = 'Cargando') {
  const e = el();
  e.querySelector('.cg-txt').textContent = texto;
  e.hidden = false;
  e.classList.remove('out');
  await cuadro();
}

// Espera unos cuadros (el primero de una isla compila sus materiales) y se desvanece.
export async function ocultarCarga() {
  const e = document.getElementById('cargando');
  if (!e || e.hidden) return;
  await cuadro(); await cuadro();
  e.classList.add('out');
  setTimeout(() => { if (e.classList.contains('out')) e.hidden = true; }, 400);
}
