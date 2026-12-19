"use client";

import React from "react";

export default function ExportBar({ onPrint }: { onPrint?: () => void }) {
  const handle = () => (onPrint ? onPrint() : window.print());
  return (
    <div className="sticky bottom-0 z-10 border-t border-slate-300 bg-white print:hidden">
      <div className="mx-auto flex max-w-6xl justify-end px-4 py-3">
        <button
          type="button"
          onClick={handle}
          className="rounded-md bg-[#065f46] px-4 py-2 text-sm font-semibold text-white hover:bg-[#064e3b] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d97706]"
        >
          Print / Save Official PDF
        </button>
      </div>
    </div>
  );
}
