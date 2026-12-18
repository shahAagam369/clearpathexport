import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { guard, idParam } from "@/lib/admin-api";
import { bad, json, readJson } from "@/lib/security";
import { categorySchema } from "@/lib/validators";
import { publishChange } from "@/lib/live";

export async function POST(req: NextRequest) {
  const g = await guard(req); if (g) return g;
  const p = categorySchema.safeParse(await readJson(req).catch(() => null));
  if (!p.success) return bad(p.error.issues[0]?.message ?? "Check the form");
  try {
    getDb().insert(schema.categories).values({ ...p.data, image: p.data.image ?? null }).run();
  } catch { return bad("That slug is already used"); }
  publishChange("categories");
  return json({ ok: true });
}

export async function PUT(req: NextRequest) {
  const g = await guard(req); if (g) return g;
  const id = idParam(req); if (!id) return bad("Missing id");
  const p = categorySchema.safeParse(await readJson(req).catch(() => null));
  if (!p.success) return bad(p.error.issues[0]?.message ?? "Check the form");
  try {
    getDb().update(schema.categories).set({ ...p.data, image: p.data.image ?? null }).where(eq(schema.categories.id, id)).run();
  } catch { return bad("That slug is already used"); }
  publishChange("categories");
  return json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const g = await guard(req); if (g) return g;
  const id = idParam(req); if (!id) return bad("Missing id");
  const db = getDb();
  const used = db.select({ id: schema.products.id }).from(schema.products).where(eq(schema.products.categoryId, id)).all();
  if (used.length) return bad(`Move or delete the ${used.length} product(s) in this category first`);
  db.delete(schema.categories).where(eq(schema.categories.id, id)).run();
  publishChange("categories");
  return json({ ok: true });
}
