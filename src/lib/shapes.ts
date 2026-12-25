/**
 * Particle formations for the WebGL scene. Each returns `count` points as a
 * flat xyz array, so any two shapes can be blended point by point.
 * The index of a shape in `buildStages` is the `data-stage` number that
 * calls it up on the page.
 */

type Shape = (count: number) => Float32Array;

const TAU = Math.PI * 2;

function gauss() {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
}

function unit(): [number, number, number] {
  const z = Math.random() * 2 - 1;
  const a = Math.random() * TAU;
  const r = Math.sqrt(1 - z * z);
  return [r * Math.cos(a), r * Math.sin(a), z];
}

function rotate(out: Float32Array, ax: number, ay: number, az = 0) {
  const [cx, sx, cy, sy, cz, sz] = [
    Math.cos(ax),
    Math.sin(ax),
    Math.cos(ay),
    Math.sin(ay),
    Math.cos(az),
    Math.sin(az),
  ];
  for (let i = 0; i < out.length; i += 3) {
    let x = out[i];
    let y = out[i + 1];
    let z = out[i + 2];
    // X, then Y, then Z.
    [y, z] = [y * cx - z * sx, y * sx + z * cx];
    [x, z] = [x * cy + z * sy, -x * sy + z * cy];
    [x, y] = [x * cz - y * sz, x * sz + y * cz];
    out[i] = x;
    out[i + 1] = y;
    out[i + 2] = z;
  }
  return out;
}

/** Hero: a softly lumpy shell around a glowing inner volume. */
const core: Shape = (n) => {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const [x, y, z] = unit();
    let r: number;
    if (i % 10 < 7) {
      const lump = 0.16 * Math.sin(3 * Math.atan2(y, x)) * Math.cos(2.5 * Math.acos(z));
      r = 2.05 + lump + gauss() * 0.025;
    } else {
      r = 1.75 * Math.cbrt(Math.random());
    }
    out.set([x * r, y * r, z * r], i * 3);
  }
  return out;
};

/** Manifesto and About: a three-armed spiral galaxy, tilted toward the viewer. */
const galaxy: Shape = (n) => {
  const out = new Float32Array(n * 3);
  const arms = 3;
  for (let i = 0; i < n; i++) {
    const r = Math.pow(Math.random(), 0.75) * 3.5;
    const angle = ((i % arms) / arms) * TAU + r * 1.3 + gauss() * 0.2 * (1 + r * 0.2);
    out.set(
      [Math.cos(angle) * r + gauss() * 0.06, gauss() * 0.09 * (1.3 - r / 3.5), Math.sin(angle) * r + gauss() * 0.06],
      i * 3,
    );
  }
  return rotate(out, 1.05, 0, 0.25);
};

/** AI products: a dense core with rays firing out of it. */
const burst: Shape = (n) => {
  const out = new Float32Array(n * 3);
  const rays = Array.from({ length: 96 }, unit);
  for (let i = 0; i < n; i++) {
    if (Math.random() < 0.34) {
      const [x, y, z] = rays[i % rays.length];
      const r = 1.3 + Math.pow(Math.random(), 1.8) * 1.75;
      out.set([x * r + gauss() * 0.02, y * r + gauss() * 0.02, z * r + gauss() * 0.02], i * 3);
    } else {
      const [x, y, z] = unit();
      const r = 1.28 + gauss() * 0.05;
      out.set([x * r, y * r, z * r], i * 3);
    }
  }
  return out;
};

/** B2B platforms: a lattice of connected nodes, like a network of companies. */
const lattice: Shape = (n) => {
  const out = new Float32Array(n * 3);
  const g = 4;
  const s = 1.08;
  const off = ((g - 1) * s) / 2;
  for (let i = 0; i < n; i++) {
    const node = [0, 1, 2].map(() => Math.floor(Math.random() * g));
    if (Math.random() < 0.24) {
      out.set(node.map((v) => v * s - off + gauss() * 0.045), i * 3);
    } else {
      const axis = Math.floor(Math.random() * 3);
      if (node[axis] === g - 1) node[axis] -= 1;
      const t = Math.random();
      out.set(
        node.map((v, k) => (k === axis ? v + t : v) * s - off + gauss() * 0.012),
        i * 3,
      );
    }
  }
  return rotate(out, 0.55, 0.7);
};

/** New products, end to end: a torus knot, one continuous loop. */
const knot: Shape = (n) => {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = Math.random() * TAU;
    const ring = 1.45 + 0.62 * Math.cos(3 * u);
    const [ox, oy, oz] = unit();
    const tube = 0.23 * (0.8 + Math.random() * 0.2);
    out.set(
      [ring * Math.cos(2 * u) + ox * tube, ring * Math.sin(2 * u) + oy * tube, 0.62 * Math.sin(3 * u) + oz * tube],
      i * 3,
    );
  }
  return rotate(out, 0.5, 0.2);
};

/** Faster, safer backends: a double helix with rungs, tilted for speed. */
const helix: Shape = (n) => {
  const out = new Float32Array(n * 3);
  const turns = 2.4;
  const height = 4.8;
  const radius = 1.05;
  const rungs = 30;
  for (let i = 0; i < n; i++) {
    if (Math.random() < 0.76) {
      const t = Math.random();
      const a = t * turns * TAU + (i % 2) * Math.PI;
      out.set(
        [Math.cos(a) * radius + gauss() * 0.05, (t - 0.5) * height, Math.sin(a) * radius + gauss() * 0.05],
        i * 3,
      );
    } else {
      const t = (Math.floor(Math.random() * rungs) + 0.5) / rungs;
      const a = t * turns * TAU;
      const s = Math.random() * 2 - 1;
      out.set([Math.cos(a) * radius * s, (t - 0.5) * height + gauss() * 0.015, Math.sin(a) * radius * s], i * 3);
    }
  }
  return rotate(out, 0.15, 0, 0.42);
};

/** Internal tools: a rippling grid, like a dashboard seen from above. */
const wave: Shape = (n) => {
  const out = new Float32Array(n * 3);
  const side = Math.ceil(Math.sqrt(n));
  const size = 5.8;
  for (let i = 0; i < n; i++) {
    const x = ((i % side) / (side - 1) - 0.5) * size;
    const z = (Math.floor(i / side) / (side - 1) - 0.5) * size;
    const y = 0.34 * Math.sin(x * 1.35) * Math.cos(z * 1.15) + 0.12 * Math.sin((x + z) * 2.2);
    out.set([x, y, z], i * 3);
  }
  return rotate(out, 0.95, 0.5);
};

/** Behind the proof: a sparse field of points, so text stays readable. */
const field: Shape = (n) => {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    out.set([(Math.random() - 0.5) * 17, (Math.random() - 0.5) * 11, 1.5 - Math.random() * 9], i * 3);
  }
  return out;
};

/** Contact: a ring, like a portal. */
const ring: Shape = (n) => {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU;
    const halo = Math.random() < 0.22;
    const r = 2.3 + gauss() * (halo ? 0.45 : 0.05);
    out.set([Math.cos(a) * r, Math.sin(a) * r, gauss() * (halo ? 0.3 : 0.05)], i * 3);
  }
  return rotate(out, 0.35, 0);
};

/** Where the particles start before the intro pulls them together. */
export const scatter: Shape = (n) => {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    out.set([(Math.random() - 0.5) * 24, (Math.random() - 0.5) * 15, (Math.random() - 0.5) * 14], i * 3);
  }
  return out;
};

/** Index = the `data-stage` number on the page. */
export function buildStages(count: number) {
  const g = galaxy(count);
  const f = field(count);
  return [core(count), g, burst(count), lattice(count), knot(count), helix(count), wave(count), f, f, g, ring(count)];
}

export type Layout = { x: number; y: number; scale: number; opacity: number; liquid: number };

/**
 * Where each formation sits on a wide screen, and how strong the liquid is
 * there. x and y are in scene units (the screen is about 6.3 units tall);
 * liquid is the ink's opacity, lower behind long text.
 */
export const layouts: Layout[] = [
  { x: 1.6, y: 0.55, scale: 0.92, opacity: 1, liquid: 1 },
  { x: 0, y: 0, scale: 1.3, opacity: 0.5, liquid: 0.8 },
  { x: 2.05, y: 0.1, scale: 0.95, opacity: 1, liquid: 0.9 },
  { x: 2.05, y: 0.1, scale: 0.95, opacity: 1, liquid: 0.9 },
  { x: 2.05, y: 0.1, scale: 0.95, opacity: 1, liquid: 0.9 },
  { x: 2.05, y: 0.1, scale: 0.95, opacity: 1, liquid: 0.9 },
  { x: 2.05, y: 0.1, scale: 0.95, opacity: 1, liquid: 0.9 },
  { x: 0, y: 0, scale: 1, opacity: 0.32, liquid: 0.5 },
  { x: 0, y: 0, scale: 1, opacity: 0.32, liquid: 0.5 },
  { x: -1.9, y: 0, scale: 1.1, opacity: 0.38, liquid: 0.6 },
  { x: 0, y: 0.25, scale: 1, opacity: 0.95, liquid: 1 },
];

/** Phones: shapes sit in the upper half, above the text. */
export const layoutsCompact: Layout[] = [
  { x: 0, y: 1.05, scale: 0.72, opacity: 0.95, liquid: 1 },
  { x: 0, y: 0, scale: 1, opacity: 0.4, liquid: 0.8 },
  { x: 0, y: 1.3, scale: 0.64, opacity: 1, liquid: 0.9 },
  { x: 0, y: 1.3, scale: 0.64, opacity: 1, liquid: 0.9 },
  { x: 0, y: 1.3, scale: 0.64, opacity: 1, liquid: 0.9 },
  { x: 0, y: 1.25, scale: 0.58, opacity: 1, liquid: 0.9 },
  { x: 0, y: 1.3, scale: 0.64, opacity: 1, liquid: 0.9 },
  { x: 0, y: 0, scale: 1, opacity: 0.3, liquid: 0.5 },
  { x: 0, y: 0, scale: 1, opacity: 0.3, liquid: 0.5 },
  { x: 0, y: 0, scale: 0.9, opacity: 0.3, liquid: 0.6 },
  { x: 0, y: 0.55, scale: 0.72, opacity: 0.9, liquid: 1 },
];
