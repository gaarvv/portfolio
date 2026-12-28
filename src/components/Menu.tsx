"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { menu, nav, site } from "@/content";
import { isMenuOpen, setMenuOpen, watchMenu } from "@/lib/menu";
import { holdScroll, scrollToTarget } from "@/lib/scroll";

const useOpen = () => useSyncExternalStore(watchMenu, isMenuOpen, () => false);

/**
 * What opens the menu: "Menu" in the header on phones, or the round button
 * that follows the page once the header has scrolled away.
 */
export function MenuButton({ variant }: { variant: "text" | "round" }) {
  const open = useOpen();
  if (variant === "text") {
    return (
      <button
        type="button"
        className="header__menu"
        aria-expanded={open}
        aria-controls="menu"
        onClick={() => setMenuOpen(!open)}
      >
        <span className="header__dot" aria-hidden="true" />
        {menu.open}
      </button>
    );
  }
  return (
    <button
      type="button"
      className="burger"
      aria-expanded={open}
      aria-controls="menu"
      aria-label={open ? menu.close : menu.open}
      data-magnetic
      onClick={() => setMenuOpen(!open)}
    >
      <span className="burger__fill" aria-hidden="true" />
      <span className="burger__lines" aria-hidden="true" data-magnetic-label />
    </button>
  );
}

const links = [{ label: "Home", href: "#top" }, ...nav];

/**
 * The menu: a panel from the right with the sections and the social links.
 * While it's open the page holds still, Tab stays inside it, and Escape, a
 * click outside or picking a link closes it, returning focus to whatever
 * opened it.
 */
export function Menu() {
  const open = useOpen();
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [follow, setFollow] = useState(false);

  // The round button appears once the header has scrolled out of view.
  useEffect(() => {
    const header = document.querySelector(".header");
    if (!header) return;
    const watch = new IntersectionObserver(([entry]) => setFollow(!entry.isIntersecting));
    watch.observe(header);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    if (!open) return;
    opener.current = document.activeElement as HTMLElement | null;
    holdScroll(true);
    const first = el.querySelector<HTMLElement>("a");
    // After the panel has started to move, so the focus ring doesn't jump in ahead of it.
    const focusTimer = window.setTimeout(() => first?.focus({ preventScroll: true }), 60);

    const keys = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      // Tab cycles through the panel and the round close button.
      const stops = [
        ...el.querySelectorAll<HTMLElement>("a[href], button"),
        document.querySelector<HTMLElement>(".burger"),
      ].filter((stop): stop is HTMLElement => Boolean(stop && stop.offsetParent !== null));
      if (!stops.length) return;
      const at = stops.indexOf(document.activeElement as HTMLElement);
      const next = event.shiftKey ? (at <= 0 ? stops.length - 1 : at - 1) : at === stops.length - 1 ? 0 : at + 1;
      event.preventDefault();
      stops[next].focus();
    };
    document.addEventListener("keydown", keys);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", keys);
      holdScroll(false);
      const back = opener.current;
      // Back to the button that opened it, unless a link already moved the focus on.
      if (back && document.activeElement && el.contains(document.activeElement)) back.focus({ preventScroll: true });
    };
  }, [open]);

  const go = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault();
    setMenuOpen(false);
    const target = href === "#top" ? "top" : document.querySelector<HTMLElement>(href);
    // Once the page can move again.
    window.setTimeout(() => {
      if (target) scrollToTarget(target);
      if (target && target !== "top") {
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
    }, 0);
  };

  return (
    <>
      <div className="follow" data-show={follow || open ? "" : undefined}>
        <MenuButton variant="round" />
      </div>
      <div className="menu" data-open={open ? "" : undefined}>
        <div className="menu__shade" aria-hidden="true" onClick={() => setMenuOpen(false)} />
        <div
          ref={panel}
          id="menu"
          className="menu__panel"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          inert={!open}
          data-lenis-prevent
        >
          <div className="menu__curve" aria-hidden="true" />
          <nav className="menu__nav" aria-label="Sections">
            <p className="menu__label">{menu.navigation}</p>
            <ul>
              {links.map((link, i) => (
                <li key={link.href} style={{ "--i": i } as React.CSSProperties}>
                  <a className="menu__link" href={link.href} onClick={(event) => go(event, link.href)}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="menu__socials">
            <p className="menu__label">{menu.socials}</p>
            <ul>
              {site.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
