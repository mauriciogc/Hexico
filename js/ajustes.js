// Ajustes y ayuda: UNA sola ventana, la misma desde el mapa (engrane) y desde la isla (engrane). Menú a la
// izquierda en dos grupos: Ajustes (Tu partida, Partidas, Configuración, Tutorial) y Ayuda (Combinaciones,
// Premios, Controles). C = { start, world (dentro de la isla: fotos de las evoluciones, vista en vivo y «Centrar»),
// island (desde el mapa: la isla abierta detrás, para aplicar la vista), evos (evoluciones del estado),
// pics() (fotos de oficio, rincón, joya y sello para Premios), onTutorial }.
import * as store from './store.js';
import { openSheet } from './sheet.js';
import { sfx } from './sfx.js';
import { ESTADOS } from './estados.js';
import { STATE_RULES, EVOLUTIONS, BUILDINGS, OFICIO_NEED, ESTACION, ESTACION_MODOS, touchOf, RETOS_N, oficioAt, MAX_OFICIOS, MAX_RINCONES, JOYA_TILES } from './engine.js';
import { ESPECIALES, resumen } from './especiales.js';
import { sellosDe, selloHTML, fillSellos } from './sellos.js';
import { STAR } from './hud.js';

import { abiertos } from './abiertos.js';
// orden de «Por estado» en Tu partida (se recuerda en esta compu)
const ORDENES = [['abierto', 'Como se abrieron'], ['nombre', 'Nombre'], ['estrellas', 'Estrellas'], ['sellos', 'Sellos']];
const sumText = id => { const m = store.slotSummary(id); return m.played ? `${m.stars} ${m.stars === 1 ? 'estrella juntada' : 'estrellas juntadas'} · ${m.played} ${m.played === 1 ? 'isla jugada' : 'islas jugadas'}` : 'Sin jugar todavía'; };

export function openAjustes(host, C = {}) {
  C.evos ||= STATE_RULES.CDMX?.evolutions || Object.keys(EVOLUTIONS);
  const HEXI = c => `<svg class="hexi" viewBox="0 0 24 24"><polygon points="6,3 18,3 23,12 18,21 6,21 1,12" fill="${c}" stroke="#4a3a2a" stroke-width="1.5"/></svg>`;
  // Ayuda: subventana con pestañas (lo esencial primero, sin muro de texto)
  // Combinaciones: cada evolución del estado como fórmula de losetas (terreno + terreno → resultado), separadas
  // en mezclas (terrenos distintos juntos: no marcan raya, pero evolucionan) y grupos de iguales.
  const TCOL = { grass: '#cfe29f', forest: '#7fae6a', field: '#f2d27a', water: '#9fd3e6', town: '#e9dcc4', hill: '#c9b38f', beach: '#f3e2b0', sea: '#7fb6dc', jungle: '#7fbf8a', desert: '#ecc890' };
  const TNAME = { grass: 'pradera', forest: 'bosque', field: 'campo', water: 'canal', town: 'pueblo', hill: 'cerro', beach: 'playa', sea: 'mar', jungle: 'selva', desert: 'desierto' };
  const tchip = (t, n = '') => `<span class="tc">${HEXI(TCOL[t] || '#ddd')}<span>${n ? `<b>${n}</b> ` : ''}${TNAME[t] || t}</span></span>`;
  function comboHelp() {
    const helpEvos = C.evos;
    const row = k => {
      const E = EVOLUTIONS[k];
      let f;
      if (E.oficio) f = `${kchip(BUILDINGS[E.oficio].name)}<i>+</i>${E.need === 'pieza' ? kchip(OFICIO_NEED + ' piezas vecinas') : kchip(OFICIO_NEED + '× ' + EVOLUTIONS[E.need].name.toLowerCase())}`;
      else if (E.by && !E.touch) f = `${tchip(E.from)}<i>+</i>${kchip(BUILDINGS[E.by].name)}`;
      else if (E.touch) f = `${tchip(E.from)}<i>+</i>${touchOf(E).map(t => tchip(t)).join('<i>+</i>')}${E.by ? `<i>o</i>${kchip(BUILDINGS[E.by].name)}` : ''}`;
      else if (E.around) f = `${tchip(E.from)}<i>+</i>${tchip(E.around[0], E.around[1] + '×')}`;
      else if (E.near) f = `${tchip(E.from, E.size[0] + '–' + E.size[1])}<i>+</i>${E.near.filter(t => TNAME[t] && t !== 'hill').map(t => tchip(t)).join('<i>o</i>')}`;
      else f = tchip(E.from, E.size[0] + '+');
      const img = C.world?.viewEvolution(E.from, k, 160).after;
      return `<li>${img ? `<img src="${img}" alt="">` : `<span class="pic">${HEXI(TCOL[E.from] || '#ddd')}</span>`}<div><b>${E.name}${C.libre ? '' : ` <em>+${E.points}${E.size ? ' c/u' : ''}</em>`}</b><div class="fx">${f}</div><span>${E.text}</span></div></li>`;
    };
    const ofi = helpEvos.filter(k => EVOLUTIONS[k].oficio || (EVOLUTIONS[k].by && !EVOLUTIONS[k].touch));
    const mix = helpEvos.filter(k => !ofi.includes(k) && (EVOLUTIONS[k].touch || EVOLUTIONS[k].around || EVOLUTIONS[k].near));
    const same = helpEvos.filter(k => !mix.includes(k) && !ofi.includes(k));
    return `<p class="note lead">${C.libre ? 'La isla libre es para armar a tu gusto: no hay puntos ni final, y se va llenando con lo que abres en tus estados (terrenos, oficios, rincones y joyas). Todo se forma igual que en tus islas: las orillas iguales unen grupos y' : 'Juntar orillas iguales da puntos. Pero también conviene <b>mezclar</b>:'} estas combinaciones hacen que una loseta evolucione (brilla y tú decides). Al poner una loseta, la orilla que hace una mezcla útil se marca en <b>dorado</b>.</p>
      <h4>Mezclas</h4><ul class="rows combos">${mix.map(row).join('')}</ul>
      <h4>Grupos de iguales</h4><ul class="rows combos">${same.map(row).join('')}</ul>
      ${ofi.length ? `<h4>Con oficios</h4><p class="note">Un oficio transforma a sus vecinas, y con ${OFICIO_NEED} vecinas así, el oficio sube a su versión grande.</p><ul class="rows combos">${ofi.map(row).join('')}</ul>` : ''}`;
  }
  // Premios: igual que Combinaciones (pieza a la izquierda, nombre, fórmula en chips y una línea),
  // con chips de lo que pide: para abrirse (una vez) y para llegar a la isla (cada vez)
  const kchip = (t, cls = '') => `<span class="tc k ${cls}">${t}</span>`;
  function premioHelp() {
    const P = C.pics?.() || {}, helpEvos = C.evos;
    const row = (img, name, fx, text) => `<li>${img?.startsWith('<') ? `<span class="pic">${img}</span>` : img ? `<img src="${img}" alt="">` : `<span class="pic">${STAR}</span>`}<div><b>${name}</b><div class="fx">${fx}</div><span>${text}</span></div></li>`;
    const ofs = [0, 1, 2, 3].map(i => oficioAt(i)).join(' · ');
    const goals = (P.goals || []).join(' · ');
    const evo = helpEvos[0] && C.world?.viewEvolution(EVOLUTIONS[helpEvos[0]].from, helpEvos[0], 160).after;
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
    // isla libre: no hay mano ni bitácora (lo que pones se escoge en la biblioteca)
    const G = C.libre ? { gira: 'q e r', lugar: 'left right up down enter space esc', undo: 'z x back', vista: 'a d w s c shift' }
      : { gira: 'q e r', mano: '1 2 3 4 5 6 7 8 9 tab', lugar: 'left right up down enter space esc', undo: 'z x back', vista: 'a d w s c shift', ver: 'b' };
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
    const leg = C.libre ? [
      ['gira', 'Girar la loseta', 'Q, E o R. También con clic derecho.'],
      ['lugar', 'Mover el lugar y poner', 'Flechas para moverte; Enter o espacio la pone; Esc cancela.'],
      ['undo', 'Deshacer y rehacer', 'Z o Borrar deshace (hasta 2 pasos); X rehace. Al cerrar la isla ya no se puede deshacer.'],
      ['vista', 'Mover la vista', 'A y D giran, W y S acercan, C centra la isla. Mayús + arrastrar mueve.'],
    ] : [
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

  const startOn = C.start || 'partida';
    const cur = () => store.slots().find(x => x.id === store.slot()) || { id: store.slot(), name: 'Partida ' + store.slot() };
    let askDel = null;
    const fmt = n => (n || 0).toLocaleString('es-MX');
    const pages = {
      partida: ['Tu partida', () => {
        const ord = localStorage.getItem('islas-orden-estados') || 'abierto';
        const st = abiertos().filter(k => ESPECIALES[k]).map((k, i) => ({ k, i, name: ESTADOS.find(x => x[0] === k)?.[1] || k, R: resumen(k), SL: sellosDe(k) }));
        const nS = x => x.SL.filter(y => y.done).length;
        const by = { abierto: (a, b) => a.i - b.i, nombre: (a, b) => a.name.localeCompare(b.name, 'es'), estrellas: (a, b) => b.R.stars - a.R.stars || a.i - b.i, sellos: (a, b) => nS(b) - nS(a) || b.R.have - a.R.have || a.i - b.i };
        st.sort(by[ord] || by.abierto);
        const tot = st.reduce((a, x) => ({ stars: a.stars + x.R.stars, have: a.have + x.R.have, total: a.total + x.R.total, played: a.played + x.R.played, tiles: a.tiles + x.R.tiles, sellos: a.sellos + x.SL.filter(y => y.done).length, retos: a.retos + x.R.retos }), { stars: 0, have: 0, total: 0, played: 0, tiles: 0, sellos: 0, retos: 0 });
        const n = (v, l) => `<div><b>${fmt(v)}</b><span>${l}</span></div>`;
        return `<p class="set-lead">${store.devOn() ? `Modo dev: juegas sobre una copia de <b>${store.realSlotName()}</b>; al apagarlo vuelve tal como estaba.` : `Estás jugando <b>${cur().name}</b>.`}</p>
          <div class="cd-nums set-nums">${n(tot.stars, 'estrellas juntadas')}${n(tot.have, `piezas abiertas de ${fmt(tot.total)}`)}${n(tot.sellos, 'sellos')}${n(tot.played, 'islas jugadas')}${n(tot.tiles, 'losetas puestas')}${n(tot.retos, 'retos cumplidos')}</div>
          <div class="set-sort"><h4>Por estado</h4><div class="sort-by"><span id="ord-l">Ordenar por</span><div class="sort-seg" role="radiogroup" aria-labelledby="ord-l">${ORDENES.map(([v, t]) => `<button role="radio" aria-checked="${ord === v}" class="${ord === v ? 'on' : ''}" data-ord="${v}">${t}</button>`).join('')}</div></div></div>
          <ul class="set-states">${st.map(x => `<li><div class="nm"><b>${x.name}</b><span>${x.R.best ? `Mejor isla: ${fmt(x.R.best)} puntos` : 'Sin jugar todavía'}</span></div>
            <span class="sls">${x.SL.map(y => `<i title="${y.name}">${selloHTML(x.k, y.id, y.done, y.have / Math.max(1, y.total), true)}</i>`).join('')}</span>
            <span class="st">${STAR}<b>${x.R.stars}</b></span><button class="go-link" data-col="${x.k}">Colección</button></li>`).join('')}</ul>`;
      }],
      partidas: ['Partidas', () => store.devOn() ? `<p class="set-lead">En modo dev no se cambian partidas. Apágalo (botón de arriba) para volver a la tuya.</p>` : `<p class="set-lead">Cada partida es un avance completo: sus estrellas, su colección y sus islas. Sirve, por ejemplo, para que cada quien juegue la suya.</p>
        <ul class="set-slots">${store.slots().map(sl => { const on = sl.id === store.slot(); return `<li class="${on ? 'cur' : ''}">
          <div class="nm"><b>${sl.name}</b><span>${sumText(sl.id)}</span></div>
          ${on ? '<em>Jugando ahora</em>' : `<button class="go-link" data-use="${sl.id}">Jugar esta</button>`}
          <div class="del">${askDel === sl.id ? `<span>Se pierde todo su avance.</span><button class="go-link" data-del-no>No</button><button class="go-link bad" data-del-yes="${sl.id}">Sí, borrar</button>` : `<button class="go-link quiet" data-del="${sl.id}">Borrar</button>`}</div></li>`; }).join('')}</ul>
        <div class="set-act"><button class="mp-btn" data-new-slot>Empezar una partida nueva</button><p>La partida de ahora se queda guardada; puedes volver a ella aquí.</p></div>`],
      config: ['Configuración', () => {
        // lo mismo desde el mapa y desde la isla (vale para todas las islas)
        const on = (k, def) => (localStorage.getItem(k) ?? def) === '1';
        const sw = (attr, t, d, v) => `<button class="opt big" ${attr}><div><b>${t}</b><span>${d}</span></div><i class="sw ${v ? 'on' : ''}"></i></button>`;
        return `<h4>Sonido</h4><div class="set-opts">${sw('data-snd', 'Efectos', 'Golpes de loseta, campanitas y fanfarrias.', !sfx.muted)}</div>
          <h4>Vista</h4><div class="set-opts">${sw('data-v="islas-tinta"', 'Línea de contorno', 'La tinta alrededor de todo, estilo ilustración.', on('islas-tinta', '1'))}
          ${sw('data-v="islas-marcos"', 'Marcos de unión', 'Al colocar, se marcan las losetas que quedarían unidas a la nueva.', on('islas-marcos', '1'))}
          ${sw('data-v="islas-marcos-color"', 'Marcos por color', 'Cada marco con un tono oscuro de su terreno; apagado, todos blancos.', on('islas-marcos-color', '0'))}</div>
          <h4>Estaciones</h4><div class="set-seg">${ESTACION_MODOS.map(m => `<button class="${(localStorage.getItem('islas-estacion') || 'combinado') === m ? 'on' : ''}" data-est="${m}">${m === 'combinado' ? 'Combinado' : ESTACION[m].name}</button>`).join('')}</div>
          <p class="set-note">Combinado: la isla pasa por zonas grandes de cada estación. O escoge una para toda la isla. Solo cambia cómo se ve.</p>
          <h4>Hora</h4><div class="set-seg">${[['dia', 'Día'], ['atardecer', 'Atardecer'], ['noche', 'Noche'], ['ciclo', 'Ciclo']].map(([m, t]) => `<button class="${(localStorage.getItem('islas-hora') || 'dia') === m ? 'on' : ''}" data-hora="${m}">${t}</button>`).join('')}</div>
          <p class="set-note">Ciclo: el día avanza mientras pones losetas (día, atardecer, noche y amanecer). De noche se prenden ventanas y faroles.</p>
          ${C.world ? '<div class="set-opts"><button class="opt big" data-center><div><b>Centrar la isla</b><span>Regresa la cámara al centro y al acercamiento normal (tecla C).</span></div></button></div>' : ''}
          <p class="set-note">Esto vale para todas tus islas.</p>`;
      }],
      tutorial: ['Tutorial', () => `<p class="set-lead">Una isla de práctica con la guía paso a paso: poner, girar, mezclar, evolucionar, encargos, rincones y joyas. No toca tus islas ni tu colección.</p>
        ${C.onTutorial ? `<div class="set-act"><div class="row"><button class="mp-btn" data-intro>Jugar el tutorial</button>${C.onIntro ? '<button class="intro-link" data-intro2>Ver otra vez la introducción</button>' : ''}</div><p>El tutorial lo puedes saltar cuando quieras.</p></div>` : ''}`],
      combos: ['Combinaciones', () => comboHelp()],
      gana: ['Premios', () => premioHelp()],
      teclas: ['Controles', () => keysHelp()],
    };
    // mismo acceso, distintas secciones: en la isla, configuración y ayuda; en el mapa, la partida y el tutorial
    // en la isla: solo la ayuda (la configuración es el panel chico del engrane); en el mapa: sin configuración por ahora
    const GROUPS = C.where === 'isla' ? [['Ayuda', C.libre ? ['combos', 'teclas'] : ['combos', 'gana', 'teclas']]] : [['Ajustes', ['partida', 'partidas', 'tutorial']]];
    const allowed = GROUPS.flatMap(g => g[1]);
    const sh = openSheet(host, { title: C.where === 'isla' ? 'Ayuda' : 'Ajustes', size: 'full', body: `<div class="cat2 help set2">
      <nav class="cat-nav">${GROUPS.map(([g, ks]) => `<h6 class="cat-kind">${g}</h6><ul>${ks.map(k => `<li><button class="cat-it" data-p="${k}"><span>${pages[k][0]}</span></button></li>`).join('')}</ul>`).join('')}</nav>
      <section class="help-page tab-body"></section></div>` });
    const page = sh.body.querySelector('.help-page');
    // 8 clics seguidos al título «Ajustes» prenden el modo dev (copia de la partida, todo abierto; ver store.js)
    if (C.where !== 'isla') {
      const ttl = sh.el.querySelector('header h2');
      let n = 0, tm = 0;
      ttl?.addEventListener('click', () => {
        clearTimeout(tm); tm = setTimeout(() => n = 0, 1500);
        if (++n < 8) return;
        n = 0;
        store.setDev(!store.devOn()); location.reload();
      });
    }
    let now = allowed.includes(startOn) ? startOn : allowed[0];
    const show = (k = now) => {
      now = k; page.innerHTML = `<h3>${pages[k][0]}</h3>${pages[k][1]()}`; page.classList.toggle('wide', k === 'teclas');
      sh.body.querySelectorAll('.cat-it').forEach(b => b.classList.toggle('sel', b.dataset.p === k));
      fillSellos(page);
      // Controles: pasar por un grupo de la leyenda levanta sus teclas
      const kb = page.querySelector('.kb');
      page.querySelectorAll('.kb-leg li').forEach(li => { li.onmouseenter = () => kb.dataset.hl = li.dataset.g; li.onmouseleave = () => delete kb.dataset.hl; });
    };
    sh.body.querySelectorAll('.cat-it').forEach(b => b.onclick = () => { askDel = null; show(b.dataset.p); page.scrollTop = 0; });
    show();
    page.addEventListener('click', e => {
      const t = e.target;
      if (t.closest('[data-snd]')) { sfx.setMuted(!sfx.muted); show(); }
      const v = t.closest('[data-v]');
      if (v) {
        // se guarda para todas las islas; si hay una abierta detrás, se le aplica ya
        const k = v.dataset.v, val = !((localStorage.getItem(k) ?? (k === 'islas-marcos-color' ? '0' : '1')) === '1'), W = C.world || C.island?._world;
        localStorage.setItem(k, val ? '1' : '0');
        if (W) { if (k === 'islas-tinta') W.setInk(val); if (k === 'islas-marcos') W.setLitOn(val); if (k === 'islas-marcos-color') W.setLitByTerrain(val); }
        show();
      }
      const ho = t.closest('[data-hora]');
      if (ho) { localStorage.setItem('islas-hora', ho.dataset.hora); dispatchEvent(new CustomEvent('islas-hora', { detail: ho.dataset.hora })); show(); }
      const o = t.closest('[data-ord]'); if (o) { localStorage.setItem('islas-orden-estados', o.dataset.ord); show(); }
      const es = t.closest('[data-est]');
      if (es) { localStorage.setItem('islas-estacion', es.dataset.est); dispatchEvent(new CustomEvent('islas-estacion', { detail: es.dataset.est })); show(); }
      if (t.closest('[data-intro]')) { sh.close(); C.onTutorial?.(); }
      if (t.closest('[data-intro2]')) { sh.close(); C.onIntro?.(); }
      if (t.closest('[data-center]')) { sh.close(); C.world?.recenter(); }
      const c = t.closest('[data-col]'); if (c) import('./especiales-panel.js').then(m => m.openEspeciales(host, c.dataset.col));
      const u = t.closest('[data-use]'); if (u) { store.useSlot(+u.dataset.use); location.reload(); }
      const d = t.closest('[data-del]'); if (d) { askDel = +d.dataset.del; show(); }
      if (t.closest('[data-del-no]')) { askDel = null; show(); }
      const y = t.closest('[data-del-yes]'); if (y) { const id = +y.dataset.delYes, was = id === store.slot(); store.deleteSlot(id); if (was) location.reload(); else { askDel = null; show(); } }
      if (t.closest('[data-new-slot]')) { store.newSlot(); location.reload(); }
    });
}
