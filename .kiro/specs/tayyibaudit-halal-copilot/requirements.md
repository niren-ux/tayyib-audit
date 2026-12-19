# Requirements Document

## Introduction

TayyibAudit is a single-page web dashboard that acts as an AI pre-certification copilot for Malaysian food SMEs preparing for JAKIM Halal certification under MS 1500:2019 and the Malaysian Halal Management System (MHMS 2020). An SME user audits ingredient label photos, inspects premise photos, and compiles the results into a printable audit dossier. A vision-language model hosted on Nebius Token Factory performs the image analysis, and a deterministic fallback mode keeps the application usable when the model is unavailable.

The application is built with Next.js (App Router), TypeScript, and Tailwind CSS. The visual style uses deep emerald green (#065f46), gold accents (#d97706), white cards, and slate borders.

## Glossary

- **TayyibAudit**: The web application described in this document.
- **Dashboard**: The single-page user interface of TayyibAudit containing the Header, three Tabs, and the Export Bar.
- **Header**: The top region of the Dashboard showing the logo, subtitle, Company Name input, and Category Selector.
- **Tab**: One of three Dashboard views: Ingredient Auditor, Premise Inspector, or Dossier.
- **Export Bar**: The sticky bar on the Dashboard that exposes the dossier print action.
- **Company Name**: The SME name entered in the Header. The default value is "Dapur Warisan Enterprise".
- **Category Selector**: The Header control for the MYeHALAL category, with options "Food & Beverage Product" and "Food Premise / Central Kitchen".
- **Ingredient Auditor**: The Tab 1 feature that audits ingredient label images.
- **Premise Inspector**: The Tab 2 feature that inspects premise images.
- **Dossier**: The Tab 3 feature that compiles audit results into a printable document.
- **Ingredient API**: The server route `/api/audit-ingredients`.
- **Premise API**: The server route `/api/audit-premise`.
- **AI Client**: The server-side module that calls the Nebius Token Factory model using the official `openai` npm package.
- **Fallback Mode**: The behavior in which an API route returns deterministic demo data for the requested preset instead of calling the AI Client.
- **Demo Preset**: A built-in sample button that supplies a bundled image and fixed fallback result.
- **Ingredient Finding**: One extracted ingredient record with name, E-number (optional), classification, JAKIM reasoning, and halal logo status.
- **Classification**: One of HALAL, SYUBHAH (DOUBTFUL), or HARAM / NON-COMPLIANT.
- **Compliance Badge**: The overall label for an ingredient audit, derived from the worst Classification among all Ingredient Findings.
- **Flagged Item**: An Ingredient Finding whose Classification is SYUBHAH or HARAM / NON-COMPLIANT.
- **Supplier Suggestion**: A Malaysian JAKIM-certified replacement supplier recommended for a Flagged Item.
- **Raw Material Master List**: The session-scoped list of ingredients added by the user, presented in the Dossier as the Senarai Bahan Mentah.
- **Premise Finding**: One inspection result with severity (CRITICAL, WARNING, or PASS), MS 1500 clause, description, and a fixed flag.
- **Readiness Score**: An integer percentage from 0 to 100 computed from Premise Findings.
- **Corrective Action Log**: The Dossier table listing non-PASS Premise Findings with their fixed status.
- **Submission Checklist**: The MYeHALAL Submission Readiness Checklist in the Dossier.
- **Session State**: The in-browser state holding Company Name, category, ingredient audit results, Raw Material Master List, and premise audit results.

## Requirements

### Requirement 1: Branded Dashboard Shell

**User Story:** As an SME owner, I want a clear branded dashboard with company details, so that every audit I run is tied to my business and certification category.

#### Acceptance Criteria

1. THE Dashboard SHALL display the logo "TayyibAudit" and the subtitle "JAKIM MS 1500:2019 & MHMS 2020 AI Pre-Audit Engine" in the Header.
2. THE Header SHALL provide a Company Name input with the default value "Dapur Warisan Enterprise".
3. THE Header SHALL provide a Category Selector offering "Food & Beverage Product" and "Food Premise / Central Kitchen".
4. THE Dashboard SHALL provide three Tabs labeled for the Ingredient Auditor, the Premise Inspector, and the Dossier.
5. WHEN the user selects a Tab, THE Dashboard SHALL display that Tab without a full page reload and retain Session State.
6. THE Dashboard SHALL render the Export Bar as sticky at the viewport bottom on every Tab.
7. THE Dashboard SHALL use deep emerald green (#065f46) as the primary color, gold (#d97706) as the accent color, white cards, and slate borders.

### Requirement 2: Ingredient Image Input

**User Story:** As an SME owner, I want to supply an ingredient label image or pick a demo sample, so that I can audit ingredients quickly.

#### Acceptance Criteria

1. THE Ingredient Auditor SHALL accept an image supplied by drag-and-drop or by file selection.
2. THE Ingredient Auditor SHALL provide the Demo Preset buttons "Test Sample 1: Imported Bakery Premix (Syubhah Risk)" and "Test Sample 2: Local Sambal Paste (Compliant)".
3. WHEN the user selects an image, THE Ingredient Auditor SHALL display a preview of the image.
4. IF the user supplies a file that is not a PNG, JPEG, or WebP image, THEN THE Ingredient Auditor SHALL reject the file and display an error message naming the accepted formats.
5. IF the user supplies an image larger than 5 MB, THEN THE Ingredient Auditor SHALL reject the file and display an error message stating the size limit.
6. WHEN the user submits an image or selects a Demo Preset, THE Ingredient Auditor SHALL send the request to the Ingredient API and display a loading indicator until a response arrives.

### Requirement 3: Ingredient Classification

**User Story:** As an SME owner, I want each ingredient classified against JAKIM criteria, so that I know what blocks certification.

#### Acceptance Criteria

1. WHEN the Ingredient API receives a valid image and the AI Client is available, THE Ingredient API SHALL request extraction of every ingredient, every E-number, and every halal certification logo visible in the image.
2. THE Ingredient API SHALL instruct the model to classify each Ingredient Finding as HALAL, SYUBHAH (DOUBTFUL), or HARAM / NON-COMPLIANT according to MS 1500:2019.
3. THE Ingredient API SHALL instruct the model to check E120, E441, E471, E472, E920, E322, E422, gelatin, alcohol and ethanol limits, and JAKIM-recognized foreign halal certification body (FHCB) status.
4. THE Ingredient API SHALL return a JSON response containing a list of Ingredient Findings, each with a Classification and a reasoning text.
5. IF the model response is not valid JSON matching the expected schema, THEN THE Ingredient API SHALL return Fallback Mode data.
6. THE Ingredient API SHALL normalize any Classification value outside the three allowed values to SYUBHAH.

### Requirement 4: Ingredient Results and Master List

**User Story:** As an SME owner, I want to see results with reasoning and replacements, so that I can act on each flagged item.

#### Acceptance Criteria

1. THE Ingredient Auditor SHALL display a Compliance Badge derived from the worst Classification among all Ingredient Findings.
2. THE Ingredient Auditor SHALL display a table of Ingredient Findings with columns for ingredient, E-number, Classification, and JAKIM regulatory reasoning.
3. WHEN an audit contains Flagged Items, THE Ingredient Auditor SHALL display at least one Supplier Suggestion for each Flagged Item.
4. WHEN the user activates "Add to MHMS Raw Material Master List", THE Ingredient Auditor SHALL add every Ingredient Finding of the current audit to the Raw Material Master List.
5. WHEN the user adds the same ingredient name more than once, THE Ingredient Auditor SHALL keep a single entry per case-insensitive ingredient name in the Raw Material Master List.
6. WHEN an audit contains no Flagged Items, THE Ingredient Auditor SHALL display the Compliance Badge as compliant.

### Requirement 5: Premise Inspection

**User Story:** As an SME owner, I want to upload a premise photo or pick a demo sample, so that I can pre-inspect my kitchen or store.

#### Acceptance Criteria

1. THE Premise Inspector SHALL accept an image supplied by drag-and-drop or by file selection with the same format and size limits as the Ingredient Auditor.
2. THE Premise Inspector SHALL provide the Demo Preset buttons "Test Sample A: Dry Store with Floor Violations" and "Test Sample B: Compliant MS 1500 Kitchen".
3. WHEN the user submits an image or selects a Demo Preset, THE Premise Inspector SHALL send the request to the Premise API and display a loading indicator until a response arrives.
4. WHEN the Premise API receives a valid image and the AI Client is available, THE Premise API SHALL instruct the model to inspect the image against four rules: storage at least 15 cm off the floor and away from walls, segregation of cleaning chemicals from food, worker hygiene and absence of personal food, pets, or non-halal items, and covered labeled containers.
5. THE Premise API SHALL return a JSON response containing a list of Premise Findings, each with a severity, an MS 1500 clause reference, and a description.
6. IF the model response is not valid JSON matching the expected schema, THEN THE Premise API SHALL return Fallback Mode data.
7. THE Premise API SHALL normalize any severity value outside CRITICAL, WARNING, and PASS to WARNING.

### Requirement 6: Readiness Score

**User Story:** As an SME owner, I want a readiness score that updates as I fix issues, so that I can track progress toward certification.

#### Acceptance Criteria

1. THE Premise Inspector SHALL display Premise Findings as severity cards labeled CRITICAL, WARNING, or PASS, each citing its MS 1500 clause.
2. THE Premise Inspector SHALL display the Readiness Score as an integer from 0 to 100 percent.
3. THE Premise Inspector SHALL compute the Readiness Score as the weighted sum of resolved findings divided by the total weight, where CRITICAL has weight 3, WARNING has weight 2, PASS has weight 1, and PASS findings count as resolved.
4. THE Premise Inspector SHALL provide a "Mark as Fixed" checkbox on each CRITICAL and WARNING card.
5. WHEN the user toggles a "Mark as Fixed" checkbox, THE Premise Inspector SHALL recompute and display the Readiness Score without a new API request.
6. WHEN every CRITICAL and WARNING finding is marked fixed, THE Premise Inspector SHALL display a Readiness Score of 100.
7. IF the findings list is empty, THEN THE Premise Inspector SHALL display a Readiness Score of 0.

### Requirement 7: Printable Audit Dossier

**User Story:** As an SME owner, I want one printable dossier, so that I can submit consistent documents to my halal executive or auditor.

#### Acceptance Criteria

1. THE Dossier SHALL display the Company Name and the selected MYeHALAL category in its header.
2. THE Dossier SHALL display the Raw Material Master List as the Senarai Bahan Mentah table with ingredient, E-number, Classification, and supplier or certification status.
3. THE Dossier SHALL display the Corrective Action Log listing each CRITICAL and WARNING Premise Finding with clause, description, and fixed status.
4. THE Dossier SHALL display the Submission Checklist with items covering the Raw Material Master List, premise readiness, and absence of unresolved HARAM / NON-COMPLIANT ingredients.
5. WHILE the Raw Material Master List is empty, THE Dossier SHALL display a message instructing the user to audit and add ingredients.
6. WHILE a Premise Finding of severity CRITICAL is unfixed, THE Dossier SHALL mark the corresponding Submission Checklist item as incomplete.
7. WHEN the user activates "Print / Save Official PDF", THE Dossier SHALL open the browser print dialog.
8. WHEN the page is printed, THE Dashboard SHALL hide the Header controls, tab navigation, and Export Bar and show only the Dossier content in a clean layout.

### Requirement 8: AI Client and Fallback Mode

**User Story:** As a demo presenter, I want the app to keep working without a live AI connection, so that the demo never crashes.

#### Acceptance Criteria

1. THE AI Client SHALL use the `openai` npm package with the base URL from `NEBIUS_BASE_URL`, the API key from `NEBIUS_API_KEY`, and the model from `NEBIUS_VISION_MODEL`.
2. WHERE `NEBIUS_BASE_URL` is not set, THE AI Client SHALL use the Nebius Token Factory URL `https://api.tokenfactory.nebius.com/v1/`.
3. WHERE `NEBIUS_VISION_MODEL` is not set, THE AI Client SHALL use the model "Qwen/Qwen2.5-VL-72B-Instruct".
4. IF `NEBIUS_API_KEY` is missing, THEN THE Ingredient API and THE Premise API SHALL return Fallback Mode data with HTTP status 200.
5. IF the model call fails with a rate-limit, timeout, network, or server error, THEN THE Ingredient API and THE Premise API SHALL return Fallback Mode data with HTTP status 200.
6. WHEN a response is produced in Fallback Mode, THE Dashboard SHALL display a visible notice that the result is demo data.
7. THE AI Client SHALL run only on the server, and THE TayyibAudit SHALL NOT expose `NEBIUS_API_KEY` to the browser.
8. IF a request body is missing an image and a Demo Preset identifier, THEN THE Ingredient API and THE Premise API SHALL return HTTP status 400 with an error message.
9. WHEN a Demo Preset identifier is submitted, THE Ingredient API and THE Premise API SHALL return the fixed result for that preset.
10. WHILE Fallback Mode is used for an uploaded image with no Demo Preset identifier, THE Ingredient API and THE Premise API SHALL return a generic sample result labeled as demo data.

### Requirement 9: Demo Scenarios

**User Story:** As an SME owner, I want accurate demo scenarios, so that the product demonstrates both a failing and a passing audit.

#### Acceptance Criteria

1. WHEN "Test Sample 1: Imported Bakery Premix (Syubhah Risk)" is selected, THE Ingredient Auditor SHALL display at least one SYUBHAH Ingredient Finding and at least one finding that cites an E-number from the E120, E441, E471, E472, E920, E322, and E422 set.
2. WHEN "Test Sample 2: Local Sambal Paste (Compliant)" is selected, THE Ingredient Auditor SHALL display only HALAL Ingredient Findings and a compliant Compliance Badge.
3. WHEN "Test Sample A: Dry Store with Floor Violations" is selected, THE Premise Inspector SHALL display at least one CRITICAL finding that cites a floor-clearance clause.
4. WHEN "Test Sample B: Compliant MS 1500 Kitchen" is selected, THE Premise Inspector SHALL display only PASS findings and a Readiness Score of 100.

### Requirement 10: Reliability, Disclaimer and Accessibility

**User Story:** As an SME owner, I want the app to be reliable and responsible, so that I do not mistake AI output for official certification.

#### Acceptance Criteria

1. THE Dashboard SHALL display a disclaimer that TayyibAudit is a pre-audit aid and not an official JAKIM certification decision.
2. THE Ingredient API and THE Premise API SHALL reject request bodies larger than 8 MB with HTTP status 413.
3. IF an unexpected server error occurs in an API route, THEN THE API route SHALL return Fallback Mode data or a JSON error body without exposing stack traces or secrets.
4. THE Dashboard SHALL provide labeled form controls, keyboard-operable Tabs, and text alternatives for uploaded image previews.
