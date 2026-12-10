// El mundo 3D: escena, cámara, losetas, vista previa, marcas, partículas y vida (pájaros, barcos, nubes).
// No sabe de reglas: island.js le dice qué poner y él lo anima.
import * as THREE from '../vendor/three.module.min.js';
import { DIRS, key, rotateEdges, EVOLUTIONS, evosBy } from './engine.js';
import { createInk } from './ink.js';
import { buildTile, buildTileOrganic, buildBuilding, makeLandMaterial, makeWaterMaterial, hexToWorld, worldToHex, corner, setGround } from './models.js';
import { paintObject } from './estaciones.js';

const ease = {
  outBack: k => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2,
  outElastic: k => k === 0 || k === 1 ? k : 2 ** (-8 * k) * Math.sin((k * 9 - .75) * 2.1) + 1,
  out: k => 1 - (1 - k) ** 3,
  in: k => k * k,
};

export function createWorld(container, style) {
  // ---------- motor de dibujo ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: !style.sea });
  // Calidad por escalones: resolución y tamaño de sombra. Si la compu no aguanta ~45 cuadros por segundo,
  // baja sola (nunca sube, para no parpadear).
  // style.pixel = N: se dibuja a 1/N de resolución y se agranda sin suavizar (pixel art)
  const PR = style.pixel ? [1 / style.pixel] : [Math.min(2, devicePixelRatio), Math.min(1.6, devicePixelRatio), Math.min(1.3, devicePixelRatio), 1];
  const quality = { level: 0 };
  renderer.setPixelRatio(PR[quality.level]);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = style.exposure;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.info.autoReset = false; // contamos el cuadro completo (con la tinta son varias pasadas)
  container.prepend(renderer.domElement);
  if (style.pixel) renderer.domElement.style.imageRendering = 'pixelated';

  const scene = new THREE.Scene();
  if (style.sea) scene.background = new THREE.Color(style.bg);
  else container.classList.add('paper');
  if (style.fog) scene.fog = new THREE.Fog(...style.fog);
  else scene.fog = new THREE.Fog(style.sea.deep, 30, 70);
  const fog0 = [scene.fog.near, scene.fog.far];
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 200);
  const uniforms = { uTime: { value: 0 }, uNight: { value: 0 } };
  const mats = { land: makeLandMaterial(style, uniforms), water: makeWaterMaterial(style, uniforms) };
  const ghostMats = { land: makeLandMaterial(style, uniforms, { transparent: true, opacity: .82 }), water: makeWaterMaterial(style, uniforms) };
  ghostMats.water.opacity = .6;

  // ---------- luz ----------
  const hemi = new THREE.HemisphereLight(style.hemi[0], style.hemi[1], style.hemi[2]);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(style.sun.color, style.sun.intensity);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(quality.level >= 2 ? 1024 : 2048);
  sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  sun.shadow.radius = style.flat ? 3 : 6;
  scene.add(sun, sun.target);

  // ---------- hora: día, atardecer y noche (solo dibujo) ----------
  // hora = { dusk 0-1, night 0-1 }; la luz va llegando poco a poco a la que se pidió (setHora)
  const HORA = {
    dusk: { sun: '#ffa868', sunK: .85, sky: '#ffd6b4', gnd: '#9a6a5a', hemiK: .9, fog: '#f0c8a6', water: '#5fb0d0' },
    night: { sun: '#9db5ea', sunK: .3, sky: '#7486bd', gnd: '#2a2638', hemiK: .5, fog: '#25304b', water: '#2c6690' },
  };
  const day = { sun: new THREE.Color(style.sun.color), sky: new THREE.Color(style.hemi[0]), gnd: new THREE.Color(style.hemi[1]), fog: scene.fog.color.clone(), water: new THREE.Color(style.water?.color || '#4cc3e8') };
  const hora = { dusk: 0, night: 0 }, horaGo = { dusk: 0, night: 0 };
  let groundShadow = null; // sombra de la isla sobre el papel: cambia con la hora (café de día; de noche, azul oscuro y suave)
  let horaKey = '';
  // cielo de papel detrás de la isla (atardecer y noche, con estrellitas)
  let sky = null;
  if (!style.sea) { sky = document.createElement('div'); sky.className = 'sky'; sky.innerHTML = '<i class="dusk"></i><i class="night"></i>'; container.prepend(sky); }
  const mixC = (a, b, c, d, n) => a.clone().lerp(new THREE.Color(b), d).lerp(new THREE.Color(c), n);
  function applyHora() {
    const d = hora.dusk * (1 - hora.night), n = hora.night, k = d.toFixed(3) + n.toFixed(3);
    if (k === horaKey) return; horaKey = k;
    sun.color.copy(mixC(day.sun, HORA.dusk.sun, HORA.night.sun, d, n));
    sun.intensity = style.sun.intensity * (1 + (HORA.dusk.sunK - 1) * d) * (1 + (HORA.night.sunK - 1) * n);
    hemi.color.copy(mixC(day.sky, HORA.dusk.sky, HORA.night.sky, d, n));
    hemi.groundColor.copy(mixC(day.gnd, HORA.dusk.gnd, HORA.night.gnd, d, n));
    hemi.intensity = style.hemi[2] * (1 + (HORA.dusk.hemiK - 1) * d) * (1 + (HORA.night.hemiK - 1) * n);
    scene.fog.color.copy(mixC(day.fog, HORA.dusk.fog, HORA.night.fog, d, n));
    mats.water.color.copy(mixC(day.water, HORA.dusk.water, HORA.night.water, d, n));
    uniforms.uNight.value = n;
    markFill.color.copy(mixC(new THREE.Color(style.sea ? style.sea.shallow : '#d9cbb0'), '#d9a98c', '#3c4668', d, n));
    markLine.color.copy(mixC(new THREE.Color(style.ring), '#b9806a', '#7684b0', d, n));
    if (groundShadow) { groundShadow.color.copy(mixC(new THREE.Color(style.ground.shadowColor || '#5a4320'), '#8a4a3a', '#05070f', d, n)); groundShadow.opacity = style.ground.shadow * (1 - .15 * d) * (1 - .45 * n); }
    if (sky) { sky.children[0].style.opacity = d; sky.children[1].style.opacity = n; }
  }
  // h = { dusk, night } o un nombre: 'dia' | 'atardecer' | 'noche'; now = sin transición
  function setHora(h, now = false) {
    if (typeof h === 'string') h = { dia: { dusk: 0, night: 0 }, atardecer: { dusk: 1, night: 0 }, noche: { dusk: 1, night: 1 } }[h] || { dusk: 0, night: 0 };
    Object.assign(horaGo, h); if (now) { Object.assign(hora, h); applyHora(); }
    meter.lastActive = time;
  }

  // ---------- mar o piso ----------
  let sea = null;
  if (style.sea) {
    sea = new THREE.Mesh(new THREE.CircleGeometry(120, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      uniforms: { uTime: uniforms.uTime, uDeep: { value: new THREE.Color(style.sea.deep) }, uMid: { value: new THREE.Color(style.sea.mid) }, uC: { value: new THREE.Vector2() }, uR: { value: 3 } },
      vertexShader: 'varying vec3 vWP; void main(){ vec4 wp = modelMatrix * vec4(position,1.); vWP = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
      fragmentShader: `uniform float uTime; uniform vec3 uDeep, uMid; uniform vec2 uC; uniform float uR; varying vec3 vWP;
        void main(){
          float d = length(vWP.xz - uC);
          vec3 col = mix(uMid, uDeep, smoothstep(uR * .5, uR * .5 + 16., d));
          float w = sin(vWP.x * 1.3 + uTime * .7) * sin(vWP.z * 1.1 - uTime * .6) + .5 * sin((vWP.x - vWP.z) * 2.3 + uTime * 1.1);
          col += smoothstep(1.15, 1.45, w) * .03;
          float sp = sin(vWP.x * 7. + uTime * 2.) * sin(vWP.z * 6.3 - uTime * 1.7);
          col += smoothstep(.975, 1., sp) * .35 * (1. - smoothstep(4., 22., d));
          gl_FragColor = vec4(col, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    sea.position.y = style.sea.y;
    scene.add(sea);
  } else {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: style.ground.shadow, color: style.ground.shadowColor || '#5a4320' }));
    groundShadow = ground.material;
    ground.position.y = -style.depth; ground.receiveShadow = true;
    scene.add(ground);
  }
  const baseY = style.sea ? style.sea.y : -style.depth;

  // ---------- losetas ----------
  const tiles = new Map(); // key → { group, land, water, foam, edges0, rot, building }
  const world = new THREE.Group(); scene.add(world);
  const foamMat = new THREE.MeshBasicMaterial({ color: style.sea ? style.sea.foam : '#ffffff', transparent: true, opacity: .75, depthWrite: false });
  const foamGeo = new THREE.RingGeometry(style.gap * .99, style.gap + .07, 6, 1).rotateX(-Math.PI / 2);

  // Estaciones: cada loseta puesta se pinta según la estación de su lugar (estaciones.js)
  // seasonAt(q, r) → estación de esa celda (la del motor: game.seasonAt); cada loseta toma la suya al dibujarse
  let seasonAt = null, seasonOpts = {};
  const seasonFor = (q, r) => seasonAt ? seasonAt(q, r) : null;
  // estación de las 6 vecinas, en el orden propio (girado) de la loseta: para mezclar el color cerca de cada orilla
  function neighborSeasons(q, r, rot) {
    if (!seasonAt) return null;
    const w = DIRS.map(([dq, dr]) => seasonFor(q + dq, r + dr));
    return w.map((_, kl) => w[(kl + rot) % 6]);
  }
  // lo que necesita una loseta para pintar su estación: la suya, las vecinas y dónde está en el mundo
  const seasonInfo = (q, r, rot) => { const { x, z } = hexToWorld(q, r); return { season: seasonFor(q, r), nbs: neighborSeasons(q, r, rot), wx: x, wz: z, wr: -rot * Math.PI / 3, gap: style.gap, snow: seasonOpts.snow }; };
  function setSeason(at, opts = {}) {
    seasonAt = at; seasonOpts = opts;
    for (const rec of tiles.values()) {
      if (rec.t.part) continue;
      Object.assign(rec.t, seasonInfo(rec.q, rec.r, rec.rot));
      // rincón o joya: se vuelve a pintar (sus árboles, techos y piso están marcados); loseta: se redibuja
      if (rec.t.make) paintObject(rec.lm, rec.t.season, rec.t.snow); else rebuildTile(rec);
      if (rec.building?.isObject3D) paintObject(rec.building, rec.t.season, rec.t.snow); // oficio: techos y arbolitos
    }
    ghost.edgesId = null;
    meter.lastActive = time;
  }
  function tileMeshes(t, group, matSet, hasBuilding) {
    // rincón: la loseta es su propio modelo (calle, tianguis…), hecho con make()
    if (t.make) { const g = t.make(t.nbMake); g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); if (t.season) paintObject(g, t.season, t.snow); group.add(g); return { lm: g, wm: null }; }
    const { land, water } = buildTile(t, style, { hasBuilding });
    const lm = new THREE.Mesh(land, matSet.land); lm.castShadow = true; lm.receiveShadow = true; group.add(lm);
    let wm = null;
    if (water) { wm = new THREE.Mesh(water, matSet.water); wm.receiveShadow = true; group.add(wm); }
    return { lm, wm };
  }

  // Lo que cada vecina tiene de frente, en el marco propio (girado) de la loseta.
  function neighborEdges(q, r, rot) {
    const world = DIRS.map(([dq, dr], k) => {
      const n = tiles.get(key(q + dq, r + dr));
      // pieza grande (o parte de ella): sus tramos cuentan como orillas (la franja de mezcla sale igual que entre losetas)
      const e = n ? rotateEdges(n.t.edges, n.rot)[(k + 3) % 6] : null;
      return e && e !== 'x' ? e : null;
    });
    return world.map((_, kl) => world[(kl + rot) % 6]);
  }
  // Rincones conectables: qué rincón tiene cada vecina de frente, en el marco propio (girado) de la loseta.
  // make.model dice qué pieza es; el rincón decide con eso hacia dónde van sus calles.
  function neighborMakes(q, r, rot) {
    // una parte de pieza grande cuenta como su ancla (la calle sigue hasta un rincón grande de calle)
    const world = DIRS.map(([dq, dr]) => { const n = tiles.get(key(q + dq, r + dr)); return (n?.t.part ? tiles.get(n.t.part)?.t.make : n?.t.make) || null; });
    return world.map((_, kl) => world[(kl + rot) % 6]);
  }
  const makesKey = nb => nb.map(m => m?.model || '').join();
  // Tamaño de los especiales sobre la loseta (proporción contra los árboles y la ciudad)
  const BLD_SCALE = 1.3;
  // Redibuja una loseta ya puesta (cuando cambian sus vecinas o le ponen edificio).
  function rebuildTile(rec) {
    if (rec.t.make) {
      // rincón: se redibuja solo si cambió qué rincones tiene alrededor (sus calles se conectan con ellos)
      const nb = neighborMakes(rec.q, rec.r, rec.rot);
      if (makesKey(nb) === makesKey(rec.t.nbMake || [])) return;
      rec.t.nbMake = nb;
      rec.inner.remove(rec.lm);
      rec.lm.traverse(o => { if (o.isMesh) o.geometry.dispose(); });
      rec.lm = tileMeshes(rec.t, rec.inner, mats, false).lm;
      return;
    }
    rec.inner.remove(rec.lm); rec.lm.geometry.dispose();
    if (rec.wm) { rec.inner.remove(rec.wm); rec.wm.geometry.dispose(); }
    if (style.organic) rec.t.nb = neighborEdges(rec.q, rec.r, rec.rot);
    const { lm, wm } = tileMeshes(rec.t, rec.inner, mats, !!rec.building);
    rec.lm = lm; rec.wm = wm;
  }

  const tweens = [];
  const tween = (dur, fn, done) => tweens.push({ t: 0, dur, fn, done });
  // Piezas grandes: su orilla toma el terreno de sus vecinas; make.sig() dice qué tiene alrededor y, si cambió,
  // se redibuja (pocas por isla: se revisan todas).
  function refreshMulti() {
    for (const rec of tiles.values()) {
      const m = rec.t.make; if (!m?.multi) continue;
      const sig = m.sig?.() || ''; if (sig === rec.sig) continue;
      rec.sig = sig; rec.inner.remove(rec.lm); rec.lm.traverse(o => { if (o.isMesh) o.geometry.dispose(); });
      rec.lm = tileMeshes(rec.t, rec.inner, mats, false).lm;
    }
  }
  // celda ocupada por una pieza grande que no es su ancla: no se dibuja nada (la dibuja el ancla)
  function addPart(q, r, anchorKey, edges = Array(6).fill('x')) {
    const group = new THREE.Group(); const { x, z } = hexToWorld(q, r); group.position.set(x, 0, z);
    const inner = new THREE.Group(); group.add(inner); world.add(group);
    const rec = { q, r, group, inner, lm: new THREE.Group(), wm: null, foam: null, t: { edges, part: anchorKey }, rot: 0, building: null };
    tiles.set(key(q, r), rec);
    DIRS.forEach(([dq, dr]) => { const n = tiles.get(key(q + dq, r + dr)); if (n && !n.t.part && !n.t.make?.multi && (style.organic || n.t.make)) rebuildTile(n); });
    refreshMulti();
    return rec;
  }

  function addTile({ q, r, id, seed, edges0, rot, make, river, fixed, sierra, look, alt, smoke, crater }, animate = true) {
    const group = new THREE.Group();
    const { x, z } = hexToWorld(q, r);
    group.position.set(x, 0, z);
    const inner = new THREE.Group(); inner.rotation.y = -rot * Math.PI / 3; group.add(inner);
    const t = { id, seed, edges: edges0, make, river, peak: fixed, sierra, upgrade: look, alt, smoke, crater, nb: style.organic ? neighborEdges(q, r, rot) : null, nbMake: make ? neighborMakes(q, r, rot) : null,
      ...seasonInfo(q, r, rot) };
    const { lm, wm } = tileMeshes(t, inner, mats, false);
    let foam = null;
    if (style.sea) { foam = new THREE.Mesh(foamGeo, foamMat); foam.position.y = baseY - group.position.y + .01; group.add(foam); }
    world.add(group);
    const rec = { q, r, group, inner, lm, wm, foam, t, rot, building: null, sig: make?.multi ? make.sig?.() || '' : undefined };
    tiles.set(key(q, r), rec);
    // pieza grande: los rincones junto a sus partes (puestas antes que el ancla) se redibujan para conectar sus calles
    if (make?.multi) for (const p of tiles.values()) if (p.t.part === key(q, r)) DIRS.forEach(([dq, dr]) => { const n = tiles.get(key(p.q + dq, p.r + dr)); if (n?.t.make && !n.t.make.multi && !n.t.part) rebuildTile(n); });
    // las vecinas se redibujan para que sus orillas embonen con la nueva
    // (y los rincones vecinos, para que sus calles se conecten)
    DIRS.forEach(([dq, dr]) => { const n = tiles.get(key(q + dq, r + dr)); if (n && !n.t.part && !n.t.make?.multi && (style.organic || n.t.make)) rebuildTile(n); });
    refreshMulti();
    if (animate) {
      group.position.y = 1.7;
      inner.rotation.y += .35;
      const r0 = inner.rotation.y;
      tween(.3, k => { group.position.y = 1.7 * (1 - ease.in(k)); inner.rotation.y = r0 - .35 * ease.out(k); if (foam) foam.position.y = baseY - group.position.y + .01; }, () => {
        group.position.y = 0;
        dust(x, z, 18, style.flat ? '#fff6de' : '#e9dcc3');
        tween(.45, k => { const e = ease.outElastic(k); group.scale.set(1 + .08 * (1 - e), 1 - .14 * (1 - e), 1 + .08 * (1 - e)); });
        DIRS.forEach(([dq, dr], i) => { const n = tiles.get(key(q + dq, r + dr)); if (n) setTimeout(() => bumpTile(n), 40 + i * 25); });
      });
    }
    refreshFrame();
    return rec;
  }
  function bumpTile(n, amp = .07) {
    tween(.35, k => { n.group.position.y = -amp * Math.sin(k * Math.PI) * (1 - k); });
  }

  // La loseta evoluciona (pueblo → villa o ciudad, campo → milpa, agua → chinampa…): se redibuja con brinco y polvo.
  // Las de cultivo cambian la siembra (tile.crop); center = false quita plaza, casco o capilla en las que no son centro.
  const CROP_UP = { milpa: 'milpa', hortaliza: 'hortaliza', nopal: 'nopal', huerta: 'huerta' };
  function setUpgrade(q, r, kind, center = true, animate = true) {
    const rec = tiles.get(key(q, r));
    if (!rec) return;
    rec.kind = kind || null;
    rec.t.crop = CROP_UP[kind]; rec.t.upgrade = CROP_UP[kind] ? undefined : kind || undefined;
    rec.t.center = center;
    setReady(q, r, false);
    rebuildTile(rec);
    if (!animate) return;
    const { x, z } = hexToWorld(q, r);
    rec.lm.scale.set(1, .05, 1);
    tween(.6, k => { rec.lm.scale.y = Math.max(.05, ease.outElastic(k)); });
    dust(x, z, 26, kind === 'city' ? '#f2ead8' : '#bfe6ef', .15);
    bumpTile(rec, .12);
  }
  // Deshacer: quitar una loseta (se va hacia arriba y se encoge) o un edificio.
  function removeTile(q, r) {
    const k = key(q, r), rec = tiles.get(k);
    if (!rec) return;
    setReady(q, r, false);
    tiles.delete(k);
    DIRS.forEach(([dq, dr]) => { const n = tiles.get(key(q + dq, r + dr)); if (n && !n.t.part && !n.t.make?.multi && (style.organic || n.t.make)) rebuildTile(n); });
    refreshMulti();
    const y0 = rec.group.position.y;
    tween(.25, kk => { rec.group.position.y = y0 + 1.2 * ease.in(kk); rec.group.scale.setScalar(1 - .7 * kk); }, () => {
      world.remove(rec.group);
      rec.group.traverse(o => { if (o.isMesh && o.geometry !== foamGeo) o.geometry.dispose(); });
    });
    refreshFrame();
  }
  function removeBuilding(q, r) {
    const rec = tiles.get(key(q, r));
    if (!rec?.building) return;
    rec.inner.remove(rec.building);
    rec.building.traverse(o => { if (o.isMesh) o.geometry.dispose(); });
    rec.building = null; rec.btype = null;
    rebuildTile(rec);
  }
  // Lo que el dibujo tiene en cada loseta (para emparejarlo con las reglas después de deshacer).
  const tileState = () => [...tiles.values()].map(t => ({ q: t.q, r: t.r, building: t.btype || null, kind: t.kind || null, center: t.t.center, nb: t.t.nbMake?.map(m => m?.street ? 'S' : m?.model || '').join() }));

  function setBuilding(q, r, type, animate = true) {
    const rec = tiles.get(key(q, r));
    if (!rec) return;
    // el oficio que sube cambia su edificio por el grande: el de antes se quita
    if (rec.building?.isObject3D) { rec.inner.remove(rec.building); rec.building.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); }
    rec.building = true;
    rebuildTile(rec);
    const b = buildBuilding(type, style, mats, rec.t.seed + 17);
    rec.btype = type;
    b.userData.size = BLD_SCALE;
    b.rotation.y = -rec.inner.rotation.y + (type === 'mill' ? -.25 : 0);
    rec.inner.add(b); rec.building = b;
    if (rec.t.season) paintObject(b, rec.t.season, rec.t.snow);
    b.scale.setScalar(BLD_SCALE);
    if (animate) {
      b.scale.setScalar(.01);
      tween(.7, k => b.scale.setScalar(BLD_SCALE * Math.max(.01, ease.outElastic(k))));
      const { x, z } = hexToWorld(q, r);
      dust(x, z, 22, '#ffffff', .2);
      bumpTile(rec, .1);
    }
  }

  // ---------- vista previa (fantasma) ----------
  const ghost = { group: new THREE.Group(), inner: new THREE.Group(), meshes: null, edgesId: null, rot: 0, rotShown: 0, cell: null, building: null, buildingType: null };
  ghost.group.add(ghost.inner); scene.add(ghost.group); ghost.group.visible = false;
  // Orillas que coinciden: una barrita blanca redondeada con borde de tinta en cada una, plana sobre la orilla
  // de la loseta que flota. Se dibuja al final y sin prueba de profundidad (siempre encima: ni la loseta
  // fantasma ni los árboles la tapan) y crece al alejar la cámara. Más corta que la orilla, así las de orillas
  // vecinas no se juntan en la esquina. Las que no coinciden no llevan nada.
  const pill = (w, h) => {
    const r = h / 2, sh = new THREE.Shape();
    sh.moveTo(-w / 2 + r, -r); sh.lineTo(w / 2 - r, -r); sh.absarc(w / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2);
    sh.lineTo(-w / 2 + r, r); sh.absarc(-w / 2 + r, 0, r, Math.PI / 2, Math.PI * 1.5);
    return new THREE.ShapeGeometry(sh, 6).rotateX(-Math.PI / 2);
  };
  const onTop = c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide });
  const sqMat = onTop('#ffffff'), sqGold = onTop('#f2c14e'), sqInk = onTop('#4a3a2a');
  const barGeo = pill(.5, .075), barInkGeo = pill(.56, .135);
  const edgeGroup = new THREE.Group(); ghost.group.add(edgeGroup); edgeGroup.visible = false;
  const edgeGlows = [];
  // una barrita en la orilla k de la celda que está a (ox, oz) del centro del fantasma
  function placeBar(m, k, ox = 0, oz = 0) {
    const a = (30 + 60 * k) * Math.PI / 180, rr = style.gap * Math.cos(Math.PI / 6) * .9;
    m.position.set(ox + Math.cos(a) * rr, style.slab + .04, oz + Math.sin(a) * rr);
    m.rotation.y = -(a + Math.PI / 2);
  }
  function makeBar() {
    const m = new THREE.Group();
    const bar = new THREE.Group(), fill = new THREE.Mesh(barGeo, sqMat), ink = new THREE.Mesh(barInkGeo, sqInk);
    fill.renderOrder = 51; ink.renderOrder = 50;
    fill.userData.noOutline = ink.userData.noOutline = true;
    bar.add(ink, fill); m.add(bar);
    m.userData.noOutline = true; m.visible = false; m.userData.k = 0;
    edgeGroup.add(m); return m;
  }
  for (let k = 0; k < 6; k++) { const m = makeBar(); placeBar(m, k); edgeGlows.push(m); }
  // pieza grande desde la mano: una barrita por cada tramo que coincide (en cualquiera de sus celdas)
  const pieceGlows = [];

  // Vista previa: las losetas que quedarían unidas a la nueva por orillas iguales se marcan (marco blanco); las que no conectan se quedan igual. Se reusan las capas.
  // marco blanco, como el dorado de «puede evolucionar» (el usuario prefirió marco a luz). Todos los marcos van en
  // UNA pieza instanciada (un solo dibujo por cuadro, aunque se unan 30 losetas), con su color por marco.
  const litGeo = new THREE.RingGeometry(style.gap * .854, style.gap * .9, 6, 1).rotateX(-Math.PI / 2);
  const litMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .62, depthWrite: false, toneMapped: false });
  // marcos del color del terreno por el que se unen (Vista → «Marcos de unión por color»): tonos oscuros
  const LIT_COLOR = { water: '#2c6c94', forest: '#15443a', grass: '#6e8c1c', field: '#9a6a16', town: '#9a4a2a', beach: '#a88436', jungle: '#1f5a34', desert: '#9a5a26' };
  const litCol = Object.fromEntries(Object.entries(LIT_COLOR).map(([k, c]) => [k, new THREE.Color(c)])), litWhite = new THREE.Color('#ffffff');
  let litByTerrain = localStorage.getItem('islas-marcos-color') === '1';
  let litOn = localStorage.getItem('islas-marcos') !== '0'; // Vista → «Marcos de unión» (encendidos de inicio)
  const LIT_MAX = 160, litMesh = new THREE.InstancedMesh(litGeo, litMat, LIT_MAX), litM4 = new THREE.Matrix4();
  litMesh.count = 0; litMesh.frustumCulled = false; litMesh.renderOrder = 3; litMesh.userData.noOutline = true;
  litMesh.setColorAt(0, litWhite);
  world.add(litMesh);
  let litKey = '';
  function setLinked(cells = []) {
    const k = litOn + '' + litByTerrain + cells.map(c => c.q + ',' + c.r + c.t).join('|');
    if (k === litKey) return;
    litKey = k;
    const n = litOn ? Math.min(cells.length, LIT_MAX) : 0;
    for (let i = 0; i < n; i++) {
      const c = cells[i], { x, z } = hexToWorld(c.q, c.r);
      litM4.makeTranslation(x, style.slab + .04, z);
      litMesh.setMatrixAt(i, litM4);
      litMesh.setColorAt(i, litByTerrain && litCol[c.t] || litWhite);
    }
    litMesh.count = n;
    litMesh.instanceMatrix.needsUpdate = true;
    if (litMesh.instanceColor) litMesh.instanceColor.needsUpdate = true;
    meter.lastActive = time;
  }

  function setGhostTile(tile, rot, cell, prev) {
    setLinked(tile && cell ? prev?.linked : []);
    clearGhostBuilding();
    if (!tile) { ghost.group.visible = false; edgeGroup.visible = false; ghost.cell = null; glowKey = ''; return; }
    // rincón conectable: la vista previa ya conecta sus calles con los rincones de junto (en ese lugar y giro)
    const nbMake = tile.make && cell ? neighborMakes(cell[0], cell[1], rot) : null;
    const nk = nbMake ? makesKey(nbMake) : '';
    const gs = cell ? seasonFor(cell[0], cell[1]) : null;
    // se rehace si cambia la estación del lugar o la de sus vecinas (cerca de otra zona la orilla se mezcla)
    const gid = tile.id + ':' + tile.seed + ':' + tile.edges.join('') + ':' + gs + (gs ? ':' + neighborSeasons(cell[0], cell[1], rot).join() : '');
    if (ghost.edgesId !== gid || (tile.make && cell && nk !== ghost.nbKey)) {
      if (ghost.edgesId !== gid) ghost.rotShown = rot;
      if (tile.make) ghost.inner.traverse(o => { if (o.isMesh) o.geometry.dispose(); });
      ghost.inner.clear();
      tileMeshes({ id: tile.id, seed: tile.seed, edges: tile.edges, make: tile.make, nbMake, ...(cell ? seasonInfo(cell[0], cell[1], rot) : {}) }, ghost.inner, ghostMats, false);
      ghost.edgesId = gid;
      ghost.nbKey = nk;
    }
    ghost.rot = rot;
    if (!cell) { ghost.group.visible = false; edgeGroup.visible = false; ghost.cell = null; glowKey = ''; return; }
    const { x, z } = hexToWorld(cell[0], cell[1]);
    if (!ghost.group.visible) { ghost.group.position.set(x, .5, z); }
    ghost.group.visible = true;
    ghost.cell = { x, z };
    edgeGroup.visible = true;
    // si cambió el lugar o lo que coincide, las rayitas vuelven a salir con un brinquito
    // dorada: la orilla no coincide pero es una mezcla que abre una evolución (campo junto a pueblo…)
    // (la loseta que conecta una joya escondida también marca los tramos de la joya que coinciden: joyaMatches)
    const pm = prev?.pieceMatches || [], mt = [...(prev?.matches || []), ...(prev?.joyaMatches || [])];
    const gk = cell.join() + '|' + mt.join() + '|' + (prev?.combos || []).join() + '|' + pm.map(m => m.q + ',' + m.r + ',' + m.k).join(';');
    if (gk !== glowKey) {
      glowKey = gk;
      const reset = g => { g.userData.k = 0; g.children.forEach(sq => sq.scale.setScalar(.01)); };
      edgeGlows.forEach((g, k) => { const combo = !!prev?.combos?.includes(k) && !mt.includes(k); g.visible = mt.includes(k) || combo; g.children[0].children[1].material = combo ? sqGold : sqMat; reset(g); });
      while (pieceGlows.length < pm.length) pieceGlows.push(makeBar());
      const o = hexToWorld(cell[0], cell[1]);
      pieceGlows.forEach((g, i) => { const m = pm[i]; g.visible = !!m; if (!m) return; const p = hexToWorld(m.q, m.r); placeBar(g, m.k, p.x - o.x, p.z - o.z); reset(g); });
    }
    perfectGlow = !!prev?.perfect;
  }
  let glowKey = '', perfectGlow = false;
  function clearGhostBuilding() {
    if (ghost.building) { scene.remove(ghost.building); ghost.building = null; ghost.buildingType = null; }
  }
  function setGhostBuilding(type, cell) {
    ghost.group.visible = false; edgeGroup.visible = false;
    if (!type || !cell) { clearGhostBuilding(); return; }
    if (ghost.buildingType !== type) {
      clearGhostBuilding();
      ghost.building = buildBuilding(type, style, ghostMats, 5);
      ghost.building.scale.setScalar(BLD_SCALE);
      ghost.buildingType = type;
      scene.add(ghost.building);
    }
    const { x, z } = hexToWorld(cell[0], cell[1]);
    ghost.building.userData.target = { x, z };
    if (!ghost.building.userData.placed) { ghost.building.position.set(x, .4, z); ghost.building.userData.placed = true; }
  }

  // ---------- marcas de dónde se puede poner ----------
  const markers = [];
  const markFill = new THREE.MeshBasicMaterial({ color: style.sea ? style.sea.shallow : '#d9cbb0', transparent: true, opacity: style.sea ? .32 : .28, depthWrite: false });
  const markLine = new THREE.MeshBasicMaterial({ color: style.ring, transparent: true, opacity: .5, depthWrite: false });
  // oficio: aro blanco (el dorado es de «puede evolucionar»), sin sombra; más grueso donde da más
  const markBuild = new THREE.MeshBasicMaterial({ color: '#fffdf7', transparent: true, opacity: .9, depthWrite: false, toneMapped: false });
  const fillGeo = new THREE.CircleGeometry(style.gap, 6).rotateX(-Math.PI / 2);
  const lineGeo = new THREE.RingGeometry(style.gap * .9, style.gap * .96, 6, 1).rotateX(-Math.PI / 2);
  const buildGeos = [.035, .06, .09].map(w => new THREE.RingGeometry(.47 - w, .47, 6, 1).rotateX(-Math.PI / 2));
  let markMode = 'tile';
  function setMarkers(cells, mode = 'tile') {
    markMode = mode;
    for (const m of markers) world.remove(m.g);
    markers.length = 0;
    // cells: [q, r, peso] (peso 0..1 en oficios: qué tanto da ahí)
    for (const [q, r, w = 1] of cells) {
      const g = new THREE.Group();
      const { x, z } = hexToWorld(q, r);
      if (mode === 'tile') {
        g.position.set(x, baseY + .012, z);
        g.add(new THREE.Mesh(fillGeo, markFill));
        const l = new THREE.Mesh(lineGeo, markLine); l.position.y = .004; g.add(l);
      } else {
        g.position.set(x, style.slab + .03, z);
        g.add(new THREE.Mesh(buildGeos[w > .66 ? 2 : w > .33 ? 1 : 0], markBuild));
      }
      g.userData.noOutline = true;
      world.add(g);
      markers.push({ g, q, r });
    }
  }

  // ---------- joya escondida (engine joyaInfo) ----------
  // Solo se ve ya cerca (island.js filtra a SHOW_NEAR): cada celda rellena de café discreto, plana, sin sombra
  // ni contorno; a JOYA_NEAR o menos, la pieza entera en blanco. Al conectarla, island.js la pone de verdad.
  const hidFillMat = new THREE.MeshBasicMaterial({ color: '#b59c78', transparent: true, opacity: .32, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const hidFillGeo = new THREE.CircleGeometry(style.gap * .93, 6).rotateX(-Math.PI / 2);
  const hidCell = (x, z) => { const m = new THREE.Mesh(hidFillGeo, hidFillMat); m.position.set(x, baseY + .04, z); m.renderOrder = -1; m.castShadow = m.receiveShadow = false; return m; };
  const joyaClay = new THREE.MeshLambertMaterial({ color: '#efe7da', transparent: true, opacity: .82 });
  // varias a la vez: una por lugar (clave «q,r»), cada una lejos (contorno) o cerca (pieza en blanco)
  const joyaGs = new Map();
  function dropJoya(k) { const g = joyaGs.get(k); if (!g) return; world.remove(g); g.traverse(o => { if (o.isMesh && o.geometry !== hidFillGeo) o.geometry.dispose(); }); joyaGs.delete(k); }
  function setJoyaSpots(list = [], makeFor) {
    const want = new Map(list.map(j => [`${j.q},${j.r}`, j]));
    let changed = false;
    for (const [k, g] of [...joyaGs]) { const j = want.get(k); if (!j || g.userData.sig !== `${j.id}|${j.near}|${j.cells?.length}`) { dropJoya(k); changed = true; } }
    for (const [k, info] of want) {
      if (joyaGs.has(k)) continue;
      const g = new THREE.Group(), { x, z } = hexToWorld(info.q, info.r);
      g.position.set(x, 0, z);
      const make = info.near && makeFor?.(info.id, info);
      if (make) {
        let m = null;
        try { m = make(modelCtx); } catch (e) { console.warn('joya', e); }
        setGround(null);
        if (m) { m.traverse(o => { if (o.isMesh) { o.material = joyaClay; o.castShadow = true; o.receiveShadow = true; } }); g.add(m); }
      } else {
        // contorno de cada celda de su huella (las piezas grandes ocupan varias)
        for (const c of info.cells || [{ q: info.q, r: info.r }]) {
          const p = hexToWorld(c.q, c.r), ox = p.x - x, oz = p.z - z;
          g.add(hidCell(ox, oz));
        }
        g.userData.noOutline = true;
      }
      g.userData.sig = `${info.id}|${info.near}|${info.cells?.length}`; g.userData.ext = (info.cells?.length || 1) > 1 ? 3.2 : 1.5;
      world.add(g); joyaGs.set(k, g); changed = true;
    }
    if (changed) refreshFrame();
  }

  // ---------- sierras y parajes sin descubrir: solo su relleno café, ya cerca (como una joya escondida) ----------
  const hiddenGs = new Map(); // clave → { g, far }
  function setHiddenCells(list = []) {
    const want = new Map(list.map(c => [key(c.q, c.r), c]));
    let changed = false;
    for (const [k, h] of [...hiddenGs]) if (!want.has(k)) { world.remove(h.g); hiddenGs.delete(k); changed = true; }
    for (const [k, c] of want) {
      if (hiddenGs.has(k)) continue;
      const g = new THREE.Group(), { x, z } = hexToWorld(c.q, c.r);
      g.position.set(x, 0, z);
      g.add(hidCell(0, 0));
      g.userData.noOutline = true;
      world.add(g); hiddenGs.set(k, { g, far: c.far }); changed = true;
    }
    if (changed) refreshFrame();
  }

  // ---------- losetas listas para evolucionar: brillan (aro dorado que respira y chispas) ----------
  const readyMat = new THREE.MeshBasicMaterial({ color: '#f2b53a', transparent: true, opacity: .8, depthWrite: false, toneMapped: false });
  const readyGeo = new THREE.RingGeometry(style.gap * .78, style.gap * .9, 6, 1).rotateX(-Math.PI / 2);
  const readySet = new Map();
  function setReady(q, r, on) {
    const k = key(q, r), rec = tiles.get(k), had = readySet.get(k);
    if (!on || !rec) { if (had) { had.parent?.remove(had); readySet.delete(k); } return; }
    if (had) return;
    const m = new THREE.Mesh(readyGeo, readyMat);
    m.position.y = style.slab + .035; m.userData.noOutline = true; m.renderOrder = 2;
    rec.group.add(m); readySet.set(k, m);
  }
  function clearReady() { for (const k of [...readySet.keys()]) setReady(...k.split(',').map(Number), false); }

  // ---------- partículas ----------
  const MAXP = 600;
  const pMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ toneMapped: false }), MAXP);
  pMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  pMesh.frustumCulled = false; pMesh.count = 0; scene.add(pMesh);
  const parts = [];
  function emit(pos, vel, { life = 1, size = .05, color = '#ffffff', g = -2, grow = 0, drag = 1.5 } = {}) {
    if (parts.length >= MAXP) parts.shift();
    parts.push({ p: pos.clone(), v: vel.clone(), life, max: life, size, c: new THREE.Color(color), g, grow, drag });
  }
  function dust(x, z, n, color, y = .02) {
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + Math.random() * .3;
      emit(new THREE.Vector3(x + Math.cos(a) * .85, y, z + Math.sin(a) * .85), new THREE.Vector3(Math.cos(a) * 1.4, .6 + Math.random() * .6, Math.sin(a) * 1.4), { life: .6 + Math.random() * .3, size: .05 + Math.random() * .04, color, g: -1.5 });
    }
  }
  function confetti(q, r, n = 40) {
    const { x, z } = hexToWorld(q, r);
    const cols = ['#ffd43b', '#ff8787', '#74c0fc', '#8ce99a', '#ffffff', '#f783ac'];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 2;
      emit(new THREE.Vector3(x, .4, z), new THREE.Vector3(Math.cos(a) * s, 3 + Math.random() * 2.5, Math.sin(a) * s), { life: 1.4 + Math.random() * .6, size: .045 + Math.random() * .03, color: cols[i % cols.length], g: -6, drag: .6 });
    }
  }
  const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3(), tmpE = new THREE.Euler();
  function updateParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.v.y += p.g * dt;
      p.v.multiplyScalar(Math.max(0, 1 - p.drag * dt));
      p.p.addScaledVector(p.v, dt);
    }
    pMesh.count = parts.length;
    parts.forEach((p, i) => {
      const k = p.life / p.max;
      const s = p.size * (p.grow ? 1 + (1 - k) * p.grow : Math.min(1, k * 2.5));
      tmpE.set(p.life * 5, p.life * 3, 0); tmpQ.setFromEuler(tmpE);
      tmpM.compose(p.p, tmpQ, tmpS.set(s, s, s));
      pMesh.setMatrixAt(i, tmpM); pMesh.setColorAt(i, p.c);
    });
    pMesh.instanceMatrix.needsUpdate = true;
    if (pMesh.instanceColor) pMesh.instanceColor.needsUpdate = true;
  }

  // ---------- vida: pájaros, barcos, nubes ----------
  const birds = [];
  const birdMat = new THREE.MeshStandardMaterial({ color: style.flat ? '#2b2d42' : '#6b5a45', flatShading: true });
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Group();
    const wingGeo = new THREE.BoxGeometry(.16, .01, .06).translate(.08, 0, 0);
    const l = new THREE.Mesh(wingGeo, birdMat), r = new THREE.Mesh(wingGeo, birdMat);
    r.rotation.y = Math.PI;
    b.add(l, r, new THREE.Mesh(new THREE.BoxGeometry(.05, .04, .12), birdMat));
    b.userData = { l, r, a: Math.random() * 6.28, h: 2.4 + Math.random() * 1.2, sp: .25 + Math.random() * .15, rad: 1 + Math.random() * 2, ph: Math.random() * 6 };
    scene.add(b); birds.push(b);
  }
  const boats = [];
  if (style.sea) {
    for (let i = 0; i < 2; i++) {
      const bm = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.BoxGeometry(.34, .09, .14).translate(0, .045, 0), new THREE.MeshStandardMaterial({ color: '#a0522d', flatShading: true }));
      const sail = new THREE.Mesh(new THREE.ConeGeometry(.12, .3, 3).translate(0, .25, 0), new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: true }));
      sail.scale.z = .2;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(.35, .02, .145).translate(0, .07, 0), new THREE.MeshStandardMaterial({ color: '#e03131' }));
      bm.add(hull, sail, stripe);
      bm.traverse(o => { o.castShadow = true; });
      bm.userData = { a: i * Math.PI + .7, sp: .05 + i * .02 };
      scene.add(bm); boats.push(bm);
    }
  }
  const clouds = [];
  if (false) {
    // nubes invisibles: solo se ve su sombra pasando sobre la isla
    const cm = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    for (let i = 0; i < 4; i++) {
      const c = new THREE.Group();
      for (let j = 0; j < 4; j++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(.5 + Math.random() * .4, 2), cm); s.position.set(j * .55 - .8, Math.random() * .2, (Math.random() - .5) * .5); s.scale.y = .6; s.castShadow = true; c.add(s); }
      c.position.set(-14 + i * 8, 4 + Math.random(), -4 + Math.random() * 8);
      c.scale.setScalar(1.6);
      c.userData.sp = .25 + Math.random() * .2;
      scene.add(c); clouds.push(c);
    }
  }


  // ---------- miniaturas 3D para las cartas ----------
  // Un dibujante chiquito aparte; la loseta se ve desde arriba (así la carta puede girar con CSS).
  const thumbR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  thumbR.setPixelRatio(1); thumbR.setSize(192, 192);
  thumbR.toneMapping = THREE.ACESFilmicToneMapping; thumbR.toneMappingExposure = style.exposure; thumbR.outputColorSpace = THREE.SRGBColorSpace;
  thumbR.shadowMap.enabled = true;
  const thumbScene = new THREE.Scene();
  thumbScene.add(new THREE.HemisphereLight(style.hemi[0], style.hemi[1], style.hemi[2] * 1.1));
  const tSun = new THREE.DirectionalLight(style.sun.color, style.sun.intensity * .9);
  tSun.position.set(2, 6, 3); tSun.castShadow = true; tSun.shadow.mapSize.set(512, 512);
  Object.assign(tSun.shadow.camera, { left: -1.5, right: 1.5, top: 1.5, bottom: -1.5 });
  thumbScene.add(tSun);
  const tTop = new THREE.OrthographicCamera(-1.05, 1.05, 1.05, -1.05, .1, 20);
  tTop.position.set(0, 8, 0); tTop.up.set(0, 0, -1); tTop.lookAt(0, 0, 0);
  // pieza de la mano: inclinada como la cámara del juego, para que se vea su grosor
  const tTilt = new THREE.OrthographicCamera(-1.08, 1.08, 1.08, -1.08, .1, 30);
  { const ph = .92, d = 10; tTilt.position.set(0, Math.sin(ph) * d - .12, Math.cos(ph) * d); tTilt.lookAt(0, -.12, 0); }
  // edificio de la mano: misma inclinación que las losetas, más cerca (su base casi del ancho de una pieza)
  const tBld = new THREE.OrthographicCamera(-.47, .47, .47, -.47, .1, 30);
  { const ph = .72, d = 10, cy = .16; tBld.position.set(.3, Math.sin(ph) * d + cy, Math.cos(ph) * d); tBld.lookAt(0, cy, 0); }
  const tPersp = new THREE.PerspectiveCamera(30, 1, .1, 20);
  tPersp.position.set(1.15, 1.25, 1.6); tPersp.lookAt(0, .26, 0);
  // con tinta (piezas que se presentan en grande): la tinta necesita cámara con perspectiva; esta es casi
  // la misma vista que tTilt, de lejos y con ángulo cerrado
  const tTiltP = new THREE.PerspectiveCamera(2 * Math.atan(1.08 / 10) * 180 / Math.PI, 1, 6, 14);
  tTiltP.position.copy(tTilt.position); tTiltP.quaternion.copy(tTilt.quaternion);
  let tInk = null;
  const thumbCache = new Map();
  function snap(obj, cam, size = 192, inked = false) {
    if (size !== 192) thumbR.setSize(size, size);
    thumbScene.add(obj);
    const un = uniforms.uNight.value; uniforms.uNight.value = 0; // las fotos siempre de día
    if (inked && style.outline && cam === tTilt) {
      tInk ||= createInk(thumbR, thumbScene, tTiltP, style, uniforms);
      tInk.resize(size, size); tInk.render();
    } else thumbR.render(thumbScene, cam);
    const url = thumbR.domElement.toDataURL();
    uniforms.uNight.value = un;
    thumbScene.remove(obj);
    if (size !== 192) thumbR.setSize(192, 192);
    obj.traverse(o => { if (o.isMesh) o.geometry.dispose(); });
    return url;
  }
  // cada giro es su propia imagen (se hace la primera vez que se pide)
  function thumbTile(tile, rot = 0) {
    // el número de loseta se repite entre islas: la clave lleva también su semilla y sus orillas
    const k = 't' + tile.id + ':' + tile.seed + ':' + tile.edges.join('') + 'r' + rot;
    if (thumbCache.has(k)) return thumbCache.get(k);
    const g = new THREE.Group(), inner = new THREE.Group();
    inner.rotation.y = -rot * Math.PI / 3; g.add(inner);
    tileMeshes({ id: tile.id, seed: tile.seed, edges: tile.edges }, inner, mats, false);
    const url = snap(g, tTilt);
    thumbCache.set(k, url);
    return url;
  }
  // Piezas hechas con los modelos de los estados (medianos y pro, js/cdmx.js…): reciben este «ctx»,
  // el mismo que usa el catálogo de dev. make(ctx) devuelve el grupo de la pieza.
  const modelCtx = {
    T: style.slab,
    mesh: b => { const m = new THREE.Mesh(b.build(), mats.land); m.castShadow = m.receiveShadow = true; return m; },
    tile: (edges, seed, terrain = {}, opts = {}) => {
      const st = { ...style, terrain: { ...style.terrain, ...terrain } };
      const { land, water } = (st.organic ? buildTileOrganic : buildTile)({ id: seed, seed, edges, nb: opts.nb || null }, st, opts);
      const g = new THREE.Group(), l = new THREE.Mesh(land, mats.land); l.castShadow = l.receiveShadow = true; g.add(l);
      if (water) g.add(new THREE.Mesh(water, mats.water));
      setGround(edges, seed, style.slab);
      return g;
    },
  };
  // size: 192 (miniatura) o más grande (vista de la colección)
  function thumbModel(key, make, size = 192) {
    const k = 'm' + key + '@' + size;
    if (thumbCache.has(k)) return thumbCache.get(k);
    let url = '';
    // las grandes (presentación, colección) van con tinta, como todo lo que se presenta
    try {
      let g = make(modelCtx);
      // pieza grande (varias losetas): se centra y se achica para que quepa entera en el cuadro de una loseta
      if (g) {
        const bb = new THREE.Box3().setFromObject(g), c = bb.getCenter(new THREE.Vector3());
        const rad = Math.max(bb.max.x - c.x, c.x - bb.min.x, bb.max.z - c.z, c.z - bb.min.z);
        if (rad > 1.15) { const s = 1.02 / rad, w = new THREE.Group(); g.scale.multiplyScalar(s); g.position.set(-c.x * s, 0, -c.z * s); w.add(g); g = w; }
      }
      url = g ? snap(g, tTilt, size, size > 192) : '';
    } catch (e) { console.warn('pieza', key, e); }
    setGround(null);
    thumbCache.set(k, url);
    return url;
  }
  // oficio sobre una loseta de su terreno, grande (para la colección)
  function viewBuilding(type, edges, size = 384) {
    const k = 'v' + type + '@' + size;
    if (thumbCache.has(k)) return thumbCache.get(k);
    const g = new THREE.Group();
    tileMeshes({ id: 991, seed: 991, edges }, g, mats, true);
    const b = buildBuilding(type, style, mats, 3); b.scale.setScalar(BLD_SCALE); g.add(b);
    const url = snap(g, tTilt, size, size > 192);
    thumbCache.set(k, url);
    return url;
  }
  // loseta de un terreno antes y después de evolucionar (para presentar la evolución la primera vez)
  // las que dependen del cerro lo traen en la loseta (en la foto no hay vecinas)
  const VIEW_EDGES = { minero: ['hill', 'hill', 'town', 'town', 'town', 'town'], faldas: ['hill', 'town', 'town', 'town', 'town', 'town'], niebla: ['hill', 'forest', 'forest', 'forest', 'forest', 'hill'] };
  function viewEvolution(from, kind, size = 320) {
    // el oficio que sube: su edificio antes y después, sobre una loseta del terreno que transforma
    const EO = EVOLUTIONS[kind]?.oficio;
    if (EO) { const f = EVOLUTIONS[evosBy(EO)[0]]?.from || 'town'; return { before: viewBuilding(EO, Array(6).fill(f), size), after: viewBuilding(kind, Array(6).fill(f), size) }; }
    const mk = up => {
      const t = { id: 993, seed: 993, edges: VIEW_EDGES[kind] || Array(6).fill(from), center: true };
      if (up) { if (CROP_UP[up]) t.crop = CROP_UP[up]; else t.upgrade = up; }
      const g = new THREE.Group(); tileMeshes(t, g, mats, false);
      return snap(g, tTilt, size, true);
    };
    return { before: mk(null), after: mk(kind) };
  }
  // Postal de la isla: un cuadro del juego tal cual, chiquito (para la tarjeta del mapa)
  function postal(w = 520) {
    if (post && inkOn) post.render(); else renderer.render(scene, camera);
    const src = renderer.domElement, c = document.createElement('canvas');
    c.width = w; c.height = Math.round(w * src.height / src.width);
    const x = c.getContext('2d'); x.fillStyle = '#efe6d3'; x.fillRect(0, 0, c.width, c.height);
    x.drawImage(src, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .78);
  }
  // Modo foto: el cuadro tal cual, a su tamaño, en PNG (se dibuja y se lee en el mismo paso)
  function photo() {
    if (post && inkOn) post.render(); else renderer.render(scene, camera);
    return renderer.domElement.toDataURL('image/png');
  }
  // Foto vista 100 % desde arriba (cámara tTop), centrada y a la medida del cuadro: kind 'tile' (loseta), 'bld'
  // (oficio) o 'model' (make() de un rincón o joya). Para la mano en 2D (ideas en dev/mano-ideas.html).
  function thumbTop(kind, x, size = 192) {
    const k = 'top' + kind + ':' + (kind === 'tile' ? x.id + ':' + x.seed + ':' + x.edges.join('') : kind === 'model' ? x.key : x) + '@' + size;
    if (thumbCache.has(k)) return thumbCache.get(k);
    let g = new THREE.Group(), url = '';
    try {
      if (kind === 'tile') tileMeshes({ id: x.id, seed: x.seed, edges: x.edges }, g, mats, false);
      else if (kind === 'bld') { const b = buildBuilding(x, style, mats, 3); b.position.y = -style.slab; g.add(b); }
      else g.add(x.make(modelCtx));
      const bb = new THREE.Box3().setFromObject(g), c = bb.getCenter(new THREE.Vector3());
      const rad = Math.max(bb.max.x - c.x, c.x - bb.min.x, bb.max.z - c.z, c.z - bb.min.z) || 1, sc = 1 / rad, w = new THREE.Group();
      g.scale.multiplyScalar(sc); g.position.set(-c.x * sc, 0, -c.z * sc); w.add(g);
      url = snap(w, tTop, size);
    } catch (e) { console.warn('desde arriba', kind, e); }
    setGround(null);
    thumbCache.set(k, url);
    return url;
  }
  function thumbBuilding(type) {
    const k = 'b' + type;
    if (thumbCache.has(k)) return thumbCache.get(k);
    const g = buildBuilding(type, style, mats, 3);
    g.position.y = -style.slab;
    const url = snap(g, tBld);
    thumbCache.set(k, url);
    return url;
  }

  // ---------- encuadre ----------
  const frame = { cx: 0, cz: 0, ext: 1, sx: 0, sz: 0, sExt: 1 };
  const cam = { theta: .0, phi: style.camPhi ?? .78, zoom: 1, tx: 0, tz: 0, dist: 10, px: 0, pz: 0 };
  function refreshFrame() {
    let sx = 0, sz = 0, n = 0;
    // las sierras del estado no entran al encuadre: están muy lejos y se ven solo si la isla crece hasta allá
    for (const t of tiles.values()) if (!t.t?.sierra) { const { x, z } = hexToWorld(t.q, t.r); sx += x; sz += z; n++; }
    frame.cx = n ? sx / n : 0; frame.cz = n ? sz / n : 0;
    // con joyas escondidas, el centro es el de la caja que junta la isla y sus joyas (así caben todas)
    if (joyaGs.size && n) {
      const xs = [], zs = [];
      for (const t of tiles.values()) if (!t.t?.sierra) { const p = hexToWorld(t.q, t.r); xs.push(p.x); zs.push(p.z); }
      for (const g of joyaGs.values()) { xs.push(g.position.x); zs.push(g.position.z); }
      frame.cx = (Math.min(...xs) + Math.max(...xs)) / 2; frame.cz = (Math.min(...zs) + Math.max(...zs)) / 2;
    }
    let ext = 1;
    for (const t of tiles.values()) if (!t.t?.sierra) { const { x, z } = hexToWorld(t.q, t.r); ext = Math.max(ext, Math.hypot(x - frame.cx, z - frame.cz)); }
    // las joyas escondidas también entran en el encuadre (si no, de lejos ni se ven)
    for (const g of joyaGs.values()) ext = Math.max(ext, Math.hypot(g.position.x - frame.cx, g.position.z - frame.cz) + (g.userData.ext || 1.5));
    // lo escondido que ya se ve (solo sale a 5 casillas o menos de la isla)
    for (const h of hiddenGs.values()) ext = Math.max(ext, Math.hypot(h.g.position.x - frame.cx, h.g.position.z - frame.cz) + 1);
    frame.ext = ext;
    // la sombra solo hace falta sobre las losetas puestas (no sobre joyas escondidas ni lo que se ve a lo lejos)
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const t of tiles.values()) if (!t.t?.sierra) { const p = hexToWorld(t.q, t.r); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
    if (x0 === Infinity) x0 = x1 = z0 = z1 = 0;
    frame.sx = (x0 + x1) / 2; frame.sz = (z0 + z1) / 2; frame.sExt = Math.max(x1 - x0, z1 - z0) / 2 + 1;
    const sr = ext + 3;
    Object.assign(sun.shadow.camera, { left: -sr, right: sr, top: sr, bottom: -sr, near: .5, far: 60 });
    sun.shadow.camera.updateProjectionMatrix();
    if (sea) { sea.material.uniforms.uC.value.set(frame.cx, frame.cz); sea.material.uniforms.uR.value = ext + 2; }
  }

  // ---------- entrada (solo PC): arrastrar gira; clic derecho, botón de en medio o Mayús mueve;
  // la rueda acerca; en el trackpad, deslizar dos dedos mueve y pellizcar acerca ----------
  // mover la vista sobre el piso, en lo que se ve de la pantalla (no se aleja más allá de la isla)
  function pan(dx, dy) {
    const k = cam.dist * .0016, c = Math.cos(cam.theta), s2 = Math.sin(cam.theta), f = 1 / Math.max(.4, Math.sin(cam.phi));
    cam.px += (-dx * c - dy * s2 * f) * k;
    cam.pz += (dx * s2 - dy * c * f) * k;
    const m = Math.hypot(cam.px, cam.pz), lim = frame.ext + 1;
    if (m > lim) { cam.px *= lim / m; cam.pz *= lim / m; }
  }
  // de cerca: normal hasta .45 de la distancia que encuadra la isla; en modo foto (closeUp) hasta ~2.2 unidades
  // de distancia, sin importar el tamaño de la isla, para retratar un monumento
  let closeUp = false, baseDist = 10;
  const minZoom = () => closeUp ? Math.min(.45, 2.2 / baseDist) : .45;
  // (si ya está más cerca del límite, p. ej. tras «ir a» una pieza, no brinca: solo no deja acercarse más)
  const zoomBy = f => { cam.zoom = Math.min(1.9, Math.max(Math.min(minZoom(), cam.zoom), cam.zoom * f)); };
  const handlers = { tap: null, hover: null };
  const ptrs = new Map(); // un solo puntero a la vez (ratón o trackpad)
  let drag = null;
  const el = renderer.domElement;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -style.slab * .5);
  function cellAt(cx, cy) {
    const r = el.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = new THREE.Vector3();
    if (!ray.ray.intersectPlane(plane, hit)) return null;
    return worldToHex(hit.x, hit.z);
  }
  el.addEventListener('pointerdown', e => {
    if (ptrs.size) return;
    el.setPointerCapture(e.pointerId);
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
    drag = { moved: 0, button: e.button, pan: e.button === 1 || e.button === 2 || e.shiftKey };
  });
  el.addEventListener('pointermove', e => {
    const p = ptrs.get(e.pointerId);
    if (!p) { if (e.pointerType === 'mouse' && handlers.hover) handlers.hover(cellAt(e.clientX, e.clientY)); return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (!drag) return;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.moved > 8) {
      if (drag.pan) pan(dx, dy);
      else {
        cam.theta -= dx * .006;
        cam.phi = Math.min(1.35, Math.max(.5, cam.phi + dy * .004));
      }
    }
    if (e.pointerType === 'mouse' && handlers.hover && drag.moved <= 8) handlers.hover(cellAt(e.clientX, e.clientY));
  });
  const up = e => {
    const p = ptrs.get(e.pointerId);
    ptrs.delete(e.pointerId);
    if (p && drag && drag.moved <= 8 && ptrs.size === 0 && handlers.tap) handlers.tap(cellAt(e.clientX, e.clientY), e);
    if (ptrs.size === 0) drag = null;
  };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', e => { ptrs.delete(e.pointerId); if (!ptrs.size) drag = null; });
  // Rueda: con trackpad, deslizar dos dedos mueve la vista y pellizcar acerca (llega con ctrlKey);
  // con ratón, la rueda acerca. El trackpad se reconoce porque manda saltos chicos, con decimales o de lado.
  let trackpad = false;
  el.addEventListener('wheel', e => {
    e.preventDefault();
    if (e.deltaX || (e.deltaMode === 0 && !Number.isInteger(e.deltaY))) trackpad = true;
    if (e.ctrlKey) { zoomBy(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .01)); return; }
    const mouseLike = e.deltaMode !== 0 || (!trackpad && Math.abs(e.deltaY) >= 40 && !e.deltaX);
    if (mouseLike) { const d = Math.max(-60, Math.min(60, e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY)); zoomBy(Math.exp(d * .0025)); }
    else pan(-e.deltaX, -e.deltaY);
  }, { passive: false });
  el.addEventListener('contextmenu', e => e.preventDefault());


  // línea de tinta (estilos ilustrado y acuarela)
  const post = style.outline ? createInk(renderer, scene, camera, style, uniforms) : null;
  // línea de tinta: se puede apagar (botón «Vista»); se recuerda en el navegador
  let inkOn = localStorage.getItem('islas-tinta') !== '0';

  // ---------- tamaño ----------
  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    if (post) { const v = renderer.getDrawingBufferSize(new THREE.Vector2()); post.resize(v.x, v.y); }
    camera.aspect = w / h;
    camera.fov = w / h < .8 ? 44 : 34;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(container); resize();

  // ---------- bucle ----------
  let visible = true, dead = false;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(container);
  let last = performance.now(), time = 0;
  // medición para bajar calidad y para el modo reposo
  const meter = { acc: 0, n: 0, lastActive: 0, skip: false };
  const wake = () => { meter.lastActive = time; };
  el.addEventListener('pointermove', wake); el.addEventListener('pointerdown', wake); el.addEventListener('wheel', wake);
  function lowerQuality() {
    if (quality.level >= PR.length - 1) return;
    quality.level++;
    renderer.setPixelRatio(PR[quality.level]);
    if (quality.level >= 2 && sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.setScalar(1024); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    resize();
  }
  const onFrame = [];
  const perf = { ms: 0, calls: 0, tris: 0 };
  const tmpV = new THREE.Vector3();
  function loop(now) {
    if (dead) return;
    requestAnimationFrame(loop);
    const real = (now - last) / 1000;
    const dt = Math.min(.05, real); last = now;
    if (!visible || document.hidden) return;
    // ¿va lento? cada ~2 s se revisa el promedio
    meter.acc += real; meter.n++;
    if (meter.acc > 2) { if (meter.acc / meter.n > 1 / 45 && !meter.skip) lowerQuality(); meter.acc = 0; meter.n = 0; }
    // reposo: sin tocar y sin animaciones, se dibuja un cuadro sí y otro no (30 por segundo)
    if (tweens.length || parts.length > 8 || ghost.group.visible || ghost.building) meter.lastActive = time;
    const idle = time - meter.lastActive > 4;
    meter.skip = idle && !meter.skip;
    if (meter.skip) { time += dt; uniforms.uTime.value = time; return; }
    const tStart = performance.now();
    renderer.info.reset();
    time += dt; uniforms.uTime.value = time;
    for (let i = tweens.length - 1; i >= 0; i--) {
      const tw = tweens[i]; tw.t += dt;
      const k = Math.min(1, tw.t / tw.dur); tw.fn(k);
      if (k >= 1) { tweens.splice(i, 1); tw.done?.(); }
    }
    // cámara
    const aspectBoost = camera.aspect < .8 ? 1.25 : 1;
    const hf = Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect);
    // que quepa de alto y también de ancho (en una ventana angosta manda el ancho)
    baseDist = Math.max((7 + frame.ext * 2.15) * aspectBoost * (style.camDist ?? 1), (frame.ext + 1.05) / Math.tan(hf));
    const want = baseDist * cam.zoom;
    if (scene.fog) { const far = Math.max(0, cam.dist - 18); scene.fog.near = fog0[0] + far * 1.6; scene.fog.far = fog0[1] + far * 2; }
    // sierras: más allá de la niebla no se dibujan (están a ~38 losetas y casi siempre quedan ocultas)
    if (scene.fog) { for (const rec of tiles.values()) if (rec.t?.sierra) rec.group.visible = camera.position.distanceTo(rec.group.position) < scene.fog.far + 2;
      for (const h of hiddenGs.values()) if (h.far) h.g.visible = camera.position.distanceTo(h.g.position) < scene.fog.far + 2; }
    cam.dist += (want - cam.dist) * Math.min(1, dt * 3);
    cam.tx += (frame.cx + cam.px - cam.tx) * Math.min(1, dt * 2.5);
    cam.tz += (frame.cz + cam.pz - cam.tz) * Math.min(1, dt * 2.5);
    // la mano tapa la franja de abajo: la vista mira un poco más hacia el frente, así la isla (y lo que tenga
    // enfrente, como una joya escondida) sube en la pantalla
    const lift = cam.dist * (joyaGs.size ? .13 : .07), ox = Math.sin(cam.theta) * lift, oz = Math.cos(cam.theta) * lift;
    camera.position.set(cam.tx + ox + cam.dist * Math.cos(cam.phi) * Math.sin(cam.theta), cam.dist * Math.sin(cam.phi), cam.tz + oz + cam.dist * Math.cos(cam.phi) * Math.cos(cam.theta));
    camera.lookAt(cam.tx + ox, 0, cam.tz + oz);
    // 4 dic: la sombra cubre solo lo que se ve (no toda la isla): de cerca sale tan nítida como en el catálogo.
    // Tamaño en escalones de 1 y centro pegado a la rejilla de pixeles de la sombra, para que no tiemble.
    // (lo que se ve en el piso llega más lejos hacia el fondo que hacia el frente: el centro va un poco adelante)
    const srMax = Math.ceil(Math.min(frame.sExt + 1.5, frame.ext + 3)), sr = Math.min(srMax, Math.max(4, Math.ceil(cam.dist * .8 + 1)));
    const sc = sun.shadow.camera;
    if (sc.right !== sr) { Object.assign(sc, { left: -sr, right: sr, top: sr, bottom: -sr }); sc.updateProjectionMatrix(); }
    const texel = 2 * sr / sun.shadow.mapSize.x, snap = v => Math.round(v / texel) * texel, fw = cam.dist * .3;
    const sx = sr >= srMax ? frame.sx : snap(cam.tx + ox - Math.sin(cam.theta) * fw), sz = sr >= srMax ? frame.sz : snap(cam.tz + oz - Math.cos(cam.theta) * fw);
    sun.position.set(sx + style.sun.pos[0], style.sun.pos[1], sz + style.sun.pos[2]);
    sun.target.position.set(sx, 0, sz);
    // fantasma
    if (ghost.group.visible && ghost.cell) {
      const g = ghost.group;
      g.position.x += (ghost.cell.x - g.position.x) * Math.min(1, dt * 16);
      g.position.z += (ghost.cell.z - g.position.z) * Math.min(1, dt * 16);
      g.position.y = .32 + Math.sin(time * 3) * .04;
      ghost.rotShown += (ghost.rot - ghost.rotShown) * Math.min(1, dt * 14);
      ghost.inner.rotation.y = -ghost.rotShown * Math.PI / 3;
      // tamaño en pantalla parejo: más grandes cuando la cámara está lejos
      const far = Math.min(2.4, Math.max(1, cam.dist / 9));
      // perfecta: las barritas laten
      const beat = perfectGlow ? 1 + .15 * Math.sin(time * 9) : 1 + .05 * Math.sin(time * 4);
      for (const [i, g] of [...edgeGlows, ...pieceGlows].entries()) if (g.visible) {
        if (g.userData.k < 1) g.userData.k = Math.min(1, g.userData.k + dt * 3.2);
        // salen una orilla tras otra, con brinquito
        const kk = Math.max(.01, ease.outBack(Math.max(0, Math.min(1, g.userData.k * 1.6 - i * .08))));
        // a lo largo no crece de más (si no, se juntan en las esquinas); de grueso sí
        for (const sq of g.children) sq.scale.set(kk * Math.min(1.25, far) * beat, 1, kk * far * beat);
      }
    }
    if (ghost.building?.userData.target) {
      const g = ghost.building, t = g.userData.target;
      g.position.x += (t.x - g.position.x) * Math.min(1, dt * 16);
      g.position.z += (t.z - g.position.z) * Math.min(1, dt * 16);
      g.position.y = .18 + Math.sin(time * 3) * .04;
    }
    // marcas que respiran
    const pulse = .5 + .5 * Math.sin(time * 2.4);
    markLine.opacity = .3 + .35 * pulse;
    markBuild.opacity = .55 + .4 * pulse;
    if (markMode === 'building') for (const m of markers) m.g.rotation.y = time * .6;
    if (readySet.size) {
      readyMat.opacity = .45 + .45 * pulse;
      for (const [k, m] of readySet) {
        m.scale.setScalar(1 + .04 * pulse);
        if (Math.random() < dt * 2.2) {
          const [q, r] = k.split(',').map(Number), { x, z } = hexToWorld(q, r), a = Math.random() * 6.28, d = Math.random() * .7;
          emit(new THREE.Vector3(x + Math.cos(a) * d, style.slab + .05, z + Math.sin(a) * d), new THREE.Vector3(0, .5 + Math.random() * .3, 0), { life: 1.1, size: .022, color: '#ffd76a', g: -.1, grow: -.5, drag: 1 });
        }
      }
    }
    foamMat.opacity = .55 + .25 * Math.sin(time * 1.8);
    // edificios vivos
    for (const t of tiles.values()) {
      const b = t.building; if (!b) continue;
      for (const a of b.userData.anims) {
        if (a.kind === 'spinZ') a.obj.rotation.z -= dt * a.speed;
        else if (a.kind === 'spinY') a.obj.rotation.y += dt * a.speed;
        else if (a.kind === 'glow') a.obj.scale.setScalar(1 + .12 * Math.sin(time * 4));
        else if (a.kind === 'bob') a.obj.position.y = a.y0 + a.amp * Math.sin(time * a.speed + a.ph);
        else if (a.kind === 'smoke') {
          a.t -= dt;
          if (a.t <= 0) {
            a.t = .45 + Math.random() * .3;
            tmpV.copy(a.pos); b.localToWorld(tmpV);
            emit(tmpV, new THREE.Vector3((Math.random() - .5) * .05, .35, (Math.random() - .5) * .05), { life: 1.8, size: .035, color: style.flat ? '#f1f3f5' : '#ffffff', g: .05, grow: 2.2, drag: .3 });
          }
        }
      }
    }
    // pájaros
    for (const b of birds) {
      const u = b.userData; u.a += dt * u.sp;
      const R = frame.ext + u.rad;
      b.position.set(frame.cx + Math.cos(u.a) * R, u.h + Math.sin(time + u.ph) * .2, frame.cz + Math.sin(u.a) * R);
      b.rotation.y = -u.a;
      const f = Math.sin(time * 9 + u.ph) * .6;
      u.l.rotation.z = f; u.r.rotation.z = -f;
    }
    for (const b of boats) {
      const u = b.userData; u.a += dt * u.sp;
      const R = frame.ext + 2.3;
      b.position.set(frame.cx + Math.cos(u.a) * R, baseY + Math.sin(time * 2 + u.a) * .02, frame.cz + Math.sin(u.a) * R);
      b.rotation.y = -u.a; b.rotation.z = Math.sin(time * 1.7 + u.a) * .06;
    }
    // la hora va llegando poco a poco
    if (hora.dusk !== horaGo.dusk || hora.night !== horaGo.night) {
      const st = dt * 1.6;
      for (const k of ['dusk', 'night']) hora[k] += Math.max(-st, Math.min(st, horaGo[k] - hora[k]));
      applyHora(); meter.lastActive = time;
    }
    for (const c of clouds) { c.position.x += dt * c.userData.sp; if (c.position.x > cam.tx + 18) c.position.x = cam.tx - 18; }
    updateParts(dt);
    for (const f of onFrame) f(dt);
    if (post && inkOn) post.render(); else renderer.render(scene, camera);
    perf.ms = perf.ms * .95 + (performance.now() - tStart) * .05;
    perf.calls = renderer.info.render.calls; perf.tris = renderer.info.render.triangles;
  }
  requestAnimationFrame(loop);

  function project(q, r, h = .4) {
    const { x, z } = hexToWorld(q, r);
    const v = new THREE.Vector3(x, h, z).project(camera);
    return { x: (v.x + 1) / 2 * container.clientWidth, y: (1 - v.y) / 2 * container.clientHeight, front: v.z < 1 };
  }
  function clear() {
    clearReady();
    setJoyaSpots([]);
    setHiddenCells([]);
    for (const t of tiles.values()) { world.remove(t.group); t.group.traverse(o => { if (o.isMesh && o.geometry !== foamGeo) o.geometry.dispose(); }); }
    tiles.clear();
    for (const m of markers) world.remove(m.g);
    markers.length = 0;
    parts.length = 0;
    ghost.edgesId = null;
    cam.zoom = 1; cam.px = cam.pz = 0;
    refreshFrame();
  }

  return {
    // cerrar del todo (la isla del tutorial): para el bucle y suelta el contexto de WebGL
    destroy() { dead = true; ro.disconnect(); io.disconnect(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); },
    get litOn() { return litOn; }, setLitOn(on) { litOn = on; localStorage.setItem('islas-marcos', on ? '1' : '0'); litKey = ''; },
    get litByTerrain() { return litByTerrain; }, setLitByTerrain(on) { litByTerrain = on; localStorage.setItem('islas-marcos-color', on ? '1' : '0'); litKey = ''; },
    setSeason, setHora, get hora() { return { ...horaGo }; },
    addTile, addPart, setHiddenCells, setBuilding, setUpgrade, removeTile, setJoyaSpots, removeBuilding, tileState, setReady, clearReady, thumbTile, thumbModel, thumbTop, modelCtx, viewBuilding, viewEvolution, postal, photo, thumbBuilding,
    get theta() { return cam.theta; }, get zoom() { return cam.zoom; }, setGhostTile, setGhostBuilding, setMarkers, confetti, project, clear, onFrame,
    hexCorner: corner,
    on(name, fn) { handlers[name] = fn; },
    spin(d) { cam.theta += d; },
    // teclado: girar la vista, acercar, mover y volver al centro
    orbit(d) { cam.theta += d; meter.lastActive = time; },
    zoomBy(f) { zoomBy(f); meter.lastActive = time; },
    pan(dx, dy) { pan(dx, dy); meter.lastActive = time; },
    recenter() { cam.px = cam.pz = 0; cam.zoom = 1; meter.lastActive = time; },
    // modo foto: deja acercarse mucho más; al salir regresa al límite normal
    setCloseUp(on) { closeUp = !!on; meter.lastActive = time; },
    // guardar y regresar la cámara (la evolución nueva se acerca a la loseta y luego vuelve a donde estabas)
    camState() { return { px: cam.px, pz: cam.pz, zoom: cam.zoom }; },
    setCam(c) { if (c) { cam.px = c.px; cam.pz = c.pz; cam.zoom = c.zoom; meter.lastActive = time; } },
    // la cámara completa, con giro e inclinación (dev/estilos.html mueve varias islas juntas)
    camAll() { return { ...cam }; },
    setCamAll(c) { Object.assign(cam, c); meter.lastActive = time; },
    // ir a una pieza (lista «En tu isla»): la cámara viaja a su centro y se acerca a ~d de distancia
    focus(cells, d = 8) {
      let x = 0, z = 0; for (const [q, r] of cells) { const w = hexToWorld(q, r); x += w.x; z += w.z; }
      x /= cells.length; z /= cells.length;
      cam.zoom = Math.max(2.2 / baseDist, Math.min(1, d / baseDist));
      const lift = baseDist * cam.zoom * (joyaGs.size ? .13 : .07);
      cam.px = x - frame.cx - Math.sin(cam.theta) * lift; cam.pz = z - frame.cz - Math.cos(cam.theta) * lift;
      meter.lastActive = time;
    },
    get ink() { return inkOn; },
    setInk(on) { inkOn = !!on; localStorage.setItem('islas-tinta', on ? '1' : '0'); meter.lastActive = time; },
    hasInk: !!post,
    // números para revisar rendimiento (dev)
    stats() { const q = quality.level; let land = 0; for (const t of tiles.values()) if (t.lm.geometry) land += t.lm.geometry.attributes.position.count / 3; return { ms: +perf.ms.toFixed(2), calls: perf.calls, tris: perf.tris, tiles: tiles.size, landTris: land, pixelRatio: renderer.getPixelRatio(), quality: q, shadowR: sun.shadow.camera.right, islaR: +frame.ext.toFixed(1), size: renderer.getDrawingBufferSize(new THREE.Vector2()).toArray() }; },
    // termina de golpe las animaciones pendientes (pruebas)
    finish() { for (const tw of tweens.splice(0)) { tw.fn(1); tw.done?.(); } for (const tw of tweens.splice(0)) { tw.fn(1); tw.done?.(); } },
  };
}
