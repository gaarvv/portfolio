import { offerava, papermind, smallerBuilds } from "@/content";
import home from "@/assets/work/offerava-home.webp";
import score from "@/assets/work/offerava-score.webp";
import resume from "@/assets/work/offerava-resume.webp";
import { LiquidImage } from "@/components/LiquidImage";
import { Reveal } from "@/components/Reveal";
import { TypedReply } from "@/components/TypedReply";

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/**
 * Garv's own products. On wide screens with scripts, the section pins and
 * vertical scrolling slides the cards sideways, each card turning in 3D as it
 * passes the centre (see ScrollEngine). On phones, or without scripts, the
 * cards stack.
 */
export function Projects() {
  return (
    <section id="projects" className="projects" data-projects data-stage="8" aria-labelledby="projects-title">
      <div className="projects__pin">
        <div className="projects__track" data-track>
          <header className="projects__intro" data-card>
            <Reveal id="projects-title" className="projects__title" text="My own products" />
            <p className="projects__lead">Built alone, end to end. Each one links to its code.</p>
          </header>

          <article id="offerava" className="card card--offerava" data-card tabIndex={-1} aria-labelledby="offerava-title">
            <div className="card__media">
              <LiquidImage src={home} alt={offerava.homeAlt} sizes="(min-width: 40rem) 46vw, 92vw" />
            </div>
            <div className="card__body">
              <h3 id="offerava-title" className="card__title">
                {offerava.name}
              </h3>
              <p className="card__lead">{offerava.lead}</p>
              <p className="card__links">
                <a className="link" href={offerava.url}>
                  Open {offerava.host}
                </a>
                <a className="link" href={offerava.repo}>
                  Code on GitHub
                </a>
              </p>
              <p className="card__stack">{offerava.stack}</p>
            </div>
          </article>

          <article className="card card--how" data-card aria-labelledby="offerava-how-title">
            <h3 id="offerava-how-title" className="card__title card__title--small">
              How Offerava works
            </h3>
            <figure className="card__figure">
              <LiquidImage src={score} alt={offerava.score.alt} sizes="(min-width: 64rem) 19vw, (min-width: 30rem) 44vw, 88vw" />
              <figcaption>{offerava.score.caption}</figcaption>
            </figure>
            <figure className="card__figure">
              <LiquidImage src={resume} alt={offerava.resume.alt} sizes="(min-width: 64rem) 19vw, (min-width: 30rem) 44vw, 88vw" />
              <figcaption>{offerava.resume.caption}</figcaption>
            </figure>
            <ul className="card__notes">
              {offerava.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </article>

          <article id="papermind" className="card card--papermind" data-card tabIndex={-1} aria-labelledby="papermind-title">
            <div className="card__body">
              <h3 id="papermind-title" className="card__title">
                {papermind.name}
              </h3>
              <p className="card__lead">{papermind.lead}</p>
              <p className="card__how">{papermind.how}</p>
              <p className="card__links">
                {papermind.url ? (
                  <a className="link" href={papermind.url}>
                    Open {papermind.name}
                  </a>
                ) : null}
                <a className="link" href={papermind.repo}>
                  Code on GitHub
                </a>
              </p>
              <p className="card__stack">{papermind.stack}</p>
            </div>
            <figure className="card__reply">
              <TypedReply className="card__quote" text={papermind.refusal} />
              <figcaption>{papermind.refusalNote}</figcaption>
            </figure>
          </article>

          {smallerBuilds.map((build) => (
            <article key={build.name} className="card card--small" data-card aria-labelledby={`${slug(build.name)}-title`}>
              <h3 id={`${slug(build.name)}-title`} className="card__title card__title--small">
                {build.name}
              </h3>
              <p className="card__summary">{build.summary}</p>
              <p className="card__stack">{build.stack}</p>
              <p className="card__links">
                <a className="link" href={build.repo}>
                  Code on GitHub
                </a>
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
