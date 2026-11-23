// Modelos del Estado de México: medianos (lugares típicos) y pro (emblemáticos).
// Código productivo: lo usa el juego y lo muestra el catálogo de dev/. Reciben «ctx» con:
// tile(edges, seed, terreno, opciones) → loseta base, mesh(builder) → malla, T (altura del piso).
import { Builder } from './models.js';
import { rng as rnd } from './engine.js';
import { fir, agave, cow, nopal, house, palm } from './decor-mx.js';
import { bar, casa, person } from './bld-kit.js';
import { C, V, E, inHex, halfW, DRY, EARTH, PAVE, estadoKit } from './estado-kit.js';

export function mexModels(ctx) {
  const { tile, mesh, T } = ctx;
  const { parkTree, people, smoke, stepPyramid, tourists } = estadoKit(T);

  // ================= MEDIANOS =================

  // campos de flores de Villa Guerrero: franjas de colores, invernaderos blancos y una camioneta cargada
  function floresTile(seed = 201) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#8a6a4a', side: '#6e5440' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const COLS = ['#e8433a', '#f2c230', '#f4a6c0', '#fbf6ec', '#9b59b6', '#f07a3a', '#e84a8a'];
    let n = 0;
    for (let z = -.74; z <= .74; z += .1) {
      const hw = halfW(z, .9) - .04; if (hw < .1) continue;
      const x0 = z > .05 ? -hw : -hw, x1 = z > -.2 && z < .3 ? -.05 : hw; // deja lugar a los invernaderos
      const col = C(COLS[n++ % COLS.length]), len = x1 - x0; if (len < .1) continue;
      b.shape('box', V((x0 + x1) / 2, T - .004, z), V(len, .03, .065), C('#5f8f4a'));
      // la flor: una franja de color encima de las hojas, con algunos manchones más claros
      b.shape('box', V((x0 + x1) / 2, T + .02, z), V(len - .02, .014, .045), col);
      for (let x = x0 + .06; x < x1 - .04; x += .14 + r() * .08) b.shape('box', V(x, T + .03, z + (r() - .5) * .015), V(.04, .01, .03), col.clone().multiplyScalar(1.15));
    }
    // invernaderos de plástico: armazón con techo de dos aguas, casi blanco
    for (const [x, z] of [[.36, -.12], [.36, .2]]) {
      b.shape('box', V(x, T, z), V(.5, .09, .26), C('#e9efec'));
      b.gable(x, T + .09, z, .5, .27, .07, C('#f6f9f7'), 0);
      for (let k = -2; k <= 2; k++) b.shape('box', V(x + k * .11, T, z + .131), V(.006, .09, .004), C('#b9c4c0'));
    }
    // camioneta con cubetas de flores y gente cortando
    b.shape('box', V(-.05, T + .02, .5), V(.1, .045, .2), C('#3b6e8f'));
    b.shape('box', V(-.05, T + .065, .44), V(.09, .04, .07), C('#cfe6ee'));
    for (let k = 0; k < 4; k++) b.shape('oct1', V(-.07 + (k % 2) * .04, T + .08, .54 + Math.floor(k / 2) * .04), V(.018, .016, .018), C(COLS[k + 1]));
    people(b, 4, r, i => [-.5 + i * .22, -.3 + (i % 2) * .4, true]);
    g.add(mesh(b));
    return g;
  }

  // criadero de truchas: estanques escalonados de piedra entre oyameles, con su fonda humeando
  function truchasTile(seed = 202) {
    const g = tile(Array(6).fill('forest'), seed, { forest: { top: '#6f9a5a', side: '#5a7f48' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // arroyo que baja y llena los estanques
    b.shape('box', V(-.55, T - .002, -.1), V(.32, .02, .05), C('#6cc3d6'), { rot: E(0, .2, 0) });
    for (let i = 0; i < 3; i++) {
      const x = -.28 + i * .22, z = -.12 + i * .1, y = T + .04 - i * .02;
      b.shape('box', V(x, T - .01, z), V(.2, y - T + .03, .3), C('#9a948a'));
      b.shape('box', V(x, y + .012, z), V(.16, .01, .26), C('#4f9fb8'));
      for (let k = 0; k < 4; k++) b.shape('box', V(x + (r() - .5) * .1, y + .022, z + (r() - .5) * .18), V(.022, .003, .006), C('#d9c8b0'), { rot: E(0, r() * 3, 0) });
    }
    // fonda de madera con teja, mesas con sombrilla y humo del fogón
    casa(b, .38, T, .42, .26, .16, .1, '#c9a27a', { rot: -.3, wins: 2 });
    smoke(b, .3, T + .2, .4, r);
    for (const [x, z, col] of [[.05, .5, '#c8352e'], [.17, .62, '#2fa3d9'], [-.1, .38, '#f2c230']]) {
      b.shape('box', V(x, T, z), V(.08, .035, .06), C('#a0703f'));
      b.shape('cyl6', V(x, T, z), V(.004, .11, .004), C('#5a4632'));
      b.shape('cone8', V(x, T + .1, z), V(.07, .03, .07), C(col));
    }
    people(b, 5, r, i => [-.05 + i * .08, .25 + (i % 2) * .08, i === 0]);
    // oyameles alrededor
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + r() * .3, d = .66 + r() * .16, x = Math.cos(a) * d, z = Math.sin(a) * d; if (inHex(x, z, .9) && !(x > .1 && z > .25)) fir(b, x, T, z, .8 + r() * .35, r); }
    g.add(mesh(b));
    return g;
  }

  // llano de paseo en el bosque: caballos para rentar, puestos de quesadillas y un estanque con lanchitas
  function llanoTile(seed = 203) {
    const g = tile(Array(6).fill('grass'), seed, { grass: { top: '#9cc07a', side: '#7fa05e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // puestos de quesadillas con comal y humo
    for (let i = 0; i < 3; i++) {
      const x = -.42 + i * .2, z = -.3;
      b.shape('box', V(x, T, z), V(.16, .06, .08), C('#fbf6ec'));
      b.shape('cyl12', V(x, T + .06, z), V(.035, .006, .035), C('#3a3a3a'));
      for (const dx of [-.07, .07]) b.shape('box', V(x + dx, T, z - .035), V(.008, .16, .008), C('#8a6a4a'));
      b.shape('box', V(x, T + .16, z), V(.2, .008, .13), C(['#e84a8a', '#2fa3d9', '#f2c230'][i]), { rot: E(-.15, 0, 0) });
      smoke(b, x, T + .2, z, r, 2);
      b.shape('box', V(x, T, z + .12), V(.12, .035, .05), C('#a0703f'));
    }
    // caballos ensillados con su caballerango
    for (let i = 0; i < 4; i++) { const x = -.3 + i * .14, z = .22 + (i % 2) * .05; cow(b, x, T, z, Math.PI / 2 + (r() - .5) * .3, r, true); b.shape('box', V(x, T + .058, z), V(.03, .008, .028), C('#3a2a1e')); }
    person(b, .3, T, .24, '#3a3a3a', true);
    // estanque con lanchitas
    b.shape('cyl12', V(.42, T - .006, -.12), V(.22, .02, .16), C('#5fb3c8'));
    for (const [x, z, col] of [[.36, -.08, '#e84a8a'], [.5, -.16, '#f2c230']]) { b.shape('box', V(x, T + .012, z), V(.06, .02, .035), C(col)); }
    people(b, 6, r, i => { const x = -.6 + r() * 1.1, z = -.12 + r() * .26; return inHex(x, z, .8) ? [x, z] : null; });
    for (const [x, z, col] of [[-.55, .1, '#c8352e'], [.1, .5, '#2fa3d9']]) { b.shape('box', V(x, T, z), V(.12, .004, .09), C(col)); b.shape('box', V(x, T, z), V(.03, .02, .02), C('#a0703f')); }
    for (let i = 0; i < 24; i++) { const a = r() * Math.PI * 2, d = .64 + r() * .24, x = Math.cos(a) * d, z = Math.sin(a) * d; if (inHex(x, z, .9)) fir(b, x, T, z, .75 + r() * .35, r); }
    g.add(mesh(b));
    return g;
  }

  // taller de barro: patio de tierra con barda de adobe, horno humeando, árboles de la vida y ollas
  function barroTile(seed = 204) {
    const g = tile(Array(6).fill('grass'), seed, EARTH, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const ADOBE = '#b88a62', BARRO = '#b8643a';
    // taller con teja y barda de adobe
    casa(b, -.25, T, -.4, .4, .2, .13, '#e8d2b0', { rot: 0, wins: 3 });
    for (const [x0, z0, x1, z1] of [[-.62, -.2, -.62, .4], [-.62, .4, -.1, .58], [.3, .58, .64, .22]]) { const L = Math.hypot(x1 - x0, z1 - z0); b.shape('box', V((x0 + x1) / 2, T, (z0 + z1) / 2), V(.04, .1, L), C(ADOBE), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); b.shape('box', V((x0 + x1) / 2, T + .1, (z0 + z1) / 2), V(.05, .015, L + .01), C('#c8553d'), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) }); }
    // horno de leña: domo de adobe con boca y humo
    b.shape('cyl12', V(.32, T, -.3), V(.13, .04, .13), C(ADOBE));
    b.shape('ico2', V(.32, T + .04, -.3), V(.12, .1, .12), C('#a87a52'));
    b.shape('box', V(.32, T + .04, -.18), V(.06, .05, .02), C('#2a1e18'));
    smoke(b, .32, T + .16, -.3, r);
    for (let i = 0; i < 6; i++) b.shape('box', V(.5 + (i % 2) * .03, T + Math.floor(i / 2) * .02, -.12), V(.12, .02, .02), C('#7a5a3a'), { rot: E(0, .4, 0) });
    // árboles de la vida: tronco, ramas en arco y figuritas de colores
    const LIFE = ['#e84a8a', '#f2c230', '#2fa3d9', '#4caf50', '#f07a3a', '#9b59b6'];
    const lifeTree = (x, z, sc) => {
      b.shape('cyl12', V(x, T, z), V(.035 * sc, .03 * sc, .035 * sc), C(BARRO));
      b.shape('box', V(x, T + .03 * sc, z), V(.016 * sc, .2 * sc, .016 * sc), C(BARRO));
      for (let k = 0; k < 3; k++) {
        const y = T + (.08 + k * .055) * sc, w = (.12 - k * .03) * sc;
        for (const s of [-1, 1]) {
          bar(b, V(x, y, z), V(x + s * w, y + .04 * sc, z), .01 * sc, BARRO);
          b.shape('ico0', V(x + s * w, y + .05 * sc, z), V(.016 * sc, .016 * sc, .016 * sc), C(LIFE[(k * 2 + (s > 0)) % 6]));
        }
      }
      b.shape('ico0', V(x, T + .25 * sc, z), V(.025 * sc, .025 * sc, .025 * sc), C('#f2c230'));
    };
    lifeTree(-.05, .05, 1.3); lifeTree(-.32, .1, 1); lifeTree(.2, .18, .9);
    // ollas y cazuelas secándose
    for (let i = 0; i < 10; i++) { const x = -.45 + (i % 5) * .08, z = .3 + Math.floor(i / 5) * .08; b.shape(i % 2 ? 'ico1' : 'cyl12', V(x, T + (i % 2 ? .025 : 0), z), V(.03, i % 2 ? .028 : .025, .03), C(i % 3 ? BARRO : '#d88a5a')); }
    people(b, 3, r, i => [[-.1, -.15, false], [.15, -.05, false], [.45, .3, true]][i]);
    for (const [x, z] of [[.55, -.5], [-.7, .0]]) if (inHex(x, z, .88)) parkTree(b, x, z, 1, r);
    g.add(mesh(b));
    return g;
  }

  // barbacoa de hoyo: el hoyo tapado con pencas humeando, magueyes, mesas con mantel y la fonda
  function barbacoaTile(seed = 205) {
    const g = tile(Array(6).fill('grass'), seed, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    // el hoyo: tierra removida, pencas encimadas y humo
    b.shape('cyl12', V(-.3, T - .004, -.2), V(.16, .03, .16), C('#8a6a4a'));
    b.shape('ico1', V(-.3, T - .02, -.2), V(.14, .06, .14), C('#7a5a3a'));
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + .2, d = .05 + (i % 3) * .02; b.shape('box', V(-.3 + Math.cos(a) * d, T + .03 + (i % 2) * .006, -.2 + Math.sin(a) * d), V(.16, .01, .04), C(i % 2 ? '#6f9f95' : '#7fae9f'), { rot: E(0, -a, (i % 2 ? .12 : -.1)) }); }
    smoke(b, -.3, T + .06, -.2, r, 4);
    // fonda con lámina y olla del consomé
    casa(b, .3, T, -.35, .3, .18, .11, '#f6d36b', { rot: 0, flat: true, wins: 2 });
    b.shape('cyl12', V(.1, T, -.18), V(.05, .06, .05), C('#3a3a3a'));
    smoke(b, .1, T + .1, -.18, r, 2);
    // mesas largas con mantel de plástico y bancas
    for (const [z, col] of [[.12, '#e84a8a'], [.32, '#2fa3d9']]) {
      b.shape('box', V(0, T, z), V(.5, .05, .08), C(col));
      for (const s of [-1, 1]) b.shape('box', V(0, T, z + s * .07), V(.46, .025, .025), C('#a0703f'));
      for (let k = 0; k < 5; k++) b.shape('cyl12', V(-.2 + k * .1, T + .05, z), V(.018, .008, .018), C('#fbf6ec'));
    }
    people(b, 8, r, i => [-.2 + (i % 4) * .13, (i < 4 ? .12 : .32) + (i % 2 ? .075 : -.075)]);
    // magueyes alrededor
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + r() * .3, d = .64 + r() * .14, x = Math.cos(a) * d, z = Math.sin(a) * d; if (inHex(x, z, .86)) agave(b, x, T, z, .9 + r() * .4, r); }
    g.add(mesh(b));
    return g;
  }

  // hacienda pulquera: casco con portal, tinacal largo, chacuaco y magueyal en hileras
  function pulqueraTile(seed = 206) {
    const g = tile(Array(6).fill('grass'), seed, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(seed);
    const W = '#efe2c8', ROJO = '#a8432e';
    // casco con portal de arcos
    b.shape('box', V(-.15, T, -.28), V(.46, .14, .2), C(W));
    b.shape('box', V(-.15, T + .14, -.28), V(.48, .015, .22), C(ROJO));
    for (let i = 0; i < 5; i++) { const x = -.33 + i * .09; b.shape('box', V(x, T, -.175), V(.05, .08, .006), C('#6b4a3a')); b.shape('cyl12', V(x, T + .08, -.174), V(.025, .006, .025), C('#6b4a3a'), { rot: E(Math.PI / 2, 0, 0) }); }
    // capilla con espadaña
    b.shape('box', V(.22, T, -.38), V(.14, .18, .18), C(W));
    b.shape('box', V(.22, T + .18, -.29), V(.12, .1, .02), C(W));
    b.shape('box', V(.22, T + .2, -.278), V(.03, .04, .004), C('#3a2a1e'));
    // tinacal: nave larga con techo de dos aguas, donde fermenta el pulque
    b.shape('box', V(-.1, T, .02), V(.5, .1, .14), C('#e6d6b6'));
    b.gable(-.1, T + .1, .02, .52, .16, .06, C(ROJO), 0);
    for (let i = 0; i < 3; i++) b.shape('cyl12', V(-.3 + i * .07, T, .14), V(.025, .05, .025), C('#8a6a4a'));
    // chacuaco (chimenea de ladrillo)
    b.shape('cyl12', V(.42, T, .02), V(.04, .34, .04), C('#b8643a'));
    b.shape('cyl12', V(.42, T + .34, .02), V(.05, .02, .05), C('#8a4a2a'));
    // burro con barriles
    cow(b, .2, T, .18, .3, r, true);
    for (const s of [-1, 1]) b.shape('cyl12', V(.2 + s * .025, T + .04, .18), V(.012, .03, .012), C('#a0703f'));
    person(b, .26, T, .24, '#fbf6ec', true);
    // magueyal en hileras
    for (let z = .34; z < .8; z += .14) for (let x = -.8; x < .8; x += .15) { const xx = x + (z * 7 % 1) * .07; if (inHex(xx, z, .86)) agave(b, xx, T, z, 1.1 + r() * .3, r); }
    for (let i = 0; i < 6; i++) { const x = -.7 + i * .28, z = -.62; if (inHex(x, z, .86)) agave(b, x, T, z, 1, r); }
    g.add(mesh(b));
    return g;
  }

  // ================= PRO =================


  // Pirámide del Sol: la grande de Teotihuacán, con la calzada al lado y globos aerostáticos al amanecer
  function piramideSol() {
    const g = tile(Array(6).fill('grass'), 211, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(211);
    b.shape('box', V(0, T - .004, -.05), V(.92, .02, .92), C('#cbb894'));
    stepPyramid(b, 0, -.08, .84, 5, .085, '#b49a74', { shrink: .7 });
    // Calzada de los Muertos pasando enfrente, con plataformas chicas
    b.shape('box', V(-.62, T - .002, 0), V(.16, .02, 1.6), C('#d8c8a6'));
    for (const z of [-.45, -.1, .25]) if (inHex(-.62, z, .9)) stepPyramid(b, -.72, z, .14, 2, .03, '#a8906a', { stairs: false, temple: false });
    tourists(b, r, 10, () => { const x = -.6 + (r() - .5) * .12, z = (r() - .5) * 1.2; return inHex(x, z, .84) ? [x, z] : null; });
    tourists(b, r, 4, () => [(r() - .5) * .06, .37 + r() * .08]);
    for (let i = 0; i < 10; i++) { const x = (r() - .5) * 1.6, z = .45 + r() * .35; if (inHex(x, z, .86) && x > -.45) (i % 2 ? nopal : agave)(b, x, T, z, .9, r); }
    for (const [x, z] of [[.62, -.4], [.7, .1], [.5, .5]]) if (inHex(x, z, .9)) parkTree(b, x, z, 1, r);
    g.add(mesh(b));
    // globos aerostáticos: flotan, suben y bajan despacio
    const balloons = [['#e8433a', '#f2c230'], ['#2fa3d9', '#fbf6ec'], ['#4caf50', '#f07a3a']].map(([c1, c2], i) => {
      const gb = new Builder();
      gb.shape('ico1', V(0, .12, 0), V(.09, .11, .09), C(c1));
      gb.shape('cyl12', V(0, .1, 0), V(.092, .035, .092), C(c2));
      gb.shape('cone8', V(0, .025, 0), V(.05, .07, .05), C(c1), { rot: E(Math.PI, 0, 0) });
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bar(gb, V(dx * .014, -.02, dz * .014), V(dx * .03, .03, dz * .03), .003, '#5a4632');
      gb.shape('box', V(0, -.045, 0), V(.035, .028, .035), C('#a0703f'));
      const m = mesh(gb); m.castShadow = true; g.add(m); return m;
    });
    const home = [[.5, .55, -.35], [-.4, .65, .3], [.25, .75, .5]];
    g.userData.update = t => balloons.forEach((m, i) => { const [x, y, z] = home[i]; m.position.set(x + Math.sin(t * .12 + i) * .06, y + Math.sin(t * .4 + i * 2) * .04, z + Math.cos(t * .1 + i) * .05); });
    return g;
  }

  // Pirámide de la Luna: con su plataforma adosada al frente, la plaza con altares y el arranque de la calzada
  function piramideLuna() {
    const g = tile(Array(6).fill('grass'), 212, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(212);
    b.shape('box', V(0, T - .004, -.1), V(.8, .02, .7), C('#cbb894'));
    stepPyramid(b, 0, -.3, .6, 4, .085, '#a8906a', { shrink: .7 });
    stepPyramid(b, 0, .0, .3, 3, .05, '#b49a74', { shrink: .7, temple: false });
    // plaza de la Luna: altares y plataformas de talud-tablero alrededor
    b.shape('box', V(0, T - .002, .3), V(.6, .02, .36), C('#ddd0b0'));
    b.shape('box', V(0, T, .3), V(.1, .03, .1), C('#a8906a'));
    for (const [x, z] of [[-.38, .18], [.38, .18], [-.38, .44], [.38, .44], [-.2, .58], [.2, .58]]) stepPyramid(b, x, z, .14, 2, .035, '#9c8460', { stairs: false, temple: false });
    // la calzada sale hacia el frente
    b.shape('box', V(0, T - .002, .72), V(.2, .02, .3), C('#d8c8a6'));
    tourists(b, r, 12, () => { const x = (r() - .5) * .5, z = .2 + r() * .55; return inHex(x, z, .84) ? [x, z] : null; });
    for (let i = 0; i < 12; i++) { const a = r() * Math.PI * 2, d = .6 + r() * .3, x = Math.cos(a) * d, z = Math.sin(a) * d; if (inHex(x, z, .88) && Math.abs(x) > .45) (i % 3 ? agave : nopal)(b, x, T, z, .9, r); }
    g.add(mesh(b));
    return g;
  }

  // Nevado de Toluca: el cráter con sus picos nevados, la laguna del Sol (grande) y la de la Luna (chica)
  function nevadoToluca() {
    const g = tile(Array(6).fill('grass'), 213, { grass: { top: '#b9a77a', side: '#8f7e58' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(213);
    // fondo del cráter: arena volcánica
    b.shape('cyl12', V(0, T - .004, 0), V(.5, .02, .46), C('#c9b896'));
    // el borde: picos de roca, más altos al sur (el Fraile), con nieve arriba
    // falda de afuera: un anillo bajo de tierra volcánica que sube hacia el borde
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; b.shape('ico1', V(Math.cos(a) * .66, T - .04, Math.sin(a) * .6), V(.24, .12, .2), C('#a8946e'), { rot: E(0, -a, 0) }); }
    const N = 22;
    for (let i = 0; i < N; i++) {
      const a = i / N * Math.PI * 2, x = Math.cos(a) * .58, z = Math.sin(a) * .54;
      const h = .12 + .12 * Math.max(0, -Math.sin(a)) + r() * .06, w = .15 + r() * .05;
      b.shape('cone6', V(x, T, z), V(w, h, w * .8), C(['#7a6e62', '#8a7d6e', '#6e645a'][i % 3]), { rot: E(0, r() * 3, 0) });
      if (h > .17) b.shape('cone6', V(x, T + h * .62, z), V(w * .4, h * .38, w * .32), C('#f6f6f4'), { rot: E(0, r() * 3, 0) });
    }
    // las dos lagunas y el Ombligo entre ellas
    b.shape('cyl12', V(-.14, T + .002, .05), V(.24, .02, .2), C('#4fa6a8'));
    b.shape('cyl12', V(.25, T + .002, -.1), V(.12, .02, .1), C('#6cb8c4'));
    b.shape('ico1', V(.08, T, -.02), V(.08, .06, .07), C('#8a7d6e'));
    // excursionistas en la orilla y zacatón afuera del cráter
    tourists(b, r, 5, () => { const a = r() * Math.PI * 2, x = Math.cos(a) * .4, z = Math.sin(a) * .36; return [x, z]; });
    for (let i = 0; i < 22; i++) { const a = r() * Math.PI * 2, d = .78 + r() * .14, x = Math.cos(a) * d, z = Math.sin(a) * d; if (inHex(x, z, .92)) for (let j = 0; j < 3; j++) b.shape('cone4', V(x + (j - 1) * .014, T, z + (j % 2) * .01), V(.012, .05 + r() * .02, .012), C('#c9b46a'), { rot: E((j - 1) * .4, 0, (j - 1) * .35), sway: .6 }); }
    g.add(mesh(b));
    return g;
  }

  // Cosmovitral de Toluca: la nave de vitrales de colores con el Hombre Sol, y adentro el jardín botánico
  function cosmovitral() {
    const g = tile(Array(6).fill('grass'), 214, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(214);
    const GL = ['#e8433a', '#f2c230', '#2f6fb5', '#4caf50', '#f07a3a', '#9b59b6', '#2fa3d9', '#c8352e'];
    const X = .4, Z = .3, H = .26;
    // jardín adentro: andadores, estanque y plantas (se ve por el techo de cristal)
    b.shape('box', V(0, T - .002, 0), V(X * 2, .02, Z * 2), C('#7fae5a'));
    b.shape('box', V(0, T, 0), V(X * 2, .022, .06), C('#d8cab2'));
    b.shape('cyl12', V(-.15, T, -.12), V(.08, .022, .06), C('#5fb3c8'));
    for (let i = 0; i < 9; i++) { const x = (r() - .5) * .7, z = (r() - .5) * .5; if (Math.abs(z) > .05) parkTree(b, x, z, .6 + r() * .3, r); }
    // muros de vitral: cuadros de colores con su emplomado oscuro
    const panel = (x, y, z, w, h, rotY) => b.shape('box', V(x, y, z), V(w, h, .012), C(GL[Math.floor(r() * GL.length)]).multiplyScalar(.85 + r() * .25), { rot: E(0, rotY, 0) });
    for (const s of [-1, 1]) {
      b.shape('box', V(0, T, s * Z), V(X * 2 + .02, H, .01), C('#2a2a30'));
      for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) panel(-X + .05 + i * .1, T + .01 + j * .085, s * (Z + .008), .088, .075, 0);
      b.shape('box', V(s * X, T, 0), V(.01, H, Z * 2), C('#2a2a30'));
      for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) panel(s * (X + .008), T + .01 + j * .085, -Z + .05 + i * .1, .088, .075, Math.PI / 2);
    }
    // el Hombre Sol: círculo naranja y amarillo al frente
    b.shape('cyl12', V(0, T + .13, Z + .02), V(.1, .01, .1), C('#f2c230'), { rot: E(Math.PI / 2, 0, 0) });
    b.shape('cyl12', V(0, T + .13, Z + .03), V(.065, .01, .065), C('#f07a1a'), { rot: E(Math.PI / 2, 0, 0) });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; b.shape('box', V(Math.cos(a) * .12, T + .13 + Math.sin(a) * .12, Z + .02), V(.03, .012, .008), C('#e8433a'), { rot: E(0, 0, a) }); }
    // techo de cristal: vigas y vidrio claro (deja ver el jardín)
    for (let i = 0; i <= 8; i++) bar(b, V(-X + i * .1, T + H, -Z), V(-X + i * .1, T + H, Z), .006, '#8a8a92');
    b.shape('box', V(0, T + H - .004, 0), V(X * 2, .004, Z * 2), C('#dfeef2'));
    for (const s of [-1, 1]) b.shape('box', V(0, T + H, s * Z), V(X * 2 + .03, .02, .02), C('#cfc8bc'));
    // la plaza de enfrente con fuente y gente
    b.shape('cyl12', V(0, T, .55), V(.09, .03, .09), C('#e6e0d2'));
    b.shape('cyl12', V(0, T + .005, .55), V(.07, .03, .07), C('#7fc8d8'));
    tourists(b, r, 8, () => { const x = (r() - .5) * 1, z = .4 + r() * .3; return inHex(x, z, .84) ? [x, z] : null; });
    for (const [x, z] of [[-.6, .45], [.6, .45], [-.7, -.2], [.7, -.2], [-.4, -.55], [.4, -.55]]) if (inHex(x, z, .9)) parkTree(b, x, z, 1, r);
    g.add(mesh(b));
    return g;
  }

  // Torres de Satélite: cinco prismas triangulares de colores en su camellón, junto al Periférico
  function torresSatelite() {
    const g = tile(Array(6).fill('grass'), 215, { grass: { top: '#9cc07a', side: '#7fa05e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(215);
    // el Periférico con coches
    b.shape('box', V(0, T - .004, .48), V(1.9, .02, .24), C('#8f8a80'));
    b.shape('box', V(0, T + .016, .48), V(1.9, .006, .02), C('#cfc8bc'));
    for (let x = -.8; x < .8; x += .14) for (const z of [.4, .56]) b.shape('box', V(x, T + .017, z), V(.06, .002, .008), C('#f2efe6'));
    for (const [x, z, col] of [[-.45, .41, '#c8352e'], [-.1, .41, '#fbf6ec'], [.3, .55, '#3b6e8f'], [.6, .55, '#f6d36b'], [-.6, .55, '#5aa36a']]) { b.shape('box', V(x, T + .018, z), V(.1, .03, .05), C(col)); b.shape('box', V(x, T + .048, z), V(.05, .022, .045), C('#cfe6ee')); }
    // camellón de concreto y las cinco torres (alturas y colores distintos)
    b.shape('box', V(0, T - .002, -.08), V(.7, .02, .44), C('#e6e0d2'));
    const TW = [[-.22, -.18, .92, '#c8352e', .3], [-.06, 0, .78, '#f2c230', 1.4], [.1, -.2, .7, '#fbf6ec', 2.1], [.24, .02, .58, '#2f6fb5', .8], [-.28, .06, .5, '#f07a3a', 2.6]];
    for (const [x, z, h, col, rot] of TW) {
      b.shape('prism3', V(x, T, z), V(.085, h, .085), C(col), { rot: E(0, rot, 0) });
      for (let y = .1; y < h; y += .12) b.shape('prism3', V(x, T + y, z), V(.088, .01, .088), C(col).multiplyScalar(.9), { rot: E(0, rot, 0) });
    }
    tourists(b, r, 5, () => { const x = (r() - .5) * .6, z = -.25 + r() * .3; return [x, z]; });
    for (let i = 0; i < 12; i++) { const x = (r() - .5) * 1.7, z = -.3 - r() * .5 + (i % 3 ? 0 : .3); if (inHex(x, z, .88) && (Math.abs(x) > .4 || z < -.32)) parkTree(b, x, z, .9 + r() * .3, r); }
    g.add(mesh(b));
    return g;
  }

  // Acueducto del Padre Tembleque: arcos altísimos de cantera sobre la barranca, entre magueyes
  function acueducto() {
    const g = tile(Array(6).fill('grass'), 216, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), ab = new Builder(), r = rnd(216); // ab: los arcos (se giran 60° para verse de lado)
    const ST = '#d8c4a0', ST2 = '#c4ae88';
    // barranca: el arroyo seco y las piedras abajo de los arcos
    b.shape('box', V(0, T - .003, .02), V(.5, .016, 1.4), C('#a8906a'), { rot: E(0, Math.PI / 3 + Math.PI / 2 + .3, 0) });
    b.shape('box', V(0, T - .001, .02), V(.12, .016, 1.4), C('#7fb8c8'), { rot: E(0, Math.PI / 3 + Math.PI / 2 + .3, 0) });
    // arcos: pilares, arcos de medio punto, enjutas y el canal arriba (los arcos quedan huecos)
    const N = 9, L = 1.66, sp = L / N, pw = .05, rr = (sp - pw) / 2, yTop = T + .5, ys = yTop - .06 - rr;
    for (let i = 0; i <= N; i++) {
      const x = -L / 2 + i * sp;
      ab.shape('box', V(x, T, 0), V(pw, ys - T, .07), C(ST));
      ab.shape('box', V(x, T, 0), V(pw + .02, .05, .09), C(ST2));
      ab.shape('box', V(x, ys - .012, 0), V(pw + .01, .012, .075), C(ST2)); // imposta
      // enjuta: el relleno entre dos arcos, de la imposta al canal
      ab.shape('box', V(x, ys + rr * .45, 0), V(pw + rr * .9, yTop - ys - rr * .45, .07), C(ST));
    }
    for (let i = 0; i < N; i++) {
      const cx = -L / 2 + (i + .5) * sp;
      for (let k = 0; k < 6; k++) {
        const a0 = k / 6 * Math.PI, a1 = (k + 1) / 6 * Math.PI;
        bar(ab, V(cx + Math.cos(a0) * rr, ys + Math.sin(a0) * rr, 0), V(cx + Math.cos(a1) * rr, ys + Math.sin(a1) * rr, 0), .022, ST2, .07);
      }
      ab.shape('box', V(cx, ys + rr, 0), V(sp * .4, yTop - ys - rr, .07), C(ST));
    }
    ab.shape('box', V(0, yTop, 0), V(L + .06, .03, .09), C(ST2));
    ab.shape('box', V(0, yTop + .03, 0), V(L, .012, .04), C('#7fb8c8'));
    // magueyes y nopales del llano
    for (let i = 0; i < 26; i++) { const x = (r() - .5) * 1.8, z = (r() - .5) * 1.6; if (inHex(x, z, .88) && Math.abs(-Math.sin(Math.PI / 3) * x + Math.cos(Math.PI / 3) * z) > .12) (i % 4 ? agave : nopal)(b, x, T, z, .9 + r() * .3, r); }
    tourists(b, r, 3, () => [(r() - .5) * .8, .2 + r() * .15]);
    g.add(mesh(b));
    const am = mesh(ab); am.rotation.y = -Math.PI / 3; g.add(am);
    return g;
  }

  // Tepotzotlán: el templo con su fachada labrada, la torre de cantera dorada, cúpula y el atrio con árboles
  function tepotzotlan() {
    const g = tile(Array(6).fill('grass'), 217, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), a = new Builder(), r = rnd(217); // b: templo (va a escala mayor), a: atrio
    const CANT = '#e2c896', CANT2 = '#cfae78', W = '#efe4cc';
    // nave y colegio a un lado
    b.shape('box', V(.05, T, -.3), V(.24, .2, .5), C(W));
    b.gable(.05, T + .2, -.3, .5, .25, .06, C('#c4a070'), Math.PI / 2);
    b.shape('box', V(-.3, T, -.3), V(.3, .14, .34), C(W));
    for (let i = 0; i < 4; i++) b.shape('box', V(-.41 + i * .07, T + .06, -.128), V(.03, .05, .004), C('#5a4a3a'));
    // fachada churrigueresca: tablero dorado con estípites y nichos
    const fz = -.05;
    b.shape('box', V(.05, T, fz), V(.26, .28, .03), C(CANT));
    for (let i = 0; i < 4; i++) { const x = -.06 + i * .073; b.shape('box', V(x, T + .03, fz + .018), V(.016, .22, .012), C(CANT2)); for (let k = 0; k < 4; k++) b.shape('box', V(x, T + .06 + k * .05, fz + .025), V(.026, .012, .008), C('#f2d9a6')); }
    for (const [x, y] of [[.015, .14], [.085, .14], [.05, .2], [.015, .08], [.085, .08]]) b.shape('box', V(x, T + y, fz + .02), V(.022, .035, .006), C('#8a6a4a'));
    b.shape('box', V(.05, T, fz + .018), V(.05, .07, .006), C('#4a3a2e'));
    b.shape('cone4', V(.05, T + .28, fz), V(.13, .06, .015), C(CANT));
    // torre de tres cuerpos, cada uno más fino y labrado
    const tx = .25, tz = -.08;
    b.shape('box', V(tx, T, tz), V(.1, .28, .1), C(W));
    let y = T + .28, w = .1;
    for (let k = 0; k < 3; k++) {
      b.shape('box', V(tx, y, tz), V(w, .09, w), C(CANT));
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) b.shape('box', V(tx + dx * w * .5, y + .02, tz + dz * w * .5), V(dz ? w * .4 : .006, .05, dx ? w * .4 : .006), C('#4a3a2e'));
      b.shape('box', V(tx, y + .09, tz), V(w * 1.1, .012, w * 1.1), C(CANT2));
      y += .1; w *= .82;
    }
    b.shape('ico1', V(tx, y, tz), V(.035, .05, .035), C('#c4a070'));
    b.shape('box', V(tx, y + .05, tz), V(.004, .05, .004), C('#5a4632'));
    // cúpula de azulejo con linternilla
    b.shape('cyl12', V(.05, T + .2, -.45), V(.08, .05, .08), C(W));
    b.shape('ico2', V(.05, T + .25, -.45), V(.08, .08, .08), C('#e8b860'));
    b.shape('cyl12', V(.05, T + .32, -.45), V(.02, .04, .02), C(W));
    // atrio con barda, cruz atrial y árboles
    a.shape('box', V(0, T - .002, .32), V(.9, .02, .6), C('#cfc4ae'));
    for (const [x0, z0, x1, z1] of [[-.45, .02, -.45, .62], [-.45, .62, -.08, .62], [.08, .62, .45, .62], [.45, .62, .45, .02]]) a.shape('box', V((x0 + x1) / 2, T, (z0 + z1) / 2), V(.03, .06, Math.hypot(x1 - x0, z1 - z0)), C(W), { rot: E(0, Math.atan2(x1 - x0, z1 - z0), 0) });
    a.shape('box', V(.05, T, .3), V(.05, .03, .05), C(CANT2));
    a.shape('box', V(.05, T + .03, .3), V(.012, .1, .012), C(CANT2));
    a.shape('box', V(.05, T + .1, .3), V(.05, .012, .012), C(CANT2));
    for (const [x, z] of [[-.3, .2], [-.3, .45], [.35, .2], [.35, .45], [-.15, .5], [.25, .52]]) parkTree(a, x, z, 1, r);
    tourists(a, r, 6, () => [(r() - .5) * .5, .1 + r() * .45]);
    const m = mesh(b); m.scale.setScalar(1.35); m.position.set(0, T - T * 1.35, .05); g.add(m);
    g.add(mesh(a));
    return g;
  }

  // Malinalco: el templo redondo labrado en la roca del cerro, con su techo de zacate, y el pueblo abajo
  function malinalco() {
    const g = tile(Array(6).fill('grass'), 218, { grass: { top: '#8fb46a', side: '#6f9a55' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(218);
    // el cerro: peñas de roca con vegetación
    const R = '#a8907a';
    b.shape('ico2', V(-.12, T - .05, -.25), V(.5, .42, .4), C(R), { jitter: .08, rand: r });
    b.shape('ico1', V(.28, T - .03, -.32), V(.3, .3, .26), C('#9a8470'), { jitter: .1, rand: r });
    b.shape('ico1', V(-.5, T - .02, -.1), V(.26, .22, .26), C('#b09a82'), { jitter: .1, rand: r });
    // terraza tallada y el templo redondo con su techo cónico de zacate
    const tx = -.12, ty = T + .33, tz = -.08;
    b.shape('box', V(tx, ty - .03, tz), V(.3, .04, .2), C('#b8a088'));
    b.shape('cyl12', V(tx, ty, tz), V(.075, .07, .075), C('#c4ae94'));
    b.shape('box', V(tx, ty, tz + .07), V(.03, .05, .012), C('#2a1e18'));
    b.shape('cone8', V(tx, ty + .07, tz), V(.1, .12, .1), C('#d8b86a'));
    for (const s of [-1, 1]) b.shape('ico0', V(tx + s * .06, ty, tz + .09), V(.018, .022, .03), C('#9a8470'));
    // escalinata que sube por la peña
    for (let i = 0; i < 9; i++) b.shape('box', V(tx, T + i * .034, tz + .36 - i * .035), V(.08, .034, .04), C('#c9b49a'));
    // matas y árboles en el cerro
    for (let i = 0; i < 16; i++) { const a = r() * Math.PI * 2, k = .3 + r() * .6, dx = Math.cos(a) * .5 * k, dz = Math.sin(a) * .4 * k, x = -.12 + dx, z = -.25 + dz; if (!inHex(x, z, .86) || Math.hypot(x - tx, z - tz) < .15) continue; const y = T - .05 + .42 * Math.sqrt(Math.max(0, 1 - (dx / .5) ** 2 - (dz / .4) ** 2)); b.shape('oct1', V(x, y - .01, z), V(.06, .035, .06), C(['#5f8f4a', '#6f9f55', '#4f7f42'][i % 3]), { sway: .3 }); }
    // el pueblo abajo: casas de teja y la torre del convento
    const WL = ['#fbf4e6', '#f6d36b', '#e98a5b', '#f4a6b8', '#fbf4e6'];
    for (let i = 0; i < 7; i++) { const x = -.55 + i * .18 + (r() - .5) * .04, z = .45 + (i % 2) * .14; if (inHex(x, z, .84)) house(b, x, T, z, .12, .1, .08, WL[i % WL.length], 0, r); }
    b.shape('box', V(.5, T, .25), V(.08, .26, .08), C('#efe4cc'));
    b.shape('ico1', V(.5, T + .28, .25), V(.035, .04, .035), C('#c8553d'));
    for (const [x, z] of [[.45, .55], [.62, .05], [-.68, .3]]) if (inHex(x, z, .9)) parkTree(b, x, z, 1, r);
    tourists(b, r, 3, () => [tx + (r() - .5) * .04, tz + .38 + r() * .1]);
    g.add(mesh(b));
    return g;
  }

  // Valle de Bravo: la presa con veleros, el pueblo de teja en la orilla, la Peña y un parapente en el cielo
  function valleBravo() {
    const g = tile(['water', 'water', 'water', 'grass', 'grass', 'grass'], 219, { grass: { top: '#8fb46a', side: '#6f9a55' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(219);
    // la orilla: el pueblo blanco con teja, la parroquia y el embarcadero
    for (let i = 0; i < 9; i++) { const x = -.6 + (i % 5) * .14 + (r() - .5) * .03, z = -.25 - Math.floor(i / 5) * .16 - (i % 2) * .04; if (inHex(x, z, .84)) house(b, x, T, z, .12, .1, .09, '#fbf6ec', .5, () => .1); }
    b.shape('box', V(-.2, T, -.55), V(.12, .16, .2), C('#fbf6ec'));
    for (const s of [-1, 1]) { b.shape('box', V(-.2 + s * .04, T, -.44), V(.04, .26, .04), C('#fbf6ec')); b.shape('cone4', V(-.2 + s * .04, T + .26, -.44), V(.03, .05, .03), C('#c8553d')); }
    // la Peña con bosque
    b.shape('ico1', V(.45, T - .02, -.45), V(.2, .32, .18), C('#8a7d6e'), { jitter: .12, rand: r });
    for (let i = 0; i < 8; i++) { const x = .3 + r() * .4, z = -.2 - r() * .5; if (inHex(x, z, .86) && Math.hypot(x - .45, z + .45) > .16) fir(b, x, T, z, .8 + r() * .3, r); }
    // embarcadero de tablas
    bar(b, V(-.35, T * .5, -.08), V(-.25, T * .5, .2), .05, '#a0703f', .015);
    g.add(mesh(b));
    // veleros que dan vueltas por la presa y el parapente que planea
    const boats = ['#fbf6ec', '#f2c230', '#e84a8a'].map((sail, i) => {
      const vb = new Builder();
      vb.shape('box', V(0, 0, 0), V(.03, .02, .09), C(i ? '#fbf6ec' : '#2f6fb5'));
      vb.shape('box', V(0, .02, .005), V(.004, .12, .004), C('#5a4632'));
      vb.shape('cone4', V(0, .03, .015), V(.004, .1, .05), C(sail));
      const m = mesh(vb); g.add(m); return m;
    });
    const pb = new Builder();
    pb.shape('box', V(0, .08, 0), V(.16, .008, .05), C('#e8433a'), { rot: E(0, 0, 0) });
    for (const s of [-1, 1]) bar(pb, V(s * .07, .08, 0), V(0, 0, 0), .002, '#3a3a3a');
    pb.shape('box', V(0, -.03, 0), V(.012, .03, .012), C('#2f6fb5'));
    const pg = mesh(pb); g.add(pg);
    g.userData.update = t => {
      boats.forEach((m, i) => { const a = t * .12 + i * 2.1; m.position.set(.28 + Math.cos(a) * .3, T * .35 + .01, .3 + Math.sin(a) * .22); m.rotation.y = -a; m.rotation.z = Math.sin(t * 1.5 + i) * .05; });
      const a = t * .25; pg.position.set(Math.cos(a) * .4, .6 + Math.sin(t * .5) * .05, Math.sin(a) * .3); pg.rotation.y = -a; pg.rotation.z = .25;
    };
    return g;
  }

  // Templo de Quetzalcóatl (la Ciudadela): talud y tablero, con cabezas de serpiente emplumada
  // y de Tláloc saliendo de los tableros, y las plataformas de la plaza alrededor
  function quetzalcoatl() {
    const g = tile(Array(6).fill('grass'), 220, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(220);
    const ST = '#a8906a', ST2 = '#b8a07a';
    b.shape('box', V(0, T - .004, 0), V(1.1, .02, 1), C('#cbb894'));
    // el templo: seis cuerpos, cada uno con talud (inclinado) y tablero (recto)
    let w = .66, y = T; const z0 = -.12;
    for (let i = 0; i < 6; i++) {
      b.shape('frustum4', V(0, y, z0), V(w, .025, w), C(ST));
      b.shape('box', V(0, y + .025, z0), V(w * .8, .035, w * .8), C(ST2));
      b.shape('box', V(0, y + .06, z0), V(w * .82, .006, w * .82), C('#8a7458'));
      // cabezas en el tablero del frente: serpiente (con colmillos) y Tláloc (anteojeras), alternadas
      const n = Math.max(2, Math.round(w * 8)), zf = z0 + w * .4 + .012;
      for (let k = 0; k < n; k++) {
        const x = -w * .36 + k * (w * .72 / (n - 1)); if (Math.abs(x) < .07) continue;
        if (k % 2) { b.shape('ico1', V(x, y + .043, zf), V(.016, .015, .02), C('#d8d0bc')); b.shape('box', V(x, y + .03, zf + .016), V(.014, .006, .004), C('#fbf6ec')); }
        else { b.shape('box', V(x, y + .03, zf - .004), V(.026, .026, .014), C('#9a8a70')); for (const s of [-1, 1]) b.shape('cyl12', V(x + s * .007, y + .046, zf + .004), V(.006, .004, .006), C('#e8e0cc'), { rot: E(Math.PI / 2, 0, 0) }); }
      }
      y += .061; w *= .84;
    }
    // escalinata al frente con alfardas y una gran cabeza de serpiente a cada lado
    const zb = z0 + .33 + .03, zt = z0 + w * .45;
    bar(b, V(0, T, zb), V(0, y, zt), .13, '#d8c8a6', .02);
    for (const s of [-1, 1]) {
      bar(b, V(s * .075, T, zb), V(s * .075, y, zt), .02, '#8a7458', .03);
      for (let k = 0; k < 4; k++) { const t = (k + .5) / 4; b.shape('ico1', V(s * .085, T + (y - T) * t + .015, zb + (zt - zb) * t + .015), V(.022, .02, .028), C('#e2dac6')); b.shape('box', V(s * .085, T + (y - T) * t + .003, zb + (zt - zb) * t + .04), V(.018, .008, .006), C('#c8352e')); }
    }
    // la plataforma adosada de enfrente (más baja) y las plataformas de la Ciudadela
    stepPyramid(b, 0, .42, .3, 2, .045, ST, { stairs: false, temple: false, shrink: .78 });
    for (const [x, z] of [[-.62, -.3], [-.62, .15], [.62, -.3], [.62, .15], [-.35, -.6], [.35, -.6]]) if (inHex(x, z, .9)) stepPyramid(b, x, z, .18, 2, .04, '#9c8460', { stairs: false, temple: false, shrink: .75 });
    tourists(b, r, 9, () => { const x = (r() - .5) * .9, z = .58 + r() * .2; return inHex(x, z, .84) ? [x, z] : null; });
    g.add(mesh(b));
    return g;
  }

  // Mexicable: el teleférico de Ecatepec sobre el cerro lleno de casas con azoteas pintadas,
  // sus estaciones, torres y cabinas que van y vienen
  function mexicable() {
    const g = tile(Array(6).fill('grass'), 221, { grass: { top: '#c9b48a', side: '#a8946e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(221);
    const WALLC = ['#f4a6b8', '#7fb8e0', '#f6d36b', '#e98a5b', '#b9e0a5', '#fbf4e6', '#c9a7e0', '#e8b4a0'];
    const MURAL = ['#e8433a', '#f2c230', '#2f6fb5', '#4caf50', '#e84a8a', '#f07a3a', '#9b59b6'];
    // el cerro: casas en escalones que suben hacia atrás (-z), cada azotea con su mural
    for (let gx = -.8; gx <= .8; gx += .16) for (let gz = -.7; gz <= .7; gz += .16) {
      const x = gx + (r() - .5) * .03, z = gz + (r() - .5) * .03;
      if (!inHex(x, z, .9)) continue;
      if (Math.abs(-x * .34 + z * .94 + .02) < .09) continue; // debajo del cable queda una calle
      const lift = Math.max(0, (-z + .7) * .05), h = .04 + r() * .04, w = .11 + r() * .03;
      if (lift > .005) b.shape('box', V(x, T, z), V(w + .01, lift, w + .01), C('#b8a68a'));
      b.shape('box', V(x, T + lift, z), V(w, h, w), C(WALLC[Math.floor(r() * WALLC.length)]));
      const m = MURAL[Math.floor(r() * MURAL.length)], m2 = MURAL[Math.floor(r() * MURAL.length)];
      b.shape('box', V(x, T + lift + h, z), V(w * .9, .006, w * .9), C(m));
      b.shape('box', V(x, T + lift + h + .002, z), V(w * .45, .006, w * .45), C(m2), { rot: E(0, .785, 0) });
      if (r() < .25) b.shape('cyl6', V(x + .025, T + lift + h, z - .025), V(.014, .025, .014), C('#2e2e2e'));
    }
    // el cable: de la estación de abajo (+x, +z) a la de arriba (-x, -z), con dos torres
    const A = V(.62, T + .3, .2), B = V(-.62, T + .46, -.22);
    for (const [P, col] of [[A, '#2f6fb5'], [B, '#2f6fb5']]) {
      b.shape('box', V(P.x, T, P.z), V(.18, P.y - T - .02, .16), C('#e6e0d2'));
      b.shape('box', V(P.x, P.y - .02, P.z), V(.22, .03, .2), C(col));
      b.shape('box', V(P.x, T + .02, P.z + .081), V(.14, .03, .004), C('#f07a1a'));
    }
    for (const t of [.33, .66]) { const x = A.x + (B.x - A.x) * t, z = A.z + (B.z - A.z) * t, yy = A.y + (B.y - A.y) * t + .04; bar(b, V(x - .03, T, z), V(x, yy, z), .012, '#f2f2f2'); bar(b, V(x + .03, T, z), V(x, yy, z), .012, '#f2f2f2'); b.shape('box', V(x, yy, z), V(.03, .012, .1), C('#f07a1a'), { rot: E(0, Math.atan2(B.x - A.x, B.z - A.z), 0) }); }
    for (const s of [-1, 1]) { const off = V(-(B.z - A.z), 0, B.x - A.x).normalize().multiplyScalar(s * .035); bar(b, A.clone().add(off).setY(A.y + .015), B.clone().add(off).setY(B.y + .015), .003, '#3a3a3a'); }
    g.add(mesh(b));
    // cabinas rojas que suben por un cable y bajan por el otro
    const cabs = [];
    for (let i = 0; i < 6; i++) {
      const cb = new Builder();
      cb.shape('box', V(0, -.06, 0), V(.035, .04, .035), C('#c8352e'));
      cb.shape('box', V(0, -.045, 0), V(.037, .014, .037), C('#cfe6ee'));
      cb.shape('box', V(0, -.02, 0), V(.004, .035, .004), C('#3a3a3a'));
      const m = mesh(cb); g.add(m); cabs.push(m);
    }
    const perp = V(-(B.z - A.z), 0, B.x - A.x).normalize().multiplyScalar(.035);
    g.userData.update = t => cabs.forEach((m, i) => {
      const up = i % 2, k = ((t * .05 + i / 6) % 1), u = up ? k : 1 - k;
      m.position.lerpVectors(A, B, u).add(perp.clone().multiplyScalar(up ? 1 : -1)); m.position.y += .015;
      m.rotation.y = Math.atan2(B.x - A.x, B.z - A.z);
    });
    return g;
  }

  // Santuario de Chalma: el templo al fondo de la barranca, entre paredes de roca,
  // el río y el ahuehuete con listones de colores, con peregrinos y puestos
  function chalma() {
    const g = tile(Array(6).fill('grass'), 222, { grass: { top: '#9cc07a', side: '#7fa05e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(222);
    const W = '#f2e2b8', CANT = '#d9b878';
    // paredes de la barranca atrás (-z) y a los lados
    for (let i = 0; i < 9; i++) { const a = Math.PI + .25 + i / 8 * (Math.PI - .5), x = Math.cos(a) * .72, z = Math.sin(a) * .62 - .05; b.shape('ico1', V(x, T - .03, z), V(.24, .38 + r() * .18, .2), C(['#9a8470', '#8a7662', '#a8907a'][i % 3]), { jitter: .12, rand: r }); b.shape('oct1', V(x * .95, T + .3 + r() * .1, z * .95), V(.1, .05, .08), C('#5f8f4a'), { sway: .2 }); }
    // el templo: nave, fachada con dos torres, cúpula de azulejo amarillo y verde
    const tz = -.15;
    b.shape('box', V(0, T, tz - .14), V(.2, .18, .3), C(W));
    b.gable(0, T + .18, tz - .14, .3, .21, .06, C('#c8553d'), Math.PI / 2);
    b.shape('box', V(0, T, tz + .02), V(.28, .22, .04), C(CANT));
    b.shape('box', V(0, T, tz + .042), V(.06, .09, .006), C('#4a3a2e'));
    b.shape('cyl12', V(0, T + .13, tz + .042), V(.025, .006, .025), C('#4a3a2e'), { rot: E(Math.PI / 2, 0, 0) });
    for (const s of [-1, 1]) {
      b.shape('box', V(s * .12, T, tz + .01), V(.07, .3, .07), C(W));
      b.shape('box', V(s * .12, T + .3, tz + .01), V(.06, .07, .06), C(CANT));
      b.shape('box', V(s * .12, T + .31, tz + .042), V(.02, .04, .004), C('#3a2a1e'));
      b.shape('ico1', V(s * .12, T + .38, tz + .01), V(.03, .04, .03), C('#f2c230'));
    }
    b.shape('cyl12', V(0, T + .2, tz - .2), V(.07, .05, .07), C(W));
    b.shape('ico2', V(0, T + .25, tz - .2), V(.07, .08, .07), C('#f2c230'));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; bar(b, V(Math.cos(a) * .07, T + .25, tz - .2 + Math.sin(a) * .07), V(0, T + .33, tz - .2), .008, '#3a8f6a'); }
    // atrio y el río que pasa enfrente
    b.shape('box', V(0, T - .002, .18), V(.6, .02, .3), C('#e6dcc6'));
    b.shape('box', V(0, T - .002, .46), V(1.36, .018, .12), C('#5fb3c8'), { rot: E(0, -.12, 0) });
    b.shape('box', V(-.2, T, .46), V(.1, .03, .16), C('#cfc4ae'), { rot: E(0, -.12, 0) });
    // el ahuehuete gigante con listones
    const ax = .5, az = .2;
    b.shape('trunk', V(ax, T, az), V(.06, .2, .06), C('#5a4430'));
    for (let i = 0; i < 4; i++) b.shape('oct1', V(ax + (r() - .5) * .14, T + .26 + r() * .08, az + (r() - .5) * .12), V(.13, .1, .12), C(['#4f7f42', '#5f8f4a', '#3f6f3a'][i % 3]), { sway: .4 });
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; b.shape('box', V(ax + Math.cos(a) * .065, T + .1, az + Math.sin(a) * .065), V(.006, .08, .006), C(['#e8433a', '#f2c230', '#2fa3d9', '#e84a8a', '#4caf50'][i % 5]), { sway: .9 }); }
    // peregrinos con estandarte y puestos de veladoras
    tourists(b, r, 12, () => { const x = (r() - .5) * .55, z = .08 + r() * .26; return [x, z]; });
    b.shape('box', V(-.12, T, .3), V(.004, .14, .004), C('#5a4632')); b.shape('box', V(-.12, T + .1, .3), V(.004, .05, .04), C('#2f6fb5'), { sway: .5 });
    for (const [x, z, col] of [[-.42, .1, '#e84a8a'], [-.42, .26, '#f2c230'], [.28, .55, '#2fa3d9']]) if (inHex(x, z, .86)) { b.shape('box', V(x, T, z), V(.1, .045, .07), C('#a0703f')); b.shape('box', V(x, T + .12, z), V(.13, .006, .1), C(col)); for (const d of [-.05, .05]) b.shape('box', V(x + d, T, z - .03), V(.006, .12, .006), C('#8a6a4a')); }
    g.add(mesh(b));
    return g;
  }

  // Convento de Acolman: iglesia-fortaleza con almenas, fachada plateresca, espadaña,
  // capilla abierta, la cruz atrial y pirules
  function acolman() {
    const g = tile(Array(6).fill('grass'), 223, DRY, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(223);
    const W = '#e6d8bc', CANT = '#cdb48a', ALM = '#d8c8a8';
    const merlons = (x, y, z, len, alongX) => { for (let t = -len / 2 + .02; t < len / 2; t += .045) b.shape('box', V(x + (alongX ? t : 0), y, z + (alongX ? 0 : t)), V(.02, .025, .02), C(ALM)); };
    // la iglesia: nave alta y lisa con almenas
    b.shape('box', V(-.15, T, -.25), V(.22, .26, .52), C(W));
    merlons(-.26, T + .26, -.25, .5, false); merlons(-.04, T + .26, -.25, .5, false);
    for (let i = 0; i < 4; i++) b.shape('box', V(-.035, T + .04, -.45 + i * .12), V(.016, .22, .04), C(CANT));
    // fachada plateresca: portada labrada con columnas, ventana coral y frontón
    const fz = .01;
    b.shape('box', V(-.15, T, fz), V(.24, .3, .02), C(W));
    b.shape('box', V(-.15, T, fz + .012), V(.13, .17, .008), C(CANT));
    b.shape('box', V(-.15, T, fz + .018), V(.05, .085, .006), C('#4a3a2e'));
    b.shape('cyl12', V(-.15, T + .085, fz + .018), V(.025, .006, .025), C('#4a3a2e'), { rot: E(Math.PI / 2, 0, 0) });
    for (const s of [-1, 1]) for (const dx of [.04, .055]) b.shape('cyl12', V(-.15 + s * dx, T, fz + .02), V(.006, .15, .006), C('#efe4cc'));
    for (let k = 0; k < 6; k++) b.shape('box', V(-.21 + k * .024, T + .155, fz + .02), V(.014, .012, .005), C('#efe4cc'));
    b.shape('box', V(-.15, T + .21, fz + .014), V(.035, .035, .006), C('#5a4a3a'));
    // espadaña con campanas al lado
    b.shape('box', V(.0, T, fz - .02), V(.07, .32, .04), C(W));
    b.shape('box', V(.0, T + .32, fz - .02), V(.05, .06, .04), C(W));
    for (const y of [.25, .34]) b.shape('box', V(.0, T + y, fz + .001), V(.022, .035, .005), C('#3a2a1e'));
    // convento con claustro y la capilla abierta
    b.shape('box', V(.22, T, -.3), V(.34, .14, .36), C(W));
    merlons(.22, T + .14, -.12, .32, true); merlons(.39, T + .14, -.3, .34, false);
    b.shape('box', V(.22, T + .14, -.3), V(.14, .006, .14), C('#8fbf6a'));
    b.shape('box', V(.14, T, -.1), V(.16, .1, .06), C(W));
    for (let i = 0; i < 3; i++) b.shape('box', V(.09 + i * .05, T, -.068), V(.03, .07, .006), C('#5a4a3a'));
    // atrio con barda almenada, la cruz atrial y pirules
    b.shape('box', V(0, T - .002, .35), V(1.1, .02, .56), C('#d8ccb2'));
    for (const [x0, z0, x1, z1] of [[-.55, .08, -.55, .62], [-.55, .62, -.08, .62], [.08, .62, .55, .62], [.55, .62, .55, .08]]) { const L = Math.hypot(x1 - x0, z1 - z0), rot = E(0, Math.atan2(x1 - x0, z1 - z0), 0); b.shape('box', V((x0 + x1) / 2, T, (z0 + z1) / 2), V(.03, .06, L), C(W), { rot }); merlons((x0 + x1) / 2, T + .06, (z0 + z1) / 2, L, z0 === z1); }
    b.shape('box', V(-.15, T, .36), V(.07, .05, .07), C(CANT));
    b.shape('box', V(-.15, T + .05, .36), V(.02, .16, .02), C('#bfae8a'));
    b.shape('box', V(-.15, T + .16, .36), V(.08, .02, .02), C('#bfae8a'));
    for (const [x, z] of [[.3, .3], [.35, .5], [-.4, .5], [.62, -.15], [-.6, -.3]]) if (inHex(x, z, .9)) { b.shape('trunk', V(x, T, z), V(.016, .08, .016), C('#6e5640')); for (let k = 0; k < 3; k++) b.shape('oct1', V(x + (k - 1) * .04, T + .11 - Math.abs(k - 1) * .02, z), V(.06, .05, .06), C('#7a9f5a'), { sway: .8 }); }
    for (let i = 0; i < 6; i++) { const x = -.75 + i * .1, z = .0 + (i % 2) * .1; if (inHex(x, z, .86)) agave(b, x, T, z, .9, r); }
    tourists(b, r, 5, () => [-.3 + r() * .5, .2 + r() * .3]);
    g.add(mesh(b));
    return g;
  }

  // Iztaccíhuatl, la Mujer Dormida: la sierra nevada con cabeza, pecho, rodillas y pies,
  // bosque de oyamel en las faldas y el pastizal alpino
  function iztaccihuatl() {
    const g = tile(Array(6).fill('grass'), 224, { grass: { top: '#a8b47a', side: '#86925e' } }, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(224);
    // de la cabeza (+x) a los pies (-x): [x, alto, ancho]
    const BODY = [[.55, .3, .2], [.32, .42, .28], [.05, .5, .34], [-.25, .4, .28], [-.5, .32, .22]];
    const zc = -.18;
    b.shape('ico2', V(0, T - .06, zc), V(.85, .22, .42), C('#8a7d6e'), { jitter: .05, rand: r });
    for (const [x, h, w] of BODY) {
      b.shape('ico2', V(x, T, zc), V(w * 1.25, h, w * .85), C('#7a6e62'), { jitter: .06, rand: r });
      b.shape('ico1', V(x, T + h * .62, zc), V(w * .8, h * .4, w * .55), C('#f4f4f2'), { jitter: .08, rand: r });
      for (const s of [-1, 1]) b.shape('ico0', V(x + (r() - .5) * w * .6, T + h * .45, zc + s * w * .45), V(w * .28, h * .25, w * .2), C('#e8ecee'), { rot: E(r(), r(), r()) });
    }
    // bosque de oyamel en la falda del frente y zacatón
    for (let i = 0; i < 26; i++) { const x = (r() - .5) * 1.6, z = .15 + r() * .5; if (inHex(x, z, .86)) fir(b, x, T, z, .7 + r() * .3, r); }
    for (let i = 0; i < 16; i++) { const x = (r() - .5) * 1.6, z = -.55 - r() * .2; if (inHex(x, z, .9)) for (let j = 0; j < 3; j++) b.shape('cone4', V(x + (j - 1) * .014, T, z + (j % 2) * .01), V(.012, .05, .012), C('#c9b46a'), { rot: E((j - 1) * .4, 0, (j - 1) * .35), sway: .6 }); }
    // excursionistas en la vereda
    b.shape('box', V(.1, T - .002, .12), V(.9, .012, .03), C('#c9b48a'), { rot: E(0, .1, 0) });
    tourists(b, r, 4, () => [-.3 + r() * .6, .12]);
    g.add(mesh(b));
    return g;
  }

  // Balneario de Ixtapan de la Sal: albercas turquesa de agua termal, toboganes de colores,
  // palapas, sombrillas y bañistas
  function ixtapan() {
    const g = tile(Array(6).fill('grass'), 225, PAVE, { hasBuilding: true, bare: true });
    const b = new Builder(), r = rnd(225);
    const POOL = '#4fc3d0';
    const pool = (x, z, w, d, rot = 0) => { b.shape('box', V(x, T - .004, z), V(w + .04, .026, d + .04), C('#e6f2f2'), { rot: E(0, rot, 0) }); b.shape('box', V(x, T - .002, z), V(w, .026, d), C(POOL), { rot: E(0, rot, 0) }); };
    pool(-.2, .15, .6, .34); pool(.35, .35, .3, .22); pool(.3, -.2, .26, .26, .3);
    // bañistas: cabecitas en el agua
    for (let i = 0; i < 14; i++) { const x = -.45 + r() * .5, z = .02 + r() * .26; b.shape('oct1', V(x, T + .028, z), V(.012, .012, .012), C('#c68a5a')); }
    // torre de toboganes con tres resbaladillas que bajan en curva a la alberca
    const tx = -.42, tz = -.35, TH = .34;
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.shape('box', V(tx + dx * .04, T, tz + dz * .04), V(.014, TH, .014), C('#f2f2f2'));
    b.shape('box', V(tx, T + TH, tz), V(.12, .015, .12), C('#2f6fb5'));
    b.shape('cone4', V(tx, T + TH + .015, tz), V(.1, .06, .1), C('#e8433a'));
    [['#f2c230', .2], ['#e84a8a', -.15], ['#4caf50', .55]].forEach(([col, a0]) => {
      let P = V(tx, T + TH, tz);
      for (let k = 1; k <= 6; k++) { const t = k / 6, a = a0 + t * 1.4, rad = .06 + t * .32; const Q = V(tx + Math.cos(a) * rad, T + TH * (1 - t) + .02, tz + Math.sin(a) * rad); bar(b, P, Q, .03, col, .012); P = Q; }
    });
    // palapas, camastros y sombrillas
    for (const [x, z] of [[.6, -.05], [.62, .2]]) if (inHex(x, z, .88)) { b.shape('cyl6', V(x, T, z), V(.008, .12, .008), C('#8a6a4a')); b.shape('cone8', V(x, T + .1, z), V(.11, .07, .11), C('#d8b86a')); }
    for (let i = 0; i < 6; i++) { const x = -.5 + i * .14, z = .44; if (!inHex(x, z, .86)) continue; b.shape('box', V(x, T, z), V(.05, .015, .1), C('#fbf6ec')); if (i % 2) { b.shape('cyl6', V(x + .04, T, z), V(.004, .1, .004), C('#5a4632')); b.shape('cone8', V(x + .04, T + .09, z), V(.06, .025, .06), C(['#e84a8a', '#2fa3d9', '#f2c230'][i % 3])); } }
    tourists(b, r, 6, () => { const x = (r() - .5) * 1.2, z = .52 + r() * .15; return inHex(x, z, .84) ? [x, z] : null; });
    for (const [x, z] of [[.05, -.55], [.6, -.45], [-.75, .05], [-.05, -.3]]) if (inHex(x, z, .9)) palm(b, x, T, z, .9, r, false);
    g.add(mesh(b));
    return g;
  }

  return { floresTile, truchasTile, llanoTile, barroTile, barbacoaTile, pulqueraTile, piramideSol, piramideLuna, nevadoToluca, cosmovitral, torresSatelite, acueducto, tepotzotlan, malinalco, valleBravo, quetzalcoatl, mexicable, chalma, acolman, iztaccihuatl, ixtapan };
}
