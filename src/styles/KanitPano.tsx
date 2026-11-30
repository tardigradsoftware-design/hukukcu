import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimIcon, type IconData } from "../scene/AnimIcon";
import type { Scene } from "../scene/SceneView";
import type { VideoProps } from "../types";

// KANIT PANOSU · kütüphane "evidence-board" fikri + kendi düzenimiz
// Koyu masa, beyaz kartlar iğneyle sabitlenmiş; her ifade bir kart;
// kartlar birbirine kırmızı iple bağlanır; sonda "KARAR" mührü.

const BG = "#15181F";
const PAPER = "#F7F4EC";
const INK = "#171A22";
const RED = "#E5483B";
const YEL = "#F5C542";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: out });

const SLOTS: [number, number, number][] = [
  [250, 430, -6], [560, 360, 4], [840, 470, -3], [330, 760, 3], [680, 760, -5], [520, 1080, 2],
];

export const KanitPano: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  if (!timeline) return null;
  const tl = timeline as typeof timeline & { scenes: Scene[]; icons: Record<string, IconData> };
  const { words, scenes, icons, ctaWord } = tl;
  const u = width / 1080;
  const time = frame / fps;
  const si = Math.max(0, scenes.findIndex((s, i) => time >= s.start && time < (scenes[i + 1]?.start ?? Infinity)));
  const sc = scenes[si];
  const lt = time - sc.start;
  const cards = scenes.slice(0, si + 1).filter((s) => s.template !== "cta");
  const sw = words.slice(sc.first, sc.last + 1);
  const wi = Math.max(0, sw.findIndex((w) => time < w.end + 0.05));
  const g0 = Math.floor(wi / 2) * 2;
  const pair = sw.slice(g0, g0 + 2);
  const isCta = sc.template === "cta";

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="kp" width={36 * u} height={36 * u} patternUnits="userSpaceOnUse">
            <circle cx={18 * u} cy={18 * u} r={1.6 * u} fill="#2A2F3A" />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#kp)" />
      </svg>

      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {cards.slice(1).map((c, i) => {
          const a = SLOTS[i % 6];
          const b = SLOTS[(i + 1) % 6];
          const d = ease(time, c.start + 0.2, c.start + 0.7);
          const x1 = a[0] * u;
          const y1 = (a[1] + 40) * u;
          const x2 = b[0] * u;
          const y2 = (b[1] + 40) * u;
          return <path key={i} d={`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${(y1 + y2) / 2 + 60 * u} ${x2} ${y2}`} fill="none" stroke={RED} strokeWidth={5 * u} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />;
        })}
      </svg>

      {cards.map((c, i) => {
        const [x, y, r] = SLOTS[i % 6];
        const p = ease(time, c.start, c.start + 0.35);
        const cur = c === sc;
        const ic = c.icons?.[0];
        return (
          <div key={i} style={{ position: "absolute", left: (x - 150) * u, top: (y - 150) * u, width: 300 * u, height: 300 * u, background: PAPER, borderRadius: 10 * u, boxShadow: `0 ${20 * u}px ${40 * u}px #00000066`, transform: `rotate(${r}deg) scale(${(1.4 - 0.4 * p) * (cur ? 1.06 : 1)})`, opacity: p, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 * u, border: cur ? `${5 * u}px solid ${YEL}` : "none" }}>
            <div style={{ width: 16 * u, height: 16 * u, borderRadius: "50%", background: RED, position: "absolute", top: -8 * u, left: "50%", marginLeft: -8 * u, boxShadow: "0 3px 6px #0006" }} />
            {ic && <AnimIcon name={ic} data={icons[ic]} t={time - c.start} size={150 * u} color={INK} accent={RED} />}
            <div style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 30 * u, color: INK, textAlign: "center", padding: `0 ${14 * u}px` }}>{(c.label ?? "").split(" → ").pop()}</div>
          </div>
        );
      })}

      {isCta && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 260 * u, display: "flex", justifyContent: "center" }}>
          <div style={{ border: `${12 * u}px solid ${RED}`, borderRadius: 20 * u, padding: `${10 * u}px ${40 * u}px`, fontFamily: "Inter", fontWeight: 900, fontSize: 120 * u, color: RED, letterSpacing: 6 * u, transform: `rotate(-10deg) scale(${2.2 - 1.2 * ease(lt, 0, 0.25)})`, opacity: ease(lt, 0, 0.1) }}>
            KARAR
          </div>
        </div>
      )}

      <div style={{ position: "absolute", left: 80 * u, right: 80 * u, top: 1420 * u, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `${6 * u}px ${20 * u}px` }}>
        {pair.map((w, k) => {
          const on = time >= w.start;
          const active = on && time < w.end + 0.05;
          return (
            <span key={k} style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 84 * u, lineHeight: 1.1, color: active ? YEL : "#F2EFE8", opacity: on ? 1 : 0.25 }}>
              {w.text.replace(/[,.]$/, "")}
            </span>
          );
        })}
      </div>
      {ctaWord && isCta && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1600 * u, textAlign: "center", fontFamily: "Inter", fontWeight: 900, fontSize: 60 * u, color: YEL }}>
          YORUMLARA {ctaWord.toLocaleUpperCase("tr-TR")} YAZ
        </div>
      )}

      <div style={{ position: "absolute", left: 0, bottom: 0, height: 10 * u, width: `${(frame / durationInFrames) * 100}%`, background: RED }} />
      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.5} />
    </AbsoluteFill>
  );
};
