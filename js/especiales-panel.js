// Colección del estado: ventana completa, como el catálogo de dev. Tres columnas: el menú de texto (oficios,
// rincones, joyas; cada sección se pliega), el visor 3D (js/visor.js) que gira solo, se arrastra y se ve «sola»
// o «en isla», y la ficha de la pieza a la derecha (qué es, qué suma, cómo se consigue). El menú y la ficha se
// pueden ocultar para ver la pieza en grande. Lo bloqueado se ve apagado con candado.
// También aquí: la presentación de una pieza recién abierta (revealPiece / showReveal).
import { ESPECIALES, basicos, unlocked, oficiosVistos } from './especiales.js';
import { enqueue } from './cola.js';
import { BUILDINGS, PIECES } from './engine.js';
import { openSheet } from './sheet.js';
import { LOCK } from './iconos.js';
import * as store from './store.js';
import { GENERIC } from './buildings.js';
// descripción de cada oficio (la del catálogo de genéricos, sin la «Propuesta» de puntos)
const ODESC = Object.fromEntries(GENERIC.flatMap(([, , list]) => list.map(([id, , t]) => [id, t.split(' Propuesta')[0]])));

let models = null;
async function loadModels(world) {
  if (models) return models;
  const [{ cdmxModels }, { otrosModels }] = await Promise.all([import('./cdmx.js'), import('./bld-otros.js')]);
  models = { ...otrosModels(world.modelCtx), ...cdmxModels(world.modelCtx) };
  return models;
}

const ONE = { o: 'Oficio', r: 'Rincón', j: 'Joya' };
const GROUP = { o: 'Oficios', r: 'Rincones', j: 'Joyas' };
// los rincones de calle se ven «en isla» conectados con otros (como en dev)
const LINKED = new Set(['calle', 'tianguis', 'avenida', 'glorieta', 'vecindad', 'pulqueria', 'jardin', 'mercadoFlores', 'metro']);
const NEAR = { trajinera: ['water', 'water', 'water', 'water', 'field', 'field'], xochimilco: ['water', 'water', 'field', 'water', 'water', 'field'], lagoChapultepec: ['forest', 'water', 'forest', 'grass', 'forest', 'water'], munecas: ['water', 'water', 'water', 'field', 'water', 'water'] };

// Presentación de una pieza recién abierta (o la joya que te tocó en la isla): entra en grande.
// Todo pasa por la cola de presentaciones (js/cola.js): de una en una.
export async function revealPiece(host, world, state, kind, id) {
  const got = kind === 'jg', fresh = kind === 'jn'; if (got || fresh) kind = 'j';
  const E = ESPECIALES[state], x = (kind === 'r' ? E.medianos : E.pro).find(m => m.id === id);
  if (!x) return;
  const m = await loadModels(world), fn = m[x.model];
  const src = fn ? world.thumbModel(x.model, () => fn(7), 384) : '';
  const how = got ? 'La conectaste por primera vez. Ya es parte de tu isla y suma sus puntos.' : kind === 'r' ? 'Sale al cumplir encargos.' : fresh ? 'En tu próxima isla aparece escondida cerca: conéctala.' : 'Aparece escondida cerca de tus islas: conéctala.';
  return showReveal(host, { tag: got ? '¡Logro desbloqueado!' : fresh ? '¡Abriste una joya!' : kind === 'r' ? '¡Nuevo rincón!' : '¡Nueva joya!', tier: kind, name: x.name, img: src, text: x.desc || '', how });
}
// tarjeta de presentación (también para la primera evolución: antes → después). Detrás, ondas de hexágono.
export function showReveal(host, opts) { return enqueue(() => revealNow(host, opts)); }
function revealNow(host, { tag, tier = 'r', name, img = '', before = '', text = '', how = '' }) {
  return new Promise(done => {
    const el = document.createElement('div');
    el.className = 'reveal';
    el.innerHTML = `<div class="rv-hexes"><i></i><i></i><i></i></div><div class="rv-card${before ? ' wide' : ''}">
        <div class="rv-img${before ? ' pair' : ''}">${before ? `<img class="b" src="${before}" alt=""><svg class="arrow" viewBox="0 0 24 24"><path d="M4 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ''}${img ? `<img class="a" src="${img}" alt="">` : ''}</div>
        <span class="tier t-${tier}">${tag}</span>
        <h3>${name}</h3>${text ? `<p>${text}</p>` : ''}${how ? `<p class="how">${how}</p>` : ''}
        <button class="hud-btn wide">¡Qué bien!</button></div>`;
    host.appendChild(el);
    requestAnimationFrame(() => el.classList.add('on'));
    const close = () => { removeEventListener('keydown', key, true); el.classList.remove('on'); setTimeout(() => { el.remove(); done(); }, 300); };
    const key = e => { if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); close(); } };
    addEventListener('keydown', key, true);
    el.querySelector('button').onclick = close;
    el.addEventListener('pointerdown', e => { if (e.target === el) close(); });
  });
}

const CHEV = '<svg viewBox="0 0 24 24"><path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PANEL = '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 5v14" stroke="currentColor" stroke-width="2"/></svg>';
const PANEL_R = '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15 5v14" stroke="currentColor" stroke-width="2"/></svg>';

export function openEspeciales(host, world, state) {
  const E = ESPECIALES[state];
  if (!E) return;
  const u = unlocked(state), seen = oficiosVistos(state);
  const starsTotal = store.getJSON('progreso', {})[state]?.starsTotal || 0;
  const terrOf = id => BUILDINGS[id]?.rules.find(r => r.t)?.t || BUILDINGS[id]?.rules.find(r => r.touch)?.touch || 'town';
  const items = [
    ...basicos(state).map(x => ({ ...x, tier: 'o', open: seen.has(x.id), desc: ODESC[x.id], rule: x.text, view: { building: x.id, edges: Array(6).fill(terrOf(x.id)) } })),
    ...E.medianos.map(x => ({ ...x, tier: 'r', open: u.has(x.id), rule: PIECES[x.id]?.text, how: x.text, view: { model: x.model, links: LINKED.has(x.id), near: NEAR[x.id] } })),
    ...E.pro.map(x => ({ ...x, tier: 'j', open: u.has(x.id), rule: PIECES[x.id]?.text, how: x.text, view: { model: x.model, near: NEAR[x.id] } })),
  ];
  const nOpen = t => items.filter(x => x.tier === t && x.open).length, nAll = t => items.filter(x => x.tier === t).length;
  const prefs = store.getJSON('coleccion-vista', { fold: [], nav: true, info: true });
  const sh = openSheet(host, {
    title: `Colección de ${state}`, size: 'full',
    sub: `${items.filter(x => x.open).length} de ${items.length} piezas abiertas`,
    body: `<div class="cat2${prefs.nav ? '' : ' no-nav'}${prefs.info ? '' : ' no-info'}">
      <nav class="cat-nav">${['o', 'r', 'j'].map(t => `<section class="cat-sec t-${t}${prefs.fold.includes(t) ? ' fold' : ''}" data-t="${t}">
          <button class="cat-h" aria-expanded="${!prefs.fold.includes(t)}"><span class="nm">${GROUP[t]}</span><span class="ct"><b>${nOpen(t)}</b> / ${nAll(t)}</span>${CHEV}<i class="pr"><i style="width:${nOpen(t) / nAll(t) * 100}%"></i></i></button>
          <ul>${items.map((x, i) => x.tier !== t ? '' : `<li><button class="cat-it ${x.open ? 'open' : 'lock'}" data-i="${i}"><i></i><span>${x.name}</span>${x.open ? '' : `<em>${LOCK}</em>`}</button></li>`).join('')}</ul></section>`).join('')}</nav>
      <section class="cat-stage">
        <button class="cat-tg nav" data-tg="nav" title="Ocultar o ver la lista">${PANEL}</button>
        <button class="cat-tg info" data-tg="info" title="Ocultar o ver la ficha">${PANEL_R}</button>
        <span class="cat-lock">${LOCK}</span>
        <div class="cat-mode"><button data-m="sola" class="on">Sola</button><button data-m="isla">En isla</button></div>
        <button class="cat-arrow prev hx" aria-label="Anterior"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <button class="cat-arrow next hx" aria-label="Siguiente"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </section>
      <article class="cat-info"></article></div>`,
    onClose: () => viewer?.stop(),
  });
  const root = sh.body.querySelector('.cat2'), stage = sh.body.querySelector('.cat-stage'), info = sh.body.querySelector('.cat-info');
  let viewer = null, cur = Math.max(0, items.findIndex(x => x.open)), mode = 'sola';
  const ready = Promise.all([import('./visor.js'), loadModels(world)]).then(([V, M]) => {
    if (!sh.el.isConnected) return;
    viewer = V.createViewer(stage, () => M);
    render();
  });
  const save = () => store.setJSON('coleccion-vista', prefs);
  function render() {
    const x = items[cur];
    sh.body.querySelectorAll('.cat-it').forEach(b => b.classList.toggle('sel', +b.dataset.i === cur));
    // si su sección está plegada, se abre para que se vea cuál es
    const sec = sh.body.querySelector(`.cat-sec[data-t="${x.tier}"]`);
    if (sec.classList.contains('fold')) toggleSec(x.tier, false);
    sh.body.querySelector('.cat-it.sel')?.scrollIntoView({ block: 'nearest' });
    stage.classList.toggle('lock', !x.open);
    sh.body.querySelectorAll('.cat-mode button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    const pct = x.tier === 'j' ? Math.min(100, starsTotal / x.stars * 100) : 0;
    const how = x.tier === 'o' ? (x.open ? 'Sale en tus islas al juntar puntos: cada tantos puntos te llega un oficio a la mano.' : 'Todavía no te sale. Junta puntos en una isla: cada tantos puntos te llega un oficio.')
      : !x.open ? x.how
      : x.tier === 'r' ? 'Ya puede salir: cumple un encargo (la loseta con globito) y te llega a la mano. Se pone en un hueco, como loseta.'
      : 'Ya puede salir: cuando tu isla crece, aparece escondida cerca (primero su contorno, luego la pieza en blanco). Pon una loseta junto a ella y es tuya.';
    info.innerHTML = `<div class="ci-head"><span class="tier t-${x.tier}">${ONE[x.tier]}</span><span class="state ${x.open ? 'ok' : ''}">${x.open ? 'Abierto' : `${LOCK}Cerrado`}</span></div>
      <h3>${x.name}</h3>
      ${x.desc ? `<p class="desc">${x.desc}</p>` : ''}
      ${x.rule ? `<div class="ci-box"><h5>Suma</h5><p>${x.rule}</p></div>` : ''}
      <div class="ci-box${x.open ? '' : ' how'}"><h5>${x.open ? 'Cómo sale en la isla' : 'Cómo se abre'}</h5><p>${how}</p>
        ${x.tier === 'j' && !x.open ? `<div class="meter"><i style="--p:${pct}%"></i><span>${starsTotal} de ${x.stars} estrellas en ${state}</span></div>` : ''}</div>
      <div class="ci-foot">${cur + 1} de ${items.length}</div>`;
    viewer?.show(x.view, mode);
  }
  function toggleSec(t, fold) {
    const sec = sh.body.querySelector(`.cat-sec[data-t="${t}"]`);
    fold = fold ?? !sec.classList.contains('fold');
    sec.classList.toggle('fold', fold);
    sec.querySelector('.cat-h').setAttribute('aria-expanded', String(!fold));
    prefs.fold = prefs.fold.filter(x => x !== t).concat(fold ? [t] : []); save();
  }
  sh.body.querySelectorAll('.cat-h').forEach(b => b.onclick = () => toggleSec(b.parentElement.dataset.t));
  sh.body.querySelectorAll('.cat-it').forEach(b => b.onclick = () => { cur = +b.dataset.i; render(); });
  sh.body.querySelectorAll('.cat-mode button').forEach(b => b.onclick = () => { mode = b.dataset.m; render(); });
  sh.body.querySelectorAll('.cat-tg').forEach(b => b.onclick = () => { const k = b.dataset.tg; prefs[k] = !prefs[k]; root.classList.toggle('no-' + k, !prefs[k]); save(); });
  sh.body.querySelector('.prev').onclick = () => { cur = (cur - 1 + items.length) % items.length; render(); };
  sh.body.querySelector('.next').onclick = () => { cur = (cur + 1) % items.length; render(); };
  // flechas del teclado: anterior y siguiente
  const onKey = e => { if (!sh.el.isConnected) return removeEventListener('keydown', onKey, true); if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); sh.body.querySelector('.prev').click(); } if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); sh.body.querySelector('.next').click(); } };
  addEventListener('keydown', onKey, true);
  render();
  return ready;
}
