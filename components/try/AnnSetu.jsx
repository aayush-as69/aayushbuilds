"use client";

import { useState } from "react";
import { cheer, Frame } from "./kit";
import s from "./Try.module.css";

const MEALS = 150, SHELTERS = [{ name: "Asha Home", room: 90 }, { name: "Nav Jeevan", room: 80 }];

export default function AnnSetu() {
  const [first, setFirst] = useState(120);
  const share = [first, MEALS - first], extra = SHELTERS.map(({ room }, i) => Math.max(0, share[i] - room)), full = extra.findIndex((meals) => meals > 0);

  return (
    <Frame
      ask={`A wedding has ${MEALS} meals left over, and two shelters nearby are open. How would you share them out?`}
      tone={full < 0 ? "good" : "bad"}
      say={full < 0 ? "Every meal has a place. AnnSetu now asks both shelters, and sends a volunteer once they say yes." : `${SHELTERS[full].name} only has room for ${SHELTERS[full].room}. ${extra[full]} meals would go to waste.`}
    >
      <div className={s.two}>
        {SHELTERS.map(({ name, room }, i) => (
          <div key={name}>
            <h3>{name}: {share[i]} meals</h3>
            <p>Room for {room}</p>
            <div className={s.bar} data-over={extra[i] > 0 || undefined}><span style={{ width: `${Math.min(100, (share[i] / room) * 100)}%` }} /></div>
          </div>
        ))}
      </div>
      <input type="range" className={s.slide} min="0" max={MEALS} step="5" value={first} aria-label={`Meals for ${SHELTERS[0].name}`} aria-valuetext={`${first} meals`} onChange={(event) => setFirst(Number(event.target.value))} />
      <div className={s.row}><button type="button" className={s.main} onClick={() => { setFirst(90); cheer(true); }}>Let AnnSetu share them out</button></div>
    </Frame>
  );
}
