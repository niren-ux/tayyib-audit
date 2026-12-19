import React from "react";
import type { Badge } from "@/lib/logic/badge";

const STYLES: Record<Badge, { label: string; cls: string }> = {
  COMPLIANT: { label: "COMPLIANT", cls: "bg-emerald-100 text-emerald-900 border-emerald-600" },
  SYUBHAH: { label: "SYUBHAH", cls: "bg-amber-100 text-amber-900 border-amber-600" },
  NON_COMPLIANT: { label: "NON-COMPLIANT", cls: "bg-red-100 text-red-900 border-red-600" },
};

export default function ComplianceBadge({ badge }: { badge: Badge }) {
  const s = STYLES[badge];
  return (
    <span
      role="status"
      aria-label={`Compliance status: ${s.label}`}
      data-testid="compliance-badge"
      className={`inline-block rounded-full border-2 px-5 py-1.5 text-base font-bold tracking-wide ${s.cls}`}
    >
      {s.label}
    </span>
  );
}
