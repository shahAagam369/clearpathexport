"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, FileField } from "./ui";

export function LeadStatus({ id, status }: { id: number; status: string }) {
  const router = useRouter();
  return (
    <select aria-label="Lead status" className="input !min-h-[40px] !w-auto text-[14px]" defaultValue={status}
      onChange={async (e) => { await api("PATCH", `/api/admin/leads?id=${id}`, { status: e.target.value }); router.refresh(); }}>
      {["new", "contacted", "quoted", "won", "lost"].map((s) => <option key={s} value={s}>{s}</option>)}
    </select>
  );
}

export function UserActions({ id, status, role, studioUsed }: { id: number; status: string; role: string; studioUsed: boolean }) {
  const router = useRouter();
  const act = async (body: Record<string, unknown>, confirmMsg?: string) => {
    if (confirmMsg && !window.confirm(confirmMsg)) return;
    try { await api("PATCH", `/api/admin/users?id=${id}`, body); router.refresh(); } catch (x) { alert((x as Error).message); }
  };
  return (
    <div className="flex flex-wrap gap-2">
      <button className="btn btn-ghost btn-sm" onClick={() => act({ status: status === "active" ? "blocked" : "active" }, status === "active" ? "Block this user and sign them out?" : undefined)}>{status === "active" ? "Block" : "Unblock"}</button>
      <button className="btn btn-ghost btn-sm" onClick={() => act({ role: role === "admin" ? "customer" : "admin" }, role === "admin" ? "Remove admin rights?" : "Give this user full CMS access?")}>{role === "admin" ? "Make customer" : "Make admin"}</button>
      {studioUsed && <button className="btn btn-ghost btn-sm" onClick={() => act({ resetStudio: true })}>Grant another video</button>}
    </div>
  );
}

const GROUPS: { title: string; fields: [string, string, ("text" | "textarea" | "image" | "pdf")?][] }[] = [
  { title: "Brand & hero", fields: [["brandName", "Brand name"], ["legalName", "Legal company name"], ["tradingSince", "Grain trade since (year)"], ["exportSince", "Export division since (year)"], ["heroLine1", "Hero headline, line 1"], ["heroLine2", "Hero headline, line 2"], ["heroIntro", "Hero introduction", "textarea"]] },
  { title: "Key facts (only real numbers)", fields: [["stat1Value", "Fact 1 value"], ["stat1Label", "Fact 1 label"], ["stat2Value", "Fact 2 value"], ["stat2Label", "Fact 2 label"], ["stat3Value", "Fact 3 value"], ["stat3Label", "Fact 3 label"]] },
  { title: "Contact", fields: [["contactName", "Contact person / desk"], ["phone", "Phone"], ["whatsapp", "WhatsApp (digits with country code)"], ["email", "Email"], ["hours", "Office hours"], ["address", "Office address", "textarea"], ["mapQuery", "Map search text (e.g. your office address; leave empty to show a photo instead)"]] },
  { title: "Leadership (Our Story page)", fields: [["founderName", "Founder name"], ["founderRole", "Founder title"], ["founderQuote", "Founder quote (one line)", "textarea"], ["founderBio", "Founder message", "textarea"], ["founderCredentials", "Founder highlights (one per line)", "textarea"], ["founderImage", "Founder photo", "image"], ["leader1Name", "Team member 1 name"], ["leader1Role", "Team member 1 role"], ["leader1Bio", "Team member 1 description", "textarea"], ["leader1Image", "Team member 1 photo", "image"], ["leader2Name", "Team member 2 name"], ["leader2Role", "Team member 2 role"], ["leader2Bio", "Team member 2 description", "textarea"], ["leader2Image", "Team member 2 photo", "image"], ["leader3Name", "Team member 3 name"], ["leader3Role", "Team member 3 role"], ["leader3Bio", "Team member 3 description", "textarea"], ["leader3Image", "Team member 3 photo", "image"]] },
  { title: "Story & media", fields: [ ["storyImage", "Our Story banner photo", "image"], ["operationImage", "Home 'Inside the operation' photo", "image"], ["whyImage", "Home 'Why choose us' photo", "image"], ["fieldImage", "Home 'Field to port' wide photo", "image"], ["sampleReportPdf", "Sample lab report", "pdf"]] },
  { title: "Quality process photos (one per step)", fields: [["processImage1", "1 · Sourcing", "image"], ["processImage2", "2 · Milling", "image"], ["processImage3", "3 · Sorting", "image"], ["processImage4", "4 · Lab testing", "image"], ["processImage5", "5 · Packing", "image"], ["processImage6", "6 · Inspection & loading", "image"]] },
  { title: "Private label pack photos (leave empty to show the bag render)", fields: [["packImageRetail", "Retail pouch", "image"], ["packImageBopp", "BOPP printed bag", "image"], ["packImageNonwoven", "Non-woven bag", "image"], ["packImagePP", "PP woven sack", "image"], ["packImageJute", "Jute sack", "image"]] },
];

export function SettingsForm({ initial }: { initial: Record<string, string> }) {
  const router = useRouter();
  const [s, setS] = useState(initial);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: string) => { setS((x) => ({ ...x, [k]: v })); setMsg(""); };
  const save = async () => {
    setBusy(true); setErr("");
    try { await api("PUT", "/api/admin/settings", s); setMsg("Saved. The live site has updated."); router.refresh(); }
    catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  };
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="h-md">Site settings</h1><button className="btn btn-sm" disabled={busy} onClick={save}>{busy ? "Saving…" : "Save & publish"}</button></div>
      {msg && <p className="ok">{msg}</p>}{err && <p className="err">{err}</p>}
      {GROUPS.map((g) => (
        <div key={g.title} className="card flex flex-col gap-4 p-6">
          <h2 className="text-[20px]">{g.title}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {g.fields.map(([k, label, type = "text"]) =>
              type === "image" || type === "pdf" ? (
                <FileField key={k} label={label} type={type} value={s[k] || null} onChange={(v) => set(k, v ?? "")} />
              ) : type === "textarea" ? (
                <label key={k} className="field md:col-span-2">{label}<textarea className="input" value={s[k] ?? ""} onChange={(e) => set(k, e.target.value)} /></label>
              ) : (
                <label key={k} className="field">{label}<input className="input" value={s[k] ?? ""} onChange={(e) => set(k, e.target.value)} /></label>
              ),
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
