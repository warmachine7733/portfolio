import React, { Suspense, createContext, lazy, useCallback, useContext, useEffect, useMemo, useState } from "react";
import "./Resume.css";

// The PDF viewer (and the resume bytes) load only when the preview is opened
const ResumeViewer = lazy(() => import("./ResumeViewer"));

export const RESUME_URL = "/Prateek-Jena-Resume.pdf";
export const RESUME_FILENAME = "Prateek-Jena-Resume.pdf";

const ResumeContext = createContext<{ openPreview: () => void } | null>(null);

/** Hosts the resume preview modal once for the whole site. Open it from anywhere with useResume(). */
export const ResumeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const openPreview = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previouslyFocused?.focus?.();
    };
  }, [isOpen, close]);

  const value = useMemo(() => ({ openPreview }), [openPreview]);

  return (
    <ResumeContext.Provider value={value}>
      {children}
      {isOpen && (
        <div className="resume-modal" role="dialog" aria-modal="true" aria-label="Resume preview" onClick={close}>
          <div className="resume-modal-content" onClick={(event) => event.stopPropagation()}>
            <div className="resume-modal-bar">
              <span>~/{RESUME_FILENAME}</span>
              <div className="resume-modal-actions">
                <a href={RESUME_URL} download={RESUME_FILENAME} className="resume-modal-download">
                  Download <span aria-hidden="true">↓</span>
                </a>
                <button type="button" className="resume-modal-close" aria-label="Close resume preview" onClick={close} autoFocus>
                  ×
                </button>
              </div>
            </div>
            <div className="resume-viewer">
              <Suspense fallback={<div className="resume-loading">Loading preview…</div>}>
                <ResumeViewer />
              </Suspense>
            </div>
          </div>
        </div>
      )}
    </ResumeContext.Provider>
  );
};

export const useResume = () => {
  const value = useContext(ResumeContext);
  if (!value) throw new Error("useResume must be used inside ResumeProvider");
  return value;
};

/** Preview + download pair, usable on any page. */
export const ResumeActions: React.FC<{ className?: string }> = ({ className }) => {
  const { openPreview } = useResume();
  return (
    <div className={["resume-actions", className].filter(Boolean).join(" ")}>
      <button type="button" className="btn btn-outline" onClick={openPreview}>
        Preview resume
      </button>
      <a href={RESUME_URL} download={RESUME_FILENAME} className="btn btn-outline">
        Resume.pdf <span aria-hidden="true">↓</span>
      </a>
    </div>
  );
};
