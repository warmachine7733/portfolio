import React, { useEffect, useId, useRef, useState } from "react";
import { certifications, education, personalInfo, skills, workExperience } from "../../data/portfolio.data";
import type { WorkExperience } from "../../data/portfolio.data";
import { CabinFrame, PortholeBanner } from "../../scene";
import { CopyButton } from "../../ui";
import { ResumeActions } from "../../features/resume/ResumeProvider";
import "./About.css";

/* ------------------------------------------------------------------ */
/* Data helpers                                                        */
/* ------------------------------------------------------------------ */

/** The four engineering focus areas, shown as ticked items on the porthole note. */
const focusAreas = ["Architecture", "Performance", "Production", "Mentoring"];

/** All eight skill groups, in data order, with readable titles. Items are rendered untouched. */
const skillGroups: { key: keyof typeof skills; title: string }[] = [
  { key: "frontend", title: "Frontend" },
  { key: "architecture", title: "Architecture" },
  { key: "stateData", title: "State & Data" },
  { key: "aiPrompting", title: "AI & Prompting" },
  { key: "testing", title: "Testing" },
  { key: "monitoring", title: "Monitoring" },
  { key: "backendCloud", title: "Backend & Cloud" },
  { key: "engineering", title: "Engineering" },
];

/** Chips shown per skill group before the "+N" button (a group with one extra shows everything). */
const SKILL_LIMIT = 3;

/**
 * Former-employer logos (public/assets/logos, sources in its README). Used only to identify the
 * companies next to their names, so the images are decorative (alt="").
 */
const LOGOS: Record<number, { src: string; className: string }> = {
  1: { src: "/assets/logos/ntt-data.svg", className: "is-ntt" },
  2: { src: "/assets/logos/dbs.svg", className: "is-dbs" },
  3: { src: "/assets/logos/cognizant.svg", className: "is-cognizant" },
  4: { src: "/assets/logos/sparity.webp", className: "is-sparity" },
  5: { src: "/assets/logos/peoplelink.webp", className: "is-peoplelink" },
};

const currentRole = workExperience.find((role) => !role.exitDate);

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ */
/* Scroll-linked rail fill                                             */
/* ------------------------------------------------------------------ */

/** Scroll-linked progress (0..1) of the timeline rail, written to a CSS variable. */
const useRailProgress = (ref: React.RefObject<HTMLElement | null>) => {
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const anchor = window.innerHeight * 0.6;
      const progress = Math.min(1, Math.max(0, (anchor - rect.top) / Math.max(rect.height, 1)));
      el.style.setProperty("--about-progress", progress.toFixed(3));
      el.querySelectorAll<HTMLElement>("[data-about-stop]").forEach((stop) => {
        stop.classList.toggle("is-passed", stop.getBoundingClientRect().top < anchor);
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // Expanding a row changes the rail height
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onScroll) : null;
    if (observer && ref.current) observer.observe(ref.current);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      observer?.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [ref]);
};

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

const Kicker: React.FC<{ num: string; label: string }> = ({ num, label }) => (
  <p className="about-kicker">
    <span className="about-kicker-num">{num}</span> / {label}
  </p>
);

const ExternalIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" focusable="false">
    <path d="M9 2.5h4.5V7M13.5 2.5 7 9M6 3.5H3.5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V10" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const GearIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
    <path
      d="M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Zm8.2 4.7-1.9-.4a6.6 6.6 0 0 1-.6 1.5l1.1 1.6-1.7 1.7-1.6-1.1c-.5.3-1 .5-1.5.6l-.4 1.9h-2.4l-.4-1.9a6.6 6.6 0 0 1-1.5-.6l-1.6 1.1-1.7-1.7 1.1-1.6a6.6 6.6 0 0 1-.6-1.5l-1.9-.4v-2.4l1.9-.4c.1-.5.3-1 .6-1.5L5.6 7.4l1.7-1.7 1.6 1.1c.5-.3 1-.5 1.5-.6l.4-1.9h2.4l.4 1.9c.5.1 1 .3 1.5.6l1.6-1.1 1.7 1.7-1.1 1.6c.3.5.5 1 .6 1.5l1.9.4v2.4Z"
      fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"
    />
  </svg>
);

const CapIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
    <path d="M2 9.5 12 5l10 4.5-10 4.5L2 9.5Zm4 2v4.2c0 1.3 2.7 2.8 6 2.8s6-1.5 6-2.8v-4.2M21 10v5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const MedalIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
    <path d="M8 2.5h8l-2.2 5.2M8 2.5l2.2 5.2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="12" cy="14.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="m12 11 1.1 2.2 2.4.3-1.7 1.7.4 2.4-2.2-1.1-2.2 1.1.4-2.4-1.7-1.7 2.4-.3L12 11Z" fill="currentColor" />
  </svg>
);

/* ------------------------------------------------------------------ */
/* Experience row                                                      */
/* ------------------------------------------------------------------ */

const RoleRow: React.FC<{ role: WorkExperience; index: number }> = ({ role, index }) => {
  const [open, setOpen] = useState(false);
  const moreId = useId();
  const current = !role.exitDate;
  const logo = LOGOS[role.id];

  return (
    <li
      data-about-stop
      className={`about-role reveal${current ? " is-current" : ""}${open ? " is-open" : ""}`}
      style={{ "--delay": `${Math.min(index, 4) * 60}ms` } as React.CSSProperties}
    >
      <span className="about-role-node" aria-hidden="true" />
      <article className="about-role-card">
        <div className="about-role-row">
          <div className={`about-logo ${logo?.className ?? ""}`}>
            {logo ? (
              <img src={logo.src} alt="" loading="lazy" decoding="async" />
            ) : (
              <span className="about-logo-mono" aria-hidden="true">{role.company.charAt(0)}</span>
            )}
          </div>
          <div className="about-role-who">
            <h3 className="about-role-company">
              {role.company}
              {current && <span className="sr-only"> (current role)</span>}
            </h3>
            <p className="about-role-position">{role.position}</p>
          </div>
          <p className="about-role-dates">
            {current && <span className="about-now-dot" aria-hidden="true" />}
            {role.duration}
          </p>
          <div className="about-role-summary">
            <p className="about-role-desc">{role.description}</p>
            <button
              type="button"
              className="about-more-btn"
              aria-expanded={open}
              aria-controls={moreId}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? "Show less" : "Show more"}
              <span className="sr-only"> about {role.company}</span>
              <span className="about-more-chev" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div id={moreId} className="about-more" role="region" aria-label={`${role.company} details`}>
          <div className="about-more-inner">
            <div className={`about-more-body${role.metric ? " has-metric" : ""}`}>
              <ul className="about-role-highlights">
                {role.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              {role.metric && (
                <div className="about-metric">
                  <span className="about-metric-value">{role.metric.value}</span>
                  <span className="about-metric-label">{role.metric.label}</span>
                </div>
              )}
            </div>
            {role.tech && (
              <ul className="about-chips about-role-tech" aria-label="Technologies">
                {role.tech.map((t) => (
                  <li key={t} className="about-chip">{t}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </article>
    </li>
  );
};

/* ------------------------------------------------------------------ */
/* Skills row                                                          */
/* ------------------------------------------------------------------ */

const SkillRow: React.FC<{ title: string; items: string[]; groupKey: string }> = ({ title, items, groupKey }) => {
  const [open, setOpen] = useState(false);
  const listId = `about-skill-list-${groupKey}`;
  const collapsible = items.length > SKILL_LIMIT + 1;
  const hidden = collapsible ? items.length - SKILL_LIMIT : 0;
  const shown = collapsible && !open ? items.slice(0, SKILL_LIMIT) : items;

  return (
    <div className="about-skill-row">
      <h4 className="about-skill-label" id={`about-skill-${groupKey}`}>{title}</h4>
      <ul className="about-chips" id={listId} aria-labelledby={`about-skill-${groupKey}`}>
        {shown.map((item) => (
          <li key={item} className="about-chip">{item}</li>
        ))}
        {collapsible && (
          <li className="about-chip-more-wrap">
            <button
              type="button"
              className="about-chip about-chip-more"
              aria-expanded={open}
              aria-controls={listId}
              aria-label={open ? `Show fewer ${title} skills` : `Show ${hidden} more ${title} skills`}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? "less" : `+${hidden}`}
            </button>
          </li>
        )}
      </ul>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const AboutPage: React.FC = () => {
  const railRef = useRef<HTMLOListElement>(null);
  useRailProgress(railRef);

  // The rows use a CSS height transition; mark reduced motion once so CSS can skip it.
  const [still] = useState(reducedMotion);
  const skillCount = skillGroups.reduce((sum, group) => sum + skills[group.key].length, 0);

  return (
    <main id="main" className={`page about-page${still ? " is-still" : ""}`}>
      <CabinFrame top="none" bottom="map-desk" className="about-frame">
        {/* ---------- 01 / ABOUT ---------- */}
        <header className="about-hero container">
          <div className="about-hero-copy">
            <Kicker num="01" label="ABOUT" />
            <h1 className="about-title">About Me</h1>
            <p className="about-tagline">
              <span aria-hidden="true">{"{ "}</span>Engineer · Architect · Mentor<span aria-hidden="true">{" }"}</span>
            </p>
            <div className="about-intro">
              <p>
                Hey, I'm <strong>{personalInfo.name}</strong>, a {personalInfo.title.toLowerCase()} with{" "}
                <strong>{personalInfo.yearsOfExperience}</strong> of experience building large-scale React and TypeScript products.
              </p>
              {currentRole && (
                <p>
                  I'm currently a <strong>{currentRole.position}</strong> at <strong>{currentRole.company}</strong>,
                  driving frontend architecture: micro frontends, a design system and shared component libraries.
                </p>
              )}
              <p>
                I build AI-assisted development into how I work, using Claude, GitHub Copilot and Gemini with
                structured prompting.
              </p>
            </div>
            <ResumeActions className="about-resume" />
          </div>

          <div className="about-hero-art">
            <PortholeBanner variant="manta" className="about-porthole" />
            <aside className="about-note" aria-labelledby="about-note-title">
              <p className="about-note-title" id="about-note-title">
                Focus <span aria-hidden="true">→</span>
              </p>
              <ul>
                {focusAreas.map((area) => (
                  <li key={area}>
                    <span className="about-note-tick" aria-hidden="true" />
                    {area}
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </header>

        {/* ---------- 02 / EXPERIENCE + side panels ---------- */}
        <div className="about-body container">
          <section id="experience" className="about-journey" aria-labelledby="about-exp-title">
            <Kicker num="02" label="EXPERIENCE" />
            <h2 id="about-exp-title" className="about-h2">Work Journey</h2>
            <ol className="about-timeline" ref={railRef}>
              {workExperience.map((role, index) => (
                <RoleRow key={role.id} role={role} index={index} />
              ))}
            </ol>
          </section>

          <div className="about-side">
            <section id="skills" className="about-panel reveal" aria-labelledby="about-skills-title">
              <header className="about-panel-head">
                <span className="about-panel-icon"><GearIcon /></span>
                <h2 id="about-skills-title">Core Skills</h2>
                <span className="about-panel-note">{skillGroups.length} groups · {skillCount}</span>
              </header>
              <div className="about-skills">
                {skillGroups.map((group) => (
                  <SkillRow key={group.key} groupKey={group.key} title={group.title} items={skills[group.key]} />
                ))}
              </div>
            </section>

            <section id="education" className="about-panel reveal" aria-labelledby="about-edu-title">
              <header className="about-panel-head">
                <span className="about-panel-icon"><CapIcon /></span>
                <h2 id="about-edu-title">Education</h2>
              </header>
              <ul className="about-edu">
                {education.map((item) => (
                  <li key={item.id} className="about-edu-item">
                    <div className="about-edu-main">
                      <h3>
                        {item.degree}
                        {item.field && <> – {item.field}</>}
                      </h3>
                      <p>{item.institution}</p>
                    </div>
                    <div className="about-edu-meta">
                      <span>{item.duration}</span>
                      <span className="about-edu-score">{item.details}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section id="certifications" className="about-panel reveal" aria-labelledby="about-certs-title">
              <header className="about-panel-head">
                <span className="about-panel-icon"><MedalIcon /></span>
                <h2 id="about-certs-title">Certifications</h2>
              </header>
              <ul className="about-certs">
                {certifications.map((cert) => (
                  <li key={cert.id} className="about-cert">
                    <div className="about-cert-line">
                      <h3>
                        {cert.title} <span className="about-cert-issuer">– {cert.issuer}</span>
                      </h3>
                      <a href={cert.url} target="_blank" rel="noopener noreferrer" className="about-cert-link">
                        <ExternalIcon />
                        <span className="sr-only">View {cert.issuer} credential (opens in a new tab)</span>
                      </a>
                    </div>
                    <div className="about-cert-id">
                      <span className="about-cert-id-label">ID</span>
                      <code>{cert.credentialId}</code>
                      <CopyButton
                        value={cert.credentialId}
                        label="Copy"
                        ariaLabel={`Copy ${cert.issuer} credential ID`}
                        className="about-cert-copy"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </CabinFrame>
    </main>
  );
};

export default AboutPage;
