import React from "react";
import {
  Navigation,
  Hero,
  About,
  Experience,
  Certifications,
  Projects,
  Blogs,
  Resume,
  Footer,
} from "./modules/components";
import { useSiteEffects } from "./hooks/useSiteEffects";
import "./App.css";

const App: React.FC = () => {
  useSiteEffects();

  return (
    <div className="app">
      <Navigation />
      <main>
        <Hero />
        <About />
        <Experience />
        <Certifications />
        <Projects />
        <Blogs />
        <Resume />
      </main>
      <Footer />
    </div>
  );
};

export default App;
