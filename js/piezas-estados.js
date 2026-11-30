// Modelos de los estados para la isla, la Colección y las piezas grandes (29 nov: todos los estados abiertos).
// Cada archivo de estado se registra solo al importarse (estados-todos.js los trae todos); Edo. de México y Morelos
// tienen su propia fábrica y aquí se registran con su clave («mex.floresTile», «mor.tepozteco»).
import './estados-todos.js';
import { registrar } from './estados-modelos.js';
import { mexModels } from './mex.js';
import { morModels } from './mor.js';
registrar('mex', mexModels);
registrar('mor', morModels);
export { estadosModels } from './estados-modelos.js';
