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
              <p className="small build__meta">
                <span className="quiet">{build.stack}</span>
                <br />
                <a href={build.repo}>Code on GitHub</a>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
