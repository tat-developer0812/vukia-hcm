// Thông tin showroom dùng chung (client + server). Nguồn: Sanity "Thông tin liên hệ".
export interface Site {
  name: string;
  fullName: string;
  hotline: string; // hiển thị: 0931.456.204
  tel: string; // chỉ số: 0931456204
  telHref: string; // tel:0931456204
  zaloUrl: string;
  email: string;
  consultant: string;
  address: string; // đầy đủ
  streetAddress: string;
  locality: string;
  hours: string;
  hoursShort: string;
  openingHoursSchema: string;
  mapUrl: string;
  mapEmbed: string;
}

export const SITE_URL = "https://www.kiagovaphcm.com";

// Giá trị dự phòng khi Sanity lỗi / chưa nhập — web không bao giờ thiếu số điện thoại.
export const SITE_FALLBACK = {
  name: "Showroom Ô Tô KIA Gò Vấp",
  fullName: "Showroom Ô Tô KIA Gò Vấp - TP HCM",
  hotline: "0931.456.204",
  zalo: "",
  email: "",
  consultant: "Vũ",
  address: "189 Nguyễn Oanh, Phường 10, Quận Gò Vấp, TP HCM",
  streetAddress: "189 Nguyễn Oanh",
  locality: "Phường 10, Quận Gò Vấp",
  hours: "7:30 - 21:00 (Tất cả các ngày trong tuần)",
  hoursShort: "7:30 – 21:00 · Thứ 2 – CN",
  openingHoursSchema: "Mo-Su 07:30-21:00",
  mapUrl: "https://maps.app.goo.gl/UUAFA73y673nzSfb8",
  mapEmbed: "",
};

export function buildSite(raw: Partial<Record<keyof typeof SITE_FALLBACK, string | null>> | null): Site {
  const v = (k: keyof typeof SITE_FALLBACK) => (raw?.[k]?.trim() || SITE_FALLBACK[k]);
  const hotline = v("hotline");
  const tel = hotline.replace(/[^\d+]/g, "");
  const zalo = (raw?.zalo?.trim() || hotline).replace(/\D/g, "");
  return {
    name: v("name"),
    fullName: v("fullName"),
    hotline,
    tel,
    telHref: `tel:${tel}`,
    zaloUrl: `https://zalo.me/${zalo}`,
    email: v("email"),
    consultant: v("consultant"),
    address: v("address"),
    streetAddress: v("streetAddress"),
    locality: v("locality"),
    hours: v("hours"),
    hoursShort: v("hoursShort"),
    openingHoursSchema: v("openingHoursSchema"),
    mapUrl: v("mapUrl"),
    mapEmbed: v("mapEmbed"),
  };
}

/** Địa chỉ schema.org dùng chung cho mọi JSON-LD. */
export function postalAddress(site: Site) {
  return {
    "@type": "PostalAddress",
    streetAddress: site.streetAddress,
    addressLocality: site.locality,
    addressRegion: "TP HCM",
    addressCountry: "VN",
  };
}

/** Tham chiếu tới thực thể đại lý (khai báo đầy đủ ở layout) + các trường chính. */
export function dealerRef(site: Site) {
  return {
    "@type": "AutoDealer",
    "@id": `${SITE_URL}/#dealer`,
    name: site.fullName,
    telephone: site.tel,
    address: postalAddress(site),
  };
}
