// Isla libre (11 dic): una sola isla de todo México, sin puntos ni final. Tres columnas como la Colección:
// la biblioteca a la izquierda (Losetas con el mezclador, Oficios, Rincones, Joyas: solo lo ABIERTO en los estados
// abiertos), la isla en medio (island.js con opts.libre) y la ficha de lo escogido a la derecha. La lista y la
// ficha se ocultan para ver la isla en grande. No toca el progreso: se guarda aparte (libre-<nombre>).
import { abiertos } from './abiertos.js';
import { ESPECIALES, unlocked, oficiosVistos } from './especiales.js';
import { STATE_RULES, DECK_BASE, BUILDINGS, PIECES, RINCONES, TERRAINS, QUEST_TERRAINS, SIERRAS, COSTEROS } from './engine.js';
import { GRANDE_OF } from './grandes.js';
import { GENERIC } from './buildings.js';
import { historiaDe } from './historias.js';
import { ESTADOS } from './estados.js';
import { TERRAIN_COLOR } from './iconos.js';
import { mezclador, kinds } from './mezclador.js';
import { createIsland } from './island.js';
import { sfx } from './sfx.js';
import * as store from './store.js';

const nombreDe = s => s === 'CDMX' ? 'CDMX' : ESTADOS.find(x => x[0] === s)?.[1] || s;
const ODESC = Object.fromEntries(GENERIC.flatMap(([, , list]) => list.map(([id, , t]) => [id, t.split(' Propuesta')[0]])));
const sinAcentos = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const CHEV = '<svg viewBox="0 0 24 24"><path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PANEL = '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 5v14" stroke="currentColor" stroke-width="2"/></svg>';
const PANEL_R = '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15 5v14" stroke="currentColor" stroke-width="2"/></svg>';

// mar y cerro no salen en el mazo (en tus islas son costa y sierras fijas): aquí se pintan como cualquier terreno
const EXTRA = { sea: ['Mar', '#2f7fd0'], hill: ['Cerro', '#9a8466'] };
const EST_ORDEN = ['primavera', 'verano', 'otono', 'invierno', 'secas'];

// Lo abierto de todos los estados abiertos (lo mismo que cuenta la Colección): terrenos de sus mazos (más cerro si
// tiene sierras y mar si es costero), oficios ya vistos (sin los de nivel 2: esos salen al evolucionar) y rincones
// y joyas abiertos. Estaciones: las de todos juntos (secas del sur, nieve del norte), con la nieve del más nevado.
export function abiertoLibre() {
  const estados = abiertos(), terr = new Set(), ofs = new Set(), pieces = [], est = new Set();
  let snow = 0;
  for (const k of estados) {
    Object.keys(STATE_RULES[k]?.deck?.base || DECK_BASE).forEach(t => terr.add(t));
    if (SIERRAS[k]?.length) terr.add('hill');
    if (COSTEROS.includes(k)) terr.add('sea');
    const E2 = STATE_RULES[k]?.estaciones; if (E2) { E2.orden.forEach(s => est.add(s)); snow = Math.max(snow, E2.snow || 0); }
    oficiosVistos(k).forEach(id => { if (BUILDINGS[id] && !BUILDINGS[id].base) ofs.add(id); });
    const u = unlocked(k), E = ESPECIALES[k] || {};
    for (const x of [...(E.medianos || []), ...(E.pro || [])]) if (u.has(x.id) && PIECES[x.id] && GRANDE_OF[x.id]) pieces.push({ id: x.id, name: x.name, state: k, tier: RINCONES[x.id] ? 'r' : 'j' });
  }
  const buildings = [...ofs].sort((a, b) => BUILDINGS[a].name.localeCompare(BUILDINGS[b].name, 'es'));
  const estaciones = est.size ? { orden: EST_ORDEN.filter(s => est.has(s)), snow } : null;
  return { estados, terrains: [...TERRAINS, 'sea', 'hill'].filter(t => terr.has(t)), buildings, pieces, estaciones };
}

// Varias islas libres con nombre: la lista va en libre-islas ({ id, name, seed }) y cada una se guarda en
// libre-<id> (island.js); libre-actual = la que se abrió la última vez.
const LIST = 'libre-islas', CUR = 'libre-actual';
export function islasLibres() {
  let L = store.getJSON(LIST);
  if (!Array.isArray(L) || !L.length) { L = [{ id: 'principal', name: 'Mi isla libre', seed: 2026 }]; store.setJSON(LIST, L); }
  return L;
}
const piezasDe = id => (store.getJSON('libre-' + id)?.tiles || []).filter(t => !t.part).length;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// host: contenedor de pantalla completa. opts.onExit: botón de la casita (regresa al mapa).
export function openLibre(host, opts = {}) {
  const A = abiertoLibre();
  const L = { terrains: A.terrains, buildings: A.buildings, pieces: A.pieces.map(p => p.id), estaciones: A.estaciones };
  let cur = islasLibres().find(x => x.id === store.get(CUR)) || islasLibres()[0];
  const prefs = { nav: true, info: true, ...store.getJSON('libre-vista', {}) };
  const names = Object.fromEntries(A.terrains.map(t => [t, QUEST_TERRAINS[t] || EXTRA[t]?.[0] || t]));
  const colors = { ...TERRAIN_COLOR, sea: EXTRA.sea[1], hill: EXTRA.hill[1] };
  const first = !store.get('libre-visto'); // la primera vez: todo cerrado, primero se explica y luego se abren los lados
  host.innerHTML = `<div class="cat2 lb${prefs.nav && !first ? '' : ' no-nav'}${prefs.info && !first ? '' : ' no-info'}">
    <nav class="cat-nav lb-lib" aria-label="Biblioteca">
      <header class="lb-head"><p class="cat-kind">Isla libre</p>
        <button class="lb-isle" aria-expanded="false" title="Tus islas libres"><b></b>${CHEV}</button>
        <div class="lb-islas" hidden></div>
        <input class="lb-find" type="search" placeholder="Buscar pieza o estado" aria-label="Buscar en la biblioteca"></header>
      <div class="lb-tools"><button class="lb-quitar" aria-pressed="false">Quitar piezas</button><button class="lb-foto">Modo foto</button></div>
      <div class="lb-secs"></div>
    </nav>
    <section class="lb-stage">
      <button class="cat-tg nav" data-tg="nav" title="Ocultar o ver la biblioteca" aria-label="Ocultar o ver la biblioteca">${PANEL}</button>
      <button class="cat-tg info" data-tg="info" title="Ocultar o ver la ficha" aria-label="Ocultar o ver la ficha">${PANEL_R}</button>
      <div class="lb-isla"></div>
    </section>
    <article class="cat-info lb-fiche" aria-live="polite"></article></div>`;
  const root = host.querySelector('.lb'), secs = host.querySelector('.lb-secs'), fiche = host.querySelector('.lb-fiche');
  const find = host.querySelector('.lb-find'), quitB = host.querySelector('.lb-quitar');

  let nTiles = 0, lib = null, island = null, watch = null; // la isla avisa en cada cambio (también mientras se crea: entonces todavía no hay lib)
  const islaEl = host.querySelector('.lb-isla');
  // abre la isla escogida (al empezar y al cambiar de isla); en modo foto se esconden la biblioteca y la ficha
  function mount() {
    watch?.disconnect(); island?.destroy(); lib = null;
    store.set(CUR, cur.id);
    island = createIsland(islaEl, 'paper', cur.seed, { libre: { ...L, save: cur.id }, onExit: opts.onExit, onRefresh: () => countTiles() });
    lib = island.libre;
    host.querySelector('.lb-isle b').textContent = cur.name;
    watch = new MutationObserver(() => {
      const on = lib.photoOn;
      if (on === root.classList.contains('foto')) return;
      root.classList.toggle('foto', on);
      if (on) lib.select(null); else choose(selKey, true);
    });
    watch.observe(islaEl.querySelector('.hud'), { attributes: true, attributeFilter: ['class'] });
    if (selKey) choose(selKey, true);
    countTiles();
  }

  // ---------- la lista ----------
  const items = [
    ...A.buildings.map(id => ({ key: 'o:' + id, tier: 'o', id, name: BUILDINGS[id].name, spec: { kind: 'oficio', type: id } })),
    ...A.pieces.map(p => ({ key: p.tier + ':' + p.id, tier: p.tier, id: p.id, name: p.name, state: p.state, spec: { kind: 'pieza', id: p.id } })),
  ];
  const BAR = '<i class="pr"><i style="width:100%"></i></i>'; // la rayita de color del grupo, como en la Colección de un estado
  const GROUPS = [['t', 'Losetas'], ['o', 'Oficios'], ['r', 'Rincones'], ['j', 'Joyas']];
  const EMPTY = { o: 'Todavía no tienes oficios. Salen al juntar puntos en tus islas.', r: 'Todavía no abres rincones. Se abren con logros en tus islas.', j: 'Todavía no abres joyas. Se abren con estrellas.' };
  const fold = new Set(['o', 'r', 'j']);
  let selKey = 't', mixVal = { edges: Array(6).fill(A.terrains[0]), seed: 777, brush: A.terrains[1] || A.terrains[0], ...store.getJSON('libre-mezcla', {}) };
  const row = x => `<li><button class="cat-it open${x.key === selKey ? ' sel' : ''}" data-k="${x.key}"><i></i><span>${x.name}</span></button></li>`;
  function draw() {
    const q = sinAcentos(find.value.trim());
    const hit = x => !q || sinAcentos(x.name).includes(q) || (x.state && sinAcentos(nombreDe(x.state)).includes(q));
    secs.innerHTML = GROUPS.map(([t, nm]) => {
      if (t === 't') return `<section class="cat-sec t-t${fold.has('t') ? ' fold' : ''}" data-t="t"><button class="cat-h" aria-expanded="${!fold.has('t')}"><span class="nm">${nm}</span><span class="ct"><b>${A.terrains.length}</b> terrenos</span>${CHEV}${BAR}</button><div class="lb-mix"></div></section>`;
      const all = items.filter(x => x.tier === t), L2 = all.filter(hit), open = q ? L2.length > 0 : !fold.has(t);
      if (q && !L2.length) return '';
      // grupo vacío: no se pliega; dice cómo se abre lo que va ahí
      if (!all.length) return `<section class="cat-sec t-${t} empty" data-t="${t}"><div class="cat-h"><span class="nm">${nm}</span><span class="ct">ninguno aún</span><i class="pr"></i></div><p class="lb-empty">${EMPTY[t]}</p></section>`;
      let ul = '';
      if (t === 'o') ul = `<ul>${L2.map(row).join('')}</ul>`;
      else ul = `<ul>${[...new Set(L2.map(x => x.state))].map(s => `<li class="cat-grp">${nombreDe(s)}</li>${L2.filter(x => x.state === s).map(row).join('')}`).join('')}</ul>`;
      return `<section class="cat-sec t-${t}${open ? '' : ' fold'}" data-t="${t}"><button class="cat-h" aria-expanded="${open}"><span class="nm">${nm}</span><span class="ct"><b>${L2.length}</b>${q ? ` de ${all.length}` : ''}</span>${CHEV}${BAR}</button>${ul}</section>`;
    }).join('') + (q && !items.some(hit) ? '<p class="lb-empty">Nada se llama así.</p>' : '');
    secs.querySelectorAll('button.cat-h').forEach(b => b.onclick = () => { const t = b.parentElement.dataset.t; fold.has(t) ? fold.delete(t) : fold.add(t); b.parentElement.classList.toggle('fold', fold.has(t)); b.setAttribute('aria-expanded', String(!fold.has(t))); });
    secs.querySelectorAll('.cat-it').forEach(b => b.onclick = () => choose(b.dataset.k));
    const mixHost = secs.querySelector('.lb-mix');
    if (mixHost) {
      mezclador(mixHost, { terrains: A.terrains, names, colors, value: mixVal, onChange: v => { mixVal = v; store.setJSON('libre-mezcla', { edges: v.edges, seed: v.seed, brush: v.brush }); choose('t', true); } });
      // tocar la loseta o un terreno también la escoge para ponerla
      mixHost.addEventListener('pointerdown', () => { if (selKey !== 't') choose('t'); });
    }
  }
  // escoger: la isla pone eso al tocar; la ficha lo enseña
  function choose(k, quiet = false) {
    selKey = k;
    if (!lib) return;
    if (!quiet) sfx.select();
    quitB.setAttribute('aria-pressed', String(k === 'quitar')); quitB.classList.toggle('on', k === 'quitar');
    secs.querySelectorAll('.cat-it').forEach(b => b.classList.toggle('sel', b.dataset.k === k));
    if (k === 'quitar') lib.select({ kind: 'quitar' });
    else if (k === 't') lib.select({ kind: 'tile', edges: mixVal.edges, seed: mixVal.seed });
    else lib.select(items.find(x => x.key === k).spec);
    showFiche();
  }
  quitB.onclick = () => choose(selKey === 'quitar' ? 't' : 'quitar');
  host.querySelector('.lb-foto').onclick = () => { sfx.select(); lib.photo(); };

  // ---------- tus islas libres: cambiar, nueva, nombre y borrar ----------
  const isleB = host.querySelector('.lb-isle'), islasEl = host.querySelector('.lb-islas');
  let confirmDel = false;
  function drawIslas() {
    const list = islasLibres();
    islasEl.innerHTML = `<ul>${list.map(x => `<li><button class="lb-is${x.id === cur.id ? ' on' : ''}" data-id="${x.id}"><span>${esc(x.name)}</span><small>${x.id === cur.id ? nTiles : piezasDe(x.id)} piezas</small></button></li>`).join('')}</ul>
      <button class="lb-new">Nueva isla</button>
      <label class="lb-name"><span>Nombre de esta isla</span><input maxlength="40" value="${esc(cur.name)}"></label>
      ${list.length > 1 ? (confirmDel ? `<p class="lb-del-q">¿Borrar «${esc(cur.name)}»? No se puede deshacer.</p><div class="lb-del-r"><button class="lb-del-y">Borrar</button><button class="go-link lb-del-n">Cancelar</button></div>` : '<button class="go-link lb-del">Borrar esta isla</button>') : ''}`;
    islasEl.querySelectorAll('.lb-is').forEach(b => b.onclick = () => { if (b.dataset.id === cur.id) return showIslas(false); sfx.select(); cur = list.find(x => x.id === b.dataset.id); showIslas(false); mount(); });
    islasEl.querySelector('.lb-new').onclick = () => {
      sfx.select();
      const n = list.length + 1, x = { id: 'i' + Date.now().toString(36), name: `Isla libre ${n}`, seed: Math.floor(Math.random() * 1e6) };
      store.setJSON(LIST, [...list, x]); cur = x; showIslas(false); mount();
    };
    const inp = islasEl.querySelector('.lb-name input');
    const rename = () => { const v = inp.value.trim().slice(0, 40); if (!v || v === cur.name) return; cur = { ...cur, name: v }; store.setJSON(LIST, islasLibres().map(x => x.id === cur.id ? cur : x)); isleB.querySelector('b').textContent = v; islasEl.querySelector('.lb-is.on span').textContent = v; };
    inp.addEventListener('change', rename);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { rename(); inp.blur(); } if (e.key === 'Escape') { inp.value = cur.name; inp.blur(); } });
    const q = s2 => islasEl.querySelector(s2);
    if (q('.lb-del')) q('.lb-del').onclick = () => { confirmDel = true; drawIslas(); };
    if (q('.lb-del-n')) q('.lb-del-n').onclick = () => { confirmDel = false; drawIslas(); };
    if (q('.lb-del-y')) q('.lb-del-y').onclick = () => {
      const gone = cur.id, rest = islasLibres().filter(x => x.id !== gone);
      store.setJSON(LIST, rest); store.del('libre-' + gone); cur = rest[0]; confirmDel = false; showIslas(false); mount();
    };
  }
  function showIslas(on) {
    confirmDel = false;
    islasEl.hidden = !on; isleB.setAttribute('aria-expanded', String(on)); isleB.classList.toggle('open', on);
    if (on) drawIslas();
  }
  isleB.onclick = () => { sfx.select(); showIslas(islasEl.hidden); };
  find.addEventListener('input', () => draw());

  // ---------- la ficha ----------
  const TIER = { o: 'Oficio', r: 'Rincón', j: 'Joya', t: 'Loseta' };
  function countTiles() { nTiles = lib?.count() ?? 0; const f = fiche.querySelector('.lb-n'); if (f) f.textContent = nLabel(); }
  const nLabel = () => nTiles === 1 ? '1 pieza en tu isla' : `${nTiles} piezas en tu isla`;
  const keys = '<p class="lb-keys"><b>Clic</b> en un lugar para verla ahí, <b>otro clic</b> para ponerla. <b>Q/E</b> giran, <b>Z</b> deshace.</p>';
  function showFiche() {
    let html = '';
    if (selKey === 'quitar') {
      html = `<div class="ci-head"><span class="tier t-q">Quitar</span></div><h3>Quitar piezas</h3>
        <p class="desc">Toca una loseta, un oficio o una pieza grande para quitarlo. Si la loseta tiene un oficio encima, primero se va el oficio.</p>
        <p class="lb-keys"><b>Z</b> deshace si quitaste de más. Vuelve a tocar <b>Quitar piezas</b> para seguir poniendo.</p>`;
    } else if (selKey === 't') {
      const ks = kinds(mixVal.edges);
      html = `<div class="ci-head"><span class="tier t-t">Loseta</span></div>
        <img class="lb-pic" alt="" src="${lib.tilePhoto(mixVal.edges, mixVal.seed)}">
        <h3>${ks.map(t => names[t]).join(', ')}</h3>
        <p class="desc">La armas en el mezclador: hasta 3 terrenos por loseta. Las orillas iguales se unen y, como en tus islas, los grupos evolucionan.</p>
        <div class="ci-box"><h5>Terrenos abiertos</h5><p>${A.terrains.map(t => names[t]).join(', ')}.</p></div>${keys}`;
    } else {
      const x = items.find(i => i.key === selKey);
      const pic = x.tier === 'o' ? lib.oficioPhoto(x.id) : lib.piecePhoto(x.id);
      const story = x.state && historiaDe(x.state, x.id);
      html = `<div class="ci-head"><span class="tier t-${x.tier}">${TIER[x.tier]}</span>${x.state ? `<span class="state">${nombreDe(x.state)}</span>` : ''}</div>
        <img class="lb-pic" alt="" src="${pic}">
        <h3>${x.name}</h3>
        ${x.tier === 'o' && ODESC[x.id] ? `<p class="desc">${ODESC[x.id]}</p>` : ''}
        ${story ? `<section class="ci-story"><h5>Historia</h5><p>${story}</p></section>` : ''}
        <div class="ci-box"><h5>${x.tier === 'o' ? 'Va encima de una loseta' : `Ocupa ${PIECES[x.id].cells?.length || 1} losetas`}</h5><p>${x.tier === 'o' ? (BUILDINGS[x.id].text || '') : 'Se pone en un hueco donde quepa entera; sus orillas siguen a sus vecinas.'}</p></div>${keys}`;
    }
    fiche.innerHTML = html + `<div class="ci-foot lb-n">${nLabel()}</div>`;
  }

  // ---------- mostrar u ocultar la lista y la ficha ----------
  host.querySelectorAll('.cat-tg').forEach(b => b.onclick = () => { const k = b.dataset.tg; prefs[k] = !prefs[k]; root.classList.toggle('no-' + k, !prefs[k]); store.setJSON('libre-vista', { nav: prefs.nav, info: prefs.info }); });

  draw();
  selKey = 't';
  mount();
  if (first) bienvenida(host.querySelector('.lb-stage'), () => {
    store.set('libre-visto', '1');
    root.classList.toggle('no-nav', !prefs.nav); root.classList.toggle('no-info', !prefs.info);
  });
  return { get island() { return island; }, destroy() { watch?.disconnect(); island.destroy(); host.innerHTML = ''; } };
}

// ---------- la primera vez: qué es la isla libre, cómo se llena y cómo se arma ----------
// Con los dos lados cerrados; al terminar (o saltar) se abren la biblioteca y la ficha.
const WELCOME = [
  ['Isla libre', 'Tu isla de todo México', 'Aquí no hay puntos, ni mano, ni final. <b>El objetivo es tuyo:</b> armar la isla que quieras, con piezas de todo el país, y verla crecer.'],
  ['Se va llenando', 'Lo que abres, llega aquí', 'Empieza con poco. Cada <b>terreno</b>, <b>oficio</b>, <b>rincón</b> y <b>joya</b> que abras jugando tus estados se suma a tu biblioteca. Mientras más estados abras, más piezas tienes.'],
  ['Cómo se arma', 'Escoge, mira y pon', 'A la izquierda, la <b>biblioteca</b>: arma losetas en el mezclador (hasta 3 terrenos) o escoge un oficio, un rincón o una joya. <b>Clic</b> en un lugar para verla ahí y <b>otro clic</b> para ponerla. <b>Q/E</b> giran, <b>Z</b> deshace.'],
  ['Como en tus islas', 'Todo se forma igual', 'Las orillas iguales unen grupos y las mezclas hacen <b>evolucionar</b> las losetas (brillan y tú decides). A la derecha, la <b>ficha</b> de lo que escogiste.'],
  ['Tus herramientas', 'Quita, fotografía, guarda', '<b>Quitar piezas</b> para corregir, <b>Modo foto</b> para verla sin nada encima, y <b>varias islas</b>: toca su nombre para cambiar de isla o empezar otra. Todo se guarda solo.'],
];
function bienvenida(stage, done) {
  let i = 0;
  const el = document.createElement('div');
  el.className = 'lb-welcome';
  el.innerHTML = '<div class="lb-wcard" role="dialog" aria-modal="true" aria-labelledby="lb-wt"></div>';
  stage.appendChild(el);
  const card = el.firstChild;
  const close = () => { removeEventListener('keydown', key, true); el.classList.add('out'); setTimeout(() => el.remove(), 300); done(); };
  const go = d => { i = Math.max(0, Math.min(WELCOME.length - 1, i + d)); paint(); };
  function paint() {
    const [k, t, p] = WELCOME[i], last = i === WELCOME.length - 1;
    card.innerHTML = `<p class="cat-kind">${k}</p><h2 id="lb-wt">${t}</h2><p class="lb-wp">${p}</p>
      <div class="lb-wfoot"><span class="lb-wdots">${WELCOME.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</span>
      ${i ? '<button class="go-link lb-wback">Atrás</button>' : (last ? '' : '<button class="go-link lb-wskip">Saltar</button>')}
      <button class="lb-wgo">${last ? 'Empezar' : 'Siguiente'}</button></div>`;
    card.querySelector('.lb-wgo').onclick = () => last ? close() : go(1);
    card.querySelector('.lb-wback')?.addEventListener('click', () => go(-1));
    card.querySelector('.lb-wskip')?.addEventListener('click', close);
    card.querySelector('.lb-wgo').focus();
  }
  // las teclas son de la bienvenida mientras está abierta (no giran ni ponen en la isla)
  const key = e => {
    const k = e.key;
    if (k === 'ArrowRight' || k === 'Enter' || k === ' ') { e.preventDefault(); i === WELCOME.length - 1 ? close() : go(1); }
    else if (k === 'ArrowLeft') go(-1);
    else if (k === 'Escape') close();
    else return;
    e.stopPropagation();
  };
  addEventListener('keydown', key, true);
  paint();
}
