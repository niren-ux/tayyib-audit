import type { Classification, IngredientFinding } from "../types";

export type Badge = "COMPLIANT" | "SYUBHAH" | "NON_COMPLIANT";

export function worstClassification(
  findings: IngredientFinding[],
): Classification | "NONE" {
  if (findings.length === 0) return "NONE";
  if (findings.some((f) => f.classification === "HARAM")) return "HARAM";
  if (findings.some((f) => f.classification === "SYUBHAH")) return "SYUBHAH";
  return "HALAL";
}

export function badgeFor(findings: IngredientFinding[]): Badge {
  const worst = worstClassification(findings);
  if (worst === "HARAM") return "NON_COMPLIANT";
  if (worst === "SYUBHAH") return "SYUBHAH";
  return "COMPLIANT";
}
