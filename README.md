TayyibAudit — AI JAKIM Halal (MS 1500:2019 & MHMS 2020) Pre-Certification Copilot

Live Demo: https://tayyib-audit.vercel.app/
Track: Track 3 — Open Track (Confident Muslim '26 Hackathon @ Sunway University)
Builder (Solo): Nirenchan Subarau (niren-ux)

Overview & Problem

Over 80% of Malaysian food micro-SMEs struggle to obtain JAKIM Halal certification (MYeHALAL) because applications are frequently rejected due to:
1. Unverified Syubhah (doubtful) E-numbers or animal-derived additives in supplier raw materials.
2. Unrecognized Foreign Halal Certification Bodies (FHCB).
3. Physical kitchen and dry-storage non-compliance under MS 1500:2019 and MeSTI guidelines.
Hiring external halal consultants costs thousands of ringgit that small Malaysian food businesses cannot afford. TayyibAudit acts as an instant, multimodal AI pre-audit copilot that prepares SMEs for JAKIM certification before they ever submit an application.

Core Features (End-to-End Working Flow)


1. Raw Material & E-Number Halal Auditor (/api/audit-ingredients)

• Upload or drag-and-drop a photo of any supplier ingredient label (or test with built-in sample presets).
• Multimodal Vision AI extracts every ingredient, E-number, and visible halal logo, classifying each item under MS 1500:2019 (HALAL, SYUBHAH, or HARAM).
• Flags high-risk additives (e.g., Gelatin, E471, E120, E920, flavorings) with exact JAKIM regulatory reasoning, suggests Malaysian halal-certified replacement suppliers, and adds verified ingredients directly to the Senarai Bahan Mentah (Raw Material Master List).

2. Premise & Kitchen MS 1500 Inspector (/api/audit-premise)

• Upload a photo of a food preparation area or dry storage rack.
• Vision AI inspects physical compliance against MS 1500:2019 & MeSTI clauses (e.g., >=15cm floor and wall clearance for raw materials, uncovered/unlabeled containers, chemical segregation, and worker hygiene gear).
• Provides interactive "Mark as Fixed" corrective action checkboxes that dynamically recalculate the Premise Readiness Score (0–100%) in real time.

3. 1-Click MHMS / HAS Audit Dossier (Printable PDF)

• Automatically compiles audited ingredients into the official JAKIM Raw Material Master List (Senarai Bahan Mentah), the MS 1500 Premise & Corrective Action Log, and a 5-Point MYeHALAL Submission Readiness Checklist, ready to print or export as PDF.

Sponsor Tools & Technical Architecture

• Kiro (Spec-Driven Development): Architected and built end-to-end using Kiro's structured spec workflow (.kiro/specs/tayyibaudit-halal-copilot/requirements.md, design.md, and tasks.md).
• Multimodal Vision AI Pipeline: Built with Next.js 16 (App Router, TypeScript, Tailwind CSS) and the OpenAI-compatible Node SDK configured for Nebius Token Factory (NEBIUS_BASE_URL / NEBIUS_API_KEY) with gemini-3.5-flash-lite live vision inference and a deterministic fallback mode for zero-downtime reliability.

Local Setup Instructions

1. Clone the repository:bash
git clone https://github.com/niren-ux/tayyib-audit.git
cd tayyib-audit

2. Install dependencies:bash
npm install

3. Configure environment variables:
Copy .env.example to .env.local and populate your API credentials:env
NEBIUS_API_KEY=your_api_key_here
NEBIUS_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/
NEBIUS_VISION_MODEL=gemini-3.5-flash-lite

4. Run the development server:bash
npm run dev
Open http://localhost:3000 in your browser.

Disclaimer

TayyibAudit is an AI pre-audit readiness aid only. It does not constitute an official JAKIM certification decision; final halal certification rests solely with JAKIM and the relevant state Islamic religious authorities (JAIN/MAIN).