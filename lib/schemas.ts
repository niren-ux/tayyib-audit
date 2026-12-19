import { z } from "zod";
import type {
  AuditState,
  IngredientFinding,
  IngredientResponse,
  MasterItem,
  PremiseFinding,
  PremiseResponse,
  SupplierSuggestion,
} from "./types";

export const classificationSchema = z.enum(["HALAL", "SYUBHAH", "HARAM"]);
export const severitySchema = z.enum(["CRITICAL", "WARNING", "PASS"]);
export const halalLogoSchema = z.enum(["JAKIM", "FHCB", "OTHER", "NONE"]);
export const sourceSchema = z.enum(["ai", "fallback", "preset"]);

export const ingredientFindingSchema = z.object({
  name: z.string().min(1),
  eNumber: z.string().optional(),
  classification: classificationSchema,
  reasoning: z.string().default(""),
  halalLogo: halalLogoSchema.default("NONE"),
}) satisfies z.ZodType<IngredientFinding, unknown>;

export const supplierSuggestionSchema = z.object({
  name: z.string().min(1),
  certification: z.string().default(""),
  note: z.string().optional(),
}) satisfies z.ZodType<SupplierSuggestion, unknown>;

export const masterItemSchema = z.object({
  name: z.string().min(1),
  eNumber: z.string().optional(),
  classification: classificationSchema,
  status: z.string(),
  supplier: z.string().optional(),
}) satisfies z.ZodType<MasterItem, unknown>;

export const premiseFindingSchema = z.object({
  id: z.string().min(1),
  severity: severitySchema,
  clause: z.string().default(""),
  title: z.string().default(""),
  description: z.string().min(1),
}) satisfies z.ZodType<PremiseFinding, unknown>;

export const ingredientResponseSchema = z.object({
  source: sourceSchema,
  findings: z.array(ingredientFindingSchema),
  suppliers: z.record(z.string(), z.array(supplierSuggestionSchema)).default({}),
  note: z.string().optional(),
}) satisfies z.ZodType<IngredientResponse, unknown>;

export const premiseResponseSchema = z.object({
  source: sourceSchema,
  findings: z.array(premiseFindingSchema),
  note: z.string().optional(),
}) satisfies z.ZodType<PremiseResponse, unknown>;

export const auditStateSchema = z.object({
  companyName: z.string(),
  category: z.enum(["FNB_PRODUCT", "FOOD_PREMISE"]),
  ingredientAudit: ingredientResponseSchema.optional(),
  masterList: z.array(masterItemSchema),
  premiseAudit: premiseResponseSchema.optional(),
  fixedIds: z.array(z.string()),
}) satisfies z.ZodType<AuditState, unknown>;
