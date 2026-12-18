"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

/** Vertical timeline whose line draws as you scroll. */
export function Timeline({ events }: { events: { year: string; title: string; text: string }[] }) {
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".tl-fill", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ref.current, start: "top 70%", end: "bottom 60%", scrub: 0.6 } });
      gsap.utils.toArray<HTMLElement>(".tl-item").forEach((el) => {
        gsap.from(el, { opacity: 0.25, x: 30, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 75%" } });
      });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <ol ref={ref} className="relative m-0 list-none p-0 pl-10 md:pl-0">
      <span className="absolute bottom-0 left-[11px] top-0 w-[2px] bg-line md:left-1/2" aria-hidden="true" />
      <span className="tl-fill absolute bottom-0 left-[11px] top-0 w-[2px] origin-top bg-navy md:left-1/2" aria-hidden="true" />
      {events.map((e, i) => (
        <li key={i} className={`tl-item relative mb-14 md:grid md:grid-cols-2 md:gap-16 ${i % 2 ? "" : ""}`}>
          <span className="absolute left-[-35px] top-2 h-4 w-4 rounded-none border-2 border-navy bg-cream md:left-1/2 md:-ml-2" aria-hidden="true" />
          <div className={i % 2 ? "md:col-start-2" : "md:text-right"}>
            <p className="font-display text-[clamp(36px,4vw,56px)] leading-none text-navy">{e.year}</p>
            <h3 className="mt-3 text-[24px]">{e.title}</h3>
            <p className="mt-2 text-mute">{e.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
