import React, { useEffect, useRef } from "react";
import { useActive, useReducedMotion } from "./hooks";

/** Steam box in stage px, and the mug opening it rises from (stage px). */
export const STEAM_BOX = { x: 1120, y: 170, w: 170, h: 255 };
const MOUTH_X = 1203 - STEAM_BOX.x;
const MOUTH_Y = 423 - STEAM_BOX.y;
const MOUTH_HALF = 24;

interface P {
  x: number;
  y: number;
  age: number;
  life: number;
  size: number;
  grow: number;
  alpha: number;
  phase: number;
}

/**
 * Live steam over the coffee mug: soft particles rising from three slowly wandering jets
 * through a shared, time-varying flow, so neighbours move together and form curling wisps
 * that widen, drift and fade as they climb. Pauses off screen; one still frame for reduced motion.
 */
export const Steam: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => {
  const [ref, active] = useActive<HTMLCanvasElement>();
  const reduced = useReducedMotion();
  const sim = useRef<{ ps: P[]; t: number; jets: number[]; acc: number } | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    // soft round puff, drawn once
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const sc = sprite.getContext("2d")!;
    const g = sc.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(238,230,220,1)");
    g.addColorStop(0.45, "rgba(238,230,220,0.45)");
    g.addColorStop(1, "rgba(238,230,220,0)");
    sc.fillStyle = g;
    sc.fillRect(0, 0, 64, 64);

    const s = (sim.current ??= { ps: [], t: Math.random() * 100, jets: [0, 0, 0], acc: 0 });

    const step = (dt: number) => {
      s.t += dt;
      const t = s.t;
      // three jets wander across the mug opening
      for (let j = 0; j < 3; j++) {
        s.jets[j] = Math.sin(t * (0.23 + j * 0.11) + j * 2.1) * 0.75 + Math.sin(t * (0.61 + j * 0.07) + j) * 0.25;
      }
      s.acc += dt * 60; // particles per second
      while (s.acc > 1) {
        s.acc -= 1;
        const j = (Math.random() * 3) | 0;
        s.ps.push({
          x: MOUTH_X + s.jets[j] * MOUTH_HALF * 0.8 + (Math.random() - 0.5) * 5,
          y: MOUTH_Y - Math.random() * 3,
          age: 0,
          life: 4.4 + Math.random() * 2.6,
          size: 2.2 + Math.random() * 1.8,
          grow: 3.2 + Math.random() * 2.6,
          alpha: 0.085 + Math.random() * 0.06,
          phase: j * 1.7,
        });
      }
      const alive: P[] = [];
      for (const p of s.ps) {
        p.age += dt;
        if (p.age >= p.life || p.y < -20) continue;
        const risen = MOUTH_Y - p.y; // 0 at the mug
        const amp = Math.min(1, risen / 120);
        const vx =
          Math.sin(p.y * 0.045 + t * 0.9 + p.phase) * 16 * amp +
          Math.sin(p.y * 0.12 - t * 1.6 + p.phase * 0.5) * 6 * amp +
          Math.sin(t * 0.17) * 4 * amp; // a slow draught
        const vy = -(24 + 22 * Math.min(1, p.age / 1.2)) * (1 - 0.3 * amp);
        p.x += vx * dt;
        p.y += vy * dt;
        alive.push(p);
      }
      s.ps = alive;
    };

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.round(canvas.clientWidth * dpr);
      const ch = Math.round(canvas.clientHeight * dpr);
      if (!cw || !ch) return;
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      const k = cw / STEAM_BOX.w;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      ctx.globalCompositeOperation = "source-over";
      for (const p of s.ps) {
        const u = p.age / p.life;
        const fadeIn = Math.min(1, p.age / 0.1);
        const fadeOut = 1 - u * u;
        const top = Math.min(1, Math.max(0, p.y / 40)); // fade near the top of the box
        const a = p.alpha * fadeIn * fadeOut * top;
        if (a <= 0.002) continue;
        const r = (p.size + p.grow * p.age) * k;
        ctx.globalAlpha = a;
        ctx.drawImage(sprite, p.x * k - r, p.y * k - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 1;
    };

    if (reduced) {
      for (let i = 0; i < 300; i++) step(1 / 50);
      draw();
      return;
    }
    if (!active) return;
    if (!s.ps.length) for (let i = 0; i < 250; i++) step(1 / 50); // start mid-flow, not from nothing

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      step(dt);
      draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active, reduced, ref]);

  return <canvas ref={ref} className={className} style={style} aria-hidden="true" />;
};
