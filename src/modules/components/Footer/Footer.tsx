import React, { useState } from "react";
import { personalInfo, socialLinks, additionalInfo } from "../../../data/portfolio.data";
import { SocialIcon } from "../SocialIcon";
import "./Footer.css";

export const Footer: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${personalInfo.email}`;
    }
  };

  return (
    <footer className="footer" id="contact">
      <div className="container">
        <div className="contact reveal">
          <p className="section-label"><span className="num">08</span> / Contact</p>
          <h2 className="contact-title">
            Have a product to build? <span>Let's talk.</span>
          </h2>

          <div className="contact-actions">
            <a href={`mailto:${personalInfo.email}`} className="contact-email">
              {personalInfo.email}
            </a>
            <button type="button" className="copy-btn" onClick={copyEmail} aria-live="polite">
              {copied ? "Copied ✓" : "Copy"}
            </button>
          </div>

          <div className="contact-details">
            <a href={`tel:${personalInfo.phone}`}>{personalInfo.phone}</a>
            <span aria-hidden="true">·</span>
            <span>{personalInfo.location}</span>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {additionalInfo.currentYear} {personalInfo.name}</p>

          <ul className="footer-social" aria-label="Social profiles">
            {socialLinks.map((social) => (
              <li key={social.name}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  title={social.name}
                >
                  <SocialIcon name={social.name} />
                </a>
              </li>
            ))}
          </ul>

          <p>Built with React & TypeScript</p>
        </div>
      </div>
    </footer>
  );
};
