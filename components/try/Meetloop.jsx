"use client";

import { useState } from "react";
import { cheer, Frame } from "./kit";
import s from "./Try.module.css";

const TASK = { who: "Priya", what: "Send Arjun the prices", when: "Thursday" }, DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export default function Meetloop() {
  const [task, setTask] = useState(null);
  const [posted, setPosted] = useState(false);
  const change = (key) => (event) => setTask({ ...task, [key]: event.target.value });
  return (
    <Frame
      ask="Somebody says this in a meeting. Turn it into a task."
      onReset={task ? () => { setTask(null); setPosted(false); } : undefined}
      tone={posted ? "good" : undefined}
      say={posted ? `Done: ${task.who || "nobody yet"}, by ${task.when}. Nothing is posted until someone approves it.` : task ? "It kept what was said last: Thursday, not Friday. Change anything you like, then approve it." : "Listen to how people really talk."}
    >
      <p className={s.note}>“Priya, can you send Arjun the new prices by {task ? <s>Friday</s> : "Friday"}, no wait, {task ? <mark>Thursday</mark> : "Thursday"}?”</p>
      {!task ? <div className={s.row}><button type="button" className={s.main} onClick={() => { setTask(TASK); cheer(true); }}>Make it a task</button></div> : (
        <div className={s.fields}>
          <label>Who <input value={task.who} disabled={posted} onChange={change("who")} /></label>
          <label>What <input value={task.what} disabled={posted} onChange={change("what")} /></label>
          <label>When <select value={task.when} disabled={posted} onChange={change("when")}>{DAYS.map((day) => <option key={day}>{day}</option>)}</select></label>
          {!posted && <div className={s.row}><button type="button" className={s.main} onClick={() => { setPosted(true); cheer(true); }}>Approve</button></div>}
        </div>
      )}
    </Frame>
  );
}
