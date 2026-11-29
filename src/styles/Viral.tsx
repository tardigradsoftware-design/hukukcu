import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { fitText } from "@remotion/layout-utils";
import { groupWords } from "../components/Captions";
import { ICONS } from "../components/Icons";
import { THEMES } from "../themes";
import type { VideoProps } from "../types";

// D · VİRAL ALTYAZI
// Üstte sabit merak başlığı, ortada dev ve renkli kelime kelime altyazı,
// her kelimede zoom, vurgu kelimelerinde renk flaşı, sonda yorum
// butonunu gösteren ok.

const INK = "#0A0A0A";
const GREEN = "#16C060";
const YEL = "#FFD400";
const RED = "#FF2E4D";

const clean = (w: string) => w.replace(/[^\p{L}\p{N}'’-]/gu, "");
const emphKind = (w: string, cta: string | null): "money" | "danger" | "key" | null => {
  const c = w.replace(/[^\p{L}\p{N}]/gu, "");
  if (cta && c === cta) return "key";
  if (/\d/.test(c) || /^(para|lira|iade|ücretsiz|tazminat|alacak|ödeme)/i.test(c)) return "money";
  if (/^(yasak|zamanaşımı|sakın|ceza|haciz|borç|kaybed|devlete|asla|yanlış)/i.test(c)) return "danger";
  if (/^(edevlet|hak|kanun|yasal|hemen|saniyeler)/i.test(c)) return "key";
  return null;
};
const COLOR = { money: GREEN, danger: RED, key: YEL } as const;

export const Viral: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  if (!timeline) return null;
  const u = width / 1080;
  const time = frame / fps;
  const { words, beats, ctaWord } = timeline;
  const groups = groupWords(words, 2);
  const gi = groups.findIndex((g) => time >= g.start && time < g.end);
  const ctaStart = beats.find((b) => b.cta)?.start ?? Infinity;
  const inCta = time >= ctaStart && !!ctaWord;

  // geçerli kelime -> zoom punch ve flaş
  const wi = Math.max(0, words.findIndex((w) => time >= w.start && time < w.end + 0.05));
  const sinceW = (time - words[wi].start) * fps;
  const kind = emphKind(words[wi].text, ctaWord);
  const punch = interpolate(sinceW, [0, 5], [1.08, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const flash = kind ? interpolate(sinceW, [0, 8], [0.22, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;

  // üst başlık: ilk cümlecik (merak boşluğu)
  const b0 = beats[0];
  const title = words
    .slice(b0.first, Math.min(b0.last + 1, b0.first + 6))
    .map((w) => w.text.replace(/[,.]$/, ""))
    .join(" ")
    .toLocaleUpperCase("tr-TR");
  const titleIn = spring({ frame, fps, config: { damping: 12 } });

  // vuruş ikonu
  const bi = Math.max(0, beats.findIndex((b) => time >= b.start && time < b.end));
  const beat = beats[bi];
  const Icon = ICONS[beat.icon];
  const iconIn = spring({ frame: (time - beat.start) * fps, fps, config: { damping: 9, stiffness: 150 } });
  const hop = kind ? interpolate(sinceW, [0, 4, 10], [0, -40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * u : 0;

  const dotGap = 44 * u;
  const g = gi >= 0 ? groups[gi] : null;
  const groupRot = g ? ((gi * 37) % 7) - 3 : 0;

  return (
    <AbsoluteFill style={{ background: "#fff", overflow: "hidden" }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="vd" x={0} y={(time * 30 * u) % dotGap} width={dotGap} height={dotGap} patternUnits="userSpaceOnUse">
            <circle cx={dotGap / 2} cy={dotGap / 2} r={3 * u} fill="#D9DEE6" />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#vd)" />
      </svg>
      {kind && <AbsoluteFill style={{ background: COLOR[kind], opacity: flash }} />}

      {/* üst sabit merak başlığı */}
      <div style={{ position: "absolute", left: 50 * u, right: 50 * u, top: 150 * u, display: "flex", justifyContent: "center", transform: `scale(${titleIn}) rotate(${-2 + Math.sin(time * 2)}deg)` }}>
        <div style={{ background: INK, color: "#fff", fontFamily: "Inter", fontWeight: 900, fontSize: 56 * u, lineHeight: 1.15, padding: `${18 * u}px ${30 * u}px`, borderRadius: 18 * u, textAlign: "center", boxShadow: `${10 * u}px ${10 * u}px 0 ${YEL}` }}>
          {title}
          <span style={{ color: YEL }}> ?</span>
        </div>
      </div>

      <AbsoluteFill style={{ transform: `scale(${punch})` }}>
        {!inCta && (
          <svg viewBox="0 0 400 400" width={430 * u} height={430 * u} style={{ position: "absolute", left: width / 2 - 215 * u, top: height * 0.25 + hop, transform: `scale(${iconIn}) rotate(${(1 - iconIn) * -30 + Math.sin(time * 3) * 4}deg)` }}>
            <Icon t={time - beat.start} th={THEMES.net} />
          </svg>
        )}

        {/* dev altyazı */}
        {g && (
          <div style={{ position: "absolute", left: 40 * u, right: 40 * u, top: inCta ? height * 0.21 : height * 0.53, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `${10 * u}px ${30 * u}px`, transform: `rotate(${groupRot}deg)` }}>
            {g.words.map((k) => {
              const w = words[k];
              const local = (time - w.start) * fps;
              if (local < 0) return null;
              const pop = spring({ frame: local, fps, config: { damping: 8, stiffness: 260, mass: 0.5 } });
              const ek = emphKind(w.text, ctaWord);
              const active = time < w.end + 0.05;
              const txt = clean(w.text).toLocaleUpperCase("tr-TR");
              const fs = Math.min((ek ? 160 : 136) * u, fitText({ text: txt, withinWidth: 960 * u, fontFamily: "Inter", fontWeight: "900" }).fontSize * 0.95);
              return (
                <span
                  key={k}
                  style={{
                    fontFamily: "Inter",
                    fontWeight: 900,
                    fontSize: fs,
                    whiteSpace: "nowrap",
                    lineHeight: 1,
                    color: ek ? COLOR[ek] : INK,
                    WebkitTextStroke: ek ? `${5 * u}px ${INK}` : undefined,
                    paintOrder: "stroke fill",
                    textShadow: `0 ${10 * u}px 0 ${ek ? INK : "#00000022"}`,
                    transform: `scale(${0.4 + 0.6 * pop}) translateY(${active ? -8 * u : 0}px) rotate(${Math.sin(time * 5 + k) * 2}deg)`,
                    display: "inline-block",
                    letterSpacing: -2 * u,
                  }}
                >
                  {txt}
                </span>
              );
            })}
          </div>
        )}
      </AbsoluteFill>

      {inCta && <ViralCta word={ctaWord!} local={(time - ctaStart) * fps} fps={fps} u={u} width={width} height={height} time={time} />}

      {/* alt ilerleme çubuğu */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 16 * u, background: "#0000000f" }}>
        <div style={{ width: `${(frame / durationInFrames) * 100}%`, height: "100%", background: `linear-gradient(90deg, ${GREEN}, ${YEL}, ${RED})` }} />
      </div>

      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.6} />
    </AbsoluteFill>
  );
};

const ViralCta: React.FC<{ word: string; local: number; fps: number; u: number; width: number; height: number; time: number }> = ({ word, local, fps, u, width, height, time }) => {
  const s = spring({ frame: local, fps, config: { damping: 9 } });
  const pulse = 1 + 0.06 * Math.sin(time * 9);
  // Shorts/Reels yorum butonu sağ alt bölgede
  const tx = width * 0.9;
  const ty = height * 0.66;
  const ax = width * 0.55;
  const ay = height * 0.66;
  const draw = interpolate(local, [10, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: height * 0.48, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${s * pulse})` }}>
        <div style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 60 * u, color: INK }}>YORUMA YAZ</div>
        <div style={{ marginTop: 10 * u, background: YEL, border: `${8 * u}px solid ${INK}`, borderRadius: 30 * u, padding: `${10 * u}px ${50 * u}px`, fontFamily: "Inter", fontWeight: 900, fontSize: 170 * u, color: INK, boxShadow: `${14 * u}px ${14 * u}px 0 ${INK}` }}>
          {word}
        </div>
      </div>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <path d={`M ${ax} ${ay + 120 * u} Q ${(ax + tx) / 2} ${ay + 260 * u} ${tx - 40 * u} ${ty + 20 * u}`} fill="none" stroke={RED} strokeWidth={14 * u} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        {draw > 0.95 && (
          <g transform={`translate(${tx} ${ty}) scale(${pulse})`}>
            <circle r={70 * u} fill="none" stroke={RED} strokeWidth={10 * u} opacity={0.5 + 0.5 * Math.sin(time * 10)} />
            <path d={`M ${-30 * u} ${-20 * u} h ${60 * u} a ${10 * u} ${10 * u} 0 0 1 ${10 * u} ${10 * u} v ${30 * u} a ${10 * u} ${10 * u} 0 0 1 ${-10 * u} ${10 * u} h ${-30 * u} l ${-20 * u} ${18 * u} v ${-18 * u} h ${-10 * u} a ${10 * u} ${10 * u} 0 0 1 ${-10 * u} ${-10 * u} v ${-30 * u} a ${10 * u} ${10 * u} 0 0 1 ${10 * u} ${-10 * u} z`} fill={RED} />
          </g>
        )}
      </svg>
    </>
  );
};
