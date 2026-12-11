import { getSite } from "@/lib/site";
import Image from "next/image";
import Link from "next/link";
import { Phone, MapPin, CheckCircle, Star, ArrowRight, Shield, Wrench, CreditCard } from "lucide-react";
import HeroSlider from "@/components/HeroSlider";
import QuoteForm from "@/components/QuoteForm";
import { getCars, getPromotions, currentMonthLabel, toCarOptions, toHeroCars } from "@/lib/data";
import { getActiveCampaign } from "@/lib/season";
import SeasonPromo from "@/components/season/SeasonPromo";
import { SnowfallFlakes } from "@/components/season/NoelArt";

const HOME_URL = "https://www.kiagovaphcm.com";

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Showroom KIA Gò Vấp ở đâu?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Showroom KIA Gò Vấp tọa lạc tại 189 Nguyễn Oanh, Phường 10, Quận Gò Vấp, TP HCM. Mở cửa từ 7:30 – 21:00, tất cả các ngày trong tuần.",
      },
    },
    {
      "@type": "Question",
      name: "Đại lý KIA Gò Vấp có bán xe chính hãng không?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Có. KIA Gò Vấp là đại lý chính hãng được ủy quyền bởi THACO – nhà phân phối độc quyền KIA tại Việt Nam. Tất cả xe đều có tem kiểm định và bảo hành chính hãng 5 năm/150.000km.",
      },
    },
    {
      "@type": "Question",
      name: "KIA Gò Vấp có dịch vụ bảo dưỡng xe không?",
      acceptedAnswer: {
        "@type": "Answer",
        text: `Có. Showroom KIA Gò Vấp cung cấp đầy đủ dịch vụ bảo dưỡng định kỳ và sửa chữa chính hãng. Kỹ thuật viên được đào tạo tại KIA Hàn Quốc. Đặt lịch bảo dưỡng tại: ${HOME_URL}/bao-duong-xe-kia-go-vap`,
      },
    },
    {
      "@type": "Question",
      name: "KIA Nguyễn Oanh Gò Vấp có hỗ trợ trả góp không?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Có. Đại lý KIA Nguyễn Oanh hỗ trợ trả góp lên đến 85% giá trị xe, lãi suất ưu đãi, thủ tục đơn giản, duyệt hồ sơ nhanh trong 15 phút, liên kết với 10+ ngân hàng lớn.",
      },
    },
  ],
};

export const metadata = {
  alternates: { canonical: "https://www.kiagovaphcm.com/" },
};

export default async function HomePage() {
  const site = await getSite();
  const [cars, promotions, campaign] = await Promise.all([getCars(), getPromotions(), getActiveCampaign()]);
  const contact = site;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <h1 className="sr-only">Showroom Ô Tô KIA Gò Vấp – Đại Lý KIA Chính Hãng Tại TP HCM</h1>
      <div className="relative">
        <HeroSlider cars={toHeroCars(cars)} />
        {campaign?.theme === "noel" && <SnowfallFlakes fall={560} count={10} />}
      </div>

      {/* Quick CTA bar */}
      <div className="bg-[#BB162B] text-white">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-center gap-6 text-sm font-medium">
          <a href={site.telHref} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Phone size={15} /> Gọi ngay: {site.hotline}
          </a>
          <Link href="/kia-sportage-2026-lai-thu-go-vap" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Star size={15} /> Kia Sportage 2026 – Giá &amp; lái thử Gò Vấp
          </Link>
          <Link href="/kia-carens-gia-lan-banh-tra-gop-go-vap" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Star size={15} /> Kia Carens 7 chỗ – Giá lăn bánh
          </Link>
          <Link href="/mua-xe-kia-tphcm" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Star size={15} /> Mua xe Kia TP.HCM
          </Link>
          <Link href="/bang-gia-xe-kia" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Star size={15} /> Bảng giá xe Kia
          </Link>
          <Link href="/dang-ky-lai-thu-xe-kia" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Star size={15} /> Đăng ký lái thử miễn phí
          </Link>
          <Link href="/thu-tuc-tra-gop-xe-kia" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <CreditCard size={15} /> Trả góp lãi suất thấp
          </Link>
        </div>
      </div>

      {/* Promotions: khối chiến dịch theo mùa nếu đang có, không thì danh sách khuyến mãi chung */}
      {campaign ? (
        <SeasonPromo campaign={campaign} />
      ) : (
        <section className="bg-gradient-to-r from-[#05141F] to-[#0d2137] py-12 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-8">
              <span className="text-[#BB162B] text-xs font-bold uppercase tracking-wider">Ưu đãi {currentMonthLabel()}</span>
              <h2 className="text-2xl md:text-3xl font-black text-white mt-1">Khuyến mãi khi mua xe KIA</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {promotions.map((promo, i) => (
                <div key={i} className="flex items-start gap-3 bg-white/5 rounded-xl p-4 border border-white/10">
                  <CheckCircle size={20} className="text-[#BB162B] shrink-0 mt-0.5" />
                  <span className="text-white text-sm font-medium">{promo}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Cars grid */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-[#BB162B] text-xs font-bold uppercase tracking-wider">Showroom KIA Gò Vấp</span>
            <h2 className="text-3xl md:text-4xl font-black text-[#05141F] mt-2">Dòng xe KIA</h2>
            <div className="w-14 h-1 bg-[#BB162B] mx-auto mt-3" />
            <p className="text-gray-500 mt-4 max-w-xl mx-auto text-sm">
              Khám phá đầy đủ các dòng xe KIA đang có tại đại lý. Giá tốt nhất – ưu đãi hấp dẫn nhất.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {cars.map((car) => (
              <Link
                key={car.slug}
                href={`/${car.slug}`}
                className="car-card bg-white rounded-2xl overflow-hidden border border-gray-100 group shadow-sm"
              >
                <div className="relative h-32 sm:h-48 bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
                  <Image
                    src={car.image}
                    alt={car.name}
                    fill
                    sizes="(min-width: 1024px) 33vw, 50vw"
                    className="object-contain p-3 group-hover:scale-105 transition-transform duration-500"
                    quality={90}
                  />
                  <span className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-[#05141F] text-white text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full font-medium">
                    {car.category === "suv" ? "SUV" : car.category === "sedan" ? "Sedan" : car.category === "mpv" ? "MPV" : "Hatchback"}
                  </span>
                </div>
                <div className="p-3 sm:p-5">
                  <h3 className="font-black text-sm sm:text-lg text-[#05141F] group-hover:text-[#BB162B] transition-colors leading-tight line-clamp-2">
                    {car.name}
                  </h3>
                  <div className="mt-1 sm:mt-2">
                    <p className="text-[10px] sm:text-xs text-gray-500">Giá từ</p>
                    <p className="text-sm sm:text-xl font-black text-[#BB162B]">{car.startPrice}</p>
                  </div>
                  <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5 sm:mt-1 hidden sm:block">
                    Trả trước từ: <span className="font-semibold">{car.downPayment}</span>
                  </p>
                  <div className="mt-2 sm:mt-4 pt-2 sm:pt-4 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-[10px] sm:text-xs text-gray-500 hidden sm:block">{car.specs.seats} chỗ · {car.specs.fuel}</span>
                    <span className="text-[10px] sm:text-xs font-semibold text-[#BB162B] flex items-center gap-1 w-full sm:w-auto justify-center sm:justify-end">
                      Báo giá <ArrowRight size={10} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-[#BB162B] text-xs font-bold uppercase tracking-wider">Đại lý chính hãng tại Gò Vấp</span>
            <h2 className="text-3xl font-black text-[#05141F] mt-2">Vì Sao Chọn KIA Gò Vấp?</h2>
            <div className="w-14 h-1 bg-[#BB162B] mx-auto mt-3" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-8">
            {[
              {
                icon: <Shield className="w-10 h-10 text-[#BB162B]" />,
                title: "Chính hãng 100%",
                desc: "Xe KIA chính hãng THACO nhập khẩu và lắp ráp, đảm bảo chất lượng và bảo hành đầy đủ.",
              },
              {
                icon: <CreditCard className="w-10 h-10 text-[#BB162B]" />,
                title: "Hỗ trợ tài chính",
                desc: "Trả góp lãi suất thấp, thủ tục đơn giản. Hỗ trợ đăng ký và giao xe tận nơi.",
              },
              {
                icon: <Wrench className="w-10 h-10 text-[#BB162B]" />,
                title: "Dịch vụ hậu mãi",
                desc: "Bảo hành 5 năm / 150.000 km. Đội ngũ kỹ thuật viên được đào tạo bởi KIA Hàn Quốc.",
              },
            ].map((item, i) => (
              <div key={i} className="text-center p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-gray-50 hover:bg-red-50 transition-colors group">
                <div className="flex justify-center mb-3">{item.icon}</div>
                <h3 className="font-bold text-sm sm:text-lg text-[#05141F] mb-1 sm:mb-2 group-hover:text-[#BB162B] transition-colors">
                  {item.title}
                </h3>
                <p className="text-gray-500 text-xs sm:text-sm leading-relaxed hidden sm:block">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Service CTA */}
      <section className="py-12 px-4 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              href="/bao-duong-xe-kia-go-vap"
              className="group flex items-center gap-5 bg-gradient-to-r from-[#05141F] to-[#0d2137] rounded-2xl p-6 hover:from-[#0d2137] hover:to-[#1a3a5c] transition-all"
            >
              <div className="w-12 h-12 bg-[#BB162B] rounded-xl flex items-center justify-center shrink-0">
                <Wrench className="text-white" size={22} />
              </div>
              <div>
                <p className="text-white font-black text-lg leading-tight">Bảo dưỡng KIA Gò Vấp</p>
                <p className="text-gray-400 text-xs mt-1">Dịch vụ chính hãng · Đặt lịch ngay</p>
              </div>
              <ArrowRight className="text-[#BB162B] ml-auto shrink-0 group-hover:translate-x-1 transition-transform" size={20} />
            </Link>
            <Link
              href="/gioi-thieu-kia-go-vap"
              className="group flex items-center gap-5 bg-gray-50 border border-gray-200 rounded-2xl p-6 hover:border-[#BB162B] hover:bg-red-50 transition-all"
            >
              <div className="w-12 h-12 bg-[#05141F] rounded-xl flex items-center justify-center shrink-0">
                <Shield className="text-white" size={22} />
              </div>
              <div>
                <p className="text-[#05141F] font-black text-lg leading-tight">Giới thiệu showroom</p>
                <p className="text-gray-500 text-xs mt-1">Đại lý KIA chính hãng · 189 Nguyễn Oanh</p>
              </div>
              <ArrowRight className="text-gray-400 ml-auto shrink-0 group-hover:text-[#BB162B] group-hover:translate-x-1 transition-all" size={20} />
            </Link>
          </div>
        </div>
      </section>

      {/* Quote + Contact */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <div>
            <span className="text-[#BB162B] text-xs font-bold uppercase tracking-wider">Liên hệ ngay</span>
            <h2 className="text-3xl font-black text-[#05141F] mt-2 mb-6">Tư Vấn & Báo Giá</h2>
            <QuoteForm cars={toCarOptions(cars)} page="homepage" />
          </div>
          <div>
            <span className="text-[#BB162B] text-xs font-bold uppercase tracking-wider">Showroom KIA Gò Vấp</span>
            <h2 className="text-3xl font-black text-[#05141F] mt-2 mb-2">Địa Chỉ KIA Nguyễn Oanh</h2>
            <p className="text-gray-500 text-sm mb-6">
              Showroom KIA tọa lạc tại <strong>189 Nguyễn Oanh, Phường 10, Quận Gò Vấp</strong> – trung tâm của quận Gò Vấp, dễ dàng tiếp cận từ Bình Thạnh, Tân Bình và trung tâm TP HCM.
            </p>
            <div className="space-y-4 mb-6">
              <div className="flex items-start gap-4 p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
                <MapPin className="text-[#BB162B] mt-1 shrink-0" size={22} />
                <div>
                  <p className="font-bold text-sm text-[#05141F]">{contact.fullName}</p>
                  <p className="text-gray-500 text-sm mt-1">{contact.address}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
                <Phone className="text-[#BB162B] shrink-0" size={22} />
                <div>
                  <p className="text-xs text-gray-500">Hotline tư vấn ({contact.consultant})</p>
                  <a href={site.telHref} className="font-black text-2xl text-[#BB162B] hover:opacity-80 transition-opacity">
                    {contact.hotline}
                  </a>
                </div>
              </div>
            </div>
            <div className="rounded-2xl overflow-hidden h-52 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
              <div className="text-center">
                <MapPin className="text-[#BB162B] mx-auto mb-2" size={36} />
                <p className="text-sm font-semibold text-[#05141F]">189 Nguyễn Oanh</p>
                <p className="text-xs text-gray-500 mt-1">Phường 10, Quận Gò Vấp, TP HCM</p>
                <a
                  href={site.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#BB162B] font-bold mt-2 inline-block border border-[#BB162B] px-3 py-1 rounded-full hover:bg-[#BB162B] hover:text-white transition-colors"
                >
                  Xem Google Maps →
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
