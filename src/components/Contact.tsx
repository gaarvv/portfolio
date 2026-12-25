import { contact, enquiryHref, site } from "@/content";

export function Contact() {
  const [user, domain] = site.email.split("@");
  return (
    <footer id="contact" className="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <h2 id="contact-title" className="h2">
          {contact.title}
        </h2>
        <p className="lead contact__lead">{contact.lead}</p>
        <a className="contact__email" href={enquiryHref}>
          {user}@<wbr />
          {domain}
        </a>
        <ul className="contact__links">
          <li>
            <a className="text-link" href={site.links.linkedin}>
              LinkedIn
            </a>
          </li>
          <li>
            <a className="text-link" href={site.links.github}>
              GitHub
            </a>
          </li>
          <li>
            <a className="text-link" href={site.links.leetcode}>
              LeetCode
            </a>
          </li>
          {site.resumeUrl ? (
            <li>
              <a className="text-link" href={site.resumeUrl}>
                Résumé (PDF)
              </a>
            </li>
          ) : null}
        </ul>
        <p className="small contact__fine">
          {site.name}, {site.location}. {contact.colophon}
        </p>
      </div>
    </footer>
  );
}
