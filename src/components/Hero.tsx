import type { CSSProperties } from "react";
import { enquiryHref, hero, site } from "@/content";
import { LocalTime } from "@/components/LocalTime";

/**
 * Splitting the name into letters loses the font's kerning, so the pairs that
 * need it get it back by hand: Archivo ExtraBold at width 125, in ems,
 * measured in the browser. CSS scales it down for narrower widths.
 */
const KERNING: Record<string, number> = { VA: -0.065, AV: -0.065, TA: -0.138, RV: -0.005 };

/**
 * The name, set as wide as the screen. Its letters rise and the typeface
 * widens as the intro lifts (CSS, see .hero__char). The letters are split for
 * the animation only; assistive tech reads the name once, from the hidden copy.
 */
export function Hero() {
  const words = site.name.toUpperCase().split(" ");
  const offsets = words.map((_, w) => words.slice(0, w).join("").length);
  const charStyle = (word: string, c: number, i: number) =>
    ({ "--i": i, "--kern": c > 0 ? (KERNING[word[c - 1] + word[c]] ?? 0) : 0 }) as CSSProperties;

  return (
    <section id="top" className="hero" data-stage="0" data-hero aria-labelledby="hero-title">
      <h1 id="hero-title" className="hero__name">
        <span className="visually-hidden">{site.name}</span>
        <span className="hero__lines" aria-hidden="true">
          {words.map((word, w) => (
            <span className="hero__word" key={word}>
              {Array.from(word).map((char, c) => (
                <span className="hero__char" key={c} style={charStyle(word, c, offsets[w] + c)}>
                  {char}
                </span>
              ))}
            </span>
          ))}
        </span>
      </h1>

      <div className="hero__top">
        <p className="hero__intro">{hero.intro}</p>
        <p className="hero__sub">{hero.sub}</p>
        <div className="hero__actions">
          <a className="button" href={enquiryHref} data-magnetic>
            <span className="button__label">{hero.action}</span>
          </a>
          <a className="link" href="#services">
            {hero.secondary}
          </a>
        </div>
      </div>

      <div className="hero__meta">
        <p>{hero.aside[0]}</p>
        <p>
          India, IST <LocalTime />
        </p>
        <a className="hero__cue" href="#statement">
          Scroll
        </a>
      </div>
    </section>
  );
}
