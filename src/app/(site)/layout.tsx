import { getActiveCampaign } from "@/lib/season";
import { SeasonProvider } from "@/context/SeasonContext";
import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import QuoteModal from "@/components/QuoteModal";
import { ModalProvider } from "@/context/ModalContext";
import { getCars, toCarOptions } from "@/lib/data";
import { getSite, SITE_URL, type Site } from "@/lib/site";
import { SiteProvider } from "@/context/SiteContext";
import FloatingContact from "@/components/FloatingContact";
import PageViewTracker from "@/components/PageViewTracker";


export async function generateMetadata(): Promise<Metadata> {
  const [site, cars] = await Promise.all([getSite(), getCars()]);
  const siteTitle = `KIA Gò Vấp HCM – Đại Lý KIA Chính Hãng | ${site.hotline}`;
  const siteDescription = `Showroom Kia TP.HCM (Sài Gòn) tại Gò Vấp: giá lăn bánh Seltos, Sonet, Carens, Sportage, Carnival; trả góp 80%, lái thử miễn phí. Gọi ${site.hotline}`; // ≤ 155 ký tự để Google không cắt
  const ogImage = cars.find((c) => c.slug === "new-kia-seltos")?.heroImage ?? cars[0]?.heroImage;
  return {
  title: siteTitle,
  description: siteDescription,
  keywords: "KIA Gò Vấp, đại lý KIA HCM, mua xe KIA, KIA Seltos, KIA Sonet, KIA Carens",
  verification: { google: "rfHNUkXMO37XwoZ7lfhEw0rWeZfsEIc7U3MSx03TN2w" },
  robots: { index: true, follow: true },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/favicon.ico" }],
    shortcut: "/favicon.ico",
    apple: "/favicon.svg",
  },
  openGraph: {
    title: "KIA Gò Vấp HCM – Đại Lý KIA Chính Hãng",
    description: siteDescription,
    url: SITE_URL,
    siteName: "KIA Gò Vấp HCM",
    locale: "vi_VN",
    type: "website",
    images: [
      {
        url: ogImage ?? `${SITE_URL}/favicon.svg`,
        alt: "Showroom Ô Tô KIA Gò Vấp HCM",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "KIA Gò Vấp HCM – Đại Lý KIA Chính Hãng",
    description: siteDescription,
    images: ogImage ? [ogImage] : [],
  },
};
}

function dealerJsonLd(site: Site, image?: string) {
  return {
  "@context": "https://schema.org",
  "@type": "AutoDealer",
  "@id": `${SITE_URL}/#dealer`,
  name: site.fullName,
  alternateName: ["KIA Gò Vấp", "Đại lý KIA Gò Vấp", "KIA Nguyễn Oanh"],
  url: SITE_URL,
  image,
  sameAs: [
    site.mapUrl,
    site.zaloUrl,
  ],
  telephone: site.tel,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.streetAddress,
    addressLocality: site.locality,
    addressRegion: "TP HCM",
    addressCountry: "VN",
    postalCode: "70000",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 10.8326,
    longitude: 106.6648,
  },
  hasMap: site.mapUrl,
  openingHours: site.openingHoursSchema,
  priceRange: "$$",
  areaServed: ["Gò Vấp", "Bình Thạnh", "Tân Bình", "Phú Nhuận", "TP HCM"],
  currenciesAccepted: "VND",
  paymentAccepted: "Tiền mặt, Chuyển khoản, Trả góp",
  };
}

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@id": `${SITE_URL}/#website`,
  publisher: { "@id": `${SITE_URL}/#dealer` },
  "@type": "WebSite",
  name: "KIA Gò Vấp HCM",
  url: SITE_URL,
  inLanguage: "vi-VN",
};

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [cars, site, campaign] = await Promise.all([getCars(), getSite(), getActiveCampaign()]);
  const ogImage = cars.find((c) => c.slug === "new-kia-seltos")?.heroImage;

  return (
    <>
      <link rel="llms" href="/llms.txt" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(dealerJsonLd(site, ogImage)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <SiteProvider site={site}>
      <SeasonProvider campaign={campaign}>
      <ModalProvider>
        <PageViewTracker />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-0 focus:left-0 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#BB162B] focus:text-white focus:font-bold focus:text-sm"
        >
          Bỏ qua nội dung chính
        </a>
        <Header cars={toCarOptions(cars)} />
        <main id="main-content" className="pt-[90px]">{children}</main>
        <Footer />

        <FloatingContact />

        <QuoteModal cars={toCarOptions(cars)} />
      </ModalProvider>
      </SeasonProvider>
      </SiteProvider>
    </>
  );
}
