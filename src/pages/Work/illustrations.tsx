import React from "react";

/*
 * Illustrations for projects that have no real screenshots. They are drawn, not captured,
 * and every one is labelled "Illustration" by <WorkVisualFrame>. Text inside is generic
 * and never shows real numbers, users or results.
 */

const MONO = "'JetBrains Mono', ui-monospace, Consolas, monospace";

const C = {
  bg: "#070b0e",
  panel: "#0d1318",
  panel2: "#121a20",
  line: "rgba(255,160,80,0.22)",
  lineCool: "rgba(140,210,230,0.18)",
  text: "#e9dfd0",
  muted: "#8f8578",
  dim: "#5d564d",
  amber: "#ff8a2b",
  amberSoft: "#ffb86b",
  teal: "#3cc8dc",
  green: "#59d68c",
  red: "#ff6b5a",
};

interface ArtProps {
  title: string;
}

const Svg: React.FC<React.PropsWithChildren<ArtProps & { viewBox?: string }>> = ({ title, viewBox = "0 0 560 360", children }) => (
  <svg className="work-art" viewBox={viewBox} role="img" aria-label={title} preserveAspectRatio="xMidYMid meet">
    <title>{title}</title>
    <defs>
      <linearGradient id="work-art-sheen" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.05" />
        <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill={C.bg} />
    {children}
  </svg>
);

const WindowChrome: React.FC<{ x: number; y: number; w: number; h: number; label?: string }> = ({ x, y, w, h, label }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="8" fill={C.panel} stroke={C.line} />
    <path d={`M${x} ${y + 26}h${w}`} stroke={C.line} />
    <circle cx={x + 14} cy={y + 13} r="4" fill="#3a2b20" />
    <circle cx={x + 27} cy={y + 13} r="4" fill="#3a2b20" />
    <circle cx={x + 40} cy={y + 13} r="4" fill="#3a2b20" />
    {label && (
      <text x={x + 58} y={y + 17} fill={C.muted} fontFamily={MONO} fontSize="11">
        {label}
      </text>
    )}
  </g>
);

/* ---------- Local API Mock: a page whose request is intercepted by the extension ---------- */
export const LocalApiMockArt: React.FC = () => (
  <Svg title="Illustration: a browser page whose API request is intercepted and answered with an edited mock response">
    {/* browser */}
    <WindowChrome x={20} y={20} w={520} h={320} label="localhost:3000/dashboard" />
    {/* page skeleton */}
    <g opacity="0.85">
      <rect x="40" y="66" width="150" height="12" rx="3" fill="#1d262d" />
      <rect x="40" y="88" width="230" height="8" rx="3" fill="#161e24" />
      <rect x="40" y="114" width="230" height="64" rx="6" fill="#10171c" stroke={C.lineCool} />
      <rect x="54" y="128" width="90" height="8" rx="3" fill="#1f3a44" />
      <rect x="54" y="146" width="160" height="8" rx="3" fill="#18242b" />
      <rect x="54" y="160" width="120" height="8" rx="3" fill="#18242b" />
      <rect x="40" y="192" width="230" height="64" rx="6" fill="#10171c" stroke={C.lineCool} />
      <rect x="54" y="206" width="70" height="8" rx="3" fill="#1f3a44" />
      <rect x="54" y="224" width="180" height="8" rx="3" fill="#18242b" />
      <rect x="54" y="238" width="100" height="8" rx="3" fill="#18242b" />
      <text x="40" y="290" fill={C.dim} fontFamily={MONO} fontSize="11">fetch("/api/orders")</text>
    </g>
    {/* intercept arrow */}
    <path d="M200 286 C 250 286, 262 150, 296 150" fill="none" stroke={C.amber} strokeWidth="1.6" strokeDasharray="4 4" />
    <path d="M292 145 l7 5 -7 5" fill="none" stroke={C.amber} strokeWidth="1.6" />
    {/* extension panel */}
    <rect x="300" y="48" width="226" height="278" rx="8" fill={C.panel2} stroke={C.amber} strokeOpacity="0.55" />
    <rect x="300" y="48" width="226" height="278" rx="8" fill="url(#work-art-sheen)" />
    <text x="314" y="72" fill={C.text} fontFamily={MONO} fontSize="12" fontWeight="600">Local API Mock</text>
    {/* toggle */}
    <rect x="474" y="61" width="36" height="16" rx="8" fill={C.amber} />
    <circle cx="502" cy="69" r="6" fill="#1a0d03" />
    <path d="M300 86h226" stroke={C.line} />
    {/* intercepted request row */}
    <rect x="312" y="98" width="202" height="30" rx="5" fill="#1a1410" stroke={C.line} />
    <text x="322" y="117" fill={C.amberSoft} fontFamily={MONO} fontSize="11" fontWeight="600">GET</text>
    <text x="352" y="117" fill={C.text} fontFamily={MONO} fontSize="11">/api/orders</text>
    <text x="470" y="117" fill={C.green} fontFamily={MONO} fontSize="10">mock</text>
    <rect x="312" y="134" width="202" height="26" rx="5" fill="transparent" stroke={C.lineCool} />
    <text x="322" y="151" fill={C.muted} fontFamily={MONO} fontSize="11">POST</text>
    <text x="358" y="151" fill={C.muted} fontFamily={MONO} fontSize="11">/api/login</text>
    <text x="470" y="151" fill={C.dim} fontFamily={MONO} fontSize="10">pass</text>
    {/* response editor */}
    <text x="314" y="182" fill={C.dim} fontFamily={MONO} fontSize="10" letterSpacing="1">RESPONSE · 200</text>
    <rect x="312" y="190" width="202" height="100" rx="5" fill="#080c0f" stroke={C.line} />
    <g fontFamily={MONO} fontSize="11">
      <text x="322" y="210" fill={C.muted}>{"{"}</text>
      <text x="334" y="226" fill={C.teal}>"status"<tspan fill={C.muted}>: </tspan><tspan fill={C.amberSoft}>"shipped"</tspan></text>
      <text x="334" y="242" fill={C.teal}>"items"<tspan fill={C.muted}>: </tspan><tspan fill={C.amberSoft}>[ … ]</tspan></text>
      <text x="334" y="258" fill={C.teal}>"mocked"<tspan fill={C.muted}>: </tspan><tspan fill={C.green}>true</tspan></text>
      <text x="322" y="274" fill={C.muted}>{"}"}</text>
    </g>
    <rect x="452" y="266" width="2" height="12" fill={C.amber} className="work-art-blink" />
    <rect x="312" y="298" width="96" height="18" rx="4" fill="transparent" stroke={C.line} />
    <text x="324" y="311" fill={C.muted} fontFamily={MONO} fontSize="10">persisted ✓</text>
  </Svg>
);

/* ---------- wp-react-cli: the documented usage, in a terminal ---------- */
export const WpReactCliArt: React.FC = () => (
  <Svg title="Illustration: a terminal running wp-react-cli to scaffold a React and Webpack project">
    <WindowChrome x={20} y={20} w={520} h={320} label="~/projects — zsh" />
    <g fontFamily={MONO} fontSize="13">
      <text x="40" y="74" fill={C.amber}>$ <tspan fill={C.text}>npm install -g wp-react-cli</tspan></text>
      <text x="40" y="104" fill={C.amber}>$ <tspan fill={C.text}>wp-react-cli myProject</tspan></text>
      <text x="58" y="130" fill={C.dim}>scaffolding React + Webpack …</text>
      <text x="58" y="154" fill={C.teal}>myProject/</text>
      <text x="74" y="174" fill={C.muted}>├─ <tspan fill={C.text}>package.json</tspan></text>
      <text x="74" y="194" fill={C.muted}>├─ <tspan fill={C.amberSoft}>webpack.config.js</tspan></text>
      <text x="74" y="214" fill={C.muted}>├─ <tspan fill={C.text}>public/</tspan></text>
      <text x="74" y="234" fill={C.muted}>└─ <tspan fill={C.text}>src/</tspan></text>
      <text x="40" y="268" fill={C.amber}>$ <tspan fill={C.text}>cd myProject &amp;&amp; npm start</tspan></text>
      <text x="58" y="294" fill={C.green}>➜ <tspan fill={C.muted}>http://localhost:4000</tspan></text>
    </g>
    <rect x="40" y="308" width="8" height="15" fill={C.amber} className="work-art-blink" />
    {/* faint webpack cube */}
    <g transform="translate(430 150)" opacity="0.55" fill="none" stroke={C.teal} strokeWidth="1.4">
      <path d="M0 -46 L40 -23 L40 23 L0 46 L-40 23 L-40 -23 Z" />
      <path d="M0 -20 L18 -10 L18 10 L0 20 L-18 10 L-18 -10 Z" />
      <path d="M0 -46 L0 -20 M40 -23 L18 -10 M40 23 L18 10 M0 46 L0 20 M-40 23 L-18 10 M-40 -23 L-18 -10" opacity="0.6" />
    </g>
  </Svg>
);

/* ---------- Package Version Tracker: a dependency table ---------- */
const PVT_ROWS: { name: string; current: string; latest: string; state: "update" | "ok" | "major" }[] = [
  { name: "react", current: "18.3.1", latest: "19.x", state: "major" },
  { name: "redux", current: "5.0.1", latest: "5.0.1", state: "ok" },
  { name: "webpack", current: "5.88.2", latest: "5.9x", state: "update" },
  { name: "eslint", current: "8.57.0", latest: "9.x", state: "major" },
  { name: "jest", current: "29.7.0", latest: "29.7.0", state: "ok" },
];

export const PackageTrackerArt: React.FC = () => (
  <Svg title="Illustration: a dashboard table comparing package versions across projects and flagging updates">
    <WindowChrome x={20} y={20} w={520} h={320} label="package versions" />
    {/* project tabs */}
    <g fontFamily={MONO} fontSize="11">
      <rect x="40" y="62" width="84" height="22" rx="4" fill="#1a1410" stroke={C.amber} strokeOpacity="0.6" />
      <text x="52" y="77" fill={C.amberSoft}>project-a</text>
      <rect x="132" y="62" width="84" height="22" rx="4" fill="transparent" stroke={C.lineCool} />
      <text x="144" y="77" fill={C.muted}>project-b</text>
      <rect x="224" y="62" width="84" height="22" rx="4" fill="transparent" stroke={C.lineCool} />
      <text x="236" y="77" fill={C.muted}>project-c</text>
      <rect x="440" y="62" width="80" height="22" rx="4" fill="transparent" stroke={C.line} />
      <text x="452" y="77" fill={C.muted}>export ↧</text>
    </g>
    {/* table */}
    <g fontFamily={MONO} fontSize="11">
      <text x="44" y="112" fill={C.dim} letterSpacing="1">PACKAGE</text>
      <text x="220" y="112" fill={C.dim} letterSpacing="1">CURRENT</text>
      <text x="320" y="112" fill={C.dim} letterSpacing="1">LATEST</text>
      <text x="420" y="112" fill={C.dim} letterSpacing="1">STATUS</text>
      <path d="M40 122h480" stroke={C.line} />
      {PVT_ROWS.map((row, i) => {
        const y = 148 + i * 36;
        const color = row.state === "ok" ? C.green : row.state === "major" ? C.red : C.amberSoft;
        const label = row.state === "ok" ? "up to date" : row.state === "major" ? "major" : "update";
        return (
          <g key={row.name}>
            {i % 2 === 0 && <rect x="40" y={y - 20} width="480" height="32" fill="#ffffff" opacity="0.015" />}
            <text x="44" y={y} fill={C.text} fontSize="12.5">{row.name}</text>
            <text x="220" y={y} fill={C.muted}>{row.current}</text>
            <text x="320" y={y} fill={row.state === "ok" ? C.muted : C.text}>{row.latest}</text>
            <circle cx="426" cy={y - 4} r="4" fill={color} />
            <text x="438" y={y} fill={color}>{label}</text>
          </g>
        );
      })}
    </g>
  </Svg>
);

/* ---------- ORB: opening-range box on a candlestick chart + RVOL ranking ---------- */
// Abstract candles; prices are unitless shapes, not market data.
const CANDLES: [number, number, number, number][] = [
  // open, close, high, low (in px, smaller = higher)
  [170, 150, 140, 182],
  [152, 166, 146, 176],
  [164, 156, 150, 172],
  [156, 160, 148, 168],
  [158, 132, 124, 162],
  [134, 118, 108, 140],
  [120, 126, 112, 132],
  [124, 104, 96, 130],
  [106, 98, 88, 114],
  [100, 110, 94, 118],
  [108, 92, 84, 112],
  [94, 100, 86, 106],
];

export const OrbArt: React.FC = () => {
  const x0 = 52;
  const step = 26;
  return (
    <Svg title="Illustration: an opening-range box on a candlestick chart with a breakout, a stop line and relative-volume ranking bars">
      <WindowChrome x={20} y={20} w={520} h={320} label="auto-intraday · dashboard" />
      {/* mode pill */}
      <rect x="458" y="27" width="70" height="14" rx="7" fill="transparent" stroke={C.teal} strokeOpacity="0.6" />
      <text x="477" y="37.5" fill={C.teal} fontFamily={MONO} fontSize="9" letterSpacing="1">PAPER</text>
      {/* chart grid */}
      <g stroke="#ffffff" strokeOpacity="0.04">
        {[80, 120, 160, 200, 240].map((y) => <path key={y} d={`M40 ${y}h320`} />)}
      </g>
      <g transform="translate(0 44)">
      {/* opening range box: first candle */}
      <rect x={x0 - 8} y="140" width="320" height="42" fill={C.amber} opacity="0.07" />
      <path d={`M${x0 - 8} 140h320 M${x0 - 8} 182h320`} stroke={C.amber} strokeOpacity="0.7" strokeDasharray="5 4" />
      <text x={x0 - 6} y="198" fill={C.amberSoft} fontFamily={MONO} fontSize="10">opening range · 09:15–09:20</text>
      {/* protective stop, an ATR fraction from the breached (upper) boundary */}
      <path d={`M${x0 + 4 * step - 8} 158h${312 - 4 * step}`} stroke={C.red} strokeOpacity="0.8" strokeDasharray="2 4" />
      <text x="300" y="172" fill={C.red} fontFamily={MONO} fontSize="10" opacity="0.9">ATR stop</text>
      {/* candles */}
      {CANDLES.map(([o, c, h, l], i) => {
        const x = x0 + i * step;
        const up = c < o;
        const color = up ? C.green : C.red;
        return (
          <g key={i}>
            <path d={`M${x} ${h}V${l}`} stroke={color} strokeOpacity="0.8" />
            <rect x={x - 6} y={Math.min(o, c)} width="12" height={Math.max(2, Math.abs(o - c))} fill={color} fillOpacity={i === 4 ? 1 : 0.75} rx="1" />
          </g>
        );
      })}
      {/* breakout marker */}
      <circle cx={x0 + 4 * step} cy="138" r="11" fill="none" stroke={C.amber} strokeWidth="1.4" />
      <text x={x0 + 4 * step + 16} y="114" fill={C.amberSoft} fontFamily={MONO} fontSize="10">breakout</text>
      </g>
      {/* square-off line */}
      <path d="M352 60V300" stroke={C.muted} strokeOpacity="0.35" strokeDasharray="3 5" />
      <text x="316" y="296" fill={C.muted} fontFamily={MONO} fontSize="10">15:00 ⟂</text>
      {/* RVOL ranking */}
      <path d="M372 48V340" stroke={C.line} />
      <text x="388" y="74" fill={C.dim} fontFamily={MONO} fontSize="10" letterSpacing="1">STOCKS IN PLAY</text>
      <text x="388" y="90" fill={C.dim} fontFamily={MONO} fontSize="9.5">rvol vs 14 sessions</text>
      {[0.92, 0.74, 0.61, 0.48, 0.36, 0.27].map((v, i) => (
        <g key={i} fontFamily={MONO} fontSize="10">
          <text x="388" y={122 + i * 32} fill={i === 0 ? C.amberSoft : C.muted}>{`#${i + 1}`}</text>
          <rect x="414" y={113 + i * 32} width="106" height="10" rx="2" fill="#ffffff" opacity="0.04" />
          <rect x="414" y={113 + i * 32} width={106 * v} height="10" rx="2" fill={i === 0 ? C.amber : C.teal} opacity={i === 0 ? 0.9 : 0.5} />
        </g>
      ))}
    </Svg>
  );
};

/* ---------- Medium Posts Service: Medium → Node.js service (MongoDB cache) → /notes ---------- */
export const MediumServiceArt: React.FC = () => (
  <Svg title="Illustration: posts flow from Medium through a Node.js service with a MongoDB cache to the notes page">
    <WindowChrome x={20} y={20} w={520} h={320} label="medium-posts-service" />
    <g fontFamily={MONO} fontSize="12">
      {/* Medium */}
      <rect x="48" y="150" width="110" height="60" rx="8" fill="#14110e" stroke={C.lineCool} />
      <text x="103" y="176" textAnchor="middle" fill={C.text}>Medium</text>
      <text x="103" y="195" textAnchor="middle" fill={C.dim} fontSize="10">@prateekjena7733</text>
      {/* service */}
      <rect x="215" y="140" width="130" height="80" rx="8" fill="#1a1410" stroke={C.amber} strokeOpacity="0.7" />
      <text x="280" y="172" textAnchor="middle" fill={C.amberSoft}>Node.js</text>
      <text x="280" y="192" textAnchor="middle" fill={C.muted} fontSize="10">fetch · serve</text>
      {/* /notes */}
      <rect x="402" y="150" width="110" height="60" rx="8" fill="#14110e" stroke={C.lineCool} />
      <text x="457" y="185" textAnchor="middle" fill={C.text}>/notes</text>
      {/* cache */}
      <rect x="225" y="262" width="110" height="46" rx="23" fill="#11140f" stroke={C.green} strokeOpacity="0.6" />
      <text x="280" y="290" textAnchor="middle" fill={C.green}>MongoDB</text>
      <text x="280" y="250" textAnchor="middle" fill={C.dim} fontSize="10">cache</text>
    </g>
    <g stroke={C.amber} strokeWidth="1.5" fill="none" strokeOpacity="0.8">
      <path d="M160 180h50" markerEnd="url(#ms-arrow)" />
      <path d="M347 180h50" markerEnd="url(#ms-arrow)" />
      <path d="M270 222v36M290 258v-36" strokeDasharray="4 4" />
    </g>
    <defs>
      <marker id="ms-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0L10 5L0 10z" fill={C.amber} />
      </marker>
    </defs>
  </Svg>
);
