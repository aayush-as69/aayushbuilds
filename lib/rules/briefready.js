// BriefReady's first pass over a client message: exact quotes for what is settled, and a
// question for everything vague. A shorter word list than the real one.
// Source: BriefReady/briefready/lexicon.py, extract.py and taxonomy.py
const word = (alternatives) => String.raw`(^|[^\w-])((?:${alternatives.join("|")}))(?![\w-])`;

const VAGUE = [
  ["deadline_milestones", (t) => `You mentioned “${t}”. What exact date do you need the final delivery by?`,
    ["as soon as possible", "asap", "urgent(?:ly)?", "quick(?:ly)?", "soon", "immediately", "right away", "shortly",
      "jaldi(?:\\s+se)?", "turant"]],
  ["deadline_milestones", (t) => `Which exact date do you need everything finished by for “${t}”?`,
    ["(?:before|by) (?:the )?(?:summer|new year|christmas|diwali|holi)"]],
  ["design_branding", (t) => `You described it as “${t}”. Could you share two or three examples you like, or preferred colours and styles?`,
    ["(?:kuch\\s+|ekdum\\s+|thoda\\s+|bahut\\s+)?(?:modern|simple|clean|premium|stylish|classy)\\s+(?:sa|si|se)"]],
  ["design_branding", (t) => `You described the design as “${t}”. Could you share two or three examples you like, or preferred colours and styles?`,
    ["modern", "contemporary", "trendy", "sleek", "clean", "fresh", "stylish", "elegant", "beautiful", "attractive", "cool",
      "catchy", "premium", "creative", "unique", "professional(?:[- ]looking)?", "polished", "minimal(?:ist|istic)?",
      "visually appealing", "stunning", "high[- ]end", "fun", "playful", "bold", "engaging", "memorable", "friendly"]],
  ["features", (t) => `You asked for something “${t}”. What should it include - and what should it deliberately leave out?`,
    ["simple", "basic", "easy", "straightforward", "lightweight", "nothing fancy", "not too complicated"]],
  ["acceptance_criteria", (t) => `When you say “${t}”, what should a user be able to do easily - and how would we know it works for them?`,
    ["user[- ]friendly", "easy[- ]to[- ](?:use|navigate|manage|update|edit)", "intuitive", "seamless(?:ly)?", "smooth(?:ly)?"]],
  ["features", (t) => `“${t}” can mean very different things. Which specific capabilities do you need?`,
    ["advanced", "complex", "robust", "powerful", "comprehensive", "full[- ]featured", "fully[- ]functional",
      "state[- ]of[- ]the[- ]art", "cutting[- ]edge", "everything", "all features"]],
  ["acceptance_criteria", (t) => `What would “${t}” look like for you, and how will we know it has been achieved?`,
    ["high[- ]quality", "top[- ]notch", "world[- ]class", "best", "perfect", "amazing", "awesome", "excellent"]],
  ["technical_requirements", (t) => `“${t}” - which specific requirement does this stand for (for example expected number of users, security standard or load time)?`,
    ["scalable", "secure", "reliable", "high[- ]performance", "seo[- ]friendly", "mobile[- ]friendly", "fast[- ]loading"]],
  ["features", (t) => `“${t}” leaves the list open. Could you list everything that must be included?`,
    ["etc\\.?", "and so on", "and more", "and stuff", "things like that"]],
  ["budget", (t) => `You mentioned “${t}”. Do you have an amount or range in mind?`,
    ["cheap(?:ly)?", "affordable", "low[- ]cost", "(?:low|minimal|small|tight|limited|modest|flexible) budget",
      "reasonable (?:price|budget|cost|rate)s?", "budget[- ]friendly", "good price", "best price"]],
  ["pages_screens", (t) => `You mentioned “${t}”. How many exactly?`,
    ["(?:a few|few|some|several|many|a lot of|lots of|multiple|a couple of)\\s+(?:[\\w-]+\\s+){0,2}?(?:pages?|screens?|sections?|features?|products?|posts?|videos?|logos?|designs?)"]],
].map(([category, ask, alternatives]) => ({ category, ask, source: word(alternatives) }));

const MONTHS = "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const AMOUNT = /(^|[^\w])((?:₹|Rs\.?|INR|\$|€|£)\s?\d(?:[\d,]*\d)?(?:\.\d+)?)(?!\d)/gi;
const BUDGET_WORD = /\b(?:budget|pay|paying|price|cost|spend|afford|fee|rate|charge|quote|under|up to|upto|max|maximum|around|approximately|total|fixed|flat|worth)\b/i;
const SETTLED = [
  ["deadline_milestones", String.raw`(^|[^\w-])((?:by\s+)?\d{1,2}(?:st|nd|rd|th)?\s+${MONTHS}\s+\d{4})(?![\w-])`],
  ["pages_screens", String.raw`(^|[^\w-])(\d+[- ](?:pages?|screens?|sections?|products?))(?![\w-])`],
  ["integrations", word(["Stripe", "Razorpay", "PayPal", "WhatsApp", "Shopify", "WordPress", "Google Analytics", "Google Maps", "Instagram"])],
  ["deliverables", word(["online store", "website", "landing page", "mobile app", "web app", "logo", "app"])],
].map(([category, source]) => ({ category, source }));

const DECISIONS = [
  ["budget", "Budget", "Do you have a budget or budget range in mind for this project?"],
  ["deadline_milestones", "Deadline", "What date do you need the final delivery by, and are there earlier review dates or milestones?"],
  ["acceptance_criteria", "Acceptance criteria", "How will you decide the work is acceptable, and how many rounds of revisions do you expect?"],
];

function find(rules, label, text) {
  return rules.flatMap(({ category, source, ask }) =>
    [...text.matchAll(new RegExp(source, "gi"))].map((match) => {
      const start = match.index + match[1].length;
      const quote = match[2];
      return { label, category, quote, start, end: start + quote.length, question: ask?.(quote) };
    }));
}

// An amount only counts as the budget when its own sentence says so.
function findAmounts(text) {
  return [...text.matchAll(AMOUNT)].map((match) => {
    const quote = match[2];
    const start = match.index + match[1].length;
    const end = start + quote.length;
    const before = text.slice(0, start).split(/[.!?]+\s|\n/).pop();
    const after = text.slice(end).split(/[.!?]+(?:\s|$)|\n/)[0];
    return BUDGET_WORD.test(`${before} ${after}`)
      ? { label: "confirmed", category: "budget", quote, start, end }
      : { label: "unclear", category: "budget", quote, start, end,
        question: `You mentioned “${quote}”. Is that your total budget for the project, or does it refer to something else?` };
  });
}

export function readBrief(text) {
  const items = [];
  const found = [...find(VAGUE, "unclear", text), ...find(SETTLED, "confirmed", text), ...findAmounts(text)]
    .sort((a, b) => a.start - b.start || b.end - a.end);
  for (const item of found) {
    const overlaps = items.some((kept) => item.start < kept.end && kept.start < item.end);
    // The same check BriefReady runs on its own output: the quote must sit at its stated position.
    if (!overlaps && text.slice(item.start, item.end) === item.quote) items.push(item);
  }
  const touched = new Set(items.map(({ category }) => category));
  const missing = text.trim()
    ? DECISIONS.filter(([category]) => !touched.has(category)).map(([category, name, question]) => ({ category, name, question }))
    : [];
  return { items, missing };
}
