"use client";
import { useEffect, useRef } from "react";

/**
 * Inverting cursor: a disc with mix-blend-mode "difference" flips the colours of
 * whatever is underneath (navy text turns cream, photos invert). It grows over
 * links and buttons and shows a label from data-cursor. Hidden on touch screens.
 */
// The disc is drawn at its largest size and scaled DOWN, so its edge stays sharp at every size.
const BASE = 22 / 80;

export function Cursor() {
  const blob = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (window.matchMedia("(hover: none), (pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.classList.add("has-cursor");
    let x = -200, y = -200, bx = -200, by = -200, s = 1, ts = 1, raf = 0, visible = false;
    const el = blob.current!;
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      if (!visible) { visible = true; el.style.opacity = "1"; bx = x; by = y; }
      const t = (e.target as HTMLElement)?.closest?.("a,button,[data-cursor],label,summary,[role=tab],[role=radio]") as HTMLElement | null;
      const field = (e.target as HTMLElement)?.closest?.("input,textarea,select");
      const text = (e.target as HTMLElement)?.closest?.("h1,h2,.h-xl,.h-lg");
      ts = field ? 0.35 : t ? 2.6 : text ? 3.6 : 1;
      if (label.current) label.current.textContent = t?.dataset.cursor ?? "";
      el.classList.toggle("is-link", !!t && !field);
    };
    const leave = () => { visible = false; el.style.opacity = "0"; };
    const down = () => { ts *= 0.8; };
    const loop = () => {
      bx += (x - bx) * 0.2; by += (y - by) * 0.2; s += (ts - s) * 0.16;
      el.style.transform = `translate3d(${bx}px,${by}px,0) scale(${s * BASE})`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("pointerdown", down);
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerdown", down);
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);
  return (
    <div ref={blob} className="cursor-blob" aria-hidden="true">
      <span ref={label} className="cursor-label" />
    </div>
  );
}
