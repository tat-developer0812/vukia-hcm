// Cành hoa mai (vàng) / hoa đào (hồng) bằng SVG nhẹ, chỉ để trang trí — aria-hidden, không bắt sự kiện chuột.
export default function Blossom({
  kind = "mai",
  className = "",
  flip = false,
}: {
  kind?: "mai" | "dao";
  className?: string;
  flip?: boolean;
}) {
  const petal = kind === "mai" ? "#FFD24D" : "#F9A8C9";
  const center = kind === "mai" ? "#C2410C" : "#BE185D";
  const flowers: [number, number, number][] = [
    [150, 40, 1], [118, 70, 0.8], [176, 92, 0.9], [86, 104, 0.7], [138, 128, 0.75], [52, 140, 0.6], [196, 150, 0.65],
  ];
  return (
    <svg
      viewBox="0 0 220 180"
      className={`pointer-events-none select-none ${flip ? "-scale-x-100" : ""} ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" stroke="#5b3a1e" strokeLinecap="round">
        <path d="M220 6 C170 30 120 60 70 110 S10 170 0 178" strokeWidth="5" />
        <path d="M150 42 C160 70 170 90 178 94" strokeWidth="3" />
        <path d="M110 74 C120 100 130 118 138 128" strokeWidth="3" />
        <path d="M70 110 C80 120 120 140 196 152" strokeWidth="2.5" />
      </g>
      {flowers.map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          {[0, 72, 144, 216, 288].map((r) => (
            <ellipse key={r} cx="0" cy="-9" rx="6.5" ry="9" fill={petal} transform={`rotate(${r})`} />
          ))}
          <circle r="3.5" fill={center} />
        </g>
      ))}
    </svg>
  );
}
