import React, { lazy, Suspense, useEffect, useState } from "react";
import {
  Navigation,
  Hero,
  About,
  Projects,
  Blogs,
  Footer,
  Contact,
} from "./modules/components";
import "./App.css";

const ChatWidget = lazy(() =>
  import("./chat/ChatWidget").then((module) => ({ default: module.ChatWidget }))
);

const getPath = () => {
  const path = window.location.pathname.replace(/\/+$/, "");
  return path || "/";
};

const App: React.FC = () => {
  const [path, setPath] = useState(getPath);

  useEffect(() => {
    const handlePopState = () => setPath(getPath());
    const handleNavigation = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[data-route]");
      if (!anchor || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      window.history.pushState({}, "", anchor.getAttribute("href") || "/");
      setPath(getPath());
      window.scrollTo({ top: 0, behavior: "smooth" });
    };

    window.addEventListener("popstate", handlePopState);
    document.addEventListener("click", handleNavigation);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      document.removeEventListener("click", handleNavigation);
    };
  }, []);

  useEffect(() => {
    const names: Record<string, string> = {
      "/": "Home",
      "/projects": "Projects",
      "/about": "About",
      "/blog": "Blog",
      "/contact": "Contact",
    };
    document.title = `${names[path] || "Home"} | Prateek Jena`;
  }, [path]);

  let page: React.ReactNode;
  if (path === "/projects") page = <Projects />;
  else if (path === "/about") page = <About />;
  else if (path === "/blog") page = <Blogs />;
  else if (path === "/contact") page = <Contact />;
  else page = <Hero />;

  return (
    <div className="app">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navigation path={path} />
      <main id="main-content" className="site-main" key={path}>
        {page}
      </main>
      <Footer />
      <Suspense fallback={null}>
        <ChatWidget />
      </Suspense>
    </div>
  );
};

export default App;
