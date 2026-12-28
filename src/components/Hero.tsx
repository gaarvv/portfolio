import { getImageProps } from "next/image";
import { preload } from "react-dom";
import { hero, site } from "@/content";
import { portrait, portraitUpright } from "@/lib/portrait";

/** Phones held upright, which get the middle of the photo instead of all of it. */
const UPRIGHT = "(max-width: 47.99em) and (orientation: portrait)";
/** Everything else, which gets the wide photo. */
const WIDE = "(min-width: 48em), (orientation: landscape)";

/**
 * Garv's photo, covering the first screen. A phone held upright shows only its
 * middle, so it gets the copy cut to that (see "The photo" in DESIGN.md) and
 * decodes a quarter as many pixels. Both copies are fetched early and first,
 * each only where it is used.
 */
function Photo() {
  if (!portrait) return null;
  const common = {
    // Named, so image search can tie the photo to him.
    alt: "Garv Shrivastava in a navy blazer, outdoors",
    quality: 90,
    placeholder: "blur",
    loading: "eager",
    fetchPriority: "high",
  } as const;
  // It covers the screen, so on a tall screen it is drawn wider than the
  // screen: as wide as the height times the photo's shape (4400 × 2708 for
  // the wide copy, 0.6 for the upright one).
  const wide = getImageProps({ ...common, src: portrait, sizes: "max(100vw, 163vh)", className: "hero__photo" }).props;
  const upright = portraitUpright
    ? getImageProps({ ...common, src: portraitUpright, sizes: "max(100vw, 60vh)" }).props
    : null;

  preload(wide.src, {
    as: "image",
    imageSrcSet: wide.srcSet,
    imageSizes: wide.sizes,
    fetchPriority: "high",
    media: upright ? WIDE : undefined,
  });
  // The image is next/image's own, from getImageProps: only the <picture> around it is by hand.
  // eslint-disable-next-line @next/next/no-img-element
  const img = <img {...wide} alt={wide.alt} />;
  if (!upright) return img;
  preload(upright.src, {
    as: "image",
    imageSrcSet: upright.srcSet,
    imageSizes: upright.sizes,
    fetchPriority: "high",
    media: UPRIGHT,
  });
  return (
    <picture>
      <source media={UPRIGHT} srcSet={upright.srcSet} sizes={upright.sizes} width={upright.width} height={upright.height} />
      {img}
    </picture>
  );
}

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
      <Photo />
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
