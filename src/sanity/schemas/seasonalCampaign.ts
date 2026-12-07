import { defineType, defineField } from "sanity";

// Chiến dịch theo mùa (cuối năm, Tết, khai xuân...). Web tự chọn chiến dịch đang hiệu lực theo ngày (giờ VN).
// Chỉ bản đã PUBLISH mới hiện lên web; bản nháp (Draft) dùng để chuẩn bị trước.
export const seasonalCampaign = defineType({
  name: "seasonalCampaign",
  title: "Chiến dịch theo mùa",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Tên chiến dịch",
      type: "string",
      description: "Hiện trên web, VD: Ưu đãi cuối năm 2026",
      validation: (Rule) => Rule.required().max(60),
    }),
    defineField({
      name: "theme",
      title: "Giao diện",
      type: "string",
      options: {
        list: [
          { title: "Giáng sinh / Noel (xanh thông – đỏ, tuyết rơi)", value: "noel" },
          { title: "Cuối năm (đỏ – vàng)", value: "cuoi-nam" },
          { title: "Đón Tết (đỏ – vàng, hoa mai)", value: "tet" },
          { title: "Tết – chúc mừng năm mới / mở cửa xuyên Tết", value: "nghi-tet" },
          { title: "Khai xuân (vàng, hoa đào)", value: "khai-xuan" },
        ],
        layout: "radio",
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "enabled",
      title: "Đang bật",
      type: "boolean",
      description:
        "Tắt để ẩn chiến dịch này ngay (web tự chuyển sang chiến dịch khác đang trong thời gian chạy, hoặc về giao diện thường). Web cập nhật trong ~1 phút.",
      initialValue: true,
    }),
    defineField({
      name: "startDate",
      title: "Ngày bắt đầu",
      type: "date",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "endDate",
      title: "Ngày kết thúc (hết ngày này tự tắt)",
      type: "date",
      validation: (Rule) =>
        Rule.required().custom((end, ctx) => {
          const start = (ctx.document as { startDate?: string } | undefined)?.startDate;
          return !start || !end || end >= start ? true : "Ngày kết thúc phải sau ngày bắt đầu";
        }),
    }),
    defineField({
      name: "barText",
      title: "Dòng chữ trên thanh đầu trang",
      type: "string",
      description: "Ngắn gọn, VD: Ưu đãi cuối năm 2026 – áp dụng đến 31/12",
      validation: (Rule) => Rule.required().max(90),
    }),
    defineField({
      name: "countdownTo",
      title: "Đếm ngược đến (tùy chọn)",
      type: "datetime",
      description: "Để trống nếu không cần đếm ngược",
    }),
    defineField({
      name: "countdownLabel",
      title: "Chữ đếm ngược",
      type: "string",
      description: "Dùng {n} cho số ngày, VD: Còn {n} ngày nhận xe trước Tết",
      initialValue: "Còn {n} ngày",
    }),
    defineField({
      name: "ctaLabel",
      title: "Chữ trên nút",
      type: "string",
      initialValue: "Nhận báo giá",
      validation: (Rule) => Rule.max(30),
    }),
    defineField({
      name: "headline",
      title: "Tiêu đề khối ưu đãi (trang chủ, trang khuyến mãi)",
      type: "string",
      validation: (Rule) => Rule.required().max(90),
    }),
    defineField({
      name: "items",
      title: "Ưu đãi chung",
      type: "array",
      of: [{ type: "string" }],
      description: "Chỉ ghi ưu đãi đã được showroom xác nhận",
      validation: (Rule) => Rule.min(1),
    }),
    defineField({
      name: "carOffers",
      title: "Ưu đãi theo dòng xe",
      type: "array",
      of: [
        {
          type: "object",
          name: "carOffer",
          fields: [
            defineField({ name: "car", title: "Dòng xe", type: "reference", to: [{ type: "car" }], validation: (Rule) => Rule.required() }),
            defineField({ name: "text", title: "Ưu đãi", type: "string", validation: (Rule) => Rule.required().max(140) }),
          ],
          preview: { select: { title: "car.name", subtitle: "text" } },
        },
      ],
    }),
    defineField({
      name: "formTitle",
      title: "Tiêu đề form báo giá",
      type: "string",
      description: "VD: Nhận báo giá – giao xe trước Tết",
      validation: (Rule) => Rule.max(60),
    }),
    defineField({
      name: "afterSubmitMessage",
      title: "Lời nhắn sau khi khách gửi form (tùy chọn)",
      type: "string",
      description: "Dùng dịp nghỉ Tết, VD: Đã nhận! Tư vấn viên sẽ gọi lại từ mùng 5 Tết.",
      validation: (Rule) => Rule.max(140),
    }),
    defineField({
      name: "note",
      title: "Ghi chú nhỏ dưới khối ưu đãi",
      type: "string",
      initialValue: "Ưu đãi có thể thay đổi theo từng phiên bản và thời điểm – liên hệ để nhận báo giá chính xác.",
    }),
  ],
  orderings: [{ title: "Ngày bắt đầu", name: "startAsc", by: [{ field: "startDate", direction: "asc" }] }],
  preview: {
    select: { title: "title", start: "startDate", end: "endDate", enabled: "enabled" },
    prepare: ({ title, start, end, enabled }) => ({
      title: `${enabled === false ? "⏸ " : ""}${title}`,
      subtitle: `${start ?? "?"} → ${end ?? "?"}${enabled === false ? " · ĐANG TẮT" : ""}`,
    }),
  },
});
