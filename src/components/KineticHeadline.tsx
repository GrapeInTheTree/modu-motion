import React from "react";
import { EASE, EASE_IN, EASE_OUT, ramp } from "../core/motion";
import { FONT, INK } from "../core/brand";

// Headline that rises line by line out of a mask. A segment with mode "fill" is set in ink first,
// then its colour (or gradient) sweeps through it left to right as the line settles.
export type HSeg = { t: string; c?: string; mode?: "fill"; fill?: string };
// colour fill: the word is set in ink, then its colour sweeps through it left to right
const Accent: React.FC<{ s: HSeg; p: number }> = ({ s, p }) => {
  const fill = s.fill ?? s.c ?? INK;
  const grad = fill.startsWith("linear-gradient");
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <span style={{ color: INK }}>{s.t}</span>
      <span
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          whiteSpace: "pre",
          clipPath: `inset(-20% ${(1 - p) * 100}% -20% -2%)`,
          ...(grad ? { backgroundImage: fill, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" } : { color: fill }),
        }}
      >
        {s.t}
      </span>
    </span>
  );
};
export const KineticHeadline: React.FC<{ frame: number; at: number; out?: number; lines: HSeg[][]; top: number; size: number; lineAts?: number[]; align?: "left" | "center" }> = ({ frame, at, out, lines, top, size, lineAts, align = "left" }) => {
  if (frame < at - 1) return null;
  const o = out !== undefined ? ramp(frame, out, out + 9, EASE_IN) : 0;
  if (o >= 1) return null;
  return (
    <div style={{ position: "absolute", top, left: 92, right: 92, textAlign: align, fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.08, letterSpacing: -size * 0.035, color: INK }}>
      {lines.map((l, i) => {
        const la = lineAts?.[i] ?? at + i * 5;
        const p = ramp(frame, la, la + 14, EASE_OUT);
        return (
          <div key={i} style={{ overflow: "hidden", padding: `${size * 0.1}px ${size * 0.3}px ${size * 0.18}px`, margin: `${-size * 0.1}px ${-size * 0.3}px ${-size * 0.18}px` }}>
            <div style={{ transform: `translateY(${(1 - p) * 145 - o * 145}%)` }}>
              {l.map((s, j) => (s.mode ? <Accent key={j} s={s} p={ramp(frame, la + 9, la + 23, EASE)} /> : <span key={j} style={{ color: s.c ?? INK }}>{s.t}</span>))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
