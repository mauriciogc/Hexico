// Visor de piezas (lo usan la Colección del juego y el catálogo de dev): losetas (solas o en islita de 7), cadenas de evolución animadas y
// modelos (edificios, especiales, guía), con los modelos reales del juego y su conteo de triángulos.
import * as THREE from '../vendor/three.module.min.js';
import { STYLES } from './styles.js';
import { buildTileOrganic, buildBuilding, setGround, makeLandMaterial, makeWaterMaterial, hexToWorld } from './models.js';
import { createInk } from './ink.js';
import { DIRS, makeTile, rng, pieceSides } from './engine.js';
import { grandesModels, GRANDE_OF } from './cdmx-grandes.js';

export const BUDGET = 3500;   // triángulos por loseta (con eso una isla de 60 losetas sigue ligera)
export const BUDGET_SPECIAL = 6000; // los especiales son pocos por isla: pueden gastar más

// makeModels(ctx) → { nombre: función } con los modelos que se van a ver (el juego pasa solo los del estado;
// el catálogo de dev, todos). stop() apaga el dibujo y libera la tarjeta gráfica.
export function createViewer(stage, makeModels) {
  const style = STYLES.paper;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.info.autoReset = false;
  renderer.domElement.style.touchAction = 'none';
  stage.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
  const uniforms = { uTime: { value: 0 } };
  const mats = { land: makeLandMaterial(style, uniforms), water: makeWaterMaterial(style, uniforms) };
  scene.add(new THREE.HemisphereLight(...style.hemi));
  const sun = new THREE.DirectionalLight(style.sun.color, style.sun.intensity);
  sun.position.set(-4, 7, -3); sun.castShadow = true; sun.shadow.mapSize.setScalar(2048);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .5, far: 30 });
  sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  scene.add(sun);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: style.ground.shadow, color: style.ground.shadowColor }));
  ground.position.y = -style.depth; ground.receiveShadow = true; scene.add(ground);
  const ink = createInk(renderer, scene, camera, style, uniforms);
  const holder = new THREE.Group(); scene.add(holder);

  const T = style.slab;
  const ctx = {
    T,
    mesh: b => { const m = new THREE.Mesh(b.build(), mats.land); m.castShadow = m.receiveShadow = true; return m; },
    tile: (edges, seed, terrain = {}, opts = {}) => { const g = tileMesh({ id: seed, seed, edges }, { ...style, terrain: { ...style.terrain, ...terrain } }, opts).g; setGround(edges, seed, T); return g; },
  };
  const models = makeModels(ctx);

  function tileMesh(t, st, opts = {}) {
    const { land, water } = buildTileOrganic(t, st, opts);
    const g = new THREE.Group();
    const l = new THREE.Mesh(land, mats.land); l.castShadow = l.receiveShadow = true; g.add(l);
    if (water) { const w = new THREE.Mesh(water, mats.water); w.receiveShadow = true; g.add(w); }
    return { g, tris: land.attributes.position.count / 3 + (water ? water.attributes.position.count / 3 : 0) };
  }

  // item: { edges, upgrade, crop } (loseta) · { stages: [...] } (cadena) · { model: 'angel' } (modelo)
  let buildingAnims = [];
  // humo de chimeneas: bolitas que suben, crecen y se desvanecen (como las partículas de world.js)
  const puffs = [], puffGeo = new THREE.IcosahedronGeometry(1, 1), tmpV = new THREE.Vector3();
  function puff(pos) {
    const m = new THREE.Mesh(puffGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false }));
    m.userData.noOutline = true; m.position.copy(pos); m.userData.life = 0; scene.add(m); puffs.push(m);
  }
  let radius = 1.2, stages = null, stageIdx = 0, stageT = 0, onStage = null, animObj = null;
  const tris = g => { let n = 0; g.traverse(o => { if (o.isMesh && o.geometry.attributes.position) n += o.geometry.attributes.position.count / 3; }); return n; };
  function clear() { holder.traverse(o => { if (o.isMesh && o.geometry) o.geometry.dispose(); }); holder.clear(); animObj = null; buildingAnims = []; }
  // receta de evolución: varias losetas juntas ({ q, r, edges, crop, upgrade, center }); la primera es la que se mide
  function showGroup(tiles) {
    const all = tiles.map((t, i) => ({ q: t.q, r: t.r, t: { id: 100 + i, seed: t.seed || 500 + i * 97, edges: t.edges, upgrade: t.upgrade || null, center: t.center, variant: t.variant ?? 'none' }, crop: t.crop, building: t.building }));
    const at = (q, rr) => all.find(a => a.q === q && a.r === rr);
    let n = 0, cx = 0, cz = 0;
    for (const a of all) { const p = hexToWorld(a.q, a.r); cx += p.x / all.length; cz += p.z / all.length; }
    let far = 0;
    all.forEach((a, i) => {
      a.t.nb = DIRS.map(([dq, dr], k) => at(a.q + dq, a.r + dr)?.t.edges[(k + 3) % 6] ?? null);
      const { g, tris: tn } = tileMesh(a.t, { ...style, crop: a.crop || 'campo' }, { hasBuilding: !!a.building });
      // loseta con oficio encima (recetas de las evoluciones por oficio)
      if (a.building) { const bld = buildBuilding(a.building, style, mats, 338); bld.scale.setScalar(1.3); g.add(bld); buildingAnims.push(...(bld.userData.anims || []).map(x => ({ ...x, bld }))); }
      const { x, z } = hexToWorld(a.q, a.r); g.position.set(x - cx, 0, z - cz);
      far = Math.max(far, Math.hypot(x - cx, z - cz));
      holder.add(g); if (!i) n = tn;
    });
    radius = 1.1 + far * .9;
    return n;
  }
  function showTile(piso, mode) {
    if (piso.tiles) { const n = showGroup(piso.tiles); if (piso.radius) radius = piso.radius; return n; }
    const st = { ...style, crop: piso.crop || style.crop };
    const center = { id: 1, seed: piso.seed || 777, edges: piso.edges, upgrade: piso.upgrade, variant: piso.variant ?? 'none' };
    let n = 0;
    if (mode === 'isla') {
      const r = rng(4242);
      const ring = DIRS.map(([q, rr], i) => ({ q, r: rr, t: { ...makeTile(r, 10 + i), upgrade: null } }));
      const all = [{ q: 0, r: 0, t: center }, ...ring];
      const at = (q, rr) => all.find(a => a.q === q && a.r === rr);
      for (const a of all) {
        a.t.nb = DIRS.map(([dq, dr], k) => at(a.q + dq, a.r + dr)?.t.edges[(k + 3) % 6] ?? null);
        const { g, tris: tn } = tileMesh(a.t, st);
        const { x, z } = hexToWorld(a.q, a.r); g.position.set(x, 0, z);
        holder.add(g);
        if (a.q === 0 && a.r === 0) n = tn;
      }
      radius = 2.6;
    } else { const { g, tris: tn } = tileMesh(center, st); holder.add(g); n = tn; radius = 1.2; }
    return n;
  }
  // pieza grande (joya de 7, rincón de 3): su modelo a la medida, centrado, con sus tramos fijos (los del motor,
  // como en el juego); en isla, con una vuelta de losetas alrededor de toda su huella, cada una del terreno del tramo que toca
  let grandes = null;
  function showBig(item, mode) {
    grandes ||= grandesModels(ctx);
    const G = grandes[item.big], key = (q, r) => q + ',' + r, foot = new Set(G.cells.map(([q, r]) => key(q, r)));
    let cx = 0, cz = 0; for (const [q, r] of G.cells) { const p = hexToWorld(q, r); cx += p.x / G.cells.length; cz += p.z / G.cells.length; }
    const ring = new Map(), near = item.near || ['grass', 'forest', 'town', 'field', 'town', 'grass', 'water', 'town'];
    // tramos del motor (la pieza del juego que usa este modelo); sin pieza (pruebas de dev), lo del modelo
    const pid = Object.keys(GRANDE_OF).find(id => GRANDE_OF[id] === item.big), sides = pid ? pieceSides(pid) : null;
    const own = e => sides && sides[(e + 3) % 6] !== 'x' ? sides[(e + 3) % 6] : null;
    if (mode === 'isla') {
      let i = 0;
      for (const [q, r] of G.cells) DIRS.forEach(([dq, dr], j) => { const k = key(q + dq, r + dr); if (!foot.has(k) && !ring.has(k)) { const t0 = sides ? sides[j] : near[i % near.length]; i++; ring.set(k, { q: q + dq, r: r + dr, t: { id: 10 + i, seed: 900 + i * 37, edges: Array(6).fill(t0) } }); } });
      const at = (q, r) => ring.get(key(q, r));
      for (const a of ring.values()) {
        a.t.nb = DIRS.map(([dq, dr], k) => at(a.q + dq, a.r + dr)?.t.edges[(k + 3) % 6] ?? null);
        const { g } = tileMesh(a.t, style); const p = hexToWorld(a.q, a.r); g.position.set(p.x - cx, 0, p.z - cz); holder.add(g);
      }
    }
    const m = G.make(sides ? (q, r, e) => own(e) : mode === 'isla' ? (q, r, e) => ring.get(key(q, r))?.t.edges[e] ?? null : null);
    setGround(null); m.position.set(-cx, 0, -cz); holder.add(m); animObj = m;
    const far = Math.max(...G.cells.map(([q, r]) => { const p = hexToWorld(q, r); return Math.hypot(p.x - cx, p.z - cz); }));
    radius = (mode === "isla" ? 2.6 : 1.45) + far * 1.05;
    return tris(m);
  }
  function show(item, mode, stageCb) {
    clear(); stages = null; onStage = stageCb;
    let n;
    if (item.big) n = showBig(item, mode);
    else if (item.stages) { stages = item.stages; stageIdx = 0; stageT = 0; n = showTile(stages[0], 'sola'); onStage?.(0); }
    else if (item.model && item.links && mode === 'isla') { animObj = models.linked(item.model); setGround(null); holder.add(animObj); n = tris(animObj.children[models.LINKS[item.model].findIndex(t => t[2] === item.model)]); radius = 2.4; }
    else if (item.model && mode === 'isla') {
      // en isla: la pieza en medio y 6 losetas vecinas (item.near = terrenos alrededor; si no, un paisaje mixto)
      animObj = models[item.model](item.arg ?? 7); holder.add(animObj); n = tris(animObj); setGround(null);
      const near = item.near || ['grass', 'forest', 'grass', 'field', 'town', 'grass'];
      const ring = DIRS.map(([q, rr], i) => ({ q, r: rr, t: { id: 10 + i, seed: 900 + i * 37, edges: Array(6).fill(near[i % near.length]) } }));
      const at = (q, rr) => ring.find(a => a.q === q && a.r === rr);
      for (const a of ring) {
        a.t.nb = DIRS.map(([dq, dr], k) => at(a.q + dq, a.r + dr)?.t.edges[(k + 3) % 6] ?? null);
        const { g } = tileMesh(a.t, style); const { x, z } = hexToWorld(a.q, a.r); g.position.set(x, 0, z); holder.add(g);
      }
      radius = 2.6;
    }
    else if (item.model) { animObj = models[item.model](item.arg ?? 7); setGround(null); holder.add(animObj); n = tris(animObj); radius = item.radius || 1.25; }
    else if (item.building) {
      // edificio del juego sobre su loseta, igual que en world.js (escala 1.3)
      const center = { id: 1, seed: 321, edges: item.edges || Array(6).fill('grass') };
      const bld = buildBuilding(item.building, style, mats, 338);
      bld.scale.setScalar(1.3);
      buildingAnims = (bld.userData.anims || []).map(a => ({ ...a, bld }));
      if (mode === 'isla') {
        // en isla: la loseta del edificio con 6 vecinas del mismo tipo de terreno (alguna con otro terreno)
        const r = rng(4242), main = center.edges;
        const ring = DIRS.map(([q, rr], i) => ({ q, r: rr, t: { id: 10 + i, seed: 900 + i * 37, edges: i % 3 === 2 ? makeTile(r, 10 + i).edges : main.map((e, k) => main[(k + i) % 6]) } }));
        const all = [{ q: 0, r: 0, t: center }, ...ring];
        const at = (q, rr) => all.find(a => a.q === q && a.r === rr);
        for (const a of all) {
          a.t.nb = DIRS.map(([dq, dr], k) => at(a.q + dq, a.r + dr)?.t.edges[(k + 3) % 6] ?? null);
          const { g, tris: tn } = tileMesh(a.t, style, { hasBuilding: a === all[0] });
          const { x, z } = hexToWorld(a.q, a.r); g.position.set(x, 0, z); holder.add(g);
          if (a === all[0]) { g.add(bld); n = tn + tris(bld); }
        }
        radius = 2.6;
      } else {
        const base = tileMesh(center, style, { hasBuilding: true });
        base.g.add(bld); holder.add(base.g); animObj = base.g;
        n = base.tris + tris(bld); radius = 1.2;
      }
    }
    else n = showTile(item, mode);
    pop = 0;
    return n;
  }
  let theta = .6, phi = .62, auto = true, drag = null, clock = 0, pop = 1;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY }; auto = false; });
  el.addEventListener('pointermove', e => { if (!drag) return; theta -= (e.clientX - drag.x) * .008; phi = Math.min(1.35, Math.max(.25, phi + (e.clientY - drag.y) * .005)); drag = { x: e.clientX, y: e.clientY }; });
  el.addEventListener('pointerup', () => { drag = null; setTimeout(() => { if (!drag) auto = true; }, 2500); });
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const v = renderer.getDrawingBufferSize(new THREE.Vector2()); ink.resize(v.x, v.y);
  }
  new ResizeObserver(resize).observe(stage); resize();
  const perf = { calls: 0, tris: 0 };
  let last = performance.now();
  let alive = true;
  function loop(now) {
    if (!alive) return;
    requestAnimationFrame(loop);
    if (!stage.isConnected) { stop(); return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    clock += dt; uniforms.uTime.value = clock;
    if (auto) theta += dt * .22;
    const R = radius * (camera.aspect < .9 ? 4.4 : 3.3);
    camera.position.set(Math.sin(theta) * Math.cos(phi) * R, Math.sin(phi) * R + .1, Math.cos(theta) * Math.cos(phi) * R);
    camera.lookAt(0, .1, 0);
    pop = Math.min(1, pop + dt / .5);
    const k = pop === 1 ? 1 : 2 ** (-8 * pop) * Math.sin((pop * 9 - .75) * 2.1) + 1;
    holder.scale.set(1, Math.max(.02, k), 1);
    animObj?.userData.update?.(clock);
    // aspas, faro y brillo de los edificios del juego (como en world.js)
    for (const a of buildingAnims) {
      if (a.kind === 'spinZ') a.obj.rotation.z -= dt * a.speed;
      else if (a.kind === 'spinY') a.obj.rotation.y += dt * a.speed;
      else if (a.kind === 'glow') a.obj.scale.setScalar(1 + .12 * Math.sin(clock * 4));
      else if (a.kind === 'bob') a.obj.position.y = a.y0 + a.amp * Math.sin(clock * a.speed + a.ph);
      else if (a.kind === 'smoke' && (a.t -= dt) <= 0) { a.t = .45 + Math.random() * .3; puff(a.bld.localToWorld(tmpV.copy(a.pos))); }
    }
    for (let i = puffs.length - 1; i >= 0; i--) {
      const m = puffs[i], u = m.userData; u.life += dt / 1.8;
      if (u.life >= 1) { scene.remove(m); m.material.dispose(); puffs.splice(i, 1); continue; }
      m.position.y += dt * .3; m.position.x += dt * .03;
      m.scale.setScalar(.03 * (1 + u.life * 2.2)); m.material.opacity = .85 * (1 - u.life);
    }
    // cadena de evolución: cada 2.6 s pasa a la siguiente etapa
    if (stages) { stageT += dt; if (stageT > 2.6) { stageT = 0; stageIdx = (stageIdx + 1) % stages.length; clear(); showTile(stages[stageIdx], 'sola'); pop = 0; onStage?.(stageIdx); } }
    renderer.info.reset();
    ink.render();
    perf.calls = renderer.info.render.calls; perf.tris = renderer.info.render.triangles;
  }
  requestAnimationFrame(loop);
  function stop() { alive = false; clear(); renderer.dispose(); renderer.forceContextLoss?.(); renderer.domElement.remove(); }
  return { show, perf, stop };
}
