import React from "react";
import type { CorrectiveAction } from "../../lib/logic/correctiveActions";

export default function CorrectiveActionLog({
  actions,
  hasAudit,
}: {
  actions: CorrectiveAction[];
  hasAudit: boolean;
}) {
  if (!hasAudit) {
    return (
      <p className="rounded-md border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700">
        No premise audit has been run yet. Complete the Premise Inspector in
        Tab 2 to populate this log.
      </p>
    );
  }
  if (actions.length === 0) {
    return (
      <p className="rounded-md border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700">
        No CRITICAL or WARNING findings were raised.
      </p>
    );
  }
  return (
    <table className="w-full border-collapse text-left text-sm">
      <thead>
        <tr className="bg-slate-100 text-slate-800">
          <th className="border border-slate-300 px-2 py-1">Clause</th>
          <th className="border border-slate-300 px-2 py-1">Description</th>
          <th className="border border-slate-300 px-2 py-1">Severity</th>
          <th className="border border-slate-300 px-2 py-1">Fixed status</th>
        </tr>
      </thead>
      <tbody>
        {actions.map((a) => (
          <tr key={a.id}>
            <td className="border border-slate-300 px-2 py-1">{a.clause}</td>
            <td className="border border-slate-300 px-2 py-1">{a.description}</td>
            <td className="border border-slate-300 px-2 py-1 font-semibold">
              {a.severity}
            </td>
            <td className="border border-slate-300 px-2 py-1">
              {a.fixed ? "[x] Fixed" : "[ ] Not fixed"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
