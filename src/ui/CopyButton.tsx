import React, { useEffect, useState } from "react";

interface CopyButtonProps {
  value: string;
  /** Visible label, default "Copy" */
  label?: string;
  /** Accessible name, e.g. "Copy email address" */
  ariaLabel?: string;
  className?: string;
  /** Opened if copying fails, e.g. "mailto:me@example.com" so the visitor can still reach you */
  fallbackHref?: string;
}

/** Copies text to the clipboard and shows "Copied" for 2 s. Falls back to a hidden textarea. */
export const CopyButton: React.FC<CopyButtonProps> = ({ value, label = "Copy", ariaLabel, className = "btn btn-outline", fallbackHref }) => {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = window.setTimeout(() => setState("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      const area = document.createElement("textarea");
      area.value = value;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      setState(ok ? "copied" : "failed");
      if (!ok && fallbackHref) window.location.href = fallbackHref;
    }
  };

  return (
    <button type="button" className={className} onClick={copy} aria-label={ariaLabel}>
      <span aria-live="polite">{state === "copied" ? "Copied ✓" : state === "failed" ? (fallbackHref ? "Opening mail…" : "Copy failed") : label}</span>
    </button>
  );
};
