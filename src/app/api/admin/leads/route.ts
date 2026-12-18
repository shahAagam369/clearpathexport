import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/lib/db";
import { guard, idParam } from "@/lib/admin-api";
import { bad, json, readJson } from "@/lib/security";

const s = z.object({ status: z.enum(["new", "contacted", "quoted", "won", "lost"]) });

export async function PATCH(req: NextRequest) {
  const g = await guard(req); if (g) return g;
  const id = idParam(req); if (!id) return bad("Missing id");
  const p = s.safeParse(await readJson(req).catch(() => null));
  if (!p.success) return bad("Invalid status");
  getDb().update(schema.leads).set({ status: p.data.status }).where(eq(schema.leads.id, id)).run();
  return json({ ok: true });
}
export async function DELETE(req: NextRequest) {
  const g = await guard(req); if (g) return g;
  const id = idParam(req); if (!id) return bad("Missing id");
  getDb().delete(schema.leads).where(eq(schema.leads.id, id)).run();
  return json({ ok: true });
}
