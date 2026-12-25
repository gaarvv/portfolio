"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { introRunning, sceneState } from "@/lib/scene-state";

type Anchor = { y: number; stage: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const docTop = (el: HTMLElement) => el.getBoundingClientRect().top + window.scrollY;

/**
 * Drives everything that follows the scroll, in one frame loop: smooth
 * scrolling (Lenis), the particle formation for each section, the word-by-word
 * statement, the services sequence, the sideways project gallery, counters,
 * heading reveals, the skills band and the header. It only adds behaviour:
 * without it, or with reduced motion, every section is a plain readable block.
 */
export function ScrollEngine() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Must match the media query on the pinned gallery in globals.css.
    const pinnable = window.matchMedia("(min-width: 64rem) and (min-height: 40rem)");
    root.classList.add("is-ready");
    if (reduced) root.classList.add("is-still");

    const lenis = reduced ? null : new Lenis({ lerp: 0.085 });
    sceneState.lenis = lenis;
    // Hold the page still under the intro; it lets go when the intro lifts.
    let heldForIntro = false;
    if (lenis && introRunning()) {
      lenis.stop();
      heldForIntro = true;
    }

    const hero = document.querySelector<HTMLElement>("[data-hero]");
    const services = document.querySelector<HTMLElement>("[data-services]");
    const serviceItems = services ? Array.from(services.querySelectorAll<HTMLElement>("[data-service]")) : [];
    const serviceIndex = document.querySelector<HTMLElement>("[data-service-index]");
    const projects = document.querySelector<HTMLElement>("[data-projects]");
    const track = projects?.querySelector<HTMLElement>("[data-track]") ?? null;
    const cards = track ? Array.from(track.querySelectorAll<HTMLElement>("[data-card]")) : [];
    const statement = document.querySelector<HTMLElement>("[data-statement]");
    const words = statement ? Array.from(statement.querySelectorAll<HTMLElement>("[data-word]")) : [];
    const marquee = document.querySelector<HTMLElement>("[data-marquee]");

    let vh = window.innerHeight;
    let vw = window.innerWidth;
    let anchors: Anchor[] = [];
    let heroHeight = 1;
    let servicesTop = 0;
    let servicesStep = 1;
    let servicesRange = 1;
    let projectsTop = 0;
    let travel = 0;
    let pinned = false;
    let cardCentres: number[] = [];
    let statementTop = 0;
    let statementHeight = 1;
    let marqueeHalf = 0;
    let lastY = -1;

    const measure = () => {
      vh = window.innerHeight;
      vw = window.innerWidth;

      pinned = !reduced && pinnable.matches && !!track;
      if (projects && track) {
        if (pinned) {
          travel = Math.max(0, track.scrollWidth - vw);
          projects.style.height = `${Math.round(travel + vh)}px`;
          cardCentres = cards.map((c) => c.offsetLeft + c.offsetWidth / 2);
        } else {
          projects.style.height = "";
          track.style.transform = "";
          cards.forEach((c) => (c.style.transform = ""));
        }
      }

      anchors = [];
      document.querySelectorAll<HTMLElement>("[data-stage]").forEach((el) => {
        const stage = Number(el.dataset.stage);
        const steps = Number(el.dataset.stageCount ?? 1);
        const top = docTop(el);
        if (steps > 1 && !reduced) {
          const step = Math.max(1, el.offsetHeight - vh) / (steps - 1);
          for (let k = 0; k < steps; k++) anchors.push({ y: top + k * step, stage: stage + k });
        } else {
          anchors.push({ y: Math.max(0, top - vh * 0.45), stage });
        }
      });
      anchors.sort((a, b) => a.y - b.y);

      heroHeight = hero?.offsetHeight || vh;
      if (services) {
        servicesTop = docTop(services);
        servicesRange = Math.max(1, services.offsetHeight - vh);
        servicesStep = servicesRange / Math.max(1, serviceItems.length - 1);
      }
      if (projects) projectsTop = docTop(projects);
      if (statement) {
        statementTop = docTop(statement);
        statementHeight = statement.offsetHeight;
      }
      marqueeHalf = marquee ? marquee.scrollWidth / 2 : 0;
      lastY = -1;
    };

    const stageAt = (y: number) => {
      if (!anchors.length || y <= anchors[0].y) return anchors[0]?.stage ?? 0;
      for (let i = 0; i < anchors.length - 1; i++) {
        const a = anchors[i];
        const b = anchors[i + 1];
        if (y < b.y) return a.stage + ((y - a.y) / Math.max(1, b.y - a.y)) * (b.stage - a.stage);
      }
      return anchors[anchors.length - 1].stage;
    };

    let active = -1;
    let velocity = 0;
    let previousY = window.scrollY;
    let headerHidden = false;
    let cardsSettled = true;
    const lit = new Float32Array(words.length).fill(-1);

    const update = () => {
      const y = window.scrollY;
      const moved = y !== lastY;
      const delta = lastY < 0 ? 0 : y - lastY;
      lastY = y;

      if (moved) {
        sceneState.stage = stageAt(y);

        // The header steps aside while you read down the page, and comes back when you scroll up.
        if (!reduced) {
          if (!headerHidden && delta > 4 && y > vh * 0.6 && !root.classList.contains("menu-open")) {
            headerHidden = true;
            root.classList.add("header-hidden");
          } else if (headerHidden && (delta < -4 || y < vh * 0.6)) {
            headerHidden = false;
            root.classList.remove("header-hidden");
          }
        }
      }
      if (reduced) return;

      if (moved) {
        if (hero && y < heroHeight * 1.2) hero.style.setProperty("--hero-p", clamp(y / heroHeight, 0, 1).toFixed(4));

        // The statement lights up word by word as it crosses the screen.
        if (words.length) {
          const p = (y + vh * 0.85 - statementTop) / (statementHeight + vh * 0.35);
          const reach = p * words.length;
          for (let i = 0; i < words.length; i++) {
            const v = clamp(reach - i, 0, 1);
            if (v !== lit[i]) {
              lit[i] = v;
              words[i].style.opacity = String(0.14 + v * 0.86);
            }
          }
        }

        // Services: one at a time while the panel is pinned.
        if (services && serviceItems.length) {
          const idx = clamp(Math.round((y - servicesTop) / servicesStep), 0, serviceItems.length - 1);
          if (idx !== active) {
            serviceItems.forEach((el, i) => el.classList.toggle("is-active", i === idx));
            if (serviceIndex) serviceIndex.textContent = String(idx + 1).padStart(2, "0");
            active = idx;
          }
          services.style.setProperty("--progress", clamp((y - servicesTop) / servicesRange, 0, 1).toFixed(4));
        }
      }

      // Projects: vertical scroll slides the gallery sideways; cards turn away
      // from the centre and lean with the speed, like something dragged through water.
      if (pinned && track && (moved || !cardsSettled)) {
        const x = clamp(y - projectsTop, 0, travel);
        const lean = Math.abs(velocity) > 0.05 ? clamp(-velocity * 0.18, -7, 7) : 0;
        cardsSettled = lean === 0;
        track.style.transform = `translate3d(${-x}px, 0, 0)`;
        cards.forEach((card, i) => {
          const d = clamp((cardCentres[i] - x - vw / 2) / vw, -1.2, 1.2);
          card.style.transform = `perspective(1400px) rotateY(${(-d * 22).toFixed(2)}deg) translateZ(${(-Math.abs(d) * 90).toFixed(1)}px) skewX(${lean.toFixed(2)}deg)`;
        });
      }
    };

    // Counters run once, from zero, when they come into view.
    const counters = Array.from(document.querySelectorAll<HTMLElement>("[data-count]"));
    const countObserver =
      !reduced && "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                const el = entry.target as HTMLElement;
                countObserver?.unobserve(el);
                const to = Number(el.dataset.count);
                const t0 = performance.now();
                const tick = (now: number) => {
                  const k = clamp((now - t0) / 1700, 0, 1);
                  const eased = k === 1 ? 1 : 1 - Math.pow(2, -10 * k);
                  el.textContent = String(Math.round(to * eased));
                  if (k < 1) requestAnimationFrame(tick);
                };
                requestAnimationFrame(tick);
              }
            },
            { threshold: 0.7 },
          )
        : null;
    counters.forEach((el) => {
      if (!countObserver || el.getBoundingClientRect().top < vh) return;
      el.textContent = "0";
      countObserver.observe(el);
    });

    // Headings rise into place as they arrive.
    const revealObserver =
      !reduced && "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                entry.target.classList.add("is-in");
                revealObserver?.unobserve(entry.target);
              }
            },
            { rootMargin: "0px 0px -10% 0px" },
          )
        : null;
    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
      if (revealObserver) revealObserver.observe(el);
      else el.classList.add("is-in");
    });

    // The skills band only runs while it is on screen.
    let marqueeVisible = false;
    const marqueeObserver =
      marquee && !reduced && "IntersectionObserver" in window
        ? new IntersectionObserver((entries) => {
            marqueeVisible = entries[entries.length - 1].isIntersecting;
          })
        : null;
    if (marquee) marqueeObserver?.observe(marquee);

    // In-page links: smooth, aware of the sideways gallery, and they move focus
    // to where they lead so keyboard and screen reader users arrive there too.
    const targetY = (el: HTMLElement) => {
      if (pinned && track?.contains(el)) {
        const card = el.closest<HTMLElement>("[data-card]") ?? el;
        return projectsTop + clamp(card.offsetLeft + card.offsetWidth / 2 - vw / 2, 0, travel);
      }
      return Math.max(0, docTop(el));
    };
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      const hash = link?.getAttribute("href") ?? "";
      if (hash.length < 2) return;
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!target) return;
      event.preventDefault();
      const y = targetY(target);
      if (lenis) lenis.scrollTo(y, { force: true });
      else window.scrollTo({ top: y });
      history.pushState(null, "", hash);
      if (!target.matches("a[href], button, input, select, textarea, [tabindex]")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick);

    let measureQueued = 0;
    const queueMeasure = () => {
      cancelAnimationFrame(measureQueued);
      measureQueued = requestAnimationFrame(measure);
    };
    const resizeObserver = new ResizeObserver(queueMeasure);
    resizeObserver.observe(document.body);
    window.addEventListener("resize", queueMeasure);
    pinnable.addEventListener("change", queueMeasure);
    document.fonts?.ready.then(queueMeasure);
    measure();

    let raf = 0;
    let lastTime = performance.now();
    let marqueeX = 0;
    let marqueeDir = 1;
    const loop = (time: number) => {
      const dt = Math.min(0.05, (time - lastTime) / 1000);
      lastTime = time;

      if (heldForIntro && !introRunning()) {
        heldForIntro = false;
        if (!root.classList.contains("menu-open")) lenis?.start();
      }
      lenis?.raf(time);

      const y = window.scrollY;
      velocity += (y - previousY - velocity) * 0.2;
      if (Math.abs(velocity) < 0.01) velocity = 0;
      previousY = y;
      sceneState.velocity = velocity;

      update();

      if (marquee && marqueeVisible && marqueeHalf > 0) {
        if (Math.abs(velocity) > 0.5) marqueeDir = velocity > 0 ? 1 : -1;
        marqueeX -= marqueeDir * (55 + Math.min(Math.abs(velocity), 60) * 26) * dt;
        if (marqueeX <= -marqueeHalf) marqueeX += marqueeHalf;
        if (marqueeX > 0) marqueeX -= marqueeHalf;
        marquee.style.transform = `translate3d(${marqueeX.toFixed(1)}px, 0, 0)`;
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(measureQueued);
      resizeObserver.disconnect();
      countObserver?.disconnect();
      revealObserver?.disconnect();
      marqueeObserver?.disconnect();
      document.removeEventListener("click", onClick);
      window.removeEventListener("resize", queueMeasure);
      pinnable.removeEventListener("change", queueMeasure);
      lenis?.destroy();
      sceneState.lenis = null;
      root.classList.remove("is-ready", "is-still", "header-hidden");
    };
  }, []);

  return null;
}
