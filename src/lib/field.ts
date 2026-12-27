/**
 * The terrain: the 3D scene behind the page's dark sections, in raw WebGL2.
 *
 * A grid of glowing particles seen in perspective, a landscape of data that
 * slowly rolls towards the viewer, drawn with additive light. The ground
 * brightens near the pointer, and a click sends a wave across it into the
 * distance.
 *
 * Every particle is placed by the vertex shader, so the CPU only keeps time.
 * Under text the light dims, so the words stay easy to read. With reduced
 * motion, or once paused, it draws one still frame. The shader compiles in
 * the background where the browser can, and the terrain rises in once it's
 * ready, so building it never holds up the page.
 */
/** Everything is in CSS pixels, measured from the canvas's top left corner. */
export type Point = { x: number; y: number };
export type Box = { left: number; top: number; right: number; bottom: number };

export type FieldLayout = {
  width: number;
  height: number;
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
  /** A wave across the terrain, from a tap. */
  ripple: (from: Point, strength?: number) => void;
  /** Lights the ground near the pointer, or lets go with null. */
  point: (at: Point | null) => void;
  /** Pauses on the current frame, or lets it move again. */
  setStill: (still: boolean) => void;
  destroy: () => void;
};

const MAX_CALM = 4;
const WAVE = 2400; // ms, for a wave to cross the terrain
const RISE = 1800; // ms, for the terrain to fade in once it's first seen
const START = 37;
/** At most this many pixels a frame. */
const BUDGET = 3.2e6;

const VERTEX = `#version 300 es
precision highp float;
in vec2 a;               // the particle's column and row, 0 to 1
uniform vec2 size;
uniform float density;
uniform float time;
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
  vec2 s = vec2(W * 0.5 + X * F / Z, horizon * H + (camera - y) * F / Z);
  float px = clamp(4.6 * F / Z, 0.8, 6.0);
  float lens = lamp.z * exp(-sq(distance(s, lamp.xy)) / 16000.0);
  float fog = smoothstep(5.0 * H, 1.4 * H, Z) * smoothstep(0.75 * H, 1.05 * H, Z);
  tone = clamp(0.18 + 0.55 * land + 0.9 * crest + 0.5 * lens, 0.0, 1.0);
  glow = fog * (0.5 + 1.1 * smoothstep(0.0, 1.0, land) + 2.0 * crest + 1.4 * lens) * openAt(s) * clamp(rise * 1.5, 0.0, 1.0);
  // Far particles are smaller than a pixel: keep them a pixel, but dimmer.
  glow *= min(1.0, 4.6 * F / Z) * exposure;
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

/** Reads #rrggbb and #rgb, because the build shortens #ffffff to #fff. */
const rgb = (hex: string) => {
  const digits = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  return [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16) / 255);
};
const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

export function createField(
  canvas: HTMLCanvasElement,
  options: {
    inks: FieldInks;
    /** Paused, for reduced motion or by choice: one still frame. See `setStill`. */
    still: boolean;
    /** 1 is full brightness. Lower it where the scene sits behind a lot of text. */
    exposure: number;
    onLost: () => void;
  },
): Field | null {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
    // Not where the browser would draw it in software, on the processor: it would be slow there.
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;

  const small = Math.min(window.innerWidth, window.innerHeight) < 700;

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
  // The grid's attribute always sits at 0, so nothing has to wait for the link to find it.
  gl.bindAttribLocation(program, 0, "a");
  gl.linkProgram(program);
  const parallel = gl.getExtension("KHR_parallel_shader_compile");

  // The grid: a column and a row for each particle, each column nudged a little so the rows don't shimmer.
  const columns = small ? 300 : 560;
  const rows = small ? 100 : 150;
  const count = columns * rows;
  const grid = new Float32Array(count * 2);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < columns; i++) {
      const n = (j * columns + i) * 2;
      grid[n] = (i + 0.5 + (Math.random() - 0.5) * 0.3) / columns;
      grid[n + 1] = (j + 0.5) / rows;
    }
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, grid, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  const names = ["size", "density", "time", "lamp", "calm", "calmCount", "taper", "horizon", "rise", "wave"] as const;
  type Uniforms = Record<(typeof names)[number], WebGLUniformLocation | null>;
  let uniforms: Uniforms | null = null;
  /** Set if the program failed to link: the scene gives up, as if the context were lost. */
  let broken = false;
  /** The uniforms, once the program has linked; until then, null. */
  const ready = (): Uniforms | null => {
    if (uniforms || broken) return uniforms;
    if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) return null;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      broken = true;
      options.onLost();
      return null;
    }
    gl.useProgram(program);
    const at = (name: string) => gl.getUniformLocation(program, name);
    uniforms = Object.fromEntries(names.map((name) => [name, at(name)])) as Uniforms;
    gl.uniform1f(at("exposure"), options.exposure);
    gl.uniform3fv(at("low"), rgb(options.inks.low));
    gl.uniform3fv(at("mid"), rgb(options.inks.mid));
    gl.uniform3fv(at("high"), rgb(options.inks.high));
    return uniforms;
  };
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
  let waveAt = -1e5;
  let target: Point | null = null;
  const pointer = { x: 0, y: 0, strength: 0 };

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
    const u = ready();
    // Not linked yet: ask for another frame to check again.
    if (!u) return !broken;
    const { width, height } = layout;
    let moving = false;

    if (!begun && seen) begun = now;
    const rise = still ? 1 : begun ? easeOut((now - begun) / RISE) : 0;
    if (rise < 1) moving = true;

    // The light near the pointer follows it, and fades in and out.
    const ease = 1 - Math.exp(-step / 160);
    const strength = target ? 1 : 0;
    if (target) {
      pointer.x += (target.x - pointer.x) * Math.min(1, ease * 1.6);
      pointer.y += (target.y - pointer.y) * Math.min(1, ease * 1.6);
      if (Math.abs(target.x - pointer.x) > 0.5 || Math.abs(target.y - pointer.y) > 0.5) moving = true;
    }
    pointer.strength += (strength - pointer.strength) * ease;
    if (Math.abs(strength - pointer.strength) > 0.01) moving = true;

    const w = (now - waveAt) / WAVE;
    const wave = still || w > 1 ? -1 : easeOut(w);
    if (wave >= 0) moving = true;

    const calm = new Float32Array(MAX_CALM * 4);
    layout.calm.slice(0, MAX_CALM).forEach((box, i) => calm.set([box.left, box.top, box.right, box.bottom], i * 4));

    gl.clearColor(ground[0], ground[1], ground[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.size, width, height);
    gl.uniform1f(u.density, canvas.width / width);
    gl.uniform1f(u.time, clock);
    gl.uniform3f(u.lamp, pointer.x, pointer.y, pointer.strength);
    gl.uniform4fv(u.calm, calm);
    gl.uniform1i(u.calmCount, Math.min(MAX_CALM, layout.calm.length));
    gl.uniform1f(u.taper, layout.taper);
    gl.uniform1f(u.horizon, layout.horizon);
    gl.uniform1f(u.rise, rise);
    gl.uniform1f(u.wave, wave);

    gl.bindVertexArray(vao);
    gl.drawArrays(gl.POINTS, 0, count);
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

  return {
    setLayout(next) {
      if (gone) return;
      layout = next;
      fit();
      draw(performance.now(), 16);
      wake();
    },
    ripple() {
      if (still) return;
      waveAt = performance.now();
      wake();
    },
    point(next) {
      if (still) return;
      if (next && !target) Object.assign(pointer, { x: next.x, y: next.y });
      target = next;
      wake();
    },
    setStill(value) {
      if (value === still) return;
      still = value;
      if (still) {
        target = null;
        pointer.strength = 0;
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
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    },
  };
}
