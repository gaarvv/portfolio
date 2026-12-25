import { site } from "@/content";

export function SiteHeader() {
  return (
    <header className="site-header wrap">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="site-header__bar">
        <a className="wordmark" href="/">
          {site.name}
        </a>
        <nav className="site-nav" aria-label="Sections">
          <a href="#work">Work</a>
          <a href="#projects">Projects</a>
          <a href="#about">About</a>
        </nav>
        <a className="site-header__action" href="#contact">
          Contact
        </a>
      </div>
    </header>
  );
}
