// 공인중개사반 "AI 비서 둘" — vertical 1080×1920 @30fps.
// Scene order: Opening → Introductions → PhoneDay → Twist → EndCard. All cue frames come from timeline.json.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EASE, ramp, track } from "../../core/motion";
import { Glow } from "../../components/Glow";
import { Soundtrack } from "../../components/Soundtrack";
import { T } from "./timeline";
import { ACT, toActFrame } from "./choreography";
import { Opening } from "./scenes/Opening";
import { Introductions } from "./scenes/Introductions";
import { PhoneDay } from "./scenes/PhoneDay";
import { Twist } from "./scenes/Twist";
import { EndCard } from "./scenes/EndCard";

export const Video: React.FC = () => {
  const f = useCurrentFrame();
  const fa = toActFrame(f); // frame on the act clock, for the retimed phone choreography

  // background blooms
  const twist = f >= T.s7 && f < T.s8 + 20;
  const blue = twist ? 0 : f < T.s2 ? track(f, [[T.s1, 0], [T.s1 + 20, 0.6]]) : track(fa, [[ACT.s2, 1], [ACT.s3 - 6, 1], [ACT.s3 + 10, 0], [ACT.s5 - 8, 0], [ACT.s5 + 12, 1], [ACT.s6 - 4, 1], [ACT.s6 + 20, 0.35], [ACT.s7 - 1, 0.35]]);
  const green = twist ? 0 : f < T.s2 ? track(f, [[T.s1, 0], [T.s1 + 20, 0.5]]) : track(fa, [[ACT.s2, 0], [ACT.s3 - 6, 0], [ACT.s3 + 10, 1], [ACT.s5 - 8, 1], [ACT.s5 + 12, 0], [ACT.s6 - 4, 0], [ACT.s6 + 20, 0.25], [ACT.s7 - 1, 0.25]]);
  const endGlow = ramp(f, T.s8 + 20, T.s8 + 50, EASE);
  const glowY = f < T.s4 ? 820 : f < T.s8 ? 1000 : 520;

  return (
    <AbsoluteFill style={{ background: "#FFFFFF", overflow: "hidden" }}>
      <Soundtrack id="realtor-ai-assistants" />
      <Glow color="rgba(0,112,240,0.13)" o={Math.max(blue, f >= T.s8 ? endGlow * 0.55 : 0)} x={540} y={glowY} r={640} />
      <Glow color="rgba(0,200,63,0.15)" o={Math.max(green, f >= T.s8 ? endGlow * 0.55 : 0)} x={540} y={glowY} r={640} />

      {f < T.s2 ? <Opening f={f} /> : null}
      {f >= T.s2 && f < T.s4 ? <Introductions f={f} fa={fa} /> : null}
      {fa >= ACT.s4 - 4 && f < T.s7 ? <PhoneDay f={f} fa={fa} /> : null}
      {f >= T.s7 && f < T.s8 + 40 ? <Twist f={f} /> : null}
      {f >= T.s8 ? <EndCard f={f} /> : null}
    </AbsoluteFill>
  );
};
