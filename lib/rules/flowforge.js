// The part of FlowForge's decision engine that looks at a single order, with the same limits
// and messages. Source: FlowForge/backend/app/decisions/engine.py
export const LIMITS = { auto: 50_000, human: 250_000, anomalyPct: 15 };

export const inr = (amount) => `₹${new Intl.NumberFormat("en-IN").format(Math.round(amount))}`;

export function decide({ amount, budget, vendorApproved, priceDelta }) {
  const highValue = amount >= LIMITS.human;
  const overBudget = amount > budget;
  const beyondAuto = amount > LIMITS.auto;
  const anomaly = priceDelta > LIMITS.anomalyPct;
  const value = `Order value ${inr(amount)}`;

  const trace = [
    ["human_decision_limit", highValue, 3, highValue
      ? `${value} ≥ ${inr(LIMITS.human)} high-impact threshold`
      : `${value} below high-impact threshold ${inr(LIMITS.human)}`],
    ["vendor_approved", !vendorApproved, 3, vendorApproved
      ? "Selected vendor is approved"
      : "Selected vendor is not on the approved list"],
    ["within_budget", overBudget, 3, overBudget
      ? `${value} exceeds approved budget ${inr(budget)}`
      : `${value} within approved budget ${inr(budget)}`],
    ["auto_execute_limit", beyondAuto, 2, beyondAuto
      ? `${value} exceeds the autonomous limit of ${inr(LIMITS.auto)}`
      : `${value} within the autonomous limit of ${inr(LIMITS.auto)}`],
    ["price_anomaly", anomaly, 2, anomaly
      ? `Unit price is ${priceDelta}% above historical average (threshold ${LIMITS.anomalyPct}%)`
      : "No unaccepted price anomaly"],
  ].map(([rule, matched, raisesTo, detail]) => ({ rule, matched, detail, level: matched ? raisesTo : 1 }));

  const level = Math.max(...trace.map((step) => step.level));
  const role = { 1: null, 2: "approver", 3: amount >= LIMITS.human * 2 ? "admin" : "manager" }[level];
  return { level, role, trace };
}
