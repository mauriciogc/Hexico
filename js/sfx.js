// Sonidos hechos al momento con WebAudio (sin archivos): golpe de madera, campanitas y fanfarria.
let ctx = null, master = null;
// sin sonido: se guarda en el navegador (Ajustes del mapa)
let muted = localStorage.getItem('islas-mudo') === '1';
function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : .5; master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, t0, dur, { type = 'sine', vol = .3, slide = 0, attack = .005 } = {}) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, c.currentTime + t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, c.currentTime + t0 + dur);
  g.gain.setValueAtTime(0, c.currentTime + t0);
  g.gain.linearRampToValueAtTime(vol, c.currentTime + t0 + attack);
  g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + t0 + dur);
  o.connect(g); g.connect(master);
  o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + .05);
}
function noise(t0, dur, { vol = .2, freq = 800, q = 1 } = {}) {
  const c = ac(); if (!c) return;
  const len = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(master); s.start(c.currentTime + t0);
}

const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];

export const sfx = {
  get muted() { return muted; },
  setMuted(v) { muted = !!v; localStorage.setItem('islas-mudo', muted ? '1' : '0'); if (master) master.gain.value = muted ? 0 : .5; },
  unlock() { ac(); },
  hover() { tone(1200, 0, .04, { vol: .04, type: 'triangle' }); },
  rotate() { noise(0, .06, { vol: .12, freq: 2400, q: 2 }); tone(700, 0, .05, { vol: .05, type: 'triangle', slide: 1.3 }); },
  select() { tone(880, 0, .07, { vol: .08, type: 'triangle' }); },
  // golpe de loseta + una campanita por cada orilla que coincide, subiendo de tono
  place(matches) {
    noise(0, .12, { vol: .35, freq: 380, q: .8 });
    tone(140, 0, .16, { vol: .3, slide: .6 });
    for (let i = 0; i < matches; i++) tone(NOTES[i], .07 + i * .055, .28, { vol: .11, type: 'triangle' });
  },
  perfect() {
    [0, 2, 4, 5].forEach((n, i) => tone(NOTES[n] * 1, .4 + i * .09, .5, { vol: .12, type: 'triangle' }));
    tone(NOTES[5] * 2, .76, .9, { vol: .06 });
  },
  build() {
    noise(0, .2, { vol: .3, freq: 250, q: .7 });
    tone(392, .05, .3, { vol: .14, type: 'square', slide: 1.5 });
    tone(784, .18, .5, { vol: .1, type: 'triangle' });
  },
  earn() { [0, 2, 4, 6].forEach((n, i) => tone(NOTES[n], i * .07, .35, { vol: .09, type: 'triangle' })); },
  // transformación: ciudad suena a campanas, chinampa a agua
  upgrade(kind) {
    if (kind === 'city') { [0, 4, 2, 5].forEach((n, i) => tone(NOTES[n], i * .08, .45, { vol: .1, type: 'triangle' })); tone(NOTES[0] / 2, 0, .6, { vol: .08 }); }
    else { noise(0, .35, { vol: .18, freq: 900, q: .6 }); [2, 4, 6].forEach((n, i) => tone(NOTES[n], .05 + i * .07, .35, { vol: .08, type: 'sine', slide: 1.05 })); }
  },
  // candado que se rompe: chasquido y notas que suben
  crack() { noise(0, .09, { vol: .2, freq: 3200, q: 1.5 }); tone(520, 0, .08, { vol: .07, type: 'square', slide: .6 }); [0, 2, 4, 6].forEach((n, i) => tone(NOTES[n] * 2, .1 + i * .06, .3, { vol: .07, type: 'triangle' })); },
  // joya: un golpe grave y una escala que sube despacio, con brillo arriba
  joya() {
    noise(0, .12, { vol: .18, freq: 2600, q: 1.2 });
    tone(NOTES[0] / 2, 0, 1.4, { vol: .12, type: 'sine' });
    [0, 2, 4, 5, 6].forEach((n, i) => tone(NOTES[n], .12 + i * .13, .7, { vol: .09, type: 'triangle' }));
    tone(NOTES[4] * 2, .85, 1.3, { vol: .05 }); tone(NOTES[0] * 4, .95, 1.1, { vol: .03 });
  },
  bump() { tone(1320, 0, .12, { vol: .05, type: 'sine' }); },
  over() { [4, 2, 0, 2, 4, 5].forEach((n, i) => tone(NOTES[n] / 2, i * .14, .5, { vol: .12, type: 'triangle' })); },
};
