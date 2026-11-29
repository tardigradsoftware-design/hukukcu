import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneView, type Scene } from "../scene/SceneView";
import type { IconData } from "../scene/AnimIcon";
import type { VideoProps } from "../types";

// BÖLÜM · bölünmüş ekran
// Bir yarı dev tipografi (konuşulan ifade), diğer yarı görsel.
// Her sahnede yarılar yer değiştirir; renkli blok silme geçişi.

const NAVY = "#0E1A2B";
const COLS = ["#2F6BFF", "#0E1A2B", "#E5243B", "#12B76A", "#F5B300"];
const out = Easing.bezier(0.22, 1, 0.36, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Bolum: React.FC<VideoProps> = ({ timeline }) => {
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
  const col = COLS[si % COLS.length];
  const textTop = si % 2 === 0; // yazı üstte mi
  const H = height / 2;
  const wipe = interpolate(local, [0, 0.22, 0.45], [0, 1, 2], clamp); // 0-1 kapanır, 1-2 açılır
  const reveal = interpolate(local, [0.2, 0.55], [0, 1], { ...clamp, easing: out });
  const ws = words.slice(sc.first, sc.last + 1);
  const big = ws.length <= 3 ? 150 : ws.length <= 5 ? 118 : 96;
  const dotGap = 40 * u;

  const TextHalf = (
    <div style={{ position: "absolute", left: 0, right: 0, top: textTop ? 0 : H, height: H, background: col, display: "flex", alignItems: "center", padding: `0 ${70 * u}px` }}>
      <svg width={width} height={H} style={{ position: "absolute", inset: 0, opacity: 0.12 }}>
        <defs>
          <pattern id="bd2" x={(time * 20 * u) % dotGap} y={0} width={dotGap} height={dotGap} patternUnits="userSpaceOnUse">
            <circle cx={dotGap / 2} cy={dotGap / 2} r={3 * u} fill="#fff" />
          </pattern>
        </defs>
        <rect width={width} height={H} fill="url(#bd2)" />
      </svg>
      <div style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: `0 ${24 * u}px`, transform: `translateY(${(1 - reveal) * 60 * u}px)`, opacity: reveal }}>
        {sc.label && sc.template !== "cta" && <div style={{ width: "100%", fontFamily: "Inter", fontWeight: 800, fontSize: 36 * u, letterSpacing: 6 * u, color: "#ffffffcc", marginBottom: 16 * u }}>{sc.label}</div>}
        {ws.map((w, k) => {
          const on = time >= w.start;
          const active = on && time < w.end + 0.05;
          const p = interpolate(time - w.start, [0, 0.2], [0, 1], { ...clamp, easing: out });
          return (
            <span key={k} style={{ fontFamily: "ArchivoBlack", fontSize: big * u, lineHeight: 1.02, color: active ? "#FFE14D" : "#fff", opacity: on ? 1 : 0.25, transform: `translateY(${(1 - p) * 30 * u}px)`, display: "inline-block", letterSpacing: -2 * u }}>
              {w.text.toLocaleUpperCase("tr-TR")}
            </span>
          );
        })}
      </div>
    </div>
  );

  const VisualHalf = (
    <div style={{ position: "absolute", left: 0, right: 0, top: textTop ? H : 0, height: H, background: "#fff", overflow: "hidden" }}>
      <svg width={width} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="bd1" x={0} y={(time * 10 * u) % dotGap} width={dotGap} height={dotGap} patternUnits="userSpaceOnUse">
            <circle cx={dotGap / 2} cy={dotGap / 2} r={2.4 * u} fill="#DDE3EC" />
          </pattern>
        </defs>
        <rect width={width} height={H} fill="url(#bd1)" />
      </svg>
      <div style={{ position: "absolute", left: (width - 860 * u) / 2, top: (H - 860 * u) / 2, transform: `scale(${0.8 + 0.2 * reveal}) rotate(${(1 - reveal) * (textTop ? 6 : -6)}deg)`, opacity: reveal }}>
        <SceneView s={sc} t={local} icons={icons} u={u * 1.3} size={860 * u} ctaWord={ctaWord} />
      </div>
    </div>
  );

  return (
    <AbsoluteFill style={{ background: "#fff", overflow: "hidden" }}>
      {VisualHalf}
      {TextHalf}
      {/* blok silme geçişi */}
      {si > 0 && wipe < 2 && (
        <div style={{ position: "absolute", left: 0, top: 0, width, height, background: COLS[(si + 2) % COLS.length], transform: wipe <= 1 ? `translateY(${(1 - wipe) * 100}%)` : `translateY(${-(wipe - 1) * 100}%)` }} />
      )}
      {/* orta çizgi */}
      <div style={{ position: "absolute", left: 0, right: 0, top: H - 6 * u, height: 12 * u, background: NAVY }} />
      <div style={{ position: "absolute", left: 60 * u, top: H - 36 * u, height: 72 * u, padding: `0 ${26 * u}px`, borderRadius: 36 * u, background: NAVY, color: "#fff", display: "flex", alignItems: "center", fontFamily: "Inter", fontWeight: 900, fontSize: 32 * u }}>
        {String(si + 1).padStart(2, "0")} / {String(scenes.length).padStart(2, "0")}
      </div>
      <div style={{ position: "absolute", left: 0, top: H - 6 * u, height: 12 * u, width: `${(frame / durationInFrames) * 100}%`, background: "#FFE14D" }} />

      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.5} />
    </AbsoluteFill>
  );
};
