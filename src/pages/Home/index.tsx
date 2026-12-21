import React, { useCallback, useEffect, useRef, useState } from "react";
import { currentProject, personalInfo, projects, socialLinks, type Project } from "../../data/portfolio.data";
import { GitHubActivity } from "../../features/github";
import { RESUME_FILENAME, RESUME_URL, useResume } from "../../features/resume/ResumeProvider";
import { Link } from "../../router";
import { CabinScene } from "../../scene";
import { PlatformBadges, SocialIcon } from "../../ui";

import "./Home.css";

/* Home (ref 01 desktop, ref 05 phone 1): the cabin hero with the intro in its
   dark left area, three featured projects, and the GitHub activity strip. */

const FEATURED_SLUGS = ["auto-intraday-trading", "frame", "local-api-mock"] as const;
const featured = FEATURED_SLUGS.map((slug) => projects.find((project) => project.slug === slug)).filter(
  (project): project is Project => Boolean(project)
);

const building = projects.find((project) => project.id === currentProject.projectId);

/* ---------- Icons ---------- */

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
} as const;

const ProjectIcon: React.FC<{ slug: string }> = ({ slug }) => {
  if (slug === "auto-intraday-trading")
    return (
      <svg viewBox="0 0 24 24" width="26" height="26" {...stroke}>
        <path d="M3 17l5.5-5.5 4 4L21 7" />
        <path d="M15 7h6v6" />
      </svg>
    );
  if (slug === "frame")
    return (
      <svg viewBox="0 0 24 24" width="26" height="26" {...stroke}>
        <circle cx="12" cy="12" r="9" />
        <path d="M10 8.5v7l5.5-3.5z" />
      </svg>
    );
  // Local API Mock: a browser-extension puzzle piece
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" {...stroke}>
      <path d="M9 4.5a2 2 0 1 1 4 0V6h4a1 1 0 0 1 1 1v4h-1.5a2 2 0 1 0 0 4H18v4a1 1 0 0 1-1 1h-4v-1.5a2 2 0 1 0-4 0V20H5a1 1 0 0 1-1-1v-4h1.5a2 2 0 1 0 0-4H4V7a1 1 0 0 1 1-1h4z" />
    </svg>
  );
};

const DownloadIcon = () => (
  <svg viewBox="0 0 24 24" width="17" height="17" {...stroke} strokeWidth={2}>
    <path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />
  </svg>
);

const EyeIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...stroke}>
    <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" />
    <circle cx="12" cy="12" r="2.8" />
  </svg>
);

/* ---------- Hero intro (placed in the cabin's dark left area) ---------- */

const Intro: React.FC = () => {
  const { openPreview } = useResume();

  return (
    <div className="home-intro">
      <p className="home-hey" aria-hidden="true">
        HEY, I&apos;M
      </p>
      <h1 id="home-title" className="home-name">
        {personalInfo.name}
      </h1>
      <p className="home-role">
        <span className="home-brace" aria-hidden="true">{"{"}</span> {personalInfo.title}{" "}
        <span className="home-brace" aria-hidden="true">{"}"}</span>
      </p>
      <p className="home-lede">
        {personalInfo.yearsOfExperience} building and shipping large-scale React and TypeScript products across
        payments, banking, telecom and enterprise platforms.
      </p>

      <div className="home-actions">
        <Link to="/work" className="btn btn-primary home-btn">
          <span aria-hidden="true">&gt;</span> View Work()
        </Link>
        <a href={RESUME_URL} download={RESUME_FILENAME} className="btn btn-outline home-btn">
          Resume.pdf <DownloadIcon />
          <span className="sr-only"> (download)</span>
        </a>
      </div>

      {building && (
        <Link to={`/work#${building.slug}`} className="home-building">
          <span className="home-pulse" aria-hidden="true" />
          <span className="home-building-label">Currently building</span>
          <span className="home-building-arrow" aria-hidden="true">
            →
          </span>
          <span className="home-building-title">{building.title}</span>
        </Link>
      )}

      <ul className="home-social" aria-label="Profiles and resume">
        {socialLinks.map((link) => (
          <li key={link.name}>
            <a href={link.url} target="_blank" rel="noopener noreferrer" aria-label={`${link.name} (opens in a new tab)`} title={link.name}>
              <SocialIcon name={link.name} />
            </a>
          </li>
        ))}
        <li>
          <button type="button" onClick={openPreview} aria-label="Preview resume" title="Preview resume">
            <EyeIcon />
          </button>
        </li>
      </ul>
    </div>
  );
};

/* ---------- Featured work: one row on desktop, a swipeable rail with dots on phones ---------- */

const FeaturedWork: React.FC = () => {
  const railRef = useRef<HTMLOListElement>(null);
  const [current, setCurrent] = useState(0);

  const onScroll = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const items = Array.from(rail.children) as HTMLElement[];
    const left = rail.scrollLeft + rail.clientWidth * 0.3;
    let index = 0;
    items.forEach((item, i) => {
      if (item.offsetLeft - rail.offsetLeft <= left) index = i;
    });
    // Last card reached when scrolled to the end
    if (rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4) index = items.length - 1;
    setCurrent(index);
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    rail.addEventListener("scroll", onScroll, { passive: true });
    return () => rail.removeEventListener("scroll", onScroll);
  }, [onScroll]);

  const goTo = (index: number) => {
    const rail = railRef.current;
    const item = rail?.children[index] as HTMLElement | undefined;
    if (!rail || !item) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.scrollTo({ left: item.offsetLeft - rail.offsetLeft, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section className="home-featured" aria-labelledby="home-featured-title">
      <div className="home-featured-head">
        <h2 id="home-featured-title">Featured Work</h2>
        <span className="home-featured-rule" aria-hidden="true" />
        <Link to="/work" className="home-featured-note">
          <span aria-hidden="true">/ </span>selected_projects
        </Link>
        <span className="home-featured-count" aria-hidden="true">
          ({String(featured.length).padStart(2, "0")})
        </span>
      </div>

      <ol ref={railRef} className="home-cards" aria-label="Featured projects">
        {featured.map((project, index) => (
          <li key={project.slug} className="home-card-item">
            <Link
              to={`/work#${project.slug}`}
              className="home-card glow-card"
              aria-label={`${project.title}: ${project.description}. Open on the work page`}
            >
              <span className="home-card-icon" aria-hidden="true">
                <ProjectIcon slug={project.slug} />
              </span>
              <span className="home-card-body">
                <span className="home-card-title">{project.title}</span>
                <span className="home-card-text">{project.description}.</span>
                {project.platforms && <PlatformBadges platforms={project.platforms} interactive={false} className="home-card-platforms" />}
                <span className="home-card-tags" aria-hidden="true">
                  {project.technologies.slice(0, 3).map((tech) => (
                    <span key={tech} className="home-card-tag">
                      {tech}
                    </span>
                  ))}
                </span>
              </span>
              <span className="home-card-arrow" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" {...stroke} strokeWidth={2}>
                  <path d="M7 17L17 7M8 7h9v9" />
                </svg>
              </span>
            </Link>
            <span className="sr-only">
              {index + 1} of {featured.length}
            </span>
          </li>
        ))}
      </ol>

      <div className="home-dots" role="group" aria-label="Choose a featured project">
        {featured.map((project, index) => (
          <button
            key={project.slug}
            type="button"
            className="home-dot"
            aria-label={`Show ${project.title}`}
            aria-current={current === index ? "true" : undefined}
            onClick={() => goTo(index)}
          />
        ))}
      </div>
    </section>
  );
};

const HomePage: React.FC = () => (
  <main id="main" className="page home" aria-labelledby="home-title">
    <CabinScene variant="home" className="home-cabin">
      <Intro />
    </CabinScene>

    <div className="home-below">
      <div className="container">
        <FeaturedWork />
        <GitHubActivity variant="compact" className="home-gh" />
      </div>
    </div>
  </main>
);

export default HomePage;
