import Link from "next/link";
import type { Metadata } from "next";
import { Split } from "@/components/Split";
import { Tilt } from "@/components/Motion";
import { GrainArt } from "@/components/Art";
import { getCategories, getProducts } from "@/lib/content";
import { fileUrl } from "@/lib/uploads";
import { meta } from "@/lib/seo";

export const metadata: Metadata = meta({
  title: "Products — Basmati Rice, Non-Basmati Rice & Upcoming Agro Commodities",
  description: "Browse Clearpath Export's product range: 1121 basmati, golden sella, 1509, sona masoori and parboiled rice, with spices, wheat flour, pulses and millets coming soon.",
  path: "/products",
  keywords: ["rice varieties for export", "Indian agro products exporter"],
});

export default function ProductsHub() {
  const cats = getCategories();
  const products = getProducts();
  return (
    <>
      <section className="pt-40 pb-16">
        <div className="wrap">
          <p className="eyebrow reveal">Products</p>
          <Split as="h1" text="Indian grain, sorted, tested and packed for export." className="h-xl mt-5 max-w-[16ch]" immediate />
        </div>
      </section>
      <section className="pb-28">
        <div className="wrap flex flex-col gap-6">
          {cats.map((c, i) => {
            const items = products.filter((p) => p.categoryId === c.id);
            const live = c.status === "live";
            return (
              <article key={c.id} className="reveal card grid overflow-hidden md:grid-cols-[1.1fr_1fr]">
                <div className="relative min-h-[240px] overflow-hidden">
                  {c.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={fileUrl(c.image)!} alt={c.name} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <GrainArt className="absolute inset-0 h-full w-full" tone={["#EADFC4", "#E6C98C", "#E2D2A8", "#EFE5CE", "#E9DDB9"][i % 5]} />
                  )}
                </div>
                <div className="flex flex-col gap-4 p-7 md:p-10">
                  <span className="chip self-start" style={live ? { background: "#0E1E3A", color: "#fff", borderColor: "#0E1E3A" } : {}}>{live ? "Exporting now" : "Coming soon"}</span>
                  <h2 className="h-md">{c.name}</h2>
                  <p className="text-mute">{c.description}</p>
                  <ul className="flex flex-wrap gap-2">
                    {items.slice(0, 6).map((p) => (<li key={p.id}><Link href={`/products/${c.slug}/${p.slug}`} className="chip transition-colors hover:border-navy hover:bg-cream">{p.name.replace(/ Rice/, "")}</Link></li>))}
                  </ul>
                  <div className="mt-auto flex flex-wrap gap-3">
                    <Link href={`/products/${c.slug}`} className={live ? "btn" : "btn btn-ghost"} data-cursor="View">{live ? `View ${c.name.toLowerCase()}` : "See what's coming"}</Link>
                    {!live && <Link href={`/quote?product=${encodeURIComponent(c.name)}`} className="btn btn-ghost">Register interest</Link>}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
