import React from "react";
import { personalInfo, socialLinks } from "../../data/portfolio.data";
import { CopyButton, SocialIcon } from "../../ui";
import { ResumeActions } from "../../features/resume/ResumeProvider";
import { Lantern, PortholeBanner, Radio } from "../../scene";
import "./Contact.css";

const iconProps = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
} as const;

const MailIcon = () => (
  <svg {...iconProps}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="M3.5 6.5 12 13l8.5-6.5" />
  </svg>
);

const PhoneIcon = () => (
  <svg {...iconProps}>
    <path d="M6.6 3.5h2.6l1.4 4-2 1.3a11 11 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z" />
  </svg>
);

const PinIcon = () => (
  <svg {...iconProps}>
    <path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11z" />
    <circle cx="12" cy="10" r="2.3" />
  </svg>
);

/** "https://www.linkedin.com/in/x/" -> "linkedin.com/in/x" */
const displayUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** Order of the profile rows, as in the reference: GitHub, LinkedIn, then the rest */
const ORDER = ["GitHub", "LinkedIn", "Medium", "Stack Overflow"];
const rank = (name: string) => (ORDER.includes(name) ? ORDER.indexOf(name) : ORDER.length);
const profiles = [...socialLinks].sort((a, b) => rank(a.name) - rank(b.name));

const delay = (i: number) => ({ "--delay": `${i * 50}ms` }) as React.CSSProperties;

const ContactPage: React.FC = () => (
  <main id="main" className="page contact-page">
    <section className="container contact-stage" aria-labelledby="contact-title">
      <div className="contact-copy">
        <p className="mono-label">/contact</p>
        <h1 id="contact-title" className="contact-title">
          Let&apos;s Build Something
        </h1>
        <p className="contact-intro">
          Have a project, opportunity or just want to talk tech? I&apos;d love to hear from you.
        </p>

        <ul className="contact-list" aria-label="Ways to reach me">
          <li className="contact-item reveal" style={delay(0)}>
            <span className="contact-icon">
              <MailIcon />
            </span>
            <span className="contact-body">
              <span className="contact-label">Email</span>
              <a href={`mailto:${personalInfo.email}`} className="contact-value">
                {personalInfo.email}
              </a>
            </span>
            <CopyButton
              value={personalInfo.email}
              label="Copy"
              ariaLabel="Copy email address"
              className="contact-copy-btn"
              fallbackHref={`mailto:${personalInfo.email}`}
            />
          </li>

          {profiles.map((social, i) => (
            <li key={social.name} className="contact-item reveal" style={delay(i + 1)}>
              <span className="contact-icon">
                <SocialIcon name={social.name} />
              </span>
              <span className="contact-body">
                <span className="contact-label">{social.name}</span>
                <a href={social.url} target="_blank" rel="noopener noreferrer" className="contact-value">
                  {displayUrl(social.url)}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </span>
            </li>
          ))}

          <li className="contact-item reveal" style={delay(profiles.length + 1)}>
            <span className="contact-icon">
              <PhoneIcon />
            </span>
            <span className="contact-body">
              <span className="contact-label">Phone</span>
              <a href={`tel:${personalInfo.phone.replace(/[^+\d]/g, "")}`} className="contact-value">
                {personalInfo.phone}
              </a>
            </span>
          </li>

          <li className="contact-item reveal" style={delay(profiles.length + 2)}>
            <span className="contact-icon">
              <PinIcon />
            </span>
            <span className="contact-body">
              <span className="contact-label">Location</span>
              <span className="contact-value contact-value-plain">{personalInfo.location}</span>
            </span>
          </li>
        </ul>

        <div className="contact-resume">
          <span className="contact-resume-label">Prefer paper?</span>
          <ResumeActions className="contact-resume-actions" />
        </div>
      </div>

      <div className="contact-scene" aria-hidden="true">
        <PortholeBanner variant="reef" className="contact-porthole" />
        <div className="contact-desk">
          <Radio className="contact-radio" />
          <Lantern className="contact-lantern" />
          <span className="contact-desk-top" />
          <span className="contact-desk-front" />
        </div>
      </div>
    </section>
  </main>
);

export default ContactPage;
