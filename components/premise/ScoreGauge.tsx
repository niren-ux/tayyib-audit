import React from "react";

export function gaugeColor(score: number): { bar: string; text: string } {
  if (score >= 80) return { bar: "bg-emerald-600", text: "text-emerald-800" };
  if (score >= 50) return { bar: "bg-[#d97706]", text: "text-amber-800" };
  return { bar: "bg-red-600", text: "text-red-800" };
}

export default function ScoreGauge({ score }: { score: number }) {
  const value = Math.max(0, Math.min(100, Math.round(score)));
  const color = gaugeColor(value);
  return (
    <div className="rounded-lg border border-slate-300 bg-white p-4">
      <div className="flex items-baseline justify-between">
        <span id="premise-score-label" className="text-sm font-semibold text-slate-700">
          Premise Readiness Score
        </span>
        <span className={`text-3xl font-bold ${color.text}`} data-testid="premise-score-value">
          {value}%
        </span>
      </div>
      <div
        role="meter"
        aria-labelledby="premise-score-label"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-valuetext={`${value} percent`}
        className="mt-3 h-4 w-full overflow-hidden rounded-full bg-slate-200"
      >
        <div className={`h-full ${color.bar} transition-all`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
