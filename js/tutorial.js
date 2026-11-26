// Tutorial: una isla aparte (no toca el progreso de CDMX) con guion obligatorio. Un globo guía jugando; cada paso
// se cumple haciendo lo que explica: poner mal → deshacer → girar → orillas iguales → mezcla → evolucionar →
// encargo → rincón → joya → menús. Se puede saltar en cualquier momento; al terminar o saltar se regresa al mapa.
// Las losetas salen preparadas (SCRIPT: engine.js las da en orden) para que cada paso se pueda hacer.
import { RETO_POINTS, QUEST_TILES, QUEST_POINTS, MATCH_POINTS, JOYA_TILES, RINCONES } from './engine.js';
import * as box from './store.js';

const A = (...e) => e;
// orillas 0..5 (DIRS de engine.js). La isla empieza con una pradera (llano).
const SCRIPT = [
  { edges: A('town', 'town', 'field', 'field', 'field', 'town') },          // A: sin pradera: se pone mal a propósito
  { edges: A('grass', 'grass', 'grass', 'town', 'town', 'town') },          // B: se gira hasta que la pradera coincida
  { edges: A('grass', 'grass', 'grass', 'grass', 'grass', 'forest') },      // C: dos orillas iguales a la vez
  { edges: A('field', 'field', 'field', 'field', 'grass', 'grass') },       // D: campo junto al pueblo → milpa
  { edges: A('water', 'water', 'water', 'grass', 'grass', 'grass'), quest: { t: 'water', n: 3 } }, // E: el encargo
  { edges: A('water', 'water', 'water', 'water', 'grass', 'grass') },
  { edges: A('water', 'water', 'water', 'grass', 'grass', 'forest') },
  { edges: A('water', 'water', 'water', 'water', 'field', 'field') },
  { edges: A('water', 'water', 'water', 'water', 'water', 'grass') },
];
const RINCON = 'kiosko', JOYA = 'angel';
// Cómo se arma la isla del tutorial (semilla fija, siempre la misma)
export const TUTORIAL = {
  seed: 7070, forma: 'llano',
  game: { forma: 'llano', script: SCRIPT, deck: SCRIPT.length + 12, rincones: [RINCON, JOYA], joyaAt: 999, joyaDist: 2 },
};

const most = (t, terr) => t.edges.filter(e => e === terr).length >= 3;
const same = (t, i) => t && t.edges.join() === SCRIPT[i].edges.join();
// la loseta puesta es la del guion (con cualquier giro)
const isScript = (edges, i) => [0, 1, 2, 3, 4, 5].some(n => edges.map((_, k) => edges[(k + n) % 6]).join() === SCRIPT[i].edges.join());
const tiles = g => [...g.tiles.values()];
const questTile = g => tiles(g).find(t => t.quest && t.quest.t === SCRIPT[4].quest.t);

// done(g, c): el paso ya se cumplió · anchor(c): a qué apunta el globo · enter(c): al empezar (escoger loseta, abrir
// tarjeta) · check(res, c): ¿la jugada no es la que se pide? (devuelve por qué, y se deshace)
const STEPS = [
  {
    id: 'mal', title: 'Pon tu primera loseta',
    text: () => 'Toca un lugar junto a la isla para ver ahí la loseta, y tócalo otra vez para ponerla. Prueba con esta, tal como viene.',
    done: g => g.placed >= 1,
    anchor: () => ({ cell: [0, 0] }),
    enter: c => c.select(t => same(t, 0)),
    check: res => !isScript(res.tile.edges, 0) ? 'Esta vez pon la loseta escogida, la del pueblo' : null,
  },
  {
    id: 'deshacer', title: 'Uy, no coincide',
    text: () => 'Sus orillas no tocan pradera con pradera: no dio puntos. Deshazla con <kbd>Z</kbd> o con el botón de la flecha. Puedes deshacer cuantas veces quieras.',
    done: g => g.placed === 0,
    anchor: c => ({ el: c.ui.querySelector('.hud-btn.undo'), side: 'top' }),
    check: () => 'Primero deshaz la loseta de antes',
  },
  {
    id: 'girar', title: 'Gira la loseta',
    text: c => `Escoge esta loseta y gírala con <kbd>Q</kbd> o <kbd>E</kbd> (o con clic derecho). ${c.turns ? `<b>Van ${c.turns}.</b> ` : ''}Pasa el ratón por un lugar libre: las barritas blancas marcan las orillas que coinciden.`,
    done: (g, c) => c.turns >= 2,
    anchor: () => ({ cell: [0, 0] }),
    enter: c => c.select(t => same(t, 1)),
    check: () => 'Primero gírala con Q o E',
  },
  {
    id: 'iguales', title: 'Orillas iguales',
    text: () => `Ahora ponla donde su <b>pradera</b> toque la pradera de la isla. Cada orilla que coincide da <b>+${MATCH_POINTS}</b>.`,
    done: g => g.placed >= 1,
    anchor: () => ({ cell: [0, 0] }),
    enter: c => c.select(t => same(t, 1)),
    check: res => !res.matches?.length ? 'Gírala hasta que la pradera toque la pradera (barrita blanca)' : null,
  },
  {
    id: 'dos', title: 'Más orillas, más puntos',
    text: () => 'Pon esta en un hueco donde toque <b>dos losetas a la vez</b> con orillas iguales. Si coinciden todas sus vecinas, es <b>perfecta</b> y ganas losetas de regalo.',
    done: g => g.placed >= 2,
    anchor: () => ({ cell: [0, 0] }),
    enter: c => c.select(t => same(t, 2)),
    check: res => (res.matches?.length || 0) < 2 ? 'Busca un hueco donde coincidan dos orillas' : null,
  },
  {
    id: 'mezcla', title: 'No todo es igualar',
    text: () => 'Pon el <b>campo</b> tocando la loseta de <b>pueblo</b>: esa mezcla se vuelve <b>milpa</b>. La orilla que se mezcla se marca en dorado.',
    done: g => g.evolved >= 1 || g.ready().some(e => e.kind === 'milpa'),
    anchor: c => { const t = tiles(c.game).find(t => most(t, 'town')); return t ? { cell: [t.q, t.r] } : null; },
    enter: c => c.select(t => same(t, 3)),
    check: (res, c) => !c.game.ready().some(e => e.kind === 'milpa') ? 'El campo tiene que tocar la loseta de pueblo' : null,
  },
  {
    id: 'evoluciona', title: 'Tú decides',
    text: () => 'La loseta brilla: toca su etiqueta <b>Milpa</b> para que evolucione y te dé sus puntos. (Con la × la dejas como está; aquí, evoluciónala.)',
    done: g => g.evolved >= 1,
    anchor: c => { const el = c.ui.querySelector('.hud-evos:not(.hud-pre) .evo button'); return el ? { el, side: 'right' } : null; },
    check: () => 'Primero toca la etiqueta Milpa',
  },
  {
    id: 'encargo', title: 'Encargos',
    text: c => {
      const t = questTile(c.game), q = t && c.game.quests().find(x => x.q === t.q && x.r === t.r);
      if (!q) return `Esta loseta trae un <b>encargo</b>: su canal tiene que juntar <b>${SCRIPT[4].quest.n} uniones</b> (cada orilla de agua que coincide con otra cuenta una). Ponla junto a la isla.`;
      const left = Math.max(0, q.n - q.have);
      return `Junta más canal a ese grupo con las losetas de agua: te ${left === 1 ? 'falta <b>1 unión</b>' : `faltan <b>${left} uniones</b>`}. Al cumplirlo ganas <b>+${QUEST_TILES} losetas</b>, <b>+${QUEST_POINTS}</b> y un <b>rincón</b>.`;
    },
    done: g => g.questCount >= 1 || !!questTile(g)?.quest.failed,
    anchor: c => { const t = questTile(c.game); return t ? { cell: [t.q, t.r] } : { cell: [0, 0] }; },
    enter: c => { if (!questTile(c.game)) c.select(t => !!t.quest); else c.select(t => most(t, 'water')); },
  },
  {
    id: 'rincon', title: 'Un rincón de CDMX',
    text: () => 'Ganaste un <b>rincón</b>: una loseta propia del estado. Está en tu mano; ponla en un hueco. Suma por lo que tiene alrededor, como dice su tarjeta.',
    done: g => tiles(g).some(t => t.rincon && RINCONES[t.rincon]) || !g.rinconHand.length,
    anchor: c => ({ el: c.ui.querySelector('.hud-hand .card.sel') || c.ui.querySelector('.hud-hand'), side: 'top' }),
    enter: c => c.selectRincon(),
  },
  {
    id: 'joya', title: 'Una joya escondida',
    text: () => `Allá se ve una <b>joya</b>: un lugar famoso de CDMX. Llega con tus losetas hasta ella: al poner una junto, se conecta, queda en tu isla y te da <b>+${JOYA_TILES} losetas</b>.`,
    done: g => g.joyaCount > 0 && !g.joyaSpots.length,
    anchor: c => { const j = c.game.joyaSpots[0]; return j ? { cell: [j.q, j.r] } : null; },
    enter: c => {
      const g = c.game;
      if (!g.joyaCount) { g.joyaAt = g.placed; g.spawnJoya(); c.refresh(); }
      c.select(Boolean);
    },
  },
  {
    id: 'retos', title: 'Retos de la isla', button: 'Siguiente',
    text: () => `Cada isla trae <b>3 retos</b>. Cada uno que cumplas da <b>+${RETO_POINTS}</b> y una estrella para tu colección. Con estrellas se abren más joyas.`,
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
    text: () => 'Aquí está todo lo que se gana en cada estado: oficios, rincones y joyas, y cómo se abre cada uno.',
    anchor: c => ({ el: [...c.ui.querySelectorAll('.hud-top .hud-btn')].find(b => b.textContent === 'Colección'), side: 'bottom' }),
  },
  {
    id: 'ayuda', title: 'Ayuda', button: 'Siguiente',
    text: () => 'Todas las combinaciones, qué necesita cada premio y los controles.',
    anchor: c => ({ el: c.ui.querySelector('.hud-top .hud-btn.hx'), side: 'bottom' }),
  },
  {
    id: 'fin', title: '¡Listo!', button: 'Ir al mapa',
    text: () => 'Ya sabes lo necesario. Esta isla era de práctica: no cuenta para tu colección. En el mapa escoge la Ciudad de México y arma tu primera isla.',
  },
];

// Las presentaciones grandes (oficio, evolución nueva, encargo, letreros) van primero: el globo espera.
const BUSY = '.reveal, .modal-bg, .sheet-wrap, .earn2';

export function createTutorial({ container, hud, world, game, select, selectRincon, refresh, onFinish }) {
  const ui = container.querySelector('.hud');
  let i = 0, shownAt = -1, wait = 0, raf = 0, gone = false, turns = 0;
  const el = document.createElement('div');
  el.className = 'tut';
  ui.appendChild(el);
  hud.setTutorial(true);
  const ctx = () => ({ game: game(), hud, ui, select, selectRincon, refresh, turns });

  function draw() {
    const s = STEPS[i], c = ctx();
    el.innerHTML = `<div class="tut-k">${i + 1} de ${STEPS.length}</div><h4>${s.title}</h4><p>${s.text(c)}</p>
      <div class="tut-row">${s.button ? `<button class="hud-btn wide" data-next>${s.button}</button>` : ''}${s.id === 'fin' ? '' : '<button class="tut-skip" data-skip>Saltar tutorial</button>'}</div>`;
    el.querySelector('[data-next]')?.addEventListener('click', () => next());
    el.querySelector('[data-skip]')?.addEventListener('click', () => finish());
  }
  function enter() {
    const s = STEPS[i];
    s.enter?.(ctx());
    draw(); shownAt = i;
    el.classList.remove('on'); void el.offsetWidth;
    wait = performance.now() + 450; // entra después de que se acomode lo demás
  }
  // un modal a la vez: si hay una presentación (oficio, joya, evolución), el paso espera a que se cierre
  const busy = () => ui.querySelector(BUSY) || container.querySelector(BUSY);
  function enterWhenFree() { if (gone) return; if (busy()) setTimeout(enterWhenFree, 300); else enter(); }
  function next() {
    STEPS[i].leave?.(ctx());
    el.classList.remove('on');
    if (++i >= STEPS.length) { finish(); return; }
    enter();
  }
  // done = true: se terminó o se saltó (regresa al mapa); false: solo se cierra (la isla se va)
  function finish(done = true) {
    if (gone) return;
    gone = true;
    STEPS[i]?.leave?.(ctx());
    if (done) { box.set('tutorial', '1'); box.set('retos-visto', '1'); box.set('intro', '1'); }
    hud.setTutorial(false);
    el.classList.remove('on');
    setTimeout(() => el.remove(), 300);
    cancelAnimationFrame(raf);
    ui.querySelectorAll('.tut-focus').forEach(x => x.classList.remove('tut-focus'));
    if (done) onFinish?.();
  }

  // Después de cada jugada (y al deshacer): si el paso ya se cumplió, pasa al siguiente.
  // hold: la jugada no era la que se pedía y se va a deshacer; mientras, el paso no avanza
  let advancing = false, hold = false;
  const isDone = () => !!STEPS[i]?.done?.(game(), ctx());
  function update() {
    if (gone || advancing || hold) return;
    if (isDone()) {
      advancing = true;
      // deja ver lo que pasó (puntos, letrero) antes de explicar lo siguiente
      setTimeout(() => {
        advancing = false; if (gone) return;
        // los pasos que ya quedaron hechos se saltan
        do { STEPS[i].leave?.(ctx()); i++; } while (i < STEPS.length && isDone());
        if (i >= STEPS.length) finish(); else enterWhenFree();
      }, ['deshacer', 'girar'].includes(STEPS[i].id) ? 500 : 1300);
    } else if (shownAt === i) draw();
  }
  // ¿Hay que deshacer la jugada? (no es la que pide el paso)
  function check(res) {
    if (gone || advancing) return null;
    const why = STEPS[i]?.check?.(res, ctx()) || null;
    if (why) hold = true;
    return why;
  }
  const release = () => { hold = false; };
  function rotated() {
    if (gone || STEPS[i]?.id !== 'girar') return;
    turns++;
    update();
  }

  // el globo sigue a lo que señala (la cámara se mueve)
  let focusEl = null;
  function place() {
    raf = requestAnimationFrame(place);
    if (gone) return;
    const show = !busy() && shownAt === i && performance.now() > wait && !advancing;
    el.classList.toggle('on', show);
    if (!show) return;
    const a = STEPS[i].anchor?.(ctx()), W = container.clientWidth, H = container.clientHeight, bw = el.offsetWidth, bh = el.offsetHeight;
    let x, y, side = 'none';
    if (a?.cell) {
      const p = world.project(a.cell[0], a.cell[1]);
      x = p.x - bw / 2; y = p.y - bh - 56; side = 'down';
      // sin lugar arriba: a un lado (así no tapa lo que señala)
      if (y < 70) { y = p.y - 40; x = p.x + 70; side = 'left'; if (x + bw > W - 14) { x = p.x - 70 - bw; side = 'right'; } }
    } else if (a?.el && a.el.getClientRects().length) {
      const r = a.el.getBoundingClientRect(), cr = container.getBoundingClientRect();
      const rx = r.left - cr.left, ry = r.top - cr.top;
      if (a.side === 'right') { x = rx + r.width + 18; y = ry; side = 'left'; }
      else if (a.side === 'bottom') { x = rx + r.width - bw; y = ry + r.height + 16; side = 'up-r'; }
      else { x = rx + r.width / 2 - bw / 2; y = ry - bh - 16; side = 'down'; }
    } else { x = W / 2 - bw / 2; y = H / 2 - bh / 2; }
    x = Math.max(14, Math.min(W - bw - 14, x)); y = Math.max(14, Math.min(H - bh - 14, y));
    el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    el.dataset.side = side;
    // la flecha apunta a lo señalado
    if (a?.cell) { const p = world.project(a.cell[0], a.cell[1]); el.style.setProperty('--ax', Math.max(20, Math.min(bw - 20, p.x - x)) + 'px'); el.style.setProperty('--ay', Math.max(20, Math.min(bh - 20, p.y - y)) + 'px'); }
    else if (a?.el) { const r = a.el.getBoundingClientRect(), cr = container.getBoundingClientRect(); el.style.setProperty('--ax', Math.max(20, Math.min(bw - 20, r.left - cr.left + r.width / 2 - x)) + 'px'); el.style.setProperty('--ay', Math.max(20, Math.min(bh - 20, r.top - cr.top + r.height / 2 - y)) + 'px'); }
    const f = STEPS[i].button && a?.el && !a.el.classList.contains('sc-pop') ? a.el : null;
    if (f !== focusEl) { focusEl?.classList.remove('tut-focus'); f?.classList.add('tut-focus'); focusEl = f; }
  }
  enter();
  raf = requestAnimationFrame(place);
  return { update, check, release, finish, rotated, get on() { return !gone; } };
}
