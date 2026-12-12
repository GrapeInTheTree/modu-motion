import React from "react";
import { EASE_IN, SPRING, mix, ramp, springAt } from "../../../core/motion";
import { INK, STAMP } from "../../../core/brand";
import { tileShell } from "./tiles";

// S7 part 1b: what "직접" really means — three setup chores stall one after another, each gets a warning badge.
const HurdleGlyph: React.FC<{ k: number }> = ({ k }) => (
  <div style={{ width: 64, height: 64, borderRadius: 18, background: "#F1F2F5", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke="#6B6F78" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      {k === 0 ? (
        <>
          <rect x={5} y={11} width={14} height={10} rx={2.5} />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </>
      ) : k === 1 ? (
        <>
          <circle cx={8} cy={15} r={4} />
          <path d="M11 12l8-8M16 7l2.5 2.5M14 9l2 2" />
        </>
      ) : (
        <>
          <circle cx={12} cy={12} r={3.2} />
          <path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8" />
        </>
      )}
    </svg>
  </div>
);
const HURDLES = [
  { title: "계정 연결", sub: "로그인 정보를 확인해 주세요" },
  { title: "권한 설정", sub: "접근 권한이 필요합니다" },
  { title: "자동화", sub: "규칙 0 / 3 완료" },
];
export const Hurdles: React.FC<{ f: number; ats: number[]; out: number }> = ({ f, ats, out }) => (
  <>
    {HURDLES.map((h, i) => {
      const at = ats[i];
      if (f < at - 1) return null;
      const p = springAt(f, at, SPRING.soft);
      const flag = springAt(f, ats[3] + i * 4, SPRING.soft);
      const o = ramp(f, out + i * 3, out + i * 3 + 14, EASE_IN);
      const load = 0.1 + 0.06 * Math.sin(f / 6 + i);
      return (
        <div key={h.title} style={{ ...tileShell(820, 98), left: 130, top: 1252 + i * 112, borderRadius: 26, gap: 22, transform: `translateY(${(1 - Math.min(p, 1)) * 56 + o * 520}px) scale(${mix(0.95, 1, Math.min(p, 1))})`, opacity: Math.min(1, p * 1.8) * (1 - o) }}>
          <HurdleGlyph k={i} />
          <div style={{ width: 210, fontSize: 32, fontWeight: 800, color: INK, letterSpacing: -0.8 }}>{h.title}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 22, fontWeight: 600, color: "#8A8D94", whiteSpace: "nowrap" }}>{h.sub}</div>
            <div style={{ marginTop: 10, height: 8, borderRadius: 4, background: "#EEF0F3", overflow: "hidden" }}>
              <div style={{ width: `${load * 100}%`, height: "100%", borderRadius: 4, background: "#C5C8CF" }} />
            </div>
          </div>
          <div style={{ width: 46, height: 46, borderRadius: 23, background: STAMP, color: "#fff", fontSize: 30, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transform: `scale(${mix(0.5, 1, Math.min(flag, 1.1))})`, opacity: Math.min(1, flag * 3) }}>!</div>
        </div>
      );
    })}
  </>
);
