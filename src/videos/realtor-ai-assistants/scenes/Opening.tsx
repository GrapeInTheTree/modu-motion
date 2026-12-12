import { KineticHeadline } from "../../../components/KineticHeadline";
import { IDCard, hang } from "../../../components/IDCard";
import { TASKS, TaskFeed, absorbAt, inFeed } from "./TaskFeed";
import React from "react";
import { AbsoluteFill } from "remotion";
import { EASE_IN, mix, ramp } from "../../../core/motion";
import { MUSE, PICKLE } from "../../../core/brand";
import { T } from "../timeline";

// S0–S1: the pile builds, the two ID cards drop in and swallow it, then a whip zoom into 뮤즈.
export const Opening: React.FC<{ f: number }> = ({ f }) => {
  const p1 = hang(f, T.s1, 4);
  const m1 = hang(f, T.s1 + 10, -3.5);
  const zoom = ramp(f, T.s2 - 12, T.s2, EASE_IN);
  // each absorbed card makes its ID card gulp
  const gulp = (to: "p" | "m") =>
    TASKS.reduce((a, t, i) => {
      if (t.to !== to || !inFeed(i)) return a;
      const k = f - (absorbAt(i) + 15);
      return a + (k >= 0 && k < 8 ? Math.sin((k / 8) * Math.PI) * 0.03 : 0);
    }, 0);

  return (
        <AbsoluteFill style={{ transformOrigin: "730px 560px", transform: `translate(${-190 * zoom}px, ${240 * zoom}px) scale(${mix(1, 1.9, zoom)})`, filter: zoom > 0.6 ? `blur(${ramp(f, T.s2 - 5, T.s2, EASE_IN) * 7}px)` : undefined }}>
          <TaskFeed f={f} />
          <KineticHeadline frame={f} at={T.v2 + 4} out={T.s1 - 4} lines={[[{ t: "할 일은 " }, { t: "쌓이는데", mode: "fill", fill: "#F2453D" }], [{ t: "사람 쓰기는" }], [{ t: "아깝지 않나요?" }]]} lineAts={[T.v2 + 4, T.h2, T.h2 + 14]} top={250} size={100} />
          {f >= T.s1 ? (
            <>
              <div style={{ position: "absolute", inset: 0, transformOrigin: "350px 512px", transform: `scale(${1 + gulp("p")})` }}>
                <IDCard file="pickle" name="피클" role="전화 · 문자" color={PICKLE} x={350} y={330 + p1.dy} rot={p1.rot} w={350} lanyard={460} />
              </div>
              <div style={{ position: "absolute", inset: 0, transformOrigin: "740px 472px", transform: `scale(${1 + gulp("m")})` }}>
                <IDCard file="muse" name="뮤즈" role="메일 · 일정 · 세금" color={MUSE} x={740} y={290 + m1.dy} rot={m1.rot} w={350} lanyard={460} />
              </div>
            </>
          ) : null}
          <KineticHeadline frame={f} at={T.h3} lines={[[{ t: "AI 비서 둘을" }], [{ t: "직원", mode: "fill", fill: `linear-gradient(90deg, ${PICKLE} 0%, ${MUSE} 100%)` }, { t: "처럼" }]]} lineAts={[T.h3, T.h3 + 10]} top={1000} size={132} />
        </AbsoluteFill>
  );
};
