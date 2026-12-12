// __TITLE__ — vertical 1080×1920 @30fps. A starter: hook headline → the two ID cards drop in → stamp + CTA.
// Replace the scenes with your own; keep every cue in timeline.json so the picture follows the voice-over.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EASE_OUT, SPRING, mix, pop, ramp, springAt } from "../../core/motion";
import { FONT, INK, MUSE, PAPER, PICKLE } from "../../core/brand";
import { Glow } from "../../components/Glow";
import { IDCard, hang } from "../../components/IDCard";
import { KineticHeadline } from "../../components/KineticHeadline";
import { Soundtrack } from "../../components/Soundtrack";
import { Stamp } from "../../components/Stamp";
import { T } from "./timeline";

export const Video: React.FC = () => {
  const f = useCurrentFrame();
  const a = hang(f, T.cards, -4);
  const b = hang(f, T.cards + 10, 3.5);
  const hit = springAt(f, T.stamp, SPRING.snap);
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Soundtrack id="__SLUG__" />
      <Glow color="rgba(0,112,240,0.12)" o={ramp(f, T.cards, T.cards + 30, EASE_OUT)} x={540} y={560} r={640} />
      <KineticHeadline frame={f} at={T.hook} lines={[[{ t: "AI 비서 둘을" }], [{ t: "직원", mode: "fill", fill: `linear-gradient(90deg, ${PICKLE} 0%, ${MUSE} 100%)` }, { t: "처럼" }]]} top={1010} size={132} align="center" />
      {f >= T.cards ? (
        <>
          <IDCard file="pickle" name="피클" role="전화 · 문자" color={PICKLE} x={330} y={300 + a.dy} rot={a.rot} w={320} lanyard={360} />
          <IDCard file="muse" name="뮤즈" role="메일 · 일정 · 세금" color={MUSE} x={750} y={300 + b.dy} rot={b.rot} w={320} lanyard={360} />
        </>
      ) : null}
      {f >= T.stamp ? <Stamp x={540} y={880} scale={mix(1.7, 1, Math.min(hit, 1.05))} rot={-8} o={0.92 * Math.min(1, hit * 2)} /> : null}
      <div style={{ position: "absolute", top: 1440, left: 0, right: 0, textAlign: "center", fontFamily: FONT }}>
        <div style={{ display: "inline-flex", padding: "24px 50px", borderRadius: 60, background: INK, color: "#fff", fontSize: 38, fontWeight: 700, ...pop(f, T.cta) }}>1기 사전 신청 →</div>
      </div>
    </AbsoluteFill>
  );
};
