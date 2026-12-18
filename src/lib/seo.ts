import type { Metadata } from "next";

export const SITE = process.env.SITE_URL || "http://localhost:3000";
export const BRAND = "Clearpath Export";

export const KEYWORDS = [
  "rice exporter India",
  "basmati rice exporter",
  "1121 basmati rice supplier",
  "non basmati rice exporter India",
  "bulk rice supplier",
  "private label rice manufacturer",
  "golden sella basmati rice exporter",
  "parboiled rice exporter India",
  "Indian rice wholesale",
  "rice export company India",
  "agro commodity exporter India",
];

export function meta(opts: { title: string; description: string; path: string; keywords?: string[]; image?: string; absolute?: boolean }): Metadata {
  const url = `${SITE}${opts.path}`;
  return {
    title: opts.absolute ? { absolute: opts.title } : opts.title,
    description: opts.description,
    keywords: [...(opts.keywords ?? []), ...KEYWORDS].slice(0, 16),
    alternates: { canonical: url },
    openGraph: { title: opts.title, description: opts.description, url, siteName: BRAND, type: "website", locale: "en_IN", ...(opts.image ? { images: [opts.image] } : {}) },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description },
  };
}

export function jsonLd(data: unknown) {
  // Escape < to prevent breaking out of the script tag.
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
