// Colección del estado: ventana completa, como el catálogo de dev. Tres columnas: el menú de texto (oficios,
// rincones, joyas; cada sección se pliega), el visor 3D (js/visor.js) que gira solo, se arrastra y se ve «sola»
// o «en isla», y la ficha de la pieza a la derecha (qué es, qué suma, cómo se consigue). El menú y la ficha se
// pueden ocultar para ver la pieza en grande. Lo bloqueado se ve apagado con candado.
// También aquí: la presentación de una pieza recién abierta (revealPiece / showReveal).
import { ESPECIALES, basicos, unlocked, oficiosVistos } from './especiales.js';
import { enqueue } from './cola.js';
import { BUILDINGS, PIECES, EVOLUTIONS, DIRS, STATE_RULES, oficioAt, MAX_OFICIOS, MAX_RINCONES, QUEST_TILES, QUEST_POINTS, RETO_POINTS, JOYA_TILES } from './engine.js';
import { openSheet } from './sheet.js';
import { LOCK } from './iconos.js';
import { sfx } from './sfx.js';
import * as store from './store.js';
import { GENERIC } from './buildings.js';
// descripción de cada oficio (la del catálogo de genéricos, sin la «Propuesta» de puntos)
const ODESC = Object.fromEntries(GENERIC.flatMap(([, , list]) => list.map(([id, , t]) => [id, t.split(' Propuesta')[0]])));

// modelos del estado, hechos con el contexto del visor (así la Colección se abre también desde el mapa, sin isla)
async function loadModels() {
  const [{ cdmxModels }, { otrosModels }] = await Promise.all([import('./cdmx.js'), import('./bld-otros.js')]);
  return ctx => ({ ...otrosModels(ctx), ...cdmxModels(ctx) });
}

const ONE = { o: 'Oficio', r: 'Rincón', j: 'Joya', e: 'Evolución' };
const GROUP = { o: 'Oficios', r: 'Rincones', j: 'Joyas', e: 'Evoluciones' };
// Evoluciones como receta en el visor: la loseta (o el grupo) antes y después, alternando.
// Siete losetas: la de en medio (la que se mide) y su anillo, con los terrenos que pide cada evolución.
const CROP_UP = { milpa: 'milpa', hortaliza: 'hortaliza', nopal: 'nopal' };
function evoRecipe(kind) {
  const E = EVOLUTIONS[kind], F = E.from;
  let ring, grows;
  if (E.touch) ring = [E.touch, 'grass', 'forest', 'grass', 'grass', 'forest'];
  else if (E.around) ring = [...Array(6)].map((_, i) => i < E.around[1] ? E.around[0] : F);
  else { ring = Array(6).fill(F); if (E.near) ring[3] = E.near[0]; grows = true; }
  const tiles = [{ q: 0, r: 0, t: F }, ...DIRS.map(([q, r], i) => ({ q, r, t: ring[i] }))];
  const stage = after => ({ radius: 3.7, tiles: tiles.map((x, i) => {
    const up = after && (i === 0 || (grows && x.t === F));
    return { q: x.q, r: x.r, seed: 610 + i * 53, edges: Array(6).fill(x.t), center: i === 0, crop: up && CROP_UP[kind] ? CROP_UP[kind] : undefined, upgrade: up && !CROP_UP[kind] ? kind : undefined };
  }) });
  return { stages: [stage(false), stage(true)] };
}
const TNAME = { grass: 'pradera', forest: 'bosque', field: 'campo', water: 'canal', town: 'pueblo', hill: 'cerro' };
// la fórmula en palabras: «campo + pueblo», «canal + 2 de campo», «5 a 9 de pueblo»
function evoFormula(E) {
  if (E.touch) return `${TNAME[E.from]} + ${TNAME[E.touch]}`;
  if (E.around) return `${TNAME[E.from]} + ${E.around[1]} de ${TNAME[E.around[0]]}`;
  const n = E.size[1] > 99 ? `${E.size[0]} o más` : `${E.size[0]} a ${E.size[1]}`;
  return `${n} losetas de ${TNAME[E.from]} unidas${E.near ? ` + junto a ${E.near.filter(t => t !== 'hill').map(t => TNAME[t]).join(' o ')}` : ''}`;
}
// los rincones de calle se ven «en isla» conectados con otros (como en dev)
const LINKED = new Set(['calle', 'tianguis', 'avenida', 'glorieta', 'vecindad', 'pulqueria', 'jardin', 'mercadoFlores', 'metro']);
const NEAR = { trajinera: ['water', 'water', 'water', 'water', 'field', 'field'], xochimilco: ['water', 'water', 'field', 'water', 'water', 'field'], lagoChapultepec: ['forest', 'water', 'forest', 'grass', 'forest', 'water'], munecas: ['water', 'water', 'water', 'field', 'water', 'water'] };

// Presentación de una pieza recién abierta (o la joya que te tocó en la isla): entra en grande.
// Todo pasa por la cola de presentaciones (js/cola.js): de una en una.
export async function revealPiece(host, world, state, kind, id) {
  const got = kind === 'jg', fresh = kind === 'jn'; if (got || fresh) kind = 'j';
  const E = ESPECIALES[state], x = (kind === 'r' ? E.medianos : E.pro).find(m => m.id === id);
  if (!x) return;
  const m = (await loadModels())(world.modelCtx), fn = m[x.model];
  const src = fn ? world.thumbModel(x.model, () => fn(7), 384) : '';
  const how = got ? 'La conectaste por primera vez. Ya es parte de tu isla y suma sus puntos.' : kind === 'r' ? 'Ya puede salir al cumplir encargos.' : 'Todavía no es tuya: aparecerá escondida cerca de tu próxima isla. Conéctala y te da 5 losetas más.';
  // desbloquear no es encontrar: lo recién abierto (rincón o joya) sale con candado, el candado se rompe y la
  // pieza se pinta; la joya conectada ('jg') sale directo
  return showReveal(host, { tag: got ? '¡Logro desbloqueado!' : kind === 'r' ? '¡Nuevo rincón desbloqueado!' : '¡Nueva joya desbloqueada!', tier: kind, name: x.name, img: src, text: x.desc || '', how, locked: !got });
}
// tarjeta de presentación (también para la primera evolución: antes → después). Detrás, ondas de hexágono.
export function showReveal(host, opts) { return enqueue(() => revealNow(host, opts)); }
// candado en dos piezas (arco y cuerpo) para que se rompa
const LOCK_BREAK = `<div class="rv-lock"><svg class="sh" viewBox="0 0 48 48"><path d="M16 24v-7a8 8 0 0 1 16 0v7" fill="none" stroke="#4a3a2a" stroke-width="5" stroke-linecap="round"/></svg>
  <svg class="bd" viewBox="0 0 48 48"><rect x="9" y="22" width="30" height="21" rx="5" fill="#4a3a2a"/><circle cx="24" cy="31" r="3.2" fill="#fffaf0"/><path d="M24 33v4" stroke="#fffaf0" stroke-width="2.6" stroke-linecap="round"/></svg>
  <i></i><i></i><i></i><i></i><i></i><i></i></div>`;
function revealNow(host, { tag, tier = 'r', name, img = '', before = '', text = '', how = '', locked = false }) {
  return new Promise(done => {
    const el = document.createElement('div');
    el.className = 'reveal';
    el.innerHTML = `<div class="rv-hexes"><i></i><i></i><i></i></div><div class="rv-card${before ? ' wide' : ''}">
        <div class="rv-img${before ? ' pair' : ''}${locked && img ? ' locked' : ''}">${locked && img ? LOCK_BREAK : ''}${before ? `<img class="b" src="${before}" alt=""><svg class="arrow" viewBox="0 0 24 24"><path d="M4 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ''}${img ? `<img class="a" src="${img}" alt="">` : ''}</div>
        <span class="tier t-${tier}">${tag}</span>
        <h3>${name}</h3>${text ? `<p>${text}</p>` : ''}${how ? `<p class="how">${how}</p>` : ''}
        <button class="hud-btn wide">¡Qué bien!</button></div>`;
    host.appendChild(el);
    requestAnimationFrame(() => el.classList.add('on'));
    // el candado: tiembla, se rompe y la pieza se pinta
    const lk = el.querySelector('.rv-img.locked'), timers = [];
    if (lk) {
      timers.push(setTimeout(() => lk.classList.add('shake'), 750));
      timers.push(setTimeout(() => { lk.classList.add('open'); sfx.crack(); }, 1350));
    }
    const close = () => { timers.forEach(clearTimeout); removeEventListener('keydown', key, true); el.classList.remove('on'); setTimeout(() => { el.remove(); done(); }, 300); };
    const key = e => { if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); close(); } };
    addEventListener('keydown', key, true);
    el.querySelector('button').onclick = close;
    el.addEventListener('pointerdown', e => { if (e.target === el) close(); });
  });
}

const CHEV = '<svg viewBox="0 0 24 24"><path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PANEL = '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 5v14" stroke="currentColor" stroke-width="2"/></svg>';
const PANEL_R = '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15 5v14" stroke="currentColor" stroke-width="2"/></svg>';

// host: donde se abre la hoja (la interfaz de la isla o el mapa). Ya no necesita el mundo de la isla.
export function openEspeciales(host, state) {
  const E = ESPECIALES[state];
  if (!E) return;
  const u = unlocked(state), seen = oficiosVistos(state);
  const starsTotal = store.getJSON('progreso', {})[state]?.starsTotal || 0;
  const terrOf = id => BUILDINGS[id]?.rules.find(r => r.t)?.t || BUILDINGS[id]?.rules.find(r => r.touch)?.touch || 'town';
  const items = [
    ...basicos(state).map(x => ({ ...x, tier: 'o', open: seen.has(x.id), desc: ODESC[x.id], rule: x.text, view: { building: x.id, edges: Array(6).fill(terrOf(x.id)) } })),
    ...E.medianos.map(x => ({ ...x, tier: 'r', open: u.has(x.id), rule: PIECES[x.id]?.text, how: x.text, view: { model: x.model, links: LINKED.has(x.id), near: NEAR[x.id] } })),
    ...E.pro.map(x => ({ ...x, tier: 'j', open: u.has(x.id), rule: PIECES[x.id]?.text, how: x.text, view: { model: x.model, near: NEAR[x.id] } })),
    // evoluciones: no se ganan ni se guardan, se forman en cada isla; van aparte, como referencia
    ...(STATE_RULES[state]?.evolutions || Object.keys(EVOLUTIONS)).map(k => EVOLUTIONS[k] && ({ id: k, name: EVOLUTIONS[k].name, tier: 'e', open: true, E: EVOLUTIONS[k], view: evoRecipe(k) })).filter(Boolean),
  ];
  const pieces = items.filter(x => x.tier !== 'e');
  const nOpen = t => items.filter(x => x.tier === t && x.open).length, nAll = t => items.filter(x => x.tier === t).length;
  // de inicio, solo el primer grupo abierto (lo que el jugador ya guardó se respeta)
  // los grupos SIEMPRE empiezan igual: el primero abierto y los demás plegados (no se guarda cómo se dejaron);
  // lo que sí se guarda es si la lista y la ficha están a la vista
  const prefs = { nav: true, info: true, ...store.getJSON('coleccion-vista', {}), fold: ['r', 'j', 'e'] };
  const sec = t => `<section class="cat-sec t-${t}${prefs.fold.includes(t) ? ' fold' : ''}" data-t="${t}">
          <button class="cat-h" aria-expanded="${!prefs.fold.includes(t)}"><span class="nm">${GROUP[t]}</span>${t === 'e' ? `<span class="ct">${nAll(t)}</span>${CHEV}` : `<span class="ct"><b>${nOpen(t)}</b> / ${nAll(t)}</span>${CHEV}<i class="pr"><i style="width:${nOpen(t) / nAll(t) * 100}%"></i></i>`}</button>
          <ul>${items.map((x, i) => x.tier !== t ? '' : `<li><button class="cat-it ${x.open ? 'open' : 'lock'}" data-i="${i}"><i></i><span>${x.name}</span>${x.open ? '' : `<em>${LOCK}</em>`}</button></li>`).join('')}</ul></section>`;
  const sh = openSheet(host, {
    title: `Colección de ${state}`, size: 'full',
    sub: `${pieces.filter(x => x.open).length} de ${pieces.length} piezas abiertas`,
    body: `<div class="cat2${prefs.nav ? '' : ' no-nav'}${prefs.info ? '' : ' no-info'}">
      <nav class="cat-nav"><h6 class="cat-kind">Se ganan y se guardan</h6>${['o', 'r', 'j'].map(sec).join('')}
        <h6 class="cat-kind">Se forman en cada isla</h6>${sec('e')}</nav>
      <section class="cat-stage">
        <button class="cat-tg nav" data-tg="nav" title="Ocultar o ver la lista">${PANEL}</button>
        <button class="cat-tg info" data-tg="info" title="Ocultar o ver la ficha">${PANEL_R}</button>
        <span class="cat-lock">${LOCK}</span>
        <span class="cat-step"></span>
        <div class="cat-mode"><button data-m="sola" class="on">Sola</button><button data-m="isla">En isla</button></div>
        <button class="cat-arrow prev hx" aria-label="Anterior"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <button class="cat-arrow next hx" aria-label="Siguiente"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </section>
      <article class="cat-info"></article></div>`,
    onClose: () => viewer?.stop(),
  });
  const root = sh.body.querySelector('.cat2'), stage = sh.body.querySelector('.cat-stage'), info = sh.body.querySelector('.cat-info');
  let viewer = null, cur = Math.max(0, items.findIndex(x => x.open && x.tier === items[0].tier)), mode = 'sola';
  const step = stage.querySelector('.cat-step');
  const ready = Promise.all([import('./visor.js'), loadModels()]).then(([V, M]) => {
    if (!sh.el.isConnected) return;
    viewer = V.createViewer(stage, M);
    render();
  });
  const save = () => store.setJSON('coleccion-vista', { nav: prefs.nav, info: prefs.info });
  function render() {
    const x = items[cur];
    sh.body.querySelectorAll('.cat-it').forEach(b => b.classList.toggle('sel', +b.dataset.i === cur));
    // si su sección está plegada, se abre para que se vea cuál es
    const sec = sh.body.querySelector(`.cat-sec[data-t="${x.tier}"]`);
    if (sec.classList.contains('fold')) toggleSec(x.tier, false);
    // a la vista dentro de la lista (scrollIntoView movería también la página de atrás)
    const it = sh.body.querySelector('.cat-it.sel'), nav = sh.body.querySelector('.cat-nav');
    if (it) { const a = it.getBoundingClientRect(), b = nav.getBoundingClientRect(); if (a.top < b.top) nav.scrollTop -= b.top - a.top + 8; else if (a.bottom > b.bottom) nav.scrollTop += a.bottom - b.bottom + 8; }
    stage.classList.toggle('lock', !x.open);
    stage.classList.toggle('is-recipe', x.tier === 'e');
    sh.body.querySelectorAll('.cat-mode button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    const pct = x.tier === 'j' ? Math.min(100, starsTotal / x.stars * 100) : 0;
    const how = x.tier === 'o' ? (x.open ? 'Sale en tus islas al juntar puntos: cada tantos puntos te llega un oficio a la mano.' : 'Todavía no te sale. Junta puntos en una isla: cada tantos puntos te llega un oficio.')
      : !x.open ? x.how
      : x.tier === 'r' ? 'Ya puede salir: cumple un encargo (la loseta con globito) y te llega a la mano. Se pone en un hueco, como loseta.'
      : 'Ya puede salir: cuando tu isla crece, aparece escondida cerca (primero su contorno, luego la pieza en blanco). Pon una loseta junto a ella y es tuya.';
    if (x.tier === 'e') {
      const E = x.E;
      info.innerHTML = `<div class="ci-head"><span class="tier t-e">Evolución</span><span class="state">Se forma en la isla</span></div>
      <h3>${x.name}</h3>
      <p class="desc">${E.text}</p>
      <div class="ci-box"><h5>Qué necesita</h5><p>${evoFormula(E)}</p></div>
      <div class="ci-box"><h5>Suma</h5><p>+${E.points}${E.size ? ' por cada loseta del grupo' : ''}${E.grows ? '. Si el grupo crece, lo nuevo también evoluciona solo.' : ''}</p></div>
      <div class="ci-box"><h5>En la isla</h5><p>Cuando se cumple, la loseta brilla y tú decides si evoluciona (o la ignoras). No se guarda en la colección: en cada isla la vuelves a formar.</p></div>
      <div class="ci-foot">${cur + 1} de ${items.length}</div>`;
      viewer?.show(x.view, 'sola', i => { step.textContent = i ? 'Después' : 'Antes'; });
      return;
    }
    step.textContent = '';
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
    prefs.fold = prefs.fold.filter(x => x !== t).concat(fold ? [t] : []);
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

// ---------- Ayuda: la misma ventana que la Colección (lista · visor 3D · ficha) ----------
// Mezclas y grupos de iguales como receta animada (antes → después); los premios con una pieza de ejemplo;
// y los controles. Nada se bloquea: es para consultar.
const isle = (list, radius = 3.7) => ({ stages: [{ radius, tiles: [[0, 0], ...DIRS].map(([q, r], i) => ({ q, r, seed: 300 + i * 41, edges: Array(6).fill(list[i % list.length]), center: i === 0 })) }] });
const KEYS = [
  ['Q E R', 'girar la loseta (o clic derecho, o tocar otra vez su pieza)'], ['Z · X', 'deshacer · rehacer'],
  ['Flechas', 'mover el lugar; Enter pone, Esc cancela'], ['1–9 · Tab', 'escoger de la mano'],
  ['A D', 'girar la vista (o arrastrar con el ratón)'], ['W S', 'acercar y alejar (o la rueda; en el trackpad, pellizcar)'],
  ['Mayús', 'con arrastrar (o clic derecho) mueve la vista'], ['C', 'regresa la vista al centro'], ['?', 'esta ayuda'],
];
export function openAyuda(host, state = 'CDMX') {
  const E = ESPECIALES[state] || {}, kinds = STATE_RULES[state]?.evolutions || Object.keys(EVOLUTIONS);
  const evo = k => EVOLUTIONS[k] && { id: k, name: EVOLUTIONS[k].name, g: (EVOLUTIONS[k].touch || EVOLUTIONS[k].around || EVOLUTIONS[k].near) ? 'm' : 'i', tier: 'e', E: EVOLUTIONS[k], view: evoRecipe(k) };
  const o1 = basicos(state)[0], r1 = E.medianos?.[0], j1 = E.pro?.[0];
  const items = [
    ...kinds.map(evo).filter(Boolean),
    o1 && { g: 'p', tier: 'o', name: 'Oficios', view: { building: o1.id, edges: Array(6).fill('field') },
      desc: 'Edificios que suman por lo que tienen alrededor.',
      boxes: [['Cómo se ganan', `Con puntos: el primero a los ${oficioAt(0)}, luego a los ${oficioAt(1)}, ${oficioAt(2)}… (cada uno pide más). Hasta ${MAX_OFICIOS} por isla.`],
        ['En la isla', 'Te llegan a la mano. Ponlos sobre una loseta: suman por las orillas de su terreno que tengan alrededor.']] },
    { g: 'p', tier: 'e', name: 'Encargos', view: isle(['water', 'water', 'grass', 'water', 'field', 'water', 'grass']),
      desc: 'Algunas losetas traen un globito con el ícono de un terreno y un número.',
      boxes: [['Cómo se cumplen', 'Cada orilla de ese terreno que unas a su grupo baja el número en uno; llévalo a cero. Lo que ya está unido también cuenta.'],
        ['Qué dan', `+${QUEST_TILES} losetas, +${QUEST_POINTS} puntos y un rincón del estado. Si el grupo se cierra sin salidas antes de llegar, se pierde.`]] },
    r1 && { g: 'p', tier: 'r', name: 'Rincones', view: { model: r1.model }, desc: 'Losetas propias del estado, como el kiosko o el tianguis.',
      boxes: [['Cómo se ganan', `Cumpliendo encargos (hasta ${MAX_RINCONES} por isla). Algunos primero se abren logrando algo en una isla.`], ['En la isla', 'Se ponen en un hueco, como loseta, y suman por lo que tienen alrededor.']] },
    j1 && { g: 'p', tier: 'j', name: 'Joyas', view: { model: j1.model }, desc: 'Los lugares famosos del estado.',
      boxes: [['Cómo se abren', 'Con estrellas: las de tus puntos y las de los retos, sumadas en el estado.'], ['En la isla', `Cuando tu isla crece, una joya abierta aparece escondida cerca. Pon una loseta junto a ella: se conecta, queda en tu isla y te da +${JOYA_TILES} losetas.`]] },
    { g: 'p', tier: 'e', name: 'Retos y estrellas', view: isle(['town', 'grass', 'forest', 'field', 'water', 'grass', 'town']),
      desc: 'Cada isla trae tres retos y tres estrellas por puntos.',
      boxes: [['Retos', `Míralos en el tercer círculo del marcador. Cada uno que cumplas da +${RETO_POINTS} y una estrella más para tu colección.`], ['Estrellas', 'Las ganas con puntos. Toca los círculos del marcador para ver cuánto te falta. Juntas abren las joyas del estado.']] },
    { g: 'c', tier: 'e', name: 'Teclado y ratón', view: isle(['grass', 'forest', 'grass', 'field', 'grass', 'water', 'town']), keys: true,
      desc: 'Todo se puede hacer con el ratón; el teclado es un atajo.' },
  ].filter(Boolean).sort((a, b) => 'mipc'.indexOf(a.g) - 'mipc'.indexOf(b.g));
  const GROUPS = { m: 'Mezclas', i: 'Grupos de iguales', p: 'Premios', c: 'Controles' };
  const sec = g => `<section class="cat-sec" data-t="${g}"><h6 class="cat-kind">${GROUPS[g]}</h6>
    <ul>${items.map((x, i) => x.g !== g ? '' : `<li><button class="cat-it open" data-i="${i}"><i></i><span>${x.name}</span></button></li>`).join('')}</ul></section>`;
  const sh = openSheet(host, {
    title: 'Ayuda', size: 'full', sub: 'Qué hace cada mezcla, qué se gana y cómo se juega con el teclado',
    body: `<div class="cat2 ayuda"><nav class="cat-nav">${['m', 'i', 'p', 'c'].map(sec).join('')}</nav>
      <section class="cat-stage"><span class="cat-step"></span>
        <button class="cat-arrow prev hx" aria-label="Anterior"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <button class="cat-arrow next hx" aria-label="Siguiente"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </section><article class="cat-info"></article></div>`,
    onClose: () => viewer?.stop(),
  });
  const stage = sh.body.querySelector('.cat-stage'), info = sh.body.querySelector('.cat-info'), step = stage.querySelector('.cat-step');
  let viewer = null, cur = 0;
  const ready = Promise.all([import('./visor.js'), loadModels()]).then(([V, M]) => { if (!sh.el.isConnected) return; viewer = V.createViewer(stage, M); render(); });
  function render() {
    const x = items[cur];
    sh.body.querySelectorAll('.cat-it').forEach(b => b.classList.toggle('sel', +b.dataset.i === cur));
    const box = (h, p) => `<div class="ci-box"><h5>${h}</h5><p>${p}</p></div>`;
    if (x.E) {
      info.innerHTML = `<div class="ci-head"><span class="tier t-e">${x.g === 'm' ? 'Mezcla' : 'Grupo de iguales'}</span></div><h3>${x.name}</h3><p class="desc">${x.E.text}</p>
        ${box('Qué necesita', evoFormula(x.E))}${box('Suma', `+${x.E.points}${x.E.size ? ' por cada loseta del grupo' : ''}${x.E.grows ? '. Si el grupo crece, lo nuevo también evoluciona solo.' : ''}`)}
        ${box('En la isla', 'Cuando se cumple, sale su etiqueta sobre la isla y tú decides si evoluciona.')}`;
    } else {
      info.innerHTML = `<div class="ci-head"><span class="tier t-${x.tier}">${GROUPS[x.g] === 'Premios' ? 'Premio' : 'Controles'}</span></div><h3>${x.name}</h3><p class="desc">${x.desc}</p>
        ${(x.boxes || []).map(([h, p]) => box(h, p)).join('')}
        ${x.keys ? `<dl class="ci-keys">${KEYS.map(([k, t]) => `<dt>${k.split(' ').map(c => c === '·' ? '<i>·</i>' : `<kbd>${c}</kbd>`).join('')}</dt><dd>${t}</dd>`).join('')}</dl>` : ''}`;
    }
    step.textContent = '';
    viewer?.show(x.view, 'sola', x.E ? (i => { step.textContent = i ? 'Después' : 'Antes'; }) : undefined);
  }
  sh.body.querySelectorAll('.cat-it').forEach(b => b.onclick = () => { cur = +b.dataset.i; render(); });
  sh.body.querySelector('.prev').onclick = () => { cur = (cur - 1 + items.length) % items.length; render(); };
  sh.body.querySelector('.next').onclick = () => { cur = (cur + 1) % items.length; render(); };
  const onKey = e => { if (!sh.el.isConnected) return removeEventListener('keydown', onKey, true); if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); sh.body.querySelector('.prev').click(); } if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); sh.body.querySelector('.next').click(); } };
  addEventListener('keydown', onKey, true);
  render();
  return ready;
}
