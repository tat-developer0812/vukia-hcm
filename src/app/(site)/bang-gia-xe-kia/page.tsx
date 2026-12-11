import { getSite } from "@/lib/site";
import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import QuoteForm from "@/components/QuoteForm";
import { getCars, cleanCarName, parseVndPrice, currentMonthLabel, toCarOptions } from "@/lib/data";
import { estimateRollingCost, formatVnd, seatsOf, ROLLING_COST_UPDATED } from "@/lib/rolling-cost";

const PAGE_URL = "https://www.kiagovaphcm.com/bang-gia-xe-kia";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const m = currentMonthLabel();
  const title = `Bảng Giá Xe Kia ${m.charAt(0).toUpperCase() + m.slice(1)} – Giá Lăn Bánh Tại TP.HCM`;
  return {
    title,
    description: `Bảng giá niêm yết tất cả dòng xe Kia ${m} và giá lăn bánh tạm tính tại TP.HCM: Morning, Sonet, Seltos, Carens, K3, K5, Sportage, Sorento, Carnival. Báo giá kèm ưu đãi: ${site.hotline}.`,
    alternates: { canonical: PAGE_URL },
    openGraph: { title, url: PAGE_URL, type: "website" },
  };
}

export default async function PriceListPage() {
  const cars = await getCars();
  const month = currentMonthLabel();

  const groups = cars.map((c) => {
    const seats = seatsOf(c.specs.seats);
    const rows = c.variants
      .map((v) => ({ name: v.name, price: parseVndPrice(v.price) }))
      .filter((r): r is { name: string; price: number } => r.price !== null)
      .sort((a, b) => a.price - b.price)
      .map((r) => ({ ...r, rolling: estimateRollingCost(r.price, seats).total }));
    return { car: c, name: cleanCarName(c.name), seats, rows };
  }).filter((g) => g.rows.length);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `Bảng giá xe Kia ${month}`,
      itemListElement: groups.map((g, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Car",
          name: g.name,
          brand: { "@type": "Brand", name: "Kia" },
          url: `https://www.kiagovaphcm.com/${g.car.slug}`,
          image: g.car.image,
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: "VND",
            lowPrice: g.rows[0].price,
            highPrice: g.rows[g.rows.length - 1].price,
            offerCount: g.rows.length,
          },
        },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Trang chủ", item: "https://www.kiagovaphcm.com/" },
        { "@type": "ListItem", position: 2, name: "Bảng giá xe Kia", item: PAGE_URL },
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
            <span className="text-[#05141F] font-semibold">Bảng giá xe Kia</span>
          </div>
        </div>

        <div className="bg-[#05141F] text-white px-4 py-12 text-center">
          <h1 className="text-3xl md:text-4xl font-black">Bảng giá xe Kia {month}</h1>
          <p className="text-gray-300 text-sm mt-3 max-w-2xl mx-auto">
            Giá niêm yết {groups.reduce((n, g) => n + g.rows.length, 0)} phiên bản của {groups.length} dòng xe Kia và giá lăn bánh tạm tính tại TP.HCM.
            Giá thực tế còn trừ khuyến mãi của tháng — nhận báo giá chính xác tại Kia Gò Vấp.
          </p>
          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {groups.map((g) => (
              <a key={g.car.slug} href={`#${g.car.slug}`} className="text-xs font-bold border border-white/30 rounded-full px-3 py-1.5 hover:bg-white hover:text-[#05141F] transition-colors">
                {g.name.replace(/^(new\s+)?kia\s+(new\s+)?/i, "")}
              </a>
            ))}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-6">
            {groups.map((g) => (
              <section key={g.car.slug} id={g.car.slug} className="scroll-mt-28 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="flex items-center gap-4 p-4 md:p-5 border-b border-gray-100">
                  <div className="relative w-24 h-16 shrink-0">
                    <Image src={g.car.image} alt={g.name} fill sizes="96px" className="object-contain" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="font-black text-lg text-[#05141F]">Giá xe {g.name}</h2>
                    <p className="text-xs text-gray-500">{g.seats} chỗ · {g.car.specs.fuel || "Xăng"} · {g.rows.length} phiên bản</p>
                  </div>
                  <Link href={`/${g.car.slug}`} className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-[#BB162B] hover:underline shrink-0">
                    Chi tiết <ChevronRight size={14} />
                  </Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-gray-500 text-left text-xs">
                      <tr>
                        <th className="px-4 py-2.5 font-semibold">Phiên bản</th>
                        <th className="px-4 py-2.5 font-semibold text-right">Giá niêm yết</th>
                        <th className="px-4 py-2.5 font-semibold text-right">Lăn bánh HCM (tạm tính)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {g.rows.map((r) => (
                        <tr key={r.name}>
                          <td className="px-4 py-3 font-medium text-[#05141F]">{r.name}</td>
                          <td className="px-4 py-3 text-right font-bold text-[#BB162B] whitespace-nowrap">{formatVnd(r.price)}</td>
                          <td className="px-4 py-3 text-right text-gray-700 whitespace-nowrap">~{formatVnd(Math.round(r.rolling / 1_000_000) * 1_000_000)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}

            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 md:p-6 text-sm text-gray-700 space-y-3">
              <h2 className="font-black text-lg text-[#05141F]">Giá lăn bánh tạm tính gồm những gì?</h2>
              <p>
                Giá lăn bánh = giá xe + <strong>lệ phí trước bạ 10%</strong> (TP.HCM) + <strong>phí biển số 20 triệu</strong> + phí đường bộ 1 năm
                + bảo hiểm trách nhiệm dân sự bắt buộc + phí đăng kiểm. Bảng trên tính theo giá niêm yết, <strong>chưa trừ khuyến mãi</strong> và
                chưa gồm bảo hiểm vật chất, phụ kiện. Cập nhật {ROLLING_COST_UPDATED}.
              </p>
              <p>
                Xem cách tính chi tiết trong bài{" "}
                <Link href="/tin-tuc/chi-phi-lan-banh-xe-o-to-tai-tphcm" className="text-[#BB162B] font-semibold underline">
                  Chi phí lăn bánh xe ô tô tại TP.HCM
                </Link>
                , ưu đãi đang áp dụng tại{" "}
                <Link href="/khuyen-mai-xe-kia-go-vap" className="text-[#BB162B] font-semibold underline">trang khuyến mãi</Link>
                {" "}và thủ tục vay tại{" "}
                <Link href="/thu-tuc-tra-gop-xe-kia" className="text-[#BB162B] font-semibold underline">trả góp xe Kia</Link>
                . Mua xe ở TP.HCM:{" "}
                <Link href="/mua-xe-kia-tphcm" className="text-[#BB162B] font-semibold underline">mua xe Kia tại TP.HCM</Link>.
              </p>
            </section>
          </div>

          <aside className="lg:col-span-1">
            <div className="lg:sticky lg:top-[94px]">
              <QuoteForm cars={toCarOptions(cars)} page="price_list" title="Nhận báo giá lăn bánh đã trừ ưu đãi" />
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
