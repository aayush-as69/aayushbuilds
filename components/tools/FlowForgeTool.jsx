"use client";

import { useState } from "react";
import Panel, { Mark, Slider } from "./Panel";
import { decide, inr, LIMITS } from "@/lib/rules/flowforge";
import styles from "./tools.module.css";

const BUDGET = 400_000;
const [MIN, MAX] = [10_000, 1_000_000];

// The slider runs on a log scale so the three zones come out about the same width.
const toPosition = (amount) => (Math.log(amount / MIN) / Math.log(MAX / MIN)) * 100;
function toAmount(position) {
  const amount = MIN * (MAX / MIN) ** (position / 100);
  const step = amount < 99_000 ? 1_000 : 10_000;
  return Math.round(amount / step) * step;
}

const answers = {
  1: ["Nobody had to.", "Level 1. It passed every check, so FlowForge placed the order itself and logged why."],
  2: ["An approver, after a review.", "Level 2. FlowForge paused the order until a person had looked at it."],
  3: ["made that call.", "Level 3. Too much is at stake for software, so a named person had the final say."],
};

export default function FlowForgeTool() {
  const [position, setPosition] = useState(31);
  const [priceDelta, setPriceDelta] = useState(4);
  const [vendorApproved, setVendorApproved] = useState(true);
  const amount = toAmount(position);
  const { level, role, trace } = decide({ amount, budget: BUDGET, vendorApproved, priceDelta });
  const [answer, reason] = answers[level];

  return (
    <Panel label="Try FlowForge’s approval rule" tone={["good", "warn", "stop"][level - 1]}
      answer={level === 3 ? `${role === "admin" ? "An admin" : "A manager"} ${answer}` : answer} reason={reason}>
      <div className={styles.split}>
        <div className={styles.controls}>
          <Slider label="Order value" text={inr(amount)} min={0} max={100} value={position} onChange={setPosition}>
            <span className={styles.zones} aria-hidden="true"
              style={{ "--a": `${toPosition(LIMITS.auto)}%`, "--b": `${toPosition(LIMITS.human)}%` }}>
              <span data-on={level === 1}>automatic</span><span data-on={level === 2}>reviewed</span><span data-on={level === 3}>a person decides</span>
            </span>
          </Slider>
          <Slider label="Price compared with past orders" text={priceDelta ? `${priceDelta}% higher` : "the same"}
            min={0} max={40} value={priceDelta} onChange={setPriceDelta} />
          <label className={styles.check}>
            <input type="checkbox" checked={vendorApproved} onChange={(event) => setVendorApproved(event.target.checked)} />
            The vendor is on the approved list
          </label>
        </div>
        <ul className={styles.trace} aria-label="Checks FlowForge ran">
          {trace.map(({ rule, matched, detail, level: raised }) => (
            <li key={rule} data-flagged={matched}>
              <Mark ok={!matched} />
              <span>{detail}{matched && <strong> Raised to level {raised}.</strong>}</span>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}
