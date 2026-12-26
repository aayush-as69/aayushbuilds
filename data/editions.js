// All dates run from midnight to midnight in India, including for visitors abroad.
export const IST = 330 * 60_000;
const DAY = 86_400_000;
export const labels = {
  auto: "Automatic", classic: "Classic", christmas: "Christmas", winter: "Winter", "new-year": "New Year",
  "republic-day": "Republic Day", eid: "Eid", holi: "Holi", monsoon: "Monsoon", "independence-day": "Independence Day",
  "engineers-day": "Engineers’ Day", diwali: "Diwali",
};

// Centre dates for Noida (Drik Panchang, Rangwali Holi and Lakshmi Puja).
// Add each year's local dates here. Never repeat last year's lunar dates.
const festivals = {
  holi: ["2026-03-04", "2027-03-22", "2028-03-11"],
  diwali: ["2026-11-08", "2027-10-29", "2028-10-17"],
};
// Eid begins when the new moon has been seen, so its date goes in here once it has been announced in Noida.
const announced = { eid: [] };

export const calendar = {
  "12-24": "christmas", "12-25": "christmas", "12-26": "christmas",
  "12-31": "new-year", "01-01": "new-year", "01-02": "new-year",
  "01-26": "republic-day", "08-15": "independence-day", "09-15": "engineers-day",
};
// Winter fills the days between Christmas and New Year, and goes on until the middle of January.
for (const [name, month, first, last] of [["winter", "12", 27, 30], ["winter", "01", 3, 14], ["monsoon", "07", 1, 7]]) {
  for (let day = first; day <= last; day += 1) calendar[`${month}-${String(day).padStart(2, "0")}`] = name;
}
for (const [name, dates] of Object.entries(announced)) for (const date of dates) calendar[date] = name;
for (const [name, dates] of Object.entries(festivals)) {
  for (const date of dates) {
    for (const offset of [-DAY, 0, DAY]) {
      calendar[new Date(Date.parse(date) + offset).toISOString().slice(0, 10)] = name;
    }
  }
}

export const choiceOf = (value) => Object.hasOwn(labels, value) ? value : "auto";
export const indiaDate = (now) => new Date(now + IST).toISOString().slice(0, 10);
export const untilMidnight = (now) => DAY - ((now + IST) % DAY);

export function editionAt(now, choice = "auto") {
  const manual = choiceOf(choice);
  if (manual !== "auto") return manual;
  const date = indiaDate(now);
  return calendar[date] ?? calendar[date.slice(5)] ?? "classic";
}

// When each look comes next, such as "27–30 Dec". One that is on today counts from its first day.
export function seasonsAfter(now) {
  const found = {}, today = indiaDate(now), say = (date) => new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  let first = null, name = null;
  for (let i = -14; i < 366; i += 1) {
    const at = now + i * DAY, date = indiaDate(at), after = indiaDate(at + DAY);
    if (editionAt(at) !== name) [first, name] = [date, editionAt(at)];
    if (editionAt(at + DAY) === name || date < today || found[name]) continue;
    const [from, to] = [say(first), say(date)];
    found[name] = first === date ? to : from.split(" ")[1] === to.split(" ")[1] ? `${from.split(" ")[0]}–${to}` : `${from} – ${to}`;
    if (after > indiaDate(now + 365 * DAY)) break;
  }
  return { ...found, auto: null, classic: "Other days", eid: found.eid ?? "By the moon" };
}

export function clockAt(now) {
  const date = new Date(now + IST);
  const seconds = date.getUTCSeconds();
  const minutes = date.getUTCMinutes() + seconds / 60;
  const hours = date.getUTCHours() + minutes / 60;
  const month = date.getUTCMonth(), day = date.getUTCDate(), countdown = month === 11 && day === 31;
  const remaining = Math.ceil(untilMidnight(now) / 1000);
  const digits = (n) => String(n).padStart(2, "0");
  return {
    hour: (hours % 12) * 30, minute: minutes * 6,
    time: date.toISOString().slice(11, 16),
    year: date.getUTCFullYear(),
    fresh: month === 0 && day < 3, // the first two days of the year
    countdown: countdown ? [Math.floor(remaining / 3600), Math.floor(remaining / 60) % 60, remaining % 60].map(digits).join(":") : null,
  };
}
