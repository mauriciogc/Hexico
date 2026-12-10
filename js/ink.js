// Línea de tinta: se dibuja la escena a una textura, luego otra vez con normales; donde cambian
// mucho la profundidad o la normal se pinta tinta. Así sale el contorno de árboles, losetas y casas.
// La usan el juego (world.js) y la vitrina de dev/.
import * as THREE from '../vendor/three.module.min.js';

export function createInk(renderer, scene, camera, style, uniforms) {
    const o = style.outline;
    const rtColor = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    rtColor.depthTexture = new THREE.DepthTexture(1, 1);
    const rtNormal = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
    const normalMat = new THREE.MeshNormalMaterial();
    normalMat.onBeforeCompile = sh => {
      sh.uniforms.uTime = uniforms.uTime;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aSway;\nuniform float uTime;')
        .replace('#include <begin_vertex>', `vec3 transformed = vec3(position);
          vec4 wp0 = modelMatrix * vec4(position, 1.0);
          transformed.x += sin(uTime * 1.9 + wp0.x * 1.7 + wp0.z * .9) * aSway * .045;
          transformed.z += cos(uTime * 1.4 + wp0.z * 1.3 + wp0.x * .5) * aSway * .03;`);
    };
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: {
        tColor: { value: rtColor.texture }, tDepth: { value: rtColor.depthTexture }, tNormal: { value: rtNormal.texture },
        uRes: { value: new THREE.Vector2(1, 1) }, uNear: { value: camera.near }, uFar: { value: camera.far },
        uInk: { value: new THREE.Color(o.ink) }, uThick: { value: o.thick }, uDepth: { value: o.depth }, uNormal: { value: o.normal },
      },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `uniform sampler2D tColor, tDepth, tNormal; uniform vec2 uRes; uniform float uNear, uFar, uThick, uDepth, uNormal; uniform vec3 uInk; varying vec2 vUv;
        float lin(float d) { return uNear * uFar / (uFar - d * (uFar - uNear)); }
        void main() {
          vec4 c = texture2D(tColor, vUv);
          float d0 = lin(texture2D(tDepth, vUv).x);
          vec3 n0 = texture2D(tNormal, vUv).xyz;
          float e = 0.;
          vec2 px = uThick / uRes;
          vec2 offs[4]; offs[0] = vec2(px.x, 0.); offs[1] = vec2(-px.x, 0.); offs[2] = vec2(0., px.y); offs[3] = vec2(0., -px.y);
          for (int i = 0; i < 4; i++) {
            float d = lin(texture2D(tDepth, vUv + offs[i]).x);
            e = max(e, smoothstep(uDepth, uDepth * 2., (d - d0) / d0));
            ${o.silhouette ? '' : `vec3 n = texture2D(tNormal, vUv + offs[i]).xyz;
            e = max(e, smoothstep(uNormal, uNormal * 1.6, distance(n, n0)));`}
          }
          e *= 1. - smoothstep(30., 55., d0) * .7;
          vec3 base = c.a > .001 ? c.rgb / c.a : vec3(0.);
          float a = max(c.a, e * .9);
          // tint: la línea es un tono oscuro de lo que rodea (verde oscuro en el pasto, terracota en techos)
          vec3 inkC = ${o.tint ? `mix(base * ${o.tint.toFixed(2)}, uInk, .25)` : 'uInk'};
          vec3 col = mix(base, inkC, a > .001 ? (e * .9) / a : 0.);
          gl_FragColor = vec4(col, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          ${o.filter || ''}
          gl_FragColor.rgb *= gl_FragColor.a;
        }`,
      depthTest: false, depthWrite: false, transparent: false, blending: THREE.NoBlending, // el color ya viene premultiplicado
    }));
    const postScene = new THREE.Scene(); postScene.add(quad);
    const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const hidden = [];
    return {
      resize(w, h) { rtColor.setSize(w, h); rtNormal.setSize(w, h); quad.material.uniforms.uRes.value.set(w, h); quad.material.uniforms.uThick.value = o.thick * renderer.getPixelRatio(); },
      render() {
        renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera);
        // silhouette: solo contorno por profundidad, sin la pasada de normales (la más cara)
        if (!o.silhouette) {
          hidden.length = 0;
          scene.traverse(ob => { if (ob.userData.noOutline && ob.visible) { ob.visible = false; hidden.push(ob); } });
          const fog = scene.fog; scene.fog = null; scene.overrideMaterial = normalMat;
          renderer.setRenderTarget(rtNormal); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
          scene.overrideMaterial = null; scene.fog = fog;
          hidden.forEach(ob => { ob.visible = true; });
        }
        renderer.setRenderTarget(null); renderer.setClearColor(0x000000, 0); renderer.clear();
        renderer.render(postScene, postCam);
      },
    };
}
