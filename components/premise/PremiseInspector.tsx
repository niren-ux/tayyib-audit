"use client";

import React, { useMemo, useState } from "react";
import ImageDropzone from "@/components/ImageDropzone";
import DemoNotice from "@/components/DemoNotice";
import ScoreGauge from "./ScoreGauge";
import FindingCard from "./FindingCard";
import { postAudit } from "@/lib/client/postAudit";
import type { AuditRequestBody } from "@/lib/client/postAudit";
import { useAudit } from "@/lib/state/AuditProvider";
import type { PremiseResponse, Severity } from "@/lib/types";

const ENDPOINT = "/api/audit-premise";
const ORDER: Record<Severity, number> = { CRITICAL: 0, WARNING: 1, PASS: 2 };

const PRESETS = [
  { id: "sample-a", label: "Test Sample A: Dry Store with Floor Violations", src: "/samples/sample-a.svg" },
  { id: "sample-b", label: "Test Sample B: Compliant MS 1500 Kitchen", src: "/samples/sample-b.svg" },
];

export default function PremiseInspector() {
  const { state, readiness, setPremiseAudit, toggleFixed } = useAudit();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [lastBody, setLastBody] = useState<AuditRequestBody | null>(null);

  const audit = state.premiseAudit;
  const fixedSet = useMemo(() => new Set(state.fixedIds), [state.fixedIds]);
  const sorted = useMemo(
    () =>
      (audit?.findings ?? [])
        .map((f, i) => ({ f, i }))
        .sort((a, b) => ORDER[a.f.severity] - ORDER[b.f.severity] || a.i - b.i)
        .map((x) => x.f),
    [audit],
  );
  const counts = useMemo(() => {
    const c = { CRITICAL: 0, WARNING: 0, PASS: 0 };
    for (const f of audit?.findings ?? []) c[f.severity] += 1;
    return c;
  }, [audit]);

  async function run(body: AuditRequestBody) {
    setLoading(true);
    setError(null);
    setLastBody(body);
    try {
      const result = await postAudit<PremiseResponse>(ENDPOINT, body);
      setPremiseAudit(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "We could not complete the audit. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function usePreset(p: (typeof PRESETS)[number]) {
    setPreview(p.src);
    void run({ presetId: p.id });
  }

  return (
    <section aria-labelledby="premise-heading" className="space-y-4">
      <h2 id="premise-heading" className="text-xl font-bold text-[#065f46]">
        Premise Inspector
      </h2>

      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            disabled={loading}
            onClick={() => usePreset(p)}
            className="rounded-md border border-[#065f46] bg-white px-3 py-2 text-sm font-semibold text-[#065f46] hover:bg-emerald-50 disabled:opacity-50"
          >
            {p.label}
          </button>
        ))}
      </div>

      <ImageDropzone
        inputId="premise-image"
        label="Upload a photo of your premise"
        previewAlt="Uploaded premise photo"
        previewSrc={preview}
        loading={loading}
        onImageReady={(dataUrl) => {
          setPreview(dataUrl);
          void run({ imageDataUrl: dataUrl });
        }}
        onClear={() => {
          setPreview(null);
          setError(null);
        }}
      />

      {error ? (
        <div role="alert" className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          <p>{error}</p>
          <div className="mt-2 flex gap-2">
            {lastBody ? (
              <button
                type="button"
                onClick={() => void run(lastBody)}
                disabled={loading}
                className="rounded-md bg-[#065f46] px-3 py-1 font-semibold text-white disabled:opacity-50"
              >
                Retry
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {audit ? (
        <div className="space-y-4">
          <DemoNotice source={audit.source} />
          <ScoreGauge score={readiness} />
          <p className="text-sm text-slate-700" data-testid="premise-summary">
            {counts.CRITICAL} critical, {counts.WARNING} warning, {counts.PASS} pass
          </p>
          <ul className="space-y-3">
            {sorted.map((f) => (
              <FindingCard key={f.id} finding={f} fixed={fixedSet.has(f.id)} onToggleFixed={toggleFixed} />
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
