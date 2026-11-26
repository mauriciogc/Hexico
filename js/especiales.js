// Especiales: las piezas que se ganan y se ponen sobre la isla (no confundir con los edificios de la ciudad).
// Tres niveles por estado:
//   · básicos: los sencillos de STATE_RULES (engine.js); salen en la partida al juntar puntos.
//   · medianos: propios del estado; se desbloquean para siempre al lograr algo en una isla (lista abajo).
//   · pro: emblemáticos; se desbloquean con estrellas ganadas en el estado (y después se arman con su forma).
// Este archivo no dibuja nada (lo lee también el mapa): solo nombres, condiciones y progreso guardado.
import { BUILDINGS, STATE_RULES } from './engine.js';

// condición: { text, test(game) } — test mira la isla tal como va
const nUp = (g, kind) => [...g.tiles.values()].filter(t => t.upgrade === kind).length;
const questsOf = (g, terr) => [...g.tiles.values()].filter(t => t.quest?.done && t.quest.t === terr).length;
const biggestCity = g => {
  let best = 0;
  for (const t of g.tiles.values()) if (t.upgrade === 'city') best = Math.max(best, g.area(t, 'town').size);
  return best;
};

// modelo de cada pro en js/cdmx.js
const PRO_MODEL = {'angel': 'angel', 'bellas': 'bellasArtes', 'zocalo': 'zocalo', 'torre': 'torreLatino', 'templo': 'temploMayor', 'castillo': 'castillo', 'antropologia': 'antropologia', 'basilica': 'basilica', 'xochimilco': 'embarcadero', 'hemiciclo': 'hemiciclo', 'revolucion': 'revolucion', 'lagoChapultepec': 'lagoChapultepec', 'casaazul': 'casaAzul', 'coyotes': 'fuenteCoyotes', 'garibaldi': 'garibaldi', 'cu': 'bibliotecaCU', 'estadio': 'estadio', 'cuicuilco': 'cuicuilco', 'insurgentes': 'metroInsurgentes', 'arenaMexico': 'arenaMexico', 'morisco': 'kioskoMorisco', 'munecas': 'islaMunecas'};

const PRO_DESC = {
  angel: 'La columna con su victoria dorada en medio de la glorieta de Reforma.', bellas: 'El palacio de mármol blanco con sus cúpulas doradas.',
  zocalo: 'La gran plaza con la bandera, la Catedral y el Palacio.', torre: 'El rascacielos de cristal del centro, con su mirador.',
  templo: 'Las ruinas del templo doble de Tenochtitlan.', castillo: 'El castillo sobre el cerro del bosque de Chapultepec.',
  antropologia: 'El patio con el gran paraguas y su cascada.', basilica: 'La basílica redonda junto a la antigua, en el Tepeyac.',
  xochimilco: 'Embarcadero con trajineras de colores en los canales.', hemiciclo: 'El monumento de mármol blanco en la Alameda.',
  revolucion: 'La cúpula de cobre sobre sus cuatro arcos.', lagoChapultepec: 'El lago con lanchas y la casa del lago.',
  casaazul: 'La casa de muros azul cobalto en Coyoacán.', coyotes: 'La fuente con los coyotes en la plaza de Coyoacán.',
  garibaldi: 'La plaza de los mariachis.', cu: 'La biblioteca cubierta de murales de piedra.',
  estadio: 'El gran estadio de futbol.', cuicuilco: 'La pirámide redonda del sur, entre lava.',
  insurgentes: 'La glorieta redonda del metro, con su plaza hundida.', arenaMexico: 'La arena de la lucha libre.',
  morisco: 'El kiosko de colores en la Alameda de Santa María.', munecas: 'La isla de los canales con sus muñecas colgadas.',
};

export const ESPECIALES = {
  CDMX: {
    medianos: [
      { id: 'calle', desc: 'Casas de dos pisos con balcón y tinaco, faroles y un taxi. Se conecta con otras calles.', model: 'calleTile', name: 'Calle de barrio', text: 'Haz una villa.', test: g => nUp(g, 'villa') > 0 },
      { id: 'vecindad', desc: 'Patio con lavaderos, ropa tendida, macetas y pasillo arriba; el zaguán da a la calle.', model: 'vecindadTile', name: 'Vecindad', text: 'Haz una ciudad.', test: g => nUp(g, 'city') > 0 },
      { id: 'avenida', desc: 'Avenida ancha con camellón de jacarandas y edificios altos.', model: 'avenidaTile', name: 'Avenida con jacarandas', text: 'Una ciudad de 12 losetas o más.', test: g => biggestCity(g) >= 12 },
      { id: 'glorieta', desc: 'Donde se juntan avenidas: fuente, jacarandas y coches dando la vuelta.', model: 'glorietaTile', name: 'Glorieta', text: 'Cumple 3 encargos de pueblo en una isla.', test: g => questsOf(g, 'town') >= 3 },
      { id: 'tianguis', desc: 'La calle se llena de puestos con lonas rosas y azules.', model: 'tianguisTile', name: 'Tianguis', text: 'Ten 3 losetas de milpa en una isla.', test: g => nUp(g, 'milpa') >= 3 },
      { id: 'mercadoFlores', desc: 'Puestos de flores junto al canal, con muelle y chalupa cargada de flores.', model: 'mercadoFloresTile', name: 'Mercado de flores', text: 'Ten 3 losetas de hortalizas en una isla.', test: g => nUp(g, 'hortaliza') >= 3 },
      { id: 'pulqueria', desc: 'Fachada con mural de colores, puertas de vaivén y barriles.', model: 'pulqueriaTile', name: 'Pulquería', text: 'Haz una nopalera.', test: g => nUp(g, 'nopal') > 0 },
      { id: 'jardin', desc: 'Fuente, bancas, jacarandas, organillero y globero.', model: 'jardinTile', name: 'Jardín de barrio', text: 'Haz un rancho.', test: g => nUp(g, 'rancho') > 0 },
      { id: 'trajinera', desc: 'Embarcadero con trajineras de colores entre los canales.', model: 'trajineraTile', name: 'Embarcadero de trajineras', text: 'Ten 3 chinampas en una isla.', test: g => nUp(g, 'chinampa') >= 3 },
      { id: 'metro', desc: 'Boca con techo naranja, micros verdes, puestos y gente.', model: 'metroTile', name: 'Metro y paradero', text: 'Gana 2 estrellas en una isla de CDMX.', test: g => g.stars() >= 2 },
      { id: 'mercado', desc: 'Puestos en dos hileras con pasillo de cantera, papel picado y huacales.', model: 'mercadoTile', name: 'Mercado', text: 'Cumple 5 encargos en una isla.', test: g => g.questCount >= 5 },
      { id: 'kiosko', desc: 'Kiosko sobre su escalinata, jacarandas, bancas y faroles.', model: 'kioskoTile', name: 'Kiosko', text: 'Haz 2 villas en una isla.', test: g => nUp(g, 'villa') >= 2 },
    ],
    // joyas: se abren con estrellas ganadas en CDMX, sumando todas las islas (cada isla cuenta las que sacó)
    pro: [
      ['angel', 'Ángel de la Independencia', 3], ['bellas', 'Palacio de Bellas Artes', 5], ['zocalo', 'Zócalo', 7],
      ['torre', 'Torre Latinoamericana', 9], ['templo', 'Templo Mayor', 11], ['castillo', 'Castillo de Chapultepec', 13],
      ['antropologia', 'Museo de Antropología', 15], ['basilica', 'Basílica de Guadalupe', 17], ['xochimilco', 'Embarcadero de Xochimilco', 19],
      ['hemiciclo', 'Hemiciclo a Juárez', 21], ['revolucion', 'Monumento a la Revolución', 23], ['lagoChapultepec', 'Lago de Chapultepec', 25],
      ['casaazul', 'Casa Azul de Coyoacán', 27], ['coyotes', 'Fuente de los Coyotes', 29], ['garibaldi', 'Plaza Garibaldi', 31],
      ['cu', 'Biblioteca Central (CU)', 33], ['estadio', 'Estadio', 35], ['cuicuilco', 'Cuicuilco', 37],
      ['insurgentes', 'Metro Insurgentes', 39], ['arenaMexico', 'Arena México', 41], ['morisco', 'Kiosko Morisco', 43],
      ['munecas', 'Isla de las Muñecas', 45],
    ].map(([id, name, stars]) => ({ id, name, stars, model: PRO_MODEL[id], desc: PRO_DESC[id] || '', text: `Junta ${stars} estrellas en CDMX.` })),
  },
};

// básicos del estado (los que salen al juntar puntos en la partida)
export const basicos = state => (STATE_RULES[state]?.buildings || []).map(id => ({ id, name: BUILDINGS[id].name, text: BUILDINGS[id].text }));

// ---------- progreso (localStorage, junto con las estrellas del mapa) ----------
import * as store from './store.js';
const read = () => store.getJSON('progreso', {});
export function unlocked(state) {
  const p = read()[state] || {};
  const pro = (ESPECIALES[state]?.pro || []).filter(x => (p.starsTotal || 0) >= x.stars).map(x => x.id);
  return new Set([...(p.unlocked || []), ...pro]);
}
// Revisa los medianos con la isla como va; guarda y devuelve los recién desbloqueados.
export function checkUnlocks(state, game) {
  const list = ESPECIALES[state]?.medianos || [];
  const all = read(), p = all[state] || {}, have = new Set(p.unlocked || []), fresh = [];
  for (const m of list) if (!have.has(m.id)) { try { if (m.test(game)) { have.add(m.id); fresh.push(m); } } catch { /* isla a medias */ } }
  if (fresh.length) { all[state] = { ...p, unlocked: [...have] }; store.setJSON('progreso', all); }
  return fresh;
}

// Oficios que ya salieron alguna vez en este estado (la colección los enseña abiertos; los demás, con candado).
export const oficiosVistos = state => new Set(read()[state]?.oficios || []);
// Lo marca como visto; devuelve true si es la primera vez.
export function markOficio(state, id) {
  const all = read(), p = all[state] || {}, have = new Set(p.oficios || []);
  if (have.has(id)) return false;
  have.add(id); all[state] = { ...p, oficios: [...have] }; store.setJSON('progreso', all);
  return true;
}

// Resumen del estado (ficha del mapa y tablero de la Colección): lo abierto de cada tipo, las estrellas
// juntadas y los totales de todas las islas jugadas (los guarda saveProgress en island.js).
export function resumen(state) {
  const p = read()[state] || {}, E = ESPECIALES[state] || { medianos: [], pro: [] }, open = unlocked(state), ofs = oficiosVistos(state);
  const of = basicos(state), next = E.pro.filter(x => x.stars > (p.starsTotal || 0)).sort((a, b) => a.stars - b.stars)[0];
  const oficios = { have: of.filter(x => ofs.has(x.id)).length, total: of.length };
  const rincones = { have: E.medianos.filter(x => open.has(x.id)).length, total: E.medianos.length };
  const joyas = { have: E.pro.filter(x => open.has(x.id)).length, total: E.pro.length };
  const t = p.totals || {};
  return {
    oficios, rincones, joyas, have: oficios.have + rincones.have + joyas.have, total: oficios.total + rincones.total + joyas.total,
    stars: p.starsTotal || 0, best: p.best || 0, bestStars: p.stars || 0, played: p.played || 0, nextJoya: next,
    tiles: t.tiles || 0, retos: t.retos || 0, tandas: t.tandas || 0, encargos: t.encargos || 0, evoluciones: t.evoluciones || 0, perfectas: t.perfectas || 0, tres: t.tres || 0,
  };
}
