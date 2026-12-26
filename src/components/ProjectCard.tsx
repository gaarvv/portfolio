"use client";

import { useEffect, useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import type { Project } from "@/content";
import { isStill, watchStill } from "@/lib/motion";

type Props = {
  project: Project;
  poster: StaticImageData;
  video: string;
  /** The image's displayed width, for next/image to pick a size. */
  sizes: string;
  /** Full width, with the words beside the demo. */
  wide?: boolean;
};

/** The address without its protocol, shown so it's clear where a click goes. */
const host = (url: string) => new URL(url).host;

/**
 * One project: its poster, a demo that plays on hover, and a link to the live
 * site that covers the whole card. The code link sits above that cover.
 *
 * With a mouse, the demo plays while the pointer is over the card or the card
 * has keyboard focus. On touch screens it plays while the card is in view,
 * unless motion is paused or reduced. Until a demo has frames to show, and
 * wherever video can't play, the poster stays.
 */
export function ProjectCard({ project, poster, video, sizes, wide }: Props) {
  const card = useRef<HTMLElement>(null);
  const player = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = card.current;
    const clip = player.current;
    if (!el || !clip) return;

    const hover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    let inView = false;
    let pointed = false;

    const play = () => {
      if (!clip.paused) return;
      clip.preload = "auto";
      clip.play().catch(() => {
        // Autoplay can be refused, or the format unsupported. The poster stays.
      });
    };
    const stop = () => {
      clip.pause();
      el.removeAttribute("data-playing");
      // Back to the start, so the poster and the first frame match next time.
      if (clip.readyState > 0) clip.currentTime = 0;
    };
    const update = () => {
      const want = hover ? pointed : inView && !isStill() && !saveData;
      if (want) play();
      else stop();
    };
    const showing = () => el.setAttribute("data-playing", "");
    clip.addEventListener("playing", showing);

    const enter = () => {
      pointed = true;
      update();
    };
    const leave = () => {
      pointed = false;
      update();
    };
    const focusOut = (event: FocusEvent) => {
      if (!el.contains(event.relatedTarget as Node | null)) leave();
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("focusin", enter);
    el.addEventListener("focusout", focusOut);

    // Near the screen, a mouse user is likely to hover, so the demo starts loading.
    // On touch screens, most of the card must be in view to play.
    const watch = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (hover && inView && !saveData) clip.preload = "auto";
        if (!hover) update();
      },
      hover ? { rootMargin: "300px 0px" } : { threshold: 0.6 },
    );
    watch.observe(el);
    const stopWatching = watchStill(update);

    return () => {
      watch.disconnect();
      stopWatching();
      clip.removeEventListener("playing", showing);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("focusin", enter);
      el.removeEventListener("focusout", focusOut);
      clip.pause();
    };
  }, []);

  const { id, name, kind, what, built, stack, url, repo, alt } = project;
  return (
    <article ref={card} className={wide ? "card card--wide" : "card"} aria-labelledby={`${id}-name`}>
      <div className="card__media">
        <Image src={poster} alt={alt} sizes={sizes} quality={90} placeholder="blur" />
        <video ref={player} src={video} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
      </div>
      <div className="card__body">
        <p className="card__kind">{kind}</p>
        <h3 id={`${id}-name`} className="card__name">
          <a className="card__link" href={url} target="_blank" rel="noopener">
            {name}
            <span className="visually-hidden">, opens the live site in a new tab</span>
          </a>
        </h3>
        <p className="card__what">{what}</p>
        {built ? <p className="card__what">{built}</p> : null}
        <p className="card__meta">
          <span className="card__host" aria-hidden="true">
            {host(url)}
            <svg viewBox="0 0 12 12" focusable="false">
              <path d="M3.5 2.5h6v6M9.5 2.5l-7 7" />
            </svg>
          </span>
          <a className="card__code" href={repo}>
            Code on GitHub
          </a>
        </p>
        <p className="card__stack">{stack}</p>
      </div>
    </article>
  );
}
