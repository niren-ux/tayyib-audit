# Implementation Plan

- [x] 1. Scaffold the project
  - [x] 1.1 Initialize Next.js (App Router, TypeScript, Tailwind CSS) with `openai`, `zod`, Vitest, React Testing Library, and fast-check
    - Add Tailwind theme colors: emerald #065f46 (primary), gold #d97706 (accent), slate borders
    - Add `.env.example` with `NEBIUS_API_KEY`, `NEBIUS_BASE_URL`, `NEBIUS_VISION_MODEL`
    - Add `test` script using `vitest --run`
    - _Requirements: 1.7, 8.1_
  - [x] 1.2 Define shared types and zod schemas in `lib/types.ts` and `lib/schemas.ts`
    - Include Classification, Severity, IngredientFinding, PremiseFinding, MasterItem, response types, and AuditState
    - _Requirements: 3.4, 5.5_

- [x] 2. Implement pure audit logic
  - [x] 2.1 Implement `validateFile`, `normalizeClassification`, `normalizeSeverity`, `parseIngredients`, and `parsePremise`
    - Unknown classification becomes SYUBHAH, unknown severity becomes WARNING, invalid shape returns null
    - _Requirements: 2.4, 2.5, 3.4, 3.5, 3.6, 5.1, 5.5, 5.6, 5.7_
  - [x] 2.2 Implement `badgeFor`, `suppliersFor` (Malaysian JAKIM-certified supplier lookup), and `mergeMasterList`
    - _Requirements: 4.1, 4.3, 4.4, 4.5, 4.6_
  - [x] 2.3 Implement `readinessScore`, `correctiveActions`, and `buildChecklist`
    - Weights CRITICAL 3, WARNING 2, PASS 1. Empty list yields 0.
    - _Requirements: 6.2, 6.3, 6.6, 6.7, 7.3, 7.4, 7.6_
  - [ ]* 2.4 Write property test for file validation
    - **Property 1: File validation accepts exactly the allowed files**
    - **Validates: Requirements 2.4, 2.5, 5.1**
  - [ ]* 2.5 Write property test for ingredient normalization
    - **Property 2: Ingredient normalization yields schema-valid output**
    - **Validates: Requirements 3.4, 3.6**
  - [ ]* 2.6 Write property test for compliance badge
    - **Property 4: Compliance badge is the worst classification**
    - **Validates: Requirements 4.1, 4.6**
  - [ ]* 2.7 Write property test for supplier suggestions
    - **Property 5: Every flagged item has a supplier suggestion**
    - **Validates: Requirements 4.3**
  - [ ]* 2.8 Write property test for master list merge
    - **Property 6: Master list merge is unique and idempotent**
    - **Validates: Requirements 4.4, 4.5**
  - [ ]* 2.9 Write property test for premise normalization
    - **Property 7: Premise normalization yields schema-valid output**
    - **Validates: Requirements 5.5, 5.7**
  - [ ]* 2.10 Write property test for the Readiness Score formula
    - **Property 8: Readiness Score matches the weighted reference formula**
    - **Validates: Requirements 6.2, 6.3**
  - [ ]* 2.11 Write property test for score monotonicity and full-fix result
    - **Property 9: Fixing findings never lowers the score, and fixing all gives 100**
    - **Validates: Requirements 6.3, 6.5, 6.6**
  - [ ]* 2.12 Write property test for the Corrective Action Log
    - **Property 10: Corrective Action Log contains exactly the non-PASS findings**
    - **Validates: Requirements 7.3**
  - [ ]* 2.13 Write property test for the Submission Checklist
    - **Property 11: Checklist reflects unresolved critical findings**
    - **Validates: Requirements 7.4, 7.6**

- [x] 3. Checkpoint: pure logic
  - Run `vitest --run` and confirm all tests pass. Ask the user if questions arise.

- [x] 4. Implement the AI client, fixtures, and API routes
  - [x] 4.1 Create demo fixtures and four sample images in `public/samples/`
    - Sample 1 (bakery premix with E471, E472, E920, E322, gelatin, SYUBHAH items), Sample 2 (all HALAL), Sample A (CRITICAL floor-clearance finding), Sample B (all PASS), plus generic fallback results and supplier data
    - _Requirements: 2.2, 5.2, 8.9, 8.10, 9.1, 9.2, 9.3, 9.4_
  - [x] 4.2 Implement `lib/ai/client.ts` and `lib/ai/prompts.ts`
    - Default base URL `https://api.tokenfactory.nebius.com/v1/`, default model `Qwen/Qwen2.5-VL-72B-Instruct`
    - Ingredient prompt covers E120, E441, E471, E472, E920, E322, E422, gelatin, alcohol/ethanol, and FHCB status
    - Premise prompt covers the four MS 1500 rules with clause references
    - _Requirements: 3.1, 3.2, 3.3, 5.4, 8.1, 8.2, 8.3_
  - [x] 4.3 Implement `runVision` with timeout, code-fence stripping, schema validation, and fallback on any error
    - _Requirements: 3.5, 5.6, 8.4, 8.5_
  - [ ]* 4.4 Write property test for invalid-output fallback
    - **Property 3: Invalid model output triggers fallback**
    - **Validates: Requirements 3.5, 5.6**
  - [x] 4.5 Implement `/api/audit-ingredients` and `/api/audit-premise` route handlers
    - 413 above 8 MB, 400 without image or preset, preset results, missing-key fallback, generic fallback for uploads, generic error bodies
    - _Requirements: 8.4, 8.5, 8.7, 8.8, 8.9, 8.10, 10.2, 10.3_
  - [ ]* 4.6 Write property test for model failures producing fallback 200
    - **Property 12: Model failures always produce a fallback 200 response**
    - **Validates: Requirements 8.4, 8.5**
  - [ ]* 4.7 Write property test for no secret or stack leakage
    - **Property 13: Error responses never leak secrets or stack traces**
    - **Validates: Requirements 8.7, 10.3**
  - [ ]* 4.8 Write example tests for prompts, config defaults, and route status codes
    - _Requirements: 3.1, 3.2, 3.3, 5.4, 8.1, 8.2, 8.3, 8.8, 9.1, 9.2, 9.3, 9.4, 10.2_

- [x] 5. Checkpoint: server layer
  - Run `vitest --run`, confirm routes return fallback data without an API key. Ask the user if questions arise.

- [x] 6. Build the dashboard UI
  - [x] 6.1 Implement `AuditProvider` (context and reducer) holding company, category, audits, master list, and fixed ids
    - _Requirements: 1.5, 4.4, 6.5_
  - [x] 6.2 Build `Header`, `Tabs` (ARIA tablist, keyboard navigation), `ExportBar` (sticky), `Disclaimer`, `DemoNotice`, and the root layout
    - Subtitle "JAKIM MS 1500:2019 & MHMS 2020 AI Pre-Audit Engine", default company "Dapur Warisan Enterprise", both category options
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 8.6, 10.1, 10.4_
  - [x] 6.3 Build `ImageDropzone` with drag-and-drop, file picker, validation errors, preview with alt text, and loading state
    - _Requirements: 2.1, 2.3, 2.4, 2.5, 2.6, 5.1, 5.3, 10.4_
  - [x] 6.4 Build the Ingredient Auditor tab
    - Preset buttons, compliance badge, ingredient table with reasoning, supplier list, "Add to MHMS Raw Material Master List" button, client error with retry
    - _Requirements: 2.2, 2.6, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 8.6_
  - [x] 6.5 Build the Premise Inspector tab
    - Preset buttons, score gauge, severity cards with clause, "Mark as Fixed" checkboxes with live score recalculation
    - _Requirements: 5.2, 5.3, 6.1, 6.2, 6.4, 6.5, 6.6, 6.7, 8.6_
  - [x] 6.6 Build the Dossier tab and print styles
    - Senarai Bahan Mentah table, Corrective Action Log, Submission Checklist, empty-list message, "Print / Save Official PDF" calling `window.print()`, `@media print` rules hiding header controls, tabs, and export bar
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 10.1_
  - [x] 6.7 Assemble `app/page.tsx` and wire all tabs to the provider
    - _Requirements: 1.4, 1.5_
  - [ ]* 6.8 Write component tests for defaults, tab state retention, presets, checkbox recalculation without fetch, print button, demo notice, and ARIA roles
    - _Requirements: 1.1, 1.2, 1.3, 1.5, 2.2, 5.2, 6.5, 7.7, 8.6, 10.4_

- [ ] 7. Final checkpoint
  - Run `vitest --run` and `next build`. Confirm the API key string is absent from the client bundle and check print preview manually. Ask the user if questions arise.

## Task Dependency Graph

```json
{
"waves": [
  { "id": 0, "tasks": ["1.1"] },
  { "id": 1, "tasks": ["1.2"] },
  { "id": 2, "tasks": ["2.1", "2.2", "2.3", "4.1", "4.2"] },
  { "id": 3, "tasks": ["2.4", "2.5", "2.6", "2.7", "2.8", "2.9", "2.10", "2.11", "2.12", "2.13", "4.3", "6.1"] },
  { "id": 4, "tasks": ["3", "4.4", "4.5", "6.2", "6.3"] },
  { "id": 5, "tasks": ["4.6", "4.7", "4.8", "6.4", "6.5", "6.6"] },
  { "id": 6, "tasks": ["5", "6.7", "6.8"] },
  { "id": 7, "tasks": ["7"] }
]
}
```
