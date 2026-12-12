import React from "react";
import { AbsoluteFill } from "remotion";
import { EASE, EASE_OUT, mix, pop, ramp, SPRING, springAt } from "../../../core/motion";
import { FONT, INK, MUSE } from "../../../core/brand";
import { AppHeader, Bubble, Status } from "../parts";

// 뮤즈: inbox count, overlapping blocks, approval, block slides to 15:00
export const MuseScreen: React.FC<{ frame: number; s: number }> = ({ frame, s }) => {
  const f = frame - s;
  const ROW = 58;
  const count = Math.round(mix(23, 2, ramp(f, 22, 44, EASE)));
  const relabel = f >= 44;
  const collide = f >= 70 && f < 104 ? Math.sin((f - 70) * 1.9) * 4 * Math.exp(-(f - 70) / 14) : 0;
  const press = f >= 148 && f < 156 ? 1 : 0;
  const slide = springAt(frame, s + 156, SPRING.pop);
  const lift = ramp(f, 152, 158, EASE_OUT) * (1 - ramp(f, 172, 182, EASE));
  return (
    <AbsoluteFill style={{ background: "#fff", fontFamily: FONT, color: INK }}>
      <Status time="13:40" />
      <AppHeader file="muse" name="뮤즈" />
      {/* inbox */}
      <div style={{ position: "absolute", top: 150, left: 16, right: 16, borderRadius: 22, background: "#F3F5F8", padding: "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "center", ...pop(frame, s + 12) }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: "#5D6270" }}>{relabel ? "답장이 필요한 메일" : "받은 메일"}</div>
        <div style={{ fontSize: 30, fontWeight: 800, color: relabel ? MUSE : INK, fontVariantNumeric: "tabular-nums", transform: `scale(${f >= 44 && f < 52 ? 1.12 : 1})` }}>{count}</div>
      </div>
      {/* day timeline */}
      <div style={{ position: "absolute", top: 228, left: 16, right: 16, borderRadius: 22, background: "#F3F5F8", padding: "14px 16px 10px", ...pop(frame, s + 54) }}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>12월 15일 (월)</div>
        <div style={{ position: "relative", height: ROW * 3 }}>
          {["14:00", "15:00", "16:00"].map((r, i) => (
            <div key={r} style={{ position: "absolute", top: i * ROW, left: 0, right: 0, height: ROW, borderTop: "1px solid #E1E4EA", fontSize: 12.5, color: "#9A9DA6", paddingTop: 4 }}>
              {r}
            </div>
          ))}
          <div style={{ position: "absolute", top: 6, left: 54, right: 8, height: ROW - 12, borderRadius: 12, background: "#E6F0FF", borderLeft: `5px solid ${MUSE}`, padding: "7px 12px", fontSize: 15.5, fontWeight: 700, opacity: pop(frame, s + 60).opacity, transform: `translateX(${collide}px) ${pop(frame, s + 60).transform}` }}>
            1203호 계약
          </div>
          {f >= 66 ? (
            <div
              style={{
                position: "absolute",
                top: mix(14, ROW + 6, Math.min(slide, 1.08)) - (f < 156 ? 0 : 0),
                left: 72,
                right: 0,
                height: ROW - 12,
                borderRadius: 12,
                background: "#FFFFFF",
                borderLeft: "5px solid #1FB45C",
                padding: "7px 12px",
                fontSize: 15.5,
                fontWeight: 700,
                boxShadow: `0 ${6 + 12 * lift}px ${16 + 20 * lift}px rgba(20,40,90,${0.12 + 0.1 * lift})`,
                transform: `translateX(${-collide + mix(30, 0, ramp(f, 66, 78, EASE_OUT)) * (f < 156 ? 1 : 0)}px) rotate(${-1.5 * lift}deg) scale(${1 + 0.03 * lift})`,
                opacity: ramp(f, 66, 74, EASE_OUT),
              }}
            >
              502호 집 보기
            </div>
          ) : null}
          {f >= 80 && f < 160 ? (
            <div style={{ position: "absolute", top: -2, right: 4, padding: "3px 10px", borderRadius: 10, background: "#FFF3D6", color: "#9A6400", fontSize: 12.5, fontWeight: 700, ...pop(frame, s + 80) }}>겹쳐요</div>
          ) : null}
        </div>
      </div>
      <div style={{ position: "absolute", top: 470, left: 16, right: 16, display: "flex", flexDirection: "column", gap: 10 }}>
        {f >= 112 ? (
          <div style={pop(frame, s + 112)}>
            <Bubble side="l">14:00에 일정이 겹쳐요. 집 보기를 15:00로 옮기고 손님께 알릴까요?</Bubble>
          </div>
        ) : null}
        {f >= 124 ? (
          <div style={{ display: "flex", gap: 10, ...pop(frame, s + 124) }}>
            <div style={{ flex: 1, height: 48, borderRadius: 24, background: "#F1F2F4", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 600 }}>그대로 두기</div>
            <div style={{ flex: 1, height: 48, borderRadius: 24, background: MUSE, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, color: "#fff", transform: `scale(${press ? 0.94 : 1})`, boxShadow: press ? "0 0 0 7px rgba(0,112,240,0.18)" : "none" }}>
              옮기기
            </div>
          </div>
        ) : null}
        {f >= 186 ? (
          <div style={{ alignSelf: "flex-start", display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", borderRadius: 18, background: "#EAF8EF", fontSize: 15.5, fontWeight: 600, color: "#137A3B", ...pop(frame, s + 186) }}>
            <svg width="16" height="13" viewBox="0 0 12 10">
              <path d="M1.5 5.2l3 3L10.5 1.8" stroke="#1FB45C" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="14" strokeDashoffset={14 * (1 - ramp(f, 188, 198, EASE_OUT))} />
            </svg>
            손님께 메일 보냈어요
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
