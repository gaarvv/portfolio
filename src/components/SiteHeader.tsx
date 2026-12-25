"use client";

/*!
 * The small-screen menu's motion (a yellow sweep, a sliding panel, links that
 * rise with a tilt, a plus that turns into a cross) is adapted from React Bits
 * "Staggered Menu", (c) 2026 David Haz, MIT + Commons Clause. Rebuilt in CSS,
 * without GSAP.
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { enquiryHref, hero, site } from "@/content";
import { introRunning, sceneState } from "@/lib/scene-state";

const links = [
  { href: "#services", label: "Services" },
  { href: "#work", label: "Work" },
  { href: "#projects", label: "Projects" },
  { href: "#about", label: "About" },
];

const menuLinks = [...links, { href: "#contact", label: "Contact" }];

const profiles = [
  { href: site.links.github, label: "GitHub" },
  { href: site.links.linkedin, label: "LinkedIn" },
  { href: site.links.leetcode, label: "LeetCode" },
];

/** While the menu is open, the page behind it can't be reached by Tab or by a screen reader. */
function setPageInert(inert: boolean) {
  for (const id of ["main", "contact"]) document.getElementById(id)?.toggleAttribute("inert", inert);
  document.documentElement.classList.toggle("menu-open", inert);
}

/**
 * The header blends with what is under it (white on dark, dark on light), so
 * it stays legible over the liquid. The menu for small screens sits outside it,
 * as a full-screen layer, because a blended layer can't have a solid background.
 * The header stays on top, so its button closes the menu it opened.
 */
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPageInert(open);
    if (open) {
      sceneState.lenis?.stop();
      menu.current?.querySelector<HTMLElement>(".menu__nav a")?.focus({ preventScroll: true });
      const onKey = (event: KeyboardEvent) => {
        if (event.key !== "Escape") return;
        setOpen(false);
        toggle.current?.focus();
      };
      // The menu only exists below 64rem; widening the window past that closes it.
      const wide = window.matchMedia("(min-width: 64rem)");
      const onWide = () => {
        if (wide.matches) setOpen(false);
      };
      window.addEventListener("keydown", onKey);
      wide.addEventListener("change", onWide);
      return () => {
        window.removeEventListener("keydown", onKey);
        wide.removeEventListener("change", onWide);
      };
    }
    if (!introRunning()) sceneState.lenis?.start();
  }, [open]);

  // Following a link out of the menu: let go of the page at once, so the
  // link's target can take focus before React re-renders.
  const leaveMenu = () => {
    setPageInert(false);
    setOpen(false);
  };

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="header">
        <a className="header__mark" href="#top">
          {site.name}
        </a>
        <nav className="header__nav" aria-label="Sections">
          {links.map((link) => (
            <a key={link.href} className="header__link" href={link.href}>
              <span className="roll">
                <span data-text={link.label}>{link.label}</span>
              </span>
            </a>
          ))}
        </nav>
        <a className="header__cta" href={enquiryHref} data-magnetic>
          {hero.action}
        </a>
        <button
          ref={toggle}
          type="button"
          className="header__menu"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="header__menu-label" aria-hidden="true">
            <span>Menu</span>
            <span>Close</span>
          </span>
          <span className="visually-hidden">{open ? "Close" : "Menu"}</span>
          <span className="header__menu-icon" aria-hidden="true" />
        </button>
      </header>
      <div ref={menu} id="menu" className="menu" data-open={open || undefined} inert={!open}>
        <div className="menu__layer" aria-hidden="true" />
        <div className="menu__panel" data-lenis-prevent>
          <nav className="menu__nav" aria-label="Menu">
            <ul role="list">
              {menuLinks.map((link, i) => (
                <li key={link.href}>
                  <a href={link.href} onClick={leaveMenu} style={{ "--i": i } as CSSProperties}>
                    <span>{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="menu__foot">
            <a className="button" href={enquiryHref} onClick={leaveMenu} style={{ "--i": 0 } as CSSProperties}>
              <span className="button__label">{hero.action}</span>
            </a>
            <ul className="menu__profiles" role="list" style={{ "--i": 1 } as CSSProperties}>
              {profiles.map((profile) => (
                <li key={profile.href}>
                  <a className="link" href={profile.href}>
                    {profile.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
