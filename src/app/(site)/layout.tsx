import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Loader } from "@/components/Loader";
import { Cursor } from "@/components/Cursor";
import { SmoothScroll } from "@/components/SmoothScroll";
import { LiveRefresh } from "@/components/LiveRefresh";
import { StickyQuote } from "@/components/HomeBlocks";
import { getCategories, getSettings } from "@/lib/content";
import { SITE, jsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = getSettings();
  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: s.brandName,
    legalName: s.legalName,
    url: SITE,
    email: s.email,
    telephone: s.phone,
    foundingDate: s.tradingSince,
    address: { "@type": "PostalAddress", streetAddress: s.address, addressCountry: "IN" },
    description: s.heroIntro,
  };
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-none focus:bg-navy focus:px-4 focus:py-2 focus:text-cream">Skip to content</a>
      <Loader />
      <Header whatsapp={s.whatsapp} cats={getCategories().map((c) => ({ slug: c.slug, name: c.name, live: c.status === "live" }))} />
      <main id="main">{children}</main>
      <Footer />
      <StickyQuote />
      <Cursor />
      <SmoothScroll />
      <LiveRefresh />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(org)} />
    </>
  );
}
