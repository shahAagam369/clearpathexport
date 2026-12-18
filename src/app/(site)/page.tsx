import Link from "next/link";
import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { Faq, CountUp } from "@/components/Motion";
import { Split } from "@/components/Split";
import { WarehouseArt } from "@/components/Art";
import { PhotoSlides, LabelShowcase, WhiteLabelSteps } from "@/components/HomeBlocks";
import { Arrow, CategoryAccordion, HowSteps } from "@/components/Sections";
import { getCategories, getCertifications, getFaqs, getProducts, getSettings } from "@/lib/content";
import { fileUrl } from "@/lib/uploads";
import { jsonLd, meta } from "@/lib/seo";

export const metadata: Metadata = meta({
  title: "Clearpath Export — Indian Rice Exporter | Basmati & Non-Basmati Rice Supplier",
  description: "Indian rice exporter backed by over three decades of grain trade. 1121 basmati, golden sella, sona masoori and parboiled rice in bulk or private label. FOB, CFR and CIF quotes within 24 hours.",
  path: "/",
  absolute: true,
});

export default function Home() {
  const s = getSettings();
  const cats = getCategories();
  const products = getProducts();
  const certs = getCertifications();
  const faqs = getFaqs();
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) };
  const since = parseInt(s.tradingSince, 10);
  const years = Number.isFinite(since) && since > 1900 ? String(new Date().getFullYear() - since) : s.stat1Value;
  const img = (k: string) => fileUrl(s[k]);

  const why = [
    { v: years, l: s.stat1Label, d: `Our family has traded grain in India's wholesale markets since ${s.tradingSince}.` },
    { v: s.stat2Value, l: s.stat2Label, d: "Bulk shipments in 20 ft and 40 ft containers, from Mundra, Kandla or Nhava Sheva." },
    { v: s.stat3Value, l: s.stat3Label, d: "One dedicated export desk sends you specifications, price and sample details within a day." },
  ];
  const promises = ["Sortex-cleaned, lab-tested batches", "Private label from 1 kg packs", "Complete export documents", "Third-party inspection on request"];
  const steps = [
    { t: "Request a quote", d: "Tell us the product, quantity, packing and destination port.", icon: "M4 5h16v11H9l-5 4zM8 9h8M8 12h5" },
    { t: "Approve a sample", d: "We courier a sample of the exact grade within 3 working days.", icon: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3M7.5 15h9" },
    { t: "Confirm the contract", d: "Proforma invoice, LC or advance, and APEDA contract registration.", icon: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h4" },
    { t: "Inspect & ship", d: "Lab report, optional third-party inspection, loading photos and documents.", icon: "M3 16l2 5h14l2-5zM6 16V9h12v7M12 9V4M9 6h6" },
  ];

  // What importers ask for most: the leading rice grades plus one card per other category
  const rice = cats.find((c) => c.slug === "rice");
  const top = products.filter((p) => p.categoryId === rice?.id && p.status === "live").sort((a, b) => b.featured - a.featured || a.sort - b.sort).slice(0, 4);
  const asks = [
    ...top.map((p) => ({ key: `p${p.id}`, kicker: p.variant || p.categoryName, title: p.name.replace(/ Rice/, ""), text: p.summary, image: fileUrl(p.image), href: `/products/${p.categorySlug}/${p.slug}`, soon: false })),
    ...cats.filter((c) => c.slug !== "rice").map((c) => ({ key: `c${c.id}`, kicker: c.status === "live" ? "Exporting now" : "Coming soon", title: c.name, text: c.tagline, image: fileUrl(c.image), href: `/products/${c.slug}`, soon: c.status !== "live" })),
  ];

  const slides = [
    ["operationImage", "Our trading warehouse", "Stacked rice sacks in a grain warehouse"],
    ["processImage2", "Paddy drying at partner mills", "Rice drying in the sun at a mill yard"],
    ["storyImage", "Growers we buy from", "Farmers working in a paddy field"],
    ["processImage5", "Packed for export", "Printed rice sacks ready for loading"],
    ["processImage6", "Loaded at Indian ports", "Container port seen from above"],
  ].flatMap(([k, caption, alt]) => (img(k) ? [{ src: img(k)!, caption, alt }] : []));
  const notes = [
    { t: "Sourcing", d: "Partner mills in Punjab, Haryana, Uttar Pradesh and Andhra Pradesh, chosen over decades of trade.", k: "processImage1", alt: "Paddy seedlings in a field" },
    { t: "Quality", d: "Every batch is lab-tested. SGS or Intertek inspection on request.", k: "processImage3", alt: "Close-up of long basmati grains" },
    { t: "Packaging", d: "PP, BOPP, non-woven and jute bags, 1 kg pouches to 50 kg sacks.", k: "packImageJute", alt: "Jute rice sacks" },
    { t: "Shipping", d: "20 ft and 40 ft containers from Mundra, Kandla or Nhava Sheva.", k: "fieldImage", alt: "Container ship at sea" },
  ];
  const partners = ["Importers & distributors", "Wholesalers", "Supermarket & retail chains", "Hotels, restaurants & caterers", "Private label brands", "Food processors"];

  return (
    <>
      <Hero
        line1={s.heroLine1}
        line2={s.heroLine2}
        intro={s.heroIntro}
        statement="Three decades in India's grain markets. Now delivering that trust to importers worldwide."
        stats={[{ value: years, label: s.stat1Label }, { value: s.stat2Value, label: s.stat2Label }, { value: s.stat3Value, label: s.stat3Label }]}
        callouts={["Lab-tested batches", "White labelling: your brand, our rice", "Sortex-cleaned grain", "Vintage basmati, 6–12 months"]}
      />

      {/* Who we are — navy band */}
      <section className="relative z-[2] bg-navy text-cream" aria-labelledby="who">
        <div className="wrap pb-14 pt-20 md:pb-20 md:pt-24">
          <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-5">
            <p className="eyebrow eyebrow-light reveal">Who we are</p>
            <p className="reveal text-[12px] font-semibold uppercase tracking-[.08em] text-sky">Est. {s.tradingSince} · Export {s.exportSince}</p>
          </div>
          <div className="mt-10 grid gap-8 md:mt-12 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
            <h2 id="who" className="reveal m-0 max-w-[28ch] text-[clamp(26px,3.4vw,50px)] font-bold leading-[1.08] tracking-[-0.04em]" style={{ color: "#FAF6EC" }}>
              A family grain business trading in India&apos;s wholesale markets since {s.tradingSince}, now exporting to importers worldwide
            </h2>
            <p className="reveal m-0 text-[16px] text-sky">{s.legalName} brings that sourcing network and batch discipline to export: basmati and non-basmati rice first, with spices, wheat flour, pulses and millets to follow, in bulk or under your own brand.</p>
          </div>
          <ul className="corners mt-12 grid grid-cols-1 gap-px overflow-hidden border border-white/15 bg-white/15 sm:grid-cols-2 md:mt-14 lg:grid-cols-4" style={{ ["--tick" as string]: "#FAF6EC" }}>
            {[
              { k: `Since ${s.tradingSince}`, v: "Domestic grain wholesale", icon: "M4 20V9l8-5 8 5v11M9 20v-6h6v6" },
              { k: "4 states", v: "Punjab · Haryana · Uttar Pradesh · Andhra Pradesh", href: "/our-story#regions", icon: "M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" },
              { k: "APEDA", v: "Registered rice exporter", icon: "M12 3l7 3v6c0 4.4-3 7.7-7 9-4-1.3-7-4.6-7-9V6zM9 12l2 2 4-4" },
              { k: "1 container", v: "Minimum order, private label included", icon: "M3 7h18v10H3zM7 7v10M11 7v10M15 7v10M19 7v10" },
            ].map((c) => {
              const inner = (
                <>
                  <span className="grid h-11 w-11 place-items-center border border-white/25 text-cream transition-colors group-hover:border-navy group-hover:bg-navy" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={c.icon} /></svg>
                  </span>
                  <span>
                    <b className="block text-[clamp(22px,2.4vw,32px)] font-bold leading-none tracking-[-0.04em] text-cream transition-colors group-hover:text-navy">{c.k}{c.href && <span className="ml-2 inline-block align-middle text-[14px]"><Arrow /></span>}</b>
                    <span className={`mt-2 block text-[14px] transition-colors group-hover:text-mute ${c.href ? "text-cream underline decoration-white/40 underline-offset-4" : "text-sky"}`}>{c.v}</span>
                  </span>
                </>
              );
              const cls = "group flex h-full min-h-[160px] flex-col justify-between gap-6 bg-navy p-5 transition-colors duration-500 hover:bg-cream md:min-h-[190px] md:p-7";
              return (
                <li key={c.k} className="reveal">
                  {c.href ? <Link href={c.href} className={cls} data-cursor="Map">{inner}</Link> : <div className={cls}>{inner}</div>}
                </li>
              );
            })}
          </ul>
        </div>
        <div className="border-y border-navy/12 bg-cream">
          <div className="flex items-stretch">
            <p className="relative z-[1] flex shrink-0 items-center border-r border-navy/12 bg-navy px-4 text-[11px] font-bold uppercase leading-tight tracking-[.12em] text-cream sm:px-8 sm:text-[12px]">Registered<br className="sm:hidden" /> with</p>
            <div className="marquee min-w-0 flex-1 py-5" aria-label="Registrations and certifications">
              <ul className="marquee-track m-0 list-none items-center p-0">
                {[...certs, ...certs, ...certs, ...certs].map((c, i) => (
                  <li key={`${c.id}-${i}`} aria-hidden={i >= certs.length || undefined} className="flex h-11 shrink-0 items-center gap-3">
                    {c.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={fileUrl(c.logo)!} alt={i >= certs.length ? "" : `${c.name} logo`} className="h-10 w-auto object-contain" />
                    ) : null}
                    <span className="whitespace-nowrap text-[15px] font-extrabold uppercase tracking-[-0.01em] text-navy">{c.name}</span>
                    <span className="ml-8 h-2 w-2 bg-navy/30" aria-hidden="true" />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* What we export */}
      <section className="band relative z-[2]" aria-labelledby="cats">
        <div className="wrap">
          <div className="mb-12 grid gap-6 md:grid-cols-[1.2fr_0.8fr] md:items-end">
            <div>
              <p className="eyebrow reveal">What we export</p>
              <Split as="h2" text="Rice first. More of India's harvest next" className="h-lg mt-5 max-w-[16ch]" />
            </div>
            <p id="cats" className="reveal text-[16px] text-mute">Every category runs on the sourcing network our family has built in the domestic grain trade since {s.tradingSince}.</p>
          </div>
          <CategoryAccordion
            items={cats.map((c) => {
              const list = products.filter((p) => p.categoryId === c.id);
              return {
                id: c.id,
                name: c.name,
                tagline: c.tagline,
                description: c.description,
                image: fileUrl(c.image),
                live: c.status === "live",
                href: `/products/${c.slug}`,
                chips: list.slice(0, 5).map((p) => ({ label: p.name.replace(/ Rice/, ""), href: `/products/${c.slug}/${p.slug}` })),
                more: { label: list.length > 5 ? `and ${list.length - 5} more` : "and many more", href: `/products/${c.slug}` },
              };
            })}
          />
        </div>
      </section>

      {/* Why choose us */}
      <section className="band relative z-[2] bg-paper" aria-labelledby="why">
        <div className="wrap grid gap-12 lg:grid-cols-2">
          <div className="flex flex-col gap-8">
            <div>
              <p className="eyebrow reveal">Why choose us</p>
              <Split as="h2" text="Why importers choose this *exporter*" className="h-lg mt-5 max-w-[14ch]" />
            </div>
            <ul id="why" className="m-0 list-none divide-y divide-line border-y border-line p-0">
              {why.map((w) => (
                <li key={w.l} className="reveal grid grid-cols-[96px_1fr] items-baseline gap-4 py-5 sm:grid-cols-[180px_1fr] sm:gap-8 sm:py-6">
                  <b className="text-[clamp(34px,3.4vw,46px)] font-semibold leading-none tracking-[-0.04em]"><CountUp value={w.v} /></b>
                  <span><b className="block text-[16px]">{w.l}</b><span className="text-[14.5px] text-mute">{w.d}</span></span>
                </li>
              ))}
            </ul>
            <ul className="reveal m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
              {promises.map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-[14.5px] font-medium text-navy">
                  <svg className="mt-[3px] shrink-0" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2F7D5B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12l5 5L20 6" /></svg>
                  {t}
                </li>
              ))}
            </ul>
            <Link href="/our-story" className="btn btn-arrow reveal self-start">Our story<Arrow /></Link>
          </div>
          <div className="img-zoom relative order-first min-h-[260px] overflow-hidden rounded-none sm:min-h-[380px] lg:order-none">
            {s.whyImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={fileUrl(s.whyImage)!} alt="Rice paddy field in India" className="absolute inset-[-8%_0] h-[116%] w-full object-cover" data-parallax="6" loading="lazy" />
            ) : (<WarehouseArt className="absolute inset-0 h-full w-full" />)}
          </div>
        </div>
      </section>

      {/* What importers ask for most */}
      {asks.length > 0 && (
        <section className="band relative z-[2] bg-navy" aria-labelledby="asks">
          <div className="wrap">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-12">
              <Split as="h2" text="What importers ask us for most" className="h-lg max-w-[16ch] !text-cream" />
              <Link href="/products" className="btn btn-light btn-arrow reveal">All products<Arrow /></Link>
            </div>
            <ul id="asks" className="m-0 grid list-none grid-cols-1 gap-4 p-0 min-[480px]:grid-cols-2 lg:grid-cols-4">
              {asks.map((a) => (
                <li key={a.key} className="reveal">
                  <Link href={a.href} className="group flex h-full flex-col overflow-hidden border border-white/12 bg-navy-2 transition-colors hover:border-cream" data-cursor="View">
                    <span className="relative block aspect-[4/3] overflow-hidden bg-navy-3">
                      {a.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={a.image} alt={a.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      )}
                      {a.soon && <span className="absolute left-3 top-3 bg-cream px-2.5 py-1 text-[11px] font-bold uppercase tracking-[.06em] text-navy">Coming soon</span>}
                    </span>
                    <span className="flex flex-1 flex-col gap-2 p-5">
                      <span className="text-[12px] font-semibold uppercase tracking-[.06em] text-sky">{a.kicker}</span>
                      <b className="text-[20px] font-bold leading-tight tracking-[-0.03em] text-cream">{a.title}</b>
                      <span className="text-[14px] text-sky">{a.text}</span>
                      <span className="mt-auto inline-flex items-center gap-2 pt-2 text-[13px] font-semibold text-cream">{a.soon ? "Register interest" : "Specifications"}<Arrow /></span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Our operation — slideshow + notes */}
      <section className="band relative z-[2]" aria-labelledby="ops">
        <div className="wrap">
          <div className="mb-8 grid gap-4 md:grid-cols-[1.1fr_0.9fr] md:items-end md:gap-8">
            <div>
              <p className="eyebrow reveal">Our operation</p>
              <Split as="h2" text="From mandi to container, handled by one team" className="h-lg mt-5 max-w-[18ch]" />
            </div>
            <p id="ops" className="reveal m-0 text-mute">We buy, test, pack and ship ourselves, so you deal with one desk from sample to bill of lading.</p>
          </div>
          {slides.length > 0 && <div className="reveal"><PhotoSlides slides={slides} /></div>}
          <ul className="mt-6 grid list-none grid-cols-1 gap-4 p-0 min-[480px]:grid-cols-2 lg:grid-cols-4">
            {notes.map((n, i) => (
              <li key={n.t} className={`note reveal ${i % 2 ? "lg:rotate-[0.8deg]" : "lg:-rotate-[0.8deg]"}`}>
                <span className="note-tape" aria-hidden="true" />
                {img(n.k) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={img(n.k)!} alt={n.alt} loading="lazy" className="aspect-[16/10] w-full object-cover" />
                )}
                <div className="p-4">
                  <b className="block text-[17px] tracking-[-0.02em] text-navy">{n.t}</b>
                  <p className="m-0 mt-1 text-[14px] text-mute">{n.d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How it works */}
      <section className="band relative z-[2] bg-paper" aria-labelledby="how">
        <div className="wrap">
          <div className="mb-12 grid gap-6 md:grid-cols-[1.2fr_0.8fr] md:items-end">
            <div>
              <p className="eyebrow reveal">How it works</p>
              <Split as="h2" text="A simpler way to import" className="h-lg mt-5" />
            </div>
            <p id="how" className="reveal text-mute">From your first message to the bill of lading, one export desk handles everything.</p>
          </div>
          <HowSteps steps={steps} />
        </div>
      </section>

      {/* Private label / white labelling */}
      <section className="band relative z-[2]" aria-labelledby="pl">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <LabelShowcase />
          <div className="flex flex-col gap-5">
            <p className="eyebrow reveal">Private label</p>
            <Split as="h2" text="Your brand. Our rice" className="h-lg" />
            <p id="pl" className="lead reveal m-0">White labelling means we pack our rice in bags printed with your brand. Buyers see your name on the front; the back carries the specifications, lab values and your address.</p>
            <div className="reveal"><WhiteLabelSteps /></div>
            <p className="reveal m-0 text-[14px] text-mute">25 and 50 kg sacks for wholesale, 1, 2 and 5 kg packs for retail shelves.</p>
            <div className="reveal flex flex-wrap gap-3">
              <Link href="/private-label#studio" className="btn btn-arrow" data-cursor="Try">Try the Brand Studio<Arrow /></Link>
              <Link href="/private-label" className="btn btn-ghost btn-arrow">How private label works<Arrow /></Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="band relative z-[2] bg-paper" aria-labelledby="faq">
        <div className="wrap grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow reveal">FAQ</p>
            <Split as="h2" text="Questions importers ask us" className="h-lg mt-5" />
            <p className="lead reveal mt-5">Not answered here? Our export desk replies within 24 hours.</p>
            <Link href="/contact" className="btn btn-ghost btn-arrow reveal mt-7">Contact the export desk<Arrow /></Link>
          </div>
          <div id="faq"><Faq items={faqs} /></div>
        </div>
      </section>

      {/* Final CTA — testimonials can be added above this block later */}
      <section className="relative z-[2] bg-navy text-cream" aria-labelledby="cta">
        <div className="wrap py-20 md:py-24">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <Split as="h2" text="Your first container starts with one message" className="h-xl max-w-[13ch]" style={{ color: "#FAF6EC" }} />
              <p className="reveal mt-6 max-w-[52ch] text-[17px] text-sky">Tell us the product, quantity and destination port. We reply within 24 hours with price, specifications and a sample plan, and we are ready to take your first order.</p>
            </div>
            <div id="cta" className="flex flex-col gap-5">
              <div className="flex flex-wrap gap-3">
                <Link href="/quote" className="btn btn-light btn-arrow" data-cursor="Quote">Get a Quote<Arrow /></Link>
                <a href={`https://wa.me/${s.whatsapp}`} rel="noopener" className="btn" style={{ boxShadow: "inset 0 0 0 1.5px #FAF6EC" }}>WhatsApp</a>
              </div>
              <div className="flex flex-col gap-1 text-[15px]">
                <a href={`mailto:${s.email}`} className="link-u self-start text-cream">{s.email}</a>
                <a href={`tel:${s.phone.replace(/[^+\d]/g, "")}`} className="link-u self-start text-cream">{s.phone}</a>
              </div>
            </div>
          </div>
          <div className="mt-14 border-t border-white/15 pt-8">
            <p className="eyebrow eyebrow-light">Happy to partner with</p>
            <ul className="m-0 mt-4 flex list-none flex-wrap gap-2 p-0">
              {partners.map((p) => <li key={p} className="border border-white/20 px-3 py-2 text-[13.5px] text-cream">{p}</li>)}
            </ul>
          </div>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faqLd)} />
    </>
  );
}
