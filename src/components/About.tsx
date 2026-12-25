import { about, site } from "@/content";

export function About() {
  const { education, earlier } = about;
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="wrap">
        <h2 id="about-title" className="h2">
          About
        </h2>
        <div className="about__body grid">
          <div className="about__prose lead">
            {about.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
          <dl className="about__facts">
            <div className="about__fact">
              <dt>Education</dt>
              <dd>
                {education.degree}, {education.school}, <span className="nowrap">{education.dates}</span>
              </dd>
            </div>
            <div className="about__fact">
              <dt>Before Dabhand</dt>
              <dd>
                {earlier.role} at {earlier.company}, <span className="nowrap">{earlier.dates}</span>.{" "}
                {earlier.summary}
              </dd>
            </div>
            <div className="about__fact">
              <dt>Problem solving</dt>
              <dd>
                {about.practice} <a href={site.links.leetcode}>LeetCode profile</a>
              </dd>
            </div>
          </dl>
        </div>
        <dl className="about__skills">
          {about.skills.map((skill) => (
            <div key={skill.group} className="about__fact">
              <dt>{skill.group}</dt>
              <dd>{skill.items}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
