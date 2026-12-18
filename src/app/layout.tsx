import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE, BRAND } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: `${BRAND} — Indian Rice Exporter | Basmati & Non-Basmati Rice Supplier`, template: `%s | ${BRAND}` },
  description: "Clearpath Export is an Indian rice exporter backed by three decades of grain trade. Basmati and non-basmati rice in bulk or under your private label.",
  applicationName: BRAND,
  formatDetection: { telephone: false },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#0E1E3A", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..800&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
