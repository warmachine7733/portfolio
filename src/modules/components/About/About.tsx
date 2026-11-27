import React, { lazy, Suspense, useState } from "react";
import { personalInfo, skills, workExperience } from "../../../data/portfolio.data";
import "./About.css";

const Resume = lazy(() => import("../Resume").then((module) => ({ default: module.Resume })));
const skillGroups = [
  { title: "Frontend", values: skills.frontend },
  { title: "Backend", values: skills.backend },
  { title: "State & data", values: ["Redux", "Firebase", "MongoDB"] },
  { title: "Infrastructure", values: skills.devtools },
];

export const About: React.FC = () => {
  const [resumeOpen, setResumeOpen] = useState(false);

  return (
  <div className="about-page">
    <section className="page-section about-section">
      <div className="content-shell reference-page-content about-reference">
        <header className="reference-heading">
          <p className="terminal-kicker">prateek@linux:~$ cat about.md</p>
          <h1>About Me<span>.</span></h1>
          <p>Building thoughtful software from interface to infrastructure.</p>
        </header>
        <div className="about-layout">
          <section className="profile-panel">
            <div className="profile-summary">
              <div className="profile-avatar"><span>PJ</span></div>
              <div><h2>{personalInfo.name}</h2><p>{personalInfo.title}</p><span><i className="status-dot" /> {personalInfo.location}</span></div>
            </div>
            <p className="profile-intro">{personalInfo.description}</p>
            <div className="profile-facts">
              <span><b>{personalInfo.yearsOfExperience}</b> experience</span>
              <span><b>React · TypeScript</b> primary stack</span>
              <a href={`tel:${personalInfo.phone}`}><b>{personalInfo.phone}</b> mobile</a>
            </div>
          </section>
          <div className="about-main-column">
            <section className="reference-window experience-window">
              <div className="reference-window-title"><span>Experience</span><small>career-history.md</small></div>
              <div className="compact-timeline">
                {workExperience.map((role) => <article key={role.id}><span className="timeline-dot" aria-hidden="true" /><div><h2>{role.position}</h2><h3>{role.company}</h3><time>{role.duration}</time><p>{role.description}</p></div></article>)}
              </div>
            </section>
            <section className="reference-window tech-window">
              <div className="reference-window-title"><span>Technical environment</span><small>stack.json</small></div>
              <div className="tech-list">
                {skillGroups.map((group) => <div key={group.title}><span>{group.title}</span><div className="tag-list">{group.values.map((value) => <span key={value}>{value}</span>)}</div></div>)}
              </div>
            </section>
          </div>
        </div>
        <div className="about-resume-actions">
          <button type="button" className="about-resume-link" onClick={() => setResumeOpen(true)}>View Resume <span>↗</span></button>
          <a className="about-resume-link" href="/Prateek-Jena-Resume.pdf" download="Prateek-Jena-Resume.pdf">Download Resume <span>↓</span></a>
        </div>
      </div>
    </section>
    <Suspense fallback={null}><Resume initiallyOpen={resumeOpen} onClose={() => setResumeOpen(false)} /></Suspense>
  </div>
  );
};
