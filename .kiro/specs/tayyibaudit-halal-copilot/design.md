# Design Document

## Overview

TayyibAudit is a Next.js (App Router, TypeScript, Tailwind CSS) single-page dashboard. The browser holds all audit state. Two server route handlers call a Nebius Token Factory vision model through the official `openai` package and return validated JSON. When the model is unavailable, the routes return deterministic demo data, so the demo never crashes.

Key decisions:

- **Pure logic in `lib/`.** Scoring, badge derivation, normalization, master-list merge, and checklist logic are pure functions. They carry the property-based tests.
- **One shared AI wrapper.** `lib/ai/client.ts` builds the OpenAI client and `lib/ai/run-vision.ts` handles call, JSON parse, zod validation, and fallback. Both routes reuse it.
- **Fallback is a normal response.** Fallback returns HTTP 200 with `source: "fallback"`. The UI shows a demo-data notice.
- **Demo presets are bundled images plus fixed results.** Preset images live in `public/samples/`. A preset request sends a `presetId` only, so no model call or large upload is needed.
- **Base URL default differs from the brief.** The brief gave `https://nebius.com`, which is the marketing site. The documented Token Factory endpoint is `https://api.tokenfactory.nebius.com/v1/` ([Nebius docs](https://docs.tokenfactory.nebius.com/quickstart)). The design uses that default, still overridable by `NEBIUS_BASE_URL`.
- **State** lives in one React context (`AuditProvider`) backed by `useReducer`. State is not persisted across reloads.
- **Printing** uses a Tailwind `print:` variant plus a small `@media print` block in `globals.css`. No PDF library is needed.
- **Test stack:** Vitest, React Testing Library, and fast-check.

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI[Dashboard UI: Header, Tabs, Export Bar]
    CTX[AuditProvider reducer]
    LIB[lib: scoring, badge, merge, checklist, validateFile]
    UI --> CTX
    CTX --> LIB
  end
  UI -- POST image or presetId --> R1[/api/audit-ingredients/]
  UI -- POST image or presetId --> R2[/api/audit-premise/]
  subgraph Server
    R1 --> RV[runVision]
    R2 --> RV
    RV --> AIC[OpenAI client -> Nebius]
    RV --> ZOD[zod parse and normalize]
    RV --> FB[Fallback fixtures]
  end
```

Request flow in a route handler:

1. Reject bodies over 8 MB with 413. Parse JSON. Return 400 if neither `imageDataUrl` nor `presetId` exists.
2. If `presetId` is present, return the fixture with `source: "fallback"`.
3. If `NEBIUS_API_KEY` is missing, return the generic fixture.
4. Otherwise call the model with a 25 s timeout. Parse and validate the output. On any thrown error or invalid output, return the generic fixture.

Preset results are labeled as demo data in the response (`source: "preset"`). The UI shows the demo notice for both `preset` and `fallback`.

## Components and Interfaces

### Directory layout

```
app/
  layout.tsx, page.tsx, globals.css
  api/audit-ingredients/route.ts
  api/audit-premise/route.ts
components/
  Header.tsx, Tabs.tsx, ExportBar.tsx, DemoNotice.tsx, Disclaimer.tsx
  ImageDropzone.tsx
  ingredients/IngredientAuditor.tsx, ComplianceBadge.tsx, IngredientTable.tsx, SupplierList.tsx
  premise/PremiseInspector.tsx, ScoreGauge.tsx, FindingCard.tsx
  dossier/Dossier.tsx, MasterListTable.tsx, CorrectiveActionLog.tsx, SubmissionChecklist.tsx
lib/
  types.ts, schemas.ts
  ai/client.ts, ai/prompts.ts, ai/run-vision.ts
  fixtures/ingredients.ts, fixtures/premise.ts, fixtures/suppliers.ts
  logic/validateFile.ts, badge.ts, score.ts, masterList.ts, checklist.ts, normalize.ts
  state/AuditProvider.tsx
public/samples/ (four preset images)
```

### Server interfaces

```ts
// POST /api/audit-ingredients  and  POST /api/audit-premise
type AuditRequest = { imageDataUrl?: string; presetId?: string };

type IngredientResponse = {
  source: "ai" | "fallback" | "preset";
  findings: IngredientFinding[];
  suppliers: Record<string, SupplierSuggestion[]>; // keyed by lower-case ingredient name
  note?: string;
};

type PremiseResponse = {
  source: "ai" | "fallback" | "preset";
  findings: PremiseFinding[];
  note?: string;
};
```

`lib/ai/client.ts`:

```ts
export const getConfig = (env = process.env) => ({
  baseURL: env.NEBIUS_BASE_URL || "https://api.tokenfactory.nebius.com/v1/",
  apiKey: env.NEBIUS_API_KEY,
  model: env.NEBIUS_VISION_MODEL || "Qwen/Qwen2.5-VL-72B-Instruct",
});
export const createClient = (cfg) => new OpenAI({ baseURL: cfg.baseURL, apiKey: cfg.apiKey, timeout: 25_000, maxRetries: 0 });
```

`lib/ai/run-vision.ts`:

```ts
export async function runVision<T>(opts: {
  systemPrompt: string; userText: string; imageDataUrl: string;
  parse: (raw: unknown) => T | null;   // zod parse plus normalization; null when invalid
  fallback: () => T;
}): Promise<{ data: T; source: "ai" | "fallback" }>;
```

It sends a chat completion with `response_format: { type: "json_object" }`, a system message, and a user message holding text and an `image_url` part. It strips Markdown code fences before `JSON.parse`. It never throws. Any error leads to `fallback()`.

### Prompts (`lib/ai/prompts.ts`)

- **Ingredient prompt:** states the role (JAKIM MS 1500:2019 halal reviewer), requires extraction of every ingredient, E-number, and halal logo; defines the three Classification values; lists E120, E441, E471, E472, E920, E322, E422, gelatin, alcohol/ethanol limits, and FHCB recognition as mandatory checks; requires reasoning per item and a strict JSON schema.
- **Premise prompt:** lists the four inspection rules (15 cm clearance from floor and walls, chemical segregation, worker hygiene and no personal food/pets/non-halal items, covered labeled containers), requires a clause reference per finding, and a strict JSON schema.

### Pure logic interfaces

```ts
validateFile(file: {type: string; size: number}): {ok: true} | {ok: false; error: string}
worstClassification(findings: IngredientFinding[]): Classification | "NONE"
badgeFor(findings): "COMPLIANT" | "SYUBHAH" | "NON_COMPLIANT"
normalizeClassification(v: unknown): Classification   // unknown -> "SYUBHAH"
normalizeSeverity(v: unknown): Severity               // unknown -> "WARNING"
readinessScore(findings: PremiseFinding[], fixed: ReadonlySet<string>): number
mergeMasterList(existing: MasterItem[], incoming: IngredientFinding[]): MasterItem[]
correctiveActions(findings, fixed): CorrectiveAction[]
buildChecklist(state): ChecklistItem[]
suppliersFor(finding): SupplierSuggestion[]            // at least one for any flagged item
```

### UI behavior

- `Header`: logo, subtitle, Company Name input (default "Dapur Warisan Enterprise"), category `select`.
- `Tabs`: WAI-ARIA tablist with arrow-key navigation. Tab panels stay mounted but hidden so state is retained.
- `ImageDropzone`: used by both audit tabs. Runs `validateFile`, shows a preview with `alt` text, and supports drag-and-drop and keyboard activation.
- `ExportBar`: `position: sticky; bottom: 0`, holds "Print / Save Official PDF" which calls `window.print()`.
- `Disclaimer`: visible in the footer and the dossier.
- Print: `@media print` hides header controls, tabs, and export bar. Only the Dossier content prints, with page-break rules for each table.

## Data Models

```ts
type Classification = "HALAL" | "SYUBHAH" | "HARAM";
type Severity = "CRITICAL" | "WARNING" | "PASS";

interface IngredientFinding {
  name: string; eNumber?: string; classification: Classification;
  reasoning: string; halalLogo: "JAKIM" | "FHCB" | "OTHER" | "NONE";
}
interface SupplierSuggestion { name: string; certification: string; note?: string }
interface MasterItem { name: string; eNumber?: string; classification: Classification; status: string; supplier?: string }
interface PremiseFinding { id: string; severity: Severity; clause: string; title: string; description: string }

interface AuditState {
  companyName: string; category: "FNB_PRODUCT" | "FOOD_PREMISE";
  ingredientAudit?: IngredientResponse; masterList: MasterItem[];
  premiseAudit?: PremiseResponse; fixedIds: string[];
}
```

Score formula: `weight = {CRITICAL: 3, WARNING: 2, PASS: 1}`. `score = round(100 * sum(weight of findings that are PASS or fixed) / sum(weight of all findings))`. An empty list yields 0.

Matching zod schemas in `lib/schemas.ts` validate model output. Missing optional fields get defaults. Findings without a name or description are dropped. A response with zero valid findings counts as invalid.

## Error Handling

| Condition | Behavior |
|---|---|
| Wrong file type or file over 5 MB | Client-side error message, no request sent |
| Body over 8 MB | 413 JSON error |
| No image and no `presetId` | 400 JSON error |
| `NEBIUS_API_KEY` missing | 200, generic fixture, `source: "fallback"` |
| Rate limit, timeout, network, 5xx, or invalid model JSON | 200, generic fixture, `source: "fallback"` |
| Unexpected exception in route | 200 with fallback, or 500 `{ error }` if fallback construction fails. Message is generic. |
| Client `fetch` failure | Inline error with a retry button, and a button to use a demo preset |

Logs use `console.error` with the error name and status only. They never include the API key or image data.

## Testing Strategy

- **Property-based tests:** fast-check, at least 100 runs each. Each test carries the tag comment `Feature: tayyibaudit-halal-copilot, Property N: <text>`.
- **Example tests (Vitest + RTL):** Header defaults, tab switching and state retention, preset buttons, loading state, table columns, severity cards, checkbox toggle without fetch (fetch mock), print button calls `window.print`, demo notice, disclaimer, ARIA roles, preset fixtures (Requirement 9), prompt contents (Requirements 3.1 to 3.3, 5.4), config defaults (Requirement 8.1 to 8.3).
- **Route tests:** call route handlers directly with a mocked `openai` module. Cover missing key, 400, 413, preset results, and generic fallback for uploads.
- **Smoke checks:** build passes, `NEBIUS_API_KEY` string does not appear in the client bundle, and print CSS is present (checked manually in print preview, since CSS layout is not property-testable).
- Visual styling (colors, sticky bar) is verified by manual review.

## Correctness Properties

A property is a statement that must hold for all valid inputs. Each property below maps to one fast-check test.

### Property 1: File validation accepts exactly the allowed files

*For any* file descriptor with a MIME type and a size, `validateFile` returns ok if and only if the type is one of `image/png`, `image/jpeg`, `image/webp` and the size is at most 5 MB. Otherwise it returns an error message.

**Validates: Requirements 2.4, 2.5, 5.1**

### Property 2: Ingredient normalization yields schema-valid output

*For any* parsed model output with arbitrary Classification strings, `parseIngredients` returns findings whose Classification is always HALAL, SYUBHAH, or HARAM, where any value outside that set becomes SYUBHAH, and every finding has a reasoning string.

**Validates: Requirements 3.4, 3.6**

### Property 3: Invalid model output triggers fallback

*For any* model output string that is not valid JSON or does not match the schema, `runVision` returns the fallback data with source `fallback`, for both the ingredient and premise parsers.

**Validates: Requirements 3.5, 5.6**

### Property 4: Compliance badge is the worst classification

*For any* list of Ingredient Findings, `badgeFor` returns NON_COMPLIANT if any finding is HARAM, otherwise SYUBHAH if any is SYUBHAH, otherwise COMPLIANT. A list with no Flagged Items yields COMPLIANT.

**Validates: Requirements 4.1, 4.6**

### Property 5: Every flagged item has a supplier suggestion

*For any* Ingredient Finding with Classification SYUBHAH or HARAM, `suppliersFor` returns at least one Supplier Suggestion.

**Validates: Requirements 4.3**

### Property 6: Master list merge is unique and idempotent

*For any* existing master list and incoming findings, `mergeMasterList` returns a list with unique case-insensitive names that contains every incoming name, and merging the same findings a second time leaves the list unchanged.

**Validates: Requirements 4.4, 4.5**

### Property 7: Premise normalization yields schema-valid output

*For any* parsed model output with arbitrary severity strings, `parsePremise` returns findings whose severity is always CRITICAL, WARNING, or PASS, where any value outside that set becomes WARNING, and every finding has a clause and a description.

**Validates: Requirements 5.5, 5.7**

### Property 8: Readiness Score matches the weighted reference formula

*For any* non-empty list of Premise Findings and any subset of fixed ids, `readinessScore` is an integer between 0 and 100 equal to the rounded weighted resolved share, where PASS findings count as resolved.

**Validates: Requirements 6.2, 6.3**

### Property 9: Fixing findings never lowers the score, and fixing all gives 100

*For any* list of Premise Findings and any fixed set, adding one more fixed id never lowers the score. When every CRITICAL and WARNING id is fixed, the score is 100.

**Validates: Requirements 6.3, 6.5, 6.6**

### Property 10: Corrective Action Log contains exactly the non-PASS findings

*For any* list of Premise Findings and fixed set, `correctiveActions` returns one entry per CRITICAL or WARNING finding, no entry for PASS findings, and each entry's fixed status equals membership in the fixed set.

**Validates: Requirements 7.3**

### Property 11: Checklist reflects unresolved critical findings

*For any* audit state, the premise-readiness checklist item is incomplete if and only if at least one CRITICAL finding is not fixed, and the ingredient checklist item is incomplete if any master-list item is HARAM.

**Validates: Requirements 7.6, 7.4**

### Property 12: Model failures always produce a fallback 200 response

*For any* error thrown by the mocked model call (rate limit, timeout, network, 5xx, generic Error), the route returns HTTP 200 with `source: "fallback"` and a schema-valid body.

**Validates: Requirements 8.4, 8.5**

### Property 13: Error responses never leak secrets or stack traces

*For any* error message and stack string injected into the model call, and any configured API key value, the response body contains neither the key, nor the stack text, nor the raw error message.

**Validates: Requirements 8.7, 10.3**
