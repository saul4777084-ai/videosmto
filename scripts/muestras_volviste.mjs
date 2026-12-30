// Uso: node scripts/muestras_volviste.mjs CARPETA ESCALA FOTOGRAMA... (public reducido en CARPETA/pub)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import path from "node:path"; import fs from "node:fs";
const [sal, esc, ...fr] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/VolvisteConEl/entrada.tsx"), publicDir: path.join(sal, "pub") });
const o = { browserExecutable: "/opt/pw-browsers/chromium", chromiumOptions: { gl: "swangle" } };
const b = await openBrowser("chrome", o);
const composition = await selectComposition({ serveUrl, id: "MuestrasVolviste", puppeteerInstance: b, ...o });
for (const f of fr.map(Number)) { await renderStill({ composition, serveUrl, output: path.join(sal, `m${f}.png`), frame: f, puppeteerInstance: b, scale: Number(esc), ...o }); console.log("ok", f); }
await b.close({ silent: true }); fs.rmSync(serveUrl, { recursive: true, force: true });
