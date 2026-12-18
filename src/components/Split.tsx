"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Tag = "h1" | "h2" | "h3" | "p";

/**
 * Headline animation.
 * - immediate (page titles): words rise from a mask on load.
 * - default (section headings): letters fill in one by one, tied to the scroll
 *   position, so scrolling back up empties them again (as on Movora / Transiq).
 * Text stays real HTML for SEO and screen readers (aria-label).
 */
export function Split({ as = "h2", text, className, style, delay = 0, immediate = false }: { as?: Tag; text: string; className?: string; style?: React.CSSProperties; delay?: number; immediate?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.querySelectorAll<HTMLElement>(".scrub-char").forEach((c) => (c.style.opacity = "1"));
      return;
    }
    const ctx = gsap.context(() => {
      if (immediate) {
        gsap.from(el.querySelectorAll(".split-word"), { yPercent: 118, duration: 1.1, ease: "power4.out", stagger: 0.06, delay });
      } else if (window.matchMedia("(pointer: coarse), (max-width: 767px)").matches) {
        // touch screens: one light word fade (no per-letter scrubbing) keeps scrolling smooth
        gsap.set(el.querySelectorAll(".scrub-char"), { opacity: 1 });
        gsap.from(el.querySelectorAll(".split-wordbox"), {
          opacity: 0.12, duration: 0.7, ease: "power2.out", stagger: 0.035,
          scrollTrigger: { trigger: el, start: "top 86%", toggleActions: "play none none reverse" },
        });
      } else {
        gsap.to(el.querySelectorAll(".scrub-char"), {
          opacity: 1,
          ease: "none",
          stagger: 0.04,
          scrollTrigger: { trigger: el, start: "top 88%", end: "top 42%", scrub: 0.6 },
        });
      }
    });
    return () => ctx.revert();
  }, [delay, immediate]);

  const Tag = as;
  // headings never end with a full stop; *word* marks a highlighted word
  const shown = as === "p" ? text : text.replace(/[.\s]+$/, "");
  const label = shown.replace(/\*/g, "");
  const words = shown.split(/\s+/);
  return (
    <Tag ref={ref} className={className} style={style} aria-label={label}>
      {words.map((raw, i) => {
        const hl = /^\*.+\*[,.;:!?]?$/.test(raw);
        const w = raw.replace(/\*/g, "");
        return immediate ? (
          <span key={i} aria-hidden="true">
            <span className="split-line" style={{ display: "inline-block", verticalAlign: "top" }}>
              <span className={`split-word${hl ? " hl" : ""}`}>{w}</span>
            </span>{" "}
          </span>
        ) : (
          <span key={i} aria-hidden="true">
            <span className={`split-wordbox${hl ? " hl" : ""}`} style={{ display: "inline-block", whiteSpace: "nowrap" }}>
              {Array.from(w).map((ch, k) => (
                <span key={k} className="scrub-char">{ch}</span>
              ))}
            </span>{" "}
          </span>
        );
      })}
    </Tag>
  );
}
