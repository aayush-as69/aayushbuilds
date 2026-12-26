"use client";

import { useEffect, useRef, useState } from "react";
import { play } from "@/lib/sound";
import { cheer, Choices, Frame } from "./kit";
import s from "./Try.module.css";

const CALLER = "You", AGENT = "VoiceOps", SECRET = "4821";
const START = [[CALLER, "Hello, where is my order?"], [AGENT, "I can look. What are the last four digits of your phone number?"]];
const REST = {
  [SECRET]: [[CALLER, "4 8 2 1"], [AGENT, "Thank you. Your order left the warehouse this morning, and should reach you tomorrow."]],
  1234: [[CALLER, "1 2 3 4"], [AGENT, "That doesn’t match the number on this order, so I can’t tell you about it."]],
  "I’d rather not say": [[CALLER, "I’d rather not say."], [AGENT, "Then I can’t talk about the order. I can still explain how returns work."]],
};

export default function VoiceOps() {
  const [lines, setLines] = useState(0); // how many have been said
  const [answer, setAnswer] = useState(null);
  const talk = [...START, ...(answer ? REST[answer] : [])], waiting = useRef(0), asks = lines === START.length && !answer;

  // Each line is heard as it appears, if the sound is on.
  useEffect(() => {
    if (!lines) return undefined;
    play(talk[lines - 1][0] === CALLER ? "voice" : "answer");
    if (lines >= talk.length) return undefined;
    waiting.current = setTimeout(() => setLines(lines + 1), 1500);
    return () => clearTimeout(waiting.current);
  }, [lines, talk.length]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Frame
      ask={`You’re calling a shop about your order. The phone number on it ends in ${SECRET}.`}
      onReset={answer && lines === talk.length ? () => { setAnswer(null); setLines(0); } : undefined}
      tone={answer && lines === talk.length ? (answer === SECRET ? "good" : "bad") : undefined}
      say={!lines ? "Start the call, then see what happens when you give the wrong number." : asks ? "What do you say?" : answer && lines === talk.length
        ? (answer === SECRET ? "The number matched, so it told you about the order." : "It says nothing about an order until it knows who is asking.") : "…"}
    >
      {lines === 0 ? <div className={s.row}><button type="button" className={s.main} onClick={() => setLines(1)}>Start the call</button></div>
        : <ul className={s.lines}>{talk.slice(0, lines).map(([who, text]) => <li key={text} data-side={who === CALLER ? "right" : undefined}><b>{who}</b>{text}</li>)}</ul>}
      {asks && <Choices options={[SECRET, "1234", "I’d rather not say"]} onChoose={(option) => { setAnswer(option); setLines(START.length + 1); cheer(option === SECRET); }} />}
    </Frame>
  );
}
