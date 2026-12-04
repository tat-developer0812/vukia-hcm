"use client";
import { useEffect, useState } from "react";
import { Gift, X } from "lucide-react";
import { useSeason } from "@/context/SeasonContext";
import { useModal } from "@/context/ModalContext";
import { SEASON_STYLE, daysUntil } from "@/lib/season-shared";
import { trackEvent } from "@/lib/analytics";
import { Snowflake } from "./NoelArt";

const HIDE_KEY = "kia_season_bar_hidden";

/**
 * Thanh chiến dịch theo mùa thay cho thanh trên cùng của header (cùng chiều cao → không xô lệch bố cục).
 * Trả về null nếu không có chiến dịch hoặc khách đã đóng trong ngày → header hiện thanh mặc định.
 */
export default function SeasonBar({ fallback }: { fallback: React.ReactNode }) {
  const campaign = useSeason();
  const { openModal } = useModal();
  const [hidden, setHidden] = useState(false);
  const [days, setDays] = useState<number | null>(null);

  // Đọc localStorage + tính đếm ngược sau khi mount để HTML server và client khớp nhau
  useEffect(() => {
    if (!campaign) return;
    try {
      const v = localStorage.getItem(HIDE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- đọc trạng thái trình duyệt sau khi mount
      if (v && v === `${campaign.id}:${new Date().toDateString()}`) setHidden(true);
    } catch {}
    setDays(daysUntil(campaign.countdownTo));
  }, [campaign]);

  if (!campaign || hidden) return <>{fallback}</>;

  const style = SEASON_STYLE[campaign.theme] ?? SEASON_STYLE["cuoi-nam"];
  const countdown =
    days !== null && campaign.countdownLabel ? campaign.countdownLabel.replace("{n}", String(days)) : null;

  const close = () => {
    setHidden(true);
    trackEvent("season_bar_close", { campaign: campaign.title });
    try {
      localStorage.setItem(HIDE_KEY, `${campaign.id}:${new Date().toDateString()}`);
    } catch {}
  };

  return (
    <div className={`${style.bar} ${style.barText} text-xs py-1.5 px-4`} role="region" aria-label={campaign.title}>
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 sm:gap-3">
        {campaign.theme === "noel" ? (
          <Snowflake className="w-3.5 h-3.5 shrink-0 hidden sm:block" />
        ) : (
          <Gift size={14} className="shrink-0 hidden sm:block" aria-hidden="true" />
        )}
        <span className="font-semibold truncate">{campaign.barText}</span>
        {countdown && (
          <span className={`hidden md:inline-block ${style.chip} font-black px-2 py-0.5 rounded-full`}>{countdown}</span>
        )}
        <button
          type="button"
          onClick={() => {
            trackEvent("season_bar_click", { campaign: campaign.title });
            openModal(undefined, "season_bar");
          }}
          className="shrink-0 bg-white/15 hover:bg-white/25 border border-white/30 text-white font-bold px-2.5 py-0.5 rounded-full transition-colors"
        >
          {campaign.ctaLabel || "Nhận báo giá"}
        </button>
        <button
          type="button"
          onClick={close}
          aria-label="Ẩn thông báo ưu đãi"
          className="shrink-0 text-white/60 hover:text-white p-0.5"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
