"use client";
import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X, CheckCircle, Phone } from "lucide-react";
import { useModal } from "@/context/ModalContext";
import type { CarOption } from "@/lib/data";
import QuoteForm from "./QuoteForm";
import { useSite } from "@/context/SiteContext";
import { trackEvent } from "@/lib/analytics";

export default function QuoteModal({ cars }: { cars: CarOption[] }) {
  const { isOpen, defaultCar, closeModal } = useModal();
  const site = useSite();
  // Sau khi gửi: giữ popup và hiện màn hình xác nhận (trước đây popup tự đóng → khách không thấy thông báo thành công)
  const [done, setDone] = useState(false);
  const close = useCallback(() => {
    setDone(false);
    closeModal();
  }, [closeModal]);
  const pathname = usePathname();
  // Ghi rõ form mở từ trang nào (trước đây thiếu => lead bị ghi "unknown")
  const page = `modal:${pathname === "/" ? "home" : (pathname ?? "").replace(/^\//, "")}`.slice(0, 50);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [close]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={close} />
      <div className="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-[#05141F] to-[#0d2137] px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-white font-black text-lg">Báo giá & Tư vấn</h2>
            <p className="text-gray-400 text-xs mt-0.5">Phản hồi trong vòng 30 phút</p>
          </div>
          <button
            onClick={close}
            className="text-gray-400 hover:text-white transition-colors p-1.5 rounded-full hover:bg-white/10"
            aria-label="Đóng"
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-6">
          {done ? (
            <div className="text-center py-4" role="status" aria-live="polite">
              <CheckCircle size={48} className="mx-auto text-green-500" aria-hidden="true" />
              <p className="mt-3 text-lg font-black text-[#05141F]">Đã nhận thông tin của bạn!</p>
              <p className="mt-1 text-sm text-gray-600">
                Tư vấn viên {site.consultant} sẽ gọi lại sớm nhất để gửi báo giá lăn bánh.
              </p>
              <a
                href={site.telHref}
                onClick={() => trackEvent("phone_click", { location: "modal_success" })}
                className="mt-5 w-full bg-[#BB162B] hover:bg-[#9a1022] text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 text-sm"
              >
                <Phone size={16} /> Cần gấp? Gọi ngay {site.hotline}
              </a>
              <button type="button" onClick={close} className="mt-3 text-sm text-gray-500 hover:text-[#05141F] underline">
                Đóng
              </button>
            </div>
          ) : (
            <QuoteForm cars={cars} defaultCar={defaultCar} page={page} onSuccess={() => setDone(true)} />
          )}
        </div>
      </div>
    </div>
  );
}
