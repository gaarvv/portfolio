import { smallerBuilds } from "@/content";

export function SmallerBuilds() {
  return (
    <section className="section" aria-labelledby="builds-title">
      <div className="wrap">
        <h2 id="builds-title" className="h2 builds__title">
          Smaller builds
        </h2>
        <ul>
          {smallerBuilds.map((build) => (
            <li key={build.name} className="build grid">
              <h3 className="build__name">{build.name}</h3>
              <p className="build__summary">{build.summary}</p>
              <div className="build__meta">
                <p className="small quiet">{build.stack}</p>
                <a className="text-link" href={build.repo}>
                  Code on GitHub
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
