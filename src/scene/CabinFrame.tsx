import React from "react";
import { Cat } from "./Cat";
import { SoundToggle } from "./DeskProps";
import { StageView } from "./Stage";
import { useActive } from "./hooks";

export interface CabinFrameProps {
  /** Porthole strip across the top (refs 02/04). Default "porthole". */
  top?: "porthole" | "none";
  /** Desk strip along the bottom: "desk" (ref 02 props + cat) or "map-desk" (ref 04 map/compass). Default "desk". */
  bottom?: "desk" | "map-desk" | "none";
  className?: string;
  children?: React.ReactNode;
}

const TOP = { x: 0, y: 150, w: 1672, h: 200 };
const DESK = { x: 0, y: 330, w: 1672, h: 210 };

/**
 * Page wrapper for Work/About (refs 02/04): the bottom of the porthole as a
 * strip across the top, the page content, and a desk strip with the cat at the
 * bottom (the ref 01 desk, or the ref 04 map/compass desk). Same raster layers
 * and coordinate system as CabinScene.
 */
export const CabinFrame: React.FC<CabinFrameProps> = ({ top = "porthole", bottom = "desk", className, children }) => {
  const [ref, active] = useActive<HTMLDivElement>();
  return (
    <div ref={ref} className={`scene-root scene-frame ${active ? "" : "scene-paused"} ${className ?? ""}`} data-top={top} data-bottom={bottom}>
      {top === "porthole" && (
        <div className="scene-frame-top" aria-hidden="true">
          <StageView crop={TOP} decorative eager />
        </div>
      )}
      <div className="scene-frame-content">{children}</div>
      {bottom === "desk" && (
        <div className="scene-frame-bottom">
          <StageView crop={DESK} withCat decorative />
          <SoundToggle className="scene-frame-sound" />
        </div>
      )}
      {bottom === "map-desk" && (
        <div className="scene-frame-bottom scene-frame-map">
          <div className="scene-frame-mapin">
            <img src="/assets/scene/frame/map-desk.webp" alt="" width={1672} height={151} loading="lazy" decoding="async" aria-hidden="true" />
            <div className="scene-frame-mapcat">
              <Cat />
            </div>
          </div>
          <SoundToggle className="scene-frame-sound" />
        </div>
      )}
    </div>
  );
};
