// Senaryo + ses dosyasından zaman çizelgesi ve arka plan ses sentezi üretir.
// Kullanım: node scripts/prepare.mjs VID_001 kisa
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { synthAmbience } from "./synth.mjs";
import { buildScenes } from "./scenes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function prepare(id, kind = "kisa") {
  const scripts = JSON.parse(fs.readFileSync(path.join(root, "data", `${kind}.json`), "utf8"));
  const entry = scripts[id];
  if (!entry) throw new Error(`${id} senaryosu data/${kind}.json içinde yok`);

  const audioRel = `audio/${id}_${kind}.mp3`;
  const audioPath = path.join(root, "public", audioRel);
  if (!fs.existsSync(audioPath)) throw new Error(`Ses dosyası yok: public/${audioRel}`);

  // 1) Ses süresi
  const duration = parseFloat(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", audioPath])
      .toString()
      .trim(),
  );

  // 2) Sessizlik tespiti (ffmpeg logu stderr'e yazar)
  const r = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-nostats", "-i", audioPath, "-af", "silencedetect=noise=-38dB:d=0.16", "-f", "null", "-"],
    { encoding: "utf8" },
  );
  const silences = [];
  let sStart = null;
  for (const line of (r.stderr || "").split("\n")) {
    const s = line.match(/silence_start: ([\d.]+)/);
    const e = line.match(/silence_end: ([\d.]+)/);
    if (s) sStart = parseFloat(s[1]);
    if (e && sStart !== null) {
      silences.push([sStart, parseFloat(e[1])]);
      sStart = null;
    }
  }

  // 3) Konuşma bölgeleri
  const speech = [];
  let cursor = 0;
  for (const [s, e] of silences) {
    if (s > cursor + 0.05) speech.push([cursor, s]);
    cursor = Math.max(cursor, e);
  }
  if (duration > cursor + 0.05) speech.push([cursor, duration]);
  const speechTotal = speech.reduce((a, [s, e]) => a + (e - s), 0);

  const speechToReal = (t) => {
    let acc = 0;
    for (const [s, e] of speech) {
      const len = e - s;
      if (t <= acc + len) return s + (t - acc);
      acc += len;
    }
    return duration;
  };

  // 4) Kelime zamanlaması: konuşma süresini harf ağırlığıyla dağıt.
  // Not: Whisper hizalaması GitHub Actions'ta eklenecek; bu yaklaşık yöntemdir.
  const rawWords = entry.text.replace(/\s+/g, " ").trim().split(" ");
  const weights = rawWords.map((w) => w.replace(/[^\p{L}\p{N}]/gu, "").length + 1.2);
  const totalW = weights.reduce((a, b) => a + b, 0);
  let accW = 0;
  const words = rawWords.map((w, i) => {
    const s = speechToReal((accW / totalW) * speechTotal);
    accW += weights[i];
    const e = speechToReal((accW / totalW) * speechTotal - 0.001);
    return { text: w, start: +s.toFixed(3), end: +e.toFixed(3) };
  });

  // 4b) İfadeler (phrase): görsel başına 2-5 kelime, en az ~0.9 sn
  const phrases = [];
  let ph = [];
  words.forEach((w, i) => {
    ph.push(i);
    const strong = /[.!?;:]$/.test(w.text);
    const comma = /,$/.test(w.text);
    const dur = w.end - words[ph[0]].start;
    if (strong || (comma && dur > 0.7) || ph.length >= 5 || (ph.length >= 3 && dur > 1.6) || i === words.length - 1) {
      // çok kısa parçayı (cümle sonu tek kelime) öncekine kat
      const prev = phrases[phrases.length - 1];
      if (prev && dur < 0.6 && !/[.!?;:]$/.test(words[prev[prev.length - 1]].text)) prev.push(...ph);
      else phrases.push(ph);
      ph = [];
    }
  });
  const outPhrases = phrases.map((idxs, k) => ({
    first: idxs[0],
    last: idxs[idxs.length - 1],
    start: words[idxs[0]].start,
    end: k < phrases.length - 1 ? words[phrases[k + 1][0]].start : duration,
  }));

  // 5) Vuruşlar (beat): noktalama ile cümlecik bölme
  const beats = [];
  let cur = [];
  words.forEach((w, i) => {
    cur.push(i);
    const strong = /[.!?;:]$/.test(w.text);
    const comma = /,$/.test(w.text);
    if (strong || (comma && cur.length >= 3) || cur.length >= 8 || i === words.length - 1) {
      beats.push(cur);
      cur = [];
    }
  });
  const merged = [];
  for (const b of beats) {
    if (merged.length && b.length < 3) merged[merged.length - 1].push(...b);
    else merged.push(b);
  }

  // 6) Anahtar kelime -> görsel eşlemesi (sıra önceliği belirler)
  const LEXICON = [
    { icon: "phone", re: /^(e-devlet|uygulama|ekran|sorgula|mobil)/i },
    { icon: "coins", re: /^(para|emeklilik|lira|ödeme|iade|alacak|tazminat|ücret|aidat|bedel|birikim|kesinti|zam)/i },
    { icon: "clock", re: /^(zamanaşımı|saniye|dakika|saat|süre|zamanında)/i },
    { icon: "bank", re: /^(devlet|bakanlık|sgk|kurum)/i },
    { icon: "scale", re: /^(kanun|yasal|yasak|hak|mahkeme|dava)/i },
    { icon: "shield", re: /^(sigorta|koruma|güvenlik|kilit)/i },
    { icon: "card", re: /^(banka|kart|kredi|hesab|iban)/i },
    { icon: "house", re: /^(ev|evin|kira|tapu|arsa|mülk)/i },
    { icon: "warning", re: /^(haciz|borç|icra|dolandırıcı|sakın|yanlış|ceza|sızdı)/i },
    { icon: "hospital", re: /^(hastane|sağlık|acil|serum|muayene)/i },
  ];

  const outBeats = merged.map((idxs, bi) => {
    const isCta = idxs.some((i) => /^yorum/i.test(words[i].text));
    let icon = null;
    let keyword = null;
    for (const i of idxs) {
      const clean = words[i].text.split(/['’]/)[0].replace(/[^\p{L}\p{N}-]/gu, "");
      const hit = LEXICON.find((l) => l.re.test(clean));
      if (hit) {
        icon = hit.icon;
        keyword = clean;
        break;
      }
    }
    return {
      start: words[idxs[0]].start,
      end: bi < merged.length - 1 ? words[merged[bi + 1][0]].start : duration,
      first: idxs[0],
      last: idxs[idxs.length - 1],
      icon: isCta ? "comment" : icon ?? "doc",
      keyword: keyword ? keyword.toLocaleUpperCase("tr-TR") : null,
      cta: isCta,
    };
  });

  // CTA anahtar kelimesi: tamamı büyük harf yazılmış kelime (ör. PARA)
  const ctaWord =
    rawWords
      .map((w) => w.replace(/[^\p{L}]/gu, ""))
      .find((w) => w.length > 1 && w === w.toLocaleUpperCase("tr-TR")) ?? null;

  const buildDir = path.join(root, "public", "build");
  fs.mkdirSync(buildDir, { recursive: true });

  // 7) Arka plan ses sentezi (müzik değil: pad + geçiş efektleri)
  const ambRel = `build/${id}_${kind}_amb.wav`;
  synthAmbience({
    duration: duration + 1.5,
    beats: outBeats.map((b) => b.start),
    ctaStart: outBeats.find((b) => b.cta)?.start ?? null,
    out: path.join(root, "public", ambRel),
    seed: parseInt(id.replace(/\D/g, ""), 10) || 1,
  });

  // 8) Sahne planı + ikon verisi
  const { scenes, icons, source: sceneSource, canvas } = buildScenes({ root, id, kind, words, phrases: outPhrases, ctaWord });

  const timeline = {
    id,
    kind,
    duration,
    audio: audioRel,
    ambience: ambRel,
    words,
    beats: outBeats,
    phrases: outPhrases,
    scenes,
    icons,
    canvas,
    sceneSource,
    ctaWord,
    endScreenId: entry.endScreenId ?? null,
  };
  const outPath = path.join(buildDir, `${id}_${kind}.json`);
  fs.writeFileSync(outPath, JSON.stringify(timeline, null, 1));
  console.log(
    `${id} ${kind}: ${duration.toFixed(2)} sn, ${words.length} kelime, ${outBeats.length} vuruş, ${outPhrases.length} ifade, ${scenes.length} sahne (${sceneSource}), ${silences.length} sessizlik, CTA=${ctaWord}`,
  );
  return timeline;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [id, kind = "kisa"] = process.argv.slice(2);
  if (!id) {
    console.error("Kullanım: node scripts/prepare.mjs <VID_ID> <kisa|uzun>");
    process.exit(1);
  }
  prepare(id, kind);
}
