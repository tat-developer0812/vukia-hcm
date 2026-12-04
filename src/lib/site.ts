import { client } from "@/sanity/client";
import { buildSite, type Site } from "./site-shared";

export * from "./site-shared";

const QUERY = `*[_id == "contact"][0]{
  name, fullName, hotline, zalo, email, consultant, address, streetAddress, locality,
  hours, hoursShort, openingHoursSchema, mapUrl, mapEmbed
}`;

/** Thông tin showroom từ Sanity (cache theo tag "contact"), luôn có giá trị dự phòng. */
export async function getSite(): Promise<Site> {
  try {
    const raw = await client.fetch(QUERY, {}, { next: { revalidate: 60, tags: ["contact"] } });
    return buildSite(raw);
  } catch (err) {
    console.error("getSite failed:", err);
    return buildSite(null);
  }
}
