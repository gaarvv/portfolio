import Image from "next/image";
import { hero, site } from "@/content";
import { portrait } from "@/lib/portrait";

/**
 * The first screen: Garv's photo, where he is and what he does, and
 * his name running across it. The name scrolls by itself and turns round
 * with the page's direction (see Motion); without motion it stands still.
 * The heading is the first copy of the name; the second is for the loop.
 */
export function Hero() {
  const name = `${site.name}`;
  return (
    <section id="top" className={portrait ? "hero hero--photo" : "hero"} aria-labelledby="hero-title">
      {portrait ? (
        <Image
          className="hero__photo"
          src={portrait}
          alt=""
          preload
          fetchPriority="high"
          // It covers the screen, so on a tall screen it is drawn wider than the
          // screen: as wide as the height times the photo's shape (4400 × 2708).
          sizes="max(100vw, 163vh)"
          placeholder="blur"
          quality={90}
        />
      ) : null}
      <div className="hero__hanger">
        <p>
          {hero.located.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
        <span className="hero__globe" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false">
            <circle cx="12" cy="12" r="9.25" />
            <ellipse className="hero__meridian" cx="12" cy="12" rx="4.25" ry="9.25" />
            <path d="M3 9h18M3 15h18M12 2.75v18.5" />
          </svg>
        </span>
      </div>
      <div className="hero__role">
        <svg className="hero__arrow" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
          <path d="M2 2l10 10M12 3.5V12H3.5" />
        </svg>
        <p>
          {hero.role.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
      </div>
      <div className="hero__name" data-marquee>
        <div className="hero__track" data-marquee-track>
          <h1 id="hero-title" className="hero__copy">
            {name}
            <span aria-hidden="true">&nbsp;—&nbsp;</span>
          </h1>
          <p className="hero__copy" aria-hidden="true">
            {name}&nbsp;—&nbsp;
          </p>
        </div>
      </div>
    </section>
  );
}
