/** Building blocks for the scene: materials with generated textures, boxes, windows, foliage. No external assets. */
import * as THREE from 'three';

export type V3 = [number, number, number];
let seed = 7;
/** Seeded random, so the scene looks the same on every visit */
export const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
export const reseed = (n: number) => { seed = n; };
const between = (a: number, b: number) => a + rnd() * (b - a);

function canvas(size: number, draw: (c: CanvasRenderingContext2D, s: number) => void) {
  const el = document.createElement('canvas');
  el.width = el.height = size;
  draw(el.getContext('2d')!, size);
  return el;
}
function texture(el: HTMLCanvasElement, metres: number, srgb = true) {
  const t = new THREE.CanvasTexture(el);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / metres, 1 / metres);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function shade(hex: string, amount: number) {
  const c = new THREE.Color(hex), hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl, THREE.SRGBColorSpace);
  return '#' + c.setHSL(hsl.h, hsl.s, THREE.MathUtils.clamp(hsl.l + amount, 0, 1), THREE.SRGBColorSpace).getHexString();
}
function grain(c: CanvasRenderingContext2D, s: number, n: number, alpha: number) {
  for (let i = 0; i < n; i++) {
    c.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${alpha * rnd()})` : `rgba(0,0,0,${alpha * rnd()})`;
    const r = 1 + rnd() * 2;
    c.fillRect(rnd() * s, rnd() * s, r, r);
  }
}

export const plain = (color: string, roughness = 0.8, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

export function brick(color: string, mortar: string, spread = 0.06, dirt = 0) {
  const rows = 16, cols = 5;
  const paint = (bump: boolean) => canvas(1024, (c, s) => {
    c.fillStyle = bump ? '#333' : mortar; c.fillRect(0, 0, s, s);
    const h = s / rows, w = s / cols, j = s * 0.008;
    for (let r = 0; r < rows; r++) for (let k = -1; k < cols; k++) {
      reseed(1000 + r * 37 + ((k + cols) % cols) * 11);
      c.fillStyle = bump ? '#ddd' : shade(color, between(-spread, spread));
      c.fillRect(k * w + (r % 2 ? w / 2 : 0) + j / 2, r * h + j / 2, w - j, h - j);
    }
    reseed(5);
    grain(c, s, 14000, bump ? 0.18 : 0.09);
    if (dirt) for (let i = 0; i < 26; i++) {
      const x = rnd() * s, y = rnd() * s, r = between(60, 200);
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(30,28,20,${dirt * rnd()})`); g.addColorStop(1, 'rgba(30,28,20,0)');
      c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });
  return new THREE.MeshStandardMaterial({ map: texture(paint(false), 1.1), bumpMap: texture(paint(true), 1.1, false), bumpScale: 1.2, roughness: 0.92 });
}

export function stucco(color: string) {
  reseed(9);
  const map = canvas(512, (c, s) => { c.fillStyle = color; c.fillRect(0, 0, s, s); grain(c, s, 16000, 0.035); });
  const bump = canvas(512, (c, s) => { c.fillStyle = '#888'; c.fillRect(0, 0, s, s); grain(c, s, 26000, 0.3); });
  return new THREE.MeshStandardMaterial({ map: texture(map, 1.6), bumpMap: texture(bump, 1.6, false), bumpScale: 0.5, roughness: 0.95 });
}

/** Boards of a given width in metres. dir 'v' = vertical boards */
export function wood(color: string, board = 0.14, dir: 'v' | 'h' = 'v', opts: { spread?: number; gap?: string; rough?: number } = {}) {
  const { spread = 0.035, gap = 'rgba(0,0,0,.55)', rough = 0.72 } = opts, n = 8;
  const paint = (bump: boolean) => canvas(1024, (c, s) => {
    if (dir === 'h') { c.translate(s, 0); c.rotate(Math.PI / 2); }
    const w = s / n;
    for (let i = 0; i < n; i++) {
      reseed(300 + i * 17);
      c.fillStyle = bump ? '#bbb' : shade(color, between(-spread, spread)); c.fillRect(i * w, 0, w + 1, s);
      for (let g = 0; g < 34; g++) {
        const x = i * w + rnd() * w; c.strokeStyle = rnd() > 0.4 ? `rgba(20,10,0,${0.05 + rnd() * 0.13})` : `rgba(255,240,215,${rnd() * 0.09})`;
        c.lineWidth = between(0.6, 2.4); c.beginPath(); c.moveTo(x, 0); c.lineTo(x, s); c.stroke();
      }
      c.fillStyle = bump ? '#000' : gap; c.fillRect(i * w, 0, Math.max(3, s * 0.004), s);
    }
  });
  return new THREE.MeshStandardMaterial({ map: texture(paint(false), board * n), bumpMap: texture(paint(true), board * n, false), bumpScale: 0.8, roughness: rough });
}

export function tiles(color: string, joint: string, size: number, opts: { spread?: number; rough?: number; vein?: boolean } = {}) {
  const { spread = 0.02, rough = 0.5, vein = false } = opts;
  const map = canvas(1024, (c, s) => {
    reseed(71);
    const n = 4, w = s / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { c.fillStyle = shade(color, between(-spread, spread)); c.fillRect(x * w, y * w, w, w); }
    grain(c, s, 12000, 0.05);
    if (vein) for (let i = 0; i < 16; i++) {
      c.strokeStyle = `rgba(110,95,75,${between(0.05, 0.2)})`; c.lineWidth = between(1, 3); c.beginPath();
      let x = rnd() * s, y = rnd() * s; c.moveTo(x, y);
      for (let k = 0; k < 8; k++) { x += between(-10, 90); y += between(-50, 50); c.lineTo(x, y); } c.stroke();
    }
    c.fillStyle = joint;
    for (let i = 0; i < n; i++) { c.fillRect(i * w, 0, 5, s); c.fillRect(0, i * w, s, 5); }
  });
  return new THREE.MeshStandardMaterial({ map: texture(map, size * 4), roughness: rough });
}

/** Herringbone oak floor */
export function herringbone(color: string) {
  const map = canvas(1024, (c, s) => {
    reseed(44);
    c.fillStyle = color; c.fillRect(0, 0, s, s);
    // An 8-unit tile with 1 x 4 boards repeats seamlessly
    const u = s / 8;
    const board = (x: number, y: number, w: number, h: number) => {
      const col = shade(color, between(-0.055, 0.045));
      for (const ox of [-8, 0, 8]) for (const oy of [-8, 0, 8]) {
        c.fillStyle = col; c.fillRect((x + ox) * u, (y + oy) * u, w * u, h * u);
        c.strokeStyle = 'rgba(60,35,10,.4)'; c.lineWidth = 2.5; c.strokeRect((x + ox) * u, (y + oy) * u, w * u, h * u);
      }
    };
    for (let i = 0; i < 8; i++) { board(i, i, 4, 1); board(i + 4, i - 3, 1, 4); }
    grain(c, s, 9000, 0.05);
  });
  const t = texture(map, 1.15); t.rotation = Math.PI / 4;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.45 });
}

/** Cloudy surface for soil, screed and carpets */
export function mottled(color: string, metres = 3, strength = 0.12, rough = 0.95) {
  const map = canvas(512, (c, s) => {
    reseed(23);
    c.fillStyle = color; c.fillRect(0, 0, s, s);
    for (let i = 0; i < 90; i++) {
      const x = rnd() * s, y = rnd() * s, r = between(30, 120), light = rnd() > 0.5;
      for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) {
        const g = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        g.addColorStop(0, light ? `rgba(255,250,220,${strength * 0.5})` : `rgba(20,20,5,${strength})`); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g; c.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
      }
    }
    grain(c, s, 12000, strength * 0.7);
  });
  return new THREE.MeshStandardMaterial({ map: texture(map, metres), roughness: rough });
}

/** UVs in metres, projected along the dominant normal, so textures keep their real size on every object */
export function worldUV(geo: THREE.BufferGeometry, off: V3 = [0, 0, 0]) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + off[0], y = p.getY(i) + off[1], z = p.getZ(i) + off[2];
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i));
    if (ny > nx && ny > nz) { uv[i * 2] = x; uv[i * 2 + 1] = z; }
    else if (nx > nz) { uv[i * 2] = z; uv[i * 2 + 1] = y; }
    else { uv[i * 2] = x; uv[i * 2 + 1] = y; }
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

export function add(parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, pos: V3 = [0, 0, 0], cast = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos); m.castShadow = cast; m.receiveShadow = true;
  parent.add(m);
  return m;
}
/** Box between two corners, in metres */
export function box(parent: THREE.Object3D, mat: THREE.Material, a: V3, b: V3, cast = true) {
  const c: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  return add(parent, worldUV(new THREE.BoxGeometry(b[0] - a[0], b[1] - a[1], b[2] - a[2]), c), mat, c, cast);
}
export const cyl = (parent: THREE.Object3D, mat: THREE.Material, pos: V3, r: number, h: number, r2 = r, seg = 20) =>
  add(parent, new THREE.CylinderGeometry(r2, r, h, seg), mat, [pos[0], pos[1] + h / 2, pos[2]]);

export type Rect = [number, number, number, number]; // x0, y0, x1, y1
/** Wall in the local XY plane with real window holes */
export function wall(parent: THREE.Object3D, mat: THREE.Material, outline: [number, number][], holes: Rect[], depth: number, z = 0) {
  const s = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const [x0, y0, x1, y1] of holes) {
    const h = new THREE.Path(); h.moveTo(x0, y0); h.lineTo(x0, y1); h.lineTo(x1, y1); h.lineTo(x1, y0); h.closePath(); s.holes.push(h);
  }
  return add(parent, worldUV(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false })), mat, [0, 0, z]);
}

export const glass = new THREE.MeshStandardMaterial({ color: '#50666a', roughness: 0.03, metalness: 0.25, transparent: true, opacity: 0.32, depthWrite: false, envMapIntensity: 1.6 });
/** Window frame with glass, in the local XY plane. cols = number of panes next to each other */
export function frame(parent: THREE.Object3D, mat: THREE.Material, [x0, y0, x1, y1]: Rect, z: number, t = 0.07, cols = 1, bar = 0) {
  const d = 0.05;
  box(parent, mat, [x0, y0, z - d], [x1, y0 + t, z + d]); box(parent, mat, [x0, y1 - t, z - d], [x1, y1, z + d]);
  for (let i = 0; i <= cols; i++) {
    const x = i === 0 ? x0 : i === cols ? x1 - t : x0 + ((x1 - x0) * i) / cols - t / 2;
    box(parent, mat, [x, y0 + t, z - d], [x + t, y1 - t, z + d]);
  }
  if (bar) box(parent, mat, [x0 + t, bar, z - d * 0.8], [x1 - t, bar + t * 0.8, z + d * 0.8]);
  const g = box(parent, glass, [x0 + t, y0 + t, z - 0.01], [x1 - t, y1 - t, z + 0.01], false);
  g.receiveShadow = false; g.renderOrder = 2;
}

const dummy = new THREE.Object3D(), col = new THREE.Color();
/** Many copies of one shape. place() positions the dummy and may return a colour */
export function scatter(parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, n: number, place: (o: THREE.Object3D, i: number) => string | void, cast = true) {
  const m = new THREE.InstancedMesh(geo, mat, n);
  for (let i = 0; i < n; i++) {
    dummy.position.set(0, 0, 0); dummy.rotation.set(0, 0, 0, 'XYZ'); dummy.scale.set(1, 1, 1);
    const c = place(dummy, i); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix);
    if (c) m.setColorAt(i, col.set(c));
  }
  m.castShadow = cast; m.receiveShadow = true;
  m.computeBoundingSphere();
  parent.add(m);
  return m;
}
export const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];

/** Thin leaves and blades: light both sides the same, otherwise half of them turn black */
const thin = (m: THREE.MeshStandardMaterial) => {
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); };
  return m;
};
const leafMat = thin(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.85 }));
const leafGeo = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, -0.5, 0, 0.28, 0, 0.05, 0, 0.5, 0, -0.28, 0, 0.05], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0.3, 1, 0.4, 0.3, 1, 0, 0.6, 1, -0.4, 0.3, 1], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
})();
/** Loose foliage: leaves on and inside a set of ellipsoids [x, y, z, rx, ry] */
export function foliage(parent: THREE.Object3D, blobs: [number, number, number, number, number][], colors: string[], density = 230, size = 0.13) {
  const v = new THREE.Vector3(), z = new THREE.Vector3(0, 0, 1);
  const list: typeof blobs = [];
  for (const b of blobs) for (let i = 0; i < Math.round(density * b[3] * (b[3] + b[4]) * 2); i++) list.push(b);
  const inner = new THREE.MeshStandardMaterial({ color: shade(colors[0], size > 0.3 ? -0.13 : -0.05), roughness: 1 });
  for (const b of blobs) { const m = add(parent, new THREE.SphereGeometry(1, 12, 9), inner, [b[0], b[1], b[2]]); m.scale.set(b[3] * 0.72, b[4] * 0.72, b[3] * 0.72); }
  return scatter(parent, leafGeo, leafMat, list.length, (o, i) => {
    const b = list[i];
    v.set(rnd() - 0.5, rnd() - 0.42, rnd() - 0.5).normalize();
    const r = 0.76 + rnd() * 0.3;
    o.position.set(b[0] + v.x * b[3] * r, b[1] + v.y * b[4] * r, b[2] + v.z * b[3] * r);
    o.quaternion.setFromUnitVectors(z, v.add(new THREE.Vector3(rnd() - 0.5, rnd() - 0.2, rnd() - 0.5)).normalize());
    o.rotateZ(rnd() * 6.3); o.scale.setScalar(size * between(0.7, 1.35));
    return shade(pick(colors), between(-0.04, 0.05));
  });
}
/** Clipped hedge */
export function hedge(parent: THREE.Object3D, a: V3, b: V3, colors: string[], size = 0.085) {
  box(parent, new THREE.MeshStandardMaterial({ color: shade(colors[0], -0.03), roughness: 1 }), [a[0] + 0.04, a[1], a[2] + 0.04], [b[0] - 0.04, b[1] - 0.04, b[2] - 0.04]);
  const [w, h, d] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], area = 2 * h * (w + d) + w * d;
  const z = new THREE.Vector3(0, 0, 1), n = new THREE.Vector3();
  scatter(parent, leafGeo, leafMat, Math.round(area * 330), (o) => {
    const r = rnd() * area, j = between(-0.03, 0.025);
    if (r < w * d) { n.set(0, 1, 0); o.position.set(a[0] + rnd() * w, b[1] + j, a[2] + rnd() * d); }
    else if (r < w * d + 2 * h * w) { const s = rnd() > 0.5; n.set(0, 0, s ? 1 : -1); o.position.set(a[0] + rnd() * w, a[1] + rnd() * h, (s ? b[2] + j : a[2] - j)); }
    else { const s = rnd() > 0.5; n.set(s ? 1 : -1, 0, 0); o.position.set(s ? b[0] + j : a[0] - j, a[1] + rnd() * h, a[2] + rnd() * d); }
    n.x += (rnd() - 0.5) * 1.1; n.y += (rnd() - 0.3) * 1.1; n.z += (rnd() - 0.5) * 1.1;
    o.quaternion.setFromUnitVectors(z, n.normalize()); o.rotateZ(rnd() * 6.3); o.scale.setScalar(size * between(0.8, 1.4));
    return shade(pick(colors), between(-0.03, 0.05));
  });
}
const bladeMat = thin(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.9 }));
const bladeGeo = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.3, 0.6, 0.12, 0.3, 0.6, 0.12, 0, 1, 0.42], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0.2, 0, 1, 0.2, 0, 1, 0.3], 3));
  g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
  return g;
})();
/** Grass blades. where() gives a position or null to skip */
export function blades(parent: THREE.Object3D, n: number, where: () => [number, number] | null, h: [number, number], w: number, colors: string[], lean = 0.35) {
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) { const p = where(); if (p) pts.push(p); }
  return scatter(parent, bladeGeo, bladeMat, pts.length, (o, i) => {
    o.position.set(pts[i][0], 0, pts[i][1]); o.rotation.set((rnd() - 0.5) * lean, rnd() * 6.3, (rnd() - 0.5) * lean);
    o.scale.set(w, between(...h), between(...h)); return shade(pick(colors), between(-0.03, 0.03));
  }, false);
}
/** Clump of ornamental grass with plumes */
export function ornamental(parent: THREE.Object3D, spots: [number, number, number][], colors: string[], plume?: string) {
  const per = 46;
  scatter(parent, bladeGeo, bladeMat, spots.length * per, (o, i) => {
    const [x, z, s] = spots[Math.floor(i / per)], a = rnd() * 6.3;
    o.position.set(x + Math.sin(a) * 0.1 * s, 0, z + Math.cos(a) * 0.1 * s); o.rotation.set(between(0.02, 0.45), a, 0, 'YXZ');
    o.scale.set(0.02, between(0.55, 1.05) * s, between(0.3, 0.8) * s); return shade(pick(colors), between(-0.04, 0.05));
  });
  if (plume) scatter(parent, new THREE.SphereGeometry(1, 5, 4), plain(plume, 1), spots.length * 9, (o, i) => {
    const [x, z, s] = spots[Math.floor(i / 9)], a = rnd() * 6.3, r = between(0.1, 0.4) * s;
    o.position.set(x + Math.sin(a) * r, between(0.95, 1.25) * s, z + Math.cos(a) * r); o.rotation.set(0.3, a, 0, 'YXZ'); o.scale.set(0.03, 0.14 * s, 0.03);
  });
}
/** Big old tree for the surroundings: coarse leaves, no shadow */
export function oakTree(parent: THREE.Object3D, x: number, z: number, h: number, colors: string[], density: number) {
  const r = h * 0.42, blobs: [number, number, number, number, number][] = [];
  add(parent, new THREE.CylinderGeometry(h * 0.018, h * 0.035, h * 0.6, 8), plain('#4d4236', 1), [x, h * 0.3, z], false);
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4, d = i === 0 ? 0 : r * between(0.35, 0.85), s = r * between(0.34, 0.52);
    blobs.push([x + Math.sin(a) * d, h * between(0.42, 0.88) - (d / r) * h * 0.08, z + Math.cos(a) * d, s, s * 0.72]);
  }
  foliage(parent, blobs, colors, density, 0.4).castShadow = false;
}
export function tree(parent: THREE.Object3D, x: number, z: number, h: number, r: number, colors: string[], stems = 1, density = 260) {
  const bark = plain('#5d4c3c', 1), blobs: [number, number, number, number, number][] = [];
  for (let i = 0; i < stems; i++) {
    const a = (i / stems) * 6.3 + 0.6, lean = stems > 1 ? 0.2 : 0.02;
    const t = add(parent, new THREE.CylinderGeometry(0.035, stems > 1 ? 0.06 : 0.11, h * 0.75, 7), bark, [x + Math.sin(a) * lean * h * 0.3, h * 0.37, z + Math.cos(a) * lean * h * 0.3]);
    t.rotation.set(Math.cos(a) * lean, 0, -Math.sin(a) * lean);
  }
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4, d = i === 0 ? 0 : r * between(0.3, 0.72), s = r * between(0.36, 0.56);
    blobs.push([x + Math.sin(a) * d, h * between(0.62, 0.98), z + Math.cos(a) * d, s, s * 0.85]);
  }
  foliage(parent, blobs, colors, density, 0.15);
}
