import React from "react";
import { additionalInfo, personalInfo } from "../../../data/portfolio.data";
import "./Footer.css";

export const Footer: React.FC = () => (
  <footer className="footer">
    <div className="content-shell footer-inner">
      <a className="footer-brand" href="/" data-route>prateek@linux:<b>~</b></a>
      <p>Designed and built by {personalInfo.name} · React + TypeScript</p>
      <span>© {additionalInfo.currentYear}</span>
      <a href="#main-content" className="back-top" aria-label="Back to top">↑</a>
    </div>
  </footer>
);
