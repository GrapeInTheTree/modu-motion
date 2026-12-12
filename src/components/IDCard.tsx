import React from "react";
import { SPRING, bob, mix, springAt } from "../core/motion";
import { FONT, INK } from "../core/brand";
import { AppIcon } from "./AppIcon";

// 사원증 — the ID card each AI assistant wears.
// Hangs from a lanyard whose top is off-screen; swings about the lanyard top (pendulum pivot).
export const IDCard: React.FC<{
  file: string;
  name: string;
  role: string;
  color: string;
  w: number;
  x: number; // card centre x
  y: number; // card top y
  rot?: number;
  lanyard: number;
  rotY?: number;
  roleStamp?: number; // 0..1 stamp-in progress of the role line
  reel?: number; // 0..1 lanyard reels up out of frame
}> = ({ file, name, role, color, w, x, y, rot = 0, lanyard, rotY = 0, roleStamp = 1, reel = 0 }) => {
  const h = w * 1.5;
  const st = Math.min(roleStamp, 1.15);
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y,
        width: w,
        height: h,
        transformOrigin: `${w / 2}px ${-lanyard}px`,
        transform: `rotate(${rot}deg)`,
      }}
    >
      <div style={{ position: "absolute", left: w / 2 - w * 0.17, top: -lanyard, width: w * 0.05, height: lanyard + 20, background: "#1F2A44", transform: `translateY(${-reel * (lanyard + 40)}px) rotate(-6deg)`, transformOrigin: "50% 100%", borderRadius: 4 }} />
      <div style={{ position: "absolute", left: w / 2 + w * 0.12, top: -lanyard, width: w * 0.05, height: lanyard + 20, background: "#1F2A44", transform: `translateY(${-reel * (lanyard + 40)}px) rotate(6deg)`, transformOrigin: "50% 100%", borderRadius: 4 }} />
      <div style={{ position: "absolute", inset: 0, transform: `perspective(1800px) rotateY(${rotY}deg)`, backfaceVisibility: "hidden" }}>
        <div style={{ position: "absolute", left: w / 2 - w * 0.08, top: -w * 0.06, width: w * 0.16, height: w * 0.1, borderRadius: w * 0.025, background: "linear-gradient(180deg,#D9DCE2,#A9AEB8)", boxShadow: "0 2px 4px rgba(0,0,0,0.25)" }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: w * 0.07,
            background: "#FFFFFF",
            boxShadow: "0 40px 80px rgba(24,32,56,0.16), 0 8px 18px rgba(24,32,56,0.10), inset 0 0 0 1px rgba(16,24,40,0.07)",
            overflow: "hidden",
          }}
        >
          <div style={{ height: w * 0.2, background: color }} />
          <div style={{ position: "absolute", top: w * 0.2 + w * 0.04, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ width: w * 0.12, height: w * 0.028, borderRadius: w, background: "rgba(0,0,0,0.12)" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "center", marginTop: w * 0.12 }}>
            <AppIcon file={file} size={w * 0.46} />
          </div>
          <div style={{ textAlign: "center", marginTop: w * 0.07, fontFamily: FONT, fontWeight: 800, fontSize: w * 0.2, letterSpacing: -w * 0.006, color: INK, lineHeight: 1 }}>{name}</div>
          <div
            style={{
              textAlign: "center",
              marginTop: w * 0.04,
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: w * 0.075,
              color: "rgba(20,20,20,0.55)",
              opacity: Math.min(1, roleStamp * 2),
              transform: `scale(${mix(1.5, 1, Math.min(st, 1))})`,
            }}
          >
            {role}
          </div>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.4) 42%, rgba(255,255,255,0) 52%)" }} />
        </div>
      </div>
    </div>
  );
};

// pendulum: drop on the lanyard (spring), then a decaying swing about the rest angle
export const hang = (frame: number, at: number, rest: number, amp = 7) => {
  const s = springAt(frame, at, SPRING.pop);
  const t = Math.max(0, frame - at - 6);
  const swing = frame >= at + 6 ? amp * Math.sin(t / 4.2) * Math.exp(-t / 16) : 0;
  return { dy: (1 - s) * -1300, rot: rest + swing + bob(frame, 110, 0.5), landed: s };
};
