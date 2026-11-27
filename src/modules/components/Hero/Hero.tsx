import React from "react";
import { personalInfo } from "../../../data/portfolio.data";
import "./Hero.css";

export const Hero: React.FC = () => (
  <section className="home-page">
    <div className="hero-landscape" aria-hidden="true">
      <img className="landscape-image" src="/night-mountains.svg" alt="" />
      <div className="hero-moon" />
      <img className="tux-mascot" src="/tux.svg" alt="" />
      <a className="tux-attribution" href="https://commons.wikimedia.org/wiki/File:Tux.svg" target="_blank" rel="noopener noreferrer" tabIndex={-1}>Tux by Larry Ewing and The GIMP</a>
    </div>
    <div className="home-shell">
      <div className="hero-terminal" aria-label="Portfolio terminal">
        <div className="terminal-titlebar">
          <span className="window-controls" aria-hidden="true"><i /><i /><i /></span>
          <span>prateek@linux:~</span>
          <span className="terminal-title-actions">− &nbsp; □ &nbsp; ×</span>
        </div>
        <div className="terminal-body">
          <p className="terminal-prompt">prateek@linux:~$ whoami</p>
          <h1>Prateek</h1>
          <h2>Senior Software Engineer</h2>
          <p className="hero-role">Frontend / Full-Stack · <span>{personalInfo.yearsOfExperience} Experience</span></p>
          <p className="terminal-description">Building scalable, user-focused web applications with React, TypeScript and Node.js.</p>
          <div className="hero-actions">
            <a href="/projects" data-route className="app-button primary"><span aria-hidden="true">‹/›</span> View Projects <b>→</b></a>
            <a href="/about" data-route className="app-button"><span aria-hidden="true">♙</span> About Me</a>
          </div>
          <p className="terminal-end-prompt">prateek@linux:~$ <i /></p>
        </div>
      </div>

      <div className="hero-info-strip">
        <article><span className="info-symbol">‹/›</span><div><h2>{personalInfo.yearsOfExperience}</h2><p>Experience</p></div></article>
        <article><span className="stack-symbol" aria-hidden="true"><i /><i /><i /></span><div><h2>Frontend &amp; Full-Stack</h2><p>React · TypeScript · Node.js</p></div></article>
        <article><span className="info-symbol">⬡</span><div><h2>Product Engineering</h2><p>Build · Scale · Maintain</p></div></article>
        <article><span className="terminal-symbol">&gt;_</span><div><h2>Linux &amp; Automation</h2><p>Self-hosting · DevOps · Tools</p></div></article>
      </div>
    </div>
    <span className="sr-only">Portfolio for {personalInfo.name}, {personalInfo.title}.</span>
  </section>
);
