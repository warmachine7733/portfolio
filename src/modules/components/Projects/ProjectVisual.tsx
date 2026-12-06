import React from "react";

/**
 * Lightweight illustrations for projects without hosted screenshots.
 * They depict what each tool does; they are not captures of real sessions.
 */
export const ProjectVisual: React.FC<{ title: string }> = ({ title }) => {
  if (title === "Local API Mock") {
    return (
      <div className="pv pv-devtools" aria-hidden="true">
        <div className="pv-bar">
          <span className="pv-tab is-active">Mocks</span>
          <span className="pv-tab">Network</span>
          <span className="pv-toggle"><i></i></span>
        </div>
        {[
          ["GET", "/api/users", "200", "mocked"],
          ["POST", "/api/orders", "201", "mocked"],
          ["GET", "/api/profile", "200", "live"],
          ["DELETE", "/api/cart/3", "204", "mocked"],
        ].map(([method, path, status, mode]) => (
          <div className="pv-row" key={path}>
            <span className="pv-method">{method}</span>
            <span className="pv-path">{path}</span>
            <span className="pv-status">{status}</span>
            <span className={`pv-mode ${mode === "mocked" ? "is-mocked" : ""}`}>{mode}</span>
          </div>
        ))}
      </div>
    );
  }

  if (title === "wp-react-cli") {
    return (
      <div className="pv pv-terminal" aria-hidden="true">
        <div className="pv-dots"><i></i><i></i><i></i></div>
        <p><span className="pv-prompt">$</span> npm install -g wp-react-cli</p>
        <p className="pv-dim">Scaffolding React + Webpack project…</p>
        <p><span className="pv-ok">✓</span> webpack config</p>
        <p><span className="pv-ok">✓</span> babel presets</p>
        <p><span className="pv-ok">✓</span> dev server ready<span className="pv-caret"></span></p>
      </div>
    );
  }

  if (title === "Package Version Tracker") {
    return (
      <div className="pv pv-table" aria-hidden="true">
        <div className="pv-row pv-head">
          <span>package</span><span>current</span><span>latest</span>
        </div>
        {[
          ["react", "17.0.2", "update"],
          ["redux", "4.2.1", "update"],
          ["webpack", "5.x", "ok"],
          ["axios", "1.x", "ok"],
        ].map(([name, version, state]) => (
          <div className="pv-row" key={name}>
            <span className="pv-path">{name}</span>
            <span className="pv-dim">{version}</span>
            <span className={`pv-pill ${state === "update" ? "is-update" : ""}`}>
              {state === "update" ? "update" : "up to date"}
            </span>
          </div>
        ))}
      </div>
    );
  }

  return null;
};
