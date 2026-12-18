import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/lib/db";
import { guard, idParam } from "@/lib/admin-api";
import { requireAdmin } from "@/lib/auth";
import { bad, json, readJson } from "@/lib/security";

const s = z.object({
  status: z.enum(["active", "blocked"]).optional(),
  role: z.enum(["customer", "admin"]).optional(),
  resetStudio: z.boolean().optional(),
});

export async function PATCH(req: NextRequest) {
  const g = await guard(req); if (g) return g;
  const me = await requireAdmin();
  const id = idParam(req); if (!id) return bad("Missing id");
  if (me && me.id === id) return bad("You cannot change your own account here");
  const p = s.safeParse(await readJson(req).catch(() => null));
  if (!p.success) return bad("Invalid change");
  const db = getDb();
  const set: Partial<typeof schema.users.$inferInsert> = {};
  if (p.data.status) set.status = p.data.status;
  if (p.data.role) set.role = p.data.role;
  if (p.data.resetStudio) set.studioUsed = 0;
  db.update(schema.users).set(set).where(eq(schema.users.id, id)).run();
  if (p.data.status === "blocked") db.delete(schema.sessions).where(eq(schema.sessions.userId, id)).run();
  return json({ ok: true });
}
