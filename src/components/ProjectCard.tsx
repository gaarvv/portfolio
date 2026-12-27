"use client";

import { useEffect, useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import type { Project } from "@/content";
import { isStill, watchStill } from "@/lib/motion";
import { whenSettled } from "@/lib/settled";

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
 * One project: its poster, a demo of the live site, and a link to that site
 * which covers the whole card. The code link sits above that cover.
 *
 * The demo starts from the beginning as soon as a quarter of it scrolls into
 * view, and stops when it leaves. Once the page has loaded, it is fetched a
 * little before that, so it starts at once, unless the connection is slow.
 * With motion paused or reduced, or when the browser asks to save data, it
 * plays only while a mouse is over the card or the card has keyboard focus.
 * Until a demo has frames to show, and wherever video can't play, the poster
 * stays: it is the demo's first frame.
 */
export function ProjectCard({ project, poster, video, sizes, wide }: Props) {
  const card = useRef<HTMLElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = card.current;
    const frame = media.current;
    const clip = player.current;
    if (!el || !frame || !clip) return;

    const hover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const saveData = Boolean(connection?.saveData);
    // On a slow connection, the demo isn't fetched ahead of time: it would compete with what's on screen.
    const slow = /2g|3g/.test(connection?.effectiveType ?? "");
    let inView = false;
    let pointed = false;

    const play = () => {
      if (!clip.paused) return;
      clip.preload = "auto";
      clip.play().catch(() => {
        // Autoplay can be refused, or the format unsupported. The poster stays.
      });
    };
    const update = () => {
      const want = (inView && !isStill() && !saveData) || (hover && pointed);
      if (want) play();
      else clip.pause();
    };
    /** Back to the first frame, which is the poster, so the next showing begins at the start. */
    const rewind = () => {
      clip.pause();
      el.removeAttribute("data-playing");
      if (clip.readyState > 0) clip.currentTime = 0;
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

    // Fetch the demo while it is still a little way off, so it can start at once,
    // but not before the page has loaded: the first screen comes first.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !saveData && !slow) clip.preload = "auto";
      },
      { rootMargin: "800px 0px" },
    );
    const cancelNear = whenSettled(() => near.observe(frame));
    // Play once a quarter of it is in view. Out of view entirely, it rewinds.
    const seen = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.25;
        if (!entry.isIntersecting) rewind();
        update();
      },
      { threshold: [0, 0.25] },
    );
    seen.observe(frame);
    const stopWatching = watchStill(update);

    return () => {
      cancelNear();
      near.disconnect();
      seen.disconnect();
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
  const nameId = `${id}-name`;
  return (
    <article ref={card} className={wide ? "card card--wide" : "card"} aria-labelledby={nameId}>
      <div ref={media} className="card__media">
        <Image src={poster} alt={alt} sizes={sizes} quality={90} placeholder="blur" />
        <video ref={player} src={video} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
      </div>
      <div className="card__body">
        <p className="card__kind">{kind}</p>
        <h3 id={nameId} className="card__name">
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
