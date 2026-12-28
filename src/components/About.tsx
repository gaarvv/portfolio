import { about } from "@/content";
import { Words } from "@/components/Words";

/** Who Garv is: the day job first, then the facts a client checks. */
export function About() {
  return (
    <section id="about" className="about" aria-labelledby="about-title">
      <h2 id="about-title" className="about__title" data-reveal>
        <Words text={about.title} />
      </h2>
      <div className="about__body">
        <p className="about__lead">{about.lead}</p>
        <dl className="about__facts">
          {about.facts.map((fact) => (
            <div key={fact.term} className="fact">
              <dt>{fact.term}</dt>
              <dd>{fact.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
