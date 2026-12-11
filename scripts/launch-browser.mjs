import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

export async function launchBrowser() {
  if (process.env.CHROMIUM_EXECUTABLE_PATH) {
    return chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE_PATH });
  }

  try {
    return await chromium.launch({ headless: true });
  } catch {
    // Fall back to pre-installed Playwright shells or system Chrome when the exact revision isn't downloaded.
    const msPlaywright = path.join(
      process.env.LOCALAPPDATA || "",
      "ms-playwright"
    );
    if (fs.existsSync(msPlaywright)) {
      const shells = fs
        .readdirSync(msPlaywright)
        .filter((name) => name.startsWith("chromium_headless_shell-"))
        .sort()
        .reverse();
      for (const dir of shells) {
        const exe = path.join(
          msPlaywright,
          dir,
          "chrome-headless-shell-win64",
          "chrome-headless-shell.exe"
        );
        if (fs.existsSync(exe)) {
          return chromium.launch({ headless: true, executablePath: exe });
        }
      }
    }

    const systemChrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
    if (fs.existsSync(systemChrome)) {
      return chromium.launch({ headless: true, executablePath: systemChrome });
    }

    return chromium.launch({ headless: true, channel: "chrome" });
  }
}
