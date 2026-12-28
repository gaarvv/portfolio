import Image from "next/image";
import { projects, site, work } from "@/content";
import { MotionToggle } from "@/components/MotionToggle";
import { WorkPreview } from "@/components/WorkPreview";
import offerava from "@/assets/work/offerava.jpg";
import codesage from "@/assets/work/codesage.jpg";
import crochet from "@/assets/work/crochet.jpg";
import papermind from "@/assets/work/papermind.jpg";

const posters = { offerava, codesage, crochet, papermind };
const github = site.links.find((link) => link.label === "GitHub")?.href ?? "https://github.com/gaarvv";

/**
 * The four products as a list: each row opens the live product. With a
 * mouse, a window follows the pointer over the list and plays the demo of the
 * row beneath it (WorkPreview). On touch screens and narrow windows, each row
 * is a card with its demo in it, playing while it's in view.
 */
export function Work() {
  return (
    <section id="work" className="work" aria-labelledby="work-title">
      <div className="work__head">
        <h2 id="work-title" className="label">
          {work.title}
        </h2>
        <MotionToggle />
      </div>
      <ul className="work__list" data-work>
        {projects.map((project, i) => (
          <li key={project.id} className="row">
            <a className="row__link" href={project.url} target="_blank" rel="noopener" data-index={i}>
              <span className="row__media" style={{ "--tint": project.tint } as React.CSSProperties} data-row-media>
                <span className="row__frame">
                  <Image
                    src={posters[project.id]}
                    alt={project.alt}
                    sizes="(min-width: 48em) 40vw, 80vw"
                    quality={90}
                    placeholder="blur"
                  />
                  <video
                    src={`/work/${project.id}.webm`}
                    muted
                    loop
                    playsInline
                    preload="none"
                    aria-hidden="true"
                    tabIndex={-1}
                  />
                </span>
              </span>
              <span className="row__text">
                <h3 className="row__name">{project.name}</h3>
                <span className="row__kind">{project.kind}</span>
              </span>
              <span className="visually-hidden">, opens the live site in a new tab</span>
            </a>
          </li>
        ))}
      </ul>
      <div className="work__more">
        <a className="pill" href={github} data-magnetic>
          <span className="pill__fill" aria-hidden="true" />
          <span className="pill__label" data-magnetic-label>
            {work.more}
          </span>
        </a>
      </div>
      <WorkPreview
        items={projects.map((project) => ({ id: project.id, tint: project.tint, poster: posters[project.id] }))}
      />
    </section>
  );
}
