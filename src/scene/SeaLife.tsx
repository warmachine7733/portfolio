import React from "react";
import { useReducedMotion } from "./hooks";

/**
 * Living porthole: vector sea creatures layered over the ocean plate.
 * Everything is CSS-animated (swim tracks, tail wags, fin flaps, bell pulses)
 * except the jellyfish tentacles, whose wave is SMIL path morphing.
 * Fish face left in their artwork; `dir="right"` mirrors them.
 * All of it is decorative (aria-hidden on the parent ocean layer).
 */

/* Shared gradients. Not display:none, or some browsers drop referenced paint servers. */
const Defs: React.FC = () => (
  <svg className="sl-defs" width="0" height="0" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="sl-orange" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffa14a" />
        <stop offset="0.55" stopColor="#f2690f" />
        <stop offset="1" stopColor="#b8430a" />
      </linearGradient>
      <linearGradient id="sl-blue" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5aa0ff" />
        <stop offset="0.6" stopColor="#2457d6" />
        <stop offset="1" stopColor="#14307a" />
      </linearGradient>
      <linearGradient id="sl-yellow" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#ffe066" />
        <stop offset="1" stopColor="#e9a910" />
      </linearGradient>
      <linearGradient id="sl-silver" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e6f6ff" />
        <stop offset="0.5" stopColor="#9cc0d0" />
        <stop offset="1" stopColor="#4d6f80" />
      </linearGradient>
      <radialGradient id="sl-bell-pink" cx="0.5" cy="0.35" r="0.65">
        <stop offset="0" stopColor="#ffe3f6" stopOpacity="0.85" />
        <stop offset="0.45" stopColor="#f39ad8" stopOpacity="0.5" />
        <stop offset="1" stopColor="#8a5cff" stopOpacity="0.12" />
      </radialGradient>
      <radialGradient id="sl-bell-teal" cx="0.5" cy="0.35" r="0.65">
        <stop offset="0" stopColor="#e2fffb" stopOpacity="0.8" />
        <stop offset="0.45" stopColor="#7fe6e0" stopOpacity="0.45" />
        <stop offset="1" stopColor="#2a8cff" stopOpacity="0.1" />
      </radialGradient>
      <radialGradient id="sl-bubble" cx="0.35" cy="0.3" r="0.7">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
        <stop offset="0.3" stopColor="#bfeaff" stopOpacity="0.25" />
        <stop offset="0.85" stopColor="#bfeaff" stopOpacity="0.08" />
        <stop offset="1" stopColor="#e8f8ff" stopOpacity="0.7" />
      </radialGradient>
    </defs>
  </svg>
);

/* ---------- fish ---------- */

const BODY = "M3 15C8 5.5 24 3.5 36 8.5C40 10.5 43 13 44 15C43 17 40 19.5 36 21.5C24 26.5 8 24.5 3 15Z";

/** Orange reef fish with three white bands. */
const ReefFish: React.FC<{ uid: string }> = ({ uid }) => (
  <svg viewBox="0 0 62 30" className="sl-fish-art">
    <clipPath id={`${uid}-c`}>
      <path d={BODY} />
    </clipPath>
    <g className="sl-tail">
      <path d="M43 15C47 10 52 5.5 59 4C56.5 10 56.5 20 59 26C52 24.5 47 20 43 15Z" fill="url(#sl-orange)" stroke="#2a1206" strokeWidth="1" />
      <path d="M55 6.5C54 11 54 19 55 23.5" stroke="#fff" strokeOpacity="0.85" strokeWidth="1.6" fill="none" />
    </g>
    <path className="sl-fin-top" d="M15 7C20 0.5 31 0.5 37 8.5Z" fill="url(#sl-orange)" stroke="#2a1206" strokeWidth="0.9" />
    <g className="sl-body">
      <path d={BODY} fill="url(#sl-orange)" />
      <g clipPath={`url(#${uid}-c)`}>
        <rect x="11" y="0" width="5" height="30" fill="#fbfbf6" stroke="#1a0b04" strokeWidth="1.2" />
        <rect x="24" y="0" width="5.5" height="30" fill="#fbfbf6" stroke="#1a0b04" strokeWidth="1.2" />
        <rect x="38" y="0" width="3.5" height="30" fill="#fbfbf6" stroke="#1a0b04" strokeWidth="1.2" />
        <ellipse cx="22" cy="25" rx="22" ry="5" fill="#6a2204" opacity="0.35" />
        <ellipse cx="20" cy="7" rx="14" ry="2.6" fill="#fff" opacity="0.25" />
      </g>
      <path d={BODY} fill="none" stroke="#2a1206" strokeWidth="1" />
      <circle cx="8.5" cy="12.6" r="2.4" fill="#fff" />
      <circle cx="8.1" cy="12.6" r="1.4" fill="#0b0b0b" />
      <circle cx="7.6" cy="12" r="0.45" fill="#fff" />
    </g>
    <path className="sl-fin-side" d="M17 16.5C20 15 24 16.5 25.5 19.5C22 21 18.5 20 17 16.5Z" fill="#ff9a3c" stroke="#2a1206" strokeWidth="0.8" />
  </svg>
);

/** Blue tang-like fish: blue body, dark saddle, yellow tail. */
const BlueFish: React.FC = () => (
  <svg viewBox="0 0 62 34" className="sl-fish-art">
    <g className="sl-tail">
      <path d="M44 17C48 12 53 6 60 4.5C57.5 12 57.5 22 60 29.5C53 28 48 22 44 17Z" fill="url(#sl-yellow)" stroke="#0a1230" strokeWidth="0.9" />
    </g>
    <path className="sl-fin-top" d="M9 9C18 1 33 0.5 42 11Z" fill="#2a5be0" stroke="#0a1230" strokeWidth="0.9" />
    <path d="M10 25C18 32 33 33 42 23Z" fill="#2a5be0" stroke="#0a1230" strokeWidth="0.9" />
    <g className="sl-body">
      <path d="M3 17C7 7 22 4 35 8.5C40 10.5 44 14 45 17C44 20 40 23.5 35 25.5C22 30 7 27 3 17Z" fill="url(#sl-blue)" stroke="#0a1230" strokeWidth="1" />
      <path d="M12 12C20 9 30 9.5 36 14C31 13 27 16 28 21C22 17 15 17 12 12Z" fill="#0b1638" opacity="0.85" />
      <ellipse cx="22" cy="9.5" rx="12" ry="2.2" fill="#fff" opacity="0.2" />
      <circle cx="9" cy="14.5" r="2.4" fill="#fff" />
      <circle cx="8.6" cy="14.5" r="1.4" fill="#05070d" />
      <circle cx="8.1" cy="13.9" r="0.45" fill="#fff" />
    </g>
    <path className="sl-fin-side" d="M16 19C19.5 17.5 24 19 25.5 22.5C21.5 24 17.5 22.5 16 19Z" fill="#ffd84a" opacity="0.9" />
  </svg>
);

/** Small silver schooling fish. */
const Minnow: React.FC = () => (
  <svg viewBox="0 0 40 14" className="sl-fish-art">
    <g className="sl-tail">
      <path d="M29 7L38 1.5L35.5 7L38 12.5Z" fill="url(#sl-silver)" />
    </g>
    <g className="sl-body">
      <path d="M1 7C6 2.5 20 2 30 7C20 12 6 11.5 1 7Z" fill="url(#sl-silver)" />
      <path d="M4 7.3C12 6.4 22 6.6 29 7.2" stroke="#0e3a52" strokeWidth="0.8" opacity="0.7" fill="none" />
      <circle cx="4.6" cy="6" r="1" fill="#06121a" />
    </g>
  </svg>
);

type FishProps = {
  kind: "reef" | "blue" | "minnow";
  dir: "left" | "right";
  top: string;
  width: string;
  duration: number;
  delay: number;
  far?: boolean;
  uid: string;
};

const Fish: React.FC<FishProps> = ({ kind, dir, top, width, duration, delay, far, uid }) => (
  <div
    className={`sl-track sl-track--${dir}${far ? " sl-far" : ""}`}
    style={{ top, animationDuration: `${duration}s`, animationDelay: `${delay}s` }}
  >
    <div className="sl-bob" style={{ width, animationDelay: `${delay / 3}s` }}>
      <div className={`sl-fish sl-fish--${kind}`}>
        {kind === "reef" ? <ReefFish uid={uid} /> : kind === "blue" ? <BlueFish /> : <Minnow />}
      </div>
    </div>
  </div>
);

/** A loose school of minnows moving as one, each with its own offset and wag. */
const School: React.FC<{ top: string; duration: number; delay: number }> = ({ top, duration, delay }) => {
  const members = [
    [0, 0], [9, -14], [7, 18], [18, 4], [16, -26], [26, -8], [25, 20], [34, 8],
  ];
  return (
    <div className="sl-track sl-track--left sl-far" style={{ top, animationDuration: `${duration}s`, animationDelay: `${delay}s` }}>
      <div className="sl-school">
        {members.map(([x, y], i) => (
          <div
            key={i}
            className="sl-school-fish"
            style={{ left: `${x * 2.2}%`, top: `${y * 2.4}%`, animationDelay: `${-i * 0.37}s` }}
          >
            <div className="sl-fish sl-fish--minnow" style={{ animationDelay: `${-i * 0.11}s` }}>
              <Minnow />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------- jellyfish ---------- */

/* Three poses per tentacle; SMIL cycles through them so the tentacles ripple. */
const tentacle = (x: number, sway: number) => {
  const p = (a: number, b: number, c: number) =>
    `M${x} 20C${x + a} 32 ${x - a} 40 ${x + b} 50C${x + c} 58 ${x - b} 64 ${x + a} 74`;
  return [p(sway, -sway, sway * 0.6), p(-sway, sway, -sway * 0.6), p(sway * 0.4, sway * 0.8, -sway), p(sway, -sway, sway * 0.6)].join(";");
};

const Jelly: React.FC<{ tone: "pink" | "teal"; left: string; width: string; duration: number; delay: number; far?: boolean; animate: boolean }> = ({
  tone,
  left,
  width,
  duration,
  delay,
  far,
  animate,
}) => {
  const stroke = tone === "pink" ? "#ffd2f0" : "#c8fff7";
  const xs = [9, 14, 20, 26, 31];
  return (
    <div className={`sl-jtrack${far ? " sl-far" : ""}`} style={{ animationDuration: `${duration}s`, animationDelay: `${delay}s` }}>
      <div className={`sl-jelly sl-jelly--${tone}`} style={{ left, width, animationDelay: `${delay / 4}s` }}>
        <svg viewBox="0 0 40 78" className="sl-jelly-art">
          <g className="sl-tentacles" stroke={stroke} strokeOpacity="0.55" fill="none" strokeLinecap="round">
            {xs.map((x, i) => (
              <path key={x} d={tentacle(x, 3 + (i % 2) * 1.5).split(";")[0]} strokeWidth={i === 2 ? 0.6 : 0.8}>
                {animate && (
                  <animate attributeName="d" dur={`${3.2 + i * 0.35}s`} repeatCount="indefinite" values={tentacle(x, 3 + (i % 2) * 1.5)} calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1" />
                )}
              </path>
            ))}
            {/* frilly oral arms */}
            <path d="M17 20C15 30 21 36 17 46C15 51 19 54 18 58" stroke={stroke} strokeOpacity="0.8" strokeWidth="2.2" />
            <path d="M23 20C25 29 19 36 23 45C25 50 21 53 22 57" stroke={stroke} strokeOpacity="0.7" strokeWidth="2" />
          </g>
          <g className="sl-bell">
            <path
              d="M3 19C3 5 37 5 37 19C34 21.5 31 18.5 28 21C25 18.5 22.5 21.5 20 19.5C17.5 21.5 15 18.5 12 21C9 18.5 6 21.5 3 19Z"
              fill={`url(#sl-bell-${tone})`}
              stroke={stroke}
              strokeOpacity="0.75"
              strokeWidth="0.8"
            />
            <path d="M9 14C11 8 18 6.5 23 7.5" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.1" fill="none" strokeLinecap="round" />
            <ellipse cx="20" cy="15" rx="7" ry="3.2" fill={stroke} opacity="0.35" />
          </g>
        </svg>
      </div>
    </div>
  );
};

/* ---------- bubbles ---------- */

const BUBBLES = [
  { left: "6%", size: 1.1, dur: 9, delay: 0 },
  { left: "7.5%", size: 0.7, dur: 7.5, delay: -3 },
  { left: "5%", size: 0.5, dur: 8, delay: -5.5 },
  { left: "8.5%", size: 0.9, dur: 10, delay: -7 },
  { left: "71%", size: 0.8, dur: 11, delay: -2 },
  { left: "73%", size: 0.5, dur: 9, delay: -6 },
  { left: "70%", size: 0.6, dur: 12, delay: -9 },
];

export const SeaLife: React.FC = () => {
  const reduced = useReducedMotion();
  return (
    <div className="sl" aria-hidden="true">
      <Defs />
      {/* back layer: far, hazy */}
      <School top="22%" duration={44} delay={-12} />
      <Jelly tone="teal" left="62%" width="4.4%" duration={78} delay={-46} far animate={!reduced} />
      <Fish kind="reef" dir="right" top="58%" width="2.6%" duration={52} delay={-30} far uid="sl-r3" />
      {/* front layer */}
      <Jelly tone="pink" left="14%" width="6.5%" duration={62} delay={-20} animate={!reduced} />
      <Fish kind="reef" dir="left" top="44%" width="5.2%" duration={30} delay={-8} uid="sl-r1" />
      <Fish kind="blue" dir="right" top="66%" width="6.2%" duration={38} delay={-24} uid="sl-b1" />
      <Fish kind="reef" dir="left" top="74%" width="4.2%" duration={34} delay={-21} uid="sl-r2" />
      {BUBBLES.map((b, i) => (
        <span
          key={i}
          className="sl-bubble"
          style={{ left: b.left, width: `${b.size}%`, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s` }}
        >
          <svg viewBox="0 0 10 10">
            <circle cx="5" cy="5" r="4.4" fill="url(#sl-bubble)" stroke="#e6f8ff" strokeOpacity="0.55" strokeWidth="0.5" />
          </svg>
        </span>
      ))}
    </div>
  );
};
