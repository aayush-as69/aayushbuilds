const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Where a quote sits in a file, allowing for wrapped lines. Null when it is not there.
export function findQuote(quote, text) {
  const pattern = quote.trim().split(/\s+/).map(escape).join("\\s+");
  const match = pattern && text.match(new RegExp(pattern));
  if (!match) return null;
  return { start: match.index, end: match.index + match[0].length, line: text.slice(0, match.index).split("\n").length };
}
