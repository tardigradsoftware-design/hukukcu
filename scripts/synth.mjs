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

export function synthAmbience({ duration, beats, ctaStart, out, seed = 1 }) {
  const n = Math.ceil(duration * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rand = mulberry32(seed * 9973);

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
  for (let i = 0; i < n; i++) {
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

  beats.forEach((b, i) => {
    if (i > 0) addWhoosh(b);
    addThump(b + 0.02, i === 0 ? 0.16 : 0.1);
    addTick(b + 0.05);
  });

  // --- 3) CTA parıltısı: yükselen arpej ---
  if (ctaStart != null) {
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
