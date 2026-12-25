import type { CSSProperties } from "react";
import Image from "next/image";
import { codesage, erovians, offerava, papermind } from "@/content";
import home from "@/assets/work/offerava-home.webp";
import score from "@/assets/work/offerava-score.webp";
import resume from "@/assets/work/offerava-resume.webp";

/**
 * Three pieces of work, each shown by the thing that proves it: Offerava by
 * its screens, Erovians by its timings, PaperMind by what it says when it
 * doesn't know.
 */
export function Work() {
  return (
    <div id="work">
      <Offerava />
      <Erovians />
      <PaperMind />
    </div>
  );
}

function Offerava() {
  return (
    <section className="project project--light" aria-labelledby="offerava">
      <div className="project__head">
        <h2 id="offerava" className="project__name">
          {offerava.name}
        </h2>
        <div className="project__text">
          <p className="project__status">{offerava.status}</p>
          <p>{offerava.what}</p>
          <p>{offerava.built}</p>
          <p className="project__links">
            <a href={offerava.url}>Open Offerava</a>
            <a href={offerava.repo}>Code on GitHub</a>
            <span className="project__stack">{offerava.stack}</span>
          </p>
        </div>
      </div>
      <div className="screens">
        <figure className="screens__home">
          <Image src={home} alt={offerava.homeAlt} quality={90} placeholder="blur" sizes="(min-width: 48rem) 50vw, 92vw" />
        </figure>
        <figure>
          <Image src={score} alt={offerava.score.alt} quality={90} placeholder="blur" sizes="(min-width: 48rem) 25vw, 46vw" />
          <figcaption>{offerava.score.caption}</figcaption>
        </figure>
        <figure>
          <Image src={resume} alt={offerava.resume.alt} quality={90} placeholder="blur" sizes="(min-width: 48rem) 25vw, 46vw" />
          <figcaption>{offerava.resume.caption}</figcaption>
        </figure>
      </div>
    </section>
  );
}

function Erovians() {
  const { title, before, after, note } = erovians.chart;
  return (
    <section className="project project--dark" aria-labelledby="erovians">
      <h2 id="erovians" className="project__name">
        {erovians.name}
      </h2>
      <figure className="timing">
        <figcaption className="timing__title">{title}</figcaption>
        <dl>
          {[before, after].map((row) => (
            <div key={row.label} className="timing__row" style={{ "--share": row.ms / before.ms } as CSSProperties}>
              <dt>{row.label}</dt>
              <dd>{row.ms}&nbsp;ms</dd>
              <span className="timing__bar" aria-hidden="true" />
            </div>
          ))}
        </dl>
        <p className="timing__note">{note}</p>
      </figure>
      <div className="project__text">
        <p className="project__status">{erovians.status}</p>
        <p>{erovians.what}</p>
        {erovians.more.map((line) => (
          <p key={line}>{line}</p>
        ))}
        <p className="project__links">
          <a href={erovians.url}>Open Erovians</a>
          <span className="project__stack">{erovians.stack}</span>
        </p>
      </div>
    </section>
  );
}

function PaperMind() {
  return (
    <section className="project project--quote" aria-labelledby="papermind">
      <blockquote className="refusal">
        <p>“{papermind.refusal}”</p>
      </blockquote>
      <div className="project__text">
        <h2 id="papermind" className="project__name project__name--small">
          {papermind.name}
        </h2>
        <p className="project__status">{papermind.status}</p>
        <p>{papermind.what}</p>
        <p className="project__links">
          {papermind.url ? <a href={papermind.url}>Open PaperMind</a> : null}
          <a href={papermind.repo}>Code on GitHub</a>
          <span className="project__stack">{papermind.stack}</span>
        </p>
        <p className="project__aside">
          Also: <a href={codesage.repo}>{codesage.name}</a> {codesage.what}
        </p>
      </div>
    </section>
  );
}
