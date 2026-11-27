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
    allow: ['place', 'rotate'],
    id: 'mal', title: 'Pon tu primera loseta',
    text: () => 'Toca un lugar junto a la isla para ver ahí la loseta, y tócalo otra vez para ponerla. Prueba con esta, tal como viene.',
    done: g => g.placed >= 1,
    anchor: () => ({ cell: [0, 0], noPin: true }),
    enter: c => c.select(t => same(t, 0)),
    check: res => !isScript(res.tile.edges, 0) ? 'Esta vez pon la loseta escogida, la del pueblo' : null,
  },
  {
    allow: ['undo'],
    id: 'deshacer', title: 'Uy, no coincide',
    text: () => 'Sus orillas no tocan pradera con pradera: no dio puntos. Deshazla con <kbd>Z</kbd> o con el botón de la flecha. Puedes deshacer cuantas veces quieras.',
    done: g => g.placed === 0,
    anchor: c => ({ el: c.ui.querySelector('.hud-btn.undo'), side: 'top' }),
    check: () => 'Primero deshaz la loseta de antes',
  },
  {
    allow: ['rotate', 'ghost'],
    id: 'girar', title: 'Gira la loseta',
    text: c => `Escoge esta loseta y gírala con <kbd>Q</kbd> o <kbd>E</kbd> (o con clic derecho). ${c.turns ? `<b>Van ${c.turns}.</b> ` : ''}Pasa el ratón por un lugar libre: las barritas blancas marcan las orillas que coinciden.`,
    done: (g, c) => c.turns >= 2,
    anchor: () => ({ cell: [0, 0], noPin: true }),
    enter: c => c.select(t => same(t, 1)),
    check: () => 'Primero gírala con Q o E',
  },
  {
    allow: ['place', 'rotate'],
    id: 'iguales', title: 'Orillas iguales',
    text: () => `Ahora ponla donde su <b>pradera</b> toque la pradera de la isla. Cada orilla que coincide da <b>+${MATCH_POINTS}</b>.`,
    done: g => g.placed >= 1,
    anchor: () => ({ cell: [0, 0], noPin: true }),
    enter: c => c.select(t => same(t, 1)),
    check: res => !res.matches?.length ? 'Gírala hasta que la pradera toque la pradera (barrita blanca)' : null,
  },
  {
    allow: ['place', 'rotate'],
    id: 'dos', title: 'Más orillas, más puntos',
    text: () => 'Pon esta en un hueco donde toque <b>dos losetas a la vez</b> con orillas iguales. Si coinciden todas sus vecinas, es <b>perfecta</b> y ganas losetas de regalo.',
    done: g => g.placed >= 2,
    anchor: () => ({ cell: [0, 0], noPin: true }),
    enter: c => c.select(t => same(t, 2)),
    check: res => (res.matches?.length || 0) < 2 ? 'Busca un hueco donde coincidan dos orillas' : null,
  },
  {
    allow: [],
    id: 'vista', title: 'Mueve la vista',
    text: c => {
      const v = c.view, ok = x => x ? '<i class="ok"></i>' : '<i></i>';
      return `<span class="tut-list"><span>${ok(v.orbit)}<span><b>Girar:</b> arrastra con el ratón, o <kbd>A</kbd> <kbd>D</kbd></span></span>
        <span>${ok(v.zin)}<span><b>Acercar:</b> rueda hacia arriba o pellizca en el trackpad, o <kbd>W</kbd></span></span>
        <span>${ok(v.zout)}<span><b>Alejar:</b> rueda hacia abajo, o <kbd>S</kbd></span></span></span>
        Para moverla: clic derecho o <kbd>Mayús</kbd> y arrastra. <kbd>C</kbd> la regresa al centro.`;
    },
    done: (g, c) => c.view.orbit && c.view.zin && c.view.zout,
    anchor: () => ({ cell: [0, 0], noPin: true }),
  },
  {
    allow: ['place', 'rotate'],
    id: 'mezcla', title: 'No todo es igualar',
    text: () => 'Pon el <b>campo</b> tocando la loseta de <b>pueblo</b>: esa mezcla se vuelve <b>milpa</b>. La orilla que se mezcla se marca en dorado.',
    done: g => g.evolved >= 1 || g.ready().some(e => e.kind === 'milpa'),
    anchor: c => { const t = tiles(c.game).find(t => most(t, 'town')); return t ? { cell: [t.q, t.r] } : null; },
    enter: c => c.select(t => same(t, 3)),
    check: (res, c) => !c.game.ready().some(e => e.kind === 'milpa') ? 'El campo tiene que tocar la loseta de pueblo' : null,
  },
  {
    allow: ['evolve'],
    id: 'evoluciona', title: 'Tú decides',
    text: () => 'La loseta brilla: toca su etiqueta <b>Milpa</b> para que evolucione y te dé sus puntos. (Con la × la dejas como está; aquí, evoluciónala.)',
    done: g => g.evolved >= 1,
    anchor: c => { const el = c.ui.querySelector('.hud-evos:not(.hud-pre) .evo button'); return el ? { el, onIsland: true } : null; },
    check: () => 'Primero toca la etiqueta Milpa',
  },
  {
    allow: ['place', 'rotate', 'select'],
    id: 'encargo', title: 'Encargos',
    text: c => {
      const t = questTile(c.game), q = t && c.game.quests().find(x => x.q === t.q && x.r === t.r);
      if (!q) return `Esta loseta trae un <b>encargo</b>: su canal tiene que juntar <b>${SCRIPT[4].quest.n} uniones</b> (cada orilla de agua que coincide con otra cuenta una). Ponla junto a la isla.`;
      const left = Math.max(0, q.n - q.have);
      return `Junta más canal a ese grupo con las losetas de agua: te ${left === 1 ? 'falta <b>1 unión</b>' : `faltan <b>${left} uniones</b>`}. Al cumplirlo ganas <b>+${QUEST_TILES} losetas</b>, <b>+${QUEST_POINTS}</b> y un <b>rincón</b>.`;
    },
    done: g => g.questCount >= 1 || !!questTile(g)?.quest.failed,
    anchor: c => { const t = questTile(c.game); return t ? { cell: [t.q, t.r] } : { cell: [0, 0], noPin: true }; },
    enter: c => { if (!questTile(c.game)) c.select(t => !!t.quest); else c.select(t => most(t, 'water')); },
  },
  {
    allow: ['place', 'rotate'],
    id: 'rincon', title: 'Un rincón de CDMX',
    text: () => 'Ganaste un <b>rincón</b>: una loseta propia del estado. Está en tu mano; ponla en un hueco. Suma por lo que tiene alrededor, como dice su tarjeta.',
    done: g => tiles(g).some(t => t.rincon && RINCONES[t.rincon]) || !g.rinconHand.length,
    anchor: c => ({ el: c.ui.querySelector('.hud-hand .card.sel') || c.ui.querySelector('.hud-hand'), side: 'top' }),
    enter: c => c.selectRincon(),
  },
  {
    allow: ['place', 'rotate', 'select'],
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
    allow: [],
    id: 'retos', title: 'Retos de la isla', button: 'Siguiente',
    text: () => `Cada isla trae una tanda de <b>3 retos</b>. Cada uno da <b>+${RETO_POINTS}</b>; si cumples los 3 ganas una <b>estrella de reto</b> para tu colección y sale otra tanda, más difícil. Con estrellas se abren más joyas.`,
    anchor: c => ({ el: c.ui.querySelector('.sc-pop.on') || c.ui.querySelector('.rg.rt'), side: 'right' }),
    enter: c => c.hud.openPop('rt'), leave: c => c.hud.closePop(),
  },
  {
    allow: [],
    id: 'marcador', title: 'Oficios y estrellas', button: 'Siguiente',
    text: () => 'Con los puntos ganas <b>oficios</b> (edificios que suman por lo que tienen alrededor) y <b>estrellas</b>. Toca estos círculos cuando quieras ver cuánto te falta.',
    anchor: c => ({ el: c.ui.querySelector('.sc-pop.on') || c.ui.querySelector('.rg.of'), side: 'right' }),
    enter: c => c.hud.openPop('of'), leave: c => c.hud.closePop(),
  },
  {
    allow: ['col'],
    id: 'coleccion', title: 'Colección', button: 'Siguiente',
    text: () => 'Aquí está todo lo que se gana en cada estado: oficios, rincones y joyas, y cómo se abre cada uno.',
    anchor: c => ({ el: c.ui.querySelector('.hud-top .hud-btn.col'), side: 'bottom' }),
  },
  {
    allow: ['help'],
    id: 'ayuda', title: 'Ayuda', button: 'Siguiente',
    text: () => 'En el engrane están la ayuda (combinaciones, qué necesita cada premio y los controles) y los ajustes: sonido, vista y tu partida.',
    anchor: c => ({ el: c.ui.querySelector('.hud-top .hud-btn.gear'), side: 'bottom' }),
  },
  {
    allow: [],
    id: 'fin', title: '¡Listo!', button: 'Ir al mapa',
    text: () => 'Ya sabes lo necesario. Esta isla era de práctica: no cuenta para tu colección. En el mapa escoge la Ciudad de México y arma tu primera isla.',
  },
];

// Las presentaciones grandes (oficio, evolución nueva, encargo, letreros) van primero: el globo espera.
const BUSY = '.reveal, .modal-bg, .sheet-wrap, .earn2';

export function createTutorial({ container, hud, world, game, select, selectRincon, refresh, onFinish }) {
  const ui = container.querySelector('.hud');
  let i = 0, shownAt = -1, wait = 0, raf = 0, gone = false, turns = 0;
  // paso de la vista: qué ya hizo (girar, acercar, alejar) desde que empezó el paso
  const view = { orbit: false, zin: false, zout: false, t0: 0, z0: 1 };
  const el = document.createElement('div');
  el.className = 'tut';
  const pin = document.createElement('div');
  pin.className = 'tut-pin';
  ui.append(pin, el);
  ui.classList.add('tut-lock');
  hud.setTutorial(true);
  const ctx = () => ({ game: game(), hud, ui, select, selectRincon, refresh, turns, view });

  // ---------- candado: solo se puede lo que pide el paso (y siempre mover la cámara o saltar el tutorial) ----------
  const allows = act => !gone && (act === 'camera' || act === 'free' || (shownAt === i && !advancing && (STEPS[i].allow || []).includes(act)) || (act === 'ghost' && allows('place')));
  // qué hace cada control de la interfaz
  function actOf(t) {
    if (t.closest('.tut, .sheet-wrap, .reveal, .modal-bg, .earn2, .sc-pop')) return 'free';
    const b = t.closest('button, .rg');
    if (!b) return 'free';
    if (b.classList.contains('msgs')) return 'free';
    if (b.classList.contains('gear')) return 'help';
    if (b.classList.contains('col')) return 'col';
    if (b.classList.contains('home')) return 'exit';
    if (b.closest('.hud-top')) return { Mapa: 'exit', Vista: 'view', 'Colección': 'col' }[b.textContent] || 'help';
    if (b.classList.contains('rg')) return 'rings';
    for (const [c, a] of [['undo', 'undo'], ['redo', 'redo'], ['rot', 'rotate'], ['ok', 'place']]) if (b.classList.contains(c) && b.classList.contains('hud-btn')) return a;
    if (b.classList.contains('card')) return b.classList.contains('sel') ? 'rotate' : 'select';
    if (b.closest('.evo')) return b.classList.contains('x') ? 'ignore' : 'evolve';
    return 'other';
  }
  const block = e => { if (gone) return; const a = actOf(e.target); if (!allows(a)) { e.stopPropagation(); e.preventDefault(); if (e.type === 'click') nope(); } };
  ui.addEventListener('click', block, true);
  ui.addEventListener('pointerdown', block, true);
  // lo que no se puede tocar se ve apagado
  const CONTROLS = '.hud-top .hud-btn, .hud-btn.undo, .hud-btn.redo, .hud-btn.rot, .hud-btn.ok, .rg, .hud-hand .card, .evo button';
  function dim() { for (const c of ui.querySelectorAll(CONTROLS)) c.classList.toggle('tut-off', !allows(actOf(c))); }
  // algo que no toca ahora: el globo se mueve tantito para que lo veas
  function nope() { el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge'); }

  function draw() {
    const s = STEPS[i], c = ctx();
    // el avance va al pie (barrita y «paso N de M»), no encima del título
    el.innerHTML = `<h4>${s.title}</h4><p>${s.text(c)}</p>
      <div class="tut-row">${s.button ? `<button class="hud-btn wide" data-next>${s.button}</button>` : ''}<span class="tut-n" title="Paso ${i + 1} de ${STEPS.length}" style="--p:${(i + 1) / STEPS.length * 100}%"></span>${s.id === 'fin' ? '' : '<button class="tut-skip" data-skip>Saltar tutorial</button>'}</div>`;
    el.querySelector('[data-next]')?.addEventListener('click', () => next());
    el.querySelector('[data-skip]')?.addEventListener('click', () => finish());
  }
  function enter() {
    const s = STEPS[i];
    if (s.id === 'vista') Object.assign(view, { orbit: false, zin: false, zout: false, t0: world.theta, z0: world.zoom });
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
    el.classList.remove('on'); pin.classList.remove('on');
    setTimeout(() => { el.remove(); pin.remove(); }, 300);
    cancelAnimationFrame(raf);
    ui.removeEventListener('click', block, true); ui.removeEventListener('pointerdown', block, true);
    ui.classList.remove('tut-lock');
    ui.querySelectorAll('.tut-focus, .tut-off').forEach(x => x.classList.remove('tut-focus', 'tut-off'));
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
  // paso de la vista: se revisa en cada cuadro
  function watchView() {
    if (STEPS[i]?.id !== 'vista' || shownAt !== i) return;
    const was = view.orbit + view.zin + view.zout;
    if (Math.abs(world.theta - view.t0) > .5) view.orbit = true;
    if (world.zoom < view.z0 * .88) view.zin = true;
    if (world.zoom > view.z0 * 1.12) view.zout = true;
    if (view.orbit + view.zin + view.zout !== was) update();
  }

  // ---------- dónde va el globo ----------
  // Lo que señala sobre la isla lleva un aro; el globo se pone FUERA de la isla (a un lado, arriba o abajo,
  // donde menos la tape) con su piquito hacia el aro. Arriba quedan el marcador y los botones; abajo, la mano.
  const TOP = 96, BOTTOM = 168, M = 14;
  function islandBox(g) {
    const cells = [...g.tiles.values(), ...g.joyaSpots];
    const pts = cells.map(t => world.project(t.q, t.r)), a = world.project(0, 0), b = world.project(1, 0);
    const s = Math.hypot(a.x - b.x, a.y - b.y);
    return { l: Math.min(...pts.map(p => p.x)) - s * .65, r: Math.max(...pts.map(p => p.x)) + s * .65, t: Math.min(...pts.map(p => p.y)) - s * .9, b: Math.max(...pts.map(p => p.y)) + s * .55 };
  }
  const overlap = (x, y, w, h, B) => Math.max(0, Math.min(x + w, B.r) - Math.max(x, B.l)) * Math.max(0, Math.min(y + h, B.b) - Math.max(y, B.t));
  function outside(T, bw, bh, W, H) {
    const B = islandBox(game()), G = 22;
    const cy = y => Math.max(TOP, Math.min(H - BOTTOM - bh, y)), cx = x => Math.max(M, Math.min(W - M - bw, x));
    const opts = [
      { x: B.r + G, y: T.y - bh / 2, side: 'left' },
      { x: B.l - G - bw, y: T.y - bh / 2, side: 'right' },
      { x: T.x - bw / 2, y: B.t - G - bh, side: 'down' },
      { x: T.x - bw / 2, y: B.b + G, side: 'up' },
    ].map((o, k) => { const x = cx(o.x), y = cy(o.y); return { ...o, x, y, cost: overlap(x, y, bw, bh, B) + (overlap(x, y, bw, bh, { l: T.x - 40, r: T.x + 40, t: T.y - 40, b: T.y + 40 }) ? 1e6 : 0) + k }; });
    return opts.sort((a, b) => a.cost - b.cost)[0];
  }

  let focusEl = null, frame = 0;
  function place() {
    raf = requestAnimationFrame(place);
    if (gone) return;
    watchView();
    if (frame++ % 6 === 0) dim();
    const show = !busy() && shownAt === i && performance.now() > wait && !advancing;
    el.classList.toggle('on', show);
    if (!show) { pin.classList.remove('on'); return; }
    const a = STEPS[i].anchor?.(ctx()), W = container.clientWidth, H = container.clientHeight, bw = el.offsetWidth, bh = el.offsetHeight;
    const cr = container.getBoundingClientRect();
    let x, y, side = 'none', T = null;
    if (a?.cell) { T = world.project(a.cell[0], a.cell[1]); }
    else if (a?.el && a.onIsland && a.el.getClientRects().length) { const r = a.el.getBoundingClientRect(); T = { x: r.left - cr.left + r.width / 2, y: r.top - cr.top + r.height / 2 }; }
    if (T) ({ x, y, side } = outside(T, bw, bh, W, H));
    else if (a?.el && a.el.getClientRects().length) {
      const r = a.el.getBoundingClientRect(), rx = r.left - cr.left, ry = r.top - cr.top;
      if (a.side === 'right') { x = rx + r.width + 18; y = ry; side = 'left'; }
      else if (a.side === 'bottom') { x = rx + r.width - bw; y = ry + r.height + 16; side = 'up-r'; }
      else { x = rx + r.width / 2 - bw / 2; y = ry - bh - 16; side = 'down'; }
      T = { x: rx + r.width / 2, y: ry + r.height / 2 };
    } else {
      // sin nada que señalar: arriba a la derecha, lejos de la isla
      x = W - bw - 24; y = TOP;
    }
    x = Math.max(M, Math.min(W - bw - M, x)); y = Math.max(M, Math.min(H - bh - M, y));
    el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    el.dataset.side = side;
    if (T) { el.style.setProperty('--ax', Math.max(20, Math.min(bw - 20, T.x - x)) + 'px'); el.style.setProperty('--ay', Math.max(20, Math.min(bh - 20, T.y - y)) + 'px'); }
    // el aro sobre lo que se señala en la isla
    const onIsland = !!(a?.cell || a?.onIsland) && !a.noPin;
    pin.classList.toggle('on', onIsland);
    if (onIsland) pin.style.transform = `translate(${Math.round(T.x)}px, ${Math.round(T.y)}px)`;
    const f = STEPS[i].button && a?.el && !a.el.classList.contains('sc-pop') ? a.el : null;
    if (f !== focusEl) { focusEl?.classList.remove('tut-focus'); f?.classList.add('tut-focus'); focusEl = f; }
  }
  enter();
  raf = requestAnimationFrame(place);
  return { update, check, release, finish, rotated, allows, nope, get on() { return !gone; } };
}
