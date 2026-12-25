import { papermind } from "@/content";
import { TypedReply } from "@/components/TypedReply";

export function PaperMind() {
  return (
    <section id="papermind" className="section" aria-labelledby="papermind-title">
      <div className="wrap">
        <h2 id="papermind-title" className="h2">
          {papermind.name}
        </h2>
        <p className="lead papermind__intro">{papermind.lead}</p>

        <figure className="refusal">
          <blockquote className="display refusal__quote">
            <TypedReply text={`“${papermind.refusal}”`} />
          </blockquote>
          <figcaption className="refusal__note">{papermind.refusalNote}</figcaption>
        </figure>

        <div className="papermind__how grid">
          <p className="papermind__how-text">{papermind.how}</p>
          <div className="papermind__meta">
            <p className="small quiet">Built with {papermind.stack}.</p>
            <p className="project-links">
              {papermind.url ? (
                <a className="text-link" href={papermind.url}>
                  Open PaperMind
                </a>
              ) : null}
              <a className="text-link" href={papermind.repo}>
                Code on GitHub
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
