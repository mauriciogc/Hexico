// Interfaz encima del 3D. Dos pieles con el mismo HTML: .ui-toy y .ui-pastel (css/islas.css).
import { BUILDINGS, EVOLUTIONS, QUEST_TERRAINS, QUEST_TILES, QUEST_POINTS } from './engine.js';
import { ESPECIALES } from './especiales.js';
import { TERRAIN_ICON, REDO, CHECK } from './iconos.js';
import { openSheet } from './sheet.js';
import { enqueue } from './cola.js';

// estrella dibujada aquí (nada de íconos de sistema)
export const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.8 6.2 20.1l1.4-6.4L2.7 9.3l6.5-.7z"/></svg>';

const h = (tag, cls, html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };

export function createHud(root, style, world, cb) {
  const ui = h('div', 'hud');
  root.appendChild(ui);
  // los botones no se quedan con el foco: así Enter y espacio siempre van al juego
  ui.addEventListener('click', e => e.target.closest?.('button')?.blur());
  // Marcador (arriba a la izquierda): solo los puntos (y lo que sumaría la jugada) y debajo dos círculos de
  // avance con barra gruesa: el del siguiente oficio (con la pieza adentro) y el de la siguiente estrella; al
  // llenarse una estrella sale «×2», «×3» encima. Los números de cada meta van en el título (al pasar el ratón).
  const score = h('div', 'hud-score sc3', `
    <div class="sc-pts"><div class="num">0</div><span class="pend"></span></div>
    <div class="sc-rings"><span class="rg of"><span class="rg-in"><img alt=""></span></span><span class="rg st">${STAR}<b class="xn"></b></span></div>`);
  ui.appendChild(score);
  const numEl = score.querySelector('.num'), pendEl = score.querySelector('.pend');
  const ofRing = score.querySelector('.rg.of'), stRing = score.querySelector('.rg.st'), xnEl = stRing.querySelector('.xn');

  const top = h('div', 'hud-top');
  // las losetas que quedan: un montoncito junto a la mano, con su número
  const deck = h('div', 'hand-deck', `<div class="pile"></div><b>0</b><span>losetas</span>`);
  const pile = deck.querySelector('.pile');
  // botones de arriba: forma de loseta (hexágono alargado)
  const espB = h('button', 'hud-btn pill', 'Colección');
  const help = h('button', 'hud-btn small', '?');
  const exitB = h('button', 'hud-btn pill', 'Mapa');
  const viewB = h('button', 'hud-btn pill', 'Vista');
  viewB.onclick = () => showView();
  if (cb.exit) top.append(exitB);
  top.append(viewB);
  if (cb.especiales) { top.append(espB); espB.onclick = () => { espB.classList.remove('news'); cb.especiales(); }; }
  top.append(help); ui.appendChild(top);
  exitB.onclick = () => cb.exit();
  // etiquetas de evolución, encima de cada loseta lista
  const evoLayer = h('div', 'hud-evos'); ui.appendChild(evoLayer);
  const deckNum = deck.querySelector('b');

  const hand = h('div', 'hud-hand'); ui.appendChild(hand);
  // tres grupos: losetas · rincones y joya (losetas especiales) · oficios (van encima de una loseta)
  const gT = h('div', 'grp tiles'), gR = h('div', 'grp rins'), gB = h('div', 'grp blds');
  hand.append(deck, gT, gR, gB);
  const rotBtn = h('button', 'hud-btn rot hx', '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.34-5.66" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>');
  const okBtn = h('button', 'hud-btn ok hx', '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>');
  // deshacer: flecha que regresa (dibujada aquí)
  const undoBtn = h('button', 'hud-btn undo hx off', '<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9h10a6 6 0 0 1 0 12h-3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>');
  undoBtn.title = 'Deshacer (Z)';
  rotBtn.title = 'Girar (R o E; Q al revés)';
  // rehacer: por si te pasaste con el deshacer (solo aparece cuando hay algo que rehacer)
  const redoBtn = h('button', 'hud-btn redo hx off', REDO);
  redoBtn.title = 'Rehacer (X o Mayús+Z)';
  ui.append(rotBtn, okBtn, undoBtn, redoBtn);
  undoBtn.onclick = () => cb.undo?.();
  redoBtn.onclick = () => cb.redo?.();
  const toast = h('div', 'hud-toast'); ui.appendChild(toast);
  const chip = h('div', 'hud-chip'); ui.appendChild(chip);
  const hint = h('div', 'hud-hint', 'Toca un lugar para ver la loseta · toca otra vez para ponerla'); ui.appendChild(hint);
  const fx = h('div', 'hud-fx'); ui.appendChild(fx);

  rotBtn.onclick = () => cb.rotate(1);
  okBtn.onclick = () => cb.confirm();
  help.onclick = () => showHelp();

  // ---------- mano ----------
  let lastHand = '';
  const freshR = new Set(); // rincones recién ganados: su loseta brilla en la mano hasta que la escoges
  // charola con todos los edificios (cuando no caben en el montón)
  const tray = h('div', 'hud-tray'); ui.appendChild(tray);
  function openTray(cards) { tray.innerHTML = ''; cards.forEach(c => tray.appendChild(c)); tray.classList.add('on'); hint.classList.add('gone'); }
  function closeTray() { tray.classList.remove('on'); }
  root.addEventListener('pointerdown', e => { if (!e.target.closest?.('.hud-tray,.more')) closeTray(); });
  let lastRincones = [];
  // al girar se llama sin rincones: se quedan los de la última vez (antes desaparecían de la mano)
  function setHand(tiles, buildings, sel, rot, rincones = lastRincones) {
    lastRincones = rincones;
    const sig = tiles.map(t => t ? t.id : 0).join() + '|' + buildings.join() + '|' + rincones.map(r => r.rincon).join() + '|' + (sel?.kind === 'building' ? buildings[sel.index] : '');
    if (sig !== lastHand) {
      lastHand = sig;
      gT.innerHTML = ''; gR.innerHTML = ''; gB.innerHTML = '';
      // dos montones: las losetas al centro y los especiales ganados apilados al lado
      tiles.forEach((t, i) => {
        const c = h('button', 'card tile' + (t ? '' : ' empty'));
        // sin loseta (ya no hay en el mazo): solo el contorno punteado del hueco
        if (!t) c.innerHTML = '<svg class="hole" viewBox="0 0 100 100"><polygon points="25,12 75,12 98,50 75,88 25,88 2,50" fill="none" stroke="#c9b38f" stroke-width="3" stroke-dasharray="7 6"/></svg>';
        // encargo: globito con el ícono del terreno y la meta (como en la isla)
        if (t) c.innerHTML = `<img src="${world.thumbTile(t)}" alt="">${t.quest ? `<span class="qbub t-${t.quest.t}">${TERRAIN_ICON[t.quest.t]}<b>${t.quest.n}</b></span>` : ''}`;
        if (t?.quest) c.title = `Encargo: que su grupo de ${QUEST_TERRAINS[t.quest.t].toLowerCase()} junte ${t.quest.n} orillas (+${QUEST_TILES} losetas)`;
        c.onclick = () => t && cb.select('tile', i);
        c.dataset.kind = 'tile'; c.dataset.i = i;
        gT.appendChild(c);
      });
      // los edificios iguales van en una sola pieza con número; si hay más de 3 tipos, el montón enseña 3
      // y un «+N» que abre la charola con todos
      const groups = {};
      buildings.forEach((b, i) => { (groups[b] ||= []).push(i); });
      const types = Object.keys(groups), selB = sel?.kind === 'building' ? buildings[sel.index] : null;
      // el escogido siempre queda a la vista, al frente
      if (selB) types.sort((a, b) => (a === selB) - (b === selB));
      const MAXV = 3, shown = types.length > MAXV ? types.slice(-MAXV) : types;
      const bCard = b => {
        // sin nombre debajo (se confundía con las etiquetas de la isla): el nombre sale arriba al escogerlo
        const c = h('button', 'card bld', `<img src="${world.thumbBuilding(b)}" alt="">${groups[b].length > 1 ? `<span class="badge">${groups[b].length}</span>` : ''}`);
        c.onclick = () => { closeTray(); cb.select('building', groups[b][0]); };
        c.dataset.kind = 'building'; c.dataset.b = b; c.dataset.i = groups[b][0];
        c.title = BUILDINGS[b].name + ': ' + BUILDINGS[b].text;
        return c;
      };
      shown.forEach(b => gB.appendChild(bCard(b)));
      if (types.length > MAXV) {
        const more = h('button', 'more', '+' + (types.length - MAXV));
        more.onclick = () => openTray(types.map(bCard));
        gB.appendChild(more);
      }
      hand.dataset.sig = sig + '|' + selB;
      // rincones ganados (losetas propias del estado): van primero en el montón de la colección, con su modelo
      // los iguales van en un solo montón (encimados, con su número), como los oficios
      const rGroups = new Map();
      rincones.forEach((r, i) => { if (!rGroups.has(r.rincon)) rGroups.set(r.rincon, { r, idx: [] }); rGroups.get(r.rincon).idx.push(i); });
      for (const { r, idx } of rGroups.values()) {
        // rincón: loseta especial del estado; lleva su base dorada para distinguirse de las normales
        const n = idx.length, src = world.thumbModel('r-' + r.rincon, r.make);
        const c = h('button', 'card tile rincon' + (r.joya ? ' joya' : '') + (n > 1 ? ' stack' : ''),
          (n > 1 ? `<img class="under u2" src="${src}" alt="">` : '') + (n > 2 ? `<img class="under u3" src="${src}" alt="">` : '') + `<img src="${src}" alt="">` + (n > 1 ? `<span class="badge">${n}</span>` : ''));
        c.title = r.name + ': ' + r.text;
        if (freshR.has(r.rincon)) c.classList.add('fresh');
        c.dataset.r = r.rincon;
        c.onclick = () => { closeTray(); c.classList.remove('fresh'); freshR.delete(r.rincon); cb.select('rincon', idx[0]); };
        c.dataset.kind = 'rincon'; c.dataset.i = idx[0];
        gR.appendChild(c);
      }
      gR.classList.toggle('empty', !gR.children.length);
      gB.classList.toggle('empty', !gB.children.length);
      hand.querySelectorAll('.card').forEach((c, i) => { c.style.animationDelay = i * 40 + 'ms'; });
    }
    for (const c of hand.querySelectorAll('.card')) {
      const on = sel && c.dataset.kind === sel.kind && (sel.kind === 'building' ? c.dataset.b === buildings[sel.index] : sel.kind === 'rincon' ? c.dataset.r === rincones[sel.index]?.rincon : +c.dataset.i === sel.index);
      c.classList.toggle('sel', !!on);
      const img = c.querySelector('img:not(.under)');
      // la escogida se ve ya girada
      if (c.dataset.kind === 'tile' && img) {
        const t = tiles[+c.dataset.i], src = t && world.thumbTile(t, on ? rot : 0);
        if (src && img.getAttribute('src') !== src) img.src = src;
      }
    }
    rotBtn.classList.toggle('hide', !sel || sel.kind === 'building');
  }

  // ---------- puntos ----------
  let shown = 0, target = 0, lastGoalReady = false;
  let goalSig = '', gotN = 0;
  let goalsNow = null;
  function setScore(s, prevAt, nextAt, deckN, goals) {
    target = s;
    if (goals) {
      goalsNow = goals;
      const got = goals.filter(g => s >= g).length, from = goals[got - 1] || 0, to = goals[got];
      const k = to ? Math.max(0, Math.min(1, (s - from) / (to - from))) : 1;
      stRing.style.setProperty('--k', k * 100 + '%');
      stRing.title = to ? `Siguiente estrella: ${to} (faltan ${to - s})` : '¡Tres estrellas!';
      stRing.classList.toggle('on', got > 0);
      if (got !== gotN || !lastGoalReady) {
        xnEl.textContent = got >= 2 ? '×' + got : '';
        if (lastGoalReady && got > gotN) {
          stRing.classList.remove('got'); void stRing.offsetWidth; stRing.classList.add('got');
          banner(['', '¡Primera estrella!', '¡Segunda estrella!', '¡Tres estrellas!'][got]);
        }
        gotN = got; lastGoalReady = true;
      }
    }
    const oimg = ofRing.querySelector('img');
    // un acercamiento al oficio sobre su loseta (como en la tarjeta de oficio ganado)
    if (!oimg.getAttribute('src')) oimg.src = world.viewBuilding('tiendita', Array(6).fill('town'), 360);
    const ko = Math.max(0, Math.min(1, (s - prevAt) / (nextAt - prevAt)));
    ofRing.style.setProperty('--k', (isFinite(ko) ? ko : 1) * 100 + '%');
    ofRing.classList.toggle('done', !isFinite(nextAt));
    ofRing.title = isFinite(nextAt) ? `Siguiente oficio: faltan ${Math.max(0, nextAt - s)} puntos` : 'Ya tienes todos los oficios de esta isla';
    if (+deckNum.textContent !== deckN) {
      deckNum.textContent = deckN; deck.classList.remove('bump'); void deck.offsetWidth; deck.classList.add('bump');
      // alto del montón: una capita por cada 5 losetas (máximo 6)
      const n = deckN ? Math.min(6, Math.ceil(deckN / 5)) : 0;
      if (pile.children.length !== n) {
        // dorso: una loseta lisa de pradera, apilada
        const back = world.thumbTile({ id: -7, seed: 7, edges: Array(6).fill('grass') });
        pile.innerHTML = Array.from({ length: n }, (_, i) => `<img src="${back}" style="bottom:${i * 6}px" alt="">`).join('');
      }
    }
    deck.classList.toggle('low', deckN <= 3);
    deck.classList.toggle('none', deckN === 0);
  }
  world.onFrame.push(dt => {
    if (shown !== target) {
      shown += (target - shown) * Math.min(1, dt * 6);
      if (Math.abs(target - shown) < .5) shown = target;
      numEl.textContent = Math.round(shown);
    }
    layoutTags();
  });

  // ---------- encargos: etiqueta encima de cada loseta con encargo abierto, con lo que lleva ----------
  const questLayer = h('div', 'hud-quests'); ui.insertBefore(questLayer, evoLayer);
  let questSig = '';
  function setQuests(list) {
    const sig = list.map(q => `${q.q},${q.r},${q.have},${q.open}`).join('|');
    if (sig === questSig) return;
    questSig = sig;
    const keep = new Set(list.map(q => q.q + ',' + q.r));
    for (const e of [...questLayer.children]) if (!keep.has(e.dataset.k)) e.remove();
    for (const q of list) {
      const k = q.q + ',' + q.r;
      let e = [...questLayer.children].find(x => x.dataset.k === k);
      if (!e) { e = h('div', 'quest t-' + q.t); Object.assign(e.dataset, { k, q: q.q, r: q.r }); questLayer.appendChild(e); }
      e._base = q;
      drawQuest(e, q);
    }
  }
  // etiqueta de encargo; con «pre» (vista previa) enseña ya el total con la pieza puesta, resaltado
  function drawQuest(e, q, pre = null) {
    const have = pre ? pre.have : q.have, open = pre ? pre.open : q.open;
    e.classList.toggle('warn', open === 1);
    e.classList.toggle('pre', !!pre);
    e.title = open === 1 ? 'Le queda una sola salida: si la tapas, el encargo se pierde' : `Faltan ${Math.max(0, q.n - have)} orillas · ${open} salidas`;
    // cuántas orillas faltan (baja con cada orilla de su terreno que se suma); en vista previa, lo que quedaría (resaltado, sin tachar el de antes)
    const left = Math.max(0, q.n - have);
    e.classList.toggle('fail', pre?.state === 'fail');
    e.classList.toggle('done', pre?.state === 'done');
    e.classList.toggle('moves', !!pre && pre.have > q.have);
    e.innerHTML = `${TERRAIN_ICON[q.t]}<b>${pre?.state === 'done' ? CHECK : left}</b>`;
    e.setAttribute('aria-label', `Encargo de ${QUEST_TERRAINS[q.t].toLowerCase()}: faltan ${left} orillas`);
  }
  function questFailed(q, delay = 0) {
    setTimeout(() => { popup(q.q, q.r, `${TERRAIN_ICON[q.t]}<span>cerrado</span>`, 'qfail qdone', 0, .9); flash('Se cerró un encargo sin llegar'); }, delay);
  }
  function questDone(q, delay = 0) {
    setTimeout(() => {
      popup(q.q, q.r, `${TERRAIN_ICON[q.t]}<span>+${q.points}</span>`, 'quest qdone', 0, .9);
      banner('¡Encargo cumplido!');
      if (q.rinconName) earnRincon({ id: q.rincon, name: q.rinconName, img: q.rinconImg }, 600);
      setTimeout(() => flyToDeck(q.q, q.r, `+${q.tiles} losetas`), 500);
    }, delay);
  }

  // ---------- acomodo de etiquetas sobre la isla (evoluciones y encargos) ----------
  // Cada una quiere ir sobre su loseta; si choca con otra ya puesta, se sube lo justo para no encimarse.
  // Se acomodan de abajo hacia arriba.
  function layoutTags() {
    const items = [];
    for (const e of evoLayer.children) { const p = world.project(+e.dataset.q, +e.dataset.r, .55); const w = e.offsetWidth + 6, h = e.offsetHeight + 4; items.push({ e, x: p.x - w / 2, y: p.y - h, w, h }); }
    for (const e of questLayer.children) { const p = world.project(+e.dataset.q, +e.dataset.r, .15); const w = e.offsetWidth + 6, h = e.offsetHeight + 4; items.push({ e, x: p.x - w / 2, y: p.y, w, h }); }
    items.sort((a, b) => b.y - a.y);
    const placed = [], gap = 4;
    // el cuadrito de puntos (fijo arriba de la mano) también estorba
    if (chip.classList.contains('on')) { const r = chip.getBoundingClientRect(), rr = root.getBoundingClientRect(); placed.push({ x: r.left - rr.left, y: r.top - rr.top, w: r.width, h: r.height }); }
    for (const it of items) {
      for (let tries = 0; tries < 12; tries++) {
        const hit = placed.find(o => it.x < o.x + o.w + gap && it.x + it.w + gap > o.x && it.y < o.y + o.h + gap && it.y + it.h + gap > o.y);
        if (!hit) break;
        it.y = hit.y - it.h - gap;
      }
      // dentro de la pantalla
      const W = root.clientWidth;
      it.x = Math.max(6, Math.min(W - it.w - 6, it.x));
      placed.push(it);
      it.e.style.transform = `translate(${Math.round(it.x)}px, ${Math.round(it.y)}px)`;
    }
  }

  // ---------- evoluciones ----------
  // una etiqueta por loseta centro; si tiene varias opciones (milpa u hortalizas) salen juntas
  const UP = '<svg viewBox="0 0 12 12"><path d="M2.5 7.5L6 4l3.5 3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  let evoSig = '';
  function setEvolutions(list) {
    const sig = list.map(o => o.id).join();
    if (sig === evoSig) return;
    evoSig = sig;
    const byCell = {};
    for (const o of list) (byCell[o.center.q + ',' + o.center.r] ||= []).push(o);
    const keep = new Set(Object.keys(byCell));
    for (const e of [...evoLayer.children]) if (!keep.has(e.dataset.k) || e.dataset.sig !== byCell[e.dataset.k].map(o => o.id).join()) e.remove();
    for (const k in byCell) {
      const sigK = byCell[k].map(o => o.id).join();
      if ([...evoLayer.children].some(e => e.dataset.k === k)) continue;
      const [q, r] = k.split(',');
      const e = h('div', 'evo');
      Object.assign(e.dataset, { k, q, r, sig: sigK });
      for (const o of byCell[k]) {
        const b = h('button', '', `${UP}<span>${o.name}</span><b>+${o.points}</b>`);
        b.title = EVOLUTIONS[o.kind].text;
        b.onclick = ev => { ev.stopPropagation(); cb.evolve(o.id); };
        e.appendChild(b);
      }
      // ignorar: deja de brillar y de preguntar
      const x = h('button', 'x', '<svg viewBox="0 0 12 12"><path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>');
      x.title = 'Ignorar';
      x.onclick = ev => { ev.stopPropagation(); byCell[k].forEach(o => cb.ignore?.(o.id)); };
      e.appendChild(x);
      evoLayer.appendChild(e);
    }
  }
  let tipShown = false;
  function tipEvolve() {
    if (tipShown) return; tipShown = true;
    hint.textContent = 'Las losetas que brillan pueden evolucionar: toca su etiqueta';
    hint.classList.remove('gone');
    setTimeout(() => hint.classList.add('gone'), 6000);
  }

  // ---------- vista previa ----------
  let chipCell = null;
  function preview(p, cell, isBuilding = false) {
    // el puntaje va fijo arriba de la mano (encima de la pieza tapaba la isla)
    // las etiquetas de encargo que esta jugada mueve se marcan
    const hot = new Map((p?.quests || []).filter(q => !q.isNew).map(q => [q.q + ',' + q.r, q]));
    // encargo que trae la loseta que vas a poner: su etiqueta sale ya sobre el lugar, con lo que le faltaría
    const nq = cell && (p?.quests || []).find(q => q.isNew);
    let gq = questLayer.querySelector('.quest.ghost');
    if (nq) {
      if (!gq) { gq = h('div', 'quest ghost t-' + nq.t); gq.dataset.k = 'ghost'; questLayer.appendChild(gq); }
      gq.className = 'quest ghost t-' + nq.t; Object.assign(gq.dataset, { q: cell[0], r: cell[1] });
      drawQuest(gq, { ...nq, have: nq.have }, { ...nq, state: nq.state === 'done' ? 'done' : nq.state === 'fail' ? 'fail' : '' });
      gq.classList.add('pre');
    } else gq?.remove();
    // mientras su etiqueta está sobre la isla, el globito de la pieza en la mano se esconde (un solo número a la vez)
    hand.classList.toggle('qghost', !!nq);
    for (const e of questLayer.children) {
      if (e === gq) continue;
      const q = hot.get(e.dataset.k), was = e.classList.contains('hot');
      e.classList.toggle('hot', !!q);
      if (q) drawQuest(e, e._base, q); else if (was && e._base) drawQuest(e, e._base);
    }
    if (!p || !cell) { chip.classList.remove('on'); chipCell = null; okBtn.classList.remove('on'); hint.classList.remove('hush'); pendEl.classList.remove('on'); return; }
    // lo que sumaría: junto al marcador, y adelantado en la barra de estrellas
    // nunca «+null» ni «+NaN»: sin número, cuenta como cero
    const tot0 = Number.isFinite(p.total) ? p.total : 0;
    pendEl.textContent = '+' + tot0; pendEl.classList.toggle('on', true); pendEl.classList.toggle('zero', !tot0);
    hint.classList.add('hush');
    chipCell = cell;
    const tot = p.total;
    let html = '';
    if (isBuilding && p.name) html += `<span class="nm">${p.name}</span><span class="of">${p.text}</span>`;
    if (!isBuilding) {
      if (p.name) html += `<span class="nm">${p.name}</span>`;
      if (p.perfect) html += `<span class="perf">¡Perfecta!</span>`;
      if (p.joya) html += `<span class="nm joy">Conectas: ${p.joyaName}</span>`;
      // encargos: cuánto avanza cada uno, o si se cumple, se cierra o le queda una salida
    }
    chip.innerHTML = html;
    // el cuadrito solo sale para lo que no se ve en otro lado: nombre del oficio o rincón, o perfecta
    chip.classList.toggle('on', !!(p.name || p.perfect || p.joya));
    okBtn.classList.add('on');
  }

  // ---------- efectos ----------
  function popup(q, r, text, cls = '', delay = 0, hgt = .6) {
    setTimeout(() => {
      const p = world.project(q, r, hgt);
      const e = h('div', 'pop ' + cls, text);
      e.style.left = p.x + 'px'; e.style.top = p.y + 'px';
      fx.appendChild(e);
      setTimeout(() => e.remove(), 1500);
    }, delay);
  }
  // letreros grandes en fila: uno a la vez (si llegan juntos, esperan su turno)
  // también pasan por la cola de presentaciones: nunca salen encima de una tarjeta
  function banner(text, cls = '') {
    enqueue(() => new Promise(done => { const e = h('div', 'banner ' + cls, text); fx.appendChild(e); setTimeout(done, 1300); setTimeout(() => e.remove(), 1800); }));
  }
  // Oficio ganado: sale en grande, parado sobre una loseta de su terreno, con ondas de hexágono detrás.
  // La primera vez que sale ese oficio (nuevo en la colección) espera a que lo cierres y luego vuela a dos
  // lados: al botón «Colección» (arriba) y a su pieza en la mano (abajo). Las demás veces se va sola a la mano.
  // Pasa por la cola de presentaciones: nunca se encima con otra.
  const terrOf = b => BUILDINGS[b]?.rules.find(r => r.t)?.t || BUILDINGS[b]?.rules.find(r => r.touch)?.touch || 'town';
  function earn(type, delay = 0, first = false) {
    setTimeout(() => enqueue(() => earnShow(type, first)), delay);
  }
  function earnShow(type, first) {
    const B = BUILDINGS[type];
    return showPiece({ img: world.viewBuilding(type, Array(6).fill(terrOf(type)), 360), tier: 'o', tag: first ? '¡Nuevo oficio!' : 'Ganaste un oficio', name: B.name, text: B.text, first,
      target: () => [...hand.querySelectorAll('.card')].find(c => c.dataset.b === type) });
  }
  // rincón ganado con un encargo: igual, y vuela a su loseta en la mano (que se queda brillando hasta usarla)
  function earnRincon(r, delay = 0) {
    setTimeout(() => enqueue(() => showPiece({ img: r.img, tier: 'r', tag: 'Rincón para tu mano', name: r.name, text: 'Ponlo en un hueco de la isla, como loseta.',
      target: () => { freshR.add(r.id); const c = [...hand.querySelectorAll('.card.rincon')].filter(x => x.dataset.r === r.id).pop(); c?.classList.add('fresh'); return c; } })), delay);
  }
  function showPiece({ img, tier, tag, name, text, first = false, target }) {
    return new Promise(done => {
      const e = h('div', 'earn2' + (first ? ' first' : ''), `<div class="rv-hexes"><i></i><i></i><i></i></div>
        <div class="earn-card"><img src="${img}" alt=""><span class="tier t-${tier}">${tag}</span>
          <h3>${name}</h3><p>${text}</p>
          ${first ? '<button class="hud-btn wide">¡Qué bien!</button>' : ''}</div>`);
      ui.appendChild(e);
      requestAnimationFrame(() => e.classList.add('on'));
      let closed = false;
      const close = () => {
        if (closed) return; closed = true;
        removeEventListener('keydown', key, true);
        const from = e.querySelector('.earn-card img').getBoundingClientRect();
        const card = target?.() || [hand.querySelector('.grp.blds'), hand].find(x => x?.getBoundingClientRect().width);
        flyImg(img, from, card, 0);
        if (first && espB.isConnected) { flyImg(img, from, espB, 120); setTimeout(() => { espB.classList.add('news'); }, 700); }
        e.classList.remove('on'); e.classList.add('off');
        setTimeout(() => { e.remove(); done(); }, 650);
      };
      const key = ev => { if (['Enter', 'Escape', ' '].includes(ev.key)) { ev.preventDefault(); ev.stopPropagation(); close(); } };
      if (first) { addEventListener('keydown', key, true); e.querySelector('button').onclick = close; e.addEventListener('pointerdown', ev => { if (ev.target === e) close(); }); }
      else setTimeout(close, 1700);
    });
  }
  // una copia de la imagen vuela de «from» (rectángulo) al elemento «to», se encoge y lo hace brillar
  function flyImg(src, from, to, delay) {
    const f = h('img', 'flyer'); f.src = src;
    const rr = root.getBoundingClientRect();
    Object.assign(f.style, { left: from.left - rr.left + 'px', top: from.top - rr.top + 'px', width: from.width + 'px', height: from.height + 'px' });
    ui.appendChild(f);
    setTimeout(() => {
      const t = to.getBoundingClientRect(), dx = t.left + t.width / 2 - (from.left + from.width / 2), dy = t.top + t.height / 2 - (from.top + from.height / 2);
      const sc = Math.max(.12, Math.min(t.width, t.height) / from.width * 1.1);
      f.style.transform = `translate(${dx}px, ${dy}px) scale(${sc})`; f.style.opacity = '.2';
      setTimeout(() => { f.remove(); to.classList.remove('flash'); void to.offsetWidth; to.classList.add('flash'); setTimeout(() => to.classList.remove('flash'), 650); }, 620);
    }, 30 + delay);
  }
  function flyToDeck(q, r, text) {
    const p = world.project(q, r, .6);
    const e = h('div', 'pop deckfly', text);
    e.style.left = p.x + 'px'; e.style.top = p.y + 'px';
    fx.appendChild(e);
    requestAnimationFrame(() => {
      const d = deck.getBoundingClientRect(), rr = root.getBoundingClientRect();
      setTimeout(() => { e.style.left = (d.left - rr.left + d.width / 2) + 'px'; e.style.top = (d.top - rr.top + d.height / 2) + 'px'; e.style.opacity = '0'; }, 600);
    });
    setTimeout(() => e.remove(), 1500);
  }
  function hideHint() { hint.classList.add('gone'); }
  let toastT;
  function flash(text) {
    toast.textContent = text; toast.classList.remove('on'); void toast.offsetWidth; toast.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 1100);
  }

  // ---------- ventanas ----------
  function modal(html, onClose) {
    const bg = h('div', 'modal-bg');
    const m = h('div', 'modal', html);
    bg.appendChild(m); ui.appendChild(bg);
    requestAnimationFrame(() => bg.classList.add('on'));
    const close = () => { removeEventListener('keydown', onKey, true); bg.classList.remove('on'); setTimeout(() => bg.remove(), 250); onClose?.(); };
    bg.addEventListener('click', e => { if (e.target === bg && !bg.classList.contains('locked')) close(); });
    // teclado: Esc cierra, Enter aprieta el botón principal
    const onKey = e => {
      if (!bg.isConnected) { removeEventListener('keydown', onKey, true); return; }
      if (e.key === 'Escape' && !bg.classList.contains('locked')) { e.stopPropagation(); close(); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); m.querySelector('[data-new],[data-close]')?.click(); }
    };
    addEventListener('keydown', onKey, true);
    m.querySelectorAll('[data-close]').forEach(b => b.onclick = close);
    return { m, close };
  }
  let helpBuildings = Object.keys(BUILDINGS), helpEvos = Object.keys(EVOLUTIONS);
  const HEXI = c => `<svg class="hexi" viewBox="0 0 24 24"><polygon points="6,3 18,3 23,12 18,21 6,21 1,12" fill="${c}" stroke="#4a3a2a" stroke-width="1.5"/></svg>`;
  // Ayuda: subventana con pestañas (lo esencial primero, sin muro de texto)
  function showHelp() {
    const tabs = {
      reglas: ['Cómo se juega', `
        <ol class="steps">
          <li>${HEXI('#cfe29f')}<div><b>Pon losetas</b><span>Toca un lugar junto a la isla para verla y otra vez para ponerla. Gírala antes si quieres.</span></div></li>
          <li>${HEXI('#9cc283')}<div><b>Junta orillas iguales</b><span>Cada orilla que coincide da <b>+10</b>. Si todas coinciden es <b>perfecta</b>: +40 y dos losetas más.</span></div></li>
          <li>${HEXI('#f2d27a')}<div><b>Evoluciona</b><span>Cuando un grupo cumple su forma, la loseta brilla: tú decides si evoluciona o la ignoras.</span></div></li>
          <li>${HEXI('#e9c9a8')}<div><b>Cumple encargos</b><span>Algunas losetas traen un globito con ícono y número: cada orilla de ese terreno que le sumes baja el número; llévalo a cero. Da +${QUEST_TILES} losetas, +${QUEST_POINTS} y un rincón. Si tapas todas sus salidas, se pierde.</span></div></li>
          <li>${HEXI('#f6e3a6')}<div><b>Gana estrellas</b><span>Con puntos ganas oficios (hasta 10 por isla). Junta puntos para las tres estrellas antes de que se acaben las losetas.</span></div></li>
        </ol>`],
      evo: ['Evoluciones', `<ul class="rows">${helpEvos.map(k => `<li><div><b>${EVOLUTIONS[k].name}</b><span>${EVOLUTIONS[k].text}</span></div><em>+${EVOLUTIONS[k].points}${EVOLUTIONS[k].size ? ' c/u' : ''}</em></li>`).join('')}</ul>`],
      oficios: ['Oficios', `<ul class="rows">${helpBuildings.map(b => `<li><img src="${world.thumbBuilding(b)}" alt=""><div><b>${BUILDINGS[b].name}</b><span>${BUILDINGS[b].text}</span></div></li>`).join('')}</ul>`],
      teclas: ['Controles', `
        <div class="keys">
          <span><kbd>R</kbd><kbd>E</kbd><kbd>Q</kbd></span><span>girar la loseta (o tocar otra vez su pieza)</span>
          <span><kbd>Z</kbd><kbd>X</kbd></span><span>deshacer · rehacer</span>
          <span><kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd></span><span>mover el lugar · <kbd>Enter</kbd> pone · <kbd>Esc</kbd> cancela</span>
          <span><kbd>1</kbd>–<kbd>9</kbd><kbd>Tab</kbd></span><span>escoger de la mano</span>
          <span><kbd>A</kbd><kbd>D</kbd><kbd>W</kbd><kbd>S</kbd></span><span>girar y acercar la vista · <kbd>C</kbd> la centra</span>
        </div>
        <p class="note">Trackpad: dos dedos mueven, pellizco acerca, clic y arrastrar gira. Ratón: arrastra para girar; clic derecho o Mayús para mover; rueda para acercar. Celular: un dedo gira, dos dedos mueven y acercan.</p>`],
    };
    const sh = openSheet(ui, { title: 'Ayuda', size: 'mid', body: `<nav class="tabs">${Object.entries(tabs).map(([k, [t]], i) => `<button class="tab${i ? '' : ' on'}" data-t="${k}">${t}</button>`).join('')}</nav><div class="tab-body"></div>` });
    const tb = sh.body.querySelector('.tab-body');
    const show = k => { tb.innerHTML = tabs[k][1]; sh.body.querySelectorAll('.tab').forEach(b => b.classList.toggle('on', b.dataset.t === k)); };
    sh.body.querySelectorAll('.tab').forEach(b => b.onclick = () => show(b.dataset.t));
    show('reglas');
  }
  // Vista: opciones de cómo se ve
  function showView() {
    const draw = () => `
      ${world.hasInk ? `<button class="opt" data-ink><div><b>Línea de contorno</b><span>La tinta alrededor de todo, estilo ilustración.</span></div><i class="sw ${world.ink ? 'on' : ''}"></i></button>` : ''}
      <button class="opt" data-center><div><b>Centrar la isla</b><span>Regresa la cámara al centro y al acercamiento normal (tecla C).</span></div></button>`;
    const sh = openSheet(ui, { title: 'Vista', size: 'narrow', body: draw() });
    sh.body.addEventListener('click', e => {
      if (e.target.closest('[data-ink]')) { world.setInk(!world.ink); sh.body.innerHTML = draw(); }
      if (e.target.closest('[data-center]')) { world.recenter(); sh.close(); }
    });
  }
  function gameOver(stats, onNew, onExit) { enqueue(() => gameOverShow(stats, onNew, onExit)); }
  // Final de la isla: estrellas arriba (se llenan una por una), el puntaje que sube, el récord y cuánto faltó
  // para la siguiente estrella; abajo los números de la isla y los dos botones lado a lado. Mientras está
  // abierto, el resto de la interfaz se esconde (no se asoma el marcador detrás).
  function gameOverShow(stats, onNew, onExit) {
    const titles = ['Isla terminada', '¡Una estrella!', '¡Dos estrellas!', '¡Tres estrellas!'];
    const next = stats.goals[stats.stars], miss = next ? next - stats.score : 0;
    const joyas = (stats.newPro || []).map(id => Object.values(ESPECIALES).flatMap(E => E.pro).find(x => x.id === id)?.name).filter(Boolean);
    const cells = [[stats.placed, 'losetas'], [stats.perfects, 'perfectas'], [stats.evolved, 'evoluciones'], [stats.quests, 'encargos'], [stats.buildings, 'oficios']];
    ui.classList.add('ended');
    const { m } = modal(`<div class="go">
      <div class="go-stars">${stats.goals.map((g, i) => `<span class="${i < stats.stars ? 'on' : ''}" style="--d:${.9 + i * .35}s">${STAR}<b>${g}</b></span>`).join('')}</div>
      <h2 class="go-title">${titles[stats.stars] || titles[0]}</h2>
      <div class="go-score"><b>0</b><span>puntos</span></div>
      <div class="go-rec${stats.best ? ' new' : ''}">${stats.best ? '¡Nuevo récord!' : `Récord: ${stats.record ?? 0}`}${next && miss > 0 ? ` · te faltaron <b>${miss}</b> para la siguiente estrella` : ''}</div>
      <div class="go-stats">${cells.map(([n, t]) => `<div><b>${n ?? 0}</b><span>${t}</span></div>`).join('')}</div>
      ${joyas.length ? `<div class="go-new">Nueva joya: <b>${joyas.join(', ')}</b></div>` : ''}
      <div class="go-btns">${onExit ? '<button class="hud-btn wide alt" data-exit>Volver al mapa</button>' : ''}<button class="hud-btn wide" data-new>Otra isla</button></div></div>`);
    const bg = m.parentElement;
    bg.classList.add('locked', 'go-bg');
    const el = m.querySelector('.go-score b');
    const t0 = performance.now();
    const tick = now => { const k = Math.min(1, (now - t0) / 1200); el.textContent = Math.round((stats.score || 0) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    const leave = fn => { bg.remove(); ui.classList.remove('ended'); fn(); };
    m.querySelector('[data-new]').onclick = () => leave(onNew);
    const ex = m.querySelector('[data-exit]');
    if (ex) ex.onclick = () => leave(onExit);
  }

  return {
    setHand, setScore, preview, popup, banner, earn, flyToDeck, hideHint, gameOver, showHelp, setEvolutions, tipEvolve, flash, setQuests, questDone, questFailed,
    setUndo(on, redo = false) { undoBtn.classList.toggle('off', !on); redoBtn.classList.toggle('off', !redo); },
    // qué edificios y evoluciones explica la ayuda (los del estado)
    setRules(b, e) { helpBuildings = b; helpEvos = e; },
    reset() {
      pendEl.classList.remove('on'); xnEl.textContent = '';
      lastHand = ''; shown = 0; numEl.textContent = '0'; fx.innerHTML = ''; gotN = 0; lastGoalReady = false; evoSig = ''; evoLayer.innerHTML = ''; questSig = ''; questLayer.innerHTML = '';
      hint.textContent = 'Toca un lugar para ver la loseta · toca otra vez para ponerla'; hint.classList.remove('gone');
      ui.querySelectorAll('.modal-bg,.sheet-wrap').forEach(m => m.remove()); ui.classList.remove('ended');
    },
  };
}
