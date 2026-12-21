import React from "react";
import { Link } from "../router";

export const NotFound: React.FC = () => (
  <main id="main" className="page">
    <section className="container not-found">
      <p className="mono-label">/404</p>
      <h1>This hatch doesn't open.</h1>
      <p className="page-intro">There's no page at this address.</p>
      <Link to="/" className="btn btn-primary">
        Back to the cabin <span className="arrow" aria-hidden="true">→</span>
      </Link>
    </section>
  </main>
);
