import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { VisualView } from "./Pro";
import { buildStory, Clip, CommentPointer, DotBg, emphOf, trUp } from "../viral/common";
import type { VideoProps } from "../types";

// V2 · SON DAKİKA — hukuk haber bülteni
// Giriş: mekanik tabela (split-flap) kancayı çarpa çarpa yazar.
// Gövde: canlı yayın ekranı (ifade başına görsel) + haber alt bandı + kayan şerit.
// Etkileşim: "Sen kontrol ettin mi?" anketi, ardından yorum çağrısı.

const NAVY = "#0E1A2B";
const RED = "#E11D2E";
const out = Easing.bezier(0.22, 1, 0.36, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const rows = (s: string, max = 11) => {
  const r: string[] = [];
  let cur = "";
  s.split(" ").forEach((w) => {
    if ((cur + " " + w).trim().length > max && cur) {
      r.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  });
  if (cur) r.push(cur);
  return r.slice(0, 3).join("\n");
};
const short = (s: string, n = 58) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n)) + "…");

export const Haber: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const story = React.useMemo(() => (timeline ? buildStory(timeline) : null), [timeline]);
  if (!timeline || !story) return null;
  const u = width / 1080;
  const time = frame / fps;
  const INTRO = 2.2;
  const inCta = time >= story.ctaStart;
  const quizEnd = story.ctaStart + 4.6;

  const pi = Math.max(0, story.phrases.findIndex((p, i) => time >= p.start && time < (story.phrases[i + 1]?.start ?? Infinity)));
  const ph = story.phrases[pi];
  const local = time - ph.start;
  const tIn = interpolate(local, [0, 0.4], [0, 1], { ...clamp, easing: out });
  const prev = pi > 0 ? story.phrases[pi - 1] : null;
  const screenIn = interpolate(time, [INTRO - 0.4, INTRO], [0, 1], { ...clamp, easing: out });

  const STRAP_FROM = Math.round((INTRO - 0.2) * fps);
  const items = story.sentences.map((s, i) => {
    const p = story.phrases.find((x) => x.start >= s.start - 0.01) ?? story.phrases[0];
    return {
      at: Math.max(0, Math.round(s.start * fps) - STRAP_FROM),
      tab: p.visual.label.split(" → ").pop(),
      headline: short(s.text),
      sub: `HUKUK MASASI · ${String(i + 1).padStart(2, "0")}`,
      source: "Kaynak · Hak Rehberi",
    };
  });

  const ticker = Array.from(new Set(story.phrases.map((p) => p.visual.label.split(" → ").pop()))).join("   •   ");
  const capWords = ph.words;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <DotBg />

      {/* üst bant */}
      <div style={{ position: "absolute", left: 50 * u, right: 50 * u, top: 90 * u, display: "flex", alignItems: "center", gap: 20 * u }}>
        <div style={{ background: RED, color: "#fff", fontFamily: "Inter", fontWeight: 900, fontSize: 40 * u, padding: `${8 * u}px ${22 * u}px`, letterSpacing: 2 * u, transform: `skewX(-8deg)` }}>SON DAKİKA</div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 * u, fontFamily: "Inter", fontWeight: 800, fontSize: 32 * u, color: NAVY }}>
          <div style={{ width: 20 * u, height: 20 * u, borderRadius: "50%", background: RED, opacity: Math.floor(frame / 15) % 2 ? 1 : 0.25 }} />
          CANLI
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ fontFamily: "IBMPlexMono", fontWeight: 700, fontSize: 30 * u, color: "#6B7280" }}>HUKUK MASASI</div>
      </div>

      {/* canlı yayın ekranı */}
      {!inCta && (
        <div style={{ position: "absolute", left: 60 * u, top: 220 * u, width: 960 * u, height: 760 * u, borderRadius: 40 * u, background: "#fff", border: `${10 * u}px solid ${NAVY}`, boxShadow: `0 ${30 * u}px ${70 * u}px #0E1A2B33`, overflow: "hidden", opacity: screenIn, transform: `scale(${0.92 + 0.08 * screenIn})` }}>
          {prev && tIn < 1 && (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${-tIn * 100}%)` }}>
              <VisualView v={prev.visual} t={time - prev.start} cta={story.ctaWord} u={u * 1.05} />
            </div>
          )}
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${(1 - tIn) * 100}%)` }}>
            <VisualView v={ph.visual} t={local} cta={story.ctaWord} u={u * 1.05} />
          </div>
          {/* tarama çizgisi */}
          <div style={{ position: "absolute", left: 0, right: 0, top: `${((time * 30) % 100).toFixed(1)}%`, height: 60 * u, background: "linear-gradient(#ffffff00, #2F6BFF14, #ffffff00)" }} />
          <div style={{ position: "absolute", left: 28 * u, top: 24 * u, display: "flex", alignItems: "center", gap: 10 * u, background: "#0E1A2BDD", color: "#fff", padding: `${6 * u}px ${16 * u}px`, borderRadius: 10 * u, fontFamily: "Inter", fontWeight: 800, fontSize: 26 * u }}>
            <div style={{ width: 14 * u, height: 14 * u, borderRadius: "50%", background: RED, opacity: Math.floor(frame / 12) % 2 ? 1 : 0.3 }} /> CANLI
          </div>
          <div style={{ position: "absolute", right: 28 * u, top: 24 * u, fontFamily: "IBMPlexMono", fontWeight: 700, fontSize: 26 * u, color: NAVY }}>
            {String(pi + 1).padStart(2, "0")}/{String(story.phrases.length).padStart(2, "0")}
          </div>
        </div>
      )}

      {/* kelime kelime altyazı */}
      {!inCta || time >= quizEnd ? (
        <div style={{ position: "absolute", left: 60 * u, right: 60 * u, top: (inCta ? 1000 : 1040) * u, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `${8 * u}px ${20 * u}px` }}>
          {capWords.map((w, k) => {
            const on = time >= w.start;
            const active = on && time < w.end + 0.05;
            const e = emphOf(w.text, story.ctaWord);
            const p = interpolate(time - w.start, [0, 0.2], [0, 1], { ...clamp, easing: out });
            return (
              <span key={k} style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 80 * u, lineHeight: 1.15, color: active ? "#fff" : e ? RED : NAVY, background: active ? (e ? RED : NAVY) : "transparent", padding: `0 ${12 * u}px`, borderRadius: 10 * u, opacity: 0.2 + 0.8 * p, transform: `translateY(${(1 - p) * 20 * u}px)` }}>
                {w.text}
              </span>
            );
          })}
        </div>
      ) : null}

      {/* haber alt bandı (kütüphane) */}
      <Clip style={{ transform: "scale(1.45)", transformOrigin: "50% 70%" }} motion="newsStrap" from={STRAP_FROM} dur={(story.ctaStart - INTRO + 0.2) * fps} props={{ items, channel: "HAK REHBERİ", backdrop: "none", inAt: 0, outAt: 0, accent: "#FFD400", disclaimer: "" }} />

      {/* kayan şerit */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 90 * u, background: NAVY, display: "flex", alignItems: "center", overflow: "hidden" }}>
        <div style={{ background: RED, height: "100%", display: "flex", alignItems: "center", padding: `0 ${24 * u}px`, fontFamily: "Inter", fontWeight: 900, fontSize: 32 * u, color: "#fff", zIndex: 2 }}>HUKUK</div>
        <div style={{ whiteSpace: "nowrap", fontFamily: "Inter", fontWeight: 800, fontSize: 34 * u, color: "#fff", transform: `translateX(${-((time * 160 * u) % (2400 * u))}px)`, paddingLeft: 30 * u }}>
          {`${ticker}   •   ${ticker}   •   ${ticker}`}
        </div>
      </div>

      {/* GİRİŞ: mekanik tabela */}
      <Clip
        motion="splitFlapBoard"
        from={0}
        dur={INTRO * fps}
        style={{ opacity: interpolate(time, [INTRO - 0.3, INTRO], [1, 0], clamp), transform: `translateY(${-120 * u}px)` }}
        props={{ messages: [rows(story.hookLine, 12)], columns: 12, title: "SON DAKİKA · HUKUK", accentRows: [0], flipFrames: 2, maxFlips: 7, colStagger: 1, rowStagger: 3, jitter: 2, startAt: 2, hold: 400, uppercase: false, background: "transparent", cellBg: "#16181F", ink: "#FFFFFF", accent: RED, alphabet: " ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ0123456789.:-!?'/&," }}
      />

      {/* ANKET (etkileşim) */}
      {inCta && time < quizEnd && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 560 * u, display: "flex", justifyContent: "center", transform: `scale(${0.8 + 0.05 * Math.sin(time * 4)})` }}>
          <VisualView v={{ kind: "picto", id: "question", label: "" }} t={time - story.ctaStart} cta={null} u={u} />
        </div>
      )}
      {inCta && (
        <Clip
          motion="quizQuestionReveal"
          from={story.ctaStart * fps}
          dur={4.6 * fps}
          props={{ label: "ANKET", question: "Sen hiç kontrol ettin mi?", options: ["Evet, kontrol ettim", "Hayır, şimdi bakacağım"], correct: 1, timerSeconds: 2.5, background: "transparent", ink: NAVY, accent: RED, accent2: "#F59E0B", card: "#F1F4F9", startAt: 0, speed: 1.6 }}
        />
      )}
      {inCta && time >= quizEnd && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 360 * u, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 * u, transform: `scale(${interpolate(time - quizEnd, [0, 0.35], [0.6, 1], { ...clamp, easing: out })})` }}>
            <div style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 56 * u, color: NAVY, letterSpacing: 3 * u }}>YORUMLARA YAZ</div>
            <div style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 200 * u, color: "#fff", background: RED, padding: `0 ${50 * u}px`, borderRadius: 30 * u, transform: `skewX(-6deg) scale(${1 + 0.03 * Math.sin(time * 7)})` }}>{trUp(story.ctaWord ?? "")}</div>
          </div>
          <CommentPointer t={time - quizEnd - 0.4} color={RED} u={u} width={width} height={height} />
        </>
      )}

      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.6} />
    </AbsoluteFill>
  );
};
