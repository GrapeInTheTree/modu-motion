import { IDCard } from "../../../components/IDCard";
import { ACT } from "../choreography";
import { MuseSkills, PickleSkills } from "./SkillCards";
import React from "react";
import { AbsoluteFill } from "remotion";
import { EASE, EASE_IN, EASE_OUT, SPRING, bob, mix, ramp, springAt } from "../../../core/motion";
import { FONT, MUSE, PICKLE } from "../../../core/brand";
import { T } from "../timeline";

// S2–S3: 뮤즈 then 피클 introduce themselves; their skill cards pop out of the ID card.
export const Introductions: React.FC<{ f: number; fa: number }> = ({ f, fa }) => {
  const sw = ramp(fa, ACT.s3 - 10, ACT.s3 + 2, EASE_IN);
  const swIn = ramp(fa, ACT.s3 - 4, ACT.s3 + 12, EASE_OUT);
  const zoomLand = ramp(fa, ACT.s2, ACT.s2 + 12, EASE_OUT);
  const flipA = ramp(fa, ACT.s4 - 14, ACT.s4 - 4, EASE_IN);

  return (
        <AbsoluteFill style={{ transform: `scale(${mix(1.22, 1, zoomLand)})`, filter: fa < ACT.s2 + 3 ? `blur(${(ACT.s2 + 3 - fa) * 2}px)` : undefined }}>
          {fa < ACT.s3 + 2 ? (
            <div style={{ position: "absolute", top: 150 - 20 * ramp(fa, ACT.s2, ACT.s3, EASE), left: -80, right: -80, textAlign: "center", transform: `translateX(${sw * 520}px)`, fontFamily: FONT, fontWeight: 800, fontSize: 470, letterSpacing: -24, lineHeight: 1, color: "transparent", WebkitTextStroke: `3px ${MUSE}`, opacity: 0.85 * ramp(fa, ACT.s2, ACT.s2 + 10, EASE_OUT) }}>
              뮤즈
            </div>
          ) : null}
          {fa >= ACT.s3 - 4 ? (
            <div style={{ position: "absolute", top: 150 - 20 * ramp(fa, ACT.s3, ACT.s4, EASE), left: -80, right: -80, textAlign: "center", transform: `translateX(${(1 - swIn) * -520}px)`, fontFamily: FONT, fontWeight: 800, fontSize: 470, letterSpacing: -24, lineHeight: 1, color: "transparent", WebkitTextStroke: `3px ${PICKLE}`, opacity: 0.85 * (1 - flipA) }}>
              피클
            </div>
          ) : null}
          {fa < ACT.s3 + 2 ? (
            <IDCard file="muse" name="뮤즈" role="메일 · 일정 · 세금 담당" color={MUSE} w={440} x={540 + sw * 1100} y={470} rot={-2 + bob(f, 90, 1.2) - sw * 14} lanyard={470} roleStamp={springAt(fa, ACT.s2 + 24, SPRING.snap)} />
          ) : null}
          {fa >= ACT.s3 - 4 ? (
            <IDCard
              file="pickle"
              name="피클"
              role="전화 · 문자 담당"
              color={PICKLE}
              w={440}
              x={540 - (1 - swIn) * 1100}
              y={470}
              rot={2 + (1 - swIn) * 16 + (fa > ACT.s3 + 12 ? 4 * Math.sin((fa - ACT.s3 - 12) / 4) * Math.exp(-(fa - ACT.s3 - 12) / 12) : 0) + bob(f, 90, 1.2, 1)}
              lanyard={470}
              rotY={flipA * 90}
              reel={ramp(fa, ACT.s4 - 17, ACT.s4 - 6, EASE_IN)}
              roleStamp={springAt(fa, ACT.s3 + 18, SPRING.snap)}
            />
          ) : null}
          {f < T.s3 + 6 ? <MuseSkills f={f} ats={T.mu} exit={sw} /> : null}
          {fa >= ACT.s3 - 4 ? <PickleSkills f={f} ats={T.pk} out={ramp(fa, ACT.s4 - 16, ACT.s4 - 6, EASE_IN)} /> : null}
        </AbsoluteFill>
  );
};
