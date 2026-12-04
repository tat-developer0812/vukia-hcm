import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import { getPosts, CATEGORY_LABEL, formatDateVi } from "@/lib/posts";

const PAGE_URL = "https://www.kiagovaphcm.com/tin-tuc";

export const metadata: Metadata = {
  title: "Tư Vấn Mua Xe Kia – Đánh Giá, So Sánh, Trả Góp & Bảo Dưỡng | Kia Gò Vấp",
  description:
    "Kinh nghiệm mua xe Kia tại TP.HCM: đánh giá, so sánh các dòng xe, chi phí lăn bánh, trả góp và lịch bảo dưỡng – viết bởi tư vấn viên Kia Gò Vấp.",
  alternates: { canonical: PAGE_URL },
  openGraph: { title: "Tư vấn mua xe Kia – Kia Gò Vấp", url: PAGE_URL, type: "website" },
};

export default async function PostsPage() {
  const posts = await getPosts();
  const categories = Object.entries(CATEGORY_LABEL).filter(([k]) => posts.some((p) => p.category === k));

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-2 text-sm text-gray-500">
          <Link href="/" className="hover:text-[#BB162B]">Trang chủ</Link>
          <ChevronRight size={14} />
          <span className="text-[#05141F] font-semibold">Tư vấn mua xe</span>
        </div>
      </div>

      <div className="bg-[#05141F] text-white px-4 py-12 text-center">
        <h1 className="text-3xl md:text-4xl font-black">Tư vấn mua xe Kia</h1>
        <p className="text-gray-300 text-sm mt-3 max-w-2xl mx-auto">
          Đánh giá, so sánh, chi phí lăn bánh, trả góp và bảo dưỡng — kinh nghiệm thực tế từ tư vấn viên Kia Gò Vấp.
        </p>
        {categories.length > 1 && (
          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {categories.map(([k, label]) => (
              <a key={k} href={`#${k}`} className="text-xs font-bold border border-white/30 rounded-full px-3 py-1.5 hover:bg-white hover:text-[#05141F] transition-colors">
                {label}
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12 space-y-12">
        {posts.length === 0 && <p className="text-center text-gray-500">Đang cập nhật bài viết.</p>}
        {categories.map(([k, label]) => (
          <section key={k} id={k} className="scroll-mt-28">
            <h2 className="text-xl font-black text-[#05141F] mb-4">{label}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {posts.filter((p) => p.category === k).map((p) => (
                <Link key={p.slug} href={`/tin-tuc/${p.slug}`} className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition-shadow">
                  <div className="relative aspect-[16/9] bg-gradient-to-br from-gray-50 to-gray-100">
                    {p.cover && <Image src={p.cover} alt={p.title} fill sizes="(min-width: 1024px) 400px, 100vw" className="object-contain p-3" />}
                  </div>
                  <div className="p-5">
                    <p className="text-[11px] uppercase tracking-wider text-[#BB162B] font-bold">{CATEGORY_LABEL[p.category]} · {formatDateVi(p.publishedAt)}</p>
                    <h3 className="font-black text-[#05141F] mt-1 leading-snug group-hover:text-[#BB162B] transition-colors">{p.title}</h3>
                    <p className="text-sm text-gray-500 mt-2 line-clamp-3">{p.excerpt}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
