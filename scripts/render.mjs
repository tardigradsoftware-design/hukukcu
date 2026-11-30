// Video render. Kullanım:
//   node scripts/render.mjs VID_001 kisa net [--quality=low|high]
// Test aşamasında varsayılan kalite "low" (yarı çözünürlük, yüksek sıkıştırma).
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { prepare } from "./prepare.mjs";
import { synthAmbience } from "./synth.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const flags = Object.fromEntries(
  process.argv
    .slice(2)
    .filter((a) => a.startsWith("--"))
    .map((a) => a.replace(/^--/, "").split("=")),
);
const [id, kind = "kisa", stylesArg = "illustrasyon,kinetik,belge"] = args;
const quality = flags.quality ?? "low";
if (!id) {
  console.error("Kullanım: node scripts/render.mjs <VID_ID> <kisa|uzun> <stil[,stil]> [--quality=low|high]");
  process.exit(1);
}

const QUALITY = {
  low: { scale: 0.5, crf: 32, x264Preset: "veryfast", audioBitrate: "96k" },
  high: { scale: 1, crf: 18, x264Preset: "medium", audioBitrate: "192k" },
}[quality];

const timeline = prepare(id, kind);
const compId = kind === "kisa" ? "Kisa" : "Uzun";

// Ses sentezleri bundle'dan önce üretilmeli (public/ bundle anında kopyalanır)
const styles = stylesArg.split(",");
for (const style of styles) {
  const ambience = `build/${id}_${kind}_${style}_amb.wav`;
  // görsel stil -> ses tasarımı
  const SOUND = { dosya: "belge", haber: "ekran", kanun: "kinetik", sahne: "pro", zoom: "pro", akis: "pro", bolum: "kinetik", vitrin: "kinetik", aciklama: "pro", manset: "pro", top: "pro", anlatim: "pro", sayfa: "kinetik", kanit: "pro", butce: "pro", surec: "pro" };
  synthAmbience({
    style: SOUND[style] ?? style,
    duration: timeline.duration + 1.5,
    beats: (["sahne", "zoom", "akis", "bolum", "vitrin", "aciklama", "manset", "top", "anlatim", "sayfa", "kanit", "butce", "surec"].includes(style) ? timeline.scenes : style === "pro" || style === "haber" || style === "kanun" ? timeline.phrases : timeline.beats).map((b) => b.start),
    words: timeline.words.map((w) => w.start),
    ctaStart: timeline.beats.find((b) => b.cta)?.start ?? null,
    out: path.join(root, "public", ambience),
    seed: parseInt(id.replace(/\D/g, ""), 10) || 1,
  });
}

console.log("Bundle hazırlanıyor...");
const serveUrl = await bundle({ entryPoint: path.join(root, "src", "index.ts") });
const browserExecutable = process.env.CHROME_PATH || undefined;

fs.mkdirSync(path.join(root, "out"), { recursive: true });
for (const style of styles) {
  const ambience = `build/${id}_${kind}_${style}_amb.wav`;
  const inputProps = { id, kind, style, timeline: { ...timeline, ambience } };
  const composition = await selectComposition({ serveUrl, id: compId, inputProps, browserExecutable });
  const outFile = path.join(root, "out", `${id}_${kind}_${style}_${quality}.mp4`);
  const t0 = Date.now();
  await renderMedia({
    serveUrl,
    composition,
    inputProps,
    codec: "h264",
    outputLocation: outFile,
    browserExecutable,
    scale: QUALITY.scale,
    crf: QUALITY.crf,
    x264Preset: QUALITY.x264Preset,
    audioBitrate: QUALITY.audioBitrate,
    onProgress: ({ progress }) => {
      if (Math.round(progress * 100) % 20 === 0) process.stdout.write(`\r${style}: %${Math.round(progress * 100)}   `);
    },
  });
  console.log(`\n${outFile} (${((Date.now() - t0) / 1000).toFixed(0)} sn)`);
}
