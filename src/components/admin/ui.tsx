"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

export async function api(method: string, url: string, body?: unknown) {
  const r = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  const d = await r.json().catch(() => ({ ok: false, error: "Server error" }));
  if (!d.ok) throw new Error(d.error || "Request failed");
  return d;
}

export async function upload(file: File, type: "image" | "pdf") {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("type", type);
  const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const d = await r.json();
  if (!d.ok) throw new Error(d.error);
  return d.file as string;
}

export function FileField({ label, value, onChange, type }: { label: string; value: string | null | undefined; onChange: (v: string | null) => void; type: "image" | "pdf" }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="field">
      {label}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-navy/25 bg-white p-3">
        {value && type === "image" && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/api/files/${value}`} alt="" className="h-16 w-16 rounded-lg object-cover" />
        )}
        {value && type === "pdf" && <a className="link-u text-[13.5px]" href={`/api/files/${value}`} target="_blank" rel="noopener">View PDF</a>}
        <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => input.current?.click()}>{busy ? "Uploading…" : value ? "Replace" : `Upload ${type === "pdf" ? "PDF" : "image"}`}</button>
        {value && <button type="button" className="text-[13px] font-semibold text-[#b3261e]" onClick={() => onChange(null)}>Remove</button>}
        <input ref={input} type="file" className="hidden" accept={type === "pdf" ? "application/pdf" : "image/png,image/jpeg,image/webp"}
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            setBusy(true); setErr("");
            try { onChange(await upload(f, type)); } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
          }} />
      </div>
      {err && <span className="err">{err}</span>}
      <span className="text-[12px] font-normal text-mute">{type === "pdf" ? "PDF, max 20 MB" : "PNG, JPG or WEBP, max 8 MB"}</span>
    </div>
  );
}

export type FieldDef =
  | { key: string; label: string; type: "text" | "textarea" | "number" | "url" }
  | { key: string; label: string; type: "select"; options: [string, string][] }
  | { key: string; label: string; type: "checkbox" }
  | { key: string; label: string; type: "image" | "pdf" };

type Row = Record<string, unknown> & { id: number };

/** Generic list + editor used for categories, certifications and FAQs. */
export function CrudManager({ endpoint, rows, fields, title, display, blank }: { endpoint: string; rows: Row[]; fields: FieldDef[]; title: string; display: (r: Row) => React.ReactNode; blank: Record<string, unknown> }) {
  const router = useRouter();
  const [edit, setEdit] = useState<Record<string, unknown> | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: unknown) => setEdit((e) => ({ ...e!, [k]: v }));

  const save = async () => {
    setBusy(true); setErr("");
    try {
      const id = edit!.id as number | undefined;
      const body = Object.fromEntries(fields.map((f) => [f.key, f.type === "checkbox" ? !!edit![f.key] : edit![f.key] ?? (f.type === "image" || f.type === "pdf" ? null : "")]));
      await api(id ? "PUT" : "POST", id ? `${endpoint}?id=${id}` : endpoint, body);
      setEdit(null);
      router.refresh();
    } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  };
  const del = async (id: number) => {
    if (!window.confirm("Delete this item? This cannot be undone.")) return;
    try { await api("DELETE", `${endpoint}?id=${id}`); router.refresh(); } catch (x) { alert((x as Error).message); }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="h-md">{title}</h1>
        <button className="btn btn-sm" onClick={() => { setErr(""); setEdit({ ...blank }); }}>Add new</button>
      </div>
      {edit && (
        <div className="card flex flex-col gap-4 p-6">
          <div className="grid gap-4 md:grid-cols-2">
            {fields.map((f) => {
              const v = edit[f.key];
              if (f.type === "image" || f.type === "pdf") return <FileField key={f.key} label={f.label} type={f.type} value={v as string | null} onChange={(x) => set(f.key, x)} />;
              if (f.type === "checkbox") return (<label key={f.key} className="flex items-center gap-3 text-[14.5px] font-semibold"><input type="checkbox" className="h-5 w-5 accent-[#0E1E3A]" checked={!!v} onChange={(e) => set(f.key, e.target.checked)} />{f.label}</label>);
              if (f.type === "select") return (<label key={f.key} className="field">{f.label}<select className="input" value={String(v ?? "")} onChange={(e) => set(f.key, e.target.value)}>{f.options.map(([val, lab]) => <option key={val} value={val}>{lab}</option>)}</select></label>);
              if (f.type === "textarea") return (<label key={f.key} className="field md:col-span-2">{f.label}<textarea className="input" value={String(v ?? "")} onChange={(e) => set(f.key, e.target.value)} /></label>);
              return (<label key={f.key} className="field">{f.label}<input className="input" type={f.type === "number" ? "number" : f.type === "url" ? "url" : "text"} value={String(v ?? "")} onChange={(e) => set(f.key, e.target.value)} /></label>);
            })}
          </div>
          {err && <p className="err" role="alert">{err}</p>}
          <div className="flex gap-3"><button className="btn btn-sm" disabled={busy} onClick={save}>{busy ? "Saving…" : "Save & publish"}</button><button className="btn btn-ghost btn-sm" onClick={() => setEdit(null)}>Cancel</button></div>
        </div>
      )}
      <ul className="card divide-y divide-line">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0 flex-1">{display(r)}</div>
            <div className="flex gap-2">
              <button className="btn btn-ghost btn-sm" onClick={() => { setErr(""); setEdit({ ...r, visible: r.visible === undefined ? undefined : !!r.visible }); }}>Edit</button>
              <button className="btn btn-sm" style={{ background: "#b3261e" }} onClick={() => del(r.id)}>Delete</button>
            </div>
          </li>
        ))}
        {rows.length === 0 && <li className="p-6 text-mute">Nothing here yet.</li>}
      </ul>
    </div>
  );
}
