// The motion vocabulary every video shares. Curves are defined here once and imported everywhere.
import { Easing, interpolate, spring } from "remotion";

// ---- Curves (defined once, imported everywhere) ----
export const EASE = Easing.bezier(0.83, 0, 0.17, 1); // thin-peak in-out: travel
export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1); // strong settle: entrances
export const EASE_IN = Easing.bezier(0.7, 0, 0.84, 0); // anticipation / exits
export const GLIDE = Easing.bezier(0.45, 0, 0.2, 1); // soft in-out: cursor glides, calm travel

export const FPS = 30;
export const sec = (s: number) => Math.round(s * FPS);

// 0..1 progress between two frames, clamped.
export const ramp = (
  frame: number,
  from: number,
  to: number,
  ease: (t: number) => number = EASE,
) =>
  interpolate(frame, [from, to], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// Keyframed value: [[frame, value], ...] with eased segments.
export const track = (
  frame: number,
  kfs: ReadonlyArray<readonly [number, number]>,
  ease: (t: number) => number = EASE,
) => {
  if (frame <= kfs[0][0]) return kfs[0][1];
  for (let i = 1; i < kfs.length; i++) {
    const [f1, v1] = kfs[i];
    const [f0, v0] = kfs[i - 1];
    if (frame <= f1) return mix(v0, v1, ramp(frame, f0, f1, ease));
  }
  return kfs[kfs.length - 1][1];
};

// Springs for physics moments.
export const SPRING = {
  snap: { damping: 20, stiffness: 260, mass: 0.6 },
  pop: { damping: 12, stiffness: 220, mass: 0.7 },
  smooth: { damping: 24, stiffness: 120, mass: 1 },
  soft: { damping: 17, stiffness: 120, mass: 0.9 }, // gentle arrival with a whisper of overshoot
} as const;

export const springAt = (
  frame: number,
  at: number,
  config: (typeof SPRING)[keyof typeof SPRING] = SPRING.smooth,
) => spring({ frame: frame - at, fps: FPS, config });

// Frame-based idle life (deterministic).
export const bob = (frame: number, period: number, amp: number, phase = 0) =>
  Math.sin((frame / period) * Math.PI * 2 + phase) * amp;

// Small "pop in" for UI chips and bubbles: rises 16px and settles from 96% scale. Returns a style object.
export const pop = (frame: number, at: number) => {
  const p = ramp(frame, at, at + 11, EASE_OUT);
  return { opacity: p, transform: `translateY(${(1 - p) * 16}px) scale(${mix(0.96, 1, p)})` };
};
