// Especiales: las piezas que se ganan y se ponen sobre la isla (no confundir con los edificios de la ciudad).
// Tres niveles por estado:
//   · básicos: los sencillos de STATE_RULES (engine.js); salen en la partida al juntar puntos.
//   · medianos: propios del estado; se desbloquean para siempre al lograr algo en una isla (lista abajo).
//   · pro: emblemáticos; se desbloquean con estrellas ganadas en el estado (y después se arman con su forma).
// Este archivo no dibuja nada (lo lee también el mapa): solo nombres, condiciones y progreso guardado.
import { BUILDINGS, STATE_RULES } from './engine.js';
import { PIEZAS_ESTADOS } from './estados-piezas.js';
import { ESTADOS } from './estados.js';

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
  // Veracruz (29 nov, abierto para probar el mar; condiciones y estrellas tentativas). Modelos en js/ver.js.
  VER: {
    medianos: [
      { id: 'fandango', model: 'ver.fandango', name: 'Fandango jarocho', desc: 'La tarima con los zapateadores, el arpa y las jaranas, y la gente alrededor.', text: 'Haz una villa.', test: g => nUp(g, 'villa') > 0 },
      { id: 'pesca', model: 'ver.pescaAlvarado', name: 'Pesca en Alvarado', desc: 'Lanchas en la orilla, redes tendidas y el puesto de mariscos.', text: 'Haz un puerto.', test: g => nUp(g, 'puerto') > 0 },
      { id: 'cebu', model: 'ver.cebu', name: 'Ganado cebú', desc: 'El potrero tropical con vacas blancas de joroba, garzas y palmas.', text: 'Haz un rancho.', test: g => nUp(g, 'rancho') > 0 },
      { id: 'naranjal', model: 'ver.naranjal', name: 'Naranjal', desc: 'Árboles cargados de naranjas, las cajas y la camioneta (Álamo).', text: 'Haz 2 huertas en una isla.', test: g => nUp(g, 'huerta') >= 2 },
      { id: 'beneficio', model: 'ver.beneficio', name: 'Beneficio de café', desc: 'Los patios de secado con el grano rojo y café, los rastrillos y la bodega (Coatepec).', text: 'Haz 2 campamentos tortugueros en una isla.', test: g => nUp(g, 'tortugas') >= 2 },
      { id: 'vainilla', model: 'ver.vainilla', name: 'Vainilla de Papantla', desc: 'Las enredaderas de vainilla en sus tutores y las vainas secándose en petates.', text: 'Cumple 3 encargos en una isla.', test: g => g.questCount >= 3 },
    ],
    pro: [
      ['tajin', 'El Tajín', 'ver.tajin', 'La Pirámide de los Nichos con sus cuerpos llenos de ventanitas, entre la selva.', 3],
      ['malecon', 'Malecón y faro de Veracruz', 'ver.malecon', 'El paseo junto al mar, el faro Carranza y los barcos del puerto.', 5],
      ['ulua', 'San Juan de Ulúa', 'ver.ulua', 'La fortaleza de piedra sobre el mar con baluartes, garitas y el muelle.', 7],
      ['voladores', 'Voladores de Papantla', 'ver.voladores', 'El palo altísimo, el caporal arriba y los cuatro voladores girando de cabeza.', 9],
      ['orizaba', 'Pico de Orizaba', 'ver.picoOrizaba', 'El volcán más alto del país, nevado, con su bosque y los pueblos al pie.', 11],
      ['tlacotalpan', 'Tlacotalpan', 'ver.tlacotalpan', 'Las casas de portales de colores a la orilla del Papaloapan.', 13],
      ['xalapa', 'Museo de Antropología de Xalapa', 'ver.museoXalapa', 'El museo escalonado entre jardines con las cabezas olmecas.', 15],
      ['catemaco', 'Laguna de Catemaco', 'ver.catemaco', 'La isla de los changos, las lanchas y la selva de Los Tuxtlas.', 17],
      ['cempoala', 'Cempoala', 'ver.cempoala', 'Los templos totonacas blancos de escalinatas y el templo redondo.', 19],
      ['texolo', 'Cascada de Texolo', 'ver.texolo', 'La caída alta entre la selva húmeda, con el puente y la poza (Xico).', 21],
      ['coatepec', 'Coatepec', 'ver.coatepec', 'El pueblo cafetalero con su parroquia, los portales y el cafetal.', 23],
      ['eyipantla', 'Salto de Eyipantla', 'ver.eyipantla', 'La cascada ancha en herradura con el arcoíris y la escalinata.', 25],
      ['danzon', 'Danzón en el zócalo', 'ver.danzon', 'Los portales, las palmas y las parejas bailando danzón frente a la catedral.', 27],
      ['cofre', 'Cofre de Perote', 'ver.cofrePerote', 'La montaña con la peña en forma de cofre en la cima y el bosque de pinos.', 29],
      ['teleferico', 'Teleférico de Orizaba', 'ver.telefericoOrizaba', 'La cabina que sube al cerro del Borrego y el palacio de hierro junto al río.', 31],
    ].map(([id, name, model, desc, stars]) => ({ id, name, stars, model, desc, text: `Junta ${stars} estrellas en Veracruz.` })),
  },
  // Yucatán (29 nov, abierto para probar la selva; condiciones y estrellas tentativas). Modelos en js/yuc.js.
  YUC: {
    medianos: [
      { id: 'hamacas', model: 'yuc.hamacas', name: 'Taller de hamacas', desc: 'Hamacas de colores colgadas entre horcones y el telar vertical.', text: 'Haz una villa.', test: g => nUp(g, 'villa') > 0 },
      { id: 'henequen', model: 'yuc.henequen', name: 'Hacienda henequenera', desc: 'Los planteles de henequén, la casa de máquinas con chimenea y el truck en sus vías.', text: 'Haz una hacienda.', test: g => nUp(g, 'hacienda') > 0 },
      { id: 'meliponas', model: 'yuc.meliponas', name: 'Meliponario', desc: 'Troncos huecos con abejas meliponas colgados bajo su techo de palma.', text: 'Haz 2 cenotes en una isla.', test: g => nUp(g, 'cenote') >= 2 },
      { id: 'solar', model: 'yuc.solarMaya', name: 'Solar maya', desc: 'La casa de paja, la albarrada, el pozo, las gallinas y las mujeres con huipil.', text: 'Haz un barrio.', test: g => nUp(g, 'barrio') > 0 },
      { id: 'cochinita', model: 'yuc.cochinita', name: 'Cochinita pibil', desc: 'El pib humeando bajo las hojas de plátano, la cocina de paja y las mesas.', text: 'Cumple 3 encargos en una isla.', test: g => g.questCount >= 3 },
      { id: 'habanero', model: 'yuc.habanero', name: 'Chile habanero', desc: 'Matas con chiles naranjas y rojos, cajas y la casita.', text: 'Haz 3 milpas en una isla.', test: g => nUp(g, 'milpa') >= 3 },
    ],
    pro: [
      ['chichen', 'Chichén Itzá', 'yuc.chichen', 'El Castillo con sus cuatro escalinatas y las cabezas de serpiente, en la gran explanada.', 3],
      ['ikkil', 'Cenote Ik Kil', 'yuc.ikKil', 'El cenote redondo y profundo con lianas colgando, el agua azul y los nadadores.', 5],
      ['izamal', 'Izamal', 'yuc.izamal', 'El convento amarillo con su atrio de arcos y el pueblo pintado de amarillo.', 7],
      ['uxmal', 'Uxmal', 'yuc.uxmal', 'La Pirámide del Adivino de esquinas redondeadas y el Cuadrángulo de las Monjas.', 9],
      ['merida', 'Catedral de Mérida', 'yuc.catedralMerida', 'La fachada de piedra lisa con dos torres frente a la Plaza Grande.', 11],
      ['celestun', 'Celestún', 'yuc.celestun', 'La ría con cientos de flamencos rosas y las lanchas de paseo.', 13],
      ['valladolid', 'Valladolid', 'yuc.valladolid', 'El convento de San Bernardino con su espadaña y las casas de colores.', 15],
      ['coloradas', 'Las Coloradas', 'yuc.coloradas', 'Los estanques rosas de sal junto al mar y los cerros de sal blanca.', 17],
      ['montejo', 'Paseo de Montejo', 'yuc.montejo', 'La avenida con camellón, las casonas afrancesadas y el Monumento a la Patria.', 19],
      ['ekbalam', 'Ek Balam', 'yuc.ekBalam', 'La Acrópolis con la gran boca del monstruo de la tierra en estuco blanco.', 21],
      ['muelleProgreso', 'Muelle de Progreso', 'yuc.progreso', 'El muelle larguísimo entrando al mar, el faro y las palapas.', 23],
      ['caracol', 'El Caracol', 'yuc.caracol', 'El observatorio redondo de Chichén Itzá sobre su doble plataforma.', 25],
      ['dzibilchaltun', 'Dzibilchaltún', 'yuc.dzibilchaltun', 'El Templo de las Siete Muñecas al final del sacbé y el cenote con nenúfares.', 27],
      ['loltun', 'Grutas de Loltún', 'yuc.loltun', 'La entrada gigante de la cueva con raíces colgando y estalactitas.', 29],
      ['cuzama', 'Cenotes de Cuzamá', 'yuc.cuzama', 'Los trucks jalados por caballos sobre las vías entre el henequén, hasta los cenotes.', 31],
    ].map(([id, name, model, desc, stars]) => ({ id, name, stars, model, desc, text: `Junta ${stars} estrellas en Yucatán.` })),
  },
};

// Los demás estados (29 nov): sus piezas del catálogo (estados-piezas.js). Cada rincón se abre con algo que se puede
// hacer en ese estado (sus evoluciones; si faltan, encargos y perfectas); las joyas, con estrellas como en Veracruz.
{
  const ONE = { villa: 'una villa', city: 'una ciudad', barrio: 'un barrio', rancho: 'un rancho', hacienda: 'una hacienda', puerto: 'un puerto', lago: 'un lago', dunas: 'unas dunas', selvaalta: 'una selva alta', monarca: 'un santuario de la monarca', nopal: 'una nopalera', palapas: 'una playa de palapas' };
  const TWO = { milpa: 'milpas', huerta: 'huertas', cenote: 'cenotes', canon: 'cañones', tortugas: 'campamentos tortugueros', manglar: 'manglares', minero: 'pueblos mineros', niebla: 'bosques de niebla', faldas: 'pueblos del volcán', hortaliza: 'hortalizas', chinampa: 'chinampas' };
  for (const [K, P] of Object.entries(PIEZAS_ESTADOS)) {
    if (ESPECIALES[K] || !STATE_RULES[K]) continue;
    const ev = STATE_RULES[K].evolutions, nombre = ESTADOS.find(e => e[0] === K)?.[1] || K;
    const conds = [
      ...ev.filter(k => ONE[k]).map(k => ({ text: `Haz ${ONE[k]}.`, test: g => nUp(g, k) > 0 })),
      ...ev.filter(k => TWO[k]).map(k => ({ text: `Haz 2 ${TWO[k]} en una isla.`, test: g => nUp(g, k) >= 2 })),
    ];
    // revueltas por estado (para que no todos empiecen igual) y con encargos y perfectas de respaldo
    const sh = conds.map((c, i) => [Math.sin(i * 12.9898 + K.charCodeAt(0) * 78.233 + K.length) * 43758.5453 % 1, c]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    sh.splice(2, 0, { text: 'Cumple 3 encargos en una isla.', test: g => g.questCount >= 3 });
    sh.push({ text: 'Haz 3 losetas perfectas en una isla.', test: g => g.perfects >= 3 });
    ESPECIALES[K] = {
      medianos: P.rincones.map(([id, name, model, desc], i) => ({ id, model, name, desc, ...sh[i % sh.length] })),
      pro: P.joyas.map(([id, name, model, desc], i) => { const stars = 3 + i * 2; return { id, name, stars, model, desc, text: `Junta ${stars} estrellas en ${nombre}.` }; }),
    };
  }
}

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

// La isla libre se abre al terminar al menos una isla (cualquier estado) y tener al menos una joya abierta.
// En modo dev, siempre.
export function libreAbierta() {
  const all = read();
  const jugada = Object.values(all).some(p => (p?.played || 0) > 0);
  const joya = Object.keys(ESPECIALES).some(k => { const u = unlocked(k); return (ESPECIALES[k].pro || []).some(x => u.has(x.id)); });
  return { ok: store.devOn() || (jugada && joya), jugada, joya };
}
