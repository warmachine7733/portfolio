import { useEffect } from "react";

/**
 * Site-wide UI effects:
 * - fades in any `.reveal` element when it enters the viewport (including ones rendered later)
 * - feeds the pointer position to `.glow-card` elements for the cursor-follow glow
 */
export const useSiteEffects = () => {
  useEffect(() => {
    // Elements already revealed. React re-renders (e.g. "Show more" toggling a class) rewrite
    // className and drop `is-visible`; we put it back so revealed content never vanishes again.
    const revealed = new WeakSet<Element>();
    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealed.add(entry.target);
            reveal.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    const observeAll = () =>
      document.querySelectorAll(".reveal:not(.is-visible)").forEach((el) => reveal.observe(el));
    observeAll();

    const mutations = new MutationObserver((records) => {
      records.forEach((record) => {
        const el = record.target as Element;
        if (record.type === "attributes" && revealed.has(el) && !el.classList.contains("is-visible")) {
          el.classList.add("is-visible");
        }
      });
      observeAll();
    });
    mutations.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });

    const onPointerMove = (event: PointerEvent) => {
      const card = (event.target as Element | null)?.closest?.(".glow-card") as HTMLElement | null;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    };
    document.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      reveal.disconnect();
      mutations.disconnect();
      document.removeEventListener("pointermove", onPointerMove);
    };
  }, []);
};
