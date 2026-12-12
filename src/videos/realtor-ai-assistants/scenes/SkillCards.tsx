import React from "react";
import { SPRING, mix, pop, springAt } from "../../../core/motion";
import { INK, MUSE, PICKLE, PICKLE_D } from "../../../core/brand";
import { AppIcon } from "../../../components/AppIcon";
import { Check, GlyphTile, tileShell } from "./tiles";

// S2/S3: what each assistant does — cards fly out of its ID card and tick themselves off, cued to the spoken words.
const MUSE_SKILLS = [
  { icon: "mail", title: "메일", sub: "답장 필요한 메일 2통" },
  { icon: "gcal", title: "일정", sub: "14:00 계약 → 15:30" },
  { icon: "hometax", title: "세금 신고", sub: "종합소득세 서류 정리" },
  { icon: "naver", title: "매물 관리", sub: "광고 기간 연장 완료" },
];
const ORIGIN = { x: 540, y: 1100 }; // bottom of the hanging ID card
export const MuseSkills: React.FC<{ f: number; ats: number[]; exit: number }> = ({ f, ats, exit }) => {
  const TW = 412;
  const TH = 168;
  const pos = [
    { x: 116, y: 1196 },
    { x: 552, y: 1196 },
    { x: 116, y: 1392 },
    { x: 552, y: 1392 },
  ];
  return (
    <>
      {MUSE_SKILLS.map((s, i) => {
        const at = ats[i];
        if (f < at - 2) return null;
        const p = springAt(f, at, SPRING.soft);
        const fly = Math.min(p, 1);
        const x = mix(ORIGIN.x - TW / 2, pos[i].x, fly) + exit * (1100 + i * 90);
        const y = mix(ORIGIN.y - TH / 2, pos[i].y, fly);
        return (
          <div key={s.title} style={{ ...tileShell(TW, TH), left: x, top: y, transform: `scale(${mix(0.4, 1, p)}) rotate(${(1 - fly) * (i % 2 ? 8 : -8)}deg)`, opacity: Math.min(1, p * 2.5) }}>
            {s.icon === "mail" ? <GlyphTile g="mail" size={68} /> : <AppIcon file={s.icon} size={68} />}
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 34, fontWeight: 800, color: INK, letterSpacing: -0.8 }}>{s.title}</div>
              <div style={{ fontSize: 22, fontWeight: 600, color: "#8A8D94", marginTop: 4, whiteSpace: "nowrap" }}>{s.sub}</div>
            </div>
            <Check p={springAt(f, at + 12, SPRING.soft)} color={MUSE} />
          </div>
        );
      })}
    </>
  );
};

export const PickleSkills: React.FC<{ f: number; ats: number[]; out: number }> = ({ f, ats, out }) => {
  const TW = 860;
  const TH = 176;
  const pos = [
    { x: 110, y: 1190 },
    { x: 110, y: 1392 },
  ];
  const tile = (i: number) => {
    const p = springAt(f, ats[i], SPRING.soft);
    const fly = Math.min(p, 1);
    return {
      p,
      style: { ...tileShell(TW, TH), left: mix(ORIGIN.x - TW / 2, pos[i].x, fly), top: mix(ORIGIN.y - TH / 2, pos[i].y, fly) + out * (240 + i * 80), transform: `scale(${mix(0.4, 1, p)})`, opacity: Math.min(1, p * 2.5) * (1 - out) } as React.CSSProperties,
    };
  };
  const a = tile(0);
  const b = tile(1);
  const secs = Math.max(0, Math.floor((f - ats[0]) / 30));
  const typed = "네, 등록해 둘게요!";
  const tStart = ats[1] + 22;
  const n = Math.max(0, Math.min(Array.from(typed).length, Math.floor((f - tStart) / 2.2)));
  return (
    <>
      {f >= ats[0] - 2 ? (
        <div style={a.style}>
          <GlyphTile g="call" size={72} />
          <div style={{ width: 250 }}>
            <div style={{ fontSize: 34, fontWeight: 800, color: INK, letterSpacing: -0.8 }}>관리사무소</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: PICKLE_D, marginTop: 4 }}>피클이 통화 중 · 00:{String(12 + secs).padStart(2, "0")}</div>
          </div>
          <div style={{ flex: 1, height: 70, display: "flex", alignItems: "center", gap: 6, justifyContent: "flex-end" }}>
            {Array.from({ length: 22 }).map((_, k) => {
              const h = 10 + 44 * Math.abs(Math.sin(f / 3.1 + k * 0.9) * Math.sin(f / 7.3 + k * 0.37));
              return <div key={k} style={{ width: 7, height: h, borderRadius: 4, background: PICKLE, opacity: 0.85 }} />;
            })}
          </div>
          <Check p={springAt(f, ats[0] + 12, SPRING.soft)} color={PICKLE} />
        </div>
      ) : null}
      {f >= ats[1] - 2 ? (
        <div style={b.style}>
          <GlyphTile g="msg" size={72} />
          <div style={{ width: 200 }}>
            <div style={{ fontSize: 34, fontWeight: 800, color: INK, letterSpacing: -0.8 }}>302호 손님</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: "#8A8D94", marginTop: 4 }}>문자</div>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10, alignItems: "stretch" }}>
            <div style={{ alignSelf: "flex-start", padding: "10px 18px", borderRadius: 22, background: "#EEF0F3", fontSize: 26, fontWeight: 600, color: INK, ...pop(f, ats[1] + 6) }}>주차 되나요?</div>
            {f >= ats[1] + 14 ? (
              <div style={{ alignSelf: "flex-end", padding: "10px 18px", borderRadius: 22, background: PICKLE, fontSize: 26, fontWeight: 700, color: "#fff", minWidth: 80, textAlign: "center", ...pop(f, ats[1] + 14) }}>
                {n === 0 ? <span style={{ letterSpacing: 4 }}>{"•••".slice(0, 1 + (Math.floor(f / 4) % 3))}</span> : Array.from(typed).slice(0, n).join("")}
              </div>
            ) : null}
          </div>
          <Check p={springAt(f, ats[1] + 12, SPRING.soft)} color={PICKLE} />
        </div>
      ) : null}
    </>
  );
};
