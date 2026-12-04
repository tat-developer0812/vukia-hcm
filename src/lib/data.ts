import type { Site } from "./site-shared";
import { client } from "../sanity/client";

export interface CarVariant {
  name: string;
  price: string; // đã định dạng, VD "548.000.000 đ"
  priceValue?: number; // VND
}

export interface Car {
  slug: string;
  name: string;
  shortName: string;
  startPrice: string;
  downPayment: string;
  image: string;
  heroImage: string;
  variants: CarVariant[];
  category: "suv" | "sedan" | "mpv" | "hatchback";
  description: string;
  specs: {
    engine: string;
    power: string;
    torque: string;
    transmission: string;
    seats: string;
    fuel: string;
  };
  updatedAt: string;
}

export interface Contact {
  name: string;
  fullName: string;
  address: string;
  hotline: string;
  phone: string;
  email: string;
  hours: string;
  consultant: string;
  mapEmbed: string;
}

// "1.239.000.000 đ" -> 1239000000. Trả null nếu không parse được.
export function parseVndPrice(s: string | undefined | null): number | null {
  if (!s) return null;
  const digits = s.replace(/\D/g, "");
  if (!digits) return null;
  const n = Number(digits);
  return Number.isFinite(n) && n > 0 ? n : null;
}

// Chuẩn hóa tên xe: bỏ khoảng trắng thừa/lặp (dữ liệu có " KIA New  Seltos").
export function cleanCarName(name: string): string {
  return name.replace(/\s+/g, " ").trim();
}

// Nhãn tháng hiện tại dạng "tháng M/YYYY" cho phần khuyến mãi (tránh hardcode lỗi thời).
export function currentMonthLabel(): string {
  const d = new Date();
  return `tháng ${d.getMonth() + 1}/${d.getFullYear()}`;
}

// Dựng FAQ động theo dữ liệu từng xe (hiển thị + dùng cho FAQPage schema).
export function buildCarFaqs(car: Car, site: Site, rollingFrom?: number): { q: string; a: string }[] {
  const name = cleanCarName(car.name);
  const faqs: { q: string; a: string }[] = [];

  // 1) Giá
  const prices = car.variants.map((v) => parseVndPrice(v.price)).filter((n): n is number => n !== null);
  const topVariant = car.variants.length
    ? car.variants.reduce((a, b) => ((parseVndPrice(b.price) ?? 0) > (parseVndPrice(a.price) ?? 0) ? b : a))
    : null;
  const rangeText =
    prices.length > 1 && topVariant ? ` đến ${topVariant.price} cho bản cao nhất` : "";
  faqs.push({
    q: `Giá xe ${name} bao nhiêu?`,
    a: `${name} có giá niêm yết từ ${car.startPrice}${rangeText}. Giá lăn bánh tại TP.HCM còn tùy phiên bản, mức khuyến mãi từng tháng và phí trước bạ — liên hệ KIA Gò Vấp ${site.hotline} để nhận báo giá lăn bánh chính xác.`,
  });

  // 1b) Giá lăn bánh (tạm tính TP.HCM)
  if (rollingFrom) {
    faqs.push({
      q: `Giá lăn bánh ${name} tại TP.HCM bao nhiêu?`,
      a: `Giá lăn bánh ${name} tại TP.HCM tạm tính từ khoảng ${formatVnd(rollingFrom)} cho bản thấp nhất, gồm giá xe, lệ phí trước bạ 10%, phí biển số 20 triệu, phí đường bộ, bảo hiểm bắt buộc và đăng kiểm — chưa trừ khuyến mãi. Gọi ${site.hotline} để nhận giá lăn bánh đã trừ ưu đãi tháng này.`,
    });
  }

  // 2) Phiên bản
  if (car.variants.length) {
    faqs.push({
      q: `${name} có mấy phiên bản?`,
      a: `${name} hiện có ${car.variants.length} phiên bản: ${car.variants.map((v) => v.name).join(", ")}.`,
    });
  }

  // 3) Thông số
  const specBits: string[] = [];
  if (car.specs.seats) specBits.push(`${car.specs.seats} chỗ`);
  if (car.specs.engine) specBits.push(`động cơ ${car.specs.engine}`);
  if (car.specs.transmission) specBits.push(`hộp số ${car.specs.transmission}`);
  if (car.specs.fuel) specBits.push(`nhiên liệu ${car.specs.fuel}`);
  if (specBits.length) {
    faqs.push({
      q: `${name} có mấy chỗ ngồi và dùng động cơ gì?`,
      a: `${name} ${specBits.join(", ")}.`,
    });
  }

  // 4) Trả góp
  faqs.push({
    q: `Mua ${name} trả góp tại Gò Vấp như thế nào?`,
    a: `KIA Gò Vấp hỗ trợ trả góp tới 80% giá trị xe qua các ngân hàng liên kết${
      car.downPayment ? `, trả trước từ ${car.downPayment}` : ""
    }. Thủ tục nhanh gọn, hỗ trợ đổi xe cũ lấy xe mới ngay tại showroom ${site.streetAddress}.`,
  });

  // 5) Lái thử
  faqs.push({
    q: `Lái thử ${name} ở đâu tại TP.HCM?`,
    a: `Bạn có thể đăng ký lái thử ${name} miễn phí tại showroom KIA Gò Vấp – ${site.streetAddress}, ${site.locality}. Gọi ${site.hotline} để đặt lịch hoặc yêu cầu lái thử tận nhà.`,
  });

  return faqs;
}

const CARS_QUERY = `*[_type == "car"] | order(order asc, shortName asc) {
  "slug": slug.current,
  name,
  shortName,
  startPrice,
  downPayment,
  "image": coalesce(imageAsset.asset->url, image),
  "heroImage": coalesce(heroImageAsset.asset->url, heroImage),
  category,
  description,
  "variants": variants[]{ name, price, priceValue },
  specs,
  "updatedAt": _updatedAt
}`;

const EMPTY_SPECS: Car["specs"] = {
  engine: "",
  power: "",
  torque: "",
  transmission: "",
  seats: "",
  fuel: "",
};

const PROMOTIONS_QUERY = `*[_id == "promotions"][0].items`;

const CONTACT_QUERY = `*[_id == "contact"][0]{
  name, fullName, address, hotline, phone, email, hours, consultant, mapEmbed
}`;

const CARS_OPTS = { next: { revalidate: 60, tags: ["cars"] } };
const PROMOTIONS_OPTS = { next: { revalidate: 60, tags: ["promotions"] } };
const CONTACT_OPTS = { next: { revalidate: 60, tags: ["contact"] } };

type RawCar = Omit<Car, "variants" | "specs" | "updatedAt"> & {
  variants: CarVariant[] | null;
  specs: Car["specs"] | null;
  updatedAt: string | null;
};

/** 548000000 → "548 triệu"; 1225000000 → "1,225 tỷ" */
export function formatPriceShort(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(3).replace(/\.?0+$/, "").replace(".", ",")} tỷ`;
  return `${Math.round(n / 1_000_000)} triệu`;
}

export function formatVnd(n: number): string {
  return `${n.toLocaleString("vi-VN")} đ`;
}

/** Dữ liệu xe tối thiểu cho thành phần chạy trên trình duyệt (menu, form) — tránh nhúng cả danh sách xe vào HTML. */
export type CarOption = Pick<Car, "slug" | "name" | "shortName" | "startPrice">;
export const toCarOptions = (cars: Car[]): CarOption[] =>
  cars.map(({ slug, name, shortName, startPrice }) => ({ slug, name, shortName, startPrice }));

/** Dữ liệu cho banner trang chủ. */
export type HeroCar = Pick<Car, "slug" | "name" | "description" | "startPrice" | "downPayment" | "heroImage">;
export const toHeroCars = (cars: Car[]): HeroCar[] =>
  cars.map(({ slug, name, description, startPrice, downPayment, heroImage }) => ({ slug, name, description, startPrice, downPayment, heroImage }));

export async function getCars(): Promise<Car[]> {
  const cars = await client.fetch<RawCar[]>(CARS_QUERY, {}, CARS_OPTS);
  return (cars ?? []).map((c) => {
    // Giá chuẩn là priceValue (số); dữ liệu cũ dạng chữ vẫn đọc được để không vỡ trang
    const variants = (c.variants ?? []).map((v) => {
      const value = typeof v.priceValue === "number" && v.priceValue > 0 ? v.priceValue : parseVndPrice(v.price);
      return { name: cleanCarName(v.name ?? ""), price: value ? formatVnd(value) : v.price ?? "", priceValue: value ?? undefined };
    });
    const values = variants.map((v) => v.priceValue).filter((n): n is number => typeof n === "number");
    return {
      ...c,
      name: cleanCarName(c.name ?? ""),
      shortName: cleanCarName(c.shortName ?? ""),
      // "Giá từ" luôn = phiên bản rẻ nhất → không còn lệch giữa ô "giá từ" và bảng phiên bản
      startPrice: values.length ? formatVnd(Math.min(...values)) : c.startPrice,
      variants,
      specs: c.specs ?? EMPTY_SPECS,
      updatedAt: c.updatedAt ?? new Date().toISOString(),
    };
  });
}

export async function getPromotions(): Promise<string[]> {
  const items = await client.fetch<string[] | null>(PROMOTIONS_QUERY, {}, PROMOTIONS_OPTS);
  return items ?? [];
}

export async function getContact(): Promise<Contact> {
  const data = await client.fetch<Contact | null>(CONTACT_QUERY, {}, CONTACT_OPTS);
  return (
    data ?? {
      name: "",
      fullName: "",
      address: "",
      hotline: "",
      phone: "",
      email: "",
      hours: "",
      consultant: "",
      mapEmbed: "",
    }
  );
}
