import Link from "next/link";
import { getCategories, getProducts } from "@/lib/content";
import { fileUrl } from "@/lib/uploads";

export default function Products() {
  const cats = new Map(getCategories(true).map((c) => [c.id, c.name]));
  const rows = getProducts({ includeDraft: true });
  const label = { live: "Live", coming_soon: "Coming soon", draft: "Draft" } as Record<string, string>;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="h-md">Products</h1><Link href="/admin/products/new" className="btn btn-sm">Add product</Link></div>
      <ul className="card divide-y divide-line">
        {rows.map((p) => (
          <li key={p.id}>
            <Link href={`/admin/products/${p.id}`} className="flex flex-wrap items-center gap-4 p-4 no-underline hover:bg-cream">
              <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-cream-2">
                {p.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={fileUrl(p.image)!} alt="" className="h-full w-full object-cover" />
                )}
              </span>
              <span className="min-w-0 flex-1"><b className="block">{p.name}</b><span className="text-[13.5px] text-mute">{cats.get(p.categoryId)} · {p.variant}{p.pdf ? " · PDF" : ""}</span></span>
              <span className="chip">{label[p.status]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
