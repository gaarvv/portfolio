/**
 * The hero's line field: fine parallel lines, like the engraving on banknotes
 * and cheques, with a symbol standing out of them in relief.
 *
 * There are no 3D shapes here. One fragment shader draws every line, and a
 * height map bends them:
 *
 * 1. The symbol's outline is filled and blurred into a height map.
 * 2. Each pixel asks "how high is the surface here?" and shifts its line by
 *    that much, so lines climb over the symbol.
 * 3. The slope sets the line's thickness: thick on one side, thin on the
 *    other. That is how engravers shade, and it is what makes it look solid.
 *
 * Rings of extra height travel through the field when a request is sent. It
 * draws only while something is moving, then stops.
 */
import { ONE, RUPEE, type Glyph } from "@/lib/glyphs";

/** Everything is in CSS pixels, measured from the canvas's top left corner. */
export type Point = { x: number; y: number };
export type EngravingLayout = {
  width: number;
  height: number;
  /** Centre of the symbol, and the height it is drawn at. */
  symbol: Point & { height: number };
  /** The area the text sits on. Lines thin out to nothing before they reach it. */
  clear: { left: number; top: number; right: number; bottom: number };
  /** How far from that area the lines take to reach full strength. */
  taper: number;
  /** Lines fade in below this y, so they don't run through the header. */
  top: number;
  /** Distance between two lines. */
  pitch: number;
};

/** Colours as #rrggbb or #rgb. */
export type EngravingInks = {
  lineNear: string;
  lineFar: string;
  /** The symbol's metal: shadow, body, highlight. */
  foil: [string, string, string];
};

export type Engraving = {
  setLayout: (layout: EngravingLayout) => void;
  /** A request that got through: its ring crosses the symbol and turns ₹ into 1. */
  pay: (from: Point) => void;
  /** A request that was turned away: its ring dies at the symbol's edge. */
  refuse: (from: Point, strength?: number) => void;
  /** Back to ₹. */
  reset: (from: Point) => void;
  /** Lifts the lines around the pointer, or lets go of them with null. */
  point: (at: Point | null) => void;
  /** Tilts the light without a pointer. 0 is upright, 1 is a full screen of scrolling. */
  tilt: (amount: number) => void;
  destroy: () => void;
};

const MAP = 512;
/** Share of the height map the symbol fills, top to bottom. The rest is room for the blur. */
const FILL = 0.8;
const MAX_RINGS = 10;
const RING_SPEED = 1.15; // px per ms
const RING_LIFE = 1500; // ms
const FRONT_SPEED = 1.0; // px per ms, for the wave that swaps the symbol
const RISE = 1500; // ms, for the symbol to stand up on load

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
uniform float pitch;
uniform vec3 symbol;        // centre x, centre y, box size
uniform vec3 front;         // the swap wave: x, y, radius
uniform vec2 swap;          // symbol outside the wave, symbol inside it (0 is ₹, 1 is 1)
uniform vec4 rings[${MAX_RINGS}]; // x, y, radius, height (negative: blocked by the symbol)
uniform int ringCount;
uniform vec3 pointer;       // x, y, height
uniform vec4 clearArea;     // left, top, right, bottom
uniform float taper;
uniform float topEdge;
uniform float rise;
uniform vec2 light;
uniform float tilt;
uniform vec3 lineNear;       // lines close to the symbol
uniform vec3 lineFar;        // lines at the edges
uniform vec3 foil[3];        // the symbol's metal: shadow, body, highlight

vec2 reliefAt(vec2 p) {
  vec4 t = texture(relief, (p - symbol.xy) / symbol.z + 0.5);
  float inside = 1.0 - smoothstep(front.z - 110.0, front.z, distance(p, front.xy));
  return mix(t.rg, t.ba, mix(swap.x, swap.y, inside));
}

float heightAt(vec2 p) {
  float h = reliefAt(p).y * symbol.z * 0.075 * rise;
  // A slow swell, so the flat parts are never ruler-straight.
  h += 7.0 * sin(p.x / 210.0 + p.y / 330.0 + 0.6) + 5.0 * sin(p.x / 97.0 - p.y / 180.0);
  float d = distance(p, pointer.xy);
  h += pointer.z * exp(-d * d / 16000.0);
  float edge = smoothstep(0.30, 0.56, distance(p, symbol.xy) / symbol.z);
  for (int i = 0; i < ringCount; i++) {
    vec4 ring = rings[i];
    float away = distance(p, ring.xy) - ring.z;
    float bump = abs(ring.w) * exp(-away * away / 1500.0);
    h += ring.w < 0.0 ? bump * edge : bump;
  }
  return h;
}

// Coverage of a line of half-thickness w, where "at" counts lines.
float line(float at, float w) {
  float soft = fwidth(at) * 0.7;
  float d = 0.5 - abs(fract(at) - 0.5);
  return (1.0 - smoothstep(w - soft, w + soft, d)) * smoothstep(0.0, 0.03, w);
}

// Metal reflects its surroundings in bands. These slide across the symbol as
// the light tilts, which is what tells the eye it's foil and not flat ink.
vec3 foilAt(vec2 at, vec2 slope) {
  float band = 0.5 + 0.5 * cos(6.2832 * (at.x * 0.5 + at.y * 0.8 + dot(slope, vec2(0.22, -0.18)) + tilt * 0.8 + 0.06));
  band = band * band * (3.0 - 2.0 * band);
  return band < 0.5 ? mix(foil[0], foil[1], band * 2.0) : mix(foil[1], foil[2], band * 2.0 - 1.0);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * density - gl_FragCoord.y) / density;

  float h = heightAt(p);
  vec2 slope = vec2(heightAt(p + vec2(1.5, 0.0)) - h, heightAt(p + vec2(0.0, 1.5)) - h) / 1.5;
  float shade = dot(slope, light);
  float face = smoothstep(0.25, 0.75, reliefAt(p).x) * rise;

  // How much of the lines this pixel gets: none under the text, all of them away from it.
  vec2 q = max(clearArea.xy - p, p - clearArea.zw);
  float away = length(max(q, 0.0)) * (1.0 + 0.12 * sin(p.y / 70.0 + p.x / 160.0));
  float strength = smoothstep(0.0, taper, away) * smoothstep(topEdge - 40.0, topEdge + 50.0, p.y);

  // Past 0.5 neighbouring lines touch, so the brightest edges close up into solid metal.
  float weight = clamp(0.115 + face * 0.13 - shade * 0.62, 0.035, 0.6) * strength;
  float ink = line((p.y + h) / pitch, weight);

  // The field is lit around the symbol and falls away into the dark. The
  // symbol's lit edges catch the same light as its face.
  vec2 v = (p - symbol.xy) / symbol.z;
  vec3 field = mix(lineFar, lineNear, exp(-dot(v, v) * 2.6));
  field = mix(field, foil[2], clamp(-shade * 1.1 - 0.12, 0.0, 0.9) * smoothstep(0.62, 0.4, length(v)));
  color = vec4(mix(field, foilAt(v, slope), face) * ink, ink);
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
  return { mask: blur(alpha, 2), height: blur(alpha, 7) };
}

/** Reads #rrggbb and #rgb, because the build shortens #ffffff to #fff. */
const rgb = (hex: string) => {
  const digits = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  return [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16) / 255);
};
const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 4);

export function createEngraving(
  canvas: HTMLCanvasElement,
  options: { inks: EngravingInks; still: boolean; onLost: () => void },
): Engraving | null {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, powerPreference: "low-power" });
  const due = reliefOf(RUPEE);
  const paid = reliefOf(ONE);
  if (!gl || !due || !paid) return null;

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

  const texels = new Float32Array(MAP * MAP * 4);
  for (let i = 0; i < MAP * MAP; i++) {
    texels[i * 4] = due.mask[i];
    texels[i * 4 + 1] = due.height[i];
    texels[i * 4 + 2] = paid.mask[i];
    texels[i * 4 + 3] = paid.height[i];
  }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, MAP, MAP, 0, gl.RGBA, gl.FLOAT, texels);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    size: at("size"),
    density: at("density"),
    pitch: at("pitch"),
    symbol: at("symbol"),
    front: at("front"),
    swap: at("swap"),
    rings: at("rings"),
    ringCount: at("ringCount"),
    pointer: at("pointer"),
    clearArea: at("clearArea"),
    taper: at("taper"),
    topEdge: at("topEdge"),
    rise: at("rise"),
    light: at("light"),
    tilt: at("tilt"),
  };
  gl.uniform3fv(at("lineNear"), rgb(options.inks.lineNear));
  gl.uniform3fv(at("lineFar"), rgb(options.inks.lineFar));
  gl.uniform3fv(at("foil"), options.inks.foil.flatMap(rgb));

  let layout: EngravingLayout | null = null;
  let frame = 0;
  let last = 0;
  let begun = 0;
  let onScreen = true;
  let symbol = 0; // the one showing now: 0 is ₹, 1 is 1
  let front: Front | null = null;
  let rings: Ring[] = [];
  let target: Point | null = null;
  let lean = 0;
  const pointer = { x: 0, y: 0, height: 0, tilt: 0 };

  /** Draws one frame and says whether another is needed. */
  const draw = (now: number): boolean => {
    if (!layout) return false;
    const { width, height } = layout;
    const step = Math.min(64, now - (last || now));
    last = now;
    let moving = false;

    if (!begun) begun = now;
    const rise = options.still ? 1 : easeOut((now - begun) / RISE);
    if (rise < 1) moving = true;

    // The pointer's bump trails behind it, and sinks when it leaves.
    const ease = 1 - Math.exp(-step / 110);
    if (target) {
      if (pointer.height < 0.5) Object.assign(pointer, { x: target.x, y: target.y });
      pointer.x += (target.x - pointer.x) * ease;
      pointer.y += (target.y - pointer.y) * ease;
    }
    const lift = target ? 20 : 0;
    const tilt = target ? target.x / width - 0.5 : lean;
    pointer.height += (lift - pointer.height) * ease;
    pointer.tilt += (tilt - pointer.tilt) * ease;
    if (
      Math.abs(lift - pointer.height) > 0.05 ||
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

    // Moving the pointer sideways tilts the light, like a note held up to a lamp.
    const angle = -2.42 + pointer.tilt * 0.9;

    gl.uniform2f(u.size, width, height);
    gl.uniform1f(u.density, canvas.width / width);
    gl.uniform1f(u.pitch, layout.pitch);
    gl.uniform3f(u.symbol, layout.symbol.x, layout.symbol.y, layout.symbol.height / FILL);
    gl.uniform3f(u.front, origin.x, origin.y, radius);
    gl.uniform2f(u.swap, before, after);
    gl.uniform4fv(u.rings, packed);
    gl.uniform1i(u.ringCount, live.length);
    gl.uniform3f(u.pointer, pointer.x, pointer.y, pointer.height);
    gl.uniform4f(u.clearArea, layout.clear.left, layout.clear.top, layout.clear.right, layout.clear.bottom);
    gl.uniform1f(u.taper, layout.taper);
    gl.uniform1f(u.topEdge, layout.top);
    gl.uniform1f(u.rise, rise);
    gl.uniform2f(u.light, Math.cos(angle), Math.sin(angle));
    // The light also sweeps across once, while the symbol stands up.
    gl.uniform1f(u.tilt, pointer.tilt - (1 - rise) * 0.7);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return moving;
  };

  const tick = (now: number) => {
    frame = 0;
    if (draw(now)) wake();
    else last = 0;
  };
  const wake = () => {
    if (!frame && onScreen) frame = requestAnimationFrame(tick);
  };

  const watcher = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) wake();
  });
  watcher.observe(canvas);

  const onLost = (event: Event) => {
    event.preventDefault();
    options.onLost();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  const addRing = (from: Point, height: number, blocked: boolean, delay = 0) => {
    if (options.still) return;
    rings.push({ x: from.x, y: from.y, height, blocked, born: performance.now() + delay });
  };
  const change = (from: Point, to: number) => {
    if (options.still) symbol = to;
    else front = { x: from.x, y: from.y, born: performance.now(), from: symbol, to };
    symbol = to;
    wake();
  };

  return {
    setLayout(next) {
      layout = next;
      // Sharp on phones and laptops, but never more than about 4 million pixels.
      const density = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (next.width * next.height)));
      canvas.width = Math.round(next.width * density);
      canvas.height = Math.round(next.height * density);
      gl.viewport(0, 0, canvas.width, canvas.height);
      // Resizing clears the canvas, so draw at once rather than on the next frame.
      if (draw(performance.now())) wake();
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
    point(next) {
      if (options.still) return;
      target = next;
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
      canvas.removeEventListener("webglcontextlost", onLost);
    },
  };
}
