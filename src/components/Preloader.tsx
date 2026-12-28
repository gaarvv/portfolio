import { greetings } from "@/content";

/**
 * "Hello" in a few languages while the page opens, then the curtain lifts.
 * It's all CSS, so it never waits on a script, and it plays once a visit: the
 * script in the layout marks a visit that has seen it. It isn't shown without
 * scripts, with motion paused or reduced, or to anyone who has seen it this visit.
 */
export function Preloader() {
  return (
    <div className="preloader" aria-hidden="true">
      <p className="preloader__words">
        {greetings.map((word, i) => (
          <span key={i} className="preloader__word" style={{ "--i": i } as React.CSSProperties}>
            {word}
          </span>
        ))}
      </p>
    </div>
  );
}
