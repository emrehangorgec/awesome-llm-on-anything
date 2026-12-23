// Writes docs/d/<id>/index.html, the share page for each machine in
// docs/devices.json. Fails if a speed there no longer matches the README.
// Run: node scripts/build.mjs
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const root = new URL("..", import.meta.url);
const site = "https://emrehangorgec.github.io/awesome-llm-on-anything/";
const devices = JSON.parse(readFileSync(new URL("docs/devices.json", root), "utf8"));
const rows = readFileSync(new URL("README.md", root), "utf8").split("\n").filter((line) => line.startsWith("|"));
const escape = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

const stale = devices.filter((d) => !rows.some((row) => row.includes(d.source) && row.includes(d.speed)));
if (stale.length) {
  console.error("No README row has both this source and speed:");
  for (const d of stale) console.error(`  ${d.id}: ${d.speed} ${d.source}`);
  process.exit(1);
}

rmSync(new URL("docs/d/", root), { recursive: true, force: true });
for (const d of devices) {
  const title = escape(`An LLM on a ${d.name}`);
  const about = escape(`${d.speed}${d.unit ?? ""}, running ${d.model}. Watch it type in real time.`);
  const folder = new URL(`docs/d/${d.id}/`, root);
  mkdirSync(folder, { recursive: true });
  writeFileSync(new URL("index.html", folder), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${about}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${about}">
<meta property="og:image" content="${site}og/${d.id}.png">
<meta property="og:url" content="${site}d/${d.id}/">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace("../../#${d.id}");</script>
</head>
<body><a href="../../#${d.id}">${title}</a></body>
</html>
`);
}
console.log(`${devices.length} share pages written, all speeds match the README.`);
