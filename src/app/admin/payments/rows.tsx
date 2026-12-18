"use client";
import { CrudManager } from "@/components/admin/ui";

export function PaymentRows({ rows }: { rows: { id: number; name: string; kind: string; visible: number }[] }) {
  return (
    <CrudManager
      title="Payment methods (Contact page)"
      endpoint="/api/admin/payments"
      rows={rows}
      blank={{ name: "", kind: "bank", note: "", logo: null, visible: true, sort: rows.length + 1 }}
      fields={[
        { key: "name", label: "Name (e.g. Visa, Letter of Credit)", type: "text" },
        { key: "kind", label: "Group", type: "select", options: [["bank", "Trade & bank terms (LC, TT)"], ["card", "Cards & UPI"]] },
        { key: "note", label: "Short note", type: "text" },
        { key: "sort", label: "Sort order", type: "number" },
        { key: "logo", label: "Official logo (PNG/SVG-as-PNG from the brand's media kit)", type: "image" },
        { key: "visible", label: "Show on website (only if you actually accept it)", type: "checkbox" },
      ]}
      display={(r) => (<><b>{String(r.name)}</b> <span className="text-[13.5px] text-mute">{String(r.kind)} · {r.visible ? "visible" : "hidden"}</span></>)}
    />
  );
}
