import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
const argv = process.argv.slice(2);
const app = argv[0] ?? "http://127.0.0.1:4317";
const output = argv[1] ?? join(tmpdir(), "branded-dashboard-smoke");
const chrome = process.env.CHROME_BIN ?? [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find(existsSync);
if (!chrome) throw new Error("Set CHROME_BIN to a Chromium-based browser");
mkdirSync(output, { recursive: true });
const profile = mkdtempSync(join(tmpdir(), "bc-browser-"));
const port = Number(process.env.BC_CDP_PORT ?? 49379);
const child = spawn(chrome, ["--headless=new", "--disable-gpu", "--disable-background-networking", "--no-first-run",
  "--remote-debugging-port=" + port, "--user-data-dir=" + profile, "about:blank"], { stdio: "ignore", windowsHide: true });
let socket;
try {
  let pages;
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch("http://127.0.0.1:" + port + "/json/list");
      pages = await res.json();
      if (pages.some((p) => p.type === "page")) break;
    } catch {}
    await delay(250);
  }
  if (!pages?.some((p) => p.type === "page")) throw new Error("Chrome did not start");
  socket = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener("open", resolve, { once: true }); socket.addEventListener("error", reject, { once: true }); });
  let id = 0;
  const pending = new Map();
  const errors = [];
  socket.addEventListener("message", ({ data }) => {
    const m = JSON.parse(data);
    if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.text);
    if (pending.has(m.id)) { const { resolve, reject } = pending.get(m.id); pending.delete(m.id); m.error ? reject(new Error(m.error.message)) : resolve(m.result); }
  });
  function cdp(method, params = {}) {
    return new Promise((resolve, reject) => {
      const serial = ++id;
      const timer = setTimeout(() => { pending.delete(serial); reject(new Error("CDP timeout " + method)); }, method === "Page.navigate" ? 90000 : 15000);
      pending.set(serial, { resolve: (r) => { clearTimeout(timer); resolve(r); }, reject: (e) => { clearTimeout(timer); reject(e); } });
      socket.send(JSON.stringify({ id: serial, method, params }));
    });
  }
  const ev = async (expression) => {
    const answer = await cdp("Runtime.evaluate", { expression, returnByValue: true });
    if (answer.exceptionDetails) throw new Error(expression + ": " + answer.exceptionDetails.text);
    return answer.result.value;
  };
  const until = async (expression) => {
    for (let i = 0; i < 90; i++) {
      try { if (await ev(expression)) return; } catch {}
      await delay(300);
    }
    throw new Error("Did not find: " + expression);
  };
  const click = async (text) => {
    const found = await ev(`(() => { const el = [...document.querySelectorAll('button')].find(b => b.textContent.trim().includes(${JSON.stringify(text)})); if (!el) return false; el.click(); return true })()`);
    if (!found) throw new Error("Button not found: " + text);
  };
  const shot = async (name) => {
    const r = await cdp("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    writeFileSync(join(output, name + ".png"), Buffer.from(r.data, "base64"));
  };
  await cdp("Page.enable");
  await cdp("Runtime.enable");
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await cdp("Page.navigate", { url: app });
  await until("document.body.innerText.includes('Command Center')");
  await until("!document.body.innerText.includes('Sync: loading')");
  if (!process.env.BC_SMOKE_SKIP_ART) await until("document.querySelector('img[src*=bc-logo]')?.naturalWidth === 1024");
  await until("document.body.innerText.includes('Studio Velocity')");
  await shot("dashboard-desktop");
  await click("Projects");
  await until("document.body.innerText.includes('Projects, % Variables')");
  await until("Array.from(document.links).some(a => a.href.includes('0-dopeboyz-game.vercel.app'))");
  await click("Kanban");
  await until("document.body.innerText.includes('In Progress')");
  await shot("dashboard-projects-kanban");
  await click("Prompt Studio");
  await until("document.body.innerText.includes('Prompt & Change Request Studio')");
  await until("document.body.innerText.includes('Unity 3D Feature Spec')");
  await shot("dashboard-prompt-studio");
  await click("News & Intel");
  await until("document.body.innerText.includes('Saved Intel')");
  await until("document.body.innerText.includes('Market Pulse')");
  await click("Saved Intel");
  await until("document.body.innerText.includes('Saved Intel')");
  await shot("dashboard-news");
  await cdp("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await click("Command Center");
  await until("document.body.innerText.includes('Command Center')");
  const width = await ev("({page:document.documentElement.scrollWidth, viewport:window.innerWidth})");
  if (width.page > width.viewport + 2) throw new Error("Mobile horizontal overflow: " + JSON.stringify(width));
  await shot("dashboard-mobile");
  if (errors.length) throw new Error("Uncaught browser exceptions: " + errors.join(", "));
  const manifest = await fetch(app + "/manifest.webmanifest").then(r => r.json());
  if (manifest.icons.length !== 2) throw new Error("Invalid install manifest icons");
  console.log("PASS: desktop + mobile, overview velocity, linked projects, Kanban, Prompt Studio presets, Saved Intel, Market Pulse, install manifest. " + (process.env.BC_SMOKE_SKIP_ART ? "Artwork check skipped." : "1024px logo verified."));
} finally {
  socket?.close();
  child.kill();
}

