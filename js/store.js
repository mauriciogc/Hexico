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

// Modo dev (29 nov, como el del solitario): caja de pruebas. Al prenderlo se copia tu partida a la ranura «dev» y
// todo se juega sobre esa copia; dura mientras la pestaña esté abierta (sessionStorage) y al apagarlo (o cerrar
// la pestaña) tu partida vuelve tal cual. Con dev prendido se abren todos los estados (abiertos.js).
const DEV = 'islas-dev', ses = globalThis.sessionStorage;
export const devOn = () => ses?.getItem(DEV) === '1';
const realSlot = () => +(raw.getItem(SLOT) || 1);
const dropDev = () => { for (const k of keys()) if (k.startsWith('islas@dev:')) raw.removeItem(k); };
export function setDev(on) {
  dropDev();
  if (on) {
    const pre = `islas@${realSlot()}:`;
    for (const k of keys()) if (k.startsWith(pre)) try { raw.setItem('islas@dev:' + k.slice(pre.length), raw.getItem(k)); } catch { /* sin espacio */ }
    ses?.setItem(DEV, '1');
  } else { ses?.removeItem(DEV); ses?.removeItem('islas-dev-sim'); }
}
// (la copia vieja de dev se tira solo al prender o apagar dev; antes se tiraba al cargar cualquier pestaña sin dev,
// y una pestaña normal borraba la partida de la pestaña en dev)

// El navegador solo guarda partidas (29 nov): las imágenes que se guardaban antes (portadas, miniaturas y la postal de
// cada estado, que ya no se usaba) se tiran una vez al abrir.
for (const k of keys()) if (/^islas-(portada|mini)-/.test(k) || /^islas@[^:]+:postal-/.test(k)) raw.removeItem(k);

export const slot = () => devOn() ? 'dev' : realSlot();
export const realSlotName = () => (slots().find(x => x.id === realSlot()) || { name: 'Partida ' + realSlot() }).name;
export const slots = () => { try { return JSON.parse(raw.getItem(SLOTS)) || []; } catch { return []; } };
const K = name => `islas@${slot()}:${name}`;

export const get = name => raw.getItem(K(name));
// Sin espacio (29 nov): la partida manda. Se tiran las imágenes en caché (portadas y miniaturas, se vuelven a hacer)
// y se reintenta; si aun así no cabe, devuelve false y avisa en la consola (antes fallaba en silencio).
export function freeCaches() { for (const k of keys()) if (/^islas-(portada|mini)-/.test(k)) raw.removeItem(k); }
export const set = (name, v) => {
  try { raw.setItem(K(name), v); return true; } catch { /* lleno */ }
  freeCaches();
  try { raw.setItem(K(name), v); return true; } catch (e) { console.warn('No cupo en el guardado:', name, String(v).length, e); return false; }
};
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
