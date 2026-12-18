"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

/**
 * First-visit loader.
 * The export truck drives from the left edge to the right edge of the screen while a
 * large counter counts down from 100 to 0 (tied to real page loading). When the truck
 * leaves the screen, the cream panel splits open (top up, bottom down) to reveal the site.
 */
export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const truck = useRef<HTMLDivElement>(null);
  const wheels = useRef<SVGGElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [left, setLeft] = useState(100);
  const [show, setShow] = useState(true);

  useEffect(() => {
    const done = () => {
      setShow(false);
      document.documentElement.classList.remove("is-loading");
      window.dispatchEvent(new Event("cp:loaded"));
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try { seen = sessionStorage.getItem("cp_loaded") === "1"; } catch {}
    if (reduce || seen) { done(); return; }
    document.documentElement.classList.add("is-loading");

    // wait for the page AND (on the home page) the 3D container, so nothing pops in after the reveal
    let pageLoaded = document.readyState === "complete";
    const needsScene = !!document.querySelector("[data-hero-scene]");
    let sceneReady = !needsScene || (window as unknown as { __cpSceneReady?: boolean }).__cpSceneReady === true;
    const onLoad = () => { pageLoaded = true; };
    const onScene = () => { sceneReady = true; };
    window.addEventListener("load", onLoad);
    window.addEventListener("cp:scene-ready", onScene);

    const t0 = performance.now();
    const MIN = 1300, MAX = 2800;
    let p = 0, raf = 0, finished = false;
    const tick = () => {
      const el = performance.now() - t0;
      // time-based progress, held at 88% until the page has loaded (or the max wait passes)
      const timeP = Math.min(1, el / MIN);
      const target = (pageLoaded && sceneReady) || el > MAX ? timeP : Math.min(0.88, timeP);
      p += (target - p) * 0.14;
      if (target >= 1 && p > 0.985) p = 1;
      const w = window.innerWidth;
      const tw = truck.current?.offsetWidth ?? 400;
      // truck enters at 0% and has fully left the screen exactly at 100%
      const x = -tw + p * (w + tw);
      if (truck.current) truck.current.style.transform = `translate3d(${x}px,0,0)`;
      if (wheels.current) wheels.current.querySelectorAll("g").forEach((g) => g.setAttribute("transform", `${g.dataset.base} rotate(${(x / 2) % 360})`));
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      setLeft(Math.max(0, Math.round(100 - p * 100)));
      if (p >= 1 && !finished) { finished = true; reveal(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // ONE transition: the moment the truck leaves, the panels split and the page's own
    // intro plays inside that same movement (no separate fade, no second reveal).
    const reveal = () => {
      try { sessionStorage.setItem("cp_loaded", "1"); } catch {}
      document.documentElement.classList.remove("is-loading");
      window.dispatchEvent(new Event("cp:loaded"));
      const tl = gsap.timeline({ onComplete: () => setShow(false), defaults: { ease: "power4.inOut" } });
      tl.to(".ld-fade", { opacity: 0, duration: 0.3 }, 0)
        .to(top.current, { yPercent: -100, duration: 0.8 }, 0)
        .to(bottom.current, { yPercent: 100, duration: 0.8 }, 0);
    };
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("load", onLoad);
      window.removeEventListener("cp:scene-ready", onScene);
    };
  }, []);

  if (!show) return null;
  const pad = String(left).padStart(3, "0");
  return (
    <div ref={root} role="status" aria-label={`Loading Clearpath Export, ${100 - left}%`} className="fixed inset-0 z-[100] overflow-hidden">
      <div ref={top} className="absolute inset-x-0 top-0 h-[60%] bg-cream" style={{ borderBottom: "1px solid #E4DCC8" }} />
      <div ref={bottom} className="absolute inset-x-0 bottom-0 h-[40.2%] bg-cream" />

      {/* content sits above both halves */}
      <div className="pointer-events-none absolute inset-0 flex flex-col">
        <div className="ld-fade wrap flex items-center justify-between pt-8 text-[12px] font-semibold uppercase tracking-[0.08em] text-mute">
          <span>[ Clearpath Export ]</span>
          <span>Mundra → Your port</span>
        </div>
        <div className="ld-fade wrap mt-[8vh] flex flex-col-reverse items-start gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
          <p className="max-w-[16ch] text-[clamp(20px,2.4vw,30px)] font-semibold leading-tight tracking-[-0.03em] text-navy">Loading your first container</p>
          <p className="text-[clamp(84px,24vw,240px)] sm:text-[clamp(88px,17vw,240px)] font-extrabold leading-[0.8] tracking-[-0.06em] tabular-nums text-navy">{pad}</p>
        </div>

        {/* port skyline at the destination */}
        <svg className="ld-fade absolute bottom-[40%] right-[3vw] h-[18vh] w-auto opacity-[0.12]" viewBox="0 0 300 140" aria-hidden="true">
          <path d="M20 140V40h8v100M28 40h70v6H28zM90 46l-12 30M60 46v30" stroke="#0E1E3A" strokeWidth="4" fill="none" />
          <path d="M150 140V20h8v120M158 20h90v6h-90zM236 26l-14 34M200 26v34" stroke="#0E1E3A" strokeWidth="4" fill="none" />
          <rect x="190" y="110" width="40" height="30" fill="#0E1E3A" /><rect x="232" y="118" width="40" height="22" fill="#0E1E3A" /><rect x="214" y="92" width="40" height="18" fill="#0E1E3A" />
        </svg>

        {/* road */}
        <div className="absolute inset-x-0 bottom-[40%] h-[2px] bg-line" />
        <div className="absolute inset-x-0 bottom-[calc(40%-1px)] h-[2px] overflow-hidden">
          <span ref={bar} className="block h-full w-full origin-left bg-navy" style={{ transform: "scaleX(0)" }} />
        </div>

        {/* truck */}
        <div ref={truck} className="absolute bottom-[calc(40%+1px)] left-0 w-[min(460px,72vw)] will-change-transform">
          <svg viewBox="0 0 460 150" className="w-full" aria-hidden="true">
            <defs>
              <linearGradient id="ctr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1B2F55" /><stop offset="1" stopColor="#0E1E3A" /></linearGradient>
              <linearGradient id="cab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F4EFE4" /><stop offset="1" stopColor="#D9D0BC" /></linearGradient>
            </defs>
            <ellipse cx="230" cy="146" rx="215" ry="5" fill="#0E1E3A" opacity=".12" />
            {/* trailer + container */}
            <rect x="6" y="14" width="300" height="98" rx="3" fill="url(#ctr)" />
            {Array.from({ length: 22 }).map((_, i) => (<rect key={i} x={14 + i * 13.3} y="20" width="5" height="86" fill="#FFFFFF" opacity=".06" />))}
            <rect x="6" y="14" width="300" height="5" fill="#2A4271" />
            <rect x="6" y="107" width="300" height="5" fill="#0A1730" />
            <text x="150" y="70" textAnchor="middle" fill="#FAF6EC" fontFamily="Inter, Arial, sans-serif" fontSize="24" fontWeight="800" letterSpacing="-0.5">CLEARPATH</text>
            <text x="150" y="88" textAnchor="middle" fill="#B9C3D6" fontFamily="Inter, Arial, sans-serif" fontSize="9" fontWeight="600" letterSpacing="2">EXPORT · INDIA</text>
            <rect x="0" y="112" width="318" height="9" rx="2" fill="#0A1730" />
            {/* cab */}
            <path d="M322 40h62c12 0 18 4 24 14l22 34c4 6 6 10 6 16v17h-114z" fill="url(#cab)" stroke="#C9BFA6" />
            <path d="M336 50h44c6 0 10 2 13 7l16 26h-73z" fill="#22396A" />
            <path d="M340 54h20v26h-20z" fill="#2E4A80" opacity=".6" />
            <rect x="322" y="112" width="114" height="9" rx="2" fill="#0A1730" />
            <rect x="428" y="98" width="10" height="7" rx="2" fill="#F2C14E" />
            <rect x="314" y="26" width="6" height="86" rx="2" fill="#5B6478" />
            {/* wheels */}
            <g ref={wheels}>
              {[52, 92, 252, 292, 400].map((cx) => (
                <g key={cx} data-base={`translate(${cx} 124)`} transform={`translate(${cx} 124)`}>
                  <circle r="17" fill="#111318" />
                  <circle r="9" fill="#B9C3D6" />
                  <rect x="-1.5" y="-9" width="3" height="18" fill="#5B6478" />
                  <rect x="-9" y="-1.5" width="18" height="3" fill="#5B6478" />
                </g>
              ))}
            </g>
          </svg>
        </div>

        <p className="ld-fade absolute bottom-[calc(40%-34px)] left-1/2 -translate-x-1/2 text-[12px] font-semibold uppercase tracking-[0.08em] text-mute">{100 - left}% loaded</p>
      </div>
    </div>
  );
}
