import Link from "next/link";
import type { Metadata } from "next";
import { Split } from "@/components/Split";
import { Timeline } from "@/components/Timeline";
import { WarehouseArt } from "@/components/Art";
import { getSettings } from "@/lib/content";
import { fileUrl } from "@/lib/uploads";
import { meta } from "@/lib/seo";

export const metadata: Metadata = meta({
  title: "Our Story — Three Decades of Indian Grain Trade, Now Exporting",
  description: "Clearpath Export grew out of a family grain wholesale business trading in India's domestic markets since the 1990s. Meet the team and see how our export division works.",
  path: "/our-story",
  keywords: ["Indian grain trading company", "family rice business India"],
});

const values = [
  { t: "Say the real spec", d: "We quote what the lab will confirm, not what wins the order." },
  { t: "Same rice, every batch", d: "Your second container should match your first. We keep reference samples." },
  { t: "Answer the phone", d: "One person owns your order from quote to bill of lading." },
  { t: "Think in years", d: "We would rather lose a price war than a long-term buyer." },
];
const regions = [
  { s: "Punjab & Haryana", v: "1121 and 1509 basmati: steam, golden sella and white sella" },
  { s: "Uttar Pradesh", v: "Sugandha and traditional basmati for value retail" },
  { s: "Andhra Pradesh & Telangana", v: "Sona Masoori, raw and steamed" },
  { s: "West Bengal & Odisha", v: "IR64 and long grain parboiled for bulk markets" },
];
const initials = (n?: string) => (n || "Clear Path").split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

export default function OurStory() {
  const s = getSettings();
  const years = Math.max(1, new Date().getFullYear() - Number(s.tradingSince || 1994));
  const creds = (s.founderCredentials || "").split("\n").map((x) => x.trim()).filter(Boolean);
  const team = [1, 2, 3].map((n) => ({ name: s[`leader${n}Name`] || "", role: s[`leader${n}Role`] || "", bio: s[`leader${n}Bio`] || "", image: s[`leader${n}Image`] || "" })).filter((m) => m.role || m.name);
  const events = [
    { year: s.tradingSince, title: "Grain wholesale begins", text: "Our family starts trading rice and grains in India's domestic wholesale markets." },
    { year: "Growth", title: "A network of mills and buyers", text: "Years of trading build long relationships with mills, brokers and buyers across North and South India." },
    { year: "Today", title: "Warehousing and handling", text: "Our own handling, storage and dispatch for domestic customers, run on the same standards we now apply to export." },
    { year: s.exportSince, title: "Export division opens", text: "Clearpath Export starts shipping Indian rice to importers, with spices and pulses next." },
  ];
  return (
    <>
      <section className="pt-40 pb-16">
        <div className="wrap">
          <p className="eyebrow reveal">Our story</p>
          <Split as="h1" text={`In India's grain markets since ${s.tradingSince}.`} className="h-xl mt-5 max-w-[15ch]" immediate />
          <p className="lead reveal mt-7">Clearpath Export is the export division of a family grain trading business. The relationships, judgement and discipline built over three decades of domestic trade are what we now offer importers abroad.</p>
        </div>
      </section>
      <section className="relative h-[60vh] min-h-[380px] overflow-hidden" aria-hidden="true">
        <div className="absolute inset-[-12%_0]" data-parallax="10">
          {s.storyImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={fileUrl(s.storyImage)!} alt="" className="h-full w-full object-cover" />
          ) : (<WarehouseArt className="h-full w-full" />)}
        </div>
      </section>
      <section className="band" aria-labelledby="then-now">
        <div className="wrap">
          <div className="mb-12 grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
            <div>
              <p className="eyebrow reveal">Then and now</p>
              <Split as="h2" text="Same people. A longer route." className="h-lg mt-5" />
            </div>
            <p className="reveal text-mute lg:text-[17px]">For {years}+ years our customers were traders, wholesalers and retailers across India. The export division takes that same buying discipline and adds what international buyers need: documented specs, export packing and a full document set.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {[
              { k: `Since ${s.tradingSince}`, t: "Domestic grain trade", pts: ["Buying direct from mills and mandis", "Batch-by-batch checking before dispatch", "Storage, handling and truck dispatch", "Credit and relationships built over decades"] },
              { k: `Since ${s.exportSince}`, t: "Export division", pts: ["Rice to importers, distributors and retail chains", "Lab-tested specs and pre-shipment samples", "Your brand or ours, in export-grade packing", "FOB, CFR and CIF with the full document set"] },
            ].map((c, i) => (
              <article key={c.t} className={`reveal flex flex-col gap-5 rounded-none p-7 md:p-10 ${i ? "bg-navy text-cream" : "border border-line bg-white"}`}>
                <p className={`text-[13px] font-semibold uppercase tracking-[.1em] ${i ? "text-sky" : "text-mute"}`}>{c.k}</p>
                <h3 className="text-[clamp(26px,3vw,36px)] font-bold leading-tight tracking-[-0.02em]" style={i ? { color: "#FAF6EC" } : undefined}>{c.t}</h3>
                <ul className="flex flex-col gap-3">
                  {c.pts.map((x) => (<li key={x} className={`flex items-start gap-3 border-t pt-3 text-[15px] ${i ? "border-white/15 text-cream/90" : "border-line"}`}><span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-none ${i ? "bg-sky" : "bg-navy"}`} aria-hidden="true" />{x}</li>))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band bg-cream-2" aria-labelledby="tl">
        <div className="wrap">
          <p className="eyebrow reveal">Timeline</p>
          <h2 id="tl" className="h-lg reveal mb-14 mt-5">From wholesale to export</h2>
          <Timeline events={events} />
        </div>
      </section>

      <section className="band" aria-labelledby="values">
        <div className="wrap">
          <p className="eyebrow reveal">How we work</p>
          <Split as="h2" text="Four rules we have traded by." className="h-lg mb-12 mt-5 max-w-[18ch]" />
          <ol className="m-0 grid list-none gap-px overflow-hidden rounded-none border border-line bg-line p-0 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <li key={v.t} className="reveal flex flex-col gap-3 bg-white p-7">
                <span className="text-[13px] font-semibold tabular-nums text-mute">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="text-[21px] font-bold leading-tight">{v.t}</h3>
                <p className="text-[14.5px] text-mute">{v.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band bg-navy text-cream" aria-labelledby="regions">
        <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="flex flex-col gap-5">
            <p className="eyebrow reveal !text-sky">Where our rice comes from</p>
            <h2 id="regions" className="h-lg reveal" style={{ color: "#FAF6EC" }}>Sourced where each variety grows best</h2>
            <p className="reveal text-sky">We buy from mills we have worked with for years, in the regions known for each variety.</p>
          </div>
          <ul className="m-0 list-none divide-y divide-white/15 border-y border-white/15 p-0">
            {regions.map((r) => (
              <li key={r.s} className="reveal grid gap-1 py-5 sm:grid-cols-[1fr_1.2fr] sm:items-center sm:gap-6">
                <p className="text-[20px] font-semibold text-cream">{r.s}</p>
                <p className="text-[14.5px] text-sky">{r.v}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band" aria-labelledby="team">
        <div className="wrap">
          <p className="eyebrow reveal">Leadership</p>
          <div className="mt-8 grid items-stretch gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-none bg-navy lg:aspect-auto lg:min-h-[560px]">
              {s.founderImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={fileUrl(s.founderImage)!} alt={s.founderName || "Founder"} className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <div className="absolute inset-0 grid place-items-center" style={{ background: "radial-gradient(90% 70% at 50% 30%, #1B3361, #0E1E3A)" }}>
                  <span className="font-display text-[clamp(90px,14vw,170px)] font-extrabold tracking-[-0.06em] text-cream/90">{initials(s.founderName)}</span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 p-6 text-cream" style={{ background: "linear-gradient(180deg, transparent, rgba(10,20,40,.85))" }}>
                <p className="text-[20px] font-bold">{s.founderName || "Our founder"}</p>
                <p className="text-[14px] text-sky">{s.founderRole}</p>
              </div>
            </div>
            <div className="flex min-w-0 flex-col gap-7">
              <h2 id="team" className="h-lg reveal">You deal with the family, not a broker</h2>
              {s.founderQuote && (
                <blockquote className="reveal m-0 border-l-2 border-navy pl-6 text-[clamp(20px,2.2vw,26px)] font-medium leading-snug tracking-[-0.01em]">
                  &ldquo;{s.founderQuote}&rdquo;
                  <footer className="mt-3 text-[14px] font-semibold not-italic text-mute">— {s.founderName || "Founder"}, {s.founderRole}</footer>
                </blockquote>
              )}
              <p className="reveal text-[16px] leading-relaxed text-mute">{s.founderBio || "Every export enquiry is handled by the same people who have run our grain business for years. You get direct answers on price, quality and timing, and one person who is accountable for your container."}</p>
              {creds.length > 0 && (
                <ul className="reveal m-0 flex list-none flex-col gap-3 p-0">
                  {creds.map((c) => (<li key={c} className="flex items-start gap-3 text-[15px] font-medium"><svg className="mt-[3px] shrink-0 text-paddy" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>{c}</li>))}
                </ul>
              )}
              <div className="reveal mt-auto flex flex-wrap gap-3">
                <Link href="/contact" className="btn btn-arrow" data-cursor="Talk">Talk to us directly</Link>
                <Link href="/quality" className="btn btn-ghost">How we check quality</Link>
              </div>
            </div>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {team.map((m) => (
              <article key={m.role} className="reveal flex gap-4 rounded-none border border-line bg-white p-5 md:flex-col md:p-6">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-none bg-cream-2 md:h-20 md:w-20">
                  {m.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={fileUrl(m.image)!} alt={m.name || m.role} className="h-full w-full object-cover" />
                  ) : (<span className="grid h-full w-full place-items-center text-[20px] font-extrabold text-navy">{initials(m.name || m.role)}</span>)}
                </div>
                <div className="min-w-0">
                  {m.name && <h3 className="text-[19px] font-bold">{m.name}</h3>}
                  <p className={m.name ? "text-[13.5px] font-semibold text-mute" : "text-[19px] font-bold"}>{m.role}</p>
                  <p className="mt-2 text-[14px] text-mute">{m.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band bg-cream-2" aria-labelledby="cta">
        <div className="wrap flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <h2 id="cta" className="h-md reveal max-w-[22ch]">Ready to see our rice for yourself? Start with a sample</h2>
          <div className="reveal flex flex-wrap gap-3">
            <Link href="/quote?sample=1" className="btn btn-arrow">Request a sample</Link>
            <Link href="/products/rice" className="btn btn-ghost">See rice varieties</Link>
          </div>
        </div>
      </section>
    </>
  );
}
