import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { MOTIONS, type MotionKey } from "../lab/motions";
import { visualFor, type Visual } from "../pro/lexicon";
import type { Timeline, Word } from "../types";

// Viral stiller için ortak yardımcılar: kütüphane klibi yerleştirme,
// beyaz noktalı zemin ve senaryodan otomatik çıkarılan "hikâye" verisi.

export const trUp = (s: string) => s.toLocaleUpperCase("tr-TR");
export const clean = (w: string) => w.replace(/[^\p{L}\p{N}'’%₺-]/gu, "");

/** Kütüphane bileşenini belirli kare aralığında, varsayılanların üstüne proplarla oynatır */
export const Clip: React.FC<{ motion: MotionKey; from: number; dur: number; props?: Record<string, unknown>; style?: React.CSSProperties }> = ({ motion, from, dur, props, style }) => {
  const m = MOTIONS[motion];
  const Comp = m.component as React.FC<Record<string, unknown>>;
  return (
    <Sequence from={Math.round(from)} durationInFrames={Math.max(1, Math.round(dur))} layout="none">
      <AbsoluteFill style={style}>
        <Comp {...(m.defaultProps as Record<string, unknown>)} {...props} />
      </AbsoluteFill>
    </Sequence>
  );
};

export const DotBg: React.FC<{ color?: string; gap?: number; drift?: [number, number] }> = ({ color = "#DCE2EA", gap = 40, drift = [8, 5] }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = width / 1080;
  const g = gap * u;
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <svg width={width} height={height}>
        <defs>
          <pattern id="vdots" x={(t * drift[0] * u) % g} y={(t * drift[1] * u) % g} width={g} height={g} patternUnits="userSpaceOnUse">
            <circle cx={g / 2} cy={g / 2} r={2.4 * u} fill={color} />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#vdots)" />
      </svg>
    </AbsoluteFill>
  );
};

export type Emph = "money" | "danger" | "key" | null;
export const emphOf = (w: string, cta: string | null): Emph => {
  const c = w.split(/['’]/)[0].replace(/[^\p{L}\p{N}]/gu, "").toLocaleLowerCase("tr-TR");
  if (cta && c === cta.toLocaleLowerCase("tr-TR")) return "key";
  if (/\d/.test(c) || /^(para|lira|iade|ücretsiz|tazminat|alacak|ödeme|nakit|kuruş)/.test(c)) return "money";
  if (/^(yasak|zamanaşımı|sakın|ceza|haciz|borç|devlete|asla|yanlış|icra|kaybed|dolandır|sahte)/.test(c)) return "danger";
  if (/^(hak|kanun|yasal|zorunda|değil|hemen|e-devlet)/.test(c)) return "key";
  return null;
};

export type Story = {
  sentences: { first: number; last: number; start: number; end: number; text: string }[];
  phrases: (Timeline["phrases"][number] & { words: Word[]; visual: Visual })[];
  hookWord: string; // giriş için en güçlü kelime
  hookLine: string; // giriş başlığı (ilk ifade)
  ctaStart: number;
  ctaWord: string | null;
};

export function buildStory(tl: Timeline): Story {
  const { words, phrases, ctaWord } = tl;
  const sentences: Story["sentences"] = [];
  let s0 = 0;
  words.forEach((w, i) => {
    if (/[.!?]$/.test(w.text) || i === words.length - 1) {
      sentences.push({ first: s0, last: i, start: words[s0].start, end: words[i].end, text: words.slice(s0, i + 1).map((x) => x.text).join(" ") });
      s0 = i + 1;
    }
  });
  const ph = phrases.map((p) => {
    const ws = words.slice(p.first, p.last + 1);
    const isCta = ws.some((w) => /^yorum/i.test(w.text));
    const visual: Visual = isCta && ctaWord ? { kind: "word", label: ctaWord } : visualFor(ws.map((w) => w.text));
    return { ...p, words: ws, visual };
  });
  const firstSentence = words.slice(sentences[0].first, sentences[0].last + 1);
  const money = firstSentence.find((w) => /^para/i.test(w.text)) ?? firstSentence.find((w) => emphOf(w.text, null) === "money");
  const danger = firstSentence.find((w) => emphOf(w.text, null) === "danger");
  const hookWord = trUp(clean((money ?? danger ?? firstSentence[firstSentence.length - 1]).text).split(/['’]/)[0]);
  const hookLine = trUp(ph[0].words.map((w) => clean(w.text)).join(" "));
  const ctaIdx = ph.findIndex((p) => p.visual.kind === "word" && p.visual.label === ctaWord);
  return { sentences, phrases: ph, hookWord, hookLine, ctaStart: ctaIdx >= 0 ? ph[ctaIdx].start : Infinity, ctaWord };
}

/** Shorts/Reels sağdaki yorum butonunu gösteren ok + nabız atan halka */
export const CommentPointer: React.FC<{ t: number; color: string; u: number; width: number; height: number }> = ({ t, color, u, width, height }) => {
  const tx = width * 0.9;
  const ty = height * 0.66;
  const draw = Math.min(1, Math.max(0, t / 0.6));
  const pulse = 1 + 0.08 * Math.sin(t * 9);
  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
      <path d={`M ${width * 0.5} ${height * 0.8} Q ${width * 0.78} ${height * 0.84} ${tx - 30 * u} ${ty + 50 * u}`} fill="none" stroke={color} strokeWidth={12 * u} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      {draw >= 1 && (
        <g transform={`translate(${tx} ${ty}) scale(${pulse})`}>
          <circle r={64 * u} fill="none" stroke={color} strokeWidth={9 * u} opacity={0.5 + 0.5 * Math.sin(t * 10)} />
          <path d={`M ${-28 * u} ${-18 * u} h ${56 * u} a ${10 * u} ${10 * u} 0 0 1 ${10 * u} ${10 * u} v ${26 * u} a ${10 * u} ${10 * u} 0 0 1 ${-10 * u} ${10 * u} h ${-26 * u} l ${-20 * u} ${16 * u} v ${-16 * u} h ${-10 * u} a ${10 * u} ${10 * u} 0 0 1 ${-10 * u} ${-10 * u} v ${-26 * u} a ${10 * u} ${10 * u} 0 0 1 ${10 * u} ${-10 * u} z`} fill={color} />
        </g>
      )}
    </svg>
  );
};
