/**
 * The signal: the 3D scene behind the page's dark sections, in raw WebGL2.
 *
 * Two clouds of glowing particles, drawn with additive light:
 *
 * 1. In the hero, the monogram: about twenty-four thousand particles that sit
 *    inside the G with some depth, so it turns like an object when the pointer
 *    moves. A click sends them flying apart and back together as an orb, and
 *    the next one brings the G back.
 * 2. Everywhere, a terrain of particles seen in perspective, a landscape of
 *    data that slowly rolls towards the viewer. Clicks send a wave across it
 *    into the distance.
 *
 * Every particle is placed by the vertex shader, so the CPU only keeps time.
 * Under text the terrain dims, so the words stay easy to read. With reduced
 * motion, or once paused, it draws one still frame.
 */
import type { Glyph } from "@/lib/glyphs";

/** Everything is in CSS pixels, measured from the canvas's top left corner. */
export type Point = { x: number; y: number };
export type Box = { left: number; top: number; right: number; bottom: number };

export type FieldLayout = {
  width: number;
  height: number;
  /** Centre of the symbol, and the height it is drawn at. Only the hero has one. */
  symbol?: Point & { height: number };
  /** Where text sits. The terrain dims under it. */
  calm: Box[];
  /** How far from the text the terrain takes to reach full strength. */
  taper: number;
  /** Where the terrain's horizon sits, as a share of the height. */
  horizon: number;
};

/** Colours as #rrggbb or #rgb: the ground, then the light from dim to bright. */
export type FieldInks = { ground: string; low: string; mid: string; high: string };

export type Field = {
  setLayout: (layout: FieldLayout) => void;
  /** Sends the particles from the symbol to the orb, or back, with a wave. */
  morph: () => void;
  /** A wave across the terrain, from a tap. */
  ripple: (from: Point, strength?: number) => void;
  /** Turns the scene towards the pointer, or lets go with null. */
  point: (at: Point | null) => void;
  /** Turns the scene without a pointer. 0 is upright, 1 is a full screen of scrolling. */
  tilt: (amount: number) => void;
  /** Pauses on the current frame, or lets it move again. */
  setStill: (still: boolean) => void;
  destroy: () => void;
};

const MAP = 512;
/** Share of the glyph map the symbol fills, top to bottom. */
const FILL = 0.8;
const MAX_CALM = 4;
const MORPH = 1300; // ms, from symbol to orb
const WAVE = 2400; // ms, for a wave to cross the terrain
const RISE = 1800; // ms, for the symbol to gather on load
const START = 37;
/** At most this many pixels a frame. */
const BUDGET = 3.2e6;

const VERTEX = `#version 300 es
precision highp float;
in vec3 a;       // symbol: position in the glyph, in symbol boxes. Terrain: column, row.
in vec3 b;       // symbol: position on the orb
in vec4 seed;    // four random numbers per particle
uniform float mode;      // 0: symbol, 1: terrain
uniform vec2 size;
uniform float density;
uniform float time;
uniform vec3 symbol;     // centre x, centre y, box size
uniform float morph;     // 0 is the symbol, 1 is the orb
uniform float burst;     // a shove outwards that settles back
uniform vec2 turn;       // yaw and pitch, in radians
uniform vec3 lamp;       // the pointer: x, y, strength
uniform vec4 calm[${MAX_CALM}];
uniform int calmCount;
uniform float taper;
uniform float horizon;
uniform float rise;
uniform float wave;      // how far the last wave has rolled, 0 to 1; below 0, none
uniform float exposure;
out float glow;
out float tone;

float sq(float x) { return x * x; }

float openAt(vec2 s) {
  float away = 1e5;
  for (int i = 0; i < calmCount; i++) {
    vec2 q = max(calm[i].xy - s, s - calm[i].zw);
    away = min(away, length(max(q, 0.0)));
  }
  return smoothstep(0.0, taper, away);
}

// The land: slow swells, each bent by the one before.
float landAt(vec2 q) {
  q += 0.5 * vec2(sin(q.y * 1.3 + time * 0.15), cos(q.x * 1.1 - time * 0.12));
  return 0.6 * sin(q.x * 1.6 + q.y * 0.7) + 0.4 * sin(q.y * 2.3 - q.x * 0.8 + 1.7);
}

void main() {
  float H = size.y;
  float W = size.x;
  vec2 s;
  float px;

  if (mode < 0.5) {
    float dust = step(1.5, seed.w);
    vec4 seed = vec4(seed.xyz, fract(seed.w));
    // Each particle gathers in its own time, from a loose cloud.
    float m = smoothstep(seed.x * 0.45, seed.x * 0.45 + 0.55, morph);
    vec3 p = mix(a, b, m);
    vec3 dir = normalize(seed.yzw - 0.5 + vec3(1e-3));
    // On the way between shapes, they arc out into space.
    p += dir * sin(m * 3.14159) * (0.18 + 0.25 * seed.w);
    p += dir * burst * (0.05 + 0.2 * seed.x);
    p += 0.004 * vec3(sin(time * 0.9 + seed.y * 60.0), sin(time * 0.8 + seed.z * 60.0), sin(time * 0.7 + seed.w * 60.0));
    float gather = smoothstep(seed.x * 0.5, seed.x * 0.5 + 0.5, rise);
    p = mix(dir * (0.9 + 0.8 * seed.x), p, gather);

    float yaw = turn.x + 0.16 * sin(time * 0.23);
    float pitch = turn.y + 0.07 * sin(time * 0.19);
    p.xz = mat2(cos(yaw), -sin(yaw), sin(yaw), cos(yaw)) * p.xz;
    p.yz = mat2(cos(pitch), -sin(pitch), sin(pitch), cos(pitch)) * p.yz;

    vec3 w = p * symbol.z;
    float f = symbol.z * 2.2;
    float k = f / (f + w.z);
    s = symbol.xy + w.xy * k;
    px = (1.4 + 2.2 * seed.w) * k * clamp(symbol.z / 700.0, 0.7, 1.3) + 0.6;
    float lens = lamp.z * exp(-sq(distance(s, lamp.xy)) / 9000.0);
    // Nearer is brighter, and the particles shimmer.
    glow = (0.75 + 0.6 * seed.x) * (0.75 + 0.5 * clamp(-p.z * 3.0, -0.5, 0.5)) * (0.85 + 0.15 * sin(time * 2.0 + seed.z * 40.0));
    glow = glow * (1.0 + 0.8 * lens) * mix(0.0, 1.0, gather) + 0.3 * sin(m * 3.14159) * seed.w;
    // Nearer particles run white, deeper ones blue.
    tone = clamp(0.62 + 0.7 * clamp(-p.z * 4.0, -0.6, 0.4) + 0.25 * (seed.y - 0.5) + 0.3 * lens, 0.0, 1.0);
    if (dust > 0.5) {
      glow *= 0.55 * mix(0.05, 1.0, openAt(s));
      tone = 0.25 + 0.5 * seed.y;
    }
  } else {
    float u = a.x;
    float v = a.y;
    // Rows bunch up towards the viewer, where they spread furthest apart on screen.
    float Z = mix(0.75, 5.0, v * v) * H;
    float X = (u - 0.5) * W * 6.0;
    float F = 0.9 * H;
    float camera = 0.5 * H;
    vec2 q = vec2(X, Z + time * 0.06 * H) / (1.1 * H);
    float land = landAt(q);
    float y = 0.11 * H * land;
    float rolled = wave < 0.0 ? -1.0 : mix(0.75, 5.0, wave) * H;
    float crest = wave < 0.0 ? 0.0 : exp(-sq((Z - rolled) / (0.35 * H))) * (1.0 - wave);
    y += 0.07 * H * crest;
    s = vec2(W * 0.5 + X * F / Z, horizon * H + (camera - y) * F / Z);
    px = clamp(4.6 * F / Z, 0.8, 6.0);
    float lens = lamp.z * exp(-sq(distance(s, lamp.xy)) / 16000.0);
    float fog = smoothstep(5.0 * H, 1.4 * H, Z) * smoothstep(0.75 * H, 1.05 * H, Z);
    tone = clamp(0.18 + 0.55 * land + 0.9 * crest + 0.5 * lens, 0.0, 1.0);
    glow = fog * (0.5 + 1.1 * smoothstep(0.0, 1.0, land) + 2.0 * crest + 1.4 * lens) * openAt(s) * clamp(rise * 1.5, 0.0, 1.0);
    // Far particles are smaller than a pixel: keep them a pixel, but dimmer.
    glow *= min(1.0, 4.6 * F / Z);
  }

  glow *= exposure;
  gl_Position = vec4(s.x / W * 2.0 - 1.0, 1.0 - s.y / H * 2.0, 0.0, 1.0);
  gl_PointSize = max(px, 1.0) * density;
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in float glow;
in float tone;
uniform vec3 low;
uniform vec3 mid;
uniform vec3 high;
out vec4 color;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float d = dot(q, q);
  if (d > 1.0) discard;
  // A hot core in a soft halo.
  float light = exp(-d * 2.4) + 0.5 * exp(-d * 10.0);
  vec3 c = tone < 0.5 ? mix(low, mid, tone * 2.0) : mix(mid, high, tone * 2.0 - 1.0);
  color = vec4(c * light * glow, 1.0);
}`;

/** Three box blurs in a row are close enough to a Gaussian, and fast. */
function blur(src: Float32Array, radius: number): Float32Array {
  let from = src;
  let to: Float32Array = new Float32Array(src.length);
  const span = 2 * radius + 1;
  const clamp = (v: number) => (v < 0 ? 0 : v >= MAP ? MAP - 1 : v);
  for (let pass = 0; pass < 6; pass++) {
    const [step, stride] = pass % 2 === 0 ? [1, MAP] : [MAP, 1];
    for (let line = 0; line < MAP; line++) {
      const start = line * stride;
      let sum = 0;
      for (let i = -radius; i <= radius; i++) sum += from[start + clamp(i) * step];
      for (let i = 0; i < MAP; i++) {
        to[start + i * step] = sum / span;
        sum += from[start + clamp(i + radius + 1) * step] - from[start + clamp(i - radius) * step];
      }
    }
    [from, to] = [to, from === src ? new Float32Array(src.length) : from];
  }
  return from;
}

/**
 * Points inside a glyph, in symbol boxes: x and y from -0.5 to 0.5 (y down),
 * z giving the strokes some thickness, most where they are widest.
 */
function pointsIn(glyph: Glyph, count: number): Float32Array | null {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = MAP;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  const [x0, y0, x1, y1] = glyph.bounds;
  const k = (MAP * FILL) / (y1 - y0);
  ctx.setTransform(k, 0, 0, -k, MAP / 2 - (k * (x0 + x1)) / 2, MAP / 2 + (k * (y0 + y1)) / 2);
  ctx.fill(new Path2D(glyph.path));
  const pixels = ctx.getImageData(0, 0, MAP, MAP).data;
  const inside: number[] = [];
  const alpha = new Float32Array(MAP * MAP);
  for (let i = 0; i < alpha.length; i++) {
    alpha[i] = pixels[i * 4 + 3] / 255;
    if (alpha[i] > 0.5) inside.push(i);
  }
  if (!inside.length) return null;
  const depth = blur(alpha, 6);
  const out = new Float32Array(count * 3);
  for (let n = 0; n < count; n++) {
    const i = inside[Math.floor(Math.random() * inside.length)];
    const col = i % MAP;
    const row = Math.floor(i / MAP);
    out[n * 3] = (col + Math.random()) / MAP - 0.5;
    out[n * 3 + 1] = (row + Math.random()) / MAP - 0.5;
    out[n * 3 + 2] = (Math.random() - 0.5) * 0.16 * depth[i];
  }
  return out;
}

/** Points on a sphere's shell, a little thick, in symbol boxes. */
function orb(count: number): Float32Array {
  const out = new Float32Array(count * 3);
  for (let n = 0; n < count; n++) {
    const z = Math.random() * 2 - 1;
    const t = Math.random() * Math.PI * 2;
    const ring = Math.sqrt(1 - z * z);
    const r = 0.36 * (1 + (Math.random() - 0.5) * 0.06);
    out.set([r * ring * Math.cos(t), r * z, r * ring * Math.sin(t)], n * 3);
  }
  return out;
}

/** Reads #rrggbb and #rgb, because the build shortens #ffffff to #fff. */
const rgb = (hex: string) => {
  const digits = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  return [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16) / 255);
};
const easeInOut = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

type Cloud = { vao: WebGLVertexArrayObject; count: number; buffers: WebGLBuffer[] };

export function createField(
  canvas: HTMLCanvasElement,
  options: {
    inks: FieldInks;
    /** Paused, for reduced motion or by choice: one still frame. See `setStill`. */
    still: boolean;
    /** 1 is full brightness. Lower it where the scene sits behind a lot of text. */
    exposure: number;
    /** The symbol the hero's particles form. Without one, there is only the terrain. */
    shape?: Glyph;
    onLost: () => void;
  },
): Field | null {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;

  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  let due: Float32Array | null = null;
  let paid: Float32Array | null = null;
  const symbolCount = small ? 12000 : 24000;
  if (options.shape) {
    due = pointsIn(options.shape, symbolCount);
    paid = orb(symbolCount);
    if (!due) return null;
  }

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const cloud = (a: Float32Array, b: Float32Array, count: number, dustFrom = count): Cloud => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
    // Dust is marked with a fourth seed above 1.
    for (let n = dustFrom; n < count; n++) seeds[n * 4 + 3] += 2;
    const buffers = (
      [
        ["a", a, 3],
        ["b", b, 3],
        ["seed", seeds, 4],
      ] as const
    ).map(([name, data, width]) => {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      const at = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, width, gl.FLOAT, false, 0, 0);
      return buffer;
    });
    gl.bindVertexArray(null);
    return { vao, count, buffers };
  };

  // The symbol, plus a little dust around it that never changes shape.
  const dust = small ? 700 : 1400;
  let figure: Cloud | null = null;
  if (due && paid) {
    const total = symbolCount + dust;
    const a = new Float32Array(total * 3);
    const b = new Float32Array(total * 3);
    a.set(due);
    b.set(paid);
    for (let n = symbolCount; n < total; n++) {
      const r = 0.35 + 0.45 * Math.cbrt(Math.random());
      const t = Math.random() * Math.PI * 2;
      const z = Math.random() * 2 - 1;
      const ring = Math.sqrt(1 - z * z);
      const point = [r * ring * Math.cos(t) * 1.1, r * z * 0.8, r * ring * Math.sin(t)];
      a.set(point, n * 3);
      b.set(point, n * 3);
    }
    figure = cloud(a, b, total, symbolCount);
  }

  const columns = small ? 300 : 560;
  const rows = small ? 100 : 150;
  const grid = new Float32Array(columns * rows * 3);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < columns; i++) {
      const n = (j * columns + i) * 3;
      grid[n] = (i + 0.5 + (Math.random() - 0.5) * 0.3) / columns;
      grid[n + 1] = (j + 0.5) / rows;
    }
  const terrain = cloud(grid, grid, columns * rows);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    mode: at("mode"),
    size: at("size"),
    density: at("density"),
    time: at("time"),
    symbol: at("symbol"),
    morph: at("morph"),
    burst: at("burst"),
    turn: at("turn"),
    lamp: at("lamp"),
    calm: at("calm"),
    calmCount: at("calmCount"),
    taper: at("taper"),
    horizon: at("horizon"),
    rise: at("rise"),
    wave: at("wave"),
  };
  gl.uniform1f(at("exposure"), options.exposure);
  gl.uniform3fv(at("low"), rgb(options.inks.low));
  gl.uniform3fv(at("mid"), rgb(options.inks.mid));
  gl.uniform3fv(at("high"), rgb(options.inks.high));
  const ground = rgb(options.inks.ground);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);

  let still = options.still;
  /** Set by `destroy`, so a late callback can't draw over a newer scene on the same canvas. */
  let gone = false;
  let layout: FieldLayout | null = null;
  let frame = 0;
  let last = 0;
  let begun = 0;
  let onScreen = true;
  let seen = false;
  let clock = START;
  let quality = 1;
  let slow = 0;
  let fast = 0;
  let raised = 0;
  let pace = 16;
  /** The shape now: 0 is the symbol, 1 is the orb. The morph runs from `from` towards it. */
  let shape = 0;
  let from = 0;
  let morphed = -1e5;
  let burst = 0;
  let waveAt = -1e5;
  let target: Point | null = null;
  let lean = 0;
  const pointer = { x: 0, y: 0, strength: 0, yaw: 0, pitch: 0 };

  const fit = () => {
    if (!layout) return;
    const { width, height } = layout;
    const density = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(BUDGET / (width * height))) * quality;
    canvas.width = Math.max(1, Math.round(width * density));
    canvas.height = Math.max(1, Math.round(height * density));
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const draw = (now: number, step: number): boolean => {
    if (gone || !layout) return false;
    const { width, height } = layout;
    let moving = false;

    if (!begun && seen) begun = now;
    const rise = still ? 1 : begun ? easeOut((now - begun) / RISE) : 0;
    if (rise < 1) moving = true;

    const ease = 1 - Math.exp(-step / 160);
    const yaw = target ? (target.x / width - 0.5) * 0.7 : (lean - 0.4) * 0.5;
    const pitch = target ? (target.y / height - 0.5) * -0.45 : 0;
    const strength = target ? 1 : 0;
    if (target) {
      pointer.x += (target.x - pointer.x) * Math.min(1, ease * 1.6);
      pointer.y += (target.y - pointer.y) * Math.min(1, ease * 1.6);
    }
    pointer.yaw += (yaw - pointer.yaw) * ease;
    pointer.pitch += (pitch - pointer.pitch) * ease;
    pointer.strength += (strength - pointer.strength) * ease;
    if (Math.abs(yaw - pointer.yaw) > 0.002 || Math.abs(strength - pointer.strength) > 0.01) moving = true;

    const t = still ? 1 : (now - morphed) / MORPH;
    const morph = from + (shape - from) * easeInOut(t);
    if (t < 1) moving = true;
    burst *= Math.exp(-step / 380);
    if (burst > 0.002) moving = true;
    const w = (now - waveAt) / WAVE;
    const wave = still || w > 1 ? -1 : easeOut(w);
    if (wave >= 0) moving = true;

    const calm = new Float32Array(MAX_CALM * 4);
    layout.calm.slice(0, MAX_CALM).forEach((box, i) => calm.set([box.left, box.top, box.right, box.bottom], i * 4));
    const sym = layout.symbol;

    gl.clearColor(ground[0], ground[1], ground[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.size, width, height);
    gl.uniform1f(u.density, canvas.width / width);
    gl.uniform1f(u.time, clock);
    gl.uniform3f(u.symbol, sym?.x ?? 0, sym?.y ?? 0, sym ? sym.height / FILL : 1);
    gl.uniform1f(u.morph, morph);
    gl.uniform1f(u.burst, burst);
    gl.uniform2f(u.turn, pointer.yaw, pointer.pitch);
    gl.uniform3f(u.lamp, pointer.x, pointer.y, pointer.strength);
    gl.uniform4fv(u.calm, calm);
    gl.uniform1i(u.calmCount, Math.min(MAX_CALM, layout.calm.length));
    gl.uniform1f(u.taper, layout.taper);
    gl.uniform1f(u.horizon, layout.horizon);
    gl.uniform1f(u.rise, rise);
    gl.uniform1f(u.wave, wave);

    gl.uniform1f(u.mode, 1);
    gl.bindVertexArray(terrain.vao);
    gl.drawArrays(gl.POINTS, 0, terrain.count);
    if (figure && sym) {
      gl.uniform1f(u.mode, 0);
      gl.bindVertexArray(figure.vao);
      gl.drawArrays(gl.POINTS, 0, figure.count);
    }
    gl.bindVertexArray(null);
    return moving;
  };

  const tick = (now: number) => {
    frame = 0;
    const step = Math.min(64, now - (last || now - 16));
    last = now;
    if (!still) clock += step / 1000;
    // Slow frames: draw fewer pixels. Easy frames for four seconds: draw more again.
    pace += (step - pace) * 0.05;
    slow = pace > 40 ? slow + 1 : 0;
    if (slow > 60 && quality > 0.55) {
      quality *= 0.8;
      slow = 0;
      fit();
    }
    fast = pace < 20 ? fast + 1 : 0;
    if (fast > 240 && quality < 1 && raised < 2) {
      quality = Math.min(1, quality / 0.8);
      fast = 0;
      raised++;
      fit();
    }
    const moving = draw(now, step);
    if (!still || moving) wake();
    else last = 0;
  };
  const wake = () => {
    if (!gone && !frame && onScreen) frame = requestAnimationFrame(tick);
  };

  const watcher = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) {
      seen = true;
      wake();
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    }
  });
  watcher.observe(canvas);

  const onLost = (event: Event) => {
    event.preventDefault();
    options.onLost();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  const sendWave = () => {
    if (still) return;
    waveAt = performance.now();
  };
  const change = (to: number) => {
    if (to === shape) return;
    const now = performance.now();
    // Start from wherever the last change had got to.
    const t = (now - morphed) / MORPH;
    from = t < 1 ? from + (shape - from) * easeInOut(t) : shape;
    shape = to;
    morphed = still ? -1e5 : now;
    wake();
  };

  return {
    setLayout(next) {
      if (gone) return;
      layout = next;
      fit();
      draw(performance.now(), 16);
      wake();
    },
    morph() {
      sendWave();
      change(shape === 0 ? 1 : 0);
    },
    ripple(_from, strength = 1) {
      sendWave();
      if (!still) burst = Math.min(1, burst + 0.15 * strength);
      wake();
    },
    point(next) {
      if (still) return;
      if (next && !target) Object.assign(pointer, { x: next.x, y: next.y });
      target = next;
      wake();
    },
    tilt(amount) {
      if (still) return;
      lean = Math.min(1, Math.max(0, amount)) * 0.8;
      wake();
    },
    setStill(value) {
      if (value === still) return;
      still = value;
      if (still) {
        burst = 0;
        target = null;
        Object.assign(pointer, { strength: 0, yaw: 0, pitch: 0 });
        from = shape;
      }
      last = 0;
      draw(performance.now(), 16);
      wake();
    },
    destroy() {
      gone = true;
      cancelAnimationFrame(frame);
      watcher.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      for (const c of [terrain, figure]) {
        if (!c) continue;
        c.buffers.forEach((buffer) => gl.deleteBuffer(buffer));
        gl.deleteVertexArray(c.vao);
      }
      gl.deleteProgram(program);
    },
  };
}
