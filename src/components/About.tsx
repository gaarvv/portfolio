import { about, site } from "@/content";

export function About() {
  return (
    <section id="about" className="about" aria-labelledby="about-title" data-light>
      <h2 id="about-title" className="about__title">
        {about.title}
      </h2>
      <dl className="about__facts">
        {about.facts.map((fact) => (
          <div key={fact.term}>
            <dt>{fact.term}</dt>
            <dd>{fact.detail}</dd>
          </div>
        ))}
        {site.resumeUrl ? (
          <div>
            <dt>Résumé</dt>
            <dd>
              <a href={site.resumeUrl}>Open the PDF</a>
            </dd>
          </div>
        ) : null}
      </dl>
    </section>
  );
}
