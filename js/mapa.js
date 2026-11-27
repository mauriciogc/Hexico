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
import { sellosDe, selloHTML, fillSellos } from './sellos.js';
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
  // Portada de un estado cerrado: vacía, solo con su sello
  const lockedCover = () => `<div class="mp-cover lock"><span class="mp-lockb">${LOCK}Cerrada</span></div>`;
  function coverHTML(k, open) {
    if (!open || !ESPECIALES[k]) return lockedCover();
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
        ${ESPECIALES[k] ? (() => { const R = resumen(k), SL = sellosDe(k); return `<button class="mp-col" data-col><span class="t">Colección</span><span class="sls">${SL.map(x => `<i title="${x.name}${x.done ? '' : ` · ${x.have} de ${x.total}`}">${selloHTML(k, x.id, x.done, x.have / Math.max(1, x.total), true)}</i>`).join('')}</span><span class="n"><b>${R.have}</b> de ${R.total} piezas</span><span class="bar"><i style="width:${Math.round(100 * R.have / Math.max(1, R.total))}%"></i></span></button>`; })() : ''}
        ${(() => { const F = store.getJSON('isla-guardada-' + k); return F ? `<button class="mp-fav" data-fav><img src="${F.postal}" alt=""><span><b>Tu isla guardada</b><small>${(F.score || 0).toLocaleString('es-MX')} puntos · ${F.placed} losetas</small></span><em>Verla</em></button>` : ''; })()}
        ${midGame ? '<div class="mp-links"><button class="mp-link" data-new>Empezar otra isla</button></div>' : ''}
`
      : `<div class="mp-rec none mp-shut"><span class="lbl">Isla cerrada por ahora</span><span class="pts">Se abre al ganar estrellas en los estados vecinos. Mientras, juega las islas abiertas (en verde en el mapa).</span></div>`}`;
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
    fillCover();
    card.querySelector('[data-close]').onclick = () => pick(null);
    card.querySelector('[data-play]')?.addEventListener('click', () => play(k, false));
    card.querySelector('[data-new]')?.addEventListener('click', () => play(k, true));
    card.querySelector('[data-fav]')?.addEventListener('click', () => viewSaved(k));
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
  // Ver la isla guardada de un estado: en su propio contenedor (no toca la partida); al salir se destruye
  let vista = null;
  async function viewSaved(k) {
    const F = store.getJSON('isla-guardada-' + k);
    if (!F || loading || vista) return;
    loading = true;
    const el = h('div', ''); el.id = 'vista'; document.body.appendChild(el);
    const { createIsland } = await import('./island.js');
    await document.fonts.ready;
    const close = () => { if (!vista) return; const v = vista; vista = null; window.I = island; root.hidden = false; requestAnimationFrame(() => root.classList.remove('out')); el.classList.add('out'); setTimeout(() => { v.destroy(); el.remove(); }, 350); };
    vista = createIsland(el, 'paper', F.data.seed, { state: k, view: F.data, onExit: close });
    window.I = vista;
    loading = false;
    root.classList.add('out');
    setTimeout(() => { root.hidden = true; }, 350);
  }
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
  // Ventana completa como la Ayuda y la Colección: menú a la izquierda (Tu partida, Partidas, Sonido, Tutorial)
  // y cada página con secciones de línea, sin tarjetas.
  const sumText = id => { const m = store.slotSummary(id); return m.played ? `${m.stars} ${m.stars === 1 ? 'estrella juntada' : 'estrellas juntadas'} · ${m.played} ${m.played === 1 ? 'isla jugada' : 'islas jugadas'}` : 'Sin jugar todavía'; };
  function showSettings(startOn = 'partida') {
    const cur = () => store.slots().find(x => x.id === store.slot()) || { id: store.slot(), name: 'Partida ' + store.slot() };
    let askDel = null;
    const fmt = n => (n || 0).toLocaleString('es-MX');
    const pages = {
      partida: ['Tu partida', () => {
        const st = OPEN.filter(k => ESPECIALES[k]).map(k => ({ k, name: ESTADOS.find(x => x[0] === k)?.[1] || k, R: resumen(k), SL: sellosDe(k) }));
        const tot = st.reduce((a, x) => ({ stars: a.stars + x.R.stars, have: a.have + x.R.have, total: a.total + x.R.total, played: a.played + x.R.played, tiles: a.tiles + x.R.tiles, sellos: a.sellos + x.SL.filter(y => y.done).length, retos: a.retos + x.R.retos }), { stars: 0, have: 0, total: 0, played: 0, tiles: 0, sellos: 0, retos: 0 });
        const n = (v, l) => `<div><b>${fmt(v)}</b><span>${l}</span></div>`;
        return `<p class="set-lead">Estás jugando <b>${cur().name}</b>.</p>
          <div class="cd-nums set-nums">${n(tot.stars, 'estrellas juntadas')}${n(tot.have, `piezas abiertas de ${fmt(tot.total)}`)}${n(tot.sellos, 'sellos')}${n(tot.played, 'islas jugadas')}${n(tot.tiles, 'losetas puestas')}${n(tot.retos, 'retos cumplidos')}</div>
          <h4>Por estado</h4>
          <ul class="set-states">${st.map(x => `<li><div class="nm"><b>${x.name}</b><span>${x.R.best ? `Mejor isla: ${fmt(x.R.best)} puntos` : 'Sin jugar todavía'}</span></div>
            <span class="sls">${x.SL.map(y => `<i title="${y.name}">${selloHTML(x.k, y.id, y.done, y.have / Math.max(1, y.total), true)}</i>`).join('')}</span>
            <span class="st">${STAR}<b>${x.R.stars}</b></span><button class="go-link" data-col="${x.k}">Colección</button></li>`).join('')}</ul>`;
      }],
      partidas: ['Partidas', () => `<p class="set-lead">Cada partida es un avance completo: sus estrellas, su colección y sus islas. Sirve, por ejemplo, para que cada quien juegue la suya.</p>
        <ul class="set-slots">${store.slots().map(sl => { const on = sl.id === store.slot(); return `<li class="${on ? 'cur' : ''}">
          <div class="nm"><b>${sl.name}</b><span>${sumText(sl.id)}</span></div>
          ${on ? '<em>Jugando ahora</em>' : `<button class="go-link" data-use="${sl.id}">Jugar esta</button>`}
          <div class="del">${askDel === sl.id ? `<span>Se pierde todo su avance.</span><button class="go-link" data-del-no>No</button><button class="go-link bad" data-del-yes="${sl.id}">Sí, borrar</button>` : `<button class="go-link quiet" data-del="${sl.id}">Borrar</button>`}</div></li>`; }).join('')}</ul>
        <div class="set-act"><button class="mp-btn" data-new-slot>Empezar una partida nueva</button><p>La partida de ahora se queda guardada; puedes volver a ella aquí.</p></div>`],
      config: ['Configuración', () => {
        // lo general (vale para todas las islas); dentro de la isla, «Vista» cambia lo mismo
        const on = (k, def) => (localStorage.getItem(k) ?? def) === '1';
        const sw = (attr, t, d, v) => `<button class="opt big" ${attr}><div><b>${t}</b><span>${d}</span></div><i class="sw ${v ? 'on' : ''}"></i></button>`;
        return `<h4>Sonido</h4><div class="set-opts">${sw('data-snd', 'Efectos', 'Golpes de loseta, campanitas y fanfarrias.', !sfx.muted)}</div>
          <h4>Vista</h4><div class="set-opts">${sw('data-v="islas-tinta"', 'Línea de contorno', 'La tinta alrededor de todo, estilo ilustración.', on('islas-tinta', '1'))}
          ${sw('data-v="islas-marcos"', 'Marcos de unión', 'Al colocar, se marcan las losetas que quedarían unidas a la nueva.', on('islas-marcos', '1'))}
          ${sw('data-v="islas-marcos-color"', 'Marcos por color', 'Cada marco con un tono oscuro de su terreno; apagado, todos blancos.', on('islas-marcos-color', '0'))}</div>
          <p class="set-note">Esto vale para todas tus islas. Dentro de una isla también se cambia, en «Vista».</p>`;
      }],
      tutorial: ['Tutorial', () => `<p class="set-lead">Una isla de práctica con la guía paso a paso: poner, girar, mezclar, evolucionar, encargos, rincones y joyas. No toca tus islas ni tu colección.</p>
        <div class="set-act"><button class="mp-btn" data-intro>Jugar el tutorial</button><p>Lo puedes saltar cuando quieras.</p></div>`],
    };
    const sh = openSheet(root, { title: 'Ajustes', size: 'full', body: `<div class="cat2 help set2">
      <nav class="cat-nav"><h6 class="cat-kind">Ajustes</h6><ul>${Object.entries(pages).map(([k, [t]]) => `<li><button class="cat-it" data-p="${k}"><span>${t}</span></button></li>`).join('')}</ul></nav>
      <section class="help-page tab-body"></section></div>` });
    const page = sh.body.querySelector('.help-page');
    let now = startOn in pages ? startOn : 'partida';
    const show = (k = now) => {
      now = k; page.innerHTML = `<h3>${pages[k][0]}</h3>${pages[k][1]()}`;
      sh.body.querySelectorAll('.cat-it').forEach(b => b.classList.toggle('sel', b.dataset.p === k));
      fillSellos(page);
    };
    sh.body.querySelectorAll('.cat-it').forEach(b => b.onclick = () => { askDel = null; show(b.dataset.p); page.scrollTop = 0; });
    show();
    page.addEventListener('click', e => {
      const t = e.target;
      if (t.closest('[data-snd]')) { sfx.setMuted(!sfx.muted); show(); }
      const v = t.closest('[data-v]');
      if (v) {
        // se guarda para todas las islas; si hay una abierta detrás, se le aplica ya
        const k = v.dataset.v, val = !((localStorage.getItem(k) ?? (k === 'islas-marcos-color' ? '0' : '1')) === '1'), W = island?._world;
        localStorage.setItem(k, val ? '1' : '0');
        if (W) { if (k === 'islas-tinta') W.setInk(val); if (k === 'islas-marcos') W.setLitOn(val); if (k === 'islas-marcos-color') W.setLitByTerrain(val); }
        show();
      }
      if (t.closest('[data-intro]')) { sh.close(); playTutorial(); }
      const c = t.closest('[data-col]'); if (c) import('./especiales-panel.js').then(m => m.openEspeciales(root, c.dataset.col));
      const u = t.closest('[data-use]'); if (u) { store.useSlot(+u.dataset.use); location.reload(); }
      const d = t.closest('[data-del]'); if (d) { askDel = +d.dataset.del; show(); }
      if (t.closest('[data-del-no]')) { askDel = null; show(); }
      const y = t.closest('[data-del-yes]'); if (y) { const id = +y.dataset.delYes, was = id === store.slot(); store.deleteSlot(id); if (was) location.reload(); else { askDel = null; show(); } }
      if (t.closest('[data-new-slot]')) { store.newSlot(); location.reload(); }
    });
  }
  const showSlots = () => showSettings('partidas');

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
