import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Theme } from "../themes";
import type { Word } from "../types";

// Kelime kelime kinetik altyazı. Kelimeler 3'lük gruplar halinde,
// noktalamada bölünerek gösterilir; konuşulan kelime vurgulanır.
type Group = { words: number[]; start: number; end: number };

export function groupWords(words: Word[], max = 3): Group[] {
  const groups: Group[] = [];
  let cur: number[] = [];
  words.forEach((w, i) => {
    cur.push(i);
    if (cur.length >= max || /[.,!?;:]$/.test(w.text) || i === words.length - 1) {
      groups.push({ words: cur, start: words[cur[0]].start, end: words[cur[cur.length - 1]].end });
      cur = [];
    }
  });
  // grup bitişini bir sonrakinin başlangıcına uzat (boşluk kalmasın)
  groups.forEach((g, i) => {
    if (i < groups.length - 1) g.end = groups[i + 1].start;
    else g.end = g.end + 0.6;
  });
  return groups;
}

const isEmphasis = (w: string, ctaWord: string | null) => {
  const c = w.replace(/[^\p{L}\p{N}]/gu, "");
  return /\d/.test(c) || (ctaWord && c === ctaWord) || /^(para|yasak|zorunlu|ücretsiz|ceza|hak|kanun)/i.test(c);
};

export const Captions: React.FC<{
  words: Word[];
  theme: Theme;
  y: number;
  maxWidth: number;
  ctaWord: string | null;
}> = ({ words, theme, y, maxWidth, ctaWord }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const unit = width / 1080;
  const time = frame / fps;
  const groups = React.useMemo(() => groupWords(words), [words]);
  const gi = groups.findIndex((g) => time >= g.start && time < g.end);
  if (gi < 0) return null;
  const g = groups[gi];
  const gLocal = (time - g.start) * fps;
  const gIn = spring({ frame: gLocal, fps, config: { damping: 13, stiffness: 160 } });
  const fontSize = theme.captionSize * unit;

  return (
    <div
      style={{
        position: "absolute",
        left: (width - maxWidth) / 2,
        width: maxWidth,
        top: y,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: `${fontSize * 0.12}px ${fontSize * 0.22}px`,
        transform: `translateY(${(1 - gIn) * 40 * unit}px)`,
      }}
    >
      {g.words.map((wi) => {
        const w = words[wi];
        const local = (time - w.start) * fps;
        const pop = spring({ frame: local, fps, config: { damping: 10, stiffness: 220, mass: 0.6 } });
        const active = time >= w.start && time < w.end + 0.05;
        const spoken = time >= w.start;
        const emph = isEmphasis(w.text, ctaWord);
        const text = theme.uppercase ? w.text.toLocaleUpperCase("tr-TR") : w.text;
        const wob = Math.sin(time * 6 + wi) * (active ? 2 : 0.6);

        let style: React.CSSProperties = {
          fontFamily: theme.font,
          fontWeight: theme.fontWeight,
          fontSize,
          lineHeight: 1.05,
          color: emph ? theme.accent : theme.ink,
          position: "relative",
          display: "inline-block",
          opacity: spoken ? 1 : 0.28,
          transform: `scale(${spoken ? 0.7 + 0.3 * pop : 0.92}) rotate(${wob}deg) translateY(${active ? -6 * unit : 0}px)`,
          padding: `0 ${fontSize * 0.08}px`,
          textShadow: theme.caption === "block" ? "none" : `0 ${4 * unit}px 0 #ffffff`,
        };

        if (active && theme.caption === "pill") {
          style = { ...style, color: theme.highlightText, background: emph ? theme.accent2 : theme.accent, borderRadius: fontSize * 0.22, textShadow: "none", ...(emph ? { color: theme.ink } : {}) };
        }
        if (active && theme.caption === "block") {
          style = { ...style, color: "#fff", background: theme.accent, transform: `${style.transform} skewX(-6deg)`, boxShadow: `${8 * unit}px ${8 * unit}px 0 ${theme.ink}` };
        }

        const underline = interpolate(local, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <span key={wi} style={style}>
            {text}
            {theme.caption === "underline" && spoken && (
              <span
                style={{
                  position: "absolute",
                  left: fontSize * 0.08,
                  bottom: -fontSize * 0.06,
                  height: fontSize * 0.14,
                  width: `calc(${underline * 100}% - ${fontSize * 0.16}px)`,
                  background: active ? theme.accent2 : `${theme.accent}55`,
                  borderRadius: fontSize,
                  zIndex: -1,
                }}
              />
            )}
          </span>
        );
      })}
    </div>
  );
};
