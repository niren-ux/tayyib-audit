"use client";

import React, { useRef } from "react";
import type { TabId } from "../lib/state/AuditProvider";

export const TAB_DEFS: { id: TabId; label: string }[] = [
  { id: "ingredients", label: "Raw Material & E-Number Auditor" },
  { id: "premise", label: "Premise & Kitchen Inspector" },
  { id: "dossier", label: "MHMS / HAS Audit Dossier" },
];

export const tabDomId = (id: TabId) => `tab-${id}`;
export const panelDomId = (id: TabId) => `tabpanel-${id}`;

export interface TabsProps {
  activeTab: TabId;
  onChange: (id: TabId) => void;
}

export default function Tabs({ activeTab, onChange }: TabsProps) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  const focusAndSelect = (index: number) => {
    const n = TAB_DEFS.length;
    const next = TAB_DEFS[((index % n) + n) % n];
    onChange(next.id);
    refs.current[next.id]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    switch (e.key) {
      case "ArrowRight":
        e.preventDefault();
        focusAndSelect(index + 1);
        break;
      case "ArrowLeft":
        e.preventDefault();
        focusAndSelect(index - 1);
        break;
      case "Home":
        e.preventDefault();
        focusAndSelect(0);
        break;
      case "End":
        e.preventDefault();
        focusAndSelect(TAB_DEFS.length - 1);
        break;
    }
  };

  return (
    <div
      role="tablist"
      aria-label="Audit sections"
      className="flex flex-wrap gap-1 border-b border-slate-300 print:hidden"
    >
      {TAB_DEFS.map((t, i) => {
        const selected = t.id === activeTab;
        return (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[t.id] = el;
            }}
            type="button"
            role="tab"
            id={tabDomId(t.id)}
            aria-selected={selected}
            aria-controls={panelDomId(t.id)}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(t.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={
              "-mb-px rounded-t-md border px-4 py-2 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#065f46] " +
              (selected
                ? "border-slate-300 border-b-white bg-white text-[#065f46]"
                : "border-transparent text-slate-600 hover:text-[#065f46]")
            }
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

export function TabPanel({
  id,
  activeTab,
  children,
}: {
  id: TabId;
  activeTab: TabId;
  children: React.ReactNode;
}) {
  const active = id === activeTab;
  return (
    <div
      role="tabpanel"
      id={panelDomId(id)}
      aria-labelledby={tabDomId(id)}
      hidden={!active}
      tabIndex={0}
      className={active ? "" : "print:hidden"}
    >
      {children}
    </div>
  );
}
