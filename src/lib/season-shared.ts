// Kiểu dữ liệu + màu theo mùa, dùng được cả client lẫn server (không import Sanity client).
export type SeasonTheme = "noel" | "cuoi-nam" | "tet" | "nghi-tet" | "khai-xuan";

export interface SeasonCampaign {
  id: string;
  title: string;
  theme: SeasonTheme;
  startDate: string; // YYYY-MM-DD (giờ VN)
  endDate: string;
  barText: string;
  countdownTo: string | null;
  countdownLabel: string | null;
  ctaLabel: string | null;
  headline: string;
  items: string[];
  carOffers: { carSlug: string; carName: string; text: string }[];
  formTitle: string | null;
  afterSubmitMessage: string | null;
  note: string | null;
}

// Màu theo mùa. Giữ đỏ Kia làm chủ đạo, thêm vàng Tết.
export const SEASON_STYLE: Record<SeasonTheme, { bar: string; barText: string; accent: string; section: string; chip: string; label: string }> = {
  noel: { bar: "bg-[#14532D]", barText: "text-[#FDE68A]", accent: "text-[#FACC15]", section: "from-[#052e16] via-[#14532D] to-[#166534]", chip: "bg-[#FACC15] text-[#14532D]", label: "Ưu đãi Giáng sinh" },
  "cuoi-nam": { bar: "bg-[#BB162B]", barText: "text-[#FFE08A]", accent: "text-[#FFD24D]", section: "from-[#5c0a14] via-[#8f1022] to-[#BB162B]", chip: "bg-[#FFD24D] text-[#5c0a14]", label: "Ưu đãi cuối năm" },
  tet: { bar: "bg-[#A50F22]", barText: "text-[#FFE08A]", accent: "text-[#FFD24D]", section: "from-[#4a0710] via-[#8a0d1e] to-[#B3122A]", chip: "bg-[#FFD24D] text-[#4a0710]", label: "Ưu đãi đón Tết" },
  "nghi-tet": { bar: "bg-[#A50F22]", barText: "text-[#FFE08A]", accent: "text-[#FFD24D]", section: "from-[#4a0710] via-[#8a0d1e] to-[#B3122A]", chip: "bg-[#FFD24D] text-[#4a0710]", label: "Chúc mừng năm mới" },
  "khai-xuan": { bar: "bg-[#C8102E]", barText: "text-[#FFF1C2]", accent: "text-[#FFE08A]", section: "from-[#05141F] via-[#3a0f1c] to-[#C8102E]", chip: "bg-[#FFE08A] text-[#3a0f1c]", label: "Khai xuân" },
};

export function formatVnDate(ymd: string): string {
  const [y, m, d] = ymd.split("-");
  return `${d}/${m}/${y}`;
}

/** Số ngày còn lại (làm tròn lên) đến mốc; null nếu đã qua. */
export function daysUntil(iso: string | null, now = Date.now()): number | null {
  if (!iso) return null;
  const ms = new Date(iso).getTime() - now;
  return ms > 0 ? Math.ceil(ms / 86_400_000) : null;
}
