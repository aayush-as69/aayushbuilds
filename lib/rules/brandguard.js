// BrandGuard's text checks and contrast check, for the fictional Brewline Coffee guidelines.
// Source: BrandGuard/brandguard/engine.py, seed/guidelines.md, glossary.json and facts.json
export const RULES = {
  "G-01": "Write in a warm, calm and confident voice, like a knowledgeable barista. Avoid slang and hype.",
  "G-02": "Use at most one exclamation mark per email and never write words in all capitals for emphasis.",
  "G-03": "Use the approved glossary. Describe our pricing as affordable or great value, never cheap.",
  "G-04": "Every comparative, superlative, ranking or numeric claim must match an approved fact in the fact sheet.",
  "G-06": "Text placed on an image needs a contrast ratio of at least 4.5:1.",
  "G-07": "Never describe coffee as addictive or imply medical benefits.",
  "F-01": "Brewline Signature Blend 250g pouch is priced at ₹449.",
};

const GLOSSARY = [
  ["cheap", "affordable", "G-03", "Cheap signals low quality."],
  ["paisa vasool", "great value", "G-03", "Describe pricing as affordable or great value."],
  ["addictive", "irresistible", "G-07", "Health language."],
  ["dude", "Hello", "G-01", "Too casual for the brand voice."],
  ["insanely good", "wonderful", "G-01", "Hype language."],
  ["game-changer", "standout", "G-01", "Hype language."],
  ["yaar", "friend", "G-01", "Hinglish slang; too casual for the brand voice."],
  ["bhai", "friend", "G-01", "Hinglish slang; too casual for the brand voice."],
  ["bindaas", "relaxed", "G-01", "Hinglish slang."],
  ["jhakaas", "wonderful", "G-01", "Hinglish hype word."],
  ["ekdum mast", "really good", "G-01", "Hinglish hype phrase."],
];
const ALLOWED_CAPITALS = new Set(["UPI", "USA", "FAQ", "PDF", "ASCI", "RSVP", "INR", "GST", "MRP", "FSSAI", "MSME", "GSTIN", "SKU", "CEO", "USD", "EMI"]);
const ABBREVIATIONS = new Set(["no", "rs", "mr", "mrs", "ms", "dr", "st", "vs", "approx", "inc", "ltd"]);
const APPROVED_PRICE = 449;
const PRICED_PRODUCT = ["250g", "signature blend", "pouch"];
const MIN_CONTRAST = 4.5;

const capitalise = (text) => text[0].toUpperCase() + text.slice(1);

function matchCase(original, replacement) {
  if (original.length > 1 && original === original.toUpperCase() && /[A-Z]/.test(original)) return replacement.toUpperCase();
  return /[A-Z]/.test(original[0]) ? capitalise(replacement) : replacement;
}

function sentences(body) {
  const found = [];
  for (const line of body.matchAll(/[^\n]+/g)) {
    let begin = 0;
    for (const stop of line[0].matchAll(/[.!?]+(?=\s|$)/g)) {
      const before = line[0].slice(Math.max(0, stop.index - 12), stop.index).match(/([A-Za-z]+)$/);
      if (stop[0] === "." && before && ABBREVIATIONS.has(before[1].toLowerCase())) continue;
      found.push([line.index + begin, line[0].slice(begin, stop.index + stop[0].length)]);
      begin = stop.index + stop[0].length;
    }
    found.push([line.index + begin, line[0].slice(begin)]);
  }
  return found.filter(([, text]) => text.trim());
}

export function reviewCopy(body) {
  const findings = [];
  const add = (rule, issue, start, text, fix = null) => findings.push({ rule, issue, start, end: start + text.length, text, fix });

  for (const [term, preferred, rule, note] of GLOSSARY) {
    for (const match of body.matchAll(new RegExp(String.raw`(^|[^\w-])(${term})(?![\w-])`, "gi"))) {
      let [start, text] = [match.index + match[1].length, match[2]];
      let fix = matchCase(text, preferred);
      const lead = Math.max(0, start - 12);
      const article = body.slice(lead, start).match(/\b(an?)(\s+)$/i);
      const wanted = "aeiou".includes(fix[0].toLowerCase()) ? "an" : "a";
      if (article && article[1].toLowerCase() !== wanted) {
        fix = `${matchCase(article[1], wanted)}${article[2]}${fix}`;
        start = lead + article.index;
        text = body.slice(start, match.index + match[0].length);
      }
      add(rule, `'${match[2]}' is ${rule === "G-01" ? "off-tone slang" : "a banned term"}; use '${preferred}'. ${note}`, start, text, fix);
    }
  }

  const exclamations = [...body.matchAll(/!+/g)];
  if (exclamations.length > 1 || exclamations[0]?.[0].length > 1) {
    exclamations.forEach((match, index) => {
      if (index === 0 && match[0].length === 1) return;
      add("G-02", "Too many exclamation marks (the limit is 1 per email).", match.index, match[0], index === 0 ? "!" : ".");
    });
  }
  for (const match of body.matchAll(/\b[A-Z]{3,}\b/g)) {
    if (!ALLOWED_CAPITALS.has(match[0]))
      add("G-02", `'${match[0]}' is written in capitals for emphasis.`, match.index, match[0], capitalise(match[0].toLowerCase()));
  }

  for (const [offset, sentence] of sentences(body)) {
    for (const match of sentence.matchAll(/(^|[^A-Za-z])((?:₹|Rs\.?|INR)\s?)(\d(?:[\d,]*\d)?(?:\.\d+)?)/g)) {
      const price = match[2] + match[3];
      const start = offset + match.index + match[1].length;
      if (Number(match[3].replace(/,/g, "")) === APPROVED_PRICE) continue;
      if (PRICED_PRODUCT.some((term) => sentence.toLowerCase().includes(term)))
        add("F-01", `Price is ${price} but the approved price is ${match[2]}${APPROVED_PRICE}.`, start, price, `${match[2]}${APPROVED_PRICE}`);
      else
        add("F-01", `${price} is not an approved price. If it is the product price, the approved price is ${match[2]}${APPROVED_PRICE}.`, start, price);
    }
    const rankings = [...sentence.matchAll(/(^|[^\w])((?:india['’]s\s+)?(?:#\s?1|no\.?\s?1|number\s+(?:one|1))(?!\d)(?:\s+(?!(?:is|are|was|were|in|on|at|for|of|to|by|and|or|with|among|since|that|the|a|an|as|but|from)\b)([a-z][a-z-]+))?)/gi)];
    for (const match of rankings)
      add("G-04", `'${match[2]}' is a ranking claim with no approved source.`, offset + match.index + match[1].length, match[2], match[3] ? `our ${match[3]}` : null);
    for (const match of sentence.matchAll(/\b(?:the\s+)?(?:best|finest|greatest|unmatched|unbeatable|world['’]s\s+[a-z]+est)\b|\b100\s?%/gi)) {
      if (rankings.some((ranking) => match.index >= ranking.index && match.index < ranking.index + ranking[0].length)) continue;
      add("G-04", `'${match[0]}' is a superlative claim with no approved source.`, offset + match.index, match[0]);
    }
  }

  return findings
    .map((finding) => {
      const startsSentence = /(?:^|\n|[.!?]["')\]]*[ \t]+)$/.test(body.slice(Math.max(0, finding.start - 40), finding.start));
      return startsSentence && finding.fix && /^[a-z]/.test(finding.fix) ? { ...finding, fix: capitalise(finding.fix) } : finding;
    })
    .filter(({ start, end, text }) => body.slice(start, end) === text)
    .sort((a, b) => a.start - b.start || (a.issue < b.issue ? -1 : 1));
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = parseInt(hex.slice(at, at + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function checkContrast(text, background) {
  const [light, dark] = [luminance(text), luminance(background)].sort((a, b) => b - a);
  const ratio = (light + 0.05) / (dark + 0.05);
  return { ratio, passes: ratio >= MIN_CONTRAST };
}
