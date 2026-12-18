import { desc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { LeadStatus } from "@/components/admin/Small";

export default function Leads() {
  const rows = getDb().select().from(schema.leads).orderBy(desc(schema.leads.createdAt)).all();
  return (
    <div className="flex flex-col gap-6">
      <h1 className="h-md">Quote requests</h1>
      <ul className="flex flex-col gap-4">
        {rows.map((l) => (
          <li key={l.id} className="card grid gap-3 p-5 md:grid-cols-[1.2fr_1fr_auto] md:items-center">
            <div><b className="block">{l.company} · {l.country}</b><span className="text-[14px] text-mute">{l.name} · <a className="link-u" href={`mailto:${l.email}`}>{l.email}</a> · <a className="link-u" href={`https://wa.me/${l.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener">{l.whatsapp}</a></span></div>
            <div className="text-[14px]"><b>{l.product}</b><br />{l.quantity} · {l.packing} · {l.port} ({l.incoterm}) · {l.shipment}{l.sample ? " · Sample" : ""}{l.message && <><br /><span className="text-mute">{l.message}</span></>}</div>
            <div className="flex flex-col items-start gap-2"><LeadStatus id={l.id} status={l.status} /><span className="text-[12px] text-mute">{new Date(l.createdAt).toLocaleString("en-IN")}</span></div>
          </li>
        ))}
        {rows.length === 0 && <li className="card p-6 text-mute">No quote requests yet.</li>}
      </ul>
    </div>
  );
}
