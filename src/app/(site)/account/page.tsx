import Link from "next/link";
import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { AuthForms, LogoutButton } from "@/components/AuthForms";
import { getUser } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";

export const metadata: Metadata = {
  title: "Your Account — Log in or Sign up",
  description: "Log in to your Clearpath Export account to track quote requests and use the Brand Studio.",
  robots: { index: false, follow: false },
};

const safeNext = (n?: string) => (n && n.startsWith("/") && !n.startsWith("//") && n.length < 200 ? n : "/account");

export default async function Account({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const user = await getUser();
  if (!user)
    return (
      <section className="pb-28 pt-36">
        <div className="wrap"><AuthForms next={safeNext(sp.next)} error={sp.error} /></div>
      </section>
    );

  const db = getDb();
  const leads = db.select().from(schema.leads).where(eq(schema.leads.email, user.email)).orderBy(desc(schema.leads.createdAt)).limit(20).all();
  const jobs = db.select().from(schema.studioJobs).where(eq(schema.studioJobs.userId, user.id)).all();
  return (
    <section className="pb-28 pt-36">
      <div className="wrap flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Your account</p>
            <h1 className="h-lg mt-3">Hello, {user.name.split(" ")[0]}</h1>
            <p className="mt-2 text-mute">{user.email}{user.company ? ` · ${user.company}` : ""}</p>
          </div>
          <div className="flex gap-3">
            {user.role === "admin" && <Link href="/admin" className="btn">Open CMS</Link>}
            <LogoutButton />
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card p-7">
            <h2 className="text-[24px]">Quote requests</h2>
            {leads.length === 0 ? (
              <p className="mt-3 text-mute">No requests yet. <Link className="link-u font-semibold" href="/quote">Request a quote</Link></p>
            ) : (
              <ul className="mt-4 divide-y divide-line">
                {leads.map((l) => (
                  <li key={l.id} className="flex flex-wrap justify-between gap-2 py-3 text-[14.5px]">
                    <span><b>{l.product}</b> · {l.quantity} · {l.port}</span>
                    <span className="chip">{l.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="card p-7">
            <h2 className="text-[24px]">Brand Studio</h2>
            {jobs.length === 0 ? (
              <p className="mt-3 text-mute">You have one free AI brand video. <Link className="link-u font-semibold" href="/private-label#studio">Create it</Link></p>
            ) : (
              <ul className="mt-4 divide-y divide-line">
                {jobs.map((j) => (
                  <li key={j.id} className="flex flex-wrap justify-between gap-2 py-3 text-[14.5px]">
                    <span><b>{j.brand}</b> · {j.pack}</span>
                    {j.videoUrl ? <a className="link-u font-semibold" href={j.videoUrl} target="_blank" rel="noopener">Watch video</a> : <span className="chip">{j.status === "review" ? "Being prepared" : j.status}</span>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
