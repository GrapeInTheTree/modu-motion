import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT, PICKLE_D } from "../../../core/brand";
import { pop } from "../../../core/motion";
import { AppHeader, Bubble, Status, Typing, wave } from "../parts";

// 피클 chat: the user's voice note arrives, 피클 replies and starts the call.
export const VOICE_TOP = 150; // voice bubble top inside screen
export const PickleChat: React.FC<{ frame: number; s: number }> = ({ frame, s }) => {
  const f = frame;
  const vb = pop(f, s + 18);
  return (
    <AbsoluteFill style={{ background: "#fff", fontFamily: FONT }}>
      <Status time="10:20" />
      <AppHeader file="pickle" name="피클" />
      <div style={{ position: "absolute", top: VOICE_TOP, left: 16, right: 16, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", justifyContent: "flex-end", ...vb }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", borderRadius: 22, background: PICKLE_D, color: "#fff" }}>
            <svg width="14" height="16" viewBox="0 0 14 16">
              <path d="M2 1.5v13l11-6.5z" fill="#fff" />
            </svg>
            <div style={{ display: "flex", alignItems: "center", gap: 3, height: 30 }}>
              {Array.from({ length: 22 }, (_, i) => (
                <div key={i} style={{ width: 3.5, height: wave(i, f, f < s + 40) * 0.8, borderRadius: 2, background: "rgba(255,255,255,0.92)" }} />
              ))}
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, opacity: 0.85 }}>0:03</span>
          </div>
        </div>
        <div style={{ alignSelf: "flex-end", maxWidth: "80%", fontSize: 14.5, lineHeight: 1.45, color: "#8A8D94", textAlign: "right", ...pop(f, s + 30) }}>“관리사무소에 302호 주차 되는지 물어봐 줘”</div>
        {f >= s + 40 && f < s + 50 ? <Typing frame={f} /> : null}
        {f >= s + 50 ? <div style={pop(f, s + 50)}><Bubble side="l">전화해 볼게요.</Bubble></div> : null}
      </div>
    </AbsoluteFill>
  );
};
