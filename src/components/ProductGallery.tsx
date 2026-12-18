"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Lenis = { stop: () => void; start: () => void };

/** Product photo gallery: main image + thumbnails, and a fullscreen viewer with zoom, pan, keyboard and swipe. */
export function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  if (images.length === 0) return null;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="corners group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-none bg-cream-2"
        aria-label={`Open ${alt} photo ${active + 1} of ${images.length} in full screen`}
        data-cursor="Zoom"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[active]} alt={alt} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
        <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-none bg-white/90 px-3.5 py-2 text-[12.5px] font-semibold text-navy shadow-sm">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3M11 8v6M8 11h6" /></svg>
          View full size
        </span>
        {images.length > 1 && <span className="absolute left-4 top-4 rounded-none bg-navy/80 px-3 py-1.5 text-[12px] font-semibold tabular-nums text-cream">{active + 1} / {images.length}</span>}
      </button>
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2 sm:gap-3" role="tablist" aria-label="Product photos">
          {images.slice(0, 8).map((g, i) => (
            <button
              type="button"
              role="tab"
              aria-selected={i === active}
              key={g + i}
              onClick={() => setActive(i)}
              className="relative aspect-square overflow-hidden rounded-none transition-opacity"
              style={{ outline: i === active ? "2px solid #0E1E3A" : "none", outlineOffset: 2, opacity: i === active ? 1 : 0.7 }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g} alt={`${alt} photo ${i + 1}`} className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}
      {open && <Viewer images={images} start={active} alt={alt} onClose={(i) => { setActive(i); setOpen(false); }} />}
    </div>
  );
}

function Viewer({ images, start, alt, onClose }: { images: string[]; start: number; alt: string; onClose: (i: number) => void }) {
  const [i, setI] = useState(start);
  const [z, setZ] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; px: number; py: number; moved: boolean } | null>(null);
  const swipe = useRef<number | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  const go = useCallback((d: number) => { setI((v) => (v + d + images.length) % images.length); setZ(1); setPos({ x: 0, y: 0 }); }, [images.length]);
  const zoom = useCallback((nz: number) => { const c = Math.min(4, Math.max(1, nz)); setZ(c); if (c === 1) setPos({ x: 0, y: 0 }); }, []);

  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    lenis?.stop();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const opener = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus();
    return () => { lenis?.start(); document.documentElement.style.overflow = prev; opener?.focus?.(); };
  }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose(i);
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "+" || e.key === "=") zoom(z + 0.5);
      else if (e.key === "-") zoom(z - 0.5);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [i, z, go, zoom, onClose]);

  const onDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y, moved: false };
    swipe.current = e.clientX;
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) d.moved = true;
    if (z > 1) setPos({ x: d.px + dx, y: d.py + dy });
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (z === 1 && swipe.current !== null) {
      const dx = e.clientX - swipe.current;
      if (Math.abs(dx) > 50) return go(dx < 0 ? 1 : -1);
    }
    if (!d.moved) zoom(z > 1 ? 1 : 2.2);
  };

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`${alt} photos`} className="fixed inset-0 z-[1000] flex flex-col text-cream" style={{ background: "#0A1428" }} data-lenis-prevent>
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <span className="text-[13px] font-semibold tabular-nums text-sky">{i + 1} / {images.length}</span>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => zoom(z - 0.5)} className="lb-btn" aria-label="Zoom out" disabled={z <= 1}>−</button>
          <span className="w-12 text-center text-[13px] tabular-nums text-sky">{Math.round(z * 100)}%</span>
          <button type="button" onClick={() => zoom(z + 0.5)} className="lb-btn" aria-label="Zoom in" disabled={z >= 4}>+</button>
          <button ref={closeBtn} type="button" onClick={() => onClose(i)} className="lb-btn ml-2" aria-label="Close viewer">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
      </div>
      <div
        className="relative flex-1 touch-none select-none overflow-hidden"
        style={{ cursor: z > 1 ? "grab" : "zoom-in" }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={() => (drag.current = null)}
        onWheel={(e) => zoom(z + (e.deltaY < 0 ? 0.25 : -0.25))}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={images[i]}
          alt={`${alt} photo ${i + 1}`}
          draggable={false}
          className="absolute inset-0 m-auto max-h-full max-w-full object-contain"
          style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${z})`, transition: drag.current ? "none" : "transform .35s cubic-bezier(.2,.8,.2,1)" }}
        />
        {images.length > 1 && (
          <>
            <button type="button" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onClick={() => go(-1)} className="lb-btn absolute left-3 top-1/2 -translate-y-1/2 sm:left-6" aria-label="Previous photo">‹</button>
            <button type="button" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onClick={() => go(1)} className="lb-btn absolute right-3 top-1/2 -translate-y-1/2 sm:right-6" aria-label="Next photo">›</button>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex justify-center gap-2 overflow-x-auto px-4 py-3">
          {images.map((g, k) => (
            <button type="button" key={g + k} onClick={() => { setI(k); zoom(1); }} aria-label={`Show photo ${k + 1}`} className="h-14 w-14 shrink-0 overflow-hidden rounded-none" style={{ outline: k === i ? "2px solid #FAF6EC" : "none", outlineOffset: 2, opacity: k === i ? 1 : 0.55 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <p className="pb-4 text-center text-[12px] text-sky/80">Tap or scroll to zoom · drag to move · swipe or use arrow keys to change photo</p>
    </div>,
    document.body,
  );
}
