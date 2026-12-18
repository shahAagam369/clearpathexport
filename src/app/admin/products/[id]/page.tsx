import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ProductEditor } from "@/components/admin/ProductEditor";
import { getCategories } from "@/lib/content";
import { getDb, schema } from "@/lib/db";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const p = getDb().select().from(schema.products).where(eq(schema.products.id, id)).get();
  if (!p) notFound();
  const cats = getCategories(true).map((c) => ({ id: c.id, name: c.name }));
  const parse = <T,>(s: string, d: T) => { try { return JSON.parse(s) as T; } catch { return d; } };
  return (
    <ProductEditor key={p.id} categories={cats} initial={{ ...p, specs: parse(p.specs, []), gallery: parse(p.gallery, []), featured: !!p.featured, status: p.status as "live" | "coming_soon" | "draft" }} />
  );
}
