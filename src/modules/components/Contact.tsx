import React, { lazy, Suspense, useState } from "react";
import { personalInfo, socialLinks } from "../../data/portfolio.data";
import "./Contact.css";

const Resume = lazy(() => import("./Resume").then((module) => ({ default: module.Resume })));

export const Contact: React.FC = () => {
  const github = socialLinks.find((item) => item.name === "GitHub");
  const linkedin = socialLinks.find((item) => item.name === "LinkedIn");
  const [resumeOpen, setResumeOpen] = useState(false);
  return (
    <>
    <section className="page-section contact-page">
      <div className="contact-mountains" aria-hidden="true"><img src="/night-mountains.svg" alt="" /></div>
      <div className="content-shell reference-page-content contact-content">
        <header className="reference-heading">
          <p className="terminal-kicker">prateek@linux:~$ ./contact.sh</p>
          <h1>Let's Connect<span>.</span></h1>
          <p>Have a project, engineering challenge or idea in mind? Let's build something meaningful.</p>
        </header>
        <div className="contact-action-window">
          <div className="contact-window-title"><span className="window-controls" aria-hidden="true"><i /><i /><i /></span><span>contact</span><span>~/prateek</span></div>
          <div className="contact-actions">
            <a href={`mailto:${personalInfo.email}`}><span className="contact-icon">✉</span><span><b>Email Me</b><small>{personalInfo.email}</small></span><i>↗</i></a>
            <a href={`tel:${personalInfo.phone}`}><span className="contact-icon">☎</span><span><b>Mobile</b><small>{personalInfo.phone}</small></span><i>↗</i></a>
            {github && <a href={github.url} target="_blank" rel="noopener noreferrer"><span className="contact-icon">GH</span><span><b>GitHub</b><small>Source code and public projects</small></span><i>↗</i></a>}
            {linkedin && <a href={linkedin.url} target="_blank" rel="noopener noreferrer"><span className="contact-icon">in</span><span><b>LinkedIn</b><small>Professional profile</small></span><i>↗</i></a>}
            <button type="button" className="contact-resume-button" onClick={() => setResumeOpen(true)}><span className="contact-icon">▤</span><span><b>Resume</b><small>View or download experience and technical background</small></span><i>↗</i></button>
          </div>
          <p className="contact-prompt">prateek@linux:~$ <i /></p>
        </div>
      </div>
    </section>
    {resumeOpen && (
      <Suspense fallback={null}>
        <Resume initiallyOpen onClose={() => setResumeOpen(false)} />
      </Suspense>
    )}
    </>
  );
};
