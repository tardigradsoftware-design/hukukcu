import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "./components/Background";
import { Captions } from "./components/Captions";
import { Cta } from "./components/Cta";
import { Stage } from "./components/Stage";
import { THEMES } from "./themes";
import type { VideoProps } from "./types";

// Dikey kısa video (1080x1920 taban). Huni: uzun videoya izleyici çeker.
export const Short: React.FC<VideoProps> = ({ theme: themeKey, timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  if (!timeline) return null;
  const theme = THEMES[themeKey] ?? THEMES.net;
  const u = width / 1080;
  const time = frame / fps;

  const ctaIdx = timeline.beats.findIndex((b) => b.cta);
  const ctaStart = ctaIdx >= 0 ? timeline.beats[ctaIdx].start : Infinity;
  const beatFrames = timeline.beats.map((b) => Math.round(b.start * fps));
  const bi = timeline.beats.findIndex((b) => time >= b.start && time < b.end);
  const beat = bi >= 0 ? timeline.beats[bi] : null;

  // kamera: sürekli nefes + her vuruşta "punch" zoom
  const lastBeat = [...beatFrames].reverse().find((b) => b <= frame) ?? 0;
  const punch = interpolate(frame - lastBeat, [0, 9], [1.045, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cam = punch * (1 + 0.015 * Math.sin(time * 0.8));
  const camRot = Math.sin(time * 0.5) * 0.4;

  const progress = frame / durationInFrames;
  const showCta = time >= ctaStart && timeline.ctaWord;

  return (
    <AbsoluteFill>
      <Background theme={theme} beatFrames={beatFrames} />
      <AbsoluteFill style={{ transform: `scale(${cam}) rotate(${camRot}deg)` }}>
        {beat && !showCta && (
          <Stage key={bi} beat={beat} index={bi} theme={theme} size={720 * u} cx={width / 2} cy={height * 0.36} />
        )}
        {showCta && (
          <Cta theme={theme} word={timeline.ctaWord!} start={ctaStart} cx={width / 2} cy={height * 0.33} w={900 * u} />
        )}
        <Captions words={timeline.words} theme={theme} y={height * 0.63} maxWidth={960 * u} ctaWord={timeline.ctaWord} />
      </AbsoluteFill>

      {/* üst ilerleme çubuğu */}
      <div style={{ position: "absolute", left: 60 * u, right: 60 * u, top: 70 * u, height: 14 * u, borderRadius: 7 * u, background: `${theme.ink}14`, overflow: "hidden" }}>
        <div style={{ width: `${progress * 100}%`, height: "100%", background: theme.accent, borderRadius: 7 * u }} />
      </div>
      <div style={{ position: "absolute", left: 60 * u, right: 60 * u, top: 70 * u, height: 14 * u }}>
        {timeline.beats.map((b, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${(b.start / timeline.duration) * 100}%`,
              top: -5 * u,
              width: 24 * u,
              height: 24 * u,
              marginLeft: -12 * u,
              borderRadius: "50%",
              background: time >= b.start ? theme.accent : "#fff",
              border: `${4 * u}px solid ${theme.accent}`,
              transform: `scale(${i === bi ? 1.2 + 0.15 * Math.sin(time * 8) : 0.8})`,
            }}
          />
        ))}
      </div>

      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.6} />
    </AbsoluteFill>
  );
};
