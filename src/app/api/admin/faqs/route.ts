import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { guard, idParam } from "@/lib/admin-api";
import { bad, json, readJson } from "@/lib/security";
import { faqSchema } from "@/lib/validators";
import { publishChange } from "@/lib/live";

export async function POST(req: NextRequest) {
  const g = await guard(req); if (g) return g;
  const p = faqSchema.safeParse(await readJson(req).catch(() => null));
  if (!p.success) return bad(p.error.issues[0]?.message ?? "Check the form");
  getDb().insert(schema.faqs).values(p.data).run();
  publishChange("faqs");
  return json({ ok: true });
}
export async function PUT(req: NextRequest) {
  const g = await guard(req); if (g) return g;
  const id = idParam(req); if (!id) return bad("Missing id");
  const p = faqSchema.safeParse(await readJson(req).catch(() => null));
  if (!p.success) return bad(p.error.issues[0]?.message ?? "Check the form");
  getDb().update(schema.faqs).set(p.data).where(eq(schema.faqs.id, id)).run();
  publishChange("faqs");
  return json({ ok: true });
}
export async function DELETE(req: NextRequest) {
  const g = await guard(req); if (g) return g;
  const id = idParam(req); if (!id) return bad("Missing id");
  getDb().delete(schema.faqs).where(eq(schema.faqs.id, id)).run();
  publishChange("faqs");
  return json({ ok: true });
}
