import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { guard, idParam } from "@/lib/admin-api";
import { bad, json, readJson } from "@/lib/security";
import { certSchema } from "@/lib/validators";
import { publishChange } from "@/lib/live";

const vals = (d: ReturnType<typeof certSchema.parse>) => ({ ...d, logo: d.logo ?? null, pdf: d.pdf ?? null, visible: d.visible ? 1 : 0 });

export async function POST(req: NextRequest) {
  const g = await guard(req); if (g) return g;
  const p = certSchema.safeParse(await readJson(req).catch(() => null));
  if (!p.success) return bad(p.error.issues[0]?.message ?? "Check the form");
  getDb().insert(schema.certifications).values(vals(p.data)).run();
  publishChange("certifications");
  return json({ ok: true });
}
export async function PUT(req: NextRequest) {
  const g = await guard(req); if (g) return g;
  const id = idParam(req); if (!id) return bad("Missing id");
  const p = certSchema.safeParse(await readJson(req).catch(() => null));
  if (!p.success) return bad(p.error.issues[0]?.message ?? "Check the form");
  getDb().update(schema.certifications).set(vals(p.data)).where(eq(schema.certifications.id, id)).run();
  publishChange("certifications");
  return json({ ok: true });
}
export async function DELETE(req: NextRequest) {
  const g = await guard(req); if (g) return g;
  const id = idParam(req); if (!id) return bad("Missing id");
  getDb().delete(schema.certifications).where(eq(schema.certifications.id, id)).run();
  publishChange("certifications");
  return json({ ok: true });
}
