import React from "react";
import { StageView } from "./Stage";

export interface PortholeProps {
  /** Kept for API compatibility; the raster porthole always shows the ref 01 ocean. */
  variant?: string;
  bolts?: [number, number];
  className?: string;
  children?: React.ReactNode;
}

/** The ref 01 porthole (frame, glass, ocean with manta, rays and motes), cropped from the stage. */
export const Porthole: React.FC<PortholeProps> = ({ className, children }) => (
  <div className={`scene-port ${className ?? ""}`}>
    <StageView crop={{ x: 630, y: 0, w: 1010, h: 352 }} decorative />
    {children && <div className="scene-port-content">{children}</div>}
  </div>
);
