import Reveal from "./Reveal";

export default function SectionHeader({
  index,
  eyebrow,
  title,
  description,
  className = "mb-10 max-w-2xl sm:mb-12",
}) {
  return (
    <Reveal className={className}>
      <p className="eyebrow">
        <span className="text-accent">{index}</span>
        <span className="mx-2 text-line" aria-hidden="true">
          /
        </span>
        {eyebrow}
      </p>
      <h2 className="mt-3 text-2xl font-semibold sm:text-3xl lg:text-4xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-3.5 text-base leading-relaxed text-mute">
          {description}
        </p>
      ) : null}
    </Reveal>
  );
}
