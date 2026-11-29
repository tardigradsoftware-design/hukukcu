import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Theme } from "../themes";

// "Yorumlara X yaz" sahnesi: yorum kutusuna kelime yazılır, gönderilir,
// yorum balonu belirir, kalpler ve balonlar yükselir.
export const Cta: React.FC<{ theme: Theme; word: string; start: number; cx: number; cy: number; w: number }> = ({
  theme,
  word,
  start,
  cx,
  cy,
  w,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - start * fps;
  if (local < 0) return null;
  const t = local / fps;
  const u = w / 900;

  const enter = spring({ frame: local, fps, config: { damping: 12 } });
  const typed = Math.min(word.length, Math.floor(Math.max(0, t - 0.35) * 9));
  const sendAt = 0.35 + word.length / 9 + 0.25;
  const press = t > sendAt && t < sendAt + 0.15 ? 0.85 : 1;
  const sent = spring({ frame: local - sendAt * fps - 4, fps, config: { damping: 10, stiffness: 140 } });
  const caret = Math.floor(t * 3) % 2 === 0;
  const pulse = 1 + 0.05 * Math.sin(t * 8);

  const hearts = Array.from({ length: 9 }).map((_, i) => {
    const ph = ((t - sendAt) * 0.6 + i / 9) % 1;
    return { i, ph, x: Math.sin(i * 2.3 + t) * 0.35 };
  });

  // 2. aşama: yorumdan sonra "rehber gönderildi" mesaj kartı
  const phase2At = sendAt + 1.6;
  const p2 = spring({ frame: local - phase2At * fps, fps, config: { damping: 13 } });
  const steps = ["Sorgulama ekranı", "Adım adım başvuru", "Paranı hesabına çek"];

  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: cy - 300 * u, width: w, height: 720 * u }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${-p2 * 330 * u}px) scale(${1 - p2 * 0.25})`, opacity: 1 - p2 * 0.35 }}>
      {/* gönderilen yorum balonu */}
      <div
        style={{
          position: "absolute",
          left: 40 * u,
          top: 40 * u,
          display: "flex",
          alignItems: "center",
          gap: 24 * u,
          transform: `scale(${sent}) translateY(${(1 - sent) * 60 * u + Math.sin(t * 2) * 6 * u}px)`,
          transformOrigin: "left center",
          opacity: sent,
        }}
      >
        <div style={{ width: 110 * u, height: 110 * u, borderRadius: "50%", background: theme.accent2, border: `${8 * u}px solid #fff`, boxShadow: `0 ${8 * u}px ${20 * u}px #0002` }} />
        <div style={{ background: "#fff", borderRadius: 34 * u, padding: `${22 * u}px ${36 * u}px`, boxShadow: `0 ${12 * u}px ${30 * u}px ${theme.accent}33`, border: `${4 * u}px solid ${theme.soft}` }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 600, fontSize: 30 * u, color: theme.muted }}>Sen · şimdi</div>
          <div style={{ fontFamily: theme.font, fontWeight: theme.fontWeight, fontSize: 84 * u, color: theme.accent, lineHeight: 1.1 }}>{word}</div>
        </div>
      </div>

      {/* yükselen kalpler */}
      {t > sendAt &&
        hearts.map((h) => (
          <svg
            key={h.i}
            viewBox="0 0 24 24"
            width={60 * u}
            height={60 * u}
            style={{
              position: "absolute",
              left: w * (0.7 + h.x * 0.4),
              top: 380 * u - h.ph * 420 * u,
              opacity: Math.sin(h.ph * Math.PI),
              transform: `rotate(${Math.sin(h.ph * 8) * 20}deg) scale(${0.6 + h.ph})`,
            }}
          >
            <path d="M12 21s-7.5-4.6-10-9.2C.4 8.6 2.4 4.5 6.2 4.5c2.2 0 3.6 1.3 5.8 3.6 2.2-2.3 3.6-3.6 5.8-3.6 3.8 0 5.8 4.1 4.2 7.3C19.5 16.4 12 21 12 21z" fill={h.i % 2 ? theme.accent : "#E11D48"} />
          </svg>
        ))}

      {/* yorum giriş kutusu */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 380 * u,
          height: 150 * u,
          background: "#fff",
          borderRadius: 75 * u,
          border: `${6 * u}px solid ${theme.ink}`,
          display: "flex",
          alignItems: "center",
          padding: `0 ${20 * u}px 0 ${50 * u}px`,
          transform: `scale(${enter}) translateY(${(1 - enter) * 100 * u}px)`,
          boxShadow: `${12 * u}px ${12 * u}px 0 ${theme.accent}`,
        }}
      >
        <div style={{ flex: 1, fontFamily: theme.font, fontWeight: theme.fontWeight, fontSize: 72 * u, color: typed ? theme.ink : theme.muted }}>
          {typed ? word.slice(0, typed) : "Yorum ekle..."}
          <span style={{ opacity: caret ? 1 : 0, color: theme.accent }}>|</span>
        </div>
        <div
          style={{
            width: 110 * u,
            height: 110 * u,
            borderRadius: "50%",
            background: theme.accent,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${press * (typed === word.length ? pulse : 0.9)})`,
          }}
        >
          <svg viewBox="0 0 24 24" width={56 * u} height={56 * u}>
            <path d="M3 11.5 21 3l-8.5 18-2.2-7.3L3 11.5z" fill="#fff" />
          </svg>
        </div>
      </div>

      {/* işaret eden ok */}
      <svg
        viewBox="0 0 100 100"
        width={130 * u}
        height={130 * u}
        style={{
          position: "absolute",
          left: w / 2 - 65 * u,
          top: 560 * u + Math.sin(t * 7) * 14 * u,
          opacity: interpolate(t, [0.2, 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        <path d="M50 90 L50 15 M20 45 L50 12 L80 45" fill="none" stroke={theme.accent} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      </div>

      {t > phase2At && (
        <div
          style={{
            position: "absolute",
            left: 30 * u,
            right: 30 * u,
            top: 300 * u,
            background: "#fff",
            borderRadius: 40 * u,
            padding: 40 * u,
            border: `${5 * u}px solid ${theme.ink}`,
            boxShadow: `${14 * u}px ${14 * u}px 0 ${theme.accent2}`,
            transform: `translateX(${(1 - p2) * w}px) rotate(${(1 - p2) * 10 + Math.sin(t * 2) * 0.8}deg)`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 24 * u, marginBottom: 26 * u }}>
            <div style={{ width: 90 * u, height: 90 * u, borderRadius: 24 * u, background: theme.accent, display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${Math.sin(t * 5) * 8}deg)` }}>
              <svg viewBox="0 0 24 24" width={54 * u} height={54 * u}>
                <path d="M3 6h18v12H3z M3 6l9 7 9-7" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 600, fontSize: 30 * u, color: theme.muted }}>Yeni mesaj</div>
              <div style={{ fontFamily: theme.font, fontWeight: theme.fontWeight, fontSize: 52 * u, color: theme.ink }}>Rehberin hazır</div>
            </div>
          </div>
          {steps.map((st, i) => {
            const sp = spring({ frame: local - (phase2At + 0.35 + i * 0.35) * fps, fps, config: { damping: 12 } });
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 20 * u, marginTop: 16 * u, opacity: sp, transform: `translateX(${(1 - sp) * 80 * u}px)` }}>
                <div style={{ width: 54 * u, height: 54 * u, borderRadius: "50%", background: theme.soft, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${sp})` }}>
                  <svg viewBox="0 0 24 24" width={34 * u} height={34 * u}>
                    <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke={theme.accent} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 40 * u, color: theme.ink }}>{st}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
