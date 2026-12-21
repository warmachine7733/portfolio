import React from "react";
import { SoundToggle } from "./DeskProps";
import { StageView } from "./Stage";
import { useActive, useWidth } from "./hooks";

export interface CabinSceneProps {
  /** Extra class for layout by the page that places it. */
  className?: string;
  /** "home" = ref 01, "notes" = ref 03 top (same cabin, text placed a little further left). */
  variant?: "home" | "notes";
  /** Rendered in the dark left text area (top-left), like the reference intro text. */
  children?: React.ReactNode;
}

/** Container widths: overlay text on the stage at >= WIDE, stack below it, phone layout below COMPACT. */
const WIDE = 1000;
const COMPACT = 620;

/** Phone crops (stage px): porthole banner; desk with lantern + cat; desk with the mug. */
const BANNER = { x: 600, y: 0, w: 840, h: 345 };
const DESK_CAT = { x: 10, y: 330, w: 640, h: 210 };
const DESK_MUG = { x: 1120, y: 330, w: 220, h: 210 };

/**
 * The cabin hero built from layers cut from reference 01: hull (wall, vines,
 * lantern, porthole frame, desk, props), the ocean behind the glass, the live
 * goals note and clock, steam, lantern flicker, and the animated tabby.
 *
 * - wide (>= 1000px container): full-bleed 1672:540 stage, children overlaid in
 *   the dark left area (x 13.6% / y 9%; notes: x 10% / y 10%).
 * - medium: children above, full stage below.
 * - phone (< 620px): porthole banner, children, then a compact desk strip
 *   (lantern + cat | mug), per ref 05.
 * Off-screen the animations pause; reduced motion stops them.
 */
export const CabinScene: React.FC<CabinSceneProps> = ({ className, variant = "home", children }) => {
  const [sizeRef, width] = useWidth<HTMLDivElement>();
  const [activeRef, active] = useActive<HTMLDivElement>();
  const layout = width === 0 || width >= WIDE ? "wide" : width < COMPACT ? "compact" : "medium";
  const setRefs = (el: HTMLDivElement | null) => {
    sizeRef.current = el;
    activeRef.current = el;
  };

  return (
    <div
      ref={setRefs}
      className={`scene-root scene-cabin scene-cabin--${layout} ${active ? "" : "scene-paused"} ${className ?? ""}`}
      data-variant={variant}
    >
      {layout === "compact" ? (
        <>
          <StageView crop={BANNER} decorative eager className="scene-cabin-banner" />
          {children && <div className="scene-cabin-text">{children}</div>}
          <div className="scene-cabin-desk">
            <StageView crop={DESK_CAT} withCat decorative style={{ flex: `${DESK_CAT.w} 1 0` }} />
            <StageView crop={DESK_MUG} decorative style={{ flex: `${DESK_MUG.w} 1 0` }} />
            <SoundToggle className="scene-cabin-sound" />
          </div>
        </>
      ) : layout === "medium" ? (
        <>
          {children && <div className="scene-cabin-text">{children}</div>}
          <div className="scene-cabin-wrap">
            <StageView withCat eager />
            <SoundToggle className="scene-cabin-sound" />
          </div>
        </>
      ) : (
        <div className="scene-cabin-wrap">
          <StageView withCat eager />
          {children && <div className="scene-cabin-text">{children}</div>}
          <SoundToggle className="scene-cabin-sound" />
        </div>
      )}
    </div>
  );
};
