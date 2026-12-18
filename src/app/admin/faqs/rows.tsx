"use client";
import { CrudManager } from "@/components/admin/ui";

export function FaqRows({ rows }: { rows: { id: number; question: string; answer: string; sort: number }[] }) {
  return (
    <CrudManager
      title="FAQs"
      endpoint="/api/admin/faqs"
      rows={rows}
      blank={{ question: "", answer: "", sort: rows.length + 1 }}
      fields={[
        { key: "question", label: "Question", type: "text" },
        { key: "sort", label: "Sort order", type: "number" },
        { key: "answer", label: "Answer", type: "textarea" },
      ]}
      display={(r) => <b>{String(r.question)}</b>}
    />
  );
}
