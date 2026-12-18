"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Tilt } from "./Motion";
import { GrainArt } from "./Art";

type Item = { id: number; name: string; slug: string; variant: string; summary: string; status: string; image: string | null; spec: string; href: string };

/** Filter chips + product grid. Filters animate with a short fade. */
export function CategoryGrid({ items }: { items: Item[] }) {
  const variants = useMemo(() => ["All", ...Array.from(new Set(items.map((i) => i.variant).filter(Boolean)))], [items]);
  const [v, setV] = useState("All");
  const shown = items.filter((i) => v === "All" || i.variant === v);
  return (
    <>
      {variants.length > 2 && (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter by type">
          {variants.map((x) => (
            <button key={x} onClick={() => setV(x)} aria-pressed={v === x} className="chip min-h-[44px] cursor-pointer px-5 transition-colors" style={v === x ? { background: "#0E1E3A", color: "#fff", borderColor: "#0E1E3A" } : {}}>
              {x}
            </button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p, i) => (
          <Link key={p.id} href={p.href} className="block no-underline" style={{ animation: `fadeUp .6s ${i * 60}ms both cubic-bezier(.2,.8,.2,1)` }} data-cursor="View">
            <Tilt className="card group flex h-full flex-col overflow-hidden p-3">
              <div className="relative aspect-[4/3] overflow-hidden rounded-none">
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} alt={p.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                ) : (<GrainArt className="h-full w-full transition-transform duration-700 group-hover:scale-105" />)}
                {p.status === "coming_soon" && <span className="chip absolute left-3 top-3">Coming soon</span>}
              </div>
              <div className="flex flex-1 flex-col gap-1.5 p-3 pt-4">
                <span className="text-[12.5px] font-semibold text-mute">{p.variant}</span>
                <h2 className="text-[22px]">{p.name}</h2>
                <p className="text-[14px] text-mute">{p.summary}</p>
                {p.spec && <p className="mt-auto pt-3 text-[13.5px] font-semibold">Grain length: {p.spec}</p>}
              </div>
            </Tilt>
          </Link>
        ))}
      </div>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}`}</style>
    </>
  );
}
