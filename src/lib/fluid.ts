import {
  BufferAttribute,
  BufferGeometry,
  ClampToEdgeWrapping,
  HalfFloatType,
  LinearFilter,
  Mesh,
  NoBlending,
  OrthographicCamera,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  type IUniform,
  type Texture,
  type WebGLRenderer,
} from "three";

/**
 * A small GPU fluid simulation (stable fluids: advection, vorticity,
 * pressure projection) that runs inside the page's existing WebGL context.
 * The cursor, taps and scrolling push it around; the particle scene reads its
 * velocity so the particles move with the liquid, and its dye is drawn as a
 * glossy ink behind them.
 */

export type FluidOptions = {
  /** Cells along the short side of the velocity grid. */
  simResolution: number;
  /** Pixels along the short side of the dye texture. */
  dyeResolution: number;
  pressureIterations: number;
  /** Vorticity confinement: higher keeps more swirls. */
  curl: number;
  velocityDissipation: number;
  densityDissipation: number;
  /** How much pressure carries over from one frame to the next, 0 to 1. */
  pressure: number;
  /** Splat size, in percent of the screen. */
  splatRadius: number;
};

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const splatShader = /* glsl */ `
  uniform sampler2D uTarget;
  uniform float uAspect;
  uniform vec3 uColor;
  uniform vec2 uPoint;
  uniform float uRadius;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - uPoint;
    p.x *= uAspect;
    vec3 splat = exp(-dot(p, p) / uRadius) * uColor;
    gl_FragColor = vec4(texture2D(uTarget, vUv).xyz + splat, 1.0);
  }
`;

const curlShader = /* glsl */ `
  uniform sampler2D uVelocity;
  uniform vec2 uTexel;
  varying vec2 vUv;
  void main() {
    float L = texture2D(uVelocity, vUv - vec2(uTexel.x, 0.0)).y;
    float R = texture2D(uVelocity, vUv + vec2(uTexel.x, 0.0)).y;
    float T = texture2D(uVelocity, vUv + vec2(0.0, uTexel.y)).x;
    float B = texture2D(uVelocity, vUv - vec2(0.0, uTexel.y)).x;
    gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
  }
`;

const vorticityShader = /* glsl */ `
  uniform sampler2D uVelocity;
  uniform sampler2D uCurl;
  uniform vec2 uTexel;
  uniform float uCurlStrength;
  uniform float uDt;
  varying vec2 vUv;
  void main() {
    float L = texture2D(uCurl, vUv - vec2(uTexel.x, 0.0)).x;
    float R = texture2D(uCurl, vUv + vec2(uTexel.x, 0.0)).x;
    float T = texture2D(uCurl, vUv + vec2(0.0, uTexel.y)).x;
    float B = texture2D(uCurl, vUv - vec2(0.0, uTexel.y)).x;
    float C = texture2D(uCurl, vUv).x;
    vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
    force /= length(force) + 0.0001;
    force *= uCurlStrength * C;
    force.y *= -1.0;
    vec2 velocity = texture2D(uVelocity, vUv).xy + force * uDt;
    gl_FragColor = vec4(clamp(velocity, -1000.0, 1000.0), 0.0, 1.0);
  }
`;

const divergenceShader = /* glsl */ `
  uniform sampler2D uVelocity;
  uniform vec2 uTexel;
  varying vec2 vUv;
  void main() {
    vec2 C = texture2D(uVelocity, vUv).xy;
    float L = texture2D(uVelocity, vUv - vec2(uTexel.x, 0.0)).x;
    float R = texture2D(uVelocity, vUv + vec2(uTexel.x, 0.0)).x;
    float T = texture2D(uVelocity, vUv + vec2(0.0, uTexel.y)).y;
    float B = texture2D(uVelocity, vUv - vec2(0.0, uTexel.y)).y;
    // The screen edges act as walls.
    if (vUv.x - uTexel.x < 0.0) L = -C.x;
    if (vUv.x + uTexel.x > 1.0) R = -C.x;
    if (vUv.y + uTexel.y > 1.0) T = -C.y;
    if (vUv.y - uTexel.y < 0.0) B = -C.y;
    gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
  }
`;

const fadeShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uValue;
  varying vec2 vUv;
  void main() {
    gl_FragColor = uValue * texture2D(uTexture, vUv);
  }
`;

const pressureShader = /* glsl */ `
  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;
  uniform vec2 uTexel;
  varying vec2 vUv;
  void main() {
    float L = texture2D(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
    float R = texture2D(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
    float T = texture2D(uPressure, vUv + vec2(0.0, uTexel.y)).x;
    float B = texture2D(uPressure, vUv - vec2(0.0, uTexel.y)).x;
    float divergence = texture2D(uDivergence, vUv).x;
    gl_FragColor = vec4((L + R + B + T - divergence) * 0.25, 0.0, 0.0, 1.0);
  }
`;

const gradientShader = /* glsl */ `
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;
  uniform vec2 uTexel;
  varying vec2 vUv;
  void main() {
    float L = texture2D(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
    float R = texture2D(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
    float T = texture2D(uPressure, vUv + vec2(0.0, uTexel.y)).x;
    float B = texture2D(uPressure, vUv - vec2(0.0, uTexel.y)).x;
    vec2 velocity = texture2D(uVelocity, vUv).xy - vec2(R - L, T - B);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`;

const advectionShader = /* glsl */ `
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 uTexel;
  uniform float uDt;
  uniform float uDissipation;
  varying vec2 vUv;
  void main() {
    vec2 coord = vUv - uDt * texture2D(uVelocity, vUv).xy * uTexel;
    gl_FragColor = texture2D(uSource, coord) / (1.0 + uDissipation * uDt);
  }
`;

/**
 * Draws the dye as liquid rather than smoke: its density is treated as a
 * height field, lit from the top left, with a tight highlight on the crests.
 * Output is premultiplied, for a transparent canvas over a black page.
 */
const displayShader = /* glsl */ `
  uniform sampler2D uDye;
  uniform vec2 uTexel;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    vec3 c = texture2D(uDye, vUv).rgb;
    // Tone curve: faint wisps come up a little, thick pools stop well short
    // of white, so white type over the liquid stays readable. Keeps the hue.
    float peak = max(c.r, max(c.g, c.b));
    c *= peak > 0.0001 ? 0.72 / (0.45 + peak) : 0.0;
    float l = length(texture2D(uDye, vUv - vec2(uTexel.x, 0.0)).rgb);
    float r = length(texture2D(uDye, vUv + vec2(uTexel.x, 0.0)).rgb);
    float t = length(texture2D(uDye, vUv + vec2(0.0, uTexel.y)).rgb);
    float b = length(texture2D(uDye, vUv - vec2(0.0, uTexel.y)).rgb);
    vec3 n = normalize(vec3(r - l, t - b, length(uTexel) * 1.4));
    vec3 light = normalize(vec3(-0.45, 0.6, 1.0));
    float diffuse = clamp(dot(n, light) + 0.62, 0.62, 1.0);
    vec3 halfway = normalize(light + vec3(0.0, 0.0, 1.0));
    float body = smoothstep(0.015, 0.22, length(c));
    float spec = pow(max(dot(n, halfway), 0.0), 48.0) * body;
    vec3 color = (c * diffuse + vec3(spec) * 0.55) * uOpacity;
    float alpha = clamp(max(color.r, max(color.g, color.b)), 0.0, 1.0);
    gl_FragColor = vec4(min(color, vec3(alpha)), alpha);
  }
`;

type Uniforms = Record<string, IUniform>;

function target(width: number, height: number) {
  return new WebGLRenderTarget(width, height, {
    type: HalfFloatType,
    format: RGBAFormat,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    wrapS: ClampToEdgeWrapping,
    wrapT: ClampToEdgeWrapping,
    depthBuffer: false,
    stencilBuffer: false,
    generateMipmaps: false,
  });
}

class PingPong {
  read: WebGLRenderTarget;
  write: WebGLRenderTarget;
  constructor(width: number, height: number) {
    this.read = target(width, height);
    this.write = target(width, height);
  }
  swap() {
    [this.read, this.write] = [this.write, this.read];
  }
  dispose() {
    this.read.dispose();
    this.write.dispose();
  }
}

/** Grid size for a given short-side resolution, matching the screen's shape. */
function gridSize(resolution: number, width: number, height: number) {
  const aspect = width > height ? width / height : height / width;
  const short = Math.round(resolution);
  const long = Math.round(resolution * aspect);
  return width > height ? { w: long, h: short } : { w: short, h: long };
}

export class Fluid {
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly mesh: Mesh;
  private readonly materials: ShaderMaterial[] = [];

  private readonly splatPass: ShaderMaterial;
  private readonly curlPass: ShaderMaterial;
  private readonly vorticityPass: ShaderMaterial;
  private readonly divergencePass: ShaderMaterial;
  private readonly fadePass: ShaderMaterial;
  private readonly pressurePass: ShaderMaterial;
  private readonly gradientPass: ShaderMaterial;
  private readonly advectionPass: ShaderMaterial;
  private readonly displayPass: ShaderMaterial;

  private velocity!: PingPong;
  private dye!: PingPong;
  private pressure!: PingPong;
  private divergence!: WebGLRenderTarget;
  private curl!: WebGLRenderTarget;

  private aspect = 1;
  readonly simTexel = new Vector2();
  private readonly dyeTexel = new Vector2();

  /** Whether this device can render into half-float textures, which the simulation needs. */
  static supported(renderer: WebGLRenderer) {
    const ext = renderer.extensions;
    return ext.has("EXT_color_buffer_float") || ext.has("EXT_color_buffer_half_float");
  }

  constructor(
    private readonly renderer: WebGLRenderer,
    private readonly options: FluidOptions,
    width: number,
    height: number,
  ) {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.mesh = new Mesh(geometry);
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);

    const texel = { value: this.simTexel };
    this.splatPass = this.material(splatShader, {
      uTarget: { value: null },
      uAspect: { value: 1 },
      uColor: { value: new Vector3() },
      uPoint: { value: new Vector2() },
      uRadius: { value: 0.003 },
    });
    this.curlPass = this.material(curlShader, { uVelocity: { value: null }, uTexel: texel });
    this.vorticityPass = this.material(vorticityShader, {
      uVelocity: { value: null },
      uCurl: { value: null },
      uTexel: texel,
      uCurlStrength: { value: options.curl },
      uDt: { value: 0.016 },
    });
    this.divergencePass = this.material(divergenceShader, { uVelocity: { value: null }, uTexel: texel });
    this.fadePass = this.material(fadeShader, { uTexture: { value: null }, uValue: { value: options.pressure } });
    this.pressurePass = this.material(pressureShader, {
      uPressure: { value: null },
      uDivergence: { value: null },
      uTexel: texel,
    });
    this.gradientPass = this.material(gradientShader, {
      uPressure: { value: null },
      uVelocity: { value: null },
      uTexel: texel,
    });
    this.advectionPass = this.material(advectionShader, {
      uVelocity: { value: null },
      uSource: { value: null },
      uTexel: texel,
      uDt: { value: 0.016 },
      uDissipation: { value: 0 },
    });
    this.displayPass = this.material(displayShader, {
      uDye: { value: null },
      uTexel: { value: this.dyeTexel },
      uOpacity: { value: 1 },
    });

    this.resize(width, height);
  }

  private material(fragmentShader: string, uniforms: Uniforms) {
    const material = new ShaderMaterial({
      vertexShader: vertex,
      fragmentShader,
      uniforms,
      depthTest: false,
      depthWrite: false,
      blending: NoBlending,
    });
    this.materials.push(material);
    return material;
  }

  private run(material: ShaderMaterial, output: WebGLRenderTarget | null) {
    this.mesh.material = material;
    this.renderer.setRenderTarget(output);
    this.renderer.render(this.scene, this.camera);
  }

  /** Rebuilds the textures for a new screen size. The liquid starts empty. */
  resize(width: number, height: number) {
    this.disposeTargets();
    this.aspect = width / Math.max(1, height);
    const sim = gridSize(this.options.simResolution, width, height);
    const dye = gridSize(this.options.dyeResolution, width, height);
    this.velocity = new PingPong(sim.w, sim.h);
    this.pressure = new PingPong(sim.w, sim.h);
    this.divergence = target(sim.w, sim.h);
    this.curl = target(sim.w, sim.h);
    this.dye = new PingPong(dye.w, dye.h);
    this.simTexel.set(1 / sim.w, 1 / sim.h);
    this.dyeTexel.set(1 / dye.w, 1 / dye.h);
    this.clear();
  }

  /** Empties the liquid: no movement, no ink. */
  clear() {
    const previous = this.renderer.getRenderTarget();
    for (const t of [this.velocity.read, this.velocity.write, this.dye.read, this.dye.write, this.pressure.read, this.pressure.write]) {
      this.renderer.setRenderTarget(t);
      this.renderer.clear(true, false, false);
    }
    this.renderer.setRenderTarget(previous);
  }

  /** The current velocity field, in grid cells per second, for other shaders to read. */
  get velocityTexture(): Texture {
    return this.velocity.read.texture;
  }

  /**
   * Pushes the liquid at (x, y), both 0 to 1 from the bottom left, with a
   * force (dx, dy) in grid cells per second, and drops ink of `color`.
   */
  splat(x: number, y: number, dx: number, dy: number, color: [number, number, number], radiusScale = 1) {
    const u = this.splatPass.uniforms;
    const base = (this.options.splatRadius / 100) * radiusScale;
    u.uAspect.value = this.aspect;
    u.uRadius.value = this.aspect > 1 ? base * this.aspect : base;
    (u.uPoint.value as Vector2).set(x, y);

    u.uTarget.value = this.velocity.read.texture;
    (u.uColor.value as Vector3).set(dx, dy, 0);
    this.run(this.splatPass, this.velocity.write);
    this.velocity.swap();

    u.uTarget.value = this.dye.read.texture;
    (u.uColor.value as Vector3).set(color[0], color[1], color[2]);
    this.run(this.splatPass, this.dye.write);
    this.dye.swap();
  }

  /** Advances the simulation by `dt` seconds. */
  step(dt: number) {
    this.curlPass.uniforms.uVelocity.value = this.velocity.read.texture;
    this.run(this.curlPass, this.curl);

    const v = this.vorticityPass.uniforms;
    v.uVelocity.value = this.velocity.read.texture;
    v.uCurl.value = this.curl.texture;
    v.uDt.value = dt;
    this.run(this.vorticityPass, this.velocity.write);
    this.velocity.swap();

    this.divergencePass.uniforms.uVelocity.value = this.velocity.read.texture;
    this.run(this.divergencePass, this.divergence);

    this.fadePass.uniforms.uTexture.value = this.pressure.read.texture;
    this.run(this.fadePass, this.pressure.write);
    this.pressure.swap();

    const p = this.pressurePass.uniforms;
    p.uDivergence.value = this.divergence.texture;
    for (let i = 0; i < this.options.pressureIterations; i++) {
      p.uPressure.value = this.pressure.read.texture;
      this.run(this.pressurePass, this.pressure.write);
      this.pressure.swap();
    }

    const g = this.gradientPass.uniforms;
    g.uPressure.value = this.pressure.read.texture;
    g.uVelocity.value = this.velocity.read.texture;
    this.run(this.gradientPass, this.velocity.write);
    this.velocity.swap();

    const a = this.advectionPass.uniforms;
    a.uDt.value = dt;
    a.uVelocity.value = this.velocity.read.texture;
    a.uSource.value = this.velocity.read.texture;
    a.uDissipation.value = this.options.velocityDissipation;
    this.run(this.advectionPass, this.velocity.write);
    this.velocity.swap();

    a.uVelocity.value = this.velocity.read.texture;
    a.uSource.value = this.dye.read.texture;
    a.uDissipation.value = this.options.densityDissipation;
    this.run(this.advectionPass, this.dye.write);
    this.dye.swap();
  }

  /** Draws the ink into whatever render target is bound (normally the screen). */
  draw(opacity: number) {
    this.displayPass.uniforms.uDye.value = this.dye.read.texture;
    this.displayPass.uniforms.uOpacity.value = opacity;
    this.mesh.material = this.displayPass;
    this.renderer.render(this.scene, this.camera);
  }

  private disposeTargets() {
    this.velocity?.dispose();
    this.dye?.dispose();
    this.pressure?.dispose();
    this.divergence?.dispose();
    this.curl?.dispose();
  }

  dispose() {
    this.disposeTargets();
    this.materials.forEach((m) => m.dispose());
    this.mesh.geometry.dispose();
  }
}
