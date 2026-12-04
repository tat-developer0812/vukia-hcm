import { getSite } from "@/lib/site";
import Link from "next/link";
import Image from "next/image";
import { Phone, CheckCircle, Users, ShieldCheck, Wallet, ChevronRight } from "lucide-react";
import QuoteForm from "@/components/QuoteForm";
import { getCars, cleanCarName, parseVndPrice, toCarOptions } from "@/lib/data";
import type { Metadata } from "next";

const PAGE_URL = "https://www.kiagovaphcm.com/kia-carens-gia-lan-banh-tra-gop-go-vap";
const PUBLISHED = "2026-12-03";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return {
    title: "Kia Carens 7 Chỗ: Giá Lăn Bánh, Trả Góp & Lái Thử tại TP.HCM | Kia Gò Vấp",
    description:
      `Kia Carens – MPV 7 chỗ cho gia đình tại TP.HCM. Bảng giá các phiên bản, báo giá lăn bánh, trả góp tới 80% và lái thử miễn phí tại Kia Gò Vấp – 189 Nguyễn Oanh. Hotline ${site.hotline}.`,
    keywords:
      "kia carens, kia carens hcm, giá kia carens, kia carens giá lăn bánh, kia carens trả góp, kia carens 7 chỗ, mua kia carens tphcm, lái thử kia carens gò vấp",
    alternates: { canonical: PAGE_URL },
    openGraph: {
      title: "Kia Carens 7 Chỗ: Giá Lăn Bánh, Trả Góp & Lái Thử tại TP.HCM",
      description:
        "Kia Carens – MPV 7 chỗ cho gia đình. Bảng giá, báo giá lăn bánh, trả góp 80% & lái thử miễn phí tại Kia Gò Vấp.",
      url: PAGE_URL,
      type: "article",
    },
  };
}

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Trang chủ", item: "https://www.kiagovaphcm.com/" },
    { "@type": "ListItem", position: 2, name: "Kia Carens", item: PAGE_URL },
  ],
};

const reasons = [
  {
    icon: <Users size={20} className="text-[#BB162B]" />,
    title: "7 chỗ thật sự cho cả gia đình",
    body: "Ba hàng ghế, hàng ghế cuối người lớn vẫn ngồi được cho chặng ngắn; gập ghế linh hoạt để chở đồ khi về quê hay đi chơi cuối tuần.",
  },
  {
    icon: <Wallet size={20} className="text-[#BB162B]" />,
    title: "Giá hợp lý trong nhóm xe 7 chỗ",
    body: "Mức giá dễ tiếp cận cho gia đình trẻ và khách chạy dịch vụ ở TP.HCM, chi phí nuôi xe và bảo dưỡng tại đại lý chính hãng rõ ràng.",
  },
  {
    icon: <ShieldCheck size={20} className="text-[#BB162B]" />,
    title: "Bảo hành chính hãng, dịch vụ gần nhà",
    body: "Mua tại Kia Gò Vấp là có xưởng bảo dưỡng ngay showroom 189 Nguyễn Oanh – thuận tiện cho khách Gò Vấp, Quận 12, Bình Thạnh, Tân Bình.",
  },
];

export default async function CarensLandingPage() {
  const site = await getSite();
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "Kia Carens: MPV 7 Chỗ Cho Gia Đình TP.HCM – Giá Lăn Bánh & Trả Góp",
    description:
      "Bảng giá Kia Carens, cách tính lăn bánh, trả góp và đặt lịch lái thử miễn phí tại Kia Gò Vấp.",
    inLanguage: "vi-VN",
    datePublished: PUBLISHED,
    dateModified: PUBLISHED,
    mainEntityOfPage: PAGE_URL,
    author: {
      "@type": "Organization",
      name: "Kia Gò Vấp",
      url: "https://www.kiagovaphcm.com",
    },
    publisher: {
      "@type": "AutoDealer",
      "@id": "https://www.kiagovaphcm.com/#dealer",
      name: "Showroom Ô Tô Kia Gò Vấp",
      telephone: site.tel,
      address: {
        "@type": "PostalAddress",
        streetAddress: site.streetAddress,
        addressLocality: site.locality,
        addressRegion: "TP HCM",
        addressCountry: "VN",
      },
    },
    about: { "@type": "Car", name: "Kia Carens" },
  };
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Kia Carens có mấy chỗ ngồi?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Kia Carens là mẫu MPV 7 chỗ, ba hàng ghế, phù hợp gia đình đông người hoặc chạy dịch vụ tại TP.HCM.",
        },
      },
      {
        "@type": "Question",
        name: "Giá lăn bánh Kia Carens tại TP.HCM gồm những khoản nào?",
        acceptedAnswer: {
          "@type": "Answer",
          text: `Giá lăn bánh = giá xe sau khuyến mãi + lệ phí trước bạ + phí biển số + phí đăng kiểm, bảo trì đường bộ và bảo hiểm trách nhiệm dân sự bắt buộc. Mỗi tháng mức ưu đãi khác nhau, liên hệ Kia Gò Vấp ${site.hotline} để nhận bảng lăn bánh chính xác theo phiên bản.`,
        },
      },
      {
        "@type": "Question",
        name: "Mua Kia Carens trả góp cần trả trước bao nhiêu?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Kia Gò Vấp hỗ trợ vay tới 80% giá trị xe qua ngân hàng liên kết. Số tiền trả trước tùy phiên bản và chi phí lăn bánh; tư vấn viên sẽ tính bảng trả góp chi tiết theo thu nhập của bạn.",
        },
      },
      {
        "@type": "Question",
        name: "Lái thử Kia Carens tại Gò Vấp có mất phí không?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Không. Lái thử Kia Carens hoàn toàn miễn phí tại showroom 189 Nguyễn Oanh, Gò Vấp. Bạn chỉ cần mang giấy phép lái xe hạng B trở lên.",
        },
      },
    ],
  };
  const cars = await getCars();
  const carens = cars.find((c) => c.slug.includes("carens"));
  const carensSlug = carens?.slug ?? "kia-carens";
  const carensName = carens ? cleanCarName(carens.name) : "Kia Carens";
  // Lấy giá thấp/cao nhất từ danh sách phiên bản (chính xác hơn trường startPrice nhập tay)
  const priced = (carens?.variants ?? [])
    .map((v) => ({ v, n: parseVndPrice(v.price) }))
    .filter((x): x is { v: (typeof x)["v"]; n: number } => x.n !== null)
    .sort((x, y) => x.n - y.n);
  const lowPriceText = priced[0]?.v.price ?? carens?.startPrice ?? null;
  const highPriceText = priced.length > 1 ? priced[priced.length - 1].v.price : null;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <div className="min-h-screen bg-gray-50">
        {/* Breadcrumb */}
        <div className="bg-white border-b border-gray-100 px-4 py-3">
          <div className="max-w-7xl mx-auto flex items-center gap-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-[#BB162B]">Trang chủ</Link>
            <ChevronRight size={14} />
            <span className="text-[#05141F] font-semibold">Kia Carens 7 chỗ</span>
          </div>
        </div>

        {/* Hero */}
        <div className="bg-gradient-to-r from-[#05141F] to-[#0d2137] py-14 px-4 text-white">
          <div className="max-w-7xl mx-auto text-center">
            <span className="inline-block bg-[#BB162B] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4">
              MPV 7 chỗ gia đình · TP.HCM
            </span>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-black mb-3 leading-tight">
              Kia Carens 7 Chỗ tại TP.HCM – Giá Lăn Bánh, Trả Góp &amp; Lái Thử
            </h1>
            <div className="w-14 h-1 bg-[#BB162B] mx-auto mt-3 mb-5" />
            <p className="text-gray-300 text-sm md:text-base max-w-2xl mx-auto">
              {carensName} – MPV 7 chỗ rộng rãi cho gia đình. Xem bảng giá các phiên bản, nhận báo giá lăn
              bánh, hỗ trợ trả góp tới 80% và lái thử miễn phí tại{" "}
              <strong className="text-white">Kia Gò Vấp – 189 Nguyễn Oanh</strong>.
            </p>
            {lowPriceText && (
              <p className="mt-5 inline-block bg-white/10 border border-white/20 rounded-full px-5 py-2 text-sm md:text-base font-bold">
                Giá niêm yết từ <span className="text-[#ff5a6e]">{lowPriceText}</span>
              </p>
            )}
            <div className="flex flex-wrap justify-center gap-3 mt-6">
              <a
                href={site.telHref}
                className="flex items-center gap-2 bg-[#BB162B] hover:bg-[#9a1022] text-white px-6 py-3 rounded-full font-bold text-sm transition-colors"
              >
                <Phone size={16} /> Đặt lịch lái thử: {site.hotline}
              </a>
              <a
                href="#dat-lich"
                className="flex items-center gap-2 border border-white/60 text-white hover:bg-white hover:text-[#05141F] px-6 py-3 rounded-full font-bold text-sm transition-colors"
              >
                Đặt lịch online
              </a>
            </div>

            {/* Ảnh xe Carens */}
            {carens?.heroImage && (
              <div className="relative w-full max-w-3xl mx-auto mt-10 aspect-[16/9]">
                <Image
                  src={carens.heroImage}
                  alt={`${carensName} 7 chỗ tại Kia Gò Vấp HCM`}
                  fill
                  sizes="(min-width: 768px) 768px, 100vw"
                  className="object-contain drop-shadow-2xl"
                  quality={90}
                  preload
                />
              </div>
            )}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Article body */}
            <article className="lg:col-span-2 space-y-10">
              <section className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100">
                <p className="text-base text-gray-700 leading-relaxed">
                  <strong>Kia Carens</strong> là lựa chọn được nhiều gia đình TP.HCM cân nhắc khi cần một chiếc{" "}
                  <strong>xe 7 chỗ</strong> giá hợp lý, rộng rãi và dễ lái trong phố. Trang này tổng hợp bảng giá
                  các phiên bản, cách tính giá lăn bánh, phương án trả góp và cách đặt lịch lái thử Carens tại
                  Kia Gò Vấp.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-black text-[#05141F] mb-3">Kia Carens phù hợp với ai?</h2>
                <div className="w-10 h-0.5 bg-[#BB162B] mb-5" />
                <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 space-y-4 text-gray-700 leading-relaxed">
                  <p>
                    Carens thuộc nhóm MPV 7 chỗ cỡ nhỏ, cạnh tranh với Mitsubishi Xpander, Toyota Veloz Cross,
                    Suzuki XL7 và Hyundai Stargazer. Điểm mạnh của Carens là thiết kế hiện đại kiểu SUV, khoang
                    cabin ba hàng ghế linh hoạt và trang bị tiện nghi đầy đủ trong tầm giá.
                  </p>
                  <ul className="space-y-2">
                    {[
                      "Gia đình 5–7 người cần một xe đi phố hằng ngày và về quê dịp lễ, Tết.",
                      "Khách mua xe lần đầu muốn chi phí lăn bánh và nuôi xe vừa phải.",
                      "Khách chạy dịch vụ, đưa đón cần xe 7 chỗ bền, phụ tùng sẵn tại TP.HCM.",
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle size={16} className="text-[#BB162B] mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-black text-[#05141F] mb-3">3 lý do chọn Kia Carens tại Kia Gò Vấp</h2>
                <div className="w-10 h-0.5 bg-[#BB162B] mb-5" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {reasons.map((r, i) => (
                    <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                      <div className="w-10 h-10 bg-[#05141F]/5 rounded-xl flex items-center justify-center mb-3">
                        {r.icon}
                      </div>
                      <h3 className="font-black text-sm text-[#05141F] mb-2">{r.title}</h3>
                      <p className="text-sm text-gray-600 leading-relaxed">{r.body}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-black text-[#05141F] mb-3">Bảng giá Kia Carens tại TP.HCM</h2>
                <div className="w-10 h-0.5 bg-[#BB162B] mb-5" />
                <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 space-y-5 text-gray-700 leading-relaxed">
                  <p>
                    {carensName} có giá niêm yết
                    {lowPriceText ? (
                      <>
                        {" "}từ <strong>{lowPriceText}</strong>
                      </>
                    ) : null}
                    {highPriceText ? (
                      <>
                        {" "}đến <strong>{highPriceText}</strong> cho bản cao nhất
                      </>
                    ) : null}
                    . Giá lăn bánh thực tế tại TP.HCM gồm thêm lệ phí trước bạ, phí biển số, đăng kiểm, bảo trì
                    đường bộ và bảo hiểm bắt buộc, trừ đi khuyến mãi của tháng — để lại số điện thoại để nhận
                    bảng lăn bánh chính xác cho phiên bản bạn chọn.
                  </p>

                  {carens && carens.variants.length > 0 && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm border-collapse">
                        <thead>
                          <tr className="bg-[#05141F] text-white text-left">
                            <th className="px-4 py-3 font-bold rounded-tl-xl">Phiên bản</th>
                            <th className="px-4 py-3 font-bold text-right rounded-tr-xl">Giá niêm yết</th>
                          </tr>
                        </thead>
                        <tbody>
                          {carens.variants.map((v, i) => (
                            <tr key={i} className="border-b border-gray-100 last:border-0">
                              <td className="px-4 py-3 font-medium text-[#05141F]">{v.name}</td>
                              <td className="px-4 py-3 text-right font-bold text-[#BB162B]">{v.price}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {carens?.downPayment && (
                    <p className="text-sm">
                      <strong>Trả góp:</strong> hỗ trợ vay tới 80% giá trị xe, trả trước từ{" "}
                      <strong>{carens.downPayment}</strong> là có thể nhận xe — thủ tục nhanh gọn, hỗ trợ
                      thu cũ đổi mới ngay tại showroom.
                    </p>
                  )}

                  <div className="bg-[#05141F] text-white rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <p className="font-black text-sm">Nhận bảng giá lăn bánh Kia Carens tháng này</p>
                      <p className="text-xs text-gray-300 mt-1">
                        Tư vấn theo phiên bản bạn quan tâm – chỉ trong vài phút.
                      </p>
                    </div>
                    <Link
                      href={`/${carensSlug}`}
                      className="self-start sm:self-auto inline-flex items-center gap-2 bg-[#BB162B] hover:bg-[#9a1022] text-white text-xs font-bold px-4 py-2.5 rounded-full transition-colors"
                    >
                      Xem chi tiết Carens <ChevronRight size={14} />
                    </Link>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-black text-[#05141F] mb-3">Thông tin nhanh Kia Carens</h2>
                <div className="w-10 h-0.5 bg-[#BB162B] mb-5" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: "Số chỗ", value: carens?.specs.seats ? `${carens.specs.seats.replace(/\s*chỗ$/i, "")} chỗ` : "7 chỗ" },
                    { label: "Kiểu xe", value: "MPV 3 hàng ghế" },
                    { label: "Phiên bản", value: carens?.variants.length ? `${carens.variants.length} phiên bản` : "Nhiều phiên bản" },
                    { label: "Nhiên liệu", value: carens?.specs.fuel || "Xăng" },
                  ].map((s, i) => (
                    <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm text-center">
                      <p className="text-[11px] uppercase tracking-wider text-gray-400 mb-1">{s.label}</p>
                      <p className="font-black text-sm text-[#05141F]">{s.value}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-black text-[#05141F] mb-3">Mua Kia Carens tại TP.HCM ở đâu uy tín?</h2>
                <div className="w-10 h-0.5 bg-[#BB162B] mb-5" />
                <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 space-y-4 text-gray-700 leading-relaxed">
                  <p>
                    Nếu bạn đang tìm mua <strong>Kia Carens tại TP.HCM (Sài Gòn)</strong>, showroom{" "}
                    <strong>Kia Gò Vấp – 189 Nguyễn Oanh</strong> là đại lý chính hãng, giao xe tận nơi cho khách
                    ở Gò Vấp, Bình Thạnh, Phú Nhuận, Tân Bình, Quận 12, Thủ Đức và toàn TP.HCM.
                  </p>
                  <ul className="space-y-2">
                    {[
                      "Báo giá lăn bánh Kia Carens minh bạch, đúng khuyến mãi mới nhất tại TP.HCM.",
                      "Hỗ trợ trả góp tới 80%, lãi suất ưu đãi, duyệt hồ sơ nhanh.",
                      "Thu cũ – đổi mới, định giá xe cũ tận nơi trong TP.HCM.",
                      "Đủ màu, giao xe nhanh; lái thử miễn phí tại Gò Vấp hoặc tận nhà.",
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle size={16} className="text-[#BB162B] mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-black text-[#05141F] mb-3">
                  Đặt lịch lái thử Kia Carens tại Kia Gò Vấp
                </h2>
                <div className="w-10 h-0.5 bg-[#BB162B] mb-5" />
                <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 space-y-4 text-gray-700 leading-relaxed">
                  <p>
                    Cách tốt nhất để biết Kia Carens có hợp với gia đình bạn không là cả nhà ngồi thử và lái một quãng đường
                    thực tế. <strong>Kia Gò Vấp</strong> hỗ trợ:
                  </p>
                  <ul className="space-y-2">
                    {[
                      "Lái thử miễn phí, không bắt buộc đặt cọc.",
                      "Đặt lịch theo khung giờ bạn chọn, kể cả cuối tuần.",
                      "Tư vấn trả góp, đổi xe cũ lấy xe mới ngay tại showroom.",
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle size={16} className="text-[#BB162B] mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="bg-gradient-to-r from-[#05141F] to-[#1a3a5c] rounded-xl p-5 text-white">
                    <p className="font-black mb-1">👉 Đặt lịch lái thử Kia Carens ngay hôm nay</p>
                    <p className="text-sm text-gray-300">
                      Để lại số điện thoại ở form bên cạnh hoặc gọi trực tiếp{" "}
                      <a href={site.telHref} className="text-white font-semibold underline">
                        {site.hotline}
                      </a>
                      . Đội ngũ Kia Gò Vấp sẽ xác nhận lịch trong vòng vài giờ.
                    </p>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-black text-[#05141F] mb-3">Câu hỏi thường gặp về Kia Carens</h2>
                <div className="w-10 h-0.5 bg-[#BB162B] mb-5" />
                <div className="space-y-3">
                  {faqJsonLd.mainEntity.map((q, i) => (
                    <details key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm group">
                      <summary className="flex items-center justify-between px-5 py-4 cursor-pointer font-bold text-sm text-[#05141F] list-none">
                        {q.name}
                        <span className="text-[#BB162B] text-lg font-black group-open:rotate-45 transition-transform shrink-0 ml-3">+</span>
                      </summary>
                      <p className="px-5 pb-4 text-sm text-gray-600 leading-relaxed">{q.acceptedAnswer.text}</p>
                    </details>
                  ))}
                </div>
              </section>

              <section className="bg-gradient-to-br from-[#05141F] to-[#0d2137] rounded-2xl p-6 md:p-8 text-white">
                <h3 className="font-black text-lg mb-2">Showroom Kia Gò Vấp</h3>
                <p className="text-gray-300 text-sm mb-1">📍 {site.address}</p>
                <p className="text-gray-300 text-sm mb-1">
                  📞{" "}
                  <a href={site.telHref} className="hover:text-white font-semibold">
                    {site.hotline}
                  </a>
                </p>
                <p className="text-gray-300 text-sm">🕒 Mở cửa {site.hoursShort}</p>
                <div className="flex flex-wrap gap-3 mt-4">
                  <Link
                    href="/dang-ky-lai-thu-xe-kia"
                    className="inline-block text-xs font-bold text-[#BB162B] border border-[#BB162B] px-4 py-1.5 rounded-full hover:bg-[#BB162B] hover:text-white transition-colors"
                  >
                    Trang đăng ký lái thử →
                  </Link>
                  <Link
                    href="/thu-tuc-tra-gop-xe-kia"
                    className="inline-block text-xs font-bold text-white/80 border border-white/40 px-4 py-1.5 rounded-full hover:bg-white hover:text-[#05141F] transition-colors"
                  >
                    Xem thủ tục trả góp →
                  </Link>
                </div>
              </section>
            </article>

            {/* Sidebar */}
            <aside className="lg:col-span-1">
              <div className="sticky top-[94px]" id="dat-lich">
                <QuoteForm
                  cars={toCarOptions(cars)}
                  defaultCar={carensSlug}
                  page="article_carens"
                  title="Nhận báo giá lăn bánh Carens"
                  submitLabel="Nhận báo giá"
                />
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
