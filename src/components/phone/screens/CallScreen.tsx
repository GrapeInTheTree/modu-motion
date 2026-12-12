import React from "react";
import { AbsoluteFill } from "remotion";
import { EASE, EASE_OUT, mix, pop, ramp } from "../../../core/motion";
import { FONT, INK, PICKLE_D } from "../../../core/brand";
import { AppIcon } from "../../AppIcon";
import { SCREEN_H } from "../Phone";
import { VOICE_TOP } from "./PickleChat";
import { Status, wave } from "../parts";

// Call screen. Grows out of the voice bubble (T5), collapses into the summary card (T6).
export const CALL_IN = 64; // frames after s4 when the call screen starts to open
export const CallScreen: React.FC<{ frame: number; s: number; collapse: number }> = ({ frame, s, collapse }) => {
  const f = frame - s;
  const open = ramp(f, CALL_IN, CALL_IN + 16, EASE);
  // clip: voice-bubble rect -> full screen -> summary card rect
  const from = { t: VOICE_TOP, r: 16, b: SCREEN_H - VOICE_TOP - 54, l: 150, rad: 22 };
  const full = { t: 0, r: 0, b: 0, l: 0, rad: 0 };
  const card = { t: 236, r: 16, b: SCREEN_H - 236 - 250, l: 16, rad: 24 };
  const a = collapse > 0 ? full : from;
  const b = collapse > 0 ? card : full;
  const k = collapse > 0 ? collapse : open;
  const clip = `inset(${mix(a.t, b.t, k)}px ${mix(a.r, b.r, k)}px ${mix(a.b, b.b, k)}px ${mix(a.l, b.l, k)}px round ${mix(a.rad, b.rad, k)}px)`;
  const secs = Math.max(0, Math.min(14, Math.floor((f - CALL_IN - 10) / 7)));
  const content = ramp(f, CALL_IN + 8, CALL_IN + 18, EASE_OUT) * (1 - ramp(collapse, 0, 0.45, EASE));
  const live = f < 186;
  return (
    <AbsoluteFill style={{ clipPath: clip }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #0F2417 0%, #0A140E 60%, #070B08 100%)", opacity: 1 - ramp(collapse, 0.35, 0.9, EASE) }} />
      <AbsoluteFill style={{ opacity: content, fontFamily: FONT, color: "#fff" }}>
        <Status time="10:20" dark />
        <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 14px 7px 8px", borderRadius: 20, background: "rgba(0,200,63,0.16)", border: "1px solid rgba(0,200,63,0.35)" }}>
            <AppIcon file="pickle" size={24} />
            <span style={{ fontSize: 15, fontWeight: 700, color: "#7CF0A0" }}>피클이 대신 통화 중</span>
          </div>
        </div>
        <div style={{ position: "absolute", top: 128, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ width: 92, height: 92, borderRadius: 46, background: "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 0 ${8 + 6 * Math.abs(Math.sin(f / 9))}px rgba(59,226,122,${live ? 0.1 : 0})` }}>
            <svg width="44" height="44" viewBox="0 0 24 24">
              <path d="M4 21V5.5L12 2l8 3.5V21M9 21v-5h6v5M8 8h2M14 8h2M8 12h2M14 12h2" stroke="#fff" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div style={{ marginTop: 14, fontSize: 30, fontWeight: 700, letterSpacing: -0.6 }}>관리사무소</div>
          <div style={{ marginTop: 6, fontSize: 19, fontWeight: 500, color: "rgba(255,255,255,0.55)", fontVariantNumeric: "tabular-nums" }}>{f < CALL_IN + 10 ? "연결 중…" : `00:${String(secs).padStart(2, "0")}`}</div>
        </div>
        <div style={{ position: "absolute", top: 318, left: 34, right: 34, height: 60, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {Array.from({ length: 28 }, (_, i) => (
            <div key={i} style={{ width: 5, height: live ? wave(i, frame, true) * 1.3 : 6, borderRadius: 3, background: "#3BE27A" }} />
          ))}
        </div>
        <div style={{ position: "absolute", top: 414, left: 18, right: 18, display: "flex", flexDirection: "column", gap: 10 }}>
          {f >= CALL_IN + 30 ? (
            <div style={{ alignSelf: "flex-end", maxWidth: "82%", padding: "12px 16px", borderRadius: 20, background: PICKLE_D, fontSize: 17, lineHeight: 1.4, fontWeight: 500, ...pop(frame, s + CALL_IN + 30) }}>302호 주차 등록 문의드려요.</div>
          ) : null}
          {f >= CALL_IN + 66 ? (
            <div style={pop(frame, s + CALL_IN + 66)}>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.45)", margin: "0 0 4px 6px" }}>관리사무소</div>
              <div style={{ maxWidth: "88%", padding: "12px 16px", borderRadius: 20, background: "rgba(255,255,255,0.12)", fontSize: 17, lineHeight: 1.4, fontWeight: 500 }}>세대당 1대고요, 방문 차량은 경비실에서 등록해요.</div>
            </div>
          ) : null}
        </div>
        <div style={{ position: "absolute", bottom: 60, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 46 }}>
          <div style={{ width: 70, height: 70, borderRadius: 35, background: "rgba(255,255,255,0.14)" }} />
          <div style={{ width: 70, height: 70, borderRadius: 35, background: "#F2453D", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${f >= 180 && f < 186 ? 0.9 : 1})` }}>
            <svg width="30" height="30" viewBox="0 0 24 24">
              <path d="M3 13c5-5 13-5 18 0l-2.5 2.5-3-1.5v-2.5a9 9 0 0 0-7 0V14l-3 1.5z" fill="#fff" />
            </svg>
          </div>
        </div>
      </AbsoluteFill>
      {/* summary card face, revealed as the call collapses */}
      <AbsoluteFill style={{ opacity: ramp(collapse, 0.55, 1, EASE_OUT), fontFamily: FONT }}>
        <div style={{ position: "absolute", top: 236, left: 16, right: 16, height: 250, borderRadius: 24, background: "#F3FBF5", boxShadow: "inset 0 0 0 1px rgba(22,168,71,0.18)", padding: "20px 20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 18, fontWeight: 800, color: INK }}>
            <AppIcon file="pickle" size={28} />
            통화 요약
          </div>
          <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 12, fontSize: 17 }}>
            {[
              ["302호 주차", "세대당 1대"],
              ["방문 차량", "경비실에서 등록"],
            ].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#8A8D94" }}>{k}</span>
                <span style={{ color: INK, fontWeight: 700 }}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid rgba(22,168,71,0.18)", fontSize: 14, color: "#5C9C70", fontWeight: 600 }}>관리사무소 · 통화 0:14</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
