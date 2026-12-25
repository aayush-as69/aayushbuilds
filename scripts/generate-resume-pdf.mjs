import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { profile, siteUrl } from "../data/site.js";
import { launchBrowser } from "./launch-browser.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 3198;

async function waitForServer(url, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("Server timed out");
}

const server = spawn(
  process.execPath,
  [
    path.join(ROOT, "node_modules/next/dist/bin/next"),
    "start",
    "-p",
    String(PORT),
    "-H",
    "127.0.0.1",
  ],
  { cwd: ROOT, stdio: "pipe" }
);

try {
  await waitForServer(`http://127.0.0.1:${PORT}/resume`);
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1200, height: 1600 } });

  await page.addInitScript(() => {
    localStorage.setItem("ab:theme", "light");
  });
  await page.goto(`http://127.0.0.1:${PORT}/resume`, {
    waitUntil: "networkidle",
  });
  // People open the file away from the site, so its links need the full address.
  await page.evaluate(({ address, title }) => {
    document.title = title;
    document.documentElement.setAttribute("data-theme", "light");
    for (const link of document.querySelectorAll('a[href^="/"]')) link.href = address + link.getAttribute("href");
  }, { address: siteUrl, title: `${profile.name} – Résumé` });
  await page.emulateMedia({ media: "print" });

  const pdfOut = path.join(ROOT, "public/Aayush-Singh-Resume.pdf");
  await page.pdf({
    path: pdfOut,
    format: "A4",
    printBackground: true,
    preferCSSPageSize: true,
    tagged: true, // so screen readers and résumé scanners get the sections in the right order
    margin: { top: "0mm", right: "0mm", bottom: "0mm", left: "0mm" },
  });

  const rawPdf = fs.readFileSync(pdfOut, "latin1");
  const pageCount = (rawPdf.match(/\/Type\s*\/Page\b(?!s)/g) || []).length;
  console.log(`Generated public/Aayush-Singh-Resume.pdf (pages=${pageCount})`);
  if (pageCount !== 1) {
    throw new Error(`Expected single-page PDF résumé, got ${pageCount} pages`);
  }

  await browser.close();
} finally {
  server.kill("SIGTERM");
}
