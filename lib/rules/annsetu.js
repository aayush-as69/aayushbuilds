// AnnSetu's matching rules for one hot-held donation, with road distances given instead of
// coordinates. Source: AnnSetu/src/lib/engine/matching.js, policy.js and geo.js
export const POLICY = {
  maxHoursSincePrep: 4,
  maxRadiusKm: 20,
  dispatchBufferMinutes: 15,
  handlingMinutes: 10,
  speedKmh: 22,
  weights: { demandFit: 0.3, distance: 0.22, timeMargin: 0.18, reliability: 0.15, capacityFit: 0.1, need: 0.05 },
};

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const round = (x, places) => Math.round(x * 10 ** places) / 10 ** places;
const toMinutes = (hhmm) => hhmm.split(":").reduce((hours, minutes) => hours * 60 + Number(minutes), 0);

function isOpenAt(from, to, minute) {
  const [t, a, b] = [((minute % 1440) + 1440) % 1440, toMinutes(from), toMinutes(to)];
  if (a === b) return true;
  return a < b ? t >= a && t <= b : t >= a || t <= b;
}

function accepts(diet, accepted) {
  return diet === "mixed" ? accepted.includes("veg") && accepted.includes("nonveg") : accepted.includes(diet);
}

// Times are minutes after midnight on the day the food was cooked.
export function evaluateRecipient(donation, org) {
  const eta = Math.max(3, Math.round((org.distanceKm / POLICY.speedKmh) * 60));
  const arrival = donation.now + POLICY.dispatchBufferMinutes + eta + POLICY.handlingMinutes;
  const hours = (arrival - donation.preparedAt) / 60;
  const reasons = [];

  if (org.demandMeals <= 0) reasons.push("No outstanding demand declared");
  if (org.capacityRemaining <= 0) reasons.push("No remaining receiving capacity");
  if (!accepts(donation.dietary, org.dietaryAccepts))
    reasons.push(`Dietary mismatch: donation is '${donation.dietary}', recipient accepts ${org.dietaryAccepts.join("/")}`);
  if (org.distanceKm > POLICY.maxRadiusKm)
    reasons.push(`Too far: ${org.distanceKm} km exceeds ${POLICY.maxRadiusKm} km service radius`);
  if (arrival > donation.useBy) reasons.push("Estimated arrival would be after the declared last time of consumption");
  if (hours > POLICY.maxHoursSincePrep)
    reasons.push(`Food would be ${round(hours, 1)} h from preparation on arrival, above the ${POLICY.maxHoursSincePrep} h acceptance limit`);
  if (!isOpenAt(org.openFrom, org.openTo, arrival))
    reasons.push(`Recipient is closed at estimated arrival (hours ${org.openFrom}-${org.openTo} IST)`);

  return { eta, arrival, reasons };
}

export function planRescue(donation, orgs) {
  const checked = orgs.map((org) => ({ org, ...evaluateRecipient(donation, org) }));
  const eligible = checked.filter(({ reasons }) => !reasons.length);
  const maxDemand = Math.max(1, ...eligible.map(({ org }) => org.demandMeals));

  const ranked = eligible
    .map(({ org, eta, arrival }) => {
      const quantity = Math.min(donation.meals, org.demandMeals, org.capacityRemaining);
      const parts = {
        demandFit: clamp01(quantity / donation.meals),
        distance: clamp01(1 - org.distanceKm / POLICY.maxRadiusKm),
        timeMargin: clamp01((donation.useBy - arrival) / 180),
        reliability: clamp01(org.reliability),
        capacityFit: clamp01(org.capacityRemaining / Math.max(1, quantity)),
        need: clamp01(org.demandMeals / maxDemand),
      };
      const score = Object.entries(POLICY.weights).reduce((sum, [key, weight]) => sum + weight * parts[key], 0);
      return { id: org.id, org, eta, arrival, score: round(score, 3) };
    })
    .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1));

  let remaining = donation.meals;
  const plan = [];
  for (const match of ranked) {
    const meals = Math.min(remaining, match.org.demandMeals, match.org.capacityRemaining);
    if (meals <= 0) break;
    plan.push({ ...match, meals });
    remaining -= meals;
  }
  const excluded = checked.filter(({ reasons }) => reasons.length).map(({ org, reasons }) => ({ id: org.id, org, reasons }));
  return { plan, ranked, excluded, unallocated: remaining };
}
