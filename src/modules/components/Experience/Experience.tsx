import React, { useEffect, useRef, useState } from "react";
import { workExperience, education } from "../../../data/portfolio.data";
import { SectionHeader } from "../SectionHeader";
import "./Experience.css";

type TabType = "work" | "education";

interface TimelineEntry {
  id: number;
  title: string;
  org: string;
  date: string;
  description: string;
  extra?: string;
  highlights?: string[];
  metric?: { value: string; label: string };
  tech?: string[];
  current?: boolean;
}

const workEntries: TimelineEntry[] = workExperience.map((item) => ({
  id: item.id,
  title: item.position,
  org: item.company,
  date: item.duration,
  description: item.description,
  highlights: item.highlights,
  metric: item.metric,
  tech: item.tech,
  current: !item.exitDate,
}));

const educationEntries: TimelineEntry[] = education.map((item) => ({
  id: item.id,
  title: item.degree,
  org: item.institution,
  date: item.duration,
  description: item.details,
  extra: item.field || undefined,
}));

export const Experience: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>("work");
  const timelineRef = useRef<HTMLOListElement>(null);
  const entries = activeTab === "work" ? workEntries : educationEntries;

  // Fill the timeline rail as the user scrolls through it
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = timelineRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const anchor = window.innerHeight * 0.6;
      const progress = Math.min(1, Math.max(0, (anchor - rect.top) / rect.height));
      el.style.setProperty("--progress", progress.toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [activeTab]);

  return (
    <section id="experience" className="experience section">
      <div className="container">
        <SectionHeader
          number="02"
          label="Experience"
          title="Where I've built things."
          subtitle="Eight-plus years across payments, banking, telecom and enterprise platforms, from architecture to production support."
        />

        <div className="tabs reveal" role="tablist" aria-label="Experience type">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "work"}
            className={`tab-button ${activeTab === "work" ? "active" : ""}`}
            onClick={() => setActiveTab("work")}
          >
            Work
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "education"}
            className={`tab-button ${activeTab === "education" ? "active" : ""}`}
            onClick={() => setActiveTab("education")}
          >
            Education
          </button>
        </div>

        <ol className="timeline" ref={timelineRef} key={activeTab}>
          {entries.map((item, index) => (
            <li
              key={item.id}
              className="timeline-item reveal"
              style={{ "--delay": `${Math.min(index, 3) * 60}ms` } as React.CSSProperties}
            >
              <div className="timeline-date">
                {item.current && <span className="current-badge">Now</span>}
                {item.date}
              </div>
              <span className={`timeline-dot${item.current ? " is-current" : ""}`} aria-hidden="true"></span>
              <article className={`timeline-card glow-card${item.metric ? " has-metric" : ""}`}>
                <div className="timeline-main">
                  <h3 className="timeline-title">{item.title}</h3>
                  <p className="timeline-company">{item.org}</p>
                  {item.extra && <p className="timeline-field">{item.extra}</p>}
                  <p className="timeline-description">{item.description}</p>
                  {item.highlights && item.highlights.length > 0 && (
                    <ul className="timeline-highlights">
                      {item.highlights.map((highlight) => (
                        <li key={highlight}>{highlight}</li>
                      ))}
                    </ul>
                  )}
                  {item.tech && (
                    <div className="timeline-tech">
                      {item.tech.map((tech) => (
                        <span key={tech} className="tag">{tech}</span>
                      ))}
                    </div>
                  )}
                </div>
                {item.metric && (
                  <div className="timeline-metric">
                    <span className="metric-value">{item.metric.value}</span>
                    <span className="metric-label">{item.metric.label}</span>
                  </div>
                )}
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
