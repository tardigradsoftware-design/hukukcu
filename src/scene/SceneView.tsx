import React from "react";
import { Easing, interpolate } from "remotion";
import { AnimIcon, type IconData } from "./AnimIcon";

// Sahne kalıpları: icon, pair, trio, alert, counter, stamp, phone, cta
export type Scene = {
  first: number;
  last: number;
  start: number;
  end: number;
  template: "icon" | "pair" | "trio" | "alert" | "counter" | "stamp" | "phone" | "cta";
  icons?: string[];
  label?: string;
  labels?: string[];
  value?: string;
  unit?: string;
  stamp?: string;
  query?: string;
};

const NAVY = "#0E1A2B";
const BLUE = "#2F6BFF";
const RED = "#E5243B";
const GOLD = "#F5B300";
const out = Easing.bezier(0.22, 1, 0.36, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: out });

export const SceneView: React.FC<{ s: Scene; t: number; icons: Record<string, IconData>; u: number; size: number; ctaWord: string | null }> = ({ s, t, icons, u, size, ctaWord }) => {
  const I = (name: string, tt: number, sz: number, color?: string, accent?: string) => <AnimIcon name={name} data={icons[name]} t={tt} size={sz} color={color} accent={accent} />;
  const box: React.CSSProperties = { position: "relative", width: size, height: size };
  const ic = s.icons ?? [];

  switch (s.template) {
    case "icon":
      return <div style={{ ...box, display: "flex", alignItems: "center", justifyContent: "center" }}>{I(ic[0], t, size * 0.62)}</div>;

    case "alert": {
      const r = (t * 1.1) % 1;
      return (
        <div style={{ ...box, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "absolute", width: size * (0.55 + r * 0.35), height: size * (0.55 + r * 0.35), borderRadius: "50%", border: `${6 * u}px solid ${RED}`, opacity: (1 - r) * 0.5 }} />
          <div style={{ position: "absolute", width: size * 0.62, height: size * 0.62, borderRadius: "50%", background: "#FDECEE" }} />
          {I(ic[0], t, size * 0.5, RED, RED)}
        </div>
      );
    }

    case "stamp": {
      const st = ease(t, 0.55, 0.7);
      return (
        <div style={{ ...box, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {I(ic[0], t, size * 0.58)}
          {t > 0.55 && (
            <div style={{ position: "absolute", right: size * 0.06, bottom: size * 0.12, border: `${8 * u}px solid ${RED}`, borderRadius: 14 * u, padding: `${6 * u}px ${24 * u}px`, fontFamily: "Inter", fontWeight: 900, fontSize: size * 0.1, color: RED, letterSpacing: 4 * u, transform: `rotate(-12deg) scale(${2.2 - 1.2 * st})`, opacity: st, mixBlendMode: "multiply" }}>
              {s.stamp}
            </div>
          )}
        </div>
      );
    }

    case "pair": {
      const tok = (t * 0.8) % 1;
      const ar = ease(t, 0.4, 0.8);
      const bx = (a: number, b: number, c: number, d: number) => (1 - tok) ** 3 * a + 3 * (1 - tok) ** 2 * tok * b + 3 * (1 - tok) * tok ** 2 * c + tok ** 3 * d;
      const P = [0.3, 0.32, 0.5, 0.25, 0.5, 0.75, 0.7, 0.68].map((v) => v * size);
      return (
        <div style={box}>
          <div style={{ position: "absolute", left: size * 0.04, top: size * 0.08 }}>{I(ic[0], t, size * 0.4)}</div>
          <div style={{ position: "absolute", right: size * 0.04, bottom: size * 0.08 }}>{I(ic[1], t - 0.35, size * 0.4, NAVY, GOLD)}</div>
          <svg width={size} height={size} style={{ position: "absolute", inset: 0 }}>
            <path d={`M ${P[0]} ${P[1]} C ${P[2]} ${P[3]}, ${P[4]} ${P[5]}, ${P[6]} ${P[7]}`} fill="none" stroke={BLUE} strokeWidth={6 * u} strokeDasharray={`${12 * u} ${12 * u}`} strokeDashoffset={-t * 60 * u} opacity={ar} />
            {ar > 0.9 && <circle cx={bx(P[0], P[2], P[4], P[6])} cy={bx(P[1], P[3], P[5], P[7])} r={13 * u} fill={GOLD} stroke={NAVY} strokeWidth={4 * u} opacity={Math.sin(tok * Math.PI)} />}
          </svg>
        </div>
      );
    }

    case "trio":
      return (
        <div style={{ ...box, display: "flex", alignItems: "center", justifyContent: "space-around" }}>
          {ic.slice(0, 3).map((n, i) => {
            const tt = t - i * 0.3;
            const p = ease(tt, 0, 0.3);
            return (
              <div key={n} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 * u, opacity: p, transform: `translateY(${(1 - p) * 40 * u}px)` }}>
                <div style={{ width: size * 0.28, height: size * 0.28, borderRadius: 30 * u, background: "#F1F5FD", display: "flex", alignItems: "center", justifyContent: "center" }}>{I(n, tt, size * 0.2)}</div>
                <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: size * 0.045, color: NAVY, letterSpacing: 2 * u }}>{s.labels?.[i] ?? ""}</div>
              </div>
            );
          })}
        </div>
      );

    case "counter": {
      const n = parseFloat((s.value ?? "0").replace(",", ".")) || 0;
      const v = n * ease(t, 0, 0.9);
      return (
        <div style={{ ...box, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "Inter" }}>
          {ic[0] && <div style={{ marginBottom: 10 * u }}>{I(ic[0], t, size * 0.2)}</div>}
          <div style={{ fontSize: size * 0.34, fontWeight: 900, color: NAVY, lineHeight: 1, letterSpacing: -4 * u }}>{n % 1 ? v.toFixed(1) : Math.round(v)}</div>
          <div style={{ fontSize: size * 0.09, fontWeight: 800, color: BLUE }}>{(s.unit ?? "").toLocaleUpperCase("tr-TR")}</div>
        </div>
      );
    }

    case "phone": {
      const q = s.query ?? "";
      const typed = Math.min(q.length, Math.floor(Math.max(0, t - 0.3) * 22));
      const res = t - 0.35 - q.length / 22;
      return (
        <div style={{ ...box, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: size * 0.5, height: size * 0.9, borderRadius: 50 * u, background: NAVY, padding: 12 * u, transform: `rotate(${-4 + Math.sin(t * 1.5) * 1.5}deg)`, boxShadow: `0 ${20 * u}px ${40 * u}px #0E1A2B33` }}>
            <div style={{ width: "100%", height: "100%", borderRadius: 40 * u, background: "#fff", overflow: "hidden" }}>
              <div style={{ height: size * 0.13, background: BLUE, display: "flex", alignItems: "flex-end", padding: `0 ${18 * u}px ${12 * u}px`, gap: 10 * u }}>
                {I(ic[0] ?? "device-mobile", 10, size * 0.06, "#fff", "#fff")}
                <span style={{ fontFamily: "Inter", fontWeight: 800, fontSize: size * 0.04, color: "#fff" }}>{s.label}</span>
              </div>
              <div style={{ margin: 14 * u, height: size * 0.07, borderRadius: 30 * u, background: "#F1F5F9", border: `${3 * u}px solid ${typed < q.length ? BLUE : "#E2E8F0"}`, display: "flex", alignItems: "center", padding: `0 ${14 * u}px`, fontFamily: "Inter", fontWeight: 600, fontSize: size * 0.034, color: NAVY, whiteSpace: "nowrap", overflow: "hidden" }}>
                {q.slice(0, typed)}
                {typed < q.length && <span style={{ color: BLUE }}>|</span>}
              </div>
              {res > 0 && (
                <div style={{ margin: `0 ${14 * u}px`, padding: 14 * u, borderRadius: 20 * u, background: "#fff", boxShadow: `0 ${8 * u}px ${20 * u}px #2F6BFF22`, display: "flex", alignItems: "center", gap: 12 * u, opacity: ease(res, 0, 0.3), transform: `translateY(${(1 - ease(res, 0, 0.3)) * 40 * u}px)` }}>
                  {ic[1] && I(ic[1], res, size * 0.12, NAVY, GOLD)}
                  <div>
                    <div style={{ width: size * 0.18, height: 8 * u, borderRadius: 4 * u, background: "#CBD5E1" }} />
                    <div style={{ marginTop: 8 * u, fontFamily: "Inter", fontWeight: 900, fontSize: size * 0.045, color: "#12B76A" }}>Kayıt bulundu</div>
                  </div>
                </div>
              )}
              {[0, 1, 2].map((i) => {
                const p = ease(res, 0.25 + i * 0.12, 0.5 + i * 0.12);
                return <div key={i} style={{ margin: `${12 * u}px ${14 * u}px 0`, height: size * 0.06, borderRadius: 14 * u, background: "#F1F5F9", opacity: p, transform: `translateX(${(1 - p) * 60 * u}px)` }} />;
              })}
            </div>
          </div>
        </div>
      );
    }

    case "cta":
    default: {
      const p = ease(t, 0, 0.35);
      return (
        <div style={{ ...box, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 * u }}>
          {I("message-circle", t, size * 0.26, BLUE, BLUE)}
          <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: size * 0.06, color: BLUE, letterSpacing: 5 * u }}>YORUMLARA YAZ</div>
          <div style={{ fontFamily: "Inter", fontWeight: 900, fontSize: size * 0.22, color: NAVY, transform: `scale(${0.6 + 0.4 * p})`, opacity: p, lineHeight: 1 }}>{ctaWord}</div>
        </div>
      );
    }
  }
};
