import React, { Suspense, lazy, useEffect, useState } from "react";
import "./Resume.css";

// The PDF viewer (and the resume bytes) load only when the preview is opened
const ResumeViewer = lazy(() => import("./ResumeViewer"));

const RESUME_URL = "/Prateek-Jena-Resume.pdf";

export const Resume: React.FC = () => {
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  useEffect(() => {
    if (!isViewerOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsViewerOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isViewerOpen]);

  return (
    <section id="resume" className="resume section">
      <div className="container">
        <div className="resume-content glow-card reveal">
          <div className="resume-copy">
            <p className="section-label"><span className="num">07</span> / Resume</p>
            <h2 className="resume-title">The one-page version.</h2>
            <p className="resume-description">
              A concise overview of my experience, technical strengths and the products I've helped build.
            </p>
          </div>
          <div className="resume-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setIsViewerOpen(true)}>
              Preview
            </button>
            <a href={RESUME_URL} download="Prateek-Jena-Resume.pdf" className="btn btn-primary">
              Download PDF <span className="arrow" aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
      </div>

      {isViewerOpen && (
        <div
          className="resume-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Resume preview"
          onClick={() => setIsViewerOpen(false)}
        >
          <div className="resume-modal-content" onClick={(event) => event.stopPropagation()}>
            <div className="resume-modal-bar">
              <span>Prateek-Jena-Resume.pdf</span>
              <button
                type="button"
                className="resume-modal-close"
                aria-label="Close resume preview"
                onClick={() => setIsViewerOpen(false)}
                autoFocus
              >
                ×
              </button>
            </div>
            <div className="resume-viewer">
              <Suspense fallback={<div className="resume-loading">Loading preview…</div>}>
                <ResumeViewer />
              </Suspense>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
