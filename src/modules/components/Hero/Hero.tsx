import React from "react";
import { personalInfo, socialLinks, workExperience } from "../../../data/portfolio.data";
import { SocialIcon } from "../SocialIcon";
import "./Hero.css";

export const Hero: React.FC = () => {
  const scrollToSection = (event: React.MouseEvent, id: string) => {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="hero" id="top">
      <div className="hero-content container">
        <div className="hero-text">
          <p className="hero-eyebrow">
            <span className="status-dot" aria-hidden="true"></span>
            {personalInfo.title}
          </p>
          <h1 className="hero-title">
            Hi, I'm <span className="highlight">{personalInfo.name}</span>
          </h1>
          <p className="hero-description">{personalInfo.bio}</p>

          <div className="hero-actions">
            <a href="#projects" className="btn btn-primary" onClick={(e) => scrollToSection(e, "projects")}>
              View my work <span className="arrow" aria-hidden="true">→</span>
            </a>
            <a href="#contact" className="btn btn-ghost" onClick={(e) => scrollToSection(e, "contact")}>
              Get in touch
            </a>
          </div>

          <div className="hero-meta">
            <dl className="hero-stats">
              <div>
                <dt>Experience</dt>
                <dd>{personalInfo.yearsOfExperience}</dd>
              </div>
              <div>
                <dt>Companies</dt>
                <dd>{workExperience.length}</dd>
              </div>
              <div>
                <dt>Based in</dt>
                <dd>{personalInfo.location}</dd>
              </div>
            </dl>

            <ul className="hero-social" aria-label="Social profiles">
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
          </div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="device">
            <div className="device-screen">
              <img src="/frame/frame-home.jpg" alt="" loading="eager" />
            </div>
          </div>

          <a
            href="#projects"
            className="hero-chip chip-project"
            tabIndex={-1}
            onClick={(e) => scrollToSection(e, "projects")}
          >
            <span className="chip-kicker">Featured build</span>
            <strong>FRAME</strong>
            <span className="chip-sub">Self-hosted media app · iOS, macOS, Windows</span>
          </a>

          <div className="hero-chip chip-terminal">
            <span className="term-dots"><i></i><i></i><i></i></span>
            <code>
              <span className="prompt">$</span> ollama run qwen3-coder
              <span className="caret"></span>
            </code>
          </div>
        </div>
      </div>

      <a href="#about" className="scroll-indicator" onClick={(e) => scrollToSection(e, "about")} aria-label="Scroll to About">
        <span className="mouse"></span>
      </a>
    </section>
  );
};
