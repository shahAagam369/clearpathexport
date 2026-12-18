import Link from "next/link";
import { getCertifications, getCategories, getSettings } from "@/lib/content";
import { fileUrl } from "@/lib/uploads";
import { Logo } from "./Logo";

export function Footer() {
  const s = getSettings();
  const logos = getCertifications().filter((c) => c.logo);
  const cats = getCategories();
  return (
    <footer className="relative z-[2] bg-navy-3 pb-28 text-sky lg:pb-0">
      {logos.length > 0 && (
        <div className="wrap border-b border-white/10 py-10 md:py-12">
          <p className="mb-6 text-[12px] font-semibold uppercase tracking-[.12em] text-white/60">Registrations &amp; certifications</p>
          <ul className="flex flex-wrap gap-3">
            {logos.map((c) => {
              const img = (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={fileUrl(c.logo)!} alt={c.name} title={c.number ? `${c.name} · ${c.number}` : c.name} className="max-h-[54px] w-auto max-w-full object-contain" loading="lazy" />
              );
              return (
                <li key={c.id} className="corners grid h-[84px] w-[150px] place-items-center bg-white px-4 sm:w-[170px]" style={{ ["--tick" as string]: "#0E1E3A" }}>
                  {c.verifyUrl ? <a href={c.verifyUrl} target="_blank" rel="noopener noreferrer" aria-label={`Verify ${c.name}`} className="grid h-full w-full place-items-center">{img}</a> : img}
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="flex flex-col gap-4">
          <Logo light height={56} />
          <p className="max-w-[34ch] text-[14.5px]">{s.heroIntro}</p>
        </div>
        <div>
          <p className="mb-3 text-[13px] font-semibold text-white">Products</p>
          <ul className="space-y-2 text-[14.5px]">
            {cats.map((c) => (<li key={c.id}><Link className="link-u" href={`/products/${c.slug}`}>{c.name}</Link>{c.status !== "live" && <span className="ml-2 text-[11px] font-semibold uppercase tracking-[.06em] text-sky/70">Soon</span>}</li>))}
            <li><Link className="link-u" href="/products">All products</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-3 text-[13px] font-semibold text-white">Company</p>
          <ul className="space-y-2 text-[14.5px]">
            <li><Link className="link-u" href="/">Home</Link></li>
            <li><Link className="link-u" href="/our-story">Our story</Link></li>
            <li><Link className="link-u" href="/quality">Quality</Link></li>
            <li><Link className="link-u" href="/private-label">Private label</Link></li>
            <li><Link className="link-u" href="/quote">Request a quote</Link></li>
          </ul>
        </div>
        <address className="not-italic">
          <p className="mb-3 text-[13px] font-semibold text-white">Contact</p>
          <p className="text-[14.5px]">{s.address}</p>
          <p className="mt-2 text-[14.5px]"><a className="link-u" href={`tel:${s.phone?.replace(/\s/g, "")}`}>{s.phone}</a></p>
          <p className="text-[14.5px] break-all"><a className="link-u" href={`mailto:${s.email}`}>{s.email}</a></p>
        </address>
      </div>
      <div className="wrap pointer-events-none select-none overflow-hidden" aria-hidden="true">
        <p className="whitespace-nowrap text-[clamp(40px,16.6vw,380px)] font-extrabold uppercase leading-[.8] tracking-[-0.06em] text-white/[.06]">Clearpath</p>
      </div>
      <div className="wrap flex flex-wrap justify-between gap-3 border-t border-white/10 py-6 text-[12.5px] text-white/55">
        <span>© {new Date().getFullYear()} {s.legalName}. All rights reserved.</span>
        <span>Grain trade since {s.tradingSince} · Export division since {s.exportSince}</span>
      </div>
    </footer>
  );
}
