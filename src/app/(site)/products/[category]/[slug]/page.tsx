import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Split } from "@/components/Split";
import { ProductGallery } from "@/components/ProductGallery";
import { GrainArt } from "@/components/Art";
import { getProduct, getProducts } from "@/lib/content";
import { fileUrl } from "@/lib/uploads";
import { SITE, jsonLd, meta } from "@/lib/seo";

type P = { params: Promise<{ category: string; slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { category, slug } = await params;
  const p = getProduct(category, slug);
  if (!p) return {};
  return meta({
    title: `${p.name} — Exporter & Bulk Supplier from India`,
    description: `${p.summary} Specifications, packing (${p.packing.slice(0, 60)}), MOQ and FOB/CIF quotes from Clearpath Export.`.slice(0, 158),
    path: `/products/${category}/${slug}`,
    keywords: [`${p.name.toLowerCase()} exporter`, `${p.name.toLowerCase()} supplier India`, `${p.name.toLowerCase()} price per ton`],
    image: p.image ? `${SITE}${fileUrl(p.image)}` : undefined,
  });
}

export default async function ProductPage({ params }: P) {
  const { category, slug } = await params;
  const p = getProduct(category, slug);
  if (!p) notFound();
  const related = getProducts({ categoryId: p.categoryId }).filter((r) => r.id !== p.id && r.status === "live").slice(0, 3);
  const soon = p.status === "coming_soon";
  const q = `/quote?product=${encodeURIComponent(p.name)}`;
  const facts = [
    ["Origin", p.origin], ["Minimum order", p.moq], ["Ports", p.ports], ["Incoterms", p.incoterms],
  ].filter(([, v]) => v);
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description || p.summary, category: p.categoryName,
    brand: { "@type": "Brand", name: "Clearpath Export" }, ...(p.image ? { image: `${SITE}${fileUrl(p.image)}` } : {}),
    additionalProperty: p.specsList.map((s) => ({ "@type": "PropertyValue", name: s.label, value: s.value })),
  };
  const gallery = ([p.image, ...p.galleryList].filter(Boolean) as string[]).map((g) => fileUrl(g)!);
  const GROUPS: [string, RegExp][] = [
    ["Grain", /length|width|elongation|colou?r|aroma|size|shape/i],
    ["Quality limits", /moisture|broken|purity|admixture|damaged|chalky|immature|red|foreign|weevil|aflatoxin|residue/i],
    ["Processing", /process|polish|sortex|vintage|ageing|aging|crop|milling|steam|parboil/i],
    ["Trade", /hs|shelf|container|load|origin|grade/i],
  ];
  const grouped = new Map<string, { label: string; value: string }[]>();
  for (const sp of p.specsList) {
    const g = GROUPS.find(([, r]) => r.test(sp.label))?.[0] ?? "Other";
    grouped.set(g, [...(grouped.get(g) ?? []), sp]);
  }
  const order = [...GROUPS.map(([g]) => g), "Other"].filter((g) => grouped.has(g));
  const highlight = ["Average grain length (raw)", "Cooked grain length", "Broken grains", "Moisture"].map((l) => p.specsList.find((x) => x.label === l)).filter(Boolean) as { label: string; value: string }[];
  return (
    <>
      <section className="pt-32 pb-14 md:pt-36">
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="mb-6 text-[13.5px] text-mute">
            <Link href="/products" className="link-u">Products</Link> <span aria-hidden="true">/</span> <Link href={`/products/${p.categorySlug}`} className="link-u">{p.categoryName}</Link> <span aria-hidden="true">/</span> <span className="text-navy">{p.name}</span>
          </nav>
          <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
            <div className="min-w-0 lg:sticky lg:top-28">
              {gallery.length > 0 ? <ProductGallery images={gallery} alt={p.name} /> : <div className="aspect-[4/3] overflow-hidden rounded-none"><GrainArt className="h-full w-full" /></div>}
            </div>
            <div className="flex min-w-0 flex-col gap-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip">{soon ? "Coming soon" : p.variant || p.categoryName}</span>
                {!soon && <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-paddy"><span className="h-1.5 w-1.5 rounded-none bg-paddy" aria-hidden="true" />Available for current crop</span>}
              </div>
              <Split as="h1" text={p.name} className="h-lg" immediate />
              <p className="lead">{p.description || p.summary}</p>

              {highlight.length > 0 && (
                <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-none border border-line bg-line sm:grid-cols-4">
                  {highlight.map((h) => (
                    <li key={h.label} className="bg-white p-4">
                      <p className="text-[11.5px] font-semibold uppercase tracking-[.06em] text-mute">{h.label.replace(" (raw)", "")}</p>
                      <p className="mt-1 text-[15px] font-bold leading-snug">{h.value}</p>
                    </li>
                  ))}
                </ul>
              )}

              {facts.length > 0 && (
                <dl className="m-0 divide-y divide-line border-y border-line">
                  {facts.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[120px_1fr] gap-4 py-3.5 sm:grid-cols-[150px_1fr]"><dt className="text-[13.5px] font-medium text-mute">{k}</dt><dd className="m-0 text-[14.5px] font-semibold">{v}</dd></div>
                  ))}
                  {p.packing && <div className="grid grid-cols-[120px_1fr] gap-4 py-3.5 sm:grid-cols-[150px_1fr]"><dt className="text-[13.5px] font-medium text-mute">Packing</dt><dd className="m-0 text-[14.5px] font-semibold">{p.packing}</dd></div>}
                </dl>
              )}
              <div className="flex flex-wrap gap-3">
                <Link href={q} className="btn btn-arrow" data-cursor="Quote">{soon ? "Register interest" : "Quote this variety"}</Link>
                {!soon && <Link href={`${q}&sample=1`} className="btn btn-ghost">Request a sample</Link>}
                {p.pdf && <a href={fileUrl(p.pdf)!} target="_blank" rel="noopener" className="btn btn-ghost">Spec sheet (PDF)</a>}
              </div>
              {!soon && (
                <ul className="grid gap-2 text-[13.5px] text-mute sm:grid-cols-2">
                  {["Pre-shipment sample on request", "Lab report with every batch", "Phytosanitary & fumigation certificates", "Your brand or ours"].map((t) => (
                    <li key={t} className="flex items-start gap-2"><svg className="mt-[3px] shrink-0 text-paddy" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>{t}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>

      {p.specsList.length > 0 && (
        <section className="bg-paper py-16 md:py-24" aria-labelledby="specs">
          <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <p className="eyebrow reveal">Specification</p>
              <h2 id="specs" className="h-md reveal mt-4">Values tested on every batch</h2>
              <p className="reveal mt-4 text-mute">Typical values for {p.name.split("—")[0].trim()}. Final figures for your shipment are confirmed in the lab report sent with the proforma invoice.</p>
              <nav aria-label="Specification groups" className="reveal mt-6 hidden flex-wrap gap-2 lg:flex">
                {order.map((g) => (<a key={g} href={`#spec-${g.replace(/\s+/g, "-").toLowerCase()}`} className="chip no-underline">{g}</a>))}
              </nav>
              {p.pdf && <a href={fileUrl(p.pdf)!} target="_blank" rel="noopener" className="btn btn-ghost btn-sm reveal mt-6">Download spec sheet (PDF)</a>}
            </div>
            <table className="w-full border-collapse text-[15px]">
              {order.map((g, gi) => (
                <tbody key={g} id={`spec-${g.replace(/\s+/g, "-").toLowerCase()}`}>
                  <tr>
                    <th colSpan={2} scope="colgroup" className={`pb-2 text-left text-[12px] font-bold uppercase tracking-[.1em] text-navy ${gi ? "pt-10" : "pt-0"}`}>{g}</th>
                  </tr>
                  {grouped.get(g)!.map((sp) => (
                    <tr key={sp.label} className="reveal border-b border-line">
                      <th scope="row" className="py-4 pr-4 text-left align-top font-medium text-mute">{sp.label}</th>
                      <td className="py-4 text-right align-top font-semibold">{sp.value}</td>
                    </tr>
                  ))}
                </tbody>
              ))}
              {p.packing && (
                <tbody>
                  <tr><th colSpan={2} scope="colgroup" className="pb-2 pt-10 text-left text-[12px] font-bold uppercase tracking-[.1em] text-navy">Packing</th></tr>
                  <tr className="reveal border-b border-line">
                    <th scope="row" className="py-4 pr-4 text-left align-top font-medium text-mute">Bags and sizes</th>
                    <td className="py-4 text-right align-top font-semibold">{p.packing}</td>
                  </tr>
                </tbody>
              )}
            </table>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="band" aria-labelledby="rel">
          <div className="wrap">
            <h2 id="rel" className="h-md reveal mb-10">Other {p.categoryName.toLowerCase()} varieties</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {related.map((r) => (
                <Link key={r.id} href={`/products/${r.categorySlug}/${r.slug}`} className="reveal card group block overflow-hidden p-3 no-underline">
                  <div className="aspect-[4/3] overflow-hidden rounded-none">
                    {r.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={fileUrl(r.image)!} alt={r.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                    ) : (<GrainArt className="h-full w-full transition-transform duration-700 group-hover:scale-105" />)}
                  </div>
                  <h3 className="mt-4 px-2 text-[21px]">{r.name}</h3>
                  <p className="px-2 pb-3 text-[14px] text-mute">{r.summary}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
    </>
  );
}
