import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Split } from "@/components/Split";
import { CategoryGrid } from "@/components/CategoryGrid";
import { getCategory, getProducts } from "@/lib/content";
import { fileUrl } from "@/lib/uploads";
import { meta } from "@/lib/seo";

type P = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = getCategory((await params).category);
  if (!c) return {};
  return meta({
    title: `${c.name} Exporter from India — ${c.tagline}`,
    description: `${c.description.slice(0, 120)} Bulk and private label ${c.name.toLowerCase()} from Clearpath Export with FOB, CFR and CIF quotes.`,
    path: `/products/${c.slug}`,
    keywords: [`${c.name.toLowerCase()} exporter India`, `${c.name.toLowerCase()} supplier`, `bulk ${c.name.toLowerCase()}`],
  });
}

export default async function CategoryPage({ params }: P) {
  const c = getCategory((await params).category);
  if (!c) notFound();
  const items = getProducts({ categoryId: c.id }).map((p) => ({
    id: p.id, name: p.name, slug: p.slug, variant: p.variant, summary: p.summary, status: p.status,
    image: fileUrl(p.image), spec: p.specsList[0]?.value ?? "", href: `/products/${c.slug}/${p.slug}`,
  }));
  return (
    <>
      <section className="pt-40 pb-12">
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="mb-6 text-[13.5px] text-mute"><Link href="/products" className="link-u">Products</Link> / {c.name}</nav>
          <Split as="h1" text={`${c.name} from India`} className="h-xl max-w-[14ch]" immediate />
          <p className="lead reveal mt-6">{c.description}</p>
          {c.status === "coming_soon" && <p className="chip reveal mt-6">Coming soon — register your interest for first shipments</p>}
        </div>
      </section>
      <section className="pb-28">
        <div className="wrap"><CategoryGrid items={items} /></div>
      </section>
    </>
  );
}
