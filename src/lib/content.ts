import "server-only";
import { and, asc, eq, ne } from "drizzle-orm";
import { getDb, schema } from "./db";

export type Spec = { label: string; value: string };
export type Product = typeof schema.products.$inferSelect & { specsList: Spec[]; galleryList: string[]; categorySlug: string; categoryName: string };
export type Category = typeof schema.categories.$inferSelect;

export function getSettings(): Record<string, string> {
  const rows = getDb().select().from(schema.settings).all();
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

export function getCategories(includeHidden = false): Category[] {
  const db = getDb();
  const q = db.select().from(schema.categories);
  return (includeHidden ? q : q.where(ne(schema.categories.status, "hidden"))).orderBy(asc(schema.categories.sort)).all();
}

export function getCategory(slug: string) {
  return getDb().select().from(schema.categories).where(and(eq(schema.categories.slug, slug), ne(schema.categories.status, "hidden"))).get() ?? null;
}

function hydrate(p: typeof schema.products.$inferSelect, c: Category): Product {
  const parse = <T,>(s: string, d: T): T => {
    try {
      return JSON.parse(s) as T;
    } catch {
      return d;
    }
  };
  return { ...p, specsList: parse<Spec[]>(p.specs, []), galleryList: parse<string[]>(p.gallery, []), categorySlug: c.slug, categoryName: c.name };
}

export function getProducts(opts: { categoryId?: number; includeDraft?: boolean } = {}): Product[] {
  const db = getDb();
  const cats = new Map(getCategories(true).map((c) => [c.id, c]));
  let rows = db.select().from(schema.products).orderBy(asc(schema.products.sort)).all();
  if (opts.categoryId) rows = rows.filter((r) => r.categoryId === opts.categoryId);
  if (!opts.includeDraft) rows = rows.filter((r) => r.status !== "draft");
  return rows.filter((r) => cats.has(r.categoryId)).map((r) => hydrate(r, cats.get(r.categoryId)!));
}

export function getProduct(categorySlug: string, slug: string): Product | null {
  const c = getCategory(categorySlug);
  if (!c) return null;
  const p = getDb().select().from(schema.products).where(and(eq(schema.products.slug, slug), eq(schema.products.categoryId, c.id))).get();
  if (!p || p.status === "draft") return null;
  return hydrate(p, c);
}

export function getCertifications(all = false) {
  const q = getDb().select().from(schema.certifications);
  return (all ? q : q.where(eq(schema.certifications.visible, 1))).orderBy(asc(schema.certifications.sort)).all();
}

export function getFaqs() {
  return getDb().select().from(schema.faqs).orderBy(asc(schema.faqs.sort)).all();
}

export function getPaymentMethods(all = false) {
  const q = getDb().select().from(schema.paymentMethods);
  return (all ? q : q.where(eq(schema.paymentMethods.visible, 1))).orderBy(asc(schema.paymentMethods.sort)).all();
}
