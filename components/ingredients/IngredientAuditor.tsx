"use client";

import React, { useMemo, useState } from "react";
import ImageDropzone from "@/components/ImageDropzone";
import DemoNotice from "@/components/DemoNotice";
import ComplianceBadge from "./ComplianceBadge";
import IngredientTable from "./IngredientTable";
import SupplierList, { type SupplierGroup } from "./SupplierList";
import { postAudit } from "@/lib/client/postAudit";
import { useAudit } from "@/lib/state/AuditProvider";
import { badgeFor } from "@/lib/logic/badge";
import { suppliersFor } from "@/lib/logic/suppliers";
import type { IngredientResponse } from "@/lib/types";

const ENDPOINT = "/api/audit-ingredients";

const PRESETS = [
  {
    id: "sample-1",
    label: "Test Sample 1: Imported Bakery Premix (Syubhah Risk)",
    preview: "/samples/sample-1.svg",
    alt: "Sample ingredient label: imported bakery premix",
  },
  {
    id: "sample-2",
    label: "Test Sample 2: Local Sambal Paste (Compliant)",
    preview: "/samples/sample-2.svg",
    alt: "Sample ingredient label: local sambal paste",
  },
] as const;

type Request = { imageDataUrl: string } | { presetId: string };

export default function IngredientAuditor() {
  const { state, setIngredientAudit, addToMasterList } = useAudit();
  const result = state.ingredientAudit;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ src: string; alt: string } | null>(null);
  const [lastRequest, setLastRequest] = useState<Request | null>(null);
  const [addedCount, setAddedCount] = useState<number | null>(null);

  async function run(req: Request) {
    setLastRequest(req);
    setLoading(true);
    setError(null);
    setAddedCount(null);
    try {
      const data = await postAudit<IngredientResponse>(ENDPOINT, req);
      setIngredientAudit(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "We could not complete the audit.");
    } finally {
      setLoading(false);
    }
  }

  function usePreset(p: (typeof PRESETS)[number]) {
    setPreview({ src: p.preview, alt: p.alt });
    void run({ presetId: p.id });
  }

  const badge = result ? badgeFor(result.findings) : null;

  const groups: SupplierGroup[] = useMemo(() => {
    if (!result) return [];
    return result.findings
      .filter((f) => f.classification !== "HALAL")
      .map((f) => {
        const fromResponse = result.suppliers?.[f.name.toLowerCase()];
        const suppliers = fromResponse && fromResponse.length > 0 ? fromResponse : suppliersFor(f);
        return { ingredient: f.name, suppliers };
      });
  }, [result]);

  const alreadyAdded = useMemo(() => {
    if (!result) return false;
    const names = new Set(state.masterList.map((m) => m.name.toLowerCase()));
    return result.findings.length > 0 && result.findings.every((f) => names.has(f.name.toLowerCase()));
  }, [result, state.masterList]);

  function onAdd() {
    if (!result) return;
    const before = new Set(state.masterList.map((m) => m.name.toLowerCase()));
    const count = new Set(
      result.findings.map((f) => f.name.toLowerCase()).filter((n) => !before.has(n)),
    ).size;
    addToMasterList();
    setAddedCount(count);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            disabled={loading}
            onClick={() => usePreset(p)}
            className="rounded-md border border-[#d97706] bg-white px-4 py-2 text-sm font-semibold text-[#92400e] hover:bg-amber-50 disabled:opacity-50"
          >
            {p.label}
          </button>
        ))}
      </div>

      <ImageDropzone
        inputId="ingredient-upload"
        label="Upload an ingredient label image"
        previewAlt={preview?.alt ?? "Uploaded ingredient label"}
        previewSrc={preview?.src ?? null}
        loading={loading}
        onImageReady={(dataUrl) => {
          setPreview({ src: dataUrl, alt: "Uploaded ingredient label" });
          void run({ imageDataUrl: dataUrl });
        }}
        onClear={() => setPreview(null)}
      />

      {error ? (
        <div role="alert" className="space-y-2 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          <p>{error}</p>
          <p>You can also try one of the demo presets above.</p>
          {lastRequest ? (
            <button
              type="button"
              onClick={() => void run(lastRequest)}
              disabled={loading}
              className="rounded-md bg-[#065f46] px-3 py-1.5 font-semibold text-white hover:opacity-90 disabled:opacity-50"
            >
              Retry
            </button>
          ) : null}
        </div>
      ) : null}

      {result && badge ? (
        <div className="space-y-5">
          <DemoNotice source={result.source} />
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-slate-700">Overall status:</span>
            <ComplianceBadge badge={badge} />
          </div>
          <IngredientTable findings={result.findings} />
          <SupplierList groups={groups} />
          <div className="space-y-2">
            <button
              type="button"
              onClick={onAdd}
              disabled={alreadyAdded}
              className="rounded-md bg-[#065f46] px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
            >
              Add to MHMS Raw Material Master List
            </button>
            {addedCount !== null ? (
              <p role="status" className="text-sm font-medium text-[#065f46]">
                {addedCount} {addedCount === 1 ? "item" : "items"} added to the MHMS Raw Material Master List.
              </p>
            ) : alreadyAdded ? (
              <p className="text-sm text-slate-600">These ingredients are already in the master list.</p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
