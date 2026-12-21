import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { aiEngineeringExperience, personalInfo, projects, type Project } from "../../data/portfolio.data";
import { CabinFrame } from "../../scene";
import { PlatformBadges } from "../../ui";
import { WindowsMark } from "../../ui/PlatformBadges";
import { Gallery, ShotPicture } from "./Gallery";
import { FrameDiagram, OrbDiagram } from "./diagrams";
import { LocalApiMockArt, MediumServiceArt, OrbArt, PackageTrackerArt, WpReactCliArt } from "./illustrations";
import {
  IconChat,
  IconChevron,
  IconChip,
  IconCode,
  IconCube,
  IconExternal,
  IconLayers,
  IconMail,
  IconPackage,
  IconPlay,
  IconPuzzle,
  IconScreenPlay,
  IconSpark,
  IconTrend,
} from "./icons";
import "./Work.css";

/* ==========================================================================
   Categories (left column on desktop, chips on tablet/phone)
   ========================================================================== */
type Category = "apps" | "devtools" | "libs" | "trading";

/**
 * Category of each project, derived from what it actually is in portfolio.data.ts:
 * - FRAME: a cross-platform media app                          → Applications
 * - Auto Intraday Trading (ORB): a trading system + dashboard  → Applications, Trading
 * - Local API Mock: Chrome extension for developers            → Developer Tools
 * - wp-react-cli: published npm CLI                            → Developer Tools, Libraries & Packages
 * - Package Version Tracker: dependency dashboard for devs     → Developer Tools
 */
const CATEGORY_BY_SLUG: Record<string, Category[]> = {
  frame: ["apps"],
  "auto-intraday-trading": ["apps", "trading"],
  "local-api-mock": ["devtools"],
  "wp-react-cli": ["devtools", "libs"],
  "package-version-tracker": ["devtools"],
  "medium-posts-service": ["devtools"],
};

const CATEGORIES: { id: Category; label: string; short: string; Icon: React.FC<{ className?: string; size?: number }> }[] = [
  { id: "apps", label: "Applications", short: "Apps", Icon: IconScreenPlay },
  { id: "devtools", label: "Developer Tools", short: "Tools", Icon: IconCode },
  { id: "libs", label: "Libraries & Packages", short: "Packages", Icon: IconLayers },
  { id: "trading", label: "Trading", short: "Trading", Icon: IconTrend },
];

type Filter = "all" | Category;
const categoriesOf = (project: Project): Category[] => CATEGORY_BY_SLUG[project.slug] ?? [];

/* ==========================================================================
   Visuals
   ========================================================================== */
const ILLUSTRATIONS: Record<string, React.FC> = {
  "medium-posts-service": MediumServiceArt,
  "local-api-mock": LocalApiMockArt,
  "wp-react-cli": WpReactCliArt,
  "package-version-tracker": PackageTrackerArt,
  "auto-intraday-trading": OrbArt,
};

const PROJECT_ICON: Record<string, React.FC<{ className?: string; size?: number }>> = {
  frame: IconPlay,
  "local-api-mock": IconPuzzle,
  "wp-react-cli": IconCode,
  "package-version-tracker": IconPackage,
  "auto-intraday-trading": IconTrend,
  "medium-posts-service": IconChat,
};

/** Row thumbnail: FRAME shows its real home screenshot in a tablet bezel; the rest are labelled drawings. */
const Thumb: React.FC<{ project: Project }> = ({ project }) => {
  const shot = project.screenshots?.[0];
  if (shot) {
    return (
      <figure className="work-thumb is-device">
        <span className="work-thumb-bezel">
          <ShotPicture shot={shot} size="thumb" className="work-thumb-shot" />
        </span>
        <figcaption className="sr-only">Screenshot of the {project.title} home screen</figcaption>
      </figure>
    );
  }
  const Art = ILLUSTRATIONS[project.slug];
  if (!Art) return null;
  return (
    <figure className="work-thumb is-art">
      <Art />
      <span className="work-thumb-tag mono" title="Drawn illustration, not a screenshot">
        Illustration
      </span>
    </figure>
  );
};

/* ==========================================================================
   Detail pieces (inside "Show more")
   ========================================================================== */
const CASE_BLOCKS: { key: keyof NonNullable<Project["caseStudy"]>; title: string; glyph: string }[] = [
  { key: "architecture", title: "Architecture", glyph: "▦" },
  { key: "challenges", title: "Engineering challenges", glyph: "⚑" },
  { key: "decisions", title: "Implementation decisions", glyph: "⎇" },
  { key: "outcomes", title: "Outcomes", glyph: "◎" },
];

const CaseStudy: React.FC<{ project: Project }> = ({ project }) => {
  const blocks = CASE_BLOCKS.filter(({ key }) => (project.caseStudy?.[key]?.length ?? 0) > 0);
  if (!blocks.length) return null;
  return (
    <div className={`work-case is-${blocks.length}`}>
      {blocks.map(({ key, title, glyph }) => (
        <section key={key} className="work-case-block" aria-label={`${project.title}: ${title}`}>
          <h4>
            <span aria-hidden="true">{glyph}</span> {title}
          </h4>
          <ul>
            {project.caseStudy![key]!.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};

const StatusBadge: React.FC<{ project: Project }> = ({ project }) => (
  <span className={`work-status is-${project.status}`}>
    <span className="work-status-dot" aria-hidden="true" />
    {project.statusLabel}
  </span>
);

const Links: React.FC<{ project: Project }> = ({ project }) => (
  <div className="work-actions">
    {project.download && (
      <a href={project.download.href} download className="btn btn-primary btn-win">
        <WindowsMark size={16} /> {project.download.label} <span className="mono">· {project.download.size}</span> <span className="arrow" aria-hidden="true">↓</span>
      </a>
    )}
    {project.demoRequest && (
      <a href={`mailto:${personalInfo.email}?subject=${encodeURIComponent(`Demo request: ${project.title}`)}`} className={project.download ? "btn btn-outline" : "btn btn-primary"}>
        Request a demo <span className="arrow" aria-hidden="true">→</span>
      </a>
    )}
    {project.links?.live && (
      <a href={project.links.live} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
        {project.status === "published" ? `View on ${project.statusLabel}` : project.links.live.includes("medium.com") ? "Read the posts on Medium" : "View live"} <span className="arrow" aria-hidden="true">↗</span>
      </a>
    )}
    {project.links?.github && (
      <a href={project.links.github} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
        Source on GitHub <span className="arrow" aria-hidden="true">↗</span>
      </a>
    )}
    {!project.links && !project.demoRequest && !project.download && <span className="work-private-note mono">Private repository · no public link yet</span>}
    {project.download && <p className="work-download-note mono">{project.download.note}</p>}
  </div>
);

/* ==========================================================================
   Expand / collapse: smooth height via grid rows; inert while closed
   ========================================================================== */
const Collapsible: React.FC<{ id: string; open: boolean; label: string; children: React.ReactNode }> = ({ id, open, label, children }) => {
  // Mount heavy detail (gallery, diagrams) on first open, then keep it for a smooth close
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) setMounted(true);
  }, [open]);
  return (
    <div id={id} className={`work-more${open ? " is-open" : ""}`} role="region" aria-label={label} inert={!open}>
      <div className="work-more-inner">{mounted && children}</div>
    </div>
  );
};

const ToggleButton: React.FC<{ open: boolean; controls: string; onClick: () => void; name: string; className?: string }> = ({
  open,
  controls,
  onClick,
  name,
  className,
}) => (
  <button type="button" className={`work-toggle${className ? ` ${className}` : ""}`} aria-expanded={open} aria-controls={controls} onClick={onClick}>
    <span>{open ? "Show less" : "Show more"}</span>
    <span className="sr-only"> about {name}</span>
    <IconChevron className="work-toggle-icon" size={16} />
  </button>
);

/* ==========================================================================
   Project row (ref 02)
   ========================================================================== */
const ProjectRow: React.FC<{ project: Project; hidden: boolean; open: boolean; onToggle: () => void }> = ({ project, hidden, open, onToggle }) => {
  const Glyph = PROJECT_ICON[project.slug] ?? IconCube;
  const architecture = project.caseStudy?.architecture?.[0];
  const outcome = project.caseStudy?.outcomes?.[0];
  const detailId = `${project.slug}-detail`;
  const tags = project.technologies.slice(0, 4);
  const isOrb = project.slug === "auto-intraday-trading";

  return (
    <article id={project.slug} className={`work-row${open ? " is-open" : ""}`} hidden={hidden} aria-labelledby={`${project.slug}-title`}>
      <div className="work-row-main">
        <Thumb project={project} />

        <div className="work-row-body">
          <h2 id={`${project.slug}-title`} className="work-row-title">
            <span className="work-row-icon" aria-hidden="true">
              <Glyph size={22} />
            </span>
            {project.title}
          </h2>
          <p className="work-row-desc">{project.description}.</p>
          {project.platforms && <PlatformBadges platforms={project.platforms} href={project.download?.href} />}
          <ul className="work-row-tags" aria-label={`${project.title} main technologies`}>
            {tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          {project.links?.live ? (
            <a className="work-row-ext" href={project.links.live} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title} (${project.statusLabel}), new tab`}>
              <IconExternal size={22} />
            </a>
          ) : project.download ? (
            <a className="work-row-ext work-row-ext--win" href={project.download.href} download aria-label={`${project.download.label}: ${project.title}, ${project.download.size}`}>
              <WindowsMark size={20} />
            </a>
          ) : project.demoRequest ? (
            <a
              className="work-row-ext"
              href={`mailto:${personalInfo.email}?subject=${encodeURIComponent(`Demo request: ${project.title}`)}`}
              aria-label={`Request a demo of ${project.title} by email`}
            >
              <IconMail size={22} />
            </a>
          ) : null}
        </div>

        <div className="work-row-aside">
          <ul className="work-row-facts">
            {architecture && (
              <li>
                <IconCube className="work-fact-icon" size={22} />
                <p>
                  <strong>Architecture:</strong> {architecture}
                </p>
              </li>
            )}
            <li>
              <IconTrend className="work-fact-icon" size={22} />
              <p>
                <strong>{outcome ? "Outcome:" : "Status:"}</strong> {outcome ?? project.statusLabel}
              </p>
            </li>
          </ul>
          <ToggleButton open={open} controls={detailId} onClick={onToggle} name={project.title} />
        </div>

      </div>

      <Collapsible id={detailId} open={open} label={`${project.title} details`}>
        <div className="work-detail">
          <div className={`work-detail-grid${project.screenshots ? " has-gallery" : ""}`}>
            <div className="work-detail-copy">
              <StatusBadge project={project} />
              <p className="work-long">{project.longDescription}</p>
              <h3 className="work-detail-h">Highlights</h3>
              <ul className="work-highlights">
                {project.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <h3 className="work-detail-h">Tech</h3>
              <ul className="tag-list work-tech" aria-label={`${project.title} technologies`}>
                {project.technologies.map((t) => (
                  <li key={t} className="tag">
                    {t}
                  </li>
                ))}
              </ul>
              <Links project={project} />
            </div>
            {project.screenshots ? (
              <Gallery shots={project.screenshots} title={project.title} />
            ) : null}
          </div>
          {project.slug === "frame" && <FrameDiagram />}
          {isOrb && <OrbDiagram />}
          <CaseStudy project={project} />
        </div>
      </Collapsible>
    </article>
  );
};

/* ==========================================================================
   AI engineering (compact row + Show more)
   ========================================================================== */
const AI_ICONS = [IconSpark, IconChat, IconChip];

const AiTerminal: React.FC = () => (
  <figure className="ai-term" aria-label="Terminal sketch of the local model setup">
    <div className="ai-term-bar" aria-hidden="true">
      <span />
      <span />
      <span />
      <em className="mono">home-lab · local inference</em>
    </div>
    <pre className="ai-term-body mono">
      <span className="ai-c"># personal experiments on my own machine</span>
      {"\n"}
      <span className="ai-p">$</span> ollama run qwen3-coder
      {"\n"}
      <span className="ai-p">$</span> ollama run qwen2.5-coder
      {"\n\n"}
      <span className="ai-c"># GPU acceleration</span>
      {"\n"}
      <span className="ai-k">backend</span>   AMD ROCm
      {"\n"}
      <span className="ai-k">offload</span>   GPU ⇄ CPU
      {"\n\n"}
      <span className="ai-c"># editor wiring</span>
      {"\n"}
      <span className="ai-k">client</span>    VS Code
      {"\n"}
      <span className="ai-k">debug</span>     tool-calling integration
      {"\n"}
      <span className="ai-p">$</span> <span className="term-cursor" aria-hidden="true" />
    </pre>
    <figcaption className="sr-only">
      Commands for running Qwen3 Coder and Qwen2.5 Coder with Ollama, using AMD ROCm GPU acceleration with GPU/CPU offloading, connected to VS Code.
    </figcaption>
  </figure>
);

const AiEngineering: React.FC<{ open: boolean; onToggle: () => void }> = ({ open, onToggle }) => (
  <section id="ai-engineering" className={`ai-row${open ? " is-open" : ""}`} aria-labelledby="ai-engineering-title">
    <div className="ai-row-main">
      <div className="ai-row-head">
        <p className="ai-row-path mono">/ ai-engineering</p>
        <h2 id="ai-engineering-title" className="ai-row-title">
          AI engineering, hands on
        </h2>
        <p className="ai-row-intro">
          How I use AI in day-to-day delivery, and what I run on my own hardware as personal experimentation. The local inference work is a home lab,
          not a production system.
        </p>
      </div>
      <ul className="ai-row-areas">
        {aiEngineeringExperience.map((exp, i) => {
          const Glyph = AI_ICONS[i % AI_ICONS.length];
          return (
            <li key={exp.id}>
              <Glyph className="ai-row-icon" size={20} />
              <div>
                <h3>{exp.title}</h3>
                <p>{exp.description}</p>
              </div>
            </li>
          );
        })}
      </ul>
      <ToggleButton open={open} controls="ai-engineering-detail" onClick={onToggle} name="AI engineering" className="ai-row-toggle" />
    </div>

    <Collapsible id="ai-engineering-detail" open={open} label="AI engineering details">
      <div className="ai-detail">
        <ol className="ai-list">
          {aiEngineeringExperience.map((exp, i) => (
            <li key={exp.id} className="ai-item">
              <span className="ai-num mono" aria-hidden="true">{`0${i + 1}`}</span>
              <div>
                <h4>{exp.title}</h4>
                <ul>
                  {exp.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
        <AiTerminal />
      </div>
    </Collapsible>
  </section>
);

/* ==========================================================================
   Page
   ========================================================================== */
const AI_ID = "ai-engineering";

const WorkPage: React.FC = () => {
  const [filter, setFilter] = useState<Filter>("all");
  const [openSet, setOpenSet] = useState<Set<string>>(() => new Set());
  const lastHash = useRef<string>("");

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: projects.length, apps: 0, devtools: 0, libs: 0, trading: 0 };
    projects.forEach((p) => categoriesOf(p).forEach((cat) => (c[cat] += 1)));
    return c;
  }, []);

  const isShown = useCallback((p: Project) => filter === "all" || categoriesOf(p).includes(filter), [filter]);
  const shownCount = projects.filter(isShown).length;

  const toggle = (id: string) =>
    setOpenSet((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  /*
   * Deep links: /work#<slug> clears a filter that would hide the row, expands it and scrolls to it.
   * The router uses pushState (no hashchange), so the hash is also checked on a light interval.
   */
  useEffect(() => {
    const apply = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      if (hash === lastHash.current) return;
      lastHash.current = hash;
      const target = projects.find((p) => p.slug === hash);
      if (!target && hash !== AI_ID) return;
      if (target) setFilter((f) => (f !== "all" && !categoriesOf(target).includes(f) ? "all" : f));
      setOpenSet((prev) => (prev.has(hash) ? prev : new Set(prev).add(hash)));
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }, 60);
    };
    apply();
    const timer = window.setInterval(apply, 300);
    window.addEventListener("hashchange", apply);
    window.addEventListener("popstate", apply);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("hashchange", apply);
      window.removeEventListener("popstate", apply);
    };
  }, []);

  const filters: { id: Filter; label: string; short: string; Icon?: React.FC<{ className?: string; size?: number }> }[] = [
    { id: "all", label: "All Projects", short: "All" },
    ...CATEGORIES.filter((c) => counts[c.id] > 0),
  ];

  return (
    <main id="main" className="page work-page">
      <CabinFrame top="porthole" bottom="desk" className="work-frame">
        <div className="work-layout">
          <aside className="work-side" aria-label="About this page">
            <div className="work-side-inner">
              <p className="work-path mono">/ work</p>
              <h1 className="work-h1">
                <span className="work-h1-wide">
                  Selected
                  <br /> Projects
                </span>
                <span className="work-h1-narrow">Selected Work</span>
              </h1>
              <p className="work-intro mono">A collection of products, tools, and experiments I&rsquo;ve built, shipped, and maintained.</p>

              <div className="work-cats" role="group" aria-label="Filter projects by category">
                {filters.map(({ id, label, short, Icon }) => (
                  <button key={id} type="button" className={`work-cat${id === "all" ? " is-all" : ""}`} aria-pressed={filter === id} onClick={() => setFilter(id)}>
                    {Icon ? <Icon className="work-cat-icon" size={20} /> : <span className="work-cat-dot" aria-hidden="true" />}
                    <span className="work-cat-label">{label}</span>
                    <span className="work-cat-short" aria-hidden="true">
                      {short}
                    </span>
                    <span className="work-cat-count">({counts[id]})</span>
                  </button>
                ))}
              </div>
              <p className="sr-only" aria-live="polite">
                Showing {shownCount} of {projects.length} projects
              </p>
            </div>
          </aside>

          <div className="work-main">
            <div className="work-rows">
              {projects.map((project) => (
                <ProjectRow key={project.slug} project={project} hidden={!isShown(project)} open={openSet.has(project.slug)} onToggle={() => toggle(project.slug)} />
              ))}
            </div>

            <AiEngineering open={openSet.has(AI_ID)} onToggle={() => toggle(AI_ID)} />
          </div>
        </div>
      </CabinFrame>
    </main>
  );
};

export default WorkPage;
