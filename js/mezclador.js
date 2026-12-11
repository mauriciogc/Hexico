// Mezclador de losetas (11 dic): pintas las 6 orillas de una loseta, máximo 3 terrenos (como makeTile del motor).
// Lo usan la Isla libre y el catálogo de dev (Genéricos → Mezclador); cada quien le pasa sus terrenos, nombres y
// colores. Solo arma la loseta: ponerla, dibujarla o guardarla es de quien lo usa.
export const MAX_TERR = 3;
const A6 = t => Array(6).fill(t);
export const kinds = edges => [...new Set(edges)];

// pinta la orilla k; si pasaría de 3 terrenos, no cambia y dice por qué
export function paint(edges, k, t) {
  const next = edges.slice(); next[k] = t;
  if (kinds(next).length > MAX_TERR) return { edges, error: `Máximo ${MAX_TERR} terrenos por loseta. Cambia primero una orilla de otro terreno.` };
  return { edges: next, error: '' };
}
export const rotate = edges => [edges[5], ...edges.slice(0, 5)];
// al azar, igual que el motor: terreno base y hasta dos tramos seguidos de otros terrenos
export function randomMix(terrains, rnd = Math.random) {
  const pick = () => terrains[Math.floor(rnd() * terrains.length)];
  const e = A6(pick()); let st = Math.floor(rnd() * 6);
  const runs = 1 + Math.floor(rnd() * 2);
  for (let i = 0; i < runs; i++) { const t = pick(), len = 1 + Math.floor(rnd() * 3); for (let j = 0; j < len; j++) e[(st + j) % 6] = t; st = (st + len + 1 + Math.floor(rnd() * 2)) % 6; }
  return e;
}

// la loseta en hexágono plano, cada orilla una barra de su color (la orilla k va de la esquina k a la k+1)
export function hexSvg(edges, colors, names = {}, size = 60) {
  const c = k => [85 + size * Math.cos(k * Math.PI / 3), 75 + size * Math.sin(k * Math.PI / 3)];
  let h = `<svg viewBox="0 0 170 150" role="group" aria-label="Orillas de la loseta"><path d="M${[0, 1, 2, 3, 4, 5].map(k => c(k).join(' ')).join('L')}Z" fill="#fffdf7" stroke="#d8c7a6" stroke-width="1.5"/>`;
  edges.forEach((t, k) => {
    const [ax, ay] = c(k), [bx, by] = c(k + 1), f = .12;
    const p = [ax + (bx - ax) * f, ay + (by - ay) * f], q = [bx + (ax - bx) * f, by + (ay - by) * f];
    h += `<path class="e" data-k="${k}" d="M${p.join(' ')}L${q.join(' ')}" stroke="${colors[t] || '#999'}"><title>${names[t] || t}</title></path>`;
  });
  return h + '</svg>';
}

// El panel: hexágono para pintar, un chip por terreno (el pincel), cultivo si hay campo y los botones.
// value = { edges, crop, seed, brush }; onChange(value) en cada cambio. Devuelve { get, set }.
export function mezclador(host, { terrains, names = {}, colors = {}, crops = null, value = {}, onChange = () => {} }) {
  const v = { edges: A6(terrains[0]), crop: crops?.[0]?.[0], seed: 777, brush: terrains[1] || terrains[0], ...value };
  // si trae terrenos que ya no están (otra partida), se empieza limpio
  if (v.edges.some(t => !terrains.includes(t))) v.edges = A6(terrains[0]);
  if (!terrains.includes(v.brush)) v.brush = terrains[0];
  let msg = '';
  const changed = () => { draw(); onChange({ ...v, edges: v.edges.slice() }); };
  function draw() {
    const ks = kinds(v.edges), full = ks.length >= MAX_TERR;
    host.innerHTML = `<div class="mix"><div class="small"><b>Pinta las orillas</b> · ${ks.length} de ${MAX_TERR} terrenos</div>
      ${hexSvg(v.edges, colors, names)}
      <div class="chips">${terrains.map(t => `<button data-t="${t}" class="${v.brush === t ? 'on' : ''}${full && !ks.includes(t) ? ' off' : ''}" aria-pressed="${v.brush === t}"><i style="background:${colors[t] || '#999'}"></i>${names[t] || t}</button>`).join('')}</div>
      ${crops && v.edges.includes('field') ? `<label class="pick"><span>Cultivo</span><select class="sel-crop">${crops.map(([id, nm]) => `<option value="${id}"${v.crop === id ? ' selected' : ''}>${nm}</option>`).join('')}</select></label>` : ''}
      <div class="mixrow"><button data-a="fill">Llenar todo</button><button data-a="rot">Girar</button><button data-a="rand">Al azar</button><button data-a="seed">Otra semilla</button></div>
      <div class="mixmsg" role="status">${msg}</div></div>`;
    // si no se pudo (4 terrenos), nada cambió: solo se enseña el aviso
    host.querySelectorAll('path.e').forEach(p => p.onclick = () => { const r = paint(v.edges, +p.dataset.k, v.brush); msg = r.error; if (r.error) return draw(); v.edges = r.edges; changed(); });
    host.querySelectorAll('.chips button').forEach(b => b.onclick = () => { v.brush = b.dataset.t; msg = ''; changed(); });
    host.querySelector('.sel-crop')?.addEventListener('change', e => { v.crop = e.target.value; changed(); });
    host.querySelectorAll('.mixrow button').forEach(b => b.onclick = () => {
      const a = b.dataset.a; msg = '';
      if (a === 'fill') v.edges = A6(v.brush);
      if (a === 'rot') v.edges = rotate(v.edges);
      if (a === 'rand') { v.edges = randomMix(terrains); v.seed = Math.floor(Math.random() * 1e6); }
      if (a === 'seed') v.seed = Math.floor(Math.random() * 1e6);
      changed();
    });
  }
  draw();
  return { get: () => ({ ...v, edges: v.edges.slice() }), set: nv => { Object.assign(v, nv); msg = ''; draw(); } };
}
