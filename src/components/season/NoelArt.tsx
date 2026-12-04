// Hình trang trí Noel bằng SVG nội tuyến (không tải ảnh, vài KB).
// - Chỉ để trang trí: aria-hidden, không bắt sự kiện chuột.
// - Hiệu ứng chỉ dùng transform/opacity (GPU), tắt khi người dùng bật "giảm chuyển động" (xem globals.css: .noel-*)
// - Kích thước do class của phần tử cha quyết định → không gây xô lệch bố cục.

type P = { className?: string };
const svgProps = { "aria-hidden": true, focusable: "false" as const };

/** Bông tuyết 6 cánh */
export function Snowflake({ className = "" }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...svgProps}>
      <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none">
        {[0, 60, 120].map((r) => (
          <g key={r} transform={`rotate(${r} 12 12)`}>
            <path d="M12 2v20" />
            <path d="M12 5l-2.5-2.5M12 5l2.5-2.5M12 19l-2.5 2.5M12 19l2.5 2.5" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Cây thông có sao + quả châu nhấp nháy */
export function ChristmasTree({ className = "" }: P) {
  const balls: [number, number, string, number][] = [
    [44, 52, "#F43F5E", 0], [62, 66, "#FACC15", 0.6], [36, 84, "#38BDF8", 1.2],
    [66, 92, "#F43F5E", 0.3], [48, 104, "#FACC15", 0.9], [30, 116, "#F43F5E", 1.5], [72, 118, "#38BDF8", 0.45],
  ];
  return (
    <svg viewBox="0 0 100 150" className={className} {...svgProps}>
      <rect x="43" y="128" width="14" height="18" rx="2" fill="#7C4A21" />
      <path d="M50 14 L80 60 H64 L88 96 H70 L96 132 H4 L30 96 H12 L36 60 H20 Z" fill="#15803D" />
      <path d="M50 14 L80 60 H64 L70 70 L50 40 Z" fill="#166534" opacity="0.6" />
      <path d="M22 98 Q50 112 80 94 M14 128 Q50 140 88 124 M30 64 Q50 74 70 62" stroke="#FDE68A" strokeWidth="2" fill="none" />
      {balls.map(([x, y, c, d], i) => (
        <circle key={i} cx={x} cy={y} r="4.2" fill={c} className="noel-twinkle" style={{ animationDelay: `${d}s` }} />
      ))}
      <path className="noel-star" d="M50 2 l3.6 7.3 8 1.2 -5.8 5.6 1.4 8 -7.2 -3.8 -7.2 3.8 1.4 -8 -5.8 -5.6 8 -1.2z" fill="#FACC15" />
    </svg>
  );
}

/** Ông già Noel vẫy tay */
export function Santa({ className = "" }: P) {
  return (
    <svg viewBox="0 0 100 130" className={className} {...svgProps}>
      {/* thân */}
      <path d="M22 128 Q20 84 50 80 Q80 84 78 128 Z" fill="#DC2626" />
      <rect x="22" y="104" width="56" height="8" fill="#1F2937" />
      <rect x="45" y="103" width="10" height="10" rx="1.5" fill="#FACC15" />
      {/* tay trái vẫy */}
      <g className="noel-wave">
        <path d="M74 90 Q92 78 90 58" stroke="#DC2626" strokeWidth="10" strokeLinecap="round" fill="none" />
        <circle cx="90" cy="54" r="6" fill="#F8FAFC" />
      </g>
      <path d="M26 92 Q14 104 20 118" stroke="#DC2626" strokeWidth="10" strokeLinecap="round" fill="none" />
      {/* mặt + râu */}
      <circle cx="50" cy="56" r="17" fill="#FCD9B8" />
      <path d="M31 58 Q32 88 50 92 Q68 88 69 58 Q60 70 50 68 Q40 70 31 58 Z" fill="#F8FAFC" />
      <path d="M42 66 Q50 61 58 66 Q50 70 42 66 Z" fill="#F1F5F9" />
      <circle cx="44" cy="53" r="2" fill="#1F2937" />
      <circle cx="56" cy="53" r="2" fill="#1F2937" />
      <circle cx="50" cy="60" r="3" fill="#F87171" />
      {/* mũ */}
      <path d="M32 46 Q44 14 70 22 Q76 30 80 42 L68 40 Q56 36 32 46 Z" fill="#DC2626" />
      <rect x="30" y="42" width="40" height="8" rx="4" fill="#F8FAFC" />
      <circle cx="80" cy="44" r="6" fill="#F8FAFC" />
    </svg>
  );
}

/** Người tuyết đội mũ, quàng khăn */
export function Snowman({ className = "" }: P) {
  return (
    <svg viewBox="0 0 100 130" className={className} {...svgProps}>
      <circle cx="50" cy="98" r="30" fill="#F8FAFC" />
      <circle cx="50" cy="52" r="21" fill="#F8FAFC" />
      <circle cx="50" cy="90" r="2.6" fill="#334155" />
      <circle cx="50" cy="102" r="2.6" fill="#334155" />
      <path d="M22 82 L4 66 M8 70 L2 70 M78 82 L96 64 M92 68 L98 66" stroke="#7C4A21" strokeWidth="3" strokeLinecap="round" />
      <circle cx="43" cy="48" r="2.4" fill="#1F2937" />
      <circle cx="57" cy="48" r="2.4" fill="#1F2937" />
      <path d="M50 54 L64 58 L50 59 Z" fill="#F97316" />
      <path d="M30 70 Q50 78 70 70 L70 76 Q50 84 30 76 Z" fill="#DC2626" />
      <path d="M60 74 L66 92 L58 92 L55 76 Z" fill="#B91C1C" />
      <rect x="34" y="28" width="32" height="5" rx="2" fill="#1F2937" />
      <rect x="39" y="8" width="22" height="22" rx="2" fill="#1F2937" />
      <rect x="39" y="23" width="22" height="4" fill="#DC2626" />
    </svg>
  );
}

/** Chiếc tất Noel treo dây (đung đưa) */
export function Stocking({ className = "" }: P) {
  return (
    <svg viewBox="0 0 40 90" className={className} {...svgProps}>
      <g className="noel-swing">
        <path d="M20 0 V18" stroke="#FDE68A" strokeWidth="1.5" />
        <path d="M10 26 H32 V60 Q32 66 26 70 L12 82 Q4 86 2 78 Q0 72 8 66 L12 62 V26 Z" fill="#DC2626" />
        <rect x="8" y="18" width="26" height="10" rx="3" fill="#F8FAFC" />
        <path d="M14 40 l3 -3 3 3 3 -3 3 3 3 -3" stroke="#FACC15" strokeWidth="1.6" fill="none" />
        <circle cx="6" cy="76" r="2" fill="#F8FAFC" />
      </g>
    </svg>
  );
}

/** Ba hộp quà */
export function Gifts({ className = "" }: P) {
  const box = (x: number, y: number, w: number, h: number, c: string, r: string) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="2" fill={c} />
      <rect x={x + w / 2 - 3} y={y} width="6" height={h} fill={r} />
      <rect x={x} y={y + h * 0.3} width={w} height="5" fill={r} />
      <path d={`M${x + w / 2} ${y} q-10 -10 -12 -2 q2 6 12 2 q10 -10 12 -2 q-2 6 -12 2`} fill={r} />
    </g>
  );
  return (
    <svg viewBox="0 0 120 70" className={className} {...svgProps}>
      {box(2, 26, 44, 42, "#2563EB", "#FACC15")}
      {box(50, 12, 36, 56, "#DC2626", "#F8FAFC")}
      {box(88, 36, 30, 32, "#16A34A", "#FDE68A")}
    </svg>
  );
}

/** Tuyết rơi: bông tuyết 6 cánh, chỉ transform (mượt), dừng khi "giảm chuyển động" */
const FLAKES = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37 + 7) % 100,
  delay: (i * 1.37) % 10,
  duration: 10 + ((i * 7) % 8),
  size: 8 + (i % 4) * 3,
  drift: i % 2 ? 24 : -18,
}));

export function SnowfallFlakes({ fall = 600, count = 16 }: { fall?: number; count?: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {FLAKES.slice(0, count).map((f, i) => (
        <span
          key={i}
          className="noel-flake absolute -top-6 text-white/80"
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              animationDelay: `${f.delay}s`,
              animationDuration: `${f.duration}s`,
              "--fall": `${fall}px`,
              "--drift": `${f.drift}px`,
            } as React.CSSProperties
          }
        >
          <Snowflake className="w-full h-full" />
        </span>
      ))}
    </div>
  );
}

/** Dải tuyết dưới khối ưu đãi: cây thông + quà (trái), người tuyết + ông già Noel (phải). Cao cố định. */
export function NoelGround() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 md:h-40" aria-hidden="true">
      {/* nền tuyết */}
      <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 w-full h-10 md:h-12">
        <path d="M0 30 Q150 0 300 24 T600 22 T900 18 T1200 26 V60 H0 Z" fill="#F8FAFC" opacity="0.95" />
      </svg>
      <ChristmasTree className="absolute bottom-3 left-2 md:left-8 h-28 md:h-36 w-auto" />
      <Gifts className="absolute bottom-4 left-24 md:left-36 h-10 md:h-12 w-auto" />
      {/* Lùi vào trong để không nằm dưới nút Zalo/Gọi nổi ở góc phải */}
      <Snowman className="absolute bottom-4 right-36 md:right-[21rem] h-20 md:h-28 w-auto" />
      <Santa className="noel-bob absolute bottom-4 right-16 md:right-52 h-24 md:h-32 w-auto" />
    </div>
  );
}
