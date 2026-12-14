import { defineType, defineField, defineArrayMember } from "sanity";

export const POST_CATEGORIES = [
  { title: "Đánh giá xe", value: "danh-gia" },
  { title: "So sánh xe", value: "so-sanh" },
  { title: "Kinh nghiệm mua xe", value: "kinh-nghiem" },
  { title: "Trả góp & chi phí", value: "tra-gop" },
  { title: "Bảo dưỡng & sử dụng", value: "bao-duong" },
] as const;

// Bài viết tư vấn / tin tức — nguồn traffic SEO. Mỗi bài nên trả lời 1 câu hỏi người mua xe hay tìm.
export const post = defineType({
  name: "post",
  title: "Bài viết tư vấn",
  type: "document",
  groups: [
    { name: "content", title: "Nội dung", default: true },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "title", title: "Tiêu đề", type: "string", group: "content", validation: (R) => R.required().max(110) }),
    defineField({
      name: "slug",
      title: "Đường dẫn",
      type: "slug",
      group: "content",
      options: { source: "title", maxLength: 90 },
      description: "Không dấu, gạch ngang. VD: bao-duong-xe-kia-bao-nhieu-km",
      validation: (R) => R.required(),
    }),
    defineField({
      name: "category",
      title: "Chuyên mục",
      type: "string",
      group: "content",
      options: { list: POST_CATEGORIES.map((c) => ({ title: c.title, value: c.value })), layout: "radio" },
      validation: (R) => R.required(),
    }),
    defineField({
      name: "excerpt",
      title: "Tóm tắt (hiện trên Google)",
      type: "text",
      rows: 3,
      group: "content",
      description: "120–160 ký tự, có từ khóa chính",
      validation: (R) => R.required().min(60).max(200),
    }),
    defineField({ name: "coverImage", title: "Ảnh đại diện", type: "image", group: "content", options: { hotspot: true } }),
    defineField({
      name: "relatedCars",
      title: "Xe liên quan",
      type: "array",
      group: "content",
      of: [defineArrayMember({ type: "reference", to: [{ type: "car" }] })],
      description: "Hiện thẻ xe + form báo giá chọn sẵn xe đầu tiên",
    }),
    defineField({
      name: "body",
      title: "Nội dung",
      type: "array",
      group: "content",
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Đoạn văn", value: "normal" },
            { title: "Tiêu đề H2", value: "h2" },
            { title: "Tiêu đề H3", value: "h3" },
            { title: "Trích dẫn / Lưu ý", value: "blockquote" },
          ],
          marks: {
            decorators: [
              { title: "Đậm", value: "strong" },
              { title: "Nghiêng", value: "em" },
            ],
            annotations: [
              defineArrayMember({
                name: "link",
                type: "object",
                title: "Liên kết",
                fields: [defineField({ name: "href", type: "string", title: "URL (vd /kia-carens hoặc https://...)" })],
              }),
            ],
          },
        }),
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({ name: "alt", type: "string", title: "Mô tả ảnh" }),
            defineField({ name: "credit", type: "string", title: "Nguồn ảnh (hiện dưới ảnh)", description: "VD: Kia Việt Nam, Ảnh: Kia Gò Vấp, Unsplash/Tên tác giả" }),
            defineField({
              name: "license",
              type: "string",
              title: "Giấy phép",
              options: { list: ["kia-official", "own-photo", "unsplash", "pexels", "cc0", "cc-by", "cc-by-sa", "own-graphic", "sanity-existing"] },
              description: "Không dùng ảnh từ báo/Facebook/Google Images",
            }),
          ],
        }),
        defineArrayMember({
          name: "ctaBox",
          title: "Khối kêu gọi báo giá",
          type: "object",
          fields: [
            defineField({ name: "text", type: "string", title: "Nội dung", initialValue: "Nhận báo giá lăn bánh mới nhất trong vài phút" }),
          ],
          preview: { select: { title: "text" }, prepare: ({ title }) => ({ title: `📣 ${title ?? "Khối báo giá"}` }) },
        }),
      ],
      validation: (R) => R.required(),
    }),
    defineField({
      name: "faq",
      title: "Câu hỏi thường gặp",
      type: "array",
      group: "content",
      of: [
        defineArrayMember({
          type: "object",
          name: "qa",
          fields: [
            defineField({ name: "q", title: "Câu hỏi", type: "string", validation: (R) => R.required() }),
            defineField({ name: "a", title: "Trả lời", type: "text", rows: 3, validation: (R) => R.required() }),
          ],
          preview: { select: { title: "q" } },
        }),
      ],
    }),
    defineField({ name: "publishedAt", title: "Ngày đăng", type: "datetime", group: "content", initialValue: () => new Date().toISOString(), validation: (R) => R.required() }),
    defineField({ name: "seoTitle", title: "Tiêu đề SEO (tùy chọn)", type: "string", group: "seo", description: "Để trống = dùng tiêu đề bài. ≤ 65 ký tự", validation: (R) => R.max(70) }),
    defineField({
      name: "sources",
      group: "seo",
      title: "Nguồn tham khảo",
      type: "array",
      description: "Nguồn của số liệu (giá, thông số, quy định). Không hiển thị trên web — dùng để kiểm tra lại.",
      of: [
        {
          type: "object",
          name: "source",
          fields: [
            { name: "url", title: "URL", type: "url" },
            { name: "title", title: "Tên nguồn", type: "string" },
            { name: "note", title: "Ghi chú (số liệu lấy từ nguồn)", type: "text", rows: 2 },
            { name: "accessedAt", title: "Ngày truy cập", type: "date" },
          ],
          preview: { select: { title: "title", subtitle: "url" } },
        },
      ],
    }),
    defineField({
      name: "reviewNote",
      group: "seo",
      title: "Ghi chú kiểm duyệt",
      type: "text",
      rows: 4,
      description: "Bản nháp tự động ghi lại đã đổi gì và vì sao. Đọc trước khi bấm Publish.",
    }),
  ],
  orderings: [{ title: "Mới nhất", name: "publishedDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: {
    select: { title: "title", category: "category", media: "coverImage" },
    prepare: ({ title, category, media }) => ({
      title,
      subtitle: POST_CATEGORIES.find((c) => c.value === category)?.title,
      media,
    }),
  },
});
