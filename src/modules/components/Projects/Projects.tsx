import React, { useCallback, useEffect, useState } from "react";
import { aiEngineeringExperience, personalInfo, projects } from "../../../data/portfolio.data";
import { SectionHeader } from "../SectionHeader";
import { ProjectVisual } from "./ProjectVisual";
import "./Projects.css";

type Screenshot = { src: string; alt: string; label: string };

export const Projects: React.FC = () => {
  const [activeGallery, setActiveGallery] = useState<{ screenshots: Screenshot[]; index: number } | null>(null);
  const activeScreenshot = activeGallery?.screenshots[activeGallery.index];

  const featured = projects.filter((project) => project.featured);
  const others = projects.filter((project) => !project.featured);

  const changeScreenshot = useCallback((direction: number) => {
    setActiveGallery((gallery) => {
      if (!gallery) return null;
      const index = (gallery.index + direction + gallery.screenshots.length) % gallery.screenshots.length;
      return { ...gallery, index };
    });
  }, []);

  useEffect(() => {
    if (!activeGallery) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveGallery(null);
      if (event.key === "ArrowRight") changeScreenshot(1);
      if (event.key === "ArrowLeft") changeScreenshot(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [activeGallery !== null, changeScreenshot]);

  return (
    <section id="projects" className="projects section">
      <div className="container">
        <SectionHeader
          number="04"
          label="Projects"
          title="Things I've built."
          subtitle="Products and tools I designed and shipped end to end, from native media playback to developer tooling."
        />

        {featured.map((project) => (
          <article key={project.id} className="featured-project glow-card reveal">
            <div className="featured-copy">
              <p className="featured-kicker">Featured project</p>
              <h3 className="featured-title">{project.title}</h3>
              <p className="featured-tagline">{project.description}</p>
              <p className="project-description">{project.longDescription}</p>

              <ul className="project-highlights">
                {project.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>

              <div className="project-tech">
                {project.technologies.map((tech) => (
                  <span key={tech} className="tag">{tech}</span>
                ))}
              </div>

              <div className="project-actions">
                {project.demoRequest && (
                  <a
                    href={`mailto:${personalInfo.email}?subject=${encodeURIComponent(`Demo request: ${project.title}`)}`}
                    className="btn btn-primary"
                  >
                    Ask for a demo <span className="arrow" aria-hidden="true">→</span>
                  </a>
                )}
                {project.screenshots && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setActiveGallery({ screenshots: project.screenshots!, index: 0 })}
                  >
                    View all {project.screenshots.length} screens
                  </button>
                )}
              </div>
            </div>

            {project.screenshots && (
              <div className="featured-gallery">
                <button
                  type="button"
                  className="gallery-main"
                  onClick={() => setActiveGallery({ screenshots: project.screenshots!, index: 0 })}
                  aria-label={`Open ${project.screenshots[0].label} screenshot`}
                >
                  <img src={project.screenshots[0].src} alt={project.screenshots[0].alt} loading="lazy" />
                </button>
                <div className="gallery-thumbs">
                  {project.screenshots.slice(1, 5).map((shot, idx) => (
                    <button
                      type="button"
                      key={shot.src}
                      className="gallery-thumb"
                      onClick={() => setActiveGallery({ screenshots: project.screenshots!, index: idx + 1 })}
                      aria-label={`Open ${shot.label} screenshot`}
                    >
                      <img src={shot.src} alt={shot.alt} loading="lazy" />
                      <span>{shot.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </article>
        ))}

        <div className="projects-grid">
          {others.map((project, index) => (
            <article
              key={project.id}
              className="project-card glow-card reveal"
              style={{ "--delay": `${index * 90}ms` } as React.CSSProperties}
            >
              <div className="project-visual">
                <ProjectVisual title={project.title} />
              </div>
              <div className="project-body">
                <h3 className="project-title">{project.title}</h3>
                <p className="project-description">{project.description}</p>

                <div className="project-tech">
                  {project.technologies.map((tech) => (
                    <span key={tech} className="tag">{tech}</span>
                  ))}
                </div>

                {project.links && (
                  <div className="project-links">
                    <a href={project.links.live} target="_blank" rel="noopener noreferrer" className="project-link">
                      View live <span aria-hidden="true">↗</span>
                    </a>
                    <a href={project.links.github} target="_blank" rel="noopener noreferrer" className="project-link is-muted">
                      Source <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>

        {activeScreenshot && activeGallery && (
          <div
            className="screenshot-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={activeScreenshot.label}
            onClick={() => setActiveGallery(null)}
          >
            <div className="screenshot-lightbox-content" onClick={(event) => event.stopPropagation()}>
              <button type="button" className="screenshot-lightbox-close" onClick={() => setActiveGallery(null)} aria-label="Close screenshot" autoFocus>×</button>
              <img src={activeScreenshot.src} alt={activeScreenshot.alt} />
              <button type="button" className="screenshot-lightbox-nav screenshot-lightbox-prev" onClick={() => changeScreenshot(-1)} aria-label="Previous screenshot">‹</button>
              <button type="button" className="screenshot-lightbox-nav screenshot-lightbox-next" onClick={() => changeScreenshot(1)} aria-label="Next screenshot">›</button>
              <p className="screenshot-lightbox-label">{activeScreenshot.label} · {activeGallery.index + 1} / {activeGallery.screenshots.length}</p>
            </div>
          </div>
        )}

        <section className="ai-engineering" id="ai-engineering" aria-labelledby="ai-engineering-title">
          <SectionHeader
            number="05"
            label="AI Engineering"
            title="Hands-on with local LLMs."
            subtitle="Running, tuning and wiring up coding models on my own hardware, and using agents in day-to-day development."
            id="ai-engineering-title"
          />
          <div className="ai-grid">
            {aiEngineeringExperience.map((experience, index) => (
              <article
                key={experience.id}
                className="ai-card glow-card reveal"
                style={{ "--delay": `${index * 90}ms` } as React.CSSProperties}
              >
                <span className="ai-index">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="ai-title">{experience.title}</h3>
                <p className="ai-description">{experience.description}</p>
                <ul className="ai-highlights">
                  {experience.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
};
