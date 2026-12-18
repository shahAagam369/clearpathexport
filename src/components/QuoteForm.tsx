"use client";
import { useState } from "react";
import Link from "next/link";

type Props = { products: { name: string; status: string }[]; preset: string; sample: boolean };

const QTY = ["1 container (20 ft)", "2–5 containers", "5–10 containers", "10+ containers"];
const PACK = ["1 kg retail", "5 kg bag", "10 kg bag", "25 kg bag", "50 kg sack", "Private label"];
const INCO = ["FOB", "CFR", "CIF", "Not sure"] as const;

function months() {
  const out: string[] = [];
  const d = new Date();
  for (let i = 1; i <= 6; i++) {
    const m = new Date(d.getFullYear(), d.getMonth() + i, 1);
    out.push(m.toLocaleString("en-GB", { month: "long", year: "numeric" }));
  }
  return out;
}

export function QuoteForm({ products, preset, sample }: Props) {
  const live = products.filter((p) => p.status === "live").map((p) => p.name);
  const options = Array.from(new Set([...(preset && !live.includes(preset) ? [preset] : []), ...live, "Not sure — advise me"]));
  const [step, setStep] = useState(0);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [f, setF] = useState({
    product: preset || "", quantity: "", packing: "", port: "", incoterm: "" as string, shipment: "",
    company: "", name: "", country: "", email: "", whatsapp: "", sample, message: "", website: "",
  });
  const set = (k: keyof typeof f, v: string | boolean) => { setF((x) => ({ ...x, [k]: v })); setErr(""); };

  const validate = () => {
    if (step === 0 && !f.product) return "Choose a product";
    if (step === 1 && (!f.quantity || !f.packing)) return "Choose quantity and packing";
    if (step === 2 && (f.port.trim().length < 2 || !f.incoterm || !f.shipment)) return "Add the port, Incoterm and shipment month";
    if (step === 3) {
      if (f.name.trim().length < 2) return "Enter your name";
      if (f.company.trim().length < 2) return "Enter your company name";
      if (f.country.trim().length < 2) return "Enter your country";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return "Enter a valid email";
      if (!/^\+?[0-9 ()-]{7,20}$/.test(f.whatsapp)) return "Enter a valid phone / WhatsApp number";
    }
    return "";
  };

  const next = async () => {
    const e = validate();
    if (e) return setErr(e);
    if (step < 3) return setStep(step + 1);
    setBusy(true);
    try {
      const r = await fetch("/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      const d = await r.json();
      if (!d.ok) throw new Error(d.error);
      setDone(true);
    } catch (x) {
      setErr((x as Error).message || "Could not send. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const Chips = ({ k, list }: { k: "product" | "quantity" | "packing" | "incoterm" | "shipment"; list: readonly string[] }) => (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2" role="radiogroup">
      {list.map((o) => (
        <button key={o} type="button" role="radio" aria-checked={f[k] === o} onClick={() => set(k, o)}
          className="min-h-[56px] cursor-pointer rounded-none border px-4 text-left text-[15px] font-semibold transition-all duration-300"
          style={f[k] === o ? { background: "#0E1E3A", color: "#fff", borderColor: "#0E1E3A" } : { background: "#fff", borderColor: "#E4DCC8", color: "#0E1E3A" }}>
          {o}
        </button>
      ))}
    </div>
  );

  if (done)
    return (
      <div className="card flex flex-col gap-4 p-8 md:p-12" role="status">
        <p className="font-display text-[34px]">Thank you, {f.name.split(" ")[0]}</p>
        <p className="lead">We have your request for <b>{f.product}</b>. Our export desk will reply within 24 hours with a quotation{f.sample ? " and arrange your sample" : ""}.</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-mute">
          <li>We confirm availability and specifications.</li>
          <li>You receive a quotation ({f.incoterm}) and sample details.</li>
          <li>On approval, we issue a proforma invoice and register the contract with APEDA.</li>
        </ol>
        <Link href="/products" className="btn btn-ghost mt-4 self-start">Back to products</Link>
      </div>
    );

  const titles = ["Which product?", "How much, and how packed?", "Where and when?", "Your details"];
  return (
    <form className="card flex flex-col gap-6 p-6 md:p-10" onSubmit={(e) => { e.preventDefault(); next(); }} noValidate>
      <div className="flex gap-2" aria-hidden="true">
        {titles.map((_, i) => (<span key={i} className="h-1.5 flex-1 rounded-none transition-colors duration-500" style={{ background: i <= step ? "#0E1E3A" : "#E4DCC8" }} />))}
      </div>
      <p className="text-[13px] font-semibold text-mute">Step {step + 1} of 4</p>
      <h2 className="h-md -mt-3" key={step} style={{ animation: "fadeUp .5s both" }}>{titles[step]}</h2>

      <div key={`s${step}`} style={{ animation: "fadeUp .5s .05s both" }} className="flex flex-col gap-5">
        {step === 0 && <Chips k="product" list={options} />}
        {step === 1 && (<><p className="field">Quantity</p><Chips k="quantity" list={QTY} /><p className="field">Packing</p><Chips k="packing" list={PACK} /></>)}
        {step === 2 && (
          <>
            <label className="field">Destination port<input className="input" value={f.port} onChange={(e) => set("port", e.target.value)} placeholder="e.g. Jebel Ali, Dubai" maxLength={80} /></label>
            <p className="field">Incoterm</p><Chips k="incoterm" list={INCO} />
            <p className="field">Shipment month</p><Chips k="shipment" list={months()} />
          </>
        )}
        {step === 3 && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="field">Your name<input className="input" autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} maxLength={80} /></label>
              <label className="field">Company<input className="input" autoComplete="organization" value={f.company} onChange={(e) => set("company", e.target.value)} maxLength={120} /></label>
              <label className="field">Country<input className="input" autoComplete="country-name" value={f.country} onChange={(e) => set("country", e.target.value)} maxLength={60} /></label>
              <label className="field">Business email<input className="input" type="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} maxLength={160} /></label>
              <label className="field sm:col-span-2">Phone / WhatsApp<input className="input" type="tel" autoComplete="tel" value={f.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} placeholder="+971 50 000 0000" maxLength={20} /></label>
              <label className="field sm:col-span-2">Anything else? (optional)<textarea className="input" value={f.message} onChange={(e) => set("message", e.target.value)} maxLength={1000} /></label>
            </div>
            <label className="flex items-center gap-3 text-[15px]"><input type="checkbox" className="h-5 w-5 accent-[#0E1E3A]" checked={f.sample} onChange={(e) => set("sample", e.target.checked)} />Send me a sample</label>
            <input tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" value={f.website} onChange={(e) => set("website", e.target.value)} name="website" />
          </>
        )}
      </div>

      {err && <p className="err" role="alert">{err}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn" disabled={busy}>{step < 3 ? "Next" : busy ? "Sending…" : "Send request"}</button>
        {step > 0 && <button type="button" className="btn btn-ghost" onClick={() => { setErr(""); setStep(step - 1); }}>Back</button>}
      </div>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}`}</style>
    </form>
  );
}
