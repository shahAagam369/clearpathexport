"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { Arrow, IstClock } from "./Sections";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/private-label", label: "Private Label" },
  { href: "/our-story", label: "Our Story" },
  { href: "/quality", label: "Quality" },
  { href: "/contact", label: "Contact" },
];

type NavCat = { slug: string; name: string; live: boolean };

export function Header({ whatsapp, cats = [] }: { whatsapp: string; cats?: NavCat[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState(false);
  const [solid, setSolid] = useState(false);

  // header stays in place; it only gains a soft background once the page scrolls
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setOpen(false); setDrop(false); }, [path]);
  // stop the page behind the menu from scrolling while it is open
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [open]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  return (
    <>
      <header
        className="fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-500"
        style={{
          background: solid ? "rgba(250,246,236,.97)" : "transparent",
          boxShadow: solid ? "0 1px 0 #E4DCC8" : "none",
          transitionTimingFunction: "cubic-bezier(.2,.8,.2,1)",
        }}
      >
        <div className="wrap flex h-[76px] items-center gap-6">
          <Link href="/" aria-label="Clearpath Export home" data-cursor="Home">
            <Logo height={44} />
          </Link>
          <nav aria-label="Main" className="mx-auto hidden items-center gap-1 rounded-none border border-line bg-white/90 p-1.5 shadow-[0_8px_30px_-18px_rgba(14,30,58,.35)] lg:flex">
            {NAV.map((n) => {
              const on = n.href === "/" ? path === "/" : path.startsWith(n.href);
              const cls = "rounded-none px-3 py-2 text-[14px] font-medium transition-colors xl:px-4 duration-300 hover:bg-cream";
              const st = on ? { background: "#0E1E3A", color: "#fff" } : {};
              if (n.href !== "/products" || cats.length === 0) {
                return (
                  <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined} className={cls} style={st}>
                    {n.label}
                  </Link>
                );
              }
              return (
                <div key={n.href} className="relative" onMouseEnter={() => setDrop(true)} onMouseLeave={() => setDrop(false)}
                  onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDrop(false); }}
                  onKeyDown={(e) => e.key === "Escape" && setDrop(false)}>
                  <Link href={n.href} aria-current={on ? "page" : undefined} className={`${cls} inline-flex items-center gap-1.5`} style={st} onFocus={() => setDrop(true)} aria-haspopup="true" aria-expanded={drop}>
                    {n.label}
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className="transition-transform" style={{ transform: drop ? "rotate(180deg)" : "none" }}><path d="M2 3.5 5 6.5 8 3.5" /></svg>
                  </Link>
                  <div className="absolute left-1/2 top-full z-10 w-[300px] pt-3 transition-[opacity,visibility,transform] duration-300"
                    style={{ opacity: drop ? 1 : 0, visibility: drop ? "visible" : "hidden", transform: `translateX(-50%) translateY(${drop ? 0 : 6}px)` }}>
                    <ul className="corners m-0 list-none border border-line bg-white p-2 shadow-[0_24px_50px_-24px_rgba(14,30,58,.45)]">
                      {cats.map((c) => (
                        <li key={c.slug}>
                          <Link href={`/products/${c.slug}`} tabIndex={drop ? 0 : -1} className="flex items-center justify-between gap-3 px-3 py-2.5 text-[14px] font-medium text-navy transition-colors hover:bg-cream">
                            <span>{c.name}</span>
                            {!c.live && <span className="text-[10.5px] font-bold uppercase tracking-[.06em] text-mute">Soon</span>}
                          </Link>
                        </li>
                      ))}
                      <li className="mt-1 border-t border-line pt-1">
                        <Link href="/products" tabIndex={drop ? 0 : -1} className="flex items-center justify-between px-3 py-2.5 text-[13.5px] font-semibold text-navy hover:bg-cream">All products<Arrow /></Link>
                      </li>
                    </ul>
                  </div>
                </div>
              );
            })}
          </nav>
          <div className="ml-auto hidden items-center gap-5 lg:flex">
            <span className="hidden text-right text-[12px] font-medium leading-tight text-mute xl:block">India<br /><IstClock /></span>
            <Link href="/account" aria-label="Account" title="Account" data-cursor="" className="grid h-[42px] w-[42px] place-items-center rounded-none border border-navy/15 bg-white/90 text-navy transition-colors hover:bg-navy hover:text-cream" style={{ ...(path.startsWith("/account") ? { background: "#0E1E3A", color: "#FAF6EC" } : {}) }}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.6-4 4.5-6 8-6s6.4 2 8 6" /></svg></Link>
            <Link href="/quote" className="btn btn-sm btn-arrow" data-cursor="Quote">Get a Quote<Arrow /></Link>
          </div>
          <Link href="/account" aria-label="Account" className="ml-auto grid h-11 w-11 place-items-center rounded-none border border-navy/15 bg-white/90 text-navy lg:hidden"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.6-4 4.5-6 8-6s6.4 2 8 6" /></svg></Link>
          <button
            className="grid h-11 w-11 place-items-center rounded-none bg-navy text-cream lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
      </header>

      <div
        className="fixed inset-x-0 top-0 z-40 flex h-[100dvh] flex-col bg-navy text-cream transition-[clip-path] duration-700 lg:hidden"
        style={{ clipPath: open ? "circle(150% at 92% 4%)" : "circle(0% at 92% 4%)", transitionTimingFunction: "cubic-bezier(.7,0,.2,1)" }}
        aria-hidden={!open}
        data-lenis-prevent
      >
        {/* links: this part scrolls if the screen is short */}
        <nav className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-24" aria-label="Mobile">
          {[...NAV, { href: "/account", label: "Account" }].map((n, i) => (
            <div key={n.href} className="border-b border-white/10">
              <Link
                href={n.href}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className="block py-3 font-display text-[clamp(22px,4.2vh,32px)] font-bold uppercase leading-tight tracking-[-0.03em] transition-[opacity,transform] duration-500"
                style={{ opacity: open ? 1 : 0, transform: open ? "none" : "translateY(20px)", transitionDelay: open ? `${120 + i * 50}ms` : "0ms", color: "#FAF6EC" }}
              >
                {n.label}
              </Link>
              {n.href === "/products" && cats.length > 0 && (
                <ul className="m-0 flex list-none flex-wrap gap-2 p-0 pb-4 transition-opacity duration-500" style={{ opacity: open ? 1 : 0, transitionDelay: open ? "260ms" : "0ms" }}>
                  {cats.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/products/${c.slug}`} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} className="inline-flex min-h-[40px] items-center gap-2 border border-white/20 px-3 text-[14px] text-cream">
                        {c.name}{!c.live && <span className="text-[10px] font-bold uppercase text-sky">Soon</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </nav>

        {/* buttons: always visible at the bottom */}
        <div
          className="flex shrink-0 gap-3 border-t border-white/10 bg-navy px-6 pt-4"
          style={{ paddingBottom: "max(16px, env(safe-area-inset-bottom))" }}
        >
          <a href={`https://wa.me/${whatsapp}`} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} className="btn flex-1" style={{ boxShadow: "inset 0 0 0 1.5px #FAF6EC" }} rel="noopener">WhatsApp</a>
          <Link href="/quote" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} className="btn btn-light flex-[1.3]">Get a Quote</Link>
        </div>
      </div>

      {/* Mobile bottom dock */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-line bg-cream p-2.5 lg:hidden" style={{ paddingBottom: "max(10px, env(safe-area-inset-bottom))" }}>
        <a href={`https://wa.me/${whatsapp}`} rel="noopener" className="btn btn-ghost btn-sm flex-1">WhatsApp</a>
        <Link href="/quote" className="btn btn-sm flex-[1.4]">Get a Quote</Link>
      </div>
    </>
  );
}
