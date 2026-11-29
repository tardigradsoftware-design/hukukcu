// Video render. Kullanım:
//   node scripts/render.mjs VID_001 kisa net [--quality=low|high]
// Test aşamasında varsayılan kalite "low" (yarı çözünürlük, yüksek sıkıştırma).
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { prepare } from "./prepare.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const flags = Object.fromEntries(
  process.argv
    .slice(2)
    .filter((a) => a.startsWith("--"))
    .map((a) => a.replace(/^--/, "").split("=")),
);
const [id, kind = "kisa", themesArg = "net"] = args;
const quality = flags.quality ?? "low";
if (!id) {
  console.error("Kullanım: node scripts/render.mjs <VID_ID> <kisa|uzun> <tema[,tema]> [--quality=low|high]");
  process.exit(1);
}

const QUALITY = {
  low: { scale: 0.5, crf: 32, x264Preset: "veryfast", audioBitrate: "96k" },
  high: { scale: 1, crf: 18, x264Preset: "medium", audioBitrate: "192k" },
}[quality];

const timeline = prepare(id, kind);
const compId = kind === "kisa" ? "Kisa" : "Uzun";

console.log("Bundle hazırlanıyor...");
const serveUrl = await bundle({ entryPoint: path.join(root, "src", "index.ts") });
const browserExecutable = process.env.CHROME_PATH || undefined;

fs.mkdirSync(path.join(root, "out"), { recursive: true });
for (const theme of themesArg.split(",")) {
  const inputProps = { id, kind, theme, timeline };
  const composition = await selectComposition({ serveUrl, id: compId, inputProps, browserExecutable });
  const outFile = path.join(root, "out", `${id}_${kind}_${theme}_${quality}.mp4`);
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
      if (Math.round(progress * 100) % 20 === 0) process.stdout.write(`\r${theme}: %${Math.round(progress * 100)}   `);
    },
  });
  console.log(`\n${outFile} (${((Date.now() - t0) / 1000).toFixed(0)} sn)`);
}
