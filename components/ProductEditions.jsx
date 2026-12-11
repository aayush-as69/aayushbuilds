"use client";

import EditionSculpture from "./EditionSculpture";
import { useRef, useState } from "react";
import Link from "next/link";
import styles from "./ProductEditions.module.css";

export default function ProductEditions({ products }) {
  const [active, select] = useState(0);
  const stage = useRef(null);
  const current = products[active];

  return (
    <div className={styles.studio}>
      <div ref={stage} className={styles.stage} aria-hidden="true">
        {products.map((product, index) => (
          <div key={product.slug} className={styles.book} data-cover={product.slug}
            style={{ "--depth": (index - active + products.length) % products.length }}>
            <div className={styles.spine} />
            <div className={styles.pages} />
            <div className={styles.cover}>
              <small>AAYUSH SINGH</small>
              <div className={styles.mark} style={{ position: "relative" }}>
                <i /><i /><i />
                {active === index && <EditionSculpture slug={product.slug} stage={stage} />}
              </div>
              <b>{product.name}</b>
              <small>{product.category}</small>
            </div>
          </div>
        ))}
      </div>
      <div className={styles.controls} role="group" aria-label="Choose a project edition">
        {products.map(({ name, slug }, i) => (
          <button key={slug} type="button" aria-pressed={active === i} onClick={() => select(i)}>{name}</button>
        ))}
      </div>
      <Link className={styles.read} href={`/projects/${current.slug}`}>Read the {current.name} case study →</Link>
    </div>
  );
}
