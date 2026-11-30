import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimIcon, type IconData } from "../scene/AnimIcon";
import type { Scene } from "../scene/SceneView";
import type { VideoProps } from "../types";

// SAYFA · prompt-motion "kinetik tipografi + diyagram" tekniği, hukuk içeriği için
// Tek ekranda dev rakam/kelime, altında akan diyagram (kutu → ok → kutu),
// her vuruşta kelime büyüyerek belirir, kamera her sahnede ilerler.

const INK = "#0B0B0D";
const BG = "#F5F3EE";
const ACC = "#1F5FFF";
const WARN = "#E5483B";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: out });

type SScene = Scene & { head?: string[]; dark?: boolean };

export const Sayfa: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  if (!timeline) return null;
  const tl = timeline as typeof timeline & { scenes: SScene[]; icons: Record<string, IconData> };
  const { words, scenes, icons, ctaWord } = tl;
  const u = width / 1080;
  const time = frame / fps;
  const si = Math.max(0, scenes.findIndex((s, i) => time >= s.start && time < (scenes[i + 1]?.start ?? Infinity)));
  const sc = scenes[si];
  const lt = time - sc.start;
  const dark = !!sc.dark;
  const fg = dark ? "#FFFFFF" : INK;
  const bg = dark ? "#0E1A2B" : BG;
  const head = sc.head ?? [(sc.label ?? "").toLocaleUpperCase("tr-TR")];
  const ic = sc.icons ?? [];
  const sw = words.slice(sc.first, sc.last + 1);

  const push = 1 + 0.04 * ease(lt, 0, 1.2);
  const tilt = Math.sin(time * 0.5) * 0.4;

  const boxIn = ease(lt, 0.1, 0.5);
  const arrowT = ease(lt, 0.5, 1.1);
  const flow = (time * 0.8) % 1;

  const wi = Math.max(0, sw.findIndex((w) => time < w.end + 0.05));
  const g0 = Math.floor(wi / 2) * 2;
  const pair = sw.slice(g0, g0 + 2);

  const big = Math.min(230, 900 / Math.max(6, head.join(" ").length * 0.52));

  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 35%, ${dark ? "#1b2d4a" : "#ffffff"} 0%, ${bg} 70%)` }} />

      <AbsoluteFill style={{ transform: `scale(${push}) rotate(${tilt}deg)`, transformOrigin: "50% 35%" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 180 * u, textAlign: "center" }}>
          {head.map((h, i) => {
            const p = ease(lt, i * 0.12, i * 0.12 + 0.35);
            const isLast = i === head.length - 1 && head.length > 1;
            return (
              <div key={i} style={{ fontFamily: "Inter", fontWeight: 900, fontSize: big * u, lineHeight: 0.98, letterSpacing: -4 * u, color: isLast ? WARN : fg, transform: `scale(${0.7 + 0.3 * p})`, opacity: p }}>
                {h}
              </div>
            );
          })}
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, top: 760 * u, height: 420 * u }}>
          <div style={{ position: "absolute", left: 120 * u, top: 60 * u, width: 300 * u, height: 300 * u, borderRadius: 40 * u, background: "#fff", border: `${6 * u}px solid ${fg}`, boxShadow: `${12 * u}px ${12 * u}px 0 ${ACC}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${boxIn})` }}>
            {ic[0] ? <AnimIcon name={ic[0]} data={icons[ic[0]]} t={lt} size={210 * u} color={fg} accent={ACC} /> : null}
          </div>
          <svg style={{ position: "absolute", left: 0, top: 0 }} width={width} height={420 * u}>
            <path d={`M ${440 * u} ${210 * u} L ${(440 + 180 * arrowT) * u} ${210 * u}`} stroke={WARN} strokeWidth={10 * u} strokeLinecap="round" strokeDasharray={`${18 * u} ${14 * u}`} strokeDashoffset={-flow * 60 * u} />
            {arrowT > 0.95 && <path d={`M ${600 * u} ${190 * u} L ${622 * u} ${210 * u} L ${600 * u} ${230 * u}`} fill="none" stroke={WARN} strokeWidth={10 * u} strokeLinecap="round" strokeLinejoin="round" />}
          </svg>
          <div style={{ position: "absolute", left: 640 * u, top: 60 * u, width: 300 * u, height: 300 * u, borderRadius: 40 * u, background: WARN, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${ease(lt, 0.5, 0.9)})` }}>
            {ic[1] ? (
              <AnimIcon name={ic[1]} data={icons[ic[1]]} t={lt - 0.4} size={210 * u} color="#fff" accent="#fff" />
            ) : (
              <span style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 56 * u, color: "#fff", textAlign: "center", padding: 16 * u }}>
                {(sc.label ?? "").split(" → ").pop()}
              </span>
            )}
          </div>
        </div>

        {sc.label && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 1240 * u, textAlign: "center", fontFamily: "Inter", fontWeight: 800, fontSize: 40 * u, letterSpacing: 6 * u, color: dark ? "#9FB3CC" : "#5A6478", opacity: ease(lt, 0.4, 0.8) }}>
            {sc.label}
          </div>
        )}
      </AbsoluteFill>

      <div style={{ position: "absolute", left: 80 * u, right: 80 * u, top: 1450 * u, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `${6 * u}px ${20 * u}px` }}>
        {pair.map((w, k) => {
          const on = time >= w.start;
          const active = on && time < w.end + 0.05;
          return (
            <span key={k} style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 84 * u, lineHeight: 1.1, color: active ? WARN : fg, opacity: on ? 1 : 0.2 }}>
              {w.text.replace(/[,.]$/, "")}
            </span>
          );
        })}
      </div>

      {ctaWord && scenes.some((s) => s.template === "cta" && time >= s.start) && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1640 * u, textAlign: "center", fontFamily: "Inter", fontWeight: 900, fontSize: 52 * u, color: ACC }}>
          YORUMLARA {ctaWord.toLocaleUpperCase("tr-TR")} YAZ
        </div>
      )}

      <div style={{ position: "absolute", left: 0, bottom: 0, height: 10 * u, width: `${(frame / durationInFrames) * 100}%`, background: ACC }} />

      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.5} />
    </AbsoluteFill>
  );
};
