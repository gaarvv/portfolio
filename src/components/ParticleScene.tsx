"use client";

import { useEffect, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Group,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { Fluid, type FluidOptions } from "@/lib/fluid";
import { introRunning, sceneState } from "@/lib/scene-state";
import { buildStages, layouts, layoutsCompact, scatter, type Layout } from "@/lib/shapes";

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform sampler2D uFlow;
  uniform vec2 uFlowScale;
  attribute float aRandom;
  attribute float aAccent;
  varying float vAccent;
  varying float vDepth;
  varying float vStir;

  void main() {
    vec3 p = position;
    float t = uTime * 0.55;
    p.x += sin(t + aRandom * 6.2831 + position.y * 1.7) * 0.045;
    p.y += cos(t * 0.9 + aRandom * 12.566 + position.z * 1.3) * 0.045;
    p.z += sin(t * 0.8 + aRandom * 9.424 + position.x * 1.5) * 0.045;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec4 clip = projectionMatrix * mv;

    // The particles hang in the liquid: each one is carried by the flow where it sits on screen.
    vec2 screen = clamp(clip.xy / clip.w * 0.5 + 0.5, 0.0, 1.0);
    vec2 flow = texture2D(uFlow, screen).xy * uFlowScale * (0.55 + aRandom * 0.9);
    clip.xy += flow * clip.w;
    gl_Position = clip;

    float size = uSize * (0.45 + aRandom * 0.9) * (1.0 + aAccent * 0.7);
    gl_PointSize = size * uPixelRatio * (10.0 / -mv.z);

    vAccent = aAccent;
    vDepth = clamp((-mv.z - 7.0) / 7.0, 0.0, 1.0);
    vStir = clamp(length(flow) * 12.0, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uAccent;
  uniform float uOpacity;
  varying float vAccent;
  varying float vDepth;
  varying float vStir;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float glow = smoothstep(0.5, 0.0, d);
    vec3 color = mix(uColor, uAccent, max(vAccent, vStir * 0.65));
    float alpha = glow * uOpacity * mix(0.9, 0.3, vDepth) * (0.6 + 0.4 * vAccent) * (1.0 + vStir * 1.2);
    gl_FragColor = vec4(color, alpha);
  }
`;

/** sRGB hex to the raw 0 to 1 values the shaders write out unchanged. */
const rgb = (hex: string) =>
  new Vector3(
    parseInt(hex.slice(1, 3), 16) / 255,
    parseInt(hex.slice(3, 5), 16) / 255,
    parseInt(hex.slice(5, 7), 16) / 255,
  );

type Ink = [number, number, number];

/** The liquid's inks, scaled to how much one splat drops: signal yellow, ultramarine, bone. */
const INKS: Ink[] = [
  [0.21, 0.18, 0.05],
  [0.09, 0.07, 0.32],
  [0.11, 0.11, 0.12],
];

const WIDE_FLUID: FluidOptions = {
  simResolution: 128,
  dyeResolution: 1024,
  pressureIterations: 20,
  curl: 24,
  velocityDissipation: 0.9,
  densityDissipation: 1.35,
  pressure: 0.8,
  splatRadius: 0.24,
};

const COMPACT_FLUID: FluidOptions = {
  ...WIDE_FLUID,
  simResolution: 96,
  dyeResolution: 512,
  pressureIterations: 14,
  splatRadius: 0.32,
};

/** How hard pointer movement pushes the liquid, in grid cells per second per screen width moved. */
const FORCE = 5200;
/** Seconds of flow that make up one particle's offset. */
const FLOW_TIME = 0.045;
const TAU = Math.PI * 2;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: Layout, b: Layout, t: number): Layout => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  scale: a.scale + (b.scale - a.scale) * t,
  opacity: a.opacity + (b.opacity - a.opacity) * t,
  liquid: a.liquid + (b.liquid - a.liquid) * t,
});

/**
 * The page's signature: one particle system that re-forms into a different
 * shape for each part of the page as you scroll (see lib/shapes.ts), hanging
 * in a liquid that the pointer, taps and scrolling stir (see lib/fluid.ts).
 * Purely decorative, so it is hidden from assistive tech, and the page reads
 * the same without WebGL.
 */
export default function ParticleScene() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const compact = window.matchMedia("(max-width: 47.99rem)").matches;
    const count = compact ? 6500 : 15000;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: false, powerPreference: "default" });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.autoClear = false;
    el.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 10);

    const stages = buildStages(count);
    const start = scatter(count);
    const positions = reduced ? new Float32Array(stages[0]) : new Float32Array(start);
    const random = new Float32Array(count);
    const accent = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      random[i] = Math.random();
      accent[i] = Math.random() < 0.08 ? 1 : 0;
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(positions, 3));
    geometry.setAttribute("aRandom", new BufferAttribute(random, 1));
    geometry.setAttribute("aAccent", new BufferAttribute(accent, 1));

    const flowScale = new Vector2();
    const material = new ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: compact ? 2.6 : 2.2 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uOpacity: { value: reduced ? 0.8 : 0 },
        uColor: { value: rgb("#e8e7f0") },
        uAccent: { value: rgb("#ffe14d") },
        uFlow: { value: null },
        uFlowScale: { value: flowScale },
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });

    const points = new Points(geometry, material);
    points.frustumCulled = false;
    const tilt = new Group();
    const rig = new Group();
    tilt.add(points);
    rig.add(tilt);
    scene.add(rig);

    let width = 0;
    let height = 0;
    let fluid: Fluid | null = null;

    const place = (layout: Layout, ease: number) => {
      const wide = camera.aspect >= 0.8;
      const x = layout.x * (wide ? camera.aspect / 1.6 : 1);
      rig.position.x += (x - rig.position.x) * ease;
      rig.position.y += (layout.y - rig.position.y) * ease;
      rig.scale.setScalar(rig.scale.x + (layout.scale - rig.scale.x) * ease);
    };

    const draw = () => {
      renderer.setRenderTarget(null);
      renderer.clear();
      renderer.render(scene, camera);
    };

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      // Phones resize the window when their toolbars slide; the canvas is
      // sized to the largest viewport, so this only runs on real changes.
      if (w === width && h === height) return;
      width = w;
      height = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (fluid) {
        fluid.resize(w, h);
        flowScale.copy(fluid.simTexel).multiplyScalar(2 * FLOW_TIME);
      }
      if (reduced) {
        place((camera.aspect >= 0.8 ? layouts : layoutsCompact)[0], 1);
        draw();
      }
    };

    if (!reduced && Fluid.supported(renderer)) {
      try {
        fluid = new Fluid(renderer, compact ? COMPACT_FLUID : WIDE_FLUID, el.clientWidth || 1, el.clientHeight || 1);
      } catch {
        fluid = null;
      }
    }
    resize();
    window.addEventListener("resize", resize);

    if (reduced) {
      // One still frame: the hero's shape, no movement, no liquid.
      draw();
      return () => {
        window.removeEventListener("resize", resize);
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    }

    // Input. Positions are 0 to 1 across the canvas, y up, as the fluid expects.
    const pointer = { x: 0.5, y: 0.5, dx: 0, dy: 0, seen: false, downX: 0, downY: 0, downAt: 0 };
    const splashes: { x: number; y: number; strength: number }[] = [];
    let lastInput = 0;

    const onPointerMove = (event: PointerEvent) => {
      sceneState.pointerX = (event.clientX / window.innerWidth) * 2 - 1;
      sceneState.pointerY = (event.clientY / window.innerHeight) * 2 - 1;
      const x = event.clientX / Math.max(1, width);
      const y = 1 - event.clientY / Math.max(1, height);
      if (pointer.seen) {
        pointer.dx += x - pointer.x;
        pointer.dy += y - pointer.y;
      }
      pointer.x = x;
      pointer.y = y;
      pointer.seen = true;
      lastInput = performance.now();
    };
    const onPointerDown = (event: PointerEvent) => {
      pointer.x = event.clientX / Math.max(1, width);
      pointer.y = 1 - event.clientY / Math.max(1, height);
      pointer.dx = 0;
      pointer.dy = 0;
      pointer.seen = true;
      pointer.downX = event.clientX;
      pointer.downY = event.clientY;
      pointer.downAt = performance.now();
    };
    const onPointerUp = (event: PointerEvent) => {
      // A tap on a touch screen splashes the liquid; a drag or a scroll does not.
      if (event.pointerType === "mouse") return;
      const moved = Math.hypot(event.clientX - pointer.downX, event.clientY - pointer.downY);
      if (moved > 12 || performance.now() - pointer.downAt > 400) return;
      splashes.push({ x: event.clientX / Math.max(1, width), y: 1 - event.clientY / Math.max(1, height), strength: 1.3 });
      lastInput = performance.now();
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });

    let inkClock = 0;
    const ink = (shift = 0, scale = 1): Ink => {
      const t = inkClock + shift;
      const i = Math.floor(t) % INKS.length;
      const a = INKS[i];
      const b = INKS[(i + 1) % INKS.length];
      const f = smooth(0, 1, t - Math.floor(t));
      return [(a[0] + (b[0] - a[0]) * f) * scale, (a[1] + (b[1] - a[1]) * f) * scale, (a[2] + (b[2] - a[2]) * f) * scale];
    };

    const splash = (f: Fluid, x: number, y: number, strength: number) => {
      const n = 7;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * TAU + Math.random() * 0.5;
        const dx = Math.cos(a);
        const dy = Math.sin(a);
        const amount = 0.7 + 0.25 * strength;
        f.splat(x + dx * 0.018, y + dy * 0.018 * camera.aspect, dx * 1100 * strength, dy * 1100 * strength, ink(k * 0.45, amount), 0.7);
      }
    };

    const centre = new Vector3();
    const sculpture = () => {
      centre.copy(rig.position).project(camera);
      return { x: centre.x * 0.5 + 0.5, y: centre.y * 0.5 + 0.5 };
    };

    let born = -1;
    let last = performance.now();
    let lastStage = -1;
    let lastIntro = -1;
    let lastSection = 0;
    let lastSplat = -Infinity;
    let lastScrollSplat = 0;
    let lastAmbient = 0;
    let liquid = 0;
    let fluidAwake = false;
    let raf = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
      last = now;

      // Wait for the intro to lift, then pull the particles together.
      if (born < 0 && !introRunning()) {
        born = now;
        lastInput = now;
        const s = sculpture();
        splashes.push({ x: s.x, y: s.y, strength: 1.5 });
      }
      const intro = born < 0 ? 0 : clamp01((now - born) / 2600);

      const stage = Math.min(stages.length - 1, Math.max(0, sceneState.stage));
      const i = Math.min(Math.floor(stage), stages.length - 2);
      const t = smooth(0.15, 0.85, stage - i);

      if (stage !== lastStage || intro !== lastIntro) {
        const a = stages[i];
        const b = stages[i + 1];
        const pull = 1 - Math.pow(1 - intro, 3);
        for (let j = 0; j < positions.length; j++) {
          const target = a[j] + (b[j] - a[j]) * t;
          positions[j] = intro < 1 ? start[j] + (target - start[j]) * pull : target;
        }
        geometry.attributes.position.needsUpdate = true;
        lastStage = stage;
        lastIntro = intro;
      }

      const list = camera.aspect >= 0.8 ? layouts : layoutsCompact;
      const layout = mix(list[i], list[i + 1], t);
      place(layout, 0.06);
      const uOpacity = material.uniforms.uOpacity;
      uOpacity.value += (layout.opacity * clamp01(intro * 1.8) - uOpacity.value) * 0.08;
      liquid += (layout.liquid - liquid) * 0.05;

      points.rotation.y += 0.0016;
      tilt.rotation.x += (sceneState.pointerY * 0.26 - tilt.rotation.x) * 0.04;
      tilt.rotation.y += (sceneState.pointerX * 0.4 - tilt.rotation.y) * 0.04;
      material.uniforms.uTime.value = now / 1000;

      if (fluid && born >= 0) {
        const f = fluid;
        let splatted = false;

        if (pointer.dx !== 0 || pointer.dy !== 0) {
          inkClock += dt / 1.6;
          const aspect = camera.aspect;
          const dx = (aspect < 1 ? pointer.dx * aspect : pointer.dx) * FORCE;
          const dy = (aspect > 1 ? pointer.dy / aspect : pointer.dy) * FORCE;
          f.splat(pointer.x, pointer.y, dx, dy, ink());
          pointer.dx = 0;
          pointer.dy = 0;
          splatted = true;
        }

        while (splashes.length) {
          const s = splashes.pop()!;
          splash(f, s.x, s.y, s.strength);
          splatted = true;
        }

        // Each new section gets a ripple around the shape.
        const section = Math.round(stage);
        if (section !== lastSection) {
          lastSection = section;
          const s = sculpture();
          splash(f, s.x, s.y, 0.55);
          splatted = true;
        }

        // Scrolling drags the liquid with the page, so the shape wobbles.
        const v = sceneState.velocity;
        if (Math.abs(v) > 0.6 && now - lastScrollSplat > 70) {
          lastScrollSplat = now;
          const s = sculpture();
          const spread = 0.14;
          const push = Math.max(-1, Math.min(1, v / 40));
          f.splat(
            s.x + (Math.random() - 0.5) * spread,
            s.y + (Math.random() - 0.5) * spread,
            (Math.random() - 0.5) * 300,
            push * 1500,
            ink(0.3, 0.35 * Math.abs(push)),
            1.4,
          );
          splatted = true;
        }

        // Left alone, the hero and the closing section keep a slow current going.
        const calm = stage < 1.5 || stage > 9.4;
        if (calm && now - lastInput > 2600 && now - lastAmbient > 2400) {
          lastAmbient = now;
          inkClock += 0.7;
          const s = sculpture();
          const a = Math.random() * TAU;
          f.splat(s.x + Math.cos(a) * 0.09, s.y + Math.sin(a) * 0.09, -Math.sin(a) * 520, Math.cos(a) * 520, ink(0, 0.55), 1.6);
          splatted = true;
        }

        if (splatted) lastSplat = now;
        const awake = now - lastSplat < 7000;
        if (awake) {
          f.step(dt);
          material.uniforms.uFlow.value = f.velocityTexture;
        } else if (fluidAwake) {
          // Fully settled: clear it and stop spending frames on it.
          f.clear();
          material.uniforms.uFlow.value = null;
        }
        fluidAwake = awake;

        renderer.setRenderTarget(null);
        renderer.clear();
        if (awake) f.draw(liquid);
        renderer.render(scene, camera);
      } else {
        draw();
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("visibilitychange", onVisibility);
      fluid?.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} className="scene" aria-hidden="true" />;
}
