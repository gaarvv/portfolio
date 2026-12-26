import type { CSSProperties } from "react";
import type { StaticImageData } from "next/image";
import { ProjectCard } from "@/components/ProjectCard";
import { SceneWindow } from "@/components/SceneWindow";
import { marketplace, projects, type Project, work } from "@/content";
import offerava from "@/assets/work/offerava.jpg";
import codesage from "@/assets/work/codesage.jpg";
import crochet from "@/assets/work/crochet.jpg";
import papermind from "@/assets/work/papermind.jpg";

/** Each project's poster: the first frame of its demo, which lives in /public/work. */
const posters: Record<Project["id"], StaticImageData> = { offerava, codesage, crochet, papermind };

/**
 * The products first, each with a demo of itself, then the day job, shown by
 * its timings.
 */
export function Work() {
  return (
    <div id="work">
      <section className="work" aria-labelledby="work-title">
        <div className="work__head">
          <h2 id="work-title" className="work__title">
            {work.title}
          </h2>
          <p className="work__hint">
            <span className="work__hint--hover">{work.hintHover}</span>
            <span className="work__hint--touch">{work.hintTouch}</span>
          </p>
        </div>
        <div className="work__grid">
          {projects.map((project, i) => {
            // The first and last take the full width, so the two between share a row.
            const wide = i === 0 || i === projects.length - 1;
            return (
              <ProjectCard
                key={project.id}
                project={project}
                poster={posters[project.id]}
                video={`/work/${project.id}.webm`}
                wide={wide}
                sizes={wide ? "(min-width: 56rem) 62vw, 92vw" : "(min-width: 56rem) 46vw, 92vw"}
              />
            );
          })}
        </div>
      </section>
      <Marketplace />
    </div>
  );
}

function Marketplace() {
  const { title, before, after, note } = marketplace.chart;
  return (
    <section className="project project--dark" aria-labelledby="marketplace">
      <SceneWindow exposure={0.85} />
      <h2 id="marketplace" className="project__name">
        {marketplace.name}
      </h2>
      <figure className="timing" data-calm>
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
      <div className="project__text" data-calm>
        <p className="project__status">{marketplace.status}</p>
        <p>{marketplace.what}</p>
        {marketplace.more.map((line) => (
          <p key={line}>{line}</p>
        ))}
        <p className="project__links">
          <span className="project__stack">{marketplace.stack}</span>
        </p>
      </div>
    </section>
  );
}
