"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Big outline text that slides sideways as you scroll (direction alternates per row). Clipped, so it never widens the page. */
export function ScrollText({ rows }: { rows: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".st-row").forEach((r, i) => {
        gsap.fromTo(r, { xPercent: i % 2 ? -30 : 0 }, { xPercent: i % 2 ? 0 : -30, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: 0.6 } });
      });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <div ref={ref} className="overflow-hidden py-10 md:py-16" aria-hidden="true" style={{ contain: "paint" }}>
      {rows.map((r, i) => (
        <div key={i} className="st-row whitespace-nowrap font-display text-[clamp(56px,10vw,160px)] leading-[1.05] tracking-[-0.02em]" style={{ color: i % 2 ? "#0E1E3A" : "transparent", WebkitTextStroke: i % 2 ? "0" : "1.5px #0E1E3A" }}>
          {Array.from({ length: 4 }).map((_, k) => (<span key={k} className="mr-[0.6em]">{r}</span>))}
        </div>
      ))}
    </div>
  );
}

/** Card that tilts toward the pointer. */
export function Tilt({ children, className, max = 7 }: { children: React.ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || reduced()) return;
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * max}deg) rotateX(${-y * max}deg) translateY(-4px)`;
    el.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--my", `${(y + 0.5) * 100}%`);
  };
  const reset = () => { if (ref.current) ref.current.style.transform = ""; };
  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={reset} className={className} style={{ transition: "transform .5s cubic-bezier(.2,.8,.2,1)", transformStyle: "preserve-3d" }}>
      {children}
    </div>
  );
}

/** Image starts as a small skewed 3D plane and opens to full width while stacked cards fan in over it. */
export function OperationReveal({ image, cards }: { image: React.ReactNode; cards: { n: string; title: string; text: string }[] }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom bottom", scrub: 0.9 } });
      const touch = window.matchMedia("(pointer: coarse), (max-width: 767px)").matches;
      if (touch) {
        // touch: scale only (GPU transform), no clip-path or 3D tilt
        gsap.set(".op-frame", { clipPath: "none" });
        tl.fromTo(".op-frame", { scale: 0.55, opacity: 0.4 }, { scale: 1, opacity: 1, ease: "power2.inOut", duration: 0.35 });
      } else
      tl.fromTo(".op-frame", { clipPath: "inset(26% 30% 26% 30% round 0px)", rotateX: 14, rotateY: -18, scale: 0.9 }, { clipPath: "inset(0% 0% 0% 0% round 0px)", rotateX: 0, rotateY: 0, scale: 1, ease: "power2.inOut", duration: 0.35 });
      tl.from(".op-title", { opacity: 0, y: 40, duration: 0.1 }, 0.3);
      gsap.utils.toArray<HTMLElement>(".op-card").forEach((c, i) => {
        tl.fromTo(c, { yPercent: 140, rotate: 10, opacity: 0 }, { yPercent: 0, rotate: -4 + i * 3.5, opacity: 1, duration: 0.14, ease: "power3.out" }, 0.4 + i * 0.16);
      });
      tl.to({}, { duration: 0.1 });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={ref} className="relative h-[300vh]" aria-label="Inside the operation">
      <div className="sticky top-0 h-[100svh] overflow-hidden" style={{ perspective: "1400px" }}>
        <div className="op-frame absolute inset-0" style={{ clipPath: "inset(26% 30% 26% 30% round 0px)" }}>
          {image}
          <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/20 to-transparent" />
        </div>
        <div className="wrap relative flex h-full flex-col justify-end pb-[12vh] md:flex-row md:items-end md:justify-between">
          <div className="op-title mb-8 max-w-[520px] text-cream md:mb-0">
            <p className="mb-3 text-[13px] font-semibold text-sky">Inside the operation</p>
            <h2 className="font-display text-[clamp(34px,4.6vw,64px)] text-cream" style={{ color: "#FAF6EC" }}>The same hands that have moved grain for three decades.</h2>
          </div>
          <div className="relative h-[240px] w-full max-w-[340px] md:h-[300px]">
            {cards.map((c) => (
              <article key={c.n} className="op-card absolute inset-0 flex flex-col rounded-none bg-navy p-6 text-cream shadow-[0_30px_60px_-30px_rgba(0,0,0,.6)]" style={{ border: "1px solid rgba(255,255,255,.12)" }}>
                <span className="text-[13px] font-semibold text-sky">{c.n}</span>
                <h3 className="mt-2 font-display text-[28px]" style={{ color: "#FAF6EC" }}>{c.title}</h3>
                <p className="mt-auto text-[14.5px] text-sky">{c.text}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Number that counts up when visible (non-numeric parts kept). */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [txt, setTxt] = useState(value);
  useEffect(() => {
    const m = value.match(/^(\D*)(\d+)(.*)$/);
    if (!m || reduced()) return;
    const [, pre, num, post] = m;
    const target = Number(num);
    const st = ScrollTrigger.create({
      trigger: ref.current,
      start: "top 90%",
      once: true,
      onEnter: () => {
        const o = { v: 0 };
        gsap.to(o, { v: target, duration: 1.6, ease: "power3.out", onUpdate: () => setTxt(`${pre}${Math.round(o.v)}${post}`) });
      },
    });
    setTxt(`${pre}0${post}`);
    return () => st.kill();
  }, [value]);
  return <span ref={ref}>{txt}</span>;
}

/** Accessible FAQ accordion with smooth height animation. */
export function Faq({ items }: { items: { id: number; question: string; answer: string }[] }) {
  const [open, setOpen] = useState<number | null>(items[0]?.id ?? null);
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((f) => {
        const isOpen = open === f.id;
        return (
          <div key={f.id}>
            <h3 className="m-0">
              <button
                className="flex w-full items-center justify-between gap-6 py-6 text-left font-display text-[clamp(19px,1.8vw,24px)] font-medium text-navy"
                aria-expanded={isOpen}
                aria-controls={`faq-${f.id}`}
                onClick={() => setOpen(isOpen ? null : f.id)}
              >
                {f.question}
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-none border border-line transition-transform duration-500" style={{ transform: isOpen ? "rotate(45deg)" : "none", background: isOpen ? "#0E1E3A" : "#fff", color: isOpen ? "#fff" : "#0E1E3A" }}>
                  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                </span>
              </button>
            </h3>
            <div id={`faq-${f.id}`} role="region" className="grid transition-[grid-template-rows] duration-500" style={{ gridTemplateRows: isOpen ? "1fr" : "0fr", transitionTimingFunction: "cubic-bezier(.2,.8,.2,1)" }}>
              <div className="overflow-hidden">
                <p className="max-w-[70ch] pb-7 text-[16px] text-mute">{f.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
