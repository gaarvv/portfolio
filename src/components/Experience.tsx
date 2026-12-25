import { dabhand, growthNatives, type Fix } from "@/content";

/** Renders a result, wrapping its highlighted words in the page's one <mark>. */
function Result({ fix }: { fix: Fix }) {
  const { result, highlight } = fix;
  const at = highlight ? result.indexOf(highlight) : -1;
  if (!highlight || at === -1) return <>{result}</>;
  return (
    <>
      {result.slice(0, at)}
      <mark className="mark" data-sweep="">
        {highlight}
      </mark>
      {result.slice(at + highlight.length)}
    </>
  );
}

/* Explicit roles keep the table readable by screen readers when small
   screens restyle its rows as blocks. */
export function Experience() {
  return (
    <section id="work" className="section" aria-labelledby="work-title">
      <div className="wrap">
        <div className="experience__head grid">
          <h2 id="work-title" className="h2 experience__title">
            {dabhand.company}
          </h2>
          <p className="experience__meta">
            {dabhand.role}, <span className="num">{dabhand.dates}</span>
            <br />
            <span className="quiet">{dabhand.stack}</span>
          </p>
        </div>
        <p className="lead experience__intro">{dabhand.intro}</p>

        <table className="fixes" role="table">
          <caption className="visually-hidden">
            Work at {dabhand.company}: each problem, what I changed, and the result
          </caption>
          <thead role="rowgroup">
            <tr className="fixes__cols" role="row">
              <th scope="col" role="columnheader">
                Area
              </th>
              <th scope="col" role="columnheader">
                The problem
              </th>
              <th scope="col" role="columnheader">
                What I changed
              </th>
              <th scope="col" role="columnheader">
                Result
              </th>
            </tr>
          </thead>
          {dabhand.groups.map((group) => (
            <tbody key={group.product} role="rowgroup">
              <tr className="fixes__group" role="row">
                <th colSpan={4} scope="rowgroup" role="rowheader">
                  <span className="fixes__product">{group.product}</span>
                  <span className="quiet">
                    , {group.kind}, <a href={group.url}>{group.host}</a>
                  </span>
                </th>
              </tr>
              {group.fixes.map((fix) => (
                <tr key={fix.area} className="fixes__row" role="row">
                  <th scope="row" role="rowheader" className="fixes__area">
                    {fix.area}
                  </th>
                  <td role="cell" className="fixes__cell">
                    <span className="fixes__label" aria-hidden="true">
                      The problem
                    </span>
                    {fix.problem}
                  </td>
                  <td role="cell" className="fixes__cell">
                    <span className="fixes__label" aria-hidden="true">
                      What I changed
                    </span>
                    {fix.change}
                  </td>
                  <td role="cell" className="fixes__result num">
                    <span className="fixes__label" aria-hidden="true">
                      Result
                    </span>
                    <Result fix={fix} />
                  </td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>

        <p className="experience__also">{dabhand.also}</p>

        <div className="earlier grid">
          <div className="earlier__head">
            <h3 className="earlier__name">{growthNatives.company}</h3>
            <p className="quiet">
              {growthNatives.role}, <span className="num">{growthNatives.dates}</span>
            </p>
          </div>
          <p className="earlier__body">{growthNatives.summary}</p>
        </div>
      </div>
    </section>
  );
}
