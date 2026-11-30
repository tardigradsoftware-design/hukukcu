import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { fitText } from "@remotion/layout-utils";
import { AnimIcon, type IconData } from "../scene/AnimIcon";
import type { Scene } from "../scene/SceneView";
import type { VideoProps } from "../types";

// MANŞET · kullanıcının beğendiği VID_002 referansı
// Kırık beyaz zemin, üstte dar-kalın dev manşet (siyah + kırmızı, fırça altı
// çizgi), zıplayan kırmızı nokta, el yazısı not, ortada sade ikon / etiket /
// arayüz kartı, altta 2'şer kelime altyazı (konuşulan kelime kırmızı kutuda).
// Dramatik sahnelerde zemin siyaha döner.

type MScene = Scene & { head?: string[]; note?: string; tags?: string[]; dark?: boolean };

const INK = "#141414";
const RED = "#E3262F";
const PAPER = "#F4F4F4";
const HEAD = "Anton";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.bezier(0.2, 1, 0.3, 1);
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: out });
const up = (s: string) => s.toLocaleUpperCase("tr-TR");

const Brush: React.FC<{ w: number; p: number; u: number }> = ({ w, p, u }) => (
  <svg width={w} height={30 * u} style={{ display: "block", marginTop: -6 * u }}>
    <path d={`M ${6 * u} ${18 * u} C ${w * 0.3} ${8 * u}, ${w * 0.6} ${26 * u}, ${w - 6 * u} ${12 * u}`} fill="none" stroke={RED} strokeWidth={9 * u} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
  </svg>
);

const Tag: React.FC<{ text: string; dark: boolean; rot: number; p: number; u: number }> = ({ text, dark, rot, p, u }) => (
  <div style={{ fontFamily: HEAD, fontSize: 64 * u, color: "#fff", background: dark ? INK : RED, padding: `${4 * u}px ${24 * u}px`, borderRadius: 10 * u, transform: `rotate(${rot}deg) scale(${interpolate(p, [0, 1], [1.8, 1])})`, opacity: p, boxShadow: `0 ${8 * u}px ${18 * u}px #0003`, whiteSpace: "nowrap" }}>{text}</div>
);

const Visual: React.FC<{ sc: MScene; t: number; u: number; icons: Record<string, IconData>; fg: string; ctaWord: string | null; frame: number }> = ({ sc, t, u, icons, fg, ctaWord, frame }) => {
  const ic = sc.icons ?? [];
  const ring = ease(t, 0.25, 0.8);
  const box: React.CSSProperties = { position: "absolute", left: 0, right: 0, top: 660 * u, height: 480 * u, display: "flex", alignItems: "center", justifyContent: "center" };
  if (sc.template === "phone") {
    const on = ease(t, 0.9, 1.1);
    return (
      <div style={box}>
        <div style={{ width: 880 * u, borderRadius: 26 * u, border: `${6 * u}px solid ${INK}`, background: "#fff", boxShadow: `${12 * u}px ${12 * u}px 0 ${INK}`, overflow: "hidden", transform: `translateY(${(1 - ease(t, 0, 0.4)) * 200 * u}px) rotate(${-1.5 + Math.sin(t * 1.5) * 0.5}deg)` }}>
          <div style={{ background: INK, color: "#fff", display: "flex", justifyContent: "space-between", padding: `${14 * u}px ${26 * u}px`, fontFamily: "Inter", fontWeight: 800, fontSize: 30 * u }}>
            <span>e-Devlet</span>
            <span style={{ color: "#FCC033", fontSize: 20 * u, alignSelf: "center" }}>TEMSİLİ GÖRÜNTÜ</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 22 * u, padding: `${26 * u}px ${28 * u}px` }}>
            {ic[1] ? <AnimIcon name={ic[1]} data={icons[ic[1]]} t={t} size={80 * u} color={INK} accent={RED} /> : null}
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 40 * u, color: INK }}>{sc.query ?? sc.label}</div>
              <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 26 * u, color: "#8B8E95" }}>{on > 0.5 ? "Kayıt bulundu" : "Sorgulanıyor..."}</div>
            </div>
            <div style={{ width: 120 * u, height: 64 * u, borderRadius: 32 * u, background: on > 0.5 ? RED : "#D9D9D9", position: "relative" }}>
              <div style={{ position: "absolute", top: 6 * u, left: (6 + on * 56) * u, width: 52 * u, height: 52 * u, borderRadius: "50%", background: "#fff", boxShadow: `0 ${2 * u}px ${6 * u}px #0004` }} />
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (sc.template === "cta") {
    const typed = ctaWord ? Math.min(ctaWord.length, Math.floor(Math.max(0, t - 0.4) * 9)) : 0;
    const env = icons["mail-opened"] ? "mail-opened" : "message-circle";
    return (
      <div style={{ ...box, flexDirection: "column", gap: 40 * u }}>
        <div style={{ transform: `translateY(${Math.sin(t * 3) * 8 * u}px)` }}>
          <AnimIcon name={env} data={icons[env]} t={t} size={190 * u} color={INK} accent="#FCC033" />
        </div>
        <div style={{ width: 900 * u, height: 130 * u, borderRadius: 30 * u, border: `${6 * u}px solid ${INK}`, background: "#fff", boxShadow: `${10 * u}px ${10 * u}px 0 ${INK}`, display: "flex", alignItems: "center", gap: 20 * u, padding: `0 ${20 * u}px`, transform: `scale(${ease(t, 0, 0.35)})` }}>
          <div style={{ width: 64 * u, height: 64 * u, borderRadius: "50%", background: RED, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter", fontWeight: 900, fontSize: 32 * u }}>S</div>
          <div style={{ flex: 1, height: 80 * u, borderRadius: 14 * u, border: `${3 * u}px solid #DDD`, display: "flex", alignItems: "center", padding: `0 ${20 * u}px`, fontFamily: HEAD, fontSize: 52 * u, color: INK }}>
            {ctaWord?.slice(0, typed)}
            <span style={{ color: RED, opacity: frame % 16 < 8 ? 1 : 0 }}>|</span>
          </div>
          <div style={{ width: 84 * u, height: 84 * u, borderRadius: 18 * u, background: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg viewBox="0 0 24 24" width={44 * u} height={44 * u}><path d="M3 11.5 21 3l-8.5 18-2.2-7.3L3 11.5z" fill="#fff" /></svg>
          </div>
        </div>
      </div>
    );
  }
  if (sc.template === "pair") {
    const ar = ease(t, 0.4, 0.8);
    return (
      <div style={{ ...box, gap: 60 * u }}>
        <AnimIcon name={ic[0]} data={icons[ic[0]]} t={t} size={250 * u} color={fg} accent={RED} />
        <svg width={180 * u} height={60 * u}>
          <path d={`M ${10 * u} ${30 * u} H ${160 * u} M ${130 * u} ${8 * u} L ${165 * u} ${30 * u} L ${130 * u} ${52 * u}`} fill="none" stroke={RED} strokeWidth={10 * u} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ar} />
        </svg>
        <AnimIcon name={ic[1]} data={icons[ic[1]]} t={t - 0.35} size={250 * u} color={fg} accent={RED} />
      </div>
    );
  }
  if (sc.template === "trio") {
    return (
      <div style={{ ...box, gap: 70 * u }}>
        {ic.slice(0, 3).map((n, i) => <AnimIcon key={n} name={n} data={icons[n]} t={t - i * 0.25} size={200 * u} color={fg} accent={RED} />)}
      </div>
    );
  }
  return (
    <div style={box}>
      <svg width={420 * u} height={420 * u} style={{ position: "absolute" }}>
        <circle cx={210 * u} cy={210 * u} r={190 * u} fill="none" stroke={RED} strokeWidth={9 * u} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} transform={`rotate(-90 ${210 * u} ${210 * u})`} />
      </svg>
      <AnimIcon name={ic[0]} data={icons[ic[0]]} t={t} size={270 * u} color={fg} accent={RED} />
      {sc.template === "stamp" && sc.stamp && (
        <div style={{ position: "absolute", right: 150 * u, bottom: 40 * u }}>
          <Tag text={sc.stamp} dark={false} rot={-10} p={ease(t, 0.6, 0.75)} u={u} />
        </div>
      )}
    </div>
  );
};

export const Manset: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, durationInFrames } = useVideoConfig();
  if (!timeline) return null;
  const tl = timeline as typeof timeline & { scenes: MScene[]; icons: Record<string, IconData> };
  const { words, scenes, icons, ctaWord } = tl;
  const u = width / 1080;
  const time = frame / fps;
  const si = Math.max(0, scenes.findIndex((s, i) => time >= s.start && time < (scenes[i + 1]?.start ?? Infinity)));
  const sc = scenes[si];
  const t = time - sc.start;
  const dark = !!sc.dark;
  const fg = dark ? "#fff" : INK;

  // manşet
  const head = sc.head ?? [up(sc.label ?? "")];
  const maxW = 980 * u;
  const sizes = head.map((h) => Math.min(250 * u, fitText({ text: up(h), withinWidth: maxW, fontFamily: HEAD, fontWeight: "400" }).fontSize));
  const headH = sizes.reduce((a, b) => a + b * 0.98, 0);

  // kırmızı nokta: yukarıdan manşete düşer, sonra görsele zıplar
  const dotA = { x: width * (0.35 + (0.3 * ((si * 37) % 10)) / 10), y: 110 * u + sizes[0] * 0.9 };
  const dotB = { x: width / 2, y: 640 * u };
  const fall = ease(t, 0, 0.32);
  const hop = ease(t, 0.45, 0.85);
  const bounce = Math.abs(Math.sin(fall * Math.PI * 2.5)) * (1 - fall) * 60 * u;
  let dx = dotA.x;
  let dy = -40 * u + (dotA.y + 40 * u) * fall - bounce;
  if (t > 0.45) {
    dx = dotA.x + (dotB.x - dotA.x) * hop;
    dy = dotA.y + (dotB.y - dotA.y) * hop - Math.sin(hop * Math.PI) * 160 * u;
  }
  if (t > 0.85) dy += Math.sin((t - 0.85) * 5) * 6 * u;

  // altyazı: 2'şer kelime
  const sw = words.slice(sc.first, sc.last + 1);
  const wi = Math.max(0, sw.findIndex((w) => time < w.end + 0.05));
  const g0 = Math.floor(wi / 2) * 2;
  const pair = sw.slice(g0, g0 + 2);

  return (
    <AbsoluteFill style={{ background: dark ? "#111" : PAPER, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: dark ? "radial-gradient(ellipse at 50% 40%, #2a2a2a 0%, #0c0c0c 75%)" : "radial-gradient(ellipse at 50% 40%, #ffffff 0%, #ececec 85%)" }} />

      <div style={{ position: "absolute", left: 50 * u, right: 50 * u, top: 110 * u, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {head.map((h, i) => {
          const p = ease(t, i * 0.1, i * 0.1 + 0.3);
          const isRed = i === head.length - 1 && head.length > 1;
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ fontFamily: HEAD, fontSize: sizes[i], lineHeight: 0.98, color: isRed ? RED : fg, transform: `scale(${interpolate(p, [0, 1], [1.35, 1])})`, opacity: p, whiteSpace: "nowrap" }}>{up(h)}</div>
              {isRed && <Brush w={Math.min(maxW, sizes[i] * up(h).length * 0.5)} p={ease(t, 0.35, 0.7)} u={u} />}
            </div>
          );
        })}
      </div>

      {sc.note && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 130 * u + headH + 40 * u, textAlign: "center", fontFamily: "Caveat", fontWeight: 700, fontSize: 80 * u, color: RED, transform: "rotate(-4deg)", clipPath: `inset(0 ${(1 - ease(t, 0.3, 1.0)) * 100}% 0 0)` }}>
          {sc.note}
        </div>
      )}

      {sc.tags && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1110 * u, display: "flex", justifyContent: "center", gap: 40 * u }}>
          {sc.tags.map((tg, i) => <Tag key={i} text={tg} dark={i === 0} rot={i === 0 ? -6 : 7} p={ease(t, 0.5 + i * 0.15, 0.7 + i * 0.15)} u={u} />)}
        </div>
      )}

      <Visual sc={sc} t={t} u={u} icons={icons} fg={fg} ctaWord={ctaWord} frame={frame} />

      <div style={{ position: "absolute", left: dx - 18 * u, top: dy - 18 * u, width: 36 * u, height: 36 * u, borderRadius: "50%", background: RED, boxShadow: `0 ${6 * u}px ${12 * u}px #E3262F55` }} />

      <div style={{ position: "absolute", left: 0, right: 0, top: 1300 * u, display: "flex", justifyContent: "center", gap: 18 * u }}>
        {pair.map((w, k) => {
          const on = time >= w.start;
          const active = on && time < w.end + 0.05;
          const p = ease(time, w.start, w.start + 0.18);
          return (
            <span key={g0 + k} style={{ fontFamily: HEAD, fontSize: 84 * u, lineHeight: 1.15, color: active ? "#fff" : fg, background: active ? RED : "transparent", padding: `0 ${16 * u}px`, borderRadius: 12 * u, opacity: on ? 1 : 0.25, transform: `scale(${0.85 + 0.15 * p})`, display: "inline-block" }}>
              {up(w.text.replace(/[,.]$/, ""))}
            </span>
          );
        })}
      </div>

      <div style={{ position: "absolute", left: 0, bottom: 0, height: 10 * u, width: `${(frame / durationInFrames) * 100}%`, background: RED }} />

      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.5} />
    </AbsoluteFill>
  );
};
