"use client";
import { useEffect } from "react";

// GA4 tải trễ: gtag.js (~200KB) chiếm phần lớn thời gian chặn luồng chính khi tải trang (TBT).
// - Hàng đợi dataLayer + lệnh config được tạo NGAY (script nội tuyến ở layout) → mọi sự kiện gọi sớm
//   (bấm gọi, gửi form...) đều được xếp hàng và gửi khi gtag.js tải xong, không mất chuyển đổi.
// - gtag.js chỉ tải khi khách tương tác lần đầu hoặc sau 5 giây (lúc trình duyệt rảnh).
// - Lượt xem trang (page_view) vẫn được ghi khi gtag tải xong; Vercel Analytics + DB riêng vẫn ghi đủ mọi lượt.
export default function LazyGoogleAnalytics({ gaId }: { gaId: string }) {
  useEffect(() => {
    let loaded = false;
    const events = ["scroll", "pointerdown", "keydown", "touchstart", "mousemove"] as const;
    const load = () => {
      if (loaded) return;
      loaded = true;
      events.forEach((e) => window.removeEventListener(e, load));
      clearTimeout(timer);
      const s = document.createElement("script");
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      s.async = true;
      document.head.appendChild(s);
    };
    const timer = setTimeout(() => {
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void }).requestIdleCallback;
      if (ric) ric(load, { timeout: 2000 });
      else load();
    }, 5000);
    events.forEach((e) => window.addEventListener(e, load, { passive: true }));
    return () => {
      events.forEach((e) => window.removeEventListener(e, load));
      clearTimeout(timer);
    };
  }, [gaId]);
  return null;
}
