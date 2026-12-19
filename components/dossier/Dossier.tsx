"use client";

import React from "react";
import { useAudit } from "../../lib/state/AuditProvider";
import { correctiveActions } from "../../lib/logic/correctiveActions";
import { buildChecklist } from "../../lib/logic/checklist";
import Disclaimer from "../Disclaimer";
import MasterListTable from "./MasterListTable";
import CorrectiveActionLog from "./CorrectiveActionLog";
import SubmissionChecklist from "./SubmissionChecklist";

const CATEGORY_LABELS = {
  FNB_PRODUCT: "Food & Beverage Product",
  FOOD_PREMISE: "Food Premise / Central Kitchen",
} as const;

export default function Dossier() {
  const { state, readiness } = useAudit();
  const [generated, setGenerated] = React.useState("");
  React.useEffect(() => {
    setGenerated(new Date().toLocaleDateString("en-MY", { dateStyle: "long" }));
  }, []);

  const findings = state.premiseAudit?.findings ?? [];
  const actions = correctiveActions(findings, new Set(state.fixedIds));
  const checklist = buildChecklist(state);

  return (
    <article className="print-dossier space-y-6 rounded-lg border border-slate-300 bg-white p-6 shadow-sm">
      <div className="flex justify-end print:hidden">
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-md bg-[#065f46] px-4 py-2 text-sm font-semibold text-white hover:bg-[#064e3b] focus:outline-none focus:ring-2 focus:ring-[#d97706]"
        >
          Print / Save Official PDF
        </button>
      </div>

      <header className="border-b-2 border-[#d97706] pb-3">
        <h2 className="text-xl font-bold text-[#065f46]">
          TayyibAudit — MHMS / HAS Audit Dossier
        </h2>
        <dl className="mt-2 grid gap-1 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs font-medium text-slate-600">Company Name</dt>
            <dd className="font-semibold">{state.companyName}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-600">MYeHALAL Category</dt>
            <dd className="font-semibold">{CATEGORY_LABELS[state.category]}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-600">Generated</dt>
            <dd className="font-semibold">{generated}</dd>
          </div>
        </dl>
      </header>

      <section className="dossier-section space-y-2">
        <h3 className="text-lg font-semibold text-[#065f46]">
          1. Senarai Bahan Mentah (Raw Material Master List)
        </h3>
        <MasterListTable items={state.masterList} />
      </section>

      <section className="dossier-section space-y-2">
        <h3 className="text-lg font-semibold text-[#065f46]">
          2. MS 1500 Premise &amp; Corrective Action Log
        </h3>
        {state.premiseAudit && (
          <p className="text-sm">
            Readiness Score: <span className="font-bold">{readiness}%</span>
          </p>
        )}
        <CorrectiveActionLog actions={actions} hasAudit={!!state.premiseAudit} />
      </section>

      <section className="dossier-section space-y-2">
        <h3 className="text-lg font-semibold text-[#065f46]">
          3. MYeHALAL Submission Readiness Checklist
        </h3>
        <SubmissionChecklist items={checklist} />
      </section>

      <section className="dossier-section space-y-4">
        <h3 className="text-lg font-semibold text-[#065f46]">Declaration</h3>
        <p className="text-sm">
          I hereby declare that the information in this dossier is true and
          accurate to the best of my knowledge.
        </p>
        <div className="grid gap-6 pt-6 text-sm sm:grid-cols-3">
          {["Halal Executive Signature", "Name", "Date"].map((l) => (
            <div key={l} className="border-t border-slate-800 pt-1">
              {l}
            </div>
          ))}
        </div>
      </section>

      <Disclaimer />
    </article>
  );
}
