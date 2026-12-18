"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, FileField, upload } from "./ui";

type Spec = { label: string; value: string };
export type ProductInput = {
  id?: number; categoryId: number; slug: string; name: string; variant: string; summary: string; description: string;
  specs: Spec[]; packing: string; moq: string; ports: string; incoterms: string; origin: string;
  image: string | null; gallery: string[]; pdf: string | null; status: "live" | "coming_soon" | "draft"; featured: boolean; sort: number;
};

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

export function ProductEditor({ initial, categories }: { initial: ProductInput; categories: { id: number; name: string }[] }) {
  const router = useRouter();
  const [p, setP] = useState<ProductInput>(initial);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof ProductInput>(k: K, v: ProductInput[K]) => { setP((x) => ({ ...x, [k]: v })); setMsg(""); };

  const save = async () => {
    setBusy(true); setErr(""); setMsg("");
    try {
      const body = { ...p, specs: p.specs.filter((s) => s.label.trim() && s.value.trim()) };
      if (p.id) await api("PUT", `/api/admin/products?id=${p.id}`, body);
      else {
        const d = await api("POST", "/api/admin/products", body);
        router.replace(`/admin/products/${d.id}`);
      }
      setMsg("Saved and published. The live site has updated.");
      router.refresh();
    } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  };
  const del = async () => {
    if (!p.id || !window.confirm("Delete this product?")) return;
    await api("DELETE", `/api/admin/products?id=${p.id}`);
    router.replace("/admin/products");
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="h-md">{p.id ? `Edit: ${p.name}` : "New product"}</h1>
        <div className="flex gap-2">
          {p.id && <button className="btn btn-sm" style={{ background: "#b3261e" }} onClick={del}>Delete</button>}
          <button className="btn btn-sm" onClick={save} disabled={busy}>{busy ? "Saving…" : "Save & publish"}</button>
        </div>
      </div>
      {err && <p className="err" role="alert">{err}</p>}
      {msg && <p className="ok" role="status">{msg}</p>}

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="card flex flex-col gap-4 p-6">
          <h2 className="text-[20px]">Basics</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="field">Product name<input className="input" value={p.name} onChange={(e) => { set("name", e.target.value); if (!p.id) set("slug", slugify(e.target.value)); }} /></label>
            <label className="field">URL slug<input className="input" value={p.slug} onChange={(e) => set("slug", slugify(e.target.value))} /></label>
            <label className="field">Category<select className="input" value={p.categoryId} onChange={(e) => set("categoryId", Number(e.target.value))}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
            <label className="field">Type / variant (used for filters)<input className="input" value={p.variant} onChange={(e) => set("variant", e.target.value)} placeholder="Basmati / Non-basmati" /></label>
            <label className="field">Status<select className="input" value={p.status} onChange={(e) => set("status", e.target.value as ProductInput["status"])}><option value="live">Live</option><option value="coming_soon">Coming soon</option><option value="draft">Draft (hidden)</option></select></label>
            <label className="field">Sort order<input className="input" type="number" value={p.sort} onChange={(e) => set("sort", Number(e.target.value))} /></label>
          </div>
          <label className="field">Short summary (cards and search results)<textarea className="input" value={p.summary} maxLength={300} onChange={(e) => set("summary", e.target.value)} /></label>
          <label className="field">Full description<textarea className="input min-h-[160px]" value={p.description} onChange={(e) => set("description", e.target.value)} /></label>
          <label className="flex items-center gap-3 text-[14.5px] font-semibold"><input type="checkbox" className="h-5 w-5 accent-[#0E1E3A]" checked={p.featured} onChange={(e) => set("featured", e.target.checked)} />Feature on the home page</label>
        </div>

        <div className="flex flex-col gap-6">
          <div className="card flex flex-col gap-4 p-6">
            <h2 className="text-[20px]">Media & documents</h2>
            <FileField label="Main photo" type="image" value={p.image} onChange={(v) => set("image", v)} />
            <div className="field">
              Gallery photos
              <div className="flex flex-wrap gap-2">
                {p.gallery.map((g) => (
                  <span key={g} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/api/files/${g}`} alt="" className="h-16 w-16 rounded-lg object-cover" />
                    <button type="button" aria-label="Remove photo" onClick={() => set("gallery", p.gallery.filter((x) => x !== g))} className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-navy text-[12px] text-white">×</button>
                  </span>
                ))}
                <label className="grid h-16 w-16 cursor-pointer place-items-center rounded-lg border border-dashed border-navy/30 text-[22px] text-mute">
                  +
                  <input type="file" className="hidden" accept="image/png,image/jpeg,image/webp" multiple onChange={async (e) => {
                    const files = Array.from(e.target.files ?? []).slice(0, 12 - p.gallery.length);
                    e.target.value = "";
                    try { const names = await Promise.all(files.map((f) => upload(f, "image"))); set("gallery", [...p.gallery, ...names]); } catch (x) { setErr((x as Error).message); }
                  }} />
                </label>
              </div>
            </div>
            <FileField label="Spec sheet / product details (PDF)" type="pdf" value={p.pdf} onChange={(v) => set("pdf", v)} />
          </div>
          <div className="card flex flex-col gap-4 p-6">
            <h2 className="text-[20px]">Trade details</h2>
            <label className="field">Origin<input className="input" value={p.origin} onChange={(e) => set("origin", e.target.value)} /></label>
            <label className="field">Packing<textarea className="input" value={p.packing} onChange={(e) => set("packing", e.target.value)} /></label>
            <label className="field">Minimum order<input className="input" value={p.moq} onChange={(e) => set("moq", e.target.value)} /></label>
            <label className="field">Ports<input className="input" value={p.ports} onChange={(e) => set("ports", e.target.value)} /></label>
            <label className="field">Incoterms<input className="input" value={p.incoterms} onChange={(e) => set("incoterms", e.target.value)} /></label>
          </div>
        </div>
      </div>

      <div className="card flex flex-col gap-4 p-6">
        <div className="flex items-center justify-between"><h2 className="text-[20px]">Specifications</h2><button className="btn btn-ghost btn-sm" onClick={() => set("specs", [...p.specs, { label: "", value: "" }])}>Add row</button></div>
        {p.specs.map((s, i) => (
          <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-3">
            <input className="input" aria-label="Parameter" placeholder="Parameter" value={s.label} onChange={(e) => set("specs", p.specs.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} />
            <input className="input" aria-label="Value" placeholder="Value" value={s.value} onChange={(e) => set("specs", p.specs.map((x, k) => (k === i ? { ...x, value: e.target.value } : x)))} />
            <button className="btn btn-ghost btn-sm" aria-label="Remove row" onClick={() => set("specs", p.specs.filter((_, k) => k !== i))}>×</button>
          </div>
        ))}
      </div>
    </div>
  );
}
