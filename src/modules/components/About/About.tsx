import React from "react";
import { personalInfo, skills } from "../../../data/portfolio.data";
import { SectionHeader } from "../SectionHeader";
import "./About.css";

const skillGroups = [
  { title: "Frontend & Architecture", items: [...skills.frontend, ...skills.architecture], accent: true },
  { title: "AI & Prompting", items: skills.aiPrompting },
  { title: "State & Data", items: skills.stateData },
  { title: "Testing", items: skills.testing },
  { title: "Monitoring & Support", items: skills.monitoring },
  { title: "Backend & Cloud", items: skills.backendCloud },
  { title: "Engineering", items: skills.engineering },
];

const focusAreas = [
  { title: "Architecture", text: "Micro frontends, design systems and shared libraries that let 4+ teams ship independently." },
  { title: "Performance", text: "90+ Lighthouse scores, smaller bundles and faster, more reliable builds." },
  { title: "Production", text: "Hypercare and incident triage with Dynatrace and Azure dashboards." },
  { title: "Mentoring", text: "Leading a team of 4 frontend developers and setting code-review standards." },
];

export const About: React.FC = () => {
  return (
    <section id="about" className="about section">
      <div className="container">
        <SectionHeader number="01" label="About" title="Engineer first, product-minded always." />

        <div className="about-content">
          <div className="about-text reveal">
            <p className="about-intro">{personalInfo.description}</p>

            <ul className="focus-list">
              {focusAreas.map((area) => (
                <li key={area.title}>
                  <h3>{area.title}</h3>
                  <p>{area.text}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="skills-section">
            {skillGroups.map((group, index) => (
              <div
                key={group.title}
                className={`skill-row reveal${group.accent ? " skill-row-accent" : ""}`}
                style={{ "--delay": `${index * 80}ms` } as React.CSSProperties}
              >
                <h3>{group.title}</h3>
                <div className="skill-tags">
                  {group.items.map((skill) => (
                    <span key={skill} className="skill-tag">{skill}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
