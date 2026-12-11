import { ArrowRight, ShieldCheck } from "lucide-react";

/*
 * Structured system pipeline and trust-boundary diagram for case studies.
 * Renders clean semantic markup rather than heavy runtime diagram libraries.
 */

export default function CaseStudyDiagram({ architecture }) {
  if (!architecture) return null;

  return (
    <div className="panel p-5 sm:p-6">
      <p className="text-sm leading-relaxed text-mute">
        {architecture.summary}
      </p>

      {architecture.pipeline?.length ? (
        <ol
          aria-label="System data flow"
          className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {architecture.pipeline.map((node, i) => (
            <li
              key={node.stage}
              className="panel-inset relative flex flex-col justify-between p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-accent">
                  {node.stage}
                </span>
                {i < architecture.pipeline.length - 1 ? (
                  <ArrowRight
                    size={13}
                    aria-hidden="true"
                    className="hidden text-mute lg:block"
                  />
                ) : null}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-ink">
                {node.detail}
              </p>
            </li>
          ))}
        </ol>
      ) : null}

      {architecture.boundaries?.length ? (
        <div className="mt-5 border-t border-line-soft pt-4">
          <h3 className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-accent-soft">
            <ShieldCheck size={14} aria-hidden="true" />
            Trust boundaries
          </h3>
          <ul className="mt-3 space-y-2">
            {architecture.boundaries.map((rule) => (
              <li
                key={rule}
                className="flex items-start gap-2.5 text-xs leading-relaxed text-mute sm:text-sm"
              >
                <span className="dot mt-[7px] bg-accent" aria-hidden="true" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
