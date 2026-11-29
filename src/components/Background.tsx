import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Theme } from "../themes";

// Beyaz zemin + sürekli kayan nokta ızgarası + yavaş dolaşan renk lekeleri
// + her vuruşta yayılan halka. Hiçbir an durağan değil.
export const Background: React.FC<{ theme: Theme; beatFrames: number[] }> = ({ theme, beatFrames }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;
  const unit = width / 1080;
  const gap = 38 * unit;

  const driftX = (t * 14 * unit) % gap;
  const driftY = (t * 9 * unit) % gap;

  const blobs = [
    { c: theme.accent, x: 0.2, y: 0.25, r: 520, sp: 0.21, ph: 0 },
    { c: theme.accent2, x: 0.85, y: 0.6, r: 460, sp: 0.17, ph: 2 },
    { c: theme.accent, x: 0.5, y: 0.9, r: 600, sp: 0.13, ph: 4 },
  ];

  // son vuruştan beri geçen süre -> halka yayılımı
  const lastBeat = [...beatFrames].reverse().find((b) => b <= frame) ?? -999;
  const since = frame - lastBeat;
  const ring = interpolate(since, [0, 26], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#FFFFFF", overflow: "hidden" }}>
      {blobs.map((b, i) => {
        const x = (b.x + 0.08 * Math.sin(t * b.sp * 2 + b.ph)) * width;
        const y = (b.y + 0.06 * Math.cos(t * b.sp * 2.4 + b.ph)) * height;
        const r = b.r * unit * (1 + 0.08 * Math.sin(t * 0.9 + i));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - r,
              top: y - r,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${b.c}22 0%, ${b.c}00 70%)`,
            }}
          />
        );
      })}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="dots" x={driftX} y={driftY} width={gap} height={gap} patternUnits="userSpaceOnUse">
            <circle cx={gap / 2} cy={gap / 2} r={2.6 * unit} fill={theme.dot} />
          </pattern>
          <radialGradient id="vignette" cx="50%" cy="45%" r="75%">
            <stop offset="55%" stopColor="#fff" stopOpacity={0} />
            <stop offset="100%" stopColor="#fff" stopOpacity={0.9} />
          </radialGradient>
        </defs>
        <rect width={width} height={height} fill="url(#dots)" />
        <rect width={width} height={height} fill="url(#vignette)" />
        {since < 30 && (
          <circle
            cx={width / 2}
            cy={height * 0.38}
            r={ring * width * 0.75}
            fill="none"
            stroke={theme.accent}
            strokeOpacity={0.25 * (1 - ring)}
            strokeWidth={10 * unit * (1 - ring) + 1}
          />
        )}
      </svg>
    </AbsoluteFill>
  );
};
