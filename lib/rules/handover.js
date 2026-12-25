// Handover's claim check: is the quote really in the source, and does it back the claim?
// Source: Handover/app/verify.py
const MIN_SNIPPET_CHARS = 10;
const SUPPORT_THRESHOLD = 0.6;
const MIN_KEY_TERMS = 2;

const STOP = new Set(`a an the and or but if then than so as of in on at to for from by with about into over
  is are was were be been being am do does did have has had will would can could may might
  shall should must it its this that these those there here he she they them their we our
  you your i me my who whom which what when where why how all any each some more most other
  such only also just very too team project decided decision agreed plan planned need
  needs currently now still`.split(/\s+/));
const NEGATIONS = new Set(["not", "no", "never", "cannot", "without", "none", "nobody", "nothing"]);

const normalise = (text) =>
  text.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").split(/\s+/).filter(Boolean).join(" ");
const trimQuotes = (text) => text.replace(/^[\s"']+|[\s"']+$/g, "");

export function quoteInText(quote, text) {
  const haystack = normalise(text);
  const parts = trimQuotes(normalise(quote)).split(/\s*(?:\.\.\.|…)\s*/).map(trimQuotes).filter(Boolean);
  if (!parts.length) return false;
  if (parts.join("").length < MIN_SNIPPET_CHARS && parts.join(" ") !== haystack) return false;
  let from = 0;
  return parts.every((part) => {
    const at = haystack.indexOf(part, from);
    from = at + part.length;
    return at >= 0;
  });
}

function stem(word) {
  if (/\d/.test(word)) return word;
  const suffix = ["ing", "ed", "es", "s"].find((end) => word.length > end.length + 3 && word.endsWith(end));
  const base = suffix ? word.slice(0, -suffix.length) : word;
  return base.length > 4 && base.endsWith("e") ? base.slice(0, -1) : base;
}

function keyTerms(text) {
  const words = text.toLowerCase().match(/[a-z0-9]+/g) || [];
  return new Set(words.filter((word) => !STOP.has(word) && (word.length >= 3 || /\d/.test(word))).map(stem));
}

const isNegated = (text) =>
  (text.toLowerCase().match(/[a-z']+/g) || []).some((word) => NEGATIONS.has(word) || word.endsWith("n't"));
// Python rounds halves to the nearest even number, so 62.5 becomes 62.
const percent = (score) => {
  const value = score * 100;
  const down = Math.floor(value);
  return `${value - down === 0.5 ? down + (down % 2) : Math.round(value)}%`;
};

export function checkClaim({ claim, quote, source }) {
  if (!quoteInText(quote, source)) {
    return { label: "unsupported", note: "None of the 1 quote(s) could be found word for word in the sources." };
  }
  const claimed = keyTerms(claim);
  const quoted = keyTerms(quote);
  const shared = [...claimed].filter((term) => quoted.has(term)).length;
  const score = claimed.size ? shared / claimed.size : 0;
  const strangeNumbers = [...claimed].filter((term) => !quoted.has(term) && /\d/.test(term)).sort();

  const problems = [];
  if (claimed.size < MIN_KEY_TERMS) problems.push("the claim has too few distinctive terms to compare with the quotes");
  if (score < SUPPORT_THRESHOLD) problems.push(`only ${percent(score)} of the claim's key terms appear in the quotes`);
  if (strangeNumbers.length) problems.push(`these numbers or dates are not in the quotes: ${strangeNumbers.join(", ")}`);
  if (isNegated(claim) !== isNegated(quote)) problems.push("the claim and the quotes differ on negation");

  const reason = problems.length
    ? `${problems.join("; ")}.`
    : `${percent(score)} of the claim's key terms appear in the quotes.`;
  return {
    label: problems.length ? "inferred" : "verified",
    note: `1 of 1 quote(s) found word for word. ${reason[0].toUpperCase()}${reason.slice(1).toLowerCase()}`,
  };
}
