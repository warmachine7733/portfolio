import React, { lazy } from "react";

/** Each page is its own chunk, loaded on first visit. */
export const pages: Record<string, React.LazyExoticComponent<React.FC>> = {
  "/": lazy(() => import("../pages/Home")),
  "/work": lazy(() => import("../pages/Work")),
  "/about": lazy(() => import("../pages/About")),
  "/notes": lazy(() => import("../pages/Notes")),
  "/contact": lazy(() => import("../pages/Contact")),
};
