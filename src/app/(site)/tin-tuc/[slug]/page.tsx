import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ChevronRight, Clock } from "lucide-react";
import type { Metadata } from "next";
import QuoteForm from "@/components/QuoteForm";
import PostBody from "@/components/post/PostBody";
import { getCars, cleanCarName, toCarOptions } from "@/lib/data";
import { getPost, getPosts, CATEGORY_LABEL, formatDateVi, headingId, readingMinutes } from "@/lib/posts";

const SITE = "https://www.kiagovaphcm.com";

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const url = `${SITE}/tin-tuc/${slug}`;
  const title = post.seoTitle || post.title;
  return {
    title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: post.excerpt,
      url,
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      images: post.cover ? [{ url: post.cover }] : undefined,
    },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, cars, all] = await Promise.all([getPost(slug), getCars(), getPosts()]);
  if (!post) notFound();

  const url = `${SITE}/tin-tuc/${slug}`;
  const related = post.relatedCars.map((s) => cars.find((c) => c.slug === s)).filter((c): c is NonNullable<typeof c> => !!c);
  const toc = post.body
    .filter((b) => b._type === "block" && (b as { style?: string }).style === "h2")
    .map((b) => ((b as { children?: { text?: string }[] }).children ?? []).map((c) => c.text ?? "").join(""));
  const more = all.filter((p) => p.slug !== slug).slice(0, 4);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      mainEntityOfPage: url,
      image: post.cover ?? undefined,
      inLanguage: "vi-VN",
      author: { "@type": "Organization", name: "Kia Gò Vấp", url: SITE },
      publisher: { "@type": "AutoDealer", "@id": `${SITE}/#dealer`, name: "Showroom Ô Tô Kia Gò Vấp" },
      about: related.map((c) => ({ "@type": "Car", name: cleanCarName(c.name), url: `${SITE}/${c.slug}` })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Trang chủ", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Tư vấn mua xe", item: `${SITE}/tin-tuc` },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
    ...(post.faq.length
      ? [{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: post.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }]
      : []),
  ];

  return (
    <>
      {jsonLd.map((j, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(j) }} />
      ))}
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-100 px-4 py-3">
          <div className="max-w-7xl mx-auto flex items-center gap-2 text-sm text-gray-500 min-w-0">
            <Link href="/" className="hover:text-[#BB162B] shrink-0">Trang chủ</Link>
            <ChevronRight size={14} className="shrink-0" />
            <Link href="/tin-tuc" className="hover:text-[#BB162B] shrink-0">Tư vấn</Link>
            <ChevronRight size={14} className="shrink-0" />
            <span className="text-[#05141F] font-semibold truncate">{post.title}</span>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
          <article className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-5 md:p-10">
            <p className="text-xs uppercase tracking-wider text-[#BB162B] font-bold">{CATEGORY_LABEL[post.category]}</p>
            <h1 className="text-2xl md:text-4xl font-black text-[#05141F] mt-2 leading-tight">{post.title}</h1>
            <p className="flex items-center gap-2 text-xs text-gray-500 mt-3">
              <span>Kia Gò Vấp · Cập nhật {formatDateVi(post.updatedAt)}</span>
              <span>·</span>
              <Clock size={12} /> <span>{readingMinutes(post.body)} phút đọc</span>
            </p>
            {post.cover && (
              <div className="relative aspect-[16/9] mt-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl">
                <Image src={post.cover} alt={post.title} fill sizes="(min-width: 1024px) 760px, 100vw" className="object-contain p-4" preload />
              </div>
            )}
            <p className="text-base md:text-lg text-gray-700 leading-8 mt-6 font-medium">{post.excerpt}</p>

            {toc.length >= 3 && (
              <nav aria-label="Mục lục" className="my-6 bg-gray-50 rounded-xl p-4">
                <p className="font-black text-sm text-[#05141F] mb-2">Nội dung chính</p>
                <ol className="list-decimal pl-5 space-y-1 text-sm">
                  {toc.map((t) => (
                    <li key={t}><a href={`#${headingId(t)}`} className="text-gray-600 hover:text-[#BB162B]">{t}</a></li>
                  ))}
                </ol>
              </nav>
            )}

            <PostBody value={post.body} carSlug={related[0]?.slug} />

            {post.faq.length > 0 && (
              <section className="mt-10">
                <h2 className="text-xl md:text-2xl font-black text-[#05141F] mb-4">Câu hỏi thường gặp</h2>
                <div className="space-y-3">
                  {post.faq.map((f, i) => (
                    <details key={i} className="bg-gray-50 rounded-xl group">
                      <summary className="flex items-center justify-between px-4 py-3 cursor-pointer font-bold text-sm text-[#05141F] list-none">
                        {f.q}
                        <span className="text-[#BB162B] text-lg font-black group-open:rotate-45 transition-transform shrink-0 ml-3">+</span>
                      </summary>
                      <p className="px-4 pb-4 text-sm text-gray-600 leading-relaxed">{f.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {related.length > 0 && (
              <section className="mt-10">
                <h2 className="text-lg font-black text-[#05141F] mb-3">Xe được nhắc tới trong bài</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {related.map((c) => (
                    <Link key={c.slug} href={`/${c.slug}`} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-[#BB162B] transition-colors group">
                      <div className="relative w-20 h-14 bg-gray-50 rounded-lg shrink-0">
                        <Image src={c.image} alt={c.name} fill sizes="80px" className="object-contain p-1" />
                      </div>
                      <div>
                        <p className="font-black text-sm text-[#05141F] group-hover:text-[#BB162B]">{cleanCarName(c.name)}</p>
                        <p className="text-xs text-[#BB162B] font-semibold">Từ {c.startPrice}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </article>

          <aside className="lg:col-span-1 space-y-6">
            <div className="lg:sticky lg:top-[94px] space-y-6">
              <QuoteForm
                cars={toCarOptions(cars)}
                defaultCar={related[0]?.slug}
                page={`post:${slug}`.slice(0, 50)}
                title={related[0] ? `Báo giá ${cleanCarName(related[0].name)}` : undefined}
              />
              {more.length > 0 && (
                <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                  <p className="font-black text-sm text-[#05141F] mb-3">Bài viết khác</p>
                  <ul className="space-y-3">
                    {more.map((p) => (
                      <li key={p.slug}>
                        <Link href={`/tin-tuc/${p.slug}`} className="text-sm text-gray-700 hover:text-[#BB162B] leading-snug block">{p.title}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
