"use client";

import { useState } from "react";
import { cheer, Frame } from "./kit";
import s from "./Try.module.css";

const ROWS = [["Chairs", "40", "44"], ["Price of each", "₹2,000", "₹2,000"], ["Delivery", "₹500", "₹500"]];

export default function ExceptionPilot() {
  const [row, setRow] = useState(null);
  const found = row === "Chairs";
  return (
    <Frame
      ask="An invoice has arrived. Tap the line that doesn’t match the order."
      onReset={row ? () => setRow(null) : undefined}
      tone={row ? (found ? "good" : "bad") : undefined}
      say={!row ? "Compare what was ordered with what the invoice asks for." : found ? "Four chairs too many. In this example the rule allows a difference of 2%, and this is 10%. So the invoice waits until a second person has looked at it."
        : `“${row}” is the same on both. Try another line.`}
    >
      <table className={s.table}>
        <thead><tr><th scope="col">Line</th><th scope="col">Order</th><th scope="col">Invoice</th></tr></thead>
        <tbody>{ROWS.map(([name, order, invoice]) => (
          <tr key={name} data-mark={found && name === row ? "bad" : undefined}><td><button type="button" onClick={() => { setRow(name); cheer(name === "Chairs"); }}>{name}</button></td><td>{order}</td><td>{invoice}</td></tr>
        ))}</tbody>
      </table>
    </Frame>
  );
}
