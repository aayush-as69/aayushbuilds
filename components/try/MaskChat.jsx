"use client";

import { useState } from "react";
import { Choices, Frame } from "./kit";
import s from "./Try.module.css";

const TALK = [["student", "I failed two subjects and I’m scared to tell anyone."], ["mentor", "So did I, in second year. Let’s make a plan for the retake."]];
const EYES = {
  Student: { student: "You", mentor: "Silver Oak, approved mentor", say: "The student only sees a made-up name. There’s a real senior behind it, because every mentor is checked first." },
  Mentor: { student: "Quiet Falcon", mentor: "You", say: "The mentor sees a made-up name too. It stays the same, so they can pick up where they stopped." },
  Moderator: { say: "A moderator doesn’t see the chat at all, unless one of them reports it. Every look inside is written down." },
};

export default function MaskChat() {
  const [who, setWho] = useState("Student");
  const eyes = EYES[who];
  return (
    <Frame ask="A student asks a senior for help. Look at the same chat through three pairs of eyes." say={eyes.say}>
      <Choices options={Object.keys(EYES)} chosen={who} onChoose={setWho} />
      <ul className={s.lines}>
        {eyes.student ? TALK.map(([from, text]) => <li key={from} data-side={eyes[from] === "You" ? "right" : undefined}><b>{eyes[from]}</b>{text}</li>) : <li><b>Reported chats</b>None</li>}
      </ul>
    </Frame>
  );
}
