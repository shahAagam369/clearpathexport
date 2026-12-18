"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

/** Pinned process: the step number and title change as you scroll; on phones it becomes a plain list. */
export function ProcessSteps({ steps }: { steps: { t: string; d: string; img?: string | null }[] }) {
  const ref = useRef<HTMLElement>(null);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const st = ScrollTrigger.create({
      trigger: ref.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (s) => setI(Math.min(steps.length - 1, Math.floor(s.progress * steps.length))),
    });
    return () => st.kill();
  }, [steps.length]);
  return (
    <>
      <section ref={ref} className="relative hidden bg-navy text-cream md:block" style={{ height: `${steps.length * 70}vh` }} aria-label="Quality process">
        <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
          {steps.map((st, k) => st.img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={st.t} src={st.img} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[1100ms]" style={{ opacity: k === i ? 0.42 : 0, transform: k === i ? "scale(1)" : "scale(1.1)", transitionTimingFunction: "cubic-bezier(.2,.8,.2,1)" }} />
          ) : null)}
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/80 to-navy/30" aria-hidden="true" />
          <div className="wrap relative grid w-full grid-cols-[1fr_1.2fr] items-center gap-16">
            <div className="relative h-[260px]">
              {steps.map((s, k) => (
                <div key={s.t} className="absolute inset-0 transition-all duration-700" style={{ opacity: k === i ? 1 : 0, transform: k === i ? "none" : k < i ? "translateY(-40px)" : "translateY(40px)", transitionTimingFunction: "cubic-bezier(.2,.8,.2,1)" }}>
                  <p className="text-[150px] font-extrabold leading-none tracking-[-0.06em]" style={{ color: "rgba(250,246,236,.14)" }}>0{k + 1}</p>
                  <h2 className="-mt-8 text-[56px] font-extrabold uppercase leading-none tracking-[-0.045em]" style={{ color: "#FAF6EC" }}>{s.t}</h2>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-6">
              <p className="text-[20px] leading-relaxed text-sky">{steps[i].d}</p>
              <div className="flex gap-2" aria-hidden="true">
                {steps.map((_, k) => (<span key={k} className="h-1 flex-1 rounded-none transition-colors duration-500" style={{ background: k <= i ? "#FAF6EC" : "rgba(250,246,236,.2)" }} />))}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="bg-navy py-16 text-cream md:hidden" aria-label="Quality process">
        <ol className="wrap m-0 flex list-none flex-col gap-8 p-0">
          {steps.map((s, k) => (
            <li key={s.t} className="reveal border-l border-white/20 pl-5">
              {s.img && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.img} alt="" className="mb-4 aspect-[16/9] w-full rounded-none object-cover" loading="lazy" />
              )}
              <p className="text-[13px] font-semibold text-sky">Step {k + 1}</p>
              <h2 className="font-display text-[30px]" style={{ color: "#FAF6EC" }}>{s.t}</h2>
              <p className="mt-2 text-sky">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
