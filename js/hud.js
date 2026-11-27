// Interfaz encima del 3D. Dos pieles con el mismo HTML: .ui-toy y .ui-pastel (css/islas.css).
import { BUILDINGS, EVOLUTIONS, QUEST_TERRAINS, QUEST_TILES, QUEST_POINTS, RETO_POINTS, RETOS_N, retoText, retoHave, oficioAt, MAX_OFICIOS, MAX_RINCONES, JOYA_TILES } from './engine.js';
import { ESPECIALES } from './especiales.js';
import { fillSellos } from './sellos.js';
import { TERRAIN_ICON, REDO, CHECK, LOCK, BUBBLE, GEAR, MSG_ICON } from './iconos.js';
import { openSheet } from './sheet.js';
import { enqueue } from './cola.js';
import * as box from './store.js';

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
    <div class="sc-rings"><span class="rg of"><span class="rg-in"><img alt=""></span></span><span class="rg st">${STAR}<b class="xn"></b></span><span class="rg rt"><b class="rt-n"></b><b class="xn rx"></b></span></div>`);
  // Los tres círculos se tocan: abren una tarjetita debajo con cuánto llevas y cuánto falta (oficio, estrella)
  // o los retos de la isla. El tercer círculo son los retos (cumplidos de 3). Al empezar cada isla la tarjeta de
  // retos se abre sola un momento; la primera vez, con explicación, y espera a que la cierres.
  const pop = h('div', 'sc-pop');
  score.appendChild(pop);
  let tutorialOn = false, formaNow = null, popKind = null, retosNow = [], tandaNow = 0, scoreNow = 0, ofiNow = null, retoSig = '', popTimer = 0, popFirst = false;
  const bar = k => `<div class="bar"><i style="width:${Math.round(Math.max(0, Math.min(1, k)) * 100)}%"></i></div>`;
  function drawPop() {
    if (!popKind) return;
    let html = '';
    if (popKind === 'of') {
      html = ofiNow ? `<b>Siguiente oficio</b>${bar((scoreNow - ofiNow.from) / (ofiNow.to - ofiNow.from))}<span>Llevas <em>${scoreNow}</em> de <em>${ofiNow.to}</em> · faltan <em>${Math.max(0, ofiNow.to - scoreNow)}</em> puntos</span><small>Los oficios se ganan con puntos y suman por lo que tienen alrededor.</small>`
        : `<b>Oficios</b><span>Ya tienes todos los oficios de esta isla.</span>`;
    } else if (popKind === 'st') {
      const g = goalsNow || [], got = g.filter(x => scoreNow >= x).length, to = g[got], from = g[got - 1] || 0;
      html = to ? `<b>${['Primera', 'Segunda', 'Tercera'][got]} estrella</b>${bar((scoreNow - from) / (to - from))}<span>Llevas <em>${scoreNow}</em> de <em>${to}</em> · faltan <em>${to - scoreNow}</em> puntos</span><small>Metas: ${g.join(' · ')}</small>`
        : `<b>¡Tres estrellas!</b><span>Ya tienes todas las de esta isla.</span>`;
    } else {
      // la forma de la isla (lago, río, cerro…) va arriba: se lee al empezar, cuando la tarjeta se abre sola
      html = `${formaNow ? `<div class="rt-forma"><b>${formaNow.name}</b><small>${formaNow.text}</small></div>` : ''}<b>Retos de la isla${tandaNow ? ` <span class="tanda">tanda ${tandaNow + 1}</span>` : ''}</b>${popFirst ? `<small>Cada reto da <em>+${RETO_POINTS}</em>. Cumple los ${RETOS_N} y ganas una <em>estrella de reto</em> para tu colección (abre joyas); luego sale otra tanda, más difícil.</small>` : ''}
        <div class="rts">${retosNow.map(r => `<div class="${r.done ? 'done' : ''}${r.failed ? ' lost' : ''}"><i>${r.done ? CHECK : STAR}</i><span>${retoText(r)}</span>${r.done || r.failed || r.need <= 1 ? '' : `<em>${Math.min(retoHave(r), r.need)}/${r.need}</em>`}</div>`).join('')}</div>
        ${popFirst ? '<button class="hud-btn wide">Entendido</button>' : ''}`;
    }
    pop.innerHTML = html;
    pop.className = 'sc-pop on p-' + popKind + (popFirst ? ' first' : '');
    const b = pop.querySelector('button'); if (b) b.onclick = () => closePop();
  }
  function openPop(kind, first = false) {
    clearTimeout(popTimer);
    if (popKind === kind && !first) { closePop(); return; }
    popKind = kind; popFirst = first;
    score.querySelectorAll('.rg').forEach(r => r.classList.toggle('open', r.classList.contains(kind)));
    drawPop();
  }
  function closePop() {
    if (popFirst) box.set('retos-visto', '1');
    clearTimeout(popTimer); popKind = null; popFirst = false; pop.classList.remove('on');
    score.querySelectorAll('.rg').forEach(r => r.classList.remove('open'));
  }
  for (const k of ['of', 'st', 'rt']) score.querySelector('.rg.' + k).addEventListener('click', e => { e.stopPropagation(); openPop(k); });
  // tocar fuera la cierra (la de la primera vez solo con su botón)
  addEventListener('pointerdown', e => { if (popKind && !popFirst && !tutorialOn && !score.contains(e.target)) closePop(); }, true);
  const rtRing = score.querySelector('.rg.rt'), rtN = rtRing.querySelector('.rt-n');
  const rxEl = rtRing.querySelector('.rx');
  function setRetos(list, tanda = 0) {
    const sig = JSON.stringify(list) + tanda;
    if (sig === retoSig) return;
    const first = !retoSig; retoSig = sig; retosNow = list; tandaNow = tanda;
    rxEl.textContent = tanda ? '×' + tanda : '';
    const done = list.filter(r => r.done).length;
    rtN.textContent = `${done}/${list.length}`;
    rtRing.style.setProperty('--k', (list.length ? done / list.length : 0) * 100 + '%');
    rtRing.classList.toggle('on', done > 0);
    rtRing.title = tanda ? `Retos de la isla · ${tanda} ${tanda === 1 ? 'tanda completa' : 'tandas completas'}` : 'Retos de la isla';
    if (first && list.length && !tutorialOn) {
      // al empezar la isla: la primera vez con explicación (espera); después, un momento y se cierra sola
      if (!box.get('retos-visto')) setTimeout(() => openPop('rt', true), 900);
      else { setTimeout(() => { openPop('rt'); popTimer = setTimeout(closePop, 4500); }, 900); }
    } else drawPop();
  }
  // reto recién cumplido: letrero y su círculo brinca
  function retoDone() {
    banner(`¡Reto cumplido! <b>+${RETO_POINTS}</b>`, 'reto');
    rtRing.classList.remove('got'); void rtRing.offsetWidth; rtRing.classList.add('got');
  }
  // tanda completa: estrella de reto (verde) y sale otra tanda
  function tandaDone(n) {
    banner(`<span class="bstar">${STAR}</span>¡Tanda completa! <b>Estrella de reto</b>`, 'reto tanda');
    if (!tutorialOn) setTimeout(() => { openPop('rt'); popTimer = setTimeout(closePop, 4500); }, 1400);
  }
  ui.appendChild(score);
  const numEl = score.querySelector('.num'), pendEl = score.querySelector('.pend');
  const ofRing = score.querySelector('.rg.of'), stRing = score.querySelector('.rg.st'), xnEl = stRing.querySelector('.xn');

  const top = h('div', 'hud-top');
  // las losetas que quedan: un montoncito junto a la mano, con su número
  const deck = h('div', 'hand-deck', `<div class="pile"></div><b>0</b><span>losetas</span>`);
  const pile = deck.querySelector('.pile');
  // botones de arriba: forma de loseta (hexágono alargado)
  const espB = h('button', 'hud-btn pill', 'Colección');
  const help = h('button', 'hud-btn small hx', '?');
  help.title = 'Ayuda: cómo se juega, combinaciones y controles';
  const exitB = h('button', 'hud-btn pill', 'Mapa');
  const viewB = h('button', 'hud-btn small hx view', GEAR);
  viewB.title = 'Vista'; viewB.setAttribute('aria-label', 'Vista');
  viewB.onclick = () => showView();
  if (cb.exit) top.append(exitB);
  if (cb.especiales) { top.append(espB); espB.onclick = () => { espB.classList.remove('news'); cb.especiales(); }; }
  top.append(viewB);
  // bandeja de mensajes: los avisos duran poco en pantalla; aquí se quedan (el más nuevo arriba)
  const msgB = h('button', 'hud-btn hx msgs', BUBBLE + '<span class="badge"></span><kbd class="kh">B</kbd>');
  msgB.title = 'Bitácora (B)';
  msgB.title = 'Mensajes de la isla'; msgB.setAttribute('aria-label', 'Mensajes de la isla');
  const msgPop = h('div', 'msg-pop');
  let msgs = [], unread = 0, shownNew = 0; // shownNew: los que eran nuevos al abrir (se marcan con un punto)
  function drawMsgs() {
    msgB.querySelector('.badge').textContent = unread > 9 ? '9+' : unread || '';
    msgB.classList.toggle('unread', unread > 0);
    msgPop.innerHTML = `<header><b>Bitácora de la isla</b>${msgs.length ? `<span>${msgs.length}</span>` : ''}</header>${msgs.length
      ? `<ul>${msgs.map((m, i) => msgRow(m, i < shownNew) + (i === shownNew - 1 && shownNew < msgs.length ? '<li class="sep" aria-hidden="true">Antes</li>' : '')).join('')}</ul>`
      : `<p class="empty">${MSG_ICON.info}<span>Aquí se va guardando lo que pasa en tu isla: encargos, premios, evoluciones y avisos.</span></p>`}`;
  }
  // la losetita de cada mensaje: encargo con su terreno; premios, avisos, evoluciones… con su color
  const TERR_BY_NAME = { pradera: 'grass', bosque: 'forest', campo: 'field', canal: 'water', pueblo: 'town' };
  function msgIcon(t) {
    const enc = t.match(/^Nuevo encargo: (\w+)/);
    if (enc && TERR_BY_NAME[enc[1]]) return TERRAIN_ICON[TERR_BY_NAME[enc[1]]];
    const k = /Cuidado|Se cerró|Se te pasó/.test(t) ? 'aviso' : /Reto cumplido/.test(t) ? 'reto' : /estrella/i.test(t) ? 'estrella'
      : /joya/i.test(t) ? 'joya' : /rincón/.test(t) ? 'rincon' : /oficio/.test(t) ? 'oficio' : /montón/.test(t) ? 'monton'
      : /Encargo cumplido|Perfecta/.test(t) ? 'logro' : /crece|evolucionar|Milpa|Hortalizas|Nopalera|Villa|Ciudad|Rancho|Chinampa/.test(t) ? 'evo' : 'info';
    return MSG_ICON[k];
  }
  // un renglón: losetita, el texto sin «¡!» y los puntos aparte a la derecha
  function msgRow(m, isNew) {
    const pts = m.match(/^(.*?)[\s:]*\+(\d+)$/), text = (pts ? pts[1] : m).replace(/^¡/, '').replace(/!(\s|$)/, '$1').trim();
    return `<li class="${isNew ? 'new' : ''}">${msgIcon(m)}<span>${text}</span>${pts ? `<em>+${pts[2]}</em>` : ''}</li>`;
  }
  function logMsg(html) {
    const t = String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!t || /^(Deshecho|Rehecho)$/.test(t)) return;
    msgs = [t, ...msgs].slice(0, 40);
    if (!msgPop.classList.contains('on')) unread++;
    drawMsgs();
  }
  msgB.onclick = e => { e.stopPropagation(); const on = !msgPop.classList.contains('on'); msgPop.classList.toggle('on', on); shownNew = on ? unread : 0; if (on) unread = 0; drawMsgs(); };
  addEventListener('pointerdown', e => {
    if (msgPop.classList.contains('on') && !msgPop.contains(e.target) && !msgB.contains(e.target)) msgPop.classList.remove('on');
    for (const x of evoLayer.querySelectorAll('.evo.open')) if (!x.contains(e.target)) x.classList.remove('open');
  }, true);
  drawMsgs();
  msgB.classList.remove('small'); ui.appendChild(msgB); // abajo a la izquierda, como los de deshacer y girar
  top.append(help); ui.appendChild(top); ui.appendChild(msgPop);
  exitB.onclick = () => cb.exit();
  // etiquetas de evolución, encima de cada loseta lista
  const evoLayer = h('div', 'hud-evos'); ui.appendChild(evoLayer);
  // lo que abriría la jugada (milpa, rancho…): etiqueta dorada encima de la loseta fantasma
  const preLayer = h('div', 'hud-evos hud-pre'); ui.appendChild(preLayer);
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
  // (la palomita para confirmar era del celular: en PC se pone con clic o Enter; no se agrega)
  // la tecla de cada botón, chiquita en su esquina
  [[rotBtn, 'R'], [undoBtn, 'Z'], [redoBtn, 'X']].forEach(([b, k]) => b.insertAdjacentHTML('beforeend', `<kbd class="kh">${k}</kbd>`));
  ui.append(rotBtn, undoBtn, redoBtn);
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
        if (t?.quest) c.title = `Encargo: que su grupo de ${QUEST_TERRAINS[t.quest.t].toLowerCase()} junte ${t.quest.n} uniones de su terreno (+${QUEST_TILES} losetas)`;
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
  function setScore(s, ofi, deckN, goals) {
    target = s; scoreNow = s; ofiNow = ofi;
    if (popKind === 'of' || popKind === 'st') queueMicrotask(drawPop);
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
    // siguiente oficio: puntos desde el anterior hasta el que sigue
    const ko = ofi ? Math.max(0, Math.min(1, (s - ofi.from) / (ofi.to - ofi.from))) : 1;
    ofRing.style.setProperty('--k', ko * 100 + '%');
    ofRing.classList.toggle('done', !ofi);
    ofRing.title = ofi ? `Siguiente oficio: faltan ${Math.max(0, ofi.to - s)} puntos` : 'Ya tienes todos los oficios de esta isla';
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
    e.title = open === 1 ? 'Le queda una sola salida: si la tapas, el encargo se pierde' : `Faltan ${Math.max(0, q.n - have)} uniones · ${open} salidas`;
    // cuántas uniones faltan (cada orilla que se une con el grupo resta una); en vista previa, lo que quedaría (resaltado, sin tachar el de antes)
    const left = Math.max(0, q.n - have);
    e.classList.toggle('fail', pre?.state === 'fail');
    e.classList.toggle('done', pre?.state === 'done');
    e.classList.toggle('moves', !!pre && pre.have > q.have);
    e.innerHTML = `${TERRAIN_ICON[q.t]}<b>${pre?.state === 'done' ? CHECK : left}</b>`;
    e.setAttribute('aria-label', `Encargo de ${QUEST_TERRAINS[q.t].toLowerCase()}: faltan ${left} uniones`);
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
  let ghostAt = null, mouse = null;
  root.addEventListener('pointermove', e => { const r = root.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
  root.addEventListener('pointerleave', () => { mouse = null; });
  function layoutTags() {
    const items = [], W = root.clientWidth, H = root.clientHeight;
    // la loseta fantasma (y sus rayitas) no se tapa: la etiqueta de evolución que cae encima se desvanece
    let ghostBox = null;
    if (ghostAt) {
      const c = world.project(ghostAt[0], ghostAt[1], .3), n = world.project(ghostAt[0] + 1, ghostAt[1], .3), s = Math.hypot(c.x - n.x, c.y - n.y);
      ghostBox = { x: c.x - s * .85, y: c.y - s * .75, w: s * 1.7, h: s * 1.4 };
    }
    for (const e of [...preLayer.children, ...evoLayer.children]) { const p = world.project(+e.dataset.q, +e.dataset.r, .55); const w = e.offsetWidth + 6, h = e.offsetHeight + 4; items.push({ e, x: p.x - w / 2, y: p.y - h, w, h }); }
    for (const e of questLayer.children) { const p = world.project(+e.dataset.q, +e.dataset.r, .15); const w = e.offsetWidth + 6, h = e.offsetHeight + 4; items.push({ e, x: p.x - w / 2, y: p.y, w, h, quest: true }); }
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
      it.x = Math.max(6, Math.min(W - it.w - 6, it.x));
      placed.push(it);
      it.e.style.transform = `translate(${Math.round(it.x)}px, ${Math.round(it.y)}px)`;
      if (it.quest) it.e.classList.toggle('near', !!mouse && mouse.x > it.x - 50 && mouse.x < it.x + it.w + 50 && mouse.y > it.y - 50 && mouse.y < it.y + it.h + 50);
      if (!it.quest) it.e.classList.toggle('hush', !!ghostBox && it.e.parentNode === evoLayer && !it.e.classList.contains('open') && it.x < ghostBox.x + ghostBox.w && it.x + it.w > ghostBox.x && it.y < ghostBox.y + ghostBox.h && it.y + it.h > ghostBox.y);
    }
  }

  // ---------- evoluciones ----------
  // una etiqueta por loseta centro; si tiene varias opciones (milpa u hortalizas) salen juntas
  const UP = '<svg viewBox="0 0 12 12"><path d="M2.5 7.5L6 4l3.5 3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  let evoSig = '';
  // groups: [{ key, center, options: [{ kind, name, text, ids, points, n }] }] — una etiqueta por grupo de terreno
  function setEvolutions(groups) {
    const sigOf = g => g.options.map(o => o.ids.join('+')).join(',');
    const sig = groups.map(g => g.key + ':' + sigOf(g)).join('|');
    if (sig === evoSig) return;
    evoSig = sig;
    const byKey = Object.fromEntries(groups.map(g => [g.key, g]));
    for (const e of [...evoLayer.children]) if (!byKey[e.dataset.k] || e.dataset.sig !== sigOf(byKey[e.dataset.k])) e.remove();
    const X = '<svg viewBox="0 0 12 12"><path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    const label = o => `<span>${o.name}${o.n > 1 ? ` ×${o.n}` : ''}</span><b>+${o.points}</b>`;
    for (const g of groups) {
      if ([...evoLayer.children].some(e => e.dataset.k === g.key)) continue;
      const e = h('div', 'evo');
      Object.assign(e.dataset, { k: g.key, q: g.center.q, r: g.center.r, sig: sigOf(g) });
      const ignore = ev => { ev.stopPropagation(); g.options.forEach(o => o.ids.forEach(id => cb.ignore?.(id))); };
      // siempre en ícono: «↑ N» (N = cuántas formas) con su × al lado; al tocarlo abre la lista
      const n = g.options.reduce((a, o) => a + 1, 0);
      const pill = h('div', 'pill'), b = h('button', 'more', `${UP}<b>${n}</b>`);
      b.title = g.options.map(o => `${o.name}${o.n > 1 ? ' ×' + o.n : ''} +${o.points}`).join(' · ');
      b.setAttribute('aria-expanded', 'false');
      b.onclick = ev => { ev.stopPropagation(); const on = !e.classList.contains('open'); e.classList.toggle('open', on); b.setAttribute('aria-expanded', String(on)); };
      pill.appendChild(b); e.appendChild(pill);
      const x = h('button', 'x', X); x.title = 'Dejarla así'; x.onclick = ignore; e.appendChild(x);
      const list = h('div', 'evo-list');
      for (const o of g.options) {
        const it = h('button', '', label(o));
        it.title = o.text;
        it.onclick = ev => { ev.stopPropagation(); cb.evolve(o.ids); };
        list.appendChild(it);
      }
      e.appendChild(list);
      evoLayer.appendChild(e);
    }
  }
  let tipShown = false;
  function tipEvolve() {
    if (tipShown || tutorialOn) return; tipShown = true;
    hint.textContent = 'Las losetas que brillan pueden evolucionar: toca su etiqueta';
    hint.classList.remove('gone');
    setTimeout(() => hint.classList.add('gone'), 6000);
  }

  // ---------- vista previa ----------
  let chipCell = null;
  function preview(p, cell, isBuilding = false) {
    ghostAt = cell || null;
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
    // la jugada abre una evolución: etiqueta dorada sobre el lugar (la mezcla se ve en dorado en la orilla)
    // Las evoluciones que abriría la jugada van en el cuadrito de abajo (con el oficio o rincón y la joya), donde no
    // estorban; ya puesta la loseta, salen sus etiquetas sobre la isla. Lo que crece solo va corto: «↑ +10».
    const evs = (p && cell && p.evos) || [];
    preLayer.innerHTML = ''; preLayer.dataset.sig = '';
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
      if (p.joya) html += `<span class="nm joy">Conectas: ${p.joyaName}</span>`;
      for (const o of evs) html += `<span class="ev">${UP}<span>${o.name}</span><b>+${o.points}</b></span>`;

      // encargos: cuánto avanza cada uno, o si se cumple, se cierra o le queda una salida
    }
    chip.innerHTML = html;
    // el cuadrito de abajo: nombre del oficio o rincón y la joya que se conecta (la perfecta no se anuncia)
    chip.classList.toggle('on', !!(p.name || p.joya || evs.length));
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
    logMsg(text);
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
  // low: abajo, fijo sobre la mano (donde sale el cuadrito del oficio), para lo que acaba de pasar en la isla
  // Lo que acaba de pasar en la isla (evolución, crecimiento): abajo, fijo sobre la mano, con el mismo cuadrito
  // que el del oficio y completo; también va a la bitácora. Si el cuadrito de la vista previa está, espera.
  const noteEl = h('div', 'hud-chip note'); ui.appendChild(noteEl);
  let noteT = 0;
  function note(html) {
    logMsg(html);
    noteEl.innerHTML = html; noteEl.classList.remove('on'); void noteEl.offsetWidth; noteEl.classList.add('on');
    clearTimeout(noteT); noteT = setTimeout(() => noteEl.classList.remove('on'), 2600);
  }
  // evolución: «↑ Milpa +15» como en la vista previa
  const noteEvo = (name, points, extra = '') => note(`<span class="ev">${UP}<span>${name}${extra}</span><b>+${points}</b></span>`);
  function flash(text) {
    logMsg(text);
    toast.textContent = text; toast.classList.remove('on'); void toast.offsetWidth; toast.classList.add('on');
    // lo largo (avisos) se queda más; «Deshecho» se va rápido
    clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), Math.min(3200, 900 + text.length * 45));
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
  // Combinaciones: cada evolución del estado como fórmula de losetas (terreno + terreno → resultado), separadas
  // en mezclas (terrenos distintos juntos: no marcan raya, pero evolucionan) y grupos de iguales.
  const TCOL = { grass: '#cfe29f', forest: '#7fae6a', field: '#f2d27a', water: '#9fd3e6', town: '#e9dcc4', hill: '#c9b38f' };
  const TNAME = { grass: 'pradera', forest: 'bosque', field: 'campo', water: 'canal', town: 'pueblo', hill: 'cerro' };
  const tchip = (t, n = '') => `<span class="tc">${HEXI(TCOL[t] || '#ddd')}<span>${n ? `<b>${n}</b> ` : ''}${TNAME[t] || t}</span></span>`;
  function comboHelp() {
    const row = k => {
      const E = EVOLUTIONS[k];
      let f;
      if (E.touch) f = `${tchip(E.from)}<i>+</i>${tchip(E.touch)}`;
      else if (E.around) f = `${tchip(E.from)}<i>+</i>${tchip(E.around[0], E.around[1] + '×')}`;
      else if (E.near) f = `${tchip(E.from, E.size[0] + '–' + E.size[1])}<i>+</i>${E.near.filter(t => TNAME[t] && t !== 'hill').map(t => tchip(t)).join('<i>o</i>')}`;
      else f = tchip(E.from, E.size[0] + '+');
      const img = world.viewEvolution(E.from, k, 160).after;
      return `<li><img src="${img}" alt=""><div><b>${E.name} <em>+${E.points}${E.size ? ' c/u' : ''}</em></b><div class="fx">${f}</div><span>${E.text}</span></div></li>`;
    };
    const mix = helpEvos.filter(k => EVOLUTIONS[k].touch || EVOLUTIONS[k].around || EVOLUTIONS[k].near);
    const same = helpEvos.filter(k => !mix.includes(k));
    return `<p class="note lead">Juntar orillas iguales da puntos. Pero también conviene <b>mezclar</b>: estas combinaciones hacen que una loseta evolucione (brilla y tú decides). Al poner una loseta, la orilla que hace una mezcla útil se marca en <b>dorado</b>.</p>
      <h4>Mezclas</h4><ul class="rows combos">${mix.map(row).join('')}</ul>
      <h4>Grupos de iguales</h4><ul class="rows combos">${same.map(row).join('')}</ul>`;
  }
  // Premios: igual que Combinaciones (pieza a la izquierda, nombre, fórmula en chips y una línea),
  // con chips de lo que pide: para abrirse (una vez) y para llegar a la isla (cada vez)
  let helpPics = null;
  const kchip = (t, cls = '') => `<span class="tc k ${cls}">${t}</span>`;
  function premioHelp() {
    const P = helpPics?.() || {};
    const row = (img, name, fx, text) => `<li>${img?.startsWith('<') ? `<span class="pic">${img}</span>` : img ? `<img src="${img}" alt="">` : `<span class="pic">${STAR}</span>`}<div><b>${name}</b><div class="fx">${fx}</div><span>${text}</span></div></li>`;
    const ofs = [0, 1, 2, 3].map(i => oficioAt(i)).join(' · ');
    const goals = (P.goals || []).join(' · ');
    const evo = helpEvos[0] && world.viewEvolution(EVOLUTIONS[helpEvos[0]].from, helpEvos[0], 160).after;
    return `<p class="note lead">Unas cosas se forman en la isla y se quedan en ella; otras se <b>abren una vez</b> y desde entonces pueden llegar a cualquier isla del estado.</p>
      <h4>Se forma en cada isla</h4><ul class="rows combos">
        ${row(evo, 'Evoluciones', `${kchip('mezcla')}<i>o</i>${kchip('grupo de iguales')}<i>→</i>${kchip('tú decides', 'ok')}`, 'La loseta brilla cuando ya puede evolucionar. Dan puntos solo en esa isla (las recetas están en «Combinaciones»).')}
      </ul>
      <h4>Se gana y se guarda en tu colección</h4><ul class="rows combos">
        ${row(P.oficio, `Oficios <em>hasta ${MAX_OFICIOS}</em>`, `${kchip('puntos')}<i>→</i>${kchip(ofs + '…', 'n')}`, 'Llegan a tu mano; ponlos sobre una loseta y suman por los terrenos de alrededor.')}
        ${row(P.rincon, `Rincones <em>hasta ${MAX_RINCONES}</em>`, `${kchip('abrir: un logro')}<i>→</i>${kchip('cumplir un encargo')}`, 'Cada uno dice en la Colección qué logro lo abre. Ya abierto, llega como loseta para un hueco.')}
        ${row(P.joya, `Joyas <em>+${JOYA_TILES} losetas</em>`, `${kchip('abrir: estrellas')}<i>→</i>${kchip('loseta junto a ella')}`, 'Aparecen escondidas cerca de la isla cuando crece; pon una loseta a su lado y es tuya.')}
        ${row(null, 'Estrellas', `${kchip(goals ? goals + ' puntos' : 'puntos', 'n')}<i>+</i>${kchip(`tanda de ${RETOS_N} retos`, 'rt')}`, `Hasta tres por puntos en cada isla, y una estrella de reto (verde) por cada tanda de ${RETOS_N} retos cumplida. Todas suman para abrir joyas.`)}
        ${row(P.sello, 'Sellos <em>3 por estado</em>', `${kchip('todos los oficios')}<i>·</i>${kchip('todos los rincones')}<i>·</i>${kchip('todas las joyas')}`, 'Cuando completas un tipo de pieza del estado, ganas su sello. Los ves en la Colección.')}
      </ul>`;
  }
  // Controles: un teclado dibujado; las teclas que sirven van del color de lo que hacen y la leyenda de al lado,
  // al pasar el ratón por un grupo, levanta sus teclas
  function keysHelp() {
    const AR = d => `<svg viewBox="0 0 24 24"><path d="${{ l: 'M15 5l-7 7 7 7', r: 'M9 5l7 7-7 7', u: 'M5 15l7-7 7 7', d: 'M5 9l7 7 7-7' }[d]}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const G = { gira: 'q e r', mano: '1 2 3 4 5 6 7 8 9 tab', lugar: 'left right up down enter space esc', undo: 'z x back', vista: 'a d w s c shift', ver: 'b' };
    const grp = k => Object.keys(G).find(g => G[g].split(' ').includes(k)) || '';
    const key = (k, label = k.toUpperCase(), w = 1) => `<span class="k ${grp(k)}" style="--w:${w}">${label}</span>`;
    const row = list => `<div class="kr">${list.map(x => Array.isArray(x) ? key(...x) : key(x)).join('')}</div>`;
    const kb = `<div class="kb">
      ${row([['esc', 'Esc', 1.25], '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', ['back', 'Borrar', 2]])}
      ${row([['tab', 'Tab', 1.6], 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', ['enter', 'Enter', 1.9]])}
      ${row([['caps', 'Bloq', 1.9], 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ñ', ['-', '', 1.6]])}
      ${row([['shift', 'Mayús', 2.4], 'z', 'x', 'c', 'v', 'b', 'n', 'm', [',', ',', 1], ['.', '.', 1], ['shift2', 'Mayús', 2.1]])}
      <div class="kr">${key('ctl', 'Ctrl', 1.5)}${key('alt', 'Alt', 1.3)}${key('space', 'espacio', 6.3)}${key('alt2', 'Alt', 1.3)}
        <span class="arrows">${key('up', AR('u'))}<span>${key('left', AR('l'))}${key('down', AR('d'))}${key('right', AR('r'))}</span></span></div></div>`;
    const leg = [
      ['gira', 'Girar la loseta', 'Q, E o R. También tocando otra vez su pieza.'],
      ['mano', 'Escoger de la mano', 'Del 1 al 9 cada pieza; Tab pasa a la siguiente.'],
      ['lugar', 'Mover el lugar y poner', 'Flechas para moverte; Enter o espacio la pone; Esc cancela.'],
      ['undo', 'Deshacer y rehacer', 'Z o Borrar deshace; X rehace.'],
      ['vista', 'Mover la vista', 'A y D giran, W y S acercan, C centra la isla. Mayús + arrastrar mueve.'],
      ['ver', 'Bitácora', 'B la abre y la cierra.'],
    ];
    const MOUSE = '<svg viewBox="0 0 40 52"><rect x="4" y="3" width="32" height="46" rx="16" fill="#fffaf0" stroke="#4a3a2a" stroke-width="2.4"/><path d="M20 3v17M4 20h32" stroke="#4a3a2a" stroke-width="2.4"/><rect x="17.5" y="9" width="5" height="8" rx="2.5" fill="#d9982f"/></svg>';
    const PAD = '<svg viewBox="0 0 52 40"><rect x="3" y="3" width="46" height="34" rx="7" fill="#fffaf0" stroke="#4a3a2a" stroke-width="2.4"/><circle cx="21" cy="18" r="3.2" fill="#d9982f"/><circle cx="30" cy="18" r="3.2" fill="#d9982f"/></svg>';
    return `<div class="keys2"><div class="kb-wrap">${kb}</div>
      <ul class="kb-leg">${leg.map(([g, t, d]) => `<li data-g="${g}"><i class="sw ${g}"></i><div><b>${t}</b><span>${d}</span></div></li>`).join('')}</ul></div>
      <div class="kb-ptr"><div>${MOUSE}<ul><li><b>Arrastrar</b> gira la vista</li><li><b>Clic derecho</b> y arrastrar la mueve</li><li><b>Rueda</b> acerca y aleja</li></ul></div>
        <div>${PAD}<ul><li><b>Dos dedos</b> mueven la vista</li><li><b>Pellizcar</b> acerca y aleja</li><li><b>Clic y arrastrar</b> gira</li></ul></div></div>`;
  }
  function showHelp() {
    const tabs = {
      combos: ['Combinaciones', comboHelp()],
      // qué necesita cada cosa: lo que se forma en la isla y lo que se gana para la colección
      gana: ['Premios', premioHelp()],
      teclas: ['Controles', keysHelp()],
    };
    // Ventana completa como la Colección: menú a la izquierda y la página con sus cuadros a la derecha
    const sh = openSheet(ui, { title: 'Ayuda', size: 'full', body: `<div class="cat2 help">
      <nav class="cat-nav"><h6 class="cat-kind">Ayuda</h6><ul>${Object.entries(tabs).map(([k, [t]]) => `<li><button class="cat-it" data-t="${k}"><span>${t}</span></button></li>`).join('')}</ul></nav>
      <section class="help-page tab-body"></section></div>` });
    const page = sh.body.querySelector('.help-page');
    const show = k => {
      page.innerHTML = `<h3>${tabs[k][0]}</h3>${tabs[k][1]}`; page.scrollTop = 0; fillSellos(page);
      const kb = page.querySelector('.kb');
      page.querySelectorAll('.kb-leg li').forEach(li => { li.onmouseenter = () => kb.dataset.hl = li.dataset.g; li.onmouseleave = () => delete kb.dataset.hl; });
      sh.body.querySelectorAll('.cat-it').forEach(b => b.classList.toggle('sel', b.dataset.t === k));
    };
    sh.body.querySelectorAll('.cat-it').forEach(b => b.onclick = () => show(b.dataset.t));
    show('combos');
  }
  // Vista: opciones de cómo se ve
  function showView() {
    const draw = () => `
      ${world.hasInk ? `<button class="opt" data-ink><div><b>Línea de contorno</b><span>La tinta alrededor de todo, estilo ilustración.</span></div><i class="sw ${world.ink ? 'on' : ''}"></i></button>` : ''}
      <button class="opt" data-lit><div><b>Marcos de unión</b><span>Al colocar, se marcan las losetas que quedarían unidas a la nueva.</span></div><i class="sw ${world.litOn ? 'on' : ''}"></i></button>
      ${world.litOn ? `<button class="opt" data-litc><div><b>Por color</b><span>Cada marco con un tono oscuro de su terreno; apagado, todos blancos.</span></div><i class="sw ${world.litByTerrain ? 'on' : ''}"></i></button>` : ''}
      <button class="opt" data-center><div><b>Centrar la isla</b><span>Regresa la cámara al centro y al acercamiento normal (tecla C).</span></div></button>`;
    const sh = openSheet(ui, { title: 'Vista', size: 'narrow', body: draw() });
    sh.body.addEventListener('click', e => {
      if (e.target.closest('[data-ink]')) { world.setInk(!world.ink); sh.body.innerHTML = draw(); }
      if (e.target.closest('[data-center]')) { world.recenter(); sh.close(); }
      if (e.target.closest('[data-lit]')) { world.setLitOn(!world.litOn); sh.body.innerHTML = draw(); }
      if (e.target.closest('[data-litc]')) { world.setLitByTerrain(!world.litByTerrain); sh.body.innerHTML = draw(); }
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
    const fmt = n => (n || 0).toLocaleString('es-MX');
    const B = stats.breakdown || {}, parts = [['losetas', 'por losetas'], ['evoluciones', 'por evoluciones'], ['oficios', 'por oficios y rincones'], ['encargos', 'por encargos'], ['retos', 'por retos']].filter(([k]) => B[k] > 0);
    const cells = [[stats.placed, 'losetas puestas'], [stats.perfects, 'perfectas'], [stats.evolved, 'evoluciones'], [stats.quests, 'encargos'], [stats.buildings, 'oficios puestos'], [stats.retosN, 'retos cumplidos']];
    const tdone = (stats.retos || []).filter(r => r.done).length;
    ui.classList.add('ended');
    const recLine = `${stats.best ? '<b class="nw">¡Nuevo récord!</b>' : `Récord: <b>${fmt(stats.record)}</b>`}${next && miss > 0 ? ` · te faltaron <b>${fmt(miss)}</b> para la siguiente estrella` : ''}`;
    const { m } = modal(`<div class="go go2"><div class="go-head">
      <div class="go-stars">${stats.goals.map((g, i) => `<span class="${i < stats.stars ? 'on' : ''}" style="--d:${.9 + i * .35}s">${STAR}<b>${fmt(g)}</b></span>`).join('')}</div>
      <h2 class="go-title">${titles[stats.stars] || titles[0]}</h2>
      <div class="go-pts${parts.length ? '' : ' solo'}"><div class="go-score"><b>0</b><span>puntos</span></div>
        ${parts.length ? `<svg class="brace" viewBox="0 0 14 100" preserveAspectRatio="none"><path d="M12 2C6 2 7 8 7 20v18c0 8-2 12-5 12 3 0 5 4 5 12v18c0 12-1 18 5 18" fill="none" stroke="currentColor" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>
        <ul class="go-parts">${parts.map(([k, t]) => `<li><b>${fmt(B[k])}</b> ${t}</li>`).join('')}</ul>` : ''}</div>
      <p class="go-recl">${recLine}</p></div>
      <section class="go-sec"><h4>Tu isla</h4><div class="go-nums">${cells.map(([n, t]) => `<div><b>${fmt(n)}</b><span>${t}</span></div>`).join('')}</div></section>
      <section class="go-sec go-col"><h4>Para tu colección</h4>
        ${stats.gained ? `<div class="go-gain"><span class="st">${STAR}</span><div><b>+${stats.gained} ${stats.gained === 1 ? 'estrella' : 'estrellas'}</b><small>${stats.stars} de puntos${stats.tanda ? ` · ${stats.tanda} de reto` : ''}${stats.total ? ` · llevas ${stats.total} en ${stats.state}` : ''}</small></div></div>`
          : `<div class="go-gain none"><span class="st">${STAR}</span><div><b>Sin estrellas esta vez</b><small>La primera sale a los ${fmt(stats.goals[0])} puntos.</small></div></div>`}
        ${(stats.retos || []).length ? `<div class="go-tanda"><span>Retos · tanda ${(stats.tanda || 0) + 1}</span><span class="tbar">${stats.retos.map(r => `<i class="${r.done ? 'on' : ''}"></i>`).join('')}</span><em>${tdone} de ${stats.retos.length}</em></div>` : ''}
        ${joyas.length ? `<div class="go-new">Nueva joya: <b>${joyas.join(', ')}</b></div>` : ''}
        ${stats.nextJoya ? `<div class="go-next"><span class="ph"><img src="${stats.nextJoya.img}" alt="">${LOCK}</span><div><span>Siguiente joya</span><b>${stats.nextJoya.name}</b>
          <div class="bar"><i style="--k:${Math.round(100 * (stats.nextJoya.have - stats.nextJoya.prev) / Math.max(1, stats.nextJoya.need - stats.nextJoya.prev))}%"></i></div>
          <em>${stats.nextJoya.need - stats.nextJoya.have === 1 ? 'Te falta 1 estrella' : `Te faltan ${stats.nextJoya.need - stats.nextJoya.have} estrellas`}</em></div></div>` : ''}
      </section>
      <div class="go-foot"><div class="go-links">${stats.onSave ? `<span class="go-save"><button class="go-link" data-save>Guardar esta isla</button></span><i>·</i>` : ''}<button class="go-link" data-look>Ver tu isla</button>${onExit ? '<i>·</i><button class="go-link" data-exit>Volver al mapa</button>' : ''}</div><button class="go-b main" data-new>Otra isla</button></div></div>`);
    const bg = m.parentElement;
    bg.classList.add('locked', 'go-bg');
    const el = m.querySelector('.go-score b');
    const t0 = performance.now();
    const tick = now => { const k = Math.min(1, (now - t0) / 1200); el.textContent = Math.round((stats.score || 0) * (1 - (1 - k) ** 3)).toLocaleString('es-MX'); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    const leave = fn => { bg.remove(); ui.classList.remove('ended'); fn(); };
    m.querySelector('[data-new]').onclick = () => leave(onNew);
    // Ver tu isla: el resumen se esconde y la cámara queda libre (arrastrar gira, rueda acerca); abajo, una barrita
    // para volver al resumen u otra isla. Esc también regresa al resumen.
    const peek = h('div', 'go-peek', `<span><b>${fmt(stats.score)}</b> puntos · ${titles[stats.stars] || titles[0]}</span><button class="go-link" data-back>Ver resumen</button><button class="go-b sm" data-new2>Otra isla</button>`);
    bg.appendChild(peek);
    const look = on => { bg.classList.toggle('peek', on); if (on) world.recenter?.(); };
    m.querySelector('[data-look]').onclick = () => look(true);
    // Guardar esta isla (una por estado): si ya hay una, primero pregunta
    const sv = m.querySelector('.go-save');
    const saved = () => { stats.onSave(); sv.innerHTML = '<em class="go-ok">Guardada: la ves desde el mapa</em>'; };
    if (sv) sv.querySelector('[data-save]').onclick = () => {
      if (!stats.hasFav) return saved();
      sv.innerHTML = '<span class="go-ask">Ya tienes una guardada de este estado. ¿La reemplazas?</span><button class="go-link" data-yes>Sí</button><button class="go-link" data-no>No</button>';
      sv.querySelector('[data-yes]').onclick = saved;
      sv.querySelector('[data-no]').onclick = () => { sv.innerHTML = '<button class="go-link" data-save>Guardar esta isla</button>'; sv.querySelector('[data-save]').onclick = () => saved(); };
    };
    peek.querySelector('[data-back]').onclick = () => look(false);
    peek.querySelector('[data-new2]').onclick = () => leave(onNew);
    addEventListener('keydown', function esc(e) { if (!bg.isConnected) return removeEventListener('keydown', esc, true); if (e.key === 'Escape' && bg.classList.contains('peek')) { e.stopPropagation(); look(false); } }, true);
    const ex = m.querySelector('[data-exit]');
    if (ex) ex.onclick = () => leave(onExit);
  }

  return {
    toggleMsgs: () => msgB.click(),
    // isla guardada: sin interfaz de juego, solo una barrita abajo con sus puntos y «Volver al mapa»
    viewBar(info, onExit) {
      ui.classList.add('ended', 'viewing');
      const fmt = n => (n || 0).toLocaleString('es-MX');
      const bar = h('div', 'go-peek view-bar', `<span>Tu isla guardada · <b>${fmt(info.score)}</b> puntos · ${info.placed} losetas</span><span class="hint">Arrastra para girar · rueda para acercar</span><button class="go-link" data-x>Volver al mapa</button>`);
      ui.appendChild(bar); bar.querySelector('[data-x]').onclick = onExit;
    },
    log: logMsg, note, noteEvo, setHand, setScore, setRetos, retoDone, tandaDone, preview, popup, banner, earn, flyToDeck, hideHint, gameOver, showHelp, setEvolutions, tipEvolve, flash, setQuests, questDone, questFailed,
    setUndo(on, redo = false) { undoBtn.classList.toggle('off', !on); redoBtn.classList.toggle('off', !redo); },
    // qué edificios y evoluciones explica la ayuda (los del estado)
    setRules(b, e, pics) { helpBuildings = b; helpEvos = e; if (pics) helpPics = pics; },
    setForma(f) { formaNow = f || null; },
    // tutorial: la tarjeta de retos no se abre sola ni se cierra al tocar fuera; el tutorial la abre y la cierra
    setTutorial(on) { tutorialOn = on; if (on) hideHint(); },
    openPop(kind) { if (popKind !== kind) openPop(kind); },
    closePop,
    reset() {
      msgs = []; unread = 0; shownNew = 0; msgPop.classList.remove('on'); drawMsgs();
      pendEl.classList.remove('on'); xnEl.textContent = '';
      retoSig = ''; closePop();
      lastHand = ''; shown = 0; numEl.textContent = '0'; fx.innerHTML = ''; gotN = 0; lastGoalReady = false; evoSig = ''; evoLayer.innerHTML = ''; questSig = ''; questLayer.innerHTML = '';
      hint.textContent = 'Toca un lugar para ver la loseta · toca otra vez para ponerla'; hint.classList.remove('gone');
      ui.querySelectorAll('.modal-bg,.sheet-wrap').forEach(m => m.remove()); ui.classList.remove('ended');
    },
  };
}
