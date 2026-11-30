// Cómo es cada estado en la partida (29 nov, todos abiertos para probar; reglas y estrellas por calibrar). CDMX,
// Veracruz y Yucatán van a mano en engine.js; los demás se arman con esta tabla (engine.js, «estados armados»):
//   deck  = reparto de terrenos del mazo (g pradera, f bosque, c campo, w agua, t pueblo, b playa, j selva, d desierto)
//   mar   = nombre de su costa (solo estados de COSTEROS); marA = hacia dónde queda, como en el mapa (0 norte = atrás de la
//           vista inicial, 90 oriente = derecha, 180 sur, 270 poniente); llano = plano (sin forma de cerro)
//   est   = 'tropical' (secas en vez de invierno) o la nieve de su invierno (0 a 1)
//   sierras = [nombre, ángulo inicial, ángulo final, cumbre] (si caen del lado del mar, se pasan al lado contrario) (cumbre: 'nevado', 'volcan', 'humo' = volcán con fumarola, o nada)
//   parajes = islitas para conectar (PARAJES de engine.js)
export const ESTADOS_REGLAS = {
  MEX: { deck: { g: 18, f: 24, c: 20, w: 12, t: 20 }, est: .35, sierras: [['Nevado de Toluca', 170, 186, 'nevado'], ['Sierra de las Cruces', -95, -85]], parajes: ['volcan', 'hacienda', 'monarca', 'barrio'] },
  MOR: { deck: { g: 18, f: 16, c: 22, w: 14, t: 18, j: 8 }, est: 'tropical', sierras: [['Sierra del Chichinautzin', -8, 8, 'volcan'], ['Sierra de Tepoztlán', 100, 112]], parajes: ['volcan', 'hacienda', 'barrio'] },
  PUE: { deck: { g: 18, f: 22, c: 22, w: 10, t: 20, d: 6 }, est: .3, sierras: [['Popocatépetl e Iztaccíhuatl', -12, 6, 'humo'], ['Sierra Norte de Puebla', 160, 180]], parajes: ['volcan', 'hacienda', 'barrio', 'niebla'] },
  TLAX: { deck: { g: 20, f: 20, c: 24, w: 10, t: 20 }, est: .3, sierras: [['La Malinche', 170, 186, 'nevado']], parajes: ['volcan', 'hacienda', 'barrio'] },
  HGO: { deck: { g: 20, f: 22, c: 18, w: 10, t: 20, d: 8 }, est: .2, sierras: [['Sierra de Pachuca', 165, 190], ['Sierra Gorda', -100, -84]], parajes: ['minero', 'niebla', 'hacienda'] },
  QRO: { deck: { g: 20, f: 18, c: 20, w: 10, t: 22, d: 8 }, est: .15, sierras: [['Sierra Gorda', 160, 195], ['Peña de Bernal', 80, 86, 'volcan']], parajes: ['minero', 'niebla', 'hacienda'] },
  GTO: { deck: { g: 18, f: 14, c: 22, w: 10, t: 24, d: 10 }, est: .15, sierras: [['Sierra de Santa Rosa', 165, 195]], parajes: ['minero', 'hacienda', 'barrio'] },
  MICH: { deck: { g: 18, f: 26, c: 20, w: 14, t: 18, b: 8 }, marA: 215, mar: 'Océano Pacífico', est: .2, sierras: [['Pico de Tancítaro', 165, 180, 'nevado'], ['Paricutín', 190, 198, 'humo']], parajes: ['monarca', 'hacienda', 'naranjal', 'tortuguero'] },
  GRO: { deck: { g: 18, f: 20, c: 16, w: 10, t: 18, b: 14, j: 6 }, marA: 190, mar: 'Océano Pacífico', est: 'tropical', sierras: [['Sierra Madre del Sur', 160, 200]], parajes: ['minero', 'niebla', 'tortuguero', 'manglar'] },
  OAX: { deck: { g: 16, f: 22, c: 18, w: 10, t: 18, b: 10, j: 8, d: 6 }, marA: 185, mar: 'Océano Pacífico', est: 'tropical', sierras: [['Sierra Juárez', 165, 195], ['Sierra Mixteca', 225, 240]], parajes: ['niebla', 'barrio', 'canon', 'tortuguero'] },
  QROO: { deck: { g: 12, j: 24, c: 8, w: 12, t: 16, b: 20 }, marA: 90, mar: 'Mar Caribe', llano: true, est: 'tropical', sierras: [], parajes: ['cenote', 'tortuguero', 'manglar', 'selvaalta'] },
  CAMP: { deck: { g: 16, j: 24, c: 14, w: 12, t: 16, b: 12 }, marA: 290, mar: 'Golfo de México', llano: true, est: 'tropical', sierras: [], parajes: ['cenote', 'selvaalta', 'manglar', 'hacienda'] },
  TAB: { deck: { g: 18, j: 22, c: 14, w: 18, t: 16, b: 10 }, marA: 0, mar: 'Golfo de México', llano: true, est: 'tropical', sierras: [], parajes: ['manglar', 'selvaalta', 'tortuguero'] },
  CHIS: { deck: { g: 16, f: 18, j: 22, c: 14, w: 12, t: 16, b: 8 }, marA: 200, mar: 'Océano Pacífico', est: 'tropical', sierras: [['Volcán Tacaná', 170, 182, 'volcan'], ['Sierra Madre de Chiapas', 195, 225]], parajes: ['niebla', 'selvaalta', 'manglar', 'barrio'] },
  JAL: { deck: { g: 20, f: 16, c: 24, w: 12, t: 18, b: 10 }, marA: 260, mar: 'Océano Pacífico', est: .1, sierras: [['Nevado de Colima', 170, 184, 'nevado'], ['Sierra de Tapalpa', 200, 215]], parajes: ['hacienda', 'niebla', 'tortuguero', 'barrio'] },
  AGS: { deck: { g: 20, f: 14, c: 22, w: 10, t: 24, d: 8 }, est: .2, sierras: [['Sierra Fría', 165, 195]], parajes: ['hacienda', 'barrio'] },
  SLP: { deck: { g: 16, f: 16, j: 16, c: 16, w: 14, t: 16, d: 8 }, est: .15, sierras: [['Sierra de Catorce', 160, 185], ['Sierra Gorda', 100, 115]], parajes: ['minero', 'niebla', 'selvaalta', 'dunas'] },
  ZAC: { deck: { g: 18, f: 10, c: 20, w: 8, t: 22, d: 16 }, est: .4, sierras: [['Cerro de la Bufa', 175, 182, 'volcan'], ['Sierra Fría', 200, 220]], parajes: ['minero', 'hacienda', 'dunas'] },
  DGO: { deck: { g: 18, f: 22, c: 14, w: 10, t: 16, d: 16 }, est: .5, sierras: [['Sierra Madre Occidental', 150, 210]], parajes: ['minero', 'dunas', 'canon'] },
  NAY: { deck: { g: 18, f: 16, j: 10, c: 16, w: 14, t: 16, b: 14 }, marA: 270, mar: 'Océano Pacífico', est: 'tropical', sierras: [['Volcán Ceboruco', 170, 182, 'volcan']], parajes: ['manglar', 'tortuguero', 'naranjal'] },
  COL: { deck: { g: 18, f: 16, j: 10, c: 16, w: 10, t: 16, b: 14 }, marA: 230, mar: 'Océano Pacífico', est: 'tropical', sierras: [['Volcán de Fuego', 170, 180, 'humo'], ['Nevado de Colima', 182, 192, 'nevado']], parajes: ['tortuguero', 'manglar', 'naranjal'] },
  SIN: { deck: { g: 20, f: 12, c: 24, w: 12, t: 16, b: 14, d: 6 }, marA: 255, mar: 'Mar de Cortés', est: 'tropical', sierras: [['Sierra Madre Occidental', 160, 205]], parajes: ['manglar', 'tortuguero', 'minero'] },
  NL: { deck: { g: 18, f: 20, c: 14, w: 10, t: 22, d: 14 }, est: .3, sierras: [['Cerro de la Silla', 172, 182, 'volcan'], ['Sierra Madre Oriental', 195, 230]], parajes: ['hacienda', 'canon', 'naranjal'] },
  TAMPS: { deck: { g: 20, f: 20, c: 18, w: 12, t: 16, b: 14 }, marA: 90, mar: 'Golfo de México', est: .05, sierras: [['Sierra Madre Oriental', 160, 200]], parajes: ['niebla', 'tortuguero', 'manglar'] },
  COAH: { deck: { g: 18, f: 10, c: 16, w: 10, t: 18, d: 26 }, est: .35, sierras: [['Sierra de Arteaga', 165, 200]], parajes: ['dunas', 'canon', 'hacienda'] },
  CHIH: { deck: { g: 16, f: 22, c: 14, w: 8, t: 16, d: 22 }, est: .6, sierras: [['Sierra Tarahumara', 150, 215]], parajes: ['minero', 'canon', 'dunas'] },
  SON: { deck: { g: 16, f: 6, c: 18, w: 8, t: 16, b: 12, d: 28 }, marA: 260, mar: 'Mar de Cortés', est: .1, sierras: [['El Pinacate', 330, 344, 'volcan'], ['Sierra Madre Occidental', 80, 115]], parajes: ['dunas', 'canon', 'minero', 'tortuguero'] },
  BCS: { deck: { g: 12, f: 4, c: 10, w: 8, t: 16, b: 22, d: 26 }, marA: 250, mar: 'Océano Pacífico', est: 'tropical', sierras: [['Sierra de la Laguna', 165, 195]], parajes: ['dunas', 'tortuguero', 'manglar'] },
  BC: { deck: { g: 16, f: 8, c: 18, w: 8, t: 18, b: 16, d: 20 }, marA: 270, mar: 'Océano Pacífico', est: .15, sierras: [['Sierra de San Pedro Mártir', 160, 200]], parajes: ['dunas', 'canon', 'tortuguero'] },
};
