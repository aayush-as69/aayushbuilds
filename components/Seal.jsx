// A brass seal, toothed like the card table, with a number on it or a star.
const TEETH = 40;
const edge = Array.from({ length: TEETH * 4 }, (_, i) => {
  const angle = ((Math.floor(i / 4) + [-0.3, -0.21, 0.21, 0.3][i % 4]) / TEETH) * 2 * Math.PI;
  const reach = i % 4 === 1 || i % 4 === 2 ? 49 : 44.5;
  return [Math.sin(angle), -Math.cos(angle)].map((side) => (50 + side * reach).toFixed(2)).join(" ");
}).join(" ");

export default function Seal({ number, className }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <polygon points={edge} fill="#c8a667" />
      <circle cx="50" cy="50" r="41" fill="#0e2f26" stroke="#0b1f19" strokeWidth="1.6" />
      <circle cx="50" cy="50" r="36.5" fill="none" stroke="#b49154" />
      <path d="M50 15.5l1.7 5.8 5.8 1.7-5.8 1.7-1.7 5.8-1.7-5.8-5.8-1.7 5.8-1.7z" fill="#e3c27e" transform={number ? undefined : "translate(-117.3 -26.9) scale(3.345)"} />
      {number && <text x="50" y="66" textAnchor="middle" fontFamily="var(--card-font)" fontSize="48" fill="#f3dbab">{number}</text>}
    </svg>
  );
}
