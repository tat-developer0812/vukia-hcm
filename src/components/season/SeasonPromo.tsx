import Link from "next/link";
import { CheckCircle, ChevronRight } from "lucide-react";
import SeasonDecor from "./SeasonDecor";
import { NoelGround, SnowfallFlakes, Stocking } from "./NoelArt";
import QuoteButton from "@/components/QuoteButton";
import { SEASON_STYLE, formatVnDate, type SeasonCampaign } from "@/lib/season-shared";

/** Khối ưu đãi theo mùa: tiêu đề, hạn áp dụng, ưu đãi chung, ưu đãi theo dòng xe. */
export default function SeasonPromo({
  campaign,
  showCarOffers = true,
  headingLevel = "h2",
}: {
  campaign: SeasonCampaign;
  showCarOffers?: boolean;
  headingLevel?: "h1" | "h2";
}) {
  const style = SEASON_STYLE[campaign.theme] ?? SEASON_STYLE["cuoi-nam"];
  const Heading = headingLevel;

  return (
    <section
      className={`relative overflow-hidden bg-gradient-to-br ${style.section} px-4 ${
        campaign.theme === "noel" ? "pt-12 pb-36 md:pb-44" : "py-12"
      }`}
    >
      {campaign.theme === "noel" ? (
        <>
          {/* Noel: tuyết rơi, 2 chiếc tất treo góc trên, dải tuyết có cây thông/quà/người tuyết/ông già Noel (vùng pb đã chừa sẵn) */}
          <SnowfallFlakes fall={900} />
          <Stocking className="absolute top-0 left-3 md:left-10 w-6 md:w-9 h-auto" />
          <Stocking className="absolute top-0 right-3 md:right-10 w-6 md:w-9 h-auto" />
          <NoelGround />
        </>
      ) : (
        <>
          <SeasonDecor theme={campaign.theme} className="absolute -top-2 -right-4 w-48 md:w-72 opacity-70" />
          <SeasonDecor theme={campaign.theme} flip className="absolute -bottom-6 -left-6 w-40 md:w-60 opacity-40 rotate-180" />
        </>
      )}

      <div className="relative max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <span className={`inline-block ${style.chip} text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full`}>
            {campaign.title} · Áp dụng đến {formatVnDate(campaign.endDate)}
          </span>
          <Heading className="text-2xl md:text-4xl font-black text-white mt-3 leading-tight">{campaign.headline}</Heading>
        </div>

        {campaign.items.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
            {campaign.items.map((item, i) => (
              <div key={i} className="flex items-start gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/15">
                <CheckCircle size={20} className={`${style.accent} shrink-0 mt-0.5`} aria-hidden="true" />
                <span className="text-white text-sm font-medium">{item}</span>
              </div>
            ))}
          </div>
        )}

        {showCarOffers && campaign.carOffers.length > 0 && (
          <div className="mt-8">
            <h3 className={`text-center font-black ${style.accent} mb-4`}>Ưu đãi theo dòng xe</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {campaign.carOffers.map((o) => (
                <Link
                  key={o.carSlug}
                  href={`/${o.carSlug}`}
                  className="group flex items-center justify-between gap-3 bg-white rounded-xl p-4 hover:shadow-xl transition-shadow"
                >
                  <div>
                    <p className="font-black text-sm text-[#05141F]">{o.carName}</p>
                    <p className="text-xs text-[#BB162B] font-semibold mt-0.5">{o.text}</p>
                  </div>
                  <ChevronRight size={16} className="text-gray-400 group-hover:text-[#BB162B] shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3 mt-8">
          <QuoteButton
            label={campaign.formTitle || "Nhận báo giá ưu đãi"}
            source="season_promo"
            className="bg-white text-[#BB162B] hover:bg-[#FFF4D6] px-6 py-3 rounded-full font-black text-sm flex items-center gap-2 transition-colors shadow-lg"
          />
          <Link
            href="/khuyen-mai-xe-kia-go-vap"
            className="inline-flex items-center gap-1 border border-white/50 text-white hover:bg-white hover:text-[#05141F] px-6 py-3 rounded-full font-bold text-sm transition-colors"
          >
            Xem chi tiết ưu đãi <ChevronRight size={14} />
          </Link>
        </div>
        {campaign.note && <p className="text-center text-xs text-white/60 mt-4">{campaign.note}</p>}
      </div>
    </section>
  );
}
