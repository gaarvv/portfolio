import type { CSSProperties } from "react";
import { enquiryHref, hero, site } from "@/content";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

export function Hero() {
  return (
    <section className="hero wrap" aria-labelledby="hero-title">
      <h1 id="hero-title" className="display hero__title rise" style={step(0)}>
        {site.name}
      </h1>
      <p className="lead hero__lead rise" style={step(1)}>
        {hero.lead}
      </p>
      <div className="hero__actions rise" style={step(2)}>
        <a className="button" href={enquiryHref}>
          {hero.action}
        </a>
        <a className="text-link" href={site.links.github}>
          GitHub
        </a>
        <a className="text-link" href={site.links.linkedin}>
          LinkedIn
        </a>
      </div>
    </section>
  );
}
