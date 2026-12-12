import React from "react";
import { FONT, STAMP } from "../core/brand";

// The red "세팅 완료" rubber stamp.
export const Stamp: React.FC<{ x: number; y: number; scale: number; rot: number; o?: number }> = ({ x, y, scale, rot, o = 0.92 }) => (
  <div
    style={{
      position: "absolute",
      left: x - 160,
      top: y - 66,
      width: 320,
      height: 132,
      border: `9px solid ${STAMP}`,
      borderRadius: 22,
      transform: `scale(${scale}) rotate(${rot}deg)`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: 66,
      letterSpacing: 4,
      color: STAMP,
      opacity: o,
      mixBlendMode: "multiply",
    }}
  >
    세팅 완료
  </div>
);
