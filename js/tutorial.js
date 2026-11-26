// Tutorial de la primera isla: un globo que guía jugando. Cada paso se cumple haciendo lo que explica
// (orillas iguales, mezcla → milpa, evolucionar, encargo); los últimos enseñan los retos y los menús con un botón.
// Las losetas del principio salen preparadas (SCRIPT: engine.js las da en orden) para que cada paso se pueda hacer.
import { RETO_POINTS, QUEST_TILES, QUEST_POINTS, MATCH_POINTS } from './engine.js';
import * as box from './store.js';

const A = (...e) => e;
// orillas 0..5 (DIRS de engine.js). La isla empieza con una pradera (llano).
export const SCRIPT = [
  { edges: A('town', 'town', 'town', 'grass', 'grass', 'grass') },          // pueblo con pradera: se une a la de en medio
  { edges: A('field', 'field', 'field', 'field', 'grass', 'grass') },       // campo: junto al pueblo hace milpa
  { edges: A('grass', 'grass', 'forest', 'forest', 'grass', 'grass') },
  { edges: A('grass', 'grass', 'grass', 'grass', 'water', 'water'), quest: { t: 'grass', n: 6 } }, // el encargo
  { edges: A('field', 'field', 'field', 'town', 'town', 'grass') },
  { edges: A('grass', 'grass', 'grass', 'grass', 'grass', 'forest') },
  { edges: A('grass', 'grass', 'grass', 'field', 'field', 'grass') },
  { edges: A('town', 'town', 'town', 'town', 'grass', 'grass') },
];

const most = (t, terr) => t.edges.filter(e => e === terr).length >= 3;
const tutQuest = g => [...g.tiles.values()].find(t => t.quest && SCRIPT[3].quest.t === t.quest.t && t.quest.n === SCRIPT[3].quest.n);

// done(g): el paso ya se cumplió · anchor(c): a qué apunta el globo · enter(c): al empezar (escoger loseta, abrir tarjeta)
const STEPS = [
  {
    id: 'iguales', title: 'Junta orillas iguales',
    text: () => `Toca un lugar junto a la isla para ver la loseta y tócalo otra vez para ponerla. Gírala con <kbd>Q</kbd> <kbd>E</kbd> (o tocándola en la mano) hasta que sus orillas <b>coincidan</b> con las de al lado: cada una da <b>+${MATCH_POINTS}</b>.`,
    done: g => g.placed >= 1,
    anchor: () => ({ cell: [0, 0] }),
    enter: c => c.select(t => most(t, 'town')),
  },
  {
    id: 'mezcla', title: 'No todo es igualar',
    text: () => 'Pon el <b>campo</b> tocando el <b>pueblo</b>: esa mezcla se vuelve <b>milpa</b>. La orilla que se mezcla se marca en dorado.',
    done: g => g.evolved >= 1 || g.ignored?.length > 0 || g.ready().some(e => e.kind === 'milpa'),
    anchor: c => { const t = [...c.game.tiles.values()].find(t => most(t, 'town')); return t ? { cell: [t.q, t.r] } : null; },
    enter: c => c.select(t => most(t, 'field')),
  },
  {
    id: 'evoluciona', title: 'Tú decides',
    text: () => 'La loseta brilla: toca su etiqueta <b>Milpa</b> para que evolucione. Si prefieres dejarla así, toca la ×.',
    done: g => g.evolved >= 1 || g.ignored?.length > 0,
    anchor: c => { const el = c.ui.querySelector('.hud-evos:not(.hud-pre) .evo'); return el ? { el, side: 'top' } : null; },
  },
  {
    id: 'encargo', title: 'Encargos',
    text: c => {
      const t = tutQuest(c.game), q = t && c.game.quests().find(x => x.q === t.q && x.r === t.r);
      if (!q) return `La loseta con el ícono trae un <b>encargo</b>. Ponla junto a la pradera: su grupo tiene que juntar <b>${SCRIPT[3].quest.n} uniones</b> de pradera (cada orilla de pradera que coincide cuenta una).`;
      const left = Math.max(0, q.n - q.have);
      return `Sigue uniendo pradera a ese grupo: te ${left === 1 ? 'falta <b>1 unión</b>' : `faltan <b>${left} uniones</b>`}. Al cumplirlo ganas <b>+${QUEST_TILES} losetas</b> y <b>+${QUEST_POINTS}</b>.`;
    },
    done: g => g.questCount >= 1 || !!tutQuest(g)?.quest.failed,
    anchor: c => { const t = tutQuest(c.game); return t ? { cell: [t.q, t.r] } : { el: c.ui.querySelector('.hud-hand .card.quest, .hud-hand .card') }; },
    enter: c => c.select(t => !!t.quest),
  },
  {
    id: 'retos', title: 'Retos de la isla', button: 'Siguiente',
    text: () => `Cada isla trae <b>3 retos</b>. Cada uno que cumplas da <b>+${RETO_POINTS}</b> y una estrella más para tu colección, que abre joyas.`,
    anchor: c => ({ el: c.ui.querySelector('.sc-pop.on') || c.ui.querySelector('.rg.rt'), side: 'right' }),
    enter: c => c.hud.openPop('rt'), leave: c => c.hud.closePop(),
  },
  {
    id: 'marcador', title: 'Oficios y estrellas', button: 'Siguiente',
    text: () => 'Con los puntos ganas <b>oficios</b> (edificios que suman por lo que tienen alrededor) y <b>estrellas</b>. Toca estos círculos cuando quieras ver cuánto te falta.',
    anchor: c => ({ el: c.ui.querySelector('.sc-pop.on') || c.ui.querySelector('.rg.of'), side: 'right' }),
    enter: c => c.hud.openPop('of'), leave: c => c.hud.closePop(),
  },
  {
    id: 'coleccion', title: 'Colección', button: 'Siguiente',
    text: () => 'Aquí está todo lo que se gana en el estado: oficios, rincones y joyas, y cómo se abre cada uno.',
    anchor: c => ({ el: [...c.ui.querySelectorAll('.hud-top .hud-btn')].find(b => b.textContent === 'Colección'), side: 'bottom' }),
  },
  {
    id: 'ayuda', title: 'Ayuda', button: '¡A jugar!',
    text: () => 'Todas las combinaciones, qué necesita cada premio y los controles. Ya puedes seguir armando tu isla: termina cuando se acaban las losetas.',
    anchor: c => ({ el: c.ui.querySelector('.hud-top .hud-btn.hx'), side: 'bottom' }),
  },
];

// Las presentaciones grandes (oficio, evolución nueva, encargo, letreros) van primero: el globo espera.
const BUSY = '.reveal, .modal-bg, .sheet-wrap, .earn2';

export function createTutorial({ container, hud, world, game, select, onFinish }) {
  const ui = container.querySelector('.hud');
  let i = Math.max(0, STEPS.findIndex(s => s.id === box.get('tutorial-paso')));
  let shownAt = -1, wait = 0, raf = 0, gone = false;
  const el = document.createElement('div');
  el.className = 'tut';
  ui.appendChild(el);
  hud.setTutorial(true);
  const ctx = () => ({ game: game(), hud, ui, select });

  function draw() {
    const s = STEPS[i], c = ctx();
    el.innerHTML = `<div class="tut-k">${i + 1} de ${STEPS.length}</div><h4>${s.title}</h4><p>${s.text(c)}</p>
      <div class="tut-row">${s.button ? `<button class="hud-btn wide" data-next>${s.button}</button>` : ''}<button class="tut-skip" data-skip>Saltar tutorial</button></div>`;
    el.querySelector('[data-next]')?.addEventListener('click', () => next());
    el.querySelector('[data-skip]').addEventListener('click', () => finish());
  }
  function enter() {
    const s = STEPS[i];
    box.set('tutorial-paso', s.id);
    s.enter?.(ctx());
    draw(); shownAt = i;
    el.classList.remove('on'); void el.offsetWidth;
    wait = performance.now() + 450; // entra después de que se acomode lo demás
  }
  function next() {
    STEPS[i].leave?.(ctx());
    el.classList.remove('on');
    if (++i >= STEPS.length) { finish(); return; }
    enter();
  }
  function finish() {
    if (gone) return;
    gone = true;
    STEPS[i]?.leave?.(ctx());
    box.set('tutorial', '1'); box.set('retos-visto', '1'); box.set('intro', '1'); box.del('tutorial-paso');
    hud.setTutorial(false);
    el.classList.remove('on');
    setTimeout(() => el.remove(), 300);
    cancelAnimationFrame(raf);
    ui.querySelectorAll('.tut-focus').forEach(x => x.classList.remove('tut-focus'));
    onFinish?.();
  }

  // Después de cada jugada: si el paso ya se cumplió, pasa al siguiente (los ya cumplidos se saltan).
  let pending = 0, advancing = false;
  function update() {
    if (gone) return;
    const g = game();
    if (STEPS[i].done?.(g)) {
      advancing = true;
      clearTimeout(pending);
      // deja ver lo que pasó (puntos, letrero) antes de explicar lo siguiente
      pending = setTimeout(() => { advancing = false; if (gone) return; while (i < STEPS.length && STEPS[i].done?.(game())) { STEPS[i].leave?.(ctx()); i++; } if (i >= STEPS.length) finish(); else enter(); }, 1300);
    } else if (shownAt === i) draw();
  }
  // ¿Hay que deshacer la jugada? (la primera loseta tiene que coincidir con algo)
  function check(res) {
    if (STEPS[i]?.id === 'iguales' && res && !res.matches?.length) return 'Gírala para que alguna orilla coincida con la pradera';
    return null;
  }

  // el globo sigue a lo que señala (la cámara se mueve)
  let focusEl = null;
  function place() {
    raf = requestAnimationFrame(place);
    if (gone) return;
    const busy = ui.querySelector(BUSY) || container.querySelector(BUSY);
    const show = !busy && shownAt === i && performance.now() > wait && !advancing;
    el.classList.toggle('on', show);
    if (!show) return;
    const a = STEPS[i].anchor?.(ctx()), W = container.clientWidth, H = container.clientHeight, bw = el.offsetWidth, bh = el.offsetHeight;
    let x, y, side = 'none';
    if (a?.cell) {
      const p = world.project(a.cell[0], a.cell[1]);
      x = p.x - bw / 2; y = p.y - bh - 56; side = 'down';
      if (y < 70) { y = p.y + 50; side = 'up'; }
    } else if (a?.el && a.el.getClientRects().length) {
      const r = a.el.getBoundingClientRect(), cr = container.getBoundingClientRect();
      const rx = r.left - cr.left, ry = r.top - cr.top;
      if (a.side === 'right') { x = rx + r.width + 18; y = ry; side = 'left'; }
      else if (a.side === 'bottom') { x = rx + r.width - bw; y = ry + r.height + 16; side = 'up-r'; }
      else { x = rx + r.width / 2 - bw / 2; y = ry - bh - 16; side = 'down'; }
    } else { x = W / 2 - bw / 2; y = H - bh - 170; }
    x = Math.max(14, Math.min(W - bw - 14, x)); y = Math.max(14, Math.min(H - bh - 14, y));
    el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    el.dataset.side = side;
    // la flecha apunta a lo señalado
    if (a?.cell) { const p = world.project(a.cell[0], a.cell[1]); el.style.setProperty('--ax', Math.max(20, Math.min(bw - 20, p.x - x)) + 'px'); }
    else if (a?.el) { const r = a.el.getBoundingClientRect(), cr = container.getBoundingClientRect(); el.style.setProperty('--ax', Math.max(20, Math.min(bw - 20, r.left - cr.left + r.width / 2 - x)) + 'px'); el.style.setProperty('--ay', Math.max(20, Math.min(bh - 20, r.top - cr.top + r.height / 2 - y)) + 'px'); }
    const f = STEPS[i].button && a?.el && !a.el.classList.contains('sc-pop') ? a.el : null;
    if (f !== focusEl) { focusEl?.classList.remove('tut-focus'); f?.classList.add('tut-focus'); focusEl = f; }
  }
  enter();
  raf = requestAnimationFrame(place);
  return { update, check, finish, get on() { return !gone; } };
}
