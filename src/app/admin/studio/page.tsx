import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { fileUrl } from "@/lib/uploads";

export default function Studio() {
  const db = getDb();
  const jobs = db.select({ j: schema.studioJobs, u: schema.users }).from(schema.studioJobs).leftJoin(schema.users, eq(schema.users.id, schema.studioJobs.userId)).orderBy(desc(schema.studioJobs.createdAt)).all();
  return (
    <div className="flex flex-col gap-6">
      <h1 className="h-md">Brand Studio requests</h1>
      <p className="text-mute">Each customer gets one AI video. Without a video API configured, jobs arrive here as “review” for your team to prepare and email.</p>
      <ul className="flex flex-col gap-3">
        {jobs.map(({ j, u }) => (
          <li key={j.id} className="card flex flex-wrap items-center gap-4 p-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={fileUrl(j.logo)!} alt="" className="h-16 w-16 rounded-xl bg-cream object-contain" />
            <div className="min-w-0 flex-1"><b className="block">{j.brand} · {j.pack}</b><span className="text-[14px] text-mute">{j.description}</span><span className="block break-all text-[13px] text-mute">{u?.name} · {u?.email} · {new Date(j.createdAt).toLocaleString("en-IN")}</span></div>
            <span className="chip">{j.status}</span>
          </li>
        ))}
        {jobs.length === 0 && <li className="card p-6 text-mute">No requests yet.</li>}
      </ul>
    </div>
  );
}
