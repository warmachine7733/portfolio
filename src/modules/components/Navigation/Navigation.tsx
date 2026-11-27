import React, { useEffect, useState } from "react";
import { socialLinks } from "../../../data/portfolio.data";
import "./Navigation.css";

interface NavigationProps { path: string; }

const Icon = ({ children }: { children: React.ReactNode }) => <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">{children}</svg>;

export const Navigation: React.FC<NavigationProps> = ({ path }) => {
  const [open, setOpen] = useState(false);
  const github = socialLinks.find((item) => item.name === "GitHub");
  const linkedin = socialLinks.find((item) => item.name === "LinkedIn");
  const items = [
    { path: "/", label: "Home", icon: "⌂" },
    { path: "/projects", label: "Projects", icon: "▱" },
    { path: "/blog", label: "Blog", icon: "▤" },
    { path: "/about", label: "About", icon: "♙" },
    { path: "/contact", label: "Contact", icon: "✉" },
  ];

  useEffect(() => setOpen(false), [path]);
  return (
    <header className="top-panel">
      <span className="desktop-controls" aria-hidden="true"><i /><i /><i /></span>
      <div className="top-panel-inner">
        <a className="app-mark" href="/" data-route aria-label="Prateek Jena home">
          <svg className="arch-mark" viewBox="0 0 32 32" aria-hidden="true"><path d="m16 3-5 9 5-3 5 3Zm-8 8-5 14h8l5-8 5 8h8L21 11l-5 6Z" fill="currentColor" /></svg>
          <span>prateek@linux:<b>~</b></span>
        </a>
        <nav aria-label="Primary navigation">
          <button className="panel-menu-button" type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="primary-links" aria-label="Toggle navigation">☰</button>
          <ul id="primary-links" className={`panel-links ${open ? "open" : ""}`}>
            {items.map((item) => <li key={item.path}><a href={item.path} data-route className={path === item.path ? "active" : ""} aria-current={path === item.path ? "page" : undefined}><span>{item.icon}</span>{item.label}</a></li>)}
          </ul>
        </nav>
        <div className="panel-actions">
          {github && <a href={github.url} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Icon><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.9a3.4 3.4 0 0 0-.9-2.7c3-.3 6.1-1.5 6.1-6.8a5.3 5.3 0 0 0-1.4-3.7 4.9 4.9 0 0 0-.1-3.7s-1.1-.4-3.8 1.4a13 13 0 0 0-7 0C6.3.7 5.2 1.1 5.2 1.1A4.9 4.9 0 0 0 5.1 4.8a5.3 5.3 0 0 0-1.4 3.7c0 5.3 3.1 6.5 6.1 6.8a3.4 3.4 0 0 0-.9 2.7V22" /></Icon></a>}
          {linkedin && <a href={linkedin.url} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Icon><path d="M6 9v10M6 5.5v.1M11 19V9m0 4.5c0-2.5 1.6-4.5 4-4.5s4 1.8 4 4.5V19M3 9h6" /></Icon></a>}
        </div>
      </div>
    </header>
  );
};
