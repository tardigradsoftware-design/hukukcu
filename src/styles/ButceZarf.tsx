import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimIcon, type IconData } from "../scene/AnimIcon";
import type { Scene } from "../scene/SceneView";
import type { VideoProps } from "../types";

// BÜTÇE ZARFI · kütüphane "budget-envelope-split" fikri + kendi düzenimiz
// Açık krem zemin; ortada büyük para zarfı; her ifadede bir zarf dışarı
// çıkıp başlığa sürükleniyor; sayaç para miktarını büyütüyor; sonda
// "TOPLAM: HAKKIN" özeti.

const BG = "#FBF7EF";
const INK = "#1B1F2A";
const GREEN = "#1E8E5A";
const RED = "#D9432F";
const GOLD = "#E9B53B";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: out });

type BScene = Scene & { head?: string[]; dark?: boolean };

export const ButceZarf: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  if (!timeline) return null;
  const tl = timeline as typeof timeline & { scenes: BScene[]; icons: Record<string, IconData> };
  const { words, scenes, icons, ctaWord } = tl;
  const u = width / 1080;
  const time = frame / fps;
  const si = Math.max(0, scenes.findIndex((s, i) => time >= s.start && time < (scenes[i + 1]?.start ?? Infinity)));
  const sc = scenes[si];
  const lt = time - sc.start;
  const sw = words.slice(sc.first, sc.last + 1);
  const wi = Math.max(0, sw.findIndex((w) => time < w.end + 0.05));
  const g0 = Math.floor(wi / 2) * 2;
  const pair = sw.slice(g0, g0 + 2);
  const isCta = sc.template === "cta";
  const headline = (sc.label ?? "").split(" → ").pop() ?? "";
  const hi = sc.template === "stamp" || sc.template === "alert" ? RED : GREEN;

  // zarflar: her sahnede bir tane sağa kayarak yığına gider
  const envelopes = scenes.slice(0, si + 1).filter((s) => s.template !== "cta").slice(-5);
  const tot = Math.min(1, si / Math.max(1, scenes.length - 2));

  // sayaç: sahnede rakam varsa büyüt, yoksa toplam ilerlemesi
  const amount = Math.round(tot * 12480);

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, #ffffff 0%, ${BG} 75%)` }} />

      {/* başlık */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 150 * u, textAlign: "center", fontFamily: "Inter", fontWeight: 900, fontSize: 110 * u, lineHeight: 1, color: hi, transform: `scale(${0.8 + 0.2 * ease(lt, 0, 0.3)})`, opacity: ease(lt, 0, 0.2) }}>
        {isCta ? "KARAR" : headline}
      </div>

      {/* zarf yığını */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 480 * u, height: 560 * u }}>
        {envelopes.map((e, i) => {
          const p = ease(time, e.start, e.start + 0.4);
          const off = (i - envelopes.length + 1) * 24;
          const ic = e.icons?.[0];
          return (
            <div key={i} style={{ position: "absolute", left: (540 - 240 + off) * u, top: (280 - 150 + (i - envelopes.length + 1) * 10) * u, width: 480 * u, height: 300 * u, background: i % 2 ? "#F3E6C4" : "#EFE2BC", border: `${4 * u}px solid ${INK}`, borderRadius: 12 * u, boxShadow: `0 ${14 * u}px ${28 * u}px #0003`, transform: `translateY(${(1 - p) * -300 * u}px) rotate(${(i - envelopes.length + 1) * 1.5}deg)`, opacity: p, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {ic && <AnimIcon name={ic} data={icons[ic]} t={time - e.start} size={170 * u} color={INK} accent={GOLD} />}
            </div>
          );
        })}
      </div>

      {/* sayaç */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1100 * u, textAlign: "center" }}>
        <div style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 140 * u, color: INK, fontVariantNumeric: "tabular-nums" }}>
          {isCta ? "HAKKIN VAR" : `₺${amount.toLocaleString("tr-TR")}`}
        </div>
        <div style={{ height: 12 * u, width: 620 * u * tot, background: GOLD, margin: `${18 * u}px auto 0`, borderRadius: 6 * u }} />
      </div>

      {/* altyazı */}
      <div style={{ position: "absolute", left: 80 * u, right: 80 * u, top: 1420 * u, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `${6 * u}px ${20 * u}px` }}>
        {pair.map((w, k) => {
          const on = time >= w.start;
          const active = on && time < w.end + 0.05;
          return (
            <span key={k} style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 84 * u, lineHeight: 1.1, color: active ? RED : INK, opacity: on ? 1 : 0.25 }}>
              {w.text.replace(/[,.]$/, "")}
            </span>
          );
        })}
      </div>
      {isCta && ctaWord && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1610 * u, textAlign: "center", fontFamily: "Inter", fontWeight: 900, fontSize: 56 * u, color: INK }}>
          YORUMLARA <span style={{ color: RED }}>{ctaWord.toLocaleUpperCase("tr-TR")}</span> YAZ
        </div>
      )}

      <div style={{ position: "absolute", left: 0, bottom: 0, height: 10 * u, width: `${(frame / durationInFrames) * 100}%`, background: GREEN }} />
      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.5} />
    </AbsoluteFill>
  );
};
