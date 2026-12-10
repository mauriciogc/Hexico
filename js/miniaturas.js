// Portada de cada estado para el mapa, sin tener la isla abierta: sus joyas grandes juntas.
// Un renderizador aparte; las imágenes ya hechas viven en img/portadas (tools/portadas.mjs).
import * as THREE from '../vendor/three.module.min.js';
import { STYLES } from './styles.js';
import { buildTileOrganic, setGround, makeLandMaterial, makeWaterMaterial } from './models.js';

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

// Portada de un estado: sus primeras joyas grandes juntas como una islita que llena el cuadro (la primera al centro,
// recortada por la cámara), vista fija, todas a color y con la misma línea de tinta del juego.
import { createInk } from './ink.js';
// Portadas (29 nov): ya NO se guardan en el navegador (llenaban el localStorage y la partida dejaba de guardarse).
// El juego usa los archivos ya hechos en img/portadas/<estado>.webp (tools/portadas.mjs los genera con esta misma
// función); solo si falta el archivo se dibuja al momento.
export const portadaUrl = k => `img/portadas/${k.toLowerCase()}.webp`;
export async function portada(ids) {
  const { renderer, scene, ctx } = setup();
  const [{ grandesModels, GRANDE_OF }, { sidesNb }] = await Promise.all([import('./grandes.js'), import('./engine.js')]);
  const G = grandesModels(ctx), W = 960, H = 568, root = new THREE.Group();
  // la primera joya al centro y las siguientes en las flores de alrededor (las flores de 7 embonan así)
  const AT = [[0, 0], [-1, 3], [2, 1], [-3, 2], [1, -3], [3, -2], [-2, -1]];
  const list = ids.filter(id => GRANDE_OF[id] && G[GRANDE_OF[id]]);
  AT.forEach(([q, r], i) => {
    if (!list.length) return;
    const g = G[GRANDE_OF[list[i % list.length]]].make(sidesNb(list[i % list.length])); setGround(null);
    g.position.set(1.5 * q, 0, Math.sqrt(3) * (r + q / 2));
    root.add(g);
  });
  const cam = new THREE.PerspectiveCamera(20, W / H, .5, 60);
  const ph = .98, th = .3, d = 11, cz = .87;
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
