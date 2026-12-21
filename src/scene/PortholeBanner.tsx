import React from "react";
import { Porthole } from "./Porthole";
import { useActive } from "./hooks";

export interface PortholeBannerProps {
  /** Accepted for compatibility; every variant shows the reference porthole (manta, reef, fish). */
  variant?: "manta" | "reef" | "fish" | "deep";
  className?: string;
  children?: React.ReactNode;
}

/** A porthole for inner-page headers (decorative; pauses off-screen; static under reduced motion). */
export const PortholeBanner: React.FC<PortholeBannerProps> = ({ variant = "manta", className, children }) => {
  const [ref, active] = useActive<HTMLDivElement>();
  return (
    <div ref={ref} className={`scene-root scene-banner ${active ? "" : "scene-paused"} ${className ?? ""}`} data-variant={variant} aria-hidden="true">
      <Porthole>{children}</Porthole>
    </div>
  );
};
