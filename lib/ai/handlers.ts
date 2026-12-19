import { createClient, getConfig } from "./client";
import {
  INGREDIENT_SYSTEM_PROMPT,
  INGREDIENT_USER_TEXT,
  PREMISE_SYSTEM_PROMPT,
  PREMISE_USER_TEXT,
} from "./prompts";
import { runVision, type VisionClient } from "./run-vision";
import {
  genericIngredientFallback,
  getIngredientPreset,
} from "../fixtures/ingredients";
import { genericPremiseFallback, getPremisePreset } from "../fixtures/premise";
import { parseIngredients, parsePremise } from "../logic/normalize";
import { suppliersFor } from "../logic/suppliers";
import type {
  IngredientFinding,
  IngredientResponse,
  PremiseFinding,
  PremiseResponse,
  SupplierSuggestion,
} from "../types";

export const MAX_BODY_BYTES = 8 * 1024 * 1024;
const DATA_URL_RE = /^data:image\/(png|jpeg|webp);base64,/;
const GENERIC_ERROR = "Audit failed. Please try again.";

export interface HandlerDeps {
  /** Injected model client (tests). */
  client?: VisionClient;
  /** Injected environment (defaults to process.env). */
  env?: Record<string, string | undefined>;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function buildSuppliers(findings: IngredientFinding[]): Record<string, SupplierSuggestion[]> {
  const out: Record<string, SupplierSuggestion[]> = {};
  for (const f of findings) out[f.name.toLowerCase()] = suppliersFor(f);
  return out;
}

type Parsed =
  | { ok: true; imageDataUrl?: string; presetId?: string }
  | { ok: false; response: Response };

async function readRequest(req: Request): Promise<Parsed> {
  const declared = Number(req.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) {
    return { ok: false, response: json({ error: "Request body too large (max 8 MB)." }, 413) };
  }
  let text: string;
  try {
    text = await req.text();
  } catch {
    return { ok: false, response: json({ error: "Invalid request body." }, 400) };
  }
  if (text.length > MAX_BODY_BYTES) {
    return { ok: false, response: json({ error: "Request body too large (max 8 MB)." }, 413) };
  }
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return { ok: false, response: json({ error: "Invalid JSON body." }, 400) };
  }
  const obj = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const imageDataUrl = typeof obj.imageDataUrl === "string" && obj.imageDataUrl ? obj.imageDataUrl : undefined;
  const presetId = typeof obj.presetId === "string" && obj.presetId ? obj.presetId : undefined;
  if (!imageDataUrl && !presetId) {
    return { ok: false, response: json({ error: "Provide an imageDataUrl or a presetId." }, 400) };
  }
  return { ok: true, imageDataUrl, presetId };
}

function resolveClient(deps: HandlerDeps): VisionClient | undefined {
  if (deps.client) return deps.client;
  if (deps.env) {
    const cfg = getConfig(deps.env);
    return cfg.apiKey ? (createClient(cfg) as unknown as VisionClient) : undefined;
  }
  return undefined;
}

export async function handleIngredientAudit(
  req: Request,
  deps: HandlerDeps = {},
): Promise<Response> {
  try {
    const parsed = await readRequest(req);
    if (!parsed.ok) return parsed.response;
    const { imageDataUrl, presetId } = parsed;

    if (presetId) {
      const preset = getIngredientPreset(presetId);
      if (!preset) return json({ error: "Unknown presetId." }, 400);
      return json(preset);
    }
    if (!imageDataUrl || !DATA_URL_RE.test(imageDataUrl)) {
      return json({ error: "imageDataUrl must be a PNG, JPEG or WebP base64 data URL." }, 400);
    }

    const fallback = genericIngredientFallback();
    if (deps.env && !deps.client && !getConfig(deps.env).apiKey) return json(fallback);

    const { data, source } = await runVision<IngredientFinding[]>({
      systemPrompt: INGREDIENT_SYSTEM_PROMPT,
      userText: INGREDIENT_USER_TEXT,
      imageDataUrl,
      parse: parseIngredients,
      fallback: () => fallback.findings,
      client: resolveClient(deps),
      model: deps.env ? getConfig(deps.env).model : undefined,
    });
    if (source === "fallback") return json(fallback);
    const res: IngredientResponse = { source: "ai", findings: data, suppliers: buildSuppliers(data) };
    return json(res);
  } catch (err) {
    return safeFallback(err, () => json(genericIngredientFallback()));
  }
}

export async function handlePremiseAudit(
  req: Request,
  deps: HandlerDeps = {},
): Promise<Response> {
  try {
    const parsed = await readRequest(req);
    if (!parsed.ok) return parsed.response;
    const { imageDataUrl, presetId } = parsed;

    if (presetId) {
      const preset = getPremisePreset(presetId);
      if (!preset) return json({ error: "Unknown presetId." }, 400);
      return json(preset);
    }
    if (!imageDataUrl || !DATA_URL_RE.test(imageDataUrl)) {
      return json({ error: "imageDataUrl must be a PNG, JPEG or WebP base64 data URL." }, 400);
    }

    const fallback = genericPremiseFallback();
    if (deps.env && !deps.client && !getConfig(deps.env).apiKey) return json(fallback);

    const { data, source } = await runVision<PremiseFinding[]>({
      systemPrompt: PREMISE_SYSTEM_PROMPT,
      userText: PREMISE_USER_TEXT,
      imageDataUrl,
      parse: parsePremise,
      fallback: () => fallback.findings,
      client: resolveClient(deps),
      model: deps.env ? getConfig(deps.env).model : undefined,
    });
    if (source === "fallback") return json(fallback);
    const res: PremiseResponse = { source: "ai", findings: data };
    return json(res);
  } catch (err) {
    return safeFallback(err, () => json(genericPremiseFallback()));
  }
}

function safeFallback(err: unknown, make: () => Response): Response {
  const e = err as { name?: unknown } | null;
  console.error("audit handler failed:", typeof e?.name === "string" ? e.name : "UnknownError");
  try {
    return make();
  } catch {
    return json({ error: GENERIC_ERROR }, 500);
  }
}
