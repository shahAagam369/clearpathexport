import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/content";
import { SITE } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["", "/products", "/private-label", "/our-story", "/quality", "/quote", "/contact"].map((p) => ({ url: `${SITE}${p}`, lastModified: now, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.8 }));
  const cats = getCategories().map((c) => ({ url: `${SITE}/products/${c.slug}`, lastModified: now, priority: 0.7 }));
  const prods = getProducts().map((p) => ({ url: `${SITE}/products/${p.categorySlug}/${p.slug}`, lastModified: new Date(p.updatedAt), priority: p.status === "live" ? 0.9 : 0.5 }));
  return [...pages, ...cats, ...prods];
}
