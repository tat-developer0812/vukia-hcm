import { createHmac, timingSafeEqual } from "node:crypto";

// Đăng nhập admin bằng cookie httpOnly thay cho ?key= trên URL
// (key trên URL bị lưu lại trong lịch sử trình duyệt, log, và lộ khi gửi link).
// Cookie chứa HMAC của ADMIN_KEY, không chứa key gốc. Đổi ADMIN_KEY => mọi phiên cũ tự hết hiệu lực.

export const ADMIN_COOKIE = "kia_admin";
export const ADMIN_COOKIE_MAX_AGE = 30 * 24 * 60 * 60; // 30 ngày

function adminKey(): string | null {
  const k = process.env.ADMIN_KEY;
  return k && k.length >= 16 ? k : null;
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export function sessionToken(): string | null {
  const k = adminKey();
  return k ? createHmac("sha256", k).update("kia-admin-session-v1").digest("hex") : null;
}

export function checkPassword(input: unknown): boolean {
  const k = adminKey();
  return !!k && typeof input === "string" && safeEqual(input, k);
}

export function isValidSession(cookieValue: string | undefined): boolean {
  const t = sessionToken();
  return !!t && !!cookieValue && safeEqual(cookieValue, t);
}
