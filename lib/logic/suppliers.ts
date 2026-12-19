import {
  DEFAULT_SUPPLIERS,
  SUPPLIERS_BY_E_NUMBER,
  SUPPLIERS_BY_KEYWORD,
} from "../fixtures/suppliers";
import type { IngredientFinding, SupplierSuggestion } from "../types";

/** Returns [] for HALAL, otherwise at least one suggestion. */
export function suppliersFor(
  finding: Pick<IngredientFinding, "name" | "eNumber" | "classification">,
): SupplierSuggestion[] {
  if (finding.classification === "HALAL") return [];

  const code = finding.eNumber?.trim().toUpperCase().replace(/\s+/g, "");
  if (code && SUPPLIERS_BY_E_NUMBER[code]) return [...SUPPLIERS_BY_E_NUMBER[code]];

  const name = finding.name.toLowerCase();
  const nameCode = name.match(/\be\s?(\d{3,4}[a-z]?)\b/)?.[1];
  if (nameCode && SUPPLIERS_BY_E_NUMBER["E" + nameCode.toUpperCase()]) {
    return [...SUPPLIERS_BY_E_NUMBER["E" + nameCode.toUpperCase()]];
  }
  for (const [kw, list] of Object.entries(SUPPLIERS_BY_KEYWORD)) {
    if (name.includes(kw)) return [...list];
  }
  return [...DEFAULT_SUPPLIERS];
}
