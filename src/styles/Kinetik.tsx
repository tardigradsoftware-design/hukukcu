import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { fitText } from "@remotion/layout-utils";
import { groupWords } from "../components/Captions";
import type { VideoProps, Word } from "../types";

// B · KİNETİK TİPOGRAFİ
// Çizim yok: ekranı dolduran dev kelimeler, her grupta farklı giriş
// hareketi, sert "whip" geçişleri, uçuşan geometrik şekiller.

const INK = "#111111";
const RED = "#FF2D46";
const YEL = "#FFD60A";
const FONT = "Anton";

const clean = (w: string) => w.replace(/[^\p{L}\p{N}%₺]/gu, "");
const up = (w: string) => w.toLocaleUpperCase("tr-TR");
const isEmph = (w: string, cta: string | null) =>
  /\d/.test(w) ||
  (cta && clean(w) === cta) ||
  /^(para|yasak|zorunlu|ücretsiz|ceza|hak|kanun|sakın|asla|devlet|zamanaşımı)/i.test(clean(w));

type Variant = "slam" | "slide" | "drop" | "reveal";
const VARIANTS: Variant[] = ["slam", "slide", "drop", "reveal"];

const sizeFor = (text: string, maxW: number, u: number) =>
  Math.min(330 * u, fitText({ text, withinWidth: maxW, fontFamily: FONT, fontWeight: "400" }).fontSize);

const Line: React.FC<{
  w: Word;
  idx: number;
  variant: Variant;
  frame: number;
  fps: number;
  maxW: number;
  y: number;
  emph: boolean;
  u: number;
}> = ({ w, idx, variant, frame, fps, maxW, y, emph, u }) => {
  const text = up(clean(w.text) || w.text);
  const local = frame - w.start * fps;
  const size = sizeFor(text, maxW, u);
  const sp = spring({ frame: local, fps, config: { damping: 12, stiffness: 200, mass: 0.7 } });
  const visible = local >= 0;
  const t = local / fps;
  const dir = idx % 2 ? 1 : -1;

  let tr = "";
  let clip = "none";
  if (variant === "slam") tr = `scale(${interpolate(local, [0, 5], [2.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`;
  if (variant === "slide") tr = `translateX(${(1 - sp) * 1300 * dir * u}px) skewX(${(1 - sp) * -25 * dir}deg)`;
  if (variant === "drop") tr = `translateY(${(1 - sp) * -700 * u}px) rotate(${(1 - sp) * 25 * dir}deg)`;
  if (variant === "reveal") clip = `inset(0 ${(1 - sp) * 100}% 0 0)`;
  // canlı kalsın: sürekli hafif salınım
  tr += ` rotate(${Math.sin(t * 3 + idx) * 1.2}deg) translateY(${Math.sin(t * 2.4 + idx) * 6 * u}px)`;

  const active = frame >= w.start * fps && frame < (w.end + 0.1) * fps;
  const band = emph ? interpolate(local, [2, 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const outline = !emph && !active && idx % 3 === 2;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y - size * 0.55,
        height: size * 1.1,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        opacity: visible ? 1 : 0,
        transform: tr,
        clipPath: clip,
      }}
    >
      {emph && (
        <div style={{ position: "absolute", width: band * (maxW + 60 * u), height: size * 0.92, background: YEL, transform: "skewX(-10deg) rotate(-2deg)" }} />
      )}
      <span
        style={{
          position: "relative",
          fontFamily: FONT,
          fontSize: size,
          lineHeight: 1,
          color: emph ? INK : active ? RED : INK,
          WebkitTextStroke: outline ? `${4 * u}px ${INK}` : undefined,
          WebkitTextFillColor: outline ? "transparent" : undefined,
          letterSpacing: 2 * u,
        }}
      >
        {text}
      </span>
    </div>
  );
};

const Shapes: React.FC<{ frame: number; fps: number; u: number; w: number; h: number; kick: number }> = ({ frame, fps, u, w, h, kick }) => {
  const t = frame / fps;
  return (
    <>
      {Array.from({ length: 10 }).map((_, i) => {
        const sp = 0.05 + (i % 4) * 0.025;
        const x = (((i * 0.137 + t * sp) % 1.2) - 0.1) * w;
        const y = ((i * 0.29 + Math.sin(t * 0.8 + i) * 0.04) % 1) * h;
        const r = t * (40 + i * 13) * (i % 2 ? 1 : -1);
        const s = (40 + (i % 3) * 30) * u * (1 + kick * 0.5);
        const kind = i % 4;
        const col = i % 3 === 0 ? RED : i % 3 === 1 ? YEL : INK;
        return (
          <svg key={i} width={s} height={s} viewBox="0 0 100 100" style={{ position: "absolute", left: x, top: y, transform: `rotate(${r}deg)`, opacity: 0.85 }}>
            {kind === 0 && <circle cx={50} cy={50} r={40} fill="none" stroke={col} strokeWidth={12} />}
            {kind === 1 && <rect x={15} y={15} width={70} height={70} fill={col} />}
            {kind === 2 && <path d="M50 8 L92 88 L8 88 Z" fill="none" stroke={col} strokeWidth={12} strokeLinejoin="round" />}
            {kind === 3 && <path d="M50 10 V90 M10 50 H90" stroke={col} strokeWidth={16} strokeLinecap="round" />}
          </svg>
        );
      })}
    </>
  );
};

export const Kinetik: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  if (!timeline) return null;
  const u = width / 1080;
  const time = frame / fps;
  const words = timeline.words;
  const groups = groupWords(words, 2);
  const gi = Math.max(0, groups.findIndex((g) => time >= g.start && time < g.end));
  const g = groups[gi];
  const sinceG = frame - g.start * fps;
  const ctaStart = timeline.beats.find((b) => b.cta)?.start ?? Infinity;
  const inCta = time >= ctaStart && !!timeline.ctaWord;

  // whip geçişi: grup değişiminde kamera sarsılır
  const kick = interpolate(sinceG, [0, 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shake = kick * 14 * u;
  const camX = Math.sin(frame * 1.7) * shake;
  const camY = Math.cos(frame * 2.3) * shake;
  const exitP = interpolate(sinceG, [0, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const variant = (i: number): Variant => {
    if (groups[i].words.some((wi) => isEmph(words[wi].text, timeline.ctaWord))) return "slam";
    return VARIANTS[(i * 3 + 1) % VARIANTS.length];
  };

  const centerY = inCta ? height * 0.34 : height * 0.47;
  const renderGroup = (i: number) => {
    const grp = groups[i];
    const sizes = grp.words.map((wi) => sizeFor(up(clean(words[wi].text) || "A"), 920 * u, u));
    const total = sizes.reduce((a, b) => a + b * 1.02, 0);
    let y = centerY - total / 2;
    return grp.words.map((wi, k) => {
      const yy = y + sizes[k] * 0.51;
      y += sizes[k] * 1.02;
      return (
        <Line key={wi} w={words[wi]} idx={wi} variant={variant(i)} frame={frame} fps={fps} maxW={920 * u} y={yy} emph={!!isEmph(words[wi].text, timeline.ctaWord)} u={u} />
      );
    });
  };

  const keyword = [...timeline.beats].reverse().find((b) => b.start <= time)?.keyword ?? "HAKKINI BİL";
  const marquee = `${keyword} · `.repeat(8);
  const dotGap = 46 * u;
  const dotShift = (time * 60 * u + gi * 140 * u) % dotGap;
  const keys = inCta ? timeline.ctaWord!.split("") : [];
  const ctaLocal = (time - ctaStart) * fps;

  return (
    <AbsoluteFill style={{ background: "#fff", overflow: "hidden" }}>
      {/* çapraz kayan nokta deseni */}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="kd" x={dotShift} y={dotShift * 0.6} width={dotGap} height={dotGap} patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
            <circle cx={dotGap / 2} cy={dotGap / 2} r={3.2 * u} fill="#D4D4D4" />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#kd)" />
      </svg>

      {/* arkada kayan dev kontur yazı bantları */}
      {[0.1, 0.88].map((yy, k) => (
        <div
          key={k}
          style={{
            position: "absolute",
            top: height * yy,
            left: -400 * u,
            whiteSpace: "nowrap",
            fontFamily: FONT,
            fontSize: 150 * u,
            color: "transparent",
            WebkitTextStroke: `${2.5 * u}px ${k ? RED : "#CFCFCF"}`,
            transform: `rotate(-6deg) translateX(${((k ? 1 : -1) * time * 160 * u) % (1200 * u)}px)`,
            opacity: 0.6,
          }}
        >
          {marquee}
        </div>
      ))}

      <Shapes frame={frame} fps={fps} u={u} w={width} h={height} kick={kick} />

      <AbsoluteFill style={{ transform: `translate(${camX}px, ${camY}px) scale(${1 + kick * 0.04})` }}>
        {gi > 0 && exitP < 1 && (
          <AbsoluteFill style={{ transform: `translateX(${-exitP * 1400 * u}px) skewX(${exitP * 30}deg)`, opacity: 1 - exitP }}>
            {renderGroup(gi - 1)}
          </AbsoluteFill>
        )}
        {renderGroup(gi)}
      </AbsoluteFill>

      {/* hız çizgileri */}
      {kick > 0.05 &&
        Array.from({ length: 7 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: ((i * 173) % 1000) * u, top: ((i * 311) % 1800) * u, width: 300 * u * kick, height: 8 * u, background: i % 2 ? RED : INK, opacity: kick }} />
        ))}

      {inCta && (
        <div style={{ position: "absolute", left: 0, right: 0, top: height * 0.62, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 * u }}>
          <div style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 54 * u, color: INK, letterSpacing: 4 * u, transform: `scale(${spring({ frame: ctaLocal, fps, config: { damping: 12 } })})` }}>
            YORUMLARA YAZ
          </div>
          <div style={{ display: "flex", gap: 22 * u }}>
            {keys.map((k, i) => {
              const at = 8 + i * 6;
              const s = spring({ frame: ctaLocal - at, fps, config: { damping: 9, stiffness: 180 } });
              const press = Math.sin(((ctaLocal - at) / fps) * 4 - i) > 0.9 ? 12 * u : 0;
              return (
                <div
                  key={i}
                  style={{
                    width: 160 * u,
                    height: 170 * u,
                    borderRadius: 26 * u,
                    background: i % 2 ? YEL : "#fff",
                    border: `${7 * u}px solid ${INK}`,
                    boxShadow: `0 ${16 * u - press}px 0 ${INK}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: FONT,
                    fontSize: 120 * u,
                    color: INK,
                    transform: `translateY(${(1 - s) * -600 * u + press}px) rotate(${(1 - s) * 40 * (i % 2 ? 1 : -1) + Math.sin(time * 4 + i) * 3}deg)`,
                  }}
                >
                  {k}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* sol dikey ilerleme çubuğu */}
      <div style={{ position: "absolute", left: 28 * u, top: 120 * u, bottom: 120 * u, width: 16 * u, background: "#EEE", borderRadius: 8 * u }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: `${(frame / durationInFrames) * 100}%`, background: RED, borderRadius: 8 * u }} />
      </div>

      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.6} />
    </AbsoluteFill>
  );
};
