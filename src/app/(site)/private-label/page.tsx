import Link from "next/link";
import type { Metadata } from "next";
import { Split } from "@/components/Split";
import { BrandStudio } from "@/components/BrandStudio";
import { Bag } from "@/components/Bag";
import { meta } from "@/lib/seo";
import { getSettings } from "@/lib/content";
import { fileUrl } from "@/lib/uploads";
import { StackCards } from "@/components/Sections";

export const metadata: Metadata = meta({
  title: "Private Label Rice Manufacturer — Your Brand, Indian Basmati Rice",
  description: "Private label and white label rice packing for importers, distributors and supermarkets. BOPP, jute and non-woven bags from 1 kg to 50 kg. Preview your brand in our Brand Studio.",
  path: "/private-label",
  keywords: ["private label rice", "white label basmati rice", "rice packing company India", "OEM rice supplier"],
});


const packs = [
  { key: "packImageRetail", t: "Retail pouch", s: "1 kg · 2 kg", d: "Printed laminated pouches with zipper or heat seal, packed in master cartons.", chips: ["Zipper or heat seal", "Matte or gloss", "Window option"], kind: "pouch" as const, colour: "#7A1F2B" },
  { key: "packImageBopp", t: "BOPP printed bag", s: "5 kg · 10 kg · 20 kg", d: "High-gloss, full-colour printed bags for supermarket shelves.", chips: ["Up to 8 colours", "Handle optional", "Gusseted"], kind: "sack" as const, colour: "#13284D" },
  { key: "packImageNonwoven", t: "Non-woven bag", s: "5 kg · 10 kg · 25 kg", d: "Reusable fabric-feel bags with stitched handles, popular in the Gulf.", chips: ["Stitched handles", "Zip closure", "Reusable"], kind: "sack" as const, colour: "#2F7D5B" },
  { key: "packImagePP", t: "PP woven sack", s: "25 kg · 50 kg", d: "Strong woven polypropylene sacks for wholesale, with or without liner.", chips: ["Inner liner option", "Machine stitched", "Printed 1–3 colours"], kind: "sack" as const, colour: "#0E1E3A" },
  { key: "packImageJute", t: "Jute sack", s: "25 kg · 50 kg", d: "Natural jute for traditional and premium bulk markets.", chips: ["Food-grade jute", "Stencil print", "Breathable"], kind: "sack" as const, colour: "#8A6A1F" },
];
const steps = [
  { t: "Choose the rice", d: "Variety, grade and crop year, confirmed with a sample." },
  { t: "Choose the pack", d: "Bag type, size and cartons or bales per container." },
  { t: "Approve artwork", d: "Your artwork, checked against your country's labelling rules." },
  { t: "Approve sample & ship", d: "Printed sample bag first, then production and loading." },
];

export default async function PrivateLabel() {
  const st = await getSettings();
  return (
    <>
      <section className="relative overflow-hidden pt-32 pb-16 md:pt-40 md:pb-24">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
          <div className="flex min-w-0 flex-col gap-6">
            <p className="eyebrow reveal">Private label · White label</p>
            <Split as="h1" text="Your brand on Indian rice, packed and shipped by us." className="h-lg max-w-[16ch] !normal-case" immediate />
            <p className="lead reveal max-w-[52ch]">We source, clean, pack and label Indian rice under your brand for importers, distributors, supermarket chains and food service companies.</p>
            <div className="reveal flex flex-wrap gap-3">
              <a href="#studio" className="btn btn-arrow" data-cursor="Try">Preview your bag</a>
              <Link href="/quote?product=Private%20label%20rice" className="btn btn-ghost">Discuss your brand</Link>
            </div>
            <dl className="reveal mt-2 grid grid-cols-1 divide-y divide-line border-y border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {[["Minimum order", "1 × 20 ft container"], ["Lead time", "15–25 days after artwork"], ["Labelling", "Built to your market's rules"]].map(([k, v]) => (
                <div key={k} className="py-4 sm:px-5 sm:first:pl-0"><dt className="text-[12px] font-semibold uppercase tracking-[.08em] text-mute">{k}</dt><dd className="m-0 mt-1 text-[15px] font-semibold">{v}</dd></div>
              ))}
            </dl>
          </div>
          <div className="relative mx-auto w-full max-w-[560px]" aria-label="Rice bags in three sizes printed with your brand">
            <div className="relative aspect-[5/4] w-full overflow-hidden rounded-none" style={{ background: "radial-gradient(120% 90% at 50% 20%, #FFFFFF 0%, #F3ECDC 55%, #E6DCC5 100%)" }}>
              <div className="absolute inset-x-0 bottom-0 h-[28%]" style={{ background: "linear-gradient(180deg, rgba(14,30,58,0) 0%, rgba(14,30,58,.06) 100%)" }} />
              <div className="absolute bottom-[7%] left-[3%] h-[52%] w-[30%]" data-parallax="6"><Bag kind="pouch" brand="Your Brand" size="1 KG" label="#7A1F2B" variety="BASMATI RICE" /></div>
              <div className="absolute bottom-[5%] left-1/2 h-[86%] w-[50%] -translate-x-1/2"><Bag brand="Your Brand" size="25 KG" label="#13284D" /></div>
              <div className="absolute bottom-[7%] right-[3%] h-[62%] w-[32%]" data-parallax="10"><Bag brand="Your Brand" size="10 KG" label="#2F7D5B" variety="SELLA BASMATI RICE" /></div>
            </div>
            <ul className="mt-4 flex flex-wrap gap-2 text-[12.5px] font-semibold text-mute">
              {["1 kg pouch", "10 kg BOPP", "25 kg woven sack"].map((c) => (<li key={c} className="rounded-none border border-line bg-white px-3 py-1.5">{c}</li>))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-20" aria-labelledby="packs">
        <div className="wrap">
          <p className="eyebrow reveal">Pack types</p>
          <Split as="h2" text="Pack types and sizes" className="h-lg mt-5 mb-12 max-w-[18ch]" />
          <div id="packs">
            <StackCards
              items={packs.map((p, i) => ({
                n: String(i + 1).padStart(2, "0"),
                kicker: p.s,
                title: p.t,
                text: p.d,
                chips: p.chips,
                image: st[p.key] ? fileUrl(st[p.key]) ?? undefined : undefined,
                art: (
                  <div className="absolute inset-0 grid place-items-center" style={{ background: "radial-gradient(100% 80% at 50% 25%, #FFFFFF 0%, #EFE7D6 60%, #DFD3BA 100%)" }}>
                    <div className="h-[82%] w-[62%] max-w-[300px]"><Bag kind={p.kind} brand="Your Brand" size={p.s.split(" · ").pop()!.toUpperCase()} label={p.colour} /></div>
                  </div>
                ),
              }))}
            />
          </div>
          <p className="mt-2 text-[13.5px] text-mute">Photos show typical pack types. Your bags are printed to your approved artwork.</p>
        </div>
      </section>

      <section className="band" aria-labelledby="steps">
        <div className="wrap grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <p className="eyebrow reveal">How it works</p>
            <h2 id="steps" className="h-lg reveal mt-4">Four steps from idea to container</h2>
          </div>
          <ol className="m-0 flex list-none flex-col gap-5 p-0">
            {steps.map((s, i) => (
              <li key={s.t} className="reveal card flex gap-6 p-7">
                <span className="font-display text-[44px] leading-none text-navy/25">{i + 1}</span>
                <div><h3 className="text-[24px]">{s.t}</h3><p className="mt-2 text-mute">{s.d}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="studio" className="band bg-cream-2" aria-labelledby="studio-h">
        <div className="wrap">
          <p className="eyebrow reveal">Brand Studio</p>
          <Split as="h2" text="See your brand on a real bag." className="h-lg mt-4 mb-4" />
          <p id="studio-h" className="lead reveal mb-12">The preview is free and instant. Sign in to receive one AI product video of your pack.</p>
          <BrandStudio />
        </div>
      </section>
    </>
  );
}
