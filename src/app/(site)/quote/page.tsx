import type { Metadata } from "next";
import { Split } from "@/components/Split";
import { QuoteForm } from "@/components/QuoteForm";
import { getProducts } from "@/lib/content";
import { meta } from "@/lib/seo";

export const metadata: Metadata = meta({
  title: "Request a Quote — Bulk Basmati & Non-Basmati Rice FOB, CFR, CIF",
  description: "Request a rice export quotation in four short steps. Choose variety, quantity, packing and destination port. Reply within 24 hours, samples dispatched in 3 working days.",
  path: "/quote",
  keywords: ["basmati rice price quote", "rice export quotation", "bulk rice price per ton"],
});

export default async function Quote({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const pre = typeof sp.product === "string" ? sp.product.slice(0, 120) : "";
  const sample = sp.sample === "1";
  const products = getProducts().map((p) => ({ name: p.name, status: p.status }));
  return (
    <section className="pb-28 pt-40">
      <div className="wrap grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="flex flex-col gap-5 lg:sticky lg:top-32 lg:self-start">
          <p className="eyebrow reveal">Request a quote</p>
          <Split as="h1" text="Tell us what you need." className="h-xl" immediate />
          <p className="lead reveal">Four short steps. Our export desk replies within 24 hours, and samples are dispatched within 3 working days.</p>
        </div>
        <QuoteForm products={products} preset={pre} sample={sample} />
      </div>
    </section>
  );
}
