/*
 * Draws LightPillar (see engine.ts) in a Web Worker, on the canvas the component hands over,
 * so setting up WebGL and drawing each frame never hold up the page's main thread.
 * Copyright (c) 2026 David Haz. MIT + Commons Clause License Condition v1.0:
 * see THIRD_PARTY_NOTICES.md for the full licence.
 */
import { startEngine, type Engine, type Message, type Settings, type Size } from './engine';

export type Start = { type: 'start'; canvas: OffscreenCanvas; settings: Settings; size: Size };

/** Sent back when the light can't start here. `retry`: it could on the page instead. */
export type Failed = { type: 'failed'; retry: boolean };

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<Start | Message>) => void) | null;
  postMessage: (message: Failed) => void;
};

let engine: Engine | null = null;

scope.onmessage = event => {
  const message = event.data;
  if (message.type !== 'start') {
    engine?.send(message);
    return;
  }
  engine = startEngine(message.canvas, message.settings, message.size);
  if (engine) return;
  // No WebGL2 on a canvas in a worker (older Safari) can still draw on the page. WebGL2 here
  // only in software, on the processor, would be slow anywhere, so that isn't tried.
  let plain: WebGL2RenderingContext | null = null;
  try {
    plain = new OffscreenCanvas(1, 1).getContext('webgl2');
  } catch {
    plain = null;
  }
  plain?.getExtension('WEBGL_lose_context')?.loseContext();
  scope.postMessage({ type: 'failed', retry: !plain });
};
