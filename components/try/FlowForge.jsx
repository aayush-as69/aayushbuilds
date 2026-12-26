"use client";

import { useState } from "react";
import { cheer, Frame } from "./kit";
import s from "./Try.module.css";

const ORDERS = 8, PRICE = 300, BUDGET = 1000;
const rupees = (amount) => `₹${amount.toLocaleString("en-IN")}`;

export default function FlowForge() {
  const [aside, setAside] = useState(true);
  const [sent, setSent] = useState(null); // was the money set aside when the orders were sent?
  const through = sent === null ? 0 : sent ? Math.floor(BUDGET / PRICE) : ORDERS, spent = through * PRICE, over = spent > BUDGET;

  return (
    <Frame
      ask={`Eight people order something for ${rupees(PRICE)} at the same moment. The budget is ${rupees(BUDGET)}. What happens?`}
      onReset={sent === null ? undefined : () => setSent(null)}
      tone={sent === null ? undefined : over ? "bad" : "good"}
      say={sent === null ? "Send them, then try again without setting the money aside." : over
        ? `Each order looked at the budget before the others had paid, so all eight went through. That is ${rupees(spent - BUDGET)} too much.`
        : "FlowForge sets the money aside for one order at a time. Three fit. The other five wait for a manager, and nothing is bought."}
    >
      <ul className={s.orders}>
        {Array.from({ length: ORDERS }, (_, i) => (
          <li key={i} style={{ "--i": i }} data-state={sent === null ? undefined : i < through ? "yes" : "no"}><span>{rupees(PRICE)}<small>{sent === null ? "ready" : i < through ? "approved" : "waits"}</small></span></li>
        ))}
      </ul>
      <div>
        <div className={s.bar} data-over={over || undefined}><span style={{ width: `${Math.min(100, (spent / BUDGET) * 100)}%` }} /></div>
        <p>{rupees(spent)} of {rupees(BUDGET)} spent</p>
      </div>
      <div className={s.row}>
        <button type="button" className={s.main} onClick={() => { setSent(aside); cheer(aside); }}>Send all eight at once</button>
        <label className={s.check}><input type="checkbox" checked={aside} onChange={(event) => { setAside(event.target.checked); setSent(null); }} /> Set the money aside first</label>
      </div>
    </Frame>
  );
}
