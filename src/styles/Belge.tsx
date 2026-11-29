import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ICONS } from "../components/Icons";
import { THEMES } from "../themes";
import type { IconName, VideoProps } from "../types";

// C · BELGE / DOSYA
// Metin kâğıda daktiloyla yazılır, kâğıt kayar; önemli kelimeler
// fosforlu kalemle boyanır, rakamlar kırmızı daire içine alınır,
// kenara not kâğıtları yapışır, mühürler basılır.

const INK = "#1D1B16";
const RED = "#D7263D";
const MARK = "#FFE45C";
const MONO = "IBMPlexMono";
const HAND = "Caveat";
const NOTE_COLORS = ["#FFF3A3", "#FFD6E0", "#CDEBFF", "#D8F5C8"];
const STAMPS: Partial<Record<IconName, string>> = {
  warning: "DİKKAT",
  clock: "SÜRELİ",
  scale: "YASAL HAK",
  coins: "İADE",
  bank: "RESMİ",
  shield: "KORUMA",
};

const clean = (w: string) => w.replace(/[^\p{L}\p{N}]/gu, "");
const isEmph = (w: string, cta: string | null) =>
  /\d/.test(w) || (cta && clean(w) === cta) || /^(para|yasak|zorunlu|ücretsiz|ceza|hak|kanun|zamanaşımı|devlet)/i.test(clean(w));
const isCircle = (w: string, cta: string | null) => /\d/.test(w) || (!!cta && clean(w) === cta);

// Paket boyutları (1080 taban)
const FS = 46; // yazı punto
const CW = FS * 0.6; // monospace karakter genişliği
const LH = 84; // satır yüksekliği
const COLS = 23;
const TX = 60; // kâğıt içi metin sol boşluğu
const TOP = 300; // metin başlangıcı (kâğıt içi)

type Placed = { wi: number; line: number; col: number; y: number };

function layout(words: { text: string }[], beatOf: number[]) {
  const out: Placed[] = [];
  let line = 0;
  let col = 0;
  let y = TOP;
  let prevBeat = 0;
  words.forEach((w, wi) => {
    const len = w.text.length;
    if (beatOf[wi] !== prevBeat) {
      line++;
      col = 0;
      y += LH + 34; // paragraf boşluğu
      prevBeat = beatOf[wi];
    } else if (col > 0 && col + 1 + len > COLS) {
      line++;
      col = 0;
      y += LH;
    }
    if (col > 0) col += 1;
    out.push({ wi, line, col, y });
    col += len;
  });
  return out;
}

export const Belge: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  if (!timeline) return null;
  const u = width / 1080;
  const time = frame / fps;
  const { words, beats, ctaWord } = timeline;
  const th = THEMES.sakin;

  const beatOf = words.map((_, i) => Math.max(0, beats.findIndex((b) => i >= b.first && i <= b.last)));
  const placed = layout(words, beatOf);
  const ctaStart = beats.find((b) => b.cta)?.start ?? Infinity;
  const inCta = time >= ctaStart && !!ctaWord;

  // geçerli kelime ve yumuşak kaydırma
  let cur = words.findIndex((w) => time < w.start) - 1;
  if (cur < -1) cur = words.length - 1;
  if (cur === -2) cur = words.length - 1;
  const ci = Math.max(0, cur);
  const nextI = Math.min(words.length - 1, ci + 1);
  const segP = nextI === ci ? 0 : interpolate(time, [words[ci].start, Math.max(words[ci].start + 0.01, words[nextI].start)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const easeP = segP * segP * (3 - 2 * segP);
  const curY = placed[ci].y + (placed[nextI].y - placed[ci].y) * easeP;
  const anchor = inCta ? 560 : 860;
  const scroll = Math.max(0, curY - anchor);

  const paperLeft = 50 * u;
  const paperTop = (150 - scroll) * u;
  const paperRot = -1 + Math.sin(time * 0.6) * 0.5;
  const camZ = 1 + 0.015 * Math.sin(time * 0.9);

  // yazma imleci konumu
  const cw = words[ci];
  const typedChars = Math.round(cw.text.length * interpolate(time, [cw.start, Math.max(cw.start + 0.05, cw.end)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const cursorX = TX + (placed[ci].col + (time >= cw.start ? typedChars : 0)) * CW;
  const cursorY = placed[ci].y;

  const dotGap = 40 * u;
  const lastLineY = placed[placed.length - 1].y;

  return (
    <AbsoluteFill style={{ background: "#fff", overflow: "hidden" }}>
      {/* masa: nokta defteri deseni */}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="bd" x={0} y={(-scroll * u * 0.4) % dotGap} width={dotGap} height={dotGap} patternUnits="userSpaceOnUse">
            <circle cx={dotGap / 2} cy={dotGap / 2} r={2.4 * u} fill="#CFCAC0" />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#bd)" />
      </svg>

      <AbsoluteFill style={{ transform: `scale(${camZ})` }}>
        {/* kâğıt */}
        <div
          style={{
            position: "absolute",
            left: paperLeft,
            top: paperTop,
            width: 980 * u,
            height: (lastLineY + 900) * u,
            background: "#FFFEFA",
            borderRadius: 10 * u,
            boxShadow: `0 ${18 * u}px ${50 * u}px #0000001f, 0 ${2 * u}px ${6 * u}px #00000014`,
            transform: `rotate(${paperRot}deg)`,
            transformOrigin: `50% ${(scroll + 860) * u}px`,
          }}
        >
          {/* satır çizgileri + kenar çizgisi */}
          <svg width={980 * u} height={(lastLineY + 900) * u} style={{ position: "absolute", inset: 0 }}>
            {Array.from({ length: Math.ceil((lastLineY + 900) / LH) }).map((_, i) => (
              <line key={i} x1={0} x2={980 * u} y1={(TOP + 20 + i * LH) * u} y2={(TOP + 20 + i * LH) * u} stroke="#E4EDF7" strokeWidth={2 * u} />
            ))}
            <line x1={40 * u} x2={40 * u} y1={0} y2={(lastLineY + 900) * u} stroke="#F5B5B5" strokeWidth={3 * u} />
          </svg>

          {/* başlık */}
          <div style={{ position: "absolute", left: TX * u, top: 60 * u, fontFamily: "Inter", fontWeight: 900, fontSize: 64 * u, color: INK, letterSpacing: 2 * u }}>
            HAK REHBERİ
          </div>
          <div style={{ position: "absolute", left: TX * u, top: 150 * u, fontFamily: MONO, fontWeight: 500, fontSize: 30 * u, color: "#7A7468" }}>
            DOSYA NO: {timeline.id.replace("_", "-")} · KISA
          </div>
          <div style={{ position: "absolute", left: TX * u, top: 205 * u, height: 6 * u, width: 640 * u * interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" }), background: INK }} />
          {/* ataş */}
          <svg viewBox="0 0 40 100" width={60 * u} height={150 * u} style={{ position: "absolute", right: 70 * u, top: -50 * u, transform: `rotate(${8 + Math.sin(time * 2) * 2}deg)` }}>
            <path d="M12 30 V80 a8 8 0 0 0 16 0 V20 a12 12 0 0 0 -24 0 V75" fill="none" stroke="#8A8F98" strokeWidth={4} strokeLinecap="round" />
          </svg>

          {/* kelimeler */}
          {placed.map((p) => {
            const w = words[p.wi];
            if (time < w.start) return null;
            const n = Math.round(w.text.length * interpolate(time, [w.start, Math.max(w.start + 0.05, w.end)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
            const emph = isEmph(w.text, ctaWord);
            const markP = interpolate(time, [w.end, w.end + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const circ = isCircle(w.text, ctaWord);
            const circP = interpolate(time, [w.end + 0.1, w.end + 0.55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const wpx = w.text.length * CW * u;
            const fresh = interpolate(time - w.start, [0, 0.12], [1.25, 1], { extrapolateRight: "clamp" });
            return (
              <div key={p.wi} style={{ position: "absolute", left: (TX + p.col * CW) * u, top: (p.y - FS) * u, height: LH * u }}>
                {emph && (
                  <div style={{ position: "absolute", left: -4 * u, top: FS * 0.35 * u, height: FS * 0.95 * u, width: (wpx + 8 * u) * markP, background: MARK, opacity: 0.85, borderRadius: 6 * u, transform: "skewX(-8deg)" }} />
                )}
                <span style={{ position: "relative", fontFamily: MONO, fontWeight: emph ? 700 : 500, fontSize: FS * u, color: INK, whiteSpace: "pre", display: "inline-block", transform: `scale(${fresh})`, transformOrigin: "left bottom" }}>
                  {w.text.slice(0, n)}
                </span>
                {circ && circP > 0 && (
                  <svg width={wpx + 60 * u} height={FS * 2 * u} style={{ position: "absolute", left: -30 * u, top: FS * 0.05 * u, overflow: "visible" }} viewBox="0 0 100 40" preserveAspectRatio="none">
                    <path d="M8 22 C 8 4, 92 2, 95 18 C 98 36, 10 40, 6 20 C 4 10, 30 4, 55 5" fill="none" stroke={RED} strokeWidth={2.6} strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circP} style={{ strokeWidth: 5 * u }} />
                  </svg>
                )}
              </div>
            );
          })}

          {/* imleç + kalem */}
          {!inCta || time < words[words.length - 1].end ? (
            <>
              <div style={{ position: "absolute", left: cursorX * u, top: (cursorY - FS * 0.95) * u, width: CW * 0.9 * u, height: FS * 1.1 * u, background: RED, opacity: Math.floor(frame / 8) % 2 ? 0.9 : 0.2 }} />
              <svg viewBox="0 0 100 100" width={130 * u} height={130 * u} style={{ position: "absolute", left: (cursorX + 6) * u, top: (cursorY - 120 + Math.sin(frame * 1.3) * 5) * u, transform: `rotate(${-20 + Math.sin(frame * 0.7) * 6}deg)` }}>
                <path d="M10 90 L18 70 L75 13 a8 8 0 0 1 12 12 L30 82 Z" fill={INK} />
                <path d="M10 90 L18 70 L30 82 Z" fill={MARK} />
                <path d="M68 20 L80 32" stroke="#fff" strokeWidth={4} />
              </svg>
            </>
          ) : null}

          {/* not kâğıtları ve mühürler */}
          {beats.map((b, bi) => {
            if (b.cta) return null;
            const lineY = placed.find((p) => p.wi === b.first)!.y;
            const local = (time - b.start - 0.15) * fps;
            if (local < 0) return null;
            const s = spring({ frame: local, fps, config: { damping: 10, stiffness: 120 } });
            const Icon = ICONS[b.icon];
            const rot = (bi % 2 ? 5 : -4) + Math.sin(time * 2.2 + bi) * 1.5;
            const stamp = STAMPS[b.icon];
            const st = spring({ frame: local - 18, fps, config: { damping: 14, stiffness: 300 } });
            const lastY = placed.find((p) => p.wi === b.last)!.y;
            return (
              <React.Fragment key={bi}>
                <div
                  style={{
                    position: "absolute",
                    left: 715 * u,
                    top: (lineY - 70) * u,
                    width: 240 * u,
                    height: 250 * u,
                    background: NOTE_COLORS[bi % NOTE_COLORS.length],
                    boxShadow: `0 ${10 * u}px ${20 * u}px #0000001c`,
                    transform: `rotate(${rot + (1 - s) * 30}deg) scale(${0.4 + 0.6 * s})`,
                    opacity: s,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    paddingTop: 14 * u,
                  }}
                >
                  <div style={{ position: "absolute", top: -14 * u, width: 90 * u, height: 30 * u, background: "#ffffff99", transform: "rotate(-3deg)" }} />
                  <svg viewBox="0 0 400 400" width={150 * u} height={150 * u}>
                    <Icon t={time - b.start} th={th} />
                  </svg>
                  <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: (b.keyword && b.keyword.length > 9 ? 38 : 48) * u, color: INK, lineHeight: 1 }}>
                    {b.keyword ?? "Not"}
                  </div>
                </div>
                {stamp && st > 0.01 && (
                  <div
                    style={{
                      position: "absolute",
                      left: 330 * u,
                      top: (lastY - 40) * u,
                      padding: `${8 * u}px ${26 * u}px`,
                      border: `${7 * u}px solid ${RED}`,
                      borderRadius: 14 * u,
                      color: RED,
                      fontFamily: "Inter",
                      fontWeight: 900,
                      fontSize: 52 * u,
                      letterSpacing: 4 * u,
                      transform: `rotate(-13deg) scale(${interpolate(st, [0, 1], [2.4, 1])})`,
                      opacity: Math.min(1, st) * 0.8,
                      mixBlendMode: "multiply",
                    }}
                  >
                    {stamp}
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* üst cetvel ilerleme */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 64 * u, background: "#FFFEFA", borderBottom: `${3 * u}px solid ${INK}` }}>
        {Array.from({ length: 41 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: (40 + i * 25) * u, bottom: 0, width: 3 * u, height: (i % 5 ? 14 : 28) * u, background: INK }} />
        ))}
        <div style={{ position: "absolute", left: (40 + (frame / durationInFrames) * 1000) * u - 14 * u, bottom: -16 * u, width: 0, height: 0, borderLeft: `${14 * u}px solid transparent`, borderRight: `${14 * u}px solid transparent`, borderTop: `${22 * u}px solid ${RED}` }} />
      </div>

      {/* CTA formu */}
      {inCta && <CtaForm word={ctaWord!} local={(time - ctaStart) * fps} fps={fps} u={u} height={height} time={time} />}

      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.6} />
    </AbsoluteFill>
  );
};

const CtaForm: React.FC<{ word: string; local: number; fps: number; u: number; height: number; time: number }> = ({ word, local, fps, u, height, time }) => {
  const enter = spring({ frame: local, fps, config: { damping: 13 } });
  const letters = Math.min(word.length, Math.floor(Math.max(0, local - 12) / 5));
  const stampAt = 12 + word.length * 5 + 12;
  const st = spring({ frame: local - stampAt, fps, config: { damping: 14, stiffness: 300 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 70 * u,
        right: 70 * u,
        top: height * 0.64,
        height: 520 * u,
        background: "#fff",
        border: `${5 * u}px solid ${INK}`,
        borderRadius: 18 * u,
        boxShadow: `${14 * u}px ${14 * u}px 0 ${INK}`,
        transform: `translateY(${(1 - enter) * 700 * u}px) rotate(${1.5 + Math.sin(time * 1.5) * 0.6}deg)`,
        padding: 40 * u,
      }}
    >
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36 * u, color: "#7A7468" }}>BAŞVURU FORMU · YORUM</div>
      <div style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 58 * u, color: INK, marginTop: 14 * u }}>Yorumlara şunu yaz:</div>
      <div style={{ position: "relative", marginTop: 20 * u, height: 220 * u, borderBottom: `${5 * u}px dashed ${INK}` }}>
        <span style={{ fontFamily: HAND, fontWeight: 700, fontSize: 200 * u, color: "#1F4FD8", lineHeight: 1.1 }}>
          {word.slice(0, letters)}
        </span>
      </div>
      {st > 0.01 && (
        <div
          style={{
            position: "absolute",
            right: 40 * u,
            bottom: 40 * u,
            padding: `${10 * u}px ${28 * u}px`,
            border: `${8 * u}px solid ${RED}`,
            borderRadius: 16 * u,
            color: RED,
            fontFamily: "Inter",
            fontWeight: 900,
            fontSize: 60 * u,
            letterSpacing: 5 * u,
            transform: `rotate(-12deg) scale(${interpolate(st, [0, 1], [2.6, 1])})`,
            opacity: Math.min(1, st) * 0.85,
            mixBlendMode: "multiply",
          }}
        >
          GÖNDERİLDİ
        </div>
      )}
    </div>
  );
};
