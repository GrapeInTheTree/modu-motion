import React from "react";

// Soft radial bloom used as stage lighting behind the action.
export const Glow: React.FC<{ color: string; o: number; x: number; y: number; r: number }> = ({ color, o, x, y, r }) =>
  o <= 0.001 ? null : (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, opacity: o, background: `radial-gradient(closest-side, ${color}, rgba(255,255,255,0))` }} />
  );
