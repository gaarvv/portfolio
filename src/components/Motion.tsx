"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { scrollToTarget, setLenis } from "@/lib/scroll";

/** Motion is for anyone who hasn't asked for less of it. */
const MOVE = "(prefers-reduced-motion: no-preference)";
/** Magnetic buttons need a mouse. */
const FINE = "(hover: hover) and (pointer: fine)";
/** How long the name takes to run one copy of itself (half the track) across the first screen. */
const NAME_LAP = 26_000;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Everything on the page that moves, in one place:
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
 * None of it runs on every frame while the page is still. The name is a Web
 * Animation, which the browser runs on the graphics card, and scrolling only
 * turns it round or speeds it up. Lenis sleeps until the page is scrolled.
 * The footer works from the scroll position Lenis already knows, and measures
 * the page only when its size changes, so phones are never made to lay the
 * page out again just to move it.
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

    // Lenis runs its own frames, and only while the page is moving.
    const lenis = new Lenis({ lerp: 0.1, stopInertiaOnNavigate: true, autoRaf: true });
    setLenis(lenis);
    cleanups.push(() => {
      setLenis(null);
      lenis.destroy();
    });

    // The name on the first screen: one copy of it across, then round again.
    const hero = document.querySelector<HTMLElement>(".hero");
    const track = document.querySelector<HTMLElement>("[data-marquee-track]");
    const name = track?.animate([{ transform: "translate3d(0, 0, 0)" }, { transform: "translate3d(-50%, 0, 0)" }], {
      duration: NAME_LAP,
      iterations: Infinity,
    });
    if (name) {
      // Start far into the loop, so running it backwards never reaches the start, where it would stop.
      name.currentTime = NAME_LAP * 10_000;
      // It rests while the first screen is out of view.
      const watch = new IntersectionObserver(([entry]) => (entry.isIntersecting ? name.play() : name.pause()));
      if (hero) watch.observe(hero);
      cleanups.push(() => {
        watch.disconnect();
        name.cancel();
      });
    }
    // Forwards runs the name to the left, as the page goes down; scrolling up turns it round.
    let direction = 1;
    let rate = 1;

    // The footer rising, worked out from where it sits on the page, which is measured only when that changes.
    const footer = document.querySelector<HTMLElement>(".footer");
    const curve = document.querySelector<HTMLElement>(".curve__shape");
    const inner = document.querySelector<HTMLElement>("[data-footer-inner]");
    let footerTop = 0;
    let footerHeight = 1;
    let screen = 1;
    let risen = -1;
    const placeFooter = () => {
      if (!curve || !inner) return;
      const top = footerTop - lenis.scroll;
      const next = top < screen ? clamp((screen - top) / Math.min(footerHeight, screen), 0, 1) : 0;
      if (next === risen) return;
      risen = next;
      curve.style.transform = `scaleY(${1 - risen})`;
      inner.style.transform = `translate3d(0, ${(risen - 1) * 30}%, 0)`;
    };
    const measure = () => {
      screen = window.innerHeight;
      if (footer) {
        footerTop = footer.getBoundingClientRect().top + window.scrollY;
        footerHeight = footer.offsetHeight || 1;
      }
      placeFooter();
    };
    // Called once on its own as it starts, then whenever the page's height changes.
    const resized = new ResizeObserver(measure);
    resized.observe(document.body);
    window.addEventListener("resize", measure);
    cleanups.push(() => {
      resized.disconnect();
      window.removeEventListener("resize", measure);
    });

    const scrolled = () => {
      if (lenis.direction) direction = lenis.direction > 0 ? 1 : -1;
      const next = direction * (1 + clamp(Math.abs(lenis.velocity) / 12, 0, 4));
      // Small changes in speed aren't worth sending to the graphics card, but the speed it settles at is.
      if (name && (Math.abs(next - rate) > 0.05 || (lenis.velocity === 0 && next !== rate))) {
        rate = next;
        name.updatePlaybackRate(rate);
      }
      placeFooter();
    };
    cleanups.push(lenis.on("scroll", scrolled));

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
