"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bag } from "./Bag";

type Me = { name: string; email: string; studioUsed: boolean } | null;
const PACKS = ["1 kg pouch", "5 kg bag", "10 kg bag", "25 kg bag"] as const;
const COLOURS = [["#0E1E3A", "Navy"], ["#2F7D5B", "Green"], ["#7A1F2B", "Maroon"], ["#8A6A1F", "Bronze"], ["#111111", "Black"]] as const;

export function BrandStudio() {
  const [me, setMe] = useState<Me>(null);
  const [loaded, setLoaded] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [brand, setBrand] = useState("");
  const [desc, setDesc] = useState("");
  const [pack, setPack] = useState<(typeof PACKS)[number]>("5 kg bag");
  const [colour, setColour] = useState<string>(COLOURS[0][0]);
  const [rights, setRights] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const stage = useRef<HTMLDivElement>(null);
  const bag = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setMe(d.user)).finally(() => setLoaded(true));
  }, []);
  useEffect(() => () => { if (logoUrl) URL.revokeObjectURL(logoUrl); }, [logoUrl]);

  const pick = (f: File | undefined) => {
    setErr("");
    if (!f) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(f.type)) return setErr("Use a PNG, JPG or WEBP logo");
    if (f.size > 5 * 1024 * 1024) return setErr("Logo must be under 5 MB");
    setFile(f);
    setLogoUrl(URL.createObjectURL(f));
  };

  const onMove = (e: React.PointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    if (bag.current) bag.current.style.transform = `perspective(1000px) rotateY(${x * 28}deg) rotateX(${-y * 10}deg)`;
  };

  const submit = async () => {
    setErr("");
    if (!file) return setErr("Upload your logo first");
    if (brand.trim().length < 2) return setErr("Enter your brand name");
    if (desc.trim().length < 10) return setErr("Describe your brand in a sentence or two");
    if (!rights) return setErr("Please confirm you own this logo");
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const up = await fetch("/api/studio", { method: "PUT", body: fd }).then((r) => r.json());
      if (!up.ok) throw new Error(up.error);
      const res = await fetch("/api/studio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brand, description: desc, pack, logo: up.file, rights }),
      }).then((r) => r.json());
      if (!res.ok) throw new Error(res.error);
      setDone(`Your video for "${brand}" is being prepared. We will email it to ${me?.email}.`);
      setMe((m) => (m ? { ...m, studioUsed: true } : m));
    } catch (e) {
      setErr((e as Error).message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr]">
      <form className="flex flex-col gap-5" onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate>
        <label className="field">
          Your logo (PNG, JPG or WEBP, max 5 MB)
          <span className="flex min-h-[110px] cursor-pointer flex-col items-center justify-center gap-2 rounded-none border border-dashed border-navy/30 bg-white p-5 text-center text-[14px] font-normal text-mute transition-colors hover:border-navy">
            {file ? <b className="text-navy">{file.name}</b> : "Drop your logo here or click to choose"}
            <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
          </span>
        </label>
        <label className="field">Brand name<input className="input" value={brand} maxLength={40} onChange={(e) => setBrand(e.target.value)} placeholder="e.g. Al Noor" /></label>
        <label className="field">Brand description<textarea className="input" value={desc} maxLength={300} onChange={(e) => setDesc(e.target.value)} placeholder="Premium basmati for family kitchens in the Gulf" /></label>
        <div className="field">
          Pack size
          <div className="flex flex-wrap gap-2" role="group" aria-label="Pack size">
            {PACKS.map((p) => (
              <button type="button" key={p} aria-pressed={pack === p} onClick={() => setPack(p)} className="chip min-h-[44px] cursor-pointer px-4" style={pack === p ? { background: "#0E1E3A", color: "#fff", borderColor: "#0E1E3A" } : {}}>{p}</button>
            ))}
          </div>
        </div>
        <div className="field">
          Label colour
          <div className="flex gap-3" role="group" aria-label="Label colour">
            {COLOURS.map(([c, n]) => (
              <button type="button" key={c} aria-label={n} aria-pressed={colour === c} onClick={() => setColour(c)} className="h-11 w-11 cursor-pointer rounded-none transition-transform hover:scale-110" style={{ background: c, boxShadow: colour === c ? "0 0 0 3px #FAF6EC, 0 0 0 5px #0E1E3A" : "none" }} />
            ))}
          </div>
        </div>

        <div className="card mt-2 flex flex-col gap-4 p-6">
          <p className="font-display text-[22px]">Get your AI product video</p>
          <p className="text-[14.5px] text-mute">Sign in to receive a short AI-generated video of your pack by email. One free video per account.</p>
          {!loaded ? null : !me ? (
            <Link href="/account?next=/private-label%23studio" className="btn self-start">Log in or sign up to continue</Link>
          ) : me.studioUsed && !done ? (
            <p className="ok">You have used your free video. Ask our team for more designs through a quote request.</p>
          ) : done ? (
            <p className="ok" role="status">{done}</p>
          ) : (
            <>
              <label className="flex items-start gap-3 text-[14px]">
                <input type="checkbox" className="mt-1 h-5 w-5 accent-[#0E1E3A]" checked={rights} onChange={(e) => setRights(e.target.checked)} />
                I own the rights to this logo and agree to be contacted about my brand.
              </label>
              <button type="submit" className="btn self-start" disabled={busy}>{busy ? "Sending…" : "Create my brand video"}</button>
            </>
          )}
          {err && <p className="err" role="alert">{err}</p>}
          <p className="text-[12.5px] text-mute">AI-generated illustrative preview. Final print, colours and materials may differ.</p>
        </div>
      </form>

      <div ref={stage} onPointerMove={onMove} onPointerLeave={() => { if (bag.current) bag.current.style.transform = ""; }} className="corners relative flex min-h-[480px] flex-col overflow-hidden rounded-none border border-line lg:sticky lg:top-28 lg:h-[640px]" style={{ background: "radial-gradient(110% 80% at 50% 18%, #FFFFFF 0%, #F4EEE0 52%, #E3D8C0 100%)" }}>
        <div className="flex items-center justify-between gap-3 px-5 pt-5 text-[12px] font-semibold">
          <span className="inline-flex items-center gap-2 rounded-none bg-white/80 px-3 py-1.5 text-navy shadow-[0_1px_0_rgba(14,30,58,.06)]"><span className="h-1.5 w-1.5 rounded-none bg-paddy" aria-hidden="true" />Live preview</span>
          <span className="truncate rounded-none bg-white/80 px-3 py-1.5 text-mute">{pack} · {COLOURS.find(([c]) => c === colour)?.[1]}</span>
        </div>
        <div className="relative flex flex-1 items-end justify-center pb-[9%]">
          <div className="absolute inset-x-0 bottom-0 h-[34%]" style={{ background: "linear-gradient(180deg, rgba(14,30,58,0), rgba(14,30,58,.07))" }} aria-hidden="true" />
          <div ref={bag} className="relative h-[86%] max-h-[480px] w-[66%] max-w-[360px] transition-transform duration-500" style={{ transitionTimingFunction: "cubic-bezier(.2,.8,.2,1)" }}>
            <Bag kind={pack.includes("pouch") ? "pouch" : "sack"} brand={brand || "Your Brand"} label={colour} size={pack.split(" ").slice(0, 2).join(" ").toUpperCase()} logo={logoUrl} />
          </div>
        </div>
        <p className="border-t border-navy/10 bg-white/60 px-5 py-3 text-center text-[12.5px] text-mute">
          <span className="hidden md:inline">Move your cursor to turn the bag · </span>Illustrative preview. Final print is proofed before production.
        </p>
      </div>
    </div>
  );
}
