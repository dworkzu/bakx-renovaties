/** Renders the scene. Two modes: the scroll story (camera on rails) and free (the visitor turns the house). Draws only when something changes. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildWorld } from './scene';
import { buildLandscape } from './landscape';
import { oldState, storyParts, styles, type State } from './options';

type P3 = [number, number, number];
interface Shot { p: P3; t: P3; fov: number; room?: boolean }
const shots: Record<string, Shot> = {
  buiten: { p: [15.5, 8.6, 28], t: [-0.2, 2.1, 2.2], fov: 32 }, binnen: { p: [1.2, 4, 14.6], t: [0, 2.9, -3], fov: 30 },
  groen: { p: [10.5, 8, 20.5], t: [0.2, 0.4, 7], fov: 32 }, terras: { p: [8.6, 5.2, 12.2], t: [1.6, 0.6, 2], fov: 32 }, erf: { p: [4.5, 5, 16.5], t: [-6.2, 1, 5.2], fov: 32 },
  overkapping: { p: [3.2, 3.7, 14.8], t: [-5.4, 1.1, 9], fov: 32 }, water: { p: [8.8, 5.6, 17.6], t: [2, 0, 8.4], fov: 32 },
  gevel: { p: [11, 6.2, 16.5], t: [0.4, 3.2, 0], fov: 32 }, dak: { p: [9, 11.5, 16], t: [0, 6, -2.5], fov: 32 }, pui: { p: [5, 3.6, 13], t: [-0.8, 1.9, 0], fov: 32 },
  vloer: { p: [-1.6, 2.4, 6.6], t: [-2.2, 1.35, -3.6], fov: 30 }, keuken: { p: [2.4, 2.4, 5.8], t: [2.6, 1.3, -3.8], fov: 30 }, badkamer: { p: [2.4, 5, 5.2], t: [2.65, 4, -3.8], fov: 30 },
};
/** One camera position per story chapter, in the order of `chapters` in options.ts */
const rail: Shot[] = [
  { p: [12.5, 3.3, 27], t: [-2.4, 3.5, 0], fov: 34 },
  { p: [16.5, 6.2, 20.5], t: [-2, 3.1, 0.5], fov: 34 },
  { p: [10.2, 6.8, 20], t: [-1.8, 0.7, 5], fov: 34 },
  { p: [7.4, 2.7, 17.2], t: [-3.2, 1.2, 7.6], fov: 36 },
  { p: [12.5, 4.2, 17], t: [-2.4, 4.1, -1], fov: 34 },
  { p: [5, 2.1, 12.4], t: [-2.4, 1.9, 0], fov: 36 },
  { p: [0.35, 1.62, -0.55], t: [-2.75, 1.12, -4.8], fov: 56, room: true },
  { p: [0, 1.62, -0.7], t: [2.75, 1.15, -4.8], fov: 54, room: true },
  { p: [1.1, 4.55, -0.6], t: [2.95, 3.85, -4.9], fov: 56, room: true },
  { p: [13.5, 4.9, 25.5], t: [-2.2, 2.5, 1], fov: 34 },
];
const via: Record<number, Shot> = { 5: { p: [1.15, 1.7, 5.2], t: [-0.6, 1.55, -2.5], fov: 42 } };
const cut = new Set([7, 8]); // these moves go through black instead of through the wall

const ease = (t: number) => 1 - (1 - t) ** 3;
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
const ramp = (x: number, a: number, b: number) => THREE.MathUtils.smoothstep(x, a, b);
const band = (x: number, a: number, b: number, c: number, d: number) => ramp(x, a, b) * (1 - ramp(x, c, d));

export async function createViewer(canvas: HTMLCanvasElement, veil: (opacity: number) => void) {
  const light = matchMedia('(max-width: 860px), (pointer: coarse)').matches;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pause = () => new Promise<void>((r) => setTimeout(r));
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, light ? 1.5 : 1.75));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1, 0.12, 700), look = new THREE.Vector3();
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = !calm; controls.dampingFactor = 0.08; controls.enablePan = false; controls.enableZoom = false;
  controls.minPolarAngle = 0.55; controls.maxPolarAngle = 1.47; controls.rotateSpeed = 0.55; controls.enabled = false;
  canvas.style.touchAction = 'pan-y'; // swipe sideways turns the house, swipe up and down scrolls the page

  const land = buildLandscape(renderer, light); scene.add(land.group); await pause();
  const world = await buildWorld(light, pause); scene.add(world.root); await pause();
  const sweep = new THREE.Plane(new THREE.Vector3(-1, 0, 0), -9); world.plan.material.clippingPlanes = [sweep];
  scene.fog = new THREE.Fog('#e6dcc6', 55, 210);

  const sun = new THREE.DirectionalLight('#fff', 3);
  sun.position.set(19, 14, 16); sun.target.position.set(0, 0, 2); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(light ? 2048 : 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.035; sun.shadow.radius = 2.5;
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 15, bottom: -14, near: 4, far: 52 });
  const sky = new THREE.HemisphereLight('#dfeaf2', '#8f8265', 1);
  scene.add(sun, sun.target, sky);

  let mode: 'story' | 'free' = 'story';
  let state: State = { ...oldState }, told: State = { ...oldState }, inside = false, night = false, split: number | null = null, lastShot = 'buiten';
  let at = 0, goal = 0, eveningNow = 0; // story position, in chapters
  let shift = 0, drop = 0; // part of the canvas covered by the panel, right and bottom
  let running = false, visible = true;
  let fly: { t: number; p0: THREE.Vector3; p1: THREE.Vector3; g0: THREE.Vector3; g1: THREE.Vector3; f0: number; f1: number } | null = null;
  const grow: { o: THREE.Object3D; t: number }[] = [];
  const plan = styles[0].state;

  function show(s: State) {
    world.outside.forEach((o) => { o.visible = true; });
    world.apply(s);
    if (inside && mode === 'free') world.outside.forEach((o) => { o.visible = false; });
  }
  const cFrom = new THREE.Color(), cTo = new THREE.Color();
  const mix = (a: string, b: string, t: number) => cFrom.set(a).lerp(cTo.set(b), t);
  /** Light. eve: 0 day to 1 evening, room: 0 outside to 1 inside, warm: 0 grey day to 1 golden, dim: darker while the plan is drawn */
  function mood(eve: number, room: number, warm: number, dim: number) {
    eveningNow = eve;
    scene.environment = eve > 0.5 ? land.dusk.env : land.day.env;
    scene.environmentIntensity = (eve > 0.5 ? 0.9 : lerp(0.72, 0.45, eve * 2)) * (1 + room * 0.75) * lerp(0.35, 1, dim);
    sun.color.copy(mix('#dfe3e6', '#ffdca6', warm)).lerp(cTo.set('#8d9ccf'), eve);
    sun.intensity = lerp(lerp(1.6, 3.9, warm), 0.45, eve) * (1 - room * 0.35) * lerp(0.2, 1, dim);
    sky.intensity = lerp(0.75, 0.25, eve) * (1 + room * 0.9) * lerp(0.4, 1, dim);
    renderer.toneMappingExposure = lerp(1, 1.25, eve);
    land.skyMat.uniforms.m.value = eve; land.skyMat.uniforms.dim.value = lerp(0.3, 1, dim) * lerp(0.86, 1, warm);
    scene.fog!.color.copy(mix('#e3d9c4', '#6d6473', eve)).multiplyScalar(lerp(0.3, 1, dim) * lerp(0.88, 1, warm));
    world.rooms.forEach((l, i) => { l.color.copy(mix('#fff7ec', '#ffc27a', eve)); l.intensity = [16, 14, 9, 9][i] * Math.max(eve, room * 0.36); });
    world.garden.forEach((l) => { l.intensity = (l.userData.on ?? 0) * eve; });
    world.glow.forEach((m) => { m.emissiveIntensity = m.name === 'water' ? lerp(0.1, 0.35, eve) : lerp(lerp(0.3, 1.2, room), 3, eve); });
  }
  function freeMood() { mood(night ? 1 : 0, inside ? 1 : 0, 1, 1); renderer.shadowMap.needsUpdate = true; }

  // ---------- Camera ----------
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  /** Fits a shot to the screen: tall screens step back outside and use a wider lens inside */
  function fit(s: Shot) {
    const w = canvas.clientWidth * (1 - shift), h = canvas.clientHeight * (1 - drop) - (drop && mode === 'free' ? 100 : 0), a = w / h, t = new THREE.Vector3(...s.t), p = new THREE.Vector3(...s.p);
    if (a < 1.1 && mode === 'story' && !s.room) { t.x += 2.1; p.x += 1.2; } // tall screen: text sits below the house, so centre it
    let fov = s.fov;
    if (s.room) { const half = Math.tan(THREE.MathUtils.degToRad(a < 1 ? 27 : 38)); if (a < 1.5) fov = clamp(THREE.MathUtils.radToDeg(Math.atan(half / a)) * 2, s.fov, 84); }
    else p.sub(t).multiplyScalar(clamp(1.42 / a, 1, mode === 'story' ? 1.75 : 2)).add(t);
    return { p, t, fov };
  }
  function lens(fov: number) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    camera.fov = THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(fov / 2)) / (1 - drop))) * 2;
    camera.aspect = w / h;
    // Keep the house in the middle of the part that the panel leaves free
    if (shift || drop) camera.setViewOffset(w, h, (w * shift) / 2, (h * drop) / 2 - (drop && mode === 'free' ? 42 : 0), w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  let base = 34;
  function ride(s: number) {
    const i = Math.min(Math.floor(s), rail.length - 1), f = s - i, a = fit(rail[i]), next = rail[i + 1];
    // First part of a chapter: stand still, with a slow drift. Second part: move on
    const e = next ? ramp(f, 0.42, 1) : 0, drift = Math.sin(clamp(f, 0, 0.5) * Math.PI) * (rail[i].room ? 0.12 : 0.5);
    let dark = 0;
    if (!next || e === 0) { camera.position.copy(a.p); look.copy(a.t); base = a.fov; }
    else if (cut.has(i)) { const b = fit(next), u = e < 0.5 ? a : b; camera.position.copy(u.p); look.copy(u.t); base = u.fov; dark = 1 - Math.abs(e - 0.5) * 2.4; }
    else {
      const b = fit(next), m = via[i] && fit(via[i]);
      if (m) { new THREE.CatmullRomCurve3([a.p, m.p, b.p]).getPoint(e, camera.position); new THREE.CatmullRomCurve3([a.t, m.t, b.t]).getPoint(e, look); base = e < 0.5 ? lerp(a.fov, m.fov, e * 2) : lerp(m.fov, b.fov, e * 2 - 1); }
      else { camera.position.lerpVectors(a.p, b.p, e); look.lerpVectors(a.t, b.t, e); base = lerp(a.fov, b.fov, e); }
    }
    camera.position.x += drift; camera.position.y += drift * 0.15;
    lens(base); camera.lookAt(look); veil(clamp(dark, 0, 1));
  }
  function tell(s: number) {
    ride(s);
    const next: State = Object.fromEntries(Object.entries(plan).map(([id, o]) => [id, s >= storyParts[id] ? o : 0]));
    let changed = false;
    for (const id in next) if (next[id] !== told[id]) { changed = true; if (!calm) start(world.parts[id][next[id]]); }
    if (changed) { told = next; show(told); renderer.shadowMap.needsUpdate = true; }
    // Drawn plan
    const line = band(s, 0.75, 1, 1.72, 2.1);
    world.plan.visible = line > 0.01; world.plan.material.opacity = line * 0.8; sweep.constant = lerp(-9, 9.5, ramp(s, 0.78, 1.45));
    // Scaffold
    const sc = band(s, 3.62, 3.95, 4.42, 4.62), was = world.scaffold.visible; world.scaffold.visible = sc > 0.01;
    if (world.scaffold.visible || was) { world.scaffold.scale.y = Math.max(0.001, sc); renderer.shadowMap.needsUpdate = true; }
    mood(ramp(s, 8.6, 8.75), s > 8.7 ? 0 : ramp(s, 5.72, 5.95), ramp(s, 2, 4.5), 1 - band(s, 0.7, 1.05, 1.6, 2.05));
  }
  function start(o: THREE.Object3D) { const g = grow.find((x) => x.o === o); if (g) g.t = 0; else grow.push({ o, t: 0 }); }

  // ---------- Loop ----------
  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight; land.dome.position.copy(camera.position);
    if (split === null || mode === 'story') { renderer.setScissorTest(false); renderer.render(scene, camera); return; }
    renderer.setScissorTest(true);
    const x = Math.round(w * split);
    for (const [s, x0, x1] of [[oldState, 0, x], [state, x, w]] as [State, number, number][]) {
      show(s); freeMood();
      renderer.setScissor(x0, 0, Math.max(0, x1 - x0), h); renderer.render(scene, camera);
    }
  }
  let before = 0, slow = 0;
  function step(dt: number) {
    let busy = false;
    for (let i = grow.length - 1; i >= 0; i--) {
      const g = grow[i]; g.t = Math.min(1, g.t + dt / 0.75); g.o.scale.y = Math.max(0.001, ease(g.t));
      if (g.t >= 1) grow.splice(i, 1);
      renderer.shadowMap.needsUpdate = true; busy = true;
    }
    if (mode === 'story') {
      const d = goal - at;
      if (Math.abs(d) > 0.0005) { at = calm || Math.abs(d) > 2.5 ? goal : at + d * (1 - Math.exp(-dt * 6)); busy = true; } else at = goal;
      tell(at);
    } else {
      if (fly) {
        fly.t = Math.min(1, fly.t + dt / 1.2); const e = ease(fly.t);
        camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.g0, fly.g1, e); lens(base = lerp(fly.f0, fly.f1, e));
        if (fly.t >= 1) { fly = null; controls.enabled = true; } busy = true;
      }
      if (controls.enabled ? controls.update() : (camera.lookAt(controls.target), false)) busy = true;
    }
    draw(); return busy;
  }
  function tick(now: number) {
    const raw = now - before, dt = clamp(raw / 1000, 0.001, 0.05); before = now;
    const busy = step(dt);
    // Lower the resolution on devices that cannot keep up
    if (raw > 40 && raw < 400 && ++slow >= 12 && renderer.getPixelRatio() > 0.8) { renderer.setPixelRatio(Math.max(0.8, renderer.getPixelRatio() * 0.78)); slow = 0; }
    if (busy && visible) requestAnimationFrame(tick); else running = false;
  }
  function wake() { if (!running && visible) { running = true; before = performance.now(); requestAnimationFrame(tick); } }
  function refresh() { show(mode === 'story' ? told : state); if (mode === 'free') freeMood(); renderer.shadowMap.needsUpdate = true; wake(); }

  const isRoom = (n: string) => ['binnen', 'vloer', 'keuken', 'badkamer'].includes(n);
  function go(name: string, animate = true) {
    lastShot = name; if (mode !== 'free') return;
    const b = fit(shots[name]), changed = isRoom(name) !== inside;
    inside = isRoom(name);
    controls.minAzimuthAngle = inside ? -0.6 : -1.15; controls.maxAzimuthAngle = inside ? 0.75 : 1.45;
    if (calm || !animate) { camera.position.copy(b.p); controls.target.copy(b.t); lens(base = b.fov); fly = null; controls.enabled = true; controls.update(); }
    else { controls.enabled = false; fly = { t: 0, p0: camera.position.clone(), p1: b.p, g0: controls.target.clone(), g1: b.t, f0: base, f1: b.fov }; }
    if (changed) refresh(); else wake();
  }
  function setMode(m: 'story' | 'free', cover: { right: number; bottom: number }) {
    if (m === mode) return;
    mode = m; veil(0);
    grow.forEach((g) => { g.o.scale.y = 1; }); grow.length = 0;
    if (m === 'free') { shift = cover.right; drop = cover.bottom; world.plan.visible = world.scaffold.visible = false; controls.target.copy(look); inside = false; refresh(); go(lastShot); }
    else { shift = 0; tall(); controls.enabled = false; fly = null; inside = false; at = goal; refresh(); }
  }
  /** Story text covers the bottom of a tall screen, so keep the picture above it */
  function tall() { drop = canvas.clientWidth / canvas.clientHeight < 1 ? 0.3 : 0; }
  let width = 0, height = 0;
  function resize(cover?: { right: number; bottom: number }) {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    width = w; height = h; if (mode === 'story') tall(); if (cover && mode === 'free') { shift = cover.right; drop = cover.bottom; }
    renderer.setSize(w, h, false); if (mode === 'free') go(lastShot, false); else tell(at);
    refresh();
  }
  controls.addEventListener('change', wake);
  // A phone's address bar sliding away must not make the picture jump
  new ResizeObserver(() => { if (canvas.clientWidth !== width || Math.abs(canvas.clientHeight - height) > 90) resize(); }).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(canvas);

  resize(); await pause();
  await renderer.compileAsync(scene, camera); draw();
  return {
    set(next: State) {
      if (mode === 'free' && !calm) for (const id in next) if (next[id] !== state[id]) start(world.parts[id][next[id]]);
      state = { ...next }; if (mode === 'free') refresh();
    },
    story(s: number) { goal = s; if (mode === 'story') wake(); },
    setMode, go, resize,
    setNight(on: boolean) { night = on; if (mode === 'free') { freeMood(); wake(); } },
    compare(x: number | null) { split = x; if (mode === 'free') { if (x === null) refresh(); else wake(); } },
    get evening() { return eveningNow > 0.5; },
    /** One finished frame, for posters and tests */
    still(s?: number) {
      if (s !== undefined) { at = goal = s; }
      for (let i = 0; i < 40; i++) { grow.forEach((g) => { g.t = 1; }); if (fly) fly.t = 1; const busy = mode === 'story' ? (tell(at), grow.length > 0) : true; grow.forEach((g) => { g.o.scale.y = 1; }); grow.length = 0; if (!busy) break; if (mode === 'free') { step(1); break; } }
      renderer.shadowMap.needsUpdate = true; draw();
    },
  };
}
