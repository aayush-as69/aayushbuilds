"use client";

import { useState } from "react";
import { cheer, Frame } from "./kit";
import s from "./Try.module.css";

// Whatever has a question isn't clear enough to build from.
const MESSAGE = [
  "We need a ", { text: "modern", question: "Which two websites do you like the look of?" }, " website for our bakery ", { text: "soon", question: "Which day do you need it by?" },
  ". It should take ", { text: "online payments" }, ", be in ", { text: "Hindi and English" }, " and have ", { text: "a few pages", question: "Which pages should it have?" }, ".",
];
const UNCLEAR = MESSAGE.filter((part) => part.question).length;

export default function BriefReady() {
  const [pressed, setPressed] = useState([]);
  const latest = MESSAGE.find((part) => part.text && part.text === pressed.at(-1)), found = MESSAGE.filter((part) => part.question && pressed.includes(part.text));
  const done = found.length === UNCLEAR;

  return (
    <Frame
      ask="A client sends this message. Tap the parts you couldn’t start building from."
      onReset={pressed.length ? () => setPressed([]) : undefined}
      tone={latest ? (latest.question ? "good" : "bad") : undefined}
      say={done ? "That’s all three. BriefReady writes these questions for you, and never fills in the answers itself." : !latest ? `${UNCLEAR} parts aren’t clear yet.`
        : latest.question ? `“${latest.text}” can mean anything. ${UNCLEAR - found.length} more to find.` : `“${latest.text}” is clear. It goes into the brief in the client’s own words.`}
    >
      <p className={s.note}>
        {MESSAGE.map((part) => (part.text ? (
          <button key={part.text} type="button" className={s.word} aria-pressed={pressed.includes(part.text)} data-mark={pressed.includes(part.text) ? (part.question ? "bad" : "good") : undefined}
            onClick={() => { setPressed([...pressed.filter((text) => text !== part.text), part.text]); cheer(Boolean(part.question)); }}>{part.text}</button>
        ) : part))}
      </p>
      {found.length > 0 && <ul className={s.lines}>{found.map(({ text, question }) => <li key={text}><b>To ask the client</b>{question}</li>)}</ul>}
    </Frame>
  );
}
