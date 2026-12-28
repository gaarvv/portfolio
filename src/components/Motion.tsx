"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { isStill } from "@/lib/motion";
import { scrollToTarget, setLenis } from "@/lib/scroll";

/** Motion is for anyone who hasn't asked for less of it. */
const MOVE = "(prefers-reduced-motion: no-preference)";
/** Magnetic buttons need a mouse. */
const FINE = "(hover: hover) and (pointer: fine)";
/** How fast the name runs across the first screen: half the track (one copy of the name) per 26 s. */
const NAME_SPEED = 50 / 26_000;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Everything on the page that moves, in one place and one frame loop, so
 * nothing competes for frames:
 *
 * - The smooth scroll (Lenis), which leaves the browser's own scroll in
 *   charge: the scrollbar, keys and find-in-page all still work.
 * - The name on the first screen, which runs on by itself, turns round when
 *   the page is scrolled back up, and speeds up with a fast scroll.
 * - The white page curving away as the footer rises, and the footer's words
 *   sliding up behind it.
 * - Headings that rise a word at a time as they come into view.
 * - Buttons that lean towards the pointer.
 * - Links to parts of the page, which glide there and move the focus along.
 *
 * With reduced motion none of it runs, and the page is plain and still. It
 * renders nothing itself.
 */
export function Motion() {
  useEffect(() => {
    const root = document.documentElement;
    const moving = window.matchMedia(MOVE).matches;
    const cleanups: (() => void)[] = [];

    // Links to parts of the page: glide there, then move the focus there too.
    const jump = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || link.closest(".menu")) return;
      const id = link.getAttribute("href")!.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      event.preventDefault();
      scrollToTarget(id === "top" ? "top" : target);
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    };
    document.addEventListener("click", jump);
    cleanups.push(() => document.removeEventListener("click", jump));

    // Headings that rise a word at a time, once, as they come into view.
    const reveals = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute("data-in", "");
          reveal.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    reveals.forEach((el) => reveal.observe(el));
    // Mark the page ready for reveals only now, so without this script every word simply shows.
    root.setAttribute("data-reveals", "");
    cleanups.push(() => reveal.disconnect());

    if (!moving) {
      return () => cleanups.forEach((cleanup) => cleanup());
    }

    const lenis = new Lenis({ lerp: 0.1, stopInertiaOnNavigate: true });
    setLenis(lenis);
    cleanups.push(() => {
      setLenis(null);
      lenis.destroy();
    });

    // The name on the first screen.
    const hero = document.querySelector<HTMLElement>(".hero");
    const track = document.querySelector<HTMLElement>("[data-marquee-track]");
    let heroInView = true;
    if (hero) {
      const watch = new IntersectionObserver(([entry]) => (heroInView = entry.isIntersecting));
      watch.observe(hero);
      cleanups.push(() => watch.disconnect());
    }
    let x = 0;
    let direction = -1;

    // The footer rising.
    const footer = document.querySelector<HTMLElement>(".footer");
    const curve = document.querySelector<HTMLElement>(".curve__shape");
    const inner = document.querySelector<HTMLElement>("[data-footer-inner]");

    let last = performance.now();
    let frame = 0;
    const loop = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      lenis.raf(now);
      if (lenis.direction) direction = lenis.direction > 0 ? -1 : 1;

      if (track && heroInView && !isStill()) {
        const boost = 1 + clamp(Math.abs(lenis.velocity) / 12, 0, 4);
        x += direction * dt * NAME_SPEED * boost;
        if (x <= -50) x += 50;
        if (x > 0) x -= 50;
        track.style.transform = `translate3d(${x}%, 0, 0)`;
      }

      if (footer && curve && inner) {
        const top = footer.getBoundingClientRect().top;
        const height = window.innerHeight;
        if (top < height) {
          const risen = clamp((height - top) / Math.min(footer.offsetHeight, height), 0, 1);
          curve.style.transform = `scaleY(${1 - risen})`;
          inner.style.transform = `translate3d(0, ${(risen - 1) * 30}%, 0)`;
        }
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    cleanups.push(() => cancelAnimationFrame(frame));

    // Buttons that lean towards the pointer, and their labels a little further.
    if (window.matchMedia(FINE).matches) {
      const magnets = document.querySelectorAll<HTMLElement>("[data-magnetic]");
      magnets.forEach((el) => {
        const label = el.querySelector<HTMLElement>("[data-magnetic-label]");
        const pull = el.classList.contains("round") || el.classList.contains("burger") ? 0.35 : 0.25;
        let box: DOMRect | null = null;
        const enter = () => {
          box = el.getBoundingClientRect();
        };
        const move = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          box ??= el.getBoundingClientRect();
          const dx = event.clientX - (box.left + box.width / 2);
          const dy = event.clientY - (box.top + box.height / 2);
          el.style.transform = `translate3d(${dx * pull}px, ${dy * pull}px, 0)`;
          if (label) label.style.transform = `translate3d(${dx * pull * 0.5}px, ${dy * pull * 0.5}px, 0)`;
        };
        const leave = () => {
          box = null;
          el.style.transform = "";
          if (label) label.style.transform = "";
        };
        el.addEventListener("pointerenter", enter);
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          el.removeEventListener("pointerenter", enter);
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        });
      });
    }

    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  return null;
}
