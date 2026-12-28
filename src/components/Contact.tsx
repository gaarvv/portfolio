import Image from "next/image";
import { contact, enquiryHref, site } from "@/content";
import { CopyEmail } from "@/components/CopyEmail";
import { LocalTime } from "@/components/LocalTime";
import { portrait } from "@/lib/portrait";

/**
 * The close: one big invitation, the button that starts an email, the
 * address itself, and Garv's time of day. The white page above curves away
 * as this rises into view (see the curve in globals.css and Motion).
 */
export function Contact() {
  return (
    <footer id="contact" className="footer" aria-labelledby="contact-title">
      <div className="footer__inner" data-footer-inner>
        <h2 id="contact-title" className="footer__title">
          <span className="footer__line">
            {portrait ? (
              <Image className="footer__avatar" src={portrait} alt="" sizes="5rem" quality={90} />
            ) : null}
            {contact.title[0]}
          </span>
          <span className="footer__line">{contact.title[1]}</span>
        </h2>
        <svg className="footer__arrow" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
          <path d="M12 2L2 12M2 3.5V12h8.5" />
        </svg>
        <div className="footer__rule">
          <a className="round round--accent" href={enquiryHref} data-magnetic>
            <span className="round__fill" aria-hidden="true" />
            <span className="round__label" data-magnetic-label>
              {contact.button}
            </span>
          </a>
        </div>
        <div className="footer__pills">
          <a className="pill pill--night" href={enquiryHref} data-magnetic>
            <span className="pill__fill" aria-hidden="true" />
            <span className="pill__label" data-magnetic-label>
              {site.email}
            </span>
          </a>
          <CopyEmail className="pill pill--night" />
        </div>
      </div>
      <div className="footer__base">
        <dl className="footer__meta">
          <div>
            <dt>{contact.time}</dt>
            <dd>
              <LocalTime />
            </dd>
          </div>
          <div>
            <dt>© 2026</dt>
            <dd>
              {site.name}. {contact.colophon}
            </dd>
          </div>
        </dl>
        <div className="footer__socials">
          <p className="footer__label">{contact.socials}</p>
          <ul>
            {site.links.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
