import { intro } from "@/content";
import { Words } from "@/components/Words";

/** What Garv does, in one statement, and the way to more about him. */
export function Intro() {
  return (
    <section className="intro" aria-labelledby="intro-title">
      <h2 id="intro-title" className="intro__statement" data-reveal>
        <Words text={intro.statement} />
      </h2>
      <div className="intro__side">
        <p className="intro__aside" data-reveal>
          <Words text={intro.aside} start={4} />
        </p>
        <a className="round round--ink" href="#about" data-magnetic>
          <span className="round__fill" aria-hidden="true" />
          <span className="round__label" data-magnetic-label>
            {intro.button}
          </span>
        </a>
      </div>
    </section>
  );
}
