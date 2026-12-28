import { about, intro, projects, services, site } from "@/content";
import { avatar } from "@/lib/portrait";
import { absolute } from "@/lib/url";

/**
 * What the page is about, for search engines and AI assistants (schema.org,
 * as JSON-LD): Garv, what he can be hired for, and his four live products.
 * It is built from the same words as the page, so it can't say more than the
 * page does. Check it with https://validator.schema.org.
 */
export function StructuredData() {
  const home = absolute("/");
  const person = `${home}#garv`;
  const website = `${home}#website`;

  // "Java, Spring Boot, … and Docker" becomes a list.
  const skills = about.facts[0].detail.split(/, | and /);

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": website,
        url: home,
        name: site.name,
        description: site.description,
        inLanguage: "en-IN",
        publisher: { "@id": person },
      },
      {
        "@type": "ProfilePage",
        "@id": `${home}#page`,
        url: home,
        name: site.title,
        isPartOf: { "@id": website },
        mainEntity: { "@id": person },
        inLanguage: "en-IN",
      },
      {
        "@type": "Person",
        "@id": person,
        name: site.name,
        url: home,
        ...(avatar ? { image: absolute(avatar.src) } : {}),
        jobTitle: "Software Engineer",
        description: intro.statement,
        email: `mailto:${site.email}`,
        worksFor: { "@type": "Organization", name: "Dabhand Solutions" },
        alumniOf: { "@type": "CollegeOrUniversity", name: "Chandigarh University" },
        homeLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressCountry: "IN" } },
        knowsAbout: [...skills, "AI products", "B2B platforms"],
        sameAs: site.links.map((link) => link.href),
        makesOffer: services.items.map((service) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: service.name, description: service.detail },
        })),
      },
      ...projects.map((project) => ({
        "@type": "WebSite",
        "@id": `${project.url}/#website`,
        name: project.name,
        url: project.url,
        description: project.what,
        creator: { "@id": person },
      })),
    ],
  };

  return (
    <script
      type="application/ld+json"
      // Escape "<" so no text in it can close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
