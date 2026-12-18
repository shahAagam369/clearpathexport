"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bag, BagBack } from "./Bag";
import { Arrow } from "./Sections";

/** Crossfading photo slideshow. Auto-advances, pauses off screen and on hover, swipeable dots. */
export function PhotoSlides({ slides, interval = 4200 }: { slides: { src: string; alt: string; caption: string }[]; interval?: number }) {
  const [i, setI] = useState(0);
  const [run, setRun] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setRun(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!run || slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), interval);
    return () => clearInterval(t);
  }, [run, slides.length, interval]);
  if (!slides.length) return null;
  return (
    <div ref={ref} className="corners relative aspect-[4/3] w-full overflow-hidden bg-navy sm:aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[460px]" style={{ ["--tick" as string]: "#FAF6EC" }} onMouseEnter={() => setRun(false)} onMouseLeave={() => setRun(true)}>
      {slides.map((s, k) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={s.src + k} src={s.src} alt={k === i ? s.alt : ""} aria-hidden={k !== i} loading={k === 0 ? "eager" : "lazy"} className="absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[1100ms]" style={{ opacity: k === i ? 1 : 0, transform: k === i ? "scale(1)" : "scale(1.05)" }} />
      ))}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-navy/85 to-transparent p-5 pt-20 md:p-7">
        <p className="m-0 text-[15px] font-semibold md:text-[17px]" style={{ color: "#FAF6EC" }} aria-live="polite">{slides[i].caption}</p>
        <div className="flex shrink-0 gap-1.5">
          {slides.map((s, k) => (
            <button key={k} type="button" aria-label={`Show photo ${k + 1}: ${s.caption}`} aria-current={k === i} onClick={() => setI(k)} className="grid h-8 w-6 place-items-center">
              <span className="block h-[3px] w-5 transition-colors" style={{ background: k === i ? "#FAF6EC" : "rgba(250,246,236,.35)" }} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const SWATCHES = [
  { name: "Navy", label: "#13284D" },
  { name: "Maroon", label: "#6B1F2A" },
  { name: "Forest", label: "#1E5643" },
];

/** Private label preview: front and back of the sack, three print colours, white-labelling steps. */
export function LabelShowcase() {
  const [c, setC] = useState(0);
  const [side, setSide] = useState<"front" | "back">("front");
  const col = SWATCHES[c].label;
  return (
    <div className="flex flex-col gap-5">
      <div className="relative mx-auto aspect-[4/5] w-full max-w-[440px]">
        <div className="absolute inset-x-[4%] bottom-[6%] top-[14%] bg-gradient-to-b from-cream-2 to-[#efe6d2]" />
        <div className="relative h-full w-full transition-transform duration-700 [transform-style:preserve-3d]" style={{ transform: side === "back" ? "rotateY(180deg)" : "none" }}>
          <div className="absolute inset-0 [backface-visibility:hidden]"><Bag brand="Your Brand" label={col} /></div>
          <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]"><BagBack brand="Your Brand" label={col} /></div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="flex border border-navy/15" role="group" aria-label="Bag side">
          {(["front", "back"] as const).map((s) => (
            <button key={s} type="button" onClick={() => setSide(s)} aria-pressed={side === s} className="min-h-[44px] px-5 text-[13px] font-semibold capitalize transition-colors" style={{ background: side === s ? "#0E1E3A" : "#fff", color: side === s ? "#FAF6EC" : "#0E1E3A" }}>{s}</button>
          ))}
        </div>
        <div className="flex items-center gap-2" role="group" aria-label="Print colour">
          {SWATCHES.map((s, k) => (
            <button key={s.name} type="button" onClick={() => setC(k)} aria-pressed={c === k} aria-label={`${s.name} print`} title={s.name} className="grid h-11 w-11 place-items-center border transition-colors" style={{ borderColor: c === k ? "#0E1E3A" : "#E4DCC8" }}>
              <span className="block h-6 w-6" style={{ background: s.label }} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const PL_STEPS = [
  { t: "Send your logo", d: "Share your brand name, logo and the market you sell in.", icon: "M12 16V4M7 9l5-5 5 5M4 20h16" },
  { t: "We design the bag", d: "Front artwork plus a back panel with specs, lab values and your address.", icon: "M4 20l4-1 11-11-3-3L5 16zM14 6l3 3" },
  { t: "Packed with our rice", d: "Your bags are printed and filled at our partner mills, 1 kg to 50 kg.", icon: "M6 8h12l-1 12H7zM9 8V6a3 3 0 0 1 6 0v2" },
  { t: "Ships under your name", d: "Your brand reaches your shelves. Our name stays off the front.", icon: "M3 17h13V7H3zM16 10h3l2 3v4h-5M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" },
];

export function WhiteLabelSteps() {
  return (
    <ol className="m-0 grid list-none gap-px border border-navy/12 bg-navy/12 p-0 sm:grid-cols-2">
      {PL_STEPS.map((s, i) => (
        <li key={s.t} className="flex gap-4 bg-white p-5">
          <span className="grid h-11 w-11 shrink-0 place-items-center bg-navy text-cream" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={s.icon} /></svg>
          </span>
          <span className="min-w-0">
            <b className="block text-[15.5px] text-navy"><span className="mr-1.5 text-mute">{i + 1}.</span>{s.t}</b>
            <span className="text-[14px] text-mute">{s.d}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Get a quote tab fixed to the right edge on larger screens. */
export function StickyQuote() {
  const path = usePathname();
  if (path === "/quote" || path?.startsWith("/account")) return null;
  return (
    <Link
      href="/quote"
      data-cursor="Quote"
      className="fixed right-0 top-1/2 z-[60] hidden -translate-y-1/2 items-center gap-2 bg-navy px-3 py-5 text-[13px] font-bold uppercase tracking-[.08em] text-cream shadow-[0_10px_30px_-10px_rgba(4,10,24,.6)] transition-colors hover:bg-navy-2 lg:flex"
      style={{ writingMode: "vertical-rl" }}
    >
      Get a quote
      <span className="rotate-90"><Arrow /></span>
    </Link>
  );
}
