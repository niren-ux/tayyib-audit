import React from "react";
import type { SupplierSuggestion } from "@/lib/types";
import { SUPPLIER_DISCLAIMER } from "@/lib/fixtures/suppliers";

export interface SupplierGroup {
  ingredient: string;
  suppliers: SupplierSuggestion[];
}

export default function SupplierList({ groups }: { groups: SupplierGroup[] }) {
  if (groups.length === 0) return null;
  return (
    <section aria-labelledby="supplier-heading" className="space-y-3 rounded-lg border border-slate-300 bg-white p-4">
      <h3 id="supplier-heading" className="text-base font-semibold text-[#065f46]">
        Suggested halal-certified suppliers
      </h3>
      <p className="text-xs text-slate-600">{SUPPLIER_DISCLAIMER}</p>
      <ul className="space-y-3">
        {groups.map((g) => (
          <li key={g.ingredient}>
            <p className="text-sm font-semibold text-slate-900">For {g.ingredient}</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-700">
              {g.suppliers.map((s) => (
                <li key={s.name}>
                  <span className="font-medium">{s.name}</span>
                  {" - "}
                  {s.certification}
                  {s.note ? <span className="text-slate-500">. {s.note}</span> : null}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
