import { services } from "@/content";
import { Words } from "@/components/Words";

/** What Garv can be hired for, each with the proof that he has done it. */
export function Services() {
  return (
    <section className="services" aria-labelledby="services-title">
      <h2 id="services-title" className="services__title" data-reveal>
        <Words text={services.title} />
      </h2>
      <ul className="services__list">
        {services.items.map((item) => (
          <li key={item.name} className="service">
            <h3 className="service__name">{item.name}</h3>
            <p className="service__detail">{item.detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
