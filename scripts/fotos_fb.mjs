import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";
const [salida, ...ids] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browserExecutable = "/opt/pw-browsers/chromium";
const browser = await openBrowser("chrome", { browserExecutable });
for (const id of ids) {
  const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser, browserExecutable });
  const out = path.join(salida, `${id}.png`);
  await renderStill({ composition, serveUrl, output: out, frame: 0, puppeteerInstance: browser, scale: 1, browserExecutable });
  console.log(out);
}
await browser.close({ silent: true });
fs.rmSync(serveUrl, { recursive: true, force: true });
