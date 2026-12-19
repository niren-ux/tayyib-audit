import { ingredientFindingSchema, premiseFindingSchema } from "../schemas";
import type { Classification, IngredientFinding, PremiseFinding, Severity } from "../types";

export function normalizeClassification(v: unknown): Classification {
  if (typeof v !== "string") return "SYUBHAH";
  const s = v.trim().toUpperCase();
  if (s === "HALAL" || s === "SYUBHAH" || s === "HARAM") return s;
  if (/HARAM|NON[\s_-]*COMPLIANT|NON[\s_-]*HALAL|NOT\s+(HALAL|COMPLIANT)/.test(s)) return "HARAM";
  if (/SYUBHAH|SYUBHA|SHUBHAH|DOUBT|MUSHBOOH|MASHBOOH|QUESTIONABLE/.test(s)) return "SYUBHAH";
  if (/HALAL|COMPLIANT|PERMISSIBLE/.test(s)) return "HALAL";
  return "SYUBHAH";
}

export function normalizeSeverity(v: unknown): Severity {
  if (typeof v !== "string") return "WARNING";
  const s = v.trim().toUpperCase();
  if (s === "CRITICAL" || s === "WARNING" || s === "PASS") return s;
  if (/CRITICAL|SEVERE|HIGH|FAIL|MAJOR/.test(s)) return "CRITICAL";
  if (/WARN|MEDIUM|MODERATE|MINOR/.test(s)) return "WARNING";
  if (/PASS|OK|COMPLIANT|CONFORM/.test(s)) return "PASS";
  return "WARNING";
}

function asArray(raw: unknown, keys: string[]): unknown[] | null {
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    for (const k of keys) if (Array.isArray(obj[k])) return obj[k] as unknown[];
  }
  return null;
}

function str(v: unknown): string | undefined {
  if (typeof v === "string") {
    const t = v.trim();
    return t ? t : undefined;
  }
  if (typeof v === "number") return String(v);
  return undefined;
}

function normalizeLogo(v: unknown): string {
  const s = typeof v === "string" ? v.trim().toUpperCase() : "";
  if (s.includes("JAKIM")) return "JAKIM";
  if (s.includes("FHCB")) return "FHCB";
  if (s === "" || s === "NONE" || s === "NO" || s === "N/A" || s === "NULL") return "NONE";
  return "OTHER";
}

export function parseIngredients(raw: unknown): IngredientFinding[] | null {
  const items = asArray(raw, ["findings", "ingredients", "items"]);
  if (!items) return null;
  const out: IngredientFinding[] = [];
  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    const name = str(o.name) ?? str(o.ingredient);
    if (!name) continue;
    const parsed = ingredientFindingSchema.safeParse({
      name,
      eNumber: str(o.eNumber) ?? str(o.e_number),
      classification: normalizeClassification(o.classification),
      reasoning: str(o.reasoning) ?? str(o.reason) ?? "",
      halalLogo: normalizeLogo(o.halalLogo ?? o.halal_logo),
    });
    if (parsed.success) out.push(parsed.data);
  }
  return out.length > 0 ? out : null;
}

export function parsePremise(raw: unknown): PremiseFinding[] | null {
  const items = asArray(raw, ["findings", "items", "issues"]);
  if (!items) return null;
  const out: PremiseFinding[] = [];
  const used = new Set<string>();
  let counter = 0;
  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    const description = str(o.description) ?? str(o.details);
    if (!description) continue;
    let id = str(o.id);
    if (!id || used.has(id)) {
      do {
        counter += 1;
        id = `finding-${counter}`;
      } while (used.has(id));
    }
    used.add(id);
    const parsed = premiseFindingSchema.safeParse({
      id,
      severity: normalizeSeverity(o.severity),
      clause: str(o.clause) ?? "General",
      title: str(o.title) ?? "",
      description,
    });
    if (parsed.success) out.push(parsed.data);
  }
  return out.length > 0 ? out : null;
}
