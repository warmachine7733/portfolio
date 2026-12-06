import React from "react";

const common = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  "aria-hidden": true,
  focusable: false,
} as const;

/** Simple line icons for the social networks listed in portfolio.data.ts */
export const SocialIcon: React.FC<{ name: string }> = ({ name }) => {
  switch (name) {
    case "LinkedIn":
      return (
        <svg {...common} fill="currentColor">
          <rect x="2.5" y="2.5" width="19" height="19" rx="4" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="8" cy="8" r="1.4" />
          <rect x="6.8" y="10.3" width="2.4" height="7" rx="0.4" />
          <path d="M11.2 10.3h2.3v1c.5-.8 1.4-1.2 2.4-1.2 1.9 0 2.9 1.2 2.9 3.4v3.8h-2.4v-3.5c0-1-.4-1.6-1.3-1.6s-1.5.6-1.5 1.6v3.5h-2.4z" />
        </svg>
      );
    case "Medium":
      return (
        <svg {...common} fill="currentColor">
          <ellipse cx="7" cy="12" rx="5" ry="5.4" />
          <ellipse cx="16" cy="12" rx="2.6" ry="5.1" />
          <ellipse cx="21" cy="12" rx="1" ry="4.6" />
        </svg>
      );
    case "GitHub":
      return (
        <svg {...common} viewBox="0 0 16 16" fill="currentColor">
          <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
        </svg>
      );
    case "Stack Overflow":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M4.5 14.5v6h14v-6" />
          <path d="M8 17.5h7.5M8.2 14l7.4 1.4M9 10.6l6.9 3.1M10.8 7.3l5.8 4.8M13.6 4.4l4.4 6.2" />
        </svg>
      );
    default:
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M7 17L17 7M9 7h8v8" />
        </svg>
      );
  }
};
