import type { Metadata } from "next";
import { Split } from "@/components/Split";
import { ProcessSteps } from "@/components/ProcessSteps";
import { getCertifications, getSettings } from "@/lib/content";
import { fileUrl } from "@/lib/uploads";
import { meta } from "@/lib/seo";

export const metadata: Metadata = meta({
  title: "Quality & Certifications — Lab-Tested Export Rice, APEDA Registered",
  description: "How Clearpath Export sources, mills, sorts, tests and inspects every rice batch. Licences and certifications with numbers: APEDA RCMC, IEC, FSSAI, GST and more.",
  path: "/quality",
  keywords: ["APEDA registered rice exporter", "rice quality inspection SGS", "export quality basmati rice"],
});

const docs = [
  { t: "Lab report (certificate of analysis)", d: "Moisture, broken, length and purity tested on your batch.", by: "NABL-accredited lab", when: "With proforma" },
  { t: "Commercial invoice & packing list", d: "Value, weights, marks and bag counts for customs.", by: "Clearpath Export", when: "At shipment" },
  { t: "Certificate of origin", d: "Confirms Indian origin; preferential forms where a trade deal applies.", by: "Chamber / EIC", when: "At shipment" },
  { t: "Phytosanitary certificate", d: "Plant health clearance required by most importing countries.", by: "Plant Quarantine, Govt. of India", when: "Before sailing" },
  { t: "Fumigation certificate", d: "Container fumigation by an approved agency.", by: "Approved fumigator", when: "Before sailing" },
  { t: "Inspection certificate", d: "Independent check of quality, weight and packing, when you ask for it.", by: "SGS · Intertek · your agent", when: "On request" },
  { t: "Bill of lading", d: "Title document released against payment terms.", by: "Shipping line", when: "After sailing" },
];

export default function Quality() {
  const s = getSettings();
  const certs = getCertifications();
  const steps = [
    { t: "Sourcing", d: "Paddy and milled rice from partner mills we have traded with for years, matched to your specification." },
    { t: "Milling", d: "Hulling, whitening and polishing in modern mills, with vintage storage of 6–12 months for basmati grades." },
    { t: "Sortex sorting", d: "Optical colour sorting removes discoloured, chalky and foreign grains." },
    { t: "Lab testing", d: "Moisture, grain length, broken percentage, purity and chalkiness are tested for every batch." },
    { t: "Packing", d: "Weighed and packed in your chosen bags, with batch numbers printed for traceability." },
    { t: "Inspection & loading", d: "Third-party inspection on request, fumigation, and photographed container stuffing." },
  ];
  return (
    <>
      <section className="pt-40 pb-14">
        <div className="wrap">
          <p className="eyebrow reveal">Quality</p>
          <Split as="h1" text="Every batch checked before it leaves India." className="h-xl mt-5 max-w-[15ch]" immediate />
          <p className="lead reveal mt-7">The same checks we apply in the domestic trade, documented for importers: specification, lab report and inspection, before payment.</p>
        </div>
      </section>
      <ProcessSteps steps={steps.map((st, i) => ({ ...st, img: fileUrl(s[`processImage${i + 1}`]) }))} />
      <section className="band bg-navy text-cream" aria-labelledby="docs">
        <div className="wrap">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
            <div className="flex flex-col gap-5 lg:sticky lg:top-32 lg:self-start">
              <p className="eyebrow reveal !text-sky">Export documents</p>
              <h2 id="docs" className="h-lg reveal" style={{ color: "#FAF6EC" }}>The paperwork that travels with your rice</h2>
              <p className="reveal text-[16px] leading-relaxed text-sky">A lab report for your batch comes with the proforma invoice. Pre-shipment inspection by SGS, Intertek or your own agency can be arranged before you pay the balance.</p>
              {s.sampleReportPdf ? (
                <a href={fileUrl(s.sampleReportPdf)!} target="_blank" rel="noopener" className="btn btn-light reveal mt-2 self-start">Download a sample lab report (PDF)</a>
              ) : (
                <a href="/quote" className="btn btn-light reveal mt-2 self-start">Ask for a sample lab report</a>
              )}
            </div>
            <ol className="m-0 list-none p-0">
              <li className="hidden grid-cols-[48px_1fr_150px_110px] gap-4 border-b border-white/15 pb-3 text-[11.5px] font-semibold uppercase tracking-[.1em] text-sky/70 md:grid">
                <span>No.</span><span>Document</span><span>Issued by</span><span className="text-right">When</span>
              </li>
              {docs.map((d, i) => (
                <li key={d.t} className="doc-row reveal group grid grid-cols-[40px_1fr] gap-x-4 gap-y-1 border-b border-white/15 py-5 md:grid-cols-[48px_1fr_150px_110px] md:items-center md:gap-4">
                  <span className="text-[13px] font-semibold tabular-nums text-sky/70">{String(i + 1).padStart(2, "0")}</span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-3 text-[17px] font-semibold text-cream md:text-[19px]">
                      <svg className="shrink-0 text-sky transition-colors group-hover:text-cream" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></svg>
                      {d.t}
                    </p>
                    <p className="mt-1 text-[13.5px] text-sky">{d.d}</p>
                  </div>
                  <span className="col-start-2 text-[13px] text-sky md:col-start-auto md:text-[13.5px]"><span className="md:hidden">Issued by </span>{d.by}</span>
                  <span className="col-start-2 text-[12.5px] font-semibold text-cream/80 md:col-start-auto md:text-right"><span className="rounded-none border border-white/20 px-2.5 py-1">{d.when}</span></span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
      <section className="band" aria-labelledby="lic">
        <div className="wrap">
          <h2 id="lic" className="h-lg reveal mb-10">Licences and certifications</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {certs.map((c) => (
              <article key={c.id} className="reveal card flex flex-col gap-3 p-6">
                <div className="grid h-16 place-items-center rounded-none bg-cream">
                  {c.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={fileUrl(c.logo)!} alt={`${c.name} logo`} className="max-h-12 w-auto object-contain" />
                  ) : (<span className="font-display text-[20px]">{c.name}</span>)}
                </div>
                <h3 className="text-[20px]">{c.name}</h3>
                {c.number && <p className="text-[14px] text-mute">{c.number}</p>}
                <div className="mt-auto flex flex-wrap gap-3 text-[14px] font-semibold">
                  {c.pdf && <a className="link-u" href={fileUrl(c.pdf)!} target="_blank" rel="noopener">Certificate</a>}
                  {c.verifyUrl && <a className="link-u" href={c.verifyUrl} target="_blank" rel="noopener noreferrer">Verify ↗</a>}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
