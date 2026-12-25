import { about } from "@/content";
import { Reveal } from "@/components/Reveal";

export function About() {
  const skillNames = about.skills.flatMap((group) => group.items.split(", "));

  return (
    <section id="about" className="about" data-stage="9" aria-labelledby="about-title">
      <div className="about__grid">
        <Reveal id="about-title" className="about__title" text="I like work with a clear right answer." />

        <div className="about__text">
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <dl className="about__facts">
          <div>
            <dt>Education</dt>
            <dd>
              {about.education.degree}, {about.education.school}, {about.education.dates}
            </dd>
          </div>
          <div>
            <dt>Before Dabhand</dt>
            <dd>
              {about.earlier.role}, {about.earlier.company}, {about.earlier.dates}. {about.earlier.summary}
            </dd>
          </div>
          <div>
            <dt>Practice</dt>
            <dd>{about.practice}</dd>
          </div>
        </dl>

        <dl className="about__skills">
          {about.skills.map((group) => (
            <div key={group.group}>
              <dt>{group.group}</dt>
              <dd>{group.items}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Decoration: the same skills as above, as a band that speeds up with the scroll. */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee__track" data-marquee>
          {[0, 1].map((copy) => (
            <span className="marquee__group" key={copy}>
              {skillNames.map((name) => (
                <span className="marquee__item" key={name}>
                  {name}
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
