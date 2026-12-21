import { toggleSound, useSoundOn } from "./sound";
import React, { useEffect, useState } from "react";
import { goals } from "../data/portfolio.data";
import { useSvgId } from "./hooks";

/** Every desk prop takes an optional class and scales to its container's width. */
export interface PropProps {
  className?: string;
}

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

// ------------------------------------------------------------------- lamp

/**
 * Articulated brass desk lamp, shade pointing down-left, warm bulb halo.
 * Put it on the right of a desk; the light cone is drawn by the scene.
 */
export const Lamp: React.FC<PropProps> = ({ className }) => {
  const id = useSvgId("lamp");
  return (
    <svg className={cx("scene-prop scene-lamp", className)} viewBox="0 0 200 260" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d2a468" />
          <stop offset="0.5" stopColor="#7a5530" />
          <stop offset="1" stopColor="#3b2714" />
        </linearGradient>
        <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a3632" />
          <stop offset="0.6" stopColor="#1c1a18" />
          <stop offset="1" stopColor="#0c0b0a" />
        </linearGradient>
        <radialGradient id={`${id}-bulb`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff3d6" />
          <stop offset="0.35" stopColor="#ffb86b" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff8a2b" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* base */}
      <ellipse cx="150" cy="248" rx="40" ry="9" fill="#000" opacity="0.5" />
      <path d="M112 246 Q150 226 188 246 L188 250 Q150 256 112 250 Z" fill={`url(#${id}-brass)`} />
      <ellipse cx="150" cy="240" rx="9" ry="4" fill="#2a1d10" />
      {/* lower arm */}
      <path d="M150 240 L128 120" stroke={`url(#${id}-brass)`} strokeWidth="7" strokeLinecap="round" />
      <path d="M156 238 L136 124" stroke="#2a1d10" strokeWidth="1.5" />
      <circle cx="128" cy="120" r="8" fill="#5c4024" stroke="#d2a468" strokeWidth="1.5" />
      {/* upper arm */}
      <path d="M128 120 L80 62" stroke={`url(#${id}-brass)`} strokeWidth="6" strokeLinecap="round" />
      <circle cx="80" cy="62" r="6.5" fill="#5c4024" stroke="#d2a468" strokeWidth="1.5" />
      {/* spring */}
      <path d="M134 150 l-6 -8 l8 -3 l-6 -8 l8 -3 l-6 -8" stroke="#9c7748" strokeWidth="1.3" fill="none" />
      {/* shade */}
      <g transform="rotate(28 64 70)">
        <path d="M58 52 L84 52 L104 104 L22 104 Z" fill={`url(#${id}-shade)`} />
        <path d="M58 52 L84 52" stroke="#d2a468" strokeWidth="2" />
        <ellipse cx="63" cy="104" rx="41" ry="7" fill="#ffcf8f" />
        <ellipse cx="63" cy="104" rx="41" ry="7" fill="none" stroke="#7a5530" strokeWidth="2" />
        <circle className="scene-lamp-bulb" cx="63" cy="112" r="26" fill={`url(#${id}-bulb)`} />
      </g>
    </svg>
  );
};

// -------------------------------------------------------------------- mug

/** Dark ceramic mug with a "P/" mark and slowly curling steam. */
export const CoffeeMug: React.FC<PropProps> = ({ className }) => {
  const id = useSvgId("mug");
  return (
    <svg className={cx("scene-prop scene-mug", className)} viewBox="0 0 120 160" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#151515" />
          <stop offset="0.25" stopColor="#3a3632" />
          <stop offset="0.55" stopColor="#232120" />
          <stop offset="1" stopColor="#5a3b22" />
        </linearGradient>
      </defs>
      <g className="scene-steam" fill="none" stroke="#f1e8da" strokeLinecap="round" strokeWidth="3.4">
        <path className="scene-steam-1" opacity="0.3" d="M42 62 C34 50 50 42 42 30 C36 22 44 14 40 6" />
        <path className="scene-steam-2" opacity="0.3" d="M58 62 C66 50 50 40 60 28 C66 20 56 12 60 2" />
        <path className="scene-steam-3" opacity="0.3" d="M72 62 C66 52 78 46 72 34" />
      </g>
      <ellipse cx="56" cy="154" rx="44" ry="5" fill="#000" opacity="0.55" />
      <path d="M90 86 C114 84 114 126 88 128" fill="none" stroke="#2b2826" strokeWidth="9" strokeLinecap="round" />
      <path d="M90 86 C110 86 110 124 88 126" fill="none" stroke="#5a3b22" strokeWidth="2" opacity="0.7" />
      <path d="M14 70 L98 70 L94 146 Q93 154 84 154 L28 154 Q19 154 18 146 Z" fill={`url(#${id}-body)`} />
      <ellipse cx="56" cy="70" rx="42" ry="7" fill="#2a2522" />
      <ellipse cx="56" cy="71" rx="37" ry="5" fill="#3b2213" />
      <ellipse cx="50" cy="70" rx="18" ry="2" fill="#6b3f1f" opacity="0.6" />
      <text x="54" y="122" textAnchor="middle" fontFamily="'JetBrains Mono', monospace" fontWeight="600" fontSize="30" fill="#e9dcc6">
        P/
      </text>
      <path d="M90 76 L87 146" stroke="#ff9a45" strokeWidth="2.5" opacity="0.35" />
    </svg>
  );
};

// ------------------------------------------------------------------ clock

const pad = (n: number) => String(n).padStart(2, "0");

/** Current local time as "HH:MM", re-rendering on each minute boundary. */
function useMinuteClock(): [string, string] {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let t = 0;
    const tick = () => {
      const d = new Date();
      setNow(d);
      t = window.setTimeout(tick, 60000 - (d.getSeconds() * 1000 + d.getMilliseconds()) + 50);
    };
    t = window.setTimeout(tick, 60000 - (now.getSeconds() * 1000 + now.getMilliseconds()) + 50);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return [pad(now.getHours()), pad(now.getMinutes())];
}

/** Vintage LED desk clock showing the visitor's local time, colon blinking. */
export const DigitalClock: React.FC<PropProps & {
  /** Fixed "HH:MM" instead of the live local time (used for static SVG exports). */
  time?: string;
}> = ({ className, time }) => {
  const id = useSvgId("clock");
  const live = useMinuteClock();
  const [h, m] = time ? time.split(":") : live;
  return (
    <svg className={cx("scene-prop scene-clock", className)} viewBox="0 0 200 120" role="img" aria-label={`Local time ${h}:${m}`}>
      <defs>
        <linearGradient id={`${id}-case`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a3020" />
          <stop offset="1" stopColor="#1f130b" />
        </linearGradient>
        <filter id={`${id}-glow`} x="-20%" y="-40%" width="140%" height="180%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <ellipse cx="100" cy="114" rx="92" ry="5" fill="#000" opacity="0.55" />
      <rect x="8" y="14" width="184" height="96" rx="12" fill={`url(#${id}-case)`} />
      <rect x="8" y="14" width="184" height="96" rx="12" fill="none" stroke="#8a5a32" strokeOpacity="0.5" />
      <rect x="20" y="26" width="160" height="72" rx="6" fill="#0b0605" />
      <rect x="20" y="26" width="160" height="72" rx="6" fill="none" stroke="#000" strokeWidth="2" />
      <g fontFamily="'JetBrains Mono', ui-monospace, monospace" fontSize="52" fontWeight="500" textAnchor="middle">
        <g fill="#ff8a2b" opacity="0.08">
          <text x="62" y="80">88</text>
          <text x="138" y="80">88</text>
        </g>
        <g filter={`url(#${id}-glow)`} fill="#ff8a2b">
          <text x="62" y="80">{h}</text>
          <text x="138" y="80">{m}</text>
          <text className="scene-clock-colon" x="100" y="76">:</text>
        </g>
      </g>
      <rect x="20" y="26" width="160" height="22" rx="6" fill="#fff" opacity="0.04" />
      <circle cx="30" cy="18" r="2" fill="#ff8a2b" opacity="0.6" />
    </svg>
  );
};

// ------------------------------------------------------------------ books

const BOOKS: { title: string; color: string; band: string; w: number; dx: number }[] = [
  { title: "Japan 日本", color: "#3b1f17", band: "#b98a4e", w: 220, dx: 6 },
  { title: "AI / LLMs", color: "#1c2c30", band: "#3cc8dc", w: 206, dx: 22 },
  { title: "Trading Systems", color: "#2f2216", band: "#ff8a2b", w: 214, dx: 10 },
  { title: "System Design", color: "#26211d", band: "#b98a4e", w: 200, dx: 24 },
];

/** A stack of four books with labelled spines, as in the reference. */
export const Books: React.FC<PropProps> = ({ className }) => {
  const id = useSvgId("books");
  const bh = 30;
  return (
    <svg className={cx("scene-prop scene-books", className)} viewBox="0 0 260 150" role="img" aria-label="Books: System Design, Trading Systems, AI / LLMs, Japan">
      <defs>
        <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <ellipse cx="130" cy="146" rx="122" ry="5" fill="#000" opacity="0.6" />
      {BOOKS.map((b, i) => {
        const y = 146 - (i + 1) * bh - 2;
        return (
          <g key={b.title} transform={`translate(${b.dx} ${y})`}>
            {/* page block at the back */}
            <rect x="4" y="-3" width={b.w - 8} height="6" fill="#d9c9a8" opacity="0.65" />
            <rect x="0" y="2" width={b.w} height={bh - 2} rx="3" fill={b.color} />
            <rect x="0" y="2" width={b.w} height={bh - 2} rx="3" fill={`url(#${id}-shade)`} />
            <rect x="12" y="4" width="3" height={bh - 6} fill={b.band} opacity="0.75" />
            <rect x="18" y="4" width="1.5" height={bh - 6} fill={b.band} opacity="0.5" />
            <rect x={b.w - 18} y="4" width="3" height={bh - 6} fill={b.band} opacity="0.75" />
            <text x="30" y={bh / 2 + 6} fontFamily="'JetBrains Mono', ui-monospace, monospace" fontSize="13" fontWeight="500" fill="#ecdcc0" letterSpacing="0.4">
              {b.title}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ------------------------------------------------------------- headphones

/** Over-ear headphones resting upright. */
export const Headphones: React.FC<PropProps> = ({ className }) => (
  <svg className={cx("scene-prop scene-headphones", className)} viewBox="0 0 200 160" aria-hidden="true" focusable="false">
    <path d="M36 110 C30 30 170 30 164 110" fill="none" stroke="#141414" strokeWidth="13" strokeLinecap="round" />
    <path d="M36 110 C30 30 170 30 164 110" fill="none" stroke="#3a3632" strokeWidth="3" strokeLinecap="round" transform="translate(0 -4)" opacity="0.8" />
    <path d="M52 56 C80 30 120 30 148 56" fill="none" stroke="#6b4a2a" strokeWidth="7" strokeLinecap="round" opacity="0.9" />
    <rect x="30" y="86" width="10" height="20" rx="3" fill="#b98a4e" />
    <rect x="160" y="86" width="10" height="20" rx="3" fill="#b98a4e" />
    <rect x="14" y="100" width="34" height="54" rx="14" fill="#121212" />
    <rect x="18" y="104" width="26" height="46" rx="11" fill="#2a2725" />
    <rect x="152" y="100" width="34" height="54" rx="14" fill="#121212" />
    <rect x="156" y="104" width="26" height="46" rx="11" fill="#2a2725" />
    <path d="M24 108 v36" stroke="#fff" strokeOpacity="0.12" strokeWidth="2" strokeLinecap="round" />
    <path d="M178 108 v36" stroke="#ff8a2b" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

// ---------------------------------------------------------------- lantern

/** Ship's oil lantern with a gently flickering flame. */
export const Lantern: React.FC<PropProps> = ({ className }) => {
  const id = useSvgId("lantern");
  return (
    <svg className={cx("scene-prop scene-lantern", className)} viewBox="0 0 120 210" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.55" r="0.5">
          <stop offset="0" stopColor="#ffd28a" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#ff8a2b" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ff6b0a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2a1d12" />
          <stop offset="0.4" stopColor="#8a6238" />
          <stop offset="1" stopColor="#1c130b" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="204" rx="46" ry="5" fill="#000" opacity="0.6" />
      <circle className="scene-lantern-halo" cx="60" cy="118" r="58" fill={`url(#${id}-glow)`} />
      <path d="M44 22 C44 4 76 4 76 22" fill="none" stroke="#6b4a2a" strokeWidth="4" />
      <path d="M38 40 L82 40 L72 24 L48 24 Z" fill={`url(#${id}-metal)`} />
      <rect x="32" y="40" width="56" height="10" rx="3" fill={`url(#${id}-metal)`} />
      <rect x="38" y="50" width="44" height="118" rx="6" fill="#ffb86b" opacity="0.14" />
      <g className="scene-flame">
        <path d="M60 86 C50 104 52 124 60 128 C68 124 70 104 60 86 Z" fill="#ffcf7a" />
        <path d="M60 100 C55 110 56 122 60 124 C64 122 65 110 60 100 Z" fill="#fff4dc" />
      </g>
      <rect x="57" y="126" width="6" height="16" fill="#3a2716" />
      <g stroke={`url(#${id}-metal)`} strokeWidth="5">
        <path d="M38 50 V168 M82 50 V168 M60 50 V80" />
      </g>
      <path d="M38 110 H82" stroke="#5c4024" strokeWidth="3" />
      <rect x="30" y="166" width="60" height="12" rx="3" fill={`url(#${id}-metal)`} />
      <path d="M26 178 H94 L88 200 H32 Z" fill={`url(#${id}-metal)`} />
      <path d="M40 54 V160" stroke="#fff" strokeOpacity="0.25" strokeWidth="2" />
    </svg>
  );
};

// ------------------------------------------------------------------ radio

/** Vintage wooden radio; the dial window shows a softly moving amber waveform. */
export const Radio: React.FC<PropProps> = ({ className }) => {
  const id = useSvgId("radio");
  const bars = Array.from({ length: 22 }, (_, i) => i);
  return (
    <svg className={cx("scene-prop scene-radio", className)} viewBox="0 0 260 180" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6b3f20" />
          <stop offset="0.5" stopColor="#4a2a15" />
          <stop offset="1" stopColor="#24140a" />
        </linearGradient>
        <pattern id={`${id}-grille`} width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.4" fill="#0c0806" />
        </pattern>
        <filter id={`${id}-glow`} x="-10%" y="-30%" width="120%" height="160%">
          <feGaussianBlur stdDeviation="2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <ellipse cx="130" cy="174" rx="120" ry="6" fill="#000" opacity="0.6" />
      <path d="M50 8 L210 8 Q250 8 250 48 L250 164 Q250 170 244 170 L16 170 Q10 170 10 164 L10 48 Q10 8 50 8 Z" fill={`url(#${id}-wood)`} />
      <path d="M50 8 L210 8 Q250 8 250 48" fill="none" stroke="#c48a52" strokeOpacity="0.4" strokeWidth="2" />
      <path d="M30 40 Q30 28 42 28 L120 28 L120 150 L42 150 Q30 150 30 138 Z" fill="#2a1c12" />
      <path d="M30 40 Q30 28 42 28 L120 28 L120 150 L42 150 Q30 150 30 138 Z" fill={`url(#${id}-grille)`} />
      <rect x="134" y="34" width="102" height="62" rx="6" fill="#120a05" stroke="#b98a4e" strokeWidth="2" />
      <g filter={`url(#${id}-glow)`}>
        {bars.map((i) => {
          const h = 8 + 26 * Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23));
          return (
            <rect
              key={i}
              className="scene-wave-bar"
              x={140 + i * 4.3}
              y={65 - h / 2}
              width="2.2"
              height={h}
              rx="1"
              fill="#ff8a2b"
              style={{ animationDelay: `${-(i * 0.17).toFixed(2)}s` }}
            />
          );
        })}
      </g>
      <path d="M138 65 H232" stroke="#ff8a2b" strokeOpacity="0.25" />
      <circle cx="158" cy="128" r="15" fill="#1c120a" stroke="#b98a4e" strokeWidth="2" />
      <path d="M158 116 V124" stroke="#d2a468" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="212" cy="128" r="15" fill="#1c120a" stroke="#b98a4e" strokeWidth="2" />
      <path d="M220 120 L215 125" stroke="#d2a468" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="185" cy="146" r="3" fill="#ff8a2b" className="scene-radio-led" />
    </svg>
  );
};

// ------------------------------------------------------------- goals note

/**
 * Handwritten sticky note pinned to the wall: "Goals →" and the list from
 * `goals` in portfolio.data.ts, with ticks for done items. Real text (not an
 * image), so screen readers get the list.
 */
export const GoalsNote: React.FC<PropProps> = ({ className }) => (
  <aside className={cx("scene-note", className)} aria-label="Goals">
    <div className="scene-note-paper">
      <span className="scene-note-pin" aria-hidden="true" />
      <p className="scene-note-title">
        Goals <span aria-hidden="true">→</span>
      </p>
      <ul>
        {goals.map((g) => (
          <li key={g.text} className={g.done ? "is-done" : undefined}>
            <span className="scene-note-box" aria-hidden="true">
              {g.done && (
                <svg viewBox="0 0 12 12">
                  <path d="M2 6.5 L5 9.5 L10.5 2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </span>
            <span>{g.text}</span>
            {g.done && <span className="sr-only"> (done)</span>}
          </li>
        ))}
      </ul>
    </div>
  </aside>
);

// ------------------------------------------------------------ sound toggle

/**
 * Turns the cat's purr on or off. Muted by default; the first press creates
 * the audio context (a user gesture), and plays a short purr as feedback.
 */
export const SoundToggle: React.FC<PropProps> = ({ className }) => {
  // Muted by default; this is the visitor's explicit switch (remembered between visits).
  const on = useSoundOn();
  return (
    <button
      type="button"
      className={`scene-sound${on ? " is-on" : ""}${className ? ` ${className}` : ""}`}
      aria-pressed={on}
      aria-label={on ? "Sound on: turn the cat's purr off" : "Sound off: turn the cat's purr on"}
      onClick={toggleSound}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" fillOpacity="0.15" />
        {on ? (
          <>
            <path d="M15.5 9a4 4 0 0 1 0 6" />
            <path d="M18 6.5a7.5 7.5 0 0 1 0 11" />
          </>
        ) : (
          <path d="M16 9.5l5 5M21 9.5l-5 5" />
        )}
      </svg>
      <span>{on ? "Purr on" : "Sound off"}</span>
    </button>
  );
};
