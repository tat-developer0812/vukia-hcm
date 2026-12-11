import Link from "next/link";
import { Phone, MapPin, Mail, Clock } from "lucide-react";
import { getCars } from "@/lib/data";
import { getSite } from "@/lib/site";
import Logo from "@/components/Logo";

export default async function Footer() {
  const [cars, contact] = await Promise.all([getCars(), getSite()]);

  return (
    <footer className="bg-[#05141F] text-white">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Brand */}
        <div>
          <div className="mb-4">
            <Logo variant="light" size="lg" />
          </div>
          <p className="text-gray-300 text-sm leading-relaxed mb-4">{contact.fullName}</p>
          <p className="text-xs text-gray-400">
            Đại lý KIA chính hãng tại TP.HCM – Cam kết giá tốt nhất, dịch vụ chuyên nghiệp nhất.
          </p>
        </div>

        {/* Dòng xe */}
        <div>
          <h3 className="font-bold text-sm uppercase tracking-wider mb-4 text-white">Dòng xe KIA</h3>
          <ul className="space-y-2">
            {cars.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/${c.slug}`}
                  className="text-gray-300 hover:text-[#BB162B] text-sm transition-colors flex items-center gap-2"
                >
                  <span className="w-1 h-1 bg-[#BB162B] rounded-full shrink-0" />
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Links */}
        <div>
          <h3 className="font-bold text-sm uppercase tracking-wider mb-4 text-white">Dịch vụ</h3>
          <ul className="space-y-2">
            {[
              { href: "/khuyen-mai-xe-kia-go-vap", label: "Khuyến mãi xe Kia" },
              { href: "/mua-xe-kia-tphcm", label: "Mua xe Kia TP.HCM" },
              { href: "/tin-tuc", label: "Tư vấn mua xe" },
              { href: "/dang-ky-lai-thu-xe-kia", label: "Đăng ký lái thử" },
              { href: "/bao-duong-xe-kia-go-vap", label: "Bảo dưỡng KIA Gò Vấp" },
              { href: "/thu-tuc-tra-gop-xe-kia", label: "Thủ tục trả góp" },
              { href: "/gioi-thieu-kia-go-vap", label: "Giới thiệu showroom" },
              { href: "/lien-he-kia-ho-chi-minh", label: "Liên hệ tư vấn" },
              { href: "/privacy-policy", label: "Chính sách bảo mật" },
            ].map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="text-gray-300 hover:text-[#BB162B] text-sm transition-colors flex items-center gap-2"
                >
                  <span className="w-1 h-1 bg-[#BB162B] rounded-full shrink-0" />
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="font-bold text-sm uppercase tracking-wider mb-4 text-white">Liên hệ</h3>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <MapPin size={16} className="text-[#BB162B] mt-0.5 shrink-0" />
              <div>
                <span className="text-gray-300 text-sm">{contact.address}</span>
                <a
                  href={contact.mapUrl}
                  target="_blank" rel="noopener noreferrer"
                  className="block text-xs text-[#ff7a8a] hover:underline mt-0.5"
                >
                  Xem bản đồ →
                </a>
              </div>
            </li>
            <li className="flex items-center gap-3">
              <Phone size={16} className="text-[#BB162B] shrink-0" />
              <a
                href={contact.telHref}
                className="text-gray-300 hover:text-[#BB162B] text-sm transition-colors font-semibold"
              >
                {contact.hotline}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <svg width="16" height="16" viewBox="0 0 32 32" fill="#0068FF">
                <path d="M16 2C8.268 2 2 8.268 2 16s6.268 14 14 14 14-6.268 14-14S23.732 2 16 2zm6.5 19.5h-2.1l-4.9-6.3v6.3H13V10.5h2.1l4.9 6.3v-6.3H22.5v11z"/>
              </svg>
              <a
                href={contact.zaloUrl}
                target="_blank" rel="noopener noreferrer"
                className="text-gray-300 hover:text-[#0068FF] text-sm transition-colors font-semibold"
              >
                Zalo: {contact.hotline}
              </a>
            </li>
            {contact.email && (
            <li className="flex items-center gap-3">
              <Mail size={16} className="text-[#BB162B] shrink-0" />
              <a href={`mailto:${contact.email}`} className="text-gray-300 hover:text-[#BB162B] text-sm transition-colors">
                {contact.email}
              </a>
            </li>
            )}
            <li className="flex items-start gap-3">
              <Clock size={16} className="text-[#BB162B] mt-0.5 shrink-0" />
              <span className="text-gray-300 text-sm">{contact.hours}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-700 py-4 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-gray-400">
          <p>© {new Date().getFullYear()} {contact.name}. All rights reserved.</p>
          <p>Tư vấn viên: {contact.consultant} – {contact.hotline}</p>
        </div>
      </div>
    </footer>
  );
}
