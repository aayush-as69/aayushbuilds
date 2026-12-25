"use client";

import { useEffect, useState } from "react";
import Panel, { Mark, Slider } from "./Panel";
import { planRescue } from "@/lib/rules/annsetu";
import styles from "./tools.module.css";

const PREPARED = 19 * 60 + 30;
const MAX_MEALS = 240;
const [EVENING, LATE] = [20 * 60, 23 * 60 + 30];

// Made-up shelters. Distances are by road.
const shelters = [
  { id: "asha", name: "Asha Night Shelter", short: "Asha", dietaryAccepts: ["veg"], demandMeals: 90, capacityRemaining: 200, distanceKm: 3.4, openFrom: "00:00", openTo: "23:59", reliability: 0.92 },
  { id: "roshni", name: "Roshni Rain Basera", short: "Roshni", dietaryAccepts: ["veg"], demandMeals: 60, capacityRemaining: 150, distanceKm: 6, openFrom: "06:00", openTo: "23:15", reliability: 0.9 },
  { id: "gyan", name: "Gyan Jyoti Home", short: "Gyan Jyoti", dietaryAccepts: ["veg", "nonveg"], demandMeals: 80, capacityRemaining: 180, distanceKm: 11.5, openFrom: "06:00", openTo: "23:00", reliability: 0.92 },
  { id: "navjeevan", name: "Navjeevan Shelter", short: "Navjeevan", dietaryAccepts: ["veg", "nonveg"], demandMeals: 150, capacityRemaining: 300, distanceKm: 26, openFrom: "00:00", openTo: "23:59", reliability: 0.92 },
];

const clock = (minutes) => {
  const hour = Math.floor(minutes / 60) % 24;
  return `${hour % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${hour < 12 ? "am" : "pm"}`;
};
const list = (names) => names.join(", ").replace(/, ([^,]*)$/, " and $1");

// Each shelter gets a band 100 units tall, and one meal is one unit. The drawing is then
// stretched to the height of the list beside it.
function ribbons(plan, unallocated) {
  const height = shelters.length * 100;
  const total = plan.reduce((sum, { meals }) => sum + meals, unallocated);
  let from = (height - total) / 2;
  const bySlot = [...plan].sort((a, b) => shelters.indexOf(a.org) - shelters.indexOf(b.org));
  const paths = bySlot.map(({ id, org, meals }) => {
    const to = shelters.indexOf(org) * 100 + 50 - meals / 2;
    const path = `M0 ${from}C50 ${from} 50 ${to} 100 ${to}V${to + meals}C50 ${to + meals} 50 ${from + meals} 0 ${from + meals}Z`;
    from += meals;
    return { id, path };
  });
  return { height, paths, spare: { y: from, height: unallocated } };
}

export default function AnnSetuTool() {
  const [meals, setMeals] = useState(180);
  const [now, setNow] = useState(21 * 60);
  const [dietary, setDietary] = useState("veg");
  const [running, setRunning] = useState(false);
  const late = now >= LATE;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow((time) => Math.min(time + 15, LATE)), 650);
    return () => clearInterval(timer);
  }, [running]);
  if (running && late) setRunning(false);

  function runNight() {
    if (late) setNow(EVENING);
    setRunning(!running);
  }

  const { plan, ranked, excluded, unallocated } = planRescue({ meals, dietary, now, preparedAt: PREPARED, useBy: PREPARED + 300 }, shelters);
  const flow = ribbons(plan, unallocated);
  const reason = !plan.length
    ? "Every shelter fails at least one check, and AnnSetu won’t bend a check to make a match."
    : unallocated
      ? `${unallocated} meals have no safe place yet. AnnSetu says so instead of sending them anyway.`
      : `All ${meals} meals have a place. Each shelter has to accept before a volunteer sets off.`;

  return (
    <Panel label="Try AnnSetu’s matching rule" tone={!plan.length ? "stop" : unallocated ? "warn" : "good"}
      answer={plan.length ? `To ${list(plan.map(({ org }) => org.short))}.` : "Nowhere, safely."} reason={reason}>
      <div className={styles.controlRow}>
        <Slider label="Meals left over" text={String(meals)} min={30} max={MAX_MEALS} step={10} value={meals} onChange={setMeals} />
        <Slider label="Time now" text={clock(now)} min={EVENING} max={LATE} step={15} value={now}
          onChange={(time) => { setRunning(false); setNow(time); }} />
        <fieldset className={styles.choices}>
          <legend>Food</legend>
          {[["veg", "Vegetarian"], ["nonveg", "Has meat"]].map(([value, label]) => (
            <label key={value}><input type="radio" name="annsetu-diet" value={value} checked={dietary === value} onChange={() => setDietary(value)} />{label}</label>
          ))}
        </fieldset>
      </div>
      <div className={styles.flow}>
        <p className={styles.source}><strong>Wedding dinner</strong>cooked at {clock(PREPARED)}</p>
        <div className={styles.ribbons} aria-hidden="true">
          <svg viewBox={`0 0 100 ${flow.height}`} preserveAspectRatio="none">
            <defs><linearGradient id="annsetu-spare"><stop offset="0" stopColor="currentColor" stopOpacity=".42" /><stop offset=".62" stopColor="currentColor" stopOpacity="0" /></linearGradient></defs>
            {flow.paths.map(({ id, path }) => <path key={id} d={path} />)}
            {flow.spare.height > 0 && <rect width="100" y={flow.spare.y} height={flow.spare.height} fill="url(#annsetu-spare)" />}
          </svg>
        </div>
        <ul aria-label="Shelters">
          {shelters.map((org) => {
            const sent = plan.find(({ id }) => id === org.id);
            const spare = ranked.find(({ id }) => id === org.id);
            const why = excluded.find(({ id }) => id === org.id)?.reasons;
            return (
              <li key={org.id} data-state={sent ? "sent" : spare ? "spare" : "out"}>
                <strong>{org.name}</strong>
                {sent && <span>{sent.meals} meals, there by {clock(sent.arrival)}</span>}
                {!sent && spare && <span>Could take {org.demandMeals}, not needed yet</span>}
                {why && <span><Mark ok={false} />{why[0]}{why.length > 1 && ` (and ${why.length - 1} more)`}</span>}
              </li>
            );
          })}
        </ul>
      </div>
      <div className={styles.buttons}>
        <button type="button" onClick={runNight}>{running ? "Stop the clock" : late ? "Start the night again" : "Let the night go by"}</button>
        <p className={styles.note}>The shelters are made up. The checks and their wording are AnnSetu’s own.</p>
      </div>
    </Panel>
  );
}
