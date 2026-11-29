import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { VisualView } from "./Pro";
import { buildStory, clean, Clip, CommentPointer, DotBg, emphOf, trUp } from "../viral/common";
import type { VideoProps } from "../types";

// V3 · KANUN DİYOR Kİ — yüksek enerjili kinetik tipografi
// Giriş: "KANUN DİYOR Kİ" şifre çözme efektiyle belirir + darbe.
// Gövde: her ifade ekrana çarpan dev kelimelerle (kütüphane kinetic-type-slam),
// üstte ifadeye uygun görsel rozeti, vurgu kelimelerinde darbe/flaş.
// Sonuç: dev yorum kelimesi + yorum butonunu gösteren ok.

const NAVY = "#0E1A2B";
const RED = "#E5243B";
const out = Easing.bezier(0.22, 1, 0.36, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Kanun: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const story = React.useMemo(() => (timeline ? buildStory(timeline) : null), [timeline]);
  if (!timeline || !story) return null;
  const u = width / 1080;
  const time = frame / fps;
  const INTRO = 1.3;
  const inCta = time >= story.ctaStart;

  const pi = Math.max(0, story.phrases.findIndex((p, i) => time >= p.start && time < (story.phrases[i + 1]?.start ?? Infinity)));
  const ph = story.phrases[pi];
  const local = time - ph.start;
  const badgeIn = interpolate(local, [0, 0.35], [0, 1], { ...clamp, easing: out });
  const afterIntro = interpolate(time, [INTRO - 0.2, INTRO + 0.2], [0, 1], { ...clamp, easing: out });

  const emphWords = timeline.words.filter((w) => {
    const e = emphOf(w.text, story.ctaWord);
    return e === "money" || e === "danger";
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <DotBg color="#D5DBE4" drift={[22, 0]} />

      {/* ifade görseli rozeti */}
      <div style={{ position: "absolute", left: 540 * u - 260 * u, top: 170 * u, width: 520 * u, height: 520 * u, opacity: afterIntro, transform: `scale(${(0.6 + 0.4 * badgeIn) * (1 + 0.02 * Math.sin(time * 3))}) rotate(${(1 - badgeIn) * -20}deg)` }}>
        <svg width={520 * u} height={520 * u} style={{ position: "absolute", inset: 0 }}>
          <circle cx={260 * u} cy={260 * u} r={250 * u} fill="#fff" stroke={NAVY} strokeWidth={8 * u} />
          <circle cx={260 * u} cy={260 * u} r={232 * u} fill="none" stroke={RED} strokeWidth={10 * u} strokeDasharray={`${40 * u} ${22 * u}`} transform={`rotate(${time * 40} ${260 * u} ${260 * u})`} />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ transform: `scale(${420 / 620})` }}>
            <VisualView v={ph.visual} t={local} cta={story.ctaWord} u={u} />
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 710 * u, textAlign: "center", opacity: afterIntro * badgeIn }}>
        <span style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 36 * u, letterSpacing: 8 * u, color: "#fff", background: NAVY, padding: `${8 * u}px ${24 * u}px` }}>{ph.visual.label}</span>
      </div>

      {/* ifade başına kinetik tipografi (kütüphane) */}
      <AbsoluteFill style={{ transform: `translateY(${330 * u}px)` }}>
        {story.phrases.map((p, i) => {
          const from = Math.max(p.start, INTRO);
          const to = story.phrases[i + 1]?.start ?? timeline.duration + 1;
          if (to <= from) return null;
          const ws = p.words.map((w) => trUp(clean(w.text)));
          const ai = p.words.findIndex((w) => emphOf(w.text, story.ctaWord));
          const durF = (to - from) * fps;
          const beat = Math.max(4, Math.min(12, Math.round((p.end - p.start) * fps / ws.length)));
          return (
            <Clip
              key={i}
              motion="kineticTypeSlam"
              from={from * fps}
              dur={durF}
              props={{ lines: [{ text: ws.join(" "), accent: ai >= 0 ? ai : -1, at: 0 }], layout: ws.length > 3 ? "fill" : "stack", beatFrames: beat, holdBeats: 40, font: "display", uppercase: false, capHeight: 0.1, entryScale: 1.3, push: 0, shake: 6, flash: true, showIndex: false, background: "transparent", ink: NAVY, accent: RED, tracking: -0.02 }}
              style={{ transform: "scale(0.62)" }}
            />
          );
        })}
      </AbsoluteFill>

      {/* vurgu kelimelerinde darbe */}
      {emphWords.map((w, i) => (
        <Clip key={i} motion="impactFrame" from={w.start * fps} dur={12} props={{ scene: false, at: [0], strength: 0.55, ramp: 0, flash: "white", lines: true, chroma: true, background: "transparent", accent: RED }} />
      ))}

      {/* GİRİŞ */}
      <Clip
        motion="textScrambleDecode"
        from={0}
        dur={INTRO * fps}
        props={{ text: "KANUN\nDİYOR Kİ", eyebrow: "HUKUKİ BİLGİ ÇÖZÜLÜYOR", showProgress: true, charset: "letters", order: "center", font: "display", size: 190, revealFrames: 20, scrambleEvery: 2, exit: "scramble", exitFrames: 7, startAt: 0, background: "transparent", ink: NAVY, accent: RED, dim: "#9AA4B2", align: "center" }}
      />
      <Clip motion="impactFrame" from={22} dur={14} props={{ scene: false, at: [0], strength: 1, flash: "both", lines: true, chroma: true, background: "transparent", accent: RED }} />

      {/* CTA */}
      {inCta && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 170 * u, height: 560 * u, background: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 * u }}>
            <div style={{ fontFamily: "ArchivoBlack", fontSize: 64 * u, color: NAVY, letterSpacing: 2 * u, opacity: interpolate(time - story.ctaStart, [0, 0.3], [0, 1], clamp) }}>YORUMA YAZ</div>
            <div style={{ fontFamily: "ArchivoBlack", fontSize: 230 * u, color: RED, lineHeight: 1, transform: `scale(${interpolate(time - story.ctaStart, [0, 0.15, 0.25], [2.4, 0.95, 1], clamp) * (1 + 0.03 * Math.sin(time * 8))}) rotate(-3deg)`, textShadow: `${10 * u}px ${10 * u}px 0 ${NAVY}` }}>{trUp(story.ctaWord ?? "")}</div>
          </div>
          <CommentPointer t={time - story.ctaStart - 0.6} color={RED} u={u} width={width} height={height} />
        </>
      )}

      {/* alt ilerleme */}
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 14 * u, width: `${(time / (timeline.duration + 0.8)) * 100}%`, background: RED }} />

      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.55} />
    </AbsoluteFill>
  );
};
