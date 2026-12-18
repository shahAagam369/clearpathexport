import { desc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { UserActions } from "@/components/admin/Small";

export default function Customers() {
  const db = getDb();
  const users = db.select().from(schema.users).orderBy(desc(schema.users.createdAt)).all();
  const events = db.select().from(schema.authEvents).orderBy(desc(schema.authEvents.createdAt)).limit(60).all();
  const d = (t?: number | null) => (t ? new Date(t).toLocaleString("en-IN") : "—");
  return (
    <div className="flex flex-col gap-8">
      <h1 className="h-md">Customers & logins</h1>
      <ul className="flex flex-col gap-3">
        {users.map((u) => (
          <li key={u.id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="min-w-0">
              <b className="block">{u.name} {u.role === "admin" && <span className="chip ml-1">admin</span>} {u.status === "blocked" && <span className="chip ml-1" style={{ color: "#b3261e" }}>blocked</span>}</b>
              <span className="break-all text-[14px] text-mute">{u.email}{u.company ? ` · ${u.company}` : ""}{u.country ? ` · ${u.country}` : ""} · {u.googleId ? "Google" : "Email"}</span>
              <span className="block text-[12.5px] text-mute">Joined {d(u.createdAt)} · Last login {d(u.lastLoginAt)}</span>
            </div>
            <UserActions id={u.id} status={u.status} role={u.role} studioUsed={!!u.studioUsed} />
          </li>
        ))}
      </ul>
      <div className="card p-6">
        <h2 className="mb-3 text-[20px]">Login activity</h2>
        <ul className="divide-y divide-line text-[14px]">
          {events.map((e) => (
            <li key={e.id} className="flex flex-wrap justify-between gap-2 py-2.5"><span className="break-all">{e.email}</span><span><span className="chip mr-2" style={e.type === "failed" || e.type === "locked" ? { color: "#b3261e" } : {}}>{e.type}</span><span className="text-mute">{d(e.createdAt)} · {e.ip}</span></span></li>
          ))}
        </ul>
      </div>
    </div>
  );
}
