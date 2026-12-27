/*
 * LightPillar, from React Bits (https://reactbits.dev/r/LightPillar-TS-CSS.json). Its props,
 * shaders and drawing are as published. Changed: it draws in a Web Worker where the browser
 * can (light-pillar/worker.ts) and on the page where it can't (light-pillar/engine.ts), and
 * not at all where WebGL2 would run only in software. Added: `x` and `power`, which move and
 * dim it with a glide, and `scrollRush`, which spins it faster while the page scrolls.
 * Copyright (c) 2026 David Haz. MIT + Commons Clause License Condition v1.0:
 * see THIRD_PARTY_NOTICES.md for the full licence.
 */
/* eslint-disable */
'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import type { Engine, Message, Settings, Size } from './light-pillar/engine';
import type { Failed, Start } from './light-pillar/worker';

import './LightPillar.css';

export interface LightPillarProps {
  topColor?: string;
  bottomColor?: string;
  intensity?: number;
  rotationSpeed?: number;
  flow?: number;
  interactive?: boolean;
  clickPulse?: boolean;
  glowAmount?: number;
  bloom?: number;
  pillarWidth?: number;
  pillarHeight?: number;
  pillarRotation?: number;
  twist?: number;
  detail?: number;
  noiseIntensity?: number;
  fade?: number;
  intro?: boolean;
  mixBlendMode?: CSSProperties['mixBlendMode'];
  quality?: 'low' | 'medium' | 'high';
  resolution?: number;
  lightMode?: boolean;
  paused?: boolean;
  /** Where the pillar stands, as a share of the width from the left. Changes glide. */
  x?: number;
  /** Brightness from 0 to 1. Changes fade. */
  power?: number;
  /** Turn faster for a moment while the page scrolls. */
  scrollRush?: boolean;
  className?: string;
  style?: CSSProperties;
}

const QUALITY: Record<string, number> = { low: 0.35, medium: 0.5, high: 0.6 };
const MIN_SCALE = 0.25;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Any CSS colour as RGB from 0 to 1, read by painting it on a one-pixel canvas. */
const colorCache = new Map<string, number[]>();
let probe: CanvasRenderingContext2D | null | undefined;
const toRgb = (value: string): number[] => {
  const known = colorCache.get(value);
  if (known) return known;
  if (probe === undefined) probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  let rgb = [1, 1, 1];
  if (probe) {
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = '#ffffff';
    probe.fillStyle = value;
    probe.fillRect(0, 0, 1, 1);
    const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
    rgb = [r / 255, g / 255, b / 255];
  }
  colorCache.set(value, rgb);
  return rgb;
};

const makeCanvas = (container: HTMLElement) => {
  const canvas = document.createElement('canvas');
  canvas.className = 'light-pillar-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);
  return canvas;
};

const LightPillar = ({
  topColor = '#5227FF',
  bottomColor = '#FF9FFC',
  intensity = 1.0,
  rotationSpeed = 0.3,
  flow = 1,
  interactive = true,
  clickPulse = true,
  glowAmount = 0.002,
  bloom = 0.5,
  pillarWidth = 3.0,
  pillarHeight = 0.4,
  pillarRotation = 25,
  twist = 0.4,
  detail = 4,
  noiseIntensity = 0.5,
  fade = 0,
  intro = true,
  mixBlendMode = 'screen',
  quality = 'high',
  resolution,
  lightMode = false,
  paused = false,
  x = 0.5,
  power = 1,
  scrollRush = false,
  className = '',
  style
}: LightPillarProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sendRef = useRef<((message: Message) => void) | null>(null);
  const propsRef = useRef<Omit<Settings, 'topColor' | 'bottomColor' | 'reduce'> & { top: string; bottom: string }>(null as never);
  propsRef.current = {
    top: String(topColor),
    bottom: String(bottomColor),
    intensity: Math.max(0, intensity),
    rotationSpeed,
    flow,
    interactive,
    clickPulse,
    glowAmount: Math.max(0, glowAmount),
    bloom: Math.max(0, bloom),
    pillarWidth: Math.max(0.05, pillarWidth),
    pillarHeight,
    pillarRotation,
    twist,
    detail: Math.round(clamp(detail, 1, 6)),
    noiseIntensity: Math.max(0, noiseIntensity),
    fade: clamp(fade, 0, 1),
    intro,
    scale: clamp(resolution ?? QUALITY[quality] ?? QUALITY.high, MIN_SCALE, 2),
    lightMode,
    paused,
    x: clamp(x, -0.5, 1.5),
    power: clamp(power, 0, 1)
  };

  /** The settings as the renderer takes them: colours as numbers, and the system's motion setting. */
  const settings = (): Settings => {
    const { top, bottom, ...rest } = propsRef.current;
    return {
      ...rest,
      topColor: toRgb(top),
      bottomColor: toRgb(bottom),
      reduce: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    };
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let canvas = makeCanvas(container);
    let engine: Engine | null = null;
    let gone = false;
    let shown = true;
    let onScreen = true;

    const size = (): Size => ({
      width: Math.max(1, container.clientWidth),
      height: Math.max(1, container.clientHeight),
      ratio: Math.min(window.devicePixelRatio || 1, 2)
    });

    /**
     * Draws on the page instead, its code fetched only then. `fresh`: on a new canvas,
     * because the first one was handed to the worker.
     */
    const onPage = (fresh: boolean) => {
      import('./light-pillar/engine').then(
        ({ startEngine }) => {
          if (gone) return;
          if (fresh) {
            canvas.remove();
            canvas = makeCanvas(container);
          }
          engine = startEngine(canvas, settings(), size());
          if (engine && !shown) engine.send({ type: 'visible', visible: false });
        },
        () => {
          // The code didn't arrive: no light.
        }
      );
    };

    if (typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' && 'transferControlToOffscreen' in canvas) {
      try {
        const worker = new Worker(new URL('./light-pillar/worker.ts', import.meta.url), { type: 'module' });
        const offscreen = canvas.transferControlToOffscreen();
        const start: Start = { type: 'start', canvas: offscreen, settings: settings(), size: size() };
        worker.postMessage(start, [offscreen]);
        const fail = (retry: boolean) => {
          worker.terminate();
          engine = null;
          if (gone) return;
          if (retry) onPage(true);
          else canvas.remove();
        };
        worker.onmessage = (event: MessageEvent<Failed>) => {
          if (event.data?.type === 'failed') fail(event.data.retry);
        };
        worker.onerror = () => fail(true);
        engine = { send: message => worker.postMessage(message), destroy: () => worker.terminate() };
      } catch {
        onPage(true);
      }
    } else {
      onPage(false);
    }

    const send = (message: Message) => engine?.send(message);
    sendRef.current = send;

    const locate = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      return { x, y, inside: x >= 0 && y >= 0 && x <= rect.width && y <= rect.height };
    };
    const onPointerMove = (event: PointerEvent) => send({ type: 'pointer', ...locate(event) });
    const onPointerDown = (event: PointerEvent) => {
      const point = locate(event);
      if (point.inside) send({ type: 'pulse', x: point.x, y: point.y });
    };
    const onPointerLeave = () => send({ type: 'pointer', x: 0, y: 0, inside: false });

    // It draws only while it's on screen and the tab is showing.
    const update = () => {
      const next = onScreen && !document.hidden;
      if (next === shown) return;
      shown = next;
      send({ type: 'visible', visible: shown });
    };
    const resizeObserver = new ResizeObserver(() => send({ type: 'size', size: size() }));
    resizeObserver.observe(container);
    const intersection = new IntersectionObserver(entries => {
      onScreen = entries.some(entry => entry.isIntersecting);
      update();
    });
    intersection.observe(container);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', update);

    // Scrolling spins it: how far the page moved, in screens, once a frame at most.
    let lastY = window.scrollY;
    let moved = 0;
    let tick = 0;
    const flush = () => {
      tick = 0;
      if (moved > 0) send({ type: 'scroll', amount: moved });
      moved = 0;
    };
    const onScroll = () => {
      const y = window.scrollY;
      moved += Math.abs(y - lastY) / Math.max(1, window.innerHeight);
      lastY = y;
      if (!tick) tick = requestAnimationFrame(flush);
    };
    if (scrollRush) window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(tick);
      window.removeEventListener('scroll', onScroll);
      gone = true;
      sendRef.current = null;
      resizeObserver.disconnect();
      intersection.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', update);
      engine?.destroy();
      engine = null;
      canvas.remove();
    };
  }, []);

  // New props reach the light, which draws a frame for them even while it is still.
  useEffect(() => {
    sendRef.current?.({ type: 'settings', settings: settings() });
  });

  return (
    <div
      ref={containerRef}
      className={`light-pillar-container${className ? ` ${className}` : ''}`}
      style={{ mixBlendMode, ...style }}
    />
  );
};

export default LightPillar;
