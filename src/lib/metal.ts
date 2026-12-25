/**
 * Liquid metal: the surface behind the page's dark sections.
 *
 * One fragment shader and no 3D library. Every pixel asks how high a slowly
 * moving surface is at that point, and is then lit as if that surface were
 * polished metal in a dark studio:
 *
 * 1. The height is a few slow waves, each bent by the one before, so the
 *    ridges curl like poured mercury instead of running straight. In the hero
 *    a symbol stands out of it, with engraved lines around it, like the lines
 *    on a banknote.
 * 2. The slope gives the surface's normal, and the normal says which part of
 *    the studio the pixel reflects: two long soft boxes and a little light from
 *    above. Metal is nothing but its reflections, which is why this reads as
 *    chrome and not as grey paint.
 * 3. Where the surface turns away from the viewer it picks up a faint pearl
 *    tint, the way nacre does.
 *
 * Under text the metal goes dark, so the words stay easy to read. Requests in
 * the hero's demo send ripples across it, and the pointer pushes a dent
 * through it. With reduced motion it draws one still frame.
 */
import { ONE, RUPEE, type Glyph } from "@/lib/glyphs";

/** Everything is in CSS pixels, measured from the canvas's top left corner. */
export type Point = { x: number; y: number };
export type Box = { left: number; top: number; right: number; bottom: number };

export type MetalLayout = {
  width: number;
  height: number;
  /** Centre of the symbol, and the height it is drawn at. Only the hero has one. */
  symbol?: Point & { height: number };
  /** Where text sits. The metal darkens under it, and the lines stop before it. */
  calm: Box[];
  /** How far from the text the metal takes to reach full strength. */
  taper: number;
  /** Lines fade in below this y, so they don't run through the header. */
  top: number;
  /** Distance between two engraved lines. */
  pitch: number;
};

/** Colours as #rrggbb or #rgb. */
export type MetalInks = {
  ground: string;
  lineNear: string;
  lineFar: string;
  /** The metal, from dark to light: shadow, body, highlight. */
  foil: [string, string, string];
};

export type Metal = {
  setLayout: (layout: MetalLayout) => void;
  /** A request that got through: its ripple crosses the symbol and turns ₹ into 1. */
  pay: (from: Point) => void;
  /** A request that was turned away: its ripple dies at the symbol's edge. */
  refuse: (from: Point, strength?: number) => void;
  /** Back to ₹. */
  reset: (from: Point) => void;
  /** A ripple with no meaning, from a tap. */
  ripple: (from: Point, strength?: number) => void;
  /** Pushes a dent through the metal at the pointer, or lets go with null. */
  point: (at: Point | null) => void;
  /** Turns the light without a pointer. 0 is upright, 1 is a full screen of scrolling. */
  tilt: (amount: number) => void;
  destroy: () => void;
};

const MAP = 512;
/** Share of the height map the symbol fills, top to bottom. The rest is room for the blur. */
const FILL = 0.8;
const MAX_RINGS = 16;
const MAX_CALM = 4;
const RING_SPEED = 1.15; // px per ms
const RING_LIFE = 1700; // ms
const FRONT_SPEED = 1.0; // px per ms, for the wave that swaps the symbol
const RISE = 1500; // ms, for the symbol to stand up on load
/** Where the flow's clock starts. Any value works; this one opens on a good frame. */
const START = 37;
/** At most this many pixels a frame, so big screens don't overwork the GPU. */
const BUDGET = 3.2e6;

type Ring = Point & { born: number; height: number; blocked: boolean };
type Front = Point & { born: number; from: number; to: number };

const VERTEX = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;
out vec4 color;

uniform sampler2D relief;   // r, g: ₹ mask and height. b, a: the same for 1.
uniform vec2 size;
uniform float density;
uniform float time;         // the flow's clock, in seconds
uniform float drift;        // moves the flow slower than the page, for depth
uniform float hasSymbol;
uniform float pitch;
uniform vec3 symbol;        // centre x, centre y, box size
uniform vec3 front;         // the swap wave: x, y, radius
uniform vec2 swap;          // symbol outside the wave, symbol inside it (0 is ₹, 1 is 1)
uniform vec4 rings[${MAX_RINGS}]; // x, y, radius, height (negative: blocked by the symbol)
uniform int ringCount;
uniform vec3 pointer;       // x, y, depth
uniform vec4 calm[${MAX_CALM}];   // left, top, right, bottom
uniform int calmCount;
uniform float taper;
uniform float topEdge;
uniform float rise;
uniform float turn;         // how far the studio's lights have turned
uniform vec2 light;         // where the engraver's light comes from
uniform float exposure;
uniform float lines;        // strength of the engraved lines, 0 to 1
uniform vec3 ground;
uniform vec3 lineNear;      // lines close to the symbol
uniform vec3 lineFar;       // lines at the edges
uniform vec3 foil[3];       // the metal: shadow, body, highlight

float sq(float x) { return x * x; }

vec2 reliefAt(vec2 p) {
  if (hasSymbol < 0.5) return vec2(0.0);
  vec4 t = texture(relief, (p - symbol.xy) / symbol.z + 0.5);
  float inside = 1.0 - smoothstep(front.z - 110.0, front.z, distance(p, front.xy));
  return mix(t.rg, t.ba, mix(swap.x, swap.y, inside));
}

// The slow swell of the liquid. Each wave is bent by the one before, so the
// ridges curl instead of running straight.
float flowAt(vec2 p) {
  vec2 q = (p + vec2(0.0, drift)) / 430.0;
  float t = time;
  q += 0.45 * vec2(sin(q.y * 1.4 + t * 0.23), cos(q.x * 1.2 - t * 0.19));
  q += 0.25 * vec2(sin(q.y * 2.6 - t * 0.15 + 1.7), cos(q.x * 2.2 + t * 0.21 + 0.6));
  return 0.62 * sin(q.x * 1.7 + q.y * 0.8 + t * 0.13) + 0.38 * sin(q.y * 2.1 - q.x * 0.9 - t * 0.11 + 2.1);
}

// x: the symbol standing out of the surface. y: the liquid, with the
// pointer's dent and the ripples in it.
vec2 heightsAt(vec2 p) {
  vec2 relief = reliefAt(p);
  float solid = relief.y * symbol.z * 0.075 * rise;
  // The symbol is solid, so the swell barely moves its face. Ripples still cross it.
  float h = 32.0 * flowAt(p) * (1.0 - 0.75 * smoothstep(0.25, 0.75, relief.x) * rise);
  h -= pointer.z * exp(-sq(distance(p, pointer.xy)) / 7000.0);
  float edge = hasSymbol > 0.5 ? smoothstep(0.30, 0.56, distance(p, symbol.xy) / symbol.z) : 1.0;
  for (int i = 0; i < ringCount; i++) {
    vec4 ring = rings[i];
    float away = distance(p, ring.xy) - ring.z;
    // A ripple, not a bump: a crest, and a trough behind it.
    float wave = exp(-away * away / 900.0) - 0.6 * exp(-sq(away + 46.0) / 1300.0);
    float bump = abs(ring.w) * wave;
    h += ring.w < 0.0 ? bump * edge : bump;
  }
  return vec2(solid, h);
}

// Coverage of a line of half-thickness w, where "at" counts lines.
float line(float at, float w) {
  float soft = fwidth(at) * 0.7;
  float d = 0.5 - abs(fract(at) - 0.5);
  return (1.0 - smoothstep(w - soft, w + soft, d)) * smoothstep(0.0, 0.03, w);
}

// A dark studio, seen in the metal: a long soft box, a thin strip light, a
// broad glow overhead, and a black floor for rays that dive back in.
float studio(vec3 r) {
  float c = cos(turn), s = sin(turn);
  vec2 d = mat2(c, -s, s, c) * r.xy;
  float key = exp(-sq((d.x * 0.8 + d.y * 0.6 - 0.36) / 0.12));
  float strip = 0.7 * exp(-sq((d.y * 0.92 - d.x * 0.4 + 0.5) / 0.06));
  float glow = 0.5 * exp(-dot(d - vec2(0.12, -0.2), d - vec2(0.12, -0.2)) / 0.14);
  float room = 0.03 + 0.04 * smoothstep(-0.4, 0.9, -d.y);
  return (room + glow + key + strip) * smoothstep(-0.4, 0.2, r.z);
}

// Brightness to metal: black, then the three foil greys.
vec3 metalAt(float v) {
  vec3 c = mix(ground, foil[0], smoothstep(0.02, 0.3, v));
  c = mix(c, foil[1], smoothstep(0.26, 0.72, v));
  return mix(c, foil[2], smoothstep(0.68, 1.15, v));
}

// Nacre: a faint drift between warm and cool as the surface turns. The
// channels are only slightly out of step, so it never becomes a rainbow.
vec3 pearl(float phase) {
  return 0.5 + 0.5 * cos(6.2832 * (phase + vec3(0.0, 0.08, 0.17)));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * density - gl_FragCoord.y) / density;

  vec2 here = heightsAt(p);
  vec2 dx = (heightsAt(p + vec2(1.5, 0.0)) - here) / 1.5;
  vec2 dy = (heightsAt(p + vec2(0.0, 1.5)) - here) / 1.5;
  float h = here.x + here.y;
  vec2 slope = vec2(dx.x + dx.y, dy.x + dy.y);
  // For the light, the symbol's walls count for less than they are: at full
  // steepness they would reflect nothing but the black floor.
  vec3 n = normalize(vec3(-vec2(dx.x * 0.3 + dx.y, dy.x * 0.3 + dy.y) * 3.2, 1.0));
  // The viewer looks straight down, so the reflected ray is quick to find.
  vec3 r = vec3(2.0 * n.z * n.xy, 2.0 * n.z * n.z - 1.0);
  float glint = studio(r);

  float face = hasSymbol > 0.5 ? smoothstep(0.25, 0.75, reliefAt(p).x) * rise : 0.0;

  // How far this pixel is from the nearest text, with a slow wobble so the
  // dark areas around the words don't look like boxes.
  float away = 1e5;
  for (int i = 0; i < calmCount; i++) {
    vec2 q = max(calm[i].xy - p, p - calm[i].zw);
    away = min(away, length(max(q, 0.0)));
  }
  away *= 1.0 + 0.12 * sin(p.y / 70.0 + p.x / 160.0);
  float open = smoothstep(0.0, taper, away);

  // The pool is black chrome; the symbol is polished silver.
  float pool = hasSymbol > 0.5 ? 0.36 : 0.62;
  float v = glint * mix(pool, 1.75, face) * mix(0.2, 1.0, open) * exposure;
  vec3 col = metalAt(v);

  float film = (1.0 - n.z) * 2.6 + 0.12 * sin(p.x / 310.0 + p.y / 520.0 + time * 0.1) + turn * 0.25;
  col = mix(col, col * (0.84 + 0.32 * pearl(film)), 0.6 * smoothstep(0.08, 0.55, v));

  if (lines > 0.0) {
    // Engraved lines, thick where the slope faces away from the light. That
    // is how engravers shade.
    float shade = dot(slope, light);
    float strength = open * smoothstep(topEdge - 40.0, topEdge + 50.0, p.y) * (1.0 - face) * lines;
    float weight = clamp(0.1 - shade * 0.55, 0.03, 0.55) * strength;
    float ink = line((p.y + h) / pitch, weight);
    vec2 w = (p - symbol.xy) / symbol.z;
    float near = hasSymbol > 0.5 ? exp(-dot(w, w) * 2.6) : 0.4;
    vec3 thread = mix(lineFar, lineNear, near) * (0.55 + 1.3 * glint);
    col = mix(col, thread, ink * 0.9);
  }

  // The edges fall into the dark, and a little noise keeps the gradients from banding.
  vec2 u = p / size - 0.5;
  col *= 1.0 - 0.45 * smoothstep(0.38, 0.9, length(u * vec2(1.0, 0.8)));
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 170.0;
  color = vec4(max(col, ground), 1.0);
}`;

/** Three box blurs in a row are close enough to a Gaussian, and fast. */
function blur(src: Float32Array, radius: number): Float32Array {
  let from = src;
  let to: Float32Array = new Float32Array(src.length);
  const span = 2 * radius + 1;
  const clamp = (v: number) => (v < 0 ? 0 : v >= MAP ? MAP - 1 : v);
  for (let pass = 0; pass < 6; pass++) {
    // Even passes run along rows, odd passes along columns.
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

/** A symbol as two maps: a sharp one that says where it is, and a soft one that says how high. */
function reliefOf(glyph: Glyph): { mask: Float32Array; height: Float32Array } | null {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = MAP;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  const [x0, y0, x1, y1] = glyph.bounds;
  const k = (MAP * FILL) / (y1 - y0);
  ctx.setTransform(k, 0, 0, -k, MAP / 2 - (k * (x0 + x1)) / 2, MAP / 2 + (k * (y0 + y1)) / 2);
  ctx.fill(new Path2D(glyph.path));
  const pixels = ctx.getImageData(0, 0, MAP, MAP).data;
  const alpha = new Float32Array(MAP * MAP);
  for (let i = 0; i < alpha.length; i++) alpha[i] = pixels[i * 4 + 3] / 255;
  return { mask: blur(alpha, 2), height: blur(alpha, 5) };
}

/** Reads #rrggbb and #rgb, because the build shortens #ffffff to #fff. */
const rgb = (hex: string) => {
  const digits = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  return [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16) / 255);
};
const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 4);

export function createMetal(
  canvas: HTMLCanvasElement,
  options: {
    inks: MetalInks;
    /** Reduced motion: one still frame, no ripples. */
    still: boolean;
    /** 1 is full brightness. Lower it where the metal sits behind a lot of text. */
    exposure: number;
    /** Whether this surface carries the symbol. */
    symbol: boolean;
    /** Strength of the engraved lines, 0 to 1. */
    lines: number;
    onLost: () => void;
  },
): Metal | null {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;
  const due = options.symbol ? reliefOf(RUPEE) : null;
  const paid = options.symbol ? reliefOf(ONE) : null;
  if (options.symbol && (!due || !paid)) return null;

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
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // One triangle that covers the whole canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  // The plain pool still needs something bound to the sampler: one empty texel.
  const side = due && paid ? MAP : 1;
  const texels = new Float32Array(side * side * 4);
  if (due && paid)
    for (let i = 0; i < MAP * MAP; i++) {
      texels[i * 4] = due.mask[i];
      texels[i * 4 + 1] = due.height[i];
      texels[i * 4 + 2] = paid.mask[i];
      texels[i * 4 + 3] = paid.height[i];
    }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, side, side, 0, gl.RGBA, gl.FLOAT, texels);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    size: at("size"),
    density: at("density"),
    time: at("time"),
    drift: at("drift"),
    hasSymbol: at("hasSymbol"),
    pitch: at("pitch"),
    symbol: at("symbol"),
    front: at("front"),
    swap: at("swap"),
    rings: at("rings"),
    ringCount: at("ringCount"),
    pointer: at("pointer"),
    calm: at("calm"),
    calmCount: at("calmCount"),
    taper: at("taper"),
    topEdge: at("topEdge"),
    rise: at("rise"),
    turn: at("turn"),
    light: at("light"),
    exposure: at("exposure"),
  };
  gl.uniform3fv(at("ground"), rgb(options.inks.ground));
  gl.uniform3fv(at("lineNear"), rgb(options.inks.lineNear));
  gl.uniform3fv(at("lineFar"), rgb(options.inks.lineFar));
  gl.uniform3fv(at("foil"), options.inks.foil.flatMap(rgb));
  gl.uniform1f(u.hasSymbol, options.symbol ? 1 : 0);
  gl.uniform1f(u.exposure, options.exposure);
  gl.uniform1f(at("lines"), options.lines);

  let layout: MetalLayout | null = null;
  let frame = 0;
  let last = 0;
  let begun = 0;
  let onScreen = true;
  let clock = START;
  /** Extra flow speed, stirred up by scrolling. It settles back to 0. */
  let stir = 0;
  /** When the visitor last scrolled or moved the pointer. */
  let touched = performance.now();
  let skip = false;
  /** Drops below 1 if the device can't keep up, to draw fewer pixels. */
  let quality = 1;
  let slow = 0;
  let pace = 16;
  let symbol = 0; // the one showing now: 0 is ₹, 1 is 1
  let front: Front | null = null;
  let rings: Ring[] = [];
  let target: Point | null = null;
  let lastRipple: Point | null = null;
  let lean = 0;
  const pointer = { x: 0, y: 0, depth: 0, tilt: 0 };

  const fit = () => {
    if (!layout) return;
    const { width, height } = layout;
    const density = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(BUDGET / (width * height))) * quality;
    canvas.width = Math.max(1, Math.round(width * density));
    canvas.height = Math.max(1, Math.round(height * density));
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  /** Draws one frame and says whether anything besides the flow is still moving. */
  const draw = (now: number, step: number): boolean => {
    if (!layout) return false;
    const { width, height } = layout;
    let moving = false;

    if (!begun) begun = now;
    const rise = options.still || !options.symbol ? 1 : easeOut((now - begun) / RISE);
    if (rise < 1) moving = true;

    // The pointer's dent trails behind it, and fills back in when it leaves.
    const ease = 1 - Math.exp(-step / 110);
    if (target) {
      if (pointer.depth < 0.5) Object.assign(pointer, { x: target.x, y: target.y });
      pointer.x += (target.x - pointer.x) * ease;
      pointer.y += (target.y - pointer.y) * ease;
    }
    const depth = target ? 16 : 0;
    const tilt = target ? target.x / width - 0.5 : lean;
    pointer.depth += (depth - pointer.depth) * ease;
    pointer.tilt += (tilt - pointer.tilt) * ease;
    if (
      Math.abs(depth - pointer.depth) > 0.05 ||
      Math.abs(tilt - pointer.tilt) > 0.002 ||
      (target && Math.hypot(target.x - pointer.x, target.y - pointer.y) > 0.3)
    )
      moving = true;

    rings = rings.filter((ring) => now - ring.born < RING_LIFE);
    const live = rings.filter((ring) => now >= ring.born).slice(-MAX_RINGS);
    const packed = new Float32Array(MAX_RINGS * 4);
    live.forEach((ring, i) => {
      const age = now - ring.born;
      const fade = Math.pow(1 - age / RING_LIFE, 1.5);
      packed.set([ring.x, ring.y, age * RING_SPEED, ring.height * fade * (ring.blocked ? -1 : 1)], i * 4);
    });
    if (rings.length) moving = true;

    let radius = 1e5;
    let before = symbol;
    let after = symbol;
    let origin: Point = { x: 0, y: 0 };
    if (front) {
      origin = front;
      before = front.from;
      after = front.to;
      radius = Math.max(0, now - front.born) * FRONT_SPEED;
      if (radius > Math.hypot(width, height) + 200) front = null;
      else moving = true;
    }

    const calm = new Float32Array(MAX_CALM * 4);
    layout.calm.slice(0, MAX_CALM).forEach((box, i) => calm.set([box.left, box.top, box.right, box.bottom], i * 4));

    // Moving the pointer sideways turns the lights, like a coin turned under a lamp.
    const angle = -2.42 + pointer.tilt * 0.9;
    // The flow moves at a third of the page's speed, so it seems to lie deeper.
    const drift = options.still ? 0 : canvas.getBoundingClientRect().top * 0.65;
    const sym = layout.symbol;

    gl.uniform2f(u.size, width, height);
    gl.uniform1f(u.density, canvas.width / width);
    gl.uniform1f(u.time, clock);
    gl.uniform1f(u.drift, drift);
    gl.uniform1f(u.pitch, layout.pitch);
    gl.uniform3f(u.symbol, sym?.x ?? 0, sym?.y ?? 0, sym ? sym.height / FILL : 1);
    gl.uniform3f(u.front, origin.x, origin.y, radius);
    gl.uniform2f(u.swap, before, after);
    gl.uniform4fv(u.rings, packed);
    gl.uniform1i(u.ringCount, live.length);
    gl.uniform3f(u.pointer, pointer.x, pointer.y, pointer.depth);
    gl.uniform4fv(u.calm, calm);
    gl.uniform1i(u.calmCount, Math.min(MAX_CALM, layout.calm.length));
    gl.uniform1f(u.taper, layout.taper);
    gl.uniform1f(u.topEdge, layout.top);
    gl.uniform1f(u.rise, rise);
    // The lights also sweep across once, while the symbol stands up.
    gl.uniform1f(u.turn, pointer.tilt * 0.9 - (1 - rise) * 0.7);
    gl.uniform2f(u.light, Math.cos(angle), Math.sin(angle));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return moving;
  };

  const tick = (now: number) => {
    frame = 0;
    const step = Math.min(64, now - (last || now - 16));
    last = now;
    if (!options.still) {
      clock += (step / 1000) * (1 + stir);
      stir *= Math.exp(-step / 450);
    }
    // If frames keep arriving late, draw fewer pixels. Below about 25 a second
    // counts as late: phones saving battery hold 30, and that's fine. Resizing
    // clears the canvas, so it happens before this frame is drawn, not after.
    pace += (step - pace) * 0.05;
    slow = pace > 40 ? slow + 1 : 0;
    if (slow > 60 && quality > 0.55) {
      quality *= 0.8;
      slow = 0;
      fit();
      // So the toggle below lands on a drawn frame.
      skip = true;
    }

    // After a while with nobody around, the flow carries on at half the frame rate.
    skip = !skip;
    const idle = now - touched > 15000;
    const moving = idle && skip && !front && !rings.length ? true : draw(now, step);

    if (!options.still || moving) wake();
    else last = 0;
  };
  const wake = () => {
    if (!frame && onScreen) frame = requestAnimationFrame(tick);
  };

  const watcher = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) wake();
    else {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    }
  });
  watcher.observe(canvas);

  // Scrolling stirs the metal: the faster you go, the faster it flows.
  let scrolled = { y: window.scrollY, at: performance.now() };
  const onScroll = () => {
    const now = performance.now();
    const speed = (Math.abs(window.scrollY - scrolled.y) / Math.max(8, now - scrolled.at)) * 1000;
    scrolled = { y: window.scrollY, at: now };
    stir = Math.max(stir, Math.min(5, speed / 450));
    touched = now;
  };
  if (!options.still) window.addEventListener("scroll", onScroll, { passive: true });

  const onLost = (event: Event) => {
    event.preventDefault();
    options.onLost();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  const addRing = (from: Point, height: number, blocked: boolean, delay = 0) => {
    if (options.still) return;
    rings.push({ x: from.x, y: from.y, height, blocked, born: performance.now() + delay });
    touched = performance.now();
  };
  const change = (from: Point, to: number) => {
    if (!options.still) front = { x: from.x, y: from.y, born: performance.now(), from: symbol, to };
    symbol = to;
    wake();
  };

  return {
    setLayout(next) {
      layout = next;
      fit();
      // Resizing clears the canvas, so draw at once rather than on the next frame.
      draw(performance.now(), 16);
      wake();
    },
    pay(from) {
      addRing(from, 26, false);
      change(from, 1);
    },
    refuse(from, strength = 1) {
      addRing(from, 20 * strength, true);
      wake();
    },
    reset(from) {
      addRing(from, 14, false);
      change(from, 0);
    },
    ripple(from, strength = 1) {
      addRing(from, 16 * strength, false);
      wake();
    },
    point(next) {
      if (options.still) return;
      // A fast pointer leaves small ripples in its wake.
      if (next && (!lastRipple || Math.hypot(next.x - lastRipple.x, next.y - lastRipple.y) > 140)) {
        if (lastRipple) addRing(next, 6, false);
        lastRipple = next;
      }
      if (!next) lastRipple = null;
      target = next;
      touched = performance.now();
      wake();
    },
    tilt(amount) {
      if (options.still) return;
      lean = Math.min(1, Math.max(0, amount)) * 0.8;
      wake();
    },
    destroy() {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      window.removeEventListener("scroll", onScroll);
      canvas.removeEventListener("webglcontextlost", onLost);
    },
  };
}
