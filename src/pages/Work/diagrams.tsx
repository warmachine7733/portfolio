import React from "react";

/*
 * Small architecture diagrams, built from facts in portfolio.data.ts only.
 * HTML nodes (so they reflow to a vertical stack on phones) joined by SVG connectors.
 */

interface Node {
  title: string;
  items: string[];
  tone?: "amber" | "teal" | "muted";
}

const Arrow: React.FC = () => (
  <li className="work-diagram-arrow" aria-hidden="true">
    <svg viewBox="0 0 40 16" width="40" height="16">
      <path d="M2 8h32" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 3" />
      <path d="M30 3l6 5-6 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  </li>
);

const Stage: React.FC<{ node: Node; index: number }> = ({ node, index }) => (
  <li className={`work-diagram-node is-${node.tone ?? "muted"}`}>
    <span className="work-diagram-step">{String(index + 1).padStart(2, "0")}</span>
    <strong>{node.title}</strong>
    <ul>
      {node.items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  </li>
);

const Diagram: React.FC<{ label: string; nodes: Node[]; footer?: React.ReactNode }> = ({ label, nodes, footer }) => (
  <figure className="work-diagram">
    <figcaption className="work-diagram-caption">
      <span className="work-diagram-dot" aria-hidden="true" />
      {label}
    </figcaption>
    <ol className="work-diagram-flow">
      {nodes.map((node, i) => (
        <React.Fragment key={node.title}>
          {i > 0 && <Arrow />}
          <Stage node={node} index={i} />
        </React.Fragment>
      ))}
    </ol>
    {footer && <div className="work-diagram-footer">{footer}</div>}
  </figure>
);

export const FrameDiagram: React.FC = () => (
  <Diagram
    label="system sketch · FRAME"
    nodes={[
      { title: "Sources", items: ["SMB over LAN", "SMB over Tailscale", "Local filesystem"], tone: "teal" },
      { title: "Identity & library", items: ["Unified media identity", "Movie · TV · anime · custom", "Metadata + progress"], tone: "amber" },
      { title: "Enrichment", items: ["TMDB metadata", "English subtitles", "Runs in background"], tone: "muted" },
      { title: "Native playback", items: ["AVFoundation", "Media Foundation", "FFmpeg processing"], tone: "amber" },
    ]}
    footer={
      <>
        <span>iOS</span>
        <span>iPadOS</span>
        <span>macOS</span>
        <span>Windows</span>
        <span className="is-planned">Android · planned</span>
      </>
    }
  />
);

export const OrbDiagram: React.FC = () => (
  <Diagram
    label="system sketch · Auto Intraday (ORB)"
    nodes={[
      { title: "Upstox API", items: ["Market data", "Order placement (live only)"], tone: "teal" },
      { title: "Python engine", items: ["FastAPI", "ORB + RVOL ranking", "ATR stops · 15:00 square-off"], tone: "amber" },
      { title: "SQLite", items: ["Instruments", "Safety controls", "Trade history"], tone: "muted" },
      { title: "React dashboard", items: ["TypeScript + Vite", "Served by FastAPI", "Real / paper results"], tone: "amber" },
    ]}
    footer={
      <>
        <span className="is-gate">paper: market data only, no orders</span>
        <span className="is-gate is-live">live: blocked until readiness check</span>
        <span>safety breakers</span>
        <span>Raspberry Pi · always on</span>
      </>
    }
  />
);
