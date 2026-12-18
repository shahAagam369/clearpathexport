import Link from "next/link";
import type { Metadata } from "next";
import { Split } from "@/components/Split";
import { getPaymentMethods, getSettings } from "@/lib/content";
import { meta } from "@/lib/seo";
import { fileUrl } from "@/lib/uploads";

export const metadata: Metadata = meta({
  title: "Contact the Export Desk — Rice Exporter in India",
  description: "Contact Clearpath Export's export desk by phone, WhatsApp or email. Office address, working hours (IST) and how to verify our payment details safely.",
  path: "/contact",
  keywords: ["contact rice exporter India", "rice supplier WhatsApp"],
});

export default function Contact() {
  const s = getSettings();
  const pays = getPaymentMethods();
  const rows = [
    { k: "Export desk", v: s.contactName },
    { k: "Phone", v: s.phone, href: `tel:${s.phone.replace(/\s/g, "")}` },
    { k: "WhatsApp", v: `+${s.whatsapp}`, href: `https://wa.me/${s.whatsapp}` },
    { k: "Email", v: s.email, href: `mailto:${s.email}` },
    { k: "Hours", v: s.hours },
  ];
  return (
    <>
      <section className="pt-40 pb-14">
        <div className="wrap">
          <p className="eyebrow reveal">Contact</p>
          <Split as="h1" text="Talk to the export desk." className="h-xl mt-5 max-w-[12ch]" immediate />
        </div>
      </section>
      <section className="pb-28">
        <div className="wrap grid gap-10 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <dl className="card divide-y divide-line p-2">
              {rows.map((r) => (
                <div key={r.k} className="flex flex-wrap items-center justify-between gap-3 px-5 py-5">
                  <dt className="text-[14px] font-semibold text-mute">{r.k}</dt>
                  <dd className="m-0 text-right text-[16px] font-semibold break-all">{r.href ? <a className="link-u" href={r.href} rel="noopener">{r.v}</a> : r.v}</dd>
                </div>
              ))}
            </dl>
            <address className="card p-6 not-italic">
              <p className="text-[14px] font-semibold text-mute">Office</p>
              <p className="mt-2 text-[16px]">{s.address}</p>
            </address>
            <div className="overflow-hidden rounded-none border border-line bg-white">
              <div className="flex items-start gap-3 border-b border-line bg-[#FFF8E6] p-5">
                <svg className="mt-0.5 shrink-0 text-[#8A6A1F]" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z" /><path d="M9 12l2 2 4-4" /></svg>
                <div>
                  <p className="font-semibold">Payment safety</p>
                  <p className="mt-1 text-[14px] text-mute">We never change bank details by email. Before any payment, confirm our account details by phone with the export desk.</p>
                </div>
              </div>
              {pays.length > 0 && (
                <div className="flex flex-col gap-5 p-5">
                  {(["bank", "card"] as const).map((k) => {
                    const list = pays.filter((m) => m.kind === k);
                    if (!list.length) return null;
                    return (
                      <div key={k}>
                        <p className="mb-2.5 text-[11.5px] font-semibold uppercase tracking-[.1em] text-mute">{k === "bank" ? "Export orders" : "Samples & domestic"}</p>
                        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                          {list.map((m) => (
                            <li key={m.id} title={m.note} className="flex h-[58px] min-w-0 items-center justify-center rounded-none border border-line bg-cream px-3 text-center">
                              {m.logo ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={fileUrl(m.logo)!} alt={m.name} className="max-h-7 w-auto max-w-full object-contain" loading="lazy" />
                              ) : (
                                <span className="truncate text-[13.5px] font-bold tracking-[-0.01em] text-navy">{m.name}</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                  <p className="text-[12.5px] text-mute">Export contracts are usually paid by LC or bank transfer against shipping documents. Payment terms are agreed in your proforma invoice.</p>
                </div>
              )}
            </div>
            <Link href="/quote" className="btn mt-2 self-start">Request a quote</Link>
          </div>
          <div className="relative min-h-[420px] overflow-hidden rounded-none border border-line bg-cream-2">
            {s.mapQuery ? (
              <iframe
                title="Office location map"
                src={`https://www.google.com/maps?q=${encodeURIComponent(s.mapQuery)}&output=embed`}
                className="absolute inset-0 h-full w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : s.fieldImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={fileUrl(s.fieldImage)!} alt="Container ship leaving an Indian port" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
