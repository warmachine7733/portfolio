import React, { useEffect, useState } from "react";
import { goals } from "../data/portfolio.data";
import { Cat } from "./Cat";
import { SeaLife } from "./SeaLife";

/**
 * One coordinate system for every raster layer of the cabin: the hero of
 * reference 01, 1672 x 540 px. Each layer is placed in those pixels and
 * converted to percentages, so the layers stay aligned at any width.
 * `StageView` shows any rectangle of the stage at any size (crop windows for
 * the phone banner, the inner-page strips and so on).
 */
export const STAGE_W = 1672;
export const STAGE_H = 540;
const A = "/assets/scene/home/";

type Box = { x: number; y: number; w: number; h: number };
const place = ({ x, y, w, h }: Box): React.CSSProperties => ({
  left: `${(x / STAGE_W) * 100}%`,
  top: `${(y / STAGE_H) * 100}%`,
  width: `${(w / STAGE_W) * 100}%`,
  height: `${(h / STAGE_H) * 100}%`,
});

const pad = (n: number) => String(n).padStart(2, "0");
function useClock(): [string, string] {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let t = 0;
    const tick = () => {
      setNow(new Date());
      t = window.setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
    };
    t = window.setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
    return () => window.clearTimeout(t);
  }, []);
  return [pad(now.getHours()), pad(now.getMinutes())];
}

/** Live HH:MM in the clock's cleaned digit window (nixie amber glow). */
const ClockDigits: React.FC<{ decorative?: boolean }> = ({ decorative }) => {
  const [h, m] = useClock();
  return (
    <span
      className="scene-l scene-st-clock"
      style={place({ x: 1360, y: 426, w: 154, h: 66 })}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : `Local time ${h}:${m}`}
      aria-hidden={decorative || undefined}
    >
      <span className="scene-st-digits">
        {h}
        <span className="scene-st-colon">:</span>
        {m}
      </span>
    </span>
  );
};

/** The goals list written on the reference's sticky note (paper is the image). */
const NoteText: React.FC<{ decorative?: boolean }> = ({ decorative }) => (
  <aside className="scene-l scene-st-note" style={place({ x: 1452, y: 156, w: 172, h: 190 })} aria-label={decorative ? undefined : "Goals"} aria-hidden={decorative || undefined}>
    <div className="scene-st-note-in">
    <p className="scene-st-note-title">
      Goals <span aria-hidden="true">→</span>
    </p>
    <ul>
      {goals.map((g) => (
        <li key={g.text} className={g.done ? "is-done" : undefined}>
          <span className="scene-st-box" aria-hidden="true">
            {g.done ? "☑" : "☐"}
          </span>
          <span>{g.text}</span>
          {g.done && <span className="sr-only"> (done)</span>}
        </li>
      ))}
    </ul>
    </div>
  </aside>
);

export interface StageProps {
  /** Render the interactive cat (only one view per page should). */
  withCat?: boolean;
  /** Duplicated views mark their live text decorative. */
  decorative?: boolean;
  /** Load the hero layers eagerly (above the fold). */
  eager?: boolean;
}

/** All layers of the cabin, in stage coordinates. Fills its (positioned) parent. */
export const Stage: React.FC<StageProps> = ({ withCat, decorative, eager }) => {
  const loading = eager ? "eager" : "lazy";
  return (
    <div className="scene-stage">
      {/* ocean behind the glass: plate drifts slowly; rays, motes and caustics are CSS */}
      <div className="scene-l scene-st-ocean" style={place({ x: 712, y: 0, w: 860, h: 330 })} aria-hidden="true">
        <img src={`${A}ocean.webp`} alt="" width={860} height={330} decoding="async" loading={loading} fetchPriority={eager ? "high" : undefined} />
        <span className="scene-st-rays" />
        <span className="scene-st-caustics" />
        <span className="scene-st-motes" />
        <span className="scene-st-manta" style={{ left: `${(188 / 860) * 100}%`, top: `${(120 / 330) * 100}%`, width: `${(235 / 860) * 100}%`, height: `${(112 / 330) * 100}%` }}>
          {/* three clipped copies of one sprite: body plus two wings that beat around their roots */}
          {(["body", "wl", "wr"] as const).map((part) => (
            <img key={part} className={`scene-st-manta-${part}`} src={`${A}manta.webp`} alt="" width={235} height={112} decoding="async" loading={loading} />
          ))}
        </span>
        <SeaLife />
      </div>
      {/* hull: wall, vines, lantern, porthole frame, desk and props (glass is transparent) */}
      <img className="scene-l scene-st-hull" src={`${A}hull.webp`} alt="" width={STAGE_W} height={STAGE_H} decoding="async" loading={loading} fetchPriority={eager ? "high" : undefined} aria-hidden="true" style={place({ x: 0, y: 0, w: STAGE_W, h: STAGE_H })} />
      <span className="scene-l scene-st-glare" style={place({ x: 722, y: 0, w: 840, h: 316 })} aria-hidden="true" />
      <span className="scene-l scene-st-lantern" style={place({ x: 0, y: 290, w: 200, h: 220 })} aria-hidden="true" />
      <span className="scene-l scene-st-lamp" style={place({ x: 1100, y: 330, w: 480, h: 210 })} aria-hidden="true" />
      <span className="scene-l scene-st-steam" style={place({ x: 1178, y: 318, w: 70, h: 104 })} aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <NoteText decorative={decorative} />
      <ClockDigits decorative={decorative} />
      {withCat && (
        <div className="scene-l scene-st-cat" style={place({ x: 196, y: 352, w: 428, h: 170 })}>
          <Cat />
        </div>
      )}
    </div>
  );
};

/**
 * A window onto part of the stage: the box keeps the crop's aspect ratio and
 * the stage is scaled/offset inside it with percentages only.
 */
export const StageView: React.FC<StageProps & { crop?: Box; className?: string; style?: React.CSSProperties }> = ({
  crop = { x: 0, y: 0, w: STAGE_W, h: STAGE_H },
  className,
  style,
  ...rest
}) => (
  <div className={`scene-view ${className ?? ""}`} style={{ aspectRatio: `${crop.w} / ${crop.h}`, ...style }}>
    <div
      className="scene-view-inner"
      style={{
        width: `${(STAGE_W / crop.w) * 100}%`,
        height: `${(STAGE_H / crop.h) * 100}%`,
        left: `${(-crop.x / crop.w) * 100}%`,
        top: `${(-crop.y / crop.h) * 100}%`,
      }}
    >
      <Stage {...rest} />
    </div>
  </div>
);
