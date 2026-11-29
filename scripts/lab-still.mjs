// Kütüphane bileşenlerinden test kareleri: node scripts/lab-still.mjs '<json listesi>'
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const jobs = JSON.parse(process.argv[2]);
const serveUrl = await bundle({ entryPoint: path.join(root, "src", "index.ts") });
const browserExecutable = process.env.CHROME_PATH || undefined;
for (const j of jobs) {
  const inputProps = { motion: j.motion, props: j.props ?? {} };
  const composition = await selectComposition({ serveUrl, id: "Lab", inputProps, browserExecutable, timeoutInMilliseconds: 60000 });
  for (const f of j.frames) {
    const out = path.join(process.env.OUT_DIR, `${j.name ?? j.motion}_${f}.png`);
    await renderStill({ serveUrl, composition, inputProps, frame: f, output: out, scale: 0.4, browserExecutable, timeoutInMilliseconds: 60000 });
    console.log(out);
  }
}
