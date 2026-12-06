import React, { useState } from "react";
import { certifications } from "../../../data/portfolio.data";
import { SectionHeader } from "../SectionHeader";
import "./Certifications.css";

const Seal: React.FC = () => (
  <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" focusable="false">
    <path d="M22 40 L16 60 L24 55 L28 62 L32 44 Z" fill="var(--coral-deep)" />
    <path d="M42 40 L48 60 L40 55 L36 62 L32 44 Z" fill="var(--coral)" />
    <circle cx="32" cy="26" r="22" fill="var(--gold)" />
    <circle cx="32" cy="26" r="17" fill="none" stroke="#0b1516" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="2 3" />
    <path d="M24 26.5 L30 32 L41 20" fill="none" stroke="#0b1516" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Certifications: React.FC = () => {
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const copyCredential = async (id: number, credentialId: string) => {
    try {
      await navigator.clipboard.writeText(credentialId);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard unavailable: the ID is still selectable on the card.
    }
  };

  return (
    <section id="certifications" className="certifications section">
      <div className="container">
        <SectionHeader
          number="03"
          label="Certifications"
          title="Credentials you can check."
          subtitle="Each certificate links straight to the issuer's own credential page."
        />

        <div className={`cert-grid${certifications.length === 1 ? " is-single" : ""}`}>
          {certifications.map((cert, index) => (
            <article
              key={cert.id}
              className="cert-card glow-card reveal"
              style={{ "--delay": `${index * 90}ms` } as React.CSSProperties}
            >
              <div className="cert-seal">
                <Seal />
              </div>

              <div className="cert-body">
                <p className="cert-issuer">
                  <span className="cert-verified">Verifiable</span>
                  Issued by {cert.issuer}
                </p>
                <h3 className="cert-title">{cert.title}</h3>
                <div className="cert-credential">
                  <span className="cert-label">Credential ID</span>
                  <code>{cert.credentialId}</code>
                  <button
                    type="button"
                    className="cert-copy"
                    onClick={() => copyCredential(cert.id, cert.credentialId)}
                    aria-live="polite"
                  >
                    {copiedId === cert.id ? "Copied ✓" : "Copy"}
                  </button>
                </div>
              </div>

              <a href={cert.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary cert-cta">
                View credential <span className="arrow" aria-hidden="true">↗</span>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
