// Kodla üretilen arka plan ses sentezi. Müzik değil: ambiyans pad, geçiş
// "whoosh"ları, yumuşak vuruşlar ve CTA parıltısı. Çıktı: 44.1 kHz stereo WAV.
import fs from "node:fs";

const SR = 44100;

function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function synthAmbience({ style = "illustrasyon", duration, beats, words = [], ctaStart, out, seed = 1 }) {
  const n = Math.ceil(duration * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rand = mulberry32(seed * 9973);

  const isIll = style === "illustrasyon" || style === "sohbet" || style === "ekran" || style === "pro";
  // --- 1) Ambiyans pad: düşük akor, yavaş LFO, hafif detune ---
  const roots = [110, 98, 116.54, 103.83]; // A2, G2, A#2, G#2
  const root = roots[seed % roots.length];
  const ratios = [1, 1.5, 2, 2.52, 3]; // kök, beşli, oktav, büyük üçlü üstü, beşli üstü
  const voices = [];
  for (const r of ratios) {
    for (const det of [-0.004, 0.004]) {
      voices.push({
        f: root * r * (1 + det),
        ph: rand() * Math.PI * 2,
        amp: 0.018 / Math.sqrt(r),
        lfo: 0.05 + rand() * 0.12,
        lph: rand() * Math.PI * 2,
        pan: rand() * 2 - 1,
      });
    }
  }
  for (let i = 0; isIll && i < n; i++) {
    const t = i / SR;
    const fade = Math.min(1, t / 1.5) * Math.min(1, (duration - t) / 1.2);
    let l = 0;
    let rr = 0;
    for (const v of voices) {
      const s = Math.sin(2 * Math.PI * v.f * t + v.ph) * v.amp * (0.6 + 0.4 * Math.sin(2 * Math.PI * v.lfo * t + v.lph));
      l += s * (1 - v.pan) * 0.5;
      rr += s * (1 + v.pan) * 0.5;
    }
    L[i] += l * fade;
    R[i] += rr * fade;
  }

  // Filtrelenmiş gürültü katmanı (hava hissi)
  {
    let lp1 = 0;
    let lp2 = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const w = rand() * 2 - 1;
      lp1 += 0.02 * (w - lp1);
      lp2 += 0.02 * (rand() * 2 - 1 - lp2);
      const env = 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.07 * t);
      const fade = Math.min(1, t / 2) * Math.min(1, Math.max(0, duration - t) / 1.2);
      L[i] += lp1 * 0.05 * env * fade;
      R[i] += lp2 * 0.05 * env * fade;
    }
  }

  // --- 2) Her vuruşta: whoosh (önceden yükselen) + yumuşak sub vuruş ---
  const addWhoosh = (at, len = 0.45, gain = 0.09) => {
    const s0 = Math.floor((at - len) * SR);
    const s1 = Math.floor((at + 0.15) * SR);
    let bp = 0;
    let lp = 0;
    for (let i = Math.max(0, s0); i < Math.min(n, s1); i++) {
      const t = (i - s0) / SR;
      const x = t / (len + 0.15);
      const env = x < 0.75 ? Math.pow(x / 0.75, 2.2) : Math.max(0, 1 - (x - 0.75) / 0.25);
      const cutoff = 0.01 + 0.18 * x; // filtre süpürmesi
      const w = rand() * 2 - 1;
      lp += cutoff * (w - lp);
      bp += cutoff * (lp - bp);
      const v = (lp - bp) * gain * env * 6;
      const pan = Math.sin(x * Math.PI);
      L[i] += v * (1 - pan * 0.5);
      R[i] += v * (0.5 + pan * 0.5);
    }
  };
  const addThump = (at, gain = 0.12) => {
    const s0 = Math.floor(at * SR);
    const len = Math.floor(0.35 * SR);
    for (let i = 0; i < len && s0 + i < n; i++) {
      if (s0 + i < 0) continue;
      const t = i / SR;
      const f = 55 + 60 * Math.exp(-t * 30);
      const v = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 9) * gain;
      L[s0 + i] += v;
      R[s0 + i] += v;
    }
  };
  const addTick = (at, gain = 0.035) => {
    const s0 = Math.floor(at * SR);
    const len = Math.floor(0.08 * SR);
    const f = 1800 + rand() * 600;
    for (let i = 0; i < len && s0 + i < n; i++) {
      if (s0 + i < 0) continue;
      const t = i / SR;
      const v = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 60) * gain;
      L[s0 + i] += v * 0.7;
      R[s0 + i] += v;
    }
  };

  const addNoiseBurst = (at, len, gain, hp = 0.6) => {
    const s0 = Math.floor(at * SR);
    const m = Math.floor(len * SR);
    let prev = 0;
    for (let i = 0; i < m && s0 + i < n; i++) {
      if (s0 + i < 0) continue;
      const w = rand() * 2 - 1;
      const v = (w - prev * hp) * gain * Math.exp((-i / m) * 5);
      prev = w;
      L[s0 + i] += v;
      R[s0 + i] += v * 0.9;
    }
  };
  const addRiser = (end, len, gain) => {
    const s0 = Math.floor((end - len) * SR);
    let lp = 0;
    for (let i = 0; i < len * SR && s0 + i < n; i++) {
      if (s0 + i < 0) continue;
      const x = i / (len * SR);
      lp += (0.005 + 0.3 * x * x) * (rand() * 2 - 1 - lp);
      const tone = Math.sin(2 * Math.PI * (200 + 900 * x * x) * (i / SR)) * 0.3;
      const v = (lp * 3 + tone) * gain * x * x;
      L[s0 + i] += v;
      R[s0 + i] += v;
    }
  };

  if (style === "pro") {
    beats.forEach((b, i) => {
      if (i > 0) addWhoosh(b + 0.05, 0.35, 0.05);
      addTick(b + 0.08, 0.02);
    });
  }

  if (style === "illustrasyon") {
    beats.forEach((b, i) => {
      if (i > 0) addWhoosh(b);
      addThump(b + 0.02, i === 0 ? 0.16 : 0.1);
      addTick(b + 0.05);
    });
  }

  if (style === "sohbet" || style === "ekran") {
    const blip = (at, f0, f1, gain) => {
      const s0 = Math.floor(at * SR);
      for (let j = 0; j < 0.12 * SR && s0 + j < n; j++) {
        if (s0 + j < 0) continue;
        const t = j / SR;
        const f = f0 + (f1 - f0) * Math.min(1, t / 0.06);
        const v = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 30) * gain;
        L[s0 + j] += v;
        R[s0 + j] += v;
      }
    };
    beats.forEach((b, i) => {
      if (style === "sohbet") {
        blip(b, 700, 1150, 0.09);
      } else {
        if (i > 0) addWhoosh(b, 0.22, 0.08);
        for (let k = 0; k < 8; k++) addNoiseBurst(b + 0.05 + k * 0.055, 0.012, 0.07, 0.98);
        blip(b + 1.4, 880, 1320, 0.06);
        blip(b + 1.5, 1320, 1760, 0.05);
      }
    });
  }

  if (style === "kinetik" || style === "viral") {
    // alçak gerilim uğultusu (müzik değil): titreşen sub + gürültü
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const fade = Math.min(1, t / 0.5) * Math.min(1, Math.max(0, duration - t) / 1);
      const v = Math.sin(2 * Math.PI * 46 * t) * 0.05 * (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.5 * t));
      L[i] += v * fade;
      R[i] += v * fade;
    }
    // her 2 kelimede bir sert darbe, her vuruşta glitch + whoosh
    words.forEach((w, i) => {
      if (i % 2 === 0) addThump(w, 0.16);
      addNoiseBurst(w, 0.03, 0.05, 0.95);
    });
    beats.forEach((b, i) => {
      if (i > 0) addWhoosh(b, 0.25, 0.12);
      addNoiseBurst(b, 0.12, 0.09, 0.9);
    });
    if (ctaStart != null) addRiser(ctaStart, 1.2, 0.08);
  }

  if (style === "belge") {
    // oda tonu: kahverengi gürültü
    let br = 0;
    for (let i = 0; i < n; i++) {
      br = (br + 0.02 * (rand() * 2 - 1)) * 0.998;
      L[i] += br * 0.25;
      R[i] += br * 0.22;
    }
    // daktilo tuşları: kelime içinde harf sayısı kadar tık
    words.forEach((w, i) => {
      const next = words[i + 1] ?? w + 0.4;
      const span = Math.min(0.5, Math.max(0.1, next - w));
      const k = 2 + Math.floor(rand() * 3);
      for (let j = 0; j < k; j++) {
        const at = w + (span * j) / k + rand() * 0.02;
        addNoiseBurst(at, 0.018, 0.12 + rand() * 0.05, 0.98);
        addThump(at, 0.025);
      }
    });
    // paragraf başı: zil + kâğıt hışırtısı; sonra mühür darbesi
    beats.forEach((b, i) => {
      if (i > 0) {
        const s0 = Math.floor(b * SR);
        for (let j = 0; j < 0.8 * SR && s0 + j < n; j++) {
          const t = j / SR;
          const v = (Math.sin(2 * Math.PI * 2093 * t) + 0.5 * Math.sin(2 * Math.PI * 4186 * t)) * Math.exp(-t * 6) * 0.03;
          L[s0 + j] += v;
          R[s0 + j] += v;
        }
        addWhoosh(b + 0.1, 0.35, 0.06);
      }
      addThump(b + 0.75, 0.2);
      addNoiseBurst(b + 0.75, 0.06, 0.08, 0.3);
    });
  }

  // --- 3) CTA parıltısı: yükselen arpej ---
  if (ctaStart != null && style !== "kinetik") {
    const notes = [1, 1.25, 1.5, 2, 2.5, 3];
    notes.forEach((r, k) => {
      const s0 = Math.floor((ctaStart + 0.1 + k * 0.09) * SR);
      const len = Math.floor(1.2 * SR);
      const f = root * 4 * r;
      for (let i = 0; i < len && s0 + i < n; i++) {
        const t = i / SR;
        const v = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 3.5) * 0.025;
        L[s0 + i] += v * (k % 2 ? 0.6 : 1);
        R[s0 + i] += v * (k % 2 ? 1 : 0.6);
      }
    });
  }

  // --- WAV yaz (16-bit PCM, yumuşak limit) ---
  const buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 4, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(Math.tanh(L[i] * 1.2) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.tanh(R[i] * 1.2) * 32767), 46 + i * 4);
  }
  fs.writeFileSync(out, buf);
}
