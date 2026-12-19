import React from "react";
import type { ChecklistItem } from "../../lib/logic/checklist";

export default function SubmissionChecklist({ items }: { items: ChecklistItem[] }) {
  return (
    <ul className="space-y-1 text-sm">
      {items.map((c) => (
        <li key={c.id} className="flex items-start gap-2">
          <span aria-hidden="true" className="font-mono font-bold">
            {c.done ? "[✓]" : "[ ]"}
          </span>
          <span>
            {c.label}{" "}
            <span className="font-semibold">
              ({c.done ? "Complete" : "Incomplete"})
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
