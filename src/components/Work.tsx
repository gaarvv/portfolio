import { dabhand, metrics } from "@/content";
import { Reveal } from "@/components/Reveal";

/** Splits a result sentence around its highlighted words, if it has any. */
function Result({ text, highlight }: { text: string; highlight?: string }) {
  const at = highlight ? text.indexOf(highlight) : -1;
  if (!highlight || at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark className="mark">{highlight}</mark>
      {text.slice(at + highlight.length)}
    </>
  );
}

/** The day job, as numbers first and then each fix: what was wrong, what changed, what it did. */
export function Work() {
  return (
    <section id="work" className="work" data-stage="7" aria-labelledby="work-title">
      <header className="work__head">
        <p className="work__role">
          {dabhand.role} at {dabhand.company}, {dabhand.dates}
        </p>
        <Reveal id="work-title" className="work__title" text="Exactly once, and fast." />
        <p className="work__intro">{dabhand.intro}</p>
      </header>

      <ul className="metrics">
        {metrics.map((m) => (
          <li className="metric" key={m.label}>
            <p className="metric__value tabular">
              {m.before}
              <span data-count={m.count}>{m.count}</span>
              {m.after}
            </p>
            <p className="metric__label">{m.label}</p>
          </li>
        ))}
      </ul>

      {dabhand.groups.map((group) => (
        <div className="fixes" key={group.product}>
          <div className="fixes__head">
            <h3 className="fixes__title">
              {group.product}
              <span className="fixes__kind">{group.kind}</span>
            </h3>
            <a className="link" href={group.url}>
              {group.host}
            </a>
          </div>
          <div className="fixes__columns" aria-hidden="true">
            <span>Area</span>
            <span>Problem</span>
            <span>Change</span>
            <span>Result</span>
          </div>
          <ul className="fixes__list">
            {group.fixes.map((fix) => (
              <li className="fix" key={fix.area}>
                <h4 className="fix__area">{fix.area}</h4>
                <dl className="fix__detail">
                  <div>
                    <dt>Problem</dt>
                    <dd>{fix.problem}</dd>
                  </div>
                  <div>
                    <dt>Change</dt>
                    <dd>{fix.change}</dd>
                  </div>
                  <div>
                    <dt>Result</dt>
                    <dd>
                      <Result text={fix.result} highlight={fix.highlight} />
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <p className="work__also">{dabhand.also}</p>
    </section>
  );
}
