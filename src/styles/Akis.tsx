import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneView, type Scene } from "../scene/SceneView";
import type { IconData } from "../scene/AnimIcon";
import type { VideoProps } from "../types";

// AKIŞ · dikey akış şeması
// Her sahne bir düğüm kartı; düğümler çizgiyle bağlanır, kamera aşağı kayar.
// Geçmiş adımlar yukarıda soluk kalır, izleyici "yolculuğu" görür.

const NAVY = "#0E1A2B";
const BLUE = "#2F6BFF";
const GOLD = "#F5B300";
const out = Easing.bezier(0.22, 1, 0.36, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const NODE_H = 520;
const GAP = 150;

export const Akis: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  if (!timeline) return null;
  const tl = timeline as typeof timeline & { scenes: Scene[]; icons: Record<string, IconData> };
  const { words, scenes, icons, ctaWord } = tl;
  const u = width / 1080;
  const time = frame / fps;
  const si = Math.max(0, scenes.findIndex((s, i) => time >= s.start && time < (scenes[i + 1]?.start ?? Infinity)));
  const yOf = (i: number) => 260 + i * (NODE_H + GAP);
  // kamera: geçerli düğümü ekranın ortasına getir (yumuşak)
  const p = interpolate(time - scenes[si].start, [0, 0.6], [0, 1], { ...clamp, easing: out });
  const target = (i: number) => Math.max(0, yOf(i) + NODE_H / 2 - 820);
  const scroll = si > 0 ? target(si - 1) + (target(si) - target(si - 1)) * p : target(0);
  const dotGap = 44 * u;

  return (
    <AbsoluteFill style={{ background: "#fff", overflow: "hidden", fontFamily: "Inter" }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="ad" x={0} y={(-scroll * u * 0.5) % dotGap} width={dotGap} height={dotGap} patternUnits="userSpaceOnUse">
            <circle cx={dotGap / 2} cy={dotGap / 2} r={2.4 * u} fill="#E0E5EE" />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#ad)" />
      </svg>

      <div style={{ position: "absolute", left: 0, top: -scroll * u, width, height: yOf(scenes.length) * u }}>
        {/* bağlantı çizgisi */}
        <svg width={width} height={yOf(scenes.length) * u} style={{ position: "absolute", inset: 0 }}>
          {scenes.map((s, i) => {
            if (i === 0) return null;
            const y1 = (yOf(i - 1) + NODE_H) * u;
            const y2 = yOf(i) * u;
            const d = interpolate(time - s.start, [-0.3, 0.1], [0, 1], { ...clamp, easing: out });
            const dot = ((time * 1.2) % 1) * (y2 - y1);
            return (
              <g key={i}>
                <line x1={540 * u} y1={y1} x2={540 * u} y2={y1 + (y2 - y1) * d} stroke={time >= s.start ? BLUE : "#CBD5E1"} strokeWidth={8 * u} strokeLinecap="round" />
                {time >= s.start && <circle cx={540 * u} cy={y1 + dot} r={10 * u} fill={GOLD} />}
                <path d={`M ${520 * u} ${y2 - 24 * u} L ${540 * u} ${y2 - 4 * u} L ${560 * u} ${y2 - 24 * u}`} fill="none" stroke={BLUE} strokeWidth={8 * u} strokeLinecap="round" strokeLinejoin="round" opacity={d} />
              </g>
            );
          })}
        </svg>

        {scenes.map((s, i) => {
          if (time < s.start - 0.4) return null;
          const local = time - s.start;
          const inP = interpolate(local, [-0.3, 0.3], [0, 1], { ...clamp, easing: out });
          const cur = i === si;
          const past = i < si;
          const ws = words.slice(s.first, s.last + 1);
          return (
            <div key={i} style={{ position: "absolute", left: 60 * u, top: yOf(i) * u, width: 960 * u, height: NODE_H * u, borderRadius: 44 * u, background: "#fff", border: `${(cur ? 6 : 3) * u}px solid ${cur ? BLUE : "#E2E8F0"}`, boxShadow: cur ? `0 ${30 * u}px ${70 * u}px #2F6BFF2a` : `0 ${10 * u}px ${24 * u}px #0E1A2B10`, opacity: inP * (past ? 0.45 : 1), transform: `translateX(${(1 - inP) * (i % 2 ? 300 : -300) * u}px) scale(${cur ? 1 : 0.94})`, display: "flex", alignItems: "center", overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 30 * u, top: 26 * u, width: 64 * u, height: 64 * u, borderRadius: "50%", background: cur ? BLUE : "#CBD5E1", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 32 * u }}>{i + 1}</div>
              <div style={{ width: 420 * u, height: 420 * u, flexShrink: 0, marginLeft: 20 * u }}>
                <SceneView s={s} t={local} icons={icons} u={u * 0.7} size={420 * u} ctaWord={ctaWord} />
              </div>
              <div style={{ flex: 1, paddingRight: 40 * u }}>
                {s.label && s.template !== "cta" && <div style={{ fontWeight: 900, fontSize: 34 * u, letterSpacing: 4 * u, color: BLUE, marginBottom: 14 * u }}>{s.label}</div>}
                <div style={{ display: "flex", flexWrap: "wrap", gap: `${2 * u}px ${12 * u}px` }}>
                  {ws.map((w, k) => {
                    const on = time >= w.start;
                    const active = on && time < w.end + 0.05;
                    return (
                      <span key={k} style={{ fontWeight: 800, fontSize: 58 * u, lineHeight: 1.15, color: active ? "#fff" : NAVY, background: active ? BLUE : "transparent", borderRadius: 10 * u, padding: `0 ${6 * u}px`, opacity: on || past ? 1 : 0.2 }}>
                        {w.text}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* sabit başlık */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 210 * u, background: "linear-gradient(#ffffff 70%, #ffffff00)" }} />
      <div style={{ position: "absolute", left: 60 * u, right: 60 * u, top: 90 * u, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontWeight: 900, fontSize: 40 * u, color: NAVY, letterSpacing: 3 * u }}>ADIM ADIM</div>
        <div style={{ display: "flex", gap: 8 * u }}>
          {scenes.map((_, i) => (
            <div key={i} style={{ width: (i === si ? 34 : 14) * u, height: 14 * u, borderRadius: 7 * u, background: i <= si ? BLUE : "#E2E8F0" }} />
          ))}
        </div>
      </div>
      {ctaWord && scenes.some((s) => s.template === "cta" && time >= s.start) && (
        <div style={{ position: "absolute", left: 60 * u, right: 60 * u, bottom: 70 * u, height: 140 * u, borderRadius: 70 * u, background: NAVY, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 48 * u, transform: `scale(${1 + 0.03 * Math.sin(time * 6)})` }}>
          Yorumlara&nbsp;<span style={{ color: GOLD, fontWeight: 900 }}>{ctaWord}</span>&nbsp;yaz
        </div>
      )}
      <div style={{ position: "absolute", left: 0, top: 0, height: 10 * u, width: `${(frame / durationInFrames) * 100}%`, background: BLUE }} />

      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.5} />
    </AbsoluteFill>
  );
};
