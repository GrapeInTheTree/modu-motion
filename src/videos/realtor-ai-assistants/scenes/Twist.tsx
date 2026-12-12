import React from "react";
import { AbsoluteFill } from "remotion";
import { EASE, EASE_IN, EASE_OUT, GLIDE, SPRING, mix, ramp, springAt } from "../../../core/motion";
import { FONT, INK, MUSE, PICKLE, STAMP } from "../../../core/brand";
import { AppIcon } from "../../../components/AppIcon";
import { T } from "../timeline";
import { Hurdles } from "./Hurdles";
import { ExpertCursor } from "./ExpertCursor";

// S7: "근데 이 둘, 세팅은 직접 하셔야 해요" → the hurdles → "모두의AI 전문가가 옆에서 같이": the expert switches every app on.
const Syl: React.FC<{ text: string; f: number; at: number; step?: number; color?: string }> = ({ text, f, at, step = 2, color }) => (
  <>
    {Array.from(text).map((ch, i) => {
      const p = ramp(f, at + i * step, at + i * step + 13, EASE_OUT);
      return (
        <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingBottom: "0.14em", marginBottom: "-0.14em", color }}>
          <span style={{ display: "inline-block", whiteSpace: "pre", transform: `translateY(${(1 - p) * 135}%)` }}>{ch}</span>
        </span>
      );
    })}
  </>
);

const Toggle: React.FC<{ on: number }> = ({ on }) => (
  <div style={{ width: 92, height: 54, borderRadius: 27, background: on > 0.5 ? "#34C759" : "#E3E5E9", position: "relative", transition: "none" }}>
    <div style={{ position: "absolute", top: 4, left: mix(4, 42, on), width: 46, height: 46, borderRadius: 23, background: "#fff", boxShadow: "0 3px 8px rgba(0,0,0,0.18)" }} />
  </div>
);

const ROWS = [
  { icon: "hometax", name: "홈택스" },
  { icon: "naver", name: "네이버 부동산" },
  { icon: "kakao", name: "카카오톡" },
  { icon: "gcal", name: "Google 캘린더" },
];
const PANEL = { top: 760, left: 130, w: 820, h: 560 };

export const Twist: React.FC<{ f: number }> = ({ f }) => {
  const t = T.s7;
  const SZ = 132;
  const part1Out = ramp(f, T.swA - 2, T.swA + 10, EASE_IN); // part-1 type leaves upward
  const slam = springAt(f, T.c2, SPRING.snap);
  // panel
  const panelIn = ramp(f, T.swA + 8, T.swA + 26, EASE_OUT);
  const toggles = T.tg;
  const onP = ramp(f, T.on, T.on + 10, EASE_OUT);
  const exitPanel = ramp(f, T.s8 - 10, T.s8 + 2, EASE_IN);
  const iconsUp = ramp(f, T.s8 - 10, T.s8 + 1, EASE_IN);
  // icons travel from the grey row into the panel header
  const dock = ramp(f, T.swA + 6, T.swA + 26, EASE);
  const fill = ramp(f, T.swC - 2, T.swC + 14, EASE);
  return (
    <AbsoluteFill style={{ fontFamily: FONT, fontWeight: 800, color: INK, textAlign: "center" }}>
      {/* ---- part 1 ---- */}
      {part1Out < 1 ? (
        <>
          <div style={{ position: "absolute", top: 380, left: 0, right: 0, height: 200, paddingTop: 40, overflow: "hidden", fontSize: 100, lineHeight: 1.08, letterSpacing: -3.5, color: "rgba(20,20,20,0.42)" }}>
            <div style={{ transform: `translateY(${-part1Out * 140}%)` }}>
              <Syl text="근데 이 둘," f={f} at={t + 6} />
            </div>
          </div>
          <div style={{ position: "absolute", top: 800, left: 0, right: 0, height: 210, paddingTop: 60, overflow: "hidden", fontSize: SZ, lineHeight: 1.08, letterSpacing: -SZ * 0.03 }}>
            <div style={{ transform: `translateY(${-ramp(f, T.swA, T.swA + 12, EASE_IN) * 160}%)` }}>
              <Syl text="세팅은 " f={f} at={T.c1} />
              {f >= T.c2 - 1 ? (
                <span style={{ display: "inline-block", color: STAMP, transform: `scale(${mix(1.3, 1, Math.min(slam, 1.03))})`, transformOrigin: "50% 75%", opacity: Math.min(1, slam * 3) }}>직접</span>
              ) : null}
            </div>
          </div>
          <div style={{ position: "absolute", top: 1010, left: 0, right: 0, height: 200, overflow: "hidden", fontSize: SZ, lineHeight: 1.08, letterSpacing: -SZ * 0.03 }}>
            <div style={{ transform: `translateY(${-ramp(f, T.swA + 2, T.swA + 14, EASE_IN) * 160}%)` }}>
              <Syl text="하셔야 해요." f={f} at={T.c3} />
            </div>
          </div>
        </>
      ) : null}

      {/* ---- part 2: headline ---- */}
      {f >= T.swA + 2 && exitPanel < 1 ? (
        <div style={{ position: "absolute", top: 236, left: 0, right: 0, lineHeight: 1.08 }}>
          <div style={{ overflow: "hidden", height: 92, paddingTop: 8, fontSize: 72, letterSpacing: -2.4 }}>
            <div style={{ transform: `translateY(${(1 - ramp(f, T.x[0] - 2, T.x[0] + 12, EASE_OUT)) * 120 + exitPanel * 120}%)` }}>
              <span style={{ color: "rgba(20,20,20,0.42)" }}>모두의AI </span>전문가가
            </div>
          </div>
          <div style={{ overflow: "hidden", height: 110, fontSize: 92, letterSpacing: -3, color: "rgba(20,20,20,0.42)" }}>
            <div style={{ transform: `translateY(${(1 - ramp(f, T.x[1] - 2, T.x[1] + 12, EASE_OUT)) * 115 + exitPanel * 120}%)` }}>하나부터 열까지,</div>
          </div>
          <div style={{ overflow: "hidden", height: 170, paddingTop: 6, fontSize: 140, letterSpacing: -5 }}>
            <div style={{ transform: `translateY(${(1 - ramp(f, T.x[2] - 2, T.x[2] + 12, EASE_OUT)) * 115 + exitPanel * 120}%)` }}>
              옆에서{" "}
              <span
                style={{
                  WebkitTextStroke: `3px ${INK}`,
                  color: "transparent",
                  backgroundImage: `linear-gradient(90deg, ${PICKLE} 0%, ${MUSE} 100%)`,
                  backgroundRepeat: "no-repeat",
                  backgroundSize: `${fill * 100}% 100%`,
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                }}
              >
                같이
              </span>
            </div>
          </div>
        </div>
      ) : null}

      {/* ---- part 2: setup panel ---- */}
      {f >= T.swA + 8 && exitPanel < 1 ? (
        <div style={{ position: "absolute", left: PANEL.left, top: PANEL.top, width: PANEL.w, height: PANEL.h, borderRadius: 44, background: "#fff", boxShadow: "0 40px 90px rgba(24,32,56,0.14), 0 8px 20px rgba(24,32,56,0.08), inset 0 0 0 1px rgba(16,24,40,0.06)", transform: `translateY(${(1 - panelIn) * 90 + exitPanel * 1300}px) scale(${mix(0.96, 1, panelIn)})`, opacity: Math.min(1, panelIn * 1.8), textAlign: "left" }}>
          {ROWS.map((r, i) => {
            const at = T.swA + 16 + i * 3;
            const p = ramp(f, at, at + 12, EASE_OUT);
            const on = ramp(f, toggles[i] - 1, toggles[i] + 9, GLIDE);
            return (
              <div key={r.name} style={{ position: "absolute", left: 40, right: 40, top: 172 + i * 92, height: 84, display: "flex", alignItems: "center", gap: 22, borderTop: i ? "1px solid #EEF0F3" : "none", opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
                <AppIcon file={r.icon} size={58} />
                <div style={{ flex: 1, fontSize: 36, fontWeight: 700, color: INK, letterSpacing: -0.8 }}>{r.name}</div>
                <div style={{ fontSize: 26, fontWeight: 700, color: "#34C759", opacity: ramp(f, toggles[i] + 4, toggles[i] + 10, EASE_OUT), marginRight: 4 }}>연결됨</div>
                <Toggle on={on} />
              </div>
            );
          })}
        </div>
      ) : null}

      {/* ---- part 1b: what "직접" actually means ---- */}
      <Hurdles f={f} ats={T.dz} out={T.swA - 4} />

      {/* ---- part 2: the expert's cursor flips the switches ---- */}
      <ExpertCursor f={f} enter={Math.max(T.x[0], T.swA + 18)} clicks={toggles} out={T.s8 - 10} />

      {/* ---- the two apps: grey in part 1, docked + switched on in part 2 ---- */}
      {(["pickle", "muse"] as const).map((file, i) => {
        const at = t + 14 + i * 5;
        if (f < at || iconsUp >= 1) return null;
        const p = springAt(f, at, SPRING.pop);
        const x0 = 540 + (i === 0 ? -112 : 112);
        const y0 = 686;
        const x1 = 540 + (i === 0 ? -68 : 68);
        const y1 = PANEL.top + 92 + (1 - panelIn) * 90 + exitPanel * 1300;
        const size = mix(180, 112, dock);
        const x = mix(x0, x1, dock) + (i === 0 ? -180 : 180) * iconsUp;
        const y = mix(y0, y1, dock) - iconsUp * 1300;
        const col = i === 0 ? "rgba(0,200,63,0.40)" : "rgba(0,112,240,0.36)";
        return (
          <div key={file} style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, zIndex: 50, transform: `translateY(${(1 - Math.min(p, 1)) * 40}px) scale(${mix(0.92, 1, Math.min(p, 1)) * (1 + 0.1 * Math.sin(Math.min(1, onP) * Math.PI))})`, opacity: Math.min(1, p * 1.6) }}>
            {onP > 0 ? <div style={{ position: "absolute", inset: -size * 0.3, borderRadius: size * 2, background: `radial-gradient(closest-side, ${col}, rgba(255,255,255,0))`, opacity: onP * (1 - 0.6 * ramp(f, T.on + 10, T.on + 36, EASE)) }} /> : null}
            <div style={{ filter: `grayscale(${1 - onP})`, opacity: mix(0.42, 1, onP), borderRadius: size * 0.24, boxShadow: onP > 0.5 ? "0 14px 30px rgba(24,32,56,0.18)" : "none" }}>
              <AppIcon file={file} size={size} />
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
