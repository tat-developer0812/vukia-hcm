// Ghi nhận khách đến từ đâu (Google Ads, Google tự nhiên, Facebook...) để gắn vào lead.
// Lưu 2 mốc trong localStorage:
//   - first touch: lần đầu tiên khách vào web (không ghi đè)
//   - last touch : lần gần nhất khách vào từ một nguồn bên ngoài (có tham số quảng cáo hoặc referrer ngoài site)
// Không chứa thông tin định danh, chỉ là tham số URL + domain giới thiệu.

const FIRST_KEY = "kia_ft";
const LAST_KEY = "kia_lt";
const TTL_MS = 90 * 24 * 60 * 60 * 1000; // 90 ngày, khớp cửa sổ chuyển đổi của Google Ads

export const AD_PARAMS = [
  "gclid",
  "gbraid",
  "wbraid",
  "fbclid",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;

export type Touch = Partial<Record<(typeof AD_PARAMS)[number], string>> & {
  landing?: string; // trang vào đầu tiên của lượt truy cập
  ref?: string; // domain giới thiệu (google.com, facebook.com...)
  ts?: number;
};

export interface Attribution {
  first?: Touch;
  last?: Touch;
}

function read(key: string): Touch | undefined {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return undefined;
    const t = JSON.parse(raw) as Touch;
    if (!t.ts || Date.now() - t.ts > TTL_MS) return undefined;
    return t;
  } catch {
    return undefined;
  }
}

function write(key: string, t: Touch) {
  try {
    localStorage.setItem(key, JSON.stringify(t));
  } catch {
    // localStorage bị chặn → bỏ qua
  }
}

function externalReferrerHost(): string | undefined {
  try {
    if (!document.referrer) return undefined;
    const host = new URL(document.referrer).hostname.replace(/^www\./, "");
    const self = window.location.hostname.replace(/^www\./, "");
    return host && host !== self ? host : undefined;
  } catch {
    return undefined;
  }
}

/** Gọi mỗi lần đổi trang. Chỉ ghi khi đây là lượt vào mới từ bên ngoài. */
export function captureAttribution(): void {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  const touch: Touch = {};
  for (const p of AD_PARAMS) {
    const v = params.get(p);
    if (v) touch[p] = v.slice(0, 255);
  }
  const ref = externalReferrerHost();
  if (ref) touch.ref = ref;

  const hasSignal = Object.keys(touch).length > 0;
  const first = read(FIRST_KEY);

  // Không có tham số + không có referrer ngoài = điều hướng nội bộ hoặc gõ thẳng.
  // Gõ thẳng lần đầu vẫn cần first touch (nguồn = direct).
  if (!hasSignal && first) return;

  touch.landing = window.location.pathname.slice(0, 255);
  touch.ts = Date.now();

  if (!first) write(FIRST_KEY, touch);
  if (hasSignal || !read(LAST_KEY)) write(LAST_KEY, touch);
}

export function getAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  return { first: read(FIRST_KEY), last: read(LAST_KEY) };
}

/** Tham số quảng cáo có trên URL hiện tại (để ghi kèm pageview). */
export function currentAdParams(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const out: Record<string, string> = {};
  for (const p of AD_PARAMS) {
    const v = params.get(p);
    if (v) out[p] = v.slice(0, 255);
  }
  return out;
}

const SEARCH_ENGINES = /(^|\.)(google\.[a-z.]+|bing\.com|yahoo\.com|coccoc\.com|duckduckgo\.com)$/;
const SOCIAL = /(^|\.)(facebook\.com|fb\.com|instagram\.com|zalo\.me|zaloapp\.com|tiktok\.com|youtube\.com)$/;

/** Phân loại kênh dễ đọc. Dùng được cả ở server (email, admin) lẫn client. */
export function channelOf(t?: Touch | null): string {
  if (!t) return "Không rõ";
  const medium = (t.utm_medium ?? "").toLowerCase();
  const source = (t.utm_source ?? "").toLowerCase();
  if (t.gclid || t.gbraid || t.wbraid || (source.includes("google") && /cpc|ppc|paid/.test(medium)))
    return "Google Ads";
  if (t.fbclid && /cpc|paid|ads/.test(medium)) return "Facebook Ads";
  if (/cpc|ppc|paid/.test(medium)) return `Quảng cáo (${t.utm_source ?? "?"})`;
  if (t.utm_source) return `Chiến dịch: ${t.utm_source}${t.utm_medium ? ` / ${t.utm_medium}` : ""}`;
  // Android Google app gửi referrer dạng android-app://com.google.android.googlequicksearchbox
  if (t.ref && (SEARCH_ENGINES.test(t.ref) || t.ref.includes("googlequicksearchbox")))
    return `Tìm kiếm tự nhiên (${t.ref})`;
  if (t.fbclid || (t.ref && SOCIAL.test(t.ref))) return `Mạng xã hội (${t.ref ?? "facebook"})`;
  if (t.ref) return `Giới thiệu (${t.ref})`;
  return "Truy cập trực tiếp";
}

/** Làm sạch dữ liệu attribution client gửi lên: chỉ giữ khóa hợp lệ, cắt độ dài. */
export function sanitizeAttribution(input: unknown): Attribution | null {
  if (!input || typeof input !== "object") return null;
  const clean = (t: unknown): Touch | undefined => {
    if (!t || typeof t !== "object") return undefined;
    const src = t as Record<string, unknown>;
    const out: Touch = {};
    for (const k of [...AD_PARAMS, "landing", "ref"] as const) {
      const v = src[k];
      if (typeof v === "string" && v.trim()) out[k] = v.trim().slice(0, 255);
    }
    if (typeof src.ts === "number" && Number.isFinite(src.ts)) out.ts = src.ts;
    return Object.keys(out).length ? out : undefined;
  };
  const a = input as Record<string, unknown>;
  const res: Attribution = { first: clean(a.first), last: clean(a.last) };
  return res.first || res.last ? res : null;
}
