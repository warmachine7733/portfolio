import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export interface Shot {
  src: string;
  alt: string;
  label: string;
}

/* Screenshots are 1640×2360 JPGs in /frame; WebP copies live in /assets/projects/frame. */
const NATURAL = { w: 1640, h: 2360 };
const THUMB = { w: 480, h: 691 };

const base = (src: string) => src.replace(/^.*\//, "").replace(/\.(jpe?g|png)$/i, "");
const webp = (src: string) => `/assets/projects/frame/${base(src)}.webp`;
const webpThumb = (src: string) => `/assets/projects/frame/${base(src)}-480.webp`;

export const ShotPicture: React.FC<{ shot: Shot; size: "full" | "thumb"; eager?: boolean; className?: string }> = ({
  shot,
  size,
  eager,
  className,
}) => {
  const dims = size === "full" ? NATURAL : THUMB;
  return (
    <picture className={className}>
      <source type="image/webp" srcSet={size === "full" ? `${webpThumb(shot.src)} 480w, ${webp(shot.src)} 1600w` : webpThumb(shot.src)} sizes={size === "full" ? "(max-width: 860px) 92vw, 420px" : "120px"} />
      <img src={shot.src} alt={shot.alt} width={dims.w} height={dims.h} loading={eager ? "eager" : "lazy"} decoding="async" />
    </picture>
  );
};

/* ---------- Lightbox ---------- */
interface LightboxProps {
  shots: Shot[];
  index: number;
  title: string;
  onIndex: React.Dispatch<React.SetStateAction<number | null>>;
  onClose: () => void;
}

const Lightbox: React.FC<LightboxProps> = ({ shots, index, title, onIndex, onClose }) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);
  const shot = shots[index];

  const go = useCallback(
    (dir: number) => onIndex((i) => ((i ?? 0) + dir + shots.length) % shots.length),
    [onIndex, shots.length]
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "ArrowRight") go(1);
      else if (event.key === "ArrowLeft") go(-1);
      else if (event.key === "Tab" && dialogRef.current) {
        // Keep focus inside the dialog
        const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>("button"));
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  useEffect(() => {
    closeRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  // Warm the neighbours so arrowing through feels instant
  useEffect(() => {
    [index + 1, index - 1].forEach((i) => {
      const s = shots[(i + shots.length) % shots.length];
      const img = new Image();
      img.src = webp(s.src);
    });
  }, [index, shots]);

  // Portal to <body>: animated ancestors (transform) would otherwise trap position: fixed
  return createPortal(
    <div
      ref={dialogRef}
      className="work-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} screenshots: ${shot.label}, ${index + 1} of ${shots.length}`}
      onClick={onClose}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="work-lightbox-inner" onClick={(e) => e.stopPropagation()}>
        <div className="work-lightbox-bar">
          <p className="work-lightbox-label">
            <span className="mono-label">{title}</span> · {shot.label}
            <span className="work-lightbox-count">
              {String(index + 1).padStart(2, "0")} / {String(shots.length).padStart(2, "0")}
            </span>
          </p>
          <button ref={closeRef} type="button" className="work-lightbox-close" onClick={onClose} aria-label="Close screenshots (Escape)">
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
              <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="work-lightbox-stage">
          <button type="button" className="work-lightbox-nav is-prev" onClick={() => go(-1)} aria-label="Previous screenshot">
            <span aria-hidden="true">‹</span>
          </button>
          <picture key={shot.src} className="work-lightbox-picture">
            <source type="image/webp" srcSet={webp(shot.src)} />
            <img src={shot.src} alt={shot.alt} width={NATURAL.w} height={NATURAL.h} />
          </picture>
          <button type="button" className="work-lightbox-nav is-next" onClick={() => go(1)} aria-label="Next screenshot">
            <span aria-hidden="true">›</span>
          </button>
        </div>
        <ol className="work-lightbox-dots" aria-hidden="true">
          {shots.map((s, i) => (
            <li key={s.src} className={i === index ? "is-active" : undefined} />
          ))}
        </ol>
        <p className="work-lightbox-hint mono" aria-hidden="true">← → to browse · esc to close</p>
      </div>
    </div>,
    document.body
  );
};

/* ---------- Gallery: main shot in a tablet bezel + six thumbnails ---------- */
export const Gallery: React.FC<{ shots: Shot[]; title: string }> = ({ shots, title }) => {
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const openAt = (i: number) => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    setOpen(i);
  };

  const close = useCallback(() => {
    setOpen((current) => {
      if (current !== null) setSelected(current);
      return null;
    });
    // Return focus to the control that opened the lightbox
    window.setTimeout(() => returnFocus.current?.focus(), 0);
  }, []);

  const shot = shots[selected];

  return (
    <div className="work-gallery">
      <button type="button" className="work-gallery-main" onClick={() => openAt(selected)} aria-label={`Open ${shot.label} screenshot full screen`}>
        <span className="work-gallery-bezel">
          <ShotPicture key={shot.src} shot={shot} size="full" className="work-gallery-shot" />
        </span>
        <span className="work-gallery-zoom mono" aria-hidden="true">
          {shot.label} · expand ⤢
        </span>
      </button>
      <ul className="work-gallery-thumbs" aria-label={`${title} screens`}>
        {shots.map((s, i) => (
          <li key={s.src}>
            <button
              type="button"
              className="work-gallery-thumb"
              aria-pressed={i === selected}
              aria-label={`Show ${s.label} screenshot`}
              onClick={() => setSelected(i)}
              onDoubleClick={() => openAt(i)}
            >
              <ShotPicture shot={s} size="thumb" />
              <span className="work-gallery-thumb-label">{s.label}</span>
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="btn btn-outline work-gallery-all" onClick={() => openAt(0)}>
        View all {shots.length} screens <span className="arrow" aria-hidden="true">⤢</span>
      </button>
      {open !== null && <Lightbox shots={shots} index={open} title={title} onIndex={setOpen} onClose={close} />}
    </div>
  );
};
