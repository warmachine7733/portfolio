import React, { useEffect, useRef, useState } from "react";
import { Link, ROUTES, useRouter } from "../router";
import { useResume } from "../features/resume/ResumeProvider";
import { goals } from "../data/portfolio.data";
import { Books, DigitalClock } from "../scene";
import "./SiteNav.css";

/* Navigation per refs 01/02/05: "prateek.io ~▌" top-left, a dark tab hanging from the top
   edge on the right with the page links, and a full-screen menu on phones with icons,
   the "Current Focus" goals and a small desk (books + clock). */

const NAV_ROUTES = ROUTES.filter((route) => route.path !== "/");

const line = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
} as const;

const MenuIcon: React.FC<{ path: string }> = ({ path }) => {
  switch (path) {
    case "/":
      return (
        <svg {...line}>
          <path d="M3.5 11L12 4l8.5 7" />
          <path d="M6 9.5V20h4.5v-5.5h3V20H18V9.5" />
        </svg>
      );
    case "/work":
      return (
        <svg {...line}>
          <rect x="3" y="7" width="18" height="13" rx="2" />
          <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12.5h18" />
        </svg>
      );
    case "/about":
      return (
        <svg {...line}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
        </svg>
      );
    case "/notes":
      return (
        <svg {...line}>
          <path d="M12 6.5C10 5 6.5 4.5 3 5v13.5c3.5-.5 7 0 9 1.5 2-1.5 5.5-2 9-1.5V5c-3.5-.5-7 0-9 1.5z" />
          <path d="M12 6.5V20" />
        </svg>
      );
    case "/contact":
      return (
        <svg {...line}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3.5 6l8.5 7 8.5-7" />
        </svg>
      );
    default:
      // resume
      return (
        <svg {...line}>
          <path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z" />
          <path d="M14 3v5h5M9 13h6M9 17h4" />
        </svg>
      );
  }
};

const TargetIcon = () => (
  <svg {...line} stroke="var(--amber)">
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="4.5" />
    <circle cx="12" cy="12" r="1" fill="var(--amber)" />
  </svg>
);

export const SiteNav: React.FC = () => {
  const { path } = useRouter();
  const { openPreview } = useResume();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu on navigation
  useEffect(() => setMenuOpen(false), [path]);

  // While open: lock page scroll, focus the first link, close on Escape (focus back to the toggle),
  // keep Tab inside the menu + toggle, and close if the viewport grows to desktop.
  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menuRef.current?.querySelector<HTMLElement>("a, button")?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !menuRef.current || !toggleRef.current) return;
      const focusables = [toggleRef.current, ...Array.from(menuRef.current.querySelectorAll<HTMLElement>("a, button"))];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const desktop = window.matchMedia("(min-width: 861px)");
    const onResize = () => desktop.matches && setMenuOpen(false);

    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [menuOpen]);

  return (
    <header className={`site-nav ${scrolled ? "is-scrolled" : ""} ${menuOpen ? "is-open" : ""}`}>
      <nav className="site-nav-inner" aria-label="Primary">
        <Link to="/" className="site-logo" aria-label="prateek.io, home">
          prateek.io <span className="site-logo-tilde">~</span>
          <span className="term-cursor site-logo-cursor" aria-hidden="true"></span>
        </Link>

        <ul className="site-nav-links">
          {NAV_ROUTES.map((route) => (
            <li key={route.path}>
              <Link to={route.path} className="site-nav-link">
                /{route.label}
              </Link>
            </li>
          ))}
          <li className="site-nav-resume-item">
            <button type="button" className="site-nav-resume" onClick={openPreview} title="Preview resume">
              <MenuIcon path="resume" />
              <span className="sr-only">Preview resume</span>
            </button>
          </li>
        </ul>

        <button
          ref={toggleRef}
          type="button"
          className="site-nav-toggle"
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </nav>

      <div
        id="site-menu"
        ref={menuRef}
        className="site-menu"
        hidden={!menuOpen}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
      >
        <div className="site-menu-inner">
          <ul className="site-menu-list">
            {ROUTES.map((route, index) => (
              <li key={route.path} style={{ "--delay": `${index * 40}ms` } as React.CSSProperties}>
                <Link to={route.path} className="site-menu-link">
                  <MenuIcon path={route.path} />/{route.path === "/" ? "home" : route.label}
                </Link>
              </li>
            ))}
            <li style={{ "--delay": `${ROUTES.length * 40}ms` } as React.CSSProperties}>
              <button
                type="button"
                className="site-menu-link"
                onClick={() => {
                  setMenuOpen(false);
                  openPreview();
                }}
              >
                <MenuIcon path="resume" />
                resume.pdf
              </button>
            </li>
          </ul>

          <section className="site-menu-focus" aria-labelledby="site-menu-focus-title">
            <h2 id="site-menu-focus-title">
              <TargetIcon /> Current Focus
            </h2>
            <ul>
              {goals.map((goal) => (
                <li key={goal.text} className={goal.done ? "is-done" : undefined}>
                  <span className="site-menu-check" aria-hidden="true">
                    {goal.done && (
                      <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 8.5l3.2 3L13 4.5" />
                      </svg>
                    )}
                  </span>
                  {goal.text}
                  <span className="sr-only">{goal.done ? " (done)" : " (not done yet)"}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="site-menu-desk" aria-hidden="true">
          <Books className="site-menu-books" />
          <DigitalClock className="site-menu-clock" />
          <span className="site-menu-desk-top" />
        </div>
      </div>
    </header>
  );
};
