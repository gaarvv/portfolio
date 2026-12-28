import { nav, site } from "@/content";
import { MenuButton } from "@/components/Menu";

/**
 * The bar over the first screen: the wordmark, which rolls over to the full
 * name on hover, and the sections. It scrolls away with the page; after that
 * the round menu button follows instead. On phones, the links fold into Menu.
 */
export function Header() {
  return (
    <header className="header">
      <a className="brand" href="#top">
        <span className="brand__mark" aria-hidden="true">
          ©
        </span>
        <span className="brand__roll">
          <span className="brand__by">Built by&nbsp;</span>
          <span className="brand__name">{site.short}</span>
          <span className="brand__rest">&nbsp;{site.name.split(" ").slice(1).join(" ")}</span>
        </span>
      </a>
      <nav className="header__nav" aria-label="Sections">
        <ul className="nav">
          {nav.map((link) => (
            <li key={link.href}>
              <a className="nav__link" href={link.href} data-magnetic>
                <span data-magnetic-label>{link.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <MenuButton variant="text" />
    </header>
  );
}
