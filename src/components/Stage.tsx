import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Theme } from "../themes";
import type { Beat } from "../types";
import { ICONS } from "./Icons";

// Ortadaki çizim alanı: her vuruşta yeni çizim, giriş/çıkış geçişi,
// sürekli süzülme ve etrafında dönen parçacıklar.
export const Stage: React.FC<{ beat: Beat; index: number; theme: Theme; size: number; cx: number; cy: number }> = ({
  beat,
  index,
  theme,
  size,
  cx,
  cy,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const startF = beat.start * fps;
  const endF = beat.end * fps;
  const local = frame - startF;
  const t = local / fps;

  const enter = spring({ frame: local, fps, config: { damping: 11, stiffness: 120, mass: 0.8 } });
  const exit = interpolate(frame, [endF - 7, endF], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dir = index % 2 === 0 ? 1 : -1;

  const scale = (0.35 + 0.65 * enter) * (1 + exit * 0.35);
  const rot = (1 - enter) * -18 * dir + Math.sin(t * 1.7) * 2.5;
  const floatY = Math.sin(t * 2.1) * size * 0.025;
  const opacity = enter * (1 - exit);
  const Icon = ICONS[beat.icon];

  const orbit = Array.from({ length: 8 }).map((_, i) => {
    const a = (i / 8) * Math.PI * 2 + t * (0.6 + (i % 3) * 0.15) * dir;
    const r = size * (0.56 + 0.05 * Math.sin(t * 2 + i));
    return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.82, i };
  });

  const chip = spring({ frame: local - 6, fps, config: { damping: 14 } });

  return (
    <div style={{ position: "absolute", left: cx - size / 2, top: cy - size / 2, width: size, height: size, opacity }}>
      {/* arka disk */}
      <div
        style={{
          position: "absolute",
          inset: size * 0.06,
          borderRadius: "50%",
          background: theme.soft,
          transform: `scale(${(0.6 + 0.4 * enter) * (1 + 0.03 * Math.sin(t * 3))})`,
          boxShadow: `0 ${size * 0.04}px ${size * 0.12}px ${theme.accent}22`,
        }}
      />
      {orbit.map((o) => (
        <div
          key={o.i}
          style={{
            position: "absolute",
            left: size / 2 + o.x - size * 0.018,
            top: size / 2 + o.y - size * 0.018,
            width: size * 0.036,
            height: size * 0.036,
            borderRadius: o.i % 3 === 0 ? "50%" : o.i % 3 === 1 ? 4 : "50%",
            border: o.i % 3 === 2 ? `${size * 0.008}px solid ${theme.accent}` : "none",
            background: o.i % 3 === 2 ? "transparent" : o.i % 2 ? theme.accent : theme.accent2,
            transform: `scale(${enter * (0.7 + 0.3 * Math.sin(t * 4 + o.i))}) rotate(${t * 90 + o.i * 20}deg)`,
            opacity: 0.8,
          }}
        />
      ))}
      <svg
        viewBox="0 0 400 400"
        width={size}
        height={size}
        style={{ position: "absolute", inset: 0, transform: `translateY(${floatY}px) rotate(${rot}deg) scale(${scale})` }}
      >
        <Icon t={t} th={theme} />
      </svg>
      {beat.keyword && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: size * 0.97,
            transform: `translate(-50%, 0) scale(${chip}) rotate(${(1 - chip) * 8 * dir}deg)`,
            background: theme.ink,
            color: "#fff",
            fontFamily: theme.bodyFont,
            fontWeight: 800,
            fontSize: size * 0.07,
            letterSpacing: size * 0.004,
            padding: `${size * 0.018}px ${size * 0.05}px`,
            borderRadius: size * 0.05,
            whiteSpace: "nowrap",
            boxShadow: `${size * 0.012}px ${size * 0.012}px 0 ${theme.accent}`,
          }}
        >
          {beat.keyword}
        </div>
      )}
    </div>
  );
};
