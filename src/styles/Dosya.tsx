import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { VisualView } from "./Pro";
import { buildStory, Clip, CommentPointer, DotBg, emphOf, trUp } from "../viral/common";
import type { VideoProps } from "../types";

// V1 · DOSYA — hukuki soruşturma dosyası
// Giriş: "HUKUKİ UYARI" mührü çarpar + kancanın anahtar kelimesi.
// Gövde: delil panosu (her ifade bir delil fotoğrafı, kırmızı iple bağlanır)
// + sansürlü belge: kelimeler söylendikçe siyah bant kalkar.
// Sonuç: "KARAR" mührü + yorum kelimesi + yorum butonunu gösteren ok.

const INK = "#14161C";
const RED = "#C8102E";
const MARK = "#FFE14D";
const out = Easing.bezier(0.22, 1, 0.36, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const SLOTS = [
  [250, 230], [580, 190], [860, 290], [300, 560], [640, 520], [880, 640],
];

export const Dosya: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const story = React.useMemo(() => (timeline ? buildStory(timeline) : null), [timeline]);
  if (!timeline || !story) return null;
  const u = width / 1080;
  const time = frame / fps;
  const { words } = timeline;
  const INTRO = 2.0; // sn
  const inCta = time >= story.ctaStart;

  const evidence = story.phrases.filter((p) => p.start < story.ctaStart);
  const curEv = evidence.reduce((acc, p, i) => (time >= p.start ? i : acc), -1);

  // pano kamerası: yeni delile doğru hafif kayma
  const focus = curEv >= 0 ? SLOTS[curEv % 6] : [540, 400];
  const camX = (540 - focus[0]) * 0.12 + Math.sin(time * 0.7) * 6;
  const camY = (400 - focus[1]) * 0.12;
  const boardIn = interpolate(time, [INTRO - 0.3, INTRO + 0.3], [0, 1], { ...clamp, easing: out });

  // belge penceresi: geçerli cümle (çok uzunsa parçalara böl)
  const sent = story.sentences.find((s) => time < s.end + 0.3) ?? story.sentences[story.sentences.length - 1];
  const sentWords = words.slice(sent.first, sent.last + 1).map((w, k) => ({ w, idx: sent.first + k }));
  const chunks: (typeof sentWords)[] = [];
  let cur: typeof sentWords = [];
  let chars = 0;
  sentWords.forEach((x) => {
    if (chars + x.w.text.length > 120 && cur.length) {
      chunks.push(cur);
      cur = [];
      chars = 0;
    }
    cur.push(x);
    chars += x.w.text.length + 1;
  });
  if (cur.length) chunks.push(cur);
  const chunk = chunks.find((c) => time < c[c.length - 1].w.end + 0.2) ?? chunks[chunks.length - 1];
  const chunkStart = chunk[0].w.start;
  const paperIn = interpolate(time, [chunkStart - 0.25, chunkStart], [0, 1], { ...clamp, easing: out });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <DotBg color="#D8DDE5" />

      {/* --- delil panosu --- */}
      {!inCta && (
        <div style={{ position: "absolute", left: 0, top: 170 * u, width: 1080 * u, height: 780 * u, opacity: boardIn, transform: `translate(${camX * u}px, ${camY * u}px) scale(${0.96 + 0.04 * boardIn})` }}>
          <svg width={1080 * u} height={780 * u} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {evidence.map((p, i) => {
              if (i === 0 || i > curEv || i < curEv - 5) return null;
              const a = SLOTS[(i - 1) % 6];
              const b = SLOTS[i % 6];
              const d = interpolate(time - p.start, [0.15, 0.55], [0, 1], { ...clamp, easing: out });
              return (
                <path key={i} d={`M ${a[0] * u} ${(a[1] - 150) * u} Q ${((a[0] + b[0]) / 2) * u} ${((a[1] + b[1]) / 2 - 110) * u} ${b[0] * u} ${(b[1] - 150) * u}`} fill="none" stroke={RED} strokeWidth={5 * u} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
              );
            })}
          </svg>
          {evidence.map((p, i) => {
            if (i > curEv || i < curEv - 5) return null;
            const [x, y] = SLOTS[i % 6];
            const local = time - p.start;
            const drop = interpolate(local, [0, 0.35], [0, 1], { ...clamp, easing: out });
            const rot = (i % 2 ? 5 : -6) + Math.sin(time * 1.3 + i) * 1.2;
            const isCur = i === curEv;
            const age = curEv - i;
            return (
              <div key={i} style={{ position: "absolute", left: (x - 150) * u, top: (y - 170) * u, width: 300 * u, height: 350 * u, background: "#fff", boxShadow: `0 ${(isCur ? 24 : 10) * u}px ${(isCur ? 50 : 24) * u}px #0000002a`, transform: `rotate(${rot}deg) scale(${(1.6 - 0.6 * drop) * (isCur ? 1.06 : 1 - age * 0.03)})`, opacity: drop * (1 - Math.max(0, age - 3) * 0.3), padding: 18 * u, zIndex: isCur ? 10 : 5 - age }}>
                <div style={{ width: 264 * u, height: 230 * u, background: "#F2F4F8", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                  <div style={{ transform: `scale(${260 / 620})` }}>
                    <VisualView v={p.visual} t={local} cta={story.ctaWord} u={u} />
                  </div>
                </div>
                <div style={{ marginTop: 10 * u, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <span style={{ fontFamily: "Caveat", fontWeight: 700, fontSize: 44 * u, color: INK, whiteSpace: "nowrap", overflow: "hidden", maxWidth: 200 * u }}>{p.visual.label.split(" → ").pop()}</span>
                  <span style={{ fontFamily: "IBMPlexMono", fontWeight: 700, fontSize: 20 * u, color: RED }}>#{String(i + 1).padStart(2, "0")}</span>
                </div>
                <div style={{ position: "absolute", left: 132 * u, top: -16 * u, width: 36 * u, height: 36 * u, borderRadius: "50%", background: RED, boxShadow: `0 ${4 * u}px ${6 * u}px #0004` }} />
              </div>
            );
          })}
        </div>
      )}

      {/* --- sansürlü belge (altyazı) --- */}
      <div style={{ position: "absolute", left: 50 * u, right: 50 * u, top: 990 * u, height: 640 * u, background: "#fff", borderRadius: 10 * u, boxShadow: `0 ${20 * u}px ${50 * u}px #00000022, 0 ${2 * u}px ${6 * u}px #00000012`, padding: `${34 * u}px ${44 * u}px`, transform: `rotate(${-0.6 + Math.sin(time * 0.8) * 0.3}deg)` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `${4 * u}px solid ${INK}`, paddingBottom: 14 * u }}>
          <span style={{ fontFamily: "IBMPlexMono", fontWeight: 700, fontSize: 30 * u, color: INK }}>DOSYA NO: {timeline.id.replace("_", "-")}</span>
          <span style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 28 * u, color: RED, border: `${4 * u}px solid ${RED}`, padding: `${2 * u}px ${14 * u}px`, transform: "rotate(-4deg)", letterSpacing: 3 * u }}>GİZLİ</span>
        </div>
        <div style={{ marginTop: 30 * u, display: "flex", flexWrap: "wrap", gap: `${14 * u}px ${18 * u}px`, opacity: paperIn, transform: `translateY(${(1 - paperIn) * 20 * u}px)` }}>
          {chunk.map(({ w, idx }) => {
            const lift = interpolate(time, [w.start - 0.02, w.start + 0.18], [0, 1], { ...clamp, easing: out });
            const e = emphOf(w.text, story.ctaWord);
            const mark = e ? interpolate(time, [w.end, w.end + 0.25], [0, 1], { ...clamp, easing: out }) : 0;
            const active = time >= w.start && time < w.end + 0.05;
            return (
              <span key={idx} style={{ position: "relative", fontFamily: "IBMPlexMono", fontWeight: e ? 700 : 500, fontSize: 52 * u, lineHeight: 1.25, color: e === "danger" ? RED : INK, isolation: "isolate" }}>
                {e && <span style={{ position: "absolute", left: -4 * u, right: -4 * u, top: 12 * u, bottom: 4 * u, background: e === "danger" ? "#FFD7DD" : MARK, transform: `scaleX(${mark})`, transformOrigin: "left", zIndex: -1, borderRadius: 4 * u }} />}
                <span style={{ position: "relative" }}>{w.text}</span>
                <span style={{ position: "absolute", left: -4 * u, right: -4 * u, top: 8 * u, bottom: 2 * u, background: INK, transform: `scaleX(${1 - lift})`, transformOrigin: "right" }} />
                {active && <span style={{ position: "absolute", left: 0, right: 0, bottom: -6 * u, height: 6 * u, background: RED }} />}
              </span>
            );
          })}
        </div>
      </div>

      {/* --- GİRİŞ: hukuki uyarı mührü --- */}
      <Clip
        motion="stampSlam"
        from={0}
        dur={INTRO * fps}
        style={{ opacity: interpolate(time, [INTRO - 0.3, INTRO], [1, 0], clamp) }}
        props={{ lines: ["HUKUKİ", "UYARI"], preTitle: "", keyword: story.hookWord, keywordStyle: "box", slamAt: 3, keywordAt: 16, y: 0.26, keywordY: 0.43, rotation: -5, color: RED, ink: "rough", doubleBorder: true, slamScale: 2.6, flash: 0.35, shakeAmp: 2, push: 0, backdrop: "none", keywordColor: INK, keywordFont: "display", size: 120 }}
      />

      {/* --- KARAR --- */}
      {inCta && (
        <>
          <Clip
            motion="stampSlam"
            from={story.ctaStart * fps}
            dur={(timeline.duration + 1 - story.ctaStart) * fps}
            props={{ lines: ["KARAR"], preTitle: "", keyword: story.ctaWord ?? "", keywordStyle: "box", slamAt: 2, keywordAt: 12, y: 0.2, keywordY: 0.36, rotation: -4, color: RED, ink: "rough", doubleBorder: true, slamScale: 2.6, flash: 0.3, shakeAmp: 1.5, push: 0, backdrop: "none", keywordColor: INK, keywordFont: "display", size: 130 }}
          />
          <div style={{ position: "absolute", left: 0, right: 0, top: 820 * u, textAlign: "center", fontFamily: "Inter", fontWeight: 900, fontSize: 56 * u, color: INK, letterSpacing: 4 * u, opacity: interpolate(time - story.ctaStart, [0.5, 0.9], [0, 1], clamp) }}>
            YORUMLARA {trUp(story.ctaWord ?? "")} YAZ
          </div>
          <CommentPointer t={time - story.ctaStart - 0.8} color={RED} u={u} width={width} height={height} />
        </>
      )}

      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.6} />
    </AbsoluteFill>
  );
};
