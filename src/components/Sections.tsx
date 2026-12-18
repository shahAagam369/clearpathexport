"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const Arrow = () => (
  <i aria-hidden="true">
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M3 11 11 3M5 3h6v6" /></svg>
  </i>
);

export type StackItem = {
  n: string;
  kicker: string;
  title: string;
  text: string;
  image?: string | null;
  chips?: string[];
  href?: string;
  cta?: string;
  art?: React.ReactNode;
};

/**
 * Sticky cards that pile on top of each other while you scroll.
 * Each new card rises in with a slight tilt and settles flat; the cards it covers
 * fan out behind it, tilting left and right like a dealt deck. Reverses on scroll-up.
 */
export function StackCards({ items, top = 110, tone = "navy" }: { items: StackItem[]; top?: number; gap?: number; tone?: "navy" | "light" }) {
  const ref = useRef<HTMLDivElement>(null);
  const light = tone === "light";
  useEffect(() => {
    if (reduced()) return;
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const tilt = mobile ? 3.5 : 6;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".stack-card");
      cards.forEach((card, i) => {
        const inner = card.querySelector(".stack-inner");
        if (i > 0) {
          gsap.fromTo(inner, { rotate: i % 2 ? -tilt * 0.6 : tilt * 0.6, y: 40 }, {
            rotate: 0, y: 0, ease: "none",
            scrollTrigger: { trigger: card, start: "top bottom", end: `top ${top}px`, scrub: true },
          });
        }
        const next = cards[i + 1];
        if (!next) return;
        gsap.to(card.querySelector(".stack-tilt"), {
          rotate: i % 2 ? tilt : -tilt,
          scale: 0.94,
          ease: "none",
          scrollTrigger: { trigger: next, start: "top 85%", end: `top ${top}px`, scrub: true },
        });
        gsap.to(card.querySelector(".stack-shade"), {
          opacity: 1, ease: "none",
          scrollTrigger: { trigger: next, start: "top 85%", end: `top ${top}px`, scrub: true },
        });
      });
    }, ref);
    return () => ctx.revert();
  }, [top]);
  return (
    <div ref={ref} className="relative mx-auto flex max-w-[1280px] flex-col gap-10 pb-16 md:gap-16">
      {items.map((it, i) => (
        <article key={it.n} className="stack-card sticky" style={{ top: `${top}px`, zIndex: i + 1 }}>
          <div className="stack-tilt origin-center will-change-transform">
            <div
              className={`stack-inner corners relative grid overflow-hidden rounded-none md:min-h-[420px] md:grid-cols-[1fr_1.1fr] ${light ? "bg-cream text-navy" : "bg-navy text-cream"}`}
              style={{ ["--tick" as string]: light ? "#0E1E3A" : "#FAF6EC", border: light ? "1px solid rgba(14,30,58,.14)" : "1px solid rgba(255,255,255,.12)", boxShadow: "0 40px 80px -40px rgba(4,10,24,.55)" }}
            >
              <div className="relative min-h-[170px] overflow-hidden md:min-h-0">
                {it.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={it.image} alt={it.title} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                ) : (
                  <div className="absolute inset-0">{it.art}</div>
                )}
              </div>
              <div className="flex flex-col gap-3 p-5 md:gap-4 md:p-11">
                <div className={`flex items-center justify-between text-[13px] font-semibold ${light ? "text-mute" : "text-sky"}`}>
                  <span>{it.kicker}</span>
                  <span className="tabular-nums">{it.n} / {String(items.length).padStart(2, "0")}</span>
                </div>
                <h3 className="text-[clamp(28px,3.6vw,52px)] font-extrabold uppercase leading-[.95] tracking-[-0.045em]" style={{ color: light ? "#0E1E3A" : "#FAF6EC" }}>{it.title}</h3>
                <p className={`max-w-[46ch] text-[14.5px] md:text-[15.5px] ${light ? "text-mute" : "text-sky"}`}>{it.text}</p>
                {it.chips && it.chips.length > 0 && (
                  <ul className="hidden flex-wrap gap-2 md:flex">
                    {it.chips.map((c) => (
                      <li key={c} className={`rounded-none border px-3 py-1.5 text-[12.5px] ${light ? "border-navy/15 bg-white text-navy" : "border-white/15 text-cream"}`}>{c}</li>
                    ))}
                  </ul>
                )}
                {it.href && (
                  <Link href={it.href} className={`btn btn-arrow mt-auto self-start ${light ? "" : "btn-light"}`} data-cursor="View">
                    {it.cta ?? "View details"}
                    <Arrow />
                  </Link>
                )}
              </div>
              <span className="stack-shade pointer-events-none absolute inset-0 bg-[#040a18]/25 opacity-0" aria-hidden="true" />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export type AccItem = { id: number; name: string; tagline: string; description: string; image: string | null; live: boolean; href: string; chips: { label: string; href: string }[]; more?: { label: string; href: string } };

/** Numbered accordion with a photo panel that swaps to the open item (Ciketo style). */
export function CategoryAccordion({ items }: { items: AccItem[] }) {
  const [open, setOpen] = useState(0);
  const active = items[open] ?? items[0];
  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-stretch">
      <div className="relative hidden min-h-[560px] overflow-hidden rounded-none bg-cream-2 lg:block">
        {items.map((it, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          it.image ? <img key={it.id} src={it.image} alt="" aria-hidden={i !== open} className="absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[900ms]" style={{ opacity: i === open ? 1 : 0, transform: i === open ? "scale(1)" : "scale(1.08)", transitionTimingFunction: "cubic-bezier(.2,.8,.2,1)" }} /> : null
        ))}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/85 to-transparent p-7 pt-24">
          <p className="text-[13px] font-semibold text-sky">{String(open + 1).padStart(2, "0")} — {active.live ? "Exporting now" : "Coming soon"}</p>
          <p className="mt-1 text-[30px] font-bold tracking-[-0.03em]" style={{ color: "#FAF6EC" }}>{active.name}</p>
        </div>
      </div>
      <ul className="flex flex-col gap-3">
        {items.map((it, i) => {
          const isOpen = i === open;
          return (
            <li key={it.id} className="overflow-hidden rounded-none transition-colors duration-500" style={{ background: isOpen ? "#0E1E3A" : "#fff", border: "1px solid", borderColor: isOpen ? "#0E1E3A" : "#E4DCC8" }} onMouseEnter={() => window.matchMedia("(hover:hover)").matches && setOpen(i)}>
              <button className="flex w-full items-center gap-4 px-5 py-5 text-left md:gap-5 md:px-8 md:py-6" aria-expanded={isOpen} aria-controls={`acc-${it.id}`} onClick={() => setOpen(i)}>
                <span className="w-7 shrink-0 text-[13px] font-semibold tabular-nums md:w-8 md:text-[14px]" style={{ color: isOpen ? "#B9C3D6" : "#5B6478" }}>{String(i + 1).padStart(2, "0")}</span>
                <span className="min-w-0 flex-1 text-[clamp(21px,2.4vw,32px)] font-semibold tracking-[-0.035em]" style={{ color: isOpen ? "#FAF6EC" : "#0E1E3A" }}>{it.name}</span>
                {!it.live && <span className="chip hidden sm:inline-flex" style={isOpen ? { background: "transparent", color: "#FAF6EC", borderColor: "rgba(255,255,255,.25)" } : {}}>Coming soon</span>}
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-none transition-transform duration-500" style={{ transform: isOpen ? "rotate(45deg)" : "none", background: isOpen ? "#FAF6EC" : "#0E1E3A", color: isOpen ? "#0E1E3A" : "#fff" }} aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 14 14"><path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                </span>
              </button>
              <div id={`acc-${it.id}`} className="grid transition-[grid-template-rows] duration-500" style={{ gridTemplateRows: isOpen ? "1fr" : "0fr", transitionTimingFunction: "cubic-bezier(.2,.8,.2,1)" }}>
                <div className="overflow-hidden">
                  <div className="flex flex-col gap-4 px-5 pb-6 md:px-8 md:pb-7 md:pl-[84px]">
                    {it.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={it.image} alt={it.name} className="aspect-[16/10] w-full rounded-none object-cover lg:hidden" loading="lazy" />
                    )}
                    <p className="max-w-[52ch] text-[15.5px] text-sky">{it.description}</p>
                    {it.chips.length > 0 && (
                      <ul className="flex flex-wrap gap-2">
                        {it.chips.map((c) => (
                          <li key={c.href}><Link href={c.href} className="inline-flex min-h-[36px] items-center border border-white/20 px-3 text-[12.5px] text-cream transition-colors hover:border-cream hover:bg-cream hover:text-navy">{c.label}</Link></li>
                        ))}
                        {it.more && <li><Link href={it.more.href} className="inline-flex min-h-[36px] items-center px-2 text-[12.5px] font-semibold text-cream underline underline-offset-4 hover:text-sky">{it.more.label}</Link></li>}
                      </ul>
                    )}
                    <Link href={it.href} className="btn btn-light btn-arrow btn-sm self-start" data-cursor="View">{it.live ? `Explore ${it.name.toLowerCase()}` : "Register interest"}<Arrow /></Link>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Live Indian Standard Time, as Ciketo shows its local time in the header. */
export function IstClock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });
    const d = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });
    const tick = () => setT(`${f.format(new Date())} IST · ${d.format(new Date())}`);
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums" suppressHydrationWarning>{t || " "}</span>;
}

/** Wide photo that grows from a framed card to full width while scrolling (reverses on the way up). */
export function WideReveal({ image, title, text, cta }: { image: string; title: string; text: string; cta?: { href: string; label: string } }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      if (window.matchMedia("(pointer: coarse), (max-width: 767px)").matches) {
        // touch: one cheap transform instead of clip-path + image scrubbing
        gsap.set(".wr-frame", { clipPath: "none" });
        gsap.fromTo(".wr-frame", { scale: 0.9 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ref.current, start: "top 90%", end: "top 30%", scrub: true } });
        return;
      }
      gsap.fromTo(".wr-frame", { clipPath: "inset(8% 12% 8% 12% round 0px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: ref.current, start: "top 85%", end: "top 10%", scrub: 0.8 } });
      gsap.fromTo(".wr-img", { scale: 1.18 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true } });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={ref} className="relative" aria-label={title}>
      <div className="wr-frame relative h-[82svh] min-h-[480px] overflow-hidden" style={{ clipPath: "inset(8% 12% 8% 12% round 0px)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="" className="wr-img absolute inset-0 h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/25 to-transparent" />
        <div className="wrap relative flex h-full flex-col justify-end gap-5 pb-[10vh]">
          <p className="eyebrow eyebrow-light">From field to port</p>
          <h2 className="h-xl max-w-[14ch]" style={{ color: "#FAF6EC" }}>{title}</h2>
          <p className="max-w-[52ch] text-[17px] text-sky">{text}</p>
          {cta && <Link href={cta.href} className="btn btn-light btn-arrow self-start">{cta.label}<Arrow /></Link>}
        </div>
      </div>
    </section>
  );
}

/**
 * "How it works" cards. On desktop a navy circle grows from the exact point where the
 * cursor enters and shrinks back toward where it leaves. On touch screens each card
 * fills as it scrolls into the middle of the screen.
 */
export function HowSteps({ steps }: { steps: { t: string; d: string; icon?: string }[] }) {
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(hover: none), (pointer: coarse)").matches || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".how-card").forEach((c) => {
        ScrollTrigger.create({ trigger: c, start: "top 62%", end: "bottom 38%", toggleClass: "is-on" });
      });
    }, ref);
    return () => ctx.revert();
  }, []);
  const at = (e: React.PointerEvent<HTMLLIElement>, on: boolean) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--fx", `${e.clientX - r.left}px`);
    el.style.setProperty("--fy", `${e.clientY - r.top}px`);
    el.classList.toggle("is-on", on);
  };
  return (
    <ol ref={ref} className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((st, i) => (
        <li key={st.t} className="how-card reveal" onPointerEnter={(e) => at(e, true)} onPointerLeave={(e) => at(e, false)}>
          <span className="how-fill" aria-hidden="true" />
          <div className="relative flex h-full flex-col gap-3 p-7">
            <div className="flex items-center justify-between">
              <span className="how-num text-[14px] font-semibold tabular-nums">{String(i + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}</span>
              <span className="how-icon grid h-14 w-14 place-items-center rounded-none border" aria-hidden="true">
                {st.icon ? (
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={st.icon} /></svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M3 11 11 3M5 3h6v6" /></svg>
                )}
              </span>
            </div>
            <h3 className="how-title mt-auto text-[clamp(22px,2vw,26px)]">{st.t}</h3>
            <p className="how-text text-[14.5px]">{st.d}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
