import React, { useState } from "react";
import { personalInfo, projects } from "../../../data/portfolio.data";
import "./Projects.css";

const projectSymbol = (index: number) => ["↗", "◔", "♧", "▧"][index % 4];

export const Projects: React.FC = () => {
  const [gallery, setGallery] = useState<{ images: NonNullable<typeof projects[number]["screenshots"]>; index: number } | null>(null);
  const image = gallery?.images[gallery.index];

  return (
    <section className="page-section projects-page">
      <div className="content-shell reference-page-content">
        <header className="reference-heading">
          <p className="terminal-kicker">prateek@linux:~$ ls ./projects</p>
          <h1>Projects<span>.</span></h1>
          <p>Selected work, side projects and engineering tools.</p>
        </header>
        <div className="project-card-grid">
          {projects.map((project, index) => (
            <article className="reference-project-card" key={project.id}>
              <div className="project-card-top">
                <span className="project-symbol" aria-hidden="true">{projectSymbol(index)}</span>
                <div><h2>{project.title}</h2><p>{project.description}</p></div>
                <span className="external-arrow" aria-hidden="true">↗</span>
              </div>
              <div className="tag-list">{project.technologies.slice(0, 5).map((tech) => <span key={tech}>{tech}</span>)}</div>
              <div className="project-card-actions">
                {project.links?.live && <a href={project.links.live} target="_blank" rel="noopener noreferrer">Live project <span>↗</span></a>}
                {project.links?.github && <a href={project.links.github} target="_blank" rel="noopener noreferrer">GitHub <span>↗</span></a>}
                {project.screenshots && <button type="button" onClick={() => setGallery({ images: project.screenshots!, index: 0 })}>Screenshots <span>↗</span></button>}
                {project.demoRequest && <a href={`mailto:${personalInfo.email}?subject=${encodeURIComponent(`Demo request: ${project.title}`)}`}>Request demo <span>↗</span></a>}
              </div>
            </article>
          ))}
        </div>
      </div>
      {image && gallery && (
        <div className="project-lightbox" role="dialog" aria-modal="true" aria-label="Project screenshots" onClick={() => setGallery(null)}>
          <div onClick={(event) => event.stopPropagation()}>
            <button type="button" onClick={() => setGallery(null)} aria-label="Close screenshots">×</button>
            <img src={image.src} alt={image.alt} />
            <div className="lightbox-footer">
              <button type="button" onClick={() => setGallery({ ...gallery, index: (gallery.index - 1 + gallery.images.length) % gallery.images.length })} aria-label="Previous screenshot">←</button>
              <span>{image.label} · {gallery.index + 1} / {gallery.images.length}</span>
              <button type="button" onClick={() => setGallery({ ...gallery, index: (gallery.index + 1) % gallery.images.length })} aria-label="Next screenshot">→</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
