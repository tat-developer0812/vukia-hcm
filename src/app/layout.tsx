import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import LazyGoogleAnalytics from "@/components/LazyGoogleAnalytics";
import { gaInlineInit } from "@/lib/ga";
import "./globals.css";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export const metadata: Metadata = {
  metadataBase: new URL("https://www.kiagovaphcm.com"),
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/favicon.ico" }],
    shortcut: "/favicon.ico",
    apple: "/favicon.svg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      {GA_ID && process.env.NODE_ENV === "production" && (
        <head>
          <script dangerouslySetInnerHTML={{ __html: gaInlineInit(GA_ID) }} />
        </head>
      )}
      <body>
        {children}
        {GA_ID && process.env.NODE_ENV === "production" && <LazyGoogleAnalytics gaId={GA_ID} />}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
