import Link from "next/link";
import Arrow from "@/components/Arrow";
import Engraving from "@/components/Engraving";
import AnnSetuTool from "@/components/tools/AnnSetuTool";
import BrandGuardTool from "@/components/tools/BrandGuardTool";
import BriefReadyTool from "@/components/tools/BriefReadyTool";
import FlowForgeTool from "@/components/tools/FlowForgeTool";
import HandoverTool from "@/components/tools/HandoverTool";
import { projects } from "@/data/projects";
import { questions } from "@/data/questions";
import styles from "./Questions.module.css";

export const tools = {
  flowforge: FlowForgeTool,
  annsetu: AnnSetuTool,
  handover: HandoverTool,
  briefready: BriefReadyTool,
  brandguard: BrandGuardTool,
};

export default function Questions() {
  return questions.map(({ slug, question, about, ruleUrl }) => {
    const { name, liveDemo } = projects.find((project) => project.slug === slug);
    const Tool = tools[slug];
    return (
      <article key={slug} id={slug} className={styles.row} aria-labelledby={`${slug}-question`}>
        <h3 id={`${slug}-question`} className={styles.question}>{question}</h3>
        <div className={styles.side}>
          <div className={styles.card} aria-hidden="true"><Engraving slug={slug} name={name} /></div>
          <div>
            <p className={styles.about}>{about}</p>
            <ul className="link-list" aria-label={`${name} links`}>
              <li><Link href={`/projects/${slug}`} aria-label={`${name} case study`}>Case study <Arrow direction="right" /></Link></li>
              <li><a href={liveDemo} aria-label={`${name} live demo`}>Live demo <Arrow /></a></li>
              <li><a href={ruleUrl} aria-label={`The original ${name} rule on GitHub`}>The original rule <Arrow /></a></li>
            </ul>
          </div>
        </div>
        <div className={styles.tool}><Tool /></div>
      </article>
    );
  });
}
