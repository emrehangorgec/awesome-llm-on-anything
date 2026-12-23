// Renders the link previews (docs/og/*.png) and the README animation
// (assets/wall.gif) from the page itself, with a fake clock.
// Needs Playwright with Chromium, and ffmpeg. Run: node scripts/images.mjs
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const root = fileURLToPath(new URL("..", import.meta.url));
const docs = join(root, "docs");
const devices = JSON.parse(readFileSync(join(docs, "devices.json"), "utf8"));
const types = { html: "text/html", css: "text/css", js: "text/javascript", json: "application/json" };

const server = createServer((request, response) => {
  const path = new URL(request.url, "http://localhost").pathname.replace(/\/$/, "/index.html");
  try {
    const body = readFileSync(join(docs, path));
    response.setHeader("content-type", types[path.split(".").pop()] ?? "application/octet-stream");
    response.end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, resolve));
const base = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch();

async function open(hash, width, height, css) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.clock.install();
  await page.goto(base + hash);
  await page.waitForFunction(() => !document.getElementById("write").disabled, null, { polling: 50 });
  await page.addStyleTag({ content: `.cursor { animation: none; } ${css}` });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

const wallCss = "header, footer { display: none; } main { padding-top: 28px; }";
const previewCss = `
  form, footer, .actions, #d-about { display: none !important; }
  body { overflow: hidden; } header { padding: 0; }
  .single .card.open, #detail { max-width: 1120px; padding-inline: 0; }
  main { padding-top: 40px; } .single .housing { height: 190px; zoom: 2.06; } .single .watch .housing { width: 190px; }
  .single .status { font-size: 44px; position: absolute; right: 40px; bottom: 46px; }
  #detail h2 { font-size: 58px; margin-top: 20px; } #d-wait { font-size: 26px; }`;

mkdirSync(join(docs, "og"), { recursive: true });
async function preview(device) {
  const page = await open(`#${device.id}`, 1200, 630, previewCss);
  await page.clock.runFor(10_000);
  await page.screenshot({ path: join(docs, "og", `${device.id}.png`) });
  await page.close();
}
for (let i = 0; i < devices.length; i += 5) await Promise.all(devices.slice(i, i + 5).map(preview));

const cast = ["c64", "genesis", "gbc", "ds", "ps4", "kindle"];
const only = `${wallCss} .card { display: none; } ${cast.map((id) => `[data-device="${id}"]`)} { display: flex; } main { padding-bottom: 28px; background: var(--indigo); }`;
const wall = await open("", 1200, 630, only);
const frames = mkdtempSync(join(tmpdir(), "wall-"));
for (let i = 0; i < 100; i++) {
  await wall.clock.runFor(100);
  await wall.locator("#wall").screenshot({ path: join(frames, `${String(i).padStart(3, "0")}.png`) });
  if (i === 59) await wall.screenshot({ path: join(docs, "og", "all.png") });
}
const filter = "scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle";
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "10", "-i", join(frames, "%03d.png"), "-vf", filter, join(root, "assets", "wall.gif")]);
rmSync(frames, { recursive: true });

await browser.close();
server.close();
