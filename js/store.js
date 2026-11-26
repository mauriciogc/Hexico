// Guardado por partida (ranura): cada partida tiene su progreso, sus islas a medias y sus postales.
// Claves: «islas@<ranura>:<nombre>». La ranura activa va en «islas-ranura». Lo que no es de una partida
// (la tinta, por ejemplo) sigue con su clave suelta.
const SLOT = 'islas-ranura', SLOTS = 'islas-ranuras';
// en node (pruebas) no hay localStorage: se usa uno en memoria
const raw = globalThis.localStorage || (() => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), get length() { return m.size; }, key: i => [...m.keys()][i] }; })();

const keys = () => Array.from({ length: raw.length }, (_, i) => raw.key(i));

// la primera vez: lo que había guardado antes de las ranuras pasa a la partida 1
(function migrate() {
  if (raw.getItem(SLOTS)) return;
  raw.setItem(SLOTS, JSON.stringify([{ id: 1, name: 'Partida 1', made: Date.now() }]));
  raw.setItem(SLOT, '1');
  for (const k of keys()) {
    const m = k.match(/^islas-(progreso|intro|partida-.+|postal-.+)$/);
    if (m) { raw.setItem(`islas@1:${m[1]}`, raw.getItem(k)); raw.removeItem(k); }
  }
})();

export const slot = () => +(raw.getItem(SLOT) || 1);
export const slots = () => { try { return JSON.parse(raw.getItem(SLOTS)) || []; } catch { return []; } };
const K = name => `islas@${slot()}:${name}`;

export const get = name => raw.getItem(K(name));
export const set = (name, v) => { try { raw.setItem(K(name), v); } catch { /* sin espacio: se juega igual */ } };
export const del = name => raw.removeItem(K(name));
export const getJSON = (name, def = null) => { try { return JSON.parse(get(name)) ?? def; } catch { return def; } };
export const setJSON = (name, v) => set(name, JSON.stringify(v));

export function useSlot(id) { raw.setItem(SLOT, String(id)); }
export function newSlot(name) {
  const list = slots(), id = Math.max(0, ...list.map(s => s.id)) + 1;
  list.push({ id, name: name || `Partida ${id}`, made: Date.now() });
  raw.setItem(SLOTS, JSON.stringify(list));
  useSlot(id);
  return id;
}
export function deleteSlot(id) {
  for (const k of keys()) if (k.startsWith(`islas@${id}:`)) raw.removeItem(k);
  const list = slots().filter(s => s.id !== id);
  raw.setItem(SLOTS, JSON.stringify(list));
  if (slot() === id) { if (list.length) useSlot(list[0].id); else newSlot(); }
}
// resumen de una partida (para la lista): estrellas por estado y piezas abiertas
export function slotSummary(id) {
  let prog = {};
  try { prog = JSON.parse(raw.getItem(`islas@${id}:progreso`)) || {}; } catch { /* nada */ }
  const stars = Object.values(prog).reduce((a, p) => a + (p.starsTotal || 0), 0);
  const pieces = Object.values(prog).reduce((a, p) => a + (p.unlocked?.length || 0), 0);
  const played = Object.values(prog).reduce((a, p) => a + (p.played || 0), 0);
  return { stars, pieces, played, states: Object.keys(prog).length };
}
