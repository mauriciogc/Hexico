// node tools/revisar.mjs id1 id2 … → marca piezas del catálogo como «arregladas, por revisar» (punto amarillo)
import { readFileSync, writeFileSync } from 'node:fs';
const f = new URL('../dev/revisar.json', import.meta.url);
let R = {}; try { R = JSON.parse(readFileSync(f, 'utf8')); } catch {}
for (const id of process.argv.slice(2)) R[id] = Date.now();
writeFileSync(f, JSON.stringify(R, null, 1));
console.log(Object.keys(R).length, 'piezas por revisar');
