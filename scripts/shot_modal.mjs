/**
 * ถ่าย screenshot หน้า modal พิพิธภัณฑ์ด้วย Chrome DevTools Protocol
 * (headless ปกติคลิกไม่ได้ ต้องสั่งผ่าน CDP)
 *
 * ใช้: node scripts/shot_modal.mjs <url> <css-selector-to-click> <output.png>
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const [, , url, selector, outFile] = process.argv;
const PORT = 9333;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const profile = path.join(os.tmpdir(), `edge-cdp-${Date.now()}`);
  const proc = spawn(
    EDGE,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${profile}`,
      "--window-size=1280,1400",
      "about:blank",
    ],
    { stdio: "ignore" },
  );

  try {
    // รอ DevTools endpoint พร้อม
    let targets = null;
    for (let i = 0; i < 40; i++) {
      await sleep(300);
      try {
        const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
        targets = await res.json();
        if (targets.some((t) => t.type === "page")) break;
      } catch {
        /* ยังไม่พร้อม */
      }
    }
    const page = targets?.find((t) => t.type === "page");
    if (!page) throw new Error("ไม่พบ page target");

    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener("open", resolve, { once: true });
      ws.addEventListener("error", reject, { once: true });
    });

    let msgId = 0;
    const pending = new Map();
    ws.addEventListener("message", (ev) => {
      const data = JSON.parse(ev.data);
      if (data.id && pending.has(data.id)) {
        pending.get(data.id)(data.result);
        pending.delete(data.id);
      }
    });
    const send = (method, params = {}) =>
      new Promise((resolve) => {
        const id = ++msgId;
        pending.set(id, resolve);
        ws.send(JSON.stringify({ id, method, params }));
      });

    await send("Page.enable");
    await send("Page.navigate", { url });
    await sleep(5000); // รอ hydration + ฟอนต์ + รูป

    // คลิก element ที่ต้องการ
    const click = await send("Runtime.evaluate", {
      expression: `(() => {
        const el = document.querySelector(${JSON.stringify(selector)});
        if (!el) return "NOT_FOUND";
        el.click();
        return "CLICKED";
      })()`,
      returnByValue: true,
    });
    console.log(`click: ${click?.result?.value}`);
    await sleep(2500); // รอ modal + รูปโหลด

    const shot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(outFile, Buffer.from(shot.data, "base64"));
    console.log(`saved: ${outFile}`);
  } finally {
    proc.kill();
  }
}

main().catch((err) => {
  console.error("error:", err.message);
  process.exit(1);
});
