import { Fragment } from "react";
import { enquiryHref, hero, services, type Part } from "@/content";

/** A sentence whose linked words jump to the proof further down the page. */
function Sentence({ parts }: { parts: Part[] }) {
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>{typeof part === "string" ? part : <a href={part.href}>{part.text}</a>}</Fragment>
      ))}
    </>
  );
}

export function Services() {
  return (
    <section id="services" className="section" aria-labelledby="services-title">
      <div className="wrap grid services">
        <div className="services__head">
          <h2 id="services-title" className="h2">
            {services.title}
          </h2>
          <p className="services__intro">{services.intro}</p>
          <a className="text-link" href={enquiryHref}>
            {hero.action}
          </a>
        </div>
        <ul className="services__list">
          {services.items.map((item) => (
            <li key={item.name} className="service">
              <h3 className="service__name">{item.name}</h3>
              <p className="service__what">{item.what}</p>
              <p className="small service__proof">
                <Sentence parts={item.proof} />
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
