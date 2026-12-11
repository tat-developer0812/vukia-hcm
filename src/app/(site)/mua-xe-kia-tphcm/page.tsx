import Link from "next/link";
import Image from "next/image";
import { ChevronRight, CheckCircle, MapPin, Phone, Clock } from "lucide-react";
import type { Metadata } from "next";
import QuoteForm from "@/components/QuoteForm";
import { getCars, cleanCarName, currentMonthLabel, formatPriceShort, toCarOptions } from "@/lib/data";
import { estimateRollingCost, seatsOf, ROLLING_COST_UPDATED } from "@/lib/rolling-cost";
import { getSite, dealerRef, SITE_URL } from "@/lib/site";

// Trang trung tâm cho nhu cầu "mua xe Kia TP.HCM / Hồ Chí Minh / Sài Gòn" (trước đây web chỉ nhắm "Kia Gò Vấp").
const PAGE_URL = `${SITE_URL}/mua-xe-kia-tphcm`;

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const title = "Mua Xe Kia TP.HCM (Hồ Chí Minh) – Giá Lăn Bánh, Trả Góp, Lái Thử";
  const description = `Mua xe Kia tại TP.HCM ở showroom chính hãng Kia Gò Vấp: giá lăn bánh mọi dòng xe, trả góp 80%, lái thử miễn phí. Gọi ${site.hotline}`;
  return {
    title,
    description,
    keywords: "mua xe kia hcm, kia hcm, kia tphcm, kia hồ chí minh, kia ho chi minh, showroom kia hcm, đại lý kia tphcm, kia sài gòn, giá xe kia tphcm",
    alternates: { canonical: PAGE_URL },
    openGraph: { title, description, url: PAGE_URL, type: "website" },
  };
}

// Khu vực khách thường tới showroom — tên gọi quen thuộc người dùng hay tìm kiếm
const AREAS = ["Gò Vấp", "Bình Thạnh", "Phú Nhuận", "Tân Bình", "Quận 12", "Hóc Môn", "Tân Phú", "Quận 1", "Quận 3", "Quận 10", "Bình Tân", "Thủ Đức", "Củ Chi"];

export default async function BuyKiaHcmPage() {
  const [cars, site] = await Promise.all([getCars(), getSite()]);
  const month = currentMonthLabel();

  const rows = cars
    .map((c) => {
      const prices = c.variants.map((v) => v.priceValue).filter((n): n is number => typeof n === "number");
      if (!prices.length) return null;
      const low = Math.min(...prices);
      const rolling = Math.round(estimateRollingCost(low, seatsOf(c.specs.seats)).total / 1_000_000) * 1_000_000;
      return { slug: c.slug, name: cleanCarName(c.name), image: c.image, seats: seatsOf(c.specs.seats), low, rolling, count: c.variants.length };
    })
    .filter((r): r is NonNullable<typeof r> => !!r)
    .sort((a, b) => a.low - b.low);

  const faqs = [
    {
      q: "Mua xe Kia ở đâu tại TP.HCM?",
      a: `Showroom Kia Gò Vấp – ${site.address} – là đại lý Kia chính hãng tại TP.HCM, bán đủ ${rows.length} dòng xe Kia, hỗ trợ trả góp, lái thử miễn phí và giao xe tận nơi trong TP.HCM. Hotline ${site.hotline}.`,
    },
    {
      q: "Giá lăn bánh xe Kia tại TP.HCM gồm những khoản nào?",
      a: "Giá lăn bánh tại TP.HCM gồm giá xe, lệ phí trước bạ 10%, phí biển số 20.000.000 đ (mức của TP.HCM), phí đường bộ, bảo hiểm trách nhiệm dân sự bắt buộc và phí đăng kiểm. Khuyến mãi của tháng sẽ được trừ vào giá xe.",
    },
    {
      q: "Xe Kia rẻ nhất tại TP.HCM giá bao nhiêu?",
      a: rows[0]
        ? `${rows[0].name} có giá niêm yết từ ${formatPriceShort(rows[0].low)}, lăn bánh tại TP.HCM tạm tính khoảng ${formatPriceShort(rows[0].rolling)} trước khuyến mãi.`
        : "Liên hệ showroom để nhận bảng giá mới nhất.",
    },
    {
      q: "Showroom Kia Gò Vấp có giao xe tận nhà ở TP.HCM không?",
      a: "Có. Kia Gò Vấp giao xe tận nơi trong TP.HCM và hỗ trợ lái thử tại nhà; tư vấn viên sẽ hẹn lịch theo thời gian bạn chọn.",
    },
    {
      q: "Showroom Kia Gò Vấp mở cửa giờ nào?",
      a: `${site.hours}. Địa chỉ: ${site.address}.`,
    },
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      ...dealerRef(site),
      url: SITE_URL,
      areaServed: {
        "@type": "City",
        name: "Thành phố Hồ Chí Minh",
        alternateName: ["TP.HCM", "TP HCM", "Hồ Chí Minh", "Ho Chi Minh City", "Sài Gòn", "Saigon"],
      },
      openingHours: site.openingHoursSchema,
      hasMap: site.mapUrl,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Trang chủ", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Mua xe Kia TP.HCM", item: PAGE_URL },
      ],
    },
  ];

  return (
    <>
      {jsonLd.map((j, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(j) }} />
      ))}
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-100 px-4 py-3">
          <div className="max-w-7xl mx-auto flex items-center gap-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-[#BB162B]">Trang chủ</Link>
            <ChevronRight size={14} />
            <span className="text-[#05141F] font-semibold">Mua xe Kia TP.HCM</span>
          </div>
        </div>

        <div className="bg-gradient-to-r from-[#05141F] to-[#0d2137] text-white px-4 py-12 text-center">
          <h1 className="text-3xl md:text-4xl font-black max-w-4xl mx-auto leading-tight">
            Mua xe Kia tại TP.HCM (Hồ Chí Minh) – Showroom Kia Gò Vấp
          </h1>
          <p className="text-gray-300 text-sm md:text-base mt-4 max-w-2xl mx-auto">
            Đại lý Kia chính hãng tại Sài Gòn: bảng giá lăn bánh TP.HCM {month} cho {rows.length} dòng xe, trả góp tới 80%,
            lái thử miễn phí và giao xe tận nơi khắp TP.HCM.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            <a href={site.telHref} className="flex items-center gap-2 bg-[#BB162B] hover:bg-[#9a1022] text-white px-6 py-3 rounded-full font-bold text-sm">
              <Phone size={16} /> Gọi tư vấn: {site.hotline}
            </a>
            <a href="#bao-gia" className="flex items-center gap-2 border border-white/60 hover:bg-white hover:text-[#05141F] px-6 py-3 rounded-full font-bold text-sm transition-colors">
              Nhận báo giá lăn bánh
            </a>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
          <article className="lg:col-span-2 space-y-10">
            <section className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 text-gray-700 leading-relaxed">
              <p>
                Bạn đang tìm nơi <strong>mua xe Kia ở TP.HCM</strong>? <strong>Showroom Kia Gò Vấp</strong> tại{" "}
                <strong>{site.address}</strong> là đại lý Kia chính hãng, bán đủ các dòng xe từ Morning, Soluto, Sonet, Seltos,
                Carens đến Sportage, Sorento và Carnival. Khách hàng ở mọi khu vực của Thành phố Hồ Chí Minh đều được báo giá lăn
                bánh theo đúng mức phí của TP.HCM, hỗ trợ trả góp và giao xe tận nơi.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-black text-[#05141F] mb-1">Bảng giá xe Kia tại TP.HCM {month}</h2>
              <p className="text-sm text-gray-500 mb-4">Giá niêm yết thấp nhất mỗi dòng xe và lăn bánh TP.HCM tạm tính (chưa trừ khuyến mãi).</p>
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-100">
                {rows.map((r) => (
                  <Link key={r.slug} href={`/${r.slug}`} className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors group">
                    <div className="relative w-20 h-14 bg-gray-50 rounded-lg shrink-0">
                      <Image src={r.image} alt={`${r.name} tại TP.HCM`} fill sizes="80px" className="object-contain p-1" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-black text-sm text-[#05141F] group-hover:text-[#BB162B]">{r.name}</p>
                      <p className="text-xs text-gray-500">{r.seats} chỗ · {r.count} phiên bản</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-black text-[#BB162B]">Từ {formatPriceShort(r.low)}</p>
                      <p className="text-xs text-gray-600">Lăn bánh ~{formatPriceShort(r.rolling)}</p>
                    </div>
                  </Link>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-3">
                Giá từng phiên bản xem tại <Link href="/bang-gia-xe-kia" className="text-[#BB162B] underline">bảng giá xe Kia</Link>. Cập nhật phí {ROLLING_COST_UPDATED}.
              </p>
            </section>

            <section className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 space-y-3 text-gray-700 leading-relaxed">
              <h2 className="text-2xl font-black text-[#05141F]">Chi phí lăn bánh xe Kia tại TP.HCM</h2>
              <p>
                Xe đăng ký tại TP.HCM chịu <strong>lệ phí trước bạ 10%</strong> và <strong>phí cấp biển số 20 triệu đồng</strong> — mức phí biển số
                của TP.HCM cao hơn nhiều tỉnh thành khác. Cộng thêm phí đường bộ, bảo hiểm bắt buộc và đăng kiểm, giá lăn bánh thường cao hơn
                giá niêm yết khoảng 12–15%.
              </p>
              <p>
                Xem cách tính từng khoản và ví dụ cụ thể trong bài{" "}
                <Link href="/tin-tuc/chi-phi-lan-banh-xe-o-to-tai-tphcm" className="text-[#BB162B] font-semibold underline">
                  Chi phí lăn bánh xe ô tô tại TP.HCM
                </Link>
                , và thủ tục vay tại{" "}
                <Link href="/thu-tuc-tra-gop-xe-kia" className="text-[#BB162B] font-semibold underline">trả góp xe Kia</Link>.
              </p>
            </section>

            <section className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 space-y-4 text-gray-700">
              <h2 className="text-2xl font-black text-[#05141F]">Vì sao khách TP.HCM chọn Kia Gò Vấp?</h2>
              <ul className="space-y-2 text-sm">
                {[
                  "Đại lý Kia chính hãng, bảo hành 5 năm / 150.000 km.",
                  "Báo giá lăn bánh minh bạch theo đúng phí TP.HCM và khuyến mãi của tháng.",
                  "Hỗ trợ trả góp tới 80% giá trị xe, duyệt hồ sơ nhanh.",
                  "Lái thử miễn phí tại showroom hoặc tận nhà; giao xe tận nơi trong TP.HCM.",
                  "Thu cũ – đổi mới, định giá xe cũ tận nơi.",
                  "Xưởng bảo dưỡng ngay tại showroom.",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <CheckCircle size={16} className="text-[#BB162B] mt-0.5 shrink-0" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
              <div>
                <h3 className="font-black text-[#05141F] mb-2">Khu vực khách hàng thường đến</h3>
                <p className="text-sm text-gray-600">
                  {AREAS.join(" · ")} và các khu vực khác của TP.HCM. Showroom nằm trên đường Nguyễn Oanh, thuận tiện di chuyển từ trung tâm
                  Sài Gòn và các quận phía Bắc, Tây Bắc thành phố.
                </p>
              </div>
            </section>

            <section className="bg-gradient-to-br from-[#05141F] to-[#0d2137] rounded-2xl p-6 md:p-8 text-white space-y-2 text-sm">
              <h2 className="text-xl font-black">Showroom Kia Gò Vấp – TP.HCM</h2>
              <p className="flex items-start gap-2 text-gray-200"><MapPin size={16} className="shrink-0 mt-0.5" /> {site.address}</p>
              <p className="flex items-center gap-2 text-gray-200"><Phone size={16} /> <a href={site.telHref} className="font-bold text-white">{site.hotline}</a></p>
              <p className="flex items-center gap-2 text-gray-200"><Clock size={16} /> {site.hours}</p>
              <a href={site.mapUrl} target="_blank" rel="noopener noreferrer" className="inline-block mt-2 text-xs font-bold border border-white/40 rounded-full px-4 py-1.5 hover:bg-white hover:text-[#05141F] transition-colors">
                Chỉ đường Google Maps →
              </a>
            </section>

            <section>
              <h2 className="text-2xl font-black text-[#05141F] mb-4">Câu hỏi thường gặp khi mua xe Kia tại TP.HCM</h2>
              <div className="space-y-3">
                {faqs.map((f) => (
                  <details key={f.q} className="bg-white rounded-2xl border border-gray-100 shadow-sm group">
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
            <div className="lg:sticky lg:top-[94px]" id="bao-gia">
              <QuoteForm cars={toCarOptions(cars)} page="hcm_hub" title="Nhận báo giá lăn bánh TP.HCM" />
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
