import React from "react";
import { FONT, PAPER } from "../../core/brand";

export const PHONE_W = 430;
export const PHONE_H = 920;
const BEZEL = 12;
export const SCREEN_W = PHONE_W - BEZEL * 2;
export const SCREEN_H = PHONE_H - BEZEL * 2;

const BTN = "linear-gradient(90deg, #9EA3AD 0%, #E4E6EA 45%, #A7ABB4 100%)";

// x = horizontal center in frame px, y = top edge in frame px.
// rx/ry tilt the device in 3D (degrees); sheen 0..1 slides the glass reflection.
export const Phone: React.FC<{
  x: number;
  y: number;
  scale: number;
  rot?: number;
  rx?: number;
  ry?: number;
  sheen?: number;
  children: React.ReactNode;
}> = ({ x, y, scale, rot = 0, rx = 0, ry = 0, sheen = 0.5, children }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: PHONE_W,
      height: PHONE_H,
      transformOrigin: "50% 0%",
      transform: `translate(${x - PHONE_W / 2}px, ${y}px) perspective(2400px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${scale}) rotate(${rot}deg)`,
    }}
  >
    {/* layered shadow: wide ambient + tight contact */}
    <div
      style={{
        position: "absolute",
        inset: 18,
        borderRadius: 72,
        boxShadow:
          "0 70px 120px rgba(40, 52, 100, 0.22), 0 30px 50px rgba(40, 52, 100, 0.16), 0 8px 14px rgba(40, 52, 100, 0.12)",
      }}
    />
    {/* side buttons */}
    {[168, 238, 318].map((t, i) => (
      <div key={t} style={{ position: "absolute", left: -4, top: t, width: 6, height: i === 0 ? 34 : 64, borderRadius: 3, background: BTN }} />
    ))}
    <div style={{ position: "absolute", right: -4, top: 262, width: 6, height: 100, borderRadius: 3, background: BTN }} />
    {/* titanium body with a bright chamfer */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: 74,
        background:
          "linear-gradient(140deg, #F4F5F8 0%, #C3C7CF 18%, #EDEFF3 34%, #B4B8C1 52%, #E9EBEF 70%, #A9AEB8 86%, #D8DBE1 100%)",
        boxShadow:
          "inset 0 0 0 1px rgba(255,255,255,0.95), inset 0 0 0 2.5px rgba(96,101,113,0.5), inset 0 3px 4px rgba(255,255,255,0.7), inset 0 -3px 5px rgba(70,74,84,0.25)",
      }}
    />
    <div style={{ position: "absolute", inset: 3.5, borderRadius: 70.5, border: "1px solid rgba(255,255,255,0.55)" }} />
    {/* black glass border */}
    <div style={{ position: "absolute", inset: 6, borderRadius: 68, background: "#050608", boxShadow: "inset 0 0 0 1.5px #23262B" }} />
    <div
      style={{
        position: "absolute",
        left: BEZEL,
        top: BEZEL,
        width: SCREEN_W,
        height: SCREEN_H,
        borderRadius: 60,
        overflow: "hidden",
        background: PAPER,
        fontFamily: FONT,
        isolation: "isolate",
      }}
    >
      {children}
      {/* dynamic island */}
      <div style={{ position: "absolute", left: SCREEN_W / 2 - 62, top: 13, width: 124, height: 36, borderRadius: 18, background: "#000", zIndex: 60 }}>
        <div style={{ position: "absolute", right: 16, top: 12, width: 12, height: 12, borderRadius: 6, background: "radial-gradient(circle at 35% 35%, #2C3A5C, #07090F 70%)" }} />
      </div>
      {/* home indicator: inverts against whatever is underneath */}
      <div
        style={{
          position: "absolute",
          left: SCREEN_W / 2 - 70,
          bottom: 9,
          width: 140,
          height: 5,
          borderRadius: 3,
          background: "#fff",
          mixBlendMode: "difference",
          opacity: 0.9,
          zIndex: 61,
        }}
      />
      {/* glass reflection */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 62,
          pointerEvents: "none",
          background:
            "linear-gradient(118deg, rgba(255,255,255,0) 38%, rgba(255,255,255,0.13) 47%, rgba(255,255,255,0.04) 53%, rgba(255,255,255,0) 60%)",
          backgroundSize: "260% 100%",
          backgroundPosition: `${20 + 60 * sheen}% 0`,
        }}
      />
    </div>
  </div>
);
