// Uso: node scripts/render_volviste.mjs fotos CARPETA SEGUNDO...   |   node scripts/render_volviste.mjs video SALIDA.mp4 [A-B] [mudo]
// Empaqueta solo este video y lo que usa de public/ (mucho más rápido que el proyecto entero).
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs"; import path from "node:path";
const [modo, sal, ...r] = process.argv.slice(2);
const pub = fs.mkdtempSync("/tmp/pubv-"); for (const d of ["fuentes", "sfx", "volviste"]) fs.cpSync(`public/${d}`, `${pub}/${d}`, { recursive: true });
fs.mkdirSync(`${pub}/voz`); fs.copyFileSync("public/voz/volviste.mp3", `${pub}/voz/volviste.mp3`);
const serveUrl = await bundle({ entryPoint: path.resolve("src/VolvisteConEl/entrada.tsx"), publicDir: pub }); fs.rmSync(pub, { recursive: true, force: true });
const o = { browserExecutable: "/opt/pw-browsers/chromium", chromiumOptions: { gl: "swangle" } };
try {
  const composition = await selectComposition({ serveUrl, id: "Volviste", ...o });
  if (modo === "fotos") {
    fs.mkdirSync(sal, { recursive: true }); const b = await openBrowser("chrome", o);
    for (const s of r) await renderStill({ composition, serveUrl, frame: Math.round(Number(s) * 30), output: `${sal}/${s}.jpg`, imageFormat: "jpeg", jpegQuality: 88, scale: 0.4, puppeteerInstance: b, ...o });
    await b.close({ silent: true });
  } else {
    const [a, b] = (r[0] ?? "").split("-").map(Number);
    await renderMedia({ composition, serveUrl, codec: "h264", outputLocation: sal, frameRange: r[0] ? [a, b] : null, muted: r[1] === "mudo", crf: 17, concurrency: 4, x264Preset: "veryfast", ...o });
  }
} finally { fs.rmSync(serveUrl, { recursive: true, force: true }); }
