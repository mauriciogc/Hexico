// Auditoría (pedida por el usuario, 11 dic): ¿todo lo que se presenta se puede dibujar?
// oficios de cada estado (y sus versiones grandes), rincones y joyas de cada estado, y cada evolución en su loseta.
import * as THREE from '../vendor/three.module.min.js';
import { STYLES } from '../js/styles.js';
import { buildTile, buildTileOrganic, buildBuilding } from '../js/models.js';
import { grandesModels, GRANDE_OF } from '../js/grandes.js';
import { STATE_RULES, EVOLUTIONS, BUILDINGS, PIECES, sidesNb, evolutionsOf } from '../js/engine.js';
import { ESPECIALES } from '../js/especiales.js';

const style = STYLES.paper;
const mat = new THREE.MeshBasicMaterial();
const mats = new Proxy({}, { get: () => mat });
const ctx = { T: style.slab, mesh: b => new THREE.Mesh(b.build(), mat),
  tile: (edges, seed, terrain = {}, opts = {}) => { const st = { ...style, terrain: { ...style.terrain, ...terrain } }; const { land, water } = (st.organic ? buildTileOrganic : buildTile)({ id: seed, seed, edges, nb: opts.nb || null }, st, opts); const g = new THREE.Group(); g.add(new THREE.Mesh(land, mat)); if (water) g.add(new THREE.Mesh(water, mat)); return g; } };
const tris = g => { let t = 0; g.traverse(o => { if (o.geometry) t += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; }); return Math.round(t); };
const fallas = [], pesadas = [];

// 1) oficios de cada estado y sus versiones grandes
const ofs = new Set();
for (const [st, R] of Object.entries(STATE_RULES)) for (const b of R.buildings || []) ofs.add(b);
for (const [id, B] of Object.entries(BUILDINGS)) if (B.base) ofs.add(id);
for (const t of ofs) {
  if (!BUILDINGS[t]) { fallas.push(`oficio ${t}: no está en BUILDINGS`); continue; }
  if (!BUILDINGS[t].name || !BUILDINGS[t].text) fallas.push(`oficio ${t}: le falta nombre o texto`);
  try { const g = buildBuilding(t, style, mats, 3); if (tris(g) < 30) fallas.push(`oficio ${t}: se dibuja vacío (${tris(g)} triángulos)`); } catch (e) { fallas.push(`oficio ${t}: TRUENA ${e.message}`); }
}
console.log('oficios revisados:', ofs.size);

// 2) rincones y joyas de cada estado
const G = grandesModels(ctx); let np = 0;
for (const [st, E] of Object.entries(ESPECIALES)) for (const x of [...(E.medianos || []), ...(E.pro || [])]) {
  np++;
  if (!PIECES[x.id]) { fallas.push(`${st} ${x.id}: no está en PIECES`); continue; }
  const gk = GRANDE_OF[x.id]; if (!gk || !G[gk]) { fallas.push(`${st} ${x.id}: sin modelo grande (${gk})`); continue; }
  try { const g = G[gk].make(sidesNb(x.id)); const t = tris(g), max = G[gk].cells.length * 3500; if (t > max * 1.15) pesadas.push(`${x.id}: ${t} de ${max}`); } catch (e) { fallas.push(`${st} ${x.id}: TRUENA ${e.message} ${e.stack.split('\n')[1].trim()}`); }
}
console.log('rincones y joyas revisados:', np);

// 3) evoluciones: su letrero y su loseta
const VIEW_EDGES = { minero: ['hill', 'hill', 'town', 'town', 'town', 'town'], faldas: ['hill', 'town', 'town', 'town', 'town', 'town'], niebla: ['hill', 'forest', 'forest', 'forest', 'forest', 'hill'] };
for (const [k, Ev] of Object.entries(EVOLUTIONS)) {
  if (!Ev.name || !Ev.text) fallas.push(`evolución ${k}: le falta nombre o texto`);
  if (Ev.oficio) { if (!BUILDINGS[k]) fallas.push(`evolución ${k}: oficio grande sin BUILDINGS`); continue; }
  for (const center of [true, false]) {
    try { buildTileOrganic({ id: 993, seed: 993 + (center ? 0 : 1), edges: VIEW_EDGES[k] || Array(6).fill(Ev.from || 'town'), center, upgrade: k }, style, {}); }
    catch (e) { fallas.push(`evolución ${k} (centro ${center}): TRUENA ${e.message} ${e.stack.split('\n')[1].trim()}`); }
  }
}
// las cuatro rehechas en una loseta como las del juego, con sus vecinas (puerto con mar, minero con cerro)
const prueba = [['city', Array(6).fill('town')], ['villa', Array(6).fill('town')], ['minero', ['town', 'town', 'town', 'town', 'town', 'town'], { nb: ['hill', null, null, null, null, null] }], ['puerto', ['town', 'beach', 'beach', 'town', 'town', 'town'], { nb: [null, 'sea', 'sea', null, null, null] }]];
for (const [up, edges, extra = {}] of prueba) for (let sd = 1; sd < 40; sd += 7) for (const center of [true, false]) { try { const { land } = buildTileOrganic({ id: sd, seed: sd, edges, center, upgrade: up, ...extra }, style, {}); const t = land.index ? land.index.count / 3 : land.attributes.position.count / 3; if (t > 7000) pesadas.push(`loseta ${up} semilla ${sd}: ${Math.round(t)}`); } catch (e) { fallas.push(`loseta ${up} semilla ${sd}: TRUENA ${e.message} ${e.stack.split('\n')[1].trim()}`); } }
console.log('evoluciones revisadas:', Object.keys(EVOLUTIONS).length);
// las evoluciones de cada estado existen
for (const st of Object.keys(STATE_RULES)) for (const k of evolutionsOf(st)) if (!EVOLUTIONS[k]) fallas.push(`${st}: evolución ${k} no existe`);

console.log('\nFALLAS:', fallas.length); fallas.forEach(f => console.log(' -', f));
console.log('\nPESADAS (más de 15 % sobre presupuesto):', pesadas.length); pesadas.forEach(f => console.log(' -', f));
