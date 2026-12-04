import type { StructureResolver } from "sanity/structure";

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Nội dung")
    .items([
      S.listItem()
        .title("Xe")
        .child(S.documentTypeList("car").title("Danh sách xe")),
      S.listItem()
        .title("Bài viết tư vấn")
        .child(S.documentTypeList("post").title("Bài viết").defaultOrdering([{ field: "publishedAt", direction: "desc" }])),
      S.divider(),
      S.listItem()
        .title("Chiến dịch theo mùa (Cuối năm / Tết)")
        .child(
          S.documentTypeList("seasonalCampaign")
            .title("Chiến dịch theo mùa")
            .defaultOrdering([{ field: "startDate", direction: "asc" }])
        ),
      S.listItem()
        .title("Khuyến mãi")
        .child(
          S.editor()
            .id("promotions")
            .schemaType("promotions")
            .documentId("promotions")
        ),
      S.listItem()
        .title("Thông tin liên hệ")
        .child(
          S.editor()
            .id("contact")
            .schemaType("contact")
            .documentId("contact")
        ),
    ]);
