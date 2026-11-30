import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimIcon, type IconData } from "../scene/AnimIcon";
import type { Scene } from "../scene/SceneView";
import type { VideoProps } from "../types";

// SÜREÇ AKIŞI · kütüphane "flow-diagram" fikri + kendi düzenimiz
// Dikey akış şeması: her adım bir düğüm; düğümler birbirine ok ile
// bağlanır; akış aşağı kayar; mevcut adım büyür; son adımda KARAR düğümü.

const BG = "#F4F7FB";
const INK = "#0F1B2D";
const BLUE = "#2563EB";
const RED = "#DC2626";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: out });

const STEP = 330;
type FScene = Scene & { head?: string[]; dark?: boolean };

export const SurecAkis: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  if (!timeline) return null;
  const tl = timeline as typeof timeline & { scenes: FScene[]; icons: Record<string, IconData> };
  const { words, scenes, icons, ctaWord } = tl;
  const u = width / 1080;
  const time = frame / fps;
  const si = Math.max(0, scenes.findIndex((s, i) => time >= s.start && time < (scenes[i + 1]?.start ?? Infinity)));
  const sc = scenes[si];
  const lt = time - sc.start;
  const steps = scenes.filter((s) => s.template !== "cta");
  const sw = words.slice(sc.first, sc.last + 1);
  const wi = Math.max(0, sw.findIndex((w) => time < w.end + 0.05));
  const g0 = Math.floor(wi / 2) * 2;
  const pair = sw.slice(g0, g0 + 2);
  const isCta = sc.template === "cta";

  // akış: mevcut adım ekranın ortasına doğru kayar
  const curIdx = Math.min(steps.length - 1, steps.indexOf(sc) < 0 ? steps.length - 1 : steps.indexOf(sc));
  const scroll = Math.max(0, curIdx * STEP - 240) * u + ease(lt, 0, 0.5) * 0;

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="sa" width={40 * u} height={40 * u} patternUnits="userSpaceOnUse">
            <circle cx={20 * u} cy={20 * u} r={1.8 * u} fill="#D3DCEA" />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#sa)" />
      </svg>

      <div style={{ position: "absolute", left: 0, top: (300 - scroll) * u, width, height: (steps.length + 2) * STEP * u }}>
        {/* bağlantı okları */}
        <svg width={width} height={(steps.length + 2) * STEP * u} style={{ position: "absolute", inset: 0 }}>
          {steps.map((s, i) => {
            if (i === 0 || time < s.start) return null;
            const y1 = (i - 1) * STEP * u + 300 * u;
            const y2 = i * STEP * u;
            const d = ease(time, s.start, s.start + 0.45);
            return (
              <g key={i}>
                <line x1={540 * u} y1={y1} x2={540 * u} y2={y1 + (y2 - y1) * d} stroke={BLUE} strokeWidth={8 * u} strokeLinecap="round" />
                {d > 0.98 && <path d={`M ${524 * u} ${y2 - 16 * u} L ${540 * u} ${y2} L ${556 * u} ${y2 - 16 * u}`} fill="none" stroke={BLUE} strokeWidth={8 * u} strokeLinecap="round" strokeLinejoin="round" />}
              </g>
            );
          })}
        </svg>

        {steps.map((s, i) => {
          if (time < s.start - 0.2) return null;
          const p = ease(time, s.start, s.start + 0.35);
          const cur = s === sc;
          const ic = s.icons?.[0];
          const label = (s.label ?? "").split(" → ").pop() ?? "";
          return (
            <div key={i} style={{ position: "absolute", left: 120 * u, top: i * STEP * u, width: 840 * u, height: 240 * u, background: "#fff", borderRadius: 30 * u, border: `${cur ? 8 : 3}px solid ${cur ? BLUE : "#D6DEEC"}`, boxShadow: cur ? `0 ${24 * u}px ${50 * u}px #2563EB33` : `0 ${8 * u}px ${20 * u}px #0F1B2D14`, opacity: p, transform: `translateX(${(1 - p) * (i % 2 ? 200 : -200) * u}px) scale(${cur ? 1.03 : 1})`, display: "flex", alignItems: "center", gap: 30 * u, padding: `0 ${40 * u}px`, boxSizing: "border-box" }}>
              <div style={{ width: 56 * u, height: 56 * u, borderRadius: "50%", background: cur ? BLUE : "#CBD5E1", color: "#fff", fontFamily: "Inter", fontWeight: 900, fontSize: 30 * u, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{i + 1}</div>
              {ic && <AnimIcon name={ic} data={icons[ic]} t={time - s.start} size={140 * u} color={INK} accent={RED} />}
              <div style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 44 * u, color: INK, lineHeight: 1.1 }}>{label}</div>
            </div>
          );
        })}

        {isCta && (
          <div style={{ position: "absolute", left: 120 * u, top: steps.length * STEP * u, width: 840 * u, height: 240 * u, background: RED, borderRadius: 30 * u, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.6 + 0.4 * ease(lt, 0, 0.3)})`, opacity: ease(lt, 0, 0.2) }}>
            <span style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 110 * u, color: "#fff" }}>KARAR</span>
          </div>
        )}
      </div>

      <div style={{ position: "absolute", left: 80 * u, right: 80 * u, top: 1420 * u, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `${6 * u}px ${20 * u}px` }}>
        {pair.map((w, k) => {
          const on = time >= w.start;
          const active = on && time < w.end + 0.05;
          return (
            <span key={k} style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 84 * u, lineHeight: 1.1, color: active ? BLUE : INK, opacity: on ? 1 : 0.25 }}>
              {w.text.replace(/[,.]$/, "")}
            </span>
          );
        })}
      </div>
      {isCta && ctaWord && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1600 * u, textAlign: "center", fontFamily: "Inter", fontWeight: 900, fontSize: 56 * u, color: INK }}>
          YORUMLARA {ctaWord.toLocaleUpperCase("tr-TR")} YAZ
        </div>
      )}

      <div style={{ position: "absolute", left: 0, bottom: 0, height: 10 * u, width: `${(frame / durationInFrames) * 100}%`, background: BLUE }} />
      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.5} />
    </AbsoluteFill>
  );
};
