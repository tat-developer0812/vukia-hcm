import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false, // không lộ "x-powered-by: Next.js"
  // URL của web cũ (WordPress) vẫn còn khách/Google truy cập → chuyển 308 sang trang mới tương ứng
  // thay vì 404, giữ lại traffic và uy tín SEO cũ.
  async redirects() {
    const r = (source: string, destination: string) => ({ source, destination, permanent: true });
    return [
      r("/kia-sedona", "/new-kia-carnival"),
      r("/kia-carens-new-generation.html", "/kia-carens"),
      r("/gia-xe-kia-morning.html", "/kia-new-morning-2025"),
      r("/kia-new-seltos-moi-nhat.html", "/new-kia-seltos"),
      r("/kia-seltos-2.html", "/new-kia-seltos"),
      r("/kia-cerato", "/kia-k3"),
      r("/bang-gia-xe", "/bang-gia-xe-kia"),
      r("/ho-tro-mua-xe", "/thu-tuc-tra-gop-xe-kia"),
      r("/tu-van-phu-kien", "/lien-he-kia-ho-chi-minh"),
      r("/sitemap_index.xml", "/sitemap.xml"),
      r("/page-sitemap.xml", "/sitemap.xml"),
    ];
  },
  images: {
    // Next 16 mặc định chỉ cho phép quality [75]; mở thêm 90 để ảnh xe nét hơn.
    qualities: [75, 90],
    // AVIF trước (nét hơn ở cùng dung lượng), WebP làm fallback.
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "kia-hcm.com",
        pathname: "/wp-content/uploads/**",
      },
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/tatdevweb/image/upload/**",
      },
      {
        protocol: "https",
        hostname: "platform.cstatic-images.com",
      },
    ],
  },
};

export default nextConfig;
