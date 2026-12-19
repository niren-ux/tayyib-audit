import type { PremiseFinding, Severity } from "../types";

export interface CorrectiveAction {
  id: string;
  severity: Exclude<Severity, "PASS">;
  clause: string;
  description: string;
  fixed: boolean;
}

export function correctiveActions(
  findings: PremiseFinding[],
  fixed: ReadonlySet<string>,
): CorrectiveAction[] {
  const out: CorrectiveAction[] = [];
  for (const f of findings) {
    if (f.severity === "PASS") continue;
    out.push({
      id: f.id,
      severity: f.severity,
      clause: f.clause,
      description: f.description,
      fixed: fixed.has(f.id),
    });
  }
  return out;
}
