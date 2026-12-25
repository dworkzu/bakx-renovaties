/** Renders the scene: camera, light, animation and the before/after split. Draws only when something changes. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildWorld } from './scene';
import { oldState, type State } from './options';

type Shot = [[number, number, number], [number, number, number]];
const shots: Record<string, Shot> = {
  buiten: [[17.5, 14.5, 33], [0.1, 1.45, 2.2]],
  binnen: [[1.2, 4, 14.6], [0, 2.9, -3]],
  groen: [[10.5, 8, 20.5], [0.2, 0.4, 7]], terras: [[8.6, 5.2, 12.2], [1.6, 0.6, 2]], erf: [[4.5, 5, 16.5], [-6.2, 1, 5.2]],
  overkapping: [[3.2, 3.7, 14.8], [-5.4, 1.1, 9]], water: [[8.8, 5.6, 17.6], [2, 0, 8.4]],
  gevel: [[11, 6.2, 16.5], [0.4, 3.2, 0]], dak: [[9, 11.5, 16], [0, 6, -2.5]], pui: [[5, 3.6, 13], [-0.8, 1.9, 0]],
  vloer: [[-1.6, 2.4, 6.6], [-2.2, 1.35, -3.6]], keuken: [[2.4, 2.4, 5.8], [2.6, 1.3, -3.8]], badkamer: [[2.4, 5, 5.2], [2.65, 4, -3.8]],
};
const ease = (t: number) => 1 - (1 - t) ** 3;

export function createViewer(canvas: HTMLCanvasElement) {
  const light = matchMedia('(max-width: 860px), (pointer: coarse)').matches;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, light ? 1.75 : 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.setScissorTest(false);

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.5, 120);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = !calm; controls.dampingFactor = 0.08; controls.enablePan = false; controls.enableZoom = false;
  controls.minPolarAngle = 0.55; controls.maxPolarAngle = 1.5; controls.rotateSpeed = 0.55;
  canvas.style.touchAction = 'pan-y'; // swipe sideways turns the house, swipe up and down scrolls the page

  const world = buildWorld(light);
  scene.add(world.root);

  const sun = new THREE.DirectionalLight('#fff0d8', 3.1);
  sun.position.set(13, 17, 15); sun.target.position.set(0, 0, 2); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(light ? 2048 : 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.035; sun.shadow.radius = 2.5;
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -14, near: 4, far: 48 });
  const sky = new THREE.HemisphereLight('#dfeaf2', '#8f8265', 0.75);
  scene.add(sun, sun.target, sky);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.ShadowMaterial({ opacity: 0.2 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -1.74; floor.receiveShadow = true; scene.add(floor);

  const skyMap = (stops: [number, string][]) => {
    const c = document.createElement('canvas'); c.width = 16; c.height = 256; const x = c.getContext('2d')!, g = x.createLinearGradient(0, 0, 0, 256);
    stops.forEach(([p, s]) => g.addColorStop(p, s)); x.fillStyle = g; x.fillRect(0, 0, 16, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.mapping = THREE.EquirectangularReflectionMapping;
    const p = new THREE.PMREMGenerator(renderer), out = p.fromEquirectangular(t).texture; t.dispose(); p.dispose(); return out;
  };
  const dayEnv = skyMap([[0, '#7ea6c9'], [0.42, '#dbe8ee'], [0.5, '#fbf6ea'], [0.52, '#a79d85'], [1, '#6f6a56']]);
  const nightEnv = skyMap([[0, '#0c1626'], [0.42, '#26364c'], [0.5, '#6d6255'], [0.52, '#1c211d'], [1, '#101512']]);

  let state: State = { ...oldState }, inside = false, night = false, split: number | null = null;
  let running = false, visible = true, lastShot = 'buiten';
  let fly: { t: number; p0: THREE.Vector3; p1: THREE.Vector3; g0: THREE.Vector3; g1: THREE.Vector3 } | null = null;
  const grow: { o: THREE.Object3D; t: number }[] = [];

  function show(s: State) {
    world.outside.forEach((o) => { o.visible = true; });
    world.apply(s);
    if (inside) world.outside.forEach((o) => { o.visible = false; });
  }
  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (split === null) { renderer.setScissorTest(false); renderer.render(scene, camera); return; }
    renderer.setScissorTest(true);
    const x = Math.round(w * split);
    for (const [s, x0, x1] of [[oldState, 0, x], [state, x, w]] as [State, number, number][]) {
      show(s); renderer.shadowMap.needsUpdate = true;
      renderer.setScissor(x0, 0, Math.max(0, x1 - x0), h); renderer.render(scene, camera);
    }
  }
  let before = 0, slow = 0;
  function tick(now: number) {
    const dt = Math.min(0.05, (now - before) / 1000 || 0.016), raw = now - before; before = now;
    let busy = false;
    if (fly) {
      fly.t = Math.min(1, fly.t + dt / 1.1); const e = ease(fly.t);
      camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.g0, fly.g1, e);
      if (fly.t >= 1) fly = null;
      busy = true;
    }
    for (let i = grow.length - 1; i >= 0; i--) {
      const g = grow[i]; g.t = Math.min(1, g.t + dt / 0.7); g.o.scale.y = Math.max(0.001, ease(g.t));
      if (g.t >= 1) grow.splice(i, 1);
      renderer.shadowMap.needsUpdate = true; busy = true;
    }
    if (controls.update()) busy = true;
    draw();
    // Lower the resolution on devices that cannot keep up
    if (raw > 45 && raw < 400 && ++slow === 14 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() * 0.7)); slow = 0; }
    if (busy && visible) requestAnimationFrame(tick); else running = false;
  }
  function wake() { if (!running && visible) { running = true; before = performance.now(); requestAnimationFrame(tick); } }
  function refresh() { show(state); renderer.shadowMap.needsUpdate = true; wake(); }

  function place(name: string): [THREE.Vector3, THREE.Vector3] {
    const [p, t] = shots[name], target = new THREE.Vector3(...t), pos = new THREE.Vector3(...p);
    const room = zoneInside(name) && name !== 'binnen' ? 1.25 : 1.5, f = THREE.MathUtils.clamp(room / camera.aspect, 1, name === 'buiten' ? 1.95 : 1.7);
    return [pos.sub(target).multiplyScalar(f).add(target), target];
  }
  const zoneInside = (n: string) => ['binnen', 'vloer', 'keuken', 'badkamer'].includes(n);
  function go(name: string, animate = true) {
    lastShot = name;
    const [p1, g1] = place(name), changed = zoneInside(name) !== inside;
    inside = zoneInside(name);
    controls.minAzimuthAngle = inside ? -0.6 : -1.15; controls.maxAzimuthAngle = inside ? 0.75 : 1.45;
    if (calm || !animate) { camera.position.copy(p1); controls.target.copy(g1); fly = null; }
    else fly = { t: 0, p0: camera.position.clone(), p1, g0: controls.target.clone(), g1 };
    if (changed) { mood(); refresh(); } else wake();
  }
  /** Four moods: day or evening, seen from outside or inside */
  function mood() {
    scene.environment = night ? nightEnv : dayEnv; scene.environmentIntensity = night ? 0.8 : inside ? 1.05 : 0.8;
    sun.color.set(night ? '#7f9ccc' : '#fff0d8'); sun.intensity = night ? 0.6 : inside ? 1.9 : 3;
    sky.intensity = night ? 0.35 : inside ? 1.5 : 1.1;
    renderer.toneMappingExposure = night ? 1.25 : 1.08;
    world.lamps.visible = night || inside;
    world.rooms.forEach((l, i) => { l.color.set(night ? '#ffc27a' : '#fff7ec'); l.intensity = [16, 14, 9, 9][i] * (night ? 1 : 0.55); });
    world.glow.forEach((m) => { m.emissiveIntensity = m.name === 'water' ? (night ? 0.35 : 0.1) : night ? 3 : inside ? 1.2 : 0.35; });
    renderer.shadowMap.needsUpdate = true; wake();
  }
  function setNight(on: boolean) { night = on; mood(); }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); go(lastShot, false);
  }
  controls.addEventListener('start', () => { fly = null; });
  controls.addEventListener('change', wake);
  let width = 0, height = 0;
  new ResizeObserver(() => { if (canvas.clientWidth !== width || Math.abs(canvas.clientHeight - height) > 90) { width = canvas.clientWidth; height = canvas.clientHeight; resize(); } }).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(canvas);

  resize(); setNight(false); refresh();
  return {
    set(next: State) {
      for (const id in next) if (next[id] !== state[id] && !calm) {
        const o = world.parts[id][next[id]];
        if (!grow.some((g) => g.o === o)) grow.push({ o, t: 0 });
      }
      state = { ...next }; refresh();
    },
    go, setNight,
    zoom(f: number) { const v = camera.position.clone().sub(controls.target), l = THREE.MathUtils.clamp(v.length() * f, 6, 60); fly = { t: 0, p0: camera.position.clone(), p1: v.setLength(l).add(controls.target), g0: controls.target.clone(), g1: controls.target.clone() }; wake(); },
    compare(x: number | null) { split = x; if (x === null) refresh(); else wake(); },
    get inside() { return inside; }, get night() { return night; },
    /** One finished frame, for posters and tests */
    still() { grow.forEach((g) => { g.o.scale.y = 1; }); grow.length = 0; if (fly) { camera.position.copy(fly.p1); controls.target.copy(fly.g1); fly = null; } controls.update(); renderer.shadowMap.needsUpdate = true; draw(); },
  };
}
