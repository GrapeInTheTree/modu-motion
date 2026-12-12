import React from "react";
import { SPRING, mix, springAt } from "../../core/motion";
import { FONT, INK, PICKLE_D } from "../../core/brand";
import { AppIcon } from "../AppIcon";

// Small pieces shared by the phone screens.
export const Status: React.FC<{ time: string; dark?: boolean }> = ({ time, dark }) => (
  <div style={{ position: "absolute", top: 20, left: 34, right: 30, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: FONT, fontSize: 16, fontWeight: 700, color: dark ? "#fff" : "#111", zIndex: 5 }}>
    <span>{time}</span>
    <svg width="68" height="14" viewBox="0 0 68 14">
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * 5} y={10 - i * 3} width="3.4" height={4 + i * 3} rx="1" fill={dark ? "#fff" : "#111"} />
      ))}
      <rect x="44" y="2" width="21" height="10" rx="3" stroke={dark ? "#fff" : "#111"} strokeWidth="1.4" fill="none" />
      <rect x="46" y="4" width="15" height="6" rx="1.5" fill={dark ? "#fff" : "#111"} />
    </svg>
  </div>
);

export const Bubble: React.FC<{ side: "l" | "r"; children: React.ReactNode; bg?: string; color?: string }> = ({ side, children, bg, color }) => (
  <div style={{ display: "flex", justifyContent: side === "r" ? "flex-end" : "flex-start" }}>
    <div style={{ maxWidth: "86%", padding: "12px 16px", borderRadius: 21, background: bg ?? (side === "r" ? PICKLE_D : "#F1F2F4"), color: color ?? (side === "r" ? "#fff" : INK), fontSize: 17, lineHeight: 1.45, fontWeight: 500 }}>{children}</div>
  </div>
);

export const Typing: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ display: "flex" }}>
    <div style={{ background: "#F1F2F4", borderRadius: 20, padding: "14px 16px", display: "flex", gap: 6 }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: 8, height: 8, borderRadius: 4, background: "#A4A6AD", transform: `translateY(${Math.sin(frame / 3.2 - i * 0.9) * 2.5}px)` }} />
      ))}
    </div>
  </div>
);

export const AppHeader: React.FC<{ file: string; name: string }> = ({ file, name }) => (
  <div style={{ position: "absolute", top: 58, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, fontFamily: FONT }}>
    <AppIcon file={file} size={50} />
    <div style={{ fontSize: 15, fontWeight: 700, color: INK }}>{name}</div>
  </div>
);

// waveform heights (deterministic), animated by frame
export const wave = (i: number, frame: number, live: boolean) => {
  const base = 8 + Math.abs(Math.sin(i * 1.7) * 22 + Math.sin(i * 0.6) * 10);
  return live ? base * (0.55 + 0.45 * Math.abs(Math.sin(frame / 3.1 + i * 0.8))) : base;
};

export const Note: React.FC<{ frame: number; at: number; file: string; app: string; title: string; body: string; children?: React.ReactNode }> = ({ frame, at, file, app, title, body, children }) => {
  if (frame < at - 1) return null;
  const p = springAt(frame, at, SPRING.snap);
  return (
    <div style={{ opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * -30}px) scale(${mix(0.94, 1, Math.min(p, 1))})`, borderRadius: 22, background: "rgba(245,245,250,0.86)", padding: "12px 14px", fontFamily: FONT, boxShadow: "0 8px 20px rgba(0,0,0,0.18)" }}>
      <div style={{ display: "flex", gap: 11 }}>
        <AppIcon file={file} size={38} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, color: "#6B6E76" }}>
            <span>{app}</span>
            <span>지금</span>
          </div>
          <div style={{ fontSize: 15.5, fontWeight: 700, color: INK, marginTop: 2 }}>{title}</div>
          <div style={{ fontSize: 14, color: "#3A3C42", marginTop: 1, lineHeight: 1.35 }}>{body}</div>
        </div>
      </div>
      {children}
    </div>
  );
};
