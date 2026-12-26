import Link from "next/link";
import Arrow from "@/components/Arrow";
import Machinery from "@/components/Machinery";
import { numeral } from "@/data/cards";
import { drawing, pieces } from "@/data/machinery";
import { projects } from "@/data/projects";
import { profile } from "@/data/site";
import { buildPieces, compose, pins, triangles } from "@/lib/clockwork/apart";
import { pageMetadata } from "@/lib/metadata";
import styles from "./page.module.css";

export const metadata = pageMetadata({
  title: "Behind the machinery",
  description: "The card table on my homepage, taken apart: its cards, its gears and how your browser draws it.",
  path: "/machinery",
});

const cards = projects.map(({ slug, name }, index) => ({ slug, name, numeral: numeral(index + 1) }));
const count = triangles(compose(buildPieces().groups, { width: 1, height: 1, pixels: 1, turn: 0, apart: 1, faces: [] }).solid).toLocaleString("en-IN");

export default function MachineryPage() {
  return (
    <main id="main" tabIndex={-1}>
      <div className="workshop">
        <Machinery cards={cards} name={profile.name} pieces={pieces} places={pins(1)} triangles={count}>
          <h1>Behind the machinery</h1>
          <p>The card table on my homepage isn’t a photo or a film. It’s a machine, and your browser draws it while you watch.</p>
        </Machinery>
      </div>

      <div className="shell">
        <section className="section" aria-labelledby="pieces-heading">
          <h2 id="pieces-heading">What it’s made of</h2>
          <ol className={styles.pieces}>
            {pieces.map(({ key, name, text }, index) => (
              <li key={key} id={key} tabIndex={-1}>
                <span className={styles.number} aria-hidden="true">{numeral(index + 1)}</span>
                <h3>{name}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="section" aria-labelledby="drawing-heading">
          <h2 id="drawing-heading">How it’s drawn</h2>
          <div className={styles.drawing}>
            {drawing.map(({ title, text }) => <div key={title}><h3>{title}</h3><p>{text(count)}</p></div>)}
          </div>
          <div className={`actions ${styles.actions}`}>
            <Link className="button" href="/">Back to the table <Arrow direction="right" /></Link>
            <Link className="text-link" href="/?edition=winter">See it in a snow globe <Arrow direction="right" /></Link>
          </div>
        </section>
      </div>
    </main>
  );
}
