import { Fragment, type CSSProperties } from "react";
import { HeroLight } from "@/components/HeroLight";
import { MotionToggle } from "@/components/MotionToggle";
import { enquiryHref, hero, site } from "@/content";

/**
 * The first screen: who Garv is, and a way to the work, beside a pillar of
 * light (see HeroLight).
 */
export function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <HeroLight />

      <header className="header">
        <a className="header__name" href="#top">
          {site.name}
        </a>
        <nav className="header__nav" aria-label="Sections">
          <a href="#work">Work</a>
          <a href="#about">About</a>
        </nav>
        <MotionToggle className="header__motion" />
        <a className="button button--small header__cta" href={enquiryHref}>
          Email me
        </a>
      </header>

      {/* Room for the light: above the words on phones, beside them on wide screens. */}
      <div className="hero__art" aria-hidden="true" />

      <div className="hero__copy">
        <h1 id="hero-title">
          {/* Word by word, so each can settle in on its own (see .word in the CSS). */}
          {hero.title.split(" ").map((word, i, words) => (
            <Fragment key={i}>
              <span className="word" style={{ "--i": i } as CSSProperties}>
                {word}
              </span>
              {i < words.length - 1 ? " " : null}
            </Fragment>
          ))}
        </h1>
        <p className="hero__lead">{hero.lead}</p>
        <p className="hero__actions">
          <a className="button button--solid" href="#work">
            {hero.cta}
          </a>
          <a className="button" href={site.links[0].href}>
            {site.links[0].label}
          </a>
        </p>
      </div>
    </section>
  );
}
