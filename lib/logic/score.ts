import type { PremiseFinding, Severity } from "../types";

export const SEVERITY_WEIGHT: Record<Severity, number> = {
  CRITICAL: 3,
  WARNING: 2,
  PASS: 1,
};

export function readinessScore(
  findings: PremiseFinding[],
  fixed: ReadonlySet<string>,
): number {
  let total = 0;
  let resolved = 0;
  for (const f of findings) {
    const w = SEVERITY_WEIGHT[f.severity];
    total += w;
    if (f.severity === "PASS" || fixed.has(f.id)) resolved += w;
  }
  if (total === 0) return 0;
  return Math.round((100 * resolved) / total);
}
