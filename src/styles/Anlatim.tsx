import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimIcon, type IconData } from "../scene/AnimIcon";
import type { VideoProps } from "../types";

// ANLATIM · DistilBook taktikleri
// Tek, büyüyen bir tuval: her öğe söylendiği kelimede çizilerek belirir;
// kamera bölgeler arasında dolaşır; kısa etiketler ve akan oklar; sade
// 3 renk; sonda kamera geri çekilip bütün resmi (özet) gösterir.

type Item = {
  k: number;
  t: number;
  type: "title" | "icon" | "label" | "arrow" | "number" | "badge" | "comment" | "phone";
  x?: number;
  y?: number;
  size?: number;
  icon?: string;
  text?: string;
  sub?: string;
  color?: "navy" | "gold" | "red" | "green";
  from?: [number, number];
  to?: [number, number];
};
type Canvas = { zones: { y: number }[]; items: Item[] };

const NAVY = "#1F3A68";
const INK = "#16243D";
const GOLD = "#E2A93B";
const RED = "#D64545";
const GREEN = "#2E8B57";
const COL = { navy: NAVY, gold: GOLD, red: RED, green: GREEN };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.bezier(0.65, 0, 0.35, 1);
const out = Easing.bezier(0.16, 1, 0.3, 1);
const ease = (t: number, a: number, b: number, e = out) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: e });

const ZONE_H = 1150;
const SCREEN_Y = 800; // bölge merkezinin ekrandaki yeri

const ItemView: React.FC<{ it: Item; lt: number; icons: Record<string, IconData>; time: number; frame: number }> = ({ it, lt, icons, time, frame }) => {
  const x = it.x ?? 0;
  const y = it.y ?? 0;
  const col = COL[it.color ?? "navy"];
  switch (it.type) {
    case "title": {
      const p = ease(lt, 0, 0.5);
      const sub = it.sub?.split(" ") ?? [];
      return (
        <div style={{ position: "absolute", left: x, top: y, width: 900 }}>
          <div style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 100, color: INK, letterSpacing: 1, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }}>{it.text}</div>
          <div style={{ height: 10, width: 520 * ease(lt, 0.3, 0.8), background: GOLD, borderRadius: 5, marginTop: 6 }} />
          <div style={{ marginTop: 18, fontFamily: "Inter", fontWeight: 600, fontSize: 40, color: "#5A6478", opacity: ease(lt, 0.5, 0.9) }}>
            {sub.map((w, i) => (
              <span key={i} style={{ color: i >= sub.length - 2 ? GOLD : undefined, fontWeight: i >= sub.length - 2 ? 800 : 600 }}>
                {w}{" "}
              </span>
            ))}
          </div>
        </div>
      );
    }
    case "icon": {
      const sz = (it.size ?? 200) * 1.3;
      const p = ease(lt, 0, 0.35);
      const tint = it.color === "red" ? "#FBE3E3" : it.color === "gold" ? "#FCEFD3" : "#E3EAF6";
      return (
        <div style={{ position: "absolute", left: x - sz / 2, top: y - sz / 2, width: sz, height: sz, transform: `scale(${0.8 + 0.2 * p}) translateY(${Math.sin(time * 1.6 + x) * 4}px)`, opacity: Math.min(1, p * 3), display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "absolute", width: sz * 0.92, height: sz * 0.92, borderRadius: "50%", background: tint, transform: `scale(${ease(lt, 0, 0.45)})` }} />
          <div style={{ position: "relative" }}>
          <AnimIcon name={it.icon!} data={icons[it.icon!]} t={lt} size={sz * 0.78} stroke={2.2} color={it.color === "red" ? RED : NAVY} accent={it.color === "red" ? RED : it.color === "gold" ? GOLD : "#4C7BD9"} />
          </div>
        </div>
      );
    }
    case "label": {
      const len = it.text?.length ?? 0;
      const n = Math.round(len * ease(lt, 0.1, 0.1 + Math.min(0.7, len * 0.04), Easing.linear));
      return (
        <div style={{ position: "absolute", left: x - 300, top: y, width: 600, textAlign: "center", fontFamily: "Inter", fontWeight: 800, fontSize: 46, color: INK }}>
          {it.text?.slice(0, n)}
        </div>
      );
    }
    case "number": {
      const p = ease(lt, 0, 0.4);
      return (
        <div style={{ position: "absolute", left: x - 200, top: y, width: 400, textAlign: "center", fontFamily: "Inter", fontWeight: 900, fontSize: 92, color: col, transform: `scale(${0.6 + 0.4 * p})`, opacity: p }}>
          {it.text}
        </div>
      );
    }
    case "badge": {
      const p = ease(lt, 0, 0.35);
      return (
        <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, 0) scale(${p})` }}>
          <div style={{ background: col, color: "#fff", fontFamily: "Inter", fontWeight: 800, fontSize: 36, padding: "8px 26px", borderRadius: 999, whiteSpace: "nowrap" }}>{it.text}</div>
        </div>
      );
    }
    case "arrow": {
      const [x1, y1] = it.from!;
      const [x2, y2] = it.to!;
      const mx = (x1 + x2) / 2 + (y2 - y1) * 0.12;
      const my = (y1 + y2) / 2 - (x2 - x1) * 0.12;
      const d = ease(lt, 0.05, 0.6);
      const ang = Math.atan2(y2 - my, x2 - mx);
      const left = Math.min(x1, x2, mx) - 60;
      const top = Math.min(y1, y2, my) - 60;
      const w = Math.max(x1, x2, mx) - left + 60;
      const h = Math.max(y1, y2, my) - top + 60;
      const P = (a: number, b: number) => `${a - left} ${b - top}`;
      const path = `M ${P(x1, y1)} Q ${P(mx, my)} ${P(x2, y2)}`;
      return (
        <svg style={{ position: "absolute", left, top, overflow: "visible" }} width={w} height={h}>
          <path d={path} fill="none" stroke={col} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} opacity={0.35} />
          {d > 0.98 && <path d={path} fill="none" stroke={col} strokeWidth={10} strokeLinecap="round" strokeDasharray="22 26" strokeDashoffset={-time * 90} />}
          <g transform={`translate(${x2 - left} ${y2 - top}) rotate(${(ang * 180) / Math.PI})`} opacity={ease(lt, 0.5, 0.65)}>
            <path d="M -30 -20 L 4 0 L -30 20" fill="none" stroke={col} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      );
    }
    case "comment": {
      const p = ease(lt, 0, 0.4);
      const typed = Math.min(it.text!.length, Math.floor(Math.max(0, lt - 0.35) * 9));
      return (
        <div style={{ position: "absolute", left: x - 430, top: y - 70, width: 860, height: 140, borderRadius: 30, background: "#fff", border: `5px solid ${INK}`, boxShadow: "0 24px 50px #16243D22", display: "flex", alignItems: "center", gap: 20, padding: "0 20px", transform: `scale(${0.85 + 0.15 * p})`, opacity: p }}>
          <div style={{ width: 70, height: 70, borderRadius: "50%", background: GOLD, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter", fontWeight: 900, fontSize: 34 }}>S</div>
          <div style={{ flex: 1, fontFamily: "Inter", fontWeight: 900, fontSize: 58, color: INK }}>
            {it.text!.slice(0, typed)}
            <span style={{ color: GOLD, opacity: frame % 16 < 8 ? 1 : 0 }}>|</span>
          </div>
          <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 30, color: "#fff", background: NAVY, borderRadius: 16, padding: "18px 26px" }}>Yorum yap</div>
        </div>
      );
    }
    case "phone": {
      const p = ease(lt, 0, 0.4);
      const typed = Math.min(it.text!.length, Math.floor(Math.max(0, lt - 0.3) * 18));
      return (
        <div style={{ position: "absolute", left: x - 330, top: y - 60, width: 660, height: 120, borderRadius: 60, background: "#F1F4FA", border: `4px solid ${typed < it.text!.length ? GOLD : "#D5DCE8"}`, display: "flex", alignItems: "center", gap: 18, padding: "0 30px", transform: `translateY(${(1 - p) * 60}px)`, opacity: p }}>
          <AnimIcon name="search" data={icons["search"]} t={lt} size={56} color={NAVY} />
          <span style={{ fontFamily: "Inter", fontWeight: 700, fontSize: 44, color: INK }}>{it.text!.slice(0, typed)}</span>
        </div>
      );
    }
  }
  return null;
};

export const Anlatim: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  if (!timeline) return null;
  const tl = timeline as typeof timeline & { canvas: Canvas | null; icons: Record<string, IconData> };
  const { words, phrases, icons } = tl;
  const canvas = tl.canvas;
  const u = width / 1080;
  const time = frame / fps;
  if (!canvas) return <AbsoluteFill style={{ background: "#fff" }} />;

  // aynı kelimedeki öğeler 0,12 sn arayla
  const items = canvas.items.map((it, i) => {
    const same = canvas.items.slice(0, i).filter((x) => x.k === it.k).length;
    return { ...it, t0: it.t + same * 0.12 };
  });
  const yOf = (it: Item) => it.y ?? it.from?.[1] ?? 0;
  const zoneOf = (y: number) => {
    let z = 0;
    canvas.zones.forEach((zz, i) => {
      if (y >= zz.y) z = i;
    });
    return z;
  };
  const started = items.filter((it) => time >= it.t0 - 0.35);
  const last = started[started.length - 1] ?? items[0];
  const zi = zoneOf(yOf(last));
  const zStart = (items.find((it) => zoneOf(yOf(it)) === zi)?.t0 ?? 0) - 0.35;
  const prevZ = Math.max(0, zi - 1);
  const zc = (i: number) => canvas.zones[i].y + ZONE_H / 2;
  const mv = ease(time, zStart, zStart + 0.8, io);
  let camY = zi === 0 ? zc(0) : zc(prevZ) + (zc(zi) - zc(prevZ)) * mv;
  let scale = 1.08 + 0.03 * Math.sin(time * 0.5);
  let camX = 540 + Math.sin(time * 0.4) * 10;
  if (last.x != null) camX += (last.x - 540) * 0.06;

  // özet: son kelimede kamera geri çekilip tüm tuvali gösterir
  const totalH = canvas.zones[canvas.zones.length - 1].y + ZONE_H;
  const lastEnd = words[words.length - 1].end;
  const recap = ease(time, lastEnd - 0.4, lastEnd + 0.5, io);
  if (recap > 0) {
    const fitS = Math.min(1500 / totalH, 1);
    scale = scale + (fitS - scale) * recap;
    camY = camY + (totalH / 2 - camY) * recap;
    camX = camX + (540 - camX) * recap;
  }

  const ph = phrases.find((p, i) => time >= p.start && time < (phrases[i + 1]?.start ?? Infinity)) ?? phrases[0];
  const capWords = words.slice(ph.first, ph.last + 1);
  const dotGap = 40 * u;

  return (
    <AbsoluteFill style={{ background: "#FFFFFF", overflow: "hidden" }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="an" x={0} y={(-camY * u * 0.2) % dotGap} width={dotGap} height={dotGap} patternUnits="userSpaceOnUse">
            <circle cx={dotGap / 2} cy={dotGap / 2} r={2 * u} fill="#E3E7EE" />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#an)" />
      </svg>

      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: totalH, transformOrigin: "0 0", transform: `scale(${u}) translate(540px, ${SCREEN_Y}px) scale(${scale}) translate(${-camX}px, ${-camY}px)` }}>
        {items.map((it, i) => (time >= it.t0 ? <ItemView key={i} it={it} lt={time - it.t0} icons={icons} time={time} frame={frame} /> : null))}
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 1560 * u, height: 360 * u, background: "linear-gradient(#ffffff00, #ffffff 30%)" }} />
      <div style={{ position: "absolute", left: 80 * u, right: 80 * u, top: 1640 * u, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `${4 * u}px ${18 * u}px` }}>
        {capWords.map((w, k) => {
          const on = time >= w.start;
          const active = on && time < w.end + 0.05;
          return (
            <span key={k} style={{ position: "relative", fontFamily: "Inter", fontWeight: 800, fontSize: 62 * u, color: INK, opacity: on ? 1 : 0.25 }}>
              {w.text}
              <span style={{ position: "absolute", left: 0, right: 0, bottom: -2 * u, height: 8 * u, borderRadius: 4 * u, background: GOLD, transform: `scaleX(${active ? 1 : 0})`, transformOrigin: "left" }} />
            </span>
          );
        })}
      </div>

      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.45} />
    </AbsoluteFill>
  );
};
