import { KineticHeadline } from "../../../components/KineticHeadline";
import { RollLabel } from "../../../components/RollLabel";
import { Phone, SCREEN_H } from "../../../components/phone/Phone";
import { PickleChat } from "../../../components/phone/screens/PickleChat";
import { CallScreen, CALL_IN } from "../../../components/phone/screens/CallScreen";
import { MuseScreen } from "../../../components/phone/screens/MuseScreen";
import { LockEvening } from "../../../components/phone/screens/LockEvening";
import { ACT } from "../choreography";
import React from "react";
import { AbsoluteFill } from "remotion";
import { EASE, EASE_IN, EASE_OUT, bob, mix, ramp } from "../../../core/motion";
import { MUSE, PICKLE } from "../../../core/brand";
import { T } from "../timeline";

// S4–S6: one working day on the phone — 피클 takes the call, 뮤즈 moves the meeting, the evening approval.
export const PhoneDay: React.FC<{ f: number; fa: number }> = ({ f, fa }) => {
  const flipB = ramp(fa, ACT.s4 - 4, ACT.s4 + 10, EASE_OUT);
  const phoneY = 540 + bob(f, 130, 4);
  const phoneScale = fa < ACT.s4 + 10 ? mix(0.72, 1, flipB) : 1;
  const collapse = ramp(fa, ACT.s4 + 192, ACT.s4 + 210, EASE);
  const pageUp = ramp(fa, ACT.s5 - 12, ACT.s5 + 6, EASE);
  const lockWipe = ramp(fa, ACT.s6 - 8, ACT.s6 + 10, EASE);
  // S6 -> S7: the phone drops out as the frame cuts to silence
  const phoneOut = ramp(f, T.s7 - 8, T.s7, EASE_IN);

  return (
        <>
          <RollLabel
            frame={fa}
            items={[
              { at: ACT.s4 + 12, text: "오전 10:20 · 현장" },
              { at: ACT.s5 + 2, text: "오후 1:40 · 사무실 가는 길" },
              { at: ACT.s6 + 4, text: "오후 7:30 · 퇴근길" },
            ]}
            top={244}
            out={ACT.s7 - 8}
          />
          <KineticHeadline frame={fa} at={ACT.s4 + 16} out={ACT.s5 - 10} lines={[[{ t: "집 보여 주는 동안" }], [{ t: "전화는 " }, { t: "피클", mode: "fill", fill: PICKLE }, { t: "이" }]]} top={296} size={92} />
          <KineticHeadline frame={fa} at={ACT.s5 + 6} out={ACT.s6 - 10} lines={[[{ t: "겹친 일정은" }], [{ t: "뮤즈", mode: "fill", fill: MUSE }, { t: "가" }]]} top={296} size={104} />
          <KineticHeadline frame={fa} at={ACT.s6 + 10} out={ACT.s7 - 8} lines={[[{ t: "결제·예약은" }], [{ t: "실장님이 한 번만" }]]} lineAts={[ACT.s6 + 10, ACT.s6 + 50]} top={296} size={96} />
          <div style={{ position: "absolute", inset: 0, transform: `translateY(${phoneOut * 1500}px) rotate(${phoneOut * 8}deg)`, transformOrigin: "540px 1000px" }}>
            <Phone x={540} y={phoneY} scale={phoneScale} ry={fa < ACT.s4 + 10 ? -90 * (1 - flipB) : bob(f, 160, 2)} rx={1.5} sheen={0.4 + 0.3 * Math.sin(f / 80)}>
              <AbsoluteFill style={{ transform: `translateY(${-pageUp * SCREEN_H}px)` }}>
                <PickleChat frame={fa} s={ACT.s4} />
                {fa >= ACT.s4 + CALL_IN ? <CallScreen frame={fa} s={ACT.s4} collapse={collapse} /> : null}
              </AbsoluteFill>
              {pageUp > 0 ? (
                <AbsoluteFill style={{ transform: `translateY(${(1 - pageUp) * SCREEN_H}px)` }}>
                  <MuseScreen frame={fa} s={ACT.s5} />
                </AbsoluteFill>
              ) : null}
              {lockWipe > 0 ? (
                <AbsoluteFill style={{ clipPath: `inset(0 0 ${(1 - lockWipe) * 100}% 0)` }}>
                  <LockEvening frame={fa} s={ACT.s6} />
                </AbsoluteFill>
              ) : null}
            </Phone>
          </div>
        </>
  );
};
