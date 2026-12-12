// Cover still for the feed — 1080×1920. Key content sits inside the 3:4 centre crop (y 240–1680) so Instagram's grid crop keeps it.
import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT, INK, MUSE, PICKLE } from "../../core/brand";
import { IDCard } from "../../components/IDCard";
import { Stamp } from "../../components/Stamp";

export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff", fontFamily: FONT, color: INK, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 360 - 520, top: 640 - 520, width: 1040, height: 1040, borderRadius: 520, background: "radial-gradient(closest-side, rgba(0,200,63,0.16), rgba(0,200,63,0))" }} />
    <div style={{ position: "absolute", left: 720 - 520, top: 640 - 520, width: 1040, height: 1040, borderRadius: 520, background: "radial-gradient(closest-side, rgba(0,112,240,0.15), rgba(0,112,240,0))" }} />
    <IDCard file="pickle" name="피클" role="전화 · 문자" color={PICKLE} x={318} y={380} rot={-6} w={330} lanyard={380} />
    <IDCard file="muse" name="뮤즈" role="메일 · 일정 · 세금" color={MUSE} x={762} y={400} rot={5} w={330} lanyard={400} />
    <Stamp x={540} y={905} scale={1} rot={-8} />
    <div style={{ position: "absolute", top: 1010, left: 0, right: 0, textAlign: "center", fontWeight: 800, lineHeight: 1.06 }}>
      <div style={{ fontSize: 112, letterSpacing: -4 }}>AI 비서 둘을</div>
      <div style={{ fontSize: 168, letterSpacing: -6, marginTop: 6 }}>
        <span style={{ backgroundImage: `linear-gradient(90deg, ${PICKLE} 0%, ${MUSE} 100%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>직원</span>처럼
      </div>
    </div>
    <div style={{ position: "absolute", top: 1440, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ fontSize: 50, fontWeight: 800, letterSpacing: -1.5 }}>모두의AI스쿨 공인중개사반</div>
      <div style={{ marginTop: 34, display: "inline-flex", alignItems: "center", gap: 12, padding: "22px 48px", borderRadius: 60, background: INK, color: "#fff", fontSize: 38, fontWeight: 700 }}>1기 사전 신청 →</div>
    </div>
  </AbsoluteFill>
);
