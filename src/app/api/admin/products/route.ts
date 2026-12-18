import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { guard, idParam } from "@/lib/admin-api";
import { bad, json, readJson } from "@/lib/security";
import { productSchema } from "@/lib/validators";
import { publishChange } from "@/lib/live";

function values(d: ReturnType<typeof productSchema.parse>) {
  return {
    ...d,
    specs: JSON.stringify(d.specs),
    gallery: JSON.stringify(d.gallery),
    image: d.image ?? null,
    pdf: d.pdf ?? null,
    featured: d.featured ? 1 : 0,
    updatedAt: Date.now(),
  };
}

export async function POST(req: NextRequest) {
  const g = await guard(req); if (g) return g;
  const p = productSchema.safeParse(await readJson(req, 200_000).catch(() => null));
  if (!p.success) return bad(p.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(" · "));
  try {
    const row = getDb().insert(schema.products).values(values(p.data)).returning().get();
    publishChange("products");
    return json({ ok: true, id: row.id });
  } catch {
    return bad("That URL slug is already used by another product");
  }
}

export async function PUT(req: NextRequest) {
  const g = await guard(req); if (g) return g;
  const id = idParam(req); if (!id) return bad("Missing id");
  const p = productSchema.safeParse(await readJson(req, 200_000).catch(() => null));
  if (!p.success) return bad(p.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(" · "));
  try {
    getDb().update(schema.products).set(values(p.data)).where(eq(schema.products.id, id)).run();
    publishChange("products");
    return json({ ok: true });
  } catch {
    return bad("That URL slug is already used by another product");
  }
}

export async function DELETE(req: NextRequest) {
  const g = await guard(req); if (g) return g;
  const id = idParam(req); if (!id) return bad("Missing id");
  getDb().delete(schema.products).where(eq(schema.products.id, id)).run();
  publishChange("products");
  return json({ ok: true });
}
