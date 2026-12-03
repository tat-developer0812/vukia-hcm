"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackPageView } from "@/lib/analytics";
import { captureAttribution } from "@/lib/attribution";

export default function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    captureAttribution();
    trackPageView(pathname);
  }, [pathname]);

  return null;
}
