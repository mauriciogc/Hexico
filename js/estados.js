// Los 32 estados: [clave, nombre, columna y fila en el mapa de hexágonos, bioma, lo que trae].
// Los usan la portada de dev (mapa) y el catálogo (filtro de edificios por estado).
export const ESTADOS = [
  ['BC', 'Baja California', 0, 0, 'desierto', 'Valle de vinos, desierto y mar'],
  ['SON', 'Sonora', 1, 0, 'desierto', 'Sahuaros, dunas y volcanes del Pinacate'],
  ['CHIH', 'Chihuahua', 2, 0, 'sierra', 'Barrancas del Cobre y desierto'],
  ['COAH', 'Coahuila', 3, 0, 'desierto', 'Pozas de Cuatro Ciénegas y viñedos'],
  ['NL', 'Nuevo León', 4, 0, 'sierra', 'Cerros, montaña y gran ciudad'],
  ['SIN', 'Sinaloa', 1.5, 1, 'costa', 'Costa, campos de cultivo y malecón'],
  ['DGO', 'Durango', 2.5, 1, 'sierra', 'Sierra, desierto y la Zona del Silencio'],
  ['ZAC', 'Zacatecas', 3.5, 1, 'ciudad', 'Minas de plata y ciudad de cantera'],
  ['TAMPS', 'Tamaulipas', 4.5, 1, 'costa', 'Costa del Golfo y bosque de niebla'],
  ['BCS', 'Baja California Sur', 0, 2, 'costa', 'Ballena gris y el arco del Cabo'],
  ['NAY', 'Nayarit', 1, 2, 'costa', 'Islas, manglar y pueblo en la laguna'],
  ['JAL', 'Jalisco', 2, 2, 'agave', 'Agave azul, haciendas y mariachi'],
  ['AGS', 'Aguascalientes', 3, 2, 'ciudad', 'Feria, viñedos y ciudad'],
  ['SLP', 'San Luis Potosí', 4, 2, 'selva', 'Huasteca: cascadas, ríos y jardín surrealista'],
  ['COL', 'Colima', 1.5, 3, 'costa', 'Volcán de fuego y playa'],
  ['MICH', 'Michoacán', 2.5, 3, 'sierra', 'Mariposa monarca, lago de Pátzcuaro, aguacate'],
  ['GTO', 'Guanajuato', 3.5, 3, 'ciudad', 'Callejones, túneles y minas'],
  ['QRO', 'Querétaro', 4.5, 3, 'ciudad', 'La gran peña, viñedos y sierra'],
  ['HGO', 'Hidalgo', 5.5, 3, 'sierra', 'Prismas de basalto y pueblos mineros'],
  ['GRO', 'Guerrero', 2, 4, 'costa', 'Playas, platería y montaña'],
  ['MEX', 'Estado de México', 3, 4, 'valle', 'Pirámides, bosque de oyamel y monarcas'],
  ['CDMX', 'Ciudad de México', 4, 4, 'valle', 'Chinampas, canales, trajineras y ciudad'],
  ['TLAX', 'Tlaxcala', 5, 4, 'valle', 'Murales antiguos y santuario de luciérnagas'],
  ['VER', 'Veracruz', 6, 4, 'selva', 'Golfo, volcán nevado, vainilla y café'],
  ['YUC', 'Yucatán', 8, 4, 'selva', 'Cenotes, haciendas y flamencos'],
  ['MOR', 'Morelos', 3.5, 5, 'valle', 'Tepoztlán, balnearios y jardines'],
  ['PUE', 'Puebla', 4.5, 5, 'valle', 'Volcanes, talavera y pirámide con iglesia'],
  ['OAX', 'Oaxaca', 5.5, 5, 'sierra', 'Mezcal, cascadas de piedra y guelaguetza'],
  ['TAB', 'Tabasco', 6.5, 5, 'selva', 'Pantanos, cacao y cabezas olmecas'],
  ['CAMP', 'Campeche', 7.5, 5, 'selva', 'Ciudad amurallada y selva de Calakmul'],
  ['QROO', 'Quintana Roo', 8.5, 5, 'caribe', 'Caribe, arrecife y laguna de siete colores'],
  ['CHIS', 'Chiapas', 6, 6, 'selva', 'Cañón, selva lacandona y ciudades mayas'],
];

// color de cada bioma (el mapa de dev/index.html): el mapa del juego pinta así los estados abiertos
export const BIOMA = { desierto: '#ecd29a', sierra: '#9cc283', costa: '#f4dfa6', agave: '#9fc3c9', valle: '#bcd98a', ciudad: '#dcd2c0', selva: '#6fb886', caribe: '#8fd3e0' };
export const BIOMA_NOMBRE = { desierto: 'Desierto', sierra: 'Sierra y bosque', costa: 'Costa y playa', agave: 'Agave y barranca', valle: 'Valle y lagos', ciudad: 'Ciudad colonial', selva: 'Selva', caribe: 'Caribe' };
