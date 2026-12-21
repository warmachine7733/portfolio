import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/** The five destinations of the site. Add a route here and in app/routes.tsx. */
export const ROUTES = [
  {
    path: "/",
    label: "home",
    title: "Prateek Jena | Senior Frontend Engineer",
    description: "Prateek Jena, Senior Frontend Engineer in Bengaluru building large-scale React and TypeScript products across payments, banking, telecom and enterprise platforms.",
  },
  {
    path: "/work",
    label: "work",
    title: "Work | Prateek Jena",
    description: "Projects and case studies by Prateek Jena: FRAME, Local API Mock, wp-react-cli, Package Version Tracker and Auto Intraday Trading (ORB).",
  },
  {
    path: "/about",
    label: "about",
    title: "About | Prateek Jena",
    description: "Experience, skills, education and certifications of Prateek Jena, Senior Frontend Engineer.",
  },
  {
    path: "/notes",
    label: "notes",
    title: "Notes | Prateek Jena",
    description: "Articles and notes by Prateek Jena on React, tooling and engineering.",
  },
  {
    path: "/contact",
    label: "contact",
    title: "Contact | Prateek Jena",
    description: "Get in touch with Prateek Jena: email, phone and social links.",
  },
] as const;

export type RoutePath = (typeof ROUTES)[number]["path"];

const normalise = (pathname: string) => {
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
};

interface RouterValue {
  /** Current pathname without a trailing slash, e.g. "/work". Unknown paths are kept as-is. */
  path: string;
  /** Navigate within the site. Accepts "/about" or "/about#experience". */
  navigate: (to: string, options?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouterValue | null>(null);

const scrollToHash = (hash: string) => {
  if (!hash) {
    window.scrollTo({ top: 0, behavior: "auto" });
    return;
  }
  // Wait for the lazily loaded page to render its target
  let tries = 0;
  const attempt = () => {
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    else if (tries++ < 40) window.setTimeout(attempt, 50);
  };
  attempt();
};

export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [path, setPath] = useState(() => normalise(window.location.pathname));

  useEffect(() => {
    const onPop = () => setPath(normalise(window.location.pathname));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Direct loads with a hash, e.g. /about#experience
  useEffect(() => {
    if (window.location.hash) scrollToHash(window.location.hash);
  }, []);

  const navigate = useCallback<RouterValue["navigate"]>((to, options) => {
    const url = new URL(to, window.location.origin);
    const nextPath = normalise(url.pathname);
    const href = `${nextPath}${url.search}${url.hash}`;
    if (href !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      if (options?.replace) window.history.replaceState(null, "", href);
      else window.history.pushState(null, "", href);
    }
    setPath(nextPath);
    scrollToHash(url.hash);
  }, []);

  // Per-page document title and description
  useEffect(() => {
    const route = ROUTES.find((r) => r.path === path);
    document.title = route ? route.title : "Not found | Prateek Jena";
    document.querySelector('meta[name="description"]')?.setAttribute("content", route?.description ?? ROUTES[0].description);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", `${window.location.origin}${path}`);
  }, [path]);

  const value = useMemo(() => ({ path, navigate }), [path, navigate]);
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
};

export const useRouter = () => {
  const value = useContext(RouterContext);
  if (!value) throw new Error("useRouter must be used inside RouterProvider");
  return value;
};

type LinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  to: string;
  /** Class added when the link's path is the current page (default "is-active") */
  activeClassName?: string;
};

/** In-site link: plain <a href> that navigates without a reload. Sets aria-current on the active page. */
export const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  ({ to, activeClassName = "is-active", className, onClick, ...rest }, ref) => {
    const { path, navigate } = useRouter();
    const targetPath = normalise(to.split("#")[0] || path);
    const isActive = targetPath === path && !to.includes("#");

    const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
      onClick?.(event);
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate(to);
    };

    return (
      <a
        ref={ref}
        href={to}
        className={[className, isActive ? activeClassName : ""].filter(Boolean).join(" ") || undefined}
        aria-current={isActive ? "page" : undefined}
        onClick={handleClick}
        {...rest}
      />
    );
  }
);
Link.displayName = "Link";
