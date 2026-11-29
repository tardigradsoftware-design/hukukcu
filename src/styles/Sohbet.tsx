import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { VideoProps } from "../types";

// E · SOHBET
// Mesajlaşma ekranı: anlatım gelen balonlara yazılır, "yazıyor..." göstergesi,
// izleyici tepkileri, kalp tepkisi; sonda izleyici kelimeyi yazıp gönderir.

const INK = "#111B21";
const IN_BG = "#FFFFFF";
const OUT_BG = "#D9FDD3";
const ACCENT = "#00A884";
const RED = "#E5484D";
const GREEN = "#13A35A";
const REACTIONS = ["Ciddi mi?!", "Hiç bilmiyordum!", "Nasıl bakılıyor?"];

const emph = (w: string, cta: string | null) => {
  const c = w.replace(/[^\p{L}\p{N}]/gu, "");
  if (cta && c === cta) return ACCENT;
  if (/\d/.test(c) || /^(para|lira|iade|ücretsiz|tazminat|alacak|ödeme)/i.test(c)) return GREEN;
  if (/^(yasak|zamanaşımı|sakın|ceza|haciz|borç|devlete|asla)/i.test(c)) return RED;
  return null;
};

type Msg =
  | { type: "in"; at: number; first: number; last: number; end: number }
  | { type: "out"; at: number; text: string };

const FS = 50;
const lineChars = 27;

export const Sohbet: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  if (!timeline) return null;
  const u = width / 1080;
  const time = frame / fps;
  const { words, beats, ctaWord } = timeline;
  const ctaStart = beats.find((b) => b.cta)?.start ?? Infinity;

  // mesaj listesi: her vuruş bir balon; aralara izleyici tepkileri
  const msgs: Msg[] = [];
  let r = 0;
  beats.forEach((b, i) => {
    msgs.push({ type: "in", at: b.start, first: b.first, last: b.last, end: b.end });
    if ((i === 1 || i === 3) && r < REACTIONS.length && !beats[i + 1]?.cta && i < beats.length - 1) {
      msgs.push({ type: "out", at: b.end - 0.45, text: REACTIONS[r++] });
    }
  });
  const typedEnd = ctaStart + 0.4 + (ctaWord?.length ?? 0) * 0.12;
  if (ctaWord) msgs.push({ type: "out", at: typedEnd + 0.25, text: ctaWord });
  msgs.sort((a, b) => a.at - b.at);

  const textOf = (m: Msg) => (m.type === "in" ? words.slice(m.first, m.last + 1).map((w) => w.text).join(" ") : m.text);
  const hOf = (m: Msg) => Math.ceil(textOf(m).length / lineChars) * FS * 1.3 + 70;
  const GAP = 26;

  // görünür mesajlar ve kaydırma
  const visible = msgs.filter((m) => time >= m.at);
  let y = 0;
  const pos = msgs.map((m) => {
    const p = y;
    y += hOf(m) + GAP;
    return p;
  });
  const areaTop = 230;
  const areaBottom = 1690;
  const scrollFor = (k: number) => Math.max(0, pos[k] + hOf(msgs[k]) - (areaBottom - areaTop - 40));
  const lastK = visible.length - 1;
  let scroll = 0;
  if (lastK >= 0) {
    const prev = lastK > 0 ? scrollFor(lastK - 1) : 0;
    const p = spring({ frame: (time - msgs[lastK].at) * fps, fps, config: { damping: 16 } });
    scroll = prev + (scrollFor(lastK) - prev) * p;
  }

  const nextIn = beats.find((b) => b.start > time);
  const typing = nextIn && nextIn.start - time < 0.45;
  const typingWord = ctaWord && time >= ctaStart && time < typedEnd + 0.25;
  const typedN = ctaWord ? Math.min(ctaWord.length, Math.max(0, Math.floor((time - ctaStart - 0.4) / 0.12) + 1)) : 0;
  const dotGap = 46 * u;

  return (
    <AbsoluteFill style={{ background: "#fff", overflow: "hidden" }}>
      {/* sohbet zemini: noktalı */}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="sd" x={0} y={(-scroll * u * 0.3) % dotGap} width={dotGap} height={dotGap} patternUnits="userSpaceOnUse">
            <circle cx={dotGap / 2} cy={dotGap / 2} r={2.6 * u} fill="#DCE3E8" />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#sd)" />
      </svg>

      {/* mesajlar */}
      <div style={{ position: "absolute", left: 0, right: 0, top: areaTop * u, height: (areaBottom - areaTop) * u, overflow: "hidden" }}>
        {msgs.map((m, k) => {
          if (time < m.at) return null;
          const local = (time - m.at) * fps;
          const s = spring({ frame: local, fps, config: { damping: 12, stiffness: 170 } });
          const isIn = m.type === "in";
          const top = (pos[k] - scroll + 20) * u;
          const reactT = isIn ? (time - m.end) * fps : -1;
          const react = reactT > 0 ? spring({ frame: reactT, fps, config: { damping: 8 } }) : 0;
          return (
            <div
              key={k}
              style={{
                position: "absolute",
                top,
                [isIn ? "left" : "right"]: 36 * u,
                maxWidth: 820 * u,
                background: isIn ? IN_BG : OUT_BG,
                borderRadius: 30 * u,
                [isIn ? "borderTopLeftRadius" : "borderTopRightRadius"]: 6 * u,
                padding: `${20 * u}px ${30 * u}px ${44 * u}px`,
                boxShadow: `0 ${4 * u}px ${14 * u}px #0000001a`,
                transform: `scale(${0.6 + 0.4 * s}) translateY(${(1 - s) * 60 * u}px)`,
                transformOrigin: isIn ? "left top" : "right top",
                opacity: s,
                fontFamily: "Inter",
                fontWeight: 600,
                fontSize: FS * u,
                lineHeight: 1.3,
                color: INK,
              }}
            >
              {isIn
                ? words.slice(m.first, m.last + 1).map((w, j) => {
                    const idx = m.first + j;
                    const on = time >= w.start;
                    const c = emph(w.text, ctaWord);
                    const pop = on ? spring({ frame: (time - w.start) * fps, fps, config: { damping: 10, stiffness: 250 } }) : 0;
                    return (
                      <span key={idx} style={{ opacity: on ? 1 : 0, color: c ?? INK, fontWeight: c ? 900 : 600, display: "inline-block", transform: `translateY(${(1 - pop) * 14 * u}px)`, marginRight: 12 * u, background: c && on ? `${c}1c` : undefined, borderRadius: 8 * u }}>
                        {w.text}
                      </span>
                    );
                  })
                : <span style={{ fontWeight: m.text === ctaWord ? 900 : 600, fontSize: (m.text === ctaWord ? 80 : FS) * u, color: m.text === ctaWord ? ACCENT : INK }}>{m.text}</span>}
              <div style={{ position: "absolute", right: 22 * u, bottom: 10 * u, fontSize: 26 * u, color: "#667781", fontWeight: 600 }}>
                {`19:${String(42 + k).padStart(2, "0")}`} {!isIn && <span style={{ color: time - m.at > 0.6 ? "#53BDEB" : "#8696A0" }}>✓✓</span>}
              </div>
              {react > 0 && (
                <div style={{ position: "absolute", right: 30 * u, bottom: -30 * u, background: "#fff", borderRadius: 30 * u, padding: `${4 * u}px ${14 * u}px`, boxShadow: `0 ${3 * u}px ${8 * u}px #0002`, transform: `scale(${react})` }}>
                  <svg viewBox="0 0 24 24" width={40 * u} height={40 * u}>
                    <path d="M12 21s-7.5-4.6-10-9.2C.4 8.6 2.4 4.5 6.2 4.5c2.2 0 3.6 1.3 5.8 3.6 2.2-2.3 3.6-3.6 5.8-3.6 3.8 0 5.8 4.1 4.2 7.3C19.5 16.4 12 21 12 21z" fill={RED} />
                  </svg>
                </div>
              )}
            </div>
          );
        })}
        {typing && (
          <div style={{ position: "absolute", left: 36 * u, top: ((pos[visible.length] ?? y) - scroll + 20) * u, background: IN_BG, borderRadius: 30 * u, padding: `${24 * u}px ${34 * u}px`, display: "flex", gap: 12 * u, boxShadow: `0 ${4 * u}px ${14 * u}px #0000001a` }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ width: 18 * u, height: 18 * u, borderRadius: "50%", background: "#8696A0", transform: `translateY(${Math.sin(time * 14 - i) * 7 * u}px)` }} />
            ))}
          </div>
        )}
      </div>

      {/* üst bar */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 210 * u, background: "#fff", borderBottom: `${2 * u}px solid #E9EDEF`, display: "flex", alignItems: "flex-end", padding: `0 ${36 * u}px ${30 * u}px`, gap: 26 * u }}>
        <svg viewBox="0 0 24 24" width={56 * u} height={56 * u}><path d="M15 5l-7 7 7 7" fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg>
        <div style={{ width: 100 * u, height: 100 * u, borderRadius: "50%", background: ACCENT, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter", fontWeight: 900, fontSize: 52 * u, transform: `rotate(${Math.sin(time * 2) * 4}deg)` }}>H</div>
        <div>
          <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 46 * u, color: INK }}>Hak Rehberi</div>
          <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 32 * u, color: typing ? ACCENT : "#667781" }}>{typing ? "yazıyor..." : "çevrimiçi"}</div>
        </div>
      </div>

      {/* giriş çubuğu */}
      <div style={{ position: "absolute", left: 24 * u, right: 24 * u, top: 1720 * u, height: 130 * u, display: "flex", gap: 18 * u }}>
        <div style={{ flex: 1, background: "#fff", borderRadius: 65 * u, boxShadow: `0 ${3 * u}px ${10 * u}px #0000001f`, display: "flex", alignItems: "center", padding: `0 ${40 * u}px`, fontFamily: "Inter", fontWeight: typingWord ? 800 : 600, fontSize: 48 * u, color: typingWord ? INK : "#8696A0", border: typingWord ? `${4 * u}px solid ${ACCENT}` : "none" }}>
          {typingWord ? ctaWord!.slice(0, typedN) : "Mesaj"}
          {typingWord && <span style={{ color: ACCENT, opacity: frame % 16 < 8 ? 1 : 0 }}>|</span>}
        </div>
        <div style={{ width: 130 * u, height: 130 * u, borderRadius: "50%", background: ACCENT, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${typingWord ? 1 + 0.08 * Math.sin(time * 10) : 1})` }}>
          <svg viewBox="0 0 24 24" width={60 * u} height={60 * u}>
            {typingWord ? <path d="M3 11.5 21 3l-8.5 18-2.2-7.3L3 11.5z" fill="#fff" /> : <path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z M6 11a6 6 0 0 0 12 0 M12 17v4" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" />}
          </svg>
        </div>
      </div>
      {/* CTA ipucu balonu */}
      {ctaWord && time >= ctaStart && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1580 * u, display: "flex", justifyContent: "center", transform: `scale(${spring({ frame: (time - ctaStart) * fps, fps, config: { damping: 10 } })}) translateY(${Math.sin(time * 6) * 8 * u}px)` }}>
          <div style={{ background: INK, color: "#fff", borderRadius: 40 * u, padding: `${14 * u}px ${36 * u}px`, fontFamily: "Inter", fontWeight: 800, fontSize: 40 * u }}>
            Sen de yorumlara <span style={{ color: "#25D366" }}>{ctaWord}</span> yaz ↓
          </div>
        </div>
      )}

      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.6} />
    </AbsoluteFill>
  );
};
