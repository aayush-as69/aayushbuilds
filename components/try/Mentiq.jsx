"use client";

import { useState } from "react";
import { cheer, Choices, Frame } from "./kit";
import s from "./Try.module.css";

const RIGHT = "Both together";
const NEXT = {
  "The heavy one": ["An easier one comes next", "What pulls both balls down, and does it make the heavy one faster?"],
  "The light one": ["An easier one comes next", "If you drop a stone and a coin from your hand, which one lands first?"],
  [RIGHT]: ["A harder one comes next", "How long does it take them to fall 20 metres?"],
};

export default function Mentiq() {
  const [answer, setAnswer] = useState(null);
  return (
    <Frame
      ask="A light ball and a heavy ball fall from the same tower. There is no air. Which one lands first?"
      onReset={answer ? () => setAnswer(null) : undefined}
      tone={answer ? (answer === RIGHT ? "good" : "bad") : undefined}
      say={!answer ? "Mentiq picks the next question from your answer." : answer === RIGHT ? "Right. Without air, everything falls equally fast."
        : "They land together. Lots of people mix this up, so Mentiq asks again later, and only crosses it off once you get it right."}
    >
      <Choices options={Object.keys(NEXT)} chosen={answer} right={answer ? RIGHT : undefined} disabled={Boolean(answer)} onChoose={(option) => { if (answer) return; setAnswer(option); cheer(option === RIGHT); }} />
      {answer && <ul className={s.lines}><li><b>{NEXT[answer][0]}</b>{NEXT[answer][1]}</li></ul>}
    </Frame>
  );
}
