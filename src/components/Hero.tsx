"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SceneState } from "./ContainerScene";

gsap.registerPlugin(ScrollTrigger);
const ContainerScene = dynamic(() => import("./ContainerScene"), { ssr: false, loading: () => null });

type Props = {
  line1: string;
  line2: string;
  intro: string;
  statement: string;
  stats: { value: string; label: string }[];
  callouts: string[];
};

export function Hero({ line1, line2, intro, statement, stats, callouts }: Props) {
  const root = useRef<HTMLElement>(null);
  const state = useRef<SceneState>({ progress: 0, pointerX: 0, pointerY: 0 });

  useEffect(() => {
    const el = root.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      const intro = () =>
        gsap.from(".hero-word", { yPercent: 120, rotate: 3, duration: 1.2, ease: "power4.out", stagger: 0.08 });
      const introSide = () => gsap.from(".hero-fade", { opacity: 0, y: 24, duration: 1, ease: "power3.out", stagger: 0.08, delay: 0.35 });
      if (!reduce) {
        if (document.documentElement.classList.contains("is-loading")) {
          const on = () => { intro(); introSide(); };
          window.addEventListener("cp:loaded", on, { once: true });
        } else { intro(); introSide(); }
      }

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: reduce ? false : 0.6,
          onUpdate: (st) => { state.current.progress = st.progress; },
        },
      });
      if (reduce) { gsap.set(".hero-statement, .hero-final-title, .hero-final-bar", { display: "none" }); return; }
      gsap.set(".hero-statement", { opacity: 0 });
      gsap.set(".hero-panel", { y: 0, yPercent: 100 });
      tl.to(".hero-l1", { xPercent: -60, opacity: 0, duration: 0.25 }, 0.1)
        .to(".hero-l2", { xPercent: 60, opacity: 0, duration: 0.25 }, 0.1)
        .to(".hero-side", { opacity: 0, y: -30, duration: 0.15 }, 0.08)
        .fromTo(".hero-panel", { y: 0, yPercent: 100 }, { y: 0, yPercent: 0, duration: 0.15 }, 0.3)
        .fromTo(".hero-statement", { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.12 }, 0.38)
        .to(".hero-statement", { y: -40, opacity: 0, duration: 0.1 }, 0.6)
        .to(".hero-panel", { yPercent: -100, duration: 0.12 }, 0.62)
        .fromTo(".hero-final-title", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.1 }, 0.7)
        .fromTo(".hero-final-bar", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.1 }, 0.74)
        .from(".hero-callout", { opacity: 0, y: 20, stagger: 0.05, duration: 0.08 }, 0.76)
        .from(".hero-callout .lead-line", { scaleX: 0, stagger: 0.05, duration: 0.08 }, 0.76)
        .to({}, { duration: 0.06 });
    }, el);

    const move = (e: PointerEvent) => {
      state.current.pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      state.current.pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { ctx.revert(); window.removeEventListener("pointermove", move); };
  }, []);

  const words = (s: string) =>
    s.split(" ").map((w, i) => (
      <span key={i} className="split-line" style={{ display: "inline-block", verticalAlign: "top", marginRight: "0.22em" }}>
        <span className="hero-word split-word">{w}</span>
      </span>
    ));

  return (
    <section ref={root} className="relative h-[175vh] md:h-[200vh]" aria-label="Introduction">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* soft light */}
        <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse 60% 50% at 50% 55%, #FFFFFF 0%, rgba(250,246,236,0) 70%)" }} />

        {/* navy statement panel */}
        <div className="hero-panel absolute inset-0 z-[1] bg-navy" style={{ transform: "translateY(100%)" }} />
        <div className="hero-statement pointer-events-none absolute inset-x-0 top-0 z-[5] flex flex-col items-center px-5 pt-[13vh] text-center">
          <p className="max-w-[24ch] text-[clamp(26px,3.4vw,50px)] font-semibold leading-[1.08] tracking-[-0.04em]" style={{ color: "#FAF6EC", textShadow: "0 2px 24px rgba(8,20,42,.6)" }}>{statement}</p>
          <Link href="/our-story" className="btn btn-light btn-sm pointer-events-auto mt-6">Our story</Link>
        </div>

        {/* 3D container */}
        <div data-hero-scene className="absolute inset-x-0 top-0 bottom-[22%] z-[2] md:top-[8%] md:bottom-0">
          <ContainerScene state={state} />
        </div>

        {/* headline */}
        <h1 className="pointer-events-none absolute inset-0 z-[3] m-0" aria-label={`${line1} ${line2}`}>
          <span aria-hidden="true" className="hero-l1 absolute left-[4vw] top-[13vh] block font-display text-[clamp(50px,11vw,184px)] font-extrabold uppercase leading-[0.88] tracking-[-0.055em] text-navy">{words(line1)}</span>
          <span aria-hidden="true" className="hero-l2 absolute bottom-[calc(92px+64px)] right-[4vw] block text-right font-display text-[clamp(50px,11vw,184px)] font-extrabold uppercase leading-[0.88] tracking-[-0.055em] text-navy md:bottom-[9vh]">{words(line2)}</span>
        </h1>

        {/* side copy */}
        <div className="hero-side absolute bottom-[4vh] left-[4vw] z-[4] hidden max-w-[300px] flex-col gap-4 md:flex">
          <p className="hero-fade text-[15px] text-mute">{intro}</p>
          <div className="hero-fade flex gap-3">
            <Link href="/quote" className="btn btn-sm" data-cursor="Quote">Get a Quote</Link>
            <Link href="/products" className="btn btn-ghost btn-sm">Products</Link>
          </div>
        </div>
        <ul className="hero-side absolute right-[4vw] top-[30vh] z-[4] hidden flex-col gap-5 text-right lg:flex">
          {stats.map((s) => (
            <li key={s.label} className="hero-fade">
              <b className="block text-[30px] font-bold leading-none tracking-[-0.04em] text-navy">{s.value}</b>
              <span className="text-[12.5px] text-mute">{s.label}</span>
            </li>
          ))}
        </ul>
        <div className="hero-side absolute inset-x-0 bottom-[92px] z-[4] flex justify-center gap-3 px-5 md:hidden">
          <Link href="/quote" className="btn btn-sm flex-1">Get a Quote</Link>
          <Link href="/products" className="btn btn-ghost btn-sm flex-1">Products</Link>
        </div>

        {/* final stage: title + shipment facts around the container */}
        <div style={{ opacity: 0 }} className="hero-final-title pointer-events-none absolute inset-x-0 top-[11vh] z-[4] flex flex-col items-center px-5 text-center md:right-auto md:top-[13vh] md:items-start md:pl-[4vw] md:text-left">
          <p className="eyebrow mb-3 rounded-none bg-white/80 px-3 py-1">One container at a time</p>
          <p className="max-w-[16ch] bg-cream/90 px-2 py-1 text-[clamp(28px,3.8vw,58px)] font-extrabold uppercase leading-[.92] tracking-[-0.05em] text-navy md:max-w-[11ch] md:bg-transparent md:p-0">Packed in India. Opened at your port</p>
        </div>
        <div className="absolute inset-x-4 bottom-[84px] z-[4] md:inset-x-0 md:bottom-[4vh] md:flex md:justify-center">
          <div style={{ opacity: 0 }} className="hero-final-bar corners w-full overflow-hidden rounded-none border border-navy/12 bg-white shadow-[0_24px_60px_-30px_rgba(14,30,58,.45)] md:w-[min(960px,92vw)]">
            <ul className="m-0 grid list-none grid-cols-2 p-0 md:grid-cols-4">
              {[
                ["20 ft / 40 ft", "Container options"],
                ["Mundra · Kandla", "Ports of loading"],
                ["FOB · CFR · CIF", "Incoterms we quote"],
                ["Within 24 hrs", "Your quote, with specs"],
              ].map(([v, l], i) => (
                <li key={v} className={`flex flex-col gap-1 px-4 py-3 md:px-6 md:py-4 ${i % 2 ? "border-l border-navy/10" : ""} ${i > 1 ? "border-t border-navy/10 md:border-t-0" : ""} ${i === 2 ? "md:border-l" : ""}`}>
                  <b className="text-[clamp(15px,1.6vw,22px)] font-bold leading-tight tracking-[-0.03em] text-navy">{v}</b>
                  <span className="text-[11.5px] font-medium text-mute md:text-[12.5px]">{l}</span>
                </li>
              ))}
            </ul>
            <p className="m-0 border-t border-navy/10 bg-cream px-4 py-2.5 text-[11.5px] leading-snug text-navy md:px-6 md:text-[13px]"><b className="font-semibold">Every shipment carries:</b> Phytosanitary certificate · Certificate of origin · Lab test report</p>
          </div>
        </div>

        {/* feature callouts */}
        <ul className="pointer-events-none absolute inset-0 z-[4] m-0 list-none p-0">
          {callouts.map((c, i) => {
            const pos = [
              "left-[4vw] top-[54vh]",
              "right-[4vw] top-[36vh] flex-row-reverse text-right",
              "left-[4vw] top-[68vh]",
              "right-[4vw] top-[56vh] flex-row-reverse text-right",
            ][i % 4];
            return (
              <li key={c} className={`hero-callout absolute hidden items-center gap-3 md:flex ${pos}`}>
                <span className="rounded-none border border-line bg-white/90 px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-navy shadow-sm"><span className="mr-1.5 text-mute">[</span>{c}<span className="ml-1.5 text-mute">]</span></span>
                <span className="lead-line hidden h-px w-[8vw] origin-left bg-navy/40 md:block" style={{ transformOrigin: i % 2 ? "right" : "left" }} />
              </li>
            );
          })}
        </ul>

      </div>
    </section>
  );
}
