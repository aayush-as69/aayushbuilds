// A small gear, for the way to the page behind the card table.
const TEETH = 10;
const edge = Array.from({ length: TEETH * 4 }, (_, i) => {
  const angle = ((Math.floor(i / 4) + [-0.34, -0.2, 0.2, 0.34][i % 4]) / TEETH) * 2 * Math.PI;
  const reach = i % 4 === 1 || i % 4 === 2 ? 11 : 8.4;
  return [Math.sin(angle), -Math.cos(angle)].map((side) => (12 + side * reach).toFixed(2)).join(" ");
}).join(" ");

export default function Gear() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
      <polygon points={edge} />
      <circle cx="12" cy="12" r="3.4" />
    </svg>
  );
}
