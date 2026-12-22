import React, { useEffect, useState } from "react";
import { useSvgId } from "./hooks";

/** Every desk prop takes an optional class and scales to its container's width. */
export interface PropProps {
  className?: string;
}

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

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
