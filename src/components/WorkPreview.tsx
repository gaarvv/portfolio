"use client";

import { useEffect, useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import { prefersLessMotion, watchLessMotion } from "@/lib/motion";
import { whenSettled } from "@/lib/settled";

type Item = { id: string; tint: string; poster: StaticImageData };

/** Where the list shows a following window: a mouse, and room for it. */
const LIST = "(min-width: 64em) and (hover: hover) and (pointer: fine)";

type Connection = { saveData?: boolean; effectiveType?: string };
const connection = () => (navigator as Navigator & { connection?: Connection }).connection;
/** On a slow connection or with data saving on, demos aren't fetched ahead. */
const thrifty = () => Boolean(connection()?.saveData) || /2g|3g/.test(connection()?.effectiveType ?? "");

/**
 * The demos for the project list.
 *
 * With a mouse: a window follows the pointer over the list, a little behind
 * it, and slides to the demo of the row underneath. A "View" disc stands in
 * for the pointer, keeping close to it, so it floats over the window as the
 * window catches up. Only the demo on show plays.
 *
 * On touch screens and narrow windows, each row is a card (see Work), and
 * the card that's most in view plays its demo, unless motion is reduced.
 *
 * Without scripts, the list still works: every row is a plain link.
 */
export function WorkPreview({ items }: { items: Item[] }) {
  const box = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);

  // The following window.
  useEffect(() => {
    const boxEl = box.current;
    const trackEl = track.current;
    const viewEl = view.current;
    const list = document.querySelector<HTMLElement>("[data-work]");
    if (!boxEl || !trackEl || !viewEl || !list) return;
    const mq = window.matchMedia(LIST);
    const clips = [...trackEl.querySelectorAll("video")];
    const rows = [...list.querySelectorAll<HTMLElement>(".row__link")];

    let active = -1;
    let inside = false;
    const pointer = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    const disc = { x: 0, y: 0 };
    let frame = 0;
    let placed = false;

    const tick = () => {
      at.x += (pointer.x - at.x) * 0.12;
      at.y += (pointer.y - at.y) * 0.12;
      disc.x += (pointer.x - disc.x) * 0.32;
      disc.y += (pointer.y - disc.y) * 0.32;
      boxEl.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`;
      viewEl.style.transform = `translate3d(${disc.x}px, ${disc.y}px, 0)`;
      const settled =
        Math.abs(pointer.x - disc.x) < 0.1 && Math.abs(pointer.y - disc.y) < 0.1 && Math.abs(pointer.x - at.x) < 0.1;
      frame = !inside && settled ? 0 : requestAnimationFrame(tick);
    };
    const run = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const show = (index: number) => {
      if (index === active) return;
      if (active >= 0) {
        clips[active]?.pause();
        rows[active]?.removeAttribute("data-active");
      }
      active = index;
      if (index < 0) {
        boxEl.removeAttribute("data-on");
        viewEl.removeAttribute("data-on");
        list.removeAttribute("data-hovering");
        return;
      }
      rows[index]?.setAttribute("data-active", "");
      list.setAttribute("data-hovering", "");
      trackEl.style.transform = `translate3d(0, ${-index * 100}%, 0)`;
      boxEl.setAttribute("data-on", "");
      viewEl.setAttribute("data-on", "");
      const clip = clips[index];
      if (clip) {
        clip.preload = "auto";
        clip.currentTime = 0;
        clip.play().catch(() => {
          // Autoplay can be refused, or the format unsupported. The poster stays.
        });
      }
    };

    /** The row under the pointer, also after the page scrolls beneath a still pointer. */
    const under = () => {
      const hit = document.elementFromPoint(pointer.x, pointer.y)?.closest<HTMLElement>(".row__link");
      return hit && list.contains(hit) ? Number(hit.dataset.index) : -1;
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (!placed) {
        // The first time, start where the pointer is rather than gliding in from the corner.
        at.x = disc.x = pointer.x;
        at.y = disc.y = pointer.y;
        placed = true;
      }
      const index = under();
      inside = index >= 0;
      show(index);
      run();
    };
    const scrolled = () => {
      if (!placed) return;
      const index = under();
      inside = index >= 0;
      show(index);
      run();
    };
    const leave = () => {
      inside = false;
      show(-1);
    };

    const on = () => {
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("scroll", scrolled, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
    };
    const off = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", scrolled);
      document.documentElement.removeEventListener("pointerleave", leave);
      leave();
    };
    const apply = () => (mq.matches ? on() : off());
    apply();
    mq.addEventListener("change", apply);

    // Fetch the demos as the list comes near, once the first screen has loaded.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || !mq.matches || thrifty()) return;
        clips.forEach((clip) => (clip.preload = "auto"));
        near.disconnect();
      },
      { rootMargin: "600px 0px" },
    );
    const cancel = whenSettled(() => near.observe(list));

    return () => {
      cancel();
      near.disconnect();
      mq.removeEventListener("change", apply);
      off();
      cancelAnimationFrame(frame);
      clips.forEach((clip) => clip.pause());
    };
  }, []);

  // The cards: the one most in view plays.
  useEffect(() => {
    const mq = window.matchMedia(LIST);
    const media = [...document.querySelectorAll<HTMLElement>("[data-row-media]")];
    const clips = media.map((el) => el.querySelector("video"));
    const seen = new Map<number, number>();

    const update = () => {
      let best = -1;
      let most = 0.6;
      if (!mq.matches && !prefersLessMotion() && !connection()?.saveData) {
        seen.forEach((ratio, i) => {
          if (ratio >= most) {
            most = ratio;
            best = i;
          }
        });
      }
      clips.forEach((clip, i) => {
        if (!clip) return;
        if (i === best) {
          clip.preload = "auto";
          clip.play().catch(() => {});
        } else clip.pause();
      });
    };
    const watch = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => seen.set(media.indexOf(entry.target as HTMLElement), entry.intersectionRatio));
        update();
      },
      { threshold: [0, 0.3, 0.6, 0.8, 1] },
    );
    media.forEach((el) => watch.observe(el));
    const playing = (event: Event) => (event.target as HTMLElement).parentElement?.setAttribute("data-playing", "");
    clips.forEach((clip) => clip?.addEventListener("playing", playing));
    const stop = watchLessMotion(update);
    mq.addEventListener("change", update);
    return () => {
      watch.disconnect();
      stop();
      mq.removeEventListener("change", update);
      clips.forEach((clip) => {
        clip?.removeEventListener("playing", playing);
        clip?.pause();
      });
    };
  }, []);

  return (
    <>
      <div ref={box} className="preview" aria-hidden="true">
        <div className="preview__window">
          <div ref={track} className="preview__track">
            {items.map((item) => (
              <div key={item.id} className="preview__slide" style={{ "--tint": item.tint } as React.CSSProperties}>
                <div className="preview__frame">
                  <Image src={item.poster} alt="" sizes="24vw" quality={90} />
                  <video src={`/work/${item.id}.webm`} muted loop playsInline preload="none" tabIndex={-1} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div ref={view} className="preview__view" aria-hidden="true">
        <span>View</span>
      </div>
    </>
  );
}
