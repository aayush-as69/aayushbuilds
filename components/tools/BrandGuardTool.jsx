"use client";

import { useId, useState } from "react";
import Panel from "./Panel";
import { checkContrast, reviewCopy, RULES } from "@/lib/rules/brandguard";
import styles from "./tools.module.css";

const START = "Dude, try our cheap blend. Best coffee in town!";
const BACKGROUND = "#3B2314";
const colours = [["Copper", "#B87333"], ["Crema", "#F4E9D8"]];
// The invisible joiners stop a rule code from breaking across two lines at its hyphen.
const list = (codes) => codes.join(", ").replace(/, ([^,]*)$/, " and $1").replace(/-/g, "\u2060-\u2060");

function Rule({ code }) {
  return <details><summary>Rule {code}</summary><p>{RULES[code]}</p></details>;
}

export default function BrandGuardTool() {
  const [copy, setCopy] = useState(START);
  const [colour, setColour] = useState(colours[0][1]);
  const id = useId();
  const findings = reviewCopy(copy);
  const contrast = checkContrast(colour, BACKGROUND);
  const broken = [...new Set(findings.map(({ rule }) => rule))].sort();
  if (!contrast.passes) broken.push("G-06");
  const fix = ({ start, end, fix: replacement }) => setCopy(copy.slice(0, start) + replacement + copy.slice(end));

  return (
    <Panel label="Try BrandGuard’s copy and contrast checks" tone={broken.length ? "stop" : "good"}
      answer={broken.length ? `${list(broken)}.` : "None that it can find."}
      reason={broken.length
        ? "Every finding names a rule in the brand’s own guidelines. Fix them one at a time below."
        : "A second person still has to approve it. BrandGuard won’t let the author do that."}>
      <div className={styles.split}>
        <div className={styles.controls}>
          <div className={styles.advert} style={{ background: BACKGROUND, color: colour }} aria-hidden="true">
            <span style={{ color: colours[1][1] }}>Brewline Coffee</span><p>{copy}</p>
          </div>
          <div className={styles.field}>
            <label htmlFor={id}>Advert copy</label>
            <textarea id={id} rows={2} maxLength={240} value={copy} onChange={(event) => setCopy(event.target.value)} />
          </div>
          <fieldset className={styles.choices}>
            <legend>Text colour</legend>
            {colours.map(([name, hex]) => (
              <label key={hex}><input type="radio" name="brandguard-colour" value={hex} checked={colour === hex} onChange={() => setColour(hex)} />
                <span className={styles.swatch} style={{ background: hex }} aria-hidden="true" />{name}</label>
            ))}
          </fieldset>
        </div>
        <ul className={styles.findings} aria-label="Findings">
          {findings.map((finding) => (
            <li key={`${finding.rule}-${finding.start}`}>
              <p><strong>{finding.rule}</strong> {finding.issue}</p>
              <div>
                {finding.fix ? <button type="button" onClick={() => fix(finding)}>Change to “{finding.fix}”</button> : <span>Needs a person to reword it.</span>}
                <Rule code={finding.rule} />
              </div>
            </li>
          ))}
          {!contrast.passes && (
            <li>
              <p><strong>G-06</strong> The text has {contrast.ratio.toFixed(2)}:1 contrast; the guideline asks for 4.5:1.</p>
              <div>
                <button type="button" onClick={() => setColour(colours[1][1])}>Change to Crema</button>
                <Rule code="G-06" />
              </div>
            </li>
          )}
          {!broken.length && <li data-clear>No findings. Text contrast is {contrast.ratio.toFixed(1)}:1.</li>}
        </ul>
      </div>
      <p className={styles.note}>Brewline Coffee is the fictional brand from BrandGuard’s demo.</p>
    </Panel>
  );
}
