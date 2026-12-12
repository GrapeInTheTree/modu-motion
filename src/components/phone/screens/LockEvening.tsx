import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT, INK, LOCK_NIGHT } from "../../../core/brand";
import { pop } from "../../../core/motion";
import { Note, Status } from "../parts";

// Evening lock screen: 뮤즈 and 피클 notifications waiting for a one-tap approval.
export const LockEvening: React.FC<{ frame: number; s: number }> = ({ frame, s }) => {
  const f = frame - s;
  const press = f >= 92 && f < 100;
  const done = f >= 100;
  return (
    <AbsoluteFill style={{ background: LOCK_NIGHT, fontFamily: FONT }}>
      <Status time="19:30" dark />
      <div style={{ position: "absolute", top: 84, left: 0, right: 0, textAlign: "center", color: "#fff" }}>
        <div style={{ fontSize: 19, fontWeight: 600, opacity: 0.85 }}>12월 15일 월요일</div>
        <div style={{ fontSize: 92, fontWeight: 700, letterSpacing: -3, lineHeight: 1.05 }}>19:30</div>
      </div>
      <div style={{ position: "absolute", top: 268, left: 12, right: 12, display: "flex", flexDirection: "column", gap: 9 }}>
        <Note frame={frame} at={s + 52} file="pickle" app="피클" title="토요일 12시 손님 점심" body="식당 예약 전이에요. 승인해 주세요.">
          {f >= 60 ? (
            <div style={{ display: "flex", gap: 8, marginTop: 11, ...pop(frame, s + 60) }}>
              <div style={{ flex: 1, height: 40, borderRadius: 14, background: "rgba(0,0,0,0.06)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 600, color: "#3A3C42" }}>나중에</div>
              <div
                style={{
                  flex: 1,
                  height: 40,
                  borderRadius: 14,
                  background: done ? "#1FB45C" : INK,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  fontSize: 15,
                  fontWeight: 700,
                  color: "#fff",
                  transform: `scale(${press ? 0.93 : 1})`,
                  boxShadow: press ? "0 0 0 6px rgba(20,20,20,0.15)" : "none",
                }}
              >
                {done ? "예약했어요" : "승인"}
              </div>
            </div>
          ) : null}
        </Note>
        <Note frame={frame} at={s + 22} file="muse" app="뮤즈" title="내일 1203호 잔금" body="서류 준비, 매도인께 다시 여쭤봤어요." />
      </div>
      <div style={{ position: "absolute", bottom: 10, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ width: 130, height: 5, borderRadius: 3, background: "rgba(255,255,255,0.7)" }} />
      </div>
    </AbsoluteFill>
  );
};
