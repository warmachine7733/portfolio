import React from "react";

interface SectionHeaderProps {
  number: string;
  label: string;
  title: string;
  subtitle?: string;
  id?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ number, label, title, subtitle, id }) => (
  <header className="section-head reveal">
    <p className="section-label">
      <span className="num">{number}</span> / {label}
    </p>
    <h2 className="section-title" id={id}>{title}</h2>
    {subtitle && <p className="section-subtitle">{subtitle}</p>}
  </header>
);
