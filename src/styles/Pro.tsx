import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { visualFor, type Visual } from "../pro/lexicon";
import { C, PICTOS, ease } from "../pro/pictos";
import type { VideoProps } from "../types";

// PRO · Kurumsal hareketli grafik
// Her ifadeye (2-5 kelime) anlamına uygun bir hareketli görsel.
// Sakin, akıcı geçişler; temiz tipografi; sürekli ince hareket.

const FONT = "Inter";
const out = Easing.bezier(0.22, 1, 0.36, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const CARD = 620;

export const VisualView: React.FC<{ v: Visual; t: number; cta: string | null; u: number }> = ({ v, t, cta, u }) => {
  if (v.kind === "picto") {
    const P = PICTOS[v.id];
    return (
      <svg viewBox="0 0 200 200" width={CARD * 0.78 * u} height={CARD * 0.78 * u}>
        <P t={t} />
      </svg>
    );
  }
  if (v.kind === "pair") {
    const A = PICTOS[v.a];
    const B = PICTOS[v.b];
    const tok = (t * 0.8) % 1;
    const arrow = ease((t - 0.35) / 0.5);
    return (
      <div style={{ position: "relative", width: CARD * u, height: CARD * u }}>
        <svg viewBox="0 0 200 200" width={250 * u} height={250 * u} style={{ position: "absolute", left: 20 * u, top: 110 * u }}>
          <A t={t} />
        </svg>
        <svg viewBox="0 0 200 200" width={250 * u} height={250 * u} style={{ position: "absolute", right: 20 * u, top: 260 * u }}>
          <B t={t - 0.3} />
        </svg>
        <svg width={CARD * u} height={CARD * u} style={{ position: "absolute", inset: 0 }}>
          <path d={`M ${250 * u} ${250 * u} C ${330 * u} ${240 * u}, ${330 * u} ${380 * u}, ${380 * u} ${390 * u}`} fill="none" stroke={C.blue} strokeWidth={8 * u} strokeDasharray={`${14 * u} ${14 * u}`} strokeDashoffset={-t * 60 * u} opacity={arrow} />
          {arrow > 0.9 && (() => {
            // token yol üzerinde ilerler (kübik bezier)
            const p = tok;
            const bx = (a: number, b: number, c: number, d: number) => (1 - p) ** 3 * a + 3 * (1 - p) ** 2 * p * b + 3 * (1 - p) * p ** 2 * c + p ** 3 * d;
            return <circle cx={bx(250, 330, 330, 380) * u} cy={bx(250, 240, 380, 390) * u} r={16 * u} fill={C.gold} stroke={C.navy} strokeWidth={4 * u} opacity={Math.sin(p * Math.PI)} />;
          })()}
        </svg>
      </div>
    );
  }
  if (v.kind === "number") {
    const num = parseFloat(v.value.replace(",", ".")) || 0;
    const shown = num >= 10 ? Math.round(num * ease(t / 0.9)) : (num * ease(t / 0.9)).toFixed(num % 1 ? 1 : 0);
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", fontFamily: FONT }}>
        <div style={{ fontSize: 230 * u, fontWeight: 900, color: C.navy, lineHeight: 1, letterSpacing: -6 * u }}>
          {v.value.includes("%") ? "%" : ""}
          {shown}
        </div>
        <div style={{ marginTop: 10 * u, fontSize: 64 * u, fontWeight: 800, color: C.blue, opacity: ease((t - 0.4) / 0.3) }}>{v.unit.toLocaleUpperCase("tr-TR")}</div>
        <div style={{ marginTop: 26 * u, width: 300 * u * ease((t - 0.5) / 0.5), height: 10 * u, borderRadius: 5 * u, background: C.gold }} />
      </div>
    );
  }
  // kelime kartı: tipografik
  const isCta = !!cta && v.label === cta;
  const letters = v.label.split("");
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", fontFamily: FONT }}>
      {isCta && <div style={{ fontSize: 44 * u, fontWeight: 800, color: C.blue, letterSpacing: 6 * u, marginBottom: 24 * u }}>YORUMLARA YAZ</div>}
      <div style={{ display: "flex" }}>
        {letters.map((ch, i) => {
          const p = interpolate(t, [i * 0.04, i * 0.04 + 0.35], [0, 1], { ...clamp, easing: out });
          return (
            <span key={i} style={{ fontSize: Math.min(200, 470 / (Math.max(3, letters.length) * 0.62)) * u, fontWeight: 900, color: isCta ? C.blue : C.navy, opacity: p, transform: `translateY(${(1 - p) * 40 * u}px)`, display: "inline-block", letterSpacing: -2 * u }}>
              {ch}
            </span>
          );
        })}
      </div>
      <div style={{ marginTop: 20 * u, width: 260 * u * ease((t - 0.3) / 0.5), height: 10 * u, borderRadius: 5 * u, background: C.gold }} />
    </div>
  );
};

export const Pro: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  if (!timeline) return null;
  const u = width / 1080;
  const time = frame / fps;
  const { words, phrases, ctaWord } = timeline;

  const visuals = React.useMemo(
    () =>
      phrases.map((p) => {
        const ws = words.slice(p.first, p.last + 1).map((w) => w.text);
        if (ctaWord && ws.some((w) => /^yorum/i.test(w))) return { kind: "word", label: ctaWord } as Visual;
        return visualFor(ws);
      }),
    [phrases, words, ctaWord],
  );

  const pi = Math.max(0, phrases.findIndex((p, i) => time >= p.start && time < (phrases[i + 1]?.start ?? Infinity)));
  const ph = phrases[pi];
  const local = time - ph.start;
  const ctaStart = (() => {
    const i = visuals.findIndex((v) => v.kind === "word" && v.label === ctaWord);
    return i >= 0 ? phrases[i].start : Infinity;
  })();

  // geçiş: eski görsel sola kayar, yeni sağdan gelir
  const tIn = interpolate(local, [0, 0.45], [0, 1], { ...clamp, easing: out });
  const prevV = pi > 0 ? visuals[pi - 1] : null;
  const prevT = pi > 0 ? time - phrases[pi - 1].start : 0;

  const cardY = 250 * u;
  const cardX = (width - CARD * u) / 2;
  const float = Math.sin(time * 1.4) * 8 * u;
  const tilt = Math.sin(time * 0.9) * 0.6;

  const dotGap = 40 * u;
  const label = visuals[pi].label;
  const labelIn = interpolate(local, [0.1, 0.5], [0, 1], { ...clamp, easing: out });

  // altyazı: bu ifadenin kelimeleri
  const capWords = words.slice(ph.first, ph.last + 1);
  const capIn = interpolate(local, [0, 0.35], [0, 1], { ...clamp, easing: out });

  return (
    <AbsoluteFill style={{ background: "#fff", overflow: "hidden", fontFamily: FONT }}>
      {/* zemin: ince nokta ızgarası + yumuşak ışık */}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="pd" x={(time * 8 * u) % dotGap} y={(time * 5 * u) % dotGap} width={dotGap} height={dotGap} patternUnits="userSpaceOnUse">
            <circle cx={dotGap / 2} cy={dotGap / 2} r={2.2 * u} fill="#E2E7EF" />
          </pattern>
          <radialGradient id="glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={C.blue} stopOpacity={0.1} />
            <stop offset="100%" stopColor={C.blue} stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect width={width} height={height} fill="url(#pd)" />
        <circle cx={width / 2 + Math.sin(time * 0.5) * 60 * u} cy={cardY + (CARD / 2) * u} r={(560 + 30 * Math.sin(time)) * u} fill="url(#glow)" />
      </svg>

      {/* üst bar */}
      <div style={{ position: "absolute", left: 70 * u, right: 70 * u, top: 90 * u, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 * u }}>
          <div style={{ width: 46 * u, height: 46 * u, borderRadius: 12 * u, background: C.navy, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg viewBox="0 0 24 24" width={30 * u} height={30 * u} style={{ transform: `rotate(${Math.sin(time * 1.2) * 6}deg)` }}>
              <path d="M12 4v16M6 8h12M4 14l2-6 2 6a2 2 0 0 1-4 0zM16 14l2-6 2 6a2 2 0 0 1-4 0z" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div style={{ fontSize: 32 * u, fontWeight: 800, color: C.navy, letterSpacing: 3 * u }}>HAK REHBERİ</div>
        </div>
        <div style={{ fontSize: 30 * u, fontWeight: 700, color: "#8A94A6", fontVariantNumeric: "tabular-nums" }}>
          {String(pi + 1).padStart(2, "0")} / {String(phrases.length).padStart(2, "0")}
        </div>
      </div>
      <div style={{ position: "absolute", left: 70 * u, right: 70 * u, top: 160 * u, height: 6 * u, borderRadius: 3 * u, background: "#EEF1F6" }}>
        <div style={{ width: `${(frame / durationInFrames) * 100}%`, height: "100%", borderRadius: 3 * u, background: C.blue }} />
      </div>

      {/* görsel kartı */}
      <div style={{ position: "absolute", left: cardX, top: cardY + float, width: CARD * u, height: CARD * u, borderRadius: 56 * u, background: "#fff", boxShadow: `0 ${30 * u}px ${80 * u}px #0E1A2B1A, 0 ${4 * u}px ${12 * u}px #0E1A2B0D`, transform: `rotate(${tilt}deg)`, overflow: "hidden" }}>
        {/* kart içi ince halka deseni */}
        <svg width={CARD * u} height={CARD * u} style={{ position: "absolute", inset: 0 }}>
          {[0, 1, 2].map((i) => {
            const r = ((time * 40 + i * 120) % 360) * u;
            return <circle key={i} cx={(CARD / 2) * u} cy={(CARD / 2) * u} r={r} fill="none" stroke={C.light} strokeWidth={3 * u} opacity={1 - r / (360 * u)} />;
          })}
        </svg>
        {prevV && tIn < 1 && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateX(${-tIn * 50}%) scale(${1 - tIn * 0.15})`, opacity: 1 - tIn }}>
            <VisualView v={prevV} t={prevT} cta={ctaWord} u={u} />
          </div>
        )}
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateX(${(1 - tIn) * 50}%) scale(${0.85 + 0.15 * tIn})`, opacity: tIn }}>
          <VisualView v={visuals[pi]} t={local} cta={ctaWord} u={u} />
        </div>
      </div>

      {/* etiket */}
      <div style={{ position: "absolute", left: 0, right: 0, top: cardY + CARD * u + 60 * u, display: "flex", justifyContent: "center", alignItems: "center", gap: 24 * u, opacity: labelIn, transform: `translateY(${(1 - labelIn) * 20 * u}px)` }}>
        <div style={{ width: 60 * u * labelIn, height: 4 * u, background: C.blue }} />
        <div style={{ fontSize: 38 * u, fontWeight: 800, color: C.blue, letterSpacing: 8 * u }}>{label}</div>
        <div style={{ width: 60 * u * labelIn, height: 4 * u, background: C.blue }} />
      </div>

      {/* altyazı */}
      <div style={{ position: "absolute", left: 80 * u, right: 80 * u, top: 1150 * u, height: 360 * u, display: "flex", flexWrap: "wrap", alignContent: "flex-start", justifyContent: "center", gap: `${6 * u}px ${22 * u}px`, opacity: capIn, transform: `translateY(${(1 - capIn) * 30 * u}px)` }}>
        {capWords.map((w, k) => {
          const on = time >= w.start;
          const active = on && time < w.end + 0.05;
          const p = interpolate(time - w.start, [0, 0.25], [0, 1], { ...clamp, easing: out });
          return (
            <span key={k} style={{ position: "relative", fontSize: 84 * u, fontWeight: 800, lineHeight: 1.18, color: active ? C.blue : C.navy, opacity: 0.22 + 0.78 * p, letterSpacing: -1 * u }}>
              {w.text}
              <span style={{ position: "absolute", left: 0, bottom: 2 * u, height: 8 * u, borderRadius: 4 * u, width: `${(active ? p : 0) * 100}%`, background: C.gold }} />
            </span>
          );
        })}
      </div>

      {/* kalıcı CTA şeridi (CTA ifadesinden sonra) */}
      {ctaWord && time >= ctaStart && (() => {
        const s = interpolate(time - ctaStart, [0, 0.5], [0, 1], { ...clamp, easing: out });
        const pulse = 1 + 0.03 * Math.sin(time * 6);
        return (
          <div style={{ position: "absolute", left: 70 * u, right: 70 * u, top: 1560 * u, height: 150 * u, borderRadius: 75 * u, background: C.navy, display: "flex", alignItems: "center", padding: `0 ${20 * u}px 0 ${50 * u}px`, transform: `translateY(${(1 - s) * 200 * u}px) scale(${pulse})`, opacity: s, boxShadow: `0 ${20 * u}px ${50 * u}px #0E1A2B40` }}>
            <div style={{ flex: 1, fontSize: 46 * u, fontWeight: 700, color: "#fff" }}>
              Yorumlara <span style={{ color: C.gold, fontWeight: 900 }}>{ctaWord}</span> yaz
            </div>
            <div style={{ width: 110 * u, height: 110 * u, borderRadius: "50%", background: C.blue, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg viewBox="0 0 24 24" width={54 * u} height={54 * u} style={{ transform: `translateX(${Math.sin(time * 6) * 3 * u}px)` }}>
                <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        );
      })()}

      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.5} />
    </AbsoluteFill>
  );
};
