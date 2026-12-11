import { Resend } from "resend";
import { channelOf, type Attribution } from "./attribution";
import { getSite } from "./site";

// Thoát ký tự HTML: dữ liệu khách nhập không được chèn thẳng vào email
function esc(v: unknown): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const resend = new Resend(process.env.RESEND_API_KEY);

export interface LeadEmailData {
  name: string;
  phone: string;
  email?: string;
  car?: string;
  note?: string;
  page?: string;
  source?: Attribution | null;
}

export async function sendLeadNotification(lead: LeadEmailData): Promise<void> {
  const site = await getSite();
  const raw = process.env.NOTIFY_EMAIL;
  if (!raw) throw new Error("NOTIFY_EMAIL not set");
  // hỗ trợ nhiều email cách nhau bởi dấu phẩy
  const to = raw.split(",").map((s) => s.trim()).filter(Boolean);
  if (to.length === 0) throw new Error("NOTIFY_EMAIL is empty");

  const carLabel = lead.car || "Chưa chọn";
  const pageLabel: Record<string, string> = {
    homepage: "Trang chủ",
    contact: "Liên hệ",
    test_drive: "Đăng ký lái thử",
    financing: "Trả góp",
    car_detail: "Chi tiết xe",
    maintenance: "Bảo dưỡng",
    article_sportage: "Landing Sportage",
    article_carnival: "Landing Carnival",
    article_carens: "Landing Carens",
    promo_landing: "Trang khuyến mãi",
    price_list: "Bảng giá xe",
    hcm_hub: "Trang Mua xe Kia TP.HCM",
  };
  const pageText = pageLabel[lead.page ?? ""] ?? lead.page ?? "—";
  const touch = lead.source?.last ?? lead.source?.first;
  const channel = lead.source ? channelOf(touch) : "Không rõ";
  const campaign = [touch?.utm_campaign, touch?.utm_term].filter(Boolean).join(" · ");
  const telHref = lead.phone.replace(/[^0-9+]/g, "");

  const from = process.env.RESEND_FROM ?? "KIA HCM <onboarding@resend.dev>";
  await resend.emails.send({
    from,
    to,
    subject: `[Lead mới] ${lead.name.replace(/[\r\n]/g, " ")} – ${carLabel} – ${channel}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <div style="background:#BB162B;padding:20px;text-align:center">
          <h1 style="color:white;margin:0;font-size:20px">Khách hàng mới – KIA Gò Vấp</h1>
        </div>
        <div style="padding:24px;border:1px solid #eee">
          <table style="width:100%;border-collapse:collapse">
            <tr><td style="padding:8px 0;color:#666;width:120px">Họ tên</td><td style="padding:8px 0;font-weight:bold">${esc(lead.name)}</td></tr>
            <tr><td style="padding:8px 0;color:#666">Điện thoại</td><td style="padding:8px 0;font-weight:bold"><a href="tel:${telHref}">${esc(lead.phone)}</a></td></tr>
            ${lead.email ? `<tr><td style="padding:8px 0;color:#666">Email</td><td style="padding:8px 0">${esc(lead.email)}</td></tr>` : ""}
            <tr><td style="padding:8px 0;color:#666">Quan tâm</td><td style="padding:8px 0">${esc(carLabel)}</td></tr>
            ${lead.note ? `<tr><td style="padding:8px 0;color:#666">Ghi chú</td><td style="padding:8px 0">${esc(lead.note)}</td></tr>` : ""}
            <tr><td style="padding:8px 0;color:#666">Kênh</td><td style="padding:8px 0;font-weight:bold">${esc(channel)}${campaign ? `<br><span style="color:#666;font-weight:normal">${esc(campaign)}</span>` : ""}</td></tr>
            <tr><td style="padding:8px 0;color:#666">Gửi từ</td><td style="padding:8px 0">${esc(pageText)}${touch?.landing ? ` <span style="color:#999">(vào web qua ${esc(touch.landing)})</span>` : ""}</td></tr>
            <tr><td style="padding:8px 0;color:#666">Thời gian</td><td style="padding:8px 0">${new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</td></tr>
          </table>
          <div style="margin-top:20px;text-align:center">
            <a href="tel:${telHref}" style="display:inline-block;background:#BB162B;color:white;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:bold">
              Gọi ngay ${esc(lead.phone)}
            </a>
          </div>
        </div>
        <p style="color:#999;font-size:12px;text-align:center;padding:16px">KIA Gò Vấp HCM • ${esc(site.hotline)}</p>
      </div>
    `,
  });
}
