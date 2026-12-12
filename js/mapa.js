// Pantalla de entrada: el mapa de México en hexágonos (un estado por loseta). Tocas un estado y sale su
// tarjeta; los abiertos se juegan. El tutorial es una isla aparte (js/tutorial.js): sale antes de la primera
// isla y se repite desde Ajustes.
// La isla (Three.js) se carga hasta que se juega por primera vez; mientras se ve el mapa, su contenedor
// queda oculto y no se dibuja.
import { ESTADOS, BIOMA, BIOMA_NOMBRE } from './estados.js';
import { STATE_RULES } from './engine.js';
import { STAR } from './hud.js';
import * as store from './store.js';
import { ESPECIALES, resumen, libreAbierta } from './especiales.js';
import { sellosDe, selloHTML, fillSellos } from './sellos.js';
import { LOCK, GEAR, CLOSE, LIBRE } from './iconos.js';
import { openSheet } from './sheet.js';
import { sfx } from './sfx.js';
import { mostrarCarga, ocultarCarga } from './cargando.js';

// Estados abiertos (29 nov): se empieza con CDMX y se abren vecinos con estrellas (js/abiertos.js).
import { abierto, llaves, puedeAbrir, abrir, comoAbrir, ABRIR_ESTRELLAS, simOn, setSim, llavesGanadas, candidatos, fuenteDeLlave } from './abiertos.js';
const nombre = k => ESTADOS.find(x => x[0] === k)?.[1] || k;

const progress = () => store.getJSON('progreso', {});

const h = (tag, cls, html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
const hex = (cx, cy, rr) => [...Array(6)].map((_, i) => { const a = Math.PI / 180 * (60 * i - 30); return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`; }).join(' ');
const stars = (n, cls = '') => `<span class="mp-stars ${cls}">${[0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}">${STAR}</i>`).join('')}</span>`;

// Modo dev prendido: marco punteado en toda la ventana y una pastilla arriba con «Salir» (encima de todo: mapa,
// isla y hojas). Salir = tu partida vuelve tal cual (store.setDev).
function devMarca(onSim) {
  if (!store.devOn()) return;
  document.body.classList.add('dev');
  const m = document.querySelector('.dev-marca') || document.body.appendChild(h('div', 'dev-marca'));
  const sim = simOn();
  m.innerHTML = `<b>Modo dev</b><span>${sim ? 'Simulando el mapa' : 'Todo abierto'} · copia de tu partida</span>
    <button data-sim>${sim ? 'Todo abierto' : 'Simular mapa'}</button><button data-out>Salir</button>`;
  m.querySelector('[data-sim]').onclick = () => { setSim(!sim); devMarca(onSim); onSim?.(); };
  m.querySelector('[data-out]').onclick = () => { store.setDev(false); location.reload(); };
}

export function createMap(root, gameEl) {
  devMarca(() => pick(selected));
  root.classList.add('mapa');
  // Arranca solo el mapa (sin ficha): título al centro arriba y el engrane con partidas y ajustes.
  // Al tocar un estado sale su ficha de la derecha; tocarlo otra vez (o el mar, o Esc) la guarda.
  root.innerHTML = `
    <header class="mp-head"><h1>Islas</h1><p>México por estados</p></header>
    <div class="mp-fabs ui-pastel">
      <button class="hud-btn hx mp-libre" data-libre aria-label="Isla libre" aria-expanded="false">${LIBRE}<span class="mp-lock">${LOCK}</span></button>
      <div class="mp-libre-pop" role="status" hidden></div>
      <button class="hud-btn hx gear" data-gear aria-label="Ajustes y partidas" title="Ajustes y partidas">${GEAR}</button>
    </div>
    <div class="mp-board"><svg class="mp-svg" viewBox="22 14 566 436" aria-label="Mapa de México"></svg></div>
    <div class="mp-legend"></div>
    <aside class="mp-card" aria-hidden="true"></aside>`;
  const svg = root.querySelector('.mp-svg'), card = root.querySelector('.mp-card'), legend = root.querySelector('.mp-legend');
  let island = null, loading = false, selected = null;

  // ---------- mapa ----------
  const R = 34, W = Math.sqrt(3) * R;
  // Tierra de un solo color sobre el mar azul; los que se juegan, en verde con su punto. Sin estrellas en el
  // mapa (con 32 estados sería ruido): el avance va en la tarjeta. El escogido sube y lleva un aro de tinta.
  function drawMap() {
    let html = `<text class="sea" x="452" y="190">Golfo de México</text><text class="sea" x="28" y="352">Océano Pacífico</text>`;
    // por filas (de atrás hacia adelante: cada fila tapa el canto de la de arriba) y el escogido al final,
    // para que su aro quede encima. 4 dic: los que se pueden abrir ya no van encima (su canto tapaba al
    // abierto de abajo y lo mandaba al fondo)
    const order = [...ESTADOS].sort((a, b) => (a[0] === selected) - (b[0] === selected) || a[3] - b[3] || a[2] - b[2]);
    for (const [k, , col, row, bio] of order) {
      const cx = 60 + col * W, cy = 58 + row * R * 1.5, open = abierto(k), can = !open && puedeAbrir(k);
      html += `<g class="st${open ? ' open' : can ? ' lock can' : ' lock'}${k === selected ? ' sel' : ''}" style="--c:${BIOMA[bio] || '#bfdc8f'}" data-k="${k}" tabindex="0" role="button" aria-label="${nombre(k)}${open ? '' : can ? ', lo puedes abrir' : ', cerrado'}">
        <polygon points="${hex(cx, cy + 8, R - 2)}" class="side"/>
        <polygon points="${hex(cx, cy, R - 2)}" class="top"/>
        <polygon points="${hex(cx, cy, R + 3)}" class="ring"/>
        ${open ? `<circle cx="${cx}" cy="${cy + 13}" r="3.2" class="dot"/>` : ''}
        <text x="${cx}" y="${cy + 4}">${k}</text>
      </g>`;
    }
    svg.innerHTML = html;
    // leyenda: los tres estados con hexágonos como los del mapa; si hay llaves, una pastilla dorada encima
    const n = llaves();
    const sw = cls => `<svg viewBox="0 0 20 18" class="lg ${cls}"><polygon points="${hex(10, 9, 7.6)}"/></svg>`;
    legend.innerHTML = `${n ? `<button class="mp-keys" data-keys><span class="t"><small>Estados nuevos</small><b>Puedes abrir ${n === 1 ? 'uno' : n}</b></span><span class="go">Escoger</span></button>` : ''}
      <ul><li>${sw('open')}Abierto</li><li>${sw('can')}Lo puedes abrir</li><li>${sw('lock')}Cerrado</li></ul>`;
    legend.classList.toggle('has', !!n);
    legend.querySelector('[data-keys]')?.addEventListener('click', () => escoger());
    libreBtn();
  }
  // tocar el escogido otra vez, o fuera de los estados, guarda la ficha
  root.querySelector('[data-gear]').onclick = () => showSettings();
  // Isla libre: cerrada hasta terminar una isla y abrir una joya; cerrada, el botón dice qué falta
  const libreB = root.querySelector('[data-libre]'), librePop = root.querySelector('.mp-libre-pop');
  function libreBtn() {
    const L = libreAbierta();
    libreB.classList.toggle('lock', !L.ok);
    libreB.title = L.ok ? 'Isla libre: una isla de todo México para armar a tu gusto' : 'Isla libre (todavía cerrada): toca para ver qué falta';
    if (L.ok) { librePop.hidden = true; libreB.setAttribute('aria-expanded', 'false'); return; }
    const row = (ok, t) => `<li class="${ok ? 'ok' : ''}"><i></i>${t}</li>`;
    librePop.innerHTML = `<p class="cat-kind">Isla libre</p><b>Todavía cerrada</b>
      <p>Una isla de todo México para armar a tu gusto, sin puntos. Se abre cuando:</p>
      <ul>${row(L.jugada, 'Termines una isla')}${row(L.joya, 'Abras tu primera joya (3 estrellas en un estado)')}</ul>`;
  }
  libreB.onclick = e => {
    e.stopPropagation();
    if (libreAbierta().ok) { sfx.select?.(); playLibre(); return; }
    librePop.hidden = !librePop.hidden; libreB.setAttribute('aria-expanded', String(!librePop.hidden));
  };
  addEventListener('click', e => { if (!librePop.hidden && !e.target.closest('.mp-libre-pop')) { librePop.hidden = true; libreB.setAttribute('aria-expanded', 'false'); } });
  libreBtn();
  root.querySelector('.mp-board').addEventListener('click', e => { const g = e.target.closest('.st'); if (g) pick(g.dataset.k === selected ? null : g.dataset.k); else if (selected) pick(null); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !root.hidden && selected && !root.querySelector('.sheet-wrap,.intro,.pick-st')) pick(null); });
  svg.addEventListener('keydown', e => { if (e.key === 'Enter') { const g = e.target.closest('.st'); if (g) pick(g.dataset.k === selected ? null : g.dataset.k); } });

  // Portada: las 4 primeras joyas del estado juntas, como una islita (una sola imagen, vista fija), todas a color.
  // Estado cerrado: solo un candado.
  // Portada de un estado cerrado: vacía, solo con su sello
  const lockedCover = k => { const can = puedeAbrir(k); return `<div class="mp-cover lock${can ? ' can' : ''}" style="--c:${BIOMA[ESTADOS.find(x => x[0] === k)?.[4]] || '#ddd'}"><span class="mp-lockb">${can ? 'Lo puedes abrir' : LOCK + 'Cerrada'}</span></div>`; };
  function coverHTML(k, open) {
    if (!open || !ESPECIALES[k]) return lockedCover(k);
    return `<div class="mp-cover joyas" data-k="${k}"></div>`;
  }
  async function fillCover() {
    const el = card.querySelector('.mp-cover.joyas');
    if (!el) return;
    // escaparate: las 4 a color (es lo que antoja jugar el estado), sin candados
    // la portada ya hecha (img/portadas, tools/portadas.mjs); si no está el archivo, se dibuja al momento sin guardarla
    const k = el.dataset.k, im = new Image(); im.alt = '';
    im.src = `img/portadas/${k.toLowerCase()}.webp`;
    try { await im.decode(); }
    catch {
      const { portada } = await import('./miniaturas.js');
      im.src = (await portada(ESPECIALES[k].pro.map(j => j.id))).url;
      await im.decode().catch(() => {});
    }
    if (!el.isConnected) return;
    el.prepend(im);
    el.classList.add('ready');
  }

  // ---------- tarjeta del estado ----------
  function pick(k) {
    selected = k;
    drawMap();
    root.classList.toggle('has-card', !!k);
    card.setAttribute('aria-hidden', k ? 'false' : 'true');
    if (!k) return;
    const s = ESTADOS.find(x => x[0] === k), open = abierto(k), p = progress()[k];
    // partida a medias: la que está abierta, o la guardada de otra vez
    const saved = store.getJSON('partida-' + k);
    const midGame = island && island.state === k ? !island.game.over && island.game.placed > 0 : !!saved && !saved.over && saved.placed > 0;
    card.innerHTML = `
      ${coverHTML(k, open)}
      <button class="mp-close" data-close aria-label="Cerrar">${CLOSE}</button>
      <p class="mp-k">${BIOMA_NOMBRE[s[4]] || ''}${open ? '' : ' · cerrado'}</p>
      <h2>${s[1]}</h2>
      <p>${s[5]}.</p>
      ${open ? `${(() => {
        // récord: el número grande, y las estrellas que sacó esa isla junto a él (así se sabe de qué son)
        const R = resumen(k);
        return R.best ? `<div class="mp-rec"><span class="lbl">Tu mejor isla</span><b>${R.best.toLocaleString('es-MX')}</b><span class="pts">puntos</span>${stars(R.bestStars, 'rec')}</div>`
          : `<div class="mp-rec none"><span class="lbl">Todavía no juegas aquí</span><span class="pts">Cada isla da hasta tres estrellas.</span></div>`;
      })()}
        ${(() => { // llave de este estado: con 3 estrellas abre un vecino (una fila, como un dato más de la ficha)
          if (store.devOn() && !simOn()) return '';
          const n = p?.starsTotal || 0, spent = store.getJSON('llaves-gastadas', []).includes(k);
          if (spent) return '';
          const pips = [...Array(ABRIR_ESTRELLAS)].map((_, i) => `<i class="${i < n ? 'on' : ''}">${STAR}</i>`).join('');
          return n >= ABRIR_ESTRELLAS ? `<div class="mp-key on"><span>Ya puedes abrir un estado nuevo</span><span class="pips">${pips}</span></div>`
            : `<div class="mp-key"><span>Para abrir un estado nuevo</span><span class="pips">${pips}<em>${n} de ${ABRIR_ESTRELLAS}</em></span></div>
              ${simOn() ? `<button class="dev-btn" data-dev-stars>Dev: dar ${ABRIR_ESTRELLAS} estrellas a ${nombre(k)}</button>` : ''}`;
        })()}
        <button class="mp-btn" data-play>${loading ? 'Cargando…' : midGame ? 'Seguir jugando' : 'Jugar'}</button>
        ${ESPECIALES[k] ? (() => { const R = resumen(k), SL = sellosDe(k); return `<button class="mp-col" data-col><span class="t">Colección</span><span class="sls">${SL.map(x => `<i title="${x.name}${x.done ? '' : ` · ${x.have} de ${x.total}`}">${selloHTML(k, x.id, x.done, x.have / Math.max(1, x.total), true)}</i>`).join('')}</span><span class="n"><b>${R.have}</b> de ${R.total} piezas</span><span class="bar"><i style="width:${Math.round(100 * R.have / Math.max(1, R.total))}%"></i></span></button>`; })() : ''}
        ${(() => { const F = store.getJSON('isla-guardada-' + k); return F ? `<button class="mp-fav" data-fav><img src="${F.postal}" alt=""><span><b>Tu isla guardada</b><small>${(F.score || 0).toLocaleString('es-MX')} puntos · ${F.placed} losetas</small></span><em>Verla</em></button>` : ''; })()}
        ${midGame ? '<div class="mp-links"><button class="mp-link" data-new>Empezar otra isla</button></div>' : ''}
`
      : shutHTML(k)}`;
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
    fillCover();
    card.querySelector('[data-close]').onclick = () => pick(null);
    card.querySelector('[data-play]')?.addEventListener('click', () => play(k, false));
    card.querySelector('[data-new]')?.addEventListener('click', () => play(k, true));
    card.querySelector('[data-fav]')?.addEventListener('click', () => viewSaved(k));
    card.querySelector('[data-dev-stars]')?.addEventListener('click', () => { const all = progress(); all[k] = { ...(all[k] || {}), starsTotal: Math.max(ABRIR_ESTRELLAS, all[k]?.starsTotal || 0) }; store.setJSON('progreso', all); pick(k); avisoLlaves(); });
    card.querySelector('[data-open]')?.addEventListener('click', () => { if (!abrir(k)) return; sfx.perfect?.(); pick(k); card.classList.add('opened'); });
    // la misma Colección que dentro de la isla (se abre sobre el mapa)
    card.querySelector('[data-col]')?.addEventListener('click', () => import('./especiales-panel.js').then(m => m.openEspeciales(root, k)));
  }

  // ficha de un estado cerrado: qué le falta para abrirse (siempre contiguo a uno abierto)
  function shutHTML(k) {
    const W = comoAbrir(k), st = n => stars(Math.min(n, ABRIR_ESTRELLAS), 'rec');
    if (W.kind === 'listo') return `<div class="mp-rec none mp-shut can"><span class="lbl">Lo puedes abrir</span><span class="pts">Ya tienes las ${ABRIR_ESTRELLAS} estrellas que pide. Puedes abrir este o cualquier otro que toque a tus estados.</span></div>
      <button class="mp-btn" data-open>Abrir ${nombre(k)}</button>`;
    if (W.kind === 'lejos') {
      const v = W.vecinos.map(nombre), txt = v.length > 1 ? v.slice(0, -1).join(', ') + ' o ' + v.at(-1) : v[0];
      return `<div class="mp-rec none mp-shut"><span class="lbl">Cerrado</span><span class="pts">No toca a ninguno de tus estados en el mapa. Primero abre uno de estos: ${txt}.</span></div>`;
    }
    const b = W.best || W.abiertos.sort((a, c) => c.stars - a.stars)[0];
    return `<div class="mp-rec none mp-shut"><span class="lbl">Cerrado, pero ya toca a uno de tus estados</span><span class="pts">Junta ${ABRIR_ESTRELLAS} estrellas en ${nombre(b.k)} y lo podrás abrir.</span>
      <span class="mp-need">${st(b.stars)}<em>${Math.min(b.stars, ABRIR_ESTRELLAS)} de ${ABRIR_ESTRELLAS} en ${nombre(b.k)}</em></span></div>`;
  }

  // ---------- jugar ----------
  async function play(k, fresh) {
    if (loading) return;
    // la primera vez: antes de la primera isla, el tutorial (isla de práctica aparte)
    if (!store.get('tutorial')) { playTutorial(); return; }
    // otro estado: la isla abierta (ya guardada tras cada jugada) se cierra y se carga la de este estado.
    // Antes se reusaba la del primero que se jugó y parecía que la partida del otro no se guardaba.
    if (island && island.state !== k) { island.destroy(); island = null; gameEl.innerHTML = ''; }
    if (!island) {
      loading = true; pick(k);
      await mostrarCarga('Armando la isla de ' + nombre(k));
      try {
        gameEl.hidden = false; // con tamaño antes de crear el mundo
        const { createIsland } = await import('./island.js');
        await document.fonts.ready;
        // semilla del día: cada día una isla distinta (la misma para todos ese día)
        const d = new Date(), seed = +(`${d.getFullYear()}${d.getMonth() + 1}${d.getDate()}`);
        island = createIsland(gameEl, 'paper', seed, { state: k, onExit: back });
        island.state = k;
        window.I = island;
        if (fresh) island.another(); // «Isla nueva» con una guardada: se empieza otra
      } finally { loading = false; ocultarCarga(); }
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
    await mostrarCarga('Abriendo tu isla guardada');
    const el = h('div', ''); el.id = 'vista'; document.body.appendChild(el);
    const { createIsland } = await import('./island.js');
    await document.fonts.ready;
    const close = () => { if (!vista) return; const v = vista; vista = null; window.I = island; root.hidden = false; requestAnimationFrame(() => root.classList.remove('out')); el.classList.add('out'); setTimeout(() => { v.destroy(); el.remove(); }, 350); };
    try {
      vista = createIsland(el, 'paper', F.data.seed, { state: k, view: F.data, onExit: close });
      window.I = vista;
    } finally { loading = false; ocultarCarga(); }
    root.classList.add('out');
    setTimeout(() => { root.hidden = true; }, 350);
  }
  // Isla libre (js/libre.js): una sola isla de todo México con lo abierto, sin puntos; en su propio contenedor y
  // al salir se destruye (se guarda sola tras cada jugada)
  let libre = null;
  async function playLibre() {
    if (loading || libre) return;
    loading = true;
    await mostrarCarga('Abriendo tu isla libre');
    const el = h('div', ''); el.id = 'libre'; document.body.appendChild(el);
    const close = () => { if (!libre) return; const v = libre; libre = null; window.I = island; root.hidden = false; requestAnimationFrame(() => root.classList.remove('out')); el.classList.add('out'); setTimeout(() => { v.destroy(); el.remove(); }, 350); };
    try {
      const { openLibre } = await import('./libre.js');
      await document.fonts.ready;
      libre = openLibre(el, { onExit: close });
      window.I = libre.island;
    } finally { loading = false; ocultarCarga(); }
    root.classList.add('out');
    setTimeout(() => { root.hidden = true; }, 350);
  }
  async function playTutorial() {
    if (loading || tuto) return;
    loading = true;
    await mostrarCarga('Preparando el tutorial');
    try {
      const el = h('div', ''); el.id = 'tuto'; document.body.appendChild(el);
      const { createIsland } = await import('./island.js');
      const { TUTORIAL } = await import('./tutorial.js');
      await document.fonts.ready;
      tuto = createIsland(el, 'paper', TUTORIAL.seed, { state: 'CDMX', tutorial: true, onExit: endTutorial });
      window.I = tuto;
    } finally { loading = false; ocultarCarga(); }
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
    if (!selected) setTimeout(() => pick('CDMX'), 400);
  }
  function back() {
    root.hidden = false;
    requestAnimationFrame(() => root.classList.remove('out'));
    setTimeout(() => { gameEl.hidden = true; }, 350);
    // si el estado ganó estrellas en esta vuelta, brillan en el mapa
    pick(selected);
    setTimeout(avisoLlaves, 500);
  }

  // ---------- llave nueva: una ventana (una vez por llave) para escoger qué estado abrir ----------
  function avisoLlaves() {
    const got = llavesGanadas();
    if (!llaves() || got <= +(store.get('llaves-vistas') || 0) || root.querySelector('.intro,.pick-st') || root.hidden) return;
    store.set('llaves-vistas', String(got));
    escoger();
  }
  function escoger() {
    const C = candidatos(); if (!C.length || root.querySelector('.pick-st')) return;
    const n = llaves(), src = fuenteDeLlave();
    const bg = h('div', 'pick-st'), box = h('div', 'pick-box');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'pick-t');
    const sw = c => `<svg viewBox="0 0 20 18"><polygon points="${hex(10, 9, 8.4)}" fill="${c}"/></svg>`;
    let sel = null;
    box.innerHTML = `<p class="intro-k">Estado nuevo</p>
      <h2 id="pick-t">${n === 1 ? 'Ya puedes abrir un estado' : `Ya puedes abrir ${n} estados`}</h2>
      <p class="pick-p">${src ? `Juntaste ${ABRIR_ESTRELLAS} estrellas en ${nombre(src)}. ` : ''}Escoge el que quieras jugar: puede ser cualquiera que toque a tus estados en el mapa.</p>
      <div class="pick-grid" role="radiogroup" aria-label="Estados que puedes abrir">${C.map(k => { const e = ESTADOS.find(x => x[0] === k); return `<button class="pick-op" role="radio" aria-checked="false" data-k="${k}">${sw(BIOMA[e[4]] || '#ddd')}<span><b>${e[1]}</b><small>${e[5]}</small></span></button>`; }).join('')}</div>
      <div class="pick-act"><button class="intro-link" data-later>Lo decido después</button><button class="mp-btn" data-go disabled>Escoge un estado</button></div>`;
    bg.appendChild(box); root.appendChild(bg);
    requestAnimationFrame(() => bg.classList.add('on'));
    const go = box.querySelector('[data-go]');
    const close = () => { removeEventListener('keydown', key); bg.classList.remove('on'); setTimeout(() => bg.remove(), 300); };
    const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    addEventListener('keydown', key);
    box.querySelectorAll('.pick-op').forEach(b => b.onclick = () => {
      sel = b.dataset.k;
      box.querySelectorAll('.pick-op').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
      go.disabled = false; go.textContent = 'Abrir ' + nombre(sel);
    });
    box.querySelector('[data-later]').onclick = close;
    bg.addEventListener('click', e => { if (e.target === bg) close(); });
    go.onclick = () => { if (!sel || !abrir(sel)) return; sfx.perfect?.(); close(); pick(sel); card.classList.add('opened'); };
    box.querySelector('.pick-op')?.focus({ preventScroll: true });
  }

  // ---------- ajustes (engrane): la misma ventana que dentro de la isla (js/ajustes.js) ----------
  const showSettings = (start = 'partida') => import('./ajustes.js').then(A => A.openAjustes(root, { start, island, onTutorial: playTutorial, onIntro: intro }));
  const showSlots = () => showSettings('partidas');

  drawMap();
  // ---------- introducción (primera vez, js/intro.js): historia, cómo se juega, cómo se abren los estados y
  // al final ¿tutorial o directo a la Ciudad de México? ----------
  function intro() {
    import('./intro.js').then(({ showIntro }) => showIntro(root, {
      onTutorial: () => { store.set('bienvenida', '1'); playTutorial(); },
      onSkip: () => { store.set('bienvenida', '1'); store.set('tutorial', '1'); setTimeout(() => pick('CDMX'), 250); },
    }));
  }
  if (!store.get('bienvenida')) intro(); else setTimeout(avisoLlaves, 700);
  // la isla pesa: se va bajando en segundo plano mientras ves el mapa
  setTimeout(() => import('./island.js'), 600);
  return { pick, drawMap };
}
