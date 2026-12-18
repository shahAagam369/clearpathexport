"use client";
import { CrudManager } from "@/components/admin/ui";

export function CategoryRow({ rows }: { rows: { id: number; name: string; slug: string; status: string }[] }) {
  return (
    <CrudManager
      title="Categories"
      endpoint="/api/admin/categories"
      rows={rows}
      blank={{ slug: "", name: "", tagline: "", description: "", image: null, status: "coming_soon", sort: rows.length + 1 }}
      fields={[
        { key: "name", label: "Name", type: "text" },
        { key: "slug", label: "URL slug (e.g. spices)", type: "text" },
        { key: "status", label: "Status", type: "select", options: [["live", "Live"], ["coming_soon", "Coming soon"], ["hidden", "Hidden"]] },
        { key: "sort", label: "Sort order", type: "number" },
        { key: "tagline", label: "Tagline", type: "text" },
        { key: "image", label: "Category image", type: "image" },
        { key: "description", label: "Description", type: "textarea" },
      ]}
      display={(r) => (<><b>{String(r.name)}</b> <span className="text-[13.5px] text-mute">/{String(r.slug)} · {String(r.status).replace("_", " ")}</span></>)}
    />
  );
}
