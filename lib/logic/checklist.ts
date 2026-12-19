import type { AuditState } from "../types";
import { readinessScore } from "./score";

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export function buildChecklist(state: AuditState): ChecklistItem[] {
  const fixed = new Set(state.fixedIds);
  const findings = state.premiseAudit?.findings ?? [];
  const noUnfixedCritical = !findings.some(
    (f) => f.severity === "CRITICAL" && !fixed.has(f.id),
  );
  const noHaram = !state.masterList.some((m) => m.classification === "HARAM");

  return [
    {
      id: "master-list",
      label: "Raw Material Master List populated",
      done: state.masterList.length > 0,
    },
    {
      id: "no-haram",
      label: "No unresolved HARAM ingredients in master list",
      done: noHaram,
    },
    {
      id: "premise-audit",
      label: "Premise audit completed",
      done: state.premiseAudit !== undefined,
    },
    {
      id: "no-critical",
      label: "No unfixed CRITICAL premise findings",
      done: noUnfixedCritical,
    },
    {
      id: "readiness",
      label: "Overall readiness: premise Readiness Score is 100%",
      done: findings.length > 0 && readinessScore(findings, fixed) === 100,
    },
  ];
}
