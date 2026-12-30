// Guarda las 24 vueltas de la moneda 3D en public/volviste/moneda/
import { bundle } from "@remotion/bundler";
import { renderFrames, selectComposition } from "@remotion/renderer";
import fs from "node:fs"; import path from "node:path";
const vacio = fs.mkdtempSync("/tmp/pub-"), tmp = fs.mkdtempSync("/tmp/mon-"), sal = "public/volviste/moneda"; fs.mkdirSync(sal, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/VolvisteConEl/entrada.tsx"), publicDir: vacio });
const o = { browserExecutable: "/opt/pw-browsers/chromium", chromiumOptions: { gl: "swangle" } };
const composition = await selectComposition({ serveUrl, id: "MonedaVolviste", ...o });
await renderFrames({ composition, serveUrl, outputDir: tmp, imageFormat: "png", inputProps: {}, concurrency: 1, onStart() {}, onFrameUpdate() {}, ...o });
fs.readdirSync(tmp).sort((a, b) => a.localeCompare(b, "en", { numeric: true })).forEach((n, i) => fs.copyFileSync(path.join(tmp, n), `${sal}/${i}.png`));
for (const d of [vacio, tmp, serveUrl]) fs.rmSync(d, { recursive: true, force: true });
