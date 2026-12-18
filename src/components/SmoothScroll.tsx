"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Lenis smooth scroll (desktop only) synced with GSAP ScrollTrigger,
 * plus site-wide scroll reveals:
 *  - .reveal           fades up when it enters
 *  - [data-parallax]   moves at a different speed (value = strength)
 */
export function SmoothScroll() {
  const path = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (reduce || touch) return;
    const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo(0, 0);
    const ctx = gsap.context(() => {
      if (reduce) { gsap.set(".reveal", { opacity: 1, y: 0 }); return; }
      ScrollTrigger.batch(".reveal", {
        start: "top 90%",
        onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.08, overwrite: true }),
        // scrolling back up hides them again, so the page "rewinds" like the reference sites
        onLeaveBack: (els) => gsap.to(els, { opacity: 0, y: 28, duration: 0.6, ease: "power2.out", stagger: 0.04, overwrite: true }),
      });
      // parallax is skipped on touch screens: it costs frames and is barely visible there
      if (window.matchMedia("(pointer: coarse), (max-width: 767px)").matches) return;
      document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
        const s = Number(el.dataset.parallax || 12);
        gsap.fromTo(el, { yPercent: -s }, { yPercent: s, ease: "none", scrollTrigger: { trigger: el, scrub: true, start: "top bottom", end: "bottom top" } });
      });
    });
    const t = setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => { clearTimeout(t); ctx.revert(); };
  }, [path]);

  return null;
}
