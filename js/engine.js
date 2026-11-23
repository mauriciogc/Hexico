// Reglas de la isla. Única fuente: el dibujo (world.js) y la interfaz (hud.js) solo leen de aquí.
//
// Cada loseta es un hexágono con 6 orillas; cada orilla es un terreno. La orilla k mira al vecino DIRS[k]
// (k=0 a 30°, y de ahí cada 60°). Al poner una loseta, cada orilla que coincide con la del vecino suma;
// si toca 3 o más vecinas y coinciden todas, es «perfecta» (bono y losetas extra).
// Los edificios se ganan por puntos y suman según el terreno a su alrededor; su puntaje se recalcula
// siempre, así que siguen creciendo cuando pones losetas cerca. Las evoluciones las decide el jugador.
// La partida es de un estado (STATE_RULES): sus edificios, sus evoluciones y sus estrellas.

export const TERRAINS = ['grass', 'forest', 'field', 'water', 'town'];
export const DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
export const key = (q, r) => q + ',' + r;
export const unkey = k => k.split(',').map(Number);

export const MATCH_POINTS = 10;
export const PERFECT_BONUS = 40;
export const PERFECT_MIN = 3; // vecinas mínimas para que cuente como perfecta
export const PERFECT_TILES = 2;
export const START_DECK = 34;
export const HAND_SIZE = 3;

// Evoluciones: cuando una loseta (o un grupo) cumple su forma, brilla y el jugador decide si la evoluciona.
// «De» = terreno que manda en la loseta (3 o más de sus 6 orillas). Los grupos se miden en LOSETAS: las que quedan
// unidas por orillas de ese terreno (dos losetas se unen si sus orillas de ese terreno se tocan); evolucionan las losetas del grupo
// donde manda ese terreno. Si el grupo ya tiene una evolucionada de la misma clase (ciudad, nopalera, rancho),
// lo nuevo crece solo con ella. La villa es forma final: su grupo ya no llega a ciudad.
export const EVOLUTIONS = {
  villa: { name: 'Villa', from: 'town', points: 15, size: [5, 9], near: ['forest', 'water', 'hill'], text: 'Un pueblo de 5 a 9 losetas, junto a bosque o agua. Forma final: ya no crece a ciudad.' },
  city: { name: 'Ciudad', from: 'town', points: 25, size: [10, 999], grows: true, text: 'Un pueblo de 10 losetas o más.' },
  milpa: { name: 'Milpa', from: 'field', points: 15, touch: 'town', text: 'Un campo que toca un pueblo.' },
  hortaliza: { name: 'Hortalizas', from: 'field', points: 15, touch: 'water', text: 'Un campo que toca un canal.' },
  nopal: { name: 'Nopalera', from: 'field', points: 10, size: [6, 999], grows: true, text: 'Un campo de 6 losetas o más.' },
  rancho: { name: 'Rancho', from: 'grass', points: 10, size: [7, 999], grows: true, text: 'Una pradera de 7 losetas o más.' },
  chinampa: { name: 'Chinampa', from: 'water', points: 30, around: ['field', 2], text: 'Un canal junto a 2 losetas de campo o más.' },
};

// Encargos: algunas losetas de la mano traen uno («Pueblo 14+»). Al ponerla, el grupo de ese terreno donde
// quedó tiene que juntar ese número de ORILLAS de su terreno (cada loseta que se suma al grupo resta las orillas
// de ese terreno que trae: si traes 3 de pueblo, baja 3); al lograrlo da losetas y puntos.
export const QUEST_TERRAINS = { grass: 'Pradera', forest: 'Bosque', field: 'Campo', water: 'Canal', town: 'Pueblo' };
export const QUEST_EVERY = 6, QUEST_TILES = 2, QUEST_POINTS = 20;

// Edificios sencillos: suman por las orillas de terreno a su alrededor (r = distancia en losetas, 1 por omisión),
// fijo si toca cierto terreno, o por edificios vecinos. Su puntaje se recalcula siempre.
export const BUILDINGS = {
  tortilleria: { name: 'Tortillería', rules: [{ t: 'field', per: 3 }, { t: 'town', per: 3 }], text: '+3 por cada orilla de cultivo y de pueblo alrededor' },
  invernadero: { name: 'Invernadero', rules: [{ t: 'field', per: 3 }, { touch: 'water', flat: 12 }], text: '+3 por cada orilla de cultivo alrededor, +12 si toca agua' },
  lanchas: { name: 'Renta de lanchas', rules: [{ t: 'water', per: 3, r: 2 }], text: '+3 por cada orilla de agua a dos losetas' },
  lavaderos: { name: 'Lavaderos', rules: [{ t: 'water', per: 3 }, { t: 'town', per: 3 }], text: '+3 por cada orilla de agua y de pueblo alrededor' },
  cabana: { name: 'Cabaña del leñador', rules: [{ t: 'forest', per: 4 }], text: '+4 por cada orilla de bosque alrededor' },
  truchas: { name: 'Criadero de truchas', rules: [{ t: 'forest', per: 3 }, { t: 'water', per: 4 }], text: '+3 por bosque y +4 por agua alrededor' },
  tiendita: { name: 'Tiendita', rules: [{ t: 'town', per: 4 }], text: '+4 por cada orilla de pueblo alrededor' },
  taqueria: { name: 'Taquería', rules: [{ flat: 5 }, { bld: 15 }], text: '+5, y +15 por cada pieza de la colección vecina' },
  apiario: { name: 'Apiario', rules: [{ t: 'grass', per: 3 }, { t: 'forest', per: 3 }], text: '+3 por cada orilla de pradera y de bosque alrededor' },
};
export const BUILDING_TYPES = Object.keys(BUILDINGS);

// Rincones (nivel medio de la colección): losetas propias del estado que se ganan al cumplir encargos y se
// ponen en un hueco, como una loseta (con giro). Sus orillas son de su terreno y suman por su regla.
// Reglas extra: link (+per por cada vecina que sea uno de esos rincones), island (+per por cada uno de esos
// rincones en la isla), up (+per por cada vecina con esa evolución).
const A6 = t => Array(6).fill(t);
const STREET = ['calle', 'avenida', 'tianguis', 'vecindad', 'pulqueria', 'jardin', 'metro', 'glorieta'];
export const RINCONES = {
  calle: { edges: A6('town'), rules: [{ link: STREET, per: 6 }, { t: 'town', per: 1 }], text: '+6 por cada rincón de calle vecino, +1 por pueblo alrededor' },
  avenida: { edges: A6('town'), rules: [{ link: ['avenida', 'glorieta'], per: 8 }, { t: 'town', per: 2 }], text: '+8 por cada avenida o glorieta vecina, +2 por pueblo alrededor' },
  glorieta: { edges: A6('town'), rules: [{ flat: 10 }, { link: ['avenida'], per: 12 }], text: '+10, y +12 por cada avenida vecina' },
  tianguis: { edges: A6('town'), rules: [{ link: ['tianguis', 'calle'], per: 8 }, { t: 'field', per: 2 }], text: '+8 por cada tianguis o calle vecina, +2 por campo alrededor' },
  vecindad: { edges: A6('town'), rules: [{ link: ['calle'], per: 10 }, { t: 'town', per: 2 }], text: '+10 por cada calle vecina, +2 por pueblo alrededor' },
  pulqueria: { edges: A6('town'), rules: [{ flat: 8 }, { link: ['calle', 'vecindad'], per: 8 }], text: '+8, y +8 por cada calle o vecindad vecina' },
  jardin: { edges: A6('town'), rules: [{ bld: 8 }, { link: STREET, per: 4 }], text: '+8 por cada pieza de la colección vecina, +4 por cada calle vecina' },
  metro: { edges: A6('town'), rules: [{ island: STREET, per: 5 }, { t: 'town', per: 1 }], text: '+5 por cada rincón de calle en la isla, +1 por pueblo alrededor' },
  mercado: { edges: A6('town'), rules: [{ t: 'town', per: 2 }, { t: 'field', per: 3 }], text: '+2 por pueblo y +3 por campo alrededor' },
  kiosko: { edges: A6('town'), rules: [{ flat: 10 }, { bld: 10 }], text: '+10, y +10 por cada pieza de la colección vecina' },
  mercadoFlores: { edges: ['water', 'water', 'water', 'town', 'town', 'water'], rules: [{ t: 'water', per: 3 }], text: '+3 por cada orilla de agua alrededor' },
  trajinera: { edges: A6('water'), rules: [{ t: 'water', per: 2, r: 2 }, { up: 'chinampa', per: 12 }], text: '+2 por agua a dos losetas, +12 por cada chinampa vecina' },
};
// Joyas (nivel alto): emblemáticas. No llegan a la mano: aparecen escondidas alrededor de la isla, cada joya
// abierta una sola vez por isla y en orden. La primera cuando la isla lleva JOYA_AT losetas, y cada JOYA_EVERY
// más sale la siguiente, del lado opuesto (luego a los lados, y así, rodeando la isla), a JOYA_DIST losetas de
// la orilla. De lejos se ve solo el contorno de su lugar; de cerca (a JOYA_NEAR o menos), la pieza en blanco.
// Al poner una loseta junto a ella, se conecta y es tuya: queda en la isla y suma sus reglas. Reglas tentativas.
const W6 = A6('water');
export const JOYAS = {
  angel: { edges: A6('town'), rules: [{ flat: 40 }, { link: ['avenida', 'glorieta'], per: 20 }], text: '+40, y +20 por cada avenida o glorieta vecina' },
  bellas: { edges: A6('town'), rules: [{ flat: 50 }, { bld: 12 }], text: '+50, y +12 por cada pieza de la colección vecina' },
  zocalo: { edges: A6('town'), rules: [{ flat: 40 }, { t: 'town', per: 3, r: 2 }], text: '+40, y +3 por cada orilla de pueblo a dos losetas' },
  torre: { edges: A6('town'), rules: [{ flat: 40 }, { island: STREET, per: 6 }], text: '+40, y +6 por cada rincón de calle en la isla' },
  templo: { edges: A6('town'), rules: [{ flat: 50 }, { t: 'town', per: 2 }, { t: 'water', per: 2 }], text: '+50, y +2 por pueblo y por agua alrededor' },
  castillo: { edges: A6('forest'), rules: [{ flat: 40 }, { t: 'forest', per: 3, r: 2 }], text: '+40, y +3 por cada orilla de bosque a dos losetas' },
  antropologia: { edges: A6('forest'), rules: [{ flat: 40 }, { bld: 10 }, { t: 'forest', per: 2 }], text: '+40, +10 por pieza de la colección vecina y +2 por bosque' },
  basilica: { edges: A6('town'), rules: [{ flat: 40 }, { t: 'town', per: 3 }], text: '+40, y +3 por cada orilla de pueblo alrededor' },
  xochimilco: { edges: W6, rules: [{ up: 'chinampa', per: 20 }, { t: 'water', per: 3 }], text: '+20 por cada chinampa vecina y +3 por agua alrededor' },
  hemiciclo: { edges: A6('town'), rules: [{ flat: 40 }, { link: ['jardin', 'calle'], per: 12 }], text: '+40, y +12 por cada jardín o calle vecina' },
  revolucion: { edges: A6('town'), rules: [{ flat: 40 }, { link: ['avenida'], per: 15 }], text: '+40, y +15 por cada avenida vecina' },
  lagoChapultepec: { edges: W6, rules: [{ t: 'water', per: 4 }, { t: 'forest', per: 2 }], text: '+4 por agua y +2 por bosque alrededor' },
  casaazul: { edges: A6('town'), rules: [{ flat: 40 }, { t: 'grass', per: 3 }], text: '+40, y +3 por cada orilla de pradera alrededor' },
  coyotes: { edges: A6('town'), rules: [{ flat: 40 }, { link: ['jardin'], per: 15 }, { t: 'town', per: 2 }], text: '+40, +15 por jardín vecino y +2 por pueblo' },
  garibaldi: { edges: A6('town'), rules: [{ flat: 40 }, { link: ['calle', 'pulqueria'], per: 15 }], text: '+40, y +15 por cada calle o pulquería vecina' },
  cu: { edges: A6('grass'), rules: [{ flat: 50 }, { t: 'grass', per: 2 }], text: '+50, y +2 por cada orilla de pradera alrededor' },
  estadio: { edges: A6('town'), rules: [{ flat: 60 }, { island: STREET, per: 4 }], text: '+60, y +4 por cada rincón de calle en la isla' },
  cuicuilco: { edges: A6('grass'), rules: [{ flat: 50 }, { t: 'field', per: 2 }], text: '+50, y +2 por cada orilla de campo alrededor' },
  insurgentes: { edges: A6('town'), rules: [{ link: ['glorieta'], per: 25 }, { island: ['metro'], per: 10 }, { flat: 30 }], text: '+30, +25 por glorieta vecina y +10 por cada metro en la isla' },
  arenaMexico: { edges: A6('town'), rules: [{ flat: 50 }, { link: ['calle', 'vecindad'], per: 10 }], text: '+50, y +10 por cada calle o vecindad vecina' },
  morisco: { edges: A6('town'), rules: [{ flat: 40 }, { t: 'town', per: 2 }, { bld: 6 }], text: '+40, +2 por pueblo y +6 por pieza de la colección vecina' },
  munecas: { edges: W6, rules: [{ t: 'water', per: 4 }, { up: 'chinampa', per: 10 }], text: '+4 por agua alrededor y +10 por chinampa vecina' },
};
// rincones y joyas: piezas que son la loseta
export const PIECES = { ...RINCONES, ...JOYAS };
export const JOYA_AT = 8, JOYA_EVERY = 12, JOYA_DIST = 4, JOYA_NEAR = 2;
// hacia dónde sale cada joya (grados, 0 = atrás de la isla): enfrente de la anterior, luego a los lados…
const JOYA_SIDES = [0, 180, 90, 270, 45, 225, 135, 315];
export const hexDist = (a, b) => (Math.abs(a.q - b.q) + Math.abs(a.r - b.r) + Math.abs(a.q + a.r - b.q - b.r)) / 2;

// Topes por isla: oficios que se ganan con puntos y rincones que se ganan con encargos.
export const MAX_OFICIOS = 10, MAX_RINCONES = 5;

// Cada estado: sus edificios sencillos, sus evoluciones y la meta de estrellas.
export const STATE_RULES = {
  CDMX: {
    buildings: ['tortilleria', 'invernadero', 'lanchas', 'lavaderos', 'cabana', 'truchas', 'tiendita', 'taqueria', 'apiario'],
    evolutions: ['villa', 'city', 'milpa', 'hortaliza', 'nopal', 'rancho', 'chinampa'],
    stars: [800, 1500, 2500],
  },
};
export const starsFor = (state, score) => (STATE_RULES[state]?.stars || []).filter(s => score >= s).length;

// Generador con semilla (mulberry32): la misma semilla da la misma isla.
export function rng(seed) {
  let a = seed >>> 0;
  const f = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.state = v => (v === undefined ? a : (a = v)); // para deshacer: guardar y regresar el punto del mazo
  return f;
}
const pick = (rand, weights) => {
  let total = 0;
  for (const k in weights) total += weights[k];
  let x = rand() * total;
  for (const k in weights) { x -= weights[k]; if (x <= 0) return k; }
  return Object.keys(weights)[0];
};

// Una loseta: terreno base y hasta dos tramos seguidos de otros terrenos (así los ríos y bosques continúan).
export function makeTile(rand, id) {
  const base = pick(rand, { grass: 27, forest: 24, field: 20, water: 14, town: 15 });
  const edges = Array(6).fill(base);
  const roll = rand();
  const runs = roll < .3 ? 0 : roll < .75 ? 1 : 2;
  let start = Math.floor(rand() * 6);
  for (let i = 0; i < runs; i++) {
    const t = pick(rand, { grass: 24, forest: 21, field: 19, water: 20, town: 16 });
    const len = 1 + Math.floor(rand() * 3);
    for (let j = 0; j < len; j++) edges[(start + j) % 6] = t;
    start = (start + len + 1 + Math.floor(rand() * 2)) % 6;
  }
  return { id, edges, seed: Math.floor(rand() * 1e9) };
}

export const rotateEdges = (edges, n) => edges.map((_, k) => edges[((k - n) % 6 + 6) % 6]);

export function createGame(seed = 2026, state = 'CDMX', opts = {}) {
  // rincones desbloqueados que pueden salir en esta isla
  const rinconPool = (opts.rincones || []).filter(id => RINCONES[id]);
  const joyaPool = (opts.rincones || []).filter(id => JOYAS[id]);
  const rand = rng(seed);
  const R = STATE_RULES[state] || STATE_RULES.CDMX;
  let nextId = 1;
  const g = {
    seed,
    state,
    tiles: new Map(),
    hand: [],
    deck: START_DECK,
    buildingHand: [],
    rinconHand: [],
    oficios: 0,
    rinconesGot: 0,
    joyaSpots: [], // [{ q, r, id }]: joyas escondidas en el mapa, mientras no se conectan
    joyaCount: 0,  // cuántas han salido en esta isla (marca la siguiente y su lado)
    tilePoints: 0,
    placed: 0,
    perfects: 0,
    evolved: 0,
    questCount: 0,
    sinceQuest: 0,
    ignored: [],
    nextBuildingAt: 100,
    lastBuildingAt: 0,
    over: false,
  };
  const start = { id: nextId++, edges: Array(6).fill('grass'), seed: 1 };
  g.tiles.set(key(0, 0), { q: 0, r: 0, ...start, building: null });

  function draw() {
    if (g.deck <= 0) return null;
    g.deck--;
    const t = makeTile(rand, nextId++);
    // cada tantas losetas, una trae encargo del terreno que más tiene; la meta crece con la isla
    if (g.placed >= 2 && ++g.sinceQuest >= QUEST_EVERY) {
      const terr = Object.keys(QUEST_TERRAINS).sort((a, b) => t.edges.filter(e => e === b).length - t.edges.filter(e => e === a).length)[0];
      if (t.edges.filter(e => e === terr).length >= 3) {
        g.sinceQuest = 0;
        const base = { grass: 14, forest: 12, field: 10, water: 8, town: 10 }[terr];
        // meta en orillas del grupo (el usuario prefirió que baje por orilla cubierta, 24 nov)
        t.quest = { t: terr, n: Math.round((base + g.placed + rand() * 12) / 2) * 2 };
      }
    }
    return t;
  }
  for (let i = 0; i < HAND_SIZE; i++) g.hand.push(draw());

  // ---------- deshacer: foto de la partida antes de cada jugada (loseta, edificio o evolución) ----------
  const history = [];
  const SCALARS = ['rinconHand', 'oficios', 'rinconesGot', 'joyaSpots', 'joyaCount', 'deck', 'tilePoints', 'placed', 'perfects', 'evolved', 'questCount', 'sinceQuest', 'ignored', 'nextBuildingAt', 'lastBuildingAt', 'over'];
  // rehacer: lo deshecho se guarda aparte; cualquier jugada nueva lo borra
  const future = [];
  const capture = () => ({ tiles: [...g.tiles.values()].map(t => ({ ...t })), hand: g.hand.slice(), buildingHand: g.buildingHand.slice(), nextId, rand: rand.state(), ...Object.fromEntries(SCALARS.map(k => [k, g[k]])) });
  function restore(h) {
    g.tiles.clear();
    for (const t of h.tiles) g.tiles.set(key(t.q, t.r), t);
    g.hand = h.hand; g.buildingHand = h.buildingHand; nextId = h.nextId; rand.state(h.rand);
    for (const k of SCALARS) if (h[k] !== undefined) g[k] = h[k];
  }
  function snapshot() {
    history.push(capture());
    if (history.length > 30) history.shift();
    future.length = 0;
  }
  function undo() {
    const h = history.pop();
    if (!h) return false;
    future.push(capture());
    restore(h);
    return true;
  }
  function redo() {
    const f = future.pop();
    if (!f) return false;
    history.push(capture());
    restore(f);
    return true;
  }

  // ---------- guardar y seguir: la partida entera en datos simples (para localStorage) ----------
  function save() {
    return { v: 1, qv: 3, seed, state, tiles: [...g.tiles.values()], hand: g.hand, buildingHand: g.buildingHand, nextId, rand: rand.state(), history: history.slice(-15), ...Object.fromEntries(SCALARS.map(k => [k, g[k]])) };
  }
  function load(d) {
    if (!d || d.v !== 1 || d.seed !== seed || d.state !== state) return false;
    g.tiles.clear();
    for (const t of d.tiles) g.tiles.set(key(t.q, t.r), t);
    g.hand = d.hand; g.buildingHand = d.buildingHand; nextId = d.nextId; rand.state(d.rand);
    // partidas guardadas con una versión anterior: lo que no traen toma su valor de inicio
    for (const k of SCALARS) if (d[k] !== undefined) g[k] = d[k];
    // guardados con una sola joya escondida
    if (d.joyaSpot && !d.joyaSpots) { g.joyaSpots = [d.joyaSpot]; g.joyaCount = 1; }
    if (d.joyaGot && !d.joyaSpots) g.joyaCount = 1;
    // encargos guardados cuando se medían en orillas: se pasan a losetas
    // (qv 2 los midió en losetas un rato: se regresan a orillas; sin qv ya venían en orillas)
    if (d.qv === 2) for (const t of [...g.tiles.values(), ...g.hand.filter(Boolean)]) if (t.quest) t.quest = { ...t.quest, n: (t.quest.n - 1) * 4 };
    history.length = 0; history.push(...(d.history || []));
    return true;
  }

  const tileAt = (q, r) => g.tiles.get(key(q, r));
  const neighbors = (q, r) => DIRS.map(([dq, dr]) => tileAt(q + dq, r + dr));

  function candidates() {
    const out = new Set();
    for (const t of g.tiles.values()) for (const [dq, dr] of DIRS) {
      const k = key(t.q + dq, t.r + dr);
      if (!g.tiles.has(k)) out.add(k);
    }
    // el lugar de la joya no se tapa: se conecta poniendo algo junto
    for (const j of g.joyaSpots) out.delete(key(j.q, j.r));
    return out;
  }

  // Cuenta orillas (triángulos) de un terreno alrededor de (q,r), a cierta distancia.
  function countAround(q, r, terrain, radius) {
    let n = 0;
    for (let dq = -radius; dq <= radius; dq++) for (let dr = Math.max(-radius, -dq - radius); dr <= Math.min(radius, -dq + radius); dr++) {
      const t = tileAt(q + dq, r + dr);
      if (t) for (const e of t.edges) if (e === terrain) n++;
    }
    return n;
  }
  // Puntos de una pieza de la colección (oficio encima de la loseta o rincón que es la loseta); se recalcula siempre.
  function buildingScore(t) {
    const b = t.rincon ? PIECES[t.rincon] : BUILDINGS[t.building];
    if (!b) return 0;
    let s = 0;
    const nb = () => neighbors(t.q, t.r).filter(n => n && !n.ghost);
    for (const rule of b.rules) {
      if (rule.t) s += rule.per * countAround(t.q, t.r, rule.t, rule.r || 1);
      else if (rule.touch) { if (nb().some(n => n.edges.includes(rule.touch))) s += rule.flat; }
      else if (rule.bld) s += rule.bld * nb().filter(n => n.building || n.rincon).length;
      else if (rule.link) s += rule.per * nb().filter(n => rule.link.includes(n.rincon)).length;
      else if (rule.island) s += rule.per * [...g.tiles.values()].filter(n => n !== t && !n.ghost && rule.island.includes(n.rincon)).length;
      else if (rule.up) s += rule.per * nb().filter(n => n.upgrade === rule.up).length;
      else if (rule.flat) s += rule.flat;
    }
    return s;
  }
  function buildingPoints() {
    let s = 0;
    for (const t of g.tiles.values()) if (t.building || t.rincon) s += buildingScore(t);
    return s;
  }
  const score = () => g.tilePoints + buildingPoints();

  // ---------- grupos de terreno ----------
  // Grupo de un terreno a partir de una loseta: losetas unidas por orillas de ese terreno que se tocan.
  // Devuelve las losetas, el tamaño en losetas (size) y en orillas (pieces).
  // También cuenta sus salidas: orillas de ese terreno que dan a un lugar vacío (0 = grupo cerrado, ya no crece).
  function area(t0, terr) {
    const seen = new Set([key(t0.q, t0.r)]), tiles = [], stack = [t0];
    let pieces = 0, open = 0;
    while (stack.length) {
      const c = stack.pop(); tiles.push(c);
      pieces += c.edges.filter(e => e === terr).length;
      DIRS.forEach(([dq, dr], k) => {
        if (c.edges[k] !== terr) return;
        const n = tileAt(c.q + dq, c.r + dr);
        if (!n) { open++; return; }
        if (n.ghost || n.edges[(k + 3) % 6] !== terr) return;
        const nk = key(n.q, n.r);
        if (!seen.has(nk)) { seen.add(nk); stack.push(n); }
      });
    }
    return { tiles, size: tiles.length, pieces, open };
  }

  // ---------- evoluciones ----------
  const most = (t, terr) => t.edges.filter(e => e === terr).length >= 3;
  // Lo que está listo para evolucionar con la isla como está. Cada opción: { id, kind, tiles, center, points }.
  // Una loseta puede tener varias opciones (campo junto a pueblo y canal: milpa u hortalizas).
  function ready() {
    const out = [];
    for (const kind of R.evolutions) {
      const E = EVOLUTIONS[kind];
      const free = t => !t.upgrade && !t.ghost && !t.rincon && most(t, E.from);
      const seen = new Set();
      for (const t of g.tiles.values()) {
        const k = key(t.q, t.r);
        if (seen.has(k) || !free(t)) continue;
        if (E.size) {
          const a = area(t, E.from);
          a.tiles.forEach(c => seen.add(key(c.q, c.r)));
          const group = a.tiles.filter(free);
          const same = a.tiles.some(c => c.upgrade === kind);
          // otra evolución del mismo terreno en el grupo (p. ej. villa): ya no cambia
          const other = a.tiles.some(c => c.upgrade && c.upgrade !== kind && EVOLUTIONS[c.upgrade]?.from === E.from && EVOLUTIONS[c.upgrade]?.size);
          const [min, max] = E.size;
          const ok = !other && ((E.grows && same) || (!same && a.size >= min && a.size <= max));
          if (!ok || !group.length) continue;
          if (E.near && !same) {
            const nearT = new Set();
            for (const c of group) for (const n of neighbors(c.q, c.r)) if (n) for (const e of n.edges) nearT.add(e);
            if (!E.near.some(x => nearT.has(x))) continue;
          }
          // centro: la que más vecinas del grupo tiene (ahí van la plaza, el casco o la capilla)
          const inG = new Set(group.map(c => key(c.q, c.r)));
          let center = group[0], bestN = -1;
          for (const c of group) { const n = neighbors(c.q, c.r).filter(n => n && inG.has(key(n.q, n.r))).length; if (n > bestN) { bestN = n; center = c; } }
          out.push({ id: kind + '@' + key(center.q, center.r), kind, grow: same, size: a.size, tiles: group.map(c => ({ q: c.q, r: c.r, center: same ? false : c === center })), center: { q: center.q, r: center.r }, points: E.points * group.length });
        } else {
          const nb = neighbors(t.q, t.r);
          if (E.touch && !nb.some(n => n && !n.ghost && most(n, E.touch))) continue;
          if (E.around && nb.filter(x => x && !x.ghost && most(x, E.around[0])).length < E.around[1]) continue;
          out.push({ id: kind + '@' + k, kind, tiles: [{ q: t.q, r: t.r, center: true }], center: { q: t.q, r: t.r }, points: E.points });
        }
      }
    }
    return out;
  }
  // ---------- encargos ----------
  // Los que siguen abiertos, con cuánto lleva su grupo.
  function quests() {
    const out = [];
    for (const t of g.tiles.values()) if (t.quest && !t.quest.done && !t.quest.failed) { const a = area(t, t.quest.t); out.push({ q: t.q, r: t.r, t: t.quest.t, n: t.quest.n, have: a.pieces, open: a.open }); }
    return out;
  }
  // Revisa los encargos: paga los cumplidos y quita los que quedaron cerrados sin llegar (el objeto se cambia
  // por uno nuevo: así deshacer no se entera).
  function payQuests() {
    const done = [], failed = [];
    for (const q of quests()) {
      const t = tileAt(q.q, q.r);
      if (q.have >= q.n) {
        t.quest = { ...t.quest, done: true };
        g.deck += QUEST_TILES; g.tilePoints += QUEST_POINTS; g.questCount++;
        // y un rincón desbloqueado (hasta el tope por isla)
        let rincon = null;
        if (rinconPool.length && g.rinconesGot < MAX_RINCONES) { rincon = rinconPool[Math.floor(rand() * rinconPool.length)]; g.rinconHand = [...g.rinconHand, rincon]; g.rinconesGot++; }
        done.push({ ...q, tiles: QUEST_TILES, points: QUEST_POINTS, rincon });
      } else if (q.open === 0) { t.quest = { ...t.quest, failed: true }; failed.push(q); }
    }
    return { done, failed };
  }
  // Qué le pasaría a cada encargo si se pone esta loseta (ya simulada en el mapa): avanza, se cumple,
  // se cierra sin llegar o le queda una sola salida.
  function questEffects(before) {
    const out = [];
    for (const q of quests()) {
      const b = before.get(q.q + ',' + q.r);
      const delta = q.have - (b ? b.have : 0);
      const state = q.have >= q.n ? 'done' : q.open === 0 ? 'fail' : q.open === 1 && (!b || b.open > 1) ? 'warn' : '';
      if (delta || state || !b) out.push({ ...q, delta, state, isNew: !b });
    }
    return out;
  }
  // las que decide el jugador (sin las que crecen solas)
  const choices = () => ready().filter(e => !e.grow && !(g.ignored || []).includes(e.id));
  // «ignorar» una evolución: deja de brillar (si el grupo cambia de centro, vuelve a salir)
  function ignore(id) { snapshot(); g.ignored = [...(g.ignored || []), id]; checkOver(); }
  function evolve(id, auto = false) {
    const ev = ready().find(e => e.id === id && !!e.grow === auto);
    if (!ev) return null;
    if (!auto) snapshot();
    const before = new Map([...g.tiles.values()].filter(t => t.building || t.rincon).map(t => [key(t.q, t.r), buildingScore(t)]));
    for (const c of ev.tiles) { const t = tileAt(c.q, c.r); t.upgrade = ev.kind; t.center = c.center; }
    g.tilePoints += ev.points;
    g.evolved++;
    const bumps = [];
    for (const [k, v] of before) { const t = g.tiles.get(k), now = buildingScore(t); if (now !== v) bumps.push({ q: t.q, r: t.r, delta: now - v }); }
    const earned = earnBuildings();
    checkOver();
    return { ...ev, bumps, earned, score: score() };
  }

  // Vista previa: qué orillas coinciden y cuánto daría (incluye lo que suben los edificios cercanos).
  function preview(q, r, edges, quest = null, rincon = null) {
    const nb = neighbors(q, r);
    const matches = [], mismatches = [];
    nb.forEach((n, k) => { if (!n) return; (n.edges[(k + 3) % 6] === edges[k] ? matches : mismatches).push(k); });
    const perfect = matches.length >= PERFECT_MIN && mismatches.length === 0;
    let points = matches.length * MATCH_POINTS + (perfect ? PERFECT_BONUS : 0);
    // cuánto suben los edificios: se simula poner la loseta
    const before = buildingPoints();
    const qBefore = new Map(quests().map(x => [x.q + ',' + x.r, x]));
    g.tiles.set(key(q, r), { q, r, edges, building: null, ghost: true });
    let bDelta = buildingPoints() - before;
    // un rincón suma también lo suyo
    if (rincon) { const sim = g.tiles.get(key(q, r)); sim.ghost = false; sim.rincon = rincon; bDelta = buildingPoints() - before; sim.ghost = true; delete sim.rincon; }
    // para los encargos la loseta cuenta como puesta (con el suyo, si trae)
    const sim = g.tiles.get(key(q, r)); sim.ghost = false; if (quest) sim.quest = quest;
    const quests_ = questEffects(qBefore);
    g.tiles.delete(key(q, r));
    // junto a la joya escondida: al ponerla, se conecta
    const joya = g.joyaSpots.find(j => hexDist({ q, r }, j) === 1)?.id || null;
    return { matches, mismatches, perfect, points, bDelta, quests: quests_, joya, total: points + bDelta };
  }

  // ---------- joya escondida ----------
  const nearest = c => Math.min(...[...g.tiles.values()].map(t => hexDist(t, c)));
  // Cada JOYA_EVERY losetas (desde JOYA_AT) esconde la siguiente joya abierta, a JOYA_DIST de la orilla y del
  // lado que le toca (JOYA_SIDES). Con su propio azar, para no mover el orden de las losetas que salen.
  const wpos = c => ({ x: 1.5 * c.q, z: Math.sqrt(3) * (c.r + c.q / 2) });
  function spawnJoya() {
    const out = [];
    while (g.joyaCount < joyaPool.length && g.placed >= JOYA_AT + g.joyaCount * JOYA_EVERY) {
      const all = [...g.tiles.values()], R0 = JOYA_DIST + 3, cells = [], seen = new Set();
      for (const t of all) for (let dq = -R0; dq <= R0; dq++) for (let dr = -R0; dr <= R0; dr++) {
        const c = { q: t.q + dq, r: t.r + dr }, k = key(c.q, c.r);
        if (seen.has(k)) continue; seen.add(k);
        if (!g.tiles.has(k) && !g.joyaSpots.some(j => hexDist(j, c) < 3) && nearest(c) === JOYA_DIST) cells.push(c);
      }
      const id = joyaPool[g.joyaCount], side = JOYA_SIDES[g.joyaCount % JOYA_SIDES.length] * Math.PI / 180;
      g.joyaCount++;
      if (!cells.length) continue;
      // centro de la isla; la dirección 0 es «atrás» (z negativa, arriba en la pantalla con la cámara normal)
      const cx = all.reduce((a, t) => a + wpos(t).x, 0) / all.length, cz = all.reduce((a, t) => a + wpos(t).z, 0) / all.length;
      const dx = Math.sin(side), dz = -Math.cos(side), rj = rng(seed * 7 + g.placed * 131 + g.joyaCount);
      // la celda que mejor apunta hacia ese lado (con un poquito de azar para que no sea siempre la misma)
      let best = null;
      for (const c of cells) { const p = wpos(c), vx = p.x - cx, vz = p.z - cz, d = Math.hypot(vx, vz) || 1; const sc = (vx * dx + vz * dz) / d + rj() * .15; if (!best || sc > best.sc) best = { sc, c }; }
      const spot = { q: best.c.q, r: best.c.r, id };
      g.joyaSpots = [...g.joyaSpots, spot];
      out.push(spot);
    }
    return out;
  }
  // ¿Ya hay una loseta junto a alguna joya? Entonces se conecta: queda en la isla como pieza suya.
  function connectJoya() {
    const got = [];
    for (const s of g.joyaSpots) {
      if (!neighbors(s.q, s.r).some(n => n && !n.ghost)) continue;
      const t = { q: s.q, r: s.r, id: nextId++, seed: 7, edges: PIECES[s.id].edges.slice(), rot: 0, building: null, rincon: s.id };
      g.tiles.set(key(s.q, s.r), t);
      got.push({ q: s.q, r: s.r, id: s.id, points: buildingScore(t) });
    }
    if (got.length) g.joyaSpots = g.joyaSpots.filter(s => !got.some(x => x.q === s.q && x.r === s.r));
    return got;
  }
  // Cómo se ve cada joya escondida desde la isla: lejos (solo el contorno) o cerca (la pieza en blanco).
  function joyaInfo() {
    return g.joyaSpots.map(s => ({ ...s, near: nearest(s) <= JOYA_NEAR }));
  }
  function earnBuildings() {
    const earned = [];
    while (score() >= g.nextBuildingAt) {
      if (g.oficios >= MAX_OFICIOS) { g.lastBuildingAt = g.nextBuildingAt; g.nextBuildingAt = Infinity; break; }
      g.oficios++;
      // al principio solo los que ya tienen con qué sumar en la isla; la taquería, cuando ya hay otro edificio
      const have = new Set([...g.tiles.values()].flatMap(t => t.edges));
      const hasOther = g.buildingHand.length > 0 || [...g.tiles.values()].some(t => t.building);
      let options = R.buildings.filter(b => b !== 'taqueria' || hasOther);
      if (g.placed < 8) options = options.filter(b => BUILDINGS[b].rules.every(x => !x.t || have.has(x.t)) && b !== 'taqueria');
      if (!options.length) options = R.buildings;
      const type = options[Math.floor(rand() * options.length)];
      g.buildingHand.push(type);
      earned.push(type);
      const gap = g.nextBuildingAt - g.lastBuildingAt;
      g.lastBuildingAt = g.nextBuildingAt;
      g.nextBuildingAt += Math.round((gap + 50) / 10) * 10;
    }
    return earned;
  }
  // se acaba cuando no quedan losetas, ni edificios, ni evoluciones por decidir
  function checkOver() { g.over = g.hand.every(t => !t) && g.buildingHand.length === 0 && g.rinconHand.length === 0 && choices().length === 0; }

  // Devuelve lo que pasó, para que el dibujo y la interfaz lo animen.
  function placeTile(handIndex, q, r, rot) {
    const tile = g.hand[handIndex];
    if (!tile || !candidates().has(key(q, r))) return null;
    snapshot();
    const edges = rotateEdges(tile.edges, rot);
    const before = new Map([...g.tiles.values()].filter(t => t.building || t.rincon).map(t => [key(t.q, t.r), buildingScore(t)]));
    const wasReady = new Set(choices().map(e => e.id));
    const p = preview(q, r, edges, tile.quest);
    const placed = { q, r, id: tile.id, seed: tile.seed, edges, rot, building: null, ...(tile.quest ? { quest: { ...tile.quest } } : {}) };
    g.tiles.set(key(q, r), placed);
    g.tilePoints += p.points;
    g.placed++;
    let bonusTiles = 0;
    if (p.perfect) { g.perfects++; g.deck += PERFECT_TILES; bonusTiles = PERFECT_TILES; }
    // edificios que subieron
    const bumps = [];
    for (const [k, v] of before) { const t = g.tiles.get(k), now = buildingScore(t); if (now !== v) bumps.push({ q: t.q, r: t.r, delta: now - v }); }
    const joyas = connectJoya();
    const { done: questsDone, failed: questsFailed } = payQuests();
    g.hand[handIndex] = draw();
    // lo que toca una ciudad, nopalera o rancho crece solo con ella (sin preguntar)
    const grown = [];
    for (let e; (e = ready().find(x => x.grow));) grown.push(evolve(e.id, true));
    const fresh = choices().filter(e => !wasReady.has(e.id));
    const earned = earnBuildings();
    spawnJoya();
    checkOver();
    return { tile: placed, ...p, bumps, bonusTiles, earned: [...grown.flatMap(x => x.earned), ...earned], grown, fresh, questsDone, questsFailed, joyas, score: score() };
  }

  // Poner un rincón en un hueco (como loseta, con giro).
  function placeRincon(index, q, r, rot) {
    const id = g.rinconHand[index], R0 = PIECES[id];
    if (!R0 || !candidates().has(key(q, r))) return null;
    snapshot();
    const edges = rotateEdges(R0.edges, rot);
    const before = new Map([...g.tiles.values()].filter(t => t.building || t.rincon).map(t => [key(t.q, t.r), buildingScore(t)]));
    const p = preview(q, r, edges, null, id);
    const placed = { q, r, id: nextId++, seed: Math.floor(rand() * 1e9), edges, rot, building: null, rincon: id };
    g.tiles.set(key(q, r), placed);
    g.tilePoints += p.points;
    if (p.perfect) { g.perfects++; g.deck += PERFECT_TILES; }
    g.rinconHand = g.rinconHand.filter((_, i) => i !== index);
    const own = buildingScore(placed), bumps = [];
    for (const [k, v] of before) { const t = g.tiles.get(k), now = buildingScore(t); if (now !== v) bumps.push({ q: t.q, r: t.r, delta: now - v }); }
    const joyas = connectJoya();
    const { done: questsDone, failed: questsFailed } = payQuests();
    const earned = earnBuildings();
    spawnJoya();
    checkOver();
    return { tile: placed, ...p, own, bumps, earned, questsDone, questsFailed, joyas, grown: [], fresh: [], bonusTiles: p.perfect ? PERFECT_TILES : 0, score: score() };
  }

  function previewBuilding(type, q, r) {
    const t = tileAt(q, r);
    if (!t || t.building || t.rincon) return null;
    const before = buildingPoints();
    t.building = type;
    const after = buildingPoints();
    t.building = null;
    return after - before;
  }
  function placeBuilding(index, q, r) {
    const type = g.buildingHand[index], t = tileAt(q, r);
    if (!type || !t || t.building || t.rincon) return null;
    snapshot();
    const before = new Map([...g.tiles.values()].filter(t => t.building || t.rincon).map(t => [key(t.q, t.r), buildingScore(t)]));
    t.building = type;
    g.buildingHand.splice(index, 1);
    const own = buildingScore(t);
    const bumps = [];
    for (const [k, v] of before) { const o = g.tiles.get(k), now = buildingScore(o); if (now !== v) bumps.push({ q: o.q, r: o.r, delta: now - v }); }
    const earned = earnBuildings();
    checkOver();
    return { tile: t, type, points: own, bumps, earned, score: score() };
  }

  const stars = () => starsFor(state, score());
  return Object.assign(g, { tileAt, neighbors, candidates, preview, placeTile, previewBuilding, placeBuilding, buildingScore, score, countAround, ready: choices, evolve: id => evolve(id), joyaInfo, addRincones: ids => { for (const id of ids) if (RINCONES[id] && !rinconPool.includes(id)) rinconPool.push(id); }, undo, redo, canUndo: () => history.length > 0, canRedo: () => future.length > 0, save, load, quests, area, ignore, placeRincon, stars, goals: R.stars, rules: R });
}
