import Arrow from "@/components/Arrow";
import Seal from "@/components/Seal";
import styles from "./Timeline.module.css";

// A line of brass with a pin for everything that happened, month by month, and a medal where there was one.
export default function Timeline({ items }) {
  const months = [...new Set(items.map(({ month }) => month))];
  return (
    <div className={styles.line}>
      {months.map((month) => (
        <section key={month} aria-label={month}>
          <h3>{month}</h3>
          <ol>
            {items.filter((item) => item.month === month).map(({ name, event, note, link, rank, final }) => (
              <li key={name} data-medal={rank || final ? "" : undefined}>
                {(rank || final) && <Seal number={rank} />}
                <div>
                  <a className="text-link" href={link}>{name} <Arrow direction={link.startsWith("/") ? "right" : "diagonal"} /></a>
                  <p>{event}<span>{note}</span></p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
