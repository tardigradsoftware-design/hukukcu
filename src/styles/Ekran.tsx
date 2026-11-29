import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { groupWords } from "../components/Captions";
import { ICONS } from "../components/Icons";
import { THEMES } from "../themes";
import type { Beat, VideoProps } from "../types";

// F · EKRAN (uygulama simülasyonu)
// Telefonda adım adım işlem: arama yazılır, parmak dokunur, sonuçlar
// yüklenir, tutar sayılır, bildirim düşer. Sonda yorum paneli açılır,
// izleyici kelimeyi yazar, yorum en üste çıkar ve beğeni alır.

const INK = "#0F172A";
const BLUE = "#2563EB";
const GREEN = "#16A34A";
const MUTED = "#64748B";
const SOFT = "#F1F5F9";

const PW = 860; // telefon genişliği (1080 taban)
const PH = 1400;
const PX = (1080 - PW) / 2;
const PY = 470;

const amountFor = (seed: number) => 1000 + ((seed * 7919) % 8000) + ((seed * 31) % 100) / 100;
const tl = (n: number) => n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const Screen: React.FC<{ beat: Beat; bi: number; time: number; fps: number; u: number }> = ({ beat, bi, time, fps, u }) => {
  const t = time - beat.start;
  const query = (beat.keyword ?? "SORGULAMA").toLocaleLowerCase("tr-TR");
  const typed = Math.min(query.length, Math.floor(Math.max(0, t) * 18));
  const loadStart = query.length / 18 + 0.25;
  const loading = t > loadStart && t < loadStart + 0.35;
  const resT = t - loadStart - 0.35;
  const Icon = ICONS[beat.icon];
  const amount = amountFor(bi + 3);
  const count = interpolate(resT, [0.2, 1.2], [0, amount], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", inset: 0, background: "#fff" }}>
      {/* uygulama başlığı */}
      <div style={{ height: 190 * u, background: BLUE, display: "flex", alignItems: "flex-end", padding: `0 ${40 * u}px ${30 * u}px`, gap: 20 * u }}>
        <div style={{ width: 70 * u, height: 70 * u, borderRadius: 18 * u, background: "#ffffff33", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg viewBox="0 0 24 24" width={44 * u} height={44 * u}><path d="M4 10l8-6 8 6v9H4z" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinejoin="round" /></svg>
        </div>
        <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 46 * u, color: "#fff" }}>Sorgulama</div>
      </div>
      {/* arama çubuğu */}
      <div style={{ margin: `${30 * u}px ${36 * u}px`, height: 100 * u, borderRadius: 50 * u, background: SOFT, border: `${4 * u}px solid ${typed < query.length ? BLUE : "#CBD5E1"}`, display: "flex", alignItems: "center", padding: `0 ${34 * u}px`, gap: 20 * u }}>
        <svg viewBox="0 0 24 24" width={44 * u} height={44 * u}><circle cx={10} cy={10} r={6.5} fill="none" stroke={MUTED} strokeWidth={2.6} /><path d="M15 15l5 5" stroke={MUTED} strokeWidth={2.6} strokeLinecap="round" /></svg>
        <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 42 * u, color: INK }}>
          {query.slice(0, typed)}
          {typed < query.length && <span style={{ color: BLUE }}>|</span>}
        </div>
      </div>
      {loading && (
        <div style={{ display: "flex", justifyContent: "center", marginTop: 80 * u }}>
          <div style={{ width: 90 * u, height: 90 * u, borderRadius: "50%", border: `${10 * u}px solid ${SOFT}`, borderTopColor: BLUE, transform: `rotate(${time * 720}deg)` }} />
        </div>
      )}
      {resT > 0 && (
        <div style={{ padding: `0 ${36 * u}px` }}>
          {/* ana sonuç kartı */}
          {(() => {
            const s = spring({ frame: resT * fps, fps, config: { damping: 13 } });
            return (
              <div style={{ background: "#fff", borderRadius: 34 * u, border: `${3 * u}px solid #E2E8F0`, boxShadow: `0 ${14 * u}px ${36 * u}px #2563EB22`, padding: 34 * u, transform: `translateY(${(1 - s) * 200 * u}px) scale(${0.8 + 0.2 * s})`, opacity: s, display: "flex", gap: 26 * u, alignItems: "center" }}>
                <svg viewBox="0 0 400 400" width={190 * u} height={190 * u} style={{ background: SOFT, borderRadius: 30 * u }}>
                  <Icon t={resT} th={THEMES.net} />
                </svg>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 40 * u, color: INK }}>{beat.keyword ?? "Kayıt"}</div>
                  <div style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 64 * u, color: GREEN, marginTop: 6 * u }}>₺{tl(count)}</div>
                  <div style={{ display: "inline-block", marginTop: 10 * u, background: "#DCFCE7", color: GREEN, fontFamily: "Inter", fontWeight: 800, fontSize: 28 * u, padding: `${6 * u}px ${18 * u}px`, borderRadius: 20 * u }}>
                    Bulundu · örnek
                  </div>
                </div>
              </div>
            );
          })()}
          {/* alt satırlar */}
          {[0, 1, 2, 3].map((i) => {
            const s = spring({ frame: (resT - 0.3 - i * 0.15) * fps, fps, config: { damping: 14 } });
            const shimmer = ((time * 1.2 + i * 0.25) % 1.5) * 900;
            return (
              <div key={i} style={{ position: "relative", overflow: "hidden", marginTop: 26 * u, height: 120 * u, borderRadius: 24 * u, background: SOFT, opacity: s, transform: `translateX(${(1 - s) * 300 * u}px)`, display: "flex", alignItems: "center", padding: `0 ${30 * u}px`, gap: 24 * u }}>
                <div style={{ width: 64 * u, height: 64 * u, borderRadius: "50%", background: i % 2 ? "#FDE68A" : "#BFDBFE" }} />
                <div>
                  <div style={{ width: (300 - i * 40) * u, height: 20 * u, borderRadius: 10 * u, background: "#CBD5E1" }} />
                  <div style={{ width: (180 + i * 20) * u, height: 16 * u, borderRadius: 8 * u, background: "#E2E8F0", marginTop: 12 * u }} />
                </div>
                <div style={{ position: "absolute", left: shimmer * u - 200 * u, top: 0, bottom: 0, width: 120 * u, background: "linear-gradient(90deg, #fff0, #fff9, #fff0)" }} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const Ekran: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  if (!timeline) return null;
  const u = width / 1080;
  const time = frame / fps;
  const { words, beats, ctaWord } = timeline;
  const ctaStart = beats.find((b) => b.cta)?.start ?? Infinity;
  const inCta = time >= ctaStart && !!ctaWord;
  const screenBeats = beats.filter((b) => !b.cta);
  const si = Math.max(0, screenBeats.findIndex((b, i) => time >= b.start && time < (screenBeats[i + 1]?.start ?? Infinity)));
  const cur = screenBeats[si];

  // ekran geçişi: sağdan itme
  const push = spring({ frame: (time - cur.start) * fps, fps, config: { damping: 16, stiffness: 140 } });

  // parmak: aramaya, sonra sonuç kartına gider
  const t = time - cur.start;
  const q = (cur.keyword ?? "SORGULAMA").length / 18;
  const targets = [
    { at: 0, x: 700, y: 360 },
    { at: q + 0.1, x: 800, y: 290 },
    { at: q + 0.9, x: 520, y: 520 },
  ];
  const tgtI = targets.filter((g) => t >= g.at).length - 1;
  const tg = targets[Math.max(0, tgtI)];
  const pv = targets[Math.max(0, tgtI - 1)];
  const mv = spring({ frame: (t - tg.at) * fps, fps, config: { damping: 14 } });
  const fx = pv.x + (tg.x - pv.x) * mv;
  const fy = pv.y + (tg.y - pv.y) * mv;
  const tap = interpolate((t - tg.at) * fps, [8, 12, 16], [1, 0.82, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ripple = interpolate((t - tg.at) * fps, [10, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // bildirim
  const notifT = t - q - 1.4;
  const notif = notifT > 0 && notifT < 1.6 ? spring({ frame: notifT * fps, fps, config: { damping: 12 } }) * interpolate(notifT, [1.3, 1.6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;

  // üst altyazı
  const groups = groupWords(words, 3);
  const g = groups.find((gr) => time >= gr.start && time < gr.end);
  const tilt = Math.sin(time * 0.7) * 1.2;
  const dotGap = 42 * u;

  return (
    <AbsoluteFill style={{ background: "#fff", overflow: "hidden" }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="ed" x={(time * 10 * u) % dotGap} y={0} width={dotGap} height={dotGap} patternUnits="userSpaceOnUse">
            <circle cx={dotGap / 2} cy={dotGap / 2} r={2.8 * u} fill="#D5DCE6" />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#ed)" />
      </svg>

      {/* üst altyazı */}
      {g && (
        <div style={{ position: "absolute", left: 50 * u, right: 50 * u, top: 130 * u, height: 300 * u, display: "flex", flexWrap: "wrap", alignContent: "center", justifyContent: "center", gap: `${8 * u}px ${20 * u}px` }}>
          {g.words.map((k) => {
            const w = words[k];
            const on = time >= w.start;
            const active = on && time < w.end + 0.05;
            const pop = on ? spring({ frame: (time - w.start) * fps, fps, config: { damping: 10, stiffness: 220 } }) : 0;
            return (
              <span key={k} style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 92 * u, lineHeight: 1.1, color: active ? "#fff" : INK, background: active ? BLUE : "transparent", borderRadius: 20 * u, padding: `0 ${14 * u}px`, opacity: on ? 1 : 0.2, transform: `scale(${0.75 + 0.25 * pop})`, display: "inline-block" }}>
                {w.text}
              </span>
            );
          })}
        </div>
      )}

      {/* telefon */}
      <div style={{ position: "absolute", left: PX * u, top: PY * u, width: PW * u, height: PH * u, transform: `rotate(${tilt}deg) translateY(${Math.sin(time * 1.3) * 8 * u}px)` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 90 * u, background: INK, boxShadow: `0 ${40 * u}px ${80 * u}px #0F172A40` }} />
        <div style={{ position: "absolute", inset: 22 * u, borderRadius: 70 * u, overflow: "hidden", background: "#fff" }}>
          {si > 0 && push < 1 && (
            <div style={{ position: "absolute", inset: 0, transform: `translateX(${-push * 40}%)`, opacity: 1 - push * 0.5 }}>
              <Screen beat={screenBeats[si - 1]} bi={si - 1} time={time} fps={fps} u={u} />
            </div>
          )}
          <div style={{ position: "absolute", inset: 0, transform: `translateX(${si > 0 ? (1 - push) * 100 : 0}%)`, boxShadow: `-${20 * u}px 0 ${40 * u}px #0003` }}>
            <Screen beat={cur} bi={si} time={time} fps={fps} u={u} />
          </div>
          {/* bildirim */}
          {notif > 0 && (
            <div style={{ position: "absolute", left: 24 * u, right: 24 * u, top: 24 * u, background: "#fff", borderRadius: 30 * u, padding: 26 * u, boxShadow: `0 ${16 * u}px ${40 * u}px #0004`, transform: `translateY(${(notif - 1) * 220 * u}px)`, display: "flex", gap: 20 * u, alignItems: "center" }}>
              <div style={{ width: 70 * u, height: 70 * u, borderRadius: 18 * u, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg viewBox="0 0 24 24" width={44 * u} height={44 * u}><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
              <div>
                <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 34 * u, color: INK }}>Adınıza kayıt bulundu</div>
                <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 28 * u, color: MUTED }}>Detayları görmek için dokunun</div>
              </div>
            </div>
          )}
          {inCta && <CommentSheet word={ctaWord!} local={(time - ctaStart) * fps} fps={fps} u={u} time={time} />}
        </div>
        <div style={{ position: "absolute", left: "50%", top: 40 * u, width: 200 * u, height: 50 * u, marginLeft: -100 * u, borderRadius: 25 * u, background: INK }} />

        {/* parmak */}
        {!inCta && (
          <div style={{ position: "absolute", left: fx * u, top: fy * u }}>
            <div style={{ position: "absolute", left: -60 * u, top: -60 * u, width: 120 * u, height: 120 * u, borderRadius: "50%", border: `${6 * u}px solid ${BLUE}`, opacity: 1 - ripple, transform: `scale(${0.3 + ripple})` }} />
            <svg viewBox="0 0 100 120" width={140 * u} height={168 * u} style={{ position: "absolute", left: -30 * u, top: -10 * u, transform: `scale(${tap})`, transformOrigin: "30% 10%" }}>
              <path d="M30 10 a10 10 0 0 1 20 0 v40 l25 6 a12 12 0 0 1 10 14 l-6 34 a12 12 0 0 1 -12 10 h-34 a12 12 0 0 1 -10 -6 l-18 -32 a9 9 0 0 1 14 -10 l11 12 z" fill="#FDE7D2" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            </svg>
          </div>
        )}
      </div>

      {/* ilerleme */}
      <div style={{ position: "absolute", left: 0, top: 0, height: 12 * u, width: `${(frame / durationInFrames) * 100}%`, background: BLUE }} />

      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.6} />
    </AbsoluteFill>
  );
};

const CommentSheet: React.FC<{ word: string; local: number; fps: number; u: number; time: number }> = ({ word, local, fps, u, time }) => {
  const up = spring({ frame: local, fps, config: { damping: 15 } });
  const typed = Math.min(word.length, Math.max(0, Math.floor((local - 14) / 4)));
  const sendAt = 14 + word.length * 4 + 8;
  const posted = spring({ frame: local - sendAt, fps, config: { damping: 11 } });
  const likes = Math.floor(interpolate(local - sendAt, [10, 160], [0, 1284], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 900 * u, background: "#fff", borderTopLeftRadius: 50 * u, borderTopRightRadius: 50 * u, boxShadow: `0 -${20 * u}px ${50 * u}px #0003`, transform: `translateY(${(1 - up) * 100}%)`, padding: `${30 * u}px ${36 * u}px` }}>
      <div style={{ width: 120 * u, height: 12 * u, borderRadius: 6 * u, background: "#CBD5E1", margin: "0 auto" }} />
      <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 44 * u, color: INK, marginTop: 20 * u }}>Yorumlar</div>
      {/* yeni yorum en üstte */}
      {posted > 0.01 && (
        <div style={{ display: "flex", gap: 20 * u, marginTop: 26 * u, padding: 20 * u, borderRadius: 24 * u, background: "#EFF6FF", border: `${4 * u}px solid ${BLUE}`, transform: `scale(${posted})`, transformOrigin: "left center" }}>
          <div style={{ width: 80 * u, height: 80 * u, borderRadius: "50%", background: "#FDE68A" }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 28 * u, color: MUTED }}>@sen · şimdi</div>
            <div style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 70 * u, color: BLUE }}>{word}</div>
          </div>
          <div style={{ textAlign: "center", fontFamily: "Inter", fontWeight: 800, fontSize: 28 * u, color: INK }}>
            <svg viewBox="0 0 24 24" width={56 * u} height={56 * u} style={{ transform: `scale(${1 + 0.15 * Math.sin(time * 10)})` }}>
              <path d="M12 21s-7.5-4.6-10-9.2C.4 8.6 2.4 4.5 6.2 4.5c2.2 0 3.6 1.3 5.8 3.6 2.2-2.3 3.6-3.6 5.8-3.6 3.8 0 5.8 4.1 4.2 7.3C19.5 16.4 12 21 12 21z" fill="#E11D48" />
            </svg>
            <div>{likes.toLocaleString("tr-TR")}</div>
          </div>
        </div>
      )}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ display: "flex", gap: 20 * u, marginTop: 30 * u, transform: `translateY(${posted * 10 * u}px)` }}>
          <div style={{ width: 70 * u, height: 70 * u, borderRadius: "50%", background: ["#BFDBFE", "#FBCFE8", "#BBF7D0"][i] }} />
          <div>
            <div style={{ width: 200 * u, height: 18 * u, borderRadius: 9 * u, background: "#E2E8F0" }} />
            <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 40 * u, color: INK, marginTop: 8 * u }}>{word}</div>
          </div>
        </div>
      ))}
      {/* giriş */}
      <div style={{ position: "absolute", left: 36 * u, right: 36 * u, bottom: 40 * u, height: 110 * u, borderRadius: 55 * u, border: `${5 * u}px solid ${BLUE}`, display: "flex", alignItems: "center", padding: `0 ${36 * u}px`, fontFamily: "Inter", fontWeight: 800, fontSize: 48 * u, color: typed ? INK : MUTED, background: "#fff" }}>
        {local < sendAt ? (typed ? word.slice(0, typed) : "Yorum ekle...") : "Yorum ekle..."}
        {local < sendAt && <span style={{ color: BLUE, opacity: Math.floor(local / 8) % 2 ? 1 : 0 }}>|</span>}
      </div>
    </div>
  );
};
