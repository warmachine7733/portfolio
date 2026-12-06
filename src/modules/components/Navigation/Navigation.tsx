import React, { useState, useEffect } from "react";
import "./Navigation.css";

const navItems = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "certifications", label: "Certifications" },
  { id: "projects", label: "Projects" },
  { id: "blogs", label: "Articles" },
  { id: "resume", label: "Resume" },
];

export const Navigation: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Highlight the nav link for the section currently in the middle of the viewport
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ["top", ...navItems.map((item) => item.id), "contact"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
  }, [mobileMenuOpen]);

  const scrollToSection = (event: React.MouseEvent, id: string) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    if (id === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
    history.replaceState(null, "", id === "top" ? window.location.pathname : `#${id}`);
  };

  return (
    <nav className={`navigation ${scrolled ? "scrolled" : ""} ${mobileMenuOpen ? "menu-open" : ""}`} aria-label="Primary">
      <div className="nav-container">
        <a href="#top" className="nav-logo" onClick={(e) => scrollToSection(e, "top")} aria-label="Back to top">
          PJ
        </a>

        <ul className={`nav-links ${mobileMenuOpen ? "mobile-open" : ""}`} id="nav-menu">
          {navItems.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={(e) => scrollToSection(e, item.id)}
                className={`nav-link ${activeId === item.id ? "active" : ""}`}
                aria-current={activeId === item.id ? "true" : undefined}
              >
                {item.label}
              </a>
            </li>
          ))}
          <li>
            <a
              href="https://medium.com/@prateekjena7733"
              target="_blank"
              rel="noopener noreferrer"
              className="nav-link"
            >
              Blog <span aria-hidden="true">↗</span>
            </a>
          </li>
          <li className="nav-cta-mobile">
            <a href="#contact" className="btn btn-primary" onClick={(e) => scrollToSection(e, "contact")}>
              Get In Touch
            </a>
          </li>
        </ul>

        <a href="#contact" className="nav-cta" onClick={(e) => scrollToSection(e, "contact")}>
          Get In Touch
        </a>

        <button
          type="button"
          className={`mobile-toggle ${mobileMenuOpen ? "active" : ""}`}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
          aria-controls="nav-menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </nav>
  );
};
