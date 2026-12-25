import Image from "next/image";
import { offerava } from "@/content";
import home from "@/assets/work/offerava-home.webp";
import score from "@/assets/work/offerava-score.webp";
import resume from "@/assets/work/offerava-resume.webp";

export function Offerava() {
  return (
    <section id="offerava" className="section" aria-labelledby="offerava-title">
      <div className="wrap">
        <div className="offerava__head grid">
          <h2 id="offerava-title" className="h2 offerava__title">
            {offerava.name}
          </h2>
          <div className="offerava__intro">
            <p className="lead">{offerava.lead}</p>
            <p className="project-links">
              <a className="text-link" href={offerava.url}>
                Open {offerava.host}
              </a>
              <a className="text-link" href={offerava.repo}>
                Code on GitHub
              </a>
            </p>
          </div>
        </div>

        <figure className="shot offerava__home">
          <Image
            src={home}
            alt={offerava.homeAlt}
            sizes="(min-width: 1440px) 1376px, 94vw"
            quality={90}
            placeholder="blur"
          />
        </figure>

        <div className="offerava__pair grid">
          <figure className="offerava__score">
            <div className="shot">
              <Image
                src={score}
                alt={offerava.score.alt}
                sizes="(min-width: 1440px) 676px, (min-width: 768px) 47vw, 94vw"
                quality={90}
                placeholder="blur"
              />
            </div>
            <figcaption className="small quiet shot__caption">{offerava.score.caption}</figcaption>
          </figure>
          <figure className="offerava__resume">
            <div className="shot">
              <Image
                src={resume}
                alt={offerava.resume.alt}
                sizes="(min-width: 1440px) 676px, (min-width: 768px) 47vw, 94vw"
                quality={90}
                placeholder="blur"
              />
            </div>
            <figcaption className="small quiet shot__caption">{offerava.resume.caption}</figcaption>
          </figure>
        </div>

        <div className="offerava__notes grid">
          {offerava.notes.map((note) => (
            <p key={note} className="offerava__note">
              {note}
            </p>
          ))}
          <p className="small quiet offerava__stack">Built with {offerava.stack}.</p>
        </div>
      </div>
    </section>
  );
}
