import Link from "next/link";
import Image from "next/image";
import { PortableText, type PortableTextComponents, type PortableTextBlock } from "@portabletext/react";
import QuoteButton from "@/components/QuoteButton";
import { headingId } from "@/lib/posts";

function textOf(children: unknown): string {
  if (typeof children === "string") return children;
  if (Array.isArray(children)) return children.map(textOf).join("");
  if (children && typeof children === "object" && "props" in children)
    return textOf((children as { props: { children?: unknown } }).props.children);
  return "";
}

export default function PostBody({ value, carSlug }: { value: PortableTextBlock[]; carSlug?: string }) {
  const components: PortableTextComponents = {
    block: {
      h2: ({ children }) => (
        <h2 id={headingId(textOf(children))} className="scroll-mt-28 text-xl md:text-2xl font-black text-[#05141F] mt-10 mb-3">
          {children}
        </h2>
      ),
      h3: ({ children }) => <h3 className="text-lg font-black text-[#05141F] mt-6 mb-2">{children}</h3>,
      normal: ({ children }) => <p className="text-[15px] leading-7 text-gray-700 mb-4">{children}</p>,
      blockquote: ({ children }) => (
        <blockquote className="border-l-4 border-[#BB162B] bg-red-50/50 rounded-r-xl px-4 py-3 my-5 text-sm text-gray-700">{children}</blockquote>
      ),
    },
    list: {
      bullet: ({ children }) => <ul className="list-disc pl-5 space-y-1.5 mb-4 text-[15px] leading-7 text-gray-700">{children}</ul>,
      number: ({ children }) => <ol className="list-decimal pl-5 space-y-1.5 mb-4 text-[15px] leading-7 text-gray-700">{children}</ol>,
    },
    marks: {
      strong: ({ children }) => <strong className="font-bold text-[#05141F]">{children}</strong>,
      link: ({ value, children }) => {
        const href: string = value?.href ?? "#";
        return href.startsWith("/") ? (
          <Link href={href} className="text-[#BB162B] font-semibold underline underline-offset-2">{children}</Link>
        ) : (
          <a href={href} target="_blank" rel="noopener noreferrer" className="text-[#BB162B] underline underline-offset-2">{children}</a>
        );
      },
    },
    types: {
      image: ({ value }) =>
        value?.url ? (
          <figure className="my-6">
            <Image src={value.url} alt={value.alt ?? ""} width={value.w ?? 1200} height={value.h ?? 675} sizes="(min-width: 1024px) 760px, 100vw" className="rounded-2xl w-full h-auto" />
            {(value.alt || value.credit) && (
              <figcaption className="text-xs text-gray-500 mt-2 text-center">
                {value.alt}
                {value.credit && <span className="block text-[11px] text-gray-500">Ảnh: {value.credit}</span>}
              </figcaption>
            )}
          </figure>
        ) : null,
      ctaBox: ({ value }) => (
        <div className="my-8 bg-gradient-to-r from-[#05141F] to-[#1a3a5c] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 not-prose">
          <p className="text-white font-black text-sm">{value?.text ?? "Nhận báo giá lăn bánh mới nhất"}</p>
          <QuoteButton carSlug={carSlug} label="Nhận báo giá" source="post_cta" />
        </div>
      ),
    },
  };
  return <PortableText value={value} components={components} />;
}
