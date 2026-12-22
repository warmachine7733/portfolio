import React, { useCallback, useEffect, useRef, useState } from "react";
import { useActive, useReducedMotion } from "./hooks";
import { purr, isSoundOn, preloadMeow, playMeow } from "./sound";

export interface CatProps {
  className?: string;
}

/** SLEEPING → WAKING → LOOKING → SETTLING → SLEEPING */
type CatState = "sleeping" | "waking" | "looking" | "settling";
type Eye = "closed" | "half" | "open";
type Act = "touch" | "twitch" | "flick" | null;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/**
 * The wake clip: real footage of this exact cat (generated from the site's own frame), so it
 * starts and ends on the photo. Inlined in a lazy chunk and turned into a blob URL, so download
 * managers never see an .mp4 request. Loaded on first hover/focus/click.
 */
let clipLoad: Promise<string> | null = null;
let clipUrl: string | null = null;
const loadClip = () =>
  (clipLoad ??= import(/* webpackChunkName: "cat-wake" */ "../../public/assets/scene/cat/wake.mp4")
    .then((m) => fetch(m.default))
    .then((r) => r.blob())
    .then((b) => (clipUrl = URL.createObjectURL(b)))
    .catch((e) => {
      clipLoad = null;
      throw e;
    }));
const preload = () => {
  preloadMeow();
  void loadClip().catch(() => undefined);
};
const CAT = "/assets/scene/cat/";

/**
 * The real brown/grey/white tabby cut from the reference, split into layers (body, tail,
 * head, ear) on one shared 428x170 canvas so each part moves on its own. Same cat in every state.
 */
const CatLayers: React.FC = () => (
  <span className="scene-cat-art" aria-hidden="true">
    <span className="scene-cat-shadow" />
    <span className="scene-cat-breath">
      <img className="scene-cat-l scene-cat-body" src={`${CAT}body.webp`} alt="" width={428} height={170} decoding="async" draggable={false} />
      <img className="scene-cat-l scene-cat-tail" src={`${CAT}tail.webp`} alt="" width={428} height={170} decoding="async" draggable={false} />
      <span className="scene-cat-l scene-cat-head">
        <img className="scene-cat-l" src={`${CAT}head.webp`} alt="" width={428} height={170} decoding="async" draggable={false} />
        <img className="scene-cat-l scene-cat-ear" src={`${CAT}ear.webp`} alt="" width={428} height={170} decoding="async" draggable={false} />
        <span className="scene-cat-eye scene-cat-eye--l" />
        <span className="scene-cat-eye scene-cat-eye--r" />
      </span>
    </span>
    <span className="scene-cat-z">
      <i>z</i>
      <i>z</i>
    </span>
  </span>
);

const LABEL: Record<CatState, string> = {
  sleeping: "Wake the cat",
  waking: "The cat is waking up",
  looking: "The cat is looking around",
  settling: "The cat is going back to sleep",
};

/**
 * The cabin cat. Asleep until clicked (or Enter/Space): never wakes on a timer.
 * Asleep: breathing, the odd ear twitch and tail movement. On click: ear twitch at the touch,
 * one eye opens then the other, the head lifts toward the visitor, a slow blink, a look up toward
 * the porthole and back, then the head settles, the eyes close one at a time and it sleeps again.
 * Clicks while awake get a blink, never a restart. Stroking the sleeping cat makes it purr harder.
 * Sound (muted by default) fades out while it's awake and back in when it sleeps.
 */
export const Cat: React.FC<CatProps> = ({ className }) => {
  const reduced = useReducedMotion();
  const [ref, active] = useActive<HTMLDivElement>();
  const [state, setState] = useState<CatState>("sleeping");
  const [eyeL, setEyeL] = useState<Eye>("closed");
  const [eyeR, setEyeR] = useState<Eye>("closed");
  const [act, setAct] = useState<Act>(null);
  const [head, setHead] = useState<"rest" | "up" | "port">("rest");
  const [petting, setPetting] = useState(false);
  const [look, setLook] = useState(0);
  const [pose, setPose] = useState(0);
  const [clip, setClip] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const stateRef = useRef<CatState>("sleeping");
  stateRef.current = state;
  const timers = useRef(new Set<number>());
  const later = useCallback((fn: () => void, ms: number) => {
    const t = window.setTimeout(() => {
      timers.current.delete(t);
      fn();
    }, ms);
    timers.current.add(t);
    return t;
  }, []);

  const stroke = useRef({ dist: 0, x: 0, y: 0, has: false, lastMove: 0 });
  const petEnd = useRef(0);
  const lastPetAt = useRef(0);
  const purring = useRef(false);

  useEffect(() => {
    const set = timers.current;
    return () => {
      set.forEach((t) => window.clearTimeout(t));
      set.clear();
      window.clearTimeout(petEnd.current);
      if (purring.current) purr.stop();
    };
  }, []);

  // asleep: small signs of life only
  useEffect(() => {
    if (reduced || !active || state !== "sleeping") return;
    let t = 0;
    let tp = 0;
    const next = () => {
      t = window.setTimeout(() => {
        if (Math.random() < 0.55) {
          setAct("twitch");
          later(() => setAct((a) => (a === "twitch" ? null : a)), 700);
        } else {
          setAct("flick");
          later(() => setAct((a) => (a === "flick" ? null : a)), 1600);
        }
        next();
      }, rand(4500, 11000));
    };
    next();
    const turn = () => {
      tp = window.setTimeout(() => {
        setPose((p) => (p + 1) % 2);
        turn();
      }, rand(30000, 90000));
    };
    turn();
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(tp);
    };
  }, [reduced, active, state, later]);

  const blink = useCallback(() => {
    setEyeL("closed");
    setEyeR("closed");
    later(() => {
      setEyeL("open");
      setEyeR("open");
    }, 170);
  }, [later]);

  /** Fallback (reduced motion, or the clip failed to load): eyes open, a look around, back to sleep. */
  const scripted = useCallback(
    () => {
      const at = (ms: number, fn: () => void) => later(fn, ms);
      const k = reduced ? 0.6 : 1;
      at(380, () => setAct(null));
      at(600 * k, () => setEyeL("half"));
      at(1000 * k, () => setEyeL("open"));
      at(1300 * k, () => setEyeR("half"));
      at(1450 * k, () => setHead("up"));
      at(1750 * k, () => setEyeR("open"));
      at(2500 * k, blink);
      at(3100 * k, () => {
        setState("looking");
        if (isSoundOn() && !reduced) playMeow(0.35);
      });
      at(3300 * k, () => setHead("port")); // up toward the porthole
      at(4700 * k, () => setHead("up")); // back toward the visitor
      at(5600 * k, blink);
      at(6600 * k, () => {
        setState("settling");
        setHead("rest");
      });
      at(7100 * k, () => {
        setEyeL("half");
        setEyeR("half");
      });
      at(7700 * k, () => setEyeL("closed"));
      at(8100 * k, () => {
        setEyeR("closed");
        purr.fadeAmbient(1, 2.5);
      });
      at(8500 * k, () => setState("sleeping"));
    },
    [later, reduced, blink]
  );

  const wake = useCallback(
    (e?: React.MouseEvent) => {
      if (e && e.clientX) {
        const r = e.currentTarget.getBoundingClientRect();
        setLook(Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.72) * 3)));
      } else setLook(0);
      if (stateRef.current !== "sleeping") {
        blink(); // awake already: a small reaction, never a restart
        return;
      }
      if (performance.now() - lastPetAt.current < 500) return;

      setState("waking");
      setAct("touch");
      purr.fadeAmbient(0, reduced ? 1.6 : 0.6);

      if (!reduced) {
        const v = videoRef.current;
        if (v) {
          const start = async (url: string) => {
            if (v.src !== url) v.src = url;
            v.currentTime = 0;
            v.muted = !isSoundOn();
            try {
              await v.play();
            } catch {
              v.muted = true; // the browser refused sound: play silently rather than not at all
              await v.play();
            }
          };
          // already loaded (it preloads on hover/focus): start inside the click itself, so the
          // browser counts it as user-initiated and allows the meow
          (clipUrl ? start(clipUrl) : loadClip().then(start))
            .catch((err) => {
              console.warn("cat: wake clip could not play, using the fallback", err);
              scripted();
            });
          return;
        }
      }
      scripted();
    },
    [reduced, blink, scripted]
  );

  // clip playback drives the state (labels, purr fades)
  const onClipTime = () => {
    const v = videoRef.current;
    if (!v) return;
    const t = v.currentTime;
    const next: CatState = t < 1.3 ? "waking" : t < 3.3 ? "looking" : "settling";
    if (next !== stateRef.current) setState(next);
  };
  // The clip ends with the cat asleep in a slightly different pose from the photo: dissolve back
  // to the original sleeping cat (CSS fades the clip out and the photo in).
  const onClipEnd = () => {
    setClip(false);
    setAct(null);
    setState("sleeping");
    purr.fadeAmbient(1, 2.5);
  };

  // petting the sleeping cat
  const endPet = useCallback(() => {
    if (!purring.current && !petting) return;
    purring.current = false;
    purr.stop();
    setPetting(false);
  }, [petting]);

  const onPointerMove = (e: React.PointerEvent) => {
    if (stateRef.current !== "sleeping") return;
    if (e.pointerType !== "mouse" && e.buttons === 0) return;
    const s = stroke.current;
    const now = performance.now();
    if (!s.has || now - s.lastMove > 450) {
      s.dist = 0;
      s.has = true;
    } else s.dist += Math.hypot(e.clientX - s.x, e.clientY - s.y);
    s.x = e.clientX;
    s.y = e.clientY;
    s.lastMove = now;
    if (petting || s.dist > 70) {
      lastPetAt.current = now;
      if (!petting) setPetting(true);
      if (isSoundOn() && !purring.current) {
        purring.current = true;
        purr.start(rand(0.12, 0.17));
      }
    }
    window.clearTimeout(petEnd.current);
    petEnd.current = window.setTimeout(endPet, 750);
  };
  const onPointerLeave = () => {
    stroke.current.has = false;
    window.clearTimeout(petEnd.current);
    petEnd.current = window.setTimeout(endPet, 250);
  };

  return (
    <div
      ref={ref}
      className={`scene-cat ${className ?? ""}`}
      data-state={state}
      data-act={act ?? undefined}
      data-pet={petting ? "" : undefined}
      data-head={head === "rest" ? undefined : head}
      data-pose={pose}
      data-clip={clip ? "" : undefined}
      data-eyel={eyeL}
      data-eyer={eyeR}
      style={{ "--look": look } as React.CSSProperties}
    >
      <button
        type="button"
        className="scene-cat-btn"
        aria-label={LABEL[state]}
        title={state === "sleeping" ? "Click to wake the cat" : undefined}
        onClick={wake}
        onPointerEnter={preload}
        onFocus={preload}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        onPointerCancel={onPointerLeave}
      >
        <CatLayers />
      </button>
      <video
        ref={videoRef}
        className="scene-cat-video"
        style={{ WebkitMaskImage: `url(${CAT}wake-mask.png)`, maskImage: `url(${CAT}wake-mask.png)` }}
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => {
          setClip(true);
          setAct(null);
        }}
        onTimeUpdate={onClipTime}
        onEnded={onClipEnd}
        onError={() => setClip(false)}
      />
      <span className="sr-only" role="status" aria-live="polite">
        {state === "sleeping" ? "" : LABEL[state]}
      </span>
    </div>
  );
};
