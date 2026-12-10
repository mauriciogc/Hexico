// Introducción (29 nov): la primera vez que se abre el juego. Cinco páginas a pantalla completa: una historia corta
// de orgullo (México en 32 islas, sus raíces), cómo se juega en tres líneas, cómo se abren los estados y al final la
// pregunta: ¿tutorial o directo a la Ciudad de México? Se vuelve a ver desde Ajustes → Tutorial.
// Las imágenes son las portadas reales de los estados (miniaturas.js), que quedan guardadas para el mapa.
import { ESTADOS, BIOMA } from './estados.js';
import { ESPECIALES } from './especiales.js';
import { VECINOS } from './abiertos.js';

const h = (tag, cls, html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
const hex = (cx, cy, rr) => [...Array(6)].map((_, i) => { const a = Math.PI / 180 * (60 * i - 30); return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`; }).join(' ');
const nombre = k => ESTADOS.find(x => x[0] === k)?.[1] || k;

// colores de terreno (los mismos de la Ayuda)
const T = { grass: '#cfe29f', forest: '#7fae6a', field: '#f2d27a', water: '#9fd3e6', town: '#e9c9a8', milpa: '#9cbf5a' };
const tile = (x, y, c, r = 22, extra = '') => `<polygon points="${hex(x, y, r)}" fill="${c}" ${extra}/>`;

// dibujitos de «cómo se juega»
const PIC = {
  iguales: `<svg viewBox="0 0 120 64">${tile(38, 32, T.grass)}${tile(76, 32, T.grass)}<line x1="57" y1="20" x2="57" y2="44" class="hit"/></svg>`,
  mezcla: `<svg viewBox="0 0 120 64">${tile(22, 32, T.field, 16)}${tile(50, 32, T.town, 16)}<path d="M72 32h14m-5-5 5 5-5 5" class="arw"/>${tile(103, 32, T.milpa, 16)}<g class="sprout">${[[97, 28], [103, 36], [109, 28]].map(([x, y]) => `<path d="M${x} ${y + 5}v-7m0 2-3-3m3 3 3-3"/>`).join('')}</g></svg>`,
  coleccion: `<svg viewBox="0 0 120 64">${tile(30, 34, '#f3ead7', 17)}${tile(60, 30, '#f3ead7', 17)}${tile(90, 34, '#f3ead7', 17)}
    <rect x="23" y="30" width="14" height="10" class="bld"/><path d="M21 31l9-7 9 7z" class="roof"/>
    <path d="M52 37h16v-9l-8-6-8 6z" class="bld"/><path d="M84 40V26h12v14" class="bld"/><path d="M82 26h16l-8-7z" class="gold"/></svg>`,
};

// el mapita de la página «Tu camino»: CDMX abierta, los que la tocan, listos para abrir, lo demás cerrado
function miniMapa() {
  const R = 13, W = Math.sqrt(3) * R, can = [...VECINOS.CDMX];
  let g = '';
  const order = [...ESTADOS].sort((a, b) => can.includes(a[0]) - can.includes(b[0]));
  for (const [k, , col, row, bio] of order) {
    const cx = 18 + col * W, cy = 18 + row * R * 1.5, c = BIOMA[bio] || '#ddd';
    const cls = k === 'CDMX' ? 'open' : can.includes(k) ? 'can' : 'lock';
    g += `<g class="${cls}" style="--c:${c}"><polygon points="${hex(cx, cy + 3, R - 1)}" class="side"/><polygon points="${hex(cx, cy, R - 1)}" class="top"/>${k === 'CDMX' ? `<text x="${cx}" y="${cy + 3.5}">CDMX</text>` : ''}</g>`;
  }
  return `<svg viewBox="0 0 ${18 * 2 + 8.5 * W} ${18 * 2 + 6 * R * 1.5 + 4}" class="intro-map">${g}</svg>`;
}

const PAGES = [
  {
    kicker: 'Islas · México por estados',
    title: 'México por descubrir',
    text: [
      'Hay montañas que cuentan historias, mares que esconden maravillas y pueblos donde el tiempo parece caminar más despacio. Desde los desiertos del norte hasta las selvas del sur, México está lleno de lugares que sorprenden, enamoran y despiertan la curiosidad.',
      'Hoy tienes la oportunidad de descubrirlo de una manera diferente: construyendo tu propio México, isla por isla, loseta por loseta.',
    ],
    pic: 'trio', states: ['CDMX', 'BCS', 'HGO'],
  },
  {
    kicker: 'Nuestras raíces',
    title: 'Lo que nos hace México',
    text: [
      'Somos las manos que trabajan la tierra, los sabores que nos recuerdan a casa y las tradiciones que pasan de abuelos a nietos. Somos las pirámides que resistieron al tiempo, los pueblos llenos de color y las historias que aún tenemos por descubrir.',
      'Cada pieza que consigas guarda algo verdadero de nuestra tierra. Porque conocer México es también descubrir nuestras raíces, entender nuestra historia y encontrar nuevas razones para sentirnos orgullosos de ella.',
    ],
    pic: 'trio', states: ['YUC', 'CHIH', 'PUE:pue_popo'],
  },
  {
    kicker: 'Cómo se juega',
    title: 'Fácil de empezar',
    text: 'Pones losetas de seis orillas y tu isla va creciendo. Con tres ideas ya puedes jugar; lo demás lo descubres en el camino.',
    rows: [
      ['iguales', 'Junta orillas iguales', 'Pradera con pradera, canal con canal: cada orilla que coincide da puntos.'],
      ['mezcla', 'Mezcla y evoluciona', 'Un campo junto al pueblo se vuelve milpa; un canal entre campos, chinampa.'],
      ['coleccion', 'Llena tu colección', 'Con puntos ganas oficios; con encargos, rincones; con estrellas, las joyas de cada estado.'],
    ],
  },
  {
    kicker: 'Tu camino por México',
    title: 'Tu aventura empieza aquí',
    text: [
      'Tu aventura comienza en la Ciudad de México, pero el destino lo decides tú. Cada isla que construyas podrá darte hasta tres estrellas. Reúne tres estrellas en un estado y podrás desbloquear cualquiera de sus vecinos en el mapa.',
      '¿Rumbo al norte, hacia las costas o entre las montañas del sur? No hay un único camino para descubrir México.',
      'Tú eliges hacia dónde ir, qué maravillas descubrir y cómo escribir tu propia aventura.',
      '32 islas te esperan. ¿Hasta dónde llegarás?',
    ],
    pic: 'ruta',
  },
  {
    kicker: 'Antes de partir',
    title: '¿Listo para la aventura?',
    text: 'Construye tu primera isla y aprende a jugar paso a paso. Solo te tomará unos minutos y podrás repetir el tutorial cuando quieras desde Ajustes.',
    last: true,
  },
];

export function showIntro(host, { onTutorial, onSkip } = {}) {
  const bg = h('div', 'intro');
  bg.innerHTML = `<div class="intro-in"><div class="intro-txt"></div><div class="intro-pic"></div></div>
    <footer class="intro-foot"><button class="intro-link" data-back>Atrás</button><div class="intro-dots">${PAGES.map(() => '<i></i>').join('')}</div>
      <div class="intro-go"><button class="intro-link" data-skip>Saltar</button><button class="mp-btn" data-next>Siguiente</button></div></footer>`;
  host.appendChild(bg);
  requestAnimationFrame(() => bg.classList.add('on'));
  const txt = bg.querySelector('.intro-txt'), pic = bg.querySelector('.intro-pic');
  let i = 0, closed = false;

  // portadas reales (se hacen una vez y se guardan; mientras, un cuadro de papel)
  // las portadas ya hechas (img/portadas); si falta el archivo, se dibuja al momento sin guardarla
  // 'PUE:pue_popo' = portada con esa joya al centro (img/portadas/pue_popo.webp)
  const src = k => `img/portadas/${(k.split(':')[1] || k).toLowerCase()}.webp`;
  const fill = async (el, k) => {
    const im = new Image(); im.alt = ''; im.src = src(k);
    try { await im.decode(); }
    catch {
      try { const { portada } = await import('./miniaturas.js'); const [e, c] = k.split(':'), ids = ESPECIALES[e].pro.map(j => j.id); im.src = (await portada(c ? [c, ...ids.filter(x => x !== c)] : ids)).url; await im.decode(); } catch { return; }
    }
    if (!el.isConnected) return;
    el.prepend(im); el.classList.add('ready');
  };

  function show(dir = 1) {
    const P = PAGES[i];
    bg.classList.toggle('last', !!P.last);
    bg.querySelectorAll('.intro-dots i').forEach((d, j) => d.classList.toggle('on', j === i));
    bg.querySelector('[data-back]').style.visibility = i ? '' : 'hidden';
    bg.querySelector('.intro-go').style.visibility = P.last ? 'hidden' : '';
    txt.innerHTML = `<p class="intro-k">${P.kicker}</p><h1>${P.title}</h1>
      ${P.text ? [].concat(P.text).map(t => `<p class="intro-p">${t}</p>`).join('') : ''}
      ${P.last ? `<div class="intro-end"><button class="mp-btn" data-tuto>Aprender a jugar</button><button class="intro-link strong" data-cdmx>Ir directo a la Ciudad de México</button></div>` : ''}`;
    pic.className = 'intro-pic' + (P.pic ? ' ' + P.pic : P.rows ? ' rows' : ' none');
    if (P.rows) pic.innerHTML = `<ul class="intro-rows">${P.rows.map(([k, t, d]) => `<li>${PIC[k]}<div><b>${t}</b><span>${d}</span></div></li>`).join('')}</ul>`;
    if (P.pic === 'portada') { pic.innerHTML = `<figure class="shot"><figcaption>${nombre(P.states[0])}</figcaption></figure>`; fill(pic.querySelector('.shot'), P.states[0]); }
    else if (P.pic === 'trio') { pic.innerHTML = P.states.map(k => `<figure class="shot"><figcaption>${nombre(k.split(':')[0])}</figcaption></figure>`).join(''); pic.querySelectorAll('.shot').forEach((el, j) => fill(el, P.states[j])); }
    else if (P.pic === 'ruta') pic.innerHTML = `<figure class="shot map">${miniMapa()}</figure>`;
    else if (!P.rows) pic.innerHTML = '';
    bg.dataset.dir = dir > 0 ? 'f' : 'b';
    bg.classList.remove('in'); void bg.offsetWidth; bg.classList.add('in');
    txt.querySelector('[data-tuto]')?.addEventListener('click', () => close(onTutorial));
    txt.querySelector('[data-cdmx]')?.addEventListener('click', () => close(onSkip));
    (txt.querySelector('[data-tuto]') || bg.querySelector('[data-next]')).focus({ preventScroll: true });
  }
  const go = d => { const n = Math.max(0, Math.min(PAGES.length - 1, i + d)); if (n !== i) { i = n; show(d); } };
  function close(after) {
    if (closed) return; closed = true;
    removeEventListener('keydown', key);
    bg.classList.remove('on');
    setTimeout(() => bg.remove(), 450);
    after?.();
  }
  function key(e) {
    if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'Escape') { i = PAGES.length - 1; show(1); }
  }
  addEventListener('keydown', key);
  bg.querySelector('[data-next]').onclick = () => go(1);
  bg.querySelector('[data-back]').onclick = () => go(-1);
  bg.querySelector('[data-skip]').onclick = () => { i = PAGES.length - 1; show(1); };
  show();
  // las fotos se van bajando desde ya, para que estén listas al llegar
  PAGES.forEach(P => (P.states || []).forEach(k => { new Image().src = src(k); }));
  return { close };
}
