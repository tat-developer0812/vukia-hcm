import { getSite } from "@/lib/site";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle, ChevronRight, Phone } from "lucide-react";
import type { Metadata } from "next";
import QuoteForm from "@/components/QuoteForm";
import SeasonPromo from "@/components/season/SeasonPromo";
import SeasonDecor from "@/components/season/SeasonDecor";
import { SnowfallFlakes } from "@/components/season/NoelArt";
import { getCars, getPromotions, cleanCarName, parseVndPrice, currentMonthLabel, toCarOptions } from "@/lib/data";
import { getActiveCampaign, formatVnDate, type SeasonCampaign } from "@/lib/season";

// URL cố định dùng lại mọi mùa (tích lũy uy tín SEO) — chỉ đổi title/nội dung theo chiến dịch.
const PAGE_URL = "https://www.kiagovaphcm.com/khuyen-mai-xe-kia-go-vap";

function seoTitle(c: SeasonCampaign | null): { title: string; h1: string } {
  const month = currentMonthLabel(); // "tháng 12/2026"
  const year = month.split("/")[1];
  switch (c?.theme) {
    case "noel":
      return {
        title: `Khuyến Mãi Xe Kia Giáng Sinh ${year} – Ưu Đãi Noel tại Gò Vấp HCM`,
        h1: `Khuyến mãi xe Kia mùa Giáng sinh ${year} – ưu đãi Noel tại Kia Gò Vấp`,
      };
    case "cuoi-nam":
      return {
        title: `Khuyến Mãi Xe Kia ${capitalize(month)} – Ưu Đãi Cuối Năm tại Gò Vấp HCM`,
        h1: `Khuyến mãi xe Kia ${month} – Ưu đãi cuối năm tại Kia Gò Vấp`,
      };
    case "tet":
    case "nghi-tet":
      return {
        title: `Mua Xe Kia Đón Tết ${year} – Ưu Đãi & Giao Xe Trước Tết tại HCM`,
        h1: `Mua xe Kia đón Tết ${year} – ưu đãi tại Kia Gò Vấp`,
      };
    case "khai-xuan":
      return {
        title: `Khuyến Mãi Xe Kia Đầu Năm ${year} – Khai Xuân tại Kia Gò Vấp`,
        h1: `Khuyến mãi xe Kia đầu năm ${year} – khai xuân tại Kia Gò Vấp`,
      };
    default:
      return {
        title: `Khuyến Mãi Xe Kia ${capitalize(month)} tại Gò Vấp HCM – Giá & Ưu Đãi Mới Nhất`,
        h1: `Khuyến mãi xe Kia ${month} tại Kia Gò Vấp`,
      };
  }
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export async function generateMetadata(): Promise<Metadata> {
  const [campaign, site] = await Promise.all([getActiveCampaign(), getSite()]);
  const { title } = seoTitle(campaign);
  const description = `${title}. Bảng giá niêm yết các dòng xe Kia, ưu đãi đang áp dụng${
    campaign ? ` đến ${formatVnDate(campaign.endDate)}` : ""
  }, hỗ trợ trả góp tới 80% và lái thử miễn phí tại 189 Nguyễn Oanh, Gò Vấp. Hotline ${site.hotline}.`;
  return {
    title,
    description,
    alternates: { canonical: PAGE_URL },
    openGraph: { title, description, url: PAGE_URL, type: "website" },
  };
}

export default async function PromotionPage() {
  const site = await getSite();
  const FAQ = [
    {
      q: "Ưu đãi trên trang này áp dụng đến khi nào?",
      a: `Mỗi chương trình đều ghi rõ hạn áp dụng. Ưu đãi có thể khác nhau theo phiên bản và màu xe — để lại số điện thoại hoặc gọi ${site.hotline} để nhận báo giá lăn bánh chính xác cho xe bạn chọn.`,
    },
    {
      q: "Nên mua xe cuối năm hay đợi sang năm mới?",
      a: "Cuối năm đại lý thường đẩy mạnh ưu đãi và bạn có xe để đi lại dịp Tết. Đầu năm nhiều khách chọn mua xe khai xuân. Điều quan trọng là so sánh giá lăn bánh thực tế tại thời điểm mua — tư vấn viên Kia Gò Vấp sẽ báo cả hai phương án để bạn quyết định.",
    },
    {
      q: "Muốn nhận xe trước Tết cần chuẩn bị gì?",
      a: "Nên chốt xe sớm vì cận Tết ngân hàng duyệt vay và cơ quan đăng ký xe thường đông. Chuẩn bị CCCD, sổ hộ khẩu/xác nhận cư trú (nếu vay thêm giấy tờ thu nhập). Tư vấn viên sẽ báo lịch giao xe dự kiến theo từng phiên bản còn sẵn.",
    },
    {
      q: "Mua xe trả góp dịp cuối năm cần trả trước bao nhiêu?",
      a: "Kia Gò Vấp hỗ trợ vay tới 80% giá trị xe qua ngân hàng liên kết. Số tiền trả trước tùy dòng xe, phiên bản và chi phí lăn bánh; tư vấn viên sẽ lập bảng trả góp chi tiết theo thu nhập của bạn.",
    },
  ];
  const [cars, promotions, campaign] = await Promise.all([getCars(), getPromotions(), getActiveCampaign()]);
  const { h1 } = seoTitle(campaign);
  const offerBySlug = new Map((campaign?.carOffers ?? []).map((o) => [o.carSlug, o.text]));

  const rows = cars.map((c) => {
    const prices = c.variants.map((v) => parseVndPrice(v.price)).filter((n): n is number => n !== null);
    const low = prices.length ? c.variants.find((v) => parseVndPrice(v.price) === Math.min(...prices))?.price : c.startPrice;
    return { slug: c.slug, name: cleanCarName(c.name), image: c.image, from: low ?? c.startPrice, offer: offerBySlug.get(c.slug) ?? null };
  });

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: "https://www.kiagovaphcm.com/" },
      { "@type": "ListItem", position: 2, name: "Khuyến mãi xe Kia", item: PAGE_URL },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-100 px-4 py-3">
          <div className="max-w-7xl mx-auto flex items-center gap-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-[#BB162B]">Trang chủ</Link>
            <ChevronRight size={14} />
            <span className="text-[#05141F] font-semibold">Khuyến mãi xe Kia</span>
          </div>
        </div>

        <div className="relative overflow-hidden bg-[#05141F] text-white px-4 pt-10 pb-6 text-center">
          {campaign?.theme === "noel" ? (
            <SnowfallFlakes fall={260} count={8} />
          ) : (
            campaign && <SeasonDecor theme={campaign.theme} className="absolute -top-4 -left-6 w-40 md:w-56 opacity-60" flip />
          )}
          <h1 className="relative text-2xl md:text-4xl font-black leading-tight max-w-4xl mx-auto">{h1}</h1>
          <p className="relative text-gray-300 text-sm mt-3 max-w-2xl mx-auto">
            Tổng hợp ưu đãi đang áp dụng, giá niêm yết các dòng xe Kia và cách nhận báo giá lăn bánh tốt nhất tại showroom
            Kia Gò Vấp – 189 Nguyễn Oanh.
          </p>
        </div>

        {campaign ? (
          <SeasonPromo campaign={campaign} showCarOffers={false} />
        ) : (
          <section className="bg-gradient-to-r from-[#05141F] to-[#0d2137] pb-12 px-4">
            <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {promotions.map((p, i) => (
                <div key={i} className="flex items-start gap-3 bg-white/5 rounded-xl p-4 border border-white/10">
                  <CheckCircle size={20} className="text-[#BB162B] shrink-0 mt-0.5" />
                  <span className="text-white text-sm font-medium">{p}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-3 gap-10">
          <article className="lg:col-span-2 space-y-10">
            <section>
              <h2 className="text-2xl font-black text-[#05141F] mb-3">Giá niêm yết & ưu đãi theo dòng xe</h2>
              <div className="w-10 h-0.5 bg-[#BB162B] mb-5" />
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-100">
                {rows.map((r) => (
                  <Link key={r.slug} href={`/${r.slug}`} className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors group">
                    <div className="relative w-20 h-14 bg-gray-50 rounded-lg overflow-hidden shrink-0">
                      <Image src={r.image} alt={r.name} fill sizes="80px" className="object-contain p-1" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-black text-sm text-[#05141F] group-hover:text-[#BB162B]">{r.name}</p>
                      <p className="text-xs text-gray-500">Giá niêm yết từ <strong className="text-[#BB162B]">{r.from}</strong></p>
                      <p className={`text-xs mt-0.5 ${r.offer ? "text-[#05141F] font-semibold" : "text-gray-400"}`}>
                        {r.offer ? `🎁 ${r.offer}` : "Liên hệ để nhận ưu đãi tốt nhất tháng này"}
                      </p>
                    </div>
                    <ChevronRight size={16} className="text-gray-300 group-hover:text-[#BB162B] shrink-0" />
                  </Link>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-3">* Giá niêm yết chưa gồm lệ phí trước bạ, biển số và các chi phí lăn bánh khác.</p>
            </section>

            <section>
              <h2 className="text-2xl font-black text-[#05141F] mb-3">Cách nhận báo giá lăn bánh tốt nhất</h2>
              <div className="w-10 h-0.5 bg-[#BB162B] mb-5" />
              <ol className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-3 text-sm text-gray-700">
                {[
                  "Chọn dòng xe và phiên bản quan tâm (xem bảng giá phía trên).",
                  "Để lại số điện thoại ở form hoặc gọi " + site.hotline + " — tư vấn viên gửi bảng lăn bánh theo ưu đãi đang áp dụng.",
                  "Nếu mua trả góp: nhận bảng tính trả trước và trả hằng tháng theo thu nhập.",
                  "Lái thử miễn phí tại showroom 189 Nguyễn Oanh hoặc tận nhà, rồi chốt xe.",
                ].map((s, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#BB162B] text-white text-xs font-black flex items-center justify-center shrink-0">{i + 1}</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
              <div className="flex flex-wrap gap-3 mt-4">
                <Link href="/thu-tuc-tra-gop-xe-kia" className="text-xs font-bold text-[#BB162B] border border-[#BB162B] px-4 py-1.5 rounded-full hover:bg-[#BB162B] hover:text-white transition-colors">
                  Thủ tục trả góp →
                </Link>
                <Link href="/dang-ky-lai-thu-xe-kia" className="text-xs font-bold text-[#05141F] border border-[#05141F] px-4 py-1.5 rounded-full hover:bg-[#05141F] hover:text-white transition-colors">
                  Đăng ký lái thử →
                </Link>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-black text-[#05141F] mb-3">Câu hỏi thường gặp</h2>
              <div className="w-10 h-0.5 bg-[#BB162B] mb-5" />
              <div className="space-y-3">
                {FAQ.map((f, i) => (
                  <details key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm group">
                    <summary className="flex items-center justify-between px-5 py-4 cursor-pointer font-bold text-sm text-[#05141F] list-none">
                      {f.q}
                      <span className="text-[#BB162B] text-lg font-black group-open:rotate-45 transition-transform shrink-0 ml-3">+</span>
                    </summary>
                    <p className="px-5 pb-4 text-sm text-gray-600 leading-relaxed">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          </article>

          <aside className="lg:col-span-1">
            <div className="sticky top-[94px] space-y-4" id="bao-gia">
              <QuoteForm cars={toCarOptions(cars)} page="promo_landing" />
              <a
                href={site.telHref}
                className="flex items-center justify-center gap-2 bg-[#05141F] text-white rounded-xl py-3 text-sm font-bold"
              >
                <Phone size={16} /> Gọi ngay {site.hotline}
              </a>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
