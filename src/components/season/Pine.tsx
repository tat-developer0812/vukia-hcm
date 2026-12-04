// Cành thông Noel có quả châu + ngôi sao, SVG nhẹ — chỉ trang trí.
export default function Pine({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  // Lá thông: các vạch ngắn dọc theo cành
  const needles: string[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const x = 220 - t * 210;
    const y = 8 + t * 150 + Math.sin(t * 3) * 10;
    needles.push(`M${x} ${y} l-10 -16 M${x} ${y} l10 -14 M${x} ${y} l-14 6 M${x} ${y} l12 10`);
  }
  const baubles: [number, number, string][] = [
    [176, 56, "#E11D48"], [128, 92, "#FACC15"], [86, 120, "#E11D48"], [40, 148, "#FACC15"], [150, 82, "#F8FAFC"],
  ];
  return (
    <svg
      viewBox="0 0 220 180"
      className={`pointer-events-none select-none ${flip ? "-scale-x-100" : ""} ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M220 6 C170 40 120 80 70 120 S20 165 0 176" fill="none" stroke="#5b3a1e" strokeWidth="4" strokeLinecap="round" />
      <path d={needles.join(" ")} stroke="#15803D" strokeWidth="3.2" strokeLinecap="round" fill="none" />
      <path d={needles.join(" ")} stroke="#22C55E" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.6" />
      {baubles.map(([x, y, c], i) => (
        <g key={i}>
          <line x1={x} y1={y - 16} x2={x} y2={y - 8} stroke="#CBD5E1" strokeWidth="1" />
          <circle cx={x} cy={y} r="8" fill={c} />
          <circle cx={x - 2.5} cy={y - 2.5} r="2.2" fill="#fff" opacity="0.7" />
        </g>
      ))}
      <path
        d="M200 30 l3.5 7 7.7 1.1 -5.6 5.4 1.3 7.7 -6.9 -3.6 -6.9 3.6 1.3 -7.7 -5.6 -5.4 7.7 -1.1z"
        fill="#FACC15"
      />
    </svg>
  );
}
