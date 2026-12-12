import React from "react";
import { EASE_IN, EASE_OUT, GLIDE, SPRING, mix, ramp, springAt } from "../../../core/motion";
import { FONT, INK, MUSE, PICKLE_D } from "../../../core/brand";
import { Img, staticFile } from "remotion";

// S7 part 2: the expert's live cursor (with their face, like a shared doc) walks onto the panel and flips each switch.
const toggleAt = (i: number) => ({ x: 852, y: 980 + i * 92 });
export const ExpertCursor: React.FC<{ f: number; enter: number; clicks: number[]; out: number }> = ({ f, enter, clicks, out }) => {
  if (f < enter) return null;
  const rest = { x: 700, y: 1400 };
  const keys: { t: number; x: number; y: number }[] = [
    { t: enter, x: 1010, y: 1760 },
    { t: enter + 26, x: rest.x, y: rest.y },
    ...clicks.flatMap((c, i) => [
      { t: c - 3, x: toggleAt(i).x, y: toggleAt(i).y },
      { t: c + 3, x: toggleAt(i).x, y: toggleAt(i).y },
    ]),
    { t: clicks[clicks.length - 1] + 30, x: rest.x + 40, y: rest.y + 10 },
  ];
  let x = keys[0].x;
  let y = keys[0].y;
  for (let k = 1; k < keys.length; k++) {
    const a = keys[k - 1];
    const b = keys[k];
    if (f >= a.t) {
      const q = ramp(f, a.t, Math.max(a.t + 1, b.t), GLIDE);
      x = mix(a.x, b.x, q);
      y = mix(a.y, b.y, q) - Math.sin(q * Math.PI) * Math.min(18, Math.abs(b.y - a.y) * 0.15); // gentle arc
    }
  }
  x += Math.sin(f / 23) * 2.5; // a living hand never sits perfectly still
  y += Math.cos(f / 29) * 2;
  const press = Math.max(...clicks.map((c) => Math.sin(Math.PI * ramp(f, c - 2, c + 6, GLIDE))));
  const p = springAt(f, enter, SPRING.smooth);
  const o = ramp(f, out, out + 14, EASE_IN);
  return (
    <>
      {clicks.map((c, i) =>
        f >= c && f < c + 20 ? (
          <div key={i} style={{ position: "absolute", left: toggleAt(i).x - 50, top: toggleAt(i).y - 50 - 6, width: 100, height: 100, borderRadius: 50, border: `4px solid ${MUSE}`, opacity: 0.8 * (1 - ramp(f, c, c + 20, EASE_OUT)), transform: `scale(${mix(0.5, 1.25, ramp(f, c, c + 20, EASE_OUT))})`, zIndex: 60 }} />
        ) : null,
      )}
      <div style={{ position: "absolute", left: x, top: y + o * 600, zIndex: 70, opacity: Math.min(1, p * 2) * (1 - o), transform: `scale(${mix(0.9, 1, Math.min(p, 1)) * (1 - 0.1 * press)})`, transformOrigin: "0 0" }}>
        <svg width={56} height={64} viewBox="0 0 28 32" style={{ filter: "drop-shadow(0 6px 10px rgba(24,32,56,0.28))" }}>
          <path d="M2 2 L2 26 L8.5 20 L13 30 L17.5 28 L13 18.5 L22 18.5 Z" fill={INK} stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
        </svg>
        <div style={{ position: "absolute", right: 104, top: 48, display: "flex", alignItems: "center", gap: 12, padding: "8px 22px 8px 8px", borderRadius: 40, background: `linear-gradient(90deg, ${PICKLE_D}, ${MUSE})`, boxShadow: "0 10px 24px rgba(24,32,56,0.22)", whiteSpace: "nowrap" }}>
          <Img src={staticFile("people/instructor-face.png")} style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: "#fff", objectFit: "cover", objectPosition: "50% 40%", border: "3px solid #fff", boxSizing: "border-box", display: "block" }} />
          <div style={{ fontFamily: FONT, fontSize: 28, fontWeight: 800, color: "#fff", letterSpacing: -0.5 }}>모두의AI 전문가</div>
        </div>
      </div>
    </>
  );
};
