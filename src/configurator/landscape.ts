/** Surroundings: sky with clouds (drawn once on the GPU), meadow, old trees and a ditch */
import * as THREE from 'three';
import * as k from './kit';

const skyFrag = /* glsl */ `
varying vec2 vUv; uniform float dusk;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 6; i++) { s += a*n(p); p = p*2.03 + 7.1; a *= .5; } return s; }
vec3 c(int hex){ vec3 s = vec3(float((hex>>16)&255), float((hex>>8)&255), float(hex&255))/255.; return pow(s, vec3(2.2)); }
void main(){
  float lon = (vUv.x - .5) * 6.28318, lat = (vUv.y - .5) * 3.14159;
  vec3 d = vec3(cos(lat)*cos(lon), sin(lat), cos(lat)*sin(lon));
  float up = max(d.y, 0.), away = .5 - .5*d.z; // 1 = behind the house
  vec3 day = mix(mix(c(0xf6e3c0), c(0xe9d9c4), 1.-away), c(0xa9c2d4), smoothstep(0., .22, up)); day = mix(day, c(0x5c86b0), smoothstep(.15, .8, up));
  vec3 eve = mix(mix(c(0x5d5f7d), c(0xf0a067), pow(away, 1.6)), c(0x6a6488), smoothstep(0., .2, up)); eve = mix(eve, c(0x16264a), smoothstep(.12, .62, up));
  vec2 q = d.xz / (up + .16);
  float w = fbm(q*vec2(.75, 1.25) + fbm(q*.6)*1.3), cl = smoothstep(.4, .7, w) * smoothstep(.015, .16, up);
  float lit = smoothstep(.35, .9, fbm(q*1.1 + 3.));
  vec3 cd = mix(c(0xb9b4b0), c(0xfff6e6), lit), ce = mix(c(0x2d3350), c(0xe08d78), lit*pow(away, 1.2));
  vec3 col = mix(mix(day, cd, cl*.85), mix(eve, ce, cl*.8), dusk);
  vec3 low = mix(c(0x77754c), c(0x14201c), dusk);
  gl_FragColor = vec4(mix(col, low, smoothstep(.0, -.03, d.y)), 1.);
}`;

function paintSky(renderer: THREE.WebGLRenderer, dusk: number) {
  const target = new THREE.WebGLRenderTarget(2048, 1024, { type: THREE.HalfFloatType, wrapS: THREE.RepeatWrapping });
  const mat = new THREE.ShaderMaterial({ uniforms: { dusk: { value: dusk } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: skyFrag, depthTest: false, toneMapped: false });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat), s = new THREE.Scene(); quad.frustumCulled = false; s.add(quad);
  const tone = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
  renderer.setRenderTarget(target); renderer.render(s, new THREE.Camera()); renderer.setRenderTarget(null); renderer.toneMapping = tone;
  mat.dispose(); quad.geometry.dispose();
  target.texture.mapping = THREE.EquirectangularReflectionMapping;
  const p = new THREE.PMREMGenerator(renderer), env = p.fromEquirectangular(target.texture).texture; p.dispose();
  return { map: target.texture, env };
}

export function buildLandscape(renderer: THREE.WebGLRenderer, light: boolean) {
  const group = new THREE.Group(), day = paintSky(renderer, 0), dusk = paintSky(renderer, 1);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: day.map }, b: { value: dusk.map }, m: { value: 0 }, dim: { value: 1 } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform sampler2D a, b; uniform float m, dim;
      void main(){ vec3 n = normalize(d); vec2 uv = vec2(atan(n.z, n.x)/6.28318 + .5, asin(clamp(n.y, -1., 1.))/3.14159 + .5);
      gl_FragColor = vec4(mix(textureLod(a, uv, 0.).rgb, textureLod(b, uv, 0.).rgb, m)*dim, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(320, 48, 24), skyMat); dome.renderOrder = -10; group.add(dome);

  // Meadow with a hole for the plot
  const s = new THREE.Shape([[-300, -300], [300, -300], [300, 300], [-300, 300]].map(([x, y]) => new THREE.Vector2(x, y)));
  const hole = new THREE.Path([[-8, -14], [-8, 9], [8, 9], [8, -14]].map(([x, y]) => new THREE.Vector2(x, y))); s.holes.push(hole);
  const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2);
  k.add(group, k.worldUV(g), k.mottled('#6d7a42', 23, 0.11), [0, -0.01, 0], false);
  k.reseed(501);
  const cols = ['#7a8646', '#95954f', '#6a7a3d', '#a39d5e', '#5d7038'];
  k.blades(group, light ? 16000 : 52000, () => {
    const x = -34 + k.rnd() * 66, z = -20 + k.rnd() * 58;
    return x > -8.1 && x < 8.05 && z > -9 && z < 14.05 ? null : [x, z];
  }, [0.12, 0.5], 0.035, cols, 0.9);

  // Ditch behind the plot and trees around it
  const water = new THREE.Mesh(new THREE.PlaneGeometry(260, 7), new THREE.MeshStandardMaterial({ color: '#53646a', roughness: 0.12, metalness: 0.5 }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, 0.01, -44); water.rotation.z = 0.05; group.add(water);
  const green = ['#5c6b36', '#6d7a3f', '#4b5a2e', '#7f8645'];
  for (const [x, z, h] of [[-15.5, -13, 10.5], [-23, -19, 12], [-32, -12, 10], [13.5, -17, 11.5], [21, -14, 10], [31, -22, 12.5], [3, -25, 12], [-9, -28, 11.5]]) k.oakTree(group, x, z, h, green, light ? 24 : 52);
  // Far tree line, softened by the haze: lumpy crowns, several deep
  const crown = new THREE.SphereGeometry(1, 22, 14), cp = crown.attributes.position, q = new THREE.Vector3();
  for (let i = 0; i < cp.count; i++) { q.fromBufferAttribute(cp, i); const f = 1 + 0.13 * Math.sin(q.x * 7 + q.y * 3) * Math.sin(q.z * 8 + 1) + 0.09 * Math.sin(q.y * 13 + q.x * 5) * Math.sin(q.z * 11); cp.setXYZ(i, q.x * f, q.y * f, q.z * f); }
  crown.computeVertexNormals();
  k.scatter(group, crown, new THREE.MeshStandardMaterial({ roughness: 1 }), light ? 200 : 330, (o) => {
    const a = k.rnd() * 6.283, r = 88 + k.rnd() * 60, w = 2.6 + k.rnd() * 2.8;
    o.position.set(Math.sin(a) * r, 2 + k.rnd() * 2.5, Math.cos(a) * r); o.rotation.y = k.rnd() * 6; o.scale.set(w, w * (0.9 + k.rnd() * 0.5), w); return k.shade(k.pick(['#4d5e33', '#5a6b3a', '#435330', '#66733e']), (k.rnd() - 0.5) * 0.05);
  }, false);
  return { group, day, dusk, skyMat, dome };
}
