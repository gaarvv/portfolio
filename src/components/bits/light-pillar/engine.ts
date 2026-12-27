/*
 * LightPillar's renderer, from React Bits (https://reactbits.dev/r/LightPillar-TS-CSS.json).
 * The shaders and the drawing are as published. Changed: it is apart from the component,
 * so it can draw in a Web Worker (see worker.ts) and the page's main thread stays free; it
 * can be moved across the screen and dimmed (`x`, `power`) and spun by scrolling (`scroll`);
 * its shaders compile without holding anything up (see `begin`); and it doesn't start where
 * the browser would draw it in software (`failIfMajorPerformanceCaveat`).
 * Copyright (c) 2026 David Haz. MIT + Commons Clause License Condition v1.0:
 * see THIRD_PARTY_NOTICES.md for the full licence.
 */

/** What the component sets. The colours arrive as RGB from 0 to 1. */
export interface Settings {
  topColor: number[];
  bottomColor: number[];
  intensity: number;
  rotationSpeed: number;
  flow: number;
  interactive: boolean;
  clickPulse: boolean;
  glowAmount: number;
  bloom: number;
  pillarWidth: number;
  pillarHeight: number;
  pillarRotation: number;
  twist: number;
  detail: number;
  noiseIntensity: number;
  fade: number;
  intro: boolean;
  scale: number;
  /** Where the pillar stands, as a share of the width from the left (0.5 is the middle). It glides there. */
  x: number;
  /** Its brightness, from 0 to 1. It fades there. */
  power: number;
  lightMode: boolean;
  paused: boolean;
  /** The system asks for reduced motion. */
  reduce: boolean;
}

/** The container's size in CSS pixels, and the device pixel ratio to draw at. */
export interface Size {
  width: number;
  height: number;
  ratio: number;
}

export type Message =
  | { type: 'settings'; settings: Settings }
  | { type: 'size'; size: Size }
  | { type: 'pointer'; x: number; y: number; inside: boolean }
  | { type: 'pulse'; x: number; y: number }
  | { type: 'visible'; visible: boolean }
  /** The page scrolled by `amount` screens. The light turns faster for a moment. */
  | { type: 'scroll'; amount: number };

export interface Engine {
  send: (message: Message) => void;
  destroy: () => void;
}

type Uniforms = Record<string, WebGLUniformLocation | null>;

interface Program {
  program: WebGLProgram;
  uniforms: Uniforms;
}

interface Pulse {
  axis: number;
  age: number;
}

const VERTEX = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const MARCH = `#version 300 es
precision highp float;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uTarget;
uniform vec2 uRot;
uniform vec2 uPillarRot;
uniform vec2 uWave;
uniform float uShift;
uniform float uPillarWidth;
uniform float uPillarHeight;
uniform int uDetail;
uniform vec3 uTopColor;
uniform vec3 uBottomColor;
uniform float uGlowAmount;
uniform float uWidthNorm;
out vec4 outColor;

void main() {
  vec2 vUv = gl_FragCoord.xy / uTarget;
  vec2 uv = (vUv * 2.0 - 1.0) * vec2(uResolution.x / uResolution.y, 1.0);
  uv.x -= uShift;
  uv = vec2(uPillarRot.x * uv.x - uPillarRot.y * uv.y, uPillarRot.y * uv.x + uPillarRot.x * uv.y);

  vec3 ro = vec3(0.0, 0.0, -10.0);
  vec3 rd = normalize(vec3(uv, 1.0));
  vec3 origin = vec3(uRot.x * ro.x - uRot.y * ro.z, ro.y, uRot.y * ro.x + uRot.x * ro.z);
  vec3 dir = vec3(uRot.x * rd.x - uRot.y * rd.z, rd.y, uRot.y * rd.x + uRot.x * rd.z);

  float glow = 0.0;
  float lift = 0.0;
  float t = 0.1;
  for (int i = 0; i < 80; i++) {
    vec3 p = origin + dir * t;
    vec3 q = p;
    q.y = p.y * uPillarHeight + uTime;

    float freq = 1.0;
    float amp = 1.0;
    for (int j = 0; j < 6; j++) {
      if (j >= uDetail) break;
      q.xz = vec2(uWave.y * q.x - uWave.x * q.z, uWave.x * q.x + uWave.y * q.z);
      q += cos(q.zxy * freq - uTime * float(j) * 2.0) * amp;
      freq *= 2.0;
      amp *= 0.5;
    }

    float d = length(cos(q.xz)) - 0.2;
    float bound = length(p.xz) - uPillarWidth;
    float h = max(4.0 - abs(d - bound), 0.0);
    d = max(d, bound) + h * h * 0.015625;
    d = abs(d) * 0.15 + 0.01;

    float weight = 1.0 / d;
    glow += weight;
    lift += clamp((15.0 - p.y) / 30.0, 0.0, 1.0) * weight;

    t += d;
    if (t > 50.0) break;
  }

  vec3 col = tanh((uBottomColor * glow + (uTopColor - uBottomColor) * lift) * uGlowAmount / uWidthNorm);
  float peak = max(col.r, max(col.g, col.b));
  outColor = vec4(col, smoothstep(0.62, 1.0, peak));
}`;

const COMPOSITE = `#version 300 es
precision highp float;
uniform sampler2D uField;
uniform vec2 uFieldSize;
uniform vec2 uView;
uniform vec2 uAspect;
uniform vec2 uPillarRot;
uniform float uShift;
uniform float uIntensity;
uniform float uNoiseIntensity;
uniform float uLightMode;
uniform float uNeutral;
uniform float uBloom;
uniform float uFade;
uniform float uReveal;
uniform float uFlare;
uniform vec4 uPulses[3];
out vec4 outColor;

vec3 tap(vec2 uv) {
  return textureLod(uField, uv, 0.0).rgb;
}

vec3 bicubic(vec2 uv) {
  vec2 position = uv * uFieldSize;
  vec2 center = floor(position - 0.5) + 0.5;
  vec2 f = position - center;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  vec2 w3 = f * f * (-0.5 + 0.5 * f);
  vec2 w12 = w1 + w2;
  vec2 t0 = (center - 1.0) / uFieldSize;
  vec2 t3 = (center + 2.0) / uFieldSize;
  vec2 t12 = (center + w2 / w12) / uFieldSize;
  vec3 result = vec3(0.0);
  result += tap(vec2(t0.x, t0.y)) * w0.x * w0.y;
  result += tap(vec2(t12.x, t0.y)) * w12.x * w0.y;
  result += tap(vec2(t3.x, t0.y)) * w3.x * w0.y;
  result += tap(vec2(t0.x, t12.y)) * w0.x * w12.y;
  result += tap(vec2(t12.x, t12.y)) * w12.x * w12.y;
  result += tap(vec2(t3.x, t12.y)) * w3.x * w12.y;
  result += tap(vec2(t0.x, t3.y)) * w0.x * w3.y;
  result += tap(vec2(t12.x, t3.y)) * w12.x * w3.y;
  result += tap(vec2(t3.x, t3.y)) * w3.x * w3.y;
  return max(result, 0.0);
}

float smootherstep01(float t) {
  t = clamp(t, 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uView;
  vec3 col = bicubic(uv);

  if (uBloom > 0.0) {
    vec4 l3 = textureLod(uField, uv, 3.0);
    vec4 l4 = textureLod(uField, uv, 4.0);
    vec4 l5 = textureLod(uField, uv, 5.0);
    vec4 l6 = textureLod(uField, uv, 6.0);
    float halo = l3.a * 0.3 + l4.a * 0.3 + l5.a * 0.25 + l6.a * 0.15;
    vec3 tint = l4.rgb + l5.rgb;
    tint /= max(max(tint.r, max(tint.g, tint.b)), 0.001);
    vec3 glow = clamp(tint * halo * uBloom * 1.1, 0.0, 1.0);
    col = 1.0 - (1.0 - clamp(col, 0.0, 1.0)) * (1.0 - glow);
  }

  vec2 p = (uv * 2.0 - 1.0) * uAspect;
  p.x -= uShift;
  float axis = uPillarRot.y * p.x + uPillarRot.x * p.y;

  float boost = 0.0;
  for (int i = 0; i < 3; i++) {
    vec4 pulse = uPulses[i];
    if (pulse.y <= 0.0) continue;
    float offset = (axis - pulse.x) / 0.24;
    boost += exp(-offset * offset) * pulse.y;
  }
  float head = (axis - uReveal + 0.35) / 0.3;
  boost += exp(-head * head) * uFlare;
  float lum = max(col.r, max(col.g, col.b));
  col += mix(col, vec3(lum), 0.45) * boost * 1.8;

  col -= fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) / 15.0 * uNoiseIntensity;
  vec3 result = clamp(col * uIntensity, 0.0, 1.0);

  float mask = smoothstep(uReveal, uReveal - 0.9, axis);
  float edge = uFade * 0.5;
  if (edge > 0.0) {
    mask *= smootherstep01(uv.x / edge) * smootherstep01((1.0 - uv.x) / edge);
    mask *= smootherstep01(uv.y / edge) * smootherstep01((1.0 - uv.y) / edge);
  }

  if (uLightMode > 0.5) {
    float energy = max(result.r, max(result.g, result.b));
    vec3 hue = result / max(energy, 0.001);
    float coverage = smoothstep(0.025, 0.95, energy);
    hue = pow(clamp(hue, 0.0, 1.0), vec3(1.25));
    vec3 tinted = mix(vec3(1.0), hue, coverage * 0.94 * mask);
    vec3 ink = vec3(1.0) - pow(result, vec3(1.6)) * 0.85 * mask;
    result = mix(tinted, ink, uNeutral);
  } else {
    result *= mask;
  }
  outColor = vec4(result, 1.0);
}`;

const INTRO_SECONDS = 2.1;
const PULSE_LIFE = 1.4;
export const MIN_SCALE = 0.25;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** Starts compiling and linking a program, without waiting for the result. */
const begin = (gl: WebGL2RenderingContext, fragmentSource: string): WebGLProgram | null => {
  const vertex = gl.createShader(gl.VERTEX_SHADER);
  const fragment = gl.createShader(gl.FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.shaderSource(vertex, VERTEX);
  gl.shaderSource(fragment, fragmentSource);
  gl.compileShader(vertex);
  gl.compileShader(fragment);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.bindAttribLocation(program, 0, 'aPosition');
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  return program;
};

/** Once a program has linked: checks it worked and finds its uniforms. */
const finish = (gl: WebGL2RenderingContext, program: WebGLProgram | null): Program | null => {
  if (!program) return null;
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  const uniforms: Uniforms = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    if (info) uniforms[info.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(program, info.name);
  }
  return { program, uniforms };
};


// Workers have animation frames in most browsers; where they don't, a timer stands in.
const nextFrame: (callback: (now: number) => void) => number =
  typeof requestAnimationFrame === 'function'
    ? callback => requestAnimationFrame(callback)
    : callback => setTimeout(() => callback(performance.now()), 16) as unknown as number;
const cancelFrame: (id: number) => void =
  typeof cancelAnimationFrame === 'function' ? id => cancelAnimationFrame(id) : id => clearTimeout(id);

const chroma = (rgb: number[]) => Math.max(...rgb) - Math.min(...rgb);

/**
 * Starts the light on a canvas, on the page or in a worker. Returns null if
 * there's no WebGL2 there, or only in software.
 */
export function startEngine(canvas: HTMLCanvasElement | OffscreenCanvas, initial: Settings, initialSize: Size): Engine | null {
  const gl = (canvas as HTMLCanvasElement).getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: true
  });
  if (!gl) return null;

  let settings = initial;
  const view = { width: 1, height: 1, ratio: 1 };
  const pointer = { x: 0, y: 0, inside: false };
  let visible = true;
  let waiting = 0;
  let scene: Scene | null = null;
  let pending: (WebGLProgram | null)[] = [];

  interface Scene {
    resize: () => void;
    wake: (redraw: boolean) => void;
    show: () => void;
    pulse: (x: number, y: number) => void;
    rush: (amount: number) => void;
    dispose: () => void;
  }

  const size = (next: Size) => {
    view.width = next.width;
    view.height = next.height;
    view.ratio = next.ratio;
    canvas.width = Math.max(1, Math.round(next.width * next.ratio));
    canvas.height = Math.max(1, Math.round(next.height * next.ratio));
  };

  const run = (marchProgram: Program, compositeProgram: Program): Scene => {
    const floatTargets = !!gl.getExtension('EXT_color_buffer_float');

    const buffer = gl.createBuffer();
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    let texture: WebGLTexture | null = null;
    const framebuffer = gl.createFramebuffer();
    const target = { width: 0, height: 0 };
    const sizeTarget = (width: number, height: number) => {
      if (target.width === width && target.height === height) return;
      target.width = width;
      target.height = height;
      if (texture) gl.deleteTexture(texture);
      texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      const levels = Math.floor(Math.log2(Math.max(width, height))) + 1;
      gl.texStorage2D(gl.TEXTURE_2D, levels, floatTargets ? gl.RGBA16F : gl.RGBA8, width, height);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    };

    const pulses: Pulse[] = [];
    const pulseData = new Float32Array(12);
    const state = {
      clock: 0,
      intro: settings.intro && !settings.reduce ? 0 : 1,
      touch: 0,
      spin: 0,
      lean: 0,
      shift: 0,
      governor: 1,
      slow: 0,
      quick: 0,
      // Where it stands and how bright it is, gliding towards the settings' x and power.
      place: (2 * settings.x - 1) * (view.width / view.height),
      power: settings.power,
      // Extra turning from scrolling, which fades.
      rush: 0
    };
    let raf = 0;
    let last = 0;

    const axisAt = (x: number, y: number, angle: number) => {
      const aspect = view.width / view.height;
      const px = ((x / view.width) * 2 - 1) * aspect - state.shift - state.place;
      const py = 1 - (y / view.height) * 2;
      return Math.sin(angle) * px + Math.cos(angle) * py;
    };

    const render = () => {
      const s = settings;
      const scale = Math.max(MIN_SCALE, s.scale * state.governor);
      const fieldWidth = Math.max(1, Math.round(view.width * scale));
      const fieldHeight = Math.max(1, Math.round(view.height * scale));
      sizeTarget(fieldWidth, fieldHeight);

      const grow = ease(state.intro);
      const rise = easeOut(state.intro);
      const tilt = ((s.pillarRotation + state.lean) * Math.PI) / 180;
      const angle = state.clock * 0.3 + state.spin;
      const width = s.pillarWidth * (0.3 + 0.7 * grow);

      gl.bindVertexArray(vao);
      const m = marchProgram.uniforms;
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.viewport(0, 0, target.width, target.height);
      gl.useProgram(marchProgram.program);
      gl.uniform1f(m.uTime, state.clock * s.flow);
      gl.uniform2f(m.uResolution, view.width, view.height);
      gl.uniform2f(m.uTarget, target.width, target.height);
      gl.uniform2f(m.uRot, Math.cos(angle), Math.sin(angle));
      gl.uniform2f(m.uPillarRot, Math.cos(tilt), Math.sin(tilt));
      gl.uniform2f(m.uWave, Math.sin(s.twist), Math.cos(s.twist));
      gl.uniform1f(m.uShift, state.shift + state.place);
      gl.uniform1f(m.uPillarWidth, width);
      gl.uniform1f(m.uPillarHeight, s.pillarHeight);
      gl.uniform1i(m.uDetail, s.detail);
      gl.uniform3fv(m.uTopColor, s.topColor);
      gl.uniform3fv(m.uBottomColor, s.bottomColor);
      gl.uniform1f(m.uGlowAmount, s.glowAmount);
      gl.uniform1f(m.uWidthNorm, width / 3);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      if (s.bloom > 0) gl.generateMipmap(gl.TEXTURE_2D);

      pulseData.fill(0);
      pulses.forEach((pulse, index) => {
        pulseData.set([pulse.axis + pulse.age * 1.7, Math.exp(-pulse.age / (PULSE_LIFE * 0.45)), 0, 0], index * 4);
      });

      const c = compositeProgram.uniforms;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(compositeProgram.program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(c.uField, 0);
      gl.uniform2f(c.uFieldSize, target.width, target.height);
      gl.uniform2f(c.uView, canvas.width, canvas.height);
      gl.uniform2f(c.uAspect, view.width / view.height, 1);
      gl.uniform2f(c.uPillarRot, Math.cos(tilt), Math.sin(tilt));
      gl.uniform1f(c.uShift, state.shift + state.place);
      gl.uniform1f(c.uIntensity, s.intensity * state.power * (0.15 + 0.85 * rise) * (1 + 0.12 * state.touch));
      gl.uniform1f(c.uNoiseIntensity, s.noiseIntensity);
      gl.uniform1f(c.uLightMode, s.lightMode ? 1 : 0);
      const vivid = Math.max(chroma(s.topColor), chroma(s.bottomColor));
      gl.uniform1f(c.uNeutral, 1 - clamp((vivid - 0.08) / 0.12, 0, 1));
      gl.uniform1f(c.uBloom, s.bloom);
      gl.uniform1f(c.uFade, s.fade);
      const span = view.width / view.height + 1.2;
      gl.uniform1f(c.uReveal, state.intro >= 1 ? 1e4 : -span + rise * (span * 2 + 1.2));
      gl.uniform1f(c.uFlare, state.intro >= 1 ? 0 : (1 - rise) * 1.3 * Math.min(1, state.intro * 8));
      gl.uniform4fv(c.uPulses, pulseData);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tune = (dt: number) => {
      if (dt > 1 / 40) {
        state.slow += 1;
        state.quick = 0;
      } else if (dt < 1 / 55) {
        state.quick += 1;
        state.slow = 0;
      }
      if (state.slow > 20) {
        state.governor = Math.max(0.5, state.governor * 0.85);
        state.slow = 0;
      } else if (state.quick > 180 && state.governor < 1) {
        state.governor = Math.min(1, state.governor * 1.1);
        state.quick = 0;
      }
    };

    const frame = (now: number) => {
      raf = 0;
      if (!visible) return;
      const s = settings;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      if (last) tune((now - last) / 1000);
      last = now;
      const running = !s.paused && !s.reduce && s.rotationSpeed !== 0;
      if (running) state.clock += dt * 0.96 * s.rotationSpeed * (1 + state.rush);
      state.rush = running ? state.rush * Math.exp(-dt * 2.2) : 0;

      // Glide to the place and brightness asked for; held still, go straight there.
      const placeTarget = (2 * s.x - 1) * (view.width / view.height);
      const glide = running ? 1 - Math.exp(-dt * 1.6) : 1;
      state.place += (placeTarget - state.place) * glide;
      state.power += (s.power - state.power) * glide;
      if (!s.intro || s.reduce) state.intro = 1;
      else if (state.intro < 1) state.intro = Math.min(1, state.intro + dt / INTRO_SECONDS);

      const engaged = s.interactive && pointer.inside && !s.reduce;
      const aim = engaged ? pointer.x / view.width - 0.5 : 0;
      const follow = 1 - Math.exp(-dt * 2.4);
      state.spin += (aim * 1.4 - state.spin) * follow;
      state.lean += (aim * 9 - state.lean) * follow;
      state.shift += (aim * 0.35 * (view.width / view.height) - state.shift) * follow;
      state.touch += ((engaged ? 1 : 0) - state.touch) * (1 - Math.exp(-dt * 3));

      for (let i = pulses.length - 1; i >= 0; i--) {
        pulses[i].age += dt;
        if (pulses[i].age > PULSE_LIFE * 2.2) pulses.splice(i, 1);
      }

      render();

      const settling =
        state.intro < 1 ||
        pulses.length > 0 ||
        Math.abs(aim * 1.4 - state.spin) > 0.0005 ||
        Math.abs((engaged ? 1 : 0) - state.touch) > 0.002 ||
        Math.abs(placeTarget - state.place) > 0.001 ||
        Math.abs(s.power - state.power) > 0.002 ||
        state.rush > 0.01;
      if (running || settling) raf = nextFrame(frame);
      else last = 0;
    };

    const wake = () => {
      if (!raf && visible) raf = nextFrame(frame);
    };

    return {
      resize: () => {
        render();
        wake();
      },
      wake: (redraw: boolean) => {
        if (redraw && !raf) render();
        wake();
      },
      show: () => {
        last = 0;
        wake();
      },
      pulse: (x: number, y: number) => {
        const s = settings;
        if (!s.clickPulse || s.reduce) return;
        const tilt = ((s.pillarRotation + state.lean) * Math.PI) / 180;
        pulses.push({ axis: axisAt(x, y, tilt), age: 0 });
        if (pulses.length > 3) pulses.shift();
        wake();
      },
      rush: (amount: number) => {
        const s = settings;
        if (s.paused || s.reduce) return;
        state.rush = Math.min(4, state.rush + amount * 6);
        wake();
      },
      dispose: () => {
        cancelFrame(raf);
        raf = 0;
        if (gl.isContextLost()) return;
        if (texture) gl.deleteTexture(texture);
        gl.deleteFramebuffer(framebuffer);
        gl.deleteProgram(marchProgram.program);
        gl.deleteProgram(compositeProgram.program);
        gl.deleteBuffer(buffer);
        gl.deleteVertexArray(vao);
      }
    };
  };

  /** Compiles the programs where the browser can do it in the background, then starts. */
  const setup = () => {
    pending = [begin(gl, MARCH), begin(gl, COMPOSITE)];
    const parallel = gl.getExtension('KHR_parallel_shader_compile');
    const start = () => {
      waiting = 0;
      if (parallel && !pending.every(program => !program || gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR))) {
        waiting = nextFrame(start);
        return;
      }
      const marchProgram = finish(gl, pending[0]);
      const compositeProgram = finish(gl, pending[1]);
      pending = [];
      if (marchProgram && compositeProgram) {
        scene = run(marchProgram, compositeProgram);
        scene.resize();
      } else [marchProgram, compositeProgram].forEach(done => done && gl.deleteProgram(done.program));
    };
    start();
  };

  // A lost context comes back by itself; the scene is built again then.
  const onContextLost = (event: Event) => {
    event.preventDefault();
    cancelFrame(waiting);
    waiting = 0;
    scene?.dispose();
    scene = null;
    pending = [];
  };
  const onContextRestored = () => setup();
  canvas.addEventListener('webglcontextlost', onContextLost);
  canvas.addEventListener('webglcontextrestored', onContextRestored);

  size(initialSize);
  setup();

  return {
    send: message => {
      switch (message.type) {
        case 'settings':
          settings = message.settings;
          scene?.wake(true);
          break;
        case 'size':
          size(message.size);
          scene?.resize();
          break;
        case 'pointer':
          pointer.x = message.x;
          pointer.y = message.y;
          pointer.inside = message.inside;
          scene?.wake(false);
          break;
        case 'pulse':
          scene?.pulse(message.x, message.y);
          break;
        case 'scroll':
          scene?.rush(message.amount);
          break;
        case 'visible':
          visible = message.visible;
          if (visible) scene?.show();
          break;
      }
    },
    destroy: () => {
      cancelFrame(waiting);
      scene?.dispose();
      scene = null;
      pending.forEach(program => program && gl.deleteProgram(program));
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      if (!gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  };
}
