import { Fragment, type CSSProperties } from "react";
import { services, type Part } from "@/content";
import { Reveal } from "@/components/Reveal";

function Sentence({ parts }: { parts: Part[] }) {
  return parts.map((part, i) =>
    typeof part === "string" ? (
      <Fragment key={i}>{part}</Fragment>
    ) : (
      <a key={i} href={part.href}>
        {part.text}
      </a>
    ),
  );
}

/**
 * The services, one at a time. With scripts the panel stays pinned while you
 * scroll through it, and the particle scene re-forms into a shape for each
 * service. Without them it is a plain list.
 */
export function Services() {
  const count = services.items.length;
  return (
    <section
      id="services"
      className="services"
      data-services
      data-stage="2"
      data-stage-count={count}
      style={{ "--count": count } as CSSProperties}
      aria-labelledby="services-title"
    >
      <div className="services__sticky">
        <header className="services__head">
          <Reveal id="services-title" className="services__title" text={services.title} />
          <p className="services__intro">{services.intro}</p>
        </header>

        <ul className="services__list">
          {services.items.map((item, i) => (
            <li key={item.name} className={i === 0 ? "service is-active" : "service"} data-service>
              <h3 className="service__name">
                <span>{item.name}</span>
              </h3>
              <p className="service__what">{item.what}</p>
              <p className="service__proof">
                <Sentence parts={item.proof} />
              </p>
            </li>
          ))}
        </ul>

        <div className="services__foot" aria-hidden="true">
          <span className="services__count tabular">
            <span data-service-index>01</span> / {String(count).padStart(2, "0")}
          </span>
          <span className="services__bar">
            <span />
          </span>
        </div>
      </div>
    </section>
  );
}
