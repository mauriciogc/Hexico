// Pantalla de entrada: el mapa de México en hexágonos (un estado por loseta). Tocas un estado y sale su
// tarjeta; los abiertos se juegan. El tutorial es una isla aparte (js/tutorial.js): sale antes de la primera
// isla y se repite desde Ajustes.
// La isla (Three.js) se carga hasta que se juega por primera vez; mientras se ve el mapa, su contenedor
// queda oculto y no se dibuja.
import { ESTADOS } from './estados.js';
import { STATE_RULES } from './engine.js';
import { STAR } from './hud.js';
import * as store from './store.js';
import { ESPECIALES, resumen } from './especiales.js';
import { LOCK, GEAR, CLOSE } from './iconos.js';
import { openSheet } from './sheet.js';
import { sfx } from './sfx.js';

// Por ahora solo CDMX se juega; los demás se ven y dicen «Próximamente».
const OPEN = Object.keys(STATE_RULES);

const progress = () => store.getJSON('progreso', {});

const h = (tag, cls, html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
const hex = (cx, cy, rr) => [...Array(6)].map((_, i) => { const a = Math.PI / 180 * (60 * i - 30); return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`; }).join(' ');
const stars = (n, cls = '') => `<span class="mp-stars ${cls}">${[0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}">${STAR}</i>`).join('')}</span>`;

export function createMap(root, gameEl) {
  root.classList.add('mapa');
  // Arranca solo el mapa (sin ficha): título al centro arriba y el engrane con partidas y ajustes.
  // Al tocar un estado sale su ficha de la derecha; tocarlo otra vez (o el mar, o Esc) la guarda.
  root.innerHTML = `
    <header class="mp-head"><h1>Islas</h1><p>México por estados</p></header>
    <div class="mp-fabs ui-pastel">
      <button class="hud-btn hx gear" data-gear aria-label="Ajustes y partidas" title="Ajustes y partidas">${GEAR}</button>
    </div>
    <div class="mp-board"><svg class="mp-svg" viewBox="22 14 566 436" aria-label="Mapa de México"></svg></div>
    <aside class="mp-card" aria-hidden="true"></aside>`;
  const svg = root.querySelector('.mp-svg'), card = root.querySelector('.mp-card');
  let island = null, loading = false, selected = null;

  // ---------- mapa ----------
  const R = 34, W = Math.sqrt(3) * R;
  // Tierra de un solo color sobre el mar azul; los que se juegan, en verde con su punto. Sin estrellas en el
  // mapa (con 32 estados sería ruido): el avance va en la tarjeta. El escogido sube y lleva un aro de tinta.
  function drawMap() {
    let html = `<text class="sea" x="452" y="190">Golfo de México</text><text class="sea" x="28" y="352">Océano Pacífico</text>`;
    // el escogido al final, para que su aro quede encima
    const order = [...ESTADOS].sort((a, b) => (a[0] === selected) - (b[0] === selected));
    for (const [k, , col, row] of order) {
      const cx = 60 + col * W, cy = 58 + row * R * 1.5, open = OPEN.includes(k);
      html += `<g class="st${open ? ' open' : ' lock'}${k === selected ? ' sel' : ''}" data-k="${k}" tabindex="0" role="button" aria-label="${ESTADOS.find(x => x[0] === k)[1]}">
        <polygon points="${hex(cx, cy + 8, R - 2)}" class="side"/>
        <polygon points="${hex(cx, cy, R - 2)}" class="top"/>
        <polygon points="${hex(cx, cy, R + 3)}" class="ring"/>
        ${open ? `<circle cx="${cx}" cy="${cy + 13}" r="3.2" class="dot"/>` : ''}
        <text x="${cx}" y="${cy + 4}">${k}</text>
      </g>`;
    }
    svg.innerHTML = html;
  }
  // tocar el escogido otra vez, o fuera de los estados, guarda la ficha
  root.querySelector('[data-gear]').onclick = () => showSettings();
  root.querySelector('.mp-board').addEventListener('click', e => { const g = e.target.closest('.st'); if (g) pick(g.dataset.k === selected ? null : g.dataset.k); else if (selected) pick(null); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !root.hidden && selected && !root.querySelector('.sheet-wrap,.mp-intro')) pick(null); });
  svg.addEventListener('keydown', e => { if (e.key === 'Enter') { const g = e.target.closest('.st'); if (g) pick(g.dataset.k === selected ? null : g.dataset.k); } });

  // Portada: las 4 primeras joyas del estado juntas, como una islita (una sola imagen, vista fija), todas a color.
  // Estado cerrado: solo un candado.
  // Portada de un estado cerrado: una islita de hexágonos con los colores de su bioma (en papel, apagada)
  const BIOMA = {
    desierto: ['#e8cf9a', '#d9b26f', '#c9a15a', '#9fb36b'], sierra: ['#9fbf7c', '#6f9a5e', '#c9b38f', '#e9e1d0'],
    costa: ['#a9d3e3', '#e9d9a8', '#9fc47f', '#7fb4cf'], ciudad: ['#e6dac4', '#cdb79a', '#b9c98f', '#d98f6f'],
    selva: ['#7fb26a', '#4f8a5a', '#a9d3c4', '#c9d98f'], valle: ['#b9d48a', '#e8cf7a', '#9fc47f', '#a9d3e3'],
    agave: ['#9fc2b0', '#7fa996', '#e2c98f', '#c9b38f'], caribe: ['#8fd0d8', '#f0e2b6', '#7fb26a', '#5fb0c8'],
  };
  function lockedCover(k) {
    const b = ESTADOS.find(x => x[0] === k)?.[4], C = BIOMA[b] || BIOMA.valle;
    // siete hexágonos (centro y anillo) con su canto, vistos un poco desde arriba
    const R = 30, pos = [[0, 0], [1, 0], [-1, 0], [.5, -1], [-.5, -1], [.5, 1], [-.5, 1]];
    const hex = (x, y) => [0, 1, 2, 3, 4, 5].map(i => { const a = Math.PI / 3 * i + Math.PI / 6; return `${(x + R * Math.cos(a)).toFixed(1)},${(y + R * Math.sin(a) * .62).toFixed(1)}`; }).join(' ');
    const tiles = pos.map(([c, r], i) => ({ x: 200 + c * R * 1.732, y: 78 + r * R * 1.5 * .62, f: C[(i * 3 + k.length) % 4] })).sort((a, b) => a.y - b.y);
    const svg = `<svg viewBox="0 0 400 150" aria-hidden="true">${tiles.map(t => `<polygon points="${hex(t.x, t.y + 9)}" fill="#b9a786"/><polygon points="${hex(t.x, t.y)}" fill="${t.f}" stroke="#7a6545" stroke-width="1.2" stroke-linejoin="round"/>`).join('')}</svg>`;
    return `<div class="mp-cover lock">${svg}<span class="mp-lockb">${LOCK}Cerrada</span></div>`;
  }
  function coverHTML(k, open) {
    if (!open || !ESPECIALES[k]) return lockedCover(k);
    return `<div class="mp-cover joyas" data-k="${k}"></div>`;
  }
  async function fillCover() {
    const el = card.querySelector('.mp-cover.joyas');
    if (!el) return;
    // escaparate: las 4 a color (es lo que antoja jugar el estado), sin candados
    const pro = ESPECIALES[el.dataset.k].pro;
    const { portada } = await import('./miniaturas.js');
    const { url } = await portada(pro.map(j => j.model));
    if (!el.isConnected) return;
    el.insertAdjacentHTML('afterbegin', `<img src="${url}" alt="">`);
    el.classList.add('ready');
  }

  // ---------- tarjeta del estado ----------
  function pick(k) {
    selected = k;
    drawMap();
    root.classList.toggle('has-card', !!k);
    card.setAttribute('aria-hidden', k ? 'false' : 'true');
    if (!k) return;
    const s = ESTADOS.find(x => x[0] === k), open = OPEN.includes(k), p = progress()[k];
    // partida a medias: la que está abierta, o la guardada de otra vez
    const saved = store.getJSON('partida-' + k);
    const midGame = island && island.state === k ? !island.game.over && island.game.placed > 0 : !!saved && !saved.over && saved.placed > 0;
    card.innerHTML = `
      ${coverHTML(k, open)}
      <button class="mp-close" data-close aria-label="Cerrar">${CLOSE}</button>
      <h2>${s[1]}</h2>
      <p>${s[5]}.</p>
      ${open ? `${(() => {
        // récord: el número grande, y las estrellas que sacó esa isla junto a él (así se sabe de qué son)
        const R = resumen(k);
        return R.best ? `<div class="mp-rec"><span class="lbl">Tu mejor isla</span><b>${R.best.toLocaleString('es-MX')}</b><span class="pts">puntos</span>${stars(R.bestStars, 'rec')}</div>`
          : `<div class="mp-rec none"><span class="lbl">Todavía no juegas aquí</span><span class="pts">Cada isla da hasta tres estrellas.</span></div>`;
      })()}
        <button class="mp-btn" data-play>${loading ? 'Cargando…' : midGame ? 'Seguir jugando' : 'Jugar'}</button>
        ${ESPECIALES[k] ? (() => { const R = resumen(k); return `<button class="mp-col" data-col><span class="t">Colección</span><span class="n"><b>${R.have}</b> de ${R.total} piezas</span><span class="bar"><i style="width:${Math.round(100 * R.have / Math.max(1, R.total))}%"></i></span></button>`; })() : ''}
        ${midGame ? '<div class="mp-links"><button class="mp-link" data-new>Empezar otra isla</button></div>' : ''}
`
      : `<div class="mp-rec none mp-shut"><span class="lbl">Isla cerrada por ahora</span><span class="pts">Se abre al ganar estrellas en los estados vecinos. Mientras, juega las islas abiertas (en verde en el mapa).</span></div>`}`;
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
    fillCover();
    card.querySelector('[data-close]').onclick = () => pick(null);
    card.querySelector('[data-play]')?.addEventListener('click', () => play(k, false));
    card.querySelector('[data-new]')?.addEventListener('click', () => play(k, true));
    // la misma Colección que dentro de la isla (se abre sobre el mapa)
    card.querySelector('[data-col]')?.addEventListener('click', () => import('./especiales-panel.js').then(m => m.openEspeciales(root, k)));
  }

  // ---------- jugar ----------
  async function play(k, fresh) {
    if (loading) return;
    // la primera vez: antes de la primera isla, el tutorial (isla de práctica aparte)
    if (!store.get('tutorial')) { playTutorial(); return; }
    if (!island) {
      loading = true; pick(k);
      gameEl.hidden = false; // con tamaño antes de crear el mundo
      const { createIsland } = await import('./island.js');
      await document.fonts.ready;
      // semilla del día: cada día una isla distinta (la misma para todos ese día)
      const d = new Date(), seed = +(`${d.getFullYear()}${d.getMonth() + 1}${d.getDate()}`);
      island = createIsland(gameEl, 'paper', seed, { state: k, onExit: back });
      island.state = k;
      window.I = island;
      loading = false;
      if (fresh) island.another(); // «Isla nueva» con una guardada: se empieza otra
    } else if (fresh || island.game.over) island.another();
    gameEl.hidden = false;
    root.classList.add('out');
    setTimeout(() => { root.hidden = true; }, 350);
  }
  // Tutorial: su propia isla en su propio contenedor; al terminar o saltarlo se cierra del todo y regresa al mapa.
  let tuto = null;
  async function playTutorial() {
    if (loading || tuto) return;
    loading = true;
    const el = h('div', ''); el.id = 'tuto'; document.body.appendChild(el);
    const { createIsland } = await import('./island.js');
    const { TUTORIAL } = await import('./tutorial.js');
    await document.fonts.ready;
    tuto = createIsland(el, 'paper', TUTORIAL.seed, { state: 'CDMX', tutorial: true, onExit: endTutorial });
    window.I = tuto;
    loading = false;
    root.classList.add('out');
    setTimeout(() => { root.hidden = true; }, 350);
  }
  function endTutorial() {
    if (!tuto) return;
    store.set('tutorial', '1'); // saltado con «Mapa» también cuenta como visto
    const t = tuto, el = document.getElementById('tuto'); tuto = null;
    window.I = island;
    root.hidden = false;
    requestAnimationFrame(() => root.classList.remove('out'));
    el.classList.add('out');
    setTimeout(() => { t.destroy(); el.remove(); }, 350);
  }
  function back() {
    root.hidden = false;
    requestAnimationFrame(() => root.classList.remove('out'));
    setTimeout(() => { gameEl.hidden = true; }, 350);
    // si el estado ganó estrellas en esta vuelta, brillan en el mapa
    pick(selected);
  }

  // ---------- ajustes (engrane) ----------
  // Una hoja con dos paneles que se deslizan: «Ajustes» (tu partida, sonido, ayuda) y «Partidas» (cambiar,
  // empezar otra, borrar). El segundo entra de lado con su flecha para regresar.
  const BACK = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const sumText = id => { const m = store.slotSummary(id); return m.states ? `${m.stars} ${m.stars === 1 ? 'estrella' : 'estrellas'} · ${m.pieces} ${m.pieces === 1 ? 'pieza abierta' : 'piezas abiertas'}` : 'Sin jugar todavía'; };
  function showSettings(startOn = 'main') {
    const cur = () => store.slots().find(x => x.id === store.slot()) || { id: store.slot(), name: 'Partida ' + store.slot() };
    const main = () => `
      <section class="set-sec"><h4 class="set-h">Juego</h4>
        <button class="opt" data-go="slots"><div><b>Partidas</b><span>Cuál estás jugando, cambiar a otra o empezar desde cero.</span></div><i class="go"></i></button></section>
      <section class="set-sec"><h4 class="set-h">Sonido</h4>
        <button class="opt" data-snd><div><b>Efectos</b><span>Golpes de loseta, campanitas y fanfarrias.</span></div><i class="sw ${sfx.muted ? '' : 'on'}"></i></button></section>
      <section class="set-sec"><h4 class="set-h">Ayuda</h4>
        <button class="opt" data-intro><div><b>Tutorial</b><span>Una isla de práctica con la guía paso a paso. No toca tus islas ni tu colección.</span></div><i class="go"></i></button></section>`;
    let askDel = null;
    const slotsPane = () => `
      <p class="set-note">Cada partida es un avance completo: sus estrellas, su colección y sus islas. Sirve, por ejemplo, para que cada quien juegue la suya.</p>
      ${store.slots().map(sl => { const on = sl.id === store.slot(); return `
        <div class="slot2${on ? ' cur' : ''}">
          <div class="s-main"><b>${sl.name}</b><span>${sumText(sl.id)}</span></div>
          ${on ? '<em>Jugando</em>' : `<button class="mp-btn sm" data-use="${sl.id}">Jugar esta</button>`}
          <div class="s-del">${askDel === sl.id ? `<span>Se pierde todo su avance.</span><button data-del-no>No</button><button class="bad" data-del-yes="${sl.id}">Sí, borrar</button>` : `<button data-del="${sl.id}">Borrar</button>`}</div>
        </div>`; }).join('')}
      <button class="mp-btn" data-new-slot>Empezar una partida nueva</button>
      <p class="set-note small">La partida de ahora se queda guardada; puedes volver a ella aquí.</p>`;
    const sh = openSheet(root, { title: 'Ajustes', size: 'narrow', body: `<div class="panes"><div class="pane p-main">${main()}</div><div class="pane p-slots">${slotsPane()}</div></div>` });
    const head = sh.el.querySelector('header'), h2 = head.querySelector('h2');
    const back = h('button', 'set-back', BACK); back.setAttribute('aria-label', 'Regresar'); head.prepend(back);
    const panes = sh.body.querySelector('.panes');
    const go = which => { panes.classList.toggle('two', which === 'slots'); head.classList.toggle('sub', which === 'slots'); h2.textContent = which === 'slots' ? 'Partidas' : 'Ajustes'; sh.body.scrollTop = 0; };
    const redrawSlots = () => { sh.body.querySelector('.p-slots').innerHTML = slotsPane(); };
    back.onclick = () => go('main');
    go(startOn);
    sh.body.addEventListener('click', e => {
      const t = e.target;
      if (t.closest('[data-go]')) go('slots');
      if (t.closest('[data-snd]')) { sfx.setMuted(!sfx.muted); sh.body.querySelector('.p-main').innerHTML = main(); }
      if (t.closest('[data-intro]')) { sh.close(); playTutorial(); }
      const u = t.closest('[data-use]'); if (u) { store.useSlot(+u.dataset.use); location.reload(); }
      const d = t.closest('[data-del]'); if (d) { askDel = +d.dataset.del; redrawSlots(); }
      if (t.closest('[data-del-no]')) { askDel = null; redrawSlots(); }
      const y = t.closest('[data-del-yes]'); if (y) { const id = +y.dataset.delYes, was = id === store.slot(); store.deleteSlot(id); if (was) location.reload(); else { askDel = null; redrawSlots(); } }
      if (t.closest('[data-new-slot]')) { store.newSlot(); location.reload(); }
    });
  }
  const showSlots = () => showSettings('slots');

  drawMap();
  // ---------- bienvenida (primera vez): de qué va, por qué México y qué se gana; al final, tutorial o saltar ----------
  const HX = (x, y, fill, extra = '') => `<polygon points="${hex(x, y, 19)}" fill="${fill}" ${extra}/>`;
  const STARP = 'M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.8 6.2 20.1l1.4-6.4L2.7 9.3l6.5-.7z';
  const WELCOME = [
    ['Arma tu isla', 'Pon losetas de seis orillas: pradera, bosque, campo, canal y pueblo. Cuando las orillas coinciden, ganas puntos y la isla crece.',
      `${HX(50, 40, '#9cc283')}${HX(83, 40, '#6f9a5c')}${HX(116, 40, '#e6c35a')}${HX(66, 69, '#8fc0d8')}${HX(99, 69, '#e8c9a8')}${HX(132, 69, '#fffaf0', 'class="ghost"')}`],
    ['Un viaje por México', 'Cada estado es una isla con lo suyo: sus cultivos, sus rincones y sus lugares famosos, como el Ángel o Bellas Artes. Empiezas en la Ciudad de México.',
      `${[[46, 36], [79, 36], [112, 36], [62, 65], [95, 65], [128, 65], [79, 94]].map(([x, y], i) => HX(x, y, i === 4 ? '#bfdc8f' : '#f3ead7')).join('')}<g transform="translate(83 52)" class="st3"><path d="${STARP}"/></g>`],
    ['Junta tu colección', 'Con los puntos ganas oficios; con los encargos, rincones; y con las estrellas abres las joyas del estado. Todo se queda en tu colección.',
      `<g transform="translate(36 30) scale(1.5)" class="st3">${[0, 1, 2].map(i => `<path transform="translate(${i * 22} ${i === 1 ? -4 : 0})" d="${STARP}"/>`).join('')}</g>`],
  ];
  function welcome() {
    const bg = h('div', 'mp-intro'), box = h('div', 'mp-ibox');
    bg.appendChild(box); root.appendChild(bg);
    requestAnimationFrame(() => bg.classList.add('on'));
    let i = 0;
    const close = learn => { store.set('bienvenida', '1'); if (!learn) store.set('tutorial', '1'); bg.classList.remove('on'); setTimeout(() => bg.remove(), 300); if (learn) playTutorial(); };
    const show = () => {
      const [t, txt, pic] = WELCOME[i], last = i === WELCOME.length - 1;
      box.innerHTML = `<svg viewBox="0 0 165 110" class="pic">${pic}</svg><h2>${t}</h2><p>${txt}</p>
        <div class="dots">${WELCOME.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div>
        <button class="mp-btn" data-next>${last ? 'Aprender a jugar' : 'Siguiente'}</button>
        <button class="mp-skip" data-skip>${last ? 'Ya sé jugar' : 'Saltar'}</button>`;
      box.classList.remove('in'); void box.offsetWidth; box.classList.add('in');
      box.querySelector('[data-next]').onclick = () => { if (last) close(true); else { i++; show(); } };
      // «Saltar» lleva a la última (la de escoger); en la última, «Ya sé jugar» se salta el tutorial
      box.querySelector('[data-skip]').onclick = () => { if (last) close(false); else { i = WELCOME.length - 1; show(); } };
    };
    show();
  }
  // (pendiente: la bienvenida se replantea al final; por ahora la primera vez abre directo el tutorial al jugar)
  void welcome;
  // la isla pesa: se va bajando en segundo plano mientras ves el mapa
  setTimeout(() => import('./island.js'), 600);
  return { pick, drawMap };
}
