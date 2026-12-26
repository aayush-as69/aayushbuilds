import { useEffect, useRef } from "react";
import { play } from "@/lib/sound";
import s from "./Try.module.css";

// The frame that every one of these little examples sits in: a question, something to press, and what came of it.
export function Frame({ ask, children, say, tone, onReset }) {
  const frame = useRef(null), pressed = useRef(false);
  // Some buttons are gone once they have been pressed. Whoever uses the keyboard then goes on from the top of the frame.
  useEffect(() => {
    if (pressed.current && document.activeElement === document.body) frame.current.focus({ preventScroll: true });
    pressed.current = false;
  });

  return (
    <div className={s.frame} ref={frame} tabIndex={-1} onClick={() => { pressed.current = true; }}>
      <p className={s.ask}>{ask}</p>
      <div className={s.area}>{children}</div>
      <div className={s.end}>
        <p className={s.say} role="status" data-tone={tone}>{say}</p>
        {onReset && <button type="button" className="text-link" onClick={onReset}>Start again</button>}
      </div>
    </div>
  );
}

// A row of choices. `chosen` is the one that was pressed, and `right` marks the right one once there is an answer.
export function Choices({ options, chosen, right, onChoose, disabled = false }) {
  return (
    <div className={s.choices}>
      {options.map((option) => (
        <button key={option} type="button" className={s.pick} aria-pressed={chosen === option} disabled={disabled && chosen !== option}
          data-mark={right === undefined ? undefined : option === right ? "good" : option === chosen ? "bad" : undefined} onClick={() => onChoose(option)}>{option}</button>
      ))}
    </div>
  );
}

export const cheer = (good) => play(good ? "bell" : "thud");
