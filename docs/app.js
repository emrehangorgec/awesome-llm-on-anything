import { Llama } from "./llama2.js";

const SITE = "https://emrehangorgec.github.io/awesome-llm-on-anything/";
const $ = (id) => document.getElementById(id);
const wall = $("wall");
let devices = [];
let model;
let story = { prompt: "", pieces: [], startedAt: 0 };

const speedOf = (device) => device.speed + (device.unit ?? "");

function duration(seconds) {
  if (seconds < 10) return `${seconds.toFixed(1)} seconds`;
  if (seconds < 90) return `${Math.round(seconds)} seconds`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 90) return `${minutes} minutes`;
  return `${Math.floor(minutes / 60)} hours ${minutes % 60} minutes`;
}

function clock(seconds) {
  const s = Math.ceil(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

function buildCard(device) {
  const card = element("a", `card ${device.shape}`);
  card.href = `#${device.id}`;
  card.dataset.device = device.id;
  card.setAttribute("aria-label", `${device.name}, ${device.year}, ${speedOf(device)}`);

  const housing = element("div", "housing");
  const screen = element("div", "screen");
  const text = element("div", "text", device.boot);
  const written = document.createTextNode("");
  text.append(written, element("span", "cursor"));
  screen.append(text);
  housing.append(screen);

  const caption = element("div", "caption");
  const status = element("span", "status");
  caption.append(element("strong", "", device.name), element("span", "", String(device.year)), element("span", "", speedOf(device)), status);
  card.append(housing, caption);
  wall.append(card);
  Object.assign(device, { card, screen, written, status, shown: -1 });
}

function tick() {
  requestAnimationFrame(tick);
  if (!story.pieces.length) return;
  const elapsed = (performance.now() - story.startedAt) / 1000;
  const total = story.pieces.length;

  for (const device of devices) {
    const count = Math.min(total, Math.floor(elapsed * device.rate));
    if (count !== device.shown) {
      device.shown = count;
      device.written.data = story.prompt + story.pieces.slice(0, count).join("");
      device.screen.scrollTop = device.screen.scrollHeight;
      device.card.classList.toggle("done", count === total);
    }
    let status;
    if (count === total) status = `done in ${duration(total / device.rate)}`;
    else if (device.rate < 0.2) status = `next token in ${clock((count + 1) / device.rate - elapsed)}`;
    else status = `${count} tokens`;
    if (device.status.textContent !== status) device.status.textContent = status;
  }
}

// The model stops at 256 tokens, often mid-sentence. Drop the loose end.
function wholeSentences(pieces) {
  const end = pieces.findLastIndex((piece) => /[.!?]/.test(piece));
  if (end < 0) return pieces;
  return pieces.slice(0, pieces[end + 1] === '"' ? end + 2 : end + 1);
}

function write(random = Math.random) {
  const prompt = $("prompt").value.trim();
  story = { prompt, pieces: wholeSentences(model.generate(prompt, { random })), startedAt: performance.now() };
  for (const device of devices) device.shown = -1;
  showDetail();
}

// "#c64" or "?device=c64" opens one machine.
function showDetail() {
  const id = location.hash.slice(1) || new URLSearchParams(location.search).get("device");
  const device = devices.find((d) => d.id === id);
  document.body.classList.toggle("single", Boolean(device));
  $("detail").hidden = !device;
  for (const d of devices) d.card.classList.toggle("open", d === device);
  document.title = device ? `LLM on a ${device.name}` : "LLM on Anything";
  if (!device) return;

  const total = story.pieces.length;
  $("d-name").textContent = `${device.name}, ${device.year}`;
  $("d-wait").textContent = total ? `This ${total}-token story takes ${duration(total / device.rate)}.` : "";
  $("d-about").textContent = `Runs ${device.model} at ${speedOf(device)}. ${device.note}`;
  $("d-source").href = device.source;
  $("share").textContent = "Copy link";
  $("share").onclick = async () => {
    const url = `${SITE}d/${device.id}/`;
    try {
      await navigator.clipboard.writeText(url);
      $("share").textContent = "Copied";
    } catch {
      $("share").textContent = url;
    }
  };
}

// A fixed first story, so everyone lands on the same page.
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

async function load(path, type) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response[type]();
}

$("form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (model) write();
});
addEventListener("hashchange", () => {
  showDetail();
  scrollTo(0, 0);
});

try {
  devices = await load("devices.json", "json");
  devices.forEach(buildCard);
  showDetail();
  model = new Llama(...(await Promise.all([load("model/stories260K.bin", "arrayBuffer"), load("model/tok512.bin", "arrayBuffer")])));
  $("write").disabled = false;
  $("write").textContent = "Write";
  write(seeded(1982));
  tick();
} catch (error) {
  $("write").textContent = "Could not load the model";
  throw error;
}
