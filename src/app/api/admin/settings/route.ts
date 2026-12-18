import { NextRequest } from "next/server";
import { getDb, schema } from "@/lib/db";
import { guard } from "@/lib/admin-api";
import { bad, json, readJson } from "@/lib/security";
import { settingsSchema } from "@/lib/validators";
import { publishChange } from "@/lib/live";
import { sql } from "drizzle-orm";

export async function PUT(req: NextRequest) {
  const g = await guard(req); if (g) return g;
  const p = settingsSchema.safeParse(await readJson(req).catch(() => null));
  if (!p.success) return bad("Invalid settings");
  const db = getDb();
  for (const [key, value] of Object.entries(p.data)) {
    db.insert(schema.settings).values({ key, value }).onConflictDoUpdate({ target: schema.settings.key, set: { value: sql`excluded.value` } }).run();
  }
  publishChange("settings");
  return json({ ok: true });
}
