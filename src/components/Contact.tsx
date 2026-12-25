import { contact, enquiryHref, hero, site } from "@/content";
import { LocalTime } from "@/components/LocalTime";
import { Reveal } from "@/components/Reveal";

export function Contact() {
  return (
    <footer id="contact" className="contact" data-stage="10" aria-labelledby="contact-title">
      <div className="contact__main">
        <p className="contact__label">{contact.label}</p>
        <Reveal id="contact-title" className="contact__title" text={contact.title} />
        <p className="contact__lead">{contact.lead}</p>
        <div className="contact__actions">
          <a className="button button--big" href={enquiryHref} data-magnetic>
            <span className="button__label">{hero.action}</span>
          </a>
          <a className="link contact__email" href={`mailto:${site.email}`}>
            {site.email}
          </a>
        </div>
      </div>

      <div className="contact__base">
        <ul className="contact__links">
          <li>
            <a className="link" href={site.links.github}>
              GitHub
            </a>
          </li>
          <li>
            <a className="link" href={site.links.linkedin}>
              LinkedIn
            </a>
          </li>
          <li>
            <a className="link" href={site.links.leetcode}>
              LeetCode
            </a>
          </li>
        </ul>
        <p>
          India, IST <LocalTime />
        </p>
        <p className="contact__colophon">{contact.colophon}</p>
        <p>
          © 2026 {site.name}.{" "}
          <a className="link" href="#top">
            Back to top
          </a>
        </p>
      </div>
    </footer>
  );
}
