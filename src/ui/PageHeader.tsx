import React from "react";

interface PageHeaderProps {
  /** Mono path label, e.g. "/work" */
  path: string;
  title: string;
  intro?: React.ReactNode;
  /** Optional artwork on the right (e.g. a porthole banner from src/scene) */
  art?: React.ReactNode;
}

/** Standard inner-page header. Uses the h1 for the page. */
export const PageHeader: React.FC<PageHeaderProps> = ({ path, title, intro, art }) => (
  <header className="page-header container">
    <div>
      <p className="mono-label">{path}</p>
      <h1>{title}</h1>
      {intro && <p className="page-intro">{intro}</p>}
    </div>
    {art && <div className="page-header-art">{art}</div>}
  </header>
);
