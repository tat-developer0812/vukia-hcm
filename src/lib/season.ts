import { client } from "@/sanity/client";
import type { SeasonCampaign } from "./season-shared";

export * from "./season-shared";

const QUERY = `*[_type == "seasonalCampaign" && defined(startDate) && defined(endDate) && enabled != false] | order(startDate desc){
  "id": _id, title, theme, startDate, endDate, barText, countdownTo, countdownLabel, ctaLabel,
  headline, "items": coalesce(items, []),
  "carOffers": coalesce(carOffers[defined(car)]{ "carSlug": car->slug.current, "carName": car->name, text }, []),
  formTitle, afterSubmitMessage, note
}`;
const OPTS = { next: { revalidate: 60, tags: ["season"] } };

/** Ngày hôm nay theo giờ VN dạng YYYY-MM-DD. SEASON_NOW (chỉ dùng khi test local) để giả lập ngày. */
export function vnToday(): string {
  const override = process.env.SEASON_NOW;
  const d = override ? new Date(override) : new Date();
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(d);
}

export async function getActiveCampaign(): Promise<SeasonCampaign | null> {
  try {
    const all = await client.fetch<SeasonCampaign[]>(QUERY, {}, OPTS);
    const today = vnToday();
    // Nhiều chiến dịch trùng ngày → lấy cái bắt đầu muộn nhất (đã sort desc)
    return (all ?? []).find((c) => c.startDate <= today && today <= c.endDate) ?? null;
  } catch (err) {
    // Lỗi CMS không được làm sập trang: coi như không có chiến dịch
    console.error("getActiveCampaign failed:", err);
    return null;
  }
}
