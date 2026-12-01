// Colección del estado: ventana completa, como el catálogo de dev. Tres columnas: el menú de texto (oficios,
// rincones, joyas; cada sección se pliega), el visor 3D (js/visor.js) que gira solo, se arrastra y se ve «sola»
// o «en isla», y la ficha de la pieza a la derecha (qué es, qué suma, cómo se consigue). El menú y la ficha se
// pueden ocultar para ver la pieza en grande. Lo bloqueado se ve apagado con candado.
// También aquí: la presentación de una pieza recién abierta (revealPiece / showReveal).
import { ESPECIALES, basicos, unlocked, oficiosVistos, resumen } from './especiales.js';
import { STAR } from './hud.js';
import { selloHTML, fillSellos } from './sellos.js';
import { GRANDE_OF } from './cdmx-grandes.js';
import { enqueue } from './cola.js';
import { BUILDINGS, PIECES, EVOLUTIONS, DIRS, STATE_RULES, touchOf, evolutionsOf } from './engine.js';
import { openSheet } from './sheet.js';
import { LOCK, CLOSE } from './iconos.js';
import { sfx } from './sfx.js';
import * as store from './store.js';
import { GENERIC } from './buildings.js';
import { historiaDe } from './historias.js';
import { ESTADOS } from './estados.js';
// nombre del estado para los títulos (CDMX se queda así: es como se le dice)
const nombreDe = s => s === 'CDMX' ? 'CDMX' : ESTADOS.find(x => x[0] === s)?.[1] || s;
// descripción de cada oficio (la del catálogo de genéricos, sin la «Propuesta» de puntos)
const ODESC = Object.fromEntries(GENERIC.flatMap(([, , list]) => list.map(([id, , t]) => [id, t.split(' Propuesta')[0]])));

// modelos del estado, hechos con el contexto del visor (así la Colección se abre también desde el mapa, sin isla)
async function loadModels() {
  const [{ cdmxModels }, { otrosModels }, { estadosModels }] = await Promise.all([import('./cdmx.js'), import('./bld-otros.js'), import('./piezas-estados.js')]);
  return ctx => ({ ...otrosModels(ctx), ...cdmxModels(ctx), ...estadosModels(ctx) });
}

const ONE = { o: 'Oficio', r: 'Rincón', j: 'Joya', e: 'Evolución' };
const GROUP = { o: 'Oficios', r: 'Rincones', j: 'Joyas', e: 'Evoluciones' };
// Evoluciones como receta en el visor: la loseta (o el grupo) antes y después, alternando.
// Siete losetas: la de en medio (la que se mide) y su anillo, con los terrenos que pide cada evolución.
const CROP_UP = { milpa: 'milpa', hortaliza: 'hortaliza', nopal: 'nopal', huerta: 'huerta' };
const T6 = t => Array(6).fill(t);
function evoRecipe(kind) {
  const E = EVOLUTIONS[kind], F = E.from;
  // el oficio que sube: al centro sobre su terreno, con 3 vecinas ya transformadas (la taquería: 3 oficios)
  if (E.oficio) {
    const N = EVOLUTIONS[E.need], f = N?.from || 'town';
    const ring = DIRS.map(([q, r], i) => ({ q, r, seed: 640 + i * 31, edges: T6(i < 3 ? f : i === 3 ? 'grass' : 'forest'), center: true,
      ...(i < 3 && N ? (CROP_UP[E.need] ? { crop: CROP_UP[E.need] } : { upgrade: E.need }) : {}),
      ...(i < 3 && !N ? { building: ['tortilleria', 'tiendita', 'lavaderos'][i] } : {}) }));
    const stage = after => ({ radius: 3.7, tiles: [{ q: 0, r: 0, seed: 611, edges: T6(f), building: after ? kind : E.oficio }, ...ring] });
    return { stages: [stage(false), stage(true)] };
  }
  // junto a su oficio (sin otra manera): el oficio al centro y sus vecinas del terreno se transforman
  if (E.by && !E.touch) {
    const ring = DIRS.map(([q, r], i) => ({ q, r, t: i === 4 ? 'grass' : F }));
    const stage = after => ({ radius: 3.7, tiles: [{ q: 0, r: 0, seed: 611, edges: T6(F), building: E.by },
      ...ring.map((x, i) => ({ q: x.q, r: x.r, seed: 640 + i * 31, edges: T6(x.t), center: true, upgrade: after && x.t === F ? kind : undefined }))] });
    return { stages: [stage(false), stage(true)] };
  }
  let ring, grows;
  if (E.touch) { const tt = touchOf(E), filler = ['grass', 'forest', 'grass', 'forest'].map(x => x === F ? 'water' : x); ring = [tt[0], ...filler.slice(0, 2), tt[1] || filler[2], filler[3], filler[0]]; }
  else if (E.around) ring = [...Array(6)].map((_, i) => i < E.around[1] ? E.around[0] : F);
  else { ring = Array(6).fill(F); if (E.near) ring[3] = E.near[0]; grows = true; }
  const tiles = [{ q: 0, r: 0, t: F }, ...DIRS.map(([q, r], i) => ({ q, r, t: ring[i] }))];
  const stage = after => ({ radius: 3.7, tiles: tiles.map((x, i) => {
    const up = after && (i === 0 || (grows && x.t === F));
    return { q: x.q, r: x.r, seed: 610 + i * 53, edges: Array(6).fill(x.t), center: i === 0, crop: up && CROP_UP[kind] ? CROP_UP[kind] : undefined, upgrade: up && !CROP_UP[kind] ? kind : undefined };
  }) });
  return { stages: [stage(false), stage(true)] };
}
const TNAME = { grass: 'pradera', forest: 'bosque', field: 'campo', water: 'canal', town: 'pueblo', hill: 'cerro', beach: 'playa', sea: 'mar', jungle: 'selva', desert: 'desierto' };
// la fórmula en palabras: «campo + pueblo», «canal + 2 de campo», «5 a 9 de pueblo»
function evoFormula(E) {
  if (E.oficio) { const k = Object.keys(EVOLUTIONS).find(x => EVOLUTIONS[x] === E); return `${BUILDINGS[E.oficio].name} con ${E.need === 'pieza' ? '3 piezas de la colección' : '3 de ' + EVOLUTIONS[E.need].name.toLowerCase()} a su lado. Ya grande: ${BUILDINGS[k]?.text || ''}`; }
  if (E.by && !E.touch) return `${TNAME[E.from]} junto a ${BUILDINGS[E.by].name.toLowerCase()}`;
  if (E.touch && E.by) return `${TNAME[E.from]} + ${touchOf(E).map(t => TNAME[t]).join(' y ')}, o junto a ${BUILDINGS[E.by].name.toLowerCase()}`;
  if (E.touch) return `${TNAME[E.from]} + ${touchOf(E).map(t => TNAME[t]).join(' y ')}`;
  if (E.around) return `${TNAME[E.from]} + ${E.around[1]} de ${TNAME[E.around[0]]}`;
  const n = E.size[1] > 99 ? `${E.size[0]} o más` : `${E.size[0]} a ${E.size[1]}`;
  return `${n} losetas de ${TNAME[E.from]} unidas${E.near ? ` + junto a ${E.near.filter(t => t !== 'hill').map(t => TNAME[t]).join(' o ')}` : ''}`;
}
// los rincones de calle se ven «en isla» conectados con otros (como en dev)
const LINKED = new Set(['calle', 'tianguis', 'avenida', 'glorieta', 'vecindad', 'pulqueria', 'jardin', 'mercadoFlores', 'metro']);
const NEAR = { trajinera: ['water', 'water', 'water', 'water', 'field', 'field'], xochimilco: ['water', 'water', 'field', 'water', 'water', 'field'], lagoChapultepec: ['forest', 'water', 'forest', 'grass', 'forest', 'water'], munecas: ['water', 'water', 'water', 'field', 'water', 'water'] };

// Presentación de una pieza recién abierta (o la joya que te tocó en la isla): entra en grande.
// Todo pasa por la cola de presentaciones (js/cola.js): de una en una.
// foto de la pieza para las presentaciones: la grande completa (joya de 7, rincón de 3) si tiene; si no, la de una loseta
async function pieceImg(world, x) {
  if (GRANDE_OF[x.id]) { const { grandesModels } = await import('./cdmx-grandes.js'); const G = grandesModels(world.modelCtx)[GRANDE_OF[x.id]]; const { sidesNb } = await import('./engine.js'); return world.thumbModel('g-' + x.id, () => G.make(sidesNb(x.id)), 768); }
  const fn = (await loadModels())(world.modelCtx)[x.model];
  return fn ? world.thumbModel(x.model, () => fn(7), 768) : '';
}
// joya conectada por primera vez: tarjeta directa, como el oficio nuevo (hud.earnJoya)
export async function joyaConectada(hud, world, state, id) {
  const x = ESPECIALES[state]?.pro.find(m => m.id === id);
  if (!x) return;
  return hud.earnJoya({ name: x.name, img: await pieceImg(world, x) });
}
export async function revealPiece(host, world, state, kind, id) {
  const got = kind === 'jg', fresh = kind === 'jn'; if (got || fresh) kind = 'j';
  const E = ESPECIALES[state], x = (kind === 'r' ? E.medianos : E.pro).find(m => m.id === id);
  if (!x) return;
  const src = await pieceImg(world, x);
  const how = got ? 'La conectaste por primera vez. Ya es parte de tu isla y suma sus puntos.' : kind === 'r' ? 'Ya puede salir al cumplir encargos.' : 'Todavía no es tuya: aparecerá escondida cerca de tu próxima isla. Conéctala y te da 5 losetas más.';
  // desbloquear no es encontrar: lo recién abierto (rincón o joya) sale con candado, el candado se rompe y la
  // pieza se pinta; la joya conectada ('jg') sale directo
  const count = kind === 'j' ? `La joya ${E.pro.indexOf(x) + 1} de ${E.pro.length}` : '';
  return showReveal(host, { tag: got ? '¡Logro desbloqueado!' : kind === 'r' ? '¡Nuevo rincón desbloqueado!' : '¡Nueva joya desbloqueada!', tier: kind, name: x.name, img: src, text: x.desc || '', how, count, locked: !got });
}

// EVOLUCIÓN nueva (30 nov): no es un premio, es tu isla cambiando. La isla se acerca a la loseta y la ves cambiar
// ahí mismo (island.js presentEvo); aquí solo el letrero de papel abajo con su nombre y su regla. Sin fondo oscuro
// ni botón; se va solo (o con clic).
export function showEvolucion(host, { from, name, text = '' }) {
  return enqueue(() => new Promise(done => {
    const el = document.createElement('div');
    el.className = 'evo-new';
    const de = TNAME[from] ? TNAME[from][0].toUpperCase() + TNAME[from].slice(1) : '';
    el.innerHTML = `<h3>${de ? `<span>${de}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ''}${name}</h3>${text ? `<p>${text}</p>` : ''}`;
    host.appendChild(el);
    const t0 = setTimeout(() => el.classList.add('on'), 350);
    let gone = false;
    const close = () => { if (gone) return; gone = true; clearTimeout(t0); clearTimeout(t1); el.classList.remove('on'); el.classList.add('off'); setTimeout(() => { el.remove(); done(); }, 400); };
    const t1 = setTimeout(close, 4600);
    el.addEventListener('pointerdown', close);
  }));
}

// SELLO nuevo (30 nov): como sello de pasaporte. Una hoja de papel; el sello cae desde arriba y se ESTAMPA con un
// golpe (la hoja se sacude y queda la marca de tinta alrededor); luego el texto y «De acuerdo».
export function showSelloNuevo(host, { id, name, img, text = '', how = '' }) {
  return enqueue(() => new Promise(done => {
    const el = document.createElement('div');
    el.className = 'sello-new s-' + id;
    el.innerHTML = `<div class="sl-card"><div class="sl-stamp"><i class="sl-ink"></i><img src="${img}" alt=""></div>
      <div class="sl-txt"><span class="sl-k">¡Sello nuevo!</span><h3>${name}</h3>${text ? `<p>${text}</p>` : ''}${how ? `<p class="how">${how}</p>` : ''}
      <button class="hud-btn wide">De acuerdo</button></div></div>`;
    host.appendChild(el);
    requestAnimationFrame(() => el.classList.add('on'));
    // no se cierra hasta que el sello quedó estampado y salió el texto; luego también con clic afuera, Enter o Esc
    let ready = false;
    const timers = [setTimeout(() => { el.classList.add('hit'); sfx.place(0); }, 820), setTimeout(() => { el.classList.add('ready'); ready = true; }, 1450)];
    const close = () => { if (!ready) return; ready = false; timers.forEach(clearTimeout); removeEventListener('keydown', key, true); el.classList.remove('on'); el.classList.add('off'); setTimeout(() => { el.remove(); done(); }, 300); };
    const key = e => { if (['Enter', 'Escape', ' '].includes(e.key)) { e.preventDefault(); e.stopPropagation(); close(); } };
    addEventListener('keydown', key, true);
    el.querySelector('button').onclick = close;
    el.addEventListener('pointerdown', e => { if (!e.target.closest('.sl-card')) close(); });
  }));
}

// tarjeta de presentación (también para la primera evolución: antes → después). Detrás, ondas de hexágono.
export function showReveal(host, opts) { return enqueue(() => revealNow(host, opts)); }
// ficha de una pieza puesta en la isla (clic sobre ella): foto, qué es y su historia
export function showFicha(host, state, x, img) {
  return revealNow(host, { tag: x.tier === 'j' ? 'Joya' : 'Rincón', tier: x.tier, name: x.name, img, text: x.desc || '', story: historiaDe(state, x.id), btn: null });
}
// candado en dos piezas (arco y cuerpo) para que se rompa
const LOCK_BREAK = `<div class="rv-lock"><svg class="sh" viewBox="0 0 48 48"><path d="M16 24v-7a8 8 0 0 1 16 0v7" fill="none" stroke="#4a3a2a" stroke-width="5" stroke-linecap="round"/></svg>
  <svg class="bd" viewBox="0 0 48 48"><rect x="9" y="22" width="30" height="21" rx="5" fill="#4a3a2a"/><circle cx="24" cy="31" r="3.2" fill="#fffaf0"/><path d="M24 33v4" stroke="#fffaf0" stroke-width="2.6" stroke-linecap="round"/></svg>
  <i></i><i></i><i></i><i></i><i></i><i></i></div>`;
function revealNow(host, { tag, tier = 'r', name, img = '', before = '', text = '', how = '', count = '', story = '', btn = 'De acuerdo', locked = false }) {
  return new Promise(done => {
    const el = document.createElement('div');
    // la joya pesa más que el rincón: tarjeta más grande, candado más lento y su propio sonido (.reveal.t-j)
    el.className = 'reveal t-' + tier;
    el.innerHTML = `<div class="rv-hexes"><i></i><i></i><i></i></div><div class="rv-card${before ? ' wide' : ''}${story ? ' ficha' : ''}">
        <div class="rv-img${before ? ' pair' : ''}${locked && img ? ' locked' : ''}">${locked && img ? LOCK_BREAK : ''}${before ? `<img class="b" src="${before}" alt=""><svg class="arrow" viewBox="0 0 24 24"><path d="M4 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ''}${img ? `<img class="a" src="${img}" alt="">` : ''}</div>
        <span class="tier t-${tier}">${tag}</span>
        <h3>${name}</h3>${count ? `<span class="rv-n">${count}</span>` : ''}${text ? `<p>${text}</p>` : ''}${how ? `<p class="how">${how}</p>` : ''}${story ? `<section class="ci-story"><h5>Historia</h5><p>${story}</p></section>` : ''}
        ${btn ? `<button class="hud-btn wide">${btn}</button>` : `<button class="sheet-x rv-x" aria-label="Cerrar">${CLOSE}</button>`}</div>`;
    host.appendChild(el);
    requestAnimationFrame(() => el.classList.add('on'));
    // el candado: tiembla, se rompe y la pieza se pinta
    const lk = el.querySelector('.rv-img.locked'), timers = [];
    if (lk) {
      const J = tier === 'j';
      timers.push(setTimeout(() => lk.classList.add('shake'), J ? 1100 : 750));
      timers.push(setTimeout(() => { lk.classList.add('open'); J ? sfx.joya() : sfx.crack(); }, J ? 1900 : 1350));
    }
    // no se cierra hasta que termina la animación (el candado roto y la pieza pintada); entonces sale el botón y
    // también se cierra con clic afuera, Enter o Esc. La ficha (sin animación) está lista de una vez.
    let ready = false;
    const setReady = () => { ready = true; el.classList.add('ready'); };
    if (!btn) setReady(); else timers.push(setTimeout(setReady, lk ? (tier === 'j' ? 2600 : 1950) : 900));
    const close = () => { if (!ready) return; ready = false; timers.forEach(clearTimeout); removeEventListener('keydown', key, true); el.classList.remove('on'); setTimeout(() => { el.remove(); done(); }, 300); };
    const key = e => { if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); close(); } };
    addEventListener('keydown', key, true);
    el.querySelector('.rv-card > button').onclick = close;
    el.addEventListener('pointerdown', e => { if (!e.target.closest('.rv-card')) close(); });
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
  // Evoluciones con oficio (29 nov): en «Evoluciones», agrupadas bajo su oficio: lo que transforma a su lado (pradera
  // en flor…) y su nivel 2 (molino de nixtamal…). grp = el oficio del grupo; lvl = nivel del oficio.
  const evos = evolutionsOf(state).filter(k => EVOLUTIONS[k]);
  const onlyBy = k => EVOLUTIONS[k].by && !EVOLUTIONS[k].touch; // solo junto a su oficio
  const withOficio = basicos(state).flatMap(o => evos.filter(k => (onlyBy(k) && EVOLUTIONS[k].by === o.id) || EVOLUTIONS[k].oficio === o.id)
    .sort((a, b) => !!EVOLUTIONS[a].oficio - !!EVOLUTIONS[b].oficio)
    .map(k => ({ id: k, name: EVOLUTIONS[k].name, tier: 'e', grp: o.id, grpName: o.name, lvl: EVOLUTIONS[k].oficio ? 2 : 0, open: true, E: EVOLUTIONS[k], view: evoRecipe(k) })));
  const items = [
    ...basicos(state).map(x => ({ ...x, tier: 'o', open: seen.has(x.id), desc: ODESC[x.id], rule: x.text, view: { building: x.id, edges: Array(6).fill(terrOf(x.id)) } })),
    ...E.medianos.map(x => ({ ...x, tier: 'r', open: u.has(x.id), rule: PIECES[x.id]?.text, how: x.text, view: GRANDE_OF[x.id] ? { big: GRANDE_OF[x.id], near: NEAR[x.id] } : { model: x.model, links: LINKED.has(x.id), near: NEAR[x.id] } })),
    ...E.pro.map(x => ({ ...x, tier: 'j', open: u.has(x.id), rule: PIECES[x.id]?.text, how: x.text, view: GRANDE_OF[x.id] ? { big: GRANDE_OF[x.id], near: NEAR[x.id] } : { model: x.model, near: NEAR[x.id] } })),
    // evoluciones: no se ganan ni se guardan, se forman en cada isla; van aparte, como referencia
    ...evos.filter(k => !EVOLUTIONS[k].oficio && !onlyBy(k)).map(k => ({ id: k, name: EVOLUTIONS[k].name, tier: 'e', open: true, E: EVOLUTIONS[k], view: evoRecipe(k) })),
    ...withOficio,
  ];
  const pieces = items.filter(x => x.tier !== 'e');
  const secOf = x => x.sec || x.tier;
  const nOpen = t => items.filter(x => secOf(x) === t && x.tier === t && x.open).length, nAll = t => items.filter(x => secOf(x) === t && x.tier === t).length;
  // de inicio, solo el primer grupo abierto (lo que el jugador ya guardó se respeta)
  // los grupos SIEMPRE empiezan igual: el primero abierto y los demás plegados (no se guarda cómo se dejaron);
  // lo que sí se guarda es si la lista y la ficha están a la vista
  const prefs = { nav: true, info: true, ...store.getJSON('coleccion-vista', {}), fold: ['r', 'j', 'e'] };
  const sec = t => `<section class="cat-sec t-${t}${prefs.fold.includes(t) ? ' fold' : ''}" data-t="${t}">
          <button class="cat-h" aria-expanded="${!prefs.fold.includes(t)}"><span class="nm">${GROUP[t]}</span>${t === 'e' ? `<span class="ct">${nAll(t)}</span>${CHEV}` : `<span class="ct"><b>${nOpen(t)}</b> / ${nAll(t)}</span>${CHEV}<i class="pr"><i style="width:${nOpen(t) / nAll(t) * 100}%"></i></i>`}</button>
          <ul>${items.map((x, i) => secOf(x) !== t ? '' : `${x.grp && items[i - 1]?.grp !== x.grp ? `${items[i - 1]?.grp ? '' : '<li class="cat-sub">Con oficios</li>'}<li class="cat-grp">${x.grpName}</li>` : ''}<li><button class="cat-it ${x.open ? 'open' : 'lock'}${x.grp ? ' lvl' : ''}" data-i="${i}"><i></i><span>${x.name}</span>${x.lvl ? `<small>nivel ${x.lvl}</small>` : ''}${x.open ? '' : `<em>${LOCK}</em>`}</button></li>`).join('')}</ul></section>`;
  const sh = openSheet(host, {
    title: `Colección de ${nombreDe(state)}`, size: 'full',
    sub: `${pieces.filter(x => x.open).length} de ${pieces.length} piezas abiertas`,
    body: `<div class="cat2${prefs.nav ? '' : ' no-nav'}${prefs.info ? '' : ' no-info'}">
      <nav class="cat-nav"><button class="cat-sum" data-sum>Resumen</button><h6 class="cat-kind">Se ganan y se guardan</h6>${['o', 'r', 'j'].map(sec).join('')}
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
      <article class="cat-info"></article><div class="cat-dash"></div></div>`,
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
    sh.body.querySelectorAll('.cat-it').forEach(b => b.classList.toggle('sel', +b.dataset.i === cur && !root.classList.contains('dash')));
    // si su sección está plegada, se abre para que se vea cuál es
    const sec = sh.body.querySelector(`.cat-sec[data-t="${secOf(x)}"]`);
    if (sec.classList.contains('fold')) toggleSec(secOf(x), false);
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
      info.innerHTML = `<div class="ci-head"><span class="tier t-e">${x.lvl ? `${x.grpName} · nivel ${x.lvl}` : x.grp ? `Evolución · ${x.grpName}` : 'Evolución'}</span><span class="state">Se forma en la isla</span></div>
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
      ${historiaDe(state, x.id) ? `<section class="ci-story"><h5>Historia</h5><p>${historiaDe(state, x.id)}</p></section>` : ''}
      ${x.rule ? `<div class="ci-box"><h5>Suma</h5><p>${x.rule}</p></div>` : ''}
      <div class="ci-box${x.open ? '' : ' how'}"><h5>${x.open ? 'Cómo sale en la isla' : 'Cómo se abre'}</h5><p>${how}</p>
        ${x.tier === 'j' && !x.open ? `<div class="meter"><i style="--p:${pct}%"></i><span>${starsTotal} de ${x.stars} estrellas en ${nombreDe(state)}</span></div>` : ''}</div>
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
  sh.body.querySelectorAll('.cat-it').forEach(b => b.onclick = () => { cur = +b.dataset.i; dash(false); render(); });
  // Resumen: la entrada de la Colección (estrellas, lo abierto de cada tipo y lo de todas tus islas)
  const dashEl = sh.body.querySelector('.cat-dash'), sumB = sh.body.querySelector('[data-sum]');
  function dash(on) {
    root.classList.toggle('dash', on); sumB.classList.toggle('sel', on);
    if (on) sh.body.querySelectorAll('.cat-it').forEach(b => b.classList.remove('sel'));
    if (!on) return;
    const R = resumen(state), nj = R.nextJoya, prev = Math.max(0, ...E.pro.filter(x => x.stars <= R.stars).map(x => x.stars));
    // cada tipo con su sello: puesto si ya tienes todas; si no, el contorno con lo que va
    const kind = (t, name, o, note) => `<button class="cd-kind t-${t}" data-go="${t}"><span class="sl" title="${o.have >= o.total && o.total ? `Sello de ${name}` : `Sello de ${name}: junta todas`}">${selloHTML(state, t, o.total > 0 && o.have >= o.total, o.have / Math.max(1, o.total))}</span><span class="nm">${name}</span><span class="ct"><b>${o.have}</b> de ${o.total}</span><i class="pr"><i style="width:${o.have / Math.max(1, o.total) * 100}%"></i></i><small>${note}</small></button>`;
    const n = (v, label) => `<div><b>${(v || 0).toLocaleString('es-MX')}</b><span>${label}</span></div>`;
    dashEl.innerHTML = `<div class="cd">
      <header class="cd-stars"><span class="st">${STAR}</span><div><b>${R.stars}</b><span>${R.stars === 1 ? 'estrella juntada' : 'estrellas juntadas'} en ${nombreDe(state)}</span><small>De puntos (hasta tres por isla) y de retos (una por tanda).</small></div>
        ${nj ? `<div class="cd-next"><span>Siguiente joya: <b>${nj.name}</b></span><i class="pr"><i style="width:${Math.round(100 * (R.stars - prev) / Math.max(1, nj.stars - prev))}%"></i></i><small>${nj.stars - R.stars === 1 ? 'Te falta 1 estrella' : `Te faltan ${nj.stars - R.stars} estrellas`}</small><em class="cd-tip">Recuerda: las estrellas abren joyas.</em></div>` : '<div class="cd-next"><span>Ya abriste todas las joyas.</span></div>'}</header>
      <h4>Abiertas y sellos</h4>
      <div class="cd-kinds">${kind('o', 'Oficios', R.oficios, 'Salen con puntos')}${kind('r', 'Rincones', R.rincones, 'Se abren con logros')}${kind('j', 'Joyas', R.joyas, 'Se abren con estrellas')}</div>
      <h4>Tus islas en ${nombreDe(state)}</h4>
      <div class="cd-nums">${n(R.played, R.played === 1 ? 'isla jugada' : 'islas jugadas')}${n(R.best, 'puntos en tu mejor isla')}${n(R.tres, 'islas de tres estrellas')}${n(R.tiles, 'losetas puestas')}
        ${n(R.retos, 'retos cumplidos')}${n(R.tandas, 'tandas completas')}${n(R.encargos, 'encargos cumplidos')}${n(R.evoluciones, 'evoluciones')}</div>
      ${R.played && !R.tiles ? '<p class="cd-note">Las cuentas de losetas, retos y encargos empiezan a sumar desde tu siguiente isla.</p>' : ''}
    </div>`;
    fillSellos(dashEl);
    dashEl.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { const own = x => secOf(x) === b.dataset.go && x.tier === b.dataset.go, i = items.findIndex(x => own(x) && x.open); cur = i >= 0 ? i : items.findIndex(own); dash(false); render(); });
  }
  sumB.onclick = () => dash(true);
  sh.body.querySelectorAll('.cat-mode button').forEach(b => b.onclick = () => { mode = b.dataset.m; render(); });
  sh.body.querySelectorAll('.cat-tg').forEach(b => b.onclick = () => { const k = b.dataset.tg; prefs[k] = !prefs[k]; root.classList.toggle('no-' + k, !prefs[k]); save(); });
  sh.body.querySelector('.prev').onclick = () => { dash(false); cur = (cur - 1 + items.length) % items.length; render(); };
  sh.body.querySelector('.next').onclick = () => { dash(false); cur = (cur + 1) % items.length; render(); };
  // flechas del teclado: anterior y siguiente
  const onKey = e => { if (!sh.el.isConnected) return removeEventListener('keydown', onKey, true); if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); sh.body.querySelector('.prev').click(); } if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); sh.body.querySelector('.next').click(); } };
  addEventListener('keydown', onKey, true);
  render();
  dash(true);
  return ready;
}

