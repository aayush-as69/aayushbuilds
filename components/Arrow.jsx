const shapes = {
  diagonal: "M3.5 12.5 12.5 3.5M5.5 3.5h7v7",
  down: "M8 2.5v10M3.5 8l4.5 4.5L12.5 8",
  left: "M13.5 8h-10M8 3.5 3.5 8 8 12.5",
  right: "M2.5 8h10M8 3.5l4.5 4.5L8 12.5",
};

export default function Arrow({ direction = "diagonal" }) {
  return (
    <svg className="arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d={shapes[direction]} />
    </svg>
  );
}
