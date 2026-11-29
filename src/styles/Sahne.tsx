import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneView, type Scene } from "../scene/SceneView";
import type { IconData } from "../scene/AnimIcon";
import type { VideoProps } from "../types";

// SAHNE · plan tabanlı kurumsal stil
// data/plans/<id>.json içindeki sahne planını (yoksa otomatik planı) oynatır.
// Görseller: Tabler (MIT) ikonları, anlamına göre canlandırılır.

const NAVY = "#0E1A2B";
const BLUE = "#2F6BFF";
const GOLD = "#F5B300";
const out = Easing.bezier(0.22, 1, 0.36, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CARD = 640;

export const Sahne: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  if (!timeline) return null;
  const tl = timeline as typeof timeline & { scenes: Scene[]; icons: Record<string, IconData> };
  const { words, scenes, icons, ctaWord } = tl;
  const u = width / 1080;
  const time = frame / fps;

  const si = Math.max(0, scenes.findIndex((s, i) => time >= s.start && time < (scenes[i + 1]?.start ?? Infinity)));
  const sc = scenes[si];
  const local = time - sc.start;
  const prev = si > 0 ? scenes[si - 1] : null;
  const tIn = interpolate(local, [0, 0.45], [0, 1], { ...clamp, easing: out });
  const ctaIdx = scenes.findIndex((s) => s.template === "cta");
  const ctaStart = ctaIdx >= 0 ? scenes[ctaIdx].start : Infinity;

  const cardY = 250 * u;
  const cardX = (width - CARD * u) / 2;
  const float = Math.sin(time * 1.4) * 8 * u;
  const label = sc.template === "cta" ? "" : sc.label ?? "";
  const labelIn = interpolate(local, [0.1, 0.5], [0, 1], { ...clamp, easing: out });
  const capWords = words.slice(sc.first, sc.last + 1);
  const capIn = interpolate(local, [0, 0.35], [0, 1], { ...clamp, easing: out });
  const dotGap = 40 * u;

  return (
    <AbsoluteFill style={{ background: "#fff", overflow: "hidden", fontFamily: "Inter" }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="sd" x={(time * 8 * u) % dotGap} y={(time * 5 * u) % dotGap} width={dotGap} height={dotGap} patternUnits="userSpaceOnUse">
            <circle cx={dotGap / 2} cy={dotGap / 2} r={2.2 * u} fill="#E2E7EF" />
          </pattern>
          <radialGradient id="sglow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={BLUE} stopOpacity={0.1} />
            <stop offset="100%" stopColor={BLUE} stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect width={width} height={height} fill="url(#sd)" />
        <circle cx={width / 2 + Math.sin(time * 0.5) * 60 * u} cy={cardY + (CARD / 2) * u} r={(580 + 30 * Math.sin(time)) * u} fill="url(#sglow)" />
      </svg>

      {/* üst bar */}
      <div style={{ position: "absolute", left: 70 * u, right: 70 * u, top: 90 * u, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontSize: 32 * u, fontWeight: 800, color: NAVY, letterSpacing: 3 * u }}>HAK REHBERİ</div>
        <div style={{ fontSize: 30 * u, fontWeight: 700, color: "#8A94A6" }}>
          {String(si + 1).padStart(2, "0")} / {String(scenes.length).padStart(2, "0")}
        </div>
      </div>
      <div style={{ position: "absolute", left: 70 * u, right: 70 * u, top: 160 * u, height: 6 * u, borderRadius: 3 * u, background: "#EEF1F6" }}>
        <div style={{ width: `${(frame / durationInFrames) * 100}%`, height: "100%", borderRadius: 3 * u, background: BLUE }} />
      </div>

      {/* sahne kartı */}
      <div style={{ position: "absolute", left: cardX, top: cardY + float, width: CARD * u, height: CARD * u, borderRadius: 56 * u, background: "#fff", boxShadow: `0 ${30 * u}px ${80 * u}px #0E1A2B1A, 0 ${4 * u}px ${12 * u}px #0E1A2B0D`, transform: `rotate(${Math.sin(time * 0.9) * 0.6}deg)`, overflow: "hidden" }}>
        {prev && tIn < 1 && (
          <div style={{ position: "absolute", inset: 0, transform: `translateX(${-tIn * 50}%) scale(${1 - tIn * 0.15})`, opacity: 1 - tIn }}>
            <SceneView s={prev} t={time - prev.start} icons={icons} u={u} size={CARD * u} ctaWord={ctaWord} />
          </div>
        )}
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - tIn) * 50}%) scale(${0.85 + 0.15 * tIn})`, opacity: tIn }}>
          <SceneView s={sc} t={local} icons={icons} u={u} size={CARD * u} ctaWord={ctaWord} />
        </div>
      </div>

      {/* etiket */}
      {label && (
        <div style={{ position: "absolute", left: 0, right: 0, top: cardY + CARD * u + 56 * u, display: "flex", justifyContent: "center", alignItems: "center", gap: 24 * u, opacity: labelIn, transform: `translateY(${(1 - labelIn) * 20 * u}px)` }}>
          <div style={{ width: 60 * u * labelIn, height: 4 * u, background: BLUE }} />
          <div style={{ fontSize: 38 * u, fontWeight: 800, color: BLUE, letterSpacing: 7 * u }}>{label}</div>
          <div style={{ width: 60 * u * labelIn, height: 4 * u, background: BLUE }} />
        </div>
      )}

      {/* altyazı */}
      <div style={{ position: "absolute", left: 80 * u, right: 80 * u, top: 1160 * u, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `${6 * u}px ${22 * u}px`, opacity: capIn, transform: `translateY(${(1 - capIn) * 30 * u}px)` }}>
        {capWords.map((w, k) => {
          const on = time >= w.start;
          const active = on && time < w.end + 0.05;
          const p = interpolate(time - w.start, [0, 0.25], [0, 1], { ...clamp, easing: out });
          return (
            <span key={k} style={{ position: "relative", fontSize: 84 * u, fontWeight: 800, lineHeight: 1.18, color: active ? BLUE : NAVY, opacity: 0.22 + 0.78 * p }}>
              {w.text}
              <span style={{ position: "absolute", left: 0, bottom: 2 * u, height: 8 * u, borderRadius: 4 * u, width: `${(active ? p : 0) * 100}%`, background: GOLD }} />
            </span>
          );
        })}
      </div>

      {/* kalıcı CTA şeridi */}
      {ctaWord && time >= ctaStart && (() => {
        const s = interpolate(time - ctaStart, [0, 0.5], [0, 1], { ...clamp, easing: out });
        return (
          <div style={{ position: "absolute", left: 70 * u, right: 70 * u, top: 1580 * u, height: 150 * u, borderRadius: 75 * u, background: NAVY, display: "flex", alignItems: "center", padding: `0 ${50 * u}px`, transform: `translateY(${(1 - s) * 200 * u}px) scale(${1 + 0.03 * Math.sin(time * 6)})`, opacity: s }}>
            <div style={{ flex: 1, fontSize: 46 * u, fontWeight: 700, color: "#fff" }}>
              Yorumlara <span style={{ color: GOLD, fontWeight: 900 }}>{ctaWord}</span> yaz
            </div>
            <div style={{ fontSize: 60 * u, color: "#fff", transform: `translateX(${Math.sin(time * 6) * 6 * u}px)` }}>→</div>
          </div>
        );
      })()}

      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.5} />
    </AbsoluteFill>
  );
};
