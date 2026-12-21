import React from "react";
import { additionalInfo, personalInfo, socialLinks } from "../data/portfolio.data";
import { Link, ROUTES } from "../router";
import { SocialIcon } from "../ui/SocialIcon";
import "./SiteFooter.css";

export const SiteFooter: React.FC = () => (
  <footer className="site-footer">
    <div className="container site-footer-inner">
      <p className="site-footer-sign">
        © {additionalInfo.currentYear} {personalInfo.name} <span aria-hidden="true">·</span> {personalInfo.location}
      </p>
      <p className="site-footer-credit">
        Cat purr:{" "}
        <a href="https://commons.wikimedia.org/wiki/File:Cat_purring.ogg" target="_blank" rel="noopener noreferrer">
          "Cat purring"
        </a>{" "}
        by Peter Hull,{" "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">
          CC BY-SA 4.0
        </a>
        , trimmed
      </p>
      <nav aria-label="Footer">
        <ul className="site-footer-links">
          {ROUTES.map((route) => (
            <li key={route.path}>
              <Link to={route.path}>/{route.path === "/" ? "home" : route.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <ul className="site-footer-social">
        {socialLinks.map((link) => (
          <li key={link.name}>
            <a href={link.url} target="_blank" rel="noopener noreferrer" aria-label={link.name} title={link.name}>
              <SocialIcon name={link.name} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  </footer>
);
