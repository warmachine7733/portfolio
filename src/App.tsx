import React, { Suspense } from "react";
import { Analytics } from "@vercel/analytics/react";
import { RouterProvider, useRouter } from "./router";
import { ResumeProvider } from "./features/resume/ResumeProvider";
import { SiteNav } from "./app/SiteNav";
import { SiteFooter } from "./app/SiteFooter";
import { NotFound } from "./app/NotFound";
import { pages } from "./app/routes";
import { ErrorBoundary } from "./ui/ErrorBoundary";
import { useSiteEffects } from "./hooks/useSiteEffects";
import "./App.css";

const CurrentPage: React.FC = () => {
  const { path } = useRouter();
  const Page = pages[path];
  return (
    <ErrorBoundary resetKey={path}>
      <Suspense fallback={<div className="page page-loading" aria-busy="true" />}>
        {Page ? <Page key={path} /> : <NotFound />}
      </Suspense>
    </ErrorBoundary>
  );
};

const App: React.FC = () => {
  useSiteEffects();

  return (
    <RouterProvider>
      <ResumeProvider>
        <a href="#main" className="skip-link">Skip to content</a>
        <div className="app">
          <SiteNav />
          <CurrentPage />
          <SiteFooter />
        </div>
        <Analytics />
      </ResumeProvider>
    </RouterProvider>
  );
};

export default App;
