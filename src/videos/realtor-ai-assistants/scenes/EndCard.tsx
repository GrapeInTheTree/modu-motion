import { IDCard, hang } from "../../../components/IDCard";
import { Stamp } from "../../../components/Stamp";
import React from "react";
import { AbsoluteFill } from "remotion";
import { EASE, EASE_OUT, SPRING, bob, mix, pop, ramp, springAt } from "../../../core/motion";
import { FONT, INK, MUSE, PICKLE } from "../../../core/brand";
import { T } from "../timeline";

// S8: the stamp lands on the two ID cards, brand + CTA.
export const EndCard: React.FC<{ f: number }> = ({ f }) => {
  const stampHit = springAt(f, T.s8, SPRING.snap);
  const stampTravel = ramp(f, T.s8 + 18, T.s8 + 44, EASE);
  const ink = ramp(f, T.s8 + 1, T.s8 + 16, EASE_OUT) * (1 - ramp(f, T.s8 + 14, T.s8 + 32, EASE));
  const endShake = f >= T.s8 + 2 && f < T.s8 + 10 ? Math.sin((f - T.s8 - 2) * 2.7) * 4 * Math.exp(-(f - T.s8 - 2) / 3) : 0;

  return (
        <AbsoluteFill style={{ transform: `translate(${endShake}px, ${endShake * 0.6}px)` }}>
          <div style={{ position: "absolute", left: 540 - 900, top: 686 - 900, width: 1800, height: 1800, borderRadius: 900, background: `radial-gradient(closest-side, rgba(216,56,46,${0.09 * ink}), rgba(216,56,46,0))`, transform: `scale(${mix(0.2, 1, ramp(f, T.s8, T.s8 + 18, EASE_OUT))})` }} />
          {(() => {
            const a = hang(f, T.s8 + 16, -3, 5);
            const b = hang(f, T.s8 + 24, 3, 5);
            return (
              <>
                <IDCard file="pickle" name="피클" role="전화 · 문자" color={PICKLE} x={360} y={290 + a.dy} rot={a.rot} w={300} lanyard={300} />
                <IDCard file="muse" name="뮤즈" role="메일 · 일정 · 세금" color={MUSE} x={720} y={290 + b.dy} rot={b.rot} w={300} lanyard={300} />
              </>
            );
          })()}
          <Stamp x={540} y={mix(686, 721, stampTravel)} scale={mix(1.7, 1, Math.min(stampHit, 1.05)) * mix(1.2, 1, stampTravel)} rot={mix(-5, -8, stampTravel)} o={0.92 * Math.min(1, stampHit * 2)} />
          <div style={{ position: "absolute", top: 880, left: 0, right: 0, textAlign: "center", fontFamily: FONT, color: INK }}>
            <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: -3, lineHeight: 1.08 }}>
              {["모두의AI스쿨", "공인중개사반"].map((tx, i) => {
                const at = T.e1 + i * 5;
                const p = ramp(f, at, at + 14, EASE_OUT);
                return (
                  <div key={tx} style={{ overflow: "hidden", paddingBottom: 10, marginBottom: -10 }}>
                    <div style={{ transform: `translateY(${(1 - p) * 110}%)` }}>{tx}</div>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 24, fontSize: 34, fontWeight: 600, color: "rgba(20,20,20,0.6)", ...pop(f, T.e1 + 18) }}>3시간씩 두 번 · 전문가가 옆에서 같이 세팅</div>
            <div style={{ marginTop: 40, display: "inline-flex", ...pop(f, T.cta - 4) }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "24px 50px",
                  borderRadius: 60,
                  background: INK,
                  color: "#fff",
                  fontSize: 38,
                  fontWeight: 700,
                  transform: `scale(${f >= T.press && f < T.press + 8 ? 0.94 : 1})`,
                  boxShadow: f >= T.press && f < T.press + 12 ? "0 0 0 10px rgba(20,20,20,0.12)" : "none",
                }}
              >
                1기 사전 신청
                <span style={{ display: "inline-block", transform: `translateX(${f >= T.press ? 6 * ramp(f, T.press, T.press + 10, EASE_OUT) : bob(f, 40, 2)}px)` }}>→</span>
              </div>
            </div>
          </div>
        </AbsoluteFill>
  );
};
