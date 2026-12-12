import React from "react";
import { mix } from "../../../core/motion";
import { FONT } from "../../../core/brand";

// Tiles shared by the task feed, the skill cards and the setup hurdles.

export type Glyph = "msg" | "call" | "mail";

// Messages / phone / mail glyph on a gradient tile, for tasks that have no app icon of their own.
export const GlyphTile: React.FC<{ g: Glyph; size: number }> = ({ g, size }) => {
  const bg = g === "mail" ? "linear-gradient(180deg,#4FA3FF,#1868F0)" : "linear-gradient(180deg,#5EE36F,#1FB33E)";
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.24, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24">
        {g === "msg" ? <path d="M12 4C6.8 4 3 7.2 3 11.2c0 2.3 1.3 4.3 3.3 5.6L5.6 20l3.6-2c.9.2 1.8.3 2.8.3 5.2 0 9-3.2 9-7.1S17.2 4 12 4z" fill="#fff" /> : null}
        {g === "call" ? <path d="M6.6 3.8l2.6-.6 1.6 4-1.9 1.4a11 11 0 0 0 5.5 5.5l1.4-1.9 4 1.6-.6 2.6c-.2.9-1 1.6-2 1.6C10.4 18 6 13.6 5 6.8c0-1 .7-1.8 1.6-2z" fill="#fff" /> : null}
        {g === "mail" ? (
          <>
            <rect x="3" y="5.5" width="18" height="13" rx="2.5" fill="#fff" />
            <path d="M4 7l8 6 8-6" stroke="#1868F0" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : null}
      </svg>
    </div>
  );
};

// The white card every tile sits on.
export const tileShell = (w: number, h: number): React.CSSProperties => ({ position: "absolute", width: w, height: h, borderRadius: 32, background: "#fff", boxShadow: "0 20px 44px rgba(24,32,56,0.12), 0 2px 6px rgba(24,32,56,0.06), inset 0 0 0 1px rgba(16,24,40,0.06)", fontFamily: FONT, display: "flex", alignItems: "center", gap: 20, padding: "0 26px", boxSizing: "border-box" });

// Round check badge pinned to a tile's corner; the tick draws itself in as p goes 0→1.
export const Check: React.FC<{ p: number; color: string }> = ({ p, color }) => (
  <div style={{ position: "absolute", right: -12, top: -12, width: 44, height: 44, borderRadius: 22, background: color, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 14px rgba(24,32,56,0.18)", transform: `scale(${mix(0.6, 1, Math.min(p, 1.08))})`, opacity: Math.min(1, p * 2) }}>
    <svg width={24} height={24} viewBox="0 0 24 24">
      <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, p)} />
    </svg>
  </div>
);
