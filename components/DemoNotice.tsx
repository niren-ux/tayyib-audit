import React from "react";

export default function DemoNotice({ source }: { source: "ai" | "fallback" | "preset" }) {
  if (source === "ai") return null;
  return (
    <div
      role="status"
      className="rounded-md border border-[#d97706] bg-amber-50 px-4 py-2 text-sm font-medium text-[#92400e]"
    >
      Demo data: these results are sample data, not a live AI analysis of your upload.
    </div>
  );
}
