import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle, ChevronRight, ArrowLeft, Wrench } from "lucide-react";
import QuoteForm from "@/components/QuoteForm";
import QuoteButton from "@/components/QuoteButton";
import CarDetailTracker from "@/components/CarDetailTracker";
import { getCars, getPromotions, cleanCarName, parseVndPrice, currentMonthLabel, buildCarFaqs, formatPriceShort, formatVnd, toCarOptions } from "@/lib/data";
import { getActiveCampaign, SEASON_STYLE, formatVnDate } from "@/lib/season";
import { getPostsForCar } from "@/lib/posts";
import { Snowflake, Stocking } from "@/components/season/NoelArt";
import { getSite, dealerRef } from "@/lib/site";
import { estimateRollingCost, seatsOf, ROLLING_COST_UPDATED } from "@/lib/rolling-cost";


// Dòng xe có landing riêng (giá lăn bánh, trả góp, lái thử) → link nội bộ từ trang chi tiết
const LANDINGS: Record<string, { href: string; label: string }> = {
  "kia-carens": { href: "/kia-carens-gia-lan-banh-tra-gop-go-vap", label: "Giá lăn bánh & trả góp Kia Carens tại TP.HCM" },
  "kia-sportage": { href: "/kia-sportage-2026-lai-thu-go-vap", label: "Giá lăn bánh & lái thử Kia Sportage 2026" },
  "new-kia-carnival": { href: "/kia-carnival-2026-lai-thu-go-vap", label: "Giá lăn bánh & lái thử Kia Carnival 2026" },
};
export async function generateStaticParams() {
  const cars = await getCars();
  return cars.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [cars, site] = await Promise.all([getCars(), getSite()]);
  const car = cars.find((c) => c.slug === slug);
  if (!car) return {};
  const name = cleanCarName(car.name);
  const url = `https://www.kiagovaphcm.com/${slug}`;
  // Người dùng tìm "giá xe kia k3", "kia k3 giá bao nhiêu" → đưa "Giá xe" lên đầu, kèm tháng để thấy bảng giá mới
  const prices = car.variants.map((v) => parseVndPrice(v.price)).filter((n): n is number => n !== null);
  const low = prices.length ? Math.min(...prices) : parseVndPrice(car.startPrice);
  const fromText = low ? formatPriceShort(low) : car.startPrice;
  const title = `Giá xe ${name} ${currentMonthLabel()} – Từ ${fromText}, Lăn Bánh & Trả Góp HCM`;
  const description = `${car.description} Xem bảng giá lăn bánh, trả góp & đặt lịch lái thử tại KIA Gò Vấp – ${site.streetAddress}. Hotline ${site.hotline}.`;
  return {
    title,
    description,
    keywords: `${name}, ${name} giá, ${name} giá lăn bánh, mua ${name} Gò Vấp, ${name} trả góp, KIA Gò Vấp HCM`,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "KIA Gò Vấp HCM",
      locale: "vi_VN",
      type: "website",
      images: [{ url: car.heroImage, width: 1200, height: 630, alt: `${name} tại KIA Gò Vấp HCM` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [car.heroImage],
    },
  };
}

export default async function CarPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [cars, promotions, campaign, carPosts, site] = await Promise.all([
    getCars(),
    getPromotions(),
    getActiveCampaign(),
    getPostsForCar(slug),
    getSite(),
  ]);
  const car = cars.find((c) => c.slug === slug);
  if (!car) notFound();

  const otherCars = cars.filter((c) => c.slug !== slug).slice(0, 4);

  const name = cleanCarName(car.name);
  const carOffer = campaign?.carOffers.find((o) => o.carSlug === car.slug)?.text ?? null;
  const url = `https://www.kiagovaphcm.com/${slug}`;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: "https://www.kiagovaphcm.com/" },
      { "@type": "ListItem", position: 2, name, item: url },
    ],
  };

  // Schema Xe + giá → đủ điều kiện hiện giá/rich snippet trên Google
  const variantPrices = car.variants
    .map((v) => parseVndPrice(v.price))
    .filter((n): n is number => n !== null);
  const lowPrice = variantPrices.length ? Math.min(...variantPrices) : parseVndPrice(car.startPrice);
  const highPrice = variantPrices.length ? Math.max(...variantPrices) : lowPrice;
  const seats = parseInt(car.specs.seats, 10);

  const carJsonLd = {
    "@context": "https://schema.org",
    "@type": "Car",
    name,
    model: name,
    brand: { "@type": "Brand", name: "Kia" },
    image: car.heroImage,
    description: car.description,
    url,
    ...(car.specs.fuel ? { fuelType: car.specs.fuel } : {}),
    ...(car.specs.transmission ? { vehicleTransmission: car.specs.transmission } : {}),
    ...(Number.isFinite(seats) && seats > 0 ? { vehicleSeatingCapacity: seats } : {}),
    ...(car.specs.engine
      ? { vehicleEngine: { "@type": "EngineSpecification", name: car.specs.engine } }
      : {}),
    ...(lowPrice
      ? {
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: "VND",
            lowPrice,
            highPrice: highPrice ?? lowPrice,
            offerCount: car.variants.length || 1,
            availability: "https://schema.org/InStock",
            url,
            seller: dealerRef(site),
          },
        }
      : {}),
  };

  // Giá lăn bánh tạm tính từng phiên bản (TP.HCM) — trả lời truy vấn "giá lăn bánh <xe>"
  const seatsN = seatsOf(car.specs.seats);
  const priced = car.variants
    .filter((v) => typeof v.priceValue === "number")
    .map((v) => ({ ...v, rolling: estimateRollingCost(v.priceValue as number, seatsN) }))
    .sort((a, b) => a.rolling.listPrice - b.rolling.listPrice);
  const cheapest = priced[0]?.rolling;
  const roundM = (n: number) => Math.round(n / 1_000_000) * 1_000_000;
  const faqs = buildCarFaqs(car, site, cheapest ? roundM(cheapest.total) : undefined);
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(carJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-2 text-sm text-gray-500">
          <Link href="/" className="hover:text-[#BB162B] flex items-center gap-1">
            <ArrowLeft size={14} /> Trang chủ
          </Link>
          <ChevronRight size={14} />
          <span className="text-[#05141F] font-semibold">{name}</span>
        </div>
      </div>

      <CarDetailTracker car={slug} />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">

            {/* Hero */}
            <div className="bg-gradient-to-br from-[#05141F] to-[#0d2137] rounded-2xl p-5 sm:p-8 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-[#BB162B]/10 rounded-full -translate-y-12 translate-x-12 hidden md:block" />
              <div className="flex flex-col md:grid md:grid-cols-2 md:gap-6 md:items-center relative z-10">
                <div className="relative h-40 sm:h-48 md:h-56 md:order-2 mb-4 md:mb-0">
                  <Image
                    src={car.heroImage}
                    alt={`${name} – Giá từ ${car.startPrice} tại KIA Gò Vấp HCM`}
                    fill
                    sizes="(min-width: 1024px) 50vw, (min-width: 768px) 50vw, 100vw"
                    className="object-contain drop-shadow-2xl"
                    quality={90}
                    preload
                  />
                </div>
                <div className="md:order-1">
                  <span className="bg-[#BB162B] text-white text-xs px-3 py-1 rounded-full font-bold uppercase">
                    {car.category === "suv" ? "SUV" : car.category === "sedan" ? "Sedan" : car.category === "mpv" ? "MPV" : "Hatchback"}
                  </span>
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-black mt-3 mb-2">{name}</h1>
                  <p className="text-gray-300 text-sm mb-4 leading-relaxed hidden sm:block">{car.description}</p>
                  <div>
                    <p className="text-gray-400 text-xs">Giá từ</p>
                    <p className="text-2xl sm:text-3xl font-black text-[#BB162B]">{car.startPrice}</p>
                    <p className="text-gray-400 text-xs mt-1">
                      Trả trước: <span className="text-white font-semibold">{car.downPayment}</span>
                    </p>
                  </div>
                  <div className="flex gap-3 mt-4">
                    <QuoteButton carSlug={car.slug} />
                  </div>
                </div>
              </div>
            </div>

            {/* Specs */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-black text-[#05141F] mb-4">Thông số nổi bật</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { label: "Động cơ", value: car.specs.engine },
                  { label: "Công suất", value: car.specs.power },
                  { label: "Mô men xoắn", value: car.specs.torque },
                  { label: "Hộp số", value: car.specs.transmission },
                  { label: "Số chỗ", value: car.specs.seats },
                  { label: "Nhiên liệu", value: car.specs.fuel },
                ].filter((spec) => spec.value?.trim()).map((spec) => (
                  <div key={spec.label} className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-400 mb-1">{spec.label}</p>
                    <p className="font-bold text-sm text-[#05141F]">{spec.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Price table */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-black text-[#05141F] mb-4">
                Bảng giá & giá lăn bánh {name} {currentMonthLabel()}
                <div className="w-10 h-0.5 bg-[#BB162B] mt-2" />
              </h2>
              {/* Mobile: dạng thẻ (tên trên, giá + lăn bánh dưới) */}
              <ul className="sm:hidden divide-y divide-gray-100 rounded-xl border border-gray-100">
                {(priced.length ? priced : car.variants).map((v, i) => (
                  <li key={i} className="px-4 py-3">
                    <p className="font-semibold text-sm text-[#05141F]">{v.name}</p>
                    <div className="flex justify-between gap-3 mt-1 text-sm">
                      <span className="font-black text-[#BB162B]">{v.price}</span>
                      <span className="text-gray-600">
                        Lăn bánh{" "}
                        <strong className="text-[#05141F]">
                          {"rolling" in v ? `~${formatVnd(roundM((v as (typeof priced)[number]).rolling.total))}` : "liên hệ"}
                        </strong>
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="hidden sm:block overflow-x-auto rounded-xl border border-gray-100">
                <table className="w-full text-sm min-w-[360px]">
                  <thead>
                    <tr className="bg-[#05141F] text-white">
                      <th className="text-left px-4 py-3 font-semibold">Phiên bản</th>
                      <th className="text-right px-4 py-3 font-semibold">Giá niêm yết</th>
                      <th className="text-right px-4 py-3 font-semibold">Lăn bánh TP.HCM*</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(priced.length ? priced : car.variants).map((v, i) => (
                      <tr key={i} className={`border-b border-gray-50 ${i % 2 === 0 ? "bg-white" : "bg-gray-50/50"}`}>
                        <td className="px-4 py-3 font-medium text-[#05141F]">{v.name}</td>
                        <td className="px-4 py-3 text-right font-black text-[#BB162B] whitespace-nowrap">{v.price}</td>
                        <td className="px-4 py-3 text-right text-gray-700 whitespace-nowrap">
                          {"rolling" in v ? `~${formatVnd(roundM((v as (typeof priced)[number]).rolling.total))}` : "Liên hệ"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-gray-400 mt-3">
                * Lăn bánh tạm tính tại TP.HCM, theo giá niêm yết, <strong>chưa trừ khuyến mãi</strong>, chưa gồm bảo hiểm vật chất &amp; phụ kiện
                (cập nhật {ROLLING_COST_UPDATED}). Liên hệ để nhận báo giá lăn bánh đã trừ ưu đãi tháng này.
              </p>
              {cheapest && (
                <div className="mt-5 bg-gray-50 rounded-xl p-4 text-sm text-gray-700">
                  <h3 className="font-black text-[#05141F] mb-2">Cách tính giá lăn bánh {priced[0].name}</h3>
                  <ul className="space-y-1">
                    {[
                      ["Giá niêm yết", cheapest.listPrice],
                      ["Lệ phí trước bạ 10%", cheapest.registrationTax],
                      ["Phí biển số TP.HCM", cheapest.plateFee],
                      ["Phí đường bộ 1 năm", cheapest.roadFee],
                      ["Bảo hiểm TNDS bắt buộc", cheapest.insurance],
                      ["Đăng kiểm (ước tính)", cheapest.inspection],
                    ].map(([label, value]) => (
                      <li key={label as string} className="flex justify-between gap-3">
                        <span>{label}</span>
                        <span className="font-semibold whitespace-nowrap">{formatVnd(value as number)}</span>
                      </li>
                    ))}
                    <li className="flex justify-between gap-3 border-t border-gray-200 pt-2 mt-2 font-black text-[#05141F]">
                      <span>Tổng tạm tính</span>
                      <span className="whitespace-nowrap">~{formatVnd(roundM(cheapest.total))}</span>
                    </li>
                  </ul>
                  <p className="text-xs text-gray-500 mt-3">
                    Mua trả góp: vay tối đa khoảng 80% giá xe, phần còn lại + chi phí lăn bánh là số tiền cần chuẩn bị. Xem{" "}
                    <Link href="/tin-tuc/chi-phi-lan-banh-xe-o-to-tai-tphcm" className="text-[#BB162B] underline">cách tính chi tiết</Link>
                    {" "}và{" "}
                    <Link href="/bang-gia-xe-kia" className="text-[#BB162B] underline">bảng giá tất cả xe Kia</Link>.
                  </p>
                </div>
              )}
            </div>

            {/* Link sang landing giá lăn bánh / trả góp (nếu dòng xe có landing riêng) */}
            {LANDINGS[car.slug] && (
              <Link
                href={LANDINGS[car.slug].href}
                className="flex items-center gap-4 bg-[#BB162B]/5 border border-[#BB162B]/30 hover:border-[#BB162B] rounded-2xl p-5 shadow-sm transition-colors group"
              >
                <div className="w-10 h-10 bg-[#BB162B] rounded-xl flex items-center justify-center shrink-0">
                  <CheckCircle className="text-white" size={18} />
                </div>
                <div className="flex-1">
                  <p className="font-black text-sm text-[#05141F]">{LANDINGS[car.slug].label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Bảng giá · cách tính lăn bánh · trả góp · lái thử</p>
                </div>
                <ChevronRight size={16} className="text-gray-400 group-hover:text-[#BB162B] transition-colors" />
              </Link>
            )}

            {/* Maintenance CTA */}
            <Link
              href="/bao-duong-xe-kia-go-vap"
              className="flex items-center gap-4 bg-white border border-gray-200 hover:border-[#BB162B] rounded-2xl p-5 shadow-sm transition-colors group"
            >
              <div className="w-10 h-10 bg-[#05141F] group-hover:bg-[#BB162B] rounded-xl flex items-center justify-center shrink-0 transition-colors">
                <Wrench className="text-white" size={18} />
              </div>
              <div className="flex-1">
                <p className="font-black text-sm text-[#05141F]">Bảo dưỡng {name} tại Gò Vấp</p>
                <p className="text-xs text-gray-500 mt-0.5">Dịch vụ chính hãng · {site.streetAddress}</p>
              </div>
              <ChevronRight size={16} className="text-gray-400 group-hover:text-[#BB162B] transition-colors" />
            </Link>

            {/* Promotions: ưu đãi theo mùa (có hạn) nếu đang có chiến dịch, không thì danh sách chung */}
            <div
              className={`bg-gradient-to-r ${
                campaign ? (SEASON_STYLE[campaign.theme] ?? SEASON_STYLE["cuoi-nam"]).section : "from-[#05141F] to-[#1a3a5c]"
              } relative overflow-hidden rounded-2xl p-6 text-white`}
            >
              {campaign?.theme === "noel" && (
                <>
                  <Stocking className="absolute top-0 right-4 w-6 h-auto" />
                  <Snowflake className="absolute top-10 right-14 w-4 h-4 text-white/40" />
                  <Snowflake className="absolute bottom-4 right-6 w-6 h-6 text-white/20" />
                </>
              )}
              <h2 className="text-lg font-black mb-1">
                {campaign ? campaign.title : `Khuyến mãi ${currentMonthLabel()}`}
              </h2>
              {campaign && (
                <p className="text-xs text-white/70 mb-3">Áp dụng đến {formatVnDate(campaign.endDate)}</p>
              )}
              {carOffer && (
                <p className={`${(SEASON_STYLE[campaign!.theme] ?? SEASON_STYLE["cuoi-nam"]).chip} text-sm font-black rounded-xl px-4 py-2.5 mb-4`}>
                  🎁 {name}: {carOffer}
                </p>
              )}
              <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 ${campaign ? "" : "mt-3"}`}>
                {(campaign?.items.length ? campaign.items : promotions).map((p, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <CheckCircle size={16} className={`${campaign ? (SEASON_STYLE[campaign.theme] ?? SEASON_STYLE["cuoi-nam"]).accent : "text-[#BB162B]"} mt-0.5 shrink-0`} />
                    <span className="text-sm text-gray-200">{p}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bài tư vấn liên quan: link nội bộ cho SEO + giữ khách lâu hơn */}
            {carPosts.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg font-black text-[#05141F] mb-3">Tư vấn về {name}</h2>
                <ul className="space-y-2">
                  {carPosts.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/tin-tuc/${p.slug}`} className="flex items-start gap-2 text-sm text-gray-700 hover:text-[#BB162B]">
                        <ChevronRight size={16} className="text-[#BB162B] shrink-0 mt-0.5" />
                        <span>{p.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* FAQ */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-black text-[#05141F] mb-1">
                Câu hỏi thường gặp về {name}
                <div className="w-10 h-0.5 bg-[#BB162B] mt-2" />
              </h2>
              <div className="divide-y divide-gray-100">
                {faqs.map((f, i) => (
                  <details key={i} className="group py-3">
                    <summary className="flex items-center justify-between cursor-pointer list-none font-semibold text-sm text-[#05141F]">
                      <span>{f.q}</span>
                      <ChevronRight
                        size={16}
                        className="text-[#BB162B] shrink-0 transition-transform group-open:rotate-90"
                      />
                    </summary>
                    <p className="text-sm text-gray-600 mt-2 leading-relaxed">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <div className="sticky top-[94px]">
              <QuoteForm cars={toCarOptions(cars)} defaultCar={car.slug} page="car_detail" />

              <div className="mt-6 bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <h3 className="font-black text-[#05141F] mb-4 text-sm">Xe khác bạn có thể thích</h3>
                <div className="space-y-3">
                  {otherCars.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/${c.slug}`}
                      className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-colors group"
                    >
                      <div className="relative w-16 h-12 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                        <Image src={c.image} alt={c.name} fill sizes="64px" className="object-contain p-1" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#05141F] group-hover:text-[#BB162B] transition-colors">
                          {c.name}
                        </p>
                        <p className="text-xs text-[#BB162B] font-semibold">Từ {c.startPrice}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
