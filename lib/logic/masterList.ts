import type { IngredientFinding, MasterItem } from "../types";
import { suppliersFor } from "./suppliers";

const key = (name: string) => name.trim().toLowerCase();

const STATUS: Record<MasterItem["classification"], string> = {
  HALAL: "Halal - no action required",
  SYUBHAH: "Syubhah - verify source or replace with certified supplier",
  HARAM: "Haram - must be replaced before certification",
};

export function toMasterItem(f: IngredientFinding): MasterItem {
  const item: MasterItem = {
    name: f.name.trim(),
    classification: f.classification,
    status: STATUS[f.classification],
  };
  if (f.eNumber) item.eNumber = f.eNumber;
  const supplier = suppliersFor(f)[0];
  if (supplier) item.supplier = supplier.name;
  return item;
}

/** Unique by case-insensitive trimmed name; incoming entries replace existing ones. Idempotent. */
export function mergeMasterList(
  existing: MasterItem[],
  incoming: IngredientFinding[],
): MasterItem[] {
  const map = new Map<string, MasterItem>();
  for (const item of existing) {
    const k = key(item.name);
    if (!map.has(k)) map.set(k, item);
  }
  for (const f of incoming) map.set(key(f.name), toMasterItem(f));
  return [...map.values()];
}
