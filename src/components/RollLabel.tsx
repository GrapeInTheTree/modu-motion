import React from "react";
import { EASE_IN, EASE_OUT, ramp } from "../core/motion";
import { FONT, GREY } from "../core/brand";

// Small time/place label whose text rolls vertically when it changes.
export const RollLabel: React.FC<{ frame: number; items: Array<{ at: number; text: string }>; top: number; out: number }> = ({ frame, items, top, out }) => {
  if (frame < items[0].at - 1) return null;
  const o = ramp(frame, out, out + 8, EASE_IN);
  if (o >= 1) return null;
  let k = 0;
  items.forEach((it, i) => {
    if (frame >= it.at) k = i;
  });
  const enter = ramp(frame, items[k].at, items[k].at + 12, EASE_OUT);
  const prev = k > 0 ? items[k - 1].text : null;
  return (
    <div style={{ position: "absolute", top, left: 96, height: 40, overflow: "hidden", fontFamily: FONT, fontWeight: 600, fontSize: 30, letterSpacing: -0.5, color: GREY, opacity: 1 - o }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, transform: `translateY(${(1 - enter) * 40}px)`, opacity: k === 0 ? enter : 1 }}>
        <div style={{ width: 10, height: 10, borderRadius: 5, background: GREY }} />
        <span style={{ fontVariantNumeric: "tabular-nums" }}>{items[k].text}</span>
      </div>
      {prev && enter < 1 ? (
        <div style={{ position: "absolute", top: 0, display: "flex", alignItems: "center", gap: 12, transform: `translateY(${-enter * 40}px)` }}>
          <div style={{ width: 10, height: 10, borderRadius: 5, background: GREY }} />
          <span>{prev}</span>
        </div>
      ) : null}
    </div>
  );
};
