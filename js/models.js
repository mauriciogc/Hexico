// Modelos 3D hechos con código: losetas, árboles, trigo, borregos y edificios.
// Todo lo fijo de una loseta se junta en una sola geometría con colores por vértice (una pieza por
// loseta), para que la isla grande siga fluida en el teléfono. Lo que se mueve (aspas, faro, humo) va aparte.
import * as THREE from '../vendor/three.module.min.js';
import { rng } from './engine.js';
import { BUILDERS } from './buildings.js';
import { variantOf, drawVariant } from './variantes.js';
import { OFICIO_FLOOR, drawOficioFloor } from './evo-oficio.js';
import { paintSeason, seasonSoil, waterTint } from './estaciones.js';
import { seasonDecor, cropSeason, nopalSeason, pumpkinsIn, spikeColor, balesIn, SINK, MUERTOS } from './estaciones-kit.js';
import { saguaro, barrel, snowFir, snowRock, palm, ceiba, bigLeaf, foam, mangrove, headframe, mineMouth, pier, boat, palapa, coffee, puff, cow, fence, hacienda, butterfly, monarchFir, whaleBack, whaleTail, turtle, nest, macaw, monkey, giantCeiba, cornLite, nopal, lettuce, agave, CROPS, pumpkin, house, house2, chapel, parish, kiosk, cityBlock, fir, chinampaPlot, WALLS, CITY, fruitTree, haciendaCasco, papelPicado, canoaRed, tule, rowHouse, streetLamp } from './decor-mx.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
export const SQ3 = Math.sqrt(3);
export const hexToWorld = (q, r) => ({ x: 1.5 * q, z: SQ3 * (r + q / 2) });
export function worldToHex(x, z) {
  const q = (2 / 3) * x, r = (-1 / 3) * x + (SQ3 / 3) * z;
  let rq = Math.round(q), rr = Math.round(r), rs = Math.round(-q - r);
  const dq = Math.abs(rq - q), dr = Math.abs(rr - r), ds = Math.abs(rs + q + r);
  if (dq > dr && dq > ds) rq = -rr - rs; else if (dr > ds) rr = -rq - rs;
  return [rq, rr];
}
export const corner = (k, s = 1) => [s * Math.cos(k * Math.PI / 3), s * Math.sin(k * Math.PI / 3)];

// ---------- formas base (con la base en y=0, sin índices) ----------
const BASE = {};
function base(name) {
  if (BASE[name]) return BASE[name];
  let g;
  switch (name) {
    case 'cone6': g = new THREE.ConeGeometry(1, 1, 6).translate(0, .5, 0); break;
    case 'cone8': g = new THREE.ConeGeometry(1, 1, 8).translate(0, .5, 0); break;
    case 'cone4': g = new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4).translate(0, .5, 0); break;
    case 'ico0': g = new THREE.IcosahedronGeometry(1, 0); break;
    case 'ico1': g = new THREE.IcosahedronGeometry(1, 1); break;
    case 'ico2': g = new THREE.IcosahedronGeometry(1, 2); break;
    case 'oct1': g = new THREE.OctahedronGeometry(1, 1); break; // esfera ligera (32 triángulos) para copas y arbustos
    case 'frustum4': g = new THREE.CylinderGeometry(.78 * Math.SQRT1_2, Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4).translate(0, .5, 0); break; // pirámide trunca: base de lado 1, arriba .78
    case 'prism3': g = new THREE.CylinderGeometry(1, 1, 1, 3).translate(0, .5, 0); break; // prisma triangular (8 triángulos)
    case 'cyl6': g = new THREE.CylinderGeometry(1, 1, 1, 6).translate(0, .5, 0); break;
    case 'cyl12': g = new THREE.CylinderGeometry(1, 1, 1, 14).translate(0, .5, 0); break;
    case 'trunk': g = new THREE.CylinderGeometry(.8, 1, 1, 5, 1, true).translate(0, .5, 0); break; // tronco ligero (10 triángulos)
    case 'tower8': g = new THREE.CylinderGeometry(.62, 1, 1, 10).translate(0, .5, 0); break;
    case 'box': g = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0); break;
  }
  g = g.index ? g.toNonIndexed() : g;
  g.computeVertexNormals();
  return (BASE[name] = g);
}

// ---------- asentar: lo que se puso a la altura del pasto pero cae sobre arena o agua baja a su piso real ----------
// Junta las figuras que se tocan (una persona, una palma, una palapa con sus postes) y mueve el grupo
// entero a la altura del piso que tiene debajo. Solo toca grupos apoyados en un nivel «de piso» (pasto o arena).
export function asentar(P, rec, gr) {
  const n = rec.length, par = [...Array(n).keys()], f = i => par[i] === i ? i : (par[i] = f(par[i])), e = .004;
  const ord = [...Array(n).keys()].sort((a, b) => rec[a].x0 - rec[b].x0);
  for (let ii = 0; ii < n; ii++) { const a = rec[ord[ii]]; for (let jj = ii + 1; jj < n; jj++) { const b = rec[ord[jj]]; if (b.x0 > a.x1 + e) break; if (b.z0 <= a.z1 + e && a.z0 <= b.z1 + e && b.y0 <= a.y1 + e && a.y0 <= b.y1 + e) par[f(ord[ii])] = f(ord[jj]); } }
  const G = new Map();
  rec.forEach((r, i) => { const k = f(i); const c = G.get(k) || { y0: 1e9, list: [] }; c.list.push(r); c.y0 = Math.min(c.y0, r.y0); G.set(k, c); });
  for (const c of G.values()) {
    const lev = gr.levels.find(l => Math.abs(c.y0 - l) < .007); if (lev === undefined) continue;
    const base = c.list.filter(r => r.y0 < c.y0 + .01); let cx = 0, cz = 0; for (const r of base) { cx += (r.x0 + r.x1) / 2 / base.length; cz += (r.z0 + r.z1) / 2 / base.length; }
    const d = gr(cx, cz) - lev; if (Math.abs(d) < .008) continue;
    for (const r of c.list) { for (let k = r.s + 1; k < r.e; k += 3) P[k] += d; r.y0 += d; r.y1 += d; }
  }
}
// pon el piso de la loseta que se está armando (lo llaman las piezas de estados al crear su loseta)
export function setGround(edges, seed, T) {
  if (!edges) { Builder.ground = null; return; }
  const t = { edges, seed, id: seed }, WY = T * .35, BY = T * .62;
  const g = (x, z) => { const k = terrainAt(t, x, z, 1); return k === 'water' || k === 'sea' ? WY : k === 'beach' ? BY : T; };
  g.levels = [T, BY]; Builder.ground = edges.some(k => k === 'water' || k === 'sea' || k === 'beach') ? g : null;
}

// ---------- juntador de geometría ----------
export class Builder {
  static WIN = new Set(['3b6e8f', '5d7a94', '2f3a44', '7f9fb5', 'cfe6ee']); // colores de vidrio (ventanas)
  // role: marca de estación (0 nada · 1 pasto del piso · 2 árbol de hoja · 3 oyamel/conífera) + una fracción al azar por árbol
  // glow: se prende de noche (1 = ventana encendida, farol). Las ventanas se reconocen solas en shape(): pieza
  // delgadita con color de vidrio (Builder.WIN); ~3 de cada 4 encendidas.
  constructor() { this.p = []; this.n = []; this.c = []; this.s = []; this.a = []; this.g = []; this.role = 0; this.glow = 0; }
  // 29 nov: lo VERDE que nadie marcó (matas, palmeras, setos, nenúfares… de cualquier archivo) toma la marca 6 =
  // planta siempre verde: cambia poquito con la estación. Así ninguna loseta se queda fuera (dev/auditoria-estaciones.html).
  _push(v, n, col, sw) { this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.c.push(col.r, col.g, col.b); this.s.push(sw); this.a.push(this.role || (leafGreen(col) ? 6 : 0)); this.g.push(this.glow); }
  tri(a, b, c, col, hint = null, sw = 0) {
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
    if (hint && n.dot(hint) < 0) { [b, c] = [c, b]; n.negate(); }
    this._push(a, n, col, sw); this._push(b, n, col, sw); this._push(c, n, col, sw);
  }
  quad(a, b, c, d, col, hint) { this.tri(a, b, c, col, hint); this.tri(a, c, d, col, hint); }
  // triángulo con un color por vértice (degradados)
  triC(a, b, c, ca, cb, cc, hint = null) {
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
    if (hint && n.dot(hint) < 0) { [b, c] = [c, b]; [cb, cc] = [cc, cb]; n.negate(); }
    this._push(a, n, ca, 0); this._push(b, n, cb, 0); this._push(c, n, cc, 0);
  }
  // pone una forma base con posición, giro y escala; sway = cuánto se mece con el viento (más arriba, más)
  shape(name, pos, scale, col, { rot = null, sway = 0, jitter = 0, rand = Math.random } = {}) {
    const start = this.p.length;
    const g = base(name);
    const m = new THREE.Matrix4().compose(pos, rot ? new THREE.Quaternion().setFromEuler(rot) : new THREE.Quaternion(), scale);
    const nm = new THREE.Matrix3().getNormalMatrix(m);
    const color = col.clone();
    const og = this.glow;
    if (!og && Math.min(scale.x, scale.y, scale.z) <= .012 && Builder.WIN.has(col.getHexString())) {
      const h = Math.sin(pos.x * 71.3 + pos.y * 13.7 + pos.z * 37.9) * 43758.5453; this.glow = h - Math.floor(h) > .25 ? 1 : 0;
    }
    if (jitter) { const f = 1 + (rand() - .5) * jitter; color.r *= f; color.g *= f; color.b *= f; }
    const P = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3(), n = new THREE.Vector3();
    const round = name.startsWith('ico') || name.startsWith('oct');
    const minY = round ? -1 : 0;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i);
      const ly = (v.y - minY) / (round ? 2 : 1);
      v.applyMatrix4(m);
      n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
      this._push(v, n, color, sway * ly);
    }
    this.glow = og;
    if (Builder.ground) { // guarda la caja de la figura para asentar después (ver asentar())
      const P2 = this.p; let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
      for (let k = start; k < P2.length; k += 3) { const x = P2[k], y = P2[k + 1], z = P2[k + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
      (this.rec ||= []).push({ s: start, e: P2.length, x0, y0, z0, x1, y1, z1 });
    }
  }
  // techo de dos aguas
  gable(x, y, z, w, d, h, col, rotY = 0) {
    const o = this.role; this.role = 4; this.gable0(x, y, z, w, d, h, col, rotY); this.role = o;
  }
  gable0(x, y, z, w, d, h, col, rotY = 0) {
    const R = (vx, vy, vz) => { const c = Math.cos(rotY), s = Math.sin(rotY); return V(x + vx * c + vz * s, y + vy, z - vx * s + vz * c); };
    const a = R(-w / 2, 0, -d / 2), b = R(w / 2, 0, -d / 2), c = R(w / 2, 0, d / 2), e = R(-w / 2, 0, d / 2);
    const t1 = R(-w / 2, h, 0), t2 = R(w / 2, h, 0);
    this.quad(a, b, t2, t1, col, R(0, 1, -1).sub(R(0, 0, 0)));
    this.quad(e, c, t2, t1, col, R(0, 1, 1).sub(R(0, 0, 0)));
    const side = col.clone().multiplyScalar(.82);
    this.tri(a, e, t1, side, R(-1, 0, 0).sub(R(0, 0, 0)));
    this.tri(b, c, t2, side, R(1, 0, 0).sub(R(0, 0, 0)));
  }
  build() {
    if (this.rec && Builder.ground) asentar(this.p, this.rec, Builder.ground);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('aSway', new THREE.Float32BufferAttribute(this.s, 1));
    if (this.a.some(x => x)) g.setAttribute('aSeason', new THREE.Float32BufferAttribute(this.a, 1));
    if (this.g.some(x => x)) g.setAttribute('aGlow', new THREE.Float32BufferAttribute(this.g, 1));
    g.computeBoundingSphere();
    return g;
  }
}

// ---------- materiales ----------
// Material de todo lo fijo: colores por vértice y viento para árboles y trigo.
// Escalones de luz para el estilo ilustrado (tonos planos de caricatura).
let toonGrad = null;
const toonGrads = {};
// steps = tonos de la luz (0-255) de sombra a sol; por omisión los 3 de siempre
// soft = los tonos se funden en vez de cortar (se marcan menos las caras)
function toonGradient(steps = [150, 205, 255], soft = false) {
  const k = steps.join() + (soft ? 's' : ''); if (toonGrads[k]) return toonGrads[k];
  const t = new THREE.DataTexture(new Uint8Array(steps.flatMap(v => [v, v, v, 255])), steps.length, 1);
  t.minFilter = t.magFilter = soft ? THREE.LinearFilter : THREE.NearestFilter; t.needsUpdate = true;
  return toonGrads[k] = t;
}
export function makeLandMaterial(style, uniforms, extra = {}) {
  // style.toonSteps = tonos del toon; style.toonSoft = tonos fundidos; style.facet = caras planas; style.rough = brillo (plastilina); style.clearcoat = barniz; style.landFrag = GLSL extra sobre el color
  const m = style.toon
    ? new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient(style.toonSteps, style.toonSoft), ...extra })
    : style.clearcoat
      ? new THREE.MeshPhysicalMaterial({ vertexColors: true, flatShading: style.facet, roughness: style.rough ?? .86, metalness: 0, clearcoat: style.clearcoat, clearcoatRoughness: style.clearcoatRough ?? .3, ...extra })
      : new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: style.flat || style.facet, roughness: style.rough ?? .86, metalness: 0, ...extra });
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = uniforms.uTime;
    // noche: lo marcado (ventanas, faroles) se prende con luz cálida (uNight 0-1)
    sh.uniforms.uNight = uniforms.uNight || { value: 0 };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow;\nvarying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;\nuniform float uNight;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .82, .45), vGlow * uNight);\ntotalEmissiveRadiance += vec3(1., .7, .32) * vGlow * uNight * 1.4;');
    if (style.paint) {
      // textura de pincel y papel, en coordenadas del mundo (no se estira ni se repite a la vista)
      sh.vertexShader = sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvPW = (modelMatrix * vec4(transformed, 1.0)).xyz;').replace('#include <common>', '#include <common>\nvarying vec3 vPW;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPW;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          float st = sin(vPW.x * 41. + sin(vPW.z * 7.3) * 2.6) * sin(vPW.z * 33. + sin(vPW.x * 6.1) * 2.2);
          float gr = fract(sin(dot(floor(vPW.xz * 55.) + floor(vPW.y * 55.), vec2(12.9898, 78.233))) * 43758.5453);
          float big = sin(vPW.x * 2.1 + vPW.z * 1.3) * sin(vPW.z * 1.7 - vPW.x * .6);
          diffuseColor.rgb *= .94 + .06 * st + .05 * (gr - .5) + .05 * big;`);
    }
    if (style.landFrag) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + style.landFrag);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aSway;\nuniform float uTime;')
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(position);
        vec4 wp0 = modelMatrix * vec4(position, 1.0);
        float sw = aSway;
        transformed.x += sin(uTime * 1.9 + wp0.x * 1.7 + wp0.z * .9) * sw * .045;
        transformed.z += cos(uTime * 1.4 + wp0.z * 1.3 + wp0.x * .5) * sw * .03;`);
  };
  return m;
}
// Agua de las losetas: brillitos que se mueven.
export function makeWaterMaterial(style, uniforms) {
  const m = style.toon
    ? new THREE.MeshToonMaterial({ color: style.water.color, vertexColors: true, transparent: true, opacity: style.water.opacity, gradientMap: toonGradient(style.toonSteps, style.toonSoft) })
    : new THREE.MeshStandardMaterial({ color: style.water.color, vertexColors: true, transparent: true, opacity: style.water.opacity, roughness: .18, metalness: .05 });
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = uniforms.uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\nuniform float uTime;')
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        float w = sin(vWP.x * 9.0 + uTime * 1.6) * sin(vWP.z * 8.0 - uTime * 1.3) + sin((vWP.x + vWP.z) * 5.0 + uTime);
        gl_FragColor.rgb += smoothstep(1.35, 1.9, w) * .35;`);
  };
  return m;
}

// ---------- loseta ----------
const C = hex => new THREE.Color(hex);
export function buildTile(tile, style, { hasBuilding = false } = {}) {
  if (style.organic) return buildTileOrganic(tile, style, { hasBuilding });
  const b = new Builder(), w = new Builder();
  const rand = rng(tile.seed || tile.id * 7919);
  const s = style.gap, D = style.depth, T = style.slab, WY = T * .42;
  const cs = [...Array(7)].map((_, k) => corner(k % 6, s));
  const up = V(0, 1, 0);
  const isW = k => tile.edges[(k + 6) % 6] === 'water';
  // cuerpo: dos franjas y una rayita
  const bandY = -D * .42;
  for (let k = 0; k < 6; k++) {
    const [ax, az] = cs[k], [bx, bz] = cs[k + 1];
    const out = V((ax + bx) / 2, 0, (az + bz) / 2);
    b.quad(V(ax, 0, az), V(bx, 0, bz), V(bx, bandY + .02, bz), V(ax, bandY + .02, az), C(style.side[0]), out);
    b.quad(V(ax, bandY + .02, az), V(bx, bandY + .02, bz), V(bx, bandY - .02, bz), V(ax, bandY - .02, az), C(style.sideBand), out);
    b.quad(V(ax, bandY - .02, az), V(bx, bandY - .02, bz), V(bx, -D, bz), V(ax, -D, az), C(style.side[1]), out);
  }
  // capa de terreno por triángulo
  for (let k = 0; k < 6; k++) {
    const t = tile.edges[k], pal = style.terrain[t];
    const [ax, az] = cs[k], [bx, bz] = cs[k + 1];
    const out = V((ax + bx) / 2, 0, (az + bz) / 2);
    if (t === 'water') {
      b.tri(V(0, 0, 0), V(ax, 0, az), V(bx, 0, bz), C(style.bed), up);
      w.tri(V(0, WY, 0), V(ax, WY, az), V(bx, WY, bz), C('#ffffff'), up);
      w.quad(V(ax, 0, az), V(bx, 0, bz), V(bx, WY, bz), V(ax, WY, az), C('#ffffff'), out);
      continue;
    }
    // arriba: 4 triangulitos con tonos un poco distintos
    const P0 = V(0, T, 0), P1 = V(ax, T, az), P2 = V(bx, T, bz);
    const m01 = P0.clone().lerp(P1, .5), m12 = P1.clone().lerp(P2, .5), m20 = P2.clone().lerp(P0, .5);
    for (const [a, c, d] of [[P0, m01, m20], [m01, P1, m12], [m20, m12, P2], [m01, m12, m20]]) {
      const col = C(pal.top); const f = 1 + (rand() - .5) * .07; col.multiplyScalar(f);
      b.tri(a, c, d, col, up);
    }
    b.quad(V(ax, 0, az), V(bx, 0, bz), V(bx, T, bz), V(ax, T, az), C(pal.side), out);
    // paredes hacia el agua de la misma loseta, con espuma
    for (const [nk, [cx, cz]] of [[k - 1, cs[k]], [k + 1, cs[k + 1]]]) {
      if (!isW(nk)) continue;
      const [wx, wz] = corner(((nk % 6) + 6) % 6 + .5, s * .5);
      const hint = V(wx, 0, wz).sub(V(cx / 2, 0, cz / 2));
      b.quad(V(0, 0, 0), V(cx, 0, cz), V(cx, T, cz), V(0, T, 0), C(pal.side), hint);
      const off = hint.clone().normalize().multiplyScalar(.05);
      b.quad(V(0, WY + .004, 0), V(cx, WY + .004, cz), V(cx + off.x, WY + .004, cz + off.z), V(off.x, WY + .004, off.z), C(style.sea ? style.sea.foam : '#ffffff'), up);
    }
  }
  decorate(b, tile, style, rand, { hasBuilding, T, WY });
  return { land: b.build(), water: w.p.length ? w.build() : null };
}

// Punto al azar dentro del triángulo k (sin pegarse a la orilla ni, si hay edificio, al centro).
function pointIn(k, s, rand, avoidCenter) {
  const [ax, az] = corner(k, s * .86), [bx, bz] = corner(k + 1, s * .86);
  for (let i = 0; i < 12; i++) {
    let u = rand(), v = rand();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const x = ax * u + bx * v, z = az * u + bz * v;
    const d = Math.hypot(x, z);
    if (avoidCenter && d < .44) continue;
    if (d < .08) continue;
    return [x, z];
  }
  return null;
}

function decorate(b, tile, style, rand, { hasBuilding, T, WY }) {
  const s = style.gap;
  const pickC = arr => C(arr[Math.floor(rand() * arr.length)]);
  for (let k = 0; k < 6; k++) {
    const t = tile.edges[k];
    if (t === 'forest') {
      const n = 3 + Math.floor(rand() * 3);
      for (let i = 0; i < n; i++) {
        const p = pointIn(k, s, rand, hasBuilding); if (!p) continue;
        tree(b, style, p[0], T, p[1], .8 + rand() * .55, rand, pickC);
      }
    } else if (t === 'field') {
      const n = Math.round((14 + Math.floor(rand() * 6)) * (style.detail ?? 1));
      for (let i = 0; i < n; i++) {
        const p = pointIn(k, s, rand, hasBuilding); if (!p) continue;
        const h = .07 + rand() * .05;
        if (style.flat) b.shape('box', V(p[0], T, p[1]), V(.028, h, .028), pickC(style.wheat), { rot: new THREE.Euler(0, rand() * 3, 0), sway: 1.1 });
        else if (style.toon) b.shape('ico1', V(p[0], T + .035, p[1]), V(.05, .06, .05), pickC(style.wheat), { sway: 1 });
        else b.shape('cone6', V(p[0], T, p[1]), V(.026, h * 1.3, .026), pickC(style.wheat), { sway: 1.2 });
      }
      if (rand() < .25) { const p = pointIn(k, s, rand, hasBuilding); if (p) b.shape('cyl12', V(p[0], T + .045, p[1]), V(.05, .1, .05), C(style.wheat[0]).multiplyScalar(.9), { rot: new THREE.Euler(Math.PI / 2, 0, rand() * 3) }); }
    } else if (t === 'grass') {
      const r = rand();
      // matitas de pasto
      const nt = Math.round((5 + Math.floor(rand() * 4)) * (style.detail ?? 1));
      for (let i = 0; i < nt; i++) {
        const p = pointIn(k, s, rand, false); if (!p) continue;
        const col = C(style.terrain.grass.side).multiplyScalar(.9 + rand() * .2);
        for (let j = 0; j < 3; j++) b.shape('cone6', V(p[0] + (j - 1) * .014, T, p[1] + (j % 2) * .01), V(.012, .035 + rand() * .025, .012), col, { rot: new THREE.Euler((j - 1) * .35, 0, (j - 1) * .3), sway: .8 });
      }
      if (style.sheep && r < .32) { const p = pointIn(k, s, rand, hasBuilding); if (p) sheep(b, p[0], T, p[1], rand() * 6.28); }
      const nf = Math.floor(rand() * 4);
      for (let i = 0; i < nf; i++) {
        const p = pointIn(k, s, rand, hasBuilding); if (!p) continue;
        b.shape('ico0', V(p[0], T + .02, p[1]), V(.02, .02, .02), pickC(style.flower));
        b.shape('cone6', V(p[0], T, p[1]), V(.006, .02, .006), C(style.terrain.grass.side));
      }
      if (rand() < .3) { const p = pointIn(k, s, rand, hasBuilding); if (p) b.shape('ico1', V(p[0], T + .03, p[1]), V(.06, .045, .06), C(style.trees.round[0]), { jitter: .2, rand, sway: .3 }); }
      if (rand() < .2) { const p = pointIn(k, s, rand, hasBuilding); if (p) b.shape('ico0', V(p[0], T + .02, p[1]), V(.06, .04, .05), C(style.rock), { rot: new THREE.Euler(rand(), rand(), rand()), jitter: .15, rand }); }
    } else if (t === 'water') {
      if (rand() < .35) {
        const p = pointIn(k, s, rand, false);
        if (p) { b.shape('cyl12', V(p[0], WY + .003, p[1]), V(.055, .006, .055), C(style.lily)); if (rand() < .5) b.shape('ico0', V(p[0] + .02, WY + .02, p[1]), V(.016, .016, .016), C(style.flower[1])); }
      }
    }
  }
}

function tree(b, style, x, y, z, sc, rand, pickC) {
  const tr = style.trees;
  b.shape('cyl6', V(x, y, z), V(.022 * sc, .08 * sc, .022 * sc), C(tr.trunk));
  if (tr.shape === 'cone') {
    if (rand() < .78) {
      const col = pickC(tr.cone);
      b.shape('cone6', V(x, y + .05 * sc, z), V(.12 * sc, .22 * sc, .12 * sc), col, { sway: .5 * sc, rot: new THREE.Euler(0, rand(), 0) });
      b.shape('cone6', V(x, y + .16 * sc, z), V(.09 * sc, .18 * sc, .09 * sc), col.clone().multiplyScalar(1.08), { sway: .9 * sc, rot: new THREE.Euler(0, rand(), 0) });
    } else {
      b.shape('ico0', V(x, y + .17 * sc, z), V(.11 * sc, .12 * sc, .11 * sc), pickC(tr.round), { sway: 1.2 * sc, rot: new THREE.Euler(rand(), rand(), 0) });
    }
  } else {
    const col = rand() < .7 ? pickC(tr.cone) : pickC(tr.round);
    b.shape('ico2', V(x, y + .18 * sc, z), V(.1 * sc, .14 * sc, .1 * sc), col, { sway: 1 * sc });
    if (rand() < .4) b.shape('ico2', V(x + .04 * sc, y + .27 * sc, z), V(.065 * sc, .08 * sc, .065 * sc), col.clone().multiplyScalar(1.07), { sway: 1.4 * sc });
  }
}

export function sheep(b, x, y, z, yaw) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const R = (dx, dz) => [x + dx * c - dz * s, z + dx * s + dz * c];
  b.shape('ico1', V(x, y + .065, z), V(.07, .055, .05), C('#ffffff'), { rot: new THREE.Euler(0, -yaw, 0) });
  const [hx, hz] = R(.065, 0);
  b.shape('ico1', V(hx, y + .085, hz), V(.03, .03, .028), C('#3a3a46'));
  for (const [dx, dz] of [[.035, .025], [.035, -.025], [-.035, .025], [-.035, -.025]]) {
    const [lx, lz] = R(dx, dz);
    b.shape('cyl6', V(lx, y, lz), V(.008, .03, .008), C('#3a3a46'));
  }
}

// ---------- edificios ----------
// Devuelve un grupo: una pieza fija + partes que se animan (userData.anims).
export function buildBuilding(type, style, mats, seed = 1) {
  const rand = rng(seed);
  const b = new Builder();
  const g = new THREE.Group();
  const anims = [];
  const T = style.slab, toy = !!style.flat;
  const pad = toy ? '#d8c39a' : '#e6d7b8';
  b.shape('cyl12', V(0, T * .5, 0), V(.38, T * .5 + .02, .38), C(pad)); // llega hasta abajo: en playa (más baja) no flota
  const add = (geo, mat, pos, kind, speed = 1) => { const m = new THREE.Mesh(geo, mat); m.position.copy(pos); m.castShadow = true; g.add(m); anims.push({ obj: m, kind, speed }); return m; };
  const y = T + .02;
  switch (type) {
    case 'sawmill': {
      b.shape('box', V(-.06, y, -.06), V(.3, .19, .22), C(toy ? '#b5652e' : '#b98557'));
      b.gable(-.06, y + .19, -.06, .34, .26, .13, C(toy ? '#7a3b1e' : '#8a5a3c'));
      b.shape('box', V(-.06, y, .052), V(.07, .11, .01), C('#4a2a14'));
      b.shape('box', V(-.15, y + .08, .052), V(.05, .05, .01), C('#ffe8a3'));
      for (const [px, py, pz] of [[.14, .035, .16], [.14, .035, .24], [.14, .095, .2]]) b.shape('cyl12', V(px - .13, y + py - .035, pz), V(.035, .26, .035), C(toy ? '#c08552' : '#c9a27a'), { rot: new THREE.Euler(0, 0, Math.PI / 2) });
      b.shape('cyl6', V(.2, y, -.12), V(.05, .06, .05), C('#a0703f'));
      const sb = new Builder();
      sb.shape('cyl12', V(0, -.005, 0), V(.075, .01, .075), C('#cfd6de'), { rot: new THREE.Euler(Math.PI / 2, 0, 0) });
      for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; sb.shape('cone6', V(Math.cos(a) * .075, Math.sin(a) * .075, 0), V(.012, .02, .006), C('#9aa5b1'), { rot: new THREE.Euler(0, 0, a - Math.PI / 2) }); }
      add(sb.build(), mats.land, V(.19, y + .1, -.02), 'spinZ', 5);
      break;
    }
    case 'mill': {
      b.shape('tower8', V(0, y, 0), V(.16, .46, .16), C(toy ? '#fff3e0' : '#f6eddc'));
      b.shape('cone8', V(0, y + .46, 0), V(.14, .17, .14), C(toy ? '#e8590c' : '#c8553d'));
      b.shape('box', V(0, y, .145), V(.06, .1, .02), C('#5a3a22'));
      b.shape('box', V(0, y + .24, .115), V(.04, .05, .02), C('#5a3a22'));
      const blades = new Builder();
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
        blades.shape('box', V(ca * .16, sa * .16, 0), V(.016, .32, .012), C('#7a4a2a'), { rot: new THREE.Euler(0, 0, a - Math.PI / 2) });
        blades.shape('box', V(ca * .19 - sa * .03, sa * .19 + ca * .03, .004), V(.055, .24, .006), C(toy ? '#ffffff' : '#fbf6ec'), { rot: new THREE.Euler(0, 0, a - Math.PI / 2) });
      }
      blades.shape('cyl12', V(0, 0, -.01), V(.03, .04, .03), C('#5a3a22'), { rot: new THREE.Euler(Math.PI / 2, 0, 0) });
      // las aspas miran hacia la cámara inicial
      add(blades.build(), mats.land, V(0, y + .42, .2), 'spinZ', 1.3);
      break;
    }
    case 'lighthouse': {
      b.shape('ico1', V(0, T, 0), V(.24, .1, .22), C(toy ? '#a9b4bf' : '#cfc6b8'), { jitter: .1, rand });
      const segs = 5, h = .1;
      for (let i = 0; i < segs; i++) {
        const r0 = .13 - i * .012, r1 = .13 - (i + 1) * .012;
        const geo = new THREE.CylinderGeometry(r1, r0, h, 14).translate(0, h / 2, 0).toNonIndexed(); geo.computeVertexNormals();
        BASE['lh' + i] = geo;
        b.shape('lh' + i, V(0, y + .06 + i * h, 0), V(1, 1, 1), C(i % 2 ? '#ffffff' : (toy ? '#e03131' : '#c8553d')));
      }
      const top = y + .06 + segs * h;
      b.shape('cyl12', V(0, top, 0), V(.1, .025, .1), C('#3d3d4a'));
      b.shape('cone8', V(0, top + .1, 0), V(.08, .09, .08), C(toy ? '#e03131' : '#c8553d'));
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, .075, 12), new THREE.MeshBasicMaterial({ color: '#fff1a8' }));
      lamp.position.set(0, top + .062, 0); g.add(lamp); anims.push({ obj: lamp, kind: 'glow', speed: 1 });
      const beamGeo = new THREE.ConeGeometry(.16, 1.5, 16, 1, true).translate(0, -.75, 0).rotateZ(Math.PI / 2);
      const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      const piv = new THREE.Group(); piv.position.set(0, top + .062, 0); piv.add(beam); g.add(piv);
      beam.userData.noOutline = true;
      anims.push({ obj: piv, kind: 'spinY', speed: 1.1 });
      break;
    }
    case 'farm': {
      const barnRed = C(toy ? '#e03131' : '#b5563f');
      b.shape('box', V(-.05, y, -.04), V(.26, .17, .2), barnRed);
      b.gable(-.05, y + .17, -.04, .3, .24, .12, C(toy ? '#5c3b28' : '#6e5545'), Math.PI / 2);
      b.shape('box', V(-.05, y, .062), V(.08, .11, .008), C('#ffffff'));
      b.shape('box', V(-.05, y + .02, .067), V(.07, .012, .004), barnRed, { rot: new THREE.Euler(0, 0, .9) });
      b.shape('cyl12', V(.17, y, -.1), V(.065, .3, .065), C(toy ? '#a5b8c8' : '#c4c9cc'));
      b.shape('ico2', V(.17, y + .3, -.1), V(.065, .05, .065), C(toy ? '#748ea6' : '#9aa4aa'));
      b.shape('cyl12', V(.16, y + .045, .15), V(.05, .1, .05), C(style.wheat[0]), { rot: new THREE.Euler(Math.PI / 2, 0, .3) });
      for (let i = 0; i < 7; i++) { const a = -0.3 + i * .42; b.shape('box', V(Math.cos(a) * .3, y, Math.sin(a) * .3 + .02), V(.015, .06, .015), C('#f1e3c8')); }
      sheep(b, .02, y, .2, .5); sheep(b, -.2, y, .17, 2.4);
      break;
    }
    case 'village': {
      const walls = toy ? '#fff8ec' : '#f7efe2';
      const roofs = toy ? ['#e8590c', '#1c7ed6', '#d6336c'] : ['#c8553d', '#6f8fae', '#d9a05b'];
      const houses = [[-.13, -.08, .17, 0], [.13, -.1, .15, .5], [0, .14, .15, -.3]];
      houses.forEach(([x, z, sz, r], i) => {
        b.shape('box', V(x, y, z), V(sz, sz * .8, sz * .85), C(walls), { rot: new THREE.Euler(0, r, 0) });
        b.gable(x, y + sz * .8, z, sz * 1.15, sz * 1.0, sz * .55, C(roofs[i]), r);
        const dx = Math.sin(r) * sz * .43, dz = Math.cos(r) * sz * .43;
        b.shape('box', V(x + dx, y, z + dz), V(.035, .06, .01), C('#6b4226'), { rot: new THREE.Euler(0, r, 0) });
        b.shape('box', V(x + sz * .25, y + sz * .9, z - sz * .1), V(.025, .07, .025), C('#8a7a6a'));
        anims.push({ kind: 'smoke', pos: V(x + sz * .25, y + sz * .9 + .08, z - sz * .1), t: rand() * 2 });
      });
      b.shape('cyl12', V(.18, y, .1), V(.04, .04, .04), C('#9aa5b1'));
      break;
    }
    default: {
      // edificios genéricos nuevos (js/buildings.js): devuelven dónde sale humo
      const fx = { part: (fn, pos, kind, speed, o = {}) => { const sb = new Builder(); fn(sb); add(sb.build(), mats.land, pos, kind, speed); Object.assign(anims[anims.length - 1], { y0: pos.y, amp: o.amp || .03, ph: rand() * 6 }); } };
      const smoke = BUILDERS[type]?.(b, y, rand, fx);
      if (Array.isArray(smoke)) for (const pos of smoke) anims.push({ kind: 'smoke', pos, t: rand() * 2 });
    }
  }
  const mesh = new THREE.Mesh(b.build(), mats.land);
  mesh.castShadow = true; mesh.receiveShadow = true;
  g.add(mesh);
  g.userData.anims = anims;
  return g;
}

// Hexágono plano (para las marcas de dónde se puede poner).
export function hexRing(inner, outer) {
  return new THREE.RingGeometry(inner, outer, 6, 1).rotateX(-Math.PI / 2);
}

// ---------- losetas orgánicas (estilo acuarela) ----------
// La loseta se parte en muchos triangulitos y cada punto toma el terreno de su orilla, pero con la
// frontera ondulada por ruido. El ruido se apaga en el borde, así dos losetas vecinas que coinciden
// se ven como un solo terreno. El agua es un plano: la tierra más alta asoma y dibuja la orilla.
const EDGE_N = [30, 90, 150].map(a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)]);
const hexDist = (x, z, s) => Math.max(...EDGE_N.map(([nx, nz]) => Math.abs(x * nx + z * nz))) / (s * SQ3 / 2);
function organicNoise(x, z, k) {
  return Math.sin(x * 3.1 + k) * Math.sin(z * 2.7 - k * .7) * .6 + Math.sin((x + z) * 5.3 + k * 1.3) * .28 + Math.sin((x - z) * 8.1 - k) * .12;
}
// Si una orilla no encaja con la vecina, el terreno «más fuerte» de la vecina se mete un poco en
// esta loseta con borde ondulado; así no queda un corte recto (p. ej. agua contra pasto).
// Solo una de las dos losetas recibe la franja (la de terreno más débil), así siempre embona.
const RANK = { sea: -.5, water: 0, beach: .3, town: .5, field: 1, snow: 1.5, desert: 1.7, forest: 2, jungle: 2.2, hill: 2.5, grass: 3 };
const isW = t => t === 'water' || t === 'sea';
export function terrainAt(tile, x, z, s = 1) {
  const k0 = Math.floor(((Math.atan2(z, x) / (Math.PI / 3)) % 6 + 6) % 6);
  const nb = tile.nb?.[k0];
  const own = tile.edges[k0];
  if (nb && nb !== own && RANK[nb] > RANK[own]) {
    const [nx, nz] = EDGE_N_ALL[k0];
    const dRim = s * SQ3 / 2 - (x * nx + z * nz);
    const along = (-x * nz + z * nx) / s;            // -0.5 … 0.5 a lo largo de la orilla
    const taper = Math.max(0, Math.cos(along * Math.PI * .95));
    const band = (.17 + .08 * Math.sin(along * 9 + tile.seed % 7) + .05 * Math.sin(along * 23 + k0)) * taper;
    if (dRim < band) return nb;
  }
  // río de la forma de la isla: un cauce que une sus dos orillas de agua pasando por el centro
  if (tile.river) {
    const [a, b] = tile.river.map(k => EDGE_N_ALL[k].map(v => v * s * SQ3 / 2));
    const seg = (p) => { const L = p[0] * p[0] + p[1] * p[1], u = Math.max(0, Math.min(1, (x * p[0] + z * p[1]) / L)); return Math.hypot(x - p[0] * u, z - p[1] * u); };
    if (Math.min(seg(a), seg(b)) < s * (.17 + .04 * organicNoise(x * 3, z * 3, tile.seed % 13))) return 'water';
  }
  const fade = Math.max(0, Math.min(1, (1 - hexDist(x, z, s)) / .5));
  const a2 = Math.atan2(z, x) + organicNoise(x, z, (tile.seed % 1000) * .01) * .85 * fade;
  return tile.edges[Math.floor(((a2 / (Math.PI / 3)) % 6 + 6) % 6)];
}
const EDGE_N_ALL = [...Array(6)].map((_, k) => [Math.cos((30 + 60 * k) * Math.PI / 180), Math.sin((30 + 60 * k) * Math.PI / 180)]);

// Busca el punto exacto donde cambia el terreno entre p y q (para orillas lisas, sin escalones).
function cutPoint(terr, p, q) {
  const t0 = terr(p[0], p[1]);
  let lo = 0, hi = 1;
  for (let i = 0; i < 7; i++) {
    const mid = (lo + hi) / 2;
    if (terr(p[0] + (q[0] - p[0]) * mid, p[1] + (q[1] - p[1]) * mid) === t0) lo = mid; else hi = mid;
  }
  const t = (lo + hi) / 2;
  return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
}

export function buildTileOrganic(tile, style, { hasBuilding = false, bare = false } = {}) {
  const b = new Builder(), w = new Builder();
  const rand = rng(tile.seed || tile.id * 7919);
  const s = style.gap, D = style.depth, T = style.slab, WY = T * .35, BED = T * .35 - .07;
  const N = 9;
  const cs = [...Array(7)].map((_, k) => corner(k % 6, s));
  const up = V(0, 1, 0);
  const U = tile.upgrade, CEN = tile.center !== false, volc = U === 'volcan' || U === 'nevado';
  // cenote: hoyo redondo de agua entre selva · cañón: río que corta el desierto
  // el río del cañón cruza hacia sus orillas de agua (así sigue en las losetas vecinas)
  const wk = tile.edges.findIndex(isW);
  const cRot = wk >= 0 ? (wk + .5) * Math.PI / 3 : (tile.seed % 3) * Math.PI / 3, cC = Math.cos(cRot), cS = Math.sin(cRot);
  const terr = U === 'cenote' ? (x, z) => Math.hypot(x, z) < .38 + .04 * organicNoise(x * 4, z * 4, 1) ? 'water' : terrainAt(tile, x, z, s) // el agua de sus orillas llega al cenote
    : U === 'canon' ? (x, z) => Math.abs(x * cS - z * cC) < .1 + .03 * organicNoise(x * 4, z * 4, 2) ? 'water' : 'desert'
    : (x, z) => terrainAt(tile, x, z, s);
  const hOf = t => isW(t) ? BED : t === 'beach' ? T * .62 : T;
  const rimK = (x, z, w) => Math.max(0, Math.min(1, (1 - hexDist(x, z, s)) / w));
  // cerro: loma que sube hacia sus orillas (al centro si es todo cerro) y baja a cero en el borde,
  // así embona con la loseta vecina
  const hills = [0, 1, 2, 3, 4, 5].filter(k => tile.edges[k] === 'hill');
  const hp = hills.reduce((a, k) => { const m = [(cs[k][0] + cs[k + 1][0]) * .5, (cs[k][1] + cs[k + 1][1]) * .5]; return [a[0] + m[0] * .5 / hills.length, a[1] + m[1] * .5 / hills.length]; }, [0, 0]);
  const hAmp = hills.length ? (.08 + .055 * hills.length) * (U === 'minero' || U === 'faldas' ? 1.6 : tile.peak ? 2.3 * (tile.alt || 1) : 1) : 0, hR = .55 + .08 * hills.length;
  // volcán: cono alto con cráter
  const VA = .9 * (tile.alt || 1);
  const volcano = (x, z) => {
    const d = Math.hypot(x, z), cone = v => Math.pow(Math.max(0, 1 - v / .98), 1.7);
    const h = d < .13 && tile.crater !== false ? cone(.13) - (.13 - d) * 1.1 : cone(d);
    return VA * h * rimK(x, z, .2) * (1 + .06 * organicNoise(x * 5, z * 5, 3));
  };
  const bump = (x, z) => {
    if (volc && CEN) return volcano(x, z); // las demás losetas del grupo quedan como faldas
    if (!hAmp) return 0;
    let f = Math.max(0, 1 - Math.hypot(x - hp[0], z - hp[1]) / hR); f = f * f * (3 - 2 * f);
    // con edificio, el centro queda plano para su base
    if (hasBuilding) { let q = Math.max(0, Math.min(1, (Math.hypot(x, z) - .44) / .28)); f *= q * q * (3 - 2 * q); }
    const rim = Math.max(0, Math.min(1, (1 - hexDist(x, z, s)) / .28));
    if (!f || !rim) return 0;
    // junto a otro terreno la loma baja en rampa hasta el piso (sin acantilado): cuánto cerro hay alrededor
    let n = 0;
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = i < 8 ? .12 : .24; if (terr(x + Math.cos(a) * r, z + Math.sin(a) * r) === 'hill') n++; }
    let k = Math.max(0, Math.min(1, (n / 16 - .45) * 2.4)); k = k * k * (3 - 2 * k);
    return hAmp * f * rim * k * (1 + .18 * organicNoise(x * 3.3, z * 3.3, 4));
  };
  const extra = (t, x, z) => {
    if (t === 'hill') return bump(x, z);
    if (U === 'dunas' && t === 'desert') { const w = Math.sin(x * 5.5 + z * 2.2 + organicNoise(x * 2, z * 2, 5) * 1.8) * .5 + .5; return .15 * w * w * rimK(x, z, .3); }
    if (U === 'canon' && t === 'desert') return .2 * rimK(x, z, .3);
    if (U === 'cenote' && t === 'jungle') return .09 * rimK(x, z, .3);
    return 0;
  };
  const H = (t, x, z) => hOf(t) + extra(t, x, z);
  const cropK = tile.crop || style.crop || 'milpa', crop = style.mx && CROPS[cropK];
  const soilS = crop && seasonSoil(cropK, tile.season);
  const pal = t => (t === 'town' && tile.upgrade === 'city' && style.terrain.city) ? style.terrain.city
    : (t === 'field' && crop) ? (soilS ? { top: soilS[0], side: soilS[1] } : { top: crop.soil, side: crop.soilSide }) : style.terrain[t];
  const colOf = (t, x, z) => {
    const c = C(t === 'water' ? style.bed : t === 'sea' ? pal(t).bed : pal(t).top);
    if (t === 'hill' && volc && CEN) {
      const k = bump(x, z) / VA;
      c.set('#9a8a70').lerp(C('#6e6258'), Math.min(1, k * 1.5));
      if (k > (U === 'nevado' ? .3 : .55) - (tile.season === 'invierno' ? .14 + (tile.snow ?? .25) * .2 : 0) + organicNoise(x * 6, z * 6, 8) * .08) c.set('#f4f6f8');
      if (Math.hypot(x, z) < .13 && tile.crater !== false) c.set('#4e443e');
    } else if (t === 'hill' && volc) {
      const k = bump(x, z) / Math.max(hAmp, .01);
      c.set('#8a7c68').lerp(C('#5e544c'), Math.min(1, k + organicNoise(x * 3, z * 3, 2) * .2));
      if ((U === 'nevado' || tile.season === 'invierno') && k > .45 + (U === 'nevado' ? 0 : .25 - (tile.snow ?? .25) * .3) + organicNoise(x * 6, z * 6, 8) * .15) c.set('#f4f6f8');
    } else if (t === 'hill') {
      c.lerp(C(pal(t).rock), Math.min(1, bump(x, z) / Math.max(hAmp, .01) * 1.1 + organicNoise(x * 3, z * 3, 2) * .25));
      // invierno: los cerros altos (sierras, cerro de la isla) amanecen nevados arriba
      if (tile.season === 'invierno' && (tile.peak || tile.sierra) && bump(x, z) / Math.max(hAmp, .01) > .72 - (tile.snow ?? .25) * .35 + organicNoise(x * 6, z * 6, 8) * .1) c.set('#f4f6f8');
    }
    if (U === 'canon' && t === 'desert') c.lerp(C('#e0a070'), .35);
    if (U === 'dunas' && t === 'desert') c.lerp(C('#fbeac0'), Math.min(1, extra(t, x, z) * 9)).lerp(C('#d9b077'), Math.max(0, .5 - extra(t, x, z) * 12) * .5);
    if (t === 'beach') c.lerp(C('#fbecc4'), Math.max(0, organicNoise(x * 4, z * 1.2, 3)) * .6);
    if (t === 'jungle') c.lerp(C('#4a8a3c'), Math.max(0, organicNoise(x * 2.2, z * 2.2, 6)) * .6);
    if (t === 'grass') c.lerp(C(style.terrain.grass.side), Math.max(0, organicNoise(x * 1.7, z * 1.7, 3)) * .5);
    if (t === 'desert') c.lerp(C('#e2b980'), Math.max(0, organicNoise(x * 2.4, z * 1.4, 7)) * .6);
    if (t === 'snow') c.lerp(C('#d9e4f0'), Math.max(0, organicNoise(x * 2, z * 2, 11)) * .7);
    // campo: manchas pintadas en la misma tierra (verdosas y doradas), sin piezas extra
    if (t === 'field' && crop && cropK === 'campo') {
      const n1 = organicNoise(x * 2.3 + 1.7, z * 2.3, 5), n2 = organicNoise(x * 3.1, z * 3.1 - 2, 9);
      c.lerp(C(soilS ? soilS[2] : '#c9c15a'), Math.max(0, n1) * .55).lerp(C(soilS ? soilS[3] : '#efd27a'), Math.max(0, n2) * .5);
    }
    return c;
  };
  let anyWater = false;
  const anySea = tile.edges.includes('sea') || U === 'cenote', wCells = [];
  const wTint = t => C(t === 'sea' ? style.terrain.sea.tint : U === 'cenote' ? '#c4ffe6' : waterTint(tile.season) || '#ffffff');
  const poly = (pts, t) => {
    if (isW(t)) { anyWater = true; if (anySea) wCells.push([pts, t]); }
    const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cz = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    const col = colOf(t, cx, cz);
    const P3 = p => V(p[0], H(t, p[0], p[1]), p[1]);
    b.role = SEASON_FLOOR[t] && !(t === 'hill' && volc) && !(col.r > .9 && col.g > .9 && col.b > .9) ? 1 : 0; // lo nevado ya no se pinta
    for (let i = 1; i < pts.length - 1; i++) b.tri(P3(pts[0]), P3(pts[i]), P3(pts[i + 1]), col, up);
    b.role = 0;
  };
  // pared de la orilla entre dos terrenos de distinta altura
  // tA es el terreno del vértice A (el que quedó solo en el triangulito): con él se sabe hacia dónde mira la pared
  const bank = (p, q, tA, tB, A) => {
    const aP = H(tA, p[0], p[1]), bP = H(tB, p[0], p[1]), aQ = H(tA, q[0], q[1]), bQ = H(tB, q[0], q[1]);
    if (Math.abs(aP - bP) < 1e-4 && Math.abs(aQ - bQ) < 1e-4) return;
    const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const land = H(tA, mid[0], mid[1]) > H(tB, mid[0], mid[1]) ? tA : tB;
    const col = C(U === 'canon' ? '#b8603e' : U === 'cenote' ? '#a39a8e' : style.terrain[land].side);
    // la normal apunta hacia el lado bajo: hacia A si A es lo bajo, al revés si A es lo alto
    const dx = q[0] - p[0], dz = q[1] - p[1];
    let n = V(-dz, 0, dx);
    const towardA = n.x * (A[0] - mid[0]) + n.z * (A[1] - mid[1]) > 0;
    if (towardA === (land === tA)) n.negate();
    const lp = Math.min(aP, bP), lq = Math.min(aQ, bQ), hp = Math.max(aP, bP), hq = Math.max(aQ, bQ);
    // cañón: pared en capas de roca
    if (U === 'canon') { const bands = ['#9c4a32', '#c06a44', '#a9553a', '#d68a58']; for (let i = 0; i < 4; i++) { const f0 = i / 4, f1 = (i + 1) / 4; b.quad(V(p[0], lp + (hp - lp) * f0, p[1]), V(q[0], lq + (hq - lq) * f0, q[1]), V(q[0], lq + (hq - lq) * f1, q[1]), V(p[0], lp + (hp - lp) * f1, p[1]), C(bands[i]), n); } return; }
    b.quad(V(p[0], lp, p[1]), V(q[0], lq, q[1]), V(q[0], hq, q[1]), V(p[0], hp, p[1]), col, n);
  };
  // triangulito: si mezcla terrenos, se corta justo en la frontera
  const cell = (pts, depth = 0) => {
    const ts = pts.map(p => terr(p[0], p[1]));
    if (ts[0] === ts[1] && ts[1] === ts[2]) return poly(pts, ts[0]);
    if (ts[0] !== ts[1] && ts[1] !== ts[2] && ts[0] !== ts[2]) {
      if (depth > 1) return poly(pts, ts[0]);
      const c = [(pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3];
      for (let i = 0; i < 3; i++) cell([pts[i], pts[(i + 1) % 3], c], depth + 1);
      return;
    }
    // el vértice distinto
    const odd = ts[0] === ts[1] ? 2 : ts[0] === ts[2] ? 1 : 0;
    const A = pts[odd], Bp = pts[(odd + 1) % 3], Cp = pts[(odd + 2) % 3];
    const tOdd = ts[odd], tOther = ts[(odd + 1) % 3];
    const c1 = cutPoint(terr, A, Bp), c2 = cutPoint(terr, A, Cp);
    poly([A, c1, c2], tOdd);
    poly([c1, Bp, Cp, c2], tOther);
    bank(c1, c2, tOdd, tOther, A);
  };
  for (let k = 0; k < 6; k++) {
    const [ax, az] = cs[k], [bx, bz] = cs[k + 1];
    const P = (i, j) => [ax * (i - j) / N + bx * j / N, az * (i - j) / N + bz * j / N];
    for (let i = 0; i < N; i++) for (let j = 0; j <= i; j++) {
      cell([P(i, j), P(i + 1, j), P(i + 1, j + 1)]);
      if (j < i) cell([P(i, j), P(i + 1, j + 1), P(i, j + 1)]);
    }
    // canto, también cortado donde cambia el terreno
    const out = V((ax + bx) / 2, 0, (az + bz) / 2);
    for (let j = 0; j < N; j++) {
      const p0 = P(N, j), p1 = P(N, j + 1);
      const t0 = terr(p0[0], p0[1]), t1 = terr(p1[0], p1[1]);
      const segs = t0 === t1 ? [[p0, p1, t0]] : (() => { const c = cutPoint(terr, p0, p1); return [[p0, c, t0], [c, p1, t1]]; })();
      for (const [q0, q1, t] of segs) {
        const h = hOf(t), top = C(style.side[0]), bot = C(style.side[1]);
        const lip = isW(t) ? top : C(pal(t).side);
        const yl = -.05;
        b.role = SEASON_FLOOR[t] ? 1 : 0; // el canto de pasto cambia con el piso (si no, quedaba una franja verde en invierno)
        b.triC(V(q0[0], yl, q0[1]), V(q1[0], yl, q1[1]), V(q1[0], h, q1[1]), lip, lip, lip, out);
        b.triC(V(q0[0], yl, q0[1]), V(q1[0], h, q1[1]), V(q0[0], h, q0[1]), lip, lip, lip, out);
        b.role = 0;
        b.triC(V(q0[0], -D, q0[1]), V(q1[0], -D, q1[1]), V(q1[0], yl, q1[1]), bot, bot, top, out);
        b.triC(V(q0[0], -D, q0[1]), V(q1[0], yl, q1[1]), V(q0[0], yl, q0[1]), bot, top, top, out);
        if (isW(t)) w.quad(V(q0[0], BED, q0[1]), V(q1[0], BED, q1[1]), V(q1[0], WY, q1[1]), V(q0[0], WY, q0[1]), wTint(t), out);
      }
    }
  }
  // superficie del agua: un solo plano; si hay mar, por pedacitos para pintar el mar más hondo
  if (anySea) for (const [pts, t] of wCells) { const col = wTint(t); for (let i = 1; i < pts.length - 1; i++) w.tri(V(pts[0][0], WY, pts[0][1]), V(pts[i][0], WY, pts[i][1]), V(pts[i + 1][0], WY, pts[i + 1][1]), col, up); }
  else if (anyWater) for (let k = 0; k < 6; k++) {
    const [ax, az] = cs[k], [bx, bz] = cs[k + 1];
    w.tri(V(0, WY, 0), V(ax, WY, az), V(bx, WY, bz), wTint('water'), up);
  }
  if (!bare) decorateOrganic(b, tile, style, rand, { hasBuilding, T, WY, terr, s, gy: (x, z) => H(terr(x, z), x, z) }); // bare: piso limpio (medianos que dibujan todo)
  // estación de la loseta: colores de lo marcado (pasto, árboles, oyameles, techos)
  if (tile.season) paintSeason(b, tile);
  return { land: b.build(), water: w.p.length ? w.build() : null };
}

function decorateOrganic(b, tile, style, rand, { hasBuilding, T, WY, terr, s, gy }) {
  // hacienda: el casco va al centro (como un edificio: lo demás se hace a un lado); con oficio encima no sale
  const casco = tile.upgrade === 'hacienda' && !hasBuilding;
  if (casco) hasBuilding = true;
  const pickC = arr => C(arr[Math.floor(rand() * arr.length)]);
  const spot = () => {
    for (let i = 0; i < 10; i++) {
      const x = (rand() * 2 - 1) * s, z = (rand() * 2 - 1) * s;
      const d = hexDist(x, z, s);
      if (d > .9) continue;
      if (hasBuilding && Math.hypot(x, z) < clear) continue;
      if (avoid.some(([ax, az, ar]) => Math.hypot(ax - x, az - z) < ar)) continue;
      return [x, z];
    }
    return null;
  };
  const U = tile.upgrade, CEN = tile.center !== false;
  const avoid = []; // lo que ocupa la variante de la loseta (abajo)
  const occ = []; // casas, capilla, kiosko… (los adornos de temporada se acomodan alrededor)
  // cenote y cañón cambian el terreno de la loseta: los adornos siguen al terreno que se ve
  const count = U === 'cenote' ? t => (t === 'jungle' ? 4 : 0) : U === 'canon' ? t => (t === 'desert' ? 2 : 0)
    : t => tile.edges.filter(e => e === t).length;
  // con edificio, el centro queda libre (más en bosque: los árboles altos lo tapaban)
  const clear = count('forest') ? .64 : .52;
  // variante de la loseta genérica (pedregal, pirul, garzas…): solo sin evolución ni oficio; lo que ocupa va en avoid
  if (style.mx && !U && !hasBuilding) { const vr = variantOf(tile); if (vr) drawVariant(b, vr, tile, { T, WY, s, terr, gy, spot, avoid, hexDist }); }
  // lo que un oficio vecino hizo con la loseta (pradera en flor, embarcadero, calle de puestos…): también con avoid
  if (style.mx && OFICIO_FLOOR.has(U)) drawOficioFloor(b, U, tile, { T, WY, s, terr, gy, spot, avoid, hexDist });
  // bosque tupido: árboles de varias bolas, juntos
  const nTrees = Math.round(count('forest') * (U === 'monarca' ? 3 : U === 'lenieros' ? 2.6 : 4.6)); // con leñeros, monte más ralo // los oyameles con mariposas pesan más: menos y más grandes
  for (let i = 0, placed = 0; i < nTrees * 4 && placed < nTrees; i++) {
    const p = spot(); if (!p || terr(p[0], p[1]) !== 'forest') continue;
    placed++;
    if (U === 'monarca') { if (CEN && Math.hypot(p[0], p[1]) < .36) { placed--; continue; } monarchFir(b, p[0], T, p[1], .85 + rand() * .4, rand); }
    else if (U === 'niebla') { if (rand() < .6) fir(b, p[0], T, p[1], .9 + rand() * .45, rand); else paintTree(b, { ...style, trees: { ...style.trees, cone: ['#3f7f78', '#4a8a80', '#37706c'] } }, p[0], T, p[1], .85 + rand() * .4, rand, pickC); }
    else if (style.mx && rand() < .55) fir(b, p[0], T, p[1], .85 + rand() * .45, rand);
    else paintTree(b, style, p[0], T, p[1], .85 + rand() * .45, rand, pickC);
  }
  // santuario de la monarca: el oyamel gigante (solo en el centro) y mariposas volando
  if (U === 'monarca') {
    if (CEN) monarchFir(b, 0, T, 0, 2.4, rand);
    // las monarcas llegan en invierno: con otra estación no vuelan (se gasta el azar igual)
    const mb = !tile.season || tile.season === 'invierno' ? b : SINK;
    for (let i = 0; i < 18; i++) { const p = spot(); if (p) butterfly(mb, p[0], T + .18 + rand() * .25, p[1], rand() * 6.28, 1.5, .026); }
  }
  // bosque de niebla: nubes bajas entre los árboles
  if (U === 'niebla') for (let i = 0, n = 0; i < 40 && n < 5; i++) {
    const p = spot(); if (!p || hexDist(p[0], p[1], s) > .7) continue;
    puff(b, p[0], gy(p[0], p[1]) + .2 + rand() * .1, p[1], 1.3 + rand() * .6, '#f4f6f4', rand); n++;
  }
  if (style.mx) decorateMx(b, tile, style, rand, { hasBuilding, T, WY, terr, s, spot, count, gy, avoid, occ });
  // desierto: sahuaros, biznagas, nopales, piedras rojizas y matas secas
  if (count('desert')) {
    const dk = U === 'dunas' ? .3 : U === 'canon' ? .5 : 1;
    const pick = (want, fn) => { for (let i = 0, n = 0; i < want * 4 && n < want; i++) { const p = spot(); if (!p || terr(p[0], p[1]) !== 'desert') continue; n++; fn(p[0], p[1]); } };
    pick(Math.round(dk * count('desert') * .9), (x, z) => saguaro(b, x, gy(x, z), z, .85 + rand() * .4, rand));
    pick(Math.round(dk * count('desert') * 1.4), (x, z) => barrel(b, x, gy(x, z), z, .8 + rand() * .4, rand));
    pick(Math.round(dk * count('desert') * .5), (x, z) => nopal(b, x, gy(x, z), z, .8 + rand() * .3, rand));
    pick(Math.round(dk * count('desert') * .8), (x, z) => b.shape('ico0', V(x, gy(x, z) + .015, z), V(.05 + rand() * .04, .03, .045), C(rand() < .5 ? '#c98a5a' : '#b89a7a'), { rot: new THREE.Euler(rand(), rand(), rand()) }));
    pick(Math.round(dk * count('desert') * 2), (x, z) => { for (let j = 0; j < 3; j++) b.shape('cone4', V(x + (j - 1) * .014, gy(x, z), z + (j % 2) * .01), V(.011, .04 + rand() * .02, .011), C('#c9a86a'), { rot: new THREE.Euler((j - 1) * .4, 0, (j - 1) * .35), sway: .6 }); });
  }
  // nieve: abetos nevados, piedras con nieve y montoncitos
  if (count('snow')) {
    const pick = (want, fn) => { for (let i = 0, n = 0; i < want * 4 && n < want; i++) { const p = spot(); if (!p || terr(p[0], p[1]) !== 'snow') continue; n++; fn(p[0], p[1]); } };
    pick(Math.round(count('snow') * 2.4), (x, z) => snowFir(b, x, T, z, .8 + rand() * .45, rand));
    pick(Math.round(count('snow') * .6), (x, z) => snowRock(b, x, T, z, .8 + rand() * .5, rand));
    pick(Math.round(count('snow') * 1.2), (x, z) => b.shape('oct1', V(x, T, z), V(.08 + rand() * .05, .025, .06 + rand() * .04), C('#ffffff'), { rot: new THREE.Euler(0, rand() * 3, 0) }));
  }
  const pickIn = (t, want, fn) => { for (let i = 0, n = 0; i < want * 4 && n < want; i++) { const p = spot(); if (!p || terr(p[0], p[1]) !== t) continue; n++; fn(p[0], p[1]); } };
  // mar: crestas de espuma y alguna roca con su espuma
  if (count('sea')) {
    pickIn('sea', Math.round(count('sea') * 1.6), (x, z) => foam(b, x, WY + .004, z, .06 + rand() * .06, rand() * 6.28));
    // ballenas: lomos que asoman; la cola gigante con su chorro solo en el centro
    if (U === 'ballenas') {
      pickIn('sea', 2, (x, z) => whaleBack(b, x, WY, z, rand() * 6.28));
      if (CEN) pickIn('sea', 1, (x, z) => whaleTail(b, x, WY, z, rand() * 6.28));
    }
    else pickIn('sea', count('sea') >= 3 ? 1 : 0, (x, z) => { b.shape('ico0', V(x, WY, z), V(.07, .07, .06), C('#8f8a84'), { rot: new THREE.Euler(rand(), rand(), rand()) }); foam(b, x, WY + .004, z + .03, .09, 0); foam(b, x, WY + .004, z - .03, .09, Math.PI); });
  }
  // playa: palmeras de coco, conchas, troncos que trajo el mar y matas de duna
  if (count('beach')) {
    const y = T * .62;
    // campamento tortuguero: nidos con estaca y crías camino al agua; palapa y corral de nidos solo en el centro
    if (U === 'tortugas') {
      pickIn('beach', Math.round(count('beach') * 1.2), (x, z) => nest(b, x, y, z, rand));
      pickIn('beach', Math.round(count('beach') * 1.5), (x, z) => turtle(b, x, y, z, rand() * 6.28, .8));
      if (CEN) for (let i = 0, n = 0; i < 40 && n < 1; i++) {
        const p = spot(); if (!p || terr(p[0], p[1]) !== 'beach' || hexDist(p[0], p[1], s) > .65) continue;
        palapa(b, p[0], y, p[1], 1.6); turtle(b, p[0] + .14, y, p[1] + .1, 1, 2);
        const kx = p[0] - .14, kz = p[1] + .02;
        for (const [a, c2] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) fence(b, kx + a[0] * .08, kz + a[1] * .08, kx + c2[0] * .08, kz + c2[1] * .08, y);
        for (let q = 0; q < 4; q++) nest(b, kx + (q % 2 - .5) * .07, y, kz + (q < 2 ? -.035 : .035), rand);
        n++;
      }
    }
    // playa de palapas: palapas con hamaca y sombrillas de colores en la arena
    if (U === 'palapas') {
      pickIn('beach', CEN ? 2 : 1, (x, z) => palapa(b, x, y, z, 1.2 + rand() * .3));
      pickIn('beach', Math.round(count('beach') * .7), (x, z) => {
        const col = ['#e8433a', '#f2c230', '#2f8fb5', '#e84a8a', '#3a9a6a'][Math.floor(rand() * 5)];
        b.shape('cyl6', V(x, y, z), V(.004, .09, .004), C('#efe6d6'));
        b.shape('cone8', V(x, y + .075, z), V(.06, .03, .06), C(col));
        b.shape('box', V(x + .04, y + .004, z + .02), V(.05, .006, .025), C('#fbf6ec'), { rot: new THREE.Euler(0, rand() * 3, 0) });
      });
    }
    pickIn('beach', Math.round(count('beach') * .6), (x, z) => palm(b, x, y, z, .85 + rand() * .3, rand));
    pickIn('beach', Math.round(count('beach') * 1.5), (x, z) => b.shape('ico0', V(x, y + .006, z), V(.014, .008, .012), C(['#f6c9c0', '#fff4e6', '#e9b98f'][Math.floor(rand() * 3)])));
    pickIn('beach', count('beach') >= 2 ? 1 : 0, (x, z) => b.shape('cyl6', V(x, y + .012, z), V(.012, .16, .012), C('#a08a72'), { rot: new THREE.Euler(Math.PI / 2, 0, rand() * 3) }));
    pickIn('beach', Math.round(count('beach') * .8), (x, z) => { for (let j = 0; j < 3; j++) b.shape('cone4', V(x + (j - 1) * .014, y, z + (j % 2) * .01), V(.01, .045 + rand() * .02, .01), C('#b9b46a'), { rot: new THREE.Euler((j - 1) * .4, 0, (j - 1) * .35), sway: .8 }); });
  }
  // selva: ceibas de copa ancha, palmas, plantas de hoja grande y flores rojas
  if (count('jungle')) {
    const alta = U === 'selvaalta';
    // selva alta: la ceiba gigante solo en el centro; guacamayas y monos en las demás ceibas
    if (alta && CEN) giantCeiba(b, 0, gy(0, 0), 0, 1.6, rand);
    pickIn('jungle', Math.round(count('jungle') * 1.5), (x, z) => {
      if (alta && CEN && Math.hypot(x, z) < .4) return;
      const sc = .8 + rand() * .4, y = gy(x, z);
      ceiba(b, x, y, z, sc, rand);
      if (alta && rand() < .6) macaw(b, x + .03, y + .27 * sc, z, rand() * 6.28, rand);
      if (alta && rand() < .35) monkey(b, x - .05 * sc, y + .2 * sc, z + .02, rand);
    });
    pickIn('jungle', Math.round(count('jungle') * .6), (x, z) => b.shape('oct1', V(x, gy(x, z) + .03, z), V(.07, .05, .07), C(rand() < .5 ? '#3f8a3e' : '#5a9a48'), { sway: .3, jitter: .15, rand }));
    pickIn('jungle', Math.round(count('jungle') * .5), (x, z) => palm(b, x, gy(x, z), z, .7 + rand() * .25, rand, false));
    pickIn('jungle', Math.round(count('jungle') * 1.5), (x, z) => bigLeaf(b, x, gy(x, z), z, .8 + rand() * .4, rand));
  }
  // cerro: piedras, matas secas, algún oyamel y arbustos
  if (count('hill')) {
    pickIn('hill', Math.round(count('hill') * 1.2), (x, z) => b.shape('ico0', V(x, gy(x, z) + .015, z), V(.05 + rand() * .05, .035 + rand() * .03, .045 + rand() * .03), C(rand() < .5 ? '#a39a8e' : '#8f857a'), { rot: new THREE.Euler(rand(), rand(), rand()), jitter: .12, rand }));
    // el cerro de la forma de la isla (peak): alto y con oyameles en las faldas
    pickIn('hill', Math.round(count('hill') * (tile.sierra ? .8 : tile.peak ? 1.5 : .45)), (x, z) => fir(b, x, gy(x, z) - .01, z, .7 + rand() * .3, rand));
    pickIn('hill', Math.round(count('hill') * .6), (x, z) => b.shape('oct1', V(x, gy(x, z) + .025, z), V(.05, .04, .05), C('#7d9a58'), { sway: .3, jitter: .15, rand }));
    pickIn('hill', Math.round(count('hill') * 1.6), (x, z) => { const y = gy(x, z) - .005; for (let j = 0; j < 3; j++) b.shape('cone4', V(x + (j - 1) * .014, y, z + (j % 2) * .01), V(.011, .04 + rand() * .02, .011), C('#b5a56a'), { rot: new THREE.Euler((j - 1) * .4, 0, (j - 1) * .35), sway: .6 }); });
  }
  // volcán: humo saliendo del cráter
  if ((U === 'volcan' || U === 'nevado') && CEN && tile.smoke !== false) { const y = gy(0, 0); for (let i = 0; i < 3; i++) puff(b, (rand() - .5) * .05 + i * .03, y + .12 + i * .1, (rand() - .5) * .05, .8 + i * .35, i ? '#e8e4de' : '#cfc8c0', rand); }
  // cenote: piedras en la orilla del hoyo y lianas que cuelgan hacia el agua
  if (U === 'cenote') for (let i = 0; i < 14; i++) {
    const a = i / 14 * 6.28 + rand() * .3, r = .43 + rand() * .04, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (terr(x, z) !== 'jungle') continue;
    const y = gy(x, z);
    if (i % 2) b.shape('ico0', V(x, y + .01, z), V(.045, .03, .04), C('#a39a8e'), { rot: new THREE.Euler(rand(), rand(), rand()) });
    else b.shape('cone4', V(x * .93, y + .005, z * .93), V(.008, .11 + rand() * .05, .008), C('#4a8a3c'), { rot: new THREE.Euler(Math.PI, 0, 0), sway: .4 });
  }
  // manglar: mangles con raíces dentro del agua
  if (U === 'manglar') for (let i = 0, n = 0; i < 80 && n < 7; i++) {
    const p = spot(); if (!p || terr(p[0], p[1]) !== 'water' || hexDist(p[0], p[1], s) > .8) continue;
    mangrove(b, p[0], WY, p[1], .9 + rand() * .4, rand); n++;
  }
  // arbustos con moras en la pradera y orilla del bosque
  const nBush = Math.round((count('grass') + count('forest')) * .5);
  for (let i = 0; i < nBush * 3; i++) {
    const p = spot(); if (!p) continue;
    const t = terr(p[0], p[1]); if (t !== 'grass' && t !== 'forest') continue;
    const sc = .7 + rand() * .5;
    seasonRole(b, 2, p[0], p[1], () => b.shape('oct1', V(p[0], T + .035 * sc, p[1]), V(.07 * sc, .055 * sc, .07 * sc), pickC(style.trees.bush), { sway: .3, jitter: .15, rand }));
    if (rand() < .55) for (let j = 0; j < 3; j++) b.shape('ico0', V(p[0] + (rand() - .5) * .09 * sc, T + .05 * sc + rand() * .03, p[1] + .035 * sc + rand() * .02), V(.014, .014, .014), C(style.berry));
    if (i > nBush) break;
  }
  // flores blancas en manchones
  const nPatch = Math.round(count('grass') * .7);
  for (let i = 0; i < nPatch * 3; i++) {
    const p = spot(); if (!p || terr(p[0], p[1]) !== 'grass') continue;
    for (let j = 0; j < 6; j++) {
      const x = p[0] + (rand() - .5) * .22, z = p[1] + (rand() - .5) * .16;
      if (terr(x, z) !== 'grass' || hexDist(x, z, s) > .95) continue;
      b.shape('ico0', V(x, T + .012, z), V(.016, .012, .016), pickC(style.flower));
    }
    if (i > nPatch) break;
  }
  // pasto alto en matas
  const nTuft = Math.round(count('grass') * 2.5 + count('field') * .8);
  for (let i = 0; i < nTuft * 2; i++) {
    const p = spot(); if (!p) continue;
    const t = terr(p[0], p[1]); if (t !== 'grass' && !(t === 'field' && !style.mx)) continue;
    const col = C(t === 'field' ? style.terrain.field.side : style.terrain.grass.side);
    b.role = 1; // matas de pasto: como el piso
    for (let j = 0; j < 3; j++) b.shape('cone4', V(p[0] + (j - 1) * .015, T, p[1] + (j % 2) * .01), V(.013, .05 + rand() * .03, .013), col, { rot: new THREE.Euler((j - 1) * .35, 0, (j - 1) * .3), sway: .8 }); b.role = 0;
  }
  // trigo: pacas sueltas
  if (!style.mx && count('field') && rand() < .6) {
    const p = spot(); if (p && terr(p[0], p[1]) === 'field') b.shape('cyl12', V(p[0], T + .045, p[1]), V(.05, .1, .05), C(style.wheat[0]).multiplyScalar(.92), { rot: new THREE.Euler(Math.PI / 2, 0, rand() * 3) });
  }
  // piedras y borregos
  if (rand() < .35) { const p = spot(); if (p && terr(p[0], p[1]) === 'grass') b.shape('ico0', V(p[0], T + .02, p[1]), V(.06, .045, .05), C(style.rock), { rot: new THREE.Euler(rand(), rand(), rand()), jitter: .12, rand }); }
  // rancho: vacas, caballos y cercas; el casco con su jagüey y corral solo en el centro
  if (U === 'rancho') {
    if (CEN) hacienda(b, 0, T, 0, (tile.seed % 6) * Math.PI / 3);
    const far = (x, z) => !CEN || Math.hypot(x, z) > .38;
    for (let i = 0, n = 0, want = Math.round(count('grass') * .9); i < want * 6 && n < want; i++) { const p = spot(); if (!p || terr(p[0], p[1]) !== 'grass' || !far(p[0], p[1])) continue; cow(b, p[0], T, p[1], rand() * 6.28, rand, rand() < .3); n++; }
    for (let i = 0, n = 0; i < 30 && n < 2; i++) { const p = spot(); if (!p || terr(p[0], p[1]) !== 'grass' || !far(p[0], p[1])) continue; const a = rand() * 6.28, q = [p[0] + Math.cos(a) * .22, p[1] + Math.sin(a) * .22]; if (terr(q[0], q[1]) !== 'grass' || hexDist(q[0], q[1], s) > .9) continue; fence(b, p[0], p[1], q[0], q[1], T); n++; }
  }
  // hacienda: el casco con su patio, capilla y chacuaco, y unos magueyes en la pradera
  if (casco) {
    haciendaCasco(b, 0, T, 0, (tile.seed % 6) * Math.PI / 3, 1.25);
    for (let i = 0, n = 0; i < 40 && n < 4; i++) { const p = spot(); if (!p || terr(p[0], p[1]) !== 'grass') continue; agave(b, p[0], T, p[1], .7 + rand() * .3, rand); n++; }
  }
  if (count('grass') >= 2 && rand() < .5 && U !== 'rancho' && U !== 'hacienda') { const p = spot(); if (p && terr(p[0], p[1]) === 'grass') sheep(b, p[0], T, p[1], rand() * 6.28); }
  // nenúfares
  for (let i = 0; i < count('water'); i++) {
    if (rand() > .45) continue;
    const p = spot(); if (!p || terr(p[0], p[1]) !== 'water') continue;
    b.shape('cyl12', V(p[0], WY + .003, p[1]), V(.05, .006, .05), C(style.lily));
  }
  // estación: adornos de temporada (cempasúchil, nochebuenas, charcos, hojas…), con su propio azar
  if (style.mx && tile.season) seasonDecor(b, tile, { T, WY, s, terr, gy, hexDist, avoid, occ, hasBuilding, count });
}

// Barrio: calles empedradas del centro a cada orilla de pueblo (hasta 3), con fachadas pegadas de colores a los dos
// lados, papel picado cruzando la calle, faroles y gente. En la del centro las calles salen del atrio.
const BARRIO_WALLS = ['#e9a3b8', '#7fc0d8', '#f2c94c', '#9ed09a', '#f0a070', '#c9a8e0', '#f4ead8', '#e8735a', '#5fb0a8'];
function barrioStreets(b, tile, rand, { T, s, terr, free, placed, center, hasBuilding }) {
  const ks = [0, 1, 2, 3, 4, 5].filter(k => tile.edges[k] === 'town');
  // las calles van hacia las vecinas de pueblo (tile.nb): así se encuentran en la orilla con la calle de la vecina
  // y el barrio se lee como una red de calles. Sin vecinas de pueblo, una calle derecha que cruza.
  const linked = tile.nb ? ks.filter(k => tile.nb[k] === 'town') : [];
  const opp = ks.find(k => ks.includes((k + 3) % 6));
  const pick = linked.length >= 2 ? linked.slice(0, 3) : linked.length === 1 ? (ks.includes((linked[0] + 3) % 6) ? [linked[0], (linked[0] + 3) % 6] : linked) : opp !== undefined ? [opp, (opp + 3) % 6] : ks.slice(0, 2);
  const r0 = center ? .27 : hasBuilding ? .46 : .08;
  const STONE = C('#c4b69c'), STONE2 = C('#a89a80');
  const straight = pick.length === 2 && (pick[0] + 3) % 6 === pick[1];
  if (!center && !hasBuilding && pick.length > 1 && !straight) b.shape('cyl12', V(0, T - .003, 0), V(.12, .01, .12), STONE);
  const segs = pick.map(k => { const c0 = corner(k, s), c1 = corner((k + 1) % 6, s), mx = (c0[0] + c1[0]) / 2, mz = (c0[1] + c1[1]) / 2, L = Math.hypot(mx, mz); return { ux: mx / L, uz: mz / L, len: L }; });
  // primero las calles empedradas (para que las casas no las pisen)
  for (const { ux, uz, len } of segs) {
    const a = r0 * .9, e = len, cx = ux * (a + e) / 2, cz = uz * (a + e) / 2, rot = Math.atan2(ux, uz);
    b.shape('box', V(cx, T - .003, cz), V(.17, .011, e - a), STONE, { rot: E(0, rot, 0) });
    for (let t = a + .08; t < e - .03; t += .16) b.shape('box', V(ux * t + uz * (rand() - .5) * .08, T + .004, uz * t - ux * (rand() - .5) * .08), V(.03, .004, .022), STONE2, { rot: E(0, rand() * 3, 0) });
    for (let t = a; t < e; t += .06) placed.push([ux * t, uz * t, .08]);
  }
  segs.forEach(({ ux, uz, len }, si) => {
    const nx = uz, nz = -ux; // normal a la calle
    for (const sd of [-1, 1]) {
      // casas con aire entre ellas: a veces un jardincito con árbol en lugar de casa
      for (let t = r0 + .14; t < len - .06; t += .27 + rand() * .05) {
        const off = .2, x = ux * t + nx * off * sd, z = uz * t + nz * off * sd;
        if (terr(x, z) !== 'town' || hexDist(x, z, s) > .86 || !free(x, z, .1)) continue;
        if (rand() < .25) { b.shape('trunk', V(x, T, z), V(.012, .07, .012), C('#6a4a30')); b.shape('oct1', V(x, T + .11, z), V(.07, .055, .07), C(rand() < .5 ? '#9a7fd0' : '#5f9e6a'), { sway: .6 }); placed.push([x, z, .08]); continue; }
        rowHouse(b, x, T, z, .19, .16, .14 + rand() * .09, BARRIO_WALLS[Math.floor(rand() * BARRIO_WALLS.length)], Math.atan2(-nx * sd, -nz * sd), rand);
        placed.push([x, z, .12]);
      }
    }
    // un papel picado cruzando la calle y un farol
    const tm = r0 + (len - r0) * .5;
    if (si === 0 || !straight) papelPicado(b, ux * tm + nx * .11, uz * tm + nz * .11, ux * tm - nx * .11, uz * tm - nz * .11, T + .26, ...(tile.season === 'otono' ? [MUERTOS] : []));
    streetLamp(b, ux * (tm + .13) + nx * .09, T, uz * (tm + .13) + nz * .09);
    for (let i = 0; i < 2; i++) { const t = r0 + .05 + rand() * (len - r0 - .1), o = (rand() - .5) * .07, x = ux * t + nx * o, z = uz * t + nz * o; b.shape('cyl6', V(x, T, z), V(.012, .04, .012), C(['#3b6e8f', '#c8352e', '#fbf6ec', '#f6d36b', '#7fb8e0', '#e98a5b'][Math.floor(rand() * 6)])); b.shape('ico0', V(x, T + .05, z), V(.011, .011, .011), C('#c9926a')); }
  });
}

// Lo mexicano: milpa, pueblo o ciudad, y chinampas cuando el agua se transforma.
function decorateMx(b, tile, style, rand, { hasBuilding, T, WY, terr, s, spot, count, gy, avoid = [], occ = [] }) {
  const U = tile.upgrade;
  // cultivo (milpa por omisión; style.crop o tile.crop —la evolución de cada loseta— lo cambian a campo, nopalera, hortalizas o magueyal)
  const cropK = tile.crop || style.crop || 'milpa';
  // cultivos sueltos (nopalera): manchones al azar de 1 a 3 matas, como el bosque
  const cropS = CROPS[cropK];
  if (count('field') && cropS.scatter) {
    const plant = (x, z, sc) => { nopal(b, x, T + .005, z, sc, rand); nopalSeason(b, tile.season, x, T + .005, z, sc); };
    for (let i = 0, n = 0, want = count('field') * cropS.scatter; i < want * 4 && n < want; i++) {
      const p = spot(); if (!p || terr(p[0], p[1]) !== 'field') continue;
      n++;
      const k = 1 + Math.floor(rand() * 3);
      for (let j = 0; j < k; j++) {
        const x = p[0] + (j ? (rand() - .5) * .12 : 0), z = p[1] + (j ? (rand() - .5) * .12 : 0);
        if (terr(x, z) === 'field' && hexDist(x, z, s) < .9) plant(x, z, .8 + rand() * .35);
      }
    }
  }
  if (count('field') && !cropS.scatter) {
    const crop = cropS;
    const rot = (tile.seed % 3) * Math.PI / 3, c = Math.cos(rot), sn = Math.sin(rot);
    for (let row = -s; row <= s; row += crop.rowGap) {
      let k = 0;
      for (let a = -s; a <= s; a += crop.step, k++) {
        const x = row * c - a * sn, z = row * sn + a * c;
        if (hexDist(x, z, s) > .86 || terr(x, z) !== 'field' || (hasBuilding && Math.hypot(x, z) < .46) || avoid.some(([ax, az, ar]) => Math.hypot(ax - x, az - z) < ar)) continue;
        // surco (en el campo normal es solo una raya pintada, casi plana)
        if (!crop.noFurrow && (crop.flat || k % 2 === 0)) {
          const len = crop.flat ? crop.step : crop.step * 2, off = crop.flat ? 0 : crop.step / 2;
          const fx = x - sn * off, fz = z + c * off;
          // que el surco no se salga de la loseta: revisar sus dos puntas
          const ok = [-1, 1].every(e => { const px = fx - sn * e * len / 2, pz = fz + c * e * len / 2; return hexDist(px, pz, s) < .93 && terr(px, pz) === 'field'; });
          if (ok) b.shape('box', V(fx, T, fz), V(crop.flat ? .05 : .07, crop.flat ? .004 : .016, len * (crop.flat ? 1.02 : 1)), C(crop.furrow), { rot: new THREE.Euler(0, -rot, 0) });
        }
        if (rand() > crop.fill) continue;
        const sc = .8 + rand() * .3, y = T + .012;
        switch (cropK) {
          case 'nopal': nopal(b, x, y, z, sc, rand); break;
          case 'hortaliza': if (!cropSeason(b, tile.season, cropK, x, y, z, sc, rand, lettuce)) lettuce(b, x, y, z, sc, rand); break;
          case 'maguey': agave(b, x, y, z, sc, rand); break;
          case 'cafe': coffee(b, x, y - .01, z, sc, rand); break;
          case 'huerta': fruitTree(b, x, y - .01, z, sc * 1.15, rand); break;
          case 'campo': (balesIn(tile.season) ? b : SINK).shape('cyl12', V(x, y + .035, z), V(.045, .09, .045), C('#e8c860'), { rot: new THREE.Euler(Math.PI / 2, 0, rand() * 3) }); break;
          default: if (rand() < .1) { if (pumpkinsIn(tile.season)) pumpkin(b, x, y, z, .75); } else if (!cropSeason(b, tile.season, cropK, x, y, z, sc * .95, rand, cornLite)) cornLite(b, x, y, z, sc * .95, rand);
        }
      }
    }
  }
  // campo: manchas pintadas de otros tonos y espigas sueltas (sin rayas)
  if (count('field') && cropK === 'campo') {
    for (let i = 0; i < count('field') * 5; i++) {
      const p = spot(); if (!p || terr(p[0], p[1]) !== 'field') continue;
      const sk = spikeColor(tile.season);
      for (let j = 0; j < 3; j++) (sk ? b : SINK).shape('cone4', V(p[0] + (j - 1) * .014, T, p[1] + (j % 2) * .01), V(.012, .05 + rand() * .025, .012), C(sk || '#c9a23e'), { rot: new THREE.Euler((j - 1) * .3, 0, (j - 1) * .3), sway: .9 });
    }
  }
  // pueblo (casitas y capilla), villa (casas de dos pisos, plaza, kiosko y parroquia) o ciudad
  const nTown = count('town');
  // proporción: casas más grandes (junto a los árboles se veían de juguete) y menos por loseta
  const HS = 1.45;
  if (nTown) {
    const city = U === 'city', villa = U === 'villa', mine = U === 'minero', barrio = U === 'barrio';
    const placed = [];
    const free = (x, z, r) => placed.every(([px, pz, pr]) => Math.hypot(px - x, pz - z) > pr + r);
    // capilla, o plaza con kiosko y parroquia: solo en el centro del grupo de pueblos. El motor marca
    // tile.center = false en las demás losetas del grupo (si no lo marca, como en el catálogo, se dibuja)
    if (!hasBuilding && nTown >= 3 && terr(0, 0) === 'town' && !city && tile.center !== false) {
      if (villa) {
        b.shape('cyl12', V(0, T - .004, 0), V(.28, .008, .28), C('#e6d6b6'));
        kiosk(b, 0, T, 0, 1.2);
        for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28 + .3; b.shape('cyl6', V(Math.cos(a) * .19, T, Math.sin(a) * .19), V(.012, .06, .012), C('#6e5640')); b.shape('oct1', V(Math.cos(a) * .19, T + .1, Math.sin(a) * .19), V(.05, .045, .05), C('#5f9e6a'), { sway: .5 }); }
        const pa = (tile.seed % 6) * Math.PI / 3, px = Math.cos(pa) * .48, pz = Math.sin(pa) * .48;
        if (terr(px, pz) === 'town') { parish(b, px, T, pz, 1.25, -pa - Math.PI / 2); placed.push([px, pz, .26]); }
        placed.push([0, 0, .32]);
      } else if (barrio) {
        // barrio: la capilla al fondo de su atrio, con barda, arco de entrada y dos jacarandas
        const ar = (tile.seed % 6) * Math.PI / 3, ca = Math.cos(ar), sa = Math.sin(ar), P = (f, sd) => [ca * f - sa * sd, sa * f + ca * sd];
        b.shape('cyl12', V(0, T - .004, 0), V(.27, .008, .27), C('#d9ccb0'));
        { const [px, pz] = P(-.06, 0); chapel(b, px, T, pz, 1.3, '#f6e7c8'); }
        for (let i = 0; i < 10; i++) { if (i === 0) continue; const a = ar + i / 10 * 6.28, x0 = Math.cos(a) * .27, z0 = Math.sin(a) * .27; b.shape('box', V(x0, T, z0), V(.012, .035, .16), C('#efe2c6'), { rot: E(0, -a, 0) }); }
        { const [px, pz] = P(.27, 0); for (const sd of [-1, 1]) { const [qx, qz] = P(.27, sd * .06); b.shape('box', V(qx, T, qz), V(.022, .1, .022), C('#e2cfa6')); } b.shape('box', V(px, T + .1, pz), V(.03, .022, .14), C('#e2cfa6'), { rot: E(0, -ar, 0) }); }
        for (const sd of [-1, 1]) { const [px, pz] = P(.12, sd * .15); b.shape('trunk', V(px, T, pz), V(.012, .08, .012), C('#6a4a30')); b.shape('oct1', V(px, T + .12, pz), V(.07, .05, .07), C(sd > 0 ? '#9a7fd0' : '#a98ad8'), { sway: .6 }); }
        placed.push([0, 0, .3]);
      } else { chapel(b, 0, T, 0, 1.35); placed.push([0, 0, .27]); }
    }
    const want = Math.round(nTown * (city ? 2 : villa ? 1.35 : 1.05) + (mine ? count('hill') * 1.5 : 0));
    // pueblo minero: castillete y boca de la mina en lo alto del cerro
    let mined = false;
    if (mine && tile.center !== false) for (let i = 0, n = 0; i < 60 && n < 1; i++) {
      const p = spot(); if (!p || terr(p[0], p[1]) !== 'hill' || hexDist(p[0], p[1], s) > .6) continue;
      const rot = Math.atan2(-p[0], -p[1]);
      headframe(b, p[0], gy(p[0], p[1]) - .01, p[1], 1.7, rot);
      const mx = p[0] + Math.cos(rot) * .12, mz = p[1] - Math.sin(rot) * .12;
      if (terr(mx, mz) === 'hill') mineMouth(b, mx, gy(mx, mz), mz, 1.6, rot);
      placed.push([p[0], p[1], .14], [mx, mz, .1]); n++; mined = true;
    }
    // sin cerro en la loseta (el cerro es la vecina): el castillete va del lado del cerro, en tierra del pueblo
    const hk = tile.nb ? tile.nb.findIndex(e => e === 'hill') : -1;
    if (mine && !mined && hk >= 0) {
      const c0 = corner(hk, s), c1 = corner((hk + 1) % 6, s), mxE = (c0[0] + c1[0]) / 2, mzE = (c0[1] + c1[1]) / 2, L = Math.hypot(mxE, mzE);
      const px = mxE / L * .5, pz = mzE / L * .5, rot = Math.atan2(-px, -pz);
      if (free(px, pz, .14)) { headframe(b, px, T - .01, pz, 1.3, rot); mineMouth(b, mxE / L * .66, T, mzE / L * .66, 1.3, rot); placed.push([px, pz, .22]); }
    }
    // pueblo del volcán: del lado de la sierra, una ermita chiquita al final de una escalinata de piedra
    // con terrazas (si la loseta no tiene vecina de cerro, como en el catálogo, la pone hacia atrás)
    if (U === 'faldas') {
      const k = hk >= 0 ? hk : 4, c0 = corner(k, s), c1 = corner((k + 1) % 6, s), ex = (c0[0] + c1[0]) / 2, ez = (c0[1] + c1[1]) / 2, L = Math.hypot(ex, ez);
      const ux = ex / L, uz = ez / L, rot = Math.atan2(-ux, -uz);
      const px = ux * .62, pz = uz * .62;
      if (free(px, pz, .12)) {
        for (let i = 0; i < 4; i++) { const f = .3 + i * .075; b.shape('box', V(ux * f, T, uz * f), V(.11, .012 + i * .016, .06), C('#cbbfa8'), { rot: E(0, rot, 0) }); }
        chapel(b, px, T + .06, pz, .85, '#f3e3c4');
        b.shape('box', V(px, T, pz), V(.2, .06, .2), C('#bfb29a'), { rot: E(0, rot, 0) });
        for (const sd of [-1, 1]) { const qx = ux * .4 - uz * sd * .2, qz = uz * .4 + ux * sd * .2; b.shape('box', V(qx, T, qz), V(.16, .03, .03), C('#b5a88f'), { rot: E(0, rot + Math.PI / 2, 0) }); }
        placed.push([px, pz, .2], [ux * .4, uz * .4, .1]);
      }
    }
    // si no cabe ninguna con la regla normal (poco pueblo en la loseta), se busca con menos exigencia:
    // toda loseta con pueblo lleva al menos una casita
    let houses = barrio ? 1 : 0; // el barrio pone sus casas a lo largo de sus calles (abajo)
    if (barrio) barrioStreets(b, tile, rand, { T, s, terr, free, placed, center: !hasBuilding && nTown >= 3 && terr(0, 0) === 'town' && tile.center !== false, hasBuilding });
    // ciudad (rehecha otra vez 11 dic, nota del usuario «rehacer»): las calles salen del centro hacia cada orilla de
    // pueblo (por la mitad de la orilla, así siguen en la loseta de ciudad vecina), con su asfalto, su raya blanca y sus
    // banquetas; se juntan en la glorieta del centro (columna con su ángel en la loseta del centro del grupo, árbol en
    // las demás); entre calle y calle, los edificios de frente a la glorieta, de varias alturas, con ventanas,
    // toldos de colores, tinacos y balcones; en la loseta del centro, una torre de cristal; árboles en las banquetas,
    // coches en las calles, semáforos y gente
    else if (city) {
      const SW = .075, cen = tile.center !== false, AW = ['#e8433a', '#2fa3d9', '#f2c230', '#5aa860', '#f07a3a'];
      const arms = [0, 1, 2, 3, 4, 5].filter(k => tile.edges[k] === 'town');
      for (const k of arms) {
        const a = (k + .5) * Math.PI / 3, dx = Math.cos(a), dz = Math.sin(a), L = s * .87, rot = Math.atan2(dx, dz);
        b.shape('box', V(dx * L / 2, T + .002, dz * L / 2), V(SW * 2, .006, L), C('#5e5e64'), { rot: E(0, rot, 0) });
        for (const sd of [-1, 1]) b.shape('box', V(dx * L / 2 - dz * sd * (SW + .025), T + .004, dz * L / 2 + dx * sd * (SW + .025)), V(.05, .012, L - .1), C('#d6cfc0'), { rot: E(0, rot, 0) });
        for (let t = .2; t < L - .03; t += .13) b.shape('box', V(dx * t, T + .006, dz * t), V(.008, .004, .06), C('#f2efe6'), { rot: E(0, rot, 0) });
        for (let t = .25; t < L; t += .1) placed.push([dx * t, dz * t, SW + .02]);
        // árbol en la banqueta, coche en la calle
        if (rand() < .7) { const t = .35 + rand() * .3, sd = rand() < .5 ? -1 : 1, x = dx * t - dz * sd * (SW + .03), z = dz * t + dx * sd * (SW + .03); b.shape('trunk', V(x, T, z), V(.01, .07, .01), C('#6a4a30')); b.shape('oct1', V(x, T + .1, z), V(.05, .045, .05), C(rand() < .4 ? '#9a7fd0' : '#5f9a5a'), { sway: .5 }); placed.push([x, z, .05]); }
        if (rand() < .65) { const t = .3 + rand() * .4, sd = rand() < .5 ? -1 : 1, x = dx * t - dz * sd * SW * .45, z = dz * t + dx * sd * SW * .45, col = ['#e8433a', '#fbfaf6', '#2a6ab8', '#f2c230', '#3a3a3a'][Math.floor(rand() * 5)]; b.shape('box', V(x, T + .008, z), V(.042, .024, .08), C(col), { rot: E(0, rot, 0) }); b.shape('box', V(x, T + .03, z), V(.038, .02, .04), C(col), { rot: E(0, rot, 0) }); }
      }
      if (arms.length) {
        // la glorieta del centro: el anillo de asfalto, el prado y su columna o su árbol; los semáforos
        b.shape('cyl12', V(0, T + .003, 0), V(.17, .006, .17), C('#5e5e64')); b.shape('cyl12', V(0, T + .006, 0), V(.095, .02, .095), C('#8ab86a'));
        if (cen) { b.shape('cyl12', V(0, T + .02, 0), V(.035, .03, .035), C('#e8e0d0')); b.shape('cyl12', V(0, T + .05, 0), V(.016, .32, .016), C('#efe8da')); b.shape('ico1', V(0, T + .38, 0), V(.022, .03, .022), C('#e8b830')); for (const sd of [-1, 1]) b.shape('box', V(sd * .022, T + .385, 0), V(.03, .006, .012), C('#e8b830'), { rot: E(0, 0, sd * .5) }); }
        else { b.shape('trunk', V(0, T + .02, 0), V(.014, .08, .014), C('#6a4a30')); b.shape('oct1', V(0, T + .14, 0), V(.07, .06, .07), C('#5f9a5a'), { sway: .5 }); }
        for (const k of arms.slice(0, 2)) { const a = (k + .5) * Math.PI / 3 + .35, x = Math.cos(a) * .2, z = Math.sin(a) * .2; b.shape('box', V(x, T, z), V(.008, .12, .008), C('#3a3a3a')); b.shape('box', V(x, T + .12, z), V(.02, .045, .02), C('#2a2a2a')); const gl = b.glow; b.glow = 1; b.shape('oct1', V(x, T + .155, z + .011), V(.006, .006, .004), C('#e8433a')); b.shape('oct1', V(x, T + .135, z + .011), V(.006, .006, .004), C('#5ad86a')); b.glow = gl; }
        placed.push([0, 0, .2]);
      }
      // los edificios entre calle y calle, de frente a la glorieta
      let torre = cen;
      for (let k = 0; k < 6; k++) for (const R of [.44, .7]) {
        const a = k * Math.PI / 3 + (R > .5 ? (rand() - .5) * .25 : 0), x = Math.cos(a) * R * s, z = Math.sin(a) * R * s;
        if (terr(x, z) !== 'town' || hexDist(x, z, s) > .88 || !free(x, z, .08)) continue;
        const rot = Math.atan2(-x, -z), w = R < .5 ? .19 : .24, sn = Math.sin(rot), cs = Math.cos(rot);
        if (torre && R > .5 && rand() < .5) {
          // la torre de cristal
          torre = false; const h = .95 + rand() * .3;
          b.shape('box', V(x, T, z), V(.17, h, .17), C('#7fa4bc'), { rot: E(0, rot, 0) });
          for (let fy = .06; fy < h; fy += .07) b.shape('box', V(x, T + fy, z), V(.175, .008, .175), C('#c8d8e0'), { rot: E(0, rot, 0) });
          b.shape('box', V(x, T + h, z), V(.12, .04, .12), C('#5a6a78'), { rot: E(0, rot, 0) }); b.shape('box', V(x, T + h + .04, z), V(.006, .1, .006), C('#d8d8d0'));
          placed.push([x, z, .13, 'city']); houses++; continue;
        }
        const h = (cen ? .32 : .22) + rand() ** 1.4 * (cen ? .6 : .38);
        cityBlock(b, x, T, z, w, h, CITY[Math.floor(rand() * CITY.length)], rot, rand);
        // el toldo del comercio de la planta baja y su aparador
        b.shape('box', V(x + sn * (w * .48 + .02), T + .07, z + cs * (w * .48 + .02)), V(w * .75, .008, .04), C(AW[Math.floor(rand() * AW.length)]), { rot: E(.45, rot, 0) });
        b.shape('box', V(x + sn * (w * .48 + .003), T, z + cs * (w * .48 + .003)), V(w * .55, .05, .004), C('#3a4a5a'), { rot: E(0, rot, 0) });
        // balcones corridos en los edificios altos, tinaco negro y antena en la azotea
        if (h > .4) for (let fy = .16; fy < h - .05; fy += .1) b.shape('box', V(x + sn * (w * .48 + .012), T + fy, z + cs * (w * .48 + .012)), V(w * .8, .006, .022), C('#5a5a5a'), { rot: E(0, rot, 0) });
        if (rand() < .65) b.shape('cyl12', V(x - cs * w * .25, T + h, z + sn * w * .25), V(.022, .035, .022), C('#2a2a2a'));
        if (rand() < .3) b.shape('box', V(x + cs * w * .3, T + h, z - sn * w * .3), V(.004, .08, .004), C('#5a5a5a'));
        placed.push([x, z, w * .55, 'city']); houses++;
      }
      // la gente en las banquetas
      for (let i = 0, n = 0; i < 30 && n < 5; i++) { const k = arms[Math.floor(rand() * arms.length)]; if (k === undefined) break; const a = (k + .5) * Math.PI / 3, t = .25 + rand() * .5, sd = rand() < .5 ? -1 : 1, x = Math.cos(a) * t - Math.sin(a) * sd * (SW + .025), z = Math.sin(a) * t + Math.cos(a) * sd * (SW + .025); b.shape('cyl6', V(x, T + .01, z), V(.01, .035, .01), C(['#e8433a', '#2fa3d9', '#f2c230', '#3a3a3a', '#fbfaf6'][Math.floor(rand() * 5)])); b.shape('oct1', V(x, T + .052, z), V(.009, .009, .009), C('#c9926a')); n++; }
    }
    // villa (rehecha 11 dic): las casas de dos pisos en dos anillos mirando hacia la plaza del centro, de colores, con
    // sus balcones, las bugambilias en los muros y los faroles
    else if (villa) {
      const off = (tile.seed % 7) * .13;
      for (const [R, n] of [[.5, 8], [.78, 11]]) for (let k = 0; k < n; k++) {
        const a = k / n * 6.283 + off + (R > .6 ? .28 : 0), x = Math.cos(a) * R, z = Math.sin(a) * R;
        if (hexDist(x, z, s) > .86 || terr(x, z) !== 'town' || !free(x, z, .1)) continue;
        const rot = Math.atan2(-x, -z), w = (.13 + rand() * .03) * HS, d = (.11 + rand() * .02) * HS;
        house2(b, x, T, z, w, d, (.15 + rand() * .04) * HS, WALLS[Math.floor(rand() * WALLS.length)], rot, rand);
        if (rand() < .45) b.shape('ico1', V(x + Math.sin(rot) * d * .55 + Math.cos(rot) * w * .3, T + .12, z + Math.cos(rot) * d * .55 - Math.sin(rot) * w * .3), V(.045, .035, .025), C(rand() < .5 ? '#d8408a' : '#e85a9a'));
        placed.push([x, z, .12, 'house']); houses++;
      }
      for (let k = 0, n = 0; k < 20 && n < 2; k++) { const a = rand() * 6.283, x = Math.cos(a) * .64, z = Math.sin(a) * .64; if (hexDist(x, z, s) > .85 || terr(x, z) !== 'town' || !free(x, z, .04)) continue; streetLamp(b, x, T, z); placed.push([x, z, .04]); n++; }
    }
    // pueblo minero (rehecho 11 dic): las casas de colores suben por el cerro en terrazas, filas a lo largo de las curvas
    // de nivel, de cara al valle; arriba, la iglesita con su cúpula; y la mina con su castillete (arriba), su montón de
    // jales y la vagoneta en su vía
    else if (mine) {
      const hk2 = [0, 1, 2, 3, 4, 5].filter(k => tile.edges[k] === 'hill');
      let dx = 0, dz = 0; for (const k of hk2) { const c0 = corner(k, s), c1 = corner((k + 1) % 6, s); dx += (c0[0] + c1[0]) / 2; dz += (c0[1] + c1[1]) / 2; }
      if (!hk2.length && hk >= 0) { const c0 = corner(hk, s), c1 = corner((hk + 1) % 6, s); dx = (c0[0] + c1[0]) / 2; dz = (c0[1] + c1[1]) / 2; }
      const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L; if (!hk2.length && hk < 0) { dx = 0; dz = -1; }
      const rot = Math.atan2(-dx, -dz);
      for (let row = 0; row < 5; row++) { const t = -.55 + row * .26; for (let k = -3; k <= 3; k++) {
        const u = k * .2 + (row % 2) * .1, x = dx * t - dz * u, z = dz * t + dx * u, tt = terr(x, z);
        if ((tt !== 'town' && tt !== 'hill') || hexDist(x, z, s) > .84 || !free(x, z, .09)) continue;
        house(b, x, gy(x, z) - .04, z, (.11 + rand() * .03) * HS, (.1 + rand() * .02) * HS, (.12 + rand() * .04) * HS, WALLS[Math.floor(rand() * WALLS.length)], rot, rand, true);
        placed.push([x, z, .1, 'house']); houses++;
      } }
      if (tile.center !== false) { const t = .45, x = dx * t + dz * .25, z = dz * t - dx * .25; if (hexDist(x, z, s) < .8 && free(x, z, .12)) { const y = gy(x, z) - .03; b.shape('box', V(x, y, z), V(.14, .13, .2), C('#f2e2c4'), { rot: E(0, rot, 0) }); b.shape('cyl12', V(x, y + .13, z), V(.06, .04, .06), C('#f2e2c4')); b.shape('ico1', V(x, y + .17, z), V(.06, .06, .06), C('#e8b860')); b.shape('box', V(x + Math.sin(rot) * .1, y, z + Math.cos(rot) * .1), V(.06, .24, .05), C('#f2e2c4'), { rot: E(0, rot, 0) }); placed.push([x, z, .14]); } }
      for (const [mx, mz] of placed.filter(p => p[3] === undefined && p[2] <= .22).slice(0, 2)) { const jx = mx - dx * .2 + dz * .15, jz = mz - dz * .2 - dx * .15; if (hexDist(jx, jz, s) > .85 || !free(jx, jz, .08)) continue; b.shape('cone8', V(jx, gy(jx, jz) - .02, jz), V(.1, .07, .09), C('#b87a4a')); b.shape('box', V(jx + dz * .1, gy(jx, jz), jz - dx * .1), V(.035, .03, .05), C('#5a5a5a'), { rot: E(0, rot, 0) }); placed.push([jx, jz, .1]); break; }
    }
    if (barrio || ((city || villa || mine) && houses > 0)) { /* ya puestas */ }
    else for (let i = 0, n = 0; (i < want * 8 && n < want) || (houses === 0 && i < want * 8 + 160); i++) {
      const p = spot(); if (!p) continue;
      const late = i >= want * 8;
      const [x, z] = p, rad = (city ? .125 : villa ? .13 : .135) * (late ? .6 : 1);
      const tt = terr(x, z);
      if ((tt !== 'town' && !(mine && tt === 'hill')) || hexDist(x, z, s) > (late ? .9 : .84) || !free(x, z, rad)) continue;
      houses++;
      const rot = Math.round(rand() * 3) * Math.PI / 2 + (rand() - .5) * .3;
      if (mine) { house(b, x, gy(x, z) - .05, z, (.11 + rand() * .03) * HS, (.1 + rand() * .03) * HS, (.13 + rand() * .04) * HS, WALLS[Math.floor(rand() * WALLS.length)], rot, rand); placed.push([x, z, rad * .85, 'house']); n++; continue; }
      if (city) cityBlock(b, x, T, z, (.14 + rand() * .05) * 1.35, .3 + rand() ** 1.6 * .85, CITY[Math.floor(rand() * CITY.length)], rot, rand);
      else if (villa) house2(b, x, T, z, (.13 + rand() * .04) * HS, (.11 + rand() * .03) * HS, (.14 + rand() * .05) * HS, WALLS[Math.floor(rand() * WALLS.length)], rot, rand);
      else house(b, x, T, z, (.13 + rand() * .05) * HS, (.11 + rand() * .04) * HS, (.08 + rand() * .05) * HS, WALLS[Math.floor(rand() * WALLS.length)], rot, rand, houses === 1 ? 'gable' : true);
      placed.push([x, z, rad, city ? 'city' : 'house']); n++;
    }
    occ.push(...placed);
  }
  // lago: canoas de pescadores con su red de mariposa y matas de tule en la orilla
  if (U === 'lago' && count('water')) {
    for (let i = 0, n = 0, want = tile.center !== false ? 2 : 1; i < 50 && n < want; i++) {
      const p = spot(); if (!p) continue;
      const ok = [[0, 0], [.07, 0], [-.07, 0], [0, .07], [0, -.07]].every(([dx, dz]) => terr(p[0] + dx, p[1] + dz) === 'water') && hexDist(p[0], p[1], s) < .75;
      if (ok) { canoaRed(b, p[0], WY + .01, p[1], rand() * 6.28); n++; }
    }
    for (let i = 0, n = 0; i < 60 && n < 4; i++) {
      const p = spot(); if (!p || terr(p[0], p[1]) !== 'water') continue;
      const shore = [0, 1, 2, 3, 4, 5].some(k => terr(p[0] + Math.cos(k) * .1, p[1] + Math.sin(k) * .1) !== 'water') || hexDist(p[0], p[1], s) > .8;
      if (shore) { tule(b, p[0], WY, p[1], 1, rand); n++; }
    }
  }
  // puerto: muelle de la playa al mar, lanchas y palapas en la arena
  if (U === 'puerto') {
    // el agua de la loseta; si no trae, la vecina de mar (la costa fija): el muelle sale hasta allá
    let sea = [0, 1, 2, 3, 4, 5].filter(k => tile.edges[k] === 'sea' || tile.edges[k] === 'water'), out = false;
    if (!sea.length && tile.nb) { sea = [0, 1, 2, 3, 4, 5].filter(k => tile.nb[k] === 'sea'); out = sea.length > 0; }
    if (sea.length) {
      // promedio de las orillas como vectores (las orillas 5 y 0 no promedian a 2.5)
      const vx = sea.reduce((acc, k) => acc + Math.cos((k + .5) * Math.PI / 3), 0), vz = sea.reduce((acc, k) => acc + Math.sin((k + .5) * Math.PI / 3), 0);
      const a = Math.atan2(vz, vx), dx = Math.cos(a), dz = Math.sin(a);
      let t0 = out ? .72 : 0; if (!out) for (let t = 0; t < .9; t += .02) if (isW(terr(dx * t, dz * t))) { t0 = t; break; }
      const tEnd = out ? 1.25 : Math.min(.82, t0 + .32);
      pier(b, dx * (t0 - .1), dz * (t0 - .1), dx * tEnd, dz * tEnd, WY + .03, WY - .04);
      const cols = ['#e05a4a', '#3f8fd0', '#f2c230', '#5aa860'];
      for (let i = 0; i < 3; i++) {
        const t = t0 + .1 + i * .1 + (out ? .15 : 0), side = i % 2 ? 1 : -1, bx = dx * t - dz * .09 * side, bz = dz * t + dx * .09 * side;
        if (out ? t > .9 : isW(terr(bx, bz)) && hexDist(bx, bz, s) < .85) boat(b, bx, WY + .01, bz, Math.atan2(dx, dz) + (rand() - .5) * .4, cols[i]);
      }
    }
    for (let i = 0, n = 0; i < 40 && n < 2; i++) { const p = spot(); if (!p || terr(p[0], p[1]) !== 'beach') continue; palapa(b, p[0], T * .62, p[1], 1); n++; }
    // (11 dic) más vida de puerto: la lonja de los pescadores, las redes secándose, los pelícanos en los postes del
    // muelle, más lanchas, las gaviotas y, en la loseta del centro, el faro
    const tierra = t => t === 'town' || t === 'beach' || t === 'grass';
    for (let i = 0, n = 0; i < 40 && n < 1; i++) { const p = spot(); if (!p || !tierra(terr(p[0], p[1])) || hexDist(p[0], p[1], s) > .7 || occ.some(([ox, oz, orr]) => Math.hypot(ox - p[0], oz - p[1]) < (orr || .1) + .14)) continue; const y = terr(p[0], p[1]) === 'beach' ? T * .62 : T, a = rand() * 6.28; b.shape('box', V(p[0], y, p[1]), V(.2, .1, .14), C('#e8e4da'), { rot: E(0, a, 0) }); b.gable(p[0], y + .1, p[1], .22, .16, .05, C('#3a7a9a'), a); b.shape('box', V(p[0] + Math.sin(a) * .071, y, p[1] + Math.cos(a) * .071), V(.06, .06, .004), C('#5a5a5a'), { rot: E(0, a, 0) }); occ.push([p[0], p[1], .15]); n++; }
    for (let i = 0, n = 0; i < 40 && n < 1; i++) { const p = spot(); if (!p || terr(p[0], p[1]) !== 'beach' || occ.some(([ox, oz, orr]) => Math.hypot(ox - p[0], oz - p[1]) < (orr || .1) + .1)) continue; const y = T * .62; for (const sd of [-1, 1]) b.shape('box', V(p[0] + sd * .06, y, p[1]), V(.006, .08, .006), C('#8a6a48')); b.shape('box', V(p[0], y + .07, p[1]), V(.12, .004, .004), C('#8a6a48')); b.shape('box', V(p[0], y + .04, p[1]), V(.11, .06, .003), C('#8a9a8a')); n++; }
    if (sea.length) { const vx = sea.reduce((acc, k) => acc + Math.cos((k + .5) * Math.PI / 3), 0), vz = sea.reduce((acc, k) => acc + Math.sin((k + .5) * Math.PI / 3), 0), a = Math.atan2(vz, vx), dx = Math.cos(a), dz = Math.sin(a);
      for (const t of [.5, .65]) b.shape('oct1', V(dx * t + dz * .035, WY + .08, dz * t - dx * .035), V(.016, .016, .024), C('#8f897c'));
      for (let i = 0; i < 2; i++) { const t = .45 + i * .2, bx = dx * t + dz * (i ? .22 : -.22), bz = dz * t - dx * (i ? .22 : -.22); if (isW(terr(bx, bz)) && hexDist(bx, bz, s) < .85) boat(b, bx, WY + .01, bz, Math.atan2(dx, dz) + 1.2 * (i ? 1 : -1), ['#fbfaf6', '#e8433a'][i]); }
      for (let i = 0; i < 3; i++) { const gx = (rand() - .5) * 1.2, gz = (rand() - .5) * 1.2; b.shape('box', V(gx, T + .45 + rand() * .15, gz), V(.07, .004, .014), C('#fbfaf6'), { rot: E(0, rand() * 3, .2) }); } }
    if (tile.center !== false) for (let i = 0, n = 0; i < 40 && n < 1; i++) { const p = spot(); if (!p || !tierra(terr(p[0], p[1])) || hexDist(p[0], p[1], s) > .75 || occ.some(([ox, oz, orr]) => Math.hypot(ox - p[0], oz - p[1]) < (orr || .1) + .1)) continue; const y = terr(p[0], p[1]) === 'beach' ? T * .62 : T; b.shape('box', V(p[0], y, p[1]), V(.08, .04, .08), C('#fbfaf6')); b.shape('cyl12', V(p[0], y + .04, p[1]), V(.03, .3, .03), C('#fbfaf6')); for (let k = 0; k < 2; k++) b.shape('cyl12', V(p[0], y + .1 + k * .1, p[1]), V(.031, .04, .031), C('#c8302a')); b.shape('cyl12', V(p[0], y + .34, p[1]), V(.04, .008, .04), C('#3a3a3a')); const gl0 = b.glow; b.glow = 1; b.shape('cyl12', V(p[0], y + .348, p[1]), V(.022, .03, .022), C('#fff1b8')); b.glow = gl0; b.shape('cone8', V(p[0], y + .378, p[1]), V(.03, .03, .03), C('#c8302a')); occ.push([p[0], p[1], .1]); n++; }
  }
  // chinampas: islotes de cultivo en el agua
  if (tile.upgrade === 'chinampa') {
    const placed = [];
    for (let i = 0, n = 0; i < 60 && n < 4; i++) {
      const p = spot(); if (!p) continue;
      const [x, z] = p, rot = Math.round(rand()) * Math.PI / 3 + .2;
      const ok = [-.17, 0, .17].every(d => terr(x + Math.sin(rot) * d, z + Math.cos(rot) * d) === 'water') && hexDist(x, z, s) < .72;
      if (!ok || placed.some(([px, pz]) => Math.hypot(px - x, pz - z) < .26)) continue;
      chinampaPlot(b, x, WY, T * .9, z, .38, rot, rand, tile.season); placed.push([x, z]); n++;
    }
  }
}

// marca de estación con un número fijo por árbol (no gasta el azar de la loseta: no mueve nada de lugar)
const SEASON_FLOOR = { grass: 1, forest: 1, hill: 1, jungle: 1 };
// verde de planta (no el blanco verdoso de una pared ni un gris): el que se pinta con la estación si nadie lo marcó
function leafGreen(c) { const mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b); return c.g === mx && c.g > c.r * 1.12 && c.g > c.b * 1.02 && mx - mn > .05 && mn < .55; }
const treeK = (x, z) => { const v = Math.sin(x * 91.7 + z * 47.3) * 43758.5453; return (v - Math.floor(v)) * .98; };
export const seasonRole = (b, role, x, z, fn) => { const o = b.role; b.role = role + treeK(x, z); fn(); b.role = o; };
function paintTree(b, style, x, y, z, sc, rand, pickC) { seasonRole(b, 2, x, z, () => paintTree0(b, style, x, y, z, sc, rand, pickC)); }
function paintTree0(b, style, x, y, z, sc, rand, pickC) {
  const tr = style.trees;
  b.shape('trunk', V(x, y, z), V(.022 * sc, .1 * sc, .022 * sc), C(tr.trunk));
  const col = pickC(tr.cone);
  const blobs = 2 + Math.floor(rand() * 2);
  for (let i = 0; i < blobs; i++) {
    const a = i / blobs * 6.28 + rand();
    const r = i === 0 ? 0 : .055 * sc;
    const hy = y + (.17 + (i === 0 ? .06 : rand() * .04)) * sc;
    const c = col.clone().multiplyScalar(.92 + rand() * .16);
    b.shape('oct1', V(x + Math.cos(a) * r, hy, z + Math.sin(a) * r), V(.085 * sc, .075 * sc, .085 * sc), c, { sway: .9 * sc });
  }
  if (rand() < .15) for (let j = 0; j < 3; j++) b.shape('ico0', V(x + (rand() - .5) * .14 * sc, y + (.15 + rand() * .12) * sc, z + .07 * sc), V(.014, .014, .014), C(style.berry));
}
