import { contact, enquiryHref, site } from "@/content";
import { CopyEmail } from "@/components/CopyEmail";

export function Contact() {
  const [user, domain] = site.email.split("@");
  return (
    <footer id="contact" className="contact" aria-labelledby="contact-title" data-light>
      <h2 id="contact-title" className="contact__title">
        {contact.title}
      </h2>
      <p className="contact__lead">{contact.lead}</p>
      <a className="contact__email" href={enquiryHref}>
        {user}
        <wbr />@{domain}
      </a>
      <div className="contact__actions">
        <a className="button button--solid" href={enquiryHref}>
          Email me
        </a>
        <CopyEmail />
      </div>
      <div className="contact__base">
        <ul className="contact__links">
          {site.links.map((link) => (
            <li key={link.href}>
              <a href={link.href}>{link.label}</a>
            </li>
          ))}
        </ul>
        <p>
          © 2026 {site.name}. {contact.colophon}
        </p>
      </div>
    </footer>
  );
}
