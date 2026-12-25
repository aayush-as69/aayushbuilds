import styles from "./Flow.module.css";

// Arrows drawn properly, and a chance to wrap after each slash.
const tidy = (detail) => detail.replaceAll("->", "→").replaceAll("/", "/\u200b");

// True for a stage whose own words say that someone approves, accepts or signs off.
const needsPerson = /approv|accepts|human|sign-off/i;

export default function Flow({ stages, label }) {
  return (
    <div className={styles.plate}>
      <ol className={styles.flow} aria-label={label}>
        {stages.map(({ stage, detail }, index) => {
          const name = stage.replace(/^\d+\s+/, "");
          const person = needsPerson.test(`${name} ${detail}`);
          return (
            <li key={stage} style={{ "--step": index }} data-person={person}>
              <span className={styles.node} aria-hidden="true">{index + 1}</span>
              <div>
                <h3>{name}</h3>
                <p>{tidy(detail)}</p>
                {person && <p className={styles.person}>a person steps in</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
