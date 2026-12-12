import React from "react";
import { EASE, EASE_IN, EASE_OUT, mix, ramp } from "../../../core/motion";
import { FONT, INK } from "../../../core/brand";
import { AppIcon } from "../../../components/AppIcon";
import { T } from "../timeline";
import { Glyph, GlyphTile } from "./tiles";

// S0: the to-do notifications pile up, then fly into the two ID cards.
type Task = { icon: string | Glyph; app: string; title: string; to: "p" | "m" };
const TASK_LIST: Task[] = [
  { icon: "hometax", app: "홈택스", title: "종합소득세 신고 마감 D-3", to: "m" },
  { icon: "msg", app: "문자", title: "302호 손님 · 주차 되나요?", to: "p" },
  { icon: "call", app: "전화", title: "관리사무소 부재중 2통", to: "p" },
  { icon: "naver", app: "네이버 부동산", title: "매물 광고 기간 만료 D-1", to: "m" },
  { icon: "mail", app: "메일", title: "매수인 · 계약서 수정 요청", to: "m" },
  { icon: "gcal", app: "캘린더", title: "14:00 계약, 14:00 집 보기", to: "m" },
  { icon: "kakao", app: "카카오톡", title: "새 매물 사진 보내 주세요", to: "p" },
  { icon: "call", app: "전화", title: "식당 예약 확인 전화", to: "p" },
  { icon: "hometax", app: "홈택스", title: "부가가치세 신고 안내", to: "m" },
  { icon: "msg", app: "문자", title: "내일 집 보기 가능할까요?", to: "p" },
  { icon: "naver", app: "네이버 부동산", title: "매물 문의 3건", to: "m" },
  { icon: "mail", app: "메일", title: "1203호 잔금 서류 문의", to: "m" },
];
export const TASKS = TASK_LIST.map((t, i) => ({ ...t, at: T.t[i] }));
const COUNTS = [1, 2, 3, 5, 8, 11, 14, 17, 20, 23, 25, 27];

const CARD_W = 880;
const CARD_H = 120;
const TaskCard: React.FC<{ t: Task }> = ({ t }) => (
  <div style={{ width: CARD_W, height: CARD_H, borderRadius: 34, background: "#FFFFFF", boxShadow: "0 18px 40px rgba(24,32,56,0.11), 0 2px 6px rgba(24,32,56,0.06), inset 0 0 0 1px rgba(16,24,40,0.06)", display: "flex", alignItems: "center", gap: 26, padding: "0 34px", fontFamily: FONT }}>
    {["msg", "call", "mail"].includes(t.icon) ? <GlyphTile g={t.icon as Glyph} size={72} /> : <AppIcon file={t.icon} size={72} />}
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 23, fontWeight: 600, color: "#8A8D94" }}>
        <span>{t.app}</span>
        <span>지금</span>
      </div>
      <div style={{ fontSize: 35, fontWeight: 700, color: INK, letterSpacing: -0.9, whiteSpace: "nowrap", marginTop: 2 }}>{t.title}</div>
    </div>
  </div>
);

const TOP = 690; // slot 0 (clears the hanging ID cards)
const STEP = 140; // slot pitch
const SLOTS = 5;
const TARGET = { p: { x: 350, y: 512 }, m: { x: 740, y: 472 } };
const enterDur = (i: number) => (i < 3 ? 12 : 8);
// continuous slot index: how many newer notifications have pushed card i down
const depthOf = (f: number, i: number) => TASKS.slice(i + 1).reduce((a, u, k) => a + ramp(f, u.at, u.at + enterDur(i + 1 + k), EASE_OUT), 0);
export const absorbAt = (i: number) => T.absorb + Math.round(depthOf(T.absorb, i)) * 3; // top card first
export const inFeed = (i: number) => depthOf(T.absorb, i) < SLOTS + 1.5;

export const TaskFeed: React.FC<{ f: number }> = ({ f }) => {
  const make = ramp(f, T.s1 + 2, T.s1 + 16, EASE) * 190; // the ID cards land and push the feed down
  const arrived = TASKS.filter((t) => f >= t.at).length;
  return (
    <>
      {TASKS.map((t, i) => {
        if (f < t.at) return null;
        const enter = ramp(f, t.at, t.at + enterDur(i), EASE_OUT);
        const d = depthOf(f, i);
        // past the last slot a card tucks behind it: a shallow collapsed stack, two deep
        const over = Math.max(0, d - (SLOTS - 1));
        if (over > 3) return null;
        const yRest = TOP + Math.min(d, SLOTS - 1) * STEP + Math.min(over, 1) * 22 + Math.max(0, Math.min(over - 1, 1)) * 16;
        const sRest = 1 - Math.min(over, 1) * 0.05 - Math.max(0, Math.min(over - 1, 1)) * 0.05;
        const oRest = over < 2 ? 1 : Math.max(0, 1 - (over - 2));
        const aAt = absorbAt(i);
        const a = inFeed(i) ? ramp(f, aAt, aAt + 15, EASE_IN) : 0;
        if (a >= 1) return null;
        const tg = TARGET[t.to];
        const y = yRest + make - (1 - enter) * 70;
        const cx = mix(540, tg.x, a);
        const cy = mix(y + CARD_H / 2, tg.y, a) - Math.sin(a * Math.PI) * 120;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: cx - CARD_W / 2,
              top: cy - CARD_H / 2,
              zIndex: 100 - Math.round(d * 10),
              transform: `scale(${sRest * mix(0.96, 1, enter) * mix(1, 0.1, a)}) rotate(${a * (t.to === "p" ? -16 : 16)}deg)`,
              opacity: Math.min(1, enter * 1.6) * oRest * (1 - ramp(a, 0.75, 1, EASE)),
              filter: `brightness(${1 - Math.min(over, 2) * 0.04})${a > 0.3 ? ` blur(${ramp(a, 0.3, 1, EASE_IN) * 4}px)` : ""}`,
            }}
          >
            <TaskCard t={t} />
          </div>
        );
      })}
      {arrived > 0 && f < T.absorb + 2 ? (
        (() => {
          const k = arrived - 1;
          const n = COUNTS[k];
          const prev = k > 0 ? COUNTS[k - 1] : null;
          const roll = ramp(f, TASKS[k].at + 2, TASKS[k].at + 9, EASE_OUT);
          const pIn = ramp(f, TASKS[0].at + 6, TASKS[0].at + 15, EASE_OUT);
          const out = ramp(f, T.absorb - 6, T.absorb + 2, EASE_IN);
          return (
            <div style={{ position: "absolute", left: 540 + CARD_W / 2 - 30, top: TOP - 34 + make, zIndex: 300, height: 72, minWidth: 72, padding: "0 20px", borderRadius: 36, background: "#F2453D", color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 40, fontVariantNumeric: "tabular-nums", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", boxShadow: "0 10px 24px rgba(242,69,61,0.32)", transform: `scale(${mix(0.9, 1, pIn) * (1 - out)})`, opacity: pIn }}>
              <span style={{ position: "relative", display: "inline-block" }}>
                <span style={{ display: "inline-block", transform: `translateY(${(1 - roll) * 110}%)` }}>{n}</span>
                {prev !== null && roll < 1 ? <span style={{ position: "absolute", left: 0, right: 0, textAlign: "center", transform: `translateY(${-roll * 110}%)` }}>{prev}</span> : null}
              </span>
            </div>
          );
        })()
      ) : null}
    </>
  );
};
