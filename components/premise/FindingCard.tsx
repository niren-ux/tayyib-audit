import React from "react";
import type { PremiseFinding, Severity } from "@/lib/types";

const STYLES: Record<Severity, { card: string; badge: string }> = {
  CRITICAL: { card: "border-red-400 bg-white", badge: "bg-red-600 text-white" },
  WARNING: { card: "border-[#d97706] bg-white", badge: "bg-[#d97706] text-white" },
  PASS: { card: "border-emerald-500 bg-white", badge: "bg-emerald-600 text-white" },
};

export interface FindingCardProps {
  finding: PremiseFinding;
  fixed: boolean;
  onToggleFixed: (id: string) => void;
}

export default function FindingCard({ finding, fixed, onToggleFixed }: FindingCardProps) {
  const style = STYLES[finding.severity];
  const checkboxId = `fixed-${finding.id}`;
  const fixable = finding.severity !== "PASS";
  return (
    <li
      data-severity={finding.severity}
      data-fixed={fixed ? "true" : "false"}
      className={`rounded-lg border-l-8 border p-4 ${style.card} ${fixed ? "opacity-70" : ""}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded px-2 py-0.5 text-xs font-bold ${style.badge}`}>{finding.severity}</span>
        <span className="text-xs font-medium text-slate-600">{finding.clause}</span>
        {fixed ? (
          <span className="rounded border border-emerald-600 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800">
            ✓ Fixed
          </span>
        ) : null}
      </div>
      <h3 className={`mt-2 font-semibold text-slate-900 ${fixed ? "line-through" : ""}`}>{finding.title}</h3>
      <p className="mt-1 text-sm text-slate-700">{finding.description}</p>
      {fixable ? (
        <div className="mt-3 flex items-center gap-2">
          <input
            id={checkboxId}
            type="checkbox"
            checked={fixed}
            onChange={() => onToggleFixed(finding.id)}
            className="h-4 w-4 accent-emerald-700"
          />
          <label htmlFor={checkboxId} className="text-sm font-medium text-slate-800">
            Mark as Fixed
            <span className="sr-only">: {finding.title}</span>
          </label>
        </div>
      ) : null}
    </li>
  );
}
