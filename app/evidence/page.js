import EvidenceCheck from "@/components/evidence/EvidenceCheck";
import { evidence } from "@/data/evidence";
import { projects } from "@/data/projects";

export const metadata = {
  title: "Evidence",
  description: "Every checkable claim on this site, with the line of code or documentation behind it.",
  alternates: { canonical: "/evidence" },
};

const names = Object.fromEntries(projects.map(({ slug, name }) => [slug, name.split(" — ")[0]]));

export default function EvidencePage() {
  return (
    <main id="main" tabIndex={-1} className="shell">
      <header className="page-intro">
        <h1>Evidence</h1>
        <p>Handover only trusts a claim when its quote can be found, word for word, in the source. This page holds me to the same rule. Each claim links to the line behind it, fixed at one version of the file so it can’t quietly change.</p>
      </header>
      <section aria-label="Claims and their sources">
        <EvidenceCheck items={evidence} names={names} />
      </section>
      <section className="home-section split-section" aria-labelledby="limits-heading">
        <h2 id="limits-heading">What you can’t check here</h2>
        <ul className="limits">
          <li>A quote shows what my repositories say. It doesn’t prove the code is right, so every case study links to the full source, and to a live demo where there is one.</li>
          <li>AnnSetu and MaskChat were built by teams of four, and TerraSync with Team BitBenders. The case studies say which part was mine, but a repository can’t show who had which idea.</li>
          <li>Test scores come from questions and messages I wrote or was given for practice. Real clients and callers will be messier.</li>
          <li>You won’t find user numbers or prizes on this site. If I can’t show it, I don’t claim it.</li>
        </ul>
      </section>
    </main>
  );
}
