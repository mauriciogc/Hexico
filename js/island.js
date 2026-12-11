// Une reglas (engine), mundo 3D (world) e interfaz (hud) en una isla jugable dentro de un contenedor.
import { createGame, rotateEdges, FORMAS, formasOf, key, unkey, EVOLUTIONS, RINCONES, PIECES, BUILDINGS, QUEST_TERRAINS, SHOW_NEAR, JOYA_SHOW, isMulti, DIRS, pieceSides, sidesNb, COSTAS, COSTEROS } from './engine.js';
import { grandesModels, GRANDE_OF } from './grandes.js';
import { ESPECIALES } from './especiales.js';
import { STYLES } from './styles.js';
import { createWorld } from './world.js';
import { createHud } from './hud.js';
import { openSheet } from './sheet.js';
import { sfx } from './sfx.js';
import * as box from './store.js';
import { checkUnlocks, unlocked, markOficio } from './especiales.js';
import { createTutorial, TUTORIAL } from './tutorial.js';
import { checkSellos, selloImagen, selloHTML } from './sellos.js';
import { ESTADOS } from './estados.js';

let activeIsland = null;
addEventListener('keydown', e => activeIsland?.key(e));

// Progreso por estado (estrellas y récord), guardado en el navegador. Lo lee también el mapa de entrada.

export const progress = () => box.getJSON('progreso', {});
function saveProgress(state, score, stars, retos = 0, game = null) {
  const p = progress(), o = { stars: 0, best: 0, played: 0, starsTotal: 0, ...p[state] };
  // starsTotal: todas las estrellas ganadas en el estado, las de puntos y las de retos (abren las joyas)
  // totals: lo de todas las islas sumado (tablero de la Colección)
  const t = { ...(o.totals || {}) }, add = (k, n) => { t[k] = (t[k] || 0) + (n || 0); };
  if (game) { add('tiles', game.placed); add('retos', game.retosHechos); add('tandas', retos); add('encargos', game.questCount); add('evoluciones', game.evolved); add('perfectas', game.perfects); add('tres', stars === 3 ? 1 : 0); }
  p[state] = { ...o, stars: Math.max(o.stars, stars), best: Math.max(o.best, score), played: o.played + 1, starsTotal: o.starsTotal + stars + retos, totals: t };
  box.setJSON('progreso', p);
  return { ...o, newBest: score > o.best, newStars: stars > o.stars };
}

// opts: state (clave del estado), onExit (botón «Mapa» y al terminar), tutorial (isla aparte con guion: no guarda
// nada ni toca el progreso del estado; al terminar o saltarla llama onExit)
export function createIsland(container, styleName, seed = 2026, opts = {}) {
  const TUTO = !!opts.tutorial;
  // Ver una isla guardada (opts.view = lo que guardó game.save()): solo se mira (la cámara se mueve), no se juega
  // ni se guarda nada
  const VIEW = opts.view || null;
  // Isla libre (11 dic): opts.libre = { terrains, buildings, pieces, save }: sin mano ni puntos; lo que se pone lo
  // escoge la biblioteca de js/libre.js (api.libre.select). Nada toca el progreso ni las colecciones.
  const LIBRE = opts.libre || null;
  let libSel = null; // { kind: 'tile', edges, seed } · { kind: 'oficio', type } · { kind: 'pieza', id } · { kind: 'quitar' }
  const state = opts.state || 'CDMX';
  const markO = (st, id) => TUTO || LIBRE ? false : markOficio(st, id);
  // sellos del estado recién completados (todos los oficios, rincones o joyas): se presentan una vez, en la cola
  const showSello = async (P, x) => P.showSelloNuevo(container.querySelector('.hud'), { id: x.id, name: x.name, img: await selloImagen(state, x.id), text: x.text(x.total), how: `Queda en la Colección de ${state === 'CDMX' ? state : ESTADOS.find(x => x[0] === state)?.[1] || state}.` });
  function sellosNuevos(delay) {
    if (TUTO) return;
    const fresh = checkSellos(state);
    if (fresh.length) setTimeout(() => import('./especiales-panel.js').then(P => fresh.forEach(x => { sfx.perfect(); showSello(P, x); hud.log(`${x.name} de ${state}`); })), delay);
  }
  // en el juego el cultivo base es el campo; milpa, hortalizas y nopalera son evoluciones de cada loseta
  const style = { ...STYLES[styleName], crop: 'campo' };
  container.classList.add('isla', 'ui-' + style.ui);
  const world = createWorld(container, style);
  let game, sel, rot, ghostCell, firstPlaced, tut = null;
  const hud = createHud(container, style, world, {
    select(kind, index) {
      sfx.unlock();
      // tocar otra vez la loseta escogida la gira
      if ((kind === 'tile' || kind === 'rincon') && sel?.kind === kind && sel.index === index) { rotate(1); return; }
      sfx.select(); setSel({ kind, index });
    },
    undo() { sfx.unlock(); undo(); },
    redo() { sfx.unlock(); redo(); },
    // ignorar la última evolución pendiente también puede terminar la isla: entonces sale el final como en una jugada
    ignore(id) { game.ignore(id); sfx.select(); if (game.over) afterPlace({ earned: [], joyas: [], questsDone: [] }, false); else { store(); refresh(); } },
    rotate(d) { sfx.unlock(); rotate(d); },
    confirm() { if (ghostCell) place(); },
    evolve(ids) { sfx.unlock(); evolveMany(ids); },
    exit: opts.onExit && (() => { savePostal(); opts.onExit(); }),
    especiales: LIBRE ? null : function () { import('./especiales-panel.js').then(m => m.openEspeciales(container.querySelector('.hud'), state)); },
  });
  let shownEvo = false;
  // postal: cómo quedó la isla (la usa la tarjeta del estado en el mapa)
  // (29 nov: la postal de cada estado ya no se guarda: no se usaba y ocupaba espacio del guardado)
  const savePostal = () => {};
  // Isla favorita: una por estado. Se guarda tal cual (para verla después) con su foto y sus puntos.
  const FAV = 'isla-guardada-' + state;
  function saveFavorite() {
    box.setJSON(FAV, { data: game.save(), score: game.score(), stars: game.stars(), placed: game.placed, forma: game.forma, date: Date.now(), postal: world.postal(640) });
  }

  // La partida se guarda sola después de cada jugada (y al deshacer); al volver, sigue donde iba.
  const SAVE = LIBRE ? 'libre-' + (LIBRE.save || 'principal') : 'partida-' + state;
  const readSave = () => box.getJSON(SAVE);
  function store() {
    if (TUTO || VIEW) return;
    if (game.over) box.del(SAVE);
    else if (!box.setJSON(SAVE, game.save()) && !store.warned) { store.warned = true; hud.flash('No se pudo guardar la partida: el navegador se quedó sin espacio'); }
  }

  // Formas de isla en «bolsa»: se revuelven todas y salen una por una; al vaciarse se revuelve otra vez
  // (sin repetir la última). Así en 4 islas seguidas ves llano, lago, río y cerro, en orden distinto.
  function nextForma() {
    let bag = box.getJSON('formas-' + state, []).filter(f => FORMAS[f]);
    if (!bag.length) bag = formasOf(state).map(f => [f, Math.random()]).sort((a, b) => a[1] - b[1]).map(f => f[0]);
    if (bag.length > 1 && bag[0] === box.get('forma-ultima-' + state)) bag.push(bag.shift());
    const f = bag.shift();
    box.setJSON('formas-' + state, bag);
    box.set('forma-ultima-' + state, f);
    return f;
  }
  function newGame(s = seed, saved = null) {
    tut?.finish(false);
    if (TUTO) saved = null;
    if (VIEW) saved = VIEW;
    const forma = TUTO ? TUTORIAL.forma : LIBRE ? 'llano' : opts.forma || (saved ? saved.forma || 'llano' : nextForma());
    if (!TUTO && !VIEW && !LIBRE) box.set('forma-ultima-' + state, forma);
    if (LIBRE) game = createGame(saved?.seed ?? s, state, { libre: LIBRE, estacion: localStorage.getItem('islas-estacion') || 'combinado' });
    else game = createGame(saved?.seed ?? s, state, TUTO ? { ...TUTORIAL.game, estaciones: false } : { estacion: localStorage.getItem('islas-estacion') || 'combinado', rincones: [...unlocked(state)], forma, joyasVistas: box.getJSON('joyas-conectadas', []) });
    const resumed = !!saved && game.load(saved);
    hud.setRules(game.rules.buildings, game.rules.evolutions, () => {
      // las piezas de ejemplo de «Premios» en la Ayuda: el primer oficio, rincón y joya del estado
      const b = game.rules.buildings[0], E = ESPECIALES[state] || {}, r = E.medianos?.[0], j = E.pro?.[0];
      const pic = x => { try { return x && world.thumbModel(photoKey(x.id), photoMake(x.id), 240); } catch { return null; } };
      return { goals: game.goals, sello: ESPECIALES[state] ? selloHTML(state, 'j', true) : null, oficio: b && world.viewBuilding(b, Array(6).fill(BUILDINGS[b].rules.find(u => u.t)?.t || 'grass'), 240), rincon: pic(r), joya: pic(j) };
    });
    hud.setForma(FORMAS[game.forma]);
    { const C = COSTEROS.includes(state) && COSTAS[state]; hud.setSea(C ? C.a : null, C && C.name); }
    world.clear();
    // estaciones: cada loseta se dibuja con la estación de su lugar (la misma cuenta que da los puntos)
    world.setSeason(game.seasonOn ? game.seasonAt : null, { snow: game.seasonSnow });
    applyHoraModo(true);
    // cada loseta con su giro original (así sus árboles y casas quedan igual que cuando se puso)
    for (const t of game.tiles.values()) drawTile(t, false);
    world.setHiddenCells(hiddenCells());
    if (resumed) for (const t of game.tiles.values()) {
      if (t.upgrade) world.setUpgrade(t.q, t.r, t.upgrade, t.center, false);
      if (t.building) world.setBuilding(t.q, t.r, t.building, false);
    }
    sel = null; rot = 0; ghostCell = null;
    sel = nextSel();
    firstPlaced = shownEvo = resumed && game.placed > 0;
    hud.reset();
    seen = null;
    if (TUTO) hud.setTutorial(true); // antes del primer refresh: así la tarjeta de retos no se abre sola
    if (firstPlaced || LIBRE) hud.hideHint();
    if (LIBRE) hud.setLibre(true);
    if (!resumed) store();
    // oficios que ya tenía esta partida guardada: cuentan como vistos en la colección
    for (const b of [...game.buildingHand, ...[...game.tiles.values()].map(t => t.building).filter(Boolean)]) markO(state, b);
    refresh();
    if (TUTO) tut = createTutorial({
      container, hud, world, game: () => game, refresh: () => refresh(),
      // escoge de la mano la loseta que pide el paso
      select: pred => { const i = game.hand.findIndex(t => t && pred(t)); if (i >= 0) setSel({ kind: 'tile', index: i }); },
      selectRincon: () => { if (game.rinconHand.length) setSel({ kind: 'rincon', index: 0 }); },
      selectBuilding: type => { const i = game.buildingHand.indexOf(type); if (i >= 0) setSel({ kind: 'building', index: i }); },
      onFinish: () => { tut = null; opts.onExit?.(); },
    });
  }
  // en la isla libre las piezas son de cualquier estado
  const pieceInfo = id => [...(ESPECIALES[state]?.medianos || []), ...(ESPECIALES[state]?.pro || [])].find(m => m.id === id)
    || (LIBRE ? Object.values(ESPECIALES).flatMap(E => [...(E.medianos || []), ...(E.pro || [])]).find(m => m.id === id) : undefined);
  // piezas grandes: su modelo a la medida (grandes.js). nb lee de la isla qué terreno tiene de frente cada
  // orilla de afuera (la pieza lo toma); sig() es la firma de eso, para redibujarla cuando cambie.
  let grandes = null;
  const TERRS = new Set(['grass', 'forest', 'field', 'water', 'town', 'beach', 'jungle', 'desert']);
  const STREET_IDS = new Set(['calle', 'avenida', 'tianguis', 'vecindad', 'pulqueria', 'jardin', 'metro', 'glorieta']);
  // celda (q, r) del modelo girada n sextos (igual que el motor)
  const rotC = (a, b, n) => { for (let i = 0; i < ((n % 6) + 6) % 6; i++) [a, b] = [-b, a + b]; return [a, b]; };
  function makeGrande(id, q, r, rot = 0) {
    grandes ||= grandesModels(world.modelCtx);
    const G = grandes[GRANDE_OF[id]];
    // tramos fijos (27 nov): cada orilla de afuera se dibuja con el terreno que le da el motor a ese lado
    // (e = orilla de la vecina que mira a la pieza, en el marco de la pieza)
    const sides = pieceSides(id), own = e => TERRS.has(sides[(e + 3) % 6]) ? sides[(e + 3) % 6] : null;
    // el modelo está en su marco (sin girar): su celda y su orilla se pasan al mundo con el giro
    const nbAt = (qL, rL, e) => {
      const [a, b] = rotC(qL, rL, rot), n = game.tileAt(q + a, r + b);
      if (!n || n.ghost) return own(e);
      // otro rincón de calle al lado (de cualquier tamaño): la calle sigue hasta allá
      const pid = n.rincon || n.piece;
      if (pid && STREET_IDS.has(pid) && STREET_IDS.has(id)) return 'street';
      return own(e);
    };
    // el terreno de verdad de la vecina (para la franja de mezcla cuando no coincide con el tramo)
    nbAt.real = (qL, rL, e) => {
      const [a, b] = rotC(qL, rL, rot), n = game.tileAt(q + a, r + b);
      const v = n && !n.ghost ? n.edges[(e + rot) % 6] : null;
      return v && v !== 'x' ? v : null;
    };
    const make = () => G.make(nbAt);
    make.model = 'grande'; make.multi = true; make.street = STREET_IDS.has(id);
    make.sig = () => G.cells.flatMap(([a, b]) => DIRS.map(([dq, dr], k) => (nbAt(a + dq, b + dr, (k + 3) % 6) || '-') + (nbAt.real(a + dq, b + dr, (k + 3) % 6) || '-'))).join('');
    return make;
  }
  // con lugar (q, r): la pieza del tablero; las grandes con su huella, las de una loseta ya no existen
  const makeRincon = (id, seed, q, r, rot = 0) => {
    if (GRANDE_OF[id]) return q !== undefined ? makeGrande(id, q, r, rot) : photoMake(id);
    // ya no hay rincones de una loseta (3 dic); por si acaso, una loseta lisa con sus orillas
    const make = () => world.modelCtx.tile(PIECES[id].edges, seed);
    make.model = pieceInfo(id)?.model;
    return make;
  };
  // la pieza para fotos (miniaturas, tarjetas, final): la grande completa si tiene, si no la de una loseta
  function photoMake(id) { if (!GRANDE_OF[id]) return makeRincon(id, 7); grandes ||= grandesModels(world.modelCtx); const G = grandes[GRANDE_OF[id]]; return () => G.make(sidesNb(id)); }
  const photoKey = id => (GRANDE_OF[id] ? 'g-' : 'r-') + id;
  // Dibuja una loseta del motor: las partes de una pieza grande no se dibujan (las dibuja su ancla)
  // sierras y parajes que no se han descubierto: solo su contorno (como las joyas escondidas)
  // Nada se ve hasta que la isla queda a SHOW_NEAR casillas o menos, y se descubre casilla por casilla:
  // sierras, parajes y joyas (pedido del usuario: «sale un cuadro, me acerco y salen más»). Qué es, hasta conectarlo.
  const hexD = (a, b) => (Math.abs(a.q - b.q) + Math.abs(a.r - b.r) + Math.abs(a.q + a.r - b.q - b.r)) / 2;
  const islandTiles = () => [...game.tiles.values()].filter(t => !t.hidden && !t.wild && !t.sierra);
  const distTo = (land, c) => { let m = Infinity; for (const t of land) { const d = hexD(t, c); if (d < m) m = d; } return m; };
  function hiddenCells() {
    const land = islandTiles();
    return [...game.tiles.values()].filter(t => (t.hidden || t.wild) && !t.coast && distTo(land, t) <= SHOW_NEAR).map(t => ({ q: t.q, r: t.r, far: !!t.sierra, sierra: t.sierra || null, paraje: t.wild ? t.paraje : null }));
  }
  // joyas escondidas: solo sus casillas ya cerca, siempre como relleno (nunca la pieza antes de conectarla)
  const joyasVisibles = () => { const land = islandTiles(); return game.joyaInfo().map(j => ({ ...j, near: false, cells: j.cells.filter(c => distTo(land, c) <= JOYA_SHOW) })).filter(j => j.cells.length); };
  const showJoyas = () => world.setJoyaSpots(joyasVisibles(), (id, s) => makeRincon(id, 7, s.q, s.r));
  function drawTile(t, animate = false) {
    if (t.hidden || t.wild) return null;
    if (t.part) return world.addPart(t.q, t.r, t.part, t.edges);
    return world.addTile({ ...t, edges0: rotateEdges(t.edges, -(t.rot || 0)), rot: t.rot || 0, fixed: t.fixed && !t.multi, make: t.rincon ? makeRincon(t.rincon, t.seed, t.q, t.r, t.rot || 0) : undefined }, animate);
  }
  // un rincón de la mano visto como loseta (para la vista previa y la foto de la mano: la pieza grande completa)
  const rinconTile = (id, i) => ({ id: 'r-' + id + '-' + i, seed: 7, edges: PIECES[id].edges, joya: !RINCONES[id], rincon: id, make: photoMake(id) });
  // isla libre: lo escogido en la biblioteca hace de «mano»
  const libTile = () => libSel?.kind === 'tile' ? { id: 'lib', seed: libSel.seed, edges: libSel.edges } : libSel?.kind === 'pieza' ? rinconTile(libSel.id, 0) : null;
  const quitar = () => LIBRE && libSel?.kind === 'quitar';
  const tileLike = () => LIBRE ? !!libTile() : sel?.kind === 'tile' || sel?.kind === 'rincon';
  const curTile = () => LIBRE ? libTile() : sel?.kind === 'tile' ? game.hand[sel.index] : sel?.kind === 'rincon' && game.rinconHand[sel.index] ? rinconTile(game.rinconHand[sel.index], sel.index) : null;
  const curBuilding = () => LIBRE ? (libSel?.kind === 'oficio' ? libSel.type : null) : sel?.kind === 'building' ? game.buildingHand[sel.index] : null;
  // rincón grande en la mano (ocupa varias losetas): se coloca por su ancla donde quepa entero
  const bigRincon = () => { const id = LIBRE ? (libSel?.kind === 'pieza' ? libSel.id : null) : sel?.kind === 'rincon' ? game.rinconHand[sel.index] : null; return id && isMulti(id) && GRANDE_OF[id] ? id : null; };
  // lo que se puede quitar en (q, r): la loseta, la pieza grande o el oficio de encima
  const quitable = cell => { const t = cell && game.tileAt(cell[0], cell[1]); return !!t && !t.ghost && !t.hidden && !t.wild; };
  function bigAnchors(id) {
    const out = new Map(), cs = PIECES[id].cells.map(([a, b]) => rotC(a, b, rot));
    for (const k of game.candidates()) { const [q, r] = unkey(k); for (const [a, b] of cs) { const aq = q - a, ar = r - b; if (!out.has(key(aq, ar)) && game.canPlacePiece(id, aq, ar, rot)) out.set(key(aq, ar), [aq, ar]); } }
    return [...out.values()];
  }

  function validCell(cell) {
    if (!cell) return false;
    const k = key(cell[0], cell[1]);
    if (bigRincon()) return game.canPlacePiece(bigRincon(), cell[0], cell[1], rot);
    if (tileLike()) return game.candidates().has(k);
    if (quitar()) return quitable(cell);
    if (curBuilding()) { const t = game.tiles.get(k); return !!t && !t.building && (!LIBRE || (!t.rincon && !t.part && !t.fixed)); }
    return false;
  }

  // Mensajes que salen de cómo va la isla (se anotan una vez): encargo nuevo en la mano, joya escondida que
  // aparece y el montón que se acaba. Al empezar o cargar una isla, lo que ya había cuenta como visto.
  let seen = null;
  function watchNews(quiet = false) {
    const q = game.hand.filter(t => t?.quest);
    // lo escondido (joya o paraje) se anuncia cuando ya se ve (a SHOW_NEAR o menos), sin decir qué es
    const j = [...joyasVisibles().map(x => 'j:' + x.id), ...new Set(hiddenCells().filter(c => c.paraje).map(c => 'p:' + c.paraje))];
    if (!seen || quiet) { seen = { q: new Set(q.map(t => t.id)), j: new Set([...j, ...hiddenCells().filter(c => c.sierra).map(c => 's:' + c.sierra)]), deck: game.deck + game.hand.filter(Boolean).length }; return; }
    for (const t of q) if (!seen.q.has(t.id)) { seen.q.add(t.id); hud.log(`Nuevo encargo: ${QUEST_TERRAINS[t.quest.t].toLowerCase()} de ${t.quest.n} uniones`); }
    // lo escondido que ya se ve (joya, paraje o sierra): mensaje genérico, nunca dice qué es; la joya, con pista
    const sie = [...new Set(hiddenCells().filter(c => c.sierra).map(c => 's:' + c.sierra))];
    const nuevos = [...j, ...sie].filter(x => !seen.j.has(x));
    if (nuevos.length) {
      nuevos.forEach(x => seen.j.add(x));
      const joya = nuevos.some(x => x.startsWith('j:')), pick = a => a[Math.floor(Math.random() * a.length)];
      const msg = joya ? pick(['Se ve algo cerca. Puede ser algo importante: ¡conéctalo!', 'Algo brilla cerca de la isla. ¡Conéctalo!', 'Ahí hay algo que vale la pena. ¡Conéctalo!'])
        : pick(['Se ve algo cerca. ¡Conéctalo!', 'Hay algo ahí cerca. ¡Llega hasta él!', 'Algo se asoma cerca de la isla. ¡Conéctalo!']);
      setTimeout(() => { sfx.select(); hud.flash(msg); }, 700); hud.log('Se ve algo cerca de la isla');
    }
    // cuenta las del montón Y las de la mano (solo el montón confundía: «queda 1» con 3 más en la mano)
    const left = game.deck + game.hand.filter(Boolean).length;
    // de 5 para abajo, cada vez que baja
    if (left <= 5 && left > 0 && left < seen.deck) hud.flash(left === 1 ? 'Te queda 1 loseta' : `Te quedan ${left} losetas`);
    seen.deck = left;
  }
  // Hora (Configuración → Hora, islas-hora): día, atardecer, noche, o ciclo que avanza con las losetas puestas
  // (una vuelta cada HORA_VUELTA: día, atardecer, noche, amanecer). Solo dibujo.
  const HORA_VUELTA = 40;
  function horaCiclo(n) {
    const p = (n % HORA_VUELTA) / HORA_VUELTA, ramp = (a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
    if (p < .4) return { dusk: 0, night: 0 };
    if (p < .55) return { dusk: ramp(.4, .5), night: ramp(.5, .55) };
    if (p < .85) return { dusk: 1, night: 1 };
    return { dusk: 1 - ramp(.92, 1), night: 1 - ramp(.85, .92) }; // amanecer: rosita y luego día
  }
  const horaModo = () => TUTO ? 'dia' : localStorage.getItem('islas-hora') || 'dia';
  function applyHoraModo(now = false) { const m = horaModo(); world.setHora(m === 'ciclo' ? horaCiclo(game.placed) : m, now); hud.setAmbiente?.(world.hora); }
  const onHora = () => applyHoraModo();
  addEventListener('islas-hora', onHora);
  function refresh() {
    watchNews();
    if (horaModo() === 'ciclo') applyHoraModo();
    if (bigRincon()) world.setMarkers(bigAnchors(bigRincon()), 'tile');
    else if (tileLike()) world.setMarkers([...game.candidates()].map(unkey), 'tile');
    else if (curBuilding()) world.setMarkers(buildingSpots(curBuilding()), 'building');
    else if (quitar() && ghostCell) world.setMarkers([[...ghostCell, 1]], 'building');
    else world.setMarkers([]);
    hud.setHand(game.hand, game.buildingHand, sel, rot, game.rinconHand.map((id, i) => ({ ...rinconTile(id, i), name: pieceInfo(id)?.name || id, text: PIECES[id].text })));
    // isla libre: no hay mano; el botón de girar sale si lo escogido es loseta o pieza
    if (LIBRE) container.querySelector('.hud-btn.rot')?.classList.toggle('hide', !tileLike());
    hud.setScore(game.score(), game.oficioNext(), game.deck, game.goals);
    hud.setUndo(game.canUndo(), game.canRedo());
    hud.setQuests(game.quests());
    hud.setRetos(game.retos, game.tanda);
    // la joya escondida: contorno de lejos, pieza en blanco de cerca
    showJoyas();
    world.setHiddenCells(hiddenCells());
    refreshReady();
    updateGhost();
    tut?.update();
    opts.onRefresh?.();
  }

  // evoluciones listas: brillan sus losetas y sale la etiqueta para escoger
  function refreshReady() {
    const opts = game.ready();
    const on = new Set(opts.flatMap(o => o.tiles.map(t => key(t.q, t.r))));
    world.clearReady();
    for (const k of on) world.setReady(...unkey(k), true);
    // una etiqueta por grupo de terreno (todo el campo unido = un grupo): ahí van juntas la nopalera del grupo y
    // las milpas de sus losetas («Milpa ×2»), en vez de varias etiquetas sueltas sobre el mismo campo
    const groups = new Map();
    for (const o of opts) {
      const E = EVOLUTIONS[o.kind], t = game.tileAt(o.center.q, o.center.r);
      // el oficio que sube va solo, sobre su loseta
      const gk = E.oficio ? 'bld:' + key(t.q, t.r) : E.from + ':' + game.area(t, E.from).tiles.map(c => key(c.q, c.r)).sort()[0];
      const g = groups.get(gk) || { key: gk, center: o.center, big: false, options: [] };
      if (E.size && !g.big) { g.center = o.center; g.big = true; }
      let op = g.options.find(x => x.kind === o.kind);
      if (!op) { op = { kind: o.kind, name: E.name, text: E.text, ids: [], points: 0, n: 0, big: !!E.size }; g.options.push(op); }
      op.ids.push(o.id); op.points += o.points; op.n++;
      groups.set(gk, g);
    }
    // 28 nov: las etiquetas de evoluciones sueltas en losetas pegadas (aunque sean de otro terreno: milpa junto a
    // hacienda) se juntan, hasta 4 losetas por etiqueta, para que un tramo no se llene de etiquetas
    const list = [...groups.values()];
    for (const gr of list) gr.cells = new Set(opts.filter(o => gr.options.some(op => op.ids.includes(o.id))).flatMap(o => o.tiles.map(t => key(t.q, t.r))));
    const touch = (a, b) => [...a.cells].some(k => { const [q, r] = unkey(k); return b.cells.has(k) || DIRS.some(([dq, dr]) => b.cells.has(key(q + dq, r + dr))); });
    for (let merged = true; merged;) {
      merged = false;
      for (let i = 0; i < list.length && !merged; i++) for (let j = i + 1; j < list.length && !merged; j++) {
        const A = list[i], B = list[j];
        // solo las sueltas (las de grupo —villa, nopalera…— van en su propia etiqueta) y hasta 4 losetas por etiqueta
        if (A.big || B.big || A.cells.size + B.cells.size > 4 || !touch(A, B)) continue;
        for (const op of B.options) { const o = A.options.find(x => x.kind === op.kind); if (o) { o.ids.push(...op.ids); o.points += op.points; o.n += op.n; } else A.options.push(op); }
        B.cells.forEach(k => A.cells.add(k));
        list.splice(j, 1); merged = true;
      }
    }
    for (const g of list) {
      // sin evolución de grupo, la etiqueta va en la loseta de en medio del tramo
      if (!g.big && g.cells.size > 1) { const cs = [...g.cells].map(unkey), mq = cs.reduce((a, c) => a + c[0], 0) / cs.length, mr = cs.reduce((a, c) => a + c[1], 0) / cs.length; const [q, r] = cs.sort((a, b) => Math.hypot(a[0] - mq, a[1] - mr) - Math.hypot(b[0] - mq, b[1] - mr))[0]; g.center = { q, r }; }
      delete g.cells; g.options.sort((a, b) => b.big - a.big || b.points - a.points);
    }
    hud.setEvolutions(list);
  }
  // varias a la vez («Milpa ×2»): una tras otra
  function evolveMany(ids) { for (const id of [].concat(ids)) evolve(id); }
  function evolve(id) {
    const res = game.evolve(id);
    if (!res) return;
    // isla libre: sin presentación ni puntos, solo se transforma
    if (LIBRE) { animateEvolution(res, 0); afterFree(); return; }
    // la primera vez que haces esta evolución (en esta partida guardada), se presenta: antes → después
    // la primera vez (en esta partida guardada) se presenta SOBRE LA ISLA: la cámara se acerca, la loseta cambia ahí
    // mismo y abajo sale su letrero; luego la cámara regresa
    const seen = box.getJSON('visto', []);
    if (!seen.includes(res.kind)) {
      if (!TUTO) box.setJSON('visto', [...seen, res.kind]);
      presentEvo(res);
    } else animateEvolution(res, 0);
    // los puntos salen sobre la loseta, como al pegar una; el texto completo va a la bitácora
    hud.popup(res.center.q, res.center.r, '+' + res.points, '', 200);
    hud.log(`${EVOLUTIONS[res.kind].name}${res.tiles.length > 1 ? ` · ${res.tiles.length} losetas` : ''}: +${res.points}`);
    res.bumps.forEach((b, i) => { hud.popup(b.q, b.r, '+' + b.delta, 'bld small', 700 + i * 150, 1); setTimeout(() => sfx.bump(), 700 + i * 150); });
    afterPlace(res, false);
  }
  function presentEvo(res) {
    const E = EVOLUTIONS[res.kind], keep = world.camState();
    world.focus(res.tiles.map(c => [c.q, c.r]), 6 + res.tiles.length * .5);
    animateEvolution(res, 750);
    setTimeout(() => import('./especiales-panel.js').then(P => P.showEvolucion(container.querySelector('.hud'), { from: E.oficio ? BUILDINGS[E.oficio]?.name : E.from, name: E.name, text: E.text })).then(() => world.setCam(keep)), 650);
  }
  // cada loseta del grupo se transforma una tras otra
  function animateEvolution(ev, t0) {
    ev.tiles.forEach((c, i) => setTimeout(() => { if (ev.oficio) world.setBuilding(c.q, c.r, ev.kind); else world.setUpgrade(c.q, c.r, ev.kind, c.center); if (i === 0) sfx.upgrade(ev.kind === 'chinampa' ? 'chinampa' : 'city'); }, t0 + i * 160));
  }

  // dónde conviene el oficio: solo las losetas donde da puntos o abre una evolución, con su peso (más puntos, aro
  // más grueso); si en ninguna da, todas las libres en delgado (igual se puede poner)
  function buildingSpots(type) {
    const free = [...game.tiles.values()].filter(t => !t.building && !t.rincon && !t.fixed && !t.ghost && !t.part && !t.wild && !t.hidden);
    const sc = free.map(t => [t.q, t.r, (game.previewBuilding(type, t.q, t.r) ?? 0) + game.previewBuildingEvos(type, t.q, t.r).reduce((a, o) => a + o.points, 0)]).filter(x => x[2] > 0);
    if (!sc.length) return free.map(t => [t.q, t.r, 0]);
    const max = Math.max(...sc.map(x => x[2]));
    return sc.map(([q, r, v]) => [q, r, v / max]);
  }
  function updateGhost() {
    const tile = curTile(), b = curBuilding(), big = bigRincon();
    if (quitar()) {
      world.setGhostTile(null); world.setGhostBuilding(null);
      world.setMarkers(ghostCell ? [[...ghostCell, 1]] : [], 'building');
      hud.preview(ghostCell ? { name: 'Quitar: ' + whatAt(ghostCell) } : null, ghostCell);
    } else if (tile && big) {
      // la pieza entera en su lugar, con la orilla ya tomando el terreno de sus vecinas
      if (ghostCell && validCell(ghostCell)) {
        const [q, r] = ghostCell, p = game.previewPiece(big, q, r, rot);
        p.name = pieceInfo(big)?.name; if (p.joya) p.joyaName = pieceInfo(p.joya)?.name || p.joya;
        const gt = { ...tile, id: tile.id + '@' + q + ',' + r + '/' + rot, make: makeGrande(big, q, r, rot) };
        world.setGhostTile(gt, rot, ghostCell, p);
        hud.preview(p, ghostCell);
      } else { world.setGhostTile(tile, rot, null); hud.preview(null); }
    } else if (tile) {
      if (ghostCell && validCell(ghostCell)) {
        const p = game.preview(ghostCell[0], ghostCell[1], rotateEdges(tile.edges, rot), tile.quest, tile.rincon, true);
        if (tile.rincon) p.name = pieceInfo(tile.rincon)?.name;
        if (p.joya) p.joyaName = pieceInfo(p.joya)?.name || p.joya;
        world.setGhostTile(tile, rot, ghostCell, p);
        hud.preview(p, ghostCell);
      } else { world.setGhostTile(tile, rot, null); hud.preview(null); }
    } else if (b) {
      world.setGhostTile(null);
      if (ghostCell && validCell(ghostCell)) {
        const pts = game.previewBuilding(b, ghostCell[0], ghostCell[1]) ?? 0;
        world.setGhostBuilding(b, ghostCell);
        hud.preview({ total: pts, name: BUILDINGS[b].name, text: BUILDINGS[b].text, evos: game.previewBuildingEvos(b, ghostCell[0], ghostCell[1]) }, ghostCell, true);
      } else { world.setGhostBuilding(null); hud.preview(null); }
    } else { world.setGhostTile(null); world.setGhostBuilding(null); hud.preview(null); }
  }

  function setSel(s) {
    sel = s;
    if (s?.kind === 'tile' || s?.kind === 'rincon') rot = 0;
    if (ghostCell && !validCell(ghostCell)) ghostCell = null;
    refresh();
  }
  function rotate(d) {
    if (!curTile()) return;
    rot = (rot + d + 6) % 6;
    sfx.rotate();
    tut?.rotated();
    hud.setHand(game.hand, game.buildingHand, sel, rot);
    if (LIBRE) container.querySelector('.hud-btn.rot')?.classList.toggle('hide', !tileLike());
    // un rincón grande cabe en otros lugares según su giro
    if (bigRincon()) { world.setMarkers(bigAnchors(bigRincon()), 'tile'); if (ghostCell && !validCell(ghostCell)) ghostCell = null; }
    updateGhost();
  }

  // después de poner algo: siguiente loseta de la mano, o edificios si ya no hay
  function nextSel() {
    if (sel?.kind === 'tile' && game.hand[sel.index]) return sel;
    const ti = game.hand.findIndex(Boolean);
    if (ti >= 0) return { kind: 'tile', index: ti };
    if (game.buildingHand.length) return { kind: 'building', index: 0 };
    if (game.rinconHand.length) return { kind: 'rincon', index: 0 };
    return null;
  }
  const selValid = () => !!sel && (sel.kind === 'tile' ? game.hand[sel.index] : sel.kind === 'rincon' ? game.rinconHand[sel.index] : game.buildingHand[sel.index]);

  // isla libre: el nombre de lo que se quitaría en esa casilla
  function whatAt(cell) {
    let t = game.tileAt(cell[0], cell[1]);
    if (t?.part) t = game.tiles.get(t.part) || t;
    if (!t) return '';
    if (t.building && !t.rincon) return BUILDINGS[t.building]?.name || 'oficio';
    if (t.rincon) return pieceInfo(t.rincon)?.name || 'pieza';
    return t.upgrade ? EVOLUTIONS[t.upgrade]?.name || 'loseta' : 'loseta';
  }
  // isla libre: pone lo escogido (o lo quita) con las jugadas del motor; sin puntos, encargos ni premios
  function placeFree() {
    const [q, r] = ghostCell, S = libSel;
    if (S.kind === 'quitar') {
      if (!game.removeAt(q, r)) return;
      syncWorld(); sfx.rotate(); afterFree();
      return;
    }
    const res = game.placeLibre(S.kind === 'tile' ? { kind: 'tile', edges: S.edges, seed: S.seed } : S, q, r, rot);
    if (!res) return;
    if (S.kind === 'oficio') { world.setBuilding(q, r, res.type); sfx.build(); }
    else if (S.kind === 'pieza' && res.tile.multi) {
      for (const c of res.tile.cells) if (c.q !== q || c.r !== r) world.addPart(c.q, c.r, key(q, r), game.tileAt(c.q, c.r).edges);
      drawTile(res.tile, true); sfx.place(res.matches?.length || 0); sfx.build();
    } else if (S.kind === 'pieza') { world.addTile({ q, r, id: res.tile.id, seed: res.tile.seed, edges0: PIECES[S.id].edges, rot, make: makeRincon(S.id, res.tile.seed) }); sfx.build(); }
    else { world.addTile({ q, r, id: res.tile.id, seed: res.tile.seed, edges0: S.edges, rot }); sfx.place(res.matches.length); }
    (res.grown || []).forEach((g, i) => animateEvolution(g, 520 + i * 260));
    // una loseta nueva cambia la semilla: la siguiente del mismo dibujo no sale idéntica
    if (S.kind === 'tile') S.seed = (S.seed * 7919 + 13) % 1e6;
    afterFree();
  }
  function afterFree() { store(); ghostCell = null; refresh(); }
  function place() {
    if (LIBRE) return placeFree();
    const [q, r] = ghostCell;
    if (sel.kind === 'rincon') {
      const id = game.rinconHand[sel.index];
      const res = game.placeRincon(sel.index, q, r, rot);
      if (!res) return;
      if (res.tile.multi) { for (const c of res.tile.cells) if (c.q !== q || c.r !== r) world.addPart(c.q, c.r, key(q, r), game.tileAt(c.q, c.r).edges); drawTile(res.tile, true); }
      else world.addTile({ q, r, id: res.tile.id, seed: res.tile.seed, edges0: PIECES[id].edges, rot, make: makeRincon(id, res.tile.seed) });
      sfx.place(res.matches.length); sfx.build();
      hud.popup(q, r, '+' + (res.points + res.own), 'bld big', 300, 1);
      res.bumps.forEach((b, i) => { hud.popup(b.q, b.r, '+' + b.delta, 'bld small', 800 + i * 150, 1); setTimeout(() => sfx.bump(), 800 + i * 150); });
      res.questsDone.forEach((q2, i) => hud.questDone({ ...q2, rinconName: q2.rincon && (ESPECIALES[state]?.medianos.find(m => m.id === q2.rincon)?.name || q2.rincon), rinconImg: q2.rincon && world.thumbModel(photoKey(q2.rincon), photoMake(q2.rincon), 384) }, 700 + i * 1200));
      res.questsFailed.forEach((q2, i) => hud.questFailed(q2, 600 + i * 900));
      afterPlace(res);
      return;
    }
    if (sel.kind === 'tile') {
      const tile = curTile();
      const res = game.placeTile(sel.index, q, r, rot);
      if (!res) return;
      world.addTile({ q, r, id: tile.id, seed: tile.seed, edges0: tile.edges, rot });
      sfx.place(res.matches.length);
      if (!firstPlaced) { firstPlaced = true; hud.hideHint(); }
      if (res.points > 0) hud.popup(q, r, '+' + res.points, res.perfect ? 'big' : '', 260);
      if (res.perfect) {
        sfx.perfect();
        setTimeout(() => world.confetti(q, r), 300);
        setTimeout(() => hud.flyToDeck(q, r, '+' + res.bonusTiles + ' losetas'), 700);
      }
      res.bumps.forEach((b, i) => { hud.popup(b.q, b.r, '+' + b.delta, 'bld small', 600 + i * 150, 1); setTimeout(() => sfx.bump(), 600 + i * 150); });
      res.questsFailed.forEach((q, i) => { hud.questFailed(q, 600 + i * 900); });
      // a un encargo le quedó una sola salida: aviso
      if (res.quests?.some(q => q.state === 'warn')) setTimeout(() => hud.flash('Cuidado: a un encargo le queda una sola salida'), 900);
      res.questsDone.forEach((q, i) => { hud.questDone({ ...q, rinconName: q.rincon && (ESPECIALES[state]?.medianos.find(m => m.id === q.rincon)?.name || q.rincon), rinconImg: q.rincon && world.thumbModel(photoKey(q.rincon), photoMake(q.rincon), 384) }, 700 + i * 1200); setTimeout(() => sfx.perfect(), 700 + i * 1200); });
      // lo que crece solo con una ciudad, nopalera o rancho que ya estaba
      res.grown.forEach((g, i) => { animateEvolution(g, 520 + i * 260); hud.popup(q, r, '+' + g.points, '', 760 + i * 380); hud.log(`${EVOLUTIONS[g.kind].name} crece · ${g.tiles.length === 1 ? 'una loseta' : g.tiles.length + ' losetas'}: +${g.points}`); });
      // la primera vez que algo puede evolucionar, se avisa
      if (res.fresh.length && !shownEvo) { shownEvo = true; setTimeout(() => { hud.banner('¡Puede evolucionar!'); sfx.earn(); }, 700); hud.tipEvolve(); }
      // tutorial: si la jugada no es la que se pide (p. ej. sin orillas iguales), se deshace y se dice por qué
      const why = tut?.check(res);
      afterPlace(res);
      if (why) setTimeout(() => { tut?.release(); undo(); hud.flash(why); }, 650);
    } else {
      const res = game.placeBuilding(sel.index, q, r);
      if (!res) return;
      world.setBuilding(q, r, res.type);
      sfx.build();
      hud.popup(q, r, '+' + res.points, 'bld big', 350, 1);
      res.bumps.forEach((b, i) => { hud.popup(b.q, b.r, '+' + b.delta, 'bld small', 800 + i * 150, 1); setTimeout(() => sfx.bump(), 800 + i * 150); });
      // tutorial: el oficio va junto a lo que transforma (si no, se deshace y se dice por qué)
      const why = tut?.check(res);
      afterPlace(res);
      if (why) setTimeout(() => { tut?.release(); undo(); hud.flash(why); }, 650);
    }
  }
  const revealingJ = new Set(); // joyas cuya presentación de logro ya está en camino
  function afterPlace(res, resetGhost = true) {
    store();
    for (const q of res.questsDone || []) if (q.rincon) hud.log(`Ganaste un rincón: ${pieceInfo(q.rincon)?.name || q.rincon}`);
    // retos de la isla: cumplidos (letrero y +puntos) o perdidos (los de «con tus primeras N losetas»)
    const just = game.retosJust || []; game.retosJust = [];
    just.filter(r => r.done).forEach((r, i) => setTimeout(() => { sfx.earn(); hud.retoDone(r); }, 1000 + i * 300));
    if (game.tandaJust) { const n = game.tandaJust; game.tandaJust = 0; setTimeout(() => { sfx.perfect(); hud.tandaDone(n); }, 1300 + just.length * 300); }
    // se conectó una joya escondida: entra a la isla con su modelo y se presenta
    for (const j of res.joyas || []) {
      showJoyas();
      // la pieza y, si es grande, sus demás celdas
      const jt = game.tileAt(j.q, j.r);
      if (jt?.multi) { for (const c of jt.cells) if (c.q !== j.q || c.r !== j.r) world.addPart(c.q, c.r, key(j.q, j.r), game.tileAt(c.q, c.r).edges); drawTile(jt, true); }
      else world.addTile({ q: j.q, r: j.r, id: 'joya-' + j.id, seed: 7, edges0: PIECES[j.id].edges, rot: 0, make: makeRincon(j.id, 7) });
      setTimeout(() => { world.confetti(j.q, j.r); sfx.perfect(); }, 350);
      hud.popup(j.q, j.r, '+' + j.points, 'bld big', 500, 1);
      // y sus losetas de regalo vuelan al montón
      setTimeout(() => hud.flyToDeck(j.q, j.r, '+' + j.tiles + ' losetas'), 900);
      // la primera vez que conectas esta joya (en esta partida guardada) se presenta como logro; después, solo el letrero
      // se marca como vista hasta que la tarjeta de logro se cierra (si se queda en la fila, se recarga o se
      // deshace antes, la siguiente vez sigue siendo «primera vez»)
      const seenJ = box.getJSON('joyas-conectadas', []);
      if (!TUTO && !seenJ.includes(j.id) && !revealingJ.has(j.id)) {
        revealingJ.add(j.id); hud.log(`¡Logro desbloqueado! Conectaste ${pieceInfo(j.id)?.name || j.id}`);
        setTimeout(() => import('./especiales-panel.js')
          .then(P => P.joyaConectada(hud, world, state, j.id))
          .then(() => { if (!TUTO) box.setJSON('joyas-conectadas', [...new Set([...box.getJSON('joyas-conectadas', []), j.id])]); })
          .finally(() => revealingJ.delete(j.id)), 1100);
      } else if (!revealingJ.has(j.id)) hud.banner('¡Joya conectada!');
    }
    // parajes: aparecen a lo lejos ya armados (con su evolución) y se conectan al ponerles algo junto
    // (solo su contorno: no se sabe qué son hasta conectarlos)
    for (const P of res.parajes || []) {
      const own = [...game.tiles.values()].filter(t => t.paraje === P.id);
      own.forEach((t, i) => setTimeout(() => { drawTile(t, true); if (t.upgrade) world.setUpgrade(t.q, t.r, t.upgrade, t.center, false); }, 200 + i * 140));
      setTimeout(() => { world.confetti(P.q, P.r); sfx.perfect(); }, 350);
      hud.popup(P.q, P.r, '+' + P.points, 'bld big', 500, 1);
      setTimeout(() => hud.flyToDeck(P.q, P.r, '+' + P.tiles + ' losetas'), 900);
      hud.banner(`¡${P.name} conectado!`); hud.log(`Conectaste un paraje: ${P.name}`);
    }
    // la costa: lo que ya se ve del mar (casilla por casilla); la primera vez, con letrero
    if (res.coast) {
      res.coast.tiles.forEach((t, i) => setTimeout(() => drawTile(t, true), 150 + Math.min(i, 30) * 40));
      if (res.coast.first) { hud.banner(`¡Se ve el mar! ${res.coast.name}`); hud.log(`Se ve el mar: ${res.coast.name}. Llega a él con un pueblo, una playa o un canal`); }
    }
    // sierras: al llegar a una, se descubre entera
    for (const S of res.sierras || []) {
      S.tiles.forEach((t, i) => setTimeout(() => drawTile(t, true), 200 + i * 60));
      hud.banner(`¡Llegaste a ${S.name}!`); hud.log(`Descubriste ${S.name}`);
    }
    // especiales medianos que se desbloquean con lo que va la isla
    // y desde ya pueden salir en esta misma isla (al cumplir un encargo)
    const fresh = TUTO ? [] : checkUnlocks(state, game);
    game.addRincones(fresh.map(m => m.id));
    fresh.forEach(m => { hud.log(`Rincón desbloqueado: ${m.name}`); setTimeout(() => { sfx.perfect(); import('./especiales-panel.js').then(P => P.revealPiece(container.querySelector('.hud'), world, state, 'r', m.id)); }, 1600); });
    if (resetGhost) { ghostCell = null; rot = 0; }
    res.earned.forEach((t, i) => {
      // la joya de la isla se presenta en grande; los oficios vuelan a la mano
      if (t.startsWith('joya:')) { setTimeout(() => { sfx.perfect(); import('./especiales-panel.js').then(P => P.joyaConectada(hud, world, state, t.slice(5))); }, 900); return; }
      // de uno en uno (cola de presentaciones); el primero de su tipo, en grande y vuela también a «Colección»
      hud.log(`Ganaste un oficio: ${BUILDINGS[t]?.name || t}`);
      setTimeout(() => sfx.earn(), 900 + i * 100); hud.earn(t, 900 + i * 100, markO(state, t));
    });
    sellosNuevos(2200);
    sel = selValid() && !resetGhost ? sel : nextSel();
    refresh();
    // en el tutorial no hay final de isla: el guion sigue con sus pasos
    if (game.over && !TUTO) {
      sfx.over();
      savePostal();
      const s = game.score(), stars = game.stars(), retosN = game.retosDone(), tanda = game.tanda, before = unlocked(state), was = saveProgress(state, s, stars, tanda, game);
      // la siguiente joya por abrir: cuántas estrellas llevas y cuántas pide
      const total = was.starsTotal + stars + tanda, nj = (ESPECIALES[state]?.pro || []).filter(x => x.stars > total).sort((a, b) => a.stars - b.stars)[0];
      const nextJoya = nj && { name: nj.name, need: nj.stars, have: total, prev: Math.max(0, ...(ESPECIALES[state].pro.filter(x => x.stars <= total).map(x => x.stars))), img: world.thumbModel(photoKey(nj.id), photoMake(nj.id)) };
      const newPro = [...unlocked(state)].filter(id => !before.has(id));
      // joyas abiertas con las estrellas de esta isla: primero se presentan (una por una, en grande) y luego el final
      setTimeout(async () => {
        if (newPro.length) {
          const P = await import('./especiales-panel.js');
          for (const id of newPro) { hud.log(`Joya desbloqueada: ${pieceInfo(id)?.name || id}`); sfx.perfect(); await P.revealPiece(container.querySelector('.hud'), world, state, 'jn', id); }
        }
        // el sello de joyas sale con las estrellas del final (las joyas se abren aquí)
        const fresh = checkSellos(state);
        if (fresh.length) { const P = await import('./especiales-panel.js'); for (const x of fresh) { hud.log(`${x.name} de ${state}`); sfx.perfect(); await showSello(P, x); } }
        hud.gameOver({
          score: s, stars, goals: game.goals, best: was.newBest, record: Math.max(was.best, s), placed: game.placed, perfects: game.perfects,
          evolved: game.evolved, quests: game.questCount, newPro, onSave: saveFavorite, hasFav: !!box.get(FAV), retos: game.retos, retosN, tanda, nextJoya, gained: stars + tanda, total, state, breakdown: game.breakdown(), buildings: [...game.tiles.values()].filter(t => t.building).length,
          onLook: on => { looking = on; world.setCloseUp(on); pieces = null; if (!on) { viewHover(null); endLook(); } }, onList: () => toggleList(), names,
        }, () => newGame(nextSeed()), opts.onExit);
      }, 1400 + res.earned.length * 100);
    }
  }
  // «Isla nueva»: la semilla avanza con un contador guardado, para no repetir islas al recargar la página
  function nextSeed() {
    const n = +(box.get('ronda-' + state) || 0) + 1;
    box.set('ronda-' + state, String(n));
    return seed + n * 7919;
  }

  // Deshacer / rehacer: las reglas cambian y el dibujo se empareja con ellas (quita, pone y redibuja lo distinto).
  function syncWorld() {
    const want = new Map([...game.tiles.values()].filter(t => !t.hidden && !t.wild).map(t => [key(t.q, t.r), t]));
    const have = new Set();
    for (const w of world.tileState()) {
      const t = want.get(key(w.q, w.r));
      if (!t) { world.removeTile(w.q, w.r); continue; }
      have.add(key(w.q, w.r));
      if (w.building && w.building !== t.building) world.removeBuilding(w.q, w.r);
      if (!t.rincon && ((w.kind || null) !== (t.upgrade || null) || (t.upgrade && w.center !== t.center))) world.setUpgrade(w.q, w.r, t.upgrade || null, t.center, false);
      if (t.building && w.building !== t.building) world.setBuilding(w.q, w.r, t.building, false);
    }
    for (const t of game.tiles.values()) if (!have.has(key(t.q, t.r))) {
      drawTile(t, false);
      if (t.upgrade) world.setUpgrade(t.q, t.r, t.upgrade, t.center, false);
      if (t.building) world.setBuilding(t.q, t.r, t.building, false);
    }
  }
  function redo() {
    if (game.over || !game.redo()) return;
    syncWorld();
    sfx.rotate();
    hud.flash('Rehecho');
    store();
    ghostCell = null;
    if (!selValid()) sel = nextSel();
    refresh();
  }
  function undo() {
    if (game.over || !game.undo()) return;
    syncWorld();
    sfx.rotate();
    hud.flash('Deshecho');
    store();
    ghostCell = null;
    if (!selValid()) sel = nextSel();
    refresh();
  }

  // Isla guardada y «Ver tu isla» del final (looking; durante la partida no): al pasar el ratón por una joya o un rincón sale su nombre; con clic, su ficha con historia
  const pieceAt = cell => {
    let t = cell && game.tiles.get(key(cell[0], cell[1]));
    if (t?.part) t = game.tiles.get(t.part);
    const x = t?.rincon && pieceInfo(t.rincon);
    return x ? { ...x, tier: ESPECIALES[state]?.pro.some(p => p.id === x.id) ? 'j' : 'r' } : null;
  };
  let tipEl = null, tipAt = null, looking = false;
  const mouse = { x: 0, y: 0 };
  container.addEventListener('pointermove', e => { const b = container.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; if (tipEl) { tipEl.style.left = mouse.x + 'px'; tipEl.style.top = mouse.y + 'px'; } });
  function viewHover(cell) {
    const x = hud.photo || labeled(cell) ? null : pieceAt(cell);
    if ((x?.id || null) === tipAt) return;
    tipAt = x?.id || null;
    container.style.cursor = x ? 'pointer' : '';
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'isla-tip'; container.appendChild(tipEl); }
    if (x) { tipEl.innerHTML = `<span class="tier t-${x.tier}">${x.tier === 'j' ? 'Joya' : 'Rincón'}</span>${x.name}`; tipEl.style.left = mouse.x + 'px'; tipEl.style.top = mouse.y + 'px'; }
    tipEl.classList.toggle('on', !!x);
  }
  function viewTap(cell) {
    const x = hud.photo ? null : pieceAt(cell);
    if (!x) return;
    sfx.select(); viewHover(null);
    const img = world.thumbModel(photoKey(x.id), photoMake(x.id), 384);
    import('./especiales-panel.js').then(P => P.showFicha(container.querySelector('.hud'), state, x, img));
  }

  // Lista «En tu isla» (isla guardada y «Ver tu isla»): hoja de lado, sin velo (la isla se sigue moviendo), con las
  // joyas y rincones puestos; clic = la cámara va a la pieza y dice su nombre un momento. Rincones repetidos en una
  // sola fila (×N): cada clic va al siguiente («2 de 3»). «Nombres» (en el menú Vista) los pone encima de todas.
  let listSheet = null, pieces = null, namesOn = false, flashAt = null, flashT = 0;
  const labels = new Map();
  function placedPieces() {
    if (pieces) return pieces;
    const by = new Map();
    for (const [k, t] of game.tiles) {
      if (!t.rincon || t.part) continue;
      const x = pieceInfo(t.rincon); if (!x) continue;
      const cells = [[t.q, t.r], ...[...game.tiles.values()].filter(o => o.part === k).map(o => [o.q, o.r])];
      if (!by.has(x.id)) by.set(x.id, { ...x, tier: ESPECIALES[state]?.pro.some(p => p.id === x.id) ? 'j' : 'r', at: [], i: 0 });
      by.get(x.id).at.push(cells);
    }
    return (pieces = [...by.values()].sort((a, b) => a.name.localeCompare(b.name, 'es')));
  }
  function drawLabels() {
    const want = new Map();
    if (looking || VIEW) for (const x of placedPieces()) x.at.forEach((cells, n) => { if (namesOn || (flashAt === x.id + n && performance.now() < flashT)) want.set(x.id + n, { x, cells }); });
    if (flashAt && performance.now() >= flashT) flashAt = null;
    for (const [k, l] of labels) if (!want.has(k)) { l.el.remove(); labels.delete(k); }
    for (const [k, w] of want) {
      let l = labels.get(k);
      if (!l) {
        const el = document.createElement('div'); el.className = 'isla-tip on il-tag';
        el.innerHTML = `<span class="tier t-${w.x.tier}">${w.x.tier === 'j' ? 'Joya' : 'Rincón'}</span>${w.x.name}`;
        container.querySelector('.hud').appendChild(el); l = { el, cells: w.cells }; labels.set(k, l);
      }
      let px = 0, py = 0, front = true;
      for (const [q, r] of w.cells) { const p = world.project(q, r, w.cells.length > 1 ? 1.6 : 1.1); px += p.x; py += p.y; front &&= p.front; }
      l.el.style.left = px / w.cells.length + 'px'; l.el.style.top = py / w.cells.length + 'px'; l.el.style.display = front ? '' : 'none';
      l.el.classList.toggle('hl', flashAt === k);
    }
  }
  // ¿esa casilla ya tiene su etiqueta encima? (entonces al pasar el ratón no sale otra)
  const labeled = cell => cell && [...labels.values()].some(l => l.cells.some(([q, r]) => q === cell[0] && r === cell[1]) || l.cells.some(([q, r]) => game.tiles.get(key(cell[0], cell[1]))?.part === key(q, r)));
  world.onFrame.push(() => { if (labels.size || namesOn || flashAt) drawLabels(); });
  const names = { get: () => namesOn, set: v => { namesOn = !!v; drawLabels(); } };
  function closeList() { listSheet?.close(); listSheet = null; }
  function endLook() { closeList(); namesOn = false; flashAt = null; drawLabels(); }
  function toggleList() {
    if (listSheet?.el.isConnected) return closeList();
    const items = placedPieces(), J = items.filter(x => x.tier === 'j'), R = items.filter(x => x.tier === 'r');
    const pic = x => { try { return world.thumbModel(photoKey(x.id), photoMake(x.id), 160); } catch { return ''; } };
    const row = x => `<div class="il-row" data-id="${x.id}"><button class="il-go"><img src="${pic(x)}" alt=""><span><b>${x.name}</b><em>${x.at.length > 1 ? `×${x.at.length}` : ''}</em></span></button><button class="go-link il-f">Ficha</button></div>`;
    const sec = (t, L) => L.length ? `<h5>${t} · ${L.length}</h5>${L.map(row).join('')}` : '';
    listSheet = openSheet(container.querySelector('.hud'), { title: 'En tu isla', size: 'mid il-sheet', modeless: true, onClose: () => { listSheet = null; },
      body: items.length ? sec('Joyas', J) + sec('Rincones', R) : '<p class="il-none">Esta isla no tiene joyas ni rincones.</p>' });
    for (const r of listSheet.body.querySelectorAll('.il-row')) {
      const x = items.find(i => i.id === r.dataset.id);
      r.querySelector('.il-go').onclick = () => {
        const n = x.i % x.at.length; x.i++;
        sfx.select(); world.focus(x.at[n], x.at[n].length > 1 ? 11 : 7);
        flashAt = x.id + n; flashT = performance.now() + 3500; viewHover(null); drawLabels();
        if (x.at.length > 1) r.querySelector('em').textContent = `${n + 1} de ${x.at.length}`;
        listSheet.body.querySelectorAll('.il-row').forEach(o => o.classList.toggle('on', o === r));
      };
      r.querySelector('.il-f').onclick = () => { sfx.select(); const img = world.thumbModel(photoKey(x.id), photoMake(x.id), 384); import('./especiales-panel.js').then(P => P.showFicha(container.querySelector('.hud'), state, x, img)); };
    }
  }

  world.on('hover', cell => {
    if (VIEW || looking) return viewHover(cell);
    activeIsland = api;
    const v = validCell(cell) ? cell : null;
    if ((v && ghostCell && v[0] === ghostCell[0] && v[1] === ghostCell[1]) || (!v && !ghostCell)) return;
    ghostCell = v;
    if (v) sfx.hover();
    updateGhost();
  });
  world.on('tap', (cell, e) => {
    // al ver la isla, un clic en ella (sin arrastrar) cierra las hojas de lado (En tu isla, Vista)
    if (VIEW || looking) { const open = container.querySelectorAll('.sheet-wrap.modeless'); if (open.length) { open.forEach(w => w._close?.()); return; } return viewTap(cell); }
    sfx.unlock();
    activeIsland = api;
    if (e?.button === 2) { if (!tut || tut.allows('rotate')) rotate(1); return; }
    if (!validCell(cell)) return;
    if (ghostCell && cell[0] === ghostCell[0] && cell[1] === ghostCell[1]) { if (!tut || tut.allows('place')) place(); else tut.nope(); }
    else { ghostCell = cell; sfx.hover(); updateGhost(); }
  });
  container.addEventListener('pointerenter', () => { activeIsland = api; });

  // ---------- teclado ----------
  // Q/E (o R) giran la loseta · flechas mueven el lugar · Enter o espacio ponen · Esc cancela
  // Z, Retroceso o Ctrl/Cmd+Z deshacen · 1-9 escogen de la mano y Tab pasa a la siguiente
  // A/D giran la vista · W/S o +/- acercan · C la centra · ? ayuda
  function moveCursor(dx, dy) {
    const cells = bigRincon() ? bigAnchors(bigRincon()) : tileLike() ? [...game.candidates()].map(unkey) : curBuilding() ? [...game.tiles.values()].filter(t => validCell([t.q, t.r])).map(t => [t.q, t.r]) : quitar() ? [...game.tiles.values()].filter(t => !t.part && quitable([t.q, t.r])).map(t => [t.q, t.r]) : [];
    if (!cells.length) return;
    const rect = container.getBoundingClientRect();
    const from = ghostCell ? world.project(ghostCell[0], ghostCell[1]) : { x: rect.width / 2, y: rect.height / 2 };
    let best = null;
    for (const c of cells) {
      if (ghostCell && c[0] === ghostCell[0] && c[1] === ghostCell[1]) continue;
      const p = world.project(c[0], c[1]), vx = p.x - from.x, vy = p.y - from.y, d = Math.hypot(vx, vy) || 1;
      // sin lugar puesto, el más cercano al centro; con lugar, el más cercano hacia la flecha
      const along = (vx * dx + vy * dy) / d;
      const sc = ghostCell ? (along < .35 ? Infinity : d * (2 - along)) : d;
      if (!best || sc < best.sc) best = { sc, c };
    }
    if (!best || best.sc === Infinity) return;
    ghostCell = best.c; sfx.hover(); updateGhost();
  }
  function cycleHand() {
    const all = [...game.hand.map((t, i) => t && { kind: 'tile', index: i }), ...game.rinconHand.map((_, i) => ({ kind: 'rincon', index: i })), ...game.buildingHand.map((b, i) => game.buildingHand.indexOf(b) === i && { kind: 'building', index: i })].filter(Boolean);
    if (!all.length) return;
    const at = all.findIndex(o => o.kind === sel?.kind && o.index === sel?.index);
    sfx.select(); setSel(all[(at + 1) % all.length]);
  }
  // Configuración → Estaciones: la isla abierta se vuelve a dibujar con la nueva opción (todas las losetas valen igual)
  const onEstacion = e => { if (!game?.seasonOn) return; game.setSeasonMode(e.detail); world.setSeason(game.seasonAt, { snow: game.seasonSnow }); };
  addEventListener('islas-estacion', onEstacion);
  const api = {
    key(e) {
      if (container.closest('[hidden]') || !container.getClientRects().length || container.querySelector('.modal-bg')) return;
      if (e.target.closest?.('input,textarea,select')) return;
      const k = e.key, mod = e.metaKey || e.ctrlKey;
      // isla guardada: solo la cámara (y Esc regresa)
      if (VIEW) { const kl = k.toLowerCase(); if (kl === 'a') world.orbit(.25); else if (kl === 'd') world.orbit(-.25); else if (kl === 'w' || k === '+') world.zoomBy(.88); else if (kl === 's' || k === '-') world.zoomBy(1.14); else if (kl === 'c') world.recenter(); else if (k === 'Escape') opts.onExit?.(); return; }
      sfx.unlock();
      if (tut && mod && 'zZyY'.includes(k) && !tut.allows('undo')) { e.preventDefault(); tut.nope(); return; }
      if (mod && (k === 'z' || k === 'Z')) { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
      if (mod && (k === 'y' || k === 'Y')) { e.preventDefault(); redo(); return; }
      if (mod || e.altKey) return;
      const kl = k.length === 1 ? k.toLowerCase() : k;
      const done = () => e.preventDefault();
      // isla libre en modo foto: solo la cámara (que una tecla no deshaga ni ponga nada sin que se vea)
      if (LIBRE && hud.photo && !(kl.length === 1 && 'adwsc+=-'.includes(kl))) return;
      // tutorial: solo lo que pide el paso (la cámara siempre)
      if (tut) {
        const act = 'eqr'.includes(kl) && kl.length === 1 ? 'rotate' : k.startsWith('Arrow') || k === 'Enter' || k === ' ' ? 'place' : kl === 'z' || k === 'Backspace' ? (k === 'Z' ? 'redo' : 'undo') : kl === 'x' ? 'redo' : k === 'Tab' || /^[1-9]$/.test(k) ? 'select' : k === '?' ? 'help' : 'adwsc+=-'.includes(kl) && kl.length === 1 ? 'camera' : k === 'Escape' ? 'camera' : 'other';
        if (!tut.allows(act)) { done(); tut.nope(); return; }
      }
      if (kl === 'e' || kl === 'r') { rotate(1); done(); }
      else if (kl === 'q') { rotate(-1); done(); }
      else if (k === 'ArrowLeft') { moveCursor(-1, 0); done(); }
      else if (k === 'ArrowRight') { moveCursor(1, 0); done(); }
      else if (k === 'ArrowUp') { moveCursor(0, -1); done(); }
      else if (k === 'ArrowDown') { moveCursor(0, 1); done(); }
      else if (k === 'Enter' || k === ' ') { if (ghostCell) place(); else moveCursor(0, 0); done(); }
      else if (k === 'Escape') { ghostCell = null; updateGhost(); }
      else if (k === 'Z') { redo(); done(); }
      else if (kl === 'z' || k === 'Backspace') { undo(); done(); }
      else if (kl === 'x') { redo(); done(); }
      else if (k === 'Tab') { cycleHand(); done(); }
      else if (kl === 'a') world.orbit(.25);
      else if (kl === 'd') world.orbit(-.25);
      else if (kl === 'w' || k === '+' || k === '=') world.zoomBy(.88);
      else if (kl === 's' || k === '-') world.zoomBy(1.14);
      else if (kl === 'c') { world.recenter(); tut?.centered(); }
      else if (k === '?') hud.showHelp();
      else if (kl === 'b') { hud.toggleMsgs(); done(); }
      else if (/^[1-9]$/.test(k)) {
        const i = +k - 1;
        if (i < game.hand.length) { if (game.hand[i]) setSel({ kind: 'tile', index: i }); }
        else {
          // los edificios iguales van en una sola carta: el número cuenta cartas, no edificios
          const kinds = [...new Set(game.buildingHand)], b = kinds[i - game.hand.length];
          if (b) setSel({ kind: 'building', index: game.buildingHand.indexOf(b) });
        }
      }
    },
    newGame,
    another: () => newGame(nextSeed()),
    // isla libre: la biblioteca escoge qué se pone; fotos para su lista y su ficha
    libre: LIBRE && {
      select(spec) { const was = libSel; libSel = spec ? { ...spec } : null; if (was?.kind !== libSel?.kind || (libSel?.kind === 'pieza' && was.id !== libSel.id)) rot = 0; if (ghostCell && !validCell(ghostCell)) ghostCell = null; activeIsland = api; refresh(); },
      get selected() { return libSel; },
      piecePhoto: (id, size = 384) => world.thumbModel(photoKey(id), photoMake(id), size),
      oficioPhoto: (type, size = 384) => world.viewBuilding(type, Array(6).fill(BUILDINGS[type]?.rules.find(u => u.t)?.t || 'grass'), size),
      tilePhoto: (edges, seed) => world.thumbTile({ id: 'mix', seed, edges }, 0),
      count: () => [...game.tiles.values()].filter(t => !t.part).length,
      // modo foto: sin interfaz, cámara libre, «Tomar foto» o espacio; Esc sale
      photo: () => hud.photoMode('libre'),
      get photoOn() { return hud.photo; },
    },
    // cerrar del todo (isla del tutorial)
    destroy() { removeEventListener('islas-estacion', onEstacion); removeEventListener('islas-hora', onHora); tut?.finish(false); if (activeIsland === api) activeIsland = null; world.destroy(); container.innerHTML = ''; },
    get game() { return game; },
    stats: () => world.stats(),
    _world: world,
    _hud: hud, // para pruebas
    _evoShow(kind, cells) { presentEvo({ kind, tiles: cells.map(([q, r], i) => ({ q, r, center: i === 0 })) }); }, // para pruebas
    worldState: () => world.tileState(), // para pruebas: lo que hay dibujado
    // para pruebas: muestra la vista previa de la loseta escogida en (q, r) con cierto giro
    peek(q, r, ro = 0, i = 0, kind = 'tile') { sel = { kind, index: i }; rot = ro; ghostCell = [q, r]; refresh(); },
    // Para pruebas: juega n turnos escogiendo la mejor jugada (losetas y edificios), por el camino normal.
    autoplay(n = 1, animate = true, evolveToo = true) {
      for (let s = 0; s < n && !game.over; s++) {
        const ev = game.ready();
        if (ev.length && evolveToo) { evolve(ev.sort((a, b) => b.points - a.points)[0].id); continue; }
        let best = null;
        game.hand.forEach((t, i) => {
          if (!t) return;
          for (const k of game.candidates()) {
            const [q, r] = unkey(k);
            // pruebas: con api.towardJoya va directo hacia las joyas escondidas
            const jd = api.towardJoya && game.joyaSpots.length ? Math.min(...game.joyaInfo().flatMap(j => j.cells).map(c => (Math.abs(c.q - q) + Math.abs(c.r - r) + Math.abs(c.q + c.r - q - r)) / 2)) * 40 : 0;
            for (let ro = 0; ro < 6; ro++) { const p = game.preview(q, r, rotateEdges(t.edges, ro)), v = p.total - jd; if (!best || v > best.v) best = { v, sel: { kind: 'tile', index: i }, q, r, ro }; }
          }
        });
        if (game.buildingHand.length && (!best || s % 4 === 3)) {
          for (const t of game.tiles.values()) if (!t.building) { const v = game.previewBuilding(game.buildingHand[0], t.q, t.r); if (!best || best.sel.kind === 'tile' || v > best.v) best = { v, sel: { kind: 'building', index: 0 }, q: t.q, r: t.r }; }
        }
        if (!best) break;
        sel = best.sel; rot = best.ro || 0; ghostCell = [best.q, best.r];
        place();
      }
      if (!animate) world.finish();
    },
  };
  newGame(seed, TUTO ? null : VIEW || readSave());
  if (VIEW) {
    world.finish?.();
    sel = null; ghostCell = null; world.setMarkers([]); world.setGhostTile(null);
    world.setCloseUp(true);
    hud.viewBar?.({ score: game.score(), stars: game.stars(), placed: game.placed, state, onList: () => toggleList(), names }, () => opts.onExit?.());
  }
  activeIsland = api; // el teclado sirve desde el principio, sin tener que pasar el mouse
  return api;
}
