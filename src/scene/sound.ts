/**
 * Sound for the cabin: the cat's purr, a real recording ("Cat purring" by Peter Hull,
 * CC BY-SA 4.0, see public/assets/audio/README.md) played as a seamless loop.
 *
 * Rules: muted by default; the visitor turns it on with the Sound toggle (the choice is
 * remembered). Nothing plays before that click, so there is no autoplay with sound.
 * While on, the cat purrs softly as it sleeps; the purr fades out while it is awake and
 * fades back in when it falls asleep again. Only the recording plays: if it fails to
 * load, the cat stays silent.
 */
import { useSyncExternalStore } from "react";

type Listener = () => void;
const listeners = new Set<Listener>();
const STORE_KEY = "cabin-sound";
let enabled = false;
try {
  enabled = typeof window !== "undefined" && window.localStorage.getItem(STORE_KEY) === "on";
} catch {
  enabled = false;
}

const emit = () => listeners.forEach((l) => l());

export function isSoundOn(): boolean {
  return enabled;
}

/** Turn sound on or off. Must be called from a user gesture (click/key) so the browser lets audio start. */
export function setSoundOn(on: boolean): void {
  enabled = on;
  try {
    window.localStorage.setItem(STORE_KEY, on ? "on" : "off");
  } catch {
    /* private mode */
  }
  emit();
  if (on) {
    const ctx = getContext();
    if (ctx) void ctx.resume();
    unlocked = true;
    purr.startContinuous();
  } else {
    purr.stop(true);
  }
}

/** React hook: current sound state, shared by every SoundToggle and Cat. */
export function useSoundOn(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => enabled,
    () => false
  );
}

/** True once a click/tap/key has let the browser play audio. */
let unlocked = false;

/** React hook: has audio been unlocked by a user gesture yet? */
export function useAudioUnlocked(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => unlocked,
    () => false
  );
}

export function toggleSound(): void {
  setSoundOn(!enabled);
}

/**
 * A visitor who turned sound on during an earlier visit: the browser still needs a
 * gesture on this visit, so the purr resumes on their first click/tap/key (never before).
 */
function resumeOnFirstGesture(): void {
  if (typeof window === "undefined") return;
  ["pointerdown", "touchstart", "click", "keydown"].forEach((type) =>
    window.removeEventListener(type, resumeOnFirstGesture, true)
  );
  if (unlocked || !enabled) return;
  unlocked = true;
  emit();
  const ctx = getContext();
  if (!ctx) return;
  void ctx.resume();
  purr.startContinuous();
}

if (typeof window !== "undefined") {
  ["pointerdown", "touchstart", "click", "keydown"].forEach((type) =>
    window.addEventListener(type, resumeOnFirstGesture, { capture: true, passive: true })
  );
}

// ---------------------------------------------------------------- audio engine

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (audioCtx) return audioCtx;
  const Ctor: typeof AudioContext | undefined =
    typeof window !== "undefined"
      ? window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      : undefined;
  if (!Ctor) return null;
  try {
    audioCtx = new Ctor();
  } catch {
    audioCtx = null;
  }
  return audioCtx;
}


interface Voice {
  master: GainNode;
  breath?: GainNode;
  lfo?: OscillatorNode;
  pulse?: OscillatorNode;
  noise?: AudioBufferSourceNode;
  timer: number;
}

// ------------------------------------------------ the real recording
/** Genuine purr recording (Wikimedia Commons, CC BY-SA 4.0, see public/assets/audio/README.md). */
export const PURR_URL = "/assets/audio/purr.wav";
let recording: AudioBuffer | null = null;
let recordingState: "idle" | "loading" | "ready" | "failed" = "idle";
const whenLoaded: Array<() => void> = [];
function loadRecording(ctx: AudioContext, onReady?: () => void): void {
  if (onReady) whenLoaded.push(onReady);
  if (recordingState !== "idle") return;
  recordingState = "loading";
  // Load the recording from a lazily imported chunk (inlined data URL), not a .wav URL:
  // download managers such as IDM intercept .wav requests and answer with an empty 204.
  import(/* webpackChunkName: "purr" */ "../../public/assets/audio/purr.wav")
    .then((mod) => fetch(mod.default))
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.arrayBuffer();
    })
    .then((data) => ctx.decodeAudioData(data))
    .then((buf) => {
      recording = buf;
      recordingState = "ready";
      whenLoaded.splice(0).forEach((fn) => fn());
    })
    .catch(() => {
      recordingState = "failed"; // stay silent: there is no fallback sound
      whenLoaded.splice(0).forEach((fn) => fn());
    });
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

class PurrEngine {
  private voice: Voice | null = null;
  private stopTimer = 0;
  /** While sound is on, the cat purrs continuously at this level; petting makes it louder. */
  private ambient = 0.11;
  private continuous = false;

  /** Start the continuous purr (called once sound is on and audio is unlocked). */
  startContinuous(): void {
    this.continuous = true;
    this.start(this.ambient);
  }

  get playing(): boolean {
    return this.voice !== null;
  }

  /** Start (or keep) purring. `level` is the peak volume, kept low. */
  start(level = 0.16): void {
    if (!enabled) return;
    const ctx = getContext();
    if (!ctx) return;
    if (ctx.state === "suspended") void ctx.resume();
    // Prefer the real recording: if it hasn't loaded yet, start once it has (silent if it fails)
    if (!recording && (recordingState === "idle" || recordingState === "loading")) {
      loadRecording(ctx, () => enabled && this.start(level));
      return;
    }
    window.clearTimeout(this.stopTimer);
    const now = ctx.currentTime;
    if (this.voice) {
      const g = this.voice.master.gain;
      const isRecording = !!recording && (this.voice.noise as AudioBufferSourceNode | undefined)?.buffer === recording;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(isRecording ? Math.min(1, level * 3.2) : level, now + 0.35);
      return;
    }

    // Only the real recording ever plays. If it failed to load, stay silent (no synthesised fallback).
    if (recording) {
      // The real purr: seamless loop, gentle fade in, slight random pitch/tempo.
      const master = ctx.createGain();
      master.gain.value = 0;
      // The recording is quieter than the synth at the same level, so lift it to a clearly audible volume
      master.gain.linearRampToValueAtTime(Math.min(1, level * 3.2), now + 0.6);
      master.connect(ctx.destination);
      const src = ctx.createBufferSource();
      src.buffer = recording;
      src.loop = true;
      src.playbackRate.value = rand(0.94, 1.06);
      src.connect(master);
      src.start(now, Math.random() * Math.max(0, recording.duration - 1));
      this.voice = { master, noise: src, timer: 0 };
      return;
    }
  }

  /** Dip the ambient purr (cat waking: 0) or bring it back (cat asleep again: 1) over `seconds`. */
  fadeAmbient(mul: number, seconds: number): void {
    if (!this.continuous || !enabled) return;
    const v = this.voice;
    if (!v) {
      if (mul > 0) this.start(this.ambient * mul);
      return;
    }
    const now = v.master.context.currentTime;
    const g = v.master.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(Math.min(1, this.ambient * mul * 3.2), now + seconds);
  }

  /** Fade the purr out and release every node. */
  stop(immediate = false): void {
    const v = this.voice;
    if (!v) return;
    // Continuous mode: settle back to the ambient purr instead of going silent
    if (this.continuous && enabled && !immediate) {
      const now = v.master.context.currentTime;
      const target = recording ? Math.min(1, this.ambient * 3.2) : this.ambient;
      v.master.gain.cancelScheduledValues(now);
      v.master.gain.setValueAtTime(v.master.gain.value, now);
      v.master.gain.linearRampToValueAtTime(target, now + 0.8);
      return;
    }
    if (immediate) this.continuous = false;
    this.voice = null;
    window.clearTimeout(v.timer);
    const ctx = v.master.context;
    const now = ctx.currentTime;
    const fade = immediate ? 0.08 : 0.6;
    try {
      v.master.gain.cancelScheduledValues(now);
      v.master.gain.setValueAtTime(v.master.gain.value, now);
      v.master.gain.linearRampToValueAtTime(0, now + fade);
      [v.lfo, v.pulse, v.noise].forEach((n) => n?.stop(now + fade + 0.05));
    } catch {
      /* context already closed */
    }
    window.setTimeout(() => {
      try {
        v.master.disconnect();
      } catch {
        /* ignore */
      }
    }, (fade + 0.2) * 1000);
  }

  /** A short purr (e.g. when the cat wakes or sound is switched on). */
  burst(seconds = 1.6, level = 0.1): void {
    if (!enabled) return;
    const wasPlaying = this.playing;
    this.start(level);
    if (!wasPlaying || this.continuous) {
      window.clearTimeout(this.stopTimer);
      this.stopTimer = window.setTimeout(() => this.stop(), seconds * 1000);
    }
  }
}

/** The single purr voice shared by all cats on the page. */
export const purr = new PurrEngine();

// ------------------------------------------------ meow (one-shot)
/** "Meow" by Dcrosby, Wikimedia Commons, CC BY-SA 3.0 (see public/assets/audio/README.md). */
let meowLoad: Promise<AudioBuffer | null> | null = null;
function loadMeow(ctx: AudioContext): Promise<AudioBuffer | null> {
  // Same trick as the purr: an inlined data URL from a lazy chunk, so download managers can't swallow a .wav request.
  meowLoad ??= import(/* webpackChunkName: "meow" */ "../../public/assets/audio/meow.wav")
    .then((mod) => fetch(mod.default))
    .then((r) => r.arrayBuffer())
    .then((data) => ctx.decodeAudioData(data))
    .then((buf): AudioBuffer | null => buf)
    .catch(() => null);
  return meowLoad;
}

/** Warm the meow up early (e.g. on hover) so the click plays it without delay. */
export function preloadMeow(): void {
  const ctx = getContext();
  if (ctx) void loadMeow(ctx);
}

/** Play one meow. Silent if the recording can't load. The purr dips underneath it. */
export function playMeow(volume = 0.9): void {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state === "suspended") void ctx.resume();
  void loadMeow(ctx).then((buf) => {
    if (!buf) return;
    const now = ctx.currentTime;
    const g = ctx.createGain();
    g.gain.value = volume;
    g.connect(ctx.destination);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rand(0.96, 1.05); // a little different every time
    src.connect(g);
    src.start(now);
    src.onended = () => g.disconnect();
  });
}
