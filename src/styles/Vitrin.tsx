import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimIcon, type IconData } from "../scene/AnimIcon";
import type { Scene } from "../scene/SceneView";
import type { VideoProps } from "../types";

// VİTRİN · motion-designer showreel dili (prompt-motion referansı)
// HUD çerçevesi + bölüm başlıkları (kırmızı/mavi kaymalı gölge) + her sahnede
// farklı üretken görsel: ızgara, dalga manzarası, panel, şerit düğüm,
// parçacık, yay üzerinde yazı. İkon görselin merkezinde canlanır.

const INK = "#111318";
const OR = "#FF4A1C";
const BL = "#3B5BFF";
const PU = "#6D4AFF";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: out });

type Kind = "grid" | "terrain" | "dash" | "ribbon" | "particles" | "arc";
const kindOf = (s: Scene, i: number): Kind => {
  if (s.template === "counter" || s.template === "phone") return "dash";
  if (s.template === "pair") return "ribbon";
  if (s.template === "trio") return "grid";
  if (s.template === "alert") return "terrain";
  if (s.template === "stamp") return "particles";
  return (["grid", "terrain", "ribbon", "particles", "arc", "dash"] as Kind[])[i % 6];
};

const Grid: React.FC<{ t: number; W: number; H: number; col: string }> = ({ t, W, H, col }) => {
  const n = 7;
  const c = W / n;
  const rows = Math.ceil(H / c);
  return (
    <svg width={W} height={H}>
      {Array.from({ length: n * rows }).map((_, k) => {
        const x = k % n;
        const y = Math.floor(k / n);
        const d = Math.hypot(x - 3, y - (rows - 1) / 2);
        const w = Math.sin(t * 3 - d * 0.7);
        const s = c * (0.35 + 0.25 * w) * ease(t, d * 0.05, d * 0.05 + 0.3);
        const r = s * (0.5 + 0.5 * Math.sin(t * 2 + x * 0.6));
        const hot = (x * 3 + y * 5 + Math.floor(t * 2)) % 11 === 0;
        return <rect key={k} x={x * c + c / 2 - s / 2} y={y * c + c / 2 - s / 2} width={s} height={s} rx={r / 2} fill={hot ? "#C6E83A" : col} opacity={0.15 + 0.6 * (0.5 + 0.5 * w)} transform={`rotate(${w * 25} ${x * c + c / 2} ${y * c + c / 2})`} />;
      })}
    </svg>
  );
};

const Terrain: React.FC<{ t: number; W: number; H: number; col: string }> = ({ t, W, H, col }) => {
  const lines = 26;
  return (
    <svg width={W} height={H}>
      <circle cx={W / 2} cy={H * 0.42} r={W * 0.28 * ease(t, 0, 0.6)} fill={col} opacity={0.9} />
      {Array.from({ length: lines }).map((_, i) => {
        const y0 = H * 0.35 + i * ((H * 0.6) / lines);
        const pts: string[] = [];
        for (let k = 0; k <= 60; k++) {
          const x = (k / 60) * W;
          const center = Math.exp(-Math.pow((k - 30) / 11, 2));
          const n = Math.sin(k * 0.55 + i * 0.9 + t * 2.4) * 0.5 + Math.sin(k * 1.3 - t * 1.7 + i) * 0.3;
          pts.push(`${x},${y0 - center * (30 + 40 * n) * (W / 900) * ease(t, i * 0.02, i * 0.02 + 0.4)}`);
        }
        return <polyline key={i} points={pts.join(" ")} fill="#fff" stroke={INK} strokeWidth={W / 420} />;
      })}
    </svg>
  );
};

const Dash: React.FC<{ t: number; W: number; H: number; col: string; seed: number }> = ({ t, W, H, col, seed }) => {
  const big = Math.round(1284960 * ease(t, 0, 1.2) * (0.6 + (seed % 5) / 10));
  const pct = Math.round(98 * ease(t, 0.2, 1.2));
  const bars = Array.from({ length: 11 }).map((_, i) => 0.25 + 0.75 * Math.abs(Math.sin(i * 1.7 + seed)));
  const f = W / 900;
  return (
    <svg width={W} height={H}>
      <text x={40 * f} y={150 * f} fontFamily="Inter" fontWeight={900} fontSize={120 * f} fill={INK}>{big.toLocaleString("tr-TR")}</text>
      <text x={40 * f} y={190 * f} fontFamily="JetBrainsMono" fontSize={22 * f} fill="#777">TOPLAM · ÖRNEK</text>
      {bars.map((b, i) => {
        const h = b * 260 * f * ease(t, 0.2 + i * 0.05, 0.6 + i * 0.05);
        return <rect key={i} x={(40 + i * 44) * f} y={500 * f - h} width={30 * f} height={h} fill={i === 7 ? OR : INK} />;
      })}
      <g transform={`translate(${720 * f} ${360 * f})`}>
        <circle r={110 * f} fill="none" stroke="#E6E6EA" strokeWidth={22 * f} />
        <circle r={110 * f} fill="none" stroke={col} strokeWidth={22 * f} pathLength={100} strokeDasharray={`${pct} 100`} transform="rotate(-90)" strokeLinecap="round" />
        <circle r={78 * f} fill="none" stroke={OR} strokeWidth={10 * f} pathLength={100} strokeDasharray={`${pct * 0.7} 100`} transform={`rotate(${-90 + t * 30})`} />
        <text y={14 * f} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={52 * f} fill={INK}>%{pct}</text>
      </g>
      <polyline points={Array.from({ length: 30 }).map((_, k) => `${(40 + k * 28) * f},${(720 - k * 6 - Math.sin(k * 0.8 + t * 2) * 20 - k * k * 0.15) * f}`).join(" ")} fill="none" stroke={OR} strokeWidth={5 * f} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(t, 0.3, 1.3)} />
    </svg>
  );
};

const Ribbon: React.FC<{ t: number; W: number; H: number }> = ({ t, W, H }) => {
  const strands = 9;
  return (
    <svg width={W} height={H}>
      <defs>
        <linearGradient id="rb" x1="0" x2="1">
          <stop offset="0%" stopColor="#FF4FD8" />
          <stop offset="50%" stopColor={PU} />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      {Array.from({ length: strands }).map((_, s) => {
        const pts: string[] = [];
        for (let k = 0; k <= 160; k++) {
          const a = (k / 160) * Math.PI * 2;
          const x = W / 2 + Math.sin(a * 2 + t * 0.9) * W * 0.32 + Math.sin(a * 3 + s * 0.08) * 16;
          const y = H / 2 + Math.sin(a * 3 + t * 0.6) * H * 0.3 + Math.cos(a + s * 0.1) * 14;
          pts.push(`${x},${y}`);
        }
        return <polyline key={s} points={pts.join(" ")} fill="none" stroke="url(#rb)" strokeWidth={W / 300} opacity={0.35 + s / strands / 2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(t, s * 0.03, s * 0.03 + 0.8)} />;
      })}
    </svg>
  );
};

const Particles: React.FC<{ t: number; W: number; H: number }> = ({ t, W, H }) => {
  const cols = [OR, BL, PU, "#C6E83A", "#22D3EE", INK];
  const gather = ease(t, 0, 0.9);
  return (
    <svg width={W} height={H}>
      {Array.from({ length: 70 }).map((_, i) => {
        const a = i * 2.39996;
        const r0 = (0.15 + (i % 13) / 13) * W * 0.55;
        const r = r0 * (1.6 - 0.9 * gather) + Math.sin(t * 3 + i) * 8;
        const x = W / 2 + Math.cos(a + t * 0.4) * r;
        const y = H / 2 + Math.sin(a + t * 0.4) * r;
        const s = (6 + (i % 5) * 3) * (W / 900);
        if (i % 3 === 0) return <circle key={i} cx={x} cy={y} r={s} fill={cols[i % 6]} />;
        if (i % 3 === 1) return <rect key={i} x={x} y={y} width={s * 1.6} height={s * 1.6} fill={cols[i % 6]} transform={`rotate(${t * 90 + i * 20} ${x} ${y})`} />;
        return <path key={i} d={`M ${x} ${y - s} L ${x + s} ${y + s} L ${x - s} ${y + s} Z`} fill={cols[i % 6]} />;
      })}
    </svg>
  );
};

const ArcText: React.FC<{ t: number; W: number; H: number; text: string; id: string }> = ({ t, W, H, text, id }) => {
  const sweep = ease(t, 0, 0.8);
  return (
    <svg width={W} height={H}>
      <defs>
        <path id={id} d={`M ${W * 0.08} ${H * 0.62} Q ${W / 2} ${H * (0.62 - 0.5 * sweep)} ${W * 0.92} ${H * 0.62}`} />
      </defs>
      <path d={`M ${W * 0.08} ${H * 0.72} Q ${W / 2} ${H * (0.72 - 0.5 * sweep)} ${W * 0.92} ${H * 0.72}`} fill="none" stroke={OR} strokeWidth={W / 150} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - sweep} />
      <text fontFamily="ArchivoBlack" fontSize={W / 9} fill={INK} letterSpacing={W / 120}>
        <textPath href={`#${id}`} startOffset={`${50 - 50 * sweep + Math.sin(t * 2) * 2}%`}>{text}</textPath>
      </text>
    </svg>
  );
};

const Chroma: React.FC<{ text: string; size: number; p: number; t: number }> = ({ text, size, p, t }) => {
  const off = (1 - p) * 30 + 5 + Math.sin(t * 8) * 1.5;
  const base: React.CSSProperties = { position: "absolute", left: 0, top: 0, fontFamily: "ArchivoBlack", fontSize: size, lineHeight: 1, letterSpacing: -size * 0.02, whiteSpace: "nowrap" };
  return (
    <div style={{ position: "relative", height: size, transform: `translateX(${(1 - p) * -80}px)`, opacity: p }}>
      <span style={{ ...base, color: OR, transform: `translate(${off * 0.6}px, ${off * 0.3}px)`, mixBlendMode: "multiply" }}>{text}</span>
      <span style={{ ...base, color: BL, transform: `translate(${-off * 0.4}px, ${-off * 0.2}px)`, mixBlendMode: "multiply" }}>{text}</span>
      <span style={{ ...base, position: "relative", color: INK }}>{text}</span>
    </div>
  );
};

const ICON_POS: Record<Kind, [number, number, number]> = {
  grid: [0.5, 0.5, 300],
  terrain: [0.5, 0.42, 230],
  dash: [0.8, 0.4, 0],
  ribbon: [0.5, 0.5, 260],
  particles: [0.5, 0.5, 300],
  arc: [0.5, 0.82, 200],
};

export const Vitrin: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  if (!timeline) return null;
  const tl = timeline as typeof timeline & { scenes: Scene[]; icons: Record<string, IconData> };
  const { words, scenes, icons, ctaWord } = tl;
  const u = width / 1080;
  const time = frame / fps;
  const si = Math.max(0, scenes.findIndex((s, i) => time >= s.start && time < (scenes[i + 1]?.start ?? Infinity)));
  const sc = scenes[si];
  const local = time - sc.start;
  const kind = kindOf(sc, si);
  const accent = [OR, BL, PU][si % 3];
  const title = sc.template === "cta" ? ctaWord ?? "" : (sc.label ?? "").split(" → ").pop() ?? "";
  const titleSize = Math.min(150, 1700 / Math.max(5, title.length)) * u;
  const VW = 940 * u;
  const VH = 900 * u;
  const slice = interpolate(local, [0, 0.18], [1, 0], clamp);
  const flash = interpolate(local, [0, 0.08], [0.5, 0], clamp);
  const ws = words.slice(sc.first, sc.last + 1);
  const tc = `00:${String(Math.floor(time)).padStart(2, "0")}:${String(frame % fps).padStart(2, "0")}`;

  let visual: React.ReactNode;
  if (kind === "grid") visual = <Grid t={local} W={VW} H={VH} col={accent} />;
  else if (kind === "terrain") visual = <Terrain t={local} W={VW} H={VH} col={sc.template === "alert" ? "#E5243B" : OR} />;
  else if (kind === "dash") visual = <Dash t={local} W={VW} H={VH} col={accent} seed={si} />;
  else if (kind === "ribbon") visual = <Ribbon t={local} W={VW} H={VH} />;
  else if (kind === "particles") visual = <Particles t={local} W={VW} H={VH} />;
  else visual = <ArcText id={`arc${si}`} t={local} W={VW} H={VH} text={ws.slice(0, 3).map((w) => w.text.replace(/[,.]/g, "")).join(" ").toLocaleUpperCase("tr-TR")} />;

  const [ix, iy, isz] = ICON_POS[kind];
  const iconName = sc.template === "cta" ? "message-circle" : sc.icons?.[sc.icons.length - 1];

  return (
    <AbsoluteFill style={{ background: "#fff", overflow: "hidden" }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="vt" x={0} y={0} width={36 * u} height={36 * u} patternUnits="userSpaceOnUse">
            <circle cx={18 * u} cy={18 * u} r={1.8 * u} fill="#D9DCE3" />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#vt)" />
      </svg>

      {/* bölüm başlığı */}
      <div style={{ position: "absolute", left: 70 * u, top: 200 * u }}>
        <div style={{ fontFamily: "JetBrainsMono", fontSize: 24 * u, color: "#777", marginBottom: 14 * u, letterSpacing: 3 * u }}>
          {String(si + 1).padStart(2, "0")} — {sc.template === "cta" ? "YORUMLARA YAZ" : "HAK REHBERİ"}
        </div>
        <Chroma text={title} size={titleSize} p={ease(local, 0.05, 0.4)} t={time} />
      </div>

      {/* üretken görsel + ikon */}
      <div style={{ position: "absolute", left: (width - VW) / 2, top: 470 * u, width: VW, height: VH }}>
        {visual}
        {iconName && isz > 0 && (
          <div style={{ position: "absolute", left: VW * ix - (isz * u) / 2, top: VH * iy - (isz * u) / 2, width: isz * u, height: isz * u, borderRadius: "50%", background: "#fff", boxShadow: `0 ${20 * u}px ${50 * u}px #0000002a`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${ease(local, 0.15, 0.5)})` }}>
            <AnimIcon name={iconName} data={icons[iconName]} t={local - 0.1} size={isz * 0.62 * u} accent={accent} />
          </div>
        )}
      </div>

      {/* altyazı */}
      <div style={{ position: "absolute", left: 70 * u, right: 70 * u, top: 1420 * u, display: "flex", flexWrap: "wrap", gap: `${4 * u}px ${18 * u}px` }}>
        {ws.map((w, k) => {
          const on = time >= w.start;
          const active = on && time < w.end + 0.05;
          return (
            <span key={k} style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 78 * u, lineHeight: 1.12, color: active ? accent : INK, opacity: on ? 1 : 0.15, letterSpacing: -1 * u }}>
              {w.text}
            </span>
          );
        })}
      </div>

      {/* HUD çerçevesi */}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {[[40, 40, 1, 1], [width / u - 40, 40, -1, 1], [40, height / u - 40, 1, -1], [width / u - 40, height / u - 40, -1, -1]].map(([x, y, sx, sy], i) => (
          <path key={i} d={`M ${x * u} ${(y + sy * 50) * u} V ${y * u} H ${(x + sx * 50) * u}`} fill="none" stroke={INK} strokeWidth={3 * u} />
        ))}
      </svg>
      <div style={{ position: "absolute", left: 70 * u, top: 70 * u, fontFamily: "JetBrainsMono", fontSize: 22 * u, color: INK, letterSpacing: 2 * u }}>HAK REHBERİ · {timeline.id.replace("_", "-")}</div>
      <div style={{ position: "absolute", right: 70 * u, top: 70 * u, fontFamily: "JetBrainsMono", fontSize: 22 * u, color: INK, display: "flex", alignItems: "center", gap: 10 * u }}>
        <span style={{ width: 14 * u, height: 14 * u, borderRadius: "50%", background: OR, opacity: frame % 30 < 15 ? 1 : 0.2 }} /> REC {tc}
      </div>
      <div style={{ position: "absolute", left: 70 * u, bottom: 70 * u, fontFamily: "JetBrainsMono", fontSize: 22 * u, color: INK }}>SAHNE {String(si + 1).padStart(2, "0")}/{String(scenes.length).padStart(2, "0")}</div>
      <div style={{ position: "absolute", right: 70 * u, bottom: 78 * u, width: 300 * u, height: 6 * u, background: "#E5E7EB" }}>
        <div style={{ width: `${(frame / durationInFrames) * 100}%`, height: "100%", background: OR }} />
      </div>

      {/* geçiş: dilimler + flaş */}
      {slice > 0 && si > 0 && Array.from({ length: 6 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: (i * height) / 6, height: height / 6 + 1, background: i % 2 ? INK : accent, transform: `translateX(${(i % 2 ? 1 : -1) * (1 - slice) * 110}%)` }} />
      ))}
      {flash > 0 && si > 0 && <AbsoluteFill style={{ background: "#fff", opacity: flash }} />}

      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.55} />
    </AbsoluteFill>
  );
};
