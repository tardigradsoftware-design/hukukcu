import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneView, type Scene } from "../scene/SceneView";
import type { IconData } from "../scene/AnimIcon";
import type { VideoProps } from "../types";

// ZOOM · tam ekran sahne, kamera bir sonraki sahneye "dalar"
// Kart yok: görsel ekranı kaplar, arkasında büyük renkli geometrik alanlar,
// geçişte eski sahne kameraya doğru büyüyüp kaybolur, yenisi derinden gelir.

const NAVY = "#0E1A2B";
const PALETTE = ["#2F6BFF", "#F5B300", "#12B76A", "#E5243B", "#7C3AED", "#0EA5E9"];
const out = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Field: React.FC<{ c: string; k: number; p: number; time: number; width: number; height: number; u: number }> = ({ c, k, p, time, width, height, u }) => {
  const cy = height * 0.4;
  const cx = width / 2;
  const ring = (time * 80) % 120;
  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
      {k % 3 === 0 && <circle cx={cx} cy={cy} r={(380 + 20 * Math.sin(time * 2)) * u * p} fill={c} opacity={0.12} />}
      {k % 3 === 1 && <rect x={cx - 380 * u * p} y={cy - 380 * u * p} width={760 * u * p} height={760 * u * p} rx={120 * u} fill={c} opacity={0.12} transform={`rotate(${12 + time * 6} ${cx} ${cy})`} />}
      {k % 3 === 2 && <path d={`M ${cx} ${cy - 440 * u * p} L ${cx + 420 * u * p} ${cy + 300 * u * p} L ${cx - 420 * u * p} ${cy + 300 * u * p} Z`} fill={c} opacity={0.12} transform={`rotate(${-time * 5} ${cx} ${cy})`} />}
      <circle cx={cx} cy={cy} r={(470 + ring) * u * p} fill="none" stroke={c} strokeWidth={4 * u} opacity={0.25 * (1 - ring / 120)} />
    </svg>
  );
};

export const Zoom: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  if (!timeline) return null;
  const tl = timeline as typeof timeline & { scenes: Scene[]; icons: Record<string, IconData> };
  const { words, scenes, icons, ctaWord } = tl;
  const u = width / 1080;
  const time = frame / fps;
  const si = Math.max(0, scenes.findIndex((s, i) => time >= s.start && time < (scenes[i + 1]?.start ?? Infinity)));
  const sc = scenes[si];
  const prev = si > 0 ? scenes[si - 1] : null;
  const local = time - sc.start;
  const tIn = interpolate(local, [0, 0.5], [0, 1], { ...clamp, easing: out });
  const col = PALETTE[si % PALETTE.length];
  const pcol = PALETTE[(si + PALETTE.length - 1) % PALETTE.length];
  const S = 900 * u;
  const fp = { time, width, height, u };
  const capWords = words.slice(sc.first, sc.last + 1);

  return (
    <AbsoluteFill style={{ background: "#fff", overflow: "hidden" }}>
      {prev && tIn < 1 && (
        <AbsoluteFill style={{ transform: `scale(${1 + tIn * 2.5})`, opacity: 1 - tIn, filter: `blur(${tIn * 10 * u}px)` }}>
          <Field c={pcol} k={si - 1} p={1} {...fp} />
          <div style={{ position: "absolute", left: (width - S) / 2, top: height * 0.4 - S / 2 }}>
            <SceneView s={prev} t={time - prev.start} icons={icons} u={u * 1.4} size={S} ctaWord={ctaWord} />
          </div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ transform: `scale(${0.4 + 0.6 * tIn}) rotate(${(1 - tIn) * -8}deg)`, opacity: tIn }}>
        <Field c={col} k={si} p={tIn} {...fp} />
        <div style={{ position: "absolute", left: (width - S) / 2, top: height * 0.4 - S / 2, transform: `translateY(${Math.sin(time * 1.6) * 10 * u}px)` }}>
          <SceneView s={sc} t={local} icons={icons} u={u * 1.4} size={S} ctaWord={ctaWord} />
        </div>
      </AbsoluteFill>

      {sc.label && sc.template !== "cta" && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 120 * u, display: "flex", justifyContent: "center" }}>
          <div style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 44 * u, color: "#fff", background: col, padding: `${10 * u}px ${30 * u}px`, borderRadius: 999, letterSpacing: 4 * u, transform: `scale(${interpolate(local, [0.1, 0.4], [0.6, 1], { ...clamp, easing: out })})` }}>
            {sc.label}
          </div>
        </div>
      )}

      <div style={{ position: "absolute", left: 0, right: 0, top: 1350 * u, bottom: 0, background: "linear-gradient(#ffffff00, #ffffff 25%)" }} />
      <div style={{ position: "absolute", left: 60 * u, right: 60 * u, top: 1430 * u, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `${4 * u}px ${20 * u}px` }}>
        {capWords.map((w, k) => {
          const on = time >= w.start;
          const active = on && time < w.end + 0.05;
          const p = interpolate(time - w.start, [0, 0.18], [0, 1], { ...clamp, easing: out });
          return (
            <span key={k} style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 92 * u, lineHeight: 1.12, color: active ? col : NAVY, opacity: on ? 1 : 0.15, transform: `translateY(${(1 - p) * 30 * u}px) scale(${active ? 1.06 : 1})`, display: "inline-block", letterSpacing: -2 * u }}>
              {w.text}
            </span>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 12 * u, width: `${(frame / durationInFrames) * 100}%`, background: col }} />

      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.5} />
    </AbsoluteFill>
  );
};
