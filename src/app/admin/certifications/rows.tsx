"use client";
import { CrudManager } from "@/components/admin/ui";

export function CertRows({ rows }: { rows: { id: number; name: string; number: string; visible: number }[] }) {
  return (
    <CrudManager
      title="Certifications & licences (footer logos)"
      endpoint="/api/admin/certifications"
      rows={rows}
      blank={{ name: "", number: "", logo: null, pdf: null, verifyUrl: "", visible: true, sort: rows.length + 1 }}
      fields={[
        { key: "name", label: "Name", type: "text" },
        { key: "number", label: "Number / licence ID", type: "text" },
        { key: "verifyUrl", label: "Verify link (https://…)", type: "url" },
        { key: "sort", label: "Sort order", type: "number" },
        { key: "logo", label: "Logo (shown in footer)", type: "image" },
        { key: "pdf", label: "Certificate PDF", type: "pdf" },
        { key: "visible", label: "Show on website (only if actually held)", type: "checkbox" },
      ]}
      display={(r) => (<><b>{String(r.name)}</b> <span className="text-[13.5px] text-mute">{String(r.number)} · {r.visible ? "visible" : "hidden"}</span></>)}
    />
  );
}
