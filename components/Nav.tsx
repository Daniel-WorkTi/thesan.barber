"use client";

import { useEffect, useState } from "react";
import { site, type Content, type Locale } from "@/app/content";
import { Arrow } from "./Icons";
import LangSwitch from "./LangSwitch";
import Logo from "./Logo";

export default function Nav({ lang, nav, ui }: { lang: Locale; nav: Content["nav"]; ui: Content["ui"] }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    // só avisa o React quando o estado muda (passou/voltou dos 40px), não a cada pixel
    let last: boolean | null = null;
    const onScroll = () => {
      const now = window.scrollY > 40;
      if (now !== last) setScrolled((last = now));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`nav ${scrolled ? "nav--scrolled" : ""} ${open ? "nav--open" : ""}`}>
      <div className="nav__bar">
        <a href="#top" className="logo" onClick={() => setOpen(false)}>
          <Logo priority />
        </a>

        <nav className="nav__links" aria-label={ui.mainNav}>
          {nav.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>

        <div className="nav__actions">
          <LangSwitch lang={lang} label={ui.language} />

          <a href={site.bookingUrl} className="btn btn--primary nav__book" target="_blank" rel="noreferrer">
            {ui.bookNow} <Arrow />
          </a>

          <button
            className="nav__toggle"
            aria-label={open ? ui.closeMenu : ui.openMenu}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <div className="nav__mobile" hidden={!open}>
        {nav.map((l) => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
        <a href={site.bookingUrl} className="btn btn--primary" target="_blank" rel="noreferrer">
          {ui.bookChair} <Arrow />
        </a>
      </div>
    </header>
  );
}
