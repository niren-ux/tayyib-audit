import React from "react";
import type { Classification, IngredientFinding } from "@/lib/types";

const PILL: Record<Classification, string> = {
  HALAL: "bg-emerald-100 text-emerald-900 border-emerald-600",
  SYUBHAH: "bg-amber-100 text-amber-900 border-amber-600",
  HARAM: "bg-red-100 text-red-900 border-red-600",
};

const LOGO_LABEL: Record<IngredientFinding["halalLogo"], string> = {
  JAKIM: "JAKIM halal logo",
  FHCB: "FHCB-recognised halal logo",
  OTHER: "Other halal logo",
  NONE: "No halal logo",
};

export default function IngredientTable({ findings }: { findings: IngredientFinding[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-700">
          <tr>
            <th scope="col" className="px-3 py-2 font-semibold">Ingredient</th>
            <th scope="col" className="px-3 py-2 font-semibold">E-number</th>
            <th scope="col" className="px-3 py-2 font-semibold">Classification</th>
            <th scope="col" className="px-3 py-2 font-semibold">JAKIM regulatory reasoning</th>
          </tr>
        </thead>
        <tbody>
          {findings.map((f, i) => (
            <tr key={`${f.name}-${i}`} className="border-t border-slate-200 align-top">
              <td className="px-3 py-2 font-medium text-slate-900">{f.name}</td>
              <td className="px-3 py-2 text-slate-700">{f.eNumber || "-"}</td>
              <td className="px-3 py-2">
                <span
                  className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold ${PILL[f.classification]}`}
                >
                  {f.classification}
                </span>
              </td>
              <td className="px-3 py-2 text-slate-700">
                <p>{f.reasoning}</p>
                <p className="mt-1 text-xs text-slate-500">Halal logo: {LOGO_LABEL[f.halalLogo]}</p>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
