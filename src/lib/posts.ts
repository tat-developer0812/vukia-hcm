import { client } from "@/sanity/client";
import type { PortableTextBlock } from "@portabletext/react";

export const CATEGORY_LABEL: Record<string, string> = {
  "danh-gia": "Đánh giá xe",
  "so-sanh": "So sánh xe",
  "kinh-nghiem": "Kinh nghiệm mua xe",
  "tra-gop": "Trả góp & chi phí",
  "bao-duong": "Bảo dưỡng & sử dụng",
};

export interface PostCard {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  cover: string | null;
  publishedAt: string;
  updatedAt: string;
}

export interface Post extends PostCard {
  seoTitle: string | null;
  body: PortableTextBlock[];
  faq: { q: string; a: string }[];
  relatedCars: string[]; // slug
}

const CARD = `"slug": slug.current, title, excerpt, category, "cover": coalesce(coverImage.asset->url, relatedCars[0]->heroImageAsset.asset->url, relatedCars[0]->heroImage), publishedAt, "updatedAt": _updatedAt`;
const OPTS = { next: { revalidate: 300, tags: ["posts"] } };

export async function getPosts(): Promise<PostCard[]> {
  return (await client.fetch<PostCard[]>(`*[_type=="post" && defined(slug.current)] | order(publishedAt desc){${CARD}}`, {}, OPTS)) ?? [];
}

export async function getPost(slug: string): Promise<Post | null> {
  return client.fetch<Post | null>(
    `*[_type=="post" && slug.current==$slug][0]{
      ${CARD}, seoTitle,
      "body": body[]{..., _type == "image" => {..., "url": asset->url, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height}},
      "faq": coalesce(faq[]{q, a}, []),
      "relatedCars": coalesce(relatedCars[]->slug.current, [])
    }`,
    { slug },
    OPTS,
  );
}

/** Bài viết có nhắc tới 1 dòng xe — để gắn link từ trang xe. */
export async function getPostsForCar(carSlug: string, limit = 4): Promise<PostCard[]> {
  return (
    (await client.fetch<PostCard[]>(
      `*[_type=="post" && $slug in relatedCars[]->slug.current] | order(publishedAt desc)[0...$limit]{${CARD}}`,
      { slug: carSlug, limit },
      OPTS,
    )) ?? []
  );
}

/** Ước lượng phút đọc từ portable text (~220 từ/phút). */
export function readingMinutes(body: PortableTextBlock[]): number {
  const words = body
    .filter((b) => b._type === "block")
    .flatMap((b) => ((b as { children?: { text?: string }[] }).children ?? []).map((c) => c.text ?? ""))
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function headingId(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export function formatDateVi(iso: string): string {
  return new Date(iso).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric" });
}
