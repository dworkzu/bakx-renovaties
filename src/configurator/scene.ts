/**
 * The house and garden. Every category has one group per option (see options.ts); the viewer shows one of them.
 * Sizes in metres. The garden side of the house is at z = 0, the garden runs towards +z.
 */
import * as THREE from 'three';
import * as k from './kit';
import type { State } from './options';

const { box, cyl, plain, scatter, rnd } = k;
type G = THREE.Group;
export interface World {
  root: G;
  /** parts[category][option] */
  parts: Record<string, G[]>;
  /** Hidden when looking inside */
  outside: THREE.Object3D[];
  lamps: G;
  /** White lines of the new design, for the plan chapter */
  plan: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  scaffold: G;
  /** Lights inside the house */
  rooms: THREE.PointLight[];
  /** Garden lights; userData.on is their evening strength */
  garden: THREE.PointLight[];
  glow: THREE.MeshStandardMaterial[];
  apply(state: State): void;
}

const HOUSE = { x0: -5, x1: 5, z0: -8, eave: 5.4, ridge: 8.76 };
const POND: k.Rect = [-0.4, 8.2, 5.4, 11.4];
const SHED: k.Rect = [-7.6, 7.2, -3.7, 12];
const TERRACE: k.Rect = [-7, 0, 8, 5];
const inRect = (x: number, z: number, r: k.Rect, m = 0) => x > r[0] - m && x < r[2] + m && z > r[1] - m && z < r[3] + m;

export async function buildWorld(light: boolean, pause: () => Promise<void>): Promise<World> {
  const root = new THREE.Group();
  const parts: World['parts'] = {};
  const outside: THREE.Object3D[] = [], glow: THREE.MeshStandardMaterial[] = [];
  const lamps = new THREE.Group(); root.add(lamps);
  const part = (id: string, i: number, hide = false) => {
    const g = new THREE.Group(); (parts[id] ??= [])[i] = g; root.add(g);
    if (hide) outside.push(g);
    return g;
  };
  const lampMat = () => { const m = new THREE.MeshStandardMaterial({ color: '#fff3dc', emissive: '#ffcf8a', emissiveIntensity: 0.15 }); glow.push(m); return m; };
  const lamp = lampMat();

  // ---------- Shared materials ----------
  const black = plain('#1d1e1e', 0.5, 0.3), white = plain('#f4f1ea', 0.7), cream = plain('#e5dfcf', 0.75);
  const steel = plain('#b9bcbd', 0.3, 0.9), brass = plain('#b8924f', 0.32, 0.85), dark = plain('#2a2b2b', 0.75);
  const oldBrick = k.brick('#8a4c36', '#8d8377', 0.05, 0.12);
  const oak = k.wood('#b5946c', 0.16, 'v'), oakH = k.wood('#b5946c', 0.16, 'h');
  const blackWood = k.wood('#2b2927', 0.09, 'v', { spread: 0.015, gap: '#050505' });
  const cedar = k.wood('#a9703f', 0.09, 'h', { spread: 0.04 });

  // ---------- Ground ----------
    const groundOf = (mat: THREE.Material, parent: THREE.Object3D, patch: boolean, y: number) => {
    const s = new THREE.Shape([new THREE.Vector2(-8, -9), new THREE.Vector2(8, -9), new THREE.Vector2(8, 14), new THREE.Vector2(-8, 14)]);
    const [a, b, c, d] = POND;
    if (!patch) { const h = new THREE.Path(); h.moveTo(a, b); h.lineTo(a, d); h.lineTo(c, d); h.lineTo(c, b); h.closePath(); s.holes.push(h); }
    const g = new THREE.ShapeGeometry(patch ? new THREE.Shape([new THREE.Vector2(a, b), new THREE.Vector2(c, b), new THREE.Vector2(c, d), new THREE.Vector2(a, d)]) : s);
    g.rotateX(Math.PI / 2); g.scale(1, 1, 1);
    // rotateX(+90) maps y to +z and flips the face down, so flip it back
    const idx = g.index!.array as Uint16Array; for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; }
    g.computeVertexNormals();
    return k.add(parent, k.worldUV(g), mat, [0, y, 0], false);
  };
  // Grass that disappears under the pond is a separate patch
  const pondPatch: G[] = [];
  const free = (patch: boolean) => (): [number, number] | null => {
    if (patch) return [POND[0] + rnd() * 5.8, POND[1] + rnd() * 3.2];
    const x = -8 + rnd() * 16, z = -9 + rnd() * 23;
    return inRect(x, z, TERRACE, 0.02) || inRect(x, z, SHED) || inRect(x, z, POND) || inRect(x, z, [-5, -8, 5, 0]) ? null : [x, z];
  };
  const many = light ? 0.5 : 1;
  const lawn = (g: G, mat: THREE.Material, n: number, h: [number, number], w: number, cols: string[], lean?: number) => {
    groundOf(mat, g, false, 0);
    k.blades(g, n * many, free(false), h, w, cols, lean);
    const p = new THREE.Group(); g.add(p); pondPatch.push(p);
    groundOf(mat, p, true, 0);
    k.blades(p, n * many * 0.075, free(true), h, w, cols, lean);
  };

  // Option 0: overgrown
  k.reseed(11);
  const g0 = part('groen', 0);
  lawn(g0, k.mottled('#77703f', 3.5, 0.3), 26000, [0.06, 0.3], 0.03, ['#7d8040', '#6a7334', '#958c4b', '#a39a5c', '#59652c'], 1);
  k.reseed(12);
  const g0h = new THREE.Group(); g0.add(g0h); outside.push(g0h);
  k.foliage(g0h, [[-7.2, 0.7, 1.4, 0.75, 0.95], [-7.1, 0.5, 2.9, 0.65, 0.7], [-7.3, 0.9, 5.6, 0.6, 1.2], [6.9, 0.6, 6.4, 0.8, 0.8], [7.1, 0.5, 8.2, 0.65, 0.65], [6.7, 0.4, 12.6, 0.8, 0.6], [-1.5, 0.35, 13.1, 0.7, 0.5], [1.2, 0.3, 13.3, 0.55, 0.4], [-7.2, 0.7, 13, 0.6, 0.9]], ['#56652f', '#6f7436', '#47572a', '#85803f'], 150, 0.15);
  k.ornamental(g0h, Array.from({ length: 34 }, () => [rnd() * 14 - 7, 5.6 + rnd() * 8, 0.35 + rnd() * 0.35] as [number, number, number]).filter(([x, z]) => !inRect(x, z, SHED, 0.2) && !inRect(x, z, POND, 0.1)), ['#8c8a4c', '#a59c62', '#6f7a3c']);
  scatter(g0h, new THREE.SphereGeometry(0.035, 6, 5), plain('#e3c64a'), 70, (o) => { o.position.set(rnd() * 14 - 7, 0.14, 5.4 + rnd() * 8); if (inRect(o.position.x, o.position.z, SHED, 0.1) || inRect(o.position.x, o.position.z, POND)) o.position.y = -1; }, false);
  k.tree(g0h, 6.7, -3.6, 5.2, 1.5, ['#6b7a3c', '#828544', '#586a33']);

  // Shared new trees behind and beside the house, so the model never looks bare
  k.reseed(21);
  // Option 1: tight lawn, hedges
  const g1 = part('groen', 1);
  lawn(g1, k.mottled('#5c853a', 4, 0.07), 60000, [0.03, 0.06], 0.022, ['#639141', '#5a873a', '#6d9a49'], 0.6);
  const g1h = new THREE.Group(); g1.add(g1h); outside.push(g1h);
  const yew = ['#33552f', '#3d6236', '#2b4a29'];
  k.hedge(g1h, [6.9, 0, 5.4], [7.7, 1.1, 13.7], yew); k.hedge(g1h, [-3.2, 0, 13], [6.7, 0.5, 13.6], yew);
  k.hedge(g1h, [-7.7, 0, 5.3], [-6.9, 0.8, 6.9], yew);
  k.foliage(g1h, [[-6.2, 0.42, 6, 0.42, 0.42], [-5.2, 0.32, 6.3, 0.32, 0.32]], yew, 330, 0.085);
  k.tree(g1h, 6.6, -3.4, 4.6, 1.35, ['#6b8f45', '#7da052', '#587c3b'], 4);
  k.tree(g1h, -6.9, 6, 4.2, 1.05, ['#6b8f45', '#7da052', '#587c3b'], 4);

  // Option 2: ornamental grasses, flowers
  k.reseed(31);
  const g2 = part('groen', 2);
  lawn(g2, k.mottled('#668a41', 4, 0.09), 52000, [0.035, 0.08], 0.022, ['#6d9446', '#628a3e', '#7b9d52'], 0.7);
  const g2h = new THREE.Group(); g2.add(g2h); outside.push(g2h);
  const beds: k.Rect[] = [[6, 5.3, 7.8, 13.8], [-3.3, 12.3, 6, 13.8], [-7.8, 5.2, -6, 6.9]];
  const mulch = k.mottled('#4b3a2b', 1.4, 0.25);
  for (const [x0, z0, x1, z1] of beds) box(g2h, mulch, [x0, 0, z0], [x1, 0.05, z1], false);
  const inBeds = (n: number, s: [number, number]) => Array.from({ length: n }, () => { const [x0, z0, x1, z1] = beds[rnd() < 0.5 ? 0 : rnd() < 0.8 ? 1 : 2]; return [x0 + 0.2 + rnd() * (x1 - x0 - 0.4), z0 + 0.2 + rnd() * (z1 - z0 - 0.4), s[0] + rnd() * (s[1] - s[0])] as [number, number, number]; });
  k.ornamental(g2h, inBeds(62, [0.6, 1.1]), ['#a5a765', '#c0b276', '#8a9a55'], '#d9c79b');
  const stems = inBeds(230, [0.35, 0.7]);
  scatter(g2h, new THREE.CylinderGeometry(0.006, 0.008, 1, 4), plain('#5d7a40'), stems.length, (o, i) => { const [x, z, s] = stems[i]; o.position.set(x, s / 2, z); o.scale.y = s; });
  scatter(g2h, new THREE.SphereGeometry(1, 6, 5), plain('#ffffff', 0.9), stems.length, (o, i) => { const [x, z, s] = stems[i]; o.position.set(x, s, z); o.scale.set(0.035, 0.11, 0.035); return k.pick(['#7d62a0', '#8f79b5', '#a78fc2', '#f0e9dd', '#6a5590']); });
  k.foliage(g2h, [[6.7, 0.35, 7.6, 0.42, 0.38], [7, 0.4, 11.2, 0.5, 0.42], [2, 0.3, 13, 0.4, 0.32], [-6.9, 0.35, 5.9, 0.4, 0.36]], ['#5f7f45', '#7b9560'], 220, 0.1);
  k.tree(g2h, 6.6, -3.4, 4.8, 1.45, ['#8d9c4d', '#a7a853', '#73883f'], 5);
  k.tree(g2h, -6.9, 6, 4.3, 1.05, ['#8d9c4d', '#a7a853', '#73883f'], 4);

  await pause();
  // ---------- Terrace ----------
  const [tx0, , tx1, tz1] = TERRACE;
  const paving = (g: G, w: number, d: number, gap: number, cols: string[], mat: THREE.Material, wobble = 0) => {
    const nx = Math.round((tx1 - tx0) / w), nz = Math.round(tz1 / d);
    const cw = (tx1 - tx0) / nx, cd = tz1 / nz;
    scatter(g, new THREE.BoxGeometry(cw - gap, 0.06, cd - gap), mat, nx * nz, (o, i) => {
      o.position.set(tx0 + ((i % nx) + 0.5) * cw, 0.03 + (rnd() - 0.5) * wobble, (Math.floor(i / nx) + 0.5) * cd);
      o.rotation.set((rnd() - 0.5) * wobble * 1.5, (rnd() - 0.5) * wobble, (rnd() - 0.5) * wobble * 1.5);
      return k.shade(k.pick(cols), (rnd() - 0.5) * 0.03);
    });
  };
  const base = (g: G, c: string) => box(g, plain(c, 1), [tx0, -0.02, 0], [tx1, 0.022, tz1], false);
  k.reseed(41);
  const t0 = part('terras', 0); base(t0, '#4d4a34');
  paving(t0, 0.5, 0.5, 0.025, ['#8d8678', '#7d776b', '#999080', '#716c5f', '#838069'], k.mottled('#ffffff', 0.5, 0.3), 0.035);
  k.blades(t0, 1500 * many, () => { const a = rnd() > 0.5, i = Math.floor(rnd() * 30) * 0.5, t = rnd(); return a ? [tx0 + i, t * tz1] : [tx0 + t * 15, Math.min(4.95, (i / 3) % 5)]; }, [0.05, 0.2], 0.022, ['#6f7a38', '#87883f', '#59682d'], 0.9);
  const t0h = new THREE.Group(); t0.add(t0h); outside.push(t0h);
  // Plastic garden set and broken pots
  const plastic = plain('#d9d6c9', 0.55), tbl = cyl(t0h, plastic, [4.9, 0.7, 2.6], 0.55, 0.04, 0.55, 24); tbl.castShadow = true;
  cyl(t0h, plastic, [4.9, 0.05, 2.6], 0.06, 0.66);
  const chair = (g: G, x: number, z: number, r: number, m: THREE.Material, tip = 0) => {
    const c = new THREE.Group(); c.position.set(x, 0.06, z); c.rotation.set(tip, r, 0); g.add(c);
    box(c, m, [-0.24, 0.42, -0.24], [0.24, 0.46, 0.24]); box(c, m, [-0.24, 0.46, -0.26], [0.24, 0.92, -0.22]);
    for (const a of [-0.22, 0.18]) for (const b of [-0.24, 0.2]) box(c, m, [a, 0, b], [a + 0.04, 0.42, b + 0.04]);
  };
  chair(t0h, 4, 2.5, 1.7, plastic); chair(t0h, 5.6, 1.8, -0.7, plastic); chair(t0h, 5.9, 3.9, 2.4, plastic, -1.45);
  const terracotta = plain('#a5603f', 0.95);
  cyl(t0h, terracotta, [2.7, 0.05, 0.5], 0.14, 0.3, 0.19); cyl(t0h, terracotta, [3.2, 0.05, 0.45], 0.11, 0.24, 0.15);
  k.foliage(t0h, [[2.7, 0.45, 0.5, 0.17, 0.16]], ['#7d7340', '#6a6b35'], 260, 0.09);

  // New terraces share the lounge set
  const lounge = (g: G, wood: THREE.Material, cushion: string) => {
    const h = new THREE.Group(); g.add(h); outside.push(h);
    const f = plain(cushion, 1);
    const sofa = (x0: number, z0: number, x1: number, z1: number, back: 'n' | 'e') => {
      box(h, wood, [x0, 0.12, z0], [x1, 0.24, z1]); box(h, f, [x0 + 0.04, 0.24, z0 + 0.04], [x1 - 0.04, 0.42, z1 - 0.04]);
      if (back === 'n') { box(h, wood, [x0, 0.24, z0], [x1, 0.62, z0 + 0.07]); box(h, f, [x0 + 0.06, 0.42, z0 + 0.07], [x1 - 0.06, 0.76, z0 + 0.25]); }
      else { box(h, wood, [x1 - 0.07, 0.24, z0], [x1, 0.62, z1]); box(h, f, [x1 - 0.25, 0.42, z0 + 0.06], [x1 - 0.07, 0.76, z1 - 0.06]); }
    };
    sofa(3.6, 0.9, 6.1, 1.75, 'n'); sofa(6.15, 0.9, 7, 3.7, 'e');
    box(h, wood, [4.1, 0.3, 2.3], [5.3, 0.36, 3]); for (const x of [4.15, 5.17]) for (const z of [2.35, 2.87]) box(h, wood, [x, 0.06, z], [x + 0.08, 0.3, z + 0.08]);
    cyl(h, plain('#7f8b6a', 0.8), [4.5, 0.36, 2.6], 0.05, 0.16, 0.07);
    // Large planters
    for (const [x, z, s] of [[7.4, 4.5, 1], [2.75, 0.55, 0.9]] as const) {
      box(h, plain('#3a3c3b', 0.85), [x - 0.28 * s, 0.06, z - 0.28 * s], [x + 0.28 * s, 0.72 * s, z + 0.28 * s]);
      k.foliage(h, [[x, 1.05 * s, z, 0.42 * s, 0.42 * s]], ['#55763b', '#6a8b4a', '#47662f'], 260, 0.11);
    }
    for (const [x, z] of [[2.85, 4.3], [7.6, 3.6]] as const) { const m = box(h, lamp, [x - 0.07, 0.07, z - 0.07], [x + 0.07, 0.3, z + 0.07]); m.castShadow = false; box(h, black, [x - 0.09, 0.3, z - 0.09], [x + 0.09, 0.33, z + 0.09]); }
  };
  k.reseed(42);
  const t1 = part('terras', 1); base(t1, '#6f6c66'); paving(t1, 1, 1, 0.012, ['#c8c3b9', '#c2bdb3', '#cdc8bf'], k.mottled('#ffffff', 1.3, 0.06, 0.6)); lounge(t1, black, '#d8d2c5');
  const t2 = part('terras', 2); base(t2, '#8f7f63'); paving(t2, 0.94, 0.62, 0.014, ['#d3bf9b', '#c7af86', '#dccbab', '#bfa67c'], k.mottled('#ffffff', 1.1, 0.14, 0.75)); lounge(t2, oakH, '#e9e1d0');
  const t3 = part('terras', 3); box(t3, dark, [tx0, 0, 0], [tx1, 0.03, tz1], false);
  const deckMat = k.mottled('#ffffff', 1.5, 0.08, 0.7);
  scatter(t3, new THREE.BoxGeometry(14.98, 0.05, 0.137), deckMat, 35, (o, i) => { o.position.set(0.5, 0.045, 0.072 + i * 0.1428); return k.shade('#9a6a42', (rnd() - 0.5) * 0.07); });
  lounge(t3, black, '#c9c3b6');
  // Stepping stones to the covered seating area, for every new terrace
  for (const [i, c] of [[1, '#c2bdb3'], [2, '#cdb892'], [3, '#c2bdb3']] as const) for (let s = 0; s < 3; s++) box(parts.terras[i], plain(c, 0.8), [-5.1, 0, 5.15 + s * 0.68], [-3.9, 0.07, 5.68 + s * 0.68]);

  await pause();
  // ---------- Fence ----------
  const fenceRuns: [number, number, number, number][] = [[-7.95, -8.9, -7.95, 13.9]];
  k.reseed(51);
  const f0 = part('erf', 0, true), f0m = k.mottled('#ffffff', 0.7, 0.35);
  for (const [x, z0, , z1] of fenceRuns) {
    const n = Math.floor((z1 - z0) / 0.16);
    scatter(f0, new THREE.BoxGeometry(0.03, 1.75, 0.145), f0m, n, (o, i) => {
      const missing = rnd() < 0.055; o.position.set(x + (rnd() - 0.5) * 0.03, missing ? 0.45 : 0.87 + (rnd() - 0.5) * 0.09, z0 + (i + 0.5) * 0.16);
      if (missing) o.scale.y = 0.4 + rnd() * 0.2; o.rotation.set((rnd() - 0.5) * 0.045, 0, Math.sin(i * 0.12) * 0.06);
      return k.pick(['#85745e', '#776853', '#93836c', '#6c614f', '#7c7a5c']);
    });
    for (const y of [0.45, 1.35]) box(f0, plain('#6d5e4b', 1), [x + 0.02, y, z0], [x + 0.07, y + 0.08, z1]);
  }
  const slats = (g: G, mat: THREE.Material, post: THREE.Material) => {
    for (let i = 0; i < 17; i++) box(g, mat, [-7.93, 0.1 + i * 0.108, -8.9], [-7.89, 0.188 + i * 0.108, 13.9]);
    box(g, dark, [-7.99, 0.05, -8.9], [-7.96, 1.9, 13.9]);
    for (let z = -8.9; z < 13.9; z += 1.9) box(g, post, [-7.96, 0, z], [-7.85, 1.97, z + 0.09]);
  };
  slats(part('erf', 1, true), k.wood('#383532', 0.12, 'h', { spread: 0.02 }), black);
  slats(part('erf', 2, true), cedar, plain('#7d5533', 0.8));
  const f3 = part('erf', 3, true); k.hedge(f3, [-7.98, 0, -8.9], [-7.4, 1.95, 13.9], ['#44703a', '#38602f', '#528046'], 0.1);

  await pause();
  // ---------- Shed / covered seating ----------
  k.reseed(61);
  const s0 = part('overkapping', 0, true), shedWood = k.wood('#7d6c57', 0.15, 'v', { spread: 0.07 });
  box(s0, plain('#6b675c', 1), [-7.5, -0.01, 7.3], [-3.8, 0.05, 11.9]);
  k.wall(s0, shedWood, [[-7.4, 0.05], [-4.6, 0.05], [-4.6, 2.35], [-7.4, 1.95]], [], 0.06, 10.6);
  k.wall(s0, shedWood, [[-7.4, 0.05], [-4.6, 0.05], [-4.6, 2.35], [-7.4, 1.95]], [], 0.06, 7.6);
  box(s0, shedWood, [-7.4, 0.05, 7.6], [-7.34, 1.95, 10.66]); box(s0, shedWood, [-4.66, 0.05, 7.6], [-4.6, 2.35, 10.66]);
  const doorOld = box(s0, k.wood('#5f6f5d', 0.14, 'v', { spread: 0.06 }), [-4.6, 0.08, 8.1], [-4.54, 1.95, 9]); doorOld.rotation.z = 0.02;
  box(s0, plain('#46504e', 0.3), [-4.6, 1.1, 9.4], [-4.56, 1.65, 10.1]); box(s0, cream, [-4.58, 1.05, 9.35], [-4.54, 1.1, 10.15]);
  const roof0 = new THREE.PlaneGeometry(3.3, 3.5, 60, 1); { const p = roof0.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 40) * 0.03); roof0.computeVertexNormals(); roof0.rotateX(-Math.PI / 2); }
  const r0 = k.add(s0, roof0, new THREE.MeshStandardMaterial({ color: '#7e7f72', roughness: 0.95, side: THREE.DoubleSide }), [-6, 2.22, 9.13]); r0.rotation.z = 0.14;
  for (let i = 0; i < 4; i++) { const b = box(s0, k.wood('#8a7a63', 0.2, 'h'), [-4.2 - i * 0.02, 0.05 + i * 0.05, 10.9], [-4.05, 0.1 + i * 0.05, 11.8]); b.rotation.y = 0.1 * i; }
  cyl(s0, plain('#6e4a37', 0.8, 0.3), [-4.2, 0.05, 7.6], 0.26, 0.75);

  const cover = (g: G, post: number, frameMat: THREE.Material, wallMat: THREE.Material, floor: THREE.Material, warm: boolean) => {
    const [x0, z0, x1, z1] = SHED;
    box(g, floor, [x0, 0, z0], [x1, 0.08, z1]);
    for (const [x, z] of [[x0, z0], [x1 - post, z0], [x0, z1 - post], [x1 - post, z1 - post]]) box(g, frameMat, [x, 0.08, z], [x + post, 2.5, z + post]);
    box(g, frameMat, [x0 - 0.1, 2.5, z0 - 0.1], [x1 + 0.1, warm ? 2.72 : 2.78, z1 + 0.1]);
    if (warm) { for (let i = 0; i < 9; i++) box(g, frameMat, [x0 - 0.25, 2.72, z0 + 0.05 + i * 0.575], [x1 + 0.25, 2.86, z0 + 0.15 + i * 0.575]); box(g, plain('#2c2d2c', 0.9), [x0 - 0.2, 2.86, z0 - 0.15], [x1 + 0.2, 2.9, z1 + 0.15]);
      for (const [x, z] of [[x1 - post, z0], [x1 - post, z1 - post]] as const) { const b = box(g, frameMat, [-0.05, 0, -0.05], [0.05, 0.85, 0.05]); b.position.set(x + post / 2, 2.2, z + (z === z0 ? 0.32 : -0.18)); b.rotation.x = z === z0 ? 0.8 : -0.8; } }
    // Back wall with fireplace
    box(g, wallMat, [x0 + 0.05, 0.08, z0 + post], [x0 + 0.12, 2.5, z1 - post]);
    const stone = warm ? k.brick('#b7a080', '#cabda5', 0.05) : plain('#2f3130', 0.9);
    box(g, stone, [x0 + 0.12, 0.08, 8.7], [x0 + 0.6, 2.5, 10.1]);
    box(g, plain('#0d0d0c', 1), [x0 + 0.58, 0.55, 8.95], [x0 + 0.62, 1.15, 9.85]);
    const fire = new THREE.MeshStandardMaterial({ color: '#3a1c08', emissive: '#ff7a1c', emissiveIntensity: 0.6 }); glow.push(fire);
    scatter(g, new THREE.ConeGeometry(0.07, 0.34, 5), fire, 8, (o, i) => { o.position.set(x0 + 0.63, 0.73, 9.05 + i * 0.1); o.scale.set(0.4, 0.6 + rnd() * 0.7, 1); }, false);
    // Dining table with bench seats
    const tm = warm ? oakH : k.wood('#8a6240', 0.2, 'h');
    box(g, tm, [-6, 0.8, 8.3], [-5, 0.86, 10.9]); for (const z of [8.5, 10.62]) box(g, black, [-5.85, 0.08, z], [-5.15, 0.8, z + 0.07]);
    for (const x of [-6.55, -4.8]) { box(g, tm, [x, 0.48, 8.5], [x + 0.38, 0.53, 10.7]); for (const z of [8.65, 10.45]) box(g, black, [x + 0.05, 0.08, z], [x + 0.33, 0.48, z + 0.06]); }
    for (const z of [8.9, 9.6, 10.3]) { box(g, black, [-5.51, 2.05, z - 0.01], [-5.49, 2.5, z + 0.01]); add2(g, new THREE.SphereGeometry(0.09, 14, 10), lamp, [-5.5, 2, z]); }
  };
  const add2 = (g: G, geo: THREE.BufferGeometry, m: THREE.Material, p: k.V3) => k.add(g, geo, m, p, false);
  cover(part('overkapping', 1, true), 0.13, black, k.wood('#a9703f', 0.09, 'v', { spread: 0.04 }), k.tiles('#aaa69d', '#7b776f', 0.8), false);
  cover(part('overkapping', 2, true), 0.2, oak, k.wood('#a87c4e', 0.18, 'h'), k.tiles('#c6b08a', '#9d8963', 0.6, { rough: 0.8 }), true);

  await pause();
  // ---------- Water ----------
  const w0 = part('water', 0, true); // Rotary clothes line
  cyl(w0, steel, [2.4, 0, 9.4], 0.025, 1.9);
  for (let i = 0; i < 4; i++) { const a = add2(w0, new THREE.CylinderGeometry(0.012, 0.012, 1.5, 6), steel, [2.4 + Math.sin(i * 1.57 + 0.4) * 0.6, 1.75, 9.4 + Math.cos(i * 1.57 + 0.4) * 0.6]); a.rotation.set(1.1, i * 1.57 + 0.4, 0, 'YXZ'); a.castShadow = true; }
  for (const r of [0.6, 0.85, 1.1]) { const t = add2(w0, new THREE.TorusGeometry(r, 0.004, 4, 4), plain('#d8dad6'), [2.4, 1.72 + r * 0.28, 9.4]); t.rotation.set(Math.PI / 2, 0, 0.4); }
  const waterTex = (c1: string, c2: string) => { const m = k.mottled(c1, 2.4, 0.05, 0.05); m.name = 'water'; m.color.set('#ffffff'); m.transparent = true; m.opacity = 0.78; m.metalness = 0.15; m.envMapIntensity = 1.3; m.emissive.set(c2); m.emissiveIntensity = 0.12; return m; };
  const basin = (g: G, inner: THREE.Material, edge: THREE.Material, depth: number, water: THREE.MeshStandardMaterial, level: number, rim: number) => {
    const [a, b, c, d] = POND;
    box(g, inner, [a, -depth - 0.05, b], [c, -depth, d]);
    box(g, inner, [a, -depth, b], [a + 0.05, 0, d]); box(g, inner, [c - 0.05, -depth, b], [c, 0, d]); box(g, inner, [a, -depth, b], [c, 0, b + 0.05]); box(g, inner, [a, -depth, d - 0.05], [c, 0, d]);
    box(g, edge, [a - rim, 0, b - rim], [c + rim, 0.07, b + 0.04]); box(g, edge, [a - rim, 0, d - 0.04], [c + rim, 0.07, d + rim]);
    box(g, edge, [a - rim, 0, b], [a + 0.04, 0.07, d]); box(g, edge, [c - 0.04, 0, b], [c + rim, 0.07, d]);
    const w = box(g, water, [a + 0.05, level - 0.01, b + 0.05], [c - 0.05, level, d - 0.05], false); w.renderOrder = 1; glow.push(water);
  };
  basin(part('water', 1, true), plain('#22302c', 1), plain('#4a4c4a', 0.8), 0.7, waterTex('#39584f', '#16332c'), -0.05, 0.22);
  scatter(parts.water[1], new THREE.CylinderGeometry(0.15, 0.15, 0.012, 14), plain('#4f7a45', 0.6), 16, (o) => { o.position.set(4.4 + rnd() * 0.8, -0.035, 8.5 + rnd() * 2.6); const s = 0.5 + rnd() * 0.8; o.scale.set(s, 1, s); return k.pick(['#4f7a45', '#61894f', '#416a3b']); });
  k.ornamental(parts.water[1], [[0, 11.1, 0.9], [0.3, 11.2, 0.7], [0.1, 10.7, 0.8], [5.1, 8.6, 0.6]], ['#5f8247', '#76955a']);
  const poolWater = waterTex('#6fc3cb', '#2fa3b3');
  basin(part('water', 2, true), k.tiles('#a9d6d6', '#d9ecea', 0.25), k.tiles('#d2cbbd', '#a8a295', 0.7, { rough: 0.8 }), 1.45, poolWater, -0.1, 0.55);
  for (let i = 0; i < 3; i++) box(parts.water[2], k.tiles('#a9d6d6', '#d9ecea', 0.25), [-0.35, -1.45, 8.25], [0.6 - i * 0.3, -1.1 + i * 0.3, 11.35]);
  for (const z of [6.35, 7.15]) { // Sunbeds between terrace and pool
    const s = new THREE.Group(); s.position.set(2.2, 0.02, z); s.rotation.y = Math.PI / 2; parts.water[2].add(s);
    box(s, oakH, [-0.33, 0.24, -0.95], [0.33, 0.3, 0.95]); box(s, plain('#efe9dc', 1), [-0.3, 0.3, -0.4], [0.3, 0.38, 0.92]);
    const b = box(s, plain('#efe9dc', 1), [-0.3, -0.04, -0.36], [0.3, 0.04, 0.36]); b.position.set(0, 0.52, -0.62); b.rotation.x = 0.65;
    for (const x of [-0.28, 0.22]) for (const y of [-0.85, 0.8]) box(s, oakH, [x, 0, y], [x + 0.06, 0.24, y + 0.06]);
  }

  await pause();
  // ---------- House: walls ----------
  const W = HOUSE, T = 0.3, split = 2.92;
  const holes: k.Rect[][] = [
    [[-3.7, 0.08, -2.75, 2.25], [-1.9, 0.9, 0.5, 2.25], [2, 0.9, 4.1, 2.25], [-3.7, 3.55, -1.9, 4.85], [1.6, 3.55, 3.6, 4.85]],
    [[-4.4, 0.08, 1.8, 2.6], [2.9, 0.08, 4.3, 2.6], [-4, 3.15, -1.4, 5], [1.5, 3.15, 4.1, 5]],
    [[-4.4, 0.08, 1.8, 2.6], [2.9, 0.08, 4.3, 2.6], [-4, 3.55, -1.4, 5], [1.5, 3.15, 4.1, 5]],
  ];
  const sideHoles: k.Rect[] = [[1.6, 0.9, 3, 2.3], [2, 3.5, 3.4, 4.9]];
  const lower: THREE.Mesh[] = [], upper: THREE.Mesh[] = [];
  const m0 = plain('#fff');
  const gardenWalls = [0, 1, 2].map((i) => part('pui', i));
  gardenWalls.forEach((g, i) => {
    const h = new THREE.Group(); g.add(h); outside.push(h);
    lower.push(k.wall(h, m0, [[-5, 0], [5, 0], [5, split], [-5, split]], holes[i].filter((r) => r[1] < 2.9), T, -T));
    upper.push(k.wall(h, m0, [[-5, split], [5, split], [5, W.eave], [-5, W.eave]], holes[i].filter((r) => r[1] > 2.9), T, -T));
  });
  const right = new THREE.Group(); right.rotation.y = Math.PI / 2; right.position.x = 5 - T; root.add(right);
  const left = new THREE.Group(); left.rotation.y = Math.PI / 2; left.position.x = -5; root.add(left);
  for (const [g, hs] of [[right, sideHoles], [left, []]] as const) {
    lower.push(k.wall(g, m0, [[0.301, 0], [8, 0], [8, split], [0.301, split]], hs.filter((r) => r[1] < 2.9), T));
    upper.push(k.wall(g, m0, [[0.301, split], [8, split], [8, W.eave], [4, W.ridge], [0.301, W.eave + 0.25]], hs.filter((r) => r[1] > 2.9), T));
  }
  lower.push(box(root, m0, [-5, 0, -8], [5, split, -7.7])); upper.push(box(root, m0, [-5, split, -8], [5, W.eave, -7.7]));
  // Plinth
  box(root, plain('#4b4a47', 0.95), [-5.03, 0, -8.03], [5.03, 0.075, 0]);

  const whitePl = k.stucco('#eeeae1'), light1 = k.brick('#c2b094', '#cfc5b2', 0.045), sandBrick = k.brick('#c9b796', '#d8ccb4', 0.05);
  const facade: [THREE.Material, THREE.Material][] = [[oldBrick, oldBrick], [whitePl, whitePl], [light1, blackWood], [sandBrick, sandBrick]];
  for (let i = 0; i < facade.length; i++) part('gevel', i);

  // Windows
  const oldFrame = k.mottled('#dcd6c3', 0.8, 0.18, 0.8);
  holes.forEach((hs, i) => {
    const g = new THREE.Group(); parts.pui[i].add(g); outside.push(g);
    const m = i ? black : oldFrame, t = i ? 0.055 : 0.1;
    hs.forEach((r, j) => {
      const big = r[2] - r[0] > 4;
      if (i === 0 && j === 0) { box(g, k.wood('#5c6f60', 0.18, 'v', { spread: 0.05 }), [r[0] + 0.08, r[1], -0.2], [r[2] - 0.08, 1.15, -0.14]); k.frame(g, m, [r[0], 1.15, r[2], r[3]], -0.17, 0.12); box(g, m, [r[0], r[1], -0.24], [r[0] + 0.09, 1.2, -0.1]); box(g, m, [r[2] - 0.09, r[1], -0.24], [r[2], 1.2, -0.1]); }
      else if (i === 2 && big) return; // open passage to the extension
      else k.frame(g, m, r, -0.14, t, big ? 3 : r[2] - r[0] > 1.8 ? 2 : 1, i ? 0 : r[3] - 0.45);
      if (r[1] > 0.5) box(g, i ? black : plain('#8a8377', 0.9), [r[0] - 0.05, r[1] - 0.07, -0.1], [r[2] + 0.05, r[1], 0.06]);
    });
    // Side windows
    const side = new THREE.Group(); side.rotation.copy(right.rotation); side.position.copy(right.position); parts.pui[i].add(side);
    for (const r of sideHoles) { k.frame(side, m, r, 0.15, t, i ? 1 : 2, i ? 0 : r[3] - 0.42); box(side, i ? black : plain('#8a8377', 0.9), [r[0] - 0.05, r[1] - 0.07, 0.2], [r[2] + 0.05, r[1], 0.36]); }
    if (i) { // Wall lights
      for (const x of [2.35, 4.7]) { const l = box(g, lamp, [x - 0.04, 1.85, 0.02], [x + 0.04, 2.1, 0.09], false); l.receiveShadow = false; box(g, black, [x - 0.055, 2.1, 0], [x + 0.055, 2.14, 0.11]); }
    }
  });
  // Old curtains
  const net = new THREE.MeshStandardMaterial({ color: '#d8ceb4', roughness: 1, side: THREE.DoubleSide });
  { const g = new THREE.Group(); parts.pui[0].add(g); outside.push(g); for (const r of holes[0].slice(1)) for (const x of [r[0], r[2] - 0.45]) box(g, net, [x, r[1], -0.36], [x + 0.45, r[3], -0.32]); }

  // Extension with glass
  { const g = new THREE.Group(); parts.pui[2].add(g); outside.push(g);
    const x0 = -5, x1 = 2.3, z = 3.1, h = 2.75;
    const ext = [box(g, m0, [x0, 0.06, 0], [x0 + 0.3, h, z])]; lower.push(...ext);
    box(g, black, [x0 - 0.12, h, 0], [x1 + 0.35, h + 0.3, z + 0.45]); box(g, k.wood('#a9703f', 0.12, 'h'), [x0 - 0.08, h - 0.02, 0.01], [x1 + 0.3, h, z + 0.4]);
    box(g, plain('#55575a', 1), [x0, h + 0.3, 0.1], [x1 + 0.2, h + 0.31, z + 0.3]);
    box(g, black, [-3, h + 0.3, 0.8], [0.4, h + 0.42, 2.2]); const sky = box(g, k.glass, [-2.93, h + 0.42, 0.87], [0.33, h + 0.44, 2.13], false); sky.material = plain('#7d949b', 0.05, 0.3);
    k.frame(g, black, [x0 + 0.3, 0.08, x1, h - 0.02], z - 0.06, 0.055, 4);
    const s = new THREE.Group(); s.rotation.y = Math.PI / 2; s.position.x = x1 - 0.05; g.add(s); k.frame(s, black, [-z + 0.02, 0.08, 0, h - 0.02], 0, 0.055, 2);
    box(g, k.herringbone('#c4a47c'), [x0 + 0.3, 0.06, -0.3], [x1 - 0.05, 0.09, z - 0.1], false);
    // Dining table visible through the glass
    box(g, oakH, [-3.2, 0.78, 1], [-0.8, 0.84, 2]); for (const x of [-3, -1.1]) box(g, black, [x, 0.09, 1.15], [x + 0.08, 0.78, 1.85]);
    for (const x of [-2.9, -2, -1.1]) for (const [zz, r] of [[0.72, 0], [2.25, Math.PI]] as const) chair(g, x, zz, r, plain('#3c3d3b', 0.9));
    for (const x of [-2.7, -2, -1.3]) { box(g, black, [x - 0.008, 1.9, 1.49], [x + 0.008, h, 1.51]); add2(g, new THREE.SphereGeometry(0.12, 16, 10), lamp, [x, 1.85, 1.5]); }
  }

  await pause();
  // ---------- Roof ----------
  const pitch = Math.atan2(W.ridge - W.eave, 4), over = 0.38, len = 4 / Math.cos(pitch) + over, wide = 10.5;
  const slopes = (g: G, make: (s: G, garden: boolean) => void) => [0, Math.PI].forEach((ry) => {
    const s = new THREE.Group(); s.rotation.order = 'YXZ'; s.rotation.set(pitch, ry, 0); s.position.set(0, W.ridge + 0.04, -4); g.add(s); make(s, ry === 0);
  });
  const pan = (curved: boolean) => {
    if (!curved) { const b = new THREE.BoxGeometry(0.325, 0.03, 0.42); b.rotateX(0.07); return b; }
    const p = new THREE.PlaneGeometry(0.31, 0.42, 8, 1); const a = p.attributes.position;
    for (let i = 0; i < a.count; i++) { const t = a.getX(i) / 0.31 + 0.5; a.setZ(i, Math.sin(t * 6.283) * 0.036); }
    p.computeVertexNormals(); p.rotateX(-Math.PI / 2 + 0.09); return p;
  };
  const roofs: [THREE.BufferGeometry, string[], THREE.Material, number, number][] = [
    [pan(true), ['#96573f', '#8a503b', '#9f6249', '#7d4935', '#8f5a44', '#87604a'], new THREE.MeshStandardMaterial({ roughness: 0.95, side: THREE.DoubleSide }), 0.3, 0.345],
    [pan(false), ['#3b3e40', '#373a3c', '#404345'], plain('#ffffff', 0.55), 0.33, 0.36],
  ];
  k.reseed(77);
  [0, 1, 2].forEach((i) => {
    const g = part('dak', i), [geo, cols, mat, w, d] = roofs[i ? 1 : 0], edge = i ? black : oldFrame;
    slopes(g, (s, garden) => {
      box(s, i ? dark : plain('#6b4334', 1), [-wide / 2 + 0.05, -0.16, 0], [wide / 2 - 0.05, 0, len - 0.02]);
      const nx = Math.floor(wide / w), nz = Math.floor(len / d) + 1;
      scatter(s, geo, mat, nx * nz, (o, n) => {
        const r = Math.floor(n / nx), sag = i ? 0 : Math.sin(n * 1.7) * 0.008;
        o.position.set(-wide / 2 + ((n % nx) + 0.5) * (wide / nx), 0.045 + sag, Math.min(len - 0.17, 0.17 + r * d));
        if (!i) o.rotation.y = (rnd() - 0.5) * 0.05;
        const low = r / nz; return k.shade(!i && rnd() < low * 0.35 ? k.pick(['#7a6242', '#706444', '#66603f']) : k.pick(cols), (rnd() - 0.5) * 0.025);
      });
      for (const x of [-wide / 2 - 0.02, wide / 2 - 0.03]) box(s, edge, [x, -0.2, 0], [x + 0.05, 0.07, len]);
      box(s, edge, [-wide / 2, -0.24, len - 0.03], [wide / 2, -0.02, len + 0.1]);
      if (i === 2 && garden) for (let c = 0; c < 6; c++) for (let r = 0; r < 2; r++) {
        const x = -3.6 + c * 1.2, z = 1 + r * 1.86;
        box(s, black, [x, 0.1, z], [x + 1.16, 0.14, z + 1.82]); box(s, solar, [x + 0.02, 0.14, z + 0.02], [x + 1.14, 0.146, z + 1.8], false);
      }
    });
    scatter(g, new THREE.CylinderGeometry(0.11, 0.11, 0.36, 8, 1, false), i ? dark : plain('#87432f', 0.95), 30, (o, n) => { o.position.set(-5.05 + n * 0.348, W.ridge + 0.06, -4); o.rotation.z = Math.PI / 2; });
    // Chimney
    box(g, i ? dark : oldBrick, [-3.2, W.ridge - 0.9, -4.7], [-2.4, W.ridge + 0.85, -4]); box(g, plain(i ? '#1d1e1e' : '#80786b', 0.9), [-3.26, W.ridge + 0.85, -4.76], [-2.34, W.ridge + 0.93, -3.94]);
    // Drainpipe
    const h = new THREE.Group(); g.add(h); outside.push(h); cyl(h, i ? black : plain('#8f9088', 0.7, 0.3), [4.82, 0.1, 0.1], 0.045, 5.05);
  });

  await pause();
  // ---------- Interior ----------
  const back = -5.4, fl = 0.09, up = 3, room = new THREE.Group(); root.add(room);
  box(room, plain('#d9d3c6', 1), [-4.7, 2.68, back], [4.7, 2.98, -0.31]);
  box(room, plain('#d9d3c6', 1), [-4.7, 5.3, -7.7], [4.7, 5.36, -0.35]);
  const liner = (g: G, mat: THREE.Material, y0: number, y1: number, x0: number, x1: number) => {
    box(g, mat, [x0, y0, back - 0.1], [x1, y1, back]);
    if (x0 < -4.6) box(g, mat, [-4.7, y0, back], [-4.66, y1, -0.31]);
    if (x1 > 4.6) { const s = new THREE.Group(); s.rotation.y = Math.PI / 2; s.position.x = 4.65; g.add(s); k.wall(s, mat, [[0.31, y0], [-back, y0], [-back, y1], [0.31, y1]], sideHoles.filter((r) => r[1] > y0 && r[1] < y1), 0.045); }
  };
  // Dividing wall upstairs
  box(room, plain('#e4dfd4', 1), [0.55, up, back], [0.67, 5.3, -0.31]);
  const pendant = (g: G, x: number, y: number, z: number, top: number, r: number, m: THREE.Material) => { box(g, black, [x - 0.008, y, z - 0.008], [x + 0.008, top, z + 0.008]); k.add(g, new THREE.CylinderGeometry(r * 0.35, r, r * 0.8, 24, 1, true), m, [x, y, z]).receiveShadow = false; add2(g, new THREE.SphereGeometry(r * 0.4, 12, 8), lamp, [x, y - r * 0.15, z]); };
  const sofaIn = (g: G, m: THREE.Material, arm: number, leg: THREE.Material) => {
    box(g, m, [-4.35, 0.2, -4.6], [-3.5, 0.5, -1.9]); box(g, m, [-4.55, 0.2, -4.6], [-4.25, 0.9, -1.9]);
    for (const z of [-4.75, -1.9]) box(g, m, [-4.55, 0.2, z], [-3.5, arm, z + 0.2]); box(g, leg, [-4.5, 0.09, -4.7], [-3.55, 0.2, -1.75]);
  };
  const bed = (g: G, m: THREE.Material, sheet: string, blanket: string, head: number) => {
    box(g, m, [-3.7, up + 0.05, -5.3], [-1.5, up + head, -5.2]); box(g, m, [-3.55, up + 0.05, -5.2], [-1.65, up + 0.32, -3.1]);
    box(g, plain(sheet, 1), [-3.5, up + 0.32, -5.18], [-1.7, up + 0.55, -3.12]); box(g, plain(blanket, 1), [-3.54, up + 0.33, -4.4], [-1.66, up + 0.59, -3.08]);
    for (const x of [-3.4, -2.5]) box(g, plain('#f6f2e9', 1), [x, up + 0.55, -5.1], [x + 0.75, up + 0.7, -4.65]);
  };
  const picture = (g: G, x: number, y: number, w: number, h: number, f: THREE.Material, a: string, b: string) => { box(g, f, [x, y, back], [x + w, y + h, back + 0.04]); box(g, plain(a), [x + 0.05, y + 0.05, back + 0.04], [x + w - 0.05, y + h - 0.05, back + 0.045]); box(g, plain(b), [x + w * 0.3, y + 0.05, back + 0.045], [x + w * 0.62, y + h * 0.55, back + 0.05]); };

  { // Old living room and bedroom
    const g = part('vloer', 0), paper = k.wood('#cdb67e', 0.22, 'v', { spread: 0.03, gap: 'rgba(120,90,40,.35)', rough: 1 });
    box(g, k.mottled('#80563c', 1.2, 0.25), [-4.7, 0.06, back], [4.7, fl, -0.31], false); box(g, k.mottled('#7f8f7c', 1.2, 0.2), [-4.7, 2.98, back], [0.55, up + 0.05, -0.31], false);
    liner(g, paper, fl, 2.68, -4.7, 0.6); liner(g, k.stucco('#cfc5a6'), fl, 2.68, 0.6, 4.7); liner(g, k.wood('#b9a9a0', 0.25, 'v', { spread: 0.03, gap: 'rgba(120,80,70,.3)', rough: 1 }), up + 0.05, 5.3, -4.7, 0.55);
    const br = k.mottled('#6b4a33', 0.8, 0.2); sofaIn(g, br, 0.75, plain('#3f2a1c'));
    const dw = k.wood('#5e3c25', 0.3, 'h'); box(g, dw, [-1.9, fl, -5.3], [0.2, 0.75, -4.8]); box(g, plain('#262523', 0.4), [-1.4, 0.75, -5.25], [-0.5, 1.4, -4.75]); box(g, plain('#4a5452', 0.15), [-1.3, 0.83, -4.75], [-0.6, 1.32, -4.74]);
    box(g, dw, [-3, 0.42, -3.7], [-2.1, 0.48, -2.6]); for (const x of [-2.95, -2.2]) for (const z of [-3.65, -2.7]) box(g, dw, [x, fl, z], [x + 0.06, 0.42, z + 0.06]);
    box(g, k.mottled('#8c3f35', 0.5, 0.3), [-3.4, fl, -4.2], [-1.4, fl + 0.015, -2], false);
    picture(g, -3.7, 1.5, 0.8, 0.6, dw, '#8c9a82', '#5e6d58'); pendant(g, -2.5, 2.05, -3.1, 2.68, 0.26, plain('#b58a4d', 0.9));
    bed(g, dw, '#d9cfc0', '#9a5f5c', 1); box(g, dw, [-0.6, up + 0.05, -5.3], [0.45, up + 1.95, -4.7]); box(g, plain('#4a2e1c'), [-0.09, up + 0.15, -4.7], [-0.07, up + 1.85, -4.69]);
  }
  const plant = (g: G, x: number, y: number, z: number, s: number, pot: string) => { cyl(g, plain(pot, 0.9), [x, y, z], 0.15 * s, 0.35 * s, 0.2 * s); k.foliage(g, [[x, y + 0.85 * s, z, 0.32 * s, 0.45 * s]], ['#4f7040', '#64874f', '#3f5d34'], 230, 0.15); };
  const modernRoom = (i: number, floor: THREE.Material, wallM: THREE.Material, accent: THREE.Material, sofa: string, rug: string, blanket: string) => {
    const g = part('vloer', i);
    box(g, floor, [-4.7, 0.06, back], [4.7, fl, -0.31], false); box(g, floor, [-4.7, 2.98, back], [0.55, up + 0.05, -0.31], false);
    liner(g, wallM, fl, 2.68, -4.7, 4.7); liner(g, wallM, up + 0.05, 5.3, -4.7, 0.55);
    sofaIn(g, plain(sofa, 1), 0.55, black); for (const z of [-4.2, -2.6]) box(g, plain(rug, 1), [-4.28, 0.5, z], [-4.05, 0.85, z + 0.45]);
    box(g, plain(rug, 1), [-3.9, fl, -4.7], [-1.2, fl + 0.02, -1.6], false);
    cyl(g, oak, [-2.5, fl + 0.02, -3.2], 0.42, 0.32, 0.42, 32); cyl(g, black, [-2.05, fl + 0.02, -2.6], 0.26, 0.42, 0.26, 32);
    // TV wall
    box(g, accent, [-2.6, fl, back], [0.35, 2.68, back + 0.06]); box(g, oakH, [-2.4, 0.35, back + 0.06], [0.15, 0.68, back + 0.48]); box(g, plain('#0c0d0e', 0.2, 0.2), [-1.95, 1.1, back + 0.06], [-0.3, 2.03, back + 0.1]);
    const strip = box(g, lamp, [-2.6, 2.63, back + 0.06], [0.35, 2.66, back + 0.09], false); strip.receiveShadow = false;
    plant(g, -4.25, fl, -1.1, 1, '#d5cdbf'); picture(g, -4.1, 1.35, 0.95, 0.95, oak, '#efe8da', '#b98a58');
    bed(g, oak, '#f3efe6', blanket, 1.15); box(g, accent, [-4.66, up + 0.05, back], [0.55, up + 1.3, back + 0.03]);
    for (const x of [-4.05, -1.35]) { box(g, oak, [x, up + 0.3, -5.3], [x + 0.4, up + 0.5, -4.9]); add2(g, new THREE.SphereGeometry(0.09, 14, 10), lamp, [x + 0.2, up + 1, -5.15]); box(g, brass, [x + 0.193, up + 1.08, -5.157], [x + 0.207, 5.3, -5.143]); }
    plant(g, 0.15, up + 0.05, -4.9, 0.95, '#3a3c3b');
  };
  modernRoom(1, k.herringbone('#c4a47c'), k.stucco('#f0ece3'), k.wood('#a5845e', 0.05, 'v', { spread: 0.03, gap: '#1b120a' }), '#bdb5a6', '#e6dfd1', '#8d9a83');
  modernRoom(2, k.mottled('#aea89c', 3, 0.05, 0.35), k.stucco('#ddcfba'), k.stucco('#7f6f5e'), '#7f5a42', '#d8cbb5', '#a5694a');

  // Kitchens, right side of the ground floor (x 1 to 4.65)
  { const g = part('keuken', 0), dl = k.wood('#bf935b', 0.45, 'v', { spread: 0.03 }), top = k.mottled('#8d8a80', 0.4, 0.25);
    box(g, k.tiles('#cfc6ae', '#8d8470', 0.3, { spread: 0.03 }), [0.75, fl, back], [4.65, fl + 0.012, -1.6], false);
    box(g, k.tiles('#e9e4d4', '#b7ae98', 0.15, { spread: 0.025 }), [1.1, 0.95, back], [4.65, 1.6, back + 0.02]);
    box(g, dl, [1.1, 0.2, back], [3.2, 0.92, back + 0.6]); box(g, plain('#e8e6df', 0.5), [3.22, 0.15, back], [3.82, 0.93, back + 0.62]); box(g, dl, [3.84, 0.2, back], [4.65, 0.92, back + 0.6]);
    box(g, top, [1.05, 0.92, back], [4.65, 0.97, back + 0.64]); box(g, plain('#3a3a38', 0.3), [3.3, 0.3, back + 0.62], [3.74, 0.7, back + 0.63]);
    box(g, dl, [1.1, 1.6, back], [3.15, 2.3, back + 0.35]); box(g, dl, [3.9, 1.6, back], [4.65, 2.3, back + 0.35]); box(g, cream, [3.2, 1.5, back], [3.84, 1.68, back + 0.48]);
    for (let x = 1.55; x < 3.2; x += 0.45) { box(g, brass, [x - 0.06, 1.66, back + 0.35], [x + 0.06, 1.68, back + 0.375]); box(g, brass, [x - 0.06, 0.82, back + 0.6], [x + 0.06, 0.84, back + 0.625]); }
    box(g, plain('#e6e3d8', 0.4), [0.78, fl, back + 0.02], [1.05, 1.75, back + 0.62]);
    box(g, dl, [2.1, 0.72, -3.1], [3.5, 0.77, -2.2]); for (const x of [2.15, 3.38]) for (const z of [-3.05, -2.32]) box(g, dl, [x, fl, z], [x + 0.07, 0.72, z + 0.07]);
    chair(g, 2.4, -1.9, Math.PI, dl); chair(g, 3.2, -1.85, 2.9, dl); chair(g, 3.8, -2.7, -1.57, dl);
    pendant(g, 2.8, 1.95, -2.65, 2.68, 0.24, plain('#c98d45', 0.8));
  }
  const kitchen = (i: number, front: THREE.Material, topM: THREE.Material, tall: THREE.Material, isl: THREE.Material, splash: THREE.Material) => {
    const g = part('keuken', i);
    box(g, tall, [0.95, fl, back], [2.15, 2.62, back + 0.62]); box(g, plain('#0f1010', 0.15, 0.3), [1.62, 1, back + 0.62], [2.1, 1.45, back + 0.63]); box(g, plain('#0f1010', 0.15, 0.3), [1.62, 1.5, back + 0.62], [2.1, 1.95, back + 0.63]); box(g, black, [1.56, fl, back + 0.62], [1.57, 2.62, back + 0.623]);
    box(g, black, [2.15, fl, back], [4.65, 0.18, back + 0.55]); box(g, front, [2.15, 0.18, back], [4.65, 0.9, back + 0.6]); for (const x of [2.98, 3.81]) box(g, black, [x, 0.18, back + 0.6], [x + 0.01, 0.88, back + 0.603]);
    box(g, black, [2.15, 0.85, back + 0.58], [4.65, 0.875, back + 0.605]); box(g, topM, [2.15, 0.9, back], [4.65, 0.93, back + 0.63]); box(g, splash, [2.15, 0.93, back], [4.65, 1.65, back + 0.02]);
    box(g, tall, [2.15, 1.65, back], [4.65, 1.69, back + 0.3]); const st = box(g, lamp, [2.2, 1.635, back + 0.04], [4.6, 1.65, back + 0.07], false); st.receiveShadow = false;
    for (let n = 0; n < 7; n++) cyl(g, plain(k.pick(['#d8cfbf', '#a9764c', '#5d6b57', '#f1ede4']), 0.7), [2.5 + n * 0.29, 1.69, back + 0.15], 0.05 + rnd() * 0.02, 0.12 + rnd() * 0.12);
    box(g, brass, [3.35, 0.93, back + 0.1], [3.38, 1.28, back + 0.13]); box(g, brass, [3.35, 1.26, back + 0.1], [3.38, 1.29, back + 0.32]);
    // Island
    box(g, isl, [1.7, fl, -3.35], [4, 0.9, -2.55]); box(g, topM, [1.62, 0.9, -3.42], [4.08, 0.95, -2.35]); box(g, plain('#111', 0.15), [2.4, 0.95, -3.25], [3.2, 0.955, -2.8]);
    for (const x of [2.1, 2.85, 3.6]) { cyl(g, black, [x, fl, -2.05], 0.02, 0.62); cyl(g, black, [x, fl, -2.05], 0.17, 0.015); cyl(g, i === 1 ? plain('#8a5b3c', 0.8) : oak, [x, 0.71, -2.05], 0.18, 0.06, 0.18, 24); }
    for (const x of [2.25, 2.85, 3.45]) pendant(g, x, 1.85, -2.9, 2.68, 0.13, i === 1 ? brass : black);
    cyl(g, plain('#e9e3d6', 0.8), [3.75, 0.95, -2.9], 0.06, 0.18, 0.08); k.foliage(g, [[3.75, 1.28, -2.9, 0.15, 0.17]], ['#6a8650', '#7f9a62'], 300, 0.09);
  };
  k.reseed(91);
  const marble = k.tiles('#ece8e1', '#ece8e1', 2, { vein: true, rough: 0.25, spread: 0 });
  kitchen(1, plain('#2c2f2d', 0.65), plain('#1a1b1b', 0.35), oak, oak, k.tiles('#2f3231', '#1e2020', 0.2));
  kitchen(2, plain('#d9d1c3', 0.7), marble, plain('#d9d1c3', 0.7), k.wood('#c4a985', 0.06, 'v', { gap: '#54391f' }), marble);

  // Bathrooms, upstairs right (x 0.67 to 4.65)
  { const g = part('badkamer', 0), pink = k.tiles('#d3ab9c', '#efe2d8', 0.15, { spread: 0.02 }), ceramic = plain('#e2c3b7', 0.25);
    box(g, k.tiles('#8f6a5d', '#c4b0a4', 0.12, { spread: 0.04 }), [0.67, 2.98, back], [4.7, up + 0.05, -0.31], false); liner(g, pink, up + 0.05, 5.3, 0.67, 4.7);
    const st = k.stucco('#d6cdb6'); box(g, st, [0.67, up + 1.6, back - 0.1], [4.7, 5.3, back + 0.01]); box(g, pink, [0.67, up + 0.05, back], [0.7, up + 1.6, -0.31]);
    box(g, ceramic, [2.8, up + 0.05, -5.35], [4.6, up + 0.62, -4.55]); box(g, plain('#c69f91', 0.3), [2.92, up + 0.5, -5.25], [4.48, up + 0.63, -4.65]);
    box(g, new THREE.MeshStandardMaterial({ color: '#c9b58f', roughness: 1, side: THREE.DoubleSide }), [2.8, up + 0.6, -4.55], [3.35, up + 2.05, -4.52]); box(g, steel, [2.8, up + 2.05, -4.55], [4.65, up + 2.08, -4.52]);
    cyl(g, ceramic, [1.9, up + 0.05, -5.1], 0.1, 0.7, 0.08); box(g, ceramic, [1.6, up + 0.75, -5.35], [2.2, up + 0.9, -4.9]); box(g, plain('#a7b4b3', 0.08, 0.6), [1.62, up + 1.15, back + 0.01], [2.18, up + 1.8, back + 0.03]);
    box(g, ceramic, [0.95, up + 0.05, -5.05], [1.3, up + 0.45, -4.55]); box(g, ceramic, [0.92, up + 0.45, -5.35], [1.33, up + 0.85, -5.1]);
    box(g, k.mottled('#b98d6f', 0.4, 0.2), [2.9, up + 0.05, -4.3], [4.1, up + 0.075, -3.6], false);
  }
  const bath = (i: number, wallM: THREE.Material, floorM: THREE.Material, wood: THREE.Material, tap: THREE.Material, tub: THREE.Material) => {
    const g = part('badkamer', i);
    box(g, floorM, [0.67, 2.98, back], [4.7, up + 0.05, -0.31], false); liner(g, wallM, up + 0.05, 5.3, 0.67, 4.7); box(g, wallM, [0.67, up + 0.05, back], [0.7, 5.3, -0.31]);
    // Walk-in shower
    box(g, k.glass, [2.2, up + 0.05, back], [2.215, up + 2.1, -4.1], false).renderOrder = 2; box(g, tap, [2.19, up + 2.1, back], [2.225, up + 2.12, -4.1]); box(g, tap, [2.19, up + 0.05, -4.12], [2.225, up + 2.12, -4.09]);
    box(g, tap, [1.4, up + 1.95, back + 0.02], [1.43, up + 1.98, back + 0.45]); cyl(g, tap, [1.415, up + 1.92, back + 0.42], 0.15, 0.02); box(g, tap, [1.4, up + 0.9, back], [1.43, up + 1.95, back + 0.03]);
    // Vanity
    box(g, wood, [2.6, up + 0.5, back], [4.4, up + 0.9, back + 0.5]); box(g, plain('#efece5', 0.4), [2.58, up + 0.9, back], [4.42, up + 0.94, back + 0.52]);
    for (const x of [3.02, 3.95]) { cyl(g, tub, [x, up + 0.94, back + 0.27], 0.15, 0.12, 0.2, 28); box(g, tap, [x - 0.012, up + 1.2, back], [x + 0.012, up + 1.225, back + 0.2]);
      const mr = k.add(g, new THREE.CylinderGeometry(0.34, 0.34, 0.02, 40), plain('#b9c6c7', 0.04, 0.8), [x, up + 1.62, back + 0.035]); mr.rotation.x = Math.PI / 2; const ring = add2(g, new THREE.TorusGeometry(0.35, 0.013, 8, 48), lamp, [x, up + 1.62, back + 0.03]); ring.receiveShadow = false; }
    // Freestanding bath
    const profile = [[0, 0], [0.5, 0], [0.58, 0.1], [0.68, 0.56], [0.64, 0.57], [0.55, 0.14], [0, 0.12]].map(([x, y]) => new THREE.Vector2(x, y));
    const t = k.add(g, new THREE.LatheGeometry(profile, 40), Object.assign(tub.clone(), { side: THREE.DoubleSide }), [3.45, up + 0.05, -2.9]); t.scale.set(1.28, 1, 0.62);
    cyl(g, tap, [3.45, up + 0.05, -3.55], 0.018, 0.95); box(g, tap, [3.435, up + 0.98, -3.55], [3.465, up + 1.01, -3.25]);
    plant(g, 1.1, up + 0.05, -3.2, 0.9, i === 1 ? '#cdbda5' : '#2b2c2b'); cyl(g, oak, [2.25, up + 0.05, -2.7], 0.16, 0.42, 0.16, 24); cyl(g, plain('#f3efe6', 1), [2.25, up + 0.47, -2.7], 0.13, 0.1);
  };
  bath(1, k.tiles('#d8cdbb', '#c3b7a3', 0.8, { vein: true, spread: 0.01 }), k.tiles('#cbbfab', '#b0a48f', 0.8, { spread: 0.01 }), oakH, brass, plain('#f7f5f0', 0.25));
  bath(2, k.tiles('#4a4e4c', '#3a3d3c', 0.8, { spread: 0.012 }), k.tiles('#3d403f', '#2e3130', 0.8, { spread: 0.01 }), k.wood('#7b5637', 0.2, 'h'), brass, plain('#1f2020', 0.4));

  await pause();
  // ---------- Scaffold (only in the story) ----------
  const scaffold = new THREE.Group(); root.add(scaffold); scaffold.visible = false;
  const tube = plain('#b9bdbe', 0.35, 0.8), plank = k.wood('#b99a6b', 0.2, 'h');
  for (const z of [0.18, 0.86]) for (let i = 0; i < 6; i++) cyl(scaffold, tube, [-4.9 + i * 1.96, 0, z], 0.028, 6.3, 0.028, 8);
  for (const y of [2.15, 4.2]) { box(scaffold, plank, [-5, y, 0.2], [5, y + 0.05, 0.84]); for (const h of [0.5, 1]) box(scaffold, tube, [-5, y + h, 0.84], [5, y + h + 0.045, 0.885]); }
  for (let i = 0; i < 5; i += 2) { const d = cyl(scaffold, tube, [0, -1.45, 0], 0.022, 2.9, 0.022, 8); d.position.set(-3.92 + i * 1.96, 1.1, 0.9); d.rotation.z = 0.74; }

  // ---------- Design lines ----------
  const segs: number[] = [], v = new THREE.Vector3(), size = new THREE.Vector3();
  root.updateMatrixWorld(true);
  const trace = (o: THREE.Object3D) => o.traverse((m) => {
    if (!(m instanceof THREE.Mesh) || m instanceof THREE.InstancedMesh || !/Box|Extrude/.test(m.geometry.type)) return;
    m.geometry.computeBoundingBox(); m.geometry.boundingBox!.getSize(size); if (Math.max(size.x, size.y, size.z) < 0.9) return;
    const e = new THREE.EdgesGeometry(m.geometry, 30).attributes.position;
    for (let i = 0; i < e.count; i++) { v.fromBufferAttribute(e, i).applyMatrix4(m.matrixWorld); segs.push(v.x, v.y, v.z); }
  });
  [parts.pui[2], parts.dak[1], parts.overkapping[1], parts.water[2], parts.terras[1], right, left].forEach(trace);
  const planGeo = new THREE.BufferGeometry(); planGeo.setAttribute('position', new THREE.Float32BufferAttribute(segs, 3));
  const plan = new THREE.LineSegments(planGeo, new THREE.LineBasicMaterial({ color: '#fff4dc', transparent: true, opacity: 0, depthTest: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }));
  plan.visible = false; plan.renderOrder = 5; plan.frustumCulled = false; root.add(plan);

  // ---------- Evening lights ----------
  const pl = (x: number, y: number, z: number, i: number, d: number) => { const l = new THREE.PointLight('#ffc27a', i, d, 1.6); l.position.set(x, y, z); lamps.add(l); return l; };
  const rooms = [pl(-2, 2.2, -2.6, 16, 9), pl(2.8, 2, -1.7, 14, 9), pl(-2.4, 4.7, -2.4, 9, 7), pl(2.7, 4.7, -2.4, 9, 7)];
  const coverLight = pl(-5.4, 2.1, 9.6, 14, 8), terraceLight = pl(3.6, 1.9, 1.6, 9, 8);
  const poolLight = new THREE.PointLight('#59d6e6', 10, 7, 1.4); poolLight.position.set(2.5, -0.5, 9.8); lamps.add(poolLight);

  return {
    root, parts, outside, lamps, glow, rooms, garden: [coverLight, terraceLight, poolLight], plan, scaffold,
    apply(state) {
      for (const id in parts) parts[id].forEach((g, i) => { g.visible = i === state[id]; });
      const [lo, hi] = facade[state.gevel];
      lower.forEach((m) => { m.material = lo; }); upper.forEach((m) => { m.material = hi; });
      pondPatch.forEach((p) => { p.visible = state.water === 0; });
      coverLight.userData.on = state.overkapping ? 14 : 0; terraceLight.userData.on = state.terras || state.pui ? 9 : 0; poolLight.userData.on = state.water === 2 ? 10 : 0;
    },
  };
}
const solar = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!;
  x.fillStyle = '#111c30'; x.fillRect(0, 0, 128, 128); x.strokeStyle = 'rgba(160,180,210,.35)'; x.lineWidth = 2; x.strokeRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5.3, 5.3); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.15, metalness: 0.35 });
})();
