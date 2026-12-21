import React from "react";
import type { Project } from "../data/portfolio.data";
import "./PlatformBadges.css";

type Platform = NonNullable<Project["platforms"]>[number];

/* Simple brand marks, drawn at 16px; used nominatively to say where the app runs. */
export const WindowsMark: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M0 2.2 6.5 1.3v6.2H0zM7.3 1.2 16 0v7.5H7.3zM0 8.3h6.5v6.3L0 13.7zM7.3 8.3H16V16l-8.7-1.2z" />
  </svg>
);
const AppleMark = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M11.2 8.5c0-1.6 1.3-2.4 1.4-2.5-.8-1.1-2-1.3-2.4-1.3-1-.1-2 .6-2.5.6s-1.3-.6-2.2-.6C4.4 4.7 3.3 5.4 2.7 6.5c-1.2 2.1-.3 5.2.9 6.9.6.8 1.2 1.7 2.1 1.7.8 0 1.2-.5 2.2-.5s1.3.5 2.2.5c.9 0 1.5-.8 2-1.7.6-.9.9-1.8.9-1.9-.1 0-1.8-.7-1.8-3zM9.6 3.6c.5-.6.8-1.4.7-2.2-.7 0-1.5.5-2 1.1-.4.5-.8 1.3-.7 2.1.8.1 1.5-.4 2-1z" />
  </svg>
);
const AndroidMark = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M11.5 3.3 12.6 1.4a.3.3 0 0 0-.5-.3l-1.1 2A7 7 0 0 0 8 2.5a7 7 0 0 0-3 .6l-1.1-2a.3.3 0 1 0-.5.3l1.1 1.9A5.7 5.7 0 0 0 1.5 8h13a5.7 5.7 0 0 0-3-4.7zM5 6.2a.7.7 0 1 1 0-1.4.7.7 0 0 1 0 1.4zm6 0a.7.7 0 1 1 0-1.4.7.7 0 0 1 0 1.4zM1.5 9h13v1.2a4 4 0 0 1-4 4h-5a4 4 0 0 1-4-4z" />
  </svg>
);
const MARKS: Record<Platform["id"], React.FC> = { windows: WindowsMark, ios: AppleMark, ipados: AppleMark, macos: AppleMark, android: AndroidMark };

/**
 * Where the app runs. Available platforms are lit (and link to the download when `href` is given);
 * the rest are dimmed with their status in the tooltip and accessible name.
 * Pass `interactive={false}` inside another link (e.g. the Home cards) to avoid nesting anchors.
 */
export const PlatformBadges: React.FC<{ platforms: Platform[]; href?: string; interactive?: boolean; className?: string }> = ({
  platforms,
  href,
  interactive = true,
  className,
}) => {
  // inside another link only phrasing content is valid, so fall back to spans
  const List = interactive ? "ul" : "span";
  const Item = interactive ? "li" : "span";
  return (
  <List className={`platforms${className ? ` ${className}` : ""}`} aria-label="Platforms" role={interactive ? undefined : "list"}>
    {platforms.map((p) => {
      const Mark = MARKS[p.id];
      const content = (
        <>
          <Mark />
          <span>{p.label}</span>
        </>
      );
      const label = `${p.label}: ${p.note}`;
      return (
        <Item key={p.id} role={interactive ? undefined : "listitem"}>
          {p.available && href && interactive ? (
            <a className="platform is-on" href={href} download title={label} aria-label={`${p.label}: ${p.note}`}>
              {content}
            </a>
          ) : (
            <span className={`platform${p.available ? " is-on" : " is-off"}`} title={label}>
              {content}
              {!p.available && <span className="platform-soon" aria-hidden="true">soon</span>}
              <span className="sr-only"> ({p.note})</span>
            </span>
          )}
        </Item>
      );
    })}
  </List>
  );
};
