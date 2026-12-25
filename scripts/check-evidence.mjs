// Downloads every source file named in data/evidence.js and checks each quote is on its line.
import { evidence, rawUrl } from "../data/evidence.js";
import { findQuote } from "../lib/evidence.js";

const files = new Map();
async function read(url) {
  if (!files.has(url)) {
    files.set(url, fetch(url, { signal: AbortSignal.timeout(20_000) }).then((response) => {
      if (!response.ok) throw new Error(`${response.status} for ${url}`);
      return response.text();
    }));
  }
  return files.get(url);
}

let failures = 0;
for (const item of evidence) {
  const found = await read(rawUrl(item)).then((text) => findQuote(item.quote, text), (error) => ({ error }));
  const problem = found?.error?.message || (!found && "quote not found") || (found.line !== item.line && `quote is on line ${found.line}`);
  if (problem) failures += 1;
  console.log(`${problem ? "FAIL" : "ok  "} ${item.slug} ${item.path}:${item.line}${problem ? ` (${problem})` : ""}`);
}
console.log(`${evidence.length - failures} of ${evidence.length} quotes found on the line given.`);
process.exitCode = failures ? 1 : 0;
