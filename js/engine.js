import { PIEZAS_ESTADOS, OFICIOS_GEN } from './estados-piezas.js';
import { ESTADOS_REGLAS } from './estados-reglas.js';
// Reglas de la isla. Única fuente: el dibujo (world.js) y la interfaz (hud.js) solo leen de aquí.
//
// Cada loseta es un hexágono con 6 orillas; cada orilla es un terreno. La orilla k mira al vecino DIRS[k]
// (k=0 a 30°, y de ahí cada 60°). Al poner una loseta, cada orilla que coincide con la del vecino suma;
// si toca 3 o más vecinas y coinciden todas, es «perfecta» (bono y losetas extra).
// Los edificios (oficios) se ganan por puntos y suman según el terreno a su alrededor; su puntaje se recalcula
// siempre, así que siguen creciendo cuando pones losetas cerca. Las evoluciones las decide el jugador.
// La partida es de un estado (STATE_RULES): sus edificios, sus evoluciones y sus estrellas.

export const TERRAINS = ['grass', 'forest', 'field', 'water', 'town', 'beach', 'jungle', 'desert']; // selva (29 nov, Yucatán) y desierto (29 nov, el norte)
// Estados con costa de verdad (lista fija: en el mapa de hexágonos Hidalgo parece tocar el mar y no tiene).
// Solo estos traen playa en el mazo y su costa de mar (COSTAS).
export const COSTEROS = ['BC', 'BCS', 'SON', 'SIN', 'NAY', 'JAL', 'COL', 'MICH', 'GRO', 'OAX', 'CHIS', 'TAMPS', 'VER', 'TAB', 'CAMP', 'YUC', 'QROO'];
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
// Banco NACIONAL (27 nov): cada evolución dice en qué estados sale (donde; sin él, en todos) y cada estado escoge
// las suyas en STATE_RULES.evolutions. touch puede ser un terreno o varios (debe tocar TODOS: la hacienda).
export const EVOLUTIONS = {
  barrio: { name: 'Barrio', from: 'town', points: 12, size: [3, 4], text: 'Un pueblo de 3 o 4 losetas. Al llegar a 5 puede volverse villa.', donde: ['CDMX', 'PUE', 'OAX', 'QRO', 'GTO', 'MEX', 'TLAX', 'MOR', 'JAL', 'AGS', 'SLP', 'YUC', 'CAMP', 'CHIS'] },
  villa: { name: 'Villa', from: 'town', points: 15, size: [5, 9], near: ['forest', 'water', 'hill', 'jungle', 'desert'], over: ['barrio'], text: 'Un pueblo de 5 a 9 losetas, junto a bosque, selva o agua. Al llegar a 10 losetas puede volverse ciudad.' },
  // over: evoluciones que esta puede reemplazar (la villa que crece se vuelve ciudad)
  city: { name: 'Ciudad', from: 'town', points: 25, size: [10, 999], grows: true, over: ['villa', 'barrio'], text: 'Un pueblo de 10 losetas o más (también una villa que creció).' },
  faldas: { name: 'Pueblo del volcán', from: 'town', points: 25, touch: 'hill', text: 'Un pueblo que toca la sierra o un volcán: las casas suben por la falda y la capilla mira a la cumbre.', donde: ['CDMX', 'MEX', 'MOR', 'PUE', 'TLAX'] },
  minero: { name: 'Pueblo minero', from: 'town', points: 20, touch: 'hill', text: 'Un pueblo que toca cerro: las casas suben y aparece la mina.', donde: ['GTO', 'ZAC', 'GRO', 'HGO', 'SLP', 'CHIH', 'DGO', 'SON', 'MEX'] },
  milpa: { name: 'Milpa', from: 'field', points: 15, touch: 'town', by: 'tortilleria', text: 'Un campo que toca un pueblo (o junto a una tortillería).' },
  hortaliza: { name: 'Hortalizas', from: 'field', points: 15, touch: 'water', by: 'invernadero', text: 'Un campo que toca un canal (o junto a un invernadero).', donde: ['CDMX', 'MEX', 'PUE', 'GTO', 'SIN', 'SON', 'BC', 'MOR', 'TLAX', 'QRO'] },
  nopal: { name: 'Nopalera', from: 'field', points: 10, size: [8, 999], grows: true, text: 'Un campo de 8 losetas o más.', donde: ['CDMX', 'MEX', 'HGO', 'TLAX', 'ZAC', 'SLP', 'PUE', 'AGS', 'GTO', 'QRO'] },
  huerta: { name: 'Huerta', from: 'field', points: 15, touch: 'forest', text: 'Un campo que toca un bosque: árboles frutales en hileras.', donde: ['MICH', 'CHIH', 'PUE', 'VER', 'JAL', 'NL', 'COAH', 'MEX', 'MOR', 'NAY', 'COL'] },
  rancho: { name: 'Rancho', from: 'grass', points: 10, size: [9, 999], grows: true, text: 'Una pradera de 9 losetas o más.' },
  hacienda: { name: 'Hacienda', from: 'grass', points: 20, touch: ['field', 'town'], text: 'Una pradera que toca campo y pueblo: casco, capilla y chacuaco.', donde: ['CDMX', 'HGO', 'TLAX', 'PUE', 'YUC', 'CAMP', 'MOR', 'JAL', 'ZAC', 'GTO', 'QRO', 'SLP', 'AGS', 'MEX', 'MICH', 'OAX', 'DGO', 'CHIH', 'COAH', 'NL'] },
  monarca: { name: 'Santuario de la monarca', from: 'forest', points: 10, size: [6, 999], grows: true, text: 'Un bosque de 6 losetas o más: los oyameles se llenan de mariposas.', donde: ['MICH', 'MEX'] },
  niebla: { name: 'Bosque de niebla', from: 'forest', points: 15, touch: 'hill', text: 'Un bosque que toca cerro: bajan las nubes entre los árboles.', donde: ['VER', 'OAX', 'CHIS', 'HGO', 'PUE', 'TAMPS', 'SLP', 'QRO', 'GRO', 'JAL'] },
  chinampa: { name: 'Chinampa', from: 'water', points: 30, around: ['field', 2], text: 'Un canal junto a 2 losetas de campo o más.', donde: ['CDMX', 'MEX', 'TLAX', 'PUE'] },
  // Por OFICIO (28 nov): el oficio transforma sus 6 vecinas de cierto terreno (by: lo pide al lado, aunque no cumpla
  // lo demás; con touch es otra manera de lograrla) y, con 3 vecinas así, el oficio sube a su versión grande (oficio:
  // la evolución cambia el edificio por el suyo, que está en BUILDINGS con base = el oficio de antes). Las decide el jugador.
  cempasuchil: { name: 'Pradera en flor', from: 'grass', points: 10, by: 'apiario', text: 'Una pradera junto a un apiario: se llena de cempasúchil y abejas.' },
  lenieros: { name: 'Monte de leñeros', from: 'forest', points: 10, by: 'cabana', text: 'Un bosque junto a la cabaña del leñador: brechas, troncos y leña apilada.' },
  estanque: { name: 'Estanques de truchas', from: 'water', points: 10, by: 'truchas', text: 'Agua junto al criadero de truchas: estanques de piedra en hilera.' },
  muelleCanal: { name: 'Embarcadero', from: 'water', points: 10, by: 'lanchas', text: 'Agua junto a la renta de lanchas: muelle de madera con lanchas amarradas.' },
  lavadero: { name: 'Lavadero de canal', from: 'water', points: 10, by: 'lavaderos', text: 'Agua junto a los lavaderos: piedras de lavar en la orilla y ropa tendida.' },
  puestosCalle: { name: 'Calle de puestos', from: 'town', points: 10, by: 'tiendita', text: 'Un pueblo junto a la tiendita: la calle se llena de puestos con toldo.' },
  tortilleria2: { name: 'Molino de nixtamal', oficio: 'tortilleria', need: 'milpa', points: 20, text: 'Una tortillería con 3 milpas a su lado: ahora muele su propio maíz.' },
  invernadero2: { name: 'Vivero', oficio: 'invernadero', need: 'hortaliza', points: 20, text: 'Un invernadero con 3 hortalizas a su lado: crece a vivero con sus macetas.' },
  apiario2: { name: 'Meliponario', oficio: 'apiario', need: 'cempasuchil', points: 20, text: 'Un apiario con 3 praderas en flor a su lado: abejas meliponas en jobones.' },
  cabana2: { name: 'Aserradero', oficio: 'cabana', need: 'lenieros', points: 20, text: 'Una cabaña con 3 montes de leñeros a su lado: se vuelve aserradero.' },
  truchas2: { name: 'Truchería con fonda', oficio: 'truchas', need: 'estanque', points: 20, text: 'Un criadero con 3 estanques a su lado: abre su fonda.' },
  lanchas2: { name: 'Muelle de trajineras', oficio: 'lanchas', need: 'muelleCanal', points: 20, text: 'Una renta de lanchas con 3 embarcaderos a su lado: llegan las trajineras.' },
  lavaderos2: { name: 'Lavadero público', oficio: 'lavaderos', need: 'lavadero', points: 20, text: 'Unos lavaderos con 3 lavaderos de canal a su lado: techo, fuente y pilas.' },
  tiendita2: { name: 'Miscelánea', oficio: 'tiendita', need: 'puestosCalle', points: 20, text: 'Una tiendita con 3 calles de puestos a su lado: se vuelve miscelánea.' },
  taqueria2: { name: 'Taquería famosa', oficio: 'taqueria', need: 'pieza', points: 20, text: 'Una taquería con 3 piezas de la colección a su lado: hay fila para entrar.' },
  lago: { name: 'Lago', from: 'water', points: 10, size: [6, 999], grows: true, text: 'Agua de 6 losetas o más: canoas de pescadores, redes y tular.', donde: ['MICH', 'JAL', 'MEX', 'NAY', 'CHIS', 'COAH', 'GTO', 'HGO', 'VER', 'TAB', 'CAMP', 'SLP'] },
  // Costa (29 nov, Veracruz): el mar es fijo (COSTAS); llegar a él abre estas. La de palapas sale sin mar.
  puerto: { name: 'Puerto', from: 'town', points: 25, touch: 'sea', text: 'Un pueblo que toca el mar: muelle de tablas, lanchas de colores y palapas.', donde: COSTEROS },
  tortugas: { name: 'Campamento tortuguero', from: 'beach', points: 15, touch: 'sea', text: 'Una playa que toca el mar: nidos con estaca y tortuguitas rumbo al agua.', donde: COSTEROS },
  manglar: { name: 'Manglar', from: 'water', points: 15, touch: 'sea', text: 'Un canal que llega al mar: mangles con raíces en arco dentro del agua.', donde: COSTEROS },
  // Selva (29 nov, Yucatán)
  cenote: { name: 'Cenote', from: 'jungle', points: 15, touch: 'water', text: 'Una selva que toca agua: se abre un cenote redondo con lianas y agua turquesa.', donde: ['YUC', 'QROO', 'CAMP'] },
  selvaalta: { name: 'Selva alta', from: 'jungle', points: 10, size: [6, 999], grows: true, text: 'Una selva de 6 losetas o más: la ceiba gigante, guacamayas y monos.', donde: ['CHIS', 'TAB', 'CAMP', 'QROO', 'SLP', 'OAX', 'GRO', 'NAY', 'COL', 'MOR'] },
  // Desierto (29 nov, el norte)
  dunas: { name: 'Dunas', from: 'desert', points: 10, size: [5, 999], grows: true, text: 'Un desierto de 5 losetas o más: la arena se levanta en dunas.', donde: ['SON', 'CHIH', 'COAH', 'BC', 'BCS', 'DGO', 'ZAC', 'SLP', 'NL', 'SIN'] },
  canon: { name: 'Cañón', from: 'desert', points: 15, touch: 'water', text: 'Un desierto que toca agua: el río corta la roca en un cañón.', donde: ['CHIH', 'SON', 'COAH', 'DGO', 'NL', 'BC', 'BCS', 'ZAC', 'SLP', 'OAX', 'PUE', 'HGO', 'QRO', 'GTO', 'AGS', 'SIN'] },
  palapas: { name: 'Playa de palapas', from: 'beach', points: 10, size: [5, 999], grows: true, text: 'Una playa de 5 losetas o más: palapas, hamacas y sombrillas.', donde: COSTEROS },
};
// lo que pide tocar una evolución (lista; vacía si no es de tocar)
export const touchOf = E => E.touch ? [].concat(E.touch) : [];
export const OFICIO_NEED = 3; // vecinas transformadas que sube un oficio
// oficio de base de un edificio (la versión grande sigue siendo ese oficio para lo que transforma)
export const oficioBase = type => BUILDINGS[type]?.base || type;
// las evoluciones que se hacen junto a un oficio (by) y la que sube al oficio
export const evosBy = type => Object.keys(EVOLUTIONS).filter(k => EVOLUTIONS[k].by === oficioBase(type));
export const oficioUp = type => Object.keys(EVOLUTIONS).find(k => EVOLUTIONS[k].oficio === type) || null;
// las evoluciones que salen en un estado (las de su regla; si no tiene, las del banco con ese estado en donde)
export const evolutionsOf = state => STATE_RULES[state]?.evolutions || Object.keys(EVOLUTIONS).filter(k => !EVOLUTIONS[k].donde || EVOLUTIONS[k].donde.includes(state));

// Encargos: algunas losetas de la mano traen uno («Pueblo 14+»). Al ponerla, el grupo de ese terreno donde
// quedó tiene que juntar ese número de UNIONES: orillas de ese terreno que coinciden entre dos losetas del
// grupo (si pones una loseta que se une con 2 líneas, baja 2); al lograrlo da losetas y puntos.
export const QUEST_TERRAINS = { grass: 'Pradera', forest: 'Bosque', field: 'Campo', water: 'Canal', town: 'Pueblo', beach: 'Playa', jungle: 'Selva', desert: 'Desierto' };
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
  // Veracruz (29 nov): costa y trópico. El mar (sea) es el de la costa fija: cuenta si llega hasta allá.
  beneficioCafe: { name: 'Beneficio de café', rules: [{ t: 'forest', per: 3 }, { t: 'grass', per: 2 }], text: '+3 por cada orilla de bosque y +2 por pradera alrededor' },
  trapiche: { name: 'Trapiche', rules: [{ t: 'field', per: 3 }, { touch: 'forest', flat: 10 }], text: '+3 por cada orilla de campo alrededor, +10 si toca bosque' },
  muelle: { name: 'Muelle de pescadores', rules: [{ t: 'sea', per: 2, r: 2 }, { t: 'beach', per: 2 }], text: '+2 por cada orilla de mar a dos losetas, +2 por playa alrededor' },
  cocos: { name: 'Puesto de cocos', rules: [{ t: 'beach', per: 4 }], text: '+4 por cada orilla de playa alrededor' },
  palapaRest: { name: 'Palapa restaurante', rules: [{ t: 'beach', per: 3 }, { t: 'town', per: 2 }], text: '+3 por playa y +2 por pueblo alrededor' },
  // Yucatán (29 nov, reglas tentativas): selva
  chozaMaya: { name: 'Casa maya', rules: [{ t: 'jungle', per: 3 }, { t: 'town', per: 3 }], text: '+3 por cada orilla de selva y de pueblo alrededor' },
  meliponario: { name: 'Meliponario', rules: [{ t: 'jungle', per: 3 }, { t: 'grass', per: 2 }], text: '+3 por selva y +2 por pradera alrededor' },
  torreAves: { name: 'Torre de aves', rules: [{ t: 'jungle', per: 2, r: 2 }], text: '+2 por cada orilla de selva a dos losetas' },
  salinera: { name: 'Salinera', rules: [{ t: 'beach', per: 3 }, { t: 'sea', per: 3 }], text: '+3 por playa y +3 por mar alrededor' },
  // versiones grandes (se ganan evolucionando el oficio, no llegan a la mano): lo de antes y +8 por cada vecina transformada
  tortilleria2: { name: 'Molino de nixtamal', base: 'tortilleria', rules: [{ t: 'field', per: 3 }, { t: 'town', per: 3 }, { up: 'milpa', per: 8 }], text: '+3 por cultivo y pueblo alrededor, +8 por cada milpa vecina' },
  invernadero2: { name: 'Vivero', base: 'invernadero', rules: [{ t: 'field', per: 3 }, { touch: 'water', flat: 12 }, { up: 'hortaliza', per: 8 }], text: '+3 por cultivo alrededor, +12 si toca agua, +8 por cada hortaliza vecina' },
  lanchas2: { name: 'Muelle de trajineras', base: 'lanchas', rules: [{ t: 'water', per: 3, r: 2 }, { up: 'muelleCanal', per: 8 }], text: '+3 por agua a dos losetas, +8 por cada embarcadero vecino' },
  lavaderos2: { name: 'Lavadero público', base: 'lavaderos', rules: [{ t: 'water', per: 3 }, { t: 'town', per: 3 }, { up: 'lavadero', per: 8 }], text: '+3 por agua y pueblo alrededor, +8 por cada lavadero de canal vecino' },
  cabana2: { name: 'Aserradero', base: 'cabana', rules: [{ t: 'forest', per: 4 }, { up: 'lenieros', per: 8 }], text: '+4 por bosque alrededor, +8 por cada monte de leñeros vecino' },
  truchas2: { name: 'Truchería con fonda', base: 'truchas', rules: [{ t: 'forest', per: 3 }, { t: 'water', per: 4 }, { up: 'estanque', per: 8 }], text: '+3 por bosque y +4 por agua alrededor, +8 por cada estanque vecino' },
  tiendita2: { name: 'Miscelánea', base: 'tiendita', rules: [{ t: 'town', per: 4 }, { up: 'puestosCalle', per: 8 }], text: '+4 por pueblo alrededor, +8 por cada calle de puestos vecina' },
  taqueria2: { name: 'Taquería famosa', base: 'taqueria', rules: [{ flat: 15 }, { bld: 20 }], text: '+15, y +20 por cada pieza de la colección vecina' },
  apiario2: { name: 'Meliponario', base: 'apiario', rules: [{ t: 'grass', per: 3 }, { t: 'forest', per: 3 }, { up: 'cempasuchil', per: 8 }], text: '+3 por pradera y bosque alrededor, +8 por cada pradera en flor vecina' },
};
export const BUILDING_TYPES = Object.keys(BUILDINGS).filter(k => !BUILDINGS[k].base);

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
  // Veracruz (29 nov, reglas tentativas)
  vainilla: { edges: A6('forest'), rules: [{ t: 'forest', per: 2 }, { t: 'field', per: 2 }], text: '+2 por cada orilla de bosque y de campo alrededor' },
  beneficio: { edges: A6('forest'), rules: [{ t: 'forest', per: 2 }, { up: 'huerta', per: 10 }], text: '+2 por bosque alrededor, +10 por cada huerta vecina' },
  fandango: { edges: A6('town'), rules: [{ flat: 10 }, { t: 'town', per: 2 }], text: '+10, y +2 por cada orilla de pueblo alrededor' },
  pesca: { edges: ['water', 'water', 'beach', 'beach', 'town', 'beach'], rules: [{ t: 'water', per: 2 }, { t: 'sea', per: 2, r: 2 }], text: '+2 por agua alrededor, +2 por mar a dos losetas' },
  cebu: { edges: A6('grass'), rules: [{ t: 'grass', per: 2 }, { up: 'rancho', per: 10 }], text: '+2 por pradera alrededor, +10 por cada rancho vecino' },
  naranjal: { edges: A6('field'), rules: [{ t: 'field', per: 2 }, { up: 'huerta', per: 10 }], text: '+2 por campo alrededor, +10 por cada huerta vecina' },
  // Yucatán (29 nov, reglas tentativas)
  henequen: { edges: A6('field'), rules: [{ t: 'field', per: 2 }, { up: 'hacienda', per: 10 }], text: '+2 por campo alrededor, +10 por cada hacienda vecina' },
  meliponas: { edges: A6('jungle'), rules: [{ t: 'jungle', per: 2 }, { t: 'grass', per: 2 }], text: '+2 por cada orilla de selva y de pradera alrededor' },
  hamacas: { edges: A6('town'), rules: [{ flat: 10 }, { t: 'town', per: 2 }], text: '+10, y +2 por cada orilla de pueblo alrededor' },
  solar: { edges: A6('jungle'), rules: [{ t: 'jungle', per: 2 }, { t: 'town', per: 2 }], text: '+2 por cada orilla de selva y de pueblo alrededor' },
  cochinita: { edges: A6('town'), rules: [{ flat: 8 }, { link: ['hamacas', 'solar'], per: 10 }], text: '+8, y +10 por cada taller de hamacas o solar maya vecino' },
  habanero: { edges: A6('field'), rules: [{ t: 'field', per: 2 }, { up: 'milpa', per: 10 }], text: '+2 por campo alrededor, +10 por cada milpa vecina' },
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
  // Veracruz (29 nov, reglas tentativas)
  tajin: { edges: A6('forest'), rules: [{ flat: 50 }, { t: 'forest', per: 2 }], text: '+50, y +2 por cada orilla de bosque alrededor' },
  voladores: { edges: A6('town'), rules: [{ flat: 40 }, { link: ['fandango', 'vainilla'], per: 15 }], text: '+40, y +15 por cada fandango o vainilla vecina' },
  orizaba: { edges: A6('forest'), rules: [{ flat: 50 }, { t: 'forest', per: 3, r: 2 }], text: '+50, y +3 por cada orilla de bosque a dos losetas' },
  ulua: { edges: W6, rules: [{ flat: 40 }, { t: 'sea', per: 3, r: 2 }], text: '+40, y +3 por cada orilla de mar a dos losetas' },
  malecon: { edges: A6('town'), rules: [{ flat: 40 }, { t: 'beach', per: 3 }], text: '+40, y +3 por cada orilla de playa alrededor' },
  xalapa: { edges: A6('town'), rules: [{ flat: 50 }, { bld: 12 }], text: '+50, y +12 por cada pieza de la colección vecina' },
  cempoala: { edges: A6('grass'), rules: [{ flat: 40 }, { t: 'grass', per: 3 }], text: '+40, y +3 por cada orilla de pradera alrededor' },
  texolo: { edges: A6('forest'), rules: [{ flat: 40 }, { t: 'water', per: 3 }, { t: 'forest', per: 2 }], text: '+40, +3 por agua y +2 por bosque alrededor' },
  tlacotalpan: { edges: A6('town'), rules: [{ flat: 40 }, { t: 'water', per: 3 }], text: '+40, y +3 por cada orilla de agua alrededor' },
  eyipantla: { edges: A6('forest'), rules: [{ flat: 40 }, { t: 'water', per: 3, r: 2 }], text: '+40, y +3 por cada orilla de agua a dos losetas' },
  catemaco: { edges: W6, rules: [{ t: 'water', per: 4 }, { t: 'forest', per: 2 }], text: '+4 por agua y +2 por bosque alrededor' },
  coatepec: { edges: A6('town'), rules: [{ flat: 40 }, { link: ['beneficio'], per: 15 }, { t: 'forest', per: 2 }], text: '+40, +15 por beneficio de café vecino y +2 por bosque' },
  cofre: { edges: A6('forest'), rules: [{ flat: 40 }, { t: 'forest', per: 3 }], text: '+40, y +3 por cada orilla de bosque alrededor' },
  teleferico: { edges: A6('town'), rules: [{ flat: 50 }, { t: 'town', per: 2 }], text: '+50, y +2 por cada orilla de pueblo alrededor' },
  danzon: { edges: A6('town'), rules: [{ flat: 40 }, { link: ['fandango'], per: 15 }, { t: 'town', per: 2 }], text: '+40, +15 por fandango vecino y +2 por pueblo' },
  // Yucatán (29 nov, reglas tentativas)
  chichen: { edges: A6('jungle'), rules: [{ flat: 50 }, { t: 'jungle', per: 2 }], text: '+50, y +2 por cada orilla de selva alrededor' },
  ikkil: { edges: A6('jungle'), rules: [{ flat: 40 }, { t: 'water', per: 3 }, { t: 'jungle', per: 2 }], text: '+40, +3 por agua y +2 por selva alrededor' },
  uxmal: { edges: A6('jungle'), rules: [{ flat: 50 }, { t: 'grass', per: 2 }], text: '+50, y +2 por cada orilla de pradera alrededor' },
  izamal: { edges: A6('town'), rules: [{ flat: 40 }, { t: 'town', per: 3 }], text: '+40, y +3 por cada orilla de pueblo alrededor' },
  montejo: { edges: A6('town'), rules: [{ flat: 40 }, { t: 'town', per: 2 }, { bld: 6 }], text: '+40, +2 por pueblo y +6 por pieza de la colección vecina' },
  merida: { edges: A6('town'), rules: [{ flat: 50 }, { bld: 12 }], text: '+50, y +12 por cada pieza de la colección vecina' },
  celestun: { edges: W6, rules: [{ flat: 40 }, { t: 'water', per: 3 }], text: '+40, y +3 por cada orilla de agua alrededor' },
  coloradas: { edges: A6('beach'), rules: [{ flat: 40 }, { t: 'sea', per: 3, r: 2 }], text: '+40, y +3 por cada orilla de mar a dos losetas' },
  muelleProgreso: { edges: A6('town'), rules: [{ flat: 40 }, { t: 'beach', per: 3 }], text: '+40, y +3 por cada orilla de playa alrededor' },
  valladolid: { edges: A6('town'), rules: [{ flat: 40 }, { link: ['hamacas', 'cochinita'], per: 15 }], text: '+40, y +15 por cada taller de hamacas o cochinita vecina' },
  ekbalam: { edges: A6('jungle'), rules: [{ flat: 40 }, { t: 'jungle', per: 3, r: 2 }], text: '+40, y +3 por cada orilla de selva a dos losetas' },
  caracol: { edges: A6('jungle'), rules: [{ flat: 50 }, { t: 'grass', per: 2 }], text: '+50, y +2 por cada orilla de pradera alrededor' },
  dzibilchaltun: { edges: A6('jungle'), rules: [{ flat: 40 }, { t: 'water', per: 3 }], text: '+40, y +3 por cada orilla de agua alrededor' },
  loltun: { edges: A6('jungle'), rules: [{ flat: 40 }, { t: 'jungle', per: 3 }], text: '+40, y +3 por cada orilla de selva alrededor' },
  cuzama: { edges: A6('field'), rules: [{ flat: 40 }, { link: ['henequen'], per: 15 }, { t: 'field', per: 2 }], text: '+40, +15 por henequenal vecino y +2 por campo' },
};
// rincones y joyas: piezas que son la loseta
export const PIECES = { ...RINCONES, ...JOYAS };
// Piezas grandes (26 nov): la huella en celdas (q, r) desde el ancla. Joyas de 7 (flor) y rincones de 3
// (triángulo). Ocupan todas sus celdas. Sus orillas de afuera traen TRAMOS FIJOS de terreno (27 nov, opción B
// elegida por el usuario; antes eran neutrales): la orilla que mira a la dirección k lleva SIDES[k] (girado con
// la pieza) y cuenta como cualquier loseta: coincidencias, grupos y encargos. Por dentro, 'x'. El grupo cruza la
// pieza de un tramo a otro del mismo terreno (ver area). Las que no traen huella son de una loseta, como antes.
export const FLOWER = [[0, 0], [1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
export const TRI = [[0, 0], [1, 0], [0, 1]];
for (const id of Object.keys(JOYAS)) JOYAS[id].cells = FLOWER; // todas las joyas de CDMX: 7
for (const id of ['calle', 'vecindad', 'avenida', 'glorieta', 'tianguis', 'pulqueria', 'jardin', 'metro', 'mercadoFlores', 'trajinera', 'kiosko', 'mercado',
  'vainilla', 'beneficio', 'fandango', 'pesca', 'cebu', 'naranjal', 'henequen', 'meliponas', 'hamacas', 'solar', 'cochinita', 'habanero']) RINCONES[id].cells = TRI; // y los de Veracruz (29 nov) // rincones de CDMX: 3 (el kiosko también, 28 nov)
const NONE6 = A6('x'); // orillas de una pieza grande por dentro: ningún terreno
// tramos de cada pieza grande: el terreno de su lado k (en su marco, sin girar). Sin entrada: sus edges; las joyas
// de pueblo, pueblo con dos tramos de pradera (jardines) para que no sea todo igual.
const TP = ['town', 'town', 'grass', 'town', 'town', 'grass'];
const SIDES = {
  castillo: ['forest', 'forest', 'grass', 'forest', 'forest', 'grass'],
  antropologia: ['forest', 'forest', 'forest', 'town', 'town', 'town'],
  xochimilco: ['water', 'field', 'water', 'field', 'water', 'field'],
  hemiciclo: ['grass', 'grass', 'town', 'grass', 'grass', 'town'],
  lagoChapultepec: ['forest', 'forest', 'water', 'forest', 'forest', 'water'],
  casaazul: ['grass', 'grass', 'grass', 'town', 'town', 'town'],
  coyotes: ['grass', 'grass', 'grass', 'town', 'town', 'town'],
  cu: ['grass', 'grass', 'forest', 'grass', 'grass', 'forest'],
  cuicuilco: ['grass', 'forest', 'grass', 'grass', 'forest', 'grass'],
  morisco: ['town', 'town', 'town', 'grass', 'grass', 'grass'],
  munecas: ['water', 'water', 'water', 'forest', 'forest', 'forest'],
  templo: ['town', 'town', 'water', 'town', 'town', 'water'],
  jardin: ['grass', 'town', 'grass', 'grass', 'town', 'grass'],
  // Veracruz
  vainilla: ['forest', 'forest', 'field', 'forest', 'forest', 'field'],
  beneficio: ['forest', 'forest', 'grass', 'forest', 'forest', 'grass'],
  cebu: ['grass', 'grass', 'grass', 'field', 'grass', 'grass'],
  naranjal: ['field', 'field', 'grass', 'field', 'field', 'forest'],
  tajin: ['forest', 'forest', 'grass', 'forest', 'forest', 'grass'],
  orizaba: ['forest', 'forest', 'grass', 'forest', 'forest', 'grass'],
  ulua: ['water', 'water', 'beach', 'water', 'water', 'beach'],
  malecon: ['town', 'town', 'town', 'beach', 'beach', 'beach'],
  xalapa: ['grass', 'grass', 'town', 'grass', 'grass', 'town'],
  cempoala: ['grass', 'forest', 'grass', 'grass', 'forest', 'grass'],
  texolo: ['forest', 'forest', 'water', 'forest', 'forest', 'water'],
  tlacotalpan: ['water', 'water', 'town', 'town', 'town', 'town'],
  eyipantla: ['forest', 'water', 'forest', 'forest', 'water', 'forest'],
  catemaco: ['water', 'water', 'water', 'forest', 'forest', 'forest'],
  coatepec: ['town', 'town', 'forest', 'forest', 'forest', 'town'],
  cofre: ['forest', 'forest', 'forest', 'grass', 'forest', 'forest'],
  // Yucatán
  henequen: ['field', 'field', 'grass', 'field', 'field', 'grass'],
  meliponas: ['jungle', 'jungle', 'grass', 'jungle', 'jungle', 'grass'],
  solar: ['jungle', 'jungle', 'jungle', 'town', 'town', 'town'],
  habanero: ['field', 'field', 'jungle', 'field', 'field', 'town'],
  chichen: ['jungle', 'jungle', 'grass', 'jungle', 'jungle', 'grass'],
  ikkil: ['jungle', 'jungle', 'water', 'jungle', 'jungle', 'jungle'],
  uxmal: ['jungle', 'grass', 'jungle', 'jungle', 'grass', 'jungle'],
  celestun: ['water', 'water', 'water', 'beach', 'beach', 'water'],
  coloradas: ['beach', 'beach', 'water', 'beach', 'beach', 'beach'],
  muelleProgreso: ['town', 'town', 'town', 'beach', 'beach', 'beach'],
  ekbalam: ['jungle', 'jungle', 'jungle', 'grass', 'jungle', 'jungle'],
  caracol: ['jungle', 'grass', 'jungle', 'grass', 'jungle', 'grass'],
  dzibilchaltun: ['jungle', 'jungle', 'water', 'jungle', 'jungle', 'grass'],
  cuzama: ['field', 'field', 'jungle', 'field', 'field', 'jungle'],
};
export const pieceSides = id => SIDES[id] || (JOYAS[id] && PIECES[id].edges.every(e => e === 'town') ? TP : PIECES[id]?.edges || A6('x'));
// para los modelos grandes: nb(q, r, e) → el terreno del tramo que mira a esa vecina (e = orilla de la vecina hacia la pieza)
export const sidesNb = id => { const s = pieceSides(id); return (q, r, e) => TERRAINS.includes(s[(e + 3) % 6]) ? s[(e + 3) % 6] : null; };
// orillas de cada celda de una pieza grande puesta en (q, r) con giro rot: Map clave → edges
export function pieceEdges(id, q, r, rot = 0) {
  const cs = pieceCells(id, q, r, rot), own = new Set(cs.map(c => key(c.q, c.r))), sw = rotateEdges(pieceSides(id), rot);
  return new Map(cs.map(c => [key(c.q, c.r), DIRS.map(([dq, dr], k) => own.has(key(c.q + dq, c.r + dr)) ? 'x' : sw[k])]));
}
// gira una celda n sextos (igual que rotateEdges: la dirección i pasa a i + n)
const rotCell = ([q, r], n) => { for (let i = 0; i < ((n % 6) + 6) % 6; i++) [q, r] = [-r, q + r]; return [q, r]; };
export const isMulti = id => (PIECES[id]?.cells?.length || 1) > 1;
export const pieceCells = (id, q, r, rot = 0) => (PIECES[id]?.cells || [[0, 0]]).map(c => { const [dq, dr] = rotCell(c, rot); return { q: q + dq, r: r + dr }; });
// JOYA_TILES: losetas que da conectar una joya (para que valga la pena ir por ella)
// JOYA_MAX: joyas por isla (27 nov: salían ~10 en islas largas); JOYA_GAP: losetas libres mínimas entre dos joyas
// JOYA_DIST: la primera, a 7 del cuerpo de la isla; cada una +1 (28 nov; 6 se sentía cerca). JOYA_MIN: ninguna loseta más cerca que eso.
export const JOYA_TILES = 5, JOYA_AT = 8, JOYA_EVERY = 16, JOYA_DIST = 7, JOYA_MIN = 3, JOYA_NEAR = 2, SHOW_NEAR = 5, JOYA_MAX = 4, JOYA_GAP = 4;
// 29 nov (intermedio, pedido del usuario: costaba encontrarlas): las casillas de una joya escondida se ven desde
// JOYA_SHOW; parajes, sierras y costa siguen a SHOW_NEAR
export const JOYA_SHOW = 7;
// hacia dónde sale cada joya (grados, 0 = atrás de la isla): enfrente de la anterior, luego a los lados…
const JOYA_SIDES = [0, 180, 90, 270, 45, 225, 135, 315];
export const hexDist = (a, b) => (Math.abs(a.q - b.q) + Math.abs(a.r - b.r) + Math.abs(a.q + a.r - b.q - b.r)) / 2;

// Topes por isla: oficios que se ganan con puntos y rincones que se ganan con encargos.
export const MAX_OFICIOS = 10, MAX_RINCONES = 5;
// Oficios: se ganan con puntos. El primero a OFICIO_FIRST; cada salto es OFICIO_STEP más grande que el anterior
// (150, 400, 750, 1200, 1750, 2400…).
export const OFICIO_FIRST = 150, OFICIO_STEP = 100;
export const oficioAt = n => n < 0 ? 0 : (n + 1) * OFICIO_FIRST + OFICIO_STEP * n * (n + 1) / 2;

// Retos de la isla, en TANDAS: cada isla saca una tanda de RETOS_N retos del banco (uno de evolución, uno de grupo y
// uno de juego), con su propia semilla (no cambian el mazo). Cada reto cumplido da RETO_POINTS; al cumplir los
// RETOS_N de la tanda se gana una ESTRELLA DE RETO (cuenta para abrir joyas) y sale otra tanda más difícil en la
// misma isla. Lo que no se cumple se pierde al terminar la isla.
// need: [mín, máx] (sale al azar) y step = cuánto sube por cada tanda ya hecha.
// kind 'count' = se cuenta desde que empieza la tanda («Haz 2 milpas» en la tanda 2 pide 2 nuevas);
// kind 'abs' = tamaño de lo que ya hay (si ya se tiene, pide más que lo que hay).
export const RETO_POINTS = 40, RETOS_N = 3;
const upCount = (g, kind) => [...g.tiles.values()].filter(t => t.upgrade === kind && !t.paraje).length;
// grupos que evolucionan juntos (villa, ciudad…): uno por grupo
const upGroups = (g, kind) => { const seen = new Set(); let n = 0; for (const t of g.tiles.values()) if (t.upgrade === kind && !seen.has(key(t.q, t.r))) { n++; for (const c of g.area(t, EVOLUTIONS[kind].from).tiles) if (c.upgrade === kind) seen.add(key(c.q, c.r)); } return n; };
// el grupo evolucionado más grande (villa, ciudad, nopalera) en losetas
const upBiggest = (g, kind) => { let best = 0; const seen = new Set(); for (const t of g.tiles.values()) if (t.upgrade === kind && !seen.has(key(t.q, t.r))) { const a = g.area(t, EVOLUTIONS[kind].from); a.tiles.forEach(c => seen.add(key(c.q, c.r))); best = Math.max(best, a.size); } return best; };
const groupsOf = (g, terr) => { const out = []; const seen = new Set(); for (const t of g.tiles.values()) if (!t.ghost && !t.fixed && !t.wild && !seen.has(key(t.q, t.r)) && t.edges.includes(terr)) { const a = g.area(t, terr); a.tiles.forEach(c => seen.add(key(c.q, c.r))); out.push(a.size); } return out; };
const biggest = (g, terr) => Math.max(0, ...groupsOf(g, terr));
const nGroups = (g, terr, min) => groupsOf(g, terr).filter(n => n >= min).length;
const has = kind => o => o.evos.includes(kind);
export const RETOS = {
  evo: [
    { id: 'chinampas', kind: 'count', need: [1, 2], step: 1, text: n => n === 1 ? 'Haz una chinampa' : `Haz ${n} chinampas`, have: g => upCount(g, 'chinampa'), when: has('chinampa') },
    { id: 'milpas', kind: 'count', need: [2, 3], step: 2, text: n => `Haz ${n} milpas`, have: g => upCount(g, 'milpa'), when: has('milpa') },
    { id: 'hortalizas', kind: 'count', need: [1, 2], step: 2, text: n => `Haz ${n} hortalizas`, have: g => upCount(g, 'hortaliza'), when: has('hortaliza') },
    { id: 'villas', kind: 'count', need: [1, 1], step: 1, text: n => n === 1 ? 'Haz una villa' : `Haz ${n} villas`, have: g => upGroups(g, 'villa'), when: has('villa') },
    { id: 'ciudad', kind: 'count', need: [1, 1], step: 1, text: n => n === 1 ? 'Haz una ciudad' : `Haz ${n} ciudades`, have: g => upGroups(g, 'city'), when: has('city') },
    { id: 'nopalera', kind: 'count', need: [1, 1], step: 1, text: n => n === 1 ? 'Haz una nopalera' : `Haz ${n} nopaleras`, have: g => upGroups(g, 'nopal'), when: has('nopal') },
    { id: 'rancho', kind: 'count', need: [1, 1], step: 1, text: n => n === 1 ? 'Haz un rancho' : `Haz ${n} ranchos`, have: g => upGroups(g, 'rancho'), when: has('rancho') },
    { id: 'barrios', kind: 'count', need: [1, 2], step: 1, text: n => n === 1 ? 'Haz un barrio' : `Haz ${n} barrios`, have: g => upGroups(g, 'barrio'), when: has('barrio') },
    { id: 'haciendas', kind: 'count', need: [1, 1], step: 1, text: n => n === 1 ? 'Haz una hacienda' : `Haz ${n} haciendas`, have: g => upCount(g, 'hacienda'), when: has('hacienda') },
    { id: 'huertas', kind: 'count', need: [1, 2], step: 1, text: n => n === 1 ? 'Haz una huerta' : `Haz ${n} huertas`, have: g => upCount(g, 'huerta'), when: has('huerta') },
    { id: 'faldas', kind: 'count', need: [1, 2], step: 1, text: n => n === 1 ? 'Haz un pueblo del volcán' : `Haz ${n} pueblos del volcán`, have: g => upCount(g, 'faldas'), when: has('faldas') },
    { id: 'mineros', kind: 'count', need: [1, 2], step: 1, text: n => n === 1 ? 'Haz un pueblo minero' : `Haz ${n} pueblos mineros`, have: g => upCount(g, 'minero'), when: has('minero') },
    { id: 'nieblas', kind: 'count', need: [1, 2], step: 1, text: n => n === 1 ? 'Haz un bosque de niebla' : `Haz ${n} bosques de niebla`, have: g => upCount(g, 'niebla'), when: has('niebla') },
    { id: 'monarca', kind: 'count', need: [1, 1], step: 1, text: n => n === 1 ? 'Haz un santuario de la monarca' : `Haz ${n} santuarios de la monarca`, have: g => upGroups(g, 'monarca'), when: has('monarca') },
    { id: 'lago', kind: 'count', need: [1, 1], step: 1, text: n => n === 1 ? 'Haz un lago' : `Haz ${n} lagos`, have: g => upGroups(g, 'lago'), when: has('lago') },
    { id: 'puertos', kind: 'count', need: [1, 1], step: 1, text: n => n === 1 ? 'Haz un puerto' : `Haz ${n} puertos`, have: g => upCount(g, 'puerto'), when: has('puerto') },
    { id: 'tortugas', kind: 'count', need: [1, 2], step: 1, text: n => n === 1 ? 'Haz un campamento tortuguero' : `Haz ${n} campamentos tortugueros`, have: g => upCount(g, 'tortugas'), when: has('tortugas') },
    { id: 'manglares', kind: 'count', need: [1, 1], step: 1, text: n => n === 1 ? 'Haz un manglar' : `Haz ${n} manglares`, have: g => upCount(g, 'manglar'), when: has('manglar') },
    { id: 'palapas', kind: 'count', need: [1, 1], step: 1, text: n => n === 1 ? 'Haz una playa de palapas' : `Haz ${n} playas de palapas`, have: g => upGroups(g, 'palapas'), when: has('palapas') },
    { id: 'selvaAlta', kind: 'count', need: [1, 1], step: 1, text: n => n === 1 ? 'Haz una selva alta' : `Haz ${n} selvas altas`, have: g => upGroups(g, 'selvaalta'), when: has('selvaalta') },
    { id: 'dunas', kind: 'count', need: [1, 1], step: 1, text: n => n === 1 ? 'Haz unas dunas' : `Haz ${n} dunas`, have: g => upGroups(g, 'dunas'), when: has('dunas') },
    { id: 'canones', kind: 'count', need: [1, 2], step: 1, text: n => n === 1 ? 'Haz un cañón' : `Haz ${n} cañones`, have: g => upCount(g, 'canon'), when: has('canon') },
    { id: 'cenotes', kind: 'count', need: [1, 2], step: 1, text: n => n === 1 ? 'Haz un cenote' : `Haz ${n} cenotes`, have: g => upCount(g, 'cenote'), when: has('cenote') },
    { id: 'oficioSube', kind: 'count', need: [1, 1], step: 1, text: n => n === 1 ? 'Sube un oficio a su versión grande' : `Sube ${n} oficios a su versión grande`, have: g => [...g.tiles.values()].filter(t => BUILDINGS[t.building]?.base).length, when: o => o.evos.some(k => EVOLUTIONS[k]?.oficio) },
    { id: 'porOficio', kind: 'count', need: [2, 3], step: 2, text: n => `Transforma ${n} losetas con oficios`, have: g => [...g.tiles.values()].filter(t => EVOLUTIONS[t.upgrade]?.by && !EVOLUTIONS[t.upgrade]?.touch).length, when: o => o.evos.some(k => EVOLUTIONS[k]?.by && !EVOLUTIONS[k]?.touch) },
    { id: 'evoluciones', kind: 'count', need: [5, 6], step: 4, text: n => `Evoluciona ${n} losetas`, have: g => g.evolved },
    { id: 'villaGrande', kind: 'abs', need: [7, 8], step: 1, text: n => `Una villa de ${n} losetas`, have: g => upBiggest(g, 'villa'), when: has('villa') },
    { id: 'ciudadGrande', kind: 'abs', need: [10, 11], step: 2, text: n => `Una ciudad de ${n} losetas`, have: g => upBiggest(g, 'city'), when: has('city') },
    { id: 'nopalGrande', kind: 'abs', need: [8, 9], step: 2, text: n => `Una nopalera de ${n} losetas`, have: g => upBiggest(g, 'nopal'), when: has('nopal') },
    { id: 'mezclas', kind: 'count', need: [3, 4], step: 2, text: n => `Haz ${n} mezclas (milpa, hortaliza o chinampa)`, have: g => upCount(g, 'milpa') + upCount(g, 'hortaliza') + upCount(g, 'chinampa'), when: has('milpa') },
  ],
  grupo: [
    { id: 'bosque', kind: 'abs', need: [7, 9], step: 3, text: n => `Un bosque de ${n} losetas`, have: g => biggest(g, 'forest'), when: o => o.t?.forest },
    { id: 'pradera', kind: 'abs', need: [7, 9], step: 3, text: n => `Una pradera de ${n} losetas`, have: g => biggest(g, 'grass') },
    { id: 'canal', kind: 'abs', need: [6, 7], step: 2, text: n => `Un canal de ${n} losetas`, have: g => biggest(g, 'water') },
    { id: 'campo', kind: 'abs', need: [6, 8], step: 3, text: n => `Un campo de ${n} losetas`, have: g => biggest(g, 'field') },
    { id: 'pueblo', kind: 'abs', need: [7, 9], step: 2, text: n => `Un pueblo de ${n} losetas`, have: g => biggest(g, 'town') },
    { id: 'playa', kind: 'abs', need: [5, 7], step: 2, text: n => `Una playa de ${n} losetas`, have: g => biggest(g, 'beach'), when: o => o.beach },
    { id: 'playas', kind: 'abs', need: [2, 2], step: 1, text: n => `${n} playas de 3 losetas o más`, have: g => nGroups(g, 'beach', 3), when: o => o.beach },
    { id: 'bosques', kind: 'abs', need: [2, 2], step: 1, text: n => `${n} bosques de 4 losetas o más`, have: g => nGroups(g, 'forest', 4), when: o => o.t?.forest },
    { id: 'praderas', kind: 'abs', need: [2, 2], step: 1, text: n => `${n} praderas de 4 losetas o más`, have: g => nGroups(g, 'grass', 4) },
    { id: 'campos', kind: 'abs', need: [2, 2], step: 1, text: n => `${n} campos de 3 losetas o más`, have: g => nGroups(g, 'field', 3) },
    { id: 'canales', kind: 'abs', need: [2, 2], step: 1, text: n => `${n} canales de 3 losetas o más`, have: g => nGroups(g, 'water', 3) },
    { id: 'pueblos', kind: 'abs', need: [2, 2], step: 1, text: n => `${n} pueblos de 4 losetas o más`, have: g => nGroups(g, 'town', 4) },
    { id: 'bosqueCanal', kind: 'abs', need: [5, 5], step: 2, text: n => `Un bosque y un canal de ${n} losetas cada uno`, have: g => Math.min(biggest(g, 'forest'), biggest(g, 'water')), when: o => o.t?.forest },
    { id: 'selva', kind: 'abs', need: [7, 9], step: 3, text: n => `Una selva de ${n} losetas`, have: g => biggest(g, 'jungle'), when: o => o.t?.jungle },
    { id: 'desierto', kind: 'abs', need: [7, 9], step: 3, text: n => `Un desierto de ${n} losetas`, have: g => biggest(g, 'desert'), when: o => o.t?.desert },
    { id: 'desiertos', kind: 'abs', need: [2, 2], step: 1, text: n => `${n} desiertos de 4 losetas o más`, have: g => nGroups(g, 'desert', 4), when: o => o.t?.desert },
    { id: 'selvas', kind: 'abs', need: [2, 2], step: 1, text: n => `${n} selvas de 4 losetas o más`, have: g => nGroups(g, 'jungle', 4), when: o => o.t?.jungle },
    { id: 'campoPueblo', kind: 'abs', need: [5, 5], step: 2, text: n => `Un campo y un pueblo de ${n} losetas cada uno`, have: g => Math.min(biggest(g, 'field'), biggest(g, 'town')) },
  ],
  juego: [
    { id: 'perfectas', kind: 'count', need: [2, 3], step: 2, text: n => n === 1 ? 'Una loseta perfecta' : `${n} losetas perfectas`, have: g => g.perfects },
    { id: 'encargos', kind: 'count', need: [1, 1], step: 1, text: n => n === 1 ? 'Cumple un encargo' : `Cumple ${n} encargos`, have: g => g.questCount },
    { id: 'oficios', kind: 'count', need: [3, 4], step: 1, text: n => n === 1 ? 'Gana un oficio' : `Gana ${n} oficios`, have: g => g.oficios },
    { id: 'tres', kind: 'count', need: [2, 3], step: 2, text: n => `${n} losetas que coincidan en 3 orillas o más`, have: g => g.good3 || 0 },
    { id: 'huecos', kind: 'count', need: [1, 2], step: 1, text: n => n === 1 ? 'Rellena un hueco (loseta con 4 vecinas o más)' : `Rellena ${n} huecos (losetas con 4 vecinas o más)`, have: g => g.good4 || 0 },
    { id: 'puntos', kind: 'abs', need: [7, 8], step: 6, mul: 100, text: n => `Llega a ${n} puntos`, have: g => g.score() },
    { id: 'joya', kind: 'count', need: [1, 1], step: 1, text: n => n === 1 ? 'Conecta una joya' : `Conecta ${n} joyas`, have: g => [...g.tiles.values()].filter(t => t.rincon && JOYAS[t.rincon]).length, when: o => o.joyas },
    { id: 'rincon', kind: 'count', need: [1, 1], step: 1, text: n => n === 1 ? 'Pon un rincón' : `Pon ${n} rincones`, have: g => [...g.tiles.values()].filter(t => t.rincon && RINCONES[t.rincon]).length, when: o => o.rincones },
  ],
};
// cuántos de cada clase lleva una tanda
const TANDA = [['evo', 1], ['grupo', 1], ['juego', 1]];
const RETO_BY_ID = Object.fromEntries(Object.values(RETOS).flat().map(r => [r.id, r]));
export const retoText = r => RETO_BY_ID[r.id]?.text(r.need) || r.id;
// cuánto lleva un reto (desde que empezó su tanda, en los que se cuentan)
export const retoHave = r => Math.max(0, (r.have || 0) - (r.base || 0));
export const retoLeft = () => null; // ya no hay retos con límite de losetas

// Cada estado: sus edificios sencillos, sus evoluciones y la meta de estrellas.
export const STATE_RULES = {
  CDMX: {
    buildings: ['tortilleria', 'invernadero', 'lanchas', 'lavaderos', 'cabana', 'truchas', 'tiendita', 'taqueria', 'apiario'],
    evolutions: ['barrio', 'villa', 'city', 'milpa', 'hortaliza', 'nopal', 'rancho', 'hacienda', 'chinampa', 'faldas',
      'cempasuchil', 'lenieros', 'estanque', 'muelleCanal', 'lavadero', 'puestosCalle',
      'tortilleria2', 'invernadero2', 'apiario2', 'cabana2', 'truchas2', 'lanchas2', 'lavaderos2', 'tiendita2', 'taqueria2'],
    stars: [1000, 1900, 3200], // 27 nov: ×1.27 por los tramos de las piezas grandes (sim: 4,251 → 5,395 puntos)
    // CDMX es ciudad: sale más pueblo y menos pradera (así sí se arma una ciudad)
    parajes: ['volcan', 'chinampas', 'hacienda', 'barrio'],
    deck: { base: { grass: 21, forest: 22, field: 20, water: 14, town: 23 }, runs: { grass: 20, forest: 20, field: 19, water: 20, town: 21 } },
    // estaciones: las 4 (sur tropical: secas en vez de invierno); snow = cuánta escarcha o nieve en invierno
    estaciones: { orden: ['primavera', 'verano', 'otono', 'invierno'], snow: .25 },
  },
  // Veracruz (29 nov): primer estado de mar, abierto para probar; reglas y estrellas por calibrar (las de CDMX).
  // Playa en el mazo; el mar es la costa fija (COSTAS) que hay que alcanzar.
  VER: {
    buildings: ['tortilleria', 'apiario', 'tiendita', 'taqueria', 'beneficioCafe', 'trapiche', 'muelle', 'cocos', 'palapaRest'],
    evolutions: ['villa', 'city', 'milpa', 'huerta', 'rancho', 'niebla', 'lago', 'puerto', 'tortugas', 'manglar', 'palapas',
      'cempasuchil', 'puestosCalle', 'tortilleria2', 'apiario2', 'tiendita2', 'taqueria2'],
    stars: [1000, 1900, 3200],
    parajes: ['tortuguero', 'naranjal', 'niebla', 'manglar'],
    deck: { base: { grass: 20, forest: 21, field: 18, water: 13, town: 17, beach: 14 }, runs: { grass: 19, forest: 19, field: 17, water: 18, town: 17, beach: 17 } },
    estaciones: { orden: ['primavera', 'verano', 'otono', 'secas'], snow: 0 },
  },
  // Yucatán (29 nov): segundo estado de mar y primero con SELVA (sin bosque); plano: sin forma de cerro.
  // Reglas y estrellas por calibrar (las de CDMX).
  YUC: {
    buildings: ['tortilleria', 'tiendita', 'taqueria', 'chozaMaya', 'meliponario', 'torreAves', 'muelle', 'salinera', 'palapaRest'],
    evolutions: ['barrio', 'villa', 'city', 'milpa', 'hacienda', 'rancho', 'cenote', 'puerto', 'tortugas', 'manglar', 'palapas',
      'puestosCalle', 'tortilleria2', 'tiendita2', 'taqueria2'],
    stars: [1000, 1900, 3200],
    formas: ['llano', 'lago', 'rio'],
    parajes: ['cenote', 'hacienda', 'tortuguero', 'manglar'],
    deck: { base: { grass: 18, jungle: 24, field: 18, water: 9, town: 18, beach: 13 }, runs: { grass: 18, jungle: 21, field: 17, water: 15, town: 17, beach: 15 } },
    estaciones: { orden: ['primavera', 'verano', 'otono', 'secas'], snow: 0 },
  },
};
// ---------- Estaciones (28 nov) ----------
// Solo se ven: todas las losetas valen igual; la estación del LUGAR decide cómo se dibuja (un bosque en invierno sale
// escarchado, en otoño de colores). El jugador escoge en Configuración (islas-estacion): «combinado» = manchones de
// ~SEASON_ZONE² losetas (uno por estación, vecinos siempre distintos) o una sola estación en toda la isla. La isla
// empieza cerca del centro de un manchón: la primera vez que cambia es ya creciendo (pedido del usuario: a plazo largo).
export const SEASON_ZONE = 14; // separación de los manchones en losetas (≈200 losetas cada uno, como un círculo de radio 8)
export const ESTACION_MODOS = ['combinado', 'primavera', 'verano', 'otono', 'invierno'];
export const ESTACION = {
  primavera: { name: 'Primavera', t: 'grass' }, verano: { name: 'Lluvias', t: 'water' }, otono: { name: 'Otoño', t: 'field' },
  invierno: { name: 'Invierno', t: 'forest' }, secas: { name: 'Secas', t: 'town' },
};
const SQ3 = Math.sqrt(3);
export const cellXZ = (q, r) => ({ x: 1.5 * q, z: SQ3 * (r + q / 2) }); // igual que hexToWorld de models.js
// pesos de estación en un punto (x, z): gajos alrededor de (cx, cz) con orilla mezclada de `blend` radianes
export function zonas(order, { cx = 0, cz = 0, a0 = 0, blend = .7 } = {}) {
  const n = order.length, step = Math.PI * 2 / n;
  return (x, z) => {
    let a = Math.atan2(x - cx, -(z - cz)) - a0; // 0 = atrás (-z), crece hacia la derecha
    a = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const f = a / step, i = Math.floor(f), t = f - i, half = blend / step / 2;
    if (t > 1 - half) { const u = (t - (1 - half)) / (2 * half), s = u * u * (3 - 2 * u); return [[order[i % n], 1 - s], [order[(i + 1) % n], s]]; }
    if (t < half) { const u = (t + half) / (2 * half), s = u * u * (3 - 2 * u); return [[order[(i - 1 + n) % n], 1 - s], [order[i], s]]; }
    return [[order[i], 1]];
  };
}
export const toda = s => () => [[s, 1]];
// una sola estación para la celda (q, r): en la orilla entre dos sale una u otra, revueltas
export function seasonPick(at, q, r) {
  const { x, z } = cellXZ(q, r), W = at(x, z); if (W.length === 1) return W[0][0];
  const v = Math.sin(q * 127.1 + r * 311.7) * 43758.5453, u = v - Math.floor(v);
  let acc = 0; for (const [s, w] of W) { acc += w; if (u < acc) return s; }
  return W[W.length - 1][0];
}
// Combinado: centros en un panal de SEASON_ZONE (corrido por la semilla), cada celda toma el centro más cercano;
// la estación del centro (i, j) es orden[(i + 2j + k) mod n]: con 4 estaciones dos vecinos nunca se repiten.
// Orilla irregular (ruido) y mezcla de ~1 loseta revuelta entre dos manchones.
function valueNoise(x, z) {
  const h = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = h(xi, zi), b = h(xi + 1, zi), c = h(xi, zi + 1), d = h(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// state: la clave del estado o, en la isla libre, sus estaciones ({ orden, snow }) ya armadas
export function seasonMap(seed, state, modo = 'combinado') {
  const EST = typeof state === 'object' ? state : STATE_RULES[state]?.estaciones; if (!EST) return null;
  const order = EST.orden;
  if (modo !== 'combinado') { const s = ESTACION[modo] ? modo : order[0]; return () => s; }
  // el centro del manchón (0, 0) queda a 0-2 losetas del inicio de la isla
  const R = rng(seed * 17 + 5), Z = SEASON_ZONE, oq = Math.floor(R() * 5) - 2, or = Math.floor(R() * 5) - 2, k0 = Math.floor(R() * order.length);
  const hash = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233 + seed * .17) * 43758.5453; return v - Math.floor(v); };
  const centre = (i, j) => { const c = cellXZ(i * Z + oq, j * Z + or); return { x: c.x + (hash(i, j) - .5) * 3, z: c.z + (hash(j, i) - .5) * 3, s: order[(((i + 2 * j + k0) % order.length) + order.length) % order.length] }; };
  const memo = new Map();
  return (q, r) => {
    const key_ = q + ',' + r; if (memo.has(key_)) return memo.get(key_);
    const { x, z } = cellXZ(q, r), i0 = Math.floor((q - oq) / Z), j0 = Math.floor((r - or) / Z);
    const wob = (valueNoise(x * .16 + seed % 7, z * .16) - .5) * 5; // orilla irregular
    let a = null, b = null;
    for (let i = i0 - 1; i <= i0 + 2; i++) for (let j = j0 - 1; j <= j0 + 2; j++) {
      const c = centre(i, j), d = Math.hypot(c.x - x, c.z - z) + (c.s === order[0] ? wob : -wob) * .5;
      if (!a || d < a.d) { if (a && a.s !== c.s) b = a; a = { d, s: c.s }; } else if ((!b || d < b.d) && c.s !== a.s) b = { d, s: c.s };
    }
    // cerca de la orilla entre dos manchones: una u otra, revueltas
    const gap = b ? b.d - a.d : 99, mix = 2.4;
    const s = gap < mix && hash(q * 3.1, r * 1.7) > .5 + .5 * gap / mix ? b.s : a.s;
    memo.set(key_, s); return s;
  };
}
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
// ---------- sierras del estado ----------
// 28 nov: cerros FIJOS muy retirados de la isla (36-39 losetas: ni poniendo en fila todas las losetas de inicio se
// llega; se ven solo si la isla crece lo suficiente) (losetas de cerro, como el de la forma «cerro»): no dan ni quitan
// coincidencias y cierran los grupos que los tocan; unas solo estorban y otras abren algo (un pueblo que las toca
// puede volverse «Pueblo del volcán», `faldas`). Ángulos en grados: 0 = atrás de la vista inicial (−z), 90 = derecha.
// d = distancia en losetas desde el centro; rows = filas hacia afuera. peaks = cumbres: look 'nevado' (nieve) o
// 'volcan', alt = altura, smoke (fumarola), crater. En CDMX «atrás» es el oriente: de entrada se ven los volcanes.
export const SIERRAS = {
  CDMX: [
    { name: 'Sierra Nevada', a: [-9, 8], d: 38, rows: 2, peaks: [
      { a: 4, d: 39, look: 'nevado', alt: 2.1, smoke: true },               // Popocatépetl
      { a: -1.5, d: 39, look: 'nevado', alt: 1.35, crater: false, smoke: false }, // Iztaccíhuatl: cabeza, pecho y rodillas
      { a: -4, d: 39, look: 'nevado', alt: 1.6, crater: false, smoke: false },
      { a: -6.5, d: 39, look: 'nevado', alt: 1.3, crater: false, smoke: false },
    ] },
    { name: 'Ajusco', a: [108, 116], d: 36, rows: 1, peaks: [{ a: 112, d: 36, alt: 1.7 }] },
    { name: 'Sierra de las Cruces', a: [184, 196], d: 38, rows: 1 },
    { name: 'Sierra de Guadalupe', a: [-93, -87], d: 36, rows: 1 },
  ],
  // Veracruz: el mar al oriente (90°); el Pico de Orizaba y el Cofre de Perote al poniente, Los Tuxtlas al sureste
  VER: [
    { name: 'Pico de Orizaba', a: [262, 278], d: 38, rows: 2, peaks: [{ a: 270, d: 39, look: 'nevado', alt: 2.3, crater: true, smoke: false }] },
    { name: 'Cofre de Perote', a: [284, 294], d: 37, rows: 1, peaks: [{ a: 289, d: 37, alt: 1.6, crater: false }] },
    { name: 'Los Tuxtlas', a: [128, 140], d: 36, rows: 1, peaks: [{ a: 134, d: 36, look: 'volcan', alt: 1.4, smoke: false }] },
  ],
  // Yucatán es plano: solo la sierrita del Puuc, bajita, enfrente y lejos
  YUC: [
    { name: 'Sierrita del Puuc', a: [165, 200], d: 37, rows: 1 },
  ],
};
// ---------- costa ----------
// 29 nov (Veracruz): el mar es una costa FIJA a un lado de la isla (a = ángulo como en las sierras, d = losetas
// del centro a la orilla del agua, rows = qué tan honda, wide = cuántas losetas a cada lado). Es alcanzable: no
// se ve hasta que la isla queda a SHOW_NEAR o menos, y entonces se descubre casilla por casilla ya como mar (no
// es sorpresa: es el mar). No da ni quita coincidencias ni sirve de apoyo; tocarlo abre las evoluciones de costa
// (puerto, tortugas, manglar) y cuenta para los oficios que suman mar.
export const COSTAS = {
  VER: { name: 'Golfo de México', a: 90, d: 8, rows: 6, wide: 24 }, // al oriente (0 = norte = atrás, 90 = oriente)
  YUC: { name: 'Golfo de México', a: 0, d: 9, rows: 6, wide: 24 },
};
const SQ3c = Math.sqrt(3);
// profundidad (en losetas) de una celda hacia el mar y su distancia de lado; la orilla del agua ondula un poco
function coastFrame(C) {
  const a = C.a * Math.PI / 180, ux = Math.sin(a), uz = -Math.cos(a);
  return (q, r) => { const x = 1.5 * q, z = SQ3c * (r + q / 2); return { depth: (x * ux + z * uz) / SQ3c, side: (-x * uz + z * ux) / SQ3c }; };
}
const shoreAt = (C, seed, side) => C.d + Math.sin(side * .45 + seed % 13) * .9 + Math.sin(side * .17 + seed % 7) * 1.1;
export function coastTiles(state, seed) {
  const C = COSTAS[state]; if (!C || !COSTEROS.includes(state)) return [];
  const fr = coastFrame(C), out = [], R = Math.ceil(C.d + C.rows + C.wide + 2);
  for (let q = -R; q <= R; q++) for (let r = -R; r <= R; r++) {
    const { depth, side } = fr(q, r);
    if (Math.abs(side) > C.wide) continue;
    const s0 = shoreAt(C, seed, side);
    if (depth >= s0 && depth < s0 + C.rows) out.push({ q, r, fixed: true, sierra: C.name, coast: true, hidden: true, edges: fill('sea') });
  }
  return out;
}
// ¿la celda está en el mar o del otro lado? (ahí no se esconden joyas ni parajes)
export function pastCoast(state, seed) {
  const C = COSTAS[state]; if (!C || !COSTEROS.includes(state)) return () => false;
  const fr = coastFrame(C);
  return (q, r) => { const { depth, side } = fr(q, r); return Math.abs(side) <= C.wide + 1 && depth >= shoreAt(C, seed, side) - 1; };
}
// ---------- parajes ----------
// 28 nov (idea del usuario: «a lo lejos se ve un pueblo minero: ¡conéctalo!»): islitas de 3 a 5 losetas ya armadas,
// con su evolución hecha, que aparecen lejos de la isla como las joyas (PARAJE_AT y cada PARAJE_EVERY losetas, hasta
// PARAJE_MAX), a PARAJE_DIST del cuerpo de la isla. Mientras están sueltas (wild) no evolucionan, no cuentan para
// grupos ni retos y no sirven de apoyo para poner. Al poner una loseta junto a una, se conectan: dan PARAJE_POINTS y
// PARAJE_TILES losetas, y sus losetas ya son de la isla (coinciden y hacen grupo como cualquiera; su evolución no
// cuenta para los retos). tiles: [dq, dr, terreno (o edges), extra]; hill = cerro fijo.
export const PARAJE_AT = 14, PARAJE_EVERY = 16, PARAJE_MAX = 3, PARAJE_DIST = 4, PARAJE_MIN = 3, PARAJE_POINTS = 30, PARAJE_TILES = 3;
export const PARAJES = {
  volcan: { name: 'Pueblo del volcán', text: 'Unas casitas en la falda de un cerro.', tiles: [[0, 0, 'hill', { alt: 1.3 }], [1, 0, 'town', { upgrade: 'faldas' }], [0, 1, 'town', { upgrade: 'faldas' }], [1, -1, 'forest']] },
  chinampas: { name: 'Chinampas', text: 'Un canal entre dos campos sembrados.', tiles: [[0, 0, 'water', { upgrade: 'chinampa' }], [1, 0, 'field'], [0, 1, 'field'], [-1, 1, 'water']] },
  hacienda: { name: 'Hacienda', text: 'El casco entre el campo y el pueblo.', tiles: [[0, 0, 'grass', { upgrade: 'hacienda' }], [1, 0, 'field'], [0, 1, 'town'], [1, -1, 'field'], [-1, 1, 'grass']] },
  barrio: { name: 'Barrio', text: 'Un barrio con su capilla.', tiles: [[0, 0, 'town', { upgrade: 'barrio' }], [1, 0, 'town', { upgrade: 'barrio', center: false }], [0, 1, 'town', { upgrade: 'barrio', center: false }], [1, -1, 'grass']] },
  // Veracruz
  tortuguero: { name: 'Campamento tortuguero', text: 'Una playa con nidos de tortuga.', tiles: [[0, 0, 'beach', { upgrade: 'tortugas' }], [1, 0, 'beach', { upgrade: 'tortugas', center: false }], [0, 1, 'grass'], [1, -1, 'beach']] },
  naranjal: { name: 'Huerta de naranjos', text: 'Huertas entre el monte.', tiles: [[0, 0, 'field', { upgrade: 'huerta' }], [1, 0, 'forest'], [0, 1, 'field', { upgrade: 'huerta' }], [-1, 1, 'forest']] },
  niebla: { name: 'Bosque de niebla', text: 'Un cerro con su bosque entre nubes.', tiles: [[0, 0, 'hill', { alt: 1.2 }], [1, 0, 'forest', { upgrade: 'niebla' }], [0, 1, 'forest', { upgrade: 'niebla' }], [1, -1, 'grass']] },
  minero: { name: 'Pueblo minero', text: 'Unas casas que suben por el cerro hasta la mina.', tiles: [[0, 0, 'hill', { alt: 1.3 }], [1, 0, 'town', { upgrade: 'minero' }], [0, 1, 'town', { upgrade: 'minero' }], [1, -1, 'grass']] },
  monarca: { name: 'Santuario de la monarca', text: 'Un bosque lleno de mariposas.', tiles: [[0, 0, 'forest', { upgrade: 'monarca' }], [1, 0, 'forest', { upgrade: 'monarca', center: false }], [0, 1, 'forest', { upgrade: 'monarca', center: false }], [1, -1, 'grass']] },
  selvaalta: { name: 'Selva alta', text: 'La ceiba gigante entre la selva.', tiles: [[0, 0, 'jungle', { upgrade: 'selvaalta' }], [1, 0, 'jungle', { upgrade: 'selvaalta', center: false }], [0, 1, 'jungle', { upgrade: 'selvaalta', center: false }], [-1, 1, 'water']] },
  dunas: { name: 'Dunas', text: 'Arena en dunas en medio del desierto.', tiles: [[0, 0, 'desert', { upgrade: 'dunas' }], [1, 0, 'desert', { upgrade: 'dunas', center: false }], [0, 1, 'desert', { upgrade: 'dunas', center: false }], [1, -1, 'grass']] },
  canon: { name: 'Cañón', text: 'El río que corta el desierto.', tiles: [[0, 0, ['water', 'desert', 'desert', 'water', 'desert', 'desert'], { upgrade: 'canon' }], [1, 0, 'water'], [-1, 0, 'water'], [0, 1, 'desert']] },
  cenote: { name: 'Cenote', text: 'Un cenote en medio de la selva.', tiles: [[0, 0, 'jungle', { upgrade: 'cenote' }], [1, 0, 'water'], [0, 1, 'jungle'], [1, -1, 'jungle']] },
  manglar: { name: 'Manglar', text: 'Canales con mangles entre la playa.', tiles: [[0, 0, 'water', { upgrade: 'manglar' }], [1, 0, 'water', { upgrade: 'manglar' }], [0, 1, 'beach'], [-1, 1, 'grass']] },
};
export const parajesOf = state => STATE_RULES[state]?.parajes || [];

// celda de la loseta en un ángulo y distancia (en losetas)
function hexAt(aDeg, d) {
  const a = aDeg * Math.PI / 180, R = d * Math.sqrt(3), x = Math.sin(a) * R, z = -Math.cos(a) * R;
  const q = (2 / 3) * x, r = (-1 / 3) * x + (Math.sqrt(3) / 3) * z;
  let rq = Math.round(q), rr = Math.round(r); const rs = Math.round(-q - r);
  const dq = Math.abs(rq - q), dr = Math.abs(rr - r), ds = Math.abs(rs + q + r);
  if (dq > dr && dq > ds) rq = -rr - rs; else if (dr > ds) rr = -rq - rs;
  return { q: rq, r: rr };
}
export function sierraTiles(state, rand) {
  const out = new Map();
  for (const S of SIERRAS[state] || []) {
    for (let row = 0; row < (S.rows || 1); row++) {
      const d = S.d + row, step = 180 / Math.PI / d * .7;
      for (let a = S.a[0]; a <= S.a[1] + 1e-6; a += step) {
        const c = hexAt(a, d);
        out.set(key(c.q, c.r), { ...c, fixed: true, sierra: S.name, hidden: true, edges: fill('hill'), alt: .85 + rand() * .45 });
      }
    }
    for (const p of S.peaks || []) { const c = hexAt(p.a, p.d); out.set(key(c.q, c.r), { ...c, fixed: true, sierra: S.name, hidden: true, edges: fill('hill'), alt: p.alt, look: p.look, smoke: p.smoke, crater: p.crater }); }
  }
  return [...out.values()];
}

// La forma de una isla: la que pida opts.forma, o una de las del estado con la semilla.
export const formasOf = (state = 'CDMX') => (STATE_RULES[state] || STATE_RULES.CDMX).formas || Object.keys(FORMAS);
export function formaFor(seed, state = 'CDMX') {
  const list = formasOf(state);
  return list[Math.floor(rng(seed * 17 + 3)() * list.length)];
}

export const rotateEdges = (edges, n) => edges.map((_, k) => edges[((k - n) % 6 + 6) % 6]);

export function createGame(seed = 2026, state = 'CDMX', opts = {}) {
  // Isla libre (11 dic): opts.libre = { terrains, buildings, pieces } = lo abierto del jugador. Sin mazo, sin puntos
  // que valgan, sin encargos, retos, joyas escondidas, sierras, costa ni parajes; nunca se acaba. Se pone lo que se
  // escoja (placeLibre) y se puede quitar (removeAt). Las evoluciones salen como en el juego.
  const L = opts.libre || null;
  // estaciones de esta isla, solo dibujo (opts.estaciones = false las apaga: tutorial; opts.estacion = modo)
  // (la isla libre trae las suyas, L.estaciones: las de todos sus estados abiertos juntas; sin ellas, las de CDMX)
  const SK = L ? (L.estaciones || STATE_RULES.CDMX.estaciones) : state;
  const EST = opts.estaciones === false ? null : (L ? SK : STATE_RULES[SK]?.estaciones) || null;
  let seasonFn = EST && seasonMap(seed, SK, opts.estacion);
  const seasonAt = (q, r) => seasonFn ? seasonFn(q, r) : null;
  const setSeasonMode = m => { if (EST) seasonFn = seasonMap(seed, SK, m); };
  // rincones desbloqueados que pueden salir en esta isla
  const rinconPool = (opts.rincones || []).filter(id => RINCONES[id]);
  // joyas de esta isla: hasta JOYA_MAX al azar (por semilla) entre las abiertas; primero las que nunca has conectado
  // (opts.joyasVistas). El tutorial trae la suya fija.
  const joyaPool = (() => {
    const open = (opts.rincones || []).filter(id => JOYAS[id]), seen = new Set(opts.joyasVistas || []), rj = rng(seed * 53 + 11);
    const mix = open.map(id => ({ id, k: (seen.has(id) ? 1 : 0) + rj() })).sort((a, b) => a.k - b.k).map(x => x.id);
    return mix.slice(0, JOYA_MAX);
  })();
  const rand = rng(seed);
  const R = L ? libreRules(L) : STATE_RULES[state] || STATE_RULES.CDMX;
  const forma = FORMAS[opts.forma] ? opts.forma : formaFor(seed, state), F = FORMAS[forma];
  const add = (w, more) => { const o = { ...w }; for (const k in more || {}) o[k] = (o[k] || 0) + more[k]; return o; };
  // el bosque de las formas (orillas del lago y del río) es selva en los estados sin bosque
  const WOOD = (R.deck?.base && !R.deck.base.forest && R.deck.base.jungle) ? 'jungle' : null;
  const woodOf = e => WOOD && e === 'forest' ? WOOD : e;
  const more = WOOD && F.more ? Object.fromEntries(Object.entries(F.more).map(([k, v]) => [woodOf(k), v])) : F.more;
  const mix = { base: add(R.deck?.base || DECK_BASE, more), runs: add(R.deck?.runs || DECK_RUNS, more) };
  let nextId = 1;
  const g = {
    seed,
    state,
    forma,
    tiles: new Map(),
    hand: [],
    deck: L ? 0 : opts.deck ?? START_DECK,
    buildingHand: [],
    rinconHand: [],
    oficios: 0,
    rinconesGot: 0,
    joyaSpots: [], // [{ q, r, id }]: joyas escondidas en el mapa, mientras no se conectan
    joyaCount: 0,  // cuántas han salido en esta isla (marca la siguiente y su lado)
    parajeCount: 0, parajePts: 0, // parajes que han salido · puntos por conectarlos
    tilePoints: 0,
    placed: 0,
    perfects: 0,
    evolved: 0,
    questCount: 0,
    sinceQuest: 0,
    ignored: [],
    questN: 0, // lo que pidió el último encargo (el siguiente pide más)
    retos: [], // la tanda de ahora: [{ id, need, base, have, done, failed }]
    tanda: 0, // tandas completas (= estrellas de reto)
    retosHechos: 0, // retos cumplidos en la isla (todas las tandas)
    good3: 0, good4: 0, // losetas que coincidieron en 3+ orillas · losetas puestas en un hueco (4+ vecinas)
    scriptAt: 0, // tutorial: cuántas losetas del guion ya salieron
    joyaAt: opts.joyaAt ?? null, // tutorial: la joya sale ya (con estas losetas puestas), no a JOYA_AT
    over: false,
  };
  // Tutorial: opts.script = losetas preparadas ({ edges, quest }) que salen primero, en orden; después, el mazo normal
  const script = opts.script || [];
  // los retos de esta isla: una tanda de RETOS_N; al cumplirla, otra más difícil (con su propia semilla: no mueven el mazo)
  const retoCtx = () => ({ joyas: joyaPool.length > 0, rincones: rinconPool.length > 0, evos: R.evolutions, beach: (mix.base.beach || 0) > 0, t: mix.base });
  function newTanda() {
    const t = g.tanda, rr = rng(seed * 31 + 7 + t * 101), prev = new Set(g.retos.map(r => r.id)), ctx = retoCtx(), out = [];
    for (const [cat, n] of TANDA) {
      let list = RETOS[cat].filter(r => (!r.when || r.when(ctx)) && !prev.has(r.id));
      if (list.length < n) list = RETOS[cat].filter(r => !r.when || r.when(ctx));
      for (let i = 0; i < n && list.length; i++) {
        const r = list.splice(Math.floor(rr() * list.length), 1)[0];
        let need = (r.need[0] + Math.floor(rr() * (r.need[1] - r.need[0] + 1)) + r.step * t) * (r.mul || 1);
        const now = t && g.area ? RETO_BY_ID[r.id].have(g) : 0;
        // los que se cuentan empiezan de cero; los de tamaño piden más de lo que ya hay
        if (r.kind === 'abs' && now >= need) need = Math.ceil((now + r.step * (r.mul || 1)) / (r.mul || 1)) * (r.mul || 1);
        out.push({ id: r.id, need, base: r.kind === 'count' ? now : 0, have: r.kind === 'count' ? now : now, done: false, failed: false });
      }
    }
    g.retos = out;
  }
  if (!L) newTanda();
  // las losetas de la forma (con su propio azar: no mueven el mazo)
  if (!L) {
    const rf = rng(seed * 17 + 5);
    for (const t of F.tiles(rf)) g.tiles.set(key(t.q, t.r), { ...t, edges: t.edges.map(woodOf), id: nextId++, seed: 1 + Math.floor(rf() * 1e6), building: null });
    // las sierras del estado (el tutorial no las trae)
    if (opts.sierras !== false) for (const t of sierraTiles(state, rng(seed * 23 + 9))) if (!g.tiles.has(key(t.q, t.r))) g.tiles.set(key(t.q, t.r), { ...t, id: nextId++, seed: 1 + Math.floor(rf() * 1e6), building: null });
    // la costa de mar (estados costeros), también fuera del tutorial
    if (opts.sierras !== false) addCoast();
  }
  // la costa: sus casillas de mar, escondidas (con su propio azar; las que ya tengan algo se respetan)
  function addCoast() {
    const rc = rng(seed * 29 + 3);
    for (const t of coastTiles(state, seed)) if (!g.tiles.has(key(t.q, t.r))) g.tiles.set(key(t.q, t.r), { ...t, id: nextId++, seed: 1 + Math.floor(rc() * 1e6), building: null });
  }
  const isPastCoast = pastCoast(state, seed);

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
        const base = { grass: 14, forest: 12, field: 10, water: 8, town: 10, beach: 9, jungle: 12, desert: 10 }[terr];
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
  if (!L) for (let i = 0; i < HAND_SIZE; i++) g.hand.push(draw());
  // huecos de la mano: si el mazo volvió a crecer (perfecta, encargo, joya), se rellenan todos
  function refill() { for (let i = 0; i < g.hand.length && g.deck > 0; i++) if (!g.hand[i]) g.hand[i] = draw(); }

  // ---------- deshacer: foto de la partida antes de cada jugada (loseta, edificio o evolución) ----------
  const history = [];
  const SCALARS = ['rinconHand', 'oficios', 'rinconesGot', 'joyaSpots', 'joyaCount', 'parajeCount', 'parajePts', 'deck', 'tilePoints', 'placed', 'perfects', 'evolved', 'questCount', 'sinceQuest', 'ignored', 'questN', 'retos', 'tanda', 'retosHechos', 'good3', 'good4', 'evoPts', 'scriptAt', 'joyaAt', 'over'];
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
    // la isla libre no se acaba y crece mucho: solo 2 para deshacer (cada una copia la isla entera)
    if (history.length > (L ? 2 : 30)) history.shift();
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
    return { v: 2, seed, state, forma, tiles: [...g.tiles.values()], hand: g.hand, buildingHand: g.buildingHand, nextId, rand: rand.state(), history: L ? [] : history.slice(-5), /* 29 nov: cada foto copia toda la isla (y las sierras): con 15 el guardado llenaba el localStorage y dejaba de guardar */ ...Object.fromEntries(SCALARS.map(k => [k, g[k]])) };
  }
  // (30 nov) sin conversiones de guardados viejos: una partida de otra versión no se carga y la isla empieza de cero
  function load(d) {
    if (!d || d.v !== 2 || d.seed !== seed || d.state !== state) return false;
    g.tiles.clear();
    for (const t of d.tiles) g.tiles.set(key(t.q, t.r), t);
    g.hand = d.hand; g.buildingHand = d.buildingHand; nextId = d.nextId; rand.state(d.rand);
    for (const k of SCALARS) if (d[k] !== undefined) g[k] = d[k];
    g.forma = d.forma;
    history.length = 0; history.push(...(d.history || []));
    return true;
  }

  const tileAt = (q, r) => g.tiles.get(key(q, r));
  const neighbors = (q, r) => DIRS.map(([dq, dr]) => tileAt(q + dq, r + dr));
  // fija que no es pieza grande (el cerro): no da ni quita coincidencias
  // (un paraje suelto también: no se sabe qué es hasta conectarlo)
  const plainFixed = n => (n.fixed && !n.part && !n.multi) || n.wild;

  function candidates() {
    const out = new Set();
    // junto a una sierra sola no se pone: hay que llegar desde la isla
    for (const t of g.tiles.values()) if (!t.sierra && !t.wild) for (const [dq, dr] of DIRS) {
      const k = key(t.q + dq, t.r + dr);
      if (!g.tiles.has(k)) out.add(k);
    }
    // el lugar de la joya no se tapa: se conecta poniendo algo junto
    for (const k of spotCells()) out.delete(k);
    // isla libre vacía: se empieza en medio
    if (L && !out.size && !g.tiles.size) out.add(key(0, 0));
    return out;
  }
  // todas las celdas que ocupan las joyas escondidas
  function spotCells() { const s = new Set(); for (const j of g.joyaSpots) for (const c of pieceCells(j.id, j.q, j.r)) s.add(key(c.q, c.r)); return s; }
  // ¿cabe una pieza (todas sus celdas libres) y toca la isla? (para rincones grandes que se ponen desde la mano)
  function canPlacePiece(id, q, r, rot = 0) {
    const cs = pieceCells(id, q, r, rot), busy = spotCells();
    if (cs.some(c => g.tiles.has(key(c.q, c.r)) || busy.has(key(c.q, c.r)))) return false;
    if (L && !g.tiles.size) return true; // isla libre vacía: la primera pieza va donde sea
    return cs.some(c => neighbors(c.q, c.r).some(n => n && !n.ghost && !n.sierra && !n.wild));
  }
  // pone una pieza grande: el ancla lleva la pieza (rincon) y su huella; las demás celdas son «parte» de ella
  function putPiece(id, q, r, rot, seedv) {
    const cs = pieceCells(id, q, r, rot), ak = key(q, r);
    const pe = pieceEdges(id, q, r, rot);
    const anchor = { q, r, id: nextId++, seed: seedv, edges: pe.get(ak), rot, building: null, rincon: id, fixed: true, multi: true, cells: cs };
    g.tiles.set(ak, anchor);
    for (const c of cs) if (key(c.q, c.r) !== ak) g.tiles.set(key(c.q, c.r), { q: c.q, r: c.r, id: nextId++, seed: seedv, edges: pe.get(key(c.q, c.r)), rot, building: null, part: ak, piece: id, fixed: true });
    return anchor;
  }
  // losetas alrededor de una pieza grande (a «rad» o menos de alguna de sus celdas, sin contar las suyas)
  function aroundPiece(t, rad) {
    const own = new Set(t.cells.map(c => key(c.q, c.r))), out = new Map();
    for (const c of t.cells) for (let dq = -rad; dq <= rad; dq++) for (let dr = Math.max(-rad, -dq - rad); dr <= Math.min(rad, -dq + rad); dr++) {
      const k = key(c.q + dq, c.r + dr); if (own.has(k) || out.has(k)) continue;
      const n = g.tiles.get(k); if (n) out.set(k, n);
    }
    return [...out.values()];
  }
  // una vecina que es parte de una pieza grande cuenta como la pieza (una sola vez)
  const asPiece = list => [...new Map(list.map(n => n.part ? [n.part, g.tiles.get(n.part)] : [key(n.q, n.r), n])).values()].filter(Boolean);
  // cuántas celdas hay a «r» o menos de una huella (sin contar las suyas)
  const ringMemo = new Map();
  function ringCells(cells, r) {
    const mk = cells.map(c => key(c.q - cells[0].q, c.r - cells[0].r)).join('|') + '@' + r;
    if (ringMemo.has(mk)) return ringMemo.get(mk);
    const own = new Set(cells.map(c => key(c.q, c.r))), out = new Set();
    for (const c of cells) for (let dq = -r; dq <= r; dq++) for (let dr = Math.max(-r, -dq - r); dr <= Math.min(r, -dq + r); dr++) { const k = key(c.q + dq, c.r + dr); if (!own.has(k)) out.add(k); }
    ringMemo.set(mk, out.size); return out.size;
  }
  // vista previa de una pieza grande desde la mano: neutral (sin coincidencias); solo lo que suma ella y lo que
  // suben las piezas de alrededor, y si con eso se conecta una joya escondida
  function previewPiece(id, q, r, rot) {
    if (!canPlacePiece(id, q, r, rot)) return null;
    const before = buildingPoints(), keep = nextId;
    const t = putPiece(id, q, r, rot, 1), after = buildingPoints(), pm = pieceMatches(t);
    for (const c of t.cells) g.tiles.delete(key(c.q, c.r));
    nextId = keep;
    const busy = new Set(t.cells.map(c => key(c.q, c.r)));
    const joya = g.joyaSpots.find(j => pieceCells(j.id, j.q, j.r).some(c => t.cells.some(o => hexDist(o, c) === 1) && !busy.has(key(c.q, c.r))))?.id || null;
    const bDelta = after - before, points = pm.matches.length * MATCH_POINTS;
    return { matches: [], mismatches: [], pieceMatches: pm.matches, pieceMismatches: pm.mismatches, perfect: false, points, bDelta, quests: [], joya, evos: [], combos: [], linked: [], total: points + bDelta, cells: t.cells };
  }

  // coincidencias de los tramos de una pieza grande ya puesta con sus vecinas: [{ q, r, k }] por celda y orilla
  function pieceMatches(t) {
    const own = new Set(t.cells.map(c => key(c.q, c.r))), matches = [], mismatches = [];
    for (const c of t.cells) { const ct = tileAt(c.q, c.r); DIRS.forEach(([dq, dr], k) => {
      if (own.has(key(c.q + dq, c.r + dr))) return;
      const n = tileAt(c.q + dq, c.r + dr); if (!n || n.ghost || plainFixed(n)) return;
      (n.edges[(k + 3) % 6] === ct.edges[k] ? matches : mismatches).push({ q: c.q, r: c.r, k });
    }); }
    return { matches, mismatches };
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
    const nb = () => asPiece(t.cells ? aroundPiece(t, 1).filter(n => !n.ghost) : neighbors(t.q, t.r).filter(n => n && !n.ghost));
    // una pieza grande cuenta como UNA: lo de alrededor se escala a lo que vería una loseta sola
    // (alrededor de una loseta caben 6 a distancia 1; de la flor, 12 → cuenta la mitad)
    const f = r => t.cells ? 3 * r * (r + 1) / ringCells(t.cells, r) : 1;
    const nbN = list => Math.round(list.length * f(1));
    for (const rule of b.rules) {
      if (rule.t) s += Math.round(rule.per * f(rule.r || 1) * (t.cells ? aroundPiece(t, rule.r || 1).reduce((a, n) => a + n.edges.filter(e => e === rule.t).length, 0) : countAround(t.q, t.r, rule.t, rule.r || 1)));
      else if (rule.touch) { if (nb().some(n => n.edges.includes(rule.touch))) s += rule.flat; }
      else if (rule.bld) s += rule.bld * nbN(nb().filter(n => n.building || n.rincon));
      else if (rule.link) s += rule.per * nbN(nb().filter(n => rule.link.includes(n.rincon)));
      else if (rule.island) s += rule.per * [...g.tiles.values()].filter(n => n !== t && !n.ghost && rule.island.includes(n.rincon)).length;
      else if (rule.up) s += rule.per * nbN(nb().filter(n => n.upgrade === rule.up));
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
  // Pieza grande (rincón de 3, joya de 7) como PUENTE (27 nov): si una loseta del grupo toca un tramo de su mismo
  // terreno, eso es una unión y el grupo sigue por los OTROS tramos de ese terreno de la pieza. Sus celdas no suman
  // al tamaño ni a las orillas; sus tramos de ese terreno que dan a un lugar vacío cuentan como salidas.
  const anchorOf = n => n.part ? g.tiles.get(n.part) : n.multi ? n : null;
  function area(t0, terr) {
    const seen = new Set([key(t0.q, t0.r)]), tiles = [], stack = [t0], crossed = new Set(), bridges = [];
    let pieces = 0, open = 0, links2 = 0;
    // cruza la pieza: sigue por sus vecinas que dan ese terreno hacia ella
    const cross = n => {
      const a = anchorOf(n); if (!a?.cells) return;
      const ak = key(a.q, a.r); if (crossed.has(ak)) return; crossed.add(ak);
      const own = new Set(a.cells.map(c => key(c.q, c.r)));
      bridges.push(...a.cells);
      for (const c of a.cells) { const ct = tileAt(c.q, c.r); DIRS.forEach(([dq, dr], j) => {
        const mk = key(c.q + dq, c.r + dr); if (own.has(mk) || ct.edges[j] !== terr) return;
        const m = tileAt(c.q + dq, c.r + dr);
        if (!m) { open++; return; }
        if (m.ghost || m.edges[(j + 3) % 6] !== terr || seen.has(mk)) return;
        seen.add(mk); stack.push(m);
      }); }
    };
    while (stack.length) {
      const c = stack.pop(); tiles.push(c);
      pieces += c.edges.filter(e => e === terr).length;
      DIRS.forEach(([dq, dr], k) => {
        if (c.edges[k] !== terr) return;
        const n = tileAt(c.q + dq, c.r + dr);
        if (!n) { open++; return; }
        if (n.ghost || n.edges[(k + 3) % 6] !== terr) return;
        if (anchorOf(n)) { cross(n); return; } // tramo de la pieza: el grupo sigue, pero NO cuenta como unión (27 nov: inflaba los encargos)
        links2++; // cada unión se ve desde sus dos lados
        const nk = key(n.q, n.r);
        if (!seen.has(nk)) { seen.add(nk); stack.push(n); }
      });
    }
    return { tiles, size: tiles.length, pieces, links: links2 / 2, open, bridges };
  }

  // ---------- evoluciones ----------
  const most = (t, terr) => t.edges.filter(e => e === terr).length >= 3;
  // Lo que está listo para evolucionar con la isla como está. Cada opción: { id, kind, tiles, center, points }.
  // Una loseta puede tener varias opciones (campo junto a pueblo y canal: milpa u hortalizas).
  function ready() {
    const out = [];
    for (const kind of R.evolutions) {
      const E = EVOLUTIONS[kind];
      // el oficio sube: tiene OFICIO_NEED vecinas con su evolución (la taquería: piezas de la colección)
      if (E.oficio) {
        for (const t of g.tiles.values()) {
          if (t.ghost || t.building !== E.oficio) continue;
          const nb = neighbors(t.q, t.r).filter(n => n && !n.ghost);
          const n = E.need === 'pieza' ? asPiece(nb).filter(x => x.building || x.rincon).length : nb.filter(x => x.upgrade === E.need).length;
          if (n >= OFICIO_NEED) out.push({ id: kind + '@' + key(t.q, t.r), kind, oficio: true, tiles: [{ q: t.q, r: t.r, center: true }], center: { q: t.q, r: t.r }, points: E.points });
        }
        continue;
      }
      const free = t => (!t.upgrade || E.over?.includes(t.upgrade)) && !t.ghost && !t.rincon && !t.fixed && !t.wild && most(t, E.from);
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
          // junto a su oficio (o su versión grande) se logra sin lo demás; sin touch, el oficio es lo único que la hace
          const byOk = E.by && nb.some(n => n && !n.ghost && n.building && oficioBase(n.building) === E.by);
          if (E.by && !E.touch && !byOk) continue;
          if (!byOk && touchOf(E).some(x => !nb.some(n => n && !n.ghost && most(n, x)))) continue;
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
    // el oficio que sube cambia de edificio (la loseta se queda igual)
    for (const c of ev.tiles) { const t = tileAt(c.q, c.r); if (ev.oficio) t.building = ev.kind; else { t.upgrade = ev.kind; t.center = c.center; } }
    g.tilePoints += ev.points; g.evoPts = (g.evoPts || 0) + ev.points;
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
    nb.forEach((n, k) => { if (!n || plainFixed(n)) return; (n.edges[(k + 3) % 6] === edges[k] ? matches : mismatches).push(k); });
    // perfecta: solo cuentan las losetas (los tramos de una pieza grande dan puntos, pero ni ayudan ni estorban a la
    // perfecta; 27 nov: con ellos salían muchas más perfectas y las islas llegaban a ~120 losetas)
    const isPart = k => { const n = nb[k]; return n.part || n.multi; };
    const perfect = matches.filter(k => !isPart(k)).length >= PERFECT_MIN && mismatches.every(isPart);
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
      // (también a través de una pieza grande: ella se prende y lo que une del otro lado por tramos del mismo terreno)
      const terrs = new Set(matches.map(k => edges[k]));
      for (const tt of terrs) { const a = area(sim, tt); for (const t of [...a.tiles, ...a.bridges]) if (t !== sim && !lk.has(key(t.q, t.r))) lk.set(key(t.q, t.r), { q: t.q, r: t.r, t: tt }); }
      linked = [...lk.values()];
      const tk = c => key(c.q, c.r);
      // nuevas: de una clase que antes no estaba lista en ninguna de esas losetas
      evos = choices().filter(e => !before.some(b => b.kind === e.kind && b.tiles.some(c => e.tiles.some(d => tk(c) === tk(d)))));
      // la mezcla: la orilla entre la loseta nueva y la vecina que hace la evolución (toca o rodea)
      nb.forEach((n, k) => {
        if (!n) return;
        for (const e of evos) {
          const E = EVOLUTIONS[e.kind], need = E.around ? [E.around[0]] : touchOf(E);
          if (!need.length) continue;
          const onNew = e.tiles.some(c => c.q === q && c.r === r), onN = e.tiles.some(c => c.q === n.q && c.r === n.r);
          if ((onNew && need.some(x => most(n, x))) || (onN && need.some(x => most(sim, x)))) { combos.push(k); break; }
        }
      });
      for (const [t, u, c] of saved.reverse()) { if (u === undefined) delete t.upgrade; else t.upgrade = u; if (c === undefined) delete t.center; else t.center = c; }
    }
    g.tiles.delete(key(q, r));
    // junto a la joya escondida: al ponerla, se conecta
    const js = g.joyaSpots.find(j => pieceCells(j.id, j.q, j.r).some(c => hexDist({ q, r }, c) === 1)), joya = js?.id || null;
    // al conectarla, sus tramos que coinciden con esta loseta suman (los cobra connectJoya; aquí solo para el total)
    let jPoints = 0; const joyaMatches = [];
    if (js && isMulti(js.id)) { const pe = pieceEdges(js.id, js.q, js.r, 0); DIRS.forEach(([dq, dr], k) => { const e = pe.get(key(q + dq, r + dr)); if (e && e[(k + 3) % 6] === edges[k]) { jPoints += MATCH_POINTS; joyaMatches.push(k); } }); }
    const gPoints = grows.reduce((a, e) => a + e.points, 0);
    // junto a un paraje suelto: al ponerla, se conecta (da PARAJE_POINTS)
    const pw = neighbors(q, r).find(n => n?.wild), paraje = pw ? PARAJES[pw.paraje]?.name || pw.paraje : null;
    return { matches, mismatches, perfect, points, bDelta, quests: quests_, joya, paraje, evos: [...grows, ...evos.map(e => ({ kind: e.kind, name: EVOLUTIONS[e.kind].name, points: e.points, center: e.center }))], combos, linked, joyaMatches, total: points + bDelta + gPoints + jPoints + (paraje ? PARAJE_POINTS : 0) };
  }

  // ---------- joya escondida ----------
  const nearest = c => Math.min(...[...g.tiles.values()].filter(t => !t.sierra && !t.wild).map(t => hexDist(t, c)));
  // Cada JOYA_EVERY losetas (desde JOYA_AT) esconde la siguiente joya abierta, a JOYA_DIST de la orilla y del
  // lado que le toca (JOYA_SIDES). Con su propio azar, para no mover el orden de las losetas que salen.
  const wpos = c => ({ x: 1.5 * c.q, z: Math.sqrt(3) * (c.r + c.q / 2) });
  // ¿queda a menos de JOYA_GAP de otra joya (escondida o ya conectada)?
  function nearJoya(fp) {
    const others = [...g.joyaSpots.flatMap(j => pieceCells(j.id, j.q, j.r)), ...[...g.tiles.values()].filter(t => t.rincon && JOYAS[t.rincon]).flatMap(t => t.cells || [t])];
    return fp.some(p => others.some(o => hexDist(o, p) <= JOYA_GAP));
  }
  function spawnJoya() {
    const out = [];
    while (g.joyaCount < joyaPool.length && g.placed >= (g.joyaAt ?? JOYA_AT) + g.joyaCount * JOYA_EVERY) {
      const all = [...g.tiles.values()].filter(t => !t.ghost && !t.sierra && !t.wild), id = joyaPool[g.joyaCount], side = JOYA_SIDES[g.joyaCount % JOYA_SIDES.length] * Math.PI / 180;
      // 28 nov (A + B): cada una más lejos que la anterior (JOYA_DIST + n) y medida desde el CUERPO de la isla, no
      // desde la loseta más cercana: así un brazo largo no la acerca. El cuerpo = centro de la isla y el radio que
      // abarca el 70 % de sus losetas. Ninguna loseta queda a menos de JOYA_MIN. El tutorial (joyaDist) sigue a
      // su distancia fija de la orilla.
      const tuto = opts.joyaDist != null, D = tuto ? opts.joyaDist : JOYA_DIST + g.joyaCount;
      const cq = all.reduce((a, t) => a + t.q, 0) / all.length, cr = all.reduce((a, t) => a + t.r, 0) / all.length;
      const fromC = c => (Math.abs(c.q - cq) + Math.abs(c.r - cr) + Math.abs(c.q + c.r - cq - cr)) / 2;
      const ds = all.map(fromC).sort((a, b) => a - b), want = ds[Math.floor((ds.length - 1) * .7)] + D;
      g.joyaCount++;
      const busy = spotCells(), spread = Math.max(0, ...(PIECES[id].cells || [[0, 0]]).map(([a, b]) => hexDist({ q: 0, r: 0 }, { q: a, r: b })));
      const R0 = Math.ceil(want + spread + 2), q0 = Math.round(cq), r0 = Math.round(cr);
      // cada lugar posible: su huella libre, lejos de otras joyas; fit = qué tan lejos queda de lo que se busca
      const opt = [];
      for (let dq = -R0; dq <= R0; dq++) for (let dr = -R0; dr <= R0; dr++) {
        const c = { q: q0 + dq, r: r0 + dr }, fp = pieceCells(id, c.q, c.r);
        if (fp.some(p => g.tiles.has(key(p.q, p.r)) || busy.has(key(p.q, p.r)) || isPastCoast(p.q, p.r)) || nearJoya(fp)) continue;
        const near = Math.min(...fp.map(nearest));
        if (tuto) { if (near === D) opt.push({ c, fit: 0 }); continue; }
        if (near < JOYA_MIN) continue;
        opt.push({ c, fit: Math.abs(Math.min(...fp.map(fromC)) - want) });
      }
      if (!opt.length) continue;
      // las que quedan a la distancia buscada (si no hay, las más cercanas a ella)
      const bestFit = Math.min(...opt.map(o => o.fit)), cells = opt.filter(o => o.fit <= Math.max(.75, bestFit + .5)).map(o => o.c);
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
      const fp = pieceCells(s.id, s.q, s.r), own = new Set(fp.map(c => key(c.q, c.r)));
      if (!fp.some(c => neighbors(c.q, c.r).some(n => n && !n.ghost && !own.has(key(n.q, n.r))))) continue;
      let t;
      if (isMulti(s.id)) t = putPiece(s.id, s.q, s.r, 0, 7);
      else { t = { q: s.q, r: s.r, id: nextId++, seed: 7, edges: PIECES[s.id].edges.slice(), rot: 0, building: null, rincon: s.id }; g.tiles.set(key(s.q, s.r), t); }
      g.deck += JOYA_TILES;
      // sus tramos que coinciden con lo que ya la toca suman como coincidencias
      const mp = t.cells ? pieceMatches(t).matches.length * MATCH_POINTS : 0;
      g.tilePoints += mp;
      got.push({ q: s.q, r: s.r, id: s.id, points: buildingScore(t) + mp, tiles: JOYA_TILES, cells: t.cells || null });
    }
    if (got.length) g.joyaSpots = g.joyaSpots.filter(s => !got.some(x => x.q === s.q && x.r === s.r));
    return got;
  }
  // ---------- parajes: aparecen lejos y se conectan ----------
  const parajePool = L ? [] : (() => { const rp = rng(seed * 61 + 5), l = parajesOf(state).slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rp() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l.slice(0, PARAJE_MAX); })();
  function spawnParaje() {
    const out = [];
    while (opts.parajes !== false && g.parajeCount < parajePool.length && g.placed >= PARAJE_AT + g.parajeCount * PARAJE_EVERY) {
      const id = parajePool[g.parajeCount], P = PARAJES[id], rp = rng(seed * 89 + g.placed * 7 + g.parajeCount);
      g.parajeCount++;
      const all = [...g.tiles.values()].filter(t => !t.ghost && !t.sierra && !t.wild);
      const cq = all.reduce((a, t) => a + t.q, 0) / all.length, cr = all.reduce((a, t) => a + t.r, 0) / all.length;
      const fromC = c => (Math.abs(c.q - cq) + Math.abs(c.r - cr) + Math.abs(c.q + c.r - cq - cr)) / 2;
      const ds = all.map(fromC).sort((a, b) => a - b), want = ds[Math.floor((ds.length - 1) * .7)] + PARAJE_DIST;
      const n = Math.floor(rp() * 6), cells = P.tiles.map(([dq, dr, ...rest]) => [...rotCell([dq, dr], n), ...rest]);
      // lo que no se puede encimar ni tener pegado: losetas, joyas escondidas y otros parajes (con un hueco de 1)
      const busy = spotCells(), R0 = Math.ceil(want + 3), q0 = Math.round(cq), r0 = Math.round(cr), opt = [];
      for (let dq = -R0; dq <= R0; dq++) for (let dr = -R0; dr <= R0; dr++) {
        const fp = cells.map(([a, b]) => ({ q: q0 + dq + a, r: r0 + dr + b }));
        if (fp.some(p => g.tiles.has(key(p.q, p.r)) || busy.has(key(p.q, p.r)) || isPastCoast(p.q, p.r) || DIRS.some(([x, y]) => { const t = g.tiles.get(key(p.q + x, p.r + y)); return (t && (t.sierra || t.wild)) || busy.has(key(p.q + x, p.r + y)); }))) continue;
        const near = Math.min(...fp.map(p => Math.min(...all.map(t => hexDist(t, p)))));
        if (near < PARAJE_MIN) continue;
        opt.push({ fp, fit: Math.abs(Math.min(...fp.map(fromC)) - want) });
      }
      if (!opt.length) continue;
      const bestFit = Math.min(...opt.map(o => o.fit)), good = opt.filter(o => o.fit <= bestFit + .75);
      const pick = good[Math.floor(rp() * good.length)].fp;
      const made = cells.map(([, , terr, extra = {}], i) => {
        const t = { q: pick[i].q, r: pick[i].r, id: nextId++, seed: 1 + Math.floor(rp() * 1e6), edges: Array.isArray(terr) ? rotateEdges(terr, n) : fill(terr), rot: 0, building: null, paraje: id, wild: true, ...extra };
        if (terr === 'hill') t.fixed = true;
        if (t.upgrade && t.center === undefined) t.center = true;
        g.tiles.set(key(t.q, t.r), t);
        return t;
      });
      out.push({ id, name: P.name, tiles: made });
    }
    return out;
  }
  // ¿la jugada llegó a una sierra escondida (solo su contorno)? se descubre entera
  function revealSierras() {
    const got = [];
    for (const t of [...g.tiles.values()]) {
      if (!t.hidden || t.coast || got.some(x => x.name === t.sierra)) continue;
      if (!neighbors(t.q, t.r).some(n => n && !n.ghost && !n.wild && !n.sierra)) continue;
      const mine = [...g.tiles.values()].filter(x => x.hidden && x.sierra === t.sierra);
      mine.forEach(x => { delete x.hidden; });
      got.push({ name: t.sierra, q: t.q, r: t.r, tiles: mine });
    }
    return got;
  }
  // La costa se descubre casilla por casilla: las de mar a SHOW_NEAR o menos de la isla ya se ven (como mar).
  // Devuelve { name, first, tiles } (first = es la primera vez que se ve el mar en esta isla) o null.
  function revealCoast() {
    const hid = [...g.tiles.values()].filter(t => t.coast && t.hidden);
    if (!hid.length) return null;
    const land = [...g.tiles.values()].filter(t => !t.ghost && !t.sierra && !t.wild && !t.hidden);
    const first = ![...g.tiles.values()].some(t => t.coast && !t.hidden);
    const tiles = hid.filter(c => land.some(t => hexDist(t, c) <= SHOW_NEAR));
    tiles.forEach(t => { t.hidden = false; });
    return tiles.length ? { name: tiles[0].sierra, first, tiles } : null;
  }
  // ¿la jugada tocó un paraje suelto? se conecta entero
  function connectParaje() {
    const got = [];
    for (const t of [...g.tiles.values()]) {
      if (!t.wild) continue;
      if (!neighbors(t.q, t.r).some(n => n && !n.ghost && !n.wild && !n.sierra)) continue;
      const mine = [...g.tiles.values()].filter(x => x.wild && x.paraje === t.paraje);
      mine.forEach(x => { delete x.wild; });
      g.deck += PARAJE_TILES; g.tilePoints += PARAJE_POINTS; g.parajePts = (g.parajePts || 0) + PARAJE_POINTS;
      got.push({ id: t.paraje, name: PARAJES[t.paraje]?.name || t.paraje, q: t.q, r: t.r, points: PARAJE_POINTS, tiles: PARAJE_TILES });
    }
    return got;
  }
  // Cómo se ve cada joya escondida desde la isla: lejos (solo el contorno) o cerca (la pieza en blanco).
  function joyaInfo() {
    return g.joyaSpots.map(s => { const fp = pieceCells(s.id, s.q, s.r), dist = Math.min(...fp.map(nearest)); return { ...s, cells: fp, dist, near: dist <= JOYA_NEAR }; });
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
    if (L) return earned; // en la isla libre los oficios no se ganan: se escogen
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
  // Retos: cuánto lleva cada uno y paga los cumplidos (una vez). Con la tanda completa: estrella de reto y tanda
  // nueva; al terminar la isla, los que faltaron se pierden. Lo recién cumplido o perdido queda en g.retosJust y la
  // tanda recién completada en g.tandaJust (lo enseña la interfaz).
  // Se cambia el arreglo entero (no los objetos): deshacer guarda la referencia.
  function checkRetos() {
    const just = [];
    g.tandaJust = 0;
    g.retos = g.retos.map(r => {
      if (r.done || r.failed) return r;
      const R0 = RETO_BY_ID[r.id], have = R0 ? R0.have(g) : 0;
      if (have - (r.base || 0) >= r.need) { g.tilePoints += RETO_POINTS; g.retosHechos++; const n = { ...r, have, done: true }; just.push(n); return n; }
      if (g.over) { const n = { ...r, have, failed: true }; just.push(n); return n; }
      return have === r.have ? r : { ...r, have };
    });
    if (g.retos.length && g.retos.every(r => r.done)) { g.tanda++; g.tandaJust = g.tanda; newTanda(); }
    g.retosJust = just;
  }
  function checkOver() {
    if (L) { g.over = false; return; } // la isla libre nunca se acaba
    checkRetos();
    g.over = g.hand.every(t => !t) && g.buildingHand.length === 0 && g.rinconHand.length === 0 && choices().length === 0;
    // al terminar, los que faltaron se pierden
    if (g.over) { const j = g.retosJust, tj = g.tandaJust; checkRetos(); g.retosJust = [...j, ...g.retosJust]; g.tandaJust ||= tj; }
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
    if (p.matches.length >= 3) g.good3++;
    if (p.matches.length + p.mismatches.length >= 4) g.good4++;
    // edificios que subieron
    const bumps = [];
    for (const [k, v] of before) { const t = g.tiles.get(k), now = buildingScore(t); if (now !== v) bumps.push({ q: t.q, r: t.r, delta: now - v }); }
    const joyas = connectJoya(), parajes = connectParaje(), sierras = revealSierras(), coast = revealCoast();
    const { done: questsDone, failed: questsFailed } = payQuests();
    g.hand[handIndex] = draw();
    refill();
    // lo que toca una ciudad, nopalera o rancho crece solo con ella (sin preguntar)
    const grown = [];
    for (let e; (e = ready().find(x => x.grow));) grown.push(evolve(e.id, true));
    const fresh = choices().filter(e => !wasReady.has(e.id));
    const earned = earnBuildings();
    spawnJoya();
    const parajesNew = spawnParaje();
    checkOver();
    return { tile: placed, ...p, bumps, bonusTiles, earned: [...grown.flatMap(x => x.earned), ...earned], grown, fresh, questsDone, questsFailed, joyas, parajes, parajesNew, sierras, coast, score: score() };
  }

  // Poner un rincón en un hueco (como loseta, con giro).
  function placeRincon(index, q, r, rot) {
    const id = g.rinconHand[index], R0 = PIECES[id], multi = isMulti(id);
    if (!R0 || (multi ? !canPlacePiece(id, q, r, rot) : !candidates().has(key(q, r)))) return null;
    snapshot();
    const edges = multi ? NONE6.slice() : rotateEdges(R0.edges, rot);
    const before = new Map([...g.tiles.values()].filter(t => t.building || t.rincon).map(t => [key(t.q, t.r), buildingScore(t)]));
    // pieza grande: neutral (sin coincidencias ni perfecta); de una loseta, como antes
    let p = multi ? null : preview(q, r, edges, null, id);
    const placed = multi ? putPiece(id, q, r, rot, Math.floor(rand() * 1e9)) : { q, r, id: nextId++, seed: Math.floor(rand() * 1e9), edges, rot, building: null, rincon: id };
    if (!multi) g.tiles.set(key(q, r), placed);
    // pieza grande: sus tramos suman como coincidencias (sin perfecta)
    if (multi) { const pm = pieceMatches(placed); p = { matches: [], mismatches: [], pieceMatches: pm.matches, pieceMismatches: pm.mismatches, perfect: false, points: pm.matches.length * MATCH_POINTS }; }
    g.tilePoints += p.points;
    if (p.perfect) { g.perfects++; g.deck += PERFECT_TILES; }
    g.rinconHand = g.rinconHand.filter((_, i) => i !== index);
    const own = buildingScore(placed), bumps = [];
    for (const [k, v] of before) { const t = g.tiles.get(k), now = buildingScore(t); if (now !== v) bumps.push({ q: t.q, r: t.r, delta: now - v }); }
    const joyas = connectJoya(), parajes = connectParaje(), sierras = revealSierras(), coast = revealCoast();
    const { done: questsDone, failed: questsFailed } = payQuests();
    refill();
    const earned = earnBuildings();
    spawnJoya();
    const parajesNew = spawnParaje();
    checkOver();
    return { tile: placed, ...p, own, bumps, earned, questsDone, questsFailed, joyas, parajes, parajesNew, sierras, coast, grown: [], fresh: [], bonusTiles: p.perfect ? PERFECT_TILES : 0, score: score() };
  }

  function previewBuilding(type, q, r) {
    const t = tileAt(q, r);
    if (!t || t.building || t.rincon || t.fixed || t.wild || t.hidden) return null;
    const before = buildingPoints();
    t.building = type;
    const after = buildingPoints();
    t.building = null;
    return after - before;
  }
  // las evoluciones que abriría poner este oficio aquí (las de sus vecinas), juntas por clase: «Pradera en flor ×3»
  function previewBuildingEvos(type, q, r) {
    const t = tileAt(q, r);
    if (!t || t.building || t.rincon || t.fixed || t.wild || t.hidden) return [];
    const before = choices();
    t.building = type;
    const now = choices().filter(e => !before.some(b => b.id === e.id));
    t.building = null;
    const by = new Map();
    for (const e of now) { const o = by.get(e.kind) || { kind: e.kind, name: EVOLUTIONS[e.kind].name, points: 0, n: 0 }; o.points += e.points; o.n++; by.set(e.kind, o); }
    return [...by.values()].map(o => ({ ...o, name: o.n > 1 ? `${o.name} ×${o.n}` : o.name }));
  }
  function placeBuilding(index, q, r) {
    const type = g.buildingHand[index], t = tileAt(q, r);
    if (!type || !t || t.building || t.rincon || t.fixed || t.wild || t.hidden) return null; // ni en parajes escondidos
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

  // ---------- isla libre ----------
  // Pone lo escogido: { kind: 'tile', edges, seed?, crop? } · { kind: 'oficio', type } · { kind: 'pieza', id }.
  // Usa las mismas jugadas del juego (placeTile, placeBuilding, placeRincon) con una mano de una sola cosa, así
  // coincidencias, evoluciones y lo que crece solo funcionan igual. Solo deja lo abierto (L.terrains, buildings, pieces).
  function placeLibre(spec, q, r, rot = 0) {
    if (!L || !spec) return null;
    if (spec.kind === 'tile') {
      const edges = spec.edges;
      if (!edges || edges.length !== 6 || edges.some(e => !L.terrains.includes(e)) || new Set(edges).size > 3) return null;
      const h = g.hand;
      g.hand = [{ id: nextId++, edges: edges.slice(), seed: spec.seed ?? Math.floor(rand() * 1e9) }];
      const res = placeTile(0, q, r, rot);
      g.hand = h;
      if (res && spec.crop) res.tile.crop = spec.crop;
      return res;
    }
    if (spec.kind === 'oficio') {
      if (!L.buildings.includes(spec.type) || !BUILDINGS[spec.type]) return null;
      g.buildingHand = [spec.type];
      const res = placeBuilding(0, q, r);
      g.buildingHand = [];
      return res;
    }
    if (spec.kind === 'pieza') {
      if (!L.pieces.includes(spec.id) || !PIECES[spec.id]) return null;
      g.rinconHand = [spec.id];
      const res = placeRincon(0, q, r, rot);
      g.rinconHand = [];
      return res;
    }
    return null;
  }
  // Quita lo de (q, r): what = 'oficio' quita solo el oficio de encima; si no, la loseta, o la pieza grande entera
  // si es parte de una. Devuelve las casillas que quedaron vacías y si fue un oficio.
  function removeAt(q, r, what = 'todo') {
    if (!L) return null;
    let t = tileAt(q, r);
    if (!t || t.ghost) return null;
    if (t.part) t = g.tiles.get(t.part) || t;
    snapshot();
    if (what === 'oficio' || (t.building && !t.rincon && what !== 'loseta')) {
      if (!t.building) { history.pop(); return null; }
      t.building = null;
      return { building: true, q: t.q, r: t.r, cells: [] };
    }
    const cells = t.multi ? t.cells.map(c => ({ q: c.q, r: c.r })) : [{ q: t.q, r: t.r }];
    for (const c of cells) g.tiles.delete(key(c.q, c.r));
    return { building: false, q: t.q, r: t.r, cells };
  }

  const stars = () => starsFor(state, score());
  const retosDone = () => g.retosHechos;
  // de dónde salieron los puntos (final de isla): losetas (orillas, perfectas, joyas), evoluciones, oficios y rincones, encargos y retos
  const breakdown = () => { const evo = g.evoPts || 0, enc = g.questCount * QUEST_POINTS, ret = g.retosHechos * RETO_POINTS, par = g.parajePts || 0, bld = buildingPoints(); return { losetas: g.tilePoints - evo - enc - ret - par, evoluciones: evo, oficios: bld, encargos: enc, retos: ret, parajes: par }; };
  return Object.assign(g, { seasonAt, setSeasonMode, seasonOn: !!EST, seasonSnow: EST?.snow ?? .25, tileAt, neighbors, candidates, preview, placeTile, previewBuilding, previewBuildingEvos, placeBuilding, buildingScore, score, countAround, ready: choices, evolve: id => evolve(id), joyaInfo, spawnJoya, canPlacePiece, previewPiece, addRincones: ids => { for (const id of ids) if (RINCONES[id] && !rinconPool.includes(id)) rinconPool.push(id); }, undo, redo, placeLibre, removeAt, libre: !!L, canUndo: () => history.length > 0, canRedo: () => future.length > 0, save, load, quests, area, oficioNext, retosDone, breakdown, ignore, placeRincon, stars, goals: R.stars, rules: R });
}

// Reglas de la isla libre: los oficios abiertos y las evoluciones del banco (de cualquier estado) que caben en los
// terrenos y oficios abiertos. Sin estrellas ni mazo.
export function libreRules({ terrains = [], buildings = [] }) {
  const has = new Set(terrains);
  const evolutions = Object.keys(EVOLUTIONS).filter(k => {
    const E = EVOLUTIONS[k];
    if (E.from && !has.has(E.from)) return false;
    if (E.oficio) return buildings.includes(E.oficio);
    if (E.by && !E.touch && !buildings.includes(E.by)) return false;
    if (touchOf(E).some(t => !has.has(t))) return false;
    if (E.around && !has.has(E.around[0])) return false;
    return true;
  });
  return { buildings: buildings.slice(), evolutions, stars: [], parajes: [] };
}

// ---------- estados armados (29 nov) ----------
// Los 29 estados que no van a mano (CDMX, Veracruz y Yucatán sí) se arman con su tabla (estados-reglas.js) y sus
// piezas del catálogo (estados-piezas.js, generado): mazo, oficios, evoluciones, rincones de 3 y joyas de 7 con sus
// tramos y reglas tentativas, costa, sierras, parajes y estaciones. Todo por calibrar, como Veracruz.
{
  const LET = { g: 'grass', f: 'forest', c: 'field', w: 'water', t: 'town', b: 'beach', j: 'jungle', d: 'desert' };
  const TN = { grass: 'pradera', forest: 'bosque', field: 'campo', water: 'agua', town: 'pueblo', beach: 'playa', jungle: 'selva', desert: 'desierto', sea: 'mar' };
  // si el estado no tiene ese terreno, su tramo toma el más parecido que sí tenga
  const ALT = { desert: ['field', 'grass'], jungle: ['forest', 'grass'], forest: ['jungle', 'grass'], beach: ['grass'], field: ['grass'], grass: ['field'] };
  const textOf = rules => {
    const fl = rules.find(r => r.flat), per = rules.filter(r => r.t), bl = rules.find(r => r.bld), up = rules.find(r => r.up);
    // los de igual valor y alcance van juntos: «+3 por cada orilla de pradera y de desierto alrededor»
    const grp = []; for (const r of per) { const g0 = grp.find(g => g.per === r.per && (g.r || 1) === (r.r || 1)); if (g0) g0.ts.push(r.t); else grp.push({ per: r.per, r: r.r, ts: [r.t] }); }
    const parts = grp.map(g => `+${g.per} por cada orilla de ${g.ts.map(t => TN[t]).join(' y de ')}${g.r === 2 ? ' a dos losetas' : ' alrededor'}`);
    if (bl) parts.push(`+${bl.bld} por cada pieza de la colección vecina`);
    if (up) parts.push(`+${up.per} por cada ${EVOLUTIONS[up.up].name.toLowerCase()} vecina`);
    return (fl ? `+${fl.flat}` + (parts.length ? ', y ' : '') : '') + parts.join(', ');
  };
  for (const [K, C] of Object.entries(ESTADOS_REGLAS)) {
    const P = PIEZAS_ESTADOS[K]; if (!P || STATE_RULES[K]) continue;
    const base = Object.fromEntries(Object.entries(C.deck).map(([k, v]) => [LET[k], v]));
    const has = new Set(Object.keys(base)), coastal = !!C.mar && COSTEROS.includes(K);
    const avail = new Set([...has, ...(coastal ? ['sea'] : []), ...(C.sierras.length || C.parajes.some(p => PARAJES[p]?.tiles.some(t => t[2] === 'hill')) ? ['hill'] : [])]);
    const fit = t => has.has(t) ? t : (ALT[t] || []).find(a => has.has(a)) || 'grass';
    // oficios: los tres de siempre y hasta 6 del estado (de sus terrenos, uno por terreno antes de repetir)
    const cands = Object.entries(OFICIOS_GEN).filter(([id, o]) => o.where.includes(K) && !EVOLUTIONS[id] && !['tortilleria', 'tiendita', 'taqueria'].includes(id)
      && (BUILDINGS[id] ? BUILDINGS[id].rules : o.rules).every(r => !r.t || avail.has(r.t)));
    const pickB = [], seenT = new Set();
    for (const pass of [0, 1]) for (const [id, o] of cands) {
      if (pickB.length >= 6 || pickB.includes(id)) continue;
      const main = (BUILDINGS[id]?.rules || o.rules).find(r => r.t)?.t;
      if (pass === 0 && seenT.has(main)) continue;
      seenT.add(main); pickB.push(id);
    }
    for (const id of pickB) if (!BUILDINGS[id]) { const o = OFICIOS_GEN[id]; BUILDINGS[id] = { name: o.name, rules: o.rules, text: textOf(o.rules) }; }
    const buildings = ['tortilleria', 'tiendita', 'taqueria', ...pickB];
    // evoluciones: las del banco que caben en sus terrenos y sus oficios
    const evolutions = Object.keys(EVOLUTIONS).filter(k => {
      const E = EVOLUTIONS[k];
      if (E.donde && !E.donde.includes(K)) return false;
      if (E.from && !has.has(E.from)) return false;
      if (E.oficio) return buildings.includes(E.oficio);
      if (E.by && !E.touch && !buildings.includes(E.by)) return false;
      if (touchOf(E).some(t => !avail.has(t))) return false;
      if (E.around && !has.has(E.around[0])) return false;
      return true;
    });
    // rincones de 3 y joyas de 7: tramos del catálogo (con los terrenos del estado) y reglas por lo que tocan
    const sidesOf = s => s.map(fit);
    const mk = (sides, i, joya) => {
      const cnt = {}; sides.forEach(t => cnt[t] = (cnt[t] || 0) + 1);
      const [d, s2] = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]);
      const rules = joya
        ? [{ flat: i % 2 ? 50 : 40 }, { t: d, per: 3, ...(i % 3 === 2 ? { r: 2 } : {}) }, ...(i % 4 === 3 ? [{ bld: 10 }] : s2 ? [{ t: s2, per: 2 }] : [])]
        : s2 ? [{ t: d, per: 2 }, { t: s2, per: 2 }] : [{ flat: 8 }, { t: d, per: 2 }];
      return { edges: A6(d), rules, text: textOf(rules), cells: joya ? FLOWER : TRI };
    };
    P.rincones.forEach(([id, , , , sd], i) => { const s = sidesOf(sd); RINCONES[id] = mk(s, i, false); SIDES[id] = s; });
    P.joyas.forEach(([id, , , , sd], i) => { const s = sidesOf(sd); JOYAS[id] = mk(s, i, true); SIDES[id] = s; });
    Object.assign(PIECES, Object.fromEntries([...P.rincones, ...P.joyas].map(([id]) => [id, RINCONES[id] || JOYAS[id]])));
    const tropical = C.est === 'tropical';
    STATE_RULES[K] = {
      buildings, evolutions, stars: [1000, 1900, 3200],
      ...(C.llano ? { formas: ['llano', 'lago', 'rio'] } : {}),
      parajes: C.parajes.filter(p => PARAJES[p]),
      deck: { base, runs: Object.fromEntries(Object.entries(base).map(([k, v]) => [k, Math.round(v * .9 + 2)])) },
      estaciones: { orden: ['primavera', 'verano', 'otono', tropical ? 'secas' : 'invierno'], snow: tropical ? 0 : C.est },
    };
    const MA = C.marA ?? 0;
    if (coastal) COSTAS[K] = { name: C.mar, a: MA, d: 9, rows: 6, wide: 24 };
    // una sierra del lado del mar se pasa al lado contrario (el mar la taparía)
    const away = ([name, a0, a1, top]) => { const m = (a0 + a1) / 2, dd = Math.abs((((m - MA) % 360) + 540) % 360 - 180); return coastal && dd < 75 ? [name, a0 + 180, a1 + 180, top] : [name, a0, a1, top]; };
    SIERRAS[K] = C.sierras.map(away).map(([name, a0, a1, top]) => ({ name, a: [a0, a1], d: 37, rows: top ? 2 : 1,
      ...(top ? { peaks: [{ a: (a0 + a1) / 2, d: 38, look: top === 'volcan' ? 'volcan' : 'nevado', alt: top === 'volcan' ? 1.4 : 1.9, smoke: top === 'humo', crater: top !== 'volcan' }] } : {}) }));
  }
}
