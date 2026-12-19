export type Classification = "HALAL" | "SYUBHAH" | "HARAM";
export type Severity = "CRITICAL" | "WARNING" | "PASS";
export type HalalLogo = "JAKIM" | "FHCB" | "OTHER" | "NONE";
export type ResponseSource = "ai" | "fallback" | "preset";
export type AuditCategory = "FNB_PRODUCT" | "FOOD_PREMISE";

export interface IngredientFinding {
  name: string;
  eNumber?: string;
  classification: Classification;
  reasoning: string;
  halalLogo: HalalLogo;
}

export interface SupplierSuggestion {
  name: string;
  certification: string;
  note?: string;
}

export interface MasterItem {
  name: string;
  eNumber?: string;
  classification: Classification;
  status: string;
  supplier?: string;
}

export interface PremiseFinding {
  id: string;
  severity: Severity;
  clause: string;
  title: string;
  description: string;
}

export interface IngredientResponse {
  source: ResponseSource;
  findings: IngredientFinding[];
  /** Keyed by lower-case ingredient name. */
  suppliers: Record<string, SupplierSuggestion[]>;
  note?: string;
}

export interface PremiseResponse {
  source: ResponseSource;
  findings: PremiseFinding[];
  note?: string;
}

export interface AuditState {
  companyName: string;
  category: AuditCategory;
  ingredientAudit?: IngredientResponse;
  masterList: MasterItem[];
  premiseAudit?: PremiseResponse;
  fixedIds: string[];
}

export type AuditRequest = { imageDataUrl?: string; presetId?: string };
