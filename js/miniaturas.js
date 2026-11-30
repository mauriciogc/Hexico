// Miniaturas de piezas sin tener la isla abierta (para la portada de cada estado en el mapa).
// Un renderizador chico y aparte; las imágenes se guardan en el navegador para no volver a hacerlas.
import * as THREE from '../vendor/three.module.min.js';
import { STYLES } from './styles.js';
import { buildTileOrganic, setGround, makeLandMaterial, makeWaterMaterial, buildBuilding } from './models.js';
import { BUILDINGS } from './engine.js';

let R = null;
function setup() {
  if (R) return R;
  const style = STYLES.paper, uniforms = { uTime: { value: 0 } };
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(256, 256);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = style.exposure; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(style.hemi[0], style.hemi[1], style.hemi[2] * 1.1));
  const sun = new THREE.DirectionalLight(style.sun.color, style.sun.intensity); sun.position.set(-4, 7, 3); scene.add(sun);
  const cam = new THREE.OrthographicCamera(-1.08, 1.08, 1.08, -1.08, .1, 30);
  { const ph = .92, d = 10; cam.position.set(0, Math.sin(ph) * d - .12, Math.cos(ph) * d); cam.lookAt(0, -.12, 0); }
  const mats = { land: makeLandMaterial(style, uniforms), water: makeWaterMaterial(style, uniforms) };
  const ctx = {
    T: style.slab,
    mesh: b => new THREE.Mesh(b.build(), mats.land),
    tile: (edges, seed, terrain = {}, opts = {}) => {
      const { land, water } = buildTileOrganic({ id: seed, seed, edges }, { ...style, terrain: { ...style.terrain, ...terrain } }, opts);
      const g = new THREE.Group(); g.add(new THREE.Mesh(land, mats.land));
      if (water) g.add(new THREE.Mesh(water, mats.water));
      setGround(edges, seed, style.slab);
      return g;
    },
  };
  R = { renderer, scene, cam, ctx, style, mats };
  return R;
}

let models = null;
// devuelve una imagen (data URL) de un modelo de estado; key = nombre del modelo, o «b:oficio» = el oficio
// parado sobre una loseta de su terreno (como en la Colección)
export async function miniatura(key) {
  const { renderer, scene, cam, ctx } = setup();
  if (!models) {
    const [{ cdmxModels }, { otrosModels }, { estadosModels }] = await Promise.all([import('./cdmx.js'), import('./bld-otros.js'), import('./piezas-estados.js')]);
    models = { ...otrosModels(ctx), ...cdmxModels(ctx), ...estadosModels(ctx) };
  }
  let g;
  if (key.startsWith('b:')) {
    const type = key.slice(2), B = BUILDINGS[type]; if (!B) return '';
    const t = B.rules.find(r => r.t)?.t || B.rules.find(r => r.touch)?.touch || 'town';
    g = ctx.tile(Array(6).fill(t), 991); setGround(null);
    const b = buildBuilding(type, R.style, R.mats, 3); b.scale.setScalar(1.3); g.add(b);
  } else {
    const fn = models[key];
    if (!fn) return '';
    g = fn(7); setGround(null);
  }
  scene.add(g); renderer.render(scene, cam);
  const url = renderer.domElement.toDataURL('image/webp', .85);
  scene.remove(g); g.traverse(o => { if (o.isMesh) o.geometry.dispose(); });
  return url;
}

// Portada de un estado: sus primeras joyas juntas como una islita que llena el cuadro (banda de 12 losetas,
// recortada por la cámara), vista fija, todas a color y con la misma línea de tinta del juego.
import { createInk } from './ink.js';
const CELLS = [];
for (let q = -3; q <= 3; q++) for (const k of (q % 2 ? [-1.5, -.5, .5, 1.5] : [-1, 0, 1])) CELLS.push([q, k - q / 2]);
// Portadas (29 nov): ya NO se guardan en el navegador (llenaban el localStorage y la partida dejaba de guardarse).
// El juego usa los archivos ya hechos en img/portadas/<estado>.webp (tools/portadas.mjs los genera con esta misma
// función); solo si falta el archivo se dibuja al momento.
export const portadaUrl = k => `img/portadas/${k.toLowerCase()}.webp`;
export async function portada(keys) {
  const { renderer, scene, ctx } = setup();
  if (!models) {
    const [{ cdmxModels }, { otrosModels }, { estadosModels }] = await Promise.all([import('./cdmx.js'), import('./bld-otros.js'), import('./piezas-estados.js')]);
    models = { ...otrosModels(ctx), ...cdmxModels(ctx), ...estadosModels(ctx) };
  }
  const W = 960, H = 568, root = new THREE.Group();
  // las del centro primero (las más vistosas quedan al frente y al centro)
  const order = CELLS.map(([q, r]) => ({ q, r, x: 1.5 * q, z: Math.sqrt(3) * (r + q / 2) })).sort((a, b) => Math.hypot(a.x, (a.z - .87) * 1.4) - Math.hypot(b.x, (b.z - .87) * 1.4));
  order.forEach((c, i) => {
    const fn = models[keys[i % keys.length]]; if (!fn) return;
    const g = fn(7 + i); setGround(null);
    g.position.set(c.x, 0, c.z);
    root.add(g);
  });
  const cam = new THREE.PerspectiveCamera(20, W / H, .5, 60);
  const ph = .98, th = .3, d = 7.4, cz = .87;
  cam.position.set(Math.sin(th) * Math.cos(ph) * d, Math.sin(ph) * d, cz + Math.cos(th) * Math.cos(ph) * d);
  cam.lookAt(0, .35, cz - .35); cam.updateMatrixWorld();
  renderer.setSize(W, H); renderer.setPixelRatio(1);
  const uniforms = { uTime: { value: 0 } };
  const ink = createInk(renderer, scene, cam, STYLES.paper, uniforms);
  ink.resize(W, H);
  scene.add(root); ink.render();
  const url = renderer.domElement.toDataURL('image/webp', .9);
  scene.remove(root); root.traverse(o => { if (o.isMesh) o.geometry.dispose(); });
  renderer.setSize(256, 256);
  const out = { url };
  return out;
}
