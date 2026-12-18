import Link from "next/link";
import { desc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";

export default function Dashboard() {
  const db = getDb();
  const products = db.select().from(schema.products).all();
  const users = db.select().from(schema.users).all();
  const leads = db.select().from(schema.leads).orderBy(desc(schema.leads.createdAt)).limit(6).all();
  const allLeads = db.select({ id: schema.leads.id, status: schema.leads.status }).from(schema.leads).all();
  const events = db.select().from(schema.authEvents).orderBy(desc(schema.authEvents.createdAt)).limit(8).all();
  const cards = [
    ["Live products", products.filter((p) => p.status === "live").length, "/admin/products"],
    ["Coming soon", products.filter((p) => p.status === "coming_soon").length, "/admin/products"],
    ["New quote requests", allLeads.filter((l) => l.status === "new").length, "/admin/leads"],
    ["Customer accounts", users.filter((u) => u.role === "customer").length, "/admin/customers"],
  ] as const;
  return (
    <div className="flex flex-col gap-8">
      <h1 className="h-md">Dashboard</h1>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {cards.map(([l, v, h]) => (
          <Link key={l} href={h} className="card p-6 no-underline transition-transform hover:-translate-y-1"><b className="block font-display text-[40px] leading-none">{v}</b><span className="text-[14px] text-mute">{l}</span></Link>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="card p-6">
          <div className="mb-3 flex justify-between"><h2 className="text-[20px]">Latest quote requests</h2><Link className="link-u text-[14px] font-semibold" href="/admin/leads">All</Link></div>
          <ul className="divide-y divide-line text-[14.5px]">
            {leads.map((l) => (<li key={l.id} className="flex flex-wrap justify-between gap-2 py-3"><span><b>{l.company}</b> · {l.country}</span><span className="text-mute">{l.product}</span></li>))}
            {leads.length === 0 && <li className="py-3 text-mute">No requests yet.</li>}
          </ul>
        </div>
        <div className="card p-6">
          <div className="mb-3 flex justify-between"><h2 className="text-[20px]">Recent sign-ups & logins</h2><Link className="link-u text-[14px] font-semibold" href="/admin/customers">All</Link></div>
          <ul className="divide-y divide-line text-[14.5px]">
            {events.map((e) => (<li key={e.id} className="flex flex-wrap justify-between gap-2 py-3"><span className="break-all">{e.email}</span><span className="chip">{e.type}</span></li>))}
          </ul>
        </div>
      </div>
      <div className="flex flex-wrap gap-3"><Link href="/admin/products/new" className="btn">Add a product</Link><Link href="/admin/settings" className="btn btn-ghost">Edit site settings</Link></div>
    </div>
  );
}
