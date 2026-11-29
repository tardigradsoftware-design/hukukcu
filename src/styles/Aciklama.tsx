import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimIcon, type IconData } from "../scene/AnimIcon";
import type { Scene } from "../scene/SceneView";
import type { VideoProps } from "../types";

// AÇIKLAMA · ürün tanıtımı (explainer) dili, prompt-motion referansı
// 1) Belge fırtınası + yükselen sayaç (karmaşa)  2) Kavram düğümleri merkeze
// akar (tek net yapı)  3) Girdap: parçacıklar logoda toplanır
// 4) Girdi (yorum) -> HAK REHBERİ -> çıktılar (rehber kartları)

const NAVY = "#0E1A2B";
const MUTED = "#7A8599";
const BARS = ["#22C55E", "#3B82F6", "#EC4899"];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: out });
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Logo: React.FC<{ t: number; u: number }> = ({ t, u }) => (
  <div style={{ display: "flex", gap: 10 * u, alignItems: "flex-end" }}>
    {BARS.map((c, i) => (
      <div key={i} style={{ width: 34 * u, height: (150 + i * 14 + Math.sin(t * 3 + i) * 8) * u, borderRadius: 14 * u, background: `linear-gradient(${c}, ${c}99)`, boxShadow: `0 0 ${40 * u}px ${c}88` }} />
    ))}
  </div>
);

const Pill: React.FC<{ icon?: string; label: string; icons: Record<string, IconData>; t: number; u: number; hot: boolean; color: string }> = ({ icon, label, icons, t, u, hot, color }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14 * u, padding: `${14 * u}px ${26 * u}px ${14 * u}px ${16 * u}px`, borderRadius: 999, background: "#fff", border: `${3 * u}px solid ${hot ? color : "#E3E8F0"}`, boxShadow: hot ? `0 0 ${40 * u}px ${color}55, 0 ${10 * u}px ${30 * u}px #0E1A2B1a` : `0 ${8 * u}px ${20 * u}px #0E1A2B12`, whiteSpace: "nowrap" }}>
    {icon && (
      <div style={{ width: 64 * u, height: 64 * u, borderRadius: "50%", background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <AnimIcon name={icon} data={icons[icon]} t={t} size={44 * u} accent={color} />
      </div>
    )}
    <span style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 34 * u, color: NAVY, letterSpacing: 1 * u }}>{label}</span>
  </div>
);

const lastLabel = (s: Scene) => (s.label ?? "").split(" → ").pop() ?? "";

export const Aciklama: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  if (!timeline) return null;
  const tl = timeline as typeof timeline & { scenes: Scene[]; icons: Record<string, IconData> };
  const { words, scenes, icons, ctaWord } = tl;
  const u = width / 1080;
  const time = frame / fps;
  const si = Math.max(0, scenes.findIndex((s, i) => time >= s.start && time < (scenes[i + 1]?.start ?? Infinity)));
  const ctaI = scenes.findIndex((s) => s.template === "cta");
  const ctaStart = ctaI >= 0 ? scenes[ctaI].start : Infinity;
  const hookEnd = scenes[Math.min(2, scenes.length - 1)].start; // ilk 2 sahne: fırtına
  const nodes = scenes.slice(2, ctaI >= 0 ? ctaI : scenes.length);
  const outputs = ctaI >= 0 ? scenes.slice(ctaI + 1) : [];
  const CX = width / 2;
  const CY = 760 * u;
  const sc = scenes[si];

  // 1) belge fırtınası
  const stormP = time / Math.max(0.5, hookEnd);
  const pageCount = Math.round(interpolate(stormP, [0, 0.25, 0.5, 0.75, 1], [1, 8, 256, 4096, 12480], clamp));
  const shown = Math.min(140, Math.max(1, Math.round(Math.pow(Math.min(1, stormP), 1.6) * 140)));
  const stormOut = ease(time, hookEnd - 0.1, hookEnd + 0.5);

  // 3) girdap
  const vortex = interpolate(time, [ctaStart - 0.9, ctaStart + 0.4], [0, 1], clamp);
  const inD = time >= ctaStart;

  const ws = words.slice(sc.first, sc.last + 1);
  const isEm = (w: string) => /para|iade|alacak|zamanaşımı|devlet|e-devlet|hesab|rehber|saniye|emeklilik|sigorta|sağlık/i.test(w);

  return (
    <AbsoluteFill style={{ background: "#FBFCFE", overflow: "hidden" }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="ad2" width={38 * u} height={38 * u} patternUnits="userSpaceOnUse">
            <circle cx={19 * u} cy={19 * u} r={1.8 * u} fill="#DCE1EA" />
          </pattern>
          <radialGradient id="halo">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.18} />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect width={width} height={height} fill="url(#ad2)" />
        <circle cx={CX} cy={CY} r={(520 + 40 * Math.sin(time)) * u} fill="url(#halo)" />
      </svg>

      {/* 1) BELGE FIRTINASI */}
      {stormOut < 1 && (
        <AbsoluteFill style={{ opacity: 1 - stormOut, transform: `scale(${1 + stormOut * 0.6})` }}>
          {Array.from({ length: shown }).map((_, i) => {
            const z = rnd(i * 3);
            const first = i === 0;
            const x = first ? CX - 130 * u : (rnd(i) * 1.3 - 0.15) * width + Math.sin(time * 0.8 + i) * 30 * u;
            const y = first ? CY - 170 * u : (rnd(i + 7) * 1.1 - 0.05) * height + ((time * (40 + z * 120) * u) % (200 * u)) - 100 * u;
            const s = first ? 2 : 0.35 + z * 0.9;
            const rot = first ? Math.sin(time) * 3 : (rnd(i + 3) - 0.5) * 60 + time * (rnd(i + 5) - 0.5) * 40;
            const born = first ? 0 : Math.pow(i / 140, 1 / 1.6) * hookEnd;
            const p = ease(time, born, born + 0.3);
            return (
              <div key={i} style={{ position: "absolute", left: x, top: y, width: 130 * u * s, height: 170 * u * s, background: i % 7 === 0 ? "#FFF6D6" : "#fff", borderRadius: 4 * u, boxShadow: `0 ${6 * u * s}px ${18 * u * s}px #0E1A2B22`, transform: `rotate(${rot}deg) scale(${p})`, opacity: p * (first ? 1 : 0.5 + z * 0.5), padding: 12 * u * s, filter: !first && z < 0.25 ? `blur(${2 * u}px)` : undefined }}>
                {[0, 1, 2, 3, 4].map((k) => (
                  <div key={k} style={{ height: 6 * u * s, width: `${k === 0 ? 60 : 90 - k * 8}%`, background: k === 0 ? NAVY : "#D5DBE5", marginBottom: 9 * u * s, borderRadius: 3 * u }} />
                ))}
              </div>
            );
          })}
          <div style={{ position: "absolute", left: 70 * u, bottom: 400 * u, display: "flex", alignItems: "baseline", gap: 14 * u }}>
            <span style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 110 * u, color: NAVY }}>{pageCount.toLocaleString("tr-TR")}</span>
            <span style={{ fontFamily: "Inter", fontWeight: 700, fontSize: 40 * u, color: MUTED }}>belge</span>
          </div>
        </AbsoluteFill>
      )}

      {/* 2) KAVRAM DÜĞÜMLERİ → SEN */}
      {time >= hookEnd - 0.2 && !inD && nodes.length > 0 && (() => {
        const n = nodes.length;
        const hubIn = ease(time, hookEnd, hookEnd + 0.5);
        const pos = nodes.map((_, i) => {
          const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
          return [CX + Math.cos(a) * 330 * u, CY + Math.sin(a) * 430 * u] as const;
        });
        return (
          <AbsoluteFill style={{ opacity: hubIn * (1 - vortex) }}>
            <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
              {nodes.map((nd, i) => {
                if (time < nd.start) return null;
                const [x, y] = pos[i];
                const d = ease(time, nd.start + 0.15, nd.start + 0.7);
                const mx = (x + CX) / 2 + (y - CY) * 0.25;
                const my = (y + CY) / 2 - (x - CX) * 0.25;
                const ph = (time * 0.9 + i * 0.3) % 1;
                const bx = (1 - ph) ** 2 * x + 2 * (1 - ph) * ph * mx + ph ** 2 * CX;
                const by = (1 - ph) ** 2 * y + 2 * (1 - ph) * ph * my + ph ** 2 * CY;
                const col = BARS[i % 3];
                return (
                  <g key={i}>
                    <path d={`M ${x} ${y} Q ${mx} ${my} ${CX} ${CY}`} fill="none" stroke={col} strokeWidth={4 * u} strokeOpacity={0.55} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
                    {d > 0.95 && <circle cx={bx} cy={by} r={8 * u} fill={col} />}
                  </g>
                );
              })}
            </svg>
            <div style={{ position: "absolute", left: CX - 110 * u, top: CY - 110 * u, width: 220 * u, height: 220 * u, borderRadius: "50%", background: "#fff", border: `${4 * u}px solid ${NAVY}`, boxShadow: `0 0 ${60 * u}px #3B82F644`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${hubIn * (1 + 0.03 * Math.sin(time * 4))})` }}>
              <svg viewBox="0 0 24 24" width={90 * u} height={90 * u}>
                <circle cx={12} cy={8} r={4} fill="none" stroke={NAVY} strokeWidth={1.6} />
                <path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" fill="none" stroke={NAVY} strokeWidth={1.6} strokeLinecap="round" />
              </svg>
              <span style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 30 * u, color: NAVY, letterSpacing: 4 * u }}>SEN</span>
            </div>
            {nodes.map((nd, i) => {
              if (time < nd.start - 0.05) return null;
              const [x, y] = pos[i];
              const p = ease(time, nd.start, nd.start + 0.45);
              const hot = nd === sc;
              return (
                <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${(0.6 + 0.4 * p) * (hot ? 1.08 : 0.92)})`, opacity: p }}>
                  <Pill icon={nd.icons?.[nd.icons.length - 1]} label={lastLabel(nd)} icons={icons} t={time - nd.start} u={u} hot={hot} color={BARS[i % 3]} />
                </div>
              );
            })}
          </AbsoluteFill>
        );
      })()}

      {/* 3) GİRDAP */}
      {vortex > 0 && vortex < 1 && (
        <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 220 }).map((_, i) => {
            const a = i * 0.35 + time * 3;
            const r = (1 - vortex) * (120 + (i % 40) * 14) * u + 10 * u;
            return <circle key={i} cx={CX + Math.cos(a) * r} cy={CY + Math.sin(a) * r * 0.5} r={(2 + (i % 3)) * u} fill={BARS[i % 3]} opacity={0.4 + 0.6 * vortex} />;
          })}
        </svg>
      )}

      {/* 4) GİRDİ → HAK REHBERİ → ÇIKTILAR */}
      {inD && (() => {
        const t = time - ctaStart;
        const lp = ease(t, 0, 0.5);
        const ly = 640 * u;
        const opos = (i: number) => [(i % 2 ? 760 : 320) * u, (900 + i * 150) * u] as const;
        return (
          <AbsoluteFill>
            <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
              <path d={`M ${CX} ${330 * u} L ${CX} ${ly - 120 * u}`} fill="none" stroke="#3B82F6" strokeWidth={5 * u} strokeDasharray={`${14 * u} ${12 * u}`} strokeDashoffset={-t * 80 * u} opacity={ease(t, 0.3, 0.6)} />
              {outputs.map((o, i) => {
                if (time < o.start) return null;
                const [ox, oy] = opos(i);
                const d = ease(time, o.start, o.start + 0.5);
                return <path key={i} d={`M ${CX} ${ly + 110 * u} C ${CX} ${oy - 60 * u}, ${ox} ${oy - 100 * u}, ${ox} ${oy - 40 * u}`} fill="none" stroke={BARS[i % 3]} strokeWidth={4 * u} strokeOpacity={0.6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />;
              })}
            </svg>
            <div style={{ position: "absolute", left: CX, top: 270 * u, transform: `translate(-50%, -50%) scale(${ease(t, 0.2, 0.6)})` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 * u, padding: `${16 * u}px ${30 * u}px`, borderRadius: 999, background: NAVY, color: "#fff", fontFamily: "Inter", fontWeight: 800, fontSize: 40 * u, whiteSpace: "nowrap" }}>
                <AnimIcon name="message-circle" data={icons["message-circle"]} t={t} size={52 * u} color="#fff" accent="#fff" />
                Yorumlara yaz: <span style={{ color: "#FDE047", fontWeight: 900 }}>{ctaWord}</span>
              </div>
            </div>
            <div style={{ position: "absolute", left: CX, top: ly, transform: `translate(-50%, -50%) scale(${lp})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 * u }}>
              <Logo t={time} u={u} />
              <div style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 52 * u, color: NAVY, letterSpacing: 2 * u }}>HAK REHBERİ</div>
            </div>
            {outputs.map((o, i) => {
              if (time < o.start - 0.05) return null;
              const p = ease(time, o.start + 0.2, o.start + 0.6);
              const [ox, oy] = opos(i);
              return (
                <div key={i} style={{ position: "absolute", left: ox, top: oy, transform: `translate(-50%, 0) scale(${0.7 + 0.3 * p})`, opacity: p }}>
                  <Pill icon={o.icons?.[o.icons.length - 1]} label={lastLabel(o)} icons={icons} t={time - o.start} u={u} hot={o === sc} color={BARS[i % 3]} />
                </div>
              );
            })}
          </AbsoluteFill>
        );
      })()}

      {/* altyazı: sans + vurgu kelimeleri serif italik */}
      <div style={{ position: "absolute", left: 70 * u, right: 70 * u, top: 1580 * u, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", gap: `${2 * u}px ${16 * u}px` }}>
        {ws.map((w, k) => {
          const on = time >= w.start;
          const em = isEm(w.text);
          const p = ease(time, w.start, w.start + 0.25);
          return (
            <span key={k} style={{ fontFamily: em ? "CormorantGaramond" : "Inter", fontStyle: em ? "italic" : "normal", fontWeight: em ? 700 : 800, fontSize: (em ? 88 : 66) * u, lineHeight: 1.1, color: em ? "#2563EB" : NAVY, opacity: on ? 0.25 + 0.75 * p : 0.12, transform: `translateY(${(1 - p) * 16 * u}px)`, display: "inline-block" }}>
              {w.text}
            </span>
          );
        })}
      </div>

      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.5} />
    </AbsoluteFill>
  );
};
