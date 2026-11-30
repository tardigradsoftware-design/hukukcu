import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { fitText } from "@remotion/layout-utils";
import { AnimIcon, type IconData } from "../scene/AnimIcon";
import type { Scene } from "../scene/SceneView";
import type { VideoProps } from "../types";

// TOP · "zıplayan top" (v6) görsel stili, kendi sistemimizde
// Beyaz zemin; Archivo sıkışık 900 manşet, harfler maske çizgisinden yükselir;
// kırmızı top her sahneye zıplayıp iner (ezilip esner), öğeyi o başlatır;
// koyu sahneye geçişte siyah zemin toptan taşar; ikon arkasında canlı leke;
// altyazı: konuşulan kelime eğik kırmızı kutu.

type TScene = Scene & { head?: string[]; vurgu?: string; note?: string; tags?: string[]; dark?: boolean };

const INK = "#151515";
const CREAM = "#F2EEE6";
const RED = "#E8402F";
const YEL = "#F6B92B";
const DARK = "#1B1A19";
const LEKE = ["#FDE7E3", "#DCEBFF", "#FFE36E", "#F4F1EA", "#E5DCFF", "#FBDCCD"];
const ARC = "Arc";

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const ei = (x: number) => Math.pow(cl(x), 3);
const expo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * cl(x)));
const backOut = (x: number, s = 1.70158) => {
  const k = cl(x) - 1;
  return 1 + (s + 1) * k * k * k + s * k * k;
};
const up = (s: string) => s.toLocaleUpperCase("tr-TR");

// altyazı parçaları: 2–3 kelime, ≤18 karakter, noktalamada böl
function chunks(words: { text: string }[]) {
  const out: number[][] = [];
  let cur: number[] = [];
  let len = 0;
  words.forEach((w, i) => {
    const l = w.text.length;
    if (cur.length && (cur.length >= 3 || len + l + 1 > 18)) {
      out.push(cur);
      cur = [];
      len = 0;
    }
    cur.push(i);
    len += l + 1;
    if (/[.,!?;:]$/.test(w.text)) {
      out.push(cur);
      cur = [];
      len = 0;
    }
  });
  if (cur.length) out.push(cur);
  return out;
}

export const Top: React.FC<VideoProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const groups = React.useMemo(() => (timeline ? chunks(timeline.words) : []), [timeline]);
  if (!timeline) return null;
  const tl = timeline as typeof timeline & { scenes: TScene[]; icons: Record<string, IconData> };
  const { words, scenes, icons, ctaWord } = tl;
  const s = width / 720; // 720x1280 tasarım ölçüsü
  const W = 720;
  const time = frame / fps;
  const N = scenes.length;
  const si = Math.max(0, scenes.findIndex((x, i) => time >= x.start && time < (scenes[i + 1]?.start ?? Infinity)));
  const firstCta = scenes.findIndex((x) => x.template === "cta");

  // ---- sahne düzeni (her sahnenin top çapası da buradan)
  const L = scenes.map((sc, i) => {
    const head = (sc.head ?? [up(sc.label ?? "")]).map(up);
    const sizes = head.map((h) => Math.min(150, fitText({ text: h, withinWidth: 660, fontFamily: ARC, fontWeight: "900" }).fontSize * 1.5));
    const isUi = sc.template === "phone";
    const isBox = sc.template === "cta" && i === firstCta;
    const showNote = !!sc.note;
    const showTags = !!sc.tags && !isUi && !isBox;
    const showIcon = !isUi && !isBox && !showTags && (!!sc.icons?.length || sc.template === "cta");
    const headBottom = 150 + sizes.reduce((a, b) => a + b * 0.92, 0);
    const iconTop = showNote ? Math.max(600, headBottom + 170) : Math.max(560, headBottom + 60);
    let anchor = { x: W / 2, y: 120 };
    if (isUi) anchor = { x: 50 + 620 - 22 - 96 + 27, y: 500 + 56 + 26 + 27 };
    else if (isBox) anchor = { x: 40 + 640 - 18 - 38, y: 520 + 18 + 38 };
    else if (showIcon) anchor = { x: W / 2, y: iconTop - 20 };
    return { head, sizes, isUi, isBox, showNote, showTags, showIcon, headBottom, iconTop, anchor };
  });

  // ---- koyu zemin: toptan taşma
  let flood: { r: number; x: number; y: number } | null = null;
  const R = Math.hypot(W, 1280) + 20;
  for (let i = 0; i < N; i++) {
    if (!scenes[i].dark || (i > 0 && scenes[i - 1].dark)) continue;
    let j = i;
    while (j + 1 < N && scenes[j + 1].dark) j++;
    const t0 = scenes[i].start - 0.08;
    const kapan = j + 1 < N ? scenes[j + 1].start - 0.12 : null;
    if (time < t0) continue;
    let r = R * expo((time - t0) / 0.3);
    if (kapan != null && time >= kapan) r = R * (1 - ei((time - kapan) / 0.3));
    if (r > 0.5) flood = { r, x: L[i].anchor.x, y: L[i].anchor.y };
  }
  const isDark = !!scenes[si].dark;

  // ---- top: her sahne başlamadan 0,32 sn önce sıçrar, sahne başında iner
  let bi = 0;
  for (let j = 0; j < N; j++) if (time >= scenes[j].start - 0.32) bi = j;
  const A = L[bi].anchor;
  const P = bi > 0 ? L[bi - 1].anchor : { x: A.x, y: -80 };
  const d = time - (scenes[bi].start - 0.32);
  let bx: number;
  let by: number;
  let sx = 1;
  let sy = 1;
  if (d < 0.32) {
    const k = d / 0.32;
    const e = eo(k);
    bx = P.x + (A.x - P.x) * e;
    by = P.y + (A.y - P.y) * e - Math.sin(k * Math.PI) * 170;
    sy = 1 + 0.25 * Math.sin(k * Math.PI);
    sx = 1 - 0.15 * Math.sin(k * Math.PI);
  } else {
    bx = A.x;
    by = A.y;
    const l = d - 0.32;
    if (l < 0.2) {
      const q = Math.sin((l / 0.2) * Math.PI);
      sy = 1 - 0.35 * q;
      sx = 1 + 0.3 * q;
      by += 8 * q;
    } else sx = sy = 1 + 0.04 * Math.sin(time * 6);
    if (L[bi].isUi) bx += 42 * eo((time - (scenes[bi].start + 0.9)) / 0.22);
  }

  // ---- kamera: sürekli sürüklenme + vuruşta itme + manşet inişinde sarsıntı
  const lt0 = time - scenes[si].start;
  const push = 1 + 0.025 * Math.exp(-lt0 * 5);
  const shk = lt0 >= 0.16 && lt0 < 0.4 && !L[si].isUi && !L[si].isBox ? 1 - (lt0 - 0.16) / 0.24 : 0;
  const camX = Math.sin(time * 0.6) * 4 + Math.sin(frame * 2.1) * 6 * shk;
  const camY = Math.cos(time * 0.5) * 3 + Math.cos(frame * 2.7) * 6 * shk;
  const camR = Math.sin(time * 0.4) * 0.35;

  const renderScene = (i: number) => {
    const sc = scenes[i];
    const lay = L[i];
    const lt = time - sc.start;
    const end = scenes[i + 1]?.start ?? Infinity;
    const outT = time - (end - 0.16);
    const dark = !!sc.dark;
    const fg = dark ? CREAM : INK;
    const vurgu = up(sc.vurgu ?? lay.head[lay.head.length - 1].split(" ").pop() ?? "");
    const ic = sc.icons ?? [];
    let letterIdx = 0;
    return (
      <AbsoluteFill key={i}>
        {/* manşet: harfler maske çizgisinden yükselir */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 150 * s, textAlign: "center" }}>
          {lay.head.map((line, li) => {
            const ws = line.split(" ");
            return (
              <div key={li} style={{ display: "block", width: "max-content", margin: "0 auto", overflow: "hidden", fontFamily: ARC, fontWeight: 900, fontStretch: "62%", fontSize: lay.sizes[li] * s, lineHeight: 0.92, whiteSpace: "nowrap", color: fg, letterSpacing: "0.005em" }}>
                {ws.map((wd, wi2) => {
                  const red = wd.replace(/["']/g, "") === vurgu;
                  return (
                    <span key={wi2} style={{ color: red ? RED : fg }}>
                      {[...(wd + (wi2 < ws.length - 1 ? " " : ""))].map((ch, ci) => {
                        const j = letterIdx++;
                        const k = (lt - j * 0.014) / 0.3;
                        let y = k < 0 ? 105 : 105 * (1 - backOut(Math.min(1, k), 0.9));
                        if (outT >= 0) y = -105 * ei(outT / 0.16);
                        return (
                          <span key={ci} style={{ display: "inline-block", transform: `translateY(${y}%)`, opacity: k < 0 ? 0 : 1, whiteSpace: "pre" }}>
                            {ch}
                          </span>
                        );
                      })}
                    </span>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* el yazısı not */}
        {lay.showNote && (
          <div style={{ position: "absolute", left: 30 * s, right: 30 * s, top: (lay.headBottom + 30) * s, textAlign: "center", fontFamily: "Caveat", fontWeight: 700, fontSize: 84 * s, lineHeight: 1, color: RED, whiteSpace: "nowrap", opacity: outT >= 0 ? 1 - ei(outT / 0.2) : 1, transform: `translateX(${outT >= 0 ? -260 * ei(outT / 0.2) * s : 0}px)` }}>
            <span style={{ display: "inline-block", clipPath: `inset(-20% ${(1 - eo(lt / Math.min(0.9, sc.note!.length * 0.035))) * 100}% -20% -5%)`, transform: `rotate(-3deg) translateY(${Math.sin(lt * 2.4) * 3 * s}px)` }}>{sc.note}</span>
          </div>
        )}

        {/* ikon + canlı leke */}
        {lay.showIcon && (() => {
          const name = sc.template === "cta" ? (icons["mail-opened"] ? "mail-opened" : "message-circle") : ic[ic.length - 1];
          const k = cl((lt - 0.05) / 0.35);
          let y = (1 - eo(k)) * -260;
          let isx = 1;
          let isy = 1;
          if (k >= 1) {
            const q = (lt - 0.4) / 0.18;
            if (q < 1) {
              const b = Math.sin(q * Math.PI);
              isy = 1 - 0.18 * b;
              isx = 1 + 0.12 * b;
            } else y = Math.sin(lt * 2.2) * 6;
          }
          let op = cl(k * 4);
          if (outT >= 0) {
            const q = ei(outT / 0.2);
            y += 340 * q;
            op *= 1 - q;
          }
          const ks = backOut(cl((lt - 0.1) / 0.4)) * (outT >= 0 ? 1 - ei(outT / 0.2) : 1);
          let blob = "";
          for (let a = 0; a <= 64; a++) {
            const an = (a / 64) * Math.PI * 2;
            const rr = ks * (150 + 16 * Math.sin(an * 3 + time * 2.2) + 10 * Math.sin(an * 5 - time * 1.7));
            blob += (a ? "L" : "M") + (Math.cos(an) * rr).toFixed(1) + " " + (Math.sin(an) * rr).toFixed(1);
          }
          return (
            <div style={{ position: "absolute", left: (W / 2 - 105) * s, top: lay.iconTop * s, width: 210 * s, height: 210 * s, transformOrigin: "50% 100%", transform: `translateY(${y * s}px) scale(${isx}, ${isy})`, opacity: op }}>
              <svg viewBox="-200 -200 400 400" style={{ position: "absolute", left: "50%", top: "50%", width: 360 * s, height: 360 * s, marginLeft: -180 * s, marginTop: -180 * s, overflow: "visible" }}>
                <path d={blob + "Z"} fill={dark ? "#2A2826" : LEKE[i % LEKE.length]} />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", filter: "drop-shadow(0 16px 10px rgba(40,25,10,.22))" }}>
                <AnimIcon name={name} data={icons[name]} t={lt - 0.1} size={190 * s} color={fg} accent={RED} />
              </div>
            </div>
          );
        })()}

        {/* etiketler: yukarıdan düşer, sekip oturur */}
        {lay.showTags &&
          sc.tags!.map((tg, j) => {
            const l = lt - 0.25 - 0.2 * j;
            let y = -900;
            let r = j ? 10 : -9;
            let tsy = 1;
            if (l >= 0) {
              if (l < 0.42) {
                const q = l / 0.42;
                y = -900 + 900 * q * q;
                r *= (1 - q) * 3 + 1;
              } else if (l < 0.62) {
                const q = (l - 0.42) / 0.2;
                y = -70 * Math.sin(q * Math.PI);
                tsy = q < 0.15 ? 0.75 : 1;
              } else y = Math.sin((l - 0.62) * 3 + j) * 4;
            }
            const q = outT >= 0 ? ei(outT / 0.2) : 0;
            return (
              <div key={j} style={{ position: "absolute", left: (j ? 470 : 250) * s, top: 660 * s, transform: `translate(-50%, ${(y + 340 * q) * s}px) rotate(${r}deg) scaleY(${tsy})`, transformOrigin: "50% 100%", opacity: l < 0 ? 0 : 1 - q, fontFamily: ARC, fontWeight: 900, fontStretch: "68%", fontSize: 68 * s, padding: `${6 * s}px ${28 * s}px ${4 * s}px`, borderRadius: 14 * s, background: j % 2 ? RED : INK, color: j % 2 ? "#fff" : CREAM, boxShadow: `0 ${18 * s}px ${20 * s}px -${12 * s}px rgba(40,25,10,.5)`, whiteSpace: "nowrap" }}>
                {up(tg)}
              </div>
            );
          })}

        {/* e-Devlet anahtar kartı (temsili) */}
        {lay.isUi && (() => {
          const k = backOut(cl(lt / 0.35));
          const on = eo((time - (sc.start + 0.9)) / 0.22);
          const q = outT >= 0 ? ei(outT / 0.2) : 0;
          return (
            <div style={{ position: "absolute", left: 50 * s, width: 620 * s, top: 500 * s, background: "#fff", borderRadius: 26 * s, boxShadow: `0 0 0 ${3 * s}px ${INK}, ${8 * s}px ${8 * s}px 0 ${INK}, 0 ${40 * s}px ${50 * s}px -${24 * s}px rgba(40,25,10,.45)`, overflow: "hidden", transform: `translateY(${((1 - k) * 300 + 400 * q) * s}px)`, opacity: 1 - q }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: INK, color: "#fff", padding: `${14 * s}px ${22 * s}px`, fontFamily: "Geist", fontWeight: 900, fontSize: 26 * s }}>
                <span>e-Devlet</span>
                <small style={{ fontSize: 15 * s, letterSpacing: "0.1em", color: YEL }}>TEMSİLİ GÖRÜNTÜ</small>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 16 * s, padding: `${26 * s}px ${22 * s}px` }}>
                {ic[1] && <AnimIcon name={ic[1]} data={icons[ic[1]]} t={lt} size={56 * s} color={INK} accent={RED} />}
                <div style={{ flex: 1 }}>
                  <b style={{ display: "block", fontFamily: "Geist", fontWeight: 900, fontSize: 29 * s, color: INK }}>{sc.query ?? sc.label}</b>
                  <small style={{ fontFamily: "Geist", fontSize: 22 * s, color: "#8B8E95", fontWeight: 700 }}>{on > 0.5 ? "Kayıt bulundu" : "Sorgulanıyor"}</small>
                </div>
                <div style={{ width: 96 * s, height: 54 * s, borderRadius: 30 * s, background: on > 0.5 ? RED : "#cfc8bc", position: "relative", flex: "none" }}>
                  <i style={{ position: "absolute", top: 5 * s, left: (5 + 42 * on) * s, width: 44 * s, height: 44 * s, borderRadius: "50%", background: "#fff", boxShadow: "0 3px 6px rgba(0,0,0,.25)" }} />
                </div>
              </div>
            </div>
          );
        })()}

        {/* yorum kutusu */}
        {lay.isBox && (() => {
          const k = backOut(cl(lt / 0.35));
          const st = sc.start + 0.3;
          const n = ctaWord ? Math.floor(cl((time - st) * 10, 0, ctaWord.length)) : 0;
          const p = time - (st + (ctaWord?.length ?? 0) / 10 + 0.25);
          return (
            <div style={{ position: "absolute", left: 40 * s, width: 640 * s, top: 520 * s, display: "flex", alignItems: "center", gap: 14 * s, background: "#fff", borderRadius: 24 * s, padding: 18 * s, boxShadow: `0 0 0 ${3 * s}px ${INK}, ${8 * s}px ${8 * s}px 0 ${INK}`, transform: `translateY(${(1 - k) * 300 * s}px)` }}>
              <div style={{ width: 58 * s, height: 58 * s, borderRadius: "50%", background: RED, color: "#fff", fontFamily: "Geist", fontWeight: 900, fontSize: 28 * s, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>S</div>
              <div style={{ flex: 1, border: `${3 * s}px solid #d9d2c5`, borderRadius: 14 * s, height: 76 * s, display: "flex", alignItems: "center", padding: `0 ${18 * s}px`, fontFamily: ARC, fontWeight: 900, fontStretch: "72%", fontSize: 46 * s, color: INK }}>
                {ctaWord?.slice(0, n)}
                <i style={{ display: "inline-block", width: 4 * s, height: 44 * s, background: RED, marginLeft: 4 * s, opacity: Math.floor(time * 3) % 2 ? 1 : 0.2 }} />
              </div>
              <div style={{ width: 76 * s, height: 76 * s, borderRadius: 18 * s, background: INK, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", transform: `scale(${p > 0 && p < 0.15 ? 0.88 : 1})` }}>
                <svg viewBox="0 0 24 24" width={40 * s} height={40 * s}>
                  <path d="M3 11.5 21 3l-8.5 18-2.2-7.3L3 11.5z" fill="#fff" />
                </svg>
              </div>
            </div>
          );
        })()}
      </AbsoluteFill>
    );
  };

  // ---- altyazı
  const gi = Math.max(0, groups.findIndex((_, k) => time < (groups[k + 1] ? words[groups[k + 1][0]].start : Infinity)));
  const g = groups[gi];
  const aw = words.findIndex((w) => time >= w.start && time < w.end + 0.05);

  // görünür sahneler: geçerli + çıkışı süren önceki
  const visible = [si];
  if (si > 0 && time < scenes[si].start + 0.05) visible.unshift(si - 1);

  return (
    <AbsoluteFill style={{ background: "#FFFFFF", overflow: "hidden" }}>
      {flood && <AbsoluteFill style={{ background: DARK, clipPath: `circle(${flood.r * s}px at ${flood.x * s}px ${flood.y * s}px)` }} />}
      <AbsoluteFill style={{ background: isDark ? "radial-gradient(ellipse at 50% 40%, transparent 45%, rgba(0,0,0,.55))" : "radial-gradient(ellipse at 50% 40%, transparent 70%, rgba(0,0,0,.05))" }} />

      <AbsoluteFill style={{ transformOrigin: "50% 45%", transform: `translate(${camX * s}px, ${camY * s}px) rotate(${camR}deg) scale(${push})` }}>
        {visible.map((i) => renderScene(i))}
        <div style={{ position: "absolute", left: 0, top: 0, width: 52 * s, height: 52 * s, marginLeft: -26 * s, marginTop: -26 * s, borderRadius: "50%", background: isDark ? CREAM : RED, boxShadow: `0 ${14 * s}px ${16 * s}px -${10 * s}px rgba(0,0,0,.35)`, transform: `translate(${bx * s}px, ${by * s}px) scale(${sx}, ${sy})`, zIndex: 6 }} />
      </AbsoluteFill>

      {g && (
        <div style={{ position: "absolute", left: 0, top: 880 * s, width, textAlign: "center", zIndex: 8 }}>
          {g.map((wi) => {
            const w = words[wi];
            const on = wi === aw;
            const dd = time - w.start;
            return (
              <span key={wi} style={{ display: "inline-block", margin: `0 ${6 * s}px`, padding: on ? `${2 * s}px ${18 * s}px ${6 * s}px` : `${2 * s}px ${4 * s}px ${6 * s}px`, fontFamily: ARC, fontWeight: 900, fontStretch: "72%", fontSize: 64 * s, lineHeight: 1.05, letterSpacing: "0.01em", color: on ? "#fff" : isDark ? CREAM : INK, background: on ? RED : "transparent", borderRadius: 12 * s, transformOrigin: "50% 60%", transform: on ? `rotate(-2deg) scale(${1 + 0.07 * Math.exp(-dd * 7) * Math.cos(dd * 18) + 0.03})` : "none" }}>
                {up(w.text.replace(/[,.;:]$/, ""))}
              </span>
            );
          })}
        </div>
      )}

      <Audio src={staticFile(timeline.audio)} />
      <Audio src={staticFile(timeline.ambience)} volume={0.5} />
    </AbsoluteFill>
  );
};
