// Reglas de la isla. Única fuente: el dibujo (world.js) y la interfaz (hud.js) solo leen de aquí.
//
// Cada loseta es un hexágono con 6 orillas; cada orilla es un terreno. La orilla k mira al vecino DIRS[k]
// (k=0 a 30°, y de ahí cada 60°). Al poner una loseta, cada orilla que coincide con la del vecino suma;
// si toca 3 o más vecinas y coinciden todas, es «perfecta» (bono y losetas extra).
// Los edificios (oficios) se ganan por puntos y suman según el terreno a su alrededor; su puntaje se recalcula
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
// lo nuevo crece solo con ella. Una villa que crece a 10 losetas puede volverse ciudad (la ciudad la reemplaza).
export const EVOLUTIONS = {
  villa: { name: 'Villa', from: 'town', points: 15, size: [5, 9], near: ['forest', 'water', 'hill'], text: 'Un pueblo de 5 a 9 losetas, junto a bosque o agua. Al llegar a 10 losetas puede volverse ciudad.' },
  // over: evoluciones que esta puede reemplazar (la villa que crece se vuelve ciudad)
  city: { name: 'Ciudad', from: 'town', points: 25, size: [10, 999], grows: true, over: ['villa'], text: 'Un pueblo de 10 losetas o más (también una villa que creció).' },
  milpa: { name: 'Milpa', from: 'field', points: 15, touch: 'town', text: 'Un campo que toca un pueblo.' },
  hortaliza: { name: 'Hortalizas', from: 'field', points: 15, touch: 'water', text: 'Un campo que toca un canal.' },
  nopal: { name: 'Nopalera', from: 'field', points: 10, size: [8, 999], grows: true, text: 'Un campo de 8 losetas o más.' },
  rancho: { name: 'Rancho', from: 'grass', points: 10, size: [9, 999], grows: true, text: 'Una pradera de 9 losetas o más.' },
  chinampa: { name: 'Chinampa', from: 'water', points: 30, around: ['field', 2], text: 'Un canal junto a 2 losetas de campo o más.' },
};

// Encargos: algunas losetas de la mano traen uno («Pueblo 14+»). Al ponerla, el grupo de ese terreno donde
// quedó tiene que juntar ese número de UNIONES: orillas de ese terreno que coinciden entre dos losetas del
// grupo (si pones una loseta que se une con 2 líneas, baja 2); al lograrlo da losetas y puntos.
export const QUEST_TERRAINS = { grass: 'Pradera', forest: 'Bosque', field: 'Campo', water: 'Canal', town: 'Pueblo' };
export const QUEST_EVERY = 8, QUEST_TILES = 2, QUEST_POINTS = 20, QUEST_STEP = 2;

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
  mercadoFlores: { edges: ['grass', 'grass', 'grass', 'water', 'water', 'grass'], // como su modelo: canal en 3 y 4, tierra lo demás
    rules: [{ t: 'water', per: 3 }], text: '+3 por cada orilla de agua alrededor' },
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
// JOYA_TILES: losetas que da conectar una joya (para que valga la pena ir por ella)
export const JOYA_TILES = 5, JOYA_AT = 8, JOYA_EVERY = 12, JOYA_DIST = 4, JOYA_NEAR = 2;
// hacia dónde sale cada joya (grados, 0 = atrás de la isla): enfrente de la anterior, luego a los lados…
const JOYA_SIDES = [0, 180, 90, 270, 45, 225, 135, 315];
export const hexDist = (a, b) => (Math.abs(a.q - b.q) + Math.abs(a.r - b.r) + Math.abs(a.q + a.r - b.q - b.r)) / 2;

// Topes por isla: oficios que se ganan con puntos y rincones que se ganan con encargos.
export const MAX_OFICIOS = 10, MAX_RINCONES = 5;
// Oficios: se ganan con puntos. El primero a OFICIO_FIRST; cada salto es OFICIO_STEP más grande que el anterior
// (150, 400, 750, 1200, 1750, 2400…).
export const OFICIO_FIRST = 150, OFICIO_STEP = 100;
export const oficioAt = n => n < 0 ? 0 : (n + 1) * OFICIO_FIRST + OFICIO_STEP * n * (n + 1) / 2;

// Retos de la isla: cada isla saca RETOS_N metas propias (una de evolución, una de grupo y una de juego), con su
// propia semilla (no cambian el mazo). Cumplir una da RETO_POINTS y una estrella más para la colección del estado
// (cuenta para abrir joyas). Así cada isla pide jugar distinto. «need» puede ser [mín, máx] (sale al azar).
// have(g, h) dice cuánto lleva la isla; «before» = hay que lograrlo antes de esa loseta (si no, se pierde).
export const RETO_POINTS = 40, RETOS_N = 3;
const upCount = (g, kind) => [...g.tiles.values()].filter(t => t.upgrade === kind).length;
// grupos que evolucionan juntos (villa, ciudad…): uno por grupo
const upGroups = (g, kind) => { const seen = new Set(); let n = 0; for (const t of g.tiles.values()) if (t.upgrade === kind && !seen.has(key(t.q, t.r))) { n++; for (const c of g.area(t, EVOLUTIONS[kind].from).tiles) if (c.upgrade === kind) seen.add(key(c.q, c.r)); } return n; };
const biggest = (g, terr) => { let best = 0; const seen = new Set(); for (const t of g.tiles.values()) if (!t.ghost && !seen.has(key(t.q, t.r)) && t.edges.includes(terr)) { const a = g.area(t, terr); a.tiles.forEach(c => seen.add(key(c.q, c.r))); best = Math.max(best, a.size); } return best; };
export const RETOS = {
  evo: [
    { id: 'chinampas', need: 2, text: n => `Haz ${n} chinampas`, have: g => upCount(g, 'chinampa') },
    { id: 'milpas', need: [2, 3], text: n => `Haz ${n} milpas`, have: g => upCount(g, 'milpa') },
    { id: 'hortalizas', need: [2, 3], text: n => `Haz ${n} hortalizas`, have: g => upCount(g, 'hortaliza') },
    { id: 'villas', need: 2, text: n => `Haz ${n} villas`, have: g => upGroups(g, 'villa') },
        { id: 'ciudad', need: 1, text: () => 'Haz una ciudad', have: g => upGroups(g, 'city') },
    { id: 'nopalera', need: 1, text: () => 'Haz una nopalera', have: g => upGroups(g, 'nopal') },
    { id: 'rancho', need: 1, text: () => 'Haz un rancho', have: g => upGroups(g, 'rancho') },
    { id: 'villaPronto', need: 1, before: 22, text: () => 'Haz una villa con tus primeras 22 losetas', have: g => upGroups(g, 'villa') },
  ],
  grupo: [
    { id: 'bosque', need: [9, 12], text: n => `Un bosque de ${n} losetas`, have: g => biggest(g, 'forest') },
    { id: 'pradera', need: [10, 13], text: n => `Una pradera de ${n} losetas`, have: g => biggest(g, 'grass') },
    { id: 'canal', need: [7, 9], text: n => `Un canal de ${n} losetas`, have: g => biggest(g, 'water') },
    { id: 'campo', need: [8, 11], text: n => `Un campo de ${n} losetas`, have: g => biggest(g, 'field') },
    { id: 'pueblo', need: [8, 10], text: n => `Un pueblo de ${n} losetas`, have: g => biggest(g, 'town') },
  ],
  juego: [
    { id: 'perfectas', need: [4, 6], text: n => `${n} losetas perfectas`, have: g => g.perfects },
    { id: 'encargos', need: [2, 3], text: n => `Cumple ${n} encargos`, have: g => g.questCount },
    { id: 'oficios', need: [4, 5], text: n => `Gana ${n} oficios`, have: g => g.oficios },
    { id: 'perfectaPronto', need: 1, before: 12, text: () => 'Una perfecta con tus primeras 12 losetas', have: g => g.perfects },
    { id: 'joya', need: 1, text: () => 'Conecta una joya', have: g => [...g.tiles.values()].filter(t => t.rincon && JOYAS[t.rincon]).length, when: o => o.joyas },
  ],
};
const RETO_BY_ID = Object.fromEntries(Object.values(RETOS).flat().map(r => [r.id, r]));
export const retoText = r => RETO_BY_ID[r.id]?.text(r.need) || r.id;
// los de «con tus primeras N losetas»: cuántas te quedan para lograrlo (null si no tiene límite)
export const retoLeft = (r, placed) => RETO_BY_ID[r.id]?.before ? Math.max(0, RETO_BY_ID[r.id].before - placed) : null;

// Cada estado: sus edificios sencillos, sus evoluciones y la meta de estrellas.
export const STATE_RULES = {
  CDMX: {
    buildings: ['tortilleria', 'invernadero', 'lanchas', 'lavaderos', 'cabana', 'truchas', 'tiendita', 'taqueria', 'apiario'],
    evolutions: ['villa', 'city', 'milpa', 'hortaliza', 'nopal', 'rancho', 'chinampa'],
    stars: [800, 1500, 2500],
    // CDMX es ciudad: sale más pueblo y menos pradera (así sí se arma una ciudad)
    deck: { base: { grass: 21, forest: 22, field: 20, water: 14, town: 23 }, runs: { grass: 20, forest: 20, field: 19, water: 20, town: 21 } },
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
export const DECK_BASE = { grass: 27, forest: 24, field: 20, water: 14, town: 15 };
export const DECK_RUNS = { grass: 24, forest: 21, field: 19, water: 20, town: 16 };
// mix: cuánto sale de cada terreno (el del estado, STATE_RULES.deck); sin él, el reparto de siempre
export function makeTile(rand, id, mix = null) {
  const base = pick(rand, mix?.base || DECK_BASE);
  const edges = Array(6).fill(base);
  const roll = rand();
  const runs = roll < .3 ? 0 : roll < .75 ? 1 : 2;
  let start = Math.floor(rand() * 6);
  for (let i = 0; i < runs; i++) {
    const t = pick(rand, mix?.runs || DECK_RUNS);
    const len = 1 + Math.floor(rand() * 3);
    for (let j = 0; j < len; j++) edges[(start + j) % 6] = t;
    start = (start + len + 1 + Math.floor(rand() * 2)) % 6;
  }
  return { id, edges, seed: Math.floor(rand() * 1e9) };
}

// ---------- formas de isla ----------
// Cada isla del día sale con una forma (con su semilla): losetas que ya están puestas al empezar y lo que
// suma al mazo (more). fixed = no es del jugador (el cerro): no da ni quita coincidencias, no evoluciona y no
// lleva oficio; cierra los grupos que lo tocan. river = [a, b]: orillas de agua que une un cauce por el centro
// (solo es dibujo; las reglas leen las orillas).
const fill = (t, over = {}) => [0, 1, 2, 3, 4, 5].map(k => over[k] || t);
// a los lados del agua: pradera, a veces con un tramo de bosque
function sides(rand, edges) {
  const free = [0, 1, 2, 3, 4, 5].filter(k => edges[k] !== 'water');
  if (rand() < .6) { const k = free[Math.floor(rand() * free.length)]; edges[k] = 'forest'; if (free.includes((k + 1) % 6) && rand() < .5) edges[(k + 1) % 6] = 'forest'; }
  return edges;
}
export const FORMAS = {
  llano: { name: 'Llano', text: 'Una pradera en medio: la isla crece hacia donde quieras.', tiles: () => [{ q: 0, r: 0, edges: fill('grass') }] },
  // tres losetas con el agua hacia el centro: un lago chico, y cada una con un canal que sale
  lago: {
    name: 'Lago', text: 'Un lago en medio: rodéalo de canales, chinampas y lanchas.', more: { water: 8 },
    tiles: rand => [[0, 0, [0, 1]], [1, 0, [2, 3]], [0, 1, [4, 5]]].map(([q, r, w]) => {
      const e = fill('grass', { [w[0]]: 'water', [w[1]]: 'water' });
      e[rand() < .5 ? (w[0] + 5) % 6 : (w[1] + 1) % 6] = 'water';
      return { q, r, edges: sides(rand, e) };
    }),
  },
  // tres losetas con un río que entra por una punta y sale por la otra (da alguna vuelta)
  rio: {
    name: 'Río', text: 'Un río cruza la isla: síguelo por sus dos puntas.', more: { water: 3 },
    tiles: rand => {
      const d = Math.floor(rand() * 3), steps = [0, 1].map(() => (d + (rand() < .4 ? 1 : 0)) % 6);
      // cada ribera, de un terreno (las orillas de un lado del río y las del otro)
      const bank = () => ['grass', 'forest', 'field'][Math.floor(rand() * 3)];
      const out = []; let q = 0, r = 0, inK = (steps[0] + 3) % 6;
      for (let i = 0; i < 3; i++) {
        const outK = i < 2 ? steps[i] : (inK + 3) % 6, e = fill('water'), L = bank(), Rb = bank();
        for (let k = (inK + 1) % 6; k !== outK; k = (k + 1) % 6) e[k] = L;
        for (let k = (outK + 1) % 6; k !== inK; k = (k + 1) % 6) e[k] = Rb;
        out.push({ q, r, river: [inK, outK], edges: e });
        if (i < 2) { q += DIRS[outK][0]; r += DIRS[outK][1]; inK = (outK + 3) % 6; }
      }
      return out;
    },
  },
  // un cerro de dos losetas que no se puede tapar; alrededor, bosque
  cerro: {
    name: 'Cerro', text: 'Un cerro en medio: no se tapa ni da coincidencias, pero una villa junto a él sí cuenta.', more: { forest: 6 },
    tiles: () => [{ q: 0, r: 0, fixed: true, edges: fill('hill') }, { q: 1, r: 0, fixed: true, edges: fill('hill') }],
  },
};
// La forma de una isla: la que pida opts.forma, o una de las del estado con la semilla.
export const formasOf = (state = 'CDMX') => (STATE_RULES[state] || STATE_RULES.CDMX).formas || Object.keys(FORMAS);
export function formaFor(seed, state = 'CDMX') {
  const list = formasOf(state);
  return list[Math.floor(rng(seed * 17 + 3)() * list.length)];
}

export const rotateEdges = (edges, n) => edges.map((_, k) => edges[((k - n) % 6 + 6) % 6]);

export function createGame(seed = 2026, state = 'CDMX', opts = {}) {
  // rincones desbloqueados que pueden salir en esta isla
  const rinconPool = (opts.rincones || []).filter(id => RINCONES[id]);
  const joyaPool = (opts.rincones || []).filter(id => JOYAS[id]);
  const rand = rng(seed);
  const R = STATE_RULES[state] || STATE_RULES.CDMX;
  const forma = FORMAS[opts.forma] ? opts.forma : formaFor(seed, state), F = FORMAS[forma];
  const add = (w, more) => { const o = { ...w }; for (const k in more || {}) o[k] = (o[k] || 0) + more[k]; return o; };
  const mix = { base: add(R.deck?.base || DECK_BASE, F.more), runs: add(R.deck?.runs || DECK_RUNS, F.more) };
  let nextId = 1;
  const g = {
    seed,
    state,
    forma,
    tiles: new Map(),
    hand: [],
    deck: opts.deck ?? START_DECK,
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
    questN: 0, // lo que pidió el último encargo (el siguiente pide más)
    retos: [], // [{ id, need, have, done, failed }]
    scriptAt: 0, // tutorial: cuántas losetas del guion ya salieron
    joyaAt: opts.joyaAt ?? null, // tutorial: la joya sale ya (con estas losetas puestas), no a JOYA_AT
    over: false,
  };
  // Tutorial: opts.script = losetas preparadas ({ edges, quest }) que salen primero, en orden; después, el mazo normal
  const script = opts.script || [];
  // los retos de esta isla (con su propia semilla: no cambian el mazo)
  {
    const rr = rng(seed * 31 + 7), ctx = { joyas: joyaPool.length > 0 };
    for (const cat of ['evo', 'grupo', 'juego']) {
      const list = RETOS[cat].filter(r => !r.when || r.when(ctx)), r = list[Math.floor(rr() * list.length)];
      const need = Array.isArray(r.need) ? r.need[0] + Math.floor(rr() * (r.need[1] - r.need[0] + 1)) : r.need;
      g.retos.push({ id: r.id, need, have: 0, done: false, failed: false });
    }
  }
  // las losetas de la forma (con su propio azar: no mueven el mazo)
  {
    const rf = rng(seed * 17 + 5);
    for (const t of F.tiles(rf)) g.tiles.set(key(t.q, t.r), { ...t, id: nextId++, seed: 1 + Math.floor(rf() * 1e6), building: null });
  }

  function draw() {
    if (g.deck <= 0) return null;
    g.deck--;
    if (g.scriptAt < script.length) {
      const s = script[g.scriptAt++];
      g.sinceQuest = 0; // mientras dura el guion no salen encargos por su cuenta
      return { id: nextId++, edges: s.edges.slice(), seed: Math.floor(rand() * 1e9), ...(s.quest ? { quest: { ...s.quest } } : {}) };
    }
    const t = makeTile(rand, nextId++, mix);
    // cada tantas losetas, una trae encargo del terreno que más tiene; la meta crece con la isla
    if (g.placed >= 2 && ++g.sinceQuest >= QUEST_EVERY) {
      const terr = Object.keys(QUEST_TERRAINS).sort((a, b) => t.edges.filter(e => e === b).length - t.edges.filter(e => e === a).length)[0];
      if (t.edges.filter(e => e === terr).length >= 3) {
        g.sinceQuest = 0;
        const base = { grass: 14, forest: 12, field: 10, water: 8, town: 10 }[terr];
        // meta en UNIONES del grupo: orillas de ese terreno que coinciden entre dos losetas (cada línea unida
        // resta una; un grupo junta ~1.5 uniones por loseta)
        // y cada encargo pide al menos QUEST_STEP uniones más que el anterior (así los rincones no salen a cada rato)
        const n = Math.max(4, Math.round(((base + g.placed + rand() * 12) / 4 + 1) * 1.5), g.questN + QUEST_STEP);
        g.questN = n;
        t.quest = { t: terr, n };
      }
    }
    return t;
  }
  for (let i = 0; i < HAND_SIZE; i++) g.hand.push(draw());
  // huecos de la mano: si el mazo volvió a crecer (perfecta, encargo, joya), se rellenan todos
  function refill() { for (let i = 0; i < g.hand.length && g.deck > 0; i++) if (!g.hand[i]) g.hand[i] = draw(); }

  // ---------- deshacer: foto de la partida antes de cada jugada (loseta, edificio o evolución) ----------
  const history = [];
  const SCALARS = ['rinconHand', 'oficios', 'rinconesGot', 'joyaSpots', 'joyaCount', 'deck', 'tilePoints', 'placed', 'perfects', 'evolved', 'questCount', 'sinceQuest', 'ignored', 'questN', 'retos', 'scriptAt', 'joyaAt', 'over'];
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
    return { v: 1, qv: 4, seed, state, forma, tiles: [...g.tiles.values()], hand: g.hand, buildingHand: g.buildingHand, nextId, rand: rand.state(), history: history.slice(-15), ...Object.fromEntries(SCALARS.map(k => [k, g[k]])) };
  }
  function load(d) {
    if (!d || d.v !== 1 || d.seed !== seed || d.state !== state) return false;
    g.tiles.clear();
    for (const t of d.tiles) g.tiles.set(key(t.q, t.r), t);
    g.hand = d.hand; g.buildingHand = d.buildingHand; nextId = d.nextId; rand.state(d.rand);
    // partidas guardadas con una versión anterior: lo que no traen toma su valor de inicio
    for (const k of SCALARS) if (d[k] !== undefined) g[k] = d[k];
    // guardados con una sola joya escondida
    g.forma = d.forma || 'llano'; // guardadas antes de las formas: empezaron en un llano
    if (d.joyaSpot && !d.joyaSpots) { g.joyaSpots = [d.joyaSpot]; g.joyaCount = 1; }
    if (d.joyaGot && !d.joyaSpots) g.joyaCount = 1;
    // encargos guardados cuando se medían en orillas: se pasan a losetas
    // (qv 2 los midió en losetas un rato: se regresan a orillas; sin qv ya venían en orillas)
    // encargos guardados con otra medida: se pasan a uniones (qv 2 = losetas, sin qv o qv 3 = orillas)
    const toLinks = n => d.qv === 2 ? Math.round(n * 1.5) : Math.max(4, Math.round(n * .375));
    if (d.qv !== 4) for (const t of [...g.tiles.values(), ...g.hand.filter(Boolean)]) if (t.quest) t.quest = { ...t.quest, n: toLinks(t.quest.n) };
    history.length = 0; history.push(...(d.history || []));
    refill(); // guardadas con el bug de los huecos
    if (g.over && g.hand.some(Boolean)) g.over = false;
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
  // Devuelve las losetas, el tamaño en losetas (size), en orillas (pieces) y sus uniones (links: orillas
  // de ese terreno que coinciden entre dos losetas del grupo; cada unión cuenta una vez).
  // También cuenta sus salidas: orillas de ese terreno que dan a un lugar vacío (0 = grupo cerrado, ya no crece).
  function area(t0, terr) {
    const seen = new Set([key(t0.q, t0.r)]), tiles = [], stack = [t0];
    let pieces = 0, open = 0, links2 = 0;
    while (stack.length) {
      const c = stack.pop(); tiles.push(c);
      pieces += c.edges.filter(e => e === terr).length;
      DIRS.forEach(([dq, dr], k) => {
        if (c.edges[k] !== terr) return;
        const n = tileAt(c.q + dq, c.r + dr);
        if (!n) { open++; return; }
        if (n.ghost || n.edges[(k + 3) % 6] !== terr) return;
        links2++; // cada unión se ve desde sus dos lados
        const nk = key(n.q, n.r);
        if (!seen.has(nk)) { seen.add(nk); stack.push(n); }
      });
    }
    return { tiles, size: tiles.length, pieces, links: links2 / 2, open };
  }

  // ---------- evoluciones ----------
  const most = (t, terr) => t.edges.filter(e => e === terr).length >= 3;
  // Lo que está listo para evolucionar con la isla como está. Cada opción: { id, kind, tiles, center, points }.
  // Una loseta puede tener varias opciones (campo junto a pueblo y canal: milpa u hortalizas).
  function ready() {
    const out = [];
    for (const kind of R.evolutions) {
      const E = EVOLUTIONS[kind];
      const free = t => (!t.upgrade || E.over?.includes(t.upgrade)) && !t.ghost && !t.rincon && !t.fixed && most(t, E.from);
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
          const other = a.tiles.some(c => c.upgrade && c.upgrade !== kind && !E.over?.includes(c.upgrade) && EVOLUTIONS[c.upgrade]?.from === E.from && EVOLUTIONS[c.upgrade]?.size);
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
    for (const t of g.tiles.values()) if (t.quest && !t.quest.done && !t.quest.failed) { const a = area(t, t.quest.t); out.push({ q: t.q, r: t.r, t: t.quest.t, n: t.quest.n, have: a.links, open: a.open }); }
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
  // withEvo: también dice qué evoluciones nuevas abriría la jugada (evos) y qué orillas son la mezcla que las
  // hace (combos: campo junto a pueblo = milpa…). Solo para la vista previa del jugador (cuesta más).
  function preview(q, r, edges, quest = null, rincon = null, withEvo = false) {
    const nb = neighbors(q, r);
    const matches = [], mismatches = [];
    nb.forEach((n, k) => { if (!n || n.fixed) return; (n.edges[(k + 3) % 6] === edges[k] ? matches : mismatches).push(k); });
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
    let evos = [], combos = [], linked = [];
    const grows = [];
    if (withEvo && !rincon) {
      g.tiles.delete(key(q, r));
      const before = choices();
      g.tiles.set(key(q, r), sim);
      // primero lo que crece solo (como en placeTile): si la loseta se vuelve nopalera, ya no abre milpa
      const saved = [];
      for (let e, n = 0; n < 8 && (e = ready().find(x => x.grow)); n++) {
        for (const c of e.tiles) { const t = tileAt(c.q, c.r); saved.push([t, t.upgrade, t.center]); t.upgrade = e.kind; t.center = c.center; }
        grows.push({ kind: e.kind, name: EVOLUTIONS[e.kind].name + ' crece', points: e.points, center: { q, r }, grow: true });
      }
      // las losetas que quedan unidas a esta por orillas iguales (se «prenden» en la vista previa)
      const lk = new Map();
      for (const k of matches) for (const t of area(sim, edges[k]).tiles) if (t !== sim && !lk.has(key(t.q, t.r))) lk.set(key(t.q, t.r), { q: t.q, r: t.r, t: edges[k] });
      linked = [...lk.values()];
      const tk = c => key(c.q, c.r);
      // nuevas: de una clase que antes no estaba lista en ninguna de esas losetas
      evos = choices().filter(e => !before.some(b => b.kind === e.kind && b.tiles.some(c => e.tiles.some(d => tk(c) === tk(d)))));
      // la mezcla: la orilla entre la loseta nueva y la vecina que hace la evolución (toca o rodea)
      nb.forEach((n, k) => {
        if (!n) return;
        for (const e of evos) {
          const E = EVOLUTIONS[e.kind], need = E.touch || E.around?.[0];
          if (!need) continue;
          const onNew = e.tiles.some(c => c.q === q && c.r === r), onN = e.tiles.some(c => c.q === n.q && c.r === n.r);
          if ((onNew && most(n, need)) || (onN && most(sim, need))) { combos.push(k); break; }
        }
      });
      for (const [t, u, c] of saved.reverse()) { if (u === undefined) delete t.upgrade; else t.upgrade = u; if (c === undefined) delete t.center; else t.center = c; }
    }
    g.tiles.delete(key(q, r));
    // junto a la joya escondida: al ponerla, se conecta
    const joya = g.joyaSpots.find(j => hexDist({ q, r }, j) === 1)?.id || null;
    const gPoints = grows.reduce((a, e) => a + e.points, 0);
    return { matches, mismatches, perfect, points, bDelta, quests: quests_, joya, evos: [...grows, ...evos.map(e => ({ kind: e.kind, name: EVOLUTIONS[e.kind].name, points: e.points, center: e.center }))], combos, linked, total: points + bDelta + gPoints };
  }

  // ---------- joya escondida ----------
  const nearest = c => Math.min(...[...g.tiles.values()].map(t => hexDist(t, c)));
  // Cada JOYA_EVERY losetas (desde JOYA_AT) esconde la siguiente joya abierta, a JOYA_DIST de la orilla y del
  // lado que le toca (JOYA_SIDES). Con su propio azar, para no mover el orden de las losetas que salen.
  const wpos = c => ({ x: 1.5 * c.q, z: Math.sqrt(3) * (c.r + c.q / 2) });
  const jDist = opts.joyaDist ?? JOYA_DIST; // el tutorial la pone más cerca
  function spawnJoya() {
    const out = [];
    while (g.joyaCount < joyaPool.length && g.placed >= (g.joyaAt ?? JOYA_AT) + g.joyaCount * JOYA_EVERY) {
      const all = [...g.tiles.values()], R0 = jDist + 3, cells = [], seen = new Set();
      for (const t of all) for (let dq = -R0; dq <= R0; dq++) for (let dr = -R0; dr <= R0; dr++) {
        const c = { q: t.q + dq, r: t.r + dr }, k = key(c.q, c.r);
        if (seen.has(k)) continue; seen.add(k);
        if (!g.tiles.has(k) && !g.joyaSpots.some(j => hexDist(j, c) < 3) && nearest(c) === jDist) cells.push(c);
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
      g.deck += JOYA_TILES;
      got.push({ q: s.q, r: s.r, id: s.id, points: buildingScore(t), tiles: JOYA_TILES });
    }
    if (got.length) g.joyaSpots = g.joyaSpots.filter(s => !got.some(x => x.q === s.q && x.r === s.r));
    return got;
  }
  // Cómo se ve cada joya escondida desde la isla: lejos (solo el contorno) o cerca (la pieza en blanco).
  function joyaInfo() {
    return g.joyaSpots.map(s => ({ ...s, near: nearest(s) <= JOYA_NEAR }));
  }
  // ---------- oficios: se ganan con puntos ----------
  // Cada oficio pide más puntos que el anterior: el salto crece OFICIO_STEP cada vez (oficioAt).
  // También el valor de las jugadas cambia: lo que da puntos para el siguiente se cuenta del marcador entero.
  function oficioNext() {
    if (g.oficios >= MAX_OFICIOS) return null;
    return { from: oficioAt(g.oficios - 1), to: oficioAt(g.oficios), have: score() };
  }
  function earnBuildings() {
    const earned = [];
    while (g.oficios < MAX_OFICIOS && score() >= oficioAt(g.oficios)) {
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
    }
    return earned;
  }
  // se acaba cuando no quedan losetas, ni edificios, ni evoluciones por decidir
  // Retos: cuánto lleva cada uno; paga los cumplidos (una vez) y pierde los de «con tus primeras N losetas» que ya no
  // llegaron, y al final los que faltaron. Lo recién cumplido o perdido queda en g.retosJust (lo enseña la interfaz).
  // Se cambia el arreglo entero (no los objetos): deshacer guarda la referencia.
  function checkRetos() {
    const just = [];
    g.retos = g.retos.map(r => {
      if (r.done || r.failed) return r;
      const R0 = RETO_BY_ID[r.id], have = R0 ? R0.have(g) : 0;
      if (have >= r.need) { g.tilePoints += RETO_POINTS; const n = { ...r, have, done: true }; just.push(n); return n; }
      if ((R0?.before && g.placed >= R0.before) || g.over) { const n = { ...r, have, failed: true }; just.push(n); return n; }
      return have === r.have ? r : { ...r, have };
    });
    g.retosJust = just;
  }
  function checkOver() {
    checkRetos();
    g.over = g.hand.every(t => !t) && g.buildingHand.length === 0 && g.rinconHand.length === 0 && choices().length === 0;
    // al terminar, los que faltaron se pierden
    if (g.over) { const j = g.retosJust; checkRetos(); g.retosJust = [...j, ...g.retosJust]; }
  }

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
    refill();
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
    refill();
    const earned = earnBuildings();
    spawnJoya();
    checkOver();
    return { tile: placed, ...p, own, bumps, earned, questsDone, questsFailed, joyas, grown: [], fresh: [], bonusTiles: p.perfect ? PERFECT_TILES : 0, score: score() };
  }

  function previewBuilding(type, q, r) {
    const t = tileAt(q, r);
    if (!t || t.building || t.rincon || t.fixed) return null;
    const before = buildingPoints();
    t.building = type;
    const after = buildingPoints();
    t.building = null;
    return after - before;
  }
  function placeBuilding(index, q, r) {
    const type = g.buildingHand[index], t = tileAt(q, r);
    if (!type || !t || t.building || t.rincon || t.fixed) return null;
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
  const retosDone = () => g.retos.filter(r => r.done).length;
  return Object.assign(g, { tileAt, neighbors, candidates, preview, placeTile, previewBuilding, placeBuilding, buildingScore, score, countAround, ready: choices, evolve: id => evolve(id), joyaInfo, spawnJoya, addRincones: ids => { for (const id of ids) if (RINCONES[id] && !rinconPool.includes(id)) rinconPool.push(id); }, undo, redo, canUndo: () => history.length > 0, canRedo: () => future.length > 0, save, load, quests, area, oficioNext, retosDone, ignore, placeRincon, stars, goals: R.stars, rules: R });
}
