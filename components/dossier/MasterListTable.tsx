import React from "react";
import type { MasterItem } from "../../lib/types";

export default function MasterListTable({ items }: { items: MasterItem[] }) {
  if (items.length === 0) {
    return (
      <p className="rounded-md border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700">
        The master list is empty. Please audit and add ingredients in Tab 1
        (Ingredient Auditor) first.
      </p>
    );
  }
  return (
    <table className="w-full border-collapse text-left text-sm">
      <thead>
        <tr className="bg-slate-100 text-slate-800">
          <th className="border border-slate-300 px-2 py-1">No.</th>
          <th className="border border-slate-300 px-2 py-1">Ingredient</th>
          <th className="border border-slate-300 px-2 py-1">E-number</th>
          <th className="border border-slate-300 px-2 py-1">Classification</th>
          <th className="border border-slate-300 px-2 py-1">
            Supplier / Certification status
          </th>
        </tr>
      </thead>
      <tbody>
        {items.map((m, i) => (
          <tr key={m.name.toLowerCase()}>
            <td className="border border-slate-300 px-2 py-1">{i + 1}</td>
            <td className="border border-slate-300 px-2 py-1">{m.name}</td>
            <td className="border border-slate-300 px-2 py-1">{m.eNumber || "-"}</td>
            <td className="border border-slate-300 px-2 py-1 font-semibold">
              {m.classification}
            </td>
            <td className="border border-slate-300 px-2 py-1">
              {m.supplier ? `${m.supplier} - ${m.status}` : m.status}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
